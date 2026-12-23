'use strict';
/* Sold und Stahl – Weltkarte (wächst beim Reisen) (Teil 29, Reihenfolge zählt) */
/* ================= Weltkarte (wächst beim Reisen) ================= */
let WC=0,WR=0;const CH=16,W_SIGHT=4;
function syncDims(){WR=S.world.length;WC=S.world[0].length}
const wnb=(c,r)=>nbs(c,r,WC,WR);
const WT={
  ebene:{name:'Ebene',col:['#4d5c39','#536240'],h:5},
  wald:{name:'Wald',col:['#2d4430','#314a34'],h:8},
  huegel:{name:'Hügelland',col:['#695e3f','#6f6444'],h:8},
  sumpf:{name:'Sumpf',col:['#3c4c43','#41524a'],h:11},
  wasser:{name:'See',col:['#26475a','#284b5f'],h:0},
  berg:{name:'Gebirge',col:['#6f7274','#76797b'],h:0},
};
const passable=t=>t&&t.t!=='wasser'&&t.t!=='berg';
const wtile=(c,r)=>S.world[r]&&S.world[r][c];
const tHours=t=>(t.road?3:WT[t.t].h)*(1-((S&&S.camp&&S.camp.kundschafter)||0)*.1);

/* Rauschen: gleiche Weltkoordinate ergibt immer dasselbe Gelände, deshalb passen neue Abschnitte nahtlos an */
function hash2(x,y,s){let h=(Math.imul(x,374761393)+Math.imul(y,668265263)+Math.imul(s,1442695041))|0;h=Math.imul(h^(h>>>13),1274126177);h^=h>>>16;return(h>>>0)/4294967296}
function vnoise(x,y,s){const xi=Math.floor(x),yi=Math.floor(y),xf=x-xi,yf=y-yi;const u=xf*xf*(3-2*xf),v=yf*yf*(3-2*yf);
  const a=hash2(xi,yi,s),b=hash2(xi+1,yi,s),c=hash2(xi,yi+1,s),d=hash2(xi+1,yi+1,s);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v}
function fbm(x,y,s){let t=0,a=.5,f=1,n=0;for(let i=0;i<4;i++){t+=vnoise(x*f,y*f,s+i*101)*a;n+=a;a*=.5;f*=2.03}return t/n}
function genTile(ac,ar){
  const x=(ac+(ar&1)*.5)*SQ3/2,y=ar*.75,sd=S.seed%1000003;
  let h=fbm(x*.16,y*.16,sd),m=fbm(x*.2+50,y*.2+50,sd+7);{const v=volkAbs(ac,ar);if(v!=='kern'){const b=VOELKER[v].bias;h+=b.h||0;m+=b.m||0}}
  let t='ebene';if(h<.35)t='wasser';else if(h>.71)t='berg';else if(h>.61)t='huegel';else if(m>.64&&h<.47)t='sumpf';else if(m>.55)t='wald';
  return{t}
}
const absC=c=>c+S.ox,absR=r=>r+S.oy;
const trnd=(c,r,k)=>hash2(absC(c),absR(r),(S.seed%9973)+k*31);

/* Gefahr: wächst mit Entfernung vom Heimatort und mit der Spieldauer */
const TIER_NAMES=['Ruhig','Unsicher','Gefährlich','Wild','Tödlich','Verflucht','Höllisch'];
function dangerAt(c,r){const h=S.home||S.party||{c,r};return clamp(Math.floor(hdist(c,r,h.c,h.r)/12)+Math.floor((S.day-1)/20),0,6)}
const tierName=t=>TIER_NAMES[clamp(t,0,6)];

/* Namen */
const NAME_A=['Eschen','Kalten','Dorn','Grau','Ried','Oster','Wendel','Holler','Krähen','Eisen','Stein','Mühl','Wolfs','Raben','Hagen','Linden','Bären','Falken','Moor','Tann','Birken','Brand','Kreuz','Asch','Schwarz','Roth','Weiden','Alt','Neu','Fels','Erlen','Nebel','Dunkel','Hohen'];
const NAME_B=['rode','weiler','feld','hausen','furt','brück','moor','stein','bach','burg','dorf','au','heim','tal','berg','hof','wald','grund','eck','hain'];
function genName(){const used=new Set([...(S.towns||[]).map(t=>t.name),...(S.pois||[]).map(p=>p.name)]);const free=PLACES.filter(p=>!used.has(p));if(free.length&&Math.random()<.5)return pick(free);
  for(let i=0;i<60;i++){const n=pick(NAME_A)+pick(NAME_B);if(!used.has(n))return n}return pick(NAME_A)+pick(NAME_B)+' '+R(2,9)}

/* Orte abseits der Städte */
const POI={
  dorf:{name:'Dorf',w:3},siedlung:{name:'Siedlung',w:0},gruft:{name:'Gruft',w:0},ruine:{name:'Alte Ruine',w:2},lager:{name:'Räuberlager',w:2},schrein:{name:'Wegschrein',w:2},hoehle:{name:'Bestienhöhle',w:1},
};
const poiAt=(c,r)=>(S.pois||[]).find(p=>p.c===c&&p.r===r);
const poiHere=()=>poiAt(S.party.c,S.party.r);

