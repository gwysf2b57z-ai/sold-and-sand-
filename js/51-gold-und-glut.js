'use strict';
/* Sold und Stahl – Gold und Glut (Teil 51, v68)
   Aus Meiks Spielstand (Tag 134, 61.000 Gold, Aschenwende 37 Tage liegen gelassen):
   1) Auftragslohn wird nicht mehr bis zum Sechsfachen hochmultipliziert.
   2) Gold kauft Sichtbares: Legendäres beim Runenmeister erwecken (zusätzlich zum Meisterschmied +1 bis +3), ein Ehrenmal für die Kompanie.
   4) Die Aschenwende lockt: jedes Glutmal zeigt vorab seine Beute und seine Siegelgabe,
      und die Glutmale stehen unter „Wohin?“ auf der Karte.
   Kein Druck, kein Verlust: nichts davon nimmt dem Spieler etwas weg. */

/** Zeigt, dass diese (letzte) Datei geladen ist; die Selbstheilung in index.html prüft darauf. */
function ggStand(){return BUILD}

/** Stellschrauben (Gold und Glut). */
const GG={
  gefahrJe:.15,            // Lohnaufschlag je Gefahrenstufe (vorher .35)
  ruhmMax:.25,ruhmDurch:800, // Ruhm-Aufschlag höchstens +25 % (vorher +50 %)
  veredelKosten:[3000,6000,12000],veredelProz:.08,veredelTreffer:2,
  ehrenKosten:[4000,10000,25000],ehrenRuhm:[15,30,60],ehrenRuf:5,
};

/* ---------- 1: Lohn deckeln ---------- */
const rewMult__51_vor=rewMult;
/** Ruhm hebt den Lohn nur noch bis +25 %, statt bis +50 %. */
function rewMult__51(f){const v=rewMult__51_vor.apply(this,arguments);try{const r=S.renown||0,alt=1+Math.min(.5,r/400),neu=1+Math.min(GG.ruhmMax,r/GG.ruhmDurch);return v/alt*neu}catch(e){return v}}
rewMult=rewMult__51;
/** Rechnet einen Anschlag vom alten Gefahrenaufschlag (+35 % je Stufe) auf den neuen um, genau einmal. */
function lohn51(c){if(!c||c.l51||c.tier==null||!c.reward)return;const t=+c.tier||0;c.reward=Math.max(5,Math.round(c.reward/(1+t*.35)*(1+t*GG.gefahrJe)/5)*5);c.l51=1}
function lohnAlle51(){try{(S.towns||[]).forEach(t=>(t.contracts||[]).forEach(lohn51))}catch(e){}}
const refreshTown__51_vor=refreshTown;
function refreshTown__51(t){const r=refreshTown__51_vor.apply(this,arguments);try{(t.contracts||[]).forEach(lohn51)}catch(e){}return r}
refreshTown=refreshTown__51;

/* ---------- 2a: Legendäres erwecken (eigene Stufe, unabhängig von wq/aq des Meisterschmieds in js/40) ---------- */
const legDef51=k=>WEAPONS[k]&&WEAPONS[k].legendary?WEAPONS[k]:ARMORS[k]&&ARMORS[k].legendary?ARMORS[k]:null;
/** Wendet die Veredelungen aus S.vered auf die Gegenstände an, immer vom unveredelten Grundwert aus. */
function veredelAnwenden(){if(!S||!S.vered)return;for(const[k,l]of Object.entries(S.vered)){const d=legDef51(k);if(!d||!l)continue;
  if(!d.__b51)d.__b51={name:d.name,min:d.min,max:d.max,hit:d.hit,val:d.val};const b=d.__b51,f=1+l*GG.veredelProz;
  d.name=b.name+' '+'✦'.repeat(l);if(b.min!=null){d.min=Math.round(b.min*f);d.max=Math.round(b.max*f);d.hit=(b.hit||0)+l*GG.veredelTreffer}if(b.val!=null&&b.min==null)d.val=Math.round(b.val*f)}}
