'use strict';
/* Sold und Stahl – v72: Held des Kampfes (Teil 82, nach js/45 Kampfbericht und js/47 Feldzug)
   Zählt im Kampf je Söldner ausgeteilten Schaden, Kills und eingesteckte Treffer ("Rettungen":
   wer Schläge abfängt, die sonst andere träfen). Nach einem Sieg kürt der Kampfbericht einen
   Helden mit Porträt, Titel und kleinem Lohn (+Ruhm, +EP). m.held82 zählt, wie oft jemand Held war,
   sichtbar im Charakterbogen. Kein Druck, kein Verlust: nur Belohnung, nie Strafe. */
/** Stellschrauben (alle Werte hier, nicht im Code verstreut). */
const H82={ruhm:1,ep:12,wKill:20,wDmg:1,wTaken:1.2,wHit:3,minScore:8,last:null,n:0,
  titel:{
    schlaechter:{name:'Schlächter',text:n=>`${n} hat sich durch die Reihen gehauen. Wer vor dieser Klinge stand, steht nicht mehr.`},
    klinge:{name:'Klingensturm',text:n=>`Kein Hieb von ${n} ging ins Leere. Die Feinde bluten noch auf dem Heimweg.`},
    fels:{name:'Fels in der Brandung',text:n=>`${n} hat Schlag um Schlag gefangen und keinen Schritt nachgegeben.`},
    retter:{name:'Retter',text:n=>`${n} hat sich vor die Kameraden geworfen und dafür geblutet. Ohne diesen Leib stünden heute weniger.`},
    bezwinger:{name:'Bezwinger',text:n=>`${n} hat den Anführer der Gegner eigenhändig gefällt. Davon wird man an den Lagerfeuern reden.`},
    rueckgrat:{name:'Rückgrat der Kompanie',text:n=>`${n} war überall zugleich: austeilen, einstecken, durchhalten.`}}};
/** Zählerobjekt einer Kampfeinheit. */
const h82Of=u=>u.h82||(u.h82={dmg:0,taken:0,hits:0});
/* CSS per <style>-Injektion */
{const st=document.createElement('style');st.textContent=`
.h82-card{display:flex;gap:.7rem;align-items:center;padding:.55rem .65rem;border:1px solid var(--brass,#b08d57);border-radius:8px;background:linear-gradient(135deg,rgba(176,141,87,.18),rgba(0,0,0,.08))}
.h82-pic{flex:0 0 56px;width:56px;height:70px;border-radius:6px;overflow:hidden;border:1px solid var(--brass,#b08d57);display:flex;align-items:center;justify-content:center;font-size:1.6rem;font-weight:bold;background:rgba(0,0,0,.25)}
.h82-pic img{width:100%;height:100%;object-fit:cover}
.h82-b{flex:1;min-width:0}.h82-b .label{display:block}.h82-t{margin:.1rem 0;font-size:1.05rem}.h82-t b{color:var(--gold,#e0b45a)}
.h82-x{margin:.15rem 0;font-size:.85rem}.h82-z{margin:0;font-size:.78rem;opacity:.85}.h82-lohn{color:var(--gold,#e0b45a);font-weight:bold}
@media (max-width:520px){.h82-pic{flex-basis:46px;width:46px;height:58px}}`;document.head.appendChild(st)}

/** Treffer zählen: a teilt aus, t steckt ein. */
const talAfterHit__82_vor=talAfterHit;
function talAfterHit__82(a,t,r){const res=talAfterHit__82_vor.apply(this,arguments);
  try{const hp=(r&&r.hp)||0;if(a&&a.side==='p')h82Of(a).dmg+=hp;if(t&&t.side==='p'){const z=h82Of(t);z.taken+=hp;z.hits++}}catch(e){errLog('held82',e&&e.message,'talAfterHit')}return res}
talAfterHit=talAfterHit__82;

/** Neuer Kampf: alte Heldenkarte vergessen. */
const startBattle__82_vor=startBattle;
function startBattle__82(){H82.last=null;return startBattle__82_vor.apply(this,arguments)}
startBattle=startBattle__82;

/** Wertung einer Einheit und Titelwahl. */
function h82Score(u){const z=h82Of(u),k=(u.bs&&u.bs.kills)||0;
  const parts={kill:k*H82.wKill,dmg:z.dmg*H82.wDmg,taken:z.taken*H82.wTaken+z.hits*H82.wHit};
  return{u,z,k,parts,total:parts.kill+parts.dmg+parts.taken}}
