'use strict';
/* Sold und Stahl – Ausrüsten ohne Umwege (Teil 310)
   Ein Fenster für alles: Waffe, Rüstung und Beigabe über drei Reiter, Söldner über die Pfeile wechseln.
   Das Fenster bleibt nach dem Anlegen offen, das abgelegte Stück liegt sofort wieder in der Liste (Rückgängig = antippen).
   Jede Karte zeigt, was sich an den Werten dieses Söldners ändert (alt → neu).
   Umgekehrter Weg: „Geben“ an jedem Lagerstück im Zeughaus oder Tross zeigt, wem es am meisten bringt.
   Das Zeughaus zeigt immer nur eine Warengruppe statt einer langen Liste. */

/** Stellschrauben (Ausrüsten). */
const AR310={
  /** Ab diesem Vorsprung (Verhältnis der Bewertung) gilt ein Stück als stärker. */
  abVorsprung:1.05,
  /** So viele Punkte Rüstung ist ein Punkt Initiative, Abwehr oder Leben in der Bewertung wert. */
  gewicht:{init:.5,md:3,rd:3,hpMax:1},
};
const SLOT310={w:{n:'Waffe',m:'Waffen',f:'weapon',q:'wq'},a:{n:'Rüstung',m:'Rüstungen',f:'armor',q:'aq'},t:{n:'Beigabe',m:'Beigaben',f:'trinket',q:null}};
/** Zustand des offenen Fensters: Söldner, Platz, letzte Meldung. */
const AW310={id:null,slot:'w',meldung:''};

/** Angelegtes Stück eines Platzes als Gegenstand {t,k,q} oder null. */
function an310(m,slot){const s=SLOT310[slot],k=m[s.f];return k?{t:slot,k,q:s.q?m[s.q]||0:0}:null}
/** Söldner, wie er mit diesem Stück wäre (Kopie, das Original bleibt unberührt). */
function mit310(m,it){const s=SLOT310[it.t],o={...m,[s.f]:it.k};if(s.q)o[s.q]=it.q||0;return o}
/** Lager nach Art, je Gegenstand nur das beste Exemplar (genau das nimmt equipItem) mit Anzahl. */
function lager310(slot){const o={};S.stash.forEach(x=>{if(x.t!==slot||!itemDef(x))return;const e=o[x.k];if(!e)o[x.k]={t:slot,k:x.k,q:x.q||0,n:1};else{e.n++;e.q=Math.max(e.q,x.q||0)}});return Object.values(o)}
/** Kampfweise einer Waffe: Fernkampf, Schild oder Nahkampf. Nur innerhalb einer Kampfweise wird empfohlen. */
function weise310(k){const w=WEAPONS[k];return !w?'':w.ranged||w.range>2?'fern':(w.mdef||0)>0&&(w.rdef||0)>0?'schild':'nah'}
/** Bewertung eines Stücks für diesen Söldner (nur zum Sortieren und für den Hinweis „stärker“). */
function wert310(m,it){const e=eff(mit310(m,it));
  if(it.t==='w'){const w=WEAPONS[it.k],st=(weise310(it.k)==='fern'?e.rs:e.ms)+(w.hit||0);return (w.min+w.max)/2*(1+.1*(it.q||0))/Math.max(1,w.ap)*clamp(st,5,150)*(1+(w.armor||0)*.2)}
  if(it.t==='a'){const g=AR310.gewicht;return e.armor+e.init*g.init+e.md*g.md+e.rd*g.rd+e.hpMax*g.hpMax}
  return itemTier(it)*1000+(itemDef(it).price||0)}
/** Ist das Lagerstück für diesen Söldner klar stärker als das angelegte? Beigaben nur bei leerem Platz. */
function staerker310(m,it){const c=an310(m,it.t);if(it.t==='t')return !c;if(!c)return true;
  if(it.t==='w'&&weise310(it.k)!==weise310(c.k))return false;return wert310(m,it)>wert310(m,c)*AR310.abVorsprung}
/** Liegt für diesen Platz etwas Stärkeres im Lager? */
function besseres310(m,slot){return lager310(slot).some(it=>staerker310(m,it))}

