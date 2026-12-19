// Test v86.1: „Neues Spiel“ setzt wirklich alles zurück. Start: node dev/neues-spiel.test.js
// Prüft alle drei Wege (Kopfzeile, Kompanie auflösen, Spielende) gegen einen gespielten Altstand:
// neuer Spielstand an Tag 1, kein Feld des alten Spiels übrig, Seiten-Speicher frisch, Einstellungen bleiben.
const { chromium, devices } = require('playwright');const path=require('path'),http=require('http'),fs=require('fs');
const ROOT=path.resolve(__dirname,'..');
function serve(){const s=http.createServer((q,r)=>{let p;try{p=decodeURIComponent(q.url.split('?')[0])}catch(e){r.writeHead(400);return r.end()}if(p==='/')p='/index.html';const f=path.join(ROOT,p);if((f!==ROOT&&!f.startsWith(ROOT+path.sep))||!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':{'.html':'text/html','.js':'text/javascript','.webp':'image/webp','.png':'image/png','.json':'application/json'}[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)});return new Promise(r=>s.listen(0,()=>r(s)))}
// Altstand: Spiel an Tag 80 mit Spuren vieler Module, dazu offene Merker im Seiten-Speicher.
const ALT=()=>{closeOverlay();showView('world');S.day=80;S.gold=9999;S.renown=777;S.wins=55;
  S.troph81={x:1};S.f80={aktiv:{a:1},done:['pfand'],gunst:{ysolde:3}};S.buch65={titel:'Alt'};S.legOwned=['lw1'];S.ns103n=4;S.ALTFELD='alt';
  S.roster.forEach(m=>{m.lvl=9;m.name='Altgedient'});save();
  try{NEM_PEND.push({alt:1})}catch(e){}try{ZL59R.blitz.push({id:'alt',txt:'alt',bis:Date.now()+9e9})}catch(e){}try{campSel=12345}catch(e){}
  try{FOE_TIER=3}catch(e){}window.__ALT=1;localStorage.setItem('soldundstahl-speed','4')};
const CHECK=()=>{let pend=-1,blitz=-1,sel='?',tier=-1;try{pend=NEM_PEND.length}catch(e){}try{blitz=ZL59R.blitz.length}catch(e){}try{sel=campSel}catch(e){}try{tier=FOE_TIER}catch(e){}
  return {day:S.day,gold:S.gold,ruhm:S.renown||0,wins:S.wins,leute:S.roster.length,altName:S.roster.some(m=>m.name==='Altgedient'),
   altFelder:['troph81','f80','buch65','legOwned','ns103n','ALTFELD'].filter(k=>S[k]!=null&&JSON.stringify(S[k])!=='[]'&&JSON.stringify(S[k])!=='{}'&&!(k==='f80'&&!(S.f80.done||[]).length&&!Object.keys(S.f80.aktiv||{}).length)&&!(k==='buch65'&&!S.buch65.titel)),
   frischeSeite:!window.__ALT,pend,blitz,sel,tier,speed:localStorage.getItem('soldundstahl-speed')}};
const WEGE={
 kopfzeile:async pg=>{await pg.evaluate(()=>document.getElementById('btn-new').click());await pg.click('#ng-yes')},
 aufloesen:async pg=>{await pg.evaluate(()=>{closeOverlay();showView('camp')});await pg.waitForTimeout(200);
   const b=async()=>pg.evaluate(()=>{const x=document.querySelector('[data-act="reset"]');if(x){x.click();return true}return false});
   if(!await b()){await pg.evaluate(()=>{const t=[...document.querySelectorAll('#view-camp button,#view-camp [data-ct],#view-camp [data-tab]')].find(x=>/Einstell|Kompanie auflösen|Mehr|Chronik/.test(x.textContent));t&&t.click()})}
   await pg.waitForTimeout(150);await b();await pg.waitForTimeout(150);await b()},
 spielende:async pg=>{await pg.evaluate(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));SPEED=400;try{S.story.pro=true;S.story.dlg=null}catch(e){}
   S.roster.forEach(m=>{m.deployed=true});startBattle({tpl:1,tier:1,biome:'ebene',reward:300,title:'Test',place:'Eschenrode'});await w(60);if(B.setup)beginFight();
   B.units.filter(u=>u.side==='p').forEach(u=>{u.hp=0;u.dead=true});S.gold=0;finishBattle('loss');await w(600)});
   await pg.click('#ov-new')}};
(async()=>{const srv=await serve();const br=await chromium.launch();let bad=0;
 for(const [label,opts] of [['desktop',{viewport:{width:1400,height:900}}],['handy',{...devices['Pixel 7']}]]){
  for(const [weg,tu] of Object.entries(WEGE)){
   const ctx=await br.newContext(opts);const pg=await ctx.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));
   await pg.goto(`http://localhost:${srv.address().port}/index.html`);await pg.waitForTimeout(1500);
   await pg.evaluate(ALT);await pg.reload();await pg.waitForTimeout(1500);await pg.evaluate(ALT);
   const vor=await pg.evaluate(()=>({day:S.day,leute:S.roster.length}));
   let r=null;try{await Promise.all([pg.waitForEvent('load',{timeout:8000}),tu(pg)]);await pg.waitForTimeout(1500);r=await pg.evaluate(CHECK)}catch(e){errs.push('Weg: '+e.message.split('\n')[0])}
   const ok=r&&vor.day===80&&r.day===1&&r.gold===550&&r.ruhm===0&&!r.wins&&r.leute===3&&!r.altName&&!r.altFelder.length&&r.frischeSeite&&r.pend===0&&r.blitz===0&&r.sel==null&&r.tier===0&&r.speed==='4'&&!errs.length;
   if(!ok)bad++;console.log(ok?'OK ':'!! ',label,weg,JSON.stringify(r),errs.join(' | '));await ctx.close()}}
 await br.close();srv.close();console.log(bad?`ERGEBNIS: ${bad} Probleme`:'ERGEBNIS: keine Fehler gefunden');process.exit(bad?1:0)})();
