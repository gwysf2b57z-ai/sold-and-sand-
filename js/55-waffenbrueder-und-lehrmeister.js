'use strict';
/* Sold und Stahl – Waffenbrüder und Lehrmeister (Teil 55, v69)
   Vorschlag 4: Wer oft Seite an Seite kämpft, wird Waffenbruder. Das Paar bekommt ein gemeinsames
   Talent, das zu seinen Waffen passt, und eine Szene am Lagerfeuer.
     Schildbrüder (beide Nahkampf): nebeneinander −5 Treffer gegen beide.
     Deckungsfeuer (Nah + Fern): der Schütze trifft Feinde neben seinem Bruder um +10 besser.
     Zwei Sehnen (beide Fern): stehen sie höchstens 2 Felder auseinander, je +5 Treffer.
   Vorschlag 9: Ein Veteran nimmt einen jüngeren Söldner unter seine Fittiche. Der Lehrling lernt
   doppelt so schnell, bekommt auch auf der Bank die Hälfte dessen, was sein Meister lernt, und erbt
   am Ende der Lehre einen Zug seines Meisters. Kein Druck: niemand verliert etwas. */

/** Stellschrauben. */
const WB={
  schwelle:25,        // gemeinsame Runden Seite an Seite bis zur Waffenbruderschaft
  killPlus:2,         // Bonus, wenn einer neben dem anderen einen Feind fällt
  schild:5,deckung:10,sehnen:5,sehnenWeite:2,
  lehrAbstand:4,meisterAb:8,xpMal:2,bankAnteil:.5,lehrEnde:3, // Lehre endet 3 Stufen unter dem Meister
};

/* ---------- Waffenbrüder ---------- */
const wbKey=(a,b)=>a<b?a+'-'+b:b+'-'+a;
function wbInit(){S.wb55=S.wb55||{n:{},paar:{}};return S.wb55}
/** Id des Waffenbruders (oder null). */
const wbBruder=m=>{if(!m||!S.wb55)return null;const p=S.wb55.paar[m.id];return p!=null&&S.roster.some(x=>x.id===p)?p:null};
const fernM=m=>!!(WEAPONS[m.weapon]&&WEAPONS[m.weapon].ranged);
/** Art der Bruderschaft nach den Waffen. */
function wbArt(a,b){const fa=fernM(a),fb=fernM(b);return fa&&fb?'sehnen':fa||fb?'deckung':'schild'}
const WB_ART={schild:{n:'Schildbrüder',d:`Nebeneinander −${WB.schild} Treffer gegen beide.`},deckung:{n:'Deckungsfeuer',d:`Der Schütze trifft Feinde neben seinem Bruder um +${WB.deckung} besser.`},sehnen:{n:'Zwei Sehnen',d:`Höchstens ${WB.sehnenWeite} Felder auseinander: je +${WB.sehnen} Treffer.`}};

function wbZaehle(a,b,n){const W=wbInit();if(!a||!b||a.id===b.id||W.paar[a.id]!=null||W.paar[b.id]!=null)return;const k=wbKey(a.id,b.id);W.n[k]=(W.n[k]||0)+n;
  if(W.n[k]>=WB.schwelle)wbSchliessen(a,b)}
function wbSchliessen(a,b){const W=wbInit();W.paar[a.id]=b.id;W.paar[b.id]=a.id;const art=wbArt(a,b),A=WB_ART[art];
  const t=`${a.name} und ${b.name} sind Waffenbrüder (${A.n}).`;chron(t);bioAdd(a,`Wurde Waffenbruder von ${b.name}.`);bioAdd(b,`Wurde Waffenbruder von ${a.name}.`);
  try{weg48Init();const z=pick(WB_SZENEN).map(s=>s.replace('{a}',a.name.split(' ')[0]).replace('{b}',b.name.split(' ')[0]));const rs=relSet48(a,b,12);
    const g={tag:S.day,a:a.id,b:b.id,an:a.name,bn:b.name,art:'bruder',z,d:12,nv:rs.nv,w:`Waffenbrüder: ${A.n}. ${A.d}`};S.feuer.log.unshift(g);S.feuer.log=S.feuer.log.slice(0,WEG48.gespraecheMax);S.feuer.neu=(S.feuer.neu||0)+1}catch(e){errLog&&errLog('waffenbrueder',String(e&&e.message||e),'szene')}}
const WB_SZENEN=[
  ['Weißt du noch, am Hang? Ich dachte, das war’s.','War es auch fast. Dann standest du neben mir.','Dann bleib ich da stehen.','Abgemacht. Bis einer von uns zu alt ist.'],
  ['Du schnarchst wie ein Ochse.','Und du schlägst wie einer. Gib mir den Becher.','Auf den nächsten Haufen, der uns nicht kennt.','Und auf den, der neben mir steht.'],
  ['Ich hab nie jemandem den Rücken gegeben.','Mir schon. Dreimal heute.','Hab mitgezählt?','Ich zähl alles, was mich am Leben hält.'],
];
try{ART48.bruder='Waffenbrüder'}catch(e){}

