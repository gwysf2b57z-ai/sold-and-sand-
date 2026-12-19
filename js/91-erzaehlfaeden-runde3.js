'use strict';
/* Sold und Stahl – Erzählfäden Runde 3 (Teil 91, Reihenfolge zählt)
   Baut auf js/80 und js/90 auf. Neu: Fäden aus Kriegen (js/33, js/58) und vom Lagerfeuer (js/48),
   und ein eigenes Ende, wenn der Held einer persönlichen Geschichte fällt (def.heldTot). */
Object.assign(FIG80,{
  lene:{name:'Lene Brack',rolle:'Feldscherin hinter der Front'},
  fahrwig:{name:'Fahrwig',rolle:'Spielmann, der zu viel weiß'},
});
/* Gleiches Blut: Fällt der Bruder, kommt Jost ans Grab. */
(function(){const d=FAEDEN80.find(f=>f.id==='blut');if(!d)return;
  d.heldTot={titel:'Ein Grab für einen Bruder',vorab:'Die Nachricht erreicht Jost auf Umwegen. Er kommt barfuß, die Stiefel um den Hals gebunden, und fragt nach dem Grab von {held}.',
   text:'Jost steht lange vor dem Hügel aus Steinen. Dann fragt er, ob in der Kompanie noch Platz ist, für einen, der nichts kann außer weitermachen.',
   run:(n,st)=>{if(f80Gunst('jost')>=1){const m=w48rekrut(n,'knappe','mutig');if(m){m.name=f90jost(st);n[n.length-1]=m.name+' schließt sich der Kompanie an.';bioAdd(m,'Kam zur Kompanie, nachdem sein Bruder '+(st.heldName||'')+' gefallen war.')}}
     else{n.push('Jost geht wieder. Er gibt der Kompanie die Schuld, und vielleicht hat er recht.');f80G('jost',-1,n)}chron('Jost besucht das Grab seines Bruders '+(st.heldName||'')+'.')},andenken:null}})();

/** Ein Volk, mit dem gerade Krieg herrscht (Name für die Texte). */
const F91VOLK={nord:['die Frostklans','der Frostklans'],elf:['das Hainvolk','des Hainvolks'],zwerg:['die Steinsippen','der Steinsippen'],ork:['die Orkhorden','der Orkhorden'],echse:['das Schuppenvolk','des Schuppenvolks'],pardel:['das Pardelvolk','des Pardelvolks'],drache:['die Drachenblütigen','der Drachenblütigen'],untot:['die Verfluchten','der Verfluchten']};
function f91krieg(){try{const v=Object.keys(S.krieg||{}).find(k=>!(S.besiegt||{})[k]);return v?{v}:null}catch(e){return null}}
/** Volk im Krieg mit Artikel: f91vk(st) = Akkusativ („gegen das Hainvolk“), f91vkG(st) = Genitiv („des Hainvolks“). */
const f91vkP=st=>{if(!st.vkk){const k=f91krieg();st.vkk=k&&F91VOLK[k.v]?k.v:'_'}return F91VOLK[st.vkk]||['den Feind','des Feindes']};
const f91vk=st=>f91vkP(st)[0],f91vkG=st=>f91vkP(st)[1];

