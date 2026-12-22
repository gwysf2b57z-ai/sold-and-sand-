'use strict';
/* Sold und Stahl – Kampfziele (Teil 302)
   Aufträge können ein eigenes Ziel haben. Grundregel: Ein Ziel ist immer ein ZUSÄTZLICHER Weg zum Sieg.
   Wer alle Gegner fällt, gewinnt wie bisher; ein verfehltes Ziel (Gefangener tot) kostet nur diesen Weg.
   Kein Ziel hat eine Frist.
     anfuehrer  Den Anführer fällen, der Rest flieht.
     bergen     Kiste aufnehmen (Feld betreten) und zurück in die eigenen Reihen tragen.
     befreien   Neben den Gefangenen treten löst die Fesseln, danach muss er die eigenen Reihen erreichen.
     geleit     Der Schützling muss das feindliche Feldende erreichen.
     halten     Eine Zahl Runden halten. Eine Runde zählt nur, wenn kein Feind hinter dem Tor steht.
   Zustand: B.ziel302 (nur im Kampf). Auftrag: CONTRACTS[tpl].ziel = {k,…}. */

/** Stellschrauben (Kampfziele). */
const KZ302={
  heim:1,            // „eigene Reihen“ = höchstens so viele Schritte vom eigenen Rand
  anfuehrerLeben:1.15,
  traegerWert:22,    // Gegner nehmen den Träger der Kiste bevorzugt aufs Korn (Zielwert)
  epRest:.5,         // Anteil der Erfahrung geflohener Gegner bei Sieg über das Ziel
  runden:5,          // Runden, die ein Tor gehalten werden muss
  schuetzling:{hp:58,md:12,rd:16,ap:9},
  abstand:3,         // Schützling geht nur vor, wenn kein Feind so nah ist
  texte:{
    anfuehrer:{n:'Anführer fällen',kurz:'Fällt den Anführer, dann flieht der Rest.',sieg:'Ohne Anführer bricht der Haufen auseinander.'},
    bergen:{n:'Kiste bergen',kurz:'Holt die Kiste und tragt sie zurück in eure Reihen.',sieg:'Die Kiste ist in Sicherheit. Ihr zieht euch geordnet zurück.'},
    befreien:{n:'Gefangenen befreien',kurz:'Tretet neben den Gefangenen und deckt seinen Weg zurück in eure Reihen.',sieg:'Der Gefangene ist frei und in Sicherheit.'},
    geleit:{n:'Schützling geleiten',kurz:'Bringt euren Schützling lebend ans andere Ende des Feldes.',sieg:'Der Schützling ist durch. Die Wegelagerer geben auf.'},
    halten:{n:'Das Tor halten',kurz:'Haltet das Tor. Eine Runde zählt nur, wenn kein Feind hinter der Mauer steht.',sieg:'Das Tor hat gehalten. Der Feind zieht ab.'},
  },
};
/** Ziel eines Auftrags oder null. Wagnis-Aufträge kämpfen immer bis zum Ende. */
function ziel302Von(c){if(!c||c.wag67)return null;const t=CONTRACTS[c.tpl];return t&&!c.foes&&t.ziel&&KZ302.texte[t.ziel.k]?t.ziel:null}

