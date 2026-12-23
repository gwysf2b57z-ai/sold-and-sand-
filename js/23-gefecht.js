'use strict';
/* Sold und Stahl – Gefecht (Teil 23, Reihenfolge zählt) */
/* ================= Gefecht ================= */
let B=null;
function genMap(biome){
  const t=[];for(let r=0;r<ROWS;r++){t.push([]);for(let c=0;c<COLS;c++)t[r].push({t:'gras',s:Math.random()})}
  const blob=(type,n,size)=>{for(let i=0;i<n;i++){let c=R(2,COLS-3),r=R(0,ROWS-1);for(let j=0;j<size;j++){t[r][c].t=type;const nb=pick(neighbors(c,r));if(nb[0]>=2&&nb[0]<=COLS-3){c=nb[0];r=nb[1]}}}};
  const bw=biome==='wald'?[4,5]:biome==='sumpf'?[2,3]:[2,3],bh=biome==='huegel'?[3,4]:[1,2],bf=biome==='huegel'||biome==='sumpf'?[2,3]:[1,2];
  blob('wald',R(...bw),R(3,5));blob('huegel',R(...bh),R(2,4));if(biome==='sumpf')blob('sumpf',R(4,5),R(3,4));blob('fels',R(...bf),2);
  for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++){const x=t[r][c];x.h=x.t==='huegel'?(Math.random()<.4?2:1):0}
  for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++){const x=t[r][c];if(x.h===0&&x.t!=='fels'&&x.t!=='sumpf'&&neighbors(c,r).some(([a,b])=>t[b][a].h===2)&&Math.random()<.6)x.h=1}
  return t;
}
const tileAt=(c,r)=>B.tiles[r]&&B.tiles[r][c];
const unitAt=(c,r)=>B.units.find(u=>!u.dead&&u.c===c&&u.r===r);
const alive=s=>B.units.filter(u=>!u.dead&&u.side===s);
const team=x=>x.side==='a'?'p':x.side;
const foesOf=u=>B.units.filter(x=>!x.dead&&team(x)!==team(u));
const inZOC=(u,c,r)=>foesOf(u).some(f=>hdist(f.c,f.r,c,r)===1);

function unitFromMerc(m){const e=eff(m);return applyRace({morale:baseMorale(m),ref:m,tal:new Set(m.talents),side:'p',name:m.name,short:crest(m.name),hp:m.hp,hpMax:e.hpMax,armor:e.armor,armorMax:e.armor,ms:e.ms,rs:e.rs,md:e.md,rd:e.rd,init:e.init,weapon:m.weapon,wq:m.wq||0,armorKey:m.armor,apMax:e.ap,ap:e.ap,job:m.job,lvl:m.lvl,guard:0,healed:false},raceOfBg(m.bg))}
let FOE_TIER=0;const FOE_UP={dieb:'deserteur',wilderer:'armbruster',deserteur:'schwarzer',soldat:'schwarzer',schwarzer:'raubritter'};
function unitFromFoe(k){const f=FOES[k],ak=pick(f.armors),a=ARMORS[ak];const vet=!f.boss&&Math.random()<Math.min(.75,.04+FOE_TIER*.11+Math.max(0,S.day-4)*.005);const s=FOE_TIER*4+Math.floor((S.day-1)/10)+(vet?8:0);const hp=R(...f.hp)+s+(vet?10:0);return applyRace({morale:f.fearless?100:(k==='hauptmann'?80:k==='wolf'?50:55)+(vet?10:0),side:'e',tal:new Set(),foe:k,armorKey:ak,vet,name:(vet?(k==='wolf'?'Alter ':'Erfahrener '):'')+f.name,short:f.name[0],hp,hpMax:hp,armor:a.val,armorMax:a.val,ms:R(...f.ms)+s,rs:R(...f.rs)+s,md:R(...f.md)+s/2,rd:R(...f.rd)+s/2,init:R(...f.init)+a.init,weapon:pick(f.weapons),apMax:f.ap||9,ap:f.ap||9,xp:Math.round(f.xp*(vet?1.5:1)),guard:0},f.race||'mensch')}