/* Besiedeln eines Bereichs (lokale Koordinaten, inklusive) */
function populate(c0,r0,c1,r1,first){
  S.towns=S.towns||[];S.pois=S.pois||[];
  const area=(c1-c0+1)*(r1-r0+1),cells=[];
  for(let r=r0;r<=r1;r++)for(let c=c0;c<=c1;c++)if(passable(S.world[r][c])&&LANDSET.has(key(c,r)))cells.push([c,r]);
  if(!cells.length)return[];
  const newTowns=[];const want=Math.max(1,Math.round(area/200));
  for(let i=0;i<500&&newTowns.length<want;i++){const[c,r]=pick(cells);const t=S.world[r][c];
    if(t.t==='sumpf'||c<1||r<1||c>WC-2||r>WR-2)continue;if(volkAt(c,r)!=='kern'&&Math.random()<.8)continue;if(S.towns.some(o=>hdist(o.c,o.r,c,r)<8))continue;
    const near=S.towns.slice().sort((a,b)=>hdist(a.c,a.r,c,r)-hdist(b.c,b.r,c,r))[0];
    const town={id:S.towns.length,name:genName(),c,r,faction:near&&Math.random()<.7?near.faction:pick(HOUSES).id,stamp:-99,recruits:[],contracts:[]};
    S.towns.push(town);newTowns.push(town);t.t='ebene';rollTown(town,rollSize())}
  const wpool=[];Object.entries(POI).forEach(([k,p])=>{for(let i=0;i<p.w;i++)wpool.push(k)});
  const wantP=Math.round(area/75);let placed=0;
  for(let i=0;i<600&&placed<wantP;i++){const[c,r]=pick(cells);if(S.towns.some(o=>hdist(o.c,o.r,c,r)<3)||S.pois.some(o=>hdist(o.c,o.r,c,r)<3))continue;
    if(first&&S.home&&hdist(c,r,S.home.c,S.home.r)<3)continue;
    let type=pick(wpool),volk;const vk=volkAt(c,r);if(vk!=='kern'){if(!S.pois.some(o=>o.volk===vk&&hdist(o.c,o.r,c,r)<14)&&Math.random()<.5){type=VOELKER[vk].hostile?'gruft':'siedlung';volk=vk}else if(type==='dorf')type=pick(['ruine','lager','schrein','hoehle'])}
    S.pois.push({id:S.nextId++,type,c,r,name:volk?vPlaceName(vk):type==='dorf'?genName():POI[type].name,used:false,volk});placed++}
  return newTowns;
}
function connectTowns(list){
  S.roads=S.roads||[];
  for(const a of list){
    const others=S.towns.filter(t=>t!==a).sort((x,y)=>hdist(x.c,x.r,a.c,a.r)-hdist(y.c,y.r,a.c,a.r)).slice(0,2);
    for(const [i,b] of others.entries()){if(i===1&&Math.random()<.5)continue;if(hdist(a.c,a.r,b.c,b.r)>24)continue;
      const path=wPath(a,b,t=>t.road?2:WT[t.t].h);if(!path)continue;const full=[key(a.c,a.r),...path];full.forEach(k=>{const[c,r]=unkey(k);S.world[r][c].road=true});S.roads.push(full)}}
}
function landRecalc(){
  const st=[[S.party?S.party.c:S.home.c,S.party?S.party.r:S.home.r]],seen=new Set([key(...st[0])]);
  while(st.length){const[x,y]=st.pop();for(const[nx,ny]of wnb(x,y)){const k=key(nx,ny);if(!seen.has(k)&&passable(S.world[ny][nx])){seen.add(k);st.push([nx,ny])}}}
  LANDSET=seen;
}
function reveal(c,r,rad){let ch=false;for(let y=Math.max(0,r-rad);y<=Math.min(WR-1,r+rad);y++)for(let x=Math.max(0,c-rad-1);x<=Math.min(WC-1,c+rad+1);x++){if(hdist(c,r,x,y)>rad)continue;const t=S.world[y][x];if(!t.v){t.v=1;ch=true}}if(ch){W.mmDirty=true;W.fogDirty=true}}
function genWorld(){
  for(let attempt=0;attempt<30;attempt++){
    S.ox=0;S.oy=0;const w0=48,h0=32;
    S.world=Array.from({length:h0},(_,r)=>Array.from({length:w0},(_,c)=>genTile(c,r)));syncDims();
    // Startpunkt: Land nahe der Mitte
    let sc=null;for(let i=0;i<400&&!sc;i++){const c=R(18,30),r=R(12,20);const t=S.world[r][c];if(passable(t)&&t.t!=='sumpf')sc={c,r}}
    if(!sc){S.seed=R(1,1e9);continue}
    S.home=sc;S.party=null;S.world[sc.r][sc.c].t='ebene';landRecalc();
    if(LANDSET.size<w0*h0*.4){S.seed=R(1,1e9);continue}
    S.towns=[{id:0,name:genName(),c:sc.c,r:sc.r,faction:HOUSES[0].id}];S.pois=[];S.roads=[];
    const nt=populate(0,0,WC-1,h0-1,true);if(nt.length<4){S.seed=R(1,1e9);continue}
    connectTowns([S.towns[0],...nt]);
    S.towns.forEach((t,i)=>{if(i<4)t.faction=HOUSES[i%HOUSES.length].id});
    reveal(sc.c,sc.r,9);return;
  }
}
/* Verschieben aller Koordinaten, wenn links oder oben Land angefügt wird */
function shiftAll(dc,dr){
  const seen=new Set();
  const walk=o=>{if(!o||typeof o!=='object'||seen.has(o))return;seen.add(o);
    if(Array.isArray(o)){o.forEach(walk);return}
    if(typeof o.c==='number'&&typeof o.r==='number'){o.c+=dc;o.r+=dr}
    for(const k in o){if(k==='world'||k==='roster'||k==='log'||k==='landSet')continue;const v=o[k];if(v&&typeof v==='object')walk(v)}};
  walk(S);
  S.roads=S.roads.map(rd=>rd.map(k=>{const[c,r]=unkey(k);return key(c+dc,r+dr)}));
}
function expandWorld(side){
  let reg;
  if(side==='l'){S.ox-=CH;S.world.forEach((row,r)=>row.unshift(...Array.from({length:CH},(_,i)=>genTile(S.ox+i,S.oy+r))));syncDims();shiftAll(CH,0);reg=[0,0,CH-1,WR-1]}
  if(side==='r'){const c0=WC;S.world.forEach((row,r)=>row.push(...Array.from({length:CH},(_,i)=>genTile(S.ox+c0+i,S.oy+r))));syncDims();reg=[c0,0,WC-1,WR-1]}
  if(side==='t'){S.oy-=CH;const rows=Array.from({length:CH},(_,r)=>Array.from({length:WC},(_,c)=>genTile(S.ox+c,S.oy+r)));S.world.unshift(...rows);syncDims();shiftAll(0,CH);reg=[0,0,WC-1,CH-1]}
  if(side==='b'){const r0=WR;for(let r=0;r<CH;r++)S.world.push(Array.from({length:WC},(_,c)=>genTile(S.ox+c,S.oy+r0+r)));syncDims();reg=[0,r0,WC-1,WR-1]}
  landRecalc();const nt=populate(...reg);connectTowns(nt);
  const dx=side==='l'?1:0,dy=side==='t'?1:0;
  if(dx||dy){const m=new Map();for(const[k,v]of W.cc){const[a,b]=k.split(',').map(Number);m.set((a+dx)+','+(b+dy),v)}W.cc=m;
    const d2=new Set();for(const k of W.dirty){const[a,b]=k.split(',').map(Number);d2.add((a+dx)+','+(b+dy))}W.dirty=d2;
    if(W.cam)W.cam={x:W.cam.x+dx*CH*SQ3*W.HS,y:W.cam.y+dy*CH*1.5*W.HS};if(W.anim){W.anim=null}}
  // Abschnitte am Übergang neu malen (Straßen und Städte reichen hinüber)
  const ncx=Math.ceil(WC/CH),ncy=Math.ceil(WR/CH);for(let a=-1;a<=ncx;a++)for(let b=-1;b<=ncy;b++)W.dirty.add(a+','+b);
  for(const t of nt)markDirty(t.c,t.r);
  W.mmDirty=true;W.fogDirty=true;
  if(nt.length)chron('Kundschafter berichten von neuem Land jenseits der Karte.');
}
function checkExpand(){const m=9,p=S.party;let did=false;
  if(WC<220){if(p.c<m){expandWorld('l');did=true}if(S.party.c>WC-1-m){expandWorld('r');did=true}}
  if(WR<220){if(S.party.r<m){expandWorld('t');did=true}if(S.party.r>WR-1-m){expandWorld('b');did=true}}
  return did}

