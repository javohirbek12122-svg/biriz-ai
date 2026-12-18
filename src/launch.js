'use strict'
function addFirst(d,v){
 requireOk(!d.lots.length,'Omborda partiya bor. Uni ombor bo‘limidan tahrirlang.')
 requireOk(v.brand.trim()&&v.fruit.trim(),'Korxona va navni yozing.')
 const item={id:'A01',name:v.fruit.trim(),origin:v.place.trim(),ts:stamp(),date:day(),sample:[],photo:'',note:'',weight:grams(v.weight),price:+v.price}
 d.company=v.brand.trim()
 d.lots.unshift(item)
 record(d,'Birinchi partiya',item.name+' · '+kg(item.weight)+' · '+money(item.price)+'/kg')
}
async function launchSeller(){
 if(!db)return ready.then(launchSeller)
 if(loadingStore||writing)return
 if(mode!=='real'){
  if(!await loadDB('real'))return
  dlg.close()
  if(document.body.classList.contains('front'))route()
  else go('home')
 }
 if(bad||volatile)return popup('Omborni ochish',`<p>Doimiy xotiraga kirib bo‘lmadi. Brauzerda sayt ma’lumotlarini saqlashga ruxsat bering yoki saqlangan nusxani tekshiring.</p>${button('Sozlamalar','settings()','settings','primary')}`)
 if(db.lots.length)return go('home')
 form('Birinchi partiyangiz',`<div class="span onboard"><b>${inCloud()?'Shaxsiy bulutli ombor':'Shu qurilmadagi ombor'}</b>
 <p>${inCloud()?'Saqlagan yozuv va suratlaringiz shaxsiy bulutga yuklanadi. Ularni boshqa qurilmada shu hisob orqali ochasiz.':'Yozuvlar faqat shu brauzerda saqlanadi. Qurilmani almashtirishdan oldin zaxira oling.'}</p></div>`+
 input('Korxona yoki savdo nomi','brand',db.company,'required maxlength="80" placeholder="Masalan, Bahor bog‘i"','span')+
 input('Meva navi','fruit','','required maxlength="60" placeholder="Masalan, Gala"')+
 input('Hudud (ixtiyoriy)','place','','maxlength="100" placeholder="Masalan, Parkent"')+
 input('Miqdor (kg)','weight','',weightAttrs+' inputmode="decimal" placeholder="500"')+
 input('1 kg narxi (so‘m)','price','',priceAttrs+' inputmode="numeric" placeholder="8000"')+
 `<div class="span" id="firstTotal" aria-live="polite"></div>
 <small class="span">${button('Zaxiradan tiklash','settings()','history','outline')}</small>`,
 'Omborga saqlash',async v=>{
  if(mode!=='real')return
  if(await save(d=>addFirst(d,v),'Birinchi partiya saqlandi.'))go('home')
 },undefined,true)
 const f=$('form')
 f.oninput=()=>{
  const {weight,price}=f.elements
  $('firstTotal').textContent=weight.value>0&&price.value>0&&weight.validity.valid&&price.validity.valid?'Partiya qiymati · '+money(cost(grams(weight.value),+price.value)):''
 }
}
async function tryDemo(){
 if(!db)return ready.then(tryDemo)
 if(mode!=='demo'&&!await loadDB('demo'))return
 toSite('pilot')
}
function updateLanding(){
 $('startBusiness').textContent=mode==='real'&&db.lots.length?'Omborimni ochish':'Ishni boshlash'
 $('startCloud').hidden=hosted
 $('startBusiness').textContent=!hosted?'Onlayn boshlash':inCloud()&&db.lots.length?'Omborimni ochish':'Savdoni boshlash'
 $('startBusiness').onclick=()=>{if(hosted)launchSeller();else location.href=salesHome}
 $('startCloud').textContent=mode==='real'&&db.lots.length?'Mahalliy omborni ochish':'Shu qurilmada ishlash'
 $('demoSend').hidden=mode!=='demo'
 $('quickLive').textContent=inCloud()?'So‘rovlarni ochish':'Namunani sinash'
 $('quickLive').onclick=inCloud()?()=>go('inbox'):previewBuyer
 $('askMode').textContent=mode==='demo'?'Demo ombori':locationName()
 $('launchDemo').textContent=mode==='demo'?'SavdoPilotni sinash':'Demoni ochish'
 $('buildCatalog').textContent=inCloud()?'Katalog yaratish':hosted?'Hisobga kirish':'Onlayn saytni ochish'
 $('buildCatalog').onclick=()=>{if(inCloud()){if(!db.lots.length)launchSeller();else makeSheet()}else if(hosted)launchSeller();else location.href=salesHome}
 $('storeFaq').textContent=hosted?'Shaxsiy ombor, suratlar va so‘rovlar serverda saqlanadi. Havolani olgan odam siz tanlagan narx va miqdorlarni ko‘radi. Boshqa qurilmada shu hisobga kiring va omborni oching. Demo ma’lumotlari brauzerda qoladi.':'Ma’lumotlar shu brauzerda saqlanadi. Qurilma almashayotganda sozlamalardan JSON zaxira oling va yangi qurilmada uni tiklang.'
}
function workStart(){
 if(mode==='real'&&!db.lots.length)return `<section class="first-lot"><div><h2>Omboringiz tayyor.</h2>
 <p>Nav, vazn va narxni kiriting. So‘ng xaridorga ulashish uchun katalog yarating.</p>
 <div class="actions">${button('Birinchi partiyani kiritish','launchSeller()','plus','primary')}${button('Zaxiradan tiklash','settings()','history','outline')}</div></div></section>`
 const pending=db.orders.filter(o=>!o.sent&&!o.cancel)
 const debts=db.orders.filter(o=>o.sent&&stats(o).due>0)
 return `<section class="work-launch"><div><div class="work-label">${mode==='demo'?'Demo ombori':locationName()}</div>
  <h2>${esc(db.company||'Mening omborim')}</h2><div class="work-links"><button onclick="go('orders')">${pending.length} ta ochiq taklif</button><button onclick="go('billing','due')">${debts.length} ta qarzdor buyurtma</button></div></div>
  <div class="actions">${button('SavdoPilot','desk.askHere()','mic','outline')}${button('Katalog yaratish','makeSheet()','copy','primary')}</div></section>`
}
function homeContent(a){
 const start=workStart()
 if(!db.lots.length&&mode==='real')return start
 return start+inboxHeader()+cards(a)+`<section class="card"><div class="cap"><h2>So‘nggi buyurtmalar</h2><button class="link" onclick="go('orders')">Barchasi</button></div>${orderTable(db.orders.slice(0,5))}</section>`+charts()
}
function stepExample(delta=0){
 const n=Math.max(1,Math.min(31,+$('boxDemo').textContent+delta))
 $('boxDemo').textContent=n
 $('sampleSum').textContent=money(n*160000)
 $('sampleKg').textContent=(n*20)+' kg'
 $('fewer').disabled=n===1;$('moreBoxes').disabled=n===31
}
stepExample()
