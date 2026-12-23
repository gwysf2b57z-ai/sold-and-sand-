'use strict';
/* Sold und Stahl – Aufstiegs-Karten (Teil 60, v70)
   Beim Vergeben einer Steigerung liegen drei verdeckte Karten aus, die sich nacheinander umdrehen.
   Jede Karte ist eine Steigerung mit gewürfelter Stärke (gewöhnlich, gut, selten); der Spieler nimmt eine.
   - Balance: „gut“ entspricht genau dem bisherigen festen Punkt (PERKS). Die Anteile sind so gewählt,
     dass selbst wer immer die stärkste Karte nimmt im Mittel nur etwa einen festen Punkt bekommt
     (akErwartung, geprüft in dev/aufstiegskarten.test.js). Spannung aus Streuung und Wahl, nicht aus mehr Macht.
   - Gewichtung nach Spielweise: Wer eine Fernwaffe führt, zieht eher Fernkampf, Abwehr F und Initiative.
   - Die Karten ersetzen in der Oberfläche die sechs festen Knöpfe (Bogen js/21, Kampfergebnis js/24),
     damit die feste Wahl nicht als sichere Alternative die Streuung aushebelt. PERKS bleibt unverändert
     bestehen (Kampagnen-Bot dev/kampagne.js, ältere Pfade).
   - Gezogene Karten werden am Söldner gemerkt (m.akarten), „Später“ schließt ohne Verlust.
   Nur Gewinn, kein Verlust: nichts hier nimmt dem Spieler etwas weg. */

/** Stellschrauben der Aufstiegs-Karten. */
const AK_CFG={
  karten:3,
  /** Anteil je Seltenheit: gewöhnlich, gut, selten. */
  anteil:[.68,.26,.06],
  /** Wert je Steigerung und Seltenheit. Die mittlere Spalte ist der bisherige feste Punkt (PERKS). */
  werte:{hp:[6,9,14],ms:[4,6,9],rs:[4,6,9],md:[3,5,8],rd:[3,5,8],init:[6,9,14]},
  /** Ziehgewichte nach Spielweise. */
  gewNah:{ms:3,md:2,hp:2,init:1,rd:.7,rs:.3},
  gewFern:{rs:3,rd:2,init:1.5,hp:1,md:.7,ms:.3},
  /** Zeitpunkte (ms) des Umdrehens der Karten, Vorglühen einer seltenen Karte, Pause nach der Wahl. */
  takt:[450,950,1650],vorglut:420,nachWahl:750,
};
const AK_SELT=[{n:'Gewöhnlich',k:'g0'},{n:'Gut',k:'g1'},{n:'Selten',k:'g2'}];
/** Anzeige je Steigerung: Wertname und Kartentitel je Seltenheit. */
const AK_TXT={
  hp:{n:'Leben',t:['Zäh','Hartes Fleisch','Bärennatur'],s:'♥'},
  ms:{n:'Nahkampf',t:['Geübter Hieb','Sichere Klinge','Schlächterhand'],s:'⚔'},
  rs:{n:'Fernkampf',t:['Ruhige Hand','Gutes Auge','Falkenblick'],s:'➶'},
  md:{n:'Abwehr Nahkampf',t:['Fester Stand','Guter Schild','Eisenwall'],s:'⛨'},
  rd:{n:'Abwehr Fernkampf',t:['Geduckt','Deckung gesucht','Pfeilfest'],s:'◈'},
  init:{n:'Initiative',t:['Wach','Flinker Fuß','Wolfsinstinkt'],s:'⚡'},
};
/** Zustand: Rückruf des Kampfergebnisses, Zähler gewählter Karten (für die Sog-Messung). */
const AK={again:null,gewaehlt:0,selten:0,lauf:null};

