'use strict'
// The public client never gets the account identifier or the warehouse document.
const salesHome='https://biriz-savdo.javohir-javo-1585.chatgpt.site/savdo.html'
const salesText={invalid:'Ism, aloqa va vaznni tekshiring.',login:'Shaxsiy omborga qayta kiring.',stock:'Miqdor yoki narx o‘zgardi. Katalogni qayta ochib tekshiring.',stale:'Ombor o‘zgargan. Avval yangilang.',closed:'Katalog yopilgan yoki muddati tugagan. Sotuvchidan yangi havola so‘rang.',missing:'Yozuv topilmadi yoki muddati tugadi.',processed:'So‘rov allaqachon ko‘rib chiqilgan. Ro‘yxatni yangilang.',quota:'Omborni yangilang yoki 30 kunlik katalog chegarasini tekshiring.',duplicate:'Bu javob avval yuborilgan.',retry:'Ombor yangilandi yoki ko‘p so‘rov keldi. Birozdan keyin qayta urinib ko‘ring.',size:'Omborda joy yetmadi. Rasmlarni kamaytiring.',unavailable:'Xizmat bilan bog‘lanib bo‘lmadi. Qayta urinib ko‘ring.'}
const states={new:'Kutilmoqda',accepted:'Qabul qilindi',declined:'Rad etildi'}
async function salesApi(op,fields={}){
 const ctl=new AbortController(),t=setTimeout(()=>ctl.abort(),22000)
 try{
  const publicOp=['send','view','track'].includes(op)
  const req=await fetch('/api/store',{method:'POST',headers:{'Content-Type':'application/json','X-BirIz':'sales'},signal:ctl.signal,
   credentials:'same-origin',cache:'no-store',redirect:'error',body:JSON.stringify({op,...(publicOp?{}:{account:accountId,revision}),...fields})})
  const response=await req.json()
  if(!req.ok)throw Error(salesText[response.error]||salesText.unavailable)
  return response
 }catch(err){
  if(err instanceof TypeError||err instanceof SyntaxError||err.name==='AbortError')throw Error(salesText.unavailable)
  throw err
 }finally{clearTimeout(t)}
}
function catalogueUrl(code){return location.origin+location.pathname+'#katalog/'+code}
const liveTotal=items=>sum(items,r=>cost(r.g,r.price))
const lineText=items=>items.map(r=>r.fruit+' · '+kg(r.g)).join('  /  ')
const liveLabel=s=>`<span class="live-badge ${s}">${states[s]}</span>`
function liveLink(url,heading='Katalog tayyor'){
 popup(heading,`<p>Bu havolani olgan xaridor narxlarni ko‘radi va sizga so‘rov yubora oladi. Uni “So‘rovlar” bo‘limida yopishingiz mumkin.</p>
 <label>Havola<input readonly id="liveUrl" value="${esc(url)}" onclick="this.select()"></label>
 <div class="actions foot"><a href="${esc(url)}" class="btn outline" target="_blank" rel="noopener noreferrer">Ochib ko‘rish</a>
 ${button('Nusxalash',"copySheet($('liveUrl'),$('liveAction'))",'copy','primary')}
 ${navigator.share?button('Ulashish',"nativeShare({url:$('liveUrl').value},$('liveAction'))",'send','primary'):''}</div>
 <p id="liveAction" role="status"></p><div class="foot">${button('So‘rovlarni ochish',"go('inbox')",'bag','outline')}</div>`)
}
function publicSalesRoute(){
 return hosted&&/^#(?:katalog|holat)\//.test(location.hash)
}
let liveRouteId=0
async function publicPage(){
 const run=++liveRouteId,root=$('buyerView')
 const [kind,code]=location.hash.slice(1).split('/')
 const receipt=kind==='holat'
 const label=receipt?'So‘rov holati':'Meva katalogi'
 document.title=label+' · BirIz AI'
 dlg.close()
 document.body.classList.add('buyer','front')
 root.hidden=false
 root.innerHTML=`<div class="shop-wrap live-shop"><a class="shop-logo" href="./savdo.html">${logo}BirIz AI</a><div id="publicCard" role="main"><p>Kuting…</p></div></div>`
 const target=$('publicCard')
 try{
  const data=await salesApi(receipt?'track':'view',receipt?{receipt:code}:{code})
  if(run!==liveRouteId||!target.isConnected)return
  if(receipt)showReceipt(target,data)
  else renderCatalogue(target,data,code)
 }catch(e){
  target.innerHTML=`<section class="live-paper"><h1>${label}</h1><p>${esc(e.message)}</p>${button('Qayta tekshirish','publicPage()','history','outline')}</section>`
 }
}
function showReceipt(target,data){
 target.innerHTML=`<div class="shop-title" aria-live="polite"><div>So‘rov · ${time(data.created)}</div><h1>${data.state==='new'?'So‘rov yuborildi':states[data.state]}</h1></div>
 <section class="shop-bill live-paper"><div class="cap"><h2>So‘rov holati</h2>${liveLabel(data.state)}</div>
 <p>${data.state==='new'?'Sotuvchi javob berganida shu yerda ko‘rasiz.':data.state==='accepted'?'Sotuvchi so‘rovni qabul qildi. Jo‘natish va to‘lovni alohida kelishib oling.':'Sotuvchi hozir bu so‘rovni bajara olmaydi.'}</p>
 ${data.reply?`<blockquote><b>Sotuvchidan</b><p>${esc(data.reply)}</p></blockquote>`:''}
 ${data.items.map(r=>`<div class="receipt-line"><span>${esc(r.fruit)} · ${kg(r.g)}</span><strong>${money(cost(r.g,r.price))}</strong></div>`).join('')}
 <div class="shop-total"><span>Jami</span><b>${money(liveTotal(data.items))}</b></div>
 <p>Javobni 30 kun davomida shu havola orqali tekshiring. Havolani boshqalarga bermang.</p>
 ${data.state==='new'?'<div id="receiptWatch" class="refresh-line">Sahifa ochiq turganda javob har 30 soniyada tekshiriladi.</div>':'<small>Javob berilgan vaqt · '+time(data.handled)+'</small>'}
 <input id="receiptUrl" aria-label="Shaxsiy holat havolasi" readonly value="${esc(location.href)}" onclick="this.select()">
 <div class="actions">${button('Havolani nusxalash',"copySheet($('receiptUrl'),$('copyNote'))",'copy','primary')}${button('Yangilash','publicPage()','history','outline')}</div>
 <p id="copyNote" role="status"></p></section>`
 window.scrollTo(0,0)
}
function renderCatalogue(target,data,code){
 const active=data.rows.some(r=>r.g)
 target.innerHTML=`<div class="shop-title"><div>${esc(data.brand||'Ulgurji meva savdosi')}</div><h1>Meva katalogi</h1><p>${time(data.expires)} gacha</p></div>
 <form class="shop-bill live-paper" id="orderPublic">
 <p>${active?'Kerakli navlar uchun vaznni kilogrammda kiriting.':'Bu katalogda hozir mahsulot qolmadi.'}</p>
 ${data.rows.map((r,i)=>`<div class="shop-row"><div><b>${esc(r.fruit)}</b><small>${money(r.price)}/kg · ${r.mm} mm dan</small>
 <small>${r.g?'Eng ko‘pi '+kg(r.g):'Hozir mavjud emas'}</small></div>
 <label><input type="number" inputmode="decimal" aria-label="${esc(r.fruit)} kilogramm" data-kg="${i}" min="0" max="${r.g/1000}" step=".001" placeholder="0" ${r.g?'':'disabled'}> kg</label></div>`).join('')}
 ${active?`<div class="shop-total" id="liveSum" aria-live="polite"></div>
 <h2>Bog‘lanish uchun</h2><div class="buyer-fields">${input('Ism yoki savdo nomi','client','','minlength="2" required maxlength="70" autocomplete="name"')}${input('Telefon yoki Telegram','contact','','minlength="3" required maxlength="90" placeholder="@foydalanuvchi"')}</div>
 <label>Izoh (ixtiyoriy)<textarea name="message" maxlength="350" placeholder="Masalan, ertaga olib ketaman" rows="2"></textarea></label>
 <label class="permission"><input type="checkbox" required name="consent"><span>Ismim, aloqa ma’lumotim va so‘rovimni sotuvchiga yuborishga roziman.</span></label>
 <small>Sotuvchi so‘rovni 30 kun ko‘radi. Qabul qilinsa, ism savdo yozuvida qoladi. So‘rov to‘lov yoki band qilishni anglatmaydi.</small>
 <button type="submit" class="btn primary">${icon('send')} So‘rov yuborish</button><p class="live-error" role="alert"></p>`:''}</form>`
 if(!active)return
 const f=$('orderPublic'),submit=f.querySelector('[type=submit]'),error=f.querySelector('[role=alert]')
 const inputs=Array.from(f.querySelectorAll('[data-kg]'))
 const weights=()=>inputs.map(el=>grams(el.value))
 const refresh=()=>{
  const items=data.rows.map((r,i)=>({...r,g:grams(inputs[i].value)}))
  const total=liveTotal(items),ok=total>0&&inputs.every(el=>el.validity.valid)
  submit.disabled=!ok
  $('liveSum').innerHTML=ok?`<span>Jami · ${kg(sum(items,r=>r.g))}</span><b>${money(total)}</b>`:'Miqdorni katalogdagi chegarada kiriting.'
 }
 inputs.forEach(el=>el.oninput=refresh)
 refresh()
 const receipt=crypto.randomUUID()
 let busy=false
 f.onsubmit=async e=>{
  e.preventDefault()
  if(busy)return
  const payload=Object.fromEntries(new FormData(f))
  error.textContent=''
  busy=true;submit.disabled=true
  try{
   await salesApi('send',{...payload,code,receipt,weights:weights(),consent:f.elements.consent.checked})
   if(f.isConnected){history.replaceState(null,'','#holat/'+receipt);await publicPage()}
  }catch(e){error.textContent=e.message}
  finally{busy=false;refreshIfOpen()}
  function refreshIfOpen(){if(f.isConnected)refresh()}
 }
}
