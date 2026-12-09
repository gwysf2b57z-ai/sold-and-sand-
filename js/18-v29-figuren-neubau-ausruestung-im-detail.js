'use strict';
/* Sold und Stahl – v29: Figuren-Neubau, Ausrüstung im Detail (Teil 18, Reihenfolge zählt) */
/* ================= v29: Figuren-Neubau, Ausrüstung im Detail ================= */
let FIGO=null;
function lookRnd(o,i){let h=2166136261^(String(o.look==null?'x':o.look).length*31);const s=String(o.look==null?'x':o.look)+'#'+i;for(let k=0;k<s.length;k++){h^=s.charCodeAt(k);h=Math.imul(h,16777619)}h^=h>>>13;h=Math.imul(h,1274126177);return((h^h>>>16)>>>0)/4294967296}
const LOOK_SKIN=[['#f0d0b0','#bf946e'],['#ebc8a2','#b3825b'],['#ddb08a','#a2734d'],['#c99470','#8c5f3f'],['#a87452','#6c4530'],['#e3bc98','#a98060']];
const LOOK_HAIR=['#1f1611','#3a2a1c','#5a3a22','#7a4e2a','#9a6a36','#c49a5e','#6e6a64','#a8a49c','#7c2e1a'];
const isHum=o=>!o.race||o.race==='mensch';
function lookOf(o){if(o.look==null)return{skin:-1,hair:1,style:0,beard:0,scar:0,brow:0};const r=i=>lookRnd(o,i);
  return{skin:Math.floor(r(1)*LOOK_SKIN.length),hair:Math.floor(r(2)*LOOK_HAIR.length),style:Math.floor(r(3)*5),beard:Math.floor(r(4)*7),scar:r(5)<.3?1+Math.floor(r(6)*2):0,brow:Math.floor(r(7)*3)}}
function lookSkin(o,RC){if(!isHum(o)||o.look==null)return RC;const L=lookOf(o);return{...RC,skin:LOOK_SKIN[L.skin]}}
function faceSVG(o,id,a){
  const L=lookOf(o),hum=isHum(o),hc=LOOK_HAIR[L.hair],sk=`fill="url(#${id}s)" stroke="${INK}"`,dk='#6b4a32';
  let f=`<ellipse cx="24.7" cy="24.8" rx="1.5" ry="2.1" ${sk} stroke-width=".8"/><ellipse cx="39.3" cy="24.8" rx="1.5" ry="2.1" ${sk} stroke-width=".8"/>`;
  f+=`<circle cx="32" cy="24" r="7.3" ${sk} stroke-width="1.1"/><path d="M25 25.5 Q32 33.6 39 25.5 Q38.6 31 32 31.4 Q25.4 31 25 25.5Z" fill="#000" opacity=".13"/><path d="M27 19.5 Q29.5 17.6 32.5 17.6" stroke="#fff" stroke-opacity=".28" stroke-width="1.1" fill="none" stroke-linecap="round"/>`;
  f+=`<ellipse cx="29.4" cy="24.3" rx="1.3" ry=".85" fill="#efe6d6"/><ellipse cx="34.6" cy="24.3" rx="1.3" ry=".85" fill="#efe6d6"/><circle cx="29.7" cy="24.4" r=".66" fill="${INK}"/><circle cx="34.9" cy="24.4" r=".66" fill="${INK}"/>`;
  if(hum){const bw=[.8,1.1,1.4][L.brow],bt=[0,.6,-.4][L.brow];f+=`<path d="M27.7 ${22.6+bt} L30.9 ${22.2-bt*.3} M33.1 ${22.2-bt*.3} L36.3 ${22.6+bt}" stroke="${hc}" stroke-width="${bw}" stroke-linecap="round"/>`}
  f+=`<path d="M32 24.6 L31.1 27 Q32 27.6 32.9 27.1" stroke="${shade('#b3825b',-.3)}" stroke-width=".6" fill="none" stroke-linecap="round"/>`;
  const mouth=`<path d="M30.2 28.7 Q32 29.5 33.8 28.7" stroke="${dk}" stroke-width=".8" fill="none" stroke-linecap="round"/>`;
  if(!hum)return f+mouth;
  const b=L.beard;
  if(b===1)f+=`<path d="M25.4 26 Q32 33.4 38.6 26 Q38.3 30.8 32 31.4 Q25.7 30.8 25.4 26Z" fill="${hc}" opacity=".38"/>`;
  if(b===2||b===3)f+=`<path d="M25 25.6 Q25 ${b===3?37.5:33} 32 ${b===3?39.5:34.2} Q39 ${b===3?37.5:33} 39 25.6 Q37 28.6 32 28.4 Q27 28.6 25 25.6Z" fill="${hc}" stroke="${INK}" stroke-width=".7"/><path d="M29.5 ${b===3?33:31} Q32 ${b===3?37:33} 34.5 ${b===3?33:31}" stroke="${shade(hc,-.4)}" stroke-width=".6" fill="none"/>`;
  if(b===5)f+=`<path d="M30.4 29.4 Q32 33.6 33.6 29.4Z" fill="${hc}" stroke="${INK}" stroke-width=".6"/>`;
  f+=mouth;
  if(b>=2&&b!==5||b===4||b===6)f+=`<path d="M28.9 27.9 Q32 26.6 35.1 27.9 Q33.6 29.1 32 28.3 Q30.4 29.1 28.9 27.9Z" fill="${hc}" stroke="${INK}" stroke-width=".5"/>`;
  if(L.scar===1)f+=`<path d="M35.4 21.2 L37.4 27" stroke="#c98374" stroke-width=".75"/><path d="M35.6 22.6 l1 -.3 M36.1 24.2 l1 -.3 M36.6 25.8 l1 -.3" stroke="#c98374" stroke-width=".45"/>`;
  if(L.scar===2)f+=`<path d="M26.6 26.4 Q28.4 27.6 30 26.2" stroke="#c98374" stroke-width=".7" fill="none"/>`;
  if(a!=='kleidung'&&a!=='kette'&&a!=='platte'&&a!=='ritter'&&L.style!==1)f+=`<path d="M24.8 21 Q24.2 25 25.4 27.4 L26.2 21.5Z M39.2 21 Q39.8 25 38.6 27.4 L37.8 21.5Z" fill="${hc}" stroke="${INK}" stroke-width=".5"/>`;
  return f}
