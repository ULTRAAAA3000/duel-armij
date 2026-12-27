/* ---------- Картинка боя ---------- */
/* размеры картинки зависят от карты: view() пересчитывает их после setMap */
const TOP=15;let LW=144,LH=202,OY=94,BY=179,UY=198,ZY=88,CITW=78,TZ=1,mapSeen=-1,OBJ=[];
function view(){if(mapSeen===MAPN)return;mapSeen=MAPN;LW=GW;ZY=MID-8;OY=24+ROWS*CH+GAP;BY=OY+ROWS*CH+25;LH=BY+(BENCH?23:3);UY=BY+19;CITW=2*(K.half+13);Z.k=1;paint();fit()}
let FX=[],TX=[],BOLT=[],BEAM=[],shake=0,T=0,cast3=[null,null];
const isNet=()=>G&&G.mode==='net',P=()=>G.p[me];
const flip=()=>isNet()&&me===1,vy=y=>flip()?2*MID-y:y,col=s=>isNet()?(s===me?0:1):s;
const still=matchMedia('(prefers-reduced-motion:reduce)').matches,calm=()=>still||!SET.shake;
Object.assign(FXV,{
 burst(x,y,c,n,v=40){n=Math.ceil(n*[.4,1,1.7][SET.parts]);y=vy(y)-7;for(let i=0;i<n&&FX.length<700;i++){const a=rnd(6.28),q=rnd(v);FX.push({x,y,vx:Math.cos(a)*q,vy:Math.sin(a)*q-15,c:Array.isArray(c)?pick(c):c,t:0,l:.25+rnd(.4)})}},
 say(x,y,s,c,big){if(!SET.nums&&typeof s==='number')return;if(TX.length<40)TX.push({x:x+rnd(16)-8,y:vy(y)-18-rnd(5),s,c,big,t:0})},
 ring(x,y,r,c){FX.push({ring:r,x,y:vy(y)-6,c,t:0,l:.4})},
 bolt(x,y,c='#6df0e6'){y=vy(y);const p=[[x,y-6]];let a=x;for(let q=y-20;q>-26;q-=14){a+=rnd(16)-8;p.push([a,q])}BOLT.push({p,c,t:0})},
 beam(x,y,X,Y,c){BEAM.push({x,y:vy(y)-7,X,Y:vy(Y)-7,c,t:0})},
 snd(k){sfx(k)},shake(){shake=.3;buzz(30)},
 act(s,k){if(k>2)return;const h=B.hero[s];cast3[s]={t:0,k};callout(s,h,k);const tq=tierOf(heroLv(G.p[s].lv||LV0()));FXV.burst(CX,s?48:2*MID-42,[HERO[h].at,'#fff',tq?tq[1]:'#fff'],(k===2?40:16)*(tq?1.5:1),k===2?90:50);if(tq)FXV.ring(CX,s?40:2*MID-37,k===2?60:26,tq[1]);if(k===2)FXV.ring(CX,s?40:2*MID-37,46*K.rk,HERO[h].at)}});
const HIMG={};for(const k in PORT){HIMG[k]=new Image();HIMG[k].src=PORT[k][1]}
const cv=$('cv');let cx=cv.getContext('2d'),S=2,bg=null;
const seeded=s=>()=>(s=(s*16807)%2147483647)/2147483647;
/* фон карты: снег, клетки, вода, мосты. Камни и скалы стоят выше, их рисует obj() вместе с бойцами */
function paint(){bg=document.createElement('canvas');bg.width=LW;bg.height=LH+TOP;const x=bg.getContext('2d'),r=seeded(77+SIZES.indexOf(G&&G.size||'s')*9+KINDS.indexOf(KIND)),R=(c,a,b,w=1,h=1)=>{x.fillStyle=c;x.fillRect(a|0,(b|0)+TOP,w|0,h|0)},area=LW/144,top=OY-GAP;
 R('#cfd3ec',0,-TOP,LW,ZY+TOP);R('#dcedf8',0,ZY,LW,LH-ZY);
 for(let i=0;i<340*area*(LH/202);i++){R(r()<.5?'#bcc1e0':'#e3e6f6',r()*LW,r()*(ZY-4+TOP)-TOP,r()<.3?3:1);R(r()<.5?'#c3dcee':'#ffffff',r()*LW,ZY+7+r()*(BY-ZY-8),r()<.3?3:1)}
 for(const s of[0,1])for(let j=0;j<ROWS;j++)for(let i=0;i<COLS;i++){const y=(s?24:OY)+j*CH+TOP;if(blkd(s?ROWS-1-j:j,i)){x.fillStyle=s?'#8d90c455':'#7fb4da66';x.fillRect(6+i*CW,y,CW,CH);continue}x.fillStyle=(i+j)%2?(s?'#8d90c438':'#7fb4da3d'):'#ffffff40';x.fillRect(6+i*CW,y,CW,CH);x.fillStyle=s?'#8d90c455':'#7fb4da55';x.fillRect(6+i*CW,y,1,1)}
 for(let i=0;i<8*area;i++){const a=r()*LW,b=26+r()*(top-30);R('#a3a9d2',a,b,4,2);R('#f4f5fd',a,b-1,3,1)}
 for(let i=0;i<9*area;i++){const a=r()*LW,b=OY+3+r()*(ROWS*CH-4);R('#9cc6e2',a,b,4,2);R('#ffffff',a,b-1,3,1)}
 /* граница двух земель: мягкий снежный вал */
 for(let i=0;i<LW;i++){const w=Math.round(Math.sin(i*.17)*1.6+Math.sin(i*.07)*1.4);for(let k=-4;k<5;k++)if((i*7+k*5)%9>Math.abs(k)+1)R(k<0?'#dfe3f4':'#eef7fc',i,ZY+w+k);if(KIND==='field'||KIND==='rocks')R('#b3c9e4',i,ZY+w+3,1,1)}
 if(KIND==='field')for(let i=0;i<5*area;i++){const a=8+r()*(LW-20),b=ZY-3+r()*6;for(let k=0;k<4;k++)R('#a9c3df',a+k*5,b+(k%2)*3,2,2)}
 OBJ=[];const edge=(X,y,h)=>Math.round(Math.sin(X*.33+y)+Math.sin(X*.13+h)*1.2);
 for(const o of OBS){
  if(o.t==='water'){const y0=o.y0-4,h=o.y1-o.y0;for(let i=Math.max(0,o.x0);i<Math.min(LW,o.x1);i++){const w=edge(i,0,2);R('#ffffff',i,y0+w-2,1,2);R('#8fc4e4',i,y0+w,1,1);R('#1e6fae',i,y0+w+1,1,h-1);R('#2a86c6',i,y0+w+2,1,Math.max(2,h*.35));R('#17588f',i,y0+w+h-3,1,2);R('#8fc4e4',i,y0+w+h,1,1);R('#ffffff',i,y0+w+h+1,1,2)}}
  if(o.t==='lake'){const cx0=(o.x0+o.x1)/2,cy=(o.y0+o.y1)/2-3,W=(o.x1-o.x0)/2+1,H=(o.y1-o.y0)/2+1;for(let j=-H-2;j<=H+2;j++)for(let i=-W-3;i<=W+3;i++){const d=q=>{const a=Math.abs(i)/(W+q),b=Math.abs(j)/(H+q);return a*a*a*a+b*b*b*b},n=edge(i,j,3)*.35;if(d(3+n)<1)R('#ffffff',cx0+i,cy+j);if(d(1+n)<1)R('#8fc4e4',cx0+i,cy+j);if(d(n)<1)R(j<-H*.3?'#17588f':j>H*.55?'#2a86c6':'#1e6fae',cx0+i,cy+j)}}
  if(o.t==='cliff')OBJ.push({x:o.x0,y:o.y1,cy:MID,im:cliffPic(Math.max(-6,o.x0),Math.min(LW+6,o.x1),o.y1-o.y0,r),cliff:1,X:Math.max(-6,o.x0)});
  if(o.t==='rock'){R('#6d9cc455',o.x-o.r-1,o.y-1,o.r*2+3,4);OBJ.push({x:o.x,y:o.y,cy:o.y,im:rockPic(o.r,r)})}}
 /* мосты там, где в реке проходы */
 if(KIND==='river'){const b=OBS.filter(o=>o.t==='water');for(let i=1;i<b.length;i++){const a=b[i-1].x1-1,w=b[i].x0-a+1,y=b[i].y0-8,h=b[i].y1-b[i].y0+9;R('#3d2a1a',a-1,y+1,w+2,h);for(let k=0;k<h-1;k+=4){R('#c89a62',a+1,y+1+k,w-2,3);R('#e4bd85',a+1,y+1+k,w-2,1);R('#8a5f38',a+1,y+4+k,w-2,1)}for(const e of[a-1,a+w-1]){R('#6b4a2c',e,y-1,2,h+2);for(const u of[y-3,y+h-3]){R('#3d2a1a',e-1,u,4,6);R('#ffffff',e-1,u-1,4,2)}}for(let k=0;k<w/3;k++)R('#ffffffcc',a+2+r()*(w-5),y+2+r()*(h-4),2,1)}}
 R('#123a5e',0,BY-1,LW,LH-BY+1);R('#ffffff',0,BY-1,LW,1);for(let j=0;j<3;j++)R('#1a4c78',0,BY+j*8,LW,7);for(let i=0;i<BENCH;i++){R('#0d2c49',7+i*CW,BY+1,20,21);R('#2a6a9e',8+i*CW,BY+2,18,19);R('#5fa3d0',8+i*CW,BY+18,18,3)}if(PTS.length)polePlace(x)}
