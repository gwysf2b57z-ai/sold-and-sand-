/* Schicht 81: Trophäenwand.
   Besiegte Erzfeinde, Glutherolde, der Aschenkönig, bestandene Wagnisse, Kriegstruhen-Siege
   und Anführer (FOES[k].boss) hinterlassen eine Trophäe in S.troph81 (Standard []).
   Anzeige im Tab „Lager & Ausbau“ mit leeren Plätzen als Anreiz, Meldung „Neue Trophäe!“ nach dem Kampf.
   Je TW81.jeN Trophäen einmalig +TW81.ruhm Ruhm. Kein Verlust, kein Zeitdruck: Trophäen bleiben für immer. */

/** Stellschrauben der Trophäenwand. */
const TW81={
  jeN:5,          // alle so viele Trophäen gibt es einen Bonus
  ruhm:30,        // Ruhm je erreichtem Bonus
  minPlaetze:10,  // so viele Plätze zeigt die Wand mindestens
  max:200,        // Obergrenze gespeicherter Trophäen (Speicherschutz)
  toastMs:5200,
  sym:{nem:'💀',herold:'🔥',koenig:'👑',wagnis:'☠',truhe:'🧰',boss:'⚔'},
  art:{nem:'Erzfeind',herold:'Glutherold',koenig:'Aschenkönig',wagnis:'Wagnis',truhe:'Kriegstruhe',boss:'Anführer'}
};

/** Liefert die Trophäenliste (legt sie bei alten Spielständen an). */
function tw81(){if(!S.troph81||!Array.isArray(S.troph81))S.troph81=[];if(typeof S.troph81b!=='number')S.troph81b=0;return S.troph81}

/** Name des Söldners, der den Gegner u fällte (sonst der stärkste Überlebende). */
function tw81Sieger(b,u){try{const P=(b.units||[]).filter(x=>x.side==='p'&&x.ref);
  if(u&&u.killedBy!=null){const k=P.find(x=>x.ref.id===u.killedBy);if(k)return k.ref.name;const m=(S.roster||[]).find(x=>x.id===u.killedBy);if(m)return m.name}
  const a=P.filter(x=>!x.dead).sort((x,y)=>(y.ref.lvl||0)-(x.ref.lvl||0))[0]||P[0];return a?a.ref.name:'die Kompanie'}
  catch(e){errLog('trophaeenwand',e&&e.message,'sieger');return 'die Kompanie'}}

/** Stärkster gefallener Gegner eines Kampfes (für Wagnis/Kriegstruhe). */
function tw81Staerkster(b){const E=(b.units||[]).filter(x=>x.side!=='p'&&x.dead&&!x.fled);return E.sort((x,y)=>(y.hpMax||0)-(x.hpMax||0))[0]||null}

/** Reine Erkennung: welche Trophäen bringt dieser Sieg? nemTot(n) sagt, ob Erzfeind n wirklich gefallen ist. */
function tw81Erkenne(b,outcome,nemTot){const out=[];if(!b||outcome!=='win')return out;const c=b.contract||{},U=b.units||[];
  const dazu=(typ,name,u,key)=>{if(!out.some(t=>t.key===key))out.push({typ,name,sieger:tw81Sieger(b,u),key})};
  for(const u of U){if(u.side==='p'||!u.dead||u.fled)continue;
    if(u.nem!=null&&nemTot(u.nem))dazu('nem',u.name||'Erzfeind',u,'nem'+u.nem);
    else if(u.foe&&typeof FOES!=='undefined'&&FOES[u.foe]&&FOES[u.foe].boss&&!FOES[u.foe].herald&&!(c.ash))dazu('boss',FOES[u.foe].name,u,'boss'+u.foe)}
  if(c.ash&&c.ash.site!=null&&c.ash.k&&FOES[c.ash.k]){const h=U.find(x=>x.foe===c.ash.k);dazu('herold',FOES[c.ash.k].name,h,'herold'+c.ash.k)}
  if(c.ash&&c.ash.schlund&&c.ash.wave===3){const k=tw81Staerkster(b);const d=(S.ash&&S.ash.king)?(S.ash.depth||1):0;dazu('koenig',d>1?`Aschenkönig (Tiefe ${d-1})`:'Der Aschenkönig',k,'koenig'+d)}
  if(c.wag67){const k=tw81Staerkster(b);dazu('wagnis',`Wagnis ${'☠'.repeat(c.wag67.sk||1)}: ${k?k.name:'Unbekannt'}`,k,'wagnis')}
  return out}

