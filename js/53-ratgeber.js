'use strict';
/* Sold und Stahl – Ratgeber im Lager (Teil 53, v69)
   Vorschlag 10 der Tiefenanalyse: Stille Systeme werden sichtbar. Eine Tafel oben in der Kompanie
   (und ein Knopf auf der Weltkarte) meldet offene Möglichkeiten: Talentpunkte, bezahlbare Ausbauten,
   Leute auf der Bank, freie Plätze, Glutmale mit Beute, ruhendes Gold.
   Nur Hinweise, kein Druck: jeder Hinweis lässt sich wegklicken und kommt erst wieder,
   wenn sich an der Lage etwas ändert. Spätere Teile hängen eigene Hinweise über ratQuelle53() an. */

/** Stellschrauben (Ratgeber). */
const RAT={
  bankAbstand:4,     // Bank-Hinweis, wenn jemand so viele Stufen unter dem Einsatz-Schnitt liegt
  goldTage:30,       // Gold gilt als „ruhend“ ab so vielen Tagen Sold
  verletztAnteil:.5, // Hinweis auf Rasten unter 50 % Leben
  max:8,             // höchstens so viele Hinweise auf einmal
  sofort:3,          // so viele stehen offen, der Rest hinter „weitere Hinweise“
};
const RAT_QUELLEN=[];
/** Hängt eine Hinweis-Quelle an. fn liefert ein Array von {k,sym,txt,knopf,tu}. k ist eindeutig, tu() führt hin. */
function ratQuelle53(fn){RAT_QUELLEN.push(fn)}

function ratZuSoeldner(id,tab){campSel=id;sheetTab=tab||'werte';sheetAnim=true;campTab='kompanie';campAnim=true;showView('camp');
  setTimeout(()=>{const el=document.querySelector('#view-camp .sheet');if(el)el.scrollIntoView({block:'start',behavior:'smooth'})},60)}
function ratZuTab(t){campTab=t;campAnim=true;showView('camp')}

/* ---------- Eingebaute Hinweise ---------- */
ratQuelle53(()=>{const o=[];
  const tp=S.roster.filter(m=>(m.tp||0)>0&&availableCount(m)>0),pt=S.roster.filter(m=>m.points>0);
  const liste=(l,f)=>l.slice(0,3).map(m=>`<b>${esc(m.name.split(' ')[0])}</b> ${f(m)}`).join(', ')+(l.length>3?` und ${l.length-3} weitere`:'');
  if(tp.length)o.push({k:'tp-'+tp.map(m=>m.id+'.'+m.tp).join('-'),sym:'✦',txt:`Talentpunkte offen: ${liste(tp,m=>m.tp)}.`,knopf:'Talentbaum',tu:()=>{ratZuSoeldner(tp[0].id,'werte');setTimeout(()=>openTree(tp[0].id),50)}});
  if(pt.length)o.push({k:'pt-'+pt.map(m=>m.id+'.'+m.points).join('-'),sym:'▲',txt:`Steigerungen zu verteilen: ${liste(pt,m=>m.points)}.`,knopf:'Werte',tu:()=>ratZuSoeldner(pt[0].id,'werte')});
  return o});
ratQuelle53(()=>{const o=[];const dep=S.roster.filter(m=>m.deployed),bank=S.roster.filter(m=>!m.deployed);
  if(dep.length<MAX_DEP&&bank.length)o.push({k:'platz-'+dep.length+'-'+bank.length,sym:'⚔',txt:`Im Einsatz ${MAX_DEP-dep.length===1?'ist ein Platz':'sind '+(MAX_DEP-dep.length)+' Plätze'} frei, ${bank.length} ${bank.length===1?'wartet':'warten'} im Tross.`,knopf:'Kompanie',tu:()=>ratZuTab('kompanie')});
  if(dep.length){const sch=dep.reduce((a,m)=>a+(m.lvl||1),0)/dep.length;
    for(const m of bank){const lehr=typeof lehrPaar56==='function'&&lehrPaar56(m).length>0;if((m.lvl||1)<=sch-RAT.bankAbstand)o.push({k:'bank-'+m.id+'-'+m.lvl,sym:'☖',txt:`<b>${esc(m.name)}</b> (Stufe ${m.lvl||1}) sitzt im Tross und holt nicht auf.${lehr?' Bei einem Veteranen in die Lehre, lernt er auch im Tross mit.':''}`,knopf:lehr?'Lehrmeister':'Ansehen',tu:()=>{ratZuSoeldner(m.id,'werte');if(lehr)setTimeout(()=>lehrWaehlen(m.id),60)}})}}
  const ang=dep.filter(m=>m.hp<m.hpMax*RAT.verletztAnteil);if(ang.length)o.push({k:'wund-'+ang.map(m=>m.id).join('.'),sym:'✚',txt:`${ang.map(m=>'<b>'+esc(m.name)+'</b>').join(', ')} ${ang.length===1?'ist':'sind'} angeschlagen. Rasten heilt.`,knopf:'Kompanie',tu:()=>ratZuTab('kompanie')});
  return o});
