'use strict';
/* Sold und Stahl – Gegner mit eigenem Verhalten (Teil 304)
   Wölfe      umkreisen euch erst und springen dann gemeinsam, am liebsten auf Vereinzelte und von zwei Seiten.
   Diebe      wollen den Beutesack auf dem Feld. Wer ihn hat, rennt. Entkommt er, fehlt nur der Sack, nie euer Gold.
   Haufen     verlieren den Mut, wenn ihr Hauptmann fällt.
   Ritter     suchen den Zweikampf mit eurem stärksten Mann.
   Kein Verhalten erhöht Werte; es ändert nur, was die Gegner tun. */

/** Stellschrauben (Gegnerverhalten). */
const GV304={
  kreisRunden:1,        // so oft lauert ein Wolf höchstens, bevor er springt
  kreisAbstand:[2,4],   // Abstand zum nächsten Söldner beim Umkreisen
  allein:16,            // Zielwert: Söldner ohne Kameraden neben sich
  gegenueber:10,        // Zielwert: ein Wolf steht schon auf der anderen Seite
  sackChance:.55,       // Anteil der Diebeskämpfe mit Beutesack
  sackGold:[25,55],sackStufe:12, // Goldinhalt, dazu je Gefahrenstufe
  mutVerlust:-25,       // Moral, wenn der Hauptmann fällt
  zweikampf:14,         // Zielwert: stärkster Söldner für Ritter
  anfuehrer:['hauptmann','raubritter'],
  haufen:['dieb','wilderer','deserteur','armbruster'],
  ritter:['raubritter'],
};
const wolf304=u=>!!u&&!!u.foe&&/wolf|rudel/i.test(u.foe)&&u.weapon==='biss';
const dieb304=u=>!!u&&u.foe==='dieb'&&u.nem==null;
const einmal304=(k,t)=>{B.txt304=B.txt304||{};if(B.txt304[k])return;B.txt304[k]=1;addLog(t,'sys')};

/* ---------- Beutesack ---------- */
/** Legt in Kämpfen gegen Strauchdiebe manchmal einen Beutesack aufs Feld (nur zusätzlicher Gewinn). */
function sack304(contract){
  if(B.ziel302||contract.wag67||contract.karte301===undefined&&!B.zone301||B.units.filter(dieb304).length<2||Math.random()>=GV304.sackChance)return;
  const p=ziel302Frei(kf301Mass().L>>1);if(!p)return;
  B.sack304={c:p[0],r:p[1],gold:Math.round((R(...GV304.sackGold)+GV304.sackStufe*(FOE_TIER||0))/5)*5};
  addLog(`Auf dem Feld liegt ein Beutesack (${B.sack304.gold} Gold). Die Diebe wollen ihn auch.`,'sys')}
function sackGeben304(u){const s=B.sack304;s.weg='uns';s.traeger=null;S.gold+=s.gold;if(u)float(u,'+'+s.gold+' Gold','#e3b866',1.05,1);addLog(`${u?u.name+' sichert den':'Ihr nehmt den'} Beutesack: ${s.gold} Gold.`,'sys');snd('muenzen')}
/** Nach jedem Schritt und Schlag: Wer hat den Sack? */
function sackPruefen304(){const s=B&&B.sack304;if(!s||s.weg||B.setup)return;
  if(s.traeger){if(!s.traeger.dead)return;s.c=s.traeger.c;s.r=s.traeger.r;const fort=s.traeger.fled;s.traeger=null;if(fort){s.weg='dieb';return}}
  const u=unitAt(s.c,s.r);if(!u)return;
  if(u.side==='p')sackGeben304(u);else if(dieb304(u)){s.traeger=u;float(u,'Beute!','#e3b866',1,1);addLog(u.name+' hat den Beutesack und will damit fort.','sys')}}

