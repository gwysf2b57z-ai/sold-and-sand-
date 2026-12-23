'use strict';
/* Sold und Stahl – Befehle an alle (Teil 342, v99)
   „Alle warten“: Alle eigenen Söldner, die in dieser Runde noch nicht dran waren, rücken ans Ende der Zugfolge.
   „Runde beenden“: Alle eigenen Söldner lassen den Rest der Runde aus. Solange noch welche ausstehen, hält „Anhalten“ das auf. */

/** Stellschraube: Pause in ms, bevor ein Söldner seinen Zug auslässt (Zeit zum Anhalten). */
const PAUSE342=350;
/** Zeitpunkt des letzten „Anhalten“, damit derselbe Fingertipp nicht gleich wieder „Runde beenden“ auslöst. */
let HALT342=-1e9;

/** Eigene Söldner, die jetzt noch abwarten können. Wer schon gehandelt oder gewartet hat, zählt nicht. */
function warteListe342(){
  if(!B||B.over||B.setup)return[];
  const L=B.order.slice(B.idx).filter((u,i)=>u.side==='p'&&!u.dead&&!u.waited&&(i>0||u.ap>=u.apMax));
  // Warten bringt nur etwas, wenn danach noch jemand anderes an der Reihe ist
  return L.length&&B.order.slice(B.order.indexOf(L[0])+1).some(u=>!u.dead&&!L.includes(u))?L:[]}

/** Lässt den Rest der Runde für die eigenen Leute gerade aus? */
const rundeAus342=()=>!!(B&&!B.over&&B.aus342===B.round);

/** Kann der Spieler gerade befehlen? */
const amZug342=()=>{const u=B&&!B.over&&!B.setup&&!B.busy&&active();return!!(u&&u.side==='p'&&!u.dead)};

/** Alle eigenen Söldner warten ab, ihre Reihenfolge untereinander bleibt. */
function alleWarten342(){
  if(!amZug342())return;const L=warteListe342();if(!L.length)return;
  const vorn=active();retreatArm=false;PH.self=null;
  L.forEach(u=>{u.waited=true;habit(u,'wait')});
  B.order=[...B.order.filter(u=>!L.includes(u)),...L];
  addLog(L.length===1?L[0].name+' wartet ab.':`${L.length} Söldner warten ab.`,'sys');
  B.aeTok=null;
  if(active()!==vorn)beginTurn(active());else renderPanel()}

/** Beendet den laufenden Zug und lässt alle weiteren eigenen Züge dieser Runde aus. */
function rundeBeenden342(){
  if(!amZug342()||performance.now()-HALT342<400)return;retreatArm=false;PH.self=null;B.aus342=B.round;
  addLog('Die Kompanie hält für diese Runde still.','sys');endTurn()}

/** Nimmt „Runde beenden“ zurück: Wer noch nicht dran war, zieht wieder selbst. */
function anhalten342(){if(!rundeAus342())return;HALT342=performance.now();B.aus342=0;addLog('Die Kompanie macht weiter.','sys');
  if(B.pass342){B.pass342=null;B.busy=false}renderPanel()}

/* Betäubte und an Wunden Gestorbene rücken von selbst weiter, sie dürfen nicht zusätzlich ausgelassen werden. */
const statusTurnStart__342_vor=statusTurnStart;
function statusTurnStart__342(){const r=statusTurnStart__342_vor.apply(this,arguments);if(B)B.entfaellt342=!!r;return r}
statusTurnStart=statusTurnStart__342;

const beginTurn__342_vor=beginTurn;
function beginTurn__342(u){
  if(B)B.entfaellt342=false;
  const r=beginTurn__342_vor.apply(this,arguments);
  if(rundeAus342()&&u===active()&&amZug342()&&!B.entfaellt342){
    const b=B,marke=b.pass342={};b.busy=true;renderPanel();
    setTimeout(()=>{if(B!==b||b.over||b.pass342!==marke)return;b.pass342=null;b.busy=false;endTurn()},D(PAUSE342))}
  return r}
beginTurn=beginTurn__342;

/** Zeile mit beiden Knöpfen unter den Aktionen. Sie bleibt auch im Zug der Gegner stehen, damit nichts springt. */
function zeile342(){
  const P=$('panel');if(!P)return;let el=$('alle342');
  if(!B||B.over||B.setup){if(el)el.remove();return}
  if(!el){el=document.createElement('div');el.id='alle342'}
  const an=amZug342(),aus=rundeAus342()&&B.order.slice(B.idx+(B.pass342?0:1)).some(u=>u.side==='p'&&!u.dead);
  el.innerHTML=`<button type="button" id="b-allewarten" ${an&&warteListe342().length?'':'disabled'}>Alle warten</button>`+
    (aus?'<button type="button" id="b-anhalten">Anhalten</button>':`<button type="button" id="b-rundeende" ${an?'':'disabled'}>Runde beenden</button>`);
  const vor=P.querySelector('.dk-acts,.dk-wait,.actions')||P.querySelector('.unitcard+p.hint');
  if(vor)vor.after(el);else P.append(el);
  $('b-allewarten').onclick=alleWarten342;
  // Im Zug der Gegner wird die Leiste laufend neu gezeichnet, ein Klick ginge dabei verloren. Darum zählt schon das Aufsetzen.
  if(aus)$('b-anhalten').onpointerdown=$('b-anhalten').onclick=anhalten342;else $('b-rundeende').onclick=rundeBeenden342}

const phonePanel__342_vor=phonePanel;
function phonePanel__342(){const r=phonePanel__342_vor.apply(this,arguments);try{zeile342()}catch(e){errLog('alle-befehle',String(e),'phonePanel')}return r}
phonePanel=phonePanel__342;
const renderPanel__342_vor=renderPanel;
function renderPanel__342(){const r=renderPanel__342_vor.apply(this,arguments);try{zeile342()}catch(e){errLog('alle-befehle',String(e),'renderPanel')}return r}
renderPanel=renderPanel__342;
