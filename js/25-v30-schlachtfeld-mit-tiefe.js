'use strict';
/* Sold und Stahl – v30: Schlachtfeld mit Tiefe (Teil 25, Reihenfolge zählt) */
/* ================= v30: Schlachtfeld mit Tiefe ================= */
function groundDetail(g,w,h,rnd,bio){
  const G=bio.ground,dirt=B.biome==='sumpf'?'#3e3a2a':B.biome==='huegel'?'#8a7650':'#6e5a3a';
  // Trampelpfad quer über das Feld
  if(B.biome!=='sumpf'){g.save();g.lineCap='round';g.lineJoin='round';const y0=h*(.3+rnd()*.4),y1=h*(.3+rnd()*.4),ym=h*(.2+rnd()*.6);
    for(const[lw,a]of[[HS*.9,.18],[HS*.55,.22],[HS*.2,.18]]){g.strokeStyle=dirt;g.globalAlpha=a;g.lineWidth=lw;g.beginPath();g.moveTo(-10,y0);g.bezierCurveTo(w*.35,ym,w*.65,ym,w+10,y1);g.stroke()}
    g.globalAlpha=.25;g.strokeStyle=shade(dirt,-.3);g.lineWidth=1;for(const off of[-HS*.12,HS*.12]){g.beginPath();g.moveTo(-10,y0+off);g.bezierCurveTo(w*.35,ym+off,w*.65,ym+off,w+10,y1+off);g.setLineDash([3,5]);g.stroke()}g.setLineDash([]);g.restore()}
  // Erdflecken und Kiesel
  for(let i=0;i<Math.round(w*h/9000);i++){const x=rnd()*w,y=rnd()*h,r=HS*(.25+rnd()*.5);rr(g,x,y,r,r*.55,dirt+'88',dirt+'00',0,0);
    for(let k=0;k<4;k++)rr(g,x+(rnd()-.5)*r*1.4,y+(rnd()-.5)*r*.7,1.2+rnd()*1.6,1+rnd()*1.1,'#a9a595','#4a473e')}
  // Klee- und Moosbüschel
  for(let i=0;i<Math.round(w*h/1800);i++){const x=rnd()*w,y=rnd()*h;g.fillStyle=rnd()<.5?shade(G[3],.12)+'aa':shade(G[2],-.15)+'aa';for(let k=0;k<3;k++){g.beginPath();g.arc(x+(rnd()-.5)*4,y+(rnd()-.5)*2.4,1.3,0,7);g.fill()}}
  // Pfützen im Sumpf, Risse im Hügelland
  if(B.biome==='sumpf')for(let i=0;i<Math.round(w*h/14000);i++){const x=rnd()*w,y=rnd()*h,r=HS*(.3+rnd()*.4);rr(g,x,y,r,r*.4,'rgba(25,40,38,.85)','rgba(25,40,38,0)',0,0);g.strokeStyle='rgba(180,210,200,.18)';g.lineWidth=1;g.beginPath();g.ellipse(x-r*.2,y-r*.08,r*.4,r*.12,0,Math.PI*1.1,Math.PI*1.8);g.stroke()}
  if(B.biome==='huegel')for(let i=0;i<Math.round(w*h/16000);i++){let x=rnd()*w,y=rnd()*h;g.strokeStyle='rgba(60,45,25,.35)';g.lineWidth=1;g.beginPath();g.moveTo(x,y);for(let k=0;k<4;k++){x+=(rnd()-.3)*HS*.4;y+=(rnd()-.5)*HS*.25;g.lineTo(x,y)}g.stroke()}
}
function cliffFace(g,x,y,yb,L,rnd){if(L<1)return;const R=HS+.3,V=(i,yy)=>{const a=Math.PI/180*(60*i-30);return[x+R*Math.cos(a),yy+R*Math.sin(a)]};
  g.save();g.beginPath();g.moveTo(...V(0,y));for(const i of[0,1,2,3,4])g.lineTo(...V(i,yb));g.lineTo(...V(4,y));g.closePath();g.clip();
  const lg=g.createLinearGradient(x-HS,0,x+HS,0);lg.addColorStop(0,'rgba(255,240,210,.16)');lg.addColorStop(.5,'rgba(0,0,0,0)');lg.addColorStop(1,'rgba(0,0,0,.32)');g.fillStyle=lg;g.fillRect(x-HS*1.2,y-HS,HS*2.4,HS*2.4+L);
  g.strokeStyle='rgba(20,16,10,.38)';g.lineWidth=1;for(let k=2.5;k<L;k+=Math.max(2.5,L/3)){g.beginPath();[4,3,2,1,0].forEach((i,j)=>{const[px,py]=V(i,yb-k);g[j?'lineTo':'moveTo'](px,py+(rnd()-.5)*1.2)});g.stroke()}
  for(let i=0;i<5;i++){const[px,py]=V(1+Math.floor(rnd()*3),yb);g.fillStyle='rgba(0,0,0,.28)';g.fillRect(px+(rnd()-.5)*HS*.6,py-rnd()*L,1.6,2.2)}
  g.restore()}
function coverFront(ctx,v,x,gy,now){if(FXLOW||!B||!B.tiles)return;const t=B.tiles[v.r]&&B.tiles[v.r][v.c];if(!t)return;
  if(t.t==='wald'){const bio=biomeOf(),sw=Math.sin(now/900+v.c)*HS*.03;ctx.save();ctx.globalAlpha=.88;
    for(const[dx,dy,r]of[[-.42,.02,.3],[.4,.06,.28],[-.1,.16,.26],[.18,.12,.24]]){rr(ctx,x+dx*HS+sw,gy+dy*HS,r*HS,r*HS*.75,B.biome==='huegel'?'#8a9550':'#6f8f48','#1f2c18');if(B.wx==='schnee'){ctx.fillStyle='rgba(246,249,255,.92)';ctx.beginPath();ctx.ellipse(x+dx*HS+sw,gy+dy*HS-r*HS*.45,r*HS*.7,r*HS*.28,0,0,7);ctx.fill()}}ctx.restore()}
  else if(t.t==='sumpf'){const k=(now/1400+v.c*.3)%1;ctx.strokeStyle=`rgba(190,220,210,${.35*(1-k)})`;ctx.lineWidth=1.2;ctx.beginPath();ctx.ellipse(x,gy+HS*.05,HS*(.35+k*.35),HS*(.12+k*.12),0,0,7);ctx.stroke();
    ctx.fillStyle='rgba(30,46,42,.55)';ctx.beginPath();ctx.ellipse(x,gy+HS*.06,HS*.42,HS*.13,0,0,7);ctx.fill()}}
