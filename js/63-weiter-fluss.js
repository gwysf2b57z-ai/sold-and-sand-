// v70: Weiter-Fluss. Weniger Reibung zwischen zwei Kämpfen.
// 1) Siegbericht: Knopf „Weiter: <Ziel>“, seit v97 nur bei laufendem Auftrag, schließt wie ov-back und startet die Reise.
// 2) Tempo-Knopf: Stufen 1/2/4/8 (gleicher localStorage-Schlüssel wie js/40).
// 3) „Kunde aus dem Land“ während einer Reise: kurze Randeinblendung (5 s) + Chronik statt blockierendem Fenster.
const WF_SPEEDS=[1,2,4,8];const WF_TOAST_MS=5000;

(function wfStyle(){try{const s=document.createElement('style');s.id='wf-style';s.textContent=`
#ov-weiter{display:block;width:100%;margin:.35rem 0 .45rem;font-size:1.02rem;padding:.7rem 1rem;color:#160c07;font-weight:700;
 background:linear-gradient(#ff8a4c,#e0622f 55%,#b8461f);box-shadow:0 0 0 1px #070605,0 0 14px rgba(224,98,47,.45)}
#ov-weiter .wf-h{font-weight:400;font-size:.8rem;opacity:.8;margin-left:.4rem}
#wf-toasts{position:fixed;right:.8rem;bottom:4.6rem;z-index:9000;display:flex;flex-direction:column;gap:.4rem;max-width:min(340px,86vw);pointer-events:none}
.wf-toast{pointer-events:auto;background:linear-gradient(#1d1715,#120f0e);border:1px solid #57443a;border-left:3px solid #e0622f;color:#ece5d8;
 padding:.5rem .7rem;border-radius:3px;box-shadow:0 4px 14px rgba(0,0,0,.6),0 0 10px rgba(224,98,47,.18);font-size:.86rem;animation:wfIn .25s ease-out;cursor:pointer}
.wf-toast .label{display:block;color:#e0622f;font-size:.68rem;letter-spacing:.06em;text-transform:uppercase}
.wf-toast b{display:block;margin:.1rem 0}
.wf-toast.out{opacity:0;transform:translateX(20px);transition:all .35s}
@keyframes wfIn{from{opacity:0;transform:translateX(24px)}to{opacity:1;transform:none}}`;document.head.appendChild(s)}catch(e){errLog('weiter-fluss',e&&e.message,'wfStyle')}})();

/** Ziel für „Weiter“: laufender Auftrag, sonst nächste sichtbare Stadt (nicht der eigene Standort). Liefert {c,r,name} oder null. */
function wfZiel(){
  const P=S.party;if(!P)return null;
  if(S.active&&S.active.target&&!(S.active.target.c===P.c&&S.active.target.r===P.r))return{c:S.active.target.c,r:S.active.target.r,name:S.active.title||'Auftrag'};
  let b=null,bd=1e9;for(const t of (S.towns||[])){if(t.c===P.c&&t.r===P.r)continue;let v=false;try{v=!!wtile(t.c,t.r).v}catch(e){errLog('weiter-fluss',e&&e.message,'wfZiel');}
    if(!v)continue;const d=hdist(t.c,t.r,P.c,P.r);if(d<bd){bd=d;b=t}}
  return b?{c:b.c,r:b.r,name:b.name}:null;
}
/** Fügt im Siegbericht den Weiter-Knopf über „Zur Weltkarte“ ein. */
function wfSiegKnopf(){
  const back=$('ov-back');if(!back||$('ov-weiter'))return;
  const d=document.querySelector('#overlay-root .dialog');const h=d&&d.querySelector('h2');if(!h||!/^\s*Sieg/.test(h.textContent))return;
  if(!S.active)return; // sonst erst einmal durchatmen
  const z=wfZiel();if(!z)return;
  let dauer='';try{dauer=travelLabel(S.party,{c:z.c,r:z.r})}catch(e){errLog('weiter-fluss',e&&e.message,'travelLabel')}
  const b=document.createElement('button');b.id='ov-weiter';b.className='primary';
  b.innerHTML=`Weiter: ${esc(z.name)}${dauer&&dauer!=='?'?`<span class="wf-h">${esc(dauer)}</span>`:''}`;
  b.onclick=()=>{const k=key(z.c,z.r);const ob=$('ov-back');if(ob)ob.click();else closeOverlay();
    setTimeout(()=>{try{travel(k)}catch(e){errLog('weiter-fluss',e&&e.message,'travel')}},60)};
  back.parentNode.insertBefore(b,back);
}
const showOverlay__63_vor=showOverlay;
function showOverlay__63(){const r=showOverlay__63_vor.apply(this,arguments);try{if(typeof B!=='undefined'&&B&&B.over)wfSiegKnopf()}catch(e){errLog('weiter-fluss',e&&e.message,'wfSiegKnopf')}return r}
showOverlay=showOverlay__63;

/** Tempo-Knopf mit vier Stufen. */
function wfSpeedWire(){
  const b=$('b-speed');if(!b||b.dataset.wf)return;b.dataset.wf='1';
  b.onclick=()=>{const i=WF_SPEEDS.indexOf(SPEED);SPEED=WF_SPEEDS[(i+1)%WF_SPEEDS.length];
    try{localStorage.setItem('soldundstahl-speed',SPEED)}catch(e){errLog('weiter-fluss',e&&e.message,'speed-save')}
    b.textContent='Tempo '+SPEED+'×'};
  b.textContent='Tempo '+SPEED+'×';
}
const showView__63_vor=showView;
function showView__63(){const r=showView__63_vor.apply(this,arguments);try{wfSpeedWire()}catch(e){errLog('weiter-fluss',e&&e.message,'wfSpeedWire')}return r}
showView=showView__63;
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>{try{wfSpeedWire()}catch(e){errLog('weiter-fluss',e&&e.message,'wfSpeedWire')}});
else setTimeout(()=>{try{wfSpeedWire()}catch(e){errLog('weiter-fluss',e&&e.message,'wfSpeedWire')}},0);

/** Kurze Randeinblendung (blockiert nichts). */
function wfToast(label,title,text){
  let box=$('wf-toasts');if(!box){box=document.createElement('div');box.id='wf-toasts';box.setAttribute('aria-live','polite');document.body.appendChild(box)}
  const t=document.createElement('div');t.className='wf-toast';t.innerHTML=`<span class="label">${esc(label)}</span><b>${esc(title)}</b>${text?`<span>${esc(text)}</span>`:''}`;
  const weg=()=>{t.classList.add('out');setTimeout(()=>t.remove(),400)};t.onclick=weg;box.appendChild(t);setTimeout(weg,WF_TOAST_MS);return t;
}
// „Kunde aus dem Land“ hat nur „Verstanden“: auf Reisen (W.moving) als Einblendung, Text in die Chronik.
const showNews__63_vor=showNews;
function showNews__63(){
  try{if(typeof W!=='undefined'&&W.moving&&S.news){const n=S.news;S.news=null;
    wfToast('Kunde aus dem Land · Tag '+S.day,n.title||'',n.text||'');chron('Kunde: '+(n.title||'')+(n.text?' – '+n.text:''));save();return Promise.resolve()}}
  catch(e){errLog('weiter-fluss',e&&e.message,'showNews')}
  return showNews__63_vor.apply(this,arguments);
}
showNews=showNews__63;
