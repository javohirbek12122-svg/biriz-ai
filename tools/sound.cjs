const fs=require('node:fs')
const {soundParts}=new Function(fs.readFileSync('src/acoustic.js','utf8')+';return {soundParts}')()
function pack(value){
 const buff=Buffer.from(value,'base64')
 const pcm=Float32Array.from(new Int16Array(buff.buffer,buff.byteOffset,buff.length/2),x=>x/32768)
 const parts=soundParts(pcm)
 if(parts.length!==1)throw Error('Training phrase must fit one segment')
 const bytes=[]
 for(const row of parts[0])for(let j=0;j<12;j+=2)bytes.push((row[j]+7)*16+row[j+1]+7)
 return Buffer.from(bytes).toString('base64')
}
const table=JSON.parse(fs.readFileSync(0,'utf8')).map(([label,...sounds])=>JSON.stringify([label,...sounds.map(pack)]))
fs.writeFileSync('src/sound.js',"'use strict'\n// Synthetic templates. Regenerate with python tools/speech.py.\nconst soundLibrary=[\n"+table.join(',\n')+'\n]\n')
