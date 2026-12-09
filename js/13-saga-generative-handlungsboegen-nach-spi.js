'use strict';
/* Sold und Stahl – Saga: generative Handlungsbögen nach Spielstil (Teil 13, Reihenfolge zählt) */
/* ================= Saga: generative Handlungsbögen nach Spielstil ================= */
const C=(t,a,s,S,f,F,k,x)=>Object.assign({t,a,s,S:S||{},f:f||'',F:F||{},k:k||0},x||{});
const SAGA=[
 {id:'wald',hab:['forest'],title:'Der grüne Pfad',ch:[
  {t:'Zwischen den Stämmen findet {held} frische Schlingen und eine Spur aus abgeknickten Zweigen. Jemand jagt hier, wo nur der Graf jagen darf.',o:[
   C('Den Wilddieben auflauern','gewalt','{held} wartet regungslos im Unterholz. Als die Männer kommen, liegen zwei im Moos, bevor sie die Bögen heben.',{gold:40,xp:25},'Ein Ast knackt unter {held}. Ein Pfeil streift die Schulter, die Wilddiebe verschwinden zwischen den Bäumen.',{inj:1}),
   C('Der Spur heimlich bis zum Lager folgen','list','Die Spur endet an einer verborgenen Lichtung: Felle, Fleisch und ein Versteck voller Münzen.',{gold:70},'Die Spur führt im Kreis. Als {held} es merkt, ist der halbe Tag vorbei.',{}),
   C('Die Schlingen liegen lassen und eine Nachricht hinterlassen','rede','Am Morgen liegen ein Hasenbraten vor dem Lager und ein geschnitzter Pfeil: ein Zeichen des Friedens.',{heal:8},'Die Nachricht liegt zerschnitten am Weg, daneben ein toter Fuchs.',{},1)]},
  {t:'Die Wilddiebe haben einen Namen: die Grüne Rotte. Ein Förster des Grafen bittet {held} um Hilfe, sie aufzuspüren. Er zahlt gut, aber seine Augen sind kalt.',o:[
   C('Erst hören, was die Rotte zu sagen hat','rede','Die Rotte sind Bauern, deren Felder der Graf verbrannt hat. Sie jagen, um nicht zu verhungern. {held} schweigt lange.',{},'Die Rotte hält {held} für einen Spitzel. Steine fliegen, ehe ein Wort fällt.',{inj:1},1),
   C('Mit dem Förster gegen die Rotte ziehen','gewalt','Der Förster zahlt im Voraus. Die Kompanie kennt nun das Versteck der Rotte.',{gold:80,rep:5},'Der Förster zahlt nur die Hälfte und verschwindet im Nebel.',{gold:30},-1),
   C('Der Rotte Vorräte schenken','gold','Brot und Salz wechseln den Besitzer. Die Rotte nennt {held} von nun an Freund.',{rep:-3},'',{},2,{cost:40})]},
  {t:'Im Morgengrauen steht der Wald in Flammen. Der Förster hat Feuer legen lassen, um die Rotte herauszutreiben, und die Kompanie steht mitten darin.',o:[
   C('Sich durch die Häscher des Försters schlagen','gewalt','Durch den Rauch stürmen die Häscher heran.',{},'',{},1,{battle:['deserteur','deserteur','dieb']}),
   C('Durch den Rauch einen Weg nach draußen finden','list','{held} führt alle durch eine Bachrinne aus dem Feuer. Nur Ruß und Husten bleiben.',{xpAll:20},'Der Rauch ist zu dicht. Alle kommen heraus, aber nicht unverbrannt.',{hurtAll:10}),
   C('Den Förster vor seinen eigenen Leuten bloßstellen','rede','Vor seinen Männern verliert der Förster Gesicht und Befehl. Das Feuer wird gelöscht.',{rep:8},'Niemand hört zu. Der Förster lacht nur.',{rep:-5},1)]}],
  end:[{t:'Die Kompanie hat Geld verdient und einen Wald brennen sehen. {held} spricht nicht gern darüber.',fx:{gold:60}},{t:'Der Wald ist still. Was aus der Rotte wurde, weiß niemand so genau.',fx:{xp:30}},{t:'Die Rotte vergisst nicht. Fortan findet die Kompanie im Wald sichere Pfade, und {held} wird dort ein Name, den man flüstert.',fx:{xp:60,item:1}}]},
 {id:'bestie',hab:['beast'],title:'Das Heulen',ch:[
  {t:'Nachts heult es rund ums Lager, näher als je zuvor. Am Morgen findet {held} Spuren, groß wie Teller, und ein gerissenes Pferd.',o:[
   C('Dem Rudel nachsetzen','gewalt','{held} stellt ein einzelnes Tier am Bach und erlegt es. Der Pelz ist dick wie ein Mantel.',{xp:30,gold:30},'Das Rudel lässt {held} kommen und schlägt von der Seite zu.',{inj:1}),
   C('Köder auslegen und Fallen stellen','list','Zwei Tiere gehen in die Fallen. Die anderen meiden das Lager fortan.',{gold:40},'Am Morgen sind die Köder weg und die Fallen leer. Das Rudel lernt schnell.',{}),
   C('Die Bauern im Umland befragen','rede','Eine alte Hirtin erzählt von einer Wölfin mit weißem Ohr, die das Rudel führt, und von einer Höhle am Kamm.',{},'Die Bauern verriegeln die Türen vor Söldnern.',{rep:-3},1)]},
  {t:'Die Dörfer legen zusammen: Wer das Rudel vertreibt, bekommt ihr Wintersilber. Doch {freund} meint, die Tiere seien nur so dreist, weil jemand ihr Wild gewildert hat.',o:[
   C('Den Auftrag annehmen und die Höhle ausräuchern','gewalt','Rauch quillt aus dem Fels. Was herauskommt, ist verwirrt und leicht zu treffen.',{gold:60,xp:20},'Der Rauch zieht in die falsche Richtung. Das Rudel bricht an anderer Stelle hervor.',{hurtAll:8},-1),
   C('Dem Rudel Wild zutreiben, damit es weiterzieht','list','Drei Tage lang treibt die Kompanie Rehe nach Norden. Das Heulen folgt und wird leiser.',{xpAll:15},'Das Wild flieht in alle Richtungen, nur nicht nach Norden.',{},1),
   C('Den Wilderer ausfindig machen und auszahlen','gold','Der Wilderer nimmt das Geld und verschwindet. Der Wald bekommt seine Ruhe zurück.',{rep:5},'',{},1,{cost:50})]},
  {t:'In einer Nebelnacht steht die Wölfin mit dem weißen Ohr allein am Rand des Lagers und sieht {held} an. Hinter ihr, zwischen den Bäumen, glühen Augen.',o:[
   C('Angreifen, solange sie allein ist','gewalt','Das Rudel bricht aus dem Nebel.',{},'',{},0,{battle:['wolf','wolf','wolf']}),
   C('Ein Feuer entfachen und das Lager mit Fackeln schützen','list','Die Flammen halten das Rudel auf Abstand bis zum Morgen. Dann ist es fort.',{},'Ein Funke springt auf die Zelte. Das Rudel ist fort, das halbe Lager auch.',{gold:-40},1),
   C('Ruhig stehen bleiben und den Blick erwidern','rede','Lange stehen sie so. Dann wendet sich die Wölfin ab, und das Rudel folgt in den Nebel. {held} spricht danach eine Stunde lang kein Wort.',{xp:50},'Die Wölfin springt. {held} reißt den Arm hoch, gerade noch rechtzeitig.',{inj:1},2)]}],
  end:[{t:'Das Rudel ist zerschlagen, die Dörfer zahlen. Aber in mancher Nacht glaubt {held}, ein Heulen zu hören, das nicht da ist.',fx:{gold:80}},{t:'Das Heulen ist leiser geworden. Ob es zurückkommt, wird der Winter zeigen.',fx:{xp:30}},{t:'Seit jener Nacht meiden Wölfe die Kompanie, und die Dörfer erzählen von {held}, mit dem die Wölfin gesprochen hat.',fx:{xp:60,item:1,rep:5}}]},
 {id:'blutgeld',hab:['human'],title:'Blutgeld',ch:[
  {t:'In der Schenke legt ein Fremder einen schweren Beutel auf den Tisch. Er will einen Namen tot sehen: einen Steuereintreiber auf der Straße nach {ort}.',o:[
   C('Den Auftrag annehmen','gewalt','{held} wartet an der Straße. Es geht schnell und still. Der Beutel ist schwer.',{gold:120},'Der Steuereintreiber hat Wachen dabei. {held} kommt mit einer Wunde und ohne Geld zurück.',{inj:1},-2),
   C('Zum Schein zusagen und dem Fremden folgen','list','Der Fremde trifft sich mit Männern, die schwarze Kragen tragen. {held} merkt sich jedes Gesicht.',{xp:25},'Der Fremde bemerkt den Schatten und verschwindet in einer Gasse.',{},1),
   C('Ablehnen und den Steuereintreiber warnen','rede','Der Steuereintreiber dankt mit zitternden Händen und einem Siegelbrief.',{rep:8},'Der Steuereintreiber glaubt kein Wort und lässt die Kompanie aus der Stadt weisen.',{rep:-5},1)]},
  {t:'Die Schwarzen Kragen sind eine Bande, die für reiche Herren die schmutzige Arbeit macht. Jetzt wissen sie, dass die Kompanie von ihnen weiß. Ein Zettel am Wagen: Verschwindet aus {ort}.',o:[
   C('Die Warnung beantworten und ihr Versteck stürmen','gewalt','Im Hinterhof einer Gerberei warten die Kragen schon.',{},'',{},1,{battle:['deserteur','dieb','dieb']}),
   C('Einen der Kragen fangen und ausfragen','list','Der Gefangene redet: Hinter allem steht ein Ratsherr aus {ort}.',{xp:30},'Der Gefangene schweigt und flieht in der Nacht.',{},1),
   C('Sich die Ruhe erkaufen','gold','Die Kragen nehmen das Geld. Ruhe ist käuflich, zumindest für eine Weile.',{},'',{},-1,{cost:60})]},
  {t:'Der Ratsherr bittet {held} zu sich. Auf dem Tisch Wein, Gold und ein Angebot: Die Kompanie arbeitet für ihn, oder sie bekommt in {ort} nie wieder einen Auftrag.',o:[
   C('Das Angebot annehmen','gold','Die Kompanie hat jetzt einen reichen Freund. Und einen Herrn.',{gold:150,rep:-8},'',{},-2),
   C('Ihn vor dem Rat anklagen','rede','Der Rat hört {held} an. Der Ratsherr verliert Amt und Siegel, und die Stadt merkt sich, wer das war.',{rep:15},'Der Rat lacht. Am nächsten Morgen hat die Kompanie in {ort} keinen Freund mehr.',{rep:-10},2),
   C('Das Gold nehmen und verschwinden','list','Bis der Ratsherr versteht, was geschehen ist, ist die Kompanie zwei Tagesmärsche weit.',{gold:100,rep:-5},'Seine Wachen sind schneller. Es wird ein harter Abgang.',{hurtAll:10})]}],
  end:[{t:'Die Kompanie ist reicher. Ob sie noch sich selbst gehört, fragt {held} sich manchmal.',fx:{gold:80}},{t:'Die Schwarzen Kragen gibt es noch. Die Kompanie auch. Das muss reichen.',fx:{xp:30}},{t:'In {ort} erzählt man sich, es gebe Söldner, die man nicht kaufen kann. {held} wird dort auf jedes Bier eingeladen.',fx:{rep:10,xp:50,item:1}}]},
 {id:'hoehe',hab:['above','below'],title:'Der Wachturm',ch:[
  {t:'Auf einem Felsrücken steht ein verlassener Wachturm. Von oben sieht man drei Täler weit, und {held} sieht dort oben Rauch aufsteigen.',o:[
   C('Den Hang hinaufstürmen','gewalt','Oben sitzen zwei Plünderer am Feuer. Sie rennen, bevor {held} die Kuppe erreicht, und lassen ihre Beute zurück.',{gold:50},'Steine poltern den Hang herab. {held} kommt oben an, aber mit verdrehtem Knöchel.',{inj:1}),
   C('Im Schatten des Hangs außen herum klettern','list','Von hinten ist der Turm offen. In einer Kiste liegt altes, gutes Eisen.',{item:1},'Der Fels ist brüchig. Der Umweg kostet den Tag.',{}),
   C('Hinaufrufen und fragen, wer da ist','rede','Oben sitzt ein alter Turmwächter, der seinen Posten nie verlassen hat. Er freut sich über Gesellschaft.',{},'Die Antwort ist ein Pfeil.',{inj:1},1)]},
  {t:'Der Turm gehörte einst zu einer Kette von Feuerzeichen. Wer ihn hält, sieht jede Armee kommen. Das weiß auch eine Bande Deserteure, die den Hang heraufzieht.',o:[
   C('Den Turm halten','gewalt','Von oben seht ihr sie kommen.',{},'',{},1,{battle:['deserteur','deserteur','wilderer']}),
   C('Den Turm räumen, aber die Treppe einreißen','list','Die Deserteure stehen vor einem Turm ohne Treppe und fluchen bis zum Abend.',{xpAll:15},'Die Treppe hält. Die Deserteure nehmen den Turm und lachen.',{},1),
   C('Den Deserteuren den Turm verkaufen','gold','Sie zahlen in gestohlenem Silber. Was sie mit dem Turm vorhaben, fragt niemand.',{gold:70},'',{},-1)]},
  {t:'Vom Turm aus sieht {held} eine Kolonne Wagen im Tal, verfolgt von Reitern. Jemand muss das Feuerzeichen entzünden, um die Stadt zu warnen.',o:[
   C('Hinunter und die Reiter aufhalten','gewalt','{held} wirft sich den Reitern in den Weg, lange genug, dass die Wagen entkommen.',{xp:50,rep:5},'Die Reiter sind zu viele. Die Wagen entkommen, {held} nur knapp.',{inj:2},1),
   C('Das alte Feuerzeichen entzünden','list','Die Flamme lodert über drei Täler. In der Ferne antwortet ein zweites Feuer.',{rep:10},'Das Holz ist feucht. Es qualmt nur.',{},2),
   C('Abwarten und später die Reste plündern','gold','Als die Reiter fort sind, liegen die Wagen umgestürzt im Tal. Es ist viel übrig.',{gold:90},'',{},-2)]}],
  end:[{t:'Der Turm steht wieder leer. Wer jetzt dort oben sitzt, will {held} lieber nicht wissen.',fx:{gold:50}},{t:'Der Turm ist nur noch ein Turm. Aber {held} kennt jetzt jeden Pfad am Kamm.',fx:{xp:30}},{t:'Die Stadt stellt wieder eine Wache in den Turm und schickt der Kompanie Dank in Silber. Der alte Wächter winkt, als ihr geht.',fx:{gold:80,rep:10,xp:40}}]},
 {id:'moor',hab:['swamp'],title:'Moorlichter',ch:[
  {t:'Über dem Morast tanzen nachts blasse Lichter. {freund} schwört, eine Stimme gehört zu haben, die den eigenen Namen ruft.',o:[
   C('Den Lichtern mit der Waffe in der Hand nachgehen','gewalt','Die Lichter sind Laternen. Dahinter Schmuggler, die teuer dafür bezahlen, Söldner erschrecken zu wollen.',{gold:60},'{held} steht plötzlich bis zur Brust im Schlamm. Die Lichter tanzen weiter.',{inj:1}),
   C('Den Weg mit Stangen prüfen und die Lichter beobachten','list','Die Lichter folgen immer demselben Pfad: ein Weg durch das Moor, den keine Karte kennt.',{xp:30},'Nach Stunden im Nebel weiß {held} nur noch, dass es kalt ist.',{},1),
   C('Eine Kerze ins Wasser setzen, wie die Alten es tun','rede','Die Lichter kommen näher, kreisen um die Kerze und erlöschen. Am Morgen ist das Moor stiller.',{heal:10},'Die Kerze treibt ab. Niemand schläft in dieser Nacht.',{},1)]},
  {t:'Auf einer Insel im Moor liegt ein versunkenes Dorf, die Dächer ragen noch aus dem Wasser. Eine Moorfrau bietet an, den Weg zu zeigen, gegen eine Gabe.',o:[
   C('Die Gabe bezahlen','gold','Die Moorfrau nimmt das Silber und führt sicher zwischen den Tümpeln hindurch.',{xp:20},'',{},1,{cost:30}),
   C('Selbst einen Weg suchen','list','{held} findet den alten Dammweg unter dem Schilf.',{xp:30},'Der Damm ist eingebrochen. Ein Söldner verliert seine Stiefel und beinahe mehr.',{hurtAll:6}),
   C('Die Moorfrau zwingen, umsonst zu führen','gewalt','Sie führt. Aber sie lächelt dabei, und das gefällt niemandem.',{},'Sie verschwindet im Nebel, und mit ihr der Weg.',{},-2)]},
  {t:'Im versunkenen Dorf steht die Kirche noch. Drinnen Kelche, Gebeine, Gold und eine Bande Grabräuber, die schneller war.',o:[
   C('Die Grabräuber vertreiben','gewalt','Zwischen den Grabsteinen ziehen die Räuber ihre Messer.',{},'',{},1,{battle:['dieb','dieb','wilderer']}),
   C('Warten, bis die Räuber gehen, und den Rest nehmen','list','Die Räuber haben nicht alles gefunden. Unter dem Altar liegt ein Kästchen.',{item:1,gold:40},'Die Räuber gehen nicht. Der Morgen kommt, und die Kompanie zieht leer ab.',{}),
   C('Die Toten ruhen lassen und den Räubern dasselbe raten','rede','Etwas in der Stimme von {held} lässt die Grabräuber zögern. Sie gehen mit leeren Händen. Das Moor schweigt dankbar.',{xp:40},'Die Räuber lachen und graben weiter.',{},2)]}],
  end:[{t:'Die Lichter tanzen wieder. Manchmal, meint {freund}, rufen sie jetzt andere Namen.',fx:{gold:40}},{t:'Das Moor gibt, das Moor nimmt. Diesmal hat es beides getan.',fx:{xp:30}},{t:'Seit jener Nacht leuchtet eine Laterne über dem Weg, wann immer die Kompanie durch Morast zieht. Niemand trägt sie.',fx:{xp:60,heal:20,item:1}}]},
 {id:'schatten',hab:['flank'],title:'Messer im Dunkeln',ch:[
  {t:'Ein Bote der Kompanie kehrt nicht zurück. Man findet ihn mit einer schmalen Wunde im Rücken. {held} erkennt die Handschrift: Jemand hat gelernt, so zu kämpfen wie die Kompanie selbst.',o:[
   C('Die Spuren am Tatort lesen','list','Feine Stiefel, ein Riss im Mantel, ein Hauch Nelkenöl. Jemand aus der Stadt.',{xp:25},'Regen hat alles fortgewaschen.',{},1),
   C('Die Wachen verdoppeln und auf den nächsten Schlag warten','gewalt','Der nächste Schlag kommt, und {held} ist bereit. Ein Schatten flieht mit blutendem Arm.',{xp:30},'Der Schlag kommt anders als erwartet. {held} wird gestreift.',{inj:1}),
   C('Im Lager fragen, wer einen Groll hegt','rede','Ein junger Söldner gesteht, für ein paar Münzen geplaudert zu haben. Er weint, als er es sagt.',{},'Misstrauen frisst sich durchs Lager. Niemand sieht dem anderen in die Augen.',{relDown:1},1)]},
  {t:'Die Spur führt zu einer Gilde von Klingen, die für Geld jeden Rücken findet. Ihre Meisterin lässt ausrichten: Der Vertrag auf die Kompanie gilt bis zum Neumond.',o:[
   C('Den Vertrag zurückkaufen','gold','Die Meisterin zählt die Münzen zweimal und zerreißt den Vertrag. Geschäft ist Geschäft.',{},'',{},0,{cost:80}),
   C('Den Auftraggeber herausfinden','list','Es ist ein Hauptmann, dem die Kompanie einmal einen Auftrag weggeschnappt hat.',{xp:30},'Die Gilde schweigt, wie Gilden schweigen.',{},1),
   C('Die Gilde in ihrem eigenen Haus aufsuchen','gewalt','In den Gängen der Gilde blitzen Klingen.',{},'',{},1,{battle:['dieb','dieb','dieb']})]},
  {t:'Neumond. Die Nacht ist schwarz wie Tinte. {held} steht Wache, als eine Gestalt lautlos über die Wagen gleitet.',o:[
   C('Zuschlagen, bevor die Gestalt es tut','gewalt','Zwei Klingen, ein Funke, ein Fall. Unter der Kapuze ein Gesicht, das {held} aus der Schenke kennt.',{xp:50},'Die Gestalt ist schneller. Die Klinge findet {held}, aber nicht das Herz.',{inj:2},1),
   C('Die Gestalt in eine Falle laufen lassen','list','Ein Netz, ein Glöckchen, ein Fluch. Die Meuchlerin hängt zappelnd zwischen den Wagen.',{gold:60,xp:30},'Die Falle schnappt ins Leere. Am Morgen steckt ein Dolch im Wagenrad, als Gruß.',{},1),
   C('Sie ansprechen: Wir wissen, wer dich schickt','rede','Die Gestalt hält inne, lacht leise und verschwindet. Am Morgen lebt der Hauptmann nicht mehr, der sie geschickt hat.',{rep:5},'Die Gestalt lässt sich nicht ansprechen.',{inj:1},2)]}],
  end:[{t:'Die Kompanie schläft wieder. Aber {held} setzt sich seitdem immer mit dem Rücken zur Wand.',fx:{xp:20}},{t:'Der Neumond ist vorbei, der Vertrag erledigt. Für dieses Mal.',fx:{xp:30}},{t:'Die Gilde hat die Kompanie in ihr Buch geschrieben, unter: nicht anrühren. {held} lernt in diesen Nächten mehr über Schatten als in Jahren zuvor.',fx:{xp:70,item:1}}]},
 {id:'mauer',hab:['front','outnum'],title:'Die letzte Brücke',ch:[
  {t:'Eine Steinbrücke über einen reißenden Fluss. Drüben drängen Flüchtlinge, hinter ihnen Staub am Horizont. Ein Dorfältester fleht die Kompanie an, die Brücke zu halten.',o:[
   C('Die Brücke besetzen','gewalt','{held} stellt sich in die Mitte der Brücke, den Schild vor der Brust. Die Flüchtlinge strömen vorbei.',{rep:5},'Der Andrang ist zu groß. Im Gedränge geht {held} zu Boden.',{inj:1},1),
   C('Die Flüchtlinge zur Furt weiter oben schicken','list','{held} kennt die Furt. Die Flüchtlinge kommen trocken hinüber, die Brücke bleibt frei.',{xp:20},'Die Furt ist angeschwollen. Nicht alle schaffen es.',{},1),
   C('Für den Schutz Geld verlangen','gold','Die Flüchtlinge legen zusammen, was sie haben. Es ist nicht viel, und es ist alles.',{gold:60},'',{},-2)]},
  {t:'Der Staub hat einen Namen: Plünderer unter einem abtrünnigen Hauptmann. Bei Sonnenuntergang sind sie da. Die Brücke ist schmal, zwei Mann breit.',o:[
   C('Die Brücke mit Karren verbarrikadieren','list','Karren, Fässer, Balken. Die Brücke ist jetzt eine Mauer mit einer einzigen Lücke.',{xpAll:15},'Die Karren rutschen ins Wasser.',{},1),
   C('Die Bauern bewaffnen und anlernen','rede','Mistgabeln und Dreschflegel, aber die Bauern stehen. {held} hat ihnen gezeigt, wie.',{rep:5,xp:30},'Die Bauern laufen, als der erste Reiter am Horizont auftaucht.',{},1),
   C('Alte Krieger aus dem Dorf anwerben','gold','Ein paar Veteranen aus dem Dorf schließen sich an. Billig waren sie nicht.',{},'',{},1,{cost:50})]},
  {t:'Sonnenuntergang. Die Plünderer stehen am anderen Ende der Brücke. Ihr Hauptmann ruft herüber: Geht beiseite, und ihr lebt.',o:[
   C('Die Brücke halten','gewalt','Zwei Mann breit ist die Brücke. Es muss reichen.',{},'',{},2,{battle:['deserteur','deserteur','hauptmann']}),
   C('Die Brücke einreißen, sobald die Plünderer darauf sind','list','Der alte Stein gibt nach. Der Fluss nimmt, was auf der Brücke steht.',{xp:40},'Die Brücke hält. Die Plünderer kommen trotzdem, nur langsamer.',{hurtAll:12},1),
   C('Mit dem Hauptmann verhandeln','rede','Der Hauptmann hört lange zu. Dann zieht er ab. Er wollte Beute, keine Mauer.',{rep:5},'Der Hauptmann lacht und lässt die Bögen spannen.',{hurtAll:10},1)]}],
  end:[{t:'Die Brücke steht noch. Die Flüchtlinge? Weitergezogen, irgendwohin.',fx:{gold:40}},{t:'Die Brücke hat gehalten, oder fast. Das Dorf schickt Brot und ein paar schiefe Lieder.',fx:{xp:30,heal:10}},{t:'Das Dorf meißelt einen Namen in den Brückenstein: {held}. Jahre später werden Kinder dort spielen und nicht wissen, warum.',fx:{xp:70,rep:12,item:1}}]},
 {id:'pfeil',hab:['ranged','still'],title:'Der Meisterschütze',ch:[
  {t:'Ein Pfeil steckt zitternd im Wagenbrett, eine Handbreit neben dem Kopf von {held}. Am Schaft ein Band: eine Einladung zum Wettschießen in {ort}.',o:[
   C('Die Einladung annehmen','rede','Die Schützin, die den Pfeil schoss, ist eine Legende mit grauem Zopf. Sie will sehen, wer die Kompanie so berühmt macht.',{},'In {ort} weiß niemand von einem Wettschießen. Ein Scherz? Eine Warnung?',{},1),
   C('Erst herausfinden, woher der Pfeil kam','list','Von einem Baum zweihundert Schritte entfernt. Wer so trifft, ist kein gewöhnlicher Schütze.',{xp:25},'Der Schütze hat keine Spur hinterlassen.',{}),
   C('Den Schuss erwidern','gewalt','Ein Pfeil zurück in den Wald. Von drüben hallt ein Lachen.',{xp:20},'Der Pfeil verschwindet im Nirgendwo. Ein zweiter steckt nun neben dem ersten.',{})]},
  {t:'Das Wettschießen. Hundert Schritte, dann zweihundert, dann ein Apfel auf dem Kopf eines Freiwilligen. {freund} meldet sich, ehe jemand es verhindern kann.',o:[
   C('Ruhig zielen und schießen','list','Der Apfel fällt in zwei Hälften. Die Menge brüllt.',{gold:60,xp:30},'Der Pfeil streift den Apfel. {freund} wird bleich, bleibt aber heil.',{xp:10},1),
   C('Hoch auf sich selbst wetten','list','Die Wette geht auf. Der Wirt zahlt mit verkniffenem Mund.',{gold:120},'Die Wette geht verloren. Der Wirt grinst.',{},0,{cost:40}),
   C('Den Apfel gegen eine Zielscheibe tauschen','rede','Die Menge pfeift, aber {freund} lächelt erleichtert. Die Legende nickt anerkennend.',{rel:10},'Die Menge buht. Die Legende wendet sich ab.',{rep:-3},1)]},
  {t:'Nach dem Wettschießen bittet die Legende um ein Gespräch. Ihre Augen werden schlechter. Sie sucht jemanden, der ihren Bogen weiterträgt, und hat einen letzten Wunsch: den Tod eines Wilderers, der ihre Familie ermordet hat.',o:[
   C('Den Wilderer für sie jagen','gewalt','Im Unterholz warten der Wilderer und seine Leute.',{},'',{},1,{battle:['wilderer','wilderer','wilderer']}),
   C('Ihr raten, den Groll ruhen zu lassen','rede','Sie schweigt lange. Dann legt sie den Bogen in die Hände von {held} und geht leichter, als sie gekommen ist.',{item:1},'Sie geht ohne ein Wort. Der Bogen bleibt bei ihr.',{},2),
   C('Den Wilderer fangen und dem Vogt übergeben','list','Der Wilderer hängt am nächsten Markttag. Die Legende sieht zu und weint nicht.',{rep:8,xp:30},'Der Wilderer entkommt dem Vogt. Die Legende verflucht euch alle.',{rep:-3},1)]}],
  end:[{t:'Die Legende ist fort. Der Pfeil steckt immer noch im Wagenbrett. Niemand zieht ihn heraus.',fx:{xp:20}},{t:'Man redet noch eine Weile über den Apfel. Dann über andere Dinge.',fx:{xp:30,gold:30}},{t:'In {ort} schießt jetzt niemand mehr auf Äpfel, ohne den Namen {held} zu murmeln. Die Legende hat gut gewählt.',fx:{xp:70,item:1,rep:5}}]},
 {id:'seuche',hab:['healed','wait'],title:'Das graue Fieber',ch:[
  {t:'Im Dorf vor {ort} liegen Menschen mit grauer Haut in den Häusern. Ein Bader winkt die Kompanie fort. {freund} hustet schon seit dem Morgen.',o:[
   C('Dem Bader helfen','rede','{held} trägt Wasser, kocht Tücher, hält Hände. Die Kranken werden nicht weniger, aber ruhiger.',{rep:6},'{held} hilft, bis das Fieber selbst zugreift.',{inj:1},1),
   C('Einen weiten Bogen um das Dorf schlagen','list','Der Umweg kostet zwei Tage, aber niemand erkrankt mehr.',{},'Der Umweg führt durch ein anderes Dorf. Dort ist es nicht besser.',{hurtAll:6}),
   C('Kräuter und Arznei kaufen','gold','Bitterer Sud, aber {freund} hustet am Abend weniger.',{heal:15},'',{},1,{cost:40})]},
  {t:'Der Bader erzählt: Das Fieber kam mit einem Kaufmann aus dem Süden. Und der Kaufmann ist weitergezogen, nach {ort}, mit all seinen Waren.',o:[
   C('Den Kaufmann einholen und aufhalten','gewalt','Der Kaufmann flucht, als seine Wagen gestoppt werden. Die Stadt bleibt verschont.',{rep:10},'Der Kaufmann ist schon in der Stadt. Die Tore schließen sich.',{rep:-3},1),
   C('Den Rat von {ort} warnen','rede','Der Rat lässt die Tore schließen und die Wagen verbrennen. Der Kaufmann tobt.',{rep:8},'Der Rat glaubt Söldnern nicht. Man wird sehen.',{},1),
   C('Die Waren selbst beschlagnahmen','list','Seide, Gewürze, Silber. Die Seide wird verbrannt, der Rest nicht.',{gold:80},'Die Waren riechen nach Tod. Niemand will sie anfassen.',{},-1)]},
  {t:'Nachts kommt der Bader ins Lager, erschöpft und grau. Er hat ein Mittel gefunden, sagt er, aber es fehlt ein Kraut, das nur im Wald der Räuber wächst.',o:[
   C('Das Kraut holen, Räuber hin oder her','gewalt','Die Räuber sehen euch kommen.',{},'',{},2,{battle:['dieb','wilderer','dieb']}),
   C('Nachts leise ins Räuberland schleichen','list','Kein Ast knackt, kein Hund bellt. Am Morgen kocht der Bader seinen Sud.',{xp:40,heal:20},'Die Räuber haben Hunde. {held} kommt mit dem Kraut zurück, aber zerbissen.',{inj:1},2),
   C('Den Räubern das Kraut abhandeln','rede','Auch Räuber haben Kinder. Sie geben das Kraut umsonst.',{rep:5},'Die Räuber verlangen, was die Kompanie nicht geben will.',{},2)]}],
  end:[{t:'Das Fieber ist weitergezogen, wie es kam. Was bleibt, sind Gräber und ein Husten, der {freund} noch lange begleitet.',fx:{xp:20}},{t:'Das Fieber flaut ab. Der Bader dankt mit einem müden Lächeln.',fx:{xp:30,heal:10}},{t:'Das Dorf lebt. Der Bader schreibt das Rezept in ein Buch und darunter den Namen {held}.',fx:{xp:60,heal:30,rep:10}}]},
 {id:'toten',hab:['lowhp'],title:'Totenwache',ch:[
  {t:'In der Nacht träumt {held} von denen, die nicht mehr da sind. Am Morgen sitzt ein Rabe auf dem Wagen und will nicht fort.',o:[
   C('Eine Totenwache halten','rede','Die Kompanie sitzt bis zum Morgen am Feuer und erzählt von den Gefallenen. Es tut weh, und es tut gut.',{heal:10},'Niemand will reden. Das Schweigen ist lauter als jede Geschichte.',{},1),
   C('Den Raben verscheuchen und weitermarschieren','gewalt','Der Rabe fliegt auf, die Kompanie marschiert. Manches muss man hinter sich lassen.',{xpAll:10},'Der Rabe folgt der Kompanie den ganzen Tag.',{},-1),
   C('Dem Raben folgen','list','Der Rabe führt zu einem namenlosen Grab am Wegrand. Daneben ein zerbrochenes Schwert mit dem Zeichen eines alten Söldnerhaufens.',{xp:20},'Der Rabe verliert sich im Nebel.',{},1)]},
  {t:'In einer Schenke erzählt ein Veteran vom Söldnerhaufen mit dem zerbrochenen Schwert: verraten vom eigenen Hauptmann, der heute in einer Burg sitzt.',o:[
   C('Mehr hören','rede','Der Veteran erzählt bis zum Morgen. Am Ende kennt {held} den Namen des Hauptmanns und den Weg zur Burg.',{xp:30},'Der Veteran trinkt zu viel und erzählt nur noch Unsinn.',{},1),
   C('Den Veteranen versorgen','gold','Ein Bett, eine Suppe, ein Bad. Der Veteran weint, als er es merkt.',{},'',{},1,{cost:30}),
   C('Den Veteranen einen Lügner nennen','gewalt','Der Veteran schlägt zu. Danach trinken sie zusammen.',{rel:5},'Der Veteran geht und kommt nicht wieder.',{},-1)]},
  {t:'Vor der Burg des Verräters. Die Tore stehen offen, die Wachen sind wenige. Der Hauptmann ist alt geworden und sitzt im Hof in der Sonne.',o:[
   C('Abrechnen','gewalt','Die wenigen Wachen ziehen blank.',{},'',{},1,{battle:['deserteur','deserteur','hauptmann']}),
   C('Ihn vor allen seine Schuld bekennen lassen','rede','Der Alte spricht, laut, vor seinen Leuten. Dann geht er ins Haus und kommt nicht mehr heraus.',{rep:6,xp:40},'Der Alte lacht und ruft die Wachen.',{hurtAll:10},2),
   C('Das Grab mit seinem Namen schmücken und gehen','list','Auf dem namenlosen Grab steht jetzt ein Name, und darunter, für alle lesbar, wer ihn verraten hat.',{xp:30},'Der Regen wäscht die Schrift fort.',{},1)]}],
  end:[{t:'Der Rabe ist fort, die Toten auch, wie es sich gehört. {held} schläft trotzdem schlecht.',fx:{xp:20}},{t:'Eine Rechnung ist beglichen, irgendwie. Die Kompanie zieht weiter.',fx:{xp:30}},{t:'In der nächsten Nacht träumt {held} wieder von den Toten. Diesmal lachen sie.',fx:{xp:60,heal:20,item:1}}]},
];
const SAGA_BRIDGE={gewalt:[['Die Härte, die {held} gezeigt hat, spricht sich herum.','Seit dem letzten Mal treten die Leute beiseite, wenn {held} auftaucht.'],['{held} trägt noch die Spuren des letzten Mals.','Der letzte Fehlschlag nagt an der Kompanie.']],
  list:[['Was {held} herausgefunden hat, wird sich noch als wertvoll erweisen.','Die Kompanie weiß jetzt mehr als gestern.'],['Die Spur ist kalt geworden, aber nicht ganz.','Manchmal führt auch ein Umweg ans Ziel.']],
  rede:[['Worte haben Türen geöffnet, die Schwerter nicht geöffnet hätten.','Man erinnert sich an das, was {held} gesagt hat.'],['Nicht jedes Wort findet ein Ohr.','Die Kompanie hat gelernt, wem man nicht trauen kann.']],
  gold:[['Silber hat den Weg geebnet.','Silber spricht eine Sprache, die jeder versteht.'],['Silber hat den Weg geebnet.','Silber spricht eine Sprache, die jeder versteht.']]};
