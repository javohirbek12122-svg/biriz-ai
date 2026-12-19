'use strict'
let inboxRun=0, inboxTab='new', inboxSearch='', inboxData, inboxAccount, demoMessage
function inboxHeader(){
 return `<div class="mail-banner">
  <div>${icon('send',23)}<span><b>Xaridor so‘rovlari</b><small id="mailCount">${inCloud()?'Katalogdan kelgan xabarlar':mode==='demo'?'Namunani ko‘rish':'Onlayn katalogga o‘tish'}</small></span></div>
  ${button('So‘rovlarni ochish',"go('inbox')",'list','outline')}</div>`
}
async function countRequests(){
 const el=$('mailCount'),owner=accountId
 if(!el||!inCloud()||document.hidden||page!=='home'||document.body.classList.contains('front'))return
 try{
  const {n}=await salesApi('count')
  if(!el.isConnected||owner!==accountId||!inCloud())return
  showRequestCount(el,n)
 }catch{el.textContent='Yangilash uchun bo‘limni oching.'}
}
function showRequestCount(el,n){
 el.textContent=n?n+' ta yangi so‘rov':'Yangi so‘rov yo‘q'
 el.closest('.mail-banner').classList.toggle('has-mail',!!n)
}
function demoInquiry(boxes=3){
 const lot=db.lots.find(l=>l.name==='Gala'&&available(db,l)>0&&l.price)||db.lots.find(l=>available(db,l)>0&&l.price)
 if(!lot)return
 demoMessage={id:'namuna',created:stamp(),client:'Bahor Market',contact:'Sinov xaridori',message:'Ertaga ertalab olib ketaman. Mahsulotni tayyorlab bera olasizmi?',state:'new',drafts:[],
 items:[{lot:lot.id,ts:lot.ts,g:Math.min(boxes*20000,available(db,lot)),fruit:lot.name,price:lot.price,mm:65}]}
}
async function previewBuyer(){
 if(!db)return ready.then(previewBuyer)
 if(writing||loadingStore)return
 if(mode!=='demo'&&!await loadDB('demo'))return
 demoInquiry(+$('boxDemo').textContent)
 inboxTab='new';inboxSearch=''
 go('inbox')
}
function inboxPage(){
 const local=!hosted&&mode==='real'
 if(local)return `<section class="card mail-welcome"><h2>Xaridorlardan so‘rov oling</h2>
 <p>Bu ombor shu brauzerda saqlanadi. Onlayn so‘rovlarni olish uchun serverli saytda hisobingizga kiring. Mavjud partiyalarni sozlamalardan JSON orqali ko‘chirishingiz mumkin.</p>
 <div class="actions"><a href="${salesHome}" class="btn primary">Onlayn saytni ochish</a>${button('Zaxira olish','backup()','download','outline')}</div></section>`
 return `<section id="inboxRoot" class="card inbox">
 <div class="mail-intro"><div><h2>${mode==='demo'?'Sinov so‘rovi':'Xaridorlardan kelgan so‘rovlar'}</h2>
 <p>${mode==='demo'?'Mashq uchun namuna. Haqiqiy xabar yuborilmaydi.':'Oxirgi 30 kun. Qabul qilingan so‘rovdan taklif yaratiladi. Jo‘natish alohida tasdiqlanadi.'}</p></div>
 ${mode==='demo'?(hosted?button('Onlayn boshlash','launchSeller()','store','primary'):`<a class="btn primary" href="${salesHome}">Onlayn boshlash</a>`):button('Katalog yaratish','makeSheet()','plus','primary')}</div>
 <div class="mail-controls"><div id="mailTabs"></div>
 <div class="mail-search">${icon('search',18)}<input type="search" id="mailSearch" aria-label="So‘rovlarni qidirish" placeholder="Ism, nav yoki izoh" maxlength="80" value="${esc(inboxSearch)}"></div></div>
 ${inCloud()?'<div id="mailWatch" class="refresh-line"></div>':''}
 <div role="status" id="mailNotice" >So‘rovlar ochilmoqda…</div><div id="mailList"></div></section>`
}
async function refreshInbox(quiet=false){
 const root=$('inboxRoot'),seq=++inboxRun,owner=accountId
 if(!root)return
 if(inboxAccount!==mode+owner){
  inboxTab='new';inboxSearch='';$('mailSearch').value=''
  inboxAccount=mode+owner
 }
 try{
  if(mode==='demo'){
   if(!demoMessage)demoInquiry()
   inboxData={orders:demoMessage?[demoMessage]:[],links:[]}
  }else{
   const data=await salesApi('inbox')
   if(!root.isConnected||seq!==inboxRun||accountId!==owner||quiet&&(dlg.open||writing||loadingStore||document.hidden))return false
   inboxData=data
   $('mailWatch').dataset.loaded='1'
   markChecked($('mailWatch'),data.revision)
  }
  $('mailSearch').oninput=e=>{inboxSearch=e.target.value;drawInbox()}
  drawInbox()
  return true
 }catch(e){
  if(root.isConnected&&seq===inboxRun){
   if(quiet)checkStatus($('mailWatch'),'Ulanishni tekshiring. Ro‘yxat qayta yangilanadi.',true)
   else $('mailNotice').textContent=e.message
  }
  return false
 }
}
function drawInbox(){
 const {orders,links}=inboxData
 const pending=orders.filter(r=>r.state==='new')
 const tabs=[['new','Yangi',pending.length],['past','Ko‘rilgan',orders.length-pending.length]]
 if(inCloud())tabs.push(['links','Havolalar',links.length])
 $('mailTabs').innerHTML=tabs.map(([k,title,n])=>`<button data-tab="${k}" aria-pressed="${inboxTab===k}">${title} <span>${n}</span></button>`).join('')
 for(const b of $('mailTabs').children)b.onclick=()=>{inboxTab=b.dataset.tab;inboxSearch='';$('mailSearch').value='';drawInbox()}
 const catalogue=inboxTab==='links',list=$('mailList')
 const rows=(catalogue?links:orders.filter(r=>(r.state==='new')===(inboxTab==='new'))).filter(r=>normal([r.client,r.contact,r.message,r.brand,lineText(r.items)].join(' ')).includes(normal(inboxSearch)))
 $('mailNotice').textContent=catalogue?'Yopilgan havola orqali boshqa so‘rov yuborib bo‘lmaydi.':rows.length?rows.length+' ta so‘rov · '+money(sum(rows,r=>liveTotal(r.items))):''
 list.innerHTML=rows.map((r,i)=>`<article class="mail-item">
 <div><div class="mail-by"><strong>${esc(catalogue?r.brand||'Katalog':r.client)}</strong>${catalogue?'':liveLabel(r.state)}</div>
 <p>${esc(lineText(r.items))}</p><small>${time(catalogue?r.expires:r.created)}${catalogue?' gacha':''}</small></div>
 ${catalogue?`<div class="actions">${button('Ulashish',`liveLink(catalogueUrl('${r.code}'))`,'copy','outline')}${button('Yopish',`closeCatalogue('${r.code}')`,'x','subtle')}</div>`:`<div class="mail-action"><b>${money(liveTotal(r.items))}</b>
 <button class="btn ${r.state==='new'?'primary':'outline'}" data-look="${i}">${r.state==='new'?'Ko‘rib chiqish':'Tafsilotlar'}</button></div>`}
 </article>`).join('')||empty(inboxSearch?'Mos so‘rov topilmadi.':catalogue?'Faol havolalar yo‘q.':inboxTab==='past'?'Ko‘rib chiqilgan so‘rovlar shu yerda turadi.':'Yangi so‘rov yo‘q. Katalogni xaridor bilan ulashing.',mode==='demo'?button('Yangi namuna','previewBuyer()','plus','outline'):'')
 for(const b of list.querySelectorAll('[data-look]'))b.onclick=()=>reviewInquiry(rows[+b.dataset.look])
}
function closeCatalogue(code){
 popup('Katalog yopilsinmi?',`<p>Bu havola boshqa ishlamaydi. Kelgan so‘rovlar saqlanadi.</p><div class="actions foot">${button('Ortga','dlg.close()','','outline')}<button class="btn subtle" id="closeNow">Havolani yopish</button></div>`)
 $('closeNow').onclick=async()=>{
  try{await salesApi('close',{code});dlg.close();await refreshInbox()}
  catch(e){fail(e.message)}
 }
}
function reviewInquiry(r){
 const demo=mode==='demo',pending=r.state==='new'
 let ok=true
 const checks=r.items.map(x=>{
  const l=getLot(x.lot),matches=l&&l.ts===x.ts&&l.name===x.fruit&&x.price===l.price
  const enough=matches&&available(db,l)>=x.g
  if(!enough)ok=false
  const suitable=l?.sample.filter(mm=>mm>=x.mm).length
  return `<div class="mail-check"><strong>${esc(x.fruit)} · ${kg(x.g)} · ${x.mm} mm</strong><span>${money(x.price)}/kg</span>
  ${pending?`<small class="${enough?'':'live-error'}">${!matches?'Partiya yoki narx o‘zgargan.':!enough?'Qoldiq yetarli emas.':'#'+esc(l.id)+' · '+kg(available(db,l))+' mavjud · '+(l.sample.length?suitable+' / '+l.sample.length+' ta namuna mos':'Namuna kiritilmagan')}</small>`:''}</div>`
 }).join('')
 const history=db.orders.filter(o=>normal(o.buyer)===normal(r.client)&&o.sent)
 const debt=sum(history,o=>Math.max(0,stats(o).due))
 const prior=r.drafts.map(getOrder).filter(o=>o&&o.note.includes(r.id.slice(0,8)))
 popup(esc(r.client),`<div class="review">
  <div class="cap">${liveLabel(r.state)} <small>${time(r.created)}</small></div>
  <b>${esc(r.contact)}</b>${r.message?`<blockquote>${esc(r.message)}</blockquote>`:''}
  ${checks}<div class="shop-total">Jami <b>${money(liveTotal(r.items))}</b></div>
  ${pending?`<div class="insight"><b>${icon('spark',17)} SavdoPilot</b>
  <p>${ok?'Miqdor va narx mos. Sifatni jo‘natishdan oldin tekshiring.':'Joriy qoldiq yoki narx mos kelmadi. Omborni yangilang yoki xaridorga yangi shartni yozing.'}</p>
  ${history.length?`<p>Shu nom bilan ${history.length} ta jo‘natma bor. Qarz ${money(debt)}. Xaridorni alohida tekshiring.</p>`:''}</div>
  <label>Xaridorga javob (ixtiyoriy)<textarea id="answerBuyer" maxlength="350" rows="2" placeholder="Masalan, ertaga soat 10 da bog‘lanamiz."></textarea></label>
  <small>${demo?'Faqat demo omborida saqlanadi.':'Javob xaridorning holat sahifasida ko‘rinadi.'} Qabul qilish taklif yaratadi. Qoldiq faqat jo‘natilganda kamayadi.</small>
  <div class="actions foot"><button class="btn subtle" id="declineRequest">Rad etish</button><button id="allowRequest" class="btn primary" ${ok?'':'disabled'}>Taklif yaratish</button></div>`:
  `<p>${esc(r.reply)}</p>${prior.length?quickOrders(prior):''}`}</div>`)
 if(!pending)return
 const accept=$('allowRequest'),decline=$('declineRequest')
 async function decide(yes){
  if(writing||loadingStore)return
  const reply=$('answerBuyer').value.trim()
  if(!yes&&!decline.dataset.confirm){
   decline.dataset.confirm='yes';decline.textContent='Rad etishni tasdiqlash';return
  }
  accept.disabled=decline.disabled=true
  try{
   let ids=[]
   if(demo){
    if(yes&&!await save(d=>{
     const item=r.items[0]
     ids=makeDrafts(d,{name:item.fruit,qty:item.g,mm:item.mm,first:item.lot},r.client,'Katalog · '+r.id).map(o=>o.id)
    },'Demo taklifi saqlandi.'))return
    Object.assign(r,{reply,state:yes?'accepted':'declined',drafts:ids})
   }else{
    writing=true
    try{await salesApi(yes?'accept':'decline',{id:r.id,reply})}finally{writing=false}
    if(yes&&!await loadDB('real'))return
   }
   dlg.close();inboxTab='past';inboxSearch='';go('inbox')
   const saved=db.orders.filter(o=>o.note==='Katalog · '+r.id.slice(0,8)&&o.buyer===r.client&&(demo?ids.includes(o.id):true))
   if(yes&&saved.length)popup('Taklif yaratildi',`<p>${esc(r.client)} · ${money(liveTotal(r.items))}</p>${quickOrders(saved)}<p class="muted">Jo‘natishni partiya bo‘yicha tasdiqlang.</p>`)
   else toast(yes?'Taklif yaratildi.':'So‘rov rad etildi.')
  }catch(e){fail(e.message)}
  finally{accept.disabled=!ok;decline.disabled=false}
 }
 accept.onclick=()=>decide(true)
 decline.onclick=()=>decide(false)
}
