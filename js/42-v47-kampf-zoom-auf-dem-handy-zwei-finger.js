'use strict';
/* Sold und Stahl – v47: Kampf-Zoom auf dem Handy: zwei Finger zoomen, ein Finger schieben (Teil 42, Reihenfolge zählt) */
/* ================= v47: Kampf-Zoom auf dem Handy: zwei Finger zoomen, ein Finger schieben ================= */
PH.z=(()=>{try{const v=parseFloat(localStorage.getItem('soldundstahl-z'));return isFinite(v)&&v>0?v:1}catch(e){return 1}})();
const ZMAX=1.6;
function phSizer(){let s=$('map-sizer');if(!s){s=document.createElement('div');s.id='map-sizer';cv.before(s);s.appendChild(cv)}return s}
function phZFit(){const w=$('map-wrap');const cw=cv.clientWidth||1,ch=cv.clientHeight||1;return Math.min(1,(w.clientWidth-6)/cw,(w.clientHeight-6)/ch)}
function phApplyZoom(z,ax,ay){const w=$('map-wrap'),s=phSizer();if(!phoneB()){s.removeAttribute('style');cv.style.transform='';cv.style.position='';return}
  const cw=cv.clientWidth,ch=cv.clientHeight;if(!cw||!ch)return;const zf=phZFit();z=clamp(z,zf,ZMAX);
  const r=w.getBoundingClientRect();if(ax==null){ax=r.left+w.clientWidth/2;ay=r.top+w.clientHeight/2}
  const z0=PH.za||z,px=(w.scrollLeft+ax-r.left-(PH.offX||0))/z0,py=(w.scrollTop+ay-r.top-(PH.offY||0))/z0;
  const W2=cw*z,H2=ch*z,offX=Math.max(0,(w.clientWidth-6-W2)/2),offY=0;
  s.style.cssText=`position:relative;width:${W2}px;height:${H2}px;margin:${offY}px 0 0 ${offX}px;overflow:hidden`;
  cv.style.position='absolute';cv.style.left='0';cv.style.top='0';cv.style.transformOrigin='0 0';cv.style.transform=`scale(${z})`;
  PH.za=z;PH.z=z;PH.offX=offX;PH.offY=offY;
  w.scrollLeft=px*z-(ax-r.left-offX);w.scrollTop=py*z-(ay-r.top-offY);
  const zb=$('b-zoom');if(zb)zb.textContent=z<=zf+.02?'⊕ Nah':'⊖ Alles';
}
function phSaveZ(){try{localStorage.setItem('soldundstahl-z',String(PH.z))}catch(e){}}
/* Grundgröße fürs Handy: immer die „Nah“-Größe rendern, Zoom passiert per Skalierung */
phoneHS=function(wrap,avail){const ah=Math.max(160,window.innerHeight-262);const hsH=(ah-2*PAD)/(3.1+1.5*(ROWS-1));return Math.max(16,Math.min(hsH,48))};
const resize__42_vor=resize;
function resize__42(){resize__42_vor.apply(this,arguments);if(phoneB()){const r=$('map-wrap').getBoundingClientRect();phApplyZoom(PH.z,r.left+(PH.offX||0),r.top+(PH.offY||0))}else phApplyZoom(1)}
resize=resize__42;
phoneCenter=function(u){if(!phoneB()||!u||!B)return;const w=$('map-wrap');if(!w)return;const[x,y]=center(u.c,u.r),z=PH.za||1;
  const L=x*z+(PH.offX||0)-w.clientWidth/2,T=y*z+(PH.offY||0)-w.clientHeight/2;try{w.scrollTo({left:L,top:T,behavior:RM?'auto':'smooth'})}catch(e){w.scrollLeft=L;w.scrollTop=T}};
