'use strict';
/* Sold und Stahl – Legendäre Ausrüstung (Teil 1, Reihenfolge zählt) */
/* ================= Legendäre Ausrüstung ================= */
Object.assign(WEAPONS,{
  graukling:{name:'Graukling',look:'langschwert',min:55,max:70,pen:.3,armor:1.1,hit:10,ap:6,range:1,price:4200,legendary:true,lore:'Ein Schwert aus grauem Stahl, das nie Rost ansetzt.'},
  witwenmacher:{name:'Witwenmacher',look:'hammer',min:40,max:52,pen:.6,armor:2.5,hit:5,ap:5,range:1,price:3800,legendary:true,lore:'Jede Kerbe im Stiel steht für einen Ritter.'},
  sturmbogen:{name:'Sturmbogen',look:'bogen',min:40,max:55,pen:.4,armor:.6,hit:10,ap:5,range:7,price:3600,legendary:true,ranged:true,lore:'Seine Sehne singt wie Wind in den Felsen.'},
  eidbrecher:{name:'Eidbrecher',look:'beil',min:40,max:52,pen:.3,armor:1.6,hit:5,ap:4,range:1,price:3400,legendary:true,lore:'Ein Henkersbeil, das einen König gerichtet haben soll.'},
  dornenspeer:{name:'Dornenspeer',look:'speer',min:32,max:42,pen:.3,armor:1.0,hit:28,ap:4,range:1,price:3000,legendary:true,lore:'Die Widerhaken lassen keinen Gegner los.'},
  schwurschild:{name:'Schwurschild & Klinge',look:'schild',min:32,max:42,pen:.25,armor:.9,hit:12,ap:4,range:1,price:3500,legendary:true,mdef:18,rdef:25,lore:'Das Wappen darauf ist längst abgeschliffen.'},
  reissen:{name:'Reißzähne',min:30,max:50,pen:.5,armor:.9,hit:5,ap:4,range:1,price:0,natural:true,look:'biss'},
});
Object.assign(ARMORS,{
  nachtharnisch:{name:'Nachtharnisch',look:'kette',val:185,init:-5,price:4000,legendary:true,lore:'Geschwärzte Ringe, leicht wie Leder.'},
  lindwurm:{name:'Lindwurmschuppen',look:'platte',val:250,init:-10,price:5200,legendary:true,lore:'Aus den Schuppen einer Bestie, die keiner gesehen haben will.'},
});
let LEGENDARY=[...Object.keys(WEAPONS).filter(k=>WEAPONS[k].legendary).map(k=>({t:'w',k})),...Object.keys(ARMORS).filter(k=>ARMORS[k].legendary).map(k=>({t:'a',k}))];
function giveLegendary(notes){
  S.legOwned=S.legOwned||[];const pool=LEGENDARY.filter(x=>!S.legOwned.includes(x.k));if(!pool.length)return;
  const it=pick(pool);S.legOwned.push(it.k);S.stash.push(it);const d=itemDef(it);
  notes.push(`★ Legendär: ${d.name}. ${d.lore}`);chron('Legendärer Fund: '+d.name+'.');
}
const lookW=k=>(WEAPONS[k]&&WEAPONS[k].look)||k;
const lookA=k=>(ARMORS[k]&&ARMORS[k].look)||k;
