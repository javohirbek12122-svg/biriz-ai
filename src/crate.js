'use strict';
// A small orthographic renderer. The crate is built in world coordinates. The
// camera orbits it, each fruit has its own fall time and the lid slides shut.
function crateScene(canvas){
 const c=canvas.getContext('2d'),tau=2*Math.PI
 const clamp=n=>Math.min(1,Math.max(0,n))
 const smooth=x=>{const n=clamp(x);return n*n*(3-2*n)}
 const mix=(a,b,t)=>a+(b-a)*t
 let frame,phase=-.6,w,h
 function fit(){
  const dpi=Math.min(2,devicePixelRatio||1)
  w=canvas.width=Math.round(canvas.clientWidth*dpi)
  h=canvas.height=Math.round(canvas.clientHeight*dpi)
  draw()
 }
 function ellipse(x,y,rx,ry,color){
  c.beginPath();c.ellipse(x,y,rx,ry,0,0,tau);c.fillStyle=color;c.fill()
 }
 function light(x,y,r,stops){
  const grad=c.createRadialGradient(x,y,0,x,y,r)
  stops.forEach(([n,s])=>grad.addColorStop(n,s))
  return grad
 }
 function apple(x,y,r,angle,leaf=false){
  c.save();c.translate(x,y);c.rotate(angle);c.scale(r/100,r/100)
  c.beginPath();c.moveTo(0,-78)
  c.bezierCurveTo(78,-120,133,-36,79,56)
  c.bezierCurveTo(41,120,22,84,0,90)
  c.bezierCurveTo(-43,107,-62,83,-83,45)
  c.bezierCurveTo(-128,-48,-75,-119,0,-78)
  c.fillStyle=light(-45,-48,159,[[0,'#ffb673'],[.25,'#ff4824'],[.63,'#c60d0b'],[.87,'#740512'],[1,'#ed4821']]);c.fill()
  c.save();c.clip()
  for(let i=0;i<153;i++){
   const fx=Math.sin(i*48.62)*94,fy=Math.cos(i*18.32)*96
   ellipse(fx,fy,.43+(i%3)*.37,.8,i%4?'#ffdf8570':'#a31d1540')
  }
  ellipse(-4,-73,38,23,light(-3,-72,26,[[0,'#681606'],[1,'#ae300000']]))
  c.rotate(.53);ellipse(-60,-13,9,25,'#fffcd979');ellipse(-48,-32,4,6,'#ffeed978')
  c.restore()
  c.beginPath();c.moveTo(-1,-67);c.quadraticCurveTo(1,-98,20,-116)
  c.lineWidth=7;c.lineCap='round';c.strokeStyle='#673010';c.stroke()
  if(leaf){
   c.beginPath();c.moveTo(10,-101);c.bezierCurveTo(49,-153,92,-119,121,-99);c.quadraticCurveTo(64,-63,10,-101)
   c.fillStyle=light(57,-136,62,[[0,'#c5d844'],[1,'#245724']]);c.fill()
   c.beginPath();c.moveTo(10,-101);c.quadraticCurveTo(61,-114,108,-100);c.strokeStyle='#b2cc54';c.lineWidth=1.7;c.stroke()
  }
  c.restore()
 }
 function draw(){
  if(!w||!h)return
  c.resetTransform();c.clearRect(0,0,w,h)
  const v=phase,appear=smooth(1+v/.6),fill=smooth(v),label=smooth(v-1),seal=smooth(v-2),finish=smooth(v-3)
  const yaw=.56-.32*fill+.28*label-.15*seal+.24*finish,pitch=.32+.16*fill-.18*label+.23*seal-.1*finish
  const cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch)
  const scale=Math.min(w/620,h/580)
  c.translate(w/2,h*(.68-.12*fill+.014*Math.sin(finish*tau)));c.scale(scale,scale)
  const point=(x,y,z)=>[x*cy-z*sy,y*cp+(z*cy+x*sy)*sp]
  function face(verts,color){
   c.beginPath()
   verts.forEach((p,i)=>c[i?'lineTo':'moveTo'](...point(...p)))
   c.closePath();c.fillStyle=color;c.fill();c.strokeStyle='#5c280b72';c.lineWidth=.75;c.stroke()
  }
  function box(x,y,z,dx,dy,dz,tone=0){
   const X=x+dx,Y=y+dy,Z=z+dz
   face([[x,y,z],[X,y,z],[X,y,Z],[x,y,Z]],['#ffd394','#ffc578','#d4b995','#27724d'][tone])
   face([[X,y,z],[X,Y,z],[X,Y,Z],[X,y,Z]],['#a95927','#a45423','#734628','#123825'][tone])
   face([[x,y,Z],[X,y,Z],[X,Y,Z],[x,Y,Z]],['#e6954a','#ecaa60','#b57c4a','#205337'][tone])
   if(tone<2&&dx>40){
    c.lineWidth=.8
    for(let i=1;i<6;i++){
     c.beginPath()
     for(let j=0;j<=20;j++){
      const k=i/6+.05*Math.sin(j/3+i*3+y)+.03*Math.cos(j*.7)
      c[j?'lineTo':'moveTo'](...point(x+dx*j/20,y+k*dy,Z))
     }
     c.strokeStyle=i%2?'#ffa94d55':'#71330c55';c.stroke()
    }
   }
  }
  c.save();c.translate(0,142);c.scale(1,.25)
  ellipse(0,0,312,312,light(0,0,312,[[0,'#24050487'],[.6,'#3818074d'],[1,'#30150400']]))
  c.restore()
  c.translate(0,(1-appear)*114)
  box(-197,58,-143,394,16,286,2)
  for(let j=0;j<3;j++){
   const y=-55+j*39
   box(-197,y,-142,394,34,10,1)
   box(-197,y,-132,13,34,260,0)
  }
  for(let i=0;i<12;i++){
   const row=Math.floor(i/4),col=i%4
   const t=clamp((v-i*.043)/.52)
   if(!t)continue
   const drop=t<.82?1-(t/.82)**2:.055*Math.sin((t-.82)*Math.PI/.18)
   const p=point((col-1.5)*88,-10-drop*510,(row-1)*84)
   apple(...p,45,-.35+Math.sin(i*3.41)*.54+(1-t)*1.7,i===3||i===8)
  }
  for(let j=0;j<3;j++){
   const y=-55+j*39
   box(183,y,-132,14,34,265,1)
   box(-197,y,132,394,34,12,j%2)
  }
  for(const x of [-197,161]){
   box(x,-61,144,36,135,10,0)
   for(const y of [-41,-4,40]){
    const [a,b]=point(x+18,y,154)
    ellipse(a,b,4,4,'#694428');ellipse(a-1,b-1,2,2,'#d2be9d')
   }
  }
  if(label>0){
   c.save();c.translate(...point(0,0,156+(1-label)*82))
   c.transform(cy,sy*sp,0,cp,0,0);c.globalAlpha=label
   c.fillStyle='#fef1d9';c.fillRect(-100,-44,200,94);c.fillStyle='#214329';c.textAlign='center'
   c.font='bold 34px Georgia';c.fillText('BirIz AI',0,-3)
   c.font='bold 15px Arial';c.fillText('GALA   /   A17   /   20 KG',0,29)
   c.restore()
  }
  if(seal>0){
   const y=-86-605*(1-seal)
   for(let i=0;i<6;i++)box(-201,y,-147+i*49,402,17,47,i%2)
   for(const x of [-145,116]){
    box(x,y-5,-148,29,5,299,3)
    if(y<-115)continue
    box(x,y,151,29,154*smooth((seal-.95)/.05),3,3)
   }
  }
  if(v<.45){
   const t=smooth(v/.45)
   apple(0,-201+(1-appear)*-155+t*198,103-63*t,-.14+t*.5,true)
  }
  if(finish){
   c.save();c.translate(143,-139+(1-finish)*-65);c.scale(finish,finish);c.rotate((finish-1)*.5)
   ellipse(0,0,64,64,'#fff2d8');ellipse(0,0,56,56,'#245535')
   c.beginPath();c.moveTo(-25,1);c.lineTo(-5,19);c.lineTo(26,-17);c.strokeStyle='#fff2d8';c.lineWidth=9;c.lineCap='round';c.stroke()
   c.restore()
  }
  c.resetTransform()
 }
 function to(target,instant){
  cancelAnimationFrame(frame)
  if(instant){phase=target;draw();return}
  const from=phase,start=performance.now(),duration=Math.min(2000,Math.max(760,Math.abs(target-from)*1280))
  function tick(time){
   const t=clamp((time-start)/duration)
   phase=mix(from,target,smooth(t));draw()
   if(t<1)frame=requestAnimationFrame(tick)
  }
  frame=requestAnimationFrame(tick)
 }
 fit()
 return {to,fit,stop:()=>cancelAnimationFrame(frame)}
}
