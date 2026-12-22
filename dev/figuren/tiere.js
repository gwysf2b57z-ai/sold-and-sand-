// Offline-Maler für Tiere: Wolf, Rudelführer, Sumpfschleicher. Erst Untermalung (Licht von rechts oben), dann Haare oder Schuppen,
// die ihre Farbe aus der Untermalung nehmen. Teile heißen wie die Marken in js/28 (lf1, lf2, body, ln1, ln2, tail, head).
const TIERFELL={wolf:{r:'#5b5146',h:'#a3937a',b:'#c9b896',d:'#2b241e',auge:'#f0b93a'},alt:{r:'#2e2d30',h:'#5f5c5e',b:'#8b857e',d:'#121113',auge:'#ff5a2c'}};
/** Vorderes Bein oben weich in den Rumpf übergehen lassen. */
function ansatz(c,a,b){const g=c.createLinearGradient(0,a*Z,0,b*Z);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'#000');c.save();c.globalCompositeOperation='destination-in';c.fillStyle=g;c.fillRect(0,0,N,N);c.restore()}
/** Untermalung: Flecken weich auf die Form gelegt. fl=[Pfad,Farbe,Deckkraft,Weichheit] */
function unter(d,grund,fl,o={}){const p=P(d),t=mk(),g=t.getContext('2d',{willReadFrequently:true});g.fillStyle=grund;g.fill(p);g.globalCompositeOperation='source-atop';
 for(const[q,f,a,w]of fl){g.save();g.globalAlpha=a;g.filter=`blur(${w*Z}px)`;g.fillStyle=f;g.fill(P(q));g.restore()}rund(g,p,{glanz:.2,v:.9,...o});return[t,p]}
/** Haare: Strähnen entlang der Wuchsrichtung, von hinten nach vorn. */
function haare(c,[t,p],o){const q=c.getContext?c:c,D=t.getContext('2d',{willReadFrequently:true}).getImageData(0,0,N,N).data,[x0,y0,x1,y1]=o.box.map(v=>v*Z);q.drawImage(t,0,0);
 const L=[];for(let i=0;i<o.n*6&&L.length<o.n;i++){const x=rr(x0,x1),y=rr(y0,y1);if(D[((y|0)*N+(x|0))*4+3]>200)L.push([x,y])}L.sort((a,b)=>o.nach?o.nach(b[0]/Z,b[1]/Z)-o.nach(a[0]/Z,a[1]/Z):0);
 q.lineCap='round';for(const[x,y]of L){const k=((y|0)*N+(x|0))*4,v=R()<.42?rr(.35,.7):rr(.9,1.55),a=o.dir(x/Z,y/Z)+rr(-.22,.22),l=(typeof o.l==='function'?o.l(x/Z,y/Z):o.l)*rr(.6,1.25)*Z,b=rr(-.25,.25)+(o.fall||.18);
  q.strokeStyle=`rgba(${[0,1,2].map(j=>Math.min(255,D[k+j]*v+(v>1?9:0))|0)},${rr(.45,.9)})`;const e=[x+Math.cos(a)*l,y+Math.sin(a)*l+b*l],m=[x+Math.cos(a)*l*.55,y+Math.sin(a)*l*.55];
  q.lineWidth=(o.w||.3)*Z*rr(.6,1.1);q.beginPath();q.moveTo(x,y);q.lineTo(...m);q.stroke();q.lineWidth*=.5;q.beginPath();q.moveTo(...m);q.lineTo(...e);q.stroke()}}
