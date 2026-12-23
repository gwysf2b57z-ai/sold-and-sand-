/* v70 Wagnis-Aufträge: freiwillige Spannung. Ab Tag WAG.ab bietet jede Stadt zusätzlich einen
   Wagnis-Auftrag (Glut-Rahmen, Schädel 1–3), dessen Gegner mit der echten Kompanie wachsen.
   Belohnung vorab sichtbar (garantierter meisterhafter Fund, Ruhm), Ablehnen kostet nichts.
   Schichten: refreshTown, renderCamp, unitFromFoe, finishBattle. */
const WAG={
  ab:8,              // ab diesem Tag gibt es Wagnis-Aufträge
  basisGegner:3,     // Grundzahl der Gegner
  gegnerJePw:4,      // je so viel Kompaniestärke ein Gegner mehr
  feld:6,            // max. Feldgröße (startBattle schneidet bei 6)
  proPw:.55,         // Werte-Zuschlag der Gegner je Punkt Kompaniestärke …
  skMul:[0,.7,1,1.35],// … mal Schädel-Faktor
  hpMul:1.6,         // Lebens-Zuschlag relativ zum Werte-Zuschlag
  ziel:[0,1.08,1.25,1.4],// Angriffswert der Gegner mind. so viel × Ø der 6 besten Söldner (gleicht schwache Vorlagen aus)
  zielHp:[0,1,1.15,1.3],// Leben der Gegner mind. so viel × Ø-Leben der Söldner
  minAnteil:.5,      // mindestens dieser Anteil des pw-Zuschlags kommt immer drauf
  legAnteil:6,       // pw-Bonus bei voll legendärer Ausrüstung
  qJe:.6,            // pw-Bonus je Qualitätsstufe (Ø wq+aq)
  lohn:[0,1.3,1.6,2],// Goldfaktor je Schädel
  ruhm:[0,4,8,14],   // Ruhm je Schädel
  legChance3:.35,    // Schädel 3: Legendär-Chance
  titel:[[40,'Glutgeborene'],[15,'Wagnisbrecher'],[5,'Wagehälse']]
};
/** Kompaniestärke: Ø-Stufe der 6 Besten + Ausrüstungsbonus. */
function wag67Pw(){const r=(S.roster||[]).slice().sort((a,b)=>(b.lvl||1)-(a.lvl||1)).slice(0,6);if(!r.length)return 1;
  const lv=r.reduce((a,m)=>a+zaehlStufe341(m),0)/r.length;
  const leg=r.reduce((a,m)=>a+((WEAPONS[m.weapon]||{}).legendary?.5:0)+((ARMORS[m.armor]||{}).legendary?.5:0),0)/r.length;
  const q=r.reduce((a,m)=>a+(m.wq||0)+(m.aq||0),0)/r.length;
  return +(lv+leg*WAG.legAnteil+q*WAG.qJe).toFixed(1)}
function wag67Titel(){const n=(S.wag67&&S.wag67.siege)||0;const t=WAG.titel.find(x=>n>=x[0]);return t?t[1]:''}
/** Baut aus einem normalen Auftrag der Stadt einen Wagnis-Auftrag mit sk Schädeln. */
function wag67Make(T,sk){const base=(T.contracts||[]).find(c=>!c.wag67&&c.tpl!=null&&CONTRACTS[c.tpl]);if(!base)return null;
  sk=sk||(1+Math.floor(Math.random()*3));const pw=wag67Pw(),tpl=CONTRACTS[base.tpl];
  const foes=tpl.foes();const n=Math.min(WAG.feld,WAG.basisGegner+Math.floor(pw/WAG.gegnerJePw)+(sk-1));
  let g=0;while(foes.length<n&&g++<12)foes.push(tpl.extra||foes[foes.length-1]);
  const plus=Math.round(pw*WAG.proPw*WAG.skMul[sk]);
  const best=(S.roster||[]).slice().sort((a,b)=>(b.lvl||1)-(a.lvl||1)).slice(0,6).map(m=>{try{return eff(m)}catch(e){errLog('wagnis',String(e),'eff');return null}}).filter(Boolean);
  const ref=best.length?Math.round(best.reduce((a,e)=>a+Math.max(e.ms||0,e.rs||0),0)/best.length):0,refHp=best.length?Math.round(best.reduce((a,e)=>a+(e.hpMax||0),0)/best.length):0;
  return {...base,target:{...base.target},title:'Wagnis: '+base.title,diff:Math.min(5,base.diff+sk),reward:Math.round(base.reward*WAG.lohn[sk]/5)*5,foes:foes.slice(0,WAG.feld),
    wag67:{sk,pw,plus,ref,refHp,ruhm:WAG.ruhm[sk]}}}
function wag67Offer(T){try{if(!T||S.day<WAG.ab||T.wag67s===T.stamp)return;T.wag67s=T.stamp;
  if((T.contracts||[]).some(c=>c.wag67))return;const c=wag67Make(T);if(c)T.contracts.push(c)}catch(e){errLog('wagnis',String(e),'offer')}}

const refreshTown__67_vor=refreshTown;
function refreshTown__67(t){const r=refreshTown__67_vor.apply(this,arguments);wag67Offer(t);return r}
refreshTown=refreshTown__67;