/* валун со снежной шапкой */
function rockPic(rad,r){const w=Math.round(rad*2+4),h=Math.round(rad*2+5),c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d'),m=w/2,k=1+r()*9;const ins=(i,j,p)=>{const a=(i+.5-m)/(rad+1-p),b=(j+.5-h/2)/(h/2-p);return a*a+b*b*(b>0?.72:1)+Math.sin(i*.9+j*.5+k)*.09<1};
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){if(!ins(i,j,0))continue;let q='#16202f';if(ins(i,j,1.1)){const t=j/h+(i/w-.5)*.35;q=t<.3+Math.sin(i*1.1+k)*.05?'#ffffff':t<.38?'#cfe6f5':(i*3+j*5+(k|0))%11===0?'#8fa3b8':t<.62?'#7b90a8':t<.82?'#61758e':'#485a73'}x.fillStyle=q;x.fillRect(i,j,1,1)}return c}
/* скальная гряда: отвесная стена со снегом наверху и сосульками */
function cliffPic(a,b,d,r){const w=Math.max(4,Math.round(b-a)),up=11,h=Math.round(d)+up+2,c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d'),R=(q,i,j,ww=1,hh=1)=>{x.fillStyle=q;x.fillRect(i|0,j|0,ww|0,hh|0)};
 for(let i=0;i<w;i++){const X=i+a,t=Math.round(2+Math.sin(X*.21)*1.6+Math.sin(X*.53)*1.1+(X%23<3?2:0)),e=Math.min(i,w-1-i),ed=e<2&&a>-6+(i<w/2?0:-99)?2-e:0,face=h-12+Math.round(Math.sin(X*.3));if(e===0){R('#16202f',i,t+3,1,h-t-5);continue}
  R('#16202f',i,t+ed,1,h-t-ed);R('#ffffff',i,t+1+ed,1,face-t-1);if((X*7|0)%5===0)R('#cfe6f5',i,t+3+(X*3|0)%Math.max(1,face-t-4),1,1);R('#a9cfe8',i,face-1,1,1);R((X/5|0)%2?'#7b90a8':'#6b8099',i,face,1,h-face-1);if((X|0)%5===0)R('#485a73',i,face+1,1,h-face-3);R('#54687f',i,h-4,1,3);if((X|0)%7<2)R('#e6f6ff',i,face,1,2+(X|0)%3)}
 for(let k=0;k<w/16;k++){const i=3+r()*(w-9),j=6+r()*Math.max(1,h-22);R('#8fb8d6',i,j+2,6,1);R('#7b90a8',i+1,j,4,2);R('#ffffff',i+1,j-1,3,1)}return c}
