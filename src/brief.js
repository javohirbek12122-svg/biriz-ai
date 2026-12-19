'use strict';
// The speech transcript and typed messages share the same deterministic order parser.
const tradeNumbers={bir:1,ikki:2,uch:3,tort:4,besh:5,olti:6,yetti:7,sakkiz:8,toqqiz:9,on:10,yigirma:20,ottiz:30,qirq:40,ellik:50,oltmish:60,yetmish:70,sakson:80,toqson:90,yuz:100,ming:1000,
 бир:1,икки:2,уч:3,тўрт:4,беш:5,олти:6,етти:7,саккиз:8,тўққиз:9,ўн:10,йигирма:20,ўттиз:30,қирқ:40,эллик:50,олтмиш:60,етмиш:70,саксон:80,тўқсон:90,юз:100,минг:1000,
 один:1,одна:1,одну:1,два:2,две:2,три:3,четыре:4,пять:5,шесть:6,семь:7,восемь:8,девять:9,десять:10,двадцать:20,тридцать:30,сорок:40,пятьдесят:50,шестьдесят:60,семьдесят:70,восемьдесят:80,девяносто:90,сто:100,двести:200,триста:300,четыреста:400,пятьсот:500,шестьсот:600,семьсот:700,восемьсот:800,девятьсот:900,тысяча:1000,тысячу:1000}