const SAGA_OPEN=[['Morgen','Abend','Mittag','Dämmerung'],['Nieselregen hängt über dem Land.','Die Sonne steht blass hinter Wolken.','Der Wind treibt Laub über den Weg.','Nebel liegt in den Senken.','Es ist kalt und klar.','Krähen kreisen über den Feldern.']];
const SAGA_ALBL={gewalt:'Gewalt',list:'List',rede:'Worte',gold:'Silber'};
function sagaInit(){if(!S.saga)S.saga={next:Math.max(2,S.day+1),done:[]}}
function sagaWeights(){const w={};for(const a of SAGA){let v=4;for(const m of S.roster)for(const k of a.hab)v+=Math.min(30,(m.hab&&m.hab[k])||0)/3;if(S.saga.last===a.id)v=0;w[a.id]=v}return w}
function sagaHero(a){let best=null,bv=-1;for(const m of S.roster){const v=a.hab.reduce((s,k)=>s+((m.hab&&m.hab[k])||0),0)+Math.random();if(v>bv){bv=v;best=m}}return best}
function sagaPick(){const w=sagaWeights(),tot=Object.values(w).reduce((a,b)=>a+b,0);let r=Math.random()*tot;for(const a of SAGA){r-=w[a.id];if(r<=0)return a}return SAGA[0]}
function sagaChance(m,o,arc){if(o.a==='gold')return 100;const e=eff(m);const st=o.a==='gewalt'?e.ms:o.a==='list'?(e.init*.5+e.rs*.5):baseMorale(m);
  const lean=arc.hab.reduce((s,k)=>s+((m.hab&&m.hab[k])||0),0);return clamp(Math.round(30+(st-50)*1.1+Math.min(15,lean/2)),10,92)}
