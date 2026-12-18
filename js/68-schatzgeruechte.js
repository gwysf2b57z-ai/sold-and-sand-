'use strict';
/* Sold und Stahl – Schatzgerüchte (Teil 68)
   Nach einem Sieg hört die Kompanie manchmal ein Gerücht von einem Hort: Erzähler, Ort, gefallener Besitzer
   und ein vorab gewürfeltes legendäres Stück. Der Ort steht als Kartenziel (Schatz-Symbol) unter „Wohin?“,
   dort wartet ein Wächterkampf nach der Gefahr des Feldes (dangerAt). Nach dem Sieg liegt das Stück im Lager.
   Gleiche Mechanik wie die Glutmale (js/46, js/51): travContact/openTrav, zielListe, finishBattle. */

/** Stellschrauben (Schatzgerüchte). */
const GER68={
  maxOffen:2,          // höchstens so viele offene Gerüchte
  tageVoll:24,         // Chance je Sieg = Tage seit letztem Gerücht / tageVoll (bei häufigen Siegen ~ alle 12 Tage)
  chanceMax:.9,
  abstand:[8,16],      // Entfernung des Horts vom Trupp (Felder)
  lohn:[200,450],      // Gold aus dem Hort zusätzlich zum Stück
  minWaechter:3,maxWaechter:6,
};
const GER68_ERZ=['ein Köhler am Meilerfeuer','ein alter Fährmann','ein sterbender Söldner','eine Kräuterfrau','ein betrunkener Totengräber','ein Bettelmönch','ein Wilderer mit einem Auge','ein Schankknecht'];
const GER68_ORT=['unter einer geborstenen Wegkapelle','in einem eingestürzten Hügelgrab','im Keller einer verbrannten Mühle','unter den Wurzeln einer Galgeneiche','in einer Felsspalte am Bach','hinter dem Altar eines verlassenen Klosters','in einem versunkenen Turm','unter einem Steinkreis'];
const GER68_BES=['Raubritter Kuno der Schwarze','die Söldnerhauptfrau Adelheid Rotfaust','ein verbannter Kurfürst','der Brandmeister von Hollstein','der Bandenführer Ortwin Galgenstrick','ein Templer, der nie heimkam','die Hexe vom Moorgrund','Graf Ulrich der Geizige'];
const GER68_WACHE=['Grabräuber','Wegelagerer','Gesindel','Fahnenflüchtige','Plünderer'];

/** Zustand mit Standardwerten (alte Spielstände). */
function ger68S(){if(!S)return null;const g=S.ger68=S.ger68||{};if(!Array.isArray(g.offen))g.offen=[];g.gefunden=g.gefunden||0;if(g.letzt==null)g.letzt=S.day||0;g.nid=g.nid||1;return g}
/** Legendäre Stücke, die schon versprochen sind (Gerüchte, Glutmal-Beute). */
function ger68Vergeben(){const s=new Set();try{(S.ger68&&S.ger68.offen||[]).forEach(x=>x.it&&s.add(x.it.k));if(S.ash)(S.ash.sites||[]).forEach(x=>x.beute51&&!x.done&&s.add(x.beute51.k))}catch(e){errLog&&errLog('schatzgeruechte',String(e),'vergeben')}return s}
function ger68Name(x){try{const d=itemDef(x.it);return d?d.name:'ein vergessenes Stück'}catch(e){return 'ein vergessenes Stück'}}

/** Erzeugt ein neues Gerücht (ohne Zufallsprüfung). Gibt das Gerücht oder null zurück. */
function ger68Neu(){const g=ger68S();if(!g||g.offen.length>=GER68.maxOffen||!S.party)return null;
  S.legOwned=S.legOwned||[];const weg=ger68Vergeben();const pool=LEGENDARY.filter(x=>!S.legOwned.includes(x.k)&&!weg.has(x.k));if(!pool.length)return null;
  const frei=(c,r)=>!poiAt(c,r)&&!S.towns.some(t=>hdist(t.c,t.r,c,r)<3)&&!(S.clash||[]).some(x=>x.c===c&&x.r===r)&&!(S.ash&&S.ash.sites.some(x=>x.c===c&&x.r===r))&&!g.offen.some(x=>hdist(x.c,x.r,c,r)<4);
  const P=S.party;const sp=landNear(P.c,P.r,GER68.abstand[0],GER68.abstand[1],frei)||landNear(P.c,P.r,4,GER68.abstand[1]+8,(c,r)=>!poiAt(c,r));if(!sp)return null;
  const it={...pick(pool)};const x={id:g.nid++,c:sp.c,r:sp.r,it,erz:pick(GER68_ERZ),ort:pick(GER68_ORT),bes:pick(GER68_BES),tag:S.day};
  g.offen.push(x);g.letzt=S.day;try{reveal(sp.c,sp.r,1)}catch(e){errLog&&errLog('schatzgeruechte',String(e),'reveal')}
  chron(`Gerücht: ${x.bes} soll ${ger68Name(x)} ${x.ort} verborgen haben.`);return x}
