'use strict';
/* Sold und Stahl – Gemalte Söldner (Teil 322, Reihenfolge zählt: nach js/28, 70, 71 und 321)
   Die Kampffigur trägt das Gesicht ihres Porträts. Kopf und Rumpf stammen aus den gemalten Porträts,
   Arme, Beine, Umhang, Waffen und Schilde sind im selben Ölstil gemalt (dev/figuren/, Atlas figuren/koerper.webp).
   Ausrüstung, Laufbahn, Rang und die eigene Geschichte (Narben, Augenklappe, Trophäen) bleiben an der Figur sichtbar.
   Aufbau: 1) Laden  2) Wer ist das? (Gesicht, Farben)  3) Teile malen  4) Ganze Figur  5) Gelenke (js/71)
   Maße: 64er-Fläche wie js/28, Teile mit 10 Pixeln je Einheit. Tiere bleiben bei js/28.
   Fehlt ein Bild (noch nicht geladen), zeichnet das Spiel wie bisher die alte Figur. */
const GF={an:true,ppu:13,kopfMass:1.36,hell:1.16,ordner:'figuren/',atlas:null,kopf:{},teil:{},ganz:{},url:{},n:0};
/** Gelenkpunkte des gemalten Körpers (64er-Fläche), Bedeutung wie in js/71. */
const GF_J={hip:[33,38],hueL:[28.6,42],fusL:[25.4,59.6],hueR:[37.6,42],fusR:[40.6,59.6],knL:[27,50.4],knR:[40,50.4],knoL:[25.4,57.2],knoR:[40.5,57.2],hals:[33.6,21.4],umh:[33,21],schB:[20,25.6],off:[20.4,37.6],griff:[21.4,42.4],schF:[44,24.4],ellF:[46,33.2],handF:[53,35.6]};
/* Rüstungsbild -> [Rumpf, Bauch, Ärmel, Unterarm, Handschuh, Beine, Schoß aus Tuch] */
const GF_RUEST={kleidung:['kleidung','kleidung','hemd','hemd','leder','stoff',1],wams:['wams','wams','stoff','leder','leder','stoff',1],gambeson:['gambeson','gambeson','stepp','stepp','leder','stoff',0],leder:['leder','leder','leder','stoff','leder','leder',0],
  kette:['kette','kette','kette','kette','leder','leder',0],schuppe:['schuppe','schuppe','fell','leder','metall','leder',0],lamelle:['lamelle','lamelle','kette','kette','metall','leder',0],platte:['platte','platte','kette','kette','metall','metall',0],ritter:['platte','ritter','platte','platte','metall','metall',1],fell:['fell','fell','fell','leder','leder','fell',0]};
/* Auge im Kopfbild, gemessen vom Kinn (Anteil der Höhe Scheitel bis Kinn): für Augenklappe und Narben */
const GF_AUGE={'mensch-01':[-.14,.35],'mensch-08':[-.16,.42],'mensch-09':[-.14,.42],'zwerg-03':[-.12,.45],'zwerg-05':[-.29,.36],'untot-01':[-.12,.4],'untot-02':[-.12,.42]};

/* ---------- 1) Laden ---------- */
function gfBild(src){const im=new Image();im.decoding='async';im.onload=()=>{im.fertig=true;GF.n++};im.onerror=()=>{im.kaputt=true;errLog('figuren','Bild fehlt: '+src,'gfBild')};im.src=src;return im}
function gfAtlas(){if(!GF.atlas)GF.atlas=gfBild(GF.ordner+'koerper.webp');return GF.atlas.fertig?GF.atlas:null}
function gfKopf(k){if(!GF_MASS.kopf[k])return null;const im=GF.kopf[k]||(GF.kopf[k]=gfBild(GF.ordner+'kopf-'+k+'.webp'));return im.fertig?im:null}

