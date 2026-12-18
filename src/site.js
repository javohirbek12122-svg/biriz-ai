'use strict';
Object.assign(paths,{
 cube:'M12 2 3 7v10l9 5 9-5V7L12 2Zm0 20V12m9-5-9 5-9-5m4.5-2.5 9 5',
 mic:'M9 5a3 3 0 0 1 6 0v7a3 3 0 0 1-6 0zM5 11v1a7 7 0 0 0 14 0v-1m-7 8v3m-4 0h8',
 send:'M12 20V4m-7 7 7-7 7 7',
 back:'M21 12H4m7-7-7 7 7 7',
 clip:'M20 11 11 20a5.5 5.5 0 0 1-7.8-7.8L13 2.4a3.8 3.8 0 0 1 5.4 5.4l-9.1 9.1a2.1 2.1 0 0 1-3-3L15 5.2',
 arrow:'M3 12h17m-7-7 7 7-7 7',
 spark:'M10 3c.8 6.2 2.3 8 8 9-5.7 1-7.2 2.8-8 9-1-6.2-2.5-8-8-9 5.5-1 7-2.8 8-9ZM19 2v6m-3-3h6',
 play:'M6 4.7v14.6c0 .8.9 1.3 1.6.9l12-7.3c.7-.4.7-1.4 0-1.8l-12-7.3C6.9 3.4 6 3.9 6 4.7Z',
 scan:'M3 8V5a2 2 0 0 1 2-2h3m8 0h3a2 2 0 0 1 2 2v3m0 8v3a2 2 0 0 1-2 2h-3m-8 0H5a2 2 0 0 1-2-2v-3m0-4h18M9 8.5h6m-6 7h6'
})
const toolsList=[
 ['vision','BirIz Vision','Suratdan olmalarni sanang va natijani partiyaga biriktiring.','assets/vision.webp','#e6f6e8'],
 ['chat','SavdoPilot','Xaridor xabaridan nav, vazn va o‘lchamni ajrating.','assets/chat.webp','#e9f2ff'],
 ['crate','BirIz Ombor','Har bir partiya, namuna va qoldiqni birga kuzating.','assets/crate.webp','#fff3da'],
 ['calc','Narxchi','Qadoq va yo‘l xarajatini qo‘shib, sotuv narxini hisoblang.','assets/calc.webp','#f0ecff'],
 ['tender','TenderMind','Tender talablarini mavjud hosil bilan solishtiring.','assets/tender.webp','#e9f6f3'],
 ['water','AquaMind','Sug‘orish rejasi va amaldagi suv sarfini taqqoslang.','assets/water.webp','#e6f5ff'],
 ['truck','PulOqim','Jo‘natmalar, qarzlar va qaytimlarni tekshiring.','assets/truck.webp','#ffeddf'],
 ['studio','BirIz Studio','Taklifingizdan xaridorga yuborish uchun rasm yarating.','assets/studio.webp','#f8e9f1'],
 ['mentor','MentorMind','Savdo va saralashni amaliy mashqlarda o‘rganing.','assets/mentor.webp','#f0f7dd']
]
const actors=[
 ['water','Bog‘bonlar','Qaysi bog‘dan qancha hosil kelganini va suv sarfini yozib boring.','Suv sarfini hisoblash','cal'],
 ['vision','Saralovchilar','Olmalarni sanang va tekshirilgan suratni partiya bilan saqlang.','Suratni tekshirish','scan'],
 ['chat','Ulgurji sotuvchilar','So‘ralgan hajmni bir nechta partiyadan to‘plang va taklif tayyorlang.','Taklif tuzish','bag']
]
const toolImage=k=>`<img src="${toolsList.find(t=>t[0]===k)[3]}" width="100" height="100" alt="">`
function initSite(){
 document.querySelectorAll('.wordmark').forEach(n=>n.innerHTML=(n.closest('footer')?logo.replaceAll(/#[0-9a-f]{6}/gi,'#c0fa79'):logo)+'BirIz<span>AI</span>')
 document.querySelectorAll('[data-icon]').forEach(n=>n.innerHTML=icon(n.dataset.icon,({grid:17,down:16,spark:17,scan:24,play:20})[n.dataset.icon]||22))
 $('products').innerHTML=[0,3,2,7,1,4,5,6,8].map(i=>toolsList[i]).map(([k,name,desc,,tone])=>`<button class="product-link" style="--tone:${tone}" onclick="openTool('${k}')">${toolImage(k)}<i>${icon('arrow',20)}</i><b>${name}</b><span>${desc}</span></button>`).join('')
 $('toolsMenu').innerHTML=toolsList.map(([k,name])=>`<button onclick="openTool('${k}')">${toolImage(k)}${name}</button>`).join('')+'<a href="#ekotizim">Barcha modullar '+icon('next',16)+'</a>'
 $('personas').innerHTML=actors.map(([k,title,desc,action,i])=>`<button onclick="openTool('${k}')">${icon(i,32)}<b>${title}</b><p>${desc}</p><span class="text-action">${action} ${icon('arrow')}</span></button>`).join('')
 window.addEventListener('hashchange',route)
 document.addEventListener('click',e=>{
  if(!e.target.closest('.drop-holder'))toggleTools(false)
  if(!e.target.closest('.site-nav,#hamburger')||e.target.closest('.site-nav a'))mobileNav(false)
 })
 window.addEventListener('keydown',e=>{if(e.key==='Escape')mobileNav(false)})
}
function mobileNav(show=!$('siteNav').classList.contains('show')){
 $('siteNav').classList.toggle('show',show)
 $('hamburger').setAttribute('aria-expanded',show)
 if(!show)toggleTools(false)
}
function toggleTools(show=$('toolsMenu').hidden){
 $('toolsMenu').hidden=!show
 $('selector').setAttribute('aria-expanded',show)
}
function openTool(k){
 mobileNav(false)
 if(!db)return ready.then(()=>openTool(k))
 const actions={vision:()=>go('vision','',true,true),chat:()=>desk.askHere(),crate:()=>inventoryView(),calc:()=>pilot('',false,'calc'),tender:()=>pilot('',false,'tender'),truck:balances,water:()=>fieldBook(),studio:()=>studio(),mentor:()=>mentor()}
 actions[k]()
}
function route(){
 if(publicSalesRoute())return publicPage()
 if(!db&&document.body.classList.contains('buyer'))return location.reload()
 if(!db)return
 const hash=location.hash.slice(1)
 desk.leave();journey.leave();leaveBuyer()
 const wantMarket=hash==='sayr'||/^sayr\/[2-6]$/.test(hash)
 if(!wantMarket)market.leave()
 if(hash==='sanash')return go('vision','',false,true)
 if(hash.startsWith('ish/')&&Object.hasOwn(pages,hash.slice(4)))return go(hash.slice(4),'',false)
 if(page==='vision')clearVision()
 dlg.close();menu(false);mobileNav(false)
 document.body.classList.remove('focus-mode')
 document.body.classList.add('front')
 page='home'
 if(hash.startsWith('taklif/'))return buyerView(hash.slice(7))
 if(wantMarket)return market.start(hash.includes('/')?Number(hash.split('/')[1]):undefined)
 if(['bog','vitrina','hikoya'].includes(hash))return journey.open(hash)
 desk.show(hash);updateLanding()
 if(hash==='natija')return
 if(hash==='ekotizim')desk.expand(true)
 if(['bosh','pilot','jarayonlar','manzillar','ekotizim','jarayon','savollar','sohalar'].includes(hash))$(hash).scrollIntoView()
 else window.scrollTo(0,0)
}
function toSite(id='bosh'){
 if(location.hash==='#'+id)route()
 else location.hash=id
}
function modeLine(){
 return `<div class="mode-line">${icon('store',16)} ${mode==='demo'?'Demo ombori':'Mening omborim'} · ${locationName()}<button class="link" onclick="workspace()">Almashtirish</button></div>`
}
function tour(i){
 const steps=[
  ['chat','Xaridor so‘rovini oling','“500 kg Gala olmasi kerak, diametri kamida 70 mm.”','SavdoPilot nav, miqdor va o‘lchamni topadi. Har birini tekshirib, o‘zgartirishingiz mumkin.'],
  ['vision','Namunani solishtiring','A17 · 20 ta olmadan 17 tasi mos','O‘lchangan olmalar orasida 3 tasi 70 mm dan kichik. Jo‘natishdan oldin mevalarni saralash kerak.'],
  ['calc','Taklifni hisoblang','500 kg × 8 000 so‘m = 4 000 000 so‘m','Taklifni saqlasangiz, omborda 620 kg qoladi. Faqat jo‘natishni tasdiqlaganingizdan keyin qoldiq 120 kg bo‘ladi.'],
  ['truck','Qaytim va to‘lovni tekshiring','Qolgan qarz · 920 000 so‘m','10 kg qaytim hisobdan 80 000 so‘mni ayiradi. 3 000 000 so‘m to‘lovdan keyin 920 000 so‘m qoladi.']
 ]
 const [k,title,fact,note]=steps[i]
 popup('Namuna · '+(i+1)+' / '+steps.length,`<div class="walk">${toolImage(k)}<h2>${title}</h2><p>${fact}</p></div><p>${note}</p><div class="actions foot">${button(i?'Oldingi':'Yopish',i?'tour('+(i-1)+')':'dlg.close()','','outline')}${button(i===3?'O‘zim sinayman':'Keyingi',i===3?`pilot('500 kg Gala olmasi kerak, diametri kamida 70 mm.',true,'chat',mode==='demo'?'A17':'')`:'tour('+(i+1)+')','arrow','primary')}</div>`)
}
initSite()
