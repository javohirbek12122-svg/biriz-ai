'use strict';
// Character trigrams and cosine nearest neighbours. Trained locally on short examples only.
const examples={
 quote:['narxi qancha','sotib olaman','olma kerak','sotish uchun taklif','xaridorga taklif ber','narxini hisobla','buyurtma','нужно купить яблоки','сколько стоит','цена за кг'],
 tender:['tender','tender uchun taklif','tender sharti','tenderga mos keladimi','tanlov talabi','xarid talablari','тендер','условия конкурса'],
 crate:['ombor qoldig‘i','omborda qancha olma bor','qaysi navlar bor','necha kg qoldi','partiyalarni ko‘rsat','остаток на складе','запасы'],
 calc:['qadoqlash xarajati','ustamani hisobla','yetkazib berish xarajati','quti narxi','tannarx','упаковка','доставка'],
 water:['suv hisobini ber','bog‘imga suv kerak','suv sarfi','sug‘orish reja','qancha suv ketdi','полив','расход воды'],
 truck:['mijozlar qarzi','kim qarzdor','qarz qancha','to‘lovlar','pul qaytarish','qaytim','qarzdorlik','kimdan pul olishim kerak','долги','возврат','оплаты'],
 studio:['reklama rasmi','taklif rasmini tayyorla','rasmli e’lon','rasm yarat','карточка товара'],
 vision:['olmalarni sana','suratdan sanash','rasmdagi olma soni','nechta olma','kamera','посчитать яблоки','фото'],
 mentor:['sotishni o‘rgat','mashq qilish','test ishlash','xodimni o‘qitish','обучение']
}
const normal=s=>s.toLowerCase().normalize('NFC').replace(/['’‘`ʻʼ]/g,'').replace(/[^\p{L}\d]+/gu,' ').trim()
function features(s){
 const counts=new Map()
 for(const word of normal(s).split(' ')){
  const w=' '+word+' '
  for(let i=0;i+3<=w.length;i++){
   const tri=w.slice(i,i+3)
   counts.set(tri,(counts.get(tri)||0)+1)
  }
 }
 return counts
}
function learnIntents(data){
 const corpus=Object.entries(data).flatMap(([intent,list])=>list.map(t=>({intent,x:features(t)})))
 const df=new Map()
 for(const doc of corpus)for(const key of doc.x.keys())df.set(key,(df.get(key)||0)+1)
 function vector(map){
  let norm=0
  for(const [key,count] of map){
   const w=(1+Math.log(count))*(1+Math.log((corpus.length+1)/(1+(df.get(key)||0))))
   norm+=w*w;map.set(key,w)
  }
  for(const [key,w] of map)map.set(key,w/Math.sqrt(norm))
  return map
 }
 corpus.forEach(d=>vector(d.x))
 return text=>{
  const v=vector(features(text))
  let best=.27,label=''
  for(const {intent,x} of corpus){
   let score=0
   for(const [k,w] of x)score+=(v.get(k)||0)*w
   if(score>best){best=score;label=intent}
  }
  return label
 }
}
const predictIntent=learnIntents(examples)
function readLead(text,lots){
 const converted=text.toLowerCase().replace(/(?<![\d.,])(\d{1,3}(?:[ \u00a0]\d{3})+|\d+(?:[.,]\d{1,3})?)\s*(?:тонн[аы]?|tonna|ton|[tт])(?!\p{L})/gu,(_,v)=>Math.round(Number(v.replace(/\s/g,'').replace(',','.'))*1000)+' kg')
 const {qty,mm}=parseRequest(converted,[])
 const normalized=' '+normal(text)+' '
 const aliases={gala:['гала'],golden:['голден'],fuji:['фуджи'], 'granny smith':['гренни смит','гранни смит']}
 const names=[...new Set(lots.map(l=>l.name))].filter(n=>{
  const s=normal(n)
  return [s,...(aliases[s]||[])].some(k=>k&&normalized.includes(' '+k+' '))
 })
 // Explicit industry terms can otherwise be diluted by numbers or a long tender brief.
 const topic=normal(text).split(' ')
 const intent=topic.some(w=>/^(tender|тендер)/.test(w))?'tender':
  topic.some(w=>/^(sugor|suv$|полив)/.test(w))?'water':
  topic.some(w=>/^(qarz|долг|qaytim|tolov|возврат|оплат)/.test(w))?'truck':
  topic.some(w=>/^(qadoq|ustama|доставк|упаковк)/.test(w))?'calc':predictIntent(text)
 return {name:names.length===1?names[0]:'',qty,mm,intent:['tender','calc','truck','water'].includes(intent)?intent:qty||mm?'quote':intent|| (names.length?'quote':'')}
}
// Sample results order the lots for manual review. Count ratios are not weights.
function allocate(d,params){
 const {name,qty,mm,box=0,packing=0,delivery=0,markup=0,ceiling=0,first='',priority='fit',reserve=0}=params
 requireOk(name&&Number.isSafeInteger(qty)&&qty>0&&qty<=1e9&&Number.isInteger(mm)&&mm>0&&mm<=500,'Nav, vazn va diametrni tekshiring.')
 requireOk([box,packing,delivery,markup,ceiling].every(x=>Number.isSafeInteger(x)&&x>=0&&x<=1e9)&&markup<=1000&&(!packing||box),'Xarajat va quti sig‘imini tekshiring.')
 requireOk(Number.isInteger(reserve)&&reserve>=0&&reserve<=99,'Zaxira 0 dan 99 foizgacha bo‘lishi kerak.')
 const rank=(a,b)=>b.rank-a.rank
 const priceOrder=(a,b)=>a.l.price-b.l.price
 const byDate=(a,b)=>a.l.ts-b.l.ts
 const prefer=priority==='cost'?priceOrder:priority==='age'?byDate:rank
 const ranked=d.lots.filter(l=>l.name===name&&available(d,l)>0).map(l=>{
  const ok=l.sample.filter(v=>v>=mm).length,n=l.sample.length
  return {l,n,ok,rank:n?ok/n:-1,stock:available(d,l)}
 }).sort((a,b)=>Number(b.l.id===first)-Number(a.l.id===first)||prefer(a,b)||rank(a,b)||priceOrder(a,b)||byDate(a,b)||a.l.id.localeCompare(b.l.id))
 let need=qty,rows=[],base=0
 for(const row of ranked){
  if(!need)break
  if(row.n&&!row.ok)continue
  // Only use the operator's explicit buffer, never infer a weight from fruit counts.
  const g=Math.min(need,Math.floor(row.stock*(100-reserve)/100))
  if(!g)continue
  rows.push({...row,g})
  base+=cost(g,row.l.price)
  need-=g
 }
 if(need)return {rows,need,ranked}
 const boxes=box?Math.ceil(qty/box):0,extra=boxes*packing+delivery
 requireOk(Number.isSafeInteger(extra)&&Number.isSafeInteger(base+extra),'Xarajat juda katta.')
 const target=(BigInt(base+extra)*BigInt(100+markup)+99n)/100n
 const price=Number((target*1000n+BigInt(qty)-1n)/BigInt(qty))
 requireOk(Number.isSafeInteger(price)&&price>0&&price<=1e8,'Narx yoki qo‘shimcha xarajatni tekshiring.')
 const total=sum(rows,r=>cost(r.g,price))
 requireOk(rows.every(r=>cost(r.g,price)>0),'Partiya summasi 1 so‘mdan kichik. Miqdorni tekshiring.')
 return {rows,need,ranked,boxes,extra,base,price,total,over:!!ceiling&&price>ceiling}
}
function makeDrafts(d,params,buyer,note){
 const p=allocate(d,params)
 requireOk(!p.need&&!p.over&&buyer.trim()&&buyer.length<=100,'Miqdor, narx chegarasi va xaridorni tekshiring.')
 let next=d.orders.reduce((n,o)=>Math.max(n,Number(o.id.slice(3))+1),1001)
 const group='BZ-'+next,ts=stamp()
 const orders=p.rows.map(({l,g})=>({
  id:'BZ-'+next++,...(p.rows.length>1?{offer:group}:{}),lot:l.id,buyer:buyer.trim(),qty:g,mm:params.mm,price:p.price,ts,
  note:(p.rows.length>1?'Guruh '+group+' · '+kg(params.qty)+'\n':'')+note.trim(),sent:0,cancel:false,events:[]
 }))
 d.orders.unshift(...orders)
 record(d,'SavdoPilot · taklif',group+' · '+buyer.trim()+' · '+kg(params.qty)+' · '+money(p.total)+' · '+orders.length+' partiya')
 return orders
}

function proposalParts(d,o){
 if(!o.offer||o.sent||o.cancel)return [o]
 return d.orders.filter(t=>t.offer===o.offer&&!t.cancel&&!t.sent&&t.buyer===o.buyer&&t.price===o.price&&t.mm===o.mm&&lotBy(d,t.lot).name===lotBy(d,o.lot).name)
}