/* ---------- 2) Wer ist das? ---------- */
const gfRasse=o=>{const r=o.race||(o.foe&&FOES[o.foe]&&FOES[o.foe].race)||'mensch';return r==='echse'?'drache':r};
const gfZahl=s=>{let h=7;for(const c of String(s))h=Math.imul(h^c.charCodeAt(0),2654435761)>>>0;return(h^h>>>15)>>>0};
/** portOf legt das Gesicht eines eigenen Söldners beim ersten Aufruf fest, darum hier vorweg für alle.
    Gesichter für einen Feind: nie das eines eigenen Söldners; wer Platte trägt, trägt möglichst auch einen Helm. */
const GF_BEHELMT=/mensch-0[1589]|zwerg-0[35]|untot-0[12]|elf-02|goblin/;
function gfFremd(L,o){const own=new Set((typeof S!=='undefined'&&S&&S.roster||[]).map(m=>{portOf(m);return m.portrait}));let F=L.filter(k=>!own.has(k));if(!F.length)F=L;if(/platte|ritter|kette/.test(lookA(o.armor))){const H=F.filter(k=>GF_BEHELMT.test(k));if(H.length)F=H}return F}
/** Porträt-Schlüssel der Figur: eigene Leute aus dem Spielstand, Feinde fest nach Name, nie mit dem Gesicht eines eigenen Söldners. */
function gfGesicht(o){if(o.pt&&GF_MASS.kopf[o.pt])return o.pt;const r=gfRasse(o);let L=Object.keys(GF_MASS.kopf).filter(k=>PORTRAITS[k]&&PORTRAITS[k].race===r);if(!L.length)L=Object.keys(GF_MASS.kopf).filter(k=>k.startsWith('mensch'));
  if(o.apron)return'mensch-03';
  if(o.side==='e')L=gfFremd(L,o);
  return L[gfZahl((o.look==null?'':o.look)+'|'+(o.foe||''))%L.length]}
const figOf__322_vor=figOf;
/** Schicht 322: Porträt und sichtbare Geschichte an die Figur hängen. */
function figOf__322(m,side){const o=figOf__322_vor.apply(this,arguments);try{if(o&&m){const p=portOf(m);if(p)o.pt=p.src.replace(/^.*\/|\.webp$/g,'');const inj=m.injuries||[];
    o.narben=(inj.some(i=>i.id==='narben')?2:0)+(inj.some(i=>i.id==='ohr')?1:0)+((m.kills||0)>=40?1:0);o.troph=(m.kills||0)>=60?2:(m.kills||0)>=20?1:0}}catch(e){errLog('figuren',String(e),'figOf')}return o}
figOf=figOf__322;
/** Alles, was das Aussehen bestimmt. null = Tier oder noch nicht geladen. */
function gfArt(o){if(!GF.an||!o)return null;const w=lookW(o.weapon);if(w==='biss'||o.foe==='sumpfschleicher'||o.foe==='rudelfuehrer'||o.foe==='wolf')return null;
  const a=gfAtlas(),pt=gfGesicht(o),ko=gfKopf(pt);if(!a||!ko)return null;
  const J=o.side==='p'&&JOBS[o.job]||null,g=o.side==='e'?foeGrp(o):'',rk=o.side==='e'?foeRank(o):0,la=lookA(o.armor);
  const farbe=o.side==='e'?foeCol(o):o.col||(J&&(JOBCOL[o.job]||J.col))||'#6a5a40';
  return{o,w,pt,ko,J,g,rk,farbe,R:GF_RUEST[la]||GF_RUEST.platte,deco:J&&J.deco||'',t3:!!(J&&J.tier===3),stufe:o.rk47||0}}

