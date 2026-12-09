'use strict';
/* Sold und Stahl – Verletzungen (Teil 16, Reihenfolge zählt) */
/* ================= Verletzungen ================= */
const INJ_LIGHT=[
  {id:'schnitt',name:'Tiefer Schnitt',mal:{ms:-6,hp:-5},days:[2,4],look:'bandage'},
  {id:'prellung',name:'Schwere Prellung',mal:{md:-5,init:-8},days:[2,3],look:'bandage'},
  {id:'knoechel',name:'Verstauchter Knöchel',mal:{init:-15,md:-4},days:[2,4]},
  {id:'beule',name:'Platzwunde am Kopf',mal:{rs:-6,ms:-3},days:[2,3],look:'bandage'},
];
const INJ_HEAVY=[
  {id:'rippen',name:'Gebrochene Rippen',mal:{hp:-12,init:-10},days:[5,8],look:'bandage'},
  {id:'hand',name:'Zerschmetterte Hand',mal:{ms:-14,rs:-14},days:[6,9],look:'sling'},
  {id:'gehirn',name:'Gehirnerschütterung',mal:{ms:-8,rs:-10,init:-10},days:[4,7],look:'bandage'},
  {id:'lunge',name:'Durchbohrte Lunge',mal:{hp:-18,ap:-1},days:[7,10],look:'bandage'},
];
const INJ_PERM=[
  {id:'auge',name:'Verlorenes Auge',mal:{rs:-12,ms:-3},look:'patch'},
  {id:'hinke',name:'Hinkebein',mal:{ap:-1,init:-8}},
  {id:'arm',name:'Steifer Arm',mal:{ms:-8,md:-4},look:'sling'},
  {id:'ohr',name:'Taubes Ohr',mal:{init:-12,rd:-3}},
  {id:'finger',name:'Verkrüppelte Finger',mal:{rs:-9,ms:-5}},
  {id:'narben',name:'Narbenübersätes Gesicht',mal:{hp:-4},bonus:'Hart im Nehmen'},
];
const STATN={hp:'Leben',ms:'NK',rs:'FK',md:'Abw N',rd:'Abw F',init:'Ini',ap:'AP'};
const fmtMal=mal=>Object.entries(mal).map(([k,v])=>`${v>0?'+':''}${v} ${STATN[k]}`).join(', ');
function addInjury(m,kind){
  m.injuries=m.injuries||[];const pool=(kind==='perm'?INJ_PERM:kind==='heavy'?INJ_HEAVY:INJ_LIGHT).filter(x=>!m.injuries.some(i=>i.id===x.id));
  if(!pool.length)return null;const t=pick(pool);const inj={id:t.id,name:t.name,mal:{...t.mal},perm:kind==='perm',look:t.look||'',days:t.days?R(...t.days):0};
  m.injuries.push(inj);return inj;
}
function injMal(m){const o={hp:0,ms:0,rs:0,md:0,rd:0,init:0,ap:0};(m.injuries||[]).forEach(i=>{for(const k in i.mal)o[k]+=i.mal[k]});return o}
function applyMalToUnit(u,mal){for(const k of['ms','rs','md','rd','init'])u[k]+=mal[k]||0;if(mal.hp){u.hpMax+=mal.hp;u.hp=Math.min(u.hp,u.hpMax)}if(mal.ap){u.apMax+=mal.ap;u.ap=Math.min(u.ap,u.apMax)}}
function healInjuries(days){
  const doc=(S.roster.some(m=>isJob(m,'feldscher'))?1.5:1)*[1,1.25,1.5,2][lvlU('lazarett')];
  S.roster.forEach(m=>{(m.injuries||[]).forEach(i=>{if(!i.perm)i.days-=days*doc});const gone=(m.injuries||[]).filter(i=>!i.perm&&i.days<=0);if(gone.length){m.injuries=m.injuries.filter(i=>i.perm||i.days>0);gone.forEach(i=>chron(m.name+': '+i.name+' ist verheilt.'))}m.hp=Math.min(m.hp,eff(m).hpMax)});
}
function figOf(m,side='p'){const inj=m.injuries||[];let worn=0;const cv=crestHash();try{const r=m.hp/eff(m).hpMax;worn=r<.4?2:r<.75?1:0}catch(e){}return{side,cv,look:m.id,wq:m.wq||0,aq:m.aq||0,rank:m.lvl>=15?3:m.lvl>=10?2:m.lvl>=5?1:0,worn,race:raceOfBg(m.bg),job:m.job,weapon:m.weapon,armor:m.armor,bandage:inj.some(i=>i.look==='bandage'),patch:inj.some(i=>i.look==='patch'),sling:inj.some(i=>i.look==='sling')}}
function injChips(m){return (m.injuries||[]).length?`<div class="injs">${m.injuries.map(i=>`<span class="chip ${i.perm?'perm':''}" title="${esc(fmtMal(i.mal))}">${esc(i.name)} <span class="num">${esc(fmtMal(i.mal))}</span> · ${i.perm?'dauerhaft':Math.max(1,Math.ceil(i.days))+' T.'}</span>`).join('')}</div>`:''}
