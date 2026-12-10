'use strict';
/* Sold und Stahl – Volksmechaniken (Teil 49, v66)
   Meiks Wunsch vom 10.12.2026: Jedes Volk bekommt eigene Besonderheiten, die den Kampf sichtbar verändern
   und eine taktische Antwort verlangen, keine reinen Werte-Boni.
   Untote: 1 Totenbeschwörer erweckt Gefallene · 2 Wiedergänger stehen wieder auf · 3 Grabeskälte.
   Alle Stellschrauben stehen gesammelt in VOLK_MECH. */

/** Stellschrauben der Volksmechaniken (Daten statt verstreuter Zahlen). */
const VOLK_MECH={
  untot:{
    beschwoerer:{abGefahr:2,chance:.55,abWiedergaenger:2,alleRunden:2,ap:4,max:2,leben:.5,xp:.3},
    aufstehen:{leben:.4,ueberschuss:12,xp:.3,schwer:['Wuchtschlag','Schädelspalter']},
    kaelte:{moral:5},
  },
  mensch:{banner:{abGefahr:2,chance:.45,abMenschen:3,weite:4,moralBoden:30,erobert:15,eigen:10}},
  nord:{skalde:{abGefahr:2,chance:.6,alleRunden:3,ap:4,weite:5,dauer:3,treffer:10,ziel:10,rutsch:1}},
  elf:{rufer:{abGefahr:2,chance:.6,alleRunden:2,ap:4,weite:5,wald:2}},
  zwerg:{sappeur:{abGefahr:2,chance:.6,max:2,alleRunden:3,ap:4,weite:4,schaden:[18,28]}},
  ork:{reiter:{abGefahr:2,chance:.5,keilerLeben:60,reiterLeben:55,ap:12,anlauf:3,wucht:1.3,speer:1.5}},
  echse:{zunge:{alleRunden:2,ap:3,weite:3,halt:2}},
  pardel:{bolas:{alleRunden:2,ap:3}},
  drache:{brand:{alleRunden:3,ap:6,weite:3,dauer:2,stehen:8,betreten:6}},
};

/* ---------- Neuer Gegner: Totenbeschwörer ---------- */
WEAPONS.totenstab={name:'Totenstab',look:'schleuder',min:14,max:22,pen:.5,armor:.5,hit:0,ap:5,range:4,price:0,ranged:true,natural:true};
FOES.totenbeschwoerer={name:'Totenbeschwörer',race:'untot',hp:[52,60],ms:[30,35],rs:[52,58],md:[6,10],rd:[10,14],init:[95,105],weapons:['totenstab'],armors:['kleidung','gambeson'],xp:55,fearless:true,beschwoerer:true};

/** Kontext des laufenden Angriffs, damit Schadens- und Todesregeln wissen, womit getroffen wurde. */
const VM={att:null,abil:null,tausch:0,inStart:false};

/* Totenbeschwörer in Untoten-Kämpfe mischen: ab dem zweiten Wiedergänger wird einer zum Beschwörer. */
const unitFromFoe__49_vor=unitFromFoe;
function unitFromFoe__49(k){
  try{const C=VOLK_MECH.untot.beschwoerer;
    if(VM.inStart&&k==='wiedergaenger'&&VM.tausch>=0){VM.tausch++;
      if(VM.tausch>=C.abWiedergaenger&&FOE_TIER>=C.abGefahr&&Math.random()<C.chance){VM.tausch=-1;return unitFromFoe__49_vor.call(this,'totenbeschwoerer')}}
  }catch(e){}
  return unitFromFoe__49_vor.apply(this,arguments)}
unitFromFoe=unitFromFoe__49;

const startBattle__49_vor=startBattle;
function startBattle__49(){VM.inStart=true;VM.tausch=0;let r;
  try{r=startBattle__49_vor.apply(this,arguments)}finally{VM.inStart=false}
  try{if(B&&B.units){const nb=B.units.filter(u=>u.foe==='totenbeschwoerer').length;
    if(nb)addLog('Ein Totenbeschwörer steht in den hinteren Reihen. Solange er lebt, bleiben die Gefallenen nicht liegen.','sys');
    if(B.units.some(u=>u.foe==='wiedergaenger'))addLog('Wiedergänger stehen wieder auf, wenn man sie nicht mit Wucht, Feuer oder einem harten Schlag fällt.','sys')}}catch(e){}
  return r}
startBattle=startBattle__49;

/** Freies Feld auf oder neben (c,r), sonst null. */
function vmFreiesFeld(c,r){const ok=(x,y)=>{const t=tileAt(x,y);return t&&t.t!=='fels'&&!unitAt(x,y)};
  if(ok(c,r))return[c,r];for(const[nc,nr]of neighbors(c,r))if(ok(nc,nr))return[nc,nr];return null}

/** Totenbeschwörer: erweckt einen gefallenen Kämpfer der eigenen Seite als Wiedergänger. */
async function vmBeschwoeren(u){const C=VOLK_MECH.untot.beschwoerer;
  if((u.erweckt||0)>=C.max||u.ap<C.ap||(u.beschwNext&&B.round<u.beschwNext))return;
  const leichen=B.units.filter(x=>x.dead&&!x.fled&&!x.raised&&x.riseAt==null&&team(x)===team(u)&&x.foe&&!(FOES[x.foe]||{}).boss&&!(FOES[x.foe]||{}).beschwoerer&&!isBeast(x)&&vmFreiesFeld(x.c,x.r));
  if(!leichen.length)return;
  leichen.sort((a,b)=>udist(a,u)-udist(b,u));const l=leichen[0],sp=vmFreiesFeld(l.c,l.r);
  const z=unitFromFoe('wiedergaenger');z.side=u.side;[z.c,z.r]=sp;z.elite=false;z.vet=false;
  z.name='Erweckter '+((FOES[l.foe]||{}).name||l.name);z.short='E';z.hpMax=Math.round(z.hpMax*C.leben);z.hp=z.hpMax;
  z.xp=Math.max(5,Math.round((z.xp||30)*C.xp));z.risen=true;z.beschwOf=u;z.morale=100;
  l.raised=true;u.erweckt=(u.erweckt||0)+1;u.beschwNext=B.round+C.alleRunden;u.ap-=C.ap;B.units.push(z);
  float(u,'Totenruf!','#a98ce0',1.05,1);float(z,'erhebt sich','#a98ce0',.95,1);try{fxDust&&fxDust(...center(z.c,z.r))}catch(e){}
  addLog(`${u.name} ruft die Toten: ${z.name} erhebt sich.`,'sys');renderPanel();await sleep(D(500))}

