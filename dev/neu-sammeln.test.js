// Test v77: Neu sammeln statt Spielende (js/103). Start: node dev/neu-sammeln.test.js [ordner-fuer-bilder]
const { chromium, devices } = require('playwright');const path=require('path'),http=require('http'),fs=require('fs');
const ROOT=path.resolve(__dirname,'..');const OUT=process.argv[2]||'';
function serve(){const s=http.createServer((q,r)=>{let p;try{p=decodeURIComponent(q.url.split('?')[0])}catch(e){r.writeHead(400);return r.end()}if(p==='/')p='/index.html';const f=path.join(ROOT,p);if((f!==ROOT&&!f.startsWith(ROOT+path.sep))||!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':{'.html':'text/html','.js':'text/javascript','.webp':'image/webp','.png':'image/png','.json':'application/json'}[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)});return new Promise(r=>s.listen(0,()=>r(s)))}
(async()=>{const srv=await serve();const br=await chromium.launch();let bad=0;
 for(const [label,opts] of [['desktop',{viewport:{width:1400,height:900}}],['handy',{...devices['Pixel 7']}]]){
  const ctx=await br.newContext(opts);const pg=await ctx.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));
  await pg.goto(`http://localhost:${srv.address().port}/index.html`);await pg.waitForTimeout(1500);
  const setup=async(gold)=>pg.evaluate(async(gold)=>{const w=ms=>new Promise(r=>setTimeout(r,ms));SPEED=400;
   closeOverlay();newGame();try{ensureStory();S.story.pro=true;S.story.dlg=null}catch(e){}closeOverlay();showView('world');S.renown=42;
   S.roster.forEach(m=>{m.deployed=true});startBattle({tpl:1,tier:1,biome:'ebene',reward:300,title:'Test',place:'Eschenrode'});await w(60);if(B.setup)beginFight();
   B.units.filter(u=>u.side==='p').forEach(u=>{u.hp=0;u.dead=true});S.gold=gold;finishBattle('loss');await w(600);
   return {sammeln:!!document.getElementById('ov-sammeln'),neu:!!document.getElementById('ov-new'),text:(document.querySelector('.ns103')||{}).innerText||''}},gold);
  const a=await setup(20);
  if(OUT&&a.sammeln){const el=await pg.$('#overlay-root .dialog');await el.screenshot({path:path.join(OUT,`neu-sammeln-${label}.png`)})}
  if(a.sammeln)await pg.click('#ov-sammeln');await pg.waitForTimeout(400);
  const b=await pg.evaluate(()=>({leute:S.roster.length,gold:S.gold,ruhm:S.renown,n:S.ns103n||0,offen:!!document.querySelector('#overlay-root .dialog'),B:typeof B==='undefined'||B===null}));
  const c=await setup(500);
  const ok=a.sammeln&&a.neu&&/Mutter Wendel/.test(a.text)&&b.leute===2&&b.gold===170&&b.ruhm===42&&b.n===1&&!b.offen&&b.B&&!c.sammeln&&!c.neu&&!errs.length;if(!ok)bad++;
  console.log(ok?'OK ':'!! ',label,JSON.stringify({a,b,c}),errs.join(' | '));await ctx.close()}
 await br.close();srv.close();console.log(bad?`ERGEBNIS: ${bad} Probleme`:'ERGEBNIS: keine Fehler gefunden');process.exit(bad?1:0)})();
