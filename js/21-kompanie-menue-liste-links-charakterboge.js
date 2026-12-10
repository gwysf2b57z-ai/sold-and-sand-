'use strict';
/* Sold und Stahl – Kompanie-Menü: Liste links, Charakterbogen rechts (Teil 21, Reihenfolge zählt) */
/* ================= Kompanie-Menü: Liste links, Charakterbogen rechts ================= */
let campSel=null,sheetTab='werte',sheetAnim=true;
const STAT_SCALE={hp:150,armor:320,ms:110,rs:110,md:50,rd:50,init:170};
function statRow(lbl,v,max,cls,extra){const p=clamp(v/max*100,0,100);return `<div class="srow ${cls||''}"><span class="slbl">${lbl}</span><span class="strack"><i style="width:${p}%"></i></span><span class="sval num">${v}${extra||''}</span></div>`}
function xpRing(m){const p=clamp(m.xp/xpNeed(m.lvl),0,1),C=2*Math.PI*21;return `<span class="medal" title="Erfahrung ${m.xp}/${xpNeed(m.lvl)}"><svg viewBox="0 0 50 50"><circle cx="25" cy="25" r="21" fill="none" stroke="#120c07" stroke-width="5"/><circle cx="25" cy="25" r="21" fill="none" stroke="url(#xpg)" stroke-width="4" stroke-linecap="round" stroke-dasharray="${C*p} ${C}" transform="rotate(-90 25 25)"/><defs><linearGradient id="xpg"><stop offset="0" stop-color="#8a6424"/><stop offset="1" stop-color="#f3d68a"/></linearGradient></defs></svg><b class="num">${m.lvl}</b><small>Stufe</small></span>`}
function jobEmblem(j,size){const c=JOBCOL[j]||'#555';const g=JOBS[j]&&JOBS[j].glyph?glyphSVG(JOBS[j].glyph,shade(c,.5)):(badgeSVG(j)||'');const t3=JOBS[j]&&JOBS[j].tier===3;
  return `<span class="emblem ${t3?'gold':''}" style="--jc:${c};width:${size||34}px;height:${size||34}px" title="${esc(JOBS[j].name)}"><svg viewBox="2 42 20 20">${JOBS[j].glyph?g:''}</svg></span>`}
function rentry(m,dep){const e=eff(m),hp=clamp(m.hp/e.hpMax*100,0,100);const alert=(m.points||0)+(m.tp&&availableCount(m)?1:0)+(canAdvance(m)?1:0);
  return `<button class="rentry ${m.id===campSel?'on':''} ${m.deployed?'':'reserve'}" data-act="sel" data-id="${m.id}" style="--jc:${JOBCOL[m.job]}">
    ${smallFig(m)}
    <span class="rinfo"><b>${esc(m.name)}</b><small>${JOBS[m.job].name} · St. ${m.lvl}</small><span class="rhp"><i style="width:${hp}%"></i></span></span>
    <span class="rflags">${m.deployed?'<span class="dep-dot" title="Im Einsatz">⚔</span>':'<span class="dep-dot off" title="In Reserve">⛺</span>'}${alert?`<span class="badge">${alert}</span>`:''}</span></button>`}
function slotHTML(m,slot){const it=slot==='w'?{t:'w',k:m.weapon}:slot==='a'?{t:'a',k:m.armor}:m.trinket?{t:'t',k:m.trinket}:null;const n={w:'Waffe',a:'Rüstung',t:'Beigabe'}[slot];
  const has=S.stash.some(i=>i.t===slot);
  return `<button class="slot s-${slot} ${has?'more':''}" data-act="equip" data-slot="${slot}" data-id="${m.id}" title="${n} wechseln">${it?itemIcon(it):'<span class="ic empty"></span>'}<span class="slot-l"><small>${n}</small><b>${it?esc(itemDef(it).name):'– leer –'}</b>${it?`<em>${esc(itemStats(it))}</em>`:''}</span>${has?'<span class="slot-more" title="Andere Gegenstände im Lager">+</span>':''}</button>`}
