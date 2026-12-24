import {readFile,readdir} from 'node:fs/promises'
import {join} from 'node:path'
import assert from 'node:assert/strict'
async function bundle(dir) {
  return (await Promise.all((await readdir(dir,{recursive:true})).filter(x=>x.endsWith('.js')).map(x=>readFile(join(dir,x),'utf8')))).join('\n')
}
const demo = await bundle('dist')
const workspace = await bundle('dist-workspace')
assert.ok(demo.includes('Invalid demo email or password.'))
assert.ok(!demo.includes('ems-workspace-auth-v1'))
assert.ok(!workspace.includes('Invalid demo email or password.'))
assert.ok(!workspace.includes('local-admin'))
assert.ok(workspace.includes('Workspace configuration is missing or invalid'))
console.log('Separate demo and production-workspace bundles verified.')
