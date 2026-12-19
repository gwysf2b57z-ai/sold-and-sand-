'use strict';
/* Sold und Stahl – Erzählfäden Runde 12 (Teil 200, eigener Block 200–299, eine Datei je Runde)
   Baut auf js/80–99 auf. Neu: Eine Liebschaft an der Mühle des eigenen Lehens (js/57) und Kunz
   Krummfingers davongelaufener Lehrjunge (Rückkehr aus „Das Pfand“, js/80). */
Object.assign(FIG80,{
  kolb:{name:'Oswin Kolb',rolle:'Müller im Lehen der Kompanie'},
  rupp:{name:'Rupp',rolle:'Kunz’ davongelaufener Lehrjunge'},
});
try{FEM.add('Griet')}catch(e){}

/* ---------- Hilfen ---------- */
/** Wen {held} an der Mühle liebt: zu einem Söldner passt Griet, die Müllerstochter, zu einer Söldnerin Jorin, der Müllerssohn.
    Wird beim ersten Lesen fest gemerkt, damit der Name nicht wechselt. */
const f200lp=st=>{if(!st.lp){const m=f80held(st);st.lp=m&&sexOf(m)==='f'?'m':'f'}const w=st.lp==='f';
  const hw=st.lp==='m';return{name:w?'Griet':'Jorin',w,hs:hw?'Eine Söldnerin':'Ein Söldner',hk:hw?'keiner, die':'keinem, der',kind:w?'Tochter':'Sohn',er:w?'sie':'er',Er:w?'Sie':'Er',ihn:w?'sie':'ihn',ihm:w?'ihr':'ihm'}};
const f200heldOk=m=>m.lvl>=2&&raceOfBg(m.bg)==='mensch';