function startBattle(contract){
  let foes;
  if(contract.foes)foes=[...contract.foes];
  else{const tpl=CONTRACTS[contract.tpl];foes=tpl.foes();foes.push(...rep(tpl.extra,Math.min(2,Math.floor((contract.tier||0)/2))))}
  FOE_TIER=contract.tier!=null?contract.tier:dangerAt(S.party.c,S.party.r);
  if(contract.bandId&&FOE_TIER>=2)foes.push(foes[foes.length-1]);
  foes=foes.map(k=>FOE_UP[k]&&Math.random()<FOE_TIER*.1?FOE_UP[k]:k);
  foes=foes.slice(0,contract.crisisBoss?7:6);
  S.roster.forEach(ensureMerc);
  B={region:volkAt(S.party.c,S.party.r),biome:BIOMES[contract.biome]?contract.biome:'ebene',avail:Object.fromEntries(S.roster.map(m=>[m.id,availableCount(m)])),contract,tiles:genMap(contract.biome),units:[],order:[],idx:0,round:1,log:[],busy:false,preview:null,mode:'attack',reach:new Map(),floats:[],over:false,tapKey:null};
  const players=S.roster.filter(m=>m.deployed).slice(0,MAX_DEP).map(unitFromMerc);
  const place=(list,cols)=>{const slots=[];for(const c of cols)for(let r=0;r<ROWS;r++)slots.push([c,r]);slots.sort((a,b)=>Math.abs(a[1]-(ROWS>>1))-Math.abs(b[1]-(ROWS>>1))+(a[0]-b[0])*0.01);
    let i=0;for(const u of list){while(i<slots.length&&(tileAt(...slots[i]).t==='fels'||unitAt(...slots[i])))i++;[u.c,u.r]=slots[i++];B.units.push(u)}};
  for(const c of [0,1,COLS-2,COLS-1])for(let r=0;r<ROWS;r++){B.tiles[r][c].t=Math.random()<.15?'wald':'gras';B.tiles[r][c].h=0}
  place(players,[1,0]);place(foes.map(unitFromFoe),[COLS-2,COLS-1]);
  if(contract.foesF)place(contract.foesF.map(k=>{const u=unitFromFoe(k);u.side='f';return u}),[COLS-4,COLS-3]);
  if(contract.allies)place(contract.allies.map(k=>{const u=unitFromFoe(k);u.side='a';u.name='Verbündet: '+u.name;return u}),[COLS-4,COLS-3]);
  showView('battle');
  $('b-title').textContent=contract.title+(contract.place?' bei '+contract.place:'');$('b-crest').innerHTML=crestSVG(S.crest||CREST0);
  {const bi=BIOMES[B.biome];$('b-biome').innerHTML=`<span class="biome-ico">${bi.icon}</span><strong>${bi.name}</strong><span class="muted">${bi.hint}</span>`;
   const types=new Set();B.tiles.forEach(row=>row.forEach(t=>{types.add(t.t)}));if(B.tiles.some(row=>row.some(t=>t.h)))types.add('huegel');
   $('b-legend').innerHTML=[...types].map(k=>`<span class="chip legend-chip">${TILE_INFO[k]}</span>`).join('')}
  addLog('Die Kompanie trifft auf '+foes.length+' Feinde.','sys');
  B.units.filter(u=>u.side==='p').forEach(u=>{const rv=rivalsOf(u.ref);if(B.units.some(x=>x.ref&&rv.includes(x.ref.id)))u.morale-=8});
  resize();if(contract.noSetup){startRound();beginTurn(B.order[0])}else{B.setup={sel:null};const fo=S.formLast&&applyForm(S.formLast);if(fo&&S.formAuto){addLog('Gespeicherte Aufstellung übernommen.','sys');beginFight()}else{addLog(fo?'Letzte Aufstellung übernommen. Anpassen oder direkt kämpfen.':'Aufstellung: Stellt eure Leute auf, dann beginnt der Kampf.','sys');renderPanel()}}
  requestAnimationFrame(()=>{window.scrollTo({top:Math.max(0,$('view-battle').getBoundingClientRect().top+window.scrollY-6)});resize()});
}
let SETUP_COLS=3;
function readForm(){const f={};B.units.filter(u=>u.side==='p'&&u.ref).forEach(u=>f[u.ref.id]=[u.c,u.r]);return f}
function applyForm(f){if(!f)return 0;let n=0;for(const u of B.units.filter(u=>u.side==='p'&&u.ref)){const t=f[u.ref.id];if(!t)continue;const[c,r]=t;if(!inSetupZone(c,r))continue;const o=unitAt(c,r);if(o===u){n++;continue}if(o&&o.side!=='p')continue;if(o){o.c=u.c;o.r=u.r}u.c=c;u.r=r;n++}return n}
function formSlots(){S.forms=S.forms||[null,null,null];return S.forms}
const inSetupZone=(c,r)=>(B&&B.zone301?B.zone301.has(key(c,r)):c<SETUP_COLS)&&tileAt(c,r)&&tileAt(c,r).t!=='fels';
function setupClick(k){const s=B.setup;const[c,r]=unkey(k);const t=unitAt(c,r);
  if(t&&t.side==='p'){if(s.sel&&s.sel!==t){const a=s.sel;[a.c,t.c]=[t.c,a.c];[a.r,t.r]=[t.r,a.r];s.sel=null}else s.sel=s.sel===t?null:t}
  else if(!t&&s.sel&&inSetupZone(c,r)){s.sel.c=c;s.sel.r=r;s.sel=null}
  else if(!t)s.sel=null;
  renderPanel()}
function beginFight(){if(!B||!B.setup)return;S.formLast=readForm();B.setup=null;addLog('Der Kampf beginnt.','sys');startRound();beginTurn(B.order[0]);renderPanel()}
function setupPanel(){const s=B.setup,own=B.units.filter(u=>u.side==='p');
  $('b-round').textContent='Aufstellung';
  $('panel').innerHTML=`${s.sel?unitCard(s.sel,0):''}
    <div class="setup-box"><span class="label">Aufstellung</span>
    <p class="hint">${s.sel?`<b>${esc(s.sel.name)}</b> ausgewählt. ${matchMedia('(pointer:coarse)').matches?'Tippe':'Klicke'} ein freies helles Feld, um ihn dorthin zu stellen, oder einen Kameraden, um die Plätze zu tauschen.`:`${matchMedia('(pointer:coarse)').matches?'Tippe':'Klicke'} einen eigenen Söldner an, um ihn zu versetzen.`} Erlaubt sind die hellen Felder. Anhöhen und Wald in der Zone lassen sich nutzen.</p>
    <div class="setup-list">${own.map(u=>`<button data-su="${B.units.indexOf(u)}" class="${u===s.sel?'active':''}">${esc(u.name.split(' ')[0])} <small>${esc(JOBS[u.job]?JOBS[u.job].name:'')}</small></button>`).join('')}</div>
    <button id="b-fight" class="primary wide">Kampf beginnen</button>
    <span class="label" style="margin-top:.3rem">Gespeicherte Aufstellungen</span>
    <div class="setup-list">${formSlots().map((f,i)=>`<button data-fl="${i}" ${f?'':'disabled'}>Laden ${i+1}${f?` <small>${esc(f.n)}</small>`:''}</button><button data-fs="${i}">Speichern ${i+1}</button>`).join('')}</div>
    <label class="hint" style="display:flex;gap:.4rem;align-items:center"><input type="checkbox" id="b-fauto" ${S.formAuto?'checked':''}> Künftig ohne Aufstellung direkt kämpfen (letzte Aufstellung wird übernommen)</label>
    <p class="hint">Die letzte Aufstellung wird automatisch gemerkt. Leertaste beginnt ebenfalls den Kampf.</p></div>
    <div class="log">${B.log.slice(0,6).map(l=>`<span class="${l.cls}">${esc(l.t)}</span>`).join('')}</div>`;
  $('b-fight').onclick=beginFight;
  $('b-fauto').onchange=e=>{S.formAuto=e.target.checked;save()};
  $('panel').querySelectorAll('[data-fs]').forEach(b=>b.onclick=()=>{const i=+b.dataset.fs;formSlots()[i]={n:'Tag '+S.day,f:readForm()};save();addLog('Aufstellung '+(i+1)+' gespeichert.','sys');renderPanel()});
  $('panel').querySelectorAll('[data-fl]').forEach(b=>b.onclick=()=>{const sl=formSlots()[+b.dataset.fl];if(!sl)return;const n=applyForm(sl.f);s.sel=null;addLog('Aufstellung '+(+b.dataset.fl+1)+' geladen ('+n+' Leute versetzt).','sys');renderPanel()});
  $('panel').querySelectorAll('[data-su]').forEach(b=>b.onclick=()=>{const u=B.units[+b.dataset.su];s.sel=s.sel===u?null:u;renderPanel()})}
