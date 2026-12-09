'use strict';
/* Sold und Stahl – v30: Gegner mit eigenem Look (Teil 19, Reihenfolge zählt) */
/* ================= v30: Gegner mit eigenem Look ================= */
const FOEGRP={dieb:'bande',wilderer:'bande',deserteur:'bande',bandenfuerst:'bande',sklavenjaeger:'bande',soldat:'heer',armbruster:'heer',hauptmann:'heer',feldherr:'heer',schwarzer:'schwarz',raubritter:'ritter'};
const GRPCOL={bande:'#5a3a22',heer:'#2f4f6e',schwarz:'#2a2a30',ritter:'#6a1a14',nord:'#2c4a6a',elf:'#3e5f2e',zwerg:'#6e4a1e',ork:'#4f5a24',goblin:'#5d5a26',echse:'#25584a',pardel:'#7a5422',drache:'#4a120c',untot:'#3b3d3a'};
const foeGrp=o=>o.foe&&FOEGRP[o.foe]||o.race||(o.foe&&FOES[o.foe]&&FOES[o.foe].race)||'';
const foeCol=o=>GRPCOL[foeGrp(o)]||'#6e2a1f';
const foeRank=o=>{const f=o.foe&&FOES[o.foe];if(!f)return 0;return f.boss?2:(f.xp||0)>=45?1:0};
function foeDeco(o,slot){if(o.side!=='e')return'';const g=foeGrp(o),c=foeCol(o),rk=foeRank(o),gold='#e0b64e',hi=shade(c,.35);let s='';
  if(slot==='back'){if(rk===2)s+=`<ellipse cx="32" cy="36" rx="22" ry="26" fill="#ff7a3a" opacity=".14"/><path d="M48 60 L48 5" stroke="${INK}" stroke-width="2.6"/><path d="M48 60 L48 5" stroke="#5a4028" stroke-width="1.4"/><path d="M47.4 6 H35 L37.5 11 L35 16 H47.4Z" fill="${c}" stroke="${INK}" stroke-width=".9"/><path d="M41 9 L43 11 L41 13" stroke="${gold}" stroke-width="1" fill="none"/>`}
  if(slot==='cape'){
    if(g==='untot')s+=`<g fill="#0c0c0c" opacity=".7"><path d="M20 50 l2 -2 l1.5 3Z"/><path d="M42 46 l2 1 l-1 2.5Z"/><path d="M27 57 l2 -2.5 l1.6 2.5Z"/></g>`;
    if(g==='bande')s+=`<path d="M17 56 l3 -2 l1 3 M45 54 l-2.5 -1.5 l-.5 3" stroke="${shade(c,-.5)}" stroke-width=".8" fill="none"/>`}
  if(slot==='chest'){
    if(g==='heer'||g==='ritter'||g==='schwarz'){const tc=g==='heer'?'#3a628a':g==='ritter'?'#7d2218':'#1c1c20',em=g==='schwarz'?'#8a8a90':gold;
      s+=`<path d="M26 35.5 H38 L37.2 53 Q32 54.6 26.8 53Z" fill="${tc}" stroke="${INK}" stroke-width=".8"/>`+(g==='heer'?`<path d="M32 38 L35 42 L32 46 L29 42Z" fill="none" stroke="${em}" stroke-width="1.2"/>`:g==='ritter'?`<path d="M29 39 H35 V43 Q35 47 32 48.5 Q29 47 29 43Z" fill="none" stroke="${em}" stroke-width="1.1"/>`:`<circle cx="32" cy="43" r="2.6" fill="none" stroke="${em}" stroke-width="1.1"/>`)}
    if(rk>=1)s+=`<path d="M15.5 37.5 Q16 31.5 23 32 L24.5 37.5 Q20 36 15.5 37.5Z M48.5 37.5 Q48 31.5 41 32 L39.5 37.5 Q44 36 48.5 37.5Z" fill="${rk===2?'#8a7a5a':'#5f666b'}" stroke="${INK}" stroke-width="1"/><path d="M17 36 Q20 34 23.5 35.3 M47 36 Q44 34 40.5 35.3" stroke="${rk===2?gold:'#aab2b7'}" stroke-width=".8" fill="none"/>`;
    if(rk===2)s+=`<path d="M19.7 51.4 Q32 54.8 44.3 51.4" stroke="${gold}" stroke-width="1.3" fill="none"/>`}
  if(slot==='face'){const a=lookA(o.armor);if(g==='bande'&&a!=='platte'&&a!=='ritter'&&a!=='kette')s+=`<path d="M24.8 25.4 Q32 24 39.2 25.4 L38.6 29.6 Q32 33 25.4 29.6Z" fill="${shade(c,-.25)}" stroke="${INK}" stroke-width=".8"/><path d="M27 27.5 Q32 29 37 27.5" stroke="${shade(c,-.5)}" stroke-width=".5" fill="none"/>`;
    if(g==='untot')s+=`<circle cx="29.5" cy="24.3" r="1.5" fill="#9fe3d0" opacity=".55"/><circle cx="34.7" cy="24.3" r="1.5" fill="#9fe3d0" opacity=".55"/>`;
    if(g==='ork'&&rk>=1)s+=`<path d="M26 20.5 L30.5 26.5 M28 20 L29.6 27" stroke="#2a1a10" stroke-width=".7"/>`}
  if(slot==='top'&&rk===2&&!/nord|zwerg/.test(g))s+=`<path d="M33 12 Q36 2 44 3 Q40 5 38.5 8 Q42 7 44.5 9 Q38 10 34.5 14Z" fill="#b8402a" stroke="${INK}" stroke-width=".8"/>`;
  return s}
