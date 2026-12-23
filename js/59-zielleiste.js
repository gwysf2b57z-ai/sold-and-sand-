'use strict';
/* Sold und Stahl – Zielleiste (Teil 59, v70)
   Ziel-Gradient: Auf der Weltkarte steht eine schmale Leiste mit den 2–3 nächsten greifbaren
   Meilensteinen, sortiert nach Nähe in Prozent: Erfahrung bis zur nächsten Stufe (und Rangstufe),
   Ruhm bis zum nächsten Ruhmesrang bzw. zur nächsten Legendenstufe, Gold bis zur nächsten Lehen-Stufe
   oder zum nächsten Tross-Ausbau, fast vollbrachte Legenden, das nächste Kapitel des Grauen Banners.
   Antippen führt zum passenden Ort. Wird ein Ziel erreicht, blitzt die Zeile in Glut auf („Erreicht!“)
   und das nächste rückt nach.
   Abgrenzung: Der Ratgeber (Teil 53) meldet offene Möglichkeiten, die Zielleiste zeigt Fortschritt.
   Seit v97 anfangs eingeklappt, Stufenaufstiege blitzen nicht mehr auf (sie stehen schon im Siegbericht).
   Nur Anzeige, kein Druck: nichts hier nimmt etwas weg oder setzt eine Frist.
   Spielstand: S.zl59={st:{id:stufe},b:{id:stufe},zu:bool,n:Zahl}, wird bei alten Ständen still angelegt. */

/** Stellschrauben (Zielleiste). */
const ZL59={
  anzahl:3,          // so viele Ziele auf dem Desktop
  anzahlHandy:2,     // so viele am Handy (schmal, Kartenkopf bleibt frei)
  handyBreite:700,   // ab dieser Fensterbreite abwärts gilt „Handy“
  maxSoeldner:2,     // höchstens so viele Söldner-Ziele gleichzeitig
  legendeAb:.4,      // Legenden (Teil 36) erst ab diesem Fortschritt zeigen
  nahAb:.8,          // ab diesem Anteil glüht der Balken („gleich da“)
  blitzMs:2600,      // so lange steht ein „Erreicht!“ oben in der Leiste
};

/** Laufzeit-Zustand: aktuelle Liste (für Klicks) und laufende Aufblitzer. */
const ZL59R={akt:[],blitz:[],uhr:0};

/** Spielstand-Feld mit Standardwerten (alte Spielstände). */
function zlStand(){if(!S.zl59||typeof S.zl59!=='object')S.zl59={};const z=S.zl59;
  if(!z.st||typeof z.st!=='object')z.st={};if(!z.b||typeof z.b!=='object')z.b={};if(typeof z.n!=='number')z.n=0;if(!z.ruhe){z.ruhe=1;z.zu=true}z.zu=!!z.zu;return z}

const zlZahl=n=>Math.max(0,Math.floor(n||0)).toLocaleString('de-DE');
const zlHandy=()=>{try{return innerWidth<=ZL59.handyBreite}catch(e){return false}};

/** Bringt ein Element im Kartenpanel in Sicht und lässt es kurz aufglühen. */
function zlZeige(sel,vorher){try{if($('view-world').hidden)showView('world');if(vorher)vorher();
  const el=document.querySelector('#wpanel '+sel);if(!el)return;el.scrollIntoView({block:'center',behavior:'smooth'});
  el.classList.remove('zl-hin');void el.offsetWidth;el.classList.add('zl-hin')}catch(e){errLog&&errLog('zielleiste',String(e&&e.message||e),'zlZeige')}}

/* ---------- Ziel-Quellen ----------
   Jede Quelle liefert {id,stufe,sym,txt,a,b,einh,bereit?,erreicht,tu}.
   id ist stabil (eine Spur), stufe steigt, wenn ein Meilenstein erreicht ist.
   txt ist HTML (Namen sind escaped), erreicht ist der Text für den Aufblitzer. */
const ZL_QUELLEN=[];
/** Hängt eine Ziel-Quelle an (auch für spätere Teile). */
function zlQuelle59(fn){ZL_QUELLEN.push(fn)}

