/* Recette de la vidéo n : tout change selon le numéro (personnage, couleurs, musique, gestes, textes). */
const TEMPO={house:126,funk:112,reggaeton:98,chip:140,electro:132};
const PEOPLE=[{body:'#ff7a59',belly:'#ffb79f',gear:'#62e0d9',hat:'casque',nom:'Tapo'},{body:'#8fd6ff',belly:'#d8f2ff',gear:'#ff9fc4',hat:'oreilles',nom:'Miaou'},{body:'#b79bff',belly:'#e0d4ff',gear:'#ffd23f',hat:'couronne',nom:'Roi Tapo'},{body:'#8be08f',belly:'#d3f7cf',gear:'#ff7a59',hat:'antennes',nom:'Zorp'},{body:'#ffcf5c',belly:'#fff0b8',gear:'#ff4f6d',hat:'casquette',nom:'Pépite'}];
const DUO=[[['#ffc21a','#d98f00'],['#7a5cff','#4d33c4']],[['#ff5c8a','#c92f60'],['#19b8a6','#0b8072']],[['#ff8a3c','#cc5b12'],['#2f8bff','#1560c4']],[['#b6e534','#7fa811'],['#e045c8','#a3218e']]];
const MOVES={
 pieds:{nom:'pieds',g:['house','funk','reggaeton','chip','electro'],hooks:['LÈVE-TOI ET TAPE DU PIED !','TES PIEDS SUIVENT LE RYTHME ?','RESTE DEBOUT JUSQU\'AU BOUT','PIED GAUCHE OU PIED DROIT ?','LE DERNIER NIVEAU EST FOU'],
  caps:["Debout ! Tes pieds tiennent jusqu'au dernier niveau ? Dis-moi où tu as craqué","1 minute, 2 pieds, zéro erreur. Tu y arrives ?","Fais-le avec un ami : le premier qui se trompe a perdu","Tes voisins du dessous vont adorer. Tu as fait combien d'erreurs ?"],tag:'#pieds'},
 mains:{nom:'mains',g:['funk','house','electro','reggaeton','chip'],hooks:['TAPE SUR LA TABLE !','TES MAINS SUIVENT LE RYTHME ?','MAIN GAUCHE, MAIN DROITE... PRÊT ?','TU VAS TE TROMPER DE MAIN','GARDE LE RYTHME JUSQU\'AU BOUT'],
  caps:["Tape sur la table avec moi ! Tu as tenu jusqu'à quel niveau ?","Gauche, droite, les deux : facile au début... Combien d'erreurs ?","Teste ça en classe ou au bureau, mais discrètement","Tague ton pote qui se prend pour un batteur"],tag:'#mains'},
 yeux:{nom:'yeux',g:['reggaeton','funk'],hooks:['JOUE AVEC TES YEUX !','TU SAIS FAIRE UN CLIN D\'ŒIL ?','UN ŒIL APRÈS L\'AUTRE...','NE TOUCHE À RIEN : CLIGNE !','TON VISAGE VA BUGGER','TES PAUPIÈRES ONT LE RYTHME ?','GAUCHE, DROITE... CLIGNE !','LE DÉFI QUI SE JOUE SANS LES MAINS'],
  caps:["Interdit de bouger les mains : seulement les yeux ! Tu as tenu combien de temps ?","Tu sais faire un clin d'œil des deux côtés ? On va vérifier","Filme ta tête pendant que tu joues, c'est encore plus drôle","L'œil gauche ou l'œil droit : lequel t'a lâché ?","Essaie de garder ton sérieux jusqu'au dernier niveau. Alors, tu as ri ?","Fais-le face à un ami : le premier qui rate un clin d'œil a perdu","Tes paupières vont faire du sport. Quel niveau t'a eu ?"],tag:'#clindoeil'}};
const ENDS=["Combien d'erreurs ?|Dis-le en commentaire",'Tu as craqué à quel niveau ?|Dis-le en commentaire','Défie un ami !|Envoie-lui la vidéo','On refait avec quoi ?|Pieds, mains ou yeux'];
/* Airs célèbres du domaine public, joués par nos propres synthés (jamais un enregistrement existant). Clé : numéro de la vidéo. */
const AIRS={6:{mv:'yeux',g:'grieg',bpm:116,hook:'CET AIR CÉLÈBRE, AVEC TES YEUX !',cap:"Cet air, tu le connais forcément... Tes yeux tiennent jusqu'à la fin ? (Grieg, Dans l'antre du roi de la montagne)"},
 7:{mv:'yeux',g:'cancan',bpm:126,hook:'LE FRENCH CANCAN... DES PAUPIÈRES !',cap:"Le french cancan, mais avec les paupières. Si on te regarde bizarrement, c'est normal"}};
