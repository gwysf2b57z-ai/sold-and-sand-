// Test v70: Kampf-Wucht (js/62). Start: node dev/kampfwucht.test.js [ordner-fuer-bilder]
// Prüft Serien-Ausruf, glühende Schadenszahl, „Mit knapper Not!“, Sieg mit Zeitlupe, Ruck-Schalter und dass bei SPEED=400 nichts eingeblendet wird.
const { chromium, devices } = require('playwright');const path=require('path'),http=require('http'),fs=require('fs');
const ROOT=path.resolve(__dirname,'..');const OUT=process.argv[2]||'';if(OUT)fs.mkdirSync(OUT,{recursive:true});
function serve(){const s=http.createServer((q,r)=>{let p;try{p=decodeURIComponent(q.url.split('?')[0])}catch(e){r.writeHead(400);return r.end()}if(p==='/')p='/index.html';const f=path.join(ROOT,p);if((f!==ROOT&&!f.startsWith(ROOT+path.sep))||!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':{'.html':'text/html','.js':'text/javascript','.webp':'image/webp','.woff2':'font/woff2','.css':'text/css'}[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)});return new Promise(r=>s.listen(0,()=>r(s)))}
(async()=>{const srv=await serve();const br=await chromium.launch();let bad=0;
 for(const [label,opts] of [['desktop',{viewport:{width:1400,height:900},deviceScaleFactor:1}],['handy',{...devices['Pixel 7'],deviceScaleFactor:1}]]){
  const ctx=await br.newContext(opts);const pg=await ctx.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));
  await pg.goto(`http://localhost:${srv.address().port}/index.html`);await pg.waitForTimeout(1500);
  const shot=async n=>{if(OUT)await pg.screenshot({path:path.join(OUT,`kampfwucht-${label}-${n}.png`)})};
  // Aufbau: Kampf mit vier Gegnern, Zufall fest (alles trifft)
  await pg.evaluate(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));SPEED=1;try{localStorage.removeItem('soldundstahl-ruck')}catch(e){}
    newGame();ensureStory&&ensureStory();if(S.story){S.story.pro=true;S.story.dlg=null}try{closeOverlay()}catch(e){}
    S.roster.forEach(m=>{m.deployed=true});showView('battle');startBattle({tpl:0,tier:0,biome:'ebene',reward:50,title:'Probe der Wucht'});await w(50);if(B.setup)beginFight();await w(300);
    window.__rnd=Math.random;Math.random=()=>0;
    const lebend=()=>B.units.filter(u=>team(u)!=='p'&&!u.dead);const c0=lebend()[0];for(let i=0;lebend().length<4&&i<6;i++)B.units.push({...c0,name:c0.name+' '+B.units.length,dead:false});
    window.__a=B.units.find(u=>u.side==='p'&&!u.dead);window.__a.weapon='langschwert'});
  const o={};
  // 1) Serie: zwei Gegner hintereinander
  await pg.evaluate(async()=>{const es=B.units.filter(u=>team(u)!=='p'&&!u.dead);es[0].hp=1;es[1].hp=1;await doAttack(__a,es[0]);doAttack(__a,es[1])});
  await pg.waitForTimeout(650);o.serie=await pg.evaluate(()=>{const e=document.querySelector('.kw-ruf.serie');return e?e.textContent:''});await shot('serie');
  await pg.waitForTimeout(1400);
  // 2) Vernichtender Treffer: glühende Zahl, Ruck an (Standard)
  await pg.evaluate(()=>{const t=B.units.find(u=>team(u)!=='p'&&!u.dead);t.hpMax=60;t.hp=300;t.armor=0;window.__t=t;doAttack(__a,t)});
  o.glut=await pg.evaluate(async()=>{const t0=performance.now();while(!KW.zahl.length&&performance.now()-t0<1500)await new Promise(r=>setTimeout(r,20));return KW.zahl.length});await pg.waitForTimeout(60);await shot('glut');
  await pg.waitForTimeout(1200);
  // 3) Ruck aus: fxHit hinterlässt kein Wackeln
  o.ruckAus=await pg.evaluate(()=>{kwRuckSetzen(false);fxHit(__t,40,0,1.3);const r=!B.shake&&!B.punch;kwRuckSetzen(true);fxHit(__t,40,0,1.3);return r&&!!B.shake});
  // 4) Mit knapper Not
  await pg.evaluate(()=>{const e=B.units.find(u=>team(u)!=='p'&&!u.dead);e.weapon='knueppel';__a.hpMax=200;__a.hp=40;__a.armor=0;doAttack(e,__a)});
  await pg.waitForTimeout(1300);o.knapp=await pg.evaluate(()=>{const e=document.querySelector('.kw-ruf.knapp');return e?e.textContent:''});o.aHp=await pg.evaluate(()=>__a.hp);await shot('knapp');
  await pg.waitForTimeout(900);
  // 5) Letzter Gegner fällt: Sieg, Zeitlupe
  await pg.evaluate(()=>{const es=B.units.filter(u=>team(u)!=='p'&&!u.dead);es.slice(1).forEach(u=>{u.dead=true;u.hp=0;u.fled=true});es[0].hp=1;es[0].armor=0;__a.hp=__a.hpMax;
    doAttack(__a,es[0]).then(()=>checkEnd())});
  await pg.waitForSelector('.kw-ruf.sieg',{timeout:2500}).catch(()=>{});await pg.waitForTimeout(250);o.sieg=await pg.evaluate(()=>{const e=document.querySelector('.kw-ruf.sieg');return e?e.textContent:''});o.slow=await pg.evaluate(()=>!!KW.slow);await shot('sieg');
  await pg.waitForTimeout(1500);o.over=await pg.evaluate(()=>!!(B&&B.over));
  // 6) Bot-Tempo: keine Einblendung, kein Hängen
  o.bot=await pg.evaluate(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));try{closeOverlay()}catch(e){}document.querySelectorAll('.kw-ruf').forEach(e=>e.remove());
    SPEED=400;showView('battle');startBattle({tpl:0,tier:0,biome:'ebene',reward:50,title:'Bot'});await w(30);if(B.setup)beginFight();await w(50);
    const a=B.units.find(u=>u.side==='p'&&!u.dead),es=B.units.filter(u=>team(u)!=='p'&&!u.dead);es.forEach(u=>u.hp=1);const t0=performance.now();
    for(const e of es.slice(0,2))await doAttack(a,e);const ms=performance.now()-t0;const n=document.querySelectorAll('.kw-ruf,.kw-dunkel').length;
    // Vergleich: dieselben Schläge ohne Teil 62
    const t1=performance.now();for(const e of es.slice(2))await doAttack__62_vor(a,e);const ohne=performance.now()-t1;checkEnd();Math.random=__rnd;SPEED=1;return{n,ms:Math.round(ms),ohne:Math.round(ohne),n2:es.length}});
  const ok=/Doppelschlag/.test(o.serie)&&o.glut>0&&o.ruckAus&&/knapper Not/.test(o.knapp)&&/Sieg/.test(o.sieg)&&o.slow&&o.over&&o.bot.n===0&&o.bot.ms<Math.max(300,o.bot.ohne*3)&&!errs.length;if(!ok)bad++;
  console.log(ok?'OK ':'!! ',label,JSON.stringify(o),errs.join(' | '));await ctx.close()}
 await br.close();srv.close();console.log(bad?`ERGEBNIS: ${bad} Probleme`:'ERGEBNIS: keine Fehler gefunden');process.exit(bad?1:0)})();