/* A*-Wegsuche mit Binärhaufen */
function wPath(from,to,costFn){
  const sk=key(from.c,from.r),tk=key(to.c,to.r);if(sk===tk)return[];const dist=new Map([[sk,0]]),prev=new Map();
  const hp=[];const push=n=>{hp.push(n);let i=hp.length-1;while(i){const p=(i-1)>>1;if(hp[p][0]<=hp[i][0])break;[hp[p],hp[i]]=[hp[i],hp[p]];i=p}};
  const pop=()=>{const top=hp[0],last=hp.pop();if(hp.length){hp[0]=last;let i=0;for(;;){const l=2*i+1,r=l+1;let m=i;if(l<hp.length&&hp[l][0]<hp[m][0])m=l;if(r<hp.length&&hp[r][0]<hp[m][0])m=r;if(m===i)break;[hp[m],hp[i]]=[hp[i],hp[m]];i=m}}return top};
  push([hdist(from.c,from.r,to.c,to.r)*1.9,0,from.c,from.r]);let n=0;
  while(hp.length&&n++<60000){const[,d,c,r]=pop();const k=key(c,r);if(d>dist.get(k))continue;if(k===tk)break;
    for(const[nc,nr]of wnb(c,r)){const t=S.world[nr][nc];if(!passable(t))continue;const nk=key(nc,nr);const nd=d+costFn(t);if(!dist.has(nk)||nd<dist.get(nk)){dist.set(nk,nd);prev.set(nk,k);push([nd+hdist(nc,nr,to.c,to.r)*1.9,nd,nc,nr])}}}
  if(!prev.has(tk))return null;const p=[];let cur=tk;while(cur!==sk){p.unshift(cur);cur=prev.get(cur)}return p;
}
const travelPath=(a,b)=>wPath(a,b,tHours);
function pathHours(p){return p.reduce((s,k)=>{const[c,r]=unkey(k);return s+tHours(S.world[r][c])},0)}
function fmtHours(h){const d=h/24;return d<1?'unter 1 Tag':(Math.round(d*2)/2).toString().replace('.',',')+(d<1.75?' Tag':' Tage')}
function travelLabel(a,b){const p=travelPath(a,b);return p?fmtHours(pathHours(p)):'?'}
function landNear(c,r,dmin,dmax,ok){
  for(let i=0;i<300;i++){const a=Math.random()*Math.PI*2,d=dmin+Math.random()*(dmax-dmin);const cc=Math.round(c+Math.cos(a)*d),rr2=Math.round(r+Math.sin(a)*d);
    if(cc<0||rr2<0||cc>=WC||rr2>=WR)continue;const dd=hdist(c,r,cc,rr2);if(dd<dmin||dd>dmax)continue;if(!LANDSET.has(key(cc,rr2)))continue;if(ok&&!ok(cc,rr2))continue;return{c:cc,r:rr2}}
  return null}
function pickTarget(town){return landNear(town.c,town.r,3,9,(c,r)=>!S.towns.some(t=>t.c===c&&t.r===r)&&!poiAt(c,r))}

