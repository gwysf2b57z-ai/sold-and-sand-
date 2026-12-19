'use strict';
/* Sold und Stahl – Figuren: Ausrüstung und Laufbahn sichtbar (Teil 17, Reihenfolge zählt) */
/* ================= Figuren: Ausrüstung und Laufbahn sichtbar ================= */
const JOBCOL={rekrut:'#5a6164',schildtraeger:'#2f6487',haudegen:'#8c3523',schuetze:'#4a6e34',feldscher:'#a39d86'};
Object.assign(JOBCOL,Object.fromEntries(Object.entries(JOBS).filter(([k,j])=>j.col).map(([k,j])=>[k,j.col])));
function glyphSVG(g,c){
  const s=`stroke="${c}" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round"`,f=`fill="${c}"`;
  return({
    tower:`<path d="M8.5 57 V49.5 H10 V47.5 H11.3 V49.5 H12.7 V47.5 H14 V49.5 H15.5 V57Z" ${f}/>`,
    flag:`<path d="M9 57.5 V46.5" ${s}/><path d="M9.6 47 L16.5 49.3 L9.6 52Z" ${f}/>`,
    spear:`<path d="M8 57 L15 48" ${s}/><path d="M16.5 46 L13.2 47.8 L15.2 49.8Z" ${f}/>`,
    shield:`<path d="M8 47.5 H16 V52 Q16 56 12 58 Q8 56 8 52Z" ${f}/><circle cx="12" cy="52" r="1.3" fill="#13181b"/>`,
    axe:`<path d="M9 57.5 L14 47" ${s}/><path d="M12.5 47.3 Q17.5 47.5 16.7 52.5 L13.2 49.7Z" ${f}/>`,
    swirl:`<path d="M12 52 m-4 0 a4 4 0 1 1 4 4 a2.4 2.4 0 1 1 -1.6 -3.2" ${s}/>`,
    skull:`<circle cx="12" cy="51" r="3.8" ${f}/><rect x="10" y="54" width="4" height="2.8" ${f}/><circle cx="10.6" cy="51" r="1" fill="#13181b"/><circle cx="13.4" cy="51" r="1" fill="#13181b"/>`,
    hammer:`<path d="M12 57.5 V50" ${s}/><rect x="7.8" y="46.8" width="8.4" height="3.8" rx=".8" ${f}/>`,
    eye:`<path d="M7.3 52 Q12 47 16.7 52 Q12 57 7.3 52Z" ${f}/><circle cx="12" cy="52" r="1.6" fill="#13181b"/>`,
    arrows:`<path d="M7.5 56 L15 48.5 M10 57.5 L17 50.5" ${s}/><path d="M15.8 47.6 L13 48.4 L15 50.4Z M17.8 49.6 L15 50.4 L17 52.4Z" ${f}/>`,
    flame:`<path d="M12 57.5 Q7.3 55 9.6 50 Q10.6 52.4 12 52.4 Q10.8 49 13.6 46.3 Q13.6 50 16.2 52.2 Q16.6 56.6 12 57.5Z" ${f}/>`,
    target:`<circle cx="12" cy="52" r="4.6" ${s}/><circle cx="12" cy="52" r="1.6" ${f}/>`,
    cross:`<path d="M12 47 V57 M7 52 H17" stroke="${c}" stroke-width="2.6"/>`,
    leaf:`<path d="M7.8 56.4 Q7.8 47.8 16.4 47.6 Q16.4 56.2 7.8 56.4Z" ${f}/><path d="M8.4 55.8 L14 50" stroke="#13181b" stroke-width=".8"/>`,
    sun:`<circle cx="12" cy="52" r="2.6" ${f}/><path d="M12 46.6 V48 M12 56 V57.4 M6.6 52 H8 M16 52 H17.4 M8.2 48.2 L9.2 49.2 M14.8 54.8 L15.8 55.8 M8.2 55.8 L9.2 54.8 M14.8 49.2 L15.8 48.2" stroke="${c}" stroke-width="1.2"/>`,
    drop:`<path d="M12 46.8 Q16.4 52.4 14.8 55.2 Q12 58.4 9.2 55.2 Q7.6 52.4 12 46.8Z" ${f}/>`,
    crown:`<path d="M7.6 55.6 L7.6 48.8 L10 51.4 L12 47.6 L14 51.4 L16.4 48.8 L16.4 55.6Z" ${f}/>`,
    swords:`<path d="M8 47.5 L16 56.5 M16 47.5 L8 56.5 M9 54 L11 56 M15 54 L13 56" ${s}/>`,
    claw:`<path d="M8 57 Q8.5 50 11 47 Q10 52 10.6 57Z M11.6 57 Q12 50 14.6 47 Q13.6 52 14.2 57Z" ${f}/>`,
    moon:`<path d="M14.4 47.4 A5 5 0 1 0 14.4 56.6 A4 4 0 1 1 14.4 47.4Z" ${f}/>`,
  })[g]||'';
}
/* Erkennungszeichen der fortgeschrittenen Laufbahnen an der Figur (auch auf dem Schlachtfeld) */
function decoSVG(job,slot){
  const J=JOBS[job];if(!J||!J.deco)return'';const c=J.col,hi=shade(c,.35),lo=shade(c,-.45),t3=J.tier===3,gold='#e0b64e';let o='';
  if(slot==='back'){
    if(t3)o+=`<ellipse cx="32" cy="38" rx="21" ry="25" fill="${gold}" opacity=".16"/><ellipse cx="32" cy="38" rx="16" ry="20" fill="${gold}" opacity=".12"/>`;
    if(J.deco==='banner')o+=`<path d="M15 60 L15 4" stroke="${INK}" stroke-width="2.6"/><path d="M15 60 L15 4" stroke="#7a5a32" stroke-width="1.4"/><path d="M15.6 5 H29 L26 10.5 L29 16 H15.6Z" fill="${c}" stroke="${INK}" stroke-width=".9"/><path d="M19 8 L22 11 L19 14" stroke="${hi}" stroke-width="1" fill="none"/>`;
    if(J.deco==='hood')o+=`<path d="M20.5 30 Q19 12 32 9.5 Q45 12 43.5 30 Q38 34 32 34.5 Q26 34 20.5 30Z" fill="${lo}" stroke="${INK}" stroke-width="1"/>`;
  }
  if(slot==='chest'){
    if(J.deco==='sash')o+=`<path d="M22 35 L43 50 L41 52.5 L20.5 37.5Z" fill="${hi}" stroke="${INK}" stroke-width=".8"/>`;
    if(J.deco==='tabard')o+=`<path d="M26 35 H38 L37 53 Q32 55 27 53Z" fill="${c}" stroke="${INK}" stroke-width=".9"/><path d="M32 38 V49 M28.5 42 H35.5" stroke="${gold}" stroke-width="1.6"/>`;
    if(J.deco==='pauld')o+=`<path d="M15.5 37.5 Q16 31.5 23 32 L24.5 37.5 Q20 36 15.5 37.5Z M48.5 37.5 Q48 31.5 41 32 L39.5 37.5 Q44 36 48.5 37.5Z" fill="${c}" stroke="${INK}" stroke-width="1"/><path d="M17 36 Q20 34 23.5 35.3 M47 36 Q44 34 40.5 35.3" stroke="${hi}" stroke-width=".8" fill="none"/>`;
    if(J.deco==='scarf')o+=`<path d="M25 31.5 Q32 35.5 39 31.5 L39.5 34.5 Q32 38.5 24.5 34.5Z" fill="${c}" stroke="${INK}" stroke-width=".8"/><path d="M37 34 L41 44 L38 43.5 L35.5 35Z" fill="${c}" stroke="${INK}" stroke-width=".7"/>`;
    if(t3)o+=`<path d="M19.5 51.5 Q32 55 44.5 51.5" stroke="${gold}" stroke-width="1.2" fill="none"/>`;
  }
  if(slot==='top'){
    if(J.deco==='plume')o+=`<path d="M33 12 Q36 2 44 3 Q40 5 38.5 8 Q42 7 44.5 9 Q38 10 34.5 14Z" fill="${c}" stroke="${INK}" stroke-width=".8"/><path d="M34.5 12 Q38 6 42.5 4.5" stroke="${hi}" stroke-width=".6" fill="none"/>`;
    if(J.deco==='horns')o+=`<path d="M24 17 Q17 15 16.5 6.5 Q20 12 25.5 13.5Z M40 17 Q47 15 47.5 6.5 Q44 12 38.5 13.5Z" fill="#e9dfc6" stroke="${INK}" stroke-width=".9"/>`;
    if(J.deco==='crown'||t3)o+=`<path d="M25.5 13.5 L25.5 8.5 L28.3 11 L32 6.5 L35.7 11 L38.5 8.5 L38.5 13.5Z" fill="${gold}" stroke="${INK}" stroke-width=".8"/><circle cx="32" cy="11.3" r="1" fill="#b8402a"/>`;
  }
  return o;
}

