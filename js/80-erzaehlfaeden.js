'use strict';
/* Sold und Stahl – Erzählfäden: mehrteilige Geschichten aus euren Taten (Teil 80, Reihenfolge zählt) */
/* ================= Erzählfäden ================= */
/* Ein Faden ist eine Geschichte in mehreren Akten mit wiederkehrenden Figuren. Er beginnt erst, wenn die
   Kompanie etwas getan hat, das ihn weckt (Siege, Ruf, Tage auf der Straße). Zwischen den Akten liegen Tage.
   Nichts läuft ab: Ein Faden wartet, bis ihr weiterzieht, und nach einem Kampf wartet er auf euren nächsten
   Sieg. Jede Antwort zählt auf eine Weg-Achse (S.wege, js/48), landet in der Chronik und wird am Lagerfeuer
   besprochen. Figuren merken sich, wie ihr sie behandelt habt (Gunst), und tauchen in anderen Fäden wieder auf.
   Wer drei Fäden zu Ende gebracht hat, merkt, dass sie alle zum selben Mann führen: Das ist der Handlungsstrang,
   und er besteht nur aus dem, was ihr selbst erlebt habt.
   Inhalt weiterer Runden: FAEDEN80 ergänzen (eigene Dateien js/81–89 mit FAEDEN80.push / Object.assign(FIG80)). */
const F80={
  ersterTag:5,         // frühester Tag für den ersten Faden
  pause:[3,6],         // Tage zwischen zwei Akten
  startPause:[4,8],    // Tage, bis nach einem Fadenbeginn ein weiterer beginnen kann
  maxAktiv:2,          // so viele Fäden laufen höchstens gleichzeitig
};
/** Wiederkehrende Figuren. Gunst −3 … +3, sichtbar im Kompanie-Reiter. */
const FIG80={
  ysolde:{name:'Ysolde Harm',rolle:'Pfandleiherin mit Tintenfingern'},
  kunz:{name:'Kunz Krummfinger',rolle:'Hehler, der alles kauft'},
  dagna:{name:'Dagna Eisenhut',rolle:'Hauptfrau der Rabenschar'},
  mette:{name:'Mette',rolle:'Stummes Mädchen mit Kohlestift'},
  odo:{name:'Bruder Odo',rolle:'Prediger mit Asche auf der Stirn'},
  gramfeld:{name:'Velten von Gramfeld',rolle:'Ein Herr, der nie selbst kommt'},
};
const GUNST80=g=>g<=-3?'Todfeind':g<=-1?'misstraut euch':g>=3?'verbündet':g>=1?'gewogen':'kennt euch';
function f80Init(){if(!S.f80)S.f80={aktiv:[],done:[],gunst:{},met:[],next:S.day+2,andenken:[],spuren:[]};const f=S.f80;
  ['aktiv','done','met','andenken','spuren','gefallen','toteNamen'].forEach(k=>{if(!Array.isArray(f[k]))f[k]=[]});if(!f.gunst)f.gunst={};if(typeof f.next!=='number')f.next=S.day+2;return f}
const f80Gunst=k=>(f80Init().gunst[k]||0);
/** Ändert die Gunst einer Figur und meldet, wenn sich ihre Haltung ändert. */
function f80G(k,d,n){const f=f80Init();if(!FIG80[k])return;if(!f.met.includes(k))f.met.push(k);const alt=f.gunst[k]||0,neu=clamp(alt+d,-3,3);f.gunst[k]=neu;
  if(GUNST80(alt)!==GUNST80(neu)||!d)n.push(`${FIG80[k].name}: ${GUNST80(neu)}`);else n.push(`${FIG80[k].name} ${d>0?'denkt besser':'denkt schlechter'} von euch.`)}
const f80Fertig=id=>f80Init().done.some(d=>d.id===id);
const f80Ende=id=>{const d=f80Init().done.find(x=>x.id===id);return d?d.ende:null};
const f80held=st=>S.roster.find(m=>m.id===st.held)||null;
const f80hn=st=>{const m=f80held(st);return m?m.name.split(' ')[0]:(st.heldName||'Euer Bester').split(' ')[0]};
/** Genitiv eines Namens: „Ysoldes“, aber „Windkreis’“ bei Endung auf s, x, z oder ß. */
const gen80=name=>{const s=String(name||'');return /[sxzß]$/i.test(s)?s+'’':s+'s'};
/** true, solange ein Erzählfaden auf dem Bildschirm läuft (für w48rekrut bei vollem Kader). */
let F80_LAUF=false;
const fill80=(s,st)=>String(s).replace(/\{held\}/g,f80hn(st));
const f80kampf=(t,foes,lohn)=>w48kampf(t,foes,lohn);
function f80rekrut(n,bg,zug,name,bio){const m=w48rekrut(n,bg,zug);if(m){if(name){m.name=name;n[n.length-1]=name+' schließt sich der Kompanie an.'}if(bio)bioAdd(m,bio)}return m}
/** Andenken mit Wirkung: Name → Beschreibung (die Wirkung selbst steckt in js/90). */
const ANDENKEN80={};
const f80Hat=name=>f80Init().andenken.some(a=>a.name===name);
function f80andenken(name,n){const f=f80Init();if(f.andenken.some(a=>a.name===name))return;f.andenken.push({name,tag:S.day});n.push('Andenken: '+name)}
/** Eine Spur, die auf den Drahtzieher zeigt. Erst ab zwei Spuren beginnt der Handlungsstrang. */
function f80Spur(id,t,n){const f=f80Init();if(!t||f.spuren.some(x=>x.id===id))return;f.spuren.push({id,t,tag:S.day});f80G('gramfeld',-1,n);n.push('Eine Spur: '+t)}
/** Macht eine Figur zum Erzfeind (js/40). Fällt still weg, wenn das Erzfeind-System fehlt. */
function f80Erzfeind(o,n){try{if(typeof nemCreate!=='function'||!FOES[o.foe])return null;const N=ensureNem();if(N.list.some(x=>x.name===o.name&&x.alive))return null;
  const e=nemCreate({foe:o.foe,kind:'sieg',mood:'groll',rival:o.rival||null,origin:'kompanie'});e.name=o.name;e.title=o.title;e.story=o.story;e.met=1;e.heard=1;e.seen=S.day;e.f80=1;
  n.push(o.name+' ist jetzt euer Erzfeind.');chron(o.name+' schwört der Kompanie Rache.');return e}catch(err){errLog('f80',err&&err.message,'erzfeind');return null}}

/* ---------- Die Fäden ----------
   keim(): ob der Faden geweckt ist; hinweis(): was noch fehlt (für die Vorschau, ohne Frist).
   akte[i]: {titel, text(st), o:[{t, a, g:{figur:Δ}, f:{flag:1}, ok(), zeig(st), run(n,st), ende}]}
   enden[k]: {titel, text, run(n,st), andenken} */
