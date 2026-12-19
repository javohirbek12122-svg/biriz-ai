'use strict'
// A visible view refreshes only its own data. Match both the route and the DOM
// node after each await so a late response cannot overwrite another account.
function salesWatch({read,fetchData,apply,problem,interval=30000}){
 let inflight=null,last=0
 return async (immediate=false)=>{
  const view=read()
  if(!view||inflight||(!immediate&&Date.now()-last<interval))return
  const ticket={}
  inflight=ticket;last=Date.now()
  const current=()=>{
   const next=read()
   return next&&next.key===view.key&&next.node===view.node
  }
  try{
   const result=await fetchData(view)
   if(current())await apply(view,result)
  }catch(error){
   if(current())problem(view,error)
  }finally{
   if(inflight===ticket)inflight=null
  }
 }
}
function mailChanged(data,n){
 const requests=data.orders
 return requests.length!==n.total||requests.filter(r=>r.state==='new').length!==n.n||
  Math.max(0,...requests.map(r=>r.created))!==n.latest||
  Math.max(0,...requests.map(r=>r.handled))!==n.handled||
  data.links.length!==n.links||data.links.some(r=>r.expires<=n.checked)
}
function checkStatus(element,message,error=false){
 if(!element)return
 element.textContent=message
 element.classList.toggle('issue',error)
}
function watchTarget(){
 if(!hosted||document.hidden||dlg.open||writing||loadingStore)return
 const node=$('publicCard')
 if(publicSalesRoute()){
  if(location.hash.startsWith('#holat/')&&node&&$('receiptWatch'))return {key:location.hash,node,buyer:true}
  return
 }
 if(document.body.classList.contains('front')||!inCloud())return
 if(page==='inbox'&&$('mailWatch')&&$('mailWatch').dataset.loaded)
  return {key:accountId+'inbox',node:$('mailWatch')}
 if(page==='home'&&$('mailCount'))return {key:accountId+'home',home:true,node:$('mailCount')}
}
const checkForNews=salesWatch({
 read:watchTarget,
 fetchData:view=>view.buyer?salesApi('track',{receipt:view.key.slice(7)}):salesApi('count'),
 async apply(view,data){
  if(view.buyer){
   if(data.state!=='new'){
    showReceipt(view.node,data)
    toast('Sotuvchi javob berdi.')
   }else checkStatus($('receiptWatch'),'Javob kutilmoqda · '+time(stamp()).split(' · ').pop()+' da tekshirildi')
   return
  }
  if(view.home){showRequestCount(view.node,data.n);return}
  const unseen=data.n>inboxData.orders.filter(r=>r.state==='new').length
  if(mailChanged(inboxData,data)){
   if(!await refreshInbox(true))return
   if(unseen)toast('Yangi so‘rov keldi.')
  }
  if(view.node.isConnected)markChecked(view.node,data.revision)
 },
 problem(view){
  if(view.home){view.node.textContent='Ulanish uzildi. Qayta tekshiriladi.';return}
  checkStatus(view.buyer?$('receiptWatch'):view.node,'Hozir tekshirib bo‘lmadi. Yana urinib ko‘ramiz.',true)
 }
})
function markChecked(el,rev){
 const changed=Number.isSafeInteger(rev)&&rev!==revision
 checkStatus(el,changed?'Ombor boshqa oynada o‘zgardi. “Yangilash”ni bosing.':'Har 30 soniyada tekshiriladi · '+time(stamp()).split(' · ').pop(),changed)
}
if(hosted){
 setInterval(()=>checkForNews(),30000)
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)checkForNews(true)})
 window.addEventListener('online',()=>checkForNews(true))
 window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()})
 dlg.addEventListener('close',()=>checkForNews())
}
