/* ================= v70: Sammelbuch (js/65) =================
   Waffenkammer der Legenden (alle legendären Waffen/Rüstungen) und Bestiarium
   (alle Gegnerarten, freigeschaltet beim ersten Sieg). Meilensteine bringen Ruhm
   und einen Kompanie-Titel. Alte Spielstände: S.buch65 wird mit Standardwerten angelegt. */
/** Meilensteine: Anzahl Legenden, Ruhm, Titel (Tuning-Werte). */
const SB65_MS=[{n:5,ruhm:10,titel:'Sammler alter Klingen'},{n:10,ruhm:20,titel:'Hüter der Waffenkammer'},{n:25,ruhm:40,titel:'Schatzmeister der Sagen'},{n:50,ruhm:70,titel:'Erben der Helden'},{n:75,ruhm:100,titel:'Bewahrer der Legenden'},{n:100,ruhm:150,titel:'Herren aller Legenden'}];
const SB65_TOAST_MS=4000;
let sb65Tab='leg';
/** Liefert (und legt an) den Sammelbuch-Zustand im Spielstand. */
function sb65(){if(!S)return null;const b=S.buch65&&typeof S.buch65==='object'?S.buch65:(S.buch65={});
  if(!b.leg||typeof b.leg!=='object')b.leg={};if(!b.foe||typeof b.foe!=='object')b.foe={};if(!b.ms||typeof b.ms!=='object')b.ms={};if(typeof b.titel!=='string')b.titel='';return b}
/** Alle legendären Einträge aus WEAPONS und ARMORS. */
function sb65Alle(){const L=[];for(const k in WEAPONS)if(WEAPONS[k]&&WEAPONS[k].legendary)L.push({t:'w',k,d:WEAPONS[k]});for(const k in ARMORS)if(ARMORS[k]&&ARMORS[k].legendary)L.push({t:'a',k,d:ARMORS[k]});return L}
/** Kurzwerte eines Gegenstands. */
function sb65Werte(e){const d=e.d;return e.t==='w'?`${d.min}–${d.max} Schaden · Durchschlag ${Math.round((d.pen||0)*100)}&nbsp;% · Reichweite ${d.range||1}`:`Rüstung ${d.val||0}${d.init?` · Initiative ${d.init}`:''}`}
function sb65Toast(txt){try{let t=document.getElementById('sb65-toast');if(!t){t=document.createElement('div');t.id='sb65-toast';t.setAttribute('role','status');document.body.appendChild(t)}
  t.textContent=txt;t.classList.add('an');clearTimeout(sb65Toast.h);sb65Toast.h=setTimeout(()=>t.classList.remove('an'),SB65_TOAST_MS)}catch(e){errLog('sammelbuch',e&&e.message,'toast')}}
/** Meilensteine prüfen und einmalig belohnen. */
function sb65Meilen(){const b=sb65();if(!b)return [];const n=Object.keys(b.leg).length,neu=[];
  for(const m of SB65_MS)if(n>=m.n&&!b.ms[m.n]){b.ms[m.n]=S.day||1;S.renown=(S.renown||0)+m.ruhm;b.titel=m.titel;neu.push(m)}return neu}
/** Besitz prüfen (Lager + Ausrüstung der Kompanie); neue Funde eintragen. */
function sb65Scan(){const b=sb65();if(!b)return 0;const neu=[];
  const mark=(t,k)=>{if(!k)return;const d=t==='w'?WEAPONS[k]:ARMORS[k];if(!d||!d.legendary)return;const id=t+':'+k;if(!b.leg[id]){b.leg[id]=S.day||1;neu.push(d.name)}};
  for(const it of (S.stash||[])){if(!it||(it.t!=='w'&&it.t!=='a'))continue;let d=null;try{d=itemDef(it)}catch(e){errLog('sammelbuch',e&&e.message,'itemDef')}if(d&&d.legendary)mark(it.t,it.k)}
  for(const m of (S.roster||[])){if(!m)continue;mark('w',m.weapon);mark('a',m.armor)}
  if(neu.length){const ms=sb65Meilen();sb65Toast(neu.length>3?`Neu im Sammelbuch: ${neu.length} Legenden`:`Neu im Sammelbuch: ${neu.join(', ')}`);
    if(ms.length)setTimeout(()=>sb65Toast(`Meilenstein: „${ms[ms.length-1].titel}“ · +${ms.reduce((a,m)=>a+m.ruhm,0)} Ruhm`),SB65_TOAST_MS+200);
    try{save()}catch(e){errLog('sammelbuch',e&&e.message,'save')}}
  return neu.length}
