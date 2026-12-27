/* ---------- Звук ---------- */
const $=i=>document.getElementById(i);
const store={get(k,d){try{const v=localStorage.getItem('duel2.'+k);return v===null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{v===null?localStorage.removeItem('duel2.'+k):localStorage.setItem('duel2.'+k,JSON.stringify(v))}catch(e){}}};
let snd=store.get('snd',true),ac=null,lastS={};
function beep(f,d=.08,type='square',v=.05,to=f){if(!snd||!ac)return;const k=type+Math.round(f/40),t=ac.currentTime;if(lastS[k]&&t-lastS[k]<.05)return;lastS[k]=t;const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(Math.max(30,to),t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+d)}
const tune=a=>a.forEach((f,i)=>setTimeout(()=>beep(f,.16,'square',.05),i*110));
const SND={die:[170,.16,'sawtooth',.05,50],boom:[130,.3,'sawtooth',.08,40],hit:[260,.05,'square',.03,120],crit:[420,.06,'square',.04,140],shot:[800,.05,'triangle',.04,480],clang:[1200,.06,'square',.025,900],heal:[620,.14,'triangle',.05,900],jump:[700,.15,'triangle',.05,300],cast:[240,.3,'sawtooth',.05,520]};
addEventListener('pointerdown',()=>{if(!ac)try{ac=new(window.AudioContext||window.webkitAudioContext)()}catch(e){}if(ac&&ac.state==='suspended')ac.resume()},true);

/* ---------- Состояние экрана ---------- */
const LW=144,LH=202,OY=94,BY=179;
let phase='none',me=0,sel=null,drag=null,msg='',tab='u',speed=store.get('spd',1),aim=null,ap=null,over=0,T=0;
let FX=[],TX=[],BOLT=[],shake=0;
const isNet=()=>G&&G.mode==='net',P=()=>G.p[me];
const flip=()=>isNet()&&me===1,vy=y=>flip()?192-y:y,col=s=>isNet()?(s===me?0:1):s;
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
Object.assign(FXV,{
 burst(x,y,c,n,v=40){y=vy(y)-7;for(let i=0;i<n&&FX.length<280;i++){const a=rnd(6.28),q=rnd(v);FX.push({x,y,vx:Math.cos(a)*q,vy:Math.sin(a)*q-15,c:Array.isArray(c)?pick(c):c,t:0,l:.25+rnd(.4)})}},
 say(x,y,s,c){if(TX.length<40)TX.push({x:x+rnd(16)-8,y:vy(y)-18-rnd(5),s,c,t:0})},
 ring(x,y,r,c){FX.push({ring:r,x,y:vy(y)-6,c,t:0,l:.4})},
 bolt(x,y){y=vy(y);const p=[[x,y-6]];let a=x;for(let q=y-20;q>-10;q-=14){a+=rnd(16)-8;p.push([a,q])}BOLT.push({p,t:0})},
 snd(k){beep(...SND[k])},shake(){shake=.3}});

/* ---------- Ход матча ---------- */
function newMatch(mode,heroes,names,diff){me=0;G={mode,diff,round:0,turn:0,p:heroes.map((h,i)=>newP(h,names[i]))};nextRound()}
const HINT=['Купи бойцов и постройки. Они встанут на поле, а ты перетащи их как хочешь.','Тени на чужом поле показывают, как враг стоял в прошлый раз. Но среди них могут быть обманки.','Три одинаковых бойца объединятся в одного со звездой.','Разрушь цитадель врага раньше, чем он твою. Башни и стены остаются на следующий раунд.','Повреждённую постройку можно починить: нажми на неё.','Монеты можно копить: они перейдут в следующий раунд.'];
function nextRound(){
 G.round++;if(G.mode==='net'){pay(P())}else{pay(G.p[0]);pay(G.p[1],G.mode==='bot'?(G.diff==='easy'&&G.round>1?-2:G.diff==='hard'?1:0):0)}
 G.turn=0;G.botDone=false;save();openPrep()}
function openPrep(){
 B=null;aim=null;sel=null;drag=null;tab='u';FX=[];TX=[];BOLT=[];msg=HINT[Math.min(G.round,HINT.length)-1];
 if(G.mode==='duo'){me=G.turn;phase='hand';curtain(P().name,me?'Передай устройство. Первый игрок пусть отвернётся.':'Второй игрок пусть отвернётся: сейчас ты расставляешь войско.','Расставлять',()=>{phase='prep';ui()});ui();return}
 phase='prep';ui();if(isNet())Net.prep()}
function save(){if(G&&G.mode!=='net')store.set('save',G.p[0].hp>0&&G.p[1].hp>0?G:null)}
function ready(){
 if(phase!=='prep')return;const p=P();
 if(!p.units.length){note('Сначала купи хотя бы одного бойца.');return}
 fill(p);sel=null;drag=null;
 if(G.mode==='duo'&&G.turn===0){G.turn=1;save();openPrep();return}
 if(isNet()){phase='wait';Net.army(armyOf(p));ui();return}
 if(G.mode==='bot'&&!G.botDone){G.p[1].foeB=p.blds.length;botPrep(G.p[1],G.diff!=='easy');G.botDone=true}
 if(G.mode==='duo'){phase='hand';curtain('К бою!','Смотрите вместе. У каждого своя кнопка умения внизу: синяя у первого, красная у второго.','Начать бой',()=>launch(G.p.map(armyOf),Math.random()*2**31|0));return}
 launch(G.p.map(armyOf),Math.random()*2**31|0)}
function launch(armies,seed){
 armies.forEach((a,i)=>{G.p[i].last=scoutOf(a)});if(!isNet())me=0;
 makeBattle(armies,G.round,seed,G.p.map(p=>p.hp));acc=0;over=0;FX=[];TX=[];BOLT=[];phase='fight';banner('К бою!','',700);tune([260,330,390]);ui()}
function finish(){
 phase='result';const w=B.win,lost=[0,1].map(s=>Math.round(B.cit0[s]-B.cit[s])),nm=i=>isNet()||G.mode==='bot'?(i===me?'Твоя цитадель':'Чужая цитадель'):G.p[i].name+': цитадель';
 let t=w===2?'Ничья':G.mode==='duo'?G.p[w].name+' побеждает':w===me?'Раунд выигран!':'Раунд проигран';
 const s=[0,1].filter(i=>lost[i]>0).map(i=>`${nm(i)} теряет ${lost[i]}`).join('. ')||'Обе цитадели целы';
 settle(G.p[0],0);settle(G.p[1],1);if(w<2)tune(G.mode!=='duo'&&w!==me?[300,240,180]:[390,520,660]);ui();banner(t,s,2400);
 if(isNet())Net.result(G.p.map(p=>p.hp));const m=G,r=G.round;
 setTimeout(()=>{if(G!==m||phase!=='result'||G.round!==r)return;if(G.p[0].hp<=0||G.p[1].hp<=0||G.round>=20)endMatch();else nextRound()},2400)}
function endMatch(why){
 phase='end';store.set('save',null);const a=G.p[0].hp,b=G.p[1].hp,w=why==='left'?me:a===b?2:a>b?0:1,win=w===me,duo=G.mode==='duo';if(win&&!duo)store.set('wins',store.get('wins',0)+1);if(isNet())Net.over();
 const t=w===2?'Ничья':duo?G.p[w].name:win?'Победа!':'Поражение',d=why==='left'?'Соперник покинул матч.':w===2?'Обе крепости выстояли поровну.':duo?'Крепость соперника разрушена.':win?'Вражеская крепость разрушена.':'Твоя крепость пала.';
 $('end').innerHTML=`<img src="${IMG[G.p[w===2?0:w].hero]}" alt=""><h1></h1><p>${d} Раундов сыграно: ${G.round}.</p><button class="hot" id="again">Ещё раз</button><button id="toMenu">В меню</button>`;$('end').querySelector('h1').textContent=t;
 const mode=G.mode;$('end').classList.add('on');$('again').onclick=()=>{$('end').classList.remove('on');openSetup(mode)};$('toMenu').onclick=()=>go('menu');tune(win||duo?[390,490,590,780]:[330,260,200,150])}
function curtain(t,s,b,f){$('hand').innerHTML=`<img src="${IMG[P().hero]}" alt=""><h2></h2><p>${s}</p><button class="hot">${b}</button>`;$('hand').querySelector('h2').textContent=t;$('hand').classList.add('on');$('hand').querySelector('button').onclick=()=>{$('hand').classList.remove('on');f()}}

/* ---------- Картинка ---------- */
const cv=$('cv'),cx=cv.getContext('2d');let S=2,bg=null;
const seeded=s=>()=>(s=(s*16807)%2147483647)/2147483647;
(function paint(){bg=document.createElement('canvas');bg.width=LW;bg.height=LH;const x=bg.getContext('2d'),r=seeded(77),R=(c,a,b,w=1,h=1)=>{x.fillStyle=c;x.fillRect(a|0,b|0,w,h)};
 R('#d9a765',0,0,LW,88);R('#6fae45',0,88,LW,LH-88);
 for(let i=0;i<300;i++){R(r()<.5?'#c9945a':'#e6bb7c',r()*LW,r()*84,r()<.3?2:1);R(r()<.5?'#5f9c3c':'#83c254',r()*LW,95+r()*82,1,r()<.4?2:1)}
 for(const s of[0,1])for(let j=0;j<3;j++)for(let i=0;i<COLS;i++)if((i+j)%2){x.fillStyle=s?'#8f552833':'#2f6b2a3d';x.fillRect(6+i*CW,(s?24:OY)+j*CH,CW,CH)}
 R('#b98a4e',0,20,LW,4);R('#5a913a',0,155,LW,4);
 for(let i=0;i<9;i++){const a=r()*LW,b=26+r()*54;R('#a87746',a,b,3,2);R('#f0cd95',a,b,2,1)}
 for(let i=0;i<12;i++){const a=r()*LW,b=97+r()*56;R(i%2?'#fff6e0':'#ffd84a',a,b);R('#4d8a33',a,b+1)}
 for(let i=0;i<LW;i++){const w=Math.round(Math.sin(i*.33)+Math.sin(i*.13)*1.3);R('#f0cd95',i,83+w,1,1);R('#2f86c4',i,84+w,1,10);R('#4d8a33',i,93+w,1,1)}
 R('#5d351f',0,178,LW,LH-178);for(let j=0;j<3;j++)R('#74462a',0,179+j*8,LW,7);for(let i=0;i<BENCH;i++){R('#3d2114',7+i*CW,BY+1,20,21);R('#4c2c1b',8+i*CW,BY+2,18,19)}
})();
function fit(){const st=$('stage'),w=st.clientWidth,h=st.clientHeight;if(!w||!h)return;const d=window.devicePixelRatio||1,k=Math.min(w/LW,h/LH);S=Math.max(1,k*d);S=S>=3?Math.floor(S*2)/2:S;cv.width=Math.round(LW*S);cv.height=Math.round(LH*S);cv.style.width=cv.width/d+'px';cv.style.height=cv.height/d+'px'}
const ro=new ResizeObserver(fit);ro.observe($('stage'));
function text(s,x,y,c,size=10){cx.font=`700 ${size}px Pix,monospace`;cx.textAlign='center';cx.lineWidth=2;cx.lineJoin='round';cx.strokeStyle='#1c1420';cx.strokeText(s,x,y);cx.fillStyle=c;cx.fillText(s,x,y)}
function pips(n,x,y){for(let i=1;i<n;i++){const a=x-(n-2)*3+(i-1)*6;cx.fillStyle='#1c1420';cx.fillRect(a-1.5,y-3,3,7);cx.fillRect(a-3.5,y-1,7,3);cx.fillRect(a-2.5,y-2,5,5);cx.fillStyle='#ffc83d';cx.fillRect(a-.5,y-2,1,5);cx.fillRect(a-2.5,y,5,1);cx.fillRect(a-1.5,y-1,3,3);cx.fillStyle='#fff3b0';cx.fillRect(a-.5,y-1,1,1)}}
function drawU(type,side,x,y,o={}){
 const s=SP[type][side],im=o.ghost?s.g:o.flash?s.f:o.ice?s.i:o.ill?s.p:s.n,w=im.width,h=im.height;
 if(!o.ghost&&!BL[type]){cx.fillStyle=side?'#7a1c1266':'#12306e66';cx.beginPath();cx.ellipse(x,y+.5,7.5,2.6,0,0,7);cx.fill()}
 cx.save();cx.translate(x,y+1-(o.z||0));if(o.rot)cx.rotate(o.rot);if(o.face<0)cx.scale(-1,1);if(o.sq)cx.scale(1+o.sq,1-o.sq);if(o.ill)cx.globalAlpha*=.75;cx.drawImage(im,-w/2,-h);cx.restore();
 if(o.star>1)pips(o.star,x,y-h-(o.bar?4.5:1))}
function drawB(b,side,x,y,o={}){ /* постройка на своём поле */
 if(b.hp<=0){cx.fillStyle='#1c1420';cx.fillRect(x-8,y-4,16,5);cx.fillStyle='#7d6a58';cx.fillRect(x-7,y-3,5,3);cx.fillRect(x+1,y-4,6,4);cx.fillStyle='#93a0a8';cx.fillRect(x-3,y-5,5,4);return}
 if(b.type==='decoy'){drawU(b.as,side,x,y,o);text('?',x+7,y-9,'#ffc83d',9)}else drawU(b.type,side,x,y,o);
 if(b.hp<.995){const h=SP[b.type==='decoy'?b.as:b.type][0].n.height;cx.fillStyle='#1c1420';cx.fillRect(x-8,y-h-3,16,3.4);cx.fillStyle='#ffc83d';cx.fillRect(x-7.3,y-h-2.3,14.6*b.hp,2)}}
function castle(side,top,frac,hit){const y=top?-1:153,c=CIT[side];cx.save();if(hit>0&&!still)cx.translate(rnd(2)-1,0);cx.drawImage(c,33,y);cx.fillStyle='#1c1420';
 if(frac<.7){cx.fillRect(48,y+15,1,6);cx.fillRect(49,y+17,3,1);cx.fillRect(88,y+14,1,5);cx.fillRect(86,y+16,2,1)}if(frac<.4){cx.fillRect(36,y+12,5,3);cx.fillRect(38,y+15,1,5);cx.fillRect(97,y+9,6,2);cx.fillRect(99,y+11,1,7)}
 if(frac<.35&&phase!=='prep'&&rnd(1)<.3)FX.push({x:36+rnd(70),y:y+8,vx:0,vy:-14,c:pick(['#5d6a73','#ff8a2a','#ffc83d']),t:0,l:.7});cx.restore()}
function shadow(){cx.fillStyle='#fff6c033'}
const pc=(r,c)=>cell(0,r,c),bx=c=>6+c*CW+CW/2;
function draw(){
 cx.setTransform(S,0,0,S,0,0);cx.imageSmoothingEnabled=false;if(shake>0&&!still)cx.translate(rnd(3)-1.5,rnd(3)-1.5);
 cx.drawImage(bg,0,0);cx.fillStyle='#8fd0f0';for(let i=0;i<14;i++)cx.fillRect(Math.round((i*23+T*7*(1+i%3*.4))%(LW+8)-4),86+(i*5)%7,4,1);
 if(!G)return;const p=P(),mc=col(me),ec=1-mc,fight=phase==='fight'||phase==='result'||(phase==='end'&&B);
 const bot=fight&&!isNet()?0:me,top=1-bot;
 castle(col(top),1,(fight?B.cit[top]:G.p[top].hp)/CITMAX,fight&&B.chit[top]);castle(col(bot),0,(fight?B.cit[bot]:G.p[bot].hp)/CITMAX,fight&&B.chit[bot]);
 if(!fight){
  cx.fillStyle='#4a355099';cx.fillRect(0,0,LW,84);
  for(let i=0;i<10;i++){const a=(i*31+T*3)%(LW+50)-25,b=20+(i*19)%58;cx.fillStyle='#d8cbe626';cx.fillRect(a|0,b,26,5);cx.fillRect((a|0)+4,b-3,15,3)}
  const spy=p.hero==='spy',L=G.p[1-me].last;
  for(const u of[...L].sort((a,b)=>b.r-a.r)){if(u.type==='trap'&&!spy)continue;const q=cell(1,u.r,u.c);cx.globalAlpha=.85;drawU(u.type,ec,q.x,q.y,{ghost:1,star:u.star});cx.globalAlpha=1;if(spy&&u.fake)text(u.type==='trap'?'!':'?',q.x+6,q.y-8,'#ff8b74',10)}
  if(!L.length)text('Враг скрыт туманом',72,58,'#fff3cf',12);
  if(phase==='hand')return;
  if(drag&&drag.mv||sel){cx.fillStyle='#fff6c033';for(let r=0;r<3;r++)for(let c=0;c<COLS;c++)if(!atF(p,r,c))cx.fillRect(7+c*CW,OY+1+r*CH,CW-2,CH-2)}
  if(drag&&drag.mv){const q=slot(drag.x,drag.y);if(q){cx.fillStyle='#ffc83daa';if(q.f)cx.fillRect(6+q.c*CW,OY+q.r*CH,CW,CH);else if(!drag.b)cx.fillRect(7+q.c*CW,BY+1,20,21)}}
  if(sel&&(sel.type==='tower'||sel.type==='dome'||U[sel.type]&&sel.f&&U[sel.type].rng>30)){const q=pc(sel.r,sel.c);cx.strokeStyle='#ffc83d99';cx.lineWidth=1;cx.setLineDash([3,3]);cx.beginPath();cx.arc(q.x,q.y-6,sel.type==='dome'?33:(U[sel.type]||BL[sel.type]).rng,0,7);cx.stroke();cx.setLineDash([])}
  const all=[...p.units.filter(u=>u.f),...p.blds].sort((a,b)=>a.r-b.r);
  for(const u of[...all,...bench(p)]){if(drag&&drag.mv&&drag.u===u)continue;const b=!!BL[u.type],q=b||u.f?pc(u.r,u.c):{x:bx(u.c),y:198};
   if(sel===u){cx.strokeStyle='#ffc83d';cx.lineWidth=1.5;cx.strokeRect(q.x-10,q.y-17,20,19)}
   if(b)drawB(u,mc,q.x,q.y);else drawU(u.type,mc,q.x,q.y,{star:u.star,sq:still?0:Math.sin(T*3+u.id)*.02})}
  if(drag&&drag.mv)drag.b?drawB(drag.u,mc,drag.x,drag.y+8,{z:3}):drawU(drag.u.type,mc,drag.x,drag.y+8,{star:drag.u.star,z:3});
  if(phase==='wait'){cx.fillStyle='#0b232b99';cx.fillRect(0,OY,LW,84);text('Ждём соперника',72,OY+44,'#fff3cf',12)}
 }else{
  if(G.mode!=='duo')for(const u of bench(p))drawU(u.type,mc,bx(u.c),198,{star:u.star});if(!B)return;
  for(const z of B.zones){cx.fillStyle=`rgba(110,200,70,${.22+.06*Math.sin(T*5)})`;cx.beginPath();cx.arc(z.x,vy(z.y)-4,z.r,0,7);cx.fill();if(rnd(1)<.4)FX.push({x:z.x+rnd(50)-25,y:vy(z.y)+rnd(36)-22,vx:0,vy:-12,c:pick(['#7cc54b','#b6e36b']),t:0,l:.5})}
  for(const u of[...B.u].sort((a,b)=>vy(a.y)-vy(b.y))){
   const c=col(u.side),y=vy(u.y),own=G.mode==='bot'||isNet()?u.side===me:false;
   if(u.type==='trap'){if(u.hp>0&&own){cx.globalAlpha=.8;drawU('trap',c,u.x,y);cx.globalAlpha=1}continue}
   if(u.hp<=0){if(u.bld){if(u.type!=='decoy'&&!u.temp)drawB({hp:0},c,u.x,y)}else if(u.dead<.5){cx.globalAlpha=1-u.dead*2;drawU(u.type,c,u.x,y,{rot:u.dead*3*u.face,face:u.face});cx.globalAlpha=1}continue}
   const type=u.type==='decoy'?u.as:u.type;
   if(B.rage[u.side]>0&&!u.bld){cx.fillStyle='#ff5a3a55';cx.fillRect(u.x-7,y-3-((T*30+u.x)%12),2,4);cx.fillRect(u.x+5,y-3-((T*26+u.y)%12),2,4)}
   const e=u.tg,k=u.sw,near=k&&e&&!u.bld&&u.rng<30,dx=near?(e.x-u.x)/12*3*k:0,dy=near?(vy(e.y)-y)/12*3*k:0,cheer=B.win===u.side&&!u.bld?Math.abs(Math.sin(T*9+u.x))*5:0;
   drawU(type,c,u.x+dx,y+dy,{face:u.bld?1:u.face,flash:u.hit>.05,ice:u.ice,ill:u.ill||u.up,star:u.star,bar:1,z:u.z+cheer+(u.mv&&u.stun<=0?Math.abs(Math.sin(u.walk))*1.8:0),sq:u.rng>30&&!u.bld?k*.08:0});
   if(own&&u.type==='decoy')text('?',u.x+7,y-9,'#ffc83d',9);
   const by=y-SP[type][0].n.height-2-u.z;if(!u.bld||u.hp<u.max*.99||u.type==='decoy'){cx.fillStyle='#1c1420';cx.fillRect(u.x-8,by,16,3.4);cx.fillStyle=u.pois?'#b6e36b':c?'#ff6b4f':'#6fe05a';cx.fillRect(u.x-7.3,by+.7,14.6*u.hp/u.max,2)}
   if(u.sh>1){cx.fillStyle='#8fd8ff';cx.fillRect(u.x-7.3,by-.9,14.6*Math.min(1,u.sh/u.max),1.4);cx.strokeStyle='#8fd8ff88';cx.lineWidth=1;cx.beginPath();cx.ellipse(u.x,y-7,10,11,0,0,7);cx.stroke()}
   if(u.stun>0&&!u.ice){cx.fillStyle='#ffc83d';for(let i=0;i<3;i++)cx.fillRect(u.x+Math.cos(T*6+i*2.1)*7-1,by-3+Math.sin(T*6+i*2.1)*2,2,2)}
   if(u.charm>0){cx.fillStyle='#ff9ec4';cx.fillRect(u.x-3,by-6,2,2);cx.fillRect(u.x+1,by-6,2,2);cx.fillRect(u.x-3,by-4,6,1);cx.fillRect(u.x-1,by-3,2,1)}
   if(B.mark[u.side]>0&&!u.bld){cx.fillStyle='#ff8b74';cx.fillRect(u.x-.75,by-7,1.5,4);cx.fillRect(u.x-.75,by-2,1.5,1.5)}
   if(B.slow[u.side]>0&&!u.bld){cx.fillStyle='#35b5a5aa';cx.fillRect(u.x-7,y-1,14,2)}
   if(B.mute[u.side]>0&&(u.type==='tower'||u.type==='catapult')){cx.fillStyle='#6df0e6';cx.fillRect(u.x-6+rnd(12),y-rnd(16),2,1)}}
  for(const s of B.shots){cx.save();cx.translate(s.x,vy(s.y)-8);if(s.k==='ball'){cx.fillStyle='#e8492f';cx.fillRect(-3,-3,6,6);cx.fillStyle='#ffc83d';cx.fillRect(-2,-2,4,4);cx.fillStyle='#fff';cx.fillRect(-1,-1,2,2);if(rnd(1)<.4)FX.push({x:s.x,y:vy(s.y)-8,vx:0,vy:-8,c:pick(FIRE),t:0,l:.25})}
   else if(s.k==='rock'){cx.fillStyle='#1c1420';cx.fillRect(-3,-3,6,6);cx.fillStyle='#93a0a8';cx.fillRect(-2,-2,4,4);cx.fillStyle='#d9e3e6';cx.fillRect(-2,-2,2,1)}
   else{cx.rotate(Math.atan2(flip()?-s.dy:s.dy,s.dx)||0);cx.fillStyle='#1c1420';cx.fillRect(-4,-1,8,2);cx.fillStyle=s.k==='arrow'?'#fff6e0':s.k==='bolt'?'#6df0e6':'#ffe58a';cx.fillRect(s.k==='arrow'?-3:-1.5,-.5,s.k==='arrow'?7:4,1.4)}cx.restore()}
  if(B.siege&&B.win===null){text('Осада! '+Math.ceil(SIEGE-(B.t-B.siege)),72,92,'#ffc83d',10)}
 }
 for(const f of FX){if(f.ring){cx.globalAlpha=Math.max(0,1-f.t/f.l);cx.strokeStyle=f.c;cx.lineWidth=2;cx.beginPath();cx.arc(f.x,f.y,f.ring*(.4+.6*f.t/f.l),0,7);cx.stroke();cx.globalAlpha=1}else{cx.fillStyle=f.c;cx.fillRect(Math.round(f.x*2)/2,Math.round(f.y*2)/2,1.5,1.5)}}
 for(const b of BOLT){cx.strokeStyle='#6df0e6';cx.lineWidth=3;for(let i=0;i<2;i++){cx.beginPath();b.p.forEach((q,j)=>j?cx.lineTo(q[0],q[1]):cx.moveTo(q[0],q[1]));cx.stroke();cx.strokeStyle='#fff';cx.lineWidth=1}}
 for(const t of TX)text(t.s,t.x,Math.max(8,t.y),t.c,t.c==='#ffc83d'?10:7.5);
 if(aim!==null&&B){const q=ap||{x:72,y:60},r=HERO[B.hero[aim]].aim;cx.fillStyle='#e8492f22';cx.fillRect(0,0,LW,178);cx.strokeStyle='#ffc83d';cx.lineWidth=1.5;cx.beginPath();cx.arc(q.x,q.y,r,0,7);cx.stroke();cx.fillStyle='#ffc83d';cx.fillRect(q.x-3,q.y-.75,6,1.5);cx.fillRect(q.x-.75,q.y-3,1.5,6)}}
function stepFx(dt){for(const f of FX){f.t+=dt;if(!f.ring){f.x+=f.vx*dt;f.y+=f.vy*dt;f.vy+=70*dt}}FX=FX.filter(f=>f.t<f.l);for(const t of TX){t.t+=dt;t.y-=dt*14}TX=TX.filter(t=>t.t<.75);for(const b of BOLT)b.t+=dt;BOLT=BOLT.filter(b=>b.t<.16);shake=Math.max(0,shake-dt)}

/* ---------- Управление полем ---------- */
function slot(x,y){const c=Math.floor((x-6)/CW);if(c<0||c>=COLS)return null;if(y>=OY&&y<OY+60)return{f:true,r:Math.floor((y-OY)/CH),c};if(y>=176&&y<=LH)return{f:false,r:0,c};return null}
const at=q=>q&&(q.f?atF(P(),q.r,q.c):atB(P(),q.c));
function note(t){msg=t;sel=null;beep(160,.12);ui()}
function move(u,q){const p=P(),o=at(q),ub=!!BL[u.type],ob=o&&!!BL[o.type];if(o===u)return;
 if(ub&&!q.f)return note('Постройки стоят только на поле.');
 if(ob&&!u.f&&!ub)return note('Эта клетка занята постройкой.');
 if(!ub&&q.f&&!u.f&&!o&&field(p).length>=cap())return note(`На поле уже ${cap()} бойцов. В следующем раунде влезет больше.`);
 if(o){o.r=u.r;o.c=u.c;if(!ob)o.f=ub?true:u.f}u.r=q.r;u.c=q.c;if(!ub)u.f=q.f;sel=null;beep(330,.06);save();ui()}
const pt=e=>{const b=cv.getBoundingClientRect();return{x:(e.clientX-b.left)/b.width*LW,y:(e.clientY-b.top)/b.height*LH}};
const aimAt=q=>{ap={x:clamp(q.x,8,136),y:clamp(q.y,20,150)}};let press=false;
cv.addEventListener('pointerdown',e=>{if(!G)return;const q=pt(e);
 if(phase==='fight'&&aim!==null){aimAt(q);press=true;try{cv.setPointerCapture(e.pointerId)}catch(_){}return}
 if(phase!=='prep')return;const s=slot(q.x,q.y),u=at(s);
 if(sel&&s&&!u){move(sel,s);return}
 if(u){drag={u,b:!!BL[u.type],x:q.x,y:q.y,sx:q.x,sy:q.y,mv:false};try{cv.setPointerCapture(e.pointerId)}catch(_){}}else{sel=null;ui()}});
cv.addEventListener('pointermove',e=>{const q=pt(e);if(aim!==null)aimAt(q);if(drag){drag.x=q.x;drag.y=q.y;if(Math.hypot(q.x-drag.sx,q.y-drag.sy)>4)drag.mv=true}});
cv.addEventListener('pointerup',()=>{if(aim!==null&&press&&phase==='fight'){press=false;const s=aim;aim=null;doCast(s,ap.x,vy(ap.y+6));return}
 if(!drag)return;const d=drag;drag=null;if(phase!=='prep')return;if(d.mv){const s=slot(d.x,d.y);if(s)move(d.u,s);else ui()}else{sel=sel===d.u?null:d.u;ui()}});
cv.addEventListener('pointercancel',()=>{drag=null;press=false});
function doCast(s,x,y){if(isNet())Net.cast(x===undefined?null:[Math.round(x),Math.round(y)]);else cast(s,x,y);fightUi()}
function tapSpell(s){if(phase!=='fight'||B.cast[s]||(isNet()&&Net.casted))return;if(HERO[B.hero[s]].aim){if(aim===s)aim=null;else{aim=s;press=false;const c=cluster(s);ap=c?{x:c.x,y:clamp(vy(c.y)-6,20,150)}:{x:72,y:60}}fightUi()}else doCast(s)}

/* ---------- Панель ---------- */
let banT=0;
function banner(t,s,ms){const b=$('ban');b.textContent=t;if(s){const m=document.createElement('small');m.textContent=s;b.append(m)}b.classList.add('on');clearTimeout(banT);banT=setTimeout(()=>b.classList.remove('on'),ms)}
const coin=n=>`<i class="coin"></i>${n}`;
function hud(){const o=G.mode==='duo'?[0,1]:[me,1-me];o.forEach((i,k)=>{const a=G.p[i],h=B&&(phase==='fight')?B.cit[i]:a.hp;$('hi'+k).src=IMG[a.hero];$('hn'+k).textContent=a.name;const t=String(Math.ceil(h));if($('hp'+k).textContent!==t){$('hp'+k).textContent=t;$('hb'+k).style.width=h/CITMAX*100+'%'}})}
function ui(){
 if(!G)return;hud();$('rnd').textContent='Раунд '+G.round;const p=P(),pr=phase==='prep'||phase==='wait'||phase==='hand';$('panel').className=pr?'prep':'fight';if(!pr){fightUi();return}
 const inf=$('info'),off=phase!=='prep';
 if(phase==='wait')inf.innerHTML='<p><b>Войско готово</b><br>Ждём, пока соперник закончит расстановку.</p>';
 else if(sel&&BL[sel.type]){const d=BL[sel.type],c=fixCost(sel);inf.innerHTML=`<p><b>${d.n}</b> ${sel.hp<=0?'разрушена':sel.type==='trap'?'':'прочность '+Math.round(sel.hp*100)+'%'}<br>${sel.type==='decoy'?'Сейчас похожа на бойца: '+U[sel.as].n.toLowerCase()+'.':d.d}</p>${sel.type==='decoy'?'<button id="look">Сменить<br>облик</button>':c?`<button id="fix" ${p.gold<c?'disabled':''}>Чинить<br>${coin(c)}</button>`:''}<button id="raze">Убрать<br>${coin(scrap(sel))}</button>`;
  $('raze').onclick=()=>{raze(p,sel);sel=null;beep(300,.1,'square',.05,120);save();ui()};
  if($('fix'))$('fix').onclick=()=>{if(fix(p,sel))beep(500,.1,'square',.05,800);save();ui()};
  if($('look'))$('look').onclick=()=>{sel.as=TYPES[(TYPES.indexOf(sel.as)+1)%TYPES.length];beep(440,.06);save();ui()}}
 else if(sel){const d=U[sel.type],m=mult(sel.star);inf.innerHTML=`<p><b>${d.n}${'★'.repeat(sel.star-1)}</b> ${Math.round(d.hp*m)} здоровья, удар ${Math.round(d.atk*m)}<br>${d.d}</p><button id="sell">Продать<br>${coin(price(sel))}</button>`;$('sell').onclick=()=>{sell(p,sel);sel=null;beep(500,.08,'square',.05,300);save();ui()}}
 else inf.innerHTML=`<p><b>Бойцы ${field(p).length} из ${cap()}, постройки ${p.blds.length} из ${bcap()}</b><br>${msg}</p>`;
 $('gold').innerHTML=coin(p.gold);$('roll').hidden=tab==='b';$('roll').disabled=p.gold<1||off;$('tab').textContent=tab==='u'?'Постройки':'Бойцы';$('tab').disabled=off;$('go').disabled=off;$('go').textContent=G.mode==='bot'?'В бой!':'Готово';
 $('shop').className=tab;
 $('shop').innerHTML=tab==='u'?p.shop.map((t,i)=>{if(!t)return'<button disabled>Куплено</button>';const n=p.units.filter(u=>u.type===t&&u.star===1).length,c=ucost(p,t);return`<button data-i="${i}" class="${n>=2?'up':''}" ${p.gold<c||off?'disabled':''} aria-label="Купить: ${U[t].n}, цена ${c}"><img src="${IMG[t]}" alt="">${U[t].n}<span>${coin(c)}</span></button>`}).join('')
  :BTYPES.map(t=>`<button data-b="${t}" ${p.gold<BL[t].cost||off?'disabled':''} aria-label="Построить: ${BL[t].n}, цена ${BL[t].cost}"><img src="${IMG[t]}" alt="">${BL[t].n}<span>${coin(BL[t].cost)}</span></button>`).join('')}
function spellBtn(s){const h=B?B.hero[s]:G.p[s].hero,H=HERO[h],used=!B||B.cast[s]||phase!=='fight'||(isNet()&&Net.casted);return`<button data-s="${s}" class="sp ${used?'':'t'+col(s)}" ${used?'disabled':''}><img src="${IMG[h]}" alt=""><span>${aim===s?'Отмена':H.s}<small>${used?'уже применено':H.aim?'укажи место':'раз за раунд'}</small></span></button>`}
function fightUi(){
 if(phase==='prep')return;const duo=G.mode==='duo',s=me,used=!B||B.cast[s]||phase!=='fight';
 $('info').innerHTML=`<p>${aim!==null?'<b>Целься!</b><br>Коснись поля там, куда направить умение.':phase!=='fight'?'<b>Бой окончен</b><br>Постройки остаются. Разрушенные можно починить.':duo?'<b>Бойцы дерутся сами</b><br>Каждый выбирает момент для умения своего героя.':used?'<b>Умение использовано</b><br>Дальше всё решают бойцы и крепость.':`<b>${HERO[B.hero[s]].n}</b><br>${HERO[B.hero[s]].d}`}</p>`;
 $('spells').innerHTML=duo?spellBtn(0)+spellBtn(1):spellBtn(me);$('spells').className=duo?'duo':'';$('spd').hidden=isNet();$('spd').textContent='Скорость ×'+speed;cntS='';cnt()}
let cntS='';function cnt(){if(!B)return;const n=G.mode==='duo'?[G.p[0].name,G.p[1].name]:['Твои','Враги'],o=G.mode==='duo'?[0,1]:[me,1-me],s=o.map((i,k)=>`<b>${n[k]}: ${alive(i).length}</b>`).join('');if(s!==cntS){cntS=s;$('cnt').innerHTML=s}}
$('spells').onclick=e=>{const b=e.target.closest('[data-s]');if(b)tapSpell(+b.dataset.s)};
$('shop').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.i)doBuy(+b.dataset.i);else if(b.dataset.b)doBuild(b.dataset.b)};
function doBuy(i){if(phase!=='prep')return;const p=P(),r=buy(p,i);if(!r)return;
 if(r==='gold')return note('Не хватает монет.');if(r==='full')return note('Запас полон. Продай кого-нибудь: нажми на бойца, потом «Продать».');
 sel=null;if(r.up){msg=`${U[r.u.type].n} получает звезду! Он почти вдвое сильнее.`;tune([520,660,880])}else{msg=`${U[r.u.type].n}. ${U[r.u.type].d}`;beep(440,.08,'square',.05,660)}save();ui()}