const runAI__49_vor=runAI;
async function runAI__49(u){
  if(u&&!u.dead&&B&&!B.over&&u.foe&&(FOES[u.foe]||{}).beschwoerer){try{await vmBeschwoeren(u)}catch(e){errLog&&errLog('volksmechaniken',String(e),'beschwoeren')}if(!B||B.over)return}
  return runAI__49_vor.apply(this,arguments)}
runAI=runAI__49;

/* ---------- Angriffskontext und Überschuss-Schaden ---------- */
const doAttack__49_vor=doAttack;
async function doAttack__49(a,t,abil){const pa=VM.att,pb=VM.abil;VM.att=a;VM.abil=abil||null;
  try{return await doAttack__49_vor.apply(this,arguments)}finally{VM.att=pa;VM.abil=pb}}
doAttack=doAttack__49;

const applyDamage__49_vor=applyDamage;
function applyDamage__49(t,dmg,w){const r=applyDamage__49_vor.apply(this,arguments);
  try{if(t&&t.hp<=0){t.vmUeber=-t.hp;t.vmSchwer=!!(VM.abil&&VOLK_MECH.untot.aufstehen.schwer.includes(VM.abil.name))}}catch(e){}
  return r}
applyDamage=applyDamage__49;

/* ---------- Wiedergänger stehen auf, Beschwörer-Tod bricht den Spuk ---------- */
/** Warum ein gefallener Wiedergänger liegen bleibt, oder null, wenn er wieder aufsteht. */
function vmBleibtLiegen(t){const C=VOLK_MECH.untot.aufstehen;
  if(t.risen)return'schon einmal';
  if((t.dots||[]).some(d=>d.name==='Brennt'))return'Feuer';
  if(t.vmSchwer)return'Wucht';
  if((t.vmUeber||0)>=C.ueberschuss)return'zerschmettert';
  return null}

const onFall__49_vor=onFall;
function onFall__49(t,a){const r=onFall__49_vor.apply(this,arguments);
  try{if(B&&t&&!t.downed){
    if(t.foe==='wiedergaenger'){const w=vmBleibtLiegen(t);
      if(!w){t.riseAt=B.round+1;setTimeout(()=>B&&float(t,'zuckt noch …','#a98ce0',.85),D(450));addLog(`${t.name} zuckt noch. Er wird wieder aufstehen.`,'sys')}
      else if(w!=='schon einmal')setTimeout(()=>B&&float(t,'bleibt liegen','#c9c3b4',.8),D(450))}
    if((FOES[t.foe]||{}).beschwoerer){const zs=B.units.filter(x=>!x.dead&&x.beschwOf===t);
      for(const z of zs){z.dead=true;z.hp=0;z.deathT=performance.now();float(z,'zerfällt','#a98ce0',.9,1)}
      B.units.filter(x=>x.dead&&x.riseAt!=null&&team(x)===team(t)).forEach(x=>x.riseAt=null);
      addLog(`Der Totenbeschwörer fällt. Der Spuk bricht${zs.length?`: ${zs.length} Erweckte zerfallen zu Staub`:''}.`,'kill')}
  }}catch(e){errLog&&errLog('volksmechaniken',String(e),'onFall')}
  return r}
onFall=onFall__49;

const startRound__49_vor=startRound;
function startRound__49(){
  try{if(B&&B.units)for(const u of B.units){if(!u.dead||u.riseAt==null||u.riseAt>B.round||u.raised)continue;
    u.riseAt=null;const sp=vmFreiesFeld(u.c,u.r);if(!sp)continue;const C=VOLK_MECH.untot.aufstehen;
    [u.c,u.r]=sp;u.dead=false;u.risen=true;u.deathT=null;u.dots=[];u.hp=Math.max(1,Math.round(u.hpMax*C.leben));u.morale=100;u.xp=Math.max(5,Math.round((u.xp||30)*C.xp));
    float(u,'steht wieder auf!','#a98ce0',1.05,1);addLog(`${u.name} steht wieder auf.`,'hit')}}catch(e){errLog&&errLog('volksmechaniken',String(e),'aufstehen')}
  return startRound__49_vor.apply(this,arguments)}
startRound=startRound__49;

/* ---------- Grabeskälte: Lebende neben Untoten verlieren Moral ---------- */
const moraleTurnStart__49_vor=moraleTurnStart;
function moraleTurnStart__49(u){const r=moraleTurnStart__49_vor.apply(this,arguments);
  try{if(u&&u.race!=='untot'&&!isBeast(u)&&foesOf(u).some(f=>f.race==='untot'&&udist(f,u)===1)){changeMorale(u,-VOLK_MECH.untot.kaelte.moral,'Grabeskälte');float(u,'Grabeskälte','#9fb4c8',.75)}}catch(e){}
  return r}
moraleTurnStart=moraleTurnStart__49;

/* =====================================================================
   Weitere Völker (Meiks Auswahl 4, 7, 9, 10, 12, 17, 19, 20)
   ===================================================================== */
