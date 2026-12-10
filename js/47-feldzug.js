'use strict';
/* Sold und Stahl – Feldzug und Belohnungen (Teil 47, v64)
   Teil A: Belohnung, auf die man sich freut.
   - Beute liegt nach dem Kampf verdeckt da und wird per Antippen aufgedeckt (Farbe = Wert).
   - Porträtrahmen nach Rangstufe (Eisen, Bronze, Silber, Gold, Glut).
   - Beförderung: Erreicht ein Söldner eine neue Rangstufe, zeigt das Kampfergebnis einen eigenen Moment.
   - Die gezeichnete Figur trägt die Rangstufe (Winkel, ab Recke goldener Umhangsaum, ab Held Helmbusch).
   Nur Gewinn, kein Verlust: nichts hier nimmt dem Spieler etwas weg. */

/** Rangstufen der Söldner. ab = ab welcher Stufe, k = CSS-Kennung des Rahmens. */
const RANGSTUFEN=[
  {ab:1,name:'Frischling',k:'eisen'},
  {ab:4,name:'Kämpe',k:'bronze'},
  {ab:7,name:'Veteran',k:'silber'},
  {ab:10,name:'Recke',k:'gold'},
  {ab:13,name:'Held',k:'glut'},
];
/** Index der Rangstufe zu einer Söldnerstufe. */
function rangStufe(lvl){let i=0;RANGSTUFEN.forEach((r,j)=>{if((lvl||1)>=r.ab)i=j});return i}
/** CSS-Klasse für den Porträtrahmen (von ptImg in Teil 4 zur Laufzeit gerufen). */
function rangKlasse(m){try{return 'rg-'+RANGSTUFEN[rangStufe(m&&m.lvl)].k}catch(e){return ''}}

/** Seltenheit eines Fundes: 0 gewöhnlich, 1 gut, 2 meisterhaft, 3 legendär. */
const SELTEN=[{n:'Gewöhnlich',k:'s0'},{n:'Gut',k:'s1'},{n:'Meisterhaft',k:'s2'},{n:'Legendär',k:'s3'}];
function seltenheit(it){const d=itemDef(it)||{};if(d.legendary)return 3;const q=it.q||0;const v=(d.price||0)*(1+q*.25);
  if(q>=2||v>=1500)return 2;if(q===1||v>=500)return 1;return 0}
const ART47={w:'Waffe',a:'Rüstung',t:'Talisman'};

/** Zustand der laufenden Auswertung (überlebt das Neuzeichnen durch ptsWire). */
const FZ={n0:null,loot:null,open:[],promo:[],promoShown:false};

