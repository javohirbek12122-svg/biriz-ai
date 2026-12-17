const assert=require('node:assert/strict'),fs=require('node:fs')
const count=new Function(fs.readFileSync('src/detect.js','utf8')+';return countApples')()
function scene(width,height,circles){
 const data=new Uint8ClampedArray(width*height*4).fill(247)
 for(const [x,y,r,rgb] of circles)
 for(let i=Math.max(0,x-r);i<Math.min(x+r,width);i++)for(let j=Math.max(0,y-r);j<Math.min(y+r,height);j++)
 if(Math.hypot(i-x,j-y)<r)data.set(rgb,4*(j*width+i))
 return {width,height,data}
}
const red=[230,40,35],green=[98,154,39],yellow=[235,184,50]
const im=scene(300,160,[[36,70,28,red],[98,70,30,yellow],[155,70,30,green],[248,90,38,red],[3,2,2,red]])
assert.equal(count(im).length,4)
assert.equal(count(im,'red').length,2)
assert.equal(count(im,'green').length,1)
assert.equal(count(im,'yellow').length,1)
assert.equal(count(scene(90,120,[])).length,0)
assert.equal(count(scene(100,140,[[40,40,24,[32,38,209]]])).length,0)
assert.equal(count(scene(90,90,[[50,45,20,red]])).length,1)
assert.equal(count(scene(200,200,[[100,100,8,red]]),'all',12).length,0)
// Shadowed edge of a yellow apple used to register red centres.
const rim=scene(240,160,[[70,80,60,[199,129,21]],[70,80,42,yellow],[186,81,41,red]])
assert.equal(count(rim,'red').length,1)
assert.equal(count(rim,'yellow').length,1)
assert.equal(count(rim,'all').length,2)
console.log('Vision passed 11 synthetic checks. These are not accuracy measurements.')
