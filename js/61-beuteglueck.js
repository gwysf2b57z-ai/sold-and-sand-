'use strict';
/* Sold und Stahl – Beuteglück (Teil 61, v70)
   Baut auf Teil 47 (Beute verdeckt, Aufdecken per Antippen) auf und macht das Aufdecken zum Höhepunkt:
   - Spannung: Die Karte zittert und glüht vor dem Umdrehen, je seltener desto länger und heller.
     Meisterhafte und legendäre Funde sprühen Glutfunken und haben einen eigenen Klang.
     „Beinahe!“ erscheint, wenn der echte Wert knapp unter der nächsten Seltenheitsschwelle liegt.
   - Glücksfaden: zählt die Siege seit dem letzten meisterhaften oder legendären Fund. Ab einer Schwelle
     steigt die Chance, dass ein Fund zum Meisterstück wird, nach der Obergrenze ist es sicher.
     Gibt nichts dazu, sondern hebt einen vorhandenen Fund an: Dürren werden kürzer, die Summe bleibt ähnlich.
   - Kriegstruhe: selten nach besonders harten Siegen (viele Gegner, hohe Gefahr, Erzfeind, Anführer),
     mit eigenem Öffnen und erhöhter Legendär-Chance.
   Nur Gewinn, kein Verlust: nichts hier nimmt dem Spieler etwas weg. */

/** Stellschrauben für Beuteglück. */
const BG61={
  /** Zitterdauer vor dem Umdrehen in ms je Seltenheit (gewöhnlich, gut, meisterhaft, legendär). */
  spannung:[110,320,620,1050],
  /** Faktor auf die Zitterdauer bei „Alles aufdecken“ (weniger Reibung). */
  eilig:.5,
  /** Wertschwellen aus seltenheit() in Teil 47 (gut ab 500, meisterhaft ab 1500 Gold Wert). */
  schwellen:[500,1500],
  /** „Beinahe!“ ab diesem Anteil der nächsten Schwelle. */
  beinahe:.8,
  /** Glücksfaden: ab so vielen Siegen ohne Meisterfund steigt die Chance … */
  fadenAb:7,
  /** … pro weiterem Sieg um so viel … */
  fadenSchritt:.12,
  /** … und nach so vielen Siegen ist ein Meisterstück sicher. */
  fadenDecke:14,
  /** Qualität, auf die der Glücksfaden einen Fund hebt (q>=2 heißt meisterhaft). */
  fadenQ:2,
  truhe:{
    /** Härtepunkte: ab so vielen Gegnern +1, ab sehrViele +2. */
    viele:6,sehrViele:8,
    /** Gefahr: ab dieser Auftragsstufe oder Gefahrenstufe +1. */
    gefahr:4,
    /** Punkte für einen geschlagenen Erzfeind und für einen gefallenen Anführer. */
    erzfeind:2,anfuehrer:1,
    /** Chance je Härtepunktzahl (Index = Punkte, ab Ende gilt der letzte Wert). */
    chance:[0,0,.2,.5,.85],
    /** Mindestens so viele Siege zwischen zwei Truhen. */
    abstand:6,
    /** Legendär-Chance in der Truhe (sonst ein zweiter guter Fund). */
    leg:.25,
    /** Qualität des Hauptfundes und des Ersatzfundes. */
    q:2,q2:1,
  },
  /** Glutfunken je Seltenheit (meisterhaft, legendär). */
  funken:[0,0,12,24],
};

/** Laufzustand der Anzeige (nicht gespeichert): Karten, die gerade zittern. */
const BGL={warte:new Set()};

/** Gespeicherter Zustand mit Standardwerten (rüstet alte Spielstände nach). */
function bgState(){if(!S.bg61||typeof S.bg61!=='object')S.bg61={};const g=S.bg61;
  for(const [k,v] of Object.entries({dry:0,seitTruhe:BG61.truhe.abstand,kisten:0,faeden:0,momente:0}))if(typeof g[k]!=='number'||!isFinite(g[k]))g[k]=v;
  return g}
