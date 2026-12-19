'use strict';
/* Sold und Stahl – v70: Gemalte Figuren (Teil 70, Reihenfolge zählt: nach js/17, 19, 28)
   Macht aus den flachen Holzschnitt-Figuren gemalte Figuren mit Volumen:
   1) Jedes Teil (Rumpf, Arm, Helm, Schild …) bekommt eine Form-Schattierung (Licht oben links, Schatten unten rechts).
   2) Ein Mal-Filter über der ganzen Figur: weiche Lichtkante (Relief), Glanzlicht in Glut-Farbe,
      kühles Kantenlicht rechts, leicht unruhige Pinselkanten und Leinwand-Körnung.
   Kosten: einmal je Figur-Variante, danach liegt das Bild im Cache (figImg/figBmp). */
const PAINT={on:true,hatch:.32};
/** Teil mit Form-Schattierung zeichnen. Ersetzt f3P aus js/28 (gleiche Signatur). */
const f3P_flat=f3P;
f3P=function(d,f,w){const base=PAINT.on?f3P_flat(d,f,w).replace('stroke-linejoin="miter"','stroke-linejoin="round"'):f3P_flat(d,f,w);
  if(!PAINT.on||!f||f==='none'||/HATCH|MAIL|QUILT|SCALE|LAM|FUR|FORM/.test(f))return base;
  return base+`<path d="${d}" fill="url(#F3FORM)" stroke="none"/>`};
/** SVG-Defs für Form-Verlauf und Mal-Filter, Ids mit Präfix p. */
function paintDefs(p,side){const rimC=side==='e'?'#ff4a26':'#ffd08a',rimO=side==='e'?'.45':'.38';return `<radialGradient id="${p}FORM" cx=".28" cy=".2" r="1" fx=".25" fy=".15">`+
  `<stop offset="0" stop-color="#fff1d8" stop-opacity=".34"/><stop offset=".38" stop-color="#fff1d8" stop-opacity="0"/>`+
  `<stop offset=".62" stop-color="#120c08" stop-opacity="0"/><stop offset="1" stop-color="#120c08" stop-opacity=".55"/></radialGradient>`+
  `<filter id="${p}PAINT" x="-8%" y="-8%" width="116%" height="116%" color-interpolation-filters="sRGB">`+
  `<feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="7" result="n"/>`+
  `<feDisplacementMap in="SourceGraphic" in2="n" scale=".28" xChannelSelector="R" yChannelSelector="G" result="d"/>`+
  `<feGaussianBlur in="SourceAlpha" stdDeviation="1.3" result="b"/>`+
  `<feDiffuseLighting in="b" surfaceScale="2.6" diffuseConstant="1.32" lighting-color="#fff4e6" result="dif"><feDistantLight azimuth="225" elevation="48"/></feDiffuseLighting>`+
  `<feBlend in="d" in2="dif" mode="multiply" result="lit0"/><feComposite in="lit0" in2="d" operator="in" result="lit"/>`+
  `<feSpecularLighting in="b" surfaceScale="2.6" specularConstant=".42" specularExponent="18" lighting-color="#ffc98a" result="sp"><feDistantLight azimuth="225" elevation="38"/></feSpecularLighting>`+
  `<feComposite in="sp" in2="d" operator="in" result="spc"/>`+
  `<feOffset in="SourceAlpha" dx="-1.1" dy=".3" result="off"/><feComposite in="SourceAlpha" in2="off" operator="out" result="edge"/>`+
  `<feGaussianBlur in="edge" stdDeviation=".35" result="edgeb"/><feFlood flood-color="${rimC}" flood-opacity="${rimO}"/><feComposite in2="edgeb" operator="in" result="rim"/>`+
  `<feTurbulence type="fractalNoise" baseFrequency="2.4" numOctaves="1" seed="3" result="g0"/>`+
  `<feColorMatrix in="g0" type="matrix" values="0 0 0 0 .5  0 0 0 0 .45  0 0 0 0 .4  .33 .33 .33 0 -.42" result="g1"/><feComposite in="g1" in2="d" operator="in" result="grain"/>`+
  `<feMerge><feMergeNode in="lit"/><feMergeNode in="grain"/></feMerge><feComposite in2="d" operator="in" result="m1"/>`+
  `<feComposite in="spc" in2="m1" operator="arithmetic" k2=".55" k3="1" result="m2"/>`+
  `<feComposite in="rim" in2="m2" operator="arithmetic" k2="1" k3="1" result="m3"/><feComposite in="m3" in2="d" operator="in" result="m4"/><feComponentTransfer in="m4" result="m5"><feFuncR type="linear" slope="1.12" intercept="-.04"/><feFuncG type="linear" slope="1.12" intercept="-.04"/><feFuncB type="linear" slope="1.12" intercept="-.04"/></feComponentTransfer><feMorphology in="SourceAlpha" operator="dilate" radius=".55" result="hd"/><feGaussianBlur in="hd" stdDeviation=".5" result="hb"/><feFlood flood-color="#0d0906" flood-opacity=".55"/><feComposite in2="hb" operator="in" result="halo"/><feMerge><feMergeNode in="halo"/><feMergeNode in="m5"/></feMerge>`+
  `</filter>`}
/** Fertiges Figuren-SVG bemalen: Defs einfügen, Inhalt in den Mal-Filter legen, Schraffur dämpfen. */
function paintSVG(svg,side){if(!PAINT.on||typeof svg!=='string')return svg;
  const p='pz'+(paintSVG.n=(paintSVG.n||0)+1);
  const i=svg.indexOf('>')+1,j=svg.lastIndexOf('</svg>');if(i<=0||j<0)return svg;
  let body=svg.slice(i,j).replace(/F3FORM/g,p+'FORM');
  body=body.replace(/(<pattern id="[^"]*HATCH"[^>]*>\s*<line[^>]*opacity=")([\d.]+)/g,(m,a)=>a+PAINT.hatch);
  // Hintergrund (Kartenbild) bleibt ungefiltert, nur die Figur wird bemalt
  const bgM=body.match(/^(<defs>[\s\S]*?<\/defs>)(<rect width="64" height="64"[^>]*\/><ellipse[^>]*\/>|<ellipse cx="32" cy="61"[^>]*\/>)?/);
  const head=bgM?bgM[0]:'',rest=body.slice(head.length);
  return svg.slice(0,i)+`<defs>${paintDefs(p,side)}</defs>`+head+`<g filter="url(#${p}PAINT)">${rest}</g></svg>`}
