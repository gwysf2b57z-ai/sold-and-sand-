'use strict';
/* Sold und Stahl – Sicht, Deckung, Höhe und Gegnerrollen (Teil 52, v69)
   Aus der Tiefenanalyse Tag 156/239: Zwei Schützen holen 62–75 % aller Kills, weil Fernkampf
   kein Gegenspiel hat. Meik wählte alle 10 Vorschläge; dies sind 1, 2 und 3:
   1) Sichtlinie und Deckung: Fels versperrt den Schuss, streift die Linie nur eine Felskante
      oder Anhöhe, gibt es Halbdeckung. Leute und Unterholz in der Schusslinie decken.
   2) Höhe: Wer höher steht, schießt über Leute und Unterholz hinweg. Anhöhen über beiden
      Schützen versperren die Sicht wie Fels.
   3) Gegner mit Rollen gegen Schützen: Hetzer rennen auf die Schützen zu, Pavesenträger decken
      ihre Nachbarn, feindliche Schützen nehmen zuerst die eigenen Schützen aufs Korn.
   Deckung wirkt NACH der Trefferobergrenze von 95 %, sonst verpufft sie bei starken Schützen.
   Beide Seiten unterliegen denselben Regeln. */

/** Stellschrauben (Sicht und Deckung). */
const SD={
  an:true,                 // alles in dieser Datei an/aus (für Vergleichsmessungen)
  rollen:true,             // Gegnerrollen an/aus
  halb:.7,                 // Halbdeckung: Endchance ×0,7
  leute:10,leuteMax:20,    // je Gestalt in der Schusslinie −10, höchstens −20
  holz:15,holzGut:5,holzMax:30, // v86: je Waldfeld auf dem Schussweg (auch Zielfeld, ersetzt „Ziel im Wald“) −15, Waldschütze −5, gesamt höchstens −30 (Meik 19.12.)
  pavese:.75,              // Pavese am oder neben dem Ziel: Endchance ×0,75
  paveseAb:2,paveseZwei:4, // ab Gefahr 2 ein Pavesenträger, ab Gefahr 4 zwei
  hetzerAb:1,hetzerAP:3,hetzerRunden:2,hetzerZwei:3, // Hetzer ab Gefahr 1: +3 AP in Runde 1–2; ab Gefahr 3 zwei
  gegenschuss:20,          // feindliche Schützen: +20 Zielwert auf Schützen
  deckungsSuche:1,         // Nahkämpfer meiden Felder, die Schützen einsehen (je Schütze)
};

/* ---------- Sichtlinie auf dem Hex-Raster ---------- */
function cubeRound52(x,y,z){let rx=Math.round(x),ry=Math.round(y),rz=Math.round(z);const dx=Math.abs(rx-x),dy=Math.abs(ry-y),dz=Math.abs(rz-z);
  if(dx>dy&&dx>dz)rx=-ry-rz;else if(dy>dz)ry=-rx-rz;else rz=-rx-ry;return[rx,ry,rz]}
/** Felder zwischen zwei Hexen (ohne Anfang und Ende); eps schiebt die Linie minimal zur Seite. */
function hexLinie52(c1,r1,c2,r2,eps){const A=cube(c1,r1),Z=cube(c2,r2),n=hdist(c1,r1,c2,r2),out=[],e=[eps,2*eps,-3*eps];
  for(let i=1;i<n;i++){const t=i/n;const q=cubeRound52(...[0,1,2].map(j=>A[j]+e[j]+(Z[j]-A[j])*t));out.push([q[0]+(q[2]-(q[2]&1))/2,q[2]])}return out}

/** Prüft die Schusslinie von (c,r) auf das Ziel t.
 *  @returns {{block:boolean,halb:boolean,von:string,leute:number,holz:number,ueber:boolean}} */
