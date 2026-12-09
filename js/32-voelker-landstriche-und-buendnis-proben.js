'use strict';
/* Sold und Stahl – Völker, Landstriche und Bündnis-Proben (Teil 32, Reihenfolge zählt) */
/* ================= Völker, Landstriche und Bündnis-Proben ================= */
/* Aussehen je Volk: Hautton, Merkmale am Kopf, Körperbau */
const RACE={
  mensch:{skin:['#ebc8a2','#b3825b']},
  nord:{skin:['#f3d9c2','#bf9373'],beard:'#d9b25a'},
  elf:{skin:['#f4e2c8','#c9a481'],sx:.93,sy:1.02},
  zwerg:{skin:['#e8b994','#a8754f'],beard:'#8a4a22',sx:1.08,sy:.86},
  ork:{skin:['#9cba63','#4d6a2a'],sx:1.08,sy:1.05},
  goblin:{skin:['#b6c06a','#6b7a33'],sx:.9,sy:.8,eye:'#f0e040'},
  echse:{skin:['#86b39a','#3b6450'],eye:'#f2d34a'},
  pardel:{skin:['#e8b872','#a46a30'],eye:'#9ad24a'},
  drache:{skin:['#e0a98c','#8f4934'],eye:'#ffb030'},
  untot:{skin:['#c3c6b2','#6c705f'],eye:'#7ff0e0'},
};
const raceOf=o=>RACE[o&&o.race]||RACE.mensch;
function raceTransform(race){const r=RACE[race];if(!r||(!r.sx&&!r.sy))return'';const sx=r.sx||1,sy=r.sy||1;return ` transform="translate(32 62) scale(${sx} ${sy}) translate(-32 -62)"`}
function raceSVG(race,a,id){
  const r=RACE[race];if(!r||race==='mensch')return'';const sk=`fill="url(#${id}s)" stroke="${INK}" stroke-width=".8"`;
  const closed=a==='platte'||a==='ritter';const ey=a==='kette'?23.5:24.3;
  const eyes=r.eye&&!closed?`<circle cx="29.4" cy="${ey}" r="1.35" fill="${r.eye}"/><circle cx="34.6" cy="${ey}" r="1.35" fill="${r.eye}"/>${race==='echse'||race==='pardel'?`<path d="M29.4 ${ey-1} V${ey+1} M34.6 ${ey-1} V${ey+1}" stroke="${INK}" stroke-width=".6"/>`:''}`:'';
  switch(race){
    case 'elf':return `<path d="M25 23 L16.5 17.5 L25.6 26.2Z" ${sk}/><path d="M39 23 L47.5 17.5 L38.4 26.2Z" ${sk}/>`;
    case 'goblin':return `<path d="M25 22 L12.5 16 L25.4 27.5Z" ${sk}/><path d="M39 22 L51.5 16 L38.6 27.5Z" ${sk}/>`+eyes+(closed?'':`<path d="M29.6 28.6 L30.4 30.4 L31.2 28.6 M32.8 28.6 L33.6 30.4 L34.4 28.6" fill="#f1ead2"/>`);
    case 'ork':return eyes.replace(/r="1.35"/g,'r="1"')+(closed?'':`<path d="M29.2 29 L29.9 25.6 L31 28.9Z M33 28.9 L34.1 25.6 L34.8 29Z" fill="#f1ead2" stroke="${INK}" stroke-width=".5"/>`)+`<path d="M27.5 20.6 L31 21.6 M36.5 20.6 L33 21.6" stroke="${INK}" stroke-width="1.1"/>`;
    case 'zwerg':return closed?`<path d="M26 31 Q27 40 32 42 Q37 40 38 31Z" fill="${r.beard}" stroke="${INK}" stroke-width=".8"/>`:`<path d="M24.8 24.5 Q23.5 37 32 41 Q40.5 37 39.2 24.5 Q36.5 29.5 32 29.5 Q27.5 29.5 24.8 24.5Z" fill="${r.beard}" stroke="${INK}" stroke-width=".9"/><path d="M29 30.5 Q32 32 35 30.5" stroke="${shade(r.beard,-.4)}" stroke-width=".8" fill="none"/><path d="M30 34 Q32 37 34 34" stroke="${shade(r.beard,.3)}" stroke-width=".7" fill="none"/>`;
    case 'nord':return closed?'':`<path d="M26 26 Q26.5 32.5 32 34.5 Q37.5 32.5 38 26 Q35 29.4 32 29.4 Q29 29.4 26 26Z" fill="${r.beard}" stroke="${INK}" stroke-width=".8"/><path d="M32 34 V39.5" stroke="${INK}" stroke-width="2.4"/><path d="M32 34 V39.5" stroke="${r.beard}" stroke-width="1.4" stroke-dasharray="1.2 .6"/>`;
    case 'echse':return `<path d="M26.5 18 L28.3 10.5 L30.6 16.4 L32.4 9.5 L34.3 16.2 L36.6 11.2 L37.6 18.5Z" fill="#b8503a" stroke="${INK}" stroke-width=".7"/>`+eyes+(closed?'':`<path d="M27 26.5 l1 .6 M36 26.5 l1 .6 M30.5 21 l1 .5 M33 21.5 l1 -.4" stroke="${shade(r.skin[1],-.3)}" stroke-width=".7"/>`);
    case 'pardel':return `<path d="M25 19.5 L25.6 10.5 L30.6 17Z" ${sk}/><path d="M39 19.5 L38.4 10.5 L33.4 17Z" ${sk}/><path d="M26.3 17.5 L26.6 13 L29 16.4Z M37.7 17.5 L37.4 13 L35 16.4Z" fill="#d98a7a"/>`+eyes+(closed?'':`<g fill="${shade(r.skin[1],-.35)}"><circle cx="27" cy="21" r=".7"/><circle cx="37" cy="21" r=".7"/><circle cx="26.5" cy="27" r=".6"/><circle cx="37.5" cy="27" r=".6"/></g>`);
    case 'drache':return `<path d="M27.5 17.5 Q22 12 20.5 5 Q25.5 9.5 30 15.5Z" fill="#3a2a22" stroke="${INK}" stroke-width=".8"/><path d="M36.5 17.5 Q42 12 43.5 5 Q38.5 9.5 34 15.5Z" fill="#3a2a22" stroke="${INK}" stroke-width=".8"/>`+eyes+(closed?'':`<path d="M25.5 26 l1.4 .8 l-1 .9 M38.5 26 l-1.4 .8 l1 .9" stroke="#b4573c" stroke-width=".7" fill="none"/>`);
    case 'untot':return eyes+(closed?'':`<path d="M27 20 L29 22.5 L28 24.5 M37 27 L35.5 28.5" stroke="${INK}" stroke-width=".6" fill="none"/><path d="M29.6 28.4 H34.4" stroke="${INK}" stroke-width=".8"/><path d="M30.4 27.8 V29 M32 27.8 V29 M33.6 27.8 V29" stroke="${INK}" stroke-width=".5"/>`);
  }
  return '';
}

