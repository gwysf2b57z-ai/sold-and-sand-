'use strict';
/* Sold und Stahl – Anschlagtafel (Teil 84, v72)
   Jede Stadt hat eine Anschlagtafel mit drei Aushängen („Erschlagt 6 Wölfe“, „Besiegt 3 Banditen mit
   Fernkampf“, „Gewinnt einen Kampf ohne Verletzte“ …). Sie werden in ganz normalen Kämpfen nebenbei
   erfüllt: Zähler hängen an killUnit (Kills) und finishBattle (Siege). Erfüllte Aushänge holt man in der
   Stadt ab (Gold + Ruhm, Stempel „Eingelöst!“). Ein neuer Aushang erscheint nur, wenn einer eingelöst
   wurde – kein Kalender, kein Verfall.
   Abgrenzung: „Kopfgelder“ auf Erzfeinde (Teil 40) und das Anschlagbrett für Aufträge (Teil 21) bleiben
   unberührt; hier heißt alles „Aushang“/„Anschlagtafel“, Präfix tf84.
   Spielstand: S.tafel84={t:{stadtId:[Aushang,…]},seq:Zahl,eingeloest:Zahl}
   Aushang: {id,k,n,a,gold,ruhm}. Wird bei alten Ständen still angelegt. */

/** Stellschrauben (Anschlagtafel). */
const TF84={
  proStadt:3,         // so viele Aushänge je Tafel
  stempelMs:2600,     // so lange steht „Eingelöst!“ auf der Tafel
  zielleiste:2,       // höchstens so viele Aushänge in der Zielleiste (Teil 59)
  zielAb:.34,         // erst ab diesem Fortschritt in der Zielleiste (erfüllte immer)
  banditen:['dieb','wilderer','deserteur','hauptmann','bandit','raeuber','wegelagerer','strauchdieb'],
  banditName:/dieb|räuber|bandit|deserteur|wilderer|wegelagerer|halsabschneider|hauptmann/i,
  /* Arten: txt(n), n = mögliche Zielzahlen, gold = [Grund, je Stück], ruhm = Ruhm beim Einlösen.
     kill(t,a) zählt einen Kill, sieg(info) zählt einen Sieg. */
  arten:{
    wolf:      {txt:n=>`Erschlagt ${n} Wölfe`,                    n:[4,6],  gold:[40,25], ruhm:2, kill:t=>tf84Wolf(t)},
    bandit:    {txt:n=>`Besiegt ${n} Banditen`,                   n:[3,5],  gold:[40,30], ruhm:2, kill:t=>tf84Bandit(t)},
    banditFern:{txt:n=>`Besiegt ${n} Banditen mit Fernkampf`,     n:[2,3],  gold:[60,45], ruhm:3, kill:(t,a)=>tf84Bandit(t)&&tf84Fern(a)},
    bestie:    {txt:n=>`Erlegt ${n} wilde Tiere`,                 n:[5,8],  gold:[30,20], ruhm:2, kill:t=>typeof isBeast==='function'&&isBeast(t)},
    fern:      {txt:n=>`Erlegt ${n} Gegner mit Fernkampf`,        n:[4,6],  gold:[40,25], ruhm:2, kill:(t,a)=>tf84Fern(a)},
    nah:       {txt:n=>`Streckt ${n} Gegner im Nahkampf nieder`,  n:[6,10], gold:[30,15], ruhm:2, kill:(t,a)=>!tf84Fern(a)},
    heil:      {txt:()=>'Gewinnt einen Kampf ohne Verletzte',     n:[1],    gold:[150,0], ruhm:3, sieg:i=>i.heil, hint:'Niemand darf zu Boden gehen.'},
    siege:     {txt:n=>`Gewinnt ${n} Kämpfe`,                     n:[2,3],  gold:[50,50], ruhm:2, sieg:()=>true},
  },
};

/** Laufzeit: Stempel „Eingelöst!“ (stadtId, Text, Ablauf). */
const TF84R={stempel:null,uhr:0};

/** Spielstand-Feld mit Standardwerten. */
function tf84Stand(){if(!S.tafel84||typeof S.tafel84!=='object')S.tafel84={};const z=S.tafel84;
  if(!z.t||typeof z.t!=='object')z.t={};if(typeof z.seq!=='number')z.seq=0;if(typeof z.eingeloest!=='number')z.eingeloest=0;return z}

