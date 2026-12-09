'use strict';
/* Sold und Stahl – Persönliche Geschichten einzelner Söldner (Teil 37, Reihenfolge zählt) */
/* ================= Persönliche Geschichten einzelner Söldner ================= */
const PQ={
  rache:{bgs:['bauer','tageloehner','bettler','holzfaeller'],title:'Die Brandstifter',text:n=>`${n} hat in einer Schenke die Männer erkannt, die damals den Hof der Familie angezündet haben. Sie lagern nicht weit entfernt.`,place:'Lager der Brandstifter',foes:()=>['hauptmann','deserteur','dieb','dieb','wilderer'],reward:{ms:6,hp:8},ptitle:'der Rächer',bio:'Hat die Brandstifter des elterlichen Hofes gerichtet.'},
  kelch:{bgs:['dieb','spielmann'],title:'Der Silberkelch',text:n=>`Kopfgeldjäger sind ${n} auf den Fersen, wegen eines alten Diebstahls. Besser, man stellt sie, bevor sie zuschlagen.`,place:'Versteck der Kopfgeldjäger',foes:()=>['armbruster','soldat','soldat','sklavenjaeger'],reward:{init:8,md:5},ptitle:'der Ungreifbare',bio:'Hat die Kopfgeldjäger abgeschüttelt, die jahrelang auf der Fährte waren.'},
  bestie:{bgs:['jaeger'],title:'Die Bestie',text:n=>`${n} hat Spuren eines riesigen Wolfs gefunden. Dasselbe Tier, das vor Jahren das Heimatdorf heimgesucht hat.`,place:'Bau der Bestie',foes:()=>['rudelfuehrer','wolf','wolf','wolf'],reward:{rs:8,init:4},ptitle:'Bestienjäger',bio:'Hat die Bestie erlegt, die das Heimatdorf heimsuchte.'},
  reliquiar:{bgs:['moench'],title:'Das Reliquiar',text:n=>`${n} hat erfahren, wo das geraubte Reliquiar des alten Klosters liegt: in einem Grab, das nicht ruhen will.`,place:'Ruheloses Grab',foes:()=>['wiedergaenger','wiedergaenger','wiedergaenger','knochenschuetze'],reward:{md:5,rd:5,hp:6},ptitle:'der Heilige',bio:'Hat das Reliquiar des Klosters aus einem verfluchten Grab geholt.'},
  amboss:{bgs:['schmied'],title:'Das Meisterstück',text:n=>`Ein Raubritter hat den Amboss gestohlen, auf dem ${n} das Handwerk gelernt hat. Ohne ihn wird nie ein Meisterstück entstehen.`,place:'Burgstall des Raubritters',foes:()=>['raubritter','deserteur','deserteur','armbruster'],reward:{ms:4,hp:6},legend:true,ptitle:'Meisterschmied',bio:'Holte den Amboss des Meisters zurück und schmiedete ein Meisterstück.'},
  ritter:{bgs:['waechter','knappe'],title:'Der Ritterschlag',text:n=>`Ein Herold sucht ${n}: Wer zwei Raubritter im Kampf bezwingt, soll den Ritterschlag empfangen.`,place:'Turnierplatz der Raubritter',foes:()=>['raubritter','raubritter','deserteur'],reward:{hp:8,md:6},ptitle:'Ritter',bio:'Bezwang zwei Raubritter und empfing den Ritterschlag.'},
  schulden:{bgs:['soeldner'],title:'Alte Schulden',text:n=>`Die Schwarze Kompanie, die alte Truppe von ${n}, will noch Blut für einen Verrat sehen, der Jahre zurückliegt.`,place:'Lager der Schwarzen Kompanie',foes:()=>['schwarzer','schwarzer','armbruster','hauptmann'],reward:{ms:6,md:4},ptitle:'der Unbezahlte',bio:'Hat die alte Rechnung mit der Schwarzen Kompanie beglichen.'},
  heimat:{volk:true,title:'Ruf der Heimat',text:n=>`${n} hat Kunde aus der Heimat: Erzfeinde bedrohen das eigene Volk. Wer dort aufgewachsen ist, zögert da nicht.`,place:'Kriegslager der Feinde',foes:m=>{const v=BGS[m.bg].volk,f=VOELKER[v]&&VOELKER[v].feind;if(!f)return['wiedergaenger','wiedergaenger','knochenschuetze','grabfuerst'];const tpl=VOELKER[f].bands.filter(b=>!b.always)[0];const a=tpl.foes();return a.concat(a.slice(0,1))},reward:{hp:6,ms:4,rs:4},ptitle:'Stolz des Volkes',bio:'Hat die Heimat vor den Erzfeinden geschützt.'},
};
function pqFor(m){const b=BGS[m.bg];if(b.volk)return'heimat';return Object.keys(PQ).find(k=>(PQ[k].bgs||[]).includes(m.bg))||'schulden'}
function pqDay(){
  if(S.pq){if(!S.roster.some(m=>m.id===S.pq.mid))S.pq=null;return}
  const cand=S.roster.filter(m=>m.lvl>=4&&!m.pqDone);if(!cand.length||Math.random()>.18)return;
  const m=pick(cand),k=pqFor(m),Q=PQ[k];const t=landNear(S.party.c,S.party.r,6,12,(c,r)=>!S.towns.some(x=>x.c===c&&x.r===r)&&!poiAt(c,r));if(!t)return;
  S.pq={mid:m.id,k,target:{c:t.c,r:t.r},title:Q.title,text:Q.text(m.name),place:Q.place};reveal(t.c,t.r,2);
  S.news={title:'Persönliche Geschichte: '+m.name,text:S.pq.text+` Das Ziel ist mit einem goldenen Stern markiert. ${m.name} kämpft dort auf jeden Fall mit. Gelingt es, wird ${m.name} dauerhaft stärker und erhält einen Titel.`};chron(`${m.name}: „${Q.title}“ beginnt.`);
}
function pqBattle(){const m=S.roster.find(x=>x.id===S.pq.mid);const Q=PQ[S.pq.k];m.deployed=true;
  if(S.roster.filter(x=>x.deployed).length>MAX_DEP){const o=S.roster.find(x=>x.deployed&&x!==m);if(o)o.deployed=false}
  const tier=Math.max(2,dangerAt(S.pq.target.c,S.pq.target.r));
  return{title:S.pq.place,place:'',reward:Math.round((200+tier*80)/5)*5,foes:Q.foes(m),event:true,pq:true,tier,biome:wtile(S.pq.target.c,S.pq.target.r).t}}
