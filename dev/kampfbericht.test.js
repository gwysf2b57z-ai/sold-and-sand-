// Test v61.1: kompakter Kampfbericht. Start: node dev/kampfbericht.test.js [ordner-fuer-bilder]
const { chromium, devices } = require('playwright');const path=require('path'),http=require('http'),fs=require('fs');
const ROOT=path.resolve(__dirname,'..');const OUT=process.argv[2]||'';
function serve(){const s=http.createServer((q,r)=>{let p=decodeURIComponent(q.url.split('?')[0]);if(p==='/')p='/index.html';const f=path.join(ROOT,p);if(!f.startsWith(ROOT)||!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':{'.html':'text/html','.js':'text/javascript','.webp':'image/webp','.png':'image/png'}[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)});return new Promise(r=>s.listen(0,()=>r(s)))}
(async()=>{const srv=await serve();const br=await chromium.launch();let bad=0;
 for(const tier of [1,3])for(const [label,opts] of [['desktop',{viewport:{width:1400,height:900},deviceScaleFactor:2}],['handy',{...devices['Pixel 7']}]]){
  const ctx=await br.newContext(opts);const pg=await ctx.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));
  await pg.goto(`http://localhost:${srv.address().port}/index.html`);await pg.waitForTimeout(1500);
  const r=await pg.evaluate(async(tier)=>{const w=ms=>new Promise(r=>setTimeout(r,ms));SPEED=400;newGame();showView('world');
   S.roster.push(makeMerc('waechter',{lvl:3}),makeMerc('dieb',{lvl:2}));S.roster.forEach(m=>{m.deployed=true;m.xp=xpNeed(m.lvl)-5});
   startBattle({tpl:tier,tier,biome:'ebene',reward:300,title:'Test',place:'Eschenrode'});await w(50);if(B.setup)beginFight();
   const t0=Date.now();while(B&&!B.over&&Date.now()-t0<60000){const u=B.order[B.idx];if(u&&!u.dead&&u.side==='p'&&!B.busy)await runAI(u);await w(20)}await w(800);
   const d=document.querySelector('#overlay-root .dialog');const o={h:d.querySelector('h2').textContent,tiles:[...d.querySelectorAll('.abk-t')].map(t=>t.innerText.replace(/\s+/g,' ')),loose:[...d.children].filter(e=>e.matches('p:not(.muted),ul,.perks')).length,txt:d.innerText};
   o.bad=/undefined|NaN/.test(o.txt);const pts=d.querySelector('details.abk-pts');o.pts=!!pts;
   if(pts){pts.open=true;pts.dispatchEvent(new Event('toggle'));const b=pts.querySelector('[data-ppk]');const n0=pts.querySelectorAll('[data-ppk]').length;b&&b.click();await w(300);const p2=document.querySelector('#overlay-root details.abk-pts');const rows0=pts.querySelectorAll('.perks>div').length;o.ptsStillOpen=p2?p2.open:rows0<=1;o.pics=p2?p2.querySelectorAll('.abk-pr .abk-pic img,.abk-pr .abk-pic svg').length:0;o.rows=p2?p2.querySelectorAll('.perks>div').length:0;o.roles=p2?[...p2.querySelectorAll('.abk-role')].map(x=>x.textContent).join(' | '):'';o.ptsClicked=n0}
   return o},tier);
  if(OUT){await pg.evaluate(()=>{const d=document.querySelector('#overlay-root .dialog');if(d)d.scrollTop=0});await pg.screenshot({path:path.join(OUT,`kampfbericht-${label}-stufe${tier}.png`)});}
  if(tier===1){const lt=await pg.evaluate(()=>{closeOverlay();showOverlay('<h2>Sieg</h2><p class="muted">Probe</p><ul><li>Belohnung: +10 Gold</li></ul><p><span class="label">Beute ins Lager</span><br>A, B, C, D, E</p><button class="primary" id="ov-back">Zur Weltkarte</button>');const d=document.querySelector('#overlay-root .dialog');const t=d.textContent;const ok=(d.querySelector('details.abk-more')?.textContent||'').includes('A, B, C, D, E');const dbg=(d.querySelector('details.abk-more')||{}).textContent||d.innerHTML.slice(0,300);closeOverlay();return ok||dbg});
   if(lt!==true){bad++;console.log(lt);console.log('!!  Beute über 3 Stücke nicht vollständig im Bericht')}else console.log('OK  Beute über 3 Stücke vollständig im Bericht')}
  const ok=(!r.pts||r.pics===r.rows)&&r.tiles.length===4&&r.loose===0&&!r.bad&&(r.ptsStillOpen!==false)&&!errs.length;if(!ok)bad++;
  console.log(ok?'OK ':'!! ',label,r.h,JSON.stringify(r.tiles),'lose Abschnitte:',r.loose,'Punkte offen nach Klick:',r.ptsStillOpen,r.pts?'Bilder '+r.pics+'/'+r.rows:'',r.roles||'',errs.join(' | '));await ctx.close()}
 await br.close();srv.close();console.log(bad?`ERGEBNIS: ${bad} Probleme`:'ERGEBNIS: keine Fehler gefunden');process.exit(bad?1:0)})();
