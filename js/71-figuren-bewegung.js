'use strict';
/* Sold und Stahl – v88: Figuren mit Gelenken (Teil 71, Reihenfolge zählt: nach js/28 und js/70)
   Bisher war jede Figur im Kampf EIN Bild, das nur geschoben und gekippt wurde. Jetzt wird dieselbe gemalte
   Figur in Körperteile zerlegt (Marken aus figureSVG3/beastSVG3, js/28) und jedes Teil einzeln bewegt:
   Beine laufen, der Arm holt aus, der Bogen wird gespannt, Getroffene zucken, Gefallene brechen zusammen.
   Aufbau:
   1) RIG_CFG: alle Zeiten und Weiten (nur Optik, keine Kampfregeln)
   2) Teile: rigFor() zerlegt und malt, Teile mit gleichem Aussehen werden geteilt (Cache)
   3) Haltungen: Angriff je Waffenart, Treffer, Laufen, Stand, Sieg, Tod
   4) Zeichnen: rigDraw() für Lebende, rigCorpse() für Gefallene (Aufruf aus draw, js/25)
   Maße sind Einheiten der 64er-Zeichenfläche, Winkel in Grad (positiv = im Uhrzeigersinn, Figur blickt nach rechts).
   Bei „Effekte: wenig“ (FXLOW) bleibt die alte, einfache Darstellung. */
const RIG_CFG={
  res:12,          // Rasterung je Einheit (12 x 64 = 768 Pixel je Figur, schärfer als die 512 aus js/70)
  schritt:165,     // ms je Feld beim Laufen
  nach:430,        // ms vom Treffer bis zurück im Stand
  tod:720,         // ms bis der Gefallene liegt
  todAuf:.2,       // Anteil Nachfedern nach dem Aufschlag
  wartenMax:700,   // ms, bis statt der Gelenkfigur das alte Einzelbild gezeigt wird
  spur:.3,         // Deckkraft der Klingenspur
  treffer:{hieb:300,wucht:380,schnitt:270,stich:250,dolch:190,bogen:340,armbrust:210,schleuder:400,wurf:290,biss:270}, // ms bis zum Treffer bzw. Abschuss
  weite:{hieb:.16,wucht:.08,schnitt:.1,stich:.03,dolch:.34,biss:.55,lang:.2} // Ausfallschritt als Anteil des Abstands (lang: über zwei Felder)
};
const RIG_KLASSE={knueppel:'hieb',beil:'hieb',hammer:'hieb',flegel:'hieb',picke:'hieb',streitaxt:'wucht',zweihaender:'wucht',langschwert:'schnitt',schild:'schnitt',turmschild:'schnitt',saebel:'schnitt',
  speer:'stich',gabel:'stich',glefe:'stich',dolch:'dolch',bogen:'bogen',langbogen:'bogen',armbrust:'armbrust',schleuder:'schleuder',wurfspeer:'wurf',biss:'biss'};

/* ---------- Matrizen [a,b,c,d,e,f] wie im Canvas ---------- */
const mMul=(m,n)=>[m[0]*n[0]+m[2]*n[1],m[1]*n[0]+m[3]*n[1],m[0]*n[2]+m[2]*n[3],m[1]*n[2]+m[3]*n[3],m[0]*n[4]+m[2]*n[5]+m[4],m[1]*n[4]+m[3]*n[5]+m[5]];
const mPt=(m,p)=>[m[0]*p[0]+m[2]*p[1]+m[4],m[1]*p[0]+m[3]*p[1]+m[5]];
const mInv=m=>{const d=m[0]*m[3]-m[1]*m[2]||1;return[m[3]/d,-m[1]/d,-m[2]/d,m[0]/d,(m[2]*m[5]-m[3]*m[4])/d,(m[1]*m[4]-m[0]*m[5])/d]};
/** Dreht um den Punkt p und legt ihn dabei auf q. */
function mPivot(p,q,deg){const a=deg*Math.PI/180,c=Math.cos(a),s=Math.sin(a);return[c,s,-s,c,q[0]-c*p[0]+s*p[1],q[1]-s*p[0]-c*p[1]]}
/** Bildet die Strecke a-b auf a2-b2 ab (drehen, in Längsrichtung strecken): Beine bleiben an Hüfte und Boden. */
function mSeg(a,b,a2,b2){const l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,l2=Math.hypot(b2[0]-a2[0],b2[1]-a2[1])||1,k=clamp(l2/l,.45,1.2),
  w=Math.atan2(b[1]-a[1],b[0]-a[0]),w2=Math.atan2(b2[1]-a2[1],b2[0]-a2[0]);
  const r=(t)=>[Math.cos(t),Math.sin(t),-Math.sin(t),Math.cos(t),0,0];
  return mMul(mMul(mMul(mMul([1,0,0,1,a2[0],a2[1]],r(w2)),[k,0,0,1,0,0]),r(-w)),[1,0,0,1,-a[0],-a[1]])}

/* ---------- Teile bauen ---------- */
const RIGS={},RIGPART={};let RIGBOX=null;
const rigTeile=()=>Object.keys(RIGPART).length;
/** Maße eines Teils (über ein unsichtbares SVG, Striche und Malrand kommen als Zugabe dazu). */
function rigBox(inner){if(!RIGBOX){RIGBOX=document.createElementNS('http://www.w3.org/2000/svg','svg');RIGBOX.setAttribute('viewBox','0 0 64 64');RIGBOX.setAttribute('aria-hidden','true');RIGBOX.style.cssText='position:absolute;left:-999px;top:0;width:64px;height:64px;visibility:hidden;pointer-events:none';document.body.appendChild(RIGBOX)}
  RIGBOX.innerHTML='<g>'+inner+'</g>';const b=RIGBOX.firstChild.getBBox();RIGBOX.innerHTML='';
  const x=Math.floor(b.x-2.6),y=Math.floor(b.y-2.6);return[x,y,Math.ceil(b.x+b.width+2.6)-x,Math.ceil(b.y+b.height+2.6)-y]}
