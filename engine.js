/* ===== Moteur du jeu de rythme : draw(ctx, t, chart) dessine l'image à l'instant t ===== */
const W=1080,H=1920,INK='#1d1433';let COL={L:'#ffc21a',R:'#7a5cff'},DARK={L:'#d98f00',R:'#4d33c4'},ST={body:'#ff7a59',belly:'#ffb79f',gear:'#62e0d9',hat:'casque',tile:'disque',hue:0,off:0};
const VY=690,TY=1330,LX=212,LEAD=1.55,GY=792;
const MODES={pieds:'PIEDS',mains:'MAINS',doigts:'DOIGTS',yeux:'YEUX'};
const LEVELS=['FACILE','MOYEN','DUR','EXTRÊME'];
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),mix=(a,b,k)=>a+(b-a)*k;
const back=x=>{x=clamp(x)-1;return 1+2.7*x**3+1.7*x*x};
function rnd(seed){let a=seed>>>0;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}

/* Motifs sur 8 temps. L gauche, R droite, B les deux. Le temps 7 reste vide pour changer de geste. */
const PAT={
 1:['0L 1R 2L 3R 4L 5R 6B','0L 1L 2R 3R 4L 5R 6B'],
 2:['0L 1R 2L 3L 4R 4.5R 5L 6B','0R 1L 2B 3L 4R 5L 5.5R 6B'],
 3:['0L .5R 1L 2R 2.5L 3R 4L 4.5R 5L 5.5R 6B','0L .5L 1R 1.5R 2B 3L 3.5R 4L 5R 5.5L 6B'],
 4:['0L .5R 1L 1.5R 2B 2.5L 3R 3.5L 4B 4.5R 5L 5.5R 6B','0L .5L 1R 1.5L 2R 2.5R 3B 4L 4.5R 5B 5.5L 6B'],
 y1:['0L 2R 4L 6B','0L 2L 4R 6B'],y2:['0L 1R 2L 3R 4B 5L 6B','0L 1L 2R 3R 4B 5B 6B'],y3:['0B 1L 2R 3B 4L 5R 6B','0L 1R 2B 3B 4R 5L 6B']};

function buildChart(c){ // c: {bpm, b0, dur, modes[], hard, title, artist, hook, end, seed}
 const beat=60/c.bpm,r=rnd(c.seed||7),notes=[],secs=[];
 let first=c.b0; while(first+4*beat<1.5)first+=beat;          // le premier coup laisse le temps de lire
 const start=first+4*beat, room=c.dur-1.25-start;
 const fit=z=>Math.floor((room/beat+1.1)/z);                // taille des niveaux : tous les gestes doivent passer
 const size=fit(16)>=6?16:[8,6,5].find(z=>fit(z)>=c.modes.length)||4,n=Math.max(1,fit(size));
 for(let i=0;i<n;i++){
  const mode=c.modes[i%c.modes.length],k=n>1?i/(n-1):0;
  const lvl=clamp(Math.floor(k*3.99),0,3),s=start+i*size*beat;
  secs.push({i,mode,lvl,s,sw:i?s-1.35*beat:-9});
  for(let b=0;b<size;b+=8){
   let d=clamp(lvl+1+(c.hard|0),1,4),key=mode==='yeux'?(d>3?'y3':d>1?'y2':'y1'):d;
   if(mode==='pieds'&&d>3)key=3;
   const p=PAT[key][Math.floor(r()*2)],flip=r()<.5;
   for(const w of p.split(' ')){let x=w.slice(-1);if(size<8&&parseFloat(w)>size-2)continue;if(flip&&x!=='B')x=x==='L'?'R':'L';
    notes.push({t:s+(b+parseFloat(w))*beat,side:x,mode,i})}}}
 notes.sort((a,b)=>a.t-b.t);notes.forEach((q,j)=>q.n=j+1);
 return{...c,beat,first,start,notes,secs,endT:notes.at(-1).t+.55}}

