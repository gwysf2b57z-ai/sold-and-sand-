'use strict';
/* Sold und Stahl – Taten sichtbar: „Auf dem Weg“ (Teil 66, Reihenfolge zählt)
   Macht die stillen Bewährungsproben (js/06, js/07) und Laufbahn-Öffnungen (UNLOCK) sichtbar:
   Abschnitt im Charakterbogen und Fortschrittszeilen im Kampfergebnis. Nur echte Zähler aus cntFor/unlockVal/m.hab. */
const T66={vor:null,css:false};
/** Alle offenen Proben eines Söldners: aktuelle Rangprobe und noch nicht geöffnete Grundlaufbahnen. */
function t66Proben(m){const out=[];if(!m)return out;
  try{const T=JOB_TRIALS[m.job];if(T&&m.job!=='rekrut'){const rk=(m.jrank||{})[m.job]||0;if(rk<3)out.push({k:'r:'+m.job+':'+rk,v:cntFor(m,m.job),need:T.need[rk],name:JOBS[m.job].name,lbl:T.label,ziel:`Rang ${RANK_N[rk+1]} als ${JOBS[m.job].name}`})}}catch(e){errLog('taten66',e&&e.message,'rang')}
  try{for(const j of Object.keys(UNLOCK)){if(!JOBS[j])continue;const U=UNLOCK[j],v=unlockVal(m,j);if(v<U.need)out.push({k:'u:'+j,v,need:U.need,name:JOBS[j].name,lbl:U.label,ziel:`Laufbahn ${JOBS[j].name}`})}}catch(e){errLog('taten66',e&&e.message,'unlock')}
  return out}
/** Sichtbare Auswahl: Rangprobe zuerst, dann begonnene Öffnungen nach Fortschritt, höchstens 3. */
function t66Auswahl(m){const a=t66Proben(m);const r=a.filter(p=>p.k[0]==='r'),u=a.filter(p=>p.k[0]==='u'&&p.v>0).sort((x,y)=>y.v/y.need-x.v/x.need);return[...r,...u].slice(0,3)}
/** Verdeckte Prägungen: nur grober Fortschritt der am weitesten gediehenen, ohne Namen. 0 = nichts zeigen. */
function t66Regung(m){let best=0;try{const h=m.hab||{},p=m.praeg||[];for(const[k,P]of Object.entries(PRAEG)){if(p.includes(k))continue;best=Math.max(best,(h[P.hab]||0)/P.need)}}catch(e){errLog('taten66',e&&e.message,'praeg')}
  return best>=.75?3:best>=.5?2:best>=.25?1:0}
function t66CSS(){if(T66.css)return;T66.css=true;const s=document.createElement('style');s.textContent=`
.weg66{margin-top:12px;padding:10px 12px;border:1px solid #5a3a1e;border-radius:6px;background:linear-gradient(180deg,rgba(40,22,10,.85),rgba(18,10,5,.9))}
.weg66 h4{margin:0 0 6px;font-family:'UnifrakturCook','UnifrakturMaguntia',serif;font-size:1.15em;color:#e8b45a;letter-spacing:.02em}
.weg66-z{margin:6px 0}.weg66-z .weg66-k{display:flex;justify-content:space-between;gap:8px;font-size:.9em}
.weg66-z .weg66-k b{color:#f1dcb2}.weg66-z .weg66-k span{color:#c9a46a}
.weg66-bar{display:block;height:7px;margin:3px 0 2px;border-radius:4px;background:#160c06;border:1px solid #3c2412;overflow:hidden}
.weg66-bar i{display:block;height:100%;background:linear-gradient(90deg,#7a2c0c,#d9661f,#ffb347);box-shadow:0 0 6px #ff8c2a}
.weg66-z.heiss .weg66-k b{color:#ffcf73}.weg66-z small{color:#9c8462;font-size:.78em}
.weg66-reg{margin-top:6px;font-style:italic;color:#c9a46a;font-size:.88em}
.weg66-dot{display:inline-block;width:8px;height:8px;margin-left:4px;border-radius:50%;background:#ff9a3a;box-shadow:0 0 6px #ff7a1a}
.kampf66{margin:8px 0;padding:6px 10px;border-left:3px solid #b5541c;background:rgba(30,16,8,.6);font-size:.9em}
.kampf66 div{margin:2px 0;color:#e3cfa6}.kampf66 .heiss{color:#ffc35e;font-weight:bold;text-shadow:0 0 6px rgba(255,140,40,.6)}`;document.head.appendChild(s)}
function t66SheetHTML(m){const a=t66Auswahl(m),reg=t66Regung(m);if(!a.length&&!reg)return'';
  return `<div class="weg66"><h4>Auf dem Weg</h4>${a.map(p=>{const v=Math.min(p.v,p.need),pc=clamp(v/p.need*100,0,100);
    return `<div class="weg66-z${pc>=80?' heiss':''}"><div class="weg66-k"><b>${esc(p.lbl)}</b><span class="num">${v}/${p.need}</span></div><span class="weg66-bar"><i style="width:${pc}%"></i></span><small>→ ${esc(p.ziel)}</small></div>`}).join('')}
    ${reg?`<div class="weg66-reg">Etwas regt sich …${'<span class="weg66-dot"></span>'.repeat(reg)}</div>`:''}</div>`}
