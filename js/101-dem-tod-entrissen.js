/* ================= v74: Dem Tod entrissen =================
   Sog-Lücke (Messbot, 3×60 Tage): Söldner starben oft in GEWONNENEN Kämpfen
   (ein Lauf: 13 von 16 Toten bei Siegen). Jeder Tod löscht Stufen und Geschichte.
   Nach einem Sieg wird jeder Gefallene mit einer Chance doch noch gerettet: Er gilt als
   niedergestreckt (schwere Verletzung wie in js/23) statt tot. Ein Feldscher in der
   Truppe erhöht die Chance. Niederlagen und Rückzüge bleiben unverändert.
   Sichtbar als eigener Kasten im Siegbericht, Zähler S.tod101 und window.SOG_EXTRA. */
const TOD101={chance:.5,feldscherJeRang:.1,max:.8};
/** Rettungschance für diesen Kampf (0..TOD101.max). */
function tod101Chance(){let c=TOD101.chance;try{const fs=B.units.filter(u=>u.side==='p'&&!u.dead&&typeof isJob==='function'&&isJob(u,'feldscher'));
  if(fs.length)c+=TOD101.feldscherJeRang*Math.max(1,...fs.map(u=>(typeof jobRank==='function'&&jobRank(u,'feldscher'))||1))}catch(e){errLog('tod101',String(e),'chance')}
  return Math.min(TOD101.max,c)}
/** Vor dem Abschluss eines Sieges: Gefallene retten. zufall() ist für Tests austauschbar. */
function tod101Retten(zufall){const r=[];try{if(!B||B.over)return r;const ch=tod101Chance();const z=zufall||Math.random;
  B.units.filter(u=>u.side==='p'&&u.dead&&!u.downed&&!u.fled&&u.ref).forEach(u=>{if(z()>=ch)return;
    u.downed=true;try{bsOf(u).downed=1}catch(e){errLog('tod101',String(e),'bs')}
    let inj=null;try{inj=addInjury(u.ref,'heavy')}catch(e){errLog('tod101',String(e),'inj')}u.injury=inj;
    (B.injLog=B.injLog||[]).push(`${u.name} dem Tod entrissen${inj?': '+inj.name:''}`);r.push({n:u.name,inj:inj?inj.name:''})});
  if(r.length){S.tod101=(S.tod101||0)+r.length;B.tod101=r;try{chron(r.map(x=>x.n).join(', ')+(r.length>1?' wurden':' wurde')+' nach dem Sieg dem Tod entrissen.')}catch(e){errLog('tod101',String(e),'chron')}}}
  catch(e){errLog('tod101',String(e),'retten')}return r}

const finishBattle__101_vor=finishBattle;
function finishBattle__101(outcome){if(outcome==='win')tod101Retten();return finishBattle__101_vor.apply(this,arguments)}
finishBattle=finishBattle__101;

const showOverlay__101_vor=showOverlay;
function showOverlay__101(html){const r=showOverlay__101_vor.apply(this,arguments);
  try{if(B&&B.over&&B.tod101&&B.tod101.length&&/^\s*<h2>Sieg<\/h2>/.test(String(html||''))){tod101CSS();
    const zs=B.tod101.map(x=>`<div class="tod101-li">✚ <b>${esc(x.n)}</b> lag schon still, doch der Atem kehrt zurück.${x.inj?' <i>'+esc(x.inj)+'</i>':''}</div>`).join('');
    const box=`<div class="tod101-box"><div class="tod101-h">Dem Tod entrissen</div>${zs}</div>`;
    const d=document.querySelector('#overlay-root .dialog');
    if(d){const at=d.querySelector('.h82-card')||d.querySelector('.abk-sum')||d.querySelector('h2');if(at)at.insertAdjacentHTML('afterend',box);else d.insertAdjacentHTML('afterbegin',box)}
    else if(typeof toast==='function')toast('Dem Tod entrissen: '+B.tod101.map(x=>x.n).join(', '));
    B.tod101=null}}catch(e){errLog('tod101',e&&e.message,'overlay')}
  return r}
showOverlay=showOverlay__101;
function tod101CSS(){if(document.getElementById('tod101-css'))return;const s=document.createElement('style');s.id='tod101-css';
  s.textContent=`.tod101-box{margin:8px 0;padding:8px 10px;border:1px solid #7a2a1c;border-left:4px solid #e0643a;background:linear-gradient(90deg,rgba(120,30,15,.35),rgba(20,12,8,.2));border-radius:4px}
.tod101-h{font-family:var(--fraktur,serif);color:#ffb27a;font-size:1.05em;margin-bottom:3px}.tod101-li{font-size:.9em;color:#e8d6bf}.tod101-li i{color:#f0a08a}`;
  document.head.appendChild(s)}
{const _sx=window.SOG_EXTRA;window.SOG_EXTRA=()=>(_sx?_sx():0)+((typeof S!=='undefined'&&S&&S.tod101)||0)}
