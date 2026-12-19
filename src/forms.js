'use strict';
const input=(label,name,value='',attrs='',wide='')=>`<label class="${wide}">${label}<input name="${name}" value="${esc(value)}" ${attrs}></label>`
const notes=(label,val='')=>`<label class="span">${label}<textarea name="note" maxlength="1600" rows="2">${esc(val)}</textarea></label>`
const weightAttrs='type="number" min="0.001" max="1000000" step="0.001" required',priceAttrs='type="number" min="1" max="100000000" step="1" required'
function submit(label,back='dlg.close()'){return `<div class="actions foot">${button('Ortga',back,'','outline')}<button class="btn primary" type="submit">${label}</button></div>`}
function form(title,body,label,fn,back,wide=false){
 popup(title,`<form id="form"><div class="grid">${body}</div>${submit(label,back)}</form>`,wide)
 $('form').onsubmit=async e=>{e.preventDefault();const f=e.currentTarget,btn=f.querySelector('[type=submit]');if(btn.disabled)return;btn.disabled=true
 try{await fn(Object.fromEntries(new FormData(f)),f)}catch(err){fail(err.message)}finally{btn.disabled=false}}
}
function imageFile(file){
 if(!file.size)return Promise.resolve('')
 return new Promise((resolve,reject)=>{
  const img=new Image(),url=URL.createObjectURL(file)
  img.onload=()=>{URL.revokeObjectURL(url);let c=document.createElement('canvas'),s=Math.min(1,800/Math.max(img.width,img.height));c.width=img.width*s;c.height=img.height*s;c.getContext('2d').drawImage(img,0,0,c.width,c.height);resolve(c.toDataURL('image/jpeg',.72))}
  img.onerror=()=>{URL.revokeObjectURL(url);reject(Error('Surat ochilmadi. JPG yoki PNG tanlang.'))};img.src=url
 })
}
function lotForm(edit=''){
 const l=getLot(edit)||{sample:[]},frozen=!!edit&&db.orders.some(o=>o.lot===edit)
 form(edit?'Partiyani tahrirlash':'Partiya qo‘shish',
 input('Partiya raqami','id',l.id,'required maxlength="20" pattern="[A-Za-z0-9_\\-]+" title="Lotin harflari, raqam, _ yoki -" placeholder="A18" '+(edit?'readonly':''))+
 input('Meva navi','name',l.name,'required maxlength="60" placeholder="Gala" '+(frozen?'readonly':''))+
 input('Qabul qilingan miqdor (kg)','weight',l.weight?l.weight/1000:'',weightAttrs)+input('1 kg narxi (so‘m)','price',l.price,priceAttrs)+
 input('Yetkazib beruvchi yoki hudud','origin',l.origin,'maxlength="100" placeholder="Parkent"')+
 input('Namuna sanasi','date',l.date||day(),`type="date" required min="2000-01-01" max="${day()}"`)+
 `<label class="span">Namuna diametrlari (mm)<textarea name="sample" rows="2" placeholder="72 71 68 75 74">${l.sample.join(' ')}</textarea><small>Har bir mevaning diametrini bo‘sh joy bilan ajrating. Kasr uchun nuqta ishlating.</small></label>
 <label class="span">Partiya surati (ixtiyoriy)<input name="photo" type="file" accept="image/jpeg,image/png,image/webp"></label>
 ${l.photo?'<label class="agree span"><input type="checkbox" name="clear">Suratni olib tashlash</label>':''}`+notes('Izoh',l.note),
 'Saqlash',async(v,f)=>{
 const id=v.id.trim().toUpperCase(),sample=v.sample.trim()?v.sample.trim().split(/[\s,;]+/).map(Number):[]
 requireOk(v.name.trim(),'Navni kiriting.');requireOk(edit||!getLot(id),'Bu raqam band. Boshqa raqam kiriting.')
 const photo=await imageFile(v.photo)||(!v.clear&&l.photo)||''
 if(!dlg.open||$('form')!==f)return
 let item={id,name:v.name.trim(),weight:grams(v.weight),price:+v.price,origin:v.origin.trim(),date:v.date,sample,photo,note:v.note.trim(),ts:l.ts||stamp()}
 await save(d=>{let before=lotBy(d,id)
 if(before)Object.assign(before,item);else d.lots.unshift(item)
 record(d,edit?'Partiya yangilandi':'Partiya kiritildi',id+' · '+item.name+' · '+ (edit?kg(l.weight)+' → ':'')+kg(item.weight)+' · '+money(item.price)+'/kg · '+sample.length+' ta namuna')},'Partiya saqlandi')&&go('stock')
 },edit?`lotDetail('${edit}')`:undefined,true)
}
function lotDetail(id){
 const l=getLot(id),arr=db.orders.filter(o=>o.lot===id),returned=sum(arr,o=>stats(o).returned)
 popup('Partiya · '+id,`<div class="headline">${fruit(l,62)}<div><h2>${esc(l.name)}</h2>${esc(l.origin||'—')}</div></div>
 ${lines([['Qabul qilingan',kg(l.weight)],['Sotuvga mavjud',kg(available(db,l))],['Tekshiruvdagi qaytim',kg(returned)],['1 kg narxi',money(l.price)],['Namuna sanasi',date(l.date,true)],['Namuna',l.sample.length+' dona']])}
 ${l.sample.length?`<p class="muted">Diametrlar (mm) · ${l.sample.join(', ')}</p>`:''}${l.note?'<p>'+esc(l.note)+'</p>':''}
 <div class="actions foot">${button('Tahrirlash',`lotForm('${id}')`,'edit','outline')}${available(db,l)?button('Yangi buyurtma',`orderForm('${id}')`,'plus','primary'):''}</div>
 ${l.scans?.length?'<h3>BirIz Vision</h3>'+l.scans.map((s,i)=>`<button class="wideitem" onclick="showScan('${id}',${i})"><span>${time(s.ts)}</span>${s.points.length} dona${icon('next',16)}</button>`).join(''):''}
 <div class="actions foot">${button('Suv sarfi',`fieldBook('${id}')`,'cal','outline')}${button('SavdoPilot',`pilotLot('${id}')`,'spark','outline')}</div>
 <h3>Partiya buyurtmalari</h3>${quickOrders(arr)}`)
}
function quality(l,mm,g){
 let ok=l.sample.filter(n=>n>=mm).length,n=l.sample.length,left=available(db,l)
 return `<div class="notice ${!n||ok<n||left<g?'warn':''}"><b>${esc(l.name)} · ${l.id} · ${kg(left)} mavjud</b>
 ${left<g?'<p>Miqdor qoldiqdan oshgan. '+kg(g-left)+' yetishmaydi.</p>':''}
 <p>${!mm?'Minimal diametrni kiriting.':!n?'Namuna yo‘q. Jo‘natishdan oldin tekshiring.':`${n} tadan ${ok} tasi ${mm} mm yoki undan katta. ${ok<n?'Saralash kerak.':'Namuna talabga mos.'}`}</p>
 <small>Namuna butun partiya sifatini kafolatlamaydi.</small></div>`
}
function orderForm(pre='',edit=''){
 const lots=db.lots.filter(l=>available(db,l)>0||l.id===pre),o=getOrder(edit)||{}
 if(!lots.length)return popup('Yangi buyurtma',empty('Avval omborga mahsulot kiriting.',button('Partiya qo‘shish','lotForm()','plus','primary')))
 const l=getLot(pre)||lots[0]
 form(edit?'Taklifni tahrirlash':'Yangi buyurtma',input('Xaridor','buyer',o.buyer,'required maxlength="100" placeholder="Do‘kon yoki xaridor nomi"','span')+
 `<label class="span">Xaridor xabari (ixtiyoriy)<textarea rows="2" name="note" maxlength="1600" placeholder="500 kg Gala olmasi, kamida 70 mm">${esc(o.note)}</textarea></label>
 <div class="span">${button('Matndan ajratish','parseForm()','list','outline')}<p class="muted" id="parseHint">Nav, kg va mm aniq yozilgan bo‘lsa, maydonlarni avtomatik to‘ldiradi.</p></div>
 <label>Ombor partiyasi<select name="lot" required>${options(lots.map(a=>[a.id,a.id+' · '+a.name+' · '+kg(available(db,a))]),l.id)}</select></label>`+
 input('Miqdor (kg)','qty',o.qty?o.qty/1000:'',weightAttrs)+input('Eng kichik diametr (mm)','mm',o.mm,'type="number" required min="1" max="500"')+
 input('Narx (so‘m / kg)','price',o.price||l.price,priceAttrs)+
 '<div class="span" id="calc"></div>',edit?'O‘zgarishni saqlash':'Taklif yaratish',async v=>{
 let id=edit||'BZ-'+Math.max(1001,...db.orders.map(o=>(Number(o.id.split('-')[1])||0)+1))
 requireOk(v.buyer.trim(),'Xaridorni kiriting.');requireOk(grams(v.qty)<=available(db,getLot(v.lot)),'Miqdor qoldiqdan oshgan.')
 let item={id,buyer:v.buyer.trim(),lot:v.lot,qty:grams(v.qty),mm:+v.mm,price:+v.price,note:v.note.trim(),ts:o.ts||stamp(),events:[],sent:0,cancel:false}
 if(await save(d=>{
 if(edit)d.orders[d.orders.findIndex(o=>o.id===edit)]=item;else d.orders.unshift(item)
 record(d,edit?'Taklif yangilandi':'Taklif tayyorlandi',id+' · '+item.buyer+' · '+(edit?o.lot+' '+kg(o.qty)+' '+money(stats(o).invoice)+' → ':'')+v.lot+' · '+kg(item.qty)+' · '+money(stats(item).invoice))},'Taklif saqlandi')){go('orders');detail(id)}
 },edit?`detail('${edit}')`:undefined,true)
 $('form').oninput=e=>{if(e.target.name==='lot')$('form').elements.price.value=getLot(e.target.value)?.price||'';calculate()};calculate()
}
function calculate(){
 let f=$('form').elements,g=grams(f.qty.value),l=getLot(f.lot.value)
 if(!l){$('calc').innerHTML='<p class="warn">Partiyani tanlang va narxni tekshiring.</p>';return}
 $('calc').innerHTML=quality(l,+f.mm.value,g)+lines([['Taklif summasi',money(cost(g,+f.price.value))]])
}
function parseForm(){
 let f=$('form').elements,v=parseRequest(f.note.value,db.lots)
 let matches=db.lots.filter(l=>l.name===v.name&&available(db,l))
 f.qty.value=v.qty;f.mm.value=v.mm
 if(matches.length===1){f.lot.value=matches[0].id;f.price.value=matches[0].price}
 else {if(!f.lot.querySelector('[value=""]'))f.lot.add(new Option('Partiyani tanlang',''),0);f.lot.value='';f.price.value=''}
 $('parseHint').textContent=(matches.length===1?'Nav topildi. ':matches.length?'Bir nechta partiya bor. Partiyani tanlang. ':'Nav aniq topilmadi. Partiyani qo‘lda tanlang. ')+'Miqdor, narx va o‘lchamni tekshiring.'
 calculate()
}
const kinds={pay:'To‘lov',back:'Mahsulot qaytimi',refund:'Pul qaytarish'}
function detail(id){
 const o=getOrder(id),l=getLot(o.lot),a=stats(o),draft=!o.sent&&!o.cancel,s=status(o)
 let actions=[
 draft?shareOrders([o]):'',
 !o.cancel?button('Rasm',`studio('${id}')`,'image','outline'):'',
 draft?button('Tahrirlash',`orderForm('${l.id}','${id}')`,'edit','outline'):'',
 !o.cancel?button('Chop etish / PDF',`printOrder('${id}')`,'print','outline'):'',
 !o.cancel?button('Nusxalash',`copyOffer('${id}')`,'copy','outline'):''
 ].join('')
 popup('#'+id,`<div class="headline"><div><h2>${esc(o.buyer)}</h2><p class="muted">${time(o.ts)}</p></div>${pill(s)}</div>
 <button class="wideitem" onclick="lotDetail('${l.id}')">${product(l)}<span>Kamida ${o.mm} mm</span>${icon('next',16)}</button>
 ${o.note?'<p class="muted">'+esc(o.note)+'</p>':''}
 ${draft?quality(l,o.mm,o.qty):''}
 ${lines([['Buyurtma',kg(o.qty)+' × '+money(o.price)],...(a.returned?[['Qaytim',kg(a.returned)],['Sof miqdor',kg(o.qty-a.returned)]]:[]),[o.cancel?'Bekor qilingan summa':o.sent?'Yakuniy hisob':'Taklif summasi',money(a.invoice)],...(o.sent?[['Sof to‘lov',money(a.paid)],[a.due<0?'Xaridorga qaytarish':'Qarz qoldig‘i',money(Math.abs(a.due))]]:[])])}
 ${draft?`<form id="shipping"><label class="agree"><input type="checkbox" required> ${kg(o.qty)} mahsulot saralandi, diametri va narxi tekshirildi. Jo‘natishni tasdiqlayman.</label><div class="actions foot">${button('Taklifni bekor qilish',`cancelDraft('${id}')`,'','subtle')}<button class="btn primary" ${available(db,l)<o.qty?'disabled':''}>${icon('check',17)}Jo‘natish</button></div></form>`:''}
 ${o.sent?`<div class="actions foot">${a.returned<o.qty?button('Qaytim',`eventForm('${id}','back')`,'history','outline'):''}${a.due!==0?button(a.due>0?'To‘lov kiritish':'Pul qaytarish',`eventForm('${id}','${a.due>0?'pay':'refund'}')`,'wallet','primary'):pill('Hisob yopilgan','green')}</div>`:''}
 <div class="actions tools">${actions}</div>
 ${o.sent?`${o.events.length?button('Oxirgi amalni tuzatish',`undoForm('${id}')`,'history','outline'):''}<h3>Amallar tarixi</h3>${historyList(db.log.filter(e=>e.info.startsWith(id+' · ')))}`:''}`,true)
 if(draft)$('shipping').onsubmit=async e=>{e.preventDefault();if(await save(d=>{let t=d.orders.find(y=>y.id===id);t.sent=stamp();t.snapshot={name:l.name,date:l.date,sample:l.sample,photo:l.photo};record(d,'Saralash tasdiqlandi va jo‘natildi',id+' · '+l.id+' · '+kg(o.qty)+' · '+money(a.invoice))},'Jo‘natish qayd etildi'))detail(id)}
}
function cancelDraft(id){popup('Taklif bekor qilinsinmi?',`<p>#${id} tarixda saqlanadi. Ombor qoldig‘i o‘zgarmaydi.</p><div class="actions foot">${button('Ortga',`detail('${id}')`,'','outline')}${button('Bekor qilish',`cancelNow('${id}')`,'','primary')}</div>`)}
function cancelNow(id){save(d=>{d.orders.find(o=>o.id===id).cancel=true;record(d,'Taklif bekor qilindi',id+' · Bekor qilindi')},'Taklif bekor qilindi')}
function eventForm(id,kind){
 let o=getOrder(id),a=stats(o),back=kind==='back',max=back?(o.qty-a.returned)/1000:Math.abs(a.due)
 form(kinds[kind]+' · '+id,`<div class="span">${lines([['Xaridor',esc(o.buyer)],[back?'Qaytarish mumkin':'Maksimal summa',back?kg(o.qty-a.returned):money(max)]])}</div>`+
 input(back?'Miqdor (kg)':'Summa (so‘m)','value','',`required type="number" min="${back?.001:1}" max="${max}" step="${back?.001:1}"`,'span')+
 `<label class="span">${back?'Qaytarish sababi':'Izoh (ixtiyoriy)'}<textarea name="note" maxlength="800" ${back?'required':''}></textarea></label>
 ${back?'<p class="span muted">Qaytim sotuv qoldig‘iga qo‘shilmaydi. Sifatini tekshirgach, alohida partiya sifatida kiriting.</p>':''}
 <div id="eventResult" class="span"></div><label class="agree span"><input type="checkbox" required>${back?'Mahsulot qaytgani va sababi tasdiqlandi.':kind==='pay'?'Pul olindi.':'Xaridorga pul qaytarildi.'}</label>`,
 'Tasdiqlash',async v=>{
 let value=back?grams(v.value):+v.value
 requireOk(!back||v.note.trim(),'Qaytim sababini kiriting.')
 if(await save(d=>{let t=d.orders.find(t=>t.id===id);t.events.push({kind,value,note:v.note.trim(),ts:stamp()});record(d,kinds[kind],id+' · '+(back?kg(value):money(value))+(v.note.trim()?' · '+v.note.trim():''))},'Saqlandi'))detail(id)
 },`detail('${id}')`)
 $('form').oninput=e=>{let value=+$('form').elements.namedItem('value').value;if(!value||value>max){$('eventResult').innerHTML='';return}
 let after=stats({...o,events:o.events.concat({kind,value:back?grams(value):value})})
 $('eventResult').innerHTML=lines([['Yangi hisob',money(after.invoice)],[after.due<0?'Qaytariladigan pul':'Qoladigan qarz',money(Math.abs(after.due))]])}
}
function undoForm(id){
 const o=getOrder(id),last=o.events.at(-1)
 if(!last)return
 const after=stats({...o,events:o.events.slice(0,-1)})
 const label=kinds[last.kind]+' · '+(last.kind==='back'?kg(last.value):money(last.value))
 form('Oxirgi amalni tuzatish',`<p class="span warn">#${id} · ${label}<br>Bu yozuv hisobdan chiqariladi va tarixda qoladi. To‘g‘ri qiymatni keyin alohida kiriting.</p>
 <div class="span">${lines([['Yakuniy hisob',money(after.invoice)],[after.due<0?'Qaytariladigan pul':'Qoladigan qarz',money(Math.abs(after.due))]])}</div>
 <label class="span">Tuzatish sababi<textarea name="note" required maxlength="400"></textarea></label>`,
 'Hisobdan chiqarish',async v=>{
 requireOk(v.note.trim(),'Tuzatish sababini kiriting.')
 if(await save(d=>{d.orders.find(t=>t.id===id).events.pop();record(d,'Amal hisobdan chiqarildi',id+' · '+label+' · '+v.note.trim())},'Hisob yangilandi'))detail(id)
 },`detail('${id}')`)
}
function docRows(o){
 let l=o.snapshot||getLot(o.lot),a=stats(o)
 return [['Sotuvchi',db.company||'—'],['Xaridor',o.buyer],['Sana',date(o.sent||o.ts,true)],['Partiya',o.lot+' · '+l.name],['Talab','Kamida '+o.mm+' mm'],['Namuna sanasi',date(l.date,true)],['Mos namuna',l.sample.length?l.sample.length+' tadan '+l.sample.filter(x=>x>=o.mm).length+' ta':'O‘lchanmagan'],['Miqdor',kg(o.qty)],['Narx / kg',money(o.price)],...(o.sent?[['Qaytim',kg(a.returned)],...o.events.filter(e=>e.kind==='back').map(e=>['Sabab',e.note])]:[]),['Jami',money(a.invoice)],...(o.sent?[['Sof to‘lov',money(a.paid)],[a.due<0?'Qaytariladigan pul':'Qoldiq',money(Math.abs(a.due))]]:[])]
}
function docTitle(o){return (mode==='demo'?'DEMO · ':'')+(o.sent?'Yakuniy hisob':'Tijorat taklifi')+' #'+o.id}
function printOrder(id){
 let o=getOrder(id),l=o.snapshot||getLot(o.lot)
 $('print').innerHTML=`<h3>BirIz AI</h3><h1>${docTitle(o)}</h1>${lines(docRows(o).map(([k,v])=>[k,esc(v)]))}<p>${o.sent?'Saralash va jo‘natish tasdiqlangan.':'Dastlabki taklif. Saralash va ombor tasdig‘i talab qilinadi.'} Namuna natijasi butun partiya sifatini kafolatlamaydi.</p>${l.photo?`<img src="${esc(l.photo)}" alt="Partiya surati">`:''}`
 const fire=()=>{dlg.close();window.print();detail(id)}
 let img=$('print').querySelector('img');if(img)img.decode().then(fire).catch(()=>fail('Surat ochilmadi.'));else fire()
}
async function copyOffer(id){
 let o=getOrder(id),s=[docTitle(o),...docRows(o).map(r=>r.join(' · ')),o.sent?'Jo‘natish tasdiqlangan.':'Saralash va ombor tasdig‘i talab qilinadi.','Namuna butun partiya sifatini kafolatlamaydi.'].join('\n')
 try{await navigator.clipboard.writeText(s);$('fail').textContent='Matn nusxalandi.'}catch{popup('Matnni nusxalang','<textarea id="txt" rows="14" readonly>'+esc(s)+'</textarea>'+button('Ortga',`detail('${id}')`,'','outline'));$('txt').select()}
}
function quickOrders(arr){return arr.length?arr.map(o=>`<button class="wideitem" onclick="detail('${o.id}')"><span>#${o.id} · ${esc(o.buyer)}</span>${pill(status(o))}${icon('next',16)}</button>`).join(''):empty('Buyurtma yo‘q')}
function alerts(){popup('Bildirishnomalar','<h3>Tasdiq kutilmoqda</h3>'+quickOrders(db.orders.filter(o=>status(o)==='Taklif'))+'<h3>Ochiq hisoblar</h3>'+quickOrders(db.orders.filter(o=>o.sent&&stats(o).due!==0)))}
function searchBox(){
 popup('Qidirish','<input type="search" aria-label="Qidirish" placeholder="Xaridor, nav yoki raqam..." id="q"><div id="found"></div>')
 $('q').oninput=()=>{const q=$('q').value.trim().toLowerCase().replace(/^#/,'')
 $('found').innerHTML='<h3>Partiyalar</h3>'+(db.lots.filter(l=>(l.id+' '+l.name+' '+l.origin).toLowerCase().includes(q)).slice(0,6).map(l=>`<button class="wideitem" onclick="lotDetail('${l.id}')">${product(l)}${kg(available(db,l))}${icon('next',16)}</button>`).join('')||'Topilmadi')+'<h3>Buyurtmalar</h3>'+quickOrders(db.orders.filter(o=>(o.id+' '+o.buyer+' '+o.lot+' '+getLot(o.lot).name).toLowerCase().includes(q)).slice(0,10))}
 $('q').oninput();$('q').focus()
}
function download(name,data,type='application/json'){
 let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data],{type}));a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),20000)
}
function csv(){
 const rows=[['Buyurtma','Sana','Xaridor','Partiya','Nav','Holat','kg','Narx','Qaytim kg','Sof savdo','Sof tushum','Qoldiq'],...db.orders.filter(o=>o.sent).map(o=>{let a=stats(o);return [o.id,day(o.sent),o.buyer,o.lot,getLot(o.lot).name,status(o),o.qty/1000,o.price,a.returned/1000,a.invoice,a.paid,a.due]})]
 download('BirIz-'+mode+'-'+day()+'.csv','\uFEFF'+rows.map(r=>r.map(s=>'"'+(typeof s==='string'&&/^\s*[+@=-]/.test(s)?"'":'')+String(s).replaceAll('"','""')+'"').join(';')).join('\r\n'),'text/csv;charset=utf-8')
}
function settings(){
 menu(false)
 popup('Sozlamalar',`<form id="company">${input('Korxona nomi','company',db.company,'maxlength="80" placeholder="Korxona nomi"')}<div class="foot"><button class="btn primary">Saqlash</button></div></form>
 <h3>Ma’lumotlar</h3><p class="muted">Hozir ${mode==='demo'?'demo rejimi':'shaxsiy ombor'} ochiq. ${inCloud()?'Yozuvlar hisobingizga bog‘langan bulutli omborda saqlanadi. Boshqa qurilmada ham shu hisob bilan kiring.':'Ma’lumot shu brauzerda turadi. Qurilmani almashtirishdan oldin zaxira oling.'}</p>
 <div class="tools actions">${button('Rejimni tanlash','workspace()','switch','outline')}${button('Zaxira yuklash','backup()','download','outline')}</div>
 <label>Zaxiradan tiklash<input type="file" accept=".json" onchange="restore(this.files[0])"></label>
 <p class="muted">Faqat o‘zingiz saqlagan BirIz JSON faylini tanlang. ${inCloud()?'Katalog havolalari va kelgan so‘rovlar zaxiraga kirmaydi. Ular tiklashda almashtirilmaydi.':''}</p>${mode==='demo'?button('Demoni qayta boshlash','resetDemo()','','subtle'):''}<p class="muted">BirIz AI · 7.1 · ${locationName()}</p>${hosted?'<a class="link" href="/signout-with-chatgpt?return_to=%2F" target="_top">Hisobdan chiqish</a>':''}<p></p>`)
 $('company').onsubmit=async e=>{e.preventDefault();let n=e.target.elements.company.value.trim();save(d=>{d.company=n;record(d,'Korxona nomi yangilandi',n)},'Nom saqlandi')}
}
function backup(){download('BirIz-'+mode+'-'+day()+'.json',bad?corruptCopy:JSON.stringify(db))}
async function restore(file){
 if(!file)return
 try{requireOk(file.size<200e6);let d=JSON.parse(await file.text());check(d)
 popup('Zaxiradan tiklash',`<p>${esc(d.company)} · ${d.lots.length} ta partiya va ${d.orders.length} ta buyurtma.</p><p class="warn">Joriy ${mode==='demo'?'demo':'shaxsiy'} ombor ma’lumotlari almashtiriladi. Avval zaxira oling.</p><div class="actions">${button('Zaxira yuklash','backup()','download','outline')}<button class="btn primary" id="restore">Almashtirish</button></div>`)
 $('restore').onclick=async()=>{if(await save(t=>{Object.assign(t,{company:d.company,lots:d.lots,orders:d.orders,log:d.log});record(t,'Zaxira tiklandi',day())},'Zaxira tiklandi'))go('home')}
 }catch{fail('Fayl mos kelmadi. BirIz zaxirasini tanlang.')}
}
function resetDemo(){
 popup('Demo qayta boshlansinmi?',`<p>Demodagi o‘zgarishlar o‘chadi. Shaxsiy ombor o‘zgarmaydi.</p><div class="actions foot">${button('Ortga','settings()','','outline')}<button class="btn primary" id="reset">Qayta boshlash</button></div>`)
 $('reset').onclick=async()=>{if(await save(d=>Object.assign(d,seed()),'Demo yangilandi'))go('home')}
}
function workspace(){
 popup('Ish rejimi',`<p>Demo va shaxsiy ombor alohida saqlanadi. Rejimni almashtirganda yozuvlar saqlanib qoladi.</p>${['demo','real'].map((m,i)=>`<button class="wideitem" onclick="switchMode('${m}')">${icon(i?'store':'grid')}<span>${i?'Mening omborim':'Demo rejimi'}<small>${i?'O‘z partiya va buyurtmalaringiz':'Sinov uchun namunaviy ma’lumotlar'}</small></span>${icon(mode===m?'check':'next')}</button>`).join('')}`)
}
async function switchMode(target){if(writing)return;if(volatile&&!hosted)return fail('Rejimni almashtirish uchun brauzer xotirasiga ruxsat kerak.');clearVision();if(await loadDB(target))go('home')}
function help(){
 menu(false)
 popup('BirIz AI qo‘llanmasi',`<h3>A17 misolini sinash</h3><ol><li>Demo rejimida #BZ-1018 taklifini oching. 20 ta olmadan 17 tasi 70 mm talabiga mos.</li><li>500 kg saralanganini belgilab, jo‘natishni tasdiqlang. Bu faqat ichki qayd, mijozga xabar yuborilmaydi.</li><li>10 kg qaytim va sababini kiriting. Hisob 3 920 000 so‘m bo‘ladi.</li><li>3 000 000 so‘m to‘lov kiriting. Qarz 920 000 so‘m qoladi.</li></ol>
 <h3>O‘z ma’lumotlaringiz bilan ishlash</h3><p>Yuqori paneldan “Mening omborim”ni tanlang. Avval partiya kiriting. So‘ng buyurtma yaratib narx va miqdorni tekshiring. Taklif mahsulotni band qilmaydi. Jo‘natish, to‘lov va qaytimni faqat haqiqatda bo‘lganda tasdiqlang.</p>
 <p>Namuna qo‘lda o‘lchanadi. Matndan ajratish oddiy qoidalarga asoslangan. BirIz Vision rangli yumaloq shakllarni sanaydi. Nav va sifatni aniqlamaydi. Natijalarni tekshiring.</p>
 <p>Hisobni PDF qilish uchun “Chop etish / PDF” orqali brauzerda PDF sifatida saqlashni tanlang. Zaxira nusxasi sozlamalarda.</p>
 ${mode==='demo'&&getOrder('BZ-1018')?button('A17 misolini ochish',"detail('BZ-1018')",'list','primary'):button('Rejimni tanlash','workspace()','switch','primary')}`)
}
window.addEventListener('resize',paintPlot)
window.addEventListener('keydown',e=>{if(e.key==='Escape')menu(false);if(e.key==='/'&&!document.body.classList.contains('front')&&!dlg.open&&!e.target.matches('input, textarea, select')){e.preventDefault();searchBox()}})
dlg.addEventListener('click',e=>{if(e.target===dlg){const r=dlg.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dlg.close()}})
const ready=boot()
