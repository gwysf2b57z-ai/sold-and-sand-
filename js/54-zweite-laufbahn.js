'use strict';
/* Sold und Stahl – Zweite Laufbahn ab Stufe 10 (Teil 54, v69)
   Vorschlag 5 der Tiefenanalyse: Ein Veteran lernt neben seiner Laufbahn eine zweite Grundlaufbahn.
   Er bekommt deren Fähigkeit und die Hälfte ihrer Boni; ihr Rang wächst aus dem, was er im Kampf tut
   (dieselben Taten, die auch sonst Laufbahnen öffnen). So entstehen Mischformen wie der Schütze mit
   Parade oder der Haudegen, der verbindet. Nichts geht verloren, die alte Laufbahn bleibt ganz.
   Zur Wahl stehen nur Grundlaufbahnen, die sein Spielstil schon geöffnet hat. */

/** Stellschrauben (zweite Laufbahn). */
const ZL={abStufe:10,bonusAnteil:.5};

/** Darf dieser Söldner jetzt eine zweite Laufbahn wählen? */
const zweitKann=m=>!!m&&(m.lvl||1)>=ZL.abStufe&&!m.zweit&&jobTier(m.job)>=1;
/** Grundlaufbahnen, die als zweite in Frage kommen (nicht schon in der eigenen Linie). */
function zweitOptionen(m){const eigen=new Set(lineOf(m));return Object.keys(UNLOCK).filter(j=>!eigen.has(j)&&!lineOf(m).some(x=>JOBS[x]&&JOBS[x].from===j))}

/* ---------- Wirkung: Fähigkeit und halbe Boni ---------- */
const mercAbils__54_vor=mercAbils;
function mercAbils__54(x){const r=mercAbils__54_vor.apply(this,arguments);
  try{const m=jm(x);if(m&&m.zweit&&JOBS[m.zweit]){const a=JOBS[m.zweit].ability;if(a&&!r.includes(a))r.push(a)}}catch(e){}return r}
mercAbils=mercAbils__54;

const lineBonus__54_vor=lineBonus;
function lineBonus__54(m){const o=lineBonus__54_vor.apply(this,arguments);
  try{const J=m&&m.zweit&&JOBS[m.zweit];if(J){const add=b=>{for(const k in b||{})o[k]=(o[k]||0)+Math.round(b[k]*ZL.bonusAnteil)};add(J.bonus);if(J.r3&&m.jrank&&m.jrank[m.zweit]>=3)add(J.r3)}}catch(e){}
  return o}
lineBonus=lineBonus__54;

/** Ränge der zweiten Laufbahn wachsen mit denselben Taten wie die erste. */
function zweitRang(m,notes){if(!m||!m.zweit)return;const T=JOB_TRIALS[m.zweit];if(!T)return;m.jrank=m.jrank||{};
  let cur=m.jrank[m.zweit]||0;const v=cntFor(m,m.zweit);
  while(cur<3&&v>=T.need[cur]){cur++;m.jrank[m.zweit]=cur;const t=`${m.name} erreicht Rang ${RANK_N[cur]} in der zweiten Laufbahn ${JOBS[m.zweit].name}.`;if(notes)notes.push(t);bioAdd(m,t)}}
const jobCheck__54_vor=jobCheck;
function jobCheck__54(m,notes){const r=jobCheck__54_vor.apply(this,arguments);try{zweitRang(m,notes);if(zweitKann(m)&&notes&&!m.zweitGemeldet){m.zweitGemeldet=1;notes.push(`${m.name} ist Veteran genug für eine zweite Laufbahn (Charakterbogen → Laufbahn).`)}}catch(e){}return r}
jobCheck=jobCheck__54;