function sheetHTML(m,dep){
  const e=eff(m),w=WEAPONS[m.weapon],T=JOB_TRIALS[m.job];
  const tabs=[['werte','Werte',m.points?m.points:0],['laufbahn','Laufbahn',canAdvance(m)||(m.lvl>=2&&m.job==='rekrut')?'!':0],['wesen','Wesen',0],['geschichte','Geschichte',0]];
  let pane='';
  if(sheetTab==='werte')pane=`<div class="stat-grid">
      ${statRow('Leben',m.hp,STAT_SCALE.hp,'hp',' / '+e.hpMax)}${statRow('Rüstung',e.armor,STAT_SCALE.armor,'ar')}
      ${statRow('Nahkampf',e.ms,STAT_SCALE.ms)}${statRow('Fernkampf',e.rs,STAT_SCALE.rs)}
      ${statRow('Abwehr Nahkampf',e.md+(w.mdef||0),STAT_SCALE.md)}${statRow('Abwehr Fernkampf',e.rd+(w.rdef||0),STAT_SCALE.rd)}
      ${statRow('Initiative',e.init,STAT_SCALE.init)}${statRow('Aktionspunkte',e.ap,12,'ap')}
      ${statRow('Moral',baseMorale(m),100,'mo')}</div>
    <div class="sheet-facts"><span><small>Sold</small><b class="num">${m.wage}</b></span><span><small>Siege</small><b class="num">${m.kills||0}</b></span><span><small>Erfahrung</small><b class="num">${m.xp}/${xpNeed(m.lvl)}</b></span></div>
    ${m.points?`<div class="perks glow"><div class="perk-top"><span class="perk-pt">${portOf(m)?ptImg(m):figureSVG(figOf(m),true)}</span><div class="perk-who"><b>${esc(m.name)}</b><small>Stufe ${m.lvl} erreicht</small><span class="label">Steigerung wählen · ${m.points} offen</span></div></div><div class="perk-row">${Object.entries(PERKS).map(([k,p])=>`<button data-act="perk" data-k="${k}" data-id="${m.id}">${p.n}</button>`).join('')}</div></div>`:''}
    <button data-act="tree" data-id="${m.id}" class="${m.tp&&availableCount(m)?'primary':''} wide">Talentbaum${m.tp?` · ${m.tp} Punkt${m.tp>1?'e':''}`:''}</button>`;
  if(sheetTab==='laufbahn'){
    const line=lineOf(m).filter(j=>j!=='rekrut');
    const chain=line.length?`<div class="chain">${line.map((j,i)=>`${i?'<span class="chain-sep"></span>':''}<span class="chain-it">${jobEmblem(j,42)}<b>${JOBS[j].name}</b><small>${TIER_LBL[jobTier(j)]} · Rang ${RANK_N[(m.jrank||{})[j]||0]||'–'}</small></span>`).join('')}${jobTier(m.job)<3?`<span class="chain-sep dim"></span><span class="chain-it dim"><span class="emblem q">?</span><b>${jobTier(m.job)===2?'Meister':'Fortgeschritten'}</b><small>ab Rang III</small></span>`:''}</div>`:'';
    const lean=styleLean(m);
    const pickBase=!(m.path||[]).length?`<span class="label">Wohin der Spielstil führt</span><p class="hint">Laufbahnen öffnen sich durch das, was im Kampf tatsächlich getan wird. Alles zählt immer mit, auch Ränge bauen auf früheren Taten auf.${m.lvl<2?' Wählbar ab Stufe 2.':''}</p><div class="job-pick">${Object.keys(UNLOCK).map(k=>{const U=UNLOCK[k],v=unlockVal(m,k),op=v>=U.need,can=op&&m.lvl>=2;return `<button class="jp ${k===m.job?'on':''} ${op?'':'locked'} ${k===lean&&k!==m.job?'lean':''}" data-act="setjob" data-k="${k}" data-id="${m.id}" style="--jc:${JOBCOL[k]}" ${can&&k!==m.job?'':'disabled'} title="${esc(JOBS[k].desc)}">${jobEmblem(k,30)}<span class="jp-t"><span>${JOBS[k].name}${k===lean?' <em>passt</em>':''}</span><small>${op?(k===m.job?'aktiv':can?'offen · antippen zum Wechseln':'offen'):`${Math.floor(v)}/${U.need} ${esc(U.label)}`}</small><span class="jp-bar"><i style="width:${clamp(v/U.need*100,0,100)}%"></i></span></span></button>`}).join('')}</div>`:'';
    const abil=mercAbils(m).map(k=>{const a=abFor(m,k),own=ABIL_OWNER[k]||Object.keys(JOBS).find(j=>JOBS[j].ability===k)||'rekrut';return `<div class="abil-card">${jobEmblem(own,36)}<div><b>${a.name}</b> <span class="ap-pill num">${a.ap} AP</span><p>${esc(a.desc)}</p></div></div>`}).join('');
    pane=`${chain}${canAdvance(m)?`<button class="primary wide pulse" data-act="advance" data-id="${m.id}">${jobTier(m.job)===1?'Fortgeschrittene Laufbahn wählen':'Meisterlaufbahn wählen'}</button>`:''}${jobTrialHTML(m)}${abil?`<span class="label">Fähigkeiten</span><div class="abil-list">${abil}</div>`:''}${pickBase}`;
  }
  if(sheetTab==='wesen'){const any=traitChips(m)+praegHTML(m)+injChips(m)+relChips(m);
    pane=`<span class="label">Charakterzüge</span>${traitChips(m)}<span class="label">Prägungen</span>${praegHTML(m)||'<p class="hint">Noch keine. Prägungen entstehen verdeckt aus dem, was im Kampf wirklich getan wird.</p>'}
      ${injChips(m)?'<span class="label">Verletzungen</span>'+injChips(m):''}${relChips(m)?'<span class="label">Beziehungen</span>'+relChips(m):''}<span class="label">Talentpunkte · Kämpfe und Taten</span>${tatenHTML(m)}${mercTitle(m)?`<p class="title-tag">${esc(mercTitle(m))}</p>`:''}`}
  if(sheetTab==='geschichte')pane=`${storyHTML(m)}`;
  return `<section class="sheet ${sheetAnim?'anim':''}" style="--jc:${JOBCOL[m.job]}">
    <header class="sheet-head">${xpRing(m)}<div class="sh-who"><h2>${esc(m.name)}</h2><p>${BGS[m.bg].name} · <span class="jn">${JOBS[m.job].name}</span>${mercTitle(m)?` · <em>${esc(mercTitle(m))}</em>`:''}</p>${raceLine(m)}</div>
      <label class="toggle" title="Im Einsatz"><input type="checkbox" data-act="deploy" data-id="${m.id}" ${m.deployed?'checked':''} ${!m.deployed&&dep>=MAX_DEP?'disabled':''}><span class="tg"><i></i></span><small>${m.deployed?'Im Einsatz':'Reserve'}</small></label></header>
    <div class="sheet-body">
      <div class="doll"><div class="stage${portOf(m)?' has-pt':''}">${portOf(m)?`<span class="pframe">${ptImg(m)}${typeof rangStufe==='function'?`<span class="fz-rang ${RANGSTUFEN[rangStufe(m.lvl)].k}">${RANGSTUFEN[rangStufe(m.lvl)].name}</span>`:''}</span><span class="minifig">${figureSVG(figOf(m),true)}</span>`:`<span class="aura"></span><span class="bigfig">${figureSVG(figOf(m),true)}</span><span class="plinth"></span>`}</div>
        <div class="slots">${slotHTML(m,'w')}${slotHTML(m,'a')}${slotHTML(m,'t')}</div>
        <p class="muted num wline">${w.name}${m.wq?' +'+m.wq:''}: ${Math.round(w.min*(1+.1*(m.wq||0)))}–${Math.round(w.max*(1+.1*(m.wq||0)))} Schaden · ${apCost(m)} AP${wRange(m)>1?' · Reichweite '+wRange(m):''}</p></div>
      <div class="sheet-main"><nav class="subtabs">${tabs.map(([k,n,c])=>`<button class="${k===sheetTab?'on':''}" data-act="stab" data-tab="${k}">${n}${c?`<span class="badge">${c}</span>`:''}</button>`).join('')}</nav>
        <div class="sheet-pane">${pane}</div></div>
    </div>
    <footer class="sheet-foot"><button class="danger" data-act="dismiss" data-id="${m.id}">${dismissArm===m.id?'Wirklich entlassen?':'Entlassen'}</button></footer>
  </section>`;
}
function barracksHTML(dep){
  if(!S.roster.length)return '<p class="muted">Keine Leute mehr. Wirb neue an.</p>';
  if(!S.roster.some(m=>m.id===campSel))campSel=S.roster[0].id;const m=S.roster.find(x=>x.id===campSel);
  const html=`<div class="barracks"><aside class="rlist">${S.roster.map(x=>rentry(x,dep)).join('')}<div class="rlist-foot"><span class="muted num">${S.roster.length}/${MAX_ROSTER} Leute · ${dep}/${MAX_DEP} im Einsatz</span><span class="muted num">Sold ${wagesPerDay()} / Tag</span></div></aside>${sheetHTML(m,dep)}</div>`;
  sheetAnim=false;return html;
}
function itemDiff(it,cur){const d=itemDef(it),c=cur&&itemDef(cur);const out=[];const add=(n,v,unit='',inv)=>{if(!v)return;const good=inv?v<0:v>0;out.push(`<span class="diff ${good?'up':'down'}">${v>0?'+':''}${Math.round(v*10)/10}${unit} ${n}</span>`)};
  if(it.t==='w'&&c){add('Ø Schaden',(d.min+d.max)/2-(c.min+c.max)/2);add('Treffer',(d.hit||0)-(c.hit||0));add('AP',d.ap-c.ap,'',true);add('Reichweite',d.range-c.range);add('gg. Rüstung',Math.round((d.armor-c.armor)*100),' %')}
  if(it.t==='a'&&c){add('Rüstung',d.val-c.val);add('Ini',d.init-c.init)}
  if(it.t==='t'){const cf=c?c.fx:{};for(const k of new Set([...Object.keys(d.fx),...Object.keys(cf)])){const v=(d.fx[k]||0)-(cf[k]||0);if(k==='dmg'||k==='xp')add(k==='dmg'?'Schaden':'Erfahrung',Math.round(v*100),' %');else add(FX_N[k],v)}}
  return out.join('')}