/* Gegner der Völker */
Object.assign(FOES,{
  klanmann:{name:'Klankrieger',race:'nord',hp:[60,70],ms:[52,58],rs:[30,36],md:[4,8],rd:[4,8],init:[95,105],weapons:['beil','kriegsbeil','speer'],armors:['wams','leder'],xp:28},
  klanberserker:{name:'Berserker',race:'nord',hp:[80,90],ms:[62,68],rs:[20,25],md:[0,4],rd:[0,4],init:[105,115],weapons:['streitaxt','zweihaender'],armors:['kleidung','wams'],xp:45},
  klanjarl:{name:'Abtrünniger Jarl',race:'nord',hp:[100,110],ms:[70,74],rs:[35,40],md:[12,15],rd:[10,12],init:[100,105],weapons:['bartaxt'],armors:['brigant'],xp:100,boss:true},
  hainlaeufer:{name:'Hainläufer',race:'elf',hp:[44,52],ms:[45,50],rs:[62,70],md:[8,12],rd:[12,16],init:[120,130],weapons:['langbogen','kriegsbogen'],armors:['gambeson','leder'],xp:35},
  hainklinge:{name:'Hainklinge',race:'elf',hp:[50,58],ms:[62,68],rs:[40,45],md:[14,18],rd:[10,14],init:[125,135],weapons:['saebel','falchion'],armors:['gambeson','lamellen'],xp:40},
  sippenwaechter:{name:'Sippenwächter',race:'zwerg',hp:[72,80],ms:[58,64],rs:[30,35],md:[14,18],rd:[14,18],init:[80,88],weapons:['picke','streitkolben','turmschild'],armors:['kette','schuppenhemd'],xp:45},
  sippenschuetze:{name:'Sippenschütze',race:'zwerg',hp:[64,70],ms:[48,54],rs:[58,64],md:[8,12],rd:[10,14],init:[82,90],weapons:['armbrust','schwerearmbrust'],armors:['kette'],xp:40},
  orkjung:{name:'Orkjungspund',race:'ork',hp:[62,72],ms:[52,58],rs:[20,25],md:[2,6],rd:[2,6],init:[95,105],weapons:['knueppel','beil','kriegsbeil'],armors:['kleidung','leder'],xp:25},
  orkkrieger:{name:'Orkkrieger',race:'ork',hp:[90,100],ms:[62,68],rs:[25,30],md:[6,10],rd:[6,10],init:[90,100],weapons:['streitaxt','morgenstern','kriegsbeil'],armors:['schuppen','brigant'],xp:50},
  orkhaeuptling:{name:'Orkhäuptling',race:'ork',hp:[120,130],ms:[72,76],rs:[25,30],md:[12,15],rd:[10,12],init:[95,100],weapons:['bartaxt'],armors:['spangen'],xp:110,boss:true},
  goblin:{name:'Goblinplänkler',race:'goblin',hp:[32,40],ms:[40,46],rs:[52,58],md:[10,14],rd:[14,18],init:[125,135],weapons:['schleuder','wurfspeer','dolch'],armors:['kleidung','gambeson'],xp:18},
  schuppenkrieger:{name:'Schuppenkrieger',race:'echse',hp:[66,74],ms:[58,64],rs:[30,35],md:[8,12],rd:[8,12],init:[100,110],weapons:['speer','glefe','wurfspeer'],armors:['leder','schuppen'],xp:38},
  sumpfjaeger:{name:'Sumpfjäger',race:'echse',hp:[52,60],ms:[45,50],rs:[55,62],md:[8,12],rd:[10,14],init:[110,118],weapons:['wurfspeer','bogen'],armors:['leder'],xp:32},
  sumpfschleicher:{name:'Sumpfschleicher',hp:[75,85],ms:[58,64],rs:[0,0],md:[8,12],rd:[12,16],init:[100,110],weapons:['reissen'],armors:['fell'],ap:10,xp:45},
  pardelklinge:{name:'Pardelklinge',race:'pardel',hp:[50,58],ms:[62,68],rs:[40,46],md:[16,20],rd:[14,18],init:[135,145],weapons:['dolch','saebel','stilett'],armors:['gambeson','kleidung'],ap:10,xp:40},
  pardeljaeger:{name:'Pardeljäger',race:'pardel',hp:[48,55],ms:[48,52],rs:[60,66],md:[10,14],rd:[14,18],init:[125,135],weapons:['bogen','wurfspeer'],armors:['gambeson'],xp:35},
  sklavenjaeger:{name:'Sklavenjäger',hp:[62,70],ms:[60,66],rs:[40,45],md:[10,13],rd:[8,12],init:[100,108],weapons:['saebel','flegel','armbrust'],armors:['leder','lamellen'],xp:40},
  glutwaechter:{name:'Glutwächter',race:'drache',hp:[95,110],ms:[70,76],rs:[35,40],md:[14,18],rd:[14,18],init:[100,108],weapons:['zweihaender','glefe','rossschinder'],armors:['schuppenhemd','ritter'],xp:80},
  glutfuerst:{name:'Glutfürstin',race:'drache',hp:[140,150],ms:[78,82],rs:[40,45],md:[18,20],rd:[16,18],init:[105,110],weapons:['richtschwert'],armors:['prunk'],xp:160,boss:true},
  wiedergaenger:{name:'Wiedergänger',race:'untot',hp:[70,80],ms:[48,54],rs:[0,0],md:[0,3],rd:[0,3],init:[70,80],weapons:['knueppel','beil','kriegsbeil','langschwert'],armors:['kleidung','kette'],xp:30,fearless:true},
  knochenschuetze:{name:'Knochenschütze',race:'untot',hp:[45,52],ms:[30,35],rs:[50,56],md:[2,5],rd:[8,12],init:[80,90],weapons:['bogen','armbrust'],armors:['kleidung','leder'],xp:28,fearless:true},
  grabfuerst:{name:'Grabfürst',race:'untot',hp:[130,140],ms:[74,78],rs:[30,35],md:[14,16],rd:[12,14],init:[90,95],weapons:['bastard','zweihaender'],armors:['gotisch'],xp:150,boss:true,fearless:true},
});

