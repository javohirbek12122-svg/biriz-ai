import {DatabaseSync} from 'node:sqlite'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const read=f=>readFileSync(new URL(f,import.meta.url),'utf8')
const {storeRequest,blank}=new Function(read('../src/model.js')+'\n'+read('store.mjs').replace(/^import .*$/m,'').replace('export async','async')+';return {storeRequest,blank}')()
const sql=new DatabaseSync(':memory:')
sql.exec(read('0000_store.sql'))
const db={
 prepare(s){return {bind:(...params)=>({run:()=>({meta:sql.prepare(s).run(...params)}),all:()=>({results:sql.prepare(s).all(...params)})})}},
 batch(stmts){
  sql.exec('BEGIN')
  try{const results=stmts.map(t=>t.run());sql.exec('COMMIT');return results}
  catch(e){sql.exec('ROLLBACK');throw e}
 }
}
async function call(owner,payload,status=200,site='same-origin'){
 const req=new Request('https://example.com/api/store',{method:payload?'PUT':'GET',headers:{'sec-fetch-site':site,'content-type':'application/json','x-biriz':'store'},body:payload?JSON.stringify(payload):undefined})
 const r=await storeRequest(req,db,owner)
 assert.equal(r.status,status)
 return r.json()
}
await call(null,null,401)
const first=await call('A')
assert.equal(first.revision,0)
first.value.company='Sinov'
first.value.log=Array.from({length:340},(_,i)=>({ts:Date.now(),label:'test',info:'a'.repeat(2950)+'🌿'+i}))
await call('B',first,409)
await call('A',first,403,'cross-site')
await call('A',{...first,value:{version:1}},422)
await call('A',first)
await call('A',first,409)
const second=await call('A')
assert.deepEqual(second.value,first.value)
assert.deepEqual((await call('B')).value,blank())
second.value.log=[]
await call('A',second)
await call('A',{...second,value:blank()},409)
const last=await call('A')
assert.equal(last.revision,2)
assert.deepEqual(last.value,second.value)
console.log('PASS: SQLite transactions, login, cross-origin rejection, account isolation, stale writes and chunked round trip.')
