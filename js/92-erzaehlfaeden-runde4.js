'use strict';
/* Sold und Stahl – Erzählfäden Runde 4 (Teil 92, Reihenfolge zählt)
   Baut auf js/80, js/90, js/91 auf. Neu: ein Faden um das eigene Lehen (js/57) und kurze Wiedersehen
   mit Figuren aus erzählten Fäden. Ein Wiedersehen ist ein Faden mit einem einzigen Akt; was es bringt,
   hängt an der Gunst, die ihr euch damals verdient habt. */
Object.assign(FIG80,{trude:{name:'Trude Mahl',rolle:'Alte Frau mit einem Anspruch auf euer Land'}});
const f92lehen=()=>{try{return lehenStufe57()>=1}catch(e){return false}};
const f92spaeter=(id,tage)=>{const d=f80Init().done.find(x=>x.id===id);return!!d&&S.day>=d.tag+tage};

FAEDEN80.splice(FAEDEN80.findIndex(f=>f.strang),0,
 {id:'grenzstein',titel:'Der alte Grenzstein',figuren:['trude'],rueck:'den Grenzstein',
  keim:f92lehen,hinweis:()=>'Erst wenn die Kompanie ein eigenes Lehen hat.',
  akte:[
   {titel:'Wem das Land gehört',text:()=>'Vor eurem Turm steht eine alte Frau auf einen Stock gestützt. Trude Mahl. Sie zeigt auf den Boden unter euren Füßen. „Hier stand das Haus meiner Großmutter, bis ein Herr kam und es abbrennen ließ. Ihr baut auf unserem Acker.“',
    o:[{t:'Ihr den Acker bezahlen',a:'ehre',g:{trude:2},f:{bezahlt:1},ok:()=>S.gold>=200,run:n=>{w48gold(-200,n);return'Sie zählt das Geld nicht. Sie steckt es weg und sagt: „Das ist nicht der Preis. Das ist der Anfang.“'}},
       {t:'Ihr einen Platz im Lehen anbieten',a:'schutz',g:{trude:2},f:{platz:1},run:()=>'Sie bekommt eine Kammer im Turm und einen Platz am Herd. Am ersten Abend sagt sie kein Wort, am zweiten erzählt sie von früher.'},
       {t:'Sie vom Land jagen',a:'wolf',g:{trude:-2},f:{gejagt:1},run:()=>'„Das Land gehört dem, der es hält.“ Sie geht langsam, und sie dreht sich am Hügel nicht um.'}]},
   {titel:'Was unter dem Turm liegt',text:st=>'Beim Ausheben eines Kellers stoßen eure Leute auf verkohlte Balken, Knochen und ein angelaufenes Siegel: ein Turm über drei Ähren.'+(st.fl.platz?' Trude steht am Rand der Grube und hält sich die Hand vor den Mund.':''),
    o:[{t:'Die Toten würdig bestatten',a:'ehre',g:{trude:1},f:{bestattet:1},run:n=>{w48band(3,n);return'Ihr hebt ein Grab am Hang aus. Die ganze Kompanie steht dabei, auch die, die keine Gebete kennen.'}},
       {t:'Weitergraben, ob noch etwas zu holen ist',a:'gier',g:{trude:-2},f:{gegraben:1},run:n=>{w48gold(60,n);w48item(n);return'Unter den Knochen liegen ein paar Münzen und ein Ring. Niemand fragt, wem sie gehörten.'}},
       {t:'Trude fragen, wer das Siegel trug',a:'list',g:{trude:1},f:{gefragt:1},run:()=>'„Gramfeld“, sagt sie. „Der Großvater von dem, der jetzt dort sitzt. Die Familie hat nie aufgehört, sich Land zu nehmen.“'}]},
   {titel:'Der Grenzstein',text:st=>st.fl.gejagt?'Ein Bote des Herzogs bringt eine Klage: Trude Mahl verlangt ihr Land zurück. Hinter ihr stehen Nachbarn, die sich erinnern, was hier einmal stand.'
      :'Trude Mahl bringt euch zu einem überwachsenen Grenzstein am Bach. Die Inschrift ist kaum noch zu lesen. „Wenn ihr wollt, dass die Leute hier euch vertrauen“, sagt sie, „dann stellt ihr ihn wieder auf.“',
    o:[{t:'Den Grenzstein neu setzen und das Dorf einladen',a:'schutz',g:{trude:1},ende:'nachbarn',zeig:st=>!st.fl.gejagt,run:()=>'Der Stein steht wieder. Am Abend kommen Bauern aus dem Tal, erst drei, dann zwanzig, mit Brot und Bier.'},
       {t:'Den Stein lassen, wo er ist',a:'list',ende:'stein',zeig:st=>!st.fl.gejagt,run:()=>'„Alte Steine sind alte Streitigkeiten“, sagt ihr. Trude nickt, als hätte sie es nicht anders erwartet.'},
       {t:'Vor dem Herzog einen Vergleich anbieten',a:'ehre',g:{trude:2},ende:'vergleich',zeig:st=>!!st.fl.gejagt,ok:()=>S.gold>=150,run:n=>{w48gold(-150,n);return'Ihr zahlt, was das Land wert ist, und ein bisschen mehr. Trude nimmt es an, vor allen Leuten.'}},
       {t:'Die Klage aussitzen',a:'wolf',g:{trude:-1},ende:'klage',zeig:st=>!!st.fl.gejagt,run:()=>'Die Klage geht hin und her. Am Ende behaltet ihr das Land, und das Tal behält seinen Groll.'}]}],
  enden:{
   nachbarn:{titel:'Ein Dorf am Turm',text:'Am Fuß des Lehens entsteht ein Dorf. Wer dort lebt, nennt die Kompanie „unsere Leute“, und Trude Mahl sitzt jeden Abend auf der Bank vor dem Tor.',spur:'Unter eurem Lehen lagen die Toten eines Hofes, den die Familie Gramfeld vor zwei Generationen niederbrannte.',run:n=>{w48ruhm(3,n)},andenken:'Trudes Grenzstein'},
   stein:{titel:'Überwachsen',text:'Der Grenzstein bleibt im Moos. Das Lehen ist euer, aber das Tal grüßt nur, wenn es muss.',run:n=>{w48xp(8,n)},andenken:null},
   vergleich:{titel:'Vor dem Herzog',text:'Der Vergleich wird verlesen und gesiegelt. Trude Mahl schenkt der Kompanie danach den alten Schlüssel ihres Großmutterhauses. Er passt zu keiner Tür mehr.',run:n=>{w48ruhm(2,n);w48rep(4,n)},andenken:'Ein alter Schlüssel'},
   klage:{titel:'Groll im Tal',text:'Das Land ist euer. Die Klage liegt beim Herzog in einer Truhe, und irgendwann wird jemand sie wieder hervorholen.',run:n=>{w48gold(40,n)},andenken:null}}},

 /* ---------- Wiedersehen: je ein Akt, Folge hängt an der Gunst ---------- */
 {id:'wieder_ysolde',titel:'Wiedersehen: Ysolde Harm',figuren:['ysolde'],rueck:'Ysolde',kurz:true,
  keim:()=>f92spaeter('pfand',10)&&f80Ende('pfand')!=='kalt'&&f80Ende('pfand')!=='offen',hinweis:()=>'Wer einen Faden zu Ende bringt, sieht manche Gesichter wieder.',
  akte:[{titel:'Eine Pfandstube in einer fremden Stadt',text:()=>f80Gunst('ysolde')>=1?'Ysolde Harm hat eine neue Pfandstube eröffnet, zwei Tagesreisen weiter. Sie winkt euch herein, schenkt ein und legt einen Brief auf den Tisch: ein Kaufmann, der seine Schulden mit einer Söldnerkompanie eintreiben lassen will, die er nicht bezahlen kann.'
      :'Ysolde Harm sieht euch durch das Fenster ihrer neuen Pfandstube. Sie zieht den Vorhang zu.',
    o:[{t:'Ihr den Kaufmann überlassen',a:'list',g:{ysolde:1},ende:'rat',zeig:()=>f80Gunst('ysolde')>=1,run:n=>{w48gold(60,n);return'Sie lächelt. „Ihr lernt.“ Für den Hinweis gibt sie euch einen Anteil.'}},
       {t:'Weiterziehen',ende:'vorbei',run:()=>'Ihr zieht weiter. Manche Türen bleiben zu, manche gehen später wieder auf.'}]}],
  enden:{rat:{titel:'Ein Glas bei Ysolde',text:'Ysolde Harm notiert euren Namen in ein dickes Buch. Ganz vorne, wo die stehen, denen sie vertraut.',run:n=>{w48band(2,n)},andenken:null},
   vorbei:{titel:'Vorbei',text:'Ysoldes Stube bleibt hinter euch zurück.',andenken:null}}},

 {id:'wieder_dagna',titel:'Wiedersehen: Dagna Eisenhut',figuren:['dagna'],rueck:'Dagna',kurz:true,
  keim:()=>f92spaeter('raben',12)&&['bund','achtung','suehne','erbe'].includes(f80Ende('raben')),hinweis:()=>'Wer einen Faden zu Ende bringt, sieht manche Gesichter wieder.',
  akte:[{titel:'Eine Feder im Wind',text:()=>'Eine schwarze Feder steckt in eurem Wagenrad, daran ein Zettel: „'+(f80Ende('raben')==='erbe'?'Noch nicht tot. ':'')+'Ruine am Nordhang. Drei Wagen Beute, zwanzig Mann Wache. Mir zu viel. Euch vielleicht nicht. D.“',
    o:[{t:'Die Ruine angreifen',a:'haerte',g:{dagna:1},ende:'beute',run:()=>({text:'Zwanzig Mann waren es nicht. Aber genug.',battle:f80kampf('Die Ruine am Nordhang',['raubritter','schwarzer','armbruster','soldat'],R(180,240))})},
       {t:'Den Zettel ins Feuer werfen',ende:'vorbei',run:()=>'Nicht jede Gelegenheit ist eine. Die Feder behaltet ihr.'}]}],
  enden:{beute:{titel:'Drei Wagen',text:'Die Beute ist, was Dagna versprochen hat. Auf dem letzten Wagen liegt eine zweite Feder. Sie hat zugesehen.',run:n=>{w48ruhm(3,n);w48waffe(n)},andenken:'Die zweite Feder'},
   vorbei:{titel:'Eine Feder mehr',text:'Die Feder steckt jetzt am Banner.',andenken:null}},
  verloren:'Die Ruine hält. Dagna wird es erfahren und wahrscheinlich lachen.'},

 {id:'wieder_mette',titel:'Wiedersehen: Mette',figuren:['mette'],rueck:'Mette',kurz:true,
  keim:()=>{if(!f92spaeter('kohle',8)||f80Gunst('mette')<1)return false;const d=f80Init().done.find(x=>x.id==='kohle');return!!(d&&(d.fl?d.fl.kloster:(d.wahl||[]).includes('Sie ins nächste Kloster bringen')))},hinweis:()=>'Wer einen Faden zu Ende bringt, sieht manche Gesichter wieder.',
  akte:[{titel:'Ein Bild an der Klostermauer',text:()=>'An einer Klostermauer hängt eine Kohlezeichnung: eure Kompanie, jeder einzelne erkennbar, sogar die Narben. Darunter steht in ungelenker Schrift ein Name: Mette. Eine Schwester sagt, das Mädchen spreche jetzt, aber nur über euch.',
    o:[{t:'Mette besuchen',a:'schutz',g:{mette:1},ende:'besuch',run:n=>{w48band(3,n);return'Sie rennt euch entgegen und bleibt dann einen Schritt vor euch stehen. Dann zeigt sie euch alle Bilder, die sie seither gemalt hat.'}},
       {t:'Das Bild kaufen und weiterziehen',a:'gier',ende:'bild',ok:()=>S.gold>=20,run:n=>{w48gold(-20,n);return'Die Schwester nimmt das Geld fürs Kloster. Das Bild rollt ihr ein und packt es in den Wagen.'}}]}],
  enden:{besuch:{titel:'Bilder',text:'Mette gibt euch ein Bild mit. Es zeigt euch alle am Feuer.',andenken:'Mettes Kohlebild der Kompanie'},
   bild:{titel:'Eingerollt',text:'Das Bild hängt jetzt im Wagen. Wer es ansieht, wird still.',andenken:'Mettes Kohlebild der Kompanie'}}},

 {id:'wieder_odo',titel:'Wiedersehen: Bruder Odo',figuren:['odo'],rueck:'Bruder Odo',kurz:true,
  keim:()=>f92spaeter('prediger',10)&&f80Ende('prediger')!=='offen',hinweis:()=>'Wer einen Faden zu Ende bringt, sieht manche Gesichter wieder.',
  akte:[{titel:'Ein Prediger am Brunnen',text:()=>f80Gunst('odo')>=1?'Am Dorfbrunnen predigt Bruder Odo, ohne Asche auf der Stirn. Als er euch sieht, bricht er mitten im Satz ab und zeigt auf euer Banner: „Und da kommen die, von denen ich euch erzählt habe.“'
      :'Am Dorfbrunnen predigt Bruder Odo. Als er euer Banner sieht, wird er lauter. Die Leute drehen sich nach euch um, und es sind keine freundlichen Blicke.',
    o:[{t:'Zuhören',a:'ehre',g:{odo:1},ende:'predigt',run:n=>{if(f80Gunst('odo')>=1){w48ruhm(2,n);return'Die Leute klatschen. Ein Kind bringt euch Brot.'}w48xp(5,n);return'Ihr bleibt stehen, bis er fertig ist. Danach gehen die Leute auseinander, leiser als vorher.'}},
       {t:'Weiterreiten',ende:'vorbei',run:()=>'Seine Stimme folgt euch bis zum Dorfrand.'}]}],
  enden:{predigt:{titel:'Am Brunnen',text:'Bruder Odo predigt weiter, Dorf um Dorf. Was er über euch sagt, hängt davon ab, was ihr getan habt.',andenken:null},
   vorbei:{titel:'Eine Stimme am Brunnen',text:'Ihr reitet weiter.',andenken:null}}},
);
FAEDEN80.forEach(f=>{if(!WEG_RUECK['f80_'+f.id])WEG_RUECK['f80_'+f.id]=f.rueck});
Object.assign(ANDENKEN80,{
  'Trudes Grenzstein':'Das erste Rasten nach jeder Rückkehr ins Lehen bringt +1 Ruhm. Das Dorf erzählt von euch.',
  'Die zweite Feder':'Im Kampf +5 Moral für alle. Die Raben sehen zu.',
});
const restDay__92_vor=restDay;
function restDay__92(){const r=restDay__92_vor.apply(this,arguments);
  try{const f=S.f80;if(f&&f80Hat('Trudes Grenzstein')&&lehenDa()&&f.trudeWeg!==false){S.renown=(S.renown||0)+1;f.trudeWeg=false}}catch(e){errLog('f92',e&&e.message,'restDay')}return r}
restDay=restDay__92;
/* Wer das Lehen verlässt, bekommt bei der Rückkehr wieder einen Ruhmespunkt von Trudes Dorf. */
const advanceHours__92_vor=advanceHours;
function advanceHours__92(){const r=advanceHours__92_vor.apply(this,arguments);try{if(S.f80&&!lehenDa())S.f80.trudeWeg=true}catch(e){}return r}
advanceHours=advanceHours__92;
