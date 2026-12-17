'use strict';
const $=id=>document.getElementById(id),dlg=$('popup'),main=$('main')
const pages={home:['grid','Bosh sahifa'],stock:['box','Ombor'],orders:['bag','Buyurtmalar'],billing:['wallet','Hisob-kitob'],report:['chart','Hisobotlar'],history:['history','Faoliyat tarixi']}
let page='home',range=7,metric='sales',filter='',query='',db,mode,revision,volatile=false,bad=false
let timer
const key=()=> 'biriz-v1-'+mode
function toast(s){$('toast').textContent=s;$('toast').classList.add('show');clearTimeout(timer);timer=setTimeout(()=>$('toast').classList.remove('show'),3500)}
function loadDB(target){
 revision=null;volatile=false;
 bad=false;mode=target
 try{
  localStorage.setItem('biriz-mode',mode)
  revision=localStorage.getItem(key())
  db=revision?JSON.parse(revision):mode==='demo'?seed():blank()
  check(db)
  if(!revision){revision=JSON.stringify(db);localStorage.setItem(key(),revision)}
 }catch(e){if(revision!==null&&localStorageAvailable()){bad=true;db=blank()}else{volatile=true;db=mode==='demo'?seed():blank()}}
}
function localStorageAvailable(){try{localStorage.setItem('biriz-test','1');localStorage.removeItem('biriz-test');return true}catch{return false}}
function save(fn,message){
 try{
  requireOk(!bad,'Saqlangan ma’lumotlarni o‘qib bo‘lmadi.')
  let next=JSON.parse(JSON.stringify(db));fn(next);check(next)
  if(!volatile){
   if(localStorage.getItem(key())!==revision){dlg.close();loadDB(mode);render();throw Error('Boshqa oynada o‘zgarish bo‘ldi. Qayta tekshiring.')}
   let value=JSON.stringify(next);localStorage.setItem(key(),value);revision=value
  }
  db=next;dlg.close();render();toast(message);return true
 }catch(e){fail(e.name==='QuotaExceededError'?'Brauzer xotirasi to‘ldi. Saqlanmadi. Surat hajmini kamaytiring.':e.message);return false}
}
function fail(s){if(dlg.open&&$('fail')){$('fail').textContent=s;$('fail').scrollIntoView({block:'nearest'})}else toast(s)}
function menu(on){document.body.classList.toggle('open',on)}
function go(p,f=''){page=p;filter=f;query='';dlg.close();menu(false);render();window.scrollTo(0,0)}
function button(s,act,key='',cls=''){return `<button type="button" class="btn ${cls}" onclick="${act}">${key?icon(key,18):''}${s}</button>`}
function smallButton(title,key,act){return `<button type="button" class="small" aria-label="${title}" title="${title}" onclick="${act}">${icon(key,20)}</button>`}
function empty(msg,action=''){return `<div class="empty">${icon('box',32)}<span>${msg}</span>${action}</div>`}
function popup(title,html,wide=false){
 dlg.className=wide?'wide':''
 dlg.innerHTML=`<div class="pophead"><h2 id="popTitle">${title}</h2>${smallButton('Yopish','x','dlg.close()')}</div><div class="content">${html}<div id="fail" role="alert"></div></div>`
 if(!dlg.open)dlg.showModal()
 dlg.scrollTop=0
}
function options(entries,sel){return entries.map(([v,s])=>`<option value="${esc(v)}" ${v==sel?'selected':''}>${esc(s)}</option>`).join('')}
function render(){
 const a=summary(db)
 $('nav').innerHTML=`<button class="logo" onclick="go('home')">${logo}BirIz <em>AI</em></button>
 <nav>${Object.entries(pages).map(([k,[i,t]],j)=>(j===0?'<h4>Asosiy</h4>':j===4?'<h4>Tahlil</h4>':'')+`<button class="${page===k?'active':''}" onclick="go('${k}')">${icon(i,21)}${t}</button>`).join('')}
 <div class="sep"></div><button onclick="settings()">${icon('settings')}Sozlamalar</button><button onclick="help()">${icon('help')}Yordam</button></nav>
 ${fields()}`
 $('top').innerHTML=`<button class="small mobile" aria-label="Menyu" onclick="menu(true)">${icon('menu',24)}</button>
 <button class="global" onclick="searchBox()">${icon('search')}<span>Buyurtma yoki partiya qidirish...</span><kbd>/</kbd></button>
 <div class="end flex"><button class="badge" onclick="workspace()">${icon('store',16)}<span>${mode==='demo'?'Demo rejimi':'Mening omborim'}</span>${icon('down',14)}</button><button class="bell" onclick="alerts()" aria-label="Bildirishnomalar">${icon('bell',22)}${a.due||a.credit||db.orders.some(o=>status(o)==='Taklif')?'<i></i>':''}</button><button class="profile" onclick="settings()"><b>B</b><span>Profil</span>${icon('down',16)}</button></div>`
 const actions=page==='home'||page==='orders'?[page==='home'?button('Partiya qo‘shish','lotForm()','box','outline'):'',button('Yangi buyurtma','orderForm()','plus','primary')].join(''):page==='stock'?button('Partiya qo‘shish','lotForm()','plus','primary'):page==='billing'||page==='report'?button('CSV yuklash','csv()','download','outline'):''
 main.innerHTML=`${bad||volatile?'<p class="warn">'+(bad?'Ma’lumotlar shikastlangan. Asl nusxani sozlamalardan yuklab oling.':'Brauzer xotirasi yopiq. Ma’lumotlar faqat sahifa yopilguncha saqlanadi.')+'</p>':''}<div class="heading"><div><h1>${pages[page][1]}</h1><div class="subdate">${icon('cal',16)}${date(stamp(),true)}, ${weekdays[new Date().getDay()].toLowerCase()}</div></div><div class="actions">${actions}</div></div>
 ${page==='home'||page==='report'?cards(a)+charts()+(page==='home'?`<section class="card"><div class="cap"><h2>So‘nggi buyurtmalar</h2><button class="link" onclick="go('orders')">Barchasini ko‘rish ${icon('next',15)}</button></div>${orderTable(db.orders.slice(0,5))}</section>`:report(a)):page==='history'?historyPage():page==='billing'?finance(a)+listPage():listPage()}`
 if($('plot'))paintPlot()
 if($('list'))refreshList()
}
function cards(a){
 let items=[['box','Ombordagi mahsulot',fmt(a.weight/1000),'kg','stock',inventory(db).length+' xil nav','Jami qoldiq'],['bag','Buyurtmalar',a.orders,'ta','orders',db.orders.filter(o=>o.sent).length+' ta jo‘natilgan','Jami'],['wallet','Tushum',fmt(a.paid),'so‘m','billing','Olingan to‘lovlar','Jami'],['clock','Qarzdorlik',fmt(a.due),'so‘m','billing',db.orders.filter(o=>o.sent&&stats(o).due>0).length+' ta buyurtma','Qoldiq']]
 return `<div class="cards">${items.map(([i,label,n,u,p,s],j)=>`<button class="card metric m${j}" onclick="go('${p}'${j===3?",'due'":''})"><span class="metricname"><i>${icon(i,20)}</i>${label}</span><strong>${n} <small>${u}</small></strong><span class="meta">${s}</span></button>`).join('')}</div>`
}
const colors=['#0d9164','#74c999','#f6ba54','#779ae4','#9963cb','#e77787','#3ab4bb','#a9b4c5']
function charts(){
 let items=inventory(db),total=sum(items,t=>t[1]),offset=0
 if(items.length>6)items=[...items.slice(0,5),['Boshqa',sum(items.slice(5),t=>t[1])]]
 return `<div class="charts"><section class="card sales"><div class="cap"><h2>Savdo dinamikasi</h2><select aria-label="Davr" onchange="range=+this.value;paintPlot()">${options([[7,'Oxirgi 7 kun'],[14,'Oxirgi 14 kun'],[30,'Oxirgi 30 kun']],range)}</select></div><div class="legend"><button class="${metric==='sales'?'sel':''}" onclick="metric='sales';render()">Savdo</button><button class="${metric==='payments'?'sel':''}" onclick="metric='payments';render()">Tushum</button><span>mln so‘m</span></div><div id="plot"></div></section>
 <section class="card stock"><div class="cap"><h2>Ombor tarkibi</h2>${smallButton('Omborni ochish','next',"go('stock')")}</div>
 ${!total?empty('Omborda mahsulot yo‘q',button('Partiya qo‘shish','lotForm()','plus','outline')):`<div class="donutrow"><div class="donut" style="--n:${fmt(total/1000).length}"><svg viewBox="0 0 120 120" role="img" aria-label="Ombordagi navlar ulushi">${items.map(([n,v],j)=>{let part=v/total*100;const slice=`<circle cx="60" cy="60" r="51" pathLength="100" fill="none" stroke="${colors[j]}" stroke-width="15" stroke-dasharray="${items.length>1?part-Math.min(.55,part*.12):100} 100" stroke-dashoffset="${-offset}" transform="rotate(-90 60 60)"><title>${esc(n)} · ${kg(v)}</title></circle>`;offset+=part;return slice}).join('')}</svg><div><strong>${fmt(total/1000)}</strong><span>kg</span></div></div>
 <div class="stocklist">${items.map(([n,v],j)=>`<div><i style="background:${colors[j]}"></i><span>${esc(n)}</span><b>${kg(v)}</b></div>`).join('')}</div></div>`}
 </section></div>`
}
function dataSeries(){
 return Array.from({length:range},(_,j)=>{let t=ago(range-j-1),iso=day(t),v=0
 for(let o of db.orders)if(o.sent){
  if(metric==='sales'){if(day(o.sent)===iso)v+=stats(o).invoice}
  else for(let e of o.events)if(day(e.ts)===iso&&e.kind!=='back')v+=(e.kind==='pay'?1:-1)*e.value
 }
 return {d:new Date(t).getDate()+' '+months[new Date(t).getMonth()].slice(0,3),v}})
}
function paintPlot(){
 let el=$('plot');if(!el)return
 let data=dataSeries(),w=el.clientWidth,h=el.clientHeight,pad=26,bottom=h-31
 if(!w)return
 let vals=data.map(x=>x.v/1e6),span=Math.max(.001,Math.max(...vals)-Math.min(0,...vals))/4,scale=10**Math.floor(Math.log10(span))
 let step=[1,1.5,2,2.5,3,4,5,6,8,10].map(x=>x*scale).find(v=>v>=span)||10*scale
 let lo=Math.floor(Math.min(0,...vals)/step),hi=Math.max(lo+4,Math.ceil(Math.max(...vals)/step)),y=v=>bottom-(bottom-11)*(v/step-lo)/(hi-lo),txt=n=>fmt(+n.toFixed(3))
 pad=Math.max(pad,Math.max(txt(lo*step).length,txt(hi*step).length)*8+6)
 let x=i=>pad+i*(w-pad-21)/(range-1),line='M'+x(0)+' '+y(vals[0]),color=metric==='sales'?'#109a6d':'#5088da'
 for(let j=1;j<range;j++){let d=(x(j)-x(j-1))*.43;line+=` C${x(j-1)+d} ${y(vals[j-1])},${x(j)-d} ${y(vals[j])},${x(j)} ${y(vals[j])}`}
 let gap=Math.ceil(range/(w>460?7:4))
 el.innerHTML=`<svg width="100%" height="100%" aria-label="Kunlik ${metric==='sales'?'savdo':'tushum'}"><defs><linearGradient id="area" x1="0" x2="0" y1="0" y2="1"><stop stop-color="${color}" stop-opacity=".23"/><stop offset="1" stop-color="${color}" stop-opacity=".012"/></linearGradient></defs>
 ${Array.from({length:hi-lo+1},(_,j)=>`<text x="0" y="${y((j+lo)*step)+4}">${txt((j+lo)*step)}</text><path d="M${pad} ${y((j+lo)*step)}H${w-20}" stroke="#e4ebe7" stroke-dasharray="4 4"/>`).join('')}
 <path d="${line} L${x(range-1)} ${y(0)} H${x(0)} Z" fill="url(#area)"/><path d="${line}" fill="none" stroke="${color}" stroke-width="3"/>
 ${data.map(({d,v},j)=>`${j===range-1||(!(j%gap)&&range-1-j>=gap*.7)?`<text x="${x(j)}" y="${h-5}" text-anchor="middle">${d}</text>`:''}<circle cx="${x(j)}" cy="${y(v/1e6)}" r="${range===7?4.2:2.5}" fill="white" stroke="${color}" stroke-width="2.5"/>`).join('')}</svg><div class="tip" hidden></div>`
 el.onpointermove=el.onpointerdown=e=>{let j=Math.max(0,Math.min(range-1,Math.round((e.clientX-el.getBoundingClientRect().left-pad)/(x(1)-pad)))),a=el.lastChild;a.hidden=false;a.textContent=data[j].d+' · '+money(data[j].v);a.style.left=Math.max(0,Math.min(w-a.offsetWidth,x(j)-a.offsetWidth/2))+'px';a.style.top=Math.max(-24,y(vals[j])-44)+'px'}
 el.onpointerleave=()=>el.lastChild.hidden=true
}
const stateClass={'To‘langan':'green','Taklif':'blue','Qisman':'orange','Kutilmoqda':'red','Pul qaytarish':'red','Qaytarilgan':'gray','Bekor qilingan':'gray'}
function pill(s,cls=stateClass[s]){return `<span class="pill ${cls}">${s}</span>`}
function table(head,rows){rows=rows.map(r=>{let k=0;return r.replace(/<td(?=[ >])/g,()=>'<td data-col="'+head[k++]+'"')});return `<div class="scroll"><table><thead><tr>${head.map(h=>'<th>'+h+'</th>').join('')}</tr></thead><tbody>${rows.join('')}</tbody></table></div>`}
function product(l){return `<div class="product">${fruit(l)}<div>${esc(l.name)}<small>${esc(l.id)}</small></div></div>`}
function orderTable(arr){
 const bill=page==='billing'
 return !arr.length?empty('Buyurtma topilmadi'):table(bill?['Buyurtma','Xaridor','Jami','To‘langan','Qoldiq','Holati','']:['Buyurtma','Xaridor','Mahsulot','Miqdor','Summa','Holati',''],arr.map(o=>{
 let l=getLot(o.lot),a=stats(o)
 return `<tr onclick="detail('${o.id}')"><td><button class="id">#${o.id}</button><small>${date(o.ts)}</small></td><td>${esc(o.buyer)}</td>${bill?`<td>${money(a.invoice)}</td><td>${money(a.paid)}</td><td>${money(a.due)}</td>`:`<td>${product(l)}</td><td>${kg(o.qty-a.returned)}</td><td class="amount">${money(a.invoice)}</td>`}<td>${pill(status(o))}</td><td>${icon('next',17)}</td></tr>`}))
}
function lotTable(arr){return !arr.length?empty('Partiya topilmadi'):table(['Partiya','Manba','Qabul','Qoldiq','Narx / kg','Namuna',''],arr.map(l=>`<tr onclick="lotDetail('${l.id}')"><td><button class="id">${product(l)}</button></td><td>${esc(l.origin||'—')}</td><td>${kg(l.weight)}</td><td>${kg(available(db,l))}</td><td>${money(l.price)}</td><td>${l.sample.length?l.sample.length+' dona':'Kiritilmagan'}</td><td>${icon('next',17)}</td></tr>`))}
function listPage(){
 let f=page==='stock'?[['yes','Qoldiq bor'],['no','Tugagan']]:page==='billing'?[['due','Qarzdorlar'],['To‘langan','To‘langan'],['Pul qaytarish','Pul qaytarish']]:Object.keys(stateClass).map(k=>[k,k])
 return `<section class="card"><div class="cap filters"><label class="inputsearch">${icon('search',18)}<input type="search" aria-label="Ro‘yxatdan qidirish" placeholder="Qidirish..." oninput="query=this.value;refreshList()" value="${esc(query)}"></label><select aria-label="Holati" onchange="filter=this.value;refreshList()">${options([['','Barchasi'],...f],filter)}</select></div><div id="list"></div></section>`
}
function hits(s){return s.toLowerCase().includes(query.toLowerCase().trim().replace(/^#/,''))}
function refreshList(){
 $('list').innerHTML=page==='stock'?lotTable(db.lots.filter(l=>hits(l.id+' '+l.name+' '+l.origin)&&(!filter||(filter==='yes')===(available(db,l)>0)))):orderTable(db.orders.filter(o=>(page!=='billing'||o.sent)&&hits(o.id+' '+o.buyer+' '+o.lot+' '+getLot(o.lot).name)&&(!filter||(filter==='due'?o.sent&&stats(o).due>0:status(o)===filter))))
}
function lines(arr){return `<div class="lines">${arr.map(([k,v])=>`<div><span>${k}</span><b>${v}</b></div>`).join('')}</div>`}
function report(a){return `<section class="card inset"><h2>Umumiy hisobot</h2>${lines([['Jo‘natilgan mahsulotning sof summasi',money(a.net)],['Qaytgan mahsulot',kg(a.returned)],['Mijozlarga qaytariladigan pul',money(a.credit)],['Jo‘natilgan buyurtmalar',db.orders.filter(o=>o.sent).length]])}<p class="muted">Savdo qaytimlar chegirilgach, jo‘natilgan kunga yoziladi. Tushum pul kirgan yoki qaytarilgan kunda hisoblanadi. Davr filtri faqat grafikni o‘zgartiradi.</p></section>`}
function finance(a){return `<section class="card inset">${lines([['Sof tushum',money(a.paid)],['Olinadigan qarz',money(a.due)],['Xaridorga qaytarish kerak',money(a.credit)]])}</section>`}
function historyList(entries){return entries.length?entries.map(e=>`<div class="event"><i>${icon('history',18)}</i><div><b>${esc(e.label)}</b><p>${esc(e.info)}</p></div><small>${time(e.ts)}</small></div>`).join(''):empty('Hozircha yozuvlar yo‘q')}
function historyPage(){return `<section class="card inset">${historyList(db.log)}</section>`}