function ger68Text(x){return `${x.erz[0].toUpperCase()+x.erz.slice(1)} erzählt am Feuer: ${x.bes} habe ${x.ort} seinen Hort vergraben, bevor er fiel. Darunter ${ger68Name(x)}. Wer danach grub, kam nicht wieder.`}
const ger68Hier=()=>{const g=S&&S.ger68;return g&&g.offen?g.offen.find(x=>x.c===S.party.c&&x.r===S.party.r):null};

/** Wächter nach Gefahr: gewöhnliche Gegner, nach Stärke geordnet, Ausschnitt je Gefahrenstufe. */
function ger68Foes(d){let ks=[];try{ks=Object.keys(FOES).filter(k=>{const f=FOES[k];return f&&!f.boss&&!f.ash&&!f.herald&&!f.king&&!f.priest&&!f.story&&!f.unique&&!f.nem&&!f.legend&&!f.volk&&!f.beast&&!/wolf|baer|hund/.test(k)});
    const st=k=>{const f=FOES[k];return(+f.hp||+f.hpMax||40)+(+f.ms||0)+(+f.armor||+f.arm||0)};ks.sort((a,b)=>st(a)-st(b))}catch(e){errLog&&errLog('schatzgeruechte',String(e),'foes')}
  if(ks.length<3)return['deserteur','deserteur','dieb'].filter(k=>FOES[k]);
  const n=ks.length,lo=Math.floor(n*Math.min(d,6)/9),hi=Math.max(lo+2,Math.floor(n*(Math.min(d,6)+3)/9));const band=ks.slice(lo,Math.min(n,hi));
  const z=clamp(GER68.minWaechter+Math.floor(d/2),GER68.minWaechter,GER68.maxWaechter);const o=[];for(let i=0;i<z;i++)o.push(pick(band));return o}
/** Kampfauftrag am Hort. */
function ger68Kampf(x){const d=Math.max(1,dangerAt(x.c,x.r));return{title:`${pick(GER68_WACHE)} am Hort`,place:'',reward:R(GER68.lohn[0],GER68.lohn[1])+d*50,foes:ger68Foes(d),event:true,tier:d,biome:wtile(x.c,x.r).t,ger68:x.id}}

/* ---------- Kontakt am Ort ---------- */
const travContact__68_vor=travContact;
function travContact__68(){try{const x=ger68Hier();if(x&&x.met!==S.day+':'+S.hours)return{ger68:x.id}}catch(e){errLog&&errLog('schatzgeruechte',String(e),'travContact')}return travContact__68_vor.apply(this,arguments)}
travContact=travContact__68;
const openTrav__68_vor=openTrav;
function openTrav__68(t){if(t&&t.ger68!=null){const x=(S.ger68.offen||[]).find(y=>y.id===t.ger68);if(x)return ger68Dialog(x);return null}return openTrav__68_vor.apply(this,arguments)}
openTrav=openTrav__68;
async function ger68Dialog(x){x.met=S.day+':'+S.hours;const d=Math.max(1,dangerAt(x.c,x.r));
  const o=await poiDialog({label:'Schatzgerücht',name:'Der Hort '+x.ort.replace(/^(unter|in|im|hinter)\s+/,'')},`${esc(ger68Text(x))}<br><br><b>Beute: ★ ${esc(ger68Name(x))}</b><br>Frische Spuren im Dreck. Jemand bewacht den Ort. Gefahr hier: ${d}.`,
    [{t:'Den Hort stürmen',go:1},{t:'Weiterziehen',go:0}]);
  return o&&o.go?ger68Kampf(x):null}

