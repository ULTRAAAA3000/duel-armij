/* ---------- Столкновение героев перед боем ----------
   Две половины экрана съезжаются, герои влетают, говорят по реплике и сталкиваются. Бой в это время стоит. */
const Clash={on:false,t:0,ev:0,
 /* l: [{h,name,sub,c}] свой и чужой, long: с репликами, done: что потом */
 play(l,long,done){const e=$('clash');if(!SET.intro||still){done&&done();return}Clash.stop();const net=isNet();
  Object.assign(Clash,{on:true,l,long,done,net,t:0,ev:0,P:[],land:innerWidth>innerHeight,len:long?4.5:1.5,hit:long?3.55:.62});
  e.className='on';e.innerHTML=`<canvas></canvas><div class="vs">VS</div>${l.map((q,i)=>`<div class="cn c${i}"><small>${esc(q.sub||'')}</small><b>${esc(q.name)}</b></div>${long?`<div class="cq q${i}">${esc(lineOf(q.h,0))}</div>`:''}`).join('')}${net?'':`<span class="sk">${tr('skipI')}</span>`}`;
  Clash.cv=e.querySelector('canvas');Clash.x=Clash.cv.getContext('2d');Clash.lo=document.createElement('canvas');e.onclick=net?null:()=>Clash.end();if(long)for(const i of[0,1])Voice.clip(l[i].h,0,lang).catch(()=>{});tune(long?[196,196,262]:[262,392]);Clash.draw()},
 end(){if(!Clash.on)return;const d=Clash.done;Clash.on=false;Clash.done=null;const e=$('clash');e.onclick=null;e.className='on out';Clash.off=setTimeout(()=>{if(!Clash.on){e.className='';e.innerHTML=''}},300);d&&d()},
 stop(){clearTimeout(Clash.off);Clash.on=false;Clash.done=null;const e=$('clash');e.className='';e.innerHTML=''},
 step(dt){if(!Clash.on)return;Clash.t+=dt;const t=Clash.t,e=$('clash'),at=(a,n,f)=>{if(t>=a&&!(Clash.ev&1<<n)){Clash.ev|=1<<n;f()}};
  if(Clash.long){at(.5,0,()=>{e.querySelector('.q0').classList.add('on');Voice.say(Clash.l[0].h,0,{pan:-.4,prio:1})});at(2,1,()=>{e.querySelector('.q1').classList.add('on');Voice.say(Clash.l[1].h,0,{pan:.4,prio:1})})}
  at(Clash.hit,2,()=>{e.querySelector('.vs').classList.add('on');e.querySelectorAll('.cq').forEach(q=>q.remove());sfx('boom');sfx('clang');buzz([40,30,70]);const w=Clash.cv.clientWidth,h=Clash.cv.clientHeight,n=still?0:[30,80,130][SET.parts];for(let i=0;i<n;i++){const a=rnd(6.28),v=(120+rnd(700))*Math.min(w,h)/600;Clash.P.push({x:w/2,y:h/2,vx:Math.cos(a)*v,vy:Math.sin(a)*v,c:pick(['#fff','#dff6ff','#9fe0fa','#ffc83d','#ff8a5c']),s:4+rnd(Math.min(w,h)/38),r:rnd(6),t:0,l:.5+rnd(.7)})}});
  if(t>=Clash.len){Clash.end();return}for(const p of Clash.P){p.t+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=500*dt;p.vx*=1-dt;p.r+=dt*7}Clash.P=Clash.P.filter(p=>p.t<p.l);Clash.draw()},
 draw(){const c=Clash.cv,d=Math.min(2,window.devicePixelRatio||1),w=c.clientWidth,h=c.clientHeight;if(!w)return;if(c.width!==Math.round(w*d)){c.width=Math.round(w*d);c.height=Math.round(h*d)}const x=Clash.x,t=Clash.t,H=Clash.hit,land=w>h,L=Clash.l,
   k=Math.max(3,Math.round(Math.min(w,h)/150)),W=Math.ceil(w/k),Hh=Math.ceil(h/k),lo=Clash.lo,y=lo.getContext('2d');if(lo.width!==W||lo.height!==Hh){lo.width=W;lo.height=Hh}
  const sl=1-Math.pow(1-Math.min(1,t/.28),3),sh=t>H&&!calm()?Math.max(0,1-(t-H)*2.6):0,jx=(rnd(2)-1)*sh*10,jy=(rnd(2)-1)*sh*10;
  /* граница половин: косая, с ледяными зубцами */
  const cut=v=>land?W*(.5+(.5-v/Hh)*.26)+(((v*7)%11)-5)*.55:0,cutY=u=>Hh*(.5+(.5-u/W)*.3)+(((u*7)%11)-5)*.55,OFF=(1-sl)*(land?W:Hh)*.6;y.clearRect(0,0,W,Hh);
  const C=q=>q.c?['#4a1020','#7a1c2a','#b0352c','#ff8a5c']:['#0d2a5c','#164a8c','#2a78c8','#8fd8ff'],A=C(L[0]),Z=C(L[1]);
  if(land)for(let v=0;v<Hh;v++){const m=cut(v);y.fillStyle=A[1];y.fillRect(-OFF,v,m,1);y.fillStyle=Z[1];y.fillRect(m+OFF,v,W,1)}else for(let u=0;u<W;u++){const m=cutY(u);y.fillStyle=Z[1];y.fillRect(u,-OFF,1,m);y.fillStyle=A[1];y.fillRect(u,m+OFF,1,Hh)}
  for(let i=0;i<46;i++){const s=i%2,q=s?Z:A,sp=60+i*7%90,ln=10+i*5%26;if(land){const v=(i*37)%Hh,m=cut(v),r=s?W-m:m,u=(t*sp+i*53)%(r+ln);y.fillStyle=q[i%3?0:2];const X=s?W+OFF-u:u-ln-OFF,a=s?Math.max(X,m+OFF):X,b=s?X+ln:Math.min(X+ln,m-OFF);if(b>a)y.fillRect(a|0,v,b-a|0,i%5?1:2)}else{const u=(i*37)%W,m=cutY(u),r=s?m:Hh-m,v=(t*sp+i*53)%(r+ln);y.fillStyle=q[i%3?0:2];const Y=s?v-ln-OFF:Hh+OFF-v,a=s?Y:Math.max(Y,m+OFF),b=s?Math.min(Y+ln,m-OFF):Y+ln;if(b>a)y.fillRect(u,a|0,i%5?1:2,b-a|0)}}
  if(sl>.98)for(const[o,q]of[[-2,'#071730'],[2,'#071730'],[-1,'#9fe0fa'],[1,'#9fe0fa'],[0,'#ffffff']]){y.fillStyle=q;if(land)for(let v=0;v<Hh;v++)y.fillRect(cut(v)+o|0,v,1,1);else for(let u=0;u<W;u++)y.fillRect(u,cutY(u)+o|0,1,1)}
  x.setTransform(d,0,0,d,0,0);x.imageSmoothingEnabled=false;x.clearRect(0,0,w,h);x.drawImage(lo,jx-6,jy-6,w+12,h+12);
  /* герои: влёт, разговор, разбег, удар, отскок */
  const S=land?Math.min(h*.86,w*.44):Math.min(w*.92,h*.42),far=land?w*.255:h*.21,go=v=>v<0?0:v>1?1:v;let g;
  for(const i of[1,0]){const q=L[i],s=i?1:-1;let p=far,scl=1,tilt=0,act=0;const inn=1-Math.pow(1-go((t-.08)/.42),3);p+=(1-inn)*(land?w:h)*.6;
   if(t>H-.42&&t<H){g=go((t-H+.42)/.42);p=far+(g<.45?g*far*.35:far*.16-(g-.45)/.55*far*(land?.72:.8));tilt=g>.45?(g-.45)*.5:-g*.3;act=.8}
   if(t>=H){g=go((t-H)/.5);p=far*(land?.44:.36)+(1-Math.pow(1-g,2))*far*.6;act=Math.max(0,.8-g);scl=1+.12*(1-g)}
   if(Clash.long){const sp=i?2:.5;if(t>sp&&t<sp+1.3)scl+=.04+.03*Math.abs(Math.sin((t-sp)*9))}
   const X=land?w/2+s*p:w/2-s*w*.12,cy=land?h*.52:h/2+(i?-1:1)*p;x.save();x.translate(X+jx,cy+jy);x.rotate((i?-1:1)*tilt);x.fillStyle='#04101f55';x.beginPath();x.ellipse(0,S*.44,S*.26,S*.045,0,0,7);x.fill();
   if(V3.ok()){const px=Math.round(S*Math.min(1.5,d)),im=V3.render(q.h,px,px,{yaw:i?-1.02:.62,t:t+i*2,act,kind:1,grow:1,ice:0,tm:t,zoom:1.52,cy:19.5,flash:t>H&&t<H+.08?.7:0});if(im||V3.canvas)x.drawImage(V3.canvas,-S*scl/2,-S*scl/2,S*scl,S*scl)}
   else{const im=HIMG[q.h];if(im&&im.width){const z=S*scl*.9,r=z*im.width/im.height;if(i)x.scale(-1,1);x.drawImage(im,-r/2,-z/2,r,z)}}x.restore()}
  if(t>H){const f=t-H;if(f<.16){x.fillStyle=`rgba(255,255,255,${.95-f*6})`;x.fillRect(0,0,w,h)}for(const[a,q]of[[0,'#fff'],[.1,'#9fe0fa']]){const r=(f-a)*1500;if(r>0&&f<.8){x.globalAlpha=Math.max(0,1-(f-a)*1.7);x.strokeStyle=q;x.lineWidth=14*(1-f);x.beginPath();x.arc(w/2,h/2,r*Math.min(w,h)/600,0,7);x.stroke()}}x.globalAlpha=1}
  for(const p of Clash.P){x.globalAlpha=Math.min(1,(1-p.t/p.l)*2);x.save();x.translate(p.x,p.y);x.rotate(p.r);x.fillStyle=p.c;x.fillRect(-p.s/2,-p.s/3,p.s,p.s*.66);x.fillStyle='#fff';x.fillRect(-p.s/2,-p.s/3,p.s*.5,p.s*.2);x.restore()}x.globalAlpha=1}};
/* кто выходит в центр: свой слева и синий, чужой справа */
function clashOf(long,done){const o=G.mode==='duo'?[0,1]:[me,1-me];Clash.play(o.map((i,k)=>({h:G.p[i].hero,name:G.p[i].name||hT(G.p[i].hero,0),sub:G.p[i].name&&G.p[i].name!==hT(G.p[i].hero,0)?hT(G.p[i].hero,0):'',c:k})),long,done)}