function openEquip(id,slot){
  const m=S.roster.find(x=>x.id===id);if(!m)return;const cur=slot==='w'?{t:'w',k:m.weapon}:slot==='a'?{t:'a',k:m.armor}:m.trinket?{t:'t',k:m.trinket}:null;
  const keys=[...new Set(S.stash.filter(i=>i.t===slot).map(i=>i.k))];const n={w:'Waffe',a:'Rüstung',t:'Beigabe'}[slot];
  const cards=keys.map(k=>{const it={t:slot,k},cnt=S.stash.filter(i=>i.t===slot&&i.k===k).length;return `<div class="eq-card t${itemTier(it)}">${itemIcon(it)}<div class="eq-b"><b>${itemDef(it).legendary?'★ ':''}${esc(itemDef(it).name)}${cnt>1?` <small>×${cnt}</small>`:''}</b><span class="istat">${esc(itemStats(it))}</span>${itemDef(it).lore?`<span class="muted" style="display:block;font-style:italic;margin-top:3px;font-size:.82em;line-height:1.3;text-transform:none;letter-spacing:0;font-variant:normal">${esc(itemDef(it).lore)}</span>`:''}<div class="diffs">${itemDiff(it,cur)}</div></div><button class="primary" data-eq="${k}">Anlegen</button></div>`}).join('');
  showOverlay(`<span class="label">${esc(m.name)} · ${n}</span><h2>${n} wählen</h2>
    ${cur?`<div class="eq-card cur t${itemTier(cur)}">${itemIcon(cur)}<div class="eq-b"><small>Angelegt</small><b>${esc(itemDef(cur).name)}</b><span class="istat">${esc(itemStats(cur))}</span></div>${slot==='t'?'<button data-eq="">Ablegen</button>':''}</div>`:''}
    <div class="eq-grid">${cards||`<p class="muted">Keine ${n==='Waffe'?'Waffen':n==='Rüstung'?'Rüstungen':'Beigaben'} im Lager. Im Zeughaus einer Stadt gibt es Nachschub.</p>`}</div>
    <button id="eq-x">Schließen</button>`,true);
  $('eq-x').onclick=closeOverlay;
  document.querySelectorAll('[data-eq]').forEach(b=>b.onclick=()=>{equipItem(m,slot,b.dataset.eq||null);closeOverlay();save();renderCamp()});
}
function equipItem(m,slot,nk){
  if(slot==='t'){const old=m.trinket;if(nk){const i=S.stash.findIndex(x=>x.t==='t'&&x.k===nk);if(i<0)return;S.stash.splice(i,1)}if(old)S.stash.push({t:'t',k:old});m.trinket=nk;return}
  const act=slot==='w'?'weapon':'armor',qk=slot==='w'?'wq':'aq',old=m[act],oq=m[qk]||0;let i=-1;S.stash.forEach((x,j)=>{if(x.t===slot&&x.k===nk&&(i<0||(x.q||0)>(S.stash[i].q||0)))i=j});if(i<0)return;
  const nw=S.stash.splice(i,1)[0];if(!(slot==='a'&&old==='kleidung'))S.stash.push(oq?{t:slot,k:old,q:oq}:{t:slot,k:old});m[act]=nk;m[qk]=nw.q||0;m.hp=Math.min(m.hp,eff(m).hpMax);
}