function tf84Wolf(t){if(!t||!t.foe)return false;const F=typeof FOES!=='undefined'&&FOES[t.foe];return /wolf/i.test(t.foe)||!!(F&&/wolf|wölf/i.test(F.name||''))}
function tf84Bandit(t){if(!t||!t.foe)return false;const F=typeof FOES!=='undefined'&&FOES[t.foe];if(!F||F.race)return false;
  if(typeof isBeast==='function'&&isBeast(t))return false;return TF84.banditen.includes(t.foe)||TF84.banditName.test(F.name||'')}
function tf84Fern(a){try{const w=a&&typeof WEAPONS!=='undefined'&&WEAPONS[a.weapon];return !!(w&&w.ranged)}catch(e){errLog&&errLog('anschlagtafel',String(e&&e.message||e),'tf84Fern');return false}}

/** Kleiner, fester Streuwert (keine Zufallsquelle nötig, gleiche Tafel bei gleichem Stand). */
function tf84Hash(s){let h=2166136261;s=String(s);for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}

/** Neuer Aushang für eine Stadt; vermeidet Arten, die schon auf der Tafel hängen. art erzwingt die Art (Tests). */
function tf84Neu(stadtId,liste,art){const z=tf84Stand();z.seq++;const keys=Object.keys(TF84.arten);
  const belegt=new Set((liste||[]).map(b=>b&&b.k));const frei=keys.filter(k=>!belegt.has(k));const pool=frei.length?frei:keys;
  const h=tf84Hash(stadtId+':'+z.seq);const k=art&&TF84.arten[art]?art:pool[h%pool.length];const A=TF84.arten[k];
  const n=A.n[(h>>>8)%A.n.length];return{id:z.seq,k,n,a:0,gold:Math.round((A.gold[0]+A.gold[1]*n)/5)*5,ruhm:A.ruhm}}

/** Tafel einer Stadt (wird beim ersten Besuch angeschlagen). */
function tf84Tafel(T){const z=tf84Stand();if(!T||T.id==null)return[];let l=z.t[T.id];if(!Array.isArray(l))l=z.t[T.id]=[];
  while(l.length<TF84.proStadt)l.push(tf84Neu(T.id,l));return l}

const tf84Fertig=b=>b&&b.a>=b.n;
function tf84Alle(){const z=tf84Stand(),o=[];for(const id in z.t)for(const b of z.t[id]||[])if(b)o.push({id,b});return o}

/** Zählt für alle angeschlagenen Aushänge; meldet frisch erfüllte im Kampflog. */
function tf84Zaehle(test){const neu=[];for(const {b} of tf84Alle()){const A=TF84.arten[b.k];if(!A||tf84Fertig(b))continue;
  let ok=false;try{ok=test(A)}catch(e){errLog&&errLog('anschlagtafel',String(e&&e.message||e),'zaehle '+b.k)}
  if(ok){b.a=Math.min(b.n,b.a+1);if(tf84Fertig(b))neu.push(b)}}
  for(const b of neu){try{if(typeof addLog==='function'&&B)addLog(`Aushang erfüllt: ${TF84.arten[b.k].txt(b.n)}. In der Stadt abholen!`,'sys')}catch(e){errLog&&errLog('anschlagtafel',String(e&&e.message||e),'log')}}
  return neu.length}

/* ---------- Hooks: Kills und Siege ---------- */
const killUnit__84_vor=killUnit;
function killUnit__84(t,a){const war=!!(t&&t.dead);const r=killUnit__84_vor.apply(this,arguments);
  try{if(!war&&t&&t.dead&&t.side!=='p'&&a&&a.side==='p'&&S)tf84Zaehle(A=>!!(A.kill&&A.kill(t,a)))}catch(e){errLog&&errLog('anschlagtafel',String(e&&e.message||e),'killUnit')}
  return r}
killUnit=killUnit__84;

