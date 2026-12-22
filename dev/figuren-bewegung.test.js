// Test v89: Figuren mit Gelenken (js/71). Start: node dev/figuren-bewegung.test.js [ordner-fuer-bilder]
// Prüft Zerlegung aller Waffen/Rüstungen/Völker/Tiere, feste Gelenke, Angriff/Treffer/Block/Laufen/Tod,
// Blickrichtung, geteilte Teile, „Effekte: wenig“ und Bot-Tempo.
const {chromium,devices}=require('playwright');const path=require('path'),http=require('http'),fs=require('fs');
const ROOT=path.resolve(__dirname,'..'),OUT=process.argv[2]||'';if(OUT)fs.mkdirSync(OUT,{recursive:true});
function serve(){const s=http.createServer((q,r)=>{let p;try{p=decodeURIComponent(q.url.split('?')[0])}catch(e){r.writeHead(400);return r.end()}if(p==='/')p='/index.html';const f=path.join(ROOT,p);if((f!==ROOT&&!f.startsWith(ROOT+path.sep))||!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':{'.html':'text/html','.js':'text/javascript','.webp':'image/webp','.woff2':'font/woff2','.css':'text/css'}[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)});return new Promise(r=>s.listen(0,()=>r(s)))}
async function lauf(br,port,label,opts){
  const ctx=await br.newContext(opts),pg=await ctx.newPage(),errs=[];pg.on('pageerror',e=>errs.push(e.message));
  await pg.goto(`http://localhost:${port}/index.html`);await pg.waitForTimeout(1200);
  const o=await pg.evaluate(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms)),o={},log=[];const el=errLog;errLog=function(a,m,b){if(a==='figuren')log.push(b+': '+m);return el.apply(this,arguments)};
    SPEED=1;newGame();ensureStory&&ensureStory();if(S.story){S.story.pro=true;S.story.dlg=null}try{closeOverlay()}catch(e){}
    S.roster.forEach(m=>{m.deployed=true});showView('battle');startBattle({tpl:0,tier:0,biome:'ebene',reward:50,title:'Probe'});await w(50);if(B.setup)beginFight();await w(200);B.busy=true;
    // 1) Alle Kombinationen lassen sich zerlegen, jede Haltung liefert gültige Matrizen, Hand erreicht die Waffe
    let n=0,bad=[];const looks=[...new Set(Object.values(WEAPONS).map(x=>x.look).filter(Boolean).concat(Object.keys(RIG_KLASSE)))];
    const wk={};for(const k in WEAPONS)wk[lookW(k)]=wk[lookW(k)]||k;
    const pruef=(R,name)=>{n++;if(!R){bad.push(name+' ohne Skelett');return}const kl=RIG_KLASSE[R.w]||(R.beast?'biss':null);if(!kl){bad.push(name+' ohne Klasse '+R.w);return}
      const soll=R.beast?['body','lf1','ln2']:['cape','legL','schL','legR','schR','armB','body','head','armU','armF','weap'].concat(R.gf?[]:['fuL','fuR']);for(const t of soll)if(!R.T[t])bad.push(name+' fehlt '+t);
      for(const z of[-50,0,50])for(const v2 of[false,true]){const K=R.beast?rigBiss(300,730):rigSchlag(kl,300,730,z,v2);for(let t=0;t<=850;t+=50){const M=rigSolve(R,rigKeys(K,t,R.beast?RIGB0:RIG0));for(const k in M)if(M[k].some(q=>!isFinite(q)))bad.push(name+' NaN '+k+' @'+t)
        for(const k in R.T)if(!M[k])bad.push(name+' ohne Matrix '+k);
        if(!R.beast){const e=R.gf?R.Q(...GF_J.ellF):R.P(41.4,29.9),a=mPt(M.armU,e),b=mPt(M.armF,e),h=R.gf?R.Q(...GF_J.handF):R.P(44,36.3),c=mPt(M.armF,h);if(Math.hypot(a[0]-b[0],a[1]-b[1])>.05||Math.hypot(c[0]-M._hand[0],c[1]-M._hand[1])>.05)bad.push(name+' Gelenk offen @'+t);for(const s of['L','R'])for(const[x,y,j]of R.gf?[['leg','sch','kn']]:[['leg','sch','kn'],['sch','fu','kno']]){const g=R.gf?R.Q(...GF_J[j+s]):R.J[j+s],a=mPt(M[x+s],g),b=mPt(M[y+s],g);if(Math.hypot(a[0]-b[0],a[1]-b[1])>.05)bad.push(name+' Bein offen '+j+s+' @'+t)}}}}};
    for(const l in wk){if(l==='biss')continue;pruef(rigFor({side:'p',race:'mensch',job:'haudegen',weapon:wk[l],armor:'leder',look:3}),'Waffe '+l)}
    for(const a in F3ARM)pruef(rigFor({side:'p',race:'mensch',job:'schuetze',weapon:wk.speer,armor:a,look:3}),'Rüstung '+a);
    for(const r in RACE)pruef(rigFor({side:'p',race:r,job:'schildtraeger',weapon:wk.schild,armor:'kette',look:3,cv:crestHash(),rank:2}),'Volk '+r);
    for(const f in FOES)pruef(rigFor({side:'e',foe:f,look:'x',weapon:FOES[f].weapons[0],armor:FOES[f].armors[0],race:FOES[f].race}),'Gegner '+f);
    o.kombis=n;o.fehler=[...new Set(bad)].slice(0,8);o.waffen=looks.filter(l=>wk[l]&&!RIG_KLASSE[l]);
    // Ohne Skelett-Modus stehen keine Marken im SVG
    o.sauber=!figureSVG({side:'p',job:'haudegen',weapon:wk.speer,armor:'leder'},true).includes('<!--@')&&!FIGRIG;
    // Fremde Figurenbilder ohne eigene Unterschenkel und mit eigenen Drehpunkten (geprüft an der gezeichneten Ersatzfigur)
    {GF.an=false;const R0=rigFor({side:'p',race:'mensch',job:'haudegen',weapon:wk.speer,armor:'leder',look:3});GF.an=true;const R={...R0,T:{...R0.T},J:{...R0.J,handF:[53,35.8],ellF:[46,33],schF:[44,25]}};delete R.T.schL;delete R.T.schR;delete R.T.fuL;delete R.T.fuR;const M=rigSolve(R,{...RIG0});
      o.fremd=!M.schL&&!!M.legL&&Math.hypot(M._hand[0]-53,M._hand[1]-35.8)<.3}
    // Eigene Haltung: gleich je Söldner, verschieden zwischen Söldnern; Gesten springen nicht
    {const R=rigFor({side:'p',race:'mensch',job:'haudegen',weapon:wk.langschwert,armor:'leder',look:3}),mk=i=>({c:3,r:3,hp:9,hpMax:9,morale:70,side:'p',weapon:wk.langschwert,ref:{id:i,bg:'x'},rNa:1e12,rNah:false}),stand=i=>{const v=mk(i);let p;for(let t=1000;t<1500;t+=33)p=rigPose(R,v,t,false);return p};
      const a=stand(4),b=stand(4),m=new Set([1,2,3,4,5,6,7,8].map(i=>Math.round(stand(i).wa/8)+'/'+Math.round(stand(i).lean)));o.eigen=Math.abs(a.wa-b.wa)<.01&&m.size>=4;
      let sp=0;for(const k of['umsehen','schulter','gewicht','wiegen','ruesten','jubel','schreck']){const v=mk(4);let l=null;for(let t=1000;t<3800;t+=16){if(t>1500&&!v.gT){v.gT=1;v.ge={k,t0:t,dur:1500,s:1}}const p=rigPose(R,v,t,false),M=rigSolve(R,p),h=M._hand;if(l&&t>1100)sp=Math.max(sp,Math.hypot(h[0]-l[0],h[1]-l[1]));l=h}}o.sprung=+sp.toFixed(2)}
    // 2) Gleiche Gegner teilen sich Teile
    const t0=rigTeile(),f0=Object.keys(FOES).find(f=>!isBeast({foe:f}));const mk=l=>({side:'e',foe:f0,look:l,weapon:wk.beil,armor:'leder',race:FOES[f0].race});rigFor(mk('a1'));const t1=rigTeile();rigFor(mk('b2'));o.geteilt=[t1-t0,rigTeile()-t1];
    // 3) Kampfablauf
    const P=B.units.find(u=>u.side==='p'),E=B.units.find(u=>u.side!=='p'&&lookW(u.weapon)!=='biss')||B.units.find(u=>u.side!=='p');B.units=[P,E];
    Object.assign(P,{c:3,r:3,hp:300,hpMax:300,ap:99,weapon:wk.langschwert});Object.assign(E,{c:4,r:3,hp:300,hpMax:300,ap:99,weapon:wk.schild});P.ref.weapon=P.weapon;
    for(const row of B.tiles)for(const t of row){t.h=0;t.t='gras'}await w(900);o.bereit=!!(P.rig&&E.rig);
    const hc=hitChance;let ch=100;hitChance=function(){return{...hc.apply(this,arguments),chance:ch}};
    const bis=async(f,ms)=>{const t=performance.now();while(!f()&&performance.now()-t<ms)await w(12);return !!f()};let a=doAttack(P,E);await w(20);o.holtAus=!!P.act&&!E.rh&&E.hp===300;o.trifft=await bis(()=>E.hp<300&&E.rh&&E.rh.k==='hit',1200);await a;await w(120);o.fertig=!P.act&&!P.lunge;
    ch=0;a=doAttack(P,E);o.block=await bis(()=>E.rh&&E.rh.k==='block',1200);await a;
    P.weapon=P.ref.weapon=wk.bogen;await w(600);a=doAttack(P,E);await w(60);o.spannt=!!P.act&&!B.proj;o.schuss=await bis(()=>B.proj,1200);await a;
    // Blick folgt Lauf und Gegner
    E.c=0;E.r=3;const mv=moveAlong(P,[key(4,3),key(5,3)],0);await w(90);o.laeuft=!!P.walk&&P.face===1&&!!P.gl;{let l=null,m=0;while(P.walk){const q=unitPos(P,performance.now());if(l)m=Math.max(m,Math.hypot(q[0]-l[0],q[1]-l[1])/HS);l=q;await w(8)}o.ruck=+m.toFixed(2)}await mv;o.blickZurueck=P.face===-1&&!P.walk;
    // Tod: fällt, liegt, wird gebacken; Auferstehen löst das Bild
    ch=100;E.hp=1;E.armor=0;Object.assign(E,{c:4,r:3});P.weapon=P.ref.weapon=wk.beil;const ce=checkEnd;await doAttack(P,E);o.liegt=await bis(()=>E.dead&&E.rC,5000);
    // 4) Effekte wenig und Bot-Tempo: alte Darstellung, kein Hängen
    E.dead=false;E.hp=300;E.rC=null;FXLOW=true;a=doAttack(P,E);await w(20);o.fxlow=!P.act&&!!P.lunge;await a;FXLOW=false;P.lunge=null;
    SPEED=400;const s0=performance.now();for(let i=0;i<5;i++)await doAttack(P,E);o.bot=Math.round(performance.now()-s0);o.botAlt=!P.act;SPEED=1;hitChance=hc;errLog=el;o.log=log.slice(0,4);return o});
  if(OUT)await pg.screenshot({path:path.join(OUT,`figuren-${label}.png`)});
  const ok=!errs.length&&!o.fehler.length&&!o.log.length&&!o.waffen.length&&o.sauber&&o.geteilt[1]<=3&&o.fremd&&o.eigen&&o.sprung<3&&o.bereit&&o.holtAus&&o.trifft&&o.fertig&&o.block&&o.spannt&&o.schuss&&o.laeuft&&o.blickZurueck&&o.liegt&&o.fxlow&&o.botAlt&&o.bot<600;
  console.log(ok?'OK ':'!! ',label,JSON.stringify(o),errs.join(' | '));await ctx.close();return ok}
(async()=>{const srv=await serve(),br=await chromium.launch(),p=srv.address().port;
  const r=await Promise.all([lauf(br,p,'desktop',{viewport:{width:1400,height:900}}),lauf(br,p,'handy',{...devices['Pixel 7'],deviceScaleFactor:1})]);
  await br.close();srv.close();const bad=r.filter(x=>!x).length;console.log(bad?`ERGEBNIS: ${bad} Probleme`:'ERGEBNIS: keine Fehler gefunden');process.exit(bad?1:0)})();
