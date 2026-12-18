const fs=require('node:fs'),assert=require('node:assert/strict')
const code=['model','engine','brief'].map(n=>fs.readFileSync('src/'+n+'.js','utf8')).join('\n')
const {seed,blank,check,summary,tradePlan,tradeRead,tradeSave,tradeDocument,tradeReply,reviseTrade}=new Function(code+';return {seed,blank,check,summary,tradePlan,tradeRead,tradeSave,tradeDocument,tradeReply,reviseTrade}')()
const db=seed(),read=t=>tradeRead(t,db.lots)
const ask=(t,prev)=>reviseTrade(read(t),t,prev)
const original=summary(db)
const run=({items,mm})=>tradePlan(db,items,mm)
const scenarios=[
 '1 tonna Gala va 200 kg Golden, kamida 70 mm',
 'Bir tonna Gala va ikki yuz kilo Golden, yetmish millimetr',
 'бир тонна гала ва икки юз кг голден керак, етмиш мм',
 '1 т Гала и 200 кг Голден, 70 мм',
 'Гала одна тонна, Голден двести килограммов, семьдесят миллиметров',
 'Gala 1 000 kg, Golden 10 quti. 70 mm',
 '1000kg Gala,0,2 t Golden 70mm'
]
for(const phrase of scenarios){
 const parsed=read(phrase)
 assert.equal(parsed.intent,'quote',phrase)
 assert.deepEqual(parsed.items.map(({name,qty})=>[name,qty]),[['Gala',1000000],['Golden',200000]],phrase)
 assert.equal(parsed.mm,70)
 const result=run(ask(phrase))
 assert.equal(result.weight,1200000)
 assert.equal(result.total,9500000)
 assert.deepEqual(result.rows[0].plan.rows.map(r=>r.g),[820000,180000])
 assert.match(tradeReply(result,true),/9 500 000 сум/)
}
for(const [text,kind] of [['Gala necha pul?','price'],['salom','help'],['Kim qarzdor?','truck'],['Omborda Gala qancha?','crate'],['Suv sarfi','water'],['Olmalarni sana','vision'],['Tender uchun 1 t Gala','tender'],['qadoq xarajati','calc'],['500 kg','manual'],['Narxi qancha?','manual']])assert.equal(read(text).intent,kind,text)
assert.equal(run(ask('ikkita quti Fuji')).total,380000)
assert.equal(run(ask('1,25 t Гала, 2 ящика Фуджи')).weight,1290000)
assert.equal(ask('Gala 150kg').assumed,true)
assert.equal(ask('O‘ttiz besh kg Golden').items[0].qty,35000)
assert.equal(ask('Gala yarim tonna').items[0].qty,500000)
const a=ask(scenarios[0]),b=ask('Goldenni 350 kg qil',a),c=ask('2 quti Fuji qo‘sh',b)
assert.equal(run(a).total,9500000)
assert.equal(run(b).total,10625000)
assert.equal(run(c).total,11005000)
assert.equal(run(ask('Galaga 20 kg qo‘sh',a)).total,9660000)
assert.equal(run(ask('350 kg qil',ask('Gala 150kg'))).total,2800000)
assert.equal(run(ask('80 mm qil',a)).short,true)
assert.throws(()=>ask('350 kg qil',a))
for(const t of ['100-200 kg Gala','Gala 1 000 kg va 1 t Gala','100 kg Fuji va 50 kg nok','1 quti Golden, 80 mm va 60 mm','Gala -50 kg','0,1 quti Gala','0 kg Golden','Gala 100 kg emas','Gala 200 kg 7500 so‘mdan','Qancha?', '1 t Gala 501 mm'])assert.ok(read(t).error,t)
const short=ask('1 t Gala va 2 tonna Fuji')
assert.equal(run(short).total,null)
assert.throws(()=>tradeReply(run(short)))
assert.throws(()=>tradeSave(db,short.items,short.mm,'Namuna'))
assert.throws(()=>tradeSave(db,a.items,a.mm,' '))
assert.throws(()=>tradePlan(blank(),a.items,a.mm))
assert.deepEqual(summary(db),original)
const orders=tradeSave(db,b.items,b.mm,'Namuna')
assert.equal(orders.length,3)
assert.equal(summary(db).weight,original.weight)
assert.equal(new Set(orders.map(o=>o.id)).size,3)
check(db)
for(const [filename,prefix] of [['demo.srt','1\n'],['demo.vtt','WEBVTT\n\n']]){
 const s=tradeDocument(prefix+'00:00:01,000 --> 00:00:04,000\r\n<b>1 tonna Gala</b>\r\n\r\n2\r\n00:00:05,000 --> 00:00:07,500\r\n200 kg Golden, 70 mm',filename)
 assert.equal(s,'1 tonna Gala\n200 kg Golden, 70 mm')
 assert.equal(run(ask(s)).total,9500000)
}
assert.equal(tradeDocument('  Salom!\r\nGala 400 kg','demo.TXT'),'Salom!\nGala 400 kg')
assert.throws(()=>tradeDocument('test','a.pdf'))
assert.throws(()=>tradeDocument('test','a.vtt'))
console.log('PASS: local Uzbek and Russian order parsing, follow-ups, reply totals, short stock, draft isolation and TXT/SRT/VTT transcripts.')
