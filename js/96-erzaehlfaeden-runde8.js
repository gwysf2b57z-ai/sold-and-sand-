'use strict';
/* Sold und Stahl – Erzählfäden Runde 8 (Teil 96, Reihenfolge zählt)
   Baut auf js/80–95 auf. Neu: ein Faden um zwei Waffenbrüder (js/55) und ein Wiedersehen mit Fahrwig,
   der jetzt die Lieder der eigenen Kompanie singt (gespeist aus den erzählten Enden). */

/* ---------- Hilfen ---------- */
/** Der Waffenbruder des Helden (fest gemerkt). */
const f96bruder=st=>{if(!st||Array.isArray(st)||!st.fl)return null;if(st.bid==null){const L=f80held(st);const b=L&&wbBruder(L);const m=b!=null?S.roster.find(x=>x.id===b):null;st.bid=m?m.id:-1;st.bName=m?m.name:''}return st.bid>=0?S.roster.find(m=>m.id===st.bid)||null:null};
const f96bn=st=>{const m=f96bruder(st);return(m?m.name:(st&&st.bName)||'Der Waffenbruder').split(' ')[0]};
/** Titel der zuletzt erzählten Enden (für Fahrwigs neue Lieder). */
/** Enden, die als Liedtitel nicht tragen. Ein Ende kann mit e.lied einen eigenen Liedtitel bekommen. */
const F96NICHT=new Set(['Ohne Zeugen','Überwachsen','Hinter der Front']);
const f96lied=d=>{try{const e=(f80Def(d.id).enden||{})[d.ende];if(e&&e.lied)return e.lied}catch(e){}return d.titel};
const f96lieder=()=>{const f=f80Init();return f.done.filter(d=>d.ende!=='offen'&&d.ende!=='vorbei'&&d.ende!=='abbruch'&&(d.ende!=='heldtot'||d.id==='spielmann')&&!/^wieder_/.test(d.id)&&d.titel&&!F96NICHT.has(d.titel)&&String(f96lied(d)).trim().split(/\s+/).length>=2).map(d=>Object.assign({},d,{titel:f96lied(d)})).slice(-2).map(d=>String(d.titel).replace(/\{held\}/g,String(d.held||'einem Söldner').split(' ')[0]))};

