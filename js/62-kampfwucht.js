'use strict';
/* Sold und Stahl – Kampf-Wucht (Teil 62, v70)
   Treffer sollen sich gut anfühlen. Rein darstellend: kein Spielwert wird verändert.
   - Serien-Ausrufe: fällt ein Söldner mehrere Gegner hintereinander, ruft das Feld „Doppelschlag!“, „Dreifach!“, „Blutrausch!“ …
     Eine Serie hält, solange der Söldner in jedem seiner Züge (oder dazwischen per Konter) mindestens einen Gegner fällt.
   - Schwere und vernichtende Treffer: die Schadenszahl aus Teil 23 wird größer und glüht (eigene Zeichenschicht, kein Doppel).
   - Der Bildschirm-Ruck (Teil 25 und 42) lässt sich abschalten und ist bei „Bewegung reduzieren“ von Haus aus aus.
   - Letzter Gegner fällt: sein Sturz läuft in Zeitlupe, das Feld dunkelt ab, „Sieg!“ erscheint.
   - Knapp überlebt (unter 15 % Leben nach einem Treffer): kurze Einblendung „Mit knapper Not!“.
   Nichts hier wartet oder blockiert: alle Einblendungen liegen über dem Spiel (pointer-events:none) und laufen nebenher.
   Ab Tempo 4 laufen sie kürzer, bei Tempo über KW_CFG.maxTempo (Kampagnen-Bot: SPEED=400) entfallen die Einblendungen ganz. */

/** Stellschrauben der Kampf-Wucht. */
const KW_CFG={
  maxTempo:8,             // über diesem SPEED keine Einblendungen und keine Zeitlupe
  serie:[                 // ab n Gegnern in Folge
    {n:2,t:'Doppelschlag!'},
    {n:3,t:'Dreifach!'},
    {n:4,t:'Blutrausch!'},
    {n:6,t:'Schlachtenwüter!'},
  ],
  rufMs:1300,             // Dauer eines Serien-Ausrufs bei Tempo 1
  siegMs:1700,            // Dauer des Sieg-Schriftzugs
  knappMs:1200,           // Dauer „Mit knapper Not!“
  knappAnteil:.15,        // Leben unter diesem Anteil nach einem Treffer zählt als knapp
  zeitlupe:.38,           // Sturz des letzten Gegners läuft mit diesem Bruchteil der Geschwindigkeit
  zeitlupeMs:1400,        // so lange gilt die Zeitlupe
  dunkelMax:.5,           // stärkste Abdunklung des Schlachtfelds am Ende
  glutGroesse:[0,0,1.75,2.3], // Schriftgröße der Schadenszahl je Wucht-Stufe (Stufe 2 und 3 glühen)
  glutMs:1300,            // Lebensdauer einer glühenden Zahl
};

const KW={zahl:[],slow:null,siegB:null,momente:0,last:null};

/** Ist der Bildschirm-Ruck eingeschaltet? Standard: an, außer bei „Bewegung reduzieren“. */
function kwRuckAn(){let v=null;try{v=localStorage.getItem('soldundstahl-ruck')}catch(e){errLog('kampfwucht',String(e),'kwRuckAn')}return v?v==='an':!RM}
function kwRuckSetzen(on){try{localStorage.setItem('soldundstahl-ruck',on?'an':'aus')}catch(e){errLog('kampfwucht',String(e),'kwRuckSetzen')}const c=$('opt-ruck');if(c)c.checked=on}
/** Dürfen gerade Einblendungen laufen? */
const kwZeigen=()=>!!B&&SPEED<=KW_CFG.maxTempo&&!$('view-battle').hidden;
/** Dauer einer Einblendung: folgt dem Tempo-Knopf, aber nie kürzer als lesbar. */
const kwDauer=ms=>Math.max(450,Math.round(ms/Math.max(1,SPEED)*(RM?.8:1)));