/* ---------- 3) Teile malen ---------- */
/** Leinwand über die ganze Figurfläche plus Rand (Waffen ragen heraus). */
const GF_R=[-14,-16,92,82];
const GF_LW=[];
/** Arbeitsfläche i (wird wiederverwendet: neue große Leinwände je Teil würden am iPhone den Speicher füllen). */
function gfLeinwand(i=0){let c=GF_LW[i];if(!c){c=GF_LW[i]=document.createElement('canvas');c.width=GF_R[2]*GF.ppu;c.height=GF_R[3]*GF.ppu}const g=c.getContext('2d');g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';g.clearRect(0,0,c.width,c.height);g.imageSmoothingQuality='high';g.scale(GF.ppu,GF.ppu);g.translate(-GF_R[0],-GF_R[1]);return[c,g]}
let GF_HILF=null;
/** Atlas-Teil zeichnen, wahlweise eingefärbt (Tuch ist hellgrau gemalt und wird mit der Farbe multipliziert). */
function gfLeg(g,n,farbe){const t=GF_MASS.teile[n];if(!t)return;const[X,Y,w,h,x,y]=t;if(!farbe){g.drawImage(GF.atlas,X,Y,w,h,x/10,y/10,w/10,h/10);return}
  const c=GF_HILF||(GF_HILF=document.createElement('canvas'));c.width=w;c.height=h;const q=c.getContext('2d');q.drawImage(GF.atlas,X,Y,w,h,0,0,w,h);q.globalCompositeOperation='multiply';q.fillStyle=farbe;q.fillRect(0,0,w,h);q.globalCompositeOperation='destination-in';q.drawImage(GF.atlas,X,Y,w,h,0,0,w,h);q.globalCompositeOperation='source-over';g.drawImage(c,x/10,y/10,w/10,h/10)}
/** Farbe für Tuch: aufgehellt, damit sie nach dem Multiplizieren kräftig bleibt. */
const gfTuch=(f,d)=>shade(f,d==null?.1:d);
const gfStrich=(g,d,f,b)=>{g.lineCap='round';g.lineJoin='round';g.strokeStyle=f;g.lineWidth=b;g.stroke(new Path2D(d))};
const gfGold=(g,d,b)=>{gfStrich(g,d,'rgba(26,14,6,.85)',b+.5);gfStrich(g,d,'#b98a34',b);gfStrich(g,d,'rgba(255,232,170,.6)',b*.35)};
function gfBlut(g,x,y,r,z){let s=z;const R=()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296};for(let i=0;i<9;i++){const a=R()*6.28,d=R()*r,k=r*(.12+R()*.3);g.fillStyle=`rgba(${88+R()*46|0},${8+R()*8|0},8,${.45+R()*.35})`;g.beginPath();g.ellipse(x+Math.cos(a)*d,y+Math.sin(a)*d*.8,k,k*(.5+R()*.6),a,0,7);g.fill()}
  gfStrich(g,`M${x} ${y} q${.3*r} ${r*.8} ${.1*r} ${r*(1.2+R())}`,'rgba(96,10,8,.7)',r*.16)}
