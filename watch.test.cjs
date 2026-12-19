const fs=require('node:fs'),assert=require('node:assert/strict')
const code=fs.readFileSync('src/watch.js','utf8')
const {salesWatch,mailChanged}=new Function('hosted',code+'\nreturn {salesWatch,mailChanged}')(false)
const data={orders:[{state:'new',created:1,handled:0}],links:[{expires:10000}]}
const n={total:1,n:1,latest:1,handled:0,links:1,checked:6000}
assert.equal(mailChanged(data,n),false)
for(const patch of [{total:2},{n:0},{latest:2},{handled:4},{links:0},{checked:10000}])assert.equal(mailChanged(data,{...n,...patch}),true)
async function test(){
 let view={key:'one',node:{}},resolve,reject,count=0,applied=0,errors=0
 const poll=salesWatch({read:()=>view,fetchData:()=>{count++;return new Promise((ok,no)=>{resolve=ok;reject=no})},apply:()=>applied++,problem:()=>errors++})
 let promise=poll(true)
 await poll(true)
 assert.equal(count,1)
 view={key:'two',node:view.node}
 resolve({})
 await promise
 assert.equal(applied,0)
 promise=poll(true)
 view={key:'two',node:{}}
 resolve({})
 await promise
 assert.equal(applied,0)
 const saved=view
 promise=poll(true)
 view=null
 reject(Error())
 await promise
 await poll(true)
 assert.equal(count,3)
 assert.equal(errors,0)
 view=saved
 promise=poll(true)
 reject(Error())
 await promise
 assert.equal(errors,1)
 promise=poll(true)
 resolve({})
 await promise
 await poll()
 assert.equal(applied,1)
 assert.equal(count,5)
 console.log('PASS: auto refresh, account switch, detached nodes, hidden tabs, network retry, unchanged inbox and concurrent refresh.')
}
test().catch(e=>{console.error(e);process.exitCode=1})