const FAEDEN80=[
 {id:'pfand',titel:'Die Pfandbriefe',figuren:['ysolde','kunz'],rueck:'die Pfandbriefe',
  keim:()=>S.day>=F80.ersterTag,hinweis:()=>'Jemand sucht Leute mit Schwertern.',
  akte:[
   {titel:'Die Frau mit den Tintenfingern',text:()=>'Eine Meile hinter dem Stadttor holt euch eine Frau auf einem Maultier ein, den Mantel voller Straßendreck. Ysolde Harm, Witwe und Pfandleiherin, zieht ein Bündel Briefe aus der Satteltasche. Ein Köhlerweiler im Wald schuldet ihr seit drei Wintern. „Holt mir mein Geld oder das, was sie noch haben. Ein Drittel gehört euch.“',
    o:[{t:'Die Schulden eintreiben',a:'gier',g:{ysolde:1},f:{eintreiben:1},run:n=>{w48gold(40,n);return'Sie zählt euch einen Vorschuss auf den Tisch, Münze für Münze, ohne aufzusehen.'}},
       {t:'Erst die Köhler anhören',a:'schutz',g:{ysolde:0},f:{gehoert:1},run:()=>'Ysolde zuckt die Schultern. „Hört, so viel ihr wollt. Schulden hören nicht zu.“'},
       {t:'Die Briefe an einen Hehler verkaufen',a:'list',g:{kunz:1,ysolde:-1},f:{verkauft:1},run:n=>{w48gold(70,n);return'Ein Mann mit krummen Fingern kauft die Briefe in einer Seitengasse. Er stellt sich als Kunz vor. „Schulden sind die beste Ware. Sie verderben nicht.“'}}]},
   {titel:'Der Köhlerweiler',text:st=>'Zwischen schwarzen Meilern stehen ein paar Hütten. Die Köhler sind mager, die Kinder still. Die Schuld stammt von einem Vater, der im letzten Krieg gefallen ist. Niemand hier hat sie unterschrieben.'+(st.fl.verkauft?' Kunz’ Leute waren schon da. Die einzige Kuh ist fort, und an der Tür klebt noch Wachs von einem fremden Siegel.':''),
    o:[{t:'Nehmen, was da ist',a:'haerte',g:{ysolde:1},f:{genommen:1},zeig:st=>!st.fl.verkauft,run:n=>{w48gold(50,n);w48food(2,n);return'Ein Beutel Kupfer, zwei Schinken, ein Kessel. Eine Frau spuckt vor euch aus, als ihr geht.'}},
       {t:'Die Briefe vor ihren Augen verbrennen',a:'ehre',g:{ysolde:-2},f:{verbrannt:1},zeig:st=>!st.fl.verkauft,run:n=>{w48ruhm(2,n);w48rep(4,n);return'Das Papier rollt sich in der Glut. Ein alter Köhler legt euch die Hand auf die Schulter und sagt nichts.'}},
       {t:'Mit ihnen Kohle zum Markt fahren',a:'schutz',f:{gearbeitet:1},run:n=>{w48xp(10,n);w48gold(25,n);return'Drei Tage Ruß, Karren und schwarze Hände. Der Erlös deckt einen Teil der Schuld, den Rest lasst ihr stehen.'}},
       {t:'Kunz’ Eintreiber stellen',a:'haerte',g:{kunz:-2},f:{kunz_verjagt:1},zeig:st=>!!st.fl.verkauft,run:()=>({text:'Am Waldrand holt ihr Kunz’ Männer ein, die Kuh am Strick. Sie lassen den Strick fallen und ziehen Messer.',battle:f80kampf('Die Eintreiber',['dieb','dieb','deserteur'],R(70,100))})}]},
   {titel:'Wem Ysolde schuldet',text:st=>'Nachts steht Ysolde Harm an eurem Feuer, ohne Laterne. Sie ist bleich. Auch sie schuldet: einem Geldverleiher, den alle nur den Siegellosen nennen, weil seine Briefe kein Wappen tragen. Seine Männer tragen Masken aus weißem Siegelwachs. „Die Köhlerbriefe waren mein letztes Pfand.“'+(st.fl.verbrannt?' Sie sieht euch an, als wüsste sie genau, wo die Briefe geblieben sind.':'')+(st.fl.verkauft?' „Ihr habt meine Briefe an Kunz verkauft, ich weiß es“, sagt sie. „Trotzdem seid ihr die Einzigen mit Schwertern, die ich kenne.“':''),
    o:[{t:'Ihre Gläubiger mit Stahl empfangen',a:'haerte',g:{ysolde:2},ende:'stahl',run:()=>({text:'Am dritten Abend kommen die Wachsmasken in Ysoldes Gasse. Ihr wartet schon.',battle:f80kampf('Die Wachsmasken',['deserteur','deserteur','armbruster'],R(100,140))})},
       {t:'Kunz fragen, was der Siegellose verbirgt',a:'list',g:{kunz:1},ende:'list',zeig:()=>f80Gunst('kunz')>=1,run:n=>{w48gold(80,n);return'Kunz kennt jeden Brief, der in dieser Stadt die Hand wechselt. Für einen Anteil verrät er, welche der Briefe des Siegellosen gefälscht sind.'}},
       {t:'Ihre Schuld aus eigener Tasche begleichen',a:'ehre',g:{ysolde:3},ende:'gnade',ok:()=>S.gold>=150,run:n=>{w48gold(-150,n);return'Ihr legt das Gold auf ihren Tisch. Ysolde zählt es zweimal und weint dabei, was sie selbst am meisten überrascht.'}},
       {t:'Sie ihrem Gläubiger überlassen',a:'wolf',g:{ysolde:-2},ende:'kalt',run:()=>'„Schulden hören nicht zu“, sagt ihr. Sie lacht kurz und geht in die Nacht.'}]}],
  enden:{
   stahl:{titel:'Die Wachsmasken bleiben fern',text:'Ysolde Harm schreibt euch keinen Schuldbrief mehr. Aber in ihrer Stube hängt jetzt ein Zettel mit eurem Banner. Unter einer der zerbrochenen Masken klebte ein Siegel: ein Turm über drei Ähren.',spur:'Die Wachsmasken des Siegellosen trugen ein Siegel mit einem Turm über drei Ähren.',andenken:'Ysoldes Pfandmarke'},
   list:{titel:'Falsche Siegel',text:'Die gefälschten Briefe des Siegellosen gehen in der Stadt herum. Ysolde ist frei, Kunz ist reicher, und irgendwo verliert ein Mann ohne Wappen zum ersten Mal Geld. Auf einem der Briefe steht klein ein Name: Gramfeld.',spur:'Das Geld des Siegellosen, bei dem Ysolde Harm in der Kreide stand, kommt aus Gramfeld.',andenken:'Ein Brief ohne Siegel'},
   gnade:{titel:'Bezahlt',text:'Ysolde Harm schließt die Pfandstube für einen Tag. Am nächsten Morgen hängt ein Schild an der Tür: Für die Kompanie zinslos.',run:n=>{w48ruhm(3,n)},andenken:'Ysoldes Dankesbrief'},
   kalt:{titel:'Die Stube steht leer',text:'Wochen später ist die Pfandstube vernagelt. Niemand weiß, wohin Ysolde gegangen ist. Die Köhler aber erzählen, ihre Briefe seien verschwunden.',run:n=>{w48gold(40,n)},andenken:null}}},

 {id:'raben',titel:'Die Rabenschar',figuren:['dagna'],rueck:'die Rabenschar',
  keim:()=>(S.wins||0)>=4,hinweis:()=>{const f=4-(S.wins||0);return f>0?`Noch ${f} ${f===1?'Sieg':'Siege'}, dann wird man auf euch aufmerksam.`:'Man redet über euch.'},
  akte:[
   {titel:'Fremde Federn',text:()=>'An der Wegkreuzung lagert eine andere Kompanie, schwarze Federn an den Helmen. Ihre Hauptfrau, Dagna Eisenhut, grauhaarig, eine Narbe quer über den Mund, will denselben Geleitauftrag wie ihr. „Einer von uns zieht weiter. Entscheiden wir es wie Söldner.“',
    o:[{t:'Ein Wettstreit: Bogen und Ringen',a:'ehre',g:{dagna:1},f:{wettstreit:1},run:(n,st)=>{const m=f80held(st);if(m){gainXp(m,25,n);n.push(m.name+': +25 Erfahrung')}w48gold(50,n);return`${f80hn(st)} gewinnt das Ringen knapp, die Rabenschar das Schießen. Am Ende teilt Dagna den Lohn und lacht dabei durch die Narbe.`}},
       {t:'Ihr den Auftrag überlassen',a:'schutz',g:{dagna:1},f:{ueberlassen:1},run:()=>'Sie mustert euch lange. „Das merke ich mir.“ Es klingt nicht wie eine Drohung.'},
       {t:'Nachts ihre Pferde losbinden',a:'list',g:{dagna:-2},f:{pferde:1},run:n=>{w48gold(70,n);return'Am Morgen steht die Rabenschar zu Fuß an der Kreuzung. Ihr seid mit dem Kaufmann längst über alle Hügel.'}}]},
   {titel:'Raben am Galgen',text:st=>'An einer Eiche hängen drei Männer mit schwarzen Federn am Helm. Ein Bauer erzählt: Die Rabenschar sei einem Raubritter in den Hinterhalt gelaufen. Dagna lebe noch, mit ein paar Leuten in einem Hohlweg, eingekesselt.'+(st.fl.pferde?' Ohne Pferde konnten sie nicht fliehen. Das sagt der Bauer nicht, aber ihr denkt es alle.':''),
    o:[{t:'Ihnen zu Hilfe kommen',a:'schutz',g:{dagna:2},f:{gerettet:1},fN:{zuspaet:1},run:()=>({text:'Ihr fallt den Häschern in den Rücken. Aus dem Hohlweg antwortet ein heiserer Schlachtruf.',battle:f80kampf('Der Hohlweg',['raubritter','soldat','soldat'],R(110,150))})},
       {t:'Dem Raubritter ihren Unterschlupf verkaufen',a:'gier',g:{dagna:-3},f:{verraten:1},run:n=>{w48gold(120,n);return'Der Raubritter zahlt in Silber und lacht. In der Nacht hört ihr Geschrei aus dem Hohlweg.'}},
       {t:'Abwarten und danach die Toten begraben',a:'ehre',g:{dagna:1},f:{begraben:1},run:n=>{w48xp(6,n);return'Als es still ist, hebt ihr Gräber aus und legt jedem eine Feder auf die Brust. Dagna ist nicht unter den Toten.'}}]},
   {titel:'Die Hauptfrau',text:st=>st.fl.gerettet?'Dagna sitzt an eurem Feuer, den Arm in der Schlinge. Von der Rabenschar sind fünf übrig. „Ich bin zu alt, um neu anzufangen“, sagt sie. „Aber zu wütend, um aufzuhören.“'
      :st.fl.verraten?'Dagna Eisenhut hat überlebt. Sie steht mit neuen Leuten am Weg, eine Schnur voller schwarzer Federn um den Hals. „Für jeden Gehängten eine. Ich habe gut gezählt.“'
      :st.fl.zuspaet?'Ihr seid zurückgeschlagen worden, aber euer Angriff hat den Häschern die Nacht gekostet. Dagna Eisenhut ist im Dunkeln entkommen, allein. Jetzt steht sie an eurem Feuer. „Ihr kamt zu spät“, sagt sie. „Aber ihr kamt.“'
      :'Eine Reiterin holt euch ein: Dagna Eisenhut. Sie hat gehört, wer ihre Toten begraben hat. „Söldner lassen Söldner liegen. Ihr nicht.“',
    o:[{t:'Ihre Leute in die Kompanie aufnehmen',a:'schutz',g:{dagna:1},ende:'erbe',zeig:st=>!!st.fl.gerettet,run:()=>'Dagna gibt euch ihre Hand und ihre zwei besten Leute. Die übrigen gehen heim. Sie selbst reitet nach Süden, um zu sterben, wo es warm ist, sagt sie.'},
       {t:'Gemeinsam die Feste des Raubritters stürmen',a:'haerte',g:{dagna:2},ende:'bund',zeig:st=>!!st.fl.gerettet,run:()=>({text:'Raben und Kompanie, Seite an Seite vor dem Tor.',battle:f80kampf('Die Feste des Raubritters',['raubritter','armbruster','soldat','hauptmann'],R(160,220))})},
       {t:'Sich ihr stellen',a:'haerte',g:{dagna:-1},ende:'feder',zeig:st=>!!st.fl.verraten,run:()=>({text:'Sie zieht ihr Schwert. Ihre neuen Leute tun es ihr nach.',battle:f80kampf('Die Federschnur',['schwarzer','schwarzer','armbruster'],R(120,160))})},
       {t:'Ihr den Blutpreis zahlen',a:'ehre',g:{dagna:2},ende:'suehne',zeig:st=>!!st.fl.verraten,ok:()=>S.gold>=150,run:n=>{w48gold(-150,n);return'Ihr zahlt für jede Feder. Sie nimmt das Gold und sagt lange nichts. Dann reißt sie die Schnur vom Hals.'}},
       {t:'Mit ihr auf die Toten trinken',a:'ehre',g:{dagna:2},ende:'achtung',zeig:st=>!st.fl.gerettet&&!st.fl.verraten,run:n=>{w48band(3,n);return'Ihr trinkt bis tief in die Nacht. Dagna erzählt von jedem der Gehängten, und eure Leute hören zu.'}}]}],
  enden:{
   erbe:{titel:'Das Erbe der Raben',text:'Die Federn bleiben an euren Helmen. Wer die Rabenschar kannte, erkennt sie jetzt an eurem Banner. Beim Abschied sagt Dagna noch, wer den Raubritter bezahlt hat: ein Herr namens Gramfeld.',spur:'Dagna Eisenhut hat euch verraten, wer den Raubritter bezahlte: Velten von Gramfeld.',run:n=>{f80rekrut(n,'soeldner','mutig',null,'Ritt einst mit der Rabenschar unter Dagna Eisenhut.');f80rekrut(n,'jaeger','scharfaeugig',null,'Schoss einst für die Rabenschar unter Dagna Eisenhut.')},andenken:'Eine schwarze Feder'},
   bund:{titel:'Raben und Banner',text:'Die Feste brennt. In der Schreibstube des Raubritters liegen Soldbriefe mit einem Turm über drei Ähren. Dagna Eisenhut zieht weiter, aber sie lässt einen Satz zurück: „Wenn ihr mich braucht, schickt eine Feder.“',spur:'Der Raubritter, der die Rabenschar aufknüpfte, stand im Sold eines Herrn mit einem Turm über drei Ähren im Wappen.',run:n=>{w48ruhm(4,n)},andenken:'Dagnas Federbrief'},
   feder:{titel:'Die Federschnur',text:'Dagna entkommt verwundet. Ihr wisst, dass sie die Federn weiter zählt, und dass sie wiederkommt.',run:(n,st)=>{w48xp(12,n);f80Erzfeind({name:'Dagna Eisenhut',title:'mit der Federschnur',foe:'schwarzer',rival:st.held,story:'Dagna Eisenhut führte die Rabenschar, bis die Kompanie ihren Unterschlupf an einen Raubritter verkaufte. Für jeden Gehängten trägt sie eine schwarze Feder an einer Schnur um den Hals.'},n)},andenken:null},
   suehne:{titel:'Gesühnt',text:'Dagna wirft die Federschnur ins Feuer. „Wir sind quitt. Nicht Freunde. Quitt.“ Aus ihrem Mund ist das viel.',run:n=>{w48ruhm(2,n)},andenken:'Eine angesengte Feder'},
   achtung:{titel:'Unter Söldnern',text:'Dagna Eisenhut reitet bei Sonnenaufgang davon. An eurem Wagen hängt danach eine schwarze Feder, und niemand hat gesehen, wer sie dort befestigt hat.',run:n=>{w48xp(10,n)},andenken:'Eine schwarze Feder'}}},

 {id:'kohle',titel:'Kohlezeichnungen',figuren:['mette'],rueck:'das stumme Mädchen',
  keim:()=>S.day>=12||((S.wege&&(S.wege.schutz||0)+(S.wege.ehre||0))||0)>=4,hinweis:()=>'Taten des Schutzes oder der Ehre wecken ihn früher.',
  akte:[
   {titel:'Der verbrannte Weiler',text:()=>'Vom Weiler stehen nur Schornsteine. In der Asche sitzt ein Mädchen, vielleicht zehn Jahre alt, und zeichnet mit Kohle auf eine Ofentür. Sie spricht nicht. Die Zeichnung zeigt Reiter und auf ihren Mänteln eine Hand mit drei Fingern.',
    o:[{t:'Sie mitnehmen',a:'schutz',g:{mette:2},f:{mit:1},run:()=>'Sie läuft hinter dem Tross her, immer zehn Schritt Abstand. Am Abend nennt einer sie Mette, und sie widerspricht nicht.'},
       {t:'Sie ins nächste Kloster bringen',a:'ehre',g:{mette:1},f:{kloster:1},run:n=>{w48ruhm(1,n);return'Die Schwestern nehmen sie auf. Sie nennen sie Mette. Beim Abschied drückt sie euch ein Stück Kohle in die Hand.'}},
       {t:'Die Ofentür abschlagen und mitnehmen',a:'list',g:{mette:-1},f:{tuer:1},run:()=>'Ihr hebelt die Tür aus den Angeln. Das Mädchen sieht euch zu, dann läuft sie in den Wald.'}]},
   {titel:'Was Mette zeichnet',text:st=>st.fl.mit?'Jeden Abend zeichnet Mette. Eure Söldner, das Feuer, die Pferde. Und immer wieder dieselben Reiter mit der Dreifingerhand, vor einer Mühle mit einem Turm daneben.'
      :st.fl.kloster?'Ein Bote aus dem Kloster sucht euch. Das Mädchen zeichnet nur noch ein Bild, wieder und wieder: eine Mühle mit einem Turm, und davor Reiter mit der Dreifingerhand.'
      :'Ein Händler sieht die Ofentür auf eurem Wagen und wird blass. „Die Dreifinger“, flüstert er. „Brandstifter. Sie arbeiten für einen Herrn, der seine Hände sauber hält. Sie lagern an der Turmmühle.“',
    o:[{t:'Der Spur zur Turmmühle folgen',a:'haerte',f:{spur:1},run:n=>{w48xp(8,n);return'Ihr fragt euch durch, Dorf für Dorf. Eine Turmmühle gibt es nur eine, und dort brennt nachts Licht.'}},
       {t:'Das Zeichen in der Stadt herumzeigen',a:'list',f:{gefragt:1},run:n=>{w48rep(3,n);return'Ein Schreiber erkennt die Hand. Er hat sie auf Quittungen gesehen, die ein Verwalter bezahlt hat. Wessen Verwalter, will er nicht sagen.'}},
       {t:'Mette Zeit lassen',a:'schutz',g:{mette:1},f:{ruhe:1},zeig:st=>!!st.fl.mit,run:n=>{w48band(3,n);return'Ihr fragt nicht. Mette zeichnet weiter, und die Kompanie gewöhnt sich daran, dass jemand zusieht.'}}]},
   {titel:'Die Dreifingerhand',text:st=>'Die Turmmühle steht an einem schwarzen Bach. Pferde im Hof, Mäntel mit der Dreifingerhand auf der Leine.'+(st.fl.mit?' Mette steht neben euch und hält eure Hand so fest, dass es wehtut.':''),
    o:[{t:'Die Mühle stürmen',a:'haerte',ende:'gericht',run:()=>({text:'Die Tür splittert. Drinnen greifen die Reiter nach ihren Waffen.',battle:f80kampf('Die Turmmühle',['deserteur','deserteur','armbruster','hauptmann'],R(130,180))})},
       {t:'Warten, bis ihr Zahlmeister kommt',a:'list',ende:'wahrheit',run:n=>{w48gold(60,n);return'Zwei Nächte liegt ihr im Schilf. Dann kommt ein Mann mit Geldkatze und Siegelring. Ihr nehmt ihm beides ab, bevor er schreien kann. Das Siegel zeigt einen Turm über drei Ähren.'}},
       {t:'Mette entscheiden lassen',a:'schutz',g:{mette:2},ende:'frieden',zeig:st=>!!st.fl.ruhe,run:()=>'Mette nimmt ihre Kohle und zeichnet auf einen Stein: die Mühle, und davor eure Kompanie, die sich umdreht und geht. Dann sagt sie ihr erstes Wort: „Heim.“'}]}],
  enden:{
   gericht:{titel:'Die Mühle steht still',text:'Von den Dreifingern spricht in dieser Gegend bald niemand mehr. Auf einem der Toten findet ihr einen Sold-Brief mit einem Siegel: ein Turm über drei Ähren, das Zeichen derer von Gramfeld.',spur:'Die Reiter mit der Dreifingerhand haben auf Gramfelds Rechnung Weiler angezündet.',run:n=>{w48ruhm(3,n)},andenken:'Ein Mantel mit der Dreifingerhand'},
   wahrheit:{titel:'Der Turm über drei Ähren',text:'Der Siegelring gehört dem Verwalter des Herrn Velten von Gramfeld. Mit diesem Ring in der Tasche wisst ihr, wer die Weiler brennen lässt, und er weiß nicht, dass ihr es wisst.',spur:'Der Zahlmeister der Dreifinger trug den Siegelring von Gramfelds Verwalter.',run:n=>{w48rep(5,n)},andenken:'Der Siegelring des Verwalters'},
   frieden:{titel:'Heim',text:'Mette bleibt beim Tross. Sie zeichnet jeden, der in der Kompanie dient, und wer fällt, bleibt in ihren Bildern. Das Feuer brennt seither ruhiger.',run:n=>{w48band(5,n);w48heal(20,n)},andenken:'Mettes Kohlebild der Kompanie'}}},

 {id:'prediger',titel:'Der Prediger ohne Kirche',figuren:['odo'],rueck:'Bruder Odo',
  keim:()=>S.day>=16,hinweis:()=>{const f=16-S.day;return f>0?'Er ist noch weit weg, aber auf eurer Straße.':'Er predigt schon in der Gegend.'},
  akte:[
   {titel:'Asche auf der Stirn',text:()=>'Auf dem Marktplatz steht ein hagerer Mönch auf einem Fass, die Stirn grau von Asche. „Die Welt brennt aus“, ruft er, „weil Männer für Gold töten!“ Dann zeigt er auf euer Banner. Die Menge dreht sich um.',
    o:[{t:'Ihn ausreden lassen',a:'ehre',g:{odo:1},f:{gehoert:1},run:()=>'Ihr bleibt stehen, bis er fertig ist. Danach kommt er herüber, nennt sich Bruder Odo und fragt, ob er an eurem Feuer schlafen darf.'},
       {t:'Ihn vom Fass stoßen',a:'wolf',g:{odo:-2},f:{gestossen:1},run:n=>{w48band(3,n);return'Er fällt in den Dreck, steht auf und predigt weiter, mit blutiger Lippe. Eure Leute lachen trotzdem.'}},
       {t:'Ihm Gold für die Armen geben',a:'schutz',g:{odo:2},f:{gegeben:1},ok:()=>S.gold>=40,run:n=>{w48gold(-40,n);w48ruhm(1,n);return'Er sieht das Gold an, dann euch. „Blutgeld“, sagt er, und verteilt es trotzdem noch am selben Abend.'}}]},
   {titel:'Das Fieberdorf',text:st=>'In einem Dorf am Moor geht das Fieber um. Bruder Odo ist schon dort und trägt Kranke in die Scheune.'+(st.fl.gestossen?' Er erkennt euch und sagt nichts dazu.':'')+' Der Dorfherr schickt einen Reiter: Er will das Dorf abriegeln und ausbrennen lassen, bevor das Fieber weiterzieht, und er zahlt gut dafür.',
    o:[{t:'Mit Odo die Kranken pflegen',a:'schutz',g:{odo:2},f:{pflege:1},run:n=>{w48xp(10,n);w48rep(4,n);return'Ihr kocht Wasser, schleppt Stroh und hebt Gräber aus. Nach sechs Tagen stirbt niemand mehr.'}},
       {t:'Den Auftrag des Dorfherrn annehmen',a:'haerte',g:{odo:-3},f:{feuer:1},run:n=>{w48gold(120,n);return'Ihr zieht einen Ring um das Dorf. In der Nacht brennen die Dächer. Bruder Odo steht davor, bis ihn jemand wegzieht.'}},
       {t:'Den Dorfherrn zu Heilern überreden',a:'list',g:{odo:1},f:{rede:1},run:n=>{w48rep(3,n);return'Ihr erzählt dem Dorfherrn, dass Feuer das Fieber nur verbreitet. Ob es stimmt, weiß keiner. Er schickt zwei Bader und einen Wagen Essig.'}}]},
   {titel:'Odos Beichte',text:st=>st.fl.feuer?'Bruder Odo steht mitten auf eurem Weg, hinter ihm ein Dutzend Überlebende aus dem Fieberdorf. Er ist unbewaffnet. „Ich habe einmal getan, was ihr getan habt“, sagt er. „Für einen Herrn mit einem Turm im Wappen. Ich bin gekommen, damit ihr seht, wie das aussieht.“'
      :'Am Feuer redet Bruder Odo zum ersten Mal von sich. Er war Söldner, bevor er Mönch wurde. Für einen Herrn mit einem Turm im Wappen hat er einen Weiler angezündet. „Seitdem trage ich die Asche. Sagt mir, Hauptmann: Reicht das?“',
    o:[{t:'Ihm vergeben',a:'ehre',g:{odo:2},ende:'vergebung',zeig:st=>!st.fl.feuer,run:()=>'„Es reicht“, sagt ihr. Odo wischt sich die Asche von der Stirn. Darunter ist die Haut ganz hell.'},
       {t:'Ihn wieder kämpfen lassen',a:'wolf',g:{odo:1},ende:'schwert',zeig:st=>!st.fl.feuer,run:()=>'„Gebete halten keine Klinge auf.“ Odo sieht lange auf das Schwert, das ihr ihm hinhaltet. Dann nimmt er es.'},
       {t:'Sich den Überlebenden stellen',a:'ehre',g:{odo:2},ende:'busse',zeig:st=>!!st.fl.feuer,ok:()=>S.gold>=100,run:n=>{w48gold(-100,n);return'Ihr steigt ab und gebt jedem, was ihr habt. Es ist nicht genug, und alle wissen es. Aber ihr seid geblieben.'}},
       {t:'Ihn beiseite stoßen und weiterziehen',a:'haerte',g:{odo:-1},ende:'asche',zeig:st=>!!st.fl.feuer,run:()=>'Er fällt in den Schlamm. Die Überlebenden weichen zurück. Niemand hält euch auf.'}]}],
  enden:{
   vergebung:{titel:'Ohne Asche',text:'Bruder Odo predigt weiter, aber nicht mehr gegen euch. In den Dörfern sagt er, dass auch Söldner zurückkommen können. Und er nennt einen Namen, den er vorher nie ausgesprochen hat: Gramfeld.',spur:'Bruder Odo hat einst für Velten von Gramfeld gebrannt, und das Fieberdorf gehörte zu Gramfelds Land.',run:n=>{w48ruhm(3,n)},andenken:'Odos Aschenkreuz'},
   schwert:{titel:'Der Mönch mit dem Schwert',text:'Odo zieht mit euch, aber nur bis zum nächsten Kloster. Dort lässt er euch einen jungen Novizen da, der kämpfen will, und geht allein weiter. Zum Abschied nennt er den Herrn, für den er damals gebrannt hat: Gramfeld.',spur:'Bruder Odo hat einst für Velten von Gramfeld gebrannt.',run:n=>{f80rekrut(n,'moench','eisern',null,'Kam als Novize von Bruder Odo zur Kompanie.')},andenken:'Odos Gebetsschnur'},
   busse:{titel:'Was man nicht gutmachen kann',text:'Die Überlebenden gehen. Odo bleibt einen Moment länger und legt euch die Hand auf die Stirn. Als ihr weiterzieht, hat jeder in der Kompanie einen grauen Fleck darauf.',run:n=>{w48band(4,n)},andenken:'Ein Fleck Asche'},
   asche:{titel:'Asche',text:'Hinter euch beginnt Bruder Odo zu singen. Es ist ein Totenlied, und es ist für euch.',run:n=>{w48xp(10,n)},andenken:null}}},

 /* Der Handlungsstrang: Er beginnt erst, wenn drei Fäden fertig sind, und erzählt nur, was ihr erlebt habt. */
 {id:'gramfeld',titel:'Die Rechnung der Straße',figuren:['gramfeld','ysolde','kunz','dagna','mette','odo'],rueck:'Gramfeld',strang:true,
  keim:()=>f80Init().spuren.length>=2,hinweis:()=>{const f=2-f80Init().spuren.length;return f>0?'Manche Geschichten hinterlassen Spuren. Wer genug davon findet, erkennt, wer dahintersteckt.':'Die Fäden laufen zusammen.'},
  akte:[
   {titel:'Fäden laufen zusammen',text:()=>{const z=f80Init().spuren.map(x=>x.t);
      return'Ihr breitet am Feuer aus, was ihr unterwegs gesammelt habt. '+z.join(' ')+' Es ist immer derselbe Name: Velten von Gramfeld. Ein Herr, der nie selbst kommt. Er weiß inzwischen, wer ihm ständig in die Rechnung pfuscht.'},
    o:[{t:'Beweise sammeln',a:'list',g:{gramfeld:-1},f:{beweise:1},run:n=>{w48xp(10,n);return'Ihr schreibt auf, was ihr wisst, und lasst jedes Blatt von einem Zeugen zeichnen. Ein Bündel, das in den falschen Händen gefährlich ist.'}},
       {t:'Alte Bekannte um Hilfe bitten',a:'ehre',f:{rufen:1},run:()=>'Ihr schickt Boten aus. Wer euch etwas schuldet oder euch etwas verdankt, wird davon hören.'},
       {t:'Geradewegs auf seine Burg zu',a:'haerte',g:{gramfeld:-1},f:{direkt:1},run:n=>{w48ruhm(2,n);return'Ihr ändert die Richtung. Von nun an zieht die Kompanie nach Gramfeld, und das spricht sich schneller herum als jeder Bote.'}}]},
   {titel:'Wer an eurer Seite steht',text:st=>{const hilf=[],gegen=[];
      const H={ysolde:'Ysolde Harm schickt einen Beutel und eine Liste: wer in Gramfeld wem was schuldet.',kunz:'Kunz Krummfinger verkauft euch den Wachplan der Burg, zum Freundschaftspreis, sagt er.',dagna:'Dagna Eisenhut reitet heran, eine Handvoll Raben im Rücken. „Ihr habt nach einer Feder geschickt.“',mette:'Mette zeichnet euch die Burg aus dem Gedächtnis. Sie war schon einmal dort.',odo:'Bruder Odo kommt barfuß. Er kennt die Pforte, durch die man ihn damals hinausgelassen hat.'};
      const G={ysolde:'Ysolde Harm hat euren Namen an Gramfelds Verwalter verkauft.',kunz:((S.f80&&S.f80.done||[]).some(d=>d.id==='kunzwette'&&d.ende==='verkauft')?'Kunz Krummfinger lebt noch, trotz der Würfelbrüder. Er hat Gramfeld erzählt, wann ihr kommt.':'Kunz Krummfinger hat Gramfeld erzählt, wann ihr kommt.'),dagna:'Dagna Eisenhut hat sich von Gramfeld anwerben lassen. Ihre Federschnur ist länger geworden.',odo:'Bruder Odo predigt vor Gramfelds Toren gegen euch.'};
      for(const k of Object.keys(H))if(f80Init().met.includes(k)&&f80Gunst(k)>=2)hilf.push(H[k]);
      for(const k of Object.keys(G))if(f80Init().met.includes(k)&&f80Gunst(k)<=-2)gegen.push(G[k]);
      st.fl.helfer=hilf.length;st.fl.gegner=gegen.length;
      return(hilf.length?hilf.join(' '):'Niemand kommt. Was ihr bisher getan habt, hat euch keine Freunde gemacht, die so weit reiten.')+(gegen.length?' Doch nicht jeder ist euch wohlgesonnen. '+gegen.join(' '):'')+(st.fl.rufen&&hilf.length?' Eure Boten haben ihr Ziel gefunden.':'')},
    o:[{t:'Aufbrechen',run:(n,st)=>{if(st.fl.helfer){w48heal(10*st.fl.helfer,n);w48gold(30*st.fl.helfer,n)}return st.fl.helfer?'Die Kompanie zieht los, größer, als sie je war, auch wenn nicht jeder unter eurem Banner marschiert.':'Die Kompanie zieht allein los. Das ist sie gewohnt.'}},
       {t:'Erst die Verräter zur Rede stellen',a:'haerte',f:{gegner:0},zeig:st=>st.fl.gegner>0,run:(n,st)=>{return{text:'Ihr fangt die Boten ab, die euren Weg verraten sollten.',battle:f80kampf('Verräter am Weg',['dieb','deserteur','armbruster'],R(90,130))}}}]},
   {titel:'Gramfelds Halle',text:st=>'Burg Gramfeld liegt auf einem nassen Hügel. Kein Banner weht, keine Wache ruft. In der Halle sitzt Velten von Gramfeld allein an einem langen Tisch, ein kleiner Mann mit sauberen Händen. „Ihr habt mich viel Geld gekostet“, sagt er. „Setzt euch. Wir können das wie Kaufleute regeln.“'+(st.fl.gegner?' Hinter den Säulen bewegen sich Schatten.':''),
    o:[{t:'Die Halle stürmen',a:'haerte',ende:'sturm',run:(n,st)=>({text:'Gramfeld klatscht in die Hände. Seine Leibwache tritt hinter den Säulen hervor.',battle:f80kampf('Gramfelds Halle',['hauptmann','schwarzer','armbruster','soldat'].concat(st&&st.fl&&st.fl.gegner?['schwarzer']:[]),R(220,300))})},
       {t:'Ihn vor seinen Lehnsherren entlarven',a:'list',ende:'entlarvt',zeig:st=>!!st.fl.beweise,run:n=>{w48rep(8,n);return'Ihr legt das Bündel nicht auf seinen Tisch, sondern auf den des Herzogs. Drei Tage später holen Bewaffnete Gramfeld aus seiner Halle. Er sieht euch beim Hinausgehen an, als hätte er sich verrechnet.'}},
       {t:'Seinen Handel annehmen',a:'gier',ende:'handel',run:n=>{w48gold(120,n);try{giveLegendary(n)}catch(e){errLog('f80',e&&e.message,'giveLegendary')}return'Er schiebt euch eine Truhe hin, darin Münzen und ein Erbstück seines Hauses. Ihr nehmt sie. Draußen wartet ihr eine Weile, ob jemand von euren alten Bekannten euch dabei gesehen hat.'}}]}],
  enden:{
   sturm:{titel:'Die Halle brennt',text:'Velten von Gramfeld flieht durch einen Gang, den niemand kannte. Aber seine Burg ist eure Beute, und sein Name ist in dieser Gegend nichts mehr wert. Auf der Straße singt man von der Kompanie, die einen Herrn das Fürchten lehrte, der nie selbst kam. Er wird von euch hören wollen. Und ihr von ihm.',run:(n,st)=>{w48ruhm(8,n);try{giveLegendary(n)}catch(e){errLog('f80',e&&e.message,'giveLegendary')}f80G('gramfeld',-3,n);f80Erzfeind({name:'Velten von Gramfeld',title:'der nun selbst kommt',foe:'raubritter',rival:st.held,story:'Velten von Gramfeld ließ Weiler brennen und Schulden eintreiben, ohne je selbst ein Schwert zu ziehen. Seit die Kompanie seine Halle angezündet hat, bezahlt er Klingen, die nur einen Auftrag haben.'},n)},andenken:'Gramfelds Siegel, zerbrochen'},
   entlarvt:{titel:'Vor dem Herzog',text:'Gramfeld verliert Land, Titel und Turm. Die Weiler werden wieder aufgebaut. Wer daran mitgearbeitet hat, lässt euer Banner über die Tür malen.',run:n=>{w48ruhm(10,n);try{giveLegendary(n)}catch(e){errLog('f80',e&&e.message,'giveLegendary')}w48band(5,n)},andenken:'Das Urteil des Herzogs'},
   handel:{titel:'Wie Kaufleute',text:'Gramfeld bleibt, wo er ist. Ihr seid reicher. Die, die euch geholfen haben, sprechen euren Namen anders aus als früher.',run:n=>{['ysolde','kunz','dagna','mette','odo'].forEach(k=>{if(f80Init().met.includes(k)&&f80Gunst(k)>0)f80G(k,-2,n)})},andenken:'Eine Truhe mit Gramfelds Wappen'}}},
];
/* Lagerfeuer (js/48): Die Söldner reden über Entscheidungen in den Fäden. */
FAEDEN80.forEach(f=>{WEG_RUECK['f80_'+f.id]=f.rueck});

