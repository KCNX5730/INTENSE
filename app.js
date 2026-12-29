/* =====================================================================
   INTENSE · app.js  —  engine, tile builder, player logic
   ---------------------------------------------------------------------
   YOU DO NOT NEED TO EDIT THIS FILE TO ADD MUSIC.
   Add tiles in index.html → window.INTENSE_SONGS.

   SECTION MAP
   01 Config          06 Storage (uploads)     11 Lyrics + verifier
   02 Helpers         07 Audio engine          12 Renderers (tiles etc.)
   03 Icons           08 Queue / transport     13 Player UI
   04 Palettes + art  09 Artwork / link health 14 Sheets / events
   05 CATALOG LOADER  10 Web vault             15 Background / PWA / boot
   ===================================================================== */
"use strict";

/* ---------- 01 · CONFIG ---------- */
const LOGO_URL='https://files.catbox.moe/k1lflu.jpg';
const GMAIL='kcnxofficial@gmail.com';
const IG_OFFICIAL='https://www.instagram.com/kcnxofficialindia?exln=MzF4XNbzg4eDJt';
const IG_DEV='https://www.instagram.com/bhargavprandihingia?utm_source=qr';
const DEV_IBB='https://ibb.co/tM06psjj';
const SPOTIFY_TTH='https://open.spotify.com/playlist/37i9dQZEVXbLRQDuT5tGpC';

