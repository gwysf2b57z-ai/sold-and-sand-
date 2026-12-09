'use strict';
/* Sold und Stahl – Fortgeschrittene Laufbahnen (Stufe 2) und Meister (Stufe 3) (Teil 7, Reihenfolge zählt) */
/* ================= Fortgeschrittene Laufbahnen (Stufe 2) und Meister (Stufe 3) ================= */
const ADV={
  torwaechter:{name:'Torwächter',from:'schildtraeger',col:'#3c5f78',deco:'pauld',glyph:'tower',bonus:{hp:5,md:5},r3:{md:5},ability:'shove',stat:'block',need:[10,30,70],label:'Nahkampfangriffe abgewehrt',flav:'Hält Engstellen und wirft Feinde zurück.'},
  bannertraeger:{name:'Bannerträger',from:'schildtraeger',col:'#6b3a72',deco:'banner',glyph:'flag',bonus:{hp:5,init:5},r3:{hp:8},ability:'rally',stat:'abil',need:[4,12,30],label:'Banner gehisst',flav:'Wo das Banner steht, weicht keiner.'},
  lanzenknecht:{name:'Lanzenknecht',from:'schildtraeger',col:'#2e5a52',deco:'plume',glyph:'spear',bonus:{ms:4,md:3},r3:{ms:5},ability:'spearwall',stat:'spear',need:[3,10,24],label:'Feinde im Speerwall getroffen',flav:'Wer anrennt, läuft in die Spitze.'},
  leibwaechter:{name:'Leibwächter',from:'schildtraeger',col:'#4b4f6b',deco:'sash',glyph:'shield',bonus:{hp:8,md:3},r3:{hp:10},ability:'protect',stat:'abil',need:[5,15,35],label:'Verbündete beschützt',flav:'Steht zwischen dem Schwert und den eigenen Leuten.'},
  berserker:{name:'Berserker',from:'haudegen',col:'#9b2a1a',deco:'horns',glyph:'axe',bonus:{hp:6,ms:5},r3:{ms:5},ability:'frenzy',stat:'kills',need:[4,12,30],label:'Feinde im Nahkampf erschlagen',flav:'Vergisst im Kampf Schmerz und Vorsicht.'},
  wirbelklinge:{name:'Wirbelklinge',from:'haudegen',col:'#a3521f',deco:'scarf',glyph:'swirl',bonus:{ms:4,init:6},r3:{init:8},ability:'sweep',stat:'abil',need:[4,12,30],label:'Rundschläge ausgeführt',flav:'Kämpft am liebsten mitten im Gedränge.'},
  kopfjaeger:{name:'Kopfjäger',from:'haudegen',col:'#5c2a2a',deco:'hood',glyph:'skull',bonus:{ms:6},r3:{ms:5},ability:'execute',stat:'akill',need:[4,12,30],label:'Feinde zur Strecke gebracht',flav:'Wittert Schwäche und beendet es.'},
  brecher:{name:'Brecher',from:'haudegen',col:'#6e4a2a',deco:'pauld',glyph:'hammer',bonus:{hp:8,ms:3},r3:{hp:10},ability:'stun',stat:'abil',need:[3,10,24],label:'Betäubungsschläge ausgeführt',flav:'Ein Schlag, und der Gegner weiß nicht mehr, wo er ist.'},
  kopfschuetze:{name:'Kopfschütze',from:'schuetze',col:'#3e5a2a',deco:'hood',glyph:'eye',bonus:{rs:6},r3:{rs:5},ability:'headshot',stat:'far',need:[8,25,60],label:'Treffer auf 5 oder mehr Felder',flav:'Ein Schuss, ein Ziel.'},
  plaenkler:{name:'Plänkler',from:'schuetze',col:'#5f7a3a',deco:'scarf',glyph:'arrows',bonus:{rs:3,init:8},r3:{init:8},ability:'double',stat:'rhit',need:[10,30,70],label:'Fernkampftreffer',flav:'Schnell an der Sehne, schnell wieder weg.'},
  brandschuetze:{name:'Brandschütze',from:'schuetze',col:'#a34a1a',deco:'plume',glyph:'flame',bonus:{rs:4,rd:3},r3:{rs:5},ability:'firearrow',stat:'dotdmg',need:[50,180,450],label:'Schaden durch Feuer und Gift',flav:'Riecht immer ein wenig nach Pech und Rauch.'},
  spaeher:{name:'Späher',from:'schuetze',col:'#4a5a3a',deco:'sash',glyph:'target',bonus:{rd:4,init:6},r3:{rd:5},ability:'mark',stat:'abil',need:[5,15,35],label:'Ziele markiert',flav:'Sieht die Lücke, bevor die anderen sie suchen.'},
  feldchirurg:{name:'Feldchirurg',from:'feldscher',col:'#c9c2a8',deco:'sash',glyph:'cross',bonus:{hp:4,md:3},r3:{hp:8},ability:'surgery',stat:'healed',need:[100,300,700],label:'Lebenspunkte geheilt',flav:'Näht, wo andere schon das Grab schaufeln.'},
  kraeuterkundiger:{name:'Kräuterkundige',from:'feldscher',col:'#6f8a4a',deco:'hood',glyph:'leaf',bonus:{init:5,rd:3},r3:{init:6},ability:'herbs',stat:'healed',need:[100,300,700],label:'Lebenspunkte geheilt',flav:'Kennt jedes Kraut am Wegesrand.'},
  seelsorger:{name:'Seelsorger',from:'feldscher',col:'#8a7a5a',deco:'tabard',glyph:'sun',bonus:{hp:4,init:4},r3:{hp:8},ability:'solace',stat:'abil',need:[5,15,35],label:'Zuspruch gegeben',flav:'Ein gutes Wort zur rechten Zeit wiegt ein Schwert auf.'},
  giftmischer:{name:'Giftmischer',from:'feldscher',col:'#4f6a4a',deco:'scarf',glyph:'drop',bonus:{ms:3,rs:3,init:4},r3:{init:6},ability:'poison',stat:'dotdmg',need:[50,180,450],label:'Schaden durch Feuer und Gift',flav:'Wer heilen kann, weiß auch, wie man das Gegenteil tut.'},
  kriegsherr:{name:'Kriegsherr',tier:3,lines:['schildtraeger','haudegen'],col:'#8a6a1a',deco:'crown',glyph:'crown',bonus:{hp:10,ms:5,md:5},r3:{hp:10},ability:'warcry',stat:'wins',need:[3,8,15],label:'Gefechte gewonnen',flav:'Die Kompanie folgt dieser Stimme überallhin.'},
  schlaechter:{name:'Schlächter',tier:3,lines:['haudegen','schildtraeger'],col:'#6a1010',deco:'horns',glyph:'skull',bonus:{hp:8,ms:8},r3:{ms:6},ability:'carnage',stat:'akill',need:[6,18,40],label:'Feinde zur Strecke gebracht',flav:'Wo dieser Mensch steht, liegt danach keiner mehr.'},
  bastion:{name:'Bastion',tier:3,lines:['schildtraeger','feldscher'],col:'#3a4a5a',deco:'pauld',glyph:'tower',bonus:{hp:12,md:8,rd:5},r3:{md:6},ability:'bulwark',stat:'block',need:[15,40,90],label:'Nahkampfangriffe abgewehrt',flav:'Eine Mauer aus Fleisch und Stahl.'},
  feldprediger:{name:'Feldprediger',tier:3,lines:['feldscher','schildtraeger'],col:'#d8d0b0',deco:'tabard',glyph:'sun',bonus:{hp:8,init:6,md:4},r3:{hp:10},ability:'blessing',stat:'healed',need:[150,400,900],label:'Lebenspunkte geheilt',flav:'Heilt Leib und Mut zugleich.'},
  waffenmeister:{name:'Waffenmeister',tier:3,lines:['haudegen','schuetze'],col:'#7a7a8a',deco:'sash',glyph:'swords',bonus:{ms:6,rs:6,init:4},r3:{ms:4,rs:4},ability:'flurry',stat:'dmg',need:[400,1200,3000],label:'Schaden an Leben verursacht',flav:'Jede Waffe wird in diesen Händen tödlich.'},
  schattenklinge:{name:'Schattenklinge',tier:3,lines:['haudegen','schuetze'],col:'#2a2a3a',deco:'hood',glyph:'moon',bonus:{ms:6,init:10,rd:4},r3:{init:10},ability:'assassinate',stat:'akill',need:[6,18,40],label:'Feinde zur Strecke gebracht',flav:'Kommt aus der Flanke und ist wieder fort.'},
  falkenmeister:{name:'Falkenmeister',tier:3,lines:['schuetze','feldscher'],col:'#5a6a2a',deco:'plume',glyph:'arrows',bonus:{rs:10,rd:4},r3:{rs:6},ability:'volley',stat:'far',need:[10,30,70],label:'Treffer auf 5 oder mehr Felder',flav:'Lässt es Pfeile regnen.'},
  alchemist:{name:'Alchemist',tier:3,lines:['feldscher','schuetze'],col:'#4a7a6a',deco:'scarf',glyph:'flame',bonus:{init:6,rs:4,md:4},r3:{init:8},ability:'firepot',stat:'dotdmg',need:[80,250,600],label:'Schaden durch Feuer und Gift',flav:'Trägt Feuer in Tontöpfen.'},
};
Object.assign(ABIL,{
  shove:{name:'Schildstoß',ap:5,target:'enemy',melee:true,hit:5,mult:.8,push:1,daze:3,desc:'Nahkampf, ×0,8 Schaden. Stößt das Ziel ein Feld zurück, es verliert 3 AP im nächsten Zug.'},
  rally:{name:'Banner hissen',ap:4,target:'self',aura:{r:2,morale:12,hit:10},desc:'Verbündete im Umkreis von 2 Feldern: +12 Moral und +10 Treffer im nächsten Zug.'},
  spearwall:{name:'Speerwall',ap:4,target:'self',melee:true,desc:'Bis zum nächsten eigenen Zug: Der erste Feind, der neben dich tritt, wird sofort angegriffen (×1,2 Schaden).'},
  protect:{name:'Beschützen',ap:3,target:'ally',range:1,guard:15,desc:'Ein angrenzender Verbündeter erhält +15 Abwehr bis zu seinem nächsten Zug.'},
  frenzy:{name:'Raserei',ap:2,target:'self',desc:'Bis zum nächsten eigenen Zug: +25 % Nahkampfschaden, aber Feinde treffen dich um 10 leichter.'},
  sweep:{name:'Rundschlag',ap:6,target:'enemy',melee:true,cleave:true,mult:.8,desc:'Trifft das Ziel und alle anderen angrenzenden Feinde mit ×0,8 Schaden.'},
  execute:{name:'Hinrichten',ap:5,target:'enemy',melee:true,hit:5,mult:1,exec:.35,desc:'Nahkampf, +5 Treffer. Gegen Ziele unter 35 % Leben doppelter Schaden.'},
  stun:{name:'Betäubungsschlag',ap:6,target:'enemy',melee:true,hit:-5,mult:.7,stun:1,desc:'Nahkampf, ×0,7 Schaden. Bei Treffer setzt das Ziel seinen nächsten Zug aus.'},
  headshot:{name:'Kopfschuss',ap:7,target:'enemy',ranged:true,hit:-10,mult:1.6,pierce:.25,desc:'Fernkampf, −10 Treffer, ×1,6 Schaden, durchschlägt Rüstung besser.'},
  double:{name:'Doppelschuss',ap:7,target:'enemy',ranged:true,hit:-5,mult:.75,double:true,desc:'Zwei Schüsse auf ein Ziel, je ×0,75 Schaden.'},
  firearrow:{name:'Brandpfeil',ap:6,target:'enemy',ranged:true,mult:.9,dot:{dmg:8,turns:2,name:'Brennt'},desc:'Fernkampf, ×0,9 Schaden. Bei Treffer brennt das Ziel: 8 Schaden je Zug für 2 Züge, ohne Rüstung.'},
  mark:{name:'Markieren',ap:3,target:'enemy',range:6,nohit:true,markv:15,desc:'Ziel in bis zu 6 Feldern: Bis Ende der nächsten Runde treffen alle Verbündeten es mit +15 und +10 % Schaden.'},
  surgery:{name:'Wundnaht',ap:6,target:'ally',range:1,heal:25,hpl:3,desc:'Heilt einen angrenzenden Verbündeten (oder dich) um 25 + 3 je Stufe.'},
  herbs:{name:'Kräutersud',ap:5,target:'self',areaHeal:{r:1,amt:10,pl:1},desc:'Heilt dich und alle angrenzenden Verbündeten um 10 + 1 je Stufe.'},
  solace:{name:'Zuspruch',ap:3,target:'ally',range:3,morale:25,apb:2,desc:'Verbündeter in bis zu 3 Feldern: +25 Moral und +2 AP im nächsten Zug.'},
  poison:{name:'Giftstich',ap:5,target:'enemy',mult:.8,dot:{dmg:6,turns:3,name:'Vergiftet'},desc:'Angriff mit ×0,8 Schaden. Bei Treffer vergiftet: 6 Schaden je Zug für 3 Züge, ohne Rüstung.'},
  warcry:{name:'Schlachtruf',ap:4,target:'self',once:true,aura:{r:99,morale:20,hit:10},apGain:2,desc:'Einmal je Gefecht: Alle Verbündeten +20 Moral und +10 Treffer im nächsten Zug, du erhältst 2 AP zurück.'},
  carnage:{name:'Gemetzel',ap:6,target:'enemy',melee:true,cleave:true,mult:1,killAp:2,desc:'Trifft das Ziel und alle anderen angrenzenden Feinde mit vollem Schaden. Jeder Kill gibt +2 AP.'},
  bulwark:{name:'Unbeugsam',ap:4,target:'self',guard:30,allyGuard:15,desc:'+30 Abwehr für dich, +15 für angrenzende Verbündete, bis zum nächsten eigenen Zug.'},
  blessing:{name:'Segen',ap:5,target:'self',areaHeal:{r:2,amt:15,pl:1},aura:{r:2,morale:15,hit:0},desc:'Verbündete im Umkreis von 2 Feldern (und du) heilen 15 + 1 je Stufe und gewinnen +15 Moral.'},
  flurry:{name:'Klingenwirbel',ap:6,target:'enemy',double:true,mult:.9,desc:'Zwei Angriffe mit der Waffe, je ×0,9 Schaden.'},
  assassinate:{name:'Meucheln',ap:5,target:'enemy',melee:true,hit:15,mult:1.3,flankX:1.4,desc:'Nahkampf, +15 Treffer, ×1,3 Schaden, gegen flankierte Ziele ×1,8.'},
  volley:{name:'Pfeilhagel',ap:7,target:'enemy',ranged:true,mult:.8,splash:1,desc:'Fernkampf auf das Ziel und alle Feinde direkt daneben, je ×0,8 Schaden.'},
  firepot:{name:'Feuertopf',ap:6,target:'enemy',range:4,nohit:true,throwDmg:[12,20],splash:1,dot:{dmg:10,turns:2,name:'Brennt'},desc:'Wurf bis 4 Felder: Ziel und angrenzende Feinde erleiden 12–20 Schaden ohne Rüstung und brennen 2 Züge (10 je Zug).'},
});
const ABIL_OWNER={};
for(const[k,a]of Object.entries(ADV)){
  const ab=ABIL[a.ability].name;
  JOBS[k]={name:a.name,desc:a.flav,bonus:a.bonus,ability:a.ability,tier:a.tier||2,from:a.from,lines:a.lines,col:a.col,deco:a.deco,glyph:a.glyph,r3:a.r3,flav:a.flav};
  JOB_TRIALS[k]={stat:a.stat,need:a.need,label:a.label,passive:`Laufbahn-Bonus: ${fmtBonus(a.bonus)}.`,ranks:[`${ab} kostet 1 AP weniger`,`${ab} wirkt 25 % stärker`,`Meisterschaft: ${fmtBonus(a.r3)}`]};
  ABIL_OWNER[a.ability]=k;
}
/* ================= Weitere Start-Laufbahnen mit eigenen Folge- und Meisterlaufbahnen ================= */
const BASE2={
  speerknecht:{name:'Speerknecht',col:'#5a6a7a',glyph:'spear',bonus:{ms:3,md:3},r3:{md:5},ability:'thrust',stat:'reach',need:[8,25,60],label:'Treffer auf 2 Felder Abstand',passive:'Abstand: +10 Treffer mit Stangenwaffen (Reichweite 2).',flav:'Hält den Feind mit der langen Spitze auf Abstand.'},
  kundschafter:{name:'Kundschafter',col:'#6a5a3a',glyph:'eye',bonus:{init:8,rd:3},r3:{init:8},ability:'distract',stat:'moveAp',need:[150,400,900],label:'Aktionspunkte für Bewegung',passive:'Leichtfüßig: Wald und Anhöhe kosten 1 AP weniger.',flav:'Schnell, wendig und immer zuerst am Feind.'},
  fechter:{name:'Fechter',col:'#7a2f4a',glyph:'swords',bonus:{md:5,init:4},r3:{md:5},ability:'riposte',stat:'riposte',need:[5,15,35],label:'Konterangriffe',passive:'Zweikampf: +10 Nahkampfabwehr, wenn nur ein Feind angrenzt.',flav:'Lebt von Täuschung, Parade und dem schnellen Stich danach.'},
  raufer:{name:'Raufbold',col:'#7a5a2a',glyph:'hammer',bonus:{hp:8,ms:2},r3:{hp:10},ability:'grapple',stat:'taken',need:[150,400,900],label:'Schaden eingesteckt',passive:'Dickschädel: erleidet 10 % weniger Schaden an Leben.',flav:'Hat in mehr Schenken geprügelt als auf Schlachtfeldern gestanden.'},
};
const ADV2={
  hellebardier:{name:'Hellebardier',from:'speerknecht',col:'#4a5a6a',deco:'pauld',glyph:'axe',bonus:{ms:4,md:3},r3:{ms:5},ability:'hook',stat:'abil',need:[4,12,30],label:'Feinde herangezogen',flav:'Zieht Feinde mit dem Haken aus ihren Reihen.'},
  phalanx:{name:'Phalanxkämpfer',from:'speerknecht',col:'#3a4f5f',deco:'plume',glyph:'shield',bonus:{hp:6,md:5},r3:{md:5},ability:'phalanx',stat:'block',need:[10,30,70],label:'Nahkampfangriffe abgewehrt',flav:'Schulter an Schulter, Spitze an Spitze.'},
  stecher:{name:'Stecher',from:'speerknecht',col:'#5f4a3a',deco:'scarf',glyph:'spear',bonus:{ms:6},r3:{ms:5},ability:'skewer',stat:'reach',need:[10,30,70],label:'Treffer auf 2 Felder Abstand',flav:'Ein Stoß, zwei Leiber.'},
  wachtmeister:{name:'Wachtmeister',from:'speerknecht',col:'#6a6a4a',deco:'sash',glyph:'flag',bonus:{hp:5,init:5},r3:{hp:8},ability:'order',stat:'abil',need:[5,15,35],label:'Befehle erteilt',flav:'Eine laute Stimme ordnet jedes Gedränge.'},
  faehrtenleser:{name:'Fährtenleser',from:'kundschafter',col:'#4a5a32',deco:'hood',glyph:'leaf',bonus:{rs:4,init:4},r3:{init:6},ability:'ambush',stat:'akill',need:[4,12,30],label:'Feinde zur Strecke gebracht',flav:'Schlägt zu, bevor der Feind überhaupt aufblickt.'},
  schleicher:{name:'Schleicher',from:'kundschafter',col:'#2f3a3a',deco:'scarf',glyph:'moon',bonus:{md:4,rd:6},r3:{rd:5},ability:'vanish',stat:'abil',need:[5,15,35],label:'Untergetaucht',flav:'Eben noch da, jetzt nur noch ein Schatten.'},
  wegelagerer:{name:'Wegelagerer',from:'kundschafter',col:'#5a3a2a',deco:'hood',glyph:'skull',bonus:{ms:4,init:4},r3:{ms:5},ability:'trip',stat:'abil',need:[4,12,30],label:'Feinde zu Fall gebracht',flav:'Kennt jeden schmutzigen Trick der Landstraße.'},
  pfadfinder:{name:'Pfadfinder',from:'kundschafter',col:'#6a7a4a',deco:'plume',glyph:'target',bonus:{init:6,rd:4},r3:{init:8},ability:'scout',stat:'abil',need:[4,12,30],label:'Ziele für die Kompanie ausgespäht',flav:'Weiß immer, wo der Feind am schwächsten ist.'},
  klingentaenzer:{name:'Klingentänzer',from:'fechter',col:'#8a3a5a',deco:'scarf',glyph:'swirl',bonus:{ms:4,init:6},r3:{init:8},ability:'lunge',stat:'kills',need:[4,12,30],label:'Feinde im Nahkampf erschlagen',flav:'Tanzt durch den Kampf, als wäre er ein Fest.'},
  duellant:{name:'Duellant',from:'fechter',col:'#5a1f3a',deco:'sash',glyph:'swords',bonus:{ms:4,md:4},r3:{ms:5},ability:'disarm',stat:'abil',need:[4,12,30],label:'Gegner entwaffnet',flav:'Nimmt dem Gegner zuerst die Waffe, dann den Mut.'},
  fechtmeister:{name:'Fechtmeister',from:'fechter',col:'#7a4a6a',deco:'pauld',glyph:'sun',bonus:{ms:5,md:3},r3:{ms:5},ability:'quick',stat:'dmg',need:[300,900,2200],label:'Schaden an Leben verursacht',flav:'Zwei Stiche, wo andere einen schaffen.'},
  parierer:{name:'Parierer',from:'fechter',col:'#4a3a5a',deco:'tabard',glyph:'shield',bonus:{md:6,hp:4},r3:{md:5},ability:'parry',stat:'riposte',need:[6,18,40],label:'Konterangriffe',flav:'Jeder Hieb gegen ihn wird zur Einladung.'},
  ringer:{name:'Ringer',from:'raufer',col:'#8a6a3a',deco:'scarf',glyph:'hammer',bonus:{hp:6,ms:4},r3:{ms:5},ability:'throw',stat:'abil',need:[4,12,30],label:'Gegner geworfen',flav:'Packt zu und lässt den Gegner fliegen.'},
  schlaeger:{name:'Schläger',from:'raufer',col:'#6a3a1a',deco:'horns',glyph:'axe',bonus:{hp:8,ms:3},r3:{hp:10},ability:'headbutt',stat:'abil',need:[3,10,24],label:'Kopfstöße ausgeteilt',flav:'Der Schädel ist die beste Waffe.'},
  trunkenbold:{name:'Trunkenbold',from:'raufer',col:'#7a6a2a',deco:'sash',glyph:'drop',bonus:{hp:10},r3:{hp:10},ability:'drink',stat:'taken',need:[200,500,1100],label:'Schaden eingesteckt',flav:'Ein Schluck, und der Schmerz ist vergessen.'},
  eisenkiefer:{name:'Eisenkiefer',from:'raufer',col:'#5a4a3a',deco:'pauld',glyph:'tower',bonus:{hp:8,md:4},r3:{hp:10},ability:'taunt',stat:'taken',need:[200,500,1100],label:'Schaden eingesteckt',flav:'Ruft den Feind zu sich und lacht dabei.'},
  landsknecht:{name:'Landsknecht',tier:3,lines:['speerknecht','schildtraeger'],col:'#6a4a6a',deco:'plume',glyph:'spear',bonus:{hp:8,ms:6,md:5},r3:{ms:6},ability:'pikestorm',stat:'reach',need:[15,40,90],label:'Treffer auf 2 Felder Abstand',flav:'Bunte Tracht, lange Spieße, kein Erbarmen.'},
  feldwebel:{name:'Feldwebel',tier:3,lines:['speerknecht','kundschafter'],col:'#5a5a3a',deco:'crown',glyph:'flag',bonus:{hp:8,init:8,md:4},r3:{hp:10},ability:'command',stat:'wins',need:[3,8,15],label:'Gefechte gewonnen',flav:'Kennt jeden Mann und jede Frau beim Namen.'},
  huene:{name:'Hüne',tier:3,lines:['raufer','speerknecht'],col:'#4a3a2a',deco:'horns',glyph:'tower',bonus:{hp:15,ms:5},r3:{hp:12},ability:'quake',stat:'taken',need:[300,800,1800],label:'Schaden eingesteckt',flav:'Wenn dieser Mensch aufstampft, wanken die Reihen.'},
  soeldnerfuerst:{name:'Söldnerfürst',tier:3,lines:['speerknecht','fechter'],col:'#8a5a1a',deco:'crown',glyph:'crown',bonus:{hp:8,ms:5,md:5,init:4},r3:{md:6},ability:'rally2',stat:'wins',need:[3,8,15],label:'Gefechte gewonnen',flav:'Gold, Ruhm und eine Kompanie, die alles dafür tut.'},
  jagdmeister:{name:'Jagdmeister',tier:3,lines:['kundschafter','schuetze'],col:'#4a6a3a',deco:'plume',glyph:'target',bonus:{rs:8,init:6},r3:{rs:6},ability:'hunt',stat:'akill',need:[6,18,40],label:'Feinde zur Strecke gebracht',flav:'Treibt die Beute, bis sie fällt.'},
  schattenlaeufer:{name:'Schattenläufer',tier:3,lines:['kundschafter','fechter'],col:'#1f2a2f',deco:'hood',glyph:'moon',bonus:{ms:6,init:10,md:4},r3:{init:10},ability:'blink',stat:'akill',need:[6,18,40],label:'Feinde zur Strecke gebracht',flav:'Steht plötzlich hinter dir.'},
  wildling:{name:'Wildling',tier:3,lines:['kundschafter','raufer'],col:'#5a2a1a',deco:'horns',glyph:'claw',bonus:{hp:8,ms:6,init:6},r3:{ms:6},ability:'savage',stat:'dotdmg',need:[80,250,600],label:'Schaden durch Blutung, Feuer und Gift',flav:'Kämpft wie ein Tier, das man in die Ecke getrieben hat.'},
  klingenmeister:{name:'Klingenmeister',tier:3,lines:['fechter','haudegen'],col:'#6a2a4a',deco:'sash',glyph:'swirl',bonus:{ms:8,md:5,init:4},r3:{ms:6},ability:'bladestorm',stat:'riposte',need:[10,30,70],label:'Konterangriffe',flav:'Ein Wirbel aus Stahl, der jede Lücke findet.'},
  gladiator:{name:'Gladiator',tier:3,lines:['fechter','raufer'],col:'#8a3a1a',deco:'pauld',glyph:'shield',bonus:{hp:10,ms:6,md:4},r3:{hp:10},ability:'showoff',stat:'akill',need:[6,18,40],label:'Feinde zur Strecke gebracht',flav:'Kämpft für den Jubel und bekommt ihn.'},
  kriegsbaer:{name:'Kriegsbär',tier:3,lines:['raufer','haudegen'],col:'#4a2a1a',deco:'horns',glyph:'hammer',bonus:{hp:14,ms:6},r3:{hp:12},ability:'maul',stat:'abil',need:[4,12,28],label:'Gegner zermalmt',flav:'Ein Berg aus Muskeln und schlechter Laune.'},
};
Object.assign(ABIL,{
  thrust:{name:'Ausfallstoß',ap:5,target:'enemy',melee:true,hit:15,mult:1.1,daze:2,desc:'Nahkampf, +15 Treffer, ×1,1 Schaden. Bei Treffer verliert das Ziel 2 AP im nächsten Zug.'},
  distract:{name:'Ablenken',ap:3,target:'enemy',range:4,nohit:true,dazeFx:3,shakeFx:10,desc:'Feind in bis zu 4 Feldern: verliert 3 AP und trifft im nächsten Zug um 10 schlechter.'},
  riposte:{name:'Konterhaltung',ap:3,target:'self',ripost:true,desc:'Bis zum nächsten eigenen Zug: Jeder verfehlte Nahkampfangriff gegen dich wird sofort gekontert (×0,8 Schaden).'},
  grapple:{name:'Niederringen',ap:4,target:'enemy',melee:true,hit:10,mult:.5,root:true,expose:10,desc:'Nahkampf, +10 Treffer, ×0,5 Schaden. Bei Treffer kann das Ziel sich im nächsten Zug nicht bewegen und wird um 10 leichter getroffen.'},
  hook:{name:'Einhaken',ap:5,target:'enemy',melee:true,mult:.9,pull:true,desc:'Nahkampf, ×0,9 Schaden. Bei Treffer wird das Ziel ein Feld zu dir gezogen.'},
  phalanx:{name:'Phalanx',ap:4,target:'self',guard:15,allyGuard:10,desc:'+15 Abwehr für dich und +10 für angrenzende Verbündete bis zum nächsten eigenen Zug.'},
  skewer:{name:'Durchbohren',ap:6,target:'enemy',melee:true,mult:1.2,pierce:.3,line:true,desc:'Nahkampf, ×1,2 Schaden, durchschlägt Rüstung. Trifft auch den Feind direkt dahinter.'},
  order:{name:'Befehl',ap:3,target:'ally',range:3,apb:3,rallyFx:10,desc:'Verbündeter in bis zu 3 Feldern: +3 AP und +10 Treffer im nächsten Zug.'},
  ambush:{name:'Hinterhalt',ap:5,target:'enemy',hit:10,mult:1,unaware:1.6,desc:'Angriff mit +10 Treffer. Hat das Ziel in dieser Runde noch nicht gehandelt: ×1,6 Schaden.'},
  vanish:{name:'Untertauchen',ap:3,target:'self',guard:25,desc:'+25 Abwehr bis zum nächsten eigenen Zug.'},
  trip:{name:'Beinstellen',ap:4,target:'enemy',melee:true,mult:.6,hit:10,root:true,expose:15,desc:'Nahkampf, ×0,6 Schaden. Bei Treffer liegt das Ziel am Boden: keine Bewegung und +15 für alle Angreifer bis zu seinem Zug.'},
  scout:{name:'Ausspähen',ap:4,target:'self',aura:{r:99,morale:5,hit:8},desc:'Alle Verbündeten: +8 Treffer und +5 Moral im nächsten Zug.'},
  lunge:{name:'Ausfall',ap:4,target:'enemy',melee:true,hit:10,mult:1.2,apOnHit:2,desc:'Nahkampf, +10 Treffer, ×1,2 Schaden. Bei Treffer erhältst du 2 AP zurück.'},
  disarm:{name:'Entwaffnen',ap:4,target:'enemy',melee:true,mult:.6,shake:20,desc:'Nahkampf, ×0,6 Schaden. Bei Treffer trifft das Ziel im nächsten Zug um 20 schlechter.'},
  quick:{name:'Schnelle Folge',ap:5,target:'enemy',melee:true,hit:5,mult:.7,double:true,desc:'Zwei schnelle Nahkampfangriffe mit +5 Treffer, je ×0,7 Schaden.'},
  parry:{name:'Parade',ap:4,target:'self',guard:20,ripost:true,desc:'+20 Abwehr und Konterhaltung bis zum nächsten eigenen Zug.'},
  throw:{name:'Schulterwurf',ap:5,target:'enemy',melee:true,mult:.8,push:1,daze:3,desc:'Nahkampf, ×0,8 Schaden. Wirft das Ziel ein Feld zurück, es verliert 3 AP.'},
  headbutt:{name:'Kopfstoß',ap:5,target:'enemy',melee:true,mult:.9,stun:1,selfDmg:5,desc:'Nahkampf, ×0,9 Schaden, betäubt bei Treffer. Kostet dich 5 Leben.'},
  drink:{name:'Kräftiger Schluck',ap:3,target:'self',once:true,areaHeal:{r:0,amt:20,pl:1},aura:{r:0,morale:25,hit:0},desc:'Einmal je Gefecht: heilt 20 + 1 je Stufe und +25 Moral.'},
  taunt:{name:'Herausfordern',ap:3,target:'self',guard:10,taunt:true,desc:'Feinde greifen bevorzugt dich an. +10 Abwehr bis zum nächsten eigenen Zug.'},
  pikestorm:{name:'Speersturm',ap:6,target:'enemy',melee:true,mult:1.1,line:true,daze:2,desc:'Nahkampf, ×1,1 Schaden auf das Ziel und den Feind dahinter. Beide verlieren 2 AP.'},
  command:{name:'Kommando',ap:4,target:'self',once:true,aura:{r:99,morale:15,hit:12,apb:2},desc:'Einmal je Gefecht: Alle Verbündeten +15 Moral, +12 Treffer und +2 AP im nächsten Zug.'},
  quake:{name:'Erdstoß',ap:6,target:'self',melee:true,quake:{mult:.6,daze:3},desc:'Trifft alle angrenzenden Feinde mit ×0,6 Schaden und stößt sie zurück. Sie verlieren 3 AP.'},
  rally2:{name:'Fürstenwort',ap:4,target:'self',aura:{r:3,morale:10,hit:10,apb:1},apGain:2,desc:'Verbündete in 3 Feldern: +10 Moral, +10 Treffer, +1 AP im nächsten Zug. Du erhältst 2 AP zurück.'},
  hunt:{name:'Hetzjagd',ap:6,target:'enemy',hit:10,mult:1.2,markOnHit:15,desc:'Angriff mit +10 Treffer, ×1,2 Schaden. Bei Treffer ist das Ziel für alle markiert (+15 Treffer, +10 % Schaden).'},
  blink:{name:'Schattenschritt',ap:6,target:'enemy',melee:true,blink:4,hit:15,mult:1.3,desc:'Springt neben einen Feind in bis zu 4 Feldern und greift mit +15 Treffer und ×1,3 Schaden an.'},
  savage:{name:'Zerfleischen',ap:5,target:'enemy',melee:true,mult:1.1,dot:{dmg:8,turns:3,name:'Blutet'},desc:'Nahkampf, ×1,1 Schaden. Bei Treffer blutet das Ziel: 8 Schaden je Zug für 3 Züge.'},
  bladestorm:{name:'Klingensturm',ap:6,target:'enemy',melee:true,cleave:true,mult:.9,thenRipost:true,desc:'Trifft alle angrenzenden Feinde mit ×0,9 Schaden, danach Konterhaltung bis zum nächsten Zug.'},
  showoff:{name:'Schaukampf',ap:5,target:'enemy',melee:true,hit:5,mult:1.3,killMorale:15,desc:'Nahkampf, ×1,3 Schaden. Tötet der Schlag, gewinnen alle Verbündeten +15 Moral.'},
  maul:{name:'Zermalmen',ap:7,target:'enemy',melee:true,mult:1.4,armorX:1.5,stun:1,desc:'Nahkampf, ×1,4 Schaden, ×1,5 gegen Rüstung, betäubt bei Treffer.'},
});
for(const[k,a]of Object.entries(BASE2)){
  JOBS[k]={name:a.name,desc:a.flav,bonus:a.bonus,ability:a.ability,tier:1,col:a.col,glyph:a.glyph,r3:a.r3,flav:a.flav};
  const ab=ABIL[a.ability].name;
  JOB_TRIALS[k]={stat:a.stat,need:a.need,label:a.label,passive:a.passive,ranks:[`${ab} kostet 1 AP weniger`,`${ab} wirkt 25 % stärker`,`Meisterschaft: ${fmtBonus(a.r3)}`]};
  ABIL_OWNER[a.ability]=k;
}
for(const[k,a]of Object.entries(ADV2)){
  ADV[k]=a;const ab=ABIL[a.ability].name;
  JOBS[k]={name:a.name,desc:a.flav,bonus:a.bonus,ability:a.ability,tier:a.tier||2,from:a.from,lines:a.lines,col:a.col,deco:a.deco,glyph:a.glyph,r3:a.r3,flav:a.flav};
  JOB_TRIALS[k]={stat:a.stat,need:a.need,label:a.label,passive:`Laufbahn-Bonus: ${fmtBonus(a.bonus)}.`,ranks:[`${ab} kostet 1 AP weniger`,`${ab} wirkt 25 % stärker`,`Meisterschaft: ${fmtBonus(a.r3)}`]};
  ABIL_OWNER[a.ability]=k;
}
/* Zusätzliche Wirkungen */
function pullUnit(a,t){
  let best=null,bd=99;for(const[nc,nr]of neighbors(a.c,a.r)){if(tileAt(nc,nr).t==='fels'||B.units.some(x=>!x.dead&&x.c===nc&&x.r===nr))continue;const d=hdist(t.c,t.r,nc,nr);if(d<bd&&d<=1){bd=d;best=[nc,nr]}}
  if(!best||udist(a,t)<=1)return;t.anim={from:center(t.c,t.r),to:center(...best),t0:performance.now(),dur:D(160)};t.c=best[0];t.r=best[1];setTimeout(()=>{if(t)t.anim=null},D(170));float(t,'herangezogen','#e3b866',.8)}
