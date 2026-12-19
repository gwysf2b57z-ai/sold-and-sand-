'use strict';
/* Sold und Stahl – Erzählfäden Runde 2: neue Fäden und Andenken mit Wirkung (Teil 90, Reihenfolge zählt) */
/* Baut auf js/80 auf (FAEDEN80, FIG80, f80…). Drei neue Fäden, jeder geweckt von etwas anderem:
   Gleiches Blut (ein Söldner und sein Bruder, nach Siegen), Der Preis einer Kompanie (ab Ruhmesrang Fähnlein,
   js/47), Schwarzes Tuch (sobald ein Erzfeind gefallen ist, js/40). Dazu wirken einige Andenken jetzt im Spiel. */
Object.assign(FIG80,{
  jost:{name:'Jost',rolle:'Bruder eines eurer Söldner'},
  irmhild:{name:'Markgräfin Irmhild Sterz',rolle:'Will eine Kompanie besitzen'},
  witwe:{name:'Die Frau in Schwarz',rolle:'Witwe eines Erzfeindes'},
});
/** Nachname des Helden (für den Bruder). */
const f90nach=st=>{const m=f80held(st);const t=(m?m.name:st.heldName||'').split(' ');return t.length>1?t.slice(1).join(' '):''};
const f90jost=st=>('Jost '+f90nach(st)).trim();
/** Der zuletzt gefallene Erzfeind, den die Kompanie kannte. */
function f90toter(){try{const fem=typeof NEM_FEM!=='undefined'?NEM_FEM:new Set();const l=ensureNem().list.filter(n=>!n.alive&&(n.met||n.heard)&&!n.f80&&!n.beast&&n.race!=='untot'&&n.race!=='tier'&&!fem.has(String(n.name||'').split(' ')[0]));return l.sort((a,b)=>(b.died||0)-(a.died||0))[0]||null}catch(e){return null}}
const f90nn=st=>{if(!st.nn){const n=f90toter();st.nn=n?n.name:'eines Mannes, den ihr erschlagen habt';st.nt=n&&n.title?n.title:''}return st.nn};

