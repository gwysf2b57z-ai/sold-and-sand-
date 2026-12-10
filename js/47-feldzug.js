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
    fzRangMerken();FZ.rangUp=[];FZ.ende=false;fzTatenZaehlen(B.contract,outcome)}catch(e){errLog('feldzug',e&&e.message,'finishBattle vorher')}}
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

/** Gleicht alle sichtbaren Karten mit FZ.open ab (nach Neuzeichnen des Fensters). */
function fzSync(){document.querySelectorAll('#overlay-root [data-fz]').forEach(b=>{const i=+b.dataset.fz;if(FZ.open[i]&&!b.classList.contains('open')){b.classList.add('open');b.setAttribute('aria-label',itemName(FZ.loot[i]))}});fzTileUpdate()}
/** Deckt Karte i auf, mit Klang je nach Seltenheit. */
function fzAufdecken(i,el){if(FZ.open[i])return;FZ.open[i]=true;const s=seltenheit(FZ.loot[i]);el.classList.add('open');el.setAttribute('aria-label',itemName(FZ.loot[i]));
  try{if(s>=3)snd('stufe',{rate:.9});else snd('muenzen',{rate:.9+s*.12,vol:.6+s*.2})}catch(e){}
  fzSync()}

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
    box.querySelector('#fz-alle').onclick=()=>{const ids=FZ.loot.map((_,i)=>i).filter(i=>!FZ.open[i]);ids.forEach((i,j)=>setTimeout(()=>{const el=document.querySelector(`#overlay-root [data-fz="${i}"]`);if(el)fzAufdecken(i,el);else FZ.open[i]=true;if(j===ids.length-1)setTimeout(fzSync,60)},j*180))};
    fzTileUpdate()}
  try{fzErgebnisB(d)}catch(e){errLog('feldzug',e&&e.message,'fzErgebnisB')}
}

const showOverlay__47_vor=showOverlay;
/** Schicht 47: Beute-Karten und Beförderungen ins Ergebnisfenster. */
function showOverlay__47(){const r=showOverlay__47_vor.apply(this,arguments);try{fzErgebnis()}catch(e){errLog('feldzug',e&&e.message,'fzErgebnis')}return r}
showOverlay=showOverlay__47;

/* ======================================================================
   Teil B: Der Weg der Kompanie (Ruhmesränge, Feldzugstafel, Glut, Enden)
   Leitplanke ohne Lenkung: Jeder Ruhm zählt, die Reihenfolge wählt der Spieler.
   Die Glut (Aschenwende, Teil 46) erwacht mit dem Ruhm, nicht mit dem Kalender.
   ====================================================================== */

/** Ruhmesränge der Kompanie. ab = nötiger Ruhm. gabe = einmalige Ehrengabe beim Erreichen. */
const RUHMRANG=[
  {ab:0,name:'Haufen',text:'Ein paar Klingen und ein Karren.'},
  {ab:20,name:'Schar',text:'Man kennt euren Namen in den Schenken.',gabe:[2,0]},
  {ab:50,name:'Fähnlein',text:'Vögte fragen nach euch, bevor sie andere fragen.',gabe:[3,1]},
  {ab:100,name:'Freikompanie',text:'Euer Banner öffnet Stadttore.',gabe:[3,2]},
  {ab:170,name:'Banner von Rang',text:'Fürsten schicken Boten mit versiegelten Briefen.',gabe:'leg'},
  {ab:260,name:'Heerbann',text:'Ganze Landstriche zählen auf euch.',gabe:'leg'},
  {ab:380,name:'Legende',text:'Barden singen von euch, solange ihr noch lebt.',gabe:'leg2'},
];
/** Ab diesem Rang erwacht die Glut (Aschenwende). */
const GLUT_RANG=5;
/** Moral zu Kampfbeginn je Ruhmesrang. */
const RANG_MORAL=2;