/** Chance auf ein Meisterstück durch den Glücksfaden bei dry Siegen ohne Meisterfund (dieser Sieg mitgezählt). */
function bgChance(dry){if(dry>=BG61.fadenDecke)return 1;if(dry<BG61.fadenAb)return 0;return Math.min(1,(dry-BG61.fadenAb+1)*BG61.fadenSchritt)}
/** Wert eines Fundes wie in seltenheit() (Teil 47). */
function bgWert(it){const d=itemDef(it)||{};return (d.price||0)*(1+(it.q||0)*.25)}
/** Ehrliches „Beinahe“: liefert den Namen der knapp verfehlten Seltenheit oder ''. */
function bgBeinahe(it){try{const d=itemDef(it)||{};if(d.legendary)return '';const s=seltenheit(it);if(s>=2)return '';
  const v=bgWert(it),z=BG61.schwellen[s];if(z&&v<z&&v>=z*BG61.beinahe)return SELTEN[s+1].n;}catch(e){errLog('beuteglueck',e&&e.message,'bgBeinahe')}return ''}

/* --- CSS --- */
(function(){const st=document.createElement('style');st.textContent=`
.fz-k.bg-spann{animation:bgZit var(--bgd,400ms) cubic-bezier(.5,0,1,1) forwards;z-index:2}
.fz-k.bg-spann .rueck{animation:bgGl var(--bgd,400ms) ease-in forwards}
.fz-k.bg-g0{--gc:rgba(170,150,130,.45)}.fz-k.bg-g1{--gc:rgba(134,190,94,.85)}.fz-k.bg-g2{--gc:rgba(90,160,230,.95)}.fz-k.bg-g3{--gc:rgba(255,140,50,1)}
@keyframes bgZit{0%{transform:none}15%{transform:translate(-1px,0) rotate(-.6deg)}30%{transform:translate(1px,0) rotate(.6deg)}45%{transform:translate(-2px,-1px) rotate(-1.2deg)}60%{transform:translate(2px,1px) rotate(1.2deg)}75%{transform:translate(-3px,0) rotate(-2deg) scale(1.03)}90%{transform:translate(3px,-1px) rotate(2deg) scale(1.05)}100%{transform:scale(1.06)}}
@keyframes bgGl{0%{box-shadow:0 0 0 0 var(--gc);filter:brightness(1)}100%{box-shadow:0 0 22px 5px var(--gc),inset 0 0 26px var(--gc);filter:brightness(1.7)}}
.fz-k.bg-g3.bg-spann .rueck{color:#ffd2a0}
.bg-funken{position:absolute;left:50%;top:45%;width:0;height:0;pointer-events:none;z-index:4}
.bg-f{position:absolute;left:-2px;top:-2px;width:4px;height:4px;border-radius:50%;background:var(--fc);box-shadow:0 0 6px 1px var(--fc);animation:bgFl var(--ft,900ms) cubic-bezier(.2,.7,.4,1) forwards}
@keyframes bgFl{0%{transform:translate(0,0) scale(1.2);opacity:1}100%{transform:translate(var(--dx),var(--dy)) scale(.2);opacity:0}}
.fz-k .bg-mark{position:absolute;left:50%;transform:translateX(-50%);bottom:-7px;z-index:3;font-size:.62rem;font-weight:700;letter-spacing:.06em;text-transform:uppercase;padding:.05rem .4rem;border-radius:3px;white-space:nowrap;pointer-events:none}
.fz-k .bg-knapp{background:#2a1a0e;color:#ffbf7a;border:1px solid #8a5a2a;animation:bgPop .5s ease-out .4s 1 both}
.fz-k .bg-faden-m{background:#2e2108;color:#f0c85a;border:1px solid #a07a20;animation:bgPop .5s ease-out .4s 1 both}
.fz-k .bg-truhe-m{top:-7px;bottom:auto;background:#3a1404;color:#ffb070;border:1px solid #ff8a3d}
@keyframes bgPop{0%{transform:translateX(-50%) scale(.4);opacity:0}70%{transform:translateX(-50%) scale(1.15);opacity:1}100%{transform:translateX(-50%) scale(1)}}
.bg-faden{border:1px solid #4a3626;border-radius:6px;padding:.4rem .6rem;background:linear-gradient(180deg,rgba(255,138,61,.07),rgba(0,0,0,.25));display:flex;flex-direction:column;gap:.3rem}
.bg-faden .bg-fk{display:flex;justify-content:space-between;align-items:baseline;gap:.6rem;flex-wrap:wrap}
.bg-faden .label{margin:0;font-family:'UnifrakturMaguntia',serif;font-size:1.05rem;letter-spacing:.02em;text-transform:none;color:#f0c85a}
.bg-faden .bg-ft{font-size:.8rem;color:#d9cbb8;flex:1 1 12rem;text-align:right}
.bg-bar{display:flex;gap:3px;height:9px}
.bg-bar i{flex:1;border-radius:2px;background:#241c16;border:1px solid #3a2e24}
.bg-bar i.z{border-color:#6b4a2a}
.bg-bar i.an{background:linear-gradient(180deg,#c9a24a,#8a6a20);border-color:#c9a24a}
.bg-bar i.an.z{background:linear-gradient(180deg,#ffb070,#e2672a);border-color:#ff8a3d;box-shadow:0 0 5px rgba(255,120,40,.6)}
.bg-faden.riss{border-color:#a07a20;animation:bgRiss 1.2s ease-out 1}
.bg-faden.riss .bg-ft{color:#f0c85a;font-weight:700}
@keyframes bgRiss{0%{box-shadow:0 0 0 0 rgba(255,170,60,.0)}25%{box-shadow:0 0 18px 4px rgba(255,170,60,.7)}100%{box-shadow:0 0 0 0 rgba(255,170,60,0)}}
.bg-truhe{border:1px solid #8a4a1e;border-radius:8px;padding:.55rem .6rem;background:radial-gradient(ellipse at 50% 0%,rgba(255,120,40,.18),rgba(0,0,0,.3) 70%);display:flex;flex-direction:column;gap:.5rem}
.bg-truhe .bg-tk{display:flex;align-items:center;gap:.8rem}
.bg-truhe h3{margin:0;font-family:'UnifrakturMaguntia',serif;font-size:1.45rem;color:#ffb070;font-weight:400;line-height:1.1;text-shadow:0 0 10px rgba(255,120,40,.5)}
.bg-truhe .bg-grund{font-size:.78rem;color:#d9cbb8}
.bg-truhe .bg-hinweis{font-size:.75rem;color:#ff9a4d;text-transform:uppercase;letter-spacing:.08em}
.bg-kiste{position:relative;flex:0 0 auto;width:96px;height:78px;background:none;border:0;padding:0;cursor:pointer}
.bg-kiste .kk{position:absolute;left:4px;right:4px;bottom:4px;height:44px;border-radius:3px;background:linear-gradient(180deg,#5a3418,#3a200e);border:2px solid #1a0f08;box-shadow:inset 0 0 0 3px #2a180a}
.bg-kiste .kk::before,.bg-kiste .kk::after{content:"";position:absolute;top:-2px;bottom:-2px;width:7px;background:linear-gradient(90deg,#6b6158,#a89d92,#6b6158);border:1px solid #1a1410}
.bg-kiste .kk::before{left:14px}.bg-kiste .kk::after{right:14px}
.bg-kiste .kd{position:absolute;left:2px;right:2px;top:8px;height:26px;border-radius:14px 14px 3px 3px;background:linear-gradient(180deg,#6e4220,#45260f);border:2px solid #1a0f08;transform-origin:50% 100%;transition:transform .5s cubic-bezier(.3,1.6,.5,1)}
.bg-kiste .kd::after{content:"";position:absolute;left:50%;bottom:-8px;width:12px;height:13px;margin-left:-6px;border-radius:2px;background:linear-gradient(180deg,#e3b64c,#8a6a20);border:1px solid #2a1a04}
.bg-kiste .kl{position:absolute;left:10px;right:10px;top:22px;height:20px;border-radius:50%;background:radial-gradient(ellipse,rgba(255,200,120,.95),rgba(255,120,40,0) 70%);opacity:0;transition:opacity .4s}
.bg-truhe:not(.offen) .bg-kiste{animation:bgWink 2.6s ease-in-out infinite}
@keyframes bgWink{0%,80%,100%{transform:none}85%{transform:rotate(-2deg)}90%{transform:rotate(2deg)}95%{transform:rotate(-1deg)}}
.bg-truhe.ruettel .bg-kiste{animation:bgZit 1s cubic-bezier(.5,0,1,1) forwards}
.bg-truhe.ruettel .bg-kiste .kl{opacity:.6}
.bg-truhe.offen .bg-kiste .kd{transform:translateY(-10px) rotateX(70deg) scaleY(.6)}
.bg-truhe.offen .bg-kiste .kl{opacity:1;animation:bgGlimm 2.4s ease-in-out infinite}
@keyframes bgGlimm{0%,100%{opacity:.75}50%{opacity:1}}
.bg-truhe:not(.offen) .fz-karten{display:none}
.bg-truhe.offen .bg-hinweis{display:none}
@media (max-width:520px){.bg-faden .bg-ft{text-align:left}.bg-kiste{width:84px;height:70px}.bg-truhe h3{font-size:1.25rem}}
@media (prefers-reduced-motion:reduce){.fz-k.bg-spann,.fz-k.bg-spann .rueck,.bg-truhe .bg-kiste,.bg-faden.riss,.fz-k .bg-mark{animation:none!important}.bg-funken{display:none}}
`;document.head.appendChild(st)})();