/* ---------- Züge ---------- */
/** Bestes erreichbares Feld nach Bewertung (kleiner ist besser) oder null. */
function feld304(u,wert){const rm=reach(u);let best=null,bs=1e9;for(const[k,v]of rm){const[c,r]=unkey(k),w=wert(c,r,v);if(w<bs){bs=w;best=k}}return best?{k:best,rm,hier:!rm.get(best).prev}:null}
/** Wolfszug: lauern, solange das Rudel noch nicht gemeinsam springen kann. true = Zug ist gemacht. */
async function wolfZug304(u){
  const P=foesOf(u),W=B.units.filter(x=>wolf304(x)&&!x.dead&&team(x)===team(u));
  if((u.kreis304||0)>=GV304.kreisRunden||W.length<2||!P.length||B.round>3)return false;
  if(W.some(x=>P.some(f=>udist(x,f)===1)))return false;                 // Der Sprung hat begonnen
  u.kreis304=(u.kreis304||0)+1;const M=kf301Mass(),[lo,hi]=GV304.kreisAbstand,seite=W.indexOf(u)%2?1:-1,mitte=(M.Q-1)/2;
  const f=feld304(u,(c,r,v)=>{const d=Math.min(...P.map(p=>hdist(p.c,p.r,c,r)));const q=M.hoch?c:r;
    return(d<lo?40:d>hi?(d-hi)*4:0)-seite*(q-mitte)*2+kf301Tiefe(c,r)*.6-(tileAt(c,r).t==='wald'?1.5:0)+v.cost*.01});
  if(!f)return false;const tok=B;B.busy=true;renderPanel();await sleep(D(260));if(B!==tok||B.over)return true;
  einmal304('wolf','Die Wölfe umkreisen euch. Wer allein steht, wird zuerst angesprungen.');
  if(!f.hier)await moveAlong(u,pathTo(f.rm,f.k),f.rm.get(f.k).cost);if(B!==tok||B.over)return true;
  if(!u.dead)float(u,'lauert','#c9b48a',.75);if(checkEnd())return true;B.busy=false;await sleep(D(160));if(B===tok&&!B.over)endTurn();return true}
/** Diebeszug: zum Sack oder mit dem Sack vom Feld. true = Zug ist gemacht. */
async function diebZug304(u){const s=B.sack304;if(!s||s.weg)return false;const P=foesOf(u),M=kf301Mass(),tok=B;
  const los=async f=>{B.busy=true;renderPanel();await sleep(D(280));if(B!==tok||B.over)return;if(!f.hier)await moveAlong(u,pathTo(f.rm,f.k),f.rm.get(f.k).cost)};
  const ende=async()=>{if(B!==tok||B.over)return true;sackPruefen304();if(checkEnd())return true;B.busy=false;await sleep(D(160));if(B===tok&&!B.over)endTurn();return true};
  if(s.traeger===u){
    const f=feld304(u,(c,r,v)=>-kf301Tiefe(c,r)*10-Math.min(3,...P.map(p=>hdist(p.c,p.r,c,r)))+v.cost*.01);if(!f)return false;
    await los(f);if(B!==tok||B.over)return true;
    if(!u.dead&&kf301Tiefe(u.c,u.r)>=M.L-1&&!P.some(p=>!p.dead&&udist(p,u)===1)){u.dead=true;u.fled=true;u.weg302=1;s.weg='dieb';s.traeger=null;addLog(u.name+' entkommt mit dem Beutesack.','kill')}
    return ende()}
  if(s.traeger)return false;
  const D1=B.units.filter(x=>dieb304(x)&&!x.dead).sort((a,b)=>hdist(a.c,a.r,s.c,s.r)-hdist(b.c,b.r,s.c,s.r));
  if(D1[0]!==u||P.some(p=>udist(p,u)===1))return false;
  const g=distField__52_vor([{c:s.c,r:s.r}]),hier=g.get(key(u.c,u.r))??999,f=feld304(u,(c,r,v)=>(g.get(key(c,r))??999)+v.cost*.01);if(!f||f.hier||(g.get(f.k)??999)>=hier)return false;
  await los(f);return ende()}

const runAI__304_vor=runAI;
async function runAI__304(u){
  if(u&&!u.dead&&B&&!B.over&&!B.setup&&u.side==='e'&&u.nem==null){try{
    if(wolf304(u)&&await wolfZug304(u))return;
    if(dieb304(u)&&await diebZug304(u))return}catch(e){errLog('gegnerverhalten',String(e&&e.stack||e).slice(0,300),'runAI');if(!B||B.over)return}}
  return runAI__304_vor.apply(this,arguments)}
runAI=runAI__304;

