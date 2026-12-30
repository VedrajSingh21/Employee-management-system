import { test } from 'node:test'
import assert from 'node:assert/strict'
import { validConfig, loadIdentity, readWorkspace, assignTask, changeStatus, transitionAllowed } from '../src/production/api.js'

const url = 'http://127.0.0.1:54321'
const publishable = 'sb_publishable_syntheticOnly00'
const token = role => 'header.' + Buffer.from(JSON.stringify({role})).toString('base64url') + '.signature'
const employee = {id:'employee1',role:'employee'}
const user = {id:'employee1'}
const admin = {id:'admin1',role:'admin'}

test('configuration rejects demo placeholders, invalid origins, missing config and service credentials', () => {
  assert.equal(validConfig(url,publishable),true)
  assert.equal(validConfig(url,token('anon')),true)
  for (const [u,k] of [[url,token('service_role')],[url,'sb_secret_syntheticOnly000'],[url,''],['https://your-project-ref.supabase.co',publishable],['http://remote.example',publishable],['https://example.com/path',publishable],['https://name:password@example.com/',publishable]]) {
    assert.equal(validConfig(u,k),false)
  }
})
function identityClient(profile, authError = null, profileError = null) {
  return {
    auth: { async getUser(){return {data:{user},error:authError}} },
    from(table) {
      assert.equal(table,'profiles')
      return {
        select(columns){assert.equal(columns,'id,email,full_name,role');return this},
        eq(key,value){assert.deepEqual([key,value],['id',user.id]);return this},
        async maybeSingle(){return {data:profile,error:profileError}},
      }
    }
  }
}
test('identity derives role only from own verified Supabase profile',async()=>{
  assert.deepEqual(await loadIdentity(identityClient(employee)),employee)
  for (const profile of [null,{...employee,id:'different'},{...employee,role:'owner'}]) {
    await assert.rejects(loadIdentity(identityClient(profile)),/No authorized/)
  }
  await assert.rejects(loadIdentity(identityClient(employee,new Error('expired'))),/Sign in required/)
  await assert.rejects(loadIdentity(identityClient(employee,null,new Error('network'))),/No authorized/)
})
function mockQuery(result, calls=[]) {
  return {
    select(...args){calls.push(['select',...args]);return this},
    eq(...args){calls.push(['eq',...args]);return this},
    order(...args){calls.push(['order',...args]);return Promise.resolve(result)},
    insert(...args){calls.push(['insert',...args]);return this},
    update(...args){calls.push(['update',...args]);return this},
    single(){return Promise.resolve(result)}
  }
}
test('employee reads only own tasks and never fetches employee directory',async()=>{
  const calls=[]
  const client={from(table){calls.push(['from',table]);return mockQuery({data:[]},calls)}}
  assert.deepEqual(await readWorkspace(client,employee),{tasks:[],employees:[]})
  assert.deepEqual(calls.filter(x=>x[0]==='from'),[['from','tasks']])
  assert.ok(calls.some(x=>x[0]==='eq'&&x[1]==='assigned_to_id'&&x[2]===employee.id))
  await assert.rejects(readWorkspace({from(){return mockQuery({error:'offline'})}},employee),/Unable to load/)
})
test('admin assignment fixes immutable fields and reports remote rejection',async()=>{
  const calls=[]
  const client={from(){return mockQuery({data:{id:'task'}},calls)}}
  const form={title:'Demo',description:'Synthetic',assigned_to_id:employee.id,status:'completed',created_by:'other',priority_level:'low',category:''}
  assert.deepEqual(await assignTask(client,admin,form),{id:'task'})
  const row=calls.find(x=>x[0]==='insert')[1]
  assert.equal(row.status,'new')
  assert.equal(row.created_by,admin.id)
  await assert.rejects(assignTask(client,employee,form),/Admin access required/)
  await assert.rejects(assignTask({from(){return mockQuery({error:'offline'})}},admin,form),/Task assignment failed/)
})
test('status change checks ownership, workflow, stale row, and remote errors',async()=>{
  const task={id:'task',status:'new',assigned_to_id:employee.id}
  const calls=[]
  const client={from(){return mockQuery({data:{id:'task'}},calls)}}
  assert.equal(transitionAllowed('new','completed'),false)
  assert.equal(transitionAllowed('accepted','failed'),true)
  await assert.rejects(changeStatus(client,admin,task,'accepted'),/Invalid task change/)
  await assert.rejects(changeStatus(client,employee,task,'completed'),/Invalid task change/)
  await assert.rejects(changeStatus(client,employee,{...task,assigned_to_id:'other'},'accepted'),/Invalid task change/)
  await changeStatus(client,employee,task,'accepted')
  assert.deepEqual(calls.find(x=>x[0]==='update'),['update',{status:'accepted'}])
  assert.ok(calls.some(x=>x[0]==='eq' && x[1]==='status' && x[2]==='new'))
  await assert.rejects(changeStatus({from(){return mockQuery({error:'stale'})}},employee,task,'accepted'),/Task update failed/)
})
