'use strict';
/* Sold und Stahl – Gewachsene Charakterzüge & Lebensgeschichte (Teil 24, Reihenfolge zählt) */
/* ================= Gewachsene Charakterzüge & Lebensgeschichte ================= */
const TEND_TEMP=2,TEND_PERM=5,TEND_DECAY=5;
const TEND_OPP={feige:['mutig','eisern'],mutig:['feige'],eisern:['feige'],blutdurstig:['zoegerlich'],zoegerlich:['blutdurstig'],scharfaeugig:['kurzsichtig'],kurzsichtig:['scharfaeugig'],gluecklich:['pechvogel'],pechvogel:['gluecklich'],harteknochen:['zerbrechlich'],zerbrechlich:['harteknochen']};
const TEND_BIO={feige:'Gilt in der Kompanie als jemand, der rennt, wenn es ernst wird.',mutig:'Steht in der ersten Reihe, als wäre es der angestammte Platz.',eisern:'Bleibt stehen, wo andere zerbrechen.',blutdurstig:'Hat Geschmack am Töten gefunden.',zoegerlich:'Zögert im Gefecht oft zu lange.',scharfaeugig:'Trifft auf Entfernungen, die andere nicht einmal schätzen können.',kurzsichtig:'Die Pfeile gehen öfter daneben, als gut ist.',gluecklich:'Das Glück scheint mitzumarschieren.',pechvogel:'Das Pech klebt wie Schlamm am Stiefel.',harteknochen:'Steckt Schläge ein, die andere umbringen würden.',zerbrechlich:'Der Körper hat zu viel abbekommen.'};
function tempTraits(m){return Object.entries(m.tend||{}).filter(([k,v])=>v.n>=TEND_TEMP&&!(m.traits||[]).includes(k)).map(([k])=>k)}
function allTraits(m){return[...(m.traits||[]),...tempTraits(m)]}
function bioAdd(m,t){(m.bio=m.bio||[]).push({d:S.day,t});if(m.bio.length>40)m.bio.splice(1,1)}
function addTend(m,k,notes){
  m.tend=m.tend||{};const opp=TEND_OPP[k]||[];
  for(const o of opp){const x=m.tend[o];if(x){x.n=Math.max(0,x.n-2);if(!x.n)delete m.tend[o]}}
  if((m.traits||[]).includes(k)){delete m.tend[k];return}
  const x=m.tend[k]=m.tend[k]||{n:0,d:S.day};const was=x.n;x.n++;x.d=S.day;const nm=TRAITS[k].name;
  if(x.n>=TEND_PERM){
    const lost=m.traits.filter(t=>opp.includes(t));m.traits=m.traits.filter(t=>!opp.includes(t));m.traits.push(k);delete m.tend[k];
    notes.push(`${m.name}: „${nm}“ ist jetzt dauerhaft${lost.length?' und ersetzt „'+lost.map(t=>TRAITS[t].name).join(', ')+'“':''}.`);
    bioAdd(m,TEND_BIO[k]+(lost.length?' Vom alten „'+lost.map(t=>TRAITS[t].name).join(', ')+'“ ist nichts mehr übrig.':''));chron(m.name+' ist nun „'+nm+'“.');
  }else if(was<TEND_TEMP&&x.n>=TEND_TEMP)notes.push(`${m.name} zeigt sich „${nm}“ (vorübergehend, ${x.n}/${TEND_PERM}).`);
  else if(x.n>TEND_TEMP)notes.push(`${m.name}: „${nm}“ festigt sich (${x.n}/${TEND_PERM}).`);
}
function tendDay(){for(const m of S.roster){if(!m.tend)continue;for(const[k,x]of Object.entries(m.tend)){if(S.day-x.d>=TEND_DECAY){x.n--;x.d=S.day;if(x.n<=0)delete m.tend[k]}}}}
const bsOf=u=>u.bs||(u.bs={fled:0,kills:0,att:0,lucky:0,badMiss:0,farHit:0,rHit:0,rMiss:0,dodge:0,dmg:0,front:0,idle:0,waver:0,downed:0,boss:null});
function battleDeeds(u,c,notes){
  const m=u.ref,b=bsOf(u),place=c.place?c.place:c.title,e=eff(m);
  if(b.fled){if(!(m.bio||[]).some(x=>x.t.startsWith('Floh')))bioAdd(m,`Floh bei ${place} zum ersten Mal in Panik vom Feind.`);addTend(m,'feige',notes)}
  else{if(b.front>=3)addTend(m,'mutig',notes);if(b.waver)addTend(m,'eisern',notes)}
  if(b.kills>=2){addTend(m,'blutdurstig',notes)}
  if(b.idle>=2&&!b.kills)addTend(m,'zoegerlich',notes);
  if(b.farHit>=2)addTend(m,'scharfaeugig',notes);
  if(b.rMiss>=3&&!b.rHit)addTend(m,'kurzsichtig',notes);
  if(b.badMiss>=2)addTend(m,'pechvogel',notes);
  else if(b.lucky||b.dodge>=3)addTend(m,'gluecklich',notes);
  if(b.downed)addTend(m,'zerbrechlich',notes);else if(b.dmg>=e.hpMax*.6)addTend(m,'harteknochen',notes);
  if(b.boss)bioAdd(m,`Erschlug ${b.boss} bei ${place}.`);
  const k0=m.kills-b.kills;
  if(k0===0&&b.kills)bioAdd(m,`Streckte bei ${place} den ersten Feind nieder${b.kills>1?' und hörte nicht bei einem auf':''}.`);
  for(const ms of[10,25,50])if(k0<ms&&m.kills>=ms)bioAdd(m,`Hat ${ms} Feinde erschlagen. In der Kompanie erzählt man sich davon.`);
  if(b.downed&&u.injury)bioAdd(m,`Wurde bei ${place} niedergestreckt und überlebte. Zurück blieb: ${u.injury.name}${u.injury.perm?' für immer':''}.`);
  else if(b.dmg>=e.hpMax*.6&&!b.downed)bioAdd(m,`Blutete bei ${place} aus vielen Wunden und stand trotzdem.`);
}
function storyHTML(m){
  const bio=m.bio||[];const last=bio.slice(-3);
  const line=x=>`<li><span class="num muted">Tag ${x.d}</span> ${esc(x.t)}</li>`;
  return `<div class="story"><p>${esc(m.story||'')}</p>${bio.length?`<ul class="bio">${last.map(line).join('')}</ul>`:''}${bio.length>3?`<details><summary>Ganze Geschichte (${bio.length} Einträge)</summary><ul class="bio">${bio.slice(0,-3).map(line).join('')}</ul></details>`:''}</div>`;
}
function finishBattle(outcome){
  B.over=true;B.busy=false;const c=B.contract,notes=[],fallen=[],ups=B.ups||[];
  const relNotes=[];if(outcome!=='loss')afterBattleRelations(B.units.filter(u=>u.side==='p'),relNotes);
  const deedNotes=[];for(const u of B.units.filter(u=>u.side==='p'&&(!u.dead||u.downed)&&outcome!=='loss'))battleDeeds(u,c,deedNotes);
  if(outcome==='win')for(const u of B.units.filter(u=>u.side==='p'&&!u.dead))jobBump(u,1,'wins');
  for(const u of B.units.filter(u=>u.side==='p'&&(!u.dead||u.downed))){if(outcome!=='loss')tatenCheck(u,outcome==='win',deedNotes);jobCheck(u.ref,deedNotes);praegCheck(u.ref,deedNotes);openNote(u.ref,deedNotes)}
  {const fs=B.units.filter(u=>u.side==='p'&&!u.dead&&isJob(u,'feldscher')&&jobRank(u,'feldscher'));if(fs.length&&outcome!=='loss'){const hb=8*Math.max(...fs.map(u=>jobRank(u,'feldscher')));B.units.filter(u=>u.side==='p'&&!u.dead).forEach(u=>u.hp=Math.min(u.hpMax,u.hp+hb));deedNotes.push(`Der Feldscher versorgt alle: +${hb} Leben.`)}}
  const grown=[];for(const u of B.units.filter(u=>u.side==='p'&&!u.dead)){const m=u.ref,was=B.avail[m.id]||0,now=availableCount(m);if(now>was)grown.push(m.name+': neues Talent im Baum freigeschaltet')}
  for(const u of B.units.filter(u=>u.side==='p')){
    const m=u.ref;
    if(u.dead&&(!u.downed||outcome==='loss')){fallen.push(m.name);S.roster=S.roster.filter(x=>x!==m);chron(m.name+' fiel bei '+c.place+'.')}
    else{m.hp=Math.max(1,Math.round(u.hp));gainXp(m,outcome==='win'?20:5,ups)}
  }
  const loot=[];
  if(outcome==='win'){
    S.gold+=c.reward;S.wins++;if(c.reward)notes.push(`${c.bandId?'Erbeutet':'Belohnung'}: +${c.reward} Gold`);
    const lg0=(S.legOwned||[]).length;
    if(c.crisisBoss)endCrisis(notes);
    if(c.bandId){const wb=S.bands.find(b=>b.id===c.bandId&&b.war);if(wb)warVictory(wb,notes)}
    if(c.vwar&&S.krieg[c.vwar])defeatVolk(c.vwar,notes);
    if(c.arena){S.renown=(S.renown||0)+5;notes.push('Das Publikum tobt. Ruhm +5.')}
    if(c.pq&&S.pq)pqWin(notes);
    if(c.story&&S.story)storyWin(notes);
    if(c.clash)clashWin(c,notes);
    if(c.travRob||c.travAtk)travBattleWin(c,notes);
    if(c.vquest&&S.vq[c.vquest]&&S.vq[c.vquest].stage===1){S.vq[c.vquest].stage=2;notes.push(`Bewährungsprobe „${S.vq[c.vquest].title}“ bestanden! Kehrt ${VOELKER[c.vquest].zur} der ${VOELKER[c.vquest].name} zurück.`);chron(`Probe „${S.vq[c.vquest].title}“ bestanden.`)}
    {const tier=FOE_TIER;if(c.poi){const p=(S.pois||[]).find(x=>x.id===c.poi);if(p){p.used=true;chron(p.name+' wurde geräumt.');if(p.type==='lager')S.bands=S.bands.filter(b=>b.crisis||hdist(b.c,b.r,p.c,p.r)>6)}const it=lootItem(tier+1);if(it){S.stash.push(it);loot.push('★ '+itemName(it))}}
      else if(tier>=1&&Math.random()<.2+tier*.08){const it=lootItem(tier);if(it){S.stash.push(it);loot.push('★ '+itemName(it))}}
      if(tier>=4&&Math.random()<.06)giveLegendary(notes)}
    if(c.faction&&c.diff>=3&&Math.random()<.15)giveLegendary(notes);if(c.bandId&&Math.random()<.05)giveLegendary(notes);
    {const got=()=>(S.legOwned||[]).length>lg0;const bossDown=B.units.some(u=>u.dead&&u.side!=='p'&&u.foe&&FOES[u.foe]&&FOES[u.foe].boss);const poi=c.poi&&(S.pois||[]).find(x=>x.id===c.poi);
     const ch=Math.max(bossDown?.12:0,poi&&poi.type==='hoehle'?.06:poi?.02:0,Math.min(.2,Math.max(0,(S.legDry||0)-25)*.02));
     if(!got()&&ch>0&&Math.random()<ch){giveLegendary(notes);if(got())notes.push(bossDown?'Der Anführer trug eine Legende bei sich.':poi&&poi.type==='hoehle'?'Tief in der Höhle lag etwas Altes.':'Unter der Beute glänzt etwas Besonderes.')}
     S.legDry=got()?0:(S.legDry||0)+1}
    if(c.bandId){S.bands=S.bands.filter(b=>b.id!==c.bandId);changeRep(nearestTown().faction,3,notes);S.renown+=2}else if(c.faction){S.active=null;changeRep(c.faction,12,notes);const rv=house(c.faction).rival;changeRep(rv,-4,notes);S.renown+=c.diff*5}else if(!c.event)S.active=null;
    for(const u of B.units.filter(u=>(u.side==='e'||u.side==='f')&&!u.weg302)){if(!WEAPONS[u.weapon].natural&&Math.random()<.25+lvlU('waffenkammer')*.1){S.stash.push({t:'w',k:u.weapon});loot.push(WEAPONS[u.weapon].name)}}
    chron(c.bandId?`${c.title} zerschlagen.`:`Auftrag „${c.title}“ für ${c.place} erfüllt. +${c.reward} Gold.`);
    if(S.bands.length<4)spawnBand();
  }else if(outcome==='retreat'){chron(`Rückzug vor ${c.title}.`);if(c.bandId){const bd=S.bands.find(b=>b.id===c.bandId);if(bd)bd.cool=6}else if(S.active&&!c.event)S.active.cool=1}
  else chron(`Die Kompanie wurde von ${c.title} aufgerieben.`);
  goalCheck(notes);save();
  const gameOver=!S.roster.length&&S.gold<70;
  const title=outcome==='win'?'Sieg':outcome==='retreat'?'Rückzug':'Niederlage';
  const resShow=()=>{showOverlay(`<h2>${title}</h2>
    <p class="muted">${esc(c.title)}${c.place?' bei '+esc(c.place):''} · ${B.round} Runden</p>
    <ul>${notes.map(n=>`<li>${esc(n)}</li>`).join('')||'<li>Kein Lohn.</li>'}</ul>
    ${loot.length?`<p><span class="label">Beute ins Lager</span><br>${loot.map(esc).join(', ')}</p>`:''}
    ${fallen.length?`<p><span class="label">Gefallen</span><br>${fallen.map(esc).join(', ')}</p>`:''}
    ${ups.length?`<p><span class="label">Aufstiege</span><br>${ups.map(esc).join('<br>')}</p>`:''}
    ${(B.injLog||[]).length?`<p><span class="label">Verletzungen</span><br>${B.injLog.map(esc).join('<br>')}</p>`:''}
    ${relNotes.length?`<p><span class="label">In der Kompanie</span><br>${relNotes.map(esc).join('<br>')}</p>`:''}
    ${grown.length?`<p><span class="label">Spielweise prägt</span><br>${grown.map(esc).join('<br>')}</p>`:''}
    ${deedNotes.length?`<p><span class="label">Charakter</span><br>${deedNotes.map(esc).join('<br>')}</p>`:''}
    ${gameOver?'':ptsHTML()}
    ${gameOver?`<p>Die Kompanie ist am Ende. Kein Mann, kein Gold.</p><button class="primary" id="ov-new">Neue Kompanie gründen</button>`:`<button class="primary" id="ov-back">Zur Weltkarte</button>`}`);
  const back=()=>{closeOverlay();B=null;showView('world');window.scrollTo({top:0})};
  const b1=$('ov-back');if(b1){b1.onclick=back;b1.focus()}
  const b2=$('ov-new');if(b2)b2.onclick=()=>{neuesSpielStarten()};
  if(!gameOver)ptsWire(resShow,back)};resShow();
}
function ptsNeed(m){return (m.points||0)>0||(m.tp&&availableCount(m))||canAdvance(m)||(m.lvl>=2&&m.job==='rekrut')}
function ptsHTML(){const ms=S.roster.filter(ptsNeed);if(!ms.length)return'';
  return `<div class="perks glow" style="margin:.5rem 0"><span class="label">Punkte verteilen</span>${ms.map(m=>`<div style="margin:.4rem 0"><div class="card-row"><b>${esc(m.name)}</b><span class="muted num">St. ${m.lvl}${m.points?' · '+m.points+' Steigerung'+(m.points>1?'en':''):''}${m.tp&&availableCount(m)?' · '+m.tp+' Talentpunkt'+(m.tp>1?'e':''):''}</span></div>${m.points?`<div class="perk-row">${Object.entries(PERKS).map(([k,p])=>`<button data-ppk="${k}" data-id="${m.id}">${p.n}</button>`).join('')}</div>`:''}<div class="perk-row">${m.tp&&availableCount(m)?`<button class="primary" data-ptree="${m.id}">Talentbaum</button>`:''}${canAdvance(m)||(m.lvl>=2&&m.job==='rekrut')?`<button data-pjob="${m.id}">Laufbahn wählen</button>`:''}</div></div>`).join('')}</div>`}
