'use strict';
/* Sold und Stahl – Spielstand (Teil 3, Reihenfolge zählt) */
/* ================= Spielstand ================= */
const SAVE_KEY='soldundstahl-v2';
let S=null;
let SLOT=1;try{SLOT=+localStorage.getItem('soldundstahl-slot')||1}catch(e){}
const slotKey=n=>n===1?SAVE_KEY:SAVE_KEY+'-s'+n;
function slotMeta(){try{return JSON.parse(localStorage.getItem('soldundstahl-meta')||'{}')}catch(e){return{}}}
/* v33: helle Farben für Pergament in Tinte umrechnen */
function inkC(c){try{let h=String(c).trim();if(h[0]!=='#')return c;if(h.length===4)h='#'+h[1]+h[1]+h[2]+h[2]+h[3]+h[3];const r=parseInt(h.slice(1,3),16)/255,g=parseInt(h.slice(3,5),16)/255,b=parseInt(h.slice(5,7),16)/255;
  const mx=Math.max(r,g,b),mn=Math.min(r,g,b),l=(mx+mn)/2,d=mx-mn;let H=0,S=0;if(d){S=l>.5?d/(2-mx-mn):d/(mx+mn);H=mx===r?((g-b)/d+(g<b?6:0)):mx===g?(b-r)/d+2:(r-g)/d+4;H*=60}
  let nh,ns,nl;if(S>=.35&&l>=.33){if(H>=22&&H<=58){nh=8;ns=.62;nl=.18+l*.32}else{nh=H;ns=Math.min(.7,S);nl=.2+l*.3}}else{nl=.95-l*.85;nh=38;ns=nl>.6?.38:.28}
  return `hsl(${Math.round(nh)} ${Math.round(ns*100)}% ${Math.round(nl*100)}%)`}catch(e){return c}}
