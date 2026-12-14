'use strict';
/* Sold und Stahl – Eigenes Lehen (Teil 57, v69)
   Vorschlag 7 der Tiefenanalyse: Ab Ruhmesrang Heerbann gründet die Kompanie ein eigenes Lehen.
   Es steht mit dem eigenen Wappen auf der Karte und wird in fünf Stufen ausgebaut. Jede Stufe
   bringt etwas Sichtbares: volle Heilung beim Rasten, Reservisten lernen mit, Moral, Ruhm je Woche,
   am Ende ein Grafentitel. Langfristiges Ziel und sinnvolle Goldsenke, kein Unterhalt, kein Verlust. */

/** Stellschrauben (Lehen). */
const LEHEN={abRang:5,abstandStadt:4,woche:7,
  stufen:[
    {n:'Holzturm',k:5000,d:'Steht mit eurem Wappen auf der Karte. Rasten im Lehen heilt alle voll und kuriert Verletzungen.'},
    {n:'Steinhaus mit Übungshof',k:10000,d:'Wer nicht im Einsatz ist, übt: Reservisten lernen jeden Tag 15 Erfahrung.',ep:15},
    {n:'Burg',k:20000,d:'+3 Moral zu Kampfbeginn. +1 Ruhm je Woche.',moral:3,ruhm:1},
    {n:'Feste',k:40000,d:'Reservisten lernen 30 Erfahrung am Tag. +2 Ruhm je Woche.',ep:30,ruhm:2},
    {n:'Grafensitz',k:80000,d:'+5 Ruhm je Woche. Der Hauptmann führt den Titel „Graf“, die Chronik vermerkt es.',ruhm:5},
  ]};
const lehenStufe57=()=>S&&S.lehen57?S.lehen57.stufe:0;
/** Summe eines Werts über alle gebauten Stufen (ep, moral nehmen den höchsten, ruhm den der Stufe). */
const lehenWert=k=>{const n=lehenStufe57();let v=0;for(let i=0;i<n;i++)if(LEHEN.stufen[i][k]!=null)v=LEHEN.stufen[i][k];return v};
const lehenDa=()=>!!(S&&S.lehen57&&S.party&&S.party.c===S.lehen57.c&&S.party.r===S.lehen57.r);

/** Warum hier nicht gegründet werden kann ('' = es geht). */
function lehenGrund(){if(!S||!S.party)return'Kein Ort.';if(fzRang()<LEHEN.abRang)return`Erst ab Ruhmesrang ${RUHMRANG[LEHEN.abRang].name}.`;
  const{c,r}=S.party,t=wtile(c,r);if(!passable(t))return'Hier ist kein fester Grund.';
  if(S.towns.some(x=>hdist(x.c,x.r,c,r)<LEHEN.abstandStadt))return`Zu nah an einer Stadt (mindestens ${LEHEN.abstandStadt} Felder Abstand).`;
  if(poiAt(c,r)||(S.clash||[]).some(x=>x.c===c&&x.r===r))return'Hier steht schon etwas.';
  if(S.gold<LEHEN.stufen[0].k)return`Es fehlen ${LEHEN.stufen[0].k-S.gold} Gold.`;return''}
function lehenGruenden(){if(S.lehen57||lehenGrund())return;S.gold-=LEHEN.stufen[0].k;
  const name=pick(['Falken','Eisen','Rabens','Asch','Grau','Stahl','Glut','Wolfs'])+pick(['wacht','stein','burg','feld','hag','warte']);
  S.lehen57={c:S.party.c,r:S.party.r,name,stufe:1,tag:S.day,woche:S.day};
  chron(`Die Kompanie gründet ein eigenes Lehen: ${name}. Ein Holzturm mit eurem Wappen steht auf dem Hügel.`);
  S.news={title:'Ein eigenes Lehen: '+name,text:'Ihr habt Land genommen und einen Turm errichtet. Hier könnt ihr rasten und es Stück für Stück zu einer Burg ausbauen.'};
  try{markDirty(S.party.c,S.party.r)}catch(e){}try{save()}catch(e){saveFailed(e,'lehen')}renderWorld();try{renderPurse()}catch(e){}}
