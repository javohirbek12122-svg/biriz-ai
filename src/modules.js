'use strict';
function inventoryView(){
 popup('BirIz Ombor',modeLine()+lines([['Sotuvga mavjud',kg(summary(db).weight)]])+db.lots.map(l=>`<button class="wideitem" onclick="lotDetail('${l.id}')">${product(l)}<b>${kg(available(db,l))}</b>${icon('next',16)}</button>`).join('')+
 `<div class="actions foot">${button('Omborni ochish',"go('stock')",'box','outline')}${button('Partiya qo‘shish','lotForm()','plus','primary')}</div>`)
}
function balances(){
 const s=summary(db)
 const open=db.orders.filter(o=>o.sent&&stats(o).due).sort((a,b)=>a.sent-b.sent)
 popup('PulOqim',modeLine()+lines([['Olingan to‘lovlar',money(s.paid)],['Mahsulot qaytimi',kg(s.returned)],['Xaridorga qaytarish',money(s.credit)],['Olinadigan qarz',money(s.due)]])+
 '<h3>Ochiq hisoblar</h3>'+(open.map(o=>{
  const n=stats(o).due
  return `<button class="wideitem" onclick="detail('${o.id}')"><span>${esc(o.buyer)}<small>${o.id} · ${date(o.sent)}</small></span><b>${n<0?'Qaytarish · ':''}${money(Math.abs(n))}</b>${icon('next',16)}</button>`
 }).join('')||'<p>Ochiq hisob yo‘q.</p>')+button('Barcha hisoblar',"go('billing')",'wallet','primary'))
}
function fieldBook(id=db.lots[0]?.id){
 const l=getLot(id)
 if(!l)return popup('AquaMind',empty('Avval birinchi partiyani qo‘shing.',button('Partiya qo‘shish','lotForm()','plus','primary')))
 const attrs='type="number" min="0" step="1" max="1000000000" required'
 form('AquaMind',`<div class="span">${modeLine()}<label>Partiya va hudud<select onchange="fieldBook(this.value)">${options(db.lots.map(a=>[a.id,[a.id,a.name,a.origin].filter(Boolean).join(' · ')]),id)}</select></label><p class="muted">Bitta sug‘orish uchun reja va hisoblagich bo‘yicha haqiqiy sarfni kiriting.</p></div>`+
 input('Reja (litr)','plan','',attrs.replace('min="0"','min="1"'))+input('Sarflandi (litr)','used','',attrs)+
 '<div class="span" id="delta" aria-live="polite"></div>'+notes('Bog‘dagi kuzatuv')+
 `<div class="span"><h3>Oldingi yozuvlar</h3>${(l.water||[]).slice().reverse().map(r=>`<div class="notice"><b>${time(r.ts)}</b><p>Reja ${fmt(r.plan)} l · Sarf ${fmt(r.used)} l</p>${esc(r.note)}</div>`).join('')||'<p class="muted">Hozircha yozuv yo‘q.</p>'}</div>`,
 'Saqlash',async v=>{
  const entry={plan:+v.plan,used:+v.used,note:v.note.trim(),ts:stamp()}
  if(await save(d=>{
   const a=lotBy(d,id)
   ;(a.water??=[]).push(entry)
   record(d,'AquaMind · suv sarfi',id+' · '+fmt(entry.used)+' l / '+fmt(entry.plan)+' l')
  },'Suv sarfi saqlandi'))lotDetail(id)
 },`lotDetail('${id}')`)
 $('form').oninput=e=>{
  const {plan,used}=e.currentTarget.elements
  const diff=+used.value-Number(plan.value)
  $('delta').innerHTML=plan.value>0&&used.value!==''&&used.value>=0?`<div class="notice ${diff>0?'warn':''}">${!diff?'Reja bilan bir xil.':'Rejadan '+fmt(Math.abs(diff))+' litr ('+fmt(Math.round(Math.abs(diff)*1000/plan.value)/10)+'%) '+(diff>0?'ko‘p.':'kam.')}</div>`:''
 }
}
function studio(id='',combine=false){
 const orders=db.orders.filter(o=>!o.cancel),o=orders.find(a=>a.id===id)||orders[0]
 if(!o)return popup('BirIz Studio',empty('Avval taklif tayyorlang.',button('SavdoPilot','pilot()','spark','primary')))
 const l=getLot(o.lot),siblings=proposalParts(db,o)
 const grouped=combine&&siblings.length>1
 const parts=grouped?siblings:[o]
 const weight=sum(parts,t=>t.qty-stats(t).returned),total=sum(parts,t=>stats(t).invoice)
 const title=grouped?(mode==='demo'?'DEMO · ':'')+'Guruh taklifi #'+o.offer:docTitle(o)
 popup('BirIz Studio',modeLine()+`<label>Buyurtma<select onchange="studio(this.value)">${options(orders.map(t=>[t.id,t.id+' · '+t.buyer]),o.id)}</select></label>
 ${siblings.length>1?`<label class="agree"><input type="checkbox" ${grouped?'checked':''} onchange="studio('${o.id}',this.checked)">Bitta rasmga birlashtirish · ${siblings.length} ta taklif</label>`:''}
 <canvas id="poster" width="1080" height="1080" aria-label="${esc(title)}"></canvas>
 <p class="muted">Rasmga xaridorning ismi va izohlar qo‘shilmaydi. Yuborishdan oldin tekshiring.</p>
 <div class="actions foot">${button('Buyurtma',`detail('${o.id}')`,'bag','outline')}${button('PNG yuklash','savePoster()','download','primary')}</div>`)
 const canvas=$('poster'),ctx=canvas.getContext('2d')
 canvas.dataset.order=grouped?o.offer+'-guruh':o.id
 const put=(s,y,size,color='#fff',weight='bold')=>{
  ctx.font=weight+' '+size+'px Inter, sans-serif';ctx.fillStyle=color;ctx.fillText(s,74,y,930)
 }
 ctx.fillStyle='#0a3322';ctx.fillRect(0,0,1080,1080)
 ctx.fillStyle='#c1f782';ctx.fillRect(0,762,1080,318)
 ctx.fillStyle='#164a2e'
 for(let j=0;j<3;j++){
  ctx.beginPath();ctx.ellipse(875+j*68,155-j*38,58,194,.64,0,Math.PI*2);ctx.fill()
 }
 put('BirIz AI',104,54,'#c1f782')
 put(title,232,42)
 put(o.snapshot?.name||l.name,391,110)
 put((grouped?parts.length+' ta partiya':'Partiya '+l.id)+'    /    '+o.mm+' mm va undan katta',468,35,'#e2efdc','normal')
 put(kg(weight)+'   ×   '+money(o.price)+'/kg',625,50)
 put(db.company||'Meva savdosi',694,34,'#e2efdc','normal')
 put('Jami   /   '+date(o.ts,true),863,36,'#164730','normal')
 put(money(total),983,86,'#092b1c')
}
function savePoster(){
 const c=$('poster')
 c.toBlob(blob=>blob?download('BirIz-'+c.dataset.order+'.png',blob,'image/png'):fail('Rasm yaratilmadi.'))
}
const exercises=[
 ['620 kg Gala bor. 500 kg uchun taklif saqlandi. Qancha qoldi?',['120 kg','620 kg','500 kg'],1,'Faqat tasdiqlangan jo‘natma ombordagi qoldiqni kamaytiradi.'],
 ['20 ta olmadan 17 tasi kamida 70 mm. Qanday xulosa qilamiz?',['Butun partiya mos','85% vaznni jo‘natsa bo‘ladi','Mevalarni saralash kerak'],2,'Namuna soni butun partiyaning sifatini yoki mos vaznini bildirmaydi.'],
 ['500 kg meva 8 000 so‘mdan sotildi. 10 kg qaytdi, 3 mln so‘m olindi. Qolgan qarz qancha?',['920 000 so‘m','1 000 000 so‘m','80 000 so‘m'],0,'490 kg × 8 000 so‘m = 3 920 000 so‘m. To‘lovni ayirsak, 920 000 so‘m qoladi.']
]
function mentor(i=0,points=0){
 if(i===exercises.length)return popup('MentorMind',`<div class="walk">${toolImage('mentor')}<h2>${points} / ${i} ta to‘g‘ri javob</h2></div><div class="actions foot">${button('Qayta ishlash','mentor()','','outline')}${button('SavdoPilot','pilot()','spark','primary')}</div>`)
 const [q,list,answer,why]=exercises[i]
 popup('MentorMind · '+(i+1)+' / '+exercises.length,`<h2>${q}</h2><div id="lesson">${list.map(s=>`<button class="wideitem">${s}</button>`).join('')}</div><div id="review" aria-live="polite"></div>`)
 const buttons=[...$('lesson').children]
 buttons.forEach((b,k)=>b.onclick=()=>{
  buttons.forEach(x=>x.disabled=true)
  buttons[answer].classList.add('right-answer')
  $('review').innerHTML=`<div class="notice">${k===answer?'To‘g‘ri. ':'To‘g‘ri javob — '+list[answer]+'. '}${why}</div><div class="actions foot">${button(i===exercises.length-1?'Natija':'Keyingi',`mentor(${i+1},${points+Number(k===answer)})`,'arrow','primary')}</div>`
 })
}