/** Hilfseinheit auf der eigenen Seite (Gefangener, Schützling). */
function ziel302Helfer(name,waffe){const u=unitFromFoe('dieb');const s=KZ302.schuetzling;Object.assign(u,{side:'a',name,short:name[0],z302:1,sex305:/in$/.test(name)?'f':'m',vet:false,hp:s.hp,hpMax:s.hp,md:s.md,rd:s.rd,apMax:s.ap,ap:s.ap,ms:42,morale:90,weapon:waffe,armorKey:'wams',armor:30,armorMax:30,xp:0});return u}
function ziel302Frei(aWunsch){const M=kf301Mass(),m=M.Q>>1;let best=null,bs=1e9;for(let a=2;a<M.L;a++)for(let b=0;b<M.Q;b++){const[c,r]=M.feld(a,b),t=tileAt(c,r);if(!t||t.t==='fels'||t.t==='sumpf'||unitAt(c,r))continue;const w=Math.abs(a-aWunsch)*3+Math.abs(b-m)+Math.random();if(w<bs){bs=w;best=[c,r]}}return best}
/** Richtet das Ziel nach dem Aufbau des Schlachtfelds ein (Aufruf aus js/301). */
function ziel302Start(contract){const d=ziel302Von(contract);if(!d)return;const z=B.ziel302={k:d.k,stand:'offen'};const E=B.units.filter(u=>u.side==='e');
  if(d.k==='anfuehrer'){const u=E.slice().sort((x,y)=>((FOES[y.foe]||{}).boss?500:0)+y.hpMax+y.armorMax-((FOES[x.foe]||{}).boss?500:0)-x.hpMax-x.armorMax)[0];if(!u){B.ziel302=null;return}
    u.hp=u.hpMax=Math.round(u.hpMax*KZ302.anfuehrerLeben);u.anf302=1;if(d.name)u.name=d.name;z.u=u}
  else if(d.k==='bergen'){const p=ziel302Frei(6);z.c=p[0];z.r=p[1]}
  else if(d.k==='befreien'){const p=ziel302Frei(6);z.c=p[0];z.r=p[1];z.name=d.name||'Gefangener'}
  else if(d.k==='geleit'){const u=ziel302Helfer(d.name||'Händler','knueppel');const p=ziel302Frei(2);u.c=p[0];u.r=p[1];B.units.push(u);z.u=u}
  else if(d.k==='halten'){z.runden=0;z.soll=d.runden||KZ302.runden;z.wellen=(d.wellen||[]).map(w=>w.slice())}
  addLog('Ziel: '+KZ302.texte[d.k].kurz,'sys')}

const ziel302Heim=u=>kf301Tiefe(u.c,u.r)<=KZ302.heim;
/** Prüft Aufnehmen, Befreien und Ankommen nach jedem Schritt. */
function ziel302Pruefen(){const z=B&&B.ziel302;if(!z||B.over||B.setup||z.stand==='erfuellt'||z.stand==='verloren')return;
  if(z.k==='anfuehrer'){if(z.u.dead)z.stand='erfuellt'}
  else if(z.k==='bergen'){
    if(z.traeger&&z.traeger.dead){z.c=z.traeger.c;z.r=z.traeger.r;addLog('Die Kiste liegt wieder im Dreck.','sys');z.traeger=null}
    if(!z.traeger){const u=unitAt(z.c,z.r);if(u&&u.side==='p'){z.traeger=u;float(u,'Kiste!','#e3b866',1.1,1);addLog(u.name+' hat die Kiste. Zurück in die eigenen Reihen!','sys');snd('muenzen')}}
    if(z.traeger&&ziel302Heim(z.traeger))z.stand='erfuellt'}
  else if(z.k==='befreien'){
    if(!z.u){const h=alive('p').find(u=>hdist(u.c,u.r,z.c,z.r)<=1);if(h){const frei=unitAt(z.c,z.r)?vmFreiesFeld(z.c,z.r):[z.c,z.r];if(frei){const u=ziel302Helfer(z.name,'speer');u.c=frei[0];u.r=frei[1];B.units.push(u);z.u=u;z.stand='frei';float(u,'Frei!','#9cc46a',1.1,1);addLog(`${h.name} löst die Fesseln. ${z.name} greift nach einem Speer.`,'sys')}}}
    else if(z.u.dead){z.stand='verloren';addLog(`${z.name} ist gefallen. Jetzt hilft nur noch, den Feind zu schlagen.`,'sys')}
    else if(ziel302Heim(z.u))z.stand='erfuellt'}
  else if(z.k==='geleit'){if(z.u.dead){z.stand='verloren';addLog(`${z.u.name} ist gefallen. Jetzt hilft nur noch, den Feind zu schlagen.`,'sys')}else if(kf301Tiefe(z.u.c,z.u.r)>=kf301Mass().L-1)z.stand='erfuellt'}
  else if(z.k==='halten'&&z.runden>=z.soll)z.stand='erfuellt';
  ziel302Leiste()}
/** Neue Angreifer am feindlichen Rand. */
function ziel302Welle(){const z=B.ziel302,w=z.wellen.shift();if(!w)return;const neu=w.map(k=>FOE_UP[k]&&Math.random()<FOE_TIER*.1?FOE_UP[k]:k).map(unitFromFoe),M=kf301Mass();
  for(const u of neu){u.c=-9;u.r=-9;B.units.push(u)}kf301Stellen(neu,(a,b)=>a>=M.L-2?Math.abs(b-(M.Q-1)/2)+(M.L-1-a):null);neu.forEach(u=>{if(u.c<0){B.units.splice(B.units.indexOf(u),1)}});
  addLog('Weitere Angreifer drängen heran!','sys');snd('horn')}

