'use strict';
/* Sold und Stahl – geführter erster Kampf (Teil 306)
   Kein Lehrtext vorweg: Eine Zeile über dem Kampffeld-Kasten sagt immer nur das, was gerade dran ist, und verschwindet,
   sobald man es einmal getan hat. Nur in neuen Spielen, bis zum ersten Sieg, jederzeit abschaltbar.
   Der allererste Auftrag ist außerdem etwas milder (LK306). Zustand: S.lehr306 = {ok:{Schritt:1}, aus}. */

/** Stellschrauben (erster Kampf). */
const LK306={bisTag:8,treffer:-6,leben:.88,mehrFeinde:0};
const lehrAn306=()=>!!(S&&S.lehr306&&!S.lehr306.aus&&!(S.wins>0)&&B&&!B.over);
const lehrOk306=k=>{if(S.lehr306)S.lehr306.ok[k]=1};
const tipp306=()=>matchMedia('(pointer:coarse)').matches?'Tippt':'Klickt';

const newGame__306_vor=newGame;
function newGame__306(){const r=newGame__306_vor.apply(this,arguments);S.lehr306={ok:{}};return r}
newGame=newGame__306;
// Das allererste Spiel entsteht schon beim Laden, also vor dieser Datei
if(typeof S!=='undefined'&&S&&S.day===1&&!S.wins&&!S.lehr306)S.lehr306={ok:{}};

/** Der eine Satz, der gerade zählt: [Schritt, Text] oder null. */
function lehrSatz306(){
  const ok=S.lehr306.ok,T=tipp306();
  if(B.setup)return['stellung','Schildträger nach vorn, Schütze dahinter. '+T+' jemanden an, um ihn zu versetzen, dann beginnt den Kampf.'];
  const u=active();if(!u||u.side!=='p'||B.busy)return null;
  const w=WEAPONS[u.weapon],n=u.name.split(' ')[0],F=foesOf(u),kost=apCost(u),p=B.preview,da=F.filter(f=>canHit(u,u.c,u.r,f)),nah=F.filter(f=>udist(f,u)===1);
  if(p&&p.type==='attack'&&p.ok&&!ok.schlag)return['schlag',`${p.hc.chance} % Trefferchance. ${T} noch einmal auf den Feind, dann ${w.ranged?'fliegt der Schuss':'schlägt '+n+' zu'}.`];
  if(p&&p.type==='move'&&!ok.gehen)return['gehen',`Das kostet ${p.cost} von ${u.ap} Aktionspunkten. ${T} noch einmal auf das Feld, dann geht ${n} hin.`];
  if(da.length&&u.ap>=kost&&!ok.schlag)return['schlag',`${esc(da[0].name)} ist in Reichweite. ${T} den Feind an und seht euch die Trefferchance an.`];
  if(u.ap<kost&&!ok.ende)return['ende',`${n} fehlt die Kraft für noch einen ${w.ranged?'Schuss':'Schlag'}. „Zug beenden“, dann ist der Nächste an der Reihe.`];
  if(!w.ranged&&!ok.zange&&!da.length&&F.some(f=>B.units.some(x=>x!==u&&!x.dead&&team(x)==='p'&&udist(x,f)===1)))return['zange','Zwei gegen einen: Steht schon ein Kamerad am Feind, trefft ihr ihn leichter. Geht dazu.'];
  if(w.ranged&&nah.length&&!ok.bedraengt)return['bedraengt',`${n} ist bedrängt und kann so nicht schießen. Erst einen Schritt weg vom Feind.`];
  if(!ok.verletzt&&u.hp<u.hpMax*.45)return['verletzt',`${n} ist schwer angeschlagen. Zurück in die zweite Reihe, ein anderer soll den Schlag nehmen.`];
  if(!da.length&&!u.moved&&!ok.warten)return['warten',w.ranged?`Noch kein Ziel. ${T} ein helles Feld, um ${n} näher heranzubringen, aber lasst den Schild davor.`:`Noch kein Feind in Reichweite. Rückt ein Stück vor (${T.toLowerCase()} ein helles Feld) oder beendet den Zug und lasst sie kommen.`];
  if(!ok.hoehe&&B.reach&&[...B.reach.keys()].some(k=>{const t=tileAt(...unkey(k));return t&&(t.h||0)>hgt(u.c,u.r)}))return['hoehe','In der Nähe liegt eine Anhöhe. Von oben trefft ihr besser und härter.'];
  return null}