FAEDEN80.splice(FAEDEN80.findIndex(f=>f.strang),0,
 {id:'lazarett',titel:'Kriegsasche',figuren:['lene'],rueck:'das Feldlazarett',
  keim:()=>!!f91krieg(),hinweis:()=>'Er beginnt, wenn irgendwo Krieg herrscht.',
  akte:[
   {titel:'Das Feldlazarett',text:st=>`Hinter der Front gegen ${f91vk(st)} steht eine Scheune, aus der es nach Essig und Eiter riecht. Die Feldscherin Lene Brack, die Ärmel bis über die Ellbogen rot, sieht euch an. „Ihr habt Hände. Ich brauche Hände.“ Auf dem Stroh liegen Verwundete beider Seiten.`,
    o:[{t:'Verwundete beider Seiten tragen',a:'schutz',g:{lene:2},f:{beide:1},run:n=>{w48xp(10,n);return'Bis zum Morgen schleppt ihr Männer, die sich gestern noch umbringen wollten. Einer der Feinde hält eure Hand, bis er stirbt.'}},
       {t:'Nur die eigenen Leute versorgen',a:'haerte',g:{lene:-1},f:{eigene:1},run:n=>{w48rep(3,n);return'Ihr tragt die Verbündeten hinein und lasst die anderen draußen liegen. Lene sagt nichts. Sie geht nach draußen.'}},
       {t:'Die Arzneikiste mitnehmen',a:'gier',g:{lene:-2},f:{kiste:1},run:n=>{w48heal(20,n);return'Die Kiste ist schwer und voller Tinkturen. Lene sieht euch nach, bis ihr hinter dem Hügel verschwunden seid.'}}]},
   {titel:'Ein Gefangener spricht',text:st=>`Ein verwundeter Krieger ${f91vkG(st)} winkt euch heran.`+(st.fl.beide?' Er erkennt euch aus der Scheune.':'')+' In einer Schlucht verstecken sich Frauen, Kinder und Alte seines Volkes. Der Hauptmann eurer Verbündeten weiß davon und will die Schlucht morgen ausräuchern.',
    o:[{t:'Die Schlucht heimlich warnen',a:'list',g:{lene:1},f:{gewarnt:1},run:()=>'Ihr schickt einen Hirtenjungen mit einer Nachricht. Als der Rauch am Morgen aufsteigt, ist die Schlucht leer.'},
       {t:'Dem Hauptmann helfen',a:'haerte',g:{lene:-2},f:{geraeuchert:1},run:n=>{w48gold(70,n);w48rep(4,n);return'Ihr haltet den Ausgang. Was herauskommt, kann nicht kämpfen. Der Hauptmann zahlt gut.'}},
       {t:'Die Leute selbst hinausgeleiten',a:'schutz',g:{lene:2},f:{geleitet:1},run:()=>({text:'Am Ausgang der Schlucht warten Plünderer, die von dem Versteck gehört haben.',battle:f80kampf('Die Schlucht',['deserteur','dieb','dieb','wilderer'],R(80,120))})}]},
   {titel:'Nach dem Gemetzel',text:st=>st.fl.geraeuchert?'Lene Brack findet euch am Fluss. Sie hat gesehen, was aus der Schlucht kam. „Ich flicke jeden zusammen“, sagt sie. „Auch euch. Aber ich muss euch nicht mögen.“'
      :'Lene Brack sitzt bei euch am Feuer, zum ersten Mal ohne Blut an den Armen. „Kriege enden“, sagt sie. „Die Leute danach nicht.“',
    o:[{t:'Sie bitten, mit der Kompanie zu ziehen',a:'schutz',g:{lene:1},ende:'mit',zeig:st=>!st.fl.geraeuchert&&f80Gunst('lene')>=2,run:()=>'Sie überlegt nur kurz. „Bis der nächste Krieg vorbei ist. Dann sehen wir weiter.“'},
       {t:'Ihr Vorräte für das Lazarett dalassen',a:'ehre',g:{lene:1},ende:'vorrat',zeig:st=>!st.fl.geraeuchert,ok:()=>(S.food||0)>=3,run:n=>{w48food(-3,n);return'Ihr lasst Proviant und eure letzten sauberen Tücher da.'}},
       {t:'Weiterziehen',a:'wolf',ende:'weiter',run:()=>'Ihr nickt ihr zu und zieht los. Hinter euch qualmt die Front weiter.'},
       {t:'Sich ihr Urteil anhören',a:'ehre',g:{lene:1},ende:'urteil',zeig:st=>!!st.fl.geraeuchert,run:()=>'Ihr bleibt sitzen, während sie redet. Es dauert lange. Niemand von euch widerspricht.'}]}],
  enden:{
   mit:{titel:'Die Feldscherin',text:'Lene Brack zieht mit dem Tross. Seitdem heilen Wunden schneller, und am Feuer wird weniger geflucht, wenn jemand schreit.',andenken:'Lenes Wundnadel'},
   vorrat:{titel:'Saubere Tücher',text:'Monate später hört ihr, dass in Lenes Scheune ein Kind der Feinde und eines der Verbündeten zusammen das Laufen gelernt haben.',run:n=>{w48ruhm(3,n);w48rep(3,n)},andenken:'Lenes Wundnadel'},
   weiter:{titel:'Hinter der Front',text:'Die Scheune bleibt hinter euch zurück. Ob sie noch steht, wenn der Krieg vorbei ist, erfahrt ihr nie.',run:n=>{w48xp(8,n)},andenken:null},
   urteil:{titel:'Was sie sagte',text:'Was Lene Brack an diesem Abend sagte, schreibt niemand auf. Aber in der Kompanie redet man danach anders über Rauch.',run:n=>{w48band(3,n)},andenken:null}},
  verloren:'Die Plünderer behalten den Ausgang der Schlucht. Was aus den Leuten wird, erfahrt ihr nicht.'},

 {id:'spielmann',titel:'Das Lied von der Brücke',figuren:['fahrwig'],rueck:'den Spielmann',
  keim:()=>((S.feuer&&S.feuer.log||[]).length>=6)||S.day>=30,hinweis:()=>'Abende am Lagerfeuer locken ihn an, und irgendwann kommt er ohnehin vorbei.',
  heldTot:{titel:'Ein Lied für {held}',vorab:'Fahrwig erfährt am Feuer, dass {held} gefallen ist.',text:'Er stimmt die Laute und singt das Lied von der Brücke zu Ende, mit einer neuen Strophe. In ihr kommt {held} vor.',run:n=>{w48band(4,n)},andenken:'Fahrwigs Lied'},
  akte:[
   {titel:'Ein Platz am Feuer',text:()=>'Ein hagerer Mann mit einer Laute fragt, ob er sich ans Feuer setzen darf. Er nennt sich Fahrwig. Ungefragt singt er von einer Kompanie, die vor zwanzig Jahren unter rotem Banner zog und an einer Brücke im Moor unterging. Er singt gut. Und er schaut dabei {held} an.',
    o:[{t:'Ihn bleiben lassen',a:'ehre',g:{fahrwig:1},f:{bleiben:1},run:()=>'Er bleibt die Nacht, und die nächste auch. Niemand hat ihn eingeladen, aber niemand schickt ihn weg.'},
       {t:'Ihn für ein zweites Lied bezahlen',a:'schutz',g:{fahrwig:1},f:{bezahlt:1},ok:()=>S.gold>=10,run:n=>{w48gold(-10,n);w48band(2,n);return'Das zweite Lied ist ein Spottlied auf Steuereintreiber. Die ganze Kompanie singt mit.'}},
       {t:'Ihn fragen, warum er {held} ansieht',a:'list',g:{fahrwig:0},f:{gefragt:1},run:()=>'Er lächelt nur. „Ein Gesicht, das ich kenne. Oder eines, das so aussieht.“'}]},
   {titel:'Was Fahrwig weiß',text:st=>`Fahrwig sitzt neben ${f80hn(st)} und erzählt leise: In der Kompanie mit dem roten Banner gab es jemanden mit denselben Augen. Vielleicht ein Vater, vielleicht ein Onkel. An der Brücke im Moor sind alle gefallen, bis auf einen Spielmann.`,
    o:[{t:'{held} mit ihm reden lassen',a:'schutz',g:{fahrwig:1},f:{geredet:1},run:(n,st)=>{const m=f80held(st);if(m)bioAdd(m,'Hörte von Fahrwig, dem Spielmann, von einem Verwandten, der an einer Brücke im Moor fiel.');w48xp(6,n);return`Die halbe Nacht reden die beiden. Am Morgen hat ${f80hn(st)} rote Augen und behauptet, nur schlecht geschlafen zu haben.`}},
       {t:'Ihn zum Schweigen bringen',a:'wolf',g:{fahrwig:-2},f:{weg:1},run:()=>'„Alte Lieder bringen Unglück.“ Fahrwig packt seine Laute ein und geht, ohne sich umzudrehen.'},
       {t:'Fragen, warum er überlebt hat',a:'list',g:{fahrwig:-1},f:{frage:1},run:()=>'Er schweigt lange. „Weil ich gelaufen bin“, sagt er dann. „Darum singe ich. Damit es wenigstens jemand erzählt.“'}]},
   {titel:'Die Brücke im Moor',text:st=>st.fl.weg?'Ihr kommt an einer zerfallenen Brücke im Moor vorbei. Am Geländer hängt ein verwittertes rotes Tuch. Von Fahrwig keine Spur, aber an der Brücke graben Männer in den alten Gräbern.'
      :'Fahrwig führt euch zu der Brücke. Ein rotes Tuch hängt verwittert am Geländer. Zwischen den Grabhügeln wühlen Plünderer nach altem Eisen.',
    o:[{t:'Die Gräber verteidigen',a:'schutz',g:{fahrwig:1},ende:'lied',run:()=>({text:'Die Plünderer werfen die Schaufeln weg und greifen zu ihren Messern.',battle:f80kampf('Die Brücke im Moor',['dieb','dieb','wilderer','deserteur'],R(80,120))})},
       {t:'Ein Gedenken halten',a:'ehre',g:{fahrwig:1},ende:'gedenken',run:n=>{w48ruhm(1,n);return'Ihr verjagt die Plünderer mit Gebrüll und steckt das rote Tuch neu an einen Speer. Dann schweigt die Kompanie, solange eine Kerze brennt.'}},
       {t:'Das alte Eisen selbst ausgraben',a:'gier',g:{fahrwig:-3},ende:'eisen',run:n=>{w48waffe(n);w48gold(40,n);return'Was die Plünderer angefangen haben, bringt ihr zu Ende. Unter den Knochen liegt gutes Eisen.'}}]}],
  enden:{
   lied:{titel:'Das Lied von der Brücke',text:'Fahrwig schreibt eine neue Strophe. In ihr hält eine Kompanie die Brücke, die zwanzig Jahre zu spät gekommen ist. Er singt sie in jeder Schenke, und die Leute fragen nach eurem Namen.',run:n=>{w48ruhm(4,n)},andenken:'Fahrwigs Lied'},
   gedenken:{titel:'Eine Kerze im Moor',text:'Das rote Tuch flattert wieder. {held} bleibt am längsten an der Brücke stehen.',run:(n,st)=>{const m=f80held(st);if(m){gainXp(m,30,n);n.push(m.name+': +30 Erfahrung')}w48band(4,n)},andenken:'Ein verwittertes rotes Tuch'},
   eisen:{titel:'Altes Eisen',text:'Die Toten haben euch gut ausgerüstet. Wenn ihr nachts am Moor vorbeikommt, singt niemand.',run:n=>{w48xp(6,n)},andenken:null}},
  verloren:'Die Plünderer behalten die Brücke. Fahrwig sagt, er habe schon einmal gesehen, wie dort eine Kompanie verliert.'},
);
FAEDEN80.forEach(f=>{if(!WEG_RUECK['f80_'+f.id])WEG_RUECK['f80_'+f.id]=f.rueck});

