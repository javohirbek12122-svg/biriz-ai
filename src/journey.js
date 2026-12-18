'use strict';
// Sorting progress never changes the sample, shipment confirmations or stock.
function sortBatch(d,id,expected){
 const lot=lotBy(d,id)
 requireOk(lot&&available(d,lot)>0,'Partiyada meva qolmagan.')
 requireOk((lot.sorting||0)===expected&&[0,1].includes(expected),'Holat allaqachon yangilangan.')
 lot.sorting=expected+1
 record(d,expected?'Saralash tugadi':'Saralash boshlandi',id+' · '+lot.name+' · '+kg(available(d,lot)))
}
function orchardTotals(d){
 const lots=d.lots.map(l=>({l,g:available(d,l)})).filter(r=>r.g>0)
 const grouped=new Map()
 for(const {l,g} of lots)grouped.set(l.name,(grouped.get(l.name)||0)+g)
 const varieties=Array.from(grouped).sort((a,b)=>b[1]-a[1])
 if(varieties.length>4)varieties.push(['Boshqa',sum(varieties.splice(3),r=>r[1])])
 const week=Array.from({length:7},(_,i)=>{
  const t=ago(6-i)
  return {t,g:sum(d.orders,o=>o.sent&&day(o.sent)===day(t)?o.qty:0)}
 })
 return {lots,varieties,week,weight:sum(lots,r=>r.g),started:lots.filter(r=>r.l.sorting===1).length,
  done:lots.filter(r=>r.l.sorting===2).length,sorted:sum(lots,r=>r.l.sorting===2?r.g:0)}
}
const journey=(()=>{
 const root=$('journey'),reduce=matchMedia('(prefers-reduced-motion: reduce)')
 const names={bog:'Bog‘ xaritasi',vitrina:'Meva vitrinasi',hikoya:'Bog‘dan xaridorgacha'}
 const originalTitle=document.title
 let ctrl,cleanup
 const on=(el,type,fn,opts={})=>el.addEventListener(type,fn,{...opts,signal:ctrl.signal})
 const listen=fn=>on(window,'keydown',e=>{
  if(dlg.open||e.ctrlKey||e.altKey||e.metaKey||e.target.matches('input,textarea,select'))return
  fn(e)
 })
 const num=i=>'0'+(i+1)
 function leave(){
  if(!ctrl)return
  ctrl.abort();ctrl=null;cleanup?.();cleanup=null
  market.closeBasket()
  document.body.classList.remove('travel','showroom')
  root.replaceChildren();root.hidden=true;root.className=''
  document.title=originalTitle
 }
 function open(id){
  ctrl=new AbortController()
  root.className='place-'+id
  document.body.classList.add('travel')
  const mark=logo.replaceAll(/#[0-9a-f]{6}/gi,'currentColor')
  root.innerHTML=`<div class="j-top" role="navigation" aria-label="Bo‘limlar">
   <a href="#bosh" class="j-brand" aria-label="BirIz AI bosh sahifasi">${mark}BirIz AI</a>
   <div class="j-links">${Object.entries(names).map(([k,n])=>`<a href="#${k}" ${k===id?'aria-current="page"':''}>${n}</a>`).join('')}</div>
   ${id==='vitrina'?`<button id="jBag" aria-expanded="false" aria-controls="basket">${icon('bag',18)} Savat <b id="jCount" aria-live="polite">0</b></button>`:id==='bog'?`<button id="jStore" onclick="workspace()">${icon('store',18)} ${mode==='demo'?'Demo ombori':'Mening omborim'}</button>`:`<a class="j-start" href="#bosh">SavdoPilot ${icon('arrow',18)}</a>`}
  </div><div id="jView"></div>`
  root.hidden=false;root.scrollTop=0;root.focus({preventScroll:true})
  document.title=names[id]+' · BirIz AI'
  cleanup=({bog:orchard,vitrina:showcase,hikoya:story})[id]()
 }
 function orchard(){
  let layer=0,offset=0,picked='',source
  const view=$('jView'),modes=['Qoldiq','Saralash','Suv sarfi']
  const states=['Kutilmoqda','Saralanmoqda','Saralandi']
  const pins=[[53,41],[37,70],[73,56]]
  const shades=['#ffbe62','#e57846','#bfc57d','#bb907f']
  function renderField(){
   source=db
   const {lots,week,varieties,weight,started,done,sorted}=orchardTotals(db)
   const peak=Math.max(1,...week.map(r=>r.g)),pages=Math.ceil(lots.length/3)
   offset=Math.min(offset,Math.max(0,pages-1))
   const group=lots.slice(offset*3,offset*3+3)
   const choice=group.find(r=>r.l.id===picked)
   if(!choice)picked=''
   let angle=0
   const wheel=varieties.map(([_,g],i)=>shades[i]+' '+angle+'deg '+(angle+=g/weight*360)+'deg').join(',')
   const next=lots.find(r=>r.l.sorting===1)||lots.find(r=>!r.l.sorting)
   const caption=({l,g})=>[kg(g),states[l.sorting||0],l.water?.length?fmt(sum(l.water,r=>r.used))+' l':'Yozuv yo‘q'][layer]
   view.innerHTML=`<div class="j-land">
    <div class="j-world">
     <svg viewBox="0 0 1000 625" preserveAspectRatio="none" aria-hidden="true"><path class="${picked===group[0]?.l.id||layer===1?'j-lit':''}" d="M182 29 Q169 24 170 38 L438 372 Q447 383 459 378 L636 314 Q650 310 638 297 L389 29Z"/></svg>
     ${group.map((r,i)=>`<button class="j-pin" aria-expanded="${picked===r.l.id}" style="--x:${pins[i][0]}%;--y:${pins[i][1]}%;--pin:${['#ffba58','#ffe998','#c9ed8e'][r.l.sorting||0]}" data-lot="${r.l.id}"><i></i><b>${r.l.id}</b><span>${esc(caption(r))}</span></button>`).join('')}
    </div>
    <div class="j-legend"><span>${icon('cube',15)} Shartli xarita · GPS emas</span><div>${modes.map((m,i)=>`<button aria-pressed="${i===layer}" data-layer="${i}">${m}</button>`).join('')}</div></div>
    <div class="j-dock" role="group" aria-label="Amallar">
     ${[['box','Ombor','inventoryView()'],['scan','BirIz Vision',"openTool('vision')"],['cal','AquaMind','fieldBook()'],['bag','Buyurtmalar',"go('orders')"],['history','Tarix',"go('history')"]].map(([k,n,act])=>`<button onclick="${act}" title="${n}" aria-label="${n}">${icon(k,20)}<span>${n}</span></button>`).join('')}
    </div>
    ${!group.length?`<div class="j-empty j-glass">Xaritada ko‘rsatish uchun qoldiqli partiya kerak.<button class="j-gold" onclick="lotForm()">Partiya qo‘shish ${icon('plus')}</button></div>`:''}
    ${pages>1?`<div class="j-pager j-glass"><button data-jump="-1" aria-label="Oldingi partiyalar">${icon('back',18)}</button>${offset*3+1}–${offset*3+group.length} / ${lots.length}<button data-jump="1" aria-label="Keyingi partiyalar">${icon('arrow',18)}</button></div>`:''}
    ${choice?info(choice):''}
    </div>
    <div class="j-panels">
     <div class="j-glass j-summary">
      <div class="j-line"><h1>Bog‘ xaritasi</h1><button aria-label="Partiya qo‘shish" onclick="lotForm()">${icon('plus')}</button></div>
      <div class="j-key">Ombordagi hosil</div><div class="j-number">${kg(weight)}</div>
      <div class="j-line"><span>Jo‘natmalar · 7 kun</span><b id="jTip">${kg(sum(week,r=>r.g))}</b></div>
      <div class="j-chart">${week.map(({t,g})=>`<button style="--amount:${g/peak}" data-hint="${date(t)} · ${kg(g)}" aria-label="${date(t)} · ${kg(g)}"><i></i><span>${new Date(t).getDate()}</span></button>`).join('')}</div>
     </div>
     <div class="j-glass j-tasks">
      <div class="j-line"><h2>Saralash</h2><b>${done} / ${lots.length}</b></div>
      <div class="j-track"><i style="width:${weight?sorted/weight*100:0}%"></i></div>
      <div class="j-line"><span>${started} ta jarayonda</span><span>${kg(sorted)} tayyor</span></div>
      ${next?`<button class="j-next" data-lot="${next.l.id}"><span>${next.l.id} · ${esc(next.l.name)}</span>${icon('arrow',18)}</button>`:lots.length?'<a class="j-next" href="#vitrina">Vitrinani ochish →</a>':''}
     </div>
     <div class="j-glass j-events">
      <div class="j-line"><h2>So‘nggi ishlar</h2><button aria-label="Faoliyat tarixi" onclick="go('history')">${icon('arrow',18)}</button></div>
      ${db.log.slice(0,3).map(r=>`<div class="j-event"><i></i><div><b>${esc(r.label)}</b><span>${esc(r.info)}</span></div><small>${new Date(r.ts).toTimeString().slice(0,5)}</small></div>`).join('')||'Yozuvlar hali yo‘q.'}
     </div>
    </div>
    <div class="j-glass j-mix">
     <div class="j-line"><h2>Navlar ulushi</h2>${icon('pie',19)}</div>
     <div class="j-donut"><div style="--pie:${wheel||'#514438'}"><b>${lots.length}<small>partiya</small></b></div>
      <div>${varieties.map(([name,g],i)=>`<div title="${esc(name)} · ${kg(g)}"><i style="background:${shades[i]}"></i><span>${esc(name)}</span><b>${fmt(Math.round(g/weight*100))}%</b></div>`).join('')||'Ombor bo‘sh'}</div>
     </div>
    </div>`
   const hint=$('jTip'),total=hint.textContent
   for(const b of view.querySelectorAll('[data-hint]')){
    b.onmouseenter=b.onfocus=b.onclick=()=>hint.textContent=b.dataset.hint
    b.onmouseleave=b.onblur=()=>hint.textContent=total
   }
   view.onclick=e=>{
    const b=e.target.closest('button')
    if(b?.hasAttribute('data-layer'))layer=+b.dataset.layer
    else if(b?.hasAttribute('data-jump')){offset=(offset+ +b.dataset.jump+pages)%pages;picked=''}
    else if(b?.dataset.lot){
     picked=picked===b.dataset.lot&&!b.classList.contains('j-next')?'':b.dataset.lot
     if(picked)offset=Math.floor(lots.findIndex(r=>r.l.id===picked)/3)
    }else if(b?.id==='jSort'&&choice){
     b.disabled=true
     const {l}=choice
     save(d=>sortBatch(d,l.id,l.sorting||0),l.sorting?'Saralash tugadi':'Saralash boshlandi').then(ok=>{
      if(!view.isConnected)return
      if(!ok)b.disabled=false
      if(ok||source!==db){renderField();$('jSort')?.focus({preventScroll:true})}
     })
     return
    }else if(!picked||e.target.closest('.j-info')&&!e.target.closest('#jClose'))return
    else picked=''
    renderField()
    if(picked&&b?.dataset.lot){
     if(b.classList.contains('j-next'))root.scrollTo(0,0)
     $('jClose')?.focus({preventScroll:true})
    }else if(b?.dataset.layer)view.querySelector('[data-layer="'+layer+'"]').focus({preventScroll:true})
   }
  }
  function info({l,g}){
   const water=l.water?.length?fmt(sum(l.water,r=>r.used))+' l':'Yozuv yo‘q'
   return `<div class="j-info j-glass" role="region" aria-label="Tanlangan partiya">
    <div class="j-line"><span>${l.id} · ${states[l.sorting||0]}</span><button id="jClose" aria-label="Yopish">${icon('x')}</button></div>
    <h2>${esc(l.name)}</h2><div class="j-key">${esc(l.origin||'Hudud kiritilmagan')} · ${date(l.date,true)}</div>
    <div class="j-line">Qoldiq<b>${kg(g)}</b></div><div class="j-line">1 kg narxi<b>${l.price?money(l.price):'Kiritilmagan'}</b></div>
    <div class="j-line">Suv sarfi<b>${water}</b></div>
    <div class="j-row"><button onclick="lotDetail('${l.id}')">Partiya</button><button onclick="fieldBook('${l.id}')">Suv yozish</button></div>
    ${l.sorting===2?`<a class="j-gold" href="#vitrina">Vitrinaga o‘tish ${icon('arrow')}</a>`:`<button id="jSort" class="j-gold">${l.sorting?'Saralashni tugatish':'Saralashni boshlash'} ${icon(l.sorting?'check':'arrow')}</button>`}
   </div>`
  }
  renderField()
  on(dlg,'close',()=>{if(source!==db)renderField()})
  listen(e=>{if(e.key==='Escape'&&picked){
   const id=picked;picked='';renderField()
   view.querySelector('.j-pin[data-lot="'+id+'"]')?.focus()
  }})
 }
 function showcase(){
  market.prepareCart()
  document.body.classList.add('showroom')
  const view=$('jView'),bag=$('jBag'),items=[...marketApples,['To‘rt nav','Gala, Golden, Granny Smith va Fuji navlaridan bir qutidan.']]
  const compact=matchMedia('(max-width:820px) and (min-height:551px), (max-width:820px) and (orientation:portrait), (max-aspect-ratio:4/5)')
  let index=-1,startX,timer
  view.innerHTML=`<div class="j-floor"></div>
   <div id="jCamera"><div id="jTiles">${items.map(([name],i)=>`<button class="j-tile" aria-label="${name}" style="--x:${i*25}%" data-item="${i}"><i></i><span>${name}<small></small></span></button>`).join('')}</div></div>
   <div class="j-intro"><div>${mode==='demo'?'Demo ombori':'Mening omborim'}</div><h1>Meva <em>vitrinasi</em></h1><p>Navni tanlang va qutisini savatga qo‘shing.</p></div>
   <div class="j-detail" hidden><button id="jReturn">${icon('back',18)} Vitrinaga qaytish</button>
    <div class="j-sale" aria-live="polite"></div>
    <div class="j-steer"><button aria-label="Oldingi nav">${icon('back')}</button><span></span><button aria-label="Keyingi nav">${icon('arrow')}</button></div>
   </div>`
  const camera=$('jCamera'),tiles=Array.from($('jTiles').children),detail=view.querySelector('.j-detail'),sale=detail.querySelector('.j-sale')

  function refresh(){
   const cart=market.contents()
   $('jCount').textContent=sum(cart,n=>n)
   tiles.forEach((b,i)=>{
    const q=shelfQuote(db,cart,i)
    b.querySelector('small').textContent=q.short?'Mavjud emas':money(q.price)
   })
   if(index<0)return
   const q=shelfQuote(db,cart,index)
   const add=$('jAdd')
   $('jPrice').textContent=q.short?'Hozir mavjud emas':money(q.price)
   add.disabled=q.short
   add.textContent=q.short?'Qoldiq yoki narxni tekshiring':index===4?'4 qutini savatga qo‘shish':'Savatga qo‘shish'
  }
  function position(){
   if(index<0){camera.style.transform='';return}
   const tile=tiles[index],w=view.clientWidth,h=view.clientHeight,phone=compact.matches
   const short=phone&&h<610
   const k=Math.min(w*(phone ? .52 : .39)/tile.offsetWidth,h*(phone ? (short ? .35 : .43) : .82)/tile.offsetHeight)
   const x=(phone ? .5 : .715)*w-($('jTiles').offsetLeft+tile.offsetLeft+tile.offsetWidth/2)*k
   const y=(phone ? (short ? .19 : .237) : .5)*h-(tile.offsetTop+tile.offsetHeight/2)*k
   camera.style.transform=`translate3d(${x}px,${y}px,0) scale(${k})`
  }
  function choose(i){
   market.closeBasket()
   const last=index
   index=i
   view.classList.toggle('j-zoom',index>=0)
   detail.hidden=index<0
   view.querySelector('.j-intro').setAttribute('aria-hidden',index>=0)
   $('jTiles').setAttribute('aria-hidden',index>=0)
   for(const t of tiles){
    const match=+t.dataset.item===index
    t.classList.toggle('chosen',match)
    t.inert=index>=0
   }
   position()
   if(index<0){tiles[last]?.focus({preventScroll:true});return}
   const [name,desc]=items[index]
   sale.innerHTML=`<div class="j-kicker">${mode==='demo'?'Demo ombori':'Mening omborim'} · ${index===4?'4 quti · 80 kg':'1 quti · 20 kg'}</div>
   <h1>${name}</h1><p>${desc}</p><strong id="jPrice"></strong><button class="j-gold" id="jAdd"></button>`
   detail.querySelector('.j-steer span').textContent=num(index)+' / 05'
   refresh()
   $('jAdd').onclick=add
   if(last<0)$('jReturn').focus({preventScroll:true})
  }
  function add(){
   if(index<0||!market.collect(index))return
   if(reduce.matches)return
   const tile=tiles[index],b=tile.getBoundingClientRect(),end=$('jCount').getBoundingClientRect()
   const fly=document.createElement('i')
   fly.className='j-fly';fly.style.cssText=tile.style.cssText
   const size=Math.min(b.width*.8,160),x=b.x+b.width/2-size/2,y=b.y+b.height*.6-size/2
   Object.assign(fly.style,{width:size+'px',height:size+'px',left:x+'px',top:y+'px'})
   view.append(fly)
   const dx=end.x+end.width/2-size/2-x,dy=end.y+end.height/2-size/2-y
   fly.animate([{transform:'scale(1)'},{transform:`translate(${dx*.53}px,${dy*.84}px) scale(.45)`,offset:.48},{transform:`translate(${dx}px,${dy}px) scale(.08)`}],{duration:750,easing:'ease-in-out'}).onfinish=()=>fly.remove()
   clearTimeout(timer)
   timer=setTimeout(()=>bag.animate([{transform:'scale(.95)'},{transform:'scale(1.09)'},{transform:'none'}],300),670)
  }
  const shift=diff=>choose(index<0?(diff>0?0:4):(index+diff+5)%5)
  tiles.forEach((t,i)=>t.onclick=()=>choose(i))
  $('jReturn').onclick=()=>choose(-1)
  detail.querySelector('.j-steer button').onclick=()=>shift(-1)
  detail.querySelector('.j-steer button:last-child').onclick=()=>shift(1)
  bag.onclick=()=>{
   if($('basket').hidden){market.basket();$('basket').querySelector('button').focus({preventScroll:true})}
   else market.closeBasket()
  }
  on(root,'pointerdown',e=>{if(!bag.contains(e.target))market.closeBasket()})
  on($('market'),'cartchange',refresh)
  on(dlg,'close',refresh)
  on(window,'resize',position)
  on(view,'touchstart',e=>{startX=e.touches[0].clientX},{passive:true})
  on(view,'touchend',e=>{
   const diff=e.changedTouches[0].clientX-startX
   if(index>=0&&Math.abs(diff)>55)shift(diff<0?1:-1)
  })
  listen(e=>{
   if(!$('basket').hidden){
    if(e.key==='Escape'){market.closeBasket();bag.focus()}
    return
   }
   if(e.key==='Escape'&&index>=0)choose(-1)
   if(e.key==='ArrowRight'||e.key==='ArrowLeft')shift(e.key==='ArrowRight'?1:-1)
  })
  refresh()
  return ()=>clearTimeout(timer)
 }
 function story(){
  const steps=[
   ['01 · Parkent','Bog‘dan chiqqan <em>Gala.</em>','A17 partiyasida 620 kg olma bor. Xaridor 500 kg so‘radi. Talabi bitta — har bir olmaning diametri kamida 70 mm bo‘lsin.','Xaritani ochish','#bog'],
   ['02 · Saralash','Yigirmatadan <em>o‘n yettita.</em>','O‘lchangan 20 ta olmadan 17 tasi talabga mos keldi. Bu faqat namuna. Jo‘natiladigan 500 kg olmani alohida saralash kerak.','Suratdan sanash','#sanash'],
   ['03 · Narx taklifi','Bir quti <em>160 ming.</em>','Gala olmasining kilosi 8 000 so‘m. 20 kg dan 25 quti jami 4 000 000 so‘m bo‘ladi. Taklif saqlansa ham omborda 620 kg qoladi.','Vitrinaga o‘tish','#vitrina'],
   ['04 · Jo‘natish','Yo‘lga chiqqan <em>25 quti.</em>','500 kg olma saralanib, xaridorga jo‘natildi. Sotuvchi jo‘natishni tasdiqlagach, A17 partiyasida 120 kg qoldi.','Buyurtmalarni ochish','#ish/orders'],
   ['05 · Hisob-kitob','Qarz <em>920 ming.</em>','Xaridor 10 kg olmani qaytardi. Hisobdan 80 000 so‘m ayirildi. 3 million so‘m to‘langach, 920 000 so‘m qarz qoldi. Qaytim tekshiruvgacha alohida turadi.','SavdoPilotni ochish','#bosh']
  ]
  const view=$('jView')
  view.innerHTML=`<div id="jScroll">${steps.slice(0,3).map((s,i)=>panel(s,i)).join('')}</div>
   <div id="jEnd">${steps.slice(3).map((s,i)=>panel(s,i+3)).join('')}</div>
   <canvas id="jCrate" aria-hidden="true"></canvas>
   <div class="j-chapters">${steps.map(([s],i)=>`<button data-chapter="${i}" aria-label="${s}"></button>`).join('')}</div>
   <div class="j-controls"><button aria-label="Oldingi bosqich">${icon('back')}</button><span></span><button aria-label="Keyingi bosqich">${icon('arrow')}</button></div>`
  function panel([tag,title,copy,cta,url],i){
   return `<div class="j-panel chapter${i}"><div><div class="j-kicker">Misol · ${tag}</div><h1>${title}</h1><p>${copy}</p><a href="${url}">${cta} ${icon('arrow',18)}</a></div></div>`
  }
  const scroll=$('jScroll'),panels=Array.from(view.querySelectorAll('.j-panel')),dots=Array.from(view.querySelectorAll('[data-chapter]'))
  const painter=crateScene($('jCrate')),prev=view.querySelector('.j-controls button'),next=view.querySelector('.j-controls button:last-child')
  let at=-1,touchY,beganAtEnd,blocked=0,rest=0,lastWheel=0,wheelSum=0
  const end=()=>scroll.scrollTop>=scroll.scrollHeight-scroll.clientHeight-2
  function show(i){
   if(at===i)return
   at=i
   root.dataset.chapter=i
   dots.forEach((d,k)=>{
    d.setAttribute('aria-pressed',i===k)
    panels[k].inert=i!==k
   })
   prev.disabled=!i
   const repeat=i===4
   next.setAttribute('aria-label',repeat?'Qayta ko‘rish':'Keyingi bosqich')
   next.innerHTML=icon(repeat?'history':'arrow')
   view.querySelector('.j-controls span').textContent=num(i)+' / 05'
   painter.to(i,reduce.matches)
  }
  function jump(i){
   const target=Math.max(0,Math.min(4,i))
   if(target>=3||at>=3||reduce.matches){
    show(target)
    scroll.scrollTop=Math.min(target,2)*scroll.clientHeight
   }else scroll.scrollTo({top:target*scroll.clientHeight,behavior:'smooth'})
   blocked=performance.now()+(reduce.matches?180:1050)
   wheelSum=0
  }
  on(scroll,'scroll',()=>{
   if(at<3)show(Math.max(0,Math.min(2,Math.round(scroll.scrollTop/scroll.clientHeight))))
  },{passive:true})
  on(view,'wheel',e=>{
   if(e.ctrlKey||Math.abs(e.deltaX)>Math.abs(e.deltaY)||!e.deltaY)return
   const now=performance.now(),gap=now-lastWheel
   lastWheel=now
   const copy=e.target.closest('.j-panel>div')
   if(copy&&(e.deltaY>0?copy.scrollHeight>copy.clientHeight+copy.scrollTop+1:copy.scrollTop>0))return
   if(at<3&&(!end()||e.deltaY<0)){
    if(end()||e.deltaY>0)rest=now+150
    wheelSum=0;return
   }
   e.preventDefault()
   if(now<blocked||now<rest){rest=now+120;return}
   if(gap>220||Math.sign(wheelSum)!==Math.sign(e.deltaY))wheelSum=0
   wheelSum+=e.deltaY*(e.deltaMode?24:1)
   if(Math.abs(wheelSum)>28)jump(at+Math.sign(wheelSum))
  },{passive:false})
  on(view,'touchstart',e=>{touchY=e.touches[0].clientY;beganAtEnd=at>=3||end()},{passive:true})
  on(view,'touchend',e=>{
   const dy=touchY-e.changedTouches[0].clientY
   if(beganAtEnd&&Math.abs(dy)>45&&(at>=3||dy>0))jump(at+Math.sign(dy))
  })
  listen(e=>{
   if(e.key===' '&&e.target.closest('button,a'))return
   const dir=({ArrowLeft:-1,ArrowUp:-1,PageUp:-1,ArrowRight:1,ArrowDown:1,PageDown:1,' ':1,Home:-4,End:4})[e.key]
   if(dir){e.preventDefault();if(!e.repeat)jump(at+dir)}
  })
  dots.forEach((d,i)=>d.onclick=()=>jump(i))
  prev.onclick=()=>jump(at-1);next.onclick=()=>jump(at===4?0:at+1)
  on(window,'resize',()=>{scroll.scrollTop=Math.min(2,at)*scroll.clientHeight;painter.fit()})
  show(0)
  return ()=>{painter.stop();delete root.dataset.chapter}
 }
 return {open,leave}
})()
