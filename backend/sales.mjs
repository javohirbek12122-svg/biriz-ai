// Public capabilities are random, revocable catalogue URLs and per-request receipts.
// Read identity only from trusted middleware. Prices and ownership come from D1.
import {identity,body,json,storeRequest} from './store.mjs'
import {available,lotBy,record,cost,check} from './validate.mjs'
const dayMs=86400000
const uuid=()=>crypto.randomUUID()
function need(ok,status=422,error='invalid'){
 if(!ok)throw Object.assign(new Error(error),{status})
}
function key(s){
 need(typeof s==='string'&&/^[\da-f]{8}-[\da-f]{4}-4[\da-f]{3}-[89ab][\da-f]{3}-[\da-f]{12}$/.test(s),404,'missing')
 return s
}
function clean(s,n,min=0){
 need(typeof s==='string'&&s.length<=n&&s.trim().length>=min&&!/[\x00-\x09\x0b-\x1f\u202a-\u202e\u2066-\u2069]/u.test(s))
 return s.trim()
}
async function ledger(query,account){
 const rows=await query('SELECT revision,part FROM ledger JOIN ledger_chunks USING(owner) WHERE owner=? ORDER BY position',account)
 need(rows.length,409,'stale')
 const value=JSON.parse(rows.map(r=>r.part).join(''))
 check(value)
 return {value,revision:rows[0].revision,account}
}
function usable(d,r){
 const l=lotBy(d,r.lot)
 return l&&l.name===r.fruit&&l.price===r.price&&l.ts===r.ts?Math.min(available(d,l),r.g):0
}
function pack(items){return items.map(({fruit,g,price,mm})=>({fruit,g,price,mm}))}
export async function salesRequest(req,db,owner){
 const statement=(sql,...args)=>db.prepare(sql).bind(...args)
 const query=async(...a)=>(await statement(...a).all()).results
 const first=async(...a)=>(await query(...a))[0]
 const change=async(...a)=>(await statement(...a).run()).meta.changes===1
 try{
  const site=req.headers.get('sec-fetch-site')
  need(req.method==='POST'&&(!site||site==='same-origin')&&req.headers.get('x-biriz')==='sales'&&req.headers.get('content-type')?.split(';')[0]==='application/json',403,'origin')
  let p
  try{p=JSON.parse(await body(req,16384))}catch{}
  need(p&&typeof p.op==='string')
  const now=Date.now(),cutoff=now-30*dayMs
  if(p.op==='track'){
   const r=await first('SELECT state,reply,created,handled,items FROM enquiries WHERE receipt=? AND created>=?',key(p.receipt),cutoff)
   need(r,404,'missing')
   return json(200,{...r,items:pack(JSON.parse(r.items))})
  }
  if(['view','send'].includes(p.op)){
   const code=key(p.code)
   if(p.op==='send'){
    const old=await first('SELECT catalogue,created FROM enquiries WHERE receipt=?',key(p.receipt))
    if(old){need(old.catalogue===code&&old.created>=cutoff,409,'duplicate');return json(200,{sent:true})}
   }
   const list=await first('SELECT owner,brand,expires,items FROM catalogues WHERE code=? AND closed=0 AND expires>?',code,now)
   need(list,410,'closed')
   const {value,revision}=await ledger(query,list.owner)
   const rows=JSON.parse(list.items).map(r=>({...r,g:usable(value,r)}))
   if(p.op==='view')return json(200,{brand:list.brand,expires:list.expires,rows:pack(rows)})
   const client=clean(p.client,70,2),contact=clean(p.contact,90,3),message=clean(p.message,350)
   need(p.consent===true&&Array.isArray(p.weights)&&p.weights.length===rows.length)
   const items=rows.map((r,i)=>{
    const g=p.weights[i]
    need(Number.isSafeInteger(g)&&g>=0&&(!g||cost(g,r.price)>0))
    need(g<=r.g,409,'stock')
    return {...r,g}
   }).filter(r=>r.g)
   need(items.length>0)
   // Limits are tested in the insert so simultaneous sends cannot overfill the inbox.
   const added=await change(`INSERT INTO enquiries(id,receipt,owner,catalogue,created,client,contact,message,items)
    SELECT ?,?,c.owner,c.code,?,?,?,?,? FROM catalogues c JOIN ledger l ON c.owner=l.owner
    WHERE c.code=? AND c.closed=0 AND c.expires>? AND l.revision=?
    AND (SELECT count(*) FROM enquiries WHERE catalogue=c.code AND created>?)<10
    AND (SELECT count(*) FROM enquiries WHERE catalogue=c.code)<100
    AND (SELECT count(*) FROM enquiries WHERE owner=c.owner AND created>=?)<1000
    ON CONFLICT(receipt) DO NOTHING`,uuid(),p.receipt,now,client,contact,message,JSON.stringify(items),code,Date.now(),revision,now-60000,cutoff)
   if(!added){
    const exists=await first('SELECT id FROM enquiries WHERE receipt=? AND catalogue=?',p.receipt,code)
    need(exists,409,'retry')
   }
   return json(200,{sent:true})
  }
  need(owner,401,'login')
  const account=await identity(owner)
  need(account===p.account,409,'stale')
  if(p.op==='publish'){
   const {value,revision}=await ledger(query,account)
   need(p.revision===revision,409,'stale')
   const brand=clean(p.brand,80)
   need([1,3,7].includes(p.days)&&Array.isArray(p.rows)&&p.rows.length&&p.rows.length<=12)
   const items=p.rows.map(r=>{
    const lot=lotBy(value,r?.id)
    need(lot&&lot.price>0&&Number.isInteger(r.g)&&r.g>0&&r.g<=available(value,lot)&&cost(r.g,lot.price)>0&&Number.isInteger(r.mm)&&r.mm>0&&r.mm<=500)
    return {lot:lot.id,ts:lot.ts,fruit:lot.name,price:lot.price,g:r.g,mm:r.mm}
   })
   need(new Set(items.map(r=>r.fruit)).size===items.length)
   const code=uuid(),expires=now+p.days*dayMs
   const ok=await change(`INSERT INTO catalogues(code,owner,brand,items,created,expires)
     SELECT ?,owner,?,?,?,? FROM ledger WHERE owner=? AND revision=?
     AND (SELECT count(*) FROM catalogues WHERE owner=? AND created>=?)<100`,
     code,brand,JSON.stringify(items),now,expires,account,revision,account,cutoff)
   need(ok,409,'quota')
   return json(200,{code,expires})
  }
  if(p.op==='close'){
   need(await change('UPDATE catalogues SET closed=1 WHERE code=? AND owner=?',key(p.code),account),404,'missing')
   return json(200,{closed:true})
  }
  if(p.op==='count'){
   const status=await first(`SELECT count(*) total,coalesce(sum(state='new'),0) n,
     coalesce(max(created),0) latest,coalesce(max(handled),0) handled,
     (SELECT count(*) FROM catalogues WHERE owner=? AND closed=0 AND expires>?) links,
     (SELECT revision FROM ledger WHERE owner=?) revision
     FROM enquiries WHERE owner=? AND created>=?`,account,now,account,account,cutoff)
   return json(200,{...status,checked:now})
  }
  if(p.op==='inbox'){
   await db.batch([
    statement('DELETE FROM enquiries WHERE owner=? AND created<?',account,cutoff),
    statement('DELETE FROM catalogues WHERE owner=? AND created<? AND NOT EXISTS(SELECT 1 FROM enquiries WHERE catalogue=catalogues.code)',account,cutoff)
   ])
   const orders=await query('SELECT id,created,client,contact,message,state,items,reply,drafts,handled FROM enquiries WHERE owner=? AND created>=? ORDER BY created DESC',account,cutoff)
   const links=await query('SELECT code,brand,expires,items FROM catalogues WHERE owner=? AND closed=0 AND expires>? ORDER BY created DESC',account,now)
   const row=await first('SELECT revision FROM ledger WHERE owner=?',account)
   return json(200,{revision:row?.revision||0,orders:orders.map(r=>({...r,items:JSON.parse(r.items),drafts:JSON.parse(r.drafts)})),links:links.map(r=>({...r,items:pack(JSON.parse(r.items))}))})
  }
  need(['accept','decline'].includes(p.op))
  const id=key(p.id),reply=clean(p.reply,350)
  if(p.op==='decline'){
   need(await change("UPDATE enquiries SET state='declined',reply=?,handled=? WHERE owner=? AND id=? AND state='new' AND created>=?",reply,now,account,id,cutoff),409,'processed')
   return json(200,{handled:true})
  }
  const row=await first("SELECT client,items FROM enquiries WHERE owner=? AND id=? AND state='new' AND created>=?",account,id,cutoff)
  need(row,409,'processed')
  const doc=await ledger(query,account)
  need(doc.revision===p.revision,409,'stale')
  const d=doc.value,ids=[]
  let seq=d.orders.reduce((n,o)=>Math.max(n,Number(o.id.slice(3))+1),1001)
  for(const r of JSON.parse(row.items)){
   need(usable(d,r)===r.g,409,'stock')
   const oid='BZ-'+seq++
   ids.push(oid)
   d.orders.unshift({id:oid,ts:now,lot:r.lot,buyer:row.client,qty:r.g,price:r.price,mm:r.mm,note:'Katalog · '+id.slice(0,8),sent:0,cancel:false,events:[]})
  }
  record(d,'Katalogdan taklif',ids.join(', ')+' · '+row.client,now)
  const put=new Request(req.url,{method:'PUT',body:JSON.stringify(doc),headers:{'content-type':'application/json','x-biriz':'store'}})
  return await storeRequest(put,db,owner,{id,reply,ids})
 }catch(err){return err.status?json(err.status,{error:err.message}):json(503,{error:'unavailable'})}
}