const legRoll__51_vor=legRoll;
/** Neu ausgewürfelte Legendäre (lw/la) verlieren ihren alten Grundwert, danach wird neu veredelt. */
function legRoll__51(seed){for(const k of Object.keys(WEAPONS).concat(Object.keys(ARMORS)))if(/^l[wa]\d+$/.test(k)){const d=WEAPONS[k]||ARMORS[k];if(d&&d.__b51){d.name=d.__b51.name;delete d.__b51}}
  const r=legRoll__51_vor.apply(this,arguments);try{veredelAnwenden()}catch(e){errLog&&errLog('veredeln',String(e),'legRoll')}return r}
legRoll=legRoll__51;
/** Alle legendären Stücke der Kompanie (getragen oder im Lager). */
function legBesitz51(){const o=[];const add=(t,k,wer)=>{if(legDef51(k)&&!o.some(x=>x.k===k))o.push({t,k,wer})};
  (S.roster||[]).forEach(m=>{add('w',m.weapon,m.name);add('a',m.armor,m.name)});(S.stash||[]).forEach(it=>{if(it&&(it.t==='w'||it.t==='a'))add(it.t,it.k,'Lager')});return o}
function veredelSektion(T){if(!T||!hasG(T,'schmied'))return '';S.vered=S.vered||{};const l=legBesitz51();if(!l.length)return '';
  return `<section class="sec gg-vered"><div class="sec-head"><h2>Runenmeister · Legendäres erwecken</h2><span class="muted num">${S.gold} Gold</span></div>
  <p class="hint">Der Runenmeister weckt, was in euren legendären Stücken schläft. Das kommt zum Meisterschmied (+1 bis +3) hinzu. Jede Rune ✦: +${Math.round(GG.veredelProz*100)} % Schaden und +${GG.veredelTreffer} Treffer bei Waffen, +${Math.round(GG.veredelProz*100)} % Rüstung bei Rüstungen. Höchstens drei Runen.</p>
  <div class="list">${l.map(x=>{const d=legDef51(x.k),v=S.vered[x.k]||0,c=GG.veredelKosten[v],wert=d.min!=null?`${d.min}–${d.max} Schaden`:`Rüstung ${d.val}`;
    return `<div class="card"><div class="card-row"><strong>★ ${esc(d.name)}</strong><span class="pips">${[1,2,3].map(i=>`<i class="${i<=v?'on':''}"></i>`).join('')}</span></div>
    <p class="muted" style="font-size:.85rem">${esc(wert)} · ${esc(x.wer)}</p>${v<3?`<button data-act="vered51" data-k="${x.k}" ${S.gold<c?'disabled':''}>Rune wecken (${c} Gold)</button>`:'<span class="state">Erwacht</span>'}</div>`}).join('')}</div></section>`}

/* ---------- 2b: Ehrenmal ---------- */
const EHREN=['Gedenkstein','Ehrenmal','Ruhmeshalle'];
function ehrenSektion(T){if(!T)return '';const s=S.ehren51||{stufe:0};const st=s.stufe||0,c=GG.ehrenKosten[st];
  return `<section class="sec gg-ehren"><div class="sec-head"><h2>Ehrenmal der Kompanie</h2><span class="muted">${st?esc(EHREN[st-1])+' in '+esc(s.ort||''):'noch nicht errichtet'}</span></div>
  <p class="hint">Steinmetze meißeln die Namen aller, die jetzt im Banner stehen, in Stein. Jede Stufe: Ruhm +${GG.ehrenRuhm[Math.min(st,2)]}, Ruf +${GG.ehrenRuf} bei allen Adelshäusern, und ein Eintrag in die Chronik und in jede Lebensgeschichte.</p>
  ${st<3?`<button data-act="ehren51" ${S.gold<c?'disabled':''}>${esc(EHREN[st])} errichten (${c} Gold)</button>`:`<p class="muted">Die Ruhmeshalle von ${esc(s.ort||'')} steht. Die Namen bleiben, solange Stein steht.</p>`}</section>`}

const stadtPane__51_vor=stadtPane;
function stadtPane__51(T){let h=stadtPane__51_vor.apply(this,arguments);try{h+=veredelSektion(T)+ehrenSektion(T)}catch(e){errLog&&errLog('gold-und-glut',String(e),'stadtPane')}return h}
stadtPane=stadtPane__51;

