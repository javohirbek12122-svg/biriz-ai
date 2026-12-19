'use strict'
// Small-vocabulary Uzbek fallback. 16 kHz PCM -> 25 ms frames -> 24 mel
// bands -> 12 cepstral features. Match audio sequences, not file identifiers.
function soundFrames(signal){
 const fft=512,hop=320,span=400,channels=24
 const reverse=Array.from({length:fft},(_,i)=>parseInt(i.toString(2).padStart(9,'0').split('').reverse().join(''),2))
 const taper=Array.from({length:span},(_,i)=>.54-.46*Math.cos(2*Math.PI*i/(span-1)))
 const bands=Array.from({length:channels+2},(_,i)=>Math.round((Math.pow(11,i/(channels+1))-1)*700*fft/16000))
 const cos=Array.from({length:fft},(_,i)=>Math.cos(2*Math.PI*i/fft))
 const sin=Array.from({length:fft},(_,i)=>-Math.sin(2*Math.PI*i/fft))
 const dct=Array.from({length:12},(_,i)=>Array.from({length:channels},(_,j)=>Math.cos(Math.PI*(i+1)*(j+.5)/channels)))
 const re=new Float64Array(fft),im=new Float64Array(fft),frames=[]
 for(let p=0;p+span<=signal.length;p+=hop){
  let energy=0;im.fill(0);re.fill(0)
  for(let k=0;k<span;k++){
   const sample=signal[p+k]
   energy+=sample*sample
   re[reverse[k]]=(sample-.97*(signal[p+k-1]||0))*taper[k]
  }
  for(let step=1;step<fft;step*=2)for(let off=0;off<fft;off+=2*step)for(let j=0;j<step;j++){
   const k=off+j,h=k+step,t=j*(fft/(2*step))
   const a=cos[t]*re[h]-sin[t]*im[h],b=cos[t]*im[h]+sin[t]*re[h]
   re[h]=re[k]-a;im[h]=im[k]-b;re[k]+=a;im[k]+=b
  }
  for(let i=0;i<=fft/2;i++)re[i]=re[i]**2+im[i]**2
  const mel=[]
  for(let i=0;i<channels;i++){
   const left=bands[i],mid=bands[i+1],right=bands[i+2]
   let v=0
   for(let j=left;j<mid;j++)v+=re[j]*(j-left)/(mid-left)
   for(let j=mid;j<right;j++)v+=re[j]*(right-j)/(right-mid)
   mel.push(Math.log(1e-9+v))
  }
  frames.push({energy,vec:dct.map(weights=>weights.reduce((n,w,j)=>n+w*mel[j],0))})
 }
 return frames
}
function soundParts(signal){
 if(signal.length>16000*12)return []
 const frames=soundFrames(signal)
 const peak=frames.reduce((m,f)=>Math.max(m,f.energy),0)
 if(peak<.001)return []
 let chunks=[],segment=[],gap=0
 const push=()=>{if(segment.length>=9)chunks.push(segment);segment=[]}
 for(const f of frames){
  if(f.energy<peak*.0015){if(++gap===14)push();continue}
  gap=0;segment.push(f.vec)
 }
 push()
 return chunks.map(part=>{
  const normalized=Array.from({length:12},(_,k)=>{
   const mean=part.reduce((s,x)=>s+x[k],0)/part.length
   const scale=Math.max(2,Math.sqrt(part.reduce((s,x)=>s+(x[k]-mean)**2,0)/part.length))
   return x=>Math.max(-7,Math.min(7,Math.round(3*(x[k]-mean)/scale)))
  })
  return part.map(x=>normalized.map(fn=>fn(x)))
 })
}
function unpackSound(code){
 return atob(code).match(/.{6}/gs).map(row=>Array.from(row,c=>c.charCodeAt(0)).flatMap(b=>[(b>>4)-7,(b&15)-7]))
}
// Symmetric dynamic time warping with a length constraint and warp penalty.
function soundCost(a,b){
 if(!a.length||!b.length||a.length/b.length<.52||a.length/b.length>1.9)return Infinity
 let prev=new Float64Array(b.length+1).fill(Infinity);prev[0]=0
 for(let i=0;i<a.length;i++){
  const row=new Float64Array(b.length+1).fill(Infinity)
  for(let j=0;j<b.length;j++){
   if(Math.abs(i/a.length-j/b.length)>.36)continue
   let cost=0
   for(let k=0;k<12;k++)cost+=(a[i][k]-b[j][k])**2
   cost/=108
   row[j+1]=Math.min(prev[j]+2*cost,Math.min(prev[j+1],row[j])+cost+.14)
  }
  prev=row
 }
 return prev[b.length]/(a.length+b.length)
}
function matchSound(part,table){
 return table.map(([phrase,...refs])=>({phrase,distance:Math.min(...refs.map(code=>soundCost(part,unpackSound(code))))})).sort((a,b)=>a.distance-b.distance)
}
function localSpeech(signal,table=soundLibrary){
 const parts=soundParts(signal)
 if(!parts.length||parts.length>4)return ''
 const result=[]
 for(const part of parts){
  const [first,other]=matchSound(part,table)
  if(!first?.phrase||first.distance>.66||other&&other.distance-first.distance<.06)return ''
  result.push(first.phrase)
 }
 return result.join('. ')
}
