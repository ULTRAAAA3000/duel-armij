/* ---------- Полюс: ледяное поле, точки, вымпелы ---------- */
const PCOL={gun:'#ff9a3a',altar:'#6df0b8',store:'#ffc83d',spring:'#ff8fc0',light:'#b9a2ff'};
/* картинка с тёмной обводкой в один пиксель */
function pic(w,h,f){const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');f((q,a,b,ww=1,hh=1)=>{x.fillStyle=q;x.fillRect(a|0,b|0,ww|0,hh|0)},x);
 const o=document.createElement('canvas');o.width=w+2;o.height=h+2;const y=o.getContext('2d'),d=x.getImageData(0,0,w,h).data,A=(i,j)=>i>=0&&j>=0&&i<w&&j<h&&d[(j*w+i)*4+3]>200;y.fillStyle='#16202f';for(let j=-1;j<=h;j++)for(let i=-1;i<=w;i++)if(!A(i,j)&&(A(i-1,j)||A(i+1,j)||A(i,j-1)||A(i,j+1)))y.fillRect(i+1,j+1,1,1);y.drawImage(c,1,1);return o}
/* кристалл: шестигранный столб с гранями */
function shard(R,cx0,top,bot,w,tip,p){for(let j=top-1;j<bot;j++){const k=j<top+tip?(j-top+2)/tip:1,hw=Math.max(.5,w/2*Math.min(1,k))+1;R('#174a78',Math.round(cx0-hw),j,Math.round(cx0+hw)-Math.round(cx0-hw),1)}for(let j=top;j<bot;j++){const k=j<top+tip?(j-top+1)/tip:1,hw=Math.max(.5,w/2*k),l=Math.round(cx0-hw),r=Math.round(cx0+hw);for(let i=l;i<r;i++){const u=(i-l)/Math.max(1,r-l);R(u<.22?p[0]:u<.5?p[1]:u<.78?p[2]:p[3],i,j)}if((j*7)%9===0&&r-l>3)R(p[0],l+1+(j*3)%(r-l-2),j)}}
const ICEP=[['#ffffff','#bff4ff','#6fd0ee','#3a8fc4'],['#eafff6','#a5f7d6','#4fd3b0','#2a8f8c'],['#f6efff','#cdbcff','#9a83ee','#5f4bb8']];
const ALTAR=(lit=1)=>pic(46,58,(R)=>{
 /* ступени */
 [[1,50,44,7,'#7b90a8','#54687f'],[5,45,36,6,'#94a8be','#61758e'],[10,41,26,5,'#aebfd0','#7b90a8']].forEach(([x,y,w,h,a,b])=>{R(a,x,y,w,h);R('#ffffff',x,y,w,2);R(b,x,y+h-2,w,2);for(let i=x+3;i<x+w-2;i+=6)R(b,i,y+2,1,h-3)});
 for(const i of[8,16,24,32])R(lit?'#6df0b8':'#485a73',i+3,52,2,3);
 shard(R,16,17,43,7,9,ICEP[0]);shard(R,30,13,43,7,10,ICEP[2]);shard(R,23,0,43,11,13,ICEP[1]);shard(R,10,28,43,7,8,ICEP[2]);shard(R,36,25,43,7,8,ICEP[0]);shard(R,17,33,44,5,6,ICEP[1]);shard(R,29,34,44,5,6,ICEP[0]);
 R('#ffffff',20,14,1,14);R('#eafff6',24,8,1,7);
 R('#fff',14,42,5,2);R('#fff',28,42,6,2)});
