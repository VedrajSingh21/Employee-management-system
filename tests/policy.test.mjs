import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {PGlite} from '@electric-sql/pglite'

test('actual PostgreSQL RLS and transition smoke with disposable Supabase identity shim',async()=>{
  const db = new PGlite()
  try {
    await db.exec(`
      create role anon;
      create role authenticated;
      create schema auth;
      create table auth.users (id uuid primary key, email text);
      create function auth.uid() returns uuid language sql stable as $$
        select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid
      $$;
      grant usage on schema auth to authenticated;
      grant execute on function auth.uid() to authenticated;
    `)
    await db.exec(await readFile(new URL('../supabase/production-schema.sql',import.meta.url),'utf8'))
    await db.exec(await readFile(new URL('../supabase/production-policy-smoke.sql',import.meta.url),'utf8'))
    const {rows} = await db.query('select count(*)::int as total from public.profiles')
    assert.equal(rows[0].total,0,'fixture transaction must roll back')
  } finally { await db.close() }
})