function h82Titel(s){const u=s.u;if(u.bs&&u.bs.boss)return'bezwinger';const p=s.parts,max=Math.max(p.kill,p.dmg,p.taken);
  if(max<s.total*.45)return'rueckgrat';
  if(max===p.kill&&s.k>=2)return'schlaechter';if(max===p.kill||max===p.dmg)return'klinge';
  return u.hp>(u.hpMax||u.hp)*.5?'fels':'retter'}

/** Nach Sieg den Helden küren und belohnen (vor dem Bericht, damit Aufstiege mit drinstehen). */
const finishBattle__82_vor=finishBattle;
function finishBattle__82(outcome){
  try{if(B&&!B.over){H82.last=null;
    if(outcome==='win'){const cand=B.units.filter(u=>u.side==='p'&&u.ref&&(!u.dead||u.downed)&&S.roster.includes(u.ref)).map(h82Score).filter(s=>s.total>=H82.minScore).sort((a,b)=>b.total-a.total);
      const s=cand[0];if(s){const m=s.u.ref,tk=h82Titel(s),T=H82.titel[tk];
        m.held82=(m.held82||0)+1;S.renown=(S.renown||0)+H82.ruhm;gainXp(m,H82.ep,B.ups||(B.ups=[]));
        H82.last={id:m.id,name:m.name,titel:T.name,key:tk,text:T.text(m.name),kills:s.k,dmg:s.z.dmg,taken:s.z.taken,hits:s.z.hits,mal:m.held82}}}}}
  catch(e){errLog('held82',e&&e.message,'finishBattle')}
  return finishBattle__82_vor.apply(this,arguments)}
finishBattle=finishBattle__82;

/** Heldenkarte in den Siegesbericht setzen (direkt hinter die Kacheln .abk-sum aus js/45). */
function h82Karte(){
  const d=document.querySelector('#overlay-root .dialog');if(!d||d.dataset.h82||!H82.last)return;
  const h=d.querySelector(':scope>h2');if(!h||h.textContent.trim()!=='Sieg')return;
  d.dataset.h82='1';const L=H82.last,m=(S.roster||[]).find(x=>x.id===L.id);
  const p=m&&typeof portOf==='function'?portOf(m):null;
  const card=document.createElement('div');card.className='h82-card';
  card.innerHTML=`<div class="h82-pic">${p?`<img src="${p.src}" alt="">`:esc((L.name||'?')[0])}</div><div class="h82-b"><span class="label">Held des Kampfes</span>
<p class="h82-t"><b>${esc(L.titel)}</b> · ${esc(L.name)}</p><p class="h82-x">${esc(L.text)}</p>
<p class="h82-z muted">${L.kills} Kills · ${L.dmg} Schaden · ${L.hits} Treffer eingesteckt · <span class="h82-lohn">+${H82.ruhm} Ruhm · +${H82.ep} EP</span>${L.mal>1?` · zum ${L.mal}. Mal Held`:''}</p></div>`;
  const a=d.querySelector('.abk-sum')||d.querySelector(':scope>p.muted')||h;a.after(card);H82.n++}
const showOverlay__82_vor=showOverlay;
function showOverlay__82(){const r=showOverlay__82_vor.apply(this,arguments);try{h82Karte()}catch(e){errLog('held82',e&&e.message,'h82Karte')}return r}
showOverlay=showOverlay__82;

/** Charakterbogen: wie oft Held des Kampfes. */
const sheetHTML__82_vor=sheetHTML;
function sheetHTML__82(m){const r=sheetHTML__82_vor.apply(this,arguments);
  try{if(typeof r==='string'&&m){const sp=`<span title="So oft Held des Kampfes"><small>Held</small><b class="num h82-n">${m.held82||0}</b></span>`;
    const i=r.indexOf('<span><small>Erfahrung</small>');return i>=0?r.slice(0,i)+sp+r.slice(i):r}}catch(e){errLog('held82',e&&e.message,'sheetHTML')}return r}
sheetHTML=sheetHTML__82;

{const _sx=window.SOG_EXTRA;window.SOG_EXTRA=()=>(_sx?_sx():0)+H82.n}