const finishBattle__84_vor=finishBattle;
function finishBattle__84(outcome){
  try{if(B&&!B.over&&outcome==='win'&&S){const p=(B.units||[]).filter(u=>u.side==='p');const info={heil:p.length>0&&p.every(u=>!u.dead&&!u.downed)};
    tf84Zaehle(A=>!!(A.sieg&&A.sieg(info)))}}catch(e){errLog&&errLog('anschlagtafel',String(e&&e.message||e),'finishBattle')}
  return finishBattle__84_vor.apply(this,arguments)}
finishBattle=finishBattle__84;

/* ---------- Einlösen ---------- */
/** Löst Aushang i der Stadt T ein: Gold + Ruhm, Stempel, sofort neuer Aushang an derselben Stelle. */
function tf84Einloesen(T,i){const l=tf84Tafel(T),b=l[i];if(!b||!tf84Fertig(b))return false;
  S.gold=(S.gold||0)+b.gold;S.renown=(S.renown||0)+b.ruhm;const z=tf84Stand();z.eingeloest++;
  TF84R.stempel={stadt:T.id,i,txt:TF84.arten[b.k].txt(b.n),gold:b.gold,ruhm:b.ruhm,bis:Date.now()+TF84.stempelMs};
  l[i]=tf84Neu(T.id,l.filter((x,j)=>j!==i));l[i].frisch=true;
  try{if(typeof snd==='function')snd('stufe',{gap:300})}catch(e){errLog&&errLog('anschlagtafel',String(e&&e.message||e),'snd')}
  clearTimeout(TF84R.uhr);TF84R.uhr=setTimeout(()=>{try{TF84R.stempel=null;const s=document.querySelector('.tf84-stempel');if(s)s.remove()}catch(e){errLog&&errLog('anschlagtafel',String(e&&e.message||e),'stempel')}},TF84.stempelMs);
  return true}

/* ---------- Anzeige in der Stadt ---------- */
function tf84HTML(T){const l=tf84Tafel(T);const st=TF84R.stempel&&TF84R.stempel.stadt===T.id&&TF84R.stempel.bis>Date.now()?TF84R.stempel:null;
  const karte=(b,i)=>{const A=TF84.arten[b.k];const f=tf84Fertig(b),p=Math.round(100*Math.min(1,b.a/b.n));const neu=b.frisch;b.frisch=false;
    return `<div class="tf84-zettel${f?' fertig':''}${neu?' neu':''}" data-tf84i="${i}"><b class="tf84-t">${esc(A.txt(b.n))}</b>${A.hint?`<small class="muted">${esc(A.hint)}</small>`:''}
      <div class="tf84-bar"><i style="width:${p}%"></i></div><div class="tf84-fuss"><span class="num">${b.a}/${b.n}</span><span class="tf84-lohn">${b.gold} Gold · +${b.ruhm} Ruhm</span></div>
      ${f?`<button type="button" class="tf84-hol" data-tf84="${i}">Abholen</button>`:''}</div>`};
  return `<div class="card tf84"><div class="card-row"><h3>📜 Anschlagtafel</h3><span class="muted">Aushänge werden in jedem Kampf nebenbei erfüllt</span></div>
    ${st?`<div class="tf84-stempel" role="status"><b>Eingelöst!</b><span>${esc(st.txt)}: +${st.gold} Gold, +${st.ruhm} Ruhm</span></div>`:''}
    <div class="tf84-reihe">${l.map(karte).join('')}</div></div>`}

const stadtPane__84_vor=stadtPane;
function stadtPane__84(T){let h=stadtPane__84_vor.apply(this,arguments);try{if(T&&S)h+=tf84HTML(T)}catch(e){errLog&&errLog('anschlagtafel',String(e&&e.message||e),'stadtPane')}return h}
stadtPane=stadtPane__84;

document.addEventListener('click',e=>{const b=e.target&&e.target.closest&&e.target.closest('[data-tf84]');if(!b)return;e.stopPropagation();e.preventDefault();
  try{const T=typeof townHere==='function'&&townHere();if(T&&tf84Einloesen(T,+b.dataset.tf84)&&typeof renderCamp==='function'&&!$('view-camp').hidden)renderCamp()}
  catch(err){errLog&&errLog('anschlagtafel',String(err&&err.message||err),'einloesen')}},true);