JOBS.schildtraeger.glyph='shield';JOBS.haudegen.glyph='swords';JOBS.schuetze.glyph='arrows';JOBS.feldscher.glyph='cross';
function renderCamp(){
  renderPurse();
  const dep=S.roster.filter(m=>m.deployed).length;
  const roster=barracksHTML(dep);
  const T=townHere();
  const contracts=(T?T.contracts:[]).map((c,i)=>`<div class="card">
      <div class="card-row"><h3>${esc(c.title)}</h3><span class="skulls" title="Gefahr ${c.diff} von 5">${'✠'.repeat(c.diff)}<span class="muted">${'✠'.repeat(Math.max(0,5-c.diff))}</span></span></div>
      <p class="muted">${esc(c.text)}</p>
      <div class="card-row"><span class="num">${Math.round(c.reward*rewMult(T.faction))} Gold · Ziel ${travelLabel(S.party,c.target)} entfernt</span>
      <button class="primary" data-act="contract" data-i="${i}" ${S.active||(S.rep[T.faction]||0)<=-40?'disabled':''}>Annehmen</button></div></div>`).join('')+(S.active?`<p class="hint">Du hast bereits einen Auftrag: ${esc(S.active.title)}. Erledige ihn zuerst.</p>`:'')||'<p class="muted">Keine Aufträge mehr. Schau in ein paar Tagen wieder vorbei.</p>';
  const recruits=(T?T.recruits:[]).map((m,i)=>{const e=eff(m);return `<div class="card">
      <div class="card-row"><div class="merc-head">${smallFig(m)}<div><h3>${esc(m.name)}</h3><p class="sub">${BGS[m.bg].name} · ${WEAPONS[m.weapon].name}</p></div></div>
      <button data-act="hire" data-i="${i}" ${S.gold<px(m.price,T)||S.roster.length>=MAX_ROSTER?'disabled':''}>Anwerben <span class="num">${px(m.price,T)}</span></button></div>
      <p class="story">${esc(m.story||'')}</p><p class="hint">Stärke: ${esc(BGS[m.bg].pro)} · Schwäche: ${esc(BGS[m.bg].con)}</p>${traitChips(m)}<p class="num muted" style="font-size:.82rem">Leben ${e.hpMax} · NK ${e.ms} · FK ${e.rs} · Abw ${e.md}/${e.rd} · Ini ${e.init} · Sold ${m.wage}</p></div>`}).join('')||'<p class="muted">Niemand mehr da. Nach dem nächsten Auftrag kommen neue Leute.</p>';
  const shopTier=T?Math.min(4,dangerAt(T.c,T.r)+Math.floor((tsz(T)-1)/2)):0;
  const stock=T?shopStock(T,shopTier):[];
  const buyCard=it=>{const p=buyPrice(it,T);return itemCard(it,p,`<button data-act="buy" data-t="${it.t}" data-k="${it.k}" ${S.gold<p?'disabled':''}>Kaufen</button>`)};
  const shopW=stock.filter(i=>i.t==='w').map(buyCard).join(''),shopA=stock.filter(i=>i.t==='a').map(buyCard).join(''),shopT=stock.filter(i=>i.t==='t').map(buyCard).join('');
  const stash=S.stash.map((it,i)=>itemCard(it,sellPrice(it,T),`<button data-act="keep" data-i="${i}" title="Sperren">${it.keep?'🔒':'🔓'}</button><button data-act="sell" data-i="${i}" ${T&&!it.keep?'':'disabled'}>Verkaufen</button>`)).join('');
  const nPts=S.roster.reduce((a,m)=>a+(m.points||0)+(m.tp&&availableCount(m)?1:0),0);
  const TABS=[['kompanie','Kompanie',nPts],...(T?[['stadt','Stadt',0]]:[]),['auftraege','Anschlagbrett',T&&!S.active?T.contracts.length:0],['werber',T&&hasG(T,'taverne')?'Taverne':'Werber',T?T.recruits.length:0],['zeughaus',T?'Zeughaus':'Tross',0],['lager','Lager & Ausbau',0],['erzfeinde','Erzfeinde',typeof nemBadge==='function'?nemBadge():0],['chronik','Chronik',0]];
  if(!TABS.some(x=>x[0]===campTab))campTab='kompanie';
  const tabBar=`<nav class="tabs" role="tablist">${TABS.map(([k,n,c])=>`<button role="tab" aria-selected="${k===campTab}" class="tab ${k===campTab?'on':''}" data-act="tab" data-tab="${k}">${n}${c?`<span class="badge">${c}</span>`:''}</button>`).join('')}</nav>`;
  const away=`<section class="sec"><h2>Unterwegs</h2><p class="muted">Anwerben, Handel und neue Aufträge gibt es nur in Städten. Ausrüstung tauschen und Steigerungen wählen geht überall.</p></section>`;
  const panes={
    kompanie:`<section class="sec"><div class="sec-head"><h2 class="crest-h"><button class="crest-btn" type="button" data-act="wappen" title="Wappen gestalten">${crestSVG(S.crest||CREST0)}</button>Die Kompanie</h2><span class="muted">${S.roster.length}/${MAX_ROSTER} Leute · ${dep}/${MAX_DEP} im Einsatz</span></div>
        ${kasseHTML()}
        ${roster}
        <div class="card-row"><span class="muted">Rasten heilt alle um 15 Leben und kostet einen Tag Sold (${wagesPerDay()} Gold).</span><button data-act="rest" ${S.roster.length?'':'disabled'}>Einen Tag rasten</button></div>
        <div class="card-row"><span class="muted">Aufstellung vor dem Kampf: ${S.formAuto?'wird übersprungen, die letzte wird übernommen':'wird jedes Mal angezeigt (letzte ist vorgewählt)'}.</span><button data-act="formauto">${S.formAuto?'Aufstellung wieder zeigen':'Aufstellung überspringen'}</button></div></section>`,
    auftraege:T?`<section class="sec"><div class="sec-head"><h2>Anschlagbrett</h2><span class="muted">${esc(T.name)}</span></div>${S.active?`<div class="card active-c"><span class="label">Laufender Auftrag</span><h3>${esc(S.active.title)}</h3><p class="muted">${esc(S.active.text)}</p></div>`:''}<div class="grid-cards">${contracts}</div>${typeof nemQuestHTML==='function'?nemQuestHTML(T):''}</section>`:away,
    stadt:T?stadtPane(T):away,
    werber:T&&!hasG(T,'taverne')?`<section class="sec"><h2>Keine Taverne</h2><p class="muted">In diesem ${esc(TSIZE[tsz(T)])} gibt es keine Taverne. Hier lässt sich niemand anwerben.</p></section>`:T?`<section class="sec"><div class="sec-head"><h2>Taverne</h2><span class="muted">${S.roster.length}/${MAX_ROSTER} Plätze belegt</span></div><div class="grid-cards">${recruits||'<p class="muted">Heute sucht niemand Arbeit.</p>'}</div></section>`:away,
    zeughaus:`<section class="sec"><div class="sec-head"><h2>${T?'Zeughaus':'Tross'}</h2><span class="muted num">${S.gold} Gold</span></div><div class="ishop">${T?`${hasG(T,'schmied')?`<span class="label h">Waffen · Waffenschmied</span>${shopW}`:'<span class="muted h">Kein Waffenschmied in diesem Ort.</span>'}${hasG(T,'plattner')?`<span class="label h">Rüstungen · Plattner</span>${shopA}`:'<span class="muted h">Kein Plattner in diesem Ort.</span>'}${hasG(T,'haendler')?`<span class="label h">Beigaben · Markt</span>${shopT||'<span class="muted h">Heute keine Beigaben im Angebot.</span>'}`:''}`:''}
        <span class="label h">Lager (Verkauf zu ${Math.round(sellRate(T)*100)} %)</span>${T&&(S.stash.length||S.autoSell)?`<div class="h card-row"><button data-act="sellall">Alles verkaufen (${sellAllValue(T)} Gold)</button><button data-act="autosell" class="${S.autoSell?'primary':''}">Auto-Verkauf: ${S.autoSell?'an':'aus'}</button></div><p class="hint h">Legendäre und mit 🔒 gesperrte Stücke werden nie verkauft.</p>`:''}${stash||'<span class="muted h">Leer</span>'}</div></section>`,
    lager:T&&!hasG(T,'wagner')?'<section class="sec"><h2>Tross ausbauen</h2><p class="muted">Hier gibt es keine Wagnerei. Ausbauen geht nur in Orten mit Wagnerei.</p></section>':campSection(T)||`<section class="sec"><p class="muted">Ausbauten gibt es nur in Städten.</p></section>`,
    erzfeinde:typeof nemPane==='function'?nemPane():'',
    chronik:`<section class="sec"><h2>Chronik</h2><div class="chron long">${S.log.map(l=>`<span>${esc(l)}</span>`).join('')}</div></section>
      <details class="help" open><summary>So spielst du</summary><ul>
    <li>Auf der <b>Weltkarte</b> reist du von Stadt zu Stadt. Jeder Reisetag kostet Sold. In Städten findest du Anschlagbrett, Werber und Zeughaus.</li>
    <li>Nimm einen <b>Auftrag</b> an und reise zum markierten Ziel. Rote Banden ziehen umher und greifen an, wenn sie dich erwischen.</li>
    <li><b>Höhe zählt:</b> Je Stufe von oben +10 Treffer und +10 % Schaden, Schützen +1 Reichweite. Bergauf gilt das Gegenteil, Hochsteigen kostet 1 AP mehr. Gelbe ▲ an der Figur zeigen, wie hoch sie steht.</li>
    <li>Wähle bis zu ${MAX_DEP} Söldner für den <b>Einsatz</b>, der Rest bleibt im Tross.</li>
    <li>Im Kampf hat jede Figur <b>9 Aktionspunkte</b> (Wölfe 12). Ein Feld kostet 2 AP, Wald und Hügel 3. Wer neben einem Feind steht, muss sich mit 2 AP extra lösen und bleibt stehen, sobald er ein Feld neben einem Feind betritt.</li>
    <li><b>Trefferchance</b> = Angriffswert − Abwehr des Ziels. Jeder weitere Verbündete am Ziel gibt +5 (Flanke). Wer vom Hügel angreift, bekommt +10. Wald schützt mit +10 vor Pfeilen.</li>
    <li><b>Rüstung</b> fängt Schaden ab, bis sie zerschlagen ist. Beil und Hammer zerstören Rüstung schnell, ein Teil des Schadens geht immer durch.</li>
    <li><b>Adelshäuser:</b> Jede Stadt gehört einem Haus. Erledigte Aufträge verbessern den Ruf dort und verärgern das verfeindete Haus. Guter Ruf heißt bessere Preise und mehr Lohn. Ruhm erhöht alle Belohnungen.</li><li><b>Unterwegs</b> passieren Dinge: Händler, Prügeleien, Hinterhalte, Fieber. Deine Entscheidungen haben Folgen.</li><li><b>Tross:</b> In Städten baust du Lazarett, Übungsplatz, Quartiermeister, Waffenkammer und Kundschafter aus.</li><li><b>Moral:</b> Fallen Kameraden oder steckt jemand harte Treffer ein, sinkt die Moral. Wankende treffen schlechter, Flüchtende weichen von selbst zurück. Fliehende Feinde verlassen das Schlachtfeld am Rand. Tote Feinde heben die Moral. Spielleute muntern auf, Mönche bleiben gefasst.</li><li><b>Beziehungen:</b> Wer zusammen kämpft, wird Freund oder Rivale. Freunde an der Seite treffen besser, fällt ein Freund, trifft es härter. Rivalen im selben Einsatz drücken die Moral.</li><li>Erfahrung gibt es für jeden Sieg und jeden erschlagenen Feind. Jeder <b>Stufenaufstieg</b> verbessert alle Werte ein wenig und bringt eine <b>Steigerung</b>, die du selbst wählst. Fähigkeiten werden mit der Stufe stärker.</li><li>Ab <b>Stufe 2</b> wählt jeder Söldner eine <b>Laufbahn</b> mit eigener Fähigkeit. Laufbahn (Hintergrundfarbe und Abzeichen), Waffe und Rüstung siehst du an jeder Figur. Sold wird pro Tag fällig.</li><li>Fällt ein Söldner auf 0 Leben, stirbt er nicht sofort. Je härter der letzte Treffer, desto höher das Todesrisiko. Überlebt er, ist er <b>niedergestreckt</b> und trägt eine schwere oder <b>dauerhafte Verletzung</b> davon. Harte Treffer verursachen auch leichte Verletzungen. Vorübergehende Verletzungen heilen mit den Tagen, in der Stadt und mit einem Feldscher schneller. Bei einer Niederlage sterben alle Niedergestreckten.</li>
  </ul></details>
      <section class="sec"><h2>Kompanie auflösen</h2><p class="muted">Startet ein komplett neues Spiel mit neuer Welt.</p><div><button class="danger" data-act="reset">${dismissArm==='reset'?'Wirklich alles verwerfen?':'Neue Kompanie gründen'}</button></div></section>`
  };
  $('view-camp').innerHTML=`
  <div class="camp-top"><div><h2>${T?esc(TSIZE[tsz(T)])+' '+esc(T.name):'Feldlager'}</h2>${T?`<div class="injs" style="margin-top:.3rem">${repBadge(T.faction)}${(S.rep[T.faction]||0)<=-40?'<span class="chip">Man verweigert euch Aufträge</span>':''}${Math.abs(priceMult(T)-1)>=.02?`<span class="chip" style="background:transparent">Preise ${priceMult(T)<1?'−':'+'}${Math.round(Math.abs(1-priceMult(T))*100)} %</span>`:''}<span class="chip" style="background:transparent">Spezialität: ${SPEC[townEco(T).spec].n}</span></div>`:''}</div><button class="primary" data-act="map">Zur Weltkarte</button></div>
  ${tabBar}
  <div class="tab-pane ${campAnim?'anim':''}" role="tabpanel">${panes[campTab]}</div>`;
  campAnim=false;
}
let campTab='kompanie',campAnim=true;
$('view-camp').addEventListener('change',e=>{
  const el=e.target,act=el.dataset.act;if(!act)return;const m=S.roster.find(x=>x.id==el.dataset.id);if(!m)return;
  if(act==='deploy'){m.deployed=el.checked}
  if(act==='job'){m.job=el.value;m.hp=Math.min(m.hp,eff(m).hpMax)}
  if(act==='trinket'){const nk=el.value||null,old=m.trinket;if(nk){const i=S.stash.findIndex(x=>x.t==='t'&&x.k===nk);if(i<0)return;S.stash.splice(i,1)}if(old)S.stash.push({t:'t',k:old});m.trinket=nk}
  if(act==='weapon'||act==='armor'){
    const t=act==='weapon'?'w':'a',old=m[act],nk=el.value;
    const i=S.stash.findIndex(x=>x.t===t&&x.k===nk);if(i<0)return;
    S.stash.splice(i,1);if(!(t==='a'&&old==='kleidung'))S.stash.push({t,k:old});m[act]=nk;
  }
  save();renderCamp();
});
$('view-camp').addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;const act=b.dataset.act;
  if(act!=='dismiss'&&act!=='reset')dismissArm=null;
  const T=townHere();
  if(act==='tab'){campTab=b.dataset.tab;campAnim=true;dismissArm=null;renderCamp();const tb=document.querySelector('.tabs');if(tb&&tb.getBoundingClientRect().top<0)tb.scrollIntoView({block:'start'});return}
  if(act==='map'){showView('world');return}
  if(act==='hire'){if(!T||S.roster.length>=MAX_ROSTER)return;const m=T.recruits[+b.dataset.i];const pr=px(m.price,T);if(S.gold<pr)return;S.gold-=pr;m.deployed=S.roster.filter(x=>x.deployed).length<MAX_DEP;S.roster.push(m);m.bio=[{d:S.day,t:'Ließ sich in '+T.name+' für die Kompanie anwerben.'}];T.recruits.splice(+b.dataset.i,1);chron(m.name+' ('+BGS[m.bg].name+') schließt sich an.')}
  if(act==='buy'){const d=itemDef({t:b.dataset.t,k:b.dataset.k});const pr=buyPrice({t:b.dataset.t,k:b.dataset.k},T);if(S.gold<pr)return;S.gold-=pr;S.stash.push({t:b.dataset.t,k:b.dataset.k})}
  if(act==='keep'){const it=S.stash[+b.dataset.i];if(it)it.keep=!it.keep}
  if(act==='sellall'){if(T){const n=sellAll(T);if(n.c)chron(`${n.c} Stücke für ${n.g} Gold verkauft.`)}}
  if(act==='autosell'){S.autoSell=!S.autoSell}
  if(act==='sell'){if(!T)return;const it=S.stash.splice(+b.dataset.i,1)[0];S.gold+=sellPrice(it,T)}
  if(act==='dismiss'){const id=+b.dataset.id;if(dismissArm!==id){dismissArm=id}else{const m=S.roster.find(x=>x.id===id);S.roster=S.roster.filter(x=>x.id!==id);if(m&&m.trinket)S.stash.push({t:'t',k:m.trinket});chron(m.name+' wurde entlassen.');dismissArm=null}}
  if(act==='reset'){if(dismissArm!=='reset'){dismissArm='reset'}else{dismissArm=null;newGame();showView('world');return}}
  if(act==='sel'){const id=+b.dataset.id;if(id!==campSel){campSel=id;sheetAnim=true;renderCamp()}return}
  if(act==='stab'){sheetTab=b.dataset.tab;renderCamp();return}
  if(act==='equip'){openEquip(+b.dataset.id,b.dataset.slot);return}
  if(act==='setjob'){const m=S.roster.find(x=>x.id==b.dataset.id);if(m&&m.lvl>=2&&!(m.path||[]).length&&baseOpen(m,b.dataset.k)){m.job=b.dataset.k;m.hp=Math.min(m.hp,eff(m).hpMax)}}
  if(act==='tree'){openTree(+b.dataset.id);return}
  if(act==='advance'){openAdvance(+b.dataset.id);return}
  if(act==='upg'){ensureCamp();const k=b.dataset.k,l=lvlU(k);if(!T||!hasG(T,'wagner')||l>=3||S.gold<UPG_COST[l])return;S.gold-=UPG_COST[l];S.camp[k]=l+1;chron(UPG[k].name+' auf Stufe '+(l+1)+' ausgebaut.')}
  if(act==='formauto'){S.formAuto=!S.formAuto;save();renderCamp();return}
  if(act==='perk'){const m=S.roster.find(x=>x.id==b.dataset.id);if(m&&m.points>0){PERKS[b.dataset.k].f(m);m.points--}}
  if(act==='rest'){restDay()}
  if(act==='arena'){if(!T||(T.arena||-9)+3>S.day)return;T.arena=S.day;save();startBattle({title:'Arena von '+T.name,place:'',reward:250+dangerAt(T.c,T.r)*150,foes:arenaFoes(T),event:true,arena:true,tier:dangerAt(T.c,T.r),biome:'ebene'});return}
  if(act==='wappen'){openCrest();return}
  if(act==='portrait'){openPortrait(+b.dataset.id);return}
  if(ecoAct(act,T,b)){save();renderCamp();return}
  townAct(act,T);
  if(act==='contract'){if(!T||S.active||(S.rep[T.faction]||0)<=-40)return;S.active=T.contracts.splice(+b.dataset.i,1)[0];S.active.faction=T.faction;S.active.reward=Math.round(S.active.reward*rewMult(T.faction));chron(`Auftrag „${S.active.title}“ in ${T.name} angenommen.`);save();showView('world');return}
  save();renderCamp();
});
function payWages(days,notes){
  const due=wagesPerDay()*days;S.gold-=due;notes.push(`Sold für ${days} ${days>1?'Tage':'Tag'}: −${due} Gold`);ecoLog('w',due);
  if(S.gold<0&&S.roster.length){S.debt=(S.debt||0)+days;
    if(S.debt<=DEBT_GRACE){notes.push(`Die Kasse ist leer: ${-S.gold} Gold Schulden (Tag ${S.debt} von ${DEBT_GRACE}). Die Moral sinkt. Danach gehen die Unzufriedensten.`);chron(`Sold bleibt aus (${-S.gold} Gold Schulden).`)}
    else{const m=S.roster.slice().sort((a,b)=>baseMorale(a)-baseMorale(b))[0];S.roster=S.roster.filter(x=>x!==m);S.gone=S.gone||[];S.gone.push({m,d:S.day});notes.push(m.name+' hat genug vom leeren Versprechen und verlässt die Kompanie.');chron(m.name+' desertiert wegen ausbleibendem Sold.')}}
  else if(S.gold>=0)S.debt=0;
}
