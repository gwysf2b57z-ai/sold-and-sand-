// Test v69: Ratgeber im Lager (js/53). Start: node dev/ratgeber.test.js [ordner-fuer-bilder]
const { chromium, devices } = require('playwright');const path=require('path'),http=require('http'),fs=require('fs');
const ROOT=path.resolve(__dirname,'..');const OUT=process.argv[2]||'';
function serve(){const s=http.createServer((q,r)=>{let p;try{p=decodeURIComponent(q.url.split('?')[0])}catch(e){r.writeHead(400);return r.end()}if(p==='/')p='/index.html';const f=path.join(ROOT,p);if((f!==ROOT&&!f.startsWith(ROOT+path.sep))||!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':{'.html':'text/html','.js':'text/javascript','.webp':'image/webp','.woff2':'font/woff2'}[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)});return new Promise(r=>s.listen(0,()=>r(s)))}
(async()=>{const srv=await serve();const br=await chromium.launch();let bad=0;
 for(const [label,opts] of [['desktop',{viewport:{width:1400,height:900},deviceScaleFactor:1}],['handy',{...devices['iPhone 13']}]]){
  const ctx=await br.newContext(opts);const pg=await ctx.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));
  await pg.goto(`http://localhost:${srv.address().port}/index.html`);await pg.waitForTimeout(1500);
  const a=await pg.evaluate(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));newGame();ensureStory();S.story.pro=true;S.story.dlg=null;try{closeOverlay()}catch(e){}
    const T=S.towns[0];S.party={c:T.c,r:T.r};
    S.roster.forEach(m=>{m.lvl=10;m.deployed=true});const r=makeMerc('bauer',{lvl:2});r.deployed=false;S.roster.push(r);
    S.roster[0].tp=2;S.roster[1].points=1;S.roster[0].hp=5;S.gold=20000;
    campTab='kompanie';showView('camp');await w(200);
    const o={zeilen:document.querySelectorAll('#view-camp .rat53 .rat-zeile').length,txt:(document.querySelector('#view-camp .rat53')||{}).textContent||''};
    o.talent=/Talentpunkt/.test(o.txt);o.bank=/Tross und holt nicht auf/.test(o.txt);o.ausbau=/Ausbau/.test(o.txt);o.gold=/Kasse reicht/.test(o.txt);o.wund=/angeschlagen/.test(o.txt);
    // wegklicken
    const n0=ratHinweise().length;document.querySelector('#view-camp [data-ratweg="0"]').click();await w(100);o.weg=ratHinweise().length===n0-1;
    // Weltkarte: Knopf
    showView('world');await w(300);o.weltKnopf=!!document.querySelector('.rat53w');
    document.querySelector('.rat53w').click();await w(200);o.zurueck=!$('view-camp').hidden&&campTab==='kompanie';
    // Knopf „Lager“ führt zum Ausbau
    const i=RAT_AKT.findIndex(h=>/^upg/.test(h.k));const dm=document.querySelector('#view-camp .rat-mehr');if(dm)dm.open=true;if(i>=0){document.querySelector(`#view-camp [data-rat="${i}"]`).click();await w(150);o.lager=campTab==='lager'}
    campTab='kompanie';renderCamp();await w(100);return o});
  if(OUT){await pg.evaluate(()=>{const e=document.querySelector('#view-camp .rat53');if(e)e.scrollIntoView({block:'start'})});await pg.waitForTimeout(300);await pg.screenshot({path:path.join(OUT,`ratgeber-${label}.png`)})}
  const ok=a.zeilen>=4&&a.talent&&a.bank&&a.ausbau&&a.gold&&a.wund&&a.weg&&a.weltKnopf&&a.zurueck&&a.lager&&!errs.length;if(!ok)bad++;
  console.log(ok?'OK ':'!! ',label,JSON.stringify({...a,txt:undefined}),errs.join(' | '));await ctx.close()}
 await br.close();srv.close();console.log(bad?`ERGEBNIS: ${bad} Probleme`:'ERGEBNIS: keine Fehler gefunden');process.exit(bad?1:0)})();