/** Fernkämpfer? (gleiche Regel wie der Kampagnen-Bot) */
function akFern(m){try{return !!(WEAPONS[m.weapon]&&WEAPONS[m.weapon].ranged)}catch(e){return false}}
/** Ziehgewichte für einen Söldner. */
function akGewichte(m){return akFern(m)?AK_CFG.gewFern:AK_CFG.gewNah}
/** Seltenheit würfeln (0..2). */
function akSeltenheit(rnd){const x=rnd();let a=0;for(let i=0;i<AK_CFG.anteil.length;i++){a+=AK_CFG.anteil[i];if(x<a)return i}return 0}
/** Zieht drei verschiedene Steigerungen (gewichtet) mit gewürfelter Seltenheit. rnd ist einspritzbar. */
function akZiehe(m,rnd){rnd=rnd||Math.random;const g={...akGewichte(m)};const out=[];
  for(let n=0;n<AK_CFG.karten;n++){const ks=Object.keys(g).filter(k=>AK_CFG.werte[k]);if(!ks.length)break;
    const sum=ks.reduce((a,k)=>a+g[k],0);let x=rnd()*sum,k=ks[ks.length-1];for(const kk of ks){x-=g[kk];if(x<0){k=kk;break}}
    delete g[k];const r=akSeltenheit(rnd);out.push({k,r,v:AK_CFG.werte[k][r]})}
  return out}
/** Stärke einer Karte relativ zum bisherigen festen Punkt (1 = genau so viel). */
function akNorm(c){return c.v/AK_CFG.werte[c.k][1]}
/** Exakter Erwartungswert der gewählten Karte (in festen Punkten) über alle möglichen Ziehungen.
    wahl(karten) gibt den Index der genommenen Karte; Standard: stets die stärkste. */
function akErwartung(m,wahl){wahl=wahl||(cs=>{let b=0;cs.forEach((c,i)=>{if(akNorm(c)>akNorm(cs[b]))b=i});return b});
  let ev=0;const P=AK_CFG.anteil;
  const geh=(g,cs,p)=>{if(cs.length===AK_CFG.karten){ev+=p*akNorm(cs[wahl(cs)]);return}
    const ks=Object.keys(g),sum=ks.reduce((a,k)=>a+g[k],0);
    ks.forEach(k=>{const g2={...g};delete g2[k];P.forEach((pr,r)=>{if(pr>0)geh(g2,[...cs,{k,r,v:AK_CFG.werte[k][r]}],p*g[k]/sum*pr)})})};
  geh({...akGewichte(m)},[],1);return ev}
/** Wendet eine Karte an (wie PERKS: Leben hebt auch die aktuellen Lebenspunkte). */
function akWende(m,c){const v=c.v;if(c.k==='hp'){m.hpMax+=v;m.hp+=v}else m[c.k]=(m[c.k]||0)+v}
/** Karten eines Söldners (einmal gezogen, bleiben bis zur Wahl liegen; repariert Altstände). */
function akKarten(m){const ok=Array.isArray(m.akarten)&&m.akarten.length===AK_CFG.karten&&m.akarten.every(c=>c&&AK_CFG.werte[c.k]&&c.r>=0&&c.r<=2);
  if(!ok){m.akarten=akZiehe(m);try{save()}catch(e){saveFailed(e,'Aufstiegs-Karten')}}
  m.akarten.forEach(c=>c.v=AK_CFG.werte[c.k][c.r]);return m.akarten}
/** Grundwert vor der Steigerung (für die Anzeige „alt → neu“). */
function akAlt(m,k){return k==='hp'?m.hpMax:(m[k]||0)}