/** Kopf mit allem, was die eigene Geschichte zeigt. */
function gfMalKopf(g,A){const o=A.o,[kx,ky,kh,w,h]=GF_MASS.kopf[A.pt],s=(.5*.078+.5*(14/kh))*GF.kopfMass,[nx,ny]=[34.3,21.4];
  const X=x=>nx+x*kh*s,Y=y=>ny-y*kh*s; // Punkte im Gesicht: Anteile der Kopfhöhe, vom Kinn aus
  g.drawImage(A.ko,nx-kx*s,ny-ky*s,w*s,h*s);
  const nur=f=>{g.save();g.globalCompositeOperation='source-atop';f();g.restore()};
  {const au=GF_AUGE[A.pt]||[-.14,.49];
    nur(()=>{for(let i=0;i<(o.narben||0);i++){const d=[`M${X(au[0]-.07)} ${Y(au[1]+.17)} L${X(au[0]+.05)} ${Y(au[1]-.17)}`,`M${X(au[0]-.12)} ${Y(au[1]-.2)} L${X(au[0]+.06)} ${Y(au[1]-.34)}`,`M${X(au[0]+.3)} ${Y(au[1]+.26)} L${X(au[0]+.2)} ${Y(au[1]+.1)}`][i%3];gfStrich(g,d,'rgba(70,16,10,.6)',.5);gfStrich(g,d,'rgba(226,150,124,.7)',.2)}
      if((o.worn||0)>=2)gfBlut(g,X(au[0]-.12),Y(au[1]+.2),2,gfZahl(A.pt))});
    if(o.patch){nur(()=>gfStrich(g,`M${X(au[0]-.7)} ${Y(au[1]-.02)} L${X(au[0])} ${Y(au[1]+.06)} L${X(au[0]+.55)} ${Y(au[1]+.36)}`,'#120b07',.55));g.fillStyle='#17100b';g.beginPath();g.ellipse(X(au[0]),Y(au[1]),1.6,1.45,.1,0,7);g.fill();gfStrich(g,`M${X(au[0])-1} ${Y(au[1])-.7} q1 -.6 1.8 0`,'rgba(190,150,110,.45)',.2)}
    if(o.bandage)nur(()=>{for(const[y,b]of[[.72,1.5],[.8,1.4],[.76,1.3]])gfStrich(g,`M${X(-.8)} ${Y(y-.04)} Q${X(0)} ${Y(y-.1)} ${X(.6)} ${Y(y+.04)}`,'rgba(40,28,20,.5)',b+.3),gfStrich(g,`M${X(-.8)} ${Y(y-.04)} Q${X(0)} ${Y(y-.1)} ${X(.6)} ${Y(y+.04)}`,'#cbbfa6',b);gfBlut(g,X(-.1),Y(.78),.9,5)});
  }
  const oben=n=>{g.save();const k=kh*s/15;g.translate(nx-1.6,ny-kh*s+(n==='busch'?2.2:0));g.scale(k*(n==='busch'?.72:.92),k*(n==='busch'?.72:.92));g.translate(-32.6,-(n==='busch'?24:n==='krone'?28.6:26));gfLeg(g,n,n==='busch'?gfTuch(A.deco==='plume'?A.farbe:o.side==='p'?'#d9a63c':'#b8402a'):null);g.restore()};
  if(A.t3||A.deco==='crown')oben('krone');else if(A.deco==='horns'&&!/drache|pardel/.test(A.pt))oben('hoerner');else if((A.deco==='plume'||A.stufe>=4||(A.rk===2&&!/nord|zwerg/.test(A.g)))&&/mensch-0[189]|zwerg-0[35]|elf-02|goblin|untot-0[12]/.test(A.pt))oben('busch');
  if(o.scarf)gfLeg(g,'schal',gfTuch(o.scarf,0))}