/* ---------- Wahl ---------- */
function zweitWaehlen(id){const m=S.roster.find(x=>x.id==id);if(!zweitKann(m))return;const opts=zweitOptionen(m);
  showOverlay(`<span class="label">${esc(m.name)} · Stufe ${m.lvl}</span><h2>Zweite Laufbahn wählen</h2>
    <p class="muted">Die bisherige Laufbahn bleibt ganz. Die zweite bringt ihre Fähigkeit und die Hälfte ihrer Boni; ihr Rang wächst mit dem, was ${esc(m.name.split(' ')[0])} im Kampf tut. Die Wahl ist endgültig.</p>
    <div class="adv-grid">${opts.map(k=>{const J=JOBS[k],U=UNLOCK[k],v=unlockVal(m,k),op=v>=U.need,A=ABIL[J.ability],T=JOB_TRIALS[k],rk=Math.min(3,(T?T.need:[]).filter(n=>cntFor(m,k)>=n).length);
      const halb={};for(const s in J.bonus)halb[s]=Math.round(J.bonus[s]*ZL.bonusAnteil);
      return `<div class="adv-card${op?'':' zl-zu'}" style="--jc:${JOBCOL[k]||J.col||'#666'}">
      <span class="fig">${figureSVG({...figOf(m),job:k})}</span><h3>${J.name}</h3><p class="sub">Zweite Laufbahn${rk?' · startet mit Rang '+RANK_N[rk]:''}</p>
      <p><b>${esc(A?A.name:'')}</b>${A?` (${A.ap} AP): ${esc(A.desc)}`:''}</p><p class="hint">${esc(fmtBonus(halb))||'keine Werte'}</p>
      ${op?`<button class="primary" data-zl="${k}">${J.name} lernen</button>`:`<p class="hint">Noch nicht geöffnet: ${esc(U.label)} ${Math.floor(v)}/${U.need}</p>`}</div>`}).join('')}</div>
    <button id="zl-x">Später entscheiden</button>`,true);
  $('zl-x').onclick=closeOverlay;
  document.querySelectorAll('[data-zl]').forEach(b=>b.onclick=()=>{const k=b.dataset.zl;m.zweit=k;zweitRang(m,null);
    const t=`${m.name} lernt eine zweite Laufbahn: ${JOBS[k].name}.`;bioAdd(m,`Lernte als Veteran die Laufbahn ${JOBS[k].name} dazu.`);chron(t);closeOverlay();try{save()}catch(e){saveFailed(e,'zweite Laufbahn')}renderCamp()});
}

/* ---------- Anzeige im Charakterbogen (Reiter Laufbahn) ---------- */
function zweitHTML(m){if(m.zweit){const J=JOBS[m.zweit],T=JOB_TRIALS[m.zweit],rk=(m.jrank||{})[m.zweit]||0,nx=T&&rk<3?T.need[rk]:null;
    return `<div class="zl54"><span class="label">Zweite Laufbahn</span><div class="chain"><span class="chain-it">${jobEmblem(m.zweit,42)}<b>${J.name}</b><small>Zweite · Rang ${RANK_N[rk]||'–'}</small></span></div>
      ${nx?`<p class="hint">Nächster Rang: ${esc(T.label)} ${Math.floor(cntFor(m,m.zweit))}/${nx}</p>`:''}</div>`}
  if(zweitKann(m))return `<div class="zl54"><button class="primary wide pulse" data-zlw="${m.id}">Zweite Laufbahn wählen</button></div>`;
  if(jobTier(m.job)>=1&&(m.lvl||1)<ZL.abStufe)return `<p class="hint zl54">Ab Stufe ${ZL.abStufe} kann ${esc(m.name.split(' ')[0])} eine zweite Laufbahn lernen.</p>`;
  return ''}
const renderCamp__54_vor=renderCamp;
function renderCamp__54(){const r=renderCamp__54_vor.apply(this,arguments);
  try{if(campTab==='kompanie'&&sheetTab==='laufbahn'){const m=S.roster.find(x=>x.id===campSel),p=document.querySelector('#view-camp .sheet-pane');
    if(m&&p){const h=zweitHTML(m);if(h){const ch=p.querySelector(':scope>.chain');if(ch)ch.insertAdjacentHTML('afterend',h);else p.insertAdjacentHTML('afterbegin',h);
      const b=p.querySelector('[data-zlw]');if(b)b.onclick=()=>zweitWaehlen(+b.dataset.zlw)}}}}catch(e){errLog&&errLog('zweite-laufbahn',String(e&&e.message||e),'renderCamp')}
  return r}
renderCamp=renderCamp__54;

ratQuelle53(()=>S.roster.filter(zweitKann).map(m=>({k:'zl-'+m.id,sym:'⚜',txt:`<b>${esc(m.name)}</b> kann eine zweite Laufbahn lernen.`,knopf:'Wählen',tu:()=>{campSel=m.id;sheetTab='laufbahn';campTab='kompanie';showView('camp');setTimeout(()=>zweitWaehlen(m.id),60)}})));

(function(){const st=document.createElement('style');st.textContent=`
.zl54{margin:.5rem 0}.zl54 .chain{border-left:3px solid #c8a24a;padding-left:.4rem}.adv-card.zl-zu{opacity:.55}`;document.head.appendChild(st)})();