/* Söldner: Erfahrung bis zur nächsten Stufe, Rangstufe als Zugabe. */
zlQuelle59(()=>{const o=[];if(typeof xpNeed!=='function')return o;
  for(const m of S.roster||[]){const l=m.lvl||1,b=xpNeed(l),a=Math.min(b,m.xp||0);if(!(b>0))continue;
    const R=typeof RANGSTUFEN!=='undefined'?RANGSTUFEN.find(r=>r.ab===l+1):null;const vn=String(m.name||'').split(' ')[0];
    o.push({id:'m-'+m.id,stufe:l,sym:R?'✠':'▲',art:'m',
      txt:`<b>${esc(vn)}</b> → Stufe ${l+1}${R?` · <span class="zl-rang">${esc(R.name)}</span>`:''}`,a,b,einh:'EP',
      erreicht:`${esc(vn)} ist jetzt Stufe ${l}${typeof RANGSTUFEN!=='undefined'&&RANGSTUFEN.some(r=>r.ab===l)?' · '+esc(RANGSTUFEN.find(r=>r.ab===l).name):''}`,
      tu:()=>ratZuSoeldner(m.id,'werte')})}
  return o});

/* Ruhm: nächster Ruhmesrang, danach die nächste Legendenstufe (Teil 56). */
zlQuelle59(()=>{if(typeof RUHMRANG==='undefined'||typeof fzRang!=='function')return[];
  const rn=S.renown||0,r=fzRang(),R=RUHMRANG[r],N=RUHMRANG[r+1],tu=()=>zlZeige('.fz-tafel');
  if(N)return[{id:'ruhm',stufe:r,sym:'★',txt:`Ruhmesrang <b>${esc(N.name)}</b>`,a:rn-R.ab,b:N.ab-R.ab,einh:'Ruhm',zeigA:rn,zeigB:N.ab,erreicht:`Ruhmesrang ${esc(R.name)}`,tu}];
  if(typeof legStufe!=='function'||typeof LEG56==='undefined')return[];
  const n=legStufe(),vo=LEG56.ab+(n?n:0)*LEG56.je,nx=LEG56.ab+(n+1)*LEG56.je;
  return[{id:'ruhm',stufe:r+n,sym:'✶',txt:`Legendenstufe <b>${esc(legTitel(n+1))}</b>`,a:rn-vo,b:nx-vo,einh:'Ruhm',zeigA:rn,zeigB:nx,erreicht:n?`Legendenstufe ${esc(legTitel(n))}`:`Ruhmesrang ${esc(R.name)}`,tu}]});

/* Gold: Lehen gründen oder ausbauen (Teil 57). */
zlQuelle59(()=>{if(typeof LEHEN==='undefined'||typeof fzRang!=='function')return[];const L=S.lehen57,g=S.gold||0;
  if(!L){if(fzRang()<LEHEN.abRang)return[];const k=LEHEN.stufen[0].k;
    return[{id:'lehen',stufe:0,sym:'♜',txt:'Eigenes Lehen gründen',a:Math.min(g,k),b:k,einh:'Gold',bereit:g>=k,erreicht:'Ein eigenes Lehen',tu:()=>zlZeige('.lehen57')}]}
  const N=LEHEN.stufen[L.stufe];const tu=()=>{const z=typeof zielListe==='function'&&zielListe().find(x=>x.k==='lehen');if(z&&typeof zeigeZiel==='function')zeigeZiel(z);else zlZeige('.lehen57');setTimeout(()=>zlZeige('.lehen57'),400)};
  if(!N)return[];
  return[{id:'lehen',stufe:L.stufe,sym:'♜',txt:`${esc(L.name)}: <b>${esc(N.n)}</b>`,a:Math.min(g,N.k),b:N.k,einh:'Gold',bereit:g>=N.k,erreicht:`${esc(L.name)} ist ${L.stufe>1?'ausgebaut: '+esc(LEHEN.stufen[L.stufe-1].n):'gegründet'}`,tu}]});

/* Gold: der günstigste offene Tross-Ausbau (Teil 14). */
zlQuelle59(()=>{if(typeof UPG!=='object'||typeof UPG_COST==='undefined')return[];ensureCamp();
  const offen=Object.keys(UPG).filter(k=>lvlU(k)<UPG_COST.length).map(k=>({k,c:UPG_COST[lvlU(k)]})).sort((x,y)=>x.c-y.c);
  if(!offen.length)return[];const x=offen[0],g=S.gold||0,gebaut=Object.keys(UPG).reduce((s,k)=>s+lvlU(k),0);
  return[{id:'tross',stufe:gebaut,sym:'⚒',txt:`Tross: <b>${esc(UPG[x.k].name)} ${lvlU(x.k)+1}</b>`,a:Math.min(g,x.c),b:x.c,einh:'Gold',bereit:g>=x.c,erreicht:'Tross ausgebaut',tu:()=>ratZuTab('lager')}]});