/* --- Auswertung nach dem Sieg (vor dem Zeichnen der Beute in Teil 47) --- */

/** Härtepunkte eines Sieges und lesbare Gründe für die Kriegstruhe. */
function bgHaerte(){const T=BG61.truhe,c=(B&&B.contract)||{},us=(B&&B.units)||[];let p=0;const grund=[];
  const feinde=us.filter(u=>u.side==='e'||u.side==='f');
  if(feinde.length>=T.sehrViele){p+=2;grund.push(feinde.length+' Gegner')}else if(feinde.length>=T.viele){p+=1;grund.push(feinde.length+' Gegner')}
  const gef=Math.max(c.diff||0,c.tier||0,typeof FOE_TIER==='number'?FOE_TIER:0);if(gef>=T.gefahr){p+=1;grund.push('hohe Gefahr')}
  if(feinde.some(u=>u.nem!=null&&u.dead)){p+=T.erzfeind;grund.push('Erzfeind geschlagen')}
  if(feinde.some(u=>u.dead&&u.foe&&typeof FOES!=='undefined'&&FOES[u.foe]&&FOES[u.foe].boss)){p+=T.anfuehrer;grund.push('Anführer gefallen')}
  return{p,grund}}

/** Ein Fund aus lootItem, nur Waffe oder Rüstung (Talismane haben keine Qualität). */
function bgFund(tier){for(let i=0;i<8;i++){const it=lootItem(tier);if(it&&it.t!=='t')return it}return null}