/** Trägt eine Trophäe ein, prüft den Bonus und liefert die neuen Meldungen. */
function tw81Add(t){const L=tw81();const e={typ:t.typ,name:String(t.name||'?'),d:S.day||0,sieger:String(t.sieger||'die Kompanie'),sym:TW81.sym[t.typ]||'🏆'};
  L.push(e);if(L.length>TW81.max)L.splice(0,L.length-TW81.max);const msg=[];
  const soll=Math.floor(L.length/TW81.jeN);while(S.troph81b<soll){S.troph81b++;S.renown=(S.renown||0)+TW81.ruhm;msg.push(`${S.troph81b*TW81.jeN} Trophäen an der Wand: Ruhm +${TW81.ruhm}`)}
  try{if(typeof chron==='function')chron(`Trophäe errungen: ${e.name} (${TW81.art[e.typ]||'Sieg'}), gefällt von ${e.sieger}.`)}catch(x){errLog('trophaeenwand',x&&x.message,'chron')}
  return msg}

/** Kurze Meldung oben im Bild. */
function tw81Toast(t){try{const d=document.createElement('div');d.className='tw81-toast';d.innerHTML=t;document.body.appendChild(d);setTimeout(()=>d.remove(),TW81.toastMs)}catch(e){errLog('trophaeenwand',e&&e.message,'toast')}}

function tw81Melde(neu,bonus){if(!neu.length)return;const z=neu.map(t=>`${TW81.sym[t.typ]||'🏆'} ${esc(t.name)} <span>(${esc(t.sieger)})</span>`).join('<br>');
  setTimeout(()=>tw81Toast(`<b>Neue Trophäe!</b><br>${z}${bonus.length?'<br><i>'+bonus.map(esc).join('<br>')+'</i>':''}`),900)}

const finishBattle__81_vor=finishBattle;
/** Schicht 81: Trophäen nach Siegen. */
function finishBattle__81(outcome){const b=(B&&!B.over)?B:null;const r=finishBattle__81_vor.apply(this,arguments);
  if(!b)return r;
  try{const nemTot=id=>{try{const n=typeof nemById==='function'?nemById(id):null;return n?!n.alive:true}catch(e){errLog('trophaeenwand',e&&e.message,'nemTot');return false}};
    const neu=tw81Erkenne(b,outcome,nemTot);let bonus=[];for(const t of neu)bonus=bonus.concat(tw81Add(t));
    // Kriegstruhe: Beuteglück (js/61) entscheidet erst beim Siegesbild, daher kurz danach prüfen.
    if(outcome==='win'&&!neu.some(t=>t.typ==='wagnis'))setTimeout(()=>{try{const i=b.bg61;if(i&&Array.isArray(i.truhe)&&i.truhe.length&&!b.tw81truhe){b.tw81truhe=1;const k=tw81Staerkster(b);
      const t={typ:'truhe',name:`Kriegstruhe: ${k?k.name:'harter Sieg'}`,sieger:tw81Sieger(b,k)};const bo=tw81Add(t);tw81Melde([t],bo);save()}}catch(e){errLog('trophaeenwand',e&&e.message,'truhe')}},400);
    if(neu.length){tw81Melde(neu,bonus);save()}}
  catch(e){errLog('trophaeenwand',e&&e.message,'finishBattle')}
  return r}
finishBattle=finishBattle__81;