const vmK=(c,r)=>c+','+r;
/** Feld-Zustand (Eis, Brand) auf (c,r) oder null. */
function vmFx(c,r){const f=B&&B.vmFx&&B.vmFx[vmK(c,r)];return f&&f.bis>=B.round?f:null}
function vmSetFx(c,r,k,bis){const t=tileAt(c,r);if(!t||t.t==='fels')return false;B.vmFx=B.vmFx||{};B.vmFx[vmK(c,r)]={k,bis};B.vmBg=1;return true}
/** Felder um (c,r) im Umkreis 1, ohne Fels. */
const vmUmkreis=(c,r)=>[[c,r],...neighbors(c,r)].filter(([x,y])=>{const t=tileAt(x,y);return t&&t.t!=='fels'});
/** Feind von u in Reichweite, der mit seinen Nachbarn am meisten trifft. */
function vmZiel(u,weite,wert){let best=null,bv=-1;for(const f of foesOf(u)){if(hdist(u.c,u.r,f.c,f.r)>weite)continue;const v=wert?wert(f):foesOf(u).filter(x=>udist(x,f)<=1).length;if(v>bv){bv=v;best=f}}return best}
const vmFrei=(c,r)=>{const t=tileAt(c,r);return t&&t.t!=='fels'&&!unitAt(c,r)&&!(B.vmKegs||[]).some(k=>k.c===c&&k.r===r)};
/** Feld neben z, das u am nächsten liegt. */
function vmNeben(z,u){let best=null,bd=99;for(const[nc,nr]of neighbors(z.c,z.r)){if(!vmFrei(nc,nr))continue;const d=hdist(u.c,u.r,nc,nr);if(d<bd){bd=d;best=[nc,nr]}}return best}
function vmVersetze(t,c,r,txt){t.anim={from:center(t.c,t.r),to:center(c,r),t0:performance.now(),dur:D(220)};t.c=c;t.r=r;setTimeout(()=>{if(t)t.anim=null},D(230));if(txt)float(t,txt,'#e3b866',.85)}
/** Fällt eine Einheit durch Fass, Brand o. Ä.: eigene Söldner werden niedergestreckt statt getötet. */
function vmFaellt(v,src){if(v.dead)return;if(v.side==='p'&&v.ref){v.downed=true;bsOf(v).downed=1;const inj=addInjury(v.ref,'heavy');v.injury=inj;(B.injLog=B.injLog||[]).push(`${v.name} niedergestreckt: ${inj?inj.name:'überlebt'}`);float(v,'niedergestreckt','#f0a08a')}killUnit(v,src)}
/** Unmittelbarer Schaden ohne Trefferwurf (Explosion, Brand). */
function vmSchaden(v,d,src,arm){if(!v||v.dead)return;let r;if(arm)r=applyDamage(v,d,{armor:.6,pen:.55});else{v.hp-=d;r={arm:0,hp:d}}
  v.flash=performance.now();try{fxHit(v,r.hp,r.arm,hitSev(v,r.hp,r.arm))}catch(e){}float(v,'−'+r.hp,'#ff8a3c',.95);if(v.hp<=0)vmFaellt(v,src);return r}
const vmIst=(u,flag)=>u&&!u.dead&&u[flag];
const vmBereit=(u,C)=>!(u.vmNext&&B.round<u.vmNext)&&u.ap>=C.ap;

/* ---------- Gegner zu Beginn des Kampfes ausstatten ---------- */
function vmRolle(u,flag,name,kurz){u[flag]=true;u.name=name+(u.elite?' (Elite)':'');u.short=kurz}
function vmAusstatten(){const E=B.units.filter(u=>u.side==='e'&&u.foe&&!u.nem&&!(FOES[u.foe]||{}).boss&&!isBeast(u)&&!u.elite);const T=FOE_TIER,M=VOLK_MECH;
  const von=r=>E.filter(u=>u.race===r&&!u.vmRolle);
  const nimm=(liste,flag,name,kurz,C)=>{if(T<C.abGefahr||!liste.length||Math.random()>=C.chance)return null;const u=liste[liste.length-1];u.vmRolle=1;vmRolle(u,flag,name,kurz);return u};
  {const ms=von('mensch');if(ms.length>=M.mensch.banner.abMenschen){const u=nimm(ms,'banner','Bannerträger','B',M.mensch.banner);if(u)addLog('Ein Bannerträger hält die Feinde zusammen. Solange das Banner steht, fliehen sie nicht.','sys')}}
  {const u=nimm(von('nord'),'skalde','Frostskalde','F',M.nord.skalde);if(u)addLog('Eine Frostskalde singt in den hinteren Reihen. Ihr Eisnebel macht den Boden glatt.','sys')}
  {const u=nimm(von('elf').filter(x=>WEAPONS[x.weapon].ranged),'rufer','Hainrufer','H',M.elf.rufer);if(u)addLog('Ein Hainrufer spricht mit den Wurzeln. Wo er hinzeigt, wächst Wald.','sys')}
  {const z=von('zwerg');const u=nimm(z.filter(x=>WEAPONS[x.weapon].ranged).concat(z.filter(x=>!WEAPONS[x.weapon].ranged)),'sappeur','Sappeur','S',M.zwerg.sappeur);if(u)addLog('Ein Sappeur rollt Pulverfässer heran. Achtet auf die Lunte.','sys')}
  {const C=M.ork.reiter,o=von('ork').filter(x=>x.foe!=='goblin');const u=nimm(o,'reiter','Keilerreiter','K',C);if(u){u.mounted=true;u.riderHp=Math.round(C.reiterLeben+(u.kz||0));u.hpMax=Math.round(C.keilerLeben+(u.kz||0));u.hp=u.hpMax;u.apMax=C.ap;u.ap=C.ap;u.init+=10;addLog('Ein Ork reitet auf einem Keiler heran. Stirbt das Tier, kämpft er zu Fuß weiter.','sys')}}
  for(const u of E){if(u.foe==='sumpfjaeger')u.zunge=true;if(u.foe==='pardeljaeger')u.bolas=true;if(u.race==='drache')u.glut=true}
}
const startBattle__49b_vor=startBattle;
function startBattle__49b(){const r=startBattle__49b_vor.apply(this,arguments);
  try{if(B&&B.units){B.vmFx={};B.vmKegs=[];B.vmBanner=null;vmAusstatten();renderPanel()}}catch(e){errLog&&errLog('volksmechaniken',String(e),'ausstatten')}
  return r}
startBattle=startBattle__49b;