/** Spielstand-Feld S.fz mit Standardwerten (alte Spielstände). */
function ensureFz(){if(!S.fz)S.fz={rang:null,taten:{schutz:0,raub:0,auftrag:0,ehre:0,blut:0},ilsa:null,ende:null,gruender:null};
  const f=S.fz;f.taten=Object.assign({schutz:0,raub:0,auftrag:0,ehre:0,blut:0},f.taten||{});
  if(f.rang==null)f.rang=fzRangVon(S.renown||0);
  if(f.gruender==null&&(S.day||1)<=2&&(S.roster||[]).length)f.gruender=S.roster.map(m=>m.id);
  return f}
/** Ruhmesrang zu einem Ruhmwert. */
function fzRangVon(r){let i=0;RUHMRANG.forEach((x,j)=>{if(r>=x.ab)i=j});return i}
function fzRang(){return fzRangVon(S.renown||0)}

/** Prüft Rangaufstieg; verteilt Ehrengaben. notes gesetzt = nach dem Kampf, sonst Tagesmeldung. */
function fzRangCheck(notes){const f=ensureFz(),r=fzRang();if(r<=f.rang)return;
  const n=[];for(let i=f.rang+1;i<=r;i++){const R=RUHMRANG[i];
    if(Array.isArray(R.gabe)){const it=lootItem(R.gabe[0]);if(it){if(R.gabe[1])it.q=R.gabe[1];S.stash.push(it);n.push('Ehrengabe: '+itemName(it))}}
    else if(R.gabe==='leg')giveLegendary(n);else if(R.gabe==='leg2'){giveLegendary(n);giveLegendary(n)}
    chron('Die Kompanie steigt auf zum Ruhmesrang „'+R.name+'“.');FZ.rangUp=(FZ.rangUp||[]).concat(i)}
  f.rang=r;const R=RUHMRANG[r];
  const vz=fzVorzeichen(r);
  if(notes){notes.push(`Neuer Ruhmesrang: ${R.name}. ${R.text}`);n.forEach(x=>notes.push(x));if(vz)S.news={title:vz.t,text:vz.x}}
  else S.news={title:'Ruhmesrang: '+R.name,text:R.text+' '+n.join(' ')+(vz?' '+vz.x:'')}}

/** Vorzeichen der Glut, rein erzählend, sie wachsen mit dem Ruhm. */
function fzVorzeichen(r){
  if(r===3)return{t:'Asche im Wind',x:'Hirten erzählen von warmer Asche, die bei klarem Himmel fällt. Niemand weiß, woher sie kommt. Noch ist es nur Gerede.'};
  if(r===4)return{t:'Glut unter dem Stein',x:'In den Bergen glühen Felsspalten bei Nacht. Alte Leute sagen, das sei schon einmal so gewesen, vor sehr langer Zeit. Wer stark genug ist, wird es bald erfahren.'};
  if(r===GLUT_RANG)return{t:'Die Glut erwacht',x:'Euer Name ist nun so groß, dass ihn auch das hört, was unter der Erde schläft. Die Glut erwacht. Ihr bestimmt, wann ihr euch ihr stellt.'};
  return null}

/** Taten zählen: Daraus entsteht, wofür man die Kompanie kennt. */
function fzTatenZaehlen(c,outcome){if(outcome!=='win'||!c)return;const t=ensureFz().taten;
  if(c.bandId)t.schutz+=1;if(c.crisisBoss)t.schutz+=4;
  if(c.travRob||c.travAtk)t.raub+=3;
  if(c.faction)t.auftrag+=1+(c.diff||1)*.3;
  if(c.vquest||c.story)t.ehre+=2;
  if(c.arena)t.blut+=1;
  try{t.blut+=B.units.filter(u=>u.dead&&u.side!=='p').length*.25}catch(e){}}

