import { useEffect, useRef, useState } from 'react'
import { createClient } from '@supabase/supabase-js'
import { validConfig, loadIdentity, readWorkspace, assignTask, changeStatus } from './api.js'

const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_ANON_KEY
const client = validConfig(url, key) ? createClient(url, key, {
  auth: { storageKey: 'ems-workspace-auth-v1', flowType: 'pkce', detectSessionInUrl: true },
}) : null
const empty = {title:'',description:'',deadline:'',assigned_to_id:'',category:'',priority_level:'medium'}
const box = 'rounded-xl border border-[#e6dcde] bg-white p-5 shadow-sm space-y-4'
const button = 'bg-[#7a1c24] text-white rounded px-4 py-2 disabled:opacity-50'
const input = 'border rounded p-2 block w-full border-[#d9cccf]'

export function Workspace() {
  const [profile, setProfile] = useState(null)
  const [data, setData] = useState(null)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [form, setForm] = useState(empty)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const [loading, setLoading] = useState(true)
  const [recovery, setRecovery] = useState(false)
  const epoch = useRef(0)
  const recoveryRef = useRef(false)
  useEffect(() => {
    if (!client) return
    let active = true
    const { data: { subscription } } = client.auth.onAuthStateChange((event, session) => {
      const current = ++epoch.current
      setProfile(null)
      setData(null)
      setLoading(Boolean(session))
      if (event === 'PASSWORD_RECOVERY') {
        recoveryRef.current = true
        setRecovery(true)
        setLoading(false)
        return
      }
      if (!session || recoveryRef.current) { setLoading(false); return }
      // Auth callbacks must return before using the SDK again.
      setTimeout(async () => {
        if (!active || epoch.current !== current) return
        try {
          const identity = await loadIdentity(client)
          const records = await readWorkspace(client, identity)
          if (active && epoch.current === current) { setProfile(identity); setData(records); setError('') }
        } catch {
          if (active && epoch.current === current) setError('Unable to verify workspace access. Sign in again.')
        } finally {
          if (active && epoch.current === current) setLoading(false)
        }
      }, 0)
    })
    return () => { active = false; subscription.unsubscribe() }
  }, [])
  async function perform(fn) {
    setBusy(true); setError(''); setMessage('')
    try { await fn() } catch (e) { setError(e.message || 'Request failed.') } finally { setBusy(false) }
  }
  async function signOut() {
    ++epoch.current; setProfile(null); setData(null)
    recoveryRef.current = false; setRecovery(false)
    const {error: signOutError} = await client.auth.signOut({scope:'local'})
    if (signOutError) throw new Error('Sign-out failed. Close this browser tab and retry.')
  }
  async function refresh(identity) {
    const current = epoch.current
    try {
      const verified = await loadIdentity(client)
      if (verified.id !== identity.id || verified.role !== identity.role) throw new Error('Workspace access changed. Sign in again.')
      const records = await readWorkspace(client, verified)
      if (epoch.current === current) setData(records)
    } catch (error) {
      if (epoch.current === current) { setProfile(null); setData(null) }
      throw error
    }
  }
  async function login(e) {
    e.preventDefault()
    await perform(async () => {
      const {error: loginError} = await client.auth.signInWithPassword({email: email.trim(), password})
      setPassword('')
      if (loginError) throw new Error('Unable to sign in.')
    })
  }
  async function reset() {
    await perform(async () => {
      const {error: resetError} = await client.auth.resetPasswordForEmail(email.trim(), {redirectTo: window.location.origin})
      if (resetError) throw new Error('Recovery request could not be sent.')
      setMessage('If the account exists, check its email for recovery instructions.')
    })
  }
  async function updatePassword(e) {
    e.preventDefault()
    await perform(async () => {
      if (!recoveryRef.current) throw new Error('Recovery session required.')
      const {error: updateError} = await client.auth.updateUser({password})
      if (updateError) throw new Error('Password update failed.')
      setPassword('')
      await signOut()
      setMessage('Password changed. Sign in again.')
    })
  }
  function mutateStatus(task, next) {
    perform(async()=>{await changeStatus(client,profile,task,next);await refresh(profile);setMessage('Task updated.')})
  }
  if (!client) return <main className="p-8" role="alert">Workspace configuration is missing or invalid. Ask the workspace operator to configure a verified workspace. Demo mode is not available in this build.</main>
  if (loading) return <main className="p-8">Verifying workspace access…</main>
  return <main className="min-h-screen bg-[#f8f5f5] text-[#261d1f] px-4 py-8">
    <div className="max-w-4xl mx-auto space-y-4">
      <h1 className="text-2xl font-bold">Employee Management Workspace</h1>
      <p className="text-sm text-[#6b5b5e]">Dedicated to one organization. Workspace access is provisioned by your administrator.</p>
      {error && <p role="alert" className="text-rose-800">{error}</p>}
      {message && <p role="status">{message}</p>}
      {recovery ? <form className={box} onSubmit={updatePassword}>
        <h2>Choose a new password</h2>
        <label>New password<input className={input} type="password" autoComplete="new-password" minLength={12} required value={password} onChange={e=>setPassword(e.target.value)} /></label>
        <button className={button} disabled={busy}>Update password</button>
      </form> : !profile ? <form className={box} onSubmit={login}>
        <h2>Sign in with your provisioned workspace account</h2>
        <label>Email<input className={input} type="email" required autoComplete="username" value={email} onChange={e=>setEmail(e.target.value)} /></label>
        <label>Password<input className={input} type="password" required autoComplete="current-password" value={password} onChange={e=>setPassword(e.target.value)} /></label>
        <p className="text-sm text-[#6b5b5e]">New team member? Ask your organization's workspace administrator for an invitation. Self-registration is not enabled.</p>
        <button className={button} disabled={busy}>Sign in</button>
        <button type="button" className="underline ml-4" disabled={busy || !email} onClick={reset}>Request recovery email</button>
        <button type="button" className="block underline text-sm" disabled={busy} onClick={()=>perform(signOut)}>Clear existing session</button>
      </form> : <>
        <div className={box}><p>{profile.full_name} · {profile.role}</p>
          <button className={button} disabled={busy} onClick={()=>perform(signOut)}>Sign out</button>
          <button className="underline ml-4" disabled={busy} onClick={()=>perform(()=>refresh(profile))}>Refresh</button>
        </div>
        {profile.role === 'admin' && <form className={box} onSubmit={e=>{e.preventDefault();perform(async()=>{await assignTask(client,profile,form);setForm(empty);await refresh(profile);setMessage('Task assigned.')})}}>
          <h2 className="font-semibold">Assign a task</h2>
          <p>Employee accounts and roles are provisioned by the trusted project operator, never this browser.</p>
          {['title','description','category','deadline'].map(field=><label key={field}>{field}<input className={input} type={field==='deadline'?'date':'text'} required={['title','description'].includes(field)} value={form[field]} onChange={e=>setForm({...form,[field]:e.target.value})}/></label>)}
          <div><label htmlFor="workspace-priority">Priority</label><select id="workspace-priority" className={input} value={form.priority_level} onChange={e=>setForm({...form,priority_level:e.target.value})}>{['low','medium','high'].map(x=><option key={x}>{x}</option>)}</select></div>
          <div><label htmlFor="workspace-employee">Employee</label><select id="workspace-employee" className={input} required value={form.assigned_to_id} onChange={e=>setForm({...form,assigned_to_id:e.target.value})}><option value="">Select employee</option>{data.employees.map(x=><option value={x.id} key={x.id}>{x.full_name}</option>)}</select></div>
          {!data.employees.length && <p role="status" className="text-sm text-[#6b5b5e]">No employee accounts are available. Ask the workspace operator to provision an employee, then refresh.</p>}
          <button className={button} disabled={busy || !data.employees.length}>Assign task</button>
        </form>}
        <TaskList data={data} profile={profile} busy={busy} onStatus={mutateStatus}/>
      </>}
    </div>
  </main>
}

function TaskList({ data, profile, busy, onStatus }) {
  return <section className={box}><h2 className="font-semibold">Tasks</h2>
          {!data.tasks.length && <p>{profile.role === 'admin' ? 'No assigned tasks yet. Assign a task once an employee is available.' : 'No assigned tasks yet. Your assigned work will appear here after your manager creates it.'}</p>}
          {data.tasks.map(task=><article key={task.id} className="border rounded p-4 space-y-2">
            <h3 className="font-semibold">{task.title}</h3><p>{task.description}</p><p>Status: {task.status} · {task.priority_level}</p>
            {profile.role==='admin' && <p>Assignee: {data.employees.find(e=>e.id===task.assigned_to_id)?.full_name || 'Unavailable'}</p>}
            {profile.role==='employee' && (task.status==='new'?['accepted']:task.status==='accepted'?['completed','failed']:[]).map(next=><button key={next} className={button+' mr-2'} disabled={busy} onClick={()=>onStatus(task,next)}>{next}</button>)}
          </article>)}
        </section>
}
