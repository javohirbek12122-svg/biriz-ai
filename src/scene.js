'use strict';
// Model, plan and all walking photographs share normalised texture coordinates with the pins.
const sceneSources=['assets/marketplan.webp','assets/island.webp','assets/street.webp','assets/counter.webp','assets/sort.webp','assets/pack.webp','assets/store.webp','assets/alt.webp','assets/shut.webp','assets/vacant.webp','assets/idle.webp','assets/roof.webp']
const limit=(v,lo=0,hi=1)=>Math.max(lo,Math.min(hi,v))
const mixTo=(a,b,t)=>a+(b-a)*t
function easeAt(a,b,t){const k=limit((t-a)/(b-a));return k*k*(3-2*k)}
function marketFrame(id,w,h,look=0,tilt=0){
 const mobile=w<=820||h<=575,land=mobile&&w>h
 const model=id<2
 let width,height,cx=.5,cy=.5
 if(model){
  const plan=id===0
  const aspect=1672/941
  if(land){
   width=Math.min(w*.98,(h-126)*aspect/(plan?.96:.79));cx=plan?.57:.604;cy=.46
  }else if(mobile){
   width=Math.min(w*(plan?1.26:1.345),(h-(plan?272:322))*aspect/(plan?.96:.79))
   width=Math.max(width,w*.84);cx=plan?.50:.527;cy=plan?.60:.566
  }else{
   width=Math.min(w*(plan?.905:.984),(h-151*Math.min(1.35,Math.max(.86,Math.min(w/1440,h/800))))*aspect/(plan?.96:.79))
   cx=plan?.566:.60;cy=.497
  }
  height=width/aspect
  return {x:cx*w-width*.5+look*w,y:cy*h-height*.5+tilt*h,w:width,h:height,max:0}
 }
 const ratio=[0,0,1914/822,1914/822,1915/821,1671/941,1671/941][id]
 height=Math.max(h*1.045,w/ratio*1.09)
 width=height*ratio
 const max=(width-w)/width/2
 return {x:(w-width)/2-limit(look,-max,max)*width,y:(h-height)/2+tilt*h,w:width,h:height,max}
}
// Each rectangle is a local variation on the same locked camera shot.
// IDs are light, scanner, street lights, displayed fruit, door.
const changes={
 1:[[1,.288,.308,.397,.425],[2,.222,.492,.266,.601],[2,.555,.588,.595,.707],[4,.394,.55,.501,.739],[3,.525,.427,.704,.557],[3,.588,.646,.667,.729],[0,.552,.368,.692,.432]],
 2:[[2,.048,.13,.119,.366],[2,.882,.13,.966,.366],[4,.37,.279,.632,.803]],
 3:[[3,.112,.394,.913,.918],[0,.219,.088,.79,.234]],
 4:[[1,.332,.34,.666,.783]]
}
const roofOutline=[[.144,.428],[.304,.104],[.834,.222],[.744,.577],[.148,.436]]
// 3D camera paths between the shop door, the side doors and the work benches.
const portals=[[.5,.5],[.449,.614],[.50,.531],[.066,.47],[.89,.4],[.857,.41]]
function cameraFrames(position,w,h,look,tilt){
 const i=Math.floor(position),t=position-i,a=marketFrame(i,w,h,look,tilt)
 if(!t)return [{id:i,rect:a,alpha:1}]
 const b=marketFrame(i+1,w,h)
 const zoom=(r,focus,scale,progress)=>{
  const x=r.x+r.w*focus[0],y=r.y+r.h*focus[1]
  return {x:mixTo(x,w/2,progress)-r.w*scale*focus[0],y:mixTo(y,h/2,progress)-r.h*scale*focus[1],w:r.w*scale,h:r.h*scale}
 }
 if(i===0){
  const k=easeAt(0,1,t),r={}
  for(const key of ['x','y','w','h'])r[key]=mixTo(a[key],b[key],k)
  return [{id:0,rect:r,alpha:1,pitch:-.53*k},{id:1,rect:r,alpha:easeAt(.16,.85,t),pitch:.53*(1-k)}]
 }
 const landing=i===1
 const k=easeAt(landing?.27:0,1,t),pivot=portals[i],dx=.5-pivot[0]
 const travel=easeAt(0,.62,k),cross=easeAt(.32,.77,k)
 const scale=1+(landing?1.05:i===2?3.45:1.5)*easeAt(0,.83,k)
 const out=zoom(a,pivot,scale,travel)
 const into=zoom(b,[.5,.5],1+.26*(1-k),1)
 const motion=Math.sin(k*Math.PI)
 const frames=[{id:i,rect:out,alpha:1,yaw:dx*motion*.38,advance:motion*.12}]
 if(landing){
  const drop=easeAt(.015,.295,t),top={...out,y:out.y-out.h*(1-drop)*.67}
  frames.push({id:11,rect:top,alpha:easeAt(0,.14,t),advance:motion*.12})
 }
 if(cross>0)frames.push({id:i+1,rect:into,alpha:cross,yaw:-dx*motion*.42,advance:-motion*.11})
 return frames
}
function marketRenderer(canvas,refresh){
 const images=[],requests=[],failed=new Set(),textures=new Map()
 let gl,ctx,shader,buffer,vertexCount,uniforms
 function load(i){
  if(requests[i])return requests[i]
  requests[i]=new Promise(resolve=>{
   const photo=new Image()
   photo.onload=()=>{images[i]=photo;resolve(true);refresh()}
   photo.onerror=()=>{failed.add(i);resolve(false);refresh()}
   photo.src=sceneSources[i]
  })
  return requests[i]
 }
 function buildGL(){
  const vertex=`
  attribute vec2 uv;
  varying vec2 tex;
  uniform vec4 frame;
  uniform vec2 size;
  uniform vec3 camera;
  void main(){
   tex=uv;
   // Back wall and floor meet at the horizon. Reproject the mesh through a moving camera.
   vec2 projected=(frame.xy+uv*frame.zw-size*.5)/size.y;
   float depth=1.-.27*smoothstep(.5,1.,uv.y);
   vec3 world=vec3(projected*depth,depth);
   float a=camera.x,b=camera.y;
   mat3 yaw=mat3(cos(a),0.,sin(a),0.,1.,0.,-sin(a),0.,cos(a));
   mat3 pitch=mat3(1.,0.,0.,0.,cos(b),sin(b),0.,-sin(b),cos(b));
   vec3 q=pitch*yaw*(world-vec3(0.,0.,depth))-vec3(0.,0.,camera.z);
   q.z+=depth;
   gl_Position=vec4(2.*q.x*size.y/size.x,-2.*q.y,0.,q.z);
  }`
  const fragment=`
  precision highp float;
  uniform sampler2D photo;
  uniform sampler2D alternate;
  uniform float node,alpha;
  uniform vec4 off;
  uniform float door;
  varying vec2 tex;
  float box(vec4 r){
   vec2 k=smoothstep(r.xy-.004,r.xy+.004,tex)*(1.-smoothstep(r.zw-.004,r.zw+.004,tex));
   return k.x*k.y;
  }
  float edge(vec2 a,vec2 b){
   vec2 p=tex-a,d=b-a;
   return smoothstep(-.0005,.0005,p.y*d.x-p.x*d.y);
  }
  void main(){
   vec3 base=texture2D(photo,tex).rgb;
   float change=0.,lights=off.x,lit=0.,opacity=alpha;
   if(node==11.){
    opacity*=edge(vec2(.144,.428),vec2(.304,.104))*edge(vec2(.304,.104),vec2(.834,.222))*edge(vec2(.834,.222),vec2(.744,.577))*edge(vec2(.744,.577),vec2(.144,.434));
   }
   if(node<2.){
    vec2 border=min(tex,1.-tex);
    vec2 fade=smoothstep(vec2(0.),node==0.?vec2(.05,.018):vec2(.085,.075),border);
    opacity*=fade.x*fade.y;
   }
   ${Object.entries(changes).map(([i,rows])=>`if(node==${i}.){
    ${rows.map(([s,...r])=>`change=max(change,box(vec4(${r.join(',')}))*${['off.x','off.y','off.z','off.w','door'][s]});`).join('\n')}
    base=mix(base,texture2D(alternate,tex).rgb,change);
   }`).join('\n')}
   if(node==1.||node==11.){
    lit=max(box(vec4(.221,.49,.265,.61)),box(vec4(.548,.56,.597,.72)))*(1.-off.z);
    lit=max(lit,box(vec4(.31,.34,.37,.385))*(1.-off.y));
    float luma=dot(base,vec3(.26,.57,.17));
    float outside=smoothstep(.77,.95,luma)*smoothstep(.71,.89,base.b);
    lights*=1.-outside;
   }
   if(node==2.)lit=max(box(vec4(.05,.15,.116,.35)),box(vec4(.89,.15,.96,.35)))*(1.-off.z);
   if(node==4.)lit=box(vec4(.397,.438,.59,.482))*(1.-off.y);
   if(node==0.)lights=0.;
   vec3 night=base*vec3(.36,.45,.56);
   gl_FragColor=vec4(mix(base,night,lights*(1.-lit)),opacity);
  }`
  shader=gl.createProgram()
  for(const [type,source] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
   const s=gl.createShader(type)
   gl.shaderSource(s,source);gl.compileShader(s)
   if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s))
   gl.attachShader(shader,s)
  }
  gl.linkProgram(shader)
  if(!gl.getProgramParameter(shader,gl.LINK_STATUS))throw Error('WebGL link')
  gl.useProgram(shader)
  uniforms=Object.fromEntries(['frame','size','camera','alpha','node','photo','alternate','off','door'].map(name=>[name,gl.getUniformLocation(shader,name)]))
  gl.uniform1i(uniforms.photo,0);gl.uniform1i(uniforms.alternate,1)
  const points=[],nx=30,ny=24
  for(let y=0;y<ny;y++)for(let x=0;x<nx;x++){
   for(const [a,b] of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]])points.push((x+a)/nx,(y+b)/ny)
  }
  buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer)
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(points),gl.STATIC_DRAW)
  vertexCount=points.length/2
  const v=gl.getAttribLocation(shader,'uv')
  gl.enableVertexAttribArray(v);gl.vertexAttribPointer(v,2,gl.FLOAT,false,0,0)
  gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA)
  gl.clearColor(250/255,236/255,221/255,1)
 }
 function bind(index,unit){
  gl.activeTexture(gl.TEXTURE0+unit)
  if(textures.has(index)){gl.bindTexture(gl.TEXTURE_2D,textures.get(index));return}
  const obj=gl.createTexture()
  gl.bindTexture(gl.TEXTURE_2D,obj)
  for(const param of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,param,gl.CLAMP_TO_EDGE)
  for(const param of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,param,gl.LINEAR)
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,images[index])
  textures.set(index,obj)
 }
 // Match the WebGL night tint on devices with only a 2D canvas.
 // Cache the mask once, keeping the pale backdrop and feathering its edges.
 let modelMask
 function mask(){
  if(modelMask)return modelMask
  const img=images[1],c=document.createElement('canvas')
  c.width=img.naturalWidth;c.height=img.naturalHeight
  const g=c.getContext('2d')
  g.drawImage(img,0,0)
  try{
   const pixels=g.getImageData(0,0,c.width,c.height),p=pixels.data
   for(let i=0;i<p.length;i+=4){
    const luma=.26*p[i]+.57*p[i+1]+.17*p[i+2]
    const distance=Math.min(i/4%c.width,c.width-1-i/4%c.width)/c.width
    p[i+3]=Math.round(255*easeAt(0,.08,distance)*(1-easeAt(195,238,luma)*easeAt(174,220,p[i+2])))
    p[i]=12;p[i+1]=31;p[i+2]=52
   }
   g.putImageData(pixels,0,0)
  }catch{
   // Some browsers restrict pixel reads for local files.
   g.clearRect(0,0,c.width,c.height)
   g.fillStyle='#102339';g.fillRect(0,0,c.width,c.height)
  }
  modelMask=c
  return c
 }
 function draw2D(frame,off){
  const {id,rect:r,alpha}=frame,alternate=images[id+6]
  ctx.save();ctx.translate(r.x,r.y);ctx.scale(r.w,r.h);ctx.globalAlpha=alpha
  function clip(outline){
   ctx.beginPath();outline.forEach(([x,y])=>ctx.lineTo(x,y));ctx.closePath();ctx.clip()
  }
  if(id===11)clip(roofOutline)
  ctx.drawImage(images[id],0,0,1,1)
  if(alternate&&changes[id])for(const [s,x,y,x2,y2] of changes[id]){
   if(off[s]===0)continue
   ctx.save();ctx.beginPath();ctx.rect(x,y,x2-x,y2-y);ctx.clip()
   ctx.globalAlpha=off[s]*alpha;ctx.drawImage(alternate,0,0,1,1);ctx.restore()
  }
  if(id&&off[0]){
   ctx.globalAlpha=.58*off[0]*alpha
   if(id===1){
    ctx.drawImage(mask(),0,0,1,1)
    // Darken the replacement patches as well when the fixtures are off.
    for(const [s,x,y,x2,y2] of changes[id]){
     if(!off[s]||s===0)continue
     ctx.globalAlpha=.15*off[0]*off[s]*alpha;ctx.fillStyle='#102339';ctx.fillRect(x,y,x2-x,y2-y)
    }
    ctx.globalAlpha=.58*off[0]*alpha
   }
   else{ctx.fillStyle='#102339';ctx.fillRect(0,0,1,1)}
   if(id===1||id===2||id===4)for(const [s,x,y,x2,y2] of changes[id]){
    if((s!==1&&s!==2)||off[s])continue
    const light=ctx.createRadialGradient((x+x2)/2,(y+y2)/2,0,(x+x2)/2,(y+y2)/2,(x2-x)/2)
    light.addColorStop(0,s===1?'#afff3c':'#ffca6e');light.addColorStop(1,'transparent')
    ctx.fillStyle=light;ctx.fillRect(x,y,x2-x,y2-y)
   }
  }
  if(id<2){
   ctx.globalAlpha=alpha
   for(const [x,y] of [[1,0],[0,1]]){
    const fade=ctx.createLinearGradient(0,0,x,y)
    const width=id===1?.075:x?.05:.018
    fade.addColorStop(0,'#faecdd');fade.addColorStop(width,'#faecdd00')
    fade.addColorStop(1-width,'#faecdd00');fade.addColorStop(1,'#faecdd')
    ctx.fillStyle=fade;ctx.fillRect(0,0,1,1)
   }
  }
  ctx.restore()
 }
 function draw(w,h,pos,pan,tilt,off){
  const ratio=Math.min(window.devicePixelRatio||1,w<=820?2:1.5)
  const cw=Math.round(w*ratio),ch=Math.round(h*ratio)
  if(canvas.width!==cw||canvas.height!==ch){canvas.width=cw;canvas.height=ch}
  const frames=cameraFrames(pos,w,h,pan,tilt)
  if(gl){
   gl.viewport(0,0,cw,ch);gl.clear(gl.COLOR_BUFFER_BIT)
   gl.uniform2f(uniforms.size,w,h)
   gl.uniform4f(uniforms.off,...off.slice(0,4))
   gl.uniform1f(uniforms.door,off[4])
   for(const {id,rect:r,alpha,pitch=0,yaw=0,advance=0} of frames){
    if(!images[id]||!alpha)continue
    bind(id,0);bind(changes[id]&&images[id+6]?id+6:id,1)
    gl.uniform4f(uniforms.frame,r.x,r.y,r.w,r.h)
    gl.uniform3f(uniforms.camera,yaw,pitch,advance)
    gl.uniform1f(uniforms.alpha,alpha);gl.uniform1f(uniforms.node,id)
    gl.drawArrays(gl.TRIANGLES,0,vertexCount)
   }
  }else{
   ctx.setTransform(ratio,0,0,ratio,0,0);ctx.fillStyle='#faecdd';ctx.fillRect(0,0,w,h)
   for(const frame of frames)if(images[frame.id])draw2D(frame,off)
  }
  return frames[0].rect
 }
 try{
  if(location.protocol!=='file:'||sceneSources[1].startsWith('data:'))gl=canvas.getContext('webgl',{alpha:false,antialias:false,depth:false,failIfMajorPerformanceCaveat:true,preserveDrawingBuffer:true})
  if(gl)buildGL()
 }catch(e){
  console.warn(e.message)
  const replacement=canvas.cloneNode(false);canvas.replaceWith(replacement);canvas=replacement;gl=null
 }
 if(!gl)ctx=canvas.getContext('2d')
 else{
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();textures.clear()})
  canvas.addEventListener('webglcontextrestored',()=>{buildGL();refresh()})
 }
 return {canvas,draw,load,has:index=>!!images[index],failed}
}