/* n : numéro de la vidéo (fixe le style) ; mv : pieds, mains ou yeux ; k : numéro dans la série de ce geste */
function recipe(n,mv,k){const r=rnd(n*7919+13),pick=a=>a[Math.floor(r()*a.length)],M=MOVES[mv],air=AIRS[n]&&AIRS[n].mv===mv?AIRS[n]:null,g=air?air.g:M.g[(k-1)%M.g.length],who=PEOPLE[(n-1)%5],duo=DUO[(n*3)%4];
 const bpm=air?air.bpm:TEMPO[g]+Math.floor(r()*3)*2,base={bpm,b0:0,modes:[mv],title:`Défi ${M.nom} ${k}`,artist:'avec '+who.nom,hook:air?air.hook:M.hooks[(k-1)%M.hooks.length],end:ENDS[(n-1)%ENDS.length],seed:n*31+5,hard:0};
 let C,dur=62;for(;dur<78;dur+=.2){C=buildChart({...base,dur});const q=dur-C.notes.at(-1).t;if(q>1.9&&q<2.5)break}
 dur=Math.max(61.5,Math.round((C.notes.at(-1).t+2.2)*30)/30);C.dur=dur;
 return{n,mv,k,g,C,st:{...who,L:duo[0],R:duo[1],tile:['disque','carre','fleur','hexa'][n%4],hue:[0,40,-35,80,160,-70][(n-1)%6],off:(n-1)%5},caption:(air?air.cap:M.caps[(k-1)%M.caps.length])+' #defi #rythme #challenge '+M.tag+' #pourtoi'}}
function makeSong(C,g,seed){if(g==='grieg')return songGrieg(C);if(g==='cancan')return songCancan(C);const o=new Float32Array(Math.ceil(C.dur*SR)),b=C.beat,r=rnd(seed),hz=m=>440*2**((m-69)/12),key=Math.floor(r()*7)-3;
 const P=[[[57,60,64],[53,57,60],[48,55,64],[55,59,62]],[[57,60,64],[55,59,62],[53,57,60],[52,56,59]],[[53,57,60],[55,59,62],[57,60,64],[57,60,64]],[[50,53,57],[57,60,64],[52,55,59],[57,60,64]]],A=P[Math.floor(r()*4)],sc=[69,72,74,76,79,81,84];
 const riff=()=>{const a=[];let p=3;for(let i=0;i<16;i++){p=clamp(p+Math.floor(r()*5)-2,0,6);a.push(i%4===0||r()<(g==='chip'?.8:.55)?sc[p]:0)}a[15]=0;return a},R=[riff(),riff(),riff()];
 const end=C.notes.at(-1).t+b,N=Math.round((end-C.start)/b),lead=g==='chip'||g==='electro'?'sq':'tri',kick=(t,v=.8)=>tone(o,t,150,.2,v,{f2:46}),clap=(t,v=.34)=>noise(o,t,.13,v,.35,Math.round(t*99)),hat=(t,v=.16)=>noise(o,t,.05,v,.1,Math.round(t*77));
 for(let k=-4;k<0;k++){const t=C.start+k*b;hat(t,.3);hat(t+b/2);kick(t,.4);tone(o,t,k===-1?1320:880,.12,.25)}
 for(let i=0;i<N;i++){const t=C.start+i*b,sec=C.secs.filter(s=>s.s<=t+.01).length-1,p=i%16,up=key+(sec>=4?2:0),c=A[Math.floor(p/4)].map(m=>m+up),bass=hz(c[0]-12);
  if(g==='reggaeton'){kick(t);clap(t+b*(i%2?.5:.75),.3);hat(t+b/2);tone(o,t,bass,b*.6,.32,{type:'tri'});tone(o,t+b*.75,bass,b*.3,.26,{type:'tri'})}
  else if(g==='funk'){kick(t,i%2?.45:.85);if(i%2)clap(t,.4);for(const h of[0,.25,.5,.75])hat(t+h*b,h===.5?.18:.08);tone(o,t,bass,b*.3,.34,{type:'tri'});tone(o,t+b/2,bass*2,b*.2,.22,{type:'tri'});if(i%2)tone(o,t+b*.75,bass*1.5,b*.25,.26,{type:'tri'})}
  else if(g==='chip'){kick(t,.7);if(i%2)clap(t,.24);for(let h=0;h<4;h++)tone(o,t+h*b/4,hz(c[h%3]+12),b*.22,.07,{type:'sq'});tone(o,t,bass,b*.4,.18,{type:'sq'});tone(o,t+b/2,bass,b*.4,.18,{type:'sq'})}
  else{kick(t);if(i%2)clap(t);hat(t+b/2,.2);if(sec>1){hat(t+b/4,.07);hat(t+b*.75,.07)}tone(o,t+b/2,bass,b*.48,.34,{type:g==='electro'?'sq':'tri'});if(g==='electro')tone(o,t+b*.75,bass*2,b*.2,.14,{type:'sq'})}
  if(sec>=1&&i%2===0)for(const m of c)tone(o,t+b/2,hz(m),b*.45,.06,{type:'sq'});
  const mel=R[Math.floor(sec/2)%3];for(let h=0;h<2;h++){const m=mel[(p*2+h)%16];if(m)tone(o,t+h*b/2,hz(m+up),b*.75,.14,{type:lead})}
  if(C.secs.some(s=>s.i&&Math.abs(s.s-b-t)<.02))for(let h=0;h<4;h++)noise(o,t+h*b/4,.07,.14+.06*h,.3,i+h)}
 kick(end);for(const m of[45,57,64,69,72,76])tone(o,end,hz(m+key),1.4,.12,{type:'tri'});return o}
