'use strict';
/* Sold und Stahl – Mehr Gegenstände: neue Waffen, Rüstungen und Beigaben (Teil 26, Reihenfolge zählt) */
/* ================= Mehr Gegenstände: neue Waffen, Rüstungen und Beigaben ================= */
Object.assign(WEAPONS,{
  dolch:{name:'Dolch',look:'dolch',min:18,max:28,pen:.2,armor:.5,hit:10,ap:3,range:1,price:90},
  saebel:{name:'Säbel',look:'saebel',min:28,max:38,pen:.2,armor:.8,hit:10,ap:4,range:1,price:300},
  schleuder:{name:'Schleuder',look:'schleuder',min:18,max:26,pen:.3,armor:.6,hit:0,ap:4,range:4,price:60,ranged:true},
  wurfspeer:{name:'Wurfspeere',look:'wurfspeer',min:28,max:38,pen:.35,armor:1.0,hit:5,ap:5,range:3,price:200,ranged:true},
  streitaxt:{name:'Streitaxt',look:'streitaxt',min:48,max:62,pen:.3,armor:1.6,hit:-5,ap:6,range:1,price:1000,tier:1},
  flegel:{name:'Dreschflegel',look:'flegel',min:32,max:44,pen:.45,armor:1.4,hit:10,ap:5,range:1,price:950,tier:1},
  picke:{name:'Kriegspicke',look:'picke',min:30,max:42,pen:.6,armor:1.8,hit:0,ap:5,range:1,price:1000,tier:1},
  glefe:{name:'Glefe',look:'glefe',min:40,max:52,pen:.3,armor:1.2,hit:5,ap:6,range:2,price:1100,tier:1},
  turmschild:{name:'Turmschild & Klinge',look:'turmschild',min:24,max:32,pen:.2,armor:.7,hit:5,ap:4,range:1,price:900,mdef:16,rdef:28,tier:1},
  langbogen:{name:'Langbogen',look:'langbogen',min:38,max:52,pen:.4,armor:.6,hit:0,ap:6,range:8,price:1500,ranged:true,tier:2},
  zweihaender:{name:'Zweihänder',look:'zweihaender',min:60,max:78,pen:.3,armor:1.2,hit:0,ap:7,range:1,price:2100,tier:2},
  stilett:{name:'Panzerstecher',look:'dolch',min:26,max:36,pen:.45,armor:.8,hit:15,ap:3,range:1,price:1200,tier:2},
  falchion:{name:'Falchion',look:'saebel',min:40,max:52,pen:.25,armor:1.0,hit:10,ap:4,range:1,price:1600,tier:2},
  kriegsflegel:{name:'Kriegsflegel',look:'flegel',min:42,max:58,pen:.5,armor:1.6,hit:10,ap:5,range:1,price:2600,tier:3},
  rabenschnabel:{name:'Rabenschnabel',look:'picke',min:38,max:52,pen:.7,armor:2.0,hit:0,ap:5,range:1,price:2600,tier:3},
  bartaxt:{name:'Bartaxt',look:'streitaxt',min:56,max:72,pen:.35,armor:1.8,hit:0,ap:6,range:1,price:2800,tier:3},
  rossschinder:{name:'Rossschinder',look:'glefe',min:50,max:64,pen:.35,armor:1.3,hit:5,ap:6,range:2,price:2900,tier:3},
  hornbogen:{name:'Hornbogen',look:'langbogen',min:44,max:58,pen:.45,armor:.65,hit:5,ap:5,range:7,price:2800,ranged:true,tier:3},
  pavese:{name:'Pavese & Klinge',look:'turmschild',min:32,max:42,pen:.25,armor:.8,hit:8,ap:4,range:1,price:2600,mdef:20,rdef:35,tier:3},
  richtschwert:{name:'Richtschwert',look:'zweihaender',min:70,max:90,pen:.35,armor:1.3,hit:0,ap:7,range:1,price:4000,tier:4},
  kriegslangbogen:{name:'Kriegslangbogen',look:'langbogen',min:48,max:66,pen:.5,armor:.7,hit:5,ap:6,range:8,price:3900,ranged:true,tier:4},
  stahlarmbrust:{name:'Stahlarmbrust',look:'armbrust',min:62,max:82,pen:.65,armor:1.0,hit:10,ap:7,range:6,price:4100,ranged:true,tier:4},
});
Object.assign(ARMORS,{
  gambeson:{name:'Gambeson',look:'gambeson',val:65,init:-3,price:200},
  waffenrock:{name:'Wattierter Waffenrock',look:'gambeson',val:95,init:-4,price:700,tier:1},
  lamellen:{name:'Lamellenpanzer',look:'lamelle',val:125,init:-8,price:1000,tier:1},
  schuppenhemd:{name:'Schuppenhemd',look:'schuppe',val:160,init:-9,price:1500,tier:2},
  ritter:{name:'Ritterharnisch',look:'ritter',val:240,init:-17,price:3400,tier:3},
  prunk:{name:'Prunkharnisch',look:'ritter',val:290,init:-20,price:5200,tier:4},
});
ARMORS.schuppen.look='schuppe';ARMORS.spangen.look='lamelle';
Object.assign(ARMCOL,{gambeson:['#9a4b36','#5a2a1e'],schuppe:['#9a9470','#545038'],lamelle:['#7f6e5a','#43372b'],ritter:['#e8ecef','#87939a']});
const D_=ms=>D(ms);