/* Anwerbbare Söldner anderer Völker (nur über Bündnisse) */
Object.assign(BGS,{
  klankrieger:{name:'Klankrieger',race:'nord',volk:'nord',hp:[62,72],ms:[56,62],rs:[30,36],md:[4,8],rd:[2,6],init:[95,105],cost:[380,480],wage:18,weapon:'beil',armor:'wams',w:0,pro:'Zäh, wild im Nahkampf, kälteerprobt',con:'Ungeschickt mit Bogen',
    names:[['Hrafna','Torvik','Sigrun','Bjarnolf','Eyvind','Ragna','Hallvar','Asgerd','Kolbrun','Ulfrik'],['Eisfaust','Sturmhaar','Frostbart','Rabenruf','Schneewolf','Hornbrecher']],
    story:['Wurde aus der Klanhalle geschickt, um im Süden Ruhm zu sammeln.','Hat geschworen, der Kompanie zu folgen, bis die Schuld des Klans beglichen ist.']},
  elfenschuetze:{name:'Hainschütze',race:'elf',volk:'elf',hp:[44,52],ms:[46,52],rs:[64,72],md:[8,12],rd:[10,14],init:[118,128],cost:[560,680],wage:24,weapon:'bogen',armor:'gambeson',w:0,pro:'Hervorragender Schütze, sehr flink',con:'Wenig Leben',
    names:[['Aelvar','Liriel','Thaeron','Sylwen','Iraen','Caelith','Myrrin','Elorin'],['vom Silberhain','Morgentau','Blattwisper','Mondlicht','Sternfarn']],
    story:['Hat mehr Winter gesehen als die ganze Kompanie zusammen und spricht selten darüber.','Der Hain schickt sie als Pfand des Bündnisses. Sie beobachtet die Menschen mit Neugier.']},
  zwergenkrieger:{name:'Sippenkrieger',race:'zwerg',volk:'zwerg',hp:[70,78],ms:[58,64],rs:[34,40],md:[12,16],rd:[12,16],init:[80,88],cost:[560,680],wage:24,weapon:'picke',armor:'kette',w:0,pro:'Kaum zu fällen, eigene Kettenrüstung',con:'Langsam',
    names:[['Garmund','Borrik','Hildgra','Kragan','Orla','Tormek','Brunla','Haldor'],['Steinbrecher','Eisenhand','Tiefgraber','Erzbart','Ambossfaust']],
    story:['Hat die Stollen der Sippe verlassen, um die Welt unter freiem Himmel zu sehen.','Zählt jeden Sold zweimal und jeden Feind nur einmal.']},
  orksoeldner:{name:'Orksöldner',race:'ork',volk:'ork',hp:[85,95],ms:[60,66],rs:[20,26],md:[2,6],rd:[2,6],init:[90,98],cost:[420,520],wage:22,weapon:'kriegsbeil',armor:'leder',w:0,pro:'Riesige Kraft und viel Leben',con:'Kaum Abwehr, schlechter Schütze',
    names:[['Gruzzag','Mokrah','Throgg','Ushka','Brakk','Zurgol','Narghul','Kruva'],['Schädelspalter','Eisenzahn','Blutfaust','Knochenbrecher','der Narbige']],
    story:['Der Häuptling hat ihn der Kompanie überlassen. Ob als Ehre oder Strafe, sagt er nicht.','Will beweisen, dass ein Ork mehr wert ist als zehn Menschen.']},
  echsenkrieger:{name:'Schuppenkrieger',race:'echse',volk:'echse',hp:[64,72],ms:[56,62],rs:[42,48],md:[8,12],rd:[8,12],init:[100,110],cost:[420,520],wage:20,weapon:'speer',armor:'leder',w:0,pro:'Ausgewogen, im Sumpf zu Hause',con:'Fremd unter Menschen',
    names:[['Ssirak','Thessk','Ixhal','Shazrel','Krissa','Vaszith'],['vom Schilf','Nebelschuppe','Moorauge','Kaltblut']],
    story:['Spricht eure Sprache nur gebrochen, aber versteht jedes Wort über Gold.','Hat das Gelege seines Volkes geschützt. Jetzt schützt er euch.']},
  pardellaeufer:{name:'Pardelklinge',race:'pardel',volk:'pardel',hp:[48,56],ms:[60,66],rs:[44,50],md:[14,18],rd:[12,16],init:[130,140],cost:[520,620],wage:22,weapon:'saebel',armor:'gambeson',w:0,pro:'Blitzschnell und schwer zu treffen',con:'Wenig Leben',
    names:[['Raishi','Mirka','Tazu','Nyela','Kesh','Saphra','Jhaar'],['Goldfell','Flinkpfote','Sonnenauge','Dornkralle']],
    story:['Ihr habt ihre Leute aus Ketten befreit. Sie vergisst keine Schuld.','Jagt lieber Menschen, die es verdient haben, als Gazellen.']},
  drachenblut:{name:'Drachenblütiger',race:'drache',volk:'drache',hp:[85,95],ms:[66,72],rs:[36,42],md:[12,16],rd:[12,16],init:[100,108],cost:[1000,1200],wage:40,weapon:'zweihaender',armor:'schuppenhemd',w:0,pro:'Ein Kämpfer wie aus alten Liedern',con:'Sehr teuer',lvlBonus:1,
    names:[['Vaelor','Azhra','Kyrrion','Seraphel','Ignatha','Vorruk'],['Glutblut','Aschenschwinge','Flammenherz','Schuppenstolz']],
    story:['In seinen Adern soll Drachenblut fließen. Wer ihn kämpfen sieht, glaubt es.','Hat die Glutprobe selbst bestanden und sucht nun Gegner, die ihn fordern.']},
});
const raceOfBg=bg=>(BGS[bg]&&BGS[bg].race)||'mensch';

