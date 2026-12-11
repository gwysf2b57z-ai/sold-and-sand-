'use strict';
/* Sold und Stahl – Missionsziele auf der Karte (Teil 50, v67)
   Meiks Wunsch vom 11.12.2026: Wer eine Mission antippt, soll sofort sehen, wo er hin muss.
   - Tafel „Wohin?“ auf der Weltkarte: alle offenen Ziele, antippen zeigt das Ziel.
   - Auftrags-, Krisen-, Geschichts- und Persönliche-Geschichte-Karten sind selbst antippbar.
   - Die Karte gleitet zum Ziel, das Ziel leuchtet mit Namensschild, die Route wird gezogen.
   - Ziele außerhalb des Bildausschnitts zeigen sich als Pfeil am Kartenrand (antippbar).
   - Am Anschlagbrett lässt sich jedes Angebot vor dem Annehmen auf der Karte ansehen.
   Alle Stellschrauben stehen in ZIEL_CFG. */

/** Stellschrauben der Ziel-Anzeige (Daten statt verstreuter Zahlen). */
const ZIEL_CFG={
  gleiten:.14,      // Anteil pro Bild, mit dem die Karte zum Ziel gleitet
  dauer:7000,       // ms, so lange leuchtet das gezeigte Ziel kräftig
  maxPfeile:5,      // höchstens so viele Randpfeile
  rand:24,          // Abstand der Randpfeile vom Kartenrand (px)
  tippRadius:28,    // Trefferkreis eines Randpfeils (px)
  vorschauFarbe:'#db5f32',
};

/** Alle offenen Ziele: {k,art,name,c,r,col}. */
function zielListe(){const l=[];
  try{if(S.active&&S.active.target)l.push({k:'auftrag',art:'Auftrag',name:S.active.title,c:S.active.target.c,r:S.active.target.r,col:'#c13f28',mark:'rote Fahne'})}catch(e){}
  try{if(S.crisis&&S.crisis.lair)l.push({k:'krise',art:'Krise',name:S.crisis.name,c:S.crisis.lair.c,r:S.crisis.lair.r,col:'#b3301e',mark:'schwarzer Turm'})}catch(e){}
  try{if(S.story&&S.story.target){const A=storyCur();l.push({k:'story',art:'Das Graue Banner',name:A?(A.place||A.title):'Das Graue Banner',c:S.story.target.c,r:S.story.target.r,col:'#d23c28',mark:'graues Banner'})}}catch(e){}
  try{if(S.pq&&S.pq.target)l.push({k:'pq',art:'Persönliche Geschichte',name:S.pq.title,c:S.pq.target.c,r:S.pq.target.r,col:'#f3d06a',mark:'goldener Stern'})}catch(e){}
  try{for(const[v,q]of Object.entries(S.vq||{}))if(q&&q.stage===1&&q.target)l.push({k:'vq-'+v,art:'Bewährungsprobe · '+VOELKER[v].name,name:q.title,c:q.target.c,r:q.target.r,col:VOELKER[v].col,mark:'Fahne mit !'})}catch(e){}
  try{if(typeof nemVisible==='function')for(const n of nemVisible()){if(!n.alive||!n.quest)continue;let o=null;
    const b=n.band!=null&&S.bands.find(x=>x.id===n.band);if(b&&wtile(b.c,b.r)&&wtile(b.c,b.r).v)o=b;
    else if(n.hold!=null){const p=(S.pois||[]).find(x=>x.id===n.hold);if(p&&wtile(p.c,p.r)&&wtile(p.c,p.r).v)o=p}
    if(o)l.push({k:'nem-'+n.id,art:'Kopfgeld',name:nemFull(n),c:o.c,r:o.r,col:'#e0622f',mark:'Raute'})}}catch(e){}
  return l}

/** Reisezeit zum Ziel, zwischengespeichert je Standort (Wegsuche ist teuer). */
function zielWeg(z){const pk=S.party.c+','+S.party.r;if(!W.zielWeg||W.zielWeg.pk!==pk)W.zielWeg={pk,m:{}};
  const k=z.c+','+z.r;if(!(k in W.zielWeg.m)){let t='?';try{t=travelLabel(S.party,z)}catch(e){}W.zielWeg.m[k]=t}return W.zielWeg.m[k]}