/** Ruf der Kompanie aus ihren Taten. */
const RUF={
  schutz:{name:'Beschützer',kurz:'die Schildwacht der Dörfer'},
  raub:{name:'Wölfe',kurz:'gefürchtet auf jeder Handelsstraße'},
  auftrag:{name:'Lohnschwerter',kurz:'treu jedem, der zahlt'},
  ehre:{name:'Ehrenleute',kurz:'Wort und Eid gelten bei euch'},
  blut:{name:'Schlächter',kurz:'wo ihr wart, wächst kein Gras'},
};
function fzRuf(){const f=ensureFz(),t=Object.assign({},f.taten);
  t.schutz+=(S.crisisDone||0)*3;
  /* Reise-Entscheidungen (Teil 48): S.wege fließt mit ein */
  const WEGE={schutz:'schutz',haerte:'blut',gier:'auftrag',ehre:'ehre',wolf:'raub',list:'auftrag'};for(const[k,v]of Object.entries(S.wege||{}))if(WEGE[k]&&typeof v==='number')t[WEGE[k]]+=v*1.5;t.ehre+=Object.keys(S.bund||{}).length*3+Object.keys(S.goals||{}).length*2;
  let best='auftrag',bv=-1;for(const k of Object.keys(RUF))if(t[k]>bv){bv=t[k];best=k}
  return bv<3?null:best}

/** Offene Wege für die Feldzugstafel: das Nächste aus jedem vorhandenen System. */
function fzWege(){const w=[];
  try{const A=typeof storyCur==='function'&&storyCur();if(A)w.push({k:'Geschichte',t:A.title.replace(/^Akt [IV]+ · /,''),n:S.story.target?'Ziel auf der Karte':'wartet noch'})}catch(e){}
  if(S.crisis)w.push({k:'Krise',t:S.crisis.name,n:'Lager auf der Karte'});
  try{const L=(S.nem&&S.nem.list||[]).filter(n=>n.alive&&n.met>0).sort((a,b)=>b.rank-a.rank)[0];if(L)w.push({k:'Erzfeind',t:L.name,n:'Rang '+L.rank})}catch(e){}
  try{S.goals=S.goals||{};let g=null,gp=-1;for(const G of GOALS){if(S.goals[G.id])continue;const[a,b]=G.prog();const p=a/b;if(p>gp){gp=p;g=G}}if(g)w.push({k:'Legende',t:g.name,n:Math.round(gp*100)+' %'})}catch(e){}
  try{if(S.ash){const off=(S.ash.sites||[]).filter(s=>!s.done).length;w.push({k:'Glut',t:S.ash.king?'Der Aschenkönig ist gefallen':'Die Aschenwende',n:S.ash.king?'vollbracht':off+' Orte offen'})}
    else{const r=fzRang();w.push({k:'Glut',t:r>=GLUT_RANG?'Die Glut erwacht':'Die Glut schläft',n:r>=GLUT_RANG?'bald':'ab Rang „'+RUHMRANG[GLUT_RANG].name+'“'})}}catch(e){}
  return w}

/** Karte „Der Weg der Kompanie“ für die Weltkarte. */
function fzTafel(){const f=ensureFz(),r=fzRang(),R=RUHMRANG[r],N=RUHMRANG[r+1],rn=S.renown||0;
  const p=N?Math.min(1,(rn-R.ab)/(N.ab-R.ab)):1;const ruf=fzRuf();
  const gabe=N?(N.gabe==='leg'||N.gabe==='leg2'?'legendäre Ehrengabe':N.gabe?'Ehrengabe':''):'';
  return `<div class="card fz-tafel"><div class="fz-in"><span class="label" style="color:#f0c85a">Der Weg der Kompanie · Rang ${r+1} von ${RUHMRANG.length}</span>
    <div class="card-row"><h3>${esc(R.name)}</h3><span class="num muted">Ruhm ${rn}${N?' / '+N.ab:''}</span></div>
    <span class="track" style="display:block;height:5px"><span style="width:${p*100}%;background:linear-gradient(90deg,#a8692f,#f0c85a)"></span></span>
    <p class="muted" style="margin:.3rem 0 .2rem;font-size:.85rem">${N?`Nächster Rang: <b>${esc(N.name)}</b>${gabe?' · '+gabe:''}${r+1===GLUT_RANG?' · die Glut erwacht':''}`:'Höchster Rang erreicht.'}</p>
    ${ruf?`<p style="margin:.2rem 0;font-size:.85rem">Man kennt euch als <b>${RUF[ruf].name}</b>, ${esc(RUF[ruf].kurz)}.</p>`:''}
    <div class="fz-wege">${fzWege().map(x=>`<div class="fz-weg"><span class="k">${esc(x.k)}</span><span class="t">${esc(x.t)}</span><span class="n">${esc(x.n)}</span></div>`).join('')}</div>
    <button type="button" id="fz-chronik" class="ghost" style="margin-top:.4rem">Was die Barden heute singen</button></div></div>`}

