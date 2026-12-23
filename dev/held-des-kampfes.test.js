// Test v72: Held des Kampfes (js/82). Start: node dev/held-des-kampfes.test.js [ordner-fuer-bilder]
const { chromium, devices } = require('playwright');const path=require('path'),http=require('http'),fs=require('fs');
const ROOT=path.resolve(__dirname,'..');const OUT=process.argv[2]||'';
function serve(){const s=http.createServer((q,r)=>{let p=decodeURIComponent(q.url.split('?')[0]);if(p==='/')p='/index.html';const f=path.join(ROOT,p);if(!f.startsWith(ROOT)||!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':{'.html':'text/html','.js':'text/javascript','.webp':'image/webp','.png':'image/png'}[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)});return new Promise(r=>s.listen(0,()=>r(s)))}
(async()=>{const srv=await serve();const br=await chromium.launch();let bad=0;
 for(const [label,opts] of [['desktop',{viewport:{width:1400,height:900}}],['handy',{...devices['Pixel 7']}]]){
  const ctx=await br.newContext(opts);const pg=await ctx.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));
  await pg.goto(`http://localhost:${srv.address().port}/index.html`);await pg.waitForTimeout(1500);
  const r=await pg.evaluate(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));SPEED=400;
   for(let versuch=0;versuch<4;versuch++){closeOverlay();newGame();showView('world');
    S.roster.push(makeMerc('waechter',{lvl:5}),makeMerc('dieb',{lvl:5}),makeMerc('waechter',{lvl:4}));S.roster.forEach(m=>{m.deployed=true});
    const r0=S.renown||0;startBattle({tpl:1,tier:1,biome:'ebene',reward:300,title:'Test',place:'Eschenrode'});await w(50);if(B.setup)beginFight();
    const t0=Date.now();while(B&&!B.over&&Date.now()-t0<60000){const u=B.order[B.idx];if(u&&!u.dead&&u.side==='p'&&!B.busy)await runAI(u);await w(20)}await w(900);
    const d=document.querySelector('#overlay-root .dialog');if(!d||d.querySelector('h2').textContent.trim()!=='Sieg')continue;
    const c=d.querySelector('.h82-card');const o={card:!!c,tiles:d.querySelectorAll('.abk-sum .abk-t').length,afterSum:!!(c&&c.closest('details.abk-more'))/* seit v97 im Bericht */,
     titel:c?c.querySelector('.h82-t b').textContent:'',pic:c?!!c.querySelector('.h82-pic img')||c.querySelector('.h82-pic').textContent.length===1:false,
     bad:/undefined|NaN/.test(d.innerText),ruhm:(S.renown||0)-r0,sx:typeof SOG_EXTRA==='function'?SOG_EXTRA():0};
    const m=H82.last&&S.roster.find(x=>x.id===H82.last.id);o.held=m?m.held82:0;o.sheet=m?/h82-n">1</.test(sheetHTML(m,true)):false;
    /* Neuaufbau des Overlays (z. B. Punkte vergeben) darf die Karte nicht doppeln oder verlieren */
    o.einmal=document.querySelectorAll('#overlay-root .h82-card').length===1;
    return o}
   return {sieg:false}});
  if(OUT&&r.card){await pg.evaluate(()=>{document.querySelector('#overlay-root details.abk-more').open=true});const el=await pg.$('#overlay-root .h82-card');await el.scrollIntoViewIfNeeded();await el.screenshot({path:path.join(OUT,`held-des-kampfes-${label}.png`)})}
  const ok=r.card&&r.tiles===4&&r.afterSum&&r.titel&&r.pic&&!r.bad&&r.ruhm>=1&&r.held===1&&r.sheet&&r.einmal&&r.sx>=1&&!errs.length;if(!ok)bad++;
  console.log(ok?'OK ':'!! ',label,JSON.stringify(r),errs.join(' | '));await ctx.close()}
 await br.close();srv.close();console.log(bad?`ERGEBNIS: ${bad} Probleme`:'ERGEBNIS: keine Fehler gefunden');process.exit(bad?1:0)})();
