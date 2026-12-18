'use strict';
// Amounts are in whole so‘m, weight in grams. Derive every balance from actions.
const stamp=()=>Date.now(), sum=(a,fn)=>a.reduce((s,x)=>s+fn(x),0), fmt=x=>Number(x).toLocaleString('en-US',{maximumFractionDigits:3}).replace(/,/g,' ').replace('.',','),kg=g=>fmt(g/1000)+' kg',money=n=>fmt(n)+' so‘m', grams=v=>Math.round(Number(v)*1000)
const months=['yanvar','fevral','mart','aprel','may','iyun','iyul','avgust','sentabr','oktabr','noyabr','dekabr']
const weekdays=['Yakshanba','Dushanba','Seshanba','Chorshanba','Payshanba','Juma','Shanba']
function day(ts=stamp()){const d=new Date(ts);return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')}
function ago(n,h=9){let d=new Date();d.setDate(d.getDate()-n);d.setHours(h,0,0,0);return +d}
function date(t,full=false){let d=new Date(typeof t==='string'?t+'T12:00:00':t);return d.getDate()+'-'+months[d.getMonth()]+(full?' '+d.getFullYear():'')}
function time(t){return date(t,true)+' · '+new Date(t).toTimeString().slice(0,5)}
const esc=v=>String(v??'').replace(/[&<>"']/g,s=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[s]))
function blank(){return {version:1,company:'',lots:[],orders:[],log:[]}}
function record(db,label,info,ts=stamp()){db.log.unshift({label,info,ts})}
function lotBy(db,id){return db.lots.find(l=>l.id===id)}
function getLot(id){return lotBy(db,id)}
function getOrder(id){return db.orders.find(o=>o.id===id)}
function available(db,l){return l.weight-sum(db.orders,o=>o.sent&&o.lot===l.id?o.qty:0)}
function cost(g,p){return Math.floor(g/1000)*p+Math.round((g%1000)*p/1000)}
function stats(o){
 let returned=sum(o.events,e=>e.kind==='back'?e.value:0),paid=sum(o.events,e=>e.kind==='pay'?e.value:e.kind==='refund'?-e.value:0)
 let invoice=cost(o.qty-returned,o.price)
 return {returned,paid,invoice,due:invoice-paid}
}
function status(o){
 if(o.cancel)return 'Bekor qilingan'
 if(!o.sent)return 'Taklif'
 let a=stats(o)
 return a.due<0?'Pul qaytarish':!a.due?a.returned===o.qty?'Qaytarilgan':'To‘langan':a.paid?'Qisman':'Kutilmoqda'
}
function inventory(d){
 let groups=new Map()
 for(let l of d.lots){let n=available(d,l);if(n)groups.set(l.name,(groups.get(l.name)||0)+n)}
 return [...groups].sort((a,b)=>b[1]-a[1])
}
function summary(d){
 const sales=d.orders.filter(o=>o.sent).map(stats)
 return {weight:sum(d.lots,l=>available(d,l)),orders:d.orders.filter(o=>!o.cancel).length,net:sum(sales,x=>x.invoice),paid:sum(sales,x=>x.paid),due:sum(sales,x=>Math.max(0,x.due)),credit:sum(sales,x=>Math.max(0,-x.due)),returned:sum(sales,x=>x.returned)}
}
function requireOk(v,msg='Ma’lumotni tekshiring.'){if(!v)throw Error(msg)}
function check(d){
 let num=(x,lo=1,hi=1e9)=>Number.isSafeInteger(x)&&x>=lo&&x<=hi
 let str=(s,n=2000)=>typeof s==='string'&&s.length<=n, key=id=>str(id,20)&&/^[a-zA-Z0-9_-]+$/.test(id), ts=t=>num(t,1,9e12)
 requireOk(d.version===1&&str(d.company,80)&&[d.orders,d.lots,d.log].every(Array.isArray))
 for(let arr of [d.lots,d.orders])requireOk(new Set(arr.map(e=>e.id)).size===arr.length,'Bu raqam avval kiritilgan.')
 for(let l of d.lots){
  requireOk(key(l.id)&&str(l.name,60)&&l.name.trim()&&str(l.origin,100)&&str(l.note)&&ts(l.ts)&&num(l.weight)&&num(l.price,0,1e8)&&/^\d{4}-\d{2}-\d{2}$/.test(l.date)&&day(l.date+'T12:00')===l.date)
  requireOk(Array.isArray(l.sample)&&l.sample.length<=500&&l.sample.every(x=>Number.isFinite(x)&&x>0&&x<=500),'Namuna uchun 1 dan 500 tagacha musbat diametr kiriting (500 mm gacha).')
  requireOk(!l.photo||typeof l.photo==='string'&&/^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/.test(l.photo))
  if(l.sorting!==undefined)requireOk([1,2].includes(l.sorting),'Saralash holatini tekshiring.')
  if(l.water!==undefined){
   requireOk(Array.isArray(l.water)&&l.water.every(r=>num(r.plan)&&num(r.used,0)&&ts(r.ts)&&str(r.note)),'Suv sarfi yozuvini tekshiring.')
  }
  if(l.scans!==undefined){
   requireOk(Array.isArray(l.scans))
   for(const row of l.scans){
    requireOk(ts(row.ts)&&num(row.automatic,0,200)&&typeof row.example==='boolean')
    requireOk(typeof row.photo==='string'&&/^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/.test(row.photo))
    requireOk(Array.isArray(row.points)&&row.points.length<=200&&row.points.every(p=>Number.isFinite(p.x)&&Number.isFinite(p.y)&&p.x>=0&&p.x<=800&&p.y>=0&&p.y<=800))
   }
  }
  requireOk(available(d,l)>=0,'Omborda yetarli mahsulot yo‘q.')
 }
 for(let o of d.orders){
  if(o.offer!==undefined)requireOk(str(o.offer,13)&&/^BZ-\d{1,10}$/.test(o.offer))
  let l=lotBy(d,o.lot)
  requireOk(key(o.id)&&l&&num(o.qty)&&num(o.price,1,1e8)&&num(o.mm,1,500)&&ts(o.ts)&&str(o.buyer,100)&&o.buyer.trim()&&str(o.note)&&Array.isArray(o.events))
  requireOk(o.sent===0||ts(o.sent)&&!o.cancel)
  if(o.snapshot){
   const h=o.snapshot
   requireOk(str(h.name,60)&&str(h.date,10)&&day(h.date+'T12:00')===h.date&&Array.isArray(h.sample)&&h.sample.length<=500&&h.sample.every(x=>Number.isFinite(x)&&x>0&&x<=500))
   requireOk(!h.photo||typeof h.photo==='string'&&/^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/.test(h.photo))
  }
  requireOk(!o.events.length||o.sent)
  requireOk(typeof o.cancel==='boolean'&&/^BZ-\d{1,10}$/.test(o.id))
  requireOk(cost(o.qty,o.price)>0,'Jami kamida 1 so‘m bo‘lishi kerak.')
  let paid=0,returned=0
  for(let e of o.events){
   requireOk(ts(e.ts)&&['pay','refund','back'].includes(e.kind)&&num(e.value,1,1e14)&&str(e.note))
   let remaining=cost(o.qty-returned,o.price)-paid
   if(e.kind==='back'){returned+=e.value;requireOk(returned<=o.qty&&e.note.trim())}
   if(e.kind==='pay'){requireOk(e.value<=remaining,'To‘lov qarzdan oshib ketdi.');paid+=e.value}
   if(e.kind==='refund'){requireOk(e.value<=-remaining,'Qaytariladigan pul miqdorini tekshiring.');paid-=e.value}
  }
  const a=stats(o)
  requireOk(a.returned<=o.qty&&a.paid>=0&&a.paid<=cost(o.qty,o.price))
 }
 for(let e of d.log)requireOk(ts(e.ts)&&str(e.info,4000)&&str(e.label,200))
 requireOk(Object.values(summary(d)).every(Number.isSafeInteger))
}
function seed(){
 let d=blank();d.company='Bog‘iston Savdo'
 for(let [id,name,w,price,origin] of [['A17','Gala',620,8000,'Parkent'],['A16','Golden',1040,7500,'Qibray'],['A15','Granny Smith',740,9000,'Bo‘stonliq'],['A14','Fuji',480,9500,'Zangiota'],['A13','Gala',820,8000,'Parkent']]){
  let ts=ago(id==='A17'?1:32)
  d.lots.push({id,name,weight:w*1000,price,origin,ts,date:day(ts),sample:[72,71,76,68,73,72,75,71,74,67,72,76,74,73,70,69,75,70,72,74],note:'',photo:''})
  record(d,'Partiya kiritildi',id+' · '+name,ts)
 }
 const clients=['Baraka Market','Meva House','Saxovat Savdo','Yashil Bozor','Zamin Market','Oqtepa Savdo','Anor Market','Havas Fruit']
 let list=[[26,320],[23,450],[20,200],[17,500],[14,190],[12,280],[10,210],[9,460],[8,250],[7,350],[6,220],[5,400],[4,300],[3,620],[2,460],[1,500],[0,720]]
 list.forEach(([days,w],i)=>{
  let ts=days?ago(days,11):stamp()-600000
  let l=d.lots[[2,4,3,1][i%4]],id='BZ-'+(1001+i)
  l.weight+=w*1000
  let o={id,ts,buyer:clients[i%8],lot:l.id,qty:w*1000,price:l.price,mm:65,note:'',sent:ts,cancel:false,events:[]}
  const paid=days===0?2500000:days===2?0:days===5?1500000:stats(o).invoice
  d.orders.unshift(o);record(d,'Jo‘natildi',id+' · '+o.buyer+' · '+kg(o.qty),ts)
  if(paid){o.events.push({kind:'pay',value:paid,ts:ts+30000,note:''});record(d,'To‘lov olindi',id+' · '+money(paid),ts+30000)}
 })
 d.orders.unshift({id:'BZ-1018',ts:stamp()-120000,buyer:'Chinor Market',lot:'A17',qty:500000,price:8000,mm:70,sent:0,cancel:false,note:'500 kg Gala olmasi, diametri kamida 70 mm.',events:[]})
 record(d,'Taklif tayyorlandi','BZ-1018 · Chinor Market · A17',stamp()-120000)
 d.log.sort((a,b)=>b.ts-a.ts);return d
}
function parseRequest(text,lots){
 const field=re=>{
  let a=[...text.matchAll(re)]
  if(a.length!==1||/(?:\d[.,]?|[-–])\s*$/.test(text.slice(0,a[0].index)))return ''
  return Number(a[0][1].replace(/\s/g,'').replace(',','.'))
 }
 const names=[...new Set(lots.map(l=>l.name))].filter(x=>text.toLowerCase().includes(x.toLowerCase()))
 return {name:names.length===1?names[0]:'',qty:field(/(?<![\d.,])(\d{1,3}(?:[ \u00a0]\d{3})+|\d+(?:[.,]\d{1,3})?)\s*(?:kg|кг|kilo)/gi),mm:field(/(\d+)\s*(?:mm|мм)/gi)}
}