function buildBattleBG(){
  cv.classList.toggle('cssgrade',!CFILT);
  const w=parseFloat(cv.style.width),h=parseFloat(cv.style.height),dpr=(typeof battleDPR==='function'?battleDPR(w,h):(window.devicePixelRatio||1));
  const off=document.createElement('canvas');off.width=Math.round(w*dpr);off.height=Math.round(h*dpr);const g=off.getContext('2d');g.setTransform(dpr,0,0,dpr,0,0);
  const rnd=mulberry(B.seed),bio=biomeOf(),G=bio.ground;
  if(B.wx===undefined){try{B.wx=S.party?wxAt(S.party.c,S.party.r):'klar'}catch(e){B.wx='klar'}}const SNOW=B.wx==='schnee'&&typeof snowGround==='function';
  // 1. durchgehender Boden
  g.fillStyle=G[0];g.fillRect(0,0,w,h);
  for(let i=0;i<Math.round(w*h/900);i++){const x=rnd()*w,y=rnd()*h,r=HS*(.6+rnd()*2.2);rr(g,x,y,r,r*.6,G[1+Math.floor(rnd()*3)]+'66',G[1]+'00',0,0)}
  // Kachel-Untergrund weich einfärben
  for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++){const t=B.tiles[r][c],[x,y]=centerBase(c,r);
    if(t.t==='wald')rr(g,x,y,HS*1.15,HS*.95,bio.forest+'cc',bio.forest+'00',0,0);
    if(t.t==='fels'&&!t.k)rr(g,x,y,HS*1.05,HS*.85,'rgba(120,118,104,.7)','rgba(120,118,104,0)',0,0);
    if(t.t==='sumpf'){rr(g,x,y+HS*.05,HS*1.0,HS*.72,'rgba(30,48,44,.95)','rgba(40,60,52,0)',0,0);rr(g,x-HS*.15,y-HS*.05,HS*.6,HS*.32,'rgba(130,170,160,.28)','rgba(130,170,160,0)',-.2,-.4)}}
  // Halme über die ganze Fläche
  g.lineWidth=1;for(let i=0;i<Math.round(w*h/55);i++){const x=rnd()*w,y=rnd()*h;g.strokeStyle=rnd()<.5?G[3]+'aa':G[2]+'aa';g.beginPath();g.moveTo(x,y);g.lineTo(x+(rnd()-.5)*2.4,y-2-rnd()*3.2);g.stroke()}
  if(B.biome==='ebene'||B.biome==='huegel')for(let i=0;i<Math.round(w*h/2600);i++){g.fillStyle=pick(['#e8d87a','#d9e2ee','#d99a8a','#f0f0e0']);g.beginPath();g.arc(rnd()*w,rnd()*h,1.1,0,7);g.fill()}
  if(B.biome==='wald')for(let i=0;i<Math.round(w*h/700);i++){g.fillStyle=pick(['#6b5a2a','#7a4a22','#5a6a2a','#8a6a30']);g.globalAlpha=.55;g.beginPath();g.ellipse(rnd()*w,rnd()*h,2,1.1,rnd()*3,0,7);g.fill();g.globalAlpha=1}
  groundDetail(g,w,h,rnd,bio);
  if(SNOW)snowGround(g,w,h,rnd);
  if(typeof boden301==='function')boden301(g,w,h,rnd,SNOW);
  // 2. erhöhte Felder (von hinten nach vorn)
  for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++){const t=B.tiles[r][c];if(!t.h)continue;const[x,y]=center(c,r),yb=centerBase(c,r)[1],L=t.h*LIFT();
    for(let k=0;k<=L;k+=.7){hexPath(g,x,yb-k,HS+.3);g.fillStyle=shade(G[2],-.38-.18*(1-k/L));g.fill()}
    cliffFace(g,x,y,yb,L,rnd);
    hexPath(g,x,y,HS+.3);const top=g.createLinearGradient(x-HS,y-HS,x+HS,y+HS);top.addColorStop(0,shade(bio.high[1],.08));top.addColorStop(1,bio.high[0]);g.fillStyle=top;g.fill();
    g.save();hexPath(g,x,y,HS);g.clip();for(let i=0;i<22;i++){const px=x+(rnd()-.5)*HS*1.8,py=y+(rnd()-.5)*HS*1.7;g.strokeStyle=rnd()<.5?shade(bio.high[1],.15):shade(bio.high[0],-.2);g.beginPath();g.moveTo(px,py);g.lineTo(px+(rnd()-.5)*2,py-2-rnd()*3);g.stroke()}g.restore();
    if(SNOW){hexPath(g,x,y,HS+.3);g.fillStyle='rgba(238,243,250,.86)';g.fill();for(let i=0;i<4;i++){const px=x+(rnd()-.5)*HS*1.2,py=y+(rnd()-.5)*HS*1.1;rr(g,px,py,HS*.32,HS*.12,'rgba(255,255,255,.5)','rgba(255,255,255,0)',0,0)}}
    hexPath(g,x,y,HS+.3);g.strokeStyle='rgba(255,240,200,.18)';g.lineWidth=1;g.stroke();
    for(let i=0;i<3;i++){const a=Math.PI*(.15+rnd()*.7),px=x+Math.cos(a)*HS*.8,py=y+Math.sin(a)*HS*.7;rr(g,px,py,HS*.07,HS*.05,'#b9b6a4','#4a4a40')}}
  // 3. feines Raster
  for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++){const[x,y]=center(c,r);hexPath(g,x,y,HS-.5);g.strokeStyle=SNOW?'rgba(36,46,66,.22)':'rgba(10,12,6,.2)';g.lineWidth=1;g.stroke();hexPath(g,x,y,HS-1.8);g.strokeStyle='rgba(255,250,220,.045)';g.stroke()}
  // 4. Requisiten nach Tiefe
  const objs=[];const dens=B.biome==='wald'?1.6:B.biome==='sumpf'?.9:1;
  for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++){const t=B.tiles[r][c],[x,y]=center(c,r);
    if(t.t==='wald'){const n=Math.round((2+rnd()*1.5)*dens);const spots=[[-.55,-.2],[.55,-.1],[-.1,-.6],[.35,.5],[-.5,.45],[.1,.1]].sort(()=>rnd()-.5).slice(0,Math.min(5,n));for(const[dx,dy]of spots)objs.push(['t',x+dx*HS,y+dy*HS+HS*.3,HS*(.36+rnd()*.12)*(B.biome==='wald'?1.22:1)])}
    else if(t.k&&typeof objekt301==='function'){objs.push(['x',x,y+HS*.3,HS*.5,t,c,r])}
    else if(t.t==='fels'){objs.push(['r',x-HS*.1,y+HS*.15,HS*.52]);if(rnd()<.7)objs.push(['r',x+HS*.45,y+HS*.4,HS*.26])}
    else if(t.t==='sumpf'){objs.push(['reed',x+HS*.45,y+HS*.35,HS*.5]);if(rnd()<.6)objs.push(['reed',x-HS*.5,y+HS*.1,HS*.45])}
    else if(!unitStartSpot(c)&&rnd()<(B.biome==='wald'?.22:.1))objs.push([rnd()<.5?'b':'r2',x+(rnd()-.5)*HS*1.1,y+HS*.55,HS*.26])}
  objs.sort((a,z)=>a[2]-z[2]);
  for(const o of objs){if(o[0]==='x')objekt301(g,o,rnd,SNOW);else if(o[0]==='t')drawTree(g,o[1],o[2],o[3],rnd,B.biome);else if(o[0]==='r')drawRock(g,o[1],o[2],o[3],rnd);else if(o[0]==='r2')drawRock(g,o[1],o[2],o[3]*.6,rnd);else if(o[0]==='b')drawBush(g,o[1],o[2],o[3],B.biome);else drawReeds(g,o[1],o[2],o[3],rnd)}
  if(SNOW)snowCaps(g,objs);
  // 5. Licht und Stimmung
  const lg=g.createLinearGradient(0,0,w,h);lg.addColorStop(0,bio.light);lg.addColorStop(.6,'rgba(0,0,0,0)');lg.addColorStop(1,'rgba(0,0,0,.18)');g.fillStyle=lg;g.fillRect(0,0,w,h);
  g.fillStyle=bio.grade;g.fillRect(0,0,w,h);
  if(B.biome==='wald'){g.save();g.globalCompositeOperation='lighter';for(let i=0;i<4;i++){const x=w*(.15+i*.25+rnd()*.1);const gr=g.createLinearGradient(x,0,x+w*.12,h);gr.addColorStop(0,'rgba(255,240,180,.07)');gr.addColorStop(1,'rgba(255,240,180,0)');g.fillStyle=gr;g.beginPath();g.moveTo(x,0);g.lineTo(x+w*.05,0);g.lineTo(x+w*.2,h);g.lineTo(x+w*.12,h);g.fill()}g.restore()}
  if(B.region&&VOELKER[B.region]){g.fillStyle=VOELKER[B.region].tint;g.fillRect(0,0,w,h)}
  const vg=g.createRadialGradient(w*.5,h*.45,Math.min(w,h)*.35,w/2,h/2,Math.max(w,h)*.75);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(0,0,0,.45)');g.fillStyle=vg;g.fillRect(0,0,w,h);
  if(CFILT){const o2=document.createElement('canvas');o2.width=off.width;o2.height=off.height;const g2=o2.getContext('2d');g2.filter=GRADE;g2.drawImage(off,0,0);B.bg=o2}else B.bg=off;
  B.amb=Array.from({length:B.biome==='fog'?0:28},()=>({x:Math.random()*w,y:Math.random()*h,s:Math.random(),p:Math.random()*6.28}));
}
const unitStartSpot=c=>c<=1||c>=COLS-2;
function drawAmbient(ctx,now,W,H){
  const a=biomeOf().amb;if(!B.amb)return;
  if(a==='fog'){for(let i=0;i<5;i++){const x=((i*W/4+now*.012*(i%2?1:-1))%(W+400)+W+400)%(W+400)-200,y=H*(.15+i*.18);rr(ctx,x,y,HS*6,HS*1.6,'rgba(200,220,210,.10)','rgba(200,220,210,0)',0,0)}return}
  for(const p of B.amb){let x,y,col,size;
    if(a==='leaves'){x=(p.x+now*.015*(.5+p.s))%W;y=(p.y+now*.025*(.5+p.s))%H;col='rgba(170,130,50,.55)';size=2.2}
    else if(a==='dust'){x=(p.x+now*.03*(.5+p.s))%W;y=p.y+Math.sin(now/900+p.p)*6;col='rgba(240,220,170,.25)';size=1.4}
    else{x=p.x+Math.sin(now/1500+p.p)*12;y=(p.y-now*.008*(.5+p.s)+H*10)%H;col='rgba(255,250,210,.45)';size=1.1}
    ctx.fillStyle=col;ctx.beginPath();if(a==='leaves')ctx.ellipse(x,y,size,size*.5,now/400+p.p,0,7);else ctx.arc(x,y,size,0,7);ctx.fill()}
}
function resize(){
  const wrap=$('map-wrap');const avail=wrap.clientWidth-8;if(avail<120)return;
  const vb=$('view-battle'),off=wrap.getBoundingClientRect().top-vb.getBoundingClientRect().top,availH=Math.max(document.body.classList.contains('in-battle')&&window.innerWidth<=950?200:260,window.innerHeight-off-(window.innerWidth<=950?14:46));
  HS=phoneB()?phoneHS(wrap,avail):Math.max(14,Math.min(66,(avail-2*PAD)/(SQ3*(COLS+.5)),(availH-2*PAD)/(3.1+1.5*(ROWS-1))));
  const w=PAD*2+SQ3*HS*(COLS+.5),h=PAD*2+HS*(3.1+1.5*(ROWS-1));const dpr=(typeof battleDPR==='function'?battleDPR(w,h):(window.devicePixelRatio||1));
  if(B&&B.bg&&cv.width===Math.round(w*dpr)&&cv.height===Math.round(h*dpr))return;
  cv.style.width=w+'px';cv.style.height=h+'px';cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr);
  cv.getContext('2d').setTransform(dpr,0,0,dpr,0,0);
  if(B){if(!B.seed)B.seed=R(1,1e9);buildBattleBG()}
}
new ResizeObserver(()=>{if(B)resize()}).observe($('map-wrap'));
window.addEventListener('resize',()=>{if(B&&!$('view-battle').hidden)resize();if(!$('view-world').hidden&&typeof resizeWorld==='function')resizeWorld()});
function unitPos(u,now){
  let x,y;if(u.anim){const k=clamp((now-u.anim.t0)/u.anim.dur,0,1);x=u.anim.from[0]+(u.anim.to[0]-u.anim.from[0])*k;y=u.anim.from[1]+(u.anim.to[1]-u.anim.from[1])*k-(u.gl?0:Math.sin(k*Math.PI)*HS*.15)}else[x,y]=center(u.c,u.r);
  if((u.walk||u.gl)&&typeof rigGleit==='function')[x,y]=rigGleit(u,now,x,y);
  if(u.lunge){const k=(now-u.lunge.t0)/u.lunge.dur;if(k>=1)u.lunge=null;else{const s=FXLOW?Math.sin(k*Math.PI):k<.32?-.28*Math.sin(k/.32*Math.PI):Math.sin((k-.32)/.68*Math.PI);x+=u.lunge.dx*s;y+=u.lunge.dy*s}}
  if(u.act&&typeof rigShift==='function'){const q=rigShift(u,now);x+=q[0];y+=q[1]}
  for(const kk of['knock','dodge']){const q=u[kk];if(!q)continue;const k=(now-q.t0)/q.dur;if(k>=1){u[kk]=null;continue}const s=kk==='knock'?(k<.25?k/.25:1-(k-.25)/.75):Math.sin(k*Math.PI);x+=q.dx*s;y+=q.dy*s}
  return[x,y];
}
/** Zeichenbreite einer Figur im Kampf (lebend und gefallen gleich). */
const figBreite=v=>HS*(v.foe==='wolf'?1.72:v.foe==='rudelfuehrer'?2.15:1.98)*(v.foe&&FOES[v.foe].boss?1.15:v.nem!=null?1.1:1)*(lookW(v.weapon)==='biss'||v.foe==='sumpfschleicher'?1.08:1.44);
/* Effekte */
function fxHit(t,hp,arm,sev){
  if(sev==null)sev=hitSev(t,hp,arm);const tier=sevTier(sev);
  const[x,y]=center(t.c,t.r),cy=y-HS*.45,now=performance.now();B.parts=B.parts||[];
  // Blut: Menge, Tempo und Tropfengröße wachsen mit der Wucht
  const n=Math.round(3+sev*42),spd=.6+sev*.9;
  for(let i=0;i<n;i++){const a=Math.random()*Math.PI*2,sp=(.04+Math.random()*.12)*spd;B.parts.push({x,y:cy,vx:Math.cos(a)*sp*HS*.5,vy:Math.sin(a)*sp*HS*.5-.06*HS*.3*spd,g:.0009*HS,t0:now,life:400+Math.random()*300+sev*350,c:Math.random()<.5?'#8e1c12':'#c2321f',s:.8+Math.random()*(1.2+sev*2.2)})}
  if(tier>=2){for(let i=0;i<6+tier*4;i++){const a=-Math.PI/2+(Math.random()-.5)*1.6,sp=.25+Math.random()*.25;B.parts.push({x,y:cy,vx:Math.cos(a)*sp*HS*.5,vy:Math.sin(a)*sp*HS*.5,g:.0011*HS,t0:now,life:700+Math.random()*300,c:'#6e120b',s:2.5+Math.random()*2.5})}}
  // Funken von der Rüstung
  if(arm){const m=Math.min(24,4+Math.round(arm/2));for(let i=0;i<m;i++){const a=Math.random()*Math.PI*2,sp=.15+Math.random()*(.2+arm/150);B.parts.push({x,y:cy,vx:Math.cos(a)*sp*HS*.2,vy:Math.sin(a)*sp*HS*.2,g:.0004*HS,t0:now,life:250+arm*3,c:Math.random()<.7?'#ffe08a':'#fff6d8',s:1+Math.min(1.5,arm/30)})}}
  B.pools=B.pools||[];if(tier>=1&&hp>6)B.pools.push({x:x+(Math.random()-.5)*HS*.5,y:y+HS*.35,r:HS*(.08+sev*.22),t0:now});
  // Bildwackeln, Zoom-Ruck, roter Blitz und Druckwelle bei harten Treffern
  B.shake={t0:now,mag:.6+sev*8,dur:180+sev*260};
  if(tier>=2){B.punch={x,y:cy,t0:now,dur:tier===3?260:180,mag:tier===3?.05:.028};B.ring={x,y:y+HS*.2,t0:now,dur:420,r:HS*(tier===3?1.3:.9)}}
  if(tier===3)B.redflash={t0:now,dur:320,a:.28};
}