/* Gegnerbanden */
const BANDS=[
  {name:'Räuberbande',foes:()=>[...rep('dieb',R(1,2)),...(Math.random()<.6?['wilderer']:[])],loot:[60,120]},
  {name:'Wolfsrudel',foes:()=>rep('wolf',R(2,3)),loot:[0,0]},
  {name:'Fahnenflüchtige',foes:()=>[...rep('deserteur',2)],loot:[120,200],late:true},
  {name:'Raubritter',foes:()=>['raubritter','deserteur'],loot:[220,360],tier:2},
  {name:'Schwarze Kompanie',foes:()=>['schwarzer','schwarzer','armbruster'],loot:[300,480],tier:3},
];
function spawnBand(force){
  const p=S.party||S.home;
  for(let i=0;i<30;i++){const spot=landNear(p.c,p.r,7,16,(c,r)=>!S.towns.some(t=>hdist(t.c,t.r,c,r)<3));if(!spot)continue;
    const tier=dangerAt(spot.c,spot.r);const opts=BANDS.filter(b=>(!b.late||S.day>=6)&&(b.tier||0)<=tier);
    const vk=volkAt(spot.c,spot.r),vb=!force&&vk!=='kern'&&Math.random()<.75?volkBand(vk,tier):null;const tpl=force||(vb?vb.tpl:pick(opts));const foes=force?force.foes.slice():tpl.foes();
    if(force&&S.crisis&&S.crisis.stage>1)foes.push(foes[0]);
    S.bands.push({id:S.nextId++,name:tpl.name,c:spot.c,r:spot.r,foes,tier,loot:Math.round(R(...tpl.loot)*(1+tier*.4)),cool:0,crisis:!!force,volk:vb?vb.volk:null});return}
}
function restDay(){const n=[];advanceHours(24,n);if(townHere())healInjuries(1);chron('Die Kompanie rastet einen Tag.');S.roster.forEach(m=>m.hp=Math.min(eff(m).hpMax,m.hp+8))}
function advanceHours(h,notes){
  S.hours+=h;while(S.hours>=24){S.hours-=24;backupDay();S.day++;payWages(1,notes);healInjuries(1);if(S.roster.some(m=>isJob(m,'feldscher')&&jobRank(m,'feldscher')>=3))healInjuries(1);eatDay(notes);ecoDay();S.roster.forEach(m=>m.hp=Math.min(eff(m).hpMax,m.hp+(S.hunger?5:15+lvlU('lazarett')*5+(S.fest?10:0))));
    S.bands=S.bands.filter(b=>b.crisis||b.war||hdist(b.c,b.r,S.party.c,S.party.r)<=30);
    if(S.day%4===0&&S.bands.length<6)spawnBand();
    crisisDay();tendDay();warDay();pqDay();goalCheck();storyDay();clashDay();travSpawn();
    S.towns.forEach(t=>{if(S.day-t.stamp>=5&&!(t.c===S.party.c&&t.r===S.party.r)&&hdist(t.c,t.r,S.party.c,S.party.r)<=25)refreshTown(t)})}
}
function moveBands(){
  for(const b of S.bands){
    if(b.inClash)continue;if(b.cool>0){b.cool--;continue}
    const d=hdist(b.c,b.r,S.party.c,S.party.r);let opts=wnb(b.c,b.r).filter(([c,r])=>passable(S.world[r][c])&&!S.towns.some(t=>t.c===c&&t.r===r));
    if(!opts.length)continue;
    if((d<=5||(b.war&&d<=12))&&S.roster.length&&Math.random()<(b.war?.8:.65)-lvlU('kundschafter')*.12||(b.war&&d>12&&S.roster.length&&Math.random()<.5)){opts.sort((a,z)=>hdist(a[0],a[1],S.party.c,S.party.r)-hdist(z[0],z[1],S.party.c,S.party.r));[b.c,b.r]=opts[0]}
    else if(Math.random()<.35)[b.c,b.r]=pick(opts);
  }
  moveTrav();
}
function bandContact(){if(townHere())return null;return S.bands.find(b=>b.cool===0&&hdist(b.c,b.r,S.party.c,S.party.r)<=1)}
function bandBattle(b){const t=S.world[S.party.r][S.party.c];startBattle({title:b.name,place:'',reward:b.loot,foes:b.foes,bandId:b.id,biome:t.t,tier:b.tier})}