/* Grieg (1843-1907), Dans l'antre du roi de la montagne : une phrase de 16 temps par niveau, de plus en plus fort. Mi mineur. */
function songGrieg(C){const o=new Float32Array(Math.ceil(C.dur*SR)),b=C.beat,hz=m=>440*2**((m-69)/12),_=null;
 const A=[0,2,3,5,7,3,7,_,6,2,6,_,5,1,5,_,0,2,3,5,7,3,7,12,10,7,3,7,10,_,_,_],B=[0,2,4,5,7,4,7,_,8,4,8,_,7,4,7,_,0,2,4,5,7,4,7,_,8,4,8,_,7,_,_,_].map(v=>v===_?_:v+7);
 const F=[A,A,B,B],kick=(t,v)=>tone(o,t,150,.2,v,{f2:46}),end=C.notes.at(-1).t+b,N=Math.round((end-C.start)/b),S=C.secs.length;
 for(let k=-4;k<0;k++){const t=C.start+k*b;noise(o,t,.05,.2,.1,k+9);tone(o,t,k===-1?1319:988,.12,.22)}
 for(let i=0;i<N;i++){const t=C.start+i*b,s=Math.min(S-1,Math.floor(i/16)),p=i%16,f=s/(S-1),X=s<4?F[s]:A,dom=X===B,oct=s>=S-2?12:0,g=.75+.35*f;
  // basse pizzicato : tonique / quinte
  const root=dom?47:40,bar=Math.floor(p/4),n0=!dom&&bar===3?43:root;tone(o,t,hz(i%2?n0+7:n0),b*.5,.34*g,{type:'tri'});tone(o,t,hz((i%2?n0+7:n0)+12),b*.35,.16*g,{type:'tri'});
  // accords à contretemps
  const c=dom?[59,63,66]:bar===3?[59,62,67]:[59,64,67];if(s>=1)for(const m of c)tone(o,t+b/2,hz(m),b*.35,.05+.03*f,{type:'sq'});
  // mélodie
  for(let h=0;h<2;h++){const v=X[p*2+h];if(v===_)continue;const u=t+h*b/2,long=X[(p*2+h+1)%32]===_;tone(o,u,hz(64+v+oct),b*(long?.95:.6),.3*g,{type:'tri'});tone(o,u,hz(64+v),b*(long?.7:.42),.09*g,{type:'sq'});
   if(s>=S-3)tone(o,u+b/4,hz(64+v+oct),b*.22,.12,{type:'tri'})}
  // batterie qui s'ajoute niveau après niveau
  if(s>=1)kick(t,s>=2?.75:.45);if(s>=2&&i%2)noise(o,t,.13,.3,.35,i+9);if(s>=1)noise(o,t+b/2,.05,.14,.1,i+50);if(s>=4){noise(o,t+b/4,.04,.09,.1,i);noise(o,t+b*.75,.04,.09,.1,i+7)}
  if(p===0&&s>=2)noise(o,t,.6,.2,.2,i+3);if(p===15&&s<S-1)for(let h=0;h<4;h++)noise(o,t+h*b/4,.07,.12+.06*h,.3,i+h)}
 kick(end,.9);noise(o,end,.8,.3,.2,5);for(const m of[40,52,59,64,67,71,76])tone(o,end,hz(m),1.4,.13,{type:'tri'});return o}
