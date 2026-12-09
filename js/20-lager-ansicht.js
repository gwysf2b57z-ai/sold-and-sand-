'use strict';
/* Sold und Stahl – Lager-Ansicht (Teil 20, Reihenfolge zählt) */
/* ================= Lager-Ansicht ================= */
const $=id=>document.getElementById(id);
function renderPurse(){
  const P=(ic,l,v,cls)=>`<div title="${l}">${ic}<span class="wrap"><span class="label">${l}</span><span class="v ${cls||''}">${v}</span></span></div>`;
  $('purse').innerHTML=S?P(ICO.gold,S.gold<0?'Schulden':'Gold',S.gold,S.gold<0?'debt':'gold')+P(ICO.tag,'Tag',S.day)+P(ICO.sold,'Proviant',(S.food||0)+(S.hunger?' !':''),S.hunger?'debt':'')+P(ICO.sold,'Sold je Tag',wagesPerDay())+P(ICO.siege,'Siege',S.wins)+P(ICO.ruhm,'Ruhm',S.renown||0):'';
}
const ICO={"gold": "<svg viewBox='0 0 24 24'><ellipse cx='12' cy='15' rx='8' ry='3.4' fill='#8a6424'/><ellipse cx='12' cy='13' rx='8' ry='3.4' fill='#c8953c'/><ellipse cx='12' cy='10' rx='8' ry='3.4' fill='#8a6424'/><ellipse cx='12' cy='8.5' rx='8' ry='3.4' fill='#f3d68a'/><ellipse cx='12' cy='8.5' rx='4.5' ry='1.6' fill='none' stroke='#8a6424'/></svg>", "tag": "<svg viewBox='0 0 24 24'><circle cx='12' cy='12' r='4.5' fill='#e9c46a'/><g stroke='#e9c46a' stroke-width='2' stroke-linecap='round'><path d='M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1'/></g></svg>", "sold": "<svg viewBox='0 0 24 24'><path d='M6 9c0-3 3-5 6-5s6 2 6 5l2 9c0 2-3 3-8 3s-8-1-8-3z' fill='#7a5a34'/><path d='M8 7.5h8' stroke='#3b2708' stroke-width='1.6'/><circle cx='12' cy='14' r='3' fill='#f3d68a'/></svg>", "siege": "<svg viewBox='0 0 24 24'><g stroke-linecap='round'><path d='M4 4l14 14' stroke='#cfd8dc' stroke-width='2.4'/><path d='M20 4L6 18' stroke='#cfd8dc' stroke-width='2.4'/><path d='M15 19l4-4M5 15l4 4' stroke='#c8953c' stroke-width='2.4'/></g></svg>", "ruhm": "<svg viewBox='0 0 24 24'><path d='M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.5 6.7 19.4l1.2-6L3.4 9.3l6-.7z' fill='#e9c46a' stroke='#8a6424' stroke-width='1'/></svg>"};
function bar(cls,label,v,max){const p=max?clamp(v/max*100,0,100):0;return `<div class="bar ${cls}"><span class="label">${label}</span><span class="track"><span class="fill" style="width:${p}%;display:block"></span></span><span class="num">${v}/${max}</span></div>`}
function crest(name){return name.split(' ').map(x=>x[0]).join('').slice(0,2)}
let dismissArm=null;