/* ---------- Oberfläche ---------- */
(function(){const st=document.createElement('style');st.id='ak60-css';st.textContent=`
.ak-start{display:flex;align-items:center;justify-content:center;gap:.5rem;font-weight:700;letter-spacing:.03em}
.ak-start .ak-mini{display:inline-flex;gap:3px}
.ak-start .ak-mini i{width:11px;height:15px;border-radius:2px;border:1px solid #ffd9b0;background:repeating-linear-gradient(135deg,#5a2a10 0 3px,#7a3a16 3px 6px);display:inline-block}
.ak-layer{position:fixed;inset:0;z-index:80;display:grid;place-items:center;padding:max(14px,env(safe-area-inset-top,0px)) 12px 14px;background:radial-gradient(ellipse at 50% 40%,rgba(40,16,6,.72),rgba(4,4,5,.94));backdrop-filter:blur(3px);-webkit-backdrop-filter:blur(3px)}
.ak-box{width:min(640px,100%);max-height:100%;overflow:auto;background:linear-gradient(180deg,#1b1411,#100c0b);border:1px solid #5a3a22;border-radius:8px;box-shadow:0 0 40px rgba(224,98,47,.18),inset 0 1px 0 rgba(255,170,100,.08);padding:1rem;display:flex;flex-direction:column;gap:.7rem}
.ak-kopf{display:flex;align-items:center;gap:.7rem}
.ak-kopf .ak-pt{flex:0 0 auto;width:54px;height:54px;border-radius:4px;overflow:hidden;border:1px solid #5a3a22;display:grid;place-items:center;background:#0c0a09}
.ak-kopf .ak-pt img,.ak-kopf .ak-pt svg{width:100%;height:100%;object-fit:cover}
.ak-kopf h3{margin:0;font-family:var(--font-display,'UnifrakturMaguntia',serif);font-weight:400;font-size:1.7rem;color:#ffb070;text-shadow:0 0 12px rgba(255,120,40,.45);line-height:1}
.ak-kopf small{display:block;color:#b8a89a;margin-top:.2rem}
.ak-hint{margin:0;color:#d8c8b8;font-size:.9rem;min-height:1.3em}
.ak-karten{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:.6rem}
.ak-k{position:relative;aspect-ratio:3/4.3;min-height:150px;perspective:800px;background:none;border:0;padding:0;cursor:pointer;min-width:0;color:inherit;font:inherit}
.ak-k:disabled{cursor:default}
.ak-k .in{position:absolute;inset:0;transition:transform .6s cubic-bezier(.3,1.35,.5,1);transform-style:preserve-3d}
.ak-k.auf .in{transform:rotateY(180deg)}
.ak-k .f{position:absolute;inset:0;backface-visibility:hidden;-webkit-backface-visibility:hidden;border-radius:6px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:.25rem;padding:.45rem .3rem;text-align:center;border:2px solid #3e3129}
.ak-k .rueck{background:radial-gradient(circle at 50% 45%,#2c1e15,#140f0c 75%),#140f0c;color:#7a5a40;font-family:var(--font-display,'UnifrakturMaguntia',serif);font-size:2.6rem;border-color:#5a3a22;box-shadow:inset 0 0 0 4px #1a1310,inset 0 0 0 5px #4a3020}
.ak-k .rueck small{font-family:inherit;font-size:.6rem;letter-spacing:.12em;text-transform:uppercase;color:#7d6a5a}
.ak-k.vorglut .rueck{animation:akVorglut .42s ease-in 1 forwards}
@keyframes akVorglut{0%{box-shadow:inset 0 0 0 4px #1a1310,inset 0 0 0 5px #4a3020}100%{box-shadow:inset 0 0 0 4px #1a1310,inset 0 0 0 5px #ff8a3d,0 0 22px rgba(255,120,40,.75);color:#ffb070}}
.ak-k .vorn{transform:rotateY(180deg);background:#15110f}
.ak-k .sel{font-size:.62rem;text-transform:uppercase;letter-spacing:.1em;font-weight:700}
.ak-k .sym{font-size:1.4rem;line-height:1;opacity:.85}
.ak-k .wert{font-size:2rem;font-weight:800;line-height:1;font-variant-numeric:tabular-nums}
.ak-k .stat{font-size:.8rem;font-weight:700;line-height:1.15;overflow-wrap:anywhere}
.ak-k .titel{font-family:var(--font-display,'UnifrakturMaguntia',serif);font-size:1rem;color:#d8c8b8;line-height:1.1;overflow-wrap:anywhere}
.ak-k .alt{font-size:.68rem;color:#9a8a7c;font-variant-numeric:tabular-nums}
.ak-k.g0 .vorn{border-color:#5a524c}.ak-k.g0 .sel{color:#a79e97}.ak-k.g0 .wert{color:#e6ddd4}
.ak-k.g1 .vorn{border-color:#d0a24a;box-shadow:inset 0 0 16px rgba(208,162,74,.22)}.ak-k.g1 .sel,.ak-k.g1 .wert{color:#f0c85a}
.ak-k.g2 .vorn{border-color:#ff8a3d;background:radial-gradient(circle at 50% 30%,#4a1f08,#15110f 72%);box-shadow:0 0 18px rgba(255,120,40,.6),inset 0 0 26px rgba(255,140,60,.38)}
.ak-k.g2 .sel,.ak-k.g2 .wert{color:#ffb070;text-shadow:0 0 10px rgba(255,120,40,.7)}
.ak-k.g2.auf .vorn{animation:akGlut 2.2s ease-in-out infinite}
@keyframes akGlut{0%,100%{box-shadow:0 0 14px rgba(255,120,40,.5),inset 0 0 22px rgba(255,140,60,.32)}50%{box-shadow:0 0 28px rgba(255,140,50,.9),inset 0 0 32px rgba(255,160,70,.5)}}
.ak-k.wahlbar:hover .vorn,.ak-k.wahlbar:focus-visible .vorn{outline:2px solid #ffd27a;outline-offset:2px}
.ak-k.genommen{z-index:2}.ak-k.genommen .vorn{outline:3px solid #ffd27a;outline-offset:3px}
.ak-k.weg{opacity:.25;filter:grayscale(.8);transition:opacity .35s,filter .35s}
.ak-fuss{display:flex;justify-content:space-between;align-items:center;gap:.5rem;flex-wrap:wrap}
.ak-fuss small{color:#9a8a7c}
@media (max-width:520px){.ak-box{padding:.75rem}.ak-karten{gap:.4rem}.ak-k{min-height:138px}.ak-k .wert{font-size:1.65rem}.ak-k .titel{font-size:.88rem}.ak-k .stat{font-size:.72rem}.ak-kopf h3{font-size:1.45rem}}
@media (prefers-reduced-motion:reduce){.ak-k .in{transition:none}.ak-k.vorglut .rueck,.ak-k.g2.auf .vorn{animation:none}}
`;document.head.appendChild(st)})();