function lehrZeile306(){const P=$('panel');if(!P)return;let el=$('lehr306');const s=lehrAn306()?lehrSatz306():null;
  if(!s){if(el)el.remove();return}
  if(!el){el=document.createElement('div');el.id='lehr306'}
  el.innerHTML=`<p>${s[1]}</p><button type="button" id="lehr306-aus">Ich kenne das</button>`;P.prepend(el);el.dataset.k=s[0];
  $('lehr306-aus').onclick=()=>{S.lehr306.aus=1;save();lehrZeile306()}}

const renderPanel__306_vor=renderPanel;
function renderPanel__306(){const r=renderPanel__306_vor.apply(this,arguments);try{lehrZeile306()}catch(e){errLog('erster-kampf',String(e),'zeile')}return r}
renderPanel=renderPanel__306;

/* Erledigt ist ein Schritt, wenn man ihn getan hat. */
const doAttack__306_vor=doAttack;
async function doAttack__306(a){if(a&&a.side==='p'&&lehrAn306())lehrOk306('schlag');return doAttack__306_vor.apply(this,arguments)}
doAttack=doAttack__306;
const moveAlong__306_vor=moveAlong;
async function moveAlong__306(u){const an=u&&u.side==='p'&&lehrAn306();const h=an?hgt(u.c,u.r):0;const r=await moveAlong__306_vor.apply(this,arguments);
  try{if(an&&B){['gehen','warten','bedraengt'].forEach(lehrOk306);if(foesOf(u).some(f=>udist(f,u)===1))lehrOk306('zange');if(hgt(u.c,u.r)>h)lehrOk306('hoehe')}}catch(e){errLog('erster-kampf',String(e),'gehen')}return r}
moveAlong=moveAlong__306;
const endTurn__306_vor=endTurn;
function endTurn__306(){try{const u=active(),el=$('lehr306');if(u&&u.side==='p'&&lehrAn306()){if(el&&el.dataset.k!=='schlag')lehrOk306(el.dataset.k);if(u.ap<apCost(u))lehrOk306('ende')}}catch(e){errLog('erster-kampf',String(e),'ende')}return endTurn__306_vor.apply(this,arguments)}
endTurn=endTurn__306;

/** Milder Einstieg: Der erste Auftrag einer neuen Kompanie bringt höchstens so viele Feinde wie eigene Leute. */
const startBattle__306_vor=startBattle;
function startBattle__306(c){const r=startBattle__306_vor.apply(this,arguments);
  try{if(lehrAn306()&&B.setup&&S.day<=LK306.bisTag&&c&&!c.wag67&&!c.crisisBoss){
      const E=B.units.filter(u=>u.side==='e'),max=alive('p').length+LK306.mehrFeinde;
      while(E.length>max){const i=E.findLastIndex(u=>!u.anf302&&!FOES[u.foe].boss);if(i<0)break;B.units.splice(B.units.indexOf(E[i]),1);E.splice(i,1)}
      E.forEach(u=>{u.ms+=LK306.treffer;u.rs+=LK306.treffer;u.hp=u.hpMax=Math.round(u.hpMax*LK306.leben)});renderPanel()}}catch(e){errLog('erster-kampf',String(e),'startBattle')}
  return r}
startBattle=startBattle__306;
(function(){const st=document.createElement('style');st.textContent=`
#lehr306{display:flex;align-items:center;gap:.6rem;margin:0 0 .5rem;padding:.5rem .7rem;border-left:3px solid var(--brass);background:var(--panel);color:var(--text)}
#lehr306~.setup-box>.hint{display:none}
#lehr306 p{margin:0;flex:1;font-size:1rem;line-height:1.35}
#lehr306 button{flex:none;font-size:.78rem;padding:.3rem .5rem;min-height:2.6rem;opacity:.85}`;document.head.appendChild(st)})();