/* Besuch von Orten */
function poiDialog(title,text,opts){return new Promise(res=>{
  showOverlay(`<span class="label">${esc(title.label)}</span><h2>${esc(title.name)}</h2><p>${text}</p><div class="dlg-col">${opts.map((o,i)=>`<button class="${i===0?'primary':''}" data-i="${i}" ${o.ok===false?'disabled':''}>${esc(o.t)}</button>`).join('')}</div>`);
  document.querySelectorAll('.dlg-col button').forEach(b=>b.onclick=()=>{closeOverlay();res(opts[+b.dataset.i])});
})}
function resultDialog(title,text,notes){return new Promise(res=>{showOverlay(`<h2>${esc(title)}</h2><p>${esc(text)}</p>${notes.length?`<ul>${notes.map(n=>`<li>${esc(n)}</li>`).join('')}</ul>`:''}<button class="primary" id="poi-ok">Weiter</button>`);$('poi-ok').onclick=()=>{closeOverlay();res()}})}
async function openPoi(p){
  if(p.type==='siedlung')return openSettlement(p);
  const tier=dangerAt(p.c,p.r),tn=tierName(tier),bio=wtile(p.c,p.r).t;const lab={label:POI[p.type].name+' · Gegend: '+tn,name:p.name};
  const fight=(title,foes,reward)=>({battle:{title,place:'',reward:Math.round(reward*(1+tier*.4)),foes,event:true,poi:p.id,tier:tier+(p.type==='lager'?1:0),biome:bio}});
  let o,notes=[];
  if(p.type==='dorf'){const price=Math.round(15+tier*5),hp=Math.round(90*(1+tier*.25));
    o=await poiDialog(lab,'Ein paar Höfe, ein Brunnen, misstrauische Blicke. Die Leute hier sehen Söldner nicht gern, nehmen aber ihr Geld.',[
      {t:`Rasten und essen (${price} Gold): alle +25 Leben`,ok:S.gold>=price,run:()=>{S.gold-=price;S.roster.forEach(m=>m.hp=Math.min(eff(m).hpMax,m.hp+25));advanceHours(8,notes);notes.push('Alle erholen sich.')}},
      {t:`Bauernburschen anwerben (${hp} Gold)`,ok:S.gold>=hp&&S.roster.length<MAX_ROSTER&&!p.hired,run:()=>{S.gold-=hp;p.hired=S.day;const m=makeMerc(pick(['bauer','tageloehner','holzfaeller']));m.deployed=S.roster.filter(x=>x.deployed).length<MAX_DEP;m.bio=[{d:S.day,t:'Verließ das Dorf '+p.name+' mit der Kompanie.'}];S.roster.push(m);notes.push(m.name+' schließt sich an.');chron(m.name+' schließt sich in '+p.name+' an.')}},
      {t:'Nach Neuigkeiten fragen (Umgebung aufdecken)',run:()=>{reveal(p.c,p.r,14);notes.push('Die Bauern beschreiben dir die Wege der Gegend.')}},
      {t:'Weiterziehen',run:()=>{}}]);
  }else if(p.type==='schrein'){
    const cool=p.cool&&p.cool>S.day;
    o=await poiDialog(lab,cool?'Die Kerzen sind heruntergebrannt. Erst in einigen Tagen lohnt ein neues Gebet.':'Ein moosbewachsener Stein mit verblassten Zeichen. Pilger haben Münzen und Bänder zurückgelassen.',[
      {t:'Beten: alle +30 Erfahrung, +10 Leben',ok:!cool,run:()=>{p.cool=S.day+10;const ups=[];S.roster.forEach(m=>{gainXp(m,30,ups);m.hp=Math.min(eff(m).hpMax,m.hp+10)});notes.push('Alle +30 Erfahrung.',...ups)}},
      {t:'Opfern (50 Gold): Glück für einen Söldner',ok:!cool&&S.gold>=50&&S.roster.length>0,run:()=>{S.gold-=50;p.cool=S.day+10;const m=pick(S.roster);addTend(m,'gluecklich',notes);addTend(m,'gluecklich',notes);bioAdd(m,'Brachte am Wegschrein ein Opfer dar.')}},
      {t:'Weiterziehen',run:()=>{}}]);
  }else if(p.type==='ruine'){
    o=await poiDialog(lab,'Eingestürzte Mauern, ein halb verschütteter Keller. Spuren im Staub verraten, dass hier jemand haust.',[
      {t:'Durchsuchen (Kampf, sichere Beute)',...fight('Alte Ruine',['deserteur','dieb','wilderer'],120)},{t:'Weiterziehen',run:()=>{}}]);
  }else if(p.type==='lager'){
    o=await poiDialog(lab,'Rauch, Zelte, Beutekisten. Ein Räuberlager, gut bewacht. Wer es zerschlägt, macht die Gegend sicherer.',[
      {t:'Angreifen (schwerer Kampf)',...fight('Räuberlager',['deserteur','deserteur','dieb','wilderer','dieb'],260)},{t:'Weiterziehen',run:()=>{}}]);
  }else if(p.type==='gruft'){
    o=await poiDialog(lab,'Kalte Luft dringt aus der Gruft. Drinnen regt sich etwas, das nicht mehr leben sollte. Wer die Gruft reinigt, findet die Grabbeigaben.',[
      {t:'Hinabsteigen (schwerer Kampf)',...fight('Gruft der Verfluchten',tier>=3?['grabfuerst','wiedergaenger','wiedergaenger','knochenschuetze']:['wiedergaenger','wiedergaenger','wiedergaenger','knochenschuetze'],tier>=3?500:300)},{t:'Weiterziehen',run:()=>{}}]);
  }else if(p.type==='hoehle'){
    o=await poiDialog(lab,'Knochen vor dem Eingang, ein strenger Geruch. Etwas Großes lebt hier, und es sammelt die Habe seiner Opfer.',[
      {t:'Ausräuchern (Kampf gegen Bestien)',...fight('Bestienhöhle',['wolf','wolf','wolf'],80)},{t:'Weiterziehen',run:()=>{}}]);
  }
  if(!o)return null;
  if(o.battle)return o.battle;
  if(o.run){o.run();save();if(notes.length)await resultDialog(p.name,'',notes)}
  return null;
}

/* Beute nach Stufe */
function lootItem(tier){
  const pool=[...Object.entries(WEAPONS).filter(([k,w])=>!w.natural&&!w.legendary&&(w.tier||0)>=Math.max(0,tier-2)&&(w.tier||0)<=tier).map(([k])=>({t:'w',k})),
    ...Object.entries(ARMORS).filter(([k,a])=>!a.natural&&!a.legendary&&a.price>0&&(a.tier||0)>=Math.max(0,tier-2)&&(a.tier||0)<=tier).map(([k])=>({t:'a',k})),
    ...Object.entries(TRINKETS).filter(([k,a])=>a.tier>=Math.max(0,tier-2)&&a.tier<=tier).map(([k])=>({t:'t',k}))];
  return pool.length?pick(pool):null}
const itemName=it=>itemDef(it).name+(it.q?' +'+it.q:'');

/* --- Ansicht und Steuerung --- */
let W={hover:null,path:null,moving:false,tap:null,HS:20,cc:new Map(),dirty:new Set(),cam:null,free:false,mmDirty:true};
function markDirty(c,r){const cx=Math.floor(c/CH),cy=Math.floor(r/CH);for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++)W.dirty.add((cx+dx)+','+(cy+dy))}
function showView(v){
  $('view-world').hidden=v!=='world';$('view-camp').hidden=v!=='camp';$('view-battle').hidden=v!=='battle';document.body.classList.toggle('in-battle',v==='battle');if(v!=='battle')window.scrollTo({top:0});
  {const el=$('view-'+v);el.classList.remove('view-in');void el.offsetWidth;el.classList.add('view-in')}
  if(v==='camp')campAnim=true;
  if(v==='world'){resizeWorld();W.cam=null;W.free=false;renderWorld()}
  if(v==='camp')renderCamp();
  renderPurse();
}
function wcenter(c,r){const w=SQ3*W.HS;return[PAD+w*(c+.5)+((r&1)?w/2:0),PAD+W.HS+r*W.HS*1.5]}
const worldPx=()=>[PAD*2+SQ3*W.HS*(WC+.5),PAD*2+W.HS*(2+1.5*(WR-1))];
function resizeWorld(){
  const wrap=$('wmap-wrap'),cvw=$('wmap');const avail=wrap.clientWidth-12;if(avail<=0)return;
  const nHS=avail<600?16:20;if(nHS!==W.HS){W.HS=nHS;W.cc.clear();W.cam=null}
  const w=avail,h=Math.round(clamp(avail*.66,340,Math.max(340,innerHeight-190)));const dpr=window.devicePixelRatio||1;
  cvw.style.width=w+'px';cvw.style.height=h+'px';cvw.width=Math.round(w*dpr);cvw.height=Math.round(h*dpr);cvw.getContext('2d').setTransform(dpr,0,0,dpr,0,0);
}
new ResizeObserver(()=>{if(!$('view-world').hidden)resizeWorld()}).observe($('wmap-wrap'));
function camTarget(){const Wd=wcv.clientWidth,Hd=wcv.clientHeight,[ww,wh]=worldPx();const[px,py]=wcenter(S.party.c,S.party.r);
  return{x:ww<=Wd?(ww-Wd)/2:clamp(px-Wd/2,0,ww-Wd),y:wh<=Hd?(wh-Hd)/2:clamp(py-Hd/2,0,wh-Hd)}}