/** Himmelsrichtung vom Trupp zum Ziel, z. B. „Nordost“. */
function zielRichtung(z){const[a,b]=wcenter(S.party.c,S.party.r),[x,y]=wcenter(z.c,z.r);const dx=x-a,dy=y-b;if(Math.abs(dx)+Math.abs(dy)<1)return 'hier';
  const i=Math.round(((Math.atan2(-dy,dx)*180/Math.PI)+360)%360/45)%8;return ['Ost','Nordost','Nord','Nordwest','West','Südwest','Süd','Südost'][i]}

/** Zeigt ein Ziel: Karte gleitet hin, Route wird gezogen, Ziel leuchtet. */
function zeigeZiel(z){if(!z||!S||!S.world)return;
  if($('view-world').hidden)showView('world');
  const k=key(z.c,z.r);W.fokus={...z,t0:performance.now(),gleiten:!W.moving};if(!W.moving)W.free=true;
  if(!W.moving){if(wtile(z.c,z.r)&&wtile(z.c,z.r).v){W.hover=null;W.tap=k;setWHover(k)}else{W.hover=null;W.path=null;renderWorld()}}
  try{const wr=$('wmap-wrap');if(wr){const b=wr.getBoundingClientRect();if(b.top<-40||b.bottom>innerHeight+40)wr.scrollIntoView({behavior:'smooth',block:'start'})}}catch(e){}
  try{if(typeof snd==='function')snd('klick')}catch(e){}}

