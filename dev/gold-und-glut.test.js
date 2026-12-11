// Test v68: Gold und Glut. Start: node dev/gold-und-glut.test.js [bildordner] [spielstand.json]
const { chromium, devices } = require('playwright');const path=require('path'),http=require('http'),fs=require('fs');
const ROOT=path.resolve(__dirname,'..');const OUT=process.argv[2]||'';const FILE=process.argv[3]||'';
function serve(){const s=http.createServer((q,r)=>{let p;try{p=decodeURIComponent(q.url.split('?')[0])}catch(e){r.writeHead(400);return r.end()}if(p==='/')p='/index.html';const f=path.join(ROOT,p);if((f!==ROOT&&!f.startsWith(ROOT+path.sep))||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end()}
 const ext=path.extname(f);r.writeHead(200,{'content-type':{'.html':'text/html','.js':'text/javascript','.json':'application/json','.css':'text/css','.webp':'image/webp','.png':'image/png'}[ext]||'application/octet-stream'});r.end(fs.readFileSync(f))});return new Promise(ok=>s.listen(0,()=>ok(s)))}
(async()=>{const srv=await serve();const br=await chromium.launch();let bad=0;
 for(const [label,opts] of [['desktop',{viewport:{width:1400,height:900}}],['handy',{...devices['Pixel 7']}]]){
  const ctx=await br.newContext(opts);const pg=await ctx.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));
  const url=`http://localhost:${srv.address().port}/index.html`;await pg.goto(url);await pg.waitForTimeout(1200);
  await pg.evaluate(p=>{let o;if(p)o=JSON.parse(p);else{newGame();S.day=120;S.renown=640;S.gold=60000;S.legOwned=[];giveLegendary([]);giveLegendary([]);o=JSON.parse(JSON.stringify(S))}
   localStorage.clear();localStorage.setItem('soldundstahl-slot','1');localStorage.setItem(slotKey(1),JSON.stringify(o))},FILE?fs.readFileSync(FILE,'utf8'):null);
  await pg.reload();errs.length=0;await pg.waitForTimeout(2500);
  // 1) Lohn
  const a=await pg.evaluate(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));try{closeOverlay()}catch(e){}S.renown=Math.max(S.renown||0,640);S.gold=Math.max(S.gold,60000);
   const T=S.towns.find(t=>hasG(t,'schmied'))||S.towns[0];S.party={c:T.c,r:T.r};refreshTown(T);
   const o={rm:+rewMult(T.faction).toFixed(2),alle:T.contracts.every(c=>c.l51),max:Math.max(...T.contracts.map(c=>{const tpl=CONTRACTS[c.tpl];return c.reward/tpl.reward[1]}))};
   campTab='stadt';showView('camp');await w(400);o.vered=!!document.querySelector('.gg-vered');o.ehren=!!document.querySelector('.gg-ehren');
   return o});
  if(OUT){await pg.evaluate(()=>{const e=document.querySelector('.gg-vered')||document.querySelector('.gg-ehren');if(e)e.scrollIntoView({block:'start'})});await pg.waitForTimeout(300);await pg.screenshot({path:path.join(OUT,`gg-stadt-${label}.png`)})}
  // 2) Veredeln und Ehrenmal per Knopf
  const b=await pg.evaluate(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));const btn=document.querySelector('[data-act="vered51"]');const k=btn&&btn.dataset.k;const d0=k&&legDef51(k);
   const vor=d0?{name:d0.__b51?d0.__b51.name:d0.name,min:d0.min,val:d0.val}:null;const g0=S.gold;btn&&btn.click();await w(300);const d=k&&legDef51(k);
   const o={k,vor,name:d&&d.name,mehr:d&&(d.min!=null?d.min>vor.min:d.val>vor.val),gold:g0-S.gold};
   const r0=S.renown;document.querySelector('[data-act="ehren51"]').click();await w(300);o.ehren=S.ehren51&&S.ehren51.stufe;o.ruhm=S.renown-r0;o.bio=S.roster.every(m=>(m.bio||[]).some(x=>/Gedenkstein/.test(x.t)));
   o.nachName=d.name;o.nachMin=d.min;o.nachVal=d.val;return o});
  await pg.reload();await pg.waitForTimeout(2500);
  const c=await pg.evaluate(k=>{try{closeOverlay()}catch(e){}legSync();const d=legDef51(k);return{name:d.name,min:d.min,val:d.val}},b.k);
  // 3) Aschenwende: Beute, Ziele, Sieg mit Siegelgabe
  const e=await pg.evaluate(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));if(!ashOn())ashStart();ashBeuteSichern();const s=S.ash.sites.find(x=>x.k!=='schlund'&&!x.done);
   const o={beute:S.ash.sites.filter(x=>x.k!=='schlund'&&!x.done).every(x=>x.beute51),ziele:zielListe().filter(z=>/^ash-/.test(z.k)).length};
   showView('world');renderWorld();await w(300);const det=[...document.querySelectorAll('#wpanel details.wrow')].find(x=>/Aschenwende/.test(x.dataset.k||''));if(det)det.open=true;await w(200);
   o.karte=!!document.querySelector('#wpanel .gg-beute');const zb=document.querySelector('#wpanel .gg-beute [data-ziel]');if(zb){zb.click();await w(1200)}o.zeigt=W.fokus&&/^ash-/.test(W.fokus.k);
   const bk=s.beute51.k;const m=S.roster.find(x=>x.deployed);const g=SIEGELGABE[s.k];const st={hp:m.hpMax,rs:m.rs,md:m.md,ms:m.ms};const lines=[];
   ashResult({ash:{site:s.id,k:s.k}},'win',lines);o.bekommen=S.legOwned.includes(bk)&&S.stash.some(i=>i.k===bk);o.gabe=m.hpMax>st.hp||m.rs>st.rs||m.md>st.md||m.ms>st.ms;o.zeilen=lines.join(' | ').slice(0,200);
   return o});
  if(OUT){await pg.evaluate(()=>{showView('world');renderWorld();const det=[...document.querySelectorAll('#wpanel details.wrow')].find(x=>/Aschenwende/.test(x.dataset.k||''));if(det){det.open=true;det.scrollIntoView({block:'center'})}});await pg.waitForTimeout(500);await pg.screenshot({path:path.join(OUT,`gg-asche-${label}.png`)})}
  const ok=a.rm<=1.2*1.25+.01&&a.alle&&a.max<=1.15*(1+6*.15)+.05&&a.vered&&a.ehren&&b.k&&b.mehr&&/✦$/.test(b.name)&&b.gold>0&&b.ehren===1&&b.ruhm===15&&b.bio&&c.name===b.nachName&&c.min===b.nachMin&&c.val===b.nachVal&&e.beute&&e.ziele>=4&&e.karte&&e.zeigt&&e.bekommen&&e.gabe&&!errs.length;if(!ok)bad++;
  console.log(ok?'OK ':'!! ',label,JSON.stringify(a),JSON.stringify(b),JSON.stringify(c),JSON.stringify(e),errs.join(' | '));await ctx.close()}
 await br.close();srv.close();console.log(bad?`ERGEBNIS: ${bad} Probleme`:'ERGEBNIS: keine Fehler gefunden');process.exit(bad?1:0)})();