function obj(o){const y=o.cliff?o.y:vy(o.y);cx.drawImage(o.im,o.cliff?o.X:o.x-o.im.width/2,o.cliff?y-o.im.height-1:y-o.im.height+4)}
/* бойцы и камни вместе, кто ниже, тот ближе */
function layered(l,yOf,f){const o=OBJ.map(q=>({q,y:q.cliff?MID:vy(q.y)})).sort((a,b)=>a.y-b.y);let i=0;for(const u of l){const y=yOf(u);while(i<o.length&&o[i].y<=y)obj(o[i++].q);f(u)}while(i<o.length)obj(o[i++].q)}
/* камера: холст занимает всю сцену, Z.k приближение (1 = поле целиком), Z.x и Z.y точка поля в центре экрана */
const Z={k:1,x:72,y:108,max:3};let S0=2,DP=1,OX=0,OY0=0;
function fit(){const st=$('stage'),w=st.clientWidth,h=st.clientHeight;if(!w||!h)return;DP=window.devicePixelRatio||1;const k=Math.min(w/LW,h/(LH+TOP));S0=Math.max(.5,k*DP);S0=S0>=3?Math.floor(S0*2)/2:S0;cv.width=Math.round(w*DP);cv.height=Math.round(h*DP);cv.style.width=w+'px';cv.style.height=h+'px';Z.max=Math.max(2,4/(S0/DP));cam()}
function cam(){Z.k=clamp(Z.k,1,Z.max);S=S0*Z.k;const ax=(v,len,c)=>{const half=c/S/2;return len<=half*2?len/2:clamp(v,half,len-half)};Z.x=ax(Z.x,LW,cv.width);Z.y=ax(Z.y,LH+TOP,cv.height);OX=Math.round(cv.width/2-Z.x*S);OY0=Math.round(cv.height/2-Z.y*S);TZ=clamp(2.1/(S/DP),1,1.5);const a=$('zIn'),b=$('zOut');if(a){a.disabled=Z.k>=Z.max-.01;b.disabled=Z.k<=1.01}}
/* точка экрана в точку поля и обратно; y поля считается от TOP */
const toField=(X,Y)=>{const b=cv.getBoundingClientRect();return{x:((X-b.left)*DP-OX)/S,y:((Y-b.top)*DP-OY0)/S-TOP}},toScreen=(x,y)=>{const b=cv.getBoundingClientRect();return{x:b.left+(x*S+OX)/DP,y:b.top+((y+TOP)*S+OY0)/DP}};
/* приблизить так, чтобы точка экрана X,Y осталась на месте */
function zoomAt(k,X,Y){const q=toField(X,Y);Z.k=clamp(k,1,Z.max);const n=S0*Z.k,b=cv.getBoundingClientRect();Z.x=q.x-((X-b.left)*DP-cv.width/2)/n;Z.y=q.y+TOP-((Y-b.top)*DP-cv.height/2)/n;cam()}
/* плавное приближение кнопками */
let zGo=null;const zoomTo=k=>{zGo=clamp(k,1,Z.max)};
function zoomStep(dt){if(zGo!==null){const b=cv.getBoundingClientRect(),n=Z.k+(zGo-Z.k)*Math.min(1,dt*14);if(Math.abs(zGo-n)<.01){zoomAt(zGo,b.left+b.width/2,b.top+b.height/2);zGo=null}else zoomAt(n,b.left+b.width/2,b.top+b.height/2)}}
/* показать клетку, если она за краем экрана */
function lookAt(x,y){if(Z.k<=1.01)return;const w=cv.width/S/2-16,h=cv.height/S/2-20,Y=y+TOP;if(Math.abs(x-Z.x)>w)Z.x=x+(x<Z.x?w:-w);if(Math.abs(Y-Z.y)>h)Z.y=Y+(Y<Z.y?h:-h);cam()}
new ResizeObserver(fit).observe($('stage'));
function text(s,x,y,c,size=10){size*=TZ;cx.font=`700 ${size}px Pix,monospace`;cx.textAlign='center';cx.lineWidth=2;cx.lineJoin='round';cx.strokeStyle='#0b1f3a';cx.strokeText(s,x,y);cx.fillStyle=c;cx.fillText(s,x,y)}
function pips(n,x,y){for(let i=1;i<n;i++){const a=x-(n-2)*3+(i-1)*6;cx.fillStyle='#16202f';cx.fillRect(a-1.5,y-3,3,7);cx.fillRect(a-3.5,y-1,7,3);cx.fillRect(a-2.5,y-2,5,5);cx.fillStyle='#ffc83d';cx.fillRect(a-.5,y-2,1,5);cx.fillRect(a-2.5,y,5,1);cx.fillRect(a-1.5,y-1,3,3);cx.fillStyle='#fff3b0';cx.fillRect(a-.5,y-1,1,1)}}
function drawU(type,side,x,y,o={}){
 const s=SP[type][side],im=o.ghost?s.g:o.flash?s.f:o.ice?s.i:o.ill?s.p:s.n,w=im.width,h=im.height;
 if(!o.ghost&&!BL[type]&&type!=='wallv'){cx.fillStyle=side?'#a32a1c77':'#1f55b077';cx.beginPath();cx.ellipse(x,y+.5,7.5,2.6,0,0,7);cx.fill()}
 cx.save();cx.translate(x,y+1-(o.z||0));if(o.rot)cx.rotate(o.rot);if(o.face<0)cx.scale(-1,1);if(o.sq)cx.scale(1+o.sq,1-o.sq);if(o.big)cx.scale(o.big,o.big);if(o.ill)cx.globalAlpha*=.75;cx.drawImage(im,-w/2,-h);cx.restore();
 if(o.star>1)pips(o.star,x,y-h-(o.bar?4.5:1))}
function drawB(b,side,x,y,o={}){
 if(b.hp<=0){cx.fillStyle='#16202f';cx.fillRect(x-8,y-4,16,5);cx.fillStyle='#7cc3ec';cx.fillRect(x-7,y-3,5,3);cx.fillRect(x+1,y-4,6,4);cx.fillStyle='#fff';cx.fillRect(x-3,y-5,5,3);return}
 if(b.type==='decoy'){drawU(b.as,side,x,y,o);text('?',x+7,y-9,'#ffc83d',9)}else drawU(b.type==='wall'&&b.rot?'wallv':b.type,side,x,y+(b.type==='wall'&&b.rot?2:0),o);
 if(b.hp<.995){const h=SP[b.type==='decoy'?b.as:b.type][0].n.height;cx.fillStyle='#16202f';cx.fillRect(x-8,y-h-3,16,3.4);cx.fillStyle='#ffc83d';cx.fillRect(x-7.3,y-h-2.3,14.6*b.hp,2)}}