function sb65Leg(){const b=sb65(),A=sb65Alle(),n=A.filter(e=>b.leg[e.t+':'+e.k]).length;
  const nxt=SB65_MS.find(m=>!b.ms[m.n]);
  return `<div class="sb65-fort"><span class="sb65-zahl">${n} / ${A.length}</span><span class="muted">Legenden gefunden</span></div>
  <div class="sb65-ms">${SB65_MS.map(m=>`<span class="sb65-m${b.ms[m.n]?' ja':''}" title="${esc(m.titel)} · +${m.ruhm} Ruhm">${m.n}</span>`).join('')}</div>
  ${nxt?`<p class="hint">Nächster Meilenstein: ${nxt.n} Legenden → „${esc(nxt.titel)}“, +${nxt.ruhm} Ruhm</p>`:'<p class="hint">Alle Meilensteine errungen.</p>'}
  <div class="sb65-raster">${A.map(e=>{const f=b.leg[e.t+':'+e.k];return f?`<div class="sb65-k gef"><b>${esc(e.d.name)}</b><span class="sb65-art">${e.t==='w'?'Waffe':'Rüstung'} · gefunden Tag ${f}</span><span class="sb65-w">${sb65Werte(e)}</span>${e.d.lore?`<i>${esc(e.d.lore)}</i>`:''}</div>`
    :`<div class="sb65-k zu"><span class="sb65-sil">${e.t==='w'?'⚔':'⛨'}</span><b>???</b><span class="sb65-art">${e.t==='w'?'Waffe':'Rüstung'}</span></div>`}).join('')}</div>`}
function sb65Best(){const b=sb65(),K=Object.keys(FOES),n=K.filter(k=>b.foe[k]).length;
  return `<div class="sb65-fort"><span class="sb65-zahl">${n} / ${K.length}</span><span class="muted">Arten bezwungen</span></div>
  <div class="sb65-raster">${K.map(k=>{const f=FOES[k],c=b.foe[k];return c?`<div class="sb65-k gef"><b>${esc(f.name)}</b><span class="sb65-art">${f.boss?'Anführer':'Gegner'}</span><span class="sb65-w">erschlagen: ${c}</span><span class="sb65-w">Leben ${(f.hp||[0,0]).join('–')}</span></div>`
    :`<div class="sb65-k zu"><span class="sb65-sil">☠</span><b>???</b><span class="sb65-art">unbekannte Art</span></div>`}).join('')}</div>`}
/** Öffnet das Sammelbuch als Overlay. */
function openSammelbuch(tab){try{if(tab)sb65Tab=tab;sb65Scan();const b=sb65();
  showOverlay(`<div class="sb65"><h2>Sammelbuch</h2>${b.titel?`<p class="sb65-titel">Kompanie-Titel: <b>${esc(b.titel)}</b></p>`:''}
    <div class="sb65-reiter"><button type="button" data-sb65="leg" class="${sb65Tab==='leg'?'primary':''}">Waffenkammer der Legenden</button><button type="button" data-sb65="best" class="${sb65Tab==='best'?'primary':''}">Bestiarium</button></div>
    ${sb65Tab==='leg'?sb65Leg():sb65Best()}<div class="sb65-fuss"><button type="button" data-sb65="zu">Schließen</button></div></div>`,true);
  document.querySelectorAll('#overlay-root [data-sb65]').forEach(x=>x.onclick=()=>{const v=x.dataset.sb65;if(v==='zu')closeOverlay();else openSammelbuch(v)})}catch(e){errLog('sammelbuch',e&&e.message,'open')}}

const renderCamp__65_vor=renderCamp;
/** Schicht 65: Funde prüfen und Knopf „Sammelbuch“ in der Kompanie-Ansicht. */
function renderCamp__65(){const r=renderCamp__65_vor.apply(this,arguments);
  try{sb65Scan();if(campTab==='kompanie'){const pane=document.querySelector('#view-camp .tab-pane');
    if(pane&&!pane.querySelector('.sb65-knopf')){const b=sb65(),n=Object.keys(b.leg).length,t=sb65Alle().length;
      pane.insertAdjacentHTML('afterbegin',`<button type="button" class="sb65-knopf">📖 Sammelbuch <span class="muted">${n}/${t} Legenden${b.titel?' · '+esc(b.titel):''}</span></button>`);
      pane.querySelector('.sb65-knopf').onclick=()=>openSammelbuch()}}}catch(e){errLog('sammelbuch',e&&e.message,'renderCamp')}
  return r}