/** Ein Körperteil als Bild. Gleiches SVG = gleiches Bild, auch über Figuren hinweg. */
function rigTeil(inner,defs,side,roh){
  const need=(defs.match(/<(pattern|linearGradient|radialGradient) id="[^"]+"[\s\S]*?<\/\1>/g)||[]).filter(d=>inner.includes('#'+d.match(/id="([^"]+)"/)[1]+')')).join('');
  const key=side+need+inner;let P=RIGPART[key];if(P)return P;
  const bb=rigBox(inner),svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${bb[2]*RIG_CFG.res}" height="${bb[3]*RIG_CFG.res}" viewBox="${bb.join(' ')}"><defs>${need}${roh?'':paintDefs('rp',side)}</defs>`+
    (roh?inner:`<g filter="url(#rpPAINT)">${inner.replace(/F3FORM/g,'rpFORM')}</g>`)+'</svg>';
  const im=new Image(bb[2]*RIG_CFG.res,bb[3]*RIG_CFG.res);im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);
  return RIGPART[key]={im,bb,ppu:0,c:null}}
/** Teil in Zielauflösung (nur die zuletzt gebrauchte Größe bleibt im Speicher). */
function rigBmp(P,ppu){if(P.c&&P.ppu===ppu)return P.c;if(!P.im.complete||!P.im.naturalWidth)return null;
  const c=document.createElement('canvas');c.width=Math.max(1,Math.round(P.bb[2]*ppu));c.height=Math.max(1,Math.round(P.bb[3]*ppu));const g=c.getContext('2d');
  if(CFILT)g.filter=PAINT.on?FIGGRADE:GRADE;g.drawImage(P.im,0,0,c.width,c.height);P.c=c;P.ppu=ppu;return c}
const RIG_LAST=['aura','ban','tail','cape','lf1','lf2','legL','legR','armB','body','apr','ln1','ln2','body2','head','hd2','offh','bdg','armU','armF','weap'];
/** Zerlegte Figur zu einer Figurenbeschreibung o (wie figImg). null = kein Skelett für diese Art. */
function rigFor(o){const k=[o.side,o.race,o.job,o.weapon,o.armor,o.bandage?1:0,o.patch?1:0,o.sling?1:0,o.look==null?'':o.look,o.wq||0,o.aq||0,o.worn||0,o.rank||0,o.rk47||0,o.foe||'',o.cv||0,o.col||'',o.apron||'',o.scarf||'',o.ladle?1:0].join('|');
  if(k in RIGS)return RIGS[k];let svg='';const n0=FIGN;
  // Feste Ids, damit gleiche Teile verschiedener Figuren denselben Text ergeben (jedes Teil ist ein eigenes Dokument)
  try{FIGRIG=true;FIGN=9e5;svg=figureSVG_flat(o,true)}finally{FIGRIG=false;FIGN=n0}
  const idm=svg.match(/id="(f[^"]*_\d+)bg"/);if(!idm||!svg.includes('<!--@'))return RIGS[k]=null;
  svg=svg.split(idm[1]).join('fg').replace(/(<pattern id="[^"]*HATCH"[^>]*>\s*<line[^>]*opacity=")([\d.]+)/g,(m,a)=>a+PAINT.hatch);
  const d0=svg.indexOf('<defs>'),d1=svg.indexOf('</defs>'),defs=svg.slice(d0+6,d1),i0=svg.indexOf('<!--@'),beast=svg.includes('<!--@lf1-->');
  const tr=beast?'':raceTransform(o.race),end=beast?svg.lastIndexOf('</svg>'):svg.lastIndexOf('</g>');
  const T={},bits=svg.slice(i0,end).split(/<!--@(\w+)-->/);
  for(let i=1;i<bits.length;i+=2){let s=bits[i+1];if(!s||!s.trim())continue;
    // Die Bogensehne zeichnet rigDraw selbst, damit sie sich spannen lässt
    if(bits[i]==='offh')s=s.replace(/<path[^>]*stroke="#e8e0c8"[^>]*\/>/g,'');
    T[bits[i]]=rigTeil(tr?`<g${tr}>${s}</g>`:s,defs,o.side==='e'?'e':'p')}
  // bossAura zählt eigene Ids hoch: auf festen Wert setzen, damit das Teil geteilt wird
  const pn=paintSVG.n;paintSVG.n=0;const au=bossAura(o);paintSVG.n=pn;
  if(au){const m=au.match(/^<defs>([\s\S]*?)<\/defs>([\s\S]*)$/);if(m)T.aura=rigTeil(m[2],m[1],'e',true)}
  const R=RACE[o.race]||{},sx=R.sx||1,sy=R.sy||1;
  return RIGS[k]={T,beast,art:beast?(o.foe==='sumpfschleicher'?'echse':'wolf'):'',w:lookW(o.weapon),born:performance.now(),P:beast?(x,y)=>[x,y]:(x,y)=>[32+(x-32)*sx,62+(y-62)*sy]}}
function rigReady(R){if(R.ok)return true;for(const k in R.T){const im=R.T[k].im;if(!im.complete||!im.naturalWidth)return false}return R.ok=true}

/* ---------- Haltungen: Menschen und Menschenähnliche ----------
   bx,by Hüfte · lean Oberkörper · head Kopf · cape Umhang · hx,hy Waffenhand · wa Waffe (gegen die Welt)
   ba Schildarm · oa Schild/Bogen · pg Griff am Bogen (0 Sehne, 1 Holz) · pull Sehne gespannt · sx Schulter eingedreht · z Zielwinkel · fl/fr Füße links/rechts */
