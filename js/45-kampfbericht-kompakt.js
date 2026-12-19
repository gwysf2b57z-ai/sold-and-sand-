'use strict';
/* Sold und Stahl – Kampfbericht kompakt (Teil 45, v62.1)
   Das Fenster nach dem Kampf zeigt oben nur noch das Wichtige: Gold, Gefallene, Verletzte, Beute.
   Alles Weitere (Aufstiege, Taten, Prägungen, Erzfeinde, Beziehungen) steht aufklappbar darunter,
   „Punkte verteilen“ ist eine eigene aufklappbare Zeile. Nichts geht verloren, es wird nur geordnet. */

/** Zustand über das Neuzeichnen hinweg (ptsWire zeichnet das Fenster nach jedem Punkt neu). */
const ABK={pts:false,more:false,key:null};

(function(){const st=document.createElement('style');st.textContent=`
.abk-sum{display:grid;grid-template-columns:repeat(4,1fr);gap:.4rem}
.abk-t{background:rgba(0,0,0,.28);border:1px solid var(--line);border-radius:6px;padding:.45rem .5rem;min-width:0}
.abk-t .k{font-size:.72rem;letter-spacing:.04em;text-transform:uppercase;color:var(--muted,#a89f8c)}
.abk-t .v{font-size:1.35rem;font-weight:700;line-height:1.15}
.abk-t .n{font-size:.78rem;color:var(--muted,#a89f8c);overflow-wrap:anywhere}
.abk-t.gold .v{color:var(--brass)}.abk-t.bad .v{color:#ff6b4a}.abk-t.warn .v{color:#f0a08a}.abk-t.none .v{opacity:.45}
.abk-hint{font-size:.85rem;color:var(--muted,#a89f8c)}
details.abk{border:1px solid var(--line);border-radius:6px;padding:.35rem .6rem;background:rgba(0,0,0,.18)}
details.abk>summary{cursor:pointer;font-weight:700;color:var(--brass);list-style:none;display:flex;justify-content:space-between;gap:.5rem;align-items:center;min-height:2rem}
details.abk>summary::-webkit-details-marker{display:none}
details.abk>summary::after{content:'▸';transition:transform .15s}
details.abk[open]>summary::after{transform:rotate(90deg)}
details.abk>.abk-body{display:flex;flex-direction:column;gap:.55rem;margin-top:.4rem}
details.abk .perks{margin:0!important}
.abk-pr{display:flex;gap:.6rem;align-items:flex-start;margin:.4rem 0!important}
.abk-pic{flex:0 0 64px;width:64px;height:80px;border:1px solid var(--line);border-radius:4px;overflow:hidden;background:#120d0a}
.abk-pic img,.abk-pic svg{width:100%;height:100%;object-fit:cover;display:block}
.abk-prb{flex:1;min-width:0}
.abk-role{font-size:.82rem;color:var(--muted,#a89f8c);margin:.1rem 0 .3rem}
.abk-chip{display:inline-block;padding:.05rem .4rem;border-radius:3px;font-weight:700;font-size:.75rem;color:#140e0a}
.abk-chip.mel{background:#e0622f}.abk-chip.rng{background:#8fb3c9}
@media (max-width:520px){.abk-sum{grid-template-columns:repeat(2,1fr)}.abk-pic{flex-basis:52px;width:52px;height:66px}}
`;document.head.appendChild(st)})();

/** Liest die Zeilen eines Abschnitts <p><span class="label">…</span><br>…</p>. */
function abkLines(p){const c=p.cloneNode(true);c.querySelector('.label').remove();return c.innerHTML.split(/<br\s*\/?>/i).map(s=>{const d=document.createElement('div');d.innerHTML=s;return d.textContent.trim()}).filter(Boolean)}