const checkEnd__302_vor=checkEnd;
function checkEnd__302(){const z=B&&B.ziel302;if(!z||B.over)return checkEnd__302_vor.apply(this,arguments);
  try{ziel302Pruefen();
    if(z.stand==='erfuellt'&&alive('p').length){const T=KZ302.texte[z.k],rest=B.units.filter(u=>!u.dead&&team(u)!=='p');
      if(rest.length){const n=B.units.filter(u=>u.side==='p'&&!u.dead),ep=Math.round(rest.reduce((a,u)=>a+(u.xp||0),0)*KZ302.epRest/Math.max(1,n.length));
        rest.forEach(u=>{u.dead=true;u.fled=true;u.weg302=1});if(ep){B.ups=B.ups||[];n.forEach(u=>gainXp(u.ref,ep,B.ups))}}
      addLog(T.sieg,'sys');z.fertig=1;ziel302Leiste();finishBattle('win');return true}
    if(z.k==='halten'&&z.wellen.length&&!B.units.some(u=>!u.dead&&team(u)!=='p')&&alive('p').length){ziel302Welle();return false}}
  catch(e){errLog('kampfziel',String(e&&e.stack||e).slice(0,300),'checkEnd')}
  return checkEnd__302_vor.apply(this,arguments)}
checkEnd=checkEnd__302;

const startRound__302_vor=startRound;
function startRound__302(){const z=B&&B.ziel302;
  try{if(z&&!B.over&&z.k==='halten'&&B.round>1&&z.gez!==B.round){z.gez=B.round;
      if(B.units.some(u=>!u.dead&&team(u)!=='p'&&kf301Tiefe(u.c,u.r)<=1))addLog('Ein Feind steht hinter dem Tor. Diese Runde zählt nicht.','sys');else z.runden++;
      if(z.wellen.length&&z.runden<z.soll&&B.round%2===1)ziel302Welle()}
    if(z&&z.u&&z.u.z302&&!z.u.dead)z.u.morale=90}catch(e){errLog('kampfziel',String(e),'startRound')}
  const r=startRound__302_vor.apply(this,arguments);try{ziel302Leiste()}catch(e){}return r}
startRound=startRound__302;
const beginTurn__302_vor=beginTurn;
function beginTurn__302(){if(B&&B.ziel302&&!B.over&&!B.setup&&B.ziel302.k==='halten'&&checkEnd())return;return beginTurn__302_vor.apply(this,arguments)}
beginTurn=beginTurn__302;

const moveAlong__302_vor=moveAlong;
async function moveAlong__302(){const r=await moveAlong__302_vor.apply(this,arguments);try{if(B&&B.ziel302)ziel302Pruefen()}catch(e){errLog('kampfziel',String(e),'moveAlong')}return r}
moveAlong=moveAlong__302;

/* ---------- KI: Schützling geht seinen Weg, Gegner jagen den Träger ---------- */
const runAI__302_vor=runAI;
async function runAI__302(u){const z=B&&B.ziel302;
  if(!z||!u||!u.z302||u.dead||B.over)return runAI__302_vor.apply(this,arguments);
  const tok=B;B.busy=true;renderPanel();await sleep(D(300));if(B!==tok||B.over)return;
  const M=kf301Mass(),heim=z.k==='befreien',foes=foesOf(u),rm=reach(u),nahe=(c,r)=>foes.length?Math.min(...foes.map(f=>hdist(f.c,f.r,c,r))):99;
  const zu=[];for(let b=0;b<M.Q;b++){const[c,r]=M.feld(heim?KZ302.heim:M.L-1,b);if(tileAt(c,r).t!=='fels')zu.push({c,r})}
  const f=distField__52_vor(zu);let best=null,bs=(f.get(key(u.c,u.r))??999)+(nahe(u.c,u.r)<KZ302.abstand&&!heim?6:0)-.1;
  for(const[k,v]of rm){if(!v.prev)continue;const[c,r]=unkey(k);const n=nahe(c,r);const w=(f.get(k)??999)+(heim?(n<=1?4:0):n<=1?14:n<KZ302.abstand?6:0);if(w<bs){bs=w;best=k}}
  if(best){await moveAlong(u,pathTo(rm,best),rm.get(best).cost)}
  if(B!==tok||B.over)return;
  if(!checkEnd()){const w=WEAPONS[u.weapon],t=!u.dead&&u.ap>=w.ap&&foesOf(u).find(x=>canHit(u,u.c,u.r,x));if(t){await doAttack(u,t);if(B!==tok||B.over)return;if(checkEnd())return}
    B.busy=false;await sleep(D(150));if(B===tok&&!B.over)endTurn()}}