/* ---------- 02 · HELPERS ---------- */
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=s=>{s=Math.max(0,Math.floor(s||0));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const uid=()=>'id-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,8);
const debounce=(f,ms)=>{let t;return(...a)=>{clearTimeout(t);t=setTimeout(()=>f(...a),ms)}};
function mulberry(seed){let a=seed>>>0;return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function hashSeed(str){let h=2166136261;for(let i=0;i<str.length;i++){h^=str.charCodeAt(i);h=Math.imul(h,16777619)}return (h>>>0)%1000000}

/* ---------- 03 · ICONS ---------- */
const S=(p,f)=>`<svg viewBox="0 0 24 24" ${f?'fill="currentColor" stroke="none"':'fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"'} aria-hidden="true">${p}</svg>`;
const IC={
home:S('<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h5v-6h4v6h5V9.5"/>'),
users:S('<circle cx="9" cy="8" r="3.4"/><path d="M2.8 20c.6-3.4 3.1-5.2 6.2-5.2s5.6 1.8 6.2 5.2"/><path d="M15.5 4.9a3.4 3.4 0 0 1 0 6.2"/><path d="M17.6 15.1c2 .7 3.3 2.3 3.7 4.9"/>'),
search:S('<circle cx="11" cy="11" r="7"/><path d="m20.4 20.4-3.6-3.6"/>'),
sun:S('<circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.4M12 19.1v2.4M2.5 12h2.4M19.1 12h2.4M5 5l1.7 1.7M17.3 17.3 19 19M19 5l-1.7 1.7M6.7 17.3 5 19"/>'),
moon:S('<path d="M20.4 14.2A8.6 8.6 0 0 1 9.8 3.6a8.6 8.6 0 1 0 10.6 10.6Z"/>'),
gear:S('<circle cx="12" cy="12" r="3.2"/><path d="M19.2 12a7.2 7.2 0 0 0-.14-1.4l2.1-1.6-2-3.4-2.5 1a7.6 7.6 0 0 0-2.4-1.4L13.9 2h-3.8l-.37 2.6a7.6 7.6 0 0 0-2.4 1.4l-2.5-1-2 3.4 2.1 1.6a7.2 7.2 0 0 0 0 2.8l-2.1 1.6 2 3.4 2.5-1a7.6 7.6 0 0 0 2.4 1.4l.37 2.6h3.8l.37-2.6a7.6 7.6 0 0 0 2.4-1.4l2.5 1 2-3.4-2.1-1.6c.09-.45.14-.92.14-1.4Z"/>'),
play:S('<path d="M7 4.8v14.4c0 .8.9 1.3 1.6.9l11.2-7.2a1.05 1.05 0 0 0 0-1.8L8.6 3.9c-.7-.4-1.6.1-1.6.9Z"/>',1),
pause:S('<rect x="6" y="4" width="4.4" height="16" rx="1.6"/><rect x="13.6" y="4" width="4.4" height="16" rx="1.6"/>',1),
prev:S('<path d="M18.5 5.3v13.4c0 .8-.9 1.3-1.6.9L8 13.4v5.3a1.2 1.2 0 0 1-2.4 0V5.3a1.2 1.2 0 0 1 2.4 0v5.3l8.9-6.2c.7-.4 1.6.1 1.6.9Z"/>',1),
next:S('<path d="M5.5 5.3v13.4c0 .8.9 1.3 1.6.9l8.9-6.2v5.3a1.2 1.2 0 0 0 2.4 0V5.3a1.2 1.2 0 0 0-2.4 0v5.3L7.1 4.4c-.7-.4-1.6.1-1.6.9Z"/>',1),
plane:S('<path d="M2.4 20.6 22 12 2.4 3.4l.01 6.6L16 12 2.41 14z"/>',1),
heart:S('<path d="M12 20.3S3.5 15.4 3.5 9.3a4.6 4.6 0 0 1 8.5-2.5A4.6 4.6 0 0 1 20.5 9.3c0 6.1-8.5 11-8.5 11Z"/>'),
heartFill:S('<path d="M12 20.3S3.5 15.4 3.5 9.3a4.6 4.6 0 0 1 8.5-2.5A4.6 4.6 0 0 1 20.5 9.3c0 6.1-8.5 11-8.5 11Z"/>',1),
dots:S('<circle cx="5" cy="12" r="1.7" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.7" fill="currentColor" stroke="none"/><circle cx="19" cy="12" r="1.7" fill="currentColor" stroke="none"/>'),
plus:S('<path d="M12 5v14M5 12h14"/>'),
x:S('<path d="m6 6 12 12M18 6 6 18"/>'),
chevD:S('<path d="m6 9 6 6 6-6"/>'),
chevR:S('<path d="m9 6 6 6-6 6"/>'),
music:S('<path d="M9 18.5V6l11-2.4V16"/><circle cx="6.6" cy="18.5" r="2.6"/><circle cx="17.6" cy="16" r="2.6"/>'),
download:S('<path d="M12 3v11"/><path d="m7 10 5 5 5-5"/><path d="M4 17v2.5A1.5 1.5 0 0 0 5.5 21h13a1.5 1.5 0 0 0 1.5-1.5V17"/>'),
mic:S('<rect x="9" y="2.8" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0"/><path d="M12 18v3.2"/>'),
lib:S('<rect x="3.5" y="7" width="12" height="13.5" rx="2"/><path d="M8 3.5h11a1.5 1.5 0 0 1 1.5 1.5v12"/>'),
upload:S('<path d="M12 16V4.5"/><path d="m6.5 9.5 5.5-5.5 5.5 5.5"/><path d="M4 16.5V19a1.5 1.5 0 0 0 1.5 1.5h13A1.5 1.5 0 0 0 20 19v-2.5"/>'),
trash:S('<path d="M4.5 6.5h15"/><path d="M8 6.5V4.8A1.3 1.3 0 0 1 9.3 3.5h5.4A1.3 1.3 0 0 1 16 4.8v1.7"/><path d="M6.3 6.5 7 19a1.6 1.6 0 0 0 1.6 1.5h6.8A1.6 1.6 0 0 0 17 19l.7-12.5"/><path d="M10 10.5v6M14 10.5v6"/>'),
edit:S('<path d="M4 20h4.2L19.5 8.7a2.1 2.1 0 0 0-3-3L5.2 17z"/><path d="m13.5 6.7 3 3"/>'),
grip:S('<circle cx="9" cy="6" r="1.4" fill="currentColor" stroke="none"/><circle cx="15" cy="6" r="1.4" fill="currentColor" stroke="none"/><circle cx="9" cy="12" r="1.4" fill="currentColor" stroke="none"/><circle cx="15" cy="12" r="1.4" fill="currentColor" stroke="none"/><circle cx="9" cy="18" r="1.4" fill="currentColor" stroke="none"/><circle cx="15" cy="18" r="1.4" fill="currentColor" stroke="none"/>'),
shuffle:S('<path d="M3 6.5h3.2c5.8 0 8.4 11 14.2 11"/><path d="M3 17.5h3.2c2.2 0 3.8-1.6 5.2-3.6M20.4 6.5h-3.2c-2.2 0-3.8 1.6-5.2 3.6"/><path d="m17.5 3.5 3 3-3 3M17.5 14.5l3 3-3 3"/>'),
repeat:S('<path d="M17 2.5 20.5 6 17 9.5"/><path d="M3.5 11V9.5A3.5 3.5 0 0 1 7 6h13.5"/><path d="M7 21.5 3.5 18 7 14.5"/><path d="M20.5 13v1.5a3.5 3.5 0 0 1-3.5 3.5H3.5"/>'),
vol:S('<path d="M4 9.5v5h3.5L12 19V5L7.5 9.5Z"/><path d="M15.5 9a4.3 4.3 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/>'),
volMute:S('<path d="M4 9.5v5h3.5L12 19V5L7.5 9.5Z"/><path d="m16 9.5 5 5M21 9.5l-5 5"/>'),
clock:S('<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5.2l3.4 2"/>'),
spark:S('<path d="M12 3l1.9 5.6L19.5 10l-5.6 1.9L12 17.5l-1.9-5.6L4.5 10l5.6-1.4Z"/><path d="M19 16l.9 2.6L22.5 19l-2.6.9L19 22.5l-.9-2.6L15.5 19l2.6-.4Z"/>'),
globe:S('<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.6 2.3 3.9 5.2 3.9 8.5s-1.3 6.2-3.9 8.5c-2.6-2.3-3.9-5.2-3.9-8.5s1.3-6.2 3.9-8.5Z"/>'),
image:S('<rect x="3.5" y="3.5" width="17" height="17" rx="3"/><circle cx="9" cy="9" r="1.8"/><path d="m5 19 5.4-5.4a1.6 1.6 0 0 1 2.3 0L20.5 21"/><path d="M15.5 5.5v4M13.5 7.5h4"/>'),
up:S('<path d="M12 19V5M5.5 11.5 12 5l6.5 6.5"/>'),
down:S('<path d="M12 5v14M5.5 12.5 12 19l6.5-6.5"/>'),
grid:S('<rect x="4" y="4" width="7" height="7" rx="1.6"/><rect x="13" y="4" width="7" height="7" rx="1.6"/><rect x="4" y="13" width="7" height="7" rx="1.6"/><rect x="13" y="13" width="7" height="7" rx="1.6"/>'),
list:S('<path d="M8.5 6h12M8.5 12h12M8.5 18h12"/><circle cx="4.2" cy="6" r="1.3" fill="currentColor" stroke="none"/><circle cx="4.2" cy="12" r="1.3" fill="currentColor" stroke="none"/><circle cx="4.2" cy="18" r="1.3" fill="currentColor" stroke="none"/>'),
check:S('<path d="m4.5 12.5 5 5 10-11"/>'),
bell:S('<path d="M6 9.5a6 6 0 0 1 12 0c0 5 1.8 6.3 1.8 6.3H4.2S6 14.5 6 9.5"/><path d="M10 19.5a2.2 2.2 0 0 0 4 0"/>'),
filter:S('<path d="M4 6h16M7 12h10M10 18h4"/>'),
install:S('<path d="M12 3v10.5"/><path d="m7.5 9.5 4.5 4.5 4.5-4.5"/><rect x="4" y="16" width="16" height="5" rx="1.6"/>'),
info:S('<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5.5"/><circle cx="12" cy="7.8" r="1.1" fill="currentColor" stroke="none"/>'),
help:S('<circle cx="12" cy="12" r="8.5"/><path d="M9.6 9.2a2.5 2.5 0 0 1 4.9.6c0 1.6-2.4 2.1-2.4 3.4"/><circle cx="12" cy="16.6" r="1.1" fill="currentColor" stroke="none"/>'),
queue:S('<path d="M4 6h16M4 11h16M4 16h8"/><path d="m16 14.5 4.5 2.6-4.5 2.6z" fill="currentColor" stroke="none"/>'),
copy:S('<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1"/>'),
speed:S('<path d="M12 14.5 16 9"/><path d="M4.5 18a8.5 8.5 0 1 1 15 0"/><circle cx="12" cy="14.5" r="1.4" fill="currentColor" stroke="none"/>'),
refresh:S('<path d="M20 12a8 8 0 1 1-2.34-5.66"/><path d="M20 4v4.5h-4.5"/>'),
shield:S('<path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z"/><path d="m9 12 2 2 4-4"/>'),
gmail:'<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285F4" d="M4 20h3V10L2.5 6.5V18c0 1.1.9 2 2 2z"/><path fill="#34A853" d="M17 20h3c1.1 0 2-.9 2-2V6.5L17 10z"/><path fill="#FBBC04" d="M2.5 6.5 7 10V4.5L4.6 2.9C3.6 2.2 2.5 3 2.5 4.2z"/><path fill="#EA4335" d="M7 10 12 6.5 17 10V4.5L12 8 7 4.5z"/><path fill="#C5221F" d="M17 4.5V10l4.5-3.5V4.2c0-1.2-1.1-2-2.1-1.3z"/></svg>',
instagram:'<svg viewBox="0 0 24 24" aria-hidden="true"><defs><linearGradient id="igg" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#FFD600"/><stop offset=".5" stop-color="#FF0069"/><stop offset="1" stop-color="#7638FA"/></linearGradient></defs><rect x="2.5" y="2.5" width="19" height="19" rx="5.5" fill="url(#igg)"/><circle cx="12" cy="12" r="4.2" fill="none" stroke="#fff" stroke-width="1.8"/><circle cx="17.3" cy="6.7" r="1.3" fill="#fff"/></svg>',
verified:'<svg class="vtick" viewBox="0 0 24 24" aria-label="Verified"><path fill="#1d9bf0" d="M12 1.8l2.5 2 3.2-.3 1 3 2.8 1.6-.6 3.1 1.6 2.8-2 2.5.3 3.2-3 1-1.6 2.8-3.1-.6-2.8 1.6-2.5-2-3.2.3-1-3-2.8-1.6.6-3.1L1.5 12l2-2.5-.3-3.2 3-1 1.6-2.8 3.1.6z"/><path fill="#fff" d="m10.6 14.6-2.3-2.3-1.2 1.2 3.5 3.5 6.3-6.3-1.2-1.2z"/></svg>'};

/* ---------- 04 · PALETTES + GENERATED COVER ART ----------
   pal 0-9 picks the gradient; style 0-5 picks the artwork motif. */
const PAL=[{a:'#8b2fc9',b:'#ff6a3d',c:'#e11d48',d:'#6d1fa7',e:'#c2410c'},{a:'#4338ca',b:'#0ea5e9',c:'#22d3ee',d:'#312e81',e:'#0369a1'},{a:'#d926a9',b:'#3b62ff',c:'#7c3aed',d:'#86198f',e:'#1e40af'},{a:'#0d9488',b:'#84cc16',c:'#34d399',d:'#115e59',e:'#3f6212'},{a:'#f59e0b',b:'#f43f5e',c:'#fb923c',d:'#b45309',e:'#9f1239'},{a:'#3b62ff',b:'#ec4899',c:'#8b5cf6',d:'#1d4ed8',e:'#9d174d'},{a:'#1d4ed8',b:'#22d3ee',c:'#6366f1',d:'#0c1e6e',e:'#0e7490'},{a:'#c026d3',b:'#fb923c',c:'#f43f5e',d:'#86198f',e:'#c2410c'},{a:'#059669',b:'#3b62ff',c:'#22d3ee',d:'#065f46',e:'#1e40af'},{a:'#64748b',b:'#fda4af',c:'#a78bfa',d:'#334155',e:'#7c3aed'}];
const hexA=(h,al)=>h+Math.round(al*255).toString(16).padStart(2,'0');
const palV=(p,al=1)=>`--gA:${hexA(p.a,al)};--gB:${hexA(p.b,al)};--gC:${hexA(p.c,al)};--gD:${hexA(p.d,al)};--gE:${hexA(p.e,al)}`;
function makeCover(seed,pi,style){const s=320,c=document.createElement('canvas');c.width=c.height=s;const x=c.getContext('2d'),r=mulberry(seed),p=PAL[pi%PAL.length];const g=x.createLinearGradient(0,0,s,s);g.addColorStop(0,p.d);g.addColorStop(1,p.e);x.fillStyle=g;x.fillRect(0,0,s,s);
const blob=(cx,cy,rad,col,al)=>{const rg=x.createRadialGradient(cx,cy,0,cx,cy,rad);rg.addColorStop(0,hexA(col,al));rg.addColorStop(1,col+'00');x.fillStyle=rg;x.fillRect(0,0,s,s)};
blob(s*.2,s*.15,s*.75,p.a,.95);blob(s*.85,s*.9,s*.8,p.b,.9);blob(s*.8,s*.15,s*.5,p.c,.55);
if(style===0){x.strokeStyle='rgba(255,255,255,.28)';for(let i=0;i<9;i++){x.lineWidth=i%3===0?2.4:1;x.beginPath();x.arc(s*.5,s*.52,26+i*15,0,7);x.stroke()}x.fillStyle='rgba(10,8,20,.85)';x.beginPath();x.arc(s*.5,s*.52,20,0,7);x.fill();x.fillStyle=p.b;x.beginPath();x.arc(s*.5,s*.52,7,0,7);x.fill()}
else if(style===1){const sy=s*.56,sg=x.createLinearGradient(0,sy-70,0,sy+10);sg.addColorStop(0,'#fff');sg.addColorStop(1,p.b);x.fillStyle=sg;x.beginPath();x.arc(s*.5,sy,62,Math.PI,0);x.fill();x.fillStyle='rgba(8,8,18,.55)';x.fillRect(0,sy,s,s-sy)}
else if(style===2){x.fillStyle='rgba(8,8,18,.6)';let bx=14;while(bx<s-14){const bw=14+r()*26,bh=50+r()*150;x.fillRect(bx,s-24-bh,bw,bh);bx+=bw+7}}
else if(style===3){x.lineWidth=2.4;for(let i=0;i<7;i++){x.strokeStyle=`rgba(255,255,255,${.42-i*.05})`;x.beginPath();for(let px=0;px<=s;px+=4){const py=s*.3+i*26+Math.sin(px*.02+i*1.3)*14;px===0?x.moveTo(px,py):x.lineTo(px,py)}x.stroke()}}
else if(style===4){const og=x.createRadialGradient(s*.42,s*.4,4,s*.5,s*.5,95);og.addColorStop(0,'#fff');og.addColorStop(.35,p.c);og.addColorStop(1,p.a+'00');x.fillStyle=og;x.beginPath();x.arc(s*.5,s*.48,95,0,7);x.fill()}
else{x.fillStyle='rgba(255,255,255,.5)';for(let gy=0;gy<9;gy++)for(let gx=0;gx<9;gx++){x.beginPath();x.arc(34+gx*32,34+gy*32,Math.max(.6,2.6+Math.sin(gx*.8+gy*.6)*1.4),0,7);x.fill()}}
for(let i=0;i<420;i++){x.fillStyle=`rgba(255,255,255,${r()*.07})`;x.fillRect(r()*s,r()*s,1,1)}
const vg=x.createRadialGradient(s/2,s/2,s*.3,s/2,s/2,s*.78);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(0,0,0,.42)');x.fillStyle=vg;x.fillRect(0,0,s,s);return c.toDataURL('image/png')}
function makeAvatar(l){const s=160,c=document.createElement('canvas');c.width=c.height=s;const x=c.getContext('2d');const g=x.createLinearGradient(0,0,s,s);g.addColorStop(0,'#3b62ff');g.addColorStop(.6,'#7c3aed');g.addColorStop(1,'#ff6a3d');x.fillStyle=g;x.beginPath();x.arc(s/2,s/2,s/2,0,7);x.fill();x.fillStyle='#fff';x.font='700 74px Inter,Roboto,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(l,s/2,s/2+4);return c.toDataURL('image/png')}
function makeLogo(sz){const c=document.createElement('canvas');c.width=c.height=sz;const x=c.getContext('2d');const rr=(a,b,w,h,r)=>{x.beginPath();x.moveTo(a+r,b);x.arcTo(a+w,b,a+w,b+h,r);x.arcTo(a+w,b+h,a,b+h,r);x.arcTo(a,b+h,a,b,r);x.arcTo(a,b,a+w,b,r);x.closePath()};const g=x.createLinearGradient(0,0,sz,sz);g.addColorStop(0,'#3b62ff');g.addColorStop(.55,'#7c3aed');g.addColorStop(1,'#ff6a3d');rr(0,0,sz,sz,sz*.27);x.fillStyle=g;x.fill();x.fillStyle='#fff';x.beginPath();x.moveTo(sz*.4,sz*.3);x.lineTo(sz*.74,sz*.5);x.lineTo(sz*.4,sz*.7);x.closePath();x.fill();return c.toDataURL('image/png')}

/* ---------- 05 · CATALOG LOADER ----------
   Reads window.INTENSE_SONGS from index.html and turns every entry into
   a playable track object. Missing optional fields get safe defaults. */
const CATALOG=Array.isArray(window.INTENSE_SONGS)?window.INTENSE_SONGS:[];
function buildTrack(e,i){
  const kind=e.kind||(e.url?'stream':'demo');
  const pal=Number.isFinite(e.pal)?e.pal:(i%PAL.length);
  const style=Number.isFinite(e.style)?e.style:(i%6);
  const seed=e.seed||hashSeed(String(e.id||('t'+i)));
  const tags=Array.isArray(e.tags)?[...e.tags]:[];
  const box=e.box==='web'?'web':'main';
  if(box==='web'&&!tags.includes('web'))tags.push('web');
  return {id:String(e.id||('t'+i)),title:e.title||'Untitled',artist:e.artist||'Unknown artist',
    album:e.album||'Single',dur:e.dur||200,pal,style,seed,bpm:e.bpm||100,
    energy:Number.isFinite(e.energy)?e.energy:.6,region:e.region||'xx',tags,kind,box,
    url:e.url||'',cover:e.cover||makeCover(seed,pal,style),credit:e.credit||''};
}
let tracks=CATALOG.map(buildTrack);
const byId=id=>tracks.find(t=>t.id===id);
const isWeb=t=>t.box==='web';

/* ---------- 06 · STATE + STORAGE ---------- */
const LS='intense.v9';
let state={theme:'dark',settings:{volume:80,muted:false,flow:true,grain:true,sleepMin:0,rate:1,smart:true,aiKey:''},
  favs:[],playlists:[{id:'pl1',name:'After Dark',ids:[],pal:2},{id:'pl2',name:'Deep Focus',ids:[],pal:8}],
  plays:{},lastPlayed:{},fileMeta:{},info:{},art:{},downloaded:[],lyricOverride:{},notifyCommunity:false,repeat:'off'};
try{const raw=localStorage.getItem(LS)||localStorage.getItem('intense.v8');if(raw){const p=JSON.parse(raw);state={...state,...p,settings:{...state.settings,...(p.settings||{})},art:p.art||{},lyricOverride:p.lyricOverride||{}}}}catch(e){}
/* seed playlists from whatever exists in your catalog, then prune dead ids */
(function seedPlaylists(){
  const night=tracks.filter(t=>t.tags.includes('night')).slice(0,6).map(t=>t.id);
  const focus=tracks.filter(t=>t.tags.includes('focus')||t.tags.includes('calm')).slice(0,6).map(t=>t.id);
  const p1=state.playlists.find(p=>p.id==='pl1'),p2=state.playlists.find(p=>p.id==='pl2');
  if(p1&&!p1.ids.length)p1.ids=night; if(p2&&!p2.ids.length)p2.ids=focus;
  state.playlists.forEach(p=>p.ids=p.ids.filter(byId));
  state.favs=state.favs.filter(byId);
  if(!state.favs.length)state.favs=tracks.slice(0,2).map(t=>t.id);
})();
const save=debounce(()=>{try{localStorage.setItem(LS,JSON.stringify(state))}catch(e){}},220);
tracks.forEach(t=>{if(state.art[t.id])t.cover=state.art[t.id]});
const favSet=new Set(state.favs);const isFav=id=>favSet.has(id);const inAnyPl=id=>state.playlists.some(p=>p.ids.includes(id));
let db=null,dbOk=false;const memBlobs=new Map();
function openDB(){return new Promise(res=>{try{const rq=indexedDB.open('intense-audio',1);rq.onupgradeneeded=()=>rq.result.createObjectStore('files',{keyPath:'id'});rq.onsuccess=()=>{db=rq.result;dbOk=true;res(true)};rq.onerror=()=>res(false)}catch(e){res(false)}})}
function idbPut(rec){return new Promise(res=>{if(!dbOk){memBlobs.set(rec.id,rec.blob);return res(false)}try{const tx=db.transaction('files','readwrite');tx.objectStore('files').put(rec);tx.oncomplete=()=>res(true);tx.onerror=()=>{memBlobs.set(rec.id,rec.blob);res(false)}}catch(e){memBlobs.set(rec.id,rec.blob);res(false)}})}
function idbDel(id){return new Promise(res=>{memBlobs.delete(id);if(!dbOk)return res();try{const tx=db.transaction('files','readwrite');tx.objectStore('files').delete(id);tx.oncomplete=()=>res();tx.onerror=()=>res()}catch(e){res()}})}
function idbAll(){return new Promise(res=>{if(!dbOk)return res([]);try{const rq=db.transaction('files').objectStore('files').getAll();rq.onsuccess=()=>res(rq.result||[]);rq.onerror=()=>res([])}catch(e){res([])}})}

/* ---------- 07 · AUDIO ENGINE ----------
   demo = synthesised preview · stream/file = HTMLAudio · yt = IFrame API */
function buildPattern(t){const r=mulberry(t.seed||42);const roots=[45,43,41,40,38];const root=roots[Math.floor(r()*roots.length)];const minor=[0,2,3,5,7,8,10];const progs=[[0,5,3,6],[0,3,5,6],[0,5,2,6],[0,2,5,4]];const prog=progs[Math.floor(r()*progs.length)];const arp=[];for(let i=0;i<64;i++)arp.push(Math.floor(r()*8));const hats=[];for(let i=0;i<16;i++)hats.push(r()<(.25+t.energy*.45));const plucks=[];for(let i=0;i<16;i++)plucks.push(r()<(.3+t.energy*.5));return{root,minor,prog,arp,hats,plucks,bpm:t.bpm||100,energy:t.energy??.5}}
const nf=n=>440*Math.pow(2,(n-69)/12);
function makeRig(ctx,live){const master=ctx.createGain();master.gain.value=live?(state.settings.muted?0:state.settings.volume/100):.8;const comp=ctx.createDynamicsCompressor();comp.threshold.value=-16;comp.ratio.value=5;comp.knee.value=18;master.connect(comp);let analyser=null;if(live){analyser=ctx.createAnalyser();analyser.fftSize=256;analyser.smoothingTimeConstant=.82;comp.connect(analyser);analyser.connect(ctx.destination)}else comp.connect(ctx.destination);
const rate=ctx.sampleRate,len=Math.floor(rate*2.2),ir=ctx.createBuffer(2,len,rate);for(let ch=0;ch<2;ch++){const d=ir.getChannelData(ch);for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/len,2.6)}
const conv=ctx.createConvolver();conv.buffer=ir;const wet=ctx.createGain();wet.gain.value=.3;master.connect(wet);wet.connect(conv);conv.connect(comp);
const dly=ctx.createDelay(1.2);dly.delayTime.value=.29;const fb=ctx.createGain();fb.gain.value=.34;const send=ctx.createGain();send.connect(dly);dly.connect(fb);fb.connect(dly);dly.connect(master);
return{ctx,master,comp,analyser,dlySend:send,active:live?new Set():null}}
function spawn(rig,src,g,end){if(rig.active){const rec={src,g};rig.active.add(rec);src.onended=()=>rig.active.delete(rec)}try{src.stop(end)}catch(e){}}
function pad(rig,pat,freqs,t,dur){freqs.forEach((f,i)=>{const c=rig.ctx,o=c.createOscillator();o.type=i===0?'sawtooth':'triangle';o.frequency.value=f;o.detune.value=(i-1)*7;const fl=c.createBiquadFilter();fl.type='lowpass';fl.frequency.value=700+pat.energy*700;fl.Q.value=.6;const g=c.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.05,t+Math.min(.7,dur*.3));g.gain.setValueAtTime(.05,t+Math.max(dur-1,dur*.6));g.gain.linearRampToValueAtTime(0,t+dur);o.connect(fl);fl.connect(g);g.connect(rig.master);o.start(t);spawn(rig,o,g,t+dur+.05)})}
function bass(rig,f,t,dur){const c=rig.ctx,o=c.createOscillator();o.type='sine';o.frequency.value=f;const o2=c.createOscillator();o2.type='triangle';o2.frequency.value=f;const g=c.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.16,t+.03);g.gain.exponentialRampToValueAtTime(.001,t+dur);const g2=c.createGain();g2.gain.value=.35;o2.connect(g2);g2.connect(g);o.connect(g);g.connect(rig.master);o.start(t);o2.start(t);spawn(rig,o,g,t+dur+.05);try{o2.stop(t+dur+.05)}catch(e){}}
function pluck(rig,f,t){const c=rig.ctx,o=c.createOscillator();o.type='triangle';o.frequency.value=f;const g=c.createGain();g.gain.setValueAtTime(.09,t);g.gain.exponentialRampToValueAtTime(.001,t+.34);o.connect(g);g.connect(rig.master);g.connect(rig.dlySend);o.start(t);spawn(rig,o,g,t+.4)}
function hat(rig,t){const c=rig.ctx,len=Math.floor(c.sampleRate*.05),b=c.createBuffer(1,len,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*(1-i/len);const s=c.createBufferSource();s.buffer=b;const hp=c.createBiquadFilter();hp.type='highpass';hp.frequency.value=7500;const g=c.createGain();g.gain.value=.05;s.connect(hp);hp.connect(g);g.connect(rig.master);s.start(t);spawn(rig,s,g,t+.06)}
function kick(rig,t){const c=rig.ctx,o=c.createOscillator();o.type='sine';o.frequency.setValueAtTime(130,t);o.frequency.exponentialRampToValueAtTime(42,t+.11);const g=c.createGain();g.gain.setValueAtTime(.22,t);g.gain.exponentialRampToValueAtTime(.001,t+.22);o.connect(g);g.connect(rig.master);o.start(t);spawn(rig,o,g,t+.26)}
function noteOf(pat,deg,oct){const o=Math.floor(deg/7);return pat.root+pat.minor[((deg%7)+7)%7]+12*(o+(oct||0))}
function scheduleStep(rig,pat,idx,t,rate){const base=60/pat.bpm/2,beat=idx/2,bar=Math.floor(beat/4),chord=pat.prog[bar%4],sd=base/rate;
if(idx%8===0)pad(rig,pat,[nf(noteOf(pat,chord,1)),nf(noteOf(pat,chord+2,1)),nf(noteOf(pat,chord+4,1)),nf(noteOf(pat,chord,2))],t,sd*8);
if(idx%4===0)bass(rig,nf(noteOf(pat,chord,0)),t,sd*3.4);
if(pat.energy>.55&&idx%4===2)bass(rig,nf(noteOf(pat,chord+4,0)),t,sd*1.6);
if(pat.plucks[idx%16]&&pat.energy>.2)pluck(rig,nf(noteOf(pat,chord+pat.arp[idx%64],2)),t);
if(pat.energy>.5){if(idx%4===0)kick(rig,t);if(pat.hats[idx%16]&&idx%2===1)hat(rig,t)}else if(pat.energy>.25&&idx%8===4)hat(rig,t)}
let ytPlayer=null,ytCur=null,ytWatch=null,loadCb=()=>{};
function loadYTApi(){return new Promise(res=>{if(window.YT&&window.YT.Player)return res();const prev=window.onYouTubeIframeAPIReady;window.onYouTubeIframeAPIReady=()=>{if(prev)try{prev()}catch(e){};res()};const s=document.createElement('script');s.src='https://www.youtube.com/iframe_api';s.onerror=()=>res();document.head.appendChild(s);setTimeout(res,6000)})}
async function ensureYT(id){await loadYTApi();if(!(window.YT&&window.YT.Player))throw new Error('yt');if(ytPlayer)return ytPlayer;
return new Promise((res,rej)=>{try{ytPlayer=new YT.Player('ytPlayer',{width:360,height:200,videoId:id,playerVars:{controls:0,disablekb:1,playsinline:1,rel:0,modestbranding:1,iv_load_policy:3},events:{
onReady:()=>{try{ytPlayer.setVolume(state.settings.muted?0:state.settings.volume);ytPlayer.setPlaybackRate(state.settings.rate||1)}catch(e){}res(ytPlayer)},
onStateChange:e=>{if(e.data===YT.PlayerState.BUFFERING&&ytCur===currentId)loadCb(true);
if(e.data===YT.PlayerState.PLAYING&&ytCur===currentId){loadCb(false);const d=ytPlayer.getDuration();if(d>0){const t=byId(ytCur);if(t){t.dur=Math.round(d);refreshDurations(ytCur)}}}
if(e.data===YT.PlayerState.ENDED&&ytCur===currentId)Engine.onEnded()},
onError:()=>{loadCb(false);toast('YouTube blocked this video — opening it');window.open(byId(ytCur)?.url||'https://youtu.be/'+id,'_blank')}}});ytCur=id}catch(e){rej(e)}})}
function ytWatchdog(){clearTimeout(ytWatch);ytWatch=setTimeout(()=>{if(Engine.kind==='yt'&&Engine.playing&&ytPlayer){try{const st=ytPlayer.getPlayerState();if(st!==YT.PlayerState.PLAYING&&st!==YT.PlayerState.BUFFERING){ytPlayer.playVideo();setTimeout(()=>{try{if(ytPlayer.getPlayerState()!==YT.PlayerState.PLAYING){loadCb(false);toast('YouTube not starting — opening it');window.open(byId(currentId).url,'_blank')}}catch(e){}},1800)}}catch(e){}}},2500)}
const Engine=(()=>{let ctx=null,rig=null,kind=null,track=null,playing=false,pos=0,anchor=0,sched=null,nextTime=0,stepIdx=0,pat=null,onEnded=()=>{};const els=new Map();
const api={get analyser(){return rig&&rig.analyser},get playing(){return playing},get track(){return track},get kind(){return kind},set onEnded(f){onEnded=f},set onLoading(f){loadCb=f}};
function ensure(){if(ctx)return true;const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return false;ctx=new AC();rig=makeRig(ctx,true);return true}
function resume(){if(ctx&&ctx.state==='suspended')ctx.resume().catch(()=>{})}
function stopActive(){if(!rig||!rig.active)return;const now=ctx.currentTime;rig.active.forEach(({src,g})=>{try{g.gain.cancelScheduledValues(now);g.gain.setTargetAtTime(0,now,.02);src.stop(now+.1)}catch(e){}});rig.active.clear()}
function stopAllSources(){els.forEach(r=>{try{r.el.pause()}catch(e){}});if(ytPlayer){try{ytPlayer.pauseVideo()}catch(e){}}clearInterval(sched);stopActive()}
function rate(){return state.settings.rate||1}
function startSched(){clearInterval(sched);const base=60/pat.bpm/2;stepIdx=Math.floor(pos/base);nextTime=ctx.currentTime+.06;sched=setInterval(()=>{if(!playing)return;const sd=base/rate();while(nextTime<ctx.currentTime+.35){if(stepIdx*base>=track.dur)break;scheduleStep(rig,pat,stepIdx,nextTime,rate());nextTime+=sd;stepIdx++}},90)}
function getEl(t){let rec=els.get(t.id);if(!rec){const el=new Audio();el.preload='auto';el.referrerPolicy='no-referrer';el.src=t.url;
if(t.kind==='file'){ensure();const src=ctx.createMediaElementSource(el);src.connect(rig.master)}
rec={el,retried:false};
el.addEventListener('ended',()=>onEnded());
el.addEventListener('loadedmetadata',()=>{if(isFinite(el.duration)&&el.duration>0){t.dur=Math.round(el.duration);refreshDurations(t.id)}});
el.addEventListener('loadstart',()=>{if(track&&track.id===t.id)loadCb(true)});
el.addEventListener('waiting',()=>{if(track&&track.id===t.id)loadCb(true)});
el.addEventListener('canplay',()=>{if(track&&track.id===t.id)loadCb(false)});
el.addEventListener('playing',()=>{if(track&&track.id===t.id)loadCb(false)});
el.addEventListener('error',()=>{if(track&&track.id===t.id){if(!rec.retried){rec.retried=true;const s=el.src;try{el.removeAttribute('src');el.src=s;el.load();if(playing)el.play().catch(()=>{})}catch(e){}}else{loadCb(false);toast('Stream unavailable — check your connection');playing=false;paintLive()}}});
try{el.load()}catch(e){}els.set(t.id,rec)}return rec.el}
api.preload=id=>{const t=byId(id);if(!t||t.kind==='demo')return;if(t.kind==='yt'){loadYTApi();return}getEl(t)};
api.setTrack=t=>{stopAllSources();playing=false;track=t;kind=t.kind;pos=0;
if(kind==='demo')pat=buildPattern(t);
else if(kind==='yt'){ytCur=(t.url.match(/(?:v=|youtu\.be\/|embed\/)([\w-]{11})/)||[])[1]||t.url;if(ytPlayer){try{ytPlayer.stopVideo()}catch(e){}}}
else{const el=getEl(t);try{el.currentTime=0}catch(e){}el.playbackRate=rate();el.volume=state.settings.volume/100;el.muted=state.settings.muted}};
api.play=async()=>{if(!track)return;stopAllSources();
if(kind==='demo'){if(!ensure()){toast('Audio is not supported here');return}resume();playing=true;anchor=ctx.currentTime-pos/rate();startSched();loadCb(false);paintLive();return}
if(kind==='yt'){playing=true;loadCb(true);paintLive();try{const vid=(track.url.match(/(?:v=|youtu\.be\/|embed\/)([\w-]{11})/)||[])[1];const p=await ensureYT(vid);ytCur=vid;p.setVolume(state.settings.muted?0:state.settings.volume);p.setPlaybackRate(rate());p.playVideo();ytWatchdog()}catch(e){loadCb(false);toast('YouTube unavailable');playing=false;paintLive()}return}
ensure();resume();loadCb(true);const el=getEl(track);el.playbackRate=rate();el.volume=state.settings.volume/100;el.muted=state.settings.muted;
el.play().catch(()=>{loadCb(false);toast('Could not start that stream');playing=false;paintLive()});playing=true;paintLive()};
api.pause=()=>{if(track){if(kind==='demo'&&ctx){pos=api.time();stopActive();clearInterval(sched)}else if(kind==='yt'){clearTimeout(ytWatch);if(ytPlayer)try{ytPlayer.pauseVideo()}catch(e){}}else{const r=els.get(track.id);if(r){r.el.pause();pos=r.el.currentTime}}}playing=false;loadCb(false);paintLive()};
api.toggle=()=>playing?api.pause():api.play();
api.time=()=>{if(!track)return 0;if(kind==='demo')return playing&&ctx?clamp((ctx.currentTime-anchor)*rate(),0,track.dur):pos;if(kind==='yt'){if(ytPlayer)try{return ytPlayer.getCurrentTime()||0}catch(e){}return 0}const r=els.get(track.id);return r?r.el.currentTime:pos};
api.seek=t=>{if(!track)return;t=clamp(t,0,track.dur);if(kind==='demo'){pos=t;if(playing&&ctx){stopActive();anchor=ctx.currentTime-t/rate();startSched()}}else if(kind==='yt'){if(ytPlayer)try{ytPlayer.seekTo(t,true)}catch(e){}}else{const r=els.get(track.id);if(r){try{r.el.currentTime=t}catch(e){}}pos=t}paintSeek(t,track.dur)};
api.tick=()=>{if(playing&&kind==='demo'&&track&&api.time()>=track.dur-.05){api.pause();pos=0;onEnded()}};
api.volume=v=>{if(rig&&ctx)rig.master.gain.setTargetAtTime(state.settings.muted?0:v/100,ctx.currentTime,.03);els.forEach(r=>r.el.volume=v/100);if(ytPlayer)try{ytPlayer.setVolume(state.settings.muted?0:v)}catch(e){}};
api.mute=m=>{if(rig&&ctx)rig.master.gain.setTargetAtTime(m?0:state.settings.volume/100,ctx.currentTime,.03);els.forEach(r=>r.el.muted=m);if(ytPlayer)try{m?ytPlayer.mute():ytPlayer.unMute()}catch(e){}};
api.applyRate=()=>{if(kind==='demo'&&playing&&ctx){const p=api.time();stopActive();pos=p;anchor=ctx.currentTime-p/rate();startSched()}els.forEach(r=>r.el.playbackRate=rate());if(ytPlayer)try{ytPlayer.setPlaybackRate(rate())}catch(e){}};
api.stopAll=()=>{api.pause();stopActive()};return api})();
async function renderOffline(t){const sr=32000;const oc=new OfflineAudioContext(2,Math.ceil(t.dur*sr),sr);const rig=makeRig(oc,false);const pat=buildPattern(t);const base=60/pat.bpm/2;for(let i=0;i*base<t.dur;i++)scheduleStep(rig,pat,i,i*base,1);return oc.startRendering()}
function encodeWav(buf){const ch=buf.numberOfChannels,len=buf.length,sr=buf.sampleRate,bytes=44+len*ch*2,ab=new ArrayBuffer(bytes),v=new DataView(ab);const ws=(o,s)=>{for(let i=0;i<s.length;i++)v.setUint8(o+i,s.charCodeAt(i))};ws(0,'RIFF');v.setUint32(4,bytes-8,true);ws(8,'WAVE');ws(12,'fmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,ch,true);v.setUint32(24,sr,true);v.setUint32(28,sr*ch*2,true);v.setUint16(32,ch*2,true);v.setUint16(34,16,true);ws(36,'data');v.setUint32(40,len*ch*2,true);let o=44;const ds=[];for(let c=0;c<ch;c++)ds.push(buf.getChannelData(c));for(let i=0;i<len;i++)for(let c=0;c<ch;c++){let s=Math.max(-1,Math.min(1,ds[c][i]));v.setInt16(o,s<0?s*0x8000:s*0x7FFF,true);o+=2}return ab}
function saveBlob(blob,name){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000)}

/* ---------- 08 · QUEUE / TRANSPORT ---------- */
let queue=tracks.filter(t=>!isWeb(t)).map(t=>t.id),qi=0,currentId=queue[0],sleepEndsAt=0;
function warmNext(){[1,2,3].forEach(k=>{const id=queue[(qi+k)%queue.length];if(id&&id!==currentId)Engine.preload(id)})}
function playTrack(id,ctxIds){const t=byId(id);if(!t)return;
if(ctxIds&&ctxIds.length){queue=ctxIds.slice();qi=queue.indexOf(id);if(qi<0){queue.unshift(id);qi=0}}else{qi=queue.indexOf(id);if(qi<0){queue=[id,...queue];qi=0}}
currentId=id;state.plays[id]=(state.plays[id]||0)+1;state.lastPlayed[id]=Date.now();save();
setArtLoading(true);Engine.setTrack(t);Engine.play();applyTrackUI(t);mediaSession(t);ensureArt(t);warmNext();
if($('full').classList.contains('open'))ensureLyrics(t)}
function smartPick(){const cur=byId(currentId);const pool=queue.filter(id=>id!==currentId&&byId(id));if(!pool.length)return null;
const ws=pool.map(id=>{const t=byId(id);let w=1+(state.plays[id]||0)*2.5;w+=t.tags.filter(x=>cur.tags.includes(x)).length*1.6;if(t.region===cur.region)w+=2.2;if(Date.now()-(state.lastPlayed[id]||0)<120000)w*=.25;return w});
let sum=ws.reduce((a,b)=>a+b,0),r=Math.random()*sum;for(let i=0;i<pool.length;i++){r-=ws[i];if(r<=0)return pool[i]}return pool[pool.length-1]}
function nextTrack(auto){if(!queue.length)return;if(state.repeat==='one'&&auto){Engine.seek(0);Engine.play();return}
if(state.settings.smart){const id=smartPick();if(id){qi=queue.indexOf(id);playTrack(id);return}}
qi++;if(qi>=queue.length){if(state.repeat==='all'||!auto)qi=0;else{qi=queue.length-1;Engine.pause();Engine.seek(byId(currentId).dur);return}}playTrack(queue[qi])}
function prevTrack(){if(Engine.time()>3){Engine.seek(0);return}qi=qi<=0?queue.length-1:qi-1;playTrack(queue[qi])}
Engine.onEnded=()=>nextTrack(true);
function setArtLoading(on){$('miniArtWrap').classList.toggle('loading',on);$('coverCard').classList.toggle('loading',on)}
Engine.onLoading=on=>setArtLoading(on);
function mediaSession(t){if(!('mediaSession'in navigator))return;try{navigator.mediaSession.metadata=new MediaMetadata({title:t.title,artist:t.artist,album:t.album||'Intense',artwork:[{src:t.cover,sizes:'320x320',type:'image/png'}]});
navigator.mediaSession.setActionHandler('play',()=>Engine.play());navigator.mediaSession.setActionHandler('pause',()=>Engine.pause());
navigator.mediaSession.setActionHandler('previoustrack',prevTrack);navigator.mediaSession.setActionHandler('nexttrack',()=>nextTrack(false));
navigator.mediaSession.setActionHandler('seekto',d=>{if(d.seekTime!=null)Engine.seek(d.seekTime)})}catch(e){}}

/* ---------- 09 · ARTWORK + LINK HEALTH ---------- */
function applyCover(t,url){t.cover=url;state.art[t.id]=url;save();if(currentId===t.id){$('miniArt').src=url;$('fpArt').src=url}
document.querySelectorAll(`[data-row="${t.id}"] img, .qrow img[data-q="${t.id}"], .wtile img[data-w="${t.id}"]`).forEach(im=>im.src=url);
if(page==='home'){renderHome();renderWeb()}if(page==='library')renderLibrary();if(page==='download')renderDownload()}
async function ensureArt(t){if(!t||state.art[t.id]||isWeb(t))return;
if(t.kind==='yt'){try{const r=await fetch('https://www.youtube.com/oembed?url='+encodeURIComponent(t.url)+'&format=json');if(r.ok){const j=await r.json();if(j.thumbnail_url)applyCover(t,j.thumbnail_url.replace('hqdefault','maxresdefault'))}}catch(e){}return}
if(t.kind!=='stream')return;
try{const q=encodeURIComponent((t.artist.split(/[,&]/)[0]+' '+t.title).trim());const r=await fetch('https://itunes.apple.com/search?term='+q+'&media=music&limit=1');if(!r.ok)return;const j=await r.json();const it=j.results&&j.results[0];if(it&&it.artworkUrl100)applyCover(t,it.artworkUrl100.replace('100x100','600x600'))}catch(e){}}
let devAvatar=null;
async function resolveDev(){if(devAvatar)return devAvatar;for(const p of ['https://api.allorigins.win/raw?url=','https://corsproxy.io/?url=']){try{const r=await fetch(p+encodeURIComponent(DEV_IBB));const html=await r.text();const doc=new DOMParser().parseFromString(html,'text/html');const og=doc.querySelector('meta[property="og:image"]');if(og&&og.content){devAvatar=og.content;return devAvatar}}catch(e){}}return devAvatar}
const linkHealth={};
function probeAudio(url,timeout=9000){return new Promise(res=>{const a=new Audio();a.preload='metadata';a.referrerPolicy='no-referrer';const to=setTimeout(()=>{a.src='';res(false)},timeout);
a.onloadedmetadata=()=>{clearTimeout(to);const ok=isFinite(a.duration)&&a.duration>0;a.src='';res(ok)};a.onerror=()=>{clearTimeout(to);a.src='';res(false)};a.src=url})}
async function probeLink(t){if(!t)return;if(t.kind==='demo'){linkHealth[t.id]='ok';return true}
if(t.kind==='yt'){try{const r=await fetch('https://www.youtube.com/oembed?url='+encodeURIComponent(t.url)+'&format=json');linkHealth[t.id]=r.ok?'ok':'bad'}catch(e){linkHealth[t.id]='bad'}return linkHealth[t.id]==='ok'}
const ok=await probeAudio(t.url);linkHealth[t.id]=ok?'ok':'bad';return ok}
async function checkAllLinks(){for(const t of tracks.filter(x=>x.kind!=='demo')){await probeLink(t);if(sheetKind==='links')renderLinksSheet();if(page==='home')renderWeb()}toast('Link check complete')}
function renderLinksSheet(){const b=$('sheetBody');if(sheetKind!=='links')return;
b.innerHTML=`<p class="note" style="margin-top:0">Live reachability of every source in your catalog. Failed links auto-retry once in the player.</p>`+
tracks.filter(t=>t.kind!=='demo').map(t=>{const h=linkHealth[t.id];const badge=h==='ok'?'<span class="vbadge ok">OK</span>':h==='bad'?'<span class="vbadge bad">FAIL</span>':'<span class="vbadge warn">…</span>';
return `<div class="vrow"><img src="${t.cover}" alt="" style="width:38px;height:38px;border-radius:9px;object-fit:cover"><div class="meta"><div class="t">${esc(t.title)}</div><div class="a">${esc(t.artist)} · ${t.kind==='yt'?'YouTube':t.kind==='file'?'device':'stream'}</div></div>${badge}</div>`}).join('')+
`<div style="margin-top:12px"><button class="btn pri wide" data-action="check-links">${IC.refresh}Re-check all links</button></div>`}

/* ---------- 10 · WEB VAULT (box:"web") ---------- */
function webList(){return tracks.filter(t=>isWeb(t)&&linkHealth[t.id]!=='bad')}
function renderWeb(){const list=webList();$('webCount').textContent=list.length+' verified';const sc=$('webScroll');const st=sc.scrollTop;
sc.innerHTML=list.map(t=>{const live=t.id===currentId;return `<div class="wtile" data-w="${t.id}" data-action="play-track" data-id="${t.id}" data-ctx="web"><img data-w="${t.id}" src="${t.cover}" alt=""><div class="meta"><div class="t">${esc(t.title)}</div><div class="a">${esc(t.artist)}${t.credit?' · '+esc(t.credit):''}</div></div><button class="pb" data-playbtn data-action="tile-play" data-id="${t.id}" aria-label="Play ${esc(t.title)}">${live&&Engine.playing?IC.pause.replace('<svg','<svg class="pause"'):IC.play}</button></div>`}).join('')||`<div class="empty">${IC.globe}Checking free sources…</div>`;
sc.scrollTop=st}
async function loadWebSources(){tracks.filter(isWeb).forEach(t=>{if(linkHealth[t.id]===undefined)linkHealth[t.id]='ok'});renderWeb();
for(const t of tracks.filter(x=>isWeb(x)&&x.url.includes('incompetech'))){await probeLink(t)}renderWeb();
/* merge extra Creative-Commons items from Internet Archive, verified before display */
try{const r=await fetch('https://archive.org/advancedsearch.php?q=collection%3Anetlabels+AND+mediatype%3Aaudio&fl%5B%5D=identifier&fl%5B%5D=title&fl%5B%5D=creator&rows=8&page=1&output=json');
if(r.ok){const j=await r.json();for(const d of ((j.response&&j.response.docs)||[])){const id='ia-'+d.identifier;if(byId(id))continue;
try{const mr=await fetch('https://archive.org/metadata/'+d.identifier);if(!mr.ok)continue;const mj=await mr.json();
const f=(mj.files||[]).find(x=>/MP3/.test(x.format||'')&&/\.mp3$/.test(x.name));if(!f)continue;
const url='https://archive.org/download/'+d.identifier+'/'+encodeURIComponent(f.name).replace(/%2F/g,'/');
if(!await probeAudio(url))continue;
const seed=hashSeed(id),pal=Math.floor(Math.random()*PAL.length),style=Math.floor(Math.random()*6);
tracks.push({id,title:f.title||d.title||d.identifier,artist:f.artist||d.creator||'Internet Archive',album:'Internet Archive · CC',
dur:Math.round(parseFloat(f.length||'0'))||200,pal,style,seed,bpm:100,energy:.6,region:'xx',tags:['web'],kind:'stream',box:'web',
url,cover:'https://archive.org/services/img/'+d.identifier,credit:(mj.metadata&&mj.metadata.licenseurl)||'CC · Internet Archive'});
linkHealth[id]='ok';renderWeb()}catch(e){}}}}catch(e){}
renderWeb()}

/* ---------- 11 · LYRICS (auto-scroll, no highlight) + VERIFIER ---------- */
const lyricCache={},lyricMeta={};
const norm=s=>String(s).toLowerCase().replace(/\(.*?\)|\[.*?\]/g,'').replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim();
const toks=s=>new Set(norm(s).split(' ').filter(Boolean));
function overlap(a,b){const A=toks(a),B=toks(b);if(!A.size||!B.size)return 0;let i=0;A.forEach(x=>{if(B.has(x))i++});return i/Math.max(A.size,B.size)}
const lyricEntry=t=>{const L=window.INTENSE_LYRICS;return (L&&L.tracks&&L.tracks[t.id])||null};
function distribute(lines,dur){const start=4,end=Math.max(start+16,(dur||200)-6);return lines.map((text,i)=>[start+(end-start)*i/Math.max(1,lines.length-1),text])}
async function resolveIdentity(t){if(t.kind==='yt'){try{const r=await fetch('https://www.youtube.com/oembed?url='+encodeURIComponent(t.url)+'&format=json');if(r.ok){const j=await r.json();const title=j.title||'',author=j.author_name||'';const m=title.split(' - ');let artist=author,t2=title;if(m.length>=2){artist=m[0];t2=m.slice(1).join(' - ')}t2=t2.replace(/\(.*?\)|\[.*?\]/g,'').replace(/official (music )?video|official audio|lyrics?/gi,'').trim();return{artist:artist.replace(/VEVO$/i,'').trim(),title:t2,source:'YouTube oEmbed'}}}catch(e){}}
return{artist:t.artist,title:t.title,source:t.kind==='file'?'device metadata':'catalog'}}
async function metaCrossCheck(artist,title){try{const r=await fetch('https://itunes.apple.com/search?term='+encodeURIComponent(artist+' '+title)+'&media=music&limit=1');if(!r.ok)return false;const j=await r.json();const it=j.results&&j.results[0];if(!it)return false;return overlap(it.trackName||'',title)>=.5||overlap(it.artistName||'',artist)>=.5}catch(e){return false}}
function ensureLyrics(t){if(!t)return;
if(state.lyricOverride&&state.lyricOverride[t.id]){const lines=String(state.lyricOverride[t.id]).split(/\n+/).map(s=>s.trim()).filter(Boolean);lyricCache[t.id]={lines:distribute(lines,t.dur),src:'override'};lyricMeta[t.id]={status:'override',identity:1,meta:true,query:t.artist+' — '+t.title,source:'your override'};renderLyrics();return}
if(lyricCache[t.id]){renderLyrics();return}
const e=lyricEntry(t);
if(e&&e.lrc){lyricCache[t.id]={lines:e.lrc,src:'local'};lyricMeta[t.id]={status:'verified',identity:1,meta:true,query:t.artist+' — '+t.title,source:'lyrics.js'};renderLyrics();return}
if(e&&e.instrumental){lyricCache[t.id]={lines:[[0,'[Instrumental]']],src:'instrumental'};lyricMeta[t.id]={status:'instrumental',identity:1,meta:true,query:t.artist+' — '+t.title,source:'lyrics.js'};renderLyrics();return}
lyricCache[t.id]={lines:[[0,'Loading & verifying lyrics…']],src:'loading'};renderLyrics();
(async()=>{const id=await resolveIdentity(t);if(currentId!==t.id)return;
const identity=Math.max(overlap(id.title,t.title),overlap(id.artist,t.artist));const meta=await metaCrossCheck(id.artist,id.title);if(currentId!==t.id)return;
const artist=(e&&e.fetch&&e.fetch.artist)||id.artist,title=(e&&e.fetch&&e.fetch.title)||id.title;let lines=null;
try{const r=await fetch('https://api.lyrics.ovh/v1/'+encodeURIComponent(artist)+'/'+encodeURIComponent(title));if(r.ok){const j=await r.json();if(j&&j.lyrics)lines=j.lyrics.split(/\n+/).map(s=>s.trim()).filter(Boolean)}}catch(err){}
if(currentId!==t.id)return;
if(lines){lyricCache[t.id]={lines:distribute(lines,t.dur),src:'lyrics.ovh'};lyricMeta[t.id]={status:(identity>=.5&&meta)?'verified':'partial',identity,meta,query:artist+' — '+title,source:id.source}}
else{lyricCache[t.id]={lines:[[0,'Lyrics unavailable for this track.']],src:'none'};lyricMeta[t.id]={status:'unverified',identity,meta,query:artist+' — '+title,source:id.source}}
renderLyrics()})()}
function lyricLabelSrc(src,status){if(src==='instrumental')return IC.music+'Instrumental — no lyrics';if(src==='override')return IC.verified+'Lyrics · your override';if(src==='local')return IC.verified+'Lyrics · local file';if(src==='lyrics.ovh')return (status==='verified'?IC.verified:IC.info)+(status==='verified'?'Verified lyrics · lyrics.ovh':'Lyrics · review identity');if(src==='loading')return IC.refresh+'Verifying lyrics…';return IC.info+'Lyrics unavailable'}
function renderLyrics(){const t=byId(currentId),box=$('lyricScroll'),data=t&&lyricCache[t.id],m=t&&lyricMeta[t.id];
$('lyricLabel').innerHTML=lyricLabelSrc(data?data.src:'loading',m?m.status:'');
if(!data){box.innerHTML='<div class="lyricload">Loading lyrics…</div>';return}
box.innerHTML=data.lines.map(([tm,text],i)=>`<div class="lyricline" data-action="lyric-seek" data-t="${tm}" data-i="${i}">${esc(text)}</div>`).join('');scrollLyric(true)}
let lastLyricScroll=0;$('lyricScroll').addEventListener('scroll',()=>{lastLyricScroll=Date.now()},{passive:true});
function activeLyricIdx(){const t=byId(currentId),d=t&&lyricCache[t.id];if(!d)return-1;const now=Engine.time();let idx=-1;for(let i=0;i<d.lines.length;i++)if(now>=d.lines[i][0])idx=i;return idx}
function scrollLyric(force){if(fpTab!=='lyric')return;const idx=activeLyricIdx();if(idx<0)return;const el=$('lyricScroll').children[idx];if(el&&(force||Date.now()-lastLyricScroll>2500))el.scrollIntoView({block:'center',behavior:force?'auto':'smooth'})}
function verifierSheet(id){const t=byId(id);if(!t)return;const m=lyricMeta[id]||{},st=m.status||'unverified';
const badge=(st==='verified'||st==='override'||st==='instrumental')?'<span class="vbadge ok">VERIFIED</span>':st==='partial'?'<span class="vbadge warn">REVIEW</span>':'<span class="vbadge bad">UNVERIFIED</span>';
openSheet('Lyrics verifier',`<div class="albumhero"><img src="${t.cover}" alt=""><div><div class="n">${esc(t.title)}</div><div class="s">${esc(t.artist)}</div></div>${badge}</div>
<div class="sh-sec">What is actually playing</div><div class="vrow"><div class="meta"><div class="t">${esc(m.source||'catalog')}</div><div class="a">Identity match ${Math.round((m.identity||0)*100)}% · metadata ${m.meta?'pass':'n/a'}</div></div></div>
<div class="sh-sec">Lyrics query</div><div class="vrow"><div class="meta"><div class="t">${esc(m.query||t.artist+' — '+t.title)}</div><div class="a">lyrics.ovh · ${st}</div></div></div>
<div class="sh-sec">Override with exact lyrics</div><textarea class="txt" id="lyricOverride" placeholder="Paste exact lyrics, one line per row…">${esc((state.lyricOverride&&state.lyricOverride[id])||'')}</textarea>
<div style="display:flex;gap:9px;margin-top:12px;flex-wrap:wrap"><button class="btn pri" data-action="lyric-override-save" data-id="${id}">${IC.check}Save override</button><button class="btn ghost" data-action="lyric-refresh" data-id="${id}">${IC.refresh}Re-fetch</button><button class="btn dgr" data-action="lyric-report" data-id="${id}">${IC.gmail}Report</button></div>`,{kind:'verifier'})}
const moodOf=t=>t.tags.includes('energy')?'energy':(t.tags.includes('focus')||t.tags.includes('calm'))?'focus':t.tags.includes('drive')?'drive':(t.tags.includes('warm'))?'warm':t.tags.includes('chill')?'chill':'night';
async function aiFetch(prompt){const ctl=new AbortController();const to=setTimeout(()=>ctl.abort(),6500);try{const key=(state.settings.aiKey||'').trim();const res=await fetch('https://text.pollinations.ai/'+encodeURIComponent(prompt)+(key?'?token='+encodeURIComponent(key):''),{signal:ctl.signal});clearTimeout(to);if(!res.ok)return null;return await res.text()}catch(e){clearTimeout(to);return null}}
async function aiInfo(t){if(state.info[t.id]){openSheet('About this track',infoHtml(t),{kind:'info'});return}
state.info[t.id]=`${t.title} rides a ${t.bpm||100} BPM ${moodOf(t)} groove — ${t.tags.slice(0,4).join(', ')}.`;save();openSheet('About this track',infoHtml(t),{kind:'info'});
const txt=await aiFetch(`In 2 sentences describe the mood of a ${moodOf(t)} track titled "${t.title}" by ${t.artist}. No preamble.`);
if(txt&&txt.trim().length>20){state.info[t.id]=txt.trim().slice(0,400);save();if(sheetOpen&&sheetKind==='info')$('sheetBody').innerHTML=infoHtml(t)}}
const infoHtml=t=>`<div class="albumhero"><img src="${t.cover}" alt=""><div><div class="n">${esc(t.title)}</div><div class="s">${esc(t.artist)}${t.album?' · '+esc(t.album):''}</div></div></div><p style="font-size:13.5px;line-height:1.65;color:var(--muted)">${esc(state.info[t.id]||'')}</p><p class="note" style="display:flex;align-items:center;gap:6px">${IC.spark}Auto-Generated AI Notes</p>`;

/* ---------- 12 · RENDERERS ---------- */
const PAGES=['home','library','search','download','studio'];
let page='home',homeFilter='all',libTab='albums',libFavOnly=false,libSort=0,libView='grid',libQuery='',searchTab='smart',fpTab='player';
function navTo(p){page=p;PAGES.forEach(k=>$('page-'+k).classList.toggle('active',k===p));document.querySelectorAll('.nitem').forEach(n=>n.classList.toggle('on',n.dataset.page===p));window.scrollTo(0,0);
if(p==='library')renderLibrary();if(p==='studio')renderStudio();if(p==='download')renderDownload();if(p==='search')renderSearchPanel();if(p==='home'){renderHome();renderWeb()}}
function buildNav(){const it=[['home','Home','home'],['library','Library','lib'],['search','Search','search'],['download','Download','download'],['studio','Studio','mic']];
$('bnav').innerHTML=it.map(([p,l,ic])=>`<button class="nitem ${p===page?'on':''}" data-action="nav" data-page="${p}"><span class="nic">${IC[ic]}</span>${l}</button>`).join('')}
const HOME_CHIPS=[['all','All'],['night','Late night'],['drive','Drive'],['focus','Focus'],['energy','Energy'],['chill','Chill']];
const homeList=()=>tracks.filter(t=>!isWeb(t)&&(homeFilter==='all'||t.tags.includes(homeFilter)));
/* THE SQUARE TILE BUILDER — one .stile per catalog entry */
function renderHome(){
$('homeChips').innerHTML=HOME_CHIPS.map(([k,l])=>`<button class="chip ${homeFilter===k?'on':''}" data-action="home-chip" data-k="${k}">${l}</button>`).join('');
const list=homeList();$('homeCount').textContent=list.length+' tracks';
$('songGrid').innerHTML=list.map(t=>{const live=t.id===currentId;
return `<div class="stile ${live?'live':''}" data-row="${t.id}" data-action="play-track" data-id="${t.id}" data-ctx="home" title="${esc(t.title)} — ${esc(t.artist)}">
<img src="${t.cover}" alt=""><div class="ov"><div class="t">${esc(t.title)}</div><div class="a">${esc(t.artist)}</div></div>
<button class="pb" data-playbtn data-action="tile-play" data-id="${t.id}" aria-label="Play ${esc(t.title)}">${live&&Engine.playing?IC.pause.replace('<svg','<svg class="pause"'):IC.play}</button></div>`}).join('')||`<div class="empty">${IC.music}Add a tile in index.html to begin.</div>`;
$('homeAlbums').innerHTML=albumList().map(a=>`<div class="acard" data-action="open-album" data-album="${esc(a.name)}"><img src="${a.cover}" alt=""><div class="n">${esc(a.name)}</div><div class="s">${esc(a.artist)}</div></div>`).join('');
list.forEach(ensureArt)}
const durHtml=(t,live)=>live?`<span class="roweq"><i></i><i></i><i></i></span>${Engine.playing?'Playing':'Paused'}`:fmt(t.dur)+(t.kind==='file'?' · Yours':t.kind==='yt'?' · YouTube':isWeb(t)?' · Web':t.kind==='demo'?' · Preview':' · Stream');
function albumList(){const m=new Map();tracks.forEach(t=>{const k=t.album||'Singles';if(!m.has(k))m.set(k,{name:k,artist:t.artist,cover:t.cover,ids:[]});m.get(k).ids.push(t.id)});return[...m.values()]}
function renderLibTabs(){$('libTabs').innerHTML=['Artists','Albums','Tracks','Playlists'].map(t=>`<button class="libtab ${libTab===t.toLowerCase()?'on':''}" data-action="lib-tab" data-t="${t.toLowerCase()}">${t}</button>`).join('')+`<button class="libtab" style="margin-left:auto" data-action="lib-filter" aria-label="Sort and view">${IC.filter}</button>`}
function sortItems(arr,kf){const k=kf||(x=>x.title||x.name||'');const a=[...arr];if(libSort===0)a.sort((x,y)=>k(x).localeCompare(k(y)));else if(libSort===1)a.sort((x,y)=>k(y).localeCompare(k(x)));else a.reverse();return a}
function renderLibrary(){renderLibTabs();$('favFilterBtn').innerHTML=IC.heart+(libFavOnly?'Favorites':'Favorite');$('favFilterBtn').classList.toggle('on',libFavOnly);
$('sortBtn').innerHTML=libSort===0?'Name ↑':libSort===1?'Name ↓':'Recent';$('viewBtn').innerHTML=libView==='grid'?IC.list:IC.grid;
const q=libQuery.trim().toLowerCase(),match=t=>!q||(t.title+' '+t.artist+' '+t.album).toLowerCase().includes(q),favOk=t=>!libFavOnly||isFav(t.id);let html='';
if(libTab==='tracks')html=sortItems(tracks.filter(t=>match(t)&&favOk(t))).map(trackRow).join('')||emptyMsg('No tracks match.');
else if(libTab==='albums'){const al=sortItems(albumList().filter(a=>(!q||(a.name+' '+a.artist).toLowerCase().includes(q))&&(!libFavOnly||a.ids.some(isFav))),a=>a.name);
html=libView==='grid'?`<div class="albumgrid">${al.map(a=>`<div class="acard" data-action="open-album" data-album="${esc(a.name)}"><img src="${a.cover}" alt=""><div class="n">${esc(a.name)}</div><div class="s">${esc(a.artist)} · ${a.ids.length} track${a.ids.length>1?'s':''}</div></div>`).join('')}</div>`
:al.map(a=>`<div class="lrow" data-action="open-album" data-album="${esc(a.name)}"><img src="${a.cover}" alt=""><div class="meta"><div class="t">${esc(a.name)}</div><div class="a">${esc(a.artist)} · ${a.ids.length} tracks</div></div><span class="ibtn">${IC.chevD}</span></div>`).join('');
if(!al.length)html=emptyMsg('No albums match.')}
else if(libTab==='artists'){const m=new Map();tracks.filter(t=>match(t)&&favOk(t)).forEach(t=>{if(!m.has(t.artist))m.set(t.artist,{name:t.artist,cover:t.cover,ids:[]});m.get(t.artist).ids.push(t.id)});
html=sortItems([...m.values()],a=>a.name).map(a=>`<div class="lrow artistrow" data-action="artist-play" data-artist="${esc(a.name)}"><img class="avatar" src="${a.cover}" alt=""><div class="meta"><div class="t">${esc(a.name)}</div><div class="a">${a.ids.length} track${a.ids.length>1?'s':''} in your library</div></div><button class="miniplay" data-action="artist-play" data-artist="${esc(a.name)}" aria-label="Play">${IC.play}</button></div>`).join('')||emptyMsg('No artists match.')}
else{const pls=state.playlists.filter(p=>!q||p.name.toLowerCase().includes(q));
html=`<div class="albumgrid">`+pls.map(p=>`<div class="plcard" style="${palV(PAL[(p.pal??1)%PAL.length])}" data-action="open-pl" data-pl="${p.id}"><span class="badge">${IC.music}</span><div class="pn">${esc(p.name)}</div><div class="pc">${p.ids.length} tracks</div></div>`).join('')+`<button class="newpl" data-action="new-pl">${IC.plus}New playlist</button></div>`}
$('libContent').innerHTML=html}
function trackRow(t){const live=t.id===currentId;return `<div class="lrow ${live?'live':''}" data-row="${t.id}" data-action="play-track" data-id="${t.id}" data-ctx="lib"><img src="${t.cover}" alt=""><div class="meta"><div class="t">${esc(t.title)}</div><div class="a">${esc(t.artist)}${t.album?' · '+esc(t.album):''}</div></div><span class="dur" data-dur>${durHtml(t,live)}</span><button class="ibtn ${isFav(t.id)?'faved':''}" data-action="fav" data-id="${t.id}" aria-label="Favorite">${isFav(t.id)?IC.heartFill:IC.heart}</button><button class="ibtn" data-action="menu" data-id="${t.id}" aria-label="More">${IC.dots}</button></div>`}
const emptyMsg=m=>`<div class="empty">${IC.music}${m}</div>`;
function refreshDurations(id){const t=byId(id);if(!t)return;if(id===currentId){$('timeDur').textContent=fmt(t.dur);$('fpTimeDur').textContent=fmt(t.dur)}
if(page==='library')renderLibrary();if(page==='home'){renderHome();renderWeb()}if(page==='studio')renderStudio();if(page==='download')renderDownload()}
const VIBES=[{id:'rainy',name:'Rainy late',tags:['rain','calm','night','soft'],pal:9},{id:'sunset',name:'Warm sunset',tags:['warm','chill','soft'],pal:4},{id:'neon',name:'Neon drive',tags:['neon','drive','night'],pal:2},{id:'focus',name:'Deep focus',tags:['focus','calm'],pal:8},{id:'energy',name:'Pure energy',tags:['energy','groove','fun'],pal:3},{id:'after',name:'After hours',tags:['night','chill'],pal:0}];
const NEWS=[{src:'Nightwire',date:'Dec 27, 2026',h:'Ashe tops the Global chart as Christmas classics slide',p:'Stop The Wedding! hits #1 on the Spotify Global daily chart.',vibe:'neon',tag:'Neon drive'},{src:'The Drop',date:'Dec 24, 2026',h:'Ambient sleep sessions outstream lo-fi',p:'Long-form ambient pieces are the default sound of winding down.',vibe:'rainy',tag:'Rainy late'},{src:'Signal Mag',date:'Dec 21, 2026',h:'Why producers chase the warm sunset tone',p:'Tape saturation and sun-bleached chords dominate chill rotations.',vibe:'sunset',tag:'Warm sunset'},{src:'Low End Theory',date:'Dec 18, 2026',h:'Deep-house marathons are the new focus hack',p:'Ten-minute progressive builds keep listeners in flow state longer.',vibe:'focus',tag:'Deep focus'}];
function renderSearchPanel(){$('searchSeg').innerHTML=`<button class="${searchTab==='smart'?'on':''}" data-action="search-tab" data-t="smart">${IC.spark}Smart Match</button><button class="${searchTab==='live'?'on':''}" data-action="search-tab" data-t="live">${IC.globe}Live Web</button>`;
$('smartPanel').classList.toggle('hidden',searchTab!=='smart');$('livePanel').classList.toggle('hidden',searchTab!=='live');
if(searchTab==='live')$('livePanel').innerHTML=NEWS.map(n=>`<div class="newscard"><div class="src"><span class="dot"></span>${n.src} · ${n.date}</div><h3>${n.h}</h3><p>${n.p}</p><button class="act" data-action="news-vibe" data-vibe="${n.vibe}">${IC.play}Play the ${n.tag.toLowerCase()} vibe</button></div>`).join('')}
function renderVibeGrid(){$('vibeChips').innerHTML=VIBES.map(v=>`<button class="chip" data-action="vibe-chip" data-vibe="${v.id}">${v.name}</button>`).join('');
$('searchResults').innerHTML=`<div class="sechead"><span class="sect">Explore by vibe</span><span class="secmeta">${tracks.length} tracks indexed</span></div><div class="vibegrid">${VIBES.map(v=>{const n=tracks.filter(t=>v.tags.some(x=>t.tags.includes(x))).length;return `<div class="vcard" style="${palV(PAL[v.pal])}" data-action="vibe-card" data-vibe="${v.id}"><div class="vn">${v.name}</div><div class="vc">${n} matches</div></div>`}).join('')}</div>`}
function runMatch(query,vibeId){const v=vibeId?VIBES.find(x=>x.id===vibeId):null;const tk=(query||'').toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);const vt=v?v.tags:tk.filter(x=>VIBES.some(y=>y.tags.includes(x)));
const scored=tracks.map(t=>{let s=0;const hay=(t.title+' '+t.artist+' '+t.album+' '+t.tags.join(' ')).toLowerCase();tk.forEach(x=>{if(hay.includes(x))s+=2});vt.forEach(x=>{if(t.tags.includes(x))s+=3});return{t,s}}).filter(x=>x.s>0).sort((a,b)=>b.s-a.s);
const label=v?v.name:(query||'your vibe');
if(!scored.length){$('searchResults').innerHTML=`<div class="sechead"><span class="sect">No strong matches</span><button class="pill" data-action="match-reset">Clear</button></div><div class="empty">${IC.search}Try night, drive, rain, warm, focus or energy.</div>`;return}
const max=scored[0].s;$('searchResults').dataset.ids=JSON.stringify(scored.map(x=>x.t.id));
$('searchResults').innerHTML=`<div class="sechead"><span class="sect">Matches for “${esc(label)}”</span><button class="pill" data-action="match-reset">Clear</button></div>`+scored.map(({t,s})=>`<div class="rrow" data-action="play-track" data-id="${t.id}" data-ctx="match"><img src="${t.cover}" alt=""><div class="meta"><div class="t">${esc(t.title)}</div><div class="a">${esc(t.artist)}</div></div><span class="pct">${Math.min(98,Math.round(46+52*s/max))}%</span><button class="miniplay" data-action="play-track" data-id="${t.id}" data-ctx="match" aria-label="Play">${IC.play}</button></div>`).join('');
toast(`Matched ${scored.length} tracks to “${label}”`)}
function renderDownload(){$('dlCount').textContent=tracks.length+' tracks';
$('dlList').innerHTML=tracks.map(t=>{const done=state.downloaded.includes(t.id),busy=dlBusy.has(t.id);
return `<div class="dlrow"><img src="${t.cover}" alt=""><div class="meta"><div class="t">${esc(t.title)}</div><div class="a">${esc(t.artist)} · ${t.kind==='file'?'Original file':t.kind==='yt'?'YouTube':t.kind==='demo'?'WAV render':'Save from source'} · ${fmt(t.dur)}</div></div><button class="dlbtn ${busy?'busy':done?'done':''}" data-action="download" data-id="${t.id}" aria-label="Download ${esc(t.title)}">${busy?IC.refresh:done?IC.check:IC.download}</button></div>`}).join('');
$('dlNote').textContent='Web/CC tracks save from source with credit. Previews render on device; uploads keep their original file.'}
function renderStudio(){const files=tracks.filter(t=>t.kind==='file');$('uploadCount').textContent=files.length+' track'+(files.length===1?'':'s');
$('uploadList').innerHTML=files.length?files.map(t=>`<div class="lrow ${t.id===currentId?'live':''}" data-row="${t.id}" data-action="play-track" data-id="${t.id}" data-ctx="studio"><img src="${t.cover}" alt=""><div class="meta"><div class="t">${esc(t.title)}</div><div class="a">${esc(t.artist)}${t.album?' · '+esc(t.album):''}</div></div><span class="dur" data-dur>${durHtml(t,t.id===currentId)}</span><button class="ibtn" data-action="edit-track" data-id="${t.id}" aria-label="Edit">${IC.edit}</button><button class="ibtn" data-action="del-track" data-id="${t.id}" aria-label="Delete">${IC.trash}</button></div>`).join(''):emptyMsg('Nothing uploaded yet. Your files stay on this device.');
const bytes=files.reduce((s,t)=>s+(t.size||0),0);$('storageFill').style.width=clamp(bytes/(200*1048576)*100,0,100)+'%';$('storageLabel').textContent=(bytes/1048576).toFixed(1)+' MB used';
$('storageNote').textContent=dbOk?'Audio kept in on-device storage; survives reloads.':'Private browsing — session only.'}

/* ---------- 13 · PLAYER UI (unchanged behaviour) ---------- */
function applyTrackUI(t){const p=PAL[t.pal%PAL.length];document.documentElement.style.setProperty('--tA',p.a);document.documentElement.style.setProperty('--tB',p.b);
$('miniArt').src=t.cover;$('miniTitle').textContent=t.title;$('miniArtist').textContent=t.artist+(t.album?' · '+t.album:'');
$('fpArt').src=t.cover;$('fpTitle').textContent=t.title;$('fpArtist').textContent=t.artist;
$('timeDur').textContent=fmt(t.dur);$('fpTimeDur').textContent=fmt(t.dur);updateHeart();paintSeek(0,t.dur);paintLive();
if($('full').classList.contains('open'))ensureLyrics(t)}
function updateHeart(){const saved=inAnyPl(currentId)||isFav(currentId);$('fpHeart').innerHTML=saved?IC.heartFill:IC.heart;$('fpHeart').classList.toggle('saved',saved)}
function paintLive(){const playing=Engine.playing;document.body.classList.toggle('is-playing',playing);const ic=playing?IC.pause:IC.play;
$('playBtn').innerHTML=ic;$('fpPlay').innerHTML=playing?IC.pause.replace('<svg','<svg class="pause"'):IC.play;
document.querySelectorAll('[data-row],[data-w]').forEach(row=>{const rid=row.dataset.row||row.dataset.w;const live=rid===currentId;row.classList.toggle('live',live);
const t=byId(rid);if(!t)return;const d=row.querySelector('[data-dur]');if(d)d.innerHTML=durHtml(t,live);
const pb=row.querySelector('[data-playbtn]');if(pb)pb.innerHTML=live&&playing?IC.pause.replace('<svg','<svg class="pause"'):IC.play});
const sh=$('fpShuffle');sh.classList.toggle('on',state.settings.smart);sh.innerHTML=IC.shuffle+(state.settings.smart?'<span class="smart">AI</span>':'');
if($('full').classList.contains('open')&&sheetOpen&&sheetKind==='queue')renderQueueSheet();if(page==='home')renderWeb()}
function paintSeek(pos,dur){const pct=dur?clamp(pos/dur*100,0,100):0;$('seekFill').style.width=pct+'%';$('seekKnob').style.left=pct+'%';$('fpSeekFill').style.width=pct+'%';$('fpSeekKnob').style.left=pct+'%';$('timeCur').textContent=fmt(pos);$('fpTimeCur').textContent=fmt(pos)}
function bindSeek(el,tip){let dragging=false;const ratio=e=>{const r=el.getBoundingClientRect();return clamp((e.clientX-r.left)/r.width,0,1)};
const preview=e=>{const t=byId(currentId);if(!t)return 0;const rt=ratio(e),pos=rt*t.dur,pct=rt*100;el.querySelector('.fill').style.width=pct+'%';el.querySelector('.knob').style.left=pct+'%';tip.textContent=fmt(pos);tip.style.left=pct+'%';if(el.id==='seek')$('timeCur').textContent=fmt(pos);else $('fpTimeCur').textContent=fmt(pos);return pos};
el.addEventListener('pointerdown',e=>{dragging=true;el.classList.add('drag');el.setPointerCapture(e.pointerId);preview(e);e.preventDefault()});
el.addEventListener('pointermove',e=>{if(dragging)preview(e)});
el.addEventListener('pointerup',e=>{if(!dragging)return;dragging=false;el.classList.remove('drag');Engine.seek(preview(e))});
el.addEventListener('pointercancel',()=>{dragging=false;el.classList.remove('drag')});
el.addEventListener('keydown',e=>{if(e.key==='ArrowRight'){Engine.seek(Engine.time()+5);e.preventDefault()}if(e.key==='ArrowLeft'){Engine.seek(Engine.time()-5);e.preventDefault()}});
return()=>dragging}
const miniDrag=bindSeek($('seek'),$('seekTip')),fullDrag=bindSeek($('fpSeek'),$('fpSeekTip'));
let waveMode=false,hintShown=false;
function setWave(on){waveMode=on;$('coverCard').classList.toggle('wave',on);$('dotCover').classList.toggle('on',!on);$('dotWave').classList.toggle('on',on);if(on)sizeWave()}
function openFull(){$('full').classList.add('open');document.body.style.overflow='hidden';setFpTab('player');ensureLyrics(byId(currentId));sizeSpectrum();sizeWave();paintSeek(Engine.time(),byId(currentId).dur);if(!hintShown){hintShown=true;toast('Swipe the artwork sideways for the live waveform')}}
function closeFull(){$('full').classList.remove('open');document.body.style.overflow=''}
function setFpTab(t){fpTab=t;$('segPlayer').classList.toggle('on',t==='player');$('segLyric').classList.toggle('on',t==='lyric');$('viewPlayer').classList.toggle('on',t==='player');$('viewLyric').classList.toggle('on',t==='lyric');if(t==='lyric')renderLyrics()}
let swStart=null;
$('coverCard').addEventListener('pointerdown',e=>{swStart={x:e.clientX,y:e.clientY,t:Date.now()}});
$('coverCard').addEventListener('pointerup',e=>{if(!swStart)return;const dx=e.clientX-swStart.x,dy=e.clientY-swStart.y,dt=Date.now()-swStart.t;swStart=null;if(Math.abs(dx)>46&&Math.abs(dx)>1.3*Math.abs(dy)&&dt<700)setWave(!waveMode)});
$('coverCard').addEventListener('pointercancel',()=>{swStart=null});
$('coverCard').addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();setWave(!waveMode)}});

