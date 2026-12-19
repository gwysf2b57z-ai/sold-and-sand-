/* ================= v74: Wagnis je Auftrag =================
   Jede Wagnis-Vorlage bekommt einen eigenen Stärkefaktor, damit jeder Auftrag bei
   einer ausgewogenen Kompanie etwa 55–75 % Siege bringt (vorher 0–100 % je Vorlage).
   Der Faktor multipliziert WAG.ziel[sk] und WAG.zielHp[sk] (js/67, Werte aus js/69 FS69)
   (und den Mindestzuschlag WAG.minAnteil) nur für die Gegner dieses einen Kampfes. Messung: dev/wagnis-mess.js (Arg. 5 = Vorlagen).
   Schlüssel = CONTRACTS[tpl].title. Fehlt ein Eintrag, gilt 1.
   Messung 19.12. (Stufe-15-Kompanie, Schädel 2, 3 Kompanien im Wechsel, je 12 Kämpfe):
   Strauchdiebe 75 %, Wolfsplage 58 %, Wilderer 75 %, Deserteure 67 %, Altwolf 75 %,
   Raubritter 75 %, Grabschänder 67 %, Söldnerhaufen 75 %, Schwarzer Bund 75 % (mit 1 Gegner weniger).
   Vorher (nur globaler Faktor): 17–100 % je Vorlage. Rauschen je Wert etwa ±20 Punkte. */
const WAG100={
  'Strauchdiebe vertreiben':1.10,
  'Wolfsplage':1.09,
  'Wildererbande stellen':1.16,
  'Deserteure jagen':0.95,
  'Das Rudel des Altwolfs':0.98,
  'Raubritter brechen':0.88,
  'Grabschänder':0.92,
  'Söldnerhaufen zerschlagen':0.84,
  'Der Schwarze Bund':0.85
};
/* Vorlagen, deren Grundgegner schon stärker als das Ziel sind, reagieren nicht auf einen
   Faktor unter 1 (Zuschlag wird 0). Für sie gibt es hier einen Gegner weniger (mind. 3). */
const WAG100_WENIGER={'Der Schwarze Bund':1};
const wag67Make__100_vor=wag67Make;
function wag67Make__100(T,sk){const c=wag67Make__100_vor.apply(this,arguments);
  try{if(c&&c.tpl!=null&&CONTRACTS[c.tpl]){const w=WAG100_WENIGER[CONTRACTS[c.tpl].title]||0;if(w>0&&c.foes&&c.foes.length>3)c.foes=c.foes.slice(0,Math.max(3,c.foes.length-w))}}
  catch(e){errLog('wagnis100',String(e),'make')}return c}
wag67Make=wag67Make__100;
/** Faktor für einen Wagnis-Auftrag (1 = unverändert). */
function wag100Faktor(c){try{if(!c||!c.wag67||c.tpl==null||!CONTRACTS[c.tpl])return 1;const f=WAG100[CONTRACTS[c.tpl].title];return (typeof f==='number'&&f>0)?f:1}catch(e){errLog('wagnis100',String(e),'faktor');return 1}}

const unitFromFoe__100_vor=unitFromFoe;
function unitFromFoe__100(k){
  let f=1,sk=0,z0=0,h0=0,m0=0;
  try{const c=B&&B.contract;f=wag100Faktor(c);if(f!==1){sk=c.wag67.sk||1;z0=WAG.ziel[sk];h0=WAG.zielHp[sk];m0=WAG.minAnteil;WAG.ziel[sk]=z0*f;WAG.zielHp[sk]=h0*f;WAG.minAnteil=m0*f}}catch(e){errLog('wagnis100',String(e),'vor');f=1}
  try{return unitFromFoe__100_vor.apply(this,arguments)}
  finally{if(f!==1){WAG.ziel[sk]=z0;WAG.zielHp[sk]=h0;WAG.minAnteil=m0}}}
unitFromFoe=unitFromFoe__100;
