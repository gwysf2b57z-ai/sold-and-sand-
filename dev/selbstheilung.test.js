// Test v68: Selbstheilung bei fehlenden Spielteilen. Start: node dev/selbstheilung.test.js
const { chromium } = require('playwright');const path=require('path'),http=require('http'),fs=require('fs');
const ROOT=path.resolve(__dirname,'..');
function serve(){const s=http.createServer((q,r)=>{let p;try{p=decodeURIComponent(q.url.split('?')[0])}catch(e){r.writeHead(400);return r.end()}if(p==='/')p='/index.html';const f=path.join(ROOT,p);if((f!==ROOT&&!f.startsWith(ROOT+path.sep))||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end()}
 const ext=path.extname(f);r.writeHead(200,{'content-type':{'.html':'text/html','.js':'text/javascript','.json':'application/json'}[ext]||'application/octet-stream'});r.end(fs.readFileSync(f))});return new Promise(ok=>s.listen(0,()=>ok(s)))}
(async()=>{const srv=await serve();const br=await chromium.launch();let bad=0;const url=`http://localhost:${srv.address().port}/index.html`;
 // 1) Spielteil kommt als HTML (wie ein kaputter Zwischenspeicher): höchstens 2 neue Ladeversuche, dann Ruhe, Fehler protokolliert
 {const ctx=await br.newContext();const pg=await ctx.newPage();let loads=0;pg.on('load',()=>loads++);
  await pg.route('**/js/47-feldzug.js',r=>r.fulfill({status:200,contentType:'text/html',body:'<!DOCTYPE html><html></html>'}));
  await pg.goto(url);await pg.waitForTimeout(6000);
  const o=await pg.evaluate(()=>({heal:sessionStorage.getItem('sus-heal'),log:errLogRead().some(e=>/Fehlende Spielteile/.test(e.msg))}));
  const ok=loads>=2&&loads<=3&&o.heal==='2'&&o.log;if(!ok)bad++;console.log(ok?'OK ':'!! ','kaputt',loads,JSON.stringify(o));
  // 2) Danach heil: Zähler wird zurückgesetzt, kein weiteres Neuladen
  await pg.unroute('**/js/47-feldzug.js');loads=0;await pg.reload();await pg.waitForTimeout(3000);
  const p=await pg.evaluate(()=>({heal:sessionStorage.getItem('sus-heal'),ash:typeof ashOn,gg:typeof ggStand}));
  const ok2=loads===1&&p.heal===null&&p.ash==='function'&&p.gg==='function';if(!ok2)bad++;console.log(ok2?'OK ':'!! ','heil',loads,JSON.stringify(p));await ctx.close()}
 await br.close();srv.close();console.log(bad?`ERGEBNIS: ${bad} Probleme`:'ERGEBNIS: keine Fehler gefunden');process.exit(bad?1:0)})();