FAEDEN80.splice(FAEDEN80.findIndex(f=>f.strang),0,
 {id:'blut',titel:'Gleiches Blut',figuren:['jost'],rueck:'den Bruder',heldOk:m=>sexOf(m)==='m',
  keim:()=>(S.wins||0)>=6&&S.roster.length>=3&&S.roster.some(m=>sexOf(m)==='m'),hinweis:()=>{const f=6-(S.wins||0);return f>0?`Noch ${f} ${f===1?'Sieg':'Siege'}. Irgendwann steht jemand Bekanntes auf der anderen Seite.`:'Mehr Leute in der Kompanie, dann beginnt er.'},
  akte:[
   {titel:'Ein bekanntes Gesicht',text:st=>`Nach einem Scharmützel an der Furt treibt ihr ein paar versprengte Söldner zusammen. Einer, kaum siebzehn, hält den Kopf gesenkt. ${f80hn(st)} bleibt vor ihm stehen und sagt einen Namen: „Jost.“ Es ist sein jüngerer Bruder, in den Farben eines fremden Haufens.`,
    o:[{t:'Den Jungen laufen lassen',a:'ehre',g:{jost:1},f:{laufen:1},run:()=>'Ihr dreht euch weg. Als ihr wieder hinseht, ist der Junge im Schilf verschwunden.'},
       {t:'Ihn mitnehmen und reden lassen',a:'list',g:{jost:0},f:{gefangen:1},run:()=>'Am Feuer redet Jost erst nicht, dann viel zu schnell: von einem Hauptmann namens Rasmus Kalk, von Schulden, die er nie gemacht hat, und von einem Vertrag mit seinem Daumenabdruck.'},
       {t:'{held} entscheiden lassen',a:'schutz',g:{jost:1},f:{held:1},run:(n,st)=>{const m=f80held(st);if(m)bioAdd(m,'Fand seinen Bruder Jost unter den Feinden wieder.');w48band(2,n);return`${f80hn(st)} sagt lange nichts. Dann nimmt er Jost am Kragen und zieht ihn zum Feuer. „Er isst mit uns. Morgen sehen wir weiter.“`}}]},
   {titel:'Rasmus Kalk',text:st=>(st.fl.laufen?`Jost hat den Weg zurück zu seinem Haufen gefunden. Ein Bauer erzählt euch, dass dessen Hauptmann, Rasmus Kalk, einen Jungen hat auspeitschen lassen, weil er bei der Furt davongelaufen sei.`
      :`Rasmus Kalk schickt einen Boten: Jost gehöre ihm, mit Vertrag und Daumenabdruck. Er will ihn zurück, oder sein Geld.`)+` ${f80hn(st)} schärft seit dem Morgen dasselbe Messer.`,
    o:[{t:'Josts Vertrag auslösen',a:'ehre',g:{jost:2},f:{frei:1},ok:()=>S.gold>=100,run:n=>{w48gold(-100,n);return'Kalk zählt das Gold, zerreißt den Vertrag und spuckt auf die Fetzen. „Zu teuer für so einen Hänfling. Euer Pech.“'}},
       {t:'Kalks Haufen überfallen',a:'haerte',g:{jost:1},f:{frei:1},fN:{weg:1},run:()=>({text:'Im Morgennebel fallt ihr über Kalks Lager her. Jost steht mitten darin, ohne Waffe.',battle:f80kampf('Kalks Haufen',['deserteur','deserteur','armbruster','hauptmann'],R(110,150))})},
       {t:'Jost seinen eigenen Weg gehen lassen',a:'wolf',g:{jost:-1},f:{weg:1},run:(n,st)=>`„Er ist alt genug“, sagt ihr. ${f80hn(st)} nickt, aber er sieht euch an diesem Abend nicht mehr an.`}]},
   {titel:'Brüder',text:st=>st.fl.frei?`Jost ist frei. Er sitzt neben ${f80hn(st)} am Feuer, die Knie bis ans Kinn gezogen, und fragt, was er jetzt tun soll.`
      :`Wochen später, auf einem anderen Feld, steht Jost wieder auf der Gegenseite. Diesmal hält er ein Schwert. Als er ${f80hn(st)} erkennt, lässt er es sinken.`,
    o:[{t:'Ihn in die Kompanie aufnehmen',a:'schutz',g:{jost:1},ende:'bruder',zeig:st=>!!st.fl.frei,run:()=>'Er bekommt einen Gambeson, der ihm zu groß ist, und einen Platz neben seinem Bruder.'},
       {t:'Ihn heimschicken',a:'ehre',g:{jost:1},ende:'heim',zeig:st=>!!st.fl.frei,run:n=>{w48gold(-20,n);return'Ihr gebt ihm Reisegeld und einen Brief für die Mutter. Er dreht sich auf dem Hügel noch dreimal um.'}},
       {t:'Ihm den Rücken freihalten',a:'schutz',g:{jost:2},ende:'schonung',zeig:st=>!st.fl.frei,run:(n,st)=>{const m=f80held(st);if(m)bioAdd(m,'Stellte sich im Gefecht schützend vor den eigenen Bruder.');return`${f80hn(st)} stellt sich vor ihn, bis das Gefecht vorbei ist. Danach geht Jost einfach weg, ohne Waffe, ohne Farben.`}},
       {t:'Ihn als Gefangenen nehmen',a:'list',g:{jost:-1},ende:'kette',zeig:st=>!st.fl.frei,run:()=>'Ihr fesselt ihn und bringt ihn zum nächsten Vogt. Kalks Haufen ist ohne ihn ein Mann weniger.'}]}],
  enden:{
   bruder:{titel:'Zwei vom selben Blut',text:'Jost lernt schnell, und er lernt von dem Richtigen. Einmal erzählt er am Feuer, wer Kalk bezahlt hat: ein Verwalter mit einem Siegel, ein Turm über drei Ähren.',spur:'Rasmus Kalk, der Josts Vertrag hielt, wurde von Gramfelds Verwalter bezahlt.',
    run:(n,st)=>{const m=w48rekrut(n,'knappe','lernbegierig');if(m){m.name=f90jost(st);n[n.length-1]=m.name+' schließt sich der Kompanie an.';bioAdd(m,'Kam als Bruder von '+(st.heldName||'einem Söldner')+' zur Kompanie.');const h=f80held(st);if(h)relSet48(h,m,40)}},andenken:null},
   heim:{titel:'Ein Brief für die Mutter',text:'Monate später kommt ein Brief zurück, in krummer Schrift. Jost pflügt wieder. Die Mutter schreibt, sie bete für die ganze Kompanie, auch für die, die sie nicht kennt.',run:n=>{w48ruhm(2,n);w48band(3,n)},andenken:'Der Brief der Mutter'},
   schonung:{titel:'Ohne Farben',text:'Jost verschwindet aus den Haufen. Manchmal hört man von einem jungen Fährmann an der Furt, der Söldnern umsonst übersetzt.',run:(n,st)=>{const m=f80held(st);if(m){gainXp(m,30,n);n.push(m.name+': +30 Erfahrung')}},andenken:null},
   kette:{titel:'Beim Vogt',text:'Der Vogt zahlt ein Kopfgeld. Was aus Jost wird, sagt er nicht. Am Feuer spricht man nicht mehr darüber, wenn {held} dabei ist.',run:n=>{w48gold(60,n)},andenken:null}},
  verloren:'Kalks Haufen hält das Feld, und Jost bleibt bei ihm. Wer weiß, wo ihr euch wiederseht.'},

 {id:'preis',titel:'Der Preis einer Kompanie',figuren:['irmhild'],rueck:'die Markgräfin',
  keim:()=>{try{return fzRang()>=2}catch(e){return(S.renown||0)>=50}},hinweis:()=>'Erst wenn euer Ruf als Fähnlein gilt, bietet jemand Geld für euch.',
  akte:[
   {titel:'Ein Angebot in Samt',text:()=>'Ein Herold in grünem Samt hält euch an. Markgräfin Irmhild Sterz lässt fragen, was eure Kompanie kostet. Nicht ein Auftrag. Die ganze Kompanie, mit Banner und Namen, für immer in ihrem Dienst.',
    o:[{t:'Höflich anhören',a:'ehre',g:{irmhild:1},f:{gehoert:1},run:()=>'Der Herold liest eine lange Liste vor: Sold, Land, ein Turm am Fluss. Am Ende fragt er, wann ihr kommt.'},
       {t:'Den Herold auslachen',a:'wolf',g:{irmhild:-1},f:{gelacht:1},run:n=>{w48band(3,n);return'„Kaufen kann man einen Gaul.“ Eure Leute lachen. Der Herold notiert sich etwas.'}},
       {t:'Den Preis in die Höhe treiben',a:'gier',g:{irmhild:0},f:{feilschen:1},run:n=>{w48gold(40,n);return'Ihr nennt eine Zahl, die den Herold blass macht. Er zahlt ein Handgeld, damit ihr wenigstens weiterredet.'}}]},
   {titel:'Die Probe',text:st=>'Die Markgräfin will sehen, wofür sie zahlen würde. Ein Dorf an ihrer Grenze verweigert den Zehnten, und ihr Vogt traut sich nicht hinein.'+(st.fl.gelacht?' Der Herold erwähnt beiläufig, dass Gelächter teurer ist als Gold.':''),
    o:[{t:'Das Dorf hart bestrafen',a:'haerte',g:{irmhild:2},f:{hart:1},run:n=>{w48gold(60,n);w48rep(-4,n);return'Ihr holt den Zehnten, und mehr. Der Vogt bedankt sich mit einem Lächeln, das ihr nicht mögt.'}},
       {t:'Mit den Dorfleuten reden',a:'list',g:{irmhild:1},f:{geredet:1},run:n=>{w48rep(3,n);return'Das Dorf zahlt nicht, weil der Vogt den Zehnten zweimal kassiert hat. Ihr bringt der Markgräfin den Vogt statt des Geldes.'}},
       {t:'Das Dorf gegen den Vogt schützen',a:'schutz',g:{irmhild:-1},f:{geschuetzt:1},run:()=>({text:'Der Vogt kommt mit Bewaffneten, um es selbst zu erledigen. Ihr steht zwischen ihm und den Hütten.',battle:f80kampf('Der Zehnte',['soldat','soldat','armbruster'],R(90,130))})}]},
   {titel:'Unter fremder Farbe',text:st=>'Markgräfin Irmhild Sterz empfängt euch selbst, eine schmale Frau mit kalten Händen. '+(st.fl.hart?'„Ihr seid, was ich brauche.“':st.fl.geschuetzt?'„Ihr habt meinen Vogt verprügelt. Mutig. Dumm, aber mutig.“':'„Ihr denkt mit. Das ist selten bei Söldnern.“')+' Dann legt sie den Vertrag auf den Tisch.',
    o:[{t:'Unterschreiben, aber nur als freies Banner',a:'ehre',g:{irmhild:2},ende:'banner',run:()=>'Ihr streicht drei Zeilen und unterschreibt den Rest. Sie lässt es zu, und das sagt mehr über sie als der Vertrag.'},
       {t:'Ablehnen und frei bleiben',a:'schutz',g:{irmhild:-1},ende:'frei',run:()=>'„Keine Kompanie gehört jemandem.“ Sie lächelt, als hätte sie genau das erwartet.'},
       {t:'Das Handgeld nehmen und verschwinden',a:'wolf',g:{irmhild:-3},ende:'betrug',run:n=>{w48gold(90,n);return'Ihr nehmt das Handgeld für den ersten Monat und seid am Morgen über die Grenze. Hinter euch läuten Glocken.'}}]}],
  enden:{
   banner:{titel:'Freies Banner der Markgräfin',text:'Ihr tragt ihre grüne Schärpe, wann ihr wollt, und legt sie ab, wann ihr wollt. In ihrem Land öffnet man euch die Tore. Einmal erzählt sie, wer ihr Nachbar ist: ein Herr, der Söldner für schmutzige Dinge bezahlt. Er heißt Gramfeld.',spur:'Markgräfin Irmhild Sterz nennt ihren Nachbarn: Velten von Gramfeld, der Söldner für schmutzige Arbeit bezahlt.',run:n=>{w48ruhm(4,n);w48rep(6,n)},andenken:'Irmhilds grüne Schärpe'},
   frei:{titel:'Niemandes Kompanie',text:'Die Geschichte macht die Runde: eine Kompanie, die eine Markgräfin ausgeschlagen hat. Neue Leute fragen am Lager, ob ihr noch Platz habt.',run:n=>{w48ruhm(5,n);w48band(4,n)},andenken:'Der unterschriebene Vertrag, ungültig'},
   betrug:{titel:'Glockengeläut',text:'In Irmhilds Land wird euer Name nicht mehr gern genannt. Das Handgeld ist schnell vertrunken.',run:n=>{w48rep(-6,n)},andenken:null}}},

 {id:'tuch',titel:'Schwarzes Tuch',figuren:['witwe'],rueck:'die Witwe',
  keim:()=>!!f90toter(),hinweis:()=>'Wer einen Erzfeind fällt, hinterlässt jemanden, der um ihn trauert.',
  akte:[
   {titel:'Die Frau in Schwarz',text:st=>`Am Wegrand wartet eine Frau in schwarzem Tuch, ein Bündel im Arm. Sie war die Frau von ${f90nn(st)}${st.nt?' '+st.nt:''}. Sie will keine Rache. Sie will wissen, wie er gestorben ist.`,
    o:[{t:'Ihr die Wahrheit sagen',a:'ehre',g:{witwe:1},f:{wahr:1},run:()=>'Ihr erzählt es so, wie es war. Sie hört zu, ohne zu weinen, und bedankt sich für jedes Wort.'},
       {t:'Ihr eine schönere Geschichte erzählen',a:'list',g:{witwe:1},f:{luege:1},run:()=>'In eurer Geschichte stirbt er schnell und tapfer. Sie glaubt euch, oder sie tut so.'},
       {t:'Sie wegschicken',a:'wolf',g:{witwe:-2},f:{weg:1},run:()=>'„Er wusste, worauf er sich einlässt.“ Sie geht, und das Bündel in ihrem Arm fängt an zu schreien.'}]},
   {titel:'Der Sohn',text:st=>`Die Witwe hat einen älteren Sohn, sechzehn Jahre alt. Er sammelt die Reste der Leute seines Vaters und hat geschworen, ${f90nn(st)} zu rächen.`+(st.fl.weg?' Seine Mutter hat ihm erzählt, wie ihr sie weggeschickt habt.':st.fl.luege?' Er hat die Wahrheit über den Tod seines Vaters von jemand anderem gehört.':''),
    o:[{t:'Den Jungen aufsuchen und reden',a:'schutz',g:{witwe:1},f:{reden:1},run:()=>'Ihr reitet allein in sein Lager. Er hält euch ein Messer an den Hals und hört trotzdem zu.'},
       {t:'Seine Leute zerschlagen, bevor sie stark werden',a:'haerte',g:{witwe:-2},f:{zerschlagen:1},fN:{kommen:1},run:()=>({text:'Ihr fallt über das Lager her, bevor die Wachen rufen können.',battle:f80kampf('Das Erbe der Klinge',['deserteur','dieb','dieb','wilderer'],R(90,130))})},
       {t:'Ihn kommen lassen',a:'wolf',f:{kommen:1},run:()=>'Ihr lasst ausrichten, wo ihr lagert. Wenn er kommen will, soll er kommen.'}]},
   {titel:'Erbe der Klinge',text:st=>st.fl.reden?`Der Sohn von ${f90nn(st)} steht vor eurem Lager, allein, das Schwert seines Vaters auf dem Rücken. Er will etwas sagen und weiß nicht was.`
      :st.fl.zerschlagen?`Der Junge ist entkommen. Er hat nichts mehr, nur das Schwert seines Vaters und euren Namen.`
      :`Der Sohn von ${f90nn(st)} kommt bei Sonnenaufgang, mit sechs Mann, und fordert ${f80hn(st)} zum Zweikampf.`,
    o:[{t:'Ihm einen Platz anbieten',a:'schutz',g:{witwe:2},ende:'frieden',zeig:st=>!!st.fl.reden,run:()=>'„Dein Vater hat für Geld gekämpft. Wir auch. Komm mit und such dir aus, für wen.“'},
       {t:'Ihm sagen, er soll heimgehen',a:'ehre',g:{witwe:1},ende:'heimweg',zeig:st=>!!st.fl.reden,run:()=>'Er sieht euch lange an. Dann bindet er das Schwert vom Rücken und legt es vor euch in den Staub.'},
       {t:'Ihn ziehen lassen',a:'wolf',g:{witwe:-1},ende:'rache',zeig:st=>!!st.fl.zerschlagen,run:()=>'Ihr seht ihm nach, bis er hinter dem Hügel verschwindet. Es wird nicht das letzte Mal sein.'},
       {t:'Ihn verschonen und den Kampf beenden',a:'ehre',g:{witwe:2},ende:'gnade',zeig:st=>!st.fl.reden&&!st.fl.zerschlagen,run:(n,st)=>`${f80hn(st)} entwaffnet ihn beim dritten Hieb und reicht ihm das Schwert mit dem Griff voran zurück.`},
       {t:'Den Zweikampf zu Ende bringen',a:'haerte',g:{witwe:-3},ende:'blutlinie',zeig:st=>!st.fl.reden&&!st.fl.zerschlagen,run:()=>({text:'Seine Leute ziehen blank, als der erste Hieb fällt.',battle:f80kampf('Der Zweikampf',['hauptmann','deserteur','deserteur'],R(100,140))})}]}],
  enden:{
   frieden:{titel:'Das Schwert des Vaters',text:'Der Junge zieht mit euch. Die Witwe schickt zum Winter ein Paket mit gestrickten Handschuhen, für jeden einen.',run:(n,st)=>{const m=w48rekrut(n,'soeldner','eisern');if(m){bioAdd(m,'Sohn von '+f90nn(st)+', den die Kompanie erschlug. Kam trotzdem.')}w48heal(10,n)},andenken:'Gestrickte Handschuhe'},
   heimweg:{titel:'Im Staub',text:'Das Schwert liegt jetzt auf eurem Wagen. Niemand trägt es, aber jeder weiß, wem es gehörte.',run:n=>{w48ruhm(3,n)},andenken:'Das Schwert eines Vaters'},
   rache:{titel:'Euren Namen im Mund',text:'Der Junge wächst. Und er vergisst nicht.',run:(n,st)=>{f80Erzfeind({name:'Der Sohn von '+f90nn(st),title:'mit dem Schwert des Vaters',foe:'deserteur',rival:st.held,story:'Sein Vater fiel gegen die Kompanie, sein Lager wurde zerschlagen, als er sechzehn war. Seitdem sammelt er Klingen, die nur einen Namen kennen: euren.'},n)},andenken:null},
   gnade:{titel:'Mit dem Griff voran',text:'Der Junge geht mit seinen sechs Mann davon. Später erzählt man sich, er habe in einer Schenke jeden verprügelt, der schlecht über eure Kompanie redete.',run:(n,st)=>{const m=f80held(st);if(m){gainXp(m,30,n);n.push(m.name+': +30 Erfahrung');bioAdd(m,'Verschonte den Sohn eines Erzfeindes im Zweikampf.')}w48ruhm(3,n)},andenken:null},
   blutlinie:{titel:'Das Ende einer Blutlinie',text:'Die Witwe begräbt ihren Sohn neben seinem Vater. Sie kommt nicht an euren Weg. Das ist schlimmer, als wenn sie es täte.',run:n=>{w48xp(10,n)},andenken:null}},
  verloren:'Der Junge behält das Feld und den Namen seines Vaters. Ihr werdet von ihm hören.'},
);
FAEDEN80.forEach(f=>{if(!WEG_RUECK['f80_'+f.id])WEG_RUECK['f80_'+f.id]=f.rueck});

