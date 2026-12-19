'use strict';
/* Sold und Stahl – v46: Handy hochkant: großes Schlachtfeld, Daumen-Steuerung (Teil 41, Reihenfolge zählt) */
/* ================= v46: Handy hochkant: großes Schlachtfeld, Daumen-Steuerung ================= */
let phoneHS,phoneCenter;const phoneB=()=>!!(window.matchMedia&&matchMedia('(max-width:700px) and (orientation:portrait)').matches);
const PH={zoom:(()=>{try{return localStorage.getItem('soldundstahl-zoom')||'nah'}catch(e){return 'nah'}})(),det:false,log:false,self:null};
phoneHS=function(wrap,avail){const ah=Math.max(160,Math.min(wrap.clientHeight+60,window.innerHeight-262));const hsH=(ah-2*PAD)/(3.1+1.5*(ROWS-1)),hsW=(avail-2*PAD)/(SQ3*(COLS+.5));
  return Math.max(14,PH.zoom==='fit'?Math.min(hsW,hsH):Math.min(hsH,48))}
phoneCenter=function(u){if(!phoneB()||!u||!B)return;const w=$('map-wrap');if(!w||w.scrollWidth<=w.clientWidth+4&&w.scrollHeight<=w.clientHeight+4)return;const[x,y]=center(u.c,u.r);
  try{w.scrollTo({left:x-w.clientWidth/2,top:y-w.clientHeight/2,behavior:RM?'auto':'smooth'})}catch(e){w.scrollLeft=x-w.clientWidth/2}}