function beastSVG(o,id,bg,bgDef){
  if(o.foe==='sumpfschleicher')return `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><defs>${bgDef}<linearGradient id="${id}w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6f8a5a"/><stop offset="1" stop-color="#2c3d26"/></linearGradient></defs>${bg}
    <path d="M40 50 L42 58 L38 58 L36 51 M22 50 L19 58 L15 58 L17 50" fill="#2c3d26" stroke="${INK}" stroke-width="1"/>
    <path d="M2 50 Q8 47 14 45 Q22 39 34 39 Q44 38 50 40 L62 42 Q63 45 60 46 L52 47 Q46 52 34 52 Q22 53 14 50 Q8 52 2 50Z" fill="url(#${id}w)" stroke="${INK}" stroke-width="1.2"/>
    <path d="M18 41 l2 -3 l2 3 M25 39.6 l2 -3 l2 3 M32 39 l2 -3 l2 3 M39 39 l2 -2.6 l2 2.6" fill="#4d6340" stroke="${INK}" stroke-width=".7"/>
    <g fill="none" stroke="#24331e" stroke-width=".6">${[20,26,32,38,44].map(x=>`<path d="M${x} 44 q2 2 4 0"/><path d="M${x+2} 47.5 q2 2 4 0"/>`).join('')}</g>
    <circle cx="51" cy="41.6" r="1.4" fill="#e8d84a" stroke="${INK}" stroke-width=".5"/><path d="M51 40.6 V42.6" stroke="${INK}" stroke-width=".6"/>
    <path d="M53 45.8 l1 1.4 l1 -1.4 l1 1.4 l1 -1.4 l1 1.2" stroke="#efe7d2" stroke-width=".8" fill="none"/></svg>`;
  // Altwolf: dunkles Fell, Narben, rote Augen
  return `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><defs>${bgDef}<linearGradient id="${id}w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5d6064"/><stop offset="1" stop-color="#1f2224"/></linearGradient></defs>${bg}<ellipse cx="34" cy="38" rx="26" ry="20" fill="#ff5a2a" opacity=".1"/>
    <path d="M44 46 L45 59 L41 59 L40 47 M21 46 L20 59 L16 59 L17 45" fill="#2a2d30" stroke="${INK}" stroke-width="1.1"/>
    <path d="M9 42 Q13 31 27 31 L40 29 Q45 22 50 22 L53 16 L55 23 Q60 25 61 29.5 L57 32.5 Q52 33.5 50 37 Q48 44 44 46.5 Q32 49 22 46.5 Q14 46 5 52 Q6 46 9 42 Z" fill="url(#${id}w)" stroke="${INK}" stroke-width="1.2"/>
    <path d="M38 30 l-2 -4 l3 2 l0 -4 l2.5 3.5 l1 -4 l1.5 4.5" fill="#3a3d40" stroke="${INK}" stroke-width=".7"/>
    <path d="M47 22.5 L48.5 15 L51.5 21.5Z" fill="#3a3d40" stroke="${INK}" stroke-width=".8"/><circle cx="52.5" cy="27" r="1.6" fill="#ff4a2a"/><circle cx="52.5" cy="27" r="3" fill="#ff4a2a" opacity=".25"/>
    <path d="M49 24 L54 30 M26 36 L31 41 M28 35 L33 40" stroke="#c98374" stroke-width=".8"/><path d="M61 29.5 L56 31 L58.5 33" stroke="#eee" stroke-width=".9" fill="none"/></svg>`}
const FIGCACHE={};
function figImg(o,bare){const k=[o.side,o.race,o.job,o.weapon,o.armor,bare?1:0,o.bandage?1:0,o.patch?1:0,o.sling?1:0,o.look==null?'':o.look,o.wq||0,o.aq||0,o.worn||0,o.rank||0,o.foe||'',o.cv||0].join('|');if(!FIGCACHE[k]){const im=new Image();im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(figureSVG(o,bare));FIGCACHE[k]=im}return FIGCACHE[k]}
const CFILT=(()=>{try{const c=document.createElement('canvas').getContext('2d');c.filter='blur(1px)';return c.filter==='blur(1px)'}catch(e){return false}})();
const GRADE='saturate(.8) sepia(.14) contrast(1.04)';
const FIGBMP=new WeakMap();
function figBmp(o,bare,size,fx,grade){const img=figImg(o,bare);if(!img.complete||!img.naturalWidth)return null;
  const px=Math.max(32,Math.min(640,Math.ceil(size*(window.devicePixelRatio||1)/16)*16));let m=FIGBMP.get(img);if(!m){m=new Map();FIGBMP.set(img,m)}
  const k=px+'|'+(fx||'')+'|'+(grade?1:0);let c=m.get(k);
  if(!c){c=document.createElement('canvas');c.width=c.height=px;const g=c.getContext('2d');
    if(CFILT){const f=(grade?GRADE:'')+(fx==='flash'?' brightness(2.6) saturate(.3)':fx==='grey'?' grayscale(.6) brightness(.6)':'');if(f.trim())g.filter=f.trim()}
    g.drawImage(img,0,0,px,px);m.set(k,c)}
  return c}
