'use strict';
/* Sold und Stahl – große Weltkarte am Handy (Teil 308)
   Die Karte füllt den Bildschirm zwischen Kopfzeile und unterer Leiste. Alles andere liegt in einem Blatt, das von unten
   kommt: zugeklappt zeigt es nur, was hier und jetzt zählt, aufgezogen den ganzen Rest.
   Klassen: .karte-gross (body), .wblatt, .wblatt-griff, .wblatt-ziel, .offen. Ab 701 px Breite bleibt alles beim Alten. */

/** Stellschrauben (große Karte). */
const WK308={breite:700,offenAnteil:.74,wisch:28,minimapOben:44};
const wk308=()=>innerWidth<=WK308.breite&&!(B&&!B.over&&!$('view-battle').hidden);
const wkBlatt308=()=>{const p=$('wpanel');return p&&wk308()?(W.blattH||150):0};

const resizeWorld__308_vor=resizeWorld;
function resizeWorld__308(){const an=wk308();document.body.classList.toggle('karte-gross',an&&!$('view-world').hidden);W.mmY=an?WK308.minimapOben:null;
  const wrap=$('wmap-wrap'),kopf=document.querySelector('header.top');wrap.style.top=an&&kopf&&!$('view-world').hidden?Math.round(kopf.getBoundingClientRect().bottom)+'px':'';
  const r=resizeWorld__308_vor.apply(this,arguments);if(!an)return r;
  const cvw=$('wmap'),w=wrap.clientWidth,h=wrap.clientHeight;if(w<=0||h<200)return r;const dpr=window.devicePixelRatio||1;
  cvw.style.width=w+'px';cvw.style.height=h+'px';cvw.width=Math.round(w*dpr);cvw.height=Math.round(h*dpr);cvw.getContext('2d').setTransform(dpr,0,0,dpr,0,0);return r}
resizeWorld=resizeWorld__308;

/* Die Kamera rechnet nur mit dem sichtbaren Teil über dem Blatt. */
const camTarget__308_vor=camTarget;
function camTarget__308(){const b=wkBlatt308();if(!b)return camTarget__308_vor.apply(this,arguments);
  const[px,py]=wcenter(S.party.c,S.party.r);return clampCam({x:px-wcv.clientWidth/2,y:py-(wcv.clientHeight-b)/2})}
camTarget=camTarget__308;
const clampCam__308_vor=clampCam;
function clampCam__308(c){const b=wkBlatt308();if(!b)return clampCam__308_vor.apply(this,arguments);
  const Wd=wcv.clientWidth,Hd=wcv.clientHeight-b,[ww,wh]=worldPx();return{x:ww<=Wd?(ww-Wd)/2:clamp(c.x,0,ww-Wd),y:wh<=Hd?(wh-Hd)/2:clamp(c.y,0,wh-Hd)}}
clampCam=clampCam__308;

/** Klappt das Blatt auf oder zu. */
function wkKlapp308(auf){const p=$('wpanel');if(!p)return;W.blattOffen=!!auf;p.classList.toggle('offen',!!auf);if(!auf)p.scrollTop=0;const g=p.querySelector('.wblatt-griff');if(g)g.setAttribute('aria-expanded',!!auf);wkMass308()}
/** Höhe des zugeklappten Blatts: Griff und erste Karte. */
function wkMass308(){const p=$('wpanel');if(!p||!wk308())return;const e=p.querySelector('.wblatt-kopf');if(!e)return;const h=Math.round(e.offsetTop+e.offsetHeight+6);W.blattH=h;p.style.setProperty('--wbh',h+'px')}

const renderWorld__308_vor=renderWorld;
function renderWorld__308(){const r=renderWorld__308_vor.apply(this,arguments);
  try{const p=$('wpanel');if(!p||$('view-world').hidden)return r;const an=wk308();p.classList.toggle('wblatt',an);if(!an)return r;
    const u=p.querySelector(':scope>.unitcard'),hov=W.hover&&!W.moving?u&&[...p.children].find(c=>c!==u&&c.classList.contains('card')&&c.querySelector(':scope>h3,:scope>.card-row>h3')&&!c.classList.contains('ziel-tafel')&&!c.querySelector(':scope>.label')&&!c.matches('.fz-tafel,.wbook')):null;
    const kopf=document.createElement('div');kopf.className='wblatt-kopf';
    if(hov){kopf.classList.add('wblatt-ziel');kopf.append(hov);const[c,q]=unkey(W.hover),t=wtile(c,q),a=document.createElement('div');a.className='actions';
      if(t.v&&W.path&&W.path.length){const b=document.createElement('button');b.className='primary';b.id='wk-los';b.textContent='Losreisen · '+fmtHours(pathHours(W.path));const ziel=W.hover;b.onclick=()=>{W.tap=null;travel(ziel)};a.append(b)}
      const z=document.createElement('button');z.id='wk-weg';z.textContent='Zurück';z.onclick=()=>{W.hover=null;W.tap=null;W.path=null;W.fokus=null;W.free=false;renderWorld()};a.append(z);kopf.append(a)}
    else if(u)kopf.append(u);
    const g=document.createElement('button');g.type='button';g.className='wblatt-griff';g.setAttribute('aria-label','Mehr zur Lage anzeigen');g.setAttribute('aria-expanded',!!W.blattOffen);g.onclick=()=>{if(W.wisch308){W.wisch308=0;return}wkKlapp308(!W.blattOffen)};
    p.prepend(g,kopf);p.classList.toggle('offen',!!W.blattOffen);wkMass308()}catch(e){errLog('grosse-karte',String(e&&e.stack||e).slice(0,250),'renderWorld')}
  return r}