/* ---------- Zeichnen ---------- */
const ZG={pfeile:[]};
function zielZeichnen(now){
  const ctx=wcv.getContext('2d'),HS=W.HS,Wd=wcv.clientWidth,Hd=wcv.clientHeight,cam=W.cam||camTarget();
  const f=W.fokus,alter=f?now-f.t0:1e9;if(f&&alter>ZIEL_CFG.dauer*3&&!f.vorschau)W.fokus=null;
  const ziele=zielListe();if(f&&f.vorschau&&!ziele.some(z=>z.c===f.c&&z.r===f.r))ziele.push(f);
  ctx.save();ctx.translate(-Math.round(cam.x),-Math.round(cam.y));
  // Gezeigtes Ziel: Glutschein, wandernde Ringe, Namensschild; ohne Route eine gestrichelte Richtungslinie
  if(W.fokus){const[x,y]=wcenter(f.c,f.r);const st=alter<ZIEL_CFG.dauer?1:.45;
    if(!W.path||!W.path.length){const[a,b]=wcenter(S.party.c,S.party.r);ctx.save();ctx.lineCap='round';ctx.strokeStyle='rgba(20,10,5,.55)';ctx.lineWidth=4;ctx.setLineDash([2,9]);ctx.beginPath();ctx.moveTo(a,b);ctx.lineTo(x,y);ctx.stroke();
      ctx.strokeStyle='rgba(240,150,70,.95)';ctx.lineWidth=2;ctx.lineDashOffset=-now/40;ctx.stroke();ctx.restore()}
    rr(ctx,x,y,HS*2.6,HS*2.6,`rgba(255,140,50,${.28*st})`,'rgba(255,140,50,0)',0,0);
    for(let i=0;i<3;i++){const p=((now/1400)+i/3)%1;ctx.strokeStyle=`rgba(235,110,45,${(1-p)*.85*st})`;ctx.lineWidth=2.5*(1-p)+.8;ctx.beginPath();ctx.ellipse(x,y+HS*.3,HS*(.7+p*1.9),HS*(.35+p*.95),0,0,7);ctx.stroke()}
    hexPath(ctx,x,y,HS-1);ctx.strokeStyle=`rgba(255,200,120,${.55+.35*Math.sin(now/220)})`;ctx.lineWidth=2.2;ctx.stroke();
    // Namensschild im Stil der Siedlungsschilder
    const fs=Math.max(11,Math.round(HS*.62)),fs2=Math.max(8,Math.round(HS*.42));ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.font=`700 ${fs}px 'Grenze Gotisch', Georgia, serif`;const nm=String(f.name||'').slice(0,34);const w1=ctx.measureText(nm).width;
    ctx.font=`600 ${fs2}px 'Alegreya Sans SC','Alegreya Sans', sans-serif`;const art=String(f.art||'Ziel').toUpperCase(),w2=ctx.measureText(art).width;
    const bw=Math.max(w1,w2)+18,bh=fs*1.25+fs2*1.2+6,by=y-HS*1.55-bh,bx=x-bw/2;
    ctx.fillStyle='rgba(22,18,17,.92)';ctx.fillRect(bx,by,bw,bh);ctx.strokeStyle=f.col||ZIEL_CFG.vorschauFarbe;ctx.lineWidth=1.6;ctx.strokeRect(bx+.5,by+.5,bw-1,bh-1);
    ctx.fillStyle=f.col||ZIEL_CFG.vorschauFarbe;ctx.beginPath();ctx.moveTo(x-6,by+bh);ctx.lineTo(x+6,by+bh);ctx.lineTo(x,by+bh+7);ctx.closePath();ctx.fill();
    ctx.fillStyle='#c9a98a';ctx.fillText(art,x,by+3+fs2*.6);ctx.font=`700 ${fs}px 'Grenze Gotisch', Georgia, serif`;ctx.fillStyle='#f1e6cf';ctx.fillText(nm,x,by+3+fs2*1.2+fs*.62)}
  ctx.restore();
  // Randpfeile für Ziele außerhalb des Ausschnitts
  ZG.pfeile=[];const mm=W.mmRect,R=ZIEL_CFG.rand,cx=Wd/2,cy=Hd/2;let n=0;
  for(const z of ziele){if(n>=ZIEL_CFG.maxPfeile)break;const[x,y]=wcenter(z.c,z.r);const sx=x-cam.x,sy=y-cam.y;
    if(sx>R&&sx<Wd-R&&sy>R&&sy<Hd-R)continue;
    const dx=sx-cx,dy=sy-cy;const s=Math.min(Math.abs(dx)>1e-3?(cx-R)/Math.abs(dx):1e9,Math.abs(dy)>1e-3?(cy-R)/Math.abs(dy):1e9);let px=cx+dx*s,py=cy+dy*s;
    if(mm&&px>mm[0]-R&&py>mm[1]-R){if(Math.abs(dy)*(cx-R)>Math.abs(dx)*(cy-R))px=Math.min(px,mm[0]-R-6);else py=Math.min(py,mm[1]-R-6)}
    for(const q of ZG.pfeile)if((q.x-px)**2+(q.y-py)**2<26*26){if(Math.abs(dx)>Math.abs(dy))py+=py<cy?26:-26;else px+=px<cx?26:-26}
    const a=Math.atan2(dy,dx),hl=W.fokus&&W.fokus.c===z.c&&W.fokus.r===z.r,pul=.5+.5*Math.sin(now/300+n);
    ctx.save();ctx.translate(px,py);
    ctx.fillStyle=`rgba(0,0,0,.35)`;ctx.beginPath();ctx.arc(1,2,15,0,7);ctx.fill();
    ctx.fillStyle='#161211';ctx.strokeStyle=z.col;ctx.lineWidth=hl?3:2;ctx.beginPath();ctx.arc(0,0,14,0,7);ctx.fill();ctx.stroke();
    ctx.rotate(a);ctx.fillStyle=z.col;ctx.globalAlpha=.75+.25*pul;ctx.beginPath();ctx.moveTo(22+pul*2,0);ctx.lineTo(13,-7);ctx.lineTo(13,7);ctx.closePath();ctx.fill();ctx.globalAlpha=1;ctx.rotate(-a);
    ctx.fillStyle=z.col;ctx.font=`700 13px 'Grenze Gotisch', Georgia, serif`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(zielSymbol(z),0,1);
    const t=zielWeg(z);if(t&&t!=='?'){ctx.font=`600 10px 'Alegreya Sans', sans-serif`;const tw=ctx.measureText(t).width+8;const ty=py>Hd-46?-24:24;
      ctx.fillStyle='rgba(22,18,17,.88)';ctx.fillRect(-tw/2,ty-7,tw,14);ctx.fillStyle='#e7e2d4';ctx.fillText(t,0,ty+.5)}
    ctx.restore();ZG.pfeile.push({x:px,y:py,z});n++}
  // Übersichtskarte: Ziele als farbige Punkte
  if(mm){const[mx,my,mw,mh]=mm;for(const z of ziele){const hl=W.fokus&&W.fokus.c===z.c&&W.fokus.r===z.r;const qx=mx+(z.c+.5)/WC*mw,qy=my+(z.r+.5)/WR*mh;
    ctx.fillStyle=z.col;ctx.strokeStyle='#160f0b';ctx.lineWidth=1;ctx.beginPath();ctx.arc(qx,qy,hl?3.6:2.8,0,7);ctx.fill();ctx.stroke();
    if(hl){ctx.strokeStyle=`rgba(235,110,45,${.5+.5*Math.sin(now/200)})`;ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(qx,qy,6+2*Math.sin(now/200),0,7);ctx.stroke()}}}
}
/** Kurzes Zeichen je Zielart für Pfeile und Liste. */
function zielSymbol(z){const k=z.k||'';return k==='auftrag'?'⚑':k==='krise'?'♜':k==='story'?'✠':k==='pq'?'★':k.startsWith('vq')?'!':k.startsWith('nem')?'◆':'⚑'}