const RIG0={bx:0,by:0,lean:0,head:0,cape:0,hx:44,hy:36.3,wa:0,ba:0,oa:0,pg:0,pull:0,sx:0,z:0,flx:0,fly:0,frx:0,fry:0};
/* Tiere: rot Rumpf · hd Kopf · hdx Kopf vor · tail Schwanz · l1x/l1y ... Pfoten (1,2 hinten/vorn abgewandt, 3,4 zugewandt) */
const RIGB0={bx:0,by:0,rot:0,hd:0,hdx:0,tail:0,l1x:0,l1y:0,l2x:0,l2y:0,l3x:0,l3y:0,l4x:0,l4y:0};
const EASE={io:t=>t<.5?2*t*t:1-2*(1-t)*(1-t),out:t=>1-(1-t)*(1-t),in:t=>t*t*t,lin:t=>t};
/** Schlüsselbilder [Zeit, Haltung, Verlauf] auswerten; fehlende Werte gelten als Grundhaltung. */
function rigKeys(K,t,base){let i=0;while(i<K.length-1&&t>=K[i+1][0])i++;const A=K[i],Z=K[Math.min(i+1,K.length-1)];
  const q=Z[0]>A[0]?clamp((t-A[0])/(Z[0]-A[0]),0,1):1,e=EASE[Z[2]||'io'](q),r={};
  for(const k in base){const a=A[1][k]==null?base[k]:A[1][k],b=Z[1][k]==null?base[k]:Z[1][k];r[k]=a+(b-a)*e}return r}
/** Ablauf eines Angriffs. H = ms bis Treffer, E = Ende, z = Zielwinkel (Grad, + = tiefer), v2 = zweite Spielart. */
function rigSchlag(kl,H,E,z,v2){const f=H+(E-H)*.24,g=H+(E-H)*.42;switch(kl){
  case 'hieb':return[[0,{}],[H*.62,{hx:41,hy:9.5,wa:-52,lean:-9,head:-5,bx:-2,by:1.4,cape:-5,ba:14,flx:-2},'out'],[H*.76,{hx:40.6,hy:9,wa:-60,lean:-10,head:-5,bx:-2.2,by:1.5,cape:-5,ba:14,flx:-2}],
    [H,{hx:54,hy:27+z*.08,wa:88+z*.5,lean:15,head:6,bx:4,by:2,cape:12,ba:26,flx:-3,frx:6},'in'],[f,{hx:52,hy:33+z*.06,wa:112+z*.4,lean:16,head:8,bx:4,by:2.4,cape:8,ba:22,flx:-3,frx:6},'out'],[g,{hx:51,hy:34,wa:108,lean:12,head:4,bx:3,by:2,cape:4,ba:14,flx:-3,frx:6}],[E,{}]];
  case 'wucht':return[[0,{}],[H*.62,{hx:36,hy:9,wa:-82,lean:-15,head:-4,bx:-3,by:2,cape:-8,ba:-24,flx:-3},'out'],[H*.78,{hx:35,hy:9,wa:-92,lean:-17,head:-4,bx:-3.4,by:2.2,cape:-9,ba:-26,flx:-3}],
    [H,{hx:54,hy:27+z*.08,wa:92+z*.5,lean:21,head:4,bx:5,by:3,cape:18,ba:30,flx:-4,frx:8},'in'],[f,{hx:47,hy:36,wa:138,lean:23,head:8,bx:5,by:3.6,cape:12,ba:26,flx:-4,frx:8},'out'],[g+30,{hx:47,hy:36,wa:134,lean:18,head:4,bx:4,by:3,cape:4,ba:14,flx:-4,frx:8}],[E,{}]];
  case 'schnitt':return v2?
    // Aufwärtsschnitt aus der Hüfte
    [[0,{}],[H*.66,{hx:37,hy:35.5,wa:205,lean:-4,head:2,bx:-1.6,by:2.4,cape:-6,ba:10,flx:-2},'out'],[H*.78,{hx:36.4,hy:35.4,wa:210,lean:-5,head:2,bx:-1.8,by:2.6,cape:-6,ba:10,flx:-2}],
     [H,{hx:55,hy:24+z*.08,wa:78+z*.6,lean:9,head:0,bx:4,by:1,cape:12,ba:26,flx:-3,frx:6},'in'],[f,{hx:50,hy:11,wa:8,lean:-2,head:-6,bx:4,by:0,cape:10,ba:28,flx:-3,frx:6},'out'],[g,{hx:50,hy:13,wa:0,lean:0,head:-3,bx:3,by:.4,cape:4,ba:16,flx:-3,frx:6}],[E,{}]]
    :[[0,{}],[H*.62,{hx:37,hy:13,wa:-78,lean:-8,head:-2,bx:-2,by:1.2,cape:-8,ba:-14,flx:-2},'out'],[H*.76,{hx:36,hy:13,wa:-88,lean:-9,head:-2,bx:-2.2,by:1.3,cape:-9,ba:-16,flx:-2}],
     [H,{hx:55,hy:24+z*.08,wa:84+z*.6,lean:12,head:4,bx:4,by:1.6,cape:14,ba:24,flx:-3,frx:6},'in'],[f,{hx:47,hy:35,wa:146,lean:14,head:6,bx:4,by:2,cape:10,ba:24,flx:-3,frx:6},'out'],[g,{hx:46.4,hy:35.6,wa:142,lean:10,head:3,bx:3,by:1.6,cape:4,ba:14,flx:-3,frx:6}],[E,{}]];
  case 'stich':return[[0,{}],[H*.6,{hx:36,hy:29,wa:78+z,lean:-7,head:2,bx:-3,by:1.6,cape:-6,ba:-34,flx:-3},'out'],[H*.76,{hx:34.6,hy:29,wa:79+z,lean:-9,head:2,bx:-3.6,by:1.8,cape:-7,ba:-34,flx:-3}],
    [H,{hx:55.4,hy:25+z*.12,wa:81+z,lean:14,head:-2,bx:5,by:2.6,cape:14,ba:-20,flx:-5,frx:8},'in'],[f,{hx:55,hy:25+z*.12,wa:81+z,lean:14,head:-2,bx:5,by:2.6,cape:8,ba:-20,flx:-5,frx:8},'out'],[g+20,{hx:42,hy:29,wa:74+z*.6,lean:3,head:0,bx:1,by:1.6,cape:-3,ba:-24,flx:-3,frx:4}],[E,{}]];
  case 'dolch':return[[0,{}],[H*.6,{hx:37,hy:30,wa:70+z,lean:2,head:2,bx:-2.6,by:3,cape:-5,ba:-22,flx:-2},'out'],
    [H,{hx:55.6,hy:24+z*.12,wa:80+z,lean:17,head:-4,bx:6,by:2.4,cape:14,ba:18,flx:-5,frx:8},'in'],[f,{hx:54,hy:25+z*.1,wa:84+z,lean:15,head:-3,bx:5.6,by:2.4,cape:8,ba:16,flx:-5,frx:8},'out'],[E,{}]];
  case 'bogen':{const s={ba:-86+z*.8,oa:180+z,pg:1,sx:11,z,lean:-2,head:z*.3,flx:-3,frx:3,by:1};
    return[[0,{}],[H*.34,{...s,hx:41,hy:23+z*.05,wa:-60,pull:.05},'out'],[H*.82,{...s,hx:31,hy:21.6-z*.12,wa:-80,lean:-5,pull:1,cape:-3},'out'],[H,{...s,hx:30.4,hy:21.5-z*.12,wa:-80,lean:-5.5,pull:1,cape:-3}],
      [H+36,{...s,hx:27,hy:20,wa:-95,lean:-3,pull:0,cape:4},'lin'],[H+190,{...s,hx:29,hy:22,wa:-80,pull:0}],[E+120,{}]]}
  case 'armbrust':{const s={hx:46,hy:25.5+z*.1,wa:z,lean:2,head:3+z*.2,ba:-58,flx:-3,frx:3,by:1.4};
    return[[0,{}],[H*.6,s,'out'],[H,s],[H+45,{...s,hx:41,hy:24,wa:z-13,lean:-7,head:-3,cape:-5},'out'],[H+190,{...s,lean:0}],[E,{}]]}
  case 'schleuder':return[[0,{}],[H*.24,{hx:44,hy:9,wa:-150,lean:-5,head:-3,ba:-30,flx:-2},'out'],[H*.8,{hx:43,hy:8.4,wa:-930,lean:-7,head:-3,ba:-34,flx:-2},'lin'],
    [H,{hx:55,hy:18,wa:-990,lean:14,head:2,bx:3,by:1.4,cape:10,ba:18,flx:-3,frx:6},'in'],[f,{hx:52,hy:31,wa:-1035,lean:14,head:3,bx:3,by:1.6,ba:16,flx:-3,frx:6},'out'],[E,{wa:-1080}]];
  case 'wurf':return[[0,{}],[H*.64,{hx:34,hy:13,wa:66+z,lean:-14,head:-3,bx:-3,by:1.6,cape:-7,ba:-60,flx:-3},'out'],[H*.76,{hx:33,hy:13,wa:66+z,lean:-15,head:-3,bx:-3.2,by:1.6,cape:-7,ba:-62,flx:-3}],
    [H,{hx:54,hy:17,wa:84+z,lean:16,head:2,bx:4,by:1.8,cape:14,ba:20,flx:-4,frx:7},'in'],[f,{hx:53,hy:30,wa:104,lean:18,head:5,bx:4,by:2.2,cape:8,ba:20,flx:-4,frx:7},'out'],[E,{}]];
  }return[[0,{}],[E,{}]]}