/* ---------- Andenken mit Wirkung ---------- */
Object.assign(ANDENKEN80,{
  'Eine schwarze Feder':'Im Kampf +5 Moral für alle. Die Raben sehen zu.',
  'Dagnas Federbrief':'Im Kampf +5 Moral für alle. Die Raben sehen zu.',
  'Mettes Kohlebild der Kompanie':'Wer fällt, bleibt in Mettes Bildern: Die Chronik vergisst niemanden.',
  'Odos Aschenkreuz':'Nach jedem Sieg +4 Leben für alle.',
  'Odos Gebetsschnur':'Nach jedem Sieg +4 Leben für alle.',
  'Gestrickte Handschuhe':'Beim Rasten +5 Leben für alle zusätzlich.',
  'Irmhilds grüne Schärpe':'Adel bürgt für euch: Nach jedem Sieg +1 Ruf bei der nächsten Stadt.',
  'Der Brief der Mutter':'Beim Rasten rücken alle ein wenig zusammen (Zusammenhalt bis 40).',
});
const f90feder=()=>f80Hat('Eine schwarze Feder')||f80Hat('Dagnas Federbrief')||f80Hat('Eine angesengte Feder')||f80Hat('Die zweite Feder');
ANDENKEN80['Eine angesengte Feder']=ANDENKEN80['Eine schwarze Feder'];
const startBattle__90_vor=startBattle;
function startBattle__90(){const r=startBattle__90_vor.apply(this,arguments);
  try{if(S.f80&&f90feder()&&B&&B.units){B.units.filter(u=>u.side==='p').forEach(u=>u.morale=clamp((u.morale||0)+5,0,100));addLog('Die schwarze Feder am Banner: +5 Moral für alle.','sys')}}catch(e){errLog('f90',e&&e.message,'startBattle')}return r}
