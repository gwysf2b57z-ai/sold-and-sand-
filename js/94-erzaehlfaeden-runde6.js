'use strict';
/* Sold und Stahl – Erzählfäden Runde 6 (Teil 94, Reihenfolge zählt)
   Baut auf js/80–93 auf. Neu: ein Faden mit einem lebenden Erzfeind (js/40), der unter weißem Tuch
   ein Treffen verlangt, und einer mit den Letzten eines besiegten Volkes (js/33, Volksnamen über vf). */
Object.assign(FIG80,{
  aelteste:{name:'Die Älteste',rolle:'Führt die Letzten eines besiegten Volkes'},
});

/* ---------- Hilfen ---------- */
/** Ein lebender Erzfeind, den die Kompanie kennt: Mensch oder Volk, kein Tier, kein Untoter, nicht gefangen. */
function f94kandidat(){try{return ensureNem().list.filter(n=>n.alive&&n.met>0&&!n.beast&&n.race!=='tier'&&n.race!=='untot'&&!n.captive&&!n.f94)}catch(e){return[]}}
/** Der Erzfeind des Fadens (fest gemerkt). */
const f94n=st=>{if(!st||Array.isArray(st)||!st.fl)return null;if(st.nid==null){const l=f94kandidat();const n=l.sort((a,b)=>(b.rank||0)-(a.rank||0))[0];st.nid=n?n.id:-1;if(n)n.f94=1}return st.nid>=0?nemById(st.nid):null};
const f94name=st=>{const n=f94n(st);return n?nemFull(n):'Euer Erzfeind'};
const f94kurz=st=>{const n=f94n(st);return n?n.name:'Euer Erzfeind'};
const f94fem=st=>{const n=f94n(st);return!!n&&typeof NEM_FEM!=='undefined'&&NEM_FEM.has(String(n.name||'').split(' ')[0])};
/** Pronomen für den Erzfeind: er/sie, ihn/sie, sein/ihr. */
const f94p=(st,k)=>({er:['er','sie'],Er:['Er','Sie'],ihn:['ihn','sie'],ihm:['ihm','ihr'],sein:['sein','ihr'],seine:['seine','ihre'],seinen:['seinen','ihren'],seiner:['seiner','ihrer']})[k][f94fem(st)?1:0];
const f94mem=(st,t)=>{const n=f94n(st);if(n)nemMem(n,t)};
/** Ein besiegtes Volk, das nicht feindlich ist (fest für den Faden). */
const f94volk=st=>{if(!st.vb){const l=Object.keys(S.besiegt||{}).filter(v=>VOELKER[v]&&!VOELKER[v].hostile&&typeof VOLKFORM!=='undefined'&&VOLKFORM[v]);st.vb=l.length?pick(l):'_'}return st.vb};
const f94v=(st,fall,gross)=>{const v=f94volk(st);return v==='_'?(gross?'Die Besiegten':fall==='gen'?'der Besiegten':'den Besiegten'):vf(v,fall,gross)};