/** Biss: ducken, springen, zuschnappen, zurück. */
function rigBiss(H,E){return[[0,{}],[H*.55,{bx:-4,by:4,rot:-3,hd:-6,hdx:-2,tail:-14,l2x:2,l4x:2},'out'],[H*.66,{bx:-4.6,by:4.4,rot:-3,hd:-8,hdx:-2,tail:-16,l2x:2,l4x:2}],
  [H*.86,{bx:3,by:-4,rot:-13,hd:-10,hdx:2,tail:16,l1x:-7,l1y:-1,l3x:-6,l3y:-1,l2x:9,l2y:-9,l4x:11,l4y:-10},'in'],[H,{bx:5,by:-2,rot:3,hd:16,hdx:4,tail:20,l1x:-5,l1y:-2,l3x:-4,l3y:-3,l2x:7,l2y:-4,l4x:9,l4y:-4},'lin'],
  [H+(E-H)*.3,{bx:3,by:1.5,rot:4,hd:10,hdx:3,tail:6,l2x:4,l4x:5},'out'],[E,{}]]}

/* ---------- Auslöser (Aufrufe aus js/23 und Einhängen in die Effekte) ---------- */
const rigAn=()=>!FXLOW&&!!B&&SPEED<=8;
const rigBlick=u=>u.face||(team(u)==='p'?1:-1);
function rigSieh(u,dx){if(Math.abs(dx)>HS*.2)u.face=dx>0?1:-1}
/** Angriff beginnen. Gibt die Zeit bis zum Treffer bzw. Abschuss zurück (ms), 0 = alte Darstellung benutzen. */
function rigAttack(a,t,w){try{if(!rigAn()||!RIG_KLASSE[lookW(a.weapon)])return 0;const kl=RIG_KLASSE[lookW(a.weapon)],sc=D(1000)/1000,H=RIG_CFG.treffer[kl]*sc,E=H+RIG_CFG.nach*sc;
    const[ax,ay]=center(a.c,a.r),[tx,ty]=center(t.c,t.r),dx=tx-ax,dy=ty-ay;rigSieh(a,dx);if(!w.ranged&&!t.act)rigSieh(t,-dx);
    const z=clamp(Math.atan2(dy,Math.abs(dx)||1)*180/Math.PI,-52,52);a.rn=(a.rn||0)+1;
    const reach=w.ranged?0:udist(a,t)>1?RIG_CFG.weite.lang:RIG_CFG.weite[kl]||0;
    a.act={kl,H,E:kl==='bogen'?E+120:E,t0:performance.now(),dx:dx*reach,dy:dy*reach,z,K:kl==='biss'?rigBiss(H,E):rigSchlag(kl,H,E,z,a.rn%2===0),halt:0,haltD:0};
    return H}catch(e){errLog('figuren',String(e),'angriff');return 0}}