/* ---------- outils de dessin ---------- */
function rr(x,a,b,w,h,r){x.beginPath();x.roundRect(a,b,w,h,r)}
function fs(x,f,lw=9){x.fillStyle=f;x.fill();if(lw){x.lineWidth=lw;x.strokeStyle=INK;x.stroke()}}
function dot(x,a,b,rx,f,lw=9,ry=rx){x.beginPath();x.ellipse(a,b,Math.max(0,rx),Math.max(0,ry),0,0,7);fs(x,f,lw)}
function limb(x,pts,w,f,o=9){x.lineCap=x.lineJoin='round';for(const[c,l]of[[INK,w+2*o],[f,w]]){x.beginPath();pts.forEach((p,i)=>i?x.lineTo(...p):x.moveTo(...p));x.lineWidth=l;x.strokeStyle=c;x.stroke()}}
function txt(x,s,a,b,size,f='#fff',o=.2,max=980,font='Lilita One'){x.font=`400 ${size}px "${font}"`;let w=x.measureText(s).width;if(w>max){size*=max/w;x.font=`400 ${size}px "${font}"`}
 x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';if(o){x.lineWidth=size*o;x.strokeStyle=INK;x.strokeText(s,a,b+size*.05)}x.fillStyle=f;x.fillText(s,a,b)}

/* ---------- les gestes : pied, main, doigt, œil (boîte d'environ 200) ---------- */
function gesture(x,mode,side,{closed=0,lw=9}={}){
 const c=COL[side],d=DARK[side];x.save();if(side==='R')x.scale(-1,1);x.lineJoin=x.lineCap='round';
 if(mode==='pieds'){
  x.beginPath();x.moveTo(-34,96);x.bezierCurveTo(-62,60,-44,20,-58,-20);x.bezierCurveTo(-70,-74,-34,-108,8,-106);x.bezierCurveTo(56,-102,64,-50,50,-6);x.bezierCurveTo(42,30,50,66,34,94);x.bezierCurveTo(22,112,-20,112,-34,96);fs(x,'#fff',lw);
  x.beginPath();x.moveTo(-24,84);x.bezierCurveTo(-46,50,-30,18,-42,-20);x.quadraticCurveTo(4,-52,40,-14);x.bezierCurveTo(30,30,36,60,24,82);x.quadraticCurveTo(0,98,-24,84);fs(x,c,lw*.7);
  dot(x,0,56,20,d,lw*.6,24);x.lineWidth=lw;x.strokeStyle='#fff';for(const y of[-14,6,26]){x.beginPath();x.moveTo(-20,y);x.lineTo(20,y+4);x.stroke()}
 }else if(mode==='mains'){
  const F=[[[-34,0],[-48,-62]],[[-12,-10],[-16,-88]],[[12,-10],[17,-86]],[[35,0],[48,-60]],[[34,44],[76,6]]];
  rr(x,-36,66,72,40,12);fs(x,c,lw);
  for(const p of F){x.beginPath();x.moveTo(...p[0]);x.lineTo(...p[1]);x.lineWidth=27+2*lw;x.strokeStyle=INK;x.stroke()}
  rr(x,-50,-22,100,98,36);fs(x,'#fff',lw*2);
  for(const p of F){x.beginPath();x.moveTo(...p[0]);x.lineTo(...p[1]);x.lineWidth=27;x.strokeStyle='#fff';x.stroke()}
  rr(x,-48,-20,96,94,34);fs(x,'#fff',0);dot(x,-2,30,20,c,0,17);
 }else if(mode==='doigts'){
  rr(x,-34,66,68,40,12);fs(x,c,lw);   // deux doigts écartés
  limb(x,[[-14,6],[-42,-84]],31,'#fff',lw);limb(x,[[16,6],[44,-84]],31,'#fff',lw);rr(x,-48,-6,96,82,32);fs(x,'#fff',lw);
  limb(x,[[34,40],[-6,34]],24,'#fff',lw*.8);dot(x,-42,-88,9,c,0);dot(x,44,-88,9,c,0);
 }else{
  if(closed>.5){dot(x,0,0,84,c,lw,72);x.lineWidth=lw*1.3;x.strokeStyle=INK;x.beginPath();x.arc(0,-26,62,.35,Math.PI-.35);x.stroke();
   for(const a of[.7,1.2,1.94,2.44]){x.beginPath();x.moveTo(Math.cos(a)*62,-26+Math.sin(a)*62);x.lineTo(Math.cos(a)*90,-26+Math.sin(a)*90);x.stroke()}}
  else{dot(x,0,0,84,'#fff',lw,72);dot(x,6,4,44,c,lw*.8);dot(x,8,4,22,INK,0);dot(x,-6,-12,11,'#fff',0)}
 }x.restore()}

/* ---------- décors ---------- */
const pr=p=>1/(1+Math.max(-.62,(1-p)*4.4)),py=s=>VY+(TY-VY)*s;
let SCN=[
 {sky:'#ffd9c2',sun:'#fff3df',far:'#f29b8a',gr:'#ffe9a8',gr2:'#ffdf88',rd:'#fff7ea',rd2:'#f6e6cf',edge:'#ff7a59',prop:'lampe',skyl:'toits'},
 {sky:'#aee7e3',sun:'#ffffff',far:'#5dbb93',gr:'#bff0b4',gr2:'#a5e39b',rd:'#fff6e0',rd2:'#f3e2bd',edge:'#2f9e76',prop:'arbre',skyl:'monts'},
 {sky:'#ff9fc4',sun:'#ffd3e4',far:'#c13c86',gr:'#ffc6dc',gr2:'#ffb2cf',rd:'#4b2358',rd2:'#5a2c6a',edge:'#ff4f9a',prop:'enceinte',skyl:'tours'},
 {sky:'#1f1b52',sun:'#fff2b8',far:'#3a3488',gr:'#2c2870',gr2:'#353083',rd:'#dfe3ff',rd2:'#cbd1fa',edge:'#62e0d9',prop:'etoile',skyl:'monts',nuit:1},
 {sky:'#7fd3ff',sun:'#fff6c9',far:'#2f9be0',gr:'#ffeab8',gr2:'#ffdf9b',rd:'#fffaf0',rd2:'#f3e6cc',edge:'#ff8a3c',prop:'glace',skyl:'mer'}];
function prop(x,k){
 if(k==='lampe'){limb(x,[[0,0],[0,-230]],14,'#5b4a78',7);dot(x,0,-250,36,'#fff2a8',8);rr(x,-26,-300,52,22,8);fs(x,'#5b4a78',7)}
 else if(k==='arbre'){limb(x,[[0,0],[0,-90]],24,'#b8794a',7);dot(x,0,-160,82,'#4fbf7d',9,88);dot(x,-26,-185,9,INK,0);dot(x,26,-185,9,INK,0);x.beginPath();x.arc(0,-168,13,.2,2.9);x.lineWidth=7;x.strokeStyle=INK;x.stroke()}
 else if(k==='enceinte'){rr(x,-70,-220,140,220,22);fs(x,'#7d2f9e',9);dot(x,0,-150,30,'#ffd23f',8);dot(x,0,-68,46,'#62e0d9',9);dot(x,0,-68,16,INK,0)}
 else if(k==='etoile'){x.beginPath();for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,r=i%2?42:88;x.lineTo(Math.cos(a)*r,-150+Math.sin(a)*r)}x.closePath();x.lineJoin='round';fs(x,'#ffd95a',10);dot(x,-18,-154,8,INK,0);dot(x,18,-154,8,INK,0)}
 else{x.beginPath();x.moveTo(-42,-90);x.lineTo(0,0);x.lineTo(42,-90);x.closePath();x.lineJoin='round';fs(x,'#f0b06a',9);dot(x,0,-125,56,'#ff9fc4',9);dot(x,-18,-128,7,INK,0);dot(x,18,-128,7,INK,0)}}
