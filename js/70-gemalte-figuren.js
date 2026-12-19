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
function paintDefs(p,side){const rimC=side==='e'?'#ff4a26':'#ffd08a',rimO=side==='e'?'.6':'.42';return `<radialGradient id="${p}FORM" cx=".28" cy=".2" r="1" fx=".25" fy=".15">`+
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
  const px=Math.max(32,Math.min(640,Math.ceil(size*(window.devicePixelRatio||1)/16)*16));let m=FIGBMP.get(img);if(!m){m=new Map();FIGBMP.set(img,m)}
  const k=px+'|'+(fx||'')+'|'+(grade?1:0);let c=m.get(k);
  if(!c){c=document.createElement('canvas');c.width=c.height=px;const g=c.getContext('2d');
    if(CFILT){const f=(grade?(PAINT.on?FIGGRADE:GRADE):'')+(fx==='flash'?' brightness(2.6) saturate(.3)':fx==='grey'?' grayscale(.6) brightness(.6)':'');if(f.trim())g.filter=f.trim()}
    g.drawImage(img,0,0,px,px);m.set(k,c)}
  return c};

/* v71.7: Schneedecke. Bei Schneewetter wird der Kampfboden weiß-bläulich überpudert, mit helleren Verwehungen.
   Das Wetter steht sonst erst beim ersten Bild fest (battleLight), deshalb hier vorab bestimmt. */
const buildBattleBG__70_vor=buildBattleBG;
buildBattleBG=function(){const r=buildBattleBG__70_vor.apply(this,arguments);
  try{if(B&&B.wx===undefined)B.wx=S.party?wxAt(S.party.c,S.party.r):'klar';
    if(B&&B.wx==='schnee'&&B.bg){const g=B.bg.getContext('2d'),W=B.bg.width,H=B.bg.height;g.save();g.setTransform(1,0,0,1,0,0);
      g.fillStyle='rgba(230,236,244,.5)';g.fillRect(0,0,W,H);
      let sd=(B.seed||7)%2147483647;const rnd=()=>(sd=sd*16807%2147483647)/2147483647;
      for(let i=0;i<40;i++){const x=rnd()*W,y=rnd()*H,rx=W*(.03+rnd()*.06),ry=rx*(.45+rnd()*.25),gr=g.createRadialGradient(x,y,0,x,y,rx);
        gr.addColorStop(0,'rgba(250,252,255,.22)');gr.addColorStop(1,'rgba(250,252,255,0)');g.fillStyle=gr;g.beginPath();g.ellipse(x,y,rx,ry,0,0,7);g.fill()}
      g.fillStyle='rgba(60,80,120,.08)';g.fillRect(0,0,W,H);g.restore()}}catch(e){}
  return r};