function pqWin(notes){
  const q=S.pq,m=S.roster.find(x=>x.id===q.mid);S.pq=null;if(!m)return;const Q=PQ[q.k];m.pqDone=S.day;
  const r=Q.reward;if(r.hp){m.hpMax+=r.hp;m.hp+=r.hp}for(const k of['ms','rs','md','rd','init'])if(r[k])m[k]+=r[k];m.ptitle=Q.ptitle;
  (m.bio=m.bio||[]).push({d:S.day,t:Q.bio});const parts=Object.entries(r).map(([k,v])=>`+${v} ${({hp:'Leben',ms:'Nahkampf',rs:'Fernkampf',md:'Abwehr N',rd:'Abwehr F',init:'Initiative'})[k]}`).join(', ');
  notes.push(`${m.name} hat „${q.title}“ vollendet und trägt nun den Titel „${Q.ptitle}“. Dauerhaft ${parts}.`);
  if(Q.legend)giveLegendary(notes);chron(`${m.name} wird „${Q.ptitle}“.`);
}
function drawPQ(ctx,now,HS){if(!S.pq)return;const[x,y]=wcenter(S.pq.target.c,S.pq.target.r);const pr=.5+.5*Math.sin(now/330),s=HS*.55;
  rr(ctx,x,y-s*.4,s*1.8,s*1.8,`rgba(255,215,110,${.25+pr*.25})`,'rgba(255,215,110,0)',0,0);
  ctx.fillStyle='#f3d06a';ctx.strokeStyle=INK;ctx.lineWidth=1;ctx.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,rad=i%2?s*.4:s*.95;ctx.lineTo(x+Math.cos(a)*rad,y-s*.5+Math.sin(a)*rad)}ctx.closePath();ctx.fill();ctx.stroke()}