const figureSVG_flat=figureSVG;
/** v71.6: Anführer (Bosse) glühen: Glutschein hinter der Figur, Glutring am Boden, aufsteigende Funken. */
function bossAura(o){if(!PAINT.on||!o||o.side!=='e'||typeof foeRank!=='function'||foeRank(o)!==2)return'';
  const p='ba'+(paintSVG.n=(paintSVG.n||0)+1);
  return `<defs><radialGradient id="${p}g" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ff7a2a" stop-opacity=".55"/><stop offset=".6" stop-color="#c2361a" stop-opacity=".18"/><stop offset="1" stop-color="#c2361a" stop-opacity="0"/></radialGradient></defs>`+
    `<ellipse cx="32" cy="33" rx="19" ry="29" fill="url(#${p}g)"/><ellipse cx="32" cy="36" rx="12" ry="20" fill="url(#${p}g)" opacity=".6"/><ellipse cx="32" cy="60" rx="17" ry="4.2" fill="url(#${p}g)"/>`+
    `<g fill="#ffb060">${[[19,44,.7],[45,38,.6],[16,30,.55],[48,24,.65],[23,15,.5],[42,50,.55],[12,52,.5]].map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r}"/><circle cx="${x}" cy="${y}" r="${r*3.2}" opacity=".25"/>`).join('')}</g>`}
figureSVG=function(o,bare){const svg=paintSVG(figureSVG_flat(o,bare),o&&o.side),au=bossAura(o);if(!au)return svg;
  const i=svg.indexOf('<g filter=');return i<0?svg:svg.slice(0,i)+au+svg.slice(i)};

/* v71.4: Figuren im Kampf kräftiger. Die alte Farbkorrektur (GRADE: Sättigung 80 %, Sepia) gilt weiter für den Boden,
   die Figuren bekommen eine eigene: volle Sättigung, etwas mehr Kontrast. Dazu im Mal-Filter weniger Weißglanz,
   ein Kontrast-Schritt und ein dunkler Saum, damit Figuren sich auch vor hellem Schnee abheben. */
const FIGGRADE='saturate(1.12) contrast(1.06)';
figBmp=function(o,bare,size,fx,grade){const img=figImg(o,bare);if(!img.complete||!img.naturalWidth)return null;
  const px=Math.max(32,Math.min(768,Math.ceil(size*(typeof battleDPR==='function'?battleDPR():(window.devicePixelRatio||1))/16)*16));let m=FIGBMP.get(img);if(!m){m=new Map();FIGBMP.set(img,m)}
  const k=px+'|'+(fx||'')+'|'+(grade?1:0);let c=m.get(k);
  if(!c){c=document.createElement('canvas');c.width=c.height=px;const g=c.getContext('2d');
    if(CFILT){const f=(grade?(PAINT.on?FIGGRADE:GRADE):'')+(fx==='flash'?' brightness(2.6) saturate(.3)':fx==='grey'?' grayscale(.6) brightness(.6)':'');if(f.trim())g.filter=f.trim()}
    g.drawImage(img,0,0,px,px);m.set(k,c)}
  return c};

/* v71.8: Schneedecke nur auf dem Boden (Aufruf aus buildBattleBG in js/25, vor Hügeln, Raster und Requisiten),
   dazu Schneekappen auf Bäumen und Steinen. */
function snowGround(g,w,h,rnd){g.save();g.fillStyle='rgba(232,238,246,.72)';g.fillRect(0,0,w,h);
  for(let i=0;i<Math.round(w*h/2600);i++){const x=rnd()*w,y=rnd()*h,rx=HS*(.5+rnd()*1.6),ry=rx*(.35+rnd()*.2),gr=g.createRadialGradient(x,y,0,x,y,rx);
    const lit=rnd()<.6;gr.addColorStop(0,lit?'rgba(252,253,255,.5)':'rgba(150,165,190,.22)');gr.addColorStop(1,'rgba(240,245,255,0)');g.fillStyle=gr;g.beginPath();g.ellipse(x,y,rx,ry,0,0,7);g.fill()}
  g.fillStyle='rgba(90,105,130,.55)';for(let i=0;i<Math.round(w*h/900);i++){g.fillRect(rnd()*w,rnd()*h,1,1)}
  g.restore()}
function snowCaps(g,objs){g.save();for(const o of objs){const[k,x,y,s]=o;g.fillStyle='rgba(246,249,255,.92)';g.strokeStyle='rgba(120,135,160,.5)';g.lineWidth=.6;
  if(k==='t'){for(const[dx,dy,r]of[[0,-1.25,.34],[-.28,-.92,.26],[.3,-.86,.24]]){g.beginPath();g.ellipse(x+dx*s,y+dy*s,r*s,r*s*.45,0,0,7);g.fill();g.stroke()}}
  else if(k==='r'||k==='r2'){const ss=k==='r2'?s*.6:s;g.beginPath();g.ellipse(x-ss*.1,y-ss*.68,ss*.62,ss*.22,-.08,0,7);g.fill();g.stroke()}
  else if(k==='b'){g.beginPath();g.ellipse(x,y-s*.55,s*.5,s*.18,0,0,7);g.fill()}}
  g.restore()}

/* v71.9: Zusätze am Körper, aufgerufen am Ende von figureSVG3 (js/28). Kopftuch und Schürze (z. B. Mutter Wendel). */
function figExtras(o){let g='';
  if(o.apron)g+=f3P('M27.2 25.6 C30 25.2 34 25.2 36.8 25.6 L38.6 43.2 C34.4 44 29.6 44 25.4 43.2Z',o.apron,.6)+`<path d="M23.6 26 C27 24.8 37 24.8 40.4 26" stroke="${shade(o.apron,-.35)}" stroke-width=".7" fill="none"/><path d="M29.6 30 L29 42.6 M34.4 30 L35 42.6" stroke="${shade(o.apron,-.25)}" stroke-width=".35" opacity=".7"/>`;
  if(o.scarf)g+=f3P('M27.2 12.2 C26.8 7.2 29.4 5 32 5 C34.6 5 37.2 7.2 36.8 12.2 C36 9.6 34.2 8.2 32 8.2 C29.8 8.2 28 9.6 27.2 12.2Z',o.scarf,.6)+f3P('M35.8 10.6 C37.6 12.4 38.2 15.2 37.4 17.6 L35.6 16.8 C36.2 14.8 36 12.6 35.8 10.6Z',shade(o.scarf,-.15),.5)+f3P('M27.2 12.2 C27 14.4 27.4 15.8 28.2 16.8 L27 17 C26.2 15.4 26.4 13.6 27.2 12.2Z',o.scarf,.4);
  return g}
/** Schöpfkelle statt Waffe (Mutter Wendel). Griff in der Hand (F3H), Kelle oben. */
function f3Ladle(){const[hx,hy]=F3H;return f3L(hx-.4,hy+2.4,hx+2.8,hy-15,'#8a6238',1)+`<path d="M${hx+.6} ${hy-17.4} C${hx+.8} ${hy-14.6} ${hx+5.6} ${hy-14.4} ${hx+6} ${hy-17.6} Z" fill="#9aa2a6" stroke="${INK}" stroke-width=".6"/><path d="M${hx+1.6} ${hy-16.8} C${hx+2.6} ${hy-15.8} ${hx+4} ${hy-15.8} ${hx+5} ${hy-16.8}" stroke="#eef2f4" stroke-width=".4" fill="none"/>`}

/* v71.10: Blutspuren. Jeder Treffer mit Lebensschaden hinterlässt Spritzer am Boden des Feldes (bleiben bis Kampfende,
   höchstens 80). Untote und Tiere ohne Blut: Untote hinterlassen Staub. */
const fxHit__70_vor=fxHit;
fxHit=function(t,hp,arm,sev){const r=fxHit__70_vor.apply(this,arguments);
  try{if(B&&t&&hp>0&&!FXLOW){B.blood=B.blood||[];const und=t.foe&&FOES[t.foe]&&FOES[t.foe].race==='untot'||(t.ref&&t.ref.race==='untot');
    const n=Math.min(5,1+Math.round(hp/12));for(let i=0;i<n;i++)B.blood.push({c:t.c,r:t.r,dx:(Math.random()-.5)*1.1,dy:(Math.random()-.2)*.5,s:.06+Math.random()*Math.random()*.2*Math.min(2,hp/12),a:Math.random()*6.28,u:und,t:B.round||0});
    if(B.blood.length>80)B.blood.splice(0,B.blood.length-80)}}catch(e){}
  return r};
/** Zeichnet die Blutspuren unter Gefallene und Lebende. */
function drawBlood(ctx){if(!B||!B.blood||!B.blood.length)return;ctx.save();const snow=B.wx==='schnee',R=B.round||0;
  for(const b of B.blood){const[x,y]=center(b.c,b.r),px=x+b.dx*HS,py=y+HS*.3+b.dy*HS*.4,rx=b.s*HS,ry=rx*.5;
    // v71.11: weicher Rand, Alter dunkelt von Rot nach Braun
    const age=Math.min(1,Math.max(0,(R-(b.t==null?R:b.t))/4));
    const c=b.u?[150,145,130]:[Math.round(118-age*52),Math.round(10+age*20),Math.round(8+age*8)],a0=b.u?.55:(snow?.8:.66)-age*.12;
    ctx.save();ctx.translate(px,py);ctx.rotate(b.a*.2);ctx.scale(1,ry/rx);
    const gr=ctx.createRadialGradient(0,0,rx*.15,0,0,rx);gr.addColorStop(0,`rgba(${c},${a0})`);gr.addColorStop(.6,`rgba(${c},${a0*.8})`);gr.addColorStop(1,`rgba(${c},0)`);
    ctx.fillStyle=gr;ctx.beginPath();ctx.arc(0,0,rx,0,7);ctx.fill();ctx.restore();
    ctx.fillStyle=`rgba(${c},${a0*.7})`;ctx.beginPath();ctx.arc(px+Math.cos(b.a)*rx*1.5,py+Math.sin(b.a)*ry*1.5,rx*.2,0,7);ctx.fill()}
  ctx.restore()}
/* v71.11/v71.12: Laufbahn-Abzeichen auf der Schulter. Gemalt statt Knopf: aufgenähter Stoffflicken
   (Rang 0), dann Brosche aus Bronze, Silber, Gold (Rang 1, 2, ab 3), Symbol eingeprägt. */
const BADGE_GLYPH={schildtraeger:'shield',haudegen:'axe',schuetze:'arrows',feldscher:'cross'};
const BADGE_METAL=[null,['#d29a58','#8a5626','#3e2410'],['#eef1f4','#a4abb2','#4a5058'],['#ffe08a','#c8962e','#5a3c0c']];
function shoulderBadge(o,right){if(!o||o.side!=='p'||!o.job||o.job==='rekrut'||typeof glyphSVG!=='function')return'';
  const J=JOBS[o.job];if(!J)return'';const gk=BADGE_GLYPH[o.job]||J.glyph;if(!gk)return'';
  const lvl=Math.min(3,o.rank||0),M=BADGE_METAL[lvl],jc=JOBCOL[o.job]||'#6a5a40';
  const ink=M?['','#241204','#22262c','#3a2002'][lvl]:shade(jc,.75);
  const gl=gk==='cross'?`<path d="M12 47.2 V56.8 M7.2 52 H16.8" stroke="${M?'#8a1e12':'#e8d8c0'}" stroke-width="2.8" stroke-linecap="round"/>`:glyphSVG(gk,ink);
  const id='bd'+(++FIGN);let base;
  if(!M){// Stoffflicken: Schildform in Laufbahnfarbe mit Ziernaht
    base=f3P('M5.4 45.6 H18.6 V52 Q18.6 57.4 12 60 Q5.4 57.4 5.4 52Z',shade(jc,.08),.9)+`<path d="M7 47.2 H17 V52 Q17 56.2 12 58.2 Q7 56.2 7 52Z" fill="none" stroke="${shade(jc,.55)}" stroke-width=".7" stroke-dasharray="1.1 .9"/>`;
  }else{
    base=`<defs><radialGradient id="${id}" cx=".36" cy=".3" r=".8"><stop offset="0" stop-color="${M[0]}"/><stop offset=".65" stop-color="${M[1]}"/><stop offset="1" stop-color="${M[2]}"/></radialGradient></defs>`+
      `<circle cx="12" cy="52.4" r="8" fill="${INK}" opacity=".55"/><circle cx="12" cy="52" r="7.6" fill="url(#${id})" stroke="${INK}" stroke-width=".9"/>`+
      `<circle cx="12" cy="52" r="6.1" fill="none" stroke="${M[2]}" stroke-width=".5" opacity=".7"/>`+(lvl>=3?`<g fill="${M[0]}"><circle cx="12" cy="44.9" r=".9"/><circle cx="12" cy="59.1" r=".9"/><circle cx="4.9" cy="52" r=".9"/><circle cx="19.1" cy="52" r=".9"/></g>`:'');
  }
  const hi=M?`<g transform="translate(12 52) scale(.88) translate(-12.5 -52.5)" opacity=".6">${gk==='cross'?'':glyphSVG(gk,M[0])}</g>`:'';
  return `<g transform="translate(${right?'41.2 23.4':'22.9 21.6'}) scale(${right?.46:.52}) translate(-12 -52)">${base}${hi}<g transform="translate(12 52) scale(.88) translate(-12 -52)">${gl}</g></g>`}
/* v71.12: Siegesmoment (Idee X). Ergänzt Zeitlupe und "Sieg!" aus js/62 um aufsteigende
   Glutfunken über den Siegern und kurz glimmenden Boden unter ihren Füßen. */
const VICT={B:null,t0:0,ms:2400,p:[]};
if(typeof kwSieg==='function'){const kwSieg__70_vor=kwSieg;
  kwSieg=function(t,sub){const fresh=B&&KW.siegB!==B;const r=kwSieg__70_vor.apply(this,arguments);
    try{if(fresh&&!FXLOW&&B&&KW.siegB===B){VICT.B=B;VICT.held=null;VICT.t0=performance.now();VICT.p=[];
      for(const u of B.units.filter(x=>!x.dead&&team(x)==='p'))for(let i=0;i<13;i++)VICT.p.push({u,dx:(Math.random()-.5)*1.1,d:Math.random()*.55,v:.7+Math.random()*.8,w:Math.random()*6.28,s:.7+Math.random()*1.1})}}catch(e){errLog('grafik',String(e),'kwSieg')}
    return r}}
const draw__70_vor=draw;
draw=function(now){draw__70_vor(now);
  try{if(!VICT.B||VICT.B!==B||$('view-battle').hidden)return;const T=(now-VICT.t0)/VICT.ms;if(T>1||T<0){if(T>1)VICT.B=null;return}
    const ctx=cv.getContext('2d');ctx.save();ctx.globalCompositeOperation='lighter';
    const seen=new Set();
    for(const p of VICT.p){const u=p.u;const[x,y]=center(u.c,u.r),gy=y+HS*.42;
      if(!seen.has(u)){seen.add(u);const a=.42*Math.sin(Math.min(1,T*2.2)*Math.PI/2)*(1-T);
        const g=ctx.createRadialGradient(x,gy,0,x,gy,HS*.8);g.addColorStop(0,`rgba(255,140,50,${a})`);g.addColorStop(1,'rgba(255,90,20,0)');
        ctx.fillStyle=g;ctx.save();ctx.translate(x,gy);ctx.scale(1,.42);ctx.translate(-x,-gy);ctx.beginPath();ctx.arc(x,gy,HS*.8,0,7);ctx.fill();ctx.restore()}
      const k=(T-p.d)/(1-p.d);if(k<=0||k>=1)continue;
      const px=x+p.dx*HS+Math.sin(p.w+k*5)*HS*.12,py=gy-k*p.v*HS*2.6,r=Math.max(1,HS*.065*p.s*(1-k*.6));
      ctx.globalAlpha=Math.min(1,k*5)*(1-k);ctx.fillStyle=k<.5?'#ffd27a':'#ff7a2a';ctx.beginPath();ctx.arc(px,py,r,0,7);ctx.fill();
      ctx.globalAlpha*=.35;ctx.beginPath();ctx.arc(px,py,r*2.6,0,7);ctx.fill()}
    ctx.restore()}catch(e){errLog('grafik',String(e),'sieg')}};
/* Das Ergebnis-Fenster wartet beim Sieg kurz, damit Zeitlupe, "Sieg!" und Funken zu sehen sind
   (vorher lag das Fenster sofort über dem Feld). Nur einmal je Kampf, nur wenn der Siegesmoment läuft. */
const showOverlay__70_vor=showOverlay;
showOverlay=function(html,wide){try{if(VICT.B&&B===VICT.B&&B.over&&!VICT.held&&/^\s*<h2>Sieg<\/h2>/.test(html)){
    VICT.held=B;const a=arguments,self=this,b=B;let done=false;
    const go=()=>{if(done)return;done=true;document.removeEventListener('pointerdown',go,true);if(B===b||!B)showOverlay__70_vor.apply(self,a)};
    VICT.t0=Math.max(VICT.t0,performance.now()-300);setTimeout(go,1900);setTimeout(()=>document.addEventListener('pointerdown',go,true),250);return}}catch(e){errLog('grafik',String(e),'showOverlay')}
  return showOverlay__70_vor.apply(this,arguments)};
/* "Sieg!" ins obere Drittel, damit die Funken über den Siegern frei bleiben */
if(typeof kwRuf==='function'){const kwRuf__70_vor=kwRuf;kwRuf=function(text,sub,art,ms,fy){if(art==='sieg')fy=.2;return kwRuf__70_vor.call(this,text,sub,art,ms,fy)}}
/* v71.13: Röntgen-Umriss (Idee AE). Steht eine Figur vor der aktiven, scheint deren Umriss
   in Glut-Orange durch, und ihre Balken liegen obenauf. */
const XRAYC=new WeakMap();
function xrayImg(img,col){col=col||'#ffb050';let m=XRAYC.get(img);if(!m){m={};XRAYC.set(img,m)}let c=m[col];if(c)return c;const W=img.width,H=img.height,d=Math.max(3,Math.round(W/48));
  c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');
  for(const[dx,dy]of[[-d,0],[d,0],[0,-d],[0,d],[-d*.7,-d*.7],[d*.7,-d*.7],[-d*.7,d*.7],[d*.7,d*.7]])g.drawImage(img,dx,dy);
  g.globalCompositeOperation='source-in';g.fillStyle=col;g.fillRect(0,0,W,H);
  g.globalCompositeOperation='destination-out';g.drawImage(img,0,0);m[col]=c;return c}
function drawXray(ctx,u,live){const X=B&&B.xray;if(!X||!u||u.dead||B.over)return;
  const i=live.findIndex(l=>l[0]===u);if(i<0)return;const[,[ux,uy]]=live[i];
  const hid=live.slice(i+1).some(([v,[x,y]])=>v!==u&&Math.abs(x-ux)<HS*1.6&&y-uy>0&&y-uy<HS*1.8);if(!hid)return;
  const boss=u.foe&&FOES[u.foe]&&FOES[u.foe].boss,t=xrayImg(X.img,team(u)==='p'?'#ffb050':boss?'#ffd060':'#ff4a26'),pulse=.5+.5*Math.sin(performance.now()/320);
  ctx.save();ctx.translate(X.x,X.y);if(X.flip)ctx.scale(-1,1);ctx.globalAlpha=.7+.3*pulse;ctx.drawImage(t,-X.fw/2,-X.fw*.955,X.fw,X.fw);ctx.restore();
  // Balken der aktiven Figur obenauf
  const bw=HS*.84,bx=X.x-bw/2,by=X.gy+HS*.3;ctx.save();ctx.fillStyle='rgba(8,10,12,.85)';ctx.fillRect(bx-1.2,by-1.2,bw+2.4,8);
  if(u.armorMax){ctx.fillStyle='#8fb6cc';ctx.fillRect(bx,by,bw*u.armor/u.armorMax,2.4)}
  ctx.fillStyle='#d24a2f';ctx.fillRect(bx,by+3.2,bw*clamp(u.hp/u.hpMax,0,1),2.6);ctx.strokeStyle='#e8b85a';ctx.lineWidth=1;ctx.strokeRect(bx-1.2,by-1.2,bw+2.4,8);ctx.restore()}
/* v71.14: Sieger-Pose (AI): Sieger heben sich kurz und wachsen leicht. */
function victPose(v,now){if(!VICT.B||VICT.B!==B||team(v)!=='p')return 0;const t=(now-VICT.t0)/VICT.ms;if(t<0||t>1)return 0;
  return Math.sin(Math.min(1,t*3)*Math.PI/2)*(t>.8?(1-t)/.2:1)}
/* v71.14: Waffe neben dem Gefallenen (AB). Die eigene Waffe als kleines Bild, liegend. */
const DROPIMG={};
function droppedImg(k){if(DROPIMG[k])return DROPIMG[k];let svg='';try{svg=f3Weapon(k)||''}catch(e){svg=''}
  svg=svg.replace(/<path[^>]*url\(#F3FORM\)[^>]*\/>/g,'');if(!svg)return DROPIMG[k]=null;
  const im=new Image();im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(`<svg width="256" height="256" viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">${svg}</svg>`);return DROPIMG[k]=im}
