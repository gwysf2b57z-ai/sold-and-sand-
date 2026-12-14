// Test v69: Sichtlinie, Deckung, Höhe und Gegnerrollen (js/52). Start: node dev/sicht.test.js [ordner-fuer-bilder] [kaempfe]
const { chromium, devices } = require('playwright');const path=require('path'),http=require('http'),fs=require('fs');
const ROOT=path.resolve(__dirname,'..');const OUT=process.argv[2]||'';const N=+process.argv[3]||16;
function serve(){const s=http.createServer((q,r)=>{let p;try{p=decodeURIComponent(q.url.split('?')[0])}catch(e){r.writeHead(400);return r.end()}if(p==='/')p='/index.html';const f=path.join(ROOT,p);if((f!==ROOT&&!f.startsWith(ROOT+path.sep))||!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':{'.html':'text/html','.js':'text/javascript'}[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)});return new Promise(r=>s.listen(0,()=>r(s)))}
(async()=>{const srv=await serve();const br=await chromium.launch();let bad=0;
 for(const [label,opts] of [['desktop',{viewport:{width:1400,height:900},deviceScaleFactor:1}],['handy',{...devices['iPhone 13']}]]){
  const ctx=await br.newContext(opts);const pg=await ctx.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));
  await pg.goto(`http://localhost:${srv.address().port}/index.html`);await pg.waitForTimeout(1500);
  // 1) Gestellte Lagen: Fels sperrt, Kante gibt Halbdeckung, Höhe schießt drüber, Pavese deckt
  const a=await pg.evaluate(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));newGame();showView('world');
    S.roster.push(makeMerc('jaeger',{lvl:8,job:'schuetze',weapon:'kriegsbogen'}));S.roster.forEach(m=>m.deployed=true);
    startBattle({tpl:0,tier:2,biome:'ebene',reward:100,title:'Sichttest'});await w(50);beginFight();await w(50);
    const o={};for(const row of B.tiles)for(const t of row){t.t='gras';t.h=0}
    const P=B.units.find(u=>u.side==='p'&&WEAPONS[u.weapon].ranged),E=B.units.find(u=>u.side==='e');
    B.units.forEach(u=>{u.rolle52=null;if(u!==P&&u!==E){u.c=-5;u.r=-5}});
    P.c=1;P.r=3;E.c=6;E.r=3;o.frei=canHit(P,P.c,P.r,E);const ch0=hitChance(P,E).chance;
    B.tiles[3][3].t='fels';o.felsBlockt=!canHit(P,P.c,P.r,E);o.grund=sichtGrund52(P,E);
    B.tiles[3][3].t='gras';
    // Hügel zwischen zwei Tiefen sperrt, Schütze oben schießt darüber
    B.tiles[3][4].h=2;B.tiles[3][3].h=2;o.huegelBlockt=!canHit(P,P.c,P.r,E);B.tiles[3][1].h=2;o.vonObenFrei=canHit(P,P.c,P.r,E);
    for(const row of B.tiles)for(const t of row){t.h=0}
    // Gestalt in der Linie
    const X=B.units.find(u=>u!==P&&u!==E);X.c=4;X.r=3;const ch1=hitChance(P,E);o.leute=ch1.mods.some(m=>m[0]==='Leute in der Schusslinie');X.c=-5;
    // Pavese neben dem Ziel
    X.side='e';X.c=6;X.r=2;X.rolle52='pavese';const ch2=hitChance(P,E);o.pavese=ch2.mods.some(m=>m[0]==='Pavese deckt');X.rolle52=null;X.c=-5;
    // Halbdeckung: Fels streift die Linie
    let halb=false;for(const[ec,er]of[[5,3],[5,0],[4,6],[6,1],[4,0]])for(let c=1;c<COLS&&!halb;c++)for(let r=0;r<ROWS&&!halb;r++){if(halb)break;E.c=ec;E.r=er;if((c===P.c&&r===P.r)||(c===ec&&r===er))continue;B.tiles[r][c].t='fels';const s=sicht52(P,P.c,P.r,E);if(s.halb&&!s.block){halb=true;o.halbChance=hitChance(P,E).chance}B.tiles[r][c].t='gras'}
    E.c=6;E.r=3;
    o.halb=halb;o.ch0=ch0;
    // Deckung wirkt nach der Obergrenze
    P.rs=2000;const top=hitChance(P,E).chance;B.units.forEach(u=>{if(u!==P&&u!==E&&u.side==='e'){u.c=5;u.r=3}});const nach=hitChance(P,E).chance;o.top=top;o.nachCap=nach;o.capWirkt=top===95&&nach<95;
    B=null;showView('world');return o});
  // 2) Rollen: echte Kämpfe mit Schützen, KI auf beiden Seiten
  const b=await pg.evaluate(async(N)=>{const w=ms=>new Promise(r=>setTimeout(r,ms));SPEED=400;const o={kaempfe:0,haenger:0,hetzer:0,pavese:0,gegen:0,siege:0,fernKills:0,kills:0};
    for(let i=0;i<N;i++){if(S.roster.length<3||!S.roster.some(m=>WEAPONS[m.weapon].ranged))S.roster.push(makeMerc('jaeger',{lvl:5,job:'schuetze',weapon:'kriegsbogen'}),makeMerc('waechter',{lvl:5,weapon:'schild',job:'schildtraeger'}),makeMerc('bauer',{lvl:5,job:'haudegen'}));S.roster.forEach(m=>{m.hp=m.hpMax;m.inj=[];m.deployed=true});const w0=S.wins||0;
      startBattle({tpl:i%CONTRACTS.length,tier:1+i%4,biome:Object.keys(BIOMES)[i%Object.keys(BIOMES).length],reward:100,title:'Rollen'});await w(30);beginFight();
      o.hetzer+=B.units.filter(u=>u.rolle52==='hetzer').length;o.pavese+=B.units.filter(u=>u.rolle52==='pavese').length;o.gegen+=B.units.filter(u=>u.rolle52==='schuetze').length;
      const t0=Date.now();while(B&&!B.over&&Date.now()-t0<60000){const u=B.order[B.idx];if(u&&!u.dead&&u.side==='p'&&!B.busy)await runAI(u);await w(15)}
      if(B&&!B.over)o.haenger++;o.kaempfe++;if((S.wins||0)>w0)o.siege++;
      await w(150);try{closeOverlay()}catch(e){}B=null;showView('world')}
    return o},N);
  console.log(label,JSON.stringify(a),JSON.stringify(b));
  if(OUT&&label==='desktop'){await pg.evaluate(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));if(S.roster.length<3||!S.roster.some(m=>WEAPONS[m.weapon].ranged))S.roster.push(makeMerc('jaeger',{lvl:5,job:'schuetze',weapon:'kriegsbogen'}),makeMerc('waechter',{lvl:5,weapon:'schild',job:'schildtraeger'}),makeMerc('bauer',{lvl:5,job:'haudegen'}));S.roster.forEach(m=>{m.hp=m.hpMax;m.deployed=true});
     startBattle({tpl:0,tier:3,biome:'huegel',reward:100,title:'Sichttest'});await w(50);beginFight();await w(50);
     let P=B.units.find(u=>u.side==='p'&&WEAPONS[u.weapon].ranged);if(!P){P=B.units.find(u=>u.side==='p');P.weapon='kriegsbogen'}B.order.splice(B.order.indexOf(P),1);B.order.splice(B.idx,0,P);beginTurn(P);await w(80);
     const E=B.units.filter(u=>u.side==='e').sort((x,y)=>(sicht52(P,P.c,P.r,y).halb||paveseAm52(y)?1:0)-(sicht52(P,P.c,P.r,x).halb||paveseAm52(x)?1:0))[0];setPreview(key(E.c,E.r));await w(300)});
    await pg.screenshot({path:path.join(OUT,'sicht-desktop.png')})}
  const ok=a.frei&&a.felsBlockt&&/Fels/.test(a.grund)&&a.huegelBlockt&&a.vonObenFrei&&a.leute&&a.pavese&&a.halb&&a.capWirkt&&b.haenger===0&&b.hetzer>0&&b.pavese>0&&!errs.length;if(!ok)bad++;
  console.log(ok?'OK ':'!! ',label,JSON.stringify(a),JSON.stringify(b),errs.join(' | '));await ctx.close()}
 await br.close();srv.close();console.log(bad?`ERGEBNIS: ${bad} Probleme`:'ERGEBNIS: keine Fehler gefunden');process.exit(bad?1:0)})();