/** Wertet den Sieg aus: Kriegstruhe, Glücksfaden. Legt Funde ins Lager, bevor Teil 47 sie verdeckt hinlegt. */
function bgSieg(){const g=bgState(),T=BG61.truhe,n0=FZ.n0;BGL.warte=new Set();
  const info={sieg:true,dryVor:g.dry,pity:-1,truhe:[],grund:[],reset:false,offen:false,fertig:false};
  const tier=Math.max(0,Math.min(4,typeof FOE_TIER==='number'?FOE_TIER:0));
  /* Kriegstruhe */
  g.seitTruhe++;
  const h=bgHaerte(),ch=T.chance[Math.min(h.p,T.chance.length-1)]||0;
  if(g.seitTruhe>=T.abstand&&ch>0&&Math.random()<ch){
    const a=bgFund(Math.min(4,tier+1));if(a){a.q=Math.max(a.q||0,T.q);S.stash.push(a);info.truhe.push(S.stash.length-1-n0)}
    const L0=S.stash.length,notes=[];if(Math.random()<T.leg)try{giveLegendary(notes)}catch(e){errLog('beuteglueck',e&&e.message,'Truhe legendär')}
    if(S.stash.length>L0)info.truhe.push(S.stash.length-1-n0);
    else{const b=bgFund(tier);if(b){b.q=Math.max(b.q||0,T.q2);S.stash.push(b);info.truhe.push(S.stash.length-1-n0)}}
    if(info.truhe.length){g.seitTruhe=0;g.kisten++;info.grund=h.grund;chron('Eine Kriegstruhe fiel der Kompanie zu.')}}
  /* Glücksfaden */
  const neu=S.stash.slice(n0);const best=neu.reduce((m,it)=>Math.max(m,seltenheit(it)),-1);
  if(best>=2){g.dry=0;info.reset=true}
  else{g.dry++;const p=bgChance(g.dry);
    if(p>0&&Math.random()<p){let idx=-1,bv=-1;neu.forEach((it,i)=>{const d=itemDef(it)||{};if(it.t==='t'||d.legendary)return;const v=bgWert(it);if(v>bv){bv=v;idx=i}});
      if(idx<0){const it=bgFund(tier);if(it){S.stash.push(it);idx=S.stash.length-1-n0}}
      if(idx>=0){const it=S.stash[n0+idx];it.q=Math.max(it.q||0,BG61.fadenQ);info.pity=idx;g.dry=0;g.faeden++;info.reset=true}}}
  info.dryNach=g.dry;B.bg61=info;
  try{save()}catch(e){saveFailed(e,'Beuteglück')}}

