'use strict';
/* Sold und Stahl – Namen (Teil 305)
   Auch Gegner heißen jetzt irgendwie. Vor- und Nachnamen der Söldner und name305() stehen in js/04, weil das erste Spiel
   schon beim Laden entsteht. */

/** Rufnamen für Gegner. Eigene, kürzere Liste, damit Kampfnamen kurz bleiben. */
const GN305={
  mensch:['Bertl','Dirk','Eggo','Fiete','Gangolf','Görg','Harm','Hein','Henner','Jakob','Jobst','Jörn','Kaspar','Knut','Kurt','Lenz','Lutz','Matz','Michel','Olf','Peer','Poldi','Ruprecht','Schorsch','Sepp','Steffen','Till','Uz','Utz','Valtin','Wastl','Wido'],
  frauen:['Anne','Berbel','Greta','Hilde','Lene','Marthe','Rike','Trude'],anteilFrauen:.2,
  ohne:new Set(['totenbeschwoerer','corvinleutnant','ilsa','grauwolf','corvin','koenig']),
};
/** Gibt menschlichen Gegnern ohne eigenen Namen einen Rufnamen. Das Aussehen hängt weiter am alten Namen (art305). */
function gegnerNamen305(liste){const da=new Set(B.units.map(u=>u.ruf305).filter(Boolean));
  for(const u of liste){const f=FOES[u.foe];if(!f||u.ruf305||u.ref||u.nem!=null||u.z302||u.anf302||f.boss||f.beschwoerer||GN305.ohne.has(u.foe)||u.weapon==='biss'||(f.race&&f.race!=='mensch')||/,|:/.test(u.name))continue;
    const w=Math.random()<GN305.anteilFrauen&&!/^(Hauptmann|Raubritter)/.test(f.name),pool=w?GN305.frauen:GN305.mensch,frei=pool.filter(n=>!da.has(n)),n=pick(frei.length?frei:pool);u.sex305=w?'f':'m';da.add(n);u.ruf305=n;u.art305=u.art305||u.name;
    const teil=u.name.split(' · ');u.name=teil[0]+' '+n+(teil[1]?' · '+teil[1]:'')}}
const startBattle__305_vor=startBattle;
function startBattle__305(){const r=startBattle__305_vor.apply(this,arguments);try{if(B&&B.units)gegnerNamen305(B.units.filter(u=>u.side!=='p'))}catch(e){errLog('namen',String(e),'startBattle')}return r}
startBattle=startBattle__305;
const ziel302Welle__305_vor=ziel302Welle;
function ziel302Welle__305(){const r=ziel302Welle__305_vor.apply(this,arguments);try{gegnerNamen305(B.units.filter(u=>u.side==='e'&&!u.dead))}catch(e){errLog('namen',String(e),'welle')}return r}
ziel302Welle=ziel302Welle__305;