function castle(side,top,frac,hit,hero,s){const y=top?-7:BY-32,c=citPic(side,CITW),W=CX-CITW/2;cx.save();if(hit>0&&!calm())cx.translate(rnd(2)-1,0);cx.drawImage(c,W,y);cx.fillStyle='#16202f';
 if(frac<.7){cx.fillRect(W+15,y+21,1,6);cx.fillRect(W+16,y+23,3,1);cx.fillRect(W+CITW-23,y+20,1,5);cx.fillRect(W+CITW-25,y+22,2,1)}if(frac<.4){cx.fillRect(W+3,y+18,5,3);cx.fillRect(W+5,y+21,1,5);cx.fillRect(W+CITW-14,y+17,6,2);cx.fillRect(W+CITW-12,y+19,1,7)}
 if(frac<.35&&phase!=='prep'&&rnd(1)<.3)FX.push({x:W+3+rnd(CITW-6),y:y+14,vx:0,vy:-14,c:pick(['#5d6a73','#ff8a2a','#ffc83d']),t:0,l:.7});
 const im=HIMG[hero];if(im&&im.complete&&im.width){const q=cast3[s],k=q?Math.sin(Math.min(1,q.t/.7)*Math.PI):B&&B.hsw?B.hsw[s]*1.2:0,b=still?0:Math.sin(T*2.4+s)*.35,w=16.5,h=22;cx.fillStyle='#16202f55';cx.fillRect(CX-6,y+13,12,1.5);cx.imageSmoothingEnabled=true;cx.imageSmoothingQuality='high';if(q&&q.k===2){cx.globalAlpha=.5*k;cx.fillStyle=HERO[hero].at;cx.beginPath();cx.arc(CX,y+5,15*k,0,7);cx.fill();cx.globalAlpha=1}
  const tq=tierOf(heroLv(G.p[s].lv||LV0()));if(tq){cx.globalAlpha=.3+.12*Math.sin(T*3+s);cx.fillStyle=tq[1];cx.beginPath();cx.ellipse(CX,y+4,10.5,12.5,0,0,7);cx.fill();cx.globalAlpha=1;if(!still&&rnd(1)<.22)FX.push({x:CX-9+rnd(18),y:y+12,vx:0,vy:-20-rnd(14),c:tq[1+(rnd(2)|0)],t:0,l:.5})}
  const z=1+k*(q&&q.k===2?.28:.12);cx.drawImage(im,CX-w*z/2,y+15.5-h*z-b-k*2,w*z,h*z);cx.imageSmoothingEnabled=false}
 if(fightNow()&&B.citgod[s]>0){cx.strokeStyle='#bff2ff';cx.lineWidth=1.5;cx.globalAlpha=.6+.3*Math.sin(T*8);cx.beginPath();cx.ellipse(CX,y+17,CITW/2+6,20,0,0,7);cx.stroke();cx.globalAlpha=1}
 cx.restore()}
const pc=(r,c)=>cell(0,r,c),bx=c=>6+c*CW+CW/2,fightNow=()=>phase==='fight'||phase==='result'||(phase==='end'&&B);
function water(){if(PTS.length)poleWater();for(const o of OBS){if(o.r||o.t==='cliff')continue;const l=o.t==='lake'?8:1,a0=Math.max(0,o.x0)+l,w=Math.min(LW,o.x1)-l-a0,h=o.y1-o.y0,y=o.y0-3+(l>1?3:0),H=h-(l>1?7:4);if(w<8)continue;const n=Math.ceil(w*h/110);
  cx.fillStyle='#9ad8f5';for(let i=0;i<n;i++){const X=(i*23+T*(l>1?2.5:6)*(1+i%3*.4))%w;cx.fillRect(Math.round(a0+X),y+1+(i*5)%Math.max(2,H),Math.min(4,w-X),1)}
  for(let i=0;i<Math.ceil(w/40);i++){const W=9+i%3*2;if(w<W+4)continue;const X=l>1?(Math.sin(T*.12+i*2.3)+1)/2*(w-W):(i*37+T*2.2*(1+i%2*.5))%(w-W),a=a0+X|0,b=y+2+(i*7)%Math.max(2,H-3);cx.fillStyle='#8fc4e4';cx.fillRect(a,b+2,W,1);cx.fillStyle='#fff';cx.fillRect(a,b,W,2);cx.fillRect(a+2,b-1,5,1)}}}
/* захваченные клетки: флажок и цвет хозяина */
function flags(out,top,c){for(const k of out){const x=6+k*CW,y=top?OY-GAP-CH:OY;cx.fillStyle=c?'#e8492f44':'#3f86ee44';cx.fillRect(x,y,CW,CH);cx.strokeStyle=c?'#e8492f':'#3f86ee';cx.lineWidth=1;cx.setLineDash([3,2]);cx.strokeRect(x+.8,y+.8,CW-1.6,CH-1.6);cx.setLineDash([]);cx.fillStyle='#16202f';cx.fillRect(x+3,y+3,1,8);cx.fillStyle=TEAM[c].T;cx.fillRect(x+4,y+3,5+Math.round(Math.sin(T*4+k)*.6),4)}}
function draw(){view();cx.setTransform(1,0,0,1,0,0);cx.clearRect(0,0,cv.width,cv.height);cx.setTransform(S,0,0,S,OX,OY0);cx.save();cx.beginPath();cx.rect(0,0,LW,LH+TOP);cx.clip();drawAll();cx.restore()}
function drawAll(){
 cx.imageSmoothingEnabled=false;cx.drawImage(bg,0,0);cx.translate(0,TOP);if(shake>0&&!calm())cx.translate(rnd(3)-1.5,rnd(3)-1.5);water();
 if(!G)return;const p=P(),mc=col(me),ec=1-mc,fight=fightNow(),bot=fight&&!isNet()?0:me,top=1-bot;
 flags(G.p[bot].out,1,col(bot));flags(G.p[top].out,0,col(top));
 castle(col(top),1,(fight?B.cit[top]/B.max[top]:G.p[top].hp/maxOf(G.p[top])),fight&&B.chit[top],G.p[top].hero,top);castle(col(bot),0,(fight?B.cit[bot]/B.max[bot]:G.p[bot].hp/maxOf(G.p[bot])),fight&&B.chit[bot],G.p[bot].hero,bot);
 fight?drawFight(p,mc):drawPrep(p,mc,ec);
 for(const f of FX){if(f.ring){cx.globalAlpha=Math.max(0,1-f.t/f.l);cx.strokeStyle=f.c;cx.lineWidth=2;cx.beginPath();cx.arc(f.x,f.y,f.ring*(.4+.6*f.t/f.l),0,7);cx.stroke();cx.globalAlpha=1}else{cx.fillStyle=f.c;cx.fillRect(Math.round(f.x*2)/2,Math.round(f.y*2)/2,1.5,1.5)}}
 for(const b of BOLT){cx.strokeStyle=b.c;cx.lineWidth=3;for(let i=0;i<2;i++){cx.beginPath();b.p.forEach((q,j)=>j?cx.lineTo(q[0],q[1]):cx.moveTo(q[0],q[1]));cx.stroke();cx.strokeStyle='#fff';cx.lineWidth=1}}
 for(const b of BEAM){cx.globalAlpha=1-b.t/.3;for(const[c,w]of[[b.c,3.5],['#fff',1.2]]){cx.strokeStyle=c;cx.lineWidth=w;cx.beginPath();cx.moveTo(b.x,b.y);cx.lineTo(b.X,b.Y);cx.stroke()}cx.globalAlpha=1}
 for(const t of TX)text(t.s,t.x,Math.max(2,t.y),t.c,t.big?11:t.c==='#ffc83d'?9.5:7.5);
 if(aim&&B){const q=ap||{x:CX,y:60},D=HERO[B.hero[aim.s]],r=D.aim[aim.k-1]*K.rk;cx.fillStyle='#0b2a4a33';cx.fillRect(0,-TOP,LW,BY-1+TOP);const a=B.hero[aim.s]==='oracle'?'v':D.ax;cx.fillStyle='#ffc83d2e';cx.strokeStyle='#ffc83d';cx.lineWidth=1.5;cx.beginPath();a==='v'?cx.rect(q.x-r,12,r*2,BY-25):a==='h'?cx.rect(3,q.y-r,LW-6,r*2):cx.arc(q.x,q.y,r+Math.sin(T*6)*.7,0,7);cx.fill();cx.stroke();cx.fillStyle='#ffc83d';cx.fillRect(q.x-3,q.y-.75,6,1.5);cx.fillRect(q.x-.75,q.y-3,1.5,6)}}
