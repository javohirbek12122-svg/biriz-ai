'use strict';
const paths={
 camera:'M3 7h4l2-3h6l2 3h4q1 0 1 1v11q0 1-1 1H3q-1 0-1-1V8q0-1 1-1M16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
 image:'M3 3h18v18H3zM3 18l6-6 4 4 3-3 5 5M16 8a1.5 1.5 0 1 1-3 0 1.5 1.5 0 1 1 3 0',
 home:'M3 10L12 3l9 7v10a1 1 0 0 1-1 1h-5v-8H9v8H4a1 1 0 0 1-1-1Z',
 grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
 box:'M12 2 2.8 7v10L12 22l9.2-5V7L12 2ZM3 7l9 5 9-5m-9 5v10M7.5 4.5l9.2 5V13',
 list:'M8 5H5a1 1 0 0 0-1 1v14a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1V6a1 1 0 0 0-1-1h-3M9 3h6a1 1 0 0 1 1 1v3H8V4a1 1 0 0 1 1-1ZM8 12h8m-8 4h6',
 wallet:'M20 9V7H5a2 2 0 0 1 0-4h13v4M3 5v13a2 2 0 0 0 2 2h15v-4m1-5h-5a2.5 2.5 0 0 0 0 5h5zM17 13.5h.1',
 pie:'M9 3a9 9 0 1 0 12 12H9ZM13 2v9h9a9 9 0 0 0-9-9Z',
 chart:'M4 20V10m6 10V4m6 16v-7m5 7H2',
 history:'M3 4v5h5M3.5 9a9 9 0 1 1-.1 6M12 7v5l4 2',
 settings:'M9.6 4 10 2h4l.4 2 3 1.7 2-.6 2 3.5L20 10v4l1.4 1.4-2 3.5-2-.6-3 1.7-.4 2h-4l-.4-2-3-1.7-2 .6-2-3.5L4 14v-4L2.6 8.6l2-3.5 2 .6L9.6 4ZM15.4 12a3.4 3.4 0 1 1-6.8 0 3.4 3.4 0 0 1 6.8 0',
 help:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M9 9a3 3 0 1 1 4 3c-1 .4-1 1-1 2m0 3h.1',
 bell:'M4 17h16l-2-4V9a6 6 0 0 0-12 0v4l-2 4M10 21q2 2 4 0M12 2v1',
 search:'M17 10a7.2 7.2 0 1 1-14.4 0A7.2 7.2 0 1 1 17 10Zm-2 5 6 6',
 plus:'M5 12h14M12 5v14', x:'M6 6l12 12M18 6 6 18', menu:'M3 6h18M3 12h18M3 18h18',down:'M6 9l6 6 6-6',next:'M9 6l6 6-6 6',
 cal:'M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2ZM3 10h18M8 3v4m8-4v4M8 14h1m3 0h1m3 0h1M8 17h1m3 0h1',
 coin:'M21.5 12a9.5 9.5 0 1 1-19 0 9.5 9.5 0 1 1 19 0M15 8.5h-4a1.8 1.8 0 1 0 0 3.5h2a1.8 1.8 0 1 1 0 3.5H9M12 6.5v2m0 7v2',
 clock:'M21.5 12a9.5 9.5 0 1 1-19 0 9.5 9.5 0 1 1 19 0M12 6v6l4 2',
 check:'M4 12l5 5L20 6',print:'M6 9V3h12v6M6 17H3v-7a1 1 0 0 1 1-1h16a1 1 0 0 1 1 1v7h-3M6 14h12v7H6zM17 12h1',
 download:'M12 3v12m-5-5 5 5 5-5M4 16v3q0 2 2 2h12q2 0 2-2v-3',
 info:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M12 11v5m0-9h.1',copy:'M9 9h12v12H9zM15 6V3H3v12h3',
 edit:'M15 5l4 4M4 16 17 3l4 4L8 20l-5 1Z',
 bag:'M4 7h16l1 14H3ZM9 10V6a3 3 0 1 1 6 0v4',
 arrow:'M5 17L17 5M6 5h11v11',switch:'M4 8h16l-4-4m4 12H4l4 4',more:'M5 12h.2M12 12h.2M19 12h.2',
 store:'M4 12v9h16v-9M5 3h14l3 6a3.3 3.3 0 0 1-6.7 0 3.3 3.3 0 0 1-6.6 0A3.3 3.3 0 0 1 2 9l3-6ZM9 21v-6h6v6'}
