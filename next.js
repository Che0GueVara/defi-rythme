// node next.js [médianes de vues JSON]  ex. node next.js '{"pieds":900,"mains":400,"yeux":1500}'
// Choisit la prochaine vidéo. 56 premières : mélange équilibré au hasard. Ensuite : le geste le plus vu 1 fois sur 2.
const J=JSON.parse(require('fs').readFileSync('journal.json')),M=['pieds','mains','yeux'],d=J.filter(e=>M.includes(e.mv)),c=m=>d.filter(e=>e.mv===m).length;
let S={};try{S=JSON.parse(process.argv[2]||'{}')}catch{}
const last=d.slice(-2).map(e=>e.mv),ok=M.filter(m=>!(last.length===2&&last[0]===m&&last[1]===m));let w;
if(d.length<56||!M.every(m=>S[m]>=0)){const lo=Math.min(...M.map(c));w=ok.map(m=>c(m)-lo<2?1:0);if(!w.some(Boolean))w=ok.map(()=>1)}
else{const top=[...M].sort((a,b)=>S[b]-S[a])[0];w=ok.map(m=>m===top?2:1)}
let r=Math.random()*w.reduce((a,b)=>a+b),mv=ok.at(-1);for(let i=0;i<ok.length;i++){if(r<w[i]){mv=ok[i];break}r-=w[i]}
console.log(JSON.stringify({n:Math.max(...J.map(e=>e.n))+1,mv,k:c(mv)+1}))