/* красная клетка, если постройка на ней кого-нибудь замурует; ответ помним, пока палец на той же клетке */
let dsK='',dsV=false;function dragSeals(p,q){const u=drag.u,k=[q.r,q.c,u.type,u.rot,u.r,u.c,p.blds.length,p.units.length].join();if(k===dsK)return dsV;dsK=k;if(u.type==='trap'||q.r<0||!ownCell(p,q.r,q.c))return dsV=false;const n=sealed(p),i=p.blds.indexOf(u),l=[...p.blds];if(i>=0)l.splice(i,1);const o=l.find(b=>b.r===q.r&&b.c===q.c);if(o)l[l.indexOf(o)]={...o,r:u.r,c:u.c};return dsV=sealed({blds:[...l,{...u,r:q.r,c:q.c}]})>n}
function drawPrep(p,mc,ec){
 cx.fillStyle=G.mode==='exp'?'#2c477033':'#2c477077';cx.fillRect(0,-TOP,LW,(PTS.length?OY-GAP+1:OY-GAP/2-5)+TOP);
 const spy=p.hero==='spy'||G.mode==='exp',L=G.p[1-me].last;
 for(const u of[...L].sort((a,b)=>b.r-a.r)){if(u.type==='trap'&&!spy)continue;const q=cell(1,u.r,u.c);cx.globalAlpha=.7;drawU(u.type==='wall'&&u.rot?'wallv':u.type,ec,q.x,q.y+(u.rot?2:0),{ghost:G.mode!=='exp',star:u.star,big:u.mul?U[u.type].boss:1});cx.globalAlpha=1;if(spy&&u.fake)text(u.type==='trap'?'!':'?',q.x+6,q.y-8,'#ff8b74',10)}
 if(!L.length)text(tr('fog'),CX,28+ROWS*CH/2,'#e9f6ff',9.5);
 if(phase==='hand')return;const cells=[];for(let r=-1;r<ROWS;r++)for(let c=0;c<COLS;c++)if(ownCell(p,r,c))cells.push([r,c]);
 if(drag&&drag.mv||sel){const nb=drag&&drag.mv?drag.b:sel&&BL[sel.type],pu=drag&&drag.buy?.5+.5*Math.sin(T*6):0;cx.fillStyle=`rgba(255,232,138,${.4+.22*pu})`;for(const[r,c]of cells)if(!atF(p,r,c)&&!(nb&&r<0)){const q=pc(r,c);cx.fillRect(q.x-10,q.y-16,CW-2,CH-2)}}
 if(drag&&drag.mv){const q=slot(drag.x,drag.y);if(q){cx.fillStyle='#ffc83daa';if(q.f){const z=pc(q.r,q.c),o=atF(p,q.r,q.c),bad=!ownCell(p,q.r,q.c)||drag.b&&dragSeals(p,q)||drag.b&&q.r<0||drag.buy&&o&&(drag.b||BL[o.type]);if(bad)cx.fillStyle='#e8492f99';cx.fillRect(z.x-11,z.y-17,CW,CH);const R=drag.u.type==='dome'?33:(U[drag.u.type]||BL[drag.u.type]).rng;if(!bad&&R>30){cx.strokeStyle='#d9992a';cx.lineWidth=1;cx.setLineDash([3,3]);cx.beginPath();cx.arc(z.x,z.y-6,R,0,7);cx.stroke();cx.setLineDash([])}}else if(!drag.b)cx.fillRect(7+q.c*CW,BY+1,20,21)}}
 if(sel&&(['tower','dome','fire','totem'].includes(sel.type)||U[sel.type]&&sel.f&&U[sel.type].rng>30)){const q=pc(sel.r,sel.c);cx.strokeStyle='#d9992a';cx.lineWidth=1;cx.setLineDash([3,3]);cx.beginPath();cx.arc(q.x,q.y-6,sel.type==='dome'?33:(U[sel.type]||BL[sel.type]).rng,0,7);cx.stroke();cx.setLineDash([])}
 for(const u of glow){if(drag&&drag.mv&&drag.u===u)continue;const q=pc(u.r,u.c),k=.55+.25*Math.sin(T*4+u.c);cx.strokeStyle=`rgba(255,170,30,${k})`;cx.lineWidth=1.6;cx.strokeRect(q.x-9.6,q.y-15.6,19.2,18.2);cx.fillStyle=`rgba(255,214,90,${k*.35})`;cx.fillRect(q.x-9.6,q.y-15.6,19.2,18.2)}
 const all=[...p.units.filter(u=>u.f),...p.blds].sort((a,b)=>a.r-b.r);
 if(tipU&&tipU!==sel&&(all.includes(tipU)||tipU.f===false)){const q=tipU.f===false?{x:bx(tipU.c),y:UY}:pc(tipU.r,tipU.c);cx.strokeStyle='#fff';cx.lineWidth=1.4;cx.strokeRect(q.x-10,q.y-17,20,19)}
 layered([...all,...bench(p)],u=>u.f===false?1e9:pc(u.r,u.c).y,u=>{if(drag&&drag.mv&&drag.u===u)return;const b=!!BL[u.type],q=b||u.f?pc(u.r,u.c):{x:bx(u.c),y:UY};
  if(sel===u){cx.strokeStyle='#0b1f3a';cx.lineWidth=1.8;cx.strokeRect(q.x-10,q.y-17,20,19)}
  let pop=u.pop?Math.max(0,1-(T-u.pop)*4):0,z=pop*8;
  /* покупка падает сверху и поднимает снег */
  if(u.fall){const k=(T-u.fall)/.26;if(k<1&&!still){z=(1-k*k)*u.fh;pop=0}else{delete u.fall;u.pop=T;pop=1;z=0;FX.push({ring:13,x:q.x,y:q.y-1,c:'#fff',t:0,l:.32});for(let i=0,n=Math.ceil((b?22:14)*[.4,1,1.7][SET.parts]);i<n;i++){const s=i%2?1:-1;FX.push({x:q.x+s*rnd(8),y:q.y+rnd(2),vx:s*(14+rnd(42)),vy:-8-rnd(26),c:pick(['#fff','#dff3ff','#9cc6e2']),t:0,l:.25+rnd(.3)})}beep(b?95:130,.12,'square',.07,45);buzz(15);if(b)shake=.12}if(z>3){cx.fillStyle='#0b2a4a44';cx.beginPath();const e=Math.max(0,k);cx.ellipse(q.x,q.y,8*e+2,2.6*e+1,0,0,7);cx.fill()}}
  if(b)drawB(u,mc,q.x,q.y,{z,sq:pop*.18});else drawU(u.type,mc,q.x,q.y,{star:u.star,z,sq:still?0:Math.sin(T*3+u.id)*.02+pop*.2})});
 if(drag&&drag.mv&&!drag.out)drag.b?drawB(drag.u,mc,drag.x,drag.y+8,{z:3}):drawU(drag.u.type,mc,drag.x,drag.y+8,{star:drag.u.star,z:3});
 if(PTS.length){polePins();poleTop()}
 if(phase==='wait'){cx.fillStyle='#0b2a4a99';cx.fillRect(0,OY,LW,BY-1-OY);text(tr('waiting'),CX,OY+ROWS*CH/2+6,'#e9f6ff',11)}}
