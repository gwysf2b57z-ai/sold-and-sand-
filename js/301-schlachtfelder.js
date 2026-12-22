'use strict';
/* Sold und Stahl – Gestaltete Schlachtfelder (Teil 301)
   Statt nur verstreuter Büsche gibt es Orte mit Engpässen: Brücke, Furt, Hohlweg, Gehöft, Ruine,
   Räuberlager, Friedhof, dichter Wald, Moorpfad, Kuppe. Am Handy laufen Kämpfe jetzt der Länge nach
   (Kompanie unten, Feind oben), damit das hochkante Feld ganz genutzt wird.
   Alle Karten werden in Kampfrichtung gedacht: a = Schritte vom eigenen Rand zum Feind, b = quer dazu.
   Neue Kacheln bleiben für alle alten Regeln „fels“ (unpassierbar) und tragen nur ein Merkmal k:
   wasser (sperrt den Weg, nicht die Sicht), mauer, palisade, haus. Begehbar mit Merkmal: bruecke, furt, grab.
   Der gewählte Ort steht in contract.karte301, „Kampf wiederholen“ behält ihn. */

/** Stellschrauben (Schlachtfelder). */
const KF301={
  anteil:.72,        // Anteil der gewöhnlichen Kämpfe mit gestaltetem Ort, sonst offenes Feld
  feindAb:7,         // vorderste Feindreihe (Schritte vom eigenen Rand)
  zoneTief:{hoch:2,quer:3}, // Tiefe der Aufstellungszone am Handy (hochkant) und quer
  jeBiom:{
    ebene:['bruecke','gehoeft','ruine','kuppe','furt'],
    wald:['dickicht','dickicht','lager','hohlweg','ruine'],
    huegel:['hohlweg','kuppe','ruine','bruecke'],
    sumpf:['moorpfad','moorpfad','furt','ruine'],
  },
  namen:{offen:'Offenes Feld',bruecke:'An der Brücke',furt:'An der Furt',hohlweg:'Im Hohlweg',gehoeft:'Am Gehöft',ruine:'In der Ruine',lager:'Räuberlager',
    friedhof:'Auf dem Friedhof',dickicht:'Im Dickicht',moorpfad:'Auf dem Moorpfad',kuppe:'An der Kuppe',tor:'Am Tor'},
};
/** Maße und Umrechnung: hochkant läuft der Kampf von unten nach oben, quer von links nach rechts. */
function kf301Mass(){const hoch=ROWS>COLS;return{hoch,L:hoch?ROWS:COLS,Q:hoch?COLS:ROWS,tief:hoch?KF301.zoneTief.hoch:KF301.zoneTief.quer,
  feld:(a,b)=>hoch?[b,ROWS-1-a]:[a,b],ab:(c,r)=>hoch?[ROWS-1-r,c]:[c,r]}}
/** Abstand eines Feldes vom eigenen Rand (0 = letzte eigene Reihe). */
function kf301Tiefe(c,r){return kf301Mass().ab(c,r)[0]}

