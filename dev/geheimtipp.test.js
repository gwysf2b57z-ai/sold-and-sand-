// Test v72: Geheimtipp-Rekruten (js/85) – Gerücht in der Taverne, Enthüllung beim Anwerben, Anzeige im Bogen.
// Start: node dev/geheimtipp.test.js [ordner-fuer-bilder]
const { chromium, devices } = require('playwright');const path=require('path'),http=require('http'),fs=require('fs');
const ROOT=path.resolve(__dirname,'..');const OUT=process.argv[2]||'';
function serve(){const s=http.createServer((q,r)=>{let p;try{p=decodeURIComponent(q.url.split('?')[0])}catch(e){r.writeHead(400);return r.end()}if(p==='/')p='/index.html';const f=path.join(ROOT,p);if((f!==ROOT&&!f.startsWith(ROOT+path.sep))||!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':{'.html':'text/html','.js':'text/javascript','.webp':'image/webp','.png':'image/png','.woff2':'font/woff2'}[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)});return new Promise(r=>s.listen(0,()=>r(s)))}
(async()=>{const srv=await serve();const br=await chromium.launch();let bad=0;if(OUT)fs.mkdirSync(OUT,{recursive:true});
 for(const [label,opts] of [['desktop',{viewport:{width:1000,height:700},deviceScaleFactor:1}],['handy',{...devices['Pixel 7'],deviceScaleFactor:1}]]){
  const ctx=await br.newContext(opts);const pg=await ctx.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));
  await pg.goto(`http://localhost:${srv.address().port}/index.html`);await pg.waitForTimeout(1500);
  const r=await pg.evaluate(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));newGame();ensureStory();S.story.pro=true;S.story.dlg=null;try{closeOverlay()}catch(e){}
    const o={};const T=townHere();T.geb=T.geb||[];if(!T.geb.includes('taverne'))T.geb.push('taverne');S.gold=5000;
    // Zufall: unter der Chance -> Geheimtipp, darüber -> keiner
    const mr=Math.random;Math.random=()=>0.5;refreshTown(T);o.ohne=T.recruits.filter(m=>m.tipp85).length;Math.random=mr;
    if(!T.recruits.length)T.recruits.push(makeMerc('bauer'));
    const p0=T.recruits.map(m=>m.price);const m=tipp85Wurf(T,true);o.tipp=!!m;const i=T.recruits.indexOf(m);o.teurer=m.price>=p0[i];o.verdeckt=m.tipp85.auf===false;
    o.anzahlM=Object.keys(TIPP85_M).length;o.allePositiv=Object.values(TIPP85_M).every(x=>Object.values(x.fx).every(v=>v>0));
    campTab='werber';showView('camp');await w(400);
    const card=document.querySelector('#view-camp .card.tipp85');o.karte=!!card;o.geruecht=card&&card.querySelector('.tipp85-info').textContent.includes(TIPP85_M[m.tipp85.k].g);
    o.verraten=card&&card.textContent.includes(TIPP85_M[m.tipp85.k].n);if(card)card.scrollIntoView({block:'center'});
    const vor={ms:m.ms,rs:m.rs,hpMax:m.hpMax,md:m.md,rd:m.rd,init:m.init};const ex0=window.SOG_EXTRA();window.__m=m;window.__vor=vor;window.__ex0=ex0;window.__i=i;return o});
  if(OUT&&label==='desktop')await pg.screenshot({path:path.join(OUT,`geheimtipp-taverne-${label}.png`)});
  await pg.click(`#view-camp [data-act="hire"][data-i="${await pg.evaluate(()=>window.__i)}"]`);await pg.waitForTimeout(1300);
  const r2=await pg.evaluate(()=>{const o={};const m=S.roster.find(x=>x.id===window.__m.id);o.angeworben=!!m;if(!m)return o;o.auf=m.tipp85.auf;
    const M=TIPP85_M[m.tipp85.k];o.werte=Object.entries(M.fx).every(([s,v])=>m[s]===window.__vor[s]+v);
    o.overlay=!!document.querySelector('#overlay-root .tipp85-karte.auf');o.extra=window.SOG_EXTRA()-window.__ex0;return o});
  if(OUT&&label==='desktop')await pg.screenshot({path:path.join(OUT,`geheimtipp-enthuellung-${label}.png`)});
  const r3=await pg.evaluate(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));const o={};const b=document.getElementById('tipp85-ok');if(b)b.click();o.zu=!document.querySelector('#overlay-root .tipp85-karte');
    const m=S.roster.find(x=>x.id===window.__m.id);const st={ms:m.ms,hpMax:m.hpMax};campTab='kompanie';campSel=m.id;renderCamp();await w(300);
    o.band=!!document.querySelector('#view-camp .tipp85-band');o.keinDoppelt=m.ms===st.ms&&m.hpMax===st.hpMax&&S.tipp85n===1;
    const bd=document.querySelector('#view-camp .tipp85-band');if(bd)bd.scrollIntoView({block:'center'});return o});
  if(OUT&&label==='desktop')await pg.screenshot({path:path.join(OUT,`geheimtipp-bogen-${label}.png`)});
  const ok=r.ohne===0&&r.tipp&&r.teurer&&r.verdeckt&&r.anzahlM>=8&&r.allePositiv&&r.karte&&r.geruecht&&!r.verraten&&r2.angeworben&&r2.auf&&r2.werte&&r2.overlay&&r2.extra===1&&r3.zu&&r3.band&&r3.keinDoppelt&&!errs.length;if(!ok)bad++;
  console.log(ok?'OK ':'!! ',label,JSON.stringify(r),JSON.stringify(r2),JSON.stringify(r3),errs.join(' | '));await ctx.close()}
 await br.close();srv.close();console.log(bad?`ERGEBNIS: ${bad} Probleme`:'ERGEBNIS: keine Fehler gefunden');process.exit(bad?1:0)})();