/* Die Völker und ihre Landstriche */
const VOELKER={
  nord:{sturm:()=>['klanjarl','klanberserker','klanberserker','klanmann','klanmann'],feind:'drache',fehde:'Eis gegen Glut: Seit Menschengedenken stoßen die Klans und die Drachenblütigen an den Feuerbergen aneinander.',in:'einer Klanhalle',zur:'zur Klanhalle',pnames:['Hrafnheim', 'Isvald', 'Frostholm', 'Skjaldvik', 'Ulfsgard', 'Weißfjell'],name:'Frostklans',land:'Frostmark',col:'#a9cde0',tint:'rgba(215,235,255,.29)',bias:{h:.05},settle:'Klanhalle',bg:'klankrieger',race:'nord',
    intro:'Rauch steigt aus einer langen Holzhalle. Bärtige Krieger mustern euch mit verschränkten Armen. Fremde, die hier Gastrecht wollen, müssen sich erst beweisen.',
    bands:[{name:'Klanplünderer',foes:()=>[...rep('klanmann',R(2,3)),...(Math.random()<.4?['klanberserker']:[])],loot:[150,260]},{name:'Berserkerhaufen',foes:()=>['klanberserker','klanberserker','klanmann'],loot:[220,340],tier:3}],
    quest:{title:'Die Blutfehde',text:'Ein abtrünniger Jarl hat die Halle verraten und plündert mit seinen Leuten das Umland. Bringt seinen Kopf, dann trinkt der Klan mit euch.',place:'Lager des Abtrünnigen',foes:()=>['klanjarl','klanmann','klanmann','klanmann']}},
  elf:{sturm:()=>['hainklinge','hainklinge','hainlaeufer','hainlaeufer','hainlaeufer'],feind:'ork',fehde:'Die Orks brennen den Wald nieder, um Weiden für ihre Herden zu schaffen. Das Hainvolk vergibt das nicht.',in:'einer Hainstatt',zur:'zur Hainstatt',pnames:['Aelwyn', 'Silberlaub', 'Mondquell', 'Lirathal', 'Taufarn'],name:'Hainvolk',land:'Silberhain',col:'#b7d9a0',tint:'rgba(190,240,200,.22)',bias:{m:.12},settle:'Hainstatt',bg:'elfenschuetze',race:'elf',
    intro:'Zwischen uralten Bäumen hängen Brücken aus Seil und Licht. Bogenschützen zeigen sich erst, als ihr längst umstellt seid.',
    bands:[{name:'Hainwacht',foes:()=>[...rep('hainlaeufer',R(1,2)),'hainklinge'],loot:[160,260]}],
    quest:{title:'Fäulnis im Hain',text:'Aus einem alten Grabhügel kriechen die Toten in den heiligen Hain. Das Hainvolk hasst es, Fremde um Hilfe zu bitten, aber es bittet euch.',place:'Fauler Grabhügel',foes:()=>['wiedergaenger','wiedergaenger','wiedergaenger','knochenschuetze','knochenschuetze']}},
  zwerg:{sturm:()=>['sippenwaechter','sippenwaechter','sippenwaechter','sippenschuetze','sippenschuetze'],feind:'ork',fehde:'Orks und Goblins plündern seit Generationen die Stollen der Sippen. Zwischen ihnen gibt es nur Blut.',in:'einem Sippentor',zur:'zum Sippentor',pnames:['Erzhall', 'Tiefenkluft', 'Ambossgrund', 'Grauhammer', 'Kargstein'],name:'Steinsippen',land:'Eisengrate',col:'#c9a27a',tint:'rgba(230,190,150,.22)',bias:{h:.09},settle:'Sippentor',bg:'zwergenkrieger',race:'zwerg',
    intro:'Ein Tor aus behauenem Stein, so hoch wie drei Männer. Dahinter klingen Hämmer. Die Wachen lassen euch nicht hinein, reden aber mit euch.',
    bands:[{name:'Sippenstreife',foes:()=>['sippenwaechter',...rep('sippenschuetze',R(1,2))],loot:[200,320]},{name:'Goblinhaufen',foes:()=>rep('goblin',R(3,4)),loot:[80,160],always:true}],
    quest:{title:'Die Tiefe erwacht',text:'Goblins sind in die oberen Stollen eingebrochen, angeführt von einem Ork. Räumt die Stollen, und die Sippe wird euch einen Krieger leihen.',place:'Eingebrochener Stollen',foes:()=>['orkkrieger',...rep('goblin',4)]}},
  ork:{sturm:()=>['orkhaeuptling','orkkrieger','orkkrieger','goblin','goblin'],feind:'zwerg',fehde:'Die Sippen haben die besten Jagdgründe der Horde mit Mauern verschlossen. Dafür sollen sie bezahlen.',in:'einem Kriegslager',zur:'zum Kriegslager',pnames:['Schädelgrund', 'Blutfeuer', 'Krummzahn', 'Aschenpfahl', 'Gor-Mukh'],name:'Orkhorden',land:'Aschensteppe',col:'#d08a52',tint:'rgba(255,170,90,.22)',bias:{m:-.15},settle:'Kriegslager',bg:'orksoeldner',race:'ork',
    intro:'Pfähle mit Schädeln, Feuer, Trommeln. Ein riesiger Ork lacht, als er eure kleine Kompanie sieht. Orks achten nur eines: Stärke.',
    bands:[{name:'Orkhaufen',foes:()=>[...rep('orkkrieger',R(1,2)),...rep('orkjung',R(1,2))],loot:[180,300]},{name:'Goblinbande',foes:()=>[...rep('goblin',R(2,3)),'orkjung'],loot:[90,170],always:true}],
    quest:{title:'Recht des Stärkeren',text:'Der Häuptling fordert euch heraus: Schlagt ihn und seine Leibwache im Ring. Gewinnt ihr, folgen euch seine Krieger.',place:'Kampfring',foes:()=>['orkhaeuptling','orkkrieger','orkjung','orkjung']}},
  echse:{sturm:()=>['schuppenkrieger','schuppenkrieger','schuppenkrieger','sumpfjaeger','sumpfschleicher'],feind:'pardel',fehde:'Das Pardelvolk jagt in den Sümpfen und raubt die Gelege. Das Schuppenvolk duldet keine Jäger.',in:'einem Pfahldorf',zur:'zum Pfahldorf',pnames:['Sszirath', 'Nebelheim', 'Schilfthron', 'Ixmoor', 'Kaltwasser'],name:'Schuppenvolk',land:'Nebelsümpfe',col:'#7fb7a0',tint:'rgba(120,200,170,.24)',bias:{m:.12,h:-.06},settle:'Pfahldorf',bg:'echsenkrieger',race:'echse',
    intro:'Hütten auf Pfählen über dem Moor, Nebel und Zischen. Die Schuppenleute beobachten euch reglos mit gelben Augen.',
    bands:[{name:'Schuppenjäger',foes:()=>[...rep('schuppenkrieger',R(1,2)),...rep('sumpfjaeger',R(1,2))],loot:[150,260]},{name:'Sumpfschleicher',foes:()=>rep('sumpfschleicher',R(2,3)),loot:[0,0],always:true}],
    quest:{title:'Das Gelege',text:'Sumpfschleicher fressen die Eier des Volkes. Tötet die Bestien an ihrer Tränke, und das Schuppenvolk zählt euch zu den Seinen.',place:'Tränke der Schleicher',foes:()=>rep('sumpfschleicher',4)}},
  pardel:{sturm:()=>['pardelklinge','pardelklinge','pardelklinge','pardeljaeger','pardeljaeger'],feind:'echse',fehde:'Die Schuppenleute vergiften die Wasserstellen der Savanne. Für das Pardelvolk sind sie Ungeziefer.',in:'einem Zeltlager',zur:'zum Zeltlager',pnames:['Sonnenrast', 'Goldgras', 'Kesh-Tamar', 'Windkreis', 'Rotdorn'],name:'Pardelvolk',land:'Goldsavanne',col:'#e2c26a',tint:'rgba(255,220,120,.22)',bias:{m:-.12},settle:'Zeltlager',bg:'pardellaeufer',race:'pardel',
    intro:'Bunte Zelte im hohen Gras. Katzenhafte Gestalten mit gefleckter Haut kommen lautlos näher. Ihr Blick ist misstrauisch, aber nicht feindselig.',
    bands:[{name:'Pardelrudel',foes:()=>[...rep('pardelklinge',R(1,2)),...rep('pardeljaeger',R(1,2))],loot:[160,260]}],
    quest:{title:'Die Ketten',text:'Sklavenjäger aus dem Menschenland haben Kinder des Volkes verschleppt. Befreit sie, und ihre Klingen gehören euch.',place:'Lager der Sklavenjäger',foes:()=>['hauptmann',...rep('sklavenjaeger',3),'armbruster']}},
  drache:{sturm:()=>['glutfuerst','glutwaechter','glutwaechter','glutwaechter'],feind:'nord',fehde:'Die Frostklans haben einst eine Glutfeste gestürmt. Die Drachenblütigen vergessen nie.',in:'einer Glutfeste',zur:'zur Glutfeste',pnames:['Vorrakh', 'Aschenhorst', 'Glutthron', 'Schwarzschlund'],name:'Drachenblütige',land:'Glutberge',col:'#e07a5a',tint:'rgba(255,120,80,.24)',bias:{h:.07,m:-.1},settle:'Glutfeste',bg:'drachenblut',race:'drache',
    intro:'Eine Feste aus schwarzem Stein, warm wie ein Ofen. Wer hier dienen will, muss die Glutprobe bestehen. Viele Söldner haben es versucht.',
    bands:[{name:'Glutwächter',foes:()=>rep('glutwaechter',R(2,3)),loot:[300,480],tier:2}],
    quest:{title:'Die Glutprobe',text:'Kämpft gegen die Fürstin der Feste und ihre Wächter. Niemand erwartet, dass ihr gewinnt. Wer es dennoch schafft, wird Blutsbruder.',place:'Glutring',foes:()=>['glutfuerst','glutwaechter','glutwaechter']}},
  untot:{name:'Die Verfluchten',land:'Totenmark',col:'#9aa6b8',tint:'rgba(70,80,110,.34)',bias:{m:.05,h:-.03},settle:'Gruft',race:'untot',hostile:true,
    intro:'Kahle Bäume, Grabsteine ohne Namen. Aus einer Gruft dringt kalter Hauch. Hier gibt es nichts zu verhandeln.',
    bands:[{name:'Totenzug',foes:()=>[...rep('wiedergaenger',R(2,3)),...rep('knochenschuetze',R(0,1))],loot:[120,220]},{name:'Gefolge des Grabfürsten',foes:()=>['grabfuerst','wiedergaenger','wiedergaenger','knochenschuetze'],loot:[400,600],tier:4}]},
};
const VKEYS=Object.keys(VOELKER);
const VCENTER={c:24.5,r:16},KERN_R=24;
let VORD=null;
function vorder(){const sd=S.seed%1000003;if(VORD&&VORD.sd===sd)return VORD.l;const l=VKEYS.slice().sort((a,b)=>hash2(VKEYS.indexOf(a),7,sd)-hash2(VKEYS.indexOf(b),7,sd));VORD={sd,l};return l}
const VCACHE={sd:-1,m:new Map()};
function volkAbs(ac,ar){
  const sd0=S.seed%1000003;if(VCACHE.sd!==sd0){VCACHE.sd=sd0;VCACHE.m.clear()}const ck=ac*100003+ar;const hit=VCACHE.m.get(ck);if(hit)return hit;const res=volkAbs0(ac,ar);VCACHE.m.set(ck,res);return res}