FAEDEN80.splice(FAEDEN80.findIndex(f=>f.strang),0,
 {id:'feindbrief',titel:'Unter weißem Tuch',figuren:[],rueck:'das weiße Tuch',
  keim:()=>f94kandidat().length>0,hinweis:()=>'Erst wenn ein Erzfeind euch kennt und noch lebt.',
  abbruch:st=>{const e=f94n(st);if(e&&e.alive&&!e.captive)return null;
    return e&&e.captive?{titel:'Ein Treffen, das nicht mehr nötig ist',vorab:'Der Junge mit dem weißen Tuch steht vor eurem Tross und sieht den Gefangenen in euren Fesseln an.',text:`Das Treffen findet nicht mehr statt. ${nemFull(e)} sitzt in euren Fesseln, und der Junge mit dem Tuch geht wortlos zurück, woher er gekommen ist.`,run:n=>{w48xp(6,n)},andenken:'Ein weißes Tuch'}
      :{titel:'Ein Brief, der zu spät kam',vorab:'Der Junge mit dem weißen Tuch kommt noch einmal. Das Treffen findet nicht mehr statt.',text:`${e?nemFull(e):'Euer Erzfeind'} ist tot. Der Junge gibt euch das weiße Tuch, weil er nicht weiß, wem er es sonst geben soll. Was am kalten Feuer gesagt worden wäre, erfahrt ihr nie.`,run:n=>{w48xp(6,n)},andenken:'Ein weißes Tuch'}},
  akte:[
   {titel:'Ein Bote ohne Waffen',text:st=>`Ein Junge mit einem weißen Tuch am Stecken wartet am Weg. Er bringt einen Brief von ${f94name(st)}. Darin steht kein Fluch und keine Drohung, nur ein Ort und ein Tag: eine Ruine an der Straße, morgen bei Sonnenuntergang. „Allein, ohne Waffen. Nur reden.“`,
    o:[{t:'Hingehen, wie verlangt',a:'ehre',f:{hin:1},run:(n,st)=>`Ihr schickt den Jungen mit einem Ja zurück. In der Nacht schläft kaum jemand. Alle wissen, wer ${f94kurz(st)} ist.`},
       {t:'Hingehen, aber Schützen ins Gebüsch legen',a:'list',f:{hin:1,schuetzen:1},run:()=>'Ihr sagt Ja. Dann sucht ihr die besten Schützen aus und schickt sie in der Dunkelheit voraus.'},
       {t:'Den Brief ins Feuer werfen',a:'haerte',ende:'feuer',run:(n,st)=>{f94mem(st,'Bot der Kompanie ein Treffen unter weißem Tuch an. Der Brief kam verbrannt zurück.');return'Der Junge sieht zu, wie das Papier brennt, und läuft dann ohne ein Wort davon.'}}]},
   {titel:'Am kalten Feuer',text:st=>{const n=f94n(st);return`${f94kurz(st)} sitzt schon da, an einem Feuer, das nicht brennt. „Ihr wisst, warum ich euch hasse“, sagt ${f94p(st,'er')}. „Aber ich bin es leid, euch über die halbe Karte zu jagen.“`+(n&&n.story?' Dann erzählt '+f94p(st,'er')+' die Geschichte noch einmal aus '+f94p(st,'seiner')+' Sicht. Sie klingt anders, als ihr sie kennt.':'')+` Am Ende kommt ein Vorschlag: ein Kampf unter Zeugen, ${f94p(st,'seine')} Leute gegen eure. Wer verliert, geht dem anderen aus dem Weg.`+(st.fl.schuetzen?' Im Gebüsch hinter euch knackt ein Ast. Eure Schützen warten auf ein Zeichen.':'')},
    o:[{t:'Den Kampf unter Zeugen annehmen',a:'ehre',f:{zeugen:1},fN:{zeugenweg:1},run:(n,st)=>({text:`Ein Bauer und ein Wanderprediger stehen als Zeugen am Rand. ${f94kurz(st)} hebt die Hand, und ${f94p(st,'seine')} Leute treten vor.`,battle:f80kampf('Der Kampf unter Zeugen',(()=>{const n=f94n(st);const fo=n?nemFollowers(n.foe):['deserteur'];return[n?n.foe:'hauptmann',pick(fo),pick(fo),pick(fo)]})(),R(110,150))})},
       {t:'Reden statt kämpfen',a:'schutz',f:{reden:1},run:(n,st)=>`Ihr redet bis tief in die Nacht. Über alte Schuld, über Tote auf beiden Seiten. ${f94kurz(st)} lacht einmal, kurz und überrascht, als hätte ${f94p(st,'er')} das nicht vorgehabt.`},
       {t:'Den Schützen das Zeichen geben',a:'wolf',zeig:st=>!!st.fl.schuetzen,f:{verrat:1},fN:{verratweg:1},run:(n,st)=>({text:`Ihr hebt die Hand. Der erste Pfeil trifft das Feuer. ${f94kurz(st)} springt auf und schreit nach ${f94p(st,'seinen')} Leuten, die doch näher lagen, als verabredet war.`,battle:f80kampf('Verrat am kalten Feuer',(()=>{const n=f94n(st);const fo=n?nemFollowers(n.foe):['deserteur'];return[pick(fo),pick(fo),pick(fo)]})(),R(90,130))})}]},
   {titel:'Was nach dem Tuch kommt',text:st=>st.fl.zeugenweg?`Ihr habt verloren, und die Zeugen haben es gesehen. ${f94kurz(st)} wischt die Klinge ab. „Ich halte mein Wort, wenn ihr eures haltet.“`
      :st.fl.verratweg?`${f94kurz(st)} ist entkommen, mit dem weißen Tuch in der Hand. Bis zur nächsten Stadt wird jeder wissen, was am kalten Feuer geschehen ist.`
      :st.fl.verrat?`Die Leute am Feuer liegen im Gras. ${f94kurz(st)} ist verwundet davongekommen. Das weiße Tuch liegt im Dreck.`
      :st.fl.zeugen?`${f94kurz(st)} steht keuchend zwischen ${f94p(st,'seinen')} Leuten am Boden. Die Zeugen nicken euch zu. Jetzt muss ${f94p(st,'er')} ${f94p(st,'sein')} Wort halten.`
      :`Der Morgen graut. ${f94kurz(st)} steht auf und reicht euch die Hand über das kalte Feuer.`,
    o:[{t:'Die Hand nehmen',a:'ehre',ende:'hand',zeig:st=>!!st.fl.reden,run:()=>'Der Griff ist fest und kurz. Danach geht jeder in seine Richtung.'},
       {t:'Das Wort einfordern',a:'haerte',ende:'wort',zeig:st=>!!st.fl.zeugen&&!st.fl.zeugenweg,run:(n,st)=>`${f94kurz(st)} nickt nur. Ein Wort unter Zeugen bricht man nicht.`},
       {t:'Das eigene Wort halten',a:'ehre',ende:'nachgeben',zeig:st=>!!st.fl.zeugenweg,run:()=>'Ihr nehmt einen anderen Weg als geplant. Es ist nicht angenehm, aber ihr habt es versprochen.'},
       {t:'Mit dem, was ihr getan habt, weiterziehen',a:'wolf',ende:'verrat',zeig:st=>!!st.fl.verrat,run:()=>'Niemand redet darüber, und genau das ist das Schlimme.'},
       {t:'Einfach weiterziehen',a:'wolf',ende:'still',zeig:st=>!!st.fl.reden||!!st.fl.verratweg,run:()=>'Ihr dreht euch nicht noch einmal um.'}]}],
  enden:{
   feuer:{titel:'Asche statt Antwort',text:'Ihr habt nicht geredet. Was auch immer euer Erzfeind sagen wollte, bleibt ungesagt.',run:n=>{w48xp(6,n)},andenken:null},
   hand:{titel:'Ein Handschlag über kaltem Feuer',text:'Feinde bleibt ihr. Aber ihr wisst jetzt, wer auf der anderen Seite steht.',run:(n,st)=>{const e=f94n(st);if(e){e.mood='ehrgeiz';e.rival=null;nemMem(e,'Saß eine Nacht lang mit der Kompanie am selben Feuer und gab ihr die Hand.')}w48ruhm(3,n)},andenken:'Ein weißes Tuch'},
   wort:{titel:'Ein Wort unter Zeugen',text:'Die Zeugen erzählen es in jedem Dorf: Die Kompanie hat gesiegt, und der Feind hat sich gebeugt.',run:(n,st)=>{const e=f94n(st);if(e){e.mood='furcht';nemMem(e,'Verlor den Kampf unter Zeugen und gab das Wort, der Kompanie aus dem Weg zu gehen.')}w48ruhm(4,n)},andenken:'Ein weißes Tuch'},
   nachgeben:{titel:'Ein gehaltenes Wort',text:'Ihr habt verloren und euch daran gehalten. Das hat niemand erwartet, am wenigsten euer Feind.',run:(n,st)=>{const e=f94n(st);if(e){e.mood='ehrgeiz';nemMem(e,'Siegte unter Zeugen und sah, dass die Kompanie ihr Wort hält.')}w48ruhm(2,n);w48band(2,n)},andenken:'Ein weißes Tuch'},
   verrat:{titel:'Das Tuch im Dreck',text:'Ihr habt gewonnen. Aber unter weißem Tuch schießt man nicht, und das vergisst niemand.',run:(n,st)=>{const e=f94n(st);f80Init().verraeter=S.day;if(e){e.mood='groll';e.bounty=(e.bounty||0)+40;nemMem(e,'Wurde unter weißem Tuch von der Kompanie verraten. Das vergisst niemand.')}w48rep(-4,n);w48gold(50,n)},andenken:null},
   still:{titel:'Ohne Abschied',text:'Ihr geht, ohne etwas zu entscheiden. Vielleicht trefft ihr euch wieder, vielleicht nicht.',run:n=>{w48xp(8,n)},andenken:null}},
  verloren:'Die Zeugen gehen nach Hause. Was am kalten Feuer entschieden wurde, erzählt jeder anders.'},

 {id:'heimatlos',titel:'Die Heimatlosen',figuren:['aelteste'],rueck:'die Heimatlosen',
  keim:()=>Object.keys(S.besiegt||{}).some(v=>VOELKER[v]&&!VOELKER[v].hostile&&typeof VOLKFORM!=='undefined'&&VOLKFORM[v]),hinweis:()=>'Erst wenn ein Volk im Krieg besiegt wurde.',
  akte:[
   {titel:'Ein Zug ohne Banner',text:st=>`Ein langer Zug kommt euch entgegen, Alte, Kinder, ein paar Krieger mit verbundenen Armen. Es sind die Letzten ${f94v(st,'gen')}. Sie tragen keine Banner mehr. Vorneweg geht eine alte Frau mit einem Stab aus schwarzem Holz, und alle nennen sie nur die Älteste.`,
    o:[{t:'Proviant mit ihnen teilen',a:'schutz',g:{aelteste:2},f:{brot:1},ok:()=>(S.food||0)>=2,run:n=>{w48food(-2,n);return'Die Kinder essen zuerst. Die Älteste isst als Letzte und nur die Hälfte.'}},
       {t:'Die Krieger anwerben wollen',a:'gier',g:{aelteste:-1},f:{werben:1},run:()=>'„Unsere Krieger sind alles, was uns schützt“, sagt die Älteste. „Fragt mich wieder, wenn wir einen Ort zum Bleiben haben.“'},
       {t:'Sie an der Straße vorbeiziehen lassen',a:'haerte',g:{aelteste:-1},f:{vorbei:1},run:()=>'Ihr tretet zur Seite. Der Zug zieht stumm an euch vorbei, eine ganze Stunde lang.'}]},
   {titel:'Kopfgeld auf Besiegte',text:st=>`Zwei Tage später holt ihr den Zug wieder ein. Kopfgeldjäger sind ihm gefolgt, denn für jeden Krieger ${f94v(st,'gen')} zahlt jemand gutes Geld. Ihr Anführer winkt euch freundlich zu. „Teilen wir? Ihr haltet sie fest, wir zählen.“`+(st.fl.vorbei?' Die Älteste sieht euch an. Sie erwartet nichts.':''),
    o:[{t:'Die Jäger vertreiben',a:'schutz',g:{aelteste:2},f:{schutz:1},fN:{schutzweg:1},run:()=>({text:'Ihr stellt euch zwischen den Zug und die Jäger. Der Anführer hört auf zu lächeln.',battle:f80kampf('Die Kopfgeldjäger',['hauptmann','sklavenjaeger','sklavenjaeger','armbruster'],R(110,150))})},
       {t:'Die Krieger ausliefern',a:'gier',g:{aelteste:-3},f:{ausgeliefert:1},run:n=>{w48gold(70,n);return'Die Jäger zählen die Münzen genau ab. Die Krieger wehren sich nicht. Die Älteste sagt kein Wort, und das ist schlimmer als jeder Fluch.'}},
       {t:'Die Jäger auf eine falsche Fährte schicken',a:'list',g:{aelteste:1},f:{faehrte:1},run:()=>'Ihr zeigt nach Norden, der Zug geht nach Süden. Die Jäger bedanken sich sogar.'}]},
   {titel:'Ein Ort zum Bleiben',text:st=>st.fl.ausgeliefert?'Der Zug ist kleiner geworden. Die Älteste geht an euch vorbei, ohne euch anzusehen.'
      :st.fl.schutzweg?'Die Jäger haben euch zurückgeschlagen und drei Krieger mitgenommen. Die Älteste dankt euch trotzdem. „Ihr habt es versucht. Das tut sonst niemand.“'
      :'Die Älteste fragt, ob ihr einen Ort wisst, an dem man ihr Volk nicht jagt.',
    o:[{t:'Ihnen Land im eigenen Lehen geben',a:'schutz',g:{aelteste:2},ende:'lehen',zeig:st=>!st.fl.ausgeliefert&&f92lehen(),run:()=>'Am Rand eures Lehens stehen bald fremde Hütten. Die Bauern murren eine Woche lang, dann tauschen sie Saatgut.'},
       {t:'Sie bis an die Grenze geleiten',a:'ehre',g:{aelteste:1},ende:'grenze',zeig:st=>!st.fl.ausgeliefert,run:n=>{w48rep(2,n);return'Ihr bringt sie bis an einen Fluss, hinter dem niemand nach ihnen fragt. Die Älteste dreht sich am anderen Ufer noch einmal um.'}},
       {t:'Weiterziehen',a:'wolf',ende:'kalt',run:()=>'Ihr zieht weiter. Hinter euch wird der Zug klein, dann ist er weg.'}]}],
  enden:{
   lehen:{titel:'Fremde Hütten am Lehen',text:'Die Heimatlosen haben ein Zuhause. Ein junger Krieger klopft eines Morgens an eure Tür und will in der Kompanie dienen.',run:(n,st)=>{const v=f94volk(st);const V=VOELKER[v];const m=w48rekrut(n,V&&V.bg?V.bg:'soeldner');if(m)bioAdd(m,'Kam aus dem Dorf der Heimatlosen am Lehen zur Kompanie.');w48ruhm(2,n)},andenken:'Ein Stab aus schwarzem Holz'},
   grenze:{titel:'Am anderen Ufer',text:'Ihr habt sie nicht gerettet, aber ihr habt sie nicht allein gelassen. Unterwegs erzählt man sich davon.',run:n=>{w48ruhm(3,n)},andenken:'Ein Stab aus schwarzem Holz'},
   kalt:{titel:'Ein Zug ohne Banner',text:'Was aus den Heimatlosen wird, erfahrt ihr nicht. Manchmal seht ihr am Wegrand ein Grab mit fremden Zeichen.',run:n=>{w48xp(6,n)},andenken:null}},
  verloren:'Die Kopfgeldjäger zählen ihre Beute.'},
);
FAEDEN80.forEach(f=>{if(!WEG_RUECK['f80_'+f.id])WEG_RUECK['f80_'+f.id]=f.rueck});

