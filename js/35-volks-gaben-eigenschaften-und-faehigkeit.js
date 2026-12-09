'use strict';
/* Sold und Stahl – Volks-Gaben: Eigenschaften und Fähigkeiten je Volk (Teil 35, Reihenfolge zählt) */
/* ================= Volks-Gaben: Eigenschaften und Fähigkeiten je Volk ================= */
const RACE_PASS={
  nord:{name:'Nordblut',desc:'+10 Moral, +5 Leben. Unter 25 % Leben +1 AP je Zug.',tal:['berserker'],mod:{morale:10,hp:5}},
  elf:{name:'Elfensicht',desc:'Halber Abzug für Entfernung beim Schießen, +5 Fernkampf, +5 Initiative.',tal:['ruhig'],mod:{rs:5,init:5}},
  zwerg:{name:'Zwergenzähigkeit',desc:'Erleidet 10 % weniger Schaden, +5 Nahkampfabwehr.',tal:['abgehaertet'],mod:{md:5}},
  ork:{name:'Orkzorn',desc:'+15 % Schaden unter halbem Leben, +10 Leben.',tal:['wut'],mod:{hp:10}},
  echse:{name:'Schuppenhaut',desc:'Regeneriert 5 Leben je Zug, +10 Rüstung.',tal:[],mod:{armor:10},regen:5},
  pardel:{name:'Katzenreflexe',desc:'+10 Initiative, +5 Abwehr, 15 % Chance auf kritischen Treffer im Zweikampf.',tal:['meisterklinge'],mod:{init:10,md:5,rd:5}},
  drache:{name:'Drachenblut',desc:'Überlebt einmal je Kampf einen tödlichen Treffer mit 1 Leben, +10 Leben.',tal:['unbeugsam'],mod:{hp:10}},
  goblin:{name:'Flink und klein',desc:'+5 Fernabwehr.',tal:[],mod:{rd:5}},
  untot:{name:'Untot',desc:'Kennt keine Furcht.',tal:[],mod:{}},
};
const RACE_AB={nord:'klangebruell',elf:'hainpfeil',zwerg:'steinhaut',ork:'schaedelspalter',echse:'giftspeer',pardel:'krallenwirbel',drache:'glutatem'};
Object.assign(ABIL,{
  klangebruell:{name:'Klangebrüll',ap:4,target:'self',once:true,aura:{r:3,morale:20,hit:8},apGain:2,desc:'Einmal je Gefecht: Verbündete im Umkreis von 3 Feldern +20 Moral und +8 Treffer im nächsten Zug, du erhältst 2 AP zurück.'},
  hainpfeil:{name:'Hainpfeil',ap:6,target:'enemy',ranged:true,hit:12,mult:1.3,pierce:.2,desc:'Fernkampf, +12 Treffer, ×1,3 Schaden, durchschlägt Rüstung besser.'},
  steinhaut:{name:'Steinhaut',ap:3,target:'self',guard:25,desc:'+25 Abwehr bis zum nächsten eigenen Zug.'},
  schaedelspalter:{name:'Schädelspalter',ap:6,target:'enemy',melee:true,hit:-5,mult:1.35,exec:.3,desc:'Nahkampf, −5 Treffer, ×1,35 Schaden. Gegen Ziele unter 30 % Leben doppelter Schaden.'},
  giftspeer:{name:'Giftspeer',ap:5,target:'enemy',mult:.85,dot:{dmg:7,turns:3,name:'Vergiftet'},desc:'Angriff mit ×0,85 Schaden. Bei Treffer vergiftet: 7 Schaden je Zug für 3 Züge, ohne Rüstung.'},
  krallenwirbel:{name:'Krallenwirbel',ap:6,target:'enemy',double:true,mult:.85,desc:'Zwei schnelle Angriffe, je ×0,85 Schaden.'},
  glutatem:{name:'Glutatem',ap:7,target:'enemy',range:3,nohit:true,throwDmg:[12,20],splash:1,dot:{dmg:8,turns:2,name:'Brennt'},desc:'Bis 3 Felder: Ziel und angrenzende Feinde erleiden 12–20 Schaden ohne Rüstung und brennen 2 Züge.'},
});
function applyRace(u,race){
  const P=RACE_PASS[race];u.race=race;if(!P)return u;P.tal.forEach(t=>u.tal.add(t));const m=P.mod||{};
  if(m.hp){u.hp+=m.hp;u.hpMax+=m.hp}if(m.armor){u.armor+=m.armor;u.armorMax+=m.armor}for(const k of['ms','rs','md','rd','init'])if(m[k])u[k]+=m[k];if(m.morale)u.morale=Math.min(100,u.morale+m.morale);if(P.regen)u.regen=P.regen;return u}
function raceLine(m){const r=raceOfBg(m.bg),P=RACE_PASS[r];if(!P||r==='mensch')return'';const ab=RACE_AB[r]&&ABIL[RACE_AB[r]];return `<p class="muted" style="font-size:.85rem;margin-top:.2rem"><b>${esc(P.name)}:</b> ${esc(P.desc)}${ab?` · Volksfähigkeit: <b>${esc(ab.name)}</b>`:''}</p>`}
