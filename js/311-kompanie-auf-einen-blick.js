'use strict';
/* Sold und Stahl – Kompanie auf einen Blick (Teil 311)
   Was der Spieler ständig braucht, steht ohne Scrollen auf einem Bildschirm: Söldner wechseln, Ausrüstung,
   offene Steigerungen und Talente, Werte. Seltenes rückt darunter.
   Baut nur die fertige Seite um (alle Schichten von sheetHTML und renderCamp bleiben gültig). */

/** Stellschrauben: ab welcher Breite die Handy-Fassung gilt. */
const KB311={handy:860};

/** Offene Entscheidungen eines Söldners als Knöpfe, in jedem Reiter sichtbar. */
function aktionen311(m){const o=[];const tp=(m.tp||0)>0&&availableCount(m)>0;
  if(m.points>0)o.push(`<button type="button" class="primary" data-akarte="${m.id}">Werte steigern${m.points>1?` · ${m.points}`:''}</button>`);
  if(canAdvance(m))o.push(`<button type="button" class="primary" data-act="advance" data-id="${m.id}">${jobTier(m.job)===1?'Laufbahn wählen':'Meister werden'}</button>`);
  else if(m.lvl>=2&&m.job==='rekrut'&&sheetTab!=='laufbahn')o.push('<button type="button" class="primary" data-act="stab" data-tab="laufbahn">Laufbahn wählen</button>');
  o.push(`<button type="button" class="${tp?'primary':''}" data-act="tree" data-id="${m.id}">Talente${tp?` · ${m.tp}`:''}</button>`);
  return o.join('')}

/** Ordnet den Charakterbogen: Kopf mit Porträt, Ausrüstung, Entscheidungen, dann die Reiter. */
function bogen311(){const V=$('view-camp'),sh=V.querySelector('.sheet');if(!sh||sh.classList.contains('kb311'))return;const m=S.roster.find(x=>x.id===campSel);if(!m)return;
  sh.classList.add('kb311');const haupt=sh.querySelector('.sheet-main'),pane=sh.querySelector('.sheet-pane'),slots=sh.querySelector('.slots'),stage=sh.querySelector('.stage');
  // Ausrüstung und Entscheidungen direkt über die Reiter
  slots.querySelectorAll('.slot').forEach(b=>{const s=b.dataset.slot,alt=b.querySelector('.slot-more');if(alt)alt.remove();if(besseres310(m,s))b.insertAdjacentHTML('beforeend',`<span class="auf311" title="Im Lager liegt Stärkeres">▲</span>`)});
  const akt=document.createElement('div');akt.className='akt311';akt.innerHTML=aktionen311(m);haupt.prepend(slots,akt);
  pane.querySelectorAll(':scope>.perks,:scope>[data-act="tree"],:scope>[data-act="advance"]').forEach(e=>e.remove());
  // Lebensbalken und Erfahrung im Kopf, damit sie in jedem Reiter sichtbar sind
  const e=eff(m),who=sh.querySelector('.sh-who');who.insertAdjacentHTML('beforeend',`<span class="hp311" title="Leben"><i style="width:${clamp(m.hp/e.hpMax*100,0,100)}%"></i></span><small class="num">Leben ${m.hp}/${e.hpMax} · Stufe ${m.lvl}</small>`);
  if(innerWidth<=KB311.handy){sh.querySelector('.sheet-head').prepend(stage);stage.setAttribute('role','button');stage.tabIndex=0;stage.setAttribute('aria-label','Bild vergrößern');
    const gross=()=>{sh.classList.toggle('bild311')};stage.onclick=gross;stage.onkeydown=ev=>{if(ev.key==='Enter'||ev.key===' '){ev.preventDefault();gross()}}}}

/** Reihenfolge der Seite: erst die Leute, dann Kasse, Ratgeber und Erzählung. */
function seite311(){const V=$('view-camp'),pane=V.querySelector('.tab-pane'),rl=V.querySelector('.rlist');if(!pane||!rl)return;const sec=rl.closest('.sec');
  V.classList.add('blick311');const handy=innerWidth<=KB311.handy;
  rl.style.setProperty('--kopf311',Math.max(5,Math.min(8,S.roster.length)));
  rl.querySelectorAll('.rentry').forEach(b=>{const m=S.roster.find(x=>x.id==b.dataset.id);if(!m)return;const n=b.querySelector('.rinfo b');b.setAttribute('aria-label',m.name+', '+JOBS[m.job].name+', Stufe '+m.lvl);b.setAttribute('aria-pressed',m.id===campSel);if(handy&&n){const v=m.name.split(' ')[0];n.textContent=v.length>8?v.slice(0,7)+'.':v;n.classList.toggle('lang',v.length>6);b.title=m.name}});
  pane.prepend(sec);const kasse=sec.querySelector(':scope>.kasse');if(kasse)sec.append(kasse);
  if(handy){const kopf=sec.querySelector(':scope>.sec-head');if(kopf)sec.append(kopf);const rat=pane.querySelector('.kfalte[data-k="Ratgeber"]');if(rat)sec.after(rat)}}

const renderCamp__311_vor=renderCamp;
/** Schicht 311: ordnet die Kompanie-Seite nach Wichtigkeit. */
function renderCamp__311(){const r=renderCamp__311_vor.apply(this,arguments);const V=$('view-camp');V.classList.remove('blick311');
  try{if(campTab==='kompanie'&&S.roster.length){seite311();bogen311()}}catch(e){errLog('kompanie-blick',String(e&&e.stack||e).slice(0,250),'311')}return r}
renderCamp=renderCamp__311;