(function(){
  const w=$('map-wrap');phSizer();if(!$('b-order')){const ob=document.createElement('div');ob.id='b-order';w.before(ob)}
  const zb=$('b-zoom');if(zb){const nb=zb.cloneNode(true);zb.replaceWith(nb);
    nb.onclick=()=>{const zf=phZFit();phApplyZoom(PH.z<=zf+.02?1:zf);phSaveZ();const u=B&&active();if(u&&PH.z>zf+.02)setTimeout(()=>phoneCenter(u),30)}}
  let pin=null;const pts=new Map();let downAt=null;
  const d2=(a,b)=>Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY);
  w.addEventListener('touchstart',e=>{if(!phoneB())return;if(e.touches.length>=2){const a=e.touches[0],b=e.touches[1];pin={d:d2(a,b)||1,z:PH.za||1,mx:(a.clientX+b.clientX)/2,my:(a.clientY+b.clientY)/2};PH.gest=true;e.preventDefault()}},{passive:false});
  w.addEventListener('touchmove',e=>{if(!pin||e.touches.length<2)return;e.preventDefault();const a=e.touches[0],b=e.touches[1];const mx=(a.clientX+b.clientX)/2,my=(a.clientY+b.clientY)/2;
    w.scrollLeft-=mx-pin.mx;w.scrollTop-=my-pin.my;pin.mx=mx;pin.my=my;phApplyZoom(pin.z*d2(a,b)/pin.d,mx,my)},{passive:false});
  const endT=e=>{if(pin&&e.touches.length<2){pin=null;PH.gestT=performance.now();phSaveZ()}if(!e.touches.length)setTimeout(()=>{PH.gest=false},0)};
  w.addEventListener('touchend',endT);w.addEventListener('touchcancel',endT);
  /* iOS Safari: eigene Seiten-Zoom-Gesten abfangen */
  for(const ev of['gesturestart','gesturechange','gestureend'])document.addEventListener(ev,e=>{if(document.body.classList.contains('in-battle'))e.preventDefault()},{passive:false});
  /* Tippen von Wischen/Zoomen unterscheiden: vor dem Spiel-Handler abfangen */
  w.addEventListener('pointerdown',e=>{pts.set(e.pointerId,e);if(pts.size===1)downAt={x:e.clientX,y:e.clientY,sl:w.scrollLeft,st:w.scrollTop};if(pts.size>1)PH.gest=true},true);
  const block=e=>{const multi=pts.size>1||PH.gest||(PH.gestT&&performance.now()-PH.gestT<400);const moved=downAt&&(Math.hypot(e.clientX-downAt.x,e.clientY-downAt.y)>12||Math.abs(w.scrollLeft-downAt.sl)+Math.abs(w.scrollTop-downAt.st)>8);
    pts.delete(e.pointerId);if(!pts.size)downAt=null;if(phoneB()&&e.pointerType!=='mouse'&&(multi||moved))e.stopPropagation()};
  w.addEventListener('pointerup',block,true);w.addEventListener('pointercancel',e=>{pts.delete(e.pointerId);if(!pts.size)downAt=null},true);
  /* Maus/Trackpad: Strg+Rad zoomt */
  w.addEventListener('wheel',e=>{if(!phoneB()||!e.ctrlKey)return;e.preventDefault();phApplyZoom((PH.za||1)*Math.exp(-e.deltaY*.01),e.clientX,e.clientY);phSaveZ()},{passive:false});
})();
/* v48: Jeder Kampf startet mit Blick auf alle Kämpfer (eigene Leute und Gegner) */
function phFitUnits(){if(!phoneB()||!B||!B.units)return;const w=$('map-wrap');const us=B.units.filter(u=>!u.dead);if(!us.length||!cv.clientWidth)return;
  let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(const u of us){const[x,y]=center(u.c,u.r);x0=Math.min(x0,x-HS*1.2);x1=Math.max(x1,x+HS*1.2);y0=Math.min(y0,y-HS*2.6);y1=Math.max(y1,y+HS*.9)}
  const z=Math.min(1,(w.clientWidth-6)/(x1-x0),(w.clientHeight-6)/(y1-y0));phApplyZoom(z);
  const zz=PH.za;w.scrollLeft=((x0+x1)/2)*zz+(PH.offX||0)-w.clientWidth/2;w.scrollTop=((y0+y1)/2)*zz+(PH.offY||0)-w.clientHeight/2;PH.noCenter=performance.now()}
const startBattle__42_vor=startBattle;
function startBattle__42(){const r=startBattle__42_vor.apply(this,arguments);PH.fitT=performance.now();setTimeout(phFitUnits,150);return r}
startBattle=startBattle__42;
const beginFight__42_vor=beginFight;
function beginFight__42(){const r=beginFight__42_vor.apply(this,arguments);setTimeout(phFitUnits,60);return r}
beginFight=beginFight__42;
const phoneCenter__42_vor=phoneCenter;
function phoneCenter__42(u){if(PH.noCenter&&B&&B.round<=1&&performance.now()-PH.noCenter<4000)return;return phoneCenter__42_vor(u)}
phoneCenter=phoneCenter__42;

function phoneReveal(u){if(!phoneB()||!u||!B)return;const w=$('map-wrap'),r=w.getBoundingClientRect(),cr=cv.getBoundingClientRect(),z=cr.width/(cv.clientWidth||1);const[x,y]=center(u.c,u.r);
  const X=cr.left+x*z,Y=cr.top+y*z,m=HS*z;if(X>r.left+m*.5&&X<r.right-m*.5&&Y-m*1.6>r.top&&Y<r.bottom-m*.3)return;
  try{w.scrollBy({left:X<r.left+m?X-r.left-m*1.5:X>r.right-m?X-r.right+m*1.5:0,top:Y-m*1.6<r.top?Y-m*2.2-r.top:Y>r.bottom-m*.3?Y-r.bottom+m:0,behavior:RM?'auto':'smooth'})}catch(e){}}/* v51: Zug automatisch beenden, wenn nichts mehr geht (abschaltbar im Menü „Spielstand“) */
const autoEndOn=()=>{try{return localStorage.getItem('soldundstahl-autoend')!=='0'}catch(e){return true}};
function nothingLeft(u){if(!u||u.side!=='p'||u.dead)return false;if(u.ap>=apCost(u))return false;
  if(mercAbils(u).some(k=>!abDisabled(u,k,abFor(u,k))))return false;const rc=B.reach||reach(u);return !rc||rc.size<=1}
