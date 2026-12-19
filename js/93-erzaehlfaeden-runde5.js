'use strict';
/* Sold und Stahl – Erzählfäden Runde 5 (Teil 93, Reihenfolge zählt)
   Baut auf js/80–92 auf. Neu: ein Faden aus der Aschenwende (js/46), einer aus einem Bündnis mit einem Volk
   (js/32, Volksnamen über vf aus js/33) und einer aus dem Spätspiel um den ältesten Söldner. */
Object.assign(FIG80,{
  hildegund:{name:'Hildegund Russ',rolle:'Schmiedin aus dem Aschenland'},
  gesandter:{name:'Der Gesandte',rolle:'Reitet für ein verbündetes Volk mit'},
});
/** Ein verbündetes Volk (Schlüssel), fest für den Faden. */
const f93bund=st=>{if(!st.bv){const l=Object.keys(S.bund||{}).filter(v=>VOELKER[v]);st.bv=l.length?pick(l):'_'}return st.bv};
/** Alte Knochen: ab Stufe 8, nicht bei Untoten (die altern nicht). */
const f93alt=m=>m.lvl>=8&&raceOfBg(m.bg)!=='untot';
const f93v=(st,fall,gross)=>{const v=f93bund(st);return v==='_'?(gross?'Eure Verbündeten':fall==='gen'?'eurer Verbündeten':'euren Verbündeten'):vf(v,fall,gross)};