/** Laufende Zeit eines Angriffs; bei harten Treffern bleibt sie einen Moment stehen. */
function rigZeit(A,now){let t=now-A.t0;if(A.halt){const s=A.halt-A.t0;if(t>s)t=Math.max(s,t-A.haltD)}return t}
/** Versatz der ganzen Figur beim Angriff (Ausholen zurück, Ausfallschritt vor). Aufruf aus unitPos (js/25). */
function rigShift(u,now){const A=u.act;if(!A)return[0,0];const t=rigZeit(A,now);if(t>=A.E||!B){u.act=null;return[0,0]}
  const h=A.H,m=h*.74,s=t<m?-.18*EASE.out(t/m):t<h?-.18+1.18*EASE.in((t-m)/(h-m)):t<h+(A.E-h)*.3?1:1-EASE.io((t-h-(A.E-h)*.3)/((A.E-h)*.7));
  const hop=A.kl==='biss'&&t>m*.9&&t<h*1.05?Math.sin((t-m*.9)/(h*1.05-m*.9)*Math.PI)*HS*.3:0;return[A.dx*s,A.dy*s-hop]}
const fxImpact__71_vor=fxImpact;
fxImpact=function(a,t,w,tier){const r=fxImpact__71_vor.apply(this,arguments);
  try{if(rigAn()&&t){const now=performance.now(),dx=center(a.c,a.r)[0]-center(t.c,t.r)[0];
      t.rh={k:'hit',t0:now,dur:D(300+tier*70),v:(dx*rigBlick(t)>=0||Math.abs(dx)<HS*.2)?-1:1,a:.75+tier*.3};
      if(a.act&&!w.ranged&&tier>=1){a.act.halt=now;a.act.haltD=D([0,45,80,120][tier])}}}catch(e){errLog('figuren',String(e),'treffer')}
  return r};
const fxMiss__71_vor=fxMiss;
fxMiss=function(a,t,w){const r=fxMiss__71_vor.apply(this,arguments);
  try{if(rigAn()&&t)t.rh={k:!w.ranged&&/schild/.test(lookW(t.weapon)||'')?'block':'dodge',t0:performance.now(),dur:D(420),v:-1,a:1}}catch(e){errLog('figuren',String(e),'daneben')}
  return r};
/* Der alte Hieb-Bogen entfällt, wenn die Waffe selbst eine Spur zieht */
const fxSlash__71_vor=fxSlash;
fxSlash=function(t,from){if(from&&from.act)return;return fxSlash__71_vor.apply(this,arguments)};
const moveAlong__71_vor=moveAlong;
moveAlong=async function(u){u.walk=true;try{return await moveAlong__71_vor.apply(this,arguments)}finally{u.walk=false;
    try{if(B&&!u.dead){let best=null,d=1e9;for(const f of B.units)if(!f.dead&&team(f)!==team(u)){const e=udist(u,f);if(e<d){d=e;best=f}}if(best)rigSieh(u,center(best.c,best.r)[0]-center(u.c,u.r)[0])}}catch(e){errLog('figuren',String(e),'blick')}}};

/* ---------- Haltung eines Lebenden ---------- */
function rigPose(R,v,now,aktiv){
  const ph=(v.c*1.7+v.r*2.3+(v.name?v.name.length:0))%6.28,s=now/1000,not=v.hp<v.hpMax*.4,base=R.beast?RIGB0:RIG0;let p={...base},fest=0;
  if(v.act){p=rigKeys(v.act.K,rigZeit(v.act,now),base);fest=1}
  else if(v.anim&&v.walk){const k=clamp((now-v.anim.t0)/v.anim.dur,0,1);if(v.anim!==v.rAnim){v.rAnim=v.anim;v.rStep=(v.rStep||0)+1}
    const q=((v.rStep||0)+k)*Math.PI,c=Math.cos(q),si=Math.sin(q);
    if(R.beast){const g=q*2;Object.assign(p,{by:-1.6*Math.max(0,Math.sin(g)),rot:5*Math.sin(g+.6),hd:-5*Math.sin(g+.6),hdx:1,tail:12+8*Math.sin(g),l1x:-7*Math.sin(g),l1y:-3*Math.max(0,Math.cos(g)),l3x:-7*Math.sin(g-.5),l3y:-3*Math.max(0,Math.cos(g-.5)),l2x:7*Math.sin(g+.4),l2y:-3*Math.max(0,-Math.cos(g+.4)),l4x:7*Math.sin(g-.1),l4y:-3*Math.max(0,-Math.cos(g-.1))})}
    else Object.assign(p,{by:.6-1.5*Math.abs(si),lean:8,head:-3,cape:13+4*Math.sin(q*2),flx:6*c,fly:-4.2*Math.max(0,si),frx:-6*c,fry:-4.2*Math.max(0,-si),hx:44.6-3*c,hy:33.4+Math.abs(c),wa:12+4*si,ba:-6+13*c,oa:3*c});fest=.6}
  else if(v.anim){if(R.beast)Object.assign(p,{rot:-5,by:1});else Object.assign(p,{lean:-11,by:1.6,flx:4,frx:4,cape:-10});fest=.6}
  else{const vp=typeof victPose==='function'?victPose(v,now):0,at=Math.sin(s*(not?3.3:2)+ph);
    if(R.beast){Object.assign(p,{by:.35*at,hd:2.4*Math.sin(s*.8+ph)+(not?9:0),tail:7*Math.sin(s*1.7+ph),rot:.5*at});if(aktiv)Object.assign(p,{by:p.by+1.6,hd:p.hd-4,hdx:1})}
    else{const a2=not?.55:.3;Object.assign(p,{by:a2*at*.6+(not?1.2:0),lean:(not?6:0)+.5*at,head:1.6*Math.sin(s*.7+ph)+(not?6:0),cape:2.4*Math.sin(s*1.15+ph)+1,hx:44+.2*at,hy:36.3-a2*at,wa:1.6*Math.sin(s*1.3+ph),ba:1.2*at,oa:1.2*at});
      if(aktiv)Object.assign(p,{by:p.by+1.1,flx:-2,frx:2.6,lean:p.lean+2,hx:46.4,hy:p.hy-3.6,wa:p.wa+(R.w==='armbrust'?0:10)});
      if(vp){const j=Math.sin(s*9+ph);Object.assign(p,{hx:44+3*vp,hy:36.3-27*vp,wa:-8*vp+5*j*vp,lean:-3*vp,head:-7*vp,by:-.8*Math.abs(j)*vp,ba:-18*vp});if(/bogen/.test(R.w))p.ba=-120*vp}}}
  // Weich zwischen Ruhe, Laufen und Angriff wechseln
  const dt=Math.min(60,now-(v.rT||0));if(v.rP&&v.rB===R.beast&&fest<1&&dt>=0){const q=1-Math.exp(-dt/(fest?28:75));for(const k in p){let a=v.rP[k];if((k==='wa'||k==='oa')&&Math.abs(a-p[k])>200)a-=Math.round((a-p[k])/360)*360;p[k]=a+(p[k]-a)*q}}
  v.rP={...p};v.rT=now;v.rB=R.beast;
  // Treffer, Schildblock und Ausweichen kommen obendrauf
  const h=v.rh;if(h){const k=Math.max(0,(now-h.t0)/h.dur);if(k>=1)v.rh=null;else{const e=(k<.18?EASE.out(k/.18):1-EASE.io((k-.18)/.82))*h.a,d=h.v;
    if(R.beast){p.rot+=(h.k==='hit'?-7:-4)*e;p.hd+=(h.k==='hit'?-20:8)*e;p.by+=2.4*e;p.bx+=2.4*d*e;p.tail-=14*e}
    else if(h.k==='hit'){p.lean+=13*d*e;p.head+=17*d*e;p.bx+=1.6*d*e;p.by+=1.7*e;p.cape-=9*d*e;p.hx-=2.4*e;p.hy-=2*e;p.wa+=17*d*e;p.ba+=15*e;p.flx-=1.6*e}
    else if(h.k==='block'){p.ba-=46*e;p.oa-=4*e;p.by+=2*e;p.lean-=5*e;p.head+=3*e;p.hx-=3*e;p.flx-=2.6*e}
    else{p.lean-=13*e;p.head+=5*e;p.by+=2.4*e;p.bx-=1.4*e;p.cape+=8*e;p.ba+=16*e;p.flx-=2.4*e;p.frx+=1.6*e}}}
  return p}