/* ---------- 4 Mensch: Bannerträger ---------- */
const vmBannerSteht=side=>B&&(B.units.some(u=>!u.dead&&u.banner&&team(u)===side));
function vmBannerNah(u){return B.units.some(x=>!x.dead&&x.banner&&team(x)===team(u)&&udist(x,u)<=VOLK_MECH.mensch.banner.weite)}
const changeMorale__49_vor=changeMorale;
function changeMorale__49(u,d,why){const r=changeMorale__49_vor.apply(this,arguments);
  try{if(B&&u&&!u.dead&&u.race==='mensch'&&!isBeast(u)&&d<0&&vmBannerNah(u))u.morale=Math.max(u.morale,VOLK_MECH.mensch.banner.moralBoden)}catch(e){}
  return r}
changeMorale=changeMorale__49;
function vmBannerFaellt(t){if(!t.banner)return;t.banner=false;B.vmBanner={c:t.c,r:t.r,side:team(t)};addLog(`Das Banner fällt zu Boden. Wer es zuerst erreicht, hat es.`,'sys');setTimeout(()=>B&&float(t,'Banner fällt!','#e3b866',1,1),D(300))}
function vmBannerBetreten(u){const b=B&&B.vmBanner;if(!b||u.dead||u.c!==b.c||u.r!==b.r)return;const C=VOLK_MECH.mensch.banner;B.vmBanner=null;
  if(team(u)===b.side){if(u.race==='mensch'&&!isBeast(u)){u.banner=true;float(u,'hebt das Banner','#e3b866',1,1);addLog(`${u.name} hebt das Banner wieder auf.`,'sys')}else B.vmBanner=b}
  else{float(u,'Banner erobert!','#e3b866',1.1,1);addLog(`${u.name} erobert das feindliche Banner! Die Feinde verlieren den Mut.`,'kill');
    B.units.filter(x=>!x.dead&&team(x)===b.side).forEach(x=>changeMorale(x,-C.erobert,'Banner verloren'));B.units.filter(x=>!x.dead&&team(x)===team(u)).forEach(x=>changeMorale(x,C.eigen))}}
async function vmBannerHolen(u){const b=B.vmBanner;if(!b||team(u)!==b.side||u.race!=='mensch'||isBeast(u)||!vmFrei(b.c,b.r))return;const rm=reach(u),k=key(b.c,b.r),v=rm.get(k);if(!v||!v.prev)return;
  await moveAlong(u,pathTo(rm,k),v.cost);renderPanel()}

/* ---------- 7 Nord: Frostskalde und Eis ---------- */
function vmEis(c,r,dauer){let n=0;for(const[x,y]of vmUmkreis(c,r))if(vmSetFx(x,y,'eis',B.round+dauer))n++;return n}
async function vmSkalde(u){const C=VOLK_MECH.nord.skalde;if(!vmBereit(u,C))return;const t=vmZiel(u,C.weite);if(!t)return;
  u.ap-=C.ap;u.vmNext=B.round+C.alleRunden;vmEis(t.c,t.r,C.dauer);float(u,'Eisnebel!','#bfe3ff',1.05,1);addLog(`${u.name} singt den Eisnebel herab: Der Boden um ${t.name} gefriert.`,'sys');renderPanel();await sleep(D(500))}

/* ---------- 9 Elf: Wurzelruf ---------- */
function vmWurzeln(src,t){const C=VOLK_MECH.elf.rufer;t.rooted=true;float(t,'Wurzeln!','#9cc46a',1,1);let n=0;
  for(const[x,y]of neighbors(t.c,t.r).sort(()=>Math.random()-.5)){if(n>=C.wald)break;const tl=tileAt(x,y);if(tl&&(tl.t==='gras'||tl.t==='sumpf')&&!unitAt(x,y)){tl.t='wald';n++}}
  if(n)B.vmBg=1;addLog(`${src.name} ruft die Wurzeln: ${t.name} kann sich im nächsten Zug nicht bewegen${n?`, ${n} Feld${n>1?'er':''} wachsen zu Wald zu`:''}.`,'sys')}
async function vmRufer(u){const C=VOLK_MECH.elf.rufer;if(!vmBereit(u,C))return;const t=vmZiel(u,C.weite,f=>(WEAPONS[f.weapon].ranged?0:2)+(f.rooted?-9:0)+foesOf(u).filter(x=>udist(x,f)<=1).length*.1);if(!t||t.rooted)return;
  u.ap-=C.ap;u.vmNext=B.round+C.alleRunden;float(u,'Wurzelruf!','#9cc46a',1.05,1);vmWurzeln(u,t);renderPanel();await sleep(D(500))}

/* ---------- 10 Zwerg: Pulverfass ---------- */
function vmFassLegen(u,t){const sp=vmNeben(t,u);if(!sp)return false;const fs={c:sp[0],r:sp[1],owner:u,runde:B.round+1,init:u.init,side:team(u)};
  (B.vmKegs=B.vmKegs||[]).push(fs);float(u,'Pulverfass!','#ffb05a',1.05,1);addLog(`${u.name} rollt ein Pulverfass mit brennender Lunte neben ${t.name}. Es zündet nach einer Runde. Wer seinen Zug mit 2 AP daneben beendet, tritt die Lunte aus.`,'sys');return true}
async function vmSappeur(u){const C=VOLK_MECH.zwerg.sappeur;if((u.vmFass||0)>=C.max||!vmBereit(u,C))return;
  const t=vmZiel(u,C.weite,f=>foesOf(u).filter(x=>udist(x,f)<=1).length*2-B.units.filter(x=>!x.dead&&team(x)===team(u)&&udist(x,f)<=2).length*3);if(!t)return;
  if(!vmFassLegen(u,t))return;u.ap-=C.ap;u.vmNext=B.round+C.alleRunden;u.vmFass=(u.vmFass||0)+1;renderPanel();await sleep(D(500))}