const showOverlay__61_vor=showOverlay;
/** Schicht 61: beim ersten Siegfenster Kriegstruhe und Glücksfaden auswerten, bevor Teil 47 die Beute ausliest. */
function showOverlay__61(html){
  try{if(B&&B.over&&!B.bg61&&typeof html==='string'&&/^\s*<h2>(Sieg|Rückzug|Niederlage)<\/h2>/.test(html)){
    if(/^\s*<h2>Sieg<\/h2>/.test(html)&&FZ.n0!=null&&!FZ.loot)bgSieg();else B.bg61={sieg:false}}}
  catch(e){errLog('beuteglueck',e&&e.message,'bgSieg');if(B&&!B.bg61)B.bg61={sieg:false}}
  return showOverlay__61_vor.apply(this,arguments)}
showOverlay=showOverlay__61;

/* --- Aufdecken mit Spannung --- */

/** Glutfunken über einem Element. */
function bgFunken(el,n,farbe){if(!el||!n)return;const box=document.createElement('span');box.className='bg-funken';
  for(let i=0;i<n;i++){const f=document.createElement('i');f.className='bg-f';const w=Math.random()*Math.PI*2,r=40+Math.random()*60;
    f.style.setProperty('--dx',Math.round(Math.cos(w)*r)+'px');f.style.setProperty('--dy',Math.round(Math.sin(w)*r-30)+'px');
    f.style.setProperty('--ft',Math.round(700+Math.random()*700)+'ms');f.style.setProperty('--fc',farbe[i%farbe.length]);box.appendChild(f)}
  el.appendChild(box);setTimeout(()=>{try{box.remove()}catch(e){}},1600)}

/** Setzt die Marken (Beinahe, Glücksfaden, Truhe) an eine aufgedeckte Karte. */
function bgMarken(el,i){if(!el||!FZ.loot||!FZ.loot[i]||el.querySelector('.bg-mark'))return;const info=(B&&B.bg61)||{};
  if(info.pity===i)el.insertAdjacentHTML('beforeend','<span class="bg-mark bg-faden-m" title="Der Glücksfaden hob diesen Fund zum Meisterstück">Glücksfaden</span>');
  else{const k=bgBeinahe(FZ.loot[i]);if(k)el.insertAdjacentHTML('beforeend',`<span class="bg-mark bg-knapp" title="${esc('Knapp an '+k+' vorbei: Wert '+Math.round(bgWert(FZ.loot[i])).toLocaleString('de-DE')+' Gold')}">Beinahe!</span>`)}}