/* v29: Kampfanimationen */
let FXLOW=false;try{FXLOW=localStorage.getItem('soldundstahl-fx')==='low'}catch(e){}
function projKind(w,a){const L=w.look||lookW(a&&a.weapon);return L==='armbrust'?'bolt':L==='schleuder'?'stone':L==='wurfspeer'?'jav':'arrow'}
function drawProj(ctx,now){const P=B.proj,k=(now-P.t0)/P.dur;if(k>=1){B.proj=null;return}
  const[fx,fy]=P.from,[tx,ty]=P.to,arc=P.kind==='bolt'?HS*.25:P.kind==='stone'?HS*.5:HS*.8;
  const pos=q=>[fx+(tx-fx)*q,fy+(ty-fy)*q-Math.sin(q*Math.PI)*arc];const[x,y]=pos(k),[x2,y2]=pos(Math.max(0,k-.04));const ang=Math.atan2(y-y2,x-x2);
  if(!FXLOW){ctx.strokeStyle='rgba(235,225,200,.25)';ctx.lineWidth=1.2;ctx.beginPath();for(let i=0;i<=8;i++){const[q1,q2]=pos(Math.max(0,k-.22+i*.0275));ctx[i?'lineTo':'moveTo'](q1,q2)}ctx.stroke()}
  ctx.save();ctx.translate(x,y);ctx.rotate(ang);
  if(P.kind==='stone'){ctx.fillStyle='#8a8f92';ctx.strokeStyle=INK;ctx.lineWidth=1;ctx.beginPath();ctx.arc(0,0,HS*.08,0,7);ctx.fill();ctx.stroke()}
  else{const L=P.kind==='bolt'?HS*.42:P.kind==='jav'?HS*.95:HS*.62;ctx.lineCap='round';ctx.strokeStyle=INK;ctx.lineWidth=P.kind==='jav'?3.4:2.6;ctx.beginPath();ctx.moveTo(-L,0);ctx.lineTo(0,0);ctx.stroke();ctx.strokeStyle=P.kind==='jav'?'#7a5530':'#b08a5a';ctx.lineWidth=P.kind==='jav'?2:1.4;ctx.stroke();
    ctx.fillStyle='#d8dee2';ctx.strokeStyle=INK;ctx.lineWidth=.8;ctx.beginPath();ctx.moveTo(HS*.1,0);ctx.lineTo(-HS*.04,-HS*.05);ctx.lineTo(-HS*.04,HS*.05);ctx.closePath();ctx.fill();ctx.stroke();
    if(P.kind!=='jav'){ctx.fillStyle=P.kind==='bolt'?'#6a4a30':'#e8e0cc';ctx.beginPath();ctx.moveTo(-L,0);ctx.lineTo(-L+HS*.12,-HS*.06);ctx.lineTo(-L+HS*.16,0);ctx.lineTo(-L+HS*.12,HS*.06);ctx.closePath();ctx.fill()}}
  ctx.restore()}