FAEDEN80.splice(FAEDEN80.findIndex(f=>f.strang),0,
 {id:'aschenpilger',titel:'Die Aschenpilger',figuren:['hildegund'],rueck:'die Aschenpilger',
  keim:()=>!!(S.ash&&S.ash.stage>=1),hinweis:()=>'Erst wenn im Glutschlund etwas erwacht.',
  akte:[
   {titel:'Grauer Schnee',text:()=>'Ein Zug Menschen kommt euch entgegen, grau von Kopf bis Fuß. Es ist kein Schnee auf ihren Schultern, es ist Asche. Vorneweg geht eine breite Frau mit verbrannten Unterarmen, Hildegund Russ, und trägt eine eisenbeschlagene Kiste. Hinter dem Zug, in sicherem Abstand, singen Männer in grauen Kutten.',
    o:[{t:'Den Zug für eine Nacht ins Lager holen',a:'schutz',g:{hildegund:2},f:{lager:1},ok:()=>(S.food||0)>=2,run:n=>{w48food(-2,n);return'Sie essen schweigend und schlafen dicht beieinander. Die Sänger bleiben am Waldrand und singen bis zum Morgen.'}},
       {t:'Wegezoll für den Schutz verlangen',a:'gier',g:{hildegund:-1},f:{zoll:1},run:n=>{w48gold(40,n);return'Hildegund zahlt ohne zu feilschen. „Es ist nur Geld“, sagt sie. „Das Feuer frisst es sowieso.“'}},
       {t:'Fragen, was in der Kiste ist',a:'list',g:{hildegund:0},f:{gefragt:1},run:()=>'„Das Herz unserer Esse“, sagt sie. „Solange es glüht, haben wir ein Zuhause. Die da hinten wollen es dem Aschenkönig bringen.“'}]},
   {titel:'Was in der Kiste ist',text:st=>'In der Nacht kommen die Sänger näher. Ihr Vorsänger, ein Mann mit rußgeschwärzten Zähnen, bietet euch einen Beutel Gold für die Kiste. „Der Aschenkönig im Glutschlund vergisst niemanden, der ihm Feuer bringt.“'+(st.fl.lager?' Hildegund schläft mit der Kiste im Arm.':''),
    o:[{t:'Die Sänger vertreiben',a:'schutz',g:{hildegund:2},f:{vertrieben:1},fN:{verloren:1},run:()=>({text:'Die Sänger ziehen Messer unter den Kutten hervor. Ihr Gesang wird zu Geschrei.',battle:f80kampf('Die Aschensänger',['deserteur','deserteur','dieb','dieb'],R(90,130))})},
       {t:'Die Kiste an die Sänger verkaufen',a:'gier',g:{hildegund:-3},f:{verkauft:1},run:n=>{w48gold(110,n);return'Ihr nehmt Hildegund die Kiste ab, während sie schläft. Am Morgen sieht sie euch an, und ihr seht weg.'}},
       {t:'Die Kiste öffnen',a:'list',g:{hildegund:-1},f:{geoeffnet:1},run:()=>'Darin liegt ein faustgroßes Stück Kohle, das von innen glüht, ohne zu brennen. Hildegund schlägt euch den Deckel fast auf die Finger.'}]},
   {titel:'Eine neue Esse',text:st=>st.fl.verkauft?'Der Zug zieht ohne Kiste weiter. Hildegund Russ bleibt noch einmal stehen und sagt nur einen Satz: „Ihr werdet sehen, was ihr ihm gebracht habt.“'
      :st.fl.verloren?'Die Sänger haben die Kiste. Hildegund sitzt am Weg und starrt auf ihre leeren Hände.'
      :'Hildegund Russ will eine neue Esse bauen, irgendwo, wo keine Asche fällt. Sie fragt, ob ihr einen Ort wisst.',
    o:[{t:'Ihr Land im eigenen Lehen geben',a:'schutz',g:{hildegund:2},ende:'esse',zeig:st=>!st.fl.verkauft&&!st.fl.verloren&&f92lehen(),run:()=>'Am Fuß eures Turms steht bald eine Esse. Die Kohle aus der Kiste glüht darin, und der Rauch ist weiß.'},
       {t:'Sie zur nächsten Stadt geleiten',a:'ehre',g:{hildegund:1},ende:'stadt',zeig:st=>!st.fl.verkauft&&!st.fl.verloren,run:n=>{w48rep(3,n);return'Ihr bringt den Zug bis vor das Stadttor. Der Rat murrt, aber er lässt sie ein.'}},
       {t:'Die Kiste zurückholen',a:'haerte',g:{hildegund:2},ende:'zurueck',zeig:st=>!!st.fl.verloren,run:()=>({text:'Ihr folgt dem Gesang bis zu einem Steinkreis. Diesmal seid ihr vorbereitet.',battle:f80kampf('Der Steinkreis',['hauptmann','deserteur','deserteur','armbruster'],R(120,170))})},
       {t:'Weiterziehen',a:'wolf',ende:'grau',run:()=>'Hinter euch fällt weiter grauer Schnee.'}]}],
  enden:{
   esse:{titel:'Weißer Rauch',text:'Hildegund Russ schmiedet am Turm. Jede Klinge, die sie euch bringt, trägt ein kleines Glutzeichen.',run:n=>{w48waffe(n,['beil','hammer','speer'])},andenken:'Glut aus der alten Esse'},
   stadt:{titel:'Hinter dem Stadttor',text:'Die Aschenpilger finden ein Viertel an der Mauer. Wenn ihr dort vorbeikommt, nickt man euch zu.',run:n=>{w48ruhm(3,n)},andenken:'Glut aus der alten Esse'},
   zurueck:{titel:'Das Herz der Esse',text:'Die Kiste ist zurück. Hildegund weint nicht, aber sie hält eure Hand lange fest.',run:n=>{w48ruhm(4,n)},andenken:'Glut aus der alten Esse'},
   grau:{titel:'Grauer Schnee',text:'Was aus den Aschenpilgern wird, erfahrt ihr nicht. Manchmal riecht der Wind nach verbranntem Eisen.',run:n=>{w48xp(8,n)},andenken:null}},
  verloren:'Die Sänger behalten den Steinkreis und das, was in der Kiste war.'},

 {id:'gesandt',titel:'Ein Gast aus fremdem Volk',figuren:['gesandter'],rueck:'den Gesandten',
  keim:()=>Object.keys(S.bund||{}).some(v=>VOELKER[v]),hinweis:()=>'Erst wenn ihr ein Bündnis mit einem Volk geschlossen habt.',
  akte:[
   {titel:'Ein Gast',text:st=>`${f93v(st,'nom',1)} ${vpl(f93bund(st))?'schicken':'schickt'} einen Gesandten. Er soll eine Weile mit der Kompanie ziehen und sehen, mit wem ${vpl(f93bund(st))?'sie sich verbündet haben':'es sich verbündet hat'}. Er spricht wenig, isst wenig und schreibt jeden Abend etwas auf.`,
    o:[{t:'Ihn wie einen Ehrengast behandeln',a:'ehre',g:{gesandter:2},f:{ehre:1},ok:()=>(S.food||0)>=1,run:n=>{w48food(-1,n);return'Er bekommt den Platz am Feuer, der sonst dem Hauptmann gehört. Er nimmt ihn, ohne zu danken. Bei seinem Volk dankt man nicht für Selbstverständliches.'}},
       {t:'Ihn in die Reihe stellen wie jeden anderen',a:'schutz',g:{gesandter:1},f:{reihe:1},run:()=>'Er bekommt einen Spieß und einen Platz in der zweiten Reihe. Am dritten Tag trägt er seinen Teil der Last, ohne dass ihn jemand dazu auffordert.'},
       {t:'Ihn auf Abstand halten',a:'list',g:{gesandter:-1},f:{abstand:1},run:()=>'Er schläft am Rand des Lagers. Was er aufschreibt, liest niemand.'}]},
   {titel:'Fremde Sitten',text:st=>{const m=S.roster.filter(x=>x.id!==st.held);const a=m.length?pick(m):null;st.fl.streiter=a?a.name.split(' ')[0]:'Einer eurer Leute';return`Am Feuer kommt es zum Streit. Der Gesandte hat ${st.fl.streiter} etwas gesagt, das bei seinem Volk ein Gruß ist und bei euch eine Beleidigung. Beide stehen, und beide haben die Hand am Gürtel.`},
    o:[{t:'Den eigenen Leuten recht geben',a:'haerte',g:{gesandter:-2},f:{eigener:1},run:()=>'„Hier gelten unsere Sitten.“ Der Gesandte setzt sich wieder und schreibt den ganzen Abend.'},
       {t:'Dem Gesandten recht geben',a:'ehre',g:{gesandter:2},f:{gast:1},run:(n,st)=>`${st.fl.streiter} spuckt ins Feuer und geht schlafen. Der Gesandte sieht euch lange an und nickt.`},
       {t:'Beide erklären lassen, was gemeint war',a:'schutz',g:{gesandter:1},f:{erklaert:1},run:(n,st)=>{w48band(3,n);return`Es dauert bis Mitternacht. Am Ende lacht ${st.fl.streiter} so laut, dass die Pferde scheuen, und der Gesandte lernt sein erstes Schimpfwort in eurer Sprache.`}}]},
   {titel:'Der Bericht',text:st=>`Der Gesandte reitet heim. Vorher legt er euch seinen Bericht hin, versiegelt, für ${f93v(st,'akk')}. „Ihr dürft ihn lesen“, sagt er. „Bei uns ist das ehrlicher.“`,
    o:[{t:'Den Bericht lesen',a:'list',ende:'gelesen',run:()=>'Ihr brecht das Siegel. Er hat alles aufgeschrieben, auch das, worauf ihr nicht stolz seid.'},
       {t:'Das Siegel ungebrochen lassen',a:'ehre',g:{gesandter:1},ende:'vertrauen',run:()=>'Ihr gebt ihm den Bericht ungeöffnet zurück. Er steckt ihn ein, ohne etwas zu sagen. Bei seinem Volk ist das ein großes Wort.'}]}],
  enden:{
   gelesen:{titel:'Was er schrieb',text:'Der Bericht ist genau, nicht freundlich. Aber am Ende steht ein Satz, den ihr nicht erwartet habt: „Mit diesen kann man reiten.“',run:(n,st)=>{if(f80Gunst('gesandter')>=2)w48ruhm(3,n);else w48xp(8,n)},andenken:null},
   vertrauen:{titel:'Ein ungebrochenes Siegel',text:'Monate später kommt ein Geschenk: ein Messer aus dem Land eurer Verbündeten. Dazu ein Zettel in schiefer Schrift, euer erstes Schimpfwort, als Gruß.',run:n=>{w48ruhm(2,n);w48item(n)},andenken:'Ein Messer mit fremdem Griff'}}},

 {id:'altknochen',titel:'Die alten Knochen',figuren:[],rueck:'die alten Knochen',
  keim:()=>S.day>=90&&S.roster.some(f93alt),hinweis:()=>'Spätes Spiel: Wer lange dient, wird irgendwann müde.',
  heldTot:{titel:'Die alten Knochen ruhen',vorab:'{held} ist im Kampf gefallen, so, wie es sich die alten Knochen immer gewünscht hatten.',text:'Die Jüngeren tragen den Leichnam selbst. Keiner will den Platz am Feuer nehmen, auf dem {held} immer saß. Er bleibt leer.',run:n=>{w48band(5,n)},andenken:'Ein leerer Platz am Feuer'},
  akte:[
   {titel:'Müde Hände',text:st=>`${f80hn(st)} sitzt abseits und reibt sich die Hände. Niemand in der Kompanie dient länger. „Die Hände wollen nicht mehr so“, sagt {held} leise, als ihr euch dazusetzt. „Noch eine Weile. Aber nicht mehr lange.“`,
    o:[{t:'Zuhören',a:'schutz',f:{zugehoert:1},run:(n,st)=>{const m=f80held(st);if(m)bioAdd(m,'Sprach am Feuer über das Altwerden im Sold.');return'Ihr redet über alte Feldzüge, über Tote und über ein Haus, das {held} nie gebaut hat.'}},
       {t:'Leichteren Dienst anbieten',a:'ehre',f:{leicht:1},run:()=>'„Leichter Dienst ist für Pferde“, knurrt {held}. Aber am nächsten Morgen steht der Packesel neben dem Platz am Feuer.'},
       {t:'Einen Witz über das Alter machen',a:'wolf',f:{spott:1},run:n=>{w48band(2,n);return'Die ganze Kompanie lacht, {held} am lautesten. Danach sitzt {held} noch lange allein.'}}]},
   {titel:'Der letzte Wunsch',text:()=>'{held} hat sich entschieden, was noch getan werden soll, bevor die Hände endgültig nicht mehr wollen. „Eins von dreien“, sagt {held}. „Ihr sucht aus.“',
    o:[{t:'Die Jungen ausbilden lassen',a:'schutz',f:{lehrer:1},run:n=>{S.roster.forEach(m=>{if(m.lvl<6)gainXp(m,25,n)});n.push('Junge Söldner: +25 Erfahrung');return'Jeden Morgen, noch vor dem Frühstück, stehen die Jungen im Hof. {held} schreit sie heiser und zeigt jeden Griff dreimal.'}},
       {t:'Einen letzten großen Kampf suchen',a:'haerte',f:{kampf:1},fN:{kampfweg:1},run:()=>({text:'Ein Raubritter mit gutem Namen und schlechtem Ruf. {held} will vorne stehen.',battle:f80kampf('Ein letzter großer Kampf',['raubritter','hauptmann','soldat','armbruster'],R(150,200))})},
       {t:'Das Heimatdorf besuchen',a:'ehre',f:{heim:1},run:()=>'Ihr macht einen Umweg von drei Tagen. Das Dorf ist kleiner, als {held} es in Erinnerung hatte, und niemand erkennt das alte Gesicht.'}]},
   {titel:'Was bleibt',text:st=>st.fl.kampfweg?'Der Raubritter ist entkommen. {held} sitzt am Feuer und schärft die Klinge, und keiner traut sich, etwas zu sagen. Dann fragt einer der Jungen, ob {held} ihm den Hieb zeigt, der beinahe gesessen hätte.':st.fl.kampf?'Der Raubritter liegt im Staub, und {held} steht noch. Mit zitternden Händen, aber stehend.':st.fl.heim?'Auf dem Rückweg aus dem Dorf redet {held} kaum. Dann, am Feuer, sagt {held}: „Mein Zuhause ist hier.“':'Die Jungen kämpfen jetzt anders, und alle wissen, von wem sie es haben.',
    o:[{t:'Ein Fest für {held} geben',a:'ehre',ende:'fest',ok:()=>S.gold>=40,run:n=>{w48gold(-40,n);w48band(4,n);return'Es gibt Braten, Bier und zu viele Reden. {held} sitzt mittendrin und tut so, als wäre das alles unangenehm.'}},
       {t:'Nichts sagen, nur nicken',a:'schutz',ende:'nicken',run:()=>'Ihr nickt euch über das Feuer hinweg zu. Mehr braucht es zwischen alten Söldnern nicht.'}]}],
  enden:{
   fest:{titel:'Die alten Knochen',text:'{held} bleibt in der Kompanie, solange die Hände wollen. Aber im Lebenslauf steht jetzt ein Abend, an dem alle wussten, wem sie etwas schulden.',run:(n,st)=>{const m=f80held(st);if(m){gainXp(m,40,n);n.push(m.name+': +40 Erfahrung');bioAdd(m,'Die Kompanie gab ein Fest zu Ehren der alten Knochen.')}},andenken:'Ein abgegriffener Schwertgriff'},
   nicken:{titel:'Ein Nicken über das Feuer',text:'Nichts ändert sich, und doch ist alles anders. {held} sitzt jetzt jeden Abend etwas näher am Feuer.',run:(n,st)=>{const m=f80held(st);if(m){gainXp(m,30,n);n.push(m.name+': +30 Erfahrung')}},andenken:'Ein abgegriffener Schwertgriff'}},
  verloren:'Der Raubritter behält das Feld. {held} sagt, man sei eben doch nicht mehr zwanzig.'},
);
/* Die alten Knochen: Held ist der Söldner mit der höchsten Stufe. */
(function(){const d=FAEDEN80.find(f=>f.id==='altknochen');if(d)d.heldOk=m=>f93alt(m)&&m.lvl>=Math.max(...S.roster.filter(f93alt).map(x=>x.lvl))})();
FAEDEN80.forEach(f=>{if(!WEG_RUECK['f80_'+f.id])WEG_RUECK['f80_'+f.id]=f.rueck});