ratQuelle53(()=>{const o=[];if(typeof UPG!=='object')return o;ensureCamp();
  const offen=Object.keys(UPG).filter(k=>lvlU(k)<3).map(k=>({k,c:UPG_COST[lvlU(k)]})).sort((a,b)=>a.c-b.c);
  const geht=offen.filter(x=>S.gold>=x.c);
  if(geht.length){const T=townHere(),hier=T&&hasG(T,'wagner');
    o.push({k:'upg-'+geht.map(x=>x.k+lvlU(x.k)).join('.'),sym:'⚒',txt:`${geht.length} Ausbau${geht.length>1?'ten':''} am Tross bezahlbar (${geht.map(x=>UPG[x.k].name).slice(0,3).join(', ')}${geht.length>3?' …':''}).${hier?'':' Bauen geht in Orten mit Wagnerei.'}`,knopf:hier?'Ausbauen':'Ansehen',tu:()=>ratZuTab('lager')})}
  return o});
ratQuelle53(()=>{const o=[];try{if(typeof legBesitz51==='function'){const lp=S.roster.filter(m=>!m.deployed&&(legDef51(m.weapon)||legDef51(m.armor)));
    for(const m of lp)o.push({k:'legbank-'+m.id+'-'+m.weapon+'-'+m.armor,sym:'★',txt:`<b>${esc(m.name)}</b> trägt Legendäres, kämpft aber nicht mit.`,knopf:'Ansehen',tu:()=>ratZuSoeldner(m.id,'werte')})}
  const ls=(S.stash||[]).filter(it=>{const d=itemDef&&itemDef(it.k);return d&&d.legendary});
  if(ls.length)o.push({k:'legstash-'+ls.length,sym:'★',txt:`${ls.length} legendäre${ls.length>1?'':'s'} Stück${ls.length>1?'e liegen':' liegt'} ungenutzt im Lager.`,knopf:'Zeughaus',tu:()=>ratZuTab('zeughaus')})}catch(e){}
  return o});
ratQuelle53(()=>{const o=[];try{const l=typeof zielListe==='function'?zielListe():[];
  const glut=l.filter(z=>/Glut|Asche/i.test(z.art+' '+z.name));
  if(glut.length&&typeof zeigeZiel==='function'){const z=glut[0];o.push({k:'glut-'+z.c+','+z.r,sym:'✹',txt:`Ein Glutmal wartet: <b>${esc(z.name)}</b>${typeof zielWeg==='function'?' ('+esc(zielWeg(z))+')':''}. Die Beute steht vorab fest.`,knopf:'Zeigen',tu:()=>{showView('world');setTimeout(()=>zeigeZiel(z),80)}})}
  else if(!S.active&&l.length===0)o.push({k:'ziellos-'+S.day,sym:'⚑',txt:'Kein Ziel auf der Karte. Das Anschlagbrett der nächsten Stadt hat Aufträge.',knopf:null})}catch(e){}
  return o});
ratQuelle53(()=>{const o=[];try{const wpd=wagesPerDay();if(wpd>0&&S.gold>=wpd*RAT.goldTage){const tage=Math.floor(S.gold/wpd);
    o.push({k:'gold-'+Math.floor(tage/30),sym:'⛁',txt:`Die Kasse reicht für ${tage} Tage Sold. Gold wirkt erst, wenn es ausgegeben wird: Ausbau, Runenmeister, Ehrenmal${typeof lehenStufe57==='function'?', Lehen':''}.`,knopf:'Stadt',tu:()=>ratZuTab(townHere()?'stadt':'lager')})}}catch(e){}
  return o});

/* ---------- Sammeln und anzeigen ---------- */
/** Alle aktuellen Hinweise, ohne die weggeklickten. */
function ratHinweise(){if(!S||!S.roster)return[];S.rat53=S.rat53||{weg:{}};const out=[];
  for(const q of RAT_QUELLEN){try{for(const h of q()||[])if(h&&h.k&&!S.rat53.weg[h.k])out.push(h)}catch(e){errLog&&errLog('ratgeber',String(e&&e.message||e),'ratHinweise')}}
  return out}
