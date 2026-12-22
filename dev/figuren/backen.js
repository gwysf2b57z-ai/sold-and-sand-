/** Backt alle Körperteile in einen Atlas. Name -> [x,y,w,h,ox,oy] (Pixel, 10 je Figur-Einheit). */
function alleTeile(M){const T={};const add=(n,f)=>{const c=mk();f(c.getContext('2d',{willReadFrequently:true}));T[n]=c};const rumpf=(g,a)=>{const ra=a==='ritter'?'platte':a,r=M.rumpf[ra],s=.64,t=mk(),q=t.getContext('2d');q.imageSmoothingQuality='high';q.drawImage(IMG['rumpf-'+ra],335-r[0]*s,198-r[1]*s,r[2]*s,r[3]*s);
  // Gemalten Brustausschnitt auf runde Schultern und Taille bringen (die Porträts enden am Bildrand gerade)
  const form=(d,w)=>{q.save();q.globalCompositeOperation='destination-in';q.filter=`blur(${w*Z}px)`;q.fill(P(d));q.restore()};
  // Abgewandte Schulter: die gemalte vordere gespiegelt, kleiner und dunkler. Sie deckt den Ansatz des Waffenarms.
  const k=mk(),u=k.getContext('2d');u.drawImage(t,0,0);u.globalCompositeOperation='destination-in';u.filter=`blur(${.45*Z}px)`;u.fill(P('M20.6 18.6 C17.6 20.4 15.6 24 15.4 28.4 C16 31.4 18.6 32.4 21.6 31.8 C24.6 31 26.4 28 26.6 24 C26 20.6 23.6 18.4 20.6 18.6Z'));u.filter='none';u.globalCompositeOperation='source-atop';u.fillStyle='rgba(14,8,4,.2)';u.fillRect(0,0,N,N);
  g.save();g.translate(48.6*Z,24*Z);g.scale(-.92,.92);g.translate(-15.6*Z,-24*Z);g.drawImage(k,0,0);g.restore();
  form('M22 4 L21.4 18.6 C18.4 20 16 23.6 15.6 28.6 C15.8 31.6 17.4 33.6 21 34.4 L24.6 40 L42.4 40 C43.6 36 45 32 45 28 C45 24 43.6 21.6 41.4 19.8 L42 4Z',.35);rund(q,P('M22 4 L21.4 18.6 C18.4 20 16 23.6 15.6 28.6 C15.8 31.6 17.4 33.6 21 34.4 L24.6 60 L42.4 60 C43.6 36 45 32 45 28 C45 24 43.6 21.6 41.4 19.8 L42 4Z'),{v:.8,glanz:.12});g.drawImage(t,0,0)};
 add('umhang',c=>umhang(c,KN));add('umhang-feind',umhangFeind);add('wappenrock',c=>wappenrock(c,KN));add('schoss-tuch',c=>schoss(c,'stoff',{farbe:KN}));for(const[n,f]of Object.entries({lende,schaerpe,schal,banner,schaedel,zaehne,busch,hoerner,krone,schulter,koecher}))add(n,f);
 for(const a in RUEST){const A=RUEST[a];if(a!=='ritter')add('rumpf-'+a,c=>rumpf(c,a));add('bauch-'+a,c=>{bauch(c,A.m);if(A.schoss!=='stoff')schoss(c,A.schoss)})}
 add('guertel',guertel);
 const U=(k)=>[...new Set(Object.values(RUEST).map(k))];
 for(const m of U(A=>A.arm))add('armO-'+m,c=>armVo(c,m));for(const x of U(A=>A.arm+'|'+A.u+'|'+A.h)){const[a,u,h]=x.split('|');if(!T['armU-'+u+'-'+h])add('armU-'+u+'-'+h,c=>armV(c,a,u,h))}for(const x of U(A=>A.arm+'|'+A.h)){const[a,h]=x.split('|');add('armS-'+a+'-'+h,c=>{armH(c,a,h);hand(c,'h',h)})}
 for(const b of U(A=>A.bein))for(const s of['h','v']){add('bein-'+b+'-'+s,c=>bein(c,s,b,1));add('schien-'+b+'-'+s,c=>bein(c,s,b,2))}
 for(const s of['h','v'])add('stiefel-'+s,c=>bein(c,s,'leder',4));
 for(const h of['leder','metall'])add('faust-'+h,c=>hand(c,'v',h));
 for(const w in WAFFE)add('w-'+w,WAFFE[w]);add('w-armbrust',armbrust);add('w-bogen',c=>bogen(c,0));add('w-langbogen',c=>bogen(c,1));for(const k in SCHILDF){add('feld-'+k,c=>schildFeld(c,k));add('rand-'+k,c=>schildRand(c,k))}
 for(const[a,B]of[['wolf',wolfTeile('wolf')],['alt',wolfTeile('alt')],['echse',echseTeile()]])for(const k in B)add('t-'+a+'-'+k,B[k]);
 for(const n in T)if(/^(w|feld|rand|faust|guertel)/.test(n))patina(T[n],/^feld/.test(n)?.3:.55);
 return T}
/** Gebrauchsspuren: Struktur der gemalten Rüstungen über glatte Teile legen, damit Waffen und Schilde zur Malerei passen. */
function patina(c,a){const t=mk(),g=t.getContext('2d');g.drawImage(c,0,0);g.globalCompositeOperation='overlay';g.globalAlpha=a;g.fillStyle=mat('platte',35,.5,1.1);g.fillRect(0,0,N,N);g.globalCompositeOperation='multiply';g.globalAlpha=a*.55;g.fillStyle='#b59a78';g.fillRect(0,0,N,N);g.globalAlpha=1;g.globalCompositeOperation='destination-in';g.drawImage(c,0,0);const q=c.getContext('2d');q.clearRect(0,0,N,N);q.drawImage(t,0,0)}
function packen(T){const L=[];for(const n in T){const d=T[n].getContext('2d').getImageData(0,0,N,N).data;let a=N,b=N,e=-1,f=-1;for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(d[(y*N+x)*4+3]>6){if(x<a)a=x;if(x>e)e=x;if(y<b)b=y;if(y>f)f=y}if(e<0){console.log('leer',n);continue}L.push({n,x:a,y:b,w:e-a+1,h:f-b+1})}
 L.sort((p,q)=>q.h-p.h);const W=2000;let x=2,y=2,r=0;for(const l of L){if(x+l.w+2>W){x=2;y+=r+2;r=0}l.X=x;l.Y=y;x+=l.w+2;r=Math.max(r,l.h)}const c=mk(W,y+r+2),g=c.getContext('2d'),J={};for(const l of L){g.drawImage(T[l.n],l.x,l.y,l.w,l.h,l.X,l.Y,l.w,l.h);J[l.n]=[l.X,l.Y,l.w,l.h,l.x,l.y]}return{c,J}}
