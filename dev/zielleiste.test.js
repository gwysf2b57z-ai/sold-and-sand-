// Test v70: Zielleiste auf der Weltkarte (js/59). Start: node dev/zielleiste.test.js [ordner-fuer-bilder]
const { chromium, devices } = require('playwright');const path=require('path'),http=require('http'),fs=require('fs');
const ROOT=path.resolve(__dirname,'..');const OUT=process.argv[2]||path.join(ROOT,'production/qa/evidence/v70');
function serve(){const s=http.createServer((q,r)=>{let p;try{p=decodeURIComponent(q.url.split('?')[0])}catch(e){r.writeHead(400);return r.end()}if(p==='/')p='/index.html';const f=path.join(ROOT,p);if((f!==ROOT&&!f.startsWith(ROOT+path.sep))||!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':{'.html':'text/html','.js':'text/javascript','.webp':'image/webp','.woff2':'font/woff2'}[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)});return new Promise(r=>s.listen(0,()=>r(s)))}
(async()=>{const srv=await serve();const br=await chromium.launch();let bad=0;fs.mkdirSync(OUT,{recursive:true});
 for(const [label,opts,soll] of [['desktop',{viewport:{width:1400,height:900},deviceScaleFactor:1},3],['handy',{...devices['Pixel 7']},2]]){
  const ctx=await br.newContext(opts);const pg=await ctx.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));
  await pg.goto(`http://localhost:${srv.address().port}/index.html`);await pg.waitForTimeout(1500);
  const a=await pg.evaluate(async(soll)=>{const w=ms=>new Promise(r=>setTimeout(r,ms));newGame();ensureStory();S.story.pro=true;S.story.dlg=null;try{closeOverlay()}catch(e){}
    S.gold=150;showView('world');await w(300);const q=()=>document.querySelector('#wpanel .zl59');
    const zuerst=q().classList.contains('zu');q().querySelector('.zl-klapp').click();await w(100);const o={leiste:!!q(),zuerst,zeilen:document.querySelectorAll('#wpanel .zl59 .zl-z').length,soll};
    const ps=[...document.querySelectorAll('#wpanel .zl59 .zl-bar i')].map(i=>parseFloat(i.style.width));
    o.sortiert=ps.every((p,i)=>!i||p<=ps[i-1]+1e-9);o.titel=/Nächste Ziele/.test(q().textContent);
    // Söldner steigt auf: seit v97 kein Aufblitzen; Ruhmesrang: „Erreicht!“
    const m=S.roster[0];m.lvl=(m.lvl||1)+1;renderWorld();await w(150);o.still=!document.querySelector('#wpanel .zl59 .zl-blitz');S.renown=RUHMRANG[1].ab;renderWorld();await w(150);o.blitz=!!document.querySelector('#wpanel .zl59 .zl-blitz')&&/Erreicht!/.test(q().textContent);
    // Einklappen und wieder auf
    q().querySelector('.zl-klapp').click();await w(100);o.zu=q().classList.contains('zu')&&document.querySelectorAll('#wpanel .zl59 .zl-z').length===1;
    q().querySelector('.zl-klapp').click();await w(100);o.auf=!q().classList.contains('zu');
    // Antippen führt hin (keine Fehler)
    const b=q().querySelector('.zl-z');if(b)b.click();await w(300);o.klick=true;
    showView('world');await w(200);return o},soll);
  await pg.evaluate(()=>{const e=document.querySelector('#wpanel .zl59');if(e)e.scrollIntoView({block:'center'})});await pg.waitForTimeout(300);
  await pg.screenshot({path:path.join(OUT,`zielleiste-${label}.png`)});
  const ok=a.leiste&&a.zeilen>=1&&a.zeilen<=soll&&a.sortiert&&a.titel&&a.zuerst&&a.still&&a.blitz&&a.zu&&a.auf&&!errs.length;if(!ok)bad++;
  console.log(ok?'OK ':'!! ',label,JSON.stringify(a),'pageerror='+errs.length,errs.join(' | '));await ctx.close()}
 await br.close();srv.close();console.log(bad?`ERGEBNIS: ${bad} Probleme`:'ERGEBNIS: keine Fehler gefunden');process.exit(bad?1:0)})();