function scene(x,n,t,C){
 const S=SCN[(n+ST.off)%SCN.length],b=(t-C.first)/C.beat,pulse=Math.exp(-((b%1+1)%1)*4);
 x.fillStyle=S.sky;x.fillRect(0,0,W,H);dot(x,540,560,300+pulse*16,S.sun+(S.nuit?'33':'88'),0);
 const r=rnd(n*91+5);
 if(S.nuit)for(let i=0;i<46;i++){const a=r()*W,c=r()*700;dot(x,a,c,3+3*Math.abs(Math.sin(t*2+i)),'#fff6cf',0)}
 else for(let i=0;i<4;i++){const a=((r()*1300+t*14)%1400)-160,c=[80,450,560,430][i];x.fillStyle='#ffffffb0';for(const q of[[0,0,54],[56,-16,44],[104,4,40]]){x.beginPath();x.arc(a+q[0],c+q[1],q[2],0,7);x.fill()}}
 x.save();x.translate(0,GY);x.fillStyle=S.far;
 if(S.skyl==='toits')for(let i=0;i<9;i++){const w=130,a=i*w-40,h=90+r()*110;x.beginPath();x.moveTo(a,6);x.lineTo(a,-h);x.lineTo(a+16,-h-38);x.lineTo(a+w-20,-h-38);x.lineTo(a+w-4,-h);x.lineTo(a+w-4,6);x.fill();x.fillStyle='#fff3c9';for(let k=0;k<2;k++)for(let m=0;m<2;m++)x.fillRect(a+28+k*46,-h+14+m*44,22,28);x.fillStyle=S.far}
 else if(S.skyl==='tours')for(let i=0;i<13;i++){const h=60+r()*150*(1+pulse*.18);rr(x,i*86-10,-h,68,h+30,14);x.fill()}
 else if(S.skyl==='monts')for(const[a,h,w]of[[60,170,300],[330,110,260],[760,130,290],[1010,190,300]]){x.beginPath();x.ellipse(a,20,w*.72,h+20,0,0,7);x.fill()}
 else{x.fillRect(0,-90,W,120);x.fillStyle='#ffffff90';for(let i=0;i<8;i++){rr(x,(i*170+t*22)%1200-80,-70+(i%3)*24,80,8,4);x.fill()}}
 x.restore();
 x.fillStyle=S.gr;x.fillRect(0,GY,W,H);
 // bandes au tempo
 const wide=(s0,s1,k0,k1,f)=>{x.beginPath();x.moveTo(540-k0*s0,py(s0));x.lineTo(540+k1*s0,py(s0));x.lineTo(540+k1*s1,py(s1));x.lineTo(540-k0*s1,py(s1));x.fillStyle=f;x.fill()};
 const B=C.beat/LEAD,ph=((t-C.first)/C.beat%2+2)%2,sG=(GY-VY)/(TY-VY);
 const strip=(k,f,w=1)=>{for(let i=-3;i<16;i++){const p=1-(i*2-ph)*B,a=pr(p),c=pr(p-w*B);if(a>sG)wide(Math.max(c,sG),a,k,k,f)}};
 strip(5200,S.gr2);wide(sG,2.4,436,436,S.edge);wide(sG,2.4,408,408,INK);wide(sG,2.4,398,398,S.rd);strip(398,S.rd2);wide(sG,2.4,5,5,S.edge);
 for(let i=11;i>=-2;i--){const j=Math.floor((t-C.first)/C.beat/2)+i,p=1-(j*2*C.beat+C.first-t)/LEAD,s=pr(p);if(s<sG||s>2)continue;
  for(const d of[-1,1]){x.save();x.translate(540+d*560*s,py(s));x.scale(s*1.15,s*1.15*(1+pulse*.05));prop(x,S.prop);x.restore()}}}