function vmFassZuenden(fs){const C=VOLK_MECH.zwerg.sappeur;B.vmKegs=B.vmKegs.filter(x=>x!==fs);const[x,y]=center(fs.c,fs.r);
  B.shake={t0:performance.now(),mag:9,dur:380};B.ring={x,y,r:HS*2.4,t0:performance.now(),dur:D(500)};try{for(let i=0;i<26;i++)B.parts.push({x,y,vx:(Math.random()-.5)*5,vy:-Math.random()*5,g:.02,c:pick(['#ffb05a','#ff6a2a','#ffe09a','#3a3a3a']),s:3+Math.random()*3,t0:performance.now(),life:700})}catch(e){}
  addLog('Das Pulverfass explodiert!','kill');for(const v of B.units.filter(v=>!v.dead&&hdist(v.c,v.r,fs.c,fs.r)<=1)){const r=vmSchaden(v,R(...C.schaden),fs.owner,true);if(r)addLog(`Die Explosion trifft ${v.name}: ${r.arm} Rüstung, ${r.hp} Leben.`,'hit')}}
function vmFaesserPruefen(u){if(!B||!(B.vmKegs||[]).length)return false;let boom=false;
  for(const fs of [...B.vmKegs])if(B.round>fs.runde||(B.round===fs.runde&&(!u||u.init<=fs.init))){vmFassZuenden(fs);boom=true}
  return boom}

/* ---------- 12 Ork: Keilerreiter ---------- */
function vmAbsitzen(t){const C=VOLK_MECH.ork.reiter;t.mounted=false;t.hpMax=t.riderHp||C.reiterLeben;t.hp=t.hpMax;t.apMax=9;t.ap=Math.min(t.ap,9);t.name=t.name.replace('Keilerreiter','Abgesessener Ork');
  float(t,'Keiler fällt!','#e3b866',1.05,1);addLog(`Der Keiler unter ${t.name} bricht zusammen. Der Ork kämpft zu Fuß weiter.`,'kill')}

/* ---------- 17 Echse: Fangzunge ---------- */
function vmZiehen(u,t){const C=VOLK_MECH.echse.zunge;const halt=B.units.filter(x=>!x.dead&&x!==t&&team(x)===team(t)&&udist(x,t)===1).length;
  if(halt>=C.halt){float(t,'festgehalten','#9cc3d8',.9,1);addLog(`${u.name} schleudert die Fangzunge, doch die Kameraden halten ${t.name} fest.`,'sys');return false}
  const sp=vmNeben(u,t);if(!sp)return false;vmVersetze(t,sp[0],sp[1],'herangezogen!');addLog(`${u.name} reißt ${t.name} mit der Fangzunge zu sich.`,'hit');return true}
async function vmZunge(u){const C=VOLK_MECH.echse.zunge;if(!vmBereit(u,C))return;
  const t=vmZiel(u,C.weite,f=>{if(udist(f,u)<=1)return -1;const h=B.units.filter(x=>!x.dead&&x!==f&&team(x)===team(f)&&udist(x,f)===1).length;return h>=C.halt?-1:(WEAPONS[f.weapon].ranged?3:1)+(1-f.hp/f.hpMax)});
  if(!t||udist(t,u)<=1)return;u.ap-=C.ap;u.vmNext=B.round+C.alleRunden;float(u,'Fangzunge!','#9ad24a',1.05,1);vmZiehen(u,t);renderPanel();await sleep(D(500))}

/* ---------- 19 Pardel: Bolas ---------- */
async function vmBolas(u){const C=VOLK_MECH.pardel.bolas;if(!vmBereit(u,C)||!WEAPONS[u.weapon].ranged)return;
  const t=vmZiel(u,wRange(u),f=>f.rooted?-1:(WEAPONS[f.weapon].ranged?0:2)+(udist(f,u)<=2?2:0));if(!t||t.rooted||!canHit(u,u.c,u.r,t))return;
  u.vmNext=B.round+C.alleRunden;float(u,'Bolas!','#e3b866',1,1);await doAttack(u,t,{name:'Bolas',ap:C.ap,mult:.35,root:true})}

/* ---------- 20 Drache: Brandfelder ---------- */
function vmBrand(c,r,dauer){for(const[x,y]of vmUmkreis(c,r))vmSetFx(x,y,'brand',B.round+dauer)}
async function vmGlut(u){const C=VOLK_MECH.drache.brand;if(!vmBereit(u,C))return;const t=vmZiel(u,C.weite);if(!t)return;
  u.ap-=C.ap;u.vmNext=B.round+C.alleRunden;float(u,'Glutatem!','#ff7a3c',1.1,1);
  const[ax,ay]=center(u.c,u.r),[tx,ty]=center(t.c,t.r);B.proj={from:[ax,ay-HS*.7],to:[tx,ty-HS*.5],t0:performance.now(),dur:D(380)};await sleep(D(380));
  vmBrand(t.c,t.r,C.dauer);addLog(`${u.name} speit Glut: Der Boden um ${t.name} brennt ${C.dauer} Runden.`,'hit');
  for(const v of B.units.filter(v=>!v.dead&&v.race!=='drache'&&hdist(v.c,v.r,t.c,t.r)<=1)){vmSchaden(v,C.stehen,u,false);if(!v.dead&&!(v.dots||[]).some(d=>d.name==='Brennt'))(v.dots=v.dots||[]).push({dmg:6,turns:2,name:'Brennt',src:u})}
  renderPanel();await sleep(D(450))}

/* ---------- Gegner-KI: Sonderzüge vor dem normalen Zug ---------- */
const runAI__49b_vor=runAI;
async function runAI__49b(u){
  if(u&&!u.dead&&B&&!B.over&&u.side!=='p'){try{
    if(B.vmBanner&&!u.banner)await vmBannerHolen(u);
    if(vmIst(u,'skalde'))await vmSkalde(u);
    if(vmIst(u,'rufer'))await vmRufer(u);
    if(vmIst(u,'sappeur'))await vmSappeur(u);
    if(vmIst(u,'zunge'))await vmZunge(u);
    if(vmIst(u,'bolas'))await vmBolas(u);
    if(vmIst(u,'glut'))await vmGlut(u);
  }catch(e){errLog&&errLog('volksmechaniken',String(e),'sonderzug')}
  if(!B||B.over||u.dead)return;if(checkEnd())return}
  return runAI__49b_vor.apply(this,arguments)}