function lehenAusbauen(){const L=S.lehen57;if(!L||L.stufe>=LEHEN.stufen.length)return;const N=LEHEN.stufen[L.stufe];if(S.gold<N.k)return;
  S.gold-=N.k;L.stufe++;chron(`${L.name} wird ausgebaut: ${N.n}.`);if(L.stufe===LEHEN.stufen.length)chron(`Der Hauptmann der Kompanie ist nun Graf von ${L.name}.`);
  S.news={title:`${L.name}: ${N.n}`,text:N.d};try{save()}catch(e){saveFailed(e,'lehen')}renderWorld();try{renderPurse()}catch(e){}}

/* ---------- Wirkungen ---------- */
const warDay__57_vor=warDay;
/** Täglich: Reservisten üben im Lehen, wöchentlich Ruhm. */
function warDay__57(){const r=warDay__57_vor.apply(this,arguments);
  try{const L=S.lehen57;if(L){const ep=lehenWert('ep');if(ep)S.roster.filter(m=>!m.deployed).forEach(m=>gainXp(m,ep,[]));
    if(S.day-(L.woche||L.tag)>=LEHEN.woche){L.woche=S.day;const rm=lehenWert('ruhm');if(rm){S.renown=(S.renown||0)+rm}}}}catch(e){errLog&&errLog('lehen',String(e&&e.message||e),'warDay')}
  return r}
warDay=warDay__57;
const restDay__57_vor=restDay;
function restDay__57(){const r=restDay__57_vor.apply(this,arguments);
  try{if(lehenDa()){S.roster.forEach(m=>m.hp=eff(m).hpMax);healInjuries(1);chron(`Rast in ${S.lehen57.name}: alle sind wieder bei Kräften.`)}}catch(e){}return r}
restDay=restDay__57;
const startBattle__57_vor=startBattle;
function startBattle__57(){const r=startBattle__57_vor.apply(this,arguments);
  try{const mo=lehenWert('moral');if(mo&&B)B.units.filter(u=>u.side==='p').forEach(u=>u.morale=Math.min(100,u.morale+mo))}catch(e){}return r}
startBattle=startBattle__57;

/* ---------- Karte: Turm mit Wappen, Ziel unter „Wohin?“ ---------- */
const drawWorld__57_vor=drawWorld;
function drawWorld__57(now){const r=drawWorld__57_vor.apply(this,arguments);
  try{const L=S.lehen57;if(L&&wtile(L.c,L.r)&&wtile(L.c,L.r).v){const ctx=wcv.getContext('2d'),HS=W.HS,cam=W.cam||{x:0,y:0};const[x,y]=wcenter(L.c,L.r);
    ctx.save();ctx.translate(-Math.round(cam.x),-Math.round(cam.y));
    const gr=ctx.createRadialGradient(x,y,HS*.2,x,y,HS*1.4);gr.addColorStop(0,'rgba(240,200,90,.32)');gr.addColorStop(1,'rgba(240,200,90,0)');ctx.fillStyle=gr;ctx.beginPath();ctx.arc(x,y,HS*1.4,0,7);ctx.fill();
    const k=L.stufe>=3?'burg':L.stufe>=2?'haus':'haus2';if(SPR[k])spr(ctx,k,x,y+HS*.45,HS*(1.1+L.stufe*.12),false);
    if(typeof drawCrest==='function')drawCrest(ctx,x+HS*.55,y-HS*.9,HS*.5);ctx.restore()}}catch(e){}
  return r}
drawWorld=drawWorld__57;
const zielListe__57_vor=zielListe;
function zielListe__57(){const l=zielListe__57_vor.apply(this,arguments);try{const L=S.lehen57;if(L&&!lehenDa())l.push({k:'lehen',art:'Eigenes Lehen',name:L.name+' · '+LEHEN.stufen[L.stufe-1].n,c:L.c,r:L.r,col:'#f0c85a',mark:'Wappen'})}catch(e){}return l}
zielListe=zielListe__57;

