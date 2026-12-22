// Test: Sicherung außerhalb des Browsers (js/300). Start: node dev/sicherung.test.js
const {chromium,devices}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');const ROOT=path.resolve(__dirname,'..');
const T={'.html':'text/html','.js':'text/javascript','.json':'application/json','.webp':'image/webp','.png':'image/png'};
const srv=http.createServer((q,r)=>{let p=decodeURIComponent(q.url.split('?')[0]);if(p==='/')p='/index.html';const f=path.join(ROOT,p);if(!f.startsWith(ROOT)||!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':T[path.extname(f)]||'application/octet-stream'});r.end(fs.readFileSync(f))});
srv.listen(0,async()=>{const br=await chromium.launch();let bad=0;const ok=(b,t)=>{console.log((b?'OK  ':'!!  ')+t);if(!b)bad++};
 for(const[lab,o]of[['desktop',{viewport:{width:1300,height:850}}],['handy',{...devices['Pixel 7']}]]){
  const c=await br.newContext({...o,serviceWorkers:'block',acceptDownloads:true});const p=await c.newPage();p.on('pageerror',e=>ok(false,lab+' Fehler '+e.message));
  await p.goto('http://localhost:'+srv.address().port);await p.waitForTimeout(1500);
  const v=await p.evaluate(()=>{newGame();closeOverlay();const a=sich300Faellig();S.day=6;const b=sich300Faellig();window.__t=null;if(matchMedia('(pointer:coarse)').matches){navigator.canShare=()=>true;navigator.share=async d=>{window.__t=[d.files[0].name,await d.files[0].text()]}}openSaveDlg();return{a,b,hin:ratHinweise().some(x=>x.k.startsWith('sich300'))}});
  ok(!v.a&&v.b&&v.hin,lab+': Erinnerung ab Tag 5');await p.waitForSelector('#sich300-los:not([disabled])');
  let name,txt;if(lab==='handy'){await p.click('#sich300-los');await p.waitForTimeout(300);[name,txt]=await p.evaluate(()=>window.__t)}
  else{const[d]=await Promise.all([p.waitForEvent('download'),p.click('#sich300-los')]);name=d.suggestedFilename();txt=fs.readFileSync(await d.path(),'utf8')}
  const w=await p.evaluate(async t=>({tag:(await readCode(t)).day,f:sich300Faellig(),msg:$('sich300-msg').textContent}),txt);
  ok(w.tag===6&&/tag6\.txt$/.test(name)&&!w.f&&/gesichert/.test(w.msg),lab+': Datei lesbar, Erinnerung aus');
  if(process.argv[2])await p.screenshot({path:path.join(process.argv[2],'sicherung-'+lab+'.png')});
  ok(await p.evaluate(()=>{S.day=21;const a=sich300Faellig();S.seed++;S.day=6;return a&&sich300Faellig()}),lab+': nach 15 Tagen und im neuen Spiel wieder fällig');
  if(lab==='handy'){const a=await p.evaluate(async()=>{localStorage.removeItem(SICH300_KEY);navigator.share=async()=>{throw new DOMException('x','AbortError')};const r=await sich300Ausgeben('x');return[r,sich300Letzte()]});ok(a[0]==='abbruch'&&!a[1],'handy: Abbruch zählt nicht als Sicherung')}
  await c.close()}
 await br.close();srv.close();console.log(bad?`ERGEBNIS: ${bad} Probleme`:'ERGEBNIS: keine Fehler gefunden');process.exit(bad?1:0)});
