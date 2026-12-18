// Test v70: Beuteglück (js/61) – Spannung beim Aufdecken, Beinahe, Glücksfaden, Kriegstruhe.
// Start: node dev/beuteglueck.test.js [ordner-fuer-bilder]
const { chromium, devices } = require('playwright');const path=require('path'),http=require('http'),fs=require('fs');
const ROOT=path.resolve(__dirname,'..');const OUT=process.argv[2]||'';
function serve(){const s=http.createServer((q,r)=>{let p;try{p=decodeURIComponent(q.url.split('?')[0])}catch(e){r.writeHead(400);return r.end()}if(p==='/')p='/index.html';const f=path.join(ROOT,p);if((f!==ROOT&&!f.startsWith(ROOT+path.sep))||!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':{'.html':'text/html','.js':'text/javascript','.webp':'image/webp','.png':'image/png','.woff2':'font/woff2'}[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)});return new Promise(r=>s.listen(0,()=>r(s)))}
(async()=>{const srv=await serve();const br=await chromium.launch();let bad=0;if(OUT)fs.mkdirSync(OUT,{recursive:true});
 for(const [label,opts] of [['desktop',{viewport:{width:1400,height:900},deviceScaleFactor:1}],['handy',{...devices['Pixel 7'],deviceScaleFactor:1}]]){
  const ctx=await br.newContext(opts);const pg=await ctx.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));
  await pg.goto(`http://localhost:${srv.address().port}/index.html`);await pg.waitForTimeout(1500);
  // Sieg mit vorgegebener Beute auslösen (Gegner fallen sofort)
  await pg.evaluate(()=>{window.__sieg=async(beute,foes,tier)=>{const w=ms=>new Promise(r=>setTimeout(r,ms));try{closeOverlay()}catch(e){}B=null;
    const gc=goalCheck;goalCheck=function(){if(B&&B.over)S.stash.push(...beute.map(x=>Object.assign({},x)));return gc.apply(this,arguments)};
    startBattle({foes,tier:tier||0,biome:'ebene',reward:100,title:'Prüfung',place:'Eschenrode'});await w(50);if(B.setup)beginFight();await w(50);
    B.units.filter(u=>u.side!=='p').forEach(u=>{u.dead=true;u.hp=0});finishBattle('win');goalCheck=gc;await w(300)}});
  const r=await pg.evaluate(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));newGame();ensureStory();S.story.pro=true;S.story.dlg=null;try{closeOverlay()}catch(e){}
    showView('world');S.roster.forEach(m=>m.deployed=true);
    const o={};
    // Alter Spielstand ohne Feld: Standardwerte
    delete S.bg61;o.alt=JSON.stringify(bgState());
    // 1) Glücksfaden an der Obergrenze, keine Truhe (hebt die erste Glefe, die zweite bleibt für „Beinahe!“)
    const T0=JSON.stringify(BG61.truhe.chance);BG61.truhe.chance=[0];S.bg61.dry=BG61.fadenDecke-1;
    await __sieg([{t:'w',k:'glefe',q:1},{t:'w',k:'glefe',q:1},{t:'w',k:'speer'},{t:'w',k:'knueppel'}],['dieb','dieb']);
    let d=document.querySelector('#overlay-root .dialog');o.h=d.querySelector('h2').textContent;
    o.pity=B.bg61.pity;o.dryNach=S.bg61.dry;o.fadenVor=(d.querySelector('.bg-faden .bg-ft')||{}).textContent;
    o.karten=d.querySelectorAll('.fz-k').length;o.pityQ=FZ.loot[B.bg61.pity]&&FZ.loot[B.bg61.pity].q;
    // Spannung: Klick auf die Glefe (+1, gut) zittert erst, öffnet dann; „Beinahe!“ ist ehrlich (Wert 1375 < 1500)
    const gi=FZ.loot.findIndex(x=>x.k==='glefe'&&x.q===1);const gk=d.querySelector(`.fz-k[data-fz="${gi}"]`);
    gk.click();o.zittert=gk.classList.contains('bg-spann');o.sofortOffen=FZ.open[gi];await w(BG61.spannung[1]+600);
    const gk2=document.querySelector(`#overlay-root .fz-k[data-fz="${gi}"]`);o.offen=gk2.classList.contains('open');o.beinahe=(gk2.querySelector('.bg-knapp')||{}).textContent;
    // Glücksfaden-Karte aufdecken: Funken
    const pk=document.querySelector(`#overlay-root .fz-k[data-fz="${B.bg61.pity}"]`);pk.click();await w(BG61.spannung[2]+80);o.funken=document.querySelectorAll('#overlay-root .bg-f').length;await w(500);
    o.pityMarke=!!document.querySelector(`#overlay-root .fz-k[data-fz="${B.bg61.pity}"] .bg-faden-m`);
    document.querySelector('#overlay-root #fz-alle').click();await w(1600);
    d=document.querySelector('#overlay-root .dialog');o.alleOffen=d.querySelectorAll('.fz-k.open').length;o.fadenNach=(d.querySelector('.bg-faden .bg-ft')||{}).textContent;o.riss=!!d.querySelector('.bg-faden.riss');
    // 2) Danach ein Sieg ohne Meisterfund: Faden zählt weiter
    BG61.truhe.chance=[0];
    await __sieg([{t:'w',k:'knueppel'}],['dieb']);o.dry2=S.bg61.dry;document.querySelector('#overlay-root #fz-alle').click();await w(800);
    o.faden2=(document.querySelector('#overlay-root .bg-faden .bg-ft')||{}).textContent;
    // 3) Kriegstruhe nach hartem Sieg (Chance auf sicher gestellt)
    BG61.truhe.chance=[0,0,1];const leg0=BG61.truhe.leg;BG61.truhe.leg=1;S.bg61.seitTruhe=BG61.truhe.abstand;const L0=(S.legOwned||[]).length;
    await __sieg([{t:'w',k:'speer'},{t:'t',k:Object.keys(TRINKETS)[0]}],['soldat','soldat','soldat','soldat','soldat','soldat'],4);
    BG61.truhe.chance=JSON.parse(T0);BG61.truhe.leg=leg0;
    d=document.querySelector('#overlay-root .dialog');o.truhe=B.bg61.truhe.length;o.grund=(d.querySelector('.bg-grund')||{}).textContent;o.truheZu=d.querySelector('.bg-truhe:not(.offen)')!=null;
    o.legNeu=(S.legOwned||[]).length-L0;o.kisten=S.bg61.kisten;
    return o});
  if(OUT){await pg.evaluate(()=>{const t=document.querySelector('#overlay-root .bg-truhe');if(t)t.scrollIntoView({block:'start'})});await pg.waitForTimeout(250);await pg.screenshot({path:path.join(OUT,`beuteglueck-truhe-zu-${label}.png`)})}
  // Truhe öffnen und Zittern im Bild festhalten
  const r2=await pg.evaluate(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));const o={};document.querySelector('#overlay-root .bg-kiste').click();await w(300);o.ruettel=!!document.querySelector('#overlay-root .bg-truhe.ruettel');return o});
  await pg.waitForTimeout(1500);
  if(OUT)await pg.screenshot({path:path.join(OUT,`beuteglueck-spannung-${label}.png`)});
  await pg.waitForTimeout(2000);
  const r3=await pg.evaluate(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));const d=document.querySelector('#overlay-root .dialog');const o={};
    o.offen=!!d.querySelector('.bg-truhe.offen');o.truheKarten=[...d.querySelectorAll('.bg-truhe .fz-k')].map(x=>x.className.match(/s\d/)[0]+(x.classList.contains('open')?'o':'c')).join(',');
    d.querySelector('#fz-alle').click();await w(1800);o.faden=(d.querySelector('.bg-faden .bg-ft')||{}).textContent;
    o.bad=/undefined|NaN/.test(document.querySelector('#overlay-root .dialog').innerText);o.sog=window.SOG_EXTRA();
    o.fehlerLog=(S.errLog||[]).filter(e=>/beuteglueck/.test(JSON.stringify(e))).length;return o});
  if(OUT){await pg.evaluate(()=>{const t=document.querySelector('#overlay-root .bg-truhe');if(t)t.scrollIntoView({block:'start'})});await pg.waitForTimeout(300);await pg.screenshot({path:path.join(OUT,`beuteglueck-offen-${label}.png`)})}
  const ok=r.h==='Sieg'&&r.pity>=0&&r.pityQ>=2&&r.dryNach===0&&/Deckt/.test(r.fadenVor||'')&&r.zittert&&!r.sofortOffen&&r.offen&&r.beinahe==='Beinahe!'&&r.funken>0&&r.pityMarke
    &&r.alleOffen===r.karten&&r.riss&&/Meisterstück/.test(r.fadenNach||'')&&r.dry2===1&&/1 Sieg ohne/.test(r.faden2||'')
    &&r.truhe===2&&r.truheZu&&/Gegner|Gefahr/.test(r.grund||'')&&r.legNeu===1&&r.kisten===1&&r2.ruettel&&r3.offen&&/s3o/.test(r3.truheKarten)&&/s2o/.test(r3.truheKarten)
    &&/Meisterfund/.test(r3.faden||'')&&!r3.bad&&r3.sog>=3&&!r3.fehlerLog&&!errs.length;if(!ok)bad++;
  console.log(ok?'OK ':'!! ',label,JSON.stringify(r),JSON.stringify(r2),JSON.stringify(r3),errs.join(' | '));await ctx.close()}
 await br.close();srv.close();console.log(bad?`ERGEBNIS: ${bad} Probleme`:'ERGEBNIS: keine Fehler gefunden');process.exit(bad?1:0)})();