function startRound(){B.order=B.units.filter(u=>!u.dead).sort((a,b)=>b.init-a.init||Math.random()-.5);B.idx=0;B.order.forEach(u=>u.waited=false)}
function addLog(t,cls=''){B.log.unshift({t,cls});B.log=B.log.slice(0,40)}
const active=()=>B&&B.order[B.idx];
function beginTurn(u){
  if(B.over)return;
  if(!u||u.dead){advance();return}
  u.ap=u.apMax;u.guard=0;u.healed=false;u.meuchelt=false;u.moved=false;u.rageAp=0;B.preview=null;B.mode='attack';B.tapKey=null;
  if(statusTurnStart(u))return;
  moraleTurnStart(u);B.reach=reach(u);
  renderPanel();
  if(u.morale<25){if(u.side==='p')bsOf(u).fled=1;fleeTurn(u);return}
  if(u.side!=='p')runAI(u);
}
function advance(){
  if(checkEnd())return;
  B.idx++;
  if(B.idx>=B.order.length){B.round++;startRound();addLog('Runde '+B.round,'sys')}
  beginTurn(B.order[B.idx]);
}
function endTurn(){if(B.over)return;const u=active();if(u&&u.side==='p'&&!u.dead){if(alive('p').some(x=>x!==u&&udist(x,u)===1&&x.hp<x.hpMax*.7))jobBump(u,1,'aid');if(foesOf(u).some(f=>udist(f,u)===1)){bumpStyle(u,'front');bsOf(u).front++;habit(u,'front');if(foesOf(u).filter(f=>udist(f,u)===1).length>=2)habit(u,'outnum')}if(u.ap>=u.apMax&&!u.waited&&u.morale>=25)bsOf(u).idle++}advance()}
function waitTurn(){const u=active();if(!u||u.waited||u.ap<u.apMax||B.idx>=B.order.length-1)return;u.waited=true;habit(u,'wait');B.order.splice(B.idx,1);B.order.push(u);addLog(u.name+' wartet ab.','sys');beginTurn(B.order[B.idx])}

function reach(u){
  const res=new Map(),sk=key(u.c,u.r);res.set(sk,{cost:0,prev:null});if(u.rootedNow)return res;const light=isJob(u,'kundschafter')||has(u,'pirsch');
  const leave=inZOC(u,u.c,u.r)?2:0;const pq=[[0,u.c,u.r]];
  while(pq.length){
    pq.sort((a,b)=>a[0]-b[0]);const[cost,c,r]=pq.shift();const k=key(c,r);
    if(cost>res.get(k).cost)continue;
    if(k!==sk&&inZOC(u,c,r))continue;
    for(const[nc,nr]of neighbors(c,r)){
      const t=tileAt(nc,nr);if(t.t==='fels'||unitAt(nc,nr))continue;
      const n=cost+MOVE[t.t]-(light&&(t.t==='wald'||t.t==='huegel')?1:0)+(k===sk?leave:0)+Math.max(0,(t.h||0)-hgt(c,r));if(n>u.ap)continue;
      const nk=key(nc,nr),ex=res.get(nk);if(!ex||n<ex.cost){res.set(nk,{cost:n,prev:k});pq.push([n,nc,nr])}
    }
  }
  return res;
}
function pathTo(map,k){const p=[];let cur=k;while(cur&&map.get(cur).prev){p.unshift(cur);cur=map.get(cur).prev}return p}