FAEDEN80.splice(FAEDEN80.findIndex(f=>f.strang),0,
 {id:'bruderschaft',titel:'Die alte Bande',figuren:[],rueck:'die alte Bande',
  keim:()=>S.roster.some(m=>wbBruder(m)!=null),hinweis:()=>'Erst wenn zwei Söldner Waffenbrüder geworden sind.',
  heldOk:m=>wbBruder(m)!=null,
  heldTot:{titel:'Einer allein in der Reihe',vorab:'{held} ist gefallen.',text:'Der Waffenbruder steht beim nächsten Kampf an derselben Stelle wie immer, mit einer Lücke daneben, die keiner füllen will.',run:n=>{w48band(3,n)},andenken:'Zwei verknotete Bänder'},
  abbruch:st=>{const B2=f96bruder(st),L=f80held(st);if(B2&&L&&wbBruder(L)===B2.id)return null;
    return{titel:'Eine Lücke in der Reihe',vorab:`${f96bn(st)} ist nicht mehr an der Seite von {held}.`,text:`Die alte Bande kommt nicht wieder. Aber {held} erzählt am Feuer manchmal von ${f96bn(st)}, und dann wird es still.`,run:n=>{w48xp(5,n)},andenken:null}},
  akte:[
   {titel:'Ein Gesicht aus der alten Bande',text:st=>`In einer Schänke steht ein Mann mit einem Brandzeichen auf der Wange vom Tisch auf und kommt herüber. Er kennt ${f96bn(st)}, aus einer Söldnerbande, die es nicht mehr gibt. „Du schuldest uns noch was“, sagt er. „Du bist gegangen, bevor die Beute geteilt war. Mit der Beute.“ {held} legt die Hand auf den Griff, bevor ${f96bn(st)} etwas sagen kann.`,
    o:[{t:'Die alte Schuld bezahlen',a:'ehre',f:{bezahlt:1},ok:()=>S.gold>=50,run:(n,st)=>{w48gold(-50,n);return`Ihr legt fünfzig Gold auf den Tisch. Der Mann zählt nach und geht. ${f96bn(st)} sieht euch an und sagt nichts, aber später am Abend kommt ein knappes „Danke“.`}},
       {t:'{held} das Reden überlassen',a:'schutz',f:{redet:1},run:()=>'{held} redet leise, aber sehr deutlich. Der Mann mit dem Brandzeichen geht, kommt aber mit Freunden wieder, das sieht man ihm an.'},
       {t:'Fragen, was damals wirklich war',a:'list',f:{gefragt:1},run:(n,st)=>`${f96bn(st)} erzählt es in der Nacht: Die alte Bande hat ein Dorf angezündet, und die Beute war das, was die Bauern versteckt hatten. ${f96bn(st)} hat es ihnen zurückgebracht und ist gegangen.`}]},
   {titel:'Die Freunde des Brandzeichens',text:st=>(st.fl.bezahlt?'Das Gold hat nicht gereicht. ':'')+`Zwei Tage später wartet die alte Bande an einer Furt, sechs Leute, zerlumpt, aber bewaffnet. Der Mann mit dem Brandzeichen ruft über das Wasser: „Gebt uns ${f96bn(st)}, dann ist es vorbei.“`+(st.fl.gefragt?' Jetzt wisst ihr, warum.':''),
    o:[{t:'Gemeinsam durch die Furt',a:'schutz',f:{furt:1},fN:{furtweg:1},run:()=>({text:'{held} und der Waffenbruder gehen als Erste ins Wasser, Schulter an Schulter.',battle:f80kampf('Die Furt der alten Bande',['deserteur','deserteur','dieb','dieb','armbruster'],R(90,130))})},
       {t:'Einen anderen Weg nehmen',a:'list',f:{umweg:1},run:()=>'Ihr zieht einen Tag flussaufwärts und quert dort. Die alte Bande wartet an der falschen Furt, bis es dunkel wird.'},
       {t:'Den Anführer zum Zweikampf mit {held} rufen',a:'haerte',f:{zweikampf:1},fN:{zweikampfweg:1},run:()=>({text:'Der Mann mit dem Brandzeichen nimmt an. Seine Leute nicht, als es schlecht für ihn läuft.',battle:f80kampf('Zweikampf an der Furt',['hauptmann','deserteur','deserteur'],R(80,110))})}]},
   {titel:'Was zwischen zwei Brüdern bleibt',text:st=>st.fl.furtweg||st.fl.zweikampfweg?`Die alte Bande hat euch zurückgeschlagen und ist trotzdem abgezogen, als die Nacht kam. ${f96bn(st)} sitzt lange am Wasser.`
      :st.fl.umweg?`Die alte Bande wird euch suchen, aber nicht finden. ${f96bn(st)} und {held} sitzen am Feuer, und zum ersten Mal erzählt ${f96bn(st)} von früher, ohne dass jemand fragt.`
      :`Die alte Bande gibt es jetzt wirklich nicht mehr. ${f96bn(st)} wischt die Klinge ab und hält {held} am Arm fest, ein bisschen zu lang.`,
    o:[{t:'Die beiden einen Schwur tauschen lassen',a:'ehre',ende:'schwur',run:(n,st)=>`Mit einem Messer schneiden sie zwei Lederbänder von ihren Gürteln und knoten sie zusammen. ${f96bn(st)} sagt: „Bis einer zu alt ist.“ {held} sagt: „Oder zu tot.“ Beide lachen.`},
       {t:'Nicht darüber reden',a:'schutz',ende:'still',run:()=>'Niemand sagt etwas. Am nächsten Morgen stehen die beiden in der Reihe nebeneinander, wie immer.'}]}],
  enden:{
   schwur:{titel:'Zwei verknotete Bänder',text:'Waffenbrüder waren sie schon. Jetzt wissen sie auch, warum.',run:(n,st)=>{const a=f80held(st),b=f96bruder(st);if(a&&b){relSet48(a,b,20);bioAdd(a,'Tauschte an der Furt einen Schwur mit '+b.name+'.');bioAdd(b,'Tauschte an der Furt einen Schwur mit '+a.name+'.')}w48band(2,n)},andenken:'Zwei verknotete Bänder'},
   still:{titel:'Nebeneinander',text:'Was zwischen den beiden war, bleibt zwischen den beiden.',run:(n,st)=>{const a=f80held(st),b=f96bruder(st);if(a&&b)relSet48(a,b,10);w48xp(5,n)},andenken:null}},
  verloren:'Die alte Bande behält die Furt, und die Frage bleibt offen.'},

 {id:'wieder_fahrwig',titel:'Wiedersehen: Fahrwig',figuren:['fahrwig'],rueck:'Fahrwig',kurz:true,
  keim:()=>f92spaeter('spielmann',15)&&f80Ende('spielmann')!=='eisen'&&f80Ende('spielmann')!=='offen'&&f80Gunst('fahrwig')>=0&&f96lieder().length>=1,hinweis:()=>'Wer einen Faden zu Ende bringt, sieht manche Gesichter wieder.',
  akte:[{titel:'Neue Lieder',text:()=>{const l=f96lieder();return`In einer Schänke hört ihr eine bekannte Stimme. Fahrwig steht auf dem Tisch und singt von euch, `+(l[1]?`erst „${l[0]}“, dann „${l[1]}“.`:`ein Lied mit dem Namen „${l[0]}“.`)+' Er hat nicht alles richtig, aber die Leute hören zu, als wäre es wahr.'},
    o:[{t:'Ihm die fehlenden Strophen erzählen',a:'ehre',g:{fahrwig:1},ende:'strophen',run:()=>'Ihr setzt euch zu ihm und erzählt, wie es wirklich war. Fahrwig schreibt mit und streicht die Hälfte wieder, weil die Wahrheit sich schlechter reimt.'},
       {t:'Für eine Runde für alle zahlen',a:'schutz',g:{fahrwig:1},ende:'runde',ok:()=>S.gold>=15,run:n=>{w48gold(-15,n);return'Die ganze Schänke trinkt auf die Kompanie, und Fahrwig singt das Lied noch zweimal.'}},
       {t:'Still zuhören und gehen',ende:'vorbei',run:()=>'Ihr hört bis zum Ende zu und geht, bevor jemand euch erkennt.'}]}],
  enden:{strophen:{titel:'Die wahre Strophe',text:'Fahrwigs Lied über euch hat jetzt eine Strophe, die stimmt. Er sagt, das sei die schwerste gewesen.',run:n=>{w48ruhm(1,n);w48xp(5,n)},andenken:null},
   runde:{titel:'Eine Runde für die Kompanie',text:'Noch Wochen später fragen Wirte, ob ihr die Kompanie aus dem Lied seid.',run:n=>{w48ruhm(1,n);w48band(1,n)},andenken:null},
   vorbei:{titel:'Vorbei',text:'Das Lied bleibt in der Schänke zurück.',andenken:null}}},
);
FAEDEN80.forEach(f=>{if(!WEG_RUECK['f80_'+f.id])WEG_RUECK['f80_'+f.id]=f.rueck});

/* ---------- Andenken Runde 8 ---------- */
Object.assign(ANDENKEN80,{
  'Zwei verknotete Bänder':'Waffenbrüder, die beide im Kampf stehen, beginnen mit +3 Moral.',
});
const startBattle__96_vor=startBattle;
function startBattle__96(){const r=startBattle__96_vor.apply(this,arguments);
  try{if(S.f80&&f80Hat('Zwei verknotete Bänder')&&B&&B.units){const P=B.units.filter(u=>u.side==='p'&&u.ref);let k=0;
    P.forEach(u=>{const b=wbBruder(u.ref);if(b!=null&&P.some(x=>x.ref.id===b)){u.morale=clamp((u.morale||0)+3,0,100);k++}});if(k)addLog('Die verknoteten Bänder: Waffenbrüder +3 Moral.','sys')}}catch(e){errLog('f96',e&&e.message,'startBattle')}return r}
startBattle=startBattle__96;
/* Liedtitel für kurze Enden, die Fahrwig trotzdem besingen soll. */
(function(){try{const b=f80Def('blut');if(b&&b.enden&&b.enden.heim)b.enden.heim.lied='Der Brief der Mutter'}catch(e){}})();