function volkAbs0(ac,ar){
  const sd=S.seed%1000003,dx=(ac+(ar&1)*.5)-VCENTER.c,dy=(ar-VCENTER.r)*.866;
  const d=Math.hypot(dx,dy)+(fbm(ac*.08,ar*.08,sd+333)-.5)*10;if(d<KERN_R)return 'kern';
  const a=Math.atan2(dy,dx)+(fbm(ac*.05+9,ar*.05+9,sd+777)-.5)*1.4;const l=vorder(),n=l.length;
  return l[((Math.floor((a/(2*Math.PI)+1+hash2(3,5,sd))*n)%n)+n)%n];
}
const volkAt=(c,r)=>volkAbs(absC(c),absR(r));
function vPlaceName(v){const V=VOELKER[v];if(V.hostile)return 'Gruft der Verfluchten';const used=new Set((S.pois||[]).map(p=>p.name));const f=V.pnames.map(n=>V.settle+' '+n).filter(n=>!used.has(n));return f.length?pick(f):V.settle+' '+genName()}
const volkName=v=>v==='kern'?'Kernlande':VOELKER[v].land;
function ensureVoelker(){S.vq=S.vq||{};S.bund=S.bund||{};S.vseen=S.vseen||{};S.krieg=S.krieg||{};S.besiegt=S.besiegt||{}}
function volkStatus(v){const V=VOELKER[v];if(V.hostile)return['Feindlich','#e05a3a'];if(S.besiegt[v])return['Besiegt','#b9a0d0'];if(S.krieg[v])return['Krieg','#ff5a3a'];if(S.ruhe&&S.ruhe[v]&&!S.bund[v])return['Waffenruhe','#c9b46a'];if(S.bund[v])return['Verbündet','#8fc46a'];const q=S.vq[v];if(q&&q.stage===2)return['Probe bestanden','#b9d08a'];if(q)return['Probe läuft','#e0b64e'];return['Misstrauisch','#e0a040']}
function volkBadge(v){const V=VOELKER[v],st=volkStatus(v);return `<span class="chip" style="background:transparent;border-color:${V.col};color:${V.col}" title="${esc(V.land)}">${esc(V.name)} · <span style="color:${st[1]}">${st[0]}</span></span>`}

