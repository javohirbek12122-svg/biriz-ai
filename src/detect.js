'use strict';
// Contrast-based counter for separated fruit on a plain background.
// No network, training assets or external inference service.
function countApples(image,category='all',minimum=4,withColor=false){
 const {width:w,height:h,data}=image
 if(w<10||h<10)return []
 const size=w*h,mask=new Uint8Array(size),dist=new Float32Array(size)
 const minR=Math.max(4,Math.min(w,h)*minimum/200)
 for(let i=0;i<size;i++){
  const j=i*4,r=data[j],g=data[j+1],b=data[j+2],v=Math.max(r,g,b)
  if(v<48||data[j+3]<128||v-Math.min(r,g,b)<Math.max(23,v*.22))continue
  const red=r>g*1.35&&r>b*1.2
  const green=g>r*1.01&&g>b*1.16
  const yellow=r>=g*.99&&r<=g*1.35&&g>b*1.2
  mask[i]=+(red||green||yellow)
 }
 // Majority filter suppresses small specular holes and isolated noise.
 const off=[-w-1,-w,-w+1,-1,0,1,w-1,w,w+1]
 for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){
  let i=y*w+x,v=0
  for(const d of off)v+=mask[i+d]
  if(v>=5)dist[i]=5000
 }
 // Two-pass chamfer transform. The strongest local maxima correspond to
 // fruit centres, including pairs whose edges touch.
 const diagonal=Math.SQRT2
 for(let i=w+1;i<size-w-1;i++)if(dist[i])
  dist[i]=Math.min(dist[i-1]+1,dist[i-w]+1,dist[i-w-1]+diagonal,dist[i-w+1]+diagonal)
 for(let i=size-w-2;i>w;i--)if(dist[i])
  dist[i]=Math.min(dist[i],dist[i+1]+1,dist[i+w]+1,dist[i+w+1]+diagonal,dist[i+w-1]+diagonal)
 const peaks=[]
 for(let i=w+1;i<size-w-1;i++){
  const r=dist[i]
  if(r<minR||r>.48*Math.min(w,h)||off.some(d=>dist[i+d]>r))continue
  const x=i%w,y=Math.floor(i/w)
  // Exclude strongly elongated areas and large uniform backgrounds.
  let near=0,far=0
  for(let j=0;j<24;j++){
   let a=j*Math.PI/12
   const inside=k=>{
    const u=Math.round(x+Math.cos(a)*r*k),v=Math.round(y+Math.sin(a)*r*k)
    return u>=0&&u<w&&v>=0&&v<h&&mask[v*w+u]
   }
   if(inside(.86))near++
   if(inside(1.56))far++
  }
  if(near>=18&&far<=10)peaks.push({x,y,r})
 }
 const points=[]
 for(const p of peaks.sort((a,b)=>b.r-a.r)){
  if(!points.some(q=>Math.hypot(q.x-p.x,q.y-p.y)<Math.max(.84*(q.r+p.r),1.25*q.r)))points.push(p)
  if(points.length>=200)break
 }
 // Classify whole fruit only after locating it. Colour-selecting isolated
 // pixels first would turn the dark rim of a yellow apple into red fragments.
 return points.filter(point=>{
  if(category==='all'&&!withColor)return true
  const {x,y,r}=point
  let red=0,green=0,yellow=0
  const radius=Math.floor(.72*r)
  for(let dy=-radius;dy<=radius;dy++)for(let dx=-radius;dx<=radius;dx++){
   if(dx*dx+dy*dy>radius*radius)continue
   const p=(y+dy)*w+x+dx
   if(!mask[p])continue
   const i=p*4,R=data[i],G=data[i+1],B=data[i+2]
   if(G>R*1.01)green++
   else if(R-G>0.54*(R-B))red++
   else yellow++
  }
  const choice=red>yellow&&red>green?'red':green>yellow?'green':'yellow'
  if(withColor)point.color=choice
  return category==='all'||category===choice
 }).sort((a,b)=>a.y-b.y||a.x-b.x)
}