function drawFight(p,mc){
 if(G.mode!=='duo')for(const u of bench(p))drawU(u.type,mc,bx(u.c),UY,{star:u.star});if(!B)return;
 for(const z of B.zones){if(z.up||z.hole){zoneFx(z);continue}const g=z.h;cx.fillStyle=g?`rgba(125,240,170,${.2+.06*Math.sin(T*5)})`:`rgba(110,200,70,${.3+.06*Math.sin(T*5)})`;cx.beginPath();cx.arc(z.x,vy(z.y)-4,z.r,0,7);cx.fill();if(rnd(1)<.4)FX.push({x:z.x+rnd(z.r*2)-z.r,y:vy(z.y)+rnd(z.r)-z.r/2-4,vx:0,vy:-12,c:g?'#eafff2':pick(['#5fae35','#b6e36b']),t:0,l:.5})}
 for(const u of B.u)if(u.hp>0&&(u.type==='fire'||u.type==='totem')||u.hp>0&&bldFx(u)){cx.strokeStyle=u.type==='fire'?'#ff9a3a55':'#4d93c866';cx.lineWidth=1;cx.beginPath();cx.arc(u.x,vy(u.y)-5,u.rng,0,7);cx.stroke();if(u.type==='fire'&&rnd(1)<.3)FX.push({x:u.x+rnd(8)-4,y:vy(u.y)-10,vx:0,vy:-22,c:pick(FIRE),t:0,l:.4})}
 layered([...B.u].sort((a,b)=>vy(a.y)-vy(b.y)),u=>vy(u.y),u=>{
  const c=col(u.side),y=vy(u.y),own=G.mode!=='duo'&&u.side===me;
  if(u.type==='trap'){if(u.hp>0&&own){cx.globalAlpha=.8;drawU('trap',c,u.x,y);cx.globalAlpha=1}return}
  if(u.hp<=0){if(u.bld){if(u.type!=='decoy'&&!u.temp)drawB({hp:0},c,u.x,y)}else if(u.dead<.5){cx.globalAlpha=1-u.dead*2;drawU(u.type,c,u.x,y,{rot:u.dead*3*u.face,face:u.face});cx.globalAlpha=1}return}
  const type=u.type==='wall'&&u.rot?'wallv':u.type==='decoy'?u.as:u.beast?'wolfman':u.type,big=u.boss||(u.big?1+u.big*.05:1)*(u.giant?1.45:1);
  if((B.rage[u.side]>0||B.rally[u.side]>0)&&!u.bld){cx.fillStyle=B.rage[u.side]>0?'#ff5a3a99':'#ffb02a88';cx.fillRect(u.x-7,y-3-((T*30+u.x)%12),2,4);cx.fillRect(u.x+5,y-3-((T*26+u.y)%12),2,4)}
  if(u.god>0){cx.fillStyle='#7df5c055';cx.beginPath();cx.ellipse(u.x,y-7,11,12,0,0,7);cx.fill()}
  /* новые состояния: рунная сила, отражение, знамя, слабость, слепота, временные копии */
  if(u.rune>0&&!u.bld){cx.strokeStyle='#6df0e6';cx.lineWidth=1.2;cx.globalAlpha=.6+.3*Math.sin(T*8+u.x);cx.beginPath();cx.ellipse(u.x,y,8.5,3.2,0,0,7);cx.stroke();cx.globalAlpha=1;if(rnd(1)<.12)FX.push({x:u.x+rnd(12)-6,y:y-2,vx:0,vy:-18,c:'#bff8f2',t:0,l:.4})}
  if(u.refl>0){cx.fillStyle='#dff6ff44';cx.strokeStyle='#ffffff';cx.lineWidth=1;cx.beginPath();for(let i=0;i<6;i++){const a=i*1.047+T;cx[i?'lineTo':'moveTo'](u.x+Math.cos(a)*10,y-7+Math.sin(a)*11)}cx.closePath();cx.fill();cx.stroke()}
  if(u.flag&&!u.bld){cx.fillStyle='#ffc83d';cx.fillRect(u.x-1.5,y+1.4,3,1.4)}
  if((u.dim>0||B.weak[u.side]>0)&&!u.bld&&rnd(1)<.16)FX.push({x:u.x+rnd(10)-5,y:y-14,vx:0,vy:10,c:'#8a7ab8',t:0,l:.4});
  if(u.net>0){u.net-=1/60;cx.strokeStyle='#c08a3a';cx.lineWidth=1;cx.beginPath();for(let i=-2;i<3;i++){cx.moveTo(u.x+i*3.4-2,y-14);cx.lineTo(u.x+i*3.4+2,y);cx.moveTo(u.x+i*3.4+2,y-14);cx.lineTo(u.x+i*3.4-2,y)}cx.stroke()}
  if(u.type==='lantern'){cx.fillStyle=`rgba(255,226,120,${.13+.04*Math.sin(T*5)})`;cx.beginPath();cx.arc(u.x,y-6,42,0,7);cx.fill()}
  if(u.type==='turtle'&&u.god>0){cx.strokeStyle='#8cf07a';cx.lineWidth=1.6;cx.beginPath();cx.ellipse(u.x,y-7,11,10,0,0,7);cx.stroke()}
  if(u.type==='bear'&&u.hp<u.max*.5&&rnd(1)<.25)FX.push({x:u.x+rnd(14)-7,y:y-12,vx:0,vy:-16,c:'#e8492f',t:0,l:.35});
  if(u.fly){cx.fillStyle='#0b2a4a33';cx.beginPath();cx.ellipse(u.x,y,6,2.2,0,0,7);cx.fill()}
  const e=u.tg,k=u.sw,near=k&&e&&!u.bld&&u.rng<30,dx=near?(e.x-u.x)/12*3*k:0,dy=near?(vy(e.y)-y)/12*3*k:0,cheer=B.win===u.side&&!u.bld?Math.abs(Math.sin(T*9+u.x))*5:0;
  drawU(type,c,u.x+dx,y+dy,{face:u.bld?1:u.face,flash:u.hit>.05,ice:u.ice,ill:u.ill||u.up,star:u.star,bar:1,z:u.z+(u.fly?6+Math.sin(T*7+u.x*.1)*1.5:0)+cheer+(u.mv&&u.stun<=0?Math.abs(Math.sin(u.walk))*1.8:0),sq:u.rng>30&&!u.bld?k*.08:0,big});
  if(own&&u.type==='decoy')text('?',u.x+7,y-9,'#ffc83d',9);
  const by=y-SP[type][0].n.height*big-2-u.z;if(!u.bld||u.hp<u.max*.99||u.type==='decoy'){if(u.boss)return bossFx(u,y);cx.fillStyle='#16202f';cx.fillRect(u.x-8,by,16,3.4);cx.fillStyle=u.pois?'#b6e36b':c?'#ff6b4f':'#4fd05a';cx.fillRect(u.x-7.3,by+.7,14.6*Math.max(0,Math.min(1,u.hp/u.max)),2)}
  if(u.sh>1){cx.fillStyle='#4fb8ff';cx.fillRect(u.x-7.3,by-.9,14.6*Math.min(1,u.sh/u.max),1.4);cx.strokeStyle='#4fa9e699';cx.lineWidth=1;cx.beginPath();cx.ellipse(u.x,y-7,10,11,0,0,7);cx.stroke()}
  if(u.burn>0&&rnd(1)<.35)FX.push({x:u.x+rnd(10)-5,y:y-rnd(12),vx:0,vy:-16,c:pick(FIRE),t:0,l:.3});
  if(u.chill>0&&!u.bld){cx.fillStyle='#4fa9e6';cx.fillRect(u.x-6,y-.5,3,2);cx.fillRect(u.x+3,y-.5,3,2)}
  if(u.nap&&u.stun>0){text('z',u.x+6+Math.sin(T*3),by-1-(T*6%5),'#fff',7)}else if(u.stun>0&&!u.ice){cx.fillStyle='#ffb02a';for(let i=0;i<3;i++)cx.fillRect(u.x+Math.cos(T*6+i*2.1)*7-1,by-3+Math.sin(T*6+i*2.1)*2,2,2)}
  if(u.charm>0){cx.fillStyle='#ff5a9c';cx.fillRect(u.x-3,by-6,2,2);cx.fillRect(u.x+1,by-6,2,2);cx.fillRect(u.x-3,by-4,6,1);cx.fillRect(u.x-1,by-3,2,1)}
  if((B.mark[u.side]>0||u.mk>0)&&!u.bld){cx.fillStyle='#e8492f';cx.fillRect(u.x-.75,by-7,1.5,4);cx.fillRect(u.x-.75,by-2,1.5,1.5)}
  if(B.slow[u.side]>0&&!u.bld){cx.fillStyle='#35b5a5aa';cx.fillRect(u.x-7,y-1,14,2)}
  if(B.mute[u.side]>0&&u.bld&&u.type!=='wall'&&u.type!=='decoy'){cx.fillStyle='#2f86c4';cx.fillRect(u.x-6+rnd(12),y-rnd(16),2,1)}});
 for(const s of B.shots){cx.save();cx.translate(s.x,vy(s.y)-8);const D=(c,w)=>{cx.fillStyle='#16202f';cx.fillRect(-w/2-1,-w/2-1,w+2,w+2);cx.fillStyle=c;cx.fillRect(-w/2,-w/2,w,w);cx.fillStyle='#fff';cx.fillRect(-w/2,-w/2,w/2,w/2)};
  if(s.k==='ball'){D('#ff8a2a',4);if(rnd(1)<.4)FX.push({x:s.x,y:vy(s.y)-8,vx:0,vy:-8,c:pick(FIRE),t:0,l:.25})}else if(s.k==='rock')D('#7cc3ec',4);else if(s.k==='fire'){cx.rotate(Math.atan2(flip()?-s.dy:s.dy,s.dx)||0);cx.fillStyle='#16202f';cx.fillRect(-4,-1,8,2);cx.fillStyle='#fff6e0';cx.fillRect(-3,-.5,5,1);cx.fillStyle='#ff8a2a';cx.fillRect(1.5,-1.5,3,3);cx.fillStyle='#ffe58a';cx.fillRect(2.5,-.5,1.5,1.5);if(rnd(1)<.6)FX.push({x:s.x,y:vy(s.y)-8,vx:0,vy:-8,c:pick(FIRE),t:0,l:.25})}else if(s.k==='hex'){D('#9a5ad8',3);if(rnd(1)<.6)FX.push({x:s.x,y:vy(s.y)-8,vx:rnd(8)-4,vy:0,c:pick(['#b58be8','#7cc54b']),t:0,l:.3})}else if(s.k==='stone')D('#93a0a8',2.6);else if(s.k==='gust'){cx.strokeStyle='#fff';cx.lineWidth=1.3;for(let i=0;i<2;i++){cx.beginPath();cx.arc(0,0,2.5+i*2.5,T*12+i,T*12+i+3.6);cx.stroke()}}else if(s.k==='shell')D('#352c44',3.4);else if(s.k==='snow')D('#eaf6ff',3);else if(s.k==='hero'){D(HERO[s.h].at,3);if(rnd(1)<.5)FX.push({x:s.x,y:vy(s.y)-8,vx:0,vy:0,c:HERO[s.h].at,t:0,l:.25})}
  else if(s.k==='wave'){cx.strokeStyle='#d9992a';cx.lineWidth=1.4;cx.beginPath();cx.arc(0,0,3,0,7);cx.stroke()}
  else{cx.rotate(Math.atan2(flip()?-s.dy:s.dy,s.dx)||0);cx.fillStyle='#16202f';cx.fillRect(-4,-1,8,2);cx.fillStyle=s.k==='arrow'?'#fff6e0':s.k==='bolt'?'#6df0e6':s.k==='harp'?'#d9e3e6':'#ffe58a';const l=s.k==='arrow'||s.k==='harp';cx.fillRect(l?-3:-1.5,-.5,l?7:4,1.4)}cx.restore()}
 if(PTS.length){polePinsF();poleTop()}
 if(B.siege&&B.win===null)text(tr('siege',Math.ceil(SIEGE-(B.t-B.siege))),CX,MID-4,'#ffc83d',10)}
