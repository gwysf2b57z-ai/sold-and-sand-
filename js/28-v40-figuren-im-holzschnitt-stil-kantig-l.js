'use strict';
/* Sold und Stahl – v40: Figuren im Holzschnitt-Stil (kantig, lange Proportionen) (Teil 28, Reihenfolge zählt) */
/* ================= v40: Figuren im Holzschnitt-Stil (kantig, lange Proportionen) ================= */
const F3H=[44.2,36.4];
function f3P(d,f,w){return `<path d="${d}" fill="${f}" stroke="${INK}" stroke-width="${w==null?.7:w}" stroke-linejoin="miter"/>`}
function f3L(x1,y1,x2,y2,c,w){return `<path d="M${x1} ${y1} L${x2} ${y2}" stroke="${INK}" stroke-width="${w+1.1}"/><path d="M${x1} ${y1} L${x2} ${y2}" stroke="${c}" stroke-width="${w}"/>`}
const F3WTIP={knueppel:[48,15],beil:[50.5,16],speer:[50.6,1],schild:[49.6,8],gabel:[50.2,1],hammer:[49,14],langschwert:[49.6,8],bogen:[16,9],armbrust:[52,34],dolch:[46.6,25],saebel:[50,10],zweihaender:[50.6,1],streitaxt:[53,8],flegel:[52,13],picke:[54,15],glefe:[50.6,0],langbogen:[16,4],schleuder:[48,49],wurfspeer:[51,3],turmschild:[49.6,8]};
function f3Sword(len,bw,gold){const[hx,hy]=F3H,dx=len*.18,dy=-len;const nx=bw/2;
  return `<path d="M${hx-nx} ${hy-2} L${hx+dx-.2} ${hy+dy} L${hx+dx+.9} ${hy+dy+1.4} L${hx+nx+.2} ${hy-1.7} Z" fill="#dfe4e6" stroke="${INK}" stroke-width=".6"/><path d="M${hx+.1} ${hy-3} L${hx+dx*.92} ${hy+dy*.92}" stroke="#8d969b" stroke-width=".35"/><path d="M${hx-nx+.35} ${hy-3.2} L${hx+dx*.55} ${hy+dy*.55}" stroke="#fff" stroke-width=".4" opacity=".8"/><path d="M${hx+dx*.6} ${hy+dy*.6} L${hx+dx*.8} ${hy+dy*.8}" stroke="#fff6dc" stroke-width=".55" opacity=".9"/>`+
    f3L(hx-3.6,hy-3.3,hx+3.9,hy-1.9,gold||'#b8913e',.9)+f3L(hx,hy,hx-.7,hy+3.4,'#3a2414',1.1)+`<path d="M${hx-1.6} ${hy+3.2} L${hx+.2} ${hy+3.6} L${hx-.3} ${hy+5} L${hx-1.9} ${hy+4.6}Z" fill="${gold||'#b8913e'}" stroke="${INK}" stroke-width=".4"/>`}
function f3Weapon(k){const[hx,hy]=F3H,wood='#6b4a2a',st='#c9cfd2';
  switch(k){
    case 'knueppel':return f3L(hx-.6,hy+3,hx+3.4,hy-16,wood,1.5)+f3P(`M${hx+2.2} ${hy-12} L${hx+5.6} ${hy-13} L${hx+6} ${hy-22} L${hx+3.4} ${hy-23.4} L${hx+1.6} ${hy-21}Z`,'#5a3c22')+`<path d="M${hx+3} ${hy-15} h1 M${hx+4.6} ${hy-18} h1 M${hx+3} ${hy-20} h1" stroke="#b9bfc2" stroke-width=".9"/>`;
    case 'beil':return f3L(hx-.6,hy+3,hx+3.6,hy-19,wood,1.4)+f3P(`M${hx+2.8} ${hy-18.4} L${hx+8.4} ${hy-21.4} L${hx+9} ${hy-13} L${hx+3.6} ${hy-14.2}Z`,st)+`<path d="M${hx+8.6} ${hy-20.6} L${hx+9} ${hy-13.6}" stroke="#fff" stroke-width=".6" opacity=".7"/>`;
    case 'speer':return f3L(hx-2.2,hy+16,hx+6,hy-31,wood,1.3)+f3P(`M${hx+6.4} ${hy-36} L${hx+7.6} ${hy-30.4} L${hx+6.1} ${hy-28.6} L${hx+4.9} ${hy-30.8}Z`,st);
    case 'gabel':return f3L(hx-2.2,hy+16,hx+5.4,hy-27,wood,1.3)+`<path d="M${hx+2.6} ${hy-35} L${hx+3.4} ${hy-27} L${hx+7.8} ${hy-26.2} L${hx+8.6} ${hy-34.2} M${hx+5.6} ${hy-35} L${hx+5.6} ${hy-26.6}" stroke="${INK}" stroke-width="1.7" fill="none"/><path d="M${hx+2.6} ${hy-35} L${hx+3.4} ${hy-27} L${hx+7.8} ${hy-26.2} L${hx+8.6} ${hy-34.2} M${hx+5.6} ${hy-35} L${hx+5.6} ${hy-26.6}" stroke="${st}" stroke-width=".7" fill="none"/>`;
    case 'hammer':return f3L(hx-.6,hy+3,hx+3.4,hy-19,wood,1.4)+f3P(`M${hx} ${hy-24.6} L${hx+7} ${hy-23.6} L${hx+6.6} ${hy-19} L${hx-.4} ${hy-20}Z`,st)+f3P(`M${hx+6.9} ${hy-23} L${hx+10.4} ${hy-21.4} L${hx+6.7} ${hy-19.8}Z`,st,.5);
    case 'langschwert':return f3Sword(28,1.9);
    case 'schild':return f3Sword(22,1.8);
    case 'turmschild':return f3Sword(22,1.8);
    case 'dolch':return f3L(hx,hy,hx-.4,hy+2.6,'#3a2414',1)+f3P(`M${hx-.7} ${hy-1.6} L${hx+2.4} ${hy-11.6} L${hx+2.9} ${hy-11} L${hx+.8} ${hy-1.4}Z`,'#dfe4e6',.5)+f3L(hx-2.2,hy-2.2,hx+2.4,hy-1.3,'#b8913e',.7);
    case 'saebel':return f3P(`M${hx-.8} ${hy-1.8} Q${hx+8} ${hy-12} ${hx+5.8} ${hy-27} Q${hx+5} ${hy-14} ${hx+.9} ${hy-1.4}Z`,'#dfe4e6',.6)+f3L(hx-3,hy-3,hx+3.4,hy-1.6,'#b8913e',.8)+f3L(hx,hy,hx-.6,hy+3,'#3a2414',1.1);
    case 'zweihaender':return `<path d="M${hx-1.2} ${hy-2} L${hx+6} ${hy-35} L${hx+7.3} ${hy-34.4} L${hx+1.2} ${hy-1.6} Z" fill="#dfe4e6" stroke="${INK}" stroke-width=".6"/><path d="M${hx} ${hy-3} L${hx+5.8} ${hy-31}" stroke="#8d969b" stroke-width=".35"/><path d="M${hx-.7} ${hy-3.2} L${hx+3.6} ${hy-22}" stroke="#fff" stroke-width=".45" opacity=".8"/>`+f3L(hx-5,hy-3.6,hx+5,hy-1.4,'#b8913e',1.1)+f3L(hx+.2,hy,hx-1.6,hy+8,'#3a2414',1.3)+`<path d="M${hx-2.6} ${hy+8} h2.2 v1.6 h-2.2z" fill="#b8913e" stroke="${INK}" stroke-width=".4"/>`;
    case 'streitaxt':return f3L(hx-1.4,hy+10,hx+5,hy-30,wood,1.5)+f3P(`M${hx+4.4} ${hy-28} L${hx+11.6} ${hy-32.6} L${hx+12.6} ${hy-19} L${hx+3.6} ${hy-21.4}Z`,st)+f3P(`M${hx+4.4} ${hy-27.6} L${hx-.4} ${hy-30} L${hx-.8} ${hy-23} L${hx+3.8} ${hy-23.4}Z`,'#a9b0b4',.6)+`<path d="M${hx+11.8} ${hy-31.4} L${hx+12.4} ${hy-20}" stroke="#fff" stroke-width=".6" opacity=".7"/>`;
    case 'flegel':return f3L(hx-.6,hy+3,hx+2.4,hy-11,wood,1.4)+`<path d="M${hx+2.4} ${hy-11} L${hx+5} ${hy-17} L${hx+7.6} ${hy-21}" stroke="#4d5458" stroke-width="1" stroke-dasharray="1.2 .8" fill="none"/>`+f3P(`M${hx+5.4} ${hy-23.4} L${hx+8.6} ${hy-26} L${hx+11} ${hy-23} L${hx+9.6} ${hy-19.6} L${hx+6.2} ${hy-19.8}Z`,'#646b6f')+`<path d="M${hx+8.6} ${hy-26} l.4 -1.6 M${hx+11} ${hy-23} l1.6 -.2 M${hx+9.6} ${hy-19.6} l1 1.2 M${hx+5.4} ${hy-23.4} l-1.4 -.4" stroke="${INK}" stroke-width=".9"/>`;
    case 'picke':return f3L(hx-.6,hy+3,hx+3.8,hy-20,wood,1.4)+f3P(`M${hx-3} ${hy-22.6} L${hx+3.4} ${hy-22} L${hx+12} ${hy-19} L${hx+3.6} ${hy-19.2} L${hx-2.6} ${hy-20.6}Z`,st)+f3P(`M${hx+2} ${hy-23.6} L${hx+5.2} ${hy-23.2} L${hx+5} ${hy-18.6} L${hx+1.8} ${hy-19}Z`,'#80888c',.5);
    case 'glefe':return f3L(hx-2.2,hy+16,hx+5.6,hy-28,wood,1.3)+f3P(`M${hx+5.2} ${hy-27} L${hx+9} ${hy-31} L${hx+7.4} ${hy-38} L${hx+4.6} ${hy-30.6}Z`,st)+f3P(`M${hx+5} ${hy-27.4} L${hx+2.6} ${hy-28.6} L${hx+4.6} ${hy-29.6}Z`,st,.5);
    case 'bogen':return `<path d="M20.6 8.6 L15.2 21 L15.2 38 L20.6 52" stroke="${INK}" stroke-width="2" fill="none"/><path d="M20.6 8.6 L15.2 21 L15.2 38 L20.6 52" stroke="#7a5430" stroke-width="1" fill="none"/><path d="M20.6 8.6 L21.4 38.6 L20.6 52" stroke="#e8e0c8" stroke-width=".4" fill="none"/>`;
    case 'langbogen':return `<path d="M20.2 3 L14 18 L14 42 L20.2 59" stroke="${INK}" stroke-width="2.1" fill="none"/><path d="M20.2 3 L14 18 L14 42 L20.2 59" stroke="#5e3f22" stroke-width="1.1" fill="none"/><path d="M20.2 3 L21.4 38.6 L20.2 59" stroke="#e8e0c8" stroke-width=".4" fill="none"/>`;
    case 'armbrust':return f3P(`M23 33.2 L45.6 34.4 L45.4 36.2 L23 35.4Z`,'#6b4a2a',.6)+`<path d="M49.6 27 L47.6 35 L49.6 43" stroke="${INK}" stroke-width="2" fill="none"/><path d="M49.6 27 L47.6 35 L49.6 43" stroke="${st}" stroke-width="1" fill="none"/><path d="M49.6 27 L44.6 35 L49.6 43" stroke="#ddd" stroke-width=".35" fill="none"/>`;
    case 'schleuder':return `<path d="M${hx} ${hy+1} L${hx+1.4} ${hy+9} L${hx+3.8} ${hy+12.4} L${hx+4.6} ${hy+8}" stroke="${INK}" stroke-width="1.4" fill="none"/><path d="M${hx} ${hy+1} L${hx+1.4} ${hy+9} L${hx+3.8} ${hy+12.4} L${hx+4.6} ${hy+8}" stroke="#8a6238" stroke-width=".6" fill="none"/>`+f3P(`M${hx+2.6} ${hy+11.4} L${hx+4.8} ${hy+11} L${hx+5} ${hy+13.2} L${hx+3} ${hy+13.6}Z`,'#8a8f92',.4);
    case 'wurfspeer':return f3L(hx-1.2,hy+8,hx+5.6,hy-27,wood,1)+f3P(`M${hx+5.9} ${hy-32} L${hx+6.9} ${hy-27} L${hx+5.5} ${hy-25.8} L${hx+4.7} ${hy-27.4}Z`,st,.5)+f3L(hx+1.2,hy+8,hx+8,hy-24,wood,1)+f3P(`M${hx+8.3} ${hy-29} L${hx+9.3} ${hy-24} L${hx+7.9} ${hy-22.8} L${hx+7.1} ${hy-24.4}Z`,st,.5);
    default:return '';
  }}
