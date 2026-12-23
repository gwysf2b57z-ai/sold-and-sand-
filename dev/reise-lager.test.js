// Test v63: Reise-Entscheidungen mit Nachklang + Gespräche am Lagerfeuer. Start: node dev/reise-lager.test.js [ordner-fuer-bilder]
const { chromium, devices } = require('playwright');const path=require('path'),http=require('http'),fs=require('fs');
const ROOT=path.resolve(__dirname,'..');const OUT=process.argv[2]||'';
function serve(){const s=http.createServer((q,r)=>{let p;try{p=decodeURIComponent(q.url.split('?')[0])}catch(e){r.writeHead(400);return r.end()}if(p==='/')p='/index.html';const f=path.join(ROOT,p);let ok=false;try{ok=f.startsWith(ROOT+path.sep)&&fs.statSync(f).isFile()}catch(e){}if(!ok){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':{'.html':'text/html','.js':'text/javascript','.webp':'image/webp','.png':'image/png'}[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)});return new Promise(r=>s.listen(0,()=>r(s)))}
(async()=>{const srv=await serve();const br=await chromium.launch();let bad=0;
 for(const [label,opts] of [['desktop',{viewport:{width:1400,height:900},deviceScaleFactor:2}],['handy',{...devices['Pixel 7']}]]){
  const ctx=await br.newContext(opts);const pg=await ctx.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));
  await pg.goto(`http://localhost:${srv.address().port}/index.html`);await pg.waitForTimeout(1500);
  const shot=async n=>{if(OUT)await pg.screenshot({path:path.join(OUT,`${n}-${label}.png`)})};
  // 1) Alle Weg-Szenen, jede Antwort einmal
  const r1=await pg.evaluate(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));SPEED=400;newGame();showView('world');
   S.roster.push(makeMerc('moench',{lvl:3}),makeMerc('dieb',{lvl:2}),makeMerc('soeldner',{lvl:2}));S.gold=2000;S.food=20;
   const o={txt:[],battles:0,scenes:0};
   for(const sc of WEGE)for(let i=0;i<sc.o.length;i++){S.wegDone=WEGE.filter(x=>x!==sc).map(x=>x.id);const p=runWeg();await w(10);
     const bt=document.querySelectorAll('#overlay-root button[data-w48]');bt[i].click();await w(10);o.txt.push(document.querySelector('#overlay-root .dialog').innerText);document.getElementById('weg-ok').click();const b=await p;if(b)o.battles++;o.scenes++}
   o.nach=S.wegNach.length;o.wege=JSON.stringify(S.wege);
   // 2) Alle Nachklänge
   let n=0;S.wegNach=Object.keys(NACH).map(id=>({tag:S.day,id}));
   while((S.ruhe340={},sagaDue())&&n<60){const p=runSaga();await w(10);const b=document.querySelector('#overlay-root button[data-w48]');if(b)b.click();await w(10);o.txt.push(document.querySelector('#overlay-root .dialog').innerText);document.getElementById('weg-ok').click();const bb=await p;if(bb)o.battles++;n++}
   o.nachDone=n;o.bad=o.txt.filter(t=>/undefined|NaN|\{[a-zA-Z]+\}/.test(t));return o});
  const ok1=r1.scenes>=30&&r1.nachDone===Object.keys(await pg.evaluate(()=>NACH)).length&&!r1.bad.length&&!errs.length;if(!ok1)bad++;
  console.log(ok1?'OK ':'!! ',label,'Szenen',r1.scenes,'Kämpfe',r1.battles,'Nachklänge',r1.nachDone,'Wege',r1.wege,r1.bad.slice(0,2),errs.slice(0,3));
  // Bildschirm: eine Weg-Szene
  await pg.evaluate(()=>{S.wegDone=WEGE.filter(x=>x.id!=='fluechtlinge').map(x=>x.id);window.__p=runWeg()});await pg.waitForTimeout(300);await shot('weg-szene');
  await pg.evaluate(()=>document.querySelector('#overlay-root button[data-w48]').click());await pg.waitForTimeout(200);await shot('weg-folge');
  await pg.evaluate(()=>document.getElementById('weg-ok').click());
  // 3) Gespräche: viele Tage, alle Arten
  const r3=await pg.evaluate(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));const arts={};let txt=[];
   for(let i=0;i<300;i++){const g=lagerGespraech();arts[g.art]=(arts[g.art]||0)+1;txt.push(g.z.join(' '),g.w||'')}
   S.wegeLog.push({tag:S.day,id:'brunnen',achse:'gier'});const gm=lagerGespraech();
   // Reisetage erzeugen Gespräche
   const z0=S.feuer.neu;const ch=WEG48.gespraechChance;WEG48.gespraechChance=1;advanceHours(24*6,[]);WEG48.gespraechChance=ch;const reise=S.feuer.neu-z0;
   // Neutrales Paar ohne Meinung zählt nicht als einig
   const keep=S.roster;const x1=makeMerc('tageloehner'),x2=makeMerc('tageloehner');x1.traits=[];x2.traits=[];S.roster=[x1,x2];S.wegeLog=[{tag:S.day,id:'brunnen',achse:'gier'}];S.feuer.besprochen=[];
   let neutralEinig=0;for(let i=0;i<40;i++){const g=lagerGespraech();if(g.art.startsWith('meinung'))neutralEinig++}S.roster=keep;
   // Nachklang nach verlorenem Kampf verfällt
   S.wegNach=[{tag:S.day,id:'brunnen_kopf',sieg:S.wins||0}];const verfall=!nachDue();
   const bad=txt.filter(t=>/undefined|NaN|\{[a-zA-Z]+\}/.test(t));return{arts,bad,meinung:gm.art,reise,neutralEinig,verfall}});
  const ok3=!r3.bad.length&&Object.keys(r3.arts).length>=4&&r3.reise>=6&&r3.neutralEinig===0&&r3.verfall&&!errs.length;if(!ok3)bad++;
  console.log(ok3?'OK ':'!! ',label,'Gesprächsarten',JSON.stringify(r3.arts),'Meinung nach Weg:',r3.meinung,'Reisetage→Gespräche',r3.reise,'neutral einig',r3.neutralEinig,'Nachklang verfällt nach Niederlage',r3.verfall,r3.bad.slice(0,2));
  // 4) Rasten im Lager zeigt Gespräch, Streit mit Auswahl
  const r4=await pg.evaluate(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));showView('camp');campTab='kompanie';renderCamp();
   const [a,b]=S.roster;a.rel[b.id]=-50;b.rel[a.id]=-50;S.roster.slice(2).forEach(m=>{S.roster.forEach(x=>{if(x!==m){x.rel[m.id]=0;m.rel[x.id]=0}})});S.wegeLog=[];
   let streit=false;for(let i=0;i<30&&!streit;i++){document.querySelector('#view-camp [data-act="rest"]').click();await w(30);streit=!!document.querySelector('#overlay-root [data-f48]');if(!streit){const ok=document.getElementById('f48-ok');if(ok)ok.click();await w(10)}}
   return{streit,dlg:!!document.querySelector('#overlay-root .gk')}});
  await shot('feuer-streit');
  const r5=await pg.evaluate(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));const b=document.querySelector('#overlay-root [data-f48="schlichten"]');if(b){b.click();await w(20);document.getElementById('f48-ok').click();await w(20)}
   const sec=document.querySelector('#view-camp .feuer48');if(sec)sec.scrollIntoView();return{sec:!!sec,txt:sec?sec.innerText:''}});
  await pg.waitForTimeout(200);await shot('feuer-kompanie');
  // 5) Alter Spielstand ohne neue Felder
  const r6=await pg.evaluate(()=>{delete S.wege;delete S.wegeLog;delete S.wegNach;delete S.wegDone;delete S.feuer;try{renderCamp();sagaDue();lagerGespraech();return 'ok'}catch(e){return e.message}});
  const ok4=r4.streit&&r5.sec&&!/undefined|NaN/.test(r5.txt)&&r6==='ok'&&!errs.length;if(!ok4)bad++;
  console.log(ok4?'OK ':'!! ',label,'Streit beim Rasten:',r4.streit,'Lagerfeuer im Kompanie-Reiter:',r5.sec,'Altstand:',r6,errs.slice(0,3));
  await ctx.close()}
 await br.close();srv.close();console.log(bad?`ERGEBNIS: ${bad} Probleme`:'ERGEBNIS: keine Fehler gefunden');process.exit(bad?1:0)})();
