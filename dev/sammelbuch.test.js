// Test v70: Sammelbuch (js/65). Start: node dev/sammelbuch.test.js [ordner-fuer-bilder]
const { chromium, devices } = require('playwright');const path=require('path'),http=require('http'),fs=require('fs');
const ROOT=path.resolve(__dirname,'..');const OUT=process.argv[2]||path.join(ROOT,'production/qa/evidence/v70');
function serve(){const s=http.createServer((q,r)=>{let p;try{p=decodeURIComponent(q.url.split('?')[0])}catch(e){r.writeHead(400);return r.end()}if(p==='/')p='/index.html';const f=path.join(ROOT,p);if((f!==ROOT&&!f.startsWith(ROOT+path.sep))||!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':{'.html':'text/html','.js':'text/javascript','.webp':'image/webp','.woff2':'font/woff2'}[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)});return new Promise(r=>s.listen(0,()=>r(s)))}
(async()=>{const srv=await serve();const br=await chromium.launch();let bad=0;fs.mkdirSync(OUT,{recursive:true});
 for(const [label,opts] of [['desktop',{viewport:{width:1400,height:900},deviceScaleFactor:1}],['handy',{...devices['Pixel 7']}]]){
  const ctx=await br.newContext(opts);const pg=await ctx.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));
  await pg.goto(`http://localhost:${srv.address().port}/index.html`);await pg.waitForTimeout(1500);
  const a=await pg.evaluate(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));newGame();try{ensureStory();S.story.pro=true;S.story.dlg=null}catch(e){}try{closeOverlay()}catch(e){}
    delete S.buch65;const r0=S.renown||0;
    const leg=Object.keys(WEAPONS).filter(k=>WEAPONS[k].legendary);for(const k of leg.slice(0,5))S.stash.push({t:'w',k});
    // Bestiarium: Sieg simulieren
    const fk=Object.keys(FOES)[0];const o={};
    try{campTab='kompanie';showView('camp');await w(250)}catch(e){o.campErr=e.message}
    o.knopf=!!document.querySelector('#view-camp .sb65-knopf');
    if(o.knopf)document.querySelector('#view-camp .sb65-knopf').click();else openSammelbuch();await w(200);
    o.fort=(document.querySelector('#overlay-root .sb65-zahl')||{}).textContent||'';o.n=parseInt(o.fort,10);
    o.gef=document.querySelectorAll('#overlay-root .sb65-k.gef').length;o.zu=document.querySelectorAll('#overlay-root .sb65-k.zu').length;
    o.titel=S.buch65.titel;o.ruhm=(S.renown||0)-r0;
    S.buch65.foe[fk]=3;document.querySelector('#overlay-root [data-sb65="best"]').click();await w(150);
    o.best=/erschlagen: 3/.test(document.querySelector('#overlay-root .sb65').textContent);
    document.querySelector('#overlay-root [data-sb65="leg"]').click();await w(150);return o});
  await pg.waitForTimeout(300);await pg.screenshot({path:path.join(OUT,`sammelbuch-${label}.png`)});
  const ok=a.n>=1&&a.gef>=5&&a.zu>=1&&a.best&&a.titel&&a.ruhm>=10&&!errs.length;if(!ok)bad++;
  console.log(ok?'OK ':'!! ',label,JSON.stringify(a),errs.join(' | '));await ctx.close()}
 await br.close();srv.close();console.log(bad?`ERGEBNIS: ${bad} Probleme`:'ERGEBNIS: keine Fehler gefunden');process.exit(bad?1:0)})();