function doBuild(t){if(phase!=='prep')return;const p=P(),r=build(p,t);
 if(!r.b)return note({gold:'Не хватает монет.',cap:`Построек уже ${bcap()}, это предел в этом раунде.`,one:'Казарма может быть только одна.',room:'На поле нет свободной клетки.'}[r]);
 msg=`${BL[t].n}. ${BL[t].d}`;sel=null;beep(220,.12,'square',.06,330);save();ui()}
function doRoll(){const p=P();if(phase!=='prep'||p.gold<1||tab!=='u')return;p.gold--;deal(p);beep(360,.07);save();ui()}
$('roll').onclick=doRoll;$('go').onclick=ready;$('tab').onclick=()=>{tab=tab==='u'?'b':'u';sel=null;msg=tab==='b'?'Постройки остаются между раундами. Нажми на свою постройку, чтобы починить или убрать.':msg;ui();$('shop').scrollLeft=0};
$('spd').onclick=()=>{speed=speed===1?2:1;store.set('spd',speed);$('spd').textContent='Скорость ×'+speed};
$('mid').onclick=()=>{if(isNet()&&phase!=='end'){if($('mid').dataset.sure){Net.leave();go('menu')}else{$('mid').dataset.sure=1;$('mid').querySelector('b').textContent='точно выйти?';setTimeout(()=>{delete $('mid').dataset.sure;$('mid').querySelector('b').textContent='в меню'},3000)}}else go('menu')};
addEventListener('keydown',e=>{if(!$('game').classList.contains('on')||e.repeat||$('end').classList.contains('on')||$('hand').classList.contains('on')||!G)return;if('12345'.includes(e.key)&&phase==='prep')tab==='u'?doBuy(e.key-1):doBuild(BTYPES[e.key-1]);else if(e.code==='KeyR'&&!e.ctrlKey&&!e.metaKey)doRoll();else if(e.code==='Space'){e.preventDefault();phase==='prep'?ready():tapSpell(me)}});

