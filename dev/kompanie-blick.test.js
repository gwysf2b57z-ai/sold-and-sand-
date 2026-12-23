// Test: Kompanie auf einen Blick und Ausrüsten ohne Umwege (js/310, js/311).
// Start: node dev/kompanie-blick.test.js [ordner-fuer-bilder] [iphone|klein|tablet|desktop]
const { chromium, devices } = require('playwright');const path=require('path'),http=require('http'),fs=require('fs');
const ROOT=path.resolve(__dirname,'..');const OUT=process.argv[2]||path.join(ROOT,'production/qa/evidence/kompanie-blick');
const TYP={'.html':'text/html','.js':'text/javascript','.webp':'image/webp','.woff2':'font/woff2'};
function serve(){const s=http.createServer((q,r)=>{let p;try{p=decodeURIComponent(q.url.split('?')[0])}catch(e){r.writeHead(400);return r.end()}if(p==='/')p='/index.html';const f=path.join(ROOT,p);if(!f.startsWith(ROOT+path.sep)||!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':TYP[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)});return new Promise(r=>s.listen(0,()=>r(s)))}
/** Volle Kompanie mit offenen Punkten und gefülltem Lager. */
function aufbau(){newGame();ensureStory();S.story.pro=true;S.story.dlg=null;closeOverlay();
  for(const t of S.towns)while((t.recruits||[]).length&&S.roster.length<MAX_ROSTER){const m=t.recruits.shift();delete m.tipp85;m.bio=[];S.roster.push(m)}
  S.roster.forEach((m,i)=>{m.deployed=i<MAX_DEP;m.lvl=3+i%4;m.points=i<3?1:0;m.tp=i%3?0:2});
  S.stash=[{t:'w',k:'langbogen'},{t:'w',k:'armbrust'},{t:'w',k:'schleuder',q:2},{t:'w',k:'schleuder'}];
  Object.keys(ARMORS).filter(k=>k!=='kleidung'&&!ARMORS[k].legendary).slice(0,6).forEach(k=>S.stash.push({t:'a',k}));Object.keys(TRINKETS).slice(0,5).forEach(k=>S.stash.push({t:'t',k}));
  S.gold=3000;campTab='kompanie';sheetTab='werte';campSel=S.roster[0].id;showView('camp')}
const FAELLE=[['iphone',{...devices['iPhone 15'],viewport:{width:393,height:760},defaultBrowserType:undefined},1],['klein',{...devices['iPhone SE'],viewport:{width:375,height:667},defaultBrowserType:undefined},1],
  ['tablet',{viewport:{width:768,height:1024}},0],['desktop',{viewport:{width:1400,height:900}},0]];
(async()=>{const srv=await serve(),br=await chromium.launch();let bad=0;fs.mkdirSync(OUT,{recursive:true});
 for(const [label,opts,handy] of FAELLE.filter(f=>!process.argv[3]||f[0]===process.argv[3])){const ctx=await br.newContext({...opts,serviceWorkers:'block'}),pg=await ctx.newPage(),errs=[];pg.on('pageerror',e=>errs.push(e.message));
  await pg.goto(`http://localhost:${srv.address().port}/index.html`);await pg.waitForTimeout(1500);await pg.evaluate(aufbau);await pg.waitForTimeout(4500);
  await pg.evaluate(()=>{closeOverlay();renderCamp();scrollTo(0,0)});
  const o={};
  // 1. Alles Wichtige ohne Scrollen im Bild
  o.sichtbar=await pg.evaluate(()=>{const nav=document.querySelector('#bnav'),u=nav.offsetHeight?nav.getBoundingClientRect().top:innerHeight;return ['.rlist .rentry:last-of-type','.kb311 .slot.s-w','.kb311 .slot.s-t','.akt311 [data-akarte]','.akt311 [data-act="tree"]',...(innerHeight>=760?['.srow.ap']:[])].every(q=>{const e=document.querySelector(q);if(!e)return false;const r=e.getBoundingClientRect();return r.top>=0&&r.bottom<=u&&r.width>0})});
  o.breite=await pg.evaluate(()=>document.documentElement.scrollWidth<=innerWidth);
  o.einmal=await pg.evaluate(()=>document.querySelectorAll('#view-camp [data-akarte]').length===1&&document.querySelectorAll('#view-camp .sheet [data-act="tree"]').length===1);
  await pg.screenshot({path:path.join(OUT,`kompanie-${label}.png`)});
  // 2. Söldner wechseln mit einem Tipp, Knöpfe in jedem Reiter
  await pg.click('.rlist .rentry:nth-of-type(2)');o.wechsel=await pg.evaluate(()=>campSel===S.roster[1].id&&!!document.querySelector('.kb311 .sh-who'));
  await pg.click('.subtabs [data-tab="wesen"]');o.jederReiter=await pg.evaluate(()=>!!document.querySelector('.akt311 [data-akarte]')&&document.querySelectorAll('.slots .slot').length===3);
  await pg.click('.subtabs [data-tab="werte"]');
  // 3. Ausrüsten: Fenster bleibt offen, Bestand bleibt erhalten, zurück geht mit einem Tipp
  const zahl=()=>pg.evaluate(()=>S.stash.length);const vor=await zahl();const alt=await pg.evaluate(()=>S.roster[1].armor);
  await pg.click('.slot.s-a');await pg.waitForTimeout(400);await pg.screenshot({path:path.join(OUT,`ausruesten-${label}.png`)});
  o.dialogBreite=await pg.evaluate(()=>{const d=document.querySelector('.dlg310');return d.scrollWidth<=d.clientWidth+1&&d.getBoundingClientRect().right<=innerWidth+1&&document.querySelector('.aw-zu').getBoundingClientRect().bottom<=innerHeight});
  const k=await pg.getAttribute('.aw-liste .aw-k','data-eq');await pg.click('.aw-liste .aw-k');
  o.angelegt=await pg.evaluate(k=>S.roster[1].armor===k&&!!document.querySelector('.aw310')&&/angelegt/.test(document.querySelector('.aw-m').textContent),k);
  o.bestand=(await zahl())===(alt==='kleidung'?vor-1:vor);
  if(alt!=='kleidung'){await pg.click(`.aw-liste [data-eq="${alt}"]`);o.zurueck=await pg.evaluate(a=>S.roster[1].armor===a,alt)}
  await pg.click('[data-aws="t"]');await pg.click('.aw-liste .aw-k');o.beigabe=await pg.evaluate(()=>!!S.roster[1].trinket);await pg.click('.aw-cur [data-eq=""]');o.ablegen=await pg.evaluate(()=>!S.roster[1].trinket);
  await pg.click('[data-aw="1"]');o.naechster=await pg.evaluate(()=>AW310.id===S.roster[2].id&&campSel===S.roster[2].id);
  // 4. Bestes Exemplar mit Meisterstufe, Empfehlung nur innerhalb der Kampfweise
  o.meister=await pg.evaluate(()=>lager310('w').find(x=>x.k==='schleuder').q===2);
  o.weise=await pg.evaluate(()=>{const m=S.roster.find(x=>weise310(x.weapon)!=='fern');return !m||!staerker310(m,{t:'w',k:'langbogen',q:0})});
  o.kopie=await pg.evaluate(()=>{const m=S.roster[0],a=JSON.stringify(m);aenderung310(m,{t:'a',k:Object.keys(ARMORS)[2],q:0});wert310(m,{t:'w',k:'langbogen',q:0});return JSON.stringify(m)===a});
  await pg.click('.aw-zu');o.zu=await pg.evaluate(()=>!document.querySelector('.aw310'));
  // 5. Zeughaus: eine Warengruppe, „Geben“ aus dem Lager
  await pg.evaluate(()=>{campTab='zeughaus';renderCamp();scrollTo(0,0)});await pg.click('[data-zhw="l"]');
  o.gruppe=await pg.evaluate(()=>[...document.querySelectorAll('.ishop .icard')].filter(e=>e.offsetHeight).length===S.stash.length);
  await pg.waitForTimeout(200);await pg.screenshot({path:path.join(OUT,`zeughaus-${label}.png`)});
  await pg.click('.ishop .geben310:visible');await pg.waitForTimeout(300);await pg.screenshot({path:path.join(OUT,`geben-${label}.png`)});
  const g=await pg.getAttribute('[data-an]','data-an');await pg.click('[data-an]');
  o.gegeben=await pg.evaluate(g=>campSel==g&&!!document.querySelector('.aw310')&&/angelegt/.test(document.querySelector('.aw-m').textContent),g);await pg.click('.aw-zu');
  // 6. Werte steigern und leere Kompanie
  await pg.evaluate(()=>{campTab='kompanie';campSel=S.roster[0].id;renderCamp()});await pg.click('.akt311 [data-akarte]');await pg.waitForTimeout(300);o.karten=await pg.evaluate(()=>!!document.querySelector('#ak-layer'));await pg.evaluate(()=>akSchliessen());
  o.leer=await pg.evaluate(()=>{const r=S.roster;S.roster=[];renderCamp();const ok=/Keine Leute/.test($('view-camp').textContent);S.roster=r;renderCamp();return ok});
  o.protokoll=await pg.evaluate(()=>!errLogRead().some(e=>/kompanie|zeughaus|ausruesten/.test(e.kind)));
  const ok=Object.values(o).every(Boolean)&&!errs.length;if(!ok)bad++;console.log(ok?'OK ':'!! ',label,JSON.stringify(o),errs.join(' | '));await ctx.close()}
 await br.close();srv.close();console.log(bad?`ERGEBNIS: ${bad} Probleme`:'ERGEBNIS: keine Fehler gefunden');process.exit(bad?1:0)})();