/* Legenden (Teil 36), sobald sie greifbar werden. */
zlQuelle59(()=>{if(typeof GOALS==='undefined')return[];S.goals=S.goals||{};const o=[];
  for(const g of GOALS){let a,b;try{[a,b]=g.prog()}catch(e){continue}if(!(b>0))continue;const done=!!S.goals[g.id];
    if(!done&&a/b<ZL59.legendeAb)continue;
    o.push({id:'leg-'+g.id,stufe:done?1:0,sym:'❖',txt:`Legende <b>${esc(g.name)}</b>`,a:Math.min(a,b),b,einh:'',erreicht:`Legende ${esc(g.name)}`,fertig:done,
      tu:()=>zlZeige('.zl-legenden',()=>{const d=[...document.querySelectorAll('#wpanel details')].find(x=>/Legenden/.test((x.querySelector('summary')||{}).textContent||''));if(d){d.open=true;d.closest('.card').classList.add('zl-legenden')}})})}
  return o});

/* Das Graue Banner (Teil 38): nächstes Kapitel. */
zlQuelle59(()=>{if(typeof STORY==='undefined'||!S.story)return[];const n=STORY.length,akt=S.story.act||0;if(S.story.done||akt>=n)return[];
  const z=S.story.target?{k:'story',c:S.story.target.c,r:S.story.target.r,name:'Das Graue Banner',art:'Das Graue Banner',col:'#d23c28'}:null;
  return[{id:'story',stufe:akt,sym:'⚑',txt:`Graues Banner: <b>Kapitel ${akt+1}</b>`,a:akt,b:n,einh:'Kap.',erreicht:`Kapitel ${akt} des Grauen Banners`,
    tu:()=>{if(z&&typeof zeigeZiel==='function')zeigeZiel(z);else zlZeige('.story-card,.card')}}]});

/* ---------- Sammeln, Aufblitzen erkennen ---------- */
/** Alle Ziele mit Anteil p (0–1), ohne fertige. Erkennt erreichte Meilensteine und merkt sie für den Aufblitzer. */
function zlZiele(){if(!S||!S.roster)return[];const z=zlStand(),alle=[];
  for(const q of ZL_QUELLEN){try{for(const g of q()||[])if(g&&g.id)alle.push(g)}catch(e){errLog&&errLog('zielleiste',String(e&&e.message||e),'zlZiele')}}
  const jetzt=Date.now();let neu=false;
  for(const g of alle){g.p=g.b>0?Math.max(0,Math.min(1,g.a/g.b)):0;const alt=z.st[g.id];
    if(alt==null){z.st[g.id]=g.stufe;if(g.bereit)z.b[g.id]=g.stufe;continue}
    if(g.stufe>alt){z.st[g.id]=g.stufe;if(g.art==='m')continue;ZL59R.blitz.push({id:g.id,txt:g.erreicht,sym:g.sym,bis:jetzt+ZL59.blitzMs,t0:jetzt});z.n++;neu=true}
    else if(g.stufe<alt)z.st[g.id]=g.stufe;
    if(g.bereit&&z.b[g.id]!==g.stufe){z.b[g.id]=g.stufe;ZL59R.blitz.push({id:g.id+'-b',txt:'Bereit: '+g.txt.replace(/<[^>]+>/g,''),sym:g.sym,bis:jetzt+ZL59.blitzMs,t0:jetzt,bereit:true});z.n++;neu=true}}
  if(neu){try{if(typeof snd==='function')snd('stufe',{gap:400})}catch(e){errLog&&errLog('zielleiste',String(e&&e.message||e),'snd')}}
  return alle.filter(g=>!g.fertig)}

/** Auswahl: Bereite zuerst, dann nach Nähe; höchstens ZL59.maxSoeldner Söldner. */
function zlAuswahl(alle,n){const s=alle.slice().sort((x,y)=>(y.bereit?2:y.p)-(x.bereit?2:x.p));const out=[];let m=0;
  for(const g of s){if(out.length>=n)break;if(g.art==='m'){if(m>=ZL59.maxSoeldner)continue;m++}out.push(g)}return out}

