'use strict';
/* Sold und Stahl – Städte: Größen und Gebäude (Teil 34, Reihenfolge zählt) */
/* ================= Städte: Größen und Gebäude ================= */
const TSIZE=['','Weiler','Marktflecken','Stadt','Große Stadt','Hauptstadt'];
const GEB={
  taverne:{name:'Taverne',icon:'🍺',desc:'Hier heuert ihr Söldner an und hört Gerüchte. Größere Städte, mehr und bessere Leute.'},
  schmied:{name:'Waffenschmied',icon:'⚒',desc:'Verkauft Waffen. Je größer die Stadt, desto bessere Ware.'},
  plattner:{name:'Plattner',icon:'⛨',desc:'Verkauft Rüstungen. Je größer die Stadt, desto bessere Ware.'},
  haendler:{name:'Markt',icon:'⚖',desc:'Beigaben im Angebot. Händler kaufen eure Beute 10 % teurer an.'},
  bader:{name:'Bader',icon:'✚',desc:'Heilt alle Söldner sofort vollständig, gegen Bezahlung.'},
  tempel:{name:'Tempel',icon:'✦',desc:'Priester behandeln Verletzungen: 10 Tage Heilung auf einen Schlag.'},
  fechtschule:{name:'Fechtschule',icon:'⚔',desc:'Ein Fechtmeister drillt die Kompanie: Erfahrung gegen Gold, einmal pro Besuch.'},
  wagner:{name:'Wagnerei',icon:'⚙',desc:'Nur hier lässt sich der Tross ausbauen.'},
  gilde:{name:'Söldnergilde',icon:'✠',desc:'Ein Auftrag mehr am Anschlagbrett und 15 % mehr Lohn.'},
  burg:{name:'Burg',icon:'♜',desc:'Sitz des Adelshauses. Mit Geschenken verbessert ihr euren Ruf.'},
  arena:{name:'Arena',icon:'☗',desc:'Kämpft vor johlendem Publikum gegen fremde Gladiatoren um Gold und Ruhm.'},
};
const TB_CORE={1:['taverne'],2:['taverne','haendler'],3:['taverne','haendler','schmied','plattner'],4:['taverne','haendler','schmied','plattner','wagner','tempel'],5:Object.keys(GEB)};
const TB_EXTRA={1:[['schmied','bader','haendler'],1],2:[['schmied','plattner','bader','tempel','wagner'],2],3:[['bader','tempel','wagner','fechtschule','gilde'],2],4:[['bader','fechtschule','gilde','burg','arena'],2],5:[[],0]};
function rollTown(t,size){t.size=size;const ex=TB_EXTRA[size],pool=ex[0].slice(),b=[...TB_CORE[size]];for(let i=0;i<ex[1]&&pool.length;i++)b.push(pool.splice(R(0,pool.length-1),1)[0]);t.geb=Object.keys(GEB).filter(k=>b.includes(k))}
function rollSize(){const x=Math.random();return x<.28?1:x<.58?2:x<.8?3:x<.94?4:5}
function ensureTowns(){(S.towns||[]).forEach((t,i)=>{if(!t.size)rollTown(t,i===0?3:rollSize())})}
const hasG=(T,k)=>!!T&&(T.geb||[]).includes(k);
const sellRate=T=>.4+lvlU('waffenkammer')*.1+(hasG(T,'haendler')?.1:0);
const tsz=T=>(T&&T.size)||3;
function baderCost(){return Math.max(10,Math.round(S.roster.reduce((a,m)=>a+Math.max(0,eff(m).hpMax-m.hp),0)*.6))}
function tempelCost(){return S.roster.filter(m=>(m.injuries||[]).some(i=>!i.perm)).length*60}
function drillCost(){return S.roster.filter(m=>m.deployed).length*40}
function arenaFoes(T){const tier=dangerAt(T.c,T.r)+(tsz(T)>=5?1:0);const ex=[['klanberserker','pardelklinge','orkjung','goblin','hainklinge','schuppenkrieger'],['orkkrieger','klanberserker','sippenwaechter','pardelklinge','glutwaechter']][tier>=3?1:0];
  const hum=tier>=3?['schwarzer','raubritter','armbruster']:['deserteur','deserteur','dieb','wilderer'];const n=Math.min(5,3+Math.floor(tier/2));return Array.from({length:n},(_,i)=>i<2?pick(ex):pick(hum))}
