/* v72 Waffenruhm: Waffen zählen die Kills ihres Trägers.
   Ab 5/15/30/60 Kills steigt die Waffe im Rang (Gezeichnet, Bewährt, Berühmt, Legendär),
   bekommt einen gewürfelten Namen und einen kleinen Trefferbonus.
   Daten: am Söldner m.wr={k,n,r,name} für die angelegte Waffe; abgelegte Waffen tragen
   dasselbe Objekt als .wr am Lagergegenstand {t:'w',k,q,wr}. Alte Spielstände: Felder fehlen → 0. */
const WR80={
  stufen:[5,15,30,60],                                   // Kills je Rang
  raenge:['','Gezeichnet','Bewährt','Berühmt','Legendär'],
  hitJeRang:1,                                           // +Treffer (Prozentpunkte) je Rang, bewusst gering
  vor:['Kerben','Knochen','Blut','Schädel','Krähen','Rost','Grab','Galgen','Narben','Aschen','Wolfs','Hader','Witwen','Sumpf','Bein','Fron','Moder','Scharten'],
  nach:['fresser','beißer','spalter','mahd','zahn','brecher','nagel','hunger','schreck','reißer','trost','sang','kerbe','fluch'],
  titel:['der Unersättliche','der Alte','die Totenglocke','des Feldes Ende','der Nimmersatt','die letzte Ernte']
};
function wrLeer(k){return{k:k,n:0,r:0,name:''}}
/* Ruhm der angelegten Waffe; wechselt die Waffe ohne equipItem (Auswahlfeld), wird der alte Ruhm
   an einen passenden Lagergegenstand gehängt und ein eventuell vorhandener übernommen. */
function wrOf(m){if(!m||!m.weapon)return wrLeer(null);
  try{if(!m.wr||typeof m.wr!=='object')m.wr=wrLeer(m.weapon);
    if(m.wr.k!==m.weapon){const alt=m.wr;
      if(alt.n>0&&Array.isArray(S.stash)){const it=S.stash.find(x=>x.t==='w'&&x.k===alt.k&&!x.wr);if(it)it.wr=alt}
      const neu=Array.isArray(S.stash)?S.stash.find(x=>x.t==='w'&&x.k===m.weapon&&x.wr):null;
      if(neu){m.wr=neu.wr;delete neu.wr}else m.wr=wrLeer(m.weapon)}
    const w=m.wr;w.n=w.n|0;w.r=w.r|0;w.name=w.name||'';return w}catch(e){errLog('waffenruhm',e&&e.message,'wrOf');return wrLeer(m.weapon)}}
function wrRang(n){let r=0;WR80.stufen.forEach((s,i)=>{if(n>=s)r=i+1});return r}
function wrName(){const p=a=>a[Math.floor(Math.random()*a.length)];return p(WR80.vor)+p(WR80.nach)}
function wrTitel(w){return w.name?`„${w.name}“`:''}
/* Kill zählen: tKill läuft auf beiden Todeswegen (Gefecht, Sonderschaden) */
const tKill__88_vor=tKill;
function tKill__88(a,t){tKill__88_vor.apply(this,arguments);
  try{if(!a||a.dead||a.side!=='p'||!a.ref||!t||t.side==='p'||!B)return;const m=a.ref,w=wrOf(m);if(!w.k)return;
    w.n++;const r=wrRang(w.n);if(r>w.r){w.r=r;if(!w.name)w.name=wrName();
      if(r===WR80.raenge.length-1&&w.name.indexOf(' ')<0)w.name+=' '+WR80.titel[Math.floor(Math.random()*WR80.titel.length)];
      S.wr80n=(S.wr80n||0)+1;(B.wr80||(B.wr80=[])).push({m:m.name,w:(WEAPONS[w.k]||{}).name||w.k,name:w.name,rang:WR80.raenge[r],bonus:r*WR80.hitJeRang});
      try{if(typeof bioAdd==='function')bioAdd(m,`${(WEAPONS[w.k]||{}).name||'Die Waffe'} heißt nun „${w.name}“ (${WR80.raenge[r]}).`)}catch(e){errLog('waffenruhm',e&&e.message,'bio')}}}
  catch(e){errLog('waffenruhm',e&&e.message,'kill')}}
tKill=tKill__88;
/* kleiner Trefferbonus */
const hitChance__88_vor=hitChance;
function hitChance__88(a,t,abil){const r=hitChance__88_vor.apply(this,arguments);
  try{if(r&&a&&a.side==='p'&&a.ref&&Array.isArray(r.mods)){const w=wrOf(a.ref);if(w.r>0){const v=w.r*WR80.hitJeRang;r.mods.push([`Waffenruhm ${wrTitel(w)}`,v]);r.chance=clamp(r.chance+v,5,95)}}}
  catch(e){errLog('waffenruhm',e&&e.message,'hit')}return r}