const GUN=()=>pic(40,34,(R)=>{ /* старая корабельная пушка с гарпуном на ледяном лафете */
 R('#8a5f38',6,22,26,5);R('#c89a62',6,21,26,2);R('#5d351f',6,26,26,2);for(let i=9;i<31;i+=6)R('#5d351f',i,22,1,4);
 for(const cx0 of[11,27]){for(let j=-5;j<=5;j++)for(let i=-5;i<=5;i++){const d=i*i+j*j;if(d<=28)R(d>17?'#5d351f':d<4?'#ffc83d':(i===0||j===0)?'#8a5f38':'#c89a62',cx0+i,27+j)}}
 for(let k=0;k<26;k++){const y=17-k*.42,h=k<6?9:k>21?9:7;R('#2c3a4c',7+k,y-h/2,1,h);R('#7f93a8',7+k,y-h/2+1,1,1);R('#4d6076',7+k,y-h/2+2,1,2);R('#1b2635',7+k,y+h/2-1,1,1)}
 R('#ffc83d',13,10,2,8);R('#d18f1c',13,16,2,2);R('#ffc83d',28,3,2,9);R('#d18f1c',28,10,2,2);
 R('#d9e3e6',33,5,5,2);R('#ffffff',36,3,2,2);R('#a3b4bf',36,7,2,2);R('#c08a3a',4,14,3,4);R('#ffffff',7,11,4,1);R('#ffffff',19,7,5,1)});
const STORE=()=>pic(44,42,(R)=>{ /* склад экспедиции */
 R('#8a5f38',5,18,27,21);for(let j=18;j<39;j+=4){R('#c89a62',5,j,27,3);R('#e4bd85',5,j,27,1);R('#6b4a2c',5,j+3,27,1)}
 for(let j=0;j<13;j++){R('#eef8ff',4+Math.max(0,8-j),6+j,29-2*Math.max(0,8-j),1)}for(let i=0;i<29;i+=4)R('#cfe6f5',4+i,17,2,2);R('#bcd8ec',6,15,25,1);R('#ffffff',12,6,13,3);
 R('#3d2a1a',13,25,11,14);R('#ffb84a',14,26,9,12);R('#ffe58a',16,28,5,8);R('#3d2a1a',18,26,1,12);
 R('#a82b3a',24,2,5,6);R('#ffffff',24,1,5,2);
 /* ящики и мешок золота */
 const box=(x,y)=>{R('#c89a62',x,y,9,8);R('#e4bd85',x,y,9,1);R('#6b4a2c',x,y+7,9,1);R('#6b4a2c',x,y,1,8);R('#6b4a2c',x+8,y,1,8);R('#8a5f38',x+4,y+1,1,6)};box(34,31);box(33,23);R('#ffffff',33,22,9,1);
 R('#ffc83d',0,33,6,6);R('#fff0b8',1,33,2,2);R('#d18f1c',0,37,6,2);R('#ffc83d',2,30,5,4);R('#fff0b8',3,30,2,1)});
const SPRING=()=>pic(44,30,(R)=>{for(let j=0;j<20;j++)for(let i=0;i<44;i++){const a=(i-21.5)/21.5,b=(j-9.5)/9.8,d=a*a+b*b;if(d<1)R(d>.72?((i*3+j*5)%7<3?'#93a0a8':'#6d8096'):d>.6?'#ffffff':d>.4?'#35b5a5':d>.16?'#4fe0c8':'#b6fff0',i,j+9)}
 for(const[a,b]of[[4,10],[33,11],[14,7],[26,6],[9,24],[30,25]]){R('#7b90a8',a,b,7,5);R('#ffffff',a,b-1,7,2);R('#485a73',a,b+4,7,1)}});
const LIGHT=()=>pic(26,56,(R)=>{for(let j=18;j<52;j++){const w=12+(j-18)*.2;for(let i=0;i<w;i++){const u=i/w,red=((j-18)/7|0)%2;R(red?(u<.3?'#ff8a6b':u<.7?'#e0472f':'#9c2a1b'):(u<.3?'#ffffff':u<.7?'#dcebf6':'#9fb8cc'),13-w/2+i,j)}}
 R('#54687f',5,16,16,3);R('#ffffff',5,15,16,1);R('#2c3a4c',8,7,10,9);R('#ffe58a',9,8,8,7);R('#ffffff',11,9,4,5);for(let i=0;i<5;i++)R('#a82b3a',7+i*1.2,6-i,12-i*2.4,1);R('#fff',9,2,7,1);R('#61758e',3,50,20,5);R('#fff',3,50,20,2);R('#3d2a1a',11,44,5,8)});