const drawWorld__50_vor=drawWorld;
/** Schicht 50: Kamera gleitet zum gezeigten Ziel; danach Ziel-Leuchten, Randpfeile, Punkte in der Übersichtskarte. */
function drawWorld__50(now){
  try{const f=W.fokus;if(f&&f.vorschau&&W.moving)W.fokus=null;else if(f&&f.gleiten){if(W.moving||(W.drag&&W.drag.moved))f.gleiten=false;else{
    const Wd=wcv.clientWidth,Hd=wcv.clientHeight,[x,y]=wcenter(f.c,f.r);const t=clampCam({x:x-Wd/2,y:y-Hd*.56});const c=W.cam||camTarget();W.free=true;
    W.cam={x:c.x+(t.x-c.x)*ZIEL_CFG.gleiten,y:c.y+(t.y-c.y)*ZIEL_CFG.gleiten};if(Math.abs(t.x-W.cam.x)+Math.abs(t.y-W.cam.y)<.8){W.cam=t;f.gleiten=false}}}}catch(e){}
  const r=drawWorld__50_vor.apply(this,arguments);
  try{zielZeichnen(now)}catch(e){if(!ZG.err){ZG.err=1;errLog('ziele',e&&e.message,'drawWorld')}}
  return r}
drawWorld=drawWorld__50;

/* Randpfeile antippen: vor der Reise-Logik der Karte abfangen */
$('wmap-wrap').addEventListener('pointerup',e=>{if(!ZG.pfeile.length||(W.drag&&W.drag.moved))return;
  const rc=wcv.getBoundingClientRect(),x=e.clientX-rc.left,y=e.clientY-rc.top;const h=ZG.pfeile.find(p=>(p.x-x)**2+(p.y-y)**2<ZIEL_CFG.tippRadius**2);
  if(!h)return;e.stopPropagation();W.drag=null;zeigeZiel(h.z)},true);

/* ---------- Tafel „Wohin?“ und antippbare Karten ---------- */
function zielTafel(){const l=zielListe(),f=W.fokus;const T=townHere();
  const vor=f&&f.vorschau?`<div class="zt-vor"><p class="muted">Angebot vom Anschlagbrett: <b>${esc(f.name)}</b> · ${esc(zielWeg(f))} entfernt, Richtung ${zielRichtung(f)}.</p><div class="actions">${T&&!S.active?'<button class="primary" id="zt-annehmen">Annehmen</button>':''}${T?'<button id="zt-brett">Zurück zum Anschlagbrett</button>':''}</div></div>`:'';
  if(!l.length&&!vor)return '';
  return `<div class="card ziel-tafel"><div class="zt-kopf">Wohin?</div>${vor}
    ${l.map((z,i)=>`<button class="zt-zeile${f&&f.c===z.c&&f.r===z.r?' an':''}" data-zt="${i}" style="--zc:${z.col}"><span class="zt-sym">${zielSymbol(z)}</span><span class="zt-txt"><span class="zt-art">${esc(z.art)}</span><span class="zt-name">${esc(z.name)}</span></span><span class="zt-weg num">${esc(zielWeg(z))}<small>${zielRichtung(z)}</small></span><span class="zt-zeig" aria-hidden="true">⌖</span></button>`).join('')}
    ${l.length?'<p class="hint">Antippen zeigt das Ziel auf der Karte. Nochmal auf das Zielfeld tippen, um loszureisen.</p>':''}</div>`}