function wRange(u){const w=WEAPONS[u.weapon];return w.range+(w.ranged&&has(u,'adlerauge')?1:0)+(w.ranged&&isJob(u,'schuetze')&&jobRank(u,'schuetze')>=2?1:0)}
/* Höhe: Unterschied Angreiferfeld zu Zielfeld, auf ±2 begrenzt */
const hDiff=(c,r,t)=>clamp(hgt(c,r)-hgt(t.c,t.r),-2,2);
const hRangeBonus=(u,c,r,t)=>WEAPONS[u.weapon].ranged?Math.max(0,hDiff(c,r,t)):0;
const hDmgMul=(a,t)=>1+.1*hDiff(a.c,a.r,t);
function apCost(u,abil){const w=WEAPONS[u.weapon];let c=abil?abil.ap:w.ap;if(w.ranged&&has(u,'schnell'))c--;if(!w.ranged&&w.range>1&&has(u,'pikenier'))c--;if(!w.ranged&&!abil&&B&&has(u,'ausfall')&&duelOf(u))c--;if(!abil&&B&&B.units&&tApc(u))c--;return abil&&abil.ap===0?0:Math.max(1,c)}
const bedraengt=(u,c,r)=>foesOf(u).some(f=>hdist(f.c,f.r,c,r)===1);
function canHit(u,c,r,t,abil){
  const w=WEAPONS[u.weapon],d=hdist(c,r,t.c,t.r);
  if(abil&&abil.ranged&&!w.ranged)return false;
  if(abil&&abil.melee&&w.ranged)return false;
  if(w.ranged&&!has(u,'kalt')&&bedraengt(u,c,r))return false;
  return d>=1&&d<=wRange(u)+hRangeBonus(u,c,r,t);
}
function hitChance(a,t,abil){
  const w=WEAPONS[a.weapon],tw=WEAPONS[t.weapon],mods=[];let v;
  const ta=tileAt(a.c,a.r).t,tt=tileAt(t.c,t.r).t;
  if(w.ranged){
    v=a.rs;mods.push(['Fernkampf',a.rs]);
    const def=t.rd+(tw.rdef||0)+t.guard;mods.push(['Fernabwehr Ziel',-def]);v-=def;
    const d=udist(a,t);if(d>2){const pen=(d-2)*(has(a,'ruhig')?3:5);mods.push(['Entfernung',-pen]);v-=pen}
    if(foesOf(a).some(f=>udist(f,a)===1)){const pen=15;mods.push(['Bedrängt',-pen]);v-=pen}
    if(tt==='wald'&&!(typeof SD==='object'&&SD.an)){mods.push(['Ziel im Wald',-10]);v-=10}
  }else{
    v=a.ms;mods.push(['Nahkampf',a.ms]);
    const def=t.md+(tw.mdef||0)+t.guard;mods.push(['Nahkampfabwehr Ziel',-def]);v-=def;
    const flPer=pr(a,'rudel')?5:0;const fl=(isJob(t,'schildtraeger')||has(t,'unerschuetterlich'))?0:B.units.filter(x=>!x.dead&&x!==a&&team(x)===team(a)&&udist(x,t)===1).length;if(isJob(t,'schildtraeger')&&B.units.some(x=>!x.dead&&x!==a&&team(x)===team(a)&&udist(x,t)===1))mods.push(['Standfest (keine Flanke)',0]);if(fl){const per=(has(a,'gemeinsam')?10:5)+flPer;mods.push(['Flanke',fl*per]);v+=fl*per}
    if(udist(a,t)===2&&has(a,'langerarm')){mods.push(['Langer Arm',10]);v+=10}
  }
  if(w.hit){mods.push([w.name,w.hit]);v+=w.hit}
  if(tt==='sumpf'){if(pr(t,'moor')){mods.push(['Ziel Moorläufer',-5]);v-=5}else{mods.push(['Ziel im Morast',5]);v+=5}}if(ta==='sumpf'&&!pr(a,'moor')){mods.push(['Steht im Morast',-5]);v-=5}
  if(tt==='wald'&&pr(t,'wald')){mods.push(['Ziel ist Waldgänger',-10]);v-=10}
  if(pr(t,'front')&&foesOf(t).filter(f=>udist(f,t)===1).length>=2){mods.push(['Ziel ist Frontschwein',-5]);v-=5}
  if(B&&B.round===1&&pr(a,'erst')){mods.push(['Erstschlag',10]);v+=10}
  if(w.ranged&&!a.moved&&pr(a,'ruhe')){mods.push(['Ruhepuls',5]);v+=5}
  {const sa=mstate(a)[1],st=mstate(t)[1];if(sa==='Standhaft'){mods.push(['Standhaft',5]);v+=5}if(sa==='Wankend'){mods.push(['Wankend',-10]);v-=10}if(sa==='Flüchtend'){mods.push(['In Panik',-20]);v-=20}
   if(st==='Wankend'){mods.push(['Ziel wankt',5]);v+=5}if(st==='Flüchtend'){mods.push(['Ziel in Panik',10]);v+=10}
   if(a.ref){const fr=friendsOf(a.ref);if(B.units.some(x=>!x.dead&&x.ref&&fr.includes(x.ref.id)&&udist(x,a)===1)){mods.push(['Freund an der Seite',5]);v+=5}}}
  for(const[n,b]of talHit(a,t,w)){mods.push([n,b]);v+=b}
  if(abil&&abil.hit){mods.push([abil.name,abil.hit]);v+=abil.hit}
  {const rk=jobRank(a,isJob(a,'haudegen')?'haudegen':'schuetze'),adj=foesOf(a).filter(f=>udist(f,a)===1).length;
   if(isJob(a,'haudegen')&&!w.ranged&&adj>=2){const b=rk>=3?10:5;mods.push(['Kampfeslust',b]);v+=b}
   if(isJob(a,'schuetze')&&w.ranged&&!a.moved){const b=[5,8,8,12][rk];mods.push(['Anlegen',b]);v+=b}
   if(w.ranged){const cov=B.units.filter(x=>!x.dead&&x!==t&&team(x)===team(t)&&udist(x,t)===1&&isJob(x,'schildtraeger')&&jobRank(x,'schildtraeger')>=1);if(cov.length){const b=Math.max(...cov.map(x=>jobRank(x,'schildtraeger')))*5;mods.push(['Deckung durch Schildträger',-b]);v-=b}}
   if(a.fleeAtk&&isJob(t,'schildtraeger')&&jobRank(t,'schildtraeger')>=3){mods.push(['Schildträger deckt sich',-15]);v-=15}}
  if(a.rallyNow){mods.push(['Angefeuert',a.rallyNow]);v+=a.rallyNow}
  if(a.shakeNow){mods.push(['Abgelenkt',-a.shakeNow]);v-=a.shakeNow}if(t.exposed){mods.push(['Ziel am Boden',t.exposed]);v+=t.exposed}
  if(!w.ranged&&w.range>1&&isJob(a,'speerknecht')){mods.push(['Abstand (Speerknecht)',10]);v+=10}
  if(!w.ranged&&isJob(t,'fechter')&&foesOf(t).filter(f=>udist(f,t)===1).length===1){mods.push(['Zweikampf (Fechter)',-10]);v-=10}
  if(B&&t.markUntil>=B.round){mods.push(['Ziel markiert',t.markV||15]);v+=t.markV||15}
  if(t.frenzy){mods.push(['Ziel in Raserei',10]);v+=10}
  {const dh=hgt(a.c,a.r)-hgt(t.c,t.r);if(dh>0){mods.push(['Höhenvorteil',10*Math.min(2,dh)]);v+=10*Math.min(2,dh);if(pr(a,'hang')){mods.push(['Hangkämpfer',5]);v+=5}}if(dh<0){mods.push(['Gegen den Hang',-10*Math.min(2,-dh)]);v-=10*Math.min(2,-dh)}}
  return{chance:clamp(Math.round(v),5,95),mods};
}
function applyDamage(t,D,w){
  if(t.side==='e'&&LEG_ATK&&LEG_ATK.side==='p')D=schadenDaempfen341(D,w);
  let arm=0,hp=0;const need=D*w.armor;const bw=(has(t,'bollwerk')?.8:1)*(isJob(t,'raufer')?.9:1)*(has(t,'abgehaertet')?.9:1);
  if(t.armor<=0){hp=D}
  else if(t.armor>=need){arm=need;hp=D*w.pen}
  else{const f=t.armor/need;arm=t.armor;hp=D*w.pen*f+D*(1-f)}
  arm=Math.round(arm);hp=Math.max(1,Math.round(hp*bw));
  if(t.hp-hp<=0&&t.hp>1&&!t.unb&&has(t,'unbeugsam')){hp=t.hp-1;t.unb=1;setTimeout(()=>B&&float(t,'Unbeugsam!','#ffd27a',.9,1),300)}
  t.armor=Math.max(0,t.armor-arm);t.hp-=hp;return{arm,hp};
}
function float(u,text,color,size,pop){const[x,y]=center(u.c,u.r);B.floats.push({x,y:y-HS*.4,text,color,t0:performance.now(),size:size||1,pop:pop||0})}
/* Wucht eines Treffers: 0 = Kratzer, 1 = sehr hart, bis 1,4 */
function hitSev(t,hp,arm){let s=(hp+arm*.25)/Math.max(34,t.hpMax*.6);if(t.hp<=0)s=Math.max(s,.6);return clamp(s,0,1.4)}
const sevTier=s=>s<.25?0:s<.55?1:s<.9?2:3;