/* Beim Betreten eines neuen Landstrichs */
function volkEnter(c,r){
  const v=volkAt(c,r);if(v==='kern'||S.vseen[v])return;S.vseen[v]=S.day;const V=VOELKER[v];
  let s=(S.pois||[]).find(p=>p.volk===v&&hdist(p.c,p.r,c,r)<=26);
  if(!s){const sp=landNear(c,r,4,10,(cc,rr2)=>volkAt(cc,rr2)===v&&!S.towns.some(t=>hdist(t.c,t.r,cc,rr2)<3)&&!poiAt(cc,rr2));
    if(sp){s={id:S.nextId++,type:V.hostile?'gruft':'siedlung',volk:v,c:sp.c,r:sp.r,name:vPlaceName(v),used:false};S.pois.push(s);markDirty(sp.c,sp.r)}}
  chron('Die Kompanie betritt '+V.land+', das Land der '+V.name+'.');
  S.news={title:'Neues Land: '+V.land,text:`Ihr habt ${V.land} erreicht, das Land der ${V.name}. ${V.hostile?'Hier wandeln die Toten. Rechnet mit nichts als Kampf.':`Ihre Krieger sind Fremden gegenüber misstrauisch. In ${V.in} könnt ihr um eine Bewährungsprobe bitten. Wer sie besteht, darf Krieger dieses Volkes anwerben.`}${s?' Ein Ort des Volkes ist auf der Karte eingezeichnet.':''}`};
  if(s)reveal(s.c,s.r,2);
}

/* Probe annehmen, Ziel setzen */
function startVQuest(p){
  const V=VOELKER[p.volk],Q=V.quest;const t=landNear(p.c,p.r,3,7,(c,r)=>!S.towns.some(x=>x.c===c&&x.r===r)&&!poiAt(c,r));if(!t)return false;
  S.vq[p.volk]={stage:1,target:{c:t.c,r:t.r},title:Q.title,text:Q.text,place:Q.place,home:p.id};reveal(t.c,t.r,2);chron(`${V.name}: Bewährungsprobe „${Q.title}“ angenommen.`);return true}
const vquestAt=(c,r)=>Object.entries(S.vq||{}).find(([v,q])=>q.stage===1&&q.target.c===c&&q.target.r===r);
function vquestBattle(v){const V=VOELKER[v],q=S.vq[v],tier=Math.max(2,dangerAt(q.target.c,q.target.r));
  return{title:q.place,place:V.land,reward:Math.round((300+tier*120)/5)*5,foes:V.quest.foes(),event:true,vquest:v,tier,biome:wtile(q.target.c,q.target.r).t,noTierAdd:true}}
function sealBund(v,notes){
  const V=VOELKER[v];S.bund[v]=S.day;S.vq[v].stage=3;S.renown=(S.renown||0)+15;notes.push(`Bündnis mit den ${V.name}! Ruhm +15.`);
  S.bands=S.bands.filter(b=>b.volk!==v);
  if(S.roster.length<MAX_ROSTER){const m=makeMerc(V.bg,{lvl:3});m.deployed=S.roster.filter(x=>x.deployed).length<MAX_DEP;m.bio=[{d:S.day,t:`Kam als Pfand des Bündnisses mit den ${V.name} zur Kompanie.`}];S.roster.push(m);notes.push(`${m.name} (${BGS[V.bg].name}, Stufe 3) schließt sich als Pfand des Bündnisses an.`);chron(`${m.name} von den ${V.name} schließt sich an.`)}
  else{S.gold+=400;notes.push('Für einen weiteren Krieger ist kein Platz. Das Volk schenkt euch stattdessen 400 Gold.')}
  chron(`Bündnis mit den ${V.name} geschlossen.`);delete S.krieg[v];startWar(v,notes);
}
function settleRecruits(p){const V=VOELKER[p.volk];if(!p.recruits||S.day-(p.rstamp||-99)>=7){p.recruits=Array.from({length:2},()=>makeMerc(V.bg));p.rstamp=S.day}return p.recruits}