function autoEndCheck(){if(!B||B.over||B.setup||B.busy||!autoEndOn())return;const u=active();if(!nothingLeft(u))return;
  const tok=B.round+':'+B.idx;if(B.aeTok===tok)return;B.aeTok=tok;float(u,'Keine AP mehr','#ffd27a',.8);
  setTimeout(()=>{if(!B||B.over||B.busy||B.round+':'+B.idx!==tok||active()!==u||!nothingLeft(u))return;retreatArm=false;PH.self=null;endTurn()},D(750))}
const renderPanel__42_vor=renderPanel;
function renderPanel__42(){const r=renderPanel__42_vor.apply(this,arguments);try{autoEndCheck()}catch(e){}return r}
renderPanel=renderPanel__42;
const slotsHTML__42_vor=slotsHTML;
function slotsHTML__42(){return slotsHTML__42_vor.apply(this,arguments)+`<span class="label" style="display:block;margin-top:1rem">Einstellungen</span><label class="card-row" style="gap:.6rem;justify-content:flex-start;cursor:pointer"><input type="checkbox" id="opt-autoend" ${autoEndOn()?'checked':''}><span>Zug automatisch beenden, wenn keine AP mehr für Angriff, Fähigkeit oder Bewegung reichen</span></label>`}
slotsHTML=slotsHTML__42;
const slotsWire__42_vor=slotsWire;
function slotsWire__42(){const r=slotsWire__42_vor.apply(this,arguments);const c=$('opt-autoend');if(c)c.onchange=()=>{try{localStorage.setItem('soldundstahl-autoend',c.checked?'1':'0')}catch(e){}};return r}
slotsWire=slotsWire__42;

/* v52: Handy hochkant: Schlachtfeld 7 breit, 10-13 hoch (passend zur Bildschirmhöhe), sonst 10 x 7 */
const startBattle__42b_vor=startBattle;
function startBattle__42b(){if(phoneB()){COLS=7;SETUP_COLS=2;const ah=window.innerHeight-262,aw=window.innerWidth-12;ROWS=clamp(Math.floor((ah/aw*SQ3*7.5-3.1)/1.5)+1,10,13)}else{COLS=10;ROWS=7;SETUP_COLS=3}if(cv)cv.width=0;return startBattle__42b_vor.apply(this,arguments)}
startBattle=startBattle__42b;/* v56: Kampf neu beginnen (Stand vom Kampfbeginn wiederherstellen) */
let RESTART=null,RS_NOW=false,rsArm=false;
const startBattle__42c_vor=startBattle;
function startBattle__42c(contract){if(!RS_NOW){try{RESTART={s:JSON.stringify(S),c:contract}}catch(e){RESTART=null}}rsArm=false;const r=startBattle__42c_vor.apply(this,arguments);rsBtn();return r}
startBattle=startBattle__42c;
function canRestart(){return !!(RESTART&&B&&!B.over&&!B.busy&&(B.setup||(active()&&active().side==='p')))}
function restartBattle(){if(!RESTART)return;const o=JSON.parse(RESTART.s);for(const k of Object.keys(S))delete S[k];Object.assign(S,o);
  if(typeof legSync==='function')try{legSync()}catch(e){}
  closeOverlay();B=null;retreatArm=false;rsArm=false;RS_NOW=true;try{startBattle(RESTART.c)}finally{RS_NOW=false}save();addLog('Der Kampf beginnt von vorn.','sys');renderPanel()}
function rsBtn(){const b=$('b-restart');if(!b)return;b.disabled=!canRestart();b.classList.toggle('arm',rsArm);b.textContent=rsArm?'Wirklich neu?':'↺ Neu'}
(function(){const h=document.querySelector('#view-battle .bhead > span');if(!h)return;
  const b=document.createElement('button');b.className='small';b.id='b-restart';b.type='button';b.title='Kampf von vorn beginnen';b.textContent='↺ Neu';
  b.onclick=()=>{if(!canRestart())return;if(!rsArm){rsArm=true;rsBtn();setTimeout(()=>{if(rsArm){rsArm=false;rsBtn()}},3500);return}restartBattle()};
  const fl=$('b-flee');if(fl)fl.before(b);else h.appendChild(b)})();
const renderPanel__42b_vor=renderPanel;
function renderPanel__42b(){const r=renderPanel__42b_vor.apply(this,arguments);rsBtn();return r}
renderPanel=renderPanel__42b;
const finishBattle__42_vor=finishBattle;
function finishBattle__42(outcome){const r=finishBattle__42_vor.apply(this,arguments);
  if(outcome!=='win'&&RESTART){const add=()=>{const t=$('ov-back')||$('ov-new');if(!t||$('ov-restart'))return;const b=document.createElement('button');b.id='ov-restart';b.type='button';b.textContent='↺ Kampf wiederholen';b.style.marginRight='.5rem';
    b.onclick=()=>{showView('battle');restartBattle()};t.before(b)};add();const ob=new MutationObserver(add);ob.observe($('overlay-root'),{childList:true});setTimeout(()=>ob.disconnect(),600000);RS_OBS=ob}
  return r}