runAI=runAI__49b;

/* ---------- Eigene Söldner: Volksfähigkeiten ---------- */
const RACE_AB2={nord:'eisnebel',elf:'wurzelruf',zwerg:'pulverfass',echse:'fangzunge',pardel:'bolaswurf'};
Object.assign(ABIL,{
  eisnebel:{name:'Eisnebel',ap:5,target:'enemy',range:5,nohit:true,once:true,vm:'eis',desc:'Einmal je Gefecht, bis 5 Felder: Ziel und Umkreis gefrieren 3 Runden. Wer auf Eis steht (außer Nordleute), wird leichter getroffen, trifft schlechter und rutscht (−1 AP).'},
  wurzelruf:{name:'Wurzelruf',ap:4,target:'enemy',range:5,nohit:true,once:true,vm:'wurzel',desc:'Einmal je Gefecht, bis 5 Felder: Das Ziel kann im nächsten Zug nicht laufen, um es herum wächst Wald.'},
  pulverfass:{name:'Pulverfass',ap:4,target:'enemy',range:3,nohit:true,once:true,vm:'fass',desc:'Einmal je Gefecht: Fass neben ein Ziel in bis zu 3 Feldern. Es zündet nach einer Runde im Umkreis 1 (auch gegen eigene Leute), außer jemand tritt die Lunte aus.'},
  fangzunge:{name:'Fangzunge',ap:3,target:'enemy',range:3,nohit:true,once:true,vm:'zunge',desc:'Einmal je Gefecht: Zieht einen Feind aus bis zu 3 Feldern neben dich. Misslingt, wenn zwei Kameraden ihn festhalten.'},
  bolaswurf:{name:'Bolas',ap:4,target:'enemy',range:4,nohit:true,once:true,vm:'bolas',desc:'Einmal je Gefecht, bis 4 Felder: Das Ziel kann im nächsten Zug nicht laufen.'},
});
ABIL.glutatem.desc+=' Der Boden brennt danach 2 Runden.';
const mercAbils__49_vor=mercAbils;
function mercAbils__49(x){const r=mercAbils__49_vor.apply(this,arguments);try{const m=jm(x);const k=m&&RACE_AB2[raceOfBg(m.bg)];if(k&&!r.includes(k))r.push(k)}catch(e){}return r}
mercAbils=mercAbils__49;
const useOnEnemy__49_vor=useOnEnemy;
async function useOnEnemy__49(u,t,k){const ab=abFor(u,k);
  if(ab&&ab.vm){if(abDisabled(u,k,ab)||hdist(u.c,u.r,t.c,t.r)>ab.range)return false;B.busy=true;let ok=true;
    if(ab.vm==='eis'){vmEis(t.c,t.r,VOLK_MECH.nord.skalde.dauer);float(u,'Eisnebel!','#bfe3ff',1.05,1);addLog(`${u.name} ruft den Eisnebel herab.`,'sys')}
    else if(ab.vm==='wurzel'){float(u,'Wurzelruf!','#9cc46a',1.05,1);vmWurzeln(u,t)}
    else if(ab.vm==='fass')ok=vmFassLegen(u,t);
    else if(ab.vm==='zunge'){if(udist(u,t)<=1)ok=false;else{float(u,'Fangzunge!','#9ad24a',1.05,1);vmZiehen(u,t)}}
    else if(ab.vm==='bolas'){float(u,'Bolas!','#e3b866',1,1);t.rooted=true;float(t,'gefesselt','#e3b866',.9,1);addLog(`${u.name} wirft die Bolas: ${t.name} kann im nächsten Zug nicht laufen.`,'sys')}
    if(!ok){B.busy=false;return false}
    u.ap-=ab.ap;(u.once=u.once||{})[k]=1;jobBump(u,1,'ab:'+k);await sleep(D(450));B.mode='attack';return true}
  const r=await useOnEnemy__49_vor.apply(this,arguments);
  try{if(r&&k==='glutatem'&&B){vmBrand(t.c,t.r,VOLK_MECH.drache.brand.dauer);addLog('Der Boden brennt.','sys')}}catch(e){}
  return r}
useOnEnemy=useOnEnemy__49;
const raceLine__49_vor=raceLine;
function raceLine__49(m){let h=raceLine__49_vor.apply(this,arguments);try{const k=RACE_AB2[raceOfBg(m.bg)];if(k&&h)h=h.replace('</p>',` · <b>${esc(ABIL[k].name)}</b></p>`)}catch(e){}return h}
raceLine=raceLine__49;

/* ---------- Gemeinsame Einhänge: Zugbeginn, Bewegung, Treffer, Schaden, Tod ---------- */
const beginTurn__49_vor=beginTurn;
function beginTurn__49(u){
  try{if(B&&!B.over&&vmFaesserPruefen(u)){renderPanel();if(checkEnd())return}}catch(e){errLog&&errLog('volksmechaniken',String(e),'fass')}
  if(u){u.vmLauf=0;u.vmCharge=false}
  return beginTurn__49_vor.apply(this,arguments)}
beginTurn=beginTurn__49;

const statusTurnStart__49_vor=statusTurnStart;
function statusTurnStart__49(u){
  try{if(u.race==='drache'&&u.dots)u.dots=u.dots.filter(d=>d.name!=='Brennt');
    const f=vmFx(u.c,u.r);
    if(f&&f.k==='brand'&&u.race!=='drache'){const C=VOLK_MECH.drache.brand;u.hp-=C.stehen;u.flash=performance.now();float(u,'−'+C.stehen+' Glut','#ff7a3c',.9);addLog(`${u.name} steht in der Glut (${C.stehen} Leben).`,'hit');
      if(u.hp<=0){vmFaellt(u,null);setTimeout(()=>{if(B&&!B.over){if(checkEnd())return;advance()}},D(500));return true}}
  }catch(e){}
  const r=statusTurnStart__49_vor.apply(this,arguments);
  try{const f=vmFx(u.c,u.r);if(!r&&f&&f.k==='eis'&&u.race!=='nord'){const C=VOLK_MECH.nord.skalde;u.ap=Math.max(0,u.ap-C.rutsch);float(u,'rutscht','#bfe3ff',.8)}}catch(e){}
  return r}
