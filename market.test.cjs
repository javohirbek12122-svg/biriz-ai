const fs=require('node:fs'),assert=require('node:assert/strict')
const code=['model','engine','scene','market'].map(n=>fs.readFileSync('src/'+n+'.js','utf8')).join('\n').split('const market=')[0]
const {seed,blank,check,summary,stats,basketSummary,basketDrafts,marketFrame,cameraFrames,sceneSources}=new Function(code+';return {seed,blank,check,summary,stats,basketSummary,basketDrafts,marketFrame,cameraFrames,sceneSources}')()

// One basket can contain different apples. Only confirmed shipments reduce stock.
const d=seed(),start=summary(d),cart=[2,1,0,0]
const quote=basketSummary(d,cart)
assert.equal(quote.totalBoxes,3)
assert.equal(quote.total,470000)
assert.equal(quote.short,false)
assert.deepEqual(quote.rows.map(r=>r.params.qty),[40000,20000])
assert.equal(basketSummary(d,[1,1,1,1]).total,680000)
assert.deepEqual(summary(d),start)
assert.equal(basketSummary(blank(),cart).short,true)
assert.equal(basketSummary(d,cart,77).short,true)
assert.equal(basketSummary(d,[72,0,0,0]).short,false)
assert.equal(basketSummary(d,[73,0,0,0]).short,true)
for(const bad of [[1,0,0,25],[0,0,0,0],[-1,1,0,0],[1.5,0,0,0],[]]){
 assert.throws(()=>basketDrafts(d,bad,65,'Sinov'))
}
assert.throws(()=>basketDrafts(d,cart,0,'Sinov'))
assert.throws(()=>basketDrafts(d,cart,65,' '))
assert.deepEqual(summary(d),start)
const drafts=basketDrafts(d,cart,65,'Sinov')
assert.equal(drafts.length,2)
assert.equal(new Set(drafts.map(o=>o.id)).size,2)
assert.equal(drafts.reduce((s,o)=>s+stats(o).invoice,0),quote.total)
assert.equal(summary(d).weight,start.weight)
check(d)
drafts[0].sent=Date.now()
assert.equal(summary(d).weight,start.weight-40000)
const split=basketDrafts(d,[50,1,0,0],70,'Sinov')
assert.equal(split.length,3)
assert.equal(split[0].offer,split[1].offer)
assert.ok(!split[2].offer)
check(d)
const unpriced=seed()
for(const l of unpriced.lots)l.price=0
assert.equal(basketSummary(unpriced,cart).short,true)
assert.throws(()=>basketDrafts(unpriced,cart,65,'Sinov'))

// A single timeline is evaluated in either direction. Panning never exposes the edge.
for(const file of sceneSources)assert.ok(fs.statSync(file).size>0,file)
for(const [w,h] of [[320,568],[390,860],[600,770],[760,350],[1024,630],[1440,800],[2048,1152]]){
 for(let i=0;i<=6;i++){
  const [f]=cameraFrames(i,w,h,0,0)
  assert.equal(f.id,i);assert.equal(f.alpha,1)
  if(i>=2)for(const delta of [-1,0,1]){
   const r=marketFrame(i,w,h,delta,.008*delta)
   assert.ok(r.x<=1e-6&&r.x+r.w>=w-1e-6&&r.y<=0&&r.y+r.h>=h)
  }
 }
 for(let i=600;i>=0;i--){
  const frames=cameraFrames(i/100,w,h,0,0)
  for(const {id,rect,alpha} of frames){
   assert.ok(sceneSources[id]&&alpha>=0&&alpha<=1)
   assert.ok(Object.values(rect).every(Number.isFinite)&&rect.w>0&&rect.h>0)
  }
 }
 assert.ok(cameraFrames(1.25,w,h,0,0).some(f=>f.id===11&&f.alpha>0))
}
console.log('PASS: 4 varieties, price and sample limits, multi-lot basket, stock invariants, assets and camera geometry at 7 screen sizes.')
