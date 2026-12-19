'use strict';
/* Sold und Stahl – Erzählfäden Runde 9 (Teil 97, Reihenfolge zählt)
   Baut auf js/80–96 auf. Neu: böses Blut zwischen zwei Söldnern (Beziehungen aus js/48) und
   Ysolde Harms Schuldbuch, ein Faden zwischen den Pfandbriefen und dem Strang um Gramfeld. */

/* ---------- Hilfen ---------- */
const F97={feind:-30};
/** Der Söldner, mit dem der Held am schlechtesten steht (unter der Schwelle), oder null. */
const f97gegner=m=>{if(!m||!m.rel)return null;let best=null,v=F97.feind;for(const x of S.roster){if(x===m)continue;const r=m.rel[x.id];if(r!=null&&r<=v){v=r;best=x}}return best};
/** Der Gegenspieler des Helden (fest gemerkt). */
const f97p=st=>{if(!st||Array.isArray(st)||!st.fl)return null;if(st.pid==null){const L=f80held(st);const g=f97gegner(L);st.pid=g?g.id:-1;st.pName=g?g.name:''}return st.pid>=0?S.roster.find(m=>m.id===st.pid)||null:null};
const f97pn=st=>{const m=f97p(st);return(m?m.name:(st&&st.pName)||'Der andere').split(' ')[0]};
/** Ein Söldner, dessen Name in Ysoldes Buch steht (fest gemerkt). */
const f97s=st=>{if(!st||Array.isArray(st)||!st.fl)return null;if(st.sid==null){const l=S.roster.filter(m=>m.id!==st.held);const m=l.length?pick(l):null;st.sid=m?m.id:-1;st.sName=m?m.name:''}return st.sid>=0?S.roster.find(m=>m.id===st.sid)||null:null};
const f97sn=st=>{const m=f97s(st);return(m?m.name:(st&&st.sName)||'Einer eurer Leute').split(' ')[0]};

