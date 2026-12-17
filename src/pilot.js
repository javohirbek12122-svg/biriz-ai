'use strict';

const prompts=['1 tonna Gala, kamida 70 mm','Kim qarzdor?','Omborda qancha olma bor?','Olmalarni sana']
function pilot(text='',analyze=false,kind='chat',first=''){
 if(!db)return ready.then(()=>pilot(text,analyze,kind,first))
 const title=toolsList.find(t=>t[0]===kind)[1]
 const special=kind==='tender'||kind==='calc'
 const hint=kind==='tender'?'Tenderdagi bitta mahsulot talabini kiriting. Narx chegarasini keyingi bosqichda yozing.':kind==='calc'?'Nav, vazn va diametrni yozing. Qadoq, yetkazish va ustamani hisobga oling.':'Meva savdosi bo‘yicha so‘rov yozing yoki misol tanlang.'
 const sample=kind==='tender'?'Tender uchun 1,2 tonna Gala, kamida 70 mm':kind==='calc'?'500 kg Gala, 70 mm':prompts[0]
 popup(title,`${modeLine()}<div class="coach">${toolImage(kind)}<p>${hint}</p></div>
 <form id="ask"><textarea id="message" maxlength="1200" rows="3" aria-label="So‘rov" placeholder="${sample}" required>${esc(text)}</textarea>
 <div class="ideas">${(special?[sample]:prompts).map((s,i)=>`<button type="button" data-example="${i}">${s}</button>`).join('')}</div>
 <div class="actions foot">${button('Qo‘lda kiritish','manualQuote()','edit','outline')}<button class="btn primary" type="submit">${icon('spark',18)}Tahlil qilish</button></div></form><div id="suggest"></div>`,true)
 const ask=$('ask')
 ask.dataset.kind=kind;ask.dataset.first=first
 ask.oninput=()=>{$('suggest').innerHTML='';$('fail').textContent=''}
 ask.querySelectorAll('[data-example]').forEach(b=>b.onclick=()=>{$('message').value=b.textContent;ask.requestSubmit()})
 ask.onsubmit=e=>{
  e.preventDefault()
  const raw=$('message').value.trim()
  if(!raw)return fail('So‘rovni kiriting.')
  const res=readLead(raw,db.lots),intent=special?kind:res.intent
  if(['quote','tender','calc'].includes(intent))return quoteEditor(raw,res,intent,first)
  const tool=toolsList.find(t=>t[0]===intent)
  if(intent==='crate'||intent==='truck'){
   const active=db.orders.filter(o=>o.sent&&stats(o).due>0)
   const owed=new Map()
   for(const o of active)owed.set(o.buyer,(owed.get(o.buyer)||0)+stats(o).due)
   const rows=intent==='crate'?inventory(db).filter(([n])=>!res.name||res.name===n):[...owed].sort((a,b)=>b[1]-a[1])
   const format=intent==='crate'?kg:money
   const names=rows.filter(([n])=>normal(n)&&(' '+normal(raw)+' ').includes(' '+normal(n)+' '))
   const list=names.length?names:rows
   const breakdown=lines([...list.slice(0,5).map(([name,val])=>[esc(name),format(val)]),['Jami',format(sum(list,row=>row[1]))]])
   $('suggest').innerHTML='<h3>'+(intent==='crate'?'Sotuvga mavjud':'Xaridorlarning qarzi')+'</h3>'+breakdown+(list.length>5?'<p class="muted">Birinchi beshta yozuv va umumiy summa.</p>':'')+button(tool[1]+"ni ochish","openTool('"+intent+"')",'arrow','primary')
   return
  }
  $('suggest').innerHTML=tool?`<div class="notice"><b>${tool[1]}</b><p>${tool[2]}</p>${button('Ochish',`openTool('${intent}')`,'arrow','primary')}</div>`:'<div class="warn">So‘rovni aniqlay olmadim. Masalan, “500 kg Gala, 70 mm” deb yozing yoki qo‘lda kiriting.</div>'
 }
 if(analyze)ask.requestSubmit()
 else $('message').focus()
}
function manualQuote(){
 const raw=$('message').value,kind=$('ask').dataset.kind
 quoteEditor(raw,readLead(raw,db.lots),kind==='chat'?'quote':kind,$('ask').dataset.first)
}
function pilotLot(id){
 const l=getLot(id)
 quoteEditor('',{name:l.name,qty:'',mm:''},'quote',id)
}
function quoteEditor(raw,res,intent,first){
 if(!db.lots.length)return popup('Ombor bo‘sh',empty('Avval partiya qo‘shing.',button('Partiya qo‘shish','lotForm()','plus','primary')))
 const tender=intent==='tender',calc=intent==='calc',kind=tender?'tender':calc?'calc':'chat'
 const names=[...new Set(db.lots.map(l=>l.name))]
 const zero='type="number" min="0" max="1000000000" step="1"'
 popup(tender?'TenderMind · moslik':calc?'Narxchi · hisob':'SavdoPilot · taklif',`${modeLine()}
 ${raw?`<blockquote>${esc(raw)}</blockquote>`:''}
 <form id="quote">
 <div class="grid">
 <label class="span">Meva navi<select name="fruit" required>${options([['','Navni tanlang'],...names.map(n=>[n,n])],res.name)}</select></label>
 ${input('Miqdor (kg)','qty',res.qty,weightAttrs)}
 ${input('Eng kichik diametr (mm)','mm',res.mm,'type="number" min="1" max="500" required')}
 ${tender?input('Tenderdagi eng yuqori narx (so‘m / kg)','ceiling','',priceAttrs,'span'):''}
 </div>
 <div class="grid order-pref"><label>Partiyalarni tanlash<select name="priority"><option value="fit">Avval namunasi mosroq</option><option value="cost">Avval arzonroq</option><option value="age">Avval eskisi</option></select></label>
 ${input('Saralash zaxirasi (%)','reserve','','type="number" min="0" max="99" placeholder="0"')}</div>
 <details class="pricing" ${calc?'open':''}><summary>Qadoq, yo‘l xarajati va ustama</summary><div class="grid">
 ${input('Quti sig‘imi (kg)','box','','type="number" min="0.001" step="0.001" max="1000000" placeholder="20"')}
 ${input('Bitta quti (so‘m)','packing','',zero+' placeholder="0"')}
 ${input('Yetkazish (so‘m)','delivery','',zero+' placeholder="0"')}
 ${input('Ustama (%)','markup','','type="number" min="0" max="1000" placeholder="0"')}
 </div><p class="muted">Ustama ombor narxi va qo‘shimcha xarajatlar yig‘indisiga qo‘shiladi. Bir kg narxi butun so‘mgacha yuqoriga yaxlitlanadi.</p></details>
 <div id="result" aria-live="polite"></div>
 ${input('Xaridor','buyer','','required maxlength="100" placeholder="Xaridor yoki do‘kon nomi"')}
 <p class="muted">Har bir partiya uchun alohida taklif saqlanadi. Taklif qoldiqni band qilmaydi.</p>
 <div class="actions foot"><button type="button" id="backLead" class="btn outline">Ortga</button><button id="storeQuote" class="btn primary" disabled>Taklifni saqlash</button></div>
 </form>`,true)
 if(first)$('quote').elements.priority.insertAdjacentHTML('afterbegin','<option selected value="pinned">Avval '+first+' partiyasi</option>')
 $('backLead').onclick=()=>pilot(raw,false,kind,first)
 const f=$('quote')
 function compute(){
  const v=Object.fromEntries(new FormData(f))
  const params={name:v.fruit,qty:grams(v.qty),mm:+v.mm,box:grams(v.box),packing:+v.packing,delivery:+v.delivery,markup:+v.markup,ceiling:+v.ceiling||0,first:v.priority==='pinned'?first:'',priority:v.priority,reserve:+v.reserve}
  const out=$('result')
  $('storeQuote').disabled=true
  try{
   const p=allocate(db,params)
   let why=params.reserve?'<p class="muted">Har bir partiyadan '+params.reserve+'% zaxira qoldirib hisoblandi.</p>':'';why+=p.rows.map(({l,n,ok,stock,g})=>`<div class="plan-row"><b>${l.id} · ${esc(l.name)}</b><b>${kg(g)}</b><small>${kg(stock)} mavjud · ${money(l.price)}/kg</small><small>${n?ok+'/'+n+' ta mos':'Namuna yo‘q'}</small></div>`).join('')
   const excluded=p.ranked.filter(r=>r.n&&!r.ok)
   if(excluded.length)why+=`<p class="muted">${excluded.map(r=>r.l.id).join(', ')} ajratilmadi. Namunada mos meva yo‘q.</p>`
   if(p.need){out.innerHTML=why+`<div class="warn">Talab uchun ${kg(p.need)} yetishmaydi. Miqdor yoki navni tekshiring.</div>`;return}
   const warn=p.rows.some(r=>!r.n||r.n!==r.ok)
   const over=p.over?'Narx chegarasidan '+money(p.price-params.ceiling)+'/kg yuqori. Taklifni qayta hisoblang.':''
   const cap=tender?(params.ceiling?over||'Narx chegaraga mos.':'Narx chegarasini kiriting.'):''
   out.innerHTML=why+`<div class="notice ${warn||over?'warn':''}">${warn?'Saralash kerak.':'Namuna mos.'} ${cap} Namunadagi dona soni sotiladigan vaznni kafolatlamaydi. ${tender?'Boshqa tender shartlarini alohida tekshiring.':''}</div>`+
   lines([['Ombor narxida',money(p.base)],...(p.boxes||p.extra?[[p.boxes?p.boxes+' ta quti va yetkazish':'Yetkazish',money(p.extra)]]:[]),['Taklif · 1 kg',money(p.price)],['Jami · '+kg(params.qty),money(p.total)]])
   if(p.over||tender&&!params.ceiling)return
   $('storeQuote').disabled=false
   return {params,buyer:v.buyer.trim(),note:[raw,p.extra||p.boxes||params.markup?`${p.boxes} ta quti · qo‘shimcha xarajat ${money(p.extra)} · ustama ${params.markup}%`:''].filter(Boolean).join('\n')}
  }catch(err){out.innerHTML='<p class="warn">'+esc(err.message)+'</p>'}
 }
 f.oninput=e=>{if(e.target.name!=='buyer')compute()}
 f.onsubmit=async e=>{
  e.preventDefault()
  const plan=compute()
  if(!plan||writing)return
  let orders
  if(await save(d=>{orders=makeDrafts(d,plan.params,plan.buyer,plan.note)},'Taklif saqlandi')){
   if(orders.length===1)return detail(orders[0].id)
   popup('Takliflar tayyor',`<p>${esc(plan.buyer)} · ${kg(plan.params.qty)} · ${money(sum(orders,o=>stats(o).invoice))}</p><p class="muted">Har bir jo‘natma alohida tasdiqlanadi.</p>${quickOrders(orders)}<div class="actions foot">${button('Buyurtmalar',"go('orders')",'bag','outline')}${button('Bitta rasm qilish',`studio('${orders[0].id}',true)`,'image','primary')}</div>`)
  }
 }
 compute()
}
