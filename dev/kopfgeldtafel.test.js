// Test v72: Anschlagtafel (js/84) – Aushänge je Stadt, Fortschritt über Kills/Siege, Einlösen, Nachrücken.
// Start: node dev/kopfgeldtafel.test.js [ordner-fuer-bilder]
const { chromium, devices } = require('playwright');const path=require('path'),http=require('http'),fs=require('fs');
const ROOT=path.resolve(__dirname,'..');const OUT=process.argv[2]||'';
function serve(){const s=http.createServer((q,r)=>{let p;try{p=decodeURIComponent(q.url.split('?')[0])}catch(e){r.writeHead(400);return r.end()}if(p==='/')p='/index.html';const f=path.join(ROOT,p);if((f!==ROOT&&!f.startsWith(ROOT+path.sep))||!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':{'.html':'text/html','.js':'text/javascript','.webp':'image/webp','.png':'image/png','.woff2':'font/woff2'}[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)});return new Promise(r=>s.listen(0,()=>r(s)))}
(async()=>{const srv=await serve();const br=await chromium.launch();let bad=0;if(OUT)fs.mkdirSync(OUT,{recursive:true});
 for(const [label,opts] of [['desktop',{viewport:{width:1400,height:900},deviceScaleFactor:1}],['handy',{...devices['Pixel 7'],deviceScaleFactor:1}]]){
  const ctx=await br.newContext(opts);const pg=await ctx.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));
  await pg.goto(`http://localhost:${srv.address().port}/index.html`);await pg.waitForTimeout(1500);
  const r=await pg.evaluate(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));newGame();ensureStory();S.story.pro=true;S.story.dlg=null;try{closeOverlay()}catch(e){}
    const o={};const T=S.towns[0];S.party.c=T.c;S.party.r=T.r;o.hier=!!townHere()&&townHere().id===T.id;
    delete S.tafel84;o.alt=JSON.stringify(tf84Stand());
    o.anzahl=tf84Tafel(T).length;o.dopp=new Set(tf84Tafel(T).map(b=>b.k)).size;
    // feste Tafel: 2 Wölfe, 2 Banditen mit Fernkampf, Sieg ohne Verletzte
    const l=S.tafel84.t[T.id]=[tf84Neu(T.id,[],'wolf'),tf84Neu(T.id,[],'banditFern'),tf84Neu(T.id,[],'heil')];l[0].n=2;l[1].n=2;
    S.roster.forEach(m=>m.deployed=true);showView('world');
    startBattle({foes:['wolf','wolf','dieb','dieb'],tier:0,biome:'ebene',reward:100,title:'Prüfung',place:T.name});await w(50);if(B.setup)beginFight();await w(50);
    const p=B.units.find(u=>u.side==='p'),f=B.units.filter(u=>u.side!=='p');
    p.weapon='schwert'in WEAPONS?'schwert':'knueppel';killUnit(f[0],p);killUnit(f[1],p);o.wolfNah=l[0].a;
    p.weapon='bogen';killUnit(f[2],p);o.banditNachEins=l[1].a;killUnit(f[3],p);killUnit(f[3],p);o.banditDoppelt=l[1].a;
    finishBattle('win');await w(300);o.heil=l[2].a;o.fertig=l.filter(tf84Fertig).length;try{closeOverlay()}catch(e){}B=null;
    // Zielleiste zeigt erfüllte Aushänge
    o.zl=zlZiele().filter(g=>/^tf84-/.test(g.id)&&g.bereit).length;
    // Einlösen in der Stadt
    showView('camp');campTab='stadt';renderCamp();await w(100);
    o.knoepfe=document.querySelectorAll('#view-camp .tf84-hol').length;const g0=S.gold,r0=S.renown||0,lohn=l[0].gold,id0=l[0].id;
    document.querySelector('#view-camp .tf84-hol[data-tf84="0"]').click();await w(150);
    o.gold=S.gold-g0===lohn;o.ruhm=(S.renown||0)-r0;o.stempel=(document.querySelector('#view-camp .tf84-stempel')||{}).textContent||'';
    o.nachgerueckt=S.tafel84.t[T.id].length===3&&S.tafel84.t[T.id][0].id!==id0&&S.tafel84.t[T.id][0].a===0;o.eingeloest=S.tafel84.eingeloest;
    o.extra=window.SOG_EXTRA()>=1;
    // kein Verfall: Tage vergehen, Tafel bleibt gleich
    const vor=JSON.stringify(S.tafel84.t[T.id].map(b=>b.id));S.day+=30;renderCamp();o.keinVerfall=JSON.stringify(S.tafel84.t[T.id].map(b=>b.id))===vor;
    o.nichtFertigKnopf=!document.querySelector('#view-camp .tf84-zettel:not(.fertig) .tf84-hol');
    document.querySelector('#view-camp .tf84').scrollIntoView({block:'center'});
    return o});
  if(OUT){await pg.waitForTimeout(100);const el=await pg.$('#view-camp .tf84');if(el)await el.screenshot({path:path.join(OUT,`anschlagtafel-${label}.png`)})}
  const chk=[['Stadt erkannt',r.hier],['alter Stand angelegt',/"eingeloest":0/.test(r.alt)],['3 Aushänge',r.anzahl===3],['keine doppelten Arten',r.dopp===3],
    ['Wölfe zählen (Nahkampf)',r.wolfNah===2],['Banditen nur mit Fernkampf',r.banditNachEins===1],['Toter zählt nicht doppelt',r.banditDoppelt===2],
    ['Sieg ohne Verletzte',r.heil===1],['3 erfüllt',r.fertig===3],['Zielleiste meldet',r.zl>=1],['3 Abholen-Knöpfe',r.knoepfe===3],
    ['Gold gutgeschrieben',r.gold],['Ruhm gutgeschrieben',r.ruhm===2],['Eingelöst! sichtbar',/Eingelöst!/.test(r.stempel)],['neuer Aushang rückt nach',r.nachgerueckt],
    ['Zähler',r.eingeloest===1&&r.extra],['kein Verfall',r.keinVerfall],['kein Knopf bei offenen',r.nichtFertigKnopf],['keine Seitenfehler',!errs.length]];
  for(const[n,ok]of chk){if(!ok)bad++;console.log(`${ok?'ok  ':'FEHLER'} [${label}] ${n}`)}
  if(errs.length)console.log(errs.join('\n'));if(bad)console.log(JSON.stringify(r));await ctx.close()}
 await br.close();srv.close();console.log(bad?`ERGEBNIS: ${bad} Fehler`:'ERGEBNIS: keine Fehler gefunden');process.exit(bad?1:0)})();