async function doAttack(a,t,abil){
  const w0=WEAPONS[a.weapon];const w={...w0};
  a.ap-=apCost(a,abil);
  const{chance}=hitChance(a,t,abil);const roll=R(1,100);a.gw=0;a.zorn=0;
  const dd=udist(a,t),flanked=B.units.some(x=>!x.dead&&x!==a&&team(x)===team(a)&&udist(x,t)===1);
  let mult=abil&&abil.mult||1;const ta0=tileAt(a.c,a.r).t;
  if(!w.ranged&&dd===2&&has(a,'schulter'))mult*=1.2;
  if(w.ranged&&dd>=5&&has(a,'sniper'))mult*=1.25;
  if(!w.ranged&&flanked&&has(a,'luecke'))mult*=1.15;
  if(t.hp<t.hpMax/2&&has(a,'henker'))mult*=1.25;
  mult*=talDmg(a,t,w);
  mult*=hDmgMul(a,t);
  {const rk=jobRank(a,'haudegen'),rs=jobRank(a,'schuetze');if(isJob(a,'haudegen')&&rk&&t.hp<t.hpMax/2)mult*=1+.1*rk;if(isJob(a,'schuetze')&&w.ranged&&rs)mult*=[1,1.05,1.1,1.15][rs]}
  if(pr(a,'zaeh')&&a.hp<a.hpMax*.35)mult*=1.15;if(pr(a,'bestie')&&isBeast(t))mult*=1.15;if(pr(a,'menschen')&&t.foe&&!isBeast(t))mult*=1.1;if(pr(a,'knochen'))w.armor*=1.15;
  if(a.side==='p'&&!w.ranged&&foesOf(a).filter(f=>udist(f,a)===1).length===1)jobBump(a,1,'duel');
  if(a.side==='p'){habit(a,w.ranged?'ranged':'melee');if(hDiff(a.c,a.r,t)>0)habit(a,'above');else if(hDiff(a.c,a.r,t)<0)habit(a,'below');if(ta0==='wald')habit(a,'forest');if(ta0==='sumpf')habit(a,'swamp');if(!w.ranged&&flanked)habit(a,'flank');if(a.hp<a.hpMax*.35)habit(a,'lowhp');if(B.round===1)habit(a,'first');if(w.ranged&&!a.moved)habit(a,'still')}
  if(a.frenzy&&!w.ranged)mult*=1.25;if(B.round<=t.markUntil)mult*=1.1;
  if(abil&&abil.exec&&t.hp<t.hpMax*abil.exec)mult*=2;if(abil&&abil.flankX&&flanked)mult*=abil.flankX;if(abil&&abil.pierce)w.pen+=abil.pierce;if(abil&&abil.armorX)w.armor*=abil.armorX;if(abil&&abil.unaware&&B.order.indexOf(t)>B.idx)mult*=abil.unaware;
  if(a.ref)mult*=traitMul(a.ref,'dmg')*(1+tfx(a.ref,'dmg'));
  if(has(a,'wucht'))w.armor*=1.15;if(has(a,'sprenger'))w.pen+=.1;if(!w.ranged&&dd===2&&has(a,'hebel'))w.armor*=1.2;if(w.ranged&&has(a,'durchschlag'))w.pen+=.15;tWeap(a,t,w);
  if(a.side==='p'){if(w.ranged){if(dd>=5)bumpStyle(a,'far');if(dd<=3)bumpStyle(a,'near')}else{if(dd===2)bumpStyle(a,'reach');if(flanked)bumpStyle(a,'flank')}}
  const[ax,ay]=center(a.c,a.r),[tx,ty]=center(t.c,t.r);
  // v89: Die Figur holt sichtbar aus (js/71); wut = ms bis Treffer oder Abschuss, 0 = alte Darstellung
  const wut=typeof rigAttack==='function'?rigAttack(a,t,w):0;if(wut)await sleep(wut);
  if(w.ranged){B.proj={from:[ax,ay-HS*.7],to:[tx,ty-HS*.5],t0:performance.now(),dur:D(320),kind:projKind(w,a)};await sleep(D(320))}
  else if(!wut){a.lunge={dx:(tx-ax)*.3,dy:(ty-ay)*.3,t0:performance.now(),dur:D(FXLOW?260:320)};await sleep(D(FXLOW?140:200));fxSlash(t,a)}
  const label=abil?abil.name:'';
  if(a.side==='p'){const b=bsOf(a);b.att++;if(roll<=chance){if(chance<=35)b.lucky++;if(w.ranged){b.rHit++;if(dd>=4)b.farHit++}}else{if(chance>=75)b.badMiss++;if(w.ranged)b.rMiss++}}
  if(t.side==='p'&&roll>chance&&chance>=60)bsOf(t).dodge++;
  if(t.side==='p'&&roll>chance){if(!w.ranged)jobBump(t,1,'block');if(!w.ranged&&has(t,'gegenwehr'))t.gw=10;habit(t,w.ranged?'dodgeR':'dodgeM');if(tileAt(t.c,t.r).t==='wald')habit(t,'forest')}
  if(a.side==='p'&&roll<=chance&&w.ranged){jobBump(a,1,'rhit');if(dd>=5)jobBump(a,1,'far')}
  if(roll<=chance){
    const dmg=Math.round(R(w.min,w.max)*mult*(1+.1*(a.wq||0)));const r=applyDamage(t,dmg,w);talAfterHit(a,t,r);if(t.side==='p')bsOf(t).dmg+=r.hp;if(a.side==='p'){jobBump(a,r.hp,'dmg');habit(a,'breaker',r.arm)}if(t.side==='p'){habit(t,'taken',r.hp);jobBump(t,r.hp,'taken')}if(a.side==='p'&&!w.ranged&&dd===2)jobBump(a,1,'reach');if(r.arm>=15)bumpStyle(a,'breaker');t.flash=performance.now();const sev=hitSev(t,r.hp,r.arm),tier=sevTier(sev);fxHit(t,r.hp,r.arm,sev);fxImpact(a,t,w,tier);
    if(r.arm)float(t,'−'+r.arm+' R','#9cc3d8',.75+Math.min(.5,r.arm/60));setTimeout(()=>B&&float(t,'−'+r.hp,['#e8b4a4','#ff8a6e','#ff5a3c','#ff3b1f'][tier],[.7,1,1.35,1.75][tier],tier>=2?1:0),D(180));
    if(tier>=2)setTimeout(()=>B&&float(t,tier===3?'Vernichtend!':'Wuchtig!',tier===3?'#ffd27a':'#e3b866',tier===3?1.05:.85,1),D(60));
    if(tier>=2)await sleep(D(tier===3?110:60));
    addLog(`${a.name} trifft ${t.name}${label?' ('+label+')':''} [${chance} %]: ${r.arm} Rüstung, ${r.hp} Leben.`,'hit');
    if(t.hp>0&&t.side==='p'&&r.hp>=Math.max(12,t.hpMax*.2)&&Math.random()<.3){const inj=addInjury(t.ref,'light');if(inj){applyMalToUnit(t,inj.mal);setTimeout(()=>B&&float(t,inj.name,'#f0a08a'),D(400));addLog(`${t.name} erleidet: ${inj.name} (${fmtMal(inj.mal)}).`,'hit');(B.injLog=B.injLog||[]).push(`${t.name}: ${inj.name}`)}}
    if(t.hp<=0&&t.side==='p'){const over=-t.hp,die=clamp(Math.round(25+over*1.2+traitSum(t.ref,'death')),10,85);
      if(R(1,100)>die){t.downed=true;bsOf(t).downed=1;const inj=addInjury(t.ref,Math.random()<.4?'perm':'heavy')||addInjury(t.ref,'heavy');t.injury=inj;(B.injLog=B.injLog||[]).push(`${t.name} niedergestreckt: ${inj?inj.name+(inj.perm?' (dauerhaft)':''):'überlebt'}`);addLog(`${t.name} geht schwer verletzt zu Boden (Todesrisiko war ${die} %)${inj?': '+inj.name:''}.`,'kill');float(t,'niedergestreckt','#f0a08a')}}
    if(t.hp>0&&r.hp>=t.hpMax*.2)changeMorale(t,-8,'schwer getroffen');
    if(t.hp<=0){t.dead=true;t.hp=0;t.deathT=performance.now();onFall(t,a);if(a&&has(a,'blutrausch'))a.blood=Math.min(3,(a.blood||0)+1);tKill(a,t);if(a&&a.side==='p'&&t.foe){S.kills=S.kills||{};S.kills[t.foe]=(S.kills[t.foe]||0)+1}if(a&&a.side==='p'&&t.foe&&FOES[t.foe]&&FOES[t.foe].boss){bsOf(a).boss=t.name;a.ref.bossKills=(a.ref.bossKills||0)+1}if(!t.downed)addLog(`${t.name} fällt.`,'kill');if(a.side==='p'){a.ref.kills++;bsOf(a).kills++;jobBump(a,1,'akill');habit(a,isBeast(t)?'beast':'human');if(abil&&abil.killMorale)alive(a.side).forEach(x=>changeMorale(x,abil.killMorale));if(abil&&abil.killAp){a.ap=Math.min(a.apMax,a.ap+abil.killAp);float(a,'+'+abil.killAp+' AP','#e3b866')}if(!w.ranged)jobBump(a,1,'kills');if(!w.ranged&&isJob(a,'haudegen')){const rk=jobRank(a,'haudegen');if(rk>=2&&!a.rageAp){a.rageAp=1;const g=rk>=3?3:2;a.ap=Math.min(a.apMax,a.ap+g);float(a,'+'+g+' AP','#e3b866')}}if(t.foe&&FOES[t.foe].boss)bsOf(a).boss=t.name;gainXp(a.ref,t.xp||15,B.ups||(B.ups=[]))}if(has(a,'meuchler')&&!a.meuchelt){a.meuchelt=true;a.ap=Math.min(a.apMax,a.ap+3);float(a,'+3 AP','#e3b866');addLog(a.name+' (Meuchler) gewinnt 3 AP zurück.','sys')}}
    if(abil&&!t.dead&&t.hp>0)abilOnHit(a,t,abil);
  }else{fxMiss(a,t,w);float(t,'verfehlt','#c9c3b4');addLog(`${a.name} verfehlt ${t.name}${label?' ('+label+')':''} [${chance} %].`,'miss');
    if(t.ripost&&!w.ranged&&!(abil&&abil.isRip)&&udist(a,t)===1&&!t.dead&&!WEAPONS[t.weapon].ranged){await sleep(D(260));if(B&&!a.dead){const ap=t.ap;float(t,'Konter!','#e3b866',1,1);const rk=(t.ref&&t.ref.jrank)||{};const pw=Math.max(rk.fechter||0,rk.parierer||0,rk.klingenmeister||0)>=2?1.1:1;await doAttack(t,a,{name:'Konter',ap:0,mult:.8*pw,isRip:true});t.ap=ap;jobBump(t,1,'riposte')}}}
  await sleep(D(520));
}
async function moveAlong(u,path,cost){
  const schritt=typeof RIG_CFG==='object'&&!FXLOW?RIG_CFG.schritt:120;
  B.busy=true;u.ap-=cost;u.moved=true;habit(u,'moveAp',cost);jobBump(u,cost,'moveAp');let prev=[u.c,u.r];
  for(const k of path){const[c,r]=unkey(k);u.anim={from:center(...prev),to:center(c,r),t0:performance.now(),dur:D(schritt)};u.c=c;u.r=r;prev=[c,r];await sleep(D(schritt+5));
    const sp=B&&B.units.find(x=>!x.dead&&x.spear&&team(x)!==team(u)&&udist(x,u)===1&&!WEAPONS[x.weapon].ranged);
    if(sp){sp.spear=false;u.anim=null;float(sp,'Speerwall!','#e3b866',1,1);addLog(`${sp.name} fängt ${u.name} mit dem Speerwall ab.`,'hit');const ap=sp.ap,ab=abFor(sp,'spearwall');await doAttack(sp,u,{name:'Speerwall',ap:0,mult:1.2*(ab.pow||1)});sp.ap=ap;jobBump(sp,1,'spear');if(!B||u.dead)break}}
  u.anim=null;
}
function checkEnd(){
  if(B.over)return true;
  if(!B.units.some(x=>!x.dead&&team(x)!=='p')){finishBattle('win');return true}
  if(!alive('p').length){finishBattle('loss');return true}
  return false;
}

