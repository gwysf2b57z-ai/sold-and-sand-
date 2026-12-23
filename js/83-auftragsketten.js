/* v72 Auftragsketten: Manche Aufträge (ca. KET83.chance) werden Teil 1 einer dreiteiligen Kette
   („Die Fehde von …“). Nach Teil 1 erscheint Teil 2 in derselben Stadt (Gold ×1,25), danach
   Teil 3 (Gold ×1,6, garantiertes besonderes Beutestück). Kein Verfall, kein Zeitdruck:
   die Kette wartet in S.kette83.offen[Stadtname], bis sie weitergeführt wird.
   Schichten: refreshTown, renderCamp, finishBattle. js/67 (Wagnis) bleibt unberührt. */
const KET83={
  chance:.12,             // Anteil der Städte-Auffrischungen, die eine neue Kette anbieten
  lohn:[0,1,1.25,1.6],    // Goldfaktor je Teil (bezogen auf Teil 1)
  diffPlus:[0,0,1,1],     // Gefahrenzuschlag je Teil (nur Anzeige/Schädel)
  beuteTier:4,            // Stufe des garantierten Beutestücks in Teil 3
  beuteQ:3,               // Qualität des Beutestücks (meisterhaft)
  ruhm:6,                 // Ruhm beim Abschluss der Kette
  haeuser:['Hagedorn','Kallweit','Rabenstein','Eschach','Wolfsgrund','Dornbach','Molkenau','Schwarzach','Brandeck','Uhlental'],
  story:[null,
    ['Ein Bote raunt: Hinter dem Ärger bei {ort} steckt das Haus {x}. Das ist erst der Anfang.',
     'Man munkelt in {ort}, das Haus {x} bezahle die Halunken. Wer ihnen trotzt, macht sich Feinde.'],
    ['Das Haus {x} schäumt vor Wut und schickt neue Leute gegen {ort}. Der Rat zahlt besser, wenn ihr es zu Ende bringt.',
     'Ein verkohlter Siegelring mit dem Wappen der {x} lag im Dreck. Sie kommen wieder, und {ort} legt Gold nach.'],
    ['Das Haus {x} sammelt seine letzten Getreuen. Beendet die Fehde, und das Erbstück der Familie gehört euch.',
     'Die {x} setzen alles auf eine Karte. Wer sie jetzt bricht, erbeutet ihren gehüteten Familienschatz.']],
  ende:'Die Fehde von {x} ist beendet. {ort} atmet auf.'
};
function k83St(){if(!S)return{offen:{},fertig:0};if(!S.kette83||typeof S.kette83!=='object')S.kette83={};const k=S.kette83;k.offen=k.offen||{};k.fertig=k.fertig||0;return k}
function k83Txt(s,o,ort){return String(s||'').split('{x}').join(o.haus).split('{ort}').join(ort||'')}
function k83Zeile(teil,o,ort){const a=KET83.story[teil]||[];return k83Txt(a[(o.sid||0)%Math.max(1,a.length)],o,ort)}
function k83Lohn(basis,teil){return Math.max(5,Math.round(basis*(KET83.lohn[teil]||1)/5)*5)}
/** Baut Teil o.teil der Kette als Auftrag der Stadt T (Ziel wird einmal gewürfelt und gespeichert). */
function k83Bau(T,o){const tpl=CONTRACTS[o.tpl];if(!tpl)return null;const target=pickTarget(T);if(!target)return null;
  const tier=dangerAt(target.c,target.r);
  return {tpl:o.tpl,title:tpl.title,place:T.name,text:tpl.text.replace('{ort}',T.name).replace('{herr}',pick(LORDS)),diff:Math.min(5,tpl.diff+(KET83.diffPlus[o.teil]||0)),
    reward:k83Lohn(o.basis,o.teil),target,tier,biome:S.world[target.r][target.c].t,l51:1,
    k83:{id:o.id,name:o.name,haus:o.haus,sid:o.sid,teil:o.teil,basis:o.basis}}}
const k83Gleich=(c,o)=>c&&c.k83&&!c.wag67&&c.k83.id===o.id&&c.k83.teil===o.teil;
/** Legt den wartenden Kettenteil wieder aufs Brett der Stadt, falls er fehlt. */
function k83Offer(T){try{if(!T||!S)return;const st=k83St();T.contracts=T.contracts||[];
  T.contracts.forEach(c=>{if(c.wag67&&c.k83)delete c.k83});
  const o=st.offen[T.name];if(!o)return;if(S.active&&k83Gleich(S.active,o))return;if(T.contracts.some(c=>k83Gleich(c,o)))return;
  if(!o.auftrag||o.auftrag.k83.teil!==o.teil)o.auftrag=k83Bau(T,o);if(o.auftrag)T.contracts.unshift(JSON.parse(JSON.stringify(o.auftrag)))}
  catch(e){errLog('auftragsketten',String(e),'offer')}}
/** Markiert evtl. einen frischen Auftrag als Teil 1 einer neuen Kette. */
function k83Start(T,zwang){try{if(!T||!S)return;const st=k83St();if(st.offen[T.name])return;
  if((T.contracts||[]).some(c=>c.k83))return;if(!zwang&&Math.random()>=KET83.chance)return;
  const c=(T.contracts||[]).find(x=>!x.wag67&&x.tpl!=null&&CONTRACTS[x.tpl]);if(!c)return;
  const haus=KET83.haeuser[Math.floor(Math.random()*KET83.haeuser.length)];
  c.k83={id:'k'+S.day+'-'+Math.floor(Math.random()*1e6),name:'Die Fehde von '+haus,haus,sid:Math.floor(Math.random()*2),teil:1,basis:c.reward}}
  catch(e){errLog('auftragsketten',String(e),'start')}}