function fxImpact(a,t,w,tier){if(!B)return;const[ax,ay]=center(a.c,a.r),[tx,ty]=center(t.c,t.r),dl=Math.hypot(tx-ax,ty-ay)||1,now=performance.now();
  if(!FXLOW)t.knock={dx:(tx-ax)/dl*HS*(.1+tier*.05),dy:(ty-ay)/dl*HS*(.06+tier*.03),t0:now,dur:D(260)};
  if(w.ranged&&!FXLOW&&t.hp>0){const kind=projKind(w,a);if(kind!=='stone'){t.stuck=t.stuck||[];if(t.stuck.length>=3)t.stuck.shift();t.stuck.push({x:(Math.random()-.5)*.26,y:-.28-Math.random()*.2,a:(a.c<=t.c?-1:1)*(.25+Math.random()*.5),kind})}}}
function fxMiss(a,t,w){if(!B||FXLOW)return;const[ax,ay]=center(a.c,a.r),[tx,ty]=center(t.c,t.r),dl=Math.hypot(tx-ax,ty-ay)||1,now=performance.now();
  const sh=!w.ranged&&/schild/.test(lookW(t.weapon)||'');
  if(sh){const cy=ty-HS*.5;B.parts=B.parts||[];for(let i=0;i<14;i++){const g=Math.random()*Math.PI*2,sp=.2+Math.random()*.35;B.parts.push({x:tx-(tx-ax)/dl*HS*.25,y:cy,vx:Math.cos(g)*sp*HS*.25,vy:Math.sin(g)*sp*HS*.25,g:.0005*HS,t0:now,life:300+Math.random()*200,c:Math.random()<.6?'#ffe08a':'#fff6d8',s:1.4})}t.knock={dx:(tx-ax)/dl*HS*.07,dy:(ty-ay)/dl*HS*.04,t0:now,dur:D(200)}}
  else{const sd=Math.random()<.5?1:-1;t.dodge={dx:-(ty-ay)/dl*HS*.22*sd,dy:(tx-ax)/dl*HS*.12*sd,t0:now,dur:D(300)}}}
