'use strict';
const marketRooms=[
 ['Reja','Xonani tanlang va markaz bo‘ylab sayrni boshlang.',[]],
 ['Meva markazi','Xonani tanlang, olma navlarini ko‘ring va savatingizni to‘ldiring.',[0,1,2,3,4]],
 ['Kirish','Meva markaziga xush kelibsiz. Ochiq eshikdan rastaga o‘ting.',[0,2,4]],
 ['Meva rastasi','Olma ustidagi nuqtani bosing. Har bir qutida 20 kg meva bor.',[0,3]],
 ['Saralash','Skanerni yoqing va olmalarni BirIz Vision orqali sanab ko‘ring.',[0,1]],
 ['Qadoqlash','Bir qutiga qancha olma sig‘adi? Qadoq va yo‘l xarajatini hisoblang.',[0]],
 ['Ombor','Partiya qoldig‘ini tekshiring yoki xaridorga taklif tayyorlang.',[0]]
]
const marketApples=[
 ['Gala','Qizil, shirin va xushbo‘y.'],
 ['Golden','Sariq po‘stli, mayin va shirin.'],
 ['Granny Smith','Yashil, nordon va qarsildoq.'],
 ['Fuji','Qizg‘ish, sersuv va shirin.']
]
const boxWeight=20000
function marketQuote(d,index,count,mm=65){
 const variety=marketApples[index][0]
 const name=d.lots.find(l=>normal(l.name)===normal(variety))?.name||variety
 const params={name,qty:count*boxWeight,mm}
 requireOk(Number.isInteger(count)&&count>0,'Quti sonini tekshiring.')
 try{return {params,plan:allocate(d,params)}}
 catch(error){
  // Lots imported from an older workspace can have a missing price.
  if(!Number.isInteger(mm)||mm<1||mm>500)throw error
  return {params,plan:{rows:[],need:params.qty,error:error.message}}
 }
}
function basketSummary(d,cart,mm=65){
 requireOk(cart.length===marketApples.length&&cart.every(n=>Number.isInteger(n)&&n>=0),'Quti sonini tekshiring.')
 const rows=[],totalBoxes=sum(cart,n=>n)
 let total=0,short=false
 cart.forEach((count,index)=>{
  if(!count)return
  const {params,plan}=marketQuote(d,index,count,mm)
  rows.push({params,plan,index,count})
  if(plan.need)short=true
  else total+=plan.total
 })
 return {rows,totalBoxes,total,short}
}
function basketDrafts(d,cart,mm,buyer){
 const summary=basketSummary(d,cart,mm)
 requireOk(!summary.short&&summary.rows.length,'Savat miqdorini tekshiring.')
 return summary.rows.flatMap(({params,count})=>makeDrafts(d,params,buyer,'Meva markazi · '+count+' quti × 20 kg'))
}
// The vitrine and 3D fruit stand share one cart. A collection adds all
// varieties in a single operation only if each one is available.
function shelfQuote(d,cart,index){
 requireOk(Number.isInteger(index)&&index>=0&&index<=marketApples.length)
 const next=cart.map((count,i)=>count+Number(i===index||index===marketApples.length))
 const after=basketSummary(d,next),before=basketSummary(d,cart)
 return {next,short:after.short,price:after.short?null:after.total-before.total}
}
const market=(()=>{
 const root=$('market'),spots=$('spots'),card=$('spotCard'),basket=$('basket'),switches=$('marketSwitches')
 const reduce=matchMedia('(prefers-reduced-motion: reduce)')
 const labels=['Yoritish','Skaner','Ko‘cha chiroqlari','Rastadagi mevalar','Kirish eshigi']
 const short=['Kirish','Rasta','Saralash','Qadoqlash','Ombor']
 const tag=(x,y,to)=>({x,y,to,label:short[to-2]})
 const apple=(x,y,fruit)=>({x,y,fruit,label:marketApples[fruit][0]})
 const info=(x,y,label,text,tool,action)=>({x,y,label,text,tool,action})
 const pins=[
  [tag(.5,.79,2),tag(.65,.554,3),tag(.304,.512,4),tag(.337,.212,5),tag(.652,.173,6)],
  [tag(.448,.675,2),tag(.63,.476,3),tag(.285,.335,4),tag(.408,.228,5),tag(.669,.271,6)],
  [tag(.50,.565,3),info(.745,.535,'Bugungi taklif','Nav, vazn va o‘lchamni yozing. SavdoPilot mos partiyalarni topadi.','chat','SavdoPilot'),info(.25,.49,'Bog‘dan rastaga','Sug‘orish uchun ajratilgan suv va amaldagi sarfni partiya bo‘yicha yozing.','water','AquaMind')],
  [apple(.288,.508,0),apple(.422,.599,1),apple(.577,.587,2),apple(.74,.566,3),info(.896,.47,'Tarozi','Nechta quti va qancha yo‘l xarajati kerakligini hisoblang.','calc','Narxchi'),tag(.072,.52,4)],
  [info(.496,.409,'BirIz Vision','Suratdagi olmalarni sanang. Belgilarni qo‘lda tuzatib, natijani partiyaga saqlang.','vision','Sanashni boshlash'),info(.717,.655,'Namuna','Olmalar diametrini o‘lchab, natijani partiyaga kiriting. Namuna to‘liq partiyaga kafolat bermaydi.','mentor','Mashqni ochish'),tag(.58,.278,5)],
  [info(.305,.544,'Quti narxi','Qadoq, yetkazish va ustamani qo‘shib, bir kilogramm narxini hisoblang.','calc','Narxchi'),info(.472,.579,'Tayyor quti','Saqlangan taklifdan xaridorga yuborish uchun rasm yarating.','studio','BirIz Studio'),info(.643,.55,'Tender talabi','Yetkazib berish hajmi va maksimal narxni ombor bilan solishtiring.','tender','TenderMind'),tag(.853,.443,6)],
  [info(.5,.48,'Partiyalar','Qaysi partiyada qancha mahsulot borligini va namuna o‘lchovlarini tekshiring.','crate','Omborni ochish'),info(.74,.47,'Jo‘natma','Qaytgan mahsulot, tushgan to‘lov va xaridor qarzini solishtiring.','truck','PulOqim'),apple(.254,.212,0),apple(.415,.30,1),apple(.59,.397,2),apple(.68,.578,3)]
 ]
 const trail=[[1.3,.5,.85,0],[2,.5,.837,0],[2.5,.5,.716,0],[3,.617,.651,3],[3.38,.487,.593,-59],[4,.37,.61,-34],[4.5,.386,.423,0],[5,.359,.326,1],[5.6,.488,.213,82],[6,.637,.27,0]]
 let active=false,loaded=false,renderer,travel=null,pos=1,room=-1,last=2,look=0,tilt=0,aim=0,aimY=0
 let moving=false,open=-1,drag=null,tick=0,prev=0,w,h,mobile=false,shown=-1,rect,velocity=0,interactions=0,pending=[],defer=0
 const keys=new Set(),off=labels.map(()=>false),weights=off.map(Number)
 let cart=[0,0,0,0],cartMode,resetMessage,tap,swipe=0
 const closeIcon=()=>`<button class="market-close" aria-label="Yopish">${icon('x',19)}</button>`
 function request(){
  if(active&&!tick)tick=requestAnimationFrame(update)
 }
 function measure(){
  w=root.clientWidth;h=root.clientHeight;mobile=w<=820||h<=575
  if(!w||!h)return
  aim=look=0;tilt=aimY=0
  request()
 }
 function stepTo(n){
  const next=limit(n,0,6)
  closeLayers()
  keys.clear();tap=null;swipe=0;velocity=0
  if(Math.abs(pos-next)<.0001){pos=next;travel=null;aim=aimY=0;return request()}
  // Open the door even if reduced motion jumps over the entrance in one frame.
  if(Math.min(pos,next)<=2&&Math.max(pos,next)>2&&off[4]){
   off[4]=false;refreshSwitches()
  }
  const distance=Math.abs(next-pos)
  travel={from:pos,to:next,time:0,duration:reduce.matches?0:distance<=1?3.5*Math.max(distance,.15):Math.min(6.5,2.1*distance+.9)}
  aim=aimY=velocity=0
  request()
 }
 function selectView(n){stepTo(n===2?last:n)}
 function refreshSwitches(){
  for(const el of switches.children)el.setAttribute('aria-checked',String(!off[+el.dataset.effect]))
 }
 function changeView(n){
  if(room===n)return
  room=n
  const [name,desc,options]=marketRooms[n]
  root.classList.toggle('walking',n>=2)
  root.dataset.room=n
  root.style.setProperty('--number',options.length)
  $('marketTitle').innerHTML=`<h1>${n===1?'Meva <br>markazi':name}</h1><p>${desc}</p>`
  switches.innerHTML=options.map(k=>`<button role="switch" data-effect="${k}" aria-checked="${!off[k]}">${labels[k]}<i></i></button>`).join('')
  for(const el of root.querySelectorAll('[data-view]'))el.setAttribute('aria-pressed',String(+el.dataset.view===Math.min(n,2)))
  for(const el of $('marketStops').children){
   const match=+el.dataset.stop===n
   if(match)el.setAttribute('aria-current','location')
   else el.removeAttribute('aria-current')
   if(match&&mobile)el.scrollIntoView({block:'nearest',inline:'center',behavior:reduce.matches?'instant':'smooth'})
  }
 }
 function closeSpot(){
  if(open!==-1)spots.children[open]?.setAttribute('aria-expanded','false')
  open=-1;card.hidden=true;clearTimeout(resetMessage)
 }
 function closeBasket(){basket.hidden=true;$('jBag')?.setAttribute('aria-expanded','false');$('openBasket').setAttribute('aria-expanded','false')}
 function closeLayers(){closeSpot();closeBasket()}
 function placeSpot(){
  if(open<0||!spots.children[open])return
  const point=pins[room][open]
  const x=rect.x+point.x*rect.w,y=rect.y+point.y*rect.h
  const cw=card.offsetWidth,ch=card.offsetHeight
  const left=x>.62*w,below=y<.36*h
  const ox=mobile?w/2-cw/2:left?x-cw-14:x+14
  const oy=mobile?y-ch-23:below?y+14:y-ch-15
  card.style.left=limit(ox,12,Math.max(12,w-cw-12))+'px'
  card.style.top=limit(oy,12,Math.max(12,h-ch-12))+'px'
  card.style.transformOrigin=(left?'right':'left')+' '+(below?'top':'bottom')
 }
 function renderPins(n){
  if(shown!==n){
   shown=n
   spots.innerHTML=n===-1?'':pins[n].map((p,i)=>`<button class="pin${p.to?'':' dot'}" data-pin="${i}" aria-label="${p.to?p.label+'ga o‘tish':p.label}" ${p.to?'':'aria-expanded="false"'}>${p.to?p.label+icon('arrow',15):''}</button>`).join('')
  }
  if(n<0)return
  for(const [i,p] of pins[n].entries()){
   const el=spots.children[i]
   let x=rect.x+p.x*rect.w,y=rect.y+p.y*rect.h
   if(n<2&&mobile&&w<h){
    const rows=n===1?[[.45,.715],[.68,.486],[.301,.415],[.39,.195],[.68,.24]]:[[.50,.76],[.67,.57],[.31,.544],[.32,.194],[.665,.177]]
    x=rect.x+rows[i][0]*rect.w;y=rect.y+rows[i][1]*rect.h
   }
   el.style.left=x+'px';el.style.top=y+'px'
   el.hidden=x<5||x>w-5||y<0||y>h
  }
  placeSpot()
 }
 function showSpot(index){
  if(moving||room<0)return
  const item=pins[room][index]
  if(item.to)return stepTo(item.to)
  if(open===index)return closeSpot()
  closeLayers();open=index
  const el=spots.children[index]
  el.setAttribute('aria-expanded','true')
  if(mobile)aim=limit(item.x-.5,-rect.max,rect.max)
  card.hidden=false
  card.innerHTML=closeIcon()+`<h2>${item.label}</h2>`
  if(item.fruit!==undefined){
   const index=item.fruit
   const {plan}=marketQuote(db,index,1)
   const enough=!marketQuote(db,index,cart[index]+1).plan.need
   const msg=off[3]?'Rasta yopiq':plan.error?'Narxni tekshiring':!enough?'Quti yetarli emas':'Savatga qo‘shish'
   card.innerHTML+=`<p>${marketApples[index][1]} Bir quti 20 kg.</p>
    <span class="market-price">${plan.error?esc(plan.error):plan.need?'Omborda yetarli emas':money(plan.total)+' / quti'}</span>
    <button class="market-btn" id="takeBox" ${off[3]||!enough?'disabled':''}>${msg}</button>`
   $('takeBox').onclick=()=>{
    if(!addBox(index,1))return
    const btn=$('takeBox')
    btn.textContent='Qo‘shildi ✓'
    btn.disabled=!!marketQuote(db,index,cart[index]+1).plan.need
    clearTimeout(resetMessage)
    resetMessage=setTimeout(()=>{btn.textContent=btn.disabled?'Quti yetarli emas':'Savatga qo‘shish'},900)
   }
  }else{
   card.innerHTML+=`<p>${item.text}</p><button class="market-btn">${item.action}${icon('arrow',17)}</button>`
   card.querySelector('.market-btn').onclick=()=>{closeSpot();openTool(item.tool)}
  }
  card.querySelector('.market-close').onclick=closeSpot
  placeSpot();request()
 }
 function counter(pop=false){
  const badge=$('boxCount')
  badge.textContent=sum(cart,n=>n)
  root.dispatchEvent(new Event('cartchange'))
  if(pop){badge.classList.remove('bounce');void badge.offsetWidth;badge.classList.add('bounce')}
 }
 function addBox(index,diff){
  const count=cart[index]+diff
  if(count<0||diff>0&&((active&&off[3])||marketQuote(db,index,count).plan.need))return false
  cart[index]=count;counter(diff>0)
  if(!basket.hidden)openBasket()
  return true
 }
 function openBasket(){
  closeSpot()
  const {rows,totalBoxes,total,short}=basketSummary(db,cart)
  basket.hidden=false;$('jBag')?.setAttribute('aria-expanded','true');$('openBasket').setAttribute('aria-expanded','true')
  basket.innerHTML=closeIcon()+(rows.length?`<h2>Savatim</h2><p class="cart-mode">${mode==='demo'?'Demo ombori':'Mening omborim'} · 1 quti = 20 kg</p>
   ${rows.map(({index,plan,count})=>`<div class="item"><span>${marketApples[index][0]}</span><div class="quantity">
    <button aria-label="${marketApples[index][0]} kamaytirish" data-minus="${index}">−</button>${count}
    <button aria-label="${marketApples[index][0]} ko‘paytirish" data-plus="${index}" ${(active&&off[3])||marketQuote(db,index,count+1).plan.need?'disabled':''}>+</button></div>
    <b>${plan.need?'Yetmaydi':fmt(plan.total)}</b></div>`).join('')}
    <div class="total"><span>${kg(totalBoxes*boxWeight)}</span><span>${short?'Qoldiq yetmaydi':money(total)}</span></div>
    <button class="market-btn" id="prepareOffer" ${short||(active&&off[3])?'disabled':''}>${active&&off[3]?'Rasta yopiq':'Taklif tayyorlash'} ${icon('arrow',18)}</button>
    <button class="more-shop" id="goShop">Meva tanlash</button>`:
   `<h2>Savat bo‘sh</h2><p>Rastaga o‘ting. Meva ustidagi nuqtani bosing va olmani qutisi bilan savatga qo‘shing.</p><button id="goShop" class="market-btn">Rastaga o‘tish ${icon('arrow',18)}</button>`)
  if(!active&&!rows.length){
   basket.querySelector('p').textContent='Vitrinadan navni tanlang va savatga qo‘shing.'
   $('goShop').textContent='Vitrinaga qaytish'
  }
  $('goShop').onclick=()=>active?stepTo(3):closeBasket()
  if($('prepareOffer'))$('prepareOffer').onclick=checkout
  basket.querySelector('.market-close').onclick=closeBasket
  for(const b of basket.querySelectorAll('[data-minus],[data-plus]'))b.onclick=()=>addBox(+(b.dataset.plus??b.dataset.minus),b.hasAttribute('data-plus')?1:-1)
 }
 function checkout(){
  closeBasket()
  form('SavdoPilot · savat',`<div class="span">${modeLine()}</div>${input('Xaridor','buyer','','required maxlength="100" placeholder="Do‘kon nomi"')}${input('Eng kichik diametr (mm)','mm',65,'type="number" required min="1" max="500"')}
   <div id="cartQuote" class="span"></div><p class="span muted">Partiyalar bo‘yicha takliflar birga saqlanadi. Meva band qilinmaydi va xaridorga xabar yuborilmaydi.</p>`,
   'Taklifni saqlash',async v=>{
    let orders
    if(await save(d=>{orders=basketDrafts(d,cart,+v.mm,v.buyer)},'Taklif saqlandi')){
     cart.fill(0);counter()
     popup('Taklif saqlandi',`<p>${esc(v.buyer)} · ${money(sum(orders,o=>stats(o).invoice))}</p><p class="muted">${mode==='demo'?'Demo rejimi. ':''}Hech narsa jo‘natilmadi. Har bir partiyani jo‘natishdan oldin saralash kerak.</p>${quickOrders(orders)}<div class="actions">${shareOrders(orders)}${button('Buyurtmalar',"go('orders')",'bag','primary')}</div>`)
    }
   },'dlg.close();market.basket()',true)
  const f=$('form')
  const refresh=()=>{
   const submit=f.querySelector('button[type=submit]')
   try{
    const result=basketSummary(db,cart,+f.elements.mm.value)
    $('cartQuote').innerHTML=result.rows.map(({params,plan})=>`<h3>${esc(params.name)} · ${kg(params.qty)}</h3>${plan.rows.map(r=>`<div class="plan-row"><b>${r.l.id}</b><b>${kg(r.g)}</b><small>${r.n?r.ok+'/'+r.n+' ta mos':'Namuna yo‘q'}</small><small>${money(r.l.price)}/kg</small></div>`).join('')}${plan.need?'<div class="warn">'+kg(plan.need)+' yetishmaydi</div>':''}`).join('')+
    (result.short?'':lines([['Jami',money(result.total)]]))
    submit.disabled=result.short
   }catch(err){$('cartQuote').textContent=err.message;submit.disabled=true}
  }
  f.elements.mm.oninput=refresh;refresh()
 }


 function minimap(){
  if(pos<=1.3)return
  const j=trail.findIndex(t=>t[0]>=pos),t=trail[j],s=trail[j-1]
  if(!s||!t)return
  const u=(pos-s[0])/(t[0]-s[0])
  const x=(mixTo(s[1],t[1],u)-.13)/.74*300,y=(mixTo(s[2],t[2],u)*1.14-.01)*200
  $('compass').setAttribute('transform',`translate(${x} ${y}) rotate(${mixTo(s[3],t[3],u)+look*110})`)
 }
 function need(from,to){
  const indices=[]
  for(let i=Math.floor(Math.min(from,to));i<=Math.ceil(Math.max(from,to));i++)indices.push(i)
  if(indices.includes(1)&&indices.includes(2))indices.push(11)
  return indices
 }
 function update(now){
  tick=0
  if(!active||!loaded)return
  const elapsed=prev?Math.max(.001,(now-prev)/1000):.016
  const dt=Math.min(.35,elapsed)
  prev=now
  const has=k=>Number(keys.has(k))
  let walk=has('w')-has('s')
  const turn=has('d')-has('a')
  const slow=reduce.matches
  const approaching=travel?travel.to:limit(Math.round(pos+Math.sign(walk||velocity)*.501),0,6)
  pending=need(pos,approaching).filter(i=>!renderer.has(i)&&!renderer.failed.has(i))
  pending.forEach(renderer.load)
  if((travel||walk||velocity)&&pending.length===0&&need(pos,approaching).some(i=>i<7&&renderer.failed.has(i))){
   travel=null;walk=velocity=0;keys.clear();tap=null;pos=room>=0&&renderer.has(room)?room:1;toast('Rasm ochilmadi. Internet aloqasini tekshiring.')
  }
  const waiting=pending.length>0
  const approach=(a,b,rate)=>slow||Math.abs(a-b)<.00025?b:mixTo(a,b,1-Math.exp(-rate*dt))
  if(!waiting){
   if(travel){
    travel.time+=elapsed
    const k=travel.duration===0?1:limit(travel.time/travel.duration)
    const quad=k<.5?2*k*k:1-2*(1-k)**2
    pos=mixTo(travel.from,travel.to,mixTo(quad,k*k*(3-2*k),.55))
    if(k>=1){pos=travel.to;travel=null}
   }else if(walk||velocity){
    if(walk)velocity=approach(velocity,walk*.34,9)
    else if(defer<now)velocity=approach(velocity,0,5)
    pos=limit(pos+dt*velocity,0,6)
    if((pos===0&&velocity<0)||(pos===6&&velocity>0))velocity=0
    if(!walk&&Math.abs(velocity)<.04){
     velocity=0
     const stop=swipe?limit(swipe>0?Math.ceil(pos):Math.floor(pos),0,6):Math.round(pos)
     swipe=0
     if(pos!==stop)travel={from:pos,to:stop,time:0,duration:slow?0:Math.max(.32,Math.abs(pos-stop)*2.6)}
    }
   }
  }
  if((pos>2&&pos<3||travel&&Math.min(pos,travel.to)<=2&&Math.max(pos,travel.to)>2)&&off[4]){off[4]=false;refreshSwitches()}
  moving=!!travel||pos%1!==0||!!velocity||waiting
  if(moving){aim=0;aimY=0;closeSpot()}
  root.classList.toggle('in-motion',moving)
  if(turn&&!moving&&pos>=2){
   const span=marketFrame(pos,w,h).max
   aim=limit(aim+turn*.42*dt,-span,span)
  }
  look=approach(look,aim,10);tilt=approach(tilt,aimY,10)
  for(let i=0;i<weights.length;i++)weights[i]=approach(weights[i],Number(off[i]),off[i]?7:9)
  const display=pos>1.3?Math.max(2,Math.round(pos)):Math.round(pos)
  changeView(display)
  if(!moving&&pos>=2)last=pos
  rect=renderer.draw(w,h,pos,look,tilt,weights)
  renderPins(moving?-1:pos)
  minimap()
  $('marketVarieties').hidden=pos!==3||moving
  const hint=waiting?'Sahna yuklanmoqda…':pos>=2&&interactions<3&&!(mobile&&pos===3)?(mobile?'Atrofni ko‘rish uchun suring':'<b>WASD</b> Yuring yoki sichqoncha bilan atrofga qarang.'):''
  if($('tourHint').innerHTML!==hint)$('tourHint').innerHTML=hint
  if((!waiting&&(moving||keys.size))||look!==aim||tilt!==aimY||weights.some((v,i)=>v!==Number(off[i])))request()
  else prev=0
 }
 const mapKey={w:'w',arrowup:'w',s:'s',arrowdown:'s',a:'a',arrowleft:'a',d:'d',arrowright:'d'}
 function listen(canvas){
  root.querySelectorAll('[data-view]').forEach(el=>el.onclick=()=>selectView(+el.dataset.view))
  $('marketLogo').onclick=()=>stepTo(1)
  $('miniPlan').onclick=()=>stepTo(0)
  $('openBasket').onclick=()=>basket.hidden?openBasket():closeBasket()
  $('basketIcon').innerHTML=icon('bag',17)
  $('siteLink').innerHTML+=icon('arrow',17)
  $('marketLogo').innerHTML=logo.replaceAll(/#[0-9a-f]{6}/gi,'currentColor')+'<span>BirIz AI</span>'
  $('marketStops').innerHTML=short.map((s,i)=>`<button data-stop="${i+2}">${s}</button>`).join('')
  $('marketVarieties').innerHTML=marketApples.map(([name],i)=>`<button data-fruit="${i}">${name}</button>`).join('')
  $('marketVarieties').onclick=e=>{
   const b=e.target.closest('[data-fruit]')
   if(b&&!moving&&room===3)showSpot(+b.dataset.fruit)
  }
  $('marketStops').onclick=e=>{const b=e.target.closest('[data-stop]');if(b)stepTo(+b.dataset.stop)}
  switches.onclick=e=>{
   const b=e.target.closest('button')
   if(!b)return
   const k=+b.dataset.effect
   off[k]=!off[k];closeLayers();refreshSwitches()
   if(changes[room])renderer.load(room+6)
   request()
  }
  spots.onclick=e=>{const b=e.target.closest('[data-pin]');if(b)showSpot(+b.dataset.pin)}
  window.addEventListener('resize',()=>{if(active)measure()})
  window.addEventListener('blur',()=>{keys.clear();velocity=0;drag=null;tap=null;swipe=0;if(pos%1&&!travel)stepTo(Math.round(pos))})
  window.addEventListener('keydown',e=>{
   if(!active||dlg.open||e.ctrlKey||e.metaKey||e.altKey)return
   if(e.key==='Escape'){
    if(!basket.hidden)closeBasket()
    else if(open!==-1)closeSpot()
    else stepTo(1)
    return
   }
   const k=mapKey[e.key.toLowerCase()]
   if(!k)return
   e.preventDefault()
   if(e.repeat)return
   closeLayers();interactions++
   if(k==='w'||k==='s'){
    aim=aimY=0;travel=null;swipe=0;defer=0
    tap={k,at:performance.now(),dest:k==='w'?Math.floor(pos)+1:Math.ceil(pos)-1}
    if(reduce.matches)return stepTo(tap.dest)
   }
   keys.add(k);request()
  })
  window.addEventListener('keyup',e=>{
   const k=mapKey[e.key.toLowerCase()]
   if(!k||!keys.delete(k))return
   if(tap?.k===k&&!keys.has('w')&&!keys.has('s')){
    if(performance.now()-tap.at<1000)return stepTo(tap.dest)
    tap=null
    if(!velocity&&pos%1)return stepTo(Math.round(pos))
   }
   request()
  })
  root.addEventListener('wheel',e=>{
   if(!active||dlg.open||e.ctrlKey||e.target.closest('#basket,#marketStops,#marketSwitches,#spotCard')||Math.abs(e.deltaY)<2)return
   e.preventDefault()
   const now=performance.now(),direction=Math.sign(e.deltaY)
   if(reduce.matches){
    if(now<defer)return
    defer=now+430
    return stepTo(Math.round(pos)+direction)
   }
   const dy=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?h:1)
   interactions++;closeLayers();travel=null;tap=null
   if(swipe!==direction)velocity=0
   swipe=direction;defer=now+175
   velocity=limit(velocity+dy*.0011,-.42,.42);request()
  },{passive:false})
  canvas.addEventListener('pointerdown',e=>{
   if(!active||e.button!==0||moving)return
   closeLayers();drag={id:e.pointerId,x:e.clientX,y:e.clientY,look,tilt}
   canvas.setPointerCapture(e.pointerId)
  })
  canvas.addEventListener('pointermove',e=>{
   if(!active||moving||!rect)return
   if(drag&&drag.id===e.pointerId){
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y
    if(pos>=2)aim=limit(drag.look-dx*1.15/rect.w,-rect.max,rect.max)
    else{aim=limit(dx/w*.14,-.042,.042);aimY=limit(dy/h*.11,-.027,.027)}
    if(!drag.moved&&Math.hypot(dx,dy)>6){drag.moved=true;interactions++}
   }else if(!mobile&&e.pointerType==='mouse'&&!reduce.matches&&open===-1){
    const x=e.clientX/w-.5,y=e.clientY/h-.5
    if(pos<2)aim=-x*.02
    aimY=-y*.016
   }else return
   request()
  })
  function release(e){
   if(!drag||drag.id!==e.pointerId)return
   drag=null;if(pos<2)aim=0;aimY=0;request()
  }
  canvas.addEventListener('lostpointercapture',release)
  canvas.addEventListener('pointerup',release)
  canvas.addEventListener('pointercancel',release)
 }
 function prepareCart(){
  if(mode!==cartMode){cartMode=mode;cart.fill(0);counter()}
 }
 function collect(index){
  const {next,short}=shelfQuote(db,cart,index)
  if(short)return false
  cart=next;counter(true)
  return true
 }
 async function start(target){
  active=true
  document.body.classList.add('exploring')
  prepareCart()
  if(!renderer){
   renderer=marketRenderer($('marketScene'),request)
   listen(renderer.canvas)
  }
  measure();changeView(Math.round(pos))
  if(target)stepTo(target)
  if(loaded)return request()
  const loader=$('marketLoader')
  const font=document.fonts.load('900 50px Archivo').catch(()=>{})
  loader.style.setProperty('--loaded','32%')
  const ok=await renderer.load(1)
  if(!ok){leave();toSite('bosh');toast('Markaz rasmi yuklanmadi. Asosiy sayt ochildi.');return}
  loader.style.setProperty('--loaded','85%')
  await Promise.race([font,new Promise(r=>setTimeout(r,1300))])
  loaded=true
  if(active){measure();cancelAnimationFrame(tick);update(performance.now())}
  loader.style.setProperty('--loaded','100%')
  requestAnimationFrame(()=>requestAnimationFrame(()=>loader.classList.add('done')))
  $('planPhoto').src=sceneSources[0]
  for(const batch of [[7,11,2],[0,3,8],[4,5,6],[9,10]])await Promise.all(batch.map(renderer.load))
 }
 function leave(){
  active=false
  cancelAnimationFrame(tick);tick=0;prev=0
  keys.clear();travel=null;velocity=0;drag=null;tap=null;swipe=0;pos=Math.round(pos);moving=false
  document.body.classList.remove('exploring')
  closeLayers()
 }
 return {start,leave,basket:openBasket,closeBasket,prepareCart,collect,contents:()=>cart.slice()}
})()
