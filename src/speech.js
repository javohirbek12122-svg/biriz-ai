'use strict'
// Speech engines can use a browser service. Only start on an explicit action.
// A stopped or replaced recognition task must never change a later request.
function speechJob(rec,{lang,track,active,onText,onStart,onDone,dispose}){
 let closed=false,timer,stopTimer
 const finish=(message='',abort=false)=>{
  if(closed)return
  closed=true;clearTimeout(timer);clearTimeout(stopTimer)
  if(abort)try{rec.abort()}catch{}
  dispose()
  if(active())onDone(message)
 }
 function stop(){
  if(closed||stopTimer)return
  stopTimer=setTimeout(()=>finish('',true),4500)
  try{rec.stop()}catch{finish('',true)}
 }
 rec.lang=lang;rec.interimResults=true;rec.continuous=true
 rec.onstart=()=>{
  if(closed||!active())return
  try{onStart(stop)}catch{finish('Ovoz manbasi ochilmadi.',true)}
 }
 rec.onresult=event=>{
  if(closed||!active())return
  const value=Array.from(event.results,r=>r[0].transcript.trim()).filter(Boolean).join(' ')
  onText(value)
  if(value.length>1200)finish('Nutq juda uzun. Matnni qisqartiring.',true)
 }
 rec.onerror=event=>finish(({'not-allowed':'Mikrofonga ruxsat berilmadi. Matnni qo‘lda kiritishingiz mumkin.','no-speech':'Nutq eshitilmadi. Mikrofonni yoki faylni tekshiring.',network:'Ovoz xizmati bilan bog‘lanib bo‘lmadi. Internetni tekshiring.','language-not-supported':'Brauzer bu tilni qo‘llamaydi. Boshqa tilni tanlang.','audio-capture':'Ovoz manbasiga ulanib bo‘lmadi.'})[event.error]||'Nutq aniqlanmadi. Matnni qo‘lda kiritishingiz mumkin.')
 rec.onend=()=>finish()
 return {start(){
  if(closed)return
  timer=setTimeout(stop,52000)
  try{if(track)rec.start(track);else rec.start()}catch{finish('Ovozni tanish ishga tushmadi.',true)}
 },stop,cancel:()=>finish('',true)}
}
function exampleBlob(){
 const bytes=Uint8Array.from(atob(speechExample.split(',')[1]),c=>c.charCodeAt(0))
 return new Blob([bytes],{type:'audio/ogg'})
}
async function localTranscript(blob){
 requireOk(blob.size>0&&blob.size<=8000000,'8 MB gacha audio tanlang.')
 const decoder=new OfflineAudioContext(1,1,16000)
 const decoded=await decoder.decodeAudioData(await blob.arrayBuffer())
 requireOk(decoded.duration<=12,'Qurilmada tanish uchun 12 soniyagacha audio tanlang.')
 return localSpeech(decoded.getChannelData(0))
}
const speechInput=(()=>{
 let task
 function leave(){if(task){const t=task;task=null;t.cancel()}}
 function open(f,change){
  leave()
  const Speech=window.SpeechRecognition||window.webkitSpeechRecognition
  const enabled=!!Speech&&window.isSecureContext
  const chrome=Number(navigator.userAgent.match(/Chrome\/(\d+)/)?.[1])
  const localOK=!!window.OfflineAudioContext
  const micOK=localOK&&!!navigator.mediaDevices?.getUserMedia&&!!window.MediaRecorder
  const fileOK=enabled&&chrome>=135&&!!window.AudioContext&&!!window.MediaStreamTrack
  const example=localOK&&mode==='demo'&&new Audio().canPlayType('audio/ogg; codecs=opus')
  const field=f.elements.transcript
  const label=f.querySelector('.speech-label')
  const phrases=soundLibrary.map(r=>r[0]).filter(Boolean)
  popup('Ovozli xabar',`<div class="speech-box">
   <label>Ovozni tanish<select id="sayLang">
    ${enabled?'<option value="uz-UZ">O‘zbekcha · erkin nutq</option><option value="ru-RU">Русский · erkin nutq</option>':''}
    ${localOK?'<option value="local">O‘zbekcha · qurilmada</option>':''}
    ${enabled||localOK?'':'<option value="manual">Tayyor transkript</option>'}
   </select></label>
   <p id="sayInfo"></p>
   <details id="sayPhrases" hidden><summary>${phrases.length} ta iborani ko‘rish</summary><p>${phrases.map(esc).join(' · ')}</p></details>
   <div class="say-controls"><button type="button" class="btn primary" id="sayStart">${icon('mic',19)} Mikrofonni yoqish</button>
    <button type="button" class="btn outline" id="sayPick">${icon('clip',18)} Audio tanlash</button>
    <input type="file" id="sayFile" hidden accept="audio/*,.m4a,.ogg,.oga,.opus,.wav,.mp3,.webm">
   </div>
   <small id="sayLimit"></small>
   ${example?`<details class="example-audio" id="audioExample"><summary>Sinov audiosi · qurilmada</summary>
   <small>Sun’iy ovoz · “Yetmish millimetr. Namunada kamida uchta qizil olma.”</small>
   <audio id="demoVoice" controls preload="metadata" src="${speechExample}"></audio>
   <button type="button" id="speechTrial" class="btn outline">Sinov audiosini tanish</button><small>Tanilgan iboralar pastdagi matn o‘rniga yoziladi.</small>
   </details>`:''}
   <div id="sayStatus" role="status"></div>
   <label>Ovozdan olingan matn<textarea id="sayDraft" rows="3" maxlength="1200" placeholder="Masalan, yetmish millimetr">${esc(field.value)}</textarea></label>
   <div class="actions foot"><button type="button" class="btn outline" onclick="dlg.close()">Bekor qilish</button><button type="button" id="sayKeep" class="btn primary">So‘rovga qo‘shish</button></div></div>`)
  const draft=$('sayDraft'),status=$('sayStatus'),keep=$('sayKeep'),start=$('sayStart'),pick=$('sayPick'),select=$('sayLang')
  const trial=$('speechTrial'),audio=$('demoVoice')
  let origin=field.value?label.textContent:'Transkript'
  const active=()=>dlg.open&&draft.isConnected&&f.isConnected
  const busy=b=>{
   draft.readOnly=b
   start.innerHTML=b?icon('x',18)+' To‘xtatish':icon('mic',19)+' Mikrofonni yoqish'
   start.setAttribute('aria-pressed',String(b))
   select.disabled=pick.disabled=b
   if(trial)trial.disabled=b
   status.classList.toggle('listening',b)
   keep.disabled=b||!draft.value.trim()||draft.value.length>1200
  }
  function modeInfo(){
   const local=select.value==='local',manual=select.value==='manual'
   start.hidden=manual||local&&!micOK
   pick.hidden=manual||!local&&!fileOK
   $('sayPhrases').hidden=!local
   $('sayInfo').textContent=manual?'Klaviaturadagi diktovkadan foydalaning yoki tayyor matnni kiriting.':local?'Ovoz shu qurilmada tahlil qilinadi. Bitta iborani aniq ayting. Masalan, “ikki yuz kilo”. Natijani tekshiring.':'Brauzer nutqni tanish uchun ovozni o‘z xizmatiga yuborishi mumkin. Maxfiy ma’lumot aytmang. BirIz audio yozuvni saqlamaydi.'
   $('sayLimit').textContent=manual?'':local?'12 soniyagacha · 8 MB. Faqat ro‘yxatdagi iboralar taniladi.':fileOK?'45 soniyagacha · 8 MB. Fayl tanlangandan so‘ng nutq tahlili boshlanadi.':localOK?'Qisqa audio uchun “O‘zbekcha · qurilmada”ni tanlang.':'Bu brauzer faqat mikrofonni qo‘llaydi.'
  }
  select.onchange=()=>{modeInfo();status.textContent=''}
  modeInfo();busy(false)
  draft.oninput=()=>{origin=origin.includes('Namuna')?'Namuna · tahrirlangan':origin==='Transkript'?origin:'Ovoz · tahrirlangan';busy(false)}
  keep.onclick=()=>{
   if(!active()||keep.disabled)return
   field.value=draft.value.trim();label.textContent=origin
   dlg.close();change()
  }
  async function run(file,sample=false){
   if(task)return
   audio?.pause()
   if(sample){select.value='local';modeInfo()}
   const original=sample?'':draft.value.trim()
   if(original.length>=1200){status.textContent='Matnni qisqartiring.';return}
   const lang=select.value,local=lang==='local'
   let ctx,source,track,endTimer,received=false,disposed=false,stream,recording
   const dispose=()=>{
    if(disposed)return
    disposed=true;clearTimeout(endTimer)
    if(source){source.onended=null;try{source.stop()}catch{}}
    track?.stop()
    if(recording?.state==='recording')recording.stop()
    stream?.getTracks().forEach(t=>t.stop())
    if(ctx)ctx.close().catch(()=>{})
   }
   const loading={cancel:dispose}
   task=loading;busy(true)
   status.textContent=file?'Fayl tayyorlanmoqda…':'Mikrofon ruxsati kutilmoqda…'
   const valid=()=>task===loading&&active()&&!disposed
   function endLocal(message){
    if(!valid())return
    dispose();task=null;busy(false);status.textContent=message
   }
   function update(text,tag){
    received=!!text
    draft.value=[original,text].filter(Boolean).join('\n')
    draft.scrollTop=draft.scrollHeight
    if(received)origin=original?'Ovoz va matn':tag
   }
   async function decodeLocal(blob){
    if(!valid())return
    try{
     const text=await localTranscript(blob)
     if(!valid())return
     if(!text)return endLocal('Mos ibora topilmadi. Ro‘yxatdagi bitta iborani aniqroq ayting yoki matnni kiriting.')
     update(text,sample?'Namuna · audiodan':'Ovoz · qurilmada')
     endLocal(draft.value.length>1200?'Matnni qisqartiring.':'Ovozga eng yaqin ibora topildi. Natijani tekshiring.')
    }catch(e){endLocal(e.name==='Error'?e.message:'Audio ochilmadi. Qisqa WAV yoki MP3 faylini tanlang.')}
   }
   try{
    if(local){
     if(file)return await decodeLocal(file)
     stream=await navigator.mediaDevices.getUserMedia({audio:true})
     if(!valid()){stream.getTracks().forEach(t=>t.stop());return}
     const chunks=[]
     recording=new MediaRecorder(stream)
     recording.ondataavailable=e=>{if(e.data.size&&valid())chunks.push(e.data)}
     recording.onerror=()=>endLocal('Mikrofondan ovoz olinmadi.')
     recording.onstop=()=>{
      stream.getTracks().forEach(t=>t.stop())
      if(valid())decodeLocal(new Blob(chunks,{type:recording.mimeType}))
     }
     loading.stop=()=>{
      clearTimeout(endTimer)
      if(recording.state==='recording'){status.textContent='Ovoz tekshirilmoqda…';recording.stop()}
     }
     recording.start()
     status.textContent='Iborani aytib, “To‘xtatish”ni bosing.'
     endTimer=setTimeout(loading.stop,11200)
     return
    }
    if(file){
     requireOk(fileOK&&file.size>0&&file.size<=8000000,'8 MB gacha audio fayl tanlang.')
     ctx=new AudioContext()
     await ctx.resume()
     const audio=await ctx.decodeAudioData(await file.arrayBuffer())
     if(!valid()){dispose();return}
     requireOk(audio.duration>0&&audio.duration<=45,'Audio 45 soniyadan oshmasligi kerak.')
     const dst=ctx.createMediaStreamDestination()
     track=dst.stream.getAudioTracks()[0]
     requireOk(track?.readyState==='live','Bu qurilmada audio faylni tanib bo‘lmadi.')
     source=ctx.createBufferSource();source.buffer=audio;source.connect(dst)
    }
    const current=speechJob(new Speech(),{lang,track,active,dispose,
     onStart:stop=>{
      status.textContent=file?'Fayldagi nutq o‘qilmoqda…':'Tinglayapman…'
      if(source){source.onended=()=>{endTimer=setTimeout(stop,850)};source.start()}
     },
     onText:text=>update(text,file?'Audio fayl':'Ovoz'),
     onDone:message=>{
      if(task===current)task=null
      busy(false)
      status.textContent=message?message+(localOK?' Qisqa ibora uchun “O‘zbekcha · qurilmada”ni tanlang.':''):received?'Matnni tekshirib, so‘rovga qo‘shing.':'Nutq eshitilmadi. Qayta urinib ko‘ring.'
     }})
    task=current;current.start()
   }catch(e){
    dispose()
    if(task!==loading)return
    task=null
    if(!active())return
    busy(false)
    status.textContent=e.name==='Error'?e.message:!file?'Mikrofon ochilmadi. Ruxsatni tekshiring yoki ovozli faylni tanlang.':'Ovozni ochib bo‘lmadi. Qisqa WAV yoki MP3 faylini tanlang.'
   }
  }
  if(trial)trial.onclick=()=>run(exampleBlob(),true)
  start.onclick=()=>{
   if(task?.stop){status.textContent='Matn tayyorlanmoqda…';task.stop()}
   else if(task){leave();busy(false);status.textContent='To‘xtatildi.'}
   else run()
  }
  const input=$('sayFile')
  pick.onclick=()=>input.click()
  input.onchange=()=>{const file=input.files?.[0];input.value='';if(file&&active())run(file)}
  function onHide(){
   if(document.hidden&&active()&&task){leave();busy(false);status.textContent='Oyna yopilgani uchun tinglash to‘xtadi.'}
  }
  document.addEventListener('visibilitychange',onHide)
  dlg.addEventListener('close',()=>{
   document.removeEventListener('visibilitychange',onHide)
   audio?.pause()
   if(!dlg.open||!draft.isConnected)leave()
  },{once:true})
 }
 return {open,leave}
})()
