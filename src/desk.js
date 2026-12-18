'use strict';
// Parsing runs locally. Confirmed edits use account storage in the hosted workspace.
const desk=(()=>{
 const landing=$('landing'),host=$('deskResults')
 const samples=['1 tonna Gala va 200 kg Golden, kamida 70 mm','Omborda qancha olma bor?','Kim qarzdor?','Xaridor: 500 kg Gala va 100 kg Golden kerak, 70 mm.\nSotuvchi: Qachon olib ketasiz?\nXaridor: Goldenni 200 kg qil.\nXaridor: Eng ko‘pi 7 800 so‘m/kg.\nXaridor: Ertaga soat 10:00.']
 let sessionMode,state,previous,voice,stopTimer,expanded=false
 const act=(label,key='spark',type='')=>`<button type="button" class="desk-btn ${type}">${label} ${icon(key,19)}</button>`
 function composer(id,follow=false){
  return `<form id="${id}" class="composer">
    <textarea maxlength="1200" rows="${follow?1:2}" name="note" aria-label="${follow?'Keyingi so‘rov':'Xaridor xabari'}" placeholder="${follow?'Masalan, Goldenni 350 kg qil':'Masalan, 500 kg Gala va 200 kg Golden kerak…'}"></textarea>
    <div class="compose-row">
     <button type="button" class="file-button" title="TXT, SRT yoki VTT faylini ochish" aria-label="Suhbat matnini ochish">${icon('clip',21)}</button>
     <button type="button" class="photo-button" title="BirIz Vision orqali suratdan sanash" aria-label="Suratdan sanash">${icon('camera',21)}</button>
     <button type="button" class="mic-button" aria-label="Ovozli so‘rov" aria-pressed="false">${icon('mic',20)}<span>Ovoz</span></button>
     <button type="submit" class="desk-btn">${follow?'Yuborish':'Tahlil qilish'} ${icon(follow?'send':'spark',19)}</button>
    </div>
    <div class="desk-note" role="status"></div>
   </form>`
 }
 function bindComposer(id,follow=false){
  const f=$(id),field=f.elements.note
  field.oninput=()=>{note(f,'');field.style.height='';field.style.height=Math.min(145,field.scrollHeight+2)+'px'}
  field.onkeydown=e=>{
   if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing&&!matchMedia('(pointer:coarse)').matches){
    e.preventDefault();f.requestSubmit()
   }
  }
  f.onsubmit=e=>{
   e.preventDefault()
   if(voice)return stopVoice()
   const text=field.value.trim()
   if(!text){field.focus();note(f,'Xabar yozing yoki tayyor misolni tanlang.');return}
   run(text,f,follow)
  }
  f.querySelector('.file-button').onclick=()=>importText(f)
  f.querySelector('.photo-button').onclick=()=>openTool('vision')
  f.querySelector('.mic-button').onclick=()=>voice?stopVoice():voiceOptions(f)
 }
 function note(f,message){
  f.querySelector('.desk-note').textContent=message
 }
 function stopVoice(){
  if(!voice)return
  const {rec,f}=voice
  finishVoice(f)
  try{rec.abort()}catch{}
 }
 function finishVoice(f){
  voice=null;clearTimeout(stopTimer)
  f.elements.note.readOnly=false
  f.querySelector('.mic-button').setAttribute('aria-pressed','false')
  f.querySelector('.mic-button span').textContent='Ovoz'
  f.querySelector('button[type=submit]').disabled=false
  note(f,'Matnni tekshiring, keyin tahlil qiling.')
 }
 function importText(f){
  popup('Suhbat matnini ochish',`<p>TXT, SRT yoki VTT faylini tanlang. Matn qurilmangizda o‘qiladi. Audio va video uchun avval transkript kerak.</p>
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
 function voiceOptions(f){
  const Speech=window.SpeechRecognition||window.webkitSpeechRecognition
  if(!Speech||!window.isSecureContext){
   note(f,'Bu brauzerda mikrofon ishlamaydi. Xabarni yozing yoki klaviaturadagi diktovkadan foydalaning.')
   f.elements.note.focus()
   return
  }
  popup('Ovozli so‘rov',`<p>Brauzer ovozni matnga aylantirish uchun o‘z xizmatiga yuborishi mumkin. Maxfiy ma’lumot aytmang. BirIz audio saqlamaydi.</p>
    <p class="muted">Masalan, “Bir tonna Gala va ikki yuz kilo Golden, yetmish millimetr”. Matnni tahlildan oldin tahrirlashingiz mumkin.</p>
    <label>Nutq tili<select id="speechLanguage"><option value="uz-UZ">O‘zbekcha</option><option value="ru-RU">Русский</option></select></label>
    <div class="actions foot"><button type="button" class="btn outline" onclick="dlg.close()">Bekor qilish</button><button type="button" id="voiceBegin" class="btn primary">${icon('mic')}Tinglashni boshlash</button></div>`)
  $('voiceBegin').onclick=()=>{
   const lang=$('speechLanguage').value
   dlg.close()
   const original=f.elements.note.value.trim()
   if(original.length>=1200)return note(f,'Matn 1200 belgidan oshmasligi kerak.')
   try{
    const rec=new Speech()
    voice={f,rec};rec.lang=lang;rec.continuous=false;rec.interimResults=true
    f.querySelector('.mic-button').setAttribute('aria-pressed','true')
    f.querySelector('.mic-button span').textContent='To‘xtatish'
    f.elements.note.readOnly=true
    f.querySelector('button[type=submit]').disabled=true
    note(f,'Mikrofon ruxsatini kutyapman…')
    rec.onstart=()=>{if(voice?.rec===rec)note(f,'Tinglayapman…')}
    rec.onresult=e=>{
     if(voice?.rec!==rec)return
     const transcript=Array.from(e.results,r=>r[0].transcript).join(' ')
     f.elements.note.value=[original,transcript].filter(Boolean).join(' ').slice(0,1200)
     f.elements.note.scrollTop=f.elements.note.scrollHeight
    }
    rec.onerror=e=>{
     if(voice?.rec!==rec)return
     finishVoice(f)
     note(f,({'not-allowed':'Mikrofonga ruxsat berilmadi. Xabarni yozishingiz mumkin.','no-speech':'Nutq eshitilmadi. Qayta urinib ko‘ring.',network:'Ovoz xizmati bilan bog‘lanib bo‘lmadi. Xabarni yozing.','language-not-supported':'Brauzer bu tilni qo‘llamaydi. Xabarni yozing.'})[e.error]||'Nutq aniqlanmadi. Xabarni yozing.')
    }
    rec.onend=()=>{if(voice?.rec===rec)finishVoice(f)}
    stopTimer=setTimeout(stopVoice,45000)
    rec.start()
   }catch{finishVoice(f);note(f,'Mikrofon ochilmadi. Xabarni yozing.')}
  }
 }
 function leave(){stopVoice()}
 function expand(on){
  expanded=on
  $('products').classList.toggle('unfold',on)
  $('allTools').setAttribute('aria-expanded',String(on))
  $('allTools').innerHTML=(on?'Yig‘ish':'Barchasi · 9')+icon('down',18)
 }
 function askHere(){
  stopVoice();dlg.close()
  if(location.hash!=='#pilot')history.pushState(null,'','#pilot')
  route()
  $('deskAsk').elements.note.focus({preventScroll:true})
 }
 function show(hash){
  if(sessionMode!==mode){
   sessionMode=mode;state=previous=null
   $('deskAsk').reset();note($('deskAsk'),'');host.replaceChildren()
  }
  $('deskMode').children[1].innerHTML=mode==='demo'?'Demo<span> ombori</span>':'<span>Mening </span>omborim'
  const inResults=!!state&&hash==='natija'
  host.hidden=!inResults;landing.classList.toggle('in-results',inResults)
  if(inResults)draw()
  if(!inResults&&hash==='natija'){history.replaceState(null,'','#bosh');window.scrollTo(0,0)}
 }
 function run(raw,form,follow){
  stopVoice()
  if(!db)return ready.then(()=>run(raw,form,follow))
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
  previous=follow?state:null
  state=next
  if(location.hash!=='#natija')history.pushState(null,'','#natija')
  show('natija')
 }
 function draw(){
  const quote=state.kind==='quote'
  host.innerHTML=`<div class="desk-crumb">
   <button id="newAsk">${icon('back',18)} Yangi so‘rov</button>
   ${previous?'<button id="rewind">'+icon('history',17)+' Oldingi natija</button>':''}</div>
   <div class="request-heading">${state.analysis?'':`<div class="user-line">${esc(state.raw)}</div>`}
   <div class="pilot-label">${icon('spark',17)} SavdoPilot</div>
   <h1 id="answerTitle" tabindex="-1">${quote?'Narx taklifi':state.kind==='truck'?'Xaridorlar qarzi':state.kind==='price'?'Ombordagi narxlar':'Ombor qoldig‘i'}</h1></div>
   ${state.analysis?tracePanel(state.analysis):''}<div id="answerBody"></div><div class="next-request">${composer('followAsk',true)}</div>`
  $('newAsk').onclick=()=>{$('deskAsk').reset();note($('deskAsk'),'');askHere()}
  if($('rewind'))$('rewind').onclick=()=>{stopVoice();[state,previous]=[previous,state];draw()}
  if(quote)drawQuote()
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
   ${negotiation(plan,state.analysis)?.over.length?'<label class="span permission"><input type="checkbox" required> Narx chegaradan yuqori ekanini tekshirdim.</label>':''}
   ${input('Xaridor yoki do‘kon','buyer','','required maxlength="100" autocomplete="off"','span')}
   <p class="span muted">Har bir partiya uchun alohida taklif yaratiladi. Mahsulot jo‘natilmaydi va xaridorga xabar ketmaydi.</p>`,
   'Taklifni saqlash',async v=>{
    let orders
    if(await save(d=>{orders=tradeSave(d,state.items,state.mm,v.buyer)
     if(state.analysis){
      const {maximum,delivery}=state.analysis
      for(const o of orders){
       if(maximum)o.note+=' · Narx chegarasi '+money(maximum)+'/kg'
       if(delivery)o.note+=' · Xaridor aytgan vaqt «'+delivery+'» ('+day()+')'
      }
     }},'Taklif saqlandi')){
     popup('Taklif saqlandi',`<p>${esc(v.buyer)} · ${money(plan.total)}</p>${quickOrders(orders)}<div class="actions foot">${shareOrders(orders)}${button('Yangi so‘rov',"dlg.close();document.getElementById('newAsk').click()",'plus','outline')}${button('Buyurtmalar',"go('orders')",'bag','primary')}</div>`)
    }else if(!dlg.open)draw()
   })
 }
 $('firstComposer').innerHTML=composer('deskAsk')
 bindComposer('deskAsk')
 for(const b of landing.querySelectorAll('[data-sample]'))b.onclick=()=>{
  const field=$('deskAsk').elements.note
  field.value=samples[+b.dataset.sample]
  run(field.value,$('deskAsk'),false)
 }
 for(const b of landing.querySelectorAll('[data-tool]'))b.onclick=()=>openTool(b.dataset.tool)
 for(const b of landing.querySelectorAll('[data-place]'))b.onclick=()=>toSite('sayr/'+b.dataset.place)
 $('allTools').onclick=()=>expand(!expanded)
 window.addEventListener('pagehide',leave)
 document.addEventListener('visibilitychange',()=>{if(document.hidden)leave()})
 document.addEventListener('click',e=>{if(voice&&!voice.f.contains(e.target))leave()},true)
 document.addEventListener('keydown',e=>{if(e.key==='Escape')leave()})
 expand(false)
 return {leave,show,askHere,expand}
})()
