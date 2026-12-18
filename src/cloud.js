'use strict'
// Hosted builds get an explicit flag. The GitHub and offline variants never
// upload local or demo data to a server.
const hosted=!!document.querySelector('meta[name="biriz-cloud"]')
let accountId='',cloudStamp=0,loadingStore=false
const inCloud=()=>hosted&&mode==='real'
function locationName(){
 return bad?'O‘qishda xato':volatile?'Vaqtinchalik xotira':inCloud()?'Shaxsiy bulut':'Shu brauzerda'
}
async function storeApi(payload){
 const ctl=new AbortController(),timeout=setTimeout(()=>ctl.abort(),22000)
 try{
  const res=await fetch('/api/store',{method:payload?'PUT':'GET',signal:ctl.signal,cache:'no-store',credentials:'same-origin',redirect:'error',
   ...(payload?{headers:{'Content-Type':'application/json','X-BirIz':'store'},body:JSON.stringify(payload)}:{})})
  if(res.status===409)throw Error('stale')
  if(res.status===401)throw Error('login')
  if(res.status===413)throw Error('Ombor hajmi chegaradan oshdi. Rasmlarni kamaytiring yoki zaxira nusxa oling.')
  if(res.status===422)throw Error('Server yozuvni qabul qilmadi. Qiymatlarni tekshiring.')
  if(!res.ok)throw Error('Bulutga ulanib bo‘lmadi. Qayta urinib ko‘ring.')
  return await res.json()
 }catch(err){
  if(err instanceof TypeError||err.name==='AbortError'||err.name==='SyntaxError')throw Error('Ulanishni tekshiring. Natijani bilish uchun omborni qayta oching.')
  throw err
 }finally{clearTimeout(timeout)}
}
function cloudProblem(err){
 const login=err.message==='login'
 popup(login?'Hisobga kiring':'Ombor ochilmadi',`<p>${login?'Shaxsiy omboringizga kirish uchun ChatGPT hisobingizdan foydalaning.':esc(err.message)}</p>
 <div class="actions foot">${button('Demoni ochish',"switchMode('demo')",'play','outline')}${login?'<a class="btn primary" href="/signin-with-chatgpt?return_to=%2Fsavdo.html%3Fstart%3D1" target="_top">Hisobga kirish</a>':button('Qayta urinish',"switchMode('real')",'history','primary')}</div>`)
}
function warehouseNotice(){
 if(!inCloud())return ''
 return `<div class="cloud-note">${icon('store',19)} <span>Shaxsiy bulut · ${cloudStamp?'So‘nggi yozuv '+time(cloudStamp):'Yangi ombor'}</span>
 <button class="link" onclick="reloadStore()">Yangilash</button></div>`
}
async function reloadStore(){
 if(writing||loadingStore||!inCloud())return
 if(await loadDB('real')){render();toast('Ombor yangilandi.')}
}