(function(){const st=document.createElement('style');st.textContent=`
.kw-ruf{position:fixed;z-index:60;pointer-events:none;transform:translate(-50%,-50%);text-align:center;white-space:nowrap;
  animation:kwRuf var(--kw-d,1300ms) cubic-bezier(.2,.8,.3,1) forwards}
.kw-ruf .kw-t{font-family:var(--font-display);font-weight:700;font-size:clamp(2.4rem,9vw,4.4rem);line-height:1;color:#ffe2b0;letter-spacing:.03em;
  text-shadow:0 0 14px rgba(255,140,50,.95),0 0 38px rgba(224,98,47,.7),0 3px 0 #000,0 0 2px #000}
.kw-ruf .kw-s{font-family:var(--font-body);font-size:clamp(.8rem,3.2vw,1rem);color:#f0dcc0;letter-spacing:.14em;text-transform:uppercase;margin-top:.25rem;text-shadow:0 1px 3px #000,0 0 8px #000}
.kw-ruf .kw-l{height:2px;width:80%;margin:.3rem auto 0;background:linear-gradient(90deg,transparent,#e0622f 20%,#ffd27a 50%,#e0622f 80%,transparent)}
.kw-ruf.n3 .kw-t{color:#ffd27a}
.kw-ruf.n4 .kw-t{color:#ff9c5a;text-shadow:0 0 16px rgba(255,80,30,1),0 0 46px rgba(200,40,10,.8),0 3px 0 #000}
.kw-ruf.knapp .kw-t{font-size:clamp(1.5rem,5.6vw,2.4rem);color:#f3d2b8;text-shadow:0 0 10px rgba(200,60,40,.9),0 2px 0 #000}
.kw-ruf.sieg .kw-t{font-size:clamp(3.4rem,15vw,7rem);color:#fff0cc;text-shadow:0 0 22px rgba(255,170,70,1),0 0 60px rgba(224,98,47,.85),0 4px 0 #000}
.kw-ruf.sieg{animation-name:kwSieg}
.kw-dunkel{position:fixed;inset:0;z-index:59;pointer-events:none;background:radial-gradient(ellipse at center,rgba(0,0,0,0) 20%,rgba(0,0,0,.72) 100%);
  animation:kwDunkel var(--kw-d,1700ms) ease-out forwards}
@keyframes kwRuf{0%{opacity:0;transform:translate(-50%,-50%) scale(1.7);filter:blur(5px)}14%{opacity:1;transform:translate(-50%,-50%) scale(.96);filter:blur(0)}
  22%{transform:translate(-50%,-50%) scale(1.03)}30%{transform:translate(-50%,-50%) scale(1)}78%{opacity:1;transform:translate(-50%,-56%) scale(1)}100%{opacity:0;transform:translate(-50%,-70%) scale(.98)}}
@keyframes kwSieg{0%{opacity:0;transform:translate(-50%,-50%) scale(2.2);letter-spacing:.4em;filter:blur(8px)}20%{opacity:1;transform:translate(-50%,-50%) scale(1);filter:blur(0)}
  80%{opacity:1;transform:translate(-50%,-50%) scale(1.04)}100%{opacity:0;transform:translate(-50%,-50%) scale(1.08)}}
@keyframes kwDunkel{0%{opacity:0}25%{opacity:1}75%{opacity:1}100%{opacity:0}}
@keyframes kwFade{0%{opacity:0}15%{opacity:1}80%{opacity:1}100%{opacity:0}}
@media (prefers-reduced-motion:reduce){.kw-ruf,.kw-ruf.sieg{animation-name:kwFade}}
`;document.head.appendChild(st)})();

/** Mittelpunkt des Schlachtfelds auf dem Bildschirm (Bruchteil fy der Höhe). */
function kwOrt(fy){const w=$('map-wrap');const r=w&&w.getBoundingClientRect();
  if(!r||!r.width)return[innerWidth/2,innerHeight*fy];
  const top=Math.max(0,r.top),bot=Math.min(innerHeight,r.bottom);return[r.left+r.width/2,top+(bot-top)*fy]}
/** Große Einblendung über dem Schlachtfeld. art: Klasse (n2, n3, n4, knapp, sieg). */
function kwRuf(text,sub,art,ms,fy){if(!kwZeigen())return null;
  const alt=document.querySelector('.kw-ruf.'+(art==='knapp'?'knapp':art==='sieg'?'sieg':'serie'));if(alt)alt.remove();
  const el=document.createElement('div');el.className='kw-ruf '+(art==='knapp'||art==='sieg'?art:'serie '+art);
  const d=kwDauer(ms);el.style.setProperty('--kw-d',d+'ms');const[x,y]=kwOrt(fy);el.style.left=x+'px';el.style.top=y+'px';
  el.innerHTML=`<div class="kw-t">${esc(text)}</div>${sub?`<div class="kw-s">${esc(sub)}</div><div class="kw-l"></div>`:''}`;
  document.body.appendChild(el);setTimeout(()=>el.remove(),d+60);KW.momente++;return el}