/* ---------- Экраны ---------- */
let heroes=[store.get('hero','guard'),store.get('hero2','witch')],diff=store.get('diff','norm'),smode='bot',who=0;heroes=heroes.map(h=>HERO[h]?h:'guard');if(!DIFF[diff])diff='norm';
function go(id){document.querySelectorAll('.scr').forEach(s=>s.classList.toggle('on',s.id===id));for(const x of['end','ban','hand'])$(x).classList.remove('on');
 if(id!=='game'){G=null;B=null;phase='none';aim=null}
 if(id==='menu'){const s=store.get('save',null);$('mCont').hidden=!s;$('mBot').className=s?'':'hot';$('mSnd').textContent='Звук: '+(snd?'да':'нет');scene()}
 if(id==='game')fit()}
function openSetup(m){smode=m;who=0;go('setup');setup()}
function setup(){const h=heroes[who];$('setT').textContent=smode==='duo'?`Игрок ${who+1}: выбери героя`:'Выбери героя';
 $('heroes').innerHTML=Object.keys(HERO).map(k=>`<button data-h="${k}" aria-pressed="${k===h}" aria-label="${HERO[k].n}"><img src="${IMG[k]}" alt=""></button>`).join('');
 $('heroBig').innerHTML=`<img src="${IMG[h]}" alt=""><div><b>${HERO[h].n}</b><span>${HERO[h].s}</span><p>${HERO[h].d}</p></div>`;
 $('botBox').hidden=smode!=='bot';$('netBox').hidden=smode!=='net';$('start').hidden=smode==='net';
 $('diffs').innerHTML=Object.keys(DIFF).map(k=>`<button data-d="${k}" aria-pressed="${k===diff}">${DIFF[k].n}</button>`).join('');$('diffTxt').textContent=DIFF[diff].d;
 $('start').textContent=smode==='duo'&&who===0?'Дальше: игрок 2':'Начать матч';if(smode==='net')Net.setup()}
