// node build.js [адрес сервера | none]  собирает игру в один файл dist/index.html. none: без сети
const fs=require('fs'),p=require('path'),R=f=>fs.readFileSync(p.join(__dirname,'game',f),'utf8'),F=f=>fs.readFileSync(p.join(__dirname,'game/fonts',f)).toString('base64');
let server=process.argv[2]||'';if(!server)try{server=fs.readFileSync(p.join(__dirname,'server.txt'),'utf8').trim()}catch(e){}if(server==='none')server='';
const css=R('style.css').replace('@@CYR@@',F('Handjet-cyrillic.woff2')).replace('@@LAT@@',F('Handjet-latin.woff2'))+R('skin.css').replace(/@@F:([\w-]+)@@/g,(_,n)=>F(n+'.woff2'));
const code=addr=>"'use strict';\n"+['i18n.js','i18n2.js','lines.js','prog.js','art.js','skin.js','portraits.js','hero3d.js','maps.js','engine.js','draft.js','exp.js','sound.js','voice.js','draw.js','pole.js','spark.js','acc.js','net.js','clash.js','ui.js','solo.js','dft.js'].map(R).join('\n').replace('@@SERVER@@',addr.replace(/\/$/,''));
/* голоса: на сайте отдельными файлами, в файле для телефона и ПК внутри страницы */
const VO=['en','ru'].map(l=>[l,R('voice/'+l+'.json')]),inline=VO.map(([l,j])=>`<script type="application/json" id="vo-${l}">${j}</script>\n`).join('');
const page=(addr,pre='',vo='')=>R('index.tpl.html').replace('@@CSS@@',()=>css).replace('@@VOICE@@',()=>vo).replace('@@JS@@',()=>pre+code(addr));
const put=(f,s)=>{fs.mkdirSync(p.dirname(f),{recursive:true});fs.writeFileSync(f,s)};
put(p.join(__dirname,'server/prog.mjs'),R('prog.js')+'\nexport{GEMS,CORES,EXPN,EXPMAX,progNew,progOwn,progOpen,progUp,progWorth,progFix,baseUp,baseNew,baseWorth,expCores,expGems,LV0};\n');for(const[l,j]of VO)put(p.join(__dirname,'server/public/voice/'+l+'.json'),j);
put(p.join(__dirname,'dist/index.html'),page(server,'',inline));put(p.join(__dirname,'server/public/index.html'),page('','window.DUEL_ONLINE=1;\n'));
console.log('dist/index.html',Math.round(fs.statSync(p.join(__dirname,'dist/index.html')).size/1024)+' КБ','сервер:',server||'не задан');