function behind(a,t){return alive(t.side).find(x=>x!==t&&udist(x,t)===1&&hdist(a.c,a.r,x.c,x.r)===udist(a,t)+1)}
function fmtBonus(b){const N={hp:'Leben',ms:'Nahkampf',rs:'Fernkampf',md:'Abwehr N',rd:'Abwehr F',init:'Initiative'};return Object.entries(b||{}).map(([k,v])=>`+${v} ${N[k]}`).join(', ')}
const TIER_LBL=['','Grundlaufbahn','Fortgeschritten','Meister'];
const jobTier=j=>j==='rekrut'?0:(JOBS[j].tier||1);
const lineOf=m=>[...(m.path||[]),m.job];
const baseJob=m=>(m.path&&m.path[0])||m.job;
function lineBonus(m){const o={};for(const j of lineOf(m)){const J=JOBS[j];if(!J)continue;for(const k in J.bonus)o[k]=(o[k]||0)+J.bonus[k];if(J.r3&&m.jrank&&m.jrank[j]>=3)for(const k in J.r3)o[k]=(o[k]||0)+J.r3[k]}return o}
function advFit(m,k){const A=ADV[k],T=JOB_TRIALS[k];const own=T.stat==='abil'?0:Math.min(2,cntFor(m,k)/T.need[0]);
  if(A.tier===3)return A.lines.reduce((s,l)=>s+Math.min(2,baseFit(m,l))+(lineOf(m).includes(l)?1.5:0),0)+own;
  return (A.from===baseJob(m)?.6:0)+Math.min(2,baseFit(m,A.from))+own}