(function(){const st=document.createElement('style');st.textContent=`
.fig.pt-on:has(img.rg-bronze){border-color:#a8692f!important}
.fig.pt-on:has(img.rg-silber){border-color:#c9ced4!important;box-shadow:0 0 0 1px #2a2c30}
.fig.pt-on:has(img.rg-gold){border-color:#e3b64c!important;box-shadow:0 0 6px rgba(227,182,76,.55)}
.fig.pt-on:has(img.rg-glut){border-color:#ff8a3d!important;box-shadow:0 0 9px rgba(255,120,40,.8);animation:fzGlut 2.4s ease-in-out infinite}
.pframe:has(img.rg-bronze)::after,.pframe:has(img.rg-silber)::after,.pframe:has(img.rg-gold)::after,.pframe:has(img.rg-glut)::after{content:"";position:absolute;inset:0;pointer-events:none;border-radius:2px}
.pframe:has(img.rg-bronze)::after{box-shadow:inset 0 0 0 3px #a8692f,inset 0 0 0 4px #2b170a}
.pframe:has(img.rg-silber)::after{box-shadow:inset 0 0 0 3px #c9ced4,inset 0 0 0 4px #24262a,inset 0 0 14px rgba(220,225,232,.25)}
.pframe:has(img.rg-gold)::after{box-shadow:inset 0 0 0 4px #e3b64c,inset 0 0 0 5px #3a2a08,inset 0 0 20px rgba(227,182,76,.4)}
.pframe:has(img.rg-glut)::after{box-shadow:inset 0 0 0 4px #ff8a3d,inset 0 0 0 5px #3a1404,inset 0 0 26px rgba(255,120,40,.55);animation:fzGlut 2.4s ease-in-out infinite}
.pframe .fz-rang{position:absolute;left:8px;top:8px;z-index:2;font-size:.7rem;letter-spacing:.08em;text-transform:uppercase;padding:.1rem .5rem;border-radius:2px;background:rgba(10,8,7,.82);white-space:nowrap}
.fz-rang.eisen{color:#9a9590}.fz-rang.bronze{color:#d08a48}.fz-rang.silber{color:#e2e6ea}.fz-rang.gold{color:#f0c85a}.fz-rang.glut{color:#ff9a4d}
@keyframes fzGlut{0%,100%{filter:brightness(1)}50%{filter:brightness(1.25)}}
.fz-beute{display:flex;flex-direction:column;gap:.4rem}
.fz-beute .fz-kopf{display:flex;justify-content:space-between;align-items:center;gap:.5rem}
.fz-beute .fz-kopf .label{margin:0}
.fz-karten{display:grid;grid-template-columns:repeat(auto-fill,minmax(104px,1fr));gap:.45rem}
.fz-k{position:relative;height:118px;perspective:600px;cursor:pointer;background:none;border:0;padding:0;min-width:0}
.fz-k .in{position:absolute;inset:0;transition:transform .55s cubic-bezier(.3,1.4,.5,1);transform-style:preserve-3d}
.fz-k.open .in{transform:rotateY(180deg)}
.fz-k .f{position:absolute;inset:0;backface-visibility:hidden;-webkit-backface-visibility:hidden;border-radius:5px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:.2rem;padding:.4rem;text-align:center;border:1px solid var(--line)}
.fz-k .rueck{background:repeating-linear-gradient(135deg,#1f1915 0 6px,#251e19 6px 12px);color:#6b5a4c;font-size:2rem;font-family:'UnifrakturMaguntia',serif}
.fz-k .rueck small{font-size:.65rem;font-family:inherit;letter-spacing:.08em;text-transform:uppercase;color:#7d6a5a}
.fz-k .vorn{transform:rotateY(180deg);background:#15110f}
.fz-k .vorn b{font-size:.82rem;line-height:1.15;overflow-wrap:anywhere}
.fz-k .vorn .art{font-size:.65rem;text-transform:uppercase;letter-spacing:.08em;color:var(--muted)}
.fz-k .vorn .sel{font-size:.68rem;text-transform:uppercase;letter-spacing:.08em;font-weight:700}
.fz-k .vorn .wert{font-size:.7rem;color:var(--muted)}
.fz-k.s0 .vorn{border-color:#4a443f}.fz-k.s0 .sel{color:#a79e97}
.fz-k.s1 .vorn{border-color:#5f8a3e;box-shadow:inset 0 0 14px rgba(134,163,94,.25)}.fz-k.s1 .sel{color:#9cc070}
.fz-k.s2 .vorn{border-color:#4f86b0;box-shadow:inset 0 0 18px rgba(90,150,200,.35)}.fz-k.s2 .sel{color:#8cc3ea}
.fz-k.s3 .vorn{border-color:#ff8a3d;background:radial-gradient(circle at 50% 35%,#3a1a08,#15110f 70%);box-shadow:0 0 14px rgba(255,120,40,.6),inset 0 0 22px rgba(255,140,60,.4)}.fz-k.s3 .sel{color:#ffb070}
.fz-k.s3.open{animation:fzLeg 1.6s ease-out 1}
@keyframes fzLeg{0%{filter:brightness(2.2)}100%{filter:brightness(1)}}
.fz-promo{display:flex;flex-direction:column;gap:.45rem;border:1px solid #6b4a2a;border-radius:6px;padding:.5rem .6rem;background:linear-gradient(180deg,rgba(226,126,90,.12),rgba(0,0,0,.2))}
.fz-promo .label{color:#f0c85a;margin:0}
.fz-p{display:flex;align-items:center;gap:.6rem}
.fz-p .fig.small{flex:0 0 auto}
.fz-p .txt{display:flex;flex-direction:column;line-height:1.25}
.fz-p .txt small{color:var(--muted)}
.fz-p.neu{animation:fzPromo .9s ease-out 1}
@keyframes fzPromo{0%{transform:scale(.94);opacity:0}60%{transform:scale(1.03);opacity:1}100%{transform:scale(1)}}
@media (prefers-reduced-motion:reduce){.fz-k .in{transition:none}.fz-k.s3.open,.fz-p.neu,.pframe:has(img.rg-glut)::after,.fig.pt-on:has(img.rg-glut){animation:none}}
`;document.head.appendChild(st)})();