function drawDropped(ctx,d,x,y,fw){try{if(!d||d.fled)return;const w=lookW(d.weapon||'');if(!w||w==='biss'||/schild/.test(w))return;
  const im=droppedImg(w);if(!im||!im.complete||!im.naturalWidth)return;
  const h=((d.c*13+d.r*7)%5)/5,sd=d.side==='e'?1:-1,[hx,hy]=F3H;
  ctx.save();ctx.translate(x-sd*fw*(.18+h*.12),y+HS*(.12+h*.08));ctx.rotate(sd*(Math.PI/2+.25+h*.5));
  ctx.globalAlpha=.92;ctx.filter&&(ctx.filter='brightness(.75) saturate(.7)');
  const s=fw/64;ctx.drawImage(im,-(hx+2)*s,-(hy-8)*s,fw,fw);ctx.restore()}catch(e){}}
/* v71.14: Niederlage (AK): Asche fällt, das Feld wird fahl, das Fenster wartet kurz. */
const ASH={B:null,t0:0,ms:2600,p:[]};
const finishBattle__70_vor=finishBattle;
finishBattle=function(outcome){const b=B;try{if(outcome==='loss'&&b&&!b.over&&!FXLOW&&(typeof kwZeigen!=='function'||kwZeigen())){ASH.B=b;ASH.held=null;ASH.t0=performance.now();
    ASH.p=Array.from({length:150},()=>({x:Math.random(),y:-Math.random()*.6,v:.25+Math.random()*.35,w:Math.random()*6.28,s:.6+Math.random()*1.2}));ashTitle()}}catch(e){}
  return finishBattle__70_vor.apply(this,arguments)};
