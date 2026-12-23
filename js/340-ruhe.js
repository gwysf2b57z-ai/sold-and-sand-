'use strict';
/* Sold und Stahl – Ruhe zwischen den Kämpfen (Teil 340, v97)
   Befund (dev/tempo-messung.js, v95): Nach jedem Sieg wurde irgendetwas besser, das Siegfenster zeigte im Schnitt
   über sechs Kästen, dazu kamen Einblendungen, und auf dem Weg zum nächsten Kampf lagen drei bis fünf Fenster.
   Hier:
   1) Nach einem Kampf gibt es eine Weile keine Überfälle und keine Ereignisse, danach Ereignisse mit Abstand.
      Nichts verfällt: Fällige Geschichten warten, Banden bleiben auf der Karte.
   2) Siegfenster: Kleinkram (Fortschrittszeilen, Waffenruhm, Held, Sammelbuch, Trophäe, Kette) steht zugeklappt
      unter „Bericht im Einzelnen“ statt in eigenen Kästen und Einblendungen.
   3) Laufbahnränge und Prägungen brauchen mehr Übung. Erreichtes bleibt.
   Dazu gehören AUFSTIEG (js/08), LICHT (js/30) und reiseMs (js/29). Spielstand: S.ruhe340={kampf,szene} in Spielstunden. */

/** Stellschrauben (Ruhe). */
const RUHE340={
  nachKampf:30,     // so viele Spielstunden nach einem Kampf ohne Überfall und Ereignis
  szenenAbstand:60, // so viele Spielstunden mindestens zwischen zwei Ereignissen
  uebung:1.5,       // Faktor auf den Bedarf für Laufbahnränge und Prägungen
};
/** Spielzeit in Stunden. */
const zeit340=()=>(S.day||0)*24+(S.hours||0);
/** Spielstand-Feld (alte Spielstände bekommen es still). */
function ruhe340(){if(!S.ruhe340||typeof S.ruhe340!=='object')S.ruhe340={};return S.ruhe340}
/** Liegt der letzte Kampf erst kurz zurück? */
function nachKampf340(){const t=ruhe340().kampf;return t!=null&&zeit340()-t<RUHE340.nachKampf}
/** Ist gerade Ruhe vor Ereignissen? */
function szenenRuhe340(){const t=ruhe340().szene;return nachKampf340()||(t!=null&&zeit340()-t<RUHE340.szenenAbstand)}

for(const T of Object.values(JOB_TRIALS))if(T&&Array.isArray(T.need))T.need=T.need.map(n=>Math.round(n*RUHE340.uebung));
for(const P of Object.values(PRAEG))if(P&&P.need)P.need=Math.round(P.need*RUHE340.uebung);

/* ---------- 1) Luft unterwegs ---------- */
const sagaDue__340_vor=sagaDue;
/** Schicht 340: Fällige Geschichten warten, bis Ruhe war. */
function sagaDue__340(){return !szenenRuhe340()&&sagaDue__340_vor.apply(this,arguments)}
sagaDue=sagaDue__340;
const runSaga__340_vor=runSaga;
function runSaga__340(){ruhe340().szene=zeit340();return runSaga__340_vor.apply(this,arguments)}
runSaga=runSaga__340;
const runEvent__340_vor=runEvent;
/** Schicht 340: In der Ruhezeit fällt das Zufallsereignis aus. */
function runEvent__340(){if(szenenRuhe340())return Promise.resolve(null);ruhe340().szene=zeit340();return runEvent__340_vor.apply(this,arguments)}
runEvent=runEvent__340;
const moveBands__340_vor=moveBands;
/** Schicht 340: Nach einem Kampf rücken Banden nicht nach, nur Händler und Reisende ziehen weiter. */
function moveBands__340(){if(nachKampf340())return moveTrav();return moveBands__340_vor.apply(this,arguments)}
moveBands=moveBands__340;
const bandContact__340_vor=bandContact;
/** Schicht 340: Nach einem Kampf stellt keine Bande die Kompanie. Wer selbst auf eine Bande zieht, bekommt den Kampf. */
function bandContact__340(){const b=bandContact__340_vor.apply(this,arguments);
  if(!b||!nachKampf340()||(b.c===S.party.c&&b.r===S.party.r&&!(W.path&&W.path.length)))return b;return null}
bandContact=bandContact__340;

/* ---------- 2) Ruhiges Siegfenster ---------- */
const finishBattle__340_vor=finishBattle;
function finishBattle__340(){const neu=B&&!B.over;if(neu){B.leise340=[];ruhe340().kampf=zeit340()}return finishBattle__340_vor.apply(this,arguments)}
finishBattle=finishBattle__340;

/** Der Kasten „Bericht im Einzelnen“ im Ergebnisfenster (js/45), bei Bedarf neu angelegt. */
function berichtKasten340(d){let k=d.querySelector('details.abk-more');
  if(!k){k=document.createElement('details');k.className='abk abk-more';k.open=ABK.more;
    k.innerHTML='<summary><span>Bericht im Einzelnen</span></summary><div class="abk-body"></div>';k.addEventListener('toggle',()=>{ABK.more=k.open});
    const vor=d.querySelector('details.abk-pts')||d.querySelector(':scope>button');if(vor)vor.before(k);else d.appendChild(k)}
  return k.querySelector('.abk-body')}
/** Räumt den Kleinkram des Ergebnisfensters in den Bericht. */
function ruhigesFenster340(){const d=document.querySelector('#overlay-root .dialog');if(!d||!B||!B.over)return;
  const h=d.querySelector(':scope>h2');if(!h||!/^(Sieg|Rückzug|Niederlage)$/.test(h.textContent.trim()))return;
  const weg=[...d.querySelectorAll(':scope>.kampf66,:scope>.wr80-box,:scope>.h82-card')];
  if(weg.length){const k=berichtKasten340(d);weg.forEach(e=>k.appendChild(e))}
  (B.leise340||[]).forEach(z=>{if(!z.el||!z.el.isConnected){z.el=document.createElement('p');z.el.className='leise340';z.el.textContent=z.t;berichtKasten340(d).appendChild(z.el)}})}
/** Meldet etwas im Bericht statt als Einblendung. Gibt false zurück, wenn kein Ergebnisfenster offen ist. */
function leise340(t){if(!B||!B.over||!B.leise340||!document.querySelector('#overlay-root .dialog'))return false;
  B.leise340.push({t});ruhigesFenster340();return true}
const showOverlay__340_vor=showOverlay;
function showOverlay__340(){const r=showOverlay__340_vor.apply(this,arguments);try{ruhigesFenster340()}catch(e){errLog('ruhe',String(e&&e.message||e),'fenster')}return r}
showOverlay=showOverlay__340;

/** Text aus HTML, Zeilenumbrüche werden zu Leerzeichen. */
const nurText340=h=>{const d=document.createElement('div');d.innerHTML=String(h).replace(/<br\s*\/?>/gi,' ');return d.textContent.trim()};
const sb65Toast__340_vor=sb65Toast;
function sb65Toast__340(t){if(!leise340(t))return sb65Toast__340_vor.apply(this,arguments)}
sb65Toast=sb65Toast__340;
const tw81Toast__340_vor=tw81Toast;
function tw81Toast__340(t){if(!leise340(nurText340(t)))return tw81Toast__340_vor.apply(this,arguments)}
tw81Toast=tw81Toast__340;
const k83Hinweis__340_vor=k83Hinweis;
function k83Hinweis__340(t){if(!leise340(t))return k83Hinweis__340_vor.apply(this,arguments)}
k83Hinweis=k83Hinweis__340;
