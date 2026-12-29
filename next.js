// node next.js [médianes de vues JSON]  ex. node next.js '{"pieds":900,"mains":400,"yeux":1500}'
// Choisit la prochaine vidéo. Demande de Liam (30/12/2026) : pousser les yeux. Le geste favori sort 3 fois sur 4 (trois favoris, puis un autre),
// l'autre alterne entre les deux gestes restants. Favori : yeux ; à partir de 56 vidéos et avec les 3 médianes, le geste le plus vu.
const J=JSON.parse(require('fs').readFileSync('journal.json')),M=['pieds','mains','yeux'],d=J.filter(e=>M.includes(e.mv)),c=m=>d.filter(e=>e.mv===m).length;
let S={};try{S=JSON.parse(process.argv[2]||'{}')}catch{}
const fav=d.length>=56&&M.every(m=>S[m]>=0)?[...M].sort((a,b)=>S[b]-S[a])[0]:'yeux';
const last=d.slice(-3).map(e=>e.mv),assezFav=last.length===3&&last.every(m=>m===fav);
const vu=m=>d.map(e=>e.mv).lastIndexOf(m),mv=assezFav?M.filter(m=>m!==fav).sort((a,b)=>vu(a)-vu(b))[0]:fav;
console.log(JSON.stringify({n:Math.max(...J.map(e=>e.n))+1,mv,k:c(mv)+1}))