function drawStuck(ctx,v,fw){for(const s of v.stuck){ctx.save();ctx.translate(s.x*fw,s.y*fw);ctx.rotate(s.a+Math.PI);const L=fw*(s.kind==='jav'?.3:s.kind==='bolt'?.13:.18);
  ctx.strokeStyle=INK;ctx.lineWidth=2.2;ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(L,0);ctx.stroke();ctx.strokeStyle=s.kind==='jav'?'#7a5530':'#b08a5a';ctx.lineWidth=1.2;ctx.stroke();
  if(s.kind!=='jav'){ctx.fillStyle=s.kind==='bolt'?'#6a4a30':'#e8e0cc';ctx.beginPath();ctx.moveTo(L,0);ctx.lineTo(L-fw*.04,-fw*.025);ctx.lineTo(L-fw*.055,0);ctx.lineTo(L-fw*.04,fw*.025);ctx.closePath();ctx.fill()}ctx.restore()}}
function fxDust(x,y){if(!B||FXLOW)return;const now=performance.now();B.parts=B.parts||[];for(let i=0;i<16;i++){const g=Math.PI+Math.random()*Math.PI,sp=.1+Math.random()*.2;B.parts.push({x:x+(Math.random()-.5)*HS*.6,y,vx:Math.cos(g)*sp*HS*.4,vy:Math.sin(g)*sp*HS*.18,g:-.00005*HS,t0:now,life:500+Math.random()*400,c:Math.random()<.5?'#7a6a52':'#9a8a70',s:2+Math.random()*2.5})}}
function fxSlash(t,from){const[x,y]=center(t.c,t.r);(B.slashes=B.slashes||[]).push({x,y:y-HS*.45,t0:performance.now(),dir:from.c<=t.c?1:-1})}
function draw(now){
  requestAnimationFrame(draw);
  if(S&&S.world&&!$('view-world').hidden){drawWorld(now);return}
  if(!B||$('view-battle').hidden)return;
  const ctx=cv.getContext('2d');const W=cv.clientWidth,H=cv.clientHeight;
  if(!B.bg)resize();
  ctx.save();
  if(B.shake){const k=(now-B.shake.t0)/(B.shake.dur||250);if(k>=1)B.shake=null;else{const m=B.shake.mag*(1-k)*(1-k);ctx.translate((Math.random()-.5)*m*2,(Math.random()-.5)*m*2)}}
  if(B.punch){const k=(now-B.punch.t0)/B.punch.dur;if(k>=1)B.punch=null;else{const z=1+B.punch.mag*Math.sin(Math.min(1,k*3)*Math.PI/2)*(1-k);ctx.translate(B.punch.x,B.punch.y);ctx.scale(z,z);ctx.translate(-B.punch.x,-B.punch.y)}}
  ctx.fillStyle='#0f1316';ctx.fillRect(-10,-10,W+20,H+20);ctx.drawImage(B.bg,0,0,W,H);
  for(const p of B.pools||[]){const k=clamp((now-p.t0)/600,0,1);ctx.fillStyle='rgba(90,12,8,.55)';ctx.beginPath();ctx.ellipse(p.x,p.y,p.r*k*1.4,p.r*k*.6,0,0,7);ctx.fill()}
  if(B.setup){for(let r=0;r<ROWS;r++)for(let c=0;c<(B.zone301?COLS:SETUP_COLS);c++){if(!inSetupZone(c,r))continue;const[x,y]=center(c,r);hexPath(ctx,x,y,HS-3);ctx.fillStyle='rgba(140,190,220,.13)';ctx.fill();ctx.strokeStyle='rgba(160,205,230,.35)';ctx.lineWidth=1;ctx.stroke()}
    const sl=B.setup.sel;if(sl){const[x,y]=center(sl.c,sl.r);hexPath(ctx,x,y,HS-2);ctx.strokeStyle=`rgba(232,184,90,${.6+.4*Math.sin(now/220)})`;ctx.lineWidth=3;ctx.stroke()}}
  const u=active(),mine=u&&u.side==='p'&&!B.busy&&!B.over;
  if(mine&&B.mode==='attack'){
    if(!(typeof drawReach70==='function'&&drawReach70(ctx,u,now)))for(const[k,v]of B.reach){if(!v.prev)continue;const[c,r]=unkey(k),[x,y]=center(c,r);const z=inZOC(u,c,r);hexPath(ctx,x,y,HS-3);const sn=B.wx==='schnee';ctx.fillStyle=z?(sn?'rgba(196,75,49,.3)':'rgba(196,75,49,.14)'):(sn?'rgba(232,120,40,.26)':'rgba(230,190,100,.13)');ctx.fill();if(sn){ctx.strokeStyle='rgba(40,24,12,.55)';ctx.lineWidth=2.2;ctx.stroke()}ctx.strokeStyle=z?(sn?'rgba(196,75,49,.8)':'rgba(196,75,49,.35)'):(sn?'rgba(240,130,40,.85)':'rgba(230,190,100,.3)');ctx.lineWidth=1;ctx.stroke()}
  }
  if(mine){
    const ab=B.mode!=='attack'?abFor(u,B.mode):null;
    if(!(typeof drawTargets70==='function'&&drawTargets70(ctx,u,ab,now)))for(const f of foesOf(u)){if((!ab||ab.target==='enemy')&&(ab&&ab.nohit?hdist(u.c,u.r,f.c,f.r)<=ab.range:canHit(u,u.c,u.r,f,ab))&&u.ap>=apCost(u,ab)){const[x,y]=center(f.c,f.r);hexPath(ctx,x,y,HS-3);ctx.strokeStyle='rgba(220,80,50,.9)';ctx.lineWidth=2;ctx.setLineDash([5,4]);ctx.lineDashOffset=-now/60;ctx.stroke();ctx.setLineDash([])}}
    if(ab&&ab.target==='ally'){for(const a of alive('p')){if(udist(a,u)<=(ab.range||1)){const[x,y]=center(a.c,a.r);hexPath(ctx,x,y,HS-3);ctx.strokeStyle='#9cc46a';ctx.lineWidth=2;ctx.stroke()}}}
  }
  const p=B.preview;
  if(mine&&p&&p.type==='move'){
    const pts=[center(u.c,u.r),...p.path.map(k=>center(...unkey(k)))];
    ctx.lineCap='round';ctx.lineJoin='round';
    for(const[w,c]of[[6,'rgba(0,0,0,.45)'],[3,'#e3b866']]){ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();pts.forEach((q,i)=>ctx[i?'lineTo':'moveTo'](q[0],q[1]+HS*.3));ctx.stroke()}
    const[x,y]=center(...unkey(p.k));hexPath(ctx,x,y,HS-3);ctx.strokeStyle='#e3b866';ctx.lineWidth=2;ctx.stroke();
    ctx.font=`700 ${Math.round(HS*.38)}px 'Alegreya Sans', sans-serif`;ctx.textAlign='center';ctx.textBaseline='middle';const s=p.cost+' AP',tw=ctx.measureText(s).width+10;
    ctx.fillStyle='rgba(12,15,17,.85)';ctx.fillRect(x-tw/2,y-HS*.95,tw,HS*.5);ctx.fillStyle='#f3e6c6';ctx.fillText(s,x,y-HS*.7);
  }
  // Gefallene
  if(typeof drawBlood==='function')drawBlood(ctx);
  if(typeof zielZeichnen302==='function')zielZeichnen302(ctx,now);
  for(const d of B.units.filter(x=>x.dead&&!x.fled)){const[x,y]=center(d.c,d.r);const k=clamp((now-(d.deathT||0))/450,0,1),fw=HS*1.75*(lookW(d.weapon)==='biss'?1:1.3);const fo=d.ref?figOf(d.ref):{side:d.side,foe:d.foe,look:d.art305||d.name,job:d.job,weapon:d.weapon,armor:d.armorKey,race:d.foe&&FOES[d.foe].race};
    const rig=typeof rigCorpse==='function'&&rigCorpse(ctx,d,{...fo,side:d.side==='p'?'p':'e',worn:2},x+(((d.c*7+d.r*3)%3)-1)*HS*.12,y+HS*.38+(((d.c+d.r*5)%3)-1)*HS*.05,figBreite(d),now);const img=rig?null:figBmp(fo,true,fw,k>=1&&!d.downed?'grey':'',true);
    if(k>=1&&!d.dusted){d.dusted=1;fxDust(x+(d.side==='e'?1:-1)*fw*.45,y+HS*.35)}
    if(k>=1&&typeof drawDropped==='function')drawDropped(ctx,d,x,y+HS*.35,fw);
    if(img){const ox=(((d.c*7+d.r*3)%3)-1)*HS*.16*k,oy=(((d.c+d.r*5)%3)-1)*HS*.06*k;ctx.save();if(k>.3){ctx.fillStyle=`rgba(10,8,6,${.32*k})`;ctx.beginPath();ctx.ellipse(x+ox,y+HS*.38+oy,fw*.46,HS*.2,0,0,7);ctx.fill()}ctx.globalAlpha=1;ctx.translate(x+ox,y+HS*.35+oy);ctx.rotate((d.side==='e'?1:-1)*k*Math.PI/2*.92);if(d.side==='e')ctx.scale(-1,1);ctx.drawImage(img,-fw/2,-fw*.95,fw,fw);ctx.restore()}}
  B.xray=null;const live=B.units.filter(x=>!x.dead).map(v=>[v,unitPos(v,now)]).sort((a,b)=>a[1][1]+(a[0].act?HS*.6:0)-b[1][1]-(b[0].act?HS*.6:0));
  for(const[v,[x,y0]]of live){
    const bob=v.anim?0:Math.sin(now/600+v.c*1.7+v.r)*HS*.02,y=y0,gy=y+HS*.42;
    const sc={p:'#80a8bf',a:'#7fc46a',e:'#c44b31',f:'#b07ad8'}[v.side];
    if(v===u&&!B.over){const pulse=.5+.5*Math.sin(now/260);ctx.save();ctx.strokeStyle=`rgba(240,192,96,${.18+pulse*.17})`;ctx.lineWidth=7+pulse*4;ctx.beginPath();ctx.ellipse(x,gy,HS*.62,HS*.25,0,0,7);ctx.stroke();ctx.strokeStyle='#e8b85a';ctx.lineWidth=2.5;ctx.stroke();ctx.restore()}
    else{ctx.strokeStyle=sc;ctx.globalAlpha=.85;ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(x,gy,HS*.56,HS*.22,0,0,7);ctx.stroke();ctx.globalAlpha=1}
    ctx.fillStyle={p:'rgba(60,110,140,.22)',a:'rgba(80,150,60,.25)',e:'rgba(170,50,30,.22)',f:'rgba(130,70,170,.25)'}[v.side];ctx.beginPath();ctx.ellipse(x,gy,HS*.56,HS*.22,0,0,7);ctx.fill();
    if(v.nem!=null&&typeof nemMark==='function')nemMark(ctx,v,x,gy,now);
    if(v.foe&&FOES[v.foe]&&FOES[v.foe].boss&&!FXLOW&&isFinite(x)&&isFinite(gy)&&isFinite(HS)){const pu=.75+.25*Math.sin(now/420);ctx.save();ctx.globalCompositeOperation='lighter';const gr=ctx.createRadialGradient(x,gy,HS*.2,x,gy,HS*.95);gr.addColorStop(0,`rgba(255,140,50,${.38*pu})`);gr.addColorStop(.6,`rgba(220,70,20,${.22*pu})`);gr.addColorStop(1,'rgba(200,50,10,0)');ctx.fillStyle=gr;ctx.beginPath();ctx.ellipse(x,gy,HS*.95,HS*.38,0,0,7);ctx.fill();ctx.restore();ctx.strokeStyle=`rgba(255,150,60,${.75*pu})`;ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(x,gy,HS*.62,HS*.25,0,0,7);ctx.stroke()}
    if(!FXLOW){ctx.fillStyle='rgba(0,0,0,.28)';ctx.beginPath();ctx.ellipse(x+HS*.16,gy+HS*.04,HS*.5,HS*.16,-.08,0,7);ctx.fill()}
    const fl=v.flash&&now-v.flash<200;
    const fw=figBreite(v);
    const fo=v.ref?{...figOf(v.ref),worn:v.hp<v.hpMax*.4?2:v.hp<v.hpMax*.75?1:0}:{side:v.side==='p'?'p':'e',foe:v.foe,look:v.art305||v.name,worn:v.hp<v.hpMax*.4?2:v.hp<v.hpMax*.75?1:0,job:v.job,weapon:v.weapon,armor:v.armorKey,race:v.foe&&FOES[v.foe].race};
    const rig=typeof rigDraw==='function'&&rigDraw(ctx,v,fo,x,gy+HS*.03,fw,now,v===u&&!B.over);
    const img=rig?null:figBmp(fo,true,fw,fl?'flash':'',true);
    // Umriss nur in Ruhe: er zeigt das Standbild und passt nicht zu Schlag oder Lauf
    if(v===u&&!v.act&&!v.anim)B.xray={get img(){return img||figBmp(fo,true,fw,'',true)},x,y:gy+HS*.03+(rig?0:bob),fw,flip:rig?(v.face||(team(v)==='p'?1:-1))<0:team(v)!=='p',gy};
    if(img){const vp=typeof victPose==='function'?victPose(v,now):0;ctx.save();ctx.translate(x,gy+HS*.03+bob-vp*HS*.1);if(vp)ctx.scale(1+vp*.03,1+vp*.03);if(team(v)!=='p')ctx.scale(-1,1);ctx.drawImage(img,-fw/2,-fw*.955,fw,fw);if(v.stuck)drawStuck(ctx,v,fw);ctx.restore()}
    coverFront(ctx,v,x,gy,now);
    if(v.guard){ctx.strokeStyle='rgba(230,190,100,.8)';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(x,gy-fw*.45,fw*.5,Math.PI*1.1,Math.PI*1.9);ctx.stroke()}
    const bw=HS*.84,bx=x-bw/2,by=gy+HS*.3;
    ctx.fillStyle='rgba(8,10,12,.78)';ctx.fillRect(bx-1.2,by-1.2,bw+2.4,8);
    if(v.armorMax){ctx.fillStyle='#8fb6cc';ctx.fillRect(bx,by,bw*v.armor/v.armorMax,2.4)}
    ctx.fillStyle='#d24a2f';ctx.fillRect(bx,by+3.2,bw*clamp(v.hp/v.hpMax,0,1),2.6);
    {const hh=hgt(v.c,v.r);if(hh){ctx.fillStyle='#e8c070';ctx.strokeStyle='rgba(8,10,12,.9)';ctx.lineWidth=1;const s3=HS*.15;for(let i=0;i<hh;i++){const tx=bx+bw+HS*.42+s3,ty=by+2-i*s3*1.7;ctx.beginPath();ctx.moveTo(tx,ty-s3);ctx.lineTo(tx+s3,ty+s3*.5);ctx.lineTo(tx-s3,ty+s3*.5);ctx.closePath();ctx.stroke();ctx.fill()}}}
    {const ms=mstate(v);ctx.fillStyle=ms[2];ctx.beginPath();ctx.moveTo(bx+bw+3,by-1);ctx.lineTo(bx+bw+3+HS*.3,by+1.5);ctx.lineTo(bx+bw+3,by+4);ctx.closePath();ctx.fill();ctx.fillStyle=INK;ctx.fillRect(bx+bw+2,by-2,1.3,HS*.42)}
    if(v.side==='p'){ctx.font=`700 ${Math.round(HS*.28)}px 'Alegreya Sans', sans-serif`;ctx.textAlign='center';ctx.textBaseline='middle';const lx=bx-HS*.2,ly=by+3.5;ctx.fillStyle=JOBCOL[v.job]||'#555';ctx.beginPath();ctx.arc(lx,ly,HS*.2,0,7);ctx.fill();ctx.strokeStyle='#e3b866';ctx.lineWidth=1.3;ctx.stroke();ctx.fillStyle='#fff';ctx.fillText(v.lvl,lx,ly+.5)}
  }
  if(typeof drawTargetsTop70==='function')drawTargetsTop70(ctx,live,now);
  if(typeof drawXray==='function')drawXray(ctx,u,live);
  // Geschoss
  if(B.proj)drawProj(ctx,now);
  // Hiebe
  B.slashes=(B.slashes||[]).filter(s=>now-s.t0<260);
  for(const s of B.slashes){const k=(now-s.t0)/260;ctx.strokeStyle=`rgba(255,250,235,${1-k})`;ctx.lineWidth=3*(1-k)+1;ctx.beginPath();const a0=s.dir>0?-2.4:-0.7;ctx.arc(s.x,s.y,HS*.55,a0+k*.3,a0+1.6*s.dir*(.3+k));ctx.stroke()}
  // Partikel
  B.parts=(B.parts||[]).filter(q=>now-q.t0<q.life);
  for(const q of B.parts){const t=now-q.t0;const x=q.x+q.vx*t*.06,y=q.y+q.vy*t*.06+q.g*t*t*.02;ctx.globalAlpha=1-t/q.life;ctx.fillStyle=q.c;ctx.fillRect(x,y,q.s,q.s);ctx.globalAlpha=1}
  if(mine&&p&&p.type==='attack'){const[x,y]=center(p.t.c,p.t.r);ctx.font=`700 ${Math.round(HS*.42)}px 'Alegreya Sans', sans-serif`;ctx.textAlign='center';const dh0=hDiff(u.c,u.r,p.t);const s=p.hc.chance+'%'+(dh0>0?' ▲':dh0<0?' ▼':'');ctx.fillStyle='rgba(12,15,17,.88)';const tw=ctx.measureText(s).width+10;ctx.fillRect(x-tw/2,y-HS*1.55,tw,HS*.52);ctx.strokeStyle=p.ok?'#c44b31':'#555';ctx.lineWidth=1;ctx.strokeRect(x-tw/2,y-HS*1.55,tw,HS*.52);ctx.fillStyle=p.ok?'#f3e6c6':'#9ba5a2';ctx.textBaseline='middle';ctx.fillText(s,x,y-HS*1.29);}
  if(B.ring){const k=Math.max(0,(now-B.ring.t0)/B.ring.dur);if(k>=1)B.ring=null;else{const e=1-(1-k)*(1-k);ctx.strokeStyle=`rgba(235,215,170,${.55*(1-k)})`;ctx.lineWidth=2+3*(1-k);ctx.beginPath();ctx.ellipse(B.ring.x,B.ring.y,B.ring.r*e,B.ring.r*e*.45,0,0,7);ctx.stroke()}}
  drawAmbient(ctx,now,W,H);battleLight(ctx,now,W,H);
  if(B.redflash){const k=(now-B.redflash.t0)/B.redflash.dur;if(k>=1)B.redflash=null;else{const g=ctx.createRadialGradient(W/2,H/2,Math.min(W,H)*.25,W/2,H/2,Math.max(W,H)*.75);g.addColorStop(0,'rgba(150,10,0,0)');g.addColorStop(1,`rgba(150,10,0,${B.redflash.a*(1-k)})`);ctx.fillStyle=g;ctx.fillRect(-10,-10,W+20,H+20)}}
  B.floats=B.floats.filter(f=>now-f.t0<(f.life||1100));
  for(const f of B.floats){const k=Math.max(0,(now-f.t0)/(f.life||1100));ctx.globalAlpha=1-k*k;const pz=f.pop?1+.7*Math.max(0,1-(now-f.t0)/160):1;ctx.font=`700 ${Math.round(HS*.5*(f.size||1)*pz)}px 'Alegreya Sans', sans-serif`;ctx.textAlign='center';ctx.lineWidth=3;ctx.strokeStyle='rgba(10,8,6,.9)';ctx.strokeText(f.text,f.x,f.y-HS*.6-k*(f.dy||HS*.9));ctx.fillStyle=f.color;ctx.fillText(f.text,f.x,f.y-HS*.6-k*(f.dy||HS*.9));ctx.globalAlpha=1}
  ctx.restore();
}
requestAnimationFrame(draw);