FAEDEN80.splice(FAEDEN80.findIndex(f=>f.strang),0,
 {id:'boesesblut',titel:'Böses Blut',figuren:[],rueck:'das böse Blut',
  keim:()=>S.roster.some(m=>f97gegner(m)),hinweis:()=>'Erst wenn zwei in der Kompanie einander nicht mehr ausstehen können.',
  heldOk:m=>!!f97gegner(m),
  abbruch:st=>f97p(st)?null:{titel:'Ein Streit ohne Gegner',vorab:`${f97pn(st)} ist nicht mehr bei der Kompanie.`,text:`{held} merkt erst nach ein paar Tagen, dass etwas fehlt. Es ist leichter ohne ${f97pn(st)}. Und seltsam leer.`,run:n=>{w48xp(4,n)},andenken:null},
  akte:[
   {titel:'Ein Messer im Stiefel',text:st=>`Am Morgen findet {held} das eigene Messer in ${gen80(f97pn(st))} Stiefel. ${f97pn(st)} schwört, es nie angefasst zu haben. Beide stehen voreinander, und die halbe Kompanie wartet darauf, wer zuerst zuschlägt.`,
    o:[{t:'Beide bestrafen',a:'haerte',f:{strafe:1},run:(n,st)=>`Beide schleppen einen Tag lang die Vorräte. Sie reden kein Wort miteinander, aber gegen euch sind sie sich plötzlich einig.`},
       {t:'Es mit den Fäusten austragen lassen',a:'wolf',f:{faust:1},run:(n,st)=>{const a=f80held(st),b=f97p(st);st.fl.sieger=Math.random()<.5?'held':'p';if(a&&b)relSet48(a,b,8);return st.fl.sieger==='held'?`{held} gewinnt mit einer blutigen Lippe. ${f97pn(st)} bleibt im Staub sitzen und lacht plötzlich.`:`${f97pn(st)} gewinnt, knapp. {held} steht wieder auf, spuckt aus und reicht die Hand. ${f97pn(st)} nimmt sie nicht, noch nicht.`}},
       {t:'Herausfinden, wer es war',a:'list',f:{gesucht:1},run:(n,st)=>`Ihr fragt herum. Am Ende gesteht ein Junge aus dem Tross, er habe das Messer nur ausgeliehen und an den falschen Stiefel zurückgelegt. ${f97pn(st)} und {held} sehen sich an. Keiner entschuldigt sich.`}]},
   {titel:'Eine gemeinsame Wache',text:st=>`Ihr teilt {held} und ${f97pn(st)} für dieselbe Nachtwache ein, am äußersten Rand des Lagers. Kurz nach Mitternacht knackt es im Unterholz.`+(st.fl.faust?' Beide tragen noch die Spuren der Prügelei.':''),
    o:[{t:'Die beiden allein stehen lassen',a:'haerte',f:{wache:1},fN:{wacheweg:1},run:(n,st)=>({text:`Plünderer kommen aus dem Dunkel. {held} und ${f97pn(st)} stehen Rücken an Rücken, bevor einer von beiden darüber nachdenkt.`,battle:f80kampf('Die Nachtwache',['dieb','dieb','wilderer'],R(50,80))})},
       {t:'Die Kompanie wecken',a:'schutz',f:{geweckt:1},run:(n,st)=>`Es ist nur ein Dachs. Die Kompanie flucht, und zum ersten Mal lachen {held} und ${f97pn(st)} über dasselbe.`},
       {t:'Selbst dazukommen und reden',a:'ehre',f:{geredet:1},run:(n,st)=>{const a=f80held(st),b=f97p(st);if(a&&b)relSet48(a,b,10);return`Ihr setzt euch zwischen die beiden. Es dauert bis zum Morgengrauen, bis ${f97pn(st)} sagt, worum es eigentlich geht: um einen Toten, den beide gekannt haben.`}}]},
   {titel:'Was bleibt vom bösen Blut',text:st=>st.fl.wacheweg?`Die Plünderer haben die Wache überrannt, aber {held} hat ${f97pn(st)} aus dem Graben gezogen. Keiner von beiden redet darüber.`
      :st.fl.wache?`Am Morgen liegen drei Plünderer im Gras. {held} und ${f97pn(st)} sitzen nebeneinander und teilen sich einen Becher.`
      :`Der Streit ist leiser geworden. Ganz weg ist er nicht.`,
    o:[{t:'Einen Becher auf beide heben',a:'ehre',ende:'becher',run:(n,st)=>`Die Kompanie trinkt. {held} und ${f97pn(st)} stoßen an, vorsichtig, als könnte der Becher zerbrechen.`},
       {t:'Es dabei belassen, wie es ist',a:'schutz',ende:'waffenruhe',run:()=>'Niemand muss sich mögen, um nebeneinander zu kämpfen.'}]}],
  enden:{
   becher:{titel:'Ein geteilter Becher',text:'Freunde werden die beiden nicht. Aber wer einen von ihnen beleidigt, bekommt es jetzt mit beiden zu tun.',run:(n,st)=>{const a=f80held(st),b=f97p(st);if(a&&b){relSet48(a,b,30);bioAdd(a,'Begrub ein altes Zerwürfnis mit '+b.name+'.');bioAdd(b,'Begrub ein altes Zerwürfnis mit '+a.name+'.')}},andenken:null},
   waffenruhe:{titel:'Eine Waffenruhe im Lager',text:'Die beiden gehen sich aus dem Weg, aber sie stehen sich nicht mehr im Weg.',run:(n,st)=>{const a=f80held(st),b=f97p(st);if(a&&b)relSet48(a,b,15);w48xp(4,n)},andenken:null}},
  verloren:'Die Plünderer ziehen mit der halben Vorratskiste ab. Wessen Schuld das war, darüber streiten die beiden noch lange.'},

 {id:'schuldbuch',titel:'Ysoldes Schuldbuch',figuren:['ysolde'],rueck:'Ysoldes Buch',
  keim:()=>f92spaeter('pfand',20)&&f80Init().met.includes('ysolde')&&f80Gunst('ysolde')>=0,hinweis:()=>'Erst wenn ihr Ysolde Harm kennt und sie euch nicht hasst.',
  akte:[
   {titel:'Ein Buch mit Messingschloss',text:()=>'Ein Bote bringt euch ein Paket von Ysolde Harm: ein dickes Buch mit Messingschloss und ein Brief. Darin steht, dass ein Rivale ihre Stube durchsucht hat und sie das Buch an einem sicheren Ort wissen will. „Bringt es zu meiner Schwester in die nächste Stadt. Öffnet es nicht. Ich zahle gut.“',
    o:[{t:'Das Buch sicher verwahren',a:'ehre',g:{ysolde:1},f:{verwahrt:1},run:()=>'Ihr wickelt das Buch in Öltuch und legt es zuunterst in die Kriegskasse.'},
       {t:'Mehr Geld für den Botendienst verlangen',a:'gier',g:{ysolde:-1},f:{mehr:1},run:()=>'Der Bote verzieht das Gesicht. „Sie hat gesagt, dass ihr das fragt. Die Antwort ist: die Hälfte mehr, wenn es ankommt.“'},
       {t:'Das Schloss heimlich öffnen',a:'list',g:{ysolde:-1},f:{offen:1},run:(n,st)=>`Das Schloss gibt nach drei Versuchen nach. Namen, Summen, Tage. Auf einer Seite steht ein Name, den ihr kennt: ${f97sn(st)}.`}]},
   {titel:'Die Leute des Rivalen',text:st=>`Auf dem Weg zur Stadt stellen sich euch vier Männer in den Weg. Ihr Anführer trägt einen Ring mit einem Wappen, das ihr nicht kennt. „Das Buch“, sagt er nur. „Dann seid ihr frei.“`+(st.fl.offen?` Ihr denkt an den Namen ${f97sn(st)} auf der Seite.`:''),
    o:[{t:'Das Buch verteidigen',a:'schutz',g:{ysolde:2},f:{verteidigt:1},fN:{verteidigtweg:1},run:()=>({text:'Der Mann mit dem Ring zieht blank, und seine Leute auch.',battle:f80kampf('Die Leute des Rivalen',['hauptmann','dieb','dieb','armbruster'],R(90,120))})},
       {t:'Das Buch herausgeben',a:'gier',g:{ysolde:-3},ende:'verkauft',run:n=>{w48gold(50,n);return'Der Mann mit dem Ring wirft euch einen Beutel hin und reitet mit dem Buch davon. Irgendwo zieht Ysolde Harm gerade einen Vorhang zu.'}},
       {t:'Einen falschen Weg nehmen',a:'list',g:{ysolde:1},f:{umweg:1},run:()=>'Ihr nehmt den Pfad durch das Moor. Es kostet einen Tag und zwei nasse Stiefel, aber niemand folgt euch.'}]},
   {titel:'Vor dem Stadttor',text:st=>(st.fl.verteidigtweg?'Ihr seid den Männern mit dem Ring entkommen, mit dem Buch, aber ohne Stolz. ':'')+`Vor dem Stadttor kommt euch Ysoldes Schwester entgegen. Sie sieht Ysolde ähnlich, nur ohne Lächeln. Sie prüft das Schloss`+(st.fl.offen?', runzelt die Stirn und sieht euch lange an.':', nickt und schiebt das Buch in ihre Satteltasche.'),
    o:[{t:'Die Seite mit dem bekannten Namen herausreißen',a:'wolf',g:{ysolde:-2},ende:'seite',zeig:st=>!!st.fl.offen,run:(n,st)=>`Bevor die Schwester es verhindern kann, reißt ihr die Seite heraus und werft sie in das Feuer der Torwache. ${f97sn(st)} wird nie erfahren, wem und wie viel geschuldet wurde.`},
       {t:'Das Buch übergeben, wie es ist',a:'ehre',g:{ysolde:2},ende:'treu',run:()=>'Die Schwester zahlt, was versprochen war, und keinen Heller mehr. „Ysolde lässt grüßen. Sie sagt, ihr wärt die Einzigen, denen sie das Buch geben würde.“'}]}],
  enden:{
   verkauft:{titel:'Ein Buch für einen Ring',text:'Ysolde Harm hört davon. Wo ihr Name fällt, fällt jetzt auch eurer, und nicht im Guten.',run:n=>{w48rep(-2,n)},andenken:null},
   seite:{titel:'Eine Seite im Feuer',text:'Die Schulden sind nicht verschwunden, nur der Beweis. Ysolde wird es merken.',run:(n,st)=>{const m=f97s(st);if(m)bioAdd(m,'Eine Schuld, von der niemand mehr weiß, verbrannte im Feuer einer Torwache.');w48band(2,n)},andenken:'Asche einer Buchseite'},
   treu:{titel:'Ysoldes Vertrauen',text:'In Ysoldes Buch steht jetzt ein neuer Eintrag, ganz vorne. Keine Schuld, nur ein Name.',run:(n,st)=>{w48gold(st.fl.mehr?60:40,n);w48ruhm(2,n)},andenken:'Ein Lesezeichen aus Ysoldes Buch'}},
  verloren:'Der Mann mit dem Ring bekommt das Buch nicht, aber ihr kommt auch nicht weiter.'},
);
FAEDEN80.forEach(f=>{if(!WEG_RUECK['f80_'+f.id])WEG_RUECK['f80_'+f.id]=f.rueck});