let RAT_AKT=[];
function ratTafel(){const l=ratHinweise();RAT_AKT=l;if(!l.length)return '';const z=l.slice(0,RAT.max);
  const zeile=(h,i)=>`<div class="rat-zeile"><span class="rat-sym">${h.sym||'•'}</span><span class="rat-txt">${h.txt}</span>${h.knopf&&h.tu?`<button type="button" data-rat="${i}">${esc(h.knopf)}</button>`:''}<button type="button" class="rat-weg" data-ratweg="${i}" title="Ausblenden, bis sich etwas ändert" aria-label="Ausblenden">✕</button></div>`;
  const vorn=z.slice(0,RAT.sofort),rest=z.slice(RAT.sofort);
  return `<section class="sec rat53"><div class="sec-head"><h2>Ratgeber</h2><span class="muted">${l.length} Hinweis${l.length>1?'e':''}</span></div>
    <div class="rat-liste">${vorn.map(zeile).join('')}</div>
    ${rest.length?`<details class="rat-mehr"${S.rat53&&S.rat53.auf?' open':''}><summary>${rest.length} weitere Hinweis${rest.length>1?'e':''}</summary><div class="rat-liste">${rest.map((h,i)=>zeile(h,i+RAT.sofort)).join('')}</div></details>`:''}
    ${l.length>z.length?`<p class="hint">… und ${l.length-z.length} weitere.</p>`:''}</section>`}
function ratKlick(root){const d=root.querySelector('.rat-mehr');if(d)d.ontoggle=()=>{S.rat53=S.rat53||{weg:{}};S.rat53.auf=d.open};
  root.querySelectorAll('[data-rat]').forEach(b=>b.onclick=e=>{e.stopPropagation();const h=RAT_AKT[+b.dataset.rat];if(h&&h.tu)h.tu()});
  root.querySelectorAll('[data-ratweg]').forEach(b=>b.onclick=e=>{e.stopPropagation();const h=RAT_AKT[+b.dataset.ratweg];if(!h)return;S.rat53=S.rat53||{weg:{}};S.rat53.weg[h.k]=S.day;
    const n=Object.keys(S.rat53.weg);if(n.length>200)n.slice(0,n.length-200).forEach(k=>delete S.rat53.weg[k]);
    try{save()}catch(err){saveFailed(err,'ratgeber')}if(!$('view-camp').hidden)renderCamp();else renderWorld()})}

const renderCamp__53_vor=renderCamp;
/** Schicht 53: Ratgeber-Tafel oben in der Kompanie, Hinweiszahl am Reiter. */
function renderCamp__53(){const r=renderCamp__53_vor.apply(this,arguments);
  try{const n=ratHinweise().length;const tb=document.querySelector('#view-camp .tab[data-tab="kompanie"]');
    if(campTab==='kompanie'){const pane=document.querySelector('#view-camp .tab-pane');const h=ratTafel();if(pane&&h){pane.insertAdjacentHTML('afterbegin',h);ratKlick(pane.querySelector('.rat53'))}}
    else if(tb&&n&&!tb.querySelector('.rat53b'))tb.insertAdjacentHTML('beforeend',`<span class="badge rat53b" title="Ratgeber: ${n} Hinweise">📜${n}</span>`)}catch(e){errLog&&errLog('ratgeber',String(e&&e.message||e),'renderCamp')}
  return r}
renderCamp=renderCamp__53;

const renderWorld__53_vor=renderWorld;
/** Schicht 53: kleiner Knopf auf der Weltkarte, wenn der Ratgeber etwas weiß. */
function renderWorld__53(){const r=renderWorld__53_vor.apply(this,arguments);
  try{const p=$('wpanel');if(p&&!$('view-world').hidden){const old=p.querySelector('.rat53w');if(old)old.remove();const n=ratHinweise().length;
    if(n){const b=document.createElement('button');b.type='button';b.className='rat53w';b.innerHTML=`📜 Ratgeber: ${n} Hinweis${n>1?'e':''}`;b.onclick=()=>ratZuTab('kompanie');
      const zt=p.querySelector('.ziel-tafel');if(zt)zt.before(b);else{const u=p.querySelector(':scope>.unitcard');if(u)u.after(b);else p.prepend(b)}}}}catch(e){}
  return r}
renderWorld=renderWorld__53;

(function(){const st=document.createElement('style');st.textContent=`
.rat53{border-left:3px solid #c8742c}.rat53 .rat-liste{display:flex;flex-direction:column;gap:.3rem}
.rat-zeile{display:flex;align-items:center;gap:.5rem;padding:.3rem .2rem;border-bottom:1px solid rgba(255,255,255,.05)}
.rat-sym{flex:none;width:1.5rem;text-align:center;color:#f0a64a;font-size:1.05rem}.rat-txt{flex:1;font-size:.92rem}.rat-txt b{color:#e9c46a}
.rat-zeile button{flex:none;font-size:.8rem;padding:.25rem .55rem}.rat-zeile .rat-weg{background:transparent;border-color:transparent;color:#97877b;padding:.25rem .35rem}
.rat-mehr summary{cursor:pointer;color:#c9b8a6;margin:.35rem 0 0;font-size:.88rem}
.rat53w{display:block;width:100%;margin:.35rem 0;text-align:left;border-color:#7a4a22;color:#f0c27a}`;document.head.appendChild(st)})();