/** Ein Kettenteil wurde gewonnen: nächsten Teil vormerken oder die Kette abschließen. Gibt Notizen zurück. */
function k83Sieg(c){const n=[];if(!c||!c.k83||c.wag67)return n;const st=k83St(),k=c.k83,ort=c.place;
  if(k.teil<3){st.offen[ort]={id:k.id,name:k.name,haus:k.haus,sid:k.sid,teil:k.teil+1,basis:k.basis,tpl:c.tpl};
    n.push(`${k.name}: Teil ${k.teil} von 3 geschafft. Teil ${k.teil+1} wartet in ${ort} (${k83Lohn(k.basis,k.teil+1)} Gold).`);
    chron(`${k.name}: Teil ${k.teil} erledigt. ${k83Zeile(k.teil+1,k,ort)}`)}
  else{delete st.offen[ort];st.fertig++;
    const it=lootItem(KET83.beuteTier)||{t:'w',k:'beil'};it.q=KET83.beuteQ;S.stash.push(it);
    S.renown=(S.renown||0)+KET83.ruhm;n.push('Erbstück der '+k.haus+': '+itemName(it));n.push('Ruhm +'+KET83.ruhm);
    chron(k83Txt(KET83.ende,k,ort)+' Beute: '+itemName(it)+'.')}
  return n}

const refreshTown__83_vor=refreshTown;
function refreshTown__83(t){const r=refreshTown__83_vor.apply(this,arguments);k83Offer(t);k83Start(t);return r}
refreshTown=refreshTown__83;

const renderCamp__83_vor=renderCamp;
function renderCamp__83(){try{k83Offer(townHere())}catch(e){errLog('auftragsketten',String(e),'renderCamp vor')}
  const r=renderCamp__83_vor.apply(this,arguments);
  try{const T=townHere();if(T)document.querySelectorAll('#view-camp [data-act="contract"][data-i]').forEach(b=>{const c=T.contracts[+b.dataset.i];if(!c||!c.k83||c.wag67)return;
    const card=b.closest('.card');if(!card||card.classList.contains('k83'))return;card.classList.add('k83');const k=c.k83;
    const pkt=[1,2,3].map(i=>`<span class="k83-p${i<=k.teil?' an':''}${i===k.teil?' jetzt':''}"></span>`).join('');
    const lohn=k.teil===1?'Folgeteile: Gold ×1,25 und ×1,6, Teil 3 mit garantiertem Beutestück'
      :k.teil===2?`Gold ×1,25 gegenüber Teil 1 (${k.basis} Gold) · Teil 3: ×1,6 + Beutestück`
      :`Gold ×1,6 gegenüber Teil 1 (${k.basis} Gold) · Garantiert: Erbstück der ${esc(k.haus)}`;
    const d=document.createElement('div');d.className='k83-info';
    d.innerHTML=`<span class="k83-kopf"><b class="k83-name">${esc(k.name)}</b> · <span class="k83-teil">Teil ${k.teil} von 3</span> <span class="k83-pkte" title="Fortschritt ${k.teil-1} von 3">${pkt}</span></span>
      <span class="k83-lohn">${lohn}</span><span class="k83-story">${esc(k83Zeile(k.teil,k,T.name))}</span><span class="k83-hint">Die Kette wartet auf euch, kein Zeitdruck.</span>`;
    const h=card.querySelector('.card-row');if(h&&h.nextSibling)card.insertBefore(d,h.nextSibling);else card.appendChild(d)})}catch(e){errLog('auftragsketten',String(e),'renderCamp')}
  return r}
renderCamp=renderCamp__83;

function k83Hinweis(t){try{const d=document.createElement('div');d.className='k83-toast';d.textContent=t;document.body.appendChild(d);setTimeout(()=>d.remove(),5200)}catch(e){errLog('auftragsketten',String(e),'hinweis')}}
const finishBattle__83_vor=finishBattle;
function finishBattle__83(outcome){const c=B&&!B.over&&B.contract;const r=finishBattle__83_vor.apply(this,arguments);
  if(c&&c.k83&&!c.wag67&&outcome==='win')try{const n=k83Sieg(c);if(n.length)k83Hinweis('⚔ '+n.join(' · '));save()}catch(e){errLog('auftragsketten',String(e),'finishBattle')}
  return r}
finishBattle=finishBattle__83;

(function(){try{const st=document.createElement('style');st.textContent=`
.card.k83{border:1px solid #8a7a4a;box-shadow:0 0 0 1px #3a3018 inset,0 0 10px rgba(200,170,90,.3)}
.card.k83 h3{color:#e8d49a}
.k83-info{display:flex;flex-direction:column;gap:2px;margin:4px 0 6px;font-size:.88rem}
.k83-name{color:#e8d49a}.k83-teil{color:#f3c27a;font-weight:600}
.k83-pkte{display:inline-flex;gap:4px;vertical-align:middle;margin-left:4px}
.k83-pkte span{width:10px;height:10px;border-radius:50%;border:1px solid #8a7a4a;background:#2a2418}
.k83-pkte span.an{background:#c9a54e}.k83-pkte span.jetzt{box-shadow:0 0 6px #f3c27a}
.k83-lohn{color:#f3c27a}.k83-story{color:#d8c8a8;font-style:italic}.k83-hint{color:#a89880;font-size:.8rem}
.k83-toast{position:fixed;left:50%;top:54px;transform:translateX(-50%);z-index:9999;max-width:92vw;padding:8px 14px;border:1px solid #8a7a4a;border-radius:6px;background:#1a160eee;color:#f3c27a;font-size:.95rem;pointer-events:none}`;document.head.appendChild(st)}catch(e){errLog('auftragsketten',String(e),'style')}})();