function f3Shield(k,o){if(k==='schild'){const d='M12.2 22.6 L24.8 22.6 L24.4 32.6 L18.5 41.8 L12.6 32.6 Z';
    return {d,svg:f3P(d,'#6d2a1c',.9)+f3P('M18.5 22.6 L24.8 22.6 L24.4 32.6 L18.5 41.8 Z','url(#F3HATCH)',0)+`<path d="M18.5 22.8 V41.2 M12.8 27.6 H24.6" stroke="#d6b46a" stroke-width="1"/>`+f3P('M12.2 22.6 L24.8 22.6 L24.4 32.6 L18.5 41.8 L12.6 32.6 Z','none',.9)}}
  if(k==='turmschild'){const d='M7.6 19.4 L26.4 19.4 L26 47.6 L17 51.8 L8 47.6 Z';
    return {d,svg:f3P(d,'#4e3220',1)+f3P('M9.6 21.4 L24.4 21.4 L24.1 46.4 L17 49.6 L9.9 46.4Z','#7a2a1c',.6)+f3P('M17 21.4 L24.4 21.4 L24.1 46.4 L17 49.6Z','url(#F3HATCH)',0)+`<path d="M17 21.6 V49 M9.8 30 H24.2" stroke="#d6b46a" stroke-width="1.1"/>`}}
  return null}
const F3ARM={kleidung:{c:null,t:''},wams:{c:['#a58e64','#5e4c30'],t:'q',helm:'mutze'},gambeson:{c:['#8a4a32','#4a2418'],t:'q',helm:'gugel'},leder:{c:['#7a4a2a','#3f2414'],t:'leder',helm:'kappe'},
  kette:{c:['#8d9498','#4d5458'],t:'m',helm:'koif',sh:1},schuppe:{c:['#7d8a6a','#3e4733'],t:'s',helm:'spangen',sh:1},lamelle:{c:['#8a7656','#463826'],t:'lam',helm:'kegel',sh:1},
  platte:{c:['#c9cfd2','#6b7479'],t:'plate',helm:'schaller',sh:1},ritter:{c:['#c9cfd2','#6b7479'],t:'plate',helm:'topf',sh:1,tabard:'#7d2218'},fell:{c:['#7d6a52','#3e3226'],t:'fell'}};
