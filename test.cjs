const fs=require('node:fs'),assert=require('node:assert/strict')
const api=new Function(fs.readFileSync('src/model.js','utf8')+'; return {seed,blank,check,stats,available,inventory,summary,parseRequest,status,cost,grams}')()
const {seed,blank,check,stats,available,inventory,summary,parseRequest,status,cost,grams}=api
check(blank());let d=seed();check(d)
let a=d.orders[0],l=d.lots[0]
assert.equal(l.sample.filter(x=>x>=a.mm).length,17)
assert.equal(available(d,l),620000)
a.sent=Date.now();assert.equal(available(d,l),120000)
assert.equal(stats(a).invoice,4000000)
const add=(kind,value,note='sinov')=>a.events.push({kind,value,note,ts:Date.now()})
add('back',10000);check(d);assert.equal(stats(a).invoice,3920000)
add('pay',3000000);check(d);assert.equal(stats(a).due,920000)
add('pay',920001);assert.throws(()=>check(d));a.events.pop()
add('pay',920000);check(d);assert.equal(status(a),'To‘langan')
add('back',500000);assert.throws(()=>check(d));a.events.pop()
add('back',10000);check(d);assert.equal(stats(a).due,-80000)
add('refund',80000);check(d);assert.equal(stats(a).due,0)
a.events.pop();check(d);assert.equal(stats(a).due,-80000)
assert.equal(available(d,l),120000)
assert.equal(summary(d).net,summary(d).paid+summary(d).due-summary(d).credit)
l.weight=499999;assert.throws(()=>check(d));l.weight=620000
d.lots.push(l);assert.throws(()=>check(d));d.lots.pop()
check(JSON.parse(JSON.stringify(d)))
assert.deepEqual(parseRequest('1 500 kg Gala, 70 mm',d.lots),{qty:1500,mm:70,name:'Gala'})
assert.deepEqual(parseRequest('Gala 20 kg, 50 kg Golden 70-75 mm',d.lots),{qty:'',mm:'',name:''})
for(let n=0;n<30;n++){
 let g=78591+n*12267,p=14400+n*35,r=3010+n,paid=85702
 let o={qty:g,price:p,events:[{kind:'pay',value:paid},{kind:'back',value:r}]}
 let expected=Number((BigInt(g-r)*BigInt(p)+500n)/1000n)
 assert.equal(stats(o).due,expected-paid)
}
console.log('PASS: A17, payment, refund, validation, backup, parser, 30 synthetic invoices.')