startBattle=startBattle__90;
const finishBattle__90_vor=finishBattle;
function finishBattle__90(outcome){const vorher=(S.roster||[]).slice();const r=finishBattle__90_vor.apply(this,arguments);
  try{if(S.f80){if(f80Hat('Mettes Kohlebild der Kompanie'))vorher.filter(m=>!S.roster.includes(m)).forEach(m=>chron(`Mette zeichnet ${m.name} ein letztes Mal, mit dem Feuer im Rücken. Das Bild hängt jetzt am Wagen.`));
    if(outcome==='win'&&(f80Hat('Odos Aschenkreuz')||f80Hat('Odos Gebetsschnur')))S.roster.forEach(m=>m.hp=Math.min(eff(m).hpMax,m.hp+4));
    if(outcome==='win'&&f80Hat('Irmhilds grüne Schärpe')){const T=w48town();if(T)changeRep(T.faction,1,[])}}}catch(e){errLog('f90',e&&e.message,'finishBattle')}return r}
finishBattle=finishBattle__90;
/** Rast-Zusammenhalt für Andenken: +v je Paar, aber nur bis zur Obergrenze cap (Dauerrasten farmt nicht bis 100). */
function f90bandBis(v,cap){const r=S.roster;for(let i=0;i<r.length;i++)for(let j=i+1;j<r.length;j++){const a=r[i],b=r[j];a.rel=a.rel||{};b.rel=b.rel||{};const alt=a.rel[b.id]||0;if(alt>=cap)continue;const nv=Math.min(cap,alt+v);a.rel[b.id]=nv;b.rel[a.id]=nv}}
const restDay__90_vor=restDay;
function restDay__90(){const r=restDay__90_vor.apply(this,arguments);
  try{if(S.f80){if(f80Hat('Gestrickte Handschuhe'))S.roster.forEach(m=>m.hp=Math.min(eff(m).hpMax,m.hp+5));if(f80Hat('Der Brief der Mutter'))f90bandBis(1,40)}}catch(e){errLog('f90',e&&e.message,'restDay')}return r}
restDay=restDay__90;