let ARTP=null;const poleArt=()=>ARTP||(ARTP={gun:GUN(),altar:ALTAR(),store:STORE(),spring:SPRING(),light:LIGHT()});
const poleIcon=k=>IMG['p_'+k]||(IMG['p_'+k]=poleArt()[k].toDataURL()),ringOf=q=>q.k==='altar'?[25,17]:[21,14];
const inIce=(X,j)=>{const H=GAP/2-3;return Math.abs(j)<H+Math.sin(X*.11)*2.2+Math.sin(X*.31+1)*1.3+Math.sin(X*.05+2)*2};
/* вид «Полюс»: ледяное плато с сиянием внутри, трещины, тропы, руны */
function polePaint(x){const r=seeded(5),R=(c,a,b,w=1,h=1)=>{x.fillStyle=c;x.fillRect(a|0,(b|0)+TOP,w|0,h|0)},cy=MID-5;
 const mixc=(a,b,t)=>{const p=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16)),A=p(a),C=p(b);return`rgb(${A.map((v,i)=>Math.round(v+(C[i]-v)*t))})`};
 const DI=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
 for(let X=0;X<LW;X++)for(let j=-60;j<60;j++){if(!inIce(X,j))continue;const top=!inIce(X,j-3),bot=!inIce(X,j+2),e2=!inIce(X,j-5);if(!inIce(X,j-2)||!inIce(X,j+1)){R('#ffffff',X,cy+j);continue}if(top){R('#d6f1fb',X,cy+j);continue}if(e2){R('#164a78',X,cy+j);continue}if(bot){R('#cdeefa',X,cy+j);continue}
  const dth=(DI[(X&3)+(j&3)*4]/16-.5),q=v=>Math.round(v*6+dth)/6;
  const n=.5+.5*Math.sin(X*.045+j*.06)+.18*Math.sin(X*.13-j*.09);let c=mixc('#1d5f94','#3f9fcf',Math.max(0,Math.min(1,q(n*.8))));
  const a1=Math.sin(X*.035+j*.16+Math.sin(X*.05)*1.4),a2=Math.sin(X*.03-j*.13+2.4+Math.sin(X*.07)*1.1);let g=Math.max(0,a1-.45)*1.35,v=Math.max(0,a2-.55)*1.5;g=q(g);v=q(v);
  if(g>0)c=mixc(c.startsWith('#')?c:'#'+c.match(/\d+/g).map(z=>(+z).toString(16).padStart(2,'0')).join(''),'#5fe8b8',Math.min(.75,g));if(v>0)c=mixc('#'+c.match(/\d+/g).map(z=>(+z).toString(16).padStart(2,'0')).join(''),'#8f7bf0',Math.min(.6,v));R(c,X,cy+j)}
 /* трещины и блики */
 for(let k=0;k<LW/17;k++){let a=r()*LW,b=cy+(r()-.5)*(GAP-22),d=r()*6.28;for(let i=0;i<8+r()*14;i++){a+=Math.cos(d);b+=Math.sin(d)*.7;d+=(r()-.5)*.9;if(inIce(a|0,(b-cy|0)-6)&&inIce(a|0,(b-cy|0)+4)){R('#c9f3ff',a,b);if(i%3===0)R('#174f80',a,b+1)}}}
 for(let k=0;k<LW/6;k++){const a=r()*LW,b=(r()-.5)*(GAP-20);if(inIce(a|0,(b|0)-7)&&inIce(a|0,(b|0)+5)){R('#ffffff',a,cy+b,2+r()*3);}}
 /* снежные островки с камнями между точками */
 const P=PTS;for(let i=0;i<=P.length;i++){const X=i===0?4:i===P.length?LW-4:(P[i-1].x+P[i].x)/2;if(i===0||i===P.length)continue;for(const s of[-1,1]){const Y=s*(GAP/2-19);for(let j=-5;j<=5;j++)for(let k=-10;k<=10;k++){const d=k*k/90+j*j/22;if(d<1)R(d>.75?'#a9d8ee':d>.55?'#dff3fc':'#ffffff',X+k,cy+Y+j)}}}
 /* тропы от обоих берегов к точкам */
 for(const q of P)for(let j=-GAP/2-6;j<GAP/2+4;j++){if(Math.abs(j)<13)continue;for(let k=-6;k<=6;k++){const w=5+Math.sin(j*.6+q.x)*1.1;if(Math.abs(k)<w)R(Math.abs(k)>w-1.2?'#bfe2f2':(k*3+j*5)%11===0?'#cfe6f5':'#f6fcff',q.x+k,cy+j)}}
 for(const q of P)plate(x,q.x,cy+TOP,...ringOf(q))}
