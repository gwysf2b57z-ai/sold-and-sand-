'use strict';
/* Sold und Stahl – Spielstand (Teil 3, Reihenfolge zählt) */
/* ================= Spielstand ================= */
const SAVE_KEY='soldundstahl-v2';
let S=null;
let SLOT=1;try{SLOT=+localStorage.getItem('soldundstahl-slot')||1}catch(e){}
const slotKey=n=>n===1?SAVE_KEY:SAVE_KEY+'-s'+n;
/* v67.1: Spielstände gepackt ablegen (LZ-String, etwa 10× kleiner), sonst läuft der Browserspeicher
   am Handy voll (Safari erlaubt ca. 5 MB, ein später Spielstand hat über 400 KB, dazu 3 Tagessicherungen).
   Alte, ungepackte Spielstände werden weiter gelesen. */
const LS_PRE='LZ1:';
/** Packt ein Objekt für localStorage (fällt auf reines JSON zurück, falls LZString fehlt). */
function lsPack(o){const j=JSON.stringify(o);try{if(typeof LZString==='object'){const z=LZString.compressToUTF16(j);if(z&&LZString.decompressFromUTF16(z).length===j.length)return LS_PRE+z}}catch(e){}return j}
/** Liest gepackte oder alte, ungepackte Einträge. */
function lsUnpack(t){if(!t)return null;if(t.startsWith(LS_PRE)){const j=LZString.decompressFromUTF16(t.slice(LS_PRE.length));if(!j)throw new Error('gepackter Spielstand unlesbar');return JSON.parse(j)}return JSON.parse(t)}
/** Schreibt einen Eintrag. Ist der Speicher voll, werden erst die ältesten Tagessicherungen geopfert. */
function lsPut(k,v){if(typeof v!=='string')v=lsPack(v);try{localStorage.setItem(k,v);return}catch(e){let err=e;
  for(const b of ['soldundstahl-bak3','soldundstahl-bak2','soldundstahl-bak']){if(b===k)continue;try{if(localStorage.getItem(b)==null)continue;localStorage.removeItem(b)}catch(x){continue}
    try{localStorage.setItem(k,v);errLog&&errLog('speichern','Speicher voll: alte Sicherung '+b+' entfernt','lsPut');return}catch(x){err=x}}
  throw err}}
/** Packt beim Start alle alten, ungepackten Spielstände und Sicherungen nach (macht Platz frei). */
function lsRepack(){try{if(typeof LZString!=='object')return;const ks=[];for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(/^soldundstahl-(v2|bak)/.test(k))ks.push(k)}
  for(const k of ks){const t=localStorage.getItem(k);if(!t||t.startsWith(LS_PRE)||t[0]!=='{')continue;try{const v=lsPack(JSON.parse(t));if(v.length<t.length)localStorage.setItem(k,v)}catch(e){}}}catch(e){}}
lsRepack();
function slotMeta(){try{return JSON.parse(localStorage.getItem('soldundstahl-meta')||'{}')}catch(e){return{}}}
/* v33: helle Farben für Pergament in Tinte umrechnen */
function inkC(c){try{let h=String(c).trim();if(h[0]!=='#')return c;if(h.length===4)h='#'+h[1]+h[1]+h[2]+h[2]+h[3]+h[3];const r=parseInt(h.slice(1,3),16)/255,g=parseInt(h.slice(3,5),16)/255,b=parseInt(h.slice(5,7),16)/255;
  const mx=Math.max(r,g,b),mn=Math.min(r,g,b),l=(mx+mn)/2,d=mx-mn;let H=0,S=0;if(d){S=l>.5?d/(2-mx-mn):d/(mx+mn);H=mx===r?((g-b)/d+(g<b?6:0)):mx===g?(b-r)/d+2:(r-g)/d+4;H*=60}
  let nh,ns,nl;if(S>=.35&&l>=.33){if(H>=22&&H<=58){nh=8;ns=.62;nl=.18+l*.32}else{nh=H;ns=Math.min(.7,S);nl=.2+l*.3}}else{nl=.95-l*.85;nh=38;ns=nl>.6?.38:.28}
  return `hsl(${Math.round(nh)} ${Math.round(ns*100)}% ${Math.round(nl*100)}%)`}catch(e){return c}}