const showOverlay__70b_vor=showOverlay;
showOverlay=function(html,wide){try{if(ASH.B&&B===ASH.B&&B.over&&!ASH.held&&/^\s*<h2>Niederlage<\/h2>/.test(html)){
    ASH.held=B;const a=arguments,self=this,b=B;let done=false;
    const go=()=>{if(done)return;done=true;document.removeEventListener('pointerdown',go,true);if(B===b||!B)showOverlay__70b_vor.apply(self,a)};
    setTimeout(go,1700);setTimeout(()=>document.addEventListener('pointerdown',go,true),250);return}}catch(e){errLog('grafik',String(e),'showOverlay')}
  return showOverlay__70b_vor.apply(this,arguments)};
const draw__70b_vor=draw;
draw=function(now){draw__70b_vor(now);
  try{if(!ASH.B||ASH.B!==B||$('view-battle').hidden)return;const T=(now-ASH.t0)/ASH.ms;if(T>1||T<0){if(T>1)ASH.B=null;return}
    const ctx=cv.getContext('2d'),W=cv.clientWidth,H=cv.clientHeight;ctx.save();
    const a=Math.sin(Math.min(1,T*2)*Math.PI/2);ctx.globalCompositeOperation='saturation';ctx.fillStyle=`rgba(128,128,128,${.6*a})`;ctx.fillRect(0,0,W,H);ctx.globalCompositeOperation='source-over';ctx.fillStyle=`rgba(30,32,38,${.3*a})`;ctx.fillRect(0,0,W,H);
    for(const p of ASH.p){const y=(p.y+T*p.v*1.6)*H;if(y<0||y>H)continue;const x=(p.x+Math.sin(p.w+T*4)*.02)*W,r=Math.max(1,HS*.04*p.s);
      ctx.globalAlpha=Math.min(1,T*4)*(1-T*.6);ctx.fillStyle=p.s>1.4?'#9a9690':'#c8c4bc';ctx.beginPath();ctx.ellipse(x,y,r*1.4,r*.8,p.w+T*3,0,7);ctx.fill()}
    ctx.restore()}catch(e){errLog('grafik',String(e),'asche')}};
