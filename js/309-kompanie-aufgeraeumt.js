'use strict';
/* Sold und Stahl – aufgeräumte Kompanie-Seite am Handy (Teil 309)
   Die untere Leiste wählt den Bereich, die Reiter oben zeigen nur noch, was zu diesem Bereich gehört. Seltenes wird
   zu einer Klappzeile. Ab 701 px Breite bleibt alles beim Alten.
   Klassen: .bereich-kompanie, .bereich-stadt, .bereich-lager (an #view-camp), .kfalte (Klappzeile). */

/** Stellschrauben (Kompanie-Seite): welcher Reiter zu welchem Bereich gehört. */
const KA309={breite:700,bereich:{kompanie:'kompanie',erzfeinde:'kompanie',chronik:'kompanie',stadt:'stadt',auftraege:'stadt',werber:'stadt',zeughaus:'stadt',lager:'lager'},
  falten:[['.rat53','Ratgeber'],['.kasse','Kasse'],['.feuer48','Am Lagerfeuer'],['.f80s','Erzählfäden']]};
const KA309_OFFEN={};
/** Macht aus einem Abschnitt eine Klappzeile mit kurzer Zusammenfassung. */
function falte309(el,name,kurz){if(!el||el.closest('.kfalte'))return null;const d=document.createElement('details');d.className='kfalte';d.dataset.k=name;d.open=!!KA309_OFFEN[name];
  const s=document.createElement('summary');s.innerHTML=`<b></b><span></span>`;s.firstChild.textContent=name;s.lastChild.textContent=kurz||'';el.before(d);d.append(s,el);d.addEventListener('toggle',()=>{KA309_OFFEN[name]=d.open});return d}
function raeumeAuf309(){const V=$('view-camp');if(!V||V.hidden)return;const an=innerWidth<=KA309.breite;const ber=KA309.bereich[campTab]||'kompanie';
  V.classList.toggle('aufgeraeumt',an);['kompanie','stadt','lager'].forEach(b=>V.classList.toggle('bereich-'+b,an&&b===ber));if(!an)return;
  let n=0;V.querySelectorAll('.tabs .tab').forEach(t=>{const da=(KA309.bereich[t.dataset.tab]||'kompanie')===ber;t.hidden=!da;if(da)n++});const tabs=V.querySelector('.tabs');if(tabs)tabs.hidden=n<2;
  if(campTab!=='kompanie')return;
  const rat=V.querySelector('.rat53'),z=rat?rat.querySelectorAll('.rat-zeile').length:0;falte309(rat,'Ratgeber',z+(z===1?' Hinweis':' Hinweise'));
  const k=V.querySelector('.kasse');falte309(k,'Kasse',S.gold+' Gold · Sold '+wagesPerDay()+' je Tag');
  falte309(V.querySelector('.feuer48'),'Am Lagerfeuer','');falte309(V.querySelector('.f80s'),'Erzählfäden',S.f80&&S.f80.aktiv&&Object.keys(S.f80.aktiv).length?'laufend':'');
  // Reihenfolge: erst die Leute, dann alles Seltene
  const pane=V.querySelector('.tab-pane'),hs=k&&k.closest('.sec');if(pane&&hs){pane.prepend(hs);
    const unten=['Ratgeber','Kasse','Am Lagerfeuer','Erzählfäden'].map(x=>pane.querySelector(`.kfalte[data-k="${x}"]`)).filter(Boolean),r=unten.find(d=>d.dataset.k==='Ratgeber');if(r)hs.before(r);
    let nach=hs;unten.filter(d=>d!==r).forEach(d=>{nach.after(d);nach=d});const sb=pane.querySelector('.sb65-knopf');if(sb)nach.after(sb);
    const zeilen=[...hs.children].filter(e=>e.classList.contains('card-row')&&!e.classList.contains('sec-head'));if(zeilen.length&&!hs.querySelector('.kfuss')){const f=document.createElement('div');f.className='kfuss';zeilen[0].before(f);
      zeilen.forEach(e=>{const b=e.querySelector('button'),t=e.querySelector('.muted');if(b){if(t)b.title=t.textContent;f.append(b);e.remove()}})}}}
