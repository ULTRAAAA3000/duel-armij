// node tools/portraits.js  снимает 3D-героев в картинки (game/portraits.js) и рисует иконки. Нужен playwright.
const fs=require('fs'),p=require('path'),R=f=>p.join(__dirname,'..',f),{chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}),g=await b.newPage();g.on('pageerror',e=>console.log(e.message));await g.setContent('<body>');
for(const f of['game/art.js','game/hero3d.js'])await g.addScriptTag({path:R(f)});
const o=await g.evaluate(()=>{const shot=(k,w,h,q)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(V3.render(k,w*2,h*2,q),0,0,w,h);return c.toDataURL('image/webp',.86)},r={};
 for(const k of V3.keys)r[k]=[shot(k,104,104,{yaw:-.4,pitch:.08,t:1,noPed:1,zoom:3,cy:30}),shot(k,126,168,{yaw:-.4,pitch:.1,t:1,noPed:1,zoom:1.62,cy:22})];
 const icon=n=>{const c=document.createElement('canvas');c.width=c.height=n;const x=c.getContext('2d'),u=n/32,F=(q,a,b,w,h)=>{x.fillStyle=q;x.fillRect(Math.round(a*u),Math.round(b*u),Math.round((a+w)*u)-Math.round(a*u),Math.round((b+h)*u)-Math.round(b*u))};
  ['#0c1d45','#123064','#174684','#1c5da3','#2478bd'].forEach((q,i)=>F(q,0,i*5,32,8));
  for(let i=0;i<32;i++){const y=6+Math.round(Math.sin(i*.35)*2.4);F('#4df0b0',i,y,1,3);F('#2fc9a5',i,y+3,1,3);F('#1f8f9a',i,y+6,1,2);if(i%3===0)F('#b58be8',i,y-2,1,2)}
  for(let i=0;i<32;i++){const h=Math.max(0,11-Math.abs(i-6)*1.2,9-Math.abs(i-27)*1.1);F('#6fb4dc',i,26-h,1,h);F('#ffffff',i,26-h,1,Math.min(h,3))}
  F('#dff2fd',0,25,32,7);F('#ffffff',0,25,32,1);F('#b5dcf2',0,30,32,2);
  x.drawImage(V3.render('emperor',1024,1024,{yaw:-.32,pitch:.06,t:1,noPed:1,zoom:1.62,cy:22.5}),0,0,n,n);return c.toDataURL('image/png')};
 return{r,i512:icon(512),i192:icon(192)}});
fs.writeFileSync(R('game/portraits.js'),'/* снято из hero3d.js командой node tools/portraits.js: [лицо, в рост] */\nconst PORT='+JSON.stringify(o.r)+';\n');const png=(f,d)=>fs.writeFileSync(R(f),Buffer.from(d.split(',')[1],'base64'));png('desktop/icon.png',o.i512);png('android/app/src/main/res/mipmap-xxxhdpi/ic_launcher.png',o.i192);
if(process.argv[2]){const h='<body style="margin:0;background:#1b4468">'+Object.values(o.r).map(q=>`<img src="${q[0]}"><img src="${q[1]}">`).join('')+`<img src="${o.i192}">`;await g.setViewportSize({width:1400,height:950});await g.setContent(h);await g.evaluate(()=>{});await g.screenshot({path:process.argv[2]})}
await b.close();console.log('game/portraits.js',Math.round(fs.statSync(R('game/portraits.js')).size/1024)+' КБ')})();
