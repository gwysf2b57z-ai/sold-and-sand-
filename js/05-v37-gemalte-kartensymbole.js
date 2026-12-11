'use strict';
/* Sold und Stahl – v37: gemalte Kartensymbole (Teil 5, Reihenfolge zählt) */
/* ================= v37: gemalte Kartensymbole ================= */
const SPR_SRC={berg:'sprites/berg.webp',tanne1:'sprites/tanne1.webp',tanne2:'sprites/tanne2.webp',eiche:'sprites/eiche.webp',eiche2:'sprites/eiche2.webp',stadt:'sprites/stadt.webp',burg:'sprites/burg.webp',haus:'sprites/haus.webp',hof:'sprites/hof.webp',haus2:'sprites/haus2.webp',hoehle:'sprites/hoehle.webp',schrein:'sprites/schrein.webp'};
const SPR={};let SPR_N=0;
for(const k in SPR_SRC){const im=new Image();im.onload=()=>{SPR[k]=im;if(++SPR_N===Object.keys(SPR_SRC).length&&typeof W!=='undefined'&&W.cc){W.cc.clear()}};im.src=SPR_SRC[k]}
const sprOK=()=>SPR_N===Object.keys(SPR_SRC).length;
function spr(g,k,x,y,w,flip){const im=SPR[k];if(!im)return;const h=w*im.height/im.width;g.save();g.translate(x,y);if(flip)g.scale(-1,1);g.drawImage(im,-w/2,-h*.94,w,h);g.restore()}
const BUILD=67;
function save(){try{S.ver=Math.max(S.ver||0,BUILD);localStorage.setItem(slotKey(SLOT),JSON.stringify(S));const m=slotMeta();m[SLOT]={day:S.day,gold:S.gold,n:(S.roster||[]).length,lead:(S.roster&&S.roster[0])?S.roster[0].name:'',renown:S.renown||0};localStorage.setItem('soldundstahl-meta',JSON.stringify(m))}catch(e){saveFailed(e,'save')}}
function backupDay(){try{const o=localStorage.getItem('soldundstahl-bak');if(o){const p=JSON.parse(o);if(p.day!==S.day){const o2=localStorage.getItem('soldundstahl-bak2');if(o2)localStorage.setItem('soldundstahl-bak3',o2);localStorage.setItem('soldundstahl-bak2',o)}}localStorage.setItem('soldundstahl-bak',JSON.stringify({slot:SLOT,day:S.day,s:S}))}catch(e){saveFailed(e,'Tagessicherung')}}
function load(){try{const t=localStorage.getItem(slotKey(SLOT));if(t){const s=JSON.parse(t);if(s&&s.roster&&s.world)return s}}catch(e){errLog('laden','Spielstand unlesbar: '+e.message,'load')}return null}

function makeMerc(bgKey,opt={}){
  const b=BGS[bgKey];
  const m={id:S.nextId++,name:b.names?pick(b.names[0])+' '+pick(b.names[1]):pick(FIRST)+' '+pick(LAST),bg:bgKey,lvl:opt.lvl||1,xp:0,
    hpMax:R(...b.hp),ms:R(...b.ms),rs:R(...b.rs),md:R(...b.md),rd:R(...b.rd),init:R(...b.init),
    wage:b.wage,weapon:opt.weapon||b.weapon,armor:opt.armor||b.armor,job:opt.job||'rekrut',deployed:true,kills:0,
    price:R(...b.cost),traits:rollTraits(bgKey),story:pick(b.story).replace('{ort}',pick(PLACES))};
  if(b.lvlBonus&&!opt.lvl)m.lvl+=b.lvlBonus;
  m.wage=Math.max(2,m.wage+traitSum(m,'wage'));m.price=Math.max(20,Math.round(m.price*(1+(m.traits.filter(t=>TRAITS[t].good).length-m.traits.filter(t=>!TRAITS[t].good).length)*.12)));
  for(let i=1;i<m.lvl;i++)levelStats(m);
  m.hp=m.hpMax; return ensureMerc(m);
}
function levelStats(m){m.hpMax+=3;m.ms+=2;m.rs+=2;m.md+=1;m.rd+=1;m.init+=2;m.wage=Math.max(m.wage+1,Math.round(m.wage*1.08));m.points=(m.points||0)+1}
const PERKS={hp:{n:'+6 Leben',f:m=>{m.hpMax+=6;m.hp+=6}},ms:{n:'+4 Nahkampf',f:m=>m.ms+=4},rs:{n:'+4 Fernkampf',f:m=>m.rs+=4},md:{n:'+3 Abwehr N',f:m=>m.md+=3},rd:{n:'+3 Abwehr F',f:m=>m.rd+=3},init:{n:'+6 Initiative',f:m=>m.init+=6}};
