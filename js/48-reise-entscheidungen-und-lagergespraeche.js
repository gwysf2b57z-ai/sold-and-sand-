'use strict';
/* Sold und Stahl – Reise-Entscheidungen mit Nachklang und Gespräche am Lagerfeuer (Teil 48, Reihenfolge zählt) */
/* ================= Reise-Entscheidungen ================= */
/* Unterwegs: kurze Szenen mit 2–3 Antworten. Manche Antworten haben einen Nachklang, der Tage später
   als eigene Szene auftaucht. Jede Antwort zählt auf eine Spielweise-Achse (S.wege), die das Feldzugs-Ende
   (js/47) mitliest: schutz, haerte, gier, ehre, wolf, list. S.wegeLog hält jede Entscheidung fest. */
const WEG48={
  anteil:.55,          // Anteil der Reise-Ereignisse, die eine Weg-Entscheidung statt eines alten Ereignisses sind
  nachTage:[2,5],      // Nachklang frühestens/spätestens nach so vielen Tagen
  gespraechChance:.4,  // Chance je Reisetag auf ein Gespräch am Lagerfeuer
  gespraecheMax:14,    // so viele Gespräche bleiben in Erinnerung
};
const WEG_ACHSE={schutz:'Beschützer',haerte:'Schlächter',gier:'Lohnschwerter',ehre:'Ehrenleute',wolf:'Wölfe',list:'Füchse'};
/** Sorgt dafür, dass alte Spielstände die neuen Felder haben. */
function weg48Init(){if(!S.wege)S.wege={schutz:0,haerte:0,gier:0,ehre:0,wolf:0,list:0};if(!S.wegeLog)S.wegeLog=[];if(!S.wegNach)S.wegNach=[];if(!S.wegDone)S.wegDone=[];if(!S.feuer)S.feuer={log:[],neu:0}}
/** Zählt eine Entscheidung auf eine Achse. */
function wegTat(achse,n,id){weg48Init();if(!WEG_ACHSE[achse])return;S.wege[achse]=(S.wege[achse]||0)+(n||1);S.wegeLog.push({tag:S.day,id,achse});if(S.wegeLog.length>80)S.wegeLog.splice(0,S.wegeLog.length-80)}
const w48town=()=>{try{return nearestTown()}catch(e){return null}};
const w48rep=(d,n)=>{const T=w48town();if(T)changeRep(T.faction,d,n)};
const w48heal=(v,n)=>{S.roster.forEach(m=>m.hp=Math.min(eff(m).hpMax,m.hp+v));n.push('Alle: +'+v+' Leben')};
const w48xp=(v,n)=>{const ups=[];S.roster.forEach(m=>gainXp(m,v,ups));n.push('Alle: +'+v+' Erfahrung');ups.forEach(u=>n.push(u))};
const w48gold=(v,n)=>{S.gold+=v;n.push((v>0?'+':'')+v+' Gold')};
const w48food=(v,n)=>{S.food=Math.max(0,(S.food||0)+v);n.push((v>0?'+':'')+v+' Proviant')};
const w48item=(n)=>{const k=pick(Object.keys(TRINKETS));S.stash.push({t:'t',k});n.push('Fund: '+TRINKETS[k].name)};
const w48waffe=(n,ks)=>{const k=pick(ks||['beil','speer','schild','hammer','armbrust','bogen']);S.stash.push({t:'w',k,q:1});n.push('Beute: '+WEAPONS[k].name)};
const w48ruhm=(v,n)=>{S.renown=(S.renown||0)+v;n.push('Ruhm +'+v)};
const w48ruhe=(n)=>{let k=0;(S.bands||[]).forEach(b=>{if(!b.crisis&&!b.war&&hdist(b.c,b.r,S.party.c,S.party.r)<=12){b.cool=Math.max(b.cool||0,18);k++}});n.push(k?'Banden in der Nähe halten Abstand.':'Die Gegend ist ruhig.')};
const w48best=()=>S.roster.slice().sort((a,b)=>b.lvl-a.lvl||eff(b).ms-eff(a).ms)[0];
const w48kampf=(title,foes,reward)=>({event:true,title,place:'',reward,foes,biome:wtile(S.party.c,S.party.r).t});
function w48rekrut(n,bg,zug){if(S.roster.length>=MAX_ROSTER){w48gold(60,n);return false}
  const m=makeMerc(bg);if(zug&&!m.traits.includes(zug)){const pair=TRAIT_PAIRS.find(p=>p.includes(zug));m.traits=m.traits.filter(t=>!(pair&&pair.includes(t)));m.traits.unshift(zug);m.traits=m.traits.slice(0,2)}
  m.deployed=S.roster.filter(x=>x.deployed).length<MAX_DEP;S.roster.push(m);n.push(m.name+' schließt sich der Kompanie an.');return m}