/* ---------- Tafel auf der Weltkarte ---------- */
function lehenTafel(){const L=S.lehen57;
  if(!L){if(fzRang()<LEHEN.abRang)return'';const g=lehenGrund();
    return `<div class="card lehen57"><span class="label">Eigenes Lehen</span><p class="muted" style="margin:.2rem 0">Euer Name ist groß genug für eigenes Land. Ein Holzturm mit eurem Wappen, später eine Burg.</p>
      <div class="card-row"><button class="primary" id="lehen-gruenden" ${g?'disabled':''}>Hier gründen (${LEHEN.stufen[0].k} Gold)</button></div>${g?`<p class="hint">${esc(g)}</p>`:''}</div>`}
  const S0=LEHEN.stufen[L.stufe-1],N=LEHEN.stufen[L.stufe],graf=L.stufe>=LEHEN.stufen.length;
  return `<div class="card lehen57"><span class="label">${graf?'Grafschaft':'Eigenes Lehen'} · Stufe ${L.stufe} von ${LEHEN.stufen.length}</span><div class="card-row"><h3>${esc(L.name)}</h3><span class="muted">${esc(S0.n)}</span></div>
    <ul class="lehen-l">${LEHEN.stufen.slice(0,L.stufe).map(x=>`<li>${esc(x.d)}</li>`).join('')}</ul>
    ${N?`<p class="muted" style="margin:.2rem 0;font-size:.85rem">Nächste Stufe: <b>${esc(N.n)}</b> · ${esc(N.d)}</p>`:''}
    <div class="actions">${N?`<button class="primary" id="lehen-bau" ${S.gold<N.k?'disabled':''}>Ausbauen (${N.k} Gold)</button>`:''}${lehenDa()?'<span class="chip">Ihr seid hier</span>':'<button id="lehen-hin">Auf der Karte zeigen</button>'}</div></div>`}
const renderWorld__57_vor=renderWorld;
function renderWorld__57(){const r=renderWorld__57_vor.apply(this,arguments);
  try{const p=$('wpanel');if(p&&!$('view-world').hidden){const old=p.querySelector('.lehen57');if(old)old.remove();const h=lehenTafel();
    if(h){const box=document.createElement('div');box.innerHTML=h;const t=box.firstElementChild;const fz=p.querySelector('.fz-tafel');if(fz)fz.after(t);else p.appendChild(t);
      const g=t.querySelector('#lehen-gruenden');if(g)g.onclick=lehenGruenden;const b=t.querySelector('#lehen-bau');if(b)b.onclick=lehenAusbauen;
      const hin=t.querySelector('#lehen-hin');if(hin)hin.onclick=()=>{const z=zielListe().find(x=>x.k==='lehen');if(z&&typeof zeigeZiel==='function')zeigeZiel(z)}}}}catch(e){errLog&&errLog('lehen',String(e&&e.message||e),'renderWorld')}
  return r}
renderWorld=renderWorld__57;

ratQuelle53(()=>{const o=[];const L=S.lehen57;
  if(!L&&fzRang()>=LEHEN.abRang&&S.gold>=LEHEN.stufen[0].k)o.push({k:'lehen-neu',sym:'♜',txt:`Ihr könnt ein eigenes Lehen gründen (${LEHEN.stufen[0].k} Gold), überall abseits der Städte.`,knopf:'Karte',tu:()=>showView('world')});
  if(L&&L.stufe<LEHEN.stufen.length&&S.gold>=LEHEN.stufen[L.stufe].k)o.push({k:'lehen-bau-'+L.stufe,sym:'♜',txt:`${esc(L.name)} lässt sich ausbauen: <b>${esc(LEHEN.stufen[L.stufe].n)}</b> (${LEHEN.stufen[L.stufe].k} Gold).`,knopf:'Karte',tu:()=>showView('world')});
  return o});

(function(){const st=document.createElement('style');st.textContent=`.lehen57{box-shadow:0 0 0 1px #070809,0 0 0 2px #8a6a2a}.lehen-l{margin:.3rem 0 .3rem 1rem;padding:0;font-size:.85rem}.lehen-l li{margin:.1rem 0}`;document.head.appendChild(st)})();