/* ---------- mascotte Tapo ---------- */
function act(C,t,side){let lift=0,hit=0,near=9;for(const n of C.notes){const d=t-n.t;if(d>.6)continue;if(d<-.3)break;if(n.side!==side&&n.side!=='B')continue;
  if(d<0){lift=Math.max(lift,Math.sin(clamp((d+.2)/.2)*Math.PI*.5)*(d<-.05?1:-d/.05))}else hit=Math.max(hit,Math.exp(-d*9));near=Math.min(near,Math.abs(d-.03))}
 return{lift,hit,closed:near<.115?1:0}}
function tapo(x,mode,t,C,A){
 const b=(t-C.first)/C.beat,q=((b%1)+1)%1,bob=Math.exp(-q*5)*14,o=9,body=ST.body;
 x.save();x.translate(540,800);
 dot(x,0,4,130,'#00000022',0,22);
 for(const[d,s]of[[-1,'L'],[1,'R']]){const a=A[s],l=mode==='pieds'?a.lift*62:0;limb(x,[[d*52,-70],[d*60,-22-l]],30,body,o);dot(x,d*66,-14-l,44,COL[s],o,24+0*l)}
 const sq=mode==='pieds'?Math.max(A.L.hit,A.R.hit)*.05:0;x.translate(0,-30+bob);x.scale(1+sq,1-sq);
 const hand=(d,s)=>{const a=A[s];let hx=d*168,hy=-90;if(mode==='mains'){hy=-60-a.lift*170+a.hit*20;hx=d*(178+a.lift*10)}else if(mode==='doigts'){hy=-120-a.lift*70+a.hit*26;hx=d*176}else hy=-80+Math.sin(b*Math.PI+d)*10;
  limb(x,[[d*108,-120],[hx,hy+20]],26,body,o);x.save();x.translate(hx,hy);const k=mode==='doigts'||mode==='mains'?.5:.34;x.scale(k,k);gesture(x,mode==='doigts'?'doigts':'mains',s,{lw:15});x.restore()};
 hand(-1,'L');hand(1,'R');
 x.beginPath();x.moveTo(-128,-120);x.bezierCurveTo(-140,-268,-70,-300,0,-300);x.bezierCurveTo(70,-300,140,-268,128,-120);x.bezierCurveTo(124,-40,70,-24,0,-24);x.bezierCurveTo(-70,-24,-124,-40,-128,-120);fs(x,body,o+1);
 x.beginPath();x.ellipse(0,-78,72,40,0,0,7);x.fillStyle=ST.belly;x.fill();
 gear(x,o);
 for(const[d,s]of[[-1,'L'],[1,'R']]){const big=mode==='yeux',cl=big?A[s].closed:(b%6>5.8?1:0),R=big?44:27,X=d*(big?52:46);
  if(cl){x.beginPath();x.arc(X,-196,R*.8,.2,Math.PI-.2);x.lineWidth=12;x.strokeStyle=INK;x.stroke()}
  else{dot(x,X,-196,R,'#fff',8);dot(x,X,-194,R*.52,INK,0);dot(x,X-R*.2,-194-R*.2,R*.17,'#fff',0)}
  dot(x,d*88,-150,17,'#ff5c8a99',0,11)}
 const m=Math.max(A.L.hit,A.R.hit);dot(x,0,-138,16+m*8,'#8a1f3a',7,7+m*17);
 x.restore()}