/* ---------- Haltung -> Matrizen je Teil ---------- */
function rigSolve(R,p){const P=R.P,M={},I=[1,0,0,1,0,0];
  if(R.beast){const E=R.art==='echse',C=E?[32,47]:[30,40],body=mPivot(C,[C[0]+p.bx,C[1]+p.by],p.rot);
    const L=E?[[17,48,12.5,55],[42.5,48,41.7,56],[22,51,19,58],[47.7,50,48,57.6]]:[[20,43,20.4,59.4],[39.8,43,39.6,59.4],[26.4,44,26.2,59.4],[44.4,42,44.6,59.4]],e=E?.55:1;
    ['lf1','lf2','ln1','ln2'].forEach((n,i)=>{const l=L[i];M[n]=mSeg([l[0],l[1]],[l[2],l[3]],mPt(body,[l[0],l[1]]),[l[2]+p['l'+(i+1)+'x']*e,l[3]+p['l'+(i+1)+'y']*e])});
    M.body=M.body2=body;M.tail=mMul(body,mPivot([13.4,37],[13.4,37],p.tail));M.head=mMul(body,mPivot([46,31],[46+p.hdx,31+p.hdx*.2],p.hd));M.aura=I;return M}
  const hip=P(32,41),k=P(33,41)[0]-hip[0],body=mPivot(hip,[hip[0]+p.bx*k,hip[1]+p.by*k],p.lean);
  M.aura=I;M.ban=mPivot(P(32,41),P(32+p.bx*.6,41+p.by*.4),p.lean*.35);M.body=M.apr=M.bdg=body;
  M.cape=mMul(body,mPivot(P(32,21),P(32,21),p.cape-p.lean*.55));
  const hL=P(28.4,42),hR=P(35.6,42),fL=P(26.4,60),fR=P(38,60);
  M.legL=mSeg(hL,fL,mPt(body,hL),[fL[0]+p.flx*k,fL[1]+p.fly*k]);M.legR=mSeg(hR,fR,mPt(body,hR),[fR[0]+p.frx*k,fR[1]+p.fry*k]);
  M.head=M.hd2=mMul(body,mPivot(P(32,18),P(32,18),p.head-p.lean*.35));
  // Schildarm (sx: beim Schießen dreht die Schulter nach vorn)
  const SB=P(23.6,21.8);M.armB=mMul(body,mPivot(SB,[SB[0]+p.sx*k,SB[1]],p.ba));let zug=null;
  if(/bogen/.test(R.w)){const g0=P(21.3,38.3),g1=P(15.2,30),gr=[g0[0]+(g1[0]-g0[0])*p.pg,g0[1]+(g1[1]-g0[1])*p.pg],gh=mPt(M.armB,g0);M.offh=mPivot(gr,gh,p.oa);
    // Zughand liegt auf der Ziellinie durch den Griff
    if(p.pg>0){const w=p.z*Math.PI/180,L=(6.5+13*p.pull)*k;zug=mPt(mInv(body),[gh[0]-Math.cos(w)*L,gh[1]-Math.sin(w)*L])}}
  else{const q=P(20.6,33.5);M.offh=mPivot(q,mPt(M.armB,q),p.oa)}
  // Waffenarm: zwei Knochen, Ellbogen beugt immer zur selben Seite
  const S=P(40.6,21.6),E=P(41.4,29.9),H=P(44,36.3);let T=P(p.hx,p.hy);if(zug)T=[T[0]+(zug[0]-T[0])*p.pg,T[1]+(zug[1]-T[1])*p.pg];const l1=Math.hypot(E[0]-S[0],E[1]-S[1]),l2=Math.hypot(H[0]-E[0],H[1]-E[1]);
  let dx=T[0]-S[0],dy=T[1]-S[1],d=Math.hypot(dx,dy)||.01;const dm=clamp(d,Math.abs(l1-l2)+3,(l1+l2)*.998);dx*=dm/d;dy*=dm/d;d=dm;T=[S[0]+dx,S[1]+dy];
  const a0=Math.atan2(dy,dx),b=Math.acos(clamp((l1*l1+d*d-l2*l2)/(2*l1*d),-1,1)),aE=a0+b,E2=[S[0]+Math.cos(aE)*l1,S[1]+Math.sin(aE)*l1];
  const g=(q,w)=>Math.atan2(w[1]-q[1],w[0]-q[0])*180/Math.PI;
  M.armU=mMul(body,mPivot(S,S,g(S,E2)-g(S,E)));M.armF=mMul(body,mPivot(E,E2,g(E2,T)-g(E,H)));
  const hw=mPt(body,T);M.weap=mPivot(H,hw,p.wa);M._hand=hw;
  return M}
