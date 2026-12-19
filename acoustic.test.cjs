const fs=require('node:fs'),assert=require('node:assert/strict'),{spawnSync}=require('node:child_process')
const {soundLibrary,unpackSound,localSpeech,matchSound,speechExample}=new Function(['sound','acoustic','example'].map(n=>fs.readFileSync('src/'+n+'.js','utf8')).join('\n')+';return {soundLibrary,unpackSound,localSpeech,matchSound,speechExample}')()
assert.equal(soundLibrary.filter(([s])=>!!s).length,37)
for(const [label,...refs] of soundLibrary){
 assert.equal(refs.length,3)
 const [first]=matchSound(unpackSound(refs[0]),soundLibrary)
 assert.equal(first.phrase,label)
 assert.equal(first.distance,0)
}
assert.equal(localSpeech(new Float32Array(16000)),'')
assert.equal(localSpeech(new Float32Array(16000*13)),'')
assert.equal(localSpeech(Float32Array.from({length:32000},(_,i)=>Math.sin(i*.2))),'')
const audio=Buffer.from(speechExample.split(',')[1],'base64')
assert.equal(audio.toString('ascii',0,4),'OggS')
const wav=spawnSync('ffmpeg',['-loglevel','error','-i','pipe:0','-ar','16000','-ac','1','-f','f32le','pipe:1'],{input:audio})
if(wav.error?.code==='ENOENT')console.log('SKIP: install FFmpeg to decode the actual Ogg trial audio.')
else{
 assert.equal(wav.status,0)
 const pcm=new Float32Array(wav.stdout.buffer,wav.stdout.byteOffset,wav.stdout.length/4)
 const expected='yetmish millimetr. namunada kamida uchta qizil olma'
 assert.equal(localSpeech(pcm),expected)
 const quieter=new Float32Array(pcm.length+16000)
 quieter.set(pcm.map(v=>v*.42),6400)
 assert.equal(localSpeech(quieter),expected)
 console.log('PASS: decoded synthetic Uzbek example and gain/padding variation. Live voice accuracy is not measured.')
}
console.log('PASS: vocabulary integrity, silence, duration and sine-wave rejection.')
