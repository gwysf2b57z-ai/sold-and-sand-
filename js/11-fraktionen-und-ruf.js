'use strict';
/* Sold und Stahl – Fraktionen und Ruf (Teil 11, Reihenfolge zählt) */
/* ================= Fraktionen und Ruf ================= */
const HOUSES=[
  {id:'graufels',name:'Haus Graufels',col:'#5f7fa0',rival:'eschwald'},
  {id:'wendmark',name:'Haus Wendmark',col:'#a0703a',rival:'graufels'},
  {id:'eschwald',name:'Haus Eschwald',col:'#6f8f4a',rival:'wendmark'},
];
const REP=[[60,'Verbündet','#8fc46a'],[25,'Geschätzt','#b9d08a'],[-10,'Neutral','#d9d0a0'],[-40,'Misstrauisch','#e0a040'],[-101,'Verhasst','#e05a3a']];
const repTier=v=>REP.find(t=>v>=t[0]);
const house=id=>HOUSES.find(h=>h.id===id);
function ensureFactions(){
  if(!S.rep){S.rep={};HOUSES.forEach(h=>S.rep[h.id]=0)}
  if(S.renown==null)S.renown=0;
  (S.towns||[]).forEach((t,i)=>{if(!t.faction)t.faction=HOUSES[i%HOUSES.length].id});
}
function priceMult(T){if(!T)return 1;townEco(T);const v=S.rep[T.faction]||0;return (v>=60?.8:v>=25?.9:v<=-40?1.3:v<-10?1.12:1)*T.pf}
function rewMult(f){const v=S.rep[f]||0;return(v>=60?1.2:v>=25?1.1:v<=-40?.8:1)*(1+Math.min(.5,S.renown/400))}
const px=(p,T)=>Math.round(p*priceMult(T));
function changeRep(f,d,notes){if(!f)return;S.rep[f]=clamp((S.rep[f]||0)+d,-100,100);const h=house(f);const msg=`${h.name}: Ruf ${d>0?'+':''}${d} (${repTier(S.rep[f])[1]})`;notes&&notes.push(msg)}
function nearestTown(){let b=null,bd=1e9;for(const t of S.towns){const d=hdist(t.c,t.r,S.party.c,S.party.r);if(d<bd){bd=d;b=t}}return b}
function repBadge(f){const h=house(f),t=repTier(S.rep[f]||0);return `<span class="chip" style="background:transparent;border-color:${h.col};color:${h.col}">${h.name} · <span style="color:${t[2]}">${t[1]} ${S.rep[f]>0?'+':''}${S.rep[f]}</span></span>`}