const ecoAct__51_vor=ecoAct;
function ecoAct__51(act,T,b){
  if(act==='vered51'&&T&&b){const k=b.dataset.k,d=legDef51(k);S.vered=S.vered||{};const v=S.vered[k]||0;if(!d||v>=3||!hasG(T,'schmied')||!legBesitz51().some(x=>x.k===k))return true;
    const c=GG.veredelKosten[v];if(S.gold<c)return true;S.gold-=c;S.vered[k]=v+1;if(LEG_SEED!=null)legRoll(LEG_SEED);else veredelAnwenden();
    chron(`Der Runenmeister von ${T.name} weckt eine Rune in ${legDef51(k).name}.`);try{if(typeof snd==='function')snd('ruestung')}catch(e){}return true}
  if(act==='ehren51'&&T){const s=S.ehren51=S.ehren51||{stufe:0};const st=s.stufe||0;if(st>=3)return true;const c=GG.ehrenKosten[st];if(S.gold<c)return true;
    S.gold-=c;s.stufe=st+1;if(!s.ort)s.ort=T.name;S.renown=(S.renown||0)+GG.ehrenRuhm[st];Object.keys(S.rep||{}).forEach(h=>S.rep[h]=Math.min(100,(S.rep[h]||0)+GG.ehrenRuf));
    const n=EHREN[st];(S.roster||[]).forEach(m=>bioAdd(m,`Der Name steht im ${n} der Kompanie in ${s.ort}.`));chron(`${n} der Kompanie in ${s.ort} errichtet. ${S.roster.length} Namen in Stein.`);
    try{if(typeof snd==='function')snd('horn')}catch(e){}return true}
  return ecoAct__51_vor.apply(this,arguments)}
ecoAct=ecoAct__51;

/* ---------- 4: Die Aschenwende lockt ---------- */
/** Siegelgabe je Glutherold: bleibt allen, die beim Sieg im Banner stehen. */
const SIEGELGABE={
  vaskar:{name:'Glutfeste Haut',text:'+10 Leben',f:m=>{m.hpMax+=10;m.hp=(m.hp||0)+10}},
  morwen:{name:'Seherblick',text:'+5 Fernkampf',f:m=>{m.rs+=5}},
  hegemon:{name:'Unbeugsamer Stand',text:'+5 Abwehr Nahkampf',f:m=>{m.md+=5}},
  skell:{name:'Seelenhunger',text:'+5 Nahkampf',f:m=>{m.ms+=5}},
};
/** Legt für jedes offene Glutmal ein bestimmtes, noch nicht besessenes Legendäres als Beute fest. */
function ashBeuteSichern(){if(!ashOn())return;S.legOwned=S.legOwned||[];const vergeben=new Set();
  for(const s of S.ash.sites){if(s.k==='schlund'||s.done)continue;
    if(s.beute51&&!S.legOwned.includes(s.beute51.k)&&!vergeben.has(s.beute51.k)){vergeben.add(s.beute51.k);continue}
    const pool=LEGENDARY.filter(x=>!S.legOwned.includes(x.k)&&!vergeben.has(x.k));s.beute51=pool.length?{...pick(pool)}:null;if(s.beute51)vergeben.add(s.beute51.k)}}
function beuteText51(s){const g=SIEGELGABE[s.k];let t='';if(s.beute51){const d=itemDef(s.beute51);if(d)t+=`★ ${d.name}`+(d.min!=null?` (${d.min}–${d.max} Schaden)`:d.val!=null?` (Rüstung ${d.val})`:'')}
  if(g)t+=(t?' · ':'')+`Siegelgabe „${g.name}“: ${g.text} für alle im Banner`;return t}

let FORCE51=null;
const giveLegendary__51_vor=giveLegendary;
/** Gibt beim Sieg über ein Glutmal genau die angekündigte Beute. */
function giveLegendary__51(notes){const f=FORCE51;FORCE51=null;
  if(f&&!(S.legOwned||[]).includes(f.k)&&itemDef(f)){S.legOwned=S.legOwned||[];S.legOwned.push(f.k);const it={...f};S.stash.push(it);const d=itemDef(it);
    notes.push(`★ Legendär: ${d.name}. ${d.lore||''}`);chron('Legendärer Fund: '+d.name+'.');return}
  return giveLegendary__51_vor.apply(this,arguments)}