/* ---------- Ablauf ---------- */
const f80Def=id=>FAEDEN80.find(f=>f.id===id);
const f80Wartet=st=>st.wartet==='kampf';
function f80Bereit(){const f=f80Init();return FAEDEN80.filter(d=>!f.done.some(x=>x.id===d.id)&&!f.aktiv.some(x=>x.id===d.id)&&(()=>{try{return d.keim()}catch(e){return false}})())}
function f80Faellig(){const f=f80Init();
  /* Sicherheitsnetz: Ging ein Faden-Kampf verloren, ohne dass das Ergebnis ankam (z. B. Neuladen mitten im Kampf), gilt er nach zwei Tagen als nicht gewonnen. */
  f.aktiv.forEach(st=>{if(st.wartet==='kampf'&&S.day>(st.kampfTag||0)+1&&!(typeof B!=='undefined'&&B&&!B.over)){st.wartet=null;st.ausgang='niederlage';st.tag=S.day}});
  return f.aktiv.find(st=>f80Def(st.id)&&st.tag<=S.day&&!f80Wartet(st))||null}
/** Ist heute ein Akt fällig oder darf ein neuer Faden beginnen? (Nie Pflicht, nichts läuft ab.) */
function f80Due(){if(!S||!S.roster||!S.roster.length)return false;const f=f80Init();f.aktiv=f.aktiv.filter(st=>f80Def(st.id));
  if(f80Faellig())return true;return f.aktiv.length<F80.maxAktiv&&S.day>=f.next&&f80Bereit().length>0}