/* ---------- Andenken Runde 5 ---------- */
Object.assign(ANDENKEN80,{
  'Glut aus der alten Esse':'Gegen Kreaturen der Asche +5 Moral für alle.',
  'Ein abgegriffener Schwertgriff':'Neue Rekruten (Stufe 1–2) lernen schneller: einmal +20 Erfahrung.',
  'Ein leerer Platz am Feuer':'Beim Rasten rücken alle ein wenig zusammen (Zusammenhalt bis 40).',
});
const startBattle__93_vor=startBattle;
function startBattle__93(){const r=startBattle__93_vor.apply(this,arguments);
  try{if(S.f80&&f80Hat('Glut aus der alten Esse')&&B&&B.units&&B.units.some(u=>u.side!=='p'&&u.foe&&FOES[u.foe]&&FOES[u.foe].ash)){B.units.filter(u=>u.side==='p').forEach(u=>u.morale=clamp((u.morale||0)+5,0,100));addLog('Die Glut aus der alten Esse wärmt: +5 Moral gegen die Asche.','sys')}}catch(e){errLog('f93',e&&e.message,'startBattle')}return r}
startBattle=startBattle__93;
const restDay__93_vor=restDay;
function restDay__93(){const r=restDay__93_vor.apply(this,arguments);try{if(S.f80&&f80Hat('Ein leerer Platz am Feuer'))f90bandBis(1,40)}catch(e){errLog('f93',e&&e.message,'restDay')}return r}
restDay=restDay__93;
/* Schwertgriff: Wer nach dem Erhalt neu zur Kompanie stößt (Stufe 1–2), bekommt einmal +20 Erfahrung.
   Beim ersten Prüfen werden alle schon vorhandenen Söldner markiert, damit nur echte Neuzugänge zählen. */
const advanceHours__93_vor=advanceHours;
function advanceHours__93(){const r=advanceHours__93_vor.apply(this,arguments);
  try{if(S.f80&&f80Hat('Ein abgegriffener Schwertgriff')){if(!S.f80.griff){S.f80.griff=S.day;S.roster.forEach(m=>m.f93griff=1)}
    else S.roster.forEach(m=>{if(!m.f93griff){m.f93griff=1;if(m.lvl<=2){gainXp(m,20,[]);bioAdd(m,'Lernte die ersten Griffe am alten Schwertgriff der Kompanie.')}}})}}catch(e){errLog('f93',e&&e.message,'advanceHours')}return r}
advanceHours=advanceHours__93;
