// Test v70: Weiter-Fluss (js/63). Start: node dev/weiter-fluss.test.js [ordner-fuer-bilder]
const { chromium, devices } = require('playwright');const path=require('path'),http=require('http'),fs=require('fs');
const ROOT=path.resolve(__dirname,'..');const OUT=process.argv[2]||path.join(ROOT,'production/qa/evidence/v70');
function serve(){const s=http.createServer((q,r)=>{let p=decodeURIComponent(q.url.split('?')[0]);if(p==='/')p='/index.html';const f=path.join(ROOT,p);if(!f.startsWith(ROOT)||!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':{'.html':'text/html','.js':'text/javascript','.webp':'image/webp','.png':'image/png'}[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)});return new Promise(r=>s.listen(0,()=>r(s)))}
(async()=>{const srv=await serve();const br=await chromium.launch();let bad=0;
 for(const [label,opts] of [['desktop',{viewport:{width:1400,height:900},deviceScaleFactor:1}],['handy',{...devices['Pixel 7']}]]){
  const ctx=await br.newContext(opts);const pg=await ctx.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));
  await pg.goto(`http://localhost:${srv.address().port}/index.html`);await pg.waitForTimeout(1500);
  const r=await pg.evaluate(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));SPEED=400;newGame();showView('world');
   S.roster.push(makeMerc('waechter',{lvl:4}),makeMerc('dieb',{lvl:4}));S.roster.forEach(m=>{m.deployed=true;m.hp=m.maxHp||m.hp});S.towns.slice(0,4).forEach(t=>reveal(t.c,t.r,1));
   startBattle({tpl:1,tier:1,biome:'ebene',reward:300,title:'Test',place:'Eschenrode'});await w(50);if(B.setup)beginFight();
   const t0=Date.now();while(B&&!B.over&&Date.now()-t0<60000){const u=B.order[B.idx];if(u&&!u.dead&&u.side==='p'&&!B.busy)await runAI(u);await w(20)}await w(2600);
   {const o0=!!document.getElementById('ov-weiter');window.OHNE=!o0;const T=S.towns.find(t=>wtile(t.c,t.r).v&&!(t.c===S.party.c&&t.r===S.party.r));S.active={title:'Probe',text:'',reward:1,target:{c:T.c,r:T.r},foes:[]};wfSiegKnopf()}
   const d=document.querySelector('#overlay-root .dialog');const o={h:d&&d.querySelector('h2').textContent};const b=document.getElementById('ov-weiter');
   o.btn=!!b&&b.offsetParent!==null;o.txt=b?b.textContent:'';o.back=!!document.getElementById('ov-back');o.ziel=wfZiel();o.party=S.party;o.ohne=window.OHNE;o.bover=!!(B&&B.over);return o});
  if(OUT)await pg.screenshot({path:path.join(OUT,`weiter-fluss-${label}-sieg.png`)});
  const r2=await pg.evaluate(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));const p0=JSON.stringify(S.party);const b=document.getElementById('ov-weiter');if(!b)return{skip:true};
   SPEED=1;b.click();await w(400);const o={overlay:!!document.getElementById('ov-back'),h2:(document.querySelector('#overlay-root h2')||{}).textContent,moving:!!W.moving,moved:JSON.stringify(S.party)!==p0,world:!document.getElementById('view-world').hidden};
   for(let i=0;i<200&&W.moving;i++)await w(50);return o});
  // Tempo 8×
  const r3=await pg.evaluate(()=>{SPEED=4;const b=document.getElementById('b-speed');b.click();const a=SPEED,t=b.textContent;b.click();
   return{a,t,b:SPEED,ls:localStorage.getItem('soldundstahl-speed')}});
  // Kunde aus dem Land auf Reisen als Einblendung
  const r4=await pg.evaluate(async()=>{closeOverlay();S.news={title:'Probe-Kunde',text:'Ein Bote bringt Nachricht.'};W.moving=true;await showNews();W.moving=false;
   return{overlay:!!document.querySelector('#overlay-root .dialog'),toast:!!document.querySelector('.wf-toast'),chron:(S.log[0]||'').includes('Probe-Kunde')}});
  if(OUT)await pg.screenshot({path:path.join(OUT,`weiter-fluss-${label}-kunde.png`)});
  const ok=r.h&&/Sieg/.test(r.h)?(r.ohne&&r.btn&&r.back&&!r2.overlay&&(r2.moving||r2.moved)&&r2.world):true;
  const ok3=r3.a===8&&/8×/.test(r3.t)&&r3.b===1&&r3.ls==='1';const ok4=!r4.overlay&&r4.toast&&r4.chron;
  const all=ok&&ok3&&ok4&&!errs.length&&/Sieg/.test(r.h||'');if(!all)bad++;
  console.log(all?'OK ':'!! ',label,JSON.stringify(r),JSON.stringify(r2),JSON.stringify(r3),JSON.stringify(r4),errs.join(' | '));await ctx.close()}
 await br.close();srv.close();console.log(bad?`ERGEBNIS: ${bad} Probleme`:'ERGEBNIS: keine Fehler gefunden');process.exit(bad?1:0)})();