function ptsWire(again,back){const root=$('overlay-root');
  root.querySelectorAll('[data-ppk]').forEach(b=>b.onclick=()=>{const m=S.roster.find(x=>x.id==b.dataset.id);if(m&&m.points>0){PERKS[b.dataset.ppk].f(m);m.points--;save()}again()});
  root.querySelectorAll('[data-ptree]').forEach(b=>b.onclick=()=>{window.__afterTree=again;openTree(+b.dataset.ptree)});
  root.querySelectorAll('[data-pjob]').forEach(b=>b.onclick=()=>{back();campSel=+b.dataset.pjob;campTab='kompanie';sheetTab='laufbahn';sheetAnim=true;showView('camp')})}
function showOverlay(html,wide){$('overlay-root').innerHTML=`<div class="overlay" role="dialog" aria-modal="true"><div class="dialog${wide?' wide':''}">${html}</div></div>`}
function closeOverlay(){$('overlay-root').innerHTML=''}

/* --- Befehlstafel --- */
let retreatArm=false;
function apPips(u,cost){let s='';for(let i=0;i<Math.max(u.apMax,u.ap);i++){const on=i<u.ap;const c=on&&cost&&i>=u.ap-cost;s+=`<i class="${c?'cost':on?'on':''}"></i>`}return s}
function unitCard(u,cost){
  const w=WEAPONS[u.weapon],jb=u.side==='p'?JOBS[u.job]:null;
  return `<div class="unitcard ${team(u)!=='p'?'enemy':''}">
    <div class="merc-head">${u.ref&&portOf(u.ref)?smallFig(u.ref):''}<span class="fig small" ${u.ref&&portOf(u.ref)?'style="display:none"':''}>${figureSVG(u.ref?figOf(u.ref):{side:u.side,foe:u.foe,look:u.art305||u.name,pt:u.gfPt,job:u.job,weapon:u.weapon,armor:u.armorKey,race:u.foe&&FOES[u.foe].race})}</span><div class="who"><h3>${esc(u.name)}</h3><p class="sub">${u.side==='p'?(jb.name+' · Stufe '+u.lvl):'Feind · '+ARMORS[u.armorKey].name}</p></div></div>
    <div class="bars">${bar('hp','Leben',Math.round(u.hp),u.hpMax)}${bar('ar','Rüstung',Math.round(u.armor),u.armorMax)}</div>${u.ref?injChips(u.ref):''}
    <div class="card-row"><span class="label">Moral</span><span class="num" style="color:${mstate(u)[2]}">${Math.round(u.morale)} · ${mstate(u)[1]}</span></div>
    <div class="card-row"><span class="label">Aktionspunkte</span><span class="num">${u.ap}/${u.apMax}</span></div>
    <div class="ap">${apPips(u,cost)}</div>
    <p class="muted" style="font-size:.85rem">${w.name}: ${w.min}–${w.max} Schaden · ${apCost(u)} AP${wRange(u)>1?' · Reichweite '+wRange(u):''}${u.guard?' · Schildwall aktiv':''}</p>
  </div>`;
}
function renderPanel(){
  if(!B)return;if(B.setup){setupPanel();return}const u=active();if(!u)return;
  $('b-round').textContent='Runde '+B.round;
  const p=B.preview;let cost=0,tgt='';
  if(p&&p.type==='move'){cost=p.cost;const tt=tileAt(...unkey(p.k));tgt=`<p class="hint">Zielfeld: ${TILE_INFO[tt.t]}${tt.h?' · Höhe '+tt.h:''}</p>`}
  if(p&&p.type==='attack'){cost=p.ok?apCost(u,p.ab):0;const w=WEAPONS[u.weapon];const mult=(p.ab&&p.ab.mult||1)*hDmgMul(u,p.t);const dh=hDiff(u.c,u.r,p.t),rb=hRangeBonus(u,u.c,u.r,p.t);
    const hline=dh>0?`<p class="hgt up">▲ Höhenvorteil (${dh} Stufe${dh>1?'n':''}): +${10*dh} Treffer, +${10*dh} % Schaden${rb?', +'+rb+' Reichweite':''}</p>`:dh<0?`<p class="hgt down">▼ Angriff bergauf (${-dh} Stufe${dh<-1?'n':''}): ${10*dh} Treffer, ${10*dh} % Schaden</p>`:'';
    tgt=`<div class="target"><div class="card-row"><span>${esc(p.t.name)}</span><span class="num muted">Leben ${Math.round(p.t.hp)} · Rüstung ${Math.round(p.t.armor)}</span></div>
    <div class="card-row"><span class="big">${p.hc.chance} %</span><span class="num muted">${Math.round(w.min*mult)}–${Math.round(w.max*mult)} Schaden</span></div>
    <div class="mods">${p.hc.mods.map(([n,v])=>`<div><span>${esc(n)}</span><span class="num">${v>0&&n!=='Nahkampf'&&n!=='Fernkampf'?'+':''}${v}</span></div>`).join('')}</div>
    ${hline}
    ${p.ok?'':`<p class="hint">${canHit(u,u.c,u.r,p.t,p.ab)?'Zu wenig Aktionspunkte.':(typeof sichtGrund52==='function'&&sichtGrund52(u,p.t))?sichtGrund52(u,p.t)+'.':WEAPONS[u.weapon].ranged&&!has(u,'kalt')&&bedraengt(u,u.c,u.r)?'Bedrängt: Neben einem Feind kann nicht geschossen werden.':'Außer Reichweite.'}</p>`}</div>`}
  if(p&&(p.type==='heal'||p.type==='fx'))cost=abFor(u,B.mode).ap;
  if(p&&p.type==='fx')tgt=`<div class="target"><div class="card-row"><span>${esc(p.t.name)}</span><span class="num muted">${esc(abFor(u,B.mode).name)}</span></div>${p.ok?'':'<p class="hint">Außer Reichweite.</p>'}</div>`;
  const mine=u.side==='p'&&!B.busy;
  const aks=mine?mercAbils(u):[],ak=B.mode!=='attack'?B.mode:null,ab=ak&&abFor(u,ak);
  const abBtn=aks.map(k=>{const a=abFor(u,k);return `<button data-abil="${k}" class="${B.mode===k?'active':''}" ${abDisabled(u,k,a)?'disabled':''} title="${esc(a.desc)}">${a.name} (${a.ap} AP)</button>`}).join('');
  const hover=p&&p.t&&p.type!=='attack'?'':'';
  $('panel').innerHTML=`
    ${unitCard(u,cost)}
    ${mine?`<div class="actions">${abBtn}<button id="b-wait" ${u.waited||u.ap<u.apMax||B.idx>=B.order.length-1?'disabled':''}>Warten</button><button id="b-end" class="primary">Zug beenden</button></div>
      <p class="hint">${B.mode==='attack'?(matchMedia('(pointer:coarse)').matches?'Tippe ein Feld oder einen Feind zur Vorschau, tippe erneut zum Ausführen.':'Klicke ein Feld zum Bewegen, einen Feind zum Angreifen. Leertaste beendet den Zug.'):ab?(ab.target==='ally'?'Wähle einen Verbündeten für '+ab.name+'. Esc bricht ab.':'Wähle ein Ziel für '+ab.name+'. Esc bricht ab.'):''}</p>`
      :`<p class="hint">${u.side!=='p'?esc(u.name)+' ist am Zug …':'…'}</p>`}
    ${tgt}
    <div><span class="label">Zugfolge</span><div class="order">${B.order.map((x,i)=>`<span class="${x.side} ${i===B.idx?'now':''} ${i<B.idx||x.dead?'done':''}">${esc(x.side==='p'?x.name.split(' ')[0]:x.name)}</span>`).join('')}</div></div>
    <div class="log">${B.log.slice(0,14).map(l=>`<span class="${l.cls}">${esc(l.t)}</span>`).join('')}</div>
    <div><button class="danger" id="b-retreat" ${mine?'':'disabled'}>${retreatArm?'Wirklich zurückziehen? Kein Lohn.':'Rückzug'}</button></div>`;
  const q=id=>$(id);
  if(q('b-end'))q('b-end').onclick=()=>{retreatArm=false;endTurn()};
  if(q('b-wait'))q('b-wait').onclick=()=>{retreatArm=false;waitTurn()};
  $('panel').querySelectorAll('[data-abil]').forEach(b=>b.onclick=()=>{const k=b.dataset.abil,a=abFor(u,k);if(a.target==='self')return useSelf(u,k);B.mode=B.mode===k?'attack':k;B.preview=null;renderPanel()});
  if(q('b-retreat'))q('b-retreat').onclick=()=>{if(!retreatArm){retreatArm=true;renderPanel();return}retreatArm=false;finishBattle('retreat')};
}

