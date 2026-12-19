'use strict';
/* Sold und Stahl – Feinschliff nach der Sog-Messung (Teil 69, v71.1 + v71.2)
   1) „Deserteure jagen“ war eine Wand: Eine Kompanie mit sechs Leuten auf Stufe 4 gewann an Tag 25
      nur 1 von 10 Kämpfen (dev/auftrag-balance.js), die Wildererbande eine Stufe darunter 10 von 10.
      Der Auftrag bleibt Stufe 3, bringt aber immer genau zwei Deserteure plus Hauptmann,
      Deserteure und ihr Hauptmann sind etwas schwächer.
   2) Wagnis-Aufträge (js/67): Die Untergrenze der Gegnerwerte steigt leicht. Messung (dev/wagnis.test.js,
      Stufe-15-Kompanie, Schädel 2) ist sehr empfindlich: 1,25 → 83 % (eine Vorlage), 1,28 → 92 % (eine Vorlage)
      bzw. 33 % (wechselnde Vorlagen), 1,32 → 40 %. Gewählt 1,26 als vorsichtiger Schritt. */

/** Stellschrauben (Feinschliff). */
const FS69={
  deserteurMs:[50,57],   // vorher 55–62
  deserteurAnzahl:2,     // vorher 2–3, dazu immer der Hauptmann
  hauptmannMs:[62,68],   // vorher 66–72
  hauptmannHp:[64,74],   // vorher 70–80
  wagZiel:[0,1.09,1.26,1.42],   // js/67 WAG.ziel, vorher [0,1.08,1.25,1.4]
  wagZielHp:[0,1.01,1.16,1.32], // js/67 WAG.zielHp, vorher [0,1,1.15,1.3]
};

(function(){try{
  if(FOES.deserteur)FOES.deserteur.ms=FS69.deserteurMs.slice();
  if(FOES.hauptmann){FOES.hauptmann.ms=FS69.hauptmannMs.slice();FOES.hauptmann.hp=FS69.hauptmannHp.slice()}
  const c=CONTRACTS.find(x=>x.title==='Deserteure jagen');
  if(c)c.foes=()=>[...rep('deserteur',FS69.deserteurAnzahl),'hauptmann'];
  if(typeof WAG==='object'&&WAG){WAG.ziel=FS69.wagZiel.slice();WAG.zielHp=FS69.wagZielHp.slice()}
}catch(e){errLog('feinschliff',String(e&&e.message||e),'laden')}})();

/* ---------- 3) Ausweg aus der Schuldenfalle (v71.2) ----------
   Befund (Bot-Läufe): Schulden → Leute gehen → Trupp leer, Kasse im Minus. Anwerben kostet Gold,
   also gab es keinen Weg zurück, nur „Neues Spiel“. Jetzt: ein Hinweis mit Auswegen, solange die
   Kasse leer ist, und ein Neuanfang, wenn der letzte Mann gegangen ist. Keine neue Strafe. */
const FS69_NEU={gold:150,leute:2,bg:'tageloehner',schwelle:200}; // Neuanfang, wenn niemand mehr da ist und weniger als „schwelle“ Gold in der Kasse liegt

/** Neuanfang: der letzte Mann ist fort und das Gold reicht nicht zum Anwerben. Mutter Wendel bürgt, zwei Tagelöhner kommen. */
function fs69Neuanfang(notes){
  if((S.roster||[]).length||S.gold>=FS69_NEU.schwelle)return false;
  const alt=-Math.min(0,S.gold);S.gold=Math.max(0,S.gold)+FS69_NEU.gold;S.debt=0;
  for(let i=0;i<FS69_NEU.leute;i++){const m=makeMerc(FS69_NEU.bg);m.deployed=true;m.hp=eff(m).hpMax;
    m.bio=[{d:S.day,t:'Schloss sich der Kompanie an, als niemand mehr übrig war.'}];S.roster.push(m)}
  S.fs69neu=(S.fs69neu||0)+1;
  const t=`Ein Neuanfang: Mutter Wendel begleicht ${alt?alt+' Gold Schulden':'die offenen Rechnungen'} und schickt zwei Tagelöhner. Dazu ${FS69_NEU.gold} Gold für Brot und Stiefel.`;
  if(notes)notes.push(t);chron(t);return true}

const payWages__69_vor=payWages;
function payWages__69(days,notes){const r=payWages__69_vor.apply(this,arguments);
  try{fs69Neuanfang(notes)}catch(e){errLog('feinschliff',String(e&&e.message||e),'payWages')}return r}
payWages=payWages__69;

/* Hinweis im Ratgeber, solange die Kasse im Minus ist. */
ratQuelle53(()=>{if(!(S.gold<0)||!(S.roster||[]).length)return [];
  const ware=(S.stash||[]).filter(it=>!it.keep).length;
  return [{k:'schulden69-'+Math.floor(S.gold/100)+'-'+(S.debt||0),sym:'⚖',
    txt:`<b>Schulden: ${-S.gold} Gold.</b> Auswege: ${ware?`${ware} Stück Beute in einer Stadt verkaufen, `:''}einen leichten Auftrag (Gefahr 1) annehmen oder jemanden entlassen, dessen Sold drückt. Nach ${DEBT_GRACE} Tagen ohne Sold gehen die Unzufriedensten.`,
    knopf:'Aufträge',tu:()=>ratZuTab('auftraege')}]});