statusTurnStart=statusTurnStart__49;

const moveAlong__49_vor=moveAlong;
async function moveAlong__49(u,path,cost){const r=await moveAlong__49_vor.apply(this,arguments);
  try{if(B&&!u.dead){u.vmLauf=(u.vmLauf||0)+path.length;
    const C=VOLK_MECH.drache.brand;if(u.race!=='drache'){const n=path.filter(k=>{const[c,rr]=unkey(k);const f=vmFx(c,rr);return f&&f.k==='brand'}).length;
      if(n){const d=Math.min(u.hp-1,n*C.betreten);if(d>0){u.hp-=d;float(u,'−'+d+' Glut','#ff7a3c',.9);addLog(`${u.name} läuft durch die Glut (${d} Leben).`,'hit')}}}
    vmBannerBetreten(u)}}catch(e){errLog&&errLog('volksmechaniken',String(e),'moveAlong')}
  return r}
moveAlong=moveAlong__49;

/* Lunte austreten: Wer seinen Zug neben einem feindlichen Fass mit mindestens 2 AP beendet, tritt sie aus. */
const endTurn__49_vor=endTurn;
function endTurn__49(){try{const u=active();if(u&&!u.dead&&B&&B.vmKegs)for(const fs of [...B.vmKegs])if(hdist(u.c,u.r,fs.c,fs.r)===1&&team(u)!==fs.side&&u.ap>=2){u.ap-=2;B.vmKegs=B.vmKegs.filter(x=>x!==fs);float(u,'Lunte aus!','#e3b866',1,1);addLog(`${u.name} tritt die Lunte des Pulverfasses aus.`,'sys')}}catch(e){}
  return endTurn__49_vor.apply(this,arguments)}
endTurn=endTurn__49;

const hitChance__49_vor=hitChance;
function hitChance__49(a,t,abil){const r=hitChance__49_vor.apply(this,arguments);
  try{if(!B||!a||!t)return r;const C=VOLK_MECH.nord.skalde;let d=0;const ft=vmFx(t.c,t.r),fa=vmFx(a.c,a.r);
    if(ft&&ft.k==='eis'&&t.race!=='nord'){r.mods.push(['Ziel auf Eis',C.ziel]);d+=C.ziel}
    if(fa&&fa.k==='eis'&&a.race!=='nord'){r.mods.push(['Steht auf Eis',-C.treffer]);d-=C.treffer}
    if(a.mounted&&!WEAPONS[a.weapon].ranged&&(a.vmLauf||0)>=VOLK_MECH.ork.reiter.anlauf&&!a.vmCharge){r.mods.push(['Anlauf',5]);d+=5}
    if(d)r.chance=clamp(r.chance+d,5,95)}catch(e){}
  return r}
hitChance=hitChance__49;

const doAttack__49b_vor=doAttack;
async function doAttack__49b(a,t,abil){
  try{const C=VOLK_MECH.ork.reiter;if(a&&a.mounted&&!abil&&!WEAPONS[a.weapon].ranged&&(a.vmLauf||0)>=C.anlauf&&!a.vmCharge){a.vmCharge=true;abil={name:'Anlauf',ap:WEAPONS[a.weapon].ap,mult:C.wucht,push:1};float(a,'Anlauf!','#e3b866',1,1)}}catch(e){}
  return doAttack__49b_vor.call(this,a,t,abil)}
doAttack=doAttack__49b;

const applyDamage__49b_vor=applyDamage;
function applyDamage__49b(t,dmg,w){
  try{if(t&&t.mounted&&VM.abil&&VM.abil.name==='Speerwall')dmg=Math.round(dmg*VOLK_MECH.ork.reiter.speer)}catch(e){}
  const r=applyDamage__49b_vor.call(this,t,dmg,w);
  try{if(t&&t.mounted&&t.hp<=0)vmAbsitzen(t)}catch(e){}
  return r}
applyDamage=applyDamage__49b;

const onFall__49b_vor=onFall;
function onFall__49b(t,a){const r=onFall__49b_vor.apply(this,arguments);try{if(B&&t)vmBannerFaellt(t)}catch(e){}return r}
onFall=onFall__49b;

const startRound__49b_vor=startRound;
function startRound__49b(){
  try{if(B&&B.vmFx){let ch=0;for(const k of Object.keys(B.vmFx))if(B.vmFx[k].bis<B.round){delete B.vmFx[k];ch=1}if(ch)B.vmBg=1}}catch(e){}
  return startRound__49b_vor.apply(this,arguments)}
startRound=startRound__49b;

/* ---------- Zeichnen: Eis und Glut im Boden, Fässer, Banner, Keiler, Wurzeln obenauf ---------- */
const buildBattleBG__49_vor=buildBattleBG;
function buildBattleBG__49(){const r=buildBattleBG__49_vor.apply(this,arguments);
  try{if(B&&B.vmFx&&B.bg){const g=B.bg.getContext('2d');const dpr=B.bg.width/parseFloat(cv.style.width);g.save();g.setTransform(dpr,0,0,dpr,0,0);
    for(const[k,f]of Object.entries(B.vmFx)){if(f.bis<B.round)continue;const[c,rr]=k.split(',').map(Number),[x,y]=center(c,rr);hexPath(g,x,y,HS-1);
      if(f.k==='eis'){const gr=g.createRadialGradient(x,y,HS*.1,x,y,HS);gr.addColorStop(0,'rgba(225,242,255,.62)');gr.addColorStop(1,'rgba(150,200,235,.32)');g.fillStyle=gr;g.fill();g.strokeStyle='rgba(235,250,255,.65)';g.lineWidth=1;g.beginPath();for(let i=0;i<5;i++){const a=i*1.26+c,l=HS*.6;g.moveTo(x,y);g.lineTo(x+Math.cos(a)*l,y+Math.sin(a)*l*.7)}g.stroke()}
      else{const gr=g.createRadialGradient(x,y,HS*.1,x,y,HS);gr.addColorStop(0,'rgba(255,140,40,.55)');gr.addColorStop(.6,'rgba(150,40,10,.5)');gr.addColorStop(1,'rgba(30,10,5,.55)');g.fillStyle=gr;g.fill()}}
    g.restore()}}catch(e){}
  return r}
