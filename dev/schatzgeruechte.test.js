// Test v70: Schatzgerüchte (js/68). Start: node dev/schatzgeruechte.test.js [bildordner] [spielstand.json]
const { chromium, devices } = require('playwright');const path=require('path'),http=require('http'),fs=require('fs');
const ROOT=path.resolve(__dirname,'..');const OUT=process.argv[2]||'';const FILE=process.argv[3]||'';
function serve(){const s=http.createServer((q,r)=>{let p;try{p=decodeURIComponent(q.url.split('?')[0])}catch(e){r.writeHead(400);return r.end()}if(p==='/')p='/index.html';const f=path.join(ROOT,p);if((f!==ROOT&&!f.startsWith(ROOT+path.sep))||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end()}
 const ext=path.extname(f);r.writeHead(200,{'content-type':{'.html':'text/html','.js':'text/javascript','.json':'application/json','.css':'text/css','.webp':'image/webp','.png':'image/png'}[ext]||'application/octet-stream'});r.end(fs.readFileSync(f))});return new Promise(ok=>s.listen(0,()=>ok(s)))}
(async()=>{const srv=await serve();const br=await chromium.launch();let bad=0;
 for(const [label,opts] of [['desktop',{viewport:{width:1400,height:900}}],['handy',{...devices['Pixel 7']}]]){
  const ctx=await br.newContext(opts);const pg=await ctx.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));
  const url=`http://localhost:${srv.address().port}/index.html`;await pg.goto(url);await pg.waitForTimeout(1200);
  await pg.evaluate(()=>{newGame();S.day=60;S.legOwned=[];const o=JSON.parse(JSON.stringify(S));localStorage.clear();localStorage.setItem('soldundstahl-slot','1');localStorage.setItem(slotKey(1),JSON.stringify(o))});
  await pg.reload();errs.length=0;await pg.waitForTimeout(2500);
  const a=await pg.evaluate(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));try{closeOverlay()}catch(e){}delete S.ger68;const g=ger68S();
   const x=ger68Neu();const o={alt:!!g&&g.gefunden===0,neu:!!x,ziel:zielListe().some(z=>z.k==='ger-'+(x&&x.id)),zwei:!!ger68Neu(),drei:ger68Neu()===null,offen:S.ger68.offen.length};
   const k=x.it.k;S.party={c:x.c,r:x.r};o.kontakt=!!(travContact()&&travContact().ger68===x.id);
   const c=ger68Kampf(x);o.foes=c.foes.length;o.tier=c.tier;startBattle(c);await w(800);o.kampf=!!(B&&B.contract&&B.contract.ger68===x.id);
   finishBattle('win');await w(500);o.lager=S.stash.some(i=>i.k===k)&&S.legOwned.includes(k);o.weg=!S.ger68.offen.some(y=>y.id===x.id);o.zaehler=S.ger68.gefunden;o.extra=window.SOG_EXTRA?window.SOG_EXTRA():-1;
   o.hinweis=[...document.querySelectorAll('.ger68-li')].some(e=>/Der Hort gibt preis/.test(e.textContent));o.chron=S.log.some(t=>/Hort von/.test(t));return o});
  if(OUT)await pg.screenshot({path:path.join(OUT,`geruechte-sieg-${label}.png`)});
  await pg.evaluate(async()=>{try{closeOverlay()}catch(e){}try{if(typeof showView==='function')showView('world')}catch(e){}const x=S.ger68.offen[0];if(x){S.party={c:x.c,r:x.r};try{zeigeZiel(zielListe().find(z=>z.k==='ger-'+x.id))}catch(e){}}renderWorld()});await pg.waitForTimeout(1200);
  if(OUT)await pg.screenshot({path:path.join(OUT,`geruechte-karte-${label}.png`)});
  const ok=a.alt&&a.neu&&a.ziel&&a.zwei&&a.drei&&a.offen===2&&a.kontakt&&a.foes>=3&&a.kampf&&a.lager&&a.weg&&a.zaehler===1&&a.extra>=1&&a.hinweis&&a.chron&&!errs.length;if(!ok)bad++;
  console.log(ok?'OK ':'!! ',label,JSON.stringify(a),errs.join(' | '));await ctx.close()}
 await br.close();srv.close();console.log(bad?`ERGEBNIS: ${bad} Probleme`:'ERGEBNIS: keine Fehler gefunden');process.exit(bad?1:0)})();