renderWorld=renderWorld__308;

/* Wischen: am Griff oder Kopf nach oben öffnet, ganz oben im Blatt nach unten schließt. */
(function(){const p=$('wpanel');let y=null,top=0;
  p.addEventListener('touchstart',e=>{if(!wk308())return;y=e.touches[0].clientY;top=p.scrollTop},{passive:true});
  p.addEventListener('touchend',e=>{if(y==null)return;const d=e.changedTouches[0].clientY-y;y=null;if(!W.blattOffen&&d<-WK308.wisch||W.blattOffen&&d>WK308.wisch&&top<=0){W.wisch308=1;setTimeout(()=>{W.wisch308=0},350);wkKlapp308(d<0)}},{passive:true});
  // Tippen auf die Karte klappt das Blatt zu
  $('wmap').addEventListener('pointerdown',()=>{if(W.blattOffen&&wk308())wkKlapp308(false)})})();

const showView__308_vor=showView;
function showView__308(v){W.blattOffen=false;const r=showView__308_vor.apply(this,arguments);document.body.classList.toggle('karte-gross',v==='world'&&innerWidth<=WK308.breite);if(v==='world'&&wk308()){resizeWorld();W.cam=null}return r}
showView=showView__308;
addEventListener('resize',()=>{if(!$('view-world').hidden){resizeWorld();renderWorld()}});

(function(){const st=document.createElement('style');st.textContent=`
@media (max-width:${WK308.breite}px){
  body.karte-gross{overflow:hidden;overscroll-behavior:none}
  body.karte-gross #wmap-wrap{position:fixed;left:0;right:0;top:var(--toph,64px);bottom:calc(58px + env(safe-area-inset-bottom));padding:0;border:0;border-radius:0;box-shadow:none;overflow:hidden;z-index:1}
  body.karte-gross #wmap-wrap::after,body.karte-gross #wmap-wrap::before{display:none}
  body.karte-gross #view-world,body.karte-gross #view-world .battle{transform:none!important;animation:none!important}
  #wpanel.wblatt{position:fixed;left:0;right:0;bottom:calc(58px + env(safe-area-inset-bottom));z-index:20;margin:0;padding:0 12px;height:var(--wbh,150px);max-height:none;overflow:hidden;display:block;
    background:var(--panel);border-top:1px solid var(--line);border-radius:12px 12px 0 0;box-shadow:0 -8px 22px rgba(0,0,0,.55);transition:height .24s cubic-bezier(.2,.8,.3,1)}
  #wpanel.wblatt.offen{height:${WK308.offenAnteil*100}dvh;overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch}
  .wblatt>*{margin-bottom:.7rem}
  .wblatt-griff{all:unset;display:block;box-sizing:border-box;width:100%;height:22px;margin:0!important;position:sticky;top:0;z-index:3;cursor:pointer;background:var(--panel)}
  .wblatt-griff::before{content:"";display:block;width:44px;height:4px;border-radius:2px;margin:0 auto;position:relative;top:9px;background:var(--brass)}
  .wblatt-griff::after{content:"";position:absolute;inset:-10px 0 -6px}
  .wblatt-griff:focus-visible{outline:2px solid var(--brass);outline-offset:-3px}
  .wblatt-kopf{position:relative}
  .wblatt-kopf>.unitcard,.wblatt-kopf>.card{padding:.1rem 0 .4rem;margin:0;background:none;border:0;box-shadow:none}
  .wblatt-kopf>.unitcard::before,.wblatt-kopf>.unitcard::after,.wblatt-kopf>.card::before,.wblatt-kopf>.card::after{display:none}
  .wblatt-kopf .hint,.wblatt-kopf #w-camp{display:none}
  .wblatt-kopf p{margin:.1rem 0}
  .wblatt-kopf .actions{display:flex;flex-wrap:nowrap;gap:.5rem;margin:0 0 .3rem}
  .wblatt-kopf .actions button{flex:1 1 auto;min-height:44px;padding:.4rem .6rem}
  @media (prefers-reduced-motion:reduce){#wpanel.wblatt{transition:none}}
}`;document.head.appendChild(st)})();
