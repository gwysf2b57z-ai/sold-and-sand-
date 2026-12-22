'use strict';
/* Sold und Stahl – Neue Auftragsarten (Teil 303)
   Vorher gab es 9 Vorlagen, bis Tag 5 nur 3. Hier kommen 14 dazu, die Hälfte davon in den ersten Tagen.
   Zusätzliche Felder: ziel (js/302), karte und stellung (js/301).
   Wichtig: Nur hinten anhängen, Spielstände merken sich den Platz in CONTRACTS. */
const AUF303_AB=CONTRACTS.length;
CONTRACTS.push(
  {title:'Der verlorene Karren',text:'Strauchdiebe haben bei {ort} den Karren mit dem Saatgeld geraubt. Der Rat will die Kiste zurück, die Diebe sind ihm gleich.',diff:1,foes:()=>rep('dieb',3),reward:[270,350],days:[1,2],extra:'dieb',ziel:{k:'bergen'}},
  {title:'Sicher durch den Hohlweg',text:'Eine Händlerin muss durch den Hohlweg vor {ort}. Dort warten Leute, die keinen Zoll quittieren.',diff:1,foes:()=>['dieb','dieb','wilderer'],reward:[290,370],days:[1,2],extra:'dieb',ziel:{k:'geleit',name:'Händlerin'},karte:'hohlweg'},
  {title:'Der Müllerssohn',text:'Räuber halten den Sohn des Müllers von {ort} fest. Die Mutter hat alles zusammengekratzt, was die Mühle hergab.',diff:2,foes:()=>[...rep('dieb',R(2,3)),'wilderer'],reward:[420,520],days:[1,3],extra:'dieb',ziel:{k:'befreien',name:'Müllerssohn'},karte:'lager'},
  {title:'Der Kopf der Bande',text:'Die Bande bei {ort} besteht aus Halbwüchsigen und einem, der sie anstiftet. Der {herr} will nur den einen.',diff:2,foes:()=>['deserteur',...rep('dieb',3)],reward:[430,530],days:[1,3],extra:'dieb',ziel:{k:'anfuehrer',name:'Anstifter'}},
  {title:'Die Mühle halten',text:'Jede Nacht kommen sie wieder und wollen das Mehl. {ort} braucht jemanden, der das Hoftor hält, bis sie die Lust verlieren.',diff:2,foes:()=>rep('dieb',2),reward:[440,540],days:[1,3],extra:'dieb',minDay:4,ziel:{k:'halten',wellen:[['dieb','dieb'],['deserteur']]},karte:'tor'},
  {title:'Wölfe im Dickicht',text:'Die Köhler bei {ort} gehen nicht mehr in den Wald. Das Rudel hat gelernt, von zwei Seiten zu kommen.',diff:2,foes:()=>rep('wolf',R(3,4)),reward:[430,520],days:[1,3],extra:'wolf',minDay:6,karte:'dickicht',stellung:'zange'},
  {title:'Die vierte Salzfuhre',text:'Drei Fuhren Salz für {ort} sind verschwunden. Die vierte geht mit euch, oder sie geht gar nicht.',diff:3,foes:()=>['deserteur','deserteur','wilderer',...(Math.random()<.5?['dieb']:[])],reward:[760,920],days:[2,4],extra:'deserteur',minDay:10,ziel:{k:'geleit',name:'Salzhändler'},stellung:'zange'},
  {title:'Die Truhe des Wechslers',text:'Ein Wechsler aus {ort} hat seine Truhe verloren, aber nicht den Weg dorthin. Mitkommen will er nicht.',diff:3,foes:()=>['deserteur','deserteur','dieb','armbruster'],reward:[800,960],days:[2,4],extra:'deserteur',minDay:10,ziel:{k:'bergen'},karte:'ruine'},
  {title:'Goblins an der Brücke',text:'Goblins sitzen an der Brücke vor {ort} und werfen mit allem, was sie finden. Seit gestern auch mit Speeren.',diff:3,foes:()=>rep('goblin',R(4,5)),reward:[720,880],days:[2,4],extra:'goblin',minDay:12,karte:'bruecke'},
  {title:'Das besetzte Gehöft',text:'Ein Hauptmann ohne Heer hat sich auf einem Hof bei {ort} eingerichtet. Fällt er, laufen seine Leute.',diff:3,foes:()=>['hauptmann','deserteur','deserteur','wilderer'],reward:[800,980],days:[2,4],extra:'deserteur',minDay:14,ziel:{k:'anfuehrer'},karte:'gehoeft'},
  {title:'Was im Beinhaus klopft',text:'Der {herr} lässt das Beinhaus von {ort} zumauern. Die Maurer brauchen Zeit, und jemand muss am Tor stehen.',diff:4,foes:()=>rep('wiedergaenger',3),reward:[1250,1550],days:[2,4],extra:'wiedergaenger',minDay:20,ziel:{k:'halten',wellen:[['wiedergaenger','wiedergaenger'],['wiedergaenger','knochenschuetze']]},karte:'tor'},
  {title:'Die Geisel des Raubritters',text:'Ein Raubritter hält einen Boten aus {ort} fest. Das Lösegeld bekommt ihr, wenn der Ritter es nicht bekommt.',diff:4,foes:()=>['raubritter','soldat','armbruster','deserteur'],reward:[1400,1700],days:[2,4],extra:'soldat',minDay:24,ziel:{k:'befreien',name:'Bote'},karte:'lager'},
  {title:'Die Kriegskasse',text:'Schwarze Söldner lagern mit fremdem Sold bei {ort}. Wer die Kasse holt, muss nicht jeden davon kennenlernen.',diff:5,foes:()=>['schwarzer','schwarzer','schwarzer','armbruster','armbruster','soldat'],reward:[2100,2600],days:[3,4],extra:'schwarzer',minDay:42,ziel:{k:'bergen'},karte:'furt'},
  {title:'Der Herr ohne Land',text:'Er nennt sich Herzog, sein Hofstaat trägt Schwarz, und {ort} zahlt ihm Zins. Ohne ihn ist der Hofstaat nur ein Haufen.',diff:5,foes:()=>['raubritter','schwarzer','schwarzer','soldat','armbruster'],reward:[2200,2700],days:[3,4],extra:'schwarzer',minDay:45,ziel:{k:'anfuehrer',name:'Herzog ohne Land'},karte:'ruine'}
);
/* Wagnis-Aufträge (js/67) sind auf die alten Vorlagen abgestimmt (js/100) und bleiben bei ihnen. */
const wag67Make__303_vor=wag67Make;
function wag67Make__303(T,sk){const alle=T.contracts||[],alt=alle.filter(c=>c.tpl!=null&&c.tpl<AUF303_AB&&!c.wag67);let basis=alt;
  if(!alt.length){const v=alle.find(c=>!c.wag67&&c.tpl!=null&&CONTRACTS[c.tpl]);if(!v)return null;const el=CONTRACTS.map((c,i)=>i).filter(i=>i<AUF303_AB&&(CONTRACTS[i].minDay||0)<=S.day),i=pick(el),q=CONTRACTS[i];
    basis=[{...v,tpl:i,title:q.title,diff:q.diff,text:q.text.replace('{ort}',T.name).replace('{herr}',pick(LORDS)),reward:Math.round(R(...q.reward)*(1+(v.tier||0)*.35)/5)*5}];delete basis[0].karte301}
  return wag67Make__303_vor.call(this,{...T,contracts:basis},sk)}
wag67Make=wag67Make__303;