const strich=(g,d,f,b,w=0)=>{g.save();g.lineCap='round';g.lineJoin='round';g.strokeStyle=f;g.lineWidth=b*Z;if(w)g.filter=`blur(${w*Z}px)`;g.stroke(P(d));g.restore()},fleck=(g,d,f,w=0)=>{g.save();g.fillStyle=f;if(w)g.filter=`blur(${w*Z}px)`;g.fill(P(d));g.restore()};
function wolfTeile(k){const F=TIERFELL[k],T={},hinten=Math.PI,alt=k==='alt';
 const lauf=(d,box,fuss,dunkel)=>c=>{haare(c,unter(d,dunkel?F.d:F.r,dunkel?[]:[[`M${box[2]-3.4} ${box[1]} h3 v18 h-3Z`,F.b,.75,.8]]),{box,n:900,l:1.1,w:.24,dir:()=>1.75});
  const[x,y]=fuss;teil(c,`M${x-2.8} ${y+2.4} C${x-3} ${y-.4} ${x-1} ${y-1.4} ${x+.8} ${y-1.2} C${x+3} ${y-1} ${x+4} ${y+.6} ${x+3.8} ${y+2.4}Z`,dunkel?F.d:F.r,{v:.5});strich(c,`M${x+.6} ${y+.6} v1.6 M${x+2.2} ${y+.6} v1.6`,'rgba(8,5,4,.8)',.3);for(const i of[-.2,1.5,3.2])strich(c,`M${x+i} ${y+1.7} l.9 .8`,'#d8ccb0',.34)};
 T.lf1=lauf('M16 40 C14 44 15.4 48.6 18.6 51.6 C17.6 54.4 17 57 17 59.4 L20.4 59.4 C21 56.4 22 53.6 23.2 51 C22.4 48 23.4 44 25 41Z',[14,40,25,59],[18.4,58.6],1);
 T.lf2=lauf('M36.6 41 C37 46 36.6 52 36.4 59.4 L39.8 59.4 C40.6 53 41.8 47 42.4 41Z',[36,41,43,59],[37.8,58.6],1);
 T.ln1=lauf('M18.6 39 C17.4 45 20 49.2 24 51.8 C22.8 54.4 22.4 57 22.4 59.4 L26 59.4 C26.6 56.6 27.8 54 28.8 51.2 C28.6 48 30 45 31.4 41Z',[17,41,32,59],[24,58.6],0);
 T.ln2=lauf('M40.4 40 C41.4 46 41 52 40.8 59.4 L44.6 59.4 C45.6 53 47.4 47 48.4 40Z',[40,41,49,59],[42.4,58.6],0);
 T.tail=c=>haare(c,unter('M16.6 32.6 C10.6 32 5.6 36 3 42 C1.4 46 1.6 49.6 3 52 C6.4 49.6 10 45.6 12.4 42.4 C14.4 40 16.4 38.6 17.6 37.4Z',F.r,[['M16 32 C9 31 5 36 3 42 L6 42 C9 37 13 35 17 35Z',F.d,.8,.7],['M3 46 L2 53 L8 48Z',F.d,.7,.8],['M8 45 L16 38 L13 42Z',F.b,.5,.8]]),{box:[1,31,18,53],n:1500,l:2.6,w:.32,dir:(x,y)=>x>12?2.7:2.05,nach:(x,y)=>x*-1+y*-.4,fall:.05});
 T.body=c=>{haare(c,unter('M12.4 36 C14.6 30.6 20 28.4 27 28.6 C33 28.8 37 26.4 42 23.4 C47.6 22.4 52.6 27 52.4 33.4 C52.2 39.6 49.4 45.6 44.4 47.6 C40.6 48.6 36.6 47 32.6 45.6 C28.4 44.8 24.4 45.6 20 45 C14.4 43.6 11.4 40.6 12.4 36Z',F.r,[['M11 30 L28 26 L42 20 L52 25 L46 29 C36 33 26 33 12 36Z',F.d,.85,1.4],['M24 40 L36 36 L46 38 L46 50 L30 48Z',F.b,.6,1.8],['M46 34 C50 38 50 44 44 49 L41 46 C46 42 46 38 46 34Z',F.b,.75,1.1],['M15 35 C18 33 24 33 27 36 C27 41 22 44 17 43Z',F.h,.55,1.5]]),
   {box:[11,22,53,49],n:5200,l:(x,y)=>x>38?2.5:1.7,w:.32,dir:(x,y)=>x>40?(y>34?2:2.5):(y>40?2.5:2.95),nach:(x,y)=>x>38?-x*.4+y:-x+0,fall:.12});
  if(alt)for(const d of['M27 33 L33 39.6','M30 32 L35.4 38.4'])strich(c,d,'rgba(40,8,6,.9)',.85),strich(c,d,'#b98a80',.34)};
 T.head=c=>{// abgewandtes Ohr, Kopf, Halskrause, Schnauze
  haare(c,unter('M48.6 20.4 L48.4 11.6 L53.4 18.4Z',F.d,[]),{box:[48,11,54,21],n:160,l:.9,w:.22,dir:()=>-2});
  haare(c,unter('M39.6 29.6 C40 24 44 19.6 49 18.6 C53 17.8 56 19.6 57.4 22 C59.6 22.8 62 24 64 25.4 C64.8 26.6 64.4 28 63.2 28.6 C60.6 29.4 58.4 29.8 56.6 30.8 C54.6 33.6 51 36.4 46.6 37.4 C42.4 36.6 39.6 33.6 39.6 29.6Z',F.r,[['M42 22 L50 17 L57.6 21 L63 24.4 L58 25 L50 23 L43 28Z',F.d,.7,.9],['M50 29 L57 26.4 L63 27.4 L57 31 L50 37 L45 38Z',F.b,.95,.8],['M43 26 L49 24 L49 31 L43 33Z',F.h,.7,1]]),
   {box:[39,18,58,38],n:2300,l:(x,y)=>x<50?2.4:.9,w:.27,dir:(x,y)=>x<50?(y>30?2.1:2.8):2.9,nach:(x,y)=>-x,fall:.1});
  haare(c,unter('M44.8 21.6 C44.2 17.4 44.8 13 46.6 9.6 C49.6 12 51.6 15.4 52.2 19.4Z',F.r,[['M44 22 L46.4 9 L47.4 20Z',F.d,.8,.4]]),{box:[44,9,53,22],n:420,l:1,w:.22,dir:()=>-1.9});fleck(c,'M46.9 19.6 C46.4 16.6 46.6 14 47.4 12.4 C49.2 14.4 50.2 16.8 50.4 19Z','rgba(96,58,46,.75)',.25);
  // Maul mit Zähnen, Lefzen, Nase
  fleck(c,'M54.6 29.2 C57.4 28 60.4 27.6 63.2 27.6 L62.6 28.6 C60.6 31.4 57.6 32.6 55.2 31.8Z','#2a0c0a',.05);fleck(c,'M56.4 30.6 C58 29.8 59.8 29.6 61 29.8 L59 31.2Z','#8e3a34',.12);
  for(const[x,h]of[[56.6,1],[58,.9],[59.4,.9],[61.2,1.7],[62.4,.8]])fleck(c,`M${x-.42} ${28.4-(x-56)*.09} L${x+.42} ${28.3-(x-56)*.09} L${x+.1} ${28.4+h}Z`,'#efe6cc');for(const[x,h]of[[57.4,.8],[58.8,.8],[60.4,1.3]])fleck(c,`M${x-.35} ${31.6-(x-57)*.42} L${x+.35} ${31.4-(x-57)*.42} L${x} ${31.4-(x-57)*.42-h}Z`,'#e6dabb');
  strich(c,'M53.6 29.4 C56.4 28.2 60 27.6 63.6 27.4','rgba(10,6,5,.95)',.34);strich(c,'M54.4 31.8 C57.6 33 60.8 31.4 62.8 28.8',F.r,.8);strich(c,'M54.6 32.3 C57.8 33.5 61.2 31.8 63 29.1','rgba(10,6,5,.9)',.26);
  fleck(c,'M62 23.8 C63.6 23.6 65 24.6 64.8 26 C64 27 62.6 26.6 62 25.8Z','#0d0a0a');strich(c,'M62.8 24.3 l1 .3','rgba(255,240,220,.6)',.24,.05);
  for(const d of['M57.4 25.6 L60.4 25.2','M57 26.8 L60 26.4'])strich(c,d,'rgba(10,6,5,.5)',.28,.06);
  // Auge unter dunkler Braue
  fleck(c,'M51.6 24.4 C53 22.6 55.6 22.4 57 23.8 C55.8 25.8 53.2 26 51.6 24.4Z','rgba(8,5,4,.95)',.16);fleck(c,'M53 24.3 C54 23.2 55.6 23.2 56.4 23.9 C55.4 25 54 25.1 53 24.3Z',F.auge);fleck(c,'M54.5 23.5 a.55 .62 0 1 0 .7 .1Z','#120a06');strich(c,'M55.3 23.6 l.1 .1','#fff',.26);strich(c,'M51.4 23.2 C53 21.6 55.4 21.8 57.2 23.2',F.d,.7,.08);
  if(alt){strich(c,'M52 19.8 L55 28','rgba(40,8,6,.9)',.7);strich(c,'M52 19.8 L55 28','#b98a80',.26)}};
 for(const k of['ln1','ln2']){const f=T[k];T[k]=c=>{f(c);ansatz(c,39,46.5)}}
 return T}