(function(){const st=document.createElement('style');st.id='kb311-css';st.textContent=`
.kb311 .srow .gain{display:none}
.kb311 .slots{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:.4rem}
.kb311 .slot{position:relative;min-height:64px}
.kb311 .slot-l b{white-space:normal;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}
.kb311 .slot-l small{text-transform:none;letter-spacing:.02em;font-family:var(--font-body);font-size:.78rem}
.auf311{position:absolute;top:4px;right:4px;width:20px;height:20px;display:grid;place-items:center;border-radius:50%;background:#2c4420;color:#b9ee98;font-size:.66rem;box-shadow:0 0 0 1px #6c9a4e}
.akt311{display:flex;gap:.4rem}.akt311 button{flex:1;min-height:46px;min-width:0;padding:.4rem .5rem;font-size:1.05rem;white-space:nowrap}
.kb311 .doll>.wline{display:none}
.hp311{display:block;height:6px;border-radius:3px;background:#0c0908;overflow:hidden;margin-top:.35rem;box-shadow:0 0 0 1px #2e2320}.hp311 i{display:block;height:100%;background:linear-gradient(90deg,#8d2f1a,#d9583a)}
.sh-who>small.num{color:#b8a598;font-size:.85rem}
@media (min-width:861px){.hp311,.sh-who>small.num{display:none!important}}
@media (min-width:861px){.kb311 .stage.has-pt{height:300px}}
@media (max-width:${KB311.handy}px){
  .blick311 .tab-pane>.sec{padding:.45rem}
  #view-camp.blick311{margin-top:-8px}
  .blick311 .tabs{position:static;margin:0 0 .35rem;padding:2px}.blick311 .tabs .tab{padding-top:.2rem;padding-bottom:.2rem;min-height:40px}
  .blick311 .barracks{gap:.4rem}
  .blick311 .rlist{display:grid;grid-template-columns:repeat(var(--kopf311),minmax(0,1fr));gap:.25rem;padding:.3rem;position:sticky;top:var(--toph,0px);z-index:14;max-height:none;overflow:visible}
  .blick311 .rentry{display:flex;flex-direction:column;align-items:center;gap:.15rem;padding:.2rem .1rem .25rem;position:relative;min-width:0;min-height:58px}
  .blick311 .rentry:hover:not(:disabled){transform:none}
  .blick311 .rentry .fig.small{width:100%;max-width:46px;height:auto;aspect-ratio:1}
  .blick311 .rinfo{width:100%;align-items:center;gap:.1rem}.blick311 .rinfo small{display:none}
  .blick311 .rinfo b{font-family:var(--font-body);font-size:.7rem;font-weight:600;line-height:1.1;white-space:nowrap;overflow:hidden;text-overflow:clip;max-width:100%;display:block;text-align:center}.blick311 .rinfo b.lang{font-size:.6rem;letter-spacing:-.01em}
  .blick311 .rentry .rhp{width:100%}
  .blick311 .rflags{position:absolute;top:-3px;right:-1px}.blick311 .rflags .dep-dot{display:none}
  .blick311 .sheet{padding:.55rem;gap:.5rem;scroll-margin-top:calc(var(--toph,0px) + 90px)}
  .blick311 .sheet-head{display:grid;position:relative;grid-template-columns:92px minmax(0,1fr);gap:.65rem;align-items:center;padding-bottom:.5rem}
  .blick311 .sheet-head>.medal{display:none}.blick311 .sheet-head>.toggle{position:absolute;right:0;bottom:.5rem}
  .blick311 .sh-who>*:not(h2){margin-right:72px!important}.blick311 .hp311{display:block}
  .blick311 .sheet-head .stage.has-pt,.blick311 .sheet-head .stage{height:92px;width:92px;cursor:pointer}
  .blick311 .sheet-head .stage:not(.has-pt) .bigfig{width:88px;height:96px}
  .blick311 .stage .minifig,.blick311 .stage .pcap,.blick311 .stage .fz-rang{display:none}
  .blick311 .sh-who h2{display:block!important;font-size:1.3rem;line-height:1.05}.blick311 .sh-who p{margin:.1rem 0}
  .blick311 .bild311 .sheet-head .stage{grid-column:1/-1;width:100%;height:340px}
  .blick311 .bild311 .sh-who{grid-column:1/-1}
  .blick311 .bild311 .stage .minifig,.blick311 .bild311 .stage .fz-rang{display:block}
  .blick311 .doll{display:none}
  .blick311 .sheet-main{gap:.5rem}
  .blick311 .slot{grid-template-columns:minmax(0,1fr);justify-items:center;text-align:center;gap:.15rem;padding:.35rem .25rem;align-content:start}
  .blick311 .slot .ic{width:46px;height:46px}.blick311 .slot-l{width:100%}.blick311 .slot-l small{display:none}.blick311 .slot-l em{white-space:nowrap}
  .blick311 .slot-l b{font-size:.84rem}.blick311 .slot-l .wr80{display:none}
  .blick311 .subtabs{position:static}.blick311 .subtabs button{min-height:42px;font-size:.86rem}
  .blick311 .stat-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:.2rem .9rem}
  .blick311 .sh-who p{font-size:.88rem;line-height:1.2}.blick311 .akt311 button{min-height:44px}
  .blick311 .srow{grid-template-columns:minmax(0,1fr) auto;gap:.1rem .3rem}.blick311 .srow .strack{grid-column:1/-1;grid-row:2}
  .blick311 .sheet-facts span{min-width:0}
  .blick311 .sec>.sec-head{margin-top:.7rem}
}`;document.head.appendChild(st)})();