const renderCamp__309_vor=renderCamp;
function renderCamp__309(){const r=renderCamp__309_vor.apply(this,arguments);try{raeumeAuf309()}catch(e){errLog('kompanie-seite',String(e&&e.stack||e).slice(0,250),'raeumeAuf')}return r}
renderCamp=renderCamp__309;
/* Kampfkopf bei der Aufstellung: Was dort nichts tut, verschwindet, damit nichts abgeschnitten ist. */
const renderPanel__309_vor=renderPanel;
function renderPanel__309(){document.body.classList.toggle('stellt-auf',!!(B&&B.setup));return renderPanel__309_vor.apply(this,arguments)}
renderPanel=renderPanel__309;

(function(){const st=document.createElement('style');st.textContent=`
@media (max-width:${KA309.breite}px){
  .aufgeraeumt .tab[hidden],.aufgeraeumt .tabs[hidden]{display:none!important}
  .aufgeraeumt .tabs .tab{flex:1 1 auto}
  .aufgeraeumt:not(.bereich-stadt) .camp-top{display:none}
  .aufgeraeumt .camp-top>button{display:none}
  .kfalte{margin:0 0 .5rem;border:1px solid var(--line);border-radius:6px;background:var(--panel)}
  .kfalte>summary{list-style:none;display:flex;align-items:center;gap:.6rem;min-height:44px;padding:.2rem .8rem;cursor:pointer}
  .kfalte>summary::-webkit-details-marker{display:none}
  .kfalte>summary b{font-family:var(--font-display);font-weight:400;font-size:1.12rem;color:var(--text)}
  .kfalte>summary span{margin-left:auto;font-size:.88rem;opacity:.75}
  .kfalte>summary::after{content:"";width:.45rem;height:.45rem;border-right:1.5px solid var(--brass);border-bottom:1.5px solid var(--brass);transform:rotate(45deg) translateY(-2px);transition:transform .15s}
  .kfalte[open]>summary::after{transform:rotate(-135deg)}
  .kfalte>.sec,.kfalte>.card{margin:0;border:0;box-shadow:none;background:none}
  .kfalte>.sec>.sec-head{display:none}
  .aufgeraeumt.bereich-kompanie .tab-pane{gap:.5rem}
  .bereich-kompanie .tab-pane>*{margin-top:0;margin-bottom:0}
  .bereich-kompanie .tab-pane>.sec>.sec-head{flex-direction:row;align-items:center;flex-wrap:nowrap;justify-content:space-between}
  .bereich-kompanie .tab-pane>.sec>.sec-head h2{font-size:1.35rem}.bereich-kompanie .tab-pane>.sec>.sec-head .muted{font-size:.85rem;text-align:right}
  .bereich-kompanie .doll>.wline{display:none}
  .bereich-kompanie .sheet-facts{display:grid;grid-template-columns:repeat(4,1fr);gap:.35rem}
  .bereich-stadt .tabs .tab{padding-left:.45rem;padding-right:.45rem;font-size:.88rem}
  .kfuss{display:flex;gap:.5rem;margin-top:.6rem}.kfuss button{flex:1;min-height:44px}
  .bereich-kompanie .tab-pane>.sec{padding:.7rem .6rem}
  .bereich-kompanie .rlist{padding:.2rem}
  .bereich-kompanie .sheet{padding-left:.5rem;padding-right:.5rem}
  .bereich-kompanie .stage.has-pt{height:210px}
  .bereich-kompanie .stage.has-pt img:not(.minifig img){object-position:50% 18%}
  body.in-battle.stellt-auf #b-speed,body.in-battle.stellt-auf #b-fx,body.in-battle.stellt-auf #b-round{display:none}
}`;document.head.appendChild(st)})();