runAI=runAI__302;
const targetValue__302_vor=targetValue;
function targetValue__302(u,t){const v=targetValue__302_vor.apply(this,arguments);const z=B&&B.ziel302;return z&&z.traeger===t&&team(u)!=='p'?v+KZ302.traegerWert:v}
targetValue=targetValue__302;

/* ---------- Anzeige ---------- */
/** Eine schmale Zeile am oberen Kartenrand. */
function ziel302Leiste(){const z=B&&B.ziel302,w=$('map-wrap');let el=$('ziel302');if(!z||!w){if(el)el.remove();return}
  if(!el){el=document.createElement('div');el.id='ziel302';w.before(el)}
  const T=KZ302.texte[z.k];let s='';
  if(z.k==='bergen')s=z.traeger?z.traeger.name.split(' ')[0]+' trägt sie heim':'';else if(z.k==='befreien')s=z.stand==='frei'?'Deckt den Rückweg':z.stand==='verloren'?'Verloren: Feind schlagen':'';
  else if(z.k==='geleit')s=z.stand==='verloren'?'Verloren: Feind schlagen':z.u.name;else if(z.k==='halten')s=`Runde ${Math.min(z.runden,z.soll)} von ${z.soll}`;else if(z.k==='anfuehrer')s=z.u.name;
  const h=`<b>${T.n}</b>${s?' · '+esc(s):''}`;if(el.dataset.h!==h){el.dataset.h=h;el.innerHTML=`<span>${h}</span>`}}
const showView__302_vor=showView;
function showView__302(){const r=showView__302_vor.apply(this,arguments);try{ziel302Leiste()}catch(e){errLog('kampfziele',e&&e.message,'showView')}return r}
showView=showView__302;
const startBattle__302_vor=startBattle;
function startBattle__302(){const r=startBattle__302_vor.apply(this,arguments);try{ziel302Leiste()}catch(e){}return r}
startBattle=startBattle__302;

function kiste302(g,x,y,s){g.save();g.translate(x,y);g.fillStyle='rgba(0,0,0,.4)';g.beginPath();g.ellipse(s*.06,s*.05,s*.62,s*.2,0,0,7);g.fill();const v=g.createLinearGradient(0,-s*.7,0,0);v.addColorStop(0,'#9a6b38');v.addColorStop(1,'#4a2e16');g.fillStyle=v;g.strokeStyle='#170e07';g.lineWidth=1.3;
  g.fillRect(-s*.5,-s*.42,s,s*.42);g.strokeRect(-s*.5,-s*.42,s,s*.42);g.beginPath();g.moveTo(-s*.5,-s*.42);g.quadraticCurveTo(-s*.46,-s*.74,0,-s*.74);g.quadraticCurveTo(s*.46,-s*.74,s*.5,-s*.42);g.closePath();g.fill();g.stroke();
  g.fillStyle='#c9a24c';for(const q of[-.34,.26])g.fillRect(s*q,-s*.68,s*.08,s*.68);g.fillRect(-s*.09,-s*.5,s*.18,s*.2);g.strokeRect(-s*.09,-s*.5,s*.18,s*.2);g.restore()}
