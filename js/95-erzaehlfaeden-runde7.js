'use strict';
/* Sold und Stahl – Erzählfäden Runde 7 (Teil 95, Reihenfolge zählt)
   Baut auf js/80–94 auf. Neu: ein Faden um eine Lehre (Lehrmeister aus js/55) und die Rückkehr
   von Kunz Krummfinger aus den Pfandbriefen (js/80). */

/* ---------- Hilfen ---------- */
/** Der Meister des Lehrlings (fest gemerkt, auch wenn die Lehre in js/55 inzwischen endet). */
const f95meister=st=>{if(!st||Array.isArray(st)||!st.fl)return null;if(st.mid==null){const L=f80held(st);const M=L&&lehrMeister(L);st.mid=M?M.id:-1;st.mName=M?M.name:''}return st.mid>=0?S.roster.find(m=>m.id===st.mid)||null:null};
const f95mn=st=>{const M=f95meister(st);return(M?M.name:(st&&st.mName)||'Der Meister').split(' ')[0]};

FAEDEN80.splice(FAEDEN80.findIndex(f=>f.strang),0,
 {id:'lehre',titel:'Lehrjahre',figuren:[],rueck:'die Lehrjahre',
  keim:()=>S.roster.some(m=>lehrMeister(m)),hinweis:()=>'Erst wenn ein Veteran einen Lehrling unter seine Fittiche nimmt.',
  heldOk:m=>!!lehrMeister(m),
  heldTot:{titel:'Eine Lehre ohne Ende',vorab:'{held} ist gefallen, bevor die Lehre zu Ende war.',text:'Am Grab steht lange jemand mit einer alten Narbe auf der Hand. Danach hängt die Waffe des Lehrlings am Gürtel dessen, der {held} alles beigebracht hat.',run:n=>{w48band(3,n)},andenken:'Ein Heft voller Griffe'},
  abbruch:st=>{const M=f95meister(st),L=f80held(st);
    if(M&&L&&L.lehrer55!==M.id&&L.gelehrt55!==M.id)return{titel:'Eine Lehre ohne Lehrling',vorab:`${f95mn(st)} hat den Lehrling verloren, bevor die Lehre zu Ende war.`,text:`${f95mn(st)} redet nicht darüber. Aber am Feuer liegt jetzt ein Heft mit Griffen, das niemand mehr lernen wird, und manchmal blättert ${f95mn(st)} nachts darin.`,run:n=>{w48band(1,n)},andenken:'Ein Heft voller Griffe'};
    return M?null:{titel:'Der leere Platz neben {held}',vorab:`${f95mn(st)} ist nicht mehr bei der Kompanie.`,text:`{held} übt jetzt allein, jeden Morgen, mit den Griffen, die noch nicht ganz sitzen. Manchmal ruft {held} noch ${f95mn(st)} über den Platz, aber niemand antwortet.`,run:(n,st)=>{const m=f80held(st);if(m){gainXp(m,20,n);n.push(m.name+': +20 Erfahrung')}},andenken:'Ein Heft voller Griffe'}},
  akte:[
   {titel:'Der erste Streit',text:st=>`Vor dem Abmarsch stehen ${f95mn(st)} und {held} über einer Karte, und keiner gibt nach. ${f95mn(st)} will den Hohlweg meiden. {held} sagt, der Hohlweg sei der kürzeste Weg, und ein Meister sei nicht automatisch klüger, nur älter.`,
    o:[{t:'Dem Meister recht geben',a:'haerte',f:{meister:1},run:(n,st)=>`„Älter heißt: noch am Leben“, knurrt ${f95mn(st)}. {held} sagt den ganzen Tag kein Wort, marschiert aber dicht hinter dem Meister.`},
       {t:'Dem Lehrling recht geben',a:'list',f:{lehrling:1},run:(n,st)=>`Ihr nehmt den Hohlweg. Er ist leer und kurz. ${f95mn(st)} brummt, sagt aber am Abend: „Diesmal.“`},
       {t:'Beide den Weg erkunden lassen',a:'schutz',f:{erkundet:1},fN:{erkundetweg:1},run:(n,st)=>({text:`${f95mn(st)} und {held} gehen zusammen voraus. Im Hohlweg warten tatsächlich Leute, und beide hatten ein bisschen recht.`,battle:f80kampf('Der Hohlweg der Lehrjahre',['dieb','dieb','deserteur'],R(60,90))})}]},
   {titel:'Die Narbe des Meisters',text:st=>(st.fl.erkundetweg?`Nach dem missglückten Hohlweg sitzt {held} schweigend am Feuer. `:'')+`In der Nacht zeigt ${f95mn(st)} {held} eine alte Narbe quer über der Hand. „Von meinem eigenen Meister. Er wollte mir zeigen, wie man einen Hieb nicht pariert.“ Dann erzählt ${f95mn(st)}, wie dieser Meister gestorben ist.`,
    o:[{t:'Zuhören, bis das Feuer ausgeht',a:'schutz',f:{zugehoert:1},run:(n,st)=>{const M=f95meister(st),L=f80held(st);if(M&&L){relSet48(M,L,15);bioAdd(L,'Hörte die Geschichte von '+gen80(M.name)+' Narbe.');bioAdd(M,'Erzählte '+L.name+' von der eigenen Lehrzeit.')}return'Niemand sagt etwas, als die Geschichte zu Ende ist. Aber am nächsten Morgen hält {held} die Waffe anders.'}},
       {t:'Um ein Heft mit allen Griffen bitten',a:'ehre',f:{heft:1},run:(n,st)=>`${f95mn(st)} schnaubt, kauft dann aber im nächsten Dorf ein Heft und schreibt drei Abende lang, mit der Zunge zwischen den Zähnen.`},
       {t:'{held} allein auf Wache schicken',a:'haerte',f:{wache:1},run:(n,st)=>{const L=f80held(st);if(L){gainXp(L,15,n);n.push(L.name+': +15 Erfahrung')}return`{held} steht die ganze Nacht allein am Rand des Lagers. Am Morgen sagt ${f95mn(st)} nur: „Gut.“`}}]},
   {titel:'Freigesprochen',text:st=>`Es ist Zeit. ${f95mn(st)} hat beschlossen, dass {held} nichts mehr lernen muss, was man in einem Lager lernen kann. Es fehlt nur noch, dass es jemand ausspricht.`+(st.fl.heft?' Das Heft liegt fertig auf der Kiste.':''),
    o:[{t:'Die Freisprechung vor der ganzen Kompanie',a:'ehre',ende:'frei',run:(n,st)=>`Die Kompanie steht im Kreis. ${f95mn(st)} schlägt {held} mit der flachen Klinge auf die Schulter, so fest, dass {held} beinahe umfällt. Dann lachen alle.`},
       {t:'Nur die beiden, ohne Zeugen',a:'schutz',ende:'still',run:(n,st)=>`Ihr seht nur von weitem, wie ${f95mn(st)} {held} etwas in die Hand drückt und dann weggeht, ohne sich umzudrehen.`}]}],
  enden:{
   frei:{titel:'Freigesprochen',text:'{held} ist kein Lehrling mehr. In der Kompanie erzählt man die Geschichte vom Hohlweg noch lange, jedes Mal ein bisschen anders.',run:(n,st)=>{const L=f80held(st),M=f95meister(st);if(L){gainXp(L,30,n);n.push(L.name+': +30 Erfahrung');bioAdd(L,'Wurde vor der ganzen Kompanie freigesprochen.')}if(M)bioAdd(M,'Sprach einen Lehrling vor der Kompanie frei.');w48band(2,n)},andenken:'Ein Heft voller Griffe'},
   still:{titel:'Ohne Zeugen',text:'Was {held} da bekommen hat, weiß niemand. {held} trägt es seitdem immer bei sich.',run:(n,st)=>{const L=f80held(st),M=f95meister(st);if(L){gainXp(L,30,n);n.push(L.name+': +30 Erfahrung')}if(L&&M)relSet48(M,L,15)},andenken:'Ein Heft voller Griffe'}},
  verloren:'Der Hohlweg bleibt eine offene Frage zwischen Meister und Lehrling.'},

 {id:'kunzwette',titel:'Kunz’ letzte Wette',figuren:['kunz'],rueck:'Kunz',
  keim:()=>f92spaeter('pfand',15)&&f80Init().met.includes('kunz'),hinweis:()=>'Erst wenn ihr Kunz Krummfinger schon einmal begegnet seid und eine Weile vergangen ist.',
  akte:[
   {titel:'Krumme Finger, schnelle Beine',text:()=>`Ein Mann springt aus dem Gebüsch direkt vor eure Pferde, außer Atem, mit zerrissenem Mantel. Kunz Krummfinger. „Ihr erinnert euch an mich“, sagt er, und es klingt nicht wie eine Frage. „Ich habe gegen die falschen Leute gewürfelt. Versteckt mich im Tross, nur ein paar Tage.“`+(f80Gunst('kunz')<0?' Er sieht euch an, als wüsste er, dass ihr ihm nichts schuldet.':''),
    o:[{t:'Ihn im Tross verstecken',a:'schutz',g:{kunz:2},f:{versteckt:1},run:()=>'Kunz verschwindet unter einer Plane zwischen den Kochtöpfen. Am Abend hat er schon zweimal mit dem Koch gewürfelt und beide Male verloren, absichtlich, sagt er.'},
       {t:'Ihn an seine Verfolger verkaufen',a:'gier',g:{kunz:-3},ende:'verkauft',run:n=>{w48gold(40,n);return'Die Würfelbrüder zahlen bar und lachen dabei. Kunz schreit nicht. Er sieht euch nur an, bis sie ihn um die Ecke führen.'}},
       {t:'Ihn auslachen und weiterziehen',a:'wolf',g:{kunz:-1},ende:'lachen',run:()=>'„Wer würfelt, muss zahlen, Kunz.“ Er spuckt aus und rennt weiter.'}]},
   {titel:'Die Würfelbrüder',text:()=>'Am dritten Abend stehen fünf Männer am Rand des Lagers. Ihr Anführer trägt Würfel aus Knochen an einer Kette. „Wir wollen nur Kunz. Und das, was er uns schuldet. Sechzig Gold.“',
    o:[{t:'Die Würfelbrüder vertreiben',a:'haerte',g:{kunz:1},f:{vertrieben:1},fN:{vertriebenweg:1},run:()=>({text:'Ihr zieht blank. Die Würfelbrüder auch.',battle:f80kampf('Die Würfelbrüder',['dieb','dieb','dieb','deserteur'],R(70,100))})},
       {t:'Kunz’ Schulden bezahlen',a:'ehre',g:{kunz:2},f:{bezahlt:1},ok:()=>S.gold>=60,run:n=>{w48gold(-60,n);return'Der Anführer zählt nach, verbeugt sich spöttisch und geht. Kunz kommt unter der Plane hervor und ist zum ersten Mal sprachlos.'}},
       {t:'Kunz um seine Schuld würfeln lassen',a:'list',g:{kunz:1},f:{gewuerfelt:1},run:(n,st)=>{st.fl.glueck=Math.random()<.5;return st.fl.glueck?'Kunz würfelt dreimal. Dreimal sechs. Die Würfelbrüder starren auf die Knochen, dann auf Kunz, dann gehen sie, sehr langsam.':'Kunz würfelt und verliert. Er lacht, zieht einen Ring vom Finger, von dem ihr nichts wusstet, und zahlt damit. „Den hatte ich ohnehin gestohlen.“'}}]},
   {titel:'Was Kunz schuldet',text:st=>st.fl.vertriebenweg?'Die Würfelbrüder haben euch zurückgedrängt, aber Kunz ist entkommen, während alle kämpften. Am nächsten Morgen sitzt er wieder am Feuer, als wäre nichts gewesen.'
      :'Kunz steht vor euch, den Hut in der Hand. „Ich schulde euch was“, sagt er. „Das sage ich nicht oft. Eigentlich nie.“',
    o:[{t:'Einen Gefallen später einfordern',a:'list',g:{kunz:1},ende:'gefallen',run:()=>'„Später“, sagt ihr. Kunz verzieht das Gesicht, als hätte er in eine Zitrone gebissen, und schreibt euch einen Schuldschein.'},
       {t:'Ihm sagen, er schuldet nichts',a:'ehre',g:{kunz:2},ende:'nichts',run:()=>'Kunz starrt euch an. Dann lacht er, zu laut, und geht schnell, bevor jemand sieht, was in seinem Gesicht los ist.'},
       {t:'Ihn in die Kompanie aufnehmen',a:'schutz',g:{kunz:1},ende:'tross',zeig:()=>f80Gunst('kunz')>=2,run:()=>'„Als Söldner? Ich?“ Kunz bekommt keinen Spieß, sondern die Kasse. Das hält er für einen Witz, bis er merkt, dass ihr es ernst meint.'}]}],
  enden:{
   verkauft:{titel:'Vierzig Gold',text:'Ihr habt Kunz verkauft. In den Gassen der Städte spricht man jetzt leiser, wenn ihr kommt.',run:n=>{w48rep(-2,n)},andenken:null},
   lachen:{titel:'Wer würfelt, muss zahlen',text:'Was aus Kunz geworden ist, erfahrt ihr nie. In einer Schänke hört ihr einmal, die Würfelbrüder hätten einen neuen Ring.',run:n=>{w48xp(5,n)},andenken:null},
   gefallen:{titel:'Ein Schuldschein von Kunz',text:'Ein Fetzen Papier mit einem krummen Kreuz darauf. Kunz sagt, in jeder Stadt kenne jemand dieses Kreuz.',run:n=>{w48item(n)},andenken:'Kunz’ Schuldschein'},
   nichts:{titel:'Nichts geschuldet',text:'Wochen später findet ihr in eurer Kiste einen Beutel, den niemand hineingelegt hat. Darin ist nichts außer einem Würfel mit drei Sechsen.',run:n=>{w48ruhm(2,n);w48band(2,n)},andenken:'Ein Würfel mit drei Sechsen'},
   tross:{titel:'Kunz führt die Kasse',text:'Kunz Krummfinger zieht jetzt mit. Er kämpft nicht, aber er zählt jede Münze zweimal und weiß in jeder Stadt, wer heimlich kauft.',run:n=>{w48ruhm(2,n)},andenken:'Kunz führt die Kasse'}},
  verloren:'Die Würfelbrüder behalten das letzte Wort, diesmal.'},
);
FAEDEN80.forEach(f=>{if(!WEG_RUECK['f80_'+f.id])WEG_RUECK['f80_'+f.id]=f.rueck});

/* ---------- Andenken Runde 7 ---------- */
Object.assign(ANDENKEN80,{
  'Ein Heft voller Griffe':'Wer eine Lehre beginnt, lernt aus dem Heft mit: Lehrlinge erhalten im Kampf +10 % Erfahrung.',
});
/* Heft: Lehrlinge (js/55) lernen etwas schneller. */
const gainXp__95_vor=gainXp;
function gainXp__95(m,x,ups){try{if(x>0&&S.f80&&f80Hat('Ein Heft voller Griffe')&&lehrMeister(m))x=Math.round(x*1.1)}catch(e){errLog('f95',e&&e.message,'gainXp')}return gainXp__95_vor.call(this,m,x,ups)}
gainXp=gainXp__95;