/** Schuppenhaut: Reihen kleiner Schuppen mit Lichtkante, Farbe aus der Untermalung. */
function schuppen(c,[t,p],box,s=1.15){const D=t.getContext('2d',{willReadFrequently:true}).getImageData(0,0,N,N).data;c.drawImage(t,0,0);c.save();c.clip(p);let z=0;for(let y=box[1];y<box[3];y+=s*.62,z++)for(let x=box[0]+(z%2)*s/2;x<box[2];x+=s){const X=(x+rr(-.12,.12))*Z,Y=(y+rr(-.1,.1))*Z,k=((Y|0)*N+(X|0))*4;if(D[k+3]<200)continue;const v=rr(.75,1.3),r=s*Z*.56,f=m=>`rgb(${[0,1,2].map(j=>Math.min(255,D[k+j]*m)|0)})`;
  c.fillStyle=f(v);c.beginPath();c.ellipse(X,Y,r,r*.74,0,0,7);c.fill();c.lineWidth=.16*Z;c.strokeStyle='rgba(8,8,4,.6)';c.stroke();c.strokeStyle=f(v*1.7);c.lineWidth=.13*Z;c.beginPath();c.ellipse(X,Y,r*.7,r*.45,0,-2.4,-.5);c.stroke()}c.restore()}