/** Malt ein Teil auf g. Namen wie die Marken in js/28. */
const GF_MAL={
  ban(g,A){if(A.deco==='banner'||A.rk===2){g.save();g.translate(-1,1);gfLeg(g,'banner',gfTuch(A.farbe));g.restore()}},
  cape(g,A){if(A.o.side==='e')return gfLeg(g,'umhang-feind',gfTuch(A.farbe,0));gfLeg(g,'umhang',gfTuch(A.farbe));if(A.stufe>=3){g.save();g.globalCompositeOperation='source-atop';gfGold(g,'M9 55.6 C14 54.6 18 56.8 21 54.8 C24 57 26.6 53.6 29 55.2 C31.4 52.8 34 55 36.2 52.6 C38.4 53.8 39.8 50.8 42.6 52.6',1.1);g.restore()}},
  legL(g,A){gfLeg(g,'bein-'+A.R[5]+'-h')},schL(g,A){gfLeg(g,'schien-'+A.R[5]+'-h')},
  legR(g,A){gfLeg(g,'bein-'+A.R[5]+'-v')},schR(g,A){gfLeg(g,'schien-'+A.R[5]+'-v')},
  fuL(g){gfLeg(g,'stiefel-h')},fuR(g){gfLeg(g,'stiefel-v')},
  armB(g,A){gfLeg(g,'armS-'+A.R[2]+'-'+A.R[4])},
  body(g,A){const o=A.o,f=gfTuch(A.farbe),tab=A.R===GF_RUEST.ritter||A.deco==='tabard'||/heer|ritter|schwarz/.test(A.g);
    if(/bogen/.test(A.w))gfLeg(g,'koecher');gfLeg(g,'bauch-'+A.R[1]);if(A.R[6])gfLeg(g,'schoss-tuch',f);else if(!tab)gfLeg(g,'lende',f);
    gfLeg(g,'rumpf-'+A.R[0]);if(tab){gfLeg(g,'wappenrock',f);gfGold(g,A.g==='heer'?'M34.4 27.6 L36.6 30.8 L34.4 34 L32.2 30.8Z':'M34.4 27.4 V34.4 M31.8 30 H37',.75)}gfLeg(g,'guertel');
    // Schatten unter dem Kinn: der Kopf sitzt im Kragen statt davor
    {g.save();g.globalCompositeOperation='source-atop';g.translate(34.2,22.6);g.scale(1,.62);const q=g.createRadialGradient(0,0,1,0,0,8.6);q.addColorStop(0,'rgba(10,5,3,.86)');q.addColorStop(.55,'rgba(10,5,3,.5)');q.addColorStop(1,'rgba(10,5,3,0)');g.fillStyle=q;g.fillRect(-9,-9,18,18);g.restore()}
    if(A.deco==='sash')gfLeg(g,'schaerpe',f);if(A.deco==='scarf')gfLeg(g,'schal',f);if(A.deco==='pauld')gfLeg(g,'schulter',gfTuch(A.farbe,.1));
    if(o.apron)gfLeg(g,'wappenrock',gfTuch(o.apron,0));
    if((o.troph||0)>=1)gfLeg(g,'schaedel');if((o.troph||0)>=2&&!tab)gfLeg(g,'zaehne');
    g.save();g.globalCompositeOperation='source-atop';
    if((o.aq||0)>=1)gfGold(g,'M24.8 35 C29 36.2 37.6 36.2 41.8 35',.5);if((o.aq||0)>=2)gfGold(g,'M23.6 44.6 C30 47 38 46.6 45 44.4',.55);
    if(o.bandage)for(const y of[0,1.7])gfStrich(g,`M22 ${25+y} L43 ${33+y}`,'rgba(40,28,20,.5)',1.9),gfStrich(g,`M22 ${25+y} L43 ${33+y}`,'#cbbfa6',1.5);
    if((o.worn||0)>=1)gfBlut(g,38.6,31,2.2,gfZahl(A.pt+'b'));if((o.worn||0)>=2){gfBlut(g,27.6,29,2.8,gfZahl(A.pt+'c'));gfBlut(g,36,43,2.2,gfZahl(A.pt+'d'))}g.restore()},
  head:gfMalKopf,
  offh(g,A){if(/schild/.test(A.w)){const k=A.w;g.save();g.translate(3.4,.8);gfLeg(g,'feld-'+k,A.o.side==='e'?gfTuch(A.farbe,.1):null);
      if(A.o.side==='p'&&A.o.cv&&typeof crestImg==='function'){const im=crestImg(),t=GF_MASS.teile['feld-'+k];if(im&&im.complete&&im.naturalWidth){const[c,q]=gfLeinwand(1);q.drawImage(im,t[4]/10-.6,t[5]/10-.4,t[2]/10+1.2,t[3]/10+.8);q.globalCompositeOperation='destination-in';gfLeg(q,'feld-'+k);g.globalCompositeOperation='multiply';g.drawImage(c,...GF_R);g.globalCompositeOperation='source-over'}else A.offen=1}
      else if(A.o.side==='p'){gfLeg(g,'feld-'+k,gfTuch('#7a2418',.1));const t=GF_MASS.teile['feld-'+k],x=(t[4]+t[2]/2)/10,y=t[5]/10,h=t[3]/10;gfGold(g,`M${x} ${y+2.4} V${y+h-3} M${x-t[2]/20+1.8} ${y+h*.34} H${x+t[2]/20-1.8}`,1)}
      gfLeg(g,'rand-'+k);g.restore()}else if(/bogen/.test(A.w))gfLeg(g,'w-'+A.w)},
  armU(g,A){if(A.o.sling)gfStrich(g,'M36 22 L47 34','#cbbfa6',1.4);gfLeg(g,'armO-'+A.R[2])},
  armF(g,A){gfLeg(g,'armU-'+A.R[3]+'-'+A.R[4])},
  weap(g,A){const o=A.o,[hx,hy]=GF_J.handF,w=o.ladle?'kelle':A.w;if(!/bogen/.test(A.w)&&GF_MASS.teile['w-'+w]){g.save();g.translate(hx,hy);if(w!=='armbrust'&&w!=='schleuder')g.rotate(.18);
      const L=WEAPONS[o.weapon]&&WEAPONS[o.weapon].legendary,tp=F3WTIP[w];
      if(L&&tp){const l=Math.hypot(tp[0]-F3H[0],tp[1]-F3H[1])*.8,q=g.createRadialGradient(0,-l,0,0,-l,l*.55);q.addColorStop(0,'rgba(255,206,110,.75)');q.addColorStop(1,'rgba(255,150,50,0)');g.fillStyle=q;g.fillRect(-l,-l*2,l*2,l*2)}
      g.translate(-32,-44);gfLeg(g,'w-'+w);
      if((o.wq||0)>=2){g.globalCompositeOperation='source-atop';g.globalAlpha=.28;g.fillStyle='#ffd27a';g.fillRect(20,0,30,38);g.globalAlpha=1;g.globalCompositeOperation='source-over'}
      g.restore()}
    gfLeg(g,'faust-'+A.R[4])}
};
/* Was ein Teil vom Aussehen braucht: gleiche Antwort = gleiches Bild, auch über Figuren hinweg */
const GF_KEY={ban:A=>(A.deco==='banner'||A.rk===2)&&A.farbe,cape:A=>A.farbe+A.o.side+(A.stufe>=3),legL:A=>A.R[5],legR:A=>A.R[5],schL:A=>A.R[5],schR:A=>A.R[5],fuL:()=>'stiefel',fuR:()=>'stiefel',armB:A=>A.R[2]+A.R[4],
  body:A=>[A.pt,A.farbe,A.R[1],A.deco,A.g,/bogen/.test(A.w),A.o.apron,A.o.troph,A.o.aq,A.o.bandage?1:0,A.o.worn].join(),head:A=>[A.pt,A.farbe,A.deco,A.t3,A.stufe>=4,A.rk,A.o.narben,A.o.patch?1:0,A.o.bandage?1:0,A.o.worn>=2,A.o.scarf].join(),
  offh:A=>/schild|bogen/.test(A.w)&&[A.w,A.o.side,A.o.side==='e'?A.farbe:A.o.cv].join(),armU:A=>A.R[2]+(A.o.sling?1:0),armF:A=>A.R[3]+A.R[4],weap:A=>[A.w,A.R[4],A.o.ladle,A.o.wq,A.o.weapon].join()};