finishBattle=finishBattle__42;
let RS_OBS=null;const startBattle__42d_vor=startBattle;
function startBattle__42d(){if(RS_OBS){RS_OBS.disconnect();RS_OBS=null}return startBattle__42d_vor.apply(this,arguments)}
startBattle=startBattle__42d;

/* ================= v58: Glanz – Klang (Howler), weiche Animationen (GSAP), Glut-Ebene (PixiJS) =================
   Alles ist optional: fehlt eine Bibliothek (offline, alter Browser), läuft das Spiel wie vorher.
   Klang: sfx/*.mp3 (synthetisch erzeugt, dev/sfx-gen.py). Effekt-Ebene: lib/pixi.min.js wird erst beim ersten Kampf geladen. */
const GL={on:true,snd:{},last:{},wind:null,gold:null,lvlT:0};
try{GL.on=localStorage.getItem('soldundstahl-ton')!=='aus'}catch(e){}
const SFX_VOL={hieb:.5,treffer:.75,ruestung:.5,block:.6,bogen:.55,armbrust:.55,fall:.7,schritt:.22,trommel:.55,horn:.5,sieg:.6,niederlage:.55,klick:.3,muenzen:.45,stufe:.5,wucht:.6};
/** Spielt einen Klang aus sfx/. o.vol skaliert die Lautstärke, o.rate die Tonhöhe (sonst leicht zufällig). */
function snd(k,o){if(!GL.on||typeof Howl!=='function'||document.hidden)return;o=o||{};
  const now=performance.now();if(now-(GL.last[k]||0)<(o.gap||45))return;GL.last[k]=now;
  try{let h=GL.snd[k];if(!h)h=GL.snd[k]=new Howl({src:['sfx/'+k+'.mp3'],volume:SFX_VOL[k]||.5});
    const id=h.play();h.rate(o.rate||(.93+Math.random()*.14),id);if(o.vol!=null)h.volume(clamp((SFX_VOL[k]||.5)*o.vol,0,1),id)}catch(e){}}
function sndPreload(){if(typeof Howl!=='function')return;for(const k of Object.keys(SFX_VOL))if(!GL.snd[k])GL.snd[k]=new Howl({src:['sfx/'+k+'.mp3'],volume:SFX_VOL[k]})}
function windOn(on){if(typeof Howl!=='function')return;try{
  if(on&&GL.on){if(!GL.wind)GL.wind=new Howl({src:['sfx/wind.mp3'],loop:true,volume:0});if(!GL.wind.playing())GL.wind.play();GL.wind.fade(GL.wind.volume(),.16,1200)}
  else if(GL.wind&&GL.wind.playing()){const w=GL.wind;w.fade(w.volume(),0,700);setTimeout(()=>{if(w.volume()<.01)w.pause()},750)}}catch(e){}}
function setTon(on){GL.on=on;try{localStorage.setItem('soldundstahl-ton',on?'an':'aus')}catch(e){}if(!on&&typeof Howler==='object')try{Howler.stop()}catch(e){}if(on&&B&&!B.over&&!$('view-battle').hidden)windOn(true);
  const b=$('b-ton');if(b)b.textContent=on?'♪':'♪ ✕';const c=$('opt-ton');if(c)c.checked=on}
// Erst nach der ersten Berührung laden (iOS gibt Ton ohnehin erst dann frei)
document.addEventListener('pointerdown',function f(){document.removeEventListener('pointerdown',f,true);sndPreload()},true);
// Holz-Klick für Knöpfe
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('button,.tab,summary');if(b&&!b.disabled&&b.id!=='b-ton')snd('klick',{gap:30})},true);
document.addEventListener('visibilitychange',()=>{if(document.hidden)windOn(false);else if(B&&!B.over&&!$('view-battle').hidden)windOn(true)});

/* ---------- GSAP: weiche Animationen ---------- */
const GS=()=>typeof gsap==='object'&&!RM;
if(typeof gsap==='object')document.body.classList.add('gs');
/** Großes Band in Frakturschrift über dem Schlachtfeld („Zum Gefecht!“, „Runde 3“). */
function banner(text,sub,big){if(!GS()||SPEED>4)return;let el=$('fx-banner');if(!el){el=document.createElement('div');el.id='fx-banner';document.body.appendChild(el)}
  el.innerHTML=`<div class="fb-line"></div><div class="fb-t">${text}</div>${sub?`<div class="fb-s">${sub}</div>`:''}<div class="fb-line"></div>`;
  gsap.killTweensOf(el);gsap.killTweensOf(el.children);const t=el.querySelector('.fb-t'),ls=el.querySelectorAll('.fb-line');
  gsap.timeline().set(el,{autoAlpha:1,y:0,scale:1}).fromTo(t,{scale:big?1.6:1.3,opacity:0,letterSpacing:'.5em',filter:'blur(6px)'},{scale:1,opacity:1,letterSpacing:'.06em',filter:'blur(0px)',duration:.55,ease:'power3.out'})
    .fromTo(ls,{scaleX:0},{scaleX:1,duration:.5,ease:'power2.out',stagger:.05},'<.1').fromTo(el.querySelector('.fb-s')||{},{opacity:0,y:6},{opacity:1,y:0,duration:.35},'<.15')
    .to(el,{autoAlpha:0,y:-18,duration:.45,ease:'power2.in'},big?'+=0.9':'+=0.45')}