/* рунный круг и чёрная дыра */
function zoneFx(z){const y=vy(z.y)-4,r=z.r;if(z.hole){for(let i=4;i>0;i--){cx.fillStyle=['','#0a0818ee','#241a4acc','#4a2f8a88','#7a4ad844'][i];cx.beginPath();cx.arc(z.x,y,r*(.25+i*.19)+Math.sin(T*6+i)*.8,0,7);cx.fill()}for(let i=0;i<10;i++){const a=T*4+i*.63,k=1-((T*.8+i*.1)%1);cx.fillStyle=i%2?'#c9a6ff':'#ff8a8a';cx.fillRect(z.x+Math.cos(a)*r*k*1.15,y+Math.sin(a)*r*k*1.15,1.6,1.6)}return}
 cx.fillStyle='#6df0e626';cx.strokeStyle='#6df0e6';cx.lineWidth=1.2;cx.globalAlpha=.75+.2*Math.sin(T*5);cx.beginPath();cx.arc(z.x,y,r,0,7);cx.fill();cx.stroke();cx.beginPath();cx.arc(z.x,y,r*.72,0,7);cx.stroke();for(let i=0;i<8;i++){const a=T*.6+i*.785,X=z.x+Math.cos(a)*r*.86,Y=y+Math.sin(a)*r*.86;cx.fillStyle='#e6fffb';cx.fillRect(X-1,Y-1.5,1,3);cx.fillRect(X,Y-1.5+i%3,1.5,1)}cx.globalAlpha=1}