const renderCamp__67_vor=renderCamp;
function renderCamp__67(){try{wag67Offer(townHere())}catch(e){errLog('wagnis',String(e),'renderCamp vor')}
  const r=renderCamp__67_vor.apply(this,arguments);
  try{const T=townHere();if(T)document.querySelectorAll('#view-camp [data-act="contract"][data-i]').forEach(b=>{const c=T.contracts[+b.dataset.i];if(!c||!c.wag67)return;
    const card=b.closest('.card');if(!card||card.classList.contains('wag67'))return;card.classList.add('wag67');const w=c.wag67,tt=wag67Titel();
    const d=document.createElement('div');d.className='wag67-info';
    d.innerHTML=`<span class="wag67-sk" title="Wagnis-Stufe ${w.sk} von 3">${'☠'.repeat(w.sk)}<span class="wag67-aus">${'☠'.repeat(3-w.sk)}</span></span>
      <span class="wag67-lohn">Garantiert: Meisterhafter Fund${w.sk>=3?` (Legendär-Chance ${Math.round(WAG.legChance3*100)} %)`:''} · Ruhm +${w.ruhm}</span>
      <span class="wag67-hint">Die Gegner messen sich an eurer Stärke (${w.pw}): ${c.foes.length} Feinde, stark wie ihr oder stärker. Ablehnen kostet nichts.${tt?' Ihr seid die '+tt+'.':''}</span>`;
    const h=card.querySelector('.card-row');if(h&&h.nextSibling)card.insertBefore(d,h.nextSibling);else card.appendChild(d)})}catch(e){errLog('wagnis',String(e),'renderCamp')}
  return r}
renderCamp=renderCamp__67;

const unitFromFoe__67_vor=unitFromFoe;
function unitFromFoe__67(k){const u=unitFromFoe__67_vor.apply(this,arguments);
  try{const w=B&&B.contract&&B.contract.wag67;if(w&&u){const sk=w.sk||1,off=Math.max(u.ms||0,u.rs||0);const p=Math.max(Math.round(w.plus*WAG.minAnteil),Math.round((w.ref||0)*WAG.ziel[sk])-off,0);const h=Math.max(Math.round(p*WAG.hpMul),Math.round((w.refHp||0)*WAG.zielHp[sk])-(u.hpMax||0),0);u.hp+=h;u.hpMax+=h;u.ms+=p;u.rs+=p;u.md+=Math.round(p/2);u.rd+=Math.round(p/2);u.init+=Math.round(p/3);u.wag67=1}}
  catch(e){errLog('wagnis',String(e),'unitFromFoe')}return u}
unitFromFoe=unitFromFoe__67;

/** Kurzer Hinweis oben im Bild. */
function wag67Hinweis(t){try{const d=document.createElement('div');d.className='wag67-toast';d.textContent=t;document.body.appendChild(d);setTimeout(()=>d.remove(),5200)}catch(e){errLog('wagnis',String(e),'hinweis')}}

const finishBattle__67_vor=finishBattle;
function finishBattle__67(outcome){const c=B&&!B.over&&B.contract,w=c&&c.wag67;const r=finishBattle__67_vor.apply(this,arguments);
  if(w&&outcome==='win')try{S.wag67=S.wag67||{siege:0};const t0=wag67Titel();S.wag67.siege++;const n=[];
    const lg0=(S.legOwned||[]).length;if(w.sk>=3&&Math.random()<WAG.legChance3)giveLegendary(n);
    if((S.legOwned||[]).length===lg0){const it=lootItem(4)||{t:'w',k:'beil'};it.q=3;S.stash.push(it);n.push('Meisterhafter Fund: '+itemName(it))}
    S.renown=(S.renown||0)+w.ruhm;n.push('Ruhm +'+w.ruhm);const t1=wag67Titel();if(t1&&t1!==t0)n.push('Die Kompanie gilt nun als „'+t1+'“!');
    chron('Wagnis bestanden ('+'☠'.repeat(w.sk)+'): '+n.join(', ')+'.');wag67Hinweis('☠ Wagnis bestanden! '+n.join(' · '));save()}catch(e){errLog('wagnis',String(e),'finishBattle')}
  return r}
finishBattle=finishBattle__67;

(function(){try{const st=document.createElement('style');st.textContent=`
.card.wag67{border:1px solid #c8642a;box-shadow:0 0 0 1px #5a1e08 inset,0 0 14px rgba(232,110,40,.45);background:linear-gradient(160deg,rgba(70,22,8,.55),rgba(20,12,8,.2))}
.card.wag67 h3{color:#f0a060;text-shadow:0 0 6px rgba(240,110,40,.5)}
.wag67-info{display:flex;flex-direction:column;gap:2px;margin:4px 0 6px;font-size:.88rem}
.wag67-sk{color:#ff8a3a;font-size:1.15rem;letter-spacing:2px;text-shadow:0 0 6px #e05a10}.wag67-aus{color:#4a3a30;text-shadow:none}
.wag67-lohn{color:#f3c27a;font-weight:600}.wag67-hint{color:#b9a58e}
.wag67-toast{position:fixed;left:50%;top:14px;transform:translateX(-50%);z-index:9999;max-width:92vw;padding:8px 14px;border:1px solid #c8642a;border-radius:6px;background:#1c0f08ee;color:#f3c27a;box-shadow:0 0 16px rgba(232,110,40,.5);font-size:.95rem;pointer-events:none}`;document.head.appendChild(st)}catch(e){errLog('wagnis',String(e),'style')}})();