function hairSVG(o){
  const L=lookOf(o),hc=isHum(o)?LOOK_HAIR[L.hair]:'#3a2a1c',st=`fill="${hc}" stroke="${INK}"`,hi=`<path d="M27 17.4 Q31 15.6 35 16.6" stroke="#fff" stroke-opacity=".22" stroke-width=".9" fill="none"/>`;
  if(!isHum(o)||o.look==null)return `<path d="M24.6 22 Q25 15 32 15 Q39 15 39.4 22 Q36 18.5 32 19 Q28 18.5 24.6 22Z" ${st} stroke-width=".8"/>`;
  switch(L.style){
    case 1:return `<path d="M24.8 24.5 Q24.6 20.5 26 19.4 L26.4 23 Z M39.2 24.5 Q39.4 20.5 38 19.4 L37.6 23Z" ${st} stroke-width=".5"/><path d="M27.5 18.2 Q32 16 36.5 18.2" stroke="#fff" stroke-opacity=".35" stroke-width="1" fill="none"/>`;
    case 2:return `<path d="M24.2 30 Q22.6 16 32 14.6 Q41.4 16 39.8 30 L38.4 30.6 Q39 22 37.5 20 Q34 18.6 32 19.6 Q29 18.2 26.5 20 Q25 22 25.6 30.6Z" ${st} stroke-width=".8"/>`+hi;
    case 3:return `<path d="M24.6 22 Q25 15 32 15 Q39 15 39.4 22 Q36 18.5 32 19 Q28 18.5 24.6 22Z" ${st} stroke-width=".8"/><path d="M38.2 17.5 Q44 18 43 25 Q42 21 39 20.4Z" ${st} stroke-width=".6"/>`+hi;
    case 4:return `<path d="M24.4 23 Q23.8 14.4 32 14.2 Q40.2 14.4 39.6 23 L38.2 19.8 L36.2 21 L34.6 18.8 L32.6 20.6 L30.6 18.8 L28.6 20.8 L26.4 19.4Z" ${st} stroke-width=".8"/>`+hi;
    default:return `<path d="M24.6 22 Q25 15 32 15 Q39 15 39.4 22 Q36 18.5 32 19 Q28 18.5 24.6 22Z" ${st} stroke-width=".8"/>`+hi;
  }}
