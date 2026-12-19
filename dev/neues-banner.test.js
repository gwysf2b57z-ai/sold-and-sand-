// Test v77: Neues Banner / Wiederaufbau (js/102). Start: node dev/neues-banner.test.js [ordner-fuer-bilder]
const { chromium, devices } = require('playwright');const path=require('path'),http=require('http'),fs=require('fs');
const ROOT=path.resolve(__dirname,'..');const OUT=process.argv[2]||'';
function serve(){const s=http.createServer((q,r)=>{let p;try{p=decodeURIComponent(q.url.split('?')[0])}catch(e){r.writeHead(400);return r.end()}if(p==='/')p='/index.html';const f=path.join(ROOT,p);if((f!==ROOT&&!f.startsWith(ROOT+path.sep))||!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':{'.html':'text/html','.js':'text/javascript','.webp':'image/webp','.png':'image/png','.json':'application/json'}[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)});return new Promise(r=>s.listen(0,()=>r(s)))}
(async()=>{const srv=await serve();const br=await chromium.launch();let bad=0;
 for(const [label,opts] of [['desktop',{viewport:{width:1400,height:900}}],['handy',{...devices['Pixel 7']}]]){
  const ctx=await br.newContext(opts);const pg=await ctx.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));
  await pg.goto(`http://localhost:${srv.address().port}/index.html`);await pg.waitForTimeout(1500);
  const r=await pg.evaluate(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));SPEED=400;const o={};
   closeOverlay();newGame();showView('world');S.day=30;
   const bgs=Object.keys(BGS);while(S.roster.length<4)S.roster.push(makeMerc(bgs[S.roster.length%bgs.length]));
   S.roster.forEach(m=>{while((m.lvl||1)<6){m.lvl++;levelStats(m)}m.deployed=true});
   o.vorher=nb102Aktiv();o.spitze=S.nb102.spitze;
   /* Rückschlag: nur noch frische Rekruten */
   S.roster=[makeMerc(bgs[0]),makeMerc(bgs[1]),makeMerc(bgs[2])];S.roster.forEach(m=>{m.deployed=true;m.lvl=1});
   o.aktiv=nb102Aktiv();o.ziel=nb102Ziel();
   const m=S.roster[0];const x0=m.xp||0;gainXp(m,10,[]);o.ep=(m.xp||0)-x0+(m.lvl>1?1000:0);
   const zl=ZL_QUELLEN.map(f=>{try{return f()}catch(e){return[]}}).flat().find(g=>g.id==='nb102');o.zl=!!zl;o.zlTxt=zl?zl.txt:'';
   startBattle({tpl:0,tier:1,biome:'ebene',reward:300,title:'Test',place:'Eschenrode',foes:['dieb','dieb','dieb','dieb','dieb','dieb']});await w(60);
   const E=B.units.filter(u=>u.side==='e');o.gegner=E.length;o.mild=E.every(u=>u.nb102);B=null;showView('world');
   /* Wagnis bleibt unberührt */
   startBattle({tpl:0,tier:1,biome:'ebene',reward:300,title:'Wagnis',place:'Eschenrode',wag67:{sk:1,pw:1,plus:0,ref:0,refHp:0,ruhm:0},foes:['dieb','dieb','dieb','dieb','dieb']});await w(60);
   o.wagGegner=B.units.filter(u=>u.side==='e').length;o.wagMild=B.units.some(u=>u.side==='e'&&u.nb102);B=null;showView('world');
   /* Kompanie wächst wieder → endet, Zähler */
   S.roster.forEach(m=>{while((m.lvl||1)<5){m.lvl++;levelStats(m)}});o.nachher=nb102Aktiv();o.n=S.nb102n||0;o.sx=typeof SOG_EXTRA==='function'?SOG_EXTRA():0;
   o.err=errLogRead().filter(e=>/neuesbanner/.test(JSON.stringify(e))).length;
   /* Für das Bild: wieder schwach, Zielleiste zeigen */
   S.roster.forEach(m=>{m.lvl=1});S.nb102.spitze=6;nb102Aktiv();try{ensureStory();S.story.pro=true;S.story.dlg=null}catch(e){}closeOverlay();showView('world');renderWorld();
   return o});
  if(OUT){await pg.waitForTimeout(400);await pg.screenshot({path:path.join(OUT,`neues-banner-${label}.png`)})}
  const ok=!r.vorher&&r.spitze===6&&r.aktiv&&r.ziel===4.5&&r.ep===Math.round(Math.round(10*1.5)*1.6)&&r.zl&&/Neues Banner/.test(r.zlTxt)&&r.gegner===3&&r.mild&&r.wagGegner===5&&!r.wagMild&&!r.nachher&&r.n===1&&r.sx>=1&&!r.err&&!errs.length;
  if(!ok)bad++;console.log(ok?'OK ':'!! ',label,JSON.stringify(r),errs.join(' | '));await ctx.close()}
 await br.close();srv.close();console.log(bad?`ERGEBNIS: ${bad} Probleme`:'ERGEBNIS: keine Fehler gefunden');process.exit(bad?1:0)})();