/** Ein fertiges Teil {c,bb} (zugeschnitten, mit dunklem Saum) oder null. */
function gfTeil(n,A){const e=GF_KEY[n](A);if(!e)return null;const k=n+'|'+e;if(k in GF.teil)return GF.teil[k];
  const[c,g]=gfLeinwand();A.offen=0;GF_MAL[n](g,A);const P=GF.ppu,W=c.width,H=c.height,st=6;
  // Zuschneiden über eine kleine Kopie (schnell genug für das Handy)
  const m=document.createElement('canvas');m.width=Math.ceil(W/st);m.height=Math.ceil(H/st);const q=m.getContext('2d',{willReadFrequently:true});q.imageSmoothingQuality='low';q.drawImage(c,0,0,m.width,m.height);const d=q.getImageData(0,0,m.width,m.height).data;let x0=1e9,y0=1e9,x1=-1,y1=-1;
  for(let y=0;y<m.height;y++)for(let x=0;x<m.width;x++)if(d[(y*m.width+x)*4+3]>2){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}
  if(x1<0)return A.offen?null:GF.teil[k]=null;x0=Math.max(0,x0*st-10);y0=Math.max(0,y0*st-10);const w=Math.min(W,(x1+1)*st+10)-x0,h=Math.min(H,(y1+1)*st+10)-y0;
  const z=document.createElement('canvas');z.width=w;z.height=h;const f=z.getContext('2d');
  // Dunkler Saum: hebt die Figur auf Schnee wie auf Wiese ab
  for(const[a,b]of[[-3,0],[3,0],[0,-3],[0,3],[-2,-2],[2,-2],[-2,2],[2,2]])f.drawImage(c,x0,y0,w,h,a,b,w,h);f.globalCompositeOperation='source-in';f.fillStyle='rgba(14,8,5,.62)';f.fillRect(0,0,w,h);f.globalCompositeOperation='source-over';f.drawImage(c,x0,y0,w,h,0,0,w,h);
  // Etwas heller als die Porträts, damit Figuren auf dunklem Boden tragen
  if(GF.hell>1){f.globalCompositeOperation='lighter';f.globalAlpha=GF.hell-1;f.drawImage(c,x0,y0,w,h,0,0,w,h);f.globalAlpha=1;f.globalCompositeOperation='source-over'}
  const r={c:z,bb:[x0/P+GF_R[0],y0/P+GF_R[1],w/P,h/P]};if(!A.offen)GF.teil[k]=r;return r}