/* --- Figur: Rangstufe statt fester Stufen 5/10/15 --- */
const figOf__47_vor=figOf;
/** Schicht 47: Rangwinkel folgen den Rangstufen; rk47 trägt die Stufe für Umhangsaum und Helmbusch. */
function figOf__47(m,side){const o=figOf__47_vor.apply(this,arguments);try{if(o&&(side||'p')==='p'&&m&&m.lvl){const r=rangStufe(m.lvl);o.rank=Math.min(4,r);o.rk47=r}}catch(e){}return o}
figOf=figOf__47;

/* --- Kampfende: Beute merken, Beförderungen ermitteln --- */
/** Merkt bei Söldnern ohne Eintrag die aktuelle Rangstufe (neue Rekruten, alte Spielstände). */
function fzRangMerken(){for(const m of S.roster||[])if(m.rkSeen==null)m.rkSeen=rangStufe(m.lvl)}
const startBattle__47_vor=startBattle;
/** Schicht 47: Rangstufe vor dem Kampf merken, damit Aufstiege mitten im Kampf als Beförderung zählen. */
function startBattle__47(){try{fzRangMerken()}catch(e){}return startBattle__47_vor.apply(this,arguments)}
startBattle=startBattle__47;

const finishBattle__47_vor=finishBattle;
/** Schicht 47: merkt sich den Lagerstand vor dem Kampfende und die Rangstufen vorher. */
function finishBattle__47(outcome){
  if(B&&!B.over){try{FZ.n0=(S.stash||[]).length;FZ.loot=null;FZ.open=[];FZ.promo=[];FZ.promoShown=false;
    fzRangMerken()}catch(e){errLog('feldzug',e&&e.message,'finishBattle vorher')}}
  return finishBattle__47_vor.apply(this,arguments)}
finishBattle=finishBattle__47;

/** Liest die neuen Funde einmal aus (beim ersten Zeichnen des Ergebnisfensters). */
function fzLootGrab(){if(FZ.loot||FZ.n0==null)return;FZ.loot=(S.stash||[]).slice(FZ.n0).map(x=>Object.assign({},x));FZ.open=FZ.loot.map(()=>false);
  for(const m of S.roster||[]){const r=rangStufe(m.lvl);if(m.rkSeen!=null&&r>m.rkSeen){FZ.promo.push({id:m.id,from:m.rkSeen,to:r});m.rkSeen=r}}
  if(FZ.promo.length)try{save()}catch(e){saveFailed(e,'Beförderung')}}

function fzKarte(it,i){const d=itemDef(it)||{},s=seltenheit(it),o=FZ.open[i];
  return `<button type="button" class="fz-k ${SELTEN[s].k}${o?' open':''}" data-fz="${i}" aria-label="${o?esc(itemName(it)):'Verdeckte Beute, antippen zum Aufdecken'}"><span class="in">
    <span class="f rueck">?<small>Aufdecken</small></span>
    <span class="f vorn"><span class="sel">${SELTEN[s].n}</span><b>${esc(itemName(it))}</b><span class="art">${ART47[it.t]||''}</span>${d.price?`<span class="wert">Wert ~${Math.round(d.price*(1+(it.q||0)*.25)).toLocaleString('de-DE')} Gold</span>`:''}</span></span></button>`}

