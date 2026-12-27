/* ---------- Искры, осколки и летящие кристаллы поверх экранов ---------- */
const TIER=[[20,'#ffc83d','#fff3b0'],[12,'#c08cff','#f0dcff'],[5,'#4fd8ff','#dcf8ff']],tierOf=n=>TIER.find(t=>n>=t[0]);
const Spark={l:[],cv:null,x:null,im:null,
 init(){const c=Spark.cv=document.createElement('canvas');c.id='spark';$('app').append(c);Spark.x=c.getContext('2d');Spark.im=new Image();Spark.im.src=IMG.i_gem},
 mid(e){const a=$('app').getBoundingClientRect(),b=e.getBoundingClientRect();return{x:b.left-a.left+b.width/2,y:b.top-a.top+b.height/2,w:b.width,h:b.height}},
 n:n=>still?0:Math.ceil(n*[.4,1,1.6][SET.parts]),
 add(o){if(Spark.l.length<700)Spark.l.push(Object.assign({t:0,l:.8,vx:0,vy:0,g:0,s:5,r:0,vr:0,c:'#fff'},o))},
 burst(p,c,n,v=260,o={}){for(let i=0;i<Spark.n(n);i++){const a=rnd(6.28),q=v*(.25+rnd(.75));Spark.add({x:p.x+rnd(16)-8,y:p.y+rnd(16)-8,vx:Math.cos(a)*q,vy:Math.sin(a)*q-60,g:260,c:pick(c),s:3+rnd(5)|0,l:.5+rnd(.6),...o})}},
 /* лёд раскалывается: крупные осколки из всей фигуры */
 shatter(p){for(let i=0;i<Spark.n(90);i++){const x=p.x+(rnd(1)-.5)*p.w*.34,y=p.y+(rnd(1)-.5)*p.h*.7,d=x-p.x;Spark.add({x,y,vx:d*4+rnd(120)-60,vy:-120-rnd(260),g:720,c:pick(['#ffffff','#d8f6ff','#9fe0fa','#5fb8ec']),s:6+rnd(14),k:'shard',r:rnd(6),vr:rnd(14)-7,l:.8+rnd(.7)})}Spark.ring(p,'#d8f6ff',p.h*.55);Spark.ring(p,'#ffffff',p.h*.8,.12)},
 ring(p,c,R,d=0){if(!still)Spark.add({x:p.x,y:p.y,k:'ring',R,c,l:.65,t:-d})},
 rise(p,c,n){for(let i=0;i<Spark.n(n);i++)Spark.add({x:p.x+(rnd(1)-.5)*p.w*.5,y:p.y+p.h*(.1+rnd(.38)),vy:-90-rnd(190),c:pick(c),s:3+rnd(4)|0,l:.6+rnd(.7),t:-rnd(.35)})},
 /* кристаллы летят от a к b, по дуге */
 fly(a,b,n,done,im){if(still){done&&done();return}n=Math.min(16,n);for(let i=0;i<n;i++)Spark.add({k:'gem',x0:a.x,y0:a.y,x1:b.x,y1:b.y,mx:(a.x+b.x)/2+rnd(180)-90,my:Math.min(a.y,b.y)-30-rnd(90),l:.62,t:-i*.045,s:22,im,end:i===n-1?done:null,ping:1})},
 step(dt){const l=Spark.l,c=Spark.cv;if(!l.length){if(c.width)c.width=0;return}const d=Math.min(2,window.devicePixelRatio||1),W=Math.round(c.clientWidth*d),H=Math.round(c.clientHeight*d);if(c.width!==W||c.height!==H){c.width=W;c.height=H}const x=Spark.x;x.setTransform(d,0,0,d,0,0);x.clearRect(0,0,W,H);x.imageSmoothingEnabled=false;
  for(const p of l){p.t+=dt;if(p.t<0)continue;const k=Math.min(1,p.t/p.l);if(p.k==='gem'){const e=k*k*(3-2*k),u=1-e,X=u*u*p.x0+2*u*e*p.mx+e*e*p.x1,Y=u*u*p.y0+2*u*e*p.my+e*e*p.y1;x.drawImage(p.im&&p.im.width?p.im:Spark.im,X-p.s/2,Y-p.s/2,p.s,p.s);if(k>=1){beep(900+rnd(500),.05,'triangle',.03,1500);Spark.late.push([p.x1,p.y1]);p.end&&p.end()}continue}
   x.globalAlpha=Math.min(1,(1-k)*1.8);x.fillStyle=p.c;if(p.k==='ring'){x.strokeStyle=p.c;x.lineWidth=7*(1-k)+1;x.beginPath();x.arc(p.x,p.y,p.R*(1-(1-k)**3),0,7);x.stroke();continue}
   p.vy+=p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;if(p.k==='shard'){p.r+=p.vr*dt;x.save();x.translate(p.x,p.y);x.rotate(p.r);x.fillRect(-p.s/2,-p.s/3,p.s,p.s*.66);x.fillStyle='#ffffff';x.fillRect(-p.s/2,-p.s/3,p.s*.5,p.s*.2);x.restore()}else x.fillRect(Math.round(p.x),Math.round(p.y),p.s,p.s)}
  x.globalAlpha=1;Spark.l=l.filter(p=>p.t<p.l);for(const[a,b]of Spark.late)Spark.burst({x:a,y:b},['#fff','#9fe0fa'],3,90);Spark.late=[]},late:[]};