/** HTML der Leiste. */
function zlLeiste(){const z=zlStand(),alle=zlZiele(),jetzt=Date.now();ZL59R.blitz=ZL59R.blitz.filter(b=>b.bis>jetzt);
  if(!alle.length&&!ZL59R.blitz.length)return'';
  const n=z.zu?1:(zlHandy()?ZL59.anzahlHandy:ZL59.anzahl);const wahl=zlAuswahl(alle,n);ZL59R.akt=wahl;
  const zeile=(g,i)=>{const nah=!g.bereit&&g.p>=ZL59.nahAb,za=g.zeigA!=null?g.zeigA:g.a,zb=g.zeigB!=null?g.zeigB:g.b;
    const zahl=g.bereit?'bereit':`${zlZahl(za)}/${zlZahl(zb)}${g.einh?' '+g.einh:''}`;
    return `<button type="button" class="zl-z${nah?' nah':''}${g.bereit?' bereit':''}" data-zl="${i}" title="${esc(g.txt.replace(/<[^>]+>/g,''))}: ${Math.round(g.p*100)} %"><span class="zl-sym">${g.sym}</span><span class="zl-t">${g.txt}</span><span class="zl-n num">${zahl}</span><span class="zl-bar"><i style="width:${(g.p*100).toFixed(1)}%"></i></span></button>`};
  const blitz=ZL59R.blitz.slice(-2).map(b=>`<div class="zl-blitz${b.bereit?' bereit':''}" style="animation-delay:-${Math.max(0,jetzt-b.t0)}ms"><span class="zl-sym">${b.sym}</span><b>${b.bereit?'Bereit!':'Erreicht!'}</b><span class="zl-t">${b.bereit?b.txt.replace(/^Bereit: /,''):b.txt}</span></div>`).join('');
  const rest=alle.length-wahl.length;
  return `<div class="zl59${z.zu?' zu':''}"><div class="zl-kopf"><span class="zl-titel">Nächste Ziele</span>${rest>0&&z.zu?`<span class="zl-mehr">+${rest}</span>`:''}<button type="button" class="zl-klapp" aria-expanded="${!z.zu}" title="${z.zu?'Mehr Ziele zeigen':'Einklappen'}">${z.zu?'▸':'▾'}</button></div>${blitz}<div class="zl-liste">${wahl.map(zeile).join('')}</div></div>`}

/** Baut nur die Leiste neu (für Aufblitzer und Einklappen, ohne die ganze Karte neu zu zeichnen). */
function zlNeu(){try{const p=$('wpanel');if(!p||$('view-world').hidden||!S)return;const old=p.querySelector('.zl59');const h=zlLeiste();
  if(!h){if(old)old.remove();return}const box=document.createElement('div');box.innerHTML=h;const t=box.firstElementChild;
  if(old)old.replaceWith(t);else{const u=p.querySelector(':scope>.unitcard');if(u)u.after(t);else p.prepend(t)}zlKlick(t);zlUhr()}
  catch(e){errLog&&errLog('zielleiste',String(e&&e.message||e),'zlNeu')}}
function zlKlick(t){t.querySelectorAll('[data-zl]').forEach(b=>b.onclick=e=>{e.stopPropagation();const g=ZL59R.akt[+b.dataset.zl];if(g&&g.tu)try{g.tu()}catch(err){errLog&&errLog('zielleiste',String(err&&err.message||err),'tu '+g.id)}});
  const k=t.querySelector('.zl-klapp');if(k)k.onclick=e=>{e.stopPropagation();const z=zlStand();z.zu=!z.zu;try{save()}catch(err){saveFailed(err,'zielleiste')}zlNeu()}}
/** Räumt abgelaufene Aufblitzer ab. */
function zlUhr(){clearTimeout(ZL59R.uhr);if(!ZL59R.blitz.length)return;const w=Math.max(80,Math.min(...ZL59R.blitz.map(b=>b.bis))-Date.now()+30);ZL59R.uhr=setTimeout(zlNeu,w)}

const renderWorld__59_vor=renderWorld;
/** Schicht 59: Zielleiste gleich unter der Ortskarte im Kartenpanel. */
function renderWorld__59(){const r=renderWorld__59_vor.apply(this,arguments);
  try{const p=$('wpanel');if(p&&!$('view-world').hidden&&S){const old=p.querySelector('.zl59');if(old)old.remove();zlNeu()}}catch(e){errLog&&errLog('zielleiste',String(e&&e.message||e),'renderWorld')}
  return r}
renderWorld=renderWorld__59;

/** Belohnungsmomente für die Sog-Messung: jeder Aufblitzer zählt. */
{const _sx=window.SOG_EXTRA;window.SOG_EXTRA=()=>(_sx?_sx():0)+((typeof S!=='undefined'&&S&&S.zl59&&S.zl59.n)||0)}