function sicht52(a,c,r,t){
  const res={block:false,halb:false,von:'',leute:0,holz:0,ueber:false,zielWald:false};
  if(!B||!t)return res;
  {const tz=tileAt(t.c,t.r);if(tz&&tz.t==='wald'){res.zielWald=true;res.holz++}}
  if(hdist(c,r,t.c,t.r)<2)return res;
  const ha=hgt(c,r),top=Math.max(ha,hgt(t.c,t.r));
  const L=[hexLinie52(c,r,t.c,t.r,1e-6),hexLinie52(c,r,t.c,t.r,-1e-6)];
  const sperre=line=>{for(const[x,y]of line){const tl=tileAt(x,y);if(!tl)continue;if(tl.t==='fels'&&tl.k!=='wasser')return tl.k?'Mauer':'Fels';if((tl.h||0)>top)return'Anhöhe'}return''};
  const b=L.map(sperre);
  if(b[0]&&b[1]){res.block=true;res.von=b[0];return res}
  if(b[0]||b[1]){res.halb=true;res.von=b[0]||b[1]}
  const frei=b[0]?L[1]:L[0];
  for(const[x,y]of frei){const tl=tileAt(x,y);if(!tl)continue;const hoch=ha>=1&&ha>(tl.h||0);
    const u=unitAt(x,y);if(u&&u!==a&&u!==t){if(hoch)res.ueber=true;else res.leute++}
    if(tl.t==='wald'){if(hoch)res.ueber=true;else res.holz++}}
  return res}

/** Grund, warum ein Schuss nicht geht, oder ''. Für die Handy-Zielanzeige. */
function sichtGrund52(u,t){try{const w=WEAPONS[u.weapon];if(!w||!w.ranged)return'';const s=sicht52(u,u.c,u.r,t);return s.block?'Keine Sicht: '+s.von+' im Weg':''}catch(e){return''}}

/** Waldschütze: Pirschgang (Talent, Ast Waldläufer) oder Prägung Waldgänger. Wald kostet dann je Feld nur SD.holzGut. */
function waldSchuetze52(a){try{return has(a,'pirsch')||pr(a,'wald')}catch(e){return false}}

/** Steht am Ziel oder direkt daneben ein Pavesenträger seiner Seite? */
const paveseAm52=t=>B.units.some(x=>!x.dead&&x.rolle52==='pavese'&&team(x)===team(t)&&udist(x,t)<=1);

/* ---------- 1+2: Schüsse brauchen Sicht ---------- */
const canHit__52_vor=canHit;
function canHit__52(u,c,r,t,abil){if(!canHit__52_vor.apply(this,arguments))return false;
  try{const w=WEAPONS[u.weapon];if(!SD.an||!B||!w||!w.ranged)return true;return !sicht52(u,c,r,t).block}catch(e){return true}}
canHit=canHit__52;

const hitChance__52_vor=hitChance;
/** Deckung wird nach der Obergrenze abgezogen, damit sie auch gegen sehr starke Schützen zählt. */
function hitChance__52(a,t,abil){const r=hitChance__52_vor.apply(this,arguments);
  try{const w=WEAPONS[a.weapon];if(!SD.an||!B||!w||!w.ranged||!t)return r;
    const s=sicht52(a,a.c,a.r,t);let ch=r.chance;const m=r.mods;
    if(s.block){m.push(['Keine Sicht ('+s.von+')',0]);return r}
    if(s.ueber)m.push(['Schießt von oben über Deckung',0]);
    if(s.leute){const d=Math.min(SD.leuteMax,s.leute*SD.leute);m.push(['Leute in der Schusslinie',-d]);ch-=d}
    if(s.holz){const gut=waldSchuetze52(a),d=Math.min(SD.holzMax,s.holz*(gut?SD.holzGut:SD.holz));
      m.push(['Wald ×'+s.holz+(s.zielWald?' (mit Zielfeld)':'')+(gut?' · Waldschütze':'')+(s.holz*(gut?SD.holzGut:SD.holz)>SD.holzMax?' · gedeckelt':''),-d]);ch-=d}
    if(s.halb){const n=Math.round(ch*SD.halb);m.push(['Halbdeckung ('+s.von+')',n-ch]);ch=n}
    if(paveseAm52(t)){const n=Math.round(ch*SD.pavese);m.push(['Pavese deckt',n-ch]);ch=n}
    r.chance=Math.max(5,ch)}catch(e){}
  return r}