function sagaFill(t,st){const n=nearestTown();return t.replace(/\{held\}/g,st.heroName).replace(/\{freund\}/g,st.friendName).replace(/\{ort\}/g,n?n.name:'der Stadt')}
function sagaApply(fx,st,notes,ups){const hero=S.roster.find(m=>m.id===st.hero);
  if(fx.gold){S.gold=Math.max(0,S.gold+fx.gold);notes.push((fx.gold>0?'+':'')+fx.gold+' Gold')}
  if(fx.rep){const t=nearestTown();if(t)changeRep(t.faction,fx.rep,notes)}
  if(fx.xp&&hero){gainXp(hero,fx.xp,ups);notes.push(hero.name+': +'+fx.xp+' Erfahrung')}
  if(fx.xpAll){S.roster.forEach(m=>gainXp(m,fx.xpAll,ups));notes.push('Alle: +'+fx.xpAll+' Erfahrung')}
  if(fx.inj&&hero){const inj=addInjury(hero,fx.inj===2?'heavy':'light');if(inj)notes.push(hero.name+': '+inj.name)}
  if(fx.heal){S.roster.forEach(m=>m.hp=Math.min(eff(m).hpMax,m.hp+fx.heal));notes.push('Alle: +'+fx.heal+' Leben')}
  if(fx.hurtAll){S.roster.forEach(m=>m.hp=Math.max(1,m.hp-fx.hurtAll));notes.push('Alle: −'+fx.hurtAll+' Leben')}
  if(fx.item){const k=pick(Object.keys(TRINKETS));S.stash.push({t:'t',k});notes.push('Fund: '+TRINKETS[k].name)}
  if(fx.rel&&hero){const f=S.roster.find(m=>m.id===st.friend);if(f&&f!==hero){hero.rel=hero.rel||{};f.rel=f.rel||{};hero.rel[f.id]=(hero.rel[f.id]||0)+fx.rel;f.rel[hero.id]=hero.rel[f.id];notes.push(hero.name+' und '+f.name+' rücken zusammen.')}}
  if(fx.relDown&&S.roster.length>1){const[a,b]=S.roster.slice().sort(()=>Math.random()-.5);a.rel=a.rel||{};b.rel=b.rel||{};a.rel[b.id]=(a.rel[b.id]||0)-6;b.rel[a.id]=a.rel[b.id];notes.push(a.name+' und '+b.name+' misstrauen einander.')}}