/* --- Zeichnen --- */
function hexPath(ctx,x,y,s){ctx.beginPath();for(let i=0;i<6;i++){const a=Math.PI/180*(60*i-30);ctx[i?'lineTo':'moveTo'](x+s*Math.cos(a),y+s*Math.sin(a))}ctx.closePath()}
function mulberry(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const BIOMES={
  ebene:{name:'Ebene',icon:'☀',ground:['#5d7238','#6a8040','#4e6230','#7f9448'],high:['#7a8a46','#8b9a52'],forest:'#3f5229',light:'rgba(255,226,160,.10)',grade:'rgba(255,220,150,.04)',amb:'pollen',
    hint:'Offenes Gelände. Wenig Deckung, Hügel sind Gold wert.'},
  wald:{name:'Wald',icon:'♣',ground:['#3c4a28','#46552e','#323e21','#59693a'],high:['#56603a','#636d42'],forest:'#26331a',light:'rgba(200,230,150,.08)',grade:'rgba(10,30,10,.18)',amb:'leaves',
    hint:'Dichter Wald. Bäume schützen vor Pfeilen, Sicht und Wege sind eng.'},
  huegel:{name:'Hügelland',icon:'▲',ground:['#7a7247','#867c50','#6a613c','#9a8e5e'],high:['#9a8c5c','#a99b68'],forest:'#4b5330',light:'rgba(255,215,150,.12)',grade:'rgba(120,80,30,.06)',amb:'dust',
    hint:'Viele Anhöhen. Wer oben steht, trifft besser.'},
  sumpf:{name:'Sumpf',icon:'≈',ground:['#465540','#505f48','#3a4736','#5f6c50'],high:['#5d6849','#687352'],forest:'#2c3a28',light:'rgba(190,220,200,.06)',grade:'rgba(40,70,60,.16)',amb:'fog',
    hint:'Morast kostet 4 AP und macht verwundbar. Feste Inseln sind wertvoll.'},
};
const TILE_INFO={gras:'Gras: 2 AP',wald:'Wald: 3 AP, −10 für Pfeile aufs Ziel',huegel:'Anhöhe: 3 AP, von oben je Stufe +10 Treffer, +10 % Schaden, Schützen +1 Reichweite',fels:'Fels: unpassierbar',sumpf:'Morast: 4 AP, Ziel −5 Abwehr, Angreifer −5'};
function biomeOf(){return BIOMES[B.biome]||BIOMES.ebene}
function rr(g,x,y,rx,ry,c0,c1,lx=-.35,ly=-.45){if(!isFinite(x)||!isFinite(y)||!isFinite(rx)||!isFinite(ry))return;rx=Math.max(.5,rx);ry=Math.max(.5,ry);const gr=g.createRadialGradient(x+rx*lx,y+ry*ly,1,x,y,Math.max(rx,ry)*1.1);gr.addColorStop(0,c0);gr.addColorStop(1,c1);g.fillStyle=gr;g.beginPath();g.ellipse(x,y,rx,ry,0,0,7);g.fill()}
function drawTree(g,x,y,s,rnd,bio){
  g.fillStyle='rgba(0,0,0,.32)';g.beginPath();g.ellipse(x+s*.45,y+s*.12,s*1.0,s*.36,0,0,7);g.fill();
  const conifer=bio==='wald'?rnd()<.55:bio==='sumpf'?rnd()<.2:rnd()<.35;const dead=bio==='sumpf'&&rnd()<.35;
  g.fillStyle='#3b2a1a';g.fillRect(x-s*.08,y-s*.55,s*.16,s*.6);
  if(dead){g.strokeStyle='#4a3a2a';g.lineWidth=s*.12;g.lineCap='round';g.beginPath();g.moveTo(x,y);g.lineTo(x,y-s*1.4);g.moveTo(x,y-s*.8);g.lineTo(x+s*.45,y-s*1.2);g.moveTo(x,y-s*1.05);g.lineTo(x-s*.4,y-s*1.4);g.stroke();return}
  if(conifer){
    for(let i=0;i<3;i++){const yy=y-s*(.35+i*.42),w=s*(.82-i*.2);g.beginPath();g.moveTo(x,yy-s*.62);g.quadraticCurveTo(x+w*.4,yy-s*.2,x+w,yy);g.quadraticCurveTo(x,yy+s*.08,x-w,yy);g.quadraticCurveTo(x-w*.4,yy-s*.2,x,yy-s*.62);g.closePath();
      const gr=g.createLinearGradient(x-w,yy-s*.6,x+w,yy);gr.addColorStop(0,'#5a7a42');gr.addColorStop(1,'#1a2916');g.fillStyle=gr;g.fill();g.strokeStyle='rgba(10,14,8,.45)';g.lineWidth=.8;g.stroke()}
  }else{
    const hue=bio==='huegel'?['#8a9550','#2d351a']:bio==='sumpf'?['#6a7f4e','#1f2b1b']:['#74964a','#1e2e19'];
    const pts=[[-.38,-.72,.52],[.38,-.78,.52],[0,-1.12,.6],[0,-.62,.5],[-.15,-.95,.45]];
    for(const[dx,dy,r]of pts){rr(g,x+dx*s,y+dy*s,r*s,r*s*.9,hue[0],hue[1]);}
    g.fillStyle='rgba(255,250,200,.12)';g.beginPath();g.ellipse(x-s*.2,y-s*1.25,s*.3,s*.16,-.4,0,7);g.fill();
  }
}
function drawRock(g,x,y,s,rnd){
  g.fillStyle='rgba(0,0,0,.35)';g.beginPath();g.ellipse(x+s*.3,y+s*.22,s*1.05,s*.4,0,0,7);g.fill();
  const n=8,pts=[];for(let i=0;i<n;i++){const a=Math.PI*2*i/n,rad=s*(.78+rnd()*.3);pts.push([x+Math.cos(a)*rad,y+Math.sin(a)*rad*.68-s*.25])}
  g.beginPath();pts.forEach((p,i)=>g[i?'lineTo':'moveTo'](...p));g.closePath();
  const gr=g.createLinearGradient(x-s,y-s,x+s,y+s*.5);gr.addColorStop(0,'#b2b3a6');gr.addColorStop(.45,'#7a7b70');gr.addColorStop(1,'#393a33');g.fillStyle=gr;g.fill();g.strokeStyle='rgba(20,20,16,.8)';g.lineWidth=1;g.stroke();
  g.fillStyle='rgba(120,150,80,.45)';g.beginPath();g.ellipse(x-s*.25,y-s*.55,s*.35,s*.14,-.3,0,7);g.fill();
}
function drawBush(g,x,y,s,bio){g.fillStyle='rgba(0,0,0,.25)';g.beginPath();g.ellipse(x+s*.2,y+s*.1,s*.8,s*.25,0,0,7);g.fill();
  for(const[dx,dy]of[[-.35,-.15],[.3,-.18],[0,-.38]])rr(g,x+dx*s,y+dy*s,s*.42,s*.36,bio==='huegel'?'#8a9450':'#6d8a45','#25331c')}
function drawReeds(g,x,y,s,rnd){g.lineCap='round';for(let i=0;i<6;i++){const dx=(rnd()-.5)*s,h=s*(.6+rnd()*.6);g.strokeStyle=rnd()<.5?'#7f8a55':'#5d6a3e';g.lineWidth=1.2;g.beginPath();g.moveTo(x+dx,y);g.quadraticCurveTo(x+dx+s*.1,y-h*.6,x+dx+(rnd()-.5)*s*.3,y-h);g.stroke();
  if(rnd()<.4){g.fillStyle='#5a3e26';g.beginPath();g.ellipse(x+dx+(rnd()-.5)*2,y-h*.85,1.6,3.4,0,0,7);g.fill()}}}