buildBattleBG=buildBattleBG__49;

function vmZeichnen(ctx,now){
  if(B.vmBg){B.vmBg=0;try{buildBattleBG()}catch(e){}}
  for(const[k,f]of Object.entries(B.vmFx||{})){if(f.k!=='brand'||f.bis<B.round)continue;const[c,r]=k.split(',').map(Number),[x,y]=center(c,r);
    for(let i=0;i<4;i++){const ph=now/140+i*1.7+c*3+r,fx=x+Math.sin(i*2.3+c)*HS*.45,fy=y+HS*.2+Math.cos(i*1.9+r)*HS*.25,h=HS*(.28+.14*Math.sin(ph));
      ctx.fillStyle=`rgba(255,${120+Math.round(60*Math.sin(ph*1.3))},40,${.55+.25*Math.sin(ph)})`;ctx.beginPath();ctx.moveTo(fx-HS*.09,fy);ctx.quadraticCurveTo(fx,fy-h*1.6,fx+HS*.09,fy);ctx.fill()}}
  for(const fs of B.vmKegs||[]){const[x,y]=center(fs.c,fs.r),s=HS*.36;ctx.fillStyle='#5a3a1e';ctx.strokeStyle='#1a120a';ctx.lineWidth=1.5;ctx.beginPath();ctx.ellipse(x,y+HS*.1,s*.75,s,0,0,7);ctx.fill();ctx.stroke();
    ctx.strokeStyle='#8a8070';ctx.lineWidth=2;for(const dy of[-.55,.55]){ctx.beginPath();ctx.ellipse(x,y+HS*.1+dy*s,s*.7,s*.15,0,0,7);ctx.stroke()}
    const sp=.5+.5*Math.sin(now/60);ctx.strokeStyle='#3a2a1a';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(x,y+HS*.1-s);ctx.quadraticCurveTo(x+s*.5,y-s*1.4,x+s*.3,y-s*1.7);ctx.stroke();
    ctx.fillStyle=`rgba(255,${180+Math.round(60*sp)},80,1)`;ctx.beginPath();ctx.arc(x+s*.3,y-s*1.7,2+sp*2.5,0,7);ctx.fill();
    ctx.font=`700 ${Math.round(HS*.34)}px 'Alegreya Sans', sans-serif`;ctx.textAlign='center';ctx.lineWidth=3;ctx.strokeStyle='rgba(10,8,6,.9)';const tx=B.round>=fs.runde?'!':'1';ctx.strokeText(tx,x,y+HS*.6);ctx.fillStyle='#ffb05a';ctx.fillText(tx,x,y+HS*.6)}
  const fahne=(x,y,s,col)=>{ctx.strokeStyle='#2a1e12';ctx.lineWidth=2.2;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x,y-s*2.2);ctx.stroke();const wv=Math.sin(now/300)*s*.12;
    ctx.fillStyle=col;ctx.strokeStyle='rgba(10,8,6,.8)';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(x,y-s*2.2);ctx.quadraticCurveTo(x+s*.6,y-s*2.1+wv,x+s*1.1,y-s*2+wv);ctx.lineTo(x+s*1.1,y-s*1.4+wv);ctx.quadraticCurveTo(x+s*.6,y-s*1.5+wv,x,y-s*1.45);ctx.closePath();ctx.fill();ctx.stroke()};
  if(B.vmBanner){const[x,y]=center(B.vmBanner.c,B.vmBanner.r);ctx.save();ctx.translate(x,y+HS*.3);ctx.rotate(-1.1);fahne(0,0,HS*.5,'#a83a26');ctx.restore()}
  for(const u of B.units){if(u.dead)continue;const[x,y]=unitPos(u,now);
    if(u.banner)fahne(x-HS*.55,y+HS*.1,HS*.55,'#a83a26');
    if(u.mounted){const gy=y+HS*.34,s=HS*.55;ctx.fillStyle='#5e4029';ctx.strokeStyle='#120c08';ctx.lineWidth=1.3;ctx.beginPath();ctx.ellipse(x,gy,s*1.25,s*.5,0,0,7);ctx.fill();ctx.stroke();
      const hx=x-(team(u)!=='p'?1:-1)*s*1.2;ctx.beginPath();ctx.ellipse(hx,gy+s*.05,s*.42,s*.34,0,0,7);ctx.fill();ctx.stroke();ctx.strokeStyle='#efe6cf';ctx.lineWidth=1.6;ctx.beginPath();const dx=team(u)!=='p'?-1:1;ctx.moveTo(hx+dx*s*.2,gy+s*.12);ctx.quadraticCurveTo(hx+dx*s*.45,gy,hx+dx*s*.4,gy-s*.25);ctx.stroke()}
    if(u.rooted||u.rootedNow){ctx.strokeStyle='#6f8a3a';ctx.lineWidth=2;for(let i=0;i<4;i++){const ox=x+(i-1.5)*HS*.22;ctx.beginPath();ctx.moveTo(ox,y+HS*.45);ctx.quadraticCurveTo(ox+HS*.15,y+HS*.15,ox-HS*.05,y-HS*.05);ctx.stroke()}}}
}
const draw__49_vor=draw;
function draw__49(now){draw__49_vor(now);try{if(B&&B.units&&!$('view-battle').hidden&&!(S&&S.world&&!$('view-world').hidden)){const ctx=cv.getContext('2d');vmZeichnen(ctx,now)}}catch(e){}}
draw=draw__49;