// Dialoge springen weich auf, Inhalt kommt gestaffelt
const showOverlay__42_vor=showOverlay;
function showOverlay__42(){const r=showOverlay__42_vor.apply(this,arguments);if(GS()){const d=document.querySelector('#overlay-root .dialog');if(d){
  gsap.fromTo(d,{opacity:0,y:18,scale:.94},{opacity:1,y:0,scale:1,duration:.38,ease:'back.out(1.5)',clearProps:'transform'});
  const kids=[...d.children].slice(0,10);if(kids.length>1)gsap.fromTo(kids,{opacity:0,y:6},{opacity:1,y:0,duration:.3,stagger:.035,delay:.08,ease:'power2.out',clearProps:'opacity,transform'})}}return r}
showOverlay=showOverlay__42;
// Goldzähler läuft hoch, Münzen klingen
const renderPurse__42_vor=renderPurse;
function renderPurse__42(){const r=renderPurse__42_vor.apply(this,arguments);if(!S)return r;const g=S.gold,old=GL.gold;GL.gold=g;
  if(old!=null&&g!==old){const el=document.querySelector('#purse .v.gold,#purse .v.debt');if(g>old)snd('muenzen',{vol:clamp(.4+(g-old)/400,.4,1),gap:250});
    if(el&&GS()){const o={v:old};gsap.to(o,{v:g,duration:.8,ease:'power2.out',onUpdate:()=>{if(el.isConnected)el.textContent=Math.round(o.v)}});
      gsap.fromTo(el,{color:g>old?'#ffd27a':'#ff6a4a',textShadow:'0 0 10px rgba(224,98,47,.9)'},{color:'',textShadow:'0 0 0 rgba(0,0,0,0)',duration:1.1,clearProps:'color,textShadow'})}}
  return r}
renderPurse=renderPurse__42;
// Am Zug: Einheitenkarte gleitet herein
const beginTurn__42_vor=beginTurn;
function beginTurn__42(u){const r=beginTurn__42_vor.apply(this,arguments);if(GS()&&u&&u.side==='p'&&SPEED<=4){const c=document.querySelector('#panel .unitcard,#panel .ph-unit');if(c)gsap.fromTo(c,{opacity:.2,x:-10},{opacity:1,x:0,duration:.3,ease:'power2.out',clearProps:'opacity,transform'})}return r}
beginTurn=beginTurn__42;

