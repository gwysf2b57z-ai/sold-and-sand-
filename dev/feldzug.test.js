// Test v64 Teil A: Beute aufdecken, Beförderung, Porträtrahmen. Start: node dev/feldzug.test.js [ordner-fuer-bilder]
const { chromium, devices } = require('playwright');const path=require('path'),http=require('http'),fs=require('fs');
const ROOT=path.resolve(__dirname,'..');const OUT=process.argv[2]||'';
function serve(){const s=http.createServer((q,r)=>{let p;try{p=decodeURIComponent(q.url.split('?')[0])}catch(e){r.writeHead(400);return r.end()}if(p==='/')p='/index.html';const f=path.join(ROOT,p);if((f!==ROOT&&!f.startsWith(ROOT+path.sep))||!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':{'.html':'text/html','.js':'text/javascript','.webp':'image/webp','.png':'image/png'}[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)});return new Promise(r=>s.listen(0,()=>r(s)))}
(async()=>{const srv=await serve();const br=await chromium.launch();let bad=0;
 for(const [label,opts] of [['desktop',{viewport:{width:1400,height:900},deviceScaleFactor:2}],['handy',{...devices['Pixel 7']}]]){
  const ctx=await br.newContext(opts);const pg=await ctx.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));
  await pg.goto(`http://localhost:${srv.address().port}/index.html`);await pg.waitForTimeout(1500);
  const r=await pg.evaluate(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));SPEED=400;newGame();showView('world');
   S.roster.push(makeMerc('waechter',{lvl:3}),makeMerc('dieb',{lvl:9}));S.roster.forEach(m=>{m.deployed=true;m.xp=xpNeed(m.lvl)-5;delete m.rkSeen});
   const gc=goalCheck;goalCheck=function(){if(B&&B.over){S.stash.push({t:'w',k:'graukling'},{t:'a',k:'platte',q:2},{t:'t',k:'hasenpfote'},{t:'w',k:'speer'})}return gc.apply(this,arguments)};
   startBattle({tpl:1,tier:1,biome:'ebene',reward:300,title:'Test',place:'Eschenrode'});await w(50);if(B.setup)beginFight();
   const t0=Date.now();while(B&&!B.over&&Date.now()-t0<60000){const u=B.order[B.idx];if(u&&!u.dead&&u.side==='p'&&!B.busy)await runAI(u);await w(20)}await w(800);
   goalCheck=gc;
   const d=document.querySelector('#overlay-root .dialog');const o={h:d.querySelector('h2').textContent};
   o.karten=d.querySelectorAll('.fz-k').length;o.verdeckt=d.querySelectorAll('.fz-k:not(.open)').length;
   o.tile=([...d.querySelectorAll('.abk-t')].find(x=>x.querySelector('.k').textContent==='Beute')||{}).innerText;
   o.promo=[...d.querySelectorAll('.fz-p b')].map(x=>x.textContent);o.ro=S.roster.map(m=>m.lvl+'/'+m.rkSeen+'/'+m.deployed);o.fallen=d.innerText.match(/Gefallen[^\n]*\n[^\n]*/);
   const k=d.querySelector('.fz-k');k&&k.click();await w(700);o.nachKlick=document.querySelectorAll('#overlay-root .fz-k.open').length;
   const pts=d.querySelector('details.abk-pts');if(pts){pts.open=true;pts.dispatchEvent(new Event('toggle'));const b=pts.querySelector('[data-ppk]');b&&b.click();await w(400)}
   const d2=document.querySelector('#overlay-root .dialog');o.nachNeuzeichnen=d2.querySelectorAll('.fz-k.open').length;o.promo2=d2.querySelectorAll('.fz-p').length;
   const alle=d2.querySelector('#fz-alle');alle&&alle.click();await w(1500);o.alleOffen=document.querySelectorAll('#overlay-root .fz-k.open').length;o.dbg=[...document.querySelectorAll('#overlay-root .fz-k')].map(x=>x.dataset.fz+(x.classList.contains('open')?'o':'c')).join(',')+'|'+JSON.stringify(FZ.open);
   o.bad=/undefined|NaN/.test(document.querySelector('#overlay-root .dialog').innerText);
   o.sel=[...document.querySelectorAll('#overlay-root .fz-k')].map(x=>x.className.split(' ')[1]);
   return o});
  await pg.evaluate(()=>{const p=document.querySelector('#overlay-root details.abk-pts');if(p)p.open=false;document.querySelectorAll('#overlay-root *').forEach(e=>{if(e.scrollTop)e.scrollTop=0})});
  if(OUT)await pg.screenshot({path:path.join(OUT,`feldzug-beute-${label}.png`)});
  // Charakterbogen mit Rahmen
  const cs=await pg.evaluate(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));closeOverlay();showView('camp');await w(300);const m=S.roster.find(x=>x.lvl>=10)||S.roster[S.roster.length-1];
   campSel=m.id;renderCamp();await w(400);const rg=document.querySelector('.fz-rang');const imgs=[...document.querySelectorAll('img.pt')].map(i=>i.className);return{rang:rg&&rg.textContent,imgs:imgs.slice(0,4),lvl:m.lvl}});
  if(OUT)await pg.screenshot({path:path.join(OUT,`feldzug-rahmen-${label}.png`)});
  const ok=r.karten>=4&&r.verdeckt===r.karten&&/verdeckt/.test(r.tile||'')&&r.nachKlick===1&&r.nachNeuzeichnen>=1&&r.alleOffen===r.karten&&!r.bad&&r.promo.length>=1&&cs.rang!=='Frischling'&&cs.imgs.length>0&&cs.imgs.every(c=>/\brg-(eisen|bronze|silber|gold|glut)\b/.test(c))&&!errs.length;if(!ok)bad++;
  console.log(ok?'OK ':'!! ',label,JSON.stringify(r),JSON.stringify(cs),errs.join(' | '));await ctx.close()}
 await br.close();srv.close();console.log(bad?`ERGEBNIS: ${bad} Probleme`:'ERGEBNIS: keine Fehler gefunden');process.exit(bad?1:0)})();
