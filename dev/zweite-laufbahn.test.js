// Test v69: Zweite Laufbahn ab Stufe 10 (js/54). Start: node dev/zweite-laufbahn.test.js [ordner-fuer-bilder]
const { chromium, devices } = require('playwright');const path=require('path'),http=require('http'),fs=require('fs');
const ROOT=path.resolve(__dirname,'..');const OUT=process.argv[2]||'';
function serve(){const s=http.createServer((q,r)=>{let p;try{p=decodeURIComponent(q.url.split('?')[0])}catch(e){r.writeHead(400);return r.end()}if(p==='/')p='/index.html';const f=path.join(ROOT,p);if((f!==ROOT&&!f.startsWith(ROOT+path.sep))||!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':{'.html':'text/html','.js':'text/javascript','.webp':'image/webp','.woff2':'font/woff2'}[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)});return new Promise(r=>s.listen(0,()=>r(s)))}
(async()=>{const srv=await serve();const br=await chromium.launch();let bad=0;
 for(const [label,opts] of [['desktop',{viewport:{width:1400,height:900},deviceScaleFactor:1}],['handy',{...devices['iPhone 13']}]]){
  const ctx=await br.newContext(opts);const pg=await ctx.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));
  await pg.goto(`http://localhost:${srv.address().port}/index.html`);await pg.waitForTimeout(1500);
  const a=await pg.evaluate(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));newGame();try{closeOverlay()}catch(e){}
    const m=makeMerc('jaeger',{lvl:11,job:'schuetze',weapon:'kriegsbogen'});S.roster.push(m);mcnt(m);m.cnt.duel=40;m.cnt.riposte=20;
    const o={kann:zweitKann(m),opts:zweitOptionen(m)};const e0=eff(m),ab0=mercAbils(m).slice();
    campSel=m.id;sheetTab='laufbahn';campTab='kompanie';showView('camp');await w(200);
    o.knopf=!!document.querySelector('[data-zlw]');o.rat=ratHinweise().some(h=>h.k==='zl-'+m.id);
    document.querySelector('[data-zlw]').click();await w(200);o.karten=document.querySelectorAll('.adv-card').length;o.offen=document.querySelectorAll('[data-zl]').length;
    const b=document.querySelector('[data-zl="fechter"]');o.fechterOffen=!!b;if(b)b.click();await w(200);
    o.zweit=m.zweit;o.rang=(m.jrank||{}).fechter||0;const e1=eff(m);o.mdPlus=e1.md-e0.md;o.abNeu=mercAbils(m).filter(k=>!ab0.includes(k));
    o.anzeige=!!document.querySelector('#view-camp .zl54 .chain');o.nichtMehr=!zweitKann(m);
    // Kampf mit der neuen Fähigkeit: Einheit hat sie
    m.deployed=true;startBattle({tpl:0,tier:1,biome:'ebene',reward:100,title:'Zweit'});await w(50);beginFight();await w(50);
    const u=B.units.find(x=>x.ref===m);o.imKampf=mercAbils(u).includes(JOBS.fechter.ability);B=null;showView('camp');
    // speichern/laden
    save();const s=load();o.gespeichert=!!s&&JSON.stringify(s).includes('"zweit":"fechter"');
    campSel=m.id;sheetTab='laufbahn';renderCamp();await w(100);return o});
  if(OUT){await pg.evaluate(()=>{const e=document.querySelector('#view-camp .zl54');if(e)e.scrollIntoView({block:'center'})});await pg.waitForTimeout(2600);await pg.screenshot({path:path.join(OUT,`zweite-laufbahn-${label}.png`)})}
  const ok=a.kann&&a.knopf&&a.rat&&a.karten>=3&&a.fechterOffen&&a.zweit==='fechter'&&a.rang>=1&&a.mdPlus>=2&&a.abNeu.length===1&&a.anzeige&&a.nichtMehr&&a.imKampf&&!errs.length;if(!ok)bad++;
  console.log(ok?'OK ':'!! ',label,JSON.stringify(a),errs.join(' | '));await ctx.close()}
 await br.close();srv.close();console.log(bad?`ERGEBNIS: ${bad} Probleme`:'ERGEBNIS: keine Fehler gefunden');process.exit(bad?1:0)})();