function f3Head(o,a,A,skin,ink){
  const race=o.race||'mensch',hum=isHum(o),L=lookOf(o),hc=hum?LOOK_HAIR[L.hair]:(RACE[race]&&RACE[race].hair)||'#2a2018',R=RACE[race]||{};
  const sk=skin[0],skd=skin[1];let g='';
  const wide=race==='ork'||race==='zwerg';
  const face=wide?'M28 8.6 C30 8 34 8 36 8.6 C36.6 9.8 36.8 11.2 36.6 12.4 C36.2 14.4 35.4 16 33.8 16.7 C32.6 17 31.4 17 30.2 16.7 C28.6 16 27.8 14.4 27.4 12.4 C27.2 11.2 27.4 9.8 28 8.6Z':'M28.6 8.8 C30 8.2 34 8.2 35.4 8.8 C35.9 10 36 11.4 35.8 12.6 C35.4 14.4 34.4 15.8 32.8 16.3 C32.3 16.4 31.7 16.4 31.2 16.3 C29.6 15.8 28.6 14.4 28.2 12.6 C28 11.4 28.1 10 28.6 8.8Z';
  const helm=(o.side==='p'&&JOBS[o.job]&&JOBS[o.job].deco==='hood'&&!A.sh)?'hood':A.helm;
  // Rasse: Ohren hinter dem Kopf
  if(race==='elf')g+=f3P('M28.6 11 L24.4 7.6 L28.7 13Z',sk,.6)+f3P('M35.4 11 L39.6 7.6 L35.3 13Z',skd,.6);
  if(race==='goblin')g+=f3P('M28.6 10.6 L22 8.6 L28.6 13.4Z',sk,.6)+f3P('M35.4 10.6 L42 8.6 L35.4 13.4Z',skd,.6);
  if(race==='ork')g+=f3P('M27.6 10.6 L25.4 9.2 L27.8 13Z',sk,.6)+f3P('M36.4 10.6 L38.6 9.2 L36.2 13Z',skd,.6);
  if(race==='mensch'||race==='nord'||race==='zwerg'||!race)g+=f3P('M28.5 10.8 L27.5 11 L27.7 13.2 L28.6 13.4Z',sk,.5)+f3P('M35.5 10.8 L36.5 11 L36.3 13.2 L35.4 13.4Z',skd,.5);
  if(hum&&L.style===2&&!helm)g+=f3P('M27.6 8.6 L36.4 8.6 L37.4 18.6 L35.6 18.6 L35.4 10 L28.6 10 L28.4 18.6 L26.6 18.6Z',hc,.6);
  g+=f3P(face,`url(#F3SKIN)`,.8)+f3P(wide?'M32.6 8.2 C33.8 8.2 35.2 8.3 36 8.6 C36.6 9.8 36.8 11.2 36.6 12.4 C36.2 14.4 35.4 16 33.8 16.7 C33.4 16.8 33 16.9 32.6 16.9Z':'M32.6 8.4 C33.6 8.4 34.7 8.5 35.4 8.8 C35.9 10 36 11.4 35.8 12.6 C35.4 14.4 34.4 15.8 32.8 16.3 L32.6 16.3Z','url(#F3HATCH)',0);
  // Augen, Nase, Mund
  const eye=R.eye||null;
  if(race==='untot')g+=`<path d="M29.2 11.2 H31.4 V12.4 H29.2Z M32.8 11.2 H35 V12.4 H32.8Z" fill="#1a1a18"/><path d="M29.8 11.8 h1 M33.4 11.8 h1" stroke="#9ff0e0" stroke-width=".8"/>`;
  else if(eye)g+=`<path d="M29.5 11.7 H31.2 M33 11.7 H34.7" stroke="${INK}" stroke-width="1"/><path d="M30 11.7 h.7 M33.5 11.7 h.7" stroke="${eye}" stroke-width=".6"/>`;
  else g+=`<path d="M29.5 11.7 H31.2 M33 11.7 H34.7" stroke="${INK}" stroke-width=".85"/>`;
  if(race!=='untot')g+=`<ellipse cx="30.35" cy="11.5" rx="1.3" ry=".75" fill="#1a0f08" opacity=".18"/><ellipse cx="33.85" cy="11.5" rx="1.3" ry=".75" fill="#1a0f08" opacity=".26"/><circle cx="30.6" cy="11.55" r=".22" fill="#fff8e8"/><circle cx="34.1" cy="11.55" r=".2" fill="#fff8e8" opacity=".85"/>`;
  if(race!=='untot')g+=`<path d="M29 13.4 C29.6 14.2 30.2 14.6 30.8 14.7" stroke="#2a1608" stroke-width=".3" fill="none" opacity=".35"/>`;
  if(hum){const bt=[0,.4,-.3][L.brow];g+=`<path d="M29.2 ${10.6+bt} L31.4 ${10.4} M32.8 10.4 L35 ${10.6+bt}" stroke="${shade(hc,-.2)}" stroke-width=".7"/>`}
  if(race==='ork')g+=`<path d="M28.8 10.4 L31.6 11 M32.4 11 L35.2 10.4" stroke="${INK}" stroke-width=".9"/>`;
  g+=`<path d="M32 11.9 L31.3 14 L32.5 14" stroke="${INK}" stroke-width=".45" fill="none"/><path d="M30.9 15.1 H33.1" stroke="${INK}" stroke-width=".5"/>`;
  if(race==='ork')g+=f3P('M29.9 15.6 L30.4 13.2 L31.1 15.6Z','#efe6cf',.35)+f3P('M32.9 15.6 L33.6 13.2 L34.1 15.6Z','#efe6cf',.35);
  if(race==='goblin')g+=`<path d="M31 15 l.4 .8 l.4 -.8 M32.4 15 l.4 .8 l.4 -.8" stroke="#efe6cf" stroke-width=".4" fill="none"/>`;
  if(race==='echse')g+=f3P('M35.6 12.4 L38.4 13.6 L35 15.6Z',skd,.5);
  // Bart
  const bc=R.beard||hc;
  if(race==='zwerg')g+=f3P('M28 12.6 L29.6 15.4 L34.4 15.4 L36 12.6 L36.4 17 L34.8 22.6 L32 24 L29.2 22.6 L27.6 17Z',bc,.6)+`<path d="M30.4 17.6 L31 21.6 M32 17.8 V22.6 M33.6 17.6 L33 21.6" stroke="${shade(bc,-.4)}" stroke-width=".4"/>`;
  else if(race==='nord')g+=f3P('M28.4 12.8 L29.8 15.2 L34.2 15.2 L35.6 12.8 L35.6 16.4 L33.8 19.4 L30.2 19.4 L28.4 16.4Z',bc,.6);
  else if(hum){const b=L.beard;
    if(b===1)g+=`<path d="M28.6 13 L30 16 L34 16 L35.4 13 L34 16.2 L30 16.2Z" fill="${hc}" opacity=".45"/>`;
    if(b===2||b===3)g+=f3P(`M28.4 12.8 L29.8 15.2 L34.2 15.2 L35.6 12.8 L35.4 ${b===3?18.6:16.4} L33.8 ${b===3?20.6:18} L30.2 ${b===3?20.6:18} L28.6 ${b===3?18.6:16.4}Z`,hc,.55);
    if(b===4||b===6||b===2||b===3)g+=f3P('M30.2 14.4 L32 14 L33.8 14.4 L33.8 15 L32 14.7 L30.2 15Z',hc,.4);
    if(b===5)g+=f3P('M31 15.4 L33 15.4 L32.6 17.4 L31.4 17.4Z',hc,.45);
    if(L.scar===1)g+=`<path d="M34 9.6 L35 13.6" stroke="#a5503f" stroke-width=".55"/>`;
    if(L.scar===2)g+=`<path d="M29 13.4 L30.6 14.4" stroke="#a5503f" stroke-width=".55"/>`}
  if(o.side==='e'&&foeGrp(o)==='bande'&&!(A.helm==='schaller'||A.helm==='topf'||A.helm==='koif'))g+=f3P('M28.4 13 L35.6 13 L35.2 15.6 L33.6 17 L30.4 17 L28.8 15.6Z',shade(foeCol(o),-.25),.6);
  if(o.side==='e'&&foeGrp(o)==='ork'&&foeRank(o)>=1)g+=`<path d="M29 9.2 L30.6 12.4 M30 9 L31 12" stroke="#2a1a10" stroke-width=".45"/>`;
  // Kopfbedeckung / Haar
  
  switch(helm){
    case 'koif':g+=f3P('M27.2 17.6 L26.8 9.2 L28.4 5.8 L32 4.8 L35.6 5.8 L37.2 9.2 L36.8 17.6 L35.6 18.2 L35.7 12.6 L35.3 9 L28.7 9 L28.3 12.6 L28.4 18.2Z','#7f878b',.75)+f3P('M27.2 17.6 L26.8 9.2 L28.4 5.8 L32 4.8 L35.6 5.8 L37.2 9.2 L36.8 17.6 L35.6 18.2 L35.7 12.6 L35.3 9 L28.7 9 L28.3 12.6 L28.4 18.2Z','url(#F3MAIL)',0);break;
    case 'schaller':g+=f3P('M27.2 13.2 L27.6 6.4 L32 4.4 L36.4 6.4 L37 11.8 L39.4 13.6 L36.6 13.8 L27.2 13.8Z','url(#F3STEEL)',.8)+`<path d="M28 10.4 H36.4" stroke="#1d2124" stroke-width="1.1"/>`+f3P('M32.4 4.6 L36.4 6.4 L37 11.8 L39.4 13.6 L36.6 13.8 L32.4 13.8Z','url(#F3HATCH)',0);break;
    case 'topf':g+=f3P('M27.8 4.6 L36.2 4.6 L36.8 16.2 L27.2 16.2 Z','url(#F3STEEL)',.9)+`<path d="M28 10.6 H36" stroke="#1d2124" stroke-width="1.2"/><path d="M32 4.6 V16.2" stroke="#6b7479" stroke-width=".5"/><path d="M33.6 13 h.8 M33.6 14.4 h.8" stroke="#1d2124" stroke-width=".6"/>`+f3P('M32.4 4.6 L36.2 4.6 L36.8 16.2 L32.4 16.2Z','url(#F3HATCH)',0)+f3P('M32.6 4.8 L34 1 L38.6 0.6 L35.4 2.6 L33.6 5Z','#8a1e18',.5);break;
    case 'kappe':g+=f3P('M28 9.8 L28.6 6.2 L32 5 L35.6 6.4 L36 9.8 Z','#5b371d',.7)+`<path d="M27.6 9.6 H36.4" stroke="#3a2412" stroke-width="1"/>`;break;
    case 'mutze':g+=f3P('M27.8 10 L28.2 6 L32 4.8 L35.8 6 L36.2 10 Z','#8a7552',.7)+`<path d="M30 5.4 L29.6 9.8 M32 4.9 V10 M34 5.4 L34.4 9.8" stroke="#5e4c30" stroke-width=".45"/>`;break;
    case 'gugel':g+=f3P('M27 15 L27.4 7.2 L32 4.4 L36.6 7.2 L37 15 L35.7 10 L35.2 8.8 L28.8 8.8 L28.3 10Z','#7a3a28',.75)+f3P('M36.2 7 L40.2 10.6 L40.8 17 L39.2 12.6 L36.6 10.6Z','#6a3022',.6);break;
    case 'spangen':g+=f3P('M27.8 9.8 L28.4 6.2 L32 3.4 L35.6 6.2 L36.2 9.8Z','url(#F3STEEL)',.8)+f3P('M31.4 9.6 H32.6 V13 H31.4Z','#8a9196',.5)+`<path d="M32 3.6 V9.6 M28 9.6 H36" stroke="#5f666b" stroke-width=".5"/>`;break;
    case 'kegel':g+=f3P('M27.6 9.8 L28.4 6.4 L32 2.6 L35.6 6.4 L36.4 9.8Z','#8f979c',.8)+`<path d="M29.4 9.6 V6 M34.6 9.6 V6" stroke="#b8913e" stroke-width=".6"/>`+f3P('M26.4 9.4 H37.6 L37 10.6 H27Z','#6b5a3a',.5);break;
    case 'hood':{const jc=JOBS[o.job].col;g+=f3P('M27 16.2 L27.4 7 L32 4 L36.6 7 L37 16.2 L35.7 10 L35.2 8.8 L28.8 8.8 L28.3 10Z',shade(jc,-.45),.75);break}
    default:
      if(race==='echse'){g+=f3P('M29.6 8.6 L31 5 L32 8.4 L33.4 4.4 L34.4 8.4 L36 5.4 L35.8 8.8Z','#b3302a',.5);break}
      if(race==='drache'){g+=f3P('M29 8.8 L26.4 4.6 L25 2.4 L28 4.4 L30.4 8.6Z','#3a2a22',.5)+f3P('M35 8.8 L37.6 4.6 L39 2.4 L36 4.4 L33.6 8.6Z','#3a2a22',.5);break}
      if(race==='untot'){g+=f3P('M28.6 9.2 L29.4 7 L32 6.4 L34.8 7.2 L35.4 9.2 L33.4 8.2 L30.4 8.6Z','#5a5a52',.5);break}
      if(race==='ork'||race==='goblin'){g+=f3P('M28.4 9 L29.4 6.8 L32 6.2 L34.8 7 L35.6 9 L33 8 L30.6 8.2Z','#1d1a14',.5);break}
      if(hum&&L.style===1){g+=`<path d="M28.8 8.8 L29.6 7.2 L32 6.8 L34.6 7.4 L35.2 8.8" stroke="${hc}" stroke-width=".6" fill="none" opacity=".6"/>`;break}
      if(hum&&L.style===4){g+=f3P('M28 9.8 L28.2 6.6 L29.2 7.4 L30 5.4 L31.2 6.8 L32.4 4.8 L33.4 6.6 L34.8 5.4 L35.2 7.2 L36.2 6.6 L36 9.8 L34 8.2 L30 8.4Z',hc,.6);break}
      g+=f3P('M28.2 9.6 L28.8 6.6 L32 5.6 L35.6 6.8 L35.9 9.6 L33.8 8 L30 8.2 Z',hc,.6);
      if(hum&&L.style===3)g+=f3P('M35.4 7.2 L38.6 8 L38.4 12.8 L36.6 9.6Z',hc,.5);
      if(race==='nord')g+=f3P('M27.8 9.4 L27.4 16 L28.4 16.4 L28.8 10Z',hc,.45)+f3P('M36.2 9.4 L36.6 16 L35.6 16.4 L35.2 10Z',hc,.45);
  }
  if(race==='pardel')g+=f3P('M28.6 7.6 L28.2 3.6 L30.8 6.4Z',sk,.6)+f3P('M35.4 7.6 L35.8 3.6 L33.2 6.4Z',skd,.6);
  if(o.patch&&helm!=='topf'&&helm!=='schaller')g+=`<path d="M29.2 11 H31.4 V12.6 H29.2Z" fill="#111"/><path d="M28 10 L36 12.4" stroke="#111" stroke-width=".5"/>`;
  if(o.bandage)g+=f3P('M27.8 8.6 L36.2 8.6 L36.2 10 L27.8 10Z','#ece6d6',.5)+`<rect x="34.2" y="8.7" width="1.1" height="1.1" fill="#b3301e"/>`;
  return g}
