// Test v72: Auftragsketten (js/83). Start: node dev/auftragsketten.test.js
// (a) Teil 1 wird markiert, (b) Sieg -> Teil 2 in derselben Stadt mit ×1,25, Anzeige „Teil 2 von 3“ + Punkte,
// (c) kein Verfall nach vielen Tagen, (d) echter finishBattle-Sieg -> Teil 3, (e) Teil 3 -> Beutestück, Kette fertig.
const { chromium, devices } = require('playwright');const path=require('path'),http=require('http'),fs=require('fs');
const ROOT=path.resolve(__dirname,'..');const OUT=path.join(ROOT,'production/qa/evidence/v72');
function serve(){const s=http.createServer((q,r)=>{let p;try{p=decodeURIComponent(q.url.split('?')[0])}catch(e){r.writeHead(400);return r.end()}if(p==='/')p='/index.html';const f=path.join(ROOT,p);
  if((f!==ROOT&&!f.startsWith(ROOT+path.sep))||!fs.existsSync(f)){r.writeHead(404);return r.end()}
  const ty={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.webp':'image/webp','.png':'image/png','.svg':'image/svg+xml'}[path.extname(f)]||'application/octet-stream';
  r.writeHead(200,{'Content-Type':ty});fs.createReadStream(f).pipe(r)});return new Promise(res=>s.listen(0,()=>res(s)))}
(async()=>{fs.mkdirSync(OUT,{recursive:true});const srv=await serve();const br=await chromium.launch();let bad=0;const port=srv.address().port;
 for(const [label,opts] of [['desktop',{viewport:{width:900,height:640}}],['pixel7',{...devices['Pixel 7'],deviceScaleFactor:1}]]){
  const ctx=await br.newContext(opts);const pg=await ctx.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));
  await pg.goto(`http://localhost:${port}/index.html`);await pg.waitForTimeout(1500);
  const a=await pg.evaluate(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));const o={};
   newGame();try{ensureStory();S.story.pro=true;S.story.dlg=null}catch(e){}if(typeof closeOverlay==='function')closeOverlay();
   S.day=10;const T=S.towns[0];S.party={c:T.c,r:T.r};KET83.chance=1;refreshTown(T);KET83.chance=.25;
   const c1=T.contracts.find(c=>c.k83);o.teil1=c1?c1.k83.teil:0;o.basis=c1?c1.k83.basis:0;
   o.n1=k83Sieg(c1).length;const st=S.kette83.offen[T.name];o.offenTeil=st?st.teil:0;
   S.day+=60;T.stamp=-999;refreshTown(T);const c2=T.contracts.find(c=>c.k83);o.teil2=c2?c2.k83.teil:0;o.lohn2=c2?c2.reward:0;o.soll2=Math.round(o.basis*1.25/5)*5;
   o.ort2=c2?c2.place===T.name:false;o.einzig=T.contracts.filter(c=>c.k83).length;
   campTab='auftraege';showView('camp');await w(400);const k=document.querySelector('#view-camp .card.k83');if(k)k.scrollIntoView({block:'center'});await w(200);
   o.karte=k?k.querySelector('.k83-teil').textContent:'';o.pkte=k?k.querySelectorAll('.k83-pkte span.an').length:0;o.story=k?k.querySelector('.k83-story').textContent:'';
   return o});
  await pg.screenshot({path:path.join(OUT,`auftragsketten-${label}.jpg`),type:'jpeg',quality:55});
  Object.assign(a,await pg.evaluate(async(o)=>{const w=ms=>new Promise(r=>setTimeout(r,ms));const T=S.towns[0];const c2=T.contracts.find(c=>c.k83);
   // echter Kampfabschluss
   try{const i=T.contracts.indexOf(c2);S.active=T.contracts.splice(i,1)[0];S.active.faction=T.faction;startBattle(S.active);await w(300);if(B&&B.setup)beginFight();await w(100);finishBattle('win');await w(500);try{closeOverlay()}catch(e){}B=null;S.active=null;showView('world')}catch(e){o.kampfErr=String(e)}
   const st3=S.kette83.offen[T.name];o.teil3=st3?st3.teil:0;
   refreshTown(T);const c3=T.contracts.find(c=>c.k83);o.lohn3=c3?c3.reward:0;o.soll3=Math.round(o.basis*1.6/5)*5;
   const s0=S.stash.length;o.n3=k83Sieg(c3).join(' | ');o.beute=S.stash.length-s0;o.fertig=S.kette83.fertig;o.offenDanach=!!S.kette83.offen[T.name];
   showView('camp');await w(300);return o},a));
  console.log(label,JSON.stringify(a));
  const ok=a.teil1===1&&a.offenTeil===2&&a.teil2===2&&a.lohn2===a.soll2&&a.ort2&&a.einzig===1&&/Teil 2 von 3/.test(a.karte)&&a.pkte===2&&a.story.length>10
   &&!a.kampfErr&&a.teil3===3&&a.lohn3===a.soll3&&a.beute===1&&a.fertig===1&&!a.offenDanach&&!errs.length;
  if(!ok)bad++;console.log(ok?'OK ':'!! ',label,errs.join(' | '));
  await ctx.close()}
 await br.close();srv.close();console.log(bad?`ERGEBNIS: ${bad} Probleme`:'ERGEBNIS: keine Fehler gefunden');process.exit(bad?1:0)})();