/** Wertänderungen durch ein Stück: [{n,a,b,gut}] mit alt und neu. it=null heißt ablegen. */
function aenderung310(m,it,slot){slot=slot||it.t;const c=an310(m,slot),o=[];const z=(n,a,b,u,klein)=>{a=Math.round(a*10)/10;b=Math.round(b*10)/10;if(a!==b)o.push({n,a:a+(u||''),b:b+(u||''),gut:klein?b<a:b>a})};
  if(slot==='w'){const x=WEAPONS[it.k],y=WEAPONS[c.k],f=(w,q)=>(w.min+w.max)/2*(1+.1*(q||0));
    z('Schaden',Math.round(f(y,c.q)),Math.round(f(x,it.q)));z('Treffer',y.hit||0,x.hit||0);z('AP',y.ap,x.ap,'',true);z('Reichweite',y.range||1,x.range||1);
    z('Abwehr nah',y.mdef||0,x.mdef||0);z('Abwehr fern',y.rdef||0,x.rdef||0);z('gegen Rüstung',Math.round((y.armor||0)*100),Math.round((x.armor||0)*100),' %')}
  const e=eff(m),n=eff(it?mit310(m,it):{...m,trinket:null});
  [['armor','Rüstung'],['hpMax','Leben'],['ms','Nahkampf'],['rs','Fernkampf'],['md','Abwehr nah'],['rd','Abwehr fern'],['init','Initiative'],['ap','AP je Runde']].forEach(([k,l])=>z(l,e[k],n[k]));
  if(slot==='t'){const a=c?itemDef(c).fx||{}:{},b=it?itemDef(it).fx||{}:{};const da=new Set(['hp','armor','ms','rs','md','rd','init','ap']);
    new Set([...Object.keys(a),...Object.keys(b)]).forEach(k=>{if(da.has(k))return;const p=k==='dmg'||k==='xp',g=p?100:1;z(k==='dmg'?'Schaden':k==='xp'?'Erfahrung':FX_N[k]||k,(a[k]||0)*g,(b[k]||0)*g,p?' %':'')})}
  return o}
function aendHTML310(l){return l.length?l.map(d=>`<span class="diff ${d.gut?'up':'down'}">${esc(d.n)} ${d.a} → <b>${d.b}</b></span>`).join(''):'<span class="diff gleich">gleiche Werte</span>'}
function stern310(it){const d=itemDef(it);return (d.legendary?'★ ':'')+esc(d.name)+(it.q?' +'+it.q:'')}

/* ---------- Fenster: Söldner ausrüsten ---------- */
function karte310(m,it){return `<button type="button" class="eq-card aw-k t${itemTier(it)}" data-eq="${esc(it.k)}">${itemIcon(it)}<span class="eq-b"><b>${stern310(it)}${it.n>1?` <small>×${it.n}</small>`:''}${staerker310(m,it)?`<i class="aw-plus">${it.t==='t'?'Platz frei':'▲ stärker'}</i>`:''}</b><span class="istat">${esc(itemStats(it))}</span><span class="diffs">${aendHTML310(aenderung310(m,it))}</span></span></button>`}
function inhalt310(){const m=S.roster.find(x=>x.id===AW310.id),slot=AW310.slot,N=SLOT310[slot],c=an310(m,slot);
  const l=lager310(slot).filter(it=>!c||it.k!==c.k||it.q>c.q).map(it=>({it,w:wert310(m,it),s:staerker310(m,it)})).sort((a,b)=>b.s-a.s||b.w-a.w).map(x=>x.it);
  let liste;if(slot==='w'){const art=c?weise310(c.k):'',p=l.filter(i=>weise310(i.k)===art),r=l.filter(i=>weise310(i.k)!==art);
    liste=p.map(i=>karte310(m,i)).join('')+(r.length?`<span class="aw-t">Andere Kampfweise</span>${r.map(i=>karte310(m,i)).join('')}`:'')}
  else liste=l.map(i=>karte310(m,i)).join('');
  const viele=S.roster.length>1;
  return `<div class="aw-kopf">${viele?'<button type="button" class="aw-pf" data-aw="-1" aria-label="Vorheriger Söldner">‹</button>':''}<span class="aw-wer">${smallFig(m)}<span><b>${esc(m.name)}</b><small>${esc(JOBS[m.job].name)} · Stufe ${m.lvl}</small></span></span>${viele?'<button type="button" class="aw-pf" data-aw="1" aria-label="Nächster Söldner">›</button>':''}</div>
    <div class="aw-tabs" role="tablist">${['w','a','t'].map(s=>`<button type="button" role="tab" aria-selected="${s===slot}" class="${s===slot?'on':''}" data-aws="${s}">${SLOT310[s].n}${besseres310(m,s)?'<i class="aw-pkt" title="Stärkeres im Lager"></i>':''}</button>`).join('')}</div>
    ${c?`<div class="eq-card cur aw-cur t${itemTier(c)}">${itemIcon(c)}<div class="eq-b"><small>Angelegt</small><b>${stern310(c)}</b><span class="istat">${esc(itemStats(c))}</span></div>${slot==='t'?'<button type="button" data-eq="">Ablegen</button>':''}</div>`:`<div class="aw-leer">Keine ${N.n} angelegt</div>`}
    <p class="aw-m" role="status">${AW310.meldung?esc(AW310.meldung):l.length?'Antippen legt an.':''}</p>
    <div class="aw-liste">${liste||`<p class="muted">Keine ${N.m} im Lager. Im Zeughaus einer Stadt gibt es Nachschub.</p>`}</div>
    <button type="button" class="primary aw-zu" data-awzu="1">Fertig</button>`}