/* каменный круг с рунами */
function plate(x,X,Y,a,b){const R=(c,i,j)=>{x.fillStyle=c;x.fillRect(X+i|0,Y+j|0,1,1)};for(let j=-b-3;j<=b+4;j++)for(let i=-a-2;i<=a+2;i++){const d=(p,o=0)=>i*i/((a+p)*(a+p))+(j-o)*(j-o)/((b+p)*(b+p));if(d(0)>1){if(d(0,3)<1)R(d(-1,3)>1?'#16202f':'#4b5f78',i,j);else if(d(1)<1)R('#16202f',i,j);continue}
  const e=d(-4)>1,an=Math.atan2(j/b,i/a),t=Math.floor((an+Math.PI)/6.2832*16),fr=((an+Math.PI)/6.2832*16)%1;R(d(-1)>1?'#ffffff':e?(fr<.09?'#5b6f88':t%2?'#a9bccf':'#9aafc4'):d(-5.2)>1?'#5b6f88':(i*7+j*13)%17===0?'#e8f6fd':'#cfe4f2',i,j)}}

function polePlace(x){polePaint(x);const A=poleArt();for(const q of PTS)OBJ.push({x:q.x,y:q.y-3,cy:q.y,im:A[q.k]})}
const oval=(x,y,a,b,f,s,w=1,t0=0,t1=6.2832)=>{cx.beginPath();cx.ellipse(x,y,a,b,0,t0,t1);if(f){cx.fillStyle=f;cx.fill()}if(s){cx.strokeStyle=s;cx.lineWidth=w;cx.stroke()}};
/* под бойцами: переливы льда, цвет хозяина и ход захвата */
function poleWater(){const H=GAP/2-14,n=still?0:Math.round(LW/9);for(let i=0;i<n;i++){const X=(i*37.7+Math.sin(T*.25+i)*14)%LW,Y=(i*53%(H*2))-H,a=.5+.5*Math.sin(T*1.7+i*2.1);if(a<.35||PTS.some(q=>Math.abs(q.x-X)<27&&Math.abs(Y)<20))continue;cx.globalAlpha=a*.7;cx.fillStyle=i%3?'#8ff5d2':'#c4b4ff';cx.fillRect(X,MID-5+Y,2+a*5,1)}cx.globalAlpha=1;
 const L=B&&B.pts.length&&fightNow()?B.pts:PTS,pin=phase==='prep'&&pinOn;for(const q of L){const[a,b]=ringOf(q),x=q.x+.5,y=q.y-4.5;
  if(q.own!=null){const c=col(q.own)?'#ff6a52':'#4fa0ff';cx.globalAlpha=.42+.1*Math.sin(T*3+q.i);oval(x,y,a-5,b-5,c);cx.globalAlpha=1;oval(x,y,a-1.5,b-1.5,0,c,3);oval(x,y,a+.4,b+.4,0,'#ffffffaa',.8)
   if(q.k==='spring'||q.k==='light'){cx.globalAlpha=.13+.04*Math.sin(T*3);oval(x,y,POLE.near,POLE.near*.72,q.k==='spring'?'#ff9ab8':'#fff3b0');cx.globalAlpha=1}}
  if(pin){const k=pinAt===q.i;cx.globalAlpha=k?.35+.15*Math.sin(T*6):.16;oval(x,y,a-4,b-4,PCOL[q.k]);cx.globalAlpha=1;oval(x,y,a+3,b+3,0,k?'#fff':PCOL[q.k],k?2.4:1.4)}
  if(q.pr>0){const e=-1.5708+6.2832*Math.min(1,q.pr/POLE.cap);oval(x,y,a+2.5,b+2.5,0,'#16202f',5,-1.5708,e);oval(x,y,a+2.5,b+2.5,0,q.con&&T*4%1<.5?'#fff':col(q.by)?'#ff6a52':'#4fa0ff',3,-1.5708,e)}}}