const icon=(key,n=20)=>`<svg width="${n}" height="${n}" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="${key==='more'?3:1.8}" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[key]}"/></svg>`
const logo=`<svg width="39" height="40" viewBox="0 0 40 40" fill="none" aria-hidden="true"><path fill="#119465" d="M17.8 36C6 34 1 26 1 15c12-.2 18.3 8 16.8 21"/><path fill="#076145" d="M21 36c0-15 7-20 18-22 0 12-6 21-18 22"/><path fill="#4abb78" d="M19.3 22C12 16.2 12.9 8.5 20 2c6.6 6.8 6.5 13.4-.7 20"/></svg>`
let serial=0
function fruit(l,size=36){
 if(l.photo)return `<img class="thumb" width="${size}" height="${size}" src="${l.photo}" alt="">`
 const n=l.name.toLowerCase(),p=/gold|sariq|голд/.test(n)?['#fff599','#f2c02e','#c88712']:/green|grann|yashil|смит|simir/.test(n)?['#d5ef73','#90be26','#4e8d10']:/fuji|fuji|фуд/.test(n)?['#ffc692','#f36b35','#c83425']:['#ffb276','#ed4131','#a31814'],id='f'+(++serial)
 return `<svg width="${size}" height="${size}" viewBox="0 0 48 48" aria-hidden="true"><defs><radialGradient id="${id}" cx=".29" cy=".26" r=".8"><stop stop-color="${p[0]}"/><stop offset=".51" stop-color="${p[1]}"/><stop offset="1" stop-color="${p[2]}"/></radialGradient></defs><ellipse cx="25" cy="43" rx="14" ry="2" fill="#35483218"/><path d="M23 14C-3 3 5 42 17 43q7-3 12 0c13 0 22-40-6-29" fill="url(#${id})"/><path d="M24 16q0-9-6-12" stroke="#654121" stroke-width="2.7" fill="none"/><path d="M24 12Q25 1 39 4q-4 10-15 8" fill="#579936"/><path d="M12 24q0-6 5-7" stroke="white" stroke-width="3" stroke-linecap="round" opacity=".5" fill="none"/></svg>`
}
function fields(){
 const tree=(x,y,s,color)=>`<g transform="translate(${x} ${y}) scale(${s})"><path d="M-1.4 0V-25H1.4V0" fill="#506e51"/><path d="M0-5Q-16-5-4-39Q0-55 4-39Q16-5 0-5" fill="${color}"/></g>`
 return `<svg class="fields" aria-hidden="true" viewBox="0 0 240 162" preserveAspectRatio="none"><defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="white"/><stop offset="1" stop-color="#d4efdf"/></linearGradient></defs><path fill="url(#sky)" d="M0 0h240v162H0z"/><circle cx="174" cy="58" r="24" fill="#ffdf92"/><path fill="white" d="M43 50q6-12 15-5 11-16 23 0 13-4 18 5M185 45q3-8 11-5 7-14 17-2 10-1 14 7"/><path fill="#d0e8de" d="M0 70 39 60 60 72 114 47 139 61 151 58 191 76 240 61V162H0"/><path fill="#addac4" d="M0 76Q41 62 97 80T208 67L240 64V162H0"/><path fill="#7cc2a0" d="M0 87Q42 74 122 96Q194 73 240 76V162H0"/><path fill="#c1df91" d="M0 82Q84 94 240 150V162H0"/>${[0,1,2,3,4,5].map(i=>`<path d="M${-30+i*24} ${85+i*5}Q${50+i*27} 124 ${63+i*32} 162" stroke="#94c87c" fill="none" stroke-width="6"/>`).join('')}${tree(28,94,.9,'#389875')}${tree(40,94,.7,'#288768')}${tree(180,88,.6,'#4ca376')}${tree(188,87,.77,'#2c8565')}<path fill="#65b47c" d="M0 162Q85 105 240 80V162"/><path d="M50 162Q101 119 240 88M93 162Q157 117 240 101M158 162Q202 133 240 123" fill="none" stroke="#469e70" stroke-width="9"/><path fill="#368b65" d="M0 109Q87 115 168 162H0"/><path fill="#1c7659" d="M0 133Q69 136 104 162H0"/>${tree(213,135,1.17,'#267854')}${tree(229,133,.9,'#196344')}<path fill="#2c8962" d="M108 162q61-30 132-36v36"/></svg>`
}