function clampCam(c){const Wd=wcv.clientWidth,Hd=wcv.clientHeight,[ww,wh]=worldPx();return{x:ww<=Wd?(ww-Wd)/2:clamp(c.x,0,ww-Wd),y:wh<=Hd?(wh-Hd)/2:clamp(c.y,0,wh-Hd)}}
function whexAt(ev){
  const rc=wcv.getBoundingClientRect();const cam=W.cam||camTarget();const x=(ev.clientX-rc.left)+cam.x,y=(ev.clientY-rc.top)+cam.y;
  const HS=W.HS,w=SQ3*HS;const r0=Math.round((y-PAD-HS)/(1.5*HS));let best=null,bd=1e9;
  for(let r=r0-1;r<=r0+1;r++){if(r<0||r>=WR)continue;const c0=Math.round((x-PAD-((r&1)?w/2:0))/w-.5);for(let c=c0-1;c<=c0+1;c++){if(c<0||c>=WC)continue;const[cx,cy]=wcenter(c,r);const d=(cx-x)**2+(cy-y)**2;if(d<bd){bd=d;best=key(c,r)}}}
  return bd<HS*HS?best:null;
}
function setWHover(k){
  if(W.moving)return;
  if(k===W.hover)return;W.hover=k;W.path=null;
  if(k){const[c,r]=unkey(k);const t=wtile(c,r);if(passable(t)&&t.v&&!(c===S.party.c&&r===S.party.r))W.path=travelPath(S.party,{c,r})}
  renderWorld();
}
async function travel(k){
  if(W.moving&&performance.now()-(W.moveT||0)<15000)return;W.moveT=performance.now();
  try{return await travelInner(k)}catch(err){console.error('Reise-Fehler',err);W.moving=false;W.anim=null;W.path=null;try{save();renderWorld()}catch(e2){}}
}
/** Dauer eines Schritts auf der Karte in ms. Der Tempo-Knopf gilt dem Kampf, die Reise beschleunigt er höchstens
    auf das Doppelte. Über 8× spielt nur der Test-Bot. */
const reiseMs=ms=>SPEED>8?D(ms):Math.round(ms*(RM?.35:1)/Math.min(SPEED,2));
async function travelInner(k){
  W.moving=false;const[c,r]=unkey(k);if(!wtile(c,r).v)return;const path=travelPath(S.party,{c,r});if(!path||!path.length)return;
  W.moving=true;W.free=false;W.path=path;const notes=[];
  for(const step of path){
    const[nc,nr]=unkey(step);const t=wtile(nc,nr);
    W.anim={from:wcenter(S.party.c,S.party.r),to:wcenter(nc,nr),t0:performance.now(),dur:reiseMs(250)};
    S.party={c:nc,r:nr};W.path=W.path.slice(1);reveal(nc,nr,W_SIGHT+lvlU('kundschafter'));volkEnter(nc,nr);
    const dayBefore=S.day;advanceHours(tHours(t),notes);moveBands();renderWorld();
    await sleep(reiseMs(260));W.moveT=performance.now();
    if(S.day>dayBefore&&!townHere()&&sagaDue()){W.anim=null;const bt=await runSaga();if(bt){W.moving=false;checkExpand();save();startBattle(bt);return}renderWorld()}
    else if(S.day>dayBefore&&S.roster.length&&!townHere()&&Math.random()<.3){W.anim=null;const bt=await runEvent();if(bt){W.moving=false;checkExpand();save();startBattle(bt);return}renderWorld()}
    if(S.active&&S.active.cool){S.active.cool=0}
    else if(S.active&&S.active.target.c===nc&&S.active.target.r===nr){W.moving=false;W.anim=null;checkExpand();save();startBattle(S.active);return}
    {const cx=clashAt(nc,nr);if(cx&&S.roster.length){W.moving=false;W.anim=null;checkExpand();save();const bt=await openClash(cx);if(bt){startBattle(bt);return}renderWorld();return}}
    if(S.story&&S.story.target&&S.story.target.c===nc&&S.story.target.r===nr&&S.roster.length){W.moving=false;W.anim=null;checkExpand();save();startBattle(storyBattle());return}
    if(S.pq&&S.pq.target.c===nc&&S.pq.target.r===nr&&S.roster.length){W.moving=false;W.anim=null;checkExpand();save();startBattle(pqBattle());return}
    {const vq=vquestAt(nc,nr);if(vq&&S.roster.length){W.moving=false;W.anim=null;checkExpand();save();startBattle(vquestBattle(vq[0]));return}}
    if(S.news){W.anim=null;await showNews()}
    if(S.truceOffer){W.anim=null;await truceDialog()}
    if(S.crisis&&S.crisis.lair.c===nc&&S.crisis.lair.r===nr&&S.roster.length){W.moving=false;W.anim=null;checkExpand();save();lairBattle();return}
    {const tx=travContact();if(tx&&S.roster.length){W.moving=false;W.anim=null;checkExpand();save();const bt=await openTrav(tx);if(bt){startBattle(bt);return}renderWorld();return}}
    const b=bandContact();if(b&&S.roster.length){W.moving=false;W.anim=null;checkExpand();save();chron(b.name+' stellt die Kompanie.');bandBattle(b);return}
    if(!S.roster.length)break;
  }
  W.moving=false;W.anim=null;W.path=null;checkExpand();save();
  const T=townHere();if(T){if(S.day-T.stamp>=5)refreshTown(T);chron('Ankunft in '+T.name+'.');if(S.autoSell){const n=sellAll(T);if(n.c)chron(`Automatisch verkauft: ${n.c} Stücke für ${n.g} Gold.`)}if(S.gold>=0&&(S.gone||[]).length&&hasG(T,'taverne')&&(T.recruits||[]).length<6){const g=S.gone.shift();g.m.price=Math.round(g.m.wage*6);g.m.deployed=false;T.recruits.unshift(g.m);chron(`${g.m.name} sitzt in der Taverne von ${T.name} und wäre bereit zurückzukehren.`)}if(S.autoFood!==false){const k=buyFood(T,foodCap()-S.food);if(k)chron(`Proviant aufgefüllt: ${k} Portionen.`)}save();showView('camp');return}
  const P=poiHere();if(P&&!(P.used&&P.type!=='dorf'&&P.type!=='schrein')){const bt=await openPoi(P);if(bt){save();startBattle(bt);return}}
  renderWorld();
}
const wcv=$('wmap');
wcv.addEventListener('pointerdown',e=>{W.drag={x:e.clientX,y:e.clientY,cam:{...(W.cam||camTarget())},moved:false};});
wcv.addEventListener('pointermove',e=>{
  if(W.drag&&(e.buttons||e.pointerType!=='mouse')){const dx=e.clientX-W.drag.x,dy=e.clientY-W.drag.y;if(Math.abs(dx)+Math.abs(dy)>6)W.drag.moved=true;
    if(W.drag.moved){W.free=true;W.cam=clampCam({x:W.drag.cam.x-dx,y:W.drag.cam.y-dy});wcv.style.cursor='grabbing';return}}
  if(e.pointerType==='mouse')setWHover(whexAt(e))});
