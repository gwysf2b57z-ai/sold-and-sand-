// Test v64 Teil B: Ruhmesränge, Feldzugstafel, Chronik. Start: node dev/feldzug-weg.test.js [ordner-fuer-bilder]
const { chromium, devices } = require('playwright');const path=require('path'),http=require('http'),fs=require('fs');
const ROOT=path.resolve(__dirname,'..');const OUT=process.argv[2]||'';
function serve(){const s=http.createServer((q,r)=>{let p;try{p=decodeURIComponent(q.url.split('?')[0])}catch(e){r.writeHead(400);return r.end()}if(p==='/')p='/index.html';const f=path.join(ROOT,p);if((f!==ROOT&&!f.startsWith(ROOT+path.sep))||!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':{'.html':'text/html','.js':'text/javascript','.webp':'image/webp','.png':'image/png'}[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)});return new Promise(r=>s.listen(0,()=>r(s)))}
(async()=>{const srv=await serve();const br=await chromium.launch();let bad=0;
 for(const [label,opts] of [['desktop',{viewport:{width:1400,height:900},deviceScaleFactor:2}],['handy',{...devices['Pixel 7']}]]){
  const ctx=await br.newContext(opts);const pg=await ctx.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));
  await pg.goto(`http://localhost:${srv.address().port}/index.html`);await pg.waitForTimeout(1500);
  const r=await pg.evaluate(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));SPEED=400;newGame();showView('world');ensureFz();
   S.renown=105;S.fz.taten.schutz=6;
   S.roster.push(makeMerc('waechter',{lvl:5}),makeMerc('soeldner',{lvl:5}));S.roster.forEach(m=>m.deployed=true);
   startBattle({tpl:1,tier:1,biome:'ebene',reward:300,title:'Test',place:'Eschenrode'});await w(50);if(B.setup)beginFight();
   const mor=B.units.filter(u=>u.side==='p').map(u=>u.morale);
   const t0=Date.now();while(B&&!B.over&&Date.now()-t0<60000){const u=B.order[B.idx];if(u&&!u.dead&&u.side==='p'&&!B.busy)await runAI(u);await w(20)}await w(800);
   const d=document.querySelector('#overlay-root .dialog');const o={h:d.querySelector('h2').textContent,mor};
   o.rangup=(d.querySelector('.fz-rangup')||{}).innerText;o.karten=d.querySelectorAll('.fz-k').length;o.rang=S.fz.rang;
   o.bad=/undefined|NaN/.test(d.innerText);closeOverlay();showView('world');renderWorld();await w(300);
   const t=document.querySelector('.fz-tafel');o.tafel=t&&t.innerText.replace(/\s+/g,' ');
   return o});
  if(OUT){await pg.evaluate(async()=>{S.story.pro=true;S.story.dlg=null;closeOverlay();renderWorld();await new Promise(r=>setTimeout(r,300));closeOverlay();document.querySelector('.fz-tafel').scrollIntoView()});await pg.screenshot({path:path.join(OUT,`feldzug-tafel-${label}.png`)})}
  const c=await pg.evaluate(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));document.getElementById('fz-chronik').click();await w(300);const d=document.querySelector('#overlay-root .dialog');return{t:d.innerText,n:d.querySelectorAll('.saga-text').length}});
  if(OUT)await pg.screenshot({path:path.join(OUT,`feldzug-chronik-${label}.png`)});
  // Viele Kombinationen: Chronik ohne Lücken
  const k=await pg.evaluate(()=>{closeOverlay();const seen=new Set();let bad=0;const save0=JSON.stringify(S);
   for(let i=0;i<400;i++){S=JSON.parse(save0);ensureFz();const ks=Object.keys(RUF);S.fz.taten[ks[i%5]]=10+i%7;S.bund={};for(let j=0;j<(i>>2)%4;j++)S.bund['v'+j]=1;
     S.rep={};if(i%3===0)S.rep[HOUSES[i%HOUSES.length].id]=40;if(i%7===1)S.roster=[];if(i%5===2)S.ash={king:i%2?S.day:false,sites:[]};
     S.nem={list:i%4===0?[]:[{name:'Grosch',alive:i%4!==1,met:1,rank:3,turned:i%4===3?1:0}]};S.story={act:i%6};if(i%6===3)S.fz.ilsa='auf';
     const c=fzChronik();const t=c.abs.join(' ');if(/undefined|\{|NaN|null/.test(t))bad++;seen.add(JSON.stringify([c.a.kern,c.a.ruf,c.a.dienst,c.a.erz,c.a.banner,c.a.leute]))}
   S=JSON.parse(save0);return{bad,kombis:seen.size}});
  const ok=r.rang===3&&/Freikompanie/.test(r.rangup||'')&&r.karten>=3&&/Weg der Kompanie/.test(r.tafel||'')&&/Beschützer/.test(r.tafel||'')&&c.n>=1&&(c.t.match(/\n/g)||[]).length>=5&&!/undefined|NaN/.test(c.t)&&k.bad===0&&k.kombis>=50&&!r.bad&&!errs.length;if(!ok)bad++;
  console.log(ok?'OK ':'!! ',label,JSON.stringify(r),'Chronik-Absätze:',c.n,JSON.stringify(k),errs.join(' | '));await ctx.close()}
 await br.close();srv.close();console.log(bad?`ERGEBNIS: ${bad} Probleme`:'ERGEBNIS: keine Fehler gefunden');process.exit(bad?1:0)})();
