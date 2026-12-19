'use strict'
// Evidence stays in the current tab. Counts describe a single image, never stock.
const fruitColors={red:'Qizil',yellow:'Sariq',green:'Yashil',unknown:'Noaniq'}
function voiceNumbers(s){
 const split=s.replace(/(?<!\p{L})bitta(?!\p{L})/giu,'bir ta').replace(/(?<!\p{L})(bir|ikki|uch|to[‘ʻ’'ʼ]?rt|besh|olti|yetti|sakkiz|to[‘ʻ’'ʼ]?qqiz|o[‘ʻ’'ʼ]?n)ta(?!\p{L})/giu,'$1 ta')
 return tradeTranscript(split.replace(/(?<!\p{L})(bir|ikki|uch|to[‘ʻ’'ʼ]?rt|besh|olti|yetti|sakkiz|to[‘ʻ’'ʼ]?qqiz|o[‘ʻ’'ʼ]?n|\d+)\s+mingdan\s+oshmasin/giu,'$1 ming somdan oshmasin'))
  .replace(/(\d+)\s*%\s*(?=qizil|sariq|yashil|красн|зел[её]н|ж[её]лт)/gu,'$1 foiz ')
  .replace(/(\d+)\s*ming\s*som/gu,(_,n)=>Number(n)*1000+' som')
  .replace(/(\d)\s+(\d{3})\s*som/gu,'$1$2 som')
  .replace(/(\d+)\s*(som|сум|сўм)(?:dan)?(?:\s*(?:\/|har)\s*(?:kg|кг|kilo))?\s*(?:oshmasin|oshirmang)/gu,'eng kopi $1 som/kg')
  .replace(/(eng kopi|maksimum|maksimal|chegarasi|kopi bilan|не более|не выше|максимум)\s*(\d+)\s*(som|сум|сўм)(?![\p{L}]|\s*\/)/gu,'$1 $2 $3/kg')
}
function visualRules(lines){
 const requests=[]
 let uncertain=false
 for(const s of lines){
  if(/^(?:sotuvchi|men|operator|biz|продавец|оператор|менеджер|я)\s*:/iu.test(s))continue
  const color=/(?:qizil|қизил|красн\p{L}*|yashil|яшил|зел[её]н\p{L}*|sariq|сариқ|ж[её]лт\p{L}*)/gu
  const isSample=/(?:namuna|surat|rasm|kadr|образц|фото|намуна|расм)/u.test(s)
  const matches=[...s.matchAll(color)]
  if(!matches.length&&isSample){
   const q=s.match(/(kamida|минимум|не меньше)?\s*(\d+)\s*(?:ta|dona|штук\p{L}*)\s*(?:olma|яблок\p{L}*|олма)/u)
   if(q)requests.push({color:'total',min:!!q[1],n:+q[2],percent:false})
  }
  for(const m of matches){
   const key=/qizil|қизил|красн/u.test(m[0])?'red':/sariq|сариқ|ж[её]лт/u.test(m[0])?'yellow':'green'
   const before=s.slice(0,m.index),after=s.slice(m.index+m[0].length)
   const exclusive=/(?:faqat|hammasi|barchasi|только|барчаси|фақат)\s*$/u.test(before)
   const q=before.match(/(kamida|минимум|не меньше|камида)?\s*(\d+)\s*(ta|dona|foiz|%|штук\p{L}*|процент\p{L}*)\s*$/u)||
    after.match(/^\s*(?:olma\p{L}*|яблок\p{L}*)?\s*(kamida|минимум|не меньше|камида)?\s*(\d+)\s*(ta|dona|foiz|%|штук\p{L}*|процент\p{L}*)/u)
   if(/kamroq|kopi bilan|eng kopi\s*\d+\s*(ta|dona|%)|emas|до\s+\d+|не больше|[.,]\d+\s*(?:ta|foiz|%)/u.test(s)){uncertain=true;continue}
   if(!q&&!exclusive){uncertain=true;continue}
   const percent=exclusive||/foiz|%|процент/u.test(q[3])
   requests.push({color:key,min:!exclusive&&!!q[1],n:exclusive?100:+q[2],percent})
  }
 }
 const unique=new Map()
 for(const req of requests){
  requireOk(req.n>=0&&req.n<=(req.percent?100:200),'Rang talabini tekshiring. Chegara 100% yoki 200 dona.')
  const old=unique.get(req.color)
  requireOk(!old||old.n===req.n&&old.percent===req.percent&&old.min===req.min,'Bir rangga turli shart berilgan. Yakuniy talabni qoldiring.')
  unique.set(req.color,req)
 }
 return {requests:[...unique.values()],uncertain}
}
function inspectionOf(photo,rules){
 if(!photo)return null
 const counts={red:0,yellow:0,green:0,unknown:0,total:photo.points.length}
 for(const p of photo.points)counts[p.color in fruitColors?p.color:'unknown']++
 const checks=rules.requests.map(r=>{
  const found=counts[r.color],observed=r.percent?found*100:found
  const threshold=r.n*(r.percent?counts.total:1)
  const ok=counts.total>0&&(r.min?observed>=threshold:observed===threshold)
  const diff=r.percent?Math.ceil(threshold/100)-found:r.n-found
  const label=(fruitColors[r.color]||'Jami')+' · '+(r.min?'kamida ':'')+r.n+(r.percent?'%':' dona')
  const actual=r.percent&&counts.total?fmt(Math.round(found*1000/counts.total)/10)+'%':found+' dona'
  return {label,actual,ok,reason:!counts.total?'Meva topilmadi':ok?'Mos':diff>0?diff+' ta kam':diff<0?-diff+' ta ortiq':'Ulush mos emas'}
 })
 const review=rules.uncertain||!counts.total||!!counts.unknown||counts.total>=200||checks.some(c=>!c.ok)
 return {counts,checks,review,uncertain:rules.uncertain,example:photo.example}
}
function inspectionNote(ins){
 const n=ins.counts
 return (ins.example?'Chizilgan namuna':'Surat')+' · '+n.total+' dona ('+n.red+' qizil, '+n.yellow+' sariq, '+n.green+' yashil'+(n.unknown?', '+n.unknown+' noaniq':'')+')'+
  ins.checks.map(c=>' · '+c.label+' — '+c.reason).join('')+(ins.review?' · Qo‘lda tekshirish kerak':'')
}
function inspectionReply(ins,ru){
 const n=ins.counts
 if(ins.example)return ru?'Учебный пример. Фото партии нужно проверить отдельно.':'Bu mashq. Haqiqiy partiya suratini alohida tekshirish kerak.'
 if(!n.total)return ru?'По фото подсчитать не удалось. Уточним образец.':'Suratdan sanab bo‘lmadi. Namunani aniqlashtiraylik.'
 if(ru)return 'На фото примерно '+n.total+' шт. (красных '+n.red+', жёлтых '+n.yellow+', зелёных '+n.green+'). '+(ins.review?'Уточним цвет и количество до отгрузки.':'Это только образец.')
 return 'Suratda taxminan '+n.total+' dona ko‘rindi. Qizil '+n.red+', sariq '+n.yellow+', yashil '+n.green+'. '+(ins.review?'Jo‘natishdan oldin rang va sonini aniqlashtiraylik.':'Bu faqat namuna.')
}
function combinedRequest(input,lots,prior=null){
 const {typed='',spoken='',source='Ovoz',photo}=input
 const parts=[]
 for(const [from,raw] of [['Matn',typed],[source,spoken]]){
  for(const s of raw.split(/\r?\n/u).map(v=>v.trim()).filter(Boolean)){
   parts.push({from,raw:s,line:voiceNumbers(s.replace(/^\[?\d{1,2}:\d\d(?::\d\d)?\]?\s*/,''))})
  }
 }
 requireOk(parts.length<=50&&typed.length+spoken.length<=2400,'50 tagacha satr va 2 400 tagacha belgi kiriting.')
 const previous=prior?.mix
 const attached=photo||previous?.photo
 const lines=parts.map(p=>p.line)
 const rules=visualRules(lines)
 if(!rules.requests.length&&!rules.uncertain&&previous?.rules)Object.assign(rules,previous.rules)
 const inspection=inspectionOf(attached,rules)
 const missing=!inspection&&(rules.requests.length||rules.uncertain)
 const raw=lines.join('\n')
 const mix={...input,photo:attached,rules}
 if(prior){
  // Keep the prior values for editing a follow-up without a chain of old canvases.
  mix.follow={kind:prior.kind,items:prior.items?.map(x=>({...x})),mm:prior.mm,assumed:prior.assumed,ru:prior.ru,
   analysis:prior.analysis,mix:{rules:previous?.rules}}
 }
 let result
 // One source may contain just a variety, and the other just a weight.
 if(!prior&&parts.length===2&&!lines.some(s=>/:|bekor|emas|отмен|не надо/u.test(s))){
  const a=tradeRead(lines[0],lots),b=tradeRead(lines[1],lots)
  if(a.intent==='manual'&&b.intent==='manual'&&((a.name&&b.qty)||(b.name&&a.qty))){
   result=dialogue(lines.join(' '),lots,null,true)
   if(result?.kind==='quote')result.analysis.evidence=parts.map((p,i)=>({i:i+1,label:([a,b][i].name||kg([a,b][i].qty))+([a,b][i].mm?' · '+[a,b][i].mm+' mm':'')}))
  }
 }
 result??=dialogue(raw,lots,prior?.kind==='quote'?prior:null,true)
 if(result?.error)throw Error(result.error)
 if(!result){
  if(!attached){
   const read=tradeRead(raw,lots)
   if(read.error)throw Error(read.error)
   if(!missing)return null
   throw Error('Rang va sonni solishtirish uchun olma suratini qo‘shing.')
  }
  result={kind:'sample',raw,analysis:{evidence:parts.map((p,i)=>({i:i+1,label:'Namuna talabi'})),warnings:[]}}
 }
 const a=result.analysis
 a.evidence=a.evidence.map(e=>({...e,source:parts[e.i-1].raw,from:parts[e.i-1].from}))
 if(prior?.analysis){
  a.evidence=[...prior.analysis.evidence,...a.evidence].slice(-50)
  a.warnings=[...prior.analysis.warnings,...a.warnings].slice(-12)
 }
 if(missing)a.warnings.push('Rang talabi bor. Uni tekshirish uchun surat qo‘shing.')
 if(attached&&result.items?.length>1)a.warnings.push('Suratdagi sanoq umumiy namuna uchun. Navlarni alohida tekshiring.')
 return {...result,mix,inspection,missing:!!missing,raw:[typed,spoken].filter(Boolean).join('\n')}
}