function gear(x,o){const g=ST.gear;x.lineJoin=x.lineCap='round';
 if(ST.hat==='casque'){x.beginPath();x.arc(0,-190,136,Math.PI*1.04,Math.PI*1.96);x.lineWidth=36;x.strokeStyle=INK;x.stroke();x.lineWidth=18;x.strokeStyle=g;x.stroke();for(const d of[-1,1]){rr(x,d*136-26,-232,52,88,24);fs(x,g,o)}}
 else if(ST.hat==='oreilles')for(const d of[-1,1]){x.beginPath();x.moveTo(d*112,-236);x.lineTo(d*106,-342);x.lineTo(d*30,-292);x.closePath();fs(x,ST.body,o);x.beginPath();x.moveTo(d*94,-262);x.lineTo(d*92,-310);x.lineTo(d*58,-286);x.closePath();fs(x,g,0)}
 else if(ST.hat==='couronne'){x.beginPath();x.moveTo(-76,-272);for(const[a,b]of[[-88,-352],[-42,-312],[0,-366],[42,-312],[88,-352],[76,-272]])x.lineTo(a,b);x.quadraticCurveTo(0,-298,-76,-272);x.closePath();fs(x,g,o);dot(x,0,-306,10,'#ff5c8a',0)}
 else if(ST.hat==='antennes')for(const d of[-1,1]){x.beginPath();x.moveTo(d*36,-292);x.quadraticCurveTo(d*44,-336,d*78,-346);x.lineWidth=12;x.strokeStyle=INK;x.stroke();dot(x,d*82,-348,22,g,o)}
 else{x.beginPath();x.moveTo(-122,-236);x.bezierCurveTo(-116,-330,-50,-342,0,-342);x.bezierCurveTo(50,-342,116,-330,122,-236);x.quadraticCurveTo(0,-276,-122,-236);x.closePath();fs(x,g,o);rr(x,-26,-268,176,30,15);fs(x,g,o);dot(x,0,-342,12,'#fff',7)}}
function tile(x,y,f){x.save();x.translate(0,y);x.scale(1,.52);const k=ST.tile;x.beginPath();
 if(k==='disque')x.ellipse(0,0,122,119,0,0,7);else if(k==='carre')x.roundRect(-112,-108,224,216,44);
 else if(k==='fleur'){for(let i=0;i<=72;i++){const a=i*Math.PI/36,r=112+13*Math.cos(a*8);x.lineTo(Math.cos(a)*r,Math.sin(a)*r)}x.closePath()}
 else for(let i=0;i<6;i++){const a=i*Math.PI/3;i?x.lineTo(Math.cos(a)*126,Math.sin(a)*122):x.moveTo(126,0)}
 if(k==='hexa')x.closePath();x.lineJoin='round';x.restore();fs(x,f,10)}
function hue(h,deg){const n=parseInt(h.slice(1),16);let r=n>>16&255,g=n>>8&255,b=n&255;const c=Math.cos(deg*.01745),s=Math.sin(deg*.01745),q=(1-c)/3,z=Math.sqrt(1/3)*s,m=[[c+q,q-z,q+z],[q+z,c+q,q-z],[q-z,q+z,c+q]];return'#'+m.map(v=>Math.round(clamp(v[0]*r+v[1]*g+v[2]*b,0,255)).toString(16).padStart(2,'0')).join('')}
const SCN0=SCN;
function style(o){ST={...ST,...o};if(o.L){COL={L:o.L[0],R:o.R[0]};DARK={L:o.L[1],R:o.R[1]}}SCN=SCN0.map(q=>{const z={...q};for(const k of['sky','far','gr','gr2','rd','rd2','edge'])z[k]=hue(q[k],ST.hue);return z})}