/* ---------- PixiJS: Glut-Ebene über dem Schlachtfeld ---------- */
const PX={app:null,loading:false,fail:false,w:0,h:0,parts:[],pool:[],embers:[],fog:[]};
function pxScript(src){return new Promise((res,rej)=>{const s=document.createElement('script');s.src=src;s.onload=res;s.onerror=rej;document.head.appendChild(s)})}
function pxGL(){try{const c=document.createElement('canvas');return !!(c.getContext('webgl2')||c.getContext('webgl'))}catch(e){return false}}
function pxTex(size,paint){const c=document.createElement('canvas');c.width=c.height=size;paint(c.getContext('2d'),size);return PIXI.Texture.from(c)}
async function pxInit(){if(PX.app||PX.loading||PX.fail||FXLOW)return;if(!pxGL()){PX.fail=true;return}PX.loading=true;
  try{if(!window.PIXI)await pxScript('lib/pixi.min.js');if(!PIXI.filters)await pxScript('lib/pixi-filters.js').catch(()=>{});
    const c=document.createElement('canvas');c.id='fx-layer';
    const app=new PIXI.Application();
    await app.init({canvas:c,width:16,height:16,backgroundAlpha:0,antialias:false,autoStart:false,autoDensity:true,preference:'webgl',powerPreference:'low-power',resolution:Math.min(window.devicePixelRatio||1,phoneB()?1.5:2)});
    PX.tGlow=pxTex(64,(g,s)=>{const r=g.createRadialGradient(s/2,s/2,0,s/2,s/2,s/2);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.25,'rgba(255,255,255,.55)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,s,s)});
    PX.tSpark=pxTex(32,(g,s)=>{const r=g.createLinearGradient(0,0,s,0);r.addColorStop(0,'rgba(255,255,255,0)');r.addColorStop(.7,'rgba(255,255,255,.9)');r.addColorStop(1,'rgba(255,255,255,1)');g.fillStyle=r;g.fillRect(0,s/2-2,s,4)});
    PX.tSmoke=pxTex(128,(g,s)=>{for(let i=0;i<26;i++){const x=s*(.25+Math.random()*.5),y=s*(.25+Math.random()*.5),rr=s*(.12+Math.random()*.2);const r=g.createRadialGradient(x,y,0,x,y,rr);r.addColorStop(0,'rgba(255,255,255,.22)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,s,s)}});
    PX.fogL=new PIXI.Container();PX.lightL=new PIXI.Container();PX.glowL=new PIXI.Container();PX.smokeL=new PIXI.Container();
    
    app.stage.addChild(PX.fogL,PX.lightL,PX.smokeL,PX.glowL);
    if(PIXI.filters&&PIXI.filters.AdvancedBloomFilter){try{const f=new PIXI.filters.AdvancedBloomFilter({threshold:.25,bloomScale:1.15,brightness:1,blur:phoneB()?4:6,quality:phoneB()?3:4});f.resolution=.5;PX.glowL.filters=[f]}catch(e){}}
    PX.light=new PIXI.Sprite(PX.tGlow);PX.light.anchor.set(.5);PX.light.tint=0xffa45a;PX.light.blendMode='add';PX.light.alpha=0;PX.lightL.addChild(PX.light);
    app.ticker.add(tk=>pxTick(tk.deltaMS));PX.app=app;pxScene();
  }catch(e){PX.fail=true;try{console.warn('Glut-Ebene aus:',e&&e.message)}catch(_){}}
  PX.loading=false}
/** Baut Nebel und Glutfunken passend zum Gelände neu auf. */
function pxScene(){if(!PX.app||!B)return;for(const s of PX.fog)s.destroy();PX.fog=[];for(const e of PX.embers)e.sp.destroy();PX.embers=[];
  const W=cv.clientWidth||400,H=cv.clientHeight||300,ph=phoneB();
  const fogN=(B.biome==='sumpf'||B.biome==='wald'||B.wx==='nebel')?(ph?4:6):(ph?2:3);
  for(let i=0;i<fogN;i++){const s=new PIXI.Sprite(PX.tSmoke);s.anchor.set(.5);s.tint=B.biome==='sumpf'?0xb8d2c8:0xd8d0c0;s.alpha=(B.biome==='sumpf'?.2:.12)+Math.random()*.06;s.scale.set(HS*(5+Math.random()*4)/128,HS*(2+Math.random()*1.5)/128);
    s._x=Math.random()*W;s._y=H*(.15+Math.random()*.75);s._v=(Math.random()<.5?-1:1)*(.004+Math.random()*.006);PX.fogL.addChild(s);PX.fog.push(s)}
  const n=ph?16:32;for(let i=0;i<n;i++){const sp=new PIXI.Sprite(PX.tGlow);sp.anchor.set(.5);sp.blendMode='add';PX.glowL.addChild(sp);const e={sp};pxEmber(e,true);PX.embers.push(e)}}
function pxEmber(e,anyY){const W=PX.w||cv.clientWidth,H=PX.h||cv.clientHeight;e.x=Math.random()*W;e.y=anyY?Math.random()*H:H+10;e.v=.012+Math.random()*.025;e.ph=Math.random()*6.28;e.s=(.05+Math.random()*.07)*HS/16;
  e.sp.tint=Math.random()<.6?0xff7a2a:0xffc060;e.life=0}
function pxPart(o){if(!PX.app)return;const max=phoneB()?160:320;if(PX.parts.length>=max){const q=PX.parts.shift();q.sp.visible=false;PX.pool.push(q.sp)}
  let sp=PX.pool.pop();const tex=o.tex||PX.tGlow;if(!sp){sp=new PIXI.Sprite(tex);sp.anchor.set(.5)}else{sp.texture=tex;sp.visible=true}
  sp.tint=o.tint||0xffffff;sp.blendMode=o.layer===PX.smokeL?'normal':'add';sp.rotation=0;(o.layer||PX.glowL).addChild(sp);PX.parts.push({sp,t:0,x:o.x,y:o.y,vx:o.vx||0,vy:o.vy||0,g:o.g||0,drag:o.drag||1,life:o.life||400,a:o.a==null?1:o.a,s0:o.s0||.3,s1:o.s1==null?o.s0||.3:o.s1,streak:o.streak})}
/** Glutblitz, Funken und Glimmen bei einem Treffer. */
function pxHit(t,hp,arm,sev){if(!PX.app||FXLOW||!B)return;const[x,y]=center(t.c,t.r),cy=y-HS*.45,k=HS/16;
  pxPart({x,y:cy,life:160+sev*180,a:.75,s0:.5*k,s1:(.8+sev*.8)*k,tint:sev>.9?0xffe0b0:0xff9a50});
  const ns=Math.min(30,(arm?6+Math.round(arm/2):3)+Math.round(sev*10));
  for(let i=0;i<ns;i++){const a=Math.random()*6.28,sp=(.08+Math.random()*.22)*k;pxPart({tex:PX.tSpark,streak:1,x,y:cy,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp-.06*k,g:.0004*k,drag:.995,life:260+Math.random()*320,a:1,s0:.2*k,s1:.05*k,tint:arm&&Math.random()<.6?0xfff0c0:0xffa040})}
  if(sev>=.55)for(let i=0;i<8;i++){pxPart({x:x+(Math.random()-.5)*HS*.6,y:cy+(Math.random()-.5)*HS*.4,vx:(Math.random()-.5)*.02*k,vy:-(.02+Math.random()*.03)*k,life:900+Math.random()*600,a:.9,s0:.12*k,s1:.03*k,tint:0xff7020})}}
/** Gefallener: Glut steigt auf, dunkler Rauch. */
function pxFall(t){if(!PX.app||FXLOW||!B)return;const[x,y]=center(t.c,t.r),k=HS/16;
  for(let i=0;i<5;i++)pxPart({tex:PX.tSmoke,layer:PX.smokeL,x:x+(Math.random()-.5)*HS*.8,y:y+HS*.1,vx:(Math.random()-.5)*.01*k,vy:-(.008+Math.random()*.01)*k,life:1400+Math.random()*700,a:.35,s0:.25*k,s1:.7*k,tint:0x8a7a68});
  for(let i=0;i<16;i++)pxPart({x:x+(Math.random()-.5)*HS*.9,y:y-HS*.2+(Math.random()-.5)*HS*.5,vx:(Math.random()-.5)*.03*k,vy:-(.02+Math.random()*.05)*k,drag:.998,life:900+Math.random()*900,a:1,s0:.14*k,s1:.02*k,tint:Math.random()<.5?0xff6a1a:0xffb050})}
function pxSync(){const c=PX.app.canvas;if(c.parentElement!==cv.parentElement||c.previousSibling!==cv)cv.after(c);
  const W=cv.clientWidth,H=cv.clientHeight;if(W&&H&&(W!==PX.w||H!==PX.h)){PX.app.renderer.resize(W,H);PX.w=W;PX.h=H}
  const abs=cv.style.position==='absolute',st=c.style;st.position='absolute';st.pointerEvents='none';st.zIndex='2';st.mixBlendMode='screen';
  const L=abs?(cv.style.left||'0'):cv.offsetLeft+'px',T=abs?(cv.style.top||'0'):cv.offsetTop+'px',TF=abs?cv.style.transform:'';
  if(st.left!==L)st.left=L;if(st.top!==T)st.top=T;if(st.transform!==TF){st.transform=TF;st.transformOrigin='0 0'}}
function pxTick(dt){const on=B&&!FXLOW&&!$('view-battle').hidden;const c=PX.app.canvas;
  if(!on){c.style.display='none';PX.app.stop();return}c.style.display='';dt=Math.min(dt,50);pxSync();
  const now=performance.now(),W=PX.w,H=PX.h,k=HS/16;
  // Bildwackeln wie die Grundebene
  if(B.shake){const q=(now-B.shake.t0)/(B.shake.dur||250);const m=q<1?B.shake.mag*(1-q)*(1-q):0;PX.app.stage.position.set((Math.random()-.5)*m*2,(Math.random()-.5)*m*2)}else PX.app.stage.position.set(0,0);
  // Licht unter dem Kämpfer am Zug
  const u=active();if(u&&!u.dead&&!B.setup){const[x,y]=unitPos(u,now);PX.light.position.set(x,y+HS*.2);PX.light.scale.set(HS*3.6/64,HS*2.2/64);
    PX.light.tint=u.side==='p'?0xffa45a:0xff5a3a;PX.light.alpha+=((.3+.07*Math.sin(now/260))-PX.light.alpha)*.15}else PX.light.alpha*=.9;
  for(const s of PX.fog){s._x+=s._v*dt*k;const sw=s.width/2;if(s._x>W+sw)s._x=-sw;if(s._x<-sw)s._x=W+sw;s.position.set(s._x,s._y+Math.sin(now/3000+s._x*.01)*HS*.2)}
  for(const e of PX.embers){e.life+=dt;e.y-=e.v*dt*k;e.x+=Math.sin(now/700+e.ph)*.25*k;if(e.y<-10)pxEmber(e,false);
    e.sp.position.set(e.x,e.y);e.sp.scale.set(e.s);e.sp.alpha=clamp(e.life/600,0,1)*(.45+.35*Math.sin(now/180+e.ph))*clamp(e.y/(H*.35),0,1)}
  // Geschoss zieht eine glühende Spur
  if(B.proj&&Math.random()<.9){const P=B.proj,q=clamp((now-P.t0)/P.dur,0,1),arc=P.kind==='bolt'?HS*.25:P.kind==='stone'?HS*.5:HS*.8;
    const x=P.from[0]+(P.to[0]-P.from[0])*q,y=P.from[1]+(P.to[1]-P.from[1])*q-Math.sin(q*Math.PI)*arc;pxPart({x,y,life:260,a:.55,s0:.09*k,s1:.02*k,tint:0xffb060})}
  for(let i=PX.parts.length-1;i>=0;i--){const p=PX.parts[i];p.t+=dt;if(p.t>=p.life){p.sp.visible=false;PX.pool.push(p.sp);PX.parts.splice(i,1);continue}
    p.vx*=Math.pow(p.drag,dt);p.vy=p.vy*Math.pow(p.drag,dt)+p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;const f=p.t/p.life,s=p.s0+(p.s1-p.s0)*f;
    p.sp.position.set(p.x,p.y);p.sp.alpha=p.a*(1-f*f);if(p.streak){p.sp.rotation=Math.atan2(p.vy,p.vx);p.sp.scale.set(s*1.6,s*.6)}else p.sp.scale.set(s)}}
function pxStart(){if(FXLOW)return;if(!PX.app){pxInit().then(()=>{if(PX.app&&B){pxScene();PX.app.start()}});return}pxScene();PX.app.start()}

/* ---------- Anbindung ans Spiel ---------- */
const doAttack__42_vor=doAttack;
function doAttack__42(a,t,abil){try{const w=WEAPONS[a.weapon];if(w&&w.ranged){const k=projKind(w,a);snd(k==='bolt'?'armbrust':k==='stone'?'hieb':'bogen')}else setTimeout(()=>snd('hieb'),D(110))}catch(e){}return doAttack__42_vor.apply(this,arguments)}
doAttack=doAttack__42;
const fxHit__42_vor=fxHit;
function fxHit__42(t,hp,arm,sev){const r=fxHit__42_vor.apply(this,arguments);try{if(sev==null)sev=hitSev(t,hp,arm);snd('treffer',{vol:.55+Math.min(.45,sev*.45)});if(arm)snd('ruestung',{vol:clamp(.35+arm/30,.35,1)});if(sevTier(sev)===3)snd('wucht');pxHit(t,hp,arm,sev)}catch(e){}return r}
fxHit=fxHit__42;
const fxMiss__42_vor=fxMiss;
function fxMiss__42(a,t,w){const r=fxMiss__42_vor.apply(this,arguments);try{if(!w.ranged&&/schild/.test(lookW(t.weapon)||''))snd('block')}catch(e){}return r}
fxMiss=fxMiss__42;
const onFall__42_vor=onFall;
function onFall__42(t,a){const r=onFall__42_vor.apply(this,arguments);try{setTimeout(()=>snd('fall'),D(120));pxFall(t)}catch(e){}return r}
onFall=onFall__42;
const moveAlong__42_vor=moveAlong;
function moveAlong__42(u,path){try{const n=Math.min(6,path.length);for(let i=0;i<n;i++)setTimeout(()=>snd('schritt',{gap:60}),D(125)*i+D(40))}catch(e){}return moveAlong__42_vor.apply(this,arguments)}
moveAlong=moveAlong__42;
const startBattle__42e_vor=startBattle;
function startBattle__42e(){const r=startBattle__42e_vor.apply(this,arguments);try{snd('horn');windOn(true);pxStart()}catch(e){}return r}
startBattle=startBattle__42e;
const beginFight__42b_vor=beginFight;
function beginFight__42b(){const had=B&&B.setup;const r=beginFight__42b_vor.apply(this,arguments);if(had&&B&&!B.setup)banner('Zum Gefecht!',B.contract&&B.contract.title||'',true);return r}
beginFight=beginFight__42b;
const startRound__42_vor=startRound;
function startRound__42(){const r=startRound__42_vor.apply(this,arguments);try{if(B&&B.round>1){snd('trommel');banner('Runde '+B.round)}}catch(e){}return r}
startRound=startRound__42;
const finishBattle__42b_vor=finishBattle;
function finishBattle__42b(outcome){windOn(false);const r=finishBattle__42b_vor.apply(this,arguments);try{snd(outcome==='win'?'sieg':'niederlage',{rate:1})}catch(e){}return r}
finishBattle=finishBattle__42b;
const gainXp__42_vor=gainXp;
function gainXp__42(m){const l0=m&&m.lvl;const r=gainXp__42_vor.apply(this,arguments);if(m&&m.lvl>l0&&performance.now()-GL.lvlT>1500){GL.lvlT=performance.now();setTimeout(()=>snd('stufe',{rate:1}),900)}return r}
gainXp=gainXp__42;
$('b-fx').addEventListener('click',()=>{if(FXLOW){if(PX.app){PX.app.stop();PX.app.canvas.style.display='none'}}else if(B)pxStart()});
(function(){const h=document.querySelector('#view-battle .bhead > span');if(!h)return;const b=document.createElement('button');b.className='small';b.id='b-ton';b.type='button';b.title='Klang an oder aus';
  b.textContent=GL.on?'♪':'♪ ✕';b.onclick=()=>setTon(!GL.on);const fx=$('b-fx');if(fx)fx.after(b);else h.appendChild(b)})();
const slotsHTML__42b_vor=slotsHTML;
function slotsHTML__42b(){return slotsHTML__42b_vor.apply(this,arguments)+`<label class="card-row" style="gap:.6rem;justify-content:flex-start;cursor:pointer"><input type="checkbox" id="opt-ton" ${GL.on?'checked':''}><span>Klang und Geräusche</span></label>`}
slotsHTML=slotsHTML__42b;
const slotsWire__42b_vor=slotsWire;
function slotsWire__42b(){const r=slotsWire__42b_vor.apply(this,arguments);const c=$('opt-ton');if(c)c.onchange=()=>setTon(c.checked);return r}
slotsWire=slotsWire__42b;

window.__game={get S(){return S},get B(){return B},startBattle:c=>startBattle({...c,noSetup:c.noSetup!==false}),beginFight,setupClick,endTurn,playerAct,finishBattle,travel,showView,runEvent,startCrisis,lairBattle,giveLegendary};