const startRound__55_vor=startRound;
/** Jede Runde zählen, wer neben wem steht. */
function startRound__55(){const r=startRound__55_vor.apply(this,arguments);
  try{if(B&&!B.setup){const P=B.units.filter(u=>!u.dead&&u.side==='p'&&u.ref);for(let i=0;i<P.length;i++)for(let j=i+1;j<P.length;j++)if(udist(P[i],P[j])===1)wbZaehle(P[i].ref,P[j].ref,1)}}catch(e){}
  return r}
startRound=startRound__55;
const killUnit__55_vor=killUnit;
function killUnit__55(t,a){const war=t&&t.dead;const r=killUnit__55_vor.apply(this,arguments);
  try{if(!war&&a&&a.side==='p'&&a.ref&&B)for(const x of B.units)if(x!==a&&!x.dead&&x.side==='p'&&x.ref&&udist(x,a)===1)wbZaehle(a.ref,x.ref,WB.killPlus)}catch(e){}return r}
killUnit=killUnit__55;

const hitChance__55_vor=hitChance;
function hitChance__55(a,t,abil){const r=hitChance__55_vor.apply(this,arguments);
  try{if(!B||!S.wb55)return r;const add=(n,v)=>{r.mods.push([n,v]);r.chance=clamp(r.chance+v,5,95)};
    const imKampf=id=>B.units.find(x=>!x.dead&&x.ref&&x.ref.id===id);
    if(t&&t.ref){const bid=wbBruder(t.ref);if(bid!=null&&wbArt(t.ref,S.roster.find(x=>x.id===bid))==='schild'){const bu=imKampf(bid);if(bu&&udist(bu,t)===1)add('Schildbruder daneben',-WB.schild)}}
    if(a&&a.ref){const bid=wbBruder(a.ref);if(bid!=null){const bm=S.roster.find(x=>x.id===bid),art=wbArt(a.ref,bm),bu=imKampf(bid);
      if(bu&&art==='deckung'&&fernM(a.ref)&&udist(bu,t)===1)add('Deckungsfeuer für '+bm.name.split(' ')[0],WB.deckung);
      if(bu&&art==='sehnen'&&udist(bu,a)<=WB.sehnenWeite)add('Zwei Sehnen',WB.sehnen)}}}catch(e){}
  return r}
hitChance=hitChance__55;

/* ---------- Lehrmeister ---------- */
const lehrMeister=m=>m&&m.lehrer55!=null?S.roster.find(x=>x.id===m.lehrer55)||null:null;
const lehrling=m=>m?S.roster.find(x=>x.lehrer55===m.id)||null:null;
/** Veteranen, die diesen Söldner unterrichten können. */
function lehrPaar56(m){if(!m||m.lehrer55!=null||m.gelehrt55)return[];return S.roster.filter(v=>v!==m&&(v.lvl||1)>=WB.meisterAb&&(v.lvl||1)-(m.lvl||1)>=WB.lehrAbstand&&!lehrling(v)&&v.lehrer55==null)}
let LEHR_INNEN=false;
const gainXp__55_vor=gainXp;
function gainXp__55(m,x,ups){
  if(LEHR_INNEN||!m||!S||!S.roster)return gainXp__55_vor.apply(this,arguments);
  try{const M=lehrMeister(m);if(M)x=Math.round(x*WB.xpMal)}catch(e){}
  const r=gainXp__55_vor.call(this,m,x,ups);
  try{const L=lehrling(m);if(L&&x>0){const imKampf=B&&B.units&&B.units.some(u=>u.ref===L);if(!imKampf){LEHR_INNEN=true;try{gainXp__55_vor.call(this,L,Math.round(x*WB.bankAnteil),ups)}finally{LEHR_INNEN=false}}}
    lehrPruefen(m,ups);if(L)lehrPruefen(L,ups)}catch(e){}
  return r}
gainXp=gainXp__55;
/** Endet die Lehre? Dann erbt der Lehrling einen Zug. */
function lehrPruefen(m,notes){const M=lehrMeister(m);if(!M)return;if((m.lvl||1)<(M.lvl||1)-WB.lehrEnde)return;
  m.lehrer55=null;m.gelehrt55=M.id;const gute=(M.traits||[]).filter(t=>TRAITS[t]&&TRAITS[t].good&&!(m.traits||[]).includes(t));let erbe='';
  if(gute.length){const t=pick(gute);m.traits=[...(m.traits||[]),t];erbe=`den Zug „${TRAITS[t].name}“`}
  else{const k=M.rs>M.ms?'rs':'ms';m[k]=(m[k]||0)+3;erbe=`+3 ${k==='rs'?'Fernkampf':'Nahkampf'}`}
  const t=`${m.name} beendet die Lehre bei ${M.name} und erbt ${erbe}.`;chron(t);bioAdd(m,t);bioAdd(M,`Brachte ${m.name} alles bei, was er wissen muss.`);if(notes&&notes.push)notes.push(t);
  try{relSet48(m,M,10)}catch(e){}}