/* ---------- image complète ---------- */
function draw(x,t,C){
 let si=0;for(const s of C.secs)if(t>=s.sw)si=s.i;const S=C.secs[si],b=(t-C.first)/C.beat;
 x.save();x.lineCap=x.lineJoin='round';
 const k=(t-S.sw)/.4;if(si&&k<1){scene(x,si-1,t,C);x.save();x.beginPath();x.arc(540,800,Math.max(0,k*k*1500),0,7);x.clip();scene(x,si,t,C);x.restore()}else scene(x,si,t,C);
 const A={L:act(C,t,'L'),R:act(C,t,'R')},ended=t>C.endT;
 tapo(x,S.mode,t,C,A);
 // pastilles qui arrivent
 const vis=C.notes.filter(n=>n.t>t-.02&&n.t<t+LEAD).reverse();
 // cibles
 for(const s of['L','R']){const X=540+(s==='L'?-LX:LX),a=A[s];dot(x,X,TY,138,'#ffffff66',0,72);x.beginPath();x.ellipse(X,TY,138+a.hit*10,72+a.hit*6,0,0,7);x.lineWidth=30;x.strokeStyle=INK;x.stroke();x.lineWidth=14;x.strokeStyle=COL[s];x.stroke()}
 for(const n of vis){const p=1-(n.t-t)/LEAD,s=pr(p),y=py(s);x.globalAlpha=clamp(p*7);
  if(n.side==='B'){x.beginPath();x.moveTo(540-LX*s,y);x.lineTo(540+LX*s,y);x.lineWidth=34*s;x.strokeStyle=INK;x.stroke();x.lineWidth=16*s;x.strokeStyle='#fff';x.stroke()}
  for(const c of n.side==='B'?['L','R']:[n.side]){x.save();x.translate(540+(c==='L'?-LX:LX)*s,y);x.scale(s,s);
   tile(x,20,DARK[c]);tile(x,0,COL[c]);x.scale(.62,.42);gesture(x,n.mode,c,{lw:14});x.restore()}
  x.globalAlpha=1}
 // éclats
 for(const n of C.notes){const d=t-n.t;if(d<0||d>.38)continue;const e=1-(1-d/.38)**3;
  for(const c of n.side==='B'?['L','R']:[n.side]){const X=540+(c==='L'?-LX:LX);x.globalAlpha=1-d/.38;x.beginPath();x.ellipse(X,TY,130+e*90,68+e*50,0,0,7);x.lineWidth=16*(1-e)+2;x.strokeStyle=COL[c];x.stroke();
   for(let i=0;i<8;i++){const a=i*Math.PI/4+.4;dot(x,X+Math.cos(a)*(120+e*110),TY-20+Math.sin(a)*(70+e*100),14*(1-e)+3,i%2?'#fff':COL[c],5)}x.globalAlpha=1}}
 // gestes au premier plan
 for(const s of['L','R']){const X=540+(s==='L'?-LX:LX),a=A[s],eye=S.mode==='yeux';x.save();x.translate(X,TY-(eye?30:34)-(eye?0:a.lift*95)+a.hit*14);const pop=S.i?back((t-S.sw)/.35):1,u=eye?1.12:1.08;x.scale(u*pop*(1+a.hit*.12),u*pop*(1-a.hit*.12));gesture(x,S.mode,s,{closed:eye?a.closed:0});x.restore();
  txt(x,s==='L'?'GAUCHE':'DROITE',X,TY+150,58,COL[s],.26)}
 // compteur
 const done=C.notes.filter(n=>n.t<=t).length,lh=Math.max(A.L.hit,A.R.hit);txt(x,String(done),540,TY-6,86*(1+lh*.18),'#fff',.24,150);
 // bandeau du haut
 txt(x,C.title.toUpperCase(),540,186,84,'#fff',.2,820);if(C.artist)txt(x,C.artist,540,248,38,'#fff',.24,760);
 const pill=t<C.start-.2?C.hook:t>C.notes.at(-1).t-1.5&&si===C.secs.length-1&&!ended?'PRESQUE !':C.modes.length>1?`${LEVELS[S.lvl]} · ${MODES[S.mode]}`:`NIVEAU ${si+1} · ${LEVELS[S.lvl]}`;
 x.font='400 46px "Lilita One"';const pw=Math.min(860,x.measureText(pill).width+72);rr(x,540-pw/2,288,pw,74,37);fs(x,'#fff',9);txt(x,pill,540,325,46,INK,0,820);
 const N=C.secs.length,bw=760,x0=540-bw/2,g=N>8?6:12,sw=(bw-g*(N-1))/N;
 C.secs.forEach((s,i)=>{const to=i<N-1?C.secs[i+1].s:C.endT,f=clamp((t-s.s)/(to-s.s));rr(x,x0+i*(sw+g),384,sw,28,14);fs(x,'#ffffff',8);if(f>0){x.save();rr(x,x0+i*(sw+g),384,sw,28,14);x.clip();x.fillStyle=['#62e0d9','#ffc21a','#ff7a59','#ff4f9a'][s.lvl];x.fillRect(x0+i*(sw+g),384,sw*f,28);x.restore();rr(x,x0+i*(sw+g),384,sw,28,14);x.lineWidth=8;x.strokeStyle=INK;x.stroke()}});
 // compte à rebours puis annonces
 const big=(s,f,q,sz)=>{const z=back(q/.28);x.save();x.translate(540,1130);x.rotate(-.04);x.scale(z,z);txt(x,s,0,0,sz,f,.2,800);x.restore()};
 if(b>=0&&b<4){const j=Math.floor(b),q=(b-j)*C.beat;big([MODES[S.mode]+' !','3','2','1'][j],j?'#fff':'#ffc21a',q+(j?0:.2),j?300:210)}
 else if(b<0)big(MODES[S.mode]+' !','#ffc21a',1,210);
 else if(si&&t<S.s-.12)big(C.modes.length>1?MODES[S.mode]+' !':si===C.secs.length-1?'FINAL !':'NIVEAU '+(si+1),'#ffc21a',t-S.sw-.06,210);
 // fin
 if(ended){const e=clamp((t-C.endT)/.22);x.globalAlpha=.72*e;x.fillStyle=INK;x.fillRect(0,0,W,H);x.globalAlpha=1;x.save();x.translate(540,800);x.scale(back(e),back(e));
  txt(x,`${C.notes.length} ${C.modes.length>1?'COUPS':{pieds:'PAS',mains:'TAPES',doigts:'COUPS',yeux:'CLINS D\'ŒIL'}[C.modes[0]]} !`,0,-150,170,'#ffc21a',.16,900);const L=C.end.split('|');txt(x,L[0],0,30,88,'#fff',.18,900);if(L[1])txt(x,L[1],0,150,58,'#62e0d9',.2,860);x.restore()}
 x.restore()}