const fzAufdecken__61_vor=fzAufdecken;
/** Schicht 61: Zittern und Glühen vor dem Umdrehen, Funken und eigener Klang danach. eilig = „Alles aufdecken“. */
function fzAufdecken__61(i,el,eilig){
  if(!FZ.loot||!FZ.loot[i]||FZ.open[i]||BGL.warte.has(i))return;
  const s=seltenheit(FZ.loot[i]);const still=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ms=still?0:Math.round((BG61.spannung[s]||0)*(eilig?BG61.eilig:1));
  const fertig=()=>{BGL.warte.delete(i);const e2=document.querySelector(`#overlay-root .fz-k[data-fz="${i}"]`);
    if(!e2){FZ.open[i]=true;bgFadenZeigen();return}
    e2.classList.remove('bg-spann','bg-g0','bg-g1','bg-g2','bg-g3');fzAufdecken__61_vor(i,e2);
    try{if(s>=3){snd('horn',{rate:.82,vol:.9});snd('wucht',{rate:.7,vol:.6})}else if(s===2)snd('stufe',{rate:1.3,vol:.7})}catch(e){}
    if(s>=2){bgFunken(e2,BG61.funken[s],s>=3?['#ffb070','#ff8a3d','#ffd27a','#fff0c0']:['#8cc3ea','#ffb070','#e3b64c']);bgState().momente++}
    bgMarken(e2,i);
    bgFadenZeigen()};
  if(!ms||!el){fertig();return}
  BGL.warte.add(i);el.style.setProperty('--bgd',ms+'ms');el.classList.add('bg-spann','bg-g'+s);
  try{if(s>=2)snd('trommel',{rate:s>=3?.62:.78,vol:.5+s*.15});else if(s===1)snd('klick',{rate:1.1})}catch(e){}
  setTimeout(fertig,ms)}
fzAufdecken=fzAufdecken__61;

/* --- Kampfbericht: Kriegstruhe, Glücksfaden, eiliges Aufdecken --- */

/** Text und Balken des Glücksfadens. Das Ergebnis zeigt sich erst, wenn alles aufgedeckt ist. */
function bgFadenHTML(){const info=(B&&B.bg61)||{};if(!info.sieg)return '';const D=BG61.fadenDecke,A=BG61.fadenAb;
  const zu=FZ.loot?FZ.open.some(x=>!x):false;
  let n,txt,riss=false;
  if(zu){n=Math.min(D,info.dryVor);txt='Deckt die Beute auf.'}
  else{n=Math.min(D,info.dryNach);
    if(info.pity>=0){riss=true;txt='Der Faden trägt: ein Fund wurde zum Meisterstück.'}
    else if(info.reset){riss=true;txt='Ein Meisterfund! Der Faden spinnt sich neu.'}
    else{const p=bgChance(info.dryNach+1);
      txt=p>=1?'Nächster Sieg: ein Meisterstück ist sicher.':p>0?`Das Glück wächst: ${Math.round(p*100)} % auf ein Meisterstück im nächsten Sieg.`
        :`${info.dryNach} ${info.dryNach===1?'Sieg':'Siege'} ohne Meisterfund. Ab ${A} wächst das Glück, nach ${D} ist eins sicher.`}}
  const bar=Array.from({length:D},(_,k)=>`<i class="${k<n?'an':''}${k>=A-1?' z':''}"></i>`).join('');
  return `<div class="bg-faden${riss?' riss':''}" role="status"><div class="bg-fk"><span class="label">Glücksfaden</span><span class="bg-ft">${esc(txt)}</span></div><div class="bg-bar" aria-hidden="true">${bar}</div></div>`}

/** Aktualisiert die Glücksfaden-Anzeige (nach jedem Aufdecken). */
function bgFadenZeigen(){try{const d=document.querySelector('#overlay-root .dialog');if(!d)return;const alt=d.querySelector('.bg-faden');if(!alt)return;
  const info=(B&&B.bg61)||{};const zu=FZ.loot?FZ.open.some(x=>!x):false;if(zu||info.fertig)return;
  const html=bgFadenHTML();if(!html)return;alt.insertAdjacentHTML('afterend',html);alt.remove();info.fertig=true;
  if(info.pity>=0||info.reset)try{snd('stufe',{rate:1.45,vol:.5})}catch(e){}}
  catch(e){errLog('beuteglueck',e&&e.message,'bgFadenZeigen')}}

/** Öffnet die Kriegstruhe und deckt ihren Inhalt nacheinander auf. */
function bgTruheAuf(box){const info=(B&&B.bg61)||{};if(!box||info.offen||box.classList.contains('ruettel'))return;
  box.classList.add('ruettel');try{snd('trommel',{rate:.55,vol:1})}catch(e){}
  const still=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  setTimeout(()=>{info.offen=true;bgState().momente++;const b=document.querySelector('#overlay-root .bg-truhe');if(!b)return;
    b.classList.remove('ruettel');b.classList.add('offen');try{snd('wucht',{rate:.8});snd('muenzen',{rate:.8,vol:1})}catch(e){}
    bgFunken(b.querySelector('.bg-kiste'),still?0:20,['#ffb070','#ff8a3d','#ffd27a']);
    info.truhe.forEach((i,j)=>setTimeout(()=>{const el=document.querySelector(`#overlay-root .fz-k[data-fz="${i}"]`);if(el)fzAufdecken(i,el)},500+j*700))},still?50:1000)}

