'use strict'
// Export an explicit allow-list only. The fragment is a snapshot with no
// credentials and no authority to reserve, ship, change or bill any stock.
const buyerBase='https://javohirbek12122-svg.github.io/biriz-ai/?v=7.0.0#taklif/'
function cleanSheet(p){
 const number=(n,hi)=>Number.isSafeInteger(n)&&n>0&&n<=hi
 const name=(s,n)=>typeof s==='string'&&s.length<=n&&!/[\x00-\x1F\u202A-\u202E\u2066-\u2069]/u.test(s)
 requireOk(p&&p.v===1&&name(p.brand,80)&&typeof p.demo==='boolean'&&typeof p.fixed==='boolean'&&
  number(p.stamp,9e12)&&number(p.days,30)&&Array.isArray(p.rows)&&p.rows.length>0&&p.rows.length<=12,'Havola ma’lumotlari xato.')
 const rows=p.rows.map(({fruit,price,g,mm})=>{
  requireOk(name(fruit,60)&&fruit.trim()&&number(price,1e8)&&number(g,1e9)&&number(mm,500)&&cost(g,price)>0,'Miqdor va narxni tekshiring.')
  return {fruit,price,g,mm}
 })
 return {v:1,brand:p.brand,demo:p.demo,fixed:p.fixed,stamp:p.stamp,days:p.days,rows}
}
function sheetLink(data){
 const bytes=new TextEncoder().encode(JSON.stringify(cleanSheet(data)))
 const code=btoa(String.fromCharCode(...bytes)).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'')
 requireOk(code.length<=3600,'Kamroq nav tanlang.')
 return buyerBase+code
}
function openSheet(code){
 requireOk(/^[\w-]{1,3600}$/.test(code))
 const raw=atob(code.replaceAll('-','+').replaceAll('_','/'))
 return cleanSheet(JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(Uint8Array.from(raw,c=>c.charCodeAt(0)))))
}
function sheetRequest(p,weights,now=Date.now()){
 requireOk(now<=p.stamp+p.days*86400000&&now>=p.stamp-600000,'Taklif muddatini sotuvchi bilan tekshiring.')
 requireOk(weights.length===p.rows.length)
 const selected=p.rows.map((r,i)=>{
  const g=weights[i]
  requireOk(Number.isSafeInteger(g)&&g>=0&&g<=r.g&&(!p.fixed||g===r.g)&&(!g||cost(g,r.price)>0),'Miqdorni tekshiring.')
  return {...r,g,total:cost(g,r.price)}
 }).filter(r=>r.g)
 const total=sum(selected,r=>r.total),weight=sum(selected,r=>r.g)
 requireOk(weight>0,'Kamida bitta nav uchun vazn kiriting.')
 const text=selected.map(r=>r.fruit+' '+kg(r.g)).join(' va ')+', kamida '+Math.max(...selected.map(r=>r.mm))+' mm'
 return {total,weight,text}
}
function shareOrders(orders){
 const ids=orders.map(o=>o.id)
 if(!ids.length||ids.length>12)return ''
 return button('Taklif havolasi',`makeSheet('${ids.join(',')}')`,'copy','primary')
}
function makeSheet(ids=''){
 menu(false)
 const online=inCloud()&&!ids
 const fixed=!!ids,rows=fixed?ids.split(',').map(id=>{
  const o=getOrder(id)
  if(!o||o.sent||o.cancel)return null
  return {id,fruit:getLot(o.lot).name,g:o.qty,price:o.price,mm:o.mm}
 }):db.lots.filter(l=>available(db,l)>0&&l.price).map(l=>({id:l.id,fruit:l.name,g:available(db,l),price:l.price,mm:65}))
 if(!rows.length)return popup('Xaridor uchun katalog',empty('Avval narxi va qoldig‘i bor partiya qo‘shing.',button('Partiya qo‘shish','lotForm()','plus','primary')))
 if(rows.some(r=>!r))return fail('Taklifni qayta oching.')
 const body=`<div class="span"><p class="muted">${mode==='demo'?'Demo narxlari. ':''}Havolani olgan odam quyidagi ma’lumotlarni ko‘radi. Xaridor ismi, rasmlar va ichki izohlar qo‘shilmaydi.</p>
  <div class="sheet-list">${rows.map((r,i)=>`<div class="sheet-line">${fixed?'':`<input type="checkbox" aria-label="${esc(r.fruit)} navini tanlash" data-pick="${i}" ${i===0?'checked':''}>`}<span>${esc(r.fruit)}<small>${money(r.price)}/kg · ${fixed?kg(r.g)+' · '+r.mm+' mm':'eng ko‘pi '+kg(r.g)}</small></span>
   ${fixed?'':`<input type="number" data-cap="${i}" aria-label="${esc(r.fruit)} uchun limit (kg)" step="0.001" min=".001" max="${r.g/1000}" value="${r.g/1000}" ${i?'disabled':''} required>`}</div>`).join('')}</div>
  ${fixed?'':'<small>Ko‘rsatiladigan eng yuqori miqdorni kilogrammda kiriting. Bir navdan bitta partiya tanlang.</small>'}</div>
  ${input('Sotuvchi nomi (ixtiyoriy)','brand',db.company,'maxlength="80"')}
  <label>Amal muddati<select name="days">${options([[1,'24 soat'],[3,'3 kun'],[7,'7 kun']],1)}</select></label>
  ${fixed?'':input('Minimal diametr (mm)','mm',65,'type="number" min="1" max="500" required','span')}
  <small class="span">${online?'So‘rovlar shaxsiy omboringizga tushadi. Narx o‘zgarsa, eski narxda so‘rov qabul qilinmaydi.':'Narxlar nusxasi. Javobni xaridor o‘zi yuboradi. Onlayn so‘rovlar uchun serverli saytda shaxsiy ombor oching.'}</small>`
 form(fixed?'Taklifni ulashish':'Katalog yaratish',body,'Havola yaratish',async(v,f)=>{
  const selected=fixed?rows:rows.filter((r,i)=>f.querySelector('[data-pick="'+i+'"]').checked).map(r=>{
   const i=rows.indexOf(r)
   return {...r,g:grams(f.querySelector('[data-cap="'+i+'"]').value),mm:+v.mm}
  })
  requireOk(selected.length>0&&selected.length<=12,'1 dan 12 tagacha nav tanlang.')
  if(!fixed)requireOk(new Set(selected.map(r=>normal(r.fruit))).size===selected.length,'Bir navdan faqat bitta partiya tanlang.')
  if(online){
   const data=await salesApi('publish',{brand:v.brand.trim(),days:+v.days,rows:selected.map(({id,g,mm})=>({id,g,mm}))})
   if(f.isConnected)liveLink(catalogueUrl(data.code))
   return
  }
  const url=sheetLink({v:1,rows:selected,brand:v.brand.trim(),fixed,demo:mode==='demo',stamp:stamp(),days:+v.days})
  popup('Havola tayyor',`<p>Havolani xaridorga yuboring. U ro‘yxatdan o‘tmasdan ochishi va javob tayyorlashi mumkin.</p>
   <label>Havola<input readonly id="sheetUrl" value="${esc(url)}"></label>
   <div class="actions foot"><a href="${esc(url)}" target="_blank" rel="noopener noreferrer" class="btn outline">Ochib ko‘rish</a>
   <button class="btn primary" id="copySheet">${icon('copy')} Nusxalash</button>${navigator.share?'<button class="btn primary" id="sendSheet">Ulashish</button>':''}</div><p id="sheetStatus" role="status"></p>`)
  $('copySheet').onclick=()=>copySheet($('sheetUrl'),$('sheetStatus'))
  if($('sendSheet'))$('sendSheet').onclick=()=>nativeShare({url,title:'BirIz AI · '+(fixed?'Narx taklifi':'Meva katalogi')},$('sheetStatus'))
 },undefined,true)
 for(const pick of dlg.querySelectorAll('[data-pick]'))pick.onchange=()=>{dlg.querySelector('[data-cap="'+pick.dataset.pick+'"]').disabled=!pick.checked}
}
async function copySheet(field,status){
 try{await navigator.clipboard.writeText(field.value);status.textContent='Nusxalandi. Endi xabar orqali yuborishingiz mumkin.'}
 catch{field.select();status.textContent='Belgilangan matnni nusxalang.'}
}
async function nativeShare(data,status){
 try{await navigator.share(data)}
 catch(e){if(e.name!=='AbortError')status.textContent='Ulashish ochilmadi. Nusxalash tugmasini bosing.'}
}
function buyerView(code){
 const root=$('buyerView')
 document.body.classList.add('buyer');root.hidden=false
 document.title='BirIz AI · Narx taklifi'
 const brand=`<a class="shop-logo" href="#bosh">${logo}BirIz AI</a>`
 let data
 try{data=openSheet(code)}catch{
  root.innerHTML=`<div class="shop-wrap">${brand}<h1>Havola to‘liq emas</h1><p>Sotuvchidan yangi havola so‘rang.</p></div>`
  return
 }
 const expiry=data.stamp+data.days*86400000
 root.innerHTML=`<div class="shop-wrap">${brand}
 <div class="shop-title"><div>${data.demo?'Namuna · ':''}${esc(data.brand)||'Meva savdosi'}</div>
 <h1>${data.fixed?'Narx taklifi':'Meva katalogi'}</h1><p>${time(expiry)} gacha</p></div>
 <div class="shop-bill">
 ${!data.fixed?'<p>Kerakli navlar uchun vaznni kilogrammda kiriting.</p>':''}
 ${data.rows.map((r,i)=>`<div class="shop-row"><div><b>${esc(r.fruit)}</b>
 <small>${money(r.price)}/kg · kamida ${r.mm} mm</small><small>${data.fixed?kg(r.g):'Limit '+kg(r.g)}</small></div>
 ${data.fixed?`<strong>${money(cost(r.g,r.price))}</strong>`:`<label><input type="number" aria-label="${esc(r.fruit)} kilogramm" value="0" data-weight="${i}" inputmode="decimal" min="0" max="${r.g/1000}" step=".001"> kg</label>`}</div>`).join('')}
 <div class="shop-total" aria-live="polite"></div>
 <div class="shop-answer" hidden><label>Sotuvchiga javob<textarea rows="3" id="shopText" readonly></textarea></label>
 <div class="actions"><button class="btn primary" id="shopCopy">Javobni nusxalash</button>${navigator.share?'<button class="btn outline" id="shopSend">Ulashish</button>':''}</div><p id="shopStatus" role="status"></p></div>
 <small>Bu havoladagi narx va qoldiq keyin o‘zgarishi mumkin. Javobni sotuvchiga o‘zingiz yuboring. Buyurtma va narxni u bilan tasdiqlang.</small>
 </div></div>`
 const update=()=>{
  const total=root.querySelector('.shop-total'),answer=root.querySelector('.shop-answer')
  answer.hidden=true; $('shopStatus').textContent=''
  try{
   const r=sheetRequest(data,data.fixed?data.rows.map(r=>r.g):Array.from(root.querySelectorAll('[data-weight]'),f=>f.validity.valid?grams(f.value):NaN))
   total.innerHTML=`<span>Jami · ${kg(r.weight)}</span><b>${money(r.total)}</b>`
   $('shopText').value=(data.demo?'Namuna. ':'')+(data.fixed?'Taklifingiz bo‘yicha '+data.rows.map(row=>row.fruit+' '+kg(row.g)+' ('+row.mm+' mm)').join(', ')+' · '+money(r.total)+'. Hajm va narxni tasdiqlab bering.':r.text+' kerak.')
   answer.hidden=false
  }catch(e){total.textContent=e.message}
 }
 for(const f of root.querySelectorAll('[data-weight]'))f.oninput=update
 $('shopCopy').onclick=()=>{update();if(!$('shopText').closest('.shop-answer').hidden)copySheet($('shopText'),$('shopStatus'))}
 if($('shopSend'))$('shopSend').onclick=()=>{update();if(!$('shopText').closest('.shop-answer').hidden)nativeShare({text:$('shopText').value},$('shopStatus'))}
 update();window.scrollTo(0,0)
}
function leaveBuyer(){
 if(!$('buyerView').hidden){
  $('buyerView').hidden=true;$('buyerView').replaceChildren();document.body.classList.remove('buyer');document.title='BirIz AI · Meva savdosi'
 }
}
