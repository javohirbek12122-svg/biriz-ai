'use strict';
// Each mode has its own document. Compare and write within one read/write
// transaction so simultaneous edits in two tabs cannot silently replace data.
let connection,writing=false,readSession=0,corruptCopy
const DB_NAME='biriz-ai-v1', STORE='workspaces'
function connectStorage(){
 if(connection)return Promise.resolve(connection)
 return new Promise((resolve,reject)=>{
  const request=indexedDB.open(DB_NAME,1)
  request.onupgradeneeded=()=>request.result.createObjectStore(STORE)
  request.onblocked=()=>reject(Error('Boshqa oynalarni yoping.'))
  request.onerror=()=>reject(request.error)
  request.onsuccess=()=>{
   connection=request.result
   connection.onversionchange=()=>{connection.close();connection=null}
   resolve(connection)
  }
 })
}
async function transaction(target,change){
 const conn=await connectStorage()
 return new Promise((resolve,reject)=>{
  const tx=conn.transaction(STORE,'readwrite'), store=tx.objectStore(STORE)
  let result,issue
  tx.oncomplete=()=>resolve(result)
  tx.onabort=()=>reject(issue||tx.error||Error('Tranzaksiya bajarilmadi.'))
  const request=store.get(target)
  request.onsuccess=()=>{
   try{
    const last=request.result
    result=change(last)
    if(last!==result)store.put(result,target)
   }catch(e){issue=e;tx.abort()}
  }
 })
}
async function loadDB(target){
 const run=++readSession
 let current,legacy
 try{
  current=await transaction(target,row=>{
   if(row)return row
   // Only import localStorage on the original offline file, never another Pages project.
   if(location.protocol==='file:')try{legacy=localStorage.getItem('biriz-v1-'+target)}catch{}
   const value=legacy?JSON.parse(legacy):target==='demo'?seed():blank()
   check(value)
   return {revision:1,value}
  })
  check(current.value)
  if(run!==readSession)return false
  db=current.value;revision=current.revision;volatile=false;bad=false
 }catch(err){
  if(run!==readSession)return false
  corruptCopy=legacy||JSON.stringify(current?.value)
  bad=!!corruptCopy;volatile=!bad;revision=null
  db=bad||target!=='demo'?blank():seed()
 }
 mode=target
 try{localStorage.setItem('biriz-active-v1',target)}catch{}
 return true
}
async function save(fn,message){
 if(writing)return false
 writing=true
 try{
  requireOk(!bad,'Yozuvni o‘qib bo‘lmadi. Asl faylni saqlab oling.')
  const next=structuredClone(db)
  fn(next);check(next)
  if(!volatile){
   const key=mode,version=revision
   const result=await transaction(key,last=>{
    const old=last?.revision
    if(old!==version)throw Error('stale')
    return {revision:old+1,value:next}
   })
   revision=result.revision
  }
  db=next;dlg.close();render();toast(message);return true
 }catch(e){
  if(e.message==='stale'){dlg.close();await loadDB(mode);render();toast('Boshqa oynada yozuv yangilandi. O‘zgarishni qaytadan kiriting.')}
  else fail(e.name==='QuotaExceededError'?'Joy yetmadi. Yozuv saqlanmadi.':e.message)
  return false
 }finally{writing=false}
}
async function boot(){
 let initial='demo'
 try{if(localStorage.getItem('biriz-active-v1')==='real')initial='real'}catch{}
 await loadDB(initial)
 if(location.hash)route()
}