/* ---------- Baupläne: s(a,b,t,h,k) setzt ein Feld ---------- */
const KF301_BAU={
  offen(){},
  bruecke({s,L,Q}){const m=4,br=R(1,Q-3),f=br>Q/2-1?0:Q-1;
    for(let b=0;b<Q;b++)s(m,b,'fels',0,'wasser');s(m,br,'gras',0,'bruecke');s(m,br+1,'gras',0,'bruecke');s(m,f,'sumpf',0,'furt');
    s(m-1,f,'wald');s(m+2,br,'gras');s(m+2,(br+3)%Q,'huegel',1);s(m-2,(br+4)%Q,'wald')},
  furt({s,Q}){const m=4,x=R(1,Q-4);for(let b=0;b<Q;b++)s(m,b,b>=x&&b<x+3?'sumpf':'fels',0,b>=x&&b<x+3?'furt':'wasser');s(m,(x+4)%Q,'sumpf',0,'furt');
    for(const b of[0,Q-1]){s(m-1,b,'wald');s(m+1,b,'wald')}s(m+2,x+1,'fels')},
  hohlweg({s,Q}){for(let a=3;a<=6;a++){s(a,0,'huegel',2);s(a,Q-1,'huegel',2);if(a>3&&a<6){s(a,1,a===4?'fels':'huegel',a===4?0:1);s(a,Q-2,a===5?'fels':'huegel',a===5?0:1)}}s(R(4,5),Q>>1,'wald')},
  gehoeft({s,Q}){const li=Math.random()<.5,x=li?0:Q-2;for(const a of[4,5])for(const b of[x,x+1])s(a,b,'fels',0,'haus');
    const m=li?Q-1:0,d=li?-1:1;s(3,m,'fels',0,'mauer');s(3,m+d,'fels',0,'mauer');s(6,m,'fels',0,'mauer');s(6,m+d,'fels',0,'mauer');s(5,m,'wald')},
  ruine({s,Q}){const l=R(0,1);for(const[a,b]of[[3,1],[3,2],[4,1],[4,Q-2],[5,Q-2],[5,Q-3],[6,2]])s(a,l?Q-1-b:b,'fels',0,'mauer');s(4,Q>>1,'huegel',1);s(5,1,'wald')},
  lager({s,Q}){const o=R(1,2);for(let b=0;b<Q;b++)if(b!==o&&b!==o+1&&b!==Q-1)s(5,b,'fels',0,'palisade');s(3,0,'wald');s(3,Q-1,'wald');s(4,Q-1,'wald');s(2,Q>>1,'huegel',1)},
  friedhof({s,Q}){for(let a=3;a<=6;a++)for(let b=(a&1);b<Q;b+=2)if(Math.random()<.75)s(a,b,'gras',0,'grab');s(3,0,'fels',0,'mauer');s(3,Q-1,'fels',0,'mauer');s(5,0,'fels',0,'mauer');s(5,Q-1,'wald');s(4,Q>>1,'fels')},
  dickicht({s,Q}){const w1=R(0,1),w2=Q-1-R(0,1);for(let a=2;a<=6;a++)for(let b=0;b<Q;b++){if(b===w1||b===w2)continue;if(Math.random()<.68)s(a,b,'wald')}s(4,Q>>1,'fels');s(R(3,5),w1,'gras')},
  moorpfad({s,Q}){let p=R(1,Q-2);for(let a=2;a<=6;a++){for(let b=0;b<Q;b++)s(a,b,Math.random()<.72?'sumpf':'gras');s(a,p,'gras');if(a<6)p=clamp(p+R(-1,1),0,Q-1)}s(4,(p+3)%Q,'huegel',1);s(5,(p+4)%Q,'fels')},
  kuppe({s,Q}){const m=Q>>1;for(const[a,b,h]of[[4,m,2],[4,m-1,1],[4,m+1,1],[3,m,1],[5,m,1],[5,m+1,1],[3,m+1,1]])s(a,b,'huegel',h);s(3,0,'wald');s(5,Q-1,'wald');s(5,0,'fels')},
  tor({s,Q}){const g=[1,Q-2];for(let b=0;b<Q;b++)if(!g.includes(b))s(2,b,'fels',0,'mauer');s(5,0,'wald');s(5,Q-1,'wald');s(5,Q>>1,'fels')},
};
/** Erreicht man von der eigenen Zone aus jedes begehbare Feld in liste? */
function kf301Frei(t,von,liste){const da=new Set([key(...von)]),q=[von];while(q.length){const[c,r]=q.pop();for(const[x,y]of neighbors(c,r)){const k=key(x,y);if(da.has(k)||t[y][x].t==='fels')continue;da.add(k);q.push([x,y])}}
  return liste.every(p=>da.has(key(...p)))}
/** Baut die Kacheln eines Ortes. Ränder für Aufstellung und Feind bleiben begehbar. */
function kf301Bauen(ort,biome){const M=kf301Mass();
  for(let v=0;v<8;v++){let t;
    if(ort==='offen'){t=genMap(biome);if(M.hoch)for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++){const a=M.ab(c,r)[0];if(t[r][c].t==='fels'&&(a<M.tief||a>=KF301.feindAb&&a<KF301.feindAb+2))t[r][c]={t:'gras',s:Math.random(),h:0}}}
    else{t=[];for(let r=0;r<ROWS;r++){t.push([]);for(let c=0;c<COLS;c++)t[r].push({t:Math.random()<.05?'wald':'gras',s:Math.random(),h:0})}
      const s=(a,b,ty,h,k)=>{if(a<0||b<0||a>=M.L||b>=M.Q)return;const[c,r]=M.feld(a,b);const x={t:ty,s:Math.random(),h:h||0};if(k)x.k=k;t[r][c]=x};
      KF301_BAU[ort]({s,L:M.L,Q:M.Q})}
    const zu=[];for(let b=0;b<M.Q;b++)for(const a of[0,1,Math.min(M.L-1,KF301.feindAb),Math.min(M.L-1,KF301.feindAb+1)]){const p=M.feld(a,b);if(t[p[1]][p[0]].t!=='fels')zu.push(p)}
    if(zu.length>=M.Q*2&&kf301Frei(t,zu[0],zu))return t}
  return genMap(biome)}