$('heroes').onclick=e=>{const b=e.target.closest('[data-h]');if(b){heroes[who]=b.dataset.h;store.set(who?'hero2':'hero',b.dataset.h);beep(440,.06);setup()}};
$('diffs').onclick=e=>{const b=e.target.closest('[data-d]');if(b){diff=b.dataset.d;store.set('diff',diff);beep(440,.06);setup()}};
$('start').onclick=()=>{if(smode==='duo'){if(who===0){who=1;setup();$('setup').scrollTop=0;return}go('game');newMatch('duo',heroes,['Игрок 1','Игрок 2']);return}
 go('game');newMatch('bot',[heroes[0],pick(Object.keys(HERO).filter(h=>h!==heroes[0]))],['Ты','Бот'],diff)};
$('setBack').onclick=()=>{if(smode==='duo'&&who===1){who=0;setup()}else{if(smode==='net')Net.leave();go('menu')}};
$('mBot').onclick=()=>openSetup('bot');$('mDuo').onclick=()=>openSetup('duo');$('mNet').onclick=()=>openSetup('net');$('mUnits').onclick=()=>go('codex');
$('mCont').onclick=()=>{const s=store.get('save',null);if(!s)return go('menu');go('game');G=s;me=0;uid=1+Math.max(0,...s.p.flatMap(p=>[...p.units,...p.blds].map(u=>u.id)));openPrep()};
$('mSnd').onclick=()=>{snd=!snd;store.set('snd',snd);$('mSnd').textContent='Звук: '+(snd?'да':'нет');beep(440)};
document.querySelectorAll('[data-to]').forEach(b=>b.onclick=()=>go(b.dataset.to));
$('units').innerHTML='<h2>Бойцы</h2>'+TYPES.map(t=>{const d=U[t];return`<div><img src="${IMG[t]}" alt=""><b>${d.n}</b><span>Цена ${d.cost}, здоровье ${d.hp}, удар ${d.atk}</span><span>${d.ab}. ${d.d}</span></div>`}).join('')+'<h2>Постройки</h2>'+BTYPES.map(t=>{const d=BL[t];return`<div><img src="${IMG[t]}" alt=""><b>${d.n}</b><span>Цена ${d.cost}${t==='trap'?'':', прочность '+d.hp}</span><span>${d.d}</span></div>`}).join('')+'<h2>Герои</h2>'+Object.keys(HERO).map(t=>{const d=HERO[t];return`<div><img src="${IMG[t]}" alt=""><b>${d.n}</b><span>${d.s}</span><span>${d.d}</span></div>`}).join('');