function sagaDue(){sagaInit();return S.roster.length>0&&S.day>=S.saga.next}
function runSaga(){
  return new Promise(res=>{sagaInit();const sg=S.saga;
    if(!sg.cur||!S.roster.some(m=>m.id===sg.cur.hero)){const a=sagaPick(),h=sagaHero(a),fr=S.roster.filter(m=>m!==h);const f=fr.length?pick(fr):h;
      sg.cur={arc:a.id,step:0,k:0,hero:h.id,heroName:h.name,friend:f.id,friendName:f.name,last:null,o1:R(0,3),o2:R(0,5),log:[]}}
    const st=sg.cur,arc=SAGA.find(a=>a.id===st.arc),ch=arc.ch[st.step],hero=S.roster.find(m=>m.id===st.hero);
    let intro='';if(st.step===0)intro=SAGA_OPEN[0][st.o1]+' des '+S.day+'. Tages. '+SAGA_OPEN[1][st.o2]+' ';
    else if(st.last){const b=SAGA_BRIDGE[st.last.a][st.last.ok?0:1];intro=b[(st.step+st.o1)%2]+' '}
    const text=sagaFill(intro+ch.t,st);
    const opts=ch.o.map((o,i)=>{const c=sagaChance(hero,o,arc);const dis=o.cost&&S.gold<o.cost;return `<button class="saga-opt" data-sg="${i}" ${dis?'disabled':''}><b>${esc(o.t)}</b><small>${SAGA_ALBL[o.a]}${o.cost?' · −'+o.cost+' Gold':''}${o.battle?' · führt zum Kampf':o.a==='gold'?'':' · Chance '+c+' %'}</small></button>`}).join('');
    showOverlay(`<div class="saga"><span class="label">${esc(arc.title)} · Kapitel ${st.step+1} von ${arc.ch.length}</span><div class="saga-head"><span class="fig">${figureSVG(figOf(hero))}</span><div><h2>${esc(arc.title)}</h2><p class="sub">Im Mittelpunkt: ${esc(hero.name)}</p></div></div><p class="saga-text">${esc(text)}</p><div class="list saga-opts">${opts}</div></div>`);
    $('overlay-root').querySelectorAll('button[data-sg]').forEach(b=>b.onclick=()=>{
      const o=ch.o[+b.dataset.sg],notes=[],ups=[];let battle=null;
      if(o.cost)S.gold-=o.cost;
      const ok=o.a==='gold'||!!o.battle||R(1,100)<=sagaChance(hero,o,arc);
      let out;
      if(o.battle){out=o.s;st.k+=o.k;battle={title:arc.title,place:'',reward:R(60,120),foes:[...o.battle],event:true,biome:wtile(S.party.c,S.party.r).t}}
      else if(ok){out=o.s;sagaApply(o.S,st,notes,ups);st.k+=o.k}
      else{out=o.f;sagaApply(o.F,st,notes,ups);st.k+=Math.min(0,o.k)}
      st.last={a:o.a,ok};st.log.push(o.a+(ok?'+':'-'));
      let endTxt='';
      st.step++;
      if(st.step>=arc.ch.length){const lvl=st.k>=3?2:st.k>=1?1:0,e=arc.end[lvl];endTxt=sagaFill(e.t,st);sagaApply(e.fx,st,notes,ups);
        const h=S.roster.find(m=>m.id===st.hero);if(h)bioAdd(h,arc.title+': '+endTxt);
        sg.done.push({arc:arc.id,day:S.day,hero:st.heroName,end:lvl});sg.last=arc.id;sg.cur=null;sg.next=S.day+R(3,4)}
      else sg.next=S.day+R(2,3);
      chron(arc.title+': '+sagaFill(out,st));save();
      showOverlay(`<div class="saga"><span class="label">${esc(arc.title)} · ${ok?'Gelungen':'Misslungen'}</span><h2>${esc(o.t)}</h2><p class="saga-text">${esc(sagaFill(out,st))}</p>${notes.length||ups.length?`<ul>${[...notes,...ups].map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:''}${endTxt?`<div class="saga-end"><span class="label">Ende der Geschichte</span><p>${esc(endTxt)}</p></div>`:`<p class="hint">Die Geschichte geht in ein paar Tagen weiter.</p>`}<button class="primary" id="sg-ok">${battle?'Zum Kampf':'Weiter'}</button></div>`);
      $('sg-ok').onclick=()=>{closeOverlay();renderPurse();res(battle)};
    });
  });
}