const targetValue__304_vor=targetValue;
function targetValue__304(u,t){let v=targetValue__304_vor.apply(this,arguments);
  try{if(!u||!t||u.side!=='e'||t.side!=='p')return v;
    if(wolf304(u)){if(!B.units.some(x=>!x.dead&&x!==t&&team(x)===team(t)&&udist(x,t)===1))v+=GV304.allein;
      if(B.units.some(x=>!x.dead&&x!==u&&wolf304(x)&&udist(x,t)===1&&hdist(x.c,x.r,u.c,u.r)>=2))v+=GV304.gegenueber}
    else if(GV304.ritter.includes(u.foe)&&t.lvl&&t.lvl===Math.max(...B.units.filter(x=>x.side==='p'&&!x.dead).map(x=>x.lvl||1)))v+=GV304.zweikampf}catch(e){}
  return v}
targetValue=targetValue__304;

const onFall__304_vor=onFall;
function onFall__304(t){const r=onFall__304_vor.apply(this,arguments);
  try{if(B&&!B.over&&t.side==='e'&&(GV304.anfuehrer.includes(t.foe)||t.anf302)){const H=B.units.filter(x=>!x.dead&&x.side==='e'&&GV304.haufen.includes(x.foe));
      if(H.length){addLog(`${t.name} ist gefallen. Seine Leute sehen sich nach einem Weg hinaus um.`,'sys');H.forEach(x=>changeMorale(x,GV304.mutVerlust,'Anführer gefallen'))}}}catch(e){errLog('gegnerverhalten',String(e),'onFall')}
  return r}
onFall=onFall__304;

const moveAlong__304_vor=moveAlong;
async function moveAlong__304(){const r=await moveAlong__304_vor.apply(this,arguments);try{sackPruefen304()}catch(e){errLog('gegnerverhalten',String(e),'moveAlong')}return r}
moveAlong=moveAlong__304;
const checkEnd__304_vor=checkEnd;
function checkEnd__304(){if(B&&!B.over)try{sackPruefen304()}catch(e){}return checkEnd__304_vor.apply(this,arguments)}
checkEnd=checkEnd__304;
const finishBattle__304_vor=finishBattle;
function finishBattle__304(o){const s=B&&!B.over&&B.sack304;if(s&&o==='win'&&!s.weg)try{sackGeben304(null)}catch(e){errLog('gegnerverhalten',String(e),'finishBattle')}return finishBattle__304_vor.apply(this,arguments)}
finishBattle=finishBattle__304;
const startBattle__304_vor=startBattle;
function startBattle__304(c){const r=startBattle__304_vor.apply(this,arguments);try{if(B&&!B.over&&(B.setup||B.round===1))sack304(c||{})}catch(e){errLog('gegnerverhalten',String(e),'startBattle')}return r}
startBattle=startBattle__304;

/* ---------- Anzeige ---------- */
function sackBild304(g,x,y,s){g.save();g.translate(x,y);g.fillStyle='rgba(0,0,0,.4)';g.beginPath();g.ellipse(0,s*.02,s*.5,s*.16,0,0,7);g.fill();const v=g.createRadialGradient(-s*.12,-s*.4,s*.05,0,-s*.3,s*.55);v.addColorStop(0,'#c09a62');v.addColorStop(1,'#5c4022');g.fillStyle=v;g.strokeStyle='#170e07';g.lineWidth=1.3;
  g.beginPath();g.moveTo(-s*.13,-s*.62);g.bezierCurveTo(-s*.62,-s*.4,-s*.55,0,0,0);g.bezierCurveTo(s*.55,0,s*.62,-s*.4,s*.13,-s*.62);g.closePath();g.fill();g.stroke();
  g.beginPath();g.moveTo(-s*.13,-s*.62);g.lineTo(-s*.24,-s*.8);g.lineTo(s*.22,-s*.82);g.lineTo(s*.13,-s*.62);g.closePath();g.fill();g.stroke();g.strokeStyle='#d8b45a';g.lineWidth=2;g.beginPath();g.moveTo(-s*.16,-s*.62);g.lineTo(s*.16,-s*.62);g.stroke();g.restore()}
const zielZeichnen302__304_vor=zielZeichnen302;
function zielZeichnen302__304(ctx,now){const r=zielZeichnen302__304_vor.apply(this,arguments);const s=B&&B.sack304;
  if(s&&!s.weg&&!B.over){if(s.traeger){const[x,y]=unitPos(s.traeger,now);sackBild304(ctx,x+HS*.6,y+HS*.5,HS*.5)}else{const[x,y]=center(s.c,s.r);sackBild304(ctx,x,y+HS*.4,HS*.72)}}
  return r}
zielZeichnen302=zielZeichnen302__304;