const renderWorld__50_vor=renderWorld;
/** Schicht 50: Tafel „Wohin?“ einsetzen, Missionskarten antippbar machen, neue Ziele einmal zeigen. */
function renderWorld__50(){const r=renderWorld__50_vor.apply(this,arguments);
  try{const p=$('wpanel');if(p&&!$('view-world').hidden){const l=zielListe();
    const old=p.querySelector('.ziel-tafel');if(old)old.remove();
    const h=zielTafel();if(h){const box=document.createElement('div');box.innerHTML=h;const t=box.firstElementChild;const u=p.querySelector(':scope>.unitcard');if(u)u.after(t);else p.prepend(t);
      t.querySelectorAll('[data-zt]').forEach(b=>b.onclick=()=>zeigeZiel(l[+b.dataset.zt]));
      const br=t.querySelector('#zt-brett');if(br)br.onclick=()=>{W.fokus=null;campTab='auftraege';showView('camp')};
      const an=t.querySelector('#zt-annehmen');if(an)an.onclick=()=>{const f=W.fokus,T=townHere();if(!f||!T)return;const i=T.contracts.indexOf(f.ref);if(i<0)return;W.fokus=null;campTab='auftraege';showView('camp');
        const b=document.querySelector(`#view-camp button[data-act="contract"][data-i="${i}"]`);if(b&&!b.disabled)b.click()}}
    // Schnellknopf direkt auf der Karte für die laufende Mission (Handy: ohne Scrollen erreichbar)
    {const wr=$('wmap-wrap');let qb=$('zt-karte-knopf');const z=l.find(x=>x.k==='auftrag')||l[0];
      if(!z){if(qb)qb.remove()}else{if(!qb){qb=document.createElement('button');qb.id='zt-karte-knopf';qb.type='button';wr.appendChild(qb);qb.addEventListener('pointerdown',e=>e.stopPropagation());qb.addEventListener('pointerup',e=>e.stopPropagation())}
        qb.innerHTML=`<span style="color:${z.col}">${zielSymbol(z)}</span> ${esc(z.art.split(' · ')[0])}: ${esc(z.name)}`;qb.onclick=e=>{e.stopPropagation();zeigeZiel(z)}}}
    // „Zur Kompanie“ beendet auch die Zielanzeige
    const wc=$('w-center');if(wc&&!wc.dataset.z50){wc.dataset.z50=1;const o=wc.onclick;wc.onclick=ev=>{W.fokus=null;W.hover=null;W.tap=null;W.path=null;if(o)o.call(wc,ev)}}
    // Vorhandene Missionskarten bekommen einen Knopf (die Lage-Ansicht verschiebt den Inhalt danach in Klappzeilen)
    const art={'Auftrag':'auftrag','Persönliche Geschichte':'pq'};
    p.querySelectorAll(':scope>.card').forEach(c=>{if(c.classList.contains('ziel-tafel'))return;const lb=c.querySelector(':scope>.label');if(!lb)return;const tx=lb.textContent.trim();
      const k=art[tx]||(tx.startsWith('Krise')?'krise':tx.startsWith('Das Graue Banner')?'story':null);if(!k||!l.some(x=>x.k===k)||c.querySelector('.zk-hin'))return;
      const b=document.createElement('button');b.type='button';b.className='zk-hin';b.dataset.ziel=k;b.textContent='⌖ Auf der Karte zeigen';c.appendChild(b)});
    // Neu angenommene Ziele einmal zeigen (nicht beim ersten Aufbau und nicht während der Reise)
    const keys=l.map(z=>z.k+'@'+z.c+','+z.r);
    if(!W.zielBekannt||W.zielS!==S){W.zielBekannt=new Set(keys);W.zielS=S}
    else{const neu=l.find((z,i)=>!W.zielBekannt.has(keys[i]));keys.forEach(k=>W.zielBekannt.add(k));
      if(neu&&!W.moving&&!$('overlay-root').innerHTML&&!(W.fokus&&W.fokus.c===neu.c&&W.fokus.r===neu.r))setTimeout(()=>zeigeZiel(neu),80)}}}
  catch(e){errLog('ziele',e&&e.message,'renderWorld')}
  return r}
renderWorld=renderWorld__50;
/* Knöpfe in den (auch eingeklappten) Missionskarten: per Weiterleitung, weil die Lage-Ansicht die Karten umbaut */
$('wpanel').addEventListener('click',e=>{const b=e.target.closest('[data-ziel]');if(!b)return;e.preventDefault();const z=zielListe().find(x=>x.k===b.dataset.ziel);if(z)zeigeZiel(z)});