/* Szenen. o: Antworten mit a (Achse), run(n,ctx) → Text oder {text,battle}, nach: Nachklang-ID. */
const WEGE=[
 {id:'fluechtlinge',title:'Flüchtlinge auf der Straße',text:()=>'Ein Zug aus Karren und Kindern schiebt sich durch den Schlamm. Hinter ihnen brennt ein Dorf. Eine Frau mit verbundener Hand fragt, ob ihr sie bis zur nächsten Furt geleitet.',
  o:[{t:'Geleiten',a:'schutz',nach:'fl_junge',run:n=>{w48rep(5,n);return'Ihr lauft einen halben Tag an ihrer Seite. Niemand wagt sich heran.'}},
     {t:'Proviant teilen',a:'ehre',nach:'fl_kraeuter',ok:()=>(S.food||0)>=2,run:n=>{w48food(-2,n);return'Brot wechselt die Hände. Eine Alte drückt euch ein Bündel Kräuter in die Hand und sagt, ihr werdet es brauchen.'}},
     {t:'Wegezoll verlangen',a:'gier',nach:'fl_geruecht',run:n=>{w48gold(R(30,55),n);return'Sie zahlen, was sie haben. Niemand sieht euch dabei an.'}}]},
 {id:'bandit',title:'Ein Verwundeter am Graben',text:()=>'Ein Bandit liegt mit durchschossenem Bein im Graben. Seine Kumpane haben ihn zurückgelassen. Er hebt die Hände und bittet um sein Leben.',
  o:[{t:'Gnade zeigen und verbinden',a:'ehre',nach:'bandit_dank',run:n=>'Er stammelt Dank und humpelt davon. „Ich vergesse das nicht“, ruft er über die Schulter.'},
     {t:'Kurzen Prozess machen',a:'haerte',nach:'bandit_furcht',run:n=>{w48xp(8,n);return'Ein Hieb, dann ist es still. Ihr lasst ihn als Zeichen am Weg liegen.'}},
     {t:'Ausfragen, dann laufen lassen',a:'list',nach:'bandit_versteck',run:n=>'Er redet schnell: von einem Versteck, einer hohlen Eiche, einer Kiste. Ob es stimmt, wird sich zeigen.'}]},
 {id:'brunnen',title:'Der faule Brunnen',text:()=>'Im Dorf stinkt der Brunnen nach Tod. Jemand hat ein Aas hineingeworfen. Die Ältesten wissen nicht weiter, und das Vieh brüllt vor Durst.',
  o:[{t:'Den Brunnen reinigen',a:'schutz',nach:'brunnen_fest',run:n=>{w48xp(12,n);return'Zwei Mann am Seil, der Rest schöpft. Am Abend ist das Wasser klar.'}},
     {t:'Den Täter suchen und stellen',a:'haerte',nach:'brunnen_kopf',run:n=>({text:'Die Spur führt zu ein paar Strauchdieben, die das Dorf mürbe machen wollten. Sie warten schon.',battle:w48kampf('Die Brunnenvergifter',['dieb','dieb','wilderer'],R(70,110))})},
     {t:'Wasser aus euren Fässern verkaufen',a:'gier',nach:'brunnen_haendler',run:n=>{w48gold(R(40,70),n);return'Ein Becher für einen Groschen. Die Leute zahlen, weil sie müssen.'}}]},
 {id:'ritter',title:'Eine Forderung',text:()=>{const m=w48best();EV48.ctx={m};return`Ein junger Ritter auf einem viel zu schönen Pferd versperrt die Straße. Er fordert den Besten eurer Kompanie zum Zweikampf. Alle Blicke gehen zu ${m?m.name:'eurem Besten'}.`},
  o:[{t:'Die Forderung annehmen',a:'ehre',nach:'ritter_freund',run:(n,c)=>{const m=c.m;if(m){gainXp(m,35,n);n.push(m.name+': +35 Erfahrung');bioAdd(m,'Bestand einen Zweikampf gegen einen jungen Ritter.')}return(m?m.name:'Euer Bester')+' wirft ihn zweimal in den Staub. Beim dritten Mal lacht der Ritter und reicht die Hand.'}},
     {t:'Ihn auslachen und vorbeiziehen',a:'wolf',nach:'ritter_rache',run:n=>{w48band(4,n);return'Die ganze Kompanie johlt. Der Ritter wird rot bis unter den Helm.'}},
     {t:'Gold für den Kampf verlangen',a:'gier',run:(n,c)=>{w48gold(40,n);if(c.m){gainXp(c.m,20,n);n.push(c.m.name+': +20 Erfahrung')}return'Er zahlt vorab, verliert, und zahlt noch einmal für den Rückweg.'}}]},
 {id:'gefangene',title:'Der Gefangenenwagen',text:()=>{const T=w48town();EV48.ctx={T};return`Ein Käfigwagen mit dem Wappen von ${T?house(T.faction).name:'einem Adelshaus'}. Ein junger Kerl rüttelt an den Stäben: Er habe nur Brot gestohlen, und man werde ihn trotzdem hängen.`},
  o:[{t:'Den Wagen aufbrechen',a:'wolf',nach:'befreit_freunde',run:n=>{w48rep(-8,n);const m=w48rekrut(n,'dieb','flink');return'Die Wachen fliehen, bevor es ernst wird. '+(m?'Der Junge will bei euch bleiben.':'Für den Jungen ist kein Platz mehr, also drückt er euch zum Dank ein paar gestohlene Münzen in die Hand.')}},
     {t:'Den Wachen Geleit anbieten',a:'ehre',nach:'transport_lohn',run:n=>{w48gold(30,n);w48rep(4,n);return'Ihr bringt den Wagen sicher durch den Hohlweg. Der Junge spuckt euch nach.'}},
     {t:'Den Wächter bestechen',a:'list',nach:'befreit_freunde',ok:()=>S.gold>=40,run:n=>{w48gold(-40,n);const m=w48rekrut(n,'dieb','gluecklich');return'Ein Beutel wandert in eine Tasche, ein Schloss springt auf. Niemand hat etwas gesehen.'+(m?'':' Der Junge dankt euch und verschwindet, die Kompanie ist voll.')}}]},
 {id:'sterbender',title:'Ein Sterbender',text:()=>'Ein fremder Söldner sitzt an einen Meilenstein gelehnt, das Hemd voller Blut. Er hält euch sein Schwert hin: Bringt es meiner Schwester, sie wohnt an der Straße nach Osten.',
  o:[{t:'Es versprechen',a:'ehre',nach:'schwester',run:n=>'Er stirbt mit einem Lächeln. Ihr begrabt ihn am Stein und nehmt das Schwert mit.'},
     {t:'Das Schwert behalten',a:'gier',nach:'schwert_name',run:n=>{w48waffe(n,['beil','hammer','speer']);return'Totes Eisen nützt niemandem. Die Klinge ist gut, wenn auch fleckig.'}},
     {t:'Ihn würdig bestatten',a:'schutz',run:n=>{S.roster.forEach(m=>m.rel=m.rel||{});w48band(5,n);return'Ihr hebt ein Grab aus und schweigt eine Weile. Es ist ein seltsam friedlicher Abend.'}}]},
 {id:'hirte',title:'Der Hirte und die Wölfe',text:()=>'Ein Hirte zeigt euch zerrissene Schafe. Jede Nacht kommen die Wölfe wieder, und er hat nur einen Stock und einen alten Hund.',
  o:[{t:'Nachtwache halten',a:'schutz',nach:'hirte_kaese',run:n=>({text:'Gegen Mitternacht leuchten Augen zwischen den Felsen.',battle:w48kampf('Wölfe an der Weide',['wolf','wolf'],R(40,70))})},
     {t:'Die Herde selbst zum Markt treiben',a:'wolf',nach:'hirte_soehne',run:n=>{w48gold(R(60,90),n);w48rep(-5,n);return'Der Hirte schreit, der Hund bellt. Ihr treibt die Schafe trotzdem davon.'}},
     {t:'Ihm Fallen zeigen',a:'list',run:n=>{w48food(2,n);return'Ein Jäger aus euren Reihen zeigt ihm Schlingen und Gruben. Der Hirte schenkt euch zum Dank Käse.'}}]},
 {id:'kapelle',title:'Die verfallene Kapelle',text:()=>'Eine Kapelle ohne Dach. Im Opferstock klimpert es noch, Pilger kommen hier lange nicht mehr vorbei.',
  o:[{t:'Den Opferstock leeren',a:'gier',nach:'kapelle_moench',run:n=>{w48gold(R(35,60),n);return'Kupfer und ein paar Silberstücke. Der Heilige an der Wand schaut weg.'}},
     {t:'Das Dach notdürftig flicken',a:'schutz',nach:'kapelle_pilger',run:n=>{w48xp(10,n);return'Bretter, Stroh, Schweiß. Wer hier künftig rastet, wird trocken schlafen.'}},
     {t:'Darin übernachten',a:'list',run:n=>{w48heal(12,n);return'Die alten Mauern halten den Wind ab. Alle schlafen tief.'}}]},
 {id:'spaeher',title:'Ein Späher im Gebüsch',text:()=>'Am Waldrand blitzt etwas. Ein Späher liegt im Farn und zählt eure Leute. Als er merkt, dass ihr ihn seht, ist es zu spät zum Fliehen.',
  o:[{t:'Fesseln und verhören',a:'list',nach:'spaeher_info',run:n=>'Nach einer Weile redet er: über eine Bande, die euch folgen sollte, und wo sie ihre Beute lagert.'},
     {t:'Laufen lassen, mit einer Botschaft',a:'ehre',run:n=>{w48ruhm(2,n);return'„Sag deinem Herrn, wer hier zieht.“ Er rennt, als wäre der Teufel hinter ihm.'}},
     {t:'Ihn als Warnung aufknüpfen',a:'haerte',nach:'spaeher_furcht',run:n=>'Der Ast knarrt noch, als ihr weiterzieht.'}]},
 {id:'muehle',title:'Die Mühle am Bach',text:()=>'Der Müller hat einen Mühlstein, der aus dem Lager gesprungen ist, und keine Knechte mehr. Er bietet Mehl gegen Arbeit.',
  o:[{t:'Mit anpacken',a:'schutz',nach:'muehle_tochter',run:n=>{w48food(3,n);return'Mit Hebeln und Flüchen sitzt der Stein am Abend wieder. Der Müller füllt eure Säcke.'}},
     {t:'Das Mehl nehmen und gehen',a:'wolf',run:n=>{w48food(4,n);w48rep(-4,n);return'Der Müller schaut euch nach, die Faust geballt. Mehl ist Mehl.'}},
     {t:'Ordentlich bezahlen',a:'ehre',ok:()=>S.gold>=20,run:n=>{w48gold(-20,n);w48food(4,n);return'Ehrliches Geld für ehrliches Mehl. Er legt ungefragt noch Speck dazu.'}}]},
 {id:'schmuggler',title:'Schmuggler am Ufer',text:()=>'Im Schilf laden Männer Fässer aus einem flachen Kahn. Zoll hat darauf sicher niemand gezahlt. Ihr Anführer winkt euch heran.',
  o:[{t:'Mitverdienen und schweigen',a:'gier',nach:'schmuggler_wieder',run:n=>{w48gold(R(50,80),n);return'Ein Fass für euch, ein Fass für sie. So bleibt jeder Freund.'}},
     {t:'Sie an die Zöllner verraten',a:'ehre',run:n=>{w48gold(35,n);w48rep(6,n);return'Die Zöllner zahlen eine Prämie und versprechen, euren Namen gut zu reden.'}},
     {t:'Ihnen die Ladung abnehmen',a:'haerte',run:n=>({text:'Sie greifen zu Haken und Messern.',battle:w48kampf('Schmuggler im Schilf',['dieb','dieb','deserteur'],R(90,140))})}]},
];
/* Nachklänge: Tage später. Entweder nur Folge (run) oder eigene Antworten (o). */
const NACH={
 fl_junge:{title:'Ein Junge aus dem Flüchtlingszug',text:'Ein Junge mit zu großen Stiefeln holt euch ein. Er war im Flüchtlingszug, den ihr geleitet habt. Er will kämpfen lernen, egal was es kostet.',
  o:[{t:'Ihn aufnehmen',a:'schutz',run:n=>{const m=w48rekrut(n,'bauer','lernbegierig');return m?'Er bekommt einen alten Spieß und einen Platz am Feuer.':'Die Kompanie ist voll. Er lässt euch trotzdem seine Ersparnisse da, damit ihr an ihn denkt.'}},{t:'Ihm Geld geben und heimschicken',a:'ehre',run:n=>{w48ruhm(2,n);return'Er weint vor Wut, geht aber. In seinem Dorf wird man von euch erzählen.'}}]},
 fl_kraeuter:{title:'Die Kräuter der Alten',text:'Nach dem letzten Marsch entzünden sich die Wunden. Da erinnert sich jemand an das Bündel der alten Frau aus dem Flüchtlingszug.',run:n=>{w48heal(25,n);S.roster.forEach(m=>(m.injuries||[]).forEach(i=>{if(i.days>1)i.days=Math.max(1,i.days-2)}));n.push('Verletzungen heilen schneller.');return'Der Sud riecht nach Moder und wirkt Wunder.'}},
 fl_geruecht:{title:'Ein Gerücht eilt voraus',text:'In der Schenke erzählt man sich von einer Kompanie, die selbst Flüchtlingen Zoll abnimmt. Ein feister Kaufmann setzt sich zu euch: Genau solche Leute sucht er.',run:n=>{w48gold(R(70,100),n);return'Er zahlt im Voraus dafür, dass ihr einem Schuldner einen Besuch abstattet. Der zahlt sofort, als er euch sieht.'}},
 bandit_dank:{title:'Ein bekanntes Hinken',text:'Ein Mann hinkt aus dem Wald, die Hände offen. Der Bandit, den ihr verschont habt. Er hat seine Bande verlassen und bringt etwas mit.',run:n=>{w48gold(R(60,100),n);w48item(n);return'„Ihr Anteil“, sagt er und legt einen Beutel hin. „Und ein Rat: Meidet die alte Furt.“'}},
 bandit_furcht:{title:'Der Ruf eilt voraus',text:'Ein Bauer erzählt, dass die Banden der Gegend von euch reden. Von dem, was am Graben lag.',run:n=>{w48ruhe(n);return'Niemand will der Nächste sein.'}},
 bandit_versteck:{title:'Die hohle Eiche',text:'Ihr erkennt die hohle Eiche, von der der Bandit gesprochen hat.',run:n=>{if(Math.random()<.75){w48gold(R(70,120),n);w48waffe(n);return'Die Kiste ist da. Der Kerl hat nicht gelogen.'}return{text:'Die Kiste ist da, und die Bande auch. Er hat sie gewarnt.',battle:w48kampf('Hinterhalt an der Eiche',['dieb','dieb','wilderer'],R(90,140))}}},
 brunnen_fest:{title:'Ein Fest im Dorf',text:'Ihr kommt am Dorf mit dem Brunnen vorbei. Die Leute haben ein Fass aufgemacht, und das Fest gilt euch.',run:n=>{w48heal(30,n);w48food(3,n);w48rep(6,n);w48band(3,n);return'Es wird getanzt, gesungen und zu viel getrunken.'}},
 brunnen_kopf:{title:'Ein Kopfgeld',text:'Ein Bote des Hauses hat euch gesucht. Die Brunnenvergifter standen auf einer Liste.',run:n=>{w48gold(R(80,120),n);w48rep(4,n);return'Das Haus zahlt, was es versprochen hat.'}},
 brunnen_haendler:{title:'Ein Händler mit Gespür',text:'Ein Händler hat von eurem Wasserverkauf gehört und findet das bewundernswert. Er will Geleitschutz.',run:n=>{w48gold(R(70,110),n);w48xp(8,n);return'Zwei ruhige Tage neben einem Wagen voller Tuch, dann zahlt er gut.'}},
 ritter_freund:{title:'Der Ritter kehrt zurück',text:'Der junge Ritter reitet heran, diesmal ohne Forderung. Er hat seinem Vater von dem Zweikampf erzählt.',run:n=>{w48waffe(n,['schild','speer']);w48ruhm(3,n);return'„Ein Geschenk unter Fechtern.“ Er reitet lachend davon.'}},
 ritter_rache:{title:'Der Ritter kommt wieder',text:'Der Ritter, den ihr ausgelacht habt, ist zurück. Diesmal mit vier Bewaffneten. Er will Genugtuung.',
  o:[{t:'Genugtuung mit Stahl geben',a:'wolf',run:n=>({text:'Er senkt die Lanze.',battle:w48kampf('Genugtuung',['deserteur','deserteur','wilderer'],R(120,170))})},{t:'Sich förmlich entschuldigen',a:'ehre',run:n=>{w48ruhm(2,n);return'Ihr verneigt euch. Er nimmt an, und am Ende trinkt man zusammen.'}}]},
 befreit_freunde:{title:'Freunde des Befreiten',text:'Ein paar zerlumpte Gestalten warten am Weg. Sie kennen den Jungen aus dem Käfigwagen und wollen sich bedanken.',run:n=>{w48gold(R(50,90),n);w48food(2,n);return'Sie bringen Geld und Würste, deren Herkunft niemand wissen will.'}},
 transport_lohn:{title:'Ein Brief mit Siegel',text:'Ein Bote überreicht einen Brief mit dem Siegel des Hauses. Eure Hilfe mit dem Gefangenenwagen wurde vermerkt.',run:n=>{w48gold(R(60,90),n);w48rep(5,n);return'Ordnung zahlt sich aus. Diesmal jedenfalls.'}},
 schwester:{title:'Die Schwester',text:'An der Straße nach Osten fragt ihr nach. Eine Frau öffnet die Tür, sieht das Schwert und weiß sofort Bescheid.',run:n=>{w48item(n);w48band(4,n);S.roster.forEach(m=>bioAdd(m,'Brachte das Schwert eines Toten zu seiner Schwester.'));return'Sie gibt euch das Amulett ihres Bruders. Er hätte gewollt, dass es weiterzieht.'}},
 schwert_name:{title:'Ein Schwert mit Namen',text:'In einer Schenke erkennt ein alter Kämpe die fleckige Klinge. Er kannte den Toten.',run:n=>{w48xp(12,n);return'Er erzählt die halbe Nacht von dessen Schlachten. Die Jüngeren hören mit großen Augen zu.'}},
 hirte_kaese:{title:'Der dankbare Hirte',text:'Der Hirte hat euch nicht vergessen. Er treibt zwei Schafe heran und einen Korb mit Käse.',run:n=>{w48food(4,n);w48heal(10,n);return'Ein Festmahl für Söldner.'}},
 hirte_soehne:{title:'Die Söhne des Hirten',text:'Drei kräftige Burschen stehen am Weg, Knüppel in der Hand. Es sind die Söhne des Hirten.',
  o:[{t:'Ihnen eine Lektion erteilen',a:'haerte',run:n=>({text:'Sie sind mutiger als klug.',battle:w48kampf('Die Söhne des Hirten',['dieb','dieb'],R(30,60))})},{t:'Ihnen den Preis der Herde zahlen',a:'ehre',ok:()=>S.gold>=50,run:n=>{w48gold(-50,n);w48rep(6,n);return'Sie zählen nach, spucken aus und gehen. Die Sache ist erledigt.'}}]},
 kapelle_moench:{title:'Ein Mönch auf euren Spuren',text:'Ein hagerer Mönch stellt sich euch in den Weg. Er weiß, wer den Opferstock geleert hat.',
  o:[{t:'Das Gold zurückgeben',a:'ehre',ok:()=>S.gold>=30,run:n=>{w48gold(-30,n);w48ruhm(3,n);S.roster.forEach(m=>m.hp=Math.min(eff(m).hpMax,m.hp+10));n.push('Alle: +10 Leben');return'Er segnet die Kompanie. Erstaunlich, wie gut das tut.'}},{t:'Ihn auslachen',a:'wolf',run:n=>{w48band(3,n);return'Er verflucht euch auf Latein. Die Männer lachen noch tagelang darüber.'}}]},
 kapelle_pilger:{title:'Pilger an der Kapelle',text:'Pilger rasten an der Kapelle, die ihr geflickt habt. Sie erzählen es überall weiter.',run:n=>{w48ruhm(3,n);w48rep(4,n);return'Euer Banner wird in Gebeten genannt. Ungewohnt für Söldner.'}},
 spaeher_info:{title:'Das Lager der Bande',text:'Ihr findet das Lager, von dem der Späher sprach. Es ist leer bis auf die Beute.',run:n=>{w48gold(R(80,130),n);w48ruhe(n);return'Die Bande sucht euch noch dort, wo ihr nicht seid.'}},
 spaeher_furcht:{title:'Leere Straßen',text:'Seit dem Späher am Ast meidet euch jeder, der eine Klinge trägt.',run:n=>{w48ruhe(n);w48xp(6,n);return'Ein paar ruhige Tage zum Üben.'}},
 muehle_tochter:{title:'Frisches Brot',text:'Die Tochter des Müllers holt euch mit einem Esel ein. Der Vater schickt Brot und einen Krug.',run:n=>{w48food(4,n);w48band(3,n);return'Warmes Brot am Feuer. Lange keiner so gut gelaunt.'}},
 schmuggler_wieder:{title:'Wieder die Schmuggler',text:'Die Schmuggler erkennen euch und haben ein neues Geschäft.',run:n=>{w48gold(R(80,120),n);return'Diesmal nur Kisten tragen, nachts, ohne Fragen. Es zahlt sich aus.'}},
};
const EV48={ctx:null};
/** Freundschaft unter allen: v Punkte für jedes Paar. */
function w48band(v,n){const r=S.roster;for(let i=0;i<r.length;i++)for(let j=i+1;j<r.length;j++){const a=r[i],b=r[j];a.rel=a.rel||{};b.rel=b.rel||{};const nv=clamp((a.rel[b.id]||0)+v,-100,100);a.rel[b.id]=nv;b.rel[a.id]=nv}if(r.length>1)n.push('Die Kompanie rückt zusammen.')}
/* Hängt ein Nachklang an einem Kampf (sieg = Siege vor dem Kampf), gilt er nur, wenn seitdem ein Sieg dazukam. */
const nachGilt=x=>x.sieg==null||(S.wins||0)>x.sieg;
function nachDue(){weg48Init();S.wegNach=S.wegNach.filter(x=>x.tag>S.day||nachGilt(x));return S.roster.length>0&&S.wegNach.some(x=>x.tag<=S.day)}
/** Zeigt eine Szene (Weg oder Nachklang) und löst sie auf. Gibt ggf. einen Kampf zurück. */
function weg48Show(sc,label,ctx,ab){
  return new Promise(res=>{
    const text=typeof sc.text==='function'?sc.text():sc.text;ctx=ctx||EV48.ctx||{};
    const fertig=(o,raw,n)=>{let battle=null,r=raw;if(r&&typeof r==='object'){battle=r.battle;r=r.text}
      if(o&&o.a){wegTat(o.a,ab?1:2,sc.id||'nachklang');}
      if(o&&o.nach){const[a,b]=WEG48.nachTage;const e={tag:S.day+R(a,b),id:o.nach};if(battle)e.sieg=S.wins||0;S.wegNach.push(e)}
      chron(sc.title+': '+r);save();
      const achse=o&&o.a?`<p class="weg-ruf">Das spricht sich herum. Ruf: <b>${esc(WEG_ACHSE[o.a])}</b></p>`:'';
      const spaeter=o&&o.nach?'<p class="hint">Das wird noch Folgen haben.</p>':'';
      showOverlay(`<div class="weg48"><span class="label">${esc(label)}</span><h2>${esc(sc.title)}</h2><p>${esc(r)}</p>${n.length?`<ul>${n.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:''}${achse}${spaeter}<button class="primary" id="weg-ok">${battle?'Zum Kampf':'Weiter'}</button></div>`);
      $('weg-ok').onclick=()=>{closeOverlay();renderPurse();res(battle)}};
    if(!sc.o){const n=[];let r;try{r=sc.run(n,ctx)}catch(e){errLog('weg48',e&&e.message,'nachklang '+sc.title);r='Der Tag vergeht.'}fertig(null,r,n);return}
    showOverlay(`<div class="weg48"><span class="label">${esc(label)} · Tag ${S.day}</span><h2>${esc(sc.title)}</h2><p>${esc(text)}</p><div class="list">${sc.o.map((o,i)=>`<button data-w48="${i}" ${o.ok&&!o.ok()?'disabled':''}>${esc(o.t)}</button>`).join('')}</div></div>`);
    $('overlay-root').querySelectorAll('button[data-w48]').forEach(b=>b.onclick=()=>{const o=sc.o[+b.dataset.w48],n=[];let r;try{r=o.run(n,ctx)}catch(e){errLog('weg48',e&&e.message,sc.title);r='Es kommt anders als gedacht.'}fertig(o,r,n)});
  });
}
async function runNach(){weg48Init();const i=S.wegNach.findIndex(x=>x.tag<=S.day);if(i<0)return null;const it=S.wegNach.splice(i,1)[0];const sc=NACH[it.id];if(!sc)return null;EV48.ctx={};return weg48Show(Object.assign({id:it.id},sc),'Nachklang',{},true)}
function runWeg(){weg48Init();let pool=WEGE.filter(w=>!S.wegDone.includes(w.id)&&(!w.cond||w.cond()));if(!pool.length){S.wegDone=[];pool=WEGE.slice()}
  const w=pick(pool);S.wegDone.push(w.id);EV48.ctx={};const text=w.text();const sc=Object.assign({},w,{text});return weg48Show(sc,'Am Wegesrand',EV48.ctx)}
/* Einhängen: Reise-Ereignis → manchmal Weg-Entscheidung; Nachklang hat Vorrang vor der Saga. */
const runEvent__48_vor=runEvent;
function runEvent__48(){if(S.roster.length&&Math.random()<WEG48.anteil)return runWeg();return runEvent__48_vor.apply(this,arguments)}
runEvent=runEvent__48;
const sagaDue__48_vor=sagaDue;
function sagaDue__48(){return nachDue()||sagaDue__48_vor.apply(this,arguments)}
sagaDue=sagaDue__48;
const runSaga__48_vor=runSaga;
function runSaga__48(){if(nachDue())return runNach();return runSaga__48_vor.apply(this,arguments)}
runSaga=runSaga__48;

/* ================= Gespräche am Lagerfeuer ================= */
/* Söldner reden miteinander. Was sie sagen, hängt an Freundschaft, Streit, Herkunft, Zügen und an euren
   letzten Weg-Entscheidungen. Jedes Gespräch verschiebt die Beziehung sichtbar. Beim Rasten setzt man sich dazu. */
const MAG48={schutz:{t:['mutig','eisern','genuegsam'],b:['moench','bauer','waechter']},haerte:{t:['blutdurstig','mutig'],b:['soeldner','holzfaeller']},gier:{t:['gierig'],b:['dieb','bettler']},ehre:{t:['eisern'],b:['knappe','waechter','moench']},wolf:{t:['trinker','blutdurstig'],b:['dieb','soeldner']},list:{t:['flink','gluecklich'],b:['dieb','jaeger','spielmann']}};
const HASST48={schutz:{t:['gierig','blutdurstig'],b:['dieb']},haerte:{t:['feige'],b:['moench','spielmann','bauer']},gier:{t:['genuegsam','eisern'],b:['moench','knappe']},ehre:{t:['gierig'],b:['dieb','bettler']},wolf:{t:['eisern'],b:['knappe','waechter','moench']},list:{t:[],b:['knappe']}};
function meinung48(m,a){const tr=m.traits||[];let v=0;const L=MAG48[a],H=HASST48[a];if(L&&(L.t.some(t=>tr.includes(t))||L.b.includes(m.bg)))v++;if(H&&(H.t.some(t=>tr.includes(t))||H.b.includes(m.bg)))v--;return v}
const vn=m=>m.name.split(' ')[0];
const WEG_RUECK={fluechtlinge:'die Flüchtlinge',bandit:'den Banditen im Graben',brunnen:'den Brunnen',ritter:'den jungen Ritter',gefangene:'den Käfigwagen',sterbender:'den Sterbenden am Meilenstein',hirte:'den Hirten',kapelle:'die Kapelle',spaeher:'den Späher',muehle:'die Mühle',schmuggler:'die Schmuggler'};
const GSP={
 kennen:[
  ['Woher kommst du eigentlich, {B}?','Von überall, wo man mich nicht wollte. Und du?','{herkunftA}. Lange her.','Dann trinken wir auf lange her.'],
  ['Du hältst dein Eisen falsch.','Ach ja? Und wie hält man es richtig?','Komm morgen früh, ich zeig es dir.','Wehe, du lachst.'],
  ['Was machst du mit deinem Sold, {B}?','Sparen. Für ein Stück Land, irgendwann.','Land. Ich wüsste nicht mal, wie man pflügt.','Dann bring ich es dir bei. Wenn wir alt sind.'],
  ['Hast du schon mal einen {volkB} aus der Nähe gesehen, bevor du hier warst?','Nur von weitem. Ihr riecht anders.','Ihr auch. Nach Kohl.','Ha! Mag sein.'],
  ['Schläfst du nie, {B}?','Nicht gut. Zu viele Gesichter im Dunkeln.','Ich kenne das. Setz dich näher ans Feuer.','Danke. Wirklich.'],
 ],
 freund:[
  ['Weißt du noch, wie du mir den Rücken freigehalten hast?','Du hast mir das schon dreimal erzählt.','Und ich erzähl es noch zehnmal.','Dann hol wenigstens den Krug.'],
  ['Wenn es mich erwischt, {B}, bring meinen Beutel zu meiner Mutter.','Dich erwischt es nicht. Ich stehe neben dir.','Versprochen?','Versprochen. Und jetzt halt den Mund und iss.'],
  ['Ich hab dir was geschnitzt.','Ein... Hund?','Ein Löwe!','Ein schöner Löwe. Ich trag ihn am Gürtel.'],
  ['Du singst furchtbar, {B}.','Und du hörst trotzdem jeden Abend zu.','Weil sonst keiner singt.','Na also.'],
  ['Nach dem nächsten Sold geht die Runde auf mich.','Das hast du letztes Mal auch gesagt.','Diesmal meine ich es.','Dann sind wir quitt.'],
 ],
 streit:[
  ['Du hast schon wieder mein Brot gegessen.','Es lag da. Wer es liegen lässt, will es nicht.','Fass noch einmal meine Sachen an...','Und dann? Weinst du?'],
  ['Im letzten Kampf hast du gezögert, {B}.','Und du bist blind nach vorn gerannt.','Wenigstens renne ich nach vorn.','Eines Tages rennst du allein.'],
  ['Du schnarchst wie ein Eber.','Und du redest im Schlaf. Soll ich erzählen, was?','Wag es nicht.','Dann lass mich schlafen.'],
  ['Der Hauptmann mag dich nur, weil du ihm nach dem Mund redest.','Und dich mag keiner, weil du immer jammerst.','Sag das noch mal.','Du hast es schon beim ersten Mal verstanden.'],
 ],
 reibung:[
  ['Musst du jeden Abend dein Messer schleifen? Das Geräusch macht mich irre.','Besser ein scharfes Messer als ein stumpfer Kopf.','Was soll das heißen?','Denk mal drüber nach. Wenn du kannst.'],
  ['Du hast beim Wachwechsel verschlafen, {B}.','Einmal. Einmal in drei Wochen.','Einmal reicht, wenn Wölfe kommen.','Dann weck mich halt lauter.'],
  ['Woher hast du die neuen Stiefel?','Gekauft.','Von welchem Geld?','Von meinem. Kümmer dich um deine Füße.'],
 ],
 kampf:[
  ['Beim letzten Gefecht, das warst du, der mir den Kerl vom Hals geschafft hat?','Hab nur zugeschlagen, wo einer stand.','Trotzdem. Ich schulde dir was.','Dann halt du beim nächsten Mal die Augen offen.'],
  ['Hast du gezählt, wie viele es waren?','Nein. Ich hab nur gezählt, wie viele von uns noch stehen.','Alle.','Dann war es ein guter Tag.'],
 ],
};
const MEINUNG={
 gleich:['Das mit {weg}, das war richtig so.','Finde ich auch. Genau so.','Endlich mal einer, der das genauso sieht.','Darauf trinken wir.'],
 gegen:['Das mit {weg}... das war nicht recht.','Unsinn. Genau so musste es laufen.','Du hast kein Herz im Leib.','Und du keinen Verstand.'],
};
const VOLKN48={mensch:'Menschen',nord:'Nordmann',elf:'Elfen',zwerg:'Zwerg',ork:'Ork',goblin:'Goblin',echse:'Echsenmann',pardel:'Pardel',drache:'Drachenblütigen',untot:'Untoten'};
function fill48(s,a,b){const herk=BGS[a.bg]?BGS[a.bg].name:'Irgendwo';const volk=VOLKN48[b.race||'mensch']||'Fremden';
  return s.replace(/\{B\}/g,vn(b)).replace(/\{herkunftA\}/g,'Ich war '+herk).replace(/\{volkB\}/g,volk)}
function relSet48(a,b,d){a.rel=a.rel||{};b.rel=b.rel||{};const old=a.rel[b.id]||0,nv=clamp(old+d,-100,100);a.rel[b.id]=nv;b.rel[a.id]=nv;
  let wechsel='';if(old<40&&nv>=40)wechsel=`${vn(a)} und ${vn(b)} sind jetzt Freunde.`;else if(old>-30&&nv<=-30)wechsel=`${vn(a)} und ${vn(b)} können sich nicht mehr ausstehen.`;else if(old>=40&&nv<40)wechsel=`Die Freundschaft von ${vn(a)} und ${vn(b)} kühlt ab.`;else if(old<=-30&&nv>-30)wechsel=`${vn(a)} und ${vn(b)} begraben ihren Streit.`;
  return{old,nv,wechsel}}
/** Erzeugt ein Gespräch zwischen zwei Söldnern und speichert es. */
function lagerGespraech(){
  weg48Init();const r=S.roster;if(r.length<2)return null;
  const rv=(a,b)=>(a.rel&&a.rel[b.id])||0;
  let a,b,art,zeilen,d,weg=null;
  const last=S.wegeLog.slice().reverse().find(x=>S.day-x.tag<=6&&WEG_RUECK[x.id]&&!(S.feuer.besprochen||[]).includes(x.tag+':'+x.id));
  const paare=[];for(let i=0;i<r.length;i++)for(let j=i+1;j<r.length;j++)paare.push([r[i],r[j]]);
  const mPaare=last?paare.map(p=>({p,d:meinung48(p[0],last.achse)-meinung48(p[1],last.achse),m0:meinung48(p[0],last.achse),m1:meinung48(p[1],last.achse)})).filter(x=>x.d!==0||x.m0!==0).sort((x,y)=>Math.abs(y.d)-Math.abs(x.d)):[];
  if(mPaare.length&&Math.random()<.6){
    const top=mPaare[0];[a,b]=top.p;if(meinung48(a,last.achse)<meinung48(b,last.achse))[a,b]=[b,a];
    const gegen=Math.abs(top.d)>=1;art=gegen?'meinung-':'meinung+';zeilen=(gegen?MEINUNG.gegen:MEINUNG.gleich).slice();weg=WEG_RUECK[last.id];
    if(gegen)zeilen=['Das mit {weg}, genau so musste es laufen.','Das war nicht recht. Und du weißt es.','Du hast kein Herz im Leib.','Und du keinen Verstand.'];
    zeilen=zeilen.map(z=>z.replace('{weg}',weg));d=gegen?-R(6,10):R(6,10);
    (S.feuer.besprochen=S.feuer.besprochen||[]).push(last.tag+':'+last.id);if(S.feuer.besprochen.length>20)S.feuer.besprochen.shift();
  } else {
    const fr=paare.filter(p=>rv(p[0],p[1])>=40),ri=paare.filter(p=>rv(p[0],p[1])<=-30);const x=Math.random();
    if(ri.length&&x<.4){[a,b]=pick(ri);art='streit';d=-R(2,5)}
    else if(fr.length&&x<.7){[a,b]=pick(fr);art='freund';d=R(2,5)}
    else if((S.wins||0)>0&&x<.85){[a,b]=pick(paare);art='kampf';d=R(6,10)}
    else{[a,b]=pick(paare);const gg=[['gierig','genuegsam'],['mutig','feige'],['eisern','trinker']].some(([x,y])=>(a.traits||[]).includes(x)&&(b.traits||[]).includes(y)||(a.traits||[]).includes(y)&&(b.traits||[]).includes(x));
      if(gg||Math.random()<.3){art='reibung';d=-R(3,7)}else{art='kennen';d=R(4,8)}}
    if(Math.random()<.5)[a,b]=[b,a];
    let roh=pick(GSP[art]);
    if(roh[0].includes('{volkB}')&&(a.race||'mensch')===(b.race||'mensch'))roh=pick(GSP.kennen.filter(x=>!x[0].includes('{volkB}')));
    zeilen=roh.map(z=>fill48(z,a,b));
  }
  const rs=relSet48(a,b,d);
  const g={tag:S.day,a:a.id,b:b.id,an:a.name,bn:b.name,art,z:zeilen,d,nv:rs.nv,w:rs.wechsel};
  S.feuer.log.unshift(g);S.feuer.log=S.feuer.log.slice(0,WEG48.gespraecheMax);S.feuer.neu=(S.feuer.neu||0)+1;
  if(rs.wechsel){bioAdd(a,rs.wechsel);bioAdd(b,rs.wechsel)}
  return g;
}
function kopf48(id,name){const m=S.roster.find(x=>x.id===id);if(!m)return`<span class="gk-kopf leer">${esc((name||'?')[0])}</span>`;const p=typeof portOf==='function'&&portOf(m);
  return`<span class="gk-kopf">${p?`<img src="${p.src}" alt="">`:figureSVG(figOf(m),true)}</span>`}
const ART48={kennen:'Man lernt sich kennen',reibung:'Reibereien',freund:'Unter Freunden',streit:'Böses Blut',kampf:'Nach dem Kampf','meinung+':'Einer Meinung','meinung-':'Uneins'};
/** HTML einer Gesprächskarte. */
function gespraechHTML(g){
  const nm=[g.an.split(' ')[0],g.bn.split(' ')[0]];const pos=g.d>=0;
  const balken=`<span class="gk-bar" title="Beziehung ${g.nv}"><i style="left:${50+Math.min(0,g.nv)/2}%;width:${Math.abs(g.nv)/2}%" class="${g.nv>=0?'p':'n'}"></i></span>`;
  return`<div class="card gk ${pos?'gut':'boese'}"><div class="gk-head">${kopf48(g.a,g.an)}${kopf48(g.b,g.bn)}<div><span class="label">${esc(ART48[g.art]||'Gespräch')} · Tag ${g.tag}</span><h3>${esc(nm[0])} und ${esc(nm[1])}</h3></div></div>
   <div class="gk-zeilen">${g.z.map((z,i)=>`<p><b>${esc(nm[i%2])}:</b> „${esc(z)}“</p>`).join('')}</div>
   <div class="gk-fuss"><span class="chip ${pos?'rel-f':'rel-r'}">${pos?'Freundschaft wächst':'Streit wächst'} (${pos?'+':''}${g.d})</span>${balken}${g.w?`<span class="gk-wechsel">${esc(g.w)}</span>`:''}</div></div>`}
/** Übersicht: wer mit wem kann und wer nicht. */
function bandeHTML(){const r=S.roster,f=[],s=[];for(let i=0;i<r.length;i++)for(let j=i+1;j<r.length;j++){const v=(r[i].rel&&r[i].rel[r[j].id])||0;if(v>=40)f.push([r[i],r[j],v]);else if(v<=-30)s.push([r[i],r[j],v])}
  if(!f.length&&!s.length)return'<p class="hint">Noch keine festen Freundschaften oder Feindschaften. Das wächst mit gemeinsamen Kämpfen und Abenden am Feuer.</p>';
  return`<div class="injs">${f.map(([a,b])=>`<span class="chip rel-f">${esc(vn(a))} &amp; ${esc(vn(b))}: Freunde</span>`).join('')}${s.map(([a,b])=>`<span class="chip rel-r">${esc(vn(a))} &amp; ${esc(vn(b))}: Rivalen</span>`).join('')}</div>`}
function feuerSection(){weg48Init();const L=S.feuer.log,neu=S.feuer.neu||0;
  return`<section class="sec feuer48"><div class="sec-head"><h2>Am Lagerfeuer</h2>${neu?`<span class="badge">${neu} neu</span>`:''}</div>${bandeHTML()}
   ${L.length?gespraechHTML(L[0])+(L.length>1?`<details class="gk-alt"><summary>Frühere Gespräche (${L.length-1})</summary>${L.slice(1).map(gespraechHTML).join('')}</details>`:''):'<p class="muted">Noch ist es still am Feuer. Beim Reisen und Rasten kommen die Leute ins Reden.</p>'}</section>`}
/** Beim Rasten: man setzt sich dazu. Bei Streit darf der Hauptmann eingreifen. */
function feuerOverlay(g){if(!g)return;
  const streit=g.d<0;
  showOverlay(`<div class="weg48"><span class="label">Abend im Lager · Tag ${S.day}</span><h2>Am Lagerfeuer</h2>${gespraechHTML(g)}${streit?`<p class="hint">Die beiden werden lauter. Die anderen schauen zu dir.</p><div class="list"><button data-f48="schlichten">Dazwischengehen und schlichten</button><button data-f48="austragen">Es austragen lassen</button><button data-f48="nichts">Weghören</button></div>`:'<button class="primary" id="f48-ok">Weiter</button>'}</div>`);
  const zu=()=>{closeOverlay();try{renderCamp()}catch(e){}};
  if(!streit){$('f48-ok').onclick=zu;return}
  $('overlay-root').querySelectorAll('button[data-f48]').forEach(b=>b.onclick=()=>{const a=S.roster.find(x=>x.id===g.a),c=S.roster.find(x=>x.id===g.b);let t='',w='';
    if(a&&c){if(b.dataset.f48==='schlichten'){const rs=relSet48(a,c,R(10,16));wegTat('ehre',1,'feuer');t=`Ein scharfes Wort von dir, und beide setzen sich wieder. ${vn(a)} reicht ${vn(c)} sogar den Krug.`;w=rs.wechsel}
      else if(b.dataset.f48==='austragen'){const gut=Math.random()<.6;const rs=relSet48(a,c,gut?R(14,22):-R(4,8));wegTat('wolf',1,'feuer');t=gut?'Ein paar Fausthiebe im Schnee, dann liegen beide lachend da. Manchmal braucht es das.':'Sie prügeln sich, bis einer blutet. Danach reden sie gar nicht mehr.';w=rs.wechsel}
      else t='Die Stimmen werden leiser. Was bleibt, bleibt.'}
    chron('Am Lagerfeuer: '+t);save();
    showOverlay(`<div class="weg48"><h2>Am Lagerfeuer</h2><p>${esc(t)}</p>${w?`<ul><li>${esc(w)}</li></ul>`:''}<button class="primary" id="f48-ok">Weiter</button></div>`);$('f48-ok').onclick=zu})}
/* Einhängen: Reisetage bringen Gespräche, Rasten zeigt eins, die Kompanie-Seite zeigt das Lagerfeuer. */
const G48={rast:false};
const advanceHours__48_vor=advanceHours;
function advanceHours__48(h,notes){const d0=S.day;const r=advanceHours__48_vor.apply(this,arguments);
  try{if(!G48.rast)for(let d=d0;d<S.day;d++)if(Math.random()<WEG48.gespraechChance)lagerGespraech()}catch(e){errLog('lagerfeuer',e&&e.message,'advanceHours')}return r}
advanceHours=advanceHours__48;
const restDay__48_vor=restDay;
function restDay__48(){G48.rast=true;let r;try{r=restDay__48_vor.apply(this,arguments)}finally{G48.rast=false}
  try{const g=lagerGespraech();if(g&&document.getElementById('overlay-root'))setTimeout(()=>{if(!$('overlay-root').innerHTML)feuerOverlay(g)},0)}catch(e){errLog('lagerfeuer',e&&e.message,'restDay')}return r}
restDay=restDay__48;
const renderCamp__48_vor=renderCamp;
function renderCamp__48(){const r=renderCamp__48_vor.apply(this,arguments);
  try{if(campTab==='kompanie'&&S&&S.roster.length>=2){const pane=document.querySelector('#view-camp .tab-pane');const first=pane&&pane.querySelector('section.sec');if(first){first.insertAdjacentHTML('afterend',feuerSection());S.feuer.neu=0}}
    const tb=document.querySelector('#view-camp .tab[data-tab="kompanie"]');if(tb&&S.feuer&&S.feuer.neu&&campTab!=='kompanie'&&!tb.querySelector('.f48b'))tb.insertAdjacentHTML('beforeend','<span class="badge f48b" title="Neue Gespräche am Lagerfeuer">🔥</span>')}catch(e){errLog('lagerfeuer',e&&e.message,'renderCamp')}return r}
renderCamp=renderCamp__48;
/* Stil */
(function(){const st=document.createElement('style');st.textContent=`
.weg48{max-width:640px}.weg48 .weg-ruf{font-size:.85rem;color:#d9b37a;margin:.4rem 0}.weg48 .weg-ruf b{color:#f0a64a}
.feuer48 .gk,.weg48 .gk{margin:.5rem 0;border-left:3px solid #6a8a54}.gk.boese{border-left-color:#a8452e}
.gk-head{display:flex;gap:.5rem;align-items:center}.gk-head h3{margin:0}.gk-kopf{width:44px;height:44px;flex:none;border:1px solid #40322c;border-radius:4px;background:#110e0d;overflow:hidden;display:inline-flex;align-items:center;justify-content:center;color:#97877b;font-weight:700}
.gk-kopf img,.gk-kopf svg{width:100%;height:100%;object-fit:cover}.gk-kopf+.gk-kopf{margin-left:-.9rem;box-shadow:-3px 0 0 #1a1412}
.gk-zeilen{margin:.45rem 0 .35rem;font-style:italic}.gk-zeilen p{margin:.18rem 0;font-size:.92rem}.gk-zeilen b{font-style:normal;color:#e9c46a}
.gk-fuss{display:flex;flex-wrap:wrap;gap:.45rem;align-items:center}.gk-wechsel{font-size:.82rem;color:#f0a64a;width:100%}
.gk-bar{position:relative;display:inline-block;width:90px;height:6px;background:#2a211d;border-radius:3px}.gk-bar:after{content:'';position:absolute;left:50%;top:-2px;bottom:-2px;width:1px;background:#97877b}
.gk-bar i{position:absolute;top:0;bottom:0;border-radius:3px}.gk-bar i.p{background:#6a9a54}.gk-bar i.n{background:#b4472e}
.gk-alt summary{cursor:pointer;color:#c9b8a6;margin:.4rem 0}`;document.head.appendChild(st)})();