wcv.addEventListener('pointerleave',e=>{W.drag=null;wcv.style.cursor='';if(e.pointerType==='mouse'){W.hover=null;W.path=null;renderWorld()}});
wcv.addEventListener('pointerup',e=>{
  const moved=W.drag&&W.drag.moved;W.drag=null;wcv.style.cursor='';if(moved)return;
  if(W.moving&&performance.now()-(W.moveT||0)<15000)return;const k=whexAt(e);if(!k)return;const[c,r]=unkey(k);
  if(c===S.party.c&&r===S.party.r){if(townHere()){showView('camp');return}const P=poiHere();if(P)openPoi(P).then(bt=>{if(bt){save();startBattle(bt)}else renderWorld()});return}
  if(e.pointerType!=='mouse'&&W.tap!==k){W.tap=k;setWHover(k);return}
  W.tap=null;travel(k);
});
wcv.style.touchAction='none';
function renderWorld(){
  if($('view-world').hidden)return;renderPurse();
  if(S.story&&(S.story.dlg||!S.story.pro)&&!W.moving&&!W.stq&&!$('overlay-root').innerHTML){W.stq=1;setTimeout(()=>{W.stq=0;if(!$('overlay-root').innerHTML&&!$('view-world').hidden){if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>{if(!$('overlay-root').innerHTML&&!$('view-world').hidden)storyDialog()},{once:true});else storyDialog()}},120)}
  const T=townHere(),here=wtile(S.party.c,S.party.r),P=poiHere(),tier=dangerAt(S.party.c,S.party.r);
  let hov='';
  if(W.hover&&!W.moving){const[c,r]=unkey(W.hover),t=wtile(c,r);
    if(!t.v)hov=`<div class="card"><h3>Unerforscht</h3><p class="muted">Reise näher heran, um zu sehen, was dort liegt.</p></div>`;
    else{const town=S.towns.find(x=>x.c===c&&x.r===r),band=S.bands.find(b=>b.c===c&&b.r===r),pp=poiAt(c,r),ht=dangerAt(c,r);
    hov=`<div class="card"><div class="card-row"><h3>${town?esc(town.name):pp?esc(pp.name):WT[t.t].name}${t.road&&!town?' · Straße':''}</h3><span class="chip tier t${ht}">${tierName(ht)}</span></div>
      ${town?`<p class="muted">${esc(TSIZE[tsz(town)])} · ${(town.geb||[]).map(k=>GEB[k].name).join(', ')}</p>`:''}<p class="muted">Land: ${esc(volkName(volkAt(c,r)))}${pp&&pp.volk?' · '+esc(VOELKER[pp.volk].name):''}</p>${S.story&&S.story.target&&S.story.target.c===c&&S.story.target.r===r?`<p>Das Graue Banner: ${esc(storyCur().place)}</p>`:''}${S.pq&&S.pq.target.c===c&&S.pq.target.r===r?`<p>Persönliche Geschichte: ${esc(S.pq.title)}</p>`:''}${vquestAt(c,r)?`<p>Bewährungsprobe: ${esc(S.vq[vquestAt(c,r)[0]].title)}</p>`:''}${pp?`<p class="muted">${POI[pp.type].name}${pp.used&&pp.type!=='dorf'&&pp.type!=='schrein'?' · geplündert':''}</p>`:''}
      ${band?`<p>${esc(band.name)}: ${band.foes.length} Gegner</p>`:''}${band&&band.nem!=null&&typeof nemHover==='function'?nemHover(band):''}${pp&&pp.nemHold!=null&&typeof nemHoldHover==='function'?nemHoldHover(pp):''}
      ${S.active&&S.active.target.c===c&&S.active.target.r===r?`<p>Ziel: ${esc(S.active.title)}</p>`:''}
      <p class="muted">${!passable(t)?'Unpassierbar.':W.path?'Reisezeit: '+fmtHours(pathHours(W.path))+' · Sold '+Math.round(wagesPerDay()*pathHours(W.path)/24)+' Gold':''}</p></div>`}}
  const mini=S.roster.map(m=>`<div class="row"><span class="fig">${figureSVG(figOf(m))}</span><span style="min-width:0"><span style="display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(m.name)} <span class="muted">St. ${m.lvl}</span>${m.points?' <span class="job">↑</span>':''}${(m.injuries||[]).length?' <span style="color:#e07a62" title="verletzt">✚</span>':''}</span><span class="track"><span style="width:${clamp(m.hp/eff(m).hpMax*100,0,100)}%"></span></span></span><span class="num muted">${m.hp}/${eff(m).hpMax}</span></div>`).join('');
  $('wpanel').innerHTML=`
    <div class="unitcard"><div class="card-row"><h3>${T?esc(T.name):P?esc(P.name):WT[here.t].name}</h3><span class="chip tier t${tier}" title="Gefahrenstufe ${tier}: Gegner und Beute">${tierName(tier)}</span></div>
      <p class="muted" style="margin:.15rem 0 .4rem">${esc(volkName(volkAt(S.party.c,S.party.r)))}</p><div class="actions">${T?'<button class="primary" id="w-town">Stadt betreten</button>':''}${!T&&P?`<button class="primary" id="w-poi">${POI[P.type].name} besuchen</button>`:''}<button id="w-camp">Kompanie verwalten</button><button id="w-rest" ${S.roster.length&&!W.moving?'':'disabled'}>Einen Tag rasten</button>${W.free?'<button id="w-center">⌖ Zur Kompanie</button>':''}</div>
      <p class="hint">${matchMedia('(pointer:coarse)').matches?'Tippe ein Feld für die Route, tippe erneut zum Losreisen. Ziehen verschiebt die Karte.':'Klicke ein Feld, um dorthin zu reisen. Ziehen verschiebt die Karte. Die Welt wächst, je weiter du reist.'}</p></div>
    ${hov}
    <div class="card"><span class="label">Auftrag</span>${S.active?`<h3>${esc(S.active.title)}</h3><p class="muted">${esc(S.active.text)}</p><p class="num">${S.active.reward} Gold · Ziel ${travelLabel(S.party,S.active.target)} entfernt (rote Fahne)</p>`:'<p class="muted">Kein Auftrag. Das Anschlagbrett hängt in jeder Stadt.</p>'}</div>
    ${S.crisis?`<div class="card" style="box-shadow:0 0 0 1px #070809,0 0 0 2px #8a3626;background:#2a1714"><span class="label" style="color:#f0a08a">Krise${S.crisis.stage>1?' · verschärft':''}</span><h3>${esc(S.crisis.name)}</h3><p class="muted">${esc(S.crisis.text)}</p><p class="num">Ziel ${travelLabel(S.party,S.crisis.lair)} entfernt (schwarzer Turm)</p></div>`:''}
    <div class="card"><span class="label">Welt</span><p class="num">${S.towns.filter(t=>wtile(t.c,t.r).v).length} Städte · ${(S.pois||[]).filter(p=>wtile(p.c,p.r).v).length} Orte entdeckt</p><p class="hint">Je weiter weg vom Heimatort und je länger das Spiel läuft, desto gefährlicher die Gegend, desto besser Beute, Lohn und Waren.</p></div>
    <div class="card"><span class="label">Adelshäuser</span><div class="injs">${HOUSES.map(h=>repBadge(h.id)).join('')}</div></div>
    ${storyCard()}
    ${S.pq?`<div class="card" style="box-shadow:0 0 0 1px #070809,0 0 0 2px #8a3718"><span class="label" style="color:#e27e5a">Persönliche Geschichte</span><h3>${esc(S.pq.title)}</h3><p class="muted">${esc(S.pq.text)}</p><p class="num">Ziel ${travelLabel(S.party,S.pq.target)} entfernt (goldener Stern)</p></div>`:''}
    ${typeof nemWorldCard==='function'?nemWorldCard():''}
    <div class="card"><details><summary class="label" style="cursor:pointer">Legenden · ${Object.keys(S.goals||{}).length} von ${GOALS.length}</summary>${goalsHTML()}</details></div>
    <div class="card"><span class="label">Völker</span>${VKEYS.some(v=>S.vseen[v])?`<div class="injs">${VKEYS.filter(v=>S.vseen[v]).map(volkBadge).join('')}</div>`:'<p class="muted">Jenseits der Kernlande leben andere Völker. Reist hinaus, um sie zu finden.</p>'}${Object.entries(S.krieg).map(([v,k])=>`<p class="num" style="color:#f0a08a">Krieg mit den ${esc(VOELKER[v].name)}: ${k.siege} Siege. Stürmt ihre ${esc(VOELKER[v].settle)}, um ihn zu beenden.</p>`).join('')}${Object.entries(S.vq).filter(([v,q])=>q.stage<3).map(([v,q])=>`<p class="num">${esc(q.title)}: ${q.stage===1?'Ziel '+travelLabel(S.party,q.target)+' entfernt (Banner mit !)':'bestanden, zurück '+esc(VOELKER[v].zur)}</p>`).join('')}</div>
    <div class="card"><div class="card-row"><span class="label">Kompanie</span><span class="num muted">${S.roster.length} Leute · ${wagesPerDay()} Gold Sold/Tag</span></div><div class="mini">${mini}</div></div>
    <div class="log">${S.log.slice(0,8).map(l=>`<span>${esc(l)}</span>`).join('')}</div>`;
  const q=$;
  if(q('w-town'))q('w-town').onclick=()=>showView('camp');
  if(q('w-poi'))q('w-poi').onclick=()=>openPoi(P).then(bt=>{if(bt){save();startBattle(bt)}else renderWorld()});
  if(q('w-center'))q('w-center').onclick=()=>{W.free=false;renderWorld()};
  q('w-camp').onclick=()=>showView('camp');
  q('w-rest').onclick=async()=>{restDay();moveBands();const b=bandContact();save();if(S.news)await showNews();if(S.truceOffer)await truceDialog();if(b){bandBattle(b);return}renderWorld()};
}

/* Abschnitte der Karte werden einzeln gemalt und zwischengespeichert */
const WPAL={ebene:'#cfc196',wald:'#aeab7c',huegel:'#c9b386',sumpf:'#a8aa88',wasser:'#93a7a2',berg:'#bfb193'};
