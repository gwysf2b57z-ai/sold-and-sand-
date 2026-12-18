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
function paintDefs(p){return `<radialGradient id="${p}FORM" cx=".28" cy=".2" r="1" fx=".25" fy=".15">`+
  `<stop offset="0" stop-color="#fff1d8" stop-opacity=".34"/><stop offset=".38" stop-color="#fff1d8" stop-opacity="0"/>`+
  `<stop offset=".62" stop-color="#120c08" stop-opacity="0"/><stop offset="1" stop-color="#120c08" stop-opacity=".55"/></radialGradient>`+
  `<filter id="${p}PAINT" x="-6%" y="-6%" width="112%" height="112%" color-interpolation-filters="sRGB">`+
  `<feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="7" result="n"/>`+
  `<feDisplacementMap in="SourceGraphic" in2="n" scale=".28" xChannelSelector="R" yChannelSelector="G" result="d"/>`+
  `<feGaussianBlur in="SourceAlpha" stdDeviation="1.3" result="b"/>`+
  `<feDiffuseLighting in="b" surfaceScale="2.6" diffuseConstant="1.18" lighting-color="#fff4e6" result="dif"><feDistantLight azimuth="225" elevation="48"/></feDiffuseLighting>`+
  `<feBlend in="d" in2="dif" mode="multiply" result="lit0"/><feComposite in="lit0" in2="d" operator="in" result="lit"/>`+
  `<feSpecularLighting in="b" surfaceScale="2.6" specularConstant=".7" specularExponent="18" lighting-color="#ffc98a" result="sp"><feDistantLight azimuth="225" elevation="38"/></feSpecularLighting>`+
  `<feComposite in="sp" in2="d" operator="in" result="spc"/>`+
  `<feOffset in="SourceAlpha" dx="-.9" dy=".3" result="off"/><feComposite in="SourceAlpha" in2="off" operator="out" result="edge"/>`+
  `<feGaussianBlur in="edge" stdDeviation=".35" result="edgeb"/><feFlood flood-color="#9fc4ff" flood-opacity=".55"/><feComposite in2="edgeb" operator="in" result="rim"/>`+
  `<feTurbulence type="fractalNoise" baseFrequency="2.4" numOctaves="1" seed="3" result="g0"/>`+
  `<feColorMatrix in="g0" type="matrix" values="0 0 0 0 .5  0 0 0 0 .45  0 0 0 0 .4  .33 .33 .33 0 -.42" result="g1"/><feComposite in="g1" in2="d" operator="in" result="grain"/>`+
  `<feMerge><feMergeNode in="lit"/><feMergeNode in="grain"/></feMerge><feComposite in2="d" operator="in" result="m1"/>`+
  `<feComposite in="spc" in2="m1" operator="arithmetic" k2=".55" k3="1" result="m2"/>`+
  `<feComposite in="rim" in2="m2" operator="arithmetic" k2="1" k3="1" result="m3"/><feComposite in="m3" in2="d" operator="in"/>`+
  `</filter>`}
/** Fertiges Figuren-SVG bemalen: Defs einfügen, Inhalt in den Mal-Filter legen, Schraffur dämpfen. */
function paintSVG(svg){if(!PAINT.on||typeof svg!=='string')return svg;
  const p='pz'+(paintSVG.n=(paintSVG.n||0)+1);
  const i=svg.indexOf('>')+1,j=svg.lastIndexOf('</svg>');if(i<=0||j<0)return svg;
  let body=svg.slice(i,j).replace(/F3FORM/g,p+'FORM');
  body=body.replace(/(<pattern id="[^"]*HATCH"[^>]*>\s*<line[^>]*opacity=")([\d.]+)/g,(m,a)=>a+PAINT.hatch);
  // Hintergrund (Kartenbild) bleibt ungefiltert, nur die Figur wird bemalt
  const bgM=body.match(/^(<defs>[\s\S]*?<\/defs>)(<rect width="64" height="64"[^>]*\/><ellipse[^>]*\/>|<ellipse cx="32" cy="61"[^>]*\/>)?/);
  const head=bgM?bgM[0]:'',rest=body.slice(head.length);
  return svg.slice(0,i)+`<defs>${paintDefs(p)}</defs>`+head+`<g filter="url(#${p}PAINT)">${rest}</g></svg>`}
const figureSVG_flat=figureSVG;
figureSVG=function(o,bare){return paintSVG(figureSVG_flat(o,bare))};