/** Deckt Karte i auf, mit Klang je nach Seltenheit. */
function fzAufdecken(i,el){if(FZ.open[i])return;FZ.open[i]=true;const s=seltenheit(FZ.loot[i]);el.classList.add('open');el.setAttribute('aria-label',itemName(FZ.loot[i]));
  try{if(s>=3)snd('stufe',{rate:.9});else snd('muenzen',{rate:.9+s*.12,vol:.6+s*.2})}catch(e){}
  fzTileUpdate()}

/** Die Beute-Kachel oben verrät die Namen erst, wenn alles aufgedeckt ist. */
function fzTileUpdate(){const d=document.querySelector('#overlay-root .dialog');if(!d||!FZ.loot)return;
  const t=[...d.querySelectorAll('.abk-t')].find(x=>(x.querySelector('.k')||{}).textContent==='Beute');if(!t)return;
  const zu=FZ.open.filter(x=>!x).length;let n=t.querySelector('.n');if(!n){n=document.createElement('div');n.className='n';t.appendChild(n)}
  const v=t.querySelector('.v');if(v){v.textContent=FZ.loot.length;t.classList.remove('none');t.classList.add('gold')}
  n.textContent=zu?`${zu} verdeckt`:FZ.loot.map(itemName).slice(0,3).join(', ')+(FZ.loot.length>3?' …':'');
  const all=d.querySelector('#fz-alle');if(all)all.style.display=zu?'':'none'}

/** Baut Beute-Karten und Beförderungen in das Ergebnisfenster. */
function fzErgebnis(){
  const d=document.querySelector('#overlay-root .dialog');if(!d||d.dataset.fz)return;
  const h=d.querySelector(':scope>h2');if(!h||!/^(Sieg|Rückzug|Niederlage)$/.test(h.textContent.trim()))return;
  fzLootGrab();d.dataset.fz='1';
  const sum=d.querySelector('.abk-sum')||d.querySelector(':scope>p.muted')||h;let last=sum;
  if(FZ.promo.length){const box=document.createElement('div');box.className='fz-promo';const neu=!FZ.promoShown;
    box.innerHTML=`<span class="label">Beförderung</span>`+FZ.promo.map(p=>{const m=(S.roster||[]).find(x=>x.id===p.id);if(!m)return '';const R=RANGSTUFEN[p.to];
      return `<div class="fz-p${neu?' neu':''}">${smallFig(m)}<div class="txt"><b>${esc(m.name)} wird ${esc(R.name)}</b><small>Stufe ${m.lvl} · Rahmen ${esc(R.k==='glut'?'Glut':R.k[0].toUpperCase()+R.k.slice(1))}${p.to>=3?' · goldener Umhangsaum':''}${p.to>=4?' und Helmbusch':''}</small></div></div>`}).join('');
    last.after(box);last=box;if(neu){FZ.promoShown=true;try{snd('stufe')}catch(e){}}}
  if(FZ.loot&&FZ.loot.length){const box=document.createElement('div');box.className='fz-beute';
    box.innerHTML=`<div class="fz-kopf"><span class="label">Beute aufdecken</span><button type="button" id="fz-alle" class="ghost" style="padding:.2rem .6rem">Alles aufdecken</button></div><div class="fz-karten">${FZ.loot.map(fzKarte).join('')}</div>`;
    last.after(box);
    box.querySelectorAll('[data-fz]').forEach(b=>b.onclick=()=>fzAufdecken(+b.dataset.fz,b));
    box.querySelector('#fz-alle').onclick=()=>{const ks=[...box.querySelectorAll('[data-fz]')].filter(b=>!FZ.open[+b.dataset.fz]);ks.forEach((b,j)=>setTimeout(()=>fzAufdecken(+b.dataset.fz,b),j*180))};
    fzTileUpdate()}
}

const showOverlay__47_vor=showOverlay;
/** Schicht 47: Beute-Karten und Beförderungen ins Ergebnisfenster. */
function showOverlay__47(){const r=showOverlay__47_vor.apply(this,arguments);try{fzErgebnis()}catch(e){errLog('feldzug',e&&e.message,'fzErgebnis')}return r}
showOverlay=showOverlay__47;
