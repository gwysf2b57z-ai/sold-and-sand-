'use strict';
/* Sold und Stahl – Feinschliff nach der Sog-Messung (Teil 69, v71.1)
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
