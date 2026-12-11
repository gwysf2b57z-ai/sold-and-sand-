// Test v67: Missionsziele auf der Karte. Start: node dev/missionsziele.test.js [ordner-fuer-bilder]
const { chromium, devices } = require('playwright');const path=require('path'),http=require('http'),fs=require('fs');
const ROOT=path.resolve(__dirname,'..');const OUT=process.argv[2]||'';
function serve(){const s=http.createServer((q,r)=>{let p;try{p=decodeURIComponent(q.url.split('?')[0])}catch(e){r.writeHead(400);return r.end()}if(p==='/')p='/index.html';const f=path.join(ROOT,p);if((f!==ROOT&&!f.startsWith(ROOT+path.sep))||!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':{'.html':'text/html','.js':'text/javascript','.webp':'image/webp','.png':'image/png'}[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)});return new Promise(r=>s.listen(0,()=>r(s)))}
(async()=>{const srv=await serve();const br=await chromium.launch();let bad=0;
 for(const [label,opts] of [['desktop',{viewport:{width:1400,height:900},deviceScaleFactor:2}],['handy',{...devices['iPhone 13']}]]){
  const ctx=await br.newContext(opts);const pg=await ctx.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));
  await pg.goto(`http://localhost:${srv.address().port}/index.html`);await pg.waitForTimeout(1500);
  // 1) Anschlagbrett: Angebot auf der Karte ansehen
  const a=await pg.evaluate(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));newGame();ensureStory();S.story.pro=true;S.story.dlg=null;if(typeof closeOverlay==='function')closeOverlay();
   const T=S.towns[0];S.party={c:T.c,r:T.r};refreshTown(T);campTab='auftraege';showView('camp');await w(300);
   const o={knoepfe:document.querySelectorAll('#view-camp .zk-karte').length,vertraege:T.contracts.length};
   // Ziel weit weg legen, damit es außerhalb des Ausschnitts liegt
   const c=T.contracts[0];c.target={c:Math.min(WC-3,T.c+30),r:Math.min(WR-3,T.r+18)};renderCamp();await w(100);
   document.querySelector('#view-camp .zk-karte').click();await w(1600);
   o.welt=!$('view-world').hidden;o.fokus=W.fokus&&W.fokus.vorschau;o.frei=W.free;o.tafel=!!document.querySelector('.ziel-tafel .zt-vor');o.annehmen=!!$('zt-annehmen');
   const[x,y]=wcenter(c.target.c,c.target.r);o.imBild=Math.abs(x-W.cam.x-wcv.clientWidth/2)<wcv.clientWidth/2&&Math.abs(y-W.cam.y-wcv.clientHeight/2)<wcv.clientHeight/2;
   return o});
  if(OUT)await pg.screenshot({path:path.join(OUT,`ziele-vorschau-${label}.png`)});
  // 2) Annehmen aus der Karte heraus, danach zur Kompanie, Randpfeil sichtbar
  const b=await pg.evaluate(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));$('zt-annehmen').click();await w(1800);
   const o={aktiv:!!S.active,welt:!$('view-world').hidden,fokusAuftrag:W.fokus&&W.fokus.k==='auftrag',zeilen:document.querySelectorAll('.zt-zeile').length,klickKarte:!!document.querySelector('#wpanel [data-ziel="auftrag"]'),frei0:W.free};
   $('w-center').click();await w(1500);o.pfeile=ZG.pfeile.length;o.frei=W.free;o.kartenknopf=!!$('zt-karte-knopf');$('zt-karte-knopf').click();await w(1500);o.knopfZeigt=W.fokus&&W.fokus.k==='auftrag';$('w-center').click();await w(1500);
   // Randpfeil antippen
   const p=ZG.pfeile[0];if(p){const rc=wcv.getBoundingClientRect();const ev=(t)=>wcv.dispatchEvent(new PointerEvent(t,{bubbles:true,clientX:rc.left+p.x,clientY:rc.top+p.y,pointerType:'touch'}));ev('pointerdown');ev('pointerup');await w(1600);o.nachPfeil=W.fokus&&W.fokus.k==='auftrag';o.reist=W.moving}
   return o});
  if(OUT)await pg.screenshot({path:path.join(OUT,`ziele-auftrag-${label}.png`)});
  const c=await pg.evaluate(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));$('w-center').click();await w(1200);const o={pfeile:ZG.pfeile.length};
   // Auftragskarte selbst antippen
   const k=document.querySelector('#wpanel [data-ziel="auftrag"]');k.click();await w(1500);o.karteZeigt=W.fokus&&W.fokus.k==='auftrag';o.errLog=(typeof S.errs!=='undefined'?S.errs:null);return o});
  if(label==='handy'&&OUT){await pg.evaluate(()=>{$('wpanel').scrollIntoView({block:'start'})});await pg.waitForTimeout(400);await pg.screenshot({path:path.join(OUT,`ziele-tafel-${label}.png`)})}
  const ok=a.knoepfe>=1&&a.welt&&a.fokus&&a.tafel&&a.annehmen&&a.imBild&&b.aktiv&&b.welt&&b.fokusAuftrag&&b.zeilen>=1&&b.klickKarte&&b.pfeile>=1&&b.kartenknopf&&b.knopfZeigt&&b.nachPfeil&&!b.reist&&c.karteZeigt&&!errs.length;if(!ok)bad++;
  console.log(ok?'OK ':'!! ',label,JSON.stringify(a),JSON.stringify(b),JSON.stringify(c),errs.join(' | '));await ctx.close()}
 await br.close();srv.close();console.log(bad?`ERGEBNIS: ${bad} Probleme`:'ERGEBNIS: keine Fehler gefunden');process.exit(bad?1:0)})();