function kf301Wahl(contract){const tpl=CONTRACTS[contract.tpl];if(tpl&&tpl.karte&&!contract.wag67)return tpl.karte;if(contract.ziel302==='halten')return'tor';
  if(contract.f301)return contract.f301;if(Math.random()>KF301.anteil)return'offen';return pick(KF301.jeBiom[contract.biome]||KF301.jeBiom.ebene)}

/** Stellt eine Liste Einheiten auf freie Felder, bevorzugt nach wert(a,b) (klein = zuerst). */
function kf301Stellen(liste,wert){const M=kf301Mass(),frei=[];for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++){if(tileAt(c,r).t==='fels')continue;const w=wert(...M.ab(c,r),tileAt(c,r));if(w!=null)frei.push([c,r,w])}
  frei.sort((x,y)=>x[2]-y[2]);for(const u of liste){const p=frei.find(q=>!unitAt(q[0],q[1]));if(p){u.c=p[0];u.r=p[1]}}}
const kf301Fern=u=>!!(WEAPONS[u.weapon]&&WEAPONS[u.weapon].ranged);
/** Alle Einheiten neu aufstellen. stellung: 'front' oder 'zange' (Feind kommt von beiden Seiten). */
function kf301Aufstellen(stellung){const M=kf301Mass(),m=(M.Q-1)/2,ea=Math.min(M.L-2,KF301.feindAb);
  const P=B.units.filter(u=>u.side==='p'),A=B.units.filter(u=>u.side==='a'),F=B.units.filter(u=>u.side==='f'),E=B.units.filter(u=>u.side==='e');
  for(const u of B.units){u.c=-9;u.r=-9}
  const nah=l=>l.filter(u=>!kf301Fern(u)),fern=l=>l.filter(kf301Fern);
  kf301Stellen(nah(P),(a,b)=>a<M.tief?Math.abs(b-m)+Math.abs(a-(M.tief-1))*3:null);kf301Stellen(fern(P),(a,b)=>a<M.tief?Math.abs(b-m)+a*3:null);
  kf301Stellen(A,(a,b)=>a===M.tief||a===M.tief+1?Math.abs(b-m)+(a-M.tief)*4:null);
  if(stellung==='zange'){const seite=(l,s)=>kf301Stellen(l,(a,b)=>a>=4?Math.abs(b-(s?M.Q-1:0))*2+Math.abs(a-(kf301Fern(l[0]||{})?7:6)):null);E.forEach((u,i)=>seite([u],i&1))}
  else{kf301Stellen(nah(E),(a,b)=>a>=ea?Math.abs(b-m)+(a-ea)*4:null);kf301Stellen(fern(E),(a,b,t)=>a>=ea?Math.abs(b-m)+Math.abs(a-ea-1)*3-(t.h||0)*2:null)}
  kf301Stellen(F,(a,b)=>a>=ea-3&&a<ea?Math.abs(b-m):null);
  for(const u of B.units)if(u.c<0)kf301Stellen([u],(a,b)=>team(u)==='p'?a*5+b:(M.L-a)*5+b)}

