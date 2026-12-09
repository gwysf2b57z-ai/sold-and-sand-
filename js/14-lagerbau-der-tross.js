'use strict';
/* Sold und Stahl – Lagerbau: der Tross (Teil 14, Reihenfolge zählt) */
/* ================= Lagerbau: der Tross ================= */
const UPG={
  lazarett:{name:'Lazarett',desc:l=>`Verletzungen heilen ${[0,25,50,100][l]} % schneller, +${l*5} Leben pro Tag`},
  uebung:{name:'Übungsplatz',desc:l=>`+${l*10} % Erfahrung`},
  quartier:{name:'Quartiermeister',desc:l=>`Sold −${l*5} %`},
  waffenkammer:{name:'Waffenkammer',desc:l=>`Mehr Beute (+${l*10} %), Verkauf zu ${40+l*10} %`},
  kundschafter:{name:'Kundschafter',desc:l=>`Reisen ${l*10} % schneller, Banden halten sich eher fern`},
};
const UPG_COST=[300,700,1400];
const lvlU=k=>(S.camp&&S.camp[k])||0;
function ensureCamp(){if(!S.camp)S.camp={lazarett:0,uebung:0,quartier:0,waffenkammer:0,kundschafter:0}}
function campSection(T){ensureCamp();return `<section class="sec"><h2>Tross ausbauen</h2><p class="hint">Ausbauten gelten für die ganze Kompanie. Bauen geht nur in Städten.</p><div class="list">${Object.entries(UPG).map(([k,u])=>{const l=lvlU(k),c=UPG_COST[l];
  return `<div class="card"><div class="card-row"><strong>${u.name}</strong><span class="pips">${[1,2,3].map(i=>`<i class="${i<=l?'on':''}"></i>`).join('')}</span></div><p class="muted" style="font-size:.85rem">${l?'Jetzt: '+u.desc(l):'Noch nicht gebaut.'}${l<3?'<br>Nächste Stufe: '+u.desc(l+1):''}</p>
  ${l<3?`<button data-act="upg" data-k="${k}" ${!T||S.gold<c?'disabled':''}>Ausbauen (${c} Gold)</button>`:'<span class="state">Voll ausgebaut</span>'}</div>`}).join('')}</div></section>`}