/** Knopf, der die Karten öffnet (ersetzt die sechs festen Steigerungsknöpfe). */
function akKnopf(m){return `<div class="perk-row"><button class="primary wide ak-start" data-akarte="${m.id}"><span class="ak-mini"><i></i><i></i><i></i></span>Karten aufdecken${m.points>1?` · ${m.points}`:''}</button></div>`}
/** Die bisherige Knopfreihe exakt so, wie js/21 bzw. js/24 sie bauen (zum Ersetzen). */
function akAlteReihe(m,attr){return `<div class="perk-row">${Object.entries(PERKS).map(([k,p])=>attr==='ppk'?`<button data-ppk="${k}" data-id="${m.id}">${p.n}</button>`:`<button data-act="perk" data-k="${k}" data-id="${m.id}">${p.n}</button>`).join('')}</div>`}

const sheetHTML__60_vor=sheetHTML;
/** Schicht 60: Im Charakterbogen öffnet ein Knopf die Aufstiegs-Karten statt sechs fester Knöpfe. */
function sheetHTML__60(m){let h=sheetHTML__60_vor.apply(this,arguments);try{if(m&&m.points>0)h=h.replace(akAlteReihe(m,'act'),akKnopf(m))}catch(e){errLog('Aufstiegs-Karten',e.message,'sheetHTML__60')}return h}
sheetHTML=sheetHTML__60;

const ptsHTML__60_vor=ptsHTML;
/** Schicht 60: Im Kampfergebnis ebenso. */
function ptsHTML__60(){let h=ptsHTML__60_vor.apply(this,arguments);try{S.roster.forEach(m=>{if(m.points>0)h=h.replace(akAlteReihe(m,'ppk'),akKnopf(m))})}catch(e){errLog('Aufstiegs-Karten',e.message,'ptsHTML__60')}return h}
ptsHTML=ptsHTML__60;