renderCamp=renderCamp__65;

const finishBattle__65_vor=finishBattle;
/** Schicht 65: bei Sieg erschlagene Gegner je Art ins Bestiarium. */
function finishBattle__65(outcome){let neu=[];
  try{if(outcome==='win'&&B&&!B.over&&Array.isArray(B.units)){const b=sb65();
    for(const u of B.units){if(!u||u.side!=='e'||!u.dead||!u.foe||!FOES[u.foe])continue;if(!b.foe[u.foe])neu.push(FOES[u.foe].name);b.foe[u.foe]=(b.foe[u.foe]||0)+1}}}catch(e){errLog('sammelbuch',e&&e.message,'finishBattle')}
  const r=finishBattle__65_vor.apply(this,arguments);
  try{neu=[...new Set(neu)];if(neu.length)setTimeout(()=>sb65Toast(`Neu im Sammelbuch: ${neu.join(', ')}`),600);sb65Scan()}catch(e){errLog('sammelbuch',e&&e.message,'finishBattle nach')}
  return r}
finishBattle=finishBattle__65;

setInterval(()=>{try{if(typeof S!=='undefined'&&S&&S.roster)sb65Scan()}catch(e){errLog('sammelbuch',e&&e.message,'intervall')}},15000);

{const _sx=window.SOG_EXTRA;window.SOG_EXTRA=()=>(_sx?_sx():0)+2;}

{const st=document.createElement('style');st.textContent=`
.sb65-knopf{display:block;width:100%;margin:0 0 .6rem;padding:.55rem .8rem;text-align:left;background:linear-gradient(90deg,rgba(224,98,47,.18),rgba(20,12,8,.6));border:1px solid #6a3a1e;color:#f0d9b0;font-family:'UnifrakturCook','UnifrakturMaguntia',serif;font-size:1.1rem;cursor:pointer}
.sb65-knopf .muted{font-family:inherit;font-size:.8rem;margin-left:.5rem}
.sb65 h2{font-family:'UnifrakturCook','UnifrakturMaguntia',serif;color:#e0622f}
.sb65-titel{color:#e3b866;margin:.2rem 0 .5rem}
.sb65-reiter{display:flex;gap:.4rem;flex-wrap:wrap;margin:.4rem 0 .7rem}
.sb65-fort{display:flex;align-items:baseline;gap:.6rem;margin:.3rem 0}
.sb65-zahl{font-family:'UnifrakturCook','UnifrakturMaguntia',serif;font-size:2.4rem;color:#e0622f;text-shadow:0 0 12px rgba(224,98,47,.45)}
.sb65-ms{display:flex;gap:.3rem;margin:.2rem 0}.sb65-m{padding:.1rem .45rem;border:1px solid #4a2a1a;color:#7a6650;font-size:.85rem}.sb65-m.ja{border-color:#e0622f;color:#f0d9b0;background:rgba(224,98,47,.2)}
.sb65-raster{display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));gap:.5rem;max-height:58vh;overflow:auto;padding-right:.2rem}
.sb65-k{display:flex;flex-direction:column;gap:.15rem;padding:.5rem;border:1px solid #4a2a1a;background:rgba(20,12,8,.7);min-height:5.5rem}
.sb65-k.gef{border-color:#8a4a22;box-shadow:inset 0 0 14px rgba(224,98,47,.12)}.sb65-k.gef b{color:#f0d9b0;font-family:'UnifrakturCook','UnifrakturMaguntia',serif;font-size:1.05rem}
.sb65-k.zu{align-items:center;justify-content:center;color:#5a4a3c;background:#0d0907}.sb65-sil{font-size:1.8rem;filter:brightness(.25)}
.sb65-art{font-size:.78rem;color:#a08a70}.sb65-w{font-size:.8rem;color:#d8c2a0}.sb65-k i{font-size:.78rem;color:#b89a7a}
.sb65-fuss{margin-top:.7rem;text-align:right}
#sb65-toast{position:fixed;left:50%;bottom:1.2rem;transform:translate(-50%,200%);opacity:0;transition:transform .35s,opacity .35s;z-index:9999;background:#1a110a;border:1px solid #e0622f;color:#f0d9b0;padding:.55rem 1rem;font-family:'UnifrakturCook','UnifrakturMaguntia',serif;box-shadow:0 0 18px rgba(224,98,47,.35);max-width:90vw;pointer-events:none}
#sb65-toast.an{transform:translate(-50%,0);opacity:1}`;document.head.appendChild(st)}