(function(){const st=document.createElement('style');st.textContent=`
.fz-tafel{box-shadow:0 0 0 1px #070809,0 0 0 2px #8a6a2a}
.fz-wege{display:flex;flex-direction:column;gap:.15rem;margin-top:.3rem}
.fz-weg{display:grid;grid-template-columns:5.2rem 1fr auto;gap:.4rem;font-size:.82rem;align-items:baseline}
.fz-weg .k{color:var(--muted);text-transform:uppercase;font-size:.66rem;letter-spacing:.08em}
.fz-weg .t{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.fz-weg .n{color:var(--muted);font-size:.75rem;white-space:nowrap}
.fz-chronik p{line-height:1.5}
.fz-rangup{border:1px solid #8a6a2a;border-radius:6px;padding:.45rem .6rem;background:linear-gradient(180deg,rgba(240,200,90,.12),rgba(0,0,0,.2))}
.fz-rangup .label{color:#f0c85a;margin:0}
`;document.head.appendChild(st)})();

/* ---------------- Enden: eine Chronik aus sechs Achsen ---------------- */

/** Bestimmt alle Achsen des Endes aus dem Spielstand. */
function fzAchsen(){const f=ensureFz(),a={};
  const bund=Object.keys(S.bund||{}).length;
  a.kern=!(S.roster||[]).length?'zerbrochen':S.ash&&S.ash.king?(bund>=3?'buendnis':'koenig'):S.ash?'glut':'still';
  a.ruf=fzRuf()||'auftrag';
  let hb=null,hv=24;for(const h of HOUSES){const v=(S.rep||{})[h.id]||0;if(v>hv){hv=v;hb=h}}a.haus=hb;
  a.dienst=hb&&bund>=2?'alle':hb?'haus':bund>=2?'voelker':'frei';
  const nl=(S.nem&&S.nem.list)||[];const turned=nl.find(n=>n.turned&&n.alive);const lebt=nl.filter(n=>n.alive&&n.met>0).sort((x,y)=>y.rank-x.rank)[0];
  a.erz=turned?'freund':lebt?'lebt':nl.length?'tot':'keine';a.erzName=(turned||lebt||nl.filter(n=>!n.alive).sort((x,y)=>y.rank-x.rank)[0]||{}).name||null;
  const act=(S.story&&S.story.act)||0;a.banner=f.ilsa==='auf'||(S.roster||[]).some(m=>m.name==='Ilsa Dorn')?'ilsa':act>=2?'hart':'offen';a.krone=!!(S.story&&S.story.done);
  const ro=S.roster||[];const gr=(f.gruender||[]).filter(id=>ro.some(m=>m.id===id));
  a.leute=gr.length?'gruender':ro.some(m=>m.lvl>=10)?'veteranen':'namen';
  a.held=ro.slice().sort((x,y)=>(y.kills||0)-(x.kills||0)||y.lvl-x.lvl)[0]||null;
  return a}

