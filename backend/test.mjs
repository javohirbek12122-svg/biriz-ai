import {DatabaseSync} from 'node:sqlite'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const read=f=>readFileSync(new URL(f,import.meta.url),'utf8')
const {storeRequest,blank,identity,body,json,available,lotBy,record,cost,check}=new Function(read('../src/model.js')+'\n'+read('store.mjs').replace(/^import .*$/m,'').replace(/^export \{.*$/m,'').replace('export async','async')+';return {storeRequest,blank,identity,body,json,available,lotBy,record,cost,check}')()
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

sql.exec(read('0001_sales.sql'))
const deps={storeRequest,identity,body,json,available,lotBy,record,cost,check}
const sales=new Function(...Object.keys(deps),read('sales.mjs').replace(/^import .*$/gm,'').replace('export async','async')+';return salesRequest')(...Object.values(deps))
async function api(who,op,args={},status=200){
 const req=new Request('https://example.com/api/store',{method:'POST',headers:{'sec-fetch-site':'same-origin','content-type':'application/json','x-biriz':'sales'},body:JSON.stringify({op,...args})})
 const res=await sales(req,db,who)
 const data=await res.json()
 assert.equal(res.status,status,op+' '+JSON.stringify(data).slice(0,95))
 return data
}
const seller=await call('seller')
seller.value.lots.push({id:'A01',name:'Gala',origin:'Private farm',note:'Secret inventory',photo:'',sample:[],weight:500000,price:8000,date:'2026-12-18',ts:Date.now()})
await call('seller',seller)
const {account}=seller
const auth={account,revision:1}
const request={...auth,brand:'Sotuvchi',days:1,rows:[{id:'A01',g:100000,price:1,mm:70}]}
await api(null,'publish',request,401)
await api('other','publish',request,409)
await api('seller','publish',{...request,revision:0},409)
const {code}=await api('seller','publish',request)
const listing=await api(null,'view',{code})
assert.deepEqual(listing.rows,[{fruit:'Gala',g:100000,price:8000,mm:70}])
assert(!JSON.stringify(listing).includes('Private'))
const receipt=crypto.randomUUID(),order={code,receipt,weights:[80000],client:'Sinov',message:'Ertaga',contact:'@example',consent:true}
await api(null,'send',{...order,weights:[100001]},409)
await api(null,'send',{...order,consent:false},422)
await api(null,'send',order)
await api(null,'send',order)
await api(null,'inbox',auth,401)
await api('other','inbox',auth,409)
await api(null,'count',auth,401)
await api('other','count',auth,409)
const signal=await api('seller','count',auth)
assert.equal(signal.n,1)
assert.equal(signal.links,1)
assert.equal(signal.total,1)
assert.equal(signal.revision,1)
assert.equal(signal.client,undefined)
const requests=(await api('seller','inbox',auth)).orders
assert.equal(requests.length,1)
const item=requests[0]
assert.equal(item.items[0].price,8000)
assert.equal((await api(null,'track',{receipt})).contact,undefined)
const choose={...auth,id:item.id,reply:'Tayyor'}
await api('other','accept',choose,409)
await api('seller','accept',{...choose,revision:2},409)
await Promise.all([api('seller','accept',choose),api('seller','accept',choose,409)])
await api('seller','decline',choose,409)
const fresh=await call('seller')
const afterDecision=await api('seller','count',auth)
assert.equal(afterDecision.n,0)
assert.equal(afterDecision.revision,2)
assert(afterDecision.handled>0)
assert.equal(fresh.value.orders.length,1)
const draft=fresh.value.orders[0]
assert.equal(draft.price,8000)
assert.equal(draft.qty,80000)
assert.equal(available(fresh.value,fresh.value.lots[0]),500000)
assert.equal((await api(null,'track',{receipt})).state,'accepted')
const again={...order,receipt:crypto.randomUUID()}
await api(null,'send',again)
fresh.value.lots[0].price=9100
await call('seller',fresh)
assert.equal((await api(null,'view',{code})).rows[0].g,0)
const other=(await api('seller','inbox',auth)).orders.find(x=>x.state==='new')
const reply={account,revision:3,id:other.id,reply:'Boshqa narx'}
await api('seller','accept',reply,409)
await api('seller','decline',reply)
assert.equal((await api(null,'track',{receipt:again.receipt})).state,'declined')
await api('seller','close',{account,code})
await api(null,'view',{code},410)
await api(null,'send',{...order,receipt:crypto.randomUUID()},410)
console.log('PASS: private seller, public catalogue, no forged price, consent, quotas by weight, deduplication, atomic acceptance, stock and price changes, receipt, decline and revocation.')