/* заставка: две армии по берегам реки */
function scene(){const c=$('scene'),w=c.clientWidth,h=c.clientHeight;if(!w)return;const k=Math.max(2,Math.round(Math.min(w/125,h/150))),W=Math.ceil(w/k),H=Math.ceil(h/k);c.width=W;c.height=H;const x=c.getContext('2d'),r=seeded(41),R=(q,a,b,ww=1,hh=1)=>{x.fillStyle=q;x.fillRect(a|0,b|0,ww,hh)},land=w>h,hz=Math.round(H*(land?.5:.36)),mid=W/2;
 ['#f2784b','#f7955a','#fbb36b','#fdcb80','#fee0a0'].forEach((q,i)=>R(q,0,hz*i/5,W,hz/5+1));
 R('#fff3cf',mid-11,hz-22,22,22);R('#fff3cf',mid-15,hz-17,30,17);
 for(let i=0;i<7;i++){const a=r()*W,b=4+r()*hz*.5;R('#ffe9c0',a,b,16,2);R('#ffe9c0',a+4,b-2,8,2)}
 for(let i=0;i<W;i++){const m=Math.abs(i-mid)/mid,t=7+m*12+Math.sin(i*.21)*3+Math.sin(i*.07)*4;R('#a8506a',i,hz-t,1,t+1)}
 const tow=(a,col,dk,fl)=>{for(const[o,ww,hh]of[[0,8,26],[8,16,16],[24,8,31]]){R(col,a+o,hz-hh,ww,hh+3);R(dk,a+o+ww-2,hz-hh,2,hh+3);for(let i=0;i<ww;i+=4)R(col,a+o+i,hz-hh-2,2,2)}R('#1c1420',a+13,hz-7,6,9);R('#ffd84a',a+27,hz-22,2,4);R('#ffd84a',a+3,hz-18,2,4);R('#1c1420',a+28,hz-42,1,10);R(fl,a+29,hz-42,7,4)};
 tow(mid-(land?W*.4:W*.46),'#7b8fa8','#5a6c86','#3f86ee');tow(mid+(land?W*.4-32:W*.46-34),'#a8776a','#865648','#e8492f');
 for(let j=hz;j<H;j++){const q=j-hz,bw=5+q*.17+Math.sin(j*.2)*2,m=mid+Math.sin(j*.05)*5;R('#6fae45',0,j,W);R('#d9a765',m,j,W-m);R('#4d8a33',m-bw-1,j,2);R('#f0cd95',m+bw,j,2);R('#2f86c4',m-bw,j,bw*2)}
 for(let i=0;i<W*H/60;i++){const a=r()*W,b=hz+3+r()*(H-hz);if(Math.abs(a-mid)>12+(b-hz)*.2)a<mid?R(r()<.5?'#5f9c3c':'#83c254',a,b,1,2):R(r()<.5?'#c9945a':'#e6bb7c',a,b,2)}
 for(let i=0;i<14;i++)R('#8fd0f0',mid-5+r()*10,hz+3+r()*(H-hz),4);
 const L=[['archer',0],['mage',0],['healer',0],['knight',1],['berserk',1],['rogue',1]],rows=land?4:3,step=land?22:19;
 for(let j=0;j<rows;j++)for(const s of[0,1]){const y=hz+16+j*step,gap=17+(y-hz)*.2;for(let i=0;i<(land?6:3);i++){const t=i===0?pick(['knight','berserk']):i===1?pick(['rogue','knight','berserk']):pick(['archer','mage','healer']),im=SP[t][s].n,a=mid+(s?1:-1)*(gap+i*19+(j%2)*5);if(a<-4||a>W+4||y>H+4)continue;x.fillStyle='#1c142044';x.fillRect(a-7|0,y-1,14,3);x.save();x.translate(Math.round(a),y);if(s)x.scale(-1,1);x.drawImage(im,-Math.round(im.width/2),-im.height+1);x.restore()}}
}
addEventListener('resize',()=>{if($('menu').classList.contains('on'))scene()});