/* ---------- Serien ---------- */
/** Ausruf zu einer Serienlänge (oder null). */
function kwSerieText(n){let r=null;for(const s of KW_CFG.serie)if(n>=s.n)r=s;return r}
const beginTurn__62_vor=beginTurn;
function beginTurn__62(u){try{if(u&&u.side==='p'){if(!u.kwGefaellt)u.kwSerie=0;u.kwGefaellt=false}}catch(e){errLog('kampfwucht',String(e),'beginTurn')}
  return beginTurn__62_vor.apply(this,arguments)}
beginTurn=beginTurn__62;

const onFall__62_vor=onFall;
function onFall__62(t,a){const r=onFall__62_vor.apply(this,arguments);
  try{if(!B||!t)return r;const letzter=!B.units.some(x=>!x.dead&&team(x)!=='p');
    let serie=null;
    if(a&&a.side==='p'&&team(t)!=='p'){a.kwSerie=(a.kwSerie||0)+1;a.kwGefaellt=true;B.kwBeste=Math.max(B.kwBeste||0,a.kwSerie);serie=kwSerieText(a.kwSerie)}
    if(letzter&&team(t)!=='p'&&!B.over){kwSieg(t,serie&&a?`${serie.t.replace('!','')} von ${a.name}`:'');return r}
    if(serie)kwRuf(serie.t,a.name,'n'+Math.min(4,a.kwSerie),KW_CFG.rufMs,.3);
  }catch(e){errLog('kampfwucht',String(e),'onFall')}
  return r}
onFall=onFall__62;

/* ---------- Sieg: Zeitlupe, Abdunkeln, Schriftzug ---------- */
function kwSieg(t,sub){if(!B||KW.siegB===B)return;KW.siegB=B;if(!kwZeigen())return;
  const d=kwDauer(KW_CFG.siegMs);
  if(t&&t.deathT)KW.slow={B,t,t0:t.deathT,bis:performance.now()+kwDauer(KW_CFG.zeitlupeMs),dunkelT0:performance.now(),dunkelD:d};
  const dk=document.createElement('div');dk.className='kw-dunkel';dk.style.setProperty('--kw-d',d+'ms');document.body.appendChild(dk);setTimeout(()=>dk.remove(),d+60);
  kwRuf('Sieg!',sub,'sieg',KW_CFG.siegMs,.4)}
const finishBattle__62_vor=finishBattle;
function finishBattle__62(outcome){const b=B;const r=finishBattle__62_vor.apply(this,arguments);
  try{if(outcome==='win'&&b&&KW.siegB!==b){const keep=B;B=b;try{kwSieg(null,'Das Feld gehört euch')}finally{B=keep}}}catch(e){errLog('kampfwucht',String(e),'finishBattle')}
  return r}
finishBattle=finishBattle__62;

/* ---------- Glühende Schadenszahlen und Ruck-Schalter ---------- */
const fxHit__62_vor=fxHit;
function fxHit__62(t,hp,arm,sev){const r=fxHit__62_vor.apply(this,arguments);
  try{if(sev==null)sev=hitSev(t,hp,arm);KW.last={t,hp,tier:sevTier(sev),at:performance.now()};if(!kwRuckAn()){B.shake=null;B.punch=null}}catch(e){errLog('kampfwucht',String(e),'fxHit')}
  return r}
fxHit=fxHit__62;
const float__62_vor=float;
function float__62(u,text,color,size,pop){
  try{const L=KW.last;if(B&&L&&kwZeigen()&&L.t===u&&L.tier>=2&&text==='−'+L.hp&&performance.now()-L.at<1500){
    const[x,y]=center(u.c,u.r);KW.last=null;KW.zahl.push({B,x,y:y-HS*.4,text,tier:L.tier,t0:performance.now()});return}}catch(e){errLog('kampfwucht',String(e),'float')}
  return float__62_vor.apply(this,arguments)}
float=float__62;

