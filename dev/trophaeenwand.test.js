// Test v72: Trophäenwand (js/81) – Trophäen nach Erzfeind/Wagnis/Glutherold, Wand im Lager, Bonus je 5.
// Start: node dev/trophaeenwand.test.js [ordner-fuer-bilder]
const { chromium, devices } = require('playwright');const path=require('path'),http=require('http'),fs=require('fs');
const ROOT=path.resolve(__dirname,'..');const OUT=process.argv[2]||'';
function serve(){const s=http.createServer((q,r)=>{let p;try{p=decodeURIComponent(q.url.split('?')[0])}catch(e){r.writeHead(400);return r.end()}if(p==='/')p='/index.html';const f=path.join(ROOT,p);if((f!==ROOT&&!f.startsWith(ROOT+path.sep))||!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':{'.html':'text/html','.js':'text/javascript','.webp':'image/webp','.png':'image/png','.woff2':'font/woff2'}[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)});return new Promise(r=>s.listen(0,()=>r(s)))}
(async()=>{const srv=await serve();const br=await chromium.launch();let bad=0;if(OUT)fs.mkdirSync(OUT,{recursive:true});
 for(const [label,opts] of [['desktop',{viewport:{width:1400,height:900},deviceScaleFactor:1}],['handy',{...devices['Pixel 7'],deviceScaleFactor:1}]]){
  const ctx=await br.newContext(opts);const pg=await ctx.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));
  await pg.goto(`http://localhost:${srv.address().port}/index.html`);await pg.waitForTimeout(1500);
  const r=await pg.evaluate(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));newGame();ensureStory();S.story.pro=true;S.story.dlg=null;try{closeOverlay()}catch(e){}
    showView('world');S.roster.forEach(m=>m.deployed=true);const o={};
    // Alter Spielstand ohne Feld
    delete S.troph81;delete S.troph81b;o.alt=JSON.stringify(tw81());
    // Reine Erkennung
    const P={side:'p',ref:S.roster[0],dead:false};
    o.nem=tw81Erkenne({units:[P,{side:'e',nem:3,dead:true,name:'Grimwald',killedBy:S.roster[0].id}],contract:{}},'win',()=>true).map(t=>t.typ+':'+t.sieger).join();
    o.nemFlucht=tw81Erkenne({units:[P,{side:'e',nem:3,dead:true,fled:true,name:'X'}],contract:{}},'win',()=>true).length;
    o.nemLebt=tw81Erkenne({units:[P,{side:'e',nem:3,dead:true,name:'X'}],contract:{}},'win',()=>false).length;
    o.verloren=tw81Erkenne({units:[P,{side:'e',nem:3,dead:true,name:'X'}],contract:{}},'retreat',()=>true).length;
    const hk=Object.keys(ASH_HERALDS)[0];o.herold=tw81Erkenne({units:[P,{side:'e',foe:hk,dead:true}],contract:{ash:{site:1,k:hk}}},'win',()=>true).map(t=>t.typ).join();
    o.koenig=tw81Erkenne({units:[P,{side:'e',dead:true,name:'König',hpMax:500}],contract:{ash:{schlund:1,wave:3}}},'win',()=>true).map(t=>t.typ).join();
    // Echter Kampf: Wagnis gewonnen
    const R0=S.renown||0;startBattle({foes:['dieb','dieb'],tier:0,biome:'ebene',reward:100,title:'Wagnis',place:'Eschenrode',wag67:{sk:1,plus:1,ref:10,refHp:10,ruhm:5}});await w(50);if(B.setup)beginFight();await w(50);
    B.units.filter(u=>u.side!=='p').forEach(u=>{u.dead=true;u.hp=0;u.killedBy=S.roster[0].id});finishBattle('win');await w(1300);
    o.n1=S.troph81.length;o.t1=S.troph81[0]&&(S.troph81[0].typ+'|'+S.troph81[0].sieger+'|'+S.troph81[0].d);o.sieger=S.roster[0].name+'|'+S.day;
    o.toast=[...document.querySelectorAll('details.abk-more .leise340')].map(x=>x.textContent).join(' ');/* seit v97 im Bericht statt Einblendung */try{closeOverlay()}catch(e){}B=null;
    // Bonus je 5
    for(let i=0;i<3;i++)tw81Add({typ:['nem','herold','boss'][i],name:['Grimwald der Hagere','Glutherold Varn','Räuberhauptmann'][i],sieger:S.roster[1%S.roster.length].name});
    o.b4=S.troph81b;const R4=S.renown;o.msg5=tw81Add({typ:'koenig',name:'Der Aschenkönig',sieger:S.roster[0].name}).join();o.b5=S.troph81b;o.ruhm=S.renown-R4;
    // Wand im Lager
    showView('camp');campTab='lager';renderCamp();await w(200);const s=document.querySelector('#view-camp .tw81');
    o.wand=!!s;o.voll=s?s.querySelectorAll('.tw81-p.voll').length:0;o.leer=s?s.querySelectorAll('.tw81-p.leer').length:0;o.leerTxt=s?/noch nicht errungen/.test(s.textContent):false;
    o.bad=s?/undefined|NaN/.test(s.innerText):true;o.sog=window.SOG_EXTRA();
    o.fehlerLog=(typeof errLogRead==='function'?errLogRead():[]).filter(e=>/trophaeenwand/.test(JSON.stringify(e))).length;
    if(s)s.scrollIntoView({block:'start'});return o});
  if(OUT){await pg.waitForTimeout(4000);await pg.evaluate(()=>document.querySelectorAll('.tw81-toast').forEach(x=>x.remove()));const el=await pg.$('#view-camp .tw81');if(el)await el.screenshot({path:path.join(OUT,`trophaeenwand-${label}.jpg`),type:'jpeg',quality:60})}
  const ok=r.alt==='[]'&&r.nem===('nem:'+r.sieger.split('|')[0])&&r.nemFlucht===0&&r.nemLebt===0&&r.verloren===0&&r.herold==='herold'&&r.koenig==='koenig'
    &&r.n1===1&&r.t1===('wagnis|'+r.sieger)&&/Neue Trophäe!/.test(r.toast)&&r.b4===0&&r.b5===1&&r.ruhm===30&&/5 Trophäen/.test(r.msg5)
    &&r.wand&&r.voll===5&&r.leer===5&&r.leerTxt&&!r.bad&&r.sog>=5&&!r.fehlerLog&&!errs.length;if(!ok)bad++;
  console.log(ok?'OK ':'!! ',label,JSON.stringify(r),errs.join(' | '));await ctx.close()}
 await br.close();srv.close();console.log(bad?`ERGEBNIS: ${bad} Probleme`:'ERGEBNIS: keine Fehler gefunden');process.exit(bad?1:0)})();