function pennant(x,y,c,z=1){const w=still?0:Math.sin(T*5+x)*.7;cx.fillStyle='#16202f';cx.fillRect(x-1.2,y-10*z,2.4,11*z);cx.fillRect(x-.5,y-10.6*z,9*z+w,7.6*z);cx.fillStyle='#fff';cx.fillRect(x-.5,y-9.6*z,1,10*z);cx.fillStyle=c;cx.fillRect(x+.5,y-9.6*z,7*z+w,2*z);cx.fillRect(x+.5,y-7.6*z,5*z+w,1.8*z);cx.fillRect(x+.5,y-5.8*z,7*z+w,1.8*z)}
/* поверх бойцов: сияние над алтарём, луч, пар, свет маяка */
let RAY=null;FXV.ray=(s,q)=>{RAY={s,x:q.x,t:0};shake=.45;buzz([40,30,90]);sfx('boom');tune([660,880,1180,1560]);if(phase==='fight'){banner(G.mode==='duo'?tr('rayO',G.p[s].name):tr(s===me?'rayY':'rayF'),tr('rayD'),1500);/* луч летит через полполя: надпись встаёт на другой половине */$('ban').style.top=(flip()?1-s:s)?'26%':'74%'}};
FXV.cap=(q,s)=>{const c=col(s)?['#ff6a52','#ffd0c0','#fff']:['#4fa0ff','#bfe2ff','#fff'],y=vy(q.y);for(let i=0,n=[14,30,46][SET.parts];i<n;i++){const a=i/n*6.283,[A,Z]=ringOf(q);FX.push({x:q.x+Math.cos(a)*A,y:y-5+Math.sin(a)*Z,vx:Math.cos(a)*12,vy:-26-rnd(20),c:c[i%3],t:0,l:.4+rnd(.4)})}TX.push({x:q.x,y:y-34,s:tr('p_'+q.k),c:col(s)?'#ff9a86':'#9fd0ff',big:1,t:-.5});FXV.ring(q.x,q.y,26,c[0]);sfx(G.mode!=='duo'&&s!==me?'hit':'cast');if(G.mode!=='duo'&&s===me)buzz(20)};
function poleTop(){const L=B&&B.pts.length&&fightNow()?B.pts:PTS;for(const q of L){const y=q.y-5,own=q.own!=null;
  if(q.k==='altar'){if(!(RAY&&RAY.t<1.3)){const pw=B&&own?.6+.5*B.ch[q.own]/POLE.need:.55;for(let i=-15;i<=15;i++){const h=(24+Math.sin(i*.55+T*1.3)*7+Math.sin(i*1.3-T*2)*4)*(.7+pw*.5);for(let j=0;j<h;j+=1){const a=(1-j/h)*pw*(1-Math.abs(i)/17);if(a<.04)continue;cx.globalAlpha=Math.min(.8,a);cx.fillStyle=j<h*.45?'#5fe8b8':'#8f7bf0';cx.fillRect(q.x+i,y-48-j+Math.abs(i)*.7,1,1)}}cx.globalAlpha=1}
   if(!still&&rnd(1)<(own?.3:.1))FX.push({x:q.x+rnd(30)-15,y:y-10-rnd(26),vx:0,vy:-24,c:pick(['#fff','#5fe8b8','#c9b6f2']),t:0,l:.6})}
  else if(q.k==='gun'&&q.sh!=null&&B.t-q.sh<.35){const k=1-(B.t-q.sh)/.35;cx.globalAlpha=k;cx.fillStyle='#fff3b0';cx.beginPath();cx.arc(q.x+17,y-23,3+7*k,0,7);cx.fill();cx.globalAlpha=1;if(rnd(1)<.7)FX.push({x:q.x+17,y:y-23,vx:rnd(30)-6,vy:-10-rnd(12),c:pick(FIRE),t:0,l:.4})}
  else if(q.k==='store'){if(!still&&rnd(1)<(own?.1:.04))FX.push({x:q.x+rnd(34)-17,y:y-4-rnd(16),vx:0,vy:-14,c:pick(['#ffe58a','#fff']),t:0,l:.5})}
  else if(q.k==='spring'){if(!still&&rnd(1)<(own?.5:.25))FX.push({x:q.x+rnd(26)-13,y:y-5-rnd(6),vx:rnd(8)-4,vy:-30-rnd(10),c:pick(['#ffffff','#dffcf6','#b6fff0']),t:0,l:.8})}
  else if(q.k==='light'){const a=T*.9,n=own?2:1;for(let i=0;i<n;i++){const b=a+i*3.1416,X=Math.cos(b),Y=Math.sin(b)*.7,l=own?POLE.near:26;cx.globalAlpha=own?.3:.16;cx.fillStyle='#fff3b0';cx.beginPath();cx.moveTo(q.x,y-39);cx.lineTo(q.x+X*l-Y*9,y+Y*l+X*6);cx.lineTo(q.x+X*l+Y*9,y+Y*l-X*6);cx.fill()}cx.globalAlpha=1}}
 if(RAY&&RAY.t<1.5){const q=RAY,s=flip()?1-q.s:q.s,y0=MID-55,ty=CITY[1-s]-(s?0:8),f=s?1:-1,a=q.t<.25?q.t/.25:q.t>1.1?Math.max(0,(1.5-q.t)/.4):1,L=Math.abs(y0-ty)*Math.min(1,q.t/.28);
  for(let j=0;j<=L;j++){const y=y0+f*j,w=(13+Math.sin(j*.21-T*14)*4+Math.sin(j*.07+T*6)*3)*a,X=q.x+Math.sin(j*.06+T*5)*3;['#8f7bf0','#5fe8b8','#c9fff0','#ffffff'].forEach((c,k)=>{const W=w*(1-k*.25);cx.globalAlpha=[.35,.5,.75,.95][k]*a;cx.fillStyle=c;cx.fillRect(Math.round(X-W/2),y,Math.max(1,Math.round(W)),1)})}
  cx.globalAlpha=a;for(const[r,c]of[[20,'#5fe8b8'],[30,'#8f7bf0']]){const R=r*(.5+q.t);oval(q.x,ty,R*1.5,R*.6,0,c,2)}cx.globalAlpha=1;if(!still&&q.t>.25)for(let i=0;i<3;i++)FX.push({x:q.x+rnd(40)-20,y:ty+rnd(10)-5,vx:rnd(90)-45,vy:-20-rnd(50),c:pick(['#fff','#5fe8b8','#c9b6f2','#ffe58a']),t:0,l:.5})}}