/* v71.15/16: Kamera rückt im Siegesmoment heran (AM). Als CSS-Transform auf dem Canvas-Element
   (GPU, fast kostenlos); das Elternelement schneidet ab (overflow hidden). Vorher kopierte v71.15 das
   ganze Bild in jedem Frame auf sich selbst, das ruckelte am Handy. */
const VZOOM={max:1.22,on:false,tf:'',to:'',cp:'',tr:'',timer:0};
function vzoomStart(){try{if(RM||VZOOM.on||!cv||!B)return;const win=B.units.filter(x=>!x.dead&&team(x)==='p');if(!win.length)return;
  let cx=0,cy=0;for(const u of win){const[x,y]=center(u.c,u.r);cx+=x;cy+=y}cx/=win.length;cy=cy/win.length-HS*.4;
  const W=cv.clientWidth,H=cv.clientHeight,z=VZOOM.max,sw=W/z,sh=H/z,sx=clamp(cx-sw/2,0,W-sw),sy=clamp(cy-sh/2,0,H-sh);
  const st=cv.style,par=cv.parentElement;VZOOM.on=true;VZOOM.tf=st.transform;VZOOM.to=st.transformOrigin;VZOOM.tr=st.transition;VZOOM.ov=par?par.style.overflow:'';VZOOM.par=par;if(par)par.style.overflow='hidden';st.willChange='transform';
  const base=VZOOM.tf&&VZOOM.tf!=='none'?VZOOM.tf+' ':'';
  // Ursprung oben links, damit sich die Verschiebung mit dem Handy-Zoom aus js/42 verträgt
  st.transformOrigin='0 0';
  const ident=base+'translate(0px,0px) scale(1)';st.transition='none';st.transform=ident;void cv.offsetWidth;
  st.transition='transform .6s cubic-bezier(.2,.7,.3,1)';
  st.transform=base+`translate(${-sx*z}px,${-sy*z}px) scale(${z})`;
  VZOOM.timer=setTimeout(()=>{st.transform=ident;VZOOM.timer=setTimeout(vzoomEnd,620)},Math.max(800,VICT.ms*.75))}catch(e){errLog('grafik',String(e),'siegzoom')}}