function f80HeldWahl(def){let r=S.roster.slice().sort((a,b)=>b.lvl-a.lvl);if(def&&def.heldOk){const g=r.filter(m=>{try{return def.heldOk(m)}catch(e){return true}});if(g.length)r=g}return pick(r.slice(0,Math.min(3,r.length)))}
/** Spielt den nächsten fälligen Akt oder beginnt einen neuen Faden. Gibt ggf. einen Kampf zurück. */
function runFaden(){const f=f80Init();let st=f80Faellig();
  if(!st){const b=f80Bereit();if(!b.length)return Promise.resolve(null);const d=b.find(x=>x.strang)||pick(b);const h=f80HeldWahl(d);
    st={id:d.id,akt:0,tag:S.day,fl:{},log:[],held:h?h.id:null,heldName:h?h.name:'',start:S.day};f.aktiv.push(st);f.next=S.day+R(F80.startPause[0],F80.startPause[1])}
  if(!f80held(st)&&st.held!=null){const d=f80Def(st.id);if(d.heldTot&&f.gefallen.includes(st.held))return f80HeldGefallen(st,d);const h=f80HeldWahl(d);if(h){st.held=h.id;st.heldName=h.name}}
  if(!st.ausgang&&st.akt>0){const d=f80Def(st.id);if(d&&d.abbruch){const e=d.abbruch(st);if(e)return f80Abbruch(st,d,e)}}
  if(st.ausgang)return f80Nachkampf(st);
  return f80Show(st)}
