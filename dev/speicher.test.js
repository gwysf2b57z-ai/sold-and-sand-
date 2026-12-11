// Test v67.1: Spielstände gepackt speichern. Start: node dev/speicher.test.js [spielstand.json]
// Ohne Datei wird ein neues Spiel benutzt. Prüft: alte ungepackte Stände werden gelesen und nachgepackt,
// Speichern/Tagessicherung/Sicherung laden gehen, und bei vollem Speicher weichen alte Sicherungen.
const { chromium, devices } = require('playwright');const path=require('path'),http=require('http'),fs=require('fs');
const ROOT=path.resolve(__dirname,'..');const FILE=process.argv[2]||'';
function serve(){const s=http.createServer((q,r)=>{let p;try{p=decodeURIComponent(q.url.split('?')[0])}catch(e){r.writeHead(400);return r.end()}if(p==='/')p='/index.html';const f=path.join(ROOT,p);if((f!==ROOT&&!f.startsWith(ROOT+path.sep))||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end()}
 const ext=path.extname(f);r.writeHead(200,{'content-type':{'.html':'text/html','.js':'text/javascript','.json':'application/json','.css':'text/css','.webp':'image/webp','.png':'image/png'}[ext]||'application/octet-stream'});r.end(fs.readFileSync(f))});return new Promise(ok=>s.listen(0,()=>ok(s)))}
(async()=>{const srv=await serve();const br=await chromium.launch();let bad=0;
 for(const [label,opts] of [['desktop',{viewport:{width:1400,height:900}}],['handy',{...devices['Pixel 7']}]]){
  const ctx=await br.newContext(opts);const pg=await ctx.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.stack.split('\n').slice(0,4).join(' ')));
  const url=`http://localhost:${srv.address().port}/index.html`;await pg.goto(url);await pg.waitForTimeout(1200);
  // Alten, ungepackten Stand samt drei ungepackten Sicherungen hinlegen (wie vor v67.1)
  const plain=FILE?fs.readFileSync(FILE,'utf8'):null;
  const vor=await pg.evaluate(p=>{let o;if(p)o=JSON.parse(p);else{newGame();o=JSON.parse(JSON.stringify(S))}
   const j=JSON.stringify(o);localStorage.clear();localStorage.setItem('soldundstahl-slot','1');localStorage.setItem(slotKey(1),j);
   ['soldundstahl-bak','soldundstahl-bak2','soldundstahl-bak3'].forEach((k,i)=>localStorage.setItem(k,JSON.stringify({slot:1,day:o.day-i,s:o})));return{len:j.length,day:o.day}},plain);
  await pg.reload();errs.length=0;await pg.waitForTimeout(2500);
  const a=await pg.evaluate(()=>{const g=k=>localStorage.getItem(k)||'';return{day:S&&S.day,gepackt:g(slotKey(1)).startsWith(LS_PRE),bakGepackt:['soldundstahl-bak','soldundstahl-bak2','soldundstahl-bak3'].every(k=>g(k).startsWith(LS_PRE)),len:g(slotKey(1)).length}});
  // Speichern, Tagessicherung, Sicherungen im Menü, Sicherung laden
  const b=await pg.evaluate(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));S.gold=12345;save();const t=load();const o={gold:t&&t.gold};
   S.day++;backupDay();o.baks=(slotsHTML().match(/data-bak=/g)||[]).length;return o});
  // Speicher voll: mit Ballast auffüllen, dann muss save() trotzdem gelingen (alte Sicherungen weichen)
  const c=await pg.evaluate(()=>{let i=0;const big='x'.repeat(200000);try{for(;i<200;i++)localStorage.setItem('ballast'+i,big)}catch(e){}
   let ok=true;S.gold=777;try{save()}catch(e){ok=false}const t=load();const o={voll:i<200,gerettet:!!t&&t.gold===777,bak3:localStorage.getItem('soldundstahl-bak3')==null};
   for(let k=0;k<i+1;k++)localStorage.removeItem('ballast'+k);return o});
  // Neu laden: Stand ist da
  await pg.reload();await pg.waitForTimeout(2000);const d=await pg.evaluate(()=>({gold:S&&S.gold}));
  const ok=a.day===vor.day&&a.gepackt&&a.bakGepackt&&a.len<vor.len/4&&b.gold===12345&&b.baks>=2&&c.voll&&c.gerettet&&d.gold===777&&!errs.length;if(!ok)bad++;
  console.log(ok?'OK ':'!! ',label,JSON.stringify(vor),JSON.stringify(a),JSON.stringify(b),JSON.stringify(c),JSON.stringify(d),errs.join(' | '));await ctx.close()}
 await br.close();srv.close();console.log(bad?`ERGEBNIS: ${bad} Probleme`:'ERGEBNIS: keine Fehler gefunden');process.exit(bad?1:0)})();
