'use strict';
/* Sold und Stahl – Erzählfäden Runde 10 (Teil 98, Reihenfolge zählt)
   Baut auf js/80–97 auf. Neu: eine Schwester, die einem Söldner in den Tross folgt, und Dagna
   Eisenhut, deren Rabenschar von innen verraten wurde (Rückkehr aus „Die Rabenschar“, js/80). */
Object.assign(FIG80,{
  liesl:{name:'Liesl',rolle:'Jüngere Schwester eines Söldners'},
  eike:{name:'Eike Schwarzhand',rolle:'Dagnas Leutnant, der die Rabenschar verkauft hat'},
});

/* Liesl ist eine Frau: Porträt und Pronomen (sexOf, js/04) sollen passen. */
try{FEM.add('Liesl')}catch(e){}
/* ---------- Hilfen ---------- */
/** Der ursprüngliche Held (die Schwester gehört zu genau diesem Söldner). */
const f98start=st=>{if(!st||Array.isArray(st)||!st.fl)return null;if(st.h0==null){const m=f80held(st);st.h0=m?m.id:-1}return st.h0};

FAEDEN80.splice(FAEDEN80.findIndex(f=>f.strang),0,
 {id:'schwester',titel:'Eine Schwester im Tross',figuren:['liesl'],rueck:'Liesl',
  keim:()=>S.day>=20&&S.roster.some(m=>m.lvl>=3&&raceOfBg(m.bg)==='mensch'),hinweis:()=>'Wer lange im Sold steht, wird irgendwann von zu Hause gefunden.',
  heldOk:m=>m.lvl>=3&&raceOfBg(m.bg)==='mensch',
  heldTot:{titel:'Liesl bleibt',vorab:'{held} ist gefallen.',text:'Liesl weint nicht vor der Kompanie. Sie wäscht das Hemd von {held}, legt es zusammen und bleibt im Tross. „Wohin sollte ich auch?“',run:n=>{w48band(3,n)},andenken:'Ein geflicktes Hemd'},
  abbruch:st=>{const h0=f98start(st),L=f80held(st);if(L&&L.id===h0)return null;
    return{titel:'Liesl zieht weiter',vorab:'Liesl sucht im Tross nach dem Gesicht ihres Geschwisters und findet es nicht mehr.',text:'Sie bedankt sich für das Brot, packt ihr Bündel und geht die Straße hinunter, in die Richtung, in die man ihr zeigt. Niemand weiß, ob sie ankommt.',run:n=>{w48xp(4,n)},andenken:null}},
  akte:[
   {titel:'Eine junge Frau am Lagertor',text:st=>{f98start(st);return'Am Rand des Lagers wartet eine junge Frau mit einem Bündel und staubigen Füßen. Sie heißt Liesl und sagt, sie sei die jüngere Schwester von {held}. Drei Wochen ist sie der Kompanie hinterhergelaufen. {held} erkennt sie erst auf den zweiten Blick, dann sehr deutlich.'},
    o:[{t:'Sie in den Tross aufnehmen',a:'schutz',g:{liesl:2},f:{tross:1},run:()=>'Liesl bekommt einen Platz bei den Wagen und am ersten Abend einen Kochlöffel in die Hand. Der Eintopf ist besser als sonst.'},
       {t:'Sie mit etwas Geld nach Hause schicken',a:'ehre',g:{liesl:-1},f:{heim:1},ok:()=>S.gold>=20,run:n=>{w48gold(-20,n);return'Liesl nimmt das Geld und geht nicht. „Nach Hause kann ich nicht“, sagt sie. „Darum bin ich ja hier.“'}},
       {t:'{held} entscheiden lassen',a:'list',g:{liesl:1},f:{entscheidet:1},run:()=>'{held} redet lange mit ihr, abseits der anderen. Dann kommt die Antwort: „Sie bleibt. Bis wir wissen, was los ist.“'}]},
   {titel:'Was Liesl davonlaufen ließ',text:()=>'Nach ein paar Tagen erzählt Liesl, warum sie fort ist: Der Vogt ihres Dorfes wollte sie seinem Neffen geben, und der Neffe hat schon zwei Frauen begraben. Am selben Abend reiten fünf Männer mit dem Wappen des Vogts auf das Lager zu.',
    o:[{t:'Die Männer des Vogts abweisen',a:'schutz',g:{liesl:2},f:{abgewiesen:1},fN:{abgewiesenweg:1},run:()=>({text:'Der Anführer verlangt das Mädchen. {held} antwortet mit gezogener Klinge.',battle:f80kampf('Die Männer des Vogts',['soldat','soldat','armbruster','hauptmann'],R(80,110))})},
       {t:'Dem Vogt eine Ablöse zahlen',a:'ehre',g:{liesl:1},f:{abgeloest:1},ok:()=>S.gold>=50,run:n=>{w48gold(-50,n);return'Der Anführer zählt das Geld und schreibt einen Wisch, auf dem steht, dass der Vogt keinen Anspruch mehr hat. Er schreibt sehr langsam.'}},
       {t:'Liesl zwischen den Wagen verstecken',a:'list',g:{liesl:0},f:{versteckt:1},run:()=>'Die Männer durchsuchen das Lager, finden nichts und reiten fluchend weiter. Liesl kommt erst am Morgen unter den Säcken hervor.'}]},
   {titel:'Ein Platz für Liesl',text:st=>st.fl.abgewiesenweg?'Die Männer des Vogts haben euch zurückgedrängt, aber Liesl haben sie nicht bekommen. {held} hat sie die ganze Zeit hinter sich gehalten.'
      :'Die Gefahr ist vorbei, fürs Erste. Liesl will wissen, was jetzt aus ihr wird.',
    o:[{t:'Sie bleibt im Tross',a:'schutz',g:{liesl:1},ende:'bleibt',run:()=>'Liesl bekommt einen eigenen Wagen, eine Kiste und eine Pfanne. Am Abend riecht das ganze Lager nach Zwiebeln.'},
       {t:'Sie wird Rekrutin',a:'haerte',g:{liesl:1},ende:'rekrutin',zeig:()=>S.roster.length<MAX_ROSTER,run:()=>'„Ich will nicht kochen, ich will kämpfen.“ {held} protestiert und gibt ihr am selben Abend die erste Lektion.'},
       {t:'Sie in eine Stadt mit Arbeit bringen',a:'ehre',ende:'stadt',run:n=>{w48rep(1,n);return'In der nächsten Stadt findet ihr eine Wäscherin, die Hilfe braucht. Liesl winkt, bis ihr hinter dem Tor verschwunden seid.'}}]}],
  enden:{
   bleibt:{titel:'Liesls Eintopf',text:'Im Tross gibt es jetzt jemanden, der fragt, ob man gegessen hat. Die Jüngsten in der Kompanie tun so, als würde sie das nerven.',run:(n,st)=>{const m=f80held(st);if(m)bioAdd(m,'Die jüngere Schwester Liesl zieht seither im Tross mit.');w48band(2,n)},andenken:'Liesls Kochlöffel'},
   rekrutin:{titel:'Eine Schwester in der Reihe',text:'Liesl steht jetzt in der zweiten Reihe, direkt hinter {held}. Wer einen von beiden angreift, bekommt es mit beiden zu tun.',run:(n,st)=>{const r=w48rekrut(n,'bauer');if(r){r.name='Liesl '+String((f80held(st)||{}).name||'').split(' ').slice(1).join(' ');r.name=r.name.trim();delete r.portrait;bioAdd(r,'Folgte dem älteren Geschwister in die Kompanie.')}},andenken:null},
   stadt:{titel:'Hinter dem Stadttor',text:'Ab und zu kommt ein Brief, in krummer Schrift, an {held}. Immer steht darin, dass es ihr gut geht, und immer fragt sie, ob ihr genug esst.',run:(n,st)=>{const m=f80held(st);if(m){gainXp(m,15,n);n.push(m.name+': +15 Erfahrung')}},andenken:'Ein Brief in krummer Schrift'}},
  verloren:'Die Männer des Vogts ziehen ab, aber sie werden wiederkommen, sagt Liesl.'},

 {id:'rabenrecht',titel:'Das Rabenrecht',figuren:['dagna','eike'],rueck:'das Rabenrecht',
  keim:()=>f92spaeter('raben',30)&&f80Init().met.includes('dagna')&&f80Gunst('dagna')>=1&&['bund','achtung','erbe'].includes(f80Ende('raben')),hinweis:()=>'Erst wenn ihr Dagna Eisenhut wohlgesonnen auseinandergegangen seid.',
  akte:[
   {titel:'Eine Feder am Wagen',text:()=>(f80Ende('raben')==='bund'?'Es kommt umgekehrt, als Dagna gesagt hat: Nicht ihr schickt eine Feder, sie kommt selbst. ':'')+'Dagna Eisenhut reitet in euer Lager, das Pferd lahm, der linke Arm in einer Schlinge. „Eike Schwarzhand“, sagt sie, bevor jemand fragt. „Mein Leutnant. Er hat die Rabenschar an einen Vogt verkauft.“ '+(f80Ende('raben')==='erbe'?'„Die paar, die ich neu gesammelt habe, hängen jetzt.“':'„Die Hälfte meiner Leute hängt.“'),
    o:[{t:'Ihr Hilfe zusagen',a:'schutz',g:{dagna:2},f:{hilfe:1},run:()=>'Dagna nickt nur einmal. Dann schläft sie zwölf Stunden am Stück neben dem Feuer.'},
       {t:'Einen Preis für die Hilfe verlangen',a:'gier',g:{dagna:-1},f:{preis:1},run:()=>'„Söldner“, sagt Dagna und lacht zum ersten Mal. „Gut. Ihr bekommt Eikes Anteil. Den hat er nicht mehr lange.“'},
       {t:'Sie verbinden und weiterschicken',a:'wolf',g:{dagna:-2},ende:'nein',run:()=>'Ihr verbindet ihren Arm und gebt ihr ein frisches Pferd. Sie bedankt sich nicht. Sie reitet einfach.'}]},
   {titel:'Eikes Angebot',text:()=>'Zwei Tage später kommt ein Bote mit einem Brief. Eike Schwarzhand weiß, wo Dagna ist. Er bietet sechzig Gold, wenn ihr sie ihm bei der alten Mühle übergebt. „Sie hätte dasselbe mit euch gemacht“, steht darunter.',
    o:[{t:'Zur Mühle reiten, mit Dagna an der Spitze',a:'haerte',g:{dagna:2},f:{muehle:1},fN:{muehleweg:1},run:()=>({text:'Eike wartet mit seinen Leuten an der Mühle. Als er Dagna an eurer Spitze sieht, wird er sehr blass.',battle:f80kampf('Die alte Mühle',['hauptmann','deserteur','deserteur','armbruster'],R(100,140))})},
       {t:'Dagna verkaufen',a:'gier',g:{dagna:-3},ende:'verrat',run:n=>{w48gold(60,n);return'Ihr übergebt sie gefesselt. Dagna sagt kein Wort, nicht zu euch, nicht zu Eike. Nur ihr Blick bleibt euch noch Tage im Nacken.'}},
       {t:'Eike eine Falle stellen',a:'list',g:{dagna:1},f:{falle:1},run:()=>'Ihr schickt einen Strohmann mit Dagnas Mantel zur Mühle. Eike kommt allein, um sich das Gold zu sparen, und läuft direkt in eure Arme.'}]},
   {titel:'Das Rabenrecht',text:st=>st.fl.muehleweg?'Eike ist entkommen, aber seine Leute sind auseinandergelaufen. Dagna sagt, das reiche fürs Erste. Ihr glaubt ihr nicht ganz.'
      :'Eike Schwarzhand kniet im Staub vor der Mühle. Dagna steht über ihm. Nach dem Rabenrecht entscheidet die Hauptfrau. Aber sie sieht euch an.',
    o:[{t:'Dagna entscheiden lassen',a:'ehre',g:{dagna:2},ende:'recht',zeig:st=>!st.fl.muehleweg,run:()=>'Dagna nimmt Eike die Federschnur ab, Feder für Feder, und jagt ihn in Hemd und Hose in den Wald. „Wer keine Feder hat, hat keinen Namen.“'},
       {t:'Ihn dem Vogt ausliefern, der die Raben gehängt hat',a:'list',g:{dagna:-1},ende:'vogt',zeig:st=>!st.fl.muehleweg,run:n=>{w48rep(2,n);return'Der Vogt bekommt den Verräter, ohne zu wissen, dass er dafür eine Rechnung offen hat. Dagna nennt das eine Gemeinheit. Sie grinst dabei.'}},
       {t:'Dagna weiterziehen lassen',a:'schutz',g:{dagna:1},ende:'weiter',run:()=>'Dagna sammelt, was von der Rabenschar übrig ist: vier Leute und ein Pferd. „Das reicht für den Anfang“, sagt sie.'}]}],
  enden:{
   nein:{titel:'Ein frisches Pferd',text:'Dagna Eisenhut ist weg. Ob die Rabenschar noch existiert, erfahrt ihr nicht.',run:n=>{w48xp(4,n)},andenken:null},
   verrat:{titel:'Sechzig Gold für eine Rabenfeder',text:'Ihr habt Dagna verkauft. Die Feder am Banner nehmt ihr ab, bevor jemand fragt.',run:n=>{w48rep(-3,n)},andenken:null},
   recht:{titel:'Das Rabenrecht',text:'Die Rabenschar ist kleiner als früher, aber sie hat wieder eine Hauptfrau und keinen Verräter mehr. Dagna gibt euch die letzte Feder von Eikes Schnur.',run:n=>{w48ruhm(3,n)},andenken:'Eikes letzte Feder'},
   vogt:{titel:'Eine offene Rechnung',text:'Der Vogt hat einen Verräter, und ihr habt einen Vogt, der euch etwas schuldet, ohne es zu wissen.',run:n=>{w48ruhm(2,n);w48gold(30,n)},andenken:null},
   weiter:{titel:'Vier Leute und ein Pferd',text:'Wo die Rabenschar wieder auftaucht, erzählt man euch davon. Immer zuerst.',run:n=>{w48ruhm(2,n);w48band(1,n)},andenken:null}},
  verloren:'Eike behält die Mühle, und Dagna behält ihre Wut.'},
);
FAEDEN80.forEach(f=>{if(!WEG_RUECK['f80_'+f.id])WEG_RUECK['f80_'+f.id]=f.rueck});

/* ---------- Andenken Runde 10 ---------- */
Object.assign(ANDENKEN80,{
  'Liesls Kochlöffel':'Im Tross kocht jemand mit Liebe: Nach jedem Sieg +1 Zusammenhalt für die, die gekämpft haben (höchstens 40).',
});
const finishBattle__98_vor=finishBattle;
function finishBattle__98(outcome){const P=(B&&B.units?B.units.filter(u=>u.side==='p'&&u.ref).map(u=>u.ref):[]);const r=finishBattle__98_vor.apply(this,arguments);
  try{if(S.f80&&outcome==='win'&&f80Hat('Liesls Kochlöffel')&&P.length>1){for(let i=0;i<P.length;i++)for(let j=i+1;j<P.length;j++){const a=P[i],b=P[j];a.rel=a.rel||{};b.rel=b.rel||{};const alt=a.rel[b.id]||0;if(alt<40){const nv=Math.min(40,alt+1);a.rel[b.id]=nv;b.rel[a.id]=nv}}}}catch(e){errLog('f98',e&&e.message,'finishBattle')}return r}
finishBattle=finishBattle__98;
