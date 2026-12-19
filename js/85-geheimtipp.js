'use strict';
/* Sold und Stahl – Geheimtipp-Rekruten (Teil 85)
   In der Taverne sitzt manchmal (TIPP85.chance je Auffrischung) ein „Geheimtipp“: ein Rekrut mit einem
   verdeckten, stets positiven Merkmal. Auf der Anwerbe-Karte steht nur das Gerücht. Nach dem Anwerben
   deckt ein kleines Overlay das Merkmal auf und es wirkt dauerhaft (Werte steigen einmalig).
   Gespeichert als m.tipp85={k,auf,d}; sichtbar im Charakterbogen. Kein Druck, kein Verlust.
   Hooks: refreshTown (Würfeln), renderCamp (Karte schmücken, Enthüllung), sheetHTML (Anzeige). */

/** Stellschrauben (Geheimtipp). */
const TIPP85={
  chance:.15,      // Chance je Taverne und Auffrischung
  preis:1.35,      // Aufschlag auf den Werbepreis
  aufdeckMs:900,   // Dauer der Enthüllungs-Animation
};
/** Merkmale: Name, Gerücht (ohne Geschlecht), Wirkung (Wertänderungen), Kurztext. */
const TIPP85_M={
  baer:{n:'Bärenschlächter',ic:'🐻',g:'Man sagt, hier sitze jemand, der allein einen Bären erschlagen hat.',fx:{ms:8},t:'+8 Nahkampf'},
  falke:{n:'Falkenauge',ic:'🦅',g:'Ein Wilderer schwört, diese Hand treffe eine Krähe auf zweihundert Schritt.',fx:{rs:8},t:'+8 Fernkampf'},
  zaeh:{n:'Unverwüstlich',ic:'🪨',g:'Es heißt, diese Gestalt sei dreimal vom Galgen gefallen und jedes Mal wieder aufgestanden.',fx:{hpMax:10},t:'+10 Leben'},
  wand:{n:'Eiserne Wand',ic:'🛡',g:'Die Schankmagd erzählt von einer Wirtshausschlägerei gegen sieben – ohne einen Kratzer.',fx:{md:6},t:'+6 Abwehr Nahkampf'},
  schatten:{n:'Pfeilschatten',ic:'🌫',g:'Man flüstert, kein Bolzen habe diese Haut je gefunden.',fx:{rd:6},t:'+6 Abwehr Fernkampf'},
  blitz:{n:'Blitzklinge',ic:'⚡',g:'Ein Würfelspieler behauptet, diese Klinge sei schneller als sein Blick.',fx:{init:10},t:'+10 Initiative'},
  veteran:{n:'Alter Veteran',ic:'⚔',g:'Ein Graubart murmelt, diese Person habe schon in der Schlacht am Rabenfurt gestanden.',fx:{ms:4,md:3,hpMax:4},t:'+4 Nahkampf, +3 Abwehr, +4 Leben'},
  jaeger:{n:'Fährtenleser',ic:'🏹',g:'Der Wirt meint, diese Person habe einen Winter allein in den Wäldern überlebt.',fx:{rs:4,init:5,hpMax:4},t:'+4 Fernkampf, +5 Initiative, +4 Leben'},
  sohn:{n:'Verstoßenes Adelsblut',ic:'👑',g:'Unter dem Mantel, heißt es, blitze ein Siegelring eines alten Hauses.',fx:{ms:4,rs:4,init:4},t:'+4 Nahkampf, +4 Fernkampf, +4 Initiative'},
  wolf:{n:'Wolfsherz',ic:'🐺',g:'Man erzählt, ein ganzes Rudel habe vor diesem Blick den Rückzug angetreten.',fx:{hpMax:6,md:3,rd:3},t:'+6 Leben, +3 Abwehr N/F'},
};
const TIPP85_FXN={ms:'Nahkampf',rs:'Fernkampf',hpMax:'Leben',md:'Abwehr N',rd:'Abwehr F',init:'Initiative'};

/** Würfelt in einer Taverne evtl. einen Geheimtipp (ein Rekrut erhält ein verdecktes Merkmal). */
function tipp85Wurf(t,force){try{if(!t||!Array.isArray(t.recruits)||!t.recruits.length)return null;
  if(!force&&Math.random()>=TIPP85.chance)return null;
  const m=pick(t.recruits);if(m.tipp85)return m;const k=pick(Object.keys(TIPP85_M));
  m.tipp85={k,auf:false};m.price=Math.round(m.price*TIPP85.preis/5)*5;return m}catch(e){errLog('geheimtipp',String(e),'wurf');return null}}

/** Deckt das Merkmal auf und wendet die Werte einmalig an. Gibt true zurück, wenn neu aufgedeckt. */
function tipp85Aufdecken(m){try{if(!m||!m.tipp85||m.tipp85.auf)return false;const M=TIPP85_M[m.tipp85.k];if(!M){m.tipp85.auf=true;return false}
  Object.entries(M.fx).forEach(([s,v])=>{m[s]=(m[s]||0)+v;if(s==='hpMax')m.hp=(m.hp||0)+v});
  m.tipp85.auf=true;m.tipp85.d=S.day;S.tipp85n=(S.tipp85n||0)+1;
  m.bio=m.bio||[];m.bio.push({d:S.day,t:'Das Gerücht stimmte: '+M.n+'.'});
  try{chron(m.name+' ist wirklich ein Geheimtipp: '+M.n+' ('+M.t+').')}catch(e){errLog('geheimtipp',String(e),'chron')}
  return true}catch(e){errLog('geheimtipp',String(e),'aufdecken');return false}}