function vzoomEnd(){if(!VZOOM.on)return;clearTimeout(VZOOM.timer);const st=cv.style;st.transition=VZOOM.tr;st.transform=VZOOM.tf;st.transformOrigin=VZOOM.to;st.willChange='';if(VZOOM.par)VZOOM.par.style.overflow=VZOOM.ov;VZOOM.on=false}
if(typeof kwSieg==='function'){const kwSieg__70z_vor=kwSieg;kwSieg=function(){const r=kwSieg__70z_vor.apply(this,arguments);try{if(VICT.B===B&&!FXLOW)vzoomStart()}catch(e){}return r}}
if(typeof startBattle==='function'){const sb__70z=startBattle;startBattle=function(){vzoomEnd();return sb__70z.apply(this,arguments)}}
/* v71.15: Schriftzug "Niederlage" in aschgrauer Fraktur, langsam eingeblendet (Prüfrunde 9, Befund 1). */
(function(){const st=document.createElement('style');st.textContent=`.ash-ruf{position:fixed;z-index:60;pointer-events:none;transform:translate(-50%,-50%);text-align:center;white-space:nowrap;opacity:0;animation:ashIn 2.4s ease-out forwards}
.ash-ruf .t{font-family:var(--font-display);font-weight:700;font-size:clamp(2.8rem,12vw,5.6rem);line-height:1;color:#b9b4ac;letter-spacing:.04em;text-shadow:0 0 18px rgba(0,0,0,.9),0 3px 0 #000}
.ash-ruf .s{font-family:var(--font-body);font-size:clamp(.8rem,3.2vw,1rem);color:#8f8a84;letter-spacing:.16em;text-transform:uppercase;margin-top:.3rem;text-shadow:0 1px 3px #000}
@keyframes ashIn{0%{opacity:0;transform:translate(-50%,-40%);filter:blur(4px)}35%{opacity:1;filter:blur(0)}80%{opacity:1}100%{opacity:0;transform:translate(-50%,-52%)}}
@media (prefers-reduced-motion:reduce){.ash-ruf{animation:ashFade 2.4s forwards}@keyframes ashFade{0%,100%{opacity:0}20%,80%{opacity:1}}}`;document.head.appendChild(st)})();
function ashTitle(){try{const el=document.createElement('div');el.className='ash-ruf';const[x,y]=typeof kwOrt==='function'?kwOrt(.3):[innerWidth/2,innerHeight*.3];
  el.style.left=x+'px';el.style.top=y+'px';el.innerHTML='<div class="t">Niederlage</div><div class="s">Das Feld ist verloren</div>';document.body.appendChild(el);setTimeout(()=>el.remove(),2500)}catch(e){}}
/* v71.16: Roter Schimmer am Bildrand, solange ein Feind am Zug ist (AN). Blendet weich ein und aus. */
const ENEMYEDGE={a:0,last:0};
const draw__70d_vor=draw;
draw=function(now){draw__70d_vor(now);
  try{if(!B||$('view-battle').hidden)return;const u=!B.over&&!B.setup&&active();const want=u&&!u.dead&&team(u)!=='p'?1:0;
    const dt=Math.min(100,now-(ENEMYEDGE.last||now));ENEMYEDGE.last=now;ENEMYEDGE.a+=(want-ENEMYEDGE.a)*Math.min(1,dt/260);if(ENEMYEDGE.a<.02)return;
    const ctx=cv.getContext('2d'),W=cv.clientWidth,H=cv.clientHeight,a=ENEMYEDGE.a*(.22+.06*Math.sin(now/420));
    const g=ctx.createRadialGradient(W/2,H/2,Math.min(W,H)*.42,W/2,H/2,Math.max(W,H)*.72);g.addColorStop(0,'rgba(150,20,10,0)');g.addColorStop(1,`rgba(150,20,10,${a})`);
    ctx.save();ctx.fillStyle=g;ctx.fillRect(0,0,W,H);ctx.restore()}catch(e){errLog('grafik',String(e),'feindrand')}};
/* v71.17: Scharfe Figuren in Safari (iPhone). Safari rastert ein SVG-Bild ohne feste Größe in
   seiner Eigengröße (64 x 64 aus der viewBox) und zieht es beim drawImage hoch: auf dem
   Retina-Display wirken die Figuren dann pixelig und verschwommen. Chrome rastert in Zielgröße,
   darum fiel es im Test nicht auf. Lösung: dem SVG eine feste Rastergröße mitgeben. */
const FIGRES=512,FIGCACHE2={};
figImg=function(o,bare){const k=[o.side,o.race,o.job,o.weapon,o.armor,bare?1:0,o.bandage?1:0,o.patch?1:0,o.sling?1:0,o.look==null?'':o.look,o.wq||0,o.aq||0,o.worn||0,o.rank||0,o.foe||'',o.cv||0].join('|');
  let im=FIGCACHE2[k];if(!im){const svg=String(figureSVG(o,bare)).replace(/^<svg(?![^>]*\swidth=)/,`<svg width="${FIGRES}" height="${FIGRES}"`);
    im=new Image(FIGRES,FIGRES);im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);FIGCACHE2[k]=im}return im};
/* Dasselbe für das Kompanie-Wappen auf der Karte (Canvas). */
const CRIMG2={};
if(typeof crestImg==='function')crestImg=function(){const c=S.crest||CREST0,k=crestHash()+'';let im=CRIMG2[k];
  if(!im){const svg=String(crestSVG(c)).replace(/^<svg(?![^>]*\swidth=)/,'<svg width="200" height="240"');im=new Image(200,240);im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);CRIMG2[k]=im}return im};