function poleStepFx(dt){if(RAY&&(RAY.t+=dt)>1.6)RAY=null}
/* вымпелы над своими бойцами, перед боем ещё и дорожка к точке */
function polePins(){if(phase!=='prep')return;for(const u of field(P())){const t=PTS[u.pt];if(!t||drag&&drag.mv&&drag.u===u)continue;const q=pc(u.r,u.c),c=PCOL[t.k],sx=q.x,sy=q.y-20,ty=t.y+12,n=Math.max(2,Math.hypot(t.x-sx,ty-sy)/6|0),o=still?0:T*1.6%1;for(let i=1;i<n;i++){const k=(i+o)/n,X=sx+(t.x-sx)*k,Y=sy+(ty-sy)*k;if(Y>OY-3||k>1)continue;cx.fillStyle='#16202f';cx.fillRect(X-1.6,Y-1.6,3.2,3.2);cx.fillStyle=c;cx.fillRect(X-.9,Y-.9,1.8,1.8)}pennant(q.x+5,q.y-9,c)}}
function polePinsF(){for(const u of B.u)if(u.hp>0&&u.pt!=null&&!u.ill&&(G.mode==='duo'||u.side===me))pennant(u.x+5,vy(u.y)-10-u.z,PCOL[B.pts[u.pt].k],.75)}

