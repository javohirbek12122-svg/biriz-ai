// Only trusted hosting middleware can supply the third argument.
import {check,blank} from './validate.mjs'
const limit=8*1024*1024
const json=(code,data)=>Response.json(data,{status:code,headers:{'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}})
async function body(req,max=limit){
 if(!req.body||Number(req.headers.get('content-length'))>max)return
 const reader=req.body.getReader(),decoder=new TextDecoder('utf-8',{fatal:true})
 let size=0,str=''
 while(true){
  const {value,done}=await reader.read()
  if(done)return str+decoder.decode()
  size+=value.byteLength
  if(size>max){await reader.cancel();return}
  str+=decoder.decode(value,{stream:true})
 }
}
async function identity(owner){
 const key=await crypto.subtle.digest('SHA-256',new TextEncoder().encode('biriz.v1:'+owner))
 const account=Array.from(new Uint8Array(key),b=>b.toString(16).padStart(2,'0')).join('')
 return account
}
export {identity,body,json}
export async function storeRequest(req,db,owner,decision=null){
 if(!owner)return json(401,{error:'login'})
 const account=await identity(owner)
 try{
  if(req.method==='GET'){
   const rows=(await db.prepare('SELECT revision,updated,part FROM ledger JOIN ledger_chunks USING(owner) WHERE owner=? ORDER BY position').bind(account).all()).results
   if(!rows.length)return json(200,{account,revision:0,updated:0,value:blank()})
   const value=JSON.parse(rows.map(r=>r.part).join(''))
   check(value)
   return json(200,{account,revision:rows[0].revision,updated:rows[0].updated,value})
  }
  if(req.method!=='PUT')return json(405,{error:'method'})
  // Some clients omit Fetch Metadata. A non-simple header is mandatory and no CORS is enabled.
  const site=req.headers.get('sec-fetch-site')
  if((site&&site!=='same-origin')||req.headers.get('content-type')?.split(';')[0].trim().toLowerCase()!=='application/json'||req.headers.get('x-biriz')!=='store')return json(403,{error:'origin'})
  const raw=await body(req)
  if(!raw)return json(413,{error:'size'})
  let data,parts
  try{
   data=JSON.parse(raw)
   if(data.account!==account)return json(409,{error:'stale'})
   if(!Number.isSafeInteger(data.revision)||data.revision<0)throw Error()
   const v=data.value
   if(v.lots.length>1500||v.orders.length>5000||v.log.length>30000)return json(413,{error:'size'})
   check(v)
   // Split between code points. Each D1 row fits even with non-Latin notes.
   const str=JSON.stringify({version:1,company:v.company,lots:v.lots,orders:v.orders,log:v.log})
   if(new TextEncoder().encode(str).length>limit)return json(413,{error:'size'})
   parts=[]
   for(let i=0;i<str.length;){
    let end=Math.min(i+465000,str.length)
    if(end<str.length&&/[\uD800-\uDBFF]/.test(str[end-1]))end--
    parts.push(str.slice(i,end));i=end
   }
  }catch{return json(422,{error:'invalid'})}
  const token=crypto.randomUUID(),updated=Date.now(),revision=data.revision+1
  const claim=data.revision===0
   ?db.prepare('INSERT INTO ledger (owner,revision,token,updated) VALUES (?,1,?,?) ON CONFLICT(owner) DO NOTHING').bind(account,token,updated)
   :decision?db.prepare("UPDATE ledger SET revision=revision+1,token=?,updated=? WHERE owner=? AND revision=? AND EXISTS(SELECT 1 FROM enquiries WHERE id=? AND owner=? AND state='new')").bind(token,updated,account,data.revision,decision.id,account)
   :db.prepare('UPDATE ledger SET revision=revision+1,token=?,updated=? WHERE owner=? AND revision=?').bind(token,updated,account,data.revision)
  // Batch is one transaction. A stale request cannot delete or insert any chunks.
  const result=await db.batch([claim,
   db.prepare('DELETE FROM ledger_chunks WHERE owner=? AND EXISTS(SELECT 1 FROM ledger WHERE owner=? AND token=?)').bind(account,account,token),
   ...parts.map((part,i)=>db.prepare('INSERT INTO ledger_chunks (owner,position,part) SELECT owner,?,? FROM ledger WHERE owner=? AND token=?').bind(i,part,account,token)),
   ...(decision?[db.prepare("UPDATE enquiries SET state='accepted',reply=?,drafts=?,handled=? WHERE id=? AND owner=? AND state='new' AND EXISTS(SELECT 1 FROM ledger WHERE owner=? AND token=?)").bind(decision.reply,JSON.stringify(decision.ids),updated,decision.id,account,account,token)]:[])
  ])
  return result[0].meta.changes===1?json(200,{revision,updated}):json(409,{error:'stale'})
 }catch{return json(503,{error:'unavailable'})}
}