function lehrWaehlen(id){const m=S.roster.find(x=>x.id===id);const L=lehrPaar56(m);if(!L.length)return;
  showOverlay(`<span class="label">${esc(m.name)} · Stufe ${m.lvl}</span><h2>Lehrmeister wählen</h2>
    <p class="muted">Der Lehrling lernt doppelt so schnell und bekommt im Tross die Hälfte dessen, was sein Meister im Kampf lernt. Ist er bis auf ${WB.lehrEnde} Stufen heran, erbt er einen guten Zug seines Meisters.</p>
    <div class="list">${L.map(v=>`<button data-lehr="${v.id}"><b>${esc(v.name)}</b> · Stufe ${v.lvl} · ${esc(JOBS[v.job].name)}${(v.traits||[]).filter(t=>TRAITS[t]&&TRAITS[t].good).length?' · Züge: '+(v.traits||[]).filter(t=>TRAITS[t]&&TRAITS[t].good).map(t=>esc(TRAITS[t].name)).join(', '):''}</button>`).join('')}</div>
    <button id="lehr-x">Abbrechen</button>`,true);
  $('lehr-x').onclick=closeOverlay;
  document.querySelectorAll('[data-lehr]').forEach(b=>b.onclick=()=>{const v=S.roster.find(x=>x.id===+b.dataset.lehr);if(!v)return;m.lehrer55=v.id;
    const t=`${v.name} nimmt ${m.name} unter seine Fittiche.`;chron(t);bioAdd(m,`Ging bei ${v.name} in die Lehre.`);closeOverlay();try{save()}catch(e){saveFailed(e,'lehrmeister')}renderCamp()})}

/* ---------- Anzeige im Charakterbogen (Reiter Werte) ---------- */
function bandeSoeldner(m){const W=wbInit();const o=[];const bid=wbBruder(m);
  if(bid!=null){const b=S.roster.find(x=>x.id===bid),A=WB_ART[wbArt(m,b)];o.push(`<p><span class="chip rel-f">Waffenbruder: ${esc(b.name)}</span> <b>${A.n}</b>: ${esc(A.d)}</p>`)}
  else{const best=S.roster.filter(x=>x!==m&&W.paar[x.id]==null).map(x=>({x,n:W.n[wbKey(m.id,x.id)]||0})).sort((a,b)=>b.n-a.n)[0];
    if(best&&best.n)o.push(`<p class="hint">Steht oft neben <b>${esc(best.x.name)}</b>: ${best.n}/${WB.schwelle} Runden bis zur Waffenbruderschaft.</p>`)}
  const M=lehrMeister(m),L=lehrling(m);
  if(M)o.push(`<p><span class="chip">Lehrling bei ${esc(M.name)}</span> lernt doppelt so schnell; Lehre endet ab Stufe ${(M.lvl||1)-WB.lehrEnde}.</p>`);
  if(L)o.push(`<p><span class="chip">Lehrmeister von ${esc(L.name)}</span></p>`);
  if(!M&&lehrPaar56(m).length)o.push(`<button data-lehrw="${m.id}">Lehrmeister wählen</button>`);
  return o.length?`<div class="wb55"><span class="label">Bande</span>${o.join('')}</div>`:''}
const renderCamp__55_vor=renderCamp;
function renderCamp__55(){const r=renderCamp__55_vor.apply(this,arguments);
  try{if(campTab==='kompanie'&&sheetTab==='werte'){const m=S.roster.find(x=>x.id===campSel),p=document.querySelector('#view-camp .sheet-pane');
    if(m&&p){const h=bandeSoeldner(m);if(h){p.insertAdjacentHTML('beforeend',h);const b=p.querySelector('[data-lehrw]');if(b)b.onclick=()=>lehrWaehlen(+b.dataset.lehrw)}}}}catch(e){errLog&&errLog('bande',String(e&&e.message||e),'renderCamp')}
  return r}
renderCamp=renderCamp__55;

(function(){const st=document.createElement('style');st.textContent=`.wb55{margin:.6rem 0 .2rem}.wb55 p{margin:.25rem 0;font-size:.9rem}.wb55 button{margin-top:.3rem}`;document.head.appendChild(st)})();
