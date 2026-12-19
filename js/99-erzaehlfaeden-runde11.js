'use strict';
/* Sold und Stahl – Erzählfäden Runde 11 (Teil 99, Reihenfolge zählt; ab Runde 12 js/200–299)
   Baut auf js/80–98 auf. Neu: Mettes Buch der Gefallenen (nur wenn Mette im Tross geblieben ist)
   und ein Söldner, der seinen Sold beim Würfeln verspielt hat. */
Object.assign(FIG80,{
  wendelin:{name:'Wendelin Graumark',rolle:'Reicher Kaufmann, dessen Kind bei euch gefallen ist'},
  wirt:{name:'Der Wirt zum Goldenen Becher',rolle:'Würfelt mit gezinkten Knochen'},
});

/** Graumarks Kind ist einer eurer eigenen Gefallenen (S.f80.toteNamen, js/80). Wird beim ersten Lesen fest gemerkt. */
const f99menschen=()=>f80Init().toteNamen.filter(x=>(x.volk||'mensch')==='mensch');
const f99kind=st=>{if(!st.kind){const t=f99menschen();const x=t[t.length-1]||{name:'ein junger Söldner',sex:'m'};st.kind={name:x.name,sex:x.sex}}const k=st.kind,w=k.sex==='f',nn=String(k.name).split(' ').slice(1).join(' ');
  return{name:k.name,w,kind:w?'Tochter':'Sohn',ihn:w?'sie':'ihn',einer:w?'eine':'einer',anders:nn&&nn!=='Graumark'?` ${w?'Sie':'Er'} hat sich bei euch einen anderen Namen gegeben. Ich weiß nicht, warum.`:''}};