hitChance=hitChance__88;
/* Waffenwechsel: Ruhm wandert mit dem Gegenstand */
const equipItem__88_vor=equipItem;
function equipItem__88(m,slot,nk){if(slot!=='w')return equipItem__88_vor.apply(this,arguments);
  let altWr=null,neuWr=null,i=-1;
  try{altWr=wrOf(m);S.stash.forEach((x,j)=>{if(x.t==='w'&&x.k===nk&&(i<0||(x.q||0)>(S.stash[i].q||0)))i=j});if(i>=0)neuWr=S.stash[i].wr||null}catch(e){errLog('waffenruhm',e&&e.message,'equip-vor')}
  const alt=m.weapon,r=equipItem__88_vor.apply(this,arguments);
  try{if(m.weapon!==alt){if(altWr&&altWr.n>0){for(let j=S.stash.length-1;j>=0;j--){const x=S.stash[j];if(x.t==='w'&&x.k===alt&&!x.wr){x.wr=altWr;break}}}
    m.wr=neuWr&&neuWr.k===m.weapon?neuWr:wrLeer(m.weapon)}}catch(e){errLog('waffenruhm',e&&e.message,'equip')}
  return r}
equipItem=equipItem__88;
/* Anzeige im Waffen-Slot der Söldnerdetails */
const slotHTML__88_vor=slotHTML;
function slotHTML__88(m,slot){let h=slotHTML__88_vor.apply(this,arguments);
  try{if(slot!=='w')return h;const w=wrOf(m);if(!w.n)return h;wr80CSS();
    const nx=WR80.stufen[w.r],zeile=w.r>0?`<i class="wr80 r${w.r}">${esc(wrTitel(w))} · ${WR80.raenge[w.r]} (+${w.r*WR80.hitJeRang} Treffer) · ${w.n} Kerben</i>`:`<i class="wr80">${w.n}/${nx} Kerben</i>`;
    h=h.replace('</b>','</b>'+zeile)}catch(e){errLog('waffenruhm',e&&e.message,'slot')}return h}
slotHTML=slotHTML__88;
/* Rangaufstieg nach dem Kampf in der Ergebnismeldung */
const showOverlay__88_vor=showOverlay;
function showOverlay__88(html){const r=showOverlay__88_vor.apply(this,arguments);
  try{if(B&&B.over&&B.wr80&&B.wr80.length&&/^\s*<h2>(Sieg|Rückzug|Niederlage)<\/h2>/.test(String(html||''))){wr80CSS();
    const zs=B.wr80.map(x=>`<div class="wr80-li">⚔ ${esc(x.w)} von ${esc(x.m)} ist nun <b>${esc(x.rang)}</b>: „${esc(x.name)}“ (+${x.bonus} Treffer)</div>`).join('');
    const d=document.querySelector('#overlay-root .dialog');
    if(d){const at=d.querySelector('ul')||d.querySelector('h2');if(at)at.insertAdjacentHTML('afterend',`<div class="wr80-box">${zs}</div>`);else d.insertAdjacentHTML('afterbegin',`<div class="wr80-box">${zs}</div>`)}
    else if(typeof toast==='function')toast(`${B.wr80[0].name}: ${B.wr80[0].rang}`);
    B.wr80=null}}catch(e){errLog('waffenruhm',e&&e.message,'overlay')}
  return r}
showOverlay=showOverlay__88;
function wr80CSS(){if(document.getElementById('wr80-css'))return;const s=document.createElement('style');s.id='wr80-css';
  s.textContent=`.wr80{display:block;font-size:.78em;font-style:italic;color:#b9a27a;text-transform:none;letter-spacing:0;line-height:1.25}
.wr80.r2{color:#d0b070}.wr80.r3{color:#e3b866}.wr80.r4{color:#f0c060;text-shadow:0 0 6px rgba(240,180,60,.45)}
.wr80-box{margin:8px 0;padding:6px 10px;border-left:3px solid #c9a04a;background:rgba(201,160,74,.10);border-radius:4px}
.wr80-li{font-size:.9rem;line-height:1.4}.wr80-li b{color:#e3b866}`;document.head.appendChild(s)}
/* Zähler: Rangaufstiege von Waffen */
{const _sx=window.SOG_EXTRA;window.SOG_EXTRA=()=>(_sx?_sx():0)+((typeof S!=='undefined'&&S&&S.wr80n)||0)}
