// node make.js N pieds|mains|yeux K         -> out/defi-N.mp4 + out/defi-N.txt (légende)
// node make.js N pieds|mains|yeux K check   -> planche d'images seulement
const {execSync,spawn}=require('child_process'),fs=require('fs');let pw;try{pw=require('playwright')}catch{pw=require(execSync('npm root -g').toString().trim()+'/playwright')}
const n=+process.argv[2],mv=process.argv[3],k=+process.argv[4],chk=process.argv[5]==='check';if(!(n>0&&k>0&&['pieds','mains','yeux'].includes(mv))){console.log('usage: node make.js N pieds|mains|yeux K [check]');process.exit(2)}//;
(async()=>{fs.mkdirSync('out',{recursive:true});const b=await pw.chromium.launch(),p=await b.newPage();p.on('pageerror',e=>{console.log('ERR',e.message);process.exit(1)});
const f=fs.readFileSync('lilita.woff2').toString('base64');
await p.setContent(`<style>@font-face{font-family:"Lilita One";src:url(data:font/woff2;base64,${f})}</style><canvas id=c width=1080 height=1920></canvas><script>${fs.readFileSync('engine.js')}\n${fs.readFileSync('daily.js')}\nconst x=c.getContext('2d',{alpha:false}),V=recipe(${n},'${mv}',${k});style(V.st);</script>`);
await p.evaluate(()=>document.fonts.load('40px "Lilita One"'));
const I=await p.evaluate(()=>({dur:V.C.dur,g:V.g,bpm:V.C.bpm,levels:V.C.secs.length,hits:V.C.notes.length,last:V.C.notes.at(-1).t,moves:V.C.modes,cap:V.caption,hook:V.C.hook}));console.log(JSON.stringify(I));
const shot=async t=>Buffer.from((await p.evaluate(t=>{draw(x,t,V.C);return c.toDataURL('image/jpeg',.92)},t)).split(',')[1],'base64');
if(chk){for(let i=0;i<6;i++)fs.writeFileSync(`out/k${i}.jpg`,await shot([.2,8,17,30,46,I.dur-.3][i]));execSync(`ffmpeg -y -loglevel error -i out/k%d.jpg -vf scale=300:-1,tile=6x1 -frames:v 1 out/check-${n}.jpg`)}
else{const a=await p.evaluate(()=>{const o=mixAudio(makeSong(V.C,V.g,V.n*17+3),V.C),u=new Uint8Array(o.buffer);let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode(...u.subarray(i,i+32768));return btoa(s)});fs.writeFileSync('out/a.f32',Buffer.from(a,'base64'));
 const ff=spawn('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-c:v','mjpeg','-framerate','30','-i','-','-f','f32le','-ar','44100','-ac','1','-i','out/a.f32','-c:v','libx264','-preset','veryfast','-crf','22','-pix_fmt','yuv420p','-c:a','aac','-b:a','160k','-ac','2','-shortest','-movflags','+faststart','out/tmp.mp4'],{stdio:['pipe','inherit','inherit']});
 const F=Math.round(I.dur*30);for(let i=0;i<F;i++)if(!ff.stdin.write(await shot(i/30)))await new Promise(r=>ff.stdin.once('drain',r));ff.stdin.end();const code=await new Promise(r=>ff.on('close',r));if(code)process.exit(code);fs.renameSync('out/tmp.mp4',`out/defi-${n}.mp4`);fs.writeFileSync(`out/defi-${n}.txt`,I.cap)}
await b.close()})()