function nextJobs(m){const t=jobTier(m.job);if(t<1||t>=3)return[];const open=new Set([...openBases(m),baseJob(m)]);
  const c=Object.keys(ADV).filter(k=>t===1?(!ADV[k].tier||ADV[k].tier===2)&&open.has(ADV[k].from):ADV[k].tier===3&&ADV[k].lines.some(l=>open.has(l)));
  return c.sort((a,b)=>advFit(m,b)-advFit(m,a)).slice(0,4)}
const canAdvance=m=>jobTier(m.job)>=1&&jobTier(m.job)<3&&(m.jrank||{})[m.job]>=3;
function mercAbils(x){const m=jm(x);if(!m)return[];const ra=RACE_AB[raceOfBg(m.bg)];return[...lineOf(m).map(j=>JOBS[j]&&JOBS[j].ability).filter(Boolean),...(ra?[ra]:[])]}
function abFor(x,k){
  const m=jm(x),lvl=(x.lvl||m&&m.lvl||1);
  if(['wall','smash','aim','heal'].includes(k)){const a=abilOf(k,lvl);if(k==='wall')a.guard+=[0,0,5,10][jobRank(x,'schildtraeger')];if(k==='heal')a.amount+=[0,5,10,15][jobRank(x,'feldscher')];return a}
  const a=JSON.parse(JSON.stringify(ABIL[k]));a.key=k;const own=ABIL_OWNER[k];const rk=m&&m.jrank?m.jrank[own]||0:0;
  if(rk>=1)a.ap=Math.max(1,a.ap-1);a.pow=rk>=2?1.25:1;
  if(a.pow>1){if(a.mult)a.mult=+(a.mult*1.1).toFixed(2);if(a.guard)a.guard=Math.round(a.guard*a.pow);if(a.allyGuard)a.allyGuard=Math.round(a.allyGuard*a.pow);if(a.dot)a.dot.dmg=Math.round(a.dot.dmg*a.pow);if(a.heal)a.heal=Math.round(a.heal*a.pow);if(a.areaHeal)a.areaHeal.amt=Math.round(a.areaHeal.amt*a.pow);if(a.morale)a.morale=Math.round(a.morale*a.pow);if(a.aura){a.aura.morale=Math.round(a.aura.morale*a.pow);a.aura.hit=Math.round(a.aura.hit*a.pow)}if(a.markv)a.markv=Math.round(a.markv*a.pow);if(a.throwDmg)a.throwDmg=a.throwDmg.map(v=>Math.round(v*a.pow))}
  if(a.heal)a.amount=a.heal+(a.hpl||0)*lvl;if(a.areaHeal)a.areaHeal.total=a.areaHeal.amt+a.areaHeal.pl*lvl;
  return a;
}
function abDisabled(u,k,ab){const w=WEAPONS[u.weapon];return u.ap<ab.ap||(k==='wall'&&u.guard)||(k==='heal'&&u.healed)||(ab.ranged&&!w.ranged)||(ab.melee&&w.ranged)||(ab.once&&(u.once||{})[k])||(k==='spearwall'&&u.spear)||(k==='frenzy'&&u.frenzy)||(k==='bulwark'&&u.guard)||((k==='riposte'||k==='parry')&&u.ripost)||(k==='vanish'&&u.guard)||(k==='taunt'&&u.taunt)||(k==='quake'&&!foesOf(u).some(f=>udist(f,u)===1))}
function openAdvance(id){
  const m=S.roster.find(x=>x.id==id);if(!m||!canAdvance(m))return;const opts=nextJobs(m);const nt=jobTier(m.job)+1;
  showOverlay(`<span class="label">${esc(m.name)} · ${JOBS[m.job].name} Rang III</span><h2>${nt===3?'Meisterlaufbahn wählen':'Fortgeschrittene Laufbahn wählen'}</h2>
    <p class="muted">Bisherige Laufbahnen bleiben erhalten: Eigenheiten, Ränge und Fähigkeiten nimmst du mit. Die Wahl ist endgültig.</p>
    <div class="adv-grid">${opts.map(k=>{const J=JOBS[k],ab=abFor(m,J.ability)||ABIL[J.ability],T=JOB_TRIALS[k];return `<div class="adv-card" style="--jc:${J.col}">
      <span class="fig">${figureSVG({...figOf(m),job:k})}</span><h3>${J.name}</h3><p class="sub">${TIER_LBL[J.tier]}</p><p class="flav">${esc(J.flav)}</p>
      <p><b>${esc(ABIL[J.ability].name)}</b> (${ABIL[J.ability].ap} AP): ${esc(ABIL[J.ability].desc)}</p>
      <p class="hint">${esc(fmtBonus(J.bonus))}</p><p class="hint">Probe: ${esc(T.label)} (${T.need.join(' / ')})</p>
      <button class="primary" data-adv="${k}">${J.name} werden</button></div>`}).join('')}</div>
    <button id="adv-x">Später entscheiden</button>`,true);
  $('adv-x').onclick=closeOverlay;
  document.querySelectorAll('[data-adv]').forEach(b=>b.onclick=()=>{const k=b.dataset.adv;m.path=[...(m.path||[]),m.job];m.job=k;
    const txt=`${m.name} wird ${JOBS[k].name} (${TIER_LBL[JOBS[k].tier]}).`;bioAdd(m,`Schlug die Laufbahn als ${JOBS[k].name} ein.`);chron(txt);closeOverlay();save();renderCamp()});
}
/* --- Kampfwirkungen der Folgefähigkeiten --- */
function killUnit(t,a){
  if(t.dead)return;t.dead=true;t.hp=0;t.deathT=performance.now();onFall(t,a);if(a&&has(a,'blutrausch'))a.blood=Math.min(3,(a.blood||0)+1);tKill(a,t);if(a&&a.side==='p'&&t.foe){S.kills=S.kills||{};S.kills[t.foe]=(S.kills[t.foe]||0)+1}if(a&&a.side==='p'&&t.foe&&FOES[t.foe]&&FOES[t.foe].boss){bsOf(a).boss=t.name;a.ref.bossKills=(a.ref.bossKills||0)+1}addLog(`${t.name} fällt.`,'kill');
  if(a&&a.side==='p'&&!a.dead){a.ref.kills++;bsOf(a).kills++;jobBump(a,1,'akill');habit(a,isBeast(t)?'beast':'human');if(t.foe&&FOES[t.foe].boss)bsOf(a).boss=t.name;gainXp(a.ref,t.xp||15,B.ups||(B.ups=[]))}
}
function pushUnit(a,t){
  const d0=udist(a,t);let best=null;
  for(const[nc,nr]of neighbors(t.c,t.r)){if(tileAt(nc,nr).t==='fels')continue;if(B.units.some(x=>!x.dead&&x.c===nc&&x.r===nr))continue;if(hdist(a.c,a.r,nc,nr)>d0){best=[nc,nr];break}}
  if(!best){float(t,'hält stand','#c9c3b4',.8);return}
  t.anim={from:center(t.c,t.r),to:center(...best),t0:performance.now(),dur:D(160)};t.c=best[0];t.r=best[1];setTimeout(()=>{if(t)t.anim=null},D(170));float(t,'zurückgestoßen','#e3b866',.8);
}
function abilOnHit(a,t,ab){
  if(ab.stun){t.stun=1;setTimeout(()=>B&&float(t,'betäubt!','#e3b866',.9,1),D(300));addLog(`${t.name} ist betäubt.`,'sys')}
  if(ab.daze)t.daze=ab.daze;
  if(ab.dot){(t.dots=t.dots||[]).push({dmg:ab.dot.dmg,turns:ab.dot.turns,name:ab.dot.name,src:a});setTimeout(()=>B&&float(t,ab.dot.name,'#ff9a3c',.85),D(320))}
  if(ab.push)pushUnit(a,t);if(ab.pull)pullUnit(a,t);
  if(ab.root){t.rooted=true;setTimeout(()=>B&&float(t,'festgehalten','#e3b866',.8),D(360))}if(ab.expose)t.exposed=Math.max(t.exposed||0,ab.expose);if(ab.shake){t.shake=ab.shake;setTimeout(()=>B&&float(t,'entwaffnet','#e3b866',.85),D(360))}
  if(ab.apOnHit){a.ap=Math.min(a.apMax,a.ap+ab.apOnHit);float(a,'+'+ab.apOnHit+' AP','#e3b866',.8)}if(ab.markOnHit){t.markUntil=B.round+1;t.markV=ab.markOnHit;setTimeout(()=>B&&float(t,'markiert','#e3b866',.85),D(420))}
}
function auraBuff(u,ab){
  const al=alive(u.side);
  if(ab.aura)for(const x of al){if(x!==u&&udist(x,u)>ab.aura.r)continue;if(ab.aura.morale)changeMorale(x,ab.aura.morale);if(ab.aura.hit)x.rally=Math.max(x.rally||0,ab.aura.hit);if(ab.aura.apb&&x!==u)x.apb=Math.max(x.apb||0,ab.aura.apb)}
  if(ab.areaHeal)for(const x of al){if(x!==u&&udist(x,u)>ab.areaHeal.r)continue;const amt=Math.min(x.hpMax-x.hp,ab.areaHeal.total);if(amt>0){x.hp+=amt;float(x,'+'+amt,'#a9d47c');jobBump(u,amt,'healed')}}
  if(ab.allyGuard)for(const x of al)if(x!==u&&udist(x,u)===1)x.guard=(x.guard||0)+ab.allyGuard;
}
function useSelf(u,k){
  const ab=abFor(u,k);if(abDisabled(u,k,ab))return;u.ap-=ab.ap;jobBump(u,1,'ab:'+k);
  if(k==='wall'){u.guard=ab.guard;float(u,'Schildwall','#d4a650');addLog(u.name+' hebt den Schildwall (+'+ab.guard+' Abwehr).','sys')}
  else{
    if(ab.once)(u.once=u.once||{})[k]=1;
    if(k==='spearwall')u.spear=true;if(k==='frenzy')u.frenzy=true;if(ab.guard)u.guard=ab.guard;if(ab.ripost)u.ripost=true;if(ab.taunt)u.taunt=true;
    if(ab.quake){quakeAct(u,ab);return}
    auraBuff(u,ab);if(ab.apGain)u.ap=Math.min(u.apMax,u.ap+ab.apGain);
    float(u,ab.name,'#d4a650',.95,1);addLog(`${u.name}: ${ab.name}.`,'sys');
  }
  B.mode='attack';B.reach=reach(u);renderPanel();
}
async function quakeAct(u,ab){B.busy=true;float(u,ab.name,'#d4a650',1,1);B.shake={t0:performance.now(),mag:6,dur:300};
  for(const f of foesOf(u).filter(f=>udist(f,u)===1)){if(!B||B.over)break;await doAttack(u,f,{name:ab.name,ap:0,mult:ab.quake.mult*(ab.pow||1),push:1,daze:ab.quake.daze})}
  if(!B)return;B.busy=false;B.mode='attack';if(checkEnd())return;B.reach=reach(u);renderPanel()}
