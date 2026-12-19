'use strict'
// Keep each source line so the seller can review the interpretation before saving.
function dialogue(raw,lots,prior,combined=false){
 if(!combined&&!/\n|(?:xaridor|sotuvchi|mijoz|покупатель|клиент|продавец)\s*:|(?:so[‘’ʻʼ']?m|uzs|сум)\s*\/\s*(?:kg|кг)/iu.test(raw))return
 const messages=raw.trim().split(/\r?\n/).filter(s=>s.trim())
 if(messages.length>50)return {error:'Bir safar uchun 50 tagacha xabarni tanlang.'}
 const evidence=[],warnings=[]
 let mm=prior&&!prior.assumed?prior.mm:undefined,maximum=prior?.analysis?.maximum,delivery=prior?.analysis?.delivery
 let ru=prior?.ru||false,context=prior?.items?.map(item=>({...item}))||[]
 const qtyPattern=/\d\s*(?:kg|кг|кил|kilo|ton|тон|t\b|quti|ящик|қути)/iu
 for(const [i,source] of messages.entries()){
  const origin=source.trim()
  const mark=label=>evidence.push({i:i+1,source:origin,label})
  let text=origin.replace(/^\[?\d{1,2}:\d\d(?::\d\d)?\]?\s*/,'')
  if(/^(?:sotuvchi|men|operator|biz|продавец|оператор|менеджер|я)\s*:/iu.test(text)){mark('Sotuvchi · hisobga olinmadi');continue}
  text=text.replace(/^(?:xaridor|mijoz|клиент|покупатель)\s*:\s*/iu,'')
  if(/(?:bekor|kerak emas|kerakmas|voz kech|отмен|не нужно|не надо|не нужен|керак эмас)/iu.test(text))return {error:(i+1)+'-qatorda rad etish bor. Faqat tasdiqlangan talabni qoldiring.'}
  const labels=[]
  const rawLimit=/(?:eng ko[’‘'ʻ]?pi|oshmasin|chegarasi|maksimal|maksimum|ko[’‘'ʻ]?pi bilan|не более|не выше|максимум)/iu
  text=text.replace(/(\d{1,3}(?:[ \u00a0]\d{3})+|\d+)\s*(?:so[‘’ʻʼ']?m|uzs|сум|сўм)\s*\/\s*(?:kg|кг)/giu,(_,str)=>{
   const val=Number(str.replace(/\s/g,''))
   if(!rawLimit.test(origin)||val<1||val>1e8||maximum&&maximum!==val)warnings.push((i+1)+'-qatordagi narxni xaridor bilan aniqlashtiring.')
   else {maximum=val;labels.push('Eng yuqori narx · '+money(val)+'/kg')}
   return ''
  })
  const dateHint=text.match(/(?:ertaga|bugun|indinga|завтра|сегодня|послезавтра|эртага|бугун)(?:\s+(?:soat|в)\s+\d{1,2}(?::\d\d)?)?/iu)
  if(dateHint){if(delivery&&delivery!==dateHint[0])warnings.push('Bir nechta muddat bor. Yetkazish vaqtini tekshiring.')
   delivery=dateHint[0];labels.push('Vaqt · '+delivery)}
  const normalized=tradeTranscript(text)
  const measure=qtyPattern.test(normalized)
  const dim=/\d\s*(?:mm|мм|millimetr|миллиметр)/u.test(normalized)
  if(combined&&/(qizil|sariq|yashil|қизил|сариқ|яшил|красн|зел[её]н|ж[её]лт|namunada|suratda|rasmda)/iu.test(text))labels.push('Surat bilan solishtirish')
  if(!measure&&!dim){
   if(!labels.length||/\d\s*(?:som|uzs|сум|сўм|%)/u.test(normalized)){
    labels.push('Qo‘shimcha gap')
    if(/\d|narx|to‘lov|pul|yetkaz|достав|оплат|деньг/iu.test(text))warnings.push((i+1)+'-qator shartlarini alohida tekshiring.')
   }
   mark(labels.join(' · '));continue
  }
  // A colour fraction is a check against the photo, not a price adjustment.
  const ordered=combined?text.replace(/\d+\s*(?:foiz|%)\s*(?=qizil|sariq|yashil|красн|зел[её]н|ж[её]лт)/gu,' '):text
  const parsed=tradeRead(ordered,lots)
  if(parsed.error)return {error:(i+1)+'-qator · '+parsed.error}
  if(combined&&parsed.intent==='manual'&&parsed.qty&&context.length===1&&/qil|ozgartir|qosh|сделай|добавь|қўш|қил/iu.test(normalized)){
   parsed.intent='quote'
   parsed.items=[{name:context[0].name,qty:parsed.qty,boxes:parsed.boxes}]
  }
  if(!['quote','diameter'].includes(parsed.intent))return {error:(i+1)+'-qatorni aniqlashtiring. '+(parsed.error||'Har nav uchun aniq vazn va nom kiriting.')}
  if(parsed.mm){
   if(mm&&mm!==parsed.mm&&!/qil|almashtir|сделай|ўзгартир/iu.test(text))return {error:'Turli diametrlar bor. Bitta talabni tanlang.'}
   mm=parsed.mm;labels.push(mm+' mm')
  }
  for(const item of parsed.items||[]){
   const old=context.find(t=>t.name===item.name)
   if(!context.length)ru=/[а-яё]/iu.test(text)&&!/[ўғқҳ]|керак|икки|беш|етмиш|ярим/iu.test(text)
   if(!old){context.push(item);labels.push(item.name+' · '+kg(item.qty));continue}
   const add=/qosh|добавь|қўш/iu.test(normalized)
   if(!add&&!/(?:qil|ozgartir|almashtir|сделай|измени|қил|ўзгартир)/iu.test(normalized))return {error:(i+1)+'-qatorda '+item.name+' takrorlandi. Miqdorni “qo‘sh” yoki “qil” deb aniqlang.'}
   const qty=item.qty+(add?old.qty:0)
   labels.push(item.name+' · '+kg(old.qty)+' o‘rniga '+kg(qty))
   old.qty=qty;old.boxes=!!(item.boxes||old.boxes&&add)
  }
  mark(labels.join(' · '))
 }
 if(!context.length)return
 if(context.length>12||context.some(t=>t.qty>1e9))return {error:'So‘rov hajmi juda katta. Uni alohida takliflarga ajrating.'}
 return {kind:'quote',raw,items:context,mm:mm||65,assumed:!mm,ru,analysis:{evidence,warnings,maximum,delivery}}
}
function tracePanel(data){
 if(!data.evidence.length&&!data.warnings.length)return ''
 const mixed=data.evidence.some(e=>e.from)
 return `<section class="trace"><div class="trace-heading">${icon('list',21)}<b>${mixed?'Talab manbalari':'Suhbat tahlili'}</b> <span>${data.evidence.length} ta xabar</span></div>
  <div class="trace-tags">${data.maximum?'<span>Chegara · '+money(data.maximum)+'/kg</span>':''}${data.delivery?'<span>So‘ralgan vaqt · '+esc(data.delivery)+'</span>':''}</div>
  ${data.warnings.map(w=>'<p class="live-error">'+esc(w)+'</p>').join('')}
  <details ${mixed&&data.evidence.length<=3?'open':''}><summary>Qaysi xabardan olindi?</summary><ol>${data.evidence.map(e=>`<li>${e.from?'<b>'+esc(e.from)+' · </b>':''}<span>${esc(e.source)}</span><strong>${esc(e.label)}</strong></li>`).join('')}</ol></details></section>`
}
function negotiation(plan,analysis){
 if(!analysis?.maximum||plan.short)return null
 const over=plan.rows.filter(r=>r.plan.price>analysis.maximum)
 return {difference:sum(over,r=>sum(r.plan.rows,line=>cost(line.g,r.plan.price)-cost(line.g,analysis.maximum))),over:over.map(r=>r.params.name)}
}
function informedReply(plan,state){
 const base=tradeReply(plan,state.ru)+(state.inspection?'\n'+inspectionReply(state.inspection,state.ru):'')
 const risk=negotiation(plan,state.analysis)
 if(!risk?.over.length)return base
 return base+'\n'+(state.ru?'Цена выше указанного предела. Обсудим условия?':'Narximiz siz aytgan chegaradan yuqori. Shartlarni kelishib olamizmi?')
}