/* ---------- Andenken Runde 3 ---------- */
Object.assign(ANDENKEN80,{
  'Lenes Wundnadel':'Beim Rasten heilen Verletzungen einen Tag schneller.',
  'Fahrwigs Lied':'Jeder dritte Sieg bringt +1 Ruhm. Man singt von euch.',
  'Ein verwittertes rotes Tuch':'Im Kampf +3 Moral für alle. Man kämpft für die, die vorher fielen.',
});
const restDay__91_vor=restDay;
function restDay__91(){const r=restDay__91_vor.apply(this,arguments);
  try{if(S.f80&&f80Hat('Lenes Wundnadel'))S.roster.forEach(m=>(m.injuries||[]).forEach(i=>{if(i.days>1)i.days--}))}catch(e){errLog('f91',e&&e.message,'restDay')}return r}
restDay=restDay__91;
const finishBattle__91_vor=finishBattle;
function finishBattle__91(outcome){const r=finishBattle__91_vor.apply(this,arguments);
  try{if(S.f80&&outcome==='win'&&f80Hat('Fahrwigs Lied')&&(S.wins||0)%3===0)S.renown=(S.renown||0)+1}catch(e){errLog('f91',e&&e.message,'finishBattle')}return r}
finishBattle=finishBattle__91;
const startBattle__91_vor=startBattle;
function startBattle__91(){const r=startBattle__91_vor.apply(this,arguments);
  try{if(S.f80&&f80Hat('Ein verwittertes rotes Tuch')&&B&&B.units){B.units.filter(u=>u.side==='p').forEach(u=>u.morale=clamp((u.morale||0)+3,0,100));addLog('Das rote Tuch am Speer: +3 Moral für alle.','sys')}}catch(e){errLog('f91',e&&e.message,'startBattle')}return r}
startBattle=startBattle__91;