/* ---------- son : morceau de démo + bruitages des gestes ---------- */
const SR=44100;
function tone(o,t,f,d,v,{type='sin',f2=f,a=.004}={}){const i0=Math.round(t*SR),n=Math.round(d*SR);let p=0;for(let i=0;i<n;i++){const j=i0+i;if(j<0||j>=o.length)continue;const u=i/n,q=i/SR;p+=(f2+(f-f2)*Math.exp(-q*30))/SR;const w=type==='sin'?Math.sin(p*6.2832):type==='tri'?2*Math.abs(2*(p%1)-1)-1:(p%1<.5?1:-1)*.6;o[j]+=w*v*Math.min(1,q/a)*(1-u)**2}}
function noise(o,t,d,v,hp=.5,seed=3){const r=rnd(seed),i0=Math.round(t*SR),n=Math.round(d*SR);let l=0;for(let i=0;i<n;i++){const j=i0+i;if(j<0||j>=o.length)continue;const w=r()*2-1;l+=(w-l)*(1-hp);o[j]+=(w-l)*v*(1-i/n)**3}}
function demoSong(dur=15.6,bpm=150){ // morceau original, libre d'utilisation
 const o=new Float32Array(Math.ceil(dur*SR)),b=60/bpm,N=36,hz=m=>440*2**((m-69)/12);
 const ch=[[57,60,64],[53,57,60],[48,55,64],[55,59,62]],mel=[76,0,72,76,79,0,76,72, 77,0,76,72,69,0,72,0, 79,0,76,79,84,0,79,76, 74,0,79,74,71,0,74,0];
 for(let k=0;k<N;k++){const t=k*b,c=ch[Math.floor(k/4)%4],full=k>=4;
  tone(o,t,150,.2,full?.8:.45,{f2:46});if(k%2)noise(o,t,.13,.34,.35,k+9);noise(o,t+b/2,.05,.16,.1,k+50);if(k>=12)noise(o,t+b/4,.03,.07,.1,k);
  if(full){tone(o,t+b/2,hz(c[0]-12),b*.48,.34,{type:'tri'});if(k>=20)tone(o,t,hz(c[0]-24),b*.45,.2,{type:'sq'});
   for(let e=0;e<2;e++){const m=mel[(k*2+e)%32];if(m)tone(o,t+e*b/2,hz(m),b*.7,.15,{type:k>=20?'sq':'tri'});tone(o,t+e*b/2,hz(c[(k+e)%3]+12),b*.4,.08,{type:'sq'})}}
  else tone(o,t,k===3?1320:880,.12,.2)}
 const e=N*b;tone(o,e,150,.3,.8,{f2:40});for(const m of[45,57,64,69,72,76])tone(o,e,hz(m),1.1,.13,{type:'tri'});return o}
