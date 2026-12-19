// Test v74: Dem Tod entrissen (js/101). Start: node dev/tod-entrissen.test.js [ordner-fuer-bilder]
const { chromium, devices } = require('playwright');const path=require('path'),http=require('http'),fs=require('fs');
const ROOT=path.resolve(__dirname,'..');const OUT=process.argv[2]||'';
function serve(){const s=http.createServer((q,r)=>{let p;try{p=decodeURIComponent(q.url.split('?')[0])}catch(e){r.writeHead(400);return r.end()}if(p==='/')p='/index.html';const f=path.join(ROOT,p);if((f!==ROOT&&!f.startsWith(ROOT+path.sep))||!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':{'.html':'text/html','.js':'text/javascript','.webp':'image/webp','.png':'image/png'}[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)});return new Promise(r=>s.listen(0,()=>r(s)))}
(async()=>{const srv=await serve();const br=await chromium.launch();let bad=0;
 for(const [label,opts] of [['desktop',{viewport:{width:1400,height:900}}],['handy',{...devices['Pixel 7']}]]){
  const ctx=await br.newContext(opts);const pg=await ctx.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));
  await pg.goto(`http://localhost:${srv.address().port}/index.html`);await pg.waitForTimeout(1500);
  const r=await pg.evaluate(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));SPEED=400;const o={};
   async function lauf(ch,ausgang){closeOverlay();newGame();showView('world');TOD101.chance=ch;TOD101.max=ch?1:0;
    S.roster.push(makeMerc('waechter',{lvl:4}),makeMerc('dieb',{lvl:4}));S.roster.forEach(m=>{m.deployed=true});const n0=S.roster.length;
    startBattle({tpl:1,tier:1,biome:'ebene',reward:300,title:'Test',place:'Eschenrode'});await w(50);if(B.setup)beginFight();
    const P=B.units.filter(u=>u.side==='p');const opfer=P[1];opfer.hp=0;opfer.dead=true;
    if(ausgang==='win')B.units.filter(u=>u.side==='e').forEach(u=>{u.hp=0;u.dead=true});
    const t0=S.tod101||0;const schonVorbei=!!B.over;finishBattle(ausgang);await w(700);const d=document.querySelector('#overlay-root .dialog');
    const m=S.roster.find(x=>x===opfer.ref);
    return {lebt:!!m,verletzt:!!(m&&(m.injuries||[]).length),n:S.roster.length-n0,box:!!(d&&d.querySelector('.tod101-box')),zaehler:(S.tod101||0)-t0,
      text:d?(d.querySelector('.tod101-box')||{}).innerText||'':'',bad:d?/undefined|NaN/.test(d.innerText):false,schonVorbei}}
   for(let v=0;v<3;v++){o.gerettet=await lauf(1,'win');if(!o.gerettet.schonVorbei)break}
   o.sx=typeof SOG_EXTRA==='function'?SOG_EXTRA():0;
   if(document.querySelector('.tod101-box'))document.querySelector('.tod101-box').scrollIntoView();
   return o});
  if(OUT&&r.gerettet.box){const el=await pg.$('#overlay-root .tod101-box');await el.screenshot({path:path.join(OUT,`tod-entrissen-${label}.png`)})}
  const r2=await pg.evaluate(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));const o={};
   async function lauf(ch,ausgang){closeOverlay();newGame();showView('world');TOD101.chance=ch;TOD101.max=ch?1:0;
    S.roster.push(makeMerc('waechter',{lvl:4}),makeMerc('dieb',{lvl:4}));S.roster.forEach(m=>{m.deployed=true});
    startBattle({tpl:1,tier:1,biome:'ebene',reward:300,title:'Test',place:'Eschenrode'});await w(50);if(B.setup)beginFight();
    const opfer=B.units.filter(u=>u.side==='p')[1];opfer.hp=0;opfer.dead=true;
    if(ausgang==='win')B.units.filter(u=>u.side==='e').forEach(u=>{u.hp=0;u.dead=true});
    finishBattle(ausgang);await w(500);const d=document.querySelector('#overlay-root .dialog');
    return {lebt:!!S.roster.find(x=>x===opfer.ref),box:!!(d&&d.querySelector('.tod101-box'))}}
   o.pech=await lauf(0,'win');o.niederlage=await lauf(1,'loss');TOD101.chance=.5;TOD101.max=.8;return o});
  const ok=r.gerettet.lebt&&r.gerettet.verletzt&&r.gerettet.box&&r.gerettet.zaehler===1&&/Dem Tod entrissen/.test(r.gerettet.text)&&!r.gerettet.bad&&r.sx>=1
    &&!r2.pech.lebt&&!r2.pech.box&&!r2.niederlage.box&&!errs.length;if(!ok)bad++;
  console.log(ok?'OK ':'!! ',label,JSON.stringify(r),JSON.stringify(r2),errs.join(' | '));await ctx.close()}
 await br.close();srv.close();console.log(bad?`ERGEBNIS: ${bad} Probleme`:'ERGEBNIS: keine Fehler gefunden');process.exit(bad?1:0)})();