function tradeTranscript(text){
 const words=text.toLowerCase().normalize('NFC').replace(/['’‘ʻʼ`]/gu,'')
  .replace(/(?:bir yarim|полтор[аы]|бир ярим)/gu,'1.5')
  .replace(/(?:yarim|ярим|половина)/gu,'0.5')
  .replace(/(\d+|bir|ikki|uch|tort|besh|olti|yetti|sakkiz|toqqiz|on)\s*(?:ta\s+)?(?:dona\s+)?quti/gu,'$1 quti')
  .replace(/(\d+)\s*ta\s*kg/gu,'$1 kg')
 const number=new RegExp('(?<!\\p{L})(?:(?:'+Object.keys(tradeNumbers).join('|')+')(?!\\p{L})\\s*)+(?=(?:kg|kilo|ton|mm|millimetr|quti|кг|кил|тон|мм|миллиметр|қути|ящик|dona|ta |som|foiz|штук|процент|сум|сўм))','gu')
 return words.replace(number,phrase=>{
  let total=0,partial=0
  for(const word of phrase.trim().split(/\s+/)){
   const n=tradeNumbers[word]
   if(n===1000){total+=(partial||1)*n;partial=0}
   else if(n===100&&word!=='сто')partial=(partial||1)*n
   else partial+=n
  }
  return (total+partial)+' '
 })
}
function tradeRead(raw,lots){
 const text=tradeTranscript(raw).replace(/(\p{L})[,;](?=\d)/gu,'$1, ')
 const base=readLead(text,lots)
 const aliases={'гала':'gala','голден':'golden','фуджи':'fuji','фужи':'fuji','гренни смит':'granny smith','гранни смит':'granny smith'}
 const names=[...new Set(lots.map(l=>l.name))]
 const labels=new Map()
 for(const name of names){
  const canon=normal(name)
  if(!canon)continue
  labels.set(canon,name)
  for(const [alias,ref] of Object.entries(aliases))if(ref===canon)labels.set(alias,name)
 }
 const tokens=[],dimensions=[]
 const units=/(?<![\d.,])(\d{1,3}(?:[ \u00a0]\d{3})+|\d+(?:[.,]\d+)?)\s*(kg|кг|kilo(?:gramm?)?|кило(?:грамм(?:ов|а)?)?|tonna|ton|тонн[ауы]?|t|т|mm|мм|millimetr|миллиметр(?:а|ов)?|quti|қути|ящик(?:а|ов)?)(?!\p{L})/gu
 const amounts=[...text.matchAll(units)]
 for(const m of amounts){
  const n=Number(m[1].replace(/\s/g,'').replace(',','.'))
  const type=m[2]
  if(/^(?:mm|мм|mill|милл)/u.test(type)){dimensions.push(n);continue}
  const boxes=/^(?:quti|қути|ящик)/u.test(type)
  const grams=n*(boxes?20000:/^[тt]/u.test(type)?1e6:1000)
  if(!Number.isSafeInteger(Math.round(grams))||Math.abs(Math.round(grams)-grams)>.00001||grams<=0||grams>1e9||boxes&&!Number.isInteger(n))return {error:'Vaznni tekshiring. Kilogramm yoki butun qutilarda yozing.'}
  tokens.push({idx:m.index,qty:Math.round(grams),boxes})
 }
 if(labels.size){
  const pattern=[...labels.keys()].sort((a,b)=>b.length-a.length).map(s=>s.replaceAll(' ','\\s+')).join('|')
  const varieties=new RegExp('(?<![\\p{L}\\d])('+pattern+')(?:dan|ning|ni|ga|дан|ни|га)?(?![\\p{L}\\d])','gu')
  for(const m of text.matchAll(varieties))tokens.push({idx:m.index,name:labels.get(normal(m[1]))})
 }
 tokens.sort((a,b)=>a.idx-b.idx)
 const named=tokens.filter(t=>t.name).map(t=>t.name)
 const amountsOnly=tokens.filter(t=>t.qty)
 const question=normal(text)
 if(/(?:qarz|долг|kimdan pul|тўлов|қарз|оплат|tolov)/u.test(question))return {intent:'truck'}
 if(/(?:ombor|qoldiq|qoldi|mavjud|qaysi nav|necha kilo|қанча қол|омбор|борми|остат|склад|запас)/u.test(question)&&!amountsOnly.length)return {intent:'crate',names:named}
 if(/(?:sanab ber|sanash|olmalarni sana|nechta olma|посчитай яблок|камера|расмдаги)/u.test(question))return {intent:'vision'}
 if(/(?:tender|тендер|tanlov talabi)/u.test(question))return {intent:'tender'}
 if(/(?:qadoq|ustama|tannarx|yol xarajat|упаковк|наценк|доставк)/u.test(question))return {intent:'calc'}
 if(!amountsOnly.length&&!dimensions.length){
  if(/(?:^| )(?:salom|assalom|assalomu|привет|здравствуйте|салом|yordam|nima qila olasan)/u.test(question)&&!named.length)return {intent:'help'}
  if(named.length&&/(?:narx|necha pul|qancha tur|почем|цена|стоит|нарх)/u.test(question))return {intent:'price',names:named}
  if(['water','studio','mentor','vision','tender','calc'].includes(base.intent))return {intent:base.intent}
 }
 if(/\d\s*(?:ming\s*)?(?:som|сум|сўм|%|foiz|uzs)/u.test(text)&&amountsOnly.length)return {error:'Xabarda narx yoki foiz ham bor. Avval nav va vaznni yozing. Qo‘shimcha xarajatlar uchun Narxchi, narx chegarasi uchun TenderMind’ni tanlang.'}
 if(/(?:\d\s*[-–—/]\s*\d|(?:^|\s)-\s*\d|\d+\s*(?:yoki|или)\s*\d|emas|kerakmas|bekor qil|не надо|не нужно|нужн[оа] не|не более|dan oshmasin|gacha|керак эмас)/u.test(text))return {error:'Talabni aniqlashtiring. Har bir nav uchun bitta aniq vazn va eng kichik diametrni yozing.'}
 if(dimensions.some(n=>!Number.isInteger(n)||n<1||n>500)||new Set(dimensions).size>1)return {error:'Bu hisobda barcha navlar uchun bitta eng kichik diametr kerak. 1–500 mm oralig‘ida kiriting.'}
 const mm=dimensions[0]
 if(!amountsOnly.length){
  if(mm&&!named.length)return {intent:'diameter',mm}
  if(named.length||base.intent==='quote')return {intent:'manual',name:named.length===1?named[0]:'',mm}
  if(base.intent==='crate')return {intent:'crate',names:[]}
  return {error:'Nav va miqdorni yozing. Masalan, “500 kg Gala, 70 mm”. Ombor qoldig‘i yoki qarzdorlarni ham so‘rashingiz mumkin.'}
 }
 if(!named.length&&amountsOnly.length===1)return {intent:'manual',qty:amountsOnly[0].qty,boxes:amountsOnly[0].boxes,mm}
 if(named.length!==amountsOnly.length||named.length>12)return {error:'Har bir miqdor yonida ombordagi bitta navni yozing. Masalan, “100 kg Gala va 40 kg Fuji”.'}
 const items=[]
 for(let j=0;j<tokens.length;j+=2){
  const {name,qty,boxes}={...tokens[j],...tokens[j+1]}
  if(!name||!qty||items.some(t=>t.name===name))return {error:'Har bir navni bir marta, vazni bilan yonma-yon yozing.'}
  items.push({name,qty,boxes})
 }
 return {intent:'quote',items,mm}
}
function tradePlan(d,items,mm){
 requireOk(items.length&&items.length<=12&&new Set(items.map(t=>t.name)).size===items.length,'Takrorlangan navlar miqdorini birlashtiring.')
 const rows=items.map(item=>{
  const params={name:item.name,qty:item.qty,mm}
  requireOk(d.lots.some(l=>l.name===params.name),'Ombordagi navni tanlang.')
  return {params,plan:allocate(d,params)}
 })
 const weight=sum(rows,r=>r.params.qty),short=rows.some(r=>r.plan.need)
 const total=short?null:sum(rows,r=>r.plan.total)
 requireOk(short||Number.isSafeInteger(total),'Jami narxni tekshiring.')
 return {rows,weight,short,total,mm}
}
function tradeReply(result,ru=false){
 requireOk(!result.short,'Qoldiqni tekshiring.')
 const currency=n=>ru?fmt(n)+' сум':money(n)
 const weight=n=>ru?fmt(n/1000)+' кг':kg(n)
 return [ru?'Здравствуйте! Предварительное предложение':'Assalomu alaykum! Dastlabki narx taklifimiz',
 ...result.rows.map(({params,plan})=>params.name+' · '+weight(params.qty)+' × '+currency(plan.price)+'/'+(ru?'кг':'kg')+' = '+currency(plan.total)),
 (ru?'Итого ':'Jami ')+weight(result.weight)+' · '+currency(result.total)+'.',
 ru?'Минимальный диаметр '+result.mm+' мм. Подтвердим объём после сортировки. Упаковка и доставка отдельно.':'Eng kichik diametr '+result.mm+' mm. Hajm saralashdan keyin tasdiqlanadi. Qadoq va yetkazish alohida hisoblanadi.'].join('\n')
}
function tradeSave(d,items,mm,buyer){
 const result=tradePlan(d,items,mm)
 requireOk(!result.short,'Miqdor yetarli emas.')
 return result.rows.flatMap(({params})=>makeDrafts(d,params,buyer,'SavdoPilot · '+kg(result.weight)+' · '+money(result.total)))
}

function tradeDocument(text,filename){
 requireOk(/\.(txt|srt|vtt)$/i.test(filename)&&!text.includes('\u0000'),'TXT, SRT yoki VTT formatidagi UTF-8 matn faylini tanlang.')
 const plain=text.replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n').trim()
 if(/\.txt$/i.test(filename))return plain
 const cues=[]
 for(const block of plain.split(/\n[ \t]*\n+/)){
  const lines=block.split('\n')
  const stamp=lines.findIndex(line=>/\d{2}:\d{2}(?:[.,]\d+)?\s*-->\s*\d{2}:\d{2}/.test(line))
  if(stamp<0)continue
  const cue=lines.slice(stamp+1).join(' ').replace(/<[^>\n]*>/g,'').replace(/\s+/g,' ').trim()
  if(cue)cues.push(cue)
 }
 requireOk(cues.length,'Subtitr matni topilmadi. Oddiy matnni TXT sifatida yuklang.')
 return cues.join('\n')
}
function reviseTrade(parsed,raw,context){
 const edit=context&&(parsed.intent==='diameter'||/(?:qil|ozgartir|almashtir|ga tushir|qosh|сделай|добавь|измени|ўзгартир|қўш|қил)/u.test(normal(raw)))
 let items=parsed.items||[{name:parsed.name||'',qty:parsed.qty||0,boxes:parsed.boxes}]
 if(edit){
  items=context.items.map(x=>({...x}))
  if(parsed.intent!=='diameter'){
   const changes=parsed.items||(parsed.qty&&items.length===1&&items[0].name?[{name:items[0].name,qty:parsed.qty,boxes:parsed.boxes}]:null)
   requireOk(changes,'O‘zgartirish uchun nav va vaznni aniq yozing.')
   for(const item of changes){
    const found=items.findIndex(t=>t.name===item.name)
    const add=/(?:qosh|добавь|қўш)/u.test(normal(raw))
    if(found!==-1)items[found]={...item,qty:(add?items[found].qty:0)+item.qty}
    else if(add&&items.length<12)items.push(item)
    else throw Error('Bu nav taklifda yo‘q. Yangi nav uchun “100 kg Fuji qo‘sh” deb yozing.')
   }
  }
 }
 return {kind:'quote',raw,items,mm:parsed.mm||(edit?context.mm:65),assumed:!parsed.mm&&(!edit||context.assumed),ru:edit?context.ru:/[а-яё]/iu.test(raw)&&!/[ўғқҳ]|керак|икки|беш|етмиш|ярим/iu.test(raw)}
}
