// node build.js [адрес сервера]  собирает игру в один файл dist/index.html
const fs=require('fs'),p=require('path'),R=f=>fs.readFileSync(p.join(__dirname,'game',f),'utf8'),F=f=>fs.readFileSync(p.join(__dirname,'game/fonts',f)).toString('base64');
let server=process.argv[2]||'';if(!server)try{server=fs.readFileSync(p.join(__dirname,'server.txt'),'utf8').trim()}catch(e){}
const css=R('style.css').replace('@@CYR@@',F('Handjet-cyrillic.woff2')).replace('@@LAT@@',F('Handjet-latin.woff2'));
const js=['art.js','engine.js','ui.js','net.js'].map(R);
// net.js нужен раньше запуска экранов
const code=[js[0],js[1],js[3].replace('@@SERVER@@',server.replace(/\/$/,'')),js[2]].join('\n');
const html=R('index.tpl.html').replace('@@CSS@@',()=>css).replace('@@JS@@',()=>code);
fs.mkdirSync(p.join(__dirname,'dist'),{recursive:true});fs.writeFileSync(p.join(__dirname,'dist/index.html'),html);
fs.mkdirSync(p.join(__dirname,'server/public'),{recursive:true});fs.writeFileSync(p.join(__dirname,'server/public/index.html'),html.replace('<script>','<script>window.DUEL_ONLINE=1;'));
console.log('dist/index.html',Math.round(html.length/1024)+' КБ','сервер:',server||'не задан');
