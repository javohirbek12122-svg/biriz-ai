'use strict'
function measuredPhoto(canvas,example=false,minimum=5){
 const data=canvas.getContext('2d').getImageData(0,0,canvas.width,canvas.height)
 const points=countApples(data,'all',minimum,true)
 return {canvas,example,minimum,points,automatic:points.length}
}
function colorBreakdown(counts){
 return Object.entries(fruitColors).filter(([key])=>key!=='unknown'||counts.unknown)
  .map(([key,title])=>`<span class="mix-count ${key}">${title} <b>${counts[key]}</b></span>`).join('')
}
function inspectPhoto(initial,done,allowExample){
 popup('Olma namunasini tekshirish',`<div class="capture-box">
  <p>Olmalarni oq fonda bir-biridan ajratib, yuqoridan suratga oling. Surat shu oynada tahlil qilinadi.</p>
  <div class="say-controls">
   <button type="button" class="btn primary" id="pickPhoto">${icon('image',18)} Surat tanlash</button>
   <button type="button" class="btn outline" id="useCamera">${icon('camera',18)} Kamera</button>
   ${allowExample?'<button class="link" id="pickExample">Chizilgan namuna</button>':''}
  </div>
  <input id="photoFile" type="file" accept="image/jpeg,image/png,image/webp" hidden>
  <input id="cameraFile" type="file" accept="image/*" capture="environment" hidden>
  <div id="captureStatus" role="status"></div>
  <div id="editPhoto" hidden>
   <canvas id="inspectFrame" aria-label="Sanoqni o‘zgartirish uchun suratni bosing"></canvas>
   <div class="inspect-numbers" id="photoNumbers" aria-live="polite"></div>
   <p>Belgi ustiga bosib uni olib tashlang. Yetishmagan olmani qo‘shish uchun rangini tanlab, suratdagi joyini bosing.</p>
   <div class="say-controls">
    <select aria-label="Qo‘shiladigan olma rangi" id="pointColor">${options(Object.entries(fruitColors),'red')}</select>
    <button class="btn outline" id="pointUndo">${icon('history',17)} Ortga</button>
    <button class="link" id="pointReset">Qayta sanash</button>
   </div>
   <details><summary>Sanash sozlamalari</summary>
    <label>Eng kichik diametr <span id="minLabel"></span><input type="range" min="2" max="24" id="minPoint"></label>
    <small>O‘lchamni almashtirsangiz, qo‘lda qo‘yilgan belgilar qayta sanaladi.</small>
   </details>
  </div>
  <div class="actions foot"><button type="button" class="btn outline" onclick="dlg.close()">Bekor qilish</button><button type="button" class="btn primary" id="keepPhoto" disabled>Suratni qo‘shish</button></div></div>`,true)
 const frame=$('inspectFrame'),confirm=$('keepPhoto'),status=$('captureStatus'),undo=$('pointUndo'),range=$('minPoint')
 let photo,history=[],token=0
 const here=()=>dlg.open&&frame.isConnected
 function draw(){
  $('editPhoto').hidden=false;confirm.disabled=false
  range.value=photo.minimum
  $('minLabel').textContent='Kadrning '+photo.minimum+'% i'
  const {counts}=inspectionOf(photo,{requests:[]})
  markPoints(frame,photo.canvas,photo.points)
  $('photoNumbers').innerHTML=`<b>${counts.total} dona</b>${colorBreakdown(counts)}`
  status.textContent=(photo.example?'Chizilgan namuna · ':'')+'Avtomatik sanoq '+photo.automatic+' dona.'+(photo.automatic===200?' 200 ta belgi chegarasiga yetdi.':'')+(!counts.total?' Olma topilmadi. Suratni almashtiring yoki belgilarni qo‘lda qo‘ying.':'')
  undo.disabled=!history.length
 }
 function set(next){token++;history=[];photo=next;draw()}
 if(initial)set({...initial,points:initial.points.slice()})
 for(const [btn,id] of [['pickPhoto','photoFile'],['useCamera','cameraFile']]){
  const field=$(id)
  $(btn).onclick=()=>field.click()
  field.onchange=async()=>{
   const file=field.files?.[0]
   if(!file)return
   field.value=''
   const seq=++token
   status.textContent='Surat tekshirilmoqda…';confirm.disabled=true
   $('editPhoto').hidden=true
   try{
    requireOk(file.size&&file.size<=16000000&&/^image\/(jpeg|jpg|png|webp)$/i.test(file.type),'JPG, PNG yoki WebP suratini tanlang. Chegara 16 MB.')
    const img=new Image();img.src=await imageFile(file);await img.decode()
    if(!here()||seq!==token)return
    requireOk(Math.min(img.naturalWidth,img.naturalHeight)>=50,'Kattaroq surat tanlang.')
    const canvas=document.createElement('canvas')
    canvas.width=img.naturalWidth;canvas.height=img.naturalHeight
    canvas.getContext('2d').drawImage(img,0,0)
    set(measuredPhoto(canvas))
   }catch(e){
    if(here()&&seq===token){
     if(photo)draw()
     status.textContent=e.name==='Error'?e.message:'Surat ochilmadi. JPG yoki PNG tanlang.'
    }
   }
  }
 }
 if(allowExample)$('pickExample').onclick=()=>set(measuredPhoto(appleExample(),true))
 frame.onclick=e=>{
  const rect=frame.getBoundingClientRect(),scale=frame.width/rect.width
  const x=(e.clientX-rect.left)*scale,y=(e.clientY-rect.top)*scale
  const p=photo.points
  let dist=Math.max(12*scale,Math.min(frame.width,frame.height)*.042,7),remove=-1
  p.forEach((v,i)=>{const d=Math.hypot(v.x-x,v.y-y);if(d<dist){dist=d;remove=i}})
  if(remove<0&&p.length>=200){status.textContent='Bitta rasmga 200 ta belgi qo‘yish mumkin.';return}
  history.push(p.slice());if(history.length>40)history.shift()
  if(remove>=0)p.splice(remove,1)
  else p.push({x,y,color:$('pointColor').value})
  draw()
 }
 undo.onclick=()=>{if(history.length){photo.points=history.pop();draw()}}
 $('pointReset').onclick=range.onchange=()=>set(measuredPhoto(photo.canvas,photo.example,+range.value))
 confirm.onclick=()=>{if(photo&&!confirm.disabled&&here()){dlg.close();done(photo)}}
}
function sampleCard(state){
 const x=state.inspection
 if(!x)return ''
 return `<section class="sample-card">
   <button type="button" class="sample-zoom" aria-label="Suratni tekshirish"><canvas id="reviewPicture"></canvas></button>
   <div class="sample-info">
    <div class="sample-head"><h2>${x.example?'Chizilgan namuna':'Surat tahlili'} · ${x.counts.total} dona</h2><button class="link" id="reviewEdit">Tuzatish</button></div>
    <div class="inspect-numbers">${colorBreakdown(x.counts)}</div>
    ${x.checks.map(c=>`<div class="sample-check ${c.ok?'pass':'needs'}"><span>${esc(c.label)}</span> <strong>${esc(c.actual)} · ${esc(c.reason)}</strong></div>`).join('')}
    ${x.uncertain?'<p>Rang talabini aniqlashtiring. Masalan, “kamida 3 ta qizil olma”.</p>':''}
    ${!x.counts.total?'<p>Olma topilmadi. Belgilarni qo‘lda qo‘shing yoki suratni almashtiring.</p>':''}
    <small>Sanoq faqat shu suratga tegishli. Nav, diametr va vazn rasmdan aniqlanmaydi.</small>
   </div></section>`
}