/* Offenbach (1819-1880), Galop infernal d'Orphée aux Enfers (le french cancan) : 32 temps = 2 niveaux, on monte de tonalité à chaque tour. */
function songCancan(C){const o=new Float32Array(Math.ceil(C.dur*SR)),b=C.beat,hz=m=>440*2**((m-69)/12),_=null;
 const A=[0,_,_,_,2,5,4,2,7,_,7,_,7,9,4,5,2,_,2,_,2,5,4,2,0,12,11,9,7,5,4,2],B=[...A.slice(0,24),0,7,2,4,0,_,_,_],KEY=[62,64,67,69],DOM=[0,1,0,0,1,1,0,1],DOM2=[0,1,0,0,1,1,0,0];
 const end=C.notes.at(-1).t+b,N=Math.round((end-C.start)/b),S=C.secs.length,kick=(t,v)=>tone(o,t,150,.2,v,{f2:46});
 const sifflet=(t,d,f1,f2,v)=>{let p=0;const n=Math.round(d*SR),j0=Math.round(t*SR);for(let i=0;i<n;i++){const j=j0+i,u=i/n;if(j<0||j>=o.length)continue;p+=(f1*(f2/f1)**u*(1+.012*Math.sin(i/SR*40)))/SR;o[j]+=Math.sin(p*6.2832)*v*Math.min(1,u*20,(1-u)*12)}};
 const boing=t=>{let p=0;const n=Math.round(.45*SR),j0=Math.round(t*SR);for(let i=0;i<n;i++){const j=j0+i,u=i/n;if(j<0||j>=o.length)continue;p+=(170+150*u+70*Math.sin(u*u*70))/SR;o[j]+=(2*Math.abs(2*(p%1)-1)-1)*.3*(1-u)}};
 for(let k=-4;k<0;k++){const t=C.start+k*b;kick(t,.5);noise(o,t+b/2,.05,.2,.1,k+9);tone(o,t,k===-1?1175:880,.12,.22)}
 sifflet(C.start-2*b,1.9*b,400,1500,.16);
 for(let i=0;i<N;i++){const t=C.start+i*b,s=Math.min(S-1,Math.floor(i/16)),p=i%16,X=s%2?B:A,key=KEY[Math.min(3,Math.floor(s/2))],dom=(s%2?DOM2:DOM)[Math.floor(p/2)],calme=s===4&&p<8,top=s>=S-2;
  const root=(dom?key+7:key)-24,lo=root>50?root-12:root;
  tone(o,t,hz(lo),b*.3,.3,{type:'tri'});tone(o,t+b/2,hz(lo+12),b*.35,.3,{type:'tri'});
  for(const m of dom?[7,11,14,17]:[7,12,16])tone(o,t+b/2,hz(key-12+m),b*.3,.05,{type:'sq'});
  for(let h=0;h<2;h++){const v=X[p*2+h];if(v===_)continue;let l=1;while(l<4&&p*2+h+l<32&&X[p*2+h+l]===_)l++;const u=t+h*b/2,d=b/2*l*(l>1?1:1.25),m=key+v;
   tone(o,u,hz(m+(top?0:12)),d,.27,{type:'tri'});tone(o,u,hz(m),d*.8,.11,{type:'sq'});if(top)tone(o,u,hz(m+12),d,.16,{type:'tri'});
   if(s>=2&&l===1)tone(o,u+b/4,hz(m+12),b*.2,.07,{type:'tri'})}
  if(!calme){kick(t,s?.85:.6);if(i%2)noise(o,t,.13,.34,.35,i+9);if(s>=6)noise(o,t+b/2,.09,.18,.3,i+31)}
  noise(o,t+b/2,.05,.2,.1,i+50);if(s>=1)for(const h of[.25,.75])noise(o,t+h*b,.04,.08,.1,i+h*8);
  if(p===0&&s){noise(o,t,.6,.22,.2,i+3);boing(t-b)}
  if(p===14&&s<S-1)sifflet(t,1.8*b,s%2?500:1500,s%2?1600:450,.12);
  if(p===15)for(let h=0;h<4;h++)noise(o,t+h*b/4,.07,.14+.06*h,.3,i+h)}
 kick(end,.9);noise(o,end,.8,.3,.2,5);for(const m of[45,57,61,64,69,73,76,81])tone(o,end,hz(m),1.3,.12,{type:'tri'});sifflet(end+b,.9,1500,250,.14);boing(end+b+.9);return o}