/** Die Absätze der Chronik. Jede Achse liefert einen Absatz; zusammen ergeben sie das Ende. */
const ENDE_TEXT={
  kern:{
    zerbrochen:'Das Banner liegt im Schlamm. Keiner ist mehr übrig, der es aufheben könnte.',
    buendnis:'Als der Aschenkönig fiel, standen die Völker Schulter an Schulter mit euch. Die Glut erlosch nicht durch eine Kompanie, sondern durch ein ganzes Land, das ihr geeint hattet.',
    koenig:'Tief im Glutschlund fiel der Aschenkönig unter euren Klingen. Die Asche hörte auf zu fallen, und der Himmel wurde wieder grau wie früher.',
    glut:'Die Glut lodert noch. Doch wo euer Banner weht, wagt sie sich nicht hervor. Man sagt, solange ihr lebt, bleibt sie in der Tiefe.',
    still:'Die Glut schläft noch unter den Bergen. Vielleicht wird sie nie erwachen. Vielleicht wartet sie nur auf einen Namen, der groß genug ist.'},
  ruf:{
    schutz:'Im Land nennt man euch die Schildwacht. In den Dörfern bleibt eine Kerze im Fenster, wenn euer Karren vorüberzieht.',
    raub:'Im Land nennt man euch Wölfe. Händler zahlen doppelt für Geleit, wenn man euch in der Gegend gesehen hat.',
    auftrag:'Im Land nennt man euch Lohnschwerter. Ihr habt nie gefragt, wofür, nur wie viel. Und ihr habt jedes Mal geliefert.',
    ehre:'Im Land nennt man euch Ehrenleute. Ein Handschlag von euch wog mehr als ein Siegel.',
    blut:'Im Land nennt man euch Schlächter. Mütter erschrecken ihre Kinder mit eurem Namen.'},
  dienst:{
    alle:'Adel und Völker schuldeten euch gleichermaßen. {haus} schrieb euren Namen in seine Chronik, und die Völker hinter den Grenzen sangen ihn in ihren eigenen Sprachen.',
    haus:'{haus} hat euch am meisten zu verdanken. In ihren Hallen hängt bis heute ein Schild mit eurem Wappen.',
    voelker:'Nicht die Fürsten, sondern die alten Völker nannten euch Freunde. Ihre Bündnisse hielten länger als jeder Vertrag aus Pergament.',
    frei:'Ihr habt keinem Herrn gedient. Wer euch rief, musste zahlen, und wer euch bezahlte, besaß euch trotzdem nicht.'},
  erz:{
    tot:'Eure Erzfeinde liegen alle in der Erde.{erzSatz}',
    lebt:'Einer bleibt: {erz}. Irgendwo zählt er noch immer die Tage bis zur nächsten Begegnung.',
    keine:'Kein Feind hat sich euch lange genug in den Weg gestellt, um einen Namen zu bekommen. Wer euch begegnete, war danach still.',
    freund:'{erz} kam einst als Feind und blieb als Waffenbruder. Kaum jemand glaubt die Geschichte, aber sie ist wahr.'},
  banner:{
    ilsa:'Ilsa Dorn ritt an eurer Seite. Aus der Grauen Wölfin wurde eine Hüterin des Grauen Banners.',
    hart:'Ilsa Dorn ging zum Henker. Manche sagen, das war gerecht. Andere sagen, das Graue Banner habe damals ein Stück Gnade verloren.',
    offen:'Das alte Graue Banner, das Corvin stahl, blieb eine Geschichte, die Mutter Wendel am Feuer erzählt.'},
  leute:{
    gruender:'Von denen, die am ersten Tag dabei waren, leben noch {gruender}. Sie sitzen jeden Abend am selben Feuer und widersprechen sich bei jeder Geschichte.',
    veteranen:'Die Gründer sind fort, doch {held} trägt ihr Erbe. Neue Gesichter lernen von ihm, wie man eine Klinge hält und wann man sie senkt.',
    namen:'Am Ende bleiben die Namen im Buch der Kompanie. Mutter Wendel liest sie jeden Winter laut vor.'},
};