/* Besuch einer Siedlung */
async function openSettlement(p){
  const V=VOELKER[p.volk],q=S.vq[p.volk],allied=!!S.bund[p.volk]||!!S.besiegt[p.volk],notes=[];
  const lab={label:V.name+' · '+V.land,name:p.name};let text=esc(V.intro),opts=[];
  if(S.krieg[p.volk]){
    const a=allyOf(p.volk),k=S.krieg[p.volk];text=`Kriegshörner, als ihr euch nähert. Man erkennt euch als Verbündete der ${esc(a?VOELKER[a].name:'Feinde')}. Hier gibt es nur noch Stahl.<br><br><b>Krieg seit Tag ${k.since} · ${k.siege} Siege gegen ihre Kriegshaufen.</b><br><span class="muted">Ein Sturm auf die ${esc(V.settle)} ist die Entscheidungsschlacht. Gelingt er, ist der Krieg gewonnen. Jeder Sieg über ihre Kriegshaufen schwächt die Verteidiger.</span>`;
    const o=await poiDialog(lab,text,[{t:'Die Siedlung stürmen (Entscheidungsschlacht)',battle:sturmBattle(p)},{t:'Abziehen',run:()=>{}}]);if(!o)return null;if(o.battle){const bt=o.battle;const cut=Math.min(2,Math.floor(k.siege/3));bt.foes=bt.foes.slice(0,bt.foes.length-cut);return bt}return null;
  }
  if(allied){
    const rec=settleRecruits(p);text+=S.besiegt[p.volk]?' <br><br><b>Das besiegte Volk beugt sich. Manche Krieger folgen jetzt euch.</b>':' <br><br><b>Ihr seid hier als Verbündete willkommen.</b>';
    rec.forEach((m,i)=>{const pr=Math.round(m.price*.9);opts.push({t:`Anwerben: ${m.name}, ${BGS[m.bg].name} (${pr} Gold, Sold ${m.wage})`,ok:S.gold>=pr&&S.roster.length<MAX_ROSTER,run:()=>{S.gold-=pr;rec.splice(i,1);m.deployed=S.roster.filter(x=>x.deployed).length<MAX_DEP;m.bio=[{d:S.day,t:`Schloss sich in ${p.name} der Kompanie an.`}];S.roster.push(m);notes.push(m.name+' schließt sich an.');chron(m.name+' ('+V.name+') schließt sich an.')}})});
    if(S.bund[p.volk])opts.push({t:'Gastrecht nutzen: rasten, alle +30 Leben',run:()=>{S.roster.forEach(m=>m.hp=Math.min(eff(m).hpMax,m.hp+30));advanceHours(8,notes);notes.push('Alle erholen sich.')}});
  }else if(!q){
    text+=`<br><br><b>Bewährungsprobe: ${esc(V.quest.title)}</b><br>${esc(V.quest.text)}<br><span class="muted">Lohn: Bündnis, ein Krieger der ${esc(V.name)} schließt sich an, danach könnt ihr hier anwerben.</span>${V.feind?`<br><span style="color:#f0a08a">Achtung: Ein Bündnis bedeutet Krieg mit den ${esc(VOELKER[V.feind].name)}, ihren Erzfeinden.${S.bund[V.feind]?` Euer Bündnis mit den ${esc(VOELKER[V.feind].name)} würde zerbrechen!`:''}</span>`:''}`;
    opts.push({t:'Die Probe annehmen',run:()=>{if(startVQuest(p))notes.push(`Das Ziel „${V.quest.place}“ ist auf der Karte markiert (Banner in den Farben der ${V.name}).`);else notes.push('Niemand weiß gerade, wo der Feind steckt. Versucht es später noch einmal.')}});
  }else if(q.stage===1){text+=`<br><br>Die Probe „${esc(q.title)}“ steht noch aus. Das Ziel liegt ${travelLabel(S.party,q.target)} entfernt.`}
  else if(q.stage===2){text+='<br><br>Die Kunde von eurem Sieg ist euch vorausgeeilt. Man erwartet euch.';opts.push({t:'Von der Probe berichten und das Bündnis besiegeln',run:()=>sealBund(p.volk,notes)})}
  opts.push({t:'Weiterziehen',run:()=>{}});
  const o=await poiDialog(lab,text,opts);if(!o)return null;o.run();save();if(notes.length)await resultDialog(p.name,'',notes);return null;
}

/* Landstrich-Banden */
function volkBand(v,tier){const V=VOELKER[v];const calm=S.bund[v]||S.besiegt[v];const ok=V.bands.filter(b=>(b.tier||0)<=tier&&(b.always||!calm));return ok.length?{tpl:pick(ok),volk:calm?null:v}:null}