function mixAudio(song,C,sfx=.8){const n=Math.ceil(C.dur*SR),o=new Float32Array(n);const f=SR*.35;
 for(let i=0;i<n;i++)o[i]=(song[i]||0)*.8*Math.min(1,(n-i)/f);
 for(const q of C.notes){const v=sfx,t=q.t;if(q.mode==='pieds')tone(o,t,190,.12,.55*v,{f2:70});else if(q.mode==='mains'){noise(o,t,.09,.6*v,.3,q.n);noise(o,t+.012,.07,.4*v,.4,q.n+99)}else if(q.mode==='doigts')tone(o,t,1500,.05,.35*v,{f2:900});else{tone(o,t,1318,.25,.2*v);tone(o,t,1976,.3,.12*v)}}
 let m=0;for(const v of o)m=Math.max(m,Math.abs(v));const g=m>.95?1.35/m:1;for(let i=0;i<n;i++)o[i]=Math.tanh(o[i]*g)*.93;return o}

/* ---------- détection du tempo ---------- */
function detect(a){ // a: mono 44,1 kHz -> {bpm, b0}
 const hop=441,n=1024,F=Math.floor((a.length-n)/hop),fl=new Float32Array(Math.max(F,1)),re=new Float32Array(n),im=new Float32Array(n);let pv=new Float32Array(n/2);
 const win=Float32Array.from({length:n},(_,i)=>.5-.5*Math.cos(6.28318*i/n));
 for(let f=0;f<F;f++){for(let i=0;i<n;i++){re[i]=a[f*hop+i]*win[i];im[i]=0}
  for(let i=1,j=0;i<n;i++){let b=n>>1;for(;j&b;b>>=1)j^=b;j^=b;if(i<j){const q=re[i];re[i]=re[j];re[j]=q}}
  for(let L=2;L<=n;L<<=1){const w=-6.283185/L;for(let k=0;k<L/2;k++){const c=Math.cos(w*k),s=Math.sin(w*k);for(let i=k;i<n;i+=L){const j=i+L/2,x=re[j]*c-im[j]*s,y=re[j]*s+im[j]*c;re[j]=re[i]-x;im[j]=im[i]-y;re[i]+=x;im[i]+=y}}}
  let s=0;const m=new Float32Array(n/2);for(let i=1;i<n/2;i++){m[i]=Math.log1p(20*Math.hypot(re[i],im[i]));const d=m[i]-pv[i];if(d>0)s+=d*(i<5?14:i<60?.6:.35)}pv=m;fl[f]=f?s:0}
 const av=fl.reduce((s,v)=>s+v,0)/F,w=30,z=fl.map((v,i)=>{let s=0,c=0;for(let j=Math.max(0,i-w);j<Math.min(F,i+w);j++){s+=fl[j];c++}return Math.max(0,v-s/c)});
 const at=x=>{const i=Math.floor(x);return i<0||i+1>=F?0:z[i]+(z[i+1]-z[i])*(x-i)};
 const comb=(bpm,st)=>{const T=6000/bpm;let bs=-1,bp=0,al=0;for(let k=0;k<st;k++){const p=k/st*T;let s=0,c=0;for(let x=p;x<F-1;x+=T){s+=Math.max(at(x),at(x-1)*.9,at(x+1)*.9);c++}s/=c;al+=s;if(s>bs){bs=s;bp=p}}return[bs-al/st*.6,bp]};
 let best=[-1];for(let q=78;q<=165;q+=.5){const[s,p]=comb(q,24),v=s*Math.exp(-.5*(Math.log2(q/122)/.75)**2);if(v>best[0])best=[v,q,p]}
 let fin=[-1];for(let q=best[1]-1.2;q<=best[1]+1.2;q+=.05){const[s,p]=comb(q,40);if(s>fin[0])fin=[s,q,p]}
 return{bpm:Math.round(fin[1]*20)/20,b0:(fin[2]*hop+n/2)/SR+.007}}
