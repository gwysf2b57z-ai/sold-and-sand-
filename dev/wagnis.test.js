// Test v70: Wagnis-Aufträge (js/67). Start: node dev/wagnis.test.js [kaempfe]
// (a) Brett zeigt Wagnis-Auftrag (Screenshots Desktop + Pixel 7), (b) Balance: Stufe-15-Kompanie gegen Schädel 2.
const { chromium, devices } = require('playwright');const path=require('path'),http=require('http'),fs=require('fs');
const ROOT=path.resolve(__dirname,'..');const OUT=path.join(ROOT,'production/qa/evidence/v70');const N=+(process.argv[2]||6),BASIS=+(process.argv[3]||0);
function serve(){const s=http.createServer((q,r)=>{let p;try{p=decodeURIComponent(q.url.split('?')[0])}catch(e){r.writeHead(400);return r.end()}if(p==='/')p='/index.html';const f=path.join(ROOT,p);
  if((f!==ROOT&&!f.startsWith(ROOT+path.sep))||!fs.existsSync(f)){r.writeHead(404);return r.end()}
  const ty={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.webp':'image/webp','.png':'image/png','.svg':'image/svg+xml'}[path.extname(f)]||'application/octet-stream';
  r.writeHead(200,{'Content-Type':ty});fs.createReadStream(f).pipe(r)});return new Promise(res=>s.listen(0,()=>res(s)))}
(async()=>{fs.mkdirSync(OUT,{recursive:true});const srv=await serve();const br=await chromium.launch();let bad=0;const port=srv.address().port;
 for(const [label,opts] of [['desktop',{viewport:{width:1400,height:900},deviceScaleFactor:2}],['pixel7',{...devices['Pixel 7']}]]){
  const ctx=await br.newContext(opts);const pg=await ctx.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));
  await pg.goto(`http://localhost:${port}/index.html`);await pg.waitForTimeout(1500);
  const a=await pg.evaluate(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));newGame();try{ensureStory();S.story.pro=true;S.story.dlg=null}catch(e){}if(typeof closeOverlay==='function')closeOverlay();
   S.day=10;const T=S.towns[0];S.party={c:T.c,r:T.r};refreshTown(T);campTab='auftraege';showView('camp');await w(400);
   const k=document.querySelector('#view-camp .card.wag67');if(k)k.scrollIntoView({block:'center'});await w(200);
   return {wag:T.contracts.filter(c=>c.wag67).length,karte:!!k,text:k?k.querySelector('.wag67-lohn').textContent:''}});
  await pg.screenshot({path:path.join(OUT,`wagnis-${label}.png`)});
  const ok=a.wag===1&&a.karte&&/Meisterhafter Fund/.test(a.text)&&!errs.length;if(!ok)bad++;
  console.log(ok?'OK ':'!! ',label,JSON.stringify(a),errs.join(' | '));
  if(label==='desktop'){
   const res=await pg.evaluate(async([N,BASIS])=>{const w=ms=>new Promise(r=>setTimeout(r,ms));SPEED=400;
    newGame();try{ensureStory();S.story.pro=true;S.story.dlg=null}catch(e){}if(typeof closeOverlay==='function')closeOverlay();
    S.day=14;const ak=Object.keys(ARMORS).filter(k=>!ARMORS[k].legendary&&!ARMORS[k].natural&&ARMORS[k].price>0&&(ARMORS[k].tier||0)===3)[0];const bgs=Object.keys(BGS);while(S.roster.length<6)S.roster.push(makeMerc(bgs[S.roster.length%bgs.length]));
    S.roster.forEach(m=>{while((m.lvl||1)<15){m.lvl=(m.lvl||1)+1;levelStats(m)}if(ak)m.armor=ak;m.wq=2;m.aq=2;m.hp=eff(m).hpMax;m.deployed=true});
    const T=S.towns[0];S.party={c:T.c,r:T.r};refreshTown(T);const snap=JSON.stringify(S);const out=[];
    for(let i=0;i<N;i++){S=JSON.parse(snap);const T2=S.towns[0];if(i>=(+BASIS||0)){T2.stamp=-999;try{refreshTown(T2)}catch(e){}}const c=i<(+BASIS||0)?{...T2.contracts.find(x=>!x.wag67)}:wag67Make(T2,2);const w0=S.wins;startBattle(c);await w(200);if(B.setup)beginFight();
     const t0=Date.now();const nf=(c.foes||[]).length,pl=c.wag67?c.wag67.plus:0,pw=c.wag67?c.wag67.pw:0;
     while(B&&!B.over&&Date.now()-t0<150000){const u=B.order[B.idx];if(u&&!u.dead&&u.side==='p'&&!B.busy)await runAI(u);await w(10);if(B&&B.round>45){finishBattle('retreat');break}}
     const P=B.units.filter(u=>u.side==='p'),E=B.units.filter(u=>u.side==='e');out.push({wag:!!c.wag67,np:P.length,lebP:P.filter(u=>!u.dead).length,lebE:E.filter(u=>!u.dead).length,pMs:Math.round(P.reduce((a,u)=>a+u.ms,0)/P.length),eMs:Math.round(E.reduce((a,u)=>a+u.ms,0)/E.length),eHp:Math.round(E.reduce((a,u)=>a+u.hpMax,0)/E.length),pHp:Math.round(P.reduce((a,u)=>a+u.hpMax,0)/P.length),sieg:S.wins>w0,runden:B?B.round:0,feinde:nf,plus:pl,pw,stash:S.stash.length,siege:(S.wag67||{}).siege||0});
     await w(1500);try{closeOverlay()}catch(e){}B=null;showView('world');await w(300)}
    return out},[N,BASIS]);
   const rw=res.filter(x=>x.wag),s=rw.filter(x=>x.sieg).length;res.forEach(x=>console.log('   Kampf',JSON.stringify(x)));
   console.log(`SIEGQUOTE Schädel 2: ${s}/${rw.length} = ${Math.round(s/Math.max(1,rw.length)*100)} %`);
   if(errs.length){bad++;console.log('!! pageerror',errs.join(' | '))}}
  await ctx.close()}
 await br.close();srv.close();console.log(bad?`ERGEBNIS: ${bad} Probleme`:'ERGEBNIS: keine Fehler gefunden');process.exit(bad?1:0)})();
