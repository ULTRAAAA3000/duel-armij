// node build.js [адрес сервера | none]  собирает игру в один файл dist/index.html. none: без сети
const fs=require('fs'),p=require('path'),R=f=>fs.readFileSync(p.join(__dirname,'game',f),'utf8'),F=f=>fs.readFileSync(p.join(__dirname,'game/fonts',f)).toString('base64');
let server=process.argv[2]||'';if(!server)try{server=fs.readFileSync(p.join(__dirname,'server.txt'),'utf8').trim()}catch(e){}if(server==='none')server='';
const css=R('style.css').replace('@@CYR@@',F('Handjet-cyrillic.woff2')).replace('@@LAT@@',F('Handjet-latin.woff2'));
const code=addr=>"'use strict';\n"+['i18n.js','prog.js','art.js','portraits.js','hero3d.js','maps.js','engine.js','sound.js','draw.js','spark.js','acc.js','net.js','ui.js'].map(R).join('\n').replace('@@SERVER@@',addr.replace(/\/$/,''));
const page=(addr,pre='')=>R('index.tpl.html').replace('@@CSS@@',()=>css).replace('@@JS@@',()=>pre+code(addr));
const put=(f,s)=>{fs.mkdirSync(p.dirname(f),{recursive:true});fs.writeFileSync(f,s)};
put(p.join(__dirname,'server/prog.mjs'),R('prog.js')+'\nexport{GEMS,progNew,progOwn,progOpen,progUp,progWorth,LV0};\n');
put(p.join(__dirname,'dist/index.html'),page(server));put(p.join(__dirname,'server/public/index.html'),page('','window.DUEL_ONLINE=1;\n'));
console.log('dist/index.html',Math.round(fs.statSync(p.join(__dirname,'dist/index.html')).size/1024)+' КБ','сервер:',server||'не задан');