/** Alles aufdecken mit kürzerer Spannung; öffnet zuerst eine noch geschlossene Truhe. */
function bgAlle(){if(!FZ.loot)return;const info=(B&&B.bg61)||{};
  if(info.truhe&&info.truhe.length&&!info.offen){bgTruheAuf(document.querySelector('#overlay-root .bg-truhe'))}
  const ids=FZ.loot.map((_,i)=>i).filter(i=>!FZ.open[i]&&!(info.truhe||[]).includes(i));
  ids.forEach((i,j)=>setTimeout(()=>{const el=document.querySelector(`#overlay-root .fz-k[data-fz="${i}"]`);if(el)fzAufdecken(i,el,true);else{FZ.open[i]=true;bgFadenZeigen()}},j*180))}

/** Baut Truhe und Glücksfaden in das Ergebnisfenster (nach Teil 47). */
function bgDeko(d){const info=(B&&B.bg61)||{};
  const beute=d.querySelector('.fz-beute');
  if(beute&&info.truhe&&info.truhe.length){const tb=document.createElement('div');tb.className='bg-truhe'+(info.offen?' offen':'');
    tb.innerHTML=`<div class="bg-tk"><button type="button" class="bg-kiste" aria-label="Kriegstruhe öffnen"><span class="kl"></span><span class="kk"></span><span class="kd"></span></button><div><h3>Kriegstruhe</h3><div class="bg-grund">Für einen harten Sieg${info.grund.length?': '+esc(info.grund.join(', ')):''}</div><div class="bg-hinweis">Antippen zum Öffnen</div></div></div><div class="fz-karten"></div>`;
    const grid=tb.querySelector('.fz-karten');
    info.truhe.forEach(i=>{const k=beute.querySelector(`.fz-k[data-fz="${i}"]`);if(k){grid.appendChild(k);if(!k.querySelector('.bg-truhe-m'))k.insertAdjacentHTML('beforeend','<span class="bg-mark bg-truhe-m">Truhe</span>')}});
    beute.before(tb);tb.querySelector('.bg-kiste').onclick=()=>bgTruheAuf(tb);
    if(!beute.querySelector('.fz-karten .fz-k[data-fz]'))beute.querySelector('.fz-karten').style.display='none'}
  d.querySelectorAll(".fz-k[data-fz]").forEach(b=>{const i=+b.dataset.fz;if(FZ.open[i])bgMarken(b,i)});
  const alle=d.querySelector('#fz-alle');if(alle)alle.onclick=bgAlle;
  if(info.sieg){const html=bgFadenHTML();const ziel=beute||d.querySelector('.bg-truhe')||d.querySelector('.abk-sum')||d.querySelector(':scope>p.muted');
    if(html&&ziel){ziel.insertAdjacentHTML('afterend',html);if(!FZ.loot||!FZ.open.some(x=>!x))info.fertig=true}}}

const fzErgebnis__61_vor=fzErgebnis;
/** Schicht 61: Truhe und Glücksfaden ergänzen, sobald Teil 47 die Beute gezeichnet hat. */
function fzErgebnis__61(){const d=document.querySelector('#overlay-root .dialog');const neu=d&&!d.dataset.fz;const r=fzErgebnis__61_vor.apply(this,arguments);
  try{if(neu&&d.dataset.fz&&B&&B.bg61)bgDeko(d)}catch(e){errLog('beuteglueck',e&&e.message,'bgDeko')}return r}
fzErgebnis=fzErgebnis__61;

/* Sog-Messung: Truhen geöffnet, Meisterfunde aufgedeckt. */
{const _sx=window.SOG_EXTRA;window.SOG_EXTRA=()=>(_sx?_sx():0)+((typeof S!=='undefined'&&S&&S.bg61&&S.bg61.momente)||0)}
