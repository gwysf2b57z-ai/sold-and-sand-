// Test v70: Taten sichtbar „Auf dem Weg“ (js/66). Start: node dev/taten-sichtbar.test.js [ordner-fuer-bilder]
const { chromium, devices } = require('playwright');const path=require('path'),http=require('http'),fs=require('fs');
const ROOT=path.resolve(__dirname,'..');const OUT=process.argv[2]||path.join(ROOT,'production/qa/evidence/v70');
function serve(){const s=http.createServer((q,r)=>{let p;try{p=decodeURIComponent(q.url.split('?')[0])}catch(e){r.writeHead(400);return r.end()}if(p==='/')p='/index.html';const f=path.join(ROOT,p);if((f!==ROOT&&!f.startsWith(ROOT+path.sep))||!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':{'.html':'text/html','.js':'text/javascript','.webp':'image/webp','.woff2':'font/woff2'}[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)});return new Promise(r=>s.listen(0,()=>r(s)))}
(async()=>{const srv=await serve();const br=await chromium.launch();let bad=0;fs.mkdirSync(OUT,{recursive:true});
 for(const [label,opts] of [['desktop',{viewport:{width:1400,height:900},deviceScaleFactor:1}],['handy',{...devices['Pixel 7']}]]){
  const ctx=await br.newContext(opts);const pg=await ctx.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));
  await pg.goto(`http://localhost:${srv.address().port}/index.html`);await pg.waitForTimeout(1500);
  const a=await pg.evaluate(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));newGame();try{ensureStory();S.story.pro=true;S.story.dlg=null}catch(e){}try{closeOverlay()}catch(e){}
    const m=S.roster[0];m.job='schuetze';m.path=['schuetze'];m.jrank={schuetze:0};m.lvl=4;mcnt(m);m.cnt.far=7;m.cnt.block=3;m.hab={forest:18};
    campSel=m.id;sheetTab='laufbahn';campTab='kompanie';showView('camp');await w(250);
    const sec=document.querySelector('#view-camp .weg66');const txt=sec?sec.textContent:'';
    const o={sec:!!sec,titel:/Auf dem Weg/.test(txt),rang:/7\/8/.test(txt),ziel:/Rang I als Schütze|→ Rang I/.test(txt),unlock:/3\/6/.test(txt),
      zeilen:sec?sec.querySelectorAll('.weg66-z').length:0,heiss:!!(sec&&sec.querySelector('.weg66-z.heiss')),dots:sec?sec.querySelectorAll('.weg66-dot').length:0,regt:/Etwas regt sich/.test(txt),
      balken:sec?(sec.querySelector('.weg66-bar i')||{style:{}}).style.width:'',extra:typeof window.SOG_EXTRA==='function'};
    // Kampfvergleich: Zeilen-Logik direkt (Stand vor/nach)
    const vor=t66Stand();m.cnt.far=8;const p=t66Proben(m).find(x=>x.k===Object.keys(vor[m.id]).find(k=>k[0]==='r'));o.vergleich=!!p&&p.v>vor[m.id][p.k];
    return o});
  await pg.evaluate(()=>{const e=document.querySelector('#view-camp .weg66');if(e)e.scrollIntoView({block:'center'})});await pg.waitForTimeout(300);
  await pg.screenshot({path:path.join(OUT,`taten-${label}.png`)});
  const ok=a.sec&&a.titel&&a.rang&&a.unlock&&a.zeilen>=2&&a.zeilen<=3&&a.heiss&&a.dots===3&&a.regt&&a.balken==='87.5%'&&a.extra&&a.vergleich&&!errs.length;if(!ok)bad++;
  console.log(ok?'OK ':'!! ',label,JSON.stringify(a),errs.join(' | '));await ctx.close()}
 await br.close();srv.close();console.log(bad?`ERGEBNIS: ${bad} Probleme`:'ERGEBNIS: keine Fehler gefunden');process.exit(bad?1:0)})();