/** Zielfeld, Kiste und Pfahl unter den Figuren (Aufruf aus draw, js/25). */
function zielZeichnen302(ctx,now){const z=B.ziel302;if(!z||B.over)return;const M=kf301Mass(),p=.5+.5*Math.sin(now/420);
  const ring=(x,y)=>{ctx.save();ctx.strokeStyle=`rgba(243,208,106,${.45+.4*p})`;ctx.lineWidth=2.2;ctx.beginPath();ctx.ellipse(x,y+HS*.4,HS*(.62+.05*p),HS*(.25+.02*p),0,0,7);ctx.stroke();ctx.restore()};
  const reihe=a=>{ctx.save();ctx.strokeStyle=`rgba(243,208,106,${.35+.3*p})`;ctx.lineWidth=2;ctx.setLineDash([HS*.2,HS*.16]);ctx.beginPath();const e=[M.feld(a,0),M.feld(a,M.Q-1)].map(q=>centerBase(...q));if(M.hoch){const y=e[0][1]+(a?-1:1)*HS*.8;ctx.moveTo(e[0][0]-HS,y);ctx.lineTo(e[1][0]+HS,y)}else{const x=e[0][0]+(a<=KZ302.heim?1:-1)*HS*.95;ctx.moveTo(x,e[0][1]-HS);ctx.lineTo(x,e[1][1]+HS)}ctx.stroke();ctx.restore()};
  if(z.k==='anfuehrer'&&!z.u.dead){const[x,y]=unitPos(z.u,now);ring(x,y)}
  if(z.k==='bergen'){if(z.traeger&&!z.traeger.dead){const[x,y]=unitPos(z.traeger,now);kiste302(ctx,x+HS*.62,y+HS*.5,HS*.52);reihe(KZ302.heim)}else{const[x,y]=center(z.c,z.r);ring(x,y);kiste302(ctx,x,y+HS*.42,HS*.92)}}
  if(z.k==='befreien'){if(!z.u){const[x,y]=center(z.c,z.r);ring(x,y);ctx.fillStyle='#4a321c';ctx.strokeStyle='#150d06';ctx.fillRect(x-HS*.07,y-HS*1.15,HS*.14,HS*1.55);ctx.strokeRect(x-HS*.07,y-HS*1.15,HS*.14,HS*1.55);const fw=HS*2.5,im=figBmp({side:'e',foe:'dieb',look:z.name,weapon:'',armor:'wams'},true,fw,'',true);if(im)ctx.drawImage(im,x-fw/2,y+HS*.42-fw*.955,fw,fw);ctx.strokeStyle='#c9b48a';ctx.lineWidth=2.4;for(const q of[.55,.72]){ctx.beginPath();ctx.moveTo(x-HS*.34,y-HS*q);ctx.lineTo(x+HS*.34,y-HS*(q+.03));ctx.stroke()}}else if(z.stand==='frei')reihe(KZ302.heim)}
  if(z.k==='geleit'&&z.stand==='offen'){reihe(M.L-1);const[x,y]=unitPos(z.u,now);ring(x,y)}
}

/* Anschlagbrett: Ziel und Gelände vorab zeigen. */
const renderCamp__302_vor=renderCamp;
function renderCamp__302(){const r=renderCamp__302_vor.apply(this,arguments);
  try{const T=townHere();if(T)document.querySelectorAll('#view-camp [data-act="contract"][data-i]').forEach(b=>{const c=T.contracts[+b.dataset.i],card=b.closest('.card'),d=ziel302Von(c);if(!d||!card||card.querySelector('.ziel302-info'))return;
      const p=card.querySelector('p');if(p)p.insertAdjacentHTML('afterend',`<p class="ziel302-info"><b>${KZ302.texte[d.k].n}.</b> ${KZ302.texte[d.k].kurz}</p>`)})}catch(e){errLog('kampfziel',String(e),'renderCamp')}
  return r}
renderCamp=renderCamp__302;
const showOverlay__302_vor=showOverlay;
function showOverlay__302(html){const r=showOverlay__302_vor.apply(this,arguments);
  try{const z=B&&B.over&&B.ziel302;if(z&&z.fertig&&/^\s*<h2>Sieg<\/h2>/.test(String(html||''))){const h=document.querySelector('#overlay-root h2');if(h)h.insertAdjacentHTML('afterend',`<p class="ziel302-info">${KZ302.texte[z.k].sieg}</p>`)}}catch(e){}
  return r}
showOverlay=showOverlay__302;
(function(){const st=document.createElement('style');st.textContent=`
#ziel302{position:relative;height:0;z-index:4;pointer-events:none;text-align:center}
#ziel302 span{display:inline-block;margin-top:4px;padding:2px 10px;font-size:.8rem;line-height:1.35;color:var(--text);background:rgba(12,10,8,.78);border:1px solid var(--line);border-radius:3px;max-width:92%}
#ziel302 b,.ziel302-info b{color:var(--brass)}
.ziel302-info{font-size:.92rem;margin:.15rem 0 .4rem}`;document.head.appendChild(st)})();