const startBattle__301_vor=startBattle;
function startBattle__301(contract){
  if(!contract||contract.noSetup)return startBattle__301_vor.apply(this,arguments);
  if(!contract.karte301)contract.karte301=kf301Wahl(contract);
  // „Direkt kämpfen“ erst nach dem Umbau auslösen, sonst zöge schon jemand auf dem alten Feld
  const auto=S.formAuto;S.formAuto=false;let r;try{r=startBattle__301_vor.apply(this,arguments)}finally{S.formAuto=auto}
  if(!B||!B.setup)return r;
  try{const tpl=CONTRACTS[contract.tpl],M=kf301Mass();B.karte301=contract.karte301;B.tiles=kf301Bauen(B.karte301,B.biome);
    if(!B.karte301||!KF301_BAU[B.karte301])B.karte301='offen';
    kf301Aufstellen(tpl&&!contract.wag67&&tpl.stellung||'front');
    if(B.vmKegs)B.vmKegs=B.vmKegs.filter(k=>{const t=tileAt(k.c,k.r);return t&&t.t!=='fels'&&!unitAt(k.c,k.r)&&M.ab(k.c,k.r)[0]>=M.tief});
    B.zone301=new Set();for(let a=0;a<M.tief;a++)for(let b=0;b<M.Q;b++)B.zone301.add(key(...M.feld(a,b)));
    applyForm(S.formLast);B.bg=null;resize();
    const leg=$('b-legend');if(leg&&B.karte301!=='offen')leg.insertAdjacentHTML('afterbegin',`<span class="chip legend-chip">${KF301.namen[B.karte301]}</span>`);
    if(B.karte301!=='offen')addLog(KF301.namen[B.karte301]+'.','sys');
    if(phoneB()&&typeof phFitUnits==='function')phFitUnits();
    if(typeof ziel302Start==='function')ziel302Start(contract)}
  catch(e){errLog('schlachtfeld',String(e&&e.stack||e).slice(0,300),'startBattle__301')}
  if(auto&&S.formLast)beginFight();else renderPanel();
  return r}
startBattle=startBattle__301;

/* ---------- Zeichnen ---------- */
/** Wasser, Brücke und Furt auf dem Boden (vor Anhöhen und Raster). */
function boden301(g,w,h,rnd,snow){const W=[];for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++){const t=B.tiles[r][c];if(t.k==='wasser'||t.k==='bruecke'||t.k==='furt')W.push([c,r,t])}
  if(W.length){const M=kf301Mass(),P=[];for(const[c,r,t]of W){const[x,y]=centerBase(c,r);P.push([x,y,t]);const b=M.ab(c,r)[1];if(b===0||b===M.Q-1){const s=b?1:-1;P.push(M.hoch?[x+s*HS*1.7,y,t]:[x,y+s*HS*1.5,t])}}
    const bahn=(lw,col)=>{g.strokeStyle=col;g.lineWidth=lw;g.lineCap='round';g.lineJoin='round';g.beginPath();const s=P.slice().sort((p,q)=>M.hoch?p[0]-q[0]:p[1]-q[1]);s.forEach((p,i)=>{if(!i)g.moveTo(p[0],p[1]);else{const v=s[i-1];g.quadraticCurveTo(v[0],v[1],(v[0]+p[0])/2,(v[1]+p[1])/2);if(i===s.length-1)g.lineTo(p[0],p[1])}});g.stroke()};
    g.save();bahn(HS*2.05,'rgba(40,32,20,.55)');bahn(HS*1.85,snow?'#6d7f8c':'#2c4248');bahn(HS*1.35,snow?'#8299a8':'#3a5a60');bahn(HS*.7,snow?'rgba(200,220,232,.35)':'rgba(96,140,142,.35)');
    for(const[x,y]of P)for(let i=0;i<5;i++){const px=x+(rnd()-.5)*HS*1.5,py=y+(rnd()-.5)*HS*1.1,l=HS*(.15+rnd()*.3);g.strokeStyle='rgba(205,228,224,.32)';g.lineWidth=1.1;g.beginPath();if(M.hoch){g.moveTo(px-l,py);g.quadraticCurveTo(px,py-2,px+l,py)}else{g.moveTo(px,py-l);g.quadraticCurveTo(px+2,py,px,py+l)}g.stroke()}
    for(const[x,y,t]of P){if(t.k==='furt'){rr(g,x,y,HS*.95,HS*.8,'rgba(128,120,92,.75)','rgba(110,110,90,0)',0,0);for(let i=0;i<6;i++)rr(g,x+(rnd()-.5)*HS*1.3,y+(rnd()-.5)*HS,HS*(.08+rnd()*.09),HS*.07,'#b4b1a0','#55564e')}}
    // Bohlen: quer zur Laufrichtung
    for(const[c,r,t]of W){if(t.k!=='bruecke')continue;const[x,y]=centerBase(c,r);const L=HS*1.35,B2=HS*.93,n=9;g.save();g.translate(x,y);if(!M.hoch)g.rotate(Math.PI/2);
      g.fillStyle='rgba(0,0,0,.4)';g.fillRect(-B2+2,-L+4,B2*2,L*2);for(let i=0;i<n;i++){const yy=-L+i*L*2/n;g.fillStyle=shade(snow?'#a9a49a':'#7a5a38',(rnd()-.5)*.25);g.fillRect(-B2,yy,B2*2,L*2/n-1);g.strokeStyle='rgba(20,12,6,.65)';g.lineWidth=.8;g.strokeRect(-B2,yy,B2*2,L*2/n-1)}g.restore()}
    g.restore()}
}
function quader301(g,x,y,b,h,col,rnd){g.fillStyle='rgba(0,0,0,.35)';g.beginPath();g.ellipse(x+HS*.12,y+HS*.06,b*.62,HS*.26,0,0,7);g.fill();const v=g.createLinearGradient(x-b/2,y-h,x+b/2,y);v.addColorStop(0,shade(col,.22));v.addColorStop(1,shade(col,-.45));g.fillStyle=v;g.fillRect(x-b/2,y-h,b,h);
  const z=Math.max(2,Math.round(h/(HS*.24)));g.strokeStyle='rgba(18,14,10,.5)';g.lineWidth=1;for(let i=0;i<z;i++){const yy=y-h+i*h/z;g.beginPath();g.moveTo(x-b/2,yy);g.lineTo(x+b/2,yy);g.stroke();const n=3;for(let k=0;k<n;k++){const xx=x-b/2+((k+(i&1)*.5+.25+rnd()*.12)*b/n);if(xx<x+b/2){g.beginPath();g.moveTo(xx,yy);g.lineTo(xx,yy+h/z);g.stroke()}}}
  g.fillStyle=shade(col,.32);g.beginPath();g.moveTo(x-b/2,y-h);g.lineTo(x-b/2+HS*.14,y-h-HS*.16);g.lineTo(x+b/2+HS*.06,y-h-HS*.16);g.lineTo(x+b/2,y-h);g.closePath();g.fill();g.strokeStyle='rgba(16,12,8,.85)';g.lineWidth=1.2;g.stroke();g.strokeRect(x-b/2,y-h,b,h)}
