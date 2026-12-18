// Test v69: Waffenbrüder und Lehrmeister (js/55). Start: node dev/bande.test.js [ordner-fuer-bilder]
const { chromium, devices } = require('playwright');const path=require('path'),http=require('http'),fs=require('fs');
const ROOT=path.resolve(__dirname,'..');const OUT=process.argv[2]||'';
function serve(){const s=http.createServer((q,r)=>{let p;try{p=decodeURIComponent(q.url.split('?')[0])}catch(e){r.writeHead(400);return r.end()}if(p==='/')p='/index.html';const f=path.join(ROOT,p);if((f!==ROOT&&!f.startsWith(ROOT+path.sep))||!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':{'.html':'text/html','.js':'text/javascript','.webp':'image/webp','.woff2':'font/woff2'}[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)});return new Promise(r=>s.listen(0,()=>r(s)))}
(async()=>{const srv=await serve();const br=await chromium.launch();let bad=0;
 for(const [label,opts] of [['desktop',{viewport:{width:1400,height:900},deviceScaleFactor:1}],['handy',{...devices['iPhone 13']}]]){
  const ctx=await br.newContext(opts);const pg=await ctx.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));
  await pg.goto(`http://localhost:${srv.address().port}/index.html`);await pg.waitForTimeout(1500);
  const a=await pg.evaluate(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));newGame();try{closeOverlay()}catch(e){}SPEED=400;
    const o={};const s=makeMerc('jaeger',{lvl:6,job:'schuetze',weapon:'kriegsbogen'});const n=makeMerc('waechter',{lvl:6,job:'schildtraeger',weapon:'schild'});S.roster=[s,n];s.deployed=n.deployed=true;
    // Kämpfe, bis die beiden oft genug nebeneinander standen
    for(let i=0;i<30&&!wbBruder(s);i++){S.roster.forEach(m=>{m.hp=m.hpMax;m.deployed=true});if(!S.roster.includes(s)||!S.roster.includes(n))break;
      startBattle({tpl:0,tier:0,biome:'ebene',reward:50,title:'Bande'});await w(20);beginFight();
      const t0=Date.now();while(B&&!B.over&&Date.now()-t0<30000){const u=B.order[B.idx];if(u&&!u.dead&&u.side==='p'&&!B.busy){
        // Nahkämpfer bleibt beim Schützen
        await runAI(u)}await w(10)}await w(100);try{closeOverlay()}catch(e){}B=null;showView('world')}
    if(!wbBruder(s))wbZaehle(s,n,WB.schwelle);
    o.brueder=S.wb55.paar[s.id]===n.id;o.art=wbArt(s,n);o.szene=!!(S.feuer&&S.feuer.log.some(g=>g.art==='bruder'));
    // Deckungsfeuer im Kampf
    for(const m of[s,n]){if(!S.roster.includes(m))S.roster.push(m);m.hp=m.hpMax;m.deployed=true}
    startBattle({tpl:0,tier:0,biome:'ebene',reward:50,title:'Bande'});await w(20);beginFight();for(const row of B.tiles)for(const t of row){t.t='gras';t.h=0}
    const us=B.units.find(u=>u.ref===s),un=B.units.find(u=>u.ref===n),e=B.units.find(u=>u.side==='e');B.units.forEach(u=>{if(u!==us&&u!==un&&u!==e){u.c=-5;u.r=-5}});
    us.c=0;us.r=3;e.c=4;e.r=3;const nb=neighbors(e.c,e.r).find(([c,r])=>r!==3);un.c=nb[0];un.r=nb[1];o.deckung=hitChance(us,e).mods.some(m=>/^Deckungsfeuer/.test(m[0]));B=null;showView('world');
    // Lehrmeister
    const v=makeMerc('soeldner',{lvl:12,job:'haudegen'});v.traits=['mutig'];const l=makeMerc('bauer',{lvl:2});l.traits=[];S.roster.push(v,l);l.deployed=false;v.deployed=true;
    o.kandidaten=lehrPaar56(l).map(x=>x.id).includes(v.id);
    campSel=l.id;sheetTab='werte';campTab='kompanie';showView('camp');await w(150);o.knopf=!!document.querySelector('[data-lehrw]');
    document.querySelector('[data-lehrw]').click();await w(150);document.querySelector(`[data-lehr="${v.id}"]`).click();await w(150);o.lehrer=l.lehrer55===v.id;
    const x0=l.xp,l0=l.lvl;gainXp(l,10,[]);o.doppelt=(l.lvl>l0)||l.xp-x0>=Math.round(10*traitMul(l,'xp')*(1+tfx(l,'xp'))*(1+lvlU('uebung')*.1))*2-1;
    const lx=l.xp,ll=l.lvl;gainXp(v,40,[]);o.bank=l.lvl>ll||l.xp>lx;
    for(let i=0;i<60&&l.lehrer55!=null;i++)gainXp(l,200,[]);o.fertig=l.lehrer55==null&&l.gelehrt55===v.id;o.erbt=(l.traits||[]).includes('mutig');
    campSel=s.id;sheetTab='werte';renderCamp();await w(100);o.anzeige=!!document.querySelector('#view-camp .wb55');
    save();o.gespeichert=JSON.stringify(load()).includes('wb55');return o});
  if(OUT){await pg.evaluate(()=>{const e=document.querySelector('#view-camp .wb55');if(e)e.scrollIntoView({block:'center'})});await pg.waitForTimeout(400);await pg.screenshot({path:path.join(OUT,`bande-${label}.png`)})}
  const ok=a.brueder&&a.art==='deckung'&&a.szene&&a.deckung&&a.kandidaten&&a.knopf&&a.lehrer&&a.doppelt&&a.bank&&a.fertig&&a.erbt&&a.anzeige&&a.gespeichert&&!errs.length;if(!ok)bad++;
  console.log(ok?'OK ':'!! ',label,JSON.stringify(a),errs.join(' | '));await ctx.close()}
 await br.close();srv.close();console.log(bad?`ERGEBNIS: ${bad} Probleme`:'ERGEBNIS: keine Fehler gefunden');process.exit(bad?1:0)})();
