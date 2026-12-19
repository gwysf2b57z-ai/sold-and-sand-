// Schnelle Wagnis-Messung (js/67, Ziel-Stärke). Start: node dev/wagnis-mess.js <zielfaktor> [N=30] [schädel=2]
// Stufe-15-Kompanie (6 Söldner, Rüstung Stufe 3, Qualität 2) gegen Wagnis-Aufträge; Vorlagen (CONTRACTS) wechseln reihum.
// Nur Kampf, KI auf beiden Seiten, SPEED hoch. Ausgabe: Siegquote + 90%-Konfidenzintervall (Wilson) + Quote je Vorlage.
// 3 verschiedene Kompanien im Wechsel (jede Vorlage sieht alle drei), damit eine zufällige Kompanie das Ergebnis nicht verzerrt.
// Arg. 5 (optional): Vorlagen-Indizes, z. B. 0,3,8. js/100 WAG100 wirkt mit (Faktor je Vorlage).
// WAG.zielHp[sk] wird proportional mitgesetzt (Verhältnis aus FS69: zielHp/ziel).
const { chromium } = require('playwright');const path=require('path'),http=require('http'),fs=require('fs');
const ROOT=path.resolve(__dirname,'..');const F=+(process.argv[2]||0),N=+(process.argv[3]||30),SK=+(process.argv[4]||2),TP=(process.argv[5]||'').split(',').filter(Boolean).map(Number);
function serve(){const s=http.createServer((q,r)=>{let p;try{p=decodeURIComponent(q.url.split('?')[0])}catch(e){r.writeHead(400);return r.end()}if(p==='/')p='/index.html';const f=path.join(ROOT,p);
  if((f!==ROOT&&!f.startsWith(ROOT+path.sep))||!fs.existsSync(f)){r.writeHead(404);return r.end()}
  const ty={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.webp':'image/webp','.png':'image/png','.svg':'image/svg+xml'}[path.extname(f)]||'application/octet-stream';
  r.writeHead(200,{'Content-Type':ty});fs.createReadStream(f).pipe(r)});return new Promise(res=>s.listen(0,()=>res(s)))}
function wilson(k,n,z=1.645){if(!n)return [0,0];const p=k/n,d=1+z*z/n,c=(p+z*z/(2*n))/d,h=z*Math.sqrt(p*(1-p)/n+z*z/(4*n*n))/d;return [Math.max(0,c-h),Math.min(1,c+h)]}
(async()=>{const srv=await serve();const br=await chromium.launch();const pg=await (await br.newContext({viewport:{width:1200,height:800}})).newPage();
 const errs=[];pg.on('pageerror',e=>errs.push(e.message));pg.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
 await pg.goto(`http://localhost:${srv.address().port}/index.html`);await pg.waitForTimeout(1200);const t00=Date.now();
 const res=await pg.evaluate(async([F,N,SK,TP])=>{const w=ms=>new Promise(r=>setTimeout(r,ms));SPEED=400;
  if(F>0){const v=WAG.zielHp[SK]/WAG.ziel[SK];WAG.ziel[SK]=F;WAG.zielHp[SK]=+(F*v).toFixed(3)}
  newGame();try{ensureStory();S.story.pro=true;S.story.dlg=null}catch(e){errLog('wagnis-mess',String(e),'story')}if(typeof closeOverlay==='function')closeOverlay();
  const snaps=[];for(let kk=0;kk<3;kk++){newGame();try{ensureStory();S.story.pro=true;S.story.dlg=null}catch(e){errLog('wagnis-mess',String(e),'story')}
  S.day=14;const ak=Object.keys(ARMORS).filter(k=>!ARMORS[k].legendary&&!ARMORS[k].natural&&ARMORS[k].price>0&&(ARMORS[k].tier||0)===3)[0];const bgs=Object.keys(BGS);while(S.roster.length<6)S.roster.push(makeMerc(bgs[S.roster.length%bgs.length]));
  S.roster.forEach(m=>{while((m.lvl||1)<15){m.lvl=(m.lvl||1)+1;levelStats(m)}if(ak)m.armor=ak;m.wq=2;m.aq=2;m.hp=eff(m).hpMax;m.deployed=true});
  const T=S.towns[0];S.party={c:T.c,r:T.r};refreshTown(T);snaps.push(JSON.stringify(S))}const out=[];
  const tpls=CONTRACTS.map((x,i)=>i).filter(i=>!TP.length||TP.includes(i)).filter(i=>{try{return (CONTRACTS[i].foes()||[]).length>0}catch(e){errLog('wagnis-mess',String(e),'tpl '+i);return false}});
  for(let i=0;i<N;i++){S=JSON.parse(snaps[i%3]);const T2=S.towns[0];const tp=tpls[Math.floor(i/3)%tpls.length];
   const b0=T2.contracts.find(x=>!x.wag67&&x.tpl!=null)||T2.contracts[0];T2.contracts=[{...b0,tpl:tp,target:{...b0.target}}];
   const c=wag67Make(T2,SK);if(!c){out.push({tp,fehler:'kein Auftrag'});continue}const w0=S.wins;startBattle(c);await w(50);if(B.setup)beginFight();const t0=Date.now();
   while(B&&!B.over&&Date.now()-t0<120000){const u=B.order[B.idx];if(u&&!u.dead&&u.side==='p'&&!B.busy)await runAI(u);await w(4);if(B&&B.round>45){finishBattle('retreat');break}}
   const P=B.units.filter(u=>u.side==='p'),E=B.units.filter(u=>u.side==='e');
   out.push({tp,name:CONTRACTS[tp].title||CONTRACTS[tp].name||String(tp),sieg:S.wins>w0,lebP:P.filter(u=>!u.dead).length,lebE:E.filter(u=>!u.dead).length,nE:E.length,runden:B.round,ms:Date.now()-t0});
   await w(100);try{closeOverlay()}catch(e){errLog('wagnis-mess',String(e),'close')}B=null;showView('world');await w(50)}
  return {out,ziel:WAG.ziel[SK],zielHp:WAG.zielHp[SK],nT:tpls.length}},[F,N,SK,TP]);
 const o=res.out.filter(x=>!x.fehler),k=o.filter(x=>x.sieg).length,[lo,hi]=wilson(k,o.length);const per={};
 o.forEach(x=>{const p=per[x.name]||(per[x.name]={k:0,n:0});p.n++;if(x.sieg)p.k++});
 o.forEach(x=>console.log('  Kampf',JSON.stringify(x)));
 console.log(`Vorlagen: ${res.nT}  je Vorlage:`);Object.entries(per).forEach(([n,p])=>console.log(`   ${n}: ${p.k}/${p.n} = ${Math.round(p.k/p.n*100)} %`));
 console.log(`ZIEL ${res.ziel} / HP ${res.zielHp}  SIEGQUOTE ${k}/${o.length} = ${Math.round(k/Math.max(1,o.length)*100)} %  90%-KI [${Math.round(lo*100)}–${Math.round(hi*100)} %]  Dauer ${Math.round((Date.now()-t00)/1000)} s`);
 if(errs.length)console.log('!! Fehler:',errs.slice(0,5).join(' | '));await br.close();srv.close();process.exit(0)})();