hitChance=hitChance__52;

try{TILE_INFO.fels='Fels: unpassierbar, versperrt jede Schusslinie';
  TILE_INFO.wald='Wald: 3 AP, jedes Waldfeld auf dem Schussweg (auch das Zielfeld) −15 Treffer, höchstens −30; für Waldschützen (Pirschgang oder Waldgänger) nur −5 je Feld';
  TILE_INFO.huegel='Anhöhe: 3 AP, von oben je Stufe +10 Treffer, +10 % Schaden, Schützen +1 Reichweite und freie Sicht über Leute und Wald; verdeckt, was dahinter tiefer steht'}catch(e){}

/* ---------- 3: Gegner mit Rollen gegen Schützen ---------- */
const istFern52=u=>!!(WEAPONS[u.weapon]&&WEAPONS[u.weapon].ranged);
/** Verteilt zu Kampfbeginn Rollen an die Feinde, wenn die Kompanie Schützen dabeihat. */
function rollen52(){if(!SD.an||!SD.rollen||!B||B.rollen52)return;B.rollen52=1;
  const P=alive('p').filter(istFern52);if(!P.length)return;
  const tier=+(FOE_TIER||0),E=alive('e').filter(u=>u.foe&&!(FOES[u.foe]||{}).boss&&!u.rolle52);
  const nah=E.filter(u=>!istFern52(u)),tiere=u=>u.armorKey==='fell';
  const nH=tier<SD.hetzerAb?0:Math.min(P.length,tier>=SD.hetzerZwei?2:1,Math.max(0,nah.length-1));
  const hetzer=[...nah].sort((a,b)=>(b.init+(tiere(b)?30:0))-(a.init+(tiere(a)?30:0))).slice(0,nH);
  const nP=tier>=SD.paveseZwei?2:tier>=SD.paveseAb?1:0;
  const pav=nah.filter(u=>!hetzer.includes(u)&&!tiere(u)).sort((a,b)=>((WEAPONS[b.weapon].mdef?50:0)+b.armorMax)-((WEAPONS[a.weapon].mdef?50:0)+a.armorMax)).slice(0,nP);
  const txt=[];
  hetzer.forEach(u=>{u.rolle52='hetzer';u.tal.add('pirsch');u.name+=' · Hetzer';float(u,'Hetzer','#e8a25a',.9,1)});
  pav.forEach(u=>{u.rolle52='pavese';u.name+=' · Pavese';float(u,'Pavese','#9cc3d8',.9,1)});
  E.filter(istFern52).forEach(u=>{u.rolle52='schuetze';u.name+=' · Gegenschütze'});
  if(hetzer.length)txt.push(hetzer.map(u=>u.name.replace(' · Hetzer','')).join(' und ')+' hetzt auf eure Schützen zu');
  if(pav.length)txt.push(pav.map(u=>u.name.replace(' · Pavese','')).join(' und ')+' trägt eine Pavese (deckt sich und Nachbarn gegen Schüsse)');
  if(E.some(u=>u.rolle52==='schuetze'))txt.push('ihre Schützen zielen zuerst auf eure');
  if(txt.length)addLog('Der Feind hat eure Schützen gesehen: '+txt.join('; ')+'.','sys')}

const startRound__52_vor=startRound;
function startRound__52(){const r=startRound__52_vor.apply(this,arguments);try{if(B&&B.round===1)rollen52()}catch(e){errLog&&errLog('rollen52',e&&e.message,'startRound__52')}return r}
startRound=startRound__52;