/* ---------- Andenken Runde 6 ---------- */
Object.assign(ANDENKEN80,{
  'Ein weißes Tuch':'Wer einmal mit dem Feind geredet hat, fürchtet ihn weniger: +5 Moral für alle, wenn ein Erzfeind im Kampf steht.',
  'Ein Stab aus schwarzem Holz':'Die Älteste hat ihn euch gegeben. Nach einem Sieg heilen alle Verwundeten 3 Lebenspunkte.',
});
const finishBattle__94_vor=finishBattle;
function finishBattle__94(outcome){const r=finishBattle__94_vor.apply(this,arguments);
  try{if(S.f80&&outcome==='win'){if(f80Hat('Ein Stab aus schwarzem Holz'))S.roster.forEach(m=>{if(m.hp>0)m.hp=Math.min(eff(m).hpMax,m.hp+3)});
  }}catch(e){errLog('f94',e&&e.message,'finishBattle')}return r}
finishBattle=finishBattle__94;
const startBattle__94_vor=startBattle;
function startBattle__94(){const r=startBattle__94_vor.apply(this,arguments);
  try{if(S.f80&&f80Hat('Ein weißes Tuch')&&B&&B.units&&B.units.some(u=>u.side!=='p'&&u.nem!=null)){B.units.filter(u=>u.side==='p').forEach(u=>u.morale=clamp((u.morale||0)+5,0,100));addLog('Das weiße Tuch erinnert: Auch dieser Feind ist nur aus Fleisch und Blut. +5 Moral.','sys')}}catch(e){errLog('f94',e&&e.message,'startBattle')}return r}
startBattle=startBattle__94;
/* Nach dem Verrat unter weißem Tuch verweigern Erzfeinde 60 Tage lang das Gespräch vor dem Kampf (js/43). */
const nemTalkUI__94_vor=nemTalkUI;
function nemTalkUI__94(u,n){try{const v=S.f80&&S.f80.verraeter;if(v!=null&&S.day-v<60&&n&&!n.beast)return`<div class="nem-talk"><span class="label">Vor dem Kampf</span><p class="muted">„Unter weißem Tuch habt ihr geschossen. Mit euch redet hier keiner mehr.“</p></div>`}catch(e){errLog('f94',e&&e.message,'nemTalkUI')}return nemTalkUI__94_vor.apply(this,arguments)}
nemTalkUI=nemTalkUI__94;