/* v71.17: Schärfe beim Hineinzoomen am Handy. js/42 vergrößert das Feld per CSS (scale bis 1,6),
   gezeichnet wurde aber nur in Grundgröße x DPR: das Bild wurde hochgezogen und weich.
   Jetzt rendert das Feld in DPR x Zoom (gedeckelt auf Faktor 4 und 12 Mio. Pixel für iOS). */
function battleDPR(w,h){const d=window.devicePixelRatio||1;let z=1;try{if(typeof phoneB==='function'&&phoneB()&&typeof PH==='object'&&PH.z>1)z=PH.z}catch(e){}
  let s=Math.min(4,d*z);w=w||parseFloat(cv&&cv.style.width)||0;h=h||parseFloat(cv&&cv.style.height)||0;
  if(w&&h&&w*h*s*s>12e6)s=Math.max(d>1?Math.min(d,2):1,Math.sqrt(12e6/(w*h)));return s}
if(typeof phApplyZoom==='function'){const phApplyZoom__70=phApplyZoom;let tmr=0;
  phApplyZoom=function(){const r=phApplyZoom__70.apply(this,arguments);try{clearTimeout(tmr);tmr=setTimeout(()=>{try{if(B&&typeof resize==='function')resize()}catch(e){}},220)}catch(e){}return r}}
/* Nebel am Handy: Canvas-Schwaden und Pixi-Rauch lagen doppelt über den Figuren (milchiger Schleier). */
if(typeof wxParts==='function'){const wxParts__70=wxParts;wxParts=function(ctx,now,W,H,wx,str){if(wx==='nebel'&&typeof phoneB==='function'&&phoneB())str*=.55;return wxParts__70.call(this,ctx,now,W,H,wx,str)}}
if(typeof pxScene==='function'){const pxScene__70=pxScene;pxScene=function(){const r=pxScene__70.apply(this,arguments);try{if(typeof phoneB==='function'&&phoneB()&&PX&&PX.fog)for(const s of PX.fog)s.alpha*=.5}catch(e){}return r}}
/* v71.18: Bewegungsfelder und Sichtlinien deutlich (Meik: am iPhone schlecht zu sehen).
   Bewegung: kräftigere Füllung, dunkle Innenkante + helle Kante je Feld, dazu eine durchgehende
   Umrandung des ganzen erreichbaren Bereichs. Fernkampf: Umriss der Schussweite, zu jedem Feind in
   Reichweite eine Linie mit Status (frei, Deckung, keine Sicht) und Trefferchance am Ziel. */
const NB70=(c,r)=>{const o=r&1;return[[c+1,r],[c+o,r+1],[c-1+o,r+1],[c-1,r],[c-1+o,r-1],[c+o,r-1]]};
function hexEdge70(x,y,s,i){const a=Math.PI/180*(60*i-30),b=Math.PI/180*(60*i+30);return[x+s*Math.cos(a),y+s*Math.sin(a),x+s*Math.cos(b),y+s*Math.sin(b)]}
/** Zeichnet die Außenkante einer Feldmenge (Set von key(c,r)). */
function drawContour70(ctx,set,col,dash,now,fein){const segs=[];for(const k of set){const[c,r]=unkey(k),[x,y]=center(c,r),n=NB70(c,r);
    for(let i=0;i<6;i++){if(!set.has(key(n[i][0],n[i][1])))segs.push(hexEdge70(x,y,HS-1.5,i))}}
  if(!segs.length)return;ctx.save();ctx.lineCap='round';
  if(!fein){ctx.strokeStyle='rgba(12,9,6,.6)';ctx.lineWidth=4.5;ctx.beginPath();for(const q of segs){ctx.moveTo(q[0],q[1]);ctx.lineTo(q[2],q[3])}ctx.stroke()}
  ctx.strokeStyle=col;ctx.lineWidth=fein?1.4:2.2;if(dash){ctx.setLineDash(dash);ctx.lineDashOffset=-now/70}ctx.beginPath();for(const q of segs){ctx.moveTo(q[0],q[1]);ctx.lineTo(q[2],q[3])}ctx.stroke();ctx.restore()}
function drawReach70(ctx,u,now){try{const sn=B.wx==='schnee';
    /* v86: zurückgenommen (Meik: Randlinie viel zu viel). Keine Außenkontur, keine dunkle Innenkante mehr,
       nur ruhige Füllung mit feiner heller Kante je Feld. */
    for(const[k,v]of B.reach){if(!v.prev)continue;const[c,r]=unkey(k),[x,y]=center(c,r),z=inZOC(u,c,r);
      hexPath(ctx,x,y,HS-3);ctx.fillStyle=z?(sn?'rgba(200,60,40,.28)':'rgba(205,70,45,.18)'):(sn?'rgba(226,128,40,.28)':'rgba(245,205,115,.17)');ctx.fill();
      ctx.strokeStyle=z?'rgba(235,95,65,.5)':(sn?'rgba(240,140,50,.6)':'rgba(255,222,140,.4)');ctx.lineWidth=1;ctx.stroke()}
    return true}catch(e){errLog('grafik',String(e),'reach');return false}}