/** Setzt die Chronik zusammen. Gibt Titel und Absätze zurück. */
function fzChronik(){const a=fzAchsen();const f=ensureFz();
  const gr=(f.gruender||[]).map(id=>(S.roster||[]).find(m=>m.id===id)).filter(Boolean).map(m=>m.name);
  const fill=s=>s.replace('{haus}',a.haus?a.haus.name:'Ein Fürstenhaus').replace('{erz}',a.erzName||'ein alter Feind').replace('{held}',a.held?a.held.name:'ein Veteran')
    .replace('{gruender}',gr.length===1?gr[0]:gr.slice(0,-1).join(', ')+' und '+gr[gr.length-1]).replace('{erzSatz}',a.erzName?' Der letzte von ihnen war '+a.erzName+'.':'');
  const titel={zerbrochen:'Das Ende des Banners',buendnis:'Das Land in Einigkeit',koenig:'Der Fall des Aschenkönigs',glut:'Die Wacht gegen die Glut',still:'Was die Barden heute singen'}[a.kern];
  const abs=[ENDE_TEXT.kern[a.kern],ENDE_TEXT.ruf[a.ruf],ENDE_TEXT.dienst[a.dienst],ENDE_TEXT.erz[a.erz],ENDE_TEXT.banner[a.banner]+(a.krone?' Die Bleiche Krone ist nur noch Staub, das weiß jedes Kind.':''),a.kern==='zerbrochen'?'':ENDE_TEXT.leute[a.leute]].filter(Boolean).map(fill);
  return{titel,abs,a}}

/** Zeigt die Chronik. final = echtes Ende (König gefallen oder Kompanie zerbrochen). */
function fzChronikZeigen(final,weiter){const c=fzChronik();
  showOverlay(`<div class="saga fz-chronik"><span class="label">${final?'Das Ende · Tag '+S.day:'Chronik der Kompanie · Tag '+S.day}</span><h2>${esc(c.titel)}</h2><p class="saga-text">${c.abs.map(esc).join('<br><br>')}</p>
    <p class="hint">${final&&c.a.kern!=='zerbrochen'?'Das ist euer Ende. Die Welt dreht sich weiter, ihr könnt endlos weiterspielen.':final?'':'So würde man heute von euch erzählen. Was ihr tut, ändert, wie die Geschichte endet.'}</p>
    <button class="primary" id="fz-ch-ok">${final&&c.a.kern==='zerbrochen'?'Schließen':'Weiter'}</button></div>`);
  $('fz-ch-ok').onclick=()=>{closeOverlay();if(weiter)weiter()}}

/* ---------------- Einhängen ---------------- */

const goalCheck__47_vor=goalCheck;
/** Schicht 47: Ruhmesrang und Ende der Aschenwende prüfen (nach jedem Kampf und jeden Tag). */
function goalCheck__47(notes){const r=goalCheck__47_vor.apply(this,arguments);
  try{fzRangCheck(notes);const f=ensureFz();if(S.ash&&S.ash.king&&!f.ende){f.ende=S.day;chron('Der Aschenkönig ist gefallen. Die Chronik des Grauen Banners ist geschrieben.');if(notes)FZ.ende=true;else FZ.endeTag=true}}catch(e){errLog('feldzug',e&&e.message,'goalCheck')}
  return r}
goalCheck=goalCheck__47;

const renderWorld__47_vor=renderWorld;
/** Schicht 47: Die Feldzugstafel steht auf der Weltkarte gleich unter dem Ort, außerhalb der aufklappbaren Lage. */
function renderWorld__47(){const r=renderWorld__47_vor.apply(this,arguments);
  try{const p=$('wpanel');if(p&&!$('view-world').hidden){const old=p.querySelector('.fz-tafel');if(old)old.remove();
    const box=document.createElement('div');box.innerHTML=fzTafel();const t=box.firstElementChild;const u=p.querySelector(':scope>.unitcard');if(u)u.after(t);else p.prepend(t);
    const b=$('fz-chronik');if(b)b.onclick=()=>fzChronikZeigen(false,()=>renderWorld());
    if(FZ.endeTag&&!$('overlay-root').innerHTML){FZ.endeTag=false;setTimeout(()=>fzChronikZeigen(true,()=>renderWorld()),60)}}}
  catch(e){errLog('feldzug',e&&e.message,'renderWorld')}
  return r}
