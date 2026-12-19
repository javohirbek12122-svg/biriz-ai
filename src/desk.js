'use strict';
// Parsing runs locally. Confirmed edits use account storage in the hosted workspace.
const desk=(()=>{
 const landing=$('landing'),host=$('deskResults')
 const samples=['1 tonna Gala va 200 kg Golden, kamida 70 mm','Omborda qancha olma bor?','Kim qarzdor?','Xaridor: 500 kg Gala va 100 kg Golden kerak, 70 mm.\nSotuvchi: Qachon olib ketasiz?\nXaridor: Goldenni 200 kg qil.\nXaridor: Eng ko‘pi 7 800 so‘m/kg.\nXaridor: Ertaga soat 10:00.']
 let sessionMode,state,previous,expanded=false
 const act=(label,key='spark',type='')=>`<button type="button" class="desk-btn ${type}">${label} ${icon(key,19)}</button>`
 const photos=new WeakMap(),bases=new WeakMap()
 function composer(id,follow=false){
  return `<form id="${id}" class="composer" autocomplete="off">
    <textarea maxlength="1200" rows="${follow?1:2}" name="note" aria-label="${follow?'Keyingi so‘rov':'Xaridor xabari'}" placeholder="${follow?'Masalan, Goldenni 350 kg qil':'Masalan, 500 kg Gala kerak…'}"></textarea>
    <div class="speech-slot" hidden>
     <div>${icon('mic',17)}<b class="speech-label">Ovoz</b><button type="button" class="drop-speech" aria-label="Ovoz matnini olib tashlash">${icon('x',18)}</button></div>
     <textarea rows="2" name="transcript" aria-label="Ovoz matni" maxlength="1200"></textarea>
    </div>
    <div class="photo-slot" hidden>
     <button type="button" class="photo-preview" aria-label="Suratdagi belgilarni tahrirlash"><canvas></canvas><span></span></button>
     <button type="button" class="drop-photo" aria-label="Suratni olib tashlash">${icon('x',18)}</button>
    </div>
    <div class="compose-row">
     <button type="button" class="mic-button" aria-label="Ovozli so‘rov">${icon('mic',20)}<span>Ovoz</span></button>
     <button type="button" class="photo-button" aria-label="Surat qo‘shish">${icon('camera',20)}<span>Surat</span></button>
     <button type="button" class="file-button" title="TXT, SRT yoki VTT faylini ochish" aria-label="Suhbat matnini ochish">${icon('clip',20)}</button>
     <button type="submit" class="desk-btn">${follow?'Yuborish':'Tahlil qilish'}</button>
    </div>
    <div class="desk-note" role="status"></div>
   </form>`
 }
 function note(f,message){f.querySelector('.desk-note').textContent=message}
 function display(f){
  const pic=photos.get(f),slot=f.querySelector('.photo-slot')
  slot.hidden=!pic
  if(pic){
   markPoints(slot.querySelector('canvas'),pic.canvas,pic.points)
   slot.querySelector('span').textContent=(pic.example?'Namuna':'Surat')+' · '+pic.points.length+' dona'
  }else slot.querySelector('canvas').width=0
  const speech=f.querySelector('.speech-slot')
  speech.hidden=!f.elements.transcript.value
  const playback=speech.querySelector('audio')
  if(playback){playback.pause();playback.remove()}
  if(!speech.hidden&&f.querySelector('.speech-label').textContent.startsWith('Namuna · audiodan')){
   const example=document.createElement('audio')
   example.controls=true;example.preload='metadata';example.src=speechExample
   speech.appendChild(example)
  }
  note(f,'')
 }
 function fill(f,{typed='',spoken='',source='Ovoz',photo,follow}={}){
  if(follow)bases.set(f,follow);else bases.delete(f)
  f.elements.note.value=typed;f.elements.note.style.height=''
  f.elements.transcript.value=spoken
  f.querySelector('.speech-label').textContent=source
  if(photo)photos.set(f,photo);else photos.delete(f)
  display(f)
 }
 function bindComposer(id,follow=false){
  const f=$(id),field=f.elements.note
  field.oninput=()=>{note(f,'');field.style.height='';field.style.height=Math.min(145,field.scrollHeight+2)+'px'}
  f.elements.transcript.oninput=()=>{
   const tag=f.querySelector('.speech-label')
   if(!tag.textContent.includes('tahrirlangan'))tag.textContent+=' · tahrirlangan'
   note(f,'')
  }
  field.onkeydown=e=>{
   if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing&&!matchMedia('(pointer:coarse)').matches){
    e.preventDefault();f.requestSubmit()
   }
  }
  f.onsubmit=e=>{
   e.preventDefault()
   const typed=field.value.trim(),spoken=f.elements.transcript.value.trim(),photo=photos.get(f)
   if(!typed&&!spoken&&!photo){field.focus();note(f,'Matn, ovoz yoki surat qo‘shing.');return}
   const source=f.querySelector('.speech-label').textContent
   run([typed,spoken].filter(Boolean).join('\n'),f,follow,{typed,spoken,photo,source})
  }
  f.querySelector('.file-button').onclick=()=>importText(f)
  f.querySelector('.photo-button').onclick=f.querySelector('.photo-preview').onclick=()=>{
   const session=readSession
   inspectPhoto(photos.get(f),pic=>{if(f.isConnected&&session===readSession){photos.set(f,pic);display(f)}},mode==='demo')
  }
  f.querySelector('.drop-photo').onclick=()=>{photos.delete(f);display(f)}
  f.querySelector('.drop-speech').onclick=()=>{f.elements.transcript.value='';display(f)}
  f.querySelector('.mic-button').onclick=()=>speechInput.open(f,()=>display(f))
 }
 function stopVoice(){speechInput.leave()}
 function importText(f){
  popup('Suhbat matnini ochish',`<p>TXT, SRT yoki VTT faylini tanlang. Matn qurilmangizda o‘qiladi. Audio fayl uchun “Ovoz” tugmasidan foydalaning.</p>
    <label>Matn fayli · 1 MB gacha<input type="file" id="textSource" accept=".txt,.srt,.vtt"></label>
    <div id="excerptEditor" hidden>
     <label>Kerakli gaplarni belgilang yoki matnni tahrirlang<textarea id="excerpt" rows="7" spellcheck="false"></textarea></label>
     <small id="selectionSize" role="status"></small>
    </div>
    <div class="actions foot"><button type="button" class="btn outline" onclick="dlg.close()">Bekor qilish</button><button type="button" id="insertText" class="btn primary" disabled>So‘rovga qo‘shish</button></div>`,true)
  const input=$('textSource'),area=$('excerpt'),insert=$('insertText'),editor=$('excerptEditor'),counter=$('selectionSize')
  const picked=()=>area.selectionEnd===area.selectionStart?area.value.trim():area.value.slice(area.selectionStart,area.selectionEnd).trim()
  const build=()=>[f.elements.note.value.trim(),picked()].filter(Boolean).join('\n')
  function count(){
   const length=build().length
   counter.textContent='So‘rov uzunligi '+length+' / 1200'+(length>1200?'. Qisqaroq parcha tanlang.':'')
   insert.disabled=!picked()||length>1200
  }
  area.oninput=area.onselect=area.onkeyup=area.onclick=count
  input.onchange=async()=>{
   const file=input.files[0]
   editor.hidden=true;insert.disabled=true
   $('fail').textContent=''
   if(!file)return
   if(file.size>1000000)return fail('1 MB gacha bo‘lgan fayl tanlang.')
   try{
    const source=await file.text()
    if(!dlg.open||!input.isConnected||input.files[0]!==file)return
    area.value=tradeDocument(source,file.name)
    requireOk(area.value,'Matn topilmadi.')
    editor.hidden=false;count()
   }catch(e){if(input.isConnected)fail(e.message)}
  }
  insert.onclick=()=>{
   count()
   if(insert.disabled)return
   f.elements.note.value=build()
   f.elements.note.oninput()
   dlg.close();f.elements.note.focus()
  }
 }
 function leave(){
  stopVoice()
  for(const audio of document.querySelectorAll('.speech-slot audio'))audio.pause()
 }
 function expand(on){
  expanded=on
  $('products').classList.toggle('unfold',on)
  $('allTools').setAttribute('aria-expanded',String(on))
  $('allTools').innerHTML=(on?'Yig‘ish':'Barchasi · 9')+icon('down',18)
 }
 function newRequest(){
  state=previous=null;fill($('deskAsk'));host.replaceChildren();askHere()
 }
 function askHere(){
  stopVoice();dlg.close()
  if(location.hash!=='#pilot')history.pushState(null,'','#pilot')
  route()
  $('deskAsk').elements.note.focus({preventScroll:true})
 }
 function show(hash){
  const identity=mode+'-'+accountId+'-'+readSession
  if(sessionMode!==identity){
   sessionMode=identity;state=previous=null
   fill($('deskAsk'));host.replaceChildren()
  }
  $('deskMode').children[1].innerHTML=mode==='demo'?'Demo<span> ombori</span>':'<span>Mening </span>omborim'
  const inResults=!!state&&hash==='natija'
  host.hidden=!inResults;landing.classList.toggle('in-results',inResults)
  if(inResults)draw()
  if(!inResults&&hash==='natija'){history.replaceState(null,'','#bosh');window.scrollTo(0,0)}
 }
 function run(raw,form,follow,input){
  stopVoice()
  if(!db)return ready.then(()=>run(raw,form,follow,input))
  if(loadingStore||writing)return
  const prior=follow&&(state?.mix||state?.kind==='quote'&&(input?.photo||input?.spoken))?state:bases.get(form)
  if(input&&(input.photo||input.spoken||prior||/(?:qizil|yashil|sariq|namunada)/iu.test(raw))){
   try{
    if(mode!=='demo'&&(input.photo?.example||input.source.startsWith('Namuna')))return note(form,'Chizilgan misol faqat demo omborida ishlaydi.')
    if(!db.lots.length&&/\d\s*(?:kg|t|quti|kilo|тон|кг)/iu.test(tradeTranscript(raw)))return launchSeller()
    const combined=combinedRequest(input,db.lots,prior)
    if(combined)return present(combined,follow)
   }catch(e){return note(form,e.message)}
  }
  if(mode==='real'&&!db.lots.length)return launchSeller()
  const transcript=dialogue(raw,db.lots)
  if(transcript?.error)return note(form,transcript.error)
  const parsed=transcript||tradeRead(raw,db.lots)
  const context=follow&&state?.kind==='quote'?state:null
  if(parsed.error)return note(form,parsed.error)
  if(parsed.intent==='help')return note(form,'Salom! Men SavdoPilotman. “Gala necha pul?”, “2 quti Fuji” yoki “Omborda nima bor?” deb so‘rashingiz mumkin.')
  if(parsed.intent==='diameter'&&!context)return note(form,'Nav va vazn ham kerak. Masalan, “Gala 100 kg, 70 mm”.')
  let next
  if(transcript)next=transcript
  else if(['crate','truck','price'].includes(parsed.intent)){
   next={kind:parsed.intent,raw,names:parsed.names||[]}
  }else if(['manual','quote','diameter'].includes(parsed.intent)){
   try{
    next=reviseTrade(parsed,raw,context)
    if(context?.analysis&&(parsed.intent==='diameter'||/qil|ozgartir|almashtir|qosh|добавь|сделай|измени|қўш|қил/u.test(normal(raw)))){
     const a=context.analysis
     next.analysis={...a,evidence:[...a.evidence,{source:raw,label:'Keyingi tuzatish'}].slice(-50)}
    }
   }
   catch(e){return note(form,e.message)}
  }else if(['calc','tender'].includes(parsed.intent)){
   return pilot(tradeTranscript(raw),true,parsed.intent)
  }else return openTool(parsed.intent)
  present(next,follow)
 }
 function present(next,follow){
  leave()
  previous=follow?state:null
  state=next
  if(location.hash!=='#natija')history.pushState(null,'','#natija')
  show('natija')
 }
 function draw(){
  const quote=state.kind==='quote',sample=state.kind==='sample'
  host.innerHTML=`<div class="desk-crumb">
   <button id="newAsk">${icon('back',18)} Yangi so‘rov</button>
   ${state.mix?'<button id="editSources">'+icon('edit',17)+' So‘rovni tahrirlash</button>':''}
   ${previous?'<button id="rewind">'+icon('history',17)+' Oldingi natija</button>':''}</div>
   <div class="request-heading">${state.analysis?'':`<div class="user-line">${esc(state.raw)}</div>`}
   <div class="pilot-label">${icon('mic',17)} SavdoPilot</div>
   <h1 id="answerTitle" tabindex="-1">${quote?'Narx taklifi':sample?'Namuna tahlili':state.kind==='truck'?'Xaridorlar qarzi':state.kind==='price'?'Ombordagi narxlar':'Ombor qoldig‘i'}</h1></div>
   ${sampleCard(state)}${state.analysis?tracePanel(state.analysis):''}<div id="answerBody"></div><div class="next-request">${composer('followAsk',true)}</div>`
  $('newAsk').onclick=newRequest
  if($('editSources'))$('editSources').onclick=()=>{
   const f=$('deskAsk')
   fill(f,state.mix);askHere()
   if(state.mix.follow)note(f,'Tuzatish avvalgi talabga qo‘shiladi.')
  }
  if(state.inspection){
   const photo=state.mix.photo
   markPoints($('reviewPicture'),photo.canvas,photo.points)
   $('reviewEdit').onclick=host.querySelector('.sample-zoom').onclick=()=>inspectPhoto(photo,pic=>{
    state.mix={...state.mix,photo:pic}
    state.inspection=inspectionOf(pic,state.mix.rules)
    const f=$('followAsk')
    const draft={typed:f.elements.note.value,spoken:f.elements.transcript.value,photo:photos.get(f),source:f.querySelector('.speech-label').textContent}
    draw();fill($('followAsk'),draft)
   },mode==='demo')
  }
  if($('rewind'))$('rewind').onclick=()=>{stopVoice();[state,previous]=[previous,state];draw()}
  if(quote)drawQuote()
  else if(sample)$('answerBody').innerHTML='<p class="sample-tip">Taklif tayyorlash uchun quyida ombordagi nav va vaznni kiriting. Masalan, “Gala 500 kg”.</p>'
  else drawReport()
  bindComposer('followAsk',true)
  if(!quote)$('followAsk').elements.note.placeholder='Yana nimani bilmoqchisiz?'
  else{
   const name=state.items[0]?.name
   $('followAsk').elements.note.placeholder=name?'Masalan, '+name+'ni 350 kg qil':'Yangi so‘rov yozing…'
  }
  window.scrollTo(0,0)
  $('answerTitle').focus({preventScroll:true})
 }
 function drawReport(){
  if(state.kind==='price'){
   const rows=db.lots.filter(l=>state.names.includes(l.name)&&available(db,l)>0)
   $('answerBody').innerHTML=`<div class="desk-report"><p>1 kg uchun ombor narxi. Qadoq va yetkazish xarajatlari kiritilmagan.</p>
    ${rows.map(l=>`<div class="report-item"><span>${esc(l.name)} · ${l.id} · ${kg(available(db,l))}</span><b>${l.price?money(l.price):'Narx kiritilmagan'}</b></div>`).join('')||'<p>Bu nav omborda qolmagan.</p>'}
    ${act('Taklif tayyorlash')}</div>`
   $('answerBody').querySelector('.desk-btn').onclick=()=>{
    previous=state
    state={kind:'quote',raw:state.raw,items:state.names.map(name=>({name,qty:0})),mm:65,assumed:true}
    draw()
   }
   return
  }
  const debt=state.kind==='truck',people=new Map()
  if(debt)for(const order of db.orders){
   const due=stats(order).due
   if(order.sent&&due>0)people.set(order.buyer,(people.get(order.buyer)||0)+due)
  }
  let rows=debt?[...people].sort((a,b)=>b[1]-a[1]):inventory(db).filter(([n])=>!state.names.length||state.names.includes(n))
  if(debt){
   const named=rows.filter(([name])=>(' '+normal(state.raw)+' ').includes(' '+normal(name)+' '))
   if(named.length)rows=named
  }
  const render=debt?money:kg
  $('answerBody').innerHTML=`<div class="desk-report"><div class="report-total">${render(sum(rows,r=>r[1]))}</div>
  <p>${debt?'Tasdiqlangan jo‘natmalardagi to‘lanmagan summa.':'Sotuvga mavjud miqdor. Saqlangan takliflar qoldiqni kamaytirmaydi.'}</p>
  ${rows.map(([name,n])=>`<div class="report-item"><span>${esc(name)}</span><b>${render(n)}</b></div>`).join('')||'<p>Mos yozuv topilmadi.</p>'}
  ${act(debt?'PulOqimni ochish':'Partiyalarni ko‘rish')}</div>`
  $('answerBody').querySelector('.desk-btn').onclick=()=>openTool(state.kind)
 }
 function drawQuote(){
  const names=[...new Set(db.lots.map(l=>l.name))]
  const box=$('answerBody')
  if(!names.length){
   box.innerHTML='<p>Ombor bo‘sh. Avval meva partiyasini kiriting.</p>'+act('Partiya qo‘shish','plus')
   box.querySelector('button').onclick=()=>lotForm()
   return
  }
  box.innerHTML=`<div class="quote-split"><section class="offer-input">
   <div class="offer-heading"><h2>Talab</h2><button id="addFruit">${icon('plus',18)} Nav qo‘shish</button></div>
   <div id="fruitInputs">${state.items.map((item,i)=>`<div class="fruit-line">
   <label>Nav<select aria-label="${i+1}-nav">${options([['','Tanlang'],...names.map(n=>[n,n])],item.name)}</select></label>
   <label>Vazn, kg<input type="number" inputmode="decimal" min="0.001" max="1000000" step="0.001" aria-label="${i+1}-vazn, kg" value="${item.qty?item.qty/1000:''}" placeholder="0"></label>
   ${state.items.length===1?'':`<button data-drop="${i}" aria-label="${i+1}-navni olib tashlash">${icon('x',18)}</button>`}</div>`).join('')}</div>
   <label class="diameter">Eng kichik diametr, mm<input type="number" inputmode="numeric" id="diameter" min="1" max="500" value="${state.mm||''}"></label>
   <p class="offer-tip">${state.items.some(t=>t.boxes)?'1 quti 20 kg deb olindi. ':''}<span id="assumed">${state.assumed?'Diametr yozilmagani uchun 65 mm olindi. ':''}</span>Qiymatlarni saqlashdan oldin tekshiring.</p>
   <div id="stockProof"></div>
  </section><section class="reply-panel"><div id="offerSummary" aria-live="polite"></div>
   <div id="replyActions" hidden><div class="reply-label"><b>Xaridorga javob</b><button id="language" aria-label="Javob tilini almashtirish">${state.ru?'O‘zbekcha':'Русский'}</button></div>
   <p id="clientText"></p>
   <div class="offer-buttons">${act('Nusxalash','copy','soft')}${act('Saqlash','check')}</div>
   <small>Taklif saqlanganda meva band qilinmaydi va xabar yuborilmaydi.</small></div>
  </section></div>`
  const list=$('fruitInputs'),add=$('addFruit')
  add.disabled=state.items.length>=Math.min(names.length,12)
  function refresh(){
   const result=$('offerSummary'),proof=$('stockProof')
   proof.replaceChildren();$('replyActions').hidden=true
   try{
    const plan=tradePlan(db,state.items,state.mm)
    proof.innerHTML=`<details><summary>Hisob asoslari · ${plan.rows.reduce((n,r)=>n+r.plan.rows.length,0)} partiya</summary>${plan.rows.map(({plan:p,params})=>`<h3>${esc(params.name)}</h3>${p.rows.map(({l,n,ok,g})=>`<div class="proof-line">${l.id} · ${kg(g)} · ${money(l.price)}/kg<small>${n?ok+' / '+n+' ta namuna mos':'Namuna yo‘q'}</small></div>`).join('')||'<p>Mos partiya yo‘q.</p>'}`).join('')}<p>Namuna butun partiyaning vazni yoki sifatini kafolatlamaydi.</p></details>`
    if(plan.short){
     result.innerHTML='<h2>Talab to‘liq qoplanmadi</h2>'+plan.rows.map(({params,plan:p},i)=>p.need?`<p>${esc(params.name)} · ${kg(p.need)} yetishmaydi.</p>${params.qty>p.need?`<button class="desk-btn soft" data-fit="${i}">${kg(params.qty-p.need)} ga moslash</button>`:'<p>Qoldiq va namuna diametrini tekshiring.</p>'}`:'').join('')
     for(const b of result.querySelectorAll('[data-fit]'))b.onclick=()=>{
      const i=+b.dataset.fit
      state.items[i].qty-=plan.rows[i].plan.need;drawQuote()
     }
     return
    }
    result.innerHTML=`<span class="report-title">${kg(plan.weight)} · ${plan.rows.length} xil nav</span><div class="report-total">${money(plan.total)}</div>`
    const risk=negotiation(plan,state.analysis)
    if(risk)result.insertAdjacentHTML('beforeend',risk.over.length?`<p class="price-alert">${esc(risk.over.join(', '))} bo‘yicha narx chegaradan jami ${money(risk.difference)} yuqori. Xaridor bilan kelishing.</p>`:'<p>Narxlar xaridor aytgan chegaraga mos.</p>')
    $('replyActions').hidden=false
    if(state.assumed)result.insertAdjacentHTML('beforeend','<small>Diametr ko‘rsatilmagan. Hisobda 65 mm olindi.</small>')
    $('clientText').textContent=informedReply(plan,state).replace(/(\d) (?=\d{3}(?:\D|$)|so‘m|сум|kg|кг|mm|мм)/gu,'$1\u00a0')
    const [copy,saveButton]=box.querySelectorAll('.offer-buttons button')
    copy.onclick=async()=>{
     try{await navigator.clipboard.writeText(informedReply(plan,state));toast('Javob nusxalandi.')}
     catch{popup('Javobni nusxalang','<textarea id="copyDraft" rows="10" readonly>'+esc(informedReply(plan,state))+'</textarea>');$('copyDraft').select()}
    }
    saveButton.onclick=()=>confirmQuote(plan)
   }catch(error){result.innerHTML='<h2>Talabni tekshiring</h2><p>'+esc(error.message)+'</p>'}
  }
  add.onclick=()=>{state.items.push({name:names.find(n=>!state.items.some(i=>i.name===n))||'',qty:0});drawQuote();$('fruitInputs').lastElementChild.querySelector('input').focus()}
  for(const b of list.querySelectorAll('[data-drop]'))b.onclick=()=>{state.items.splice(+b.dataset.drop,1);drawQuote()}
  list.oninput=()=>{
   state.items=Array.from(list.children,row=>{
    const n=row.querySelector('input')
    return {name:row.querySelector('select').value,qty:n.validity.valid?grams(n.value):0}
   })
   refresh()
  }
  $('diameter').oninput=e=>{state.mm=Number(e.target.value);state.assumed=false;$('assumed').textContent='';refresh()}
  $('language').onclick=e=>{state.ru=!state.ru;e.currentTarget.textContent=state.ru?'O‘zbekcha':'Русский';refresh()}
  refresh()
 }
 function confirmQuote(plan){
  stopVoice()
  const modeName=mode==='demo'?'Demo ombori':'Mening omborim'
  form('Taklifni saqlash',`<div class="span"><b>${modeName} · ${money(plan.total)}</b><p>${plan.rows.map(r=>esc(r.params.name)+' · '+kg(r.params.qty)).join('<br>')}</p>${volatile?'<p class="warn">Vaqtinchalik xotira. Sahifa yopilsa, taklif yo‘qoladi.</p>':''}</div>
   ${state.inspection?'<p class="span muted">'+esc(inspectionNote(state.inspection))+'. Faqat sanoq xulosasi saqlanadi. Surat va audio saqlanmaydi.</p>':''}
   ${state.inspection?.review||state.missing?'<label class="span permission"><input type="checkbox" required> Namuna talabini xaridor bilan aniqlashtirish kerakligini tushundim.</label>':''}
   ${negotiation(plan,state.analysis)?.over.length?'<label class="span permission"><input type="checkbox" required> Narx chegaradan yuqori ekanini tekshirdim.</label>':''}
   ${input('Xaridor yoki do‘kon','buyer','','required maxlength="100" autocomplete="off"','span')}
   <p class="span muted">Har bir partiya uchun alohida taklif yaratiladi. Mahsulot jo‘natilmaydi va xaridorga xabar ketmaydi.</p>`,
   'Taklifni saqlash',async v=>{
    let orders
    if(await save(d=>{orders=tradeSave(d,state.items,state.mm,v.buyer)
     if(state.analysis){
      const {maximum,delivery}=state.analysis
      for(const o of orders){
       if(state.inspection)o.note+=' · '+inspectionNote(state.inspection)
       if(state.missing)o.note+=' · Rang talabi tekshirilmagan'
       if(maximum)o.note+=' · Narx chegarasi '+money(maximum)+'/kg'
       if(delivery)o.note+=' · Xaridor aytgan vaqt «'+delivery+'» ('+day()+')'
      }
     }},'Taklif saqlandi')){
     popup('Taklif saqlandi',`<p>${esc(v.buyer)} · ${money(plan.total)}</p>${quickOrders(orders)}<div class="actions foot">${shareOrders(orders)}${button('Yangi so‘rov',"desk.newRequest()",'plus','outline')}${button('Buyurtmalar',"go('orders')",'bag','primary')}</div>`)
    }else if(!dlg.open)draw()
   })
 }
 $('firstComposer').innerHTML=composer('deskAsk')
 bindComposer('deskAsk')
 for(const b of landing.querySelectorAll('[data-sample]'))b.onclick=()=>{
  const f=$('deskAsk')
  fill(f,{typed:samples[+b.dataset.sample]})
  f.requestSubmit()
 }
 $('mixDemo').onclick=async()=>{
  if(!db)await ready
  if(mode!=='demo'){if(!await loadDB('demo'))return;history.pushState(null,'','#pilot');route()}
  if(mode!=='demo')return
  const f=$('deskAsk'),session=readSession,btn=$('mixDemo')
  const sample={typed:'500 kg Gala kerak.',photo:measuredPhoto(appleExample(),true)}
  const draft=[f.elements.note.value,f.elements.transcript.value,photos.get(f)]
  btn.disabled=true;note(f,'Sinov audiosi qurilmada tahlil qilinmoqda…')
  let spoken=''
  try{spoken=await localTranscript(exampleBlob())}catch{}
  finally{btn.disabled=false}
  if(session!==readSession||dlg.open||host.hidden===false||draft[0]!==f.elements.note.value||draft[1]!==f.elements.transcript.value||draft[2]!==photos.get(f))return
  fill(f,{...sample,spoken:spoken||'Yetmish millimetr. Namunada kamida uchta qizil olma.',source:spoken?'Namuna · audiodan':'Namuna · transkript'})
  f.scrollIntoView({block:'center'})
  note(f,(spoken?'Sun’iy ovozdan tanildi. Surat chizilgan.':'Audio tanilmadi. Tayyor transkript va chizilgan surat ishlatildi.')+' “Tahlil qilish”ni bosing.')
 }
 for(const b of landing.querySelectorAll('[data-tool]'))b.onclick=()=>openTool(b.dataset.tool)
 for(const b of landing.querySelectorAll('[data-place]'))b.onclick=()=>toSite('sayr/'+b.dataset.place)
 $('allTools').onclick=()=>expand(!expanded)
 window.addEventListener('pagehide',leave)
 document.addEventListener('visibilitychange',()=>{if(document.hidden)leave()})
 expand(false)
 return {leave,show,askHere,expand,newRequest}
})()