const RIG_VORN=['aura','ban','cape','legL','legR','body','apr','head','hd2','armB','offh','bdg','armU','armF','weap']; // Schildarm vor dem Körper
const RIG_HOCH=['aura','ban','cape','legL','legR','armB','weap','body','apr','head','hd2','offh','bdg','armU','armF']; // Waffe über Kopf: hinter der Figur

/* ---------- Zeichnen ---------- */
/** Alle Teile in Haltung p zeichnen. ctx steht schon in Figur-Einheiten. */
function rigTeileZeichnen(ctx,R,p,M,ppu,ohneWaffe,tot){const ord=R.beast?RIG_LAST:p.hy<20&&p.wa<-24&&p.wa>-150?RIG_HOCH:p.ba<-30?RIG_VORN:RIG_LAST;
  for(const n of ord){const T=R.T[n];if(!T||(ohneWaffe&&n==='weap')||(tot&&n==='aura'))continue;const c=rigBmp(T,ppu);if(!c)continue;const m=M[n];ctx.save();ctx.transform(m[0],m[1],m[2],m[3],m[4],m[5]);ctx.drawImage(c,T.bb[0],T.bb[1],T.bb[2],T.bb[3]);ctx.restore();
    if(n==='offh'&&/bogen/.test(R.w))rigSehne(ctx,R,p,M)}}
/** Bogensehne: gerade oder zur Hand gespannt, mit eingelegtem Pfeil. */
function rigSehne(ctx,R,p,M){const l=R.w==='langbogen',a=mPt(M.offh,R.P(...(l?[20.2,3]:[20.6,8.6]))),b=mPt(M.offh,R.P(...(l?[20.2,59]:[20.6,52]))),mid=[(a[0]+b[0])/2,(a[1]+b[1])/2],q=[mid[0]+(M._hand[0]-mid[0])*p.pull,mid[1]+(M._hand[1]-mid[1])*p.pull];
  ctx.strokeStyle='rgba(236,228,206,.95)';ctx.lineWidth=.45;ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(q[0],q[1]);ctx.lineTo(b[0],b[1]);ctx.stroke();
  if(p.pull>.04){const g=mPt(M.offh,R.P(15.2,30)),w=Math.atan2(g[1]-q[1],g[0]-q[0]),L=Math.max(24,Math.hypot(g[0]-q[0],g[1]-q[1])+4);ctx.save();ctx.translate(q[0],q[1]);ctx.rotate(w);ctx.strokeStyle=INK;ctx.lineWidth=1.4;ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(L,0);ctx.stroke();ctx.strokeStyle='#b08a5a';ctx.lineWidth=.7;ctx.stroke();
    ctx.fillStyle='#d8dee2';ctx.strokeStyle=INK;ctx.lineWidth=.4;ctx.beginPath();ctx.moveTo(L+3,0);ctx.lineTo(L-.6,-1.3);ctx.lineTo(L-.6,1.3);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore()}}
/** Klingenspur: weicher Wisch hinter der Waffenspitze, nur im Moment des Schlags. */
function rigSpur(ctx,R,A,t){const tp=F3WTIP[R.w];if(!tp||!/hieb|wucht|schnitt/.test(A.kl)||t<A.H*.86||t>A.H+110)return;const n=14,W=Math.max(30,A.H*.2),pt=[];
  for(let i=0;i<=n;i++){const q=Math.max(A.H*.76,Math.min(t,A.H+60)-W*i/n),p=rigKeys(A.K,q,RIG0),M=rigSolve(R,p),T=R.P(tp[0],tp[1]),h=M._hand,s=mPt(M.weap,T);const v=.6+.4*Math.sqrt(i/n);pt.push([s,[h[0]+(s[0]-h[0])*v,h[1]+(s[1]-h[1])*v]])}
  const al=RIG_CFG.spur*(t>A.H?1-(t-A.H)/110:1);for(let i=0;i<n;i++){ctx.fillStyle=`rgba(255,238,212,${al*(1-i/n)*(1-i/n)})`;ctx.beginPath();ctx.moveTo(...pt[i][0]);ctx.lineTo(...pt[i+1][0]);ctx.lineTo(...pt[i+1][1]);ctx.lineTo(...pt[i][1]);ctx.closePath();ctx.fill()}}