const GF_FOLGE=['ban','cape','armU','legL','schL','fuL','legR','schR','fuR','armB','body','offh','head','armF','weap'];
/** Rasse streckt oder staucht um den Fußpunkt (wie raceTransform, js/32), etwas milder, damit Gesichter nicht verzerren. */
const gfMass=r=>{const q=RACE[r]||{},m=v=>1+((v||1)-1)*.8;return[m(q.sx),m(q.sy)]};

/* Tiere: fertig gemalte Teile, Zeichenfolge wie in js/71 */
const GF_TIER=['tail','lf1','lf2','body','ln1','ln2','head'];
/** Tierart im Atlas (wolf, alt = Rudelführer, echse) oder ''. */
const gfTierArt=o=>!GF.an||!o||!gfAtlas()?'':o.foe==='sumpfschleicher'?'echse':o.foe==='rudelfuehrer'?'alt':lookW(o.weapon)==='biss'?'wolf':'';
/** Gemaltes Tierteil {c,bb} oder null. */
function gfTierTeil(a,n){const t=GF_MASS.teile['t-'+a+'-'+n];if(!t)return null;const k='t-'+a+'-'+n;if(GF.teil[k])return GF.teil[k];const[X,Y,w,h,x,y]=t,c=document.createElement('canvas');c.width=w+4;c.height=h+4;const g=c.getContext('2d'),l=()=>g.drawImage(GF.atlas,X,Y,w,h,2,2,w,h);
  l();g.globalCompositeOperation='lighter';g.globalAlpha=GF.hell-1;l();return GF.teil[k]={c,bb:[(x-2)/10,(y-2)/10,c.width/10,c.height/10]}}