function coifBeard(o){if(!isHum(o)||o.look==null)return'';const L=lookOf(o),hc=LOOK_HAIR[L.hair];if(L.beard>=2&&L.beard<=3)return `<path d="M27.4 25.8 Q32 30.6 36.6 25.8 L36.6 28.5 Q32 29.3 27.4 28.5Z" fill="${hc}"/>`;if(L.beard===4||L.beard===6)return `<path d="M29.6 26.9 Q32 26 34.4 26.9 Q32 27.8 29.6 26.9Z" fill="${hc}"/>`;return''}
function bodyFX(o,id){
  let g=`<ellipse cx="32" cy="34" rx="7" ry="1.9" fill="#000" opacity=".26"/><path d="M21.8 36.2 Q20.6 44 20.1 50.6" stroke="#fff" stroke-opacity=".2" stroke-width="1.3" fill="none" stroke-linecap="round"/><path d="M42.6 37 Q43.8 44 44.2 50.4" stroke="#000" stroke-opacity=".25" stroke-width="1.5" fill="none" stroke-linecap="round"/>`;
  const aq=o.aq||0;
  if(aq)g+=`<path d="M19.7 51.4 Q32 54.8 44.3 51.4" stroke="#e0b64e" stroke-width="${.5+.35*aq}" fill="none"/><path d="M21.4 35.4 Q32 29.8 42.6 35.4" stroke="#e0b64e" stroke-width="${.4+.3*aq}" fill="none" opacity=".9"/>`;
  if(aq>=2)g+=`<g fill="#f3d27a" stroke="${INK}" stroke-width=".35"><circle cx="23.4" cy="38" r=".85"/><circle cx="40.6" cy="38" r=".85"/><circle cx="22.6" cy="45" r=".85"/><circle cx="41.4" cy="45" r=".85"/></g>`;
  if(aq>=3)g+=`<path d="M32 38.2 L34 41 L32 43.8 L30 41Z" fill="#e0b64e" stroke="${INK}" stroke-width=".5"/><circle cx="32" cy="41" r="6" fill="#ffd36a" opacity=".1"/>`;
  const w=o.worn||0;
  if(w>=1)g+=`<g fill="#6e120b" opacity=".85"><path d="M36 41.5 q1.4 -.6 1.8 .6 q.2 1.2 -1.1 1.1 q-.4 .9 -1 .1 q-.9 -.6 .3 -1.8Z"/><circle cx="25.5" cy="47" r=".75"/><circle cx="38.6" cy="44.2" r=".5"/></g><path d="M27 39.5 q1.2 .8 2.2 0 M38.5 47.5 q.8 .7 1.7 0" stroke="${INK}" stroke-width=".55" fill="none" opacity=".7"/>`;
  if(w>=2)g+=`<g fill="#7d150c" opacity=".9"><path d="M27.5 43 q2 -1 2.6 .7 q.4 1.6 -1.3 1.6 l-.3 1.6 q-.7 -.9 -.8 -1.7 q-1.3 -.5 -.2 -2.2Z"/><circle cx="34" cy="49" r=".9"/><circle cx="22.5" cy="40" r=".6"/></g><path d="M24 50.5 l1.5 -1 l1 1.2 M33.5 36.5 l1.3 1.1" stroke="${INK}" stroke-width=".6" fill="none"/>`;
  const rk=o.rank||0;for(let i=0;i<rk;i++){const y=38.6+i*1.7;g+=`<path d="M17.6 ${y} L19.6 ${y+1.5} L21.6 ${y}" stroke="${INK}" stroke-width="1.6" fill="none"/><path d="M17.6 ${y} L19.6 ${y+1.5} L21.6 ${y}" stroke="#e8c160" stroke-width=".8" fill="none"/>`}
  return g}
const WTIP={knueppel:[53,19],beil:[58,16],speer:[52,4],schild:[54,15],gabel:[51,4],hammer:[55,12],langschwert:[55,7],bogen:[56,32],armbrust:[57,38],dolch:[50,32],saebel:[53.5,12],zweihaender:[56.8,4],streitaxt:[60,10],flegel:[55,19],picke:[59,16],glefe:[55,2],langbogen:[58,32],schleuder:[57,51],wurfspeer:[55,17],turmschild:[53,18]};
function weapFX(o){let g='';const wq=o.wq||0,k=lookW(o.weapon),t=WTIP[k];
  if(o.worn>=2&&t&&!(WEAPONS[o.weapon]||{}).ranged)g+=`<circle cx="${t[0]-1.5}" cy="${t[1]+4}" r="1.1" fill="#7d150c" opacity=".9"/><circle cx="${t[0]-2.6}" cy="${t[1]+6.5}" r=".6" fill="#7d150c" opacity=".9"/>`;
  if(!wq||!t)return g;g+=`<circle cx="${t[0]}" cy="${t[1]}" r="${3+wq*1.4}" fill="#bfe6ff" opacity="${.12+wq*.06}"/>`;
  const st=(x,y,r)=>`<path d="M${x} ${y-r} L${x+r*.25} ${y-r*.25} L${x+r} ${y} L${x+r*.25} ${y+r*.25} L${x} ${y+r} L${x-r*.25} ${y+r*.25} L${x-r} ${y} L${x-r*.25} ${y-r*.25}Z" fill="#f4fbff"/>`;
  g+=st(t[0],t[1],2+wq*.6);if(wq>=2)g+=st(t[0]-4,t[1]+7,1.5);if(wq>=3)g+=st(t[0]+2.5,t[1]+11,1.2);return g}