/** Zeichnet das Fenster; ist es schon offen, wird nur der Inhalt getauscht (kein erneutes Aufklappen). */
function zeige310(oben){let el=document.querySelector('#overlay-root .aw310');const h=inhalt310(),y=el&&!oben?(el.querySelector('.aw-liste')||{}).scrollTop||0:0;
  if(!el){showOverlay(`<div class="aw310">${h}</div>`,true);el=document.querySelector('#overlay-root .aw310');el.closest('.dialog').classList.add('dlg310');el.addEventListener('click',klick310);
    el.closest('.overlay').addEventListener('click',e=>{if(e.target===e.currentTarget)closeOverlay()})}
  else el.innerHTML=h;
  const li=el.querySelector('.aw-liste');if(li)li.scrollTop=y}
function klick310(e){const b=e.target.closest('button');if(!b)return;const m=S.roster.find(x=>x.id===AW310.id);
  if(b.dataset.awzu||!m){closeOverlay();return}
  if(b.dataset.aws){AW310.slot=b.dataset.aws;AW310.meldung='';zeige310(true);return}
  if(b.dataset.aw){const i=S.roster.indexOf(m),n=S.roster.length;const x=S.roster[(i+ +b.dataset.aw+n)%n];AW310.id=campSel=x.id;AW310.meldung='';zeige310(true);renderCamp();return}
  if(b.dataset.eq!==undefined){const alt=an310(m,AW310.slot),k=b.dataset.eq||null;equipItem(m,AW310.slot,k);save();
    const neu=an310(m,AW310.slot);AW310.meldung=k?`${itemDef(neu).name} angelegt.${alt&&alt.k!=='kleidung'?' Das alte Stück liegt im Lager.':''}`:`${itemDef(alt).name} abgelegt.`;
    try{if(typeof snd==='function')snd('ruestung',{vol:.5})}catch(x){errLog('ausruesten',String(x),'snd')}
    zeige310(true);renderCamp()}}
/** Öffnet das Ausrüsten-Fenster (ersetzt die einfache Liste aus js/21). */
function openEquip__310(id,slot){if(!S.roster.some(x=>x.id===id))return;AW310.id=id;AW310.slot=slot||'w';AW310.meldung='';zeige310(true)}
openEquip=openEquip__310;