// Ziele: Bodenring unter den Figuren, Linie + Etikett obenauf (drawTargetsTop70 nach den Figuren)
let TG70=null;
function drawTargets70(ctx,u,ab,now){try{TG70=null;const w=WEAPONS[u.weapon];if(ab&&ab.target!=='enemy')return true;
    const ranged=!!(w&&w.ranged)&&!(ab&&ab.melee);const enoughAP=u.ap>=apCost(u,ab);
    /* v86: Sichtlinien nur, wenn der Fernkampf gewählt ist (Meik 19.12.): Fern-Fähigkeit aktiv oder Angriff-Knopf
       angetippt (B.fern70). Sonst nur ein ruhiger Ring um treffbare Feinde und die Linie zum angetippten Ziel. */
    const zielen=ranged&&(!!ab||B.fern70===u),pv=B.preview&&B.preview.type==='attack'?B.preview.t:null;
    if(ranged&&!zielen){const pulse=.5+.5*Math.sin(now/240),list=[];
      for(const f of foesOf(u)){const ok=enoughAP&&canHit(u,u.c,u.r,f,ab);
        if(ok){const[x,y]=center(f.c,f.r);ctx.save();hexPath(ctx,x,y,HS-3);ctx.strokeStyle=`rgba(220,80,50,${.6+.3*pulse})`;ctx.lineWidth=2;ctx.setLineDash([5,4]);ctx.lineDashOffset=-now/60;ctx.stroke();ctx.restore()}
        if(f===pv){let st=ok?'frei':'';const s=typeof sicht52==='function'?sicht52(u,u.c,u.r,f):{};
          if(ok&&(s.halb||s.leute||s.holz||(typeof paveseAm52==='function'&&paveseAm52(f))))st='deckung';else if(!ok&&s.block&&enoughAP)st='block';
          if(st){const col=st==='frei'?'255,96,60':st==='deckung'?'245,176,80':'170,165,160';let pc='';if(st!=='block')try{pc=Math.round(hitChance(u,f,ab).chance)+'%'}catch(e){}list.push({f,st,col,pc})}}}
      TG70={u,ranged,list};return true}
    if(ranged&&!(ab&&ab.nohit)&&enoughAP){const R=wRange(u),hu=hgt(u.c,u.r),set=new Set();
      for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++){const d=hdist(u.c,u.r,c,r);if(d>=1&&d<=R+Math.max(0,hu-hgt(c,r))&&tileAt(c,r))set.add(key(c,r))}
      drawContour70(ctx,set,'rgba(255,196,120,.35)',[HS*.14,HS*.24],now,1)}
    const pulse=.5+.5*Math.sin(now/240),list=[];
    for(const f of foesOf(u)){const[x,y]=center(f.c,f.r);
      const ok=enoughAP&&(ab&&ab.nohit?hdist(u.c,u.r,f.c,f.r)<=ab.range:canHit(u,u.c,u.r,f,ab));
      let st=ok?'frei':'';
      if(ranged&&typeof sicht52==='function'){const s=sicht52(u,u.c,u.r,f);const inR=hdist(u.c,u.r,f.c,f.r)<=wRange(u)+hRangeBonus(u,u.c,u.r,f);
        if(ok&&(s.halb||s.leute||s.holz||(typeof paveseAm52==='function'&&paveseAm52(f))))st='deckung';else if(!ok&&inR&&s.block&&enoughAP)st='block'}
      if(!st)continue;
      const col=st==='frei'?'255,96,60':st==='deckung'?'245,176,80':'170,165,160';
      ctx.save();hexPath(ctx,x,y,HS-2.5);if(st!=='block'){ctx.fillStyle=`rgba(${col},${.16+.1*pulse})`;ctx.fill()}
      ctx.strokeStyle='rgba(10,8,6,.65)';ctx.lineWidth=5;ctx.stroke();
      ctx.strokeStyle=`rgba(${col},${st==='block'?.7:.8+.2*pulse})`;ctx.lineWidth=2.8;if(st==='block')ctx.setLineDash([4,4]);ctx.stroke();ctx.restore();
      let pc='';if(st!=='block')try{if(!(ab&&ab.nohit))pc=Math.round(hitChance(u,f,ab).chance)+'%'}catch(e){}
      list.push({f,st,col,pc})}
    TG70={u,ranged,list};return true}catch(e){errLog('grafik',String(e),'ziele');return false}}
function drawTargetsTop70(ctx,live,now){try{const T=TG70;if(!T||!B||B.over||B.busy||B.proj)return;const u=T.u;if(active&&active()!==u)return;
    const pos=v=>{const e=live&&live.find(z=>z[0]===v);return e?e[1]:center(v.c,v.r)};
    const[x1,y1]=pos(u);const ya=y1-HS*.75;
    for(const t of T.list){const[x,y]=pos(t.f);const yb=y-HS*.7;
      if(T.ranged){ctx.save();ctx.lineCap='round';
        ctx.strokeStyle='rgba(10,8,6,.6)';ctx.lineWidth=5.5;if(t.st==='block')ctx.setLineDash([3,7]);ctx.beginPath();ctx.moveTo(x1,ya);ctx.lineTo(x,yb);ctx.stroke();
        ctx.strokeStyle=`rgba(${t.col},${t.st==='block'?.75:.95})`;ctx.lineWidth=t.st==='frei'?2.8:2.4;
        if(t.st==='deckung')ctx.setLineDash([HS*.22,HS*.12]);else if(t.st==='block')ctx.setLineDash([3,7]);
        ctx.lineDashOffset=-now/50;ctx.beginPath();ctx.moveTo(x1,ya);ctx.lineTo(x,yb);ctx.stroke();ctx.restore()}
      // Etikett über dem Kopf (beim angetippten Ziel zeigt js/25 die Chance schon)
      if(t.st!=='block'&&B.preview&&B.preview.type==='attack'&&B.preview.t===t.f)continue;
      ctx.save();const tx=x,ty=y-HS*2.05;
      if(t.st==='block'){const d=HS*.22;ctx.fillStyle='rgba(12,10,8,.9)';ctx.beginPath();ctx.arc(tx,ty,HS*.34,0,7);ctx.fill();ctx.strokeStyle='rgba(170,165,160,.9)';ctx.lineWidth=1.4;ctx.stroke();
        ctx.strokeStyle='rgba(235,80,55,1)';ctx.lineWidth=3.2;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(tx-d,ty-d);ctx.lineTo(tx+d,ty+d);ctx.moveTo(tx+d,ty-d);ctx.lineTo(tx-d,ty+d);ctx.stroke()}
      else if(t.pc){const fs=Math.round(HS*.42);ctx.font=`800 ${fs}px 'Alegreya Sans', sans-serif`;ctx.textAlign='center';ctx.textBaseline='middle';
        const icon=t.st==='deckung'?HS*.42:0,tw=ctx.measureText(t.pc).width+icon+12,th=HS*.54;
        ctx.fillStyle='rgba(12,10,8,.9)';ctx.beginPath();ctx.roundRect?ctx.roundRect(tx-tw/2,ty-th/2,tw,th,4):ctx.rect(tx-tw/2,ty-th/2,tw,th);ctx.fill();
        ctx.strokeStyle=`rgba(${t.col},.95)`;ctx.lineWidth=1.6;ctx.stroke();
        ctx.fillStyle=t.st==='frei'?'#ffe2c4':'#fbe9c8';ctx.fillText(t.pc,tx+icon/2,ty+1);
        if(icon){const sx=tx-tw/2+HS*.27,sy=ty-HS*.04,sz=HS*.15;ctx.fillStyle='rgba(245,176,80,1)';ctx.beginPath();ctx.moveTo(sx-sz,sy-sz);ctx.lineTo(sx+sz,sy-sz);ctx.lineTo(sx+sz,sy+sz*.2);ctx.quadraticCurveTo(sx+sz,sy+sz*1.1,sx,sy+sz*1.4);ctx.quadraticCurveTo(sx-sz,sy+sz*1.1,sx-sz,sy+sz*.2);ctx.closePath();ctx.fill()}}
      ctx.restore()}
  }catch(e){errLog('grafik',String(e),'ziele-oben')}}
