// Test: Musik (js/307). Start: node dev/musik.test.js
// Prüft: Stille vor der ersten Berührung, richtiges Stück je Lage, nur eins gleichzeitig laut, Schalter, Hintergrund, Lautstärke.
const {chromium,devices}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');const ROOT=path.resolve(__dirname,'..');
const T={'.html':'text/html','.js':'text/javascript','.json':'application/json','.webp':'image/webp','.png':'image/png','.mp3':'audio/mpeg'};
const srv=http.createServer((q,r)=>{let p=decodeURIComponent(q.url.split('?')[0]);if(p==='/')p='/index.html';const f=path.join(ROOT,p);if(!f.startsWith(ROOT)||!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':T[path.extname(f)]||'application/octet-stream'});r.end(fs.readFileSync(f))});
async function lauf(br,lab,o){let bad=0;const ok=(b,t)=>{if(!b)bad++;console.log((b?'OK  ':'!!  ')+lab+': '+t)};const c=await br.newContext({...o,serviceWorkers:'block'});const p=await c.newPage();await p.route('**/pixi*',r=>r.abort());p.on('pageerror',e=>ok(false,'Fehler '+e.message));
  await p.goto('http://localhost:'+srv.address().port);await p.waitForTimeout(1500);
  const lage=()=>p.evaluate(()=>({ort:MU.ort,laut:Object.entries(MU.h).filter(([k,h])=>h.playing()&&h.volume()>.02).map(([k,h])=>k+':'+h.volume().toFixed(2)),geladen:Object.keys(MU.h)}));
  await p.evaluate(()=>{window.runSaga=async()=>{};closeOverlay();newGame();if(S.story){S.story.pro=true;S.story.dlg=null}closeOverlay();showView('world')});await p.waitForTimeout(600);
  const a=await lage();ok(!a.ort&&!a.geladen.length,'vor der ersten Berührung still, nichts geladen');
  await p.mouse.click(5,300);await p.evaluate(()=>{closeOverlay();showView('world')});await p.waitForTimeout(4500);const b=await lage();ok(b.ort==='karte'&&b.laut.join()==='karte:0.34','Karte: '+JSON.stringify(b));
  await p.evaluate(()=>showView('camp'));await p.waitForTimeout(600);await p.evaluate(()=>showView('world'));await p.waitForTimeout(3000);const c1=await lage();ok(c1.ort==='karte'&&c1.geladen.length===1,'kurzer Blick in die Stadt schaltet nicht um');
  await p.evaluate(()=>showView('camp'));await p.waitForTimeout(6500);const d=await lage();ok(d.ort==='lager'&&d.laut.join()==='lager:0.34','Lager: '+JSON.stringify(d));
  await p.evaluate(()=>startBattle({tpl:0,tier:0,biome:'ebene',reward:10,title:'x',place:'X'}));await p.waitForTimeout(4500);const e=await lage();ok(e.ort==='kampf'&&e.laut.join()==='kampf:0.30','Kampf: '+JSON.stringify(e));
  await p.evaluate(()=>setMusik307(false));await p.waitForTimeout(1800);const f=await lage();ok(!f.ort&&!f.laut.length,'Schalter aus: still');
  await p.evaluate(()=>setMusik307(true));await p.waitForTimeout(3000);await p.evaluate(()=>setTon(false));await p.waitForTimeout(300);const g=await lage();ok(!g.laut.length,'Ton aus stellt auch die Musik ab');
  await p.evaluate(()=>setTon(true));await p.waitForTimeout(3000);const h=await lage();ok(h.laut.join()==='kampf:0.30','Ton an bringt sie zurück '+JSON.stringify(h));
  await p.evaluate(()=>{B.setup=null;finishBattle('retreat')});await p.waitForTimeout(1900);const i=await lage();ok(!i.laut.length,'nach dem Kampf Ruhe für die Fanfare '+JSON.stringify(i));
  const s=await p.evaluate(()=>{const x=slotsHTML();return/opt-musik/.test(x)&&localStorage.getItem('soldundstahl-musik')==='an'});ok(s,'Schalter bei den Einstellungen, Wahl gespeichert');
  await c.close();return bad}
srv.listen(0,async()=>{const br=await chromium.launch({args:['--autoplay-policy=user-gesture-required']});const r=await Promise.all([lauf(br,'desktop',{viewport:{width:1300,height:850}}),lauf(br,'handy',{...devices['Pixel 7']})]);await br.close();srv.close();const bad=r[0]+r[1];console.log(bad?`ERGEBNIS: ${bad} Probleme`:'ERGEBNIS: keine Fehler gefunden');process.exit(bad?1:0)});