/* Charakterbogen: Abschnitt ans Ende des Reiters (Werte, Laufbahn) */
const sheetHTML__66_vor=sheetHTML;
function sheetHTML__66(m,dep){let h=sheetHTML__66_vor.apply(this,arguments);
  try{if(m&&(sheetTab==='werte'||sheetTab==='laufbahn')){const sec=t66SheetHTML(m);if(sec){t66CSS();const re=/<\/div><\/div>\s*<\/div>\s*<footer class="sheet-foot"/;h=re.test(h)?h.replace(re,x=>sec+x):h+sec}}}catch(e){errLog('taten66',e&&e.message,'sheet')}
  return h}
sheetHTML=sheetHTML__66;
/** Stand aller Proben der Kompanie merken (vor dem Kampf). */
function t66Stand(){const o={};for(const m of (S&&S.roster)||[]){const q={};for(const p of t66Proben(m))q[p.k]=p.v;o[m.id]=q}return o}
const startBattle__66_vor=startBattle;
function startBattle__66(){try{T66.vor=t66Stand()}catch(e){T66.vor=null;errLog('taten66',e&&e.message,'start')}return startBattle__66_vor.apply(this,arguments)}
startBattle=startBattle__66;
/* Kampfende: vor jobCheck vergleichen (Ränge steigen erst darin) */
const finishBattle__66_vor=finishBattle;
function finishBattle__66(outcome){try{if(B&&!B.over&&T66.vor){const zs=[];let neu=0;
    for(const u of B.units.filter(u=>u.side==='p'&&u.ref&&(!u.dead||u.downed))){const m=u.ref,alt=T66.vor[m.id];if(!alt)continue;let best=null;
      for(const p of t66Proben(m)){if(!(p.k in alt)||p.v<=alt[p.k]||alt[p.k]>=p.need)continue;if(p.v>=p.need)neu++;if(!best||p.v/p.need>best.v/best.need)best=p}
      if(best){const v=Math.min(best.v,best.need),rest=best.need-v,pc=v/best.need;
        zs.push(`<div class="${pc>=.8?'heiss':''}">${esc(m.name)}: ${esc(best.name)} ${v}/${best.need} – ${rest<=0?'geschafft!':rest===1?'noch einer!':'noch '+rest}</div>`)}}
    if(neu)S.taten66n=(S.taten66n||0)+neu;B.taten66HTML=zs.length?`<div class="kampf66">${zs.join('')}</div>`:'';T66.vor=null}}catch(e){errLog('taten66',e&&e.message,'finish')}
  return finishBattle__66_vor.apply(this,arguments)}
finishBattle=finishBattle__66;
const showOverlay__66_vor=showOverlay;
function showOverlay__66(html){const r=showOverlay__66_vor.apply(this,arguments);
  try{if(B&&B.over&&B.taten66HTML&&/^\s*<h2>(Sieg|Rückzug|Niederlage)<\/h2>/.test(String(html||''))){const d=document.querySelector('#overlay-root .dialog');if(d){t66CSS();const ul=d.querySelector('ul'),h2=d.querySelector('h2');const at=ul||h2;if(at)at.insertAdjacentHTML('afterend',B.taten66HTML);else d.insertAdjacentHTML('afterbegin',B.taten66HTML);B.taten66HTML=''}}}catch(e){errLog('taten66',e&&e.message,'overlay')}
  return r}
showOverlay=showOverlay__66;
/* Zähler: erfüllte Proben, im Kampf beobachtet */
{const _sx=window.SOG_EXTRA;window.SOG_EXTRA=()=>(_sx?_sx():0)+((typeof S!=='undefined'&&S&&S.taten66n)||0)}