/* v89: Marken für das Gelenk-Skelett (js/71). Nur wenn FIGRIG an ist, steht vor jedem Körperteil eine Marke;
   sonst ist das SVG unverändert. */
let FIGRIG=false;
const rigM=n=>FIGRIG?`<!--@${n}-->`:'';
function figureSVG3(o,bare,id,bg,bgDef,jc){
  const a=lookA(o.armor),A=F3ARM[a]||(ARMCOL[o.armor]?{c:ARMCOL[o.armor],t:'plate',helm:'schaller',sh:1}:F3ARM.kleidung);
  const RC=lookSkin(o,raceOf(o)),skin=RC.skin;const w=lookW(o.weapon);
  const cloth=o.side==='e'?shade(foeCol(o),-.1):shade(jc,-.25);
  const AC=A.c||[shade(cloth,.08),shade(cloth,-.45)];
  const J=o.side==='p'&&JOBS[o.job]||null,deco=J&&J.deco,t3=J&&J.tier===3,gold='#d6b46a';
  const g=o.side==='e'?foeGrp(o):'',rk=o.side==='e'?foeRank(o):0;
  const defs=`<defs>${bgDef}
   <pattern id="F3HATCH" width="2.2" height="2.2" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><line x1="0" y1="0" x2="0" y2="2.2" stroke="${INK}" stroke-width=".55" opacity=".5"/></pattern>
   <pattern id="F3MAIL" width="2" height="1.6" patternUnits="userSpaceOnUse"><path d="M0 .8 Q.5 0 1 .8 Q1.5 1.6 2 .8" stroke="${INK}" stroke-width=".35" fill="none" opacity=".7"/></pattern>
   <pattern id="F3QUILT" width="2.4" height="2.4" patternUnits="userSpaceOnUse"><path d="M0 0 H2.4 M0 1.2 H2.4" stroke="${INK}" stroke-width=".3" opacity=".45"/></pattern>
   <pattern id="F3SCALE" width="2.6" height="2" patternUnits="userSpaceOnUse"><path d="M0 0 Q1.3 2 2.6 0" stroke="${INK}" stroke-width=".35" fill="none" opacity=".7"/></pattern>
   <pattern id="F3LAM" width="3" height="2.4" patternUnits="userSpaceOnUse"><path d="M0 2.2 H3 M1.5 0 V2.2" stroke="${INK}" stroke-width=".35" opacity=".6"/></pattern>
   <pattern id="F3FUR" width="2" height="2" patternUnits="userSpaceOnUse"><path d="M0 2 L1 0 L2 2" stroke="${INK}" stroke-width=".3" fill="none" opacity=".5"/></pattern>
   <linearGradient id="F3STEEL" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${shade(AC[0],.3)}"/><stop offset=".5" stop-color="${AC[0]}"/><stop offset="1" stop-color="${AC[1]}"/></linearGradient>
   <linearGradient id="F3SKIN" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${skin[0]}"/><stop offset="1" stop-color="${shade(skin[1],.15)}"/></linearGradient></defs>`;
  const tex={q:'url(#F3QUILT)',m:'url(#F3MAIL)',s:'url(#F3SCALE)',lam:'url(#F3LAM)',fell:'url(#F3FUR)'}[A.t];
  let s=rigM('ban');
  if(t3)s+=`<path d="M32 4 L52 20 L48 58 L16 58 L12 20Z" fill="${gold}" opacity=".12"/>`;
  if(rk===2)s+=`<path d="M32 4 L52 20 L48 58 L16 58 L12 20Z" fill="#ff7a3a" opacity=".12"/>`;
  // Banner hinten
  if(deco==='banner'||rk===2){const bc=deco==='banner'?J.col:foeCol(o);s+=f3L(13.4,60,13.4,3,'#5a4028',1.2)+f3P('M14 4 H26 L23.6 8.6 L26 13.2 H14Z',bc,.8)+`<path d="M17 6.6 L19.6 8.6 L17 10.6" stroke="${shade(bc,.4)}" stroke-width=".7" fill="none"/>`}
  // Umhang
  const cc=o.side==='e'?foeCol(o):jc;
  s+=rigM('cape');
  s+=f3P(o.side==='e'?'M24 19.4 L40 19.4 C41.8 29 42.8 40 43.6 51 L40 49 L37.2 52.4 L34 49.4 L31 52.8 L28 49.4 L24.8 52.4 L20.6 50.6 C21.2 40 22.2 29 24 19.4Z':'M24 19.4 L40 19.4 C42 30 43.6 42 44.6 52.4 C40.4 53.9 36 53.2 32 54 C28 53.2 23.6 53.9 19.4 52.4 C20.4 42 22 30 24 19.4Z',shade(cc,-.2),.8)+f3P('M32 19.4 L40 19.4 C42 30 43.6 42 44.6 52.4 C40.4 53.9 36 53.2 32 54Z','url(#F3HATCH)',0);
  if(o.side==='p'&&(o.rk47||0)>=3)s+=`<path d="M20.6 51.8 L32 53.2 L43.4 51.8" stroke="${gold}" stroke-width="1.3" fill="none"/>`;
  // Beine
  const leg=o.side==='e'?'#3e3428':shade(cloth,-.35);
  if(FIGRIG){ // Oberschenkel, Unterschenkel und Stiefel einzeln (Knie und Knöchel, js/71), an den Gelenken überlappend
    s+=rigM('schL')+f3P('M25 48.4 C26 46.8 29 46.8 29.9 48.4 C29.7 51 29.3 53.6 28.9 56.4 L24.9 56.4 C24.7 53.6 24.8 51 25 48.4Z',leg);
    s+=rigM('legL')+f3P('M26.2 41 L30.6 41 C30.5 44 30.1 47 29.8 49.6 C29 51.4 26 51.4 25 49.6 C25.1 46.6 25.6 43.8 26.2 41Z',leg)+(A.t==='plate'?f3P('M25.6 44.4 C26.8 43.6 29 43.6 30.3 44.4 L29.8 49.6 C28.4 50.6 26.6 50.6 25.4 49.6Z','url(#F3STEEL)',.5):'');
    s+=rigM('fuL')+f3P('M24.7 55 L29 55 C29.3 56.8 29.7 58.6 29.9 60.6 L22.8 60.6 C22.8 58.9 23.6 57.2 24.7 55Z','#2a2018');
    s+=rigM('schR')+f3P('M34.2 48.4 C35.2 46.8 38 46.8 38.9 48.4 C39.1 51 39.2 53.6 39.2 56.4 L35.2 56.4 C34.9 53.6 34.5 51 34.2 48.4Z',shade(leg,-.15));
    s+=rigM('legR')+f3P('M33.4 41 L37.8 41 C38.3 43.8 38.7 46.6 38.9 49.6 C38 51.4 35.2 51.4 34.3 49.6 C34.1 47 33.8 44 33.4 41Z',shade(leg,-.15))+(A.t==='plate'?f3P('M33.8 44.4 C35 43.6 37.2 43.6 38.2 44.4 L38.6 49.6 C37.4 50.6 35.6 50.6 34.3 49.6Z','url(#F3STEEL)',.5):'');
    s+=rigM('fuR')+f3P('M35.1 55 L39.4 55 C40.4 56.8 41.3 58.6 41.6 60.6 L34.6 60.6 C34.7 58.8 34.9 56.9 35.1 55Z','#231a13');
  }else{
    s+=f3P('M26.2 41 L30.6 41 C30.4 46 29.5 51 28.9 55.6 L24.9 55.6 C24.6 51 25.2 46 26.2 41Z',leg)+(A.t==='plate'?f3P('M25.6 44.4 C26.8 43.6 29 43.6 30.3 44.4 L29.8 49.6 C28.4 50.6 26.6 50.6 25.4 49.6Z','url(#F3STEEL)',.5):'')+f3P('M24.7 55 L29 55 C29.3 56.8 29.7 58.6 29.9 60.6 L22.8 60.6 C22.8 58.9 23.6 57.2 24.7 55Z','#2a2018');
  s+=f3P('M33.4 41 L37.8 41 C38.6 46 39 51 39.2 55.6 L35.2 55.6 C34.8 51 34 46 33.4 41Z',shade(leg,-.15))+f3P('M35.8 41 L37.8 41 C38.6 46 39 51 39.2 55.6 L37.2 55.6 C37 51 36.6 46 35.8 41Z','url(#F3HATCH)',0)+(A.t==='plate'?f3P('M33.8 44.4 C35 43.6 37.2 43.6 38.2 44.4 L38.6 49.6 C37.4 50.6 35.6 50.6 34.3 49.6Z','url(#F3STEEL)',.5):'')+f3P('M35.1 55 L39.4 55 C40.4 56.8 41.3 58.6 41.6 60.6 L34.6 60.6 C34.7 58.8 34.9 56.9 35.1 55Z','#231a13');}
  // hinterer Arm
  const armc=A.t==='plate'||A.t==='m'||A.t==='s'||A.t==='lam'?AC[1]:shade(A.c?AC[0]:cloth,-.2);
  s+=rigM('armB')+f3P('M22 20.4 C23.4 20 24.8 20.6 25.5 21.6 C25.4 24.6 24.9 27.6 24.3 30.6 C23.2 30.9 22 30.7 21.1 30.2 C21 27 21.2 23.6 22 20.4Z',armc)+f3P('M21.1 30.2 C22.2 30.7 23.3 30.8 24.3 30.6 C24 33 23.6 35.3 23 37.4 C22 37.6 20.9 37.4 19.9 36.9 C20.2 34.6 20.6 32.4 21.1 30.2Z',armc)+f3P('M19.6 36.6 C20.8 36.6 22.2 36.8 23.2 37.1 C23.2 38.2 23 39.2 22.4 39.9 C21.3 40.1 20.2 39.9 19.4 39.4 C19.3 38.4 19.4 37.4 19.6 36.6Z',skin[0]);
  // Rumpf
  const torso='M23.3 19 C27 18.1 37 18.1 40.7 19 C42.5 20.2 42.8 22.8 42 25.8 C41.2 28.6 40.6 31.4 40.4 34 L23.6 34 C23.4 31.4 22.8 28.6 22 25.8 C21.2 22.8 21.5 20.2 23.3 19Z';
  s+=rigM('body')+f3P(torso,A.t==='plate'?'url(#F3STEEL)':(A.c?AC[0]:cloth),.8);if(tex)s+=f3P(torso,tex,0);
  s+=f3P('M32 18.4 C35 18.4 38.6 18.5 40.7 19 C42.5 20.2 42.8 22.8 42 25.8 C41.2 28.6 40.6 31.4 40.4 34 L33 34Z','url(#F3HATCH)',0);
  if(A.t==='plate')s+=`<path d="M27 21 L29 32 M25 22.5 L26 31" stroke="#f4f7f8" stroke-width=".8" opacity=".75"/><path d="M23.8 27 H40.2" stroke="${INK}" stroke-width=".5"/>`;
  if(A.t==='plate')s+=`<path d="M32 19.4 C31.6 22 31.6 25 32 27.4" stroke="${INK}" stroke-width=".45" fill="none" opacity=".7"/><path d="M23.4 29.6 C28 30.6 36 30.6 40.6 29.6 M23.6 31.8 C28 32.8 36 32.8 40.4 31.8" stroke="${INK}" stroke-width=".5" fill="none"/><path d="M23.6 30.1 C28 31.1 36 31.1 40.4 30.1" stroke="#f4f7f8" stroke-width=".35" fill="none" opacity=".6"/><g fill="#e9e2cf" stroke="${INK}" stroke-width=".2">${[[24.6,20.6],[39.4,20.6],[24.4,28.2],[39.6,28.2],[26,30.8],[38,30.8]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r=".42"/>`).join('')}</g>`;
  if(A.t==='m')s+=`<path d="M24.6 20.6 C28 22.4 30 26 30.6 32" stroke="#eef2f4" stroke-width="1.1" fill="none" opacity=".22"/>`;
  if(A.t==='leder')s+=`<g fill="#b8913e" stroke="${INK}" stroke-width=".15">${[[25.6,21.6],[38.4,21.6],[25.2,26.6],[38.8,26.6],[26.6,31],[37.4,31]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r=".38"/>`).join('')}</g>`;
  if(A.t==='leder')s+=`<path d="M24 21 L40 33" stroke="#2a170b" stroke-width="1.6"/><path d="M25 24 H39 M24.5 29 H39.5" stroke="#c9a46a" stroke-width=".35" stroke-dasharray=".8 .6"/>`;
  if(A.t==='lam')s+=`<g fill="#d6b46a">${[22.6,26.2,29.8].map(y=>[26,30,34,38].map(x=>`<rect x="${x}" y="${y}" width=".7" height=".7"/>`).join('')).join('')}</g>`;
  if(A.t==='fell')s+=f3P('M22 19.6 L42 19.6 L43 23 L40 22 L38 24 L35.6 22 L33 24 L30.4 22 L28 24 L25.6 22 L23.4 24 L21 23Z','#8d7a5e',.5);
  if(!A.c)s+=`<path d="M32 19.2 V26 M30 19.4 L32 22 L34 19.4" stroke="${INK}" stroke-width=".45" fill="none"/>`;
  // Rock
  s+=f3P('M23.6 33.6 L40.4 33.6 C41.5 36.4 42.5 39.4 43.2 42.4 C38 43.7 26 43.7 20.8 42.4 C21.5 39.4 22.5 36.4 23.6 33.6Z',A.t==='m'?AC[0]:cloth,.8);if(A.t==='m')s+=f3P('M23.6 33.6 L40.4 33.6 C41.5 36.4 42.5 39.4 43.2 42.4 C38 43.7 26 43.7 20.8 42.4 C21.5 39.4 22.5 36.4 23.6 33.6Z','url(#F3MAIL)',0);
  s+=f3P('M32 33.6 L40.4 33.6 C41.5 36.4 42.5 39.4 43.2 42.4 C39.6 43.3 35.6 43.5 32 43.6Z','url(#F3HATCH)',0)+`<path d="M27 34 Q26.2 38 25.4 43 M32 34 V43.4 M37 34 Q37.8 38 38.6 43" stroke="${INK}" stroke-width=".45" opacity=".6"/>`;
  // Wappenrock (Ritter, Heer, Laufbahn)
  let tab=A.tabard||null,em=gold;
  if(g==='heer'){tab='#3a628a'}else if(g==='ritter'){tab='#7d2218'}else if(g==='schwarz'){tab='#1c1c20';em='#8a8a90'}
  if(deco==='tabard')tab=J.col;
  if(tab)s+=f3P('M28 19.2 L36 19.2 L36.6 41 L27.4 41Z',tab,.7)+f3P('M32 19.2 L36 19.2 L36.6 41 L32 41Z','url(#F3HATCH)',0)+(g==='heer'?`<path d="M32 23 L34 26 L32 29 L30 26Z" fill="none" stroke="${em}" stroke-width=".9"/>`:`<path d="M32 22 V31 M29.4 25 H34.6" stroke="${em}" stroke-width="1"/>`);
  if(deco==='sash')s+=f3P('M23.4 20 L25.6 19.4 L41 33 L38.6 33.6Z',shade(J.col,.3),.6);
  // Gürtel
  s+=f3P('M23.4 32.6 L40.6 32.6 L40.5 34.6 L23.5 34.6Z','#2e1e12',.6)+f3P('M30.9 32.4 L33.1 32.4 L33.1 34.8 L30.9 34.8Z','#b8913e',.4);
  // Schultern
  const pc=deco==='pauld'?J.col:rk>=1?(rk===2?'#8a7a5a':'#5f666b'):(A.sh?AC[0]:null);
  if(pc)s+=f3P('M20.6 20 C22 18.4 25 18 26.8 18.5 L27.2 23.4 C25.2 23.5 22.8 24.2 20.8 25 C20 23.4 19.9 21.6 20.6 20Z',pc)+f3P('M43.4 20 C42 18.4 39 18 37.2 18.5 L36.8 23.4 C38.8 23.5 41.2 24.2 43.2 25 C44 23.4 44.1 21.6 43.4 20Z',shade(pc,-.25));
  if(deco==='scarf')s+=f3P('M28.6 17.8 L35.4 17.8 L36.4 20.6 L27.6 20.6Z',J.col,.6)+f3P('M34.4 20.2 L36.4 20.4 L37.4 27 L35.4 26.4Z',J.col,.5);
  // Auszeichnungen
  const aq=o.aq||0;if(aq)s+=`<path d="M23.6 34.3 H40.4 M23.4 19.2 H40.6" stroke="${gold}" stroke-width="${.4+.3*aq}"/>`;
  if(aq>=2)s+=`<g fill="#f3d27a"><rect x="24.4" y="21" width=".9" height=".9"/><rect x="38.7" y="21" width=".9" height=".9"/><rect x="24.6" y="30.4" width=".9" height=".9"/><rect x="38.5" y="30.4" width=".9" height=".9"/></g>`;
  if(aq>=3)s+=f3P('M32 23.6 L33.6 26 L32 28.4 L30.4 26Z',gold,.4);
  if(t3||rk===2)s+=`<path d="M21.4 42.1 H42.6" stroke="${gold}" stroke-width=".9"/>`;
  const wn=o.worn||0;if(wn>=1)s+=`<g fill="#6e120b" opacity=".85"><path d="M36 26 l1.4 -.4 l.4 1.4 l-1.2 .6Z"/><rect x="26" y="30" width=".9" height=".9"/></g>`;
  if(wn>=2)s+=`<g fill="#7d150c" opacity=".9"><path d="M27.4 24 l2 -.6 l.6 1.8 l-1.4 1.6 l-.8 -1Z"/><rect x="35" y="38" width="1" height="1"/></g>`;
  const SBR=typeof shoulderBadge==='function'&&/schild/.test(lookW(o.weapon)),SB=typeof shoulderBadge==='function'?shoulderBadge(o,SBR):'';const rkk=o.rank||0;for(let i=0;i<rkk;i++){const y=(SB&&!SBR?25.6:23.4)+i*1.5;s+=`<path d="M21.4 ${y} L23.2 ${y+1.2} L25 ${y}" stroke="${INK}" stroke-width="1.3" fill="none"/><path d="M21.4 ${y} L23.2 ${y+1.2} L25 ${y}" stroke="#e8c160" stroke-width=".6" fill="none"/>`}
  if(o.bandage)s+=`<path d="M23.6 22 L40.4 30" stroke="#ece6d6" stroke-width="1.6"/>`;
  // Hals + Kopf
  s+=rigM('head')+f3P('M30.4 15.4 L33.6 15.4 L33.9 19.2 L30.1 19.2Z',shade(skin[1],-.05),.6);
  s+=`<g transform="translate(32 18.4) scale(1.2) translate(-32 -18.4)">${f3Head(o,a,A,skin)}`;
  if(deco==='plume'||(rk===2&&!/nord|zwerg/.test(g))||(o.side==='p'&&(o.rk47||0)>=4&&!t3&&deco!=='horns'&&deco!=='crown'))s+=f3P('M33 5.4 L35 .6 L40 .4 L36.6 2.6 L34.4 6Z',deco==='plume'?J.col:o.side==='p'?'#e3b64c':'#b8402a',.5);
  if(deco==='horns')s+=f3P('M28.4 7.4 L25 5.6 L24.4 1.6 L27 4.4 L29.4 6.2Z','#e9dfc6',.5)+f3P('M35.6 7.4 L39 5.6 L39.6 1.6 L37 4.4 L34.6 6.2Z','#e9dfc6',.5);
  if(deco==='crown'||t3)s+=f3P('M28.6 6.6 L28.6 4 L30.2 5.4 L32 3 L33.8 5.4 L35.4 4 L35.4 6.6Z',gold,.5);
  s+=`</g>`;
  // Schild (am hinteren Arm, vor dem Körper)
  const SH=f3Shield(w,o);if(SH){s+=rigM('offh')+SH.svg;if(o.cv&&o.side==='p'&&S&&S.crest){const cid=id+'cr';const b=w==='schild'?[12.4,22.8,12.2,19]:[9.6,21.4,14.8,28];
    s+=`<defs><clipPath id="${cid}"><path d="${w==='schild'?'M12.6 23 L24.4 23 L24 32.6 L18.5 41.2 L13 32.6Z':'M9.8 21.6 L24.2 21.6 L23.9 46.2 L17 49.4 L10.1 46.2Z'}"/></clipPath></defs><g clip-path="url(#${cid})"><g transform="translate(${b[0]} ${b[1]}) scale(${b[2]/40} ${b[3]/48})">${crestBody({...S.crest},cid+'b')}</g></g>`+f3P(w==='schild'?'M12.2 22.6 L24.8 22.6 L24.4 32.6 L18.5 41.8 L12.6 32.6Z':'M9.6 21.4 L24.4 21.4 L24.1 46.4 L17 49.6 L9.9 46.4Z','none',.9)}}
  if(!SBR&&SB)s+=rigM('bdg')+SB;
  // vorderer Arm
  const farm=A.t==='plate'||A.t==='m'||A.t==='s'||A.t==='lam'?shade(AC[0],-.12):shade(A.c?AC[0]:cloth,-.1);
  s+=rigM('armU');
  if(o.sling)s+=f3P('M38 22 L44 30 L37 30Z','#ddd6c4',.5);
  s+=f3P('M42 20.4 C40.6 20 39.2 20.6 38.5 21.6 C38.8 24.4 39.3 27.2 39.8 30 C40.9 30.2 42 29.9 42.9 29.4 C43.2 26.4 42.9 23.4 42 20.4Z',farm);
  if(SBR)s+=SB;
  s+=rigM('armF')+f3P('M42.9 29.4 C42 29.9 40.9 30.2 39.8 30 C40.5 32.3 41.4 34.5 42.4 36.6 C43.4 36.6 44.5 36.3 45.4 35.8 C44.7 33.6 43.9 31.4 42.9 29.4Z',farm)+(A.sh?f3P('M41.6 32.6 C42.6 32.3 43.6 32 44.4 31.6 L45.4 35.8 C44.5 36.3 43.4 36.6 42.4 36.6Z',shade(AC[0],.05),.5):'');
  // Waffe + Hand
  s+=rigM(/bogen/.test(w)?'offh':'weap');
  s+=o.ladle&&typeof f3Ladle==='function'?f3Ladle():f3Weapon(w);
  const LEGW=WEAPONS[o.weapon]&&WEAPONS[o.weapon].legendary,tp=F3WTIP[w];
  if(LEGW&&tp)s+=`<circle cx="${tp[0]}" cy="${tp[1]}" r="5" fill="#ffd36a" opacity=".28"/><path d="M${tp[0]} ${tp[1]-4} L${tp[0]+.9} ${tp[1]-.9} L${tp[0]+4} ${tp[1]} L${tp[0]+.9} ${tp[1]+.9} L${tp[0]} ${tp[1]+4} L${tp[0]-.9} ${tp[1]+.9} L${tp[0]-4} ${tp[1]} L${tp[0]-.9} ${tp[1]-.9}Z" fill="#fff3c4"/>`;
  s+=weapFX(o);
  const[hx,hy]=F3H;if(/bogen/.test(w))s+=rigM('weap');s+=f3P(`M${hx-1.6} ${hy-1.4} L${hx+1.6} ${hy-1.8} L${hx+1.8} ${hy+1} L${hx-1.4} ${hy+1.4}Z`,skin[0],.6);
  if(typeof figExtras==='function'){if(FIGRIG){if(o.apron)s+=rigM('apr')+figExtras({apron:o.apron});if(o.scarf)s+=rigM('hd2')+figExtras({scarf:o.scarf})}else s+=figExtras(o)}
  const shadow=`<ellipse cx="32" cy="61.2" rx="11" ry="1.8" fill="#000" opacity=".45"/>`;
  return `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">${defs.replace(/F3(HATCH|MAIL|QUILT|SCALE|LAM|FUR|STEEL|SKIN)/g,id+'$1')}${bg}${bare?shadow:''}<g${raceTransform(o.race)}>${s.replace(/F3(HATCH|MAIL|QUILT|SCALE|LAM|FUR|STEEL|SKIN)/g,id+'$1')}</g>${o.side==='p'&&!bare?badgeSVG(o.job||'rekrut'):''}</svg>`;
}
Object.assign(WTIP,F3WTIP);
const F3BB={"knueppel":[43.6,13,6.6,26.4],"beil":[43.6,15,9.6,24.4],"speer":[42,0.4,9.8,52],"schild":[12.2,14.4,36.9,27.4],"gabel":[42,1.4,10.8,51],"hammer":[43.6,11.8,11,27.6],"langschwert":[40.6,8.4,9.5,33],"bogen":[15.2,8.6,6.2,43.4],"armbrust":[23,27,26.6,16],"dolch":[42,24.8,5.1,14.2],"saebel":[41.2,9.4,9.2,30],"zweihaender":[39.2,1.4,12.3,44.6],"streitaxt":[42.8,3.8,14,42.6],"flegel":[43.6,8.8,13.2,30.6],"picke":[41.2,12.8,15,26.6],"glefe":[42,-1.6,11.2,54],"langbogen":[14,3,7.4,56],"schleuder":[44.2,37.4,5,12.6],"wurfspeer":[43,4.4,10.5,40],"turmschild":[7.6,14.4,41.5,37.4]};
function weaponIcon3(k){const b=F3BB[k];if(!b)return null;const sz=Math.max(b[2],b[3])+2,cx=b[0]+b[2]/2,cy=b[1]+b[3]/2;const sh=f3Shield(k,{});
  return `<svg viewBox="${(cx-sz/2).toFixed(1)} ${(cy-sz/2).toFixed(1)} ${sz.toFixed(1)} ${sz.toFixed(1)}" xmlns="http://www.w3.org/2000/svg"><defs><pattern id="F3HATCH" width="2.2" height="2.2" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><line x1="0" y1="0" x2="0" y2="2.2" stroke="${INK}" stroke-width=".55" opacity=".5"/></pattern></defs>${sh?sh.svg:''}${f3Weapon(k)}</svg>`}

/* v41: Tiere im Holzschnitt-Stil */
function beastSVG3(o,id,bg,bgDef){
  const k=o.foe==='sumpfschleicher'?'echse':o.foe==='rudelfuehrer'?'alt':lookW(o.weapon)==='biss'?'wolf':null;if(!k)return null;
  const P=(d,f,w)=>`<path d="${d}" fill="${f}" stroke="${INK}" stroke-width="${w==null?.7:w}" stroke-linejoin="miter"/>`;
  const H=`url(#${id}bh)`;
  const defs=`<defs>${bgDef}<pattern id="${id}bh" width="2.2" height="2.2" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><line x1="0" y1="0" x2="0" y2="2.2" stroke="${INK}" stroke-width=".55" opacity=".55"/></pattern><pattern id="${id}bs" width="2.6" height="2" patternUnits="userSpaceOnUse"><path d="M0 0 Q1.3 2 2.6 0" stroke="${INK}" stroke-width=".35" fill="none" opacity=".7"/></pattern></defs>`;
  let s='';
  if(k==='echse'){const c='#6f8a5a',d='#2f4128';
    // v70.2: Echse mit runden Formen, erhobenem Kopf und Rückenstacheln
    s+=rigM('lf1')+P('M16 47 C13.6 49 12 51.6 11 54.6 L14.4 55.4 C15.4 52.8 17 50.6 19 49Z',d)+rigM('lf2')+P('M41 47 C40.2 50 39.8 53 40 56 L43.4 56 C43.4 53.2 43.8 50.6 44.6 48Z',d);
    const bd='M2 52 C6 50.8 10 48.8 14 46.4 C19 43.4 25 41.6 32 41.4 C38 41.2 43 41.6 47 43 C49.4 41.4 52 40.4 55 40.6 C58.6 40.8 61.6 42 63 44.2 C62.6 46 60.6 47.2 58 47.6 L53.6 48 C50.6 49.8 47 51.4 43 52 C36 53 28 53 22 52 C17 51.2 12 51.4 7 53.4 C5 54.2 3 53.6 2 52Z';
    s+=rigM('body')+[[18,44.4],[23,42.8],[28,41.9],[33,41.4],[38,41.3],[43,41.8]].map(([x,y],i)=>P(`M${x-2} ${y+.6} C${x-1} ${y-1.6} ${x} ${y-3.2} ${x+.6} ${y-4.2} C${x+1} ${y-2.6} ${x+1.6} ${y-1} ${x+2.4} ${y+.4}Z`,i%2?'#7a3322':'#9a4430',.5)).join('');
    s+=P(bd,c,.8)+P(bd,`url(#${id}bs)`,0);
    s+=P('M14 49.6 C19 51.6 26 52.4 34 52.4 C40 52.2 45 51.2 49.6 49.6 C47 51.2 45 51.6 43 52 C36 53 28 53 22 52 C18.6 51.4 16 50.8 14 49.6Z',H,0);
    s+=P('M47 43.2 C50 42.4 53 42.6 55 43.6 C52.6 44 50 44.4 47.6 45Z','#8fa874',.3);
    s+=rigM('ln1')+P('M20 50.4 C18.6 53 17.6 55.4 17.2 57.6 L21 58 C21.6 55.8 22.6 53.6 24 51.6Z',c)+`<path d="M16.6 57.8 l-1 .9 M18.4 58 l-.4 1.1 M20.2 58 l.3 1.1" stroke="#e8e0c8" stroke-width=".45"/>`+rigM('ln2')+P('M46 50 C46.4 52.6 46.6 55 46.4 57.4 L50 57.6 C50.2 55 50 52.4 49.4 49.4Z',c);
    s+=`<path d="M45.8 57.6 l-.8 1 M47.8 57.8 v1.1 M49.6 57.8 l.6 1" stroke="#e8e0c8" stroke-width=".45"/>`;
    s+=rigM('body2')+`<ellipse cx="56.6" cy="42.9" rx="1.2" ry=".8" fill="#e8d84a"/><ellipse cx="56.6" cy="42.9" rx="2.4" ry="1.5" fill="#e8d84a" opacity=".2"/><path d="M56.7 42.3 v1.2" stroke="${INK}" stroke-width=".5"/><path d="M63 44.2 C60 45.2 57.4 45.8 54.6 46.2" stroke="${INK}" stroke-width=".55" fill="none"/><path d="M56 46 l.5 .9 l.5 -.9 l.5 .9 l.5 -.9 l.5 .8 l.5 -.8 l.5 .7" stroke="#efe7d2" stroke-width=".45" fill="none"/><circle cx="62" cy="43.4" r=".35" fill="${INK}"/>`;
  }else{const alt=k==='alt',c=alt?'#46484b':'#7d776b',d=alt?'#1b1c1e':'#3b3731',lt=alt?'#6a6c6e':'#a59d8c',eye=alt?'#e0402a':'#e8c84a';
    const foot=x=>`<ellipse cx="${x}" cy="59.4" rx="2.4" ry=".9" fill="${d}" stroke="${INK}" stroke-width=".4"/>`;
    // v70: Wolf geduckt, runde Formen, buschiger Schwanz
    s+=rigM('tail')+P('M14 34 C8 35.6 4.6 40 3 45.6 C5 44.6 7 44.8 8.4 43.6 C9.6 42.4 11.4 41 13.6 39.8Z',c)+P('M3 45.6 C5 44.6 7 44.8 8.4 43.6 C7 43.4 5.6 43.8 4.4 44.2Z',lt,.4);
    s+=rigM('lf1')+P('M18 42 C16.6 46 17.6 50 19.4 53 L18.6 59.4 L22 59.4 L22.4 52.4 C21.6 49 22 45.6 22.6 43Z',d)+rigM('lf2')+P('M38 43 C38.6 48 38.4 54 38 59.4 L41.2 59.4 C41.6 54 41.8 48 41.6 43Z',d);
    const body='M13 35 C16 30.4 22 29 30 29.4 C36 29.6 40 28 44 26 C47.4 28 49 31.6 48 36 C47 40.6 44.4 44.6 40 46 C33 47 26 46.8 21 45.6 C16.6 44.6 13 41.4 12.4 37.6 C12.4 36.6 12.6 35.8 13 35Z';
    s+=rigM('body')+P(body,c,.8)+P('M14 41 C17 44.4 22 45.8 30 46.4 C35 46.6 40 46 44 43.6 C42.6 44.8 41.4 45.6 40 46 C33 47 26 46.8 21 45.6 C17 44.6 14.6 42.8 14 41Z',H,0);
    s+=`<path d="M16 33 l2 -2.6 l1 2 l2 -2.8 l1.2 2 l2.2 -2.6 l1 2 l2.4 -2.4 l1 2 l2.6 -2.4 l1 2 l2.6 -2.2 l1 2 l3 -2.6" stroke="${INK}" stroke-width=".55" fill="${d}" fill-opacity=".5" stroke-linejoin="round"/>`;
    s+=P('M44 35 C46.4 39.4 45.8 43.6 43 46 C44.2 42.6 44.4 39 44 35Z',lt,.4);
    s+=rigM('ln1')+P('M23.4 43.4 C22 47 23 50.6 25 53.2 L24.2 59.4 L28 59.4 L28.4 52.6 C27.6 49.6 28.2 46.4 29 44.4Z',c)+foot(26.4)+rigM('ln2')+P('M42.4 42 C43.4 47.4 43.4 53.4 42.8 59.4 L46.4 59.4 C46.8 53.4 47 47 46.6 41.2Z',c);
    s+=foot(44.8);
    if(alt)s+=rigM('body2')+`<path d="M30 33 L35 38 M32 32.4 L36.4 36.6" stroke="#b9b2a8" stroke-width=".6"/>`;
    s+=rigM('head')+P('M49.6 22.4 L49.6 15 L52.8 20.4Z',d,.6);
    s+=P('M42 30 C44 25.6 47.6 22.4 51.4 21.4 L52.4 15.4 L55.2 20.6 C57.6 21.4 59.6 23 61 25.6 L63 27.6 C62.6 29 61.4 29.8 59.8 30 L56 30.6 C54 32.6 51.4 34.2 48 35 C45.4 34.2 43.4 32.4 42 30Z',c,.8);
    s+=P('M53 31 L56 30.6 L59.8 30 C61.4 29.8 62.6 29 63 27.6 L58.4 28.4 L54 29.2Z',H,0)+P('M52.8 17 L54.4 20.2 L53 19.8Z',lt,0);
    s+=`<ellipse cx="55.6" cy="23.8" rx="1.3" ry=".8" fill="${eye}"/><ellipse cx="55.6" cy="23.8" rx="2.6" ry="1.8" fill="${eye}" opacity=".22"/><circle cx="55.9" cy="23.8" r=".35" fill="#111"/>`;
    s+=`<path d="M63 27.6 L56.4 29.2" stroke="${INK}" stroke-width=".6"/><path d="M57 29 l.5 1 l.5 -1 M59.4 28.5 l.5 1 l.5 -1" stroke="#efe7d2" stroke-width=".5" fill="none"/><ellipse cx="62.4" cy="26.6" rx=".9" ry=".7" fill="${INK}"/>`;
    if(alt)s+=`<path d="M51 21 L53.4 25.4" stroke="#b9b2a8" stroke-width=".5"/>`;
  }
  return `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">${defs}${bg}${s}</svg>`;
}