/* ---------- 14 · SHEETS + EVENTS ---------- */
let sheetOpen=false,sheetKind='';
function openSheet(title,html,opts={}){sheetKind=opts.kind||'';$('sheetTitle').textContent=title;$('sheetBody').innerHTML=html;$('sheet').classList.toggle('half',!!opts.half);$('scrim').classList.add('open');requestAnimationFrame(()=>$('sheet').classList.add('open'));sheetOpen=true}
function closeSheet(){$('sheet').classList.remove('open');$('scrim').classList.remove('open');sheetOpen=false;sheetKind=''}
function heartSheet(id){const t=byId(id);if(!t)return;openSheet('Save to playlist',`<p class="note" style="margin-top:0">Send “${esc(t.title)}” to a playlist.</p>${state.playlists.map(p=>{const has=p.ids.includes(id);return `<button class="sh-row" data-action="pl-toggle" data-pl="${p.id}" data-id="${id}"><span class="ric">${IC.music}</span><span class="rt"><span class="l">${esc(p.name)}</span><span class="s">${p.ids.length} tracks</span></span><span class="plcheck ${has?'on':''}">${IC.check}</span></button>`}).join('')}<div class="sh-sec">New playlist</div><div style="display:flex;gap:9px"><input class="txt" id="newPlName" placeholder="Playlist name" maxlength="40"><button class="btn pri" data-action="pl-create-add" data-id="${id}">${IC.plus}Create</button></div>`,{kind:'heart'})}
function menuSheet(id){const t=byId(id);if(!t)return;openSheet(t.title,`
<div class="albumhero"><img src="${t.cover}" alt=""><div><div class="n">${esc(t.title)}</div><div class="s">${esc(t.artist)}${t.album?' · '+esc(t.album):''}</div></div></div>
<button class="sh-row" data-action="heart-save-id" data-id="${id}"><span class="ric">${IC.heart}</span><span class="rt"><span class="l">Save to playlist</span></span></button>
<button class="sh-row" data-action="play-next" data-id="${id}"><span class="ric">${IC.queue}</span><span class="rt"><span class="l">Play next</span></span></button>
<button class="sh-row" data-action="queue-add" data-id="${id}"><span class="ric">${IC.plus}</span><span class="rt"><span class="l">Add to queue</span></span></button>
<button class="sh-row" data-action="lyric-verify" data-id="${id}"><span class="ric">${IC.shield}</span><span class="rt"><span class="l">Lyrics verifier</span></span></button>
<div class="sh-row"><span class="ric">${IC.shuffle}</span><span class="rt"><span class="l">Smart Shuffle</span></span><span class="switch ${state.settings.smart?'on':''}" data-action="smart-shuffle" role="switch"></span></div>
<div class="sh-row"><span class="ric">${IC.repeat}</span><span class="rt"><span class="l">Repeat</span><span class="s">${state.repeat==='off'?'Off':state.repeat==='all'?'Queue':'This track'}</span></span><button class="btn ghost" data-action="repeat-cycle">Cycle</button></div>
<div class="sh-row"><span class="ric">${IC.speed}</span><span class="rt"><span class="l">Speed</span><span class="s">${state.settings.rate}×</span></span><select class="sel" data-input="rate"><option value="0.75" ${state.settings.rate===.75?'selected':''}>0.75×</option><option value="1" ${state.settings.rate===1?'selected':''}>1×</option><option value="1.25" ${state.settings.rate===1.25?'selected':''}>1.25×</option><option value="1.5" ${state.settings.rate===1.5?'selected':''}>1.5×</option></select></div>
<button class="sh-row" data-action="download" data-id="${id}"><span class="ric">${IC.download}</span><span class="rt"><span class="l">Download</span></span></button>
<button class="sh-row" data-action="share-id" data-id="${id}"><span class="ric">${IC.plane}</span><span class="rt"><span class="l">Share</span></span></button>
<button class="sh-row" data-action="ai-info" data-id="${id}"><span class="ric">${IC.spark}</span><span class="rt"><span class="l">About this track</span></span></button>
<button class="sh-row" data-action="copy-info" data-id="${id}"><span class="ric">${IC.copy}</span><span class="rt"><span class="l">Copy track info</span></span></button>
<button class="sh-row" data-action="open-album" data-album="${esc(t.album||'Singles')}"><span class="ric">${IC.lib}</span><span class="rt"><span class="l">View album</span></span></button>
${t.kind==='file'?`<button class="sh-row" data-action="edit-track" data-id="${id}"><span class="ric">${IC.edit}</span><span class="rt"><span class="l">Edit details</span></span></button><button class="sh-row danger" data-action="del-track" data-id="${id}"><span class="ric">${IC.trash}</span><span class="rt"><span class="l">Delete from device</span></span></button>`:''}`,{kind:'menu'})}
function renderQueueSheet(){const body=$('sheetBody');if(sheetKind!=='queue')return;
body.innerHTML=`<div style="display:flex;align-items:center;gap:10px;margin-bottom:8px"><span class="secmeta">${queue.length} tracks · ${state.settings.smart?'Smart Shuffle on':'In order'}</span><span style="flex:1"></span><button class="pill" data-action="queue-clear">Clear</button></div>`+
queue.map((id,i)=>{const t=byId(id);if(!t)return'';return `<div class="qrow ${i===qi?'cur':''}" draggable="true" data-qi="${i}" data-action="q-play" data-i="${i}"><span class="grip">${IC.grip}</span><img src="${t.cover}" data-q="${t.id}" alt=""><div class="meta"><div class="t">${esc(t.title)}</div><div class="a">${esc(t.artist)}</div></div><span class="dur">${fmt(t.dur)}</span><button class="ibtn" data-action="q-up" data-i="${i}" aria-label="Up">${IC.up}</button><button class="ibtn" data-action="q-down" data-i="${i}" aria-label="Down">${IC.down}</button><button class="ibtn" data-action="q-remove" data-i="${i}" aria-label="Remove">${IC.x}</button></div>`}).join('')}
function openQueue(){openSheet('Queue','',{half:true,kind:'queue'});renderQueueSheet()}
function albumSheet(name){const a=albumList().find(x=>x.name===name);if(!a)return;openSheet(a.name,`<div class="albumhero"><img src="${a.cover}" alt=""><div><div class="n">${esc(a.name)}</div><div class="s">${esc(a.artist)} · ${a.ids.length} tracks</div><button class="btn emb" data-action="play-ids" data-ids='${JSON.stringify(a.ids)}'>${IC.play}Play all</button></div></div>${a.ids.map(byId).filter(Boolean).map(trackRow).join('')}`,{kind:'album'})}
function playlistSheet(pid){const p=state.playlists.find(x=>x.id===pid);if(!p)return;openSheet(p.name,`<div style="display:flex;gap:9px;margin-bottom:14px"><input class="txt" value="${esc(p.name)}" maxlength="40" data-input="pl-rename" data-pl="${pid}"><button class="btn emb" data-action="play-ids" data-ids='${JSON.stringify(p.ids)}'>${IC.play}Play</button></div>${p.ids.length?p.ids.map(id=>{const t=byId(id);return t?`<div class="lrow" data-action="play-track" data-id="${id}" data-ctx="pl"><img src="${t.cover}" alt=""><div class="meta"><div class="t">${esc(t.title)}</div><div class="a">${esc(t.artist)}</div></div><span class="dur">${fmt(t.dur)}</span><button class="ibtn" data-action="pl-remove" data-pl="${pid}" data-id="${id}" aria-label="Remove">${IC.x}</button></div>`:''}).join(''):emptyMsg('Empty for now.')}<div class="sh-sec">Danger zone</div><button class="sh-row danger" data-action="pl-delete" data-pl="${pid}"><span class="ric">${IC.trash}</span><span class="rt"><span class="l">Delete playlist</span></span></button>`,{kind:'pl'})}
function helpSheet(){openSheet('Help',`<p class="note" style="margin-top:0">Trouble with a track, download or player? Reach us any time.</p>
<button class="sh-row" data-action="contact"><span class="ric">${IC.gmail}</span><span class="rt"><span class="l">Contact us ${IC.chevR}</span><span class="s">Gmail, Instagram or the developer</span></span></button>
<button class="sh-row" data-action="check-links"><span class="ric">${IC.shield}</span><span class="rt"><span class="l">Check sound links</span><span class="s">Live reachability of every source</span></span></button>
<button class="sh-row" data-action="troubleshoot"><span class="ric">${IC.refresh}</span><span class="rt"><span class="l">Playback troubleshooting</span></span></button>`,{kind:'help'})}
function troubleshootSheet(){openSheet('Playback troubleshooting',`<p style="font-size:13px;line-height:1.7;color:var(--muted)">A track that won’t start is usually network/source. Intense sends no referrer, retries once, guarantees one source at a time, and shows a dotted loader + blurred art while buffering. Use Help → Check sound links for live reachability. Spotify’s embed previews ~30s; open in Spotify for full tracks.</p><div style="display:flex;gap:10px;margin-top:14px"><button class="btn ghost" style="flex:1" data-action="sheet-close">Close</button><button class="btn pri" style="flex:1" data-action="contact">${IC.gmail}Contact us</button></div>`,{kind:'trouble'})}
function contactSheet(){openSheet('Contact us',`<p class="note" style="margin-top:0">Pick a channel — straight to the team.</p>
<button class="sh-row" data-action="mail"><span class="ric">${IC.gmail}</span><span class="rt"><span class="l">Gmail</span><span class="s">${GMAIL}</span></span>${IC.chevR}</button>
<button class="sh-row" data-action="ig-official"><span class="ric">${IC.instagram}</span><span class="rt"><span class="l">Instagram ${IC.verified}</span><span class="s">Official help account</span></span>${IC.chevR}</button>
<button class="sh-row" data-action="developer"><span class="ric">${IC.instagram}</span><span class="rt"><span class="l">Developer ${IC.verified}</span><span class="s">Profile, photo & link</span></span>${IC.chevR}</button>`,{kind:'contact'})}
function developerSheet(){openSheet('Developer',`<div class="devhead"><img class="devav" id="devAv" src="${devAvatar||makeAvatar('B')}" alt="Developer"><div class="dn">Bhargav Pran Dihingia ${IC.verified}</div><div class="dr">Developer · Intense</div></div>
<button class="sh-row" data-action="ig-dev"><span class="ric">${IC.instagram}</span><span class="rt"><span class="l">@bhargavprandihingia ${IC.verified}</span><span class="s">Open Instagram profile</span></span>${IC.chevR}</button>
<button class="sh-row" data-action="mail"><span class="ric">${IC.gmail}</span><span class="rt"><span class="l">Email the team</span><span class="s">${GMAIL}</span></span>${IC.chevR}</button>`,{kind:'dev'});
resolveDev().then(u=>{if(u&&sheetKind==='dev'){const im=$('devAv');if(im)im.src=u}})}
function settingsSheet(){const s=state.settings,left=sleepEndsAt>Date.now()?fmt((sleepEndsAt-Date.now())/1000)+' left':'';
openSheet('Settings',`<div class="sh-sec">Sound</div>
<div class="sh-row"><span class="ric">${IC.vol}</span><span class="rt"><span class="l">Volume</span><span class="s" id="volPct">${s.volume}%</span></span><input type="range" class="vol" style="max-width:150px;--v:${s.volume}%" min="0" max="100" value="${s.volume}" data-input="volume" aria-label="Volume"></div>
<div class="sh-row"><span class="ric">${IC.clock}</span><span class="rt"><span class="l">Sleep timer</span><span class="s" id="sleepLeft">${left||'Pauses playback automatically'}</span></span><select class="sel" data-input="sleep" id="sleepSel"><option value="0" ${s.sleepMin===0?'selected':''}>Off</option><option value="15" ${s.sleepMin===15?'selected':''}>15 min</option><option value="30" ${s.sleepMin===30?'selected':''}>30 min</option><option value="60" ${s.sleepMin===60?'selected':''}>60 min</option></select></div>
<div class="sh-sec">Intelligence</div><input class="txt" id="aiKey" placeholder="Optional AI token for track notes" value="${esc(s.aiKey||'')}" data-input="aikey" autocomplete="off">
<div class="sh-row" style="margin-top:6px"><span class="ric">${IC.shuffle}</span><span class="rt"><span class="l">Smart Shuffle</span></span><span class="switch ${s.smart?'on':''}" data-action="smart-shuffle" role="switch"></span></div>
<div class="sh-sec">Atmosphere</div>
<div class="sh-row"><span class="ric">${IC.spark}</span><span class="rt"><span class="l">Ambient flow</span></span><span class="switch ${s.flow?'on':''}" data-action="toggle-flow" role="switch"></span></div>
<div class="sh-row"><span class="ric">${IC.image}</span><span class="rt"><span class="l">Film grain</span></span><span class="switch ${s.grain?'on':''}" data-action="toggle-grain" role="switch"></span></div>
<div class="sh-row"><span class="ric">${state.theme==='dark'?IC.moon:IC.sun}</span><span class="rt"><span class="l">Theme</span><span class="s">${state.theme==='dark'?'Midnight':'Daylight'}</span></span><button class="btn ghost" data-action="theme">${state.theme==='dark'?'Daylight':'Midnight'}</button></div>
<div class="sh-sec">Support</div><button class="sh-row" data-action="help"><span class="ric">${IC.help}</span><span class="rt"><span class="l">Help ${IC.chevR}</span><span class="s">Contact, link check, troubleshooting</span></span></button>
<div class="sh-sec">App</div><button class="sh-row" data-action="install-help"><span class="ric">${IC.install}</span><span class="rt"><span class="l">Install Intense</span></span></button>
<button class="sh-row danger" data-action="reset-data"><span class="ric">${IC.trash}</span><span class="rt"><span class="l">Reset everything</span></span></button>`,{kind:'settings'})}
function communitySheet(){openSheet('Community',`<p style="font-size:13.5px;line-height:1.6;color:var(--muted)">Listener circles and full artist profiles land next year.</p><div class="sh-row" style="margin-top:10px"><span class="ric">${IC.bell}</span><span class="rt"><span class="l">Notify me at launch</span><span class="s">${state.notifyCommunity?'You’re on the list':'One tap, no spam'}</span></span><span class="switch ${state.notifyCommunity?'on':''}" data-action="toggle-community" role="switch"></span></div>`,{kind:'community'})}
function editSheet(id){const t=byId(id);if(!t||t.kind!=='file')return;openSheet('Edit details',`<div class="sh-sec" style="margin-top:4px">Title</div><input class="txt" id="edTitle" value="${esc(t.title)}" maxlength="80"><div class="sh-sec">Artist</div><input class="txt" id="edArtist" value="${esc(t.artist)}" maxlength="60"><div class="sh-sec">Album</div><input class="txt" id="edAlbum" value="${esc(t.album||'')}" maxlength="80"><div style="margin-top:16px"><button class="btn pri wide" data-action="edit-save" data-id="${id}">${IC.check}Save details</button></div>`,{kind:'edit'})}
function installHelpSheet(){const ios=/iphone|ipad|ipod/i.test(navigator.userAgent),and=/android/i.test(navigator.userAgent);
openSheet('Install Intense',`<div style="display:flex;align-items:center;gap:13px;margin:4px 0 14px"><img src="${LOGO_URL}" style="width:56px;height:56px;border-radius:15px;object-fit:cover" alt=""><div><div style="font-weight:800;font-size:15px">The app that’s all about music.</div><div style="font-size:12px;color:var(--muted);margin-top:3px">Free. Ad-free. Yours.</div></div></div><p style="font-size:13px;line-height:1.7;color:var(--muted)">${ios?'On iPhone/iPad: Share → Add to Home Screen.':and?'On Android: ⋮ menu → Install app / Add to Home screen.':'On desktop Chrome/Edge: install icon in the address bar, or menu → Install Intense.'}</p>`,{kind:'install'})}
function libFilterSheet(){openSheet('Sort & view',`<div class="sh-sec">Sort by</div>${['Name A → Z','Name Z → A','Recently added'].map((l,i)=>`<button class="sh-row" data-action="sort-set" data-i="${i}"><span class="ric">${IC.filter}</span><span class="rt"><span class="l">${l}</span></span><span class="plcheck ${libSort===i?'on':''}">${IC.check}</span></button>`).join('')}<div class="sh-sec">Layout</div><button class="sh-row" data-action="viewtoggle"><span class="ric">${libView==='grid'?IC.list:IC.grid}</span><span class="rt"><span class="l">Switch to ${libView==='grid'?'list':'grid'}</span></span></button><button class="sh-row" data-action="favfilter"><span class="ric">${IC.heart}</span><span class="rt"><span class="l">${libFavOnly?'Show everything':'Favorites only'}</span></span></button>`,{kind:'filter'})}
let toastTimer=null,undoFn=null;
function toast(msg,icon,action){$('toastMsg').textContent=msg;const a=$('toastAct');if(action){a.textContent=action.label;a.classList.remove('hidden');undoFn=action.fn}else{a.classList.add('hidden');undoFn=null}
$('toast').classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').classList.remove('show'),action?4000:2000)}
$('toastAct').addEventListener('click',()=>{if(undoFn){undoFn();undoFn=null}$('toast').classList.remove('show')});
const dlBusy=new Set();
async function downloadTrack(id){const t=byId(id);if(!t||dlBusy.has(id))return;dlBusy.add(id);if(page==='download')renderDownload();toast(`Preparing “${t.title}”…`);
try{const safe=(t.artist+' - '+t.title).replace(/[\\/:*?"<>|]/g,'-');
if(t.kind==='yt'){window.open(t.url,'_blank');toast('Opened on YouTube')}
else if(t.kind==='file'){const blob=t.blob||memBlobs.get(id);if(!blob)throw new Error('missing');const ext=(blob.type&&blob.type.split('/')[1])||'mp3';saveBlob(blob,safe+'.'+ext.replace('mpeg','mp3'))}
else if(t.kind==='stream'){const res=await fetch(t.url);if(!res.ok)throw new Error('net');const blob=await res.blob();saveBlob(blob,safe+'.'+(t.url.split('.').pop().split('?')[0]||'mp3'))}
else{const buf=await renderOffline(t);saveBlob(new Blob([encodeWav(buf)],{type:'audio/wav'}),safe+'.wav')}
if(!state.downloaded.includes(id))state.downloaded.push(id);save();if(t.kind!=='yt')toast(`Saved “${t.title}” to downloads`)}
catch(e){if(t.kind==='stream'){window.open(t.url,'_blank');toast('Opened source — save it from there')}else toast('Could not prepare that download')}
dlBusy.delete(id);if(page==='download')renderDownload();if(sheetOpen&&sheetKind==='menu')menuSheet(id)}
document.addEventListener('click',e=>{const el=e.target.closest('[data-action]');if(!el)return;const a=el.dataset.action,id=el.dataset.id;switch(a){
case'nav':navTo(el.dataset.page);break;
case'theme':toggleTheme();if(sheetOpen&&sheetKind==='settings')settingsSheet();break;
case'settings':settingsSheet();break;
case'community':communitySheet();break;
case'help':helpSheet();break;
case'contact':contactSheet();break;
case'troubleshoot':troubleshootSheet();break;
case'developer':developerSheet();break;
case'check-links':openSheet('Sound link health','',{kind:'links'});renderLinksSheet();checkAllLinks();break;
case'open-spotify':window.open(SPOTIFY_TTH,'_blank');break;
case'mail':location.href='mailto:'+GMAIL+'?subject='+encodeURIComponent('Intense — problem report')+'&body='+encodeURIComponent('Hi Intense team,\n\nProblem:\n\nTrack / page:\nDevice & browser:\n\nThanks!');break;
case'ig-official':window.open(IG_OFFICIAL,'_blank');break;
case'ig-dev':window.open(IG_DEV,'_blank');break;
case'sheet-close':closeSheet();break;
case'home-chip':homeFilter=el.dataset.k;renderHome();break;
case'play-track':{e.stopPropagation();let ctxIds=null;const c=el.dataset.ctx;
if(c==='home')ctxIds=homeList().map(t=>t.id);else if(c==='lib')ctxIds=tracks.map(t=>t.id);else if(c==='web')ctxIds=webList().map(t=>t.id);
else if(c==='match'){try{ctxIds=JSON.parse($('searchResults').dataset.ids||'[]')}catch(_){}}
else if(c==='studio')ctxIds=tracks.filter(t=>t.kind==='file').map(t=>t.id);
playTrack(id,ctxIds);break}
case'tile-play':{e.stopPropagation();if(id===currentId)Engine.toggle();else{const t=byId(id);playTrack(id,t&&isWeb(t)?webList().map(x=>x.id):homeList().map(x=>x.id))}break}
case'playpause':Engine.toggle();break;
case'prev':prevTrack();break;
case'next':nextTrack(false);break;
case'mute':state.settings.muted=!state.settings.muted;Engine.mute(state.settings.muted);$('eqBtn').classList.toggle('muted',state.settings.muted);save();break;
case'share':shareTrack(byId(currentId));break;
case'share-id':shareTrack(byId(id));closeSheet();break;
case'open-full':openFull();break;
case'close-full':closeFull();break;
case'fp-tab':setFpTab(el.dataset.t);break;
case'smart-shuffle':state.settings.smart=!state.settings.smart;save();paintLive();if(sheetOpen&&sheetKind==='menu')menuSheet(currentId);if(sheetOpen&&sheetKind==='settings')settingsSheet();if(sheetOpen&&sheetKind==='queue')renderQueueSheet();toast(state.settings.smart?'Smart Shuffle on':'Smart Shuffle off');break;
case'repeat-cycle':state.repeat=state.repeat==='off'?'all':state.repeat==='all'?'one':'off';save();toast(state.repeat==='off'?'Repeat off':state.repeat==='all'?'Repeat queue':'Repeat this track');if(sheetOpen&&sheetKind==='menu')menuSheet(currentId);break;
case'open-queue':openQueue();break;
case'heart-save':heartSheet(currentId);break;
case'heart-save-id':heartSheet(id);break;
case'menu':e.stopPropagation();menuSheet(id);break;
case'menu-current':menuSheet(currentId);break;
case'fav':{if(isFav(id))favSet.delete(id);else favSet.add(id);state.favs=[...favSet];save();toast(isFav(id)?'Saved to favorites':'Removed from favorites');if(page==='library')renderLibrary();updateHeart();break}
case'play-next':queue.splice(qi+1,0,id);closeSheet();toast('Plays next');warmNext();break;
case'queue-add':queue.push(id);closeSheet();toast('Added to queue');warmNext();break;
case'pl-toggle':{const p=state.playlists.find(x=>x.id===el.dataset.pl);if(!p)break;const i=p.ids.indexOf(id);if(i>=0)p.ids.splice(i,1);else p.ids.push(id);save();heartSheet(id);updateHeart();if(page==='library')renderLibrary();toast(i>=0?'Removed from '+p.name:'Saved to '+p.name);break}
case'pl-create-add':{const name=($('newPlName').value||'').trim()||'New playlist';const p={id:uid(),name,ids:[id],pal:Math.floor(Math.random()*PAL.length)};state.playlists.push(p);save();heartSheet(id);updateHeart();if(page==='library')renderLibrary();toast(`Created “${name}”`);break}
case'new-pl':{const p={id:uid(),name:'Playlist '+(state.playlists.length+1),ids:[],pal:Math.floor(Math.random()*PAL.length)};state.playlists.push(p);save();renderLibrary();playlistSheet(p.id);setTimeout(()=>{const i=$('sheetBody').querySelector('input');if(i){i.focus();i.select()}},380);break}
case'open-pl':playlistSheet(el.dataset.pl);break;
case'pl-remove':{const p=state.playlists.find(x=>x.id===el.dataset.pl);if(p){p.ids=p.ids.filter(x=>x!==id);save();playlistSheet(p.id);renderLibrary();updateHeart()}break}
case'pl-delete':{const pid=el.dataset.pl,idx=state.playlists.findIndex(x=>x.id===pid);if(idx<0)break;const rem=state.playlists[idx];state.playlists.splice(idx,1);save();closeSheet();renderLibrary();updateHeart();toast(`Deleted “${rem.name}”`,null,{label:'Undo',fn:()=>{state.playlists.splice(idx,0,rem);save();renderLibrary();updateHeart();toast('Playlist restored')}});break}
case'play-ids':{let ids=[];try{ids=JSON.parse(el.dataset.ids||'[]')}catch(_){}ids=ids.filter(byId);if(ids.length){playTrack(ids[0],ids);closeSheet()}break}
case'open-album':albumSheet(el.dataset.album);break;
case'artist-play':{const ids=tracks.filter(t=>t.artist===el.dataset.artist).map(t=>t.id);if(ids.length){playTrack(ids[0],ids);toast('Playing everything from '+el.dataset.artist)}break}
case'lib-tab':libTab=el.dataset.t;renderLibrary();break;
case'lib-filter':libFilterSheet();break;
case'favfilter':libFavOnly=!libFavOnly;renderLibrary();if(sheetOpen)closeSheet();break;
case'sortcycle':libSort=(libSort+1)%3;renderLibrary();break;
case'sort-set':libSort=+el.dataset.i;renderLibrary();closeSheet();break;
case'viewtoggle':libView=libView==='grid'?'list':'grid';renderLibrary();if(sheetOpen)closeSheet();break;
case'search-tab':searchTab=el.dataset.t;renderSearchPanel();break;
case'match':{const q=$('vibeInput').value.trim();if(!q){toast('Describe a vibe first');$('vibeInput').focus();break}runMatch(q,null);break}
case'match-reset':$('vibeInput').value='';renderVibeGrid();break;
case'vibe-chip':case'vibe-card':{const v=VIBES.find(x=>x.id===el.dataset.vibe);$('vibeInput').value=v.name;runMatch(v.name,v.id);break}
case'news-vibe':{const v=VIBES.find(x=>x.id===el.dataset.vibe);const ids=tracks.filter(t=>v.tags.some(x=>t.tags.includes(x))).map(t=>t.id);if(ids.length){playTrack(ids[0],ids);toast('Queued the '+v.name.toLowerCase()+' vibe')}break}
case'vibe-image':$('vibeImage').click();break;
case'import':$('importInput').click();break;
case'edit-track':e.stopPropagation();editSheet(id);break;
case'edit-save':{const t=byId(id);if(!t)break;t.title=($('edTitle').value||'').trim()||t.title;t.artist=($('edArtist').value||'').trim()||'Unknown artist';t.album=($('edAlbum').value||'').trim();state.fileMeta[id]={title:t.title,artist:t.artist,album:t.album,dur:t.dur,size:t.size,pal:t.pal,seed:t.seed,style:t.style};save();closeSheet();renderStudio();if(id===currentId)applyTrackUI(t);toast('Details saved');break}
case'del-track':{e.stopPropagation();const t=byId(id);if(!t||t.kind!=='file')break;const idx=tracks.indexOf(t),wasCur=id===currentId;tracks.splice(idx,1);queue=queue.filter(x=>x!==id);qi=clamp(queue.indexOf(currentId),0,Math.max(0,queue.length-1));
state.playlists.forEach(p=>p.ids=p.ids.filter(x=>x!==id));favSet.delete(id);state.favs=[...favSet];const meta=state.fileMeta[id];delete state.fileMeta[id];delete lyricCache[id];save();
if(wasCur){Engine.stopAll();if(queue.length){currentId=queue[qi];Engine.setTrack(byId(currentId));applyTrackUI(byId(currentId))}}
const blobRef=t.blob||memBlobs.get(id);idbDel(id);closeSheet();renderStudio();if(page==='library')renderLibrary();if(page==='home')renderHome();if(page==='download')renderDownload();
toast(`Deleted “${t.title}”`,null,{label:'Undo',fn:async()=>{t.blob=blobRef;tracks.splice(Math.min(idx,tracks.length),0,t);if(meta){state.fileMeta[id]=meta;save()}await idbPut({id,blob:blobRef});if(!t.url)t.url=URL.createObjectURL(blobRef);renderStudio();if(page==='library')renderLibrary();if(page==='home')renderHome();toast('Track restored')}});break}
case'q-play':qi=+el.dataset.i;playTrack(queue[qi]);break;
case'q-up':case'q-down':{e.stopPropagation();const i=+el.dataset.i,j=a==='q-up'?i-1:i+1;if(j<0||j>=queue.length)break;[queue[i],queue[j]]=[queue[j],queue[i]];qi=queue.indexOf(currentId);renderQueueSheet();break}
case'q-remove':{e.stopPropagation();const i=+el.dataset.i;if(queue[i]===currentId&&queue.length>1){nextTrack(false);queue.splice(i,1);qi=queue.indexOf(currentId)}else{queue.splice(i,1);qi=Math.max(0,queue.indexOf(currentId))}renderQueueSheet();break}
case'queue-clear':queue=[currentId];qi=0;renderQueueSheet();toast('Queue cleared');break;
case'download':downloadTrack(id);break;
case'ai-info':aiInfo(byId(id));break;
case'lyric-verify':verifierSheet(id||currentId);break;
case'lyric-refresh':{delete lyricCache[id];delete lyricMeta[id];if(id===currentId){ensureLyrics(byId(id));if(!$('full').classList.contains('open'))openFull();setFpTab('lyric')}closeSheet();toast('Re-fetching & verifying lyrics…');break}
case'lyric-override-save':{const ta=$('lyricOverride');if(ta){state.lyricOverride=state.lyricOverride||{};state.lyricOverride[id]=ta.value;save();delete lyricCache[id];ensureLyrics(byId(id));verifierSheet(id);toast('Override saved & applied')}break}
case'lyric-report':{const t=byId(id);location.href='mailto:'+GMAIL+'?subject='+encodeURIComponent('Intense — lyrics mismatch: '+t.title)+'&body='+encodeURIComponent('Track: '+t.title+' — '+t.artist+'\nExpected vs shown:\n\n');break}
case'copy-info':{const t=byId(id);const txt=`${t.title} — ${t.artist}${t.album?' · '+t.album:''} · ${fmt(t.dur)}`;navigator.clipboard?.writeText(txt).then(()=>toast('Copied track info')).catch(()=>toast(txt));closeSheet();break}
case'lyric-seek':Engine.seek(+el.dataset.t);lastLyricScroll=0;break;
case'toggle-flow':state.settings.flow=!state.settings.flow;save();applyAtmosphere();settingsSheet();break;
case'toggle-grain':state.settings.grain=!state.settings.grain;save();applyAtmosphere();settingsSheet();break;
case'toggle-community':state.notifyCommunity=!state.notifyCommunity;save();communitySheet();break;
case'install-help':installHelpSheet();break;
case'reset-data':openSheet('Reset everything?',`<p style="font-size:13.5px;line-height:1.6;color:var(--muted)">Clears favorites, playlists, uploads, lyric overrides and settings. Your catalog in index.html is untouched.</p><div style="display:flex;gap:10px;margin-top:16px"><button class="btn ghost" style="flex:1" data-action="sheet-close">Keep my stuff</button><button class="btn dgr" style="flex:1" data-action="reset-confirm">${IC.trash}Reset</button></div>`,{kind:'reset'});break;
case'reset-confirm':try{localStorage.removeItem(LS);localStorage.removeItem('intense.v8')}catch(_){}if(dbOk){try{db.transaction('files','readwrite').objectStore('files').clear()}catch(_){}}location.reload();break;
}});
document.addEventListener('input',e=>{const el=e.target.closest('[data-input]');if(!el)return;const k=el.dataset.input;
if(k==='volume'){const v=+el.value;state.settings.volume=v;save();Engine.volume(v);document.querySelectorAll('input.vol').forEach(r=>{r.value=v;r.style.setProperty('--v',v+'%')});const p=$('volPct');if(p)p.textContent=v+'%';if(state.settings.muted&&v>0){state.settings.muted=false;Engine.mute(false);$('eqBtn').classList.remove('muted')}}
if(k==='quicksearch'){libQuery=el.value;renderLibrary();$('quickSearch').focus()}
if(k==='pl-rename'){const p=state.playlists.find(x=>x.id===el.dataset.pl);if(p){p.name=el.value.trim()||'Untitled';save();$('sheetTitle').textContent=p.name;if(page==='library')renderLibrary()}}
if(k==='aikey'){state.settings.aiKey=el.value;save()}});
document.addEventListener('change',e=>{const el=e.target.closest('[data-input]');if(!el)return;
if(el.dataset.input==='sleep'){const m=+el.value;state.settings.sleepMin=m;save();sleepEndsAt=m?Date.now()+m*60000:0;const l=$('sleepLeft');if(l)l.textContent=m?m+' min — counting down':'Pauses playback automatically';toast(m?`Sleep timer set for ${m} minutes`:'Sleep timer off')}
if(el.dataset.input==='rate'){state.settings.rate=+el.value;save();Engine.applyRate();if(sheetOpen&&sheetKind==='menu')menuSheet(currentId);toast('Speed '+state.settings.rate+'×')}});
document.addEventListener('keydown',e=>{const tag=(e.target.tagName||'').toUpperCase();if(tag==='INPUT'||tag==='SELECT'||tag==='TEXTAREA')return;
if(e.key==='Escape'){if(sheetOpen)closeSheet();else if($('full').classList.contains('open'))closeFull();return}
if(e.code==='Space'){e.preventDefault();Engine.toggle()}else if(e.key.toLowerCase()==='n')nextTrack(false);else if(e.key.toLowerCase()==='p')prevTrack();else if(e.key.toLowerCase()==='m')$('eqBtn').click();
else if(e.key==='/'){e.preventDefault();navTo('search');setTimeout(()=>$('vibeInput').focus(),60)}});
$('vibeInput').addEventListener('keydown',e=>{if(e.key==='Enter'){const q=e.target.value.trim();if(q)runMatch(q,null)}});
$('vibeInput').addEventListener('input',e=>{if(!e.target.value)renderVibeGrid()});
let dragI=null;
document.addEventListener('dragstart',e=>{const r=e.target.closest('.qrow');if(!r)return;dragI=+r.dataset.qi;e.dataTransfer.effectAllowed='move';try{e.dataTransfer.setData('text/plain',String(dragI))}catch(_){}});
document.addEventListener('dragover',e=>{const r=e.target.closest('.qrow');if(!r||dragI===null)return;e.preventDefault();document.querySelectorAll('.qrow.dragover').forEach(x=>x.classList.remove('dragover'));r.classList.add('dragover')});
document.addEventListener('drop',e=>{const r=e.target.closest('.qrow');if(!r||dragI===null)return;e.preventDefault();const to=+r.dataset.qi;const[m]=queue.splice(dragI,1);queue.splice(to,0,m);qi=queue.indexOf(currentId);dragI=null;renderQueueSheet()});
document.addEventListener('dragend',()=>{dragI=null;document.querySelectorAll('.qrow.dragover').forEach(x=>x.classList.remove('dragover'))});
async function shareTrack(t){if(!t)return;const text=`♪ ${t.title} — ${t.artist} · playing on Intense`;
if(navigator.share){try{await navigator.share({title:'Intense',text});return}catch(e){if(e&&e.name==='AbortError')return}}
try{await navigator.clipboard.writeText(text);toast('Copied — paste it anywhere')}catch(e){toast(text)}}
const dz=$('dropzone');
['dragenter','dragover'].forEach(ev=>dz.addEventListener(ev,e=>{e.preventDefault();dz.classList.add('over')}));
['dragleave','drop'].forEach(ev=>dz.addEventListener(ev,e=>{e.preventDefault();dz.classList.remove('over')}));
dz.addEventListener('drop',e=>{if(e.dataTransfer&&e.dataTransfer.files.length)importFiles(e.dataTransfer.files)});
$('importInput').addEventListener('change',e=>{importFiles(e.target.files);e.target.value=''});
async function importFiles(fl){const files=[...fl].filter(f=>f.type.startsWith('audio')||/\.(mp3|wav|ogg|m4a|flac|aac|opus)$/i.test(f.name));if(!files.length){toast('No audio files found in that drop');return}
let added=0;for(const f of files){const id=uid(),url=URL.createObjectURL(f),base=f.name.replace(/\.[^.]+$/,'');let title=base,artist='Unknown artist';const m=base.split(/\s+-\s+/);if(m.length>=2){artist=m[0].trim();title=m.slice(1).join(' - ').trim()}
const dur=await probeAudio(url).then(()=>new Promise(r=>{const a=new Audio();a.preload='metadata';a.onloadedmetadata=()=>r(Math.round(a.duration)||200);a.onerror=()=>r(200);a.src=url})).catch(()=>200);
const pal=Math.floor(Math.random()*PAL.length),style=Math.floor(Math.random()*6),seed=hashSeed(id);
tracks.push({id,title,artist,album:'',dur,kind:'file',url,blob:f,size:f.size,pal,style,seed,cover:makeCover(seed,pal,style),tags:['yours'],region:'local',bpm:100,energy:.5,box:'main',credit:''});
state.fileMeta[id]={title,artist,album:'',dur,size:f.size,pal,seed,style};await idbPut({id,blob:f});added++}
save();renderStudio();if(page==='home')renderHome();if(page==='download')renderDownload();toast(`Added ${added} track${added>1?'s':''} to your studio`)}
$('vibeImage').addEventListener('change',e=>{const f=e.target.files[0];e.target.value='';if(!f)return;const url=URL.createObjectURL(f),img=new Image();
img.onload=()=>{const c=document.createElement('canvas');c.width=c.height=24;const x=c.getContext('2d');x.drawImage(img,0,0,24,24);URL.revokeObjectURL(url);
let r=0,g=0,b=0;const d=x.getImageData(0,0,24,24).data;for(let i=0;i<d.length;i+=4){r+=d[i];g+=d[i+1];b+=d[i+2]}
const n=d.length/4;r/=n;g/=n;b/=n;const mx=Math.max(r,g,b),mn=Math.min(r,g,b),dd=mx-mn;let h=0;
if(dd>4){if(mx===r)h=((g-b)/dd)%6;else if(mx===g)h=(b-r)/dd+2;else h=(r-g)/dd+4;h=(h*60+360)%360}
let vibe;if(dd<18)vibe=(mx+mn)/2<110?'rainy':'focus';else if(h<28||h>=335)vibe='sunset';else if(h<70)vibe='energy';else if(h<165)vibe='focus';else if(h<205)vibe='rainy';else vibe='neon';
const v=VIBES.find(x=>x.id===vibe);searchTab='smart';renderSearchPanel();$('vibeInput').value=v.name;runMatch(v.name,v.id);toast(`Image read as “${v.name}”`)};
img.onerror=()=>{URL.revokeObjectURL(url);toast('Could not read that image')};img.src=url});

/* ---------- 15 · BACKGROUND / VISUALISERS / PWA / BOOT ---------- */
const bgc=$('bgFlow'),bx=bgc.getContext('2d');
const FD={base:'#05060d',cols:['#2743ff','#7a2bff','#c026d3','#0ea5e9','#4338ca','#8b5cf6']};
const FL={base:'#e9edfb',cols:['#93c5fd','#c4b5fd','#f9a8d4','#a5f3fc','#bfdbfe','#ddd6fe']};
let blobs=[];
function initFlow(){const r=mulberry(20261227);blobs=FD.cols.map((col,i)=>({cx:.18+r()*.64,cy:.15+r()*.7,ax:.16+r()*.2,ay:.14+r()*.2,s1:.00006+r()*.00007,s2:.00005+r()*.00008,s3:.00004+r()*.00006,p1:r()*7,p2:r()*7,p3:r()*7,rad:.34+r()*.24,al:i===2?.5:.62}))}
function sizeBG(){bgc.width=Math.max(120,Math.round(innerWidth/7));bgc.height=Math.max(160,Math.round(innerHeight/7))}
function drawFlow(x,c,now){const P=state.theme==='dark'?FD:FL,w=c.width,h=c.height;x.globalCompositeOperation='source-over';x.fillStyle=P.base;x.fillRect(0,0,w,h);x.globalCompositeOperation=state.theme==='dark'?'lighter':'source-over';
blobs.forEach((b,i)=>{const px=(b.cx+Math.sin(now*b.s1+b.p1)*b.ax+Math.sin(now*b.s3+b.p3)*b.ax*.5)*w,py=(b.cy+Math.cos(now*b.s2+b.p2)*b.ay+Math.cos(now*b.s3+b.p1)*b.ay*.5)*h,rad=b.rad*Math.max(w,h)*(1+Math.sin(now*b.s2*1.3+b.p3)*.14),col=P.cols[i%P.cols.length];
const g=x.createRadialGradient(px,py,0,px,py,rad);g.addColorStop(0,hexA(col,state.theme==='dark'?b.al:.75));g.addColorStop(1,col+'00');x.fillStyle=g;x.fillRect(0,0,w,h)})}
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const atmoOn=()=>state.settings.flow&&!reduced&&!document.hidden;
function applyAtmosphere(){document.body.classList.toggle('no-grain',!state.settings.grain);if(!atmoOn())drawFlow(bx,bgc,4000)}
const spc=$('fpSpectrum'),spx=spc.getContext('2d');let spH=new Array(48).fill(2);
function sizeSpectrum(){const dpr=Math.min(1.5,devicePixelRatio||1);spc.width=Math.max(80,spc.clientWidth*dpr);spc.height=56*dpr}
function rr2(x,a,b,w,h,r){r=Math.min(r,w/2,h/2);x.beginPath();x.moveTo(a+r,b);x.arcTo(a+w,b,a+w,b+h,r);x.arcTo(a+w,b+h,a,b+h,r);x.arcTo(a,b+h,a,b,r);x.arcTo(a,b,a+w,b,r);x.closePath()}
function mix(c1,c2,t){const p=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];const a=p(c1),b=p(c2);return`rgb(${a.map((v,i)=>Math.round(v+(b[i]-v)*t)).join(',')})`}
const liveSignal=()=>{const an=Engine.analyser;return an&&Engine.playing&&Engine.kind!=='stream'&&Engine.kind!=='yt'};
function drawSpectrum(){const w=spc.width,h=spc.height,n=spH.length;spx.clearRect(0,0,w,h);const an=Engine.analyser,data=new Uint8Array(128),live=liveSignal();if(live)an.getByteFrequencyData(data);
const bw=w/n,t=byId(currentId),beat=((t&&t.bpm)||100)/60,now=Date.now()/1000;
for(let i=0;i<n;i++){let target;if(live)target=Math.pow(data[Math.floor(i*1.8)+2]/255,1.3)*(h*.9)+3;
else if(Engine.playing)target=(Math.sin(now*beat*Math.PI+i*.55)*.5+.5)*(h*.55)+Math.pow(Math.sin(now*beat*Math.PI*2+i)*.5+.5,2)*(h*.35)+4;
else target=3+Math.sin(now/0.9+i*.5)*1.5;
spH[i]+=(target-spH[i])*.25;const tt=i/n,col=tt<.5?mix('#ff8f7a','#e11d48',tt*2):mix('#e11d48','#b91c1c',(tt-.5)*2);
spx.fillStyle=col;spx.globalAlpha=.8;rr2(spx,i*bw+bw*.2,h-spH[i],bw*.6,spH[i],2);spx.fill()}spx.globalAlpha=1}
const wvc=$('fpWave'),wvx=wvc.getContext('2d'),WAVE_MAX=140;let waveHist=new Array(WAVE_MAX).fill(.05),waveBars=new Array(56).fill(.05);
function sizeWave(){const dpr=Math.min(1.5,devicePixelRatio||1);wvc.width=Math.max(80,wvc.clientWidth*dpr);wvc.height=Math.max(80,wvc.clientHeight*dpr)}
function drawWave(){const w=wvc.width,h=wvc.height,x=wvx;const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#0b1226');g.addColorStop(1,'#0a0f1f');x.globalCompositeOperation='source-over';x.fillStyle=g;x.fillRect(0,0,w,h);
const an=Engine.analyser,live=liveSignal(),freq=new Uint8Array(128),time=new Uint8Array(256);if(live){an.getByteFrequencyData(freq);an.getByteTimeDomainData(time)}
const t=byId(currentId),bpm=(t&&t.bpm)||100,en=(t&&t.energy)??.6,now=Date.now()/1000,beat=now*bpm/60*Math.PI*2;
const n=waveBars.length,base=h*.72,maxH=h*.6,bw=w/n;
for(let i=0;i<n;i++){let v;if(live)v=Math.pow(freq[Math.floor(i*1.7)+2]/255,1.25);else if(Engine.playing)v=(Math.sin(beat*.5+i*.5)*.5+.5)*.5+Math.pow(Math.sin(beat+i*1.3)*.5+.5,2)*.45*en+.08;else v=.05+Math.sin(now*.8+i*.4)*.02;
waveBars[i]+=(v-waveBars[i])*.3;const bh=Math.max(2,waveBars[i]*maxH),bg=x.createLinearGradient(0,base-bh,0,base);bg.addColorStop(0,'#ff8f7a');bg.addColorStop(1,'#c81e1e');
x.fillStyle=bg;x.globalAlpha=.92;x.shadowColor='rgba(239,68,68,.5)';x.shadowBlur=6;rr2(x,i*bw+bw*.22,base-bh,bw*.56,bh,2);x.fill()}
x.shadowBlur=0;x.globalAlpha=1;x.fillStyle='rgba(255,255,255,.12)';x.fillRect(0,base,w,1);
let amp;if(live){let s=0;for(let i=0;i<time.length;i++){const d=(time[i]-128)/128;s+=d*d}amp=Math.sqrt(s/time.length)}
else if(Engine.playing)amp=(.25+.55*Math.pow(Math.sin(beat)*.5+.5,1.5)+.2*Math.sin(beat*2.7+1.3))*en+.08;else amp=.05+Math.sin(now*.9)*.015;
waveHist.push(clamp(amp,0,1));if(waveHist.length>WAVE_MAX)waveHist.shift();
const baseY=h*.86,range=h*.55,pts=waveHist.map((a,i)=>[i/(WAVE_MAX-1)*w,baseY-a*range]);
const strokePath=()=>{x.beginPath();x.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length-1;i++){const mx=(pts[i][0]+pts[i+1][0])/2,my=(pts[i][1]+pts[i+1][1])/2;x.quadraticCurveTo(pts[i][0],pts[i][1],mx,my)}x.lineTo(pts[pts.length-1][0],pts[pts.length-1][1]);x.stroke()};
x.lineJoin='round';x.lineCap='round';x.shadowColor='#2563eb';x.shadowBlur=18;
x.strokeStyle='rgba(59,130,246,.4)';x.lineWidth=7;strokePath();x.strokeStyle='#60a5fa';x.lineWidth=3;strokePath();
x.shadowBlur=0;x.strokeStyle='rgba(191,219,254,.9)';x.lineWidth=1.2;strokePath()}
let raf=null,lastFlow=0;
function loop(now){raf=requestAnimationFrame(loop);if(now-lastFlow>=33){lastFlow=now;if(atmoOn())drawFlow(bx,bgc,now)}
if($('full').classList.contains('open')&&fpTab==='player'){if(waveMode)drawWave();else drawSpectrum()}scrollLyric(false)}
addEventListener('resize',debounce(()=>{sizeBG();sizeSpectrum();sizeWave();if(!atmoOn())applyAtmosphere()},150));
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(raf){cancelAnimationFrame(raf);raf=null}}else{if(!raf)raf=requestAnimationFrame(loop);applyAtmosphere()}});
function toggleTheme(){state.theme=state.theme==='dark'?'light':'dark';document.documentElement.dataset.theme=state.theme;$('themeBtn').innerHTML=state.theme==='dark'?IC.sun:IC.moon;$('metaTheme').content=state.theme==='dark'?'#121212':'#e7e9f2';save();if(!atmoOn())applyAtmosphere()}
function buildManifest(){try{const m={name:'Intense',short_name:'Intense',description:'The app that’s all about music.',start_url:location.href.split('#')[0],display:'standalone',background_color:'#121212',theme_color:'#121212',icons:[{src:LOGO_URL,sizes:'192x192',type:'image/jpeg',purpose:'any'},{src:LOGO_URL,sizes:'512x512',type:'image/jpeg',purpose:'any'},{src:LOGO_URL,sizes:'512x512',type:'image/jpeg',purpose:'maskable'}]};
const l=document.createElement('link');l.rel='manifest';l.href='data:application/json;charset=utf-8,'+encodeURIComponent(JSON.stringify(m));document.head.appendChild(l);
const ap=document.createElement('link');ap.rel='apple-touch-icon';ap.href=LOGO_URL;document.head.appendChild(ap);
const fv=document.createElement('link');fv.rel='icon';fv.type='image/jpeg';fv.href=LOGO_URL;document.head.appendChild(fv)}catch(e){}}
addEventListener('beforeinstallprompt',e=>{e.preventDefault()});
addEventListener('appinstalled',()=>toast('Intense installed — see you on the home screen'));
if('serviceWorker'in navigator)fetch('sw.js',{method:'HEAD'}).then(r=>{if(r.ok)navigator.serviceWorker.register('sw.js').catch(()=>{})}).catch(()=>{});
setInterval(()=>{Engine.tick();const t=byId(currentId);if(t&&!miniDrag()&&!fullDrag())paintSeek(Engine.time(),t.dur);
if(sleepEndsAt&&Date.now()>=sleepEndsAt){sleepEndsAt=0;state.settings.sleepMin=0;save();Engine.pause();toast('Sleep timer finished — good night');const l=$('sleepLeft');if(l)l.textContent='Pauses playback automatically';const s=$('sleepSel');if(s)s.value='0'}
else if(sleepEndsAt){const l=$('sleepLeft');if(l)l.textContent=fmt((sleepEndsAt-Date.now())/1000)+' left'}},250);
function hideBoot(){const b=$('boot');if(b&&!b.classList.contains('done')){b.classList.add('done');setTimeout(()=>b.remove(),600)}}
addEventListener('load',()=>setTimeout(hideBoot,2500));
async function boot(){
toast('Loading…');
$('peopleBtn').innerHTML=IC.users;$('searchBtn').innerHTML=IC.search;$('themeBtn').innerHTML=state.theme==='dark'?IC.sun:IC.moon;$('gearBtn').innerHTML=IC.gear;
$('qsIcon').innerHTML=IC.search;$('matchIcon').innerHTML=IC.search;$('imgBtn').innerHTML=IC.image;$('dzIcon').innerHTML=IC.upload;
$('shareBtn').innerHTML=IC.plane;$('fpClose').innerHTML=IC.chevD;$('fpMenuBtn').innerHTML=IC.dots;$('sheetClose').innerHTML=IC.x;$('eqSlash').innerHTML=IC.volMute;
$('prevBtn').innerHTML=IC.prev;$('fpPrev').innerHTML=IC.prev;$('nextBtn').innerHTML=IC.next;$('fpNext').innerHTML=IC.next;
$('playBtn').innerHTML=IC.play;$('fpPlay').innerHTML=IC.play;$('fpShuffle').innerHTML=IC.shuffle;$('fpQueue').innerHTML=IC.queue;$('fpHeart').innerHTML=IC.heart;
const bl=$('brandLogo'),fallback=()=>{bl.src=makeLogo(64)};bl.addEventListener('error',fallback);if(bl.complete&&bl.naturalWidth===0)fallback();
document.documentElement.dataset.theme=state.theme;$('metaTheme').content=state.theme==='dark'?'#121212':'#e7e9f2';
$('eqBtn').classList.toggle('muted',state.settings.muted);
buildNav();initFlow();sizeBG();applyAtmosphere();buildManifest();renderHome();renderVibeGrid();renderSearchPanel();renderDownload();renderWeb();
await openDB();
const recs=await idbAll();
recs.forEach(rec=>{const meta=state.fileMeta[rec.id];if(!meta||!rec.blob)return;const url=URL.createObjectURL(rec.blob);
tracks.push({id:rec.id,title:meta.title,artist:meta.artist,album:meta.album||'',dur:meta.dur||200,kind:'file',url,blob:rec.blob,size:meta.size||rec.blob.size,pal:meta.pal??1,style:meta.style??0,seed:meta.seed??7,cover:state.art[rec.id]||makeCover(meta.seed??7,meta.pal??1,meta.style??0),tags:['yours'],region:'local',bpm:100,energy:.5,box:'main',credit:''})});
state.playlists.forEach(p=>p.ids=p.ids.filter(byId));
queue=tracks.filter(t=>!isWeb(t)).map(t=>t.id);qi=0;currentId=queue[0];
if(currentId){const t0=byId(currentId);applyTrackUI(t0);mediaSession(t0);ensureArt(t0);Engine.preload(currentId);warmNext()}
renderHome();paintLive();loadYTApi();resolveDev();loadWebSources();
raf=requestAnimationFrame(loop);hideBoot();toast('Library ready')}
boot();