/* --- Eingaben des Spielers --- */
async function playerAct(k){
  const u=active();if(!u||u.side!=='p'||B.busy||B.over)return;
  const[c,r]=unkey(k);const t=unitAt(c,r);
  const ab=B.mode!=='attack'?abFor(u,B.mode):null;
  if(ab&&ab.target==='ally'){if(!t||!(await useOnAlly(u,t,B.mode)))return;return afterPlayerAction(u)}
  if(ab&&t&&team(t)!=='p'){if(!(await useOnEnemy(u,t,B.mode)))return;return afterPlayerAction(u)}
  if(t&&team(t)!=='p'){
    const cost=apCost(u,ab);
    if(!canHit(u,u.c,u.r,t,ab)||u.ap<cost)return;
    B.busy=true;B.preview=null;renderPanel();await doAttack(u,t,ab);B.mode='attack';return afterPlayerAction(u);
  }
  const info=B.reach.get(k);if(!info||!info.prev)return;
  B.preview=null;await moveAlong(u,pathTo(B.reach,k),info.cost);return afterPlayerAction(u);
}
function afterPlayerAction(u){
  B.busy=false;if(checkEnd())return;
  B.reach=reach(u);B.preview=null;B.tapKey=null;renderPanel();
}

function setPreview(k){
  const u=active();if(!u||u.side!=='p'||B.busy){B.preview=null;return}
  if(!k){B.preview=null;renderPanel();return}
  const[c,r]=unkey(k);const t=unitAt(c,r);
  let p=null;
  const mab=B.mode!=='attack'?abFor(u,B.mode):null;
  if(mab&&mab.target==='ally'){if(t&&t.side==='p'&&udist(u,t)<=(mab.range||1))p={type:'heal',t}}
  else if(mab&&mab.nohit&&t&&team(t)!=='p'){p={type:'fx',t,ok:hdist(u.c,u.r,t.c,t.r)<=mab.range}}
  else if(t&&team(t)!=='p'){const ab=mab;p={type:'attack',t,ok:canHit(u,u.c,u.r,t,ab)&&u.ap>=apCost(u,ab),hc:hitChance(u,t,ab),ab}}
  else{const info=B.reach.get(k);if(info&&info.prev)p={type:'move',k,cost:info.cost,path:pathTo(B.reach,k),zoc:inZOC(u,c,r)}}
  const changed=JSON.stringify(B.preview&&[B.preview.type,B.preview.k,B.preview.t&&B.preview.t.c,B.preview.t&&B.preview.t.r])!==JSON.stringify(p&&[p.type,p.k,p.t&&p.t.c,p.t&&p.t.r]);
  B.preview=p;if(changed)renderPanel();
}
function hexAt(ev){
  const cv=$('map'),rc=cv.getBoundingClientRect();const x=(ev.clientX-rc.left)*(cv.clientWidth/rc.width),y=(ev.clientY-rc.top)*(cv.clientHeight/rc.height);
  let best=null,bd=1e9;for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++){const[cx,cy]=center(c,r);const d=(cx-x)**2+(cy-y)**2;if(d<bd){bd=d;best=key(c,r)}}
  return bd<HS*HS?best:null;
}
const cv=$('map');
cv.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'&&B&&!B.over)setPreview(hexAt(e))});
cv.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse'&&B&&!B.over){B.preview=null;renderPanel()}});
cv.addEventListener('click',e=>{});
cv.addEventListener('pointerup',e=>{
  if(!B||B.over||B.busy)return;const k=hexAt(e);if(!k)return;if(B.setup){setupClick(k);return}const u=active();if(!u||u.side!=='p')return;
  if(e.pointerType!=='mouse'&&B.tapKey!==k){B.tapKey=k;setPreview(k);return}
  B.tapKey=null;playerAct(k);
});
document.addEventListener('keydown',e=>{
  if(!B||B.over||$('view-battle').hidden||$('overlay-root').innerHTML)return;
  if(e.key===' '){e.preventDefault();if(document.activeElement&&document.activeElement.blur)document.activeElement.blur()}
  if(B.setup){if(e.key===' '||e.key==='Enter')beginFight();return}
  const u=active();if(!u||u.side!=='p'||B.busy)return;
  if(e.key===' '||(e.key==='Enter'&&!(document.activeElement&&document.activeElement.tagName==='BUTTON'))){e.preventDefault();endTurn()}
  if(e.key==='w'||e.key==='W')waitTurn();
  if(e.key==='Escape'){B.mode='attack';renderPanel()}
});

