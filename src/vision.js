'use strict';
let scan,photoToken=0
function clearVision(){scan=null;photoToken++}
function visionPage(){
 return `<div class="visionGrid">
 <section class="card inset">
 <div class="heading"><h2 id="scanTitle">Olmalarni sanash</h2><button class="link" onclick="sampleImage()">Namuna</button></div>
 <div class="actions pickers">
 <label class="btn primary">${icon('camera',18)}Kamera<input type="file" accept="image/*" capture="environment" onchange="pickImage(this)"></label>
 <label class="btn outline">${icon('image',18)}Surat tanlash<input type="file" accept="image/*" onchange="pickImage(this)"></label>
 </div>
 <div class="canvasFrame"><canvas id="picture" aria-label="Olmalarning sanalgan joylarini tekshiring"></canvas></div>
 <p id="scanLabel" class="muted"></p>
 <p class="muted">O‘tkazib yuborilgan olmani bosing. Ortiqcha belgini olib tashlash uchun uning ustiga bosing.</p>
 <div class="actions">${button('Ortga qaytarish','undoPoint()','history','outline')}${button('Qayta sanash','rescan()','camera','outline')}</div>
 </section>
 <section class="card inset"><h2>Sanash natijasi</h2>
 <div class="scanTotal" aria-live="polite"><strong id="nApples">0</strong> dona</div>
 <div id="autoCount" class="muted"></div>
 <label>Olma rangi<select id="scanColor" onchange="rescan()">${options([['all','Barcha ranglar'],['red','Qizil'],['green','Yashil'],['yellow','Sariq']],scan?.category||'all')}</select></label>
 <label>Eng kichik diametr <span class="muted" id="sizeLabel"></span><input type="range" min="2" max="24" step="1" value="${scan?.minimum||5}" id="diameter" oninput="sizeLabelText()" onchange="rescan()"></label>
 <label>Partiyaga biriktirish<select id="scanLot" onchange="scan.lot=this.value">${options([['','Partiya tanlang'],...db.lots.map(l=>[l.id,l.id+' · '+l.name])],scan?.lot||'')}</select></label>
 <div class="actions"><button class="btn primary" id="keepScan" onclick="keepScan()">${icon('check',16)}Natijani saqlash</button></div>
 <p class="muted" id="saveHint"></p>
 <p class="notice">Olmalarni bir qavat qilib oq fonga tering. Yuqoridan, yaxshi yorug‘likda suratga oling. Rangli yumaloq buyumlar ham hisobga tushishi mumkin. Natijani tekshiring.</p>
 </section></div>
 <section class="card inset"><h2>Oldingi natijalar</h2><div id="previousScans"></div></section>`
}
function startVision(){
 $('picture').onclick=adjustPoint
 if(!scan)sampleImage()
 else drawScan()
 const arr=db.lots.flatMap(l=>(l.scans||[]).map((s,i)=>({...s,id:l.id,name:l.name,i}))).sort((a,b)=>b.ts-a.ts)
 $('previousScans').innerHTML=arr.length?arr.map(s=>`<button class="wideitem" onclick="showScan('${s.id}',${s.i})"><span>${s.id} · ${esc(s.name)}<small>${time(s.ts)}</small></span>${s.points.length} dona${icon('next',16)}</button>`).join(''):'<p class="muted">Tasdiqlangan sanoqlar shu yerda ko‘rinadi.</p>'
}
function sampleImage(){
 ++photoToken
 const c=appleExample()
 $('scanColor').value='all';$('diameter').value=5
 scan={canvas:c,example:true,lot:'',history:[]};$('scanLot').value='';rescan()
}
function appleExample(){
 const c=document.createElement('canvas');c.width=800;c.height=500
 const ctx=c.getContext('2d')
 ctx.fillStyle='#f4f6ee';ctx.fillRect(0,0,c.width,c.height)
 const tones=[['#fa9777','#c62d29','#901925'],['#c9e87d','#87b931','#53852c'],['#ffdd70','#e7b631','#c68115']]
 for(const [x,y,r,k] of [[140,126,77,0],[382,136,89,1],[620,120,76,2],[235,356,89,2],[487,337,72,0],[676,362,70,1]]){
  ctx.save();ctx.translate(x,y);ctx.scale(r/100,r/100)
  ctx.shadowColor='#17391a38';ctx.shadowBlur=18;ctx.shadowOffsetY=10
  const g=ctx.createRadialGradient(-34,-40,3,0,0,103)
  tones[k].forEach((color,j)=>g.addColorStop([0,.64,1][j],color));ctx.fillStyle=g
  ctx.beginPath();ctx.moveTo(0,-85);ctx.bezierCurveTo(113,-127,130,43,57,89);ctx.bezierCurveTo(30,106,18,87,0,88);ctx.bezierCurveTo(-36,90,-58,121,-92,29);ctx.bezierCurveTo(-123,-63,-69,-116,0,-85);ctx.fill()
  ctx.shadowColor='transparent';ctx.lineWidth=7;ctx.strokeStyle='#6b4327';ctx.lineCap='round';ctx.beginPath();ctx.moveTo(0,-78);ctx.quadraticCurveTo(-2,-106,15,-119);ctx.stroke();ctx.restore()
 }
 return c
}
async function pickImage(input){
 const file=input.files?.[0];if(!file)return
 input.value=''
 const token=++photoToken
 try{
  const data=await imageFile(file)
  requireOk(data,'Fayl ochilmadi.')
  const img=new Image();img.src=data;await img.decode()
  if(token!==photoToken||page!=='vision')return
  const c=document.createElement('canvas');c.width=img.naturalWidth;c.height=img.naturalHeight
  c.getContext('2d').drawImage(img,0,0)
  scan={canvas:c,example:false,lot:$('scanLot').value,history:[]}
  rescan()
 }catch{toast('Surat ochilmadi. JPG yoki PNG faylini tanlang.')}
}
function sizeLabelText(){$('sizeLabel').textContent='Kadrning qisqa tomoniga nisbatan '+$('diameter').value+'%'}
function rescan(){
 const c=scan.canvas
 scan.category=$('scanColor').value;scan.minimum=+$('diameter').value
 scan.points=countApples(c.getContext('2d').getImageData(0,0,c.width,c.height),scan.category,scan.minimum)
 scan.automatic=scan.points.length;scan.history=[];scan.saved=false;drawScan()
}
function markPoints(canvas,source,points){
 canvas.width=source.width;canvas.height=source.height
 const ctx=canvas.getContext('2d')
 ctx.drawImage(source,0,0)
 const r=Math.max(6,Math.min(source.width,source.height)*.034)
 points.forEach(({x,y},i)=>{
  ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2)
  ctx.fillStyle='#075746';ctx.fill();ctx.strokeStyle='white';ctx.lineWidth=r*.13;ctx.stroke()
  ctx.font='bold '+r*(i>=99?.82:1.05)+'px sans-serif';ctx.fillStyle='white';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(i+1,x,y+1)
 })
}
function drawScan(){
 markPoints($('picture'),scan.canvas,scan.points)
 $('scanLabel').textContent=scan.example?'Chizilgan namuna · 6 ta olma. O‘z suratingiz uchun kamerani oching yoki fayl tanlang.':'Surat shu qurilmada tahlil qilindi.'
 $('nApples').textContent=scan.points.length
 $('autoCount').textContent='Avtomatik hisob · '+scan.automatic+' dona'+(scan.automatic===200?' (chegara)':'')
 $('keepScan').disabled=scan.saved||(scan.example&&mode!=='demo')
 $('saveHint').textContent=scan.saved?'Natija saqlandi.':scan.example&&mode!=='demo'?'Namuna faqat demo rejimida saqlanadi.':typeof inCloud==='function'&&inCloud()?'Saqlashni bossangiz, surat va sanoq shaxsiy bulutga yoziladi. Ombor vazni o‘zgarmaydi.':'Surat va sanoq faqat shu brauzerda saqlanadi. Ombor vazni o‘zgarmaydi.'
 sizeLabelText()
}
function adjustPoint(event){
 const box=event.currentTarget.getBoundingClientRect(),c=scan.canvas
 const x=(event.clientX-box.left)/box.width*c.width,y=(event.clientY-box.top)/box.height*c.height
 const r=Math.max(6,Math.min(c.width,c.height)*.034,12*c.width/box.width)
 let pos=-1,dist=r*1.15
 scan.points.forEach((p,i)=>{let d=Math.hypot(x-p.x,y-p.y);if(d<dist){pos=i;dist=d}})
 if(pos<0&&scan.points.length>=200)return toast('Bitta kadrga 200 tagacha belgi qo‘yiladi.')
 scan.history.push(scan.points.slice());if(scan.history.length>40)scan.history.shift()
 if(pos<0)scan.points.push({x,y});else scan.points.splice(pos,1)
 scan.saved=false;drawScan()
}
function undoPoint(){
 if(!scan.history.length)return toast('Qo‘lda o‘zgarish kiritilmadi.')
 scan.points=scan.history.pop();scan.saved=false;drawScan()
}
async function keepScan(){
 const id=scan.lot
 if(!getLot(id))return toast('Avval ombor partiyasini tanlang.')
 if(scan.example&&mode!=='demo'||scan.saved)return
 const row={ts:stamp(),automatic:scan.automatic,example:scan.example,photo:scan.canvas.toDataURL('image/jpeg',.78),points:scan.points.map(({x,y})=>({x,y}))}
 const before=scan
 if(await save(d=>{
  const l=lotBy(d,id);(l.scans??=[]).push(row)
  record(d,row.example?'Vision · chizilgan namuna':'Vision · suratdan sanoq',id+' · '+row.points.length+' dona · avtomatik '+row.automatic)
 },'Sanoq saqlandi')&&scan===before&&page==='vision'){scan.saved=true;drawScan()}
}
async function showScan(id,index){
 const row=getLot(id).scans[index],img=new Image()
 img.src=row.photo
 try{await img.decode()}catch{return toast('Saqlangan rasm ochilmadi.')}
 popup('BirIz Vision · '+id,`<canvas id="past"></canvas>${lines([['Sana',time(row.ts)],['Tur',row.example?'Chizilgan namuna':'Surat'],['Avtomatik',row.automatic+' dona'],['Tasdiqlangan',row.points.length+' dona']])}${button('Partiyani ochish',`lotDetail('${id}')`,'box','outline')}`,true)
 markPoints($('past'),img,row.points)
}