const rigPpu=fw=>Math.max(32,Math.min(768,Math.ceil(fw*battleDPR()/16)*16))/64;
/** Lebende Figur zeichnen (Fußpunkt x,y; Breite fw). true = erledigt, false = altes Einzelbild benutzen. */
function rigDraw(ctx,v,o,x,y,fw,now,aktiv){if(FXLOW||!PAINT.on||SPEED>8)return false;
  try{let R=rigFor(o);if(!R)return false;
    if(!rigReady(R)){if(v.rig&&rigReady(v.rig)&&v.rig.w===R.w)R=v.rig;else return performance.now()-R.born<RIG_CFG.wartenMax}else if(v.rig!==R){v.rig=R;rigVorrat(o)}
    if(v.walk&&v.anim)rigSieh(v,v.anim.to[0]-v.anim.from[0]);
    const f=rigBlick(v),dt=clamp(now-(v.rFT||now),0,80);v.rFT=now;v.rF=v.rF==null?f:clamp(v.rF+Math.sign(f-v.rF)*dt/55,-1,1);if(Math.abs(f-v.rF)<.05)v.rF=f;
    const fx=Math.abs(v.rF)<.14?.14*f:v.rF,k=fw/64,ppu=rigPpu(fw),fl=v.flash?(now-v.flash)/200:1;
    const p=rigPose(R,v,now,aktiv),M=rigSolve(R,p);
    ctx.save();ctx.translate(x,y);ctx.scale(fx*k,k);ctx.translate(-32,-61.12);
    ctx.fillStyle='rgba(0,0,0,.42)';ctx.beginPath();ctx.ellipse(32+p.bx*.5,61,14,2.8,0,0,7);ctx.fill();
    if(v.act)rigSpur(ctx,R,v.act,rigZeit(v.act,now));
    rigTeileZeichnen(ctx,R,p,M,ppu);
    if(fl>=0&&fl<1){ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.42*(1-fl);rigTeileZeichnen(ctx,R,p,M,ppu);ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over'}
    if(v.stuck&&v.stuck.length){const m=M.body;ctx.transform(m[0],m[1],m[2],m[3],m[4],m[5]);ctx.translate(32,61.12);ctx.scale(1/k,1/k);drawStuck(ctx,v,fw)}
    ctx.restore();return true}catch(e){errLog('figuren',String(e),'zeichnen');return false}}
/** Verwundete Fassungen früh malen, damit beim Treffer nichts stockt (nur Rumpf und Waffe sind neu). */
function rigVorrat(o){if(o.vorrat)return;for(const w of[1,2])if((o.worn||0)<w)setTimeout(()=>{try{rigFor({...o,worn:w,vorrat:1})}catch(e){errLog('figuren',String(e),'vorrat')}},250*w+Math.random()*600)}

/* ---------- Gefallene ---------- */
/** Haltung beim Zusammenbrechen. k = 0..1 bis zum Aufschlag, h = Zufallswert 0..1 je Figur. */
function rigTodPose(R,k,h){const e=EASE.out(clamp(k/.3,0,1)),z=EASE.io(clamp((k-.25)/.75,0,1));
  if(R.beast)return{p:{...RIGB0,by:-2*e*(1-z)+(R.art==='echse'?5:12.5)*z,rot:-6*e*(1-z)+3*z,hd:-22*e*(1-z)+44*z,hdx:0,tail:-20*e-16*z,l1x:-3*e+15*z,l2x:3*e+13*z,l3x:-2*e+13*z,l4x:4*e+16*z,l1y:0,l2y:0,l3y:0,l4y:0},rot:0};
  const vor=h>.62; // manche fallen nach vorn
  return{rot:(vor?80+h*8:-(80+h*12))*EASE.in(clamp((k-.22)/.78,0,1)),p:{...RIG0,lean:(vor?22:-15)*e*(1-z)+(vor?6:-5+h*8)*z,head:(vor?14:-24)*e*(1-z)+(vor?-14:16-h*34)*z,by:3.4*e*(1-z*.5),cape:(vor?-18:16)*e*(1-z)+(6-h*12)*z,
    hx:44+6*e-(vor?0:2)*z,hy:36.3-19*e+(vor?-2:10)*z,wa:-40*e-50*z,ba:46*e*(1-z)+(16+h*44)*z,oa:20*e+(vor?0:25)*z,flx:-2*e-3*h*z,frx:3*e+(5*h)*z,fly:0,fry:-(2+3*h)*z}}}
/** Gefallenen zeichnen. Nach dem Aufschlag wird die Haltung einmal gebacken und bleibt liegen. */
function rigCorpse(ctx,d,o,x,y,fw,now){if(FXLOW||!PAINT.on||SPEED>8)return false;
  try{let R=rigFor(o);if(!R)return false;if(!rigReady(R)){if(d.rig&&rigReady(d.rig))R=d.rig;else return performance.now()-R.born<RIG_CFG.wartenMax}
    const h=((d.c*31+d.r*17+(d.name||'').length*7)%23)/22,k=(now-(d.deathT||0))/D(RIG_CFG.tod),f=rigBlick(d),s=fw/64,ppu=rigPpu(fw);
    const kk=clamp(k,0,1),{p,rot}=rigTodPose(R,kk,h),ohne=k>.5&&!R.beast&&!/schild|bogen/.test(R.w);
    const auf=k>1&&k<1+RIG_CFG.todAuf?Math.sin((k-1)/RIG_CFG.todAuf*Math.PI):0,mitte=R.beast?0:-Math.sin(rot*Math.PI/180)*20;
    const matte=g=>{g.translate(32+mitte,61.12-auf*1.4);g.rotate((rot*(1-auf*.05))*Math.PI/180);g.translate(-32,-61.12)};
    ctx.save();ctx.translate(x,y);ctx.scale(f*s,s);ctx.translate(-32,-61.12);
    if(kk>.3){ctx.fillStyle=`rgba(10,8,6,${.36*kk})`;ctx.beginPath();ctx.ellipse(32,61.4,R.beast?26:27,6.4,0,0,7);ctx.fill()}
    if(k<1+RIG_CFG.todAuf){matte(ctx);rigTeileZeichnen(ctx,R,p,rigSolve(R,p),ppu,ohne,true)}
    else{let C=d.rC;if(!C||C.t!==d.deathT||C.ppu!==ppu||C.R!==R){const W=84,Hh=56,c=document.createElement('canvas');c.width=Math.round(W*ppu);c.height=Math.round(Hh*ppu);const g=c.getContext('2d');g.scale(ppu,ppu);g.translate(W/2-32,Hh-14-61.12);matte(g);rigTeileZeichnen(g,R,p,rigSolve(R,p),ppu,ohne,true);
        if(!d.downed){g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-atop';g.fillStyle='rgba(22,17,14,.42)';g.fillRect(0,0,c.width,c.height)}
        C=d.rC={t:d.deathT,ppu,R,c,W,H:Hh}}
      ctx.drawImage(C.c,32-C.W/2,61.12-C.H+14,C.W,C.H)}
    ctx.restore();return true}catch(e){errLog('figuren',String(e),'gefallen');return false}}