const ptsWire__60_vor=ptsWire;
/** Schicht 60: merkt sich, wie das Kampfergebnis neu gezeichnet wird. */
function ptsWire__60(again,back){AK.again=again;return ptsWire__60_vor.apply(this,arguments)}
ptsWire=ptsWire__60;

/** Klang, falls verfügbar. */
function akKlang(k,o){try{if(typeof snd==='function')snd(k,o)}catch(e){errLog('Aufstiegs-Karten',e.message,'akKlang')}}
/** Darf animiert werden? */
function akBewegt(){return !(typeof RM!=='undefined'&&RM)}

/** Schließt die Kartenauslage. */
function akSchliessen(){const L=AK.lauf;AK.lauf=null;if(L)L.timer.forEach(clearTimeout);const el=document.getElementById('ak-layer');if(el)el.remove();document.removeEventListener('keydown',akTaste,true)}
function akTaste(e){if(e.key==='Escape'&&AK.lauf){e.stopPropagation();e.preventDefault();const f=AK.lauf.fertig;akSchliessen();if(f)f()}}

/** Öffnet die Aufstiegs-Karten für Söldner id. fertig() zeichnet danach die aufrufende Ansicht neu. */
function akOeffne(id,fertig){const m=S.roster.find(x=>x.id==id);if(!m||!(m.points>0)){if(fertig)fertig();return}
  akSchliessen();const cs=akKarten(m);
  const pt=(()=>{try{return portOf(m)?ptImg(m):figureSVG(figOf(m),true)}catch(e){return ''}})();
  const karte=(c,i)=>{const T=AK_TXT[c.k],alt=akAlt(m,c.k);
    return `<button class="ak-k ${AK_SELT[c.r].k}" data-aki="${i}" aria-label="Verdeckte Karte ${i+1}"><span class="in">
      <span class="f rueck">✠<small>Aufstieg</small></span>
      <span class="f vorn"><span class="sel">${AK_SELT[c.r].n}</span><span class="sym">${T.s}</span><span class="wert">+${c.v}</span><span class="stat">${T.n}</span><span class="titel">${T.t[c.r]}</span><span class="alt">${alt} → ${alt+c.v}</span></span></span></button>`};
  const el=document.createElement('div');el.id='ak-layer';el.className='ak-layer';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');
  el.innerHTML=`<div class="ak-box"><div class="ak-kopf"><span class="ak-pt">${pt}</span><div><h3>Aufstieg</h3><small>${esc(m.name)} · Stufe ${m.lvl} · ${m.points} Steigerung${m.points>1?'en':''} offen</small></div></div>
    <p class="ak-hint">Drei Karten liegen verdeckt. Eine davon gehört ${esc(m.name)}.</p>
    <div class="ak-karten">${cs.map(karte).join('')}</div>
    <div class="ak-fuss"><small>${akFern(m)?'Fernkämpfer: Schuss und Deckung liegen öfter oben.':'Nahkämpfer: Klinge, Schild und Leben liegen öfter oben.'}</small><button class="ak-spaeter">Später</button></div></div>`;
  document.body.appendChild(el);
  const L=AK.lauf={m,cs,fertig,timer:[],offen:0,fertigGedreht:false,gewaehlt:false};
  const ks=[...el.querySelectorAll('.ak-k')],hint=el.querySelector('.ak-hint');
  const dreh=i=>{const k=ks[i];if(!k||k.classList.contains('auf'))return;k.classList.remove('vorglut');k.classList.add('auf');k.setAttribute('aria-label',`${AK_SELT[cs[i].r].n}: +${cs[i].v} ${AK_TXT[cs[i].k].n}`);L.offen++;
    const r=cs[i].r;akKlang(r===2?'horn':r===1?'muenzen':'klick',{vol:r===2?.8:r===1?.6:1,rate:1+i*.06});
    if(r===2&&akBewegt()&&typeof gsap==='object'){try{gsap.fromTo(k,{scale:1.14},{scale:1,duration:.6,ease:'back.out(2.2)',clearProps:'transform'})}catch(e){errLog('Aufstiegs-Karten',e.message,'gsap')}}
    if(L.offen>=cs.length)alleOffen()};
  const alleOffen=()=>{if(L.fertigGedreht)return;L.fertigGedreht=true;L.timer.forEach(clearTimeout);ks.forEach(k=>{k.classList.add('wahlbar')});
    const best=Math.max(...cs.map(c=>c.r));hint.textContent=best===2?'Glut! Eine seltene Karte. Wähle eine.':'Wähle eine Karte.'};
  const alleDrehen=()=>{for(let i=0;i<ks.length;i++)dreh(i)};
  if(!akBewegt()){alleDrehen()}else{
    akKlang('trommel',{vol:.6});
    AK_CFG.takt.forEach((t,i)=>{if(i>=ks.length)return;
      if(cs[i].r===2)L.timer.push(setTimeout(()=>{if(ks[i]&&!ks[i].classList.contains('auf'))ks[i].classList.add('vorglut')},Math.max(0,t-AK_CFG.vorglut)));
      L.timer.push(setTimeout(()=>dreh(i),t))})}
  ks.forEach((k,i)=>k.onclick=e=>{e.stopPropagation();if(!L.fertigGedreht){alleDrehen();return}if(L.gewaehlt)return;nimm(i)});
  const nimm=i=>{L.gewaehlt=true;const c=cs[i];
    if(m.points>0){akWende(m,c);m.points--;delete m.akarten;AK.gewaehlt++;if(c.r===2)AK.selten++;
      try{if(typeof bioAdd==='function'&&c.r===2)bioAdd(m,`Stufe ${m.lvl}: ${AK_TXT[c.k].t[2]} (+${c.v} ${AK_TXT[c.k].n}).`)}catch(e){errLog('Aufstiegs-Karten',e.message,'bioAdd')}
      try{save()}catch(e){saveFailed(e,'Aufstiegs-Karte')}}
    akKlang('stufe');ks.forEach((k,j)=>{k.disabled=true;k.classList.remove('wahlbar');k.classList.add(j===i?'genommen':'weg')});
    if(akBewegt()&&typeof gsap==='object'){try{gsap.fromTo(ks[i],{y:0,scale:1},{y:-10,scale:1.06,duration:.35,yoyo:true,repeat:1,ease:'power2.out',clearProps:'transform'})}catch(e){errLog('Aufstiegs-Karten',e.message,'gsap')}}
    hint.textContent=`${m.name} erhält ${AK_TXT[c.k].t[c.r]}: +${c.v} ${AK_TXT[c.k].n}.`;
    L.timer.push(setTimeout(()=>{if(AK.lauf!==L)return;if(m.points>0)akOeffne(m.id,fertig);else{akSchliessen();if(fertig)fertig()}},akBewegt()?AK_CFG.nachWahl:120))};
  el.querySelector('.ak-spaeter').onclick=e=>{e.stopPropagation();akSchliessen();if(fertig)fertig()};
  el.addEventListener('click',e=>{if(e.target===el&&!L.fertigGedreht)alleDrehen()});
  document.addEventListener('keydown',akTaste,true)}

/* Ein Lauscher für alle Kartenknöpfe: im Kampfergebnis zeichnet AK.again neu, im Lager renderCamp. */
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-akarte]');if(!b)return;
  e.stopPropagation();e.preventDefault();
  const imOverlay=!!b.closest('#overlay-root');const again=imOverlay?AK.again:null;
  akOeffne(+b.dataset.akarte,()=>{try{if(imOverlay){if(again)again()}else if(typeof renderCamp==='function'&&!$('view-camp').hidden)renderCamp()}catch(err){errLog('Aufstiegs-Karten',err.message,'fertig')}})},true);

/* Sog-Messung: gewählte Aufstiegs-Karten zählen als Belohnungsmoment. */
const _sx60=window.SOG_EXTRA;window.SOG_EXTRA=()=>(_sx60?_sx60():0)+AK.gewaehlt;
