// Test v72: Waffenruhm (js/80) – Kills an der Waffe, Rang, Name, Bonus, Anzeige, Meldung nach dem Kampf.
// Start: node dev/waffenruhm.test.js [ordner-fuer-bilder]
const { chromium, devices } = require('playwright');const path=require('path'),http=require('http'),fs=require('fs');
const ROOT=path.resolve(__dirname,'..');const OUT=process.argv[2]||path.join(ROOT,'production/qa/evidence/v72');
function serve(){const s=http.createServer((q,r)=>{let p;try{p=decodeURIComponent(q.url.split('?')[0])}catch(e){r.writeHead(400);return r.end()}if(p==='/')p='/index.html';const f=path.join(ROOT,p);if((f!==ROOT&&!f.startsWith(ROOT+path.sep))||!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':{'.html':'text/html','.js':'text/javascript','.webp':'image/webp','.png':'image/png','.woff2':'font/woff2'}[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)});return new Promise(r=>s.listen(0,()=>r(s)))}
(async()=>{const srv=await serve();const br=await chromium.launch();let bad=0;fs.mkdirSync(OUT,{recursive:true});
 for(const [label,opts] of [['desktop',{viewport:{width:1400,height:900},deviceScaleFactor:1}],['handy',{...devices['Pixel 7'],deviceScaleFactor:1}]]){
  const ctx=await br.newContext(opts);const pg=await ctx.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));
  await pg.goto(`http://localhost:${srv.address().port}/index.html`);await pg.waitForTimeout(1500);
  const r=await pg.evaluate(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));newGame();ensureStory();S.story.pro=true;S.story.dlg=null;try{closeOverlay()}catch(e){}
    showView('world');S.roster.forEach(m=>m.deployed=true);const o={};const m=S.roster[0];
    delete m.wr;const d0=wrOf(m);o.alt=d0.n===0&&d0.r===0&&d0.k===m.weapon;o.extra0=window.SOG_EXTRA();
    startBattle({foes:['dieb','dieb'],tier:0,biome:'ebene',reward:100,title:'Prüfung',place:'Eschenrode'});await w(50);if(B.setup)beginFight();await w(50);
    const u=B.units.find(x=>x.side==='p'&&x.ref===m),f=B.units.filter(x=>x.side!=='p');
    m.wr.n=4;f[0].dead=true;f[0].hp=0;tKill(u,f[0]);o.n=m.wr.n;o.r=m.wr.r;o.name=m.wr.name;
    const hc=hitChance(u,f[1]);o.mod=(hc.mods||[]).some(x=>/Waffenruhm/.test(x[0])&&x[1]===1);
    o.extra1=window.SOG_EXTRA();o.ups=(B.wr80||[]).length;
    f.forEach(x=>{x.dead=true;x.hp=0});finishBattle('win');await w(400);
    const box=document.querySelector('#overlay-root .wr80-box');o.box=box?box.textContent:'';
    return o});
  if(label==='desktop')await pg.locator('#overlay-root .dialog').screenshot({path:path.join(OUT,'waffenruhm-meldung.png')}).catch(e=>console.log('shot',e.message));
  const r2=await pg.evaluate(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));try{closeOverlay()}catch(e){}B=null;const o={};const m=S.roster[0];
    o.slot=slotHTML(m,'w');m.wr.n=60;m.wr.r=4;m.wr.name+=' der Alte';o.slot4=slotHTML(m,'w');
    // Waffenwechsel: Ruhm wandert mit dem Gegenstand ins Lager und zurück
    const alt=m.weapon,nk=Object.keys(WEAPONS).find(k=>k!==alt&&!WEAPONS[k].legendary);S.stash.push({t:'w',k:nk});
    equipItem(m,'w',nk);const it=S.stash.find(x=>x.t==='w'&&x.k===alt&&x.wr);o.imLager=!!it&&it.wr.n===60;o.neuLeer=wrOf(m).n===0;
    equipItem(m,'w',alt);o.zurueck=wrOf(m).n===60&&!S.stash.some(x=>x.wr&&x.k===alt);
    showView('camp');campTab='kompanie';renderCamp();await w(400);const s=document.querySelector('.slot.s-w .wr80');o.dom=s?s.textContent:'';return o});
  if(label==='desktop'){const el=pg.locator('.slot.s-w').first();if(await el.count())await el.screenshot({path:path.join(OUT,'waffenruhm-slot.png')}).catch(e=>console.log('shot',e.message))}
  const ok={alt:r.alt,rang1:r.n===5&&r.r===1&&/^[A-ZÄÖÜ][a-zäöüß]+$/.test(r.name),bonus:r.mod,extra:r.extra1===r.extra0+1,meldung:/Gezeichnet/.test(r.box)&&r.box.includes(r.name),
    slot:/Gezeichnet/.test(r2.slot)&&r2.slot.includes(r.name),slot4:/Legendär \(\+4 Treffer\)/.test(r2.slot4),lager:r2.imLager&&r2.neuLeer&&r2.zurueck,dom:/Legendär/.test(r2.dom),fehler:errs.length===0};
  for(const [k,v] of Object.entries(ok)){if(!v)bad++;console.log(`${label} ${v?'OK ':'FEHLER'} ${k}`)}
  if(errs.length)console.log(errs.slice(0,5).join('\n'));console.log(label,JSON.stringify({name:r.name,box:r.box,dom:r2.dom}));await ctx.close()}
 await br.close();srv.close();console.log(bad?`ERGEBNIS: ${bad} Fehler`:'ERGEBNIS: keine Fehler gefunden');process.exit(bad?1:0)})();