/* ---------- Fenster: Lagerstück geben ---------- */
/** Zeigt alle Söldner mit der Wertänderung durch dieses Stück; Antippen legt es an. */
function geben310(t,k){const it=lager310(t).find(x=>x.k===k);if(!it)return;
  const l=S.roster.map(m=>({m,hat:(an310(m,t)||{}).k===k,s:staerker310(m,it),w:it.t==='t'?0:it.t==='w'?wert310(m,it):wert310(m,it)/Math.max(1,an310(m,t)?wert310(m,an310(m,t)):1)})).sort((a,b)=>a.hat-b.hat||b.s-a.s||(t==='w'?(weise310(b.m.weapon)===weise310(k))-(weise310(a.m.weapon)===weise310(k)):0)||!!b.m.deployed-!!a.m.deployed||b.w-a.w);
  showOverlay(`<div class="aw310"><div class="eq-card cur aw-cur t${itemTier(it)}">${itemIcon(it)}<div class="eq-b"><small>Wem geben?</small><b>${stern310(it)}</b><span class="istat">${esc(itemStats(it))}</span></div></div>
    <div class="aw-liste">${l.map(({m,s})=>{const c=an310(m,t);return `<button type="button" class="eq-card aw-k" data-an="${m.id}">${smallFig(m)}<span class="eq-b"><b>${esc(m.name)}${s?`<i class="aw-plus">${t==='t'?'Platz frei':'▲ stärker'}</i>`:''}</b><span class="istat">${m.deployed?'Im Einsatz':'Reserve'} · trägt ${c?stern310(c):'nichts'}</span><span class="diffs">${aendHTML310(aenderung310(m,it))}</span></span></button>`}).join('')}</div>
    <button type="button" class="aw-zu" data-awzu="1">Abbrechen</button></div>`,true);
  const el=document.querySelector('#overlay-root .aw310');el.closest('.dialog').classList.add('dlg310');
  el.closest('.overlay').addEventListener('click',e=>{if(e.target===e.currentTarget)closeOverlay()});
  el.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.awzu){closeOverlay();return}
    const m=S.roster.find(x=>x.id==b.dataset.an);if(!m)return;equipItem(m,t,k);save();closeOverlay();campSel=m.id;AW310.id=m.id;AW310.slot=t;AW310.meldung=`${itemDef(it).name} angelegt.`;renderCamp();zeige310(true)}}

/* ---------- Zeughaus: eine Warengruppe statt langer Liste ---------- */
let ZH310='w';
function zeughaus310(){const g=document.querySelector('#view-camp .ishop');if(!g)return;
  g.querySelectorAll('.icard').forEach(c=>{const s=c.querySelector('[data-act="sell"]'),b=c.querySelector('[data-act="buy"]');let t,k;
    if(s){const it=S.stash[+s.dataset.i];if(it){t=it.t;k=it.k}}else if(b&&S.stash.some(x=>x.t===b.dataset.t&&x.k===b.dataset.k)){t=b.dataset.t;k=b.dataset.k}
    if(!t||!S.roster.length)return;const x=document.createElement('button');x.type='button';x.className='geben310';x.dataset.gebt=t;x.dataset.gebk=k;x.textContent='Geben';c.querySelector('.icard-p').append(x)});
  if(!townHere())return;
  let art='w';const da={};[...g.children].forEach(e=>{if(e.classList.contains('label')||e.classList.contains('muted')){const x=e.textContent;art=/^Lager/.test(x)?'l':/^(Waffen|Kein Waffen)/.test(x)?'w':/^(Rüstungen|Kein Platt)/.test(x)?'a':/^Beigaben/.test(x)?'t':art}
    e.dataset.zh=art;da[art]=1});
  if(!da[ZH310])ZH310=Object.keys(da)[0]||'l';
  const nav=document.createElement('nav');nav.className='zh310';nav.innerHTML=[['w','Waffen'],['a','Rüstungen'],['t','Beigaben'],['l','Lager'+(S.stash.length?' '+S.stash.length:'')]].filter(x=>da[x[0]]).map(([k,n])=>`<button type="button" data-zhw="${k}">${n}</button>`).join('');
  g.before(nav);const setze=()=>{[...g.children].forEach(e=>{e.classList.toggle('zh-weg',e.dataset.zh!==ZH310)});nav.querySelectorAll('button').forEach(b=>{b.classList.toggle('on',b.dataset.zhw===ZH310);b.setAttribute('aria-pressed',b.dataset.zhw===ZH310)})};
  nav.onclick=e=>{const b=e.target.closest('button');if(!b)return;e.stopPropagation();ZH310=b.dataset.zhw;setze()};setze()}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-gebt]');if(!b)return;e.stopPropagation();geben310(b.dataset.gebt,b.dataset.gebk)},true);
const renderCamp__310_vor=renderCamp;
/** Schicht 310: Zeughaus nach Warengruppen, „Geben“ an jedem Lagerstück. */
function renderCamp__310(){const r=renderCamp__310_vor.apply(this,arguments);try{if(campTab==='zeughaus')zeughaus310()}catch(e){errLog('zeughaus',String(e&&e.stack||e).slice(0,250),'zeughaus310')}return r}
renderCamp=renderCamp__310;