function stepFx(dt){poleStepFx(dt);for(const f of FX){f.t+=dt;if(!f.ring){f.x+=f.vx*dt;f.y+=f.vy*dt;f.vy+=70*dt}}FX=FX.filter(f=>f.t<f.l);for(const t of TX){t.t+=dt;t.y-=dt*14}TX=TX.filter(t=>t.t<.75);for(const b of BOLT)b.t+=dt;BOLT=BOLT.filter(b=>b.t<.16);for(const b of BEAM)b.t+=dt;BEAM=BEAM.filter(b=>b.t<.3);shake=Math.max(0,shake-dt);for(const s of[0,1])if(cast3[s]&&(cast3[s].t+=dt)>.7)cast3[s]=null}

/* ---------- Картинки построений для справки ---------- */
const FEX={phalanx:'shielder02 shielder03',archwall:'wall02 archer12',guardian:'knight02 mage12',fury:'berserk02 berserk03',wings:'rider00 seal15 knight02',shadow:'rogue12 knight04',circle:'mage12 shaman13',volley:'archer21 harpoon22 snowman23',shieldwall:'knight01 shielder02 wall03 berserk04 yeti05',band:'drummer12 knight02 archer22 rogue13',garrison:'tower12 knight02 archer13',campfire:'fire12 knight02 mage13 healer22',powder:'bomber02 sapper03',anvil:'knight02 berserk12',wedge:'knight02 berserk11 archer12 rogue13',legion:'archer21 archer23 archer24',motley:'knight01 berserk03 rogue12 archer21 mage23 healer24',beachhead:'conqX2 knight03'};
const fexArmy=k=>{const a={units:[],blds:[]};for(const q of FEX[k].split(' ')){const m=q.match(/^([a-z]+)(.)(\d)$/),o={type:m[1],star:1,hp:1,r:m[2]==='X'?-1:+m[2],c:+m[3]};(BL[o.type]?a.blds:a.units).push(o)}return a};
function formPic(k){const geo=[K,COLS,ROWS];K=SIZE.s;COLS=6;ROWS=3;const a=fexArmy(k),on=(formations(a).find(f=>f.k===k)||{on:[]}).on,x0=k==='beachhead'?-1:0,z=3,c=document.createElement('canvas'),H=(3-x0)*20+5;c.width=COLS*CW*z;c.height=H*z;const old=cx;cx=c.getContext('2d');cx.imageSmoothingEnabled=false;cx.scale(z,z);
 for(let r=x0;r<3;r++)for(let i=0;i<COLS;i++){cx.fillStyle=r<0?'#c9b7dc':(i+r)%2?'#b9dcf0':'#dff1fb';cx.fillRect(i*CW,(r-x0)*20+4,CW,20)}
 const at=o=>({x:o.c*CW+CW/2,y:(o.r-x0)*20+21});for(const o of on){const q=at(o);cx.fillStyle='#ffc83d';cx.fillRect(q.x-10,q.y-16,20,19);cx.fillStyle='#fff0b8';cx.fillRect(q.x-8.5,q.y-14.5,17,16)}
 for(const o of[...a.units,...a.blds].sort((p,q)=>p.r-q.r)){const q=at(o);drawU(o.type,0,q.x,q.y)}cx=old;[K,COLS,ROWS]=geo;return c}
/* маленькая картинка карты для выбора */
const MPIC={};
function mapPic(size,kind){const k=size+kind;if(MPIC[k])return MPIC[k];const g=G,old=cx;G=null;setMap(size,kind,7);view();const c=document.createElement('canvas');c.width=LW;c.height=BY-24;cx=c.getContext('2d');cx.drawImage(bg,0,-TOP);const t=T;T=3;water();T=t;for(const o of OBJ)obj(o);cx.drawImage(citPic(1,CITW),CX-CITW/2,-7);cx=old;G=g;if(g)setGeo(g);else setMap('s','field');return MPIC[k]=c.toDataURL()}

/* новые постройки живут: искры катушки, пар гейзера, вихрь портала */
function bldFx(u){if(!u.bld||still)return false;const y=vy(u.y),q=(p,c,vx,vy1,h,l=.6)=>{if(rnd(1)<p)FX.push({x:u.x+rnd(8)-4,y:y-h-rnd(4),vx,vy:vy1,c:pick(c),t:0,l})};
 if(u.type==='geyser')q(.35,['#fff','#9ad8f5','#dff6ff'],rnd(16)-8,-34,12);else if(u.type==='portal')q(.3,['#c9a6ff','#7a4bb8','#fff'],rnd(20)-10,-8,6);else if(u.type==='gen')q(.18,['#ff9ec4','#ffc83d','#fff'],0,-26,12);else if(u.type==='blower')q(.25,['#fff','#cfe6f5'],rnd(30)-15,-6,10);else if(u.type==='igloo')q(.08,['#8cf07a','#eafff2'],0,-20,10);else if(u.type==='horn'&&u.sw>.6)q(.8,['#ffc83d','#fff'],rnd(40)-20,-20,12);
 else if(u.type==='coil'&&rnd(1)<.14){cx.strokeStyle='#bff8f2';cx.lineWidth=.8;cx.beginPath();cx.moveTo(u.x,y-13);let a=u.x,b=y-13;for(let i=0;i<4;i++){a+=rnd(8)-4;b-=rnd(5)-1.5;cx.lineTo(a,b)}cx.stroke()}return false}
function bossFx(u,y){if(still)return;const c={titan:['#bfeaff','#fff'],queen:['#fff','#7cc3ec'],tusk:['#c98656','#93a0a8']}[u.type];if(rnd(1)<.4)FX.push({x:u.x+rnd(34)-17,y:y-rnd(30),vx:0,vy:-14-rnd(14),c:pick(c),t:0,l:.6})}