let LANDSET=new Set();

/* Bessere Ausrüstung und härtere Gegner für gefährliche Gegenden */
Object.assign(WEAPONS,{
  kriegsbeil:{name:'Kriegsbeil',look:'beil',min:38,max:48,pen:.3,armor:1.5,hit:0,ap:4,range:1,price:900,tier:1},
  kriegsbogen:{name:'Kriegsbogen',look:'bogen',min:36,max:50,pen:.4,armor:.6,hit:5,ap:5,range:7,price:1300,ranged:true,tier:2},
  streitkolben:{name:'Streitkolben',look:'hammer',min:35,max:46,pen:.55,armor:2.2,hit:0,ap:5,range:1,price:1400,tier:2},
  hellebarde:{name:'Hellebarde',look:'speer',min:45,max:60,pen:.35,armor:1.4,hit:5,ap:6,range:2,price:1700,tier:2},
  bastard:{name:'Anderthalbhänder',look:'langschwert',min:55,max:68,pen:.3,armor:1.1,hit:8,ap:6,range:1,price:2500,tier:3},
  schwerearmbrust:{name:'Schwere Armbrust',look:'armbrust',min:55,max:75,pen:.6,armor:1.0,hit:10,ap:7,range:5,price:2700,ranged:true,tier:3},
  morgenstern:{name:'Morgenstern',look:'hammer',min:46,max:60,pen:.55,armor:2.1,hit:5,ap:5,range:1,price:3200,tier:4},
});
Object.assign(ARMORS,{
  schuppen:{name:'Schuppenpanzer',look:'leder',val:115,init:-7,price:800,tier:1},
  brigant:{name:'Brigantine',look:'kette',val:170,init:-11,price:1600,tier:2},
  spangen:{name:'Spangenharnisch',look:'kette',val:200,init:-13,price:2600,tier:3},
  gotisch:{name:'Gotischer Harnisch',look:'platte',val:265,init:-19,price:4200,tier:4},
});
Object.assign(FOES,{
  armbruster:{name:'Armbrustschütze',hp:[55,62],ms:[45,50],rs:[58,64],md:[5,8],rd:[8,12],init:[100,105],weapons:['armbrust'],armors:['leder','kette'],xp:35},
  schwarzer:{name:'Schwarzer Söldner',hp:[70,78],ms:[64,70],rs:[40,45],md:[12,15],rd:[10,13],init:[105,110],weapons:['bastard','hellebarde','streitkolben'],armors:['kette','brigant'],xp:50},
  raubritter:{name:'Raubritter',hp:[82,92],ms:[68,74],rs:[30,35],md:[15,18],rd:[13,16],init:[95,100],weapons:['langschwert','morgenstern','streitkolben'],armors:['platte','spangen'],xp:65},
});