function f80KopfHTML(def){const f=f80Init();return def.figuren.filter(k=>f.met.includes(k)).map(k=>{const g=f80Gunst(k);return`<span class="chip f80-g ${g>0?'gut':g<0?'boese':''}">${esc(FIG80[k].name)}: ${esc(GUNST80(g))}</span>`}).join('')}
/** Wendet ein Ende an und gibt das HTML dafür zurück. */
function f80Beenden(st,def,ek,n,eigen){const f=f80Init(),e0=eigen||def.enden[ek]||{titel:'Ausgang offen',text:'Die Geschichte verläuft sich auf der Straße.'},e=Object.assign({},e0,{titel:fill80(e0.titel,st)});
  try{if(e.run)e.run(n,st)}catch(err){errLog('f80',err&&err.message,'ende '+def.id)}
  if(e.spur)f80Spur(def.id+':'+ek,e.spur,n);
  if(e.andenken)f80andenken(e.andenken,n);
  f.aktiv=f.aktiv.filter(x=>x!==st);f.done.push({id:def.id,ende:ek,titel:e.titel,tag:S.day,held:st.heldName,wahl:st.log.map(x=>x.t),fl:Object.assign({},st.fl)});
  const h=f80held(st);if(h)bioAdd(h,def.titel+': '+e.titel+'.');
  chron(def.titel+', Ende: '+e.titel);
  let html=`<div class="saga-end"><span class="label">Ende des Fadens · ${esc(e.titel)}</span><p>${esc(fill80(e.text,st))}</p></div>`;
  if(!def.strang&&!f.done.some(d=>d.id==='gramfeld')&&!f.aktiv.some(d=>d.id==='gramfeld')&&f.spuren.length===2&&e.spur)html+='<p class="hint">Zwei Spuren, ein Name. Ihr werdet bald merken, was das bedeutet.</p>';
  return html}