/** Ordnet das gerade gezeigte Ergebnisfenster um. Gibt true zurück, wenn umgebaut wurde. */
function abkCompact(){
  const d=document.querySelector('#overlay-root .dialog');if(!d||d.dataset.abk)return false;
  const h=d.querySelector(':scope>h2');if(!h||!/^(Sieg|Rückzug|Niederlage)$/.test(h.textContent.trim()))return false;
  d.dataset.abk='1';
  const sub=d.querySelector(':scope>p.muted');
  const key=(sub?sub.textContent:'')+'|'+h.textContent;if(ABK.key!==key){ABK.key=key;ABK.pts=false;ABK.more=false}
  const sec={};d.querySelectorAll(':scope>p').forEach(p=>{const l=p.querySelector(':scope>.label');if(l)sec[l.textContent.trim()]=p});
  const ul=d.querySelector(':scope>ul');
  const notes=ul?[...ul.querySelectorAll('li')].map(li=>li.textContent.trim()):[];
  /* Gold: alle „+N Gold“ der Meldungen */
  let gold=0;notes.forEach(t=>{const m=t.match(/\+\s?(\d+)\s*Gold/);if(m)gold+=+m[1]});
  const fallen=sec['Gefallen']?abkLines(sec['Gefallen']).join(', ').split(/,\s*/).filter(Boolean):[];
  const inj=sec['Verletzungen']?abkLines(sec['Verletzungen']):[];
  const injLive=inj.filter(t=>!fallen.includes(t.split(/:| niedergestreckt/)[0].trim()));
  const injNames=[...new Set(injLive.map(t=>t.split(/:| niedergestreckt/)[0].trim()))];
  const heavy=new Set(injLive.filter(t=>/niedergestreckt|dauerhaft/.test(t)).map(t=>t.split(/:| niedergestreckt/)[0].trim())).size;
  const lootL=sec['Beute ins Lager']?abkLines(sec['Beute ins Lager']).join(', ').split(/,\s*/).filter(Boolean):[];
  const legs=notes.filter(t=>/^★ Legendär/.test(t)).map(t=>t.replace(/^★ Legendär:\s*/,'').split('.')[0]);
  const loot=[...legs.map(n=>'★ '+n),...lootL];
  const tile=(k,v,n,cls)=>`<div class="abk-t ${cls}"><div class="k">${k}</div><div class="v num">${v}</div>${n?`<div class="n">${esc(n)}</div>`:''}</div>`;
  const sum=document.createElement('div');sum.className='abk-sum';
  const ups=sec['Aufstiege']?abkLines(sec['Aufstiege']).map(t=>{const m=t.match(/^(.*?) erreicht Stufe (\d+)/);return m&&!fallen.includes(m[1].trim())?m[1]+' (St. '+m[2]+')':null}).filter(Boolean):[];
  let kasse='';try{const w=wagesPerDay();kasse=`Kasse ${S.gold}`+(w>0?` · Sold für ${Math.max(0,Math.floor(S.gold/w))} Tage`:'')}catch(e){errLog('kampfbericht',e&&e.message,'abkCompact Kasse')}
  const lossV=fallen.length||injNames.length?`${fallen.length} · ${injNames.length}`:'–';
  const lossN=[fallen.length?'† '+fallen.join(', '):'',injNames.length?'Verletzt: '+injNames.join(', ')+(heavy?` (${heavy} schwer)`:''):''].filter(Boolean).join(' · ');
  sum.innerHTML=tile('Gold',gold?'+'+gold:'–',kasse,gold?'gold':'none')
    +tile('Tote · Verletzte',lossV,lossN,fallen.length?'bad':injNames.length?'warn':'none')
    +tile('Beute',loot.length||'–',loot.length>3?loot.slice(0,3).join(', ')+' …':loot.join(', '),loot.length?'gold':'none')
    +tile('Aufstiege',ups.length||'–',ups.length>3?ups.slice(0,3).join(', ')+' …':ups.join(', '),ups.length?'gold':'none');
  /* Alles Übrige wandert in „Bericht im Einzelnen“ */
  const rest=[];const restCount={n:0};
  if(ul){const keep=[...ul.querySelectorAll('li')].filter(li=>!/^Belohnung: \+\d+ Gold$|^Erbeutet: \+\d+ Gold$/.test(li.textContent.trim()));
    if(keep.length){restCount.n+=keep.length;rest.push(ul)}else ul.remove()}
  for(const [lab,p] of Object.entries(sec)){if(lab==='Gefallen'||(lab==='Beute ins Lager'&&loot.length<=3)){p.remove();continue}restCount.n+=abkLines(p).length;rest.push(p)}
  const perks=d.querySelector(':scope>.perks');
  [...d.children].forEach(el=>{if(el===h||el===sub||el===perks||el.tagName==='BUTTON'||el.tagName==='UL'||rest.includes(el))return;if(el.textContent.trim()||el.querySelector('img,svg')){rest.push(el);restCount.n++}});
  const anchor=sub||h;anchor.after(sum);let last=sum;
  const kinds=[];if(sec['Aufstiege'])kinds.push(abkLines(sec['Aufstiege']).length+' Aufstieg'+(abkLines(sec['Aufstiege']).length>1?'e':''));
  if(loot.length>3)kinds.push('Beute');if(sec['Charakter'])kinds.push('Taten');if(sec['Spielweise prägt'])kinds.push('Talente');if(rest.some(el=>!el.matches('p,ul')))kinds.push('Erzfeinde');
  if(rest.length){const det=document.createElement('details');det.className='abk abk-more';det.open=ABK.more;
    det.innerHTML=`<summary><span>Bericht im Einzelnen</span><span class="abk-hint">${kinds.join(' · ')||restCount.n+(restCount.n===1?' Meldung':' Meldungen')}</span></summary><div class="abk-body"></div>`;
    const body=det.querySelector('.abk-body');rest.forEach(el=>body.appendChild(el));det.addEventListener('toggle',()=>{ABK.more=det.open});last.after(det);last=det}
  if(perks){const n=perks.querySelectorAll(':scope>div').length;const det=document.createElement('details');det.className='abk abk-pts';det.open=ABK.pts;
    det.innerHTML=`<summary><span>Punkte verteilen</span><span class="abk-hint">${n} Söldner</span></summary><div class="abk-body"></div>`;
    perks.querySelector(':scope>.label')?.remove();try{abkPortraits(perks)}catch(e){errLog('kampfbericht',e&&e.message,'abkPortraits')}det.querySelector('.abk-body').appendChild(perks);det.addEventListener('toggle',()=>{ABK.pts=det.open});last.after(det)}
  return true;
}
/** Zeigt im Bereich „Punkte verteilen“ je Söldner Porträt, Laufbahn und ob Nah- oder Fernkämpfer. */
function abkPortraits(perks){perks.querySelectorAll(':scope>div').forEach(row=>{if(row.classList.contains('abk-pr'))return;
  const el=row.querySelector('[data-id],[data-ptree],[data-pjob],[data-akarte]');if(!el)return;const id=el.dataset.id||el.dataset.ptree||el.dataset.pjob||el.dataset.akarte;
  const m=(S.roster||[]).find(x=>String(x.id)===String(id));if(!m)return;
  const p=typeof portOf==='function'?portOf(m):null;const w=WEAPONS[m.weapon]||{};const rng=!!w.ranged;
  const pic=document.createElement('div');pic.className='abk-pic';
  pic.innerHTML=p?`<img src="${p.src}" alt="">`:(typeof figureSVG==='function'&&typeof figOf==='function'?figureSVG(figOf(m),true):'');
  const tag=document.createElement('div');tag.className='abk-role';
  tag.innerHTML=`<span class="abk-chip ${rng?'rng':'mel'}">${rng?'Fernkampf':'Nahkampf'}</span> ${esc(w.name||'')}${JOBS[m.job]&&m.job!=='rekrut'?' · '+esc(JOBS[m.job].name):''}`;
  const body=document.createElement('div');body.className='abk-prb';while(row.firstChild)body.appendChild(row.firstChild);
  const cr=body.querySelector('.card-row');if(cr)cr.after(tag);else body.prepend(tag);
  row.classList.add('abk-pr');row.append(pic,body)})}
const showOverlay__45_vor=showOverlay;
/** Schicht 45: Ergebnisfenster nach dem Kampf kompakt darstellen. */
function showOverlay__45(){const r=showOverlay__45_vor.apply(this,arguments);try{abkCompact()}catch(e){errLog('kampfbericht',e&&e.message,'abkCompact')}return r}
showOverlay=showOverlay__45;