/* ---------- 4) Ganze Figur ---------- */
/** Standbild der Figur, 64 x 64 Einheiten, oder null. */
function gfGanz(o,bare){const tier=gfTierArt(o);if(tier){const k='tier|'+tier+(bare?1:0);if(GF.ganz[k])return GF.ganz[k];const c=document.createElement('canvas');c.width=c.height=64*GF.ppu;const g=c.getContext('2d');g.imageSmoothingQuality='high';g.scale(GF.ppu,GF.ppu);
    if(bare){g.fillStyle='rgba(0,0,0,.42)';g.beginPath();g.ellipse(32,60.4,21,2.6,0,0,7);g.fill()}g.translate(32,61);g.scale(.94,.94);g.translate(-33.4,-61);for(const n of GF_TIER){const T=gfTierTeil(tier,n);if(T)g.drawImage(T.c,...T.bb)}c.gf=k;return GF.ganz[k]=c}
  const A=gfArt(o);if(!A)return null;const k=GF_FOLGE.map(n=>GF_KEY[n](A)).join('/')+(o.race||'')+(bare?1:0);if(GF.ganz[k])return GF.ganz[k];
  const c=document.createElement('canvas');c.width=c.height=64*GF.ppu;const g=c.getContext('2d');g.imageSmoothingQuality='high';g.scale(GF.ppu,GF.ppu);
  if(bare){g.fillStyle='rgba(0,0,0,.42)';g.beginPath();g.ellipse(30.2,61,14,2.6,0,0,7);g.fill()}
  const[sx,sy]=gfMass(o.race);g.translate(29.6,62);g.scale(sx*.91,sy*.91);g.translate(-33.5,-62);let offen=0;
  for(const n of GF_FOLGE){const T=gfTeil(n,A);if(A.offen)offen=1;if(T)g.drawImage(T.c,...T.bb)}
  if(/bogen/.test(A.w))gfStrich(g,A.w==='langbogen'?'M20.2 3 L20.2 59':'M20.6 8.6 L20.6 52','rgba(236,228,206,.9)',.35);
  c.gf=k;if(!offen)GF.ganz[k]=c;return c}
const figBmp__322_vor=figBmp;
/** Schicht 322: Kampf- und Kartenfiguren aus dem gemalten Satz; Größe und Effekt wie in js/70. */
function figBmp__322(o,bare,size,fx,grade){const s=gfGanz(o,bare);if(!s)return figBmp__322_vor.apply(this,arguments);
  const px=Math.max(32,Math.min(832,Math.ceil(size*battleDPR()/16)*16)),m=s.gr||(s.gr={}),k=px+(fx||'');if(m[k])return m[k];
  const c=document.createElement('canvas');c.width=c.height=px;const g=c.getContext('2d');g.imageSmoothingQuality='high';
  if(CFILT&&fx)g.filter=fx==='flash'?'brightness(2.2) saturate(.4)':'grayscale(.6) brightness(.6)';g.drawImage(s,0,0,px,px);return m[k]=c}
figBmp=figBmp__322;
const figureSVG__322_vor=figureSVG;
/** Schicht 322: Figuren in Menüs. Liefert weiter SVG-Text, darin die gemalte Figur als Bild. */
function figureSVG__322(o,bare){try{const s=gfGanz(o,bare);if(s){let u=GF.url[s.gf];if(!u){const c=document.createElement('canvas');c.width=c.height=384;const g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(s,0,0,384,384);u=c.toDataURL('image/webp',.86);if(s===GF.ganz[s.gf])GF.url[s.gf]=u}
    return`<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><image width="64" height="64" href="${u}"/></svg>`}}catch(e){errLog('figuren',String(e),'figureSVG')}
  return figureSVG__322_vor.apply(this,arguments)}
figureSVG=figureSVG__322;

/* Atlas sofort, die Köpfe der eigenen Leute kurz danach laden: im ersten Kampf ist alles da */
gfAtlas();setTimeout(()=>{try{for(const m of S&&S.roster||[]){const p=portOf(m);if(p)gfKopf(p.src.replace(/^.*\/|\.webp$/g,''))}}catch(e){errLog('figuren',String(e),'vorladen')}},900);

/* Gemalte Waffe neben dem Gefallenen (js/70 zeichnete dort die alte) */
if(typeof droppedImg==='function'){const droppedImg__322_vor=droppedImg;droppedImg=function(k){const t=GF_MASS.teile['w-'+k];if(!GF.an||!t||!gfAtlas())return droppedImg__322_vor.apply(this,arguments);let c=GF.teil['liegt|'+k];
  if(!c){c=document.createElement('canvas');c.width=c.height=640;const g=c.getContext('2d');g.scale(10,10);g.translate(F3H[0]-32,F3H[1]-44);gfLeg(g,'w-'+k);c.complete=true;c.naturalWidth=640;GF.teil['liegt|'+k]=c}return c}}
