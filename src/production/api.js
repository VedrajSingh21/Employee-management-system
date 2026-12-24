// The browser uses a publishable/anon key only; Supabase Auth and RLS enforce authority.
export function validConfig(url, key) {
  try {
    const parsed = new URL(url)
    if (!(parsed.protocol === 'https:' || (parsed.protocol === 'http:' && ['127.0.0.1', 'localhost'].includes(parsed.hostname)))) return false
    if (parsed.username || parsed.password || parsed.hash || parsed.search || parsed.pathname !== '/' || /your-project-ref/.test(parsed.hostname)) return false
    if (typeof key !== 'string') return false
    if (/^sb_publishable_[A-Za-z0-9_-]{12,}$/.test(key)) return true
    const jwt = key.split('.')
    if (jwt.length !== 3) return false
    const payload = JSON.parse(atob(jwt[1].replace(/-/g, '+').replace(/_/g, '/')))
    return payload.role === 'anon'
  } catch { return false }
}

export async function loadIdentity(client) {
  const { data: { user } = {}, error } = await client.auth.getUser()
  if (error || !user?.id) throw new Error('Sign in required.')
  const result = await client.from('profiles').select('id,email,full_name,role').eq('id', user.id).maybeSingle()
  if (result.error || result.data?.id !== user.id || !['admin','employee'].includes(result.data?.role)) {
    throw new Error('No authorized workspace profile. Contact your administrator.')
  }
  return result.data
}

function requireData(result, message) {
  if (result.error || !result.data) throw new Error(message)
  return result.data
}

export function transitionAllowed(from, to) {
  return (from === 'new' && to === 'accepted') || (from === 'accepted' && ['completed', 'failed'].includes(to))
}

export async function readWorkspace(client, profile) {
  // RLS is authoritative; explicit filters reduce unnecessary records.
  let tasks = client.from('tasks').select('id,title,description,deadline,category,priority_level,status,assigned_to_id,created_at')
  if (profile.role !== 'admin') tasks = tasks.eq('assigned_to_id', profile.id)
  const taskResult = await tasks.order('created_at', {ascending:false})
  const rows = requireData(taskResult, 'Unable to load tasks.')
  if (profile.role !== 'admin') return {tasks: rows, employees: []}
  const employees = requireData(await client.from('profiles').select('id,email,full_name').eq('role','employee').order('full_name'), 'Unable to load employees.')
  return {tasks: rows, employees}
}

export async function assignTask(client, profile, form) {
  if (profile.role !== 'admin') throw new Error('Admin access required.')
  return requireData(await client.from('tasks').insert({
    title: form.title.trim(), description: form.description.trim(), deadline: form.deadline || null,
    assigned_to_id: form.assigned_to_id, status: 'new', created_by: profile.id,
    priority_level: form.priority_level, category: form.category.trim() || 'General'
  }).select('id').single(), 'Task assignment failed.')
}

export async function changeStatus(client, profile, task, next) {
  if (profile.role !== 'employee' || task.assigned_to_id !== profile.id || !transitionAllowed(task.status, next)) throw new Error('Invalid task change.')
  return requireData(await client.from('tasks').update({status: next}).eq('id',task.id).eq('status',task.status).eq('assigned_to_id', profile.id).select('id').single(), 'Task update failed. Refresh and retry.')
}