giveLegendary=giveLegendary__51;

const ashResult__51_vor=ashResult;
function ashResult__51(c,outcome,lines){const x=c&&c.ash,s=x&&x.site?ashSite(x.site):null,war=s&&s.done;
  if(s&&outcome==='win'&&!war)FORCE51=s.beute51||null;
  let r;try{r=ashResult__51_vor.apply(this,arguments)}finally{FORCE51=null}
  try{if(s&&!war&&s.done){const g=SIEGELGABE[s.k];if(g){const wer=(S.roster||[]).filter(m=>m.deployed);wer.forEach(m=>{g.f(m);bioAdd(m,`Trägt die Siegelgabe „${g.name}“ (${g.text}).`)});
      lines.push(`Siegelgabe „${g.name}“: ${g.text} für ${wer.length} Leute.`)}ashBeuteSichern()}}catch(e){errLog&&errLog('gold-und-glut',String(e),'ashResult')}
  return r}
ashResult=ashResult__51;

const ashSiteDialog__51_vor=ashSiteDialog;
/** Im Dialog am Glutmal steht, was es zu holen gibt. */
async function ashSiteDialog__51(s){let H=null,alt=null;try{if(s&&s.k!=='schlund'){ashBeuteSichern();H=ASH_HERALDS[s.k];alt=H.hint;const b=beuteText51(s);if(b)H.hint=alt+' Beute: '+b+'.'}}catch(e){}
  try{return await ashSiteDialog__51_vor.apply(this,arguments)}finally{if(H)H.hint=alt}}
ashSiteDialog=ashSiteDialog__51;

const ashCard__51_vor=ashCard;
function ashCard__51(){let h=ashCard__51_vor.apply(this,arguments);try{if(!S.ash.king){ashBeuteSichern();const z=S.ash.sites.filter(s=>s.k!=='schlund'&&!s.done);
    if(z.length)h=h.replace(/<\/div>\s*$/,`<div class="gg-beute"><span class="label" style="color:#ffb27a">Was die Glutmale bewachen</span>${z.map(s=>`<p class="muted" style="font-size:.85rem;margin:.25rem 0"><b>${esc(FOES[s.k].name)}:</b> ${esc(beuteText51(s))}</p>`).join('')}<button class="small" data-ziel="ash-${z[0].id}">Nächstes Glutmal zeigen</button></div></div>`)}}catch(e){}
  return h}
ashCard=ashCard__51;

const zielListe__51_vor=zielListe;
/** Offene Glutmale (und der geöffnete Schlund) erscheinen unter „Wohin?“. */
function zielListe__51(){const l=zielListe__51_vor.apply(this,arguments);try{if(ashOn()){const a=S.ash;
  for(const s of a.sites){if(s.k==='schlund'){if(a.king||ashSeals()>=4)l.push({k:'ash-'+s.id,art:'Aschenwende',name:a.king?`Glutschlund · Tiefe ${a.depth}`:'Der Glutschlund',c:s.c,r:s.r,col:'#ff7a3c',mark:'Glutriss'});continue}
    if(s.done)continue;l.push({k:'ash-'+s.id,art:'Aschenwende · Glutmal',name:ASH_HERALDS[s.k].site,c:s.c,r:s.r,col:'#ff7a3c',mark:'Glutmal'})}}}catch(e){}
  return l}
zielListe=zielListe__51;

/* ---------- Laden: alte Spielstände nachrüsten ---------- */
const renderCamp__51_vor=renderCamp;
function renderCamp__51(){try{lohnAlle51();veredelAnwenden()}catch(e){}return renderCamp__51_vor.apply(this,arguments)}
renderCamp=renderCamp__51;
const renderWorld__51_vor=renderWorld;
function renderWorld__51(){try{if(S&&S.vered&&!GG.angewandt){GG.angewandt=1;veredelAnwenden()}}catch(e){}return renderWorld__51_vor.apply(this,arguments)}
renderWorld=renderWorld__51;
/* Spielstand ist beim Laden dieser Datei schon geladen: sofort nachrüsten */
try{if(S){lohnAlle51();veredelAnwenden()}}catch(e){}