function stadtPane(T){
  const sz=tsz(T);const card=(k,body)=>`<div class="card"><div class="card-row"><h3>${GEB[k].icon} ${GEB[k].name}</h3></div><p class="muted" style="font-size:.88rem">${GEB[k].desc}</p>${body||''}</div>`;
  const hurt=S.roster.some(m=>m.hp<eff(m).hpMax),inj=tempelCost(),dc=drillCost();
  const svc={
    taverne:`<button data-act="tab" data-tab="werber">Zur Taverne</button> <button data-act="rumor" ${S.gold<20?'disabled':''}>Gerüchte hören (20 Gold)</button>`,
    schmied:`<button data-act="tab" data-tab="zeughaus">Waren ansehen</button>`,plattner:`<button data-act="tab" data-tab="zeughaus">Waren ansehen</button>`,haendler:`<button data-act="tab" data-tab="zeughaus">Zum Markt</button>`,
    bader:hurt?`<button data-act="bader" ${S.gold<baderCost()?'disabled':''}>Alle heilen (${baderCost()} Gold)</button>`:'<span class="muted">Alle sind bei voller Gesundheit.</span>',
    tempel:inj?`<button data-act="tempel" ${S.gold<inj?'disabled':''}>Verletzungen behandeln (${inj} Gold)</button>`:'<span class="muted">Niemand hat heilbare Verletzungen.</span>',
    fechtschule:T.drill===S.day?'<span class="muted">Heute wurde schon gedrillt.</span>':`<button data-act="drill" ${S.gold<dc||!dc?'disabled':''}>Drill: alle im Einsatz +${40+sz*10} Erfahrung (${dc} Gold)</button>`,
    wagner:`<button data-act="tab" data-tab="lager">Tross ausbauen</button>`,gilde:`<button data-act="tab" data-tab="auftraege">Zum Anschlagbrett</button>`,
    burg:T.gift===S.day?'<span class="muted">Das Haus hat euer Geschenk heute schon angenommen.</span>':`<button data-act="gift" ${S.gold<200?'disabled':''}>Geschenk an ${esc(house(T.faction).name)} (200 Gold): Ruf +8</button>`,
    arena:(T.arena||-9)+3>S.day?`<span class="muted">Der nächste Kampftag ist an Tag ${T.arena+3}.</span>`:`<button class="primary" data-act="arena" ${S.roster.some(m=>m.deployed)?'':'disabled'}>In die Arena (Kampf um ${250+dangerAt(T.c,T.r)*150} Gold und Ruhm)</button>`};
  const missing=Object.keys(GEB).filter(k=>!hasG(T,k));
  return `<section class="sec"><div class="sec-head"><h2>${esc(TSIZE[sz])} ${esc(T.name)}</h2><span class="muted">Größe ${sz} von 5 · ${(T.geb||[]).length} Gebäude</span></div>
    <div class="grid-cards">${ecoCards(T)}${(T.geb||[]).map(k=>card(k,svc[k])).join('')}</div>
    ${missing.length?`<p class="hint">Gibt es hier nicht: ${missing.map(k=>GEB[k].name).join(', ')}. Größere Städte haben mehr Gebäude.</p>`:''}</section>`;
}
function townAct(act,T){
  if(!T)return false;
  if(act==='rumor'){if(S.gold<20)return true;S.gold-=20;reveal(T.c,T.r,14+tsz(T)*2);const near=(S.pois||[]).filter(p=>p.volk&&!wtile(p.c,p.r).v).sort((a,b)=>hdist(a.c,a.r,T.c,T.r)-hdist(b.c,b.r,T.c,T.r))[0];if(near)reveal(near.c,near.r,2);chron(`In der Taverne von ${T.name} Gerüchte gehört.`);return true}
  if(act==='bader'){const c=baderCost();if(S.gold<c)return true;S.gold-=c;S.roster.forEach(m=>m.hp=eff(m).hpMax);chron(`Der Bader von ${T.name} flickt alle zusammen.`);return true}
  if(act==='tempel'){const c=tempelCost();if(!c||S.gold<c)return true;S.gold-=c;S.roster.forEach(m=>(m.injuries||[]).forEach(i=>{if(!i.perm)i.days-=10}));healInjuries(0);chron(`Die Priester von ${T.name} behandeln die Verwundeten.`);return true}
  if(act==='drill'){const c=drillCost();if(!c||S.gold<c||T.drill===S.day)return true;S.gold-=c;T.drill=S.day;const ups=[];S.roster.filter(m=>m.deployed).forEach(m=>gainXp(m,40+tsz(T)*10,ups));chron(`Drill in der Fechtschule von ${T.name}.`);ups.forEach(u=>chron(u));return true}
  if(act==='gift'){if(S.gold<200||T.gift===S.day)return true;S.gold-=200;T.gift=S.day;changeRep(T.faction,8);chron(`Geschenk an ${house(T.faction).name}.`);return true}
  return false;
}
