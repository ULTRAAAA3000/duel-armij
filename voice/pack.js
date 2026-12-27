// node voice/pack.js <папка с mp3>  собирает game/voice/en.json и ru.json: {герой:[встреча,навык,ультиматив,победа,поражение]} в base64
const fs=require('fs'),p=require('path'),d=process.argv[2];eval(fs.readFileSync(p.join(__dirname,'../game/lines.js'),'utf8')+';globalThis.L=LINES');
for(const l of['en','ru']){const o={};for(const k in L)o[k]=L[k][l].map((_,i)=>fs.readFileSync(p.join(d,`${k}_${l}_${i}.mp3`)).toString('base64'));const f=p.join(__dirname,'../game/voice/'+l+'.json');fs.writeFileSync(f,JSON.stringify(o));console.log(f,Math.round(fs.statSync(f).size/1024)+' КБ')}