FAEDEN80.splice(FAEDEN80.findIndex(f=>f.strang),0,
 {id:'mettebuch',titel:'Das Buch der Gefallenen',figuren:['mette','wendelin'],rueck:'Mettes Buch',
  keim:()=>f92spaeter('kohle',25)&&f80Ende('kohle')==='frieden'&&f80Gunst('mette')>=0&&f99menschen().length>0,hinweis:()=>'Erst wenn Mette mit der Kompanie zieht und schon jemanden aus der Kompanie gezeichnet hat, der gefallen ist.',
  akte:[
   {titel:'Ein Mann mit Siegelring',text:()=>'Ein Kaufmann in pelzbesetztem Mantel bleibt vor Mettes Wagen stehen und blättert in ihrem Buch, bevor jemand ihn daran hindern kann. Es ist das Buch, in das Mette jeden zeichnet, der in der Kompanie gefallen ist. „Achtzig Gold“, sagt er. Er heißt Wendelin Graumark, und seine Hände zittern.',
    o:[{t:'Mette entscheiden lassen',a:'ehre',g:{mette:2},f:{mette:1},run:()=>'Mette nimmt ihm das Buch aus der Hand, sehr ruhig. „Das sind keine Bilder zum Verkaufen.“ Der Kaufmann nickt, als hätte er genau das erwartet, und geht trotzdem nicht.'},
       {t:'Fragen, warum er es will',a:'list',g:{wendelin:1},f:{gefragt:1},run:(n,st)=>{const k=f99kind(st);return`„Mein ${k.kind} hat bei euch gedient“, sagt Graumark. „${k.name}.${k.anders} Ich habe kein Bild von ${k.w?'ihr':'ihm'}. Ich dachte, vielleicht …“ Er spricht den Satz nicht zu Ende.`}},
       {t:'Das Buch verkaufen',a:'gier',g:{mette:-3,wendelin:1},ende:'verkauft',run:n=>{w48gold(80,n);return'Ihr nehmt die achtzig, bevor er es sich anders überlegt. Mette sieht zu und sagt kein Wort. Am Abend fängt sie ein neues Buch an.'}}]},
   {titel:'Ein Gesicht auf Seite neun',text:st=>{const k=f99kind(st);return(st.fl.gefragt?'':`Graumark kommt am nächsten Tag wieder. ${k.w?'Seine Tochter':'Sein Sohn'} hat bei euch gedient, sagt er: ${k.name}.${k.anders?' Unter einem anderen Namen, als Graumark selbst trägt.':''} `)+`Mette blättert lange. Auf Seite neun findet sie ${k.name}, so wie sie ${k.ihn} in der Nacht nach dem Kampf gezeichnet hat. Dieselbe Nase wie Graumark.`},
    o:[{t:'Ihm das Bild zeigen',a:'ehre',g:{wendelin:2},f:{gezeigt:1},run:()=>'Graumark setzt sich auf die Deichsel und sieht das Bild an, sehr lange. Dann bedankt er sich bei Mette, nicht bei euch.'},
       {t:'Mette eine Abschrift zeichnen lassen',a:'schutz',g:{mette:1,wendelin:2},f:{abschrift:1},run:()=>'Mette zeichnet die ganze Nacht beim Licht der Laterne. Am Morgen liegt eine zweite Zeichnung neben der ersten, kaum zu unterscheiden.'},
       {t:'Das Bild nicht zeigen',a:'wolf',g:{wendelin:-1},f:{verschwiegen:1},run:()=>'Mette klappt das Buch zu. „Ich kenne ihn nicht“, sagt sie. Später fragt sie euch, ob das richtig war. Ihr wisst es nicht.'}]},
   {titel:'Was ein Bild wert ist',text:st=>st.fl.verschwiegen?'Graumark reist ab, ohne Bild. Mette sieht ihm lange nach.'
      :st.fl.abschrift?'Graumark hält die Abschrift in beiden Händen, als könnte sie zerbrechen. „Was schulde ich euch?“':'Graumark steht noch einmal vor dem Wagen. „Ich habe ihn gesehen“, sagt er. „Das ist mehr, als ich hatte.“',
    o:[{t:'Nichts annehmen',a:'ehre',g:{mette:1},ende:'geschenk',zeig:st=>!st.fl.verschwiegen,run:(n,st)=>{const k=f99kind(st);return`„${k.w?'Sie':'Er'} war ${k.einer} von uns“, sagt Mette. „Söldner verkaufen sich. Ihre Gesichter nicht.“`}},
       {t:'Eine Spende für die Gräber annehmen',a:'schutz',ende:'spende',zeig:st=>!st.fl.verschwiegen,run:n=>{w48gold(40,n);return'Graumark legt einen Beutel hin. „Für Steine auf den Gräbern“, sagt er. Mette nickt, und das Geld bleibt in einer eigenen Kiste.'}},
       {t:'Weiterziehen',a:'wolf',ende:'still',run:()=>'Das Buch liegt wieder auf Mettes Knien, als ihr losfahrt.'}]}],
  enden:{
   verkauft:{titel:'Ein neues Buch',text:'Mette zeichnet weiter, aber sie zeigt euch das neue Buch nicht mehr.',run:n=>{w48band(-2,n)},andenken:null},
   geschenk:{titel:'Ein Gesicht für einen Vater',text:'Monate später erzählt euch ein Händler von einem Kaufmann, der in seiner Stube ein Kohlebild aufgehängt hat, über dem Kamin, wo andere ihr Wappen haben.',run:n=>{w48ruhm(2,n);w48band(2,n)},andenken:'Eine leere Seite aus Mettes Buch'},
   spende:{titel:'Steine für die Gräber',text:'Von Graumarks Geld bekommen eure Toten Steine mit ihren Namen. Mette zeichnet jeden davon ab.',run:n=>{w48band(3,n)},andenken:'Eine leere Seite aus Mettes Buch'},
   still:{titel:'Seite neun',text:'Mette blättert manchmal nachts zu Seite neun. Dann schläft sie schlecht.',run:n=>{w48xp(4,n)},andenken:null}},
  verloren:'Das Buch bleibt bei Mette.'},

 {id:'wuerfel',titel:'Gezinkte Knochen',figuren:['wirt'],rueck:'die gezinkten Knochen',
  keim:()=>S.day>=15&&S.roster.length>=3,hinweis:()=>'Wer Sold in der Tasche hat, findet auch jemanden, der damit würfeln will.',
  heldOk:m=>(m.traits||[]).some(t=>t==='gierig'||t==='trinker')||m.lvl<=4,
  heldTot:{titel:'Eine Schuld, die keiner eintreibt',vorab:'{held} ist gefallen, bevor die Sache mit dem Würfeln geklärt war.',text:'Der Wirt schickt keinen Boten mehr. Die Kompanie trinkt an diesem Abend nicht im Goldenen Becher.',run:n=>{w48band(2,n)},andenken:null},
  akte:[
   {titel:'Ein leerer Beutel',text:()=>'{held} sitzt am Morgen mit grauem Gesicht am Feuer, der Beutel leer. Vierzig Gold, der ganze Sold eines Monats, sind weg: eine lange Nacht im Goldenen Becher, Würfel mit dem Wirt, erst Glück, dann keines mehr. Aus der Kriegskasse fehlt nichts, aber {held} schämt sich, als wäre es die Kriegskasse gewesen.',
    o:[{t:'{held} vor allen bestrafen',a:'haerte',f:{strafe:1},run:(n,st)=>{const m=f80held(st);if(m)bioAdd(m,'Wurde vor der Kompanie für verspielten Sold bestraft.');return'{held} schleppt eine Woche lang das Wasser für alle. Niemand lacht, aber alle sehen zu.'}},
       {t:'Die Würfel des Wirts sehen wollen',a:'list',f:{wuerfel:1},run:()=>'{held} hat einen der Würfel mitgehen lassen, aus Trotz. Ihr wiegt ihn in der Hand. Er ist schwerer auf einer Seite.'},
       {t:'Es dabei bewenden lassen',a:'schutz',f:{verziehen:1},run:n=>{w48band(1,n);return'„Jeder verliert mal.“ {held} sieht euch an, als hätte man mit einer Strafe besser leben können.'}}]},
   {titel:'Im Goldenen Becher',text:st=>(st.fl.wuerfel?'Mit dem gezinkten Würfel in der Tasche ':'Am Abend ')+'geht ihr zum Goldenen Becher. Der Wirt ist ein breiter Mann mit kleinen Augen und großen Freunden. Er lächelt, als er {held} sieht. „Noch eine Runde?“',
    o:[{t:'Den Würfel auf den Tisch legen',a:'ehre',f:{entlarvt:1},zeig:st=>!!st.fl.wuerfel,run:()=>'Ihr legt den Würfel vor allen Gästen auf den Tresen und lasst ihn rollen. Sechs. Und noch einmal sechs. Es wird sehr still in der Schänke.'},
       {t:'Den Wirt mit seinen eigenen Mitteln schlagen',a:'list',f:{geschlagen:1},run:(n,st)=>{st.fl.glueck=Math.random()<.6;if(st.fl.glueck)w48gold(40,n);return st.fl.glueck?'Ihr bringt einen eigenen gezinkten Würfel mit und tauscht ihn unter dem Becher aus. Der Wirt verliert vierzig Gold, genau so viel, wie {held} verloren hat, und weiß genau, warum. {held} gibt das Gold in die Kasse.':'Der Wirt sieht den Tausch kommen. Er grinst, schiebt euch euren Würfel zurück und spielt nicht mehr.'}},
       {t:'Die Schulden mit der Faust eintreiben',a:'haerte',f:{faust:1},fN:{faustweg:1},run:()=>({text:'Ihr packt den Wirt am Kragen. Seine großen Freunde stehen auf.',battle:f80kampf('Die Freunde des Wirts',['dieb','dieb','deserteur','deserteur'],R(60,90))})}]},
   {titel:'Was daraus wird',text:st=>st.fl.entlarvt?'Die Gäste fordern ihr Geld vom Wirt zurück, und er zahlt, mit zitternden Händen. Auch die vierzig Gold von {held} kommen zurück, und {held} legt sie in die Kriegskasse, als Buße.'
      :st.fl.faustweg?'Die Freunde des Wirts haben euch auf die Straße geworfen. {held} hat eine blutige Nase und schweigt den ganzen Weg zurück.'
      :'Die Sache ist erledigt, so oder so. {held} sitzt am Feuer und dreht den Becher in der Hand.',
    o:[{t:'{held} schwören lassen, nie wieder zu würfeln',a:'ehre',ende:'schwur',run:()=>'{held} schwört auf das Banner. Am nächsten Abend würfelt die halbe Kompanie, und {held} sitzt daneben und spielt nicht mit.'},
       {t:'Es mit einem Lachen beenden',a:'schutz',ende:'lachen',run:()=>'Ihr lacht, dann lacht {held}, dann die ganze Kompanie. Der gezinkte Würfel bekommt einen Ehrenplatz am Wagen.'}]}],
  enden:{
   schwur:{titel:'Ein Schwur auf das Banner',text:'{held} hat seitdem keinen Würfel mehr angefasst. Die Kompanie hat aufgehört zu fragen.',run:(n,st)=>{const m=f80held(st);if(m){gainXp(m,15,n);n.push(m.name+': +15 Erfahrung');bioAdd(m,'Schwor auf das Banner, nie wieder zu würfeln.')}if(st.fl.entlarvt)w48gold(40,n)},andenken:null},
   lachen:{titel:'Der gezinkte Würfel',text:'Am Wagen hängt ein schwerer Würfel an einer Schnur. Wer neu ist, bekommt die Geschichte am ersten Abend erzählt.',run:(n,st)=>{w48band(2,n);if(st.fl.entlarvt)w48gold(40,n)},andenken:'Ein gezinkter Würfel'}},
  verloren:'Der Wirt behält den verspielten Sold und seine Freunde.'},
);
FAEDEN80.forEach(f=>{if(!WEG_RUECK['f80_'+f.id])WEG_RUECK['f80_'+f.id]=f.rueck});