(function(){const st=document.createElement('style');st.textContent=`
.zl59{position:relative;margin:.45rem 0;padding:.35rem .5rem .4rem;border:1px solid #3a2a1c;border-left:3px solid #e0622f;border-radius:5px;background:linear-gradient(180deg,rgba(224,98,47,.08),rgba(10,8,7,.35));display:flex;flex-direction:column;gap:.25rem}
.zl59 .zl-kopf{display:flex;align-items:center;gap:.4rem;min-height:1.2rem}
.zl59 .zl-titel{font-family:var(--font-display);color:#f0a64a;font-size:1rem;letter-spacing:.02em;flex:1;line-height:1}
.zl59 .zl-mehr{font-size:.72rem;color:#97877b}
.zl59 .zl-klapp{flex:none;background:transparent;border:1px solid transparent;color:#c9b8a6;padding:.05rem .45rem;font-size:.85rem;line-height:1.2;min-height:0}
.zl59 .zl-klapp:hover{border-color:#5a3a22;color:#ffd9a8}
.zl59 .zl-liste{display:flex;flex-direction:column;gap:.2rem}
.zl59 .zl-z{all:unset;box-sizing:border-box;cursor:pointer;display:grid;grid-template-columns:1.2rem minmax(0,1fr) auto;column-gap:.4rem;row-gap:.18rem;align-items:center;padding:.22rem .25rem;border-radius:3px;width:100%;font-size:.86rem;color:#e7e2d4}
.zl59 .zl-z:hover,.zl59 .zl-z:focus-visible{background:rgba(224,98,47,.12);outline:1px solid #5a3a22}
.zl59 .zl-sym{color:#f0a64a;text-align:center;font-size:.95rem;line-height:1}
.zl59 .zl-t{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.zl59 .zl-t b{color:#f2d39a;font-weight:700}.zl59 .zl-rang{color:#ffb070;font-weight:700}
.zl59 .zl-n{font-size:.78rem;color:#c9b8a6;white-space:nowrap}
.zl59 .zl-bar{grid-column:2 / 4;display:block;height:4px;border-radius:2px;background:#221a14;box-shadow:inset 0 0 0 1px #070605;overflow:hidden}
.zl59 .zl-bar i{display:block;height:100%;background:linear-gradient(90deg,#7a3a16,#c8742c 60%,#f0a64a);transition:width .5s ease-out}
.zl59 .zl-z.nah .zl-bar i{background:linear-gradient(90deg,#a8481c,#f08a3a 60%,#ffd27a);box-shadow:0 0 6px rgba(255,140,60,.75)}
.zl59 .zl-z.nah .zl-n{color:#ffcf8a}
.zl59 .zl-z.bereit{background:rgba(224,98,47,.16);outline:1px solid #a8481c}
.zl59 .zl-z.bereit .zl-n{color:#ffd27a;text-transform:uppercase;letter-spacing:.08em;font-weight:700;font-size:.72rem}
.zl59 .zl-z.bereit .zl-bar i{background:linear-gradient(90deg,#e0622f,#ffd27a);animation:zlGlimm 1.8s ease-in-out infinite}
.zl59 .zl-blitz{display:flex;align-items:center;gap:.4rem;padding:.3rem .45rem;border-radius:4px;font-size:.86rem;color:#ffe7c4;background:radial-gradient(ellipse at 30% 50%,rgba(255,150,60,.55),rgba(120,40,10,.35) 60%,rgba(20,10,5,.2));border:1px solid #e0622f;animation:zlBlitz ${ZL59.blitzMs}ms ease-out 1 both}
.zl59 .zl-blitz b{font-family:var(--font-display);color:#fff0c8;font-size:1.02rem;text-shadow:0 0 8px rgba(255,140,50,.95)}
.zl59 .zl-blitz .zl-t{white-space:normal}
.zl59 .zl-blitz.bereit{border-color:#c8742c}
@keyframes zlBlitz{0%{transform:scale(.92);opacity:0;filter:brightness(2.2)}12%{transform:scale(1.03);opacity:1}25%{transform:scale(1);filter:brightness(1.3)}85%{opacity:1;filter:brightness(1)}100%{opacity:.0}}
@keyframes zlGlimm{0%,100%{filter:brightness(1)}50%{filter:brightness(1.35)}}
.zl-hin{animation:zlHin 1.4s ease-out 1}
@keyframes zlHin{0%{box-shadow:0 0 0 2px #ffb070,0 0 22px rgba(255,120,40,.85)}100%{box-shadow:0 0 0 0 rgba(255,120,40,0)}}
@media (max-width:${ZL59.handyBreite}px){.zl59{margin:.35rem 0;padding:.28rem .45rem .32rem}.zl59 .zl-z{font-size:.82rem;padding:.18rem .2rem}.zl59 .zl-titel{font-size:.92rem}}
@media (prefers-reduced-motion:reduce){.zl59 .zl-blitz,.zl59 .zl-z.bereit .zl-bar i,.zl-hin{animation:none}.zl59 .zl-bar i{transition:none}}
`;document.head.appendChild(st)})();