/* ---------- Вымпелы: кто к какой точке ---------- */
let pinOn=false,pinAt=0;
const ptIn=q=>PTS.find(p=>Math.abs(q.x-p.x)<27&&q.y>p.y-(p.k==='altar'?52:36)&&q.y<p.y+15),pinNum=()=>PTS.map(q=>field(P()).filter(u=>u.pt===q.i).length);
function pinSet(i){if(phase!=='prep'||P().offer)return;sel=null;tipOff();if(pinOn&&pinAt===i&&i!=null)pinOn=false;else{pinOn=true;pinAt=i==null?PTS.length>>1:i}sfx('skill');ui()}
function pinTap(u){if(BL[u.type]||!u.f)return note(tr('pinNo'));if(u.pt===pinAt)delete u.pt;else{u.pt=pinAt;const q=pc(u.r,u.c);FXV.burst(q.x+5,vy(q.y-6),[PCOL[PTS[pinAt].k],'#fff'],12,45);buzz(12)}beep(u.pt===undefined?300:620,.07,'square',.05,u.pt===undefined?200:880);save();ui()}
function pinInfo(){const n=pinNum(),k=PTS[pinAt].k;return`<div class="pinb">${PTS.map(q=>`<button data-pin="${q.i}" aria-pressed="${q.i===pinAt}" aria-label="${tr('p_'+q.k)}" style="--pc:${PCOL[q.k]}"><img src="${poleIcon(q.k)}" alt=""><i>${n[q.i]}</i></button>`).join('')}</div><p class="sm"><b>${tr('p_'+k)}.</b> ${tr('ps_'+k,k==='store'?POLE.store():POLE.need)} <em>${tr('pinHow')}</em></p>`}
const poleTxt=k=>tr('pd_'+k,k==='store'?POLE.store():POLE.need);
$('info').addEventListener('click',e=>{const b=e.target.closest('[data-pin]');if(b){pinAt=+b.dataset.pin;sfx('tap');ui()}});
function pinSheet(){const n=pinNum();sheet(`<h2>${tr('pins')}</h2><p class="note">${tr('pinsD')}</p><div class="lst">${PTS.map(q=>`<button data-p="${q.i}"><img src="${poleIcon(q.k)}" alt=""><p><b>${tr('p_'+q.k)}: ${n[q.i]}</b><br>${poleTxt(q.k)}</p></button>`).join('')}</div><div class="two2"><button class="big" id="pnC">${tr('pinClr')}</button><button class="hot big" id="pnE">${tr('pinEven')}</button></div>`,true);
 $('sheet').querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>{closeSheet();pinOn=false;pinSet(+b.dataset.p)});const done=()=>{closeSheet();pinOn=false;save();ui()};$('pnC').onclick=()=>{for(const u of P().units)delete u.pt;sfx('jump');done()};$('pnE').onclick=()=>{botFlags(P(),'norm');tune([440,560,700]);done()}}
/* шкала Сияния под здоровьем */
function glowHud(o,fg){const on=G.rule==='pole';o.forEach((i,k)=>{const w=$('hb'+k).parentNode;let e=w.parentNode.querySelector('.glow');if(!e){if(!on)return;e=document.createElement('div');e.className='glow';e.innerHTML='<i></i><b></b>';w.after(e)}e.hidden=!on;if(!on)return;const v=fg?B.ch[i]:G.p[i].glow||0,t=Math.floor(v)+'/'+POLE.need;if(e.lastChild.textContent===t)return;e.lastChild.textContent=t;e.firstChild.style.transform=`scaleX(${v/POLE.need})`;e.classList.toggle('hot2',v>POLE.need*.8);e.title=tr('glow')})}