/* Landstrich-Zeichnung auf der Weltkarte */
function drawSettlement(ctx,p,x,y,HS,now){
  const V=VOELKER[p.volk],s=HS*.5,col=V.col;ctx.strokeStyle=INK;ctx.lineWidth=.8;
  if(p.type==='gruft'){ctx.fillStyle='#5c606a';ctx.fillRect(x-s*.9,y-s*.5,s*1.8,s*1.1);ctx.strokeRect(x-s*.9,y-s*.5,s*1.8,s*1.1);ctx.beginPath();ctx.moveTo(x-s*1.05,y-s*.5);ctx.lineTo(x,y-s*1.2);ctx.lineTo(x+s*1.05,y-s*.5);ctx.closePath();ctx.fillStyle='#3e424b';ctx.fill();ctx.stroke();
    ctx.fillStyle='#0d0f12';ctx.fillRect(x-s*.25,y-s*.15,s*.5,s*.75);if(!p.used){const pr=.5+.5*Math.sin(now/400);ctx.fillStyle=`rgba(120,240,220,${.3+pr*.4})`;ctx.fillRect(x-s*.15,y+s*.05,s*.3,s*.1)}return}
  const sd={nord:'halle',ork:'zelt',pardel:'zelt',elf:'baum',zwerg:'tor',drache:'tor',echse:'pfahl'}[p.volk];
  if(sd==='halle'){ctx.fillStyle='#6b4a2c';ctx.fillRect(x-s*1.1,y-s*.2,s*2.2,s*.8);ctx.strokeRect(x-s*1.1,y-s*.2,s*2.2,s*.8);ctx.beginPath();ctx.moveTo(x-s*1.3,y-s*.2);ctx.quadraticCurveTo(x,y-s*1.4,x+s*1.3,y-s*.2);ctx.closePath();ctx.fillStyle='#4a3420';ctx.fill();ctx.stroke();ctx.strokeStyle=col;ctx.lineWidth=1.4;ctx.beginPath();ctx.moveTo(x-s*1.1,y-s*.45);ctx.lineTo(x-s*1.45,y-s*.95);ctx.moveTo(x+s*1.1,y-s*.45);ctx.lineTo(x+s*1.45,y-s*.95);ctx.stroke()}
  if(sd==='zelt'){for(const[tx,ty,tw]of[[-s*.55,s*.45,s*1.05],[s*.55,s*.55,s*.9],[0,s*.1,s*.8]]){ctx.fillStyle=p.volk==='ork'?'#6a4a30':col;ctx.beginPath();ctx.moveTo(x+tx-tw/2,y+ty);ctx.lineTo(x+tx,y+ty-tw*.9);ctx.lineTo(x+tx+tw/2,y+ty);ctx.closePath();ctx.fill();ctx.stroke()}
    if(p.volk==='ork'){ctx.strokeStyle='#e8e0c8';ctx.lineWidth=1;for(const dx of[-1.1,1.1]){ctx.beginPath();ctx.moveTo(x+dx*s,y+s*.6);ctx.lineTo(x+dx*s,y-s*.9);ctx.stroke();ctx.fillStyle='#e8e0c8';ctx.beginPath();ctx.arc(x+dx*s,y-s,s*.15,0,7);ctx.fill()}}}
  if(sd==='baum'){ctx.fillStyle='#5a4128';ctx.fillRect(x-s*.18,y-s*.4,s*.36,s*1.0);rr(ctx,x,y-s*.9,s*1.15,s*.95,'#9cc98a','#2f5a30');const pr=.5+.5*Math.sin(now/600);ctx.fillStyle=`rgba(230,255,200,${.4+pr*.4})`;for(const[a,b]of[[-.5,-.9],[.4,-1.1],[.1,-.5]]){ctx.beginPath();ctx.arc(x+a*s,y+b*s,s*.09,0,7);ctx.fill()}}
  if(sd==='tor'){ctx.fillStyle=p.volk==='drache'?'#2c2422':'#7d7468';ctx.beginPath();ctx.moveTo(x-s*1.25,y+s*.6);ctx.lineTo(x-s*.6,y-s*1.3);ctx.lineTo(x+s*.6,y-s*1.3);ctx.lineTo(x+s*1.25,y+s*.6);ctx.closePath();ctx.fill();ctx.stroke();
    ctx.fillStyle=p.volk==='drache'?`rgba(255,${120+Math.round(40*Math.sin(now/300))},40,.9)`:'#1a1612';ctx.beginPath();ctx.moveTo(x-s*.4,y+s*.6);ctx.lineTo(x-s*.4,y-s*.2);ctx.quadraticCurveTo(x,y-s*.7,x+s*.4,y-s*.2);ctx.lineTo(x+s*.4,y+s*.6);ctx.closePath();ctx.fill();ctx.strokeStyle=col;ctx.lineWidth=1.2;ctx.stroke()}
  if(sd==='pfahl'){ctx.strokeStyle='#4a3a28';ctx.lineWidth=1.4;for(const dx of[-.8,-.2,.4,.9]){ctx.beginPath();ctx.moveTo(x+dx*s,y+s*.7);ctx.lineTo(x+dx*s,y);ctx.stroke()}ctx.fillStyle='#6f7f5a';ctx.strokeStyle=INK;ctx.lineWidth=.8;ctx.beginPath();ctx.ellipse(x,y-s*.3,s*1.2,s*.55,0,Math.PI,0);ctx.closePath();ctx.fill();ctx.stroke();ctx.fillStyle='rgba(200,220,210,.25)';ctx.beginPath();ctx.ellipse(x,y+s*.7,s*1.4,s*.25,0,0,7);ctx.fill()}
  {const fs=Math.max(10,Math.round(HS*.55));ctx.font=`700 ${fs}px 'Grenze Gotisch', Georgia, serif`;ctx.textAlign='center';ctx.textBaseline='middle';const tw=ctx.measureText(p.name).width+10,ty=y+s*1.55;ctx.fillStyle='rgba(243,232,204,.94)';ctx.fillRect(x-tw/2,ty-fs*.62,tw,fs*1.24);ctx.strokeStyle=col;ctx.lineWidth=1.4;ctx.strokeRect(x-tw/2+.5,ty-fs*.62+.5,tw-1,fs*1.24-1);ctx.fillStyle=inkC(col);ctx.fillText(p.name,x,ty+1)}
  // Banner mit Bündnisstatus
  const al=S.bund[p.volk];ctx.strokeStyle=INK;ctx.lineWidth=1.2;ctx.beginPath();ctx.moveTo(x+s*1.2,y+s*.5);ctx.lineTo(x+s*1.2,y-s*1.6);ctx.stroke();
  ctx.fillStyle=al?'#8fc46a':col;ctx.beginPath();ctx.moveTo(x+s*1.2,y-s*1.6);ctx.lineTo(x+s*2,y-s*1.35+Math.sin(now/260)*1.5);ctx.lineTo(x+s*1.2,y-s*1.05);ctx.closePath();ctx.fill();ctx.stroke();
}
function drawVQuests(ctx,now,HS){
  for(const[v,q]of Object.entries(S.vq||{})){if(q.stage!==1)continue;const[x,y]=wcenter(q.target.c,q.target.r);const col=VOELKER[v].col;const pr=.5+.5*Math.sin(now/380),wave=Math.sin(now/260)*HS*.08;
    ctx.strokeStyle=col;ctx.globalAlpha=.4+pr*.5;ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(x,y+HS*.45,HS*(.55+pr*.3),HS*(.22+pr*.12),0,0,7);ctx.stroke();ctx.globalAlpha=1;
    ctx.strokeStyle=INK;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x-HS*.2,y+HS*.45);ctx.lineTo(x-HS*.2,y-HS*.95);ctx.stroke();
    ctx.fillStyle=col;ctx.beginPath();ctx.moveTo(x-HS*.2,y-HS*.95);ctx.quadraticCurveTo(x+HS*.3,y-HS*.95+wave,x+HS*.7,y-HS*.7+wave);ctx.lineTo(x-HS*.2,y-HS*.35);ctx.closePath();ctx.fill();ctx.lineWidth=1;ctx.stroke();
    ctx.fillStyle=INK;ctx.font=`700 ${Math.max(9,Math.round(HS*.5))}px 'Alegreya Sans', sans-serif`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('!',x+HS*.15,y-HS*.68)}
}
