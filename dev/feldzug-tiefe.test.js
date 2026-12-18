// Test v69: Legendenstufen (js/56), Lehen (js/57), Kriege zum Mitspielen (js/58). Start: node dev/feldzug-tiefe.test.js [ordner-fuer-bilder]
const { chromium, devices } = require('playwright');const path=require('path'),http=require('http'),fs=require('fs');
const ROOT=path.resolve(__dirname,'..');const OUT=process.argv[2]||'';
function serve(){const s=http.createServer((q,r)=>{let p;try{p=decodeURIComponent(q.url.split('?')[0])}catch(e){r.writeHead(400);return r.end()}if(p==='/')p='/index.html';const f=path.join(ROOT,p);if((f!==ROOT&&!f.startsWith(ROOT+path.sep))||!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':{'.html':'text/html','.js':'text/javascript','.webp':'image/webp','.woff2':'font/woff2'}[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)});return new Promise(r=>s.listen(0,()=>r(s)))}
(async()=>{const srv=await serve();const br=await chromium.launch();let bad=0;
 for(const [label,opts] of [['desktop',{viewport:{width:1400,height:900},deviceScaleFactor:1}],['handy',{...devices['iPhone 13']}]]){
  const ctx=await br.newContext(opts);const pg=await ctx.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));
  await pg.goto(`http://localhost:${srv.address().port}/index.html`);await pg.waitForTimeout(1500);
  // 8) Legendenstufen
  const a=await pg.evaluate(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));newGame();ensureStory();S.story.pro=true;S.story.dlg=null;try{closeOverlay()}catch(e){}
    const o={};S.renown=1530;const st0=S.stash.length,lo0=(S.legOwned||[]).length;const n=[];goalCheck(n);
    o.stufe=S.fz.leg;o.notes=n.filter(x=>/Legendenstufe/.test(x)).length;o.gaben=S.stash.length-st0;o.sterne=(crestSVG(S.crest).match(/<path d="M[\d.]+ 0.6/g)||[]).length;
    showView('world');await w(300);o.tafel=/Legendenstufe 7/.test((document.querySelector('.fz-tafel')||{}).textContent||'');
    // 7) Lehen
    S.gold=200000;let spot=null;for(let r=0;r<WR&&!spot;r++)for(let c=0;c<WC&&!spot;c++){const t=wtile(c,r);if(t&&passable(t)&&!poiAt(c,r)&&!S.towns.some(x=>hdist(x.c,x.r,c,r)<5)&&hdist(c,r,S.party.c,S.party.r)<12)spot={c,r}}
    S.party={c:spot.c,r:spot.r};renderWorld();await w(200);o.knopf=!!$('lehen-gruenden')&&!$('lehen-gruenden').disabled;$('lehen-gruenden').click();await w(200);
    o.lehen=!!S.lehen57;for(let i=0;i<4;i++){$('lehen-bau').click();await w(80)}o.lehenStufe=S.lehen57.stufe;o.graf=!$('lehen-bau');
    const res=S.roster[0];res.deployed=false;const xp0=res.xp+res.lvl*1e4,r0=S.renown;for(let i=0;i<8;i++){S.day++;warDay()}o.reserveLernt=res.xp+res.lvl*1e4>xp0;o.ruhm=S.renown>r0;
    S.roster.forEach(m=>m.hp=1);restDay();o.heil=S.roster.every(m=>m.hp>=eff(m).hpMax);
    // 6) Krieg mit Front
    ensureVoelker();const al=VKEYS.find(k=>VOELKER[k].feind&&!VOELKER[k].hostile&&VOELKER[VOELKER[k].feind]&&!VOELKER[VOELKER[k].feind].hostile);const fe=VOELKER[al].feind;S.bund[al]=true;startWar(al,[]);
    frontenPflegen();const fr=S.clash.find(x=>x.front58===fe);o.front=!!fr;o.ziel=zielListe().some(z=>z.k==='front-'+fe);
    S.party={c:fr.c,r:fr.r};const p=openClash(fr);await w(150);o.overlay=!!$('fr-ja');$('fr-ja').click();const bt=await p;o.allies=(bt.allies||[]).length;
    // Kampf: Sieg direkt eintragen
    S.roster.forEach(m=>{m.hp=eff(m).hpMax;m.deployed=true});startBattle(bt);await w(50);beginFight();B.units.filter(u=>u.side==='e').forEach(u=>{u.dead=true;u.hp=0});checkEnd();await w(1200);try{closeOverlay()}catch(e){}B=null;showView('world');
    o.lage=S.krieg[fe]?S.krieg[fe].lage58:'beendet';o.frontBleibt=S.clash.some(x=>x.front58===fe);
    const hatSied=(S.pois||[]).some(p=>p.volk===fe);o.hatSied=hatSied;const n2=[];krLage(fe,100,n2,'Test');o.besiegt=!!S.besiegt[fe];o.frontWeg=!S.clash.some(x=>x.front58===fe);o.herr=!hatSied||(S.pois||[]).some(p=>p.herr58===al);
    clashDay();o.nachTag=true;save();o.gespeichert=/lehen57/.test(JSON.stringify(load()));renderWorld();await w(200);return o});
  if(OUT){await pg.evaluate(()=>{try{S.story.dlg=null;closeOverlay()}catch(x){}const e=document.querySelector('.lehen57');if(e)e.scrollIntoView({block:'center'})});await pg.waitForTimeout(400);await pg.screenshot({path:path.join(OUT,`lehen-${label}.png`)})}
  const ok=a.stufe===7&&a.notes>=1&&a.gaben>=3&&a.sterne===5&&a.tafel&&a.knopf&&a.lehen&&a.lehenStufe===5&&a.graf&&a.reserveLernt&&a.ruhm&&a.heil&&a.front&&a.ziel&&a.overlay&&a.allies>=1&&a.lage>=34&&a.frontBleibt&&a.besiegt&&a.frontWeg&&a.herr&&a.gespeichert&&!errs.length;if(!ok)bad++;
  console.log(ok?'OK ':'!! ',label,JSON.stringify(a),errs.join(' | '));await ctx.close()}
 await br.close();srv.close();console.log(bad?`ERGEBNIS: ${bad} Probleme`:'ERGEBNIS: keine Fehler gefunden');process.exit(bad?1:0)})();