/* ---------- Zielleiste (Teil 59) ---------- */
if(typeof zlQuelle59==='function')zlQuelle59(()=>{if(!S||!S.tafel84)return[];
  const l=tf84Alle().filter(({b})=>tf84Fertig(b)||b.a/b.n>=TF84.zielAb).sort((x,y)=>(y.b.a/y.b.n)-(x.b.a/x.b.n)).slice(0,TF84.zielleiste);
  return l.map(({id,b})=>{const A=TF84.arten[b.k];const T=(S.towns||[]).find(t=>String(t.id)===String(id));const f=tf84Fertig(b);
    return{id:'tf84-'+b.id,stufe:0,sym:'📜',txt:`Aushang <b>${esc(A.txt(b.n))}</b>${f&&T?' · in '+esc(T.name):''}`,a:b.a,b:b.n,einh:'',bereit:f,erreicht:'Aushang erfüllt',
      tu:()=>{const H=typeof townHere==='function'&&townHere();if(H&&String(H.id)===String(id)){campTab='stadt';showView('camp');renderCamp();setTimeout(()=>{const el=document.querySelector('.tf84');if(el)el.scrollIntoView({block:'center',behavior:'smooth'})},120)}}}})});

/* ---------- Aussehen ---------- */
(function(){try{const s=document.createElement('style');s.id='tf84-css';s.textContent=`
.tf84{position:relative}
.tf84-reihe{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:.5rem;margin-top:.4rem}
.tf84-zettel{background:linear-gradient(#e9dcbc,#d8c69c);color:#2b2218;border-radius:3px;padding:.5rem .6rem .45rem;box-shadow:0 2px 6px #0007;transform:rotate(-.6deg);display:flex;flex-direction:column;gap:.25rem;position:relative}
.tf84-zettel:nth-child(2){transform:rotate(.5deg)}.tf84-zettel:nth-child(3){transform:rotate(-.2deg)}
.tf84-zettel::before{content:'';position:absolute;top:-4px;left:50%;width:8px;height:8px;margin-left:-4px;border-radius:50%;background:#7a3b22;box-shadow:0 1px 2px #000a}
.tf84-zettel .muted{color:#5a4a35}
.tf84-t{font-size:.92rem;line-height:1.2}
.tf84-bar{height:6px;background:#0002;border-radius:3px;overflow:hidden}.tf84-bar i{display:block;height:100%;background:#8a5a2b;transition:width .4s}
.tf84-zettel.fertig .tf84-bar i{background:#c9902e}
.tf84-zettel.fertig{box-shadow:0 0 0 2px #e3b866,0 2px 8px #000a}
.tf84-fuss{display:flex;justify-content:space-between;font-size:.8rem;gap:.4rem}
.tf84-lohn{font-weight:600}
.tf84-hol{margin-top:.15rem;background:#7a3b22;color:#f4e6c4;border:0;border-radius:3px;padding:.3rem .5rem;font-weight:700;cursor:pointer}
.tf84-zettel.neu{animation:tf84neu .6s ease-out}
@keyframes tf84neu{from{opacity:0;transform:translateY(-10px) rotate(-3deg)}to{opacity:1}}
.tf84-stempel{display:flex;gap:.6rem;align-items:center;flex-wrap:wrap;margin:.35rem 0;padding:.35rem .6rem;border:2px solid #b8402a;color:#e8705a;border-radius:4px;animation:tf84st .5s cubic-bezier(.3,1.6,.5,1)}
.tf84-stempel b{font-size:1.1rem;letter-spacing:.06em;text-transform:uppercase;transform:rotate(-4deg)}
@keyframes tf84st{from{opacity:0;transform:scale(1.6)}to{opacity:1;transform:scale(1)}}
@media (prefers-reduced-motion:reduce){.tf84-zettel.neu,.tf84-stempel{animation:none}}
`;document.head.appendChild(s)}catch(e){errLog&&errLog('anschlagtafel',String(e&&e.message||e),'css')}})();

{const _sx=window.SOG_EXTRA;window.SOG_EXTRA=()=>(_sx?_sx():0)+((typeof S!=='undefined'&&S&&S.tafel84&&S.tafel84.eingeloest)||0)}