/** Kleines Overlay mit Enthüllungs-Animation. */
function tipp85Zeige(m){try{const M=TIPP85_M[m.tipp85.k];if(!M)return;
  showOverlay(`<h2>Ein Geheimtipp!</h2><div class="tipp85-rev"><div class="tipp85-karte"><div class="tipp85-vorn">?</div><div class="tipp85-hinten"><span class="tipp85-ic">${M.ic}</span><b>${esc(M.n)}</b><span class="tipp85-fx">${esc(M.t)}</span></div></div>
    <p class="story">„${esc(M.g)}“</p><p>Das Gerücht stimmte: <b>${esc(m.name)}</b> ist ${esc(M.n)}.</p></div>
    <div class="perk-row"><button class="primary wide" id="tipp85-ok">Willkommen in der Kompanie</button></div>`);
  const k=document.querySelector('#overlay-root .tipp85-karte');if(k)setTimeout(()=>k.classList.add('auf'),60);
  const b=document.getElementById('tipp85-ok');if(b)b.addEventListener('click',()=>{closeOverlay()})}catch(e){errLog('geheimtipp',String(e),'zeige')}}

const refreshTown__85_vor=refreshTown;
function refreshTown__85(t){const r=refreshTown__85_vor.apply(this,arguments);tipp85Wurf(t);return r}
refreshTown=refreshTown__85;

const renderCamp__85_vor=renderCamp;
function renderCamp__85(){const r=renderCamp__85_vor.apply(this,arguments);
  try{const neu=(S.roster||[]).find(m=>m.tipp85&&!m.tipp85.auf);if(neu&&tipp85Aufdecken(neu)){save();renderCamp__85_vor.apply(this,arguments);tipp85Zeige(neu)}}catch(e){errLog('geheimtipp',String(e),'aufdecken renderCamp')}
  try{const T=townHere();if(T)document.querySelectorAll('#view-camp [data-act="hire"][data-i]').forEach(b=>{const m=(T.recruits||[])[+b.dataset.i];if(!m||!m.tipp85)return;
    const card=b.closest('.card');if(!card||card.classList.contains('tipp85'))return;card.classList.add('tipp85');const M=TIPP85_M[m.tipp85.k];
    const d=document.createElement('div');d.className='tipp85-info';d.innerHTML=`<span class="tipp85-tag">Geheimtipp</span> <i>„${esc(M?M.g:'Man munkelt Großes.')}“</i> <span class="muted">Was dahintersteckt, zeigt sich nach dem Anwerben.</span>`;
    const h=card.querySelector('.card-row');if(h&&h.nextSibling)card.insertBefore(d,h.nextSibling);else card.appendChild(d)})}catch(e){errLog('geheimtipp',String(e),'karte')}
  return r}
renderCamp=renderCamp__85;

const sheetHTML__85_vor=sheetHTML;
/** Charakterbogen: aufgedecktes Merkmal als Band oben anzeigen. */
function sheetHTML__85(m){let h=sheetHTML__85_vor.apply(this,arguments);try{if(m&&m.tipp85&&m.tipp85.auf){const M=TIPP85_M[m.tipp85.k];
  if(M)h=`<div class="tipp85-band" title="${esc(M.g)}"><span class="tipp85-ic">${M.ic}</span><b>${esc(M.n)}</b> <span class="tipp85-fx">${esc(M.t)}</span> <span class="muted">· Geheimtipp</span></div>`+h}}catch(e){errLog('geheimtipp',String(e),'sheetHTML')}return h}
sheetHTML=sheetHTML__85;

{const _sx=window.SOG_EXTRA;window.SOG_EXTRA=()=>(_sx?_sx():0)+((typeof S!=='undefined'&&S&&S.tipp85n)||0)}

(function(){const st=document.createElement('style');st.id='tipp85-css';st.textContent=`
.card.tipp85{box-shadow:inset 0 0 0 1px #b8923a,0 0 12px rgba(230,190,90,.18)}
.tipp85-info{margin:.35rem 0;font-size:.86rem;color:#e9d9b0}
.tipp85-tag{display:inline-block;font-size:.72rem;padding:.08rem .4rem;border-radius:3px;background:#4a3a14;border:1px solid #b8923a;color:#f3d68a;letter-spacing:.04em;text-transform:uppercase}
.tipp85-band{display:flex;gap:.45rem;align-items:center;flex-wrap:wrap;margin:0 0 .5rem;padding:.35rem .6rem;border-radius:4px;background:linear-gradient(90deg,#3d2f10,#2a2010);border:1px solid #b8923a;color:#f3d68a}
.tipp85-fx{color:#a9d690;font-size:.85rem}
.tipp85-rev{text-align:center}
.tipp85-karte{position:relative;width:180px;height:120px;margin:.6rem auto;perspective:600px}
.tipp85-vorn,.tipp85-hinten{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:.2rem;border-radius:8px;border:2px solid #b8923a;backface-visibility:hidden;transition:transform ${TIPP85.aufdeckMs}ms cubic-bezier(.3,1.4,.5,1)}
.tipp85-vorn{background:#2a2010;color:#b8923a;font-size:3rem;font-weight:bold}
.tipp85-hinten{background:radial-gradient(circle,#4d3a12,#241a0a);color:#f3d68a;transform:rotateY(180deg)}
.tipp85-karte.auf .tipp85-vorn{transform:rotateY(-180deg)}
.tipp85-karte.auf .tipp85-hinten{transform:rotateY(0);box-shadow:0 0 22px rgba(243,214,138,.55)}
.tipp85-ic{font-size:1.6rem}
@media (prefers-reduced-motion:reduce){.tipp85-vorn,.tipp85-hinten{transition:none}}
`;document.head.appendChild(st)})();