/** HTML der Trophäenwand (mit leeren Plätzen bis zum nächsten Bonus). */
function tw81HTML(){const L=tw81(),n=L.length,N=TW81.jeN;const plaetze=Math.max(TW81.minPlaetze,Math.ceil((n+1)/N)*N);const fehlt=N-(n%N);
  const k=L.map(t=>`<div class="tw81-p voll tw81-${t.typ}" title="${esc(TW81.art[t.typ]||'')}"><span class="tw81-s">${t.sym}</span><b>${esc(t.name)}</b><small>Tag ${t.d} · ${esc(t.sieger)}</small></div>`);
  for(let i=n;i<plaetze;i++)k.push(`<div class="tw81-p leer"><span class="tw81-s">?</span><b>noch nicht errungen</b><small>${i===n?'Erzfeind, Glutherold, Wagnis …':'&nbsp;'}</small></div>`);
  return `<section class="sec tw81"><div class="sec-head"><h2>Trophäenwand</h2><span class="muted">${n} Trophäe${n===1?'':'n'}</span></div>
    <p class="hint">Gefallene Erzfeinde, Glutherolde, Anführer, bestandene Wagnisse und Kriegstruhen bekommen hier ihren Platz. Noch ${fehlt} bis zum nächsten Bonus (Ruhm +${TW81.ruhm}).</p>
    <div class="tw81-wand">${k.join('')}</div></section>`}

const renderCamp__81_vor=renderCamp;
/** Schicht 81: Trophäenwand im Tab „Lager & Ausbau“. */
function renderCamp__81(){const r=renderCamp__81_vor.apply(this,arguments);
  try{if(campTab==='lager'){const pane=document.querySelector('#view-camp .tab-pane');if(pane&&!pane.querySelector('.tw81'))pane.insertAdjacentHTML('beforeend',tw81HTML())}}
  catch(e){errLog('trophaeenwand',e&&e.message,'renderCamp')}
  return r}
renderCamp=renderCamp__81;

(function(){try{const st=document.createElement('style');st.textContent=`
.tw81-wand{display:grid;grid-template-columns:repeat(auto-fill,minmax(120px,1fr));gap:.5rem}
.tw81-p{border:1px solid #6b5636;border-radius:8px;padding:.5rem .4rem;text-align:center;display:flex;flex-direction:column;align-items:center;gap:.15rem;background:linear-gradient(180deg,rgba(60,40,20,.55),rgba(20,14,8,.4));box-shadow:0 2px 0 rgba(0,0,0,.4) inset}
.tw81-p .tw81-s{font-size:1.7rem;line-height:1.2;filter:drop-shadow(0 0 4px rgba(255,190,90,.5))}
.tw81-p b{font-size:.8rem;line-height:1.15}
.tw81-p small{font-size:.68rem;color:#bfae92}
.tw81-p.leer{border-style:dashed;opacity:.55;background:rgba(0,0,0,.2)}
.tw81-p.leer .tw81-s{filter:none;color:#8a7a60;font-family:'UnifrakturMaguntia',serif}
.tw81-p.tw81-koenig{border-color:#e0a040;box-shadow:0 0 10px rgba(240,170,60,.45)}
.tw81-p.tw81-nem{border-color:#a04030}
.tw81-toast{position:fixed;left:50%;top:12%;transform:translateX(-50%);z-index:9999;background:#22160c;border:1px solid #e0a040;color:#f3e2c2;padding:.6rem 1rem;border-radius:10px;box-shadow:0 0 18px rgba(240,170,60,.5);font-size:.9rem;text-align:center;max-width:90vw;pointer-events:none;animation:tw81In .4s ease-out}
.tw81-toast b{font-size:1.1rem;color:#ffc970}.tw81-toast span{color:#bfae92;font-size:.8rem}
@keyframes tw81In{from{opacity:0;transform:translate(-50%,-10px)}to{opacity:1;transform:translate(-50%,0)}}
@media (prefers-reduced-motion:reduce){.tw81-toast{animation:none}}
`;document.head.appendChild(st)}catch(e){errLog('trophaeenwand',e&&e.message,'style')}})();

{const _sx=window.SOG_EXTRA;window.SOG_EXTRA=()=>(_sx?_sx():0)+((typeof S!=='undefined'&&S&&Array.isArray(S.troph81))?S.troph81.length:0)}