function f80Ergebnis(def,titel,r,n,o,extra,weiter,battle,res){
  const achse=o&&o.a?`<p class="weg-ruf">Das spricht sich herum. Ruf: <b>${esc(WEG_ACHSE[o.a])}</b></p>`:'';
  showOverlay(`<div class="weg48 f80"><span class="label">${esc(def.titel)}</span><h2>${esc(titel)}</h2><p>${esc(r)}</p>${n.length?`<ul>${n.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:''}${achse}${extra||''}${weiter?`<p class="hint">${esc(weiter)}</p>`:''}<button class="primary" id="f80-ok">${battle?'Zum Kampf':'Weiter'}</button></div>`);
  $('f80-ok').onclick=()=>{closeOverlay();renderPurse();res(battle)}}
/** Markiert einen Kampf als Faden-Kampf. */
function f80KampfMerken(st,def,battle,oi,ende){battle.f80={id:def.id};st.wartet='kampf';st.kampfTag=S.day;st.kampfO=oi;st.kampfAkt=st.akt;st.endeOffen=ende||null}
function f80Show(st){const def=f80Def(st.id),akt=def.akte[st.akt];
  return new Promise(res=>{
    const text=fill80(akt.text(st),st);const opts=akt.o.map((o,i)=>({o,i})).filter(x=>!x.o.zeig||x.o.zeig(st));
    const label=def.kurz?`Wiedersehen · ${def.titel.replace(/^Wiedersehen: /,'')}`:`${def.strang?'Handlungsstrang':'Erzählfaden'} · ${def.titel} · Akt ${st.akt+1} von ${def.akte.length}`;
    showOverlay(`<div class="weg48 f80"><span class="label">${esc(label)} · Tag ${S.day}</span><h2>${esc(akt.titel)}</h2><div class="f80-figs">${f80KopfHTML(def)}</div><p>${esc(text)}</p><div class="list">${opts.map(x=>`<button data-f80="${x.i}" ${x.o.ok&&!x.o.ok()?'disabled':''}>${esc(fill80(x.o.t,st))}${x.o.ok&&!x.o.ok()&&/gold/i.test(String(x.o.ok))?' <small>(zu wenig Gold)</small>':''}</button>`).join('')}</div></div>`);
    $('overlay-root').querySelectorAll('button[data-f80]').forEach(b=>b.onclick=()=>{
      const oi=+b.dataset.f80,o=akt.o[oi],n=[];let r,battle=null;
      try{r=o.run(n,st)}catch(e){errLog('f80',e&&e.message,def.id+' Akt '+(st.akt+1));r='Es kommt anders als gedacht.'}
      if(r&&typeof r==='object'){battle=r.battle||null;r=r.text}
      r=fill80(r||'',st);
      /* Gunst und Ruf zählen sofort (ihr habt euch entschieden), Flaggen eines Kampfes erst nach dem Sieg. */
      try{for(const[k,d]of Object.entries(o.g||{}))f80G(k,d,n);if(o.a)wegTat(o.a,2,'f80_'+def.id);if(!battle)Object.assign(st.fl,o.f||{})}catch(e){errLog('f80',e&&e.message,'folgen '+def.id)}
      st.log.push({akt:st.akt,t:fill80(o.t,st),tag:S.day});
      const fertig=o.ende||st.akt+1>=def.akte.length,ek=o.ende||Object.keys(def.enden)[0];
      let extra='',weiter='';
      if(battle){f80KampfMerken(st,def,battle,oi,fertig?ek:null);weiter=fertig?'Wie diese Geschichte endet, entscheidet der Kampf.':'Wie es weitergeht, entscheidet der Kampf.'}
      else if(fertig)extra=f80Beenden(st,def,ek,n);
      else{st.akt++;st.tag=S.day+R(F80.pause[0],F80.pause[1]);weiter='Der Faden geht in ein paar Tagen weiter. Er wartet auf euch.'}
      chron(def.titel+': '+r);save();
      f80Ergebnis(def,fill80(o.t,st),r,n,o,extra,weiter,battle,res)});
  })}
/** Nach einem Faden-Kampf: Sieg führt die Geschichte fort, Niederlage lässt die Wahl, es erneut zu versuchen. */
function f80Nachkampf(st){const def=f80Def(st.id),akt=def.akte[st.kampfAkt!=null?st.kampfAkt:st.akt],o=akt.o[st.kampfO]||{};
  return new Promise(res=>{const n=[];const aus=st.ausgang;st.ausgang=null;
    if(aus==='sieg'){Object.assign(st.fl,o.f||{});let extra='',r=def.sieg&&def.sieg[st.endeOffen]||'Der Kampf ist geschlagen. Die Kompanie steht noch, und die Geschichte geht weiter.';
      if(st.endeOffen){extra=f80Beenden(st,def,st.endeOffen,n);r='Der Kampf ist entschieden.'}
      else{st.akt=st.kampfAkt+1;st.tag=S.day}
      st.endeOffen=null;save();
      if(!extra){f80Show(st).then(res);return}
      return f80Ergebnis(def,fill80(o.t||def.titel,st),r,n,null,extra,'',null,res)}
    /* Niederlage */
    showOverlay(`<div class="weg48 f80"><span class="label">${esc(def.titel)} · nach dem Kampf</span><h2>Zurückgeschlagen</h2><p>${esc('Ihr seid zurückgeschlagen worden. Die Geschichte ist noch nicht vorbei, wenn ihr es nicht wollt.')}</p><div class="list"><button data-f80n="nochmal">Noch einmal antreten</button><button data-f80n="lassen">Es dabei belassen</button></div></div>`);
    $('overlay-root').querySelectorAll('button[data-f80n]').forEach(b=>b.onclick=()=>{
      if(b.dataset.f80n==='nochmal'){let r;try{r=o.run(n,st)}catch(e){r=null}const bt=r&&typeof r==='object'&&r.battle;
        if(bt){f80KampfMerken(st,def,bt,st.kampfO,st.endeOffen);save();return f80Ergebnis(def,fill80(o.t,st),fill80(r.text||'',st),n,null,'','Diesmal seid ihr vorbereitet.',bt,res)}}
      Object.assign(st.fl,o.fN||{});let extra='',r='Ihr lasst es gut sein. Nicht jede Geschichte geht so aus, wie man sie beginnt.';
      if(st.endeOffen){st.endeOffen=null;extra=f80Beenden(st,def,'offen',n,{titel:'Unentschieden',text:def.verloren||'Was ihr begonnen habt, bringen andere zu Ende. Die Straße erzählt es ohne euch weiter.'})}
      else{st.akt=st.kampfAkt+1;st.tag=S.day+R(F80.pause[0],F80.pause[1])}
      chron(def.titel+': '+r);save();f80Ergebnis(def,'Es dabei belassen',r,n,null,extra,extra?'':'Der Faden geht in ein paar Tagen weiter.',null,res)});
  })}
/** def.abbruch(st) liefert ein eigenes Ende, wenn die Geschichte ihre Grundlage verloren hat (z. B. ein Erzfeind ist tot). */
function f80Abbruch(st,def,e){return new Promise(res=>{const n=[];st.wartet=null;st.ausgang=null;st.endeOffen=null;
  const extra=f80Beenden(st,def,'abbruch',n,e);save();
  f80Ergebnis(def,fill80(e.titel,st),fill80(e.vorab||'Die Geschichte endet, bevor sie zu Ende erzählt ist.',st),n,null,extra,'',null,res)})}
/** Fäden mit persönlicher Bindung (def.heldTot) enden eigen, wenn ihr Held nicht mehr in der Kompanie ist. */
function f80HeldGefallen(st,def){return new Promise(res=>{const n=[];st.wartet=null;st.ausgang=null;st.endeOffen=null;
  const extra=f80Beenden(st,def,'heldtot',n,def.heldTot);save();
  f80Ergebnis(def,fill80(def.heldTot.titel,st),fill80(def.heldTot.vorab||'Die Geschichte hat ihren Menschen verloren.',st),n,null,extra,'',null,res)})}
/** Ergebnis eines Faden-Kampfes festhalten (aus finishBattle, im Test direkt). */
function f80KampfEnde(c,outcome){if(!c||!c.f80)return;const st=f80Init().aktiv.find(x=>x.id===c.f80.id&&x.wartet==='kampf');if(!st)return;
  st.wartet=null;st.ausgang=outcome==='win'?'sieg':'niederlage';st.tag=S.day}
const finishBattle__80_vor=finishBattle;
function finishBattle__80(outcome){let note='';const vor=(S.roster||[]).map(m=>m.id),vorN=(S.roster||[]).map(m=>({id:m.id,name:m.name,sex:sexOf(m),volk:raceOfBg(m.bg)}));try{if(B&&!B.over&&B.contract&&B.contract.f80){f80KampfEnde(B.contract,outcome);const d=f80Def(B.contract.f80.id);
    if(d)note=`Erzählfaden „${d.titel}“: `+(outcome==='win'?'Das spricht sich herum. Wie es ausgeht, erfahrt ihr gleich auf der nächsten Reise.':'Diesmal nicht. Auf der nächsten Reise könnt ihr entscheiden, ob ihr es noch einmal versucht.')}}catch(e){errLog('f80',e&&e.message,'finishBattle')}
  const r=finishBattle__80_vor.apply(this,arguments);
  try{if(S.f80){const f=f80Init(),noch=new Set(S.roster.map(m=>m.id));vor.forEach(id=>{if(!noch.has(id))f.gefallen.push(id)});if(f.gefallen.length>60)f.gefallen.splice(0,f.gefallen.length-60);vorN.forEach(x=>{if(!noch.has(x.id))f.toteNamen.push({name:x.name,sex:x.sex,volk:x.volk,tag:S.day})});if(f.toteNamen.length>30)f.toteNamen.splice(0,f.toteNamen.length-30)}}catch(e){errLog('f80',e&&e.message,'gefallen')}
  if(note)try{const h=document.querySelector('#overlay-root h2');if(h)h.insertAdjacentHTML('afterend',`<p class="hint f80-kb">${esc(note)}</p>`)}catch(e){}
  return r}
finishBattle=finishBattle__80;
/* Einhängen: Nachklänge (js/48) behalten Vorrang, dann Fäden, dann die Saga (js/13). Kein Anteil an runEvent. */
const sagaDue__80_vor=sagaDue;
function sagaDue__80(){let d=false;try{d=f80Due()}catch(e){errLog('f80',e&&e.message,'sagaDue')}return d||sagaDue__80_vor.apply(this,arguments)}
sagaDue=sagaDue__80;
const runSaga__80_vor=runSaga;
function runSaga__80(){let fall=false;try{fall=!nachDue()&&f80Due()}catch(e){errLog('f80',e&&e.message,'runSaga')}
  if(fall){if(S.saga&&S.saga.next<=S.day)S.saga.next=S.day+1;F80_LAUF=true;let p;try{p=runFaden()}catch(e){F80_LAUF=false;throw e}Promise.resolve(p).then(()=>{F80_LAUF=false},()=>{F80_LAUF=false});return p}return runSaga__80_vor.apply(this,arguments)}
runSaga=runSaga__80;

/* ---------- Kompanie-Reiter: Erzählfäden ---------- */
function f80Section(){const f=f80Init();
  const aktiv=f.aktiv.map(st=>{const d=f80Def(st.id);if(!d)return'';const tage=st.tag-S.day;
    const wann=f80Wartet(st)?'wartet auf den Ausgang des Kampfes':st.ausgang?'geht auf der nächsten Reise weiter':tage>0?`geht in etwa ${tage} ${tage===1?'Tag':'Tagen'} unterwegs weiter`:'geht auf der nächsten Reise weiter';
    const letzt=st.log.length?`<p class="muted">Zuletzt: ${esc(st.log[st.log.length-1].t)}</p>`:'';
    return`<div class="card f80-k ${d.strang?'strang':''}"><span class="label">${d.strang?'Handlungsstrang':'Faden'} · Akt ${st.akt+1} von ${d.akte.length}</span><h3>${esc(d.titel)}</h3><div class="f80-pips">${d.akte.map((_,i)=>`<i class="${i<st.akt?'voll':i===st.akt?'jetzt':''}"></i>`).join('')}</div>${letzt}<p class="hint">${esc(wann)}</p></div>`}).join('');
  const bereit=FAEDEN80.filter(d=>!f.done.some(x=>x.id===d.id)&&!f.aktiv.some(x=>x.id===d.id));
  const keim=bereit.slice(0,3).map(d=>{let ok=false,h='';try{ok=d.keim();h=d.hinweis()}catch(e){}return`<li><b>${ok?esc(d.titel):'Ein ungeschriebener Faden'}</b>: ${esc(ok?'bereit, beginnt unterwegs.':h)}</li>`}).join('');
  const done=f.done.map(x=>{const d=f80Def(x.id);return`<li><b>${esc(d?d.titel:x.id)}</b>: ${esc(x.titel)} <span class="muted">(Tag ${x.tag})</span></li>`}).join('');
  const figs=f.met.map(k=>{const g=f80Gunst(k);return`<span class="chip f80-g ${g>0?'gut':g<0?'boese':''}" title="${esc(FIG80[k].rolle)}">${esc(FIG80[k].name)}: ${esc(GUNST80(g))}</span>`}).join('');
  const and=f.andenken.map(a=>{const w=ANDENKEN80[a.name];return`<span class="chip ${w?'f80-wirkt':''}" title="${esc(w||'Eine Erinnerung.')}">${esc(a.name)}</span>`}).join('')+f.andenken.filter(a=>ANDENKEN80[a.name]).map(a=>`<p class="muted f80-wtxt">${esc(a.name)}: ${esc(ANDENKEN80[a.name])}</p>`).join('');
  if(!aktiv&&!done&&!figs)return`<section class="sec f80s"><div class="sec-head"><h2>Erzählfäden</h2></div><p class="muted">Noch erzählt niemand von euch. Geschichten beginnen unterwegs, wenn die Kompanie etwas getan hat, das sie weckt.</p>${keim?`<ul class="f80-keim">${keim}</ul>`:''}</section>`;
  return`<section class="sec f80s"><div class="sec-head"><h2>Erzählfäden</h2><span class="muted">${f.done.filter(x=>{const d=f80Def(x.id);return d&&!d.kurz}).length} von ${FAEDEN80.filter(d=>!d.kurz).length} Fäden erzählt</span></div>${aktiv}
   ${figs?`<h4>Gesichter der Straße</h4><div class="injs">${figs}</div>`:''}
   ${keim?`<h4>Was in der Luft liegt</h4><ul class="f80-keim">${keim}</ul>`:''}
   ${done?`<details class="gk-alt"><summary>Erzählte Fäden (${f.done.length})</summary><ul>${done}</ul></details>`:''}
   ${and?`<h4>Andenken</h4><div class="injs">${and}</div>`:''}</section>`}
const renderCamp__80_vor=renderCamp;
function renderCamp__80(){const r=renderCamp__80_vor.apply(this,arguments);
  try{if(campTab==='kompanie'&&S&&S.roster.length){const pane=document.querySelector('#view-camp .tab-pane');if(pane&&!pane.querySelector('.f80s')){const nach=pane.querySelector('section.feuer48')||pane.querySelector('section.sec');if(nach)nach.insertAdjacentHTML('afterend',f80Section())}}}catch(e){errLog('f80',e&&e.message,'renderCamp')}return r}
renderCamp=renderCamp__80;
(function(){const st=document.createElement('style');st.textContent=`
.f80 .f80-figs{display:flex;flex-wrap:wrap;gap:.3rem;margin:.2rem 0 .4rem}.f80-g.gut{border-color:#6a8a54;color:#b9d79f}.f80-g.boese{border-color:#a8452e;color:#f0a08a}
.f80s .f80-k{margin:.5rem 0;border-left:3px solid #c27a2c}.f80s .f80-k.strang{border-left-color:#e2b04a;box-shadow:inset 0 0 0 1px #4a3520}.f80s h3{margin:.1rem 0}.f80s h4{margin:.7rem 0 .3rem;color:#d9b37a}
.f80-pips{display:flex;gap:4px;margin:.3rem 0}.f80-pips i{width:22px;height:6px;border-radius:3px;background:#2a211d;border:1px solid #40322c}.f80-pips i.voll{background:#c27a2c}.f80-pips i.jetzt{background:#f0a64a;box-shadow:0 0 6px #f0a64a88}
.f80-wirkt{border-color:#c27a2c;color:#f0c58a}.f80-wtxt{font-size:.82rem;margin:.15rem 0}
.f80-keim{margin:.2rem 0 .2rem 1rem;padding:0}.f80-keim li{margin:.15rem 0;font-size:.9rem}`;document.head.appendChild(st)})();
/* Volle Kompanie: In Erzählfäden gibt es statt stiller 60 Gold einen ehrlichen Hinweis (js/48 bleibt sonst unverändert). */
const w48rekrut__80_vor=w48rekrut;
function w48rekrut__80(n,bg,zug){if(F80_LAUF&&S.roster.length>=MAX_ROSTER){n.push('Kein Platz in der Reihe: Der Neuzugang zieht im Tross mit und hilft, wo er kann.');return false}return w48rekrut__80_vor.apply(this,arguments)}
w48rekrut=w48rekrut__80;