const runAI__52_vor=runAI;
/** Merkt sich, wer gerade zieht (für distField), und gibt Hetzern in den ersten Runden Schwung. */
async function runAI__52(u){try{if(B){B.aiU=u;if(u&&u.rolle52==='hetzer'&&B.round<=SD.hetzerRunden&&u.ap===u.apMax&&!u.hetzt52){u.hetzt52=B.round;u.ap+=SD.hetzerAP;float(u,'Sturmlauf!','#e8a25a',.9,1)}
    if(u&&u.hetzt52&&u.hetzt52!==B.round)u.hetzt52=0}}catch(e){}
  return runAI__52_vor.apply(this,arguments)}
runAI=runAI__52;

const distField__52_vor=distField;
/** Hetzer laufen auf die Schützen zu; andere Nahkämpfer meiden Felder, die eure Schützen einsehen. */
function distField__52(targets){
  try{const u=B&&B.aiU;if(SD.an&&u&&!u.dead&&team(u)!=='p'&&targets.length&&targets.every(t=>team(t)==='p')){
    if(u.rolle52==='hetzer'){const f=targets.filter(istFern52);if(f.length)return distField__52_vor(f)}
    if(!istFern52(u)){const P=targets.filter(istFern52);const f=distField__52_vor(targets);if(!P.length)return f;
      for(const[k,v]of f){if(!v)continue;const[c,r]=unkey(k);let n=0;
        for(const p of P){const d=hdist(p.c,p.r,c,r);if(d>=2&&d<=wRange(p)+1&&!sicht52(p,p.c,p.r,{c,r}).block)n++}
        if(n)f.set(k,v+n*SD.deckungsSuche)}
      return f}}}catch(e){}
  return distField__52_vor.apply(this,arguments)}
distField=distField__52;

const targetValue__52_vor=targetValue;
function targetValue__52(u,t){const v=targetValue__52_vor.apply(this,arguments);
  try{if(!SD.an||!u||!t||team(u)==='p'||!istFern52(t))return v;if(u.rolle52==='schuetze')return v+SD.gegenschuss;if(u.rolle52==='hetzer')return v+40}catch(e){}return v}
targetValue=targetValue__52;

/* ---------- Anzeige: Schusslinie beim Zielen ---------- */
const draw__52_vor=draw;
function draw__52(now){draw__52_vor(now);
  try{if(typeof drawTargetsTop70==='function')return;if(!B||!B.units||B.over||$('view-battle').hidden)return;const p=B.preview,u=active();if(!p||p.type!=='attack'||!u||u.side!=='p'||!istFern52(u))return;
    const s=sicht52(u,u.c,u.r,p.t),ctx=cv.getContext('2d'),[x1,y1]=center(u.c,u.r),[x2,y2]=center(p.t.c,p.t.r);
    ctx.save();ctx.setLineDash([HS*.18,HS*.14]);ctx.lineWidth=2;
    ctx.strokeStyle=s.block?'rgba(196,75,49,.9)':s.halb||s.leute||s.holz||paveseAm52(p.t)?'rgba(232,162,90,.85)':'rgba(243,230,198,.6)';
    ctx.beginPath();ctx.moveTo(x1,y1-HS*.3);ctx.lineTo(x2,y2-HS*.3);ctx.stroke();ctx.restore()}catch(e){}}
draw=draw__52;

/* Rollen auch auf dem Kampfbildschirm erklären (Legende). */
const startBattle__52_vor=startBattle;
function startBattle__52(){const r=startBattle__52_vor.apply(this,arguments);
  try{const el=$('b-legend');if(el&&!el.querySelector('.sd52'))el.insertAdjacentHTML('beforeend','<span class="chip legend-chip sd52">Schüsse brauchen Sicht: Fels sperrt, Kanten geben Halbdeckung</span>')}catch(e){}
  return r}
startBattle=startBattle__52;