function abGlyph(a){return a.ranged?'➶':a.target==='self'?'⛨':a.target==='ally'?'✚':a.melee?'⚔':'✦'}
function phoneShort(n){return n.length>13?n.split(' ').map((w,i,arr)=>i===arr.length-1?w:w[0]+'.').join(' '):n}
function phonePanel(){
  const u=active();if(!u)return;$('b-round').textContent='R'+B.round;
  const p=B.preview,mine=u.side==='p'&&!B.busy,w=WEAPONS[u.weapon];
  let ob=$('b-order');if(!ob){ob=document.createElement('div');ob.id='b-order';$('map-wrap').before(ob)}
  ob.innerHTML=B.order.map((x,i)=>`<span class="${x.side} ${i===B.idx?'now':''} ${i<B.idx||x.dead?'done':''}">${esc(x.side==='p'?x.name.split(' ')[0]:x.name.split(' ')[0])}</span>`).join('');
  {const now=ob.querySelector('.now');if(now)ob.scrollLeft=Math.max(0,now.offsetLeft-ob.clientWidth/3)}
  const selAb=B.mode!=='attack'?abFor(u,B.mode):PH.self?abFor(u,PH.self):null;
  let cost=0;if(p&&p.type==='attack'&&p.ok)cost=apCost(u,p.ab);else if(p&&(p.type==='heal'||p.type==='fx'))cost=abFor(u,B.mode).ap;else if(p&&p.type==='move')cost=p.cost;else if(selAb)cost=selAb.ap;
  const pic=u.ref&&portOf(u.ref)?smallFig(u.ref):`<span class="fig small">${figureSVG(u.ref?figOf(u.ref):{side:u.side,foe:u.foe,look:u.name,job:u.job,weapon:u.weapon,armor:u.armorKey,race:u.foe&&FOES[u.foe].race})}</span>`;
  const pct=(v,m)=>m?clamp(v/m*100,0,100):0;let pips='';for(let i=0;i<Math.max(u.apMax,u.ap);i++){const on=i<u.ap;pips+=`<i class="${on&&cost&&i>=u.ap-cost?'cost':on?'on':''}"></i>`}
  const card=`<div class="dk-unit ${team(u)!=='p'?'enemy':''}" id="dk-unit"><span class="dk-pic">${pic}</span>
    <div class="dk-who"><b>${esc(u.name)}</b><small>${u.side==='p'?esc(JOBS[u.job].name)+' · St. '+u.lvl:'Feind · '+esc(ARMORS[u.armorKey].name)} · ${esc(w.name)}</small></div>
    <div class="dk-stat"><b>${u.ap}</b>/${u.apMax} AP<br><span style="color:${mstate(u)[2]}">Moral ${Math.round(u.morale)}</span></div>
    <div class="dk-bars"><span class="hp"><i style="width:${pct(u.hp,u.hpMax)}%"></i><em>${Math.round(u.hp)}/${u.hpMax}</em></span><span class="ar"><i style="width:${pct(u.armor,u.armorMax)}%"></i><em>${Math.round(u.armor)}/${u.armorMax}</em></span></div>
    <div class="dk-ap">${pips}<span class="dk-more">${PH.det?'▴ weniger':'▾ Details'}</span></div></div>`;
  let tgt='';
  if(p&&p.type==='attack'){const mult=(p.ab&&p.ab.mult||1)*hDmgMul(u,p.t);const why=p.ok?'':canHit(u,u.c,u.r,p.t,p.ab)?'Zu wenig AP':(typeof sichtGrund52==='function'&&sichtGrund52(u,p.t))?sichtGrund52(u,p.t):w.ranged&&!has(u,'kalt')&&bedraengt(u,u.c,u.r)?'Bedrängt: kein Schuss':'Außer Reichweite';
    tgt=`<div class="dk-tgt"><span class="big">${p.hc.chance} %</span><span><b>${esc(p.t.name)}</b><br><small>${Math.round(w.min*mult)}–${Math.round(w.max*mult)} Schaden · Leben ${Math.round(p.t.hp)} · Rüst. ${Math.round(p.t.armor)}</small>${why?`<br><span class="why">${why}</span>`:''}${(()=>{const wm=(p.hc.mods||[]).find(z=>String(z[0]).startsWith('Wald ×'));return wm?`<br><small style="color:#e8b46a">${esc(String(wm[0]).split(' ')[0]+' '+String(wm[0]).split(' ')[1])}: ${String(wm[1]).replace('-','−')} %${/Waldschütze/.test(wm[0])?' (Waldschütze)':''}</small>`:''})()}</span>${p.ok?'<small style="margin-left:auto;color:#ffd27a">nochmal tippen</small>':''}</div>`}
  else if(p&&p.type==='fx')tgt=`<div class="dk-tgt"><span><b>${esc(p.t.name)}</b> · ${esc(abFor(u,B.mode).name)}${p.ok?'':'<br><span class="why">Außer Reichweite</span>'}</span>${p.ok?'<small style="margin-left:auto;color:#ffd27a">nochmal tippen</small>':''}</div>`;
  else if(p&&p.type==='move')tgt=`<div class="dk-tgt"><span>Bewegen · ${p.cost} AP</span><small style="margin-left:auto;color:#ffd27a">nochmal tippen</small></div>`;
  let sel='';
  if(mine&&selAb){const isSelf=selAb.target==='self';sel=`<div class="dk-sel"><span><b>${esc(selAb.name)}</b> (${selAb.ap} AP): ${esc(selAb.desc)}<br>${isSelf?'':selAb.target==='ally'?'Tippe einen Verbündeten an.':'Tippe ein Ziel an.'}</span>${isSelf?'<button class="primary" id="dk-use">Einsetzen</button>':''}<button id="dk-cancel">✕</button></div>`}
  let acts='';
  if(mine){const aks=mercAbils(u);
    const atkNo=u.ap<apCost(u);const canAny=!atkNo||aks.some(k=>!abDisabled(u,k,abFor(u,k)));
    acts=`<div class="dk-acts"><button class="tile ${B.mode==='attack'&&!PH.self&&!atkNo&&(!w.ranged||B.fern70===u)?'active':''}" data-pabil="attack" ${atkNo?'disabled':''}><span class="c">${apCost(u)}</span><span class="g">${w.ranged?'➶':'⚔'}</span>Angriff</button>`+
      aks.map(k=>{const a=abFor(u,k);const on=B.mode===k||PH.self===k;const dis=abDisabled(u,k,a);return `<button class="tile ${on&&!dis?'active':''}" data-pabil="${k}" ${dis?'disabled':''} title="${esc(a.desc)}"><span class="c">${a.ap}</span><span class="g">${abGlyph(a)}</span>${esc(phoneShort(a.name))}</button>`}).join('')+
      `<button class="tile" id="b-wait" ${u.waited||u.ap<u.apMax||B.idx>=B.order.length-1?'disabled':''}><span class="g">⏳</span>Warten</button><button class="tile end primary ${canAny?'':'pulse'}" id="b-end">${canAny?'Zug<br>beenden':'Keine AP mehr<br>Zug beenden'}</button></div>`}
  else acts=`<p class="hint dk-wait" style="margin:0;font-size:.75rem">${u.side!=='p'?esc(u.name)+' ist am Zug …':'…'}</p>`;
  const lg=B.log.slice(0,PH.log?14:1).map(l=>`<span class="${l.cls}">${esc(l.t)}</span>`).join('');
  {let fl=$('dk-float');if(!fl){fl=document.createElement('div');fl.id='dk-float';$('map-wrap').after(fl)}fl.innerHTML=tgt+sel}
  $('panel').innerHTML=card+(PH.det?unitCard(u,cost):'')+acts+`<div class="dk-log ${PH.log?'open':''}" id="dk-log">${PH.log?'':'▸ '}${lg}</div>`;
  const q=id=>$(id);
  q('dk-unit').onclick=()=>{PH.det=!PH.det;phonePanel()};
  q('dk-log').onclick=()=>{PH.log=!PH.log;phonePanel()};
  if(q('b-end'))q('b-end').onclick=()=>{retreatArm=false;PH.self=null;endTurn()};
  if(q('b-wait'))q('b-wait').onclick=()=>{retreatArm=false;PH.self=null;waitTurn()};
  if(q('dk-cancel'))q('dk-cancel').onclick=()=>{PH.self=null;B.mode='attack';B.preview=null;renderPanel()};
  if(q('dk-use'))q('dk-use').onclick=()=>{const k=PH.self;PH.self=null;B.mode='attack';if(k)useSelf(u,k)};
  $('panel').querySelectorAll('[data-pabil]').forEach(b=>b.onclick=()=>{const k=b.dataset.pabil;B.preview=null;B.tapKey=null;
    if(k==='attack'){PH.self=null;if(w.ranged)B.fern70=B.mode==='attack'&&B.fern70===u?null:u;B.mode='attack';return renderPanel()}
    const a=abFor(u,k);if(a.target==='self'){B.mode='attack';PH.self=PH.self===k?null:k;return renderPanel()}
    PH.self=null;B.mode=B.mode===k?'attack':k;renderPanel()});
  const fl=q('b-flee');if(fl){fl.disabled=!mine;fl.classList.toggle('arm',!!retreatArm);fl.textContent=retreatArm?'Wirklich fliehen?':'⚑ Rückzug'}
}
const renderPanel__41_vor=renderPanel;
function renderPanel__41(){if(B&&!B.setup&&phoneB())return phonePanel();const ob=$('b-order');if(ob)ob.innerHTML='';const fl=$('dk-float');if(fl)fl.innerHTML='';return renderPanel__41_vor.apply(this,arguments)}
renderPanel=renderPanel__41;
const beginTurn__41_vor=beginTurn;
function beginTurn__41(u){PH.self=null;const r=beginTurn__41_vor.apply(this,arguments);if(u&&!u.dead&&u.side==='p'&&B&&!B.over)setTimeout(()=>phoneReveal(u),80);return r}
beginTurn=beginTurn__41;
(function(){const h=document.querySelector('#view-battle .bhead > span');if(!h)return;
  const z=document.createElement('button');z.className='small';z.id='b-zoom';z.type='button';
  const lab=()=>z.textContent=PH.zoom==='fit'?'⊕ Nah':'⊖ Alles';lab();
  z.onclick=()=>{PH.zoom=PH.zoom==='fit'?'nah':'fit';try{localStorage.setItem('soldundstahl-zoom',PH.zoom)}catch(e){}lab();if(B){cv.width=0;resize();const u=active();if(u)setTimeout(()=>phoneCenter(u),50)}};
  const f=document.createElement('button');f.className='small danger';f.id='b-flee';f.type='button';f.textContent='⚑ Rückzug';
  f.onclick=()=>{if(!B||B.over||B.busy||B.setup)return;if(!retreatArm){retreatArm=true;renderPanel();setTimeout(()=>{if(retreatArm){retreatArm=false;if(B&&!B.over)renderPanel()}},3500);return}retreatArm=false;finishBattle('retreat')};
  h.prepend(z);h.appendChild(f)})();