/** Mauer, Palisade, Haus, Grabstein. o=['x',x,y,s,kachel,c,r] */
function objekt301(g,o,rnd,snow){const[,x,y,,t,c,r]=o,k=t.k;
  if(k==='mauer'){const h=HS*(.62+rnd()*.34);quader301(g,x,y+HS*.22,HS*1.68,h,'#84806f',rnd);if(snow){g.fillStyle='rgba(246,249,255,.92)';g.fillRect(x-HS*.84,y+HS*.22-h-HS*.16,HS*1.7,HS*.13)}else{g.fillStyle='rgba(96,126,62,.55)';g.beginPath();g.ellipse(x-HS*.4,y+HS*.22-h,HS*.34,HS*.09,0,0,7);g.fill()}}
  else if(k==='palisade'){g.fillStyle='rgba(0,0,0,.35)';g.beginPath();g.ellipse(x+HS*.1,y+HS*.25,HS*.95,HS*.24,0,0,7);g.fill();for(let i=0;i<7;i++){const px=x-HS*.78+i*HS*.26,h=HS*(1+rnd()*.22),py=y+HS*.24,b=HS*.23,v=g.createLinearGradient(px-b/2,0,px+b/2,0);v.addColorStop(0,'#8d6a42');v.addColorStop(1,'#3d2a18');g.fillStyle=v;g.strokeStyle='rgba(16,10,6,.85)';g.lineWidth=1;g.beginPath();g.moveTo(px-b/2,py);g.lineTo(px-b/2,py-h);g.lineTo(px,py-h-HS*.2);g.lineTo(px+b/2,py-h);g.lineTo(px+b/2,py);g.closePath();g.fill();g.stroke();if(snow){g.fillStyle='rgba(246,249,255,.9)';g.beginPath();g.moveTo(px-b/2,py-h);g.lineTo(px,py-h-HS*.2);g.lineTo(px+b/2,py-h);g.fill()}}g.strokeStyle='#5a4128';g.lineWidth=HS*.09;g.beginPath();g.moveTo(x-HS*.86,y-HS*.35);g.lineTo(x+HS*.86,y-HS*.38);g.stroke()}
  else if(k==='haus'){const M=kf301Mass(),ab=M.ab(c,r);// ein Haus über vier Felder: nur vom vordersten Feld aus zeichnen
    const vorn=[[1,0],[0,1],[1,1],[-1,0],[0,-1],[-1,-1],[1,-1],[-1,1]].every(([dc,dr])=>{const n=B.tiles[r+dr]&&B.tiles[r+dr][c+dc];return !(n&&n.k==='haus')||(dr<0||dr===0&&dc<0)});if(!vorn)return;
    let sx=0,n=0,uy=-1e9;for(let rr0=0;rr0<ROWS;rr0++)for(let cc=0;cc<COLS;cc++)if(B.tiles[rr0][cc].k==='haus'){const p=center(cc,rr0);sx+=p[0];n++;uy=Math.max(uy,p[1])}haus301(g,sx/n,uy+HS*.55,HS*3.1,snow,rnd)}
  else if(k==='grab'){const px=x+(rnd()-.5)*HS*.4,py=y-HS*.1,b=HS*.34,h=HS*.52;g.save();g.translate(px,py);g.rotate((rnd()-.5)*.22);g.fillStyle='rgba(0,0,0,.3)';g.beginPath();g.ellipse(HS*.08,0,b*.8,HS*.1,0,0,7);g.fill();const v=g.createLinearGradient(-b/2,-h,b/2,0);v.addColorStop(0,'#a5a497');v.addColorStop(1,'#4b4a42');g.fillStyle=v;g.strokeStyle='rgba(18,16,12,.85)';g.lineWidth=1;g.beginPath();g.moveTo(-b/2,0);g.lineTo(-b/2,-h*.65);g.quadraticCurveTo(-b/2,-h,0,-h);g.quadraticCurveTo(b/2,-h,b/2,-h*.65);g.lineTo(b/2,0);g.closePath();g.fill();g.stroke();g.beginPath();g.moveTo(0,-h*.78);g.lineTo(0,-h*.32);g.moveTo(-b*.2,-h*.62);g.lineTo(b*.2,-h*.62);g.stroke();g.restore()}
}
function haus301(g,x,y,b,snow,rnd){const h=HS*1.15,d=HS*1.5;g.save();g.fillStyle='rgba(0,0,0,.38)';g.beginPath();g.ellipse(x+HS*.25,y+HS*.05,b*.6,HS*.42,0,0,7);g.fill();
  let v=g.createLinearGradient(0,y-h,0,y);v.addColorStop(0,'#c0aa80');v.addColorStop(1,'#7d6a49');g.fillStyle=v;g.fillRect(x-b/2,y-h,b,h);g.strokeStyle='#38271a';g.lineWidth=HS*.1;g.strokeRect(x-b/2,y-h,b,h);
  g.beginPath();for(const q of[-.17,.17]){g.moveTo(x+b*q,y-h);g.lineTo(x+b*q,y)}g.moveTo(x-b/2,y);g.lineTo(x-b*.17,y-h);g.moveTo(x+b/2,y);g.lineTo(x+b*.17,y-h);g.stroke();
  g.fillStyle='#2a1c12';g.fillRect(x-HS*.24,y-HS*.8,HS*.48,HS*.8);g.fillStyle='#e8a24a';g.fillRect(x-b*.4,y-h*.62,HS*.26,HS*.24);
  g.beginPath();g.moveTo(x-b*.57,y-h+HS*.08);g.lineTo(x-b*.42,y-h-d);g.lineTo(x+b*.42,y-h-d);g.lineTo(x+b*.57,y-h+HS*.08);g.closePath();v=g.createLinearGradient(0,y-h-d,0,y-h);v.addColorStop(0,snow?'#f2f5fb':'#a08850');v.addColorStop(1,snow?'#c3cedd':'#55441f');g.fillStyle=v;g.fill();g.strokeStyle='rgba(22,15,8,.9)';g.lineWidth=1.4;g.stroke();
  g.save();g.clip();g.strokeStyle=snow?'rgba(120,135,160,.35)':'rgba(45,33,14,.5)';g.lineWidth=1;for(let i=0;i<46;i++){const px=x-b*.57+rnd()*b*1.14,py=y-h-d+rnd()*d;g.beginPath();g.moveTo(px,py);g.lineTo(px+(rnd()-.5)*2,py+HS*.26);g.stroke()}g.restore();g.restore()}