/* ---------- Anschlagbrett: Angebot vor dem Annehmen auf der Karte ansehen ---------- */
const renderCamp__50_vor=renderCamp;
/** Schicht 50: Knopf „Auf der Karte“ an jedem Auftrag am Anschlagbrett und am laufenden Auftrag. */
function renderCamp__50(){const r=renderCamp__50_vor.apply(this,arguments);
  try{const T=townHere();if(T)document.querySelectorAll('#view-camp button[data-act="contract"]').forEach(b=>{const c=T.contracts[+b.dataset.i];if(!c||!c.target||b.previousElementSibling&&b.previousElementSibling.classList.contains('zk-karte'))return;
      const k=document.createElement('button');k.className='zk-karte';k.type='button';k.innerHTML='⌖ Auf der Karte';
      k.addEventListener('click',ev=>{ev.stopPropagation();zeigeZiel({k:'angebot',art:'Angebot',name:c.title,c:c.target.c,r:c.target.r,col:ZIEL_CFG.vorschauFarbe,vorschau:true,ref:c})});
      const w=document.createElement('span');w.className='zk-knoepfe';b.replaceWith(w);w.append(k,b)});
    const ac=document.querySelector('#view-camp .active-c');if(ac&&S.active&&S.active.target&&!ac.querySelector('.zk-karte')){const k=document.createElement('button');k.className='zk-karte';k.type='button';k.innerHTML='⌖ Ziel auf der Karte zeigen';
      k.addEventListener('click',ev=>{ev.stopPropagation();const z=zielListe().find(x=>x.k==='auftrag');if(z)zeigeZiel(z)});ac.appendChild(k)}}
  catch(e){errLog('ziele',e&&e.message,'renderCamp')}
  return r}
renderCamp=renderCamp__50;

/* ---------- Aussehen (Eisen und Glut) ---------- */
(function(){const st=document.createElement('style');st.textContent=`
.ziel-tafel{box-shadow:0 0 0 1px #070809,0 0 0 2px #8a3718;background:linear-gradient(180deg,#221814,#181311)}
.ziel-tafel .card-row{margin-bottom:.35rem}
.zt-kopf{font-family:var(--font-display);font-size:1.15rem;color:#e27e5a;margin-bottom:.15rem}
.zt-zeile{display:flex;align-items:center;gap:.55rem;width:100%;text-align:left;margin:.3rem 0;padding:.45rem .55rem;background:#1d1714;border:1px solid #3a2c25;border-left:3px solid var(--zc);border-radius:4px;min-height:44px}
.zt-zeile:hover:not(:disabled),.zt-zeile.an{border-color:var(--zc);background:#2a1d17}
.zt-zeile.an{box-shadow:0 0 12px rgba(226,110,50,.28)}
.zt-sym{flex:0 0 1.6rem;height:1.6rem;display:grid;place-items:center;border-radius:50%;background:#120e0c;box-shadow:inset 0 0 0 1.5px var(--zc);color:var(--zc);font-family:var(--font-display);font-size:.95rem}
.zt-txt{flex:1;min-width:0;display:flex;flex-direction:column;line-height:1.2}
.zt-art{font-size:.68rem;text-transform:uppercase;letter-spacing:.08em;color:var(--muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.zt-name{font-family:var(--font-display);font-size:1.02rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.zt-weg{flex:0 0 auto;display:flex;flex-direction:column;align-items:flex-end;font-size:.8rem;line-height:1.15}
.zt-weg small{font-family:var(--font-body);color:var(--muted);font-size:.7rem}
.zt-zeig{color:#e27e5a;font-size:1.15rem}
.zt-vor{margin:.2rem 0 .5rem;padding:.45rem .55rem;border:1px dashed #8a3718;border-radius:4px;background:#1a1311}
.zt-vor p{margin:0 0 .4rem}
.zk-hin{display:inline-flex;align-items:center;gap:.3rem;margin-top:.35rem;padding:.3rem .7rem;font-size:.85rem;color:#f0b08f;border-color:#8a3718;min-height:36px}
#zt-karte-knopf{position:absolute;top:12px;right:12px;z-index:3;max-width:min(62%,320px);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;padding:.35rem .7rem;font-size:.85rem;background:rgba(22,18,17,.92);color:#f1e6cf;border:1px solid #8a3718;border-radius:4px;box-shadow:0 2px 8px rgba(0,0,0,.5);min-height:36px}
#zt-karte-knopf span{font-family:var(--font-display);margin-right:.2rem}
.zk-knoepfe{display:inline-flex;gap:.4rem;flex-wrap:wrap;justify-content:flex-end}
.zk-karte{white-space:nowrap}
.active-c .zk-karte{margin-top:.4rem}
`;document.head.appendChild(st)})();