/* кнопка «Назад» на Android: true, если игра обработала её сама */
function appBack(){if($('menu').classList.contains('on'))return false;if($('setup').classList.contains('on'))$('setBack').click();else if($('game').classList.contains('on')&&phase!=='end')$('mid').click();else go('menu');return true}

/* ---------- Главный цикл: бой идёт ровными шагами по 1/60 секунды ---------- */
let last=0,acc=0;
function advance(dt){T+=dt;stepFx(dt*(phase==='fight'&&!isNet()?speed:1));if(!B||(phase!=='fight'&&phase!=='result'))return;
 if(phase==='fight'){acc+=dt*(isNet()?1:aim!==null?.15:speed);let n=0;
  while(acc>=TICK&&n<(isNet()?40:12)&&B.win===null){if(isNet()&&!Net.tick())break;step();if(G.mode==='bot')botCast(1);acc-=TICK;n++}if(acc>.5)acc=.5;
  cnt();hud();if(B.win!==null){aim=null;over+=dt;if(over>.7)finish()}}
 else for(const u of B.u)if(u.hp<=0)u.dead+=dt}
function loop(t){const dt=Math.min(.05,(t-last)/1000||0);last=t;if($('game').classList.contains('on')){advance(dt);draw()}requestAnimationFrame(loop)}
go('menu');requestAnimationFrame(loop);