const draw__62_vor=draw;
function draw__62(now){
  // Ruck aus: auch die Wackler anderer Teile (Erdstoß, Volksgaben) entfallen
  try{if(B&&(B.shake||B.punch)&&!kwRuckAn()){B.shake=null;B.punch=null}
    const sl=KW.slow;if(sl){if(sl.B!==B||now>sl.bis||!sl.t.dead)KW.slow=null;else sl.t.deathT=now-(now-sl.t0)*KW_CFG.zeitlupe}}catch(e){errLog('kampfwucht',String(e),'draw vor')}
  draw__62_vor(now);
  try{if(!B||$('view-battle').hidden||(S&&S.world&&!$('view-world').hidden))return;
    if(!KW.zahl.length&&!KW.slow)return;const ctx=cv.getContext('2d');ctx.save();
    const sl=KW.slow;if(sl&&sl.B===B){const k=(now-sl.dunkelT0)/sl.dunkelD;if(k<1){const a=KW_CFG.dunkelMax*Math.sin(Math.min(1,k*1.6)*Math.PI/2)*(k>.75?(1-k)/.25:1);
      const W=cv.clientWidth,H=cv.clientHeight,[x,y]=center(sl.t.c,sl.t.r);const g=ctx.createRadialGradient(x,y,HS*1.2,x,y,Math.max(W,H));
      g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,`rgba(0,0,0,${a})`);ctx.fillStyle=g;ctx.fillRect(0,0,W,H)}}
    KW.zahl=KW.zahl.filter(f=>f.B===B&&now-f.t0<KW_CFG.glutMs);
    for(const f of KW.zahl){const k=(now-f.t0)/KW_CFG.glutMs,pz=RM?1:1+.9*Math.max(0,1-(now-f.t0)/170),px=Math.round(HS*.5*KW_CFG.glutGroesse[f.tier]*pz),yy=f.y-HS*.12-k*HS*.55;
      ctx.globalAlpha=1-k*k*k;ctx.font=`800 ${px}px 'Alegreya Sans', sans-serif`;ctx.textAlign='center';ctx.textBaseline='alphabetic';
      if(!FXLOW){ctx.shadowColor=f.tier===3?'rgba(255,120,30,1)':'rgba(255,90,40,.9)';ctx.shadowBlur=HS*(f.tier===3?.9:.6)*(1+.3*Math.sin(now/60))}
      ctx.lineWidth=Math.max(3,px*.09);ctx.strokeStyle=f.tier===3?'#5a1200':'rgba(20,6,2,.95)';ctx.strokeText(f.text,f.x,yy);ctx.shadowBlur=0;
      const g=ctx.createLinearGradient(0,yy-px*.8,0,yy);if(f.tier===3){g.addColorStop(0,'#fff6d8');g.addColorStop(.55,'#ffd27a');g.addColorStop(1,'#ff6a1a')}else{g.addColorStop(0,'#ffd0a0');g.addColorStop(1,'#ff4a28')}
      ctx.fillStyle=g;ctx.fillText(f.text,f.x,yy)}
    ctx.restore()}catch(e){errLog('kampfwucht',String(e),'draw')}}
draw=draw__62;

/* ---------- Knapp überlebt ---------- */
const doAttack__62_vor=doAttack;
async function doAttack__62(a,t,abil){const h0=t&&t.hp;const r=await doAttack__62_vor.apply(this,arguments);
  try{if(B&&t&&t.side==='p'&&!t.dead&&t.hp>0&&t.hp<h0&&t.hp<t.hpMax*KW_CFG.knappAnteil&&h0>=t.hpMax*KW_CFG.knappAnteil&&!B.over){
    if(kwZeigen()){float__62_vor(t,'knapp!','#f3d2b8',.9,1);kwRuf('Mit knapper Not!',t.name,'knapp',KW_CFG.knappMs,.62)}}}catch(e){errLog('kampfwucht',String(e),'knapp')}
  return r}
doAttack=doAttack__62;

/* ---------- Einstellung ---------- */
const slotsHTML__62_vor=slotsHTML;
function slotsHTML__62(){return slotsHTML__62_vor.apply(this,arguments)+`<label class="card-row" style="gap:.6rem;justify-content:flex-start;cursor:pointer"><input type="checkbox" id="opt-ruck" ${kwRuckAn()?'checked':''}><span>Bildschirm-Ruck bei harten Treffern</span></label>`}
slotsHTML=slotsHTML__62;
const slotsWire__62_vor=slotsWire;
function slotsWire__62(){const r=slotsWire__62_vor.apply(this,arguments);const c=$('opt-ruck');if(c)c.onchange=()=>kwRuckSetzen(c.checked);return r}
slotsWire=slotsWire__62;

{const _sx=window.SOG_EXTRA;window.SOG_EXTRA=()=>(_sx?_sx():0)+KW.momente}