/* --- Gegner-KI --- */
function distField(targets){
  const f=new Map(),pq=[];for(const t of targets){f.set(key(t.c,t.r),0);pq.push([0,t.c,t.r])}
  while(pq.length){pq.sort((a,b)=>a[0]-b[0]);const[d,c,r]=pq.shift();if(d>f.get(key(c,r)))continue;
    for(const[nc,nr]of neighbors(c,r)){const t=tileAt(nc,nr);if(t.t==='fels')continue;const n=d+MOVE[t.t];const k=key(nc,nr);if(!f.has(k)||n<f.get(k)){f.set(k,n);pq.push([n,nc,nr])}}}
  return f;
}
function targetValue(u,t){const w=WEAPONS[u.weapon];const ch=hitChance(u,t).chance/100;const avg=(w.min+w.max)/2;const hpd=t.armor>avg*w.armor?avg*w.pen:avg*.8;return ch*(hpd+(t.hp<=hpd?40:0))+(t.armor<20?5:0)+(t.taunt?300:0)}
async function runAI(u){
  B.busy=true;renderPanel();await sleep(D(380));if(!B)return;
  let moves=0;
  for(let step=0;step<6&&B&&!B.over&&!u.dead;step++){
    const w=WEAPONS[u.weapon],foes=foesOf(u);if(!foes.length)break;
    if(u.ap>=w.ap){const inr=foes.filter(f=>canHit(u,u.c,u.r,f));
      if(inr.length&&!(w.ranged&&moves===0&&foes.some(f=>udist(f,u)===1)&&u.ap>=w.ap+4&&false)){inr.sort((a,b)=>targetValue(u,b)-targetValue(u,a));await doAttack(u,inr[0]);renderPanel();if(checkEnd())return;continue}}
    if(moves>=1)break;
    const rm=reach(u),field=distField(foes);
    let best=null,bs=field.get(key(u.c,u.r))??999;
    for(const[k,v]of rm){if(!v.prev)continue;const[c,r]=unkey(k);const left=u.ap-v.cost;
      const att=left>=w.ap?foes.filter(f=>canHit(u,c,r,f)):[];
      let s;
      if(att.length){s=-1000-Math.max(...att.map(f=>targetValue(u,f)))+v.cost*.5;
        if(w.ranged){if(foes.some(f=>hdist(f.c,f.r,c,r)===1))s+=600;const tt=tileAt(c,r).t;if(tt!=='gras')s-=8}
        else{s-=B.units.filter(x=>!x.dead&&team(x)===team(u)&&att.some(f=>udist(x,f)===1)).length*2}}
      else{s=(field.get(k)??999)+v.cost*.05;if(w.ranged&&foes.some(f=>hdist(f.c,f.r,c,r)<=1))s+=50}
      if(s<bs){bs=s;best=k}}
    if(!best)break;
    await moveAlong(u,pathTo(rm,best),rm.get(best).cost);moves++;renderPanel();
  }
  if(!B)return;B.busy=false;await sleep(D(200));if(B&&!B.over)endTurn();
}

/* --- Ende des Gefechts --- */