FAEDEN80.splice(FAEDEN80.findIndex(f=>f.strang),0,
 {id:'kranz',titel:'Ein Kranz aus Stroh',figuren:['kolb'],rueck:'die Mühle im Lehen',
  keim:()=>f92lehen()&&S.day>=25&&S.roster.some(f200heldOk),hinweis:()=>'Erst wenn die Kompanie ein eigenes Lehen hat, in dem jemand bleiben möchte.',
  heldOk:f200heldOk,
  heldTot:{titel:'Ein schwarzes Band am Mühlrad',vorab:'{held} ist gefallen, bevor aus der Sache an der Mühle etwas werden konnte.',text:'An der Mühle im Lehen hängt seitdem ein schwarzes Band am Rad. Wenn die Kompanie vorbeizieht, steht jemand in der Tür und sieht ihr nach.',run:n=>{w48band(2,n)},andenken:null},
  akte:[
   {titel:'Mehl an den Stiefeln',text:st=>{const p=f200lp(st);return`Zum dritten Mal in dieser Woche kommt {held} spät aus dem Lehen zurück, mit Mehl an den Stiefeln und einem Lächeln, das nicht weggeht. Die halbe Kompanie weiß längst Bescheid: ${p.name}, ${p.w?'die Tochter':'der Sohn'} des Müllers Oswin Kolb.`},
    o:[{t:'Die Kompanie spotten lassen',a:'schutz',f:{spott:1},run:n=>{w48band(1,n);return'Am Feuer wird gepfiffen und gesungen. {held} wird rot und lacht am Ende mit.'}},
       {t:'{held} fragen, wie ernst es ist',a:'ehre',f:{ernst:1},run:(n,st)=>{const p=f200lp(st);return`„Ernst“, sagt {held} nur. Dann, nach einer Weile: „${p.Er} lacht über meine Narben. Nicht so, wie andere lachen.“`}},
       {t:'Es im Dienst verbieten',a:'haerte',f:{verbot:1},run:()=>'„Ihr seid Söldner, kein Brautwerber.“ {held} nickt. In der Nacht ist der Schlafplatz trotzdem leer.'}]},
   {titel:'Der Müller sagt nein',text:st=>{const p=f200lp(st);return(st.fl.verbot?'Ihr reitet selbst zur Mühle, um {held} zurückzuholen, und findet den Müller vor der Tür. ':'Oswin Kolb kommt ins Lager, die Mütze in der Hand. ')+`„${p.hs}“, sagt er. „Die sterben im Frühjahr. Ich gebe mein${p.w?'e Tochter':'en Sohn'} ${p.hk} im Frühjahr stirbt.“ Hinter ihm in der Tür steht ${p.name} und sagt nichts.`},
    o:[{t:'Die Mühle vor Räubern schützen',a:'ehre',f:{bewiesen:1},fN:{bewiesenweg:1},run:()=>({text:'Kolb erwähnt, dass Räuber nachts um die Mühle schleichen. {held} hört genau zu. In der nächsten Nacht liegt ihr am Mühlbach auf der Lauer.',battle:f80kampf('Räuber an der Mühle',['dieb','dieb','deserteur','wilderer'],R(40,70))})},
       {t:'Eine Brautgabe anbieten',a:'gier',f:{gabe:1},ok:()=>S.gold>=40,run:n=>{w48gold(-40,n);return'Ihr legt vierzig Gold auf den Mehlsack. Kolb zählt nicht nach. „Gold stirbt nicht im Frühjahr“, brummt er. Es klingt fast freundlich.'}},
       {t:'Es die beiden selbst entscheiden lassen',a:'schutz',f:{selbst:1},run:(n,st)=>{const p=f200lp(st);return`Am nächsten Morgen steht ${p.name} am Lagertor, ein Bündel unter dem Arm. „Mein Vater entscheidet viel“, sagt ${p.er}. „Das nicht.“`}}]},
   {titel:'Unter dem Mühlrad',text:st=>{const p=f200lp(st);
      if(st.fl.bewiesenweg)return`Die Räuber sind entkommen, aber {held} hat sich vor die Mühle gestellt und ist nicht zurückgewichen. Kolb hat es gesehen. Am Morgen bringt ${p.name} einen Krug Bier ins Lager, und der Müller schickt keinen Boten hinterher.`;
      if(st.fl.bewiesen)return`Am Morgen liegen drei Räuber gefesselt vor der Mühle. Kolb sieht lange auf {held}, dann auf ${p.name}. „Im Frühjahr“, sagt er, „will ich euch hier sehen. Beide.“`;
      if(st.fl.gabe)return`Kolb hat das Gold genommen und die Tür nicht zugeschlagen. ${p.name} wartet auf eine Antwort, und {held} sieht euch an.`;
      return`${p.name} sitzt mit am Feuer, als hätte ${p.er} immer dazugehört. Kolb ist nicht gekommen. Er hat nur einen Sack Mehl vor das Lagertor gestellt.`},
    o:[{t:'Hochzeit an der Mühle',a:'schutz',ende:'hochzeit',run:(n,st)=>{const p=f200lp(st);return`Der Kranz ist aus Stroh, weil im Lehen keine Blumen blühen. Die Kompanie trinkt Kolbs Bier, und ${p.name} tanzt mit jedem, der sich traut.`}},
       {t:'Ein Versprechen für nach dem Feldzug',a:'ehre',ende:'warten',run:(n,st)=>{const p=f200lp(st);return`{held} und ${p.name} tauschen etwas aus, das niemand sehen darf. „Wenn das hier vorbei ist“, sagt {held}. ${p.Er} nickt.`}},
       {t:'Es enden lassen, bevor jemand weint',a:'haerte',ende:'abschied',run:()=>'„Kolb hat recht“, sagt {held} leise. „Im Frühjahr.“ Mehr wird darüber nicht geredet.'}]}],
  enden:{
   hochzeit:{titel:'Ein Kranz aus Stroh',text:'Im Lehen wartet jetzt jemand auf {held}. Wenn die Kompanie dort rastet, gibt es frisches Brot, und keiner fragt, warum.',run:(n,st)=>{const m=f80held(st),p=f200lp(st);if(m){gainXp(m,20,n);n.push(m.name+': +20 Erfahrung');bioAdd(m,`Heiratete ${p.name} an der Mühle im Lehen der Kompanie.`)}w48band(3,n)},andenken:'Ein Kranz aus Stroh'},
   warten:{titel:'Nach dem Feldzug',text:'{held} trägt seitdem etwas um den Hals, das klappert, wenn es dunkel wird und still im Lager.',run:(n,st)=>{const m=f80held(st),p=f200lp(st);if(m){gainXp(m,15,n);n.push(m.name+': +15 Erfahrung');bioAdd(m,`Gab ${p.name} an der Mühle im Lehen ein Versprechen für die Zeit nach dem Feldzug.`)}w48band(2,n)},andenken:null},
   abschied:{titel:'Im Frühjahr',text:'Die Mühle im Lehen dreht sich weiter. {held} reitet auf dem Weg daran vorbei und sieht nicht hin.',run:(n,st)=>{const m=f80held(st);if(m){gainXp(m,10,n);n.push(m.name+': +10 Erfahrung');bioAdd(m,'Ließ eine Liebe an der Mühle im Lehen zurück, damit niemand im Frühjahr weinen muss.')}},andenken:null}},
  verloren:'Die Mühle dreht sich, und niemand fragt mehr nach.'},

 {id:'lehrjunge',titel:'Kunz’ Lehrjunge',figuren:['kunz','rupp'],rueck:'Rupp',
  keim:()=>S.day>=30&&f80Init().met.includes('kunz'),hinweis:()=>'Wer mit Kunz Krummfinger zu tun hatte, trifft irgendwann jemanden, der vor ihm davonläuft.',
  akte:[
   {titel:'Ein Junge unter dem Wagen',text:()=>'Beim Beladen zieht ihr einen Jungen unter dem Vorratswagen hervor, vielleicht zwölf, mit blauem Auge und Kreide an den Fingern. Er heißt Rupp und war Laufbursche bei Kunz Krummfinger. „Er schlägt, wenn die Zahlen nicht stimmen“, sagt er. „Und sie stimmen nie.“',
    o:[{t:'Ihn zu Kunz zurückbringen',a:'gier',g:{kunz:1,rupp:-2},ende:'zurueck',run:n=>{w48gold(30,n);return'Kunz zahlt dreißig Gold für seinen Laufburschen und lächelt dabei. Rupp sieht sich nicht nach euch um.'}},
       {t:'Ihn erst einmal behalten',a:'schutz',g:{rupp:2},f:{behalten:1},run:()=>'Rupp bekommt eine Decke und eine Schüssel. Er isst so schnell, dass ihm schlecht wird, und dann noch einmal.'},
       {t:'Ihn ausfragen',a:'list',g:{rupp:1},f:{gefragt:1},run:()=>'Rupp rechnet euch an den Fingern vor, wem Kunz was schuldet und wer Kunz. Am Ende sagt er: „Er wird mich suchen. Ich kenne zu viele Zahlen.“'}]},
   {titel:'Kunz schickt jemanden',text:st=>(st.fl.gefragt?'Rupp hatte recht. ':'')+'Zwei Tage später stehen drei Männer mit krummen Messern am Lagerrand. „Kunz will seinen Jungen“, sagt der Größte. „Und das, was der Junge im Kopf hat.“',
    o:[{t:'Mit Kunz verhandeln',a:'list',g:{kunz:1},f:{abgeloest:1},ok:()=>S.gold>=30,zeig:()=>f80Gunst('kunz')>=0,run:n=>{w48gold(-30,n);return'Ihr schickt dreißig Gold und eine Nachricht: Der Junge vergisst die Zahlen, und Kunz vergisst den Jungen. Die Antwort kommt am Abend. Ein einziges Wort: „Abgemacht.“'}},
       {t:'Die Männer verjagen',a:'haerte',g:{kunz:-2},f:{verjagt:1},fN:{verjagtweg:1},run:()=>({text:'Ihr tretet vor den Wagen, hinter dem Rupp sitzt. Die Männer ziehen die Messer.',battle:f80kampf('Kunz’ Messerleute',['dieb','dieb','dieb'],R(40,60))})},
       {t:'Rupp verstecken',a:'list',g:{rupp:1},f:{versteckt:1},run:()=>'Rupp verschwindet in einem leeren Fass. Die Männer durchsuchen das Lager und gehen mit leeren Händen. Einer zählt laut die Wagen, damit ihr wisst, dass er wiederkommt.'}]},
   {titel:'Was aus Rupp wird',text:st=>st.fl.verjagtweg?'Die Messerleute haben Rupp mitgenommen. Zwei Nächte später kratzt es an eurem Wagen: Er ist wieder da, barfuß und grinsend. „Ich kenne jetzt den Weg.“'
      :st.fl.abgeloest?'Kunz hält sich an Abmachungen, das muss man ihm lassen. Rupp ist frei und weiß nicht, was er mit sich anfangen soll.'
      :'Für den Moment ist Rupp sicher. Er sitzt am Feuer und schreibt mit Kreide Zahlen auf einen Stein.',
    o:[{t:'Er bleibt als Laufbursche im Tross',a:'schutz',g:{rupp:1},ende:'tross',run:()=>'Rupp zählt ab jetzt die Vorräte. Zum ersten Mal stimmen die Zahlen, und niemand schlägt.'},
       {t:'Ihn zu Bruder Odo bringen',a:'ehre',g:{rupp:1,odo:1},ende:'odo',zeig:()=>f80Init().met.includes('odo')&&f80Gunst('odo')>=0,run:()=>'Bruder Odo legt Rupp die Hand auf den Kopf und sagt, ein Junge mit so vielen Zahlen im Kopf solle auch Buchstaben lernen.'},
       {t:'Ihm eine Lehre bei einem ehrlichen Händler suchen',a:'ehre',ende:'stadt',run:n=>{w48rep(1,n);return'In der nächsten Stadt nimmt ihn ein Tuchhändler, der Kunz nicht leiden kann. Rupp verbeugt sich zum Abschied, viel zu tief.'}}]}],
  enden:{
   zurueck:{titel:'Dreißig Gold',text:'Manchmal sieht man Rupp in der Stadt, wenn ihr bei Kunz vorbeikommt. Er grüßt nicht.',run:()=>{},andenken:null},
   tross:{titel:'Die Zahlen stimmen',text:'Rupp führt eine Liste über alles, was die Kompanie hat, und eine zweite über alles, was sie schuldet. Die zweite ist kurz.',run:n=>{w48band(2,n)},andenken:'Rupps Kreidestück'},
   odo:{titel:'Buchstaben',text:'Monate später kommt ein Brief, in sauberer Schrift, von Rupp. Er kann jetzt lesen, und er will wissen, ob die Zahlen noch stimmen.',run:n=>{w48xp(5,n);w48band(1,n)},andenken:null},
   stadt:{titel:'Beim Tuchhändler',text:'Der Tuchhändler schreibt, Rupp rechne schneller als er selbst. Kunz soll vor Wut einen Becher zerbrochen haben.',run:n=>{w48ruhm(1,n)},andenken:null}},
  verloren:'Rupp läuft weiter, die Straße hinunter.'},
);
FAEDEN80.forEach(f=>{if(!WEG_RUECK['f80_'+f.id])WEG_RUECK['f80_'+f.id]=f.rueck});