/* ---------- Sieg: Gerücht hören oder Hort heben ---------- */
let GER68_FORCE=null;
const finishBattle__68_vor=finishBattle;
function finishBattle__68(outcome){const c=B&&B.contract;const extra=[];
  try{if(c&&!B.over&&outcome==='win'){const g=ger68S();
    if(c.ger68!=null){const x=g.offen.find(y=>y.id===c.ger68);if(x){g.offen=g.offen.filter(y=>y!==x);S.legOwned=S.legOwned||[];
        if(!S.legOwned.includes(x.it.k)){S.legOwned.push(x.it.k);S.stash.push({...x.it})}g.gefunden++;const n=ger68Name(x);
        extra.push(`Der Hort gibt preis: ${n}`);chron(`Der Hort von ${x.bes} gehoben. Darin: ${n}.`);try{(S.roster||[]).filter(m=>m.deployed).forEach(m=>bioAdd(m,`Hob den Hort von ${x.bes}.`))}catch(e){errLog&&errLog('schatzgeruechte',String(e),'bio')}}}
    else if(!c.ash&&g.offen.length<GER68.maxOffen&&Math.random()<Math.min(GER68.chanceMax,(S.day-g.letzt)/GER68.tageVoll)){const x=ger68Neu();if(x)extra.push(`Schatzgerücht: ${ger68Text(x)}`)}}}catch(e){errLog&&errLog('schatzgeruechte',String(e),'finishBattle')}
  const r=finishBattle__68_vor.apply(this,arguments);
  try{if(extra.length){const ul=document.querySelector('#overlay-root .dialog ul');if(ul)ul.insertAdjacentHTML('beforeend',extra.map(t=>`<li class="ger68-li">★ ${esc(t)}</li>`).join(''));else if(typeof toast==='function')toast(extra[0])}}catch(e){errLog&&errLog('schatzgeruechte',String(e),'notiz')}
  return r}
finishBattle=finishBattle__68;

/* ---------- Karte und Ziele ---------- */
const zielListe__68_vor=zielListe;
function zielListe__68(){const l=zielListe__68_vor.apply(this,arguments);try{for(const x of(S.ger68&&S.ger68.offen)||[])l.push({k:'ger-'+x.id,art:'Schatzgerücht',name:`Hort von ${x.bes} · ★ ${ger68Name(x)}`,c:x.c,r:x.r,col:'#e8c15a',mark:'Schatztruhe'})}catch(e){errLog&&errLog('schatzgeruechte',String(e),'zielListe')}return l}
zielListe=zielListe__68;
const drawClash__68_vor=drawClash;
/** Zeichnet offene Horte als glimmende Truhe. */
function drawClash__68(ctx,now,HS){const r=drawClash__68_vor.apply(this,arguments);try{for(const x of(S.ger68&&S.ger68.offen)||[]){const t=wtile(x.c,x.r);if(t&&!t.v)continue;
    const[px,py]=wcenter(x.c,x.r);const pr=.5+.5*Math.sin(now/340+x.id),s=HS*.5;
    ctx.fillStyle=`rgba(232,193,90,${.14+pr*.18})`;ctx.beginPath();ctx.arc(px,py,HS*.95,0,7);ctx.fill();
    ctx.fillStyle='#3a2414';ctx.strokeStyle=INK;ctx.lineWidth=2.5;ctx.beginPath();ctx.rect(px-s,py-s*.35,s*2,s*1.1);ctx.fill();ctx.stroke();
    ctx.fillStyle='#5a3a1e';ctx.beginPath();ctx.moveTo(px-s,py-s*.35);ctx.quadraticCurveTo(px,py-s*1.25,px+s,py-s*.35);ctx.closePath();ctx.fill();ctx.stroke();
    ctx.fillStyle='#e8c15a';ctx.fillRect(px-s*.18,py-s*.45,s*.36,s*.4);ctx.strokeStyle='#e8c15a';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(px-s,py+s*.15);ctx.lineTo(px+s,py+s*.15);ctx.stroke()}}
  catch(e){errLog&&errLog('schatzgeruechte',String(e),'zeichnen')}return r}
drawClash=drawClash__68;

/* ---------- Stil, Zähler ---------- */
try{const st=document.createElement('style');st.textContent='.ger68-li{color:#e8c15a;font-family:"UnifrakturMaguntia","Fraktur",serif;letter-spacing:.02em;text-shadow:0 0 6px rgba(255,140,40,.35)}';document.head.appendChild(st)}catch(e){errLog&&errLog('schatzgeruechte',String(e),'style')}
{const _sx=window.SOG_EXTRA;window.SOG_EXTRA=()=>(_sx?_sx():0)+((typeof S!=='undefined'&&S&&S.ger68&&S.ger68.gefunden)||0)}
try{if(S)ger68S()}catch(e){errLog&&errLog('schatzgeruechte',String(e),'laden')}