(function(){const st=document.createElement('style');st.id='ar310-css';st.textContent=`
.dialog.dlg310{max-width:640px;overflow:hidden;padding:1rem}
.aw310{display:flex;flex-direction:column;gap:.55rem;min-height:0;min-width:0;max-height:calc(88vh - 2rem)}
.aw-kopf{display:flex;align-items:center;gap:.5rem}
.aw-wer{flex:1;min-width:0;display:flex;align-items:center;gap:.6rem}
.aw-wer>span:last-child{min-width:0;display:flex;flex-direction:column;line-height:1.15}
.aw-wer b{font-family:var(--font-display);font-weight:400;font-size:1.3rem;color:#f0d9c8;overflow-wrap:anywhere}.aw-wer small{color:#b8a598}
.aw-wer .fig.small{width:48px;height:48px;flex:0 0 auto}
.aw-pf{width:46px;height:46px;padding:0;font-size:1.6rem;line-height:1;flex:0 0 auto}
.aw-tabs,.zh310{display:flex;gap:.3rem}
.aw-tabs button,.zh310 button{flex:1;min-height:44px;padding:.3rem .2rem;font-family:var(--font-body);font-size:.95rem;position:relative;background:#171210;color:#b8a598;box-shadow:inset 0 0 0 1px #3a2c25}
.aw-tabs button.on,.zh310 button.on{background:#3a1e12;color:#ffb48c;box-shadow:inset 0 0 0 1px #e0622f}
.aw-pkt{display:inline-block;width:8px;height:8px;border-radius:50%;background:#9bd17a;margin-left:.35rem;vertical-align:middle}
.aw-cur .ic{width:50px;height:50px}
.aw-leer{padding:.8rem;text-align:center;color:#b8a598;border:1px dashed #57443a;border-radius:3px}
.aw-m{margin:0;min-height:1.3em;font-size:.9rem;color:#cdbcae}
.aw-liste{flex:1 1 auto;min-height:0;overflow-y:auto;overscroll-behavior:contain;display:flex;flex-direction:column;gap:.45rem;padding:2px;-webkit-overflow-scrolling:touch}
.aw-t{margin-top:.4rem;color:#b8a598;font-style:italic;font-size:.9rem}
.dialog .aw-liste .aw-k{flex:0 0 auto;width:100%;grid-template-columns:auto minmax(0,1fr);padding:.5rem .6rem;font-family:var(--font-body);font-size:.95rem;font-weight:400;letter-spacing:0;text-transform:none;text-align:left;color:inherit;cursor:pointer;align-self:stretch;min-width:0}
.aw-k .fig.small{width:48px;height:48px}
.aw-k .eq-b>b{display:block}.aw-k .diffs{display:flex;flex-wrap:wrap;gap:.25rem;margin-top:.15rem}
.aw-k .diff{display:inline-block;white-space:nowrap}.aw-k .diff.gleich{color:#a8968a;background:none;padding-left:0}
.aw-plus{font-style:normal;font-weight:700;font-size:.78rem;color:#a9dd88;margin-left:.45rem;white-space:nowrap}
.dialog .aw-zu{flex:0 0 auto;min-height:46px;width:100%;align-self:stretch}
.zh310{margin-bottom:.6rem}.zh-weg{display:none!important}
.icard-p .geben310{background:#24301b;color:#c4e8ac;box-shadow:inset 0 0 0 1px #56743f}
@media (max-width:700px){.aw310{max-height:calc(88vh - 1.6rem - env(safe-area-inset-bottom))}body:not(.in-battle) .dialog.dlg310{padding:.8rem .8rem calc(.8rem + env(safe-area-inset-bottom))}
  .zh310{position:sticky;top:var(--toph,0px);z-index:14;background:#161211;padding:.3rem 0}
  .ishop .icard{grid-template-columns:auto minmax(0,1fr)}.ishop .icard-p{grid-column:1/-1;flex-direction:row;align-items:center;gap:.4rem}.ishop .icard-p .num{margin-right:auto}.ishop .icard-p .num::after{content:' Gold'}
  .ishop .icard-p button{min-height:40px;padding:.25rem .9rem;font-size:.9rem}}
`;document.head.appendChild(st)})();