function echseTeile(){const T={},r='#4d5b34',d='#232b1a',b='#b0a672',h='#7d8c4a';
 const bein=(p,box,x,dunkel)=>c=>{schuppen(c,unter(p,dunkel?d:r,dunkel?[]:[[p,h,.35,1.4]],{v:.7}),box,.8);for(const i of[-1.6,-.2,1.2,2.6]){strich(c,`M${x+i*.8} 57 L${x+i} 58.6`,dunkel?d:r,.95);strich(c,`M${x+i} 58.6 l.7 .8`,'#d8ccb0',.42)}};
 T.lf1=bein('M15 45 C11.6 48 11 52 11.4 57.6 L15.4 57.8 C16 53.6 18 51 21 48.6Z',[10,44,22,58],13,1);T.lf2=bein('M39 46 C39 50 39.4 54 39.6 57.6 L43.4 57.8 C43.8 54 45 50.6 46.6 47Z',[38,45,47,58],41.2,1);
 T.ln1=bein('M17 47 C14.4 50.6 15.6 54 16.4 57.8 L20.8 58 C21.4 54.6 24 52 26.6 48.6Z',[14,46,27,58],18.4,0);T.ln2=bein('M43.6 47 C44.8 51 45.2 54.4 45.2 57.8 L49.6 58 C50.4 54 51.4 51 51.6 46.4Z',[43,46,52,58],47.2,0);
 T.body=c=>{for(let i=0;i<13;i++){const x=9+i*3.1,y=i<3?48.6-i*1.9:i<8?43.4-(i-3)*.7:40.6+(i-8)*.25,e=i<2?2:i>10?2.2:3.6;teil(c,`M${x-1.5} ${y+1.6} L${x-.9} ${y-e} L${x+1.7} ${y+1.4}Z`,i%2?'#7c3520':'#99472a',{v:.35})}
  const p='M1.6 54 C6 52.6 9.6 49.6 13.6 46.6 C19 42.6 25 40.4 32 40.2 C38 40 43 40.6 46.6 41.6 C49.4 38.6 53 37 57 37.8 C60 38.6 63 40.6 65 43.2 C65.4 45 64.4 46.2 62.4 46.8 L56.4 48.4 C53 51.4 48 53 43 53.4 C36 54.2 28 54.2 22 53.2 C16.6 52.4 12 53 7.4 55 C5 55.8 2.6 55.4 1.6 54Z';
  schuppen(c,unter(p,r,[['M4 52 L20 40 L46 38 L58 36 L60 39 L46 43 L20 45Z',d,.75,1.1],['M12 52 L30 49 L48 48 L58 46 L64 46 L50 55 L20 56Z',b,.85,1],['M20 47 L46 45 L46 47 L20 50Z',h,.8,.9]]),[1,36,65,56],1.15);
  fleck(c,'M54.6 45.6 C58 45 61.6 44.4 65 43.6 L64 45.6 L57 48Z','#2a0c0a',.08);for(let i=0;i<8;i++)fleck(c,`M${55.6+i*1.15} ${45.5-i*.2} l.7 -.1 l-.3 ${i===6?1.7:1.1}Z`,'#efe6cc');strich(c,'M53.4 45.8 C57 45.2 61.4 44.4 65 43.4','rgba(8,6,4,.95)',.32);
  strich(c,'M63 41.6 l.5 .3','#0a0806',.5);fleck(c,'M55 41.2 C56 39.6 58.6 39.6 59.6 41 C58.4 42.6 56.2 42.6 55 41.2Z','#0b0a06',.1);fleck(c,'M55.9 41.1 C56.6 40.2 58.2 40.2 58.8 41 C58 41.9 56.6 41.9 55.9 41.1Z','#f0c62e');strich(c,'M57.4 40.4 v1.2','#120a06',.36);strich(c,'M54.6 40.2 C56 38.6 58.6 38.6 60 40.2',d,.8,.06)};
 for(const k of['ln1','ln2']){const f=T[k];T[k]=c=>{f(c);ansatz(c,46.4,50)}}
 return T}