renderWorld=renderWorld__47;

const storyIlsa__47_vor=storyIlsa;
function storyIlsa__47(){ensureFz().ilsa='auf';return storyIlsa__47_vor.apply(this,arguments)}
storyIlsa=storyIlsa__47;

const applyRace__47_vor=applyRace;
/** Schicht 47: Moral zu Kampfbeginn je Ruhmesrang. */
function applyRace__47(u,race){const o=applyRace__47_vor.apply(this,arguments);try{if(o&&o.side==='p'&&S&&S.fz)o.morale=Math.min(100,(o.morale||0)+RANG_MORAL*fzRang())}catch(e){}return o}
applyRace=applyRace__47;

/** Ergänzt das Ergebnisfenster um Rangaufstieg und Chronik des Endes. */
function fzErgebnisB(d){
  const anchor=d.querySelector('.fz-promo')||d.querySelector('.abk-sum')||d.querySelector(':scope>p.muted');if(!anchor)return;
  if(FZ.rangUp&&FZ.rangUp.length){const box=document.createElement('div');box.className='fz-rangup';const R=RUHMRANG[FZ.rangUp[FZ.rangUp.length-1]];
    box.innerHTML=`<span class="label">Neuer Ruhmesrang</span><p style="margin:.2rem 0"><b>${esc(R.name)}</b> · ${esc(R.text)}</p><p class="muted" style="margin:0;font-size:.82rem">Ehrengabe liegt bei der Beute. Moral zu Kampfbeginn +${RANG_MORAL*fzRang()}.</p>`;anchor.after(box)}
  if(FZ.ende||!(S.roster||[]).length){const c=fzChronik();const det=document.createElement('details');det.className='abk fz-ende';det.open=true;
    det.innerHTML=`<summary><span>${FZ.ende?'Das Ende':'Chronik der Kompanie'}: ${esc(c.titel)}</span></summary><div class="abk-body">${c.abs.map(p=>`<p class="saga-text" style="margin:0">${esc(p)}</p>`).join('')}${FZ.ende?'<p class="hint" style="margin:0">Das ist euer Ende. Ihr könnt endlos weiterspielen.</p>':''}</div>`;
    (d.querySelector('.fz-rangup')||anchor).after(det)}}

/* ---------------- Glut an den Ruhm koppeln (Teil 46, Aschenwende) ---------------- */
/** true: Die Aschenflut steigt nur durch eure Taten (besiegte Glutorte), nicht mit dem Kalender. */
const FLUT_NACH_TATEN=true;
if(typeof ashDue==='function'){
  const ashDue__47_vor=ashDue;
  /** Schicht 47: Die Aschenwende beginnt mit dem Ruhmesrang „Heerbann“, nie durch bloßes Warten. */
  var ashDue__47=function(){try{if(typeof ashOn==='function'&&ashOn())return false;return !!(S.roster&&S.roster.length)&&fzRang()>=GLUT_RANG}catch(e){errLog('feldzug',e&&e.message,'ashDue');return false}};
  ashDue=ashDue__47;
}
if(typeof ashFlutStufe==='function'&&FLUT_NACH_TATEN){
  const ashFlutStufe__47_vor=ashFlutStufe;
  /** Schicht 47: Flutstufe = 1 + besiegte Glutorte. Wer wartet, verliert nichts. */
  var ashFlutStufe__47=function(){try{const a=S.ash;const done=(a.sites||[]).filter(s=>s.done).length;return Math.min(typeof ASH_MAXSTAGE==='number'?ASH_MAXSTAGE:5,Math.max(a.stage||1,1+done))}catch(e){errLog('feldzug',e&&e.message,'ashFlutStufe');return (S.ash&&S.ash.stage)||1}};
  ashFlutStufe=ashFlutStufe__47;
}