const ARMCOL={nachtharnisch:['#4a4f5a','#1c1f24'],lindwurm:['#6a9a78','#2f4d3a'],kleidung:['#7a5b3d','#4c3825'],wams:['#c2a978','#7f6c4c'],leder:['#8a5530','#4f3019'],kette:['#9aa2a7','#565d62'],platte:['#dfe5e9','#7f8a91'],fell:['#888','#555']};
const INK='#17120d';
function shade(hex,f){const n=parseInt(hex.slice(1,7),16);let r=n>>16,g=n>>8&255,b=n&255;const t=f<0?0:255,p=Math.abs(f);r=Math.round((t-r)*p+r);g=Math.round((t-g)*p+g);b=Math.round((t-b)*p+b);return'#'+((1<<24)+(r<<16)+(g<<8)+b).toString(16).slice(1)}
function weaponSVG(k){
  const wood='#7a5530',st='#cfd6da',o=`stroke="${INK}" stroke-width=".9"`;
  const line=(x1,y1,x2,y2,c,w)=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${INK}" stroke-width="${w+1.6}" stroke-linecap="round"/><line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
  switch(k){
    case 'knueppel':return line(45,48,53,22,wood,3.6)+`<ellipse cx="53.5" cy="20" rx="4.2" ry="5.2" fill="#6a4628" ${o}/><circle cx="52" cy="18" r="1" fill="#aaa"/><circle cx="55" cy="21" r="1" fill="#aaa"/>`;
    case 'beil':return line(44,50,51,16,wood,2.6)+`<path d="M49.5 14 Q58 9 61 12 L60.5 26 Q56 24 51 23 Z" fill="${st}" ${o}/><path d="M60.5 13 L60 25" stroke="#fff" stroke-width=".8" opacity=".7"/>`;
    case 'speer':return line(45,62,51.5,9,wood,2.2)+`<path d="M52 0.5 L55.5 10 L52 12.5 L48.5 9.5 Z" fill="${st}" ${o}/>`;
    case 'schild':return line(45,46,54,15,st,2.6)+line(41,43,49,47,'#c9a24f',2.2)+`<circle cx="16.5" cy="42" r="11.5" fill="#6d4a2b" ${o}/><circle cx="16.5" cy="42" r="9.5" fill="none" stroke="#8a6238" stroke-width="2"/><path d="M5.5 42 H27.5 M16.5 31 V53" stroke="#4f341d" stroke-width="1"/><circle cx="16.5" cy="42" r="3.2" fill="${st}" ${o}/>`;
    case 'gabel':return line(45,62,51,11,wood,2.2)+`<path d="M46 2 V11 Q51 13 56 11 V2 M51 2 V12" stroke="${INK}" stroke-width="3" fill="none"/><path d="M46 2 V11 Q51 13 56 11 V2 M51 2 V12" stroke="${st}" stroke-width="1.5" fill="none"/>`;
    case 'hammer':return line(44,52,51,17,wood,2.6)+`<rect x="44.5" y="10" width="13" height="8.5" rx="1" fill="${st}" ${o}/><path d="M57.5 12 L63 14.2 L57.5 16.5Z" fill="${st}" ${o}/><rect x="44.5" y="10" width="13" height="2.5" fill="#fff" opacity=".35"/>`;
    case 'langschwert':return line(44,52,56,3,'#e6ebee',3)+`<line x1="46" y1="44" x2="55.2" y2="6" stroke="#9aa3a8" stroke-width=".8"/>`+line(38.5,44,49.5,48.5,'#c9a24f',2.6)+`<circle cx="42.3" cy="55" r="2.2" fill="#c9a24f" ${o}/>`;
    case 'bogen':return `<path d="M49 5 Q64 32 49 59" stroke="${INK}" stroke-width="4.4" fill="none" stroke-linecap="round"/><path d="M49 5 Q64 32 49 59" stroke="${wood}" stroke-width="2.6" fill="none" stroke-linecap="round"/><line x1="49" y1="5" x2="49" y2="59" stroke="#e8e2d0" stroke-width=".8"/>`;
    case 'armbrust':return line(33,40,60,38,wood,3.2)+`<path d="M55 28 Q61.5 38.5 55 49" stroke="${INK}" stroke-width="4" fill="none"/><path d="M55 28 Q61.5 38.5 55 49" stroke="${st}" stroke-width="2.2" fill="none"/><line x1="55" y1="28" x2="51" y2="38.5" stroke="#ddd" stroke-width=".7"/><line x1="55" y1="49" x2="51" y2="38.5" stroke="#ddd" stroke-width=".7"/>`;
    default:return weaponSVG2(k);
  }
}
function headSVG(a,id){
  const face=faceSVG(FIGO||{},id,a);
  const h2=headSVG2(a,id,face);if(h2)return h2;
  switch(a){
    case 'kette':return `<path d="M23.5 26 Q23.5 13 32 13 Q40.5 13 40.5 26 L40.5 32 Q32 36 23.5 32 Z" fill="#8f979c" stroke="${INK}" stroke-width="1.1"/><rect x="27" y="20.5" width="10" height="8" rx="2.5" fill="url(#${id}s)"/><circle cx="29.6" cy="23.5" r=".9" fill="${INK}"/><circle cx="34.4" cy="23.5" r=".9" fill="${INK}"/>${coifBeard(FIGO||{})}<path d="M24 20 Q32 8.5 40 20 L40 18 Q32 10 24 18Z" fill="#6f777c" stroke="${INK}" stroke-width=".8"/><rect x="31.1" y="14.5" width="1.8" height="10" fill="#5f666b" stroke="${INK}" stroke-width=".5"/>`;
    case 'platte':return `<path d="M22.5 26 Q22.5 10.5 32 10.5 Q41.5 10.5 41.5 26 Q41.5 32.5 32 33.5 Q22.5 32.5 22.5 26Z" fill="url(#${id}h)" stroke="${INK}" stroke-width="1.2"/><rect x="24.5" y="21" width="15" height="2.6" rx="1" fill="#1d2124"/><path d="M32 12 V33" stroke="#7f8a91" stroke-width="1"/><path d="M33 10.5 Q38 3 42 6 Q38 7 35.5 11" fill="#b8402a" stroke="${INK}" stroke-width=".7"/>`;
    case 'leder':return face+`<path d="M24 23 Q24 13.5 32 13.5 Q40 13.5 40 23 L37.5 20 Q32 17.5 26.5 20Z" fill="#5b371d" stroke="${INK}" stroke-width="1"/>`;
    case 'wams':return face+`<path d="M23 29 Q21 12.5 32 12.5 Q43 12.5 41 29 L38.8 22 Q32 17 25.2 22 Z" fill="#7f6c4c" stroke="${INK}" stroke-width="1"/>`;
    default:return face+hairSVG(FIGO||{});
  }
}
function armorDetail(a){
  const d2=armorDetail2(a);if(d2)return d2;
  switch(a){
    case 'wams':return `<path d="M22 40 Q32 42 42 40 M21 44.5 Q32 46.5 43 44.5" stroke="#7f6c4c" stroke-width="1" fill="none"/><path d="M27 35 V51 M32 34 V52 M37 35 V51" stroke="#9c8762" stroke-width=".6"/>`;
    case 'leder':return `<path d="M23 34 L41 50" stroke="#3a2412" stroke-width="2.6"/><circle cx="32" cy="42" r="1.4" fill="#c9a24f"/><path d="M21 38 Q32 36 43 38" stroke="#5b371d" stroke-width="1" fill="none"/>`;
    case 'kette':return `<g fill="#6a7277">${[37,40.5,44,47.5].map((y,j)=>[23,26.5,30,33.5,37,40.5].map(x=>`<circle cx="${x+(j%2?1.7:0)}" cy="${y}" r=".8"/>`).join('')).join('')}</g>`;
    case 'platte':return `<path d="M25.5 36 Q32 49 38.5 36" stroke="#fff" stroke-opacity=".7" stroke-width="1.4" fill="none"/><path d="M32 33 V51" stroke="#7f8a91" stroke-width="1"/><ellipse cx="20" cy="35.5" rx="5.5" ry="4.5" fill="url(#${''}pl)" stroke="${INK}" stroke-width="1"/><ellipse cx="44" cy="35.5" rx="5.5" ry="4.5" fill="#bcc5cb" stroke="${INK}" stroke-width="1"/>`;
    default:return `<path d="M32 33 V45" stroke="#4f3a27" stroke-width="1"/><path d="M29 34 L32 38 L35 34" stroke="#4f3a27" stroke-width=".8" fill="none"/>`;
  }
}
function badgeSVG(job){
  const c=JOBCOL[job];const g={
    schildtraeger:`<path d="M8 47 H16 V52 Q16 56 12 58 Q8 56 8 52Z" fill="#cfe0ea"/>`,
    haudegen:`<path d="M8 47 L16 57 M16 47 L8 57" stroke="#f0c3b5" stroke-width="2"/>`,
    schuetze:`<path d="M8 57 L16 47 M16 47 L12 47.5 M16 47 L15.5 51" stroke="#d6e8c4" stroke-width="1.8" fill="none"/>`,
    feldscher:`<path d="M12 47 V57 M7 52 H17" stroke="#d8553a" stroke-width="2.6"/>`}[job];
  const G=g||(JOBS[job]&&JOBS[job].glyph?glyphSVG(JOBS[job].glyph,shade(c,.45)):'');
  return G?`<circle cx="12" cy="52" r="8.5" fill="#13181b" stroke="${JOBS[job]&&JOBS[job].tier===3?'#e0b64e':c}" stroke-width="2"/>${G}`:'';
}
let FIGN=0;
function figureSVG(o,bare){
  const jc=o.col||(o.side==='e'?foeCol(o):(JOBCOL[o.job]||JOBCOL.rekrut));
  FIGO=o;const id='f'+[o.side,o.race||'m',o.job||'x',o.weapon,o.armor,bare?1:0,o.bandage?1:0,o.patch?1:0,o.sling?1:0,o.look==null?'':o.look,o.wq||0,o.aq||0,o.worn||0,o.rank||0,o.foe||'',o.cv||0].join('_').replace(/[^a-z0-9_]/gi,'')+'_'+(FIGN=(FIGN+1)%1e6);
  const bgDef=`<radialGradient id="${id}bg" cx=".42" cy=".3" r=".85"><stop offset="0" stop-color="${shade(o.bgcol||jc,.18)}"/><stop offset="1" stop-color="${shade(o.bgcol||jc,-.62)}"/></radialGradient>`;
  const bg=bare?`<ellipse cx="32" cy="61" rx="16" ry="3.4" fill="#000" opacity=".5"/>`:`<rect width="64" height="64" fill="url(#${id}bg)"/><ellipse cx="32" cy="62" rx="22" ry="5" fill="#000" opacity=".3"/>`;
  if(typeof beastSVG3==='function'){const b3=beastSVG3(o,id,bg,bgDef);if(b3)return b3}
  if(o.foe==='sumpfschleicher')return beastSVG(o,id,bg,bgDef);
  if(lookW(o.weapon)==='biss'&&o.foe==='rudelfuehrer')return beastSVG(o,id,bg,bgDef);
  if(lookW(o.weapon)==='biss')return `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><defs>${bgDef}<linearGradient id="${id}w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a7abad"/><stop offset="1" stop-color="#55595c"/></linearGradient></defs>${bg}
    <path d="M44 46 L45 59 L41 59 L40 47 M21 46 L20 59 L16 59 L17 45" fill="#55595c" stroke="${INK}" stroke-width="1.1"/>
    <path d="M9 42 Q13 31 27 31 L40 29 Q45 22 50 22 L53 16 L55 23 Q60 25 61 29.5 L57 32.5 Q52 33.5 50 37 Q48 44 44 46.5 Q32 49 22 46.5 Q14 46 5 52 Q6 46 9 42 Z" fill="url(#${id}w)" stroke="${INK}" stroke-width="1.2"/>
    <path d="M47 22.5 L48.5 15 L51.5 21.5Z" fill="#6c7175" stroke="${INK}" stroke-width=".8"/><circle cx="52.5" cy="27" r="1.4" fill="#f3d36b"/><path d="M61 29.5 L56 31 L58.5 33" stroke="#eee" stroke-width=".9" fill="none"/><path d="M24 33 Q30 36 38 32" stroke="#c4c8ca" stroke-width="1" fill="none" opacity=".6"/></svg>`;
  if(typeof figureSVG3==='function')return figureSVG3(o,bare,id,bg,bgDef,jc);
  const RC=lookSkin(o,raceOf(o));const ac=ARMCOL[o.armor]||ARMCOL[lookA(o.armor)]||ARMCOL.kleidung;const LEGW=WEAPONS[o.weapon]&&WEAPONS[o.weapon].legendary;
  const defs=`<defs>${bgDef}
    <linearGradient id="${id}t" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${shade(ac[0],.25)}"/><stop offset=".55" stop-color="${ac[0]}"/><stop offset="1" stop-color="${ac[1]}"/></linearGradient>
    <linearGradient id="${id}c" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${shade(jc,.12)}"/><stop offset="1" stop-color="${shade(jc,-.5)}"/></linearGradient>
    <linearGradient id="${id}h" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f4f7f9"/><stop offset="1" stop-color="#7f8a91"/></linearGradient>
    <radialGradient id="${id}s" cx=".4" cy=".35" r=".75"><stop offset="0" stop-color="${RC.skin[0]}"/><stop offset="1" stop-color="${RC.skin[1]}"/></radialGradient></defs>`;
  const cape=o.side==='e'
    ?`<path d="M21 33 Q15 47 15.5 60 L19 57 L22 61 L26 58 L30 61 L34 58 L38 61 L42 57 L45.5 60 Q48 47 43 33 Z" fill="url(#${id}c)" stroke="${INK}" stroke-width="1.1"/>`
    :`<path d="M21 33 Q14.5 47 15.5 60.5 Q24 62.5 32 60.5 Q40 62.5 48.5 60.5 Q49.5 47 43 33 Z" fill="url(#${id}c)" stroke="${INK}" stroke-width="1.1"/><path d="M24 40 Q22 52 23 60 M40 40 Q42 52 41 60" stroke="${shade(jc,-.6)}" stroke-width=".8" fill="none" opacity=".7"/>`;
  const arm=(d,c)=>`<path d="${d}" stroke="${INK}" stroke-width="6.6" stroke-linecap="round" fill="none"/><path d="${d}" stroke="${c}" stroke-width="4.6" stroke-linecap="round" fill="none"/>`;
  return `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">${defs}${bg}<g${raceTransform(o.race)}>${decoSVG(o.job,'back')}${foeDeco(o,'back')}${cape}${foeDeco(o,'cape')}
    <path d="M24.5 50 L23.5 59 L29.5 59 L30 50Z M34 50 L34.5 59 L40.5 59 L39.5 50Z" fill="#3a3128" stroke="${INK}" stroke-width="1.1"/>
    <path d="M22.5 58 H30.5 V61.5 H21.5Z M33.5 58 H41.5 L42.5 61.5 H33.5Z" fill="#241b13" stroke="${INK}" stroke-width=".9"/>
    ${arm('M21.5 36.5 Q15.5 42 17.5 49',ac[1])}<circle cx="17.5" cy="49.5" r="2.3" fill="url(#${id}s)" stroke="${INK}" stroke-width=".9"/>
    <path d="M21 35 Q32 29 43 35 L45 52 Q32 55.5 19 52 Z" fill="url(#${id}t)" stroke="${INK}" stroke-width="1.3"/>
    ${armorDetail(lookA(o.armor)).replace('url(#pl)',`url(#${id}h)`)}
    <path d="M19.8 47 Q32 50 44.3 47 L44.6 50 Q32 53.3 19.5 50Z" fill="#3b2614" stroke="${INK}" stroke-width=".8"/><rect x="30.3" y="48.3" width="3.4" height="3" fill="#c9a24f" stroke="${INK}" stroke-width=".5"/>
    ${decoSVG(o.job,'chest')}${foeDeco(o,'chest')}${bodyFX(o,id)}
    ${arm('M42.5 36.5 Q47.5 41 45.5 47',ac[0])}
    <path d="M29 30.5 Q32 33 35 30.5 L35 33 Q32 34.5 29 33Z" fill="${shade(RC.skin[1],-.05)}"/>
    ${headSVG(lookA(o.armor),id)}${raceSVG(o.race,lookA(o.armor),id)}${foeDeco(o,'face')}${decoSVG(o.job,'top')}${foeDeco(o,'top')}
    ${o.patch&&lookA(o.armor)!=='platte'?`<circle cx="29.4" cy="24.2" r="2.1" fill="#111" stroke="${INK}" stroke-width=".5"/><path d="M24.6 21.5 L39.4 26.5" stroke="#111" stroke-width=".9"/>`:''}
    ${o.bandage?`<path d="M24.6 19.2 Q32 16.6 39.4 19.2 L39.4 21.8 Q32 19.2 24.6 21.8Z" fill="#ece6d6" stroke="${INK}" stroke-width=".6"/><circle cx="36" cy="20" r="1.2" fill="#b3301e"/><path d="M22 41 L42 45" stroke="#ece6d6" stroke-width="2.4"/><path d="M22 41 L42 45" stroke="${INK}" stroke-width=".4" stroke-dasharray="2 2"/>`:''}
    ${o.sling?`<path d="M23 36 L41 47 L27 47 Z" fill="#ddd6c4" stroke="${INK}" stroke-width=".7"/>`:''}
    ${weaponSVG(lookW(o.weapon))}${o.cv?shieldCrest(o):''}${weapFX(o)}${LEGW?`<circle cx="52" cy="14" r="6" fill="#ffd36a" opacity=".28"/><path d="M52 9 L53 13 L57 14 L53 15 L52 19 L51 15 L47 14 L51 13Z" fill="#fff3c4"/>`:''}<circle cx="45.5" cy="47.5" r="2.4" fill="url(#${id}s)" stroke="${INK}" stroke-width=".9"/>
    </g>${o.side==='p'&&!bare?badgeSVG(o.job||'rekrut'):''}</svg>`;
}