async function useOnAlly(u,t,k){
  const ab=abFor(u,k);if(team(t)!==team(u)||udist(u,t)>(ab.range||1)||abDisabled(u,k,ab))return false;
  B.busy=true;u.ap-=ab.ap;
  if(k==='heal'||ab.heal){u.healed=k==='heal'?true:u.healed;const amt=Math.min(t.hpMax-t.hp,ab.amount+(pr(u,'retter')?5:0));t.hp+=amt;jobBump(u,amt,'healed');float(t,'+'+amt,'#a9d47c');addLog(`${u.name} versorgt ${t.name} (${ab.name}): +${amt} Leben.`,'sys')}
  else jobBump(u,1,'ab:'+k);
  if(ab.guard&&k==='protect'){t.guard=(t.guard||0)+ab.guard;float(t,'beschützt','#9cc3d8',.85);addLog(`${u.name} beschützt ${t.name} (+${ab.guard} Abwehr).`,'sys')}
  if(ab.morale)changeMorale(t,ab.morale);if(ab.apb){t.apb=ab.apb;float(t,'+'+ab.apb+' AP','#e3b866',.85)}if(ab.rallyFx)t.rally=Math.max(t.rally||0,ab.rallyFx);
  await sleep(D(400));B.mode='attack';return true;
}
async function useOnEnemy(u,t,k){
  const ab=abFor(u,k);if(abDisabled(u,k,ab))return false;
  if(ab.nohit){if(hdist(u.c,u.r,t.c,t.r)>ab.range)return false;B.busy=true;u.ap-=ab.ap;jobBump(u,1,'ab:'+k);
    if(ab.dazeFx){t.daze=ab.dazeFx;t.shake=ab.shakeFx||0;float(t,'abgelenkt','#e3b866',.9,1);addLog(`${u.name} lenkt ${t.name} ab.`,'sys')}
    if(ab.markv){t.markUntil=B.round+1;t.markV=ab.markv;float(t,'markiert','#e3b866',.9,1);addLog(`${u.name} markiert ${t.name}.`,'sys')}
    if(ab.throwDmg){const[ax,ay]=center(u.c,u.r),[tx,ty]=center(t.c,t.r);B.proj={from:[ax,ay-HS*.7],to:[tx,ty-HS*.5],t0:performance.now(),dur:D(380)};await sleep(D(380));
      const vic=[t,...alive(t.side).filter(x=>x!==t&&udist(x,t)===1)];
      for(const v of vic){const d=R(...ab.throwDmg);v.hp-=d;jobBump(u,d,'dotdmg');v.flash=performance.now();fxHit(v,d,0,hitSev(v,d,0));float(v,'−'+d,'#ff8a3c');(v.dots=v.dots||[]).push({dmg:ab.dot.dmg,turns:ab.dot.turns,name:ab.dot.name,src:u});
        addLog(`${ab.name} trifft ${v.name}: ${d} Leben.`,'hit');if(v.hp<=0)killUnit(v,u)}}
    await sleep(D(450));B.mode='attack';return true}
  if(ab.blink){if(WEAPONS[u.weapon].ranged||hdist(u.c,u.r,t.c,t.r)>ab.blink)return false;
    if(udist(u,t)>1){let best=null,bd=99;for(const[nc,nr]of neighbors(t.c,t.r)){if(tileAt(nc,nr).t==='fels'||B.units.some(x=>!x.dead&&x.c===nc&&x.r===nr))continue;const d=hdist(u.c,u.r,nc,nr);if(d<bd){bd=d;best=[nc,nr]}}
      if(!best)return false;B.busy=true;u.anim={from:center(u.c,u.r),to:center(...best),t0:performance.now(),dur:D(140)};u.c=best[0];u.r=best[1];await sleep(D(150));u.anim=null;float(u,'Schattenschritt','#b8b0d8',.9,1)}}
  if(!canHit(u,u.c,u.r,t,ab))return false;
  B.busy=true;B.preview=null;renderPanel();jobBump(u,1,'ab:'+k);const bh=ab.line?behind(u,t):null;
  if(ab.selfDmg){u.hp=Math.max(1,u.hp-ab.selfDmg);float(u,'−'+ab.selfDmg,'#e8b4a4',.8)}
  await doAttack(u,t,ab);const free={...ab,ap:0};
  if(bh&&!bh.dead&&B&&!B.over)await doAttack(u,bh,free);
  if(ab.thenRipost)u.ripost=true;
  if(ab.double&&!t.dead&&B&&!B.over)await doAttack(u,t,free);
  if(ab.cleave)for(const f of foesOf(u).filter(f=>f!==t&&udist(f,u)===1)){if(!B||B.over||u.dead)break;await doAttack(u,f,free)}
  if(ab.splash)for(const f of alive(t.side).filter(f=>f!==t&&udist(f,t)===1)){if(!B||B.over||u.dead)break;await doAttack(u,f,free)}
  B.mode='attack';return true;
}
/* Zustände zu Zugbeginn. Gibt true zurück, wenn der Zug entfällt. */
function statusTurnStart(u){
  u.rallyNow=u.rally||0;u.rally=0;u.frenzy=false;u.spear=false;u.ripost=false;u.taunt=false;u.exposed=0;u.rootedNow=!!u.rooted;u.rooted=false;u.shakeNow=u.shake||0;u.shake=0;
  if(u.apb){u.ap+=u.apb;u.apb=0}
  if(u.regen&&u.hp<u.hpMax){const h=Math.min(u.regen,u.hpMax-u.hp);u.hp+=h;float(u,'+'+h,'#9cc46a',.8)}
  if(has(u,'erstehilfe'))for(const x of B.units)if(!x.dead&&x!==u&&team(x)===team(u)&&udist(x,u)===1&&x.hp<x.hpMax){const h=Math.min(4,x.hpMax-x.hp);x.hp+=h;float(x,'+'+h,'#9cc46a',.8)}
  if(has(u,'berserker')&&u.hp<u.hpMax*.25){u.ap+=1;float(u,'+1 AP Berserker','#e3b866',.8)}
  tTurn(u);
  if(u.daze){u.ap=Math.max(0,u.ap-u.daze);float(u,'−'+u.daze+' AP','#c9c3b4',.8);u.daze=0}
  if(u.dots&&u.dots.length){for(const d of u.dots){u.hp-=d.dmg;d.turns--;if(d.src&&d.src.ref)jobBump(d.src,d.dmg,'dotdmg');float(u,'−'+d.dmg+' '+d.name,'#ff9a3c',.85);addLog(`${u.name}: ${d.name} (${d.dmg} Leben).`,'hit')}
    const src=u.dots[0].src;u.dots=u.dots.filter(d=>d.turns>0);if(u.hp<=0){killUnit(u,src);setTimeout(()=>{if(B&&!B.over){if(checkEnd())return;advance()}},D(500));return true}}
  if(u.stun){u.stun=0;float(u,'betäubt','#e3b866',.9);addLog(u.name+' ist betäubt und setzt aus.','sys');renderPanel();setTimeout(()=>{if(B&&!B.over)advance()},D(650));return true}
  return false;
}
