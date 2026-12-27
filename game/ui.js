/* ---------- Состояние ---------- */
let phase='none',me=0,sel=null,drag=null,msg='',tab='u',aim=null,ap=null,over=0,glow=[],fseen='';
const DIFFK=DIFFS;
let heroSel=[store.get('hero','guard'),store.get('hero2','witch'),store.get('main',store.get('hero','guard'))].map(h=>HERO[h]?h:'guard'),mapSel=[SIZES.includes(store.get('size'))?store.get('size'):'s',KINDS.includes(store.get('map'))?store.get('map'):'rand'],diff=DIFFS.includes(store.get('diff'))?store.get('diff'):'norm',smode='bot',who=0;

/* ---------- 3D-герой на экране ---------- */
const View={host:null,k:null,yaw:-.45,v:0,act:0,kind:1,t:0,grow:1,drag:null,loopAct:0,ice:0,iceTo:0,tier:null,tm:0,em:0,
 show(host,k,o={}){const nw=host!==View.host||k!==View.k;View.host=host;View.loopAct=o.loop||0;if(nw){View.k=k;View.grow=still?1:.35;View.v=still?0:o.spin??5;View.yaw=-.45-View.v/2.12;View.act=0}if(V3.ok()){if(V3.canvas.parentNode!==host){host.innerHTML='';host.append(V3.canvas)}}else host.innerHTML=`<img src="${PORT[k][1]}" alt="">`},
 cast(n){if(View.iceTo)return;View.act=1;View.kind=n;const h=View.host;if(!h)return;const r=document.createElement('i');r.className='pulse';r.style.setProperty('--c',HERO[View.k].at);h.append(r);setTimeout(()=>r.remove(),900);sfx(n===2?'cast':'skill')},
 step(dt){const h=View.host;if(!h||!V3.ok()||V3.canvas.parentNode!==h||!h.clientWidth)return;View.tm+=dt;if(!View.iceTo)View.t+=dt;View.ice+=(View.iceTo-View.ice)*Math.min(1,dt*9);if(View.ice<.02&&!View.iceTo)View.ice=0;if(View.tier&&!View.iceTo&&!still&&SET.parts&&(View.em+=dt)>.09){View.em=0;Spark.rise(Spark.mid(h),View.tier.slice(1),1)}View.grow+=(1-View.grow)*Math.min(1,dt*7);if(View.act>0)View.act=Math.max(0,View.act-dt/(View.kind===2?1.3:.9));else if(View.loopAct&&View.t%3<dt)View.act=1,View.kind=2;
  if(!View.drag){View.yaw+=View.v*dt;View.v*=Math.pow(.12,dt);const idle=h.id==='mHero'?SET.spin&&!still:false;if(idle&&Math.abs(View.v)<.4)View.v=.4;else if(!idle&&Math.abs(View.v)<.3){let q=(View.yaw+.45)%(Math.PI*2);if(q>Math.PI)q-=Math.PI*2;if(q<-Math.PI)q+=Math.PI*2;if(View.free!==View.k)View.yaw-=q*Math.min(1,dt*4)}}
  const d=Math.min(2,window.devicePixelRatio||1),w=Math.round(h.clientWidth*d),hh=Math.round(h.clientHeight*d);V3.render(View.k,w,hh,{yaw:View.yaw,t:View.t,act:View.act,kind:View.kind,grow:View.grow,ice:View.ice,tm:View.tm,zoom:1.52,cy:19.5,flash:View.act>.75?(View.act-.75)*.8:0})}};
for(const id of['mHero','hView']){const h=$(id);h.addEventListener('pointerdown',e=>{View.drag={x:e.clientX,m:0,t:performance.now()};try{h.setPointerCapture(e.pointerId)}catch(_){}});
 h.addEventListener('pointermove',e=>{const q=View.drag;if(!q)return;const d=e.clientX-q.x;q.x=e.clientX;q.m+=Math.abs(d);View.yaw+=d*.012;View.v=d*.5;View.free=View.k});
 const up=()=>{const q=View.drag;View.drag=null;if(q&&q.m<6){if(id==='mHero')openHeroes(2,'menu');else{const n=1+Math.round(Math.random());View.cast(n);Voice.say(View.k,[0,n][Math.round(Math.random())],{prio:1})}}};h.addEventListener('pointerup',up);h.addEventListener('pointercancel',()=>{View.drag=null})}
$('mHero').addEventListener('keydown',e=>{if(e.key==='Enter')openHeroes(2,'menu')});

/* ---------- Ход матча ---------- */
/* в боях с ботом и по сети герой только из открытых */
const owned=k=>progOwn(Acc.prog(),k),mainHero=()=>{if(!owned(heroSel[2]))heroSel[2]='guard';return heroSel[2]},lvMine=k=>Acc.prog().h[k]||LV0();
/* o.rule: usual, ban (o.ban список запретов) или all. Прокачка и база действуют только в обычном матче с ботом */
const ownRule=r=>r==='usual'||r==='pole';
function newMatch(mode,hs,names,df,o={}){me=0;const rule=o.rule||'usual',seed=o.seed===undefined?Math.random()*2**31|0:o.seed,size=rule==='all'?'l':rule==='pole'?poleSize(o.size||mapSel[0]):o.size||mapSel[0],map=rule==='pole'?'pole':o.map&&o.map!=='rand'?o.map:(mode==='duo'||rule!=='usual')&&mapSel[1]!=='rand'?mapSel[1]:kindOf(seed),up=mode==='bot'&&ownRule(rule),pts=rule==='pole'&&polePts.length===2?[...polePts]:undefined,pr=Acc.prog(),sh={easy:0,norm:.3,hard:.7}[df];
 setMap(size,map,seed,pts);G={mode,rule,...(pts?{pts}:{}),diff:df,seed,size,map,pool:poolBan(seed,K.pool,o.ban||[]),round:0,turn:0,...(rule==='all'?{allin:1}:{})};if(G.allin)setGeo(G);
 G.p=hs.map((h,i)=>newP(h,names[i],up?(i?botLv(lvMine(hs[0]),df):[...lvMine(h)]):null,up?(i?pr.b.map(v=>Math.round(v*sh)):[...pr.b]):null));if(up)for(const p of G.p)p.allow=[...pr.n];
 if(rule==='draft')dftSet(o.P);if(mode==='bot')Acc.botStart(G);if(rule==='draft'){hud();dftFin(nextRound)}else nextRound()}
function nextRound(){
 G.round++;if(G.mode==='net')pay(P());else{pay(G.p[0]);pay(G.p[1],G.mode==='bot'?(G.diff==='easy'&&G.round>1?-Math.round(2*K.inc(5)/11):G.diff==='hard'?1:0):0)}
 G.turn=0;G.botDone=false;save();openPrep()}
function openPrep(){
 Clash.stop();pinOn=false;B=null;aim=null;sel=null;drag=null;tab='u';FX=[];TX=[];BOLT=[];BEAM=[];cast3=[null,null];fseen='';msg=tr(G.allin?'allTip':G.mode==='exp'?'expSee':'h'+Math.min(G.round-1,6));mFight=false;
 if(G.mode==='duo'){me=G.turn;phase='hand';curtain(P().name,tr(me?'handA':'handB'),tr('handGo'),()=>{phase='prep';forms();ui();boonSheet();mapHello();if(!P().offer)swapAsk()});ui();return}
 phase='prep';forms();ui();if(isNet())Net.prep();boonSheet();mapHello();if(!P().offer)swapAsk()}
const mapHello=()=>{if(G.mode!=='exp'&&G.round===1)banner(tr('k_'+KIND),(isNet()?G.p[1-me].name+(G.cups&&G.cups[1-me]!=null?', '+tr('cupsCh',G.cups[1-me]):'')+'. ':'')+tr('mapNote',tr('z_'+G.size))+'. '+tr('d_'+KIND),2600)};
function save(){if(G&&G.mode==='exp')return Exp.keep();if(G&&G.mode!=='net')store.set('save',!matchOver()?G:null)}
/* All-in идёт до двух побед, остальные матчи до разрушенной цитадели */
const wins=i=>G.p[i].w||0,matchOver=()=>G.allin?wins(0)>1||wins(1)>1||G.round>=5&&B&&B.win!==null:G.p[0].hp<=0||G.p[1].hp<=0;
/* построения игрока: какие сложились и кто светится */
let cur=[];
function forms(){const p=P(),a=armyOf(p),U0=field(p),B0=p.blds.filter(b=>b.hp>0);cur=formations(a).map(f=>({k:f.k,on:f.on.map(q=>{const i=a.units.indexOf(q);return i>=0?U0[i]:B0[a.blds.indexOf(q)]})}));glow=[...new Set(cur.flatMap(f=>f.on))];
 const now=cur.map(f=>f.k),old=fseen.split(',');const nw=now.find(k=>!old.includes(k));if(nw&&phase==='prep'){toast(FT[nw][li()],FT[nw][4+li()]);sfx('ice')}fseen=now.join()}
let toT=0;function toast(a,b=''){const t=$('toast');t.innerHTML=`<b>${a}</b>${b?`<span>${b}</span>`:''}`;t.classList.remove('on');void t.offsetWidth;t.classList.add('on');clearTimeout(toT);toT=setTimeout(()=>t.classList.remove('on'),1700)}
function toastMenu(t){setTimeout(()=>sheet(`<p>${t}</p>`,true),50)}
function boonSheet(){const p=P();if(!p.offer)return;const o=p.offer;sheet(`<h2>${tr('boonT')}</h2><p class="note">${tr('boonD')}</p><div class="boons">${o.map((b,i)=>`<button data-b="${b}" style="--i:${i}"><img src="${IMG['i_'+b]}" alt=""><b>${RT[b][li()]}</b><span>${rD(b)}</span></button>`).join('')}</div>`);
 $('sheet').querySelectorAll('[data-b]').forEach(b=>b.onclick=()=>{if(!takeBoon(p,b.dataset.b))return;closeSheet();tune([520,660,880]);toast(RT[b.dataset.b][li()],rD(b.dataset.b));save();forms();ui();swapAsk()})}
function ready(){
 if(phase==='wait'&&isNet()){phase='prep';Net.unarm();closeSheet();sfx('tap');ui();return} /* передумал: войско снова можно менять */
 if(phase!=='prep'||P().offer)return;const p=P();
 if(!p.units.length)return note(tr('nBuy'));
 if(!G.allin&&(SET.auto||!field(p).length))fill(p);sel=null;drag=null;
 if(G.mode==='duo'&&G.turn===0){G.turn=1;save();openPrep();return}
 if(isNet()){phase='wait';Net.army(armyOf(p));ui();return}
 if(G.mode==='exp'){launch(G.p.map(armyOf),Math.random()*2**31|0);return}
 if(G.mode==='bot'&&!G.botDone){G.p[1].foeB=p.blds.length;if(G.sq)botSwap(G.p[1],1,G.diff);botPrep(G.p[1],G.diff!=='easy');G.botDone=true}
 const sd=Math.random()*2**31|0;if(G.mode==='duo'){phase='hand';curtain(tr('fight'),tr('handF'),tr('handS'),()=>launch(G.p.map(armyOf),sd));return}
 launch(G.p.map(armyOf),sd)}
function launch(armies,seed){
 armies.forEach((a,i)=>{G.p[i].last=scoutOf(a);G.p[i].lastPt=ptCount(a);dftSeen(i,a)});RAY=null;if(!isNet())me=0;
 makeBattle(armies,G.round,seed,G.p.map(p=>p.hp));acc=0;over=0;FX=[];TX=[];BOLT=[];BEAM=[];phase='fight';mFight=true;const o=1-me,d=G.mode==='duo'?'':B.forms[o].slice(0,3).map(f=>FT[f.k][li()]).join(', ');const hi=()=>{banner(tr('fight'),d?`${G.p[o].name}: ${OT[B.ord[o]][li()].toLowerCase()}. ${d}`:'',d?1500:800);tune([260,330,390])};
 ui();if(isNet()&&Net.behind())hi();else clashOf(G.round===1||G.mode==='exp'&&!G.seen||!!G.p[o].boss,hi);if(G.mode==='exp')G.seen=1}
function finish(){
 phase='result';const w=B.win,lose=[0,1].map(s=>Math.round(B.cit0[s]-B.cit[s])),nm=i=>G.mode==='duo'?tr('citOf',G.p[i].name):tr(i===me?'myCit':'foeCit');
 const t=w===2?tr('draw'):G.mode==='duo'?tr('pWins',G.p[w].name):tr(w===me?'rWon':'rLost');
 settle(G.p[0],0);settle(G.p[1],1);conquer();evict(G.p[0]);evict(G.p[1]);if(G.allin&&w<2)G.p[w].w=wins(w)+1;
 const cap=[0,1].flatMap(i=>B.grab[i].map(g=>G.mode==='duo'?`${G.p[i].name}: ${tr(g.back?'tookBack':'took')}`:tr(i===me?(g.back?'tookBack':'took'):'lostC')));
 for(const q of B.pts)if(q.k==='store'&&q.own!=null&&w!==null&&(G.mode==='duo'||q.own===me))cap.push((G.mode==='duo'?G.p[q.own].name+': ':'')+tr('stGot',POLE.store()));
 const s=G.allin?tr('allWins',wins(me),wins(1-me)):([0,1].filter(i=>lose[i]>0).map(i=>tr('loses',nm(i),lose[i])).join('. ')||tr('intact'))+(cap.length?'. '+cap.join(', '):'');
 if(w<2)tune(G.mode!=='duo'&&w!==me?[300,240,180]:[390,520,660]);ui();banner(t,s,2500);
 if(G.mode==='exp'){const m=G;setTimeout(()=>{if(G===m&&phase==='result')Exp.after(w===0)},2300);return}if(isNet())Net.result(G.p.map(p=>p.hp));const m=G,r=G.round;
 setTimeout(()=>{if(G!==m||phase!=='result'||G.round!==r)return;if(matchOver()||G.round>=20)endMatch();else nextRound()},2500)}
function endMatch(why){
 closeSheet();phase='end';mFight=false;store.set('save',null);const a=G.allin?wins(0):G.p[0].hp,b=G.allin?wins(1):G.p[1].hp,w=why==='left'?me:a===b?2:a>b?0:1,win=w===me,duo=G.mode==='duo';
 const fr=isNet()&&G.friend;if(isNet()){if(!fr)Net.want=false;store.set('net',null);if(why!=='left')Net.end(w)}
 const t=w===2?tr('draw'):duo?tr('pWins',G.p[w].name):tr(win?'win':'lose'),d=G.allin&&why!=='left'?tr('allWins',wins(duo?0:me),wins(duo?1:1-me)):tr(why==='left'?'eLeft':w===2?'eDraw':duo?'eDuo':win?'eWin':'eLose'),rk=(G.mode==='bot'&&G.ticket&&Acc.tok)||(isNet()&&G.ranked&&Acc.tok);
 $('end').className='over '+(win||duo?'win':w===2?'':'lost');$('end').innerHTML=`<div id="eView" class="v3"></div><h1></h1><p>${d} ${tr('rounds',G.round)}</p><p id="eCups" class="big3">${rk?tr('cupsWait'):''}</p><p id="eGems" class="big3"></p>${fr?`<p>${tr('roomKeep')}</p>`:''}<button class="hot big" id="again">${tr(fr?'toRoom':'again')}</button><button id="toMenu">${tr('toMenu')}</button>`;$('end').querySelector('h1').textContent=t;
 $('end').classList.add('on');View.iceTo=View.ice=0;View.tier=null;View.show($('eView'),G.p[w===2?0:duo?w:me].hero,{spin:7,loop:win||duo});const mode=G.mode;
 if(G.mode==='bot'&&G.ticket&&Acc.tok)Acc.botEnd(G.ticket,w===2?2:win?1:0).then(r=>cupsGot(r.err?{d:0}:r));else if(G.mode==='bot'&&!Acc.tok&&win){Acc.earn(GEMS[G.diff]);gemsGot(GEMS[G.diff])}
 $('again').onclick=()=>{$('end').classList.remove('on');if(fr&&Net.want){Net.toRoom();return}mode==='net'?openSetup(G&&G.ranked?'rank':'net'):openSetup(mode,G&&G.rule||'usual')};$('toMenu').onclick=()=>{if(fr)Net.leaveQ();go('menu')};tune(win||duo?[390,490,590,780]:[330,260,200,150]);setTimeout(()=>{if(phase==='end')Voice.say(G.p[w===2?0:duo?w:me].hero,win||duo?3:4,{prio:1})},650);if(win||duo)setTimeout(()=>{const v=$('eView');if(v)for(const c of[['#ffc83d','#fff'],['#9fe0fa','#ff8a5c']])Spark.burst(Spark.mid(v),c,40,520)},250)}
function gemsGot(n){const e=$('eGems');if(!e||!n)return;const T0=Acc.prog().g;e.innerHTML=`${gemI}<em class="g">0</em>`;const v=Spark.mid($('eView')),q=Spark.mid(e),b=e.querySelector('em');let k=0;setTimeout(()=>{if(!e.isConnected)return;Spark.burst(v,['#9fe0fa','#fff','#ffc83d'],40,380);Spark.fly(v,q,8+n/8);const go=()=>{k=Math.min(1,k+.028);b.textContent='+'+Math.round(n*k);if(k<1&&e.isConnected)requestAnimationFrame(go);else if(e.isConnected){e.insertAdjacentHTML('beforeend',`<small>${tr('gems')}: ${T0}</small>`);e.classList.add('done')}};setTimeout(go,420)},350)}
function cupsGot(m){gemsGot(m.g);const e=$('eCups');if(!e||!$('end').classList.contains('on'))return;if(m.d===0&&!m.me){e.innerHTML='';return}const d=m.d||0,to=m.me?m.me.cups:0;let n=0;const stp=()=>{n=Math.min(1,n+.04);e.innerHTML=`${cupI}${Math.round(to-d+d*n)} <em class="${d<0?'neg':''}">${d>0?'+':''}${d}</em>`;if(n<1&&$('end').classList.contains('on'))requestAnimationFrame(stp)};stp()}
function curtain(t,s,b,f){$('hand').innerHTML=`<img src="${PORT[P().hero][1]}" alt=""><h2></h2><p>${s}</p><button class="hot big">${b}</button>`;$('hand').querySelector('h2').textContent=t;$('hand').classList.add('on');$('hand').querySelector('button').onclick=()=>{$('hand').classList.remove('on');f()}}
function sheet(html,close){const s=$('sheet');s.innerHTML=`<div class="box">${html}${close?`<button class="big" id="shX">${tr('close')}</button>`:''}</div>`;s.classList.add('on');s.dataset.c=close?1:'';if(close)$('shX').onclick=closeSheet}
function closeSheet(){$('sheet').className='over';$('sheet').innerHTML=''}
/* карточка открывается по отпусканию пальца, и click того же касания попадает уже в неё: пропускаем его */
let sheetAt=-1e9;$('sheet').addEventListener('click',e=>{if(performance.now()-sheetAt<350){e.stopPropagation();e.preventDefault()}},true);
$('sheet').addEventListener('click',e=>{if(e.target===$('sheet')&&$('sheet').dataset.c)closeSheet()});
const cT=[0,0];function callout(s,h,k){const i=G.mode==='duo'?s:s===me?0:1,e=$('call'+i);e.innerHTML=`<img src="${PORT[h][0]}" alt=""><span><b>${hT(h,k===2?4:2)}</b><q>${esc(lineOf(h,k))}</q></span>`;Voice.say(h,k,{pan:i?.35:-.35,prio:k===2});e.className='call'+(i?' foe':'')+(k===2?' ult':'');void e.offsetWidth;e.classList.add('on');clearTimeout(cT[i]);cT[i]=setTimeout(()=>e.classList.remove('on'),k===2?2100:1600)}

/* ---------- Управление полем ---------- */
function slot(x,y){const c=Math.floor((x-6)/CW);if(c<0||c>=COLS||!G)return null;if(y>=OY-GAP-CH&&y<OY-GAP+Math.min(8,GAP/2)&&P().out.includes(c))return{f:true,r:-1,c};if(y>=OY&&y<OY+ROWS*CH)return{f:true,r:Math.floor((y-OY)/CH),c};if(y>=BY-3&&y<=LH)return{f:false,r:0,c};return null}
const at=q=>q&&(q.f?atF(P(),q.r,q.c):atB(P(),q.c));
function note(t){msg=t;sel=null;beep(160,.12);ui()}
function move(u,q){const p=P(),o=at(q),ub=!!BL[u.type],ob=o&&!!BL[o.type];if(o===u)return;
 if(q.f&&!ownCell(p,q.r,q.c))return note(tr(blkd(q.r,q.c)?'nRock':'nLost'));
 if(ub&&!q.f)return note(tr('nBOnly'));
 if(ob&&!u.f&&!ub)return note(tr('nBusy'));
 if((ub||ob)&&(q.r===-1||u.r===-1))return note(tr('nBOnly'));
 if(!ub&&q.f&&!u.f&&!o&&field(p).length>=cap(p))return note(tr('nCap',cap(p)));
 const go2=()=>{if(o){o.r=u.r;o.c=u.c;if(!ob)o.f=ub?true:u.f}u.r=q.r;u.c=q.c;if(!ub)u.f=q.f};if(ub||ob){if(!keepPass(p,go2))return note(tr('nSeal'))}else go2();u.pop=T;sel=null;beep(330,.06);changed()}
/* повернуть стену вдоль или поперёк */
function turnWall(u){if(phase!=='prep'||P().offer)return;if(!turn(P(),u)){msg=tr('nSeal');beep(160,.12);buzz(25);toast(tr('nSealT'),tr('nSeal'));ui();return}u.pop=T;const q=pc(u.r,u.c);FXV.burst(q.x,vy(q.y),['#fff','#9cc6e2'],14,40);beep(260,.09,'square',.06,390);buzz(12);changed()}
function changed(){tipOff();forms();save();ui()}
const pt=e=>toField(e.clientX,e.clientY);
/* пальцы на поле: один двигает карту, два приближают */
const TCH=new Map();let pinch=null,pan=null;
const two2=()=>{const[a,b]=[...TCH.values()];return{x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.max(20,Math.hypot(a.x-b.x,a.y-b.y))}};
/* первый палец или мышь: всё, что осталось от оборванного жеста, забываем, иначе бойцы перестают перетаскиваться */
function dropStale(){TCH.clear();pinch=pan=null;press=false;edge=null;if(drag&&!drag.buy)drag=null;grabEnd()}
function touchDown(e){if(e.isPrimary)dropStale();TCH.set(e.pointerId,{x:e.clientX,y:e.clientY});if(TCH.size===2&&!grab){pinch={...two2(),k:Z.k};pan=null;press=false;if(drag&&!drag.buy){drag=null;ui()}tipOff();zGo=null}return!!pinch}
function touchMove(e){const t=TCH.get(e.pointerId);if(!t)return false;const ox=t.x,oy=t.y;t.x=e.clientX;t.y=e.clientY;
 if(pinch&&TCH.size>1){const q=two2();Z.x-=(q.x-pinch.x)*DP/S;Z.y-=(q.y-pinch.y)*DP/S;cam();zoomAt(pinch.k*q.d/pinch.d,q.x,q.y);pinch.x=q.x;pinch.y=q.y;return true}
 if(pan&&pan.id===e.pointerId){if(!pan.on&&Math.hypot(t.x-pan.x,t.y-pan.y)<7)return false;if(!pan.on){pan.on=true;tipOff()}Z.x-=(t.x-ox)*DP/S;Z.y-=(t.y-oy)*DP/S;cam();return true}return!!pinch}
function touchUp(e){TCH.delete(e.pointerId);if(pan&&pan.id===e.pointerId)pan=null;const was=!!pinch;if(!TCH.size)pinch=null;return was}
cv.addEventListener('wheel',e=>{e.preventDefault();tipOff();zGo=null;zoomAt(Z.k*Math.exp(-e.deltaY*.0015),e.clientX,e.clientY)},{passive:false});
$('zIn').onclick=()=>zoomTo((zGo||Z.k)*1.5);$('zOut').onclick=()=>zoomTo((zGo||Z.k)/1.5);
/* тащим бойца к краю приближенной карты: карта едет следом */
let edge=null;function edgePan(dt){if(!edge||!drag||!drag.mv||Z.k<=1.01)return;const b=cv.getBoundingClientRect(),m=34,sp=v=>v<m?-1+Math.max(0,v)/m:0,l=edge.x-b.left,r=b.right-edge.x,t=edge.y-b.top,d=b.bottom-edge.y;if(l<0||r<0||t<0||d<0)return;const vx=sp(l)-sp(r),vy1=sp(t)-sp(d);if(!vx&&!vy1)return;Z.x+=vx*dt*190/Z.k;Z.y+=vy1*dt*190/Z.k;cam();const q=toField(edge.x,edge.y-(drag.buy?edge.lift*S/DP:0));drag.x=q.x;drag.y=q.y}
const aimAt=q=>{ap={x:clamp(q.x,8,GW-8),y:clamp(q.y,20,YB-5)}};let press=false;
cv.addEventListener('pointerdown',e=>{if(!G)return;tipOff();if(touchDown(e))return;const q=pt(e);
 if(phase==='fight'&&aim){aimAt(q);press=true;try{cv.setPointerCapture(e.pointerId)}catch(_){}return}
 const hold=()=>{pan={id:e.pointerId,x:e.clientX,y:e.clientY};try{cv.setPointerCapture(e.pointerId)}catch(_){}};
 if(phase!=='prep')return hold();const s=slot(q.x,q.y),u=at(s),pp=!sel&&!u&&PTS.length&&ptIn(q);if(pp){pinSet(pp.i);return}
 if(sel&&s&&!u){move(sel,s);return}
 if(u){drag={u,b:!!BL[u.type],x:q.x,y:q.y,sx:q.x,sy:q.y,mv:false};try{cv.setPointerCapture(e.pointerId)}catch(_){}}else{sel=null;pinOn=false;ui();hold();if(e.pointerType!=='mouse')tipField(q)}});
cv.addEventListener('pointermove',e=>{if(touchMove(e))return;const q=pt(e);if(aim&&(press||e.pointerType==='mouse'))aimAt(q);if(e.pointerType==='mouse'&&!drag&&phase==='prep')tipField(q);if(drag&&!drag.buy){edge={x:e.clientX,y:e.clientY,lift:0};drag.x=q.x;drag.y=q.y;if(Math.hypot(q.x-drag.sx,q.y-drag.sy)>4){drag.mv=true;tipOff()}}});
cv.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse')tipOff()});
cv.addEventListener('pointerup',e=>{edge=null;if(touchUp(e))return;if(aim&&press&&phase==='fight'){press=false;const a=aim;aim=null;doCast(a.s,a.k,ap.x,vy(ap.y+6));return}
 if(!drag||drag.buy)return;const d=drag;drag=null;if(phase!=='prep')return;if(d.mv){const s=slot(d.x,d.y);if(s)move(d.u,s);else if(G.allin)dropOut(d.u);else ui()}else if(pinOn&&U[d.u.type])pinTap(d.u);else if(sel===d.u&&d.u.type==='wall')turnWall(d.u);else{sel=sel===d.u?null:d.u;ui()}});
cv.addEventListener('pointercancel',e=>{touchUp(e);edge=null;if(drag&&!drag.buy)drag=null;press=false});

/* ---------- Подсказка с характеристиками ---------- */
let tipU=null,tipK='',tipT=0;
function tipOff(){clearTimeout(tipT);tipU=null;tipK='';$('tip').className=''}
const TMAX={hp:900,atk:62,dps:62,rng:92,spd:62};
function tipHtml(type,o={}){
 const p=o.foe?null:P(),bld=!!BL[type],d=U[type]||BL[type],s=statOf(p,type,o.star||1,o.fs||[]),z=statOf(null,type,o.star||1),n=v=>{v=v<20?Math.round(v*10)/10:Math.round(v);return li()?String(v).replace('.',','):v};
 const isB=bld;const row=(k,v,b,max,txt)=>{const w=x=>Math.min(100,Math.sqrt(x/max)*100),up=Math.round(v-b);return`<li><span>${tr('t_'+k)}</span><i><u style="width:${w(v)}%"></u><s style="width:${w(Math.min(b,v))}%"></s></i><b>${txt||n(v)}${up>0&&!txt?` <em>+${up}</em>`:''}</b></li>`};
 let r='';if(type!=='trap')r+=row('hp',s.hp,z.hp,TMAX.hp);
 if(s.atk&&type!=='bomber')r+=row('atk',s.atk,z.atk,TMAX.atk)+(type==='geyser'?'':row('dps',s.atk*s.rate,z.atk*z.rate,TMAX.dps));
 if(s.blast)r+=row('blast',s.blast,z.blast,900);if(s.heal&&!isB)r+=row('heal',s.heal,z.heal,40);if(s.shield)r+=row('shield',s.shield,z.shield,200);if(s.regen)r+=row('regen',3,3,5,'3%');
 if(s.rng&&type!=='bomber')r+=row('rng',s.rng,z.rng,TMAX.rng,s.rng<30?tr('melee'):tr('cells',n(Math.round(s.rng/CW*2)/2)));if(s.spd)r+=row('spd',s.spd,z.spd,TMAX.spd,tr(s.spd<27?'slow':s.spd<40?'medium':'fast'));
 const fs=(o.fs||[]).map(k=>FT[k][li()]);let ft=o.foot||'';if(fs.length)ft+=`<p class="g">${tr('forms')}: ${fs.join(', ')}</p>`;
 return`<header><img src="${IMG[type]}" alt=""><div><h3>${uN(type)}${'★'.repeat((o.star||1)-1)}</h3><p>${uD(type)}</p></div></header><ul>${r}</ul>${ft}`}
/* рядом с тем, на что показали, и всегда целиком на экране */
function tipAt(a,key,html,side){clearTimeout(tipT);const t=$('tip');if(key===tipK&&t.className)return;tipK=key;t.innerHTML=html;t.className='on';const A=$('app').getBoundingClientRect(),w=t.offsetWidth,h=t.offsetHeight,g=12;let x,y;
 if(side==='up'){x=a.left+a.width/2-w/2;y=a.top-h-g;if(y<A.top+4)y=a.bottom+g}else{x=side==='right'?Math.min(toScreen(LW,0).x,cv.getBoundingClientRect().right)+g:$('panel').getBoundingClientRect().left-w-g;y=a.top+a.height/2-h/2}
 t.style.left=clamp(x,A.left+6,Math.max(A.left+6,A.right-w-6))-A.left+'px';t.style.top=clamp(y,A.top+6,Math.max(A.top+6,A.bottom-h-6))-A.top+'px'}
const wide=()=>innerWidth>=innerHeight;
function shopTip(b){if(!b||b.classList.contains('sold')||!G||phase!=='prep')return;const p=P();let t,foot='';if(b.dataset.i){t=p.shop[+b.dataset.i];if(!t)return;foot=starFoot(p,t)}else{t=b.dataset.b||b.dataset.a}
 tipAt(b.getBoundingClientRect(),'s'+(b.dataset.i||'')+t,tipHtml(t,{foot}),wide()?'left':'up')}
const starFoot=(p,t)=>{const k=p.units.filter(u=>u.type===t&&u.star===1).length;return k?`<p class="y">${k>1?tr('tStarNow'):tr('tHave',k)}</p>`:''};
/* боец, постройка или тень врага под указателем */
function tipField(q){const s=slot(q.x,q.y);let u=at(s),foe=false,x,y;if(u){const c=u.f===false?{x:bx(u.c),y:UY}:pc(u.r,u.c);x=c.x;y=c.y}
 else{const L=G.p[1-me].last,spy=P().hero==='spy'||G.mode==='exp';u=L.find(v=>{const c=cell(1,v.r,v.c);return Math.abs(q.x-c.x)<11&&q.y>c.y-17&&q.y<c.y+3&&(v.type!=='trap'||spy)});if(u){foe=true;const c=cell(1,u.r,u.c);x=c.x;y=c.y}}
 cv.style.cursor=u&&!foe?'grab':'';if(!u){if(tipK)tipOff();return}
 const X=v=>toScreen(v,0).x,Y=v=>toScreen(0,v).y,l=X(x-11),r=X(x+11),t=Y(y-17),d=Y(y+3),fs=foe?[]:cur.filter(f=>f.on.includes(u)).map(f=>f.k);
 let foot=foe?`<p class="r">${tr('tShadow')}</p>`:u.type==='decoy'?`<p class="y">${tr('looks',uN(u.as))}</p>`:BL[u.type]&&u.type!=='trap'?`<p class="y">${u.hp>0?tr('durab',Math.round(u.hp*100)):tr('ruined')}</p>`:'';
 tipU=foe?null:u;tipAt({left:l,right:r,top:t,bottom:d,width:r-l,height:d-t},(foe?'f':'m')+(u.id||u.r+'.'+u.c)+u.type+fs,tipHtml(u.type,{star:u.star,foe,fs,foot}),wide()?'right':'up')}

/* ---------- Покупка перетаскиванием: из магазина прямо на клетку ---------- */
let grab=null,skipClick=0;
const shopB=e=>e.target.closest('#shop button[data-i],#shop button[data-b],#shop button[data-a]');
$('shop').addEventListener('dragstart',e=>e.preventDefault());
$('shop').addEventListener('contextmenu',e=>e.preventDefault());
$('shop').addEventListener('pointerover',e=>{if(e.pointerType==='mouse'&&!grab){const b=shopB(e);clearTimeout(tipT);if(b)tipT=setTimeout(()=>shopTip(b),tipK?0:110)}});
$('shop').addEventListener('pointerout',e=>{if(e.pointerType==='mouse'&&!(e.relatedTarget&&e.relatedTarget.closest&&shopB({target:e.relatedTarget})===shopB(e)))tipOff()});
$('shop').addEventListener('pointerdown',e=>{const b=shopB(e);skipClick=0;if(e.isPrimary)dropStale();if(!b||phase!=='prep'||P().offer||grab||e.button)return;const i=b.dataset.i?+b.dataset.i:-1,t=i>=0?P().shop[i]:b.dataset.b||b.dataset.a;if(!t||G.allin&&U[t]&&left2(P(),t)<=0&&e.pointerType==='mouse')return;
 if(e.pointerType!=='mouse')try{$('shop').setPointerCapture(e.pointerId)}catch(_){}
 grab={id:e.pointerId,b,i,t,x:e.clientX,y:e.clientY,on:false,ly:e.clientY,lx:e.clientX};if(e.pointerType!=='mouse')grab.hold=setTimeout(()=>{if(grab&&!grab.on){shopTip(b);skipClick=1;buzz(12)}},330)});
function dragTo(e){const g=grab,q=pt(e),r=cv.getBoundingClientRect(),out=e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom,lift=e.pointerType==='mouse'?0:14;
 edge={x:e.clientX,y:e.clientY,lift};drag.x=q.x;drag.y=q.y-lift;drag.out=out;const h=$('ghost'),A=$('app').getBoundingClientRect();h.hidden=!out;h.style.left=e.clientX-A.left+'px';h.style.top=e.clientY-A.top-lift*2+'px'}
function grabEnd(){if(!grab)return;clearTimeout(grab.hold);grab.b.classList.remove('lift');grab=null;if(drag&&drag.buy)drag=null;edge=null;$('ghost').hidden=true;document.body.classList.remove('drg')}
/* палец ведёт вдоль магазина: листаем его сами. Как только палец пошёл к полю, это уже перенос */
function shopScroll(g,e,dx,dy){const w=wide(),el=w&&!G.allin?$('panel'):$('shop'),can=w?el.scrollHeight>el.clientHeight+2:el.scrollWidth>el.clientWidth+2,along=Math.abs(w?dy:dx),off=w?-dx:-dy;if(!can||off>26||!g.sc&&along<off*1.6)return false;if(!g.sc){g.sc=1;clearTimeout(g.hold);tipOff();skipClick=1}if(w)el.scrollTop-=e.clientY-g.ly;else el.scrollLeft-=e.clientX-g.lx;g.lx=e.clientX;g.ly=e.clientY;return true}
addEventListener('pointermove',e=>{const g=grab;if(!g||e.pointerId!==g.id)return;if(phase!=='prep')return grabEnd();
 if(!g.on){const dx=e.clientX-g.x,dy=e.clientY-g.y;if(Math.hypot(dx,dy)<8)return;if(e.pointerType!=='mouse'&&shopScroll(g,e,dx,dy))return;clearTimeout(g.hold);skipClick=1;tipOff();const p=P(),c=costOf(g.t);if(G.allin&&U[g.t]&&left2(p,g.t)<=0){grabEnd();skipClick=1;return note(tr('nTwo'))}if(p.gold<c){grabEnd();skipClick=1;return note(tr('nGold'))}
  g.on=true;sel=null;g.b.classList.add('lift');document.body.classList.add('drg');$('ghost').src=IMG[g.t];const b=!!BL[g.t];drag={buy:1,b,mv:true,u:{type:g.t,star:1,hp:1,as:poolP(P())[0]}};beep(520,.05,'square',.04,700)}
 dragTo(e)});
addEventListener('pointerup',e=>{const g=grab;if(!g||e.pointerId!==g.id)return;if(!g.on){clearTimeout(g.hold);grab=null;if(e.pointerType!=='mouse'){tipOff();/* сразу после жеста на карте браузер может не прислать click, поэтому покупаем здесь */if(!skipClick){skipClick=1;unitSheet(g)}}return}
 dragTo(e);const q=drag.out?null:slot(drag.x,drag.y),miss=!drag.out;grabEnd();if(phase!=='prep')return;if(q)buyG(g,q);else if(miss)note(tr('nHere'))});
addEventListener('pointercancel',e=>{if(grab&&e.pointerId===grab.id){grabEnd();tipOff()}});
const costOf=t=>G.allin?0:BL[t]?BL[t].cost:ucost(P(),t),buyG=(g,q)=>G.allin?doPut(g.t,q):g.i>=0?doBuy(g.i,q):doBuild(g.t,q);
/* телефон: нажатие показывает, что умеет боец, а ставит его только кнопка */
function unitSheet(g){const p=P(),t=g.t,c=costOf(t),no=p.gold<c||G.allin&&U[t]&&left2(p,t)<=0;sheet(`<div class="uc">${tipHtml(t,{foot:g.i>=0?starFoot(p,t):''})}</div><div class="two2"><button class="big" id="ucN">${tr('cancel')}</button><button class="hot big" id="ucY" ${no?'disabled':''}>${c?tr('putBuy',coin(c)):tr('put')}</button></div>${no?`<p class="note">${tr(G.allin?'nTwo':'nGold')}</p>`:''}`);const s=$('sheet');s.classList.add('low');s.dataset.c=1;sheetAt=performance.now();sfx('skill');$('ucN').onclick=()=>{closeSheet();sfx('tap')};$('ucY').onclick=()=>{closeSheet();buyG(g)}}
/* All-in: поставить, убрать, заполнить, очистить */
function doPut(t,at){if(phase!=='prep')return;const p=P(),bl=!!BL[t];if(bl)return doBuild(t,at);const r=allPut(p,t,at);if(typeof r==='string')return note(tr(r==='lost'&&at&&blkd(at.r,at.c)?'nRock':{two:'nTwo',room:'nRoom',field:'nHere',lost:'nLost',taken:'nTaken'}[r]));sel=null;drop(r.u,at);msg=`${uN(t)}. ${uD(t)}`;beep(440,.08,'square',.05,660);changed()}
function dropOut(u){const p=P();p.units=p.units.filter(v=>v!==u);p.blds=p.blds.filter(v=>v!==u);sel=null;beep(300,.1,'square',.05,120);changed()}
function doCast(s,k,x,y){if(isNet())Net.cast(x===undefined?[k]:[k,Math.round(x),Math.round(y)]);else if(!act(s,k,x,y))toast(tr('notNow'));else buzz(k===2?60:20);cntS='';fightUi()}
function tapSpell(s,k){if(phase!=='fight'||!can(s,k))return;if(HERO[B.hero[s]].aim[k-1]){if(aim&&aim.s===s&&aim.k===k)aim=null;else{aim={s,k};press=false;const c=HERO[B.hero[s]].own?{x:CX,y:CITY[s]+(s?31:-31)}:cluster(OWNAIM.includes(B.hero[s])?1-s:s);ap=c?{x:c.x,y:clamp(vy(c.y)-6,20,YB-5)}:{x:CX,y:60}}fightUi()}else doCast(s,k)}

/* ---------- Панель ---------- */
let banT=0;
function banner(t,s,ms){const b=$('ban');b.style.top='';b.textContent=t;if(s){const m=document.createElement('small');m.textContent=s;b.append(m)}b.classList.remove('on');void b.offsetWidth;b.classList.add('on');clearTimeout(banT);banT=setTimeout(()=>b.classList.remove('on'),ms)}
const coin=n=>`<i class="coin"></i>${n}`;
const hpS=[0,0];
function hud(){const o=G.mode==='duo'?[0,1]:[me,1-me],fg=B&&phase==='fight';o.forEach((i,k)=>{const a=G.p[i];if(!a)return;const h=fg?B.cit[i]:a.hp,mx=fg?B.max[i]:maxOf(a),im=PORT[a.hero][0];if($('hi'+k).src!==im)$('hi'+k).src=im;$('hi'+k).title=tr('level',heroLv(a.lv));$('hl'+k).textContent=heroLv(a.lv);$('hl'+k).hidden=heroLv(a.lv)<2;$('hl'+k).style.background=(tierOf(heroLv(a.lv))||[])[1]||'';$('hn'+k).textContent=a.name||hT(a.hero,0);$('hw'+k).textContent=G.allin?'★'.repeat(wins(i))+'☆'.repeat(Math.max(0,2-wins(i))):'';
  const n=Math.ceil(h),t=n+'/'+mx;if($('hp'+k).textContent!==t){const q=Math.max(0,Math.min(1,h/mx)),b=$('hb'+k),w=b.parentNode;$('hp'+k).textContent=t;b.style.transform=$('hs'+k).style.transform=`scaleX(${q})`;w.classList.toggle('low',q<.35&&q>0);if(n<hpS[k]-1&&fg&&!still){w.classList.remove('hurt');void w.offsetWidth;w.classList.add('hurt')}hpS[k]=n}});
 glowHud(o,fg);const z=fg&&B.u.find(u=>u.boss),e=$('boss');e.hidden=!z;if(z){const q=`scaleX(${Math.max(0,z.hp/z.max)})`;e.firstChild.textContent=uN(z.type);const[x,y]=e.querySelectorAll('.bar>*');x.style.transform=y.style.transform=q}}
function ui(){
 if(!G)return;hud();$('rnd').textContent=G.mode==='exp'?tr('expStep',G.round):tr('round',G.round);if(!$('mid').dataset.sure)$('mid').querySelector('b').textContent=tr('menu');const p=P(),pr=phase==='prep'||phase==='wait'||phase==='hand';$('panel').className=pr?'prep':'fight';if(!pr){fightUi();return}
 const inf=$('info'),off=phase!=='prep',nm=u=>uN(u.type);
 if(phase==='wait')inf.innerHTML=`<p><b>${tr('waitT')}</b><br>${tr('waitD')}</p>`;
 else if(sel&&G.allin){inf.innerHTML=`<img src="${IMG[sel.type]}" alt=""><p><b>${nm(sel)}</b><br>${sel.type==='wall'?tr('turnTip'):uD(sel.type)}</p>${sel.type==='wall'?`<button id="turn">${tr('turn')}</button>`:''}<button id="raze">${tr('remove')}</button>`;$('raze').onclick=()=>dropOut(sel);if($('turn'))$('turn').onclick=()=>turnWall(sel)}
 else if(sel&&BL[sel.type]){const c=fixCost(sel);inf.innerHTML=`<p><b>${nm(sel)}</b> ${sel.hp<=0?tr('ruined'):sel.type==='trap'?'':tr('durab',Math.round(sel.hp*100))}<br>${sel.type==='decoy'?tr('looks',uN(sel.as)):sel.type==='wall'?tr('turnTip'):uD(sel.type)}</p>${sel.type==='wall'?`<button id="turn">${tr('turn')}</button>`:''}${sel.type==='decoy'?`<button id="look">${tr('look')}</button>`:c?`<button id="fix" ${p.gold<c?'disabled':''}>${tr('repair')}<br>${coin(c)}</button>`:''}<button id="raze">${tr('remove')}<br>${coin(scrap(sel))}</button>`;
  $('raze').onclick=()=>{raze(p,sel);sel=null;beep(300,.1,'square',.05,120);changed()};
  if($('fix'))$('fix').onclick=()=>{if(fix(p,sel))beep(500,.1,'square',.05,800);changed()};
  if($('turn'))$('turn').onclick=()=>turnWall(sel);
  if($('look'))$('look').onclick=()=>{const L=poolP(p);sel.as=L[(L.indexOf(sel.as)+1)%L.length];beep(440,.06);changed()}}
 else if(sel){const d=U[sel.type],m=mult(sel.star),fs=cur.filter(f=>f.on.includes(sel)).map(f=>FT[f.k][li()]);inf.innerHTML=`<p><b>${nm(sel)}${'★'.repeat(sel.star-1)}</b> ${tr('stats',Math.round(d.hp*m),Math.round(d.atk*m))}<br>${fs.length?`<em>${fs.join(', ')}</em>. `:''}${uD(sel.type)}</p><button id="sell">${tr('sellB')}<br>${coin(price(sel))}</button>`;$('sell').onclick=()=>{sell(p,sel);sel=null;beep(500,.08,'square',.05,300);changed()}}
 else if(pinOn&&PTS.length)inf.innerHTML=pinInfo();
 else inf.innerHTML=`<p><b>${G.allin?tr('allCnt',field(p).length,p.blds.length,COLS*ROWS-BLK.length-field(p).length-p.blds.length):tr('count',field(p).length,cap(p),p.blds.length,bcap(p))}</b><br>${msg}</p>${p.boons.length?`<button id="myB" class="ib" aria-label="${tr('myBoons')}">${p.boons.slice(-3).map(b=>`<img src="${IMG['i_'+b]}" alt="">`).join('')}</button>`:''}`;
 if($('myB'))$('myB').onclick=()=>sheet(`<h2>${tr('myBoons')}</h2><div class="lst">${p.boons.map(b=>`<div><img src="${IMG['i_'+b]}" alt=""><p><b>${RT[b][li()]}</b><br>${rD(b)}</p></div>`).join('')}</div>`,true);
 $('ordB').innerHTML=`<img src="${IMG['i_'+p.order]}" alt=""><span><small>${tr('order')}</small>${OT[p.order][li()]}</span>`;$('ordB').disabled=off;$('ordB').hidden=!!G.allin;{const x=$('xtrB'),t=G.sq?'d':PTS.length?'p':'';x.hidden=!t;x.disabled=off;$('ordB').parentNode.className='tac'+(t?' t3':'');$('ordB').parentNode.style.gridTemplateColumns=G.allin?'1fr':'';if(t==='p')x.innerHTML=`<em>${PTS.map((q,i)=>`<i style="background:${PCOL[q.k]}">${pinNum()[i]}</i>`).join('')}</em><span><small>${tr('pins')}</small></span>`;if(t==='d')x.innerHTML=`<img src="${IMG[G.sq[me][0].t]}" alt=""><span><small>${tr('dfSq')}</small>${canSwap(p)?tr('dfSwB'):'9 + 1'}</span>`,x.classList.toggle('gold',canSwap(p));else x.classList.remove('gold')}
 $('frmB').innerHTML=`<b class="${cur.length?'has':''}">${cur.length}</b><span><small>${tr('forms')}</small>${cur.length?cur.map(f=>FT[f.k][li()]).join(', '):tr('formsNone')}</span>`;
 $('gold').hidden=!!G.allin;$('gold').innerHTML=coin(p.gold);$('roll').hidden=tab==='b'||phase==='wait';$('tab').hidden=phase==='wait';$('roll').innerHTML=tr('reroll')+(p.free>0?` <em>${tr('free')}</em>`:coin(1));$('roll').disabled=(p.gold<1&&p.free<1)||off;$('tab').textContent=tr(tab==='u'?'bldTab':'unitsTab');$('tab').disabled=off;$('go').disabled=off&&phase!=='wait';$('go').textContent=tr(phase==='wait'?'unready':G.mode==='bot'||G.mode==='exp'?'go':'ready');
 if(G.allin){const n=field(p).length;$('roll').hidden=phase==='wait';$('roll').disabled=off;$('roll').innerHTML=tr(n?'allClear':'allFill');$('shop').className='all '+tab;const l=tab==='u'?[...TYPES].filter(t=>t!=='conq').sort((a,b)=>U[a].row-U[b].row):canBld(p);$('shop').innerHTML=l.map(t=>{const k=U[t]?ALLMAX-left2(p,t):p.blds.filter(b=>b.type===t).length;return`<button data-a="${t}" ${off?'disabled':U[t]&&k>=ALLMAX?'aria-disabled="true"':''} aria-label="${uN(t)}"><img src="${IMG[t]}" alt=""><i class="n2 ${U[t]&&k>=ALLMAX?'full':''}">${U[t]?k+'/'+ALLMAX:k||''}</i></button>`}).join('');return}
 $('shop').className=tab+' z'+(G.size||'s');
 $('shop').innerHTML=tab==='u'?p.shop.map((t,i)=>{if(!t)return`<button disabled class="sold">${tr('bought')}</button>`;const n=p.units.filter(u=>u.type===t&&u.star===1).length,c=ucost(p,t);return`<button data-i="${i}" class="${n>=2?'up':''} ${t==='conq'?'epic':''}" ${off?'disabled':p.gold<c?'aria-disabled="true"':''} aria-label="${uN(t)}, ${c}"><img src="${IMG[t]}" alt=""><b>${uN(t)}</b><span>${coin(c)}</span></button>`}).join('')
  :canBld(p).map(t=>`<button data-b="${t}" ${off?'disabled':p.gold<BL[t].cost?'aria-disabled="true"':''} aria-label="${uN(t)}, ${BL[t].cost}"><img src="${IMG[t]}" alt=""><b>${uN(t)}</b><span>${coin(BL[t].cost)}</span></button>`).join('')}
$('xtrB').onclick=()=>{if(phase!=='prep')return;G.sq?squadSheet():pinSheet()};
$('ordB').onclick=()=>{if(phase!=='prep')return;const p=P();sheet(`<h2>${tr('orderT')}</h2><div class="lst">${ORDERS.map(o=>`<button data-o="${o}" aria-pressed="${o===p.order}"><img src="${IMG['i_'+o]}" alt=""><p><b>${OT[o][li()]}</b><br>${OT[o][2+li()]}</p></button>`).join('')}</div>`,true);$('sheet').querySelectorAll('[data-o]').forEach(b=>b.onclick=()=>{p.order=b.dataset.o;sfx('clang');closeSheet();save();ui()})};
const formList=on=>{const d=document.createElement('div');d.className='forms';for(const k of[...FORMS].sort((a,b)=>on.includes(b)-on.includes(a))){const e=document.createElement('div');if(on.includes(k))e.className='on';const c=formPic(k);c.className='fp';e.append(c);const q=document.createElement('p');q.innerHTML=`<b>${FT[k][li()]}</b><br>${FT[k][2+li()]}<br><em>${FT[k][4+li()]}</em>`;e.append(q);d.append(e)}return d};
$('frmB').onclick=()=>{sheet(`<h2>${tr('forms')}</h2><p class="note">${tr('formsD')}</p><div id="fl"></div>`,true);$('fl').append(formList(cur.map(f=>f.k)))};
function spellBox(s){const h=B?B.hero[s]:G.p[s].hero,b=k=>{const i=k===1?2:4,ok=B&&can(s,k)&&phase==='fight',on=aim&&aim.s===s&&aim.k===k;return`<button data-s="${s}" data-k="${k}" class="sp t${col(s)} ${k===2?'ul':''} ${on?'aim':''}" ${ok?'':'disabled'}><b>${on?tr('cancel'):hT(h,i)}</b><small>${tr(k===1?'skill':'ult')}, ${ECOST[k]}</small></button>`};
 return`<div class="hb"><div class="en t${col(s)}"><i id="en${s}"></i><u></u><span id="ent${s}"></span></div><div class="sps">${b(1)}${b(2)}</div></div>`}
function fightUi(){
 if(grab)grabEnd();if(tipK)tipOff();
 if(phase==='prep'||!G)return;const duo=G.mode==='duo',s=me,h=B&&B.hero[s];
 $('info').innerHTML=aim?`<p><b>${tr('aimT')}</b><br>${tr('aimD')}</p>`:phase!=='fight'?`<p><b>${tr('overT')}</b><br>${tr('overD')}</p>`:duo?`<p>${tr('fightD')}</p>`:`<img src="${PORT[h][0]}" alt=""><p class="sm"><b>${hT(h,2)}</b> ${hT(h,3)}<br><b>${hT(h,4)}</b> ${hT(h,5)}</p>`;
 $('spells').innerHTML=duo?spellBox(0)+spellBox(1):spellBox(me);$('spells').className=duo?'duo':'solo';$('spd').hidden=isNet();$('spd').textContent=tr('speed',SET.speed);cntS='';cnt()}
let cntS='',enS='';function cnt(){if(!B)return;const duo=G.mode==='duo',n=duo?[G.p[0].name,G.p[1].name]:[tr('yours'),tr('theirs')],o=duo?[0,1]:[me,1-me],s=o.map((i,k)=>`<b>${esc(n[k])}: ${alive(i).length}</b>`).join('');if(s!==cntS){cntS=s;$('cnt').innerHTML=s}
 let e='';for(const i of duo?[0,1]:[me]){const v=B.en[i],b=$('en'+i);if(b){b.style.transform=`scaleX(${v/100})`;b.parentNode.classList.toggle('full',v>=100);$('ent'+i).textContent=Math.floor(v)}e+=can(i,1)+','+can(i,2)+';'}if(e!==enS){enS=e;fightUi()}}
$('spells').addEventListener('click',e=>{const b=e.target.closest('[data-s]');if(b)tapSpell(+b.dataset.s,+b.dataset.k)});
$('shop').onclick=e=>{if(skipClick&&e.detail){skipClick=0;return}const b=e.target.closest('button');if(!b)return;if(b.getAttribute('aria-disabled')&&G.allin)return note(tr('nTwo'));if(b.dataset.a)doPut(b.dataset.a);else if(b.dataset.i)doBuy(+b.dataset.i);else if(b.dataset.b)doBuild(b.dataset.b)};
const drop=(u,at)=>{const c=u.f===false?{x:bx(u.c),y:UY}:pc(u.r,u.c);lookAt(c.x,c.y);u.fall=T;u.fh=at?12:u.f===false?24:70};
function doBuy(i,at){if(phase!=='prep'||P().offer)return;const p=P(),r=buy(p,i,at);if(!r)return;
 if(typeof r==='string')return note(tr(r==='lost'&&at&&blkd(at.r,at.c)?'nRock':{gold:'nGold',full:'nFull',cap:'nCap',lost:'nLost',busy:'nBusy'}[r],cap(p)));
 sel=null;if(r.up)r.u.pop=T;else drop(r.u,at);if(r.up){msg=tr('starUp',uN(r.u.type));tune([520,660,880]);if(r.u.f){const q=pc(r.u.r,r.u.c);FXV.burst(q.x,vy(q.y),['#ffc83d','#fff'],24,70)}}else{msg=r.u.f||at?`${uN(r.u.type)}. ${uD(r.u.type)}`:tr('toBench',uN(r.u.type));beep(440,.08,'square',.05,660)}changed()}
function doBuild(t,at){if(phase!=='prep'||P().offer)return;const p=P(),r=build(p,t,at);
 if(!r.b)return note(tr(r==='lost'&&at&&blkd(at.r,at.c)?'nRock':{gold:'nGold',cap:'nBcap',one:'nOne',room:'nRoom',lost:'nLost',field:'nBOnly',taken:'nTaken',seal:'nSeal'}[r],bcap(p)));
 msg=`${uN(t)}. ${t==='wall'?tr('turnNew'):uD(t)}`;drop(r.b,at);sel=null;beep(220,.12,'square',.06,330);changed()}
function doRoll(){const p=P();if(G.allin){if(phase!=='prep')return;if(field(p).length){p.units=[];p.blds=[]}else{autoAll(p,false);for(const u of[...p.units,...p.blds]){u.fall=T+rnd(.35);u.fh=40}}sel=null;sfx('jump');changed();return}if(phase!=='prep'||p.offer||tab!=='u'||!reroll(p))return;beep(360,.07);save();ui()}
$('roll').onclick=doRoll;$('go').onclick=ready;$('tab').onclick=()=>{tab=tab==='u'?'b':'u';sel=null;if(tab==='b')msg=tr('bldTip');ui();$('shop').scrollLeft=0};
const SPEEDS=[1,1.5,2,3];$('spd').onclick=()=>{SET.speed=SPEEDS[(SPEEDS.indexOf(SET.speed)+1)%4];saveSet();$('spd').textContent=tr('speed',SET.speed)};
$('mid').onclick=()=>{if(isNet()&&phase!=='end'){if($('mid').dataset.sure){delete $('mid').dataset.sure;Net.leave();go('menu')}else{$('mid').dataset.sure=1;$('mid').querySelector('b').textContent=tr('sure');setTimeout(()=>{delete $('mid').dataset.sure;$('mid').querySelector('b').textContent=tr('menu')},3000)}}else go('menu')};
addEventListener('keydown',e=>{if(!$('game').classList.contains('on')||e.repeat||e.ctrlKey||e.metaKey||document.querySelector('.over.on')||!G)return;if(phase==='prep'){if('1234567890'.includes(e.key)&&!G.allin){const i=(e.key+9)%10;if(tab==='u')P().shop[i]&&doBuy(i);else if(canBld(P())[i])doBuild(canBld(P())[i])}else if(e.code==='KeyR')sel&&sel.type==='wall'?turnWall(sel):doRoll();else if(e.code==='Space'){e.preventDefault();ready()}}else if(e.code==='KeyQ')tapSpell(me,1);else if(e.code==='KeyW')tapSpell(me,2)});

/* ---------- Экраны ---------- */
function applyLang(){document.documentElement.lang=lang;document.querySelectorAll('[data-ta]').forEach(e=>e.setAttribute('aria-label',tr(e.dataset.ta)));$('mExpS').textContent=tr('expSub');document.querySelectorAll('[data-t]').forEach(e=>e.textContent=tr(e.dataset.t));$('mLang').textContent=lang==='en'?'RU':'EN';$('mid').setAttribute('aria-label',tr('toMenu'));accUi();codex()}
function setLang(l){lang=SET.lang=l;saveSet();applyLang()}
let atS='';function go(id){if(atS&&atS!==id&&!still&&!Load.on){const w=$('wipe');w.className='';void w.offsetWidth;w.className='on';clearTimeout(go.w);go.w=setTimeout(()=>w.className='',720)}atS=id;$('app').dataset.s=id;Clash.stop();if(id!=='game')Voice.stop();document.querySelectorAll('.scr').forEach(s=>s.classList.toggle('on',s.id===id));for(const x of['end','ban','hand','toast','call0','call1'])$(x).classList.remove('on');closeSheet();
 if(id!=='game')sceneTo(id);if(id!=='game'){G=null;B=null;phase='none';aim=null;mFight=false}
 if(id==='menu'){const s=store.get('save',null);$('mCont').hidden=!s;View.iceTo=View.ice=0;View.tier=tierOf(heroLv(lvMine(mainHero())));View.show($('mHero'),mainHero(),{spin:4});Acc.refresh()}if(id==='modes')modesPage();if(id==='exp')expPage();if(id==='base')basePage();
 if(id==='acc')accPage();if(id==='opts')optPage();if(id==='rank'){rankUi();Acc.live(true)}else Acc.live(false);
 if(id==='game')fit();const e=$(id);if(e.classList.contains('page'))e.scrollTop=0}
const startBot=(rule='usual')=>{go('game');newMatch('bot',[mainHero(),pick(HEROES.filter(h=>h!==mainHero()))],[Acc.name(),tr('bot')],diff,{rule})};
let ruleSel='usual';function openSetup(m,rl='usual'){smode=m;ruleSel=rl;if(m==='net'&&rl!=='usual'){modeSel=rl;store.set('gmode',rl)}go('setup');setup()}
const RULEN={usual:'std',ban:'mBan',all:'mAll',draft:'mDraft',pole:'mPole'},RULED={usual:'dUsual',ban:'dBan',all:'dAll',draft:'dDraft',pole:'dPole'};
/* «Полюс» бывает на средней и гигантской карте; две боковые точки средней карты выбирают сами или оставляют случаю */
const poleSize=z=>z==='s'?'m':z;let polePts=(l=>Array.isArray(l)&&l.length<3&&l.every(k=>PTK.includes(k))?l:[])(store.get('pts',[]));
function setup(){if(!$('setup').classList.contains('on'))return;mainHero();const L=Net.lob;$('setT').textContent=tr(L?'lobT':(smode==='bot'||smode==='duo')&&ruleSel!=='usual'?RULEN[ruleSel]:{bot:'bots',duo:'duo',net:'friend',rank:'play'}[smode]);const late=m=>m==='ban'||m==='draft',bn=L?late(L.mode):smode!=='net'&&smode!=='rank'&&late(ruleSel),dr=(L?L.mode:ruleSel)==='draft';
 $('picks').innerHTML=(smode==='duo'?(bn?[0]:[0,1]):smode==='net'||!ownRule(ruleSel)?[0]:[2]).map(i=>{const h=heroSel[i];if(bn)return`<div class="pick riv in"><span class="q bl">?</span><span><small>${tr('lobYou')}${L?', '+esc(L.names[L.s]):''}</small><b>${tr(dr?'dfLater':'banLater')}</b><small>${tr(dr?'dfHero3':'banHero')}</small></span></div>`;return`<button class="pick" data-w="${i}"><img src="${PORT[h][0]}" alt=""><span>${smode==='duo'?`<small>${tr('player',i+1)}</small>`:L?`<small>${tr('lobYou')}, ${esc(L.names[L.s])}</small>`:''}<b>${hT(h,0)}</b><small>${tr('change')}</small></span></button>`}).join('')+(L?rival(L):'');
 $('picks').querySelectorAll('[data-w]').forEach(b=>b.onclick=()=>{openHeroes(+b.dataset.w,'setup')});
 const net=smode==='net'||smode==='rank';$('botBox').hidden=smode!=='bot';$('netBox').hidden=!net;$('start').hidden=net&&!L;$('start').disabled=!!L&&(!!L.off||L.s===0&&!(L.names[1]&&L.ready&&L.here[1]));$('start').textContent=tr(!L?'start':L.s===1?(L.ready?'lobUn':'lobRdy'):!L.names[1]?'lobWait':L.ready?'lobGo':'lobGoW');
 $('diffs').innerHTML=DIFFS.map(k=>`<button data-d="${k}" aria-pressed="${k===diff}">${tr(k)}</button>`).join('');$('diffTxt').innerHTML=(ruleSel==='usual'?tr(diff+'D'):tr(RULED[ruleSel])+'<br>'+(ruleSel==='draft'?tr('df_'+diff):noCup(ruleSel===`pole`?tr(diff+'D'):tr(diff+'D').replace(/ (Его герой|His hero|Its hero)[^.]*\./,''))))+'<br>'+(['draft','pole'].includes(ruleSel)?tr('noCups'):Acc.me?tr('botCap'):tr('guestNote'));$(L?'mapBox':'start').before($('netBox'));mapUi();if(net)Net.setup()}
/* соперник в комнате: имя и готовность, а герой до боя скрыт */
const rival=L=>{const o=1-L.s,n=L.names[o],st=!n?'lobWait':!L.here[o]?'lobOff':L.s===0?(L.ready?'lobReady':['ban','draft'].includes(L.mode)?'lobNr':'lobNot'):'lobHostGo';return`<div class="pick riv ${n?'in':''} ${L.s===0&&L.ready?'rdy':''}"><span class="q">${n?'?':'…'}</span><span><small>${tr(!n?'lobEmpty':L.mode==='ban'?'banHero':L.mode==='draft'?'dfHero3':'lobHid')}</small><b>${n?esc(n)+(L.cups[o]!==null?`, ${tr('cupsCh',L.cups[o])}`:''):tr('lobWait')}</b>${n?`<small class="st1">${tr(st)}</small>`:''}</span></div>`};
/* выбор карты: размер везде, кроме рейтинга, вид только вдвоём и с другом */
function mapUi(){const b=$('mapBox'),rk=smode==='rank',kinds=smode==='duo'||smode==='net'||ruleSel!=='usual';const L=Net.lob,cur=L?[L.size,L.map]:mapSel,ro=L&&L.s===1;if(Net.want&&!L){b.innerHTML='';return}if(rk){b.innerHTML=`<p class="note">${tr('rankMap')}</p>`;return}
 const md=L?L.mode:smode==='net'?'usual':ruleSel,all=md==='all',po=md==='pole',zc=po?poleSize(cur[0]):cur[0],z=SIZE[zc],pic=(k,s)=>`<img src="${mapPic(s,k)}" alt="">`;
 b.innerHTML=(L?`<h2>${tr('gMode')}</h2><div class="seg modes">${['usual','ban','all','draft','pole'].map(k=>`<button ${ro?'disabled':''} data-n="${k}" aria-pressed="${L.mode===k}">${tr({...RULEN,usual:'mUsual'}[k])}</button>`).join('')}</div><p class="note">${tr(RULED[L.mode])}</p>`:'')+(all?'':`<h2>${tr('mapSize')}</h2><div class="seg maps">${SIZES.filter(k=>!po||k!=='s').map(k=>`<button ${ro?'disabled':''} data-z="${k}" aria-pressed="${k===zc}">${pic(po?'pole':'field',k)}<b>${tr('z_'+k)}</b></button>`).join('')}</div><p class="note">${tr('zd',z.cols,z.rows,z.cap(20),z.bcap(20))}${kinds||po?'':' '+tr('randBot')}</p>`)+(po?ptsUi(zc,L?L.pts||[]:polePts,ro):kinds?`<h2>${tr('mapKind')}</h2><div class="seg maps kinds">${['rand',...KINDS].map(k=>`<button ${ro?'disabled':''} data-m="${k}" aria-pressed="${k===cur[1]}">${k==='rand'?'<span class="q">?</span>':pic(k,all?'l':cur[0])}<b>${tr('k_'+k)}</b></button>`).join('')}</div><p class="note">${tr('d_'+cur[1])}${ro?' '+tr('lobMapG'):smode==='net'&&!L?' '+tr('hostMap'):''}</p>`:'')}
$('mapBox').onclick=e=>{const b=e.target.closest('button');if(!b||b.disabled)return;if(Net.lob)mapSel=[Net.lob.size,Net.lob.map];if(b.dataset.n){modeSel=b.dataset.n;store.set('gmode',modeSel);if(Net.lob)Net.lob.mode=modeSel}else if(b.dataset.q){const k=b.dataset.q;let l=Net.lob?Net.lob.pts||[]:polePts;l=k==='rand'?[]:l.includes(k)?l.filter(x=>x!==k):[...l.slice(-1),k];polePts=l;store.set('pts',l)}else if(b.dataset.z){mapSel[0]=b.dataset.z;store.set('size',mapSel[0])}else{mapSel[1]=b.dataset.m;store.set('map',mapSel[1])}sfx('tap');if(Net.lob){Net.lob.size=mapSel[0];Net.lob.map=mapSel[1];Net.lob.pts=polePts;Net.lob.ready=false;Net.send({t:'set',size:mapSel[0],map:mapSel[1],mode:modeSel,pts:polePts});setup()}else mapUi()};
/* боковые точки «Полюса» */
function ptsUi(z,l,ro){return`<h2>${tr('ptsT')}</h2>`+(z==='l'?`<p class="note">${tr('ptsAll')}</p>`:`<div class="seg maps pts"><button ${ro?'disabled':''} data-q="rand" aria-pressed="${l.length<2}"><span class="q">?</span><b>${tr('k_rand')}</b></button>${PTK.map(k=>`<button ${ro?'disabled':''} data-q="${k}" aria-pressed="${l.includes(k)}"><img src="${poleIcon(k)}" alt=""><b>${tr('p_'+k)}</b></button>`).join('')}</div><p class="note">${l.length===2?l.map(k=>`<b>${tr('p_'+k)}.</b> ${poleTxt(k)}`).join(' '):tr(l.length?'pts1':'pts0')}</p>`)}
/* в новых режимах кубков нет: убираем их из описания бота */
const noCup=s=>['draft','pole'].includes(ruleSel)?s.replace(/, \+\d+ (cups|кубк[а-я]+|кубок)/,'').replace(/ (Loss|Поражение|Проигрыш)[^.]*\./,''):s;
/* ---------- Режим блокировок: запреты, потом тайный выбор героя ---------- */
let modeSel=['usual','ban','all','draft','pole'].includes(store.get('gmode'))?store.get('gmode'):'usual';const Dr={key:'',h:null,u:[],at:null};
/* описание для запретов и выбора: героя целиком, бойца с характеристиками */
const drInfo=(k,t)=>k==='h'?`<img src="${PORT[t][0]}" alt=""><p><b>${hT(t,0)}.</b> ${hT(t,1)}<br><b>${hT(t,2)}.</b> ${hT(t,3)}<br><b>${hT(t,4)}.</b> ${hT(t,5)}</p>`:`<img src="${IMG[t]}" alt=""><p><b>${uN(t)}.</b> ${uD(t)}<br>${tr('cost',U[t].cost,U[t].hp,U[t].atk)}</p>`;
const heroTip=h=>`<header><img src="${PORT[h][0]}" alt=""><div><h3>${hT(h,0)}</h3><p>${hT(h,1)}</p></div></header>${[1,2].map(k=>`<p class="ht"><small>${tr(k===1?'skill':'ult')}, ${ECOST[k]} ${tr('energy')}</small><b>${hT(h,k*2)}</b>${hT(h,k*2+1)}</p>`).join('')}`;
function drTip(q){const t=q.dataset.u,h=q.dataset.h;tipAt(q.getBoundingClientRect(),'d'+(t||h),t?tipHtml(t,{foe:true,foot:`<p class="y">${tr('costT',U[t].cost)}</p>`}):heroTip(h),'up')}
{const D=$('draft'),of=e=>e.target.closest('[data-u],[data-h]');let hold=0,held=0;
 let on=null;D.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;const q=of(e);if(q===on&&(!q||tipK))return;on=q;clearTimeout(tipT);if(q)tipT=setTimeout(()=>q.isConnected&&drTip(q),tipK?0:110);else if(tipK)tipOff()});
 D.addEventListener('pointerleave',()=>{on=null;clearTimeout(hold);tipOff()});D.addEventListener('scroll',()=>{clearTimeout(hold);tipOff()});D.addEventListener('contextmenu',e=>e.preventDefault());
 D.addEventListener('pointerdown',e=>{held=0;if(e.pointerType==='mouse')return;tipOff();const q=of(e);clearTimeout(hold);if(q)hold=setTimeout(()=>{held=1;drTip(q);buzz(12)},330)});
 for(const n of['pointerup','pointercancel'])D.addEventListener(n,e=>{clearTimeout(hold);if(e.pointerType!=='mouse')tipOff()});
 D.addEventListener('click',e=>{if(held){held=0;e.stopPropagation()}},true)}
function draftUi(){const L=Net.lob,d=L.draft,b=$('dBody'),me1=L.s,s1=d.step===1,lock=d.done[me1],pool=poolOf(d.seed,SIZE[L.size].pool),key=[Net.code,d.seed,d.step,lang].join(),fresh=key!==Dr.key;
 if(fresh){Dr.key=key;Dr.u=s1&&d.my?[...d.my.u]:[];Dr.h=s1?(d.my?d.my.h:null):d.my||(d.bans.h.includes(heroSel[0])?null:heroSel[0]);
  Dr.at=null;tipOff();const ub=l=>`<div class="du">${l.map((t,i)=>`<button data-u="${t}" style="--i:${Math.min(i,20)}"><img src="${IMG[t]}" alt=""><b>${uN(t)}</b><i></i></button>`).join('')}</div>`;
  b.innerHTML=(s1?`<h2 id="dUT"></h2><p class="note">${tr('drIn')}</p>${ub(pool)}<p class="note">${tr('drOut')}</p>${ub(TYPES.filter(t=>!pool.includes(t)))}<h2>${tr('drH')}</h2>`:'')+`<div class="heroes dh">${HEROES.map((k,i)=>`<button data-h="${k}" aria-label="${hT(k,0)}" style="--i:${i}" ${!s1&&d.bans.h.includes(k)?'class="shut no" aria-disabled="true"':''}><img src="${PORT[k][0]}" alt=""></button>`).join('')}</div>`;$('draft').scrollTo({top:0})}
 $('dBack').textContent=tr(L.local?'back':'lobOut');$('dT').textContent=tr(s1?'dr1':'dr2');$('dD').textContent=L.off?tr('lobRe'):tr(s1?'dr1D':'dr2D')+' '+tr('drTip');
 const cell=(im,x,a)=>`<span class="${x}" ${a||''}>${im?`<img src="${im}" alt="">`:'?'}</span>`,mine=i=>{if(!s1)return[d.bans.h[i],...d.bans.u.slice(i*3,i*3+3)];return i===me1?[Dr.h,...[0,1,2].map(k=>Dr.u[k])]:[]};
 $('dVs').innerHTML=[me1,1-me1].map(i=>{const m=mine(i),st=!L.here[i]?'lobOff':d.done[i]?'drDone':'drThink';return`<div class="${d.done[i]?'rdy':''}"><p><b>${esc(L.names[i])}</b><small>${tr(st)}</small></p><div>${[0,1,2,3].map(k=>cell(m[k]&&(k?IMG[m[k]]:PORT[m[k]][0]),(k?'':'h ')+(m[k]?(s1&&!lock?'':'no'):'q'),m[k]?`data-${k?'u':'h'}="${m[k]}"`:'')).join('')}</div></div>`}).join('');
 b.classList.toggle('lock',lock);b.querySelectorAll('[data-u]').forEach(q=>{q.setAttribute('aria-pressed',Dr.u.includes(q.dataset.u));q.setAttribute('aria-disabled',lock)});b.querySelectorAll('[data-h]:not(.no)').forEach(q=>{q.setAttribute('aria-pressed',q.dataset.h===Dr.h);q.setAttribute('aria-disabled',lock)});
 if(s1)$('dUT').textContent=tr('drU',Dr.u.length);
 const a=Dr.at||(Dr.h?['h',Dr.h]:null);$('dInfo').innerHTML=a?drInfo(...a):''; 
 const nu=s1?3-Dr.u.length:0;$('dGo').disabled=!!L.off||!lock&&(nu>0||!s1&&!Dr.h);$('dGo').textContent=lock?tr('drUn'):nu?tr('drNeedU',nu):s1&&!Dr.h?tr('drNeedH'):tr(s1?'drGo1':'drGo2');
 if(fresh&&!s1){tune([300,240,180]);buzz([30,40,60]);sfx('ice');$('dVs').querySelectorAll('.no').forEach((e,i)=>setTimeout(()=>Spark.burst(Spark.mid(e),['#ff6a52','#fff','#9fdcff'],14,150),still?0:i*90))}}
$('dBody').onclick=e=>{const q=e.target.closest('button');if(!q||!Net.lob||!Net.lob.draft)return;const t=q.dataset.u;Dr.at=t?['u',t]:['h',q.dataset.h];if(q.getAttribute('aria-disabled')==='true'){draftUi();return}if(t){const i=Dr.u.indexOf(t);if(i>=0)Dr.u.splice(i,1);else if(Dr.u.length<3)Dr.u.push(t);else{sfx('hit');buzz(25);draftUi();return}}else Dr.h=q.dataset.h;sfx('tap');if(Net.lob.draft.step===1)Spark.burst(Spark.mid(q),['#ff6a52','#fff'],10,120);draftUi()};
$('dGo').onclick=()=>{const L=Net.lob,d=L&&L.draft;if(!d)return;if(d.step===1&&!d.done[L.s]&&!Dr.h){$('dBody').querySelector('h2:last-of-type').scrollIntoView({block:'start',behavior:still?'auto':'smooth'});return}const on=!d.done[L.s];if(d.step===1)Net.send({t:'ban',v:on?{h:Dr.h,u:Dr.u}:null});else{if(on){heroSel[0]=Dr.h;store.set('hero',Dr.h)}Net.send({t:'pick',h:on?Dr.h:null})}tune(on?[440,660]:[440,330])};
$('diffs').onclick=e=>{const b=e.target.closest('[data-d]');if(b){diff=b.dataset.d;store.set('diff',diff);sfx('tap');setup()}};
$('start').onclick=()=>{const L=Net.lob;if(L){if(L.s===0)Net.send({t:'go'});else{Net.send({t:'ready',on:!L.ready})}return}if(ruleSel==='draft')dftNew(smode,smode==='duo'?[tr('player',1),tr('player',2)]:[Acc.name(),tr('bot')],{diff,size:mapSel[0],map:mapSel[1]});else if(smode==='duo'){go('game');newMatch('duo',heroSel.slice(0,2),[tr('player',1),tr('player',2)],undefined,{rule:ruleSel})}else if(ruleSel==='ban')localBan();else if(ruleSel==='all'){go('game');newMatch('bot',[heroSel[0],pick(HEROES.filter(h=>h!==heroSel[0]))],[Acc.name(),tr('bot')],diff,{rule:'all'})}else startBot(ruleSel)};
$('setBack').onclick=()=>{Net.leaveQ();go('menu')};$('dBack').onclick=()=>{Net.leaveQ();go('setup');setup()};Net.leaveQ=()=>{if(Net.want)Net.leave();else if(Net.lob&&Net.lob.local)Net.lob=null};
$('mBot').onclick=()=>openSetup('bot');$('mDuo').onclick=()=>openSetup('duo');$('mNet').onclick=()=>openSetup('net');$('mMode').onclick=()=>go('modes');$('mExp').onclick=()=>go('exp');$('mBase').onclick=()=>{baseFrom='menu';go('base')};$('mCore').onclick=()=>{baseFrom='menu';go('base')};$('mPlay').onclick=()=>{openSetup('rank');if(base()&&!store.get('net',null))Net.random()};$('mUnits').onclick=()=>go('codex');$('mGem').onclick=$('mHeroes').onclick=()=>openHeroes(2,'menu');$('mRank').onclick=()=>go('rank');$('mAcc').onclick=()=>go('acc');$('mSet').onclick=()=>go('opts');$('mLang').onclick=()=>setLang(lang==='en'?'ru':'en');
/* сохранение могло остаться от прошлой версии: добавляем то, чего в нём ещё не было */
function restore(g){if(!Array.isArray(g.p)||g.p.length!==2)throw 0;g.size=SIZE[g.size]?g.size:'s';g.map=isKind(g.map)?g.map:'field';setGeo(g);if(g.mode==='bot'&&!g.rule)g.rule='usual';g.pool=(g.pool||[]).filter(t=>U[t]);if(!g.pool.length)g.pool=poolOf(g.seed|0,K.pool);g.p=g.p.map(p=>{const q={...newP('guard',''),...p};if(!HERO[q.hero])q.hero='guard';if(!Array.isArray(q.lv)||q.lv.length!==STATS.length)q.lv=LV0();for(const u of[...q.units,...q.blds]){delete u.pop;delete u.fall}return q});return g}
$('mCont').onclick=()=>{const s=store.get('save',null);if(!s)return go('menu');try{go('game');G=restore(s);me=0;uid=1+Math.max(0,...G.p.flatMap(p=>[...p.units,...p.blds].map(u=>u.id)));openPrep()}catch(e){store.set('save',null);go('menu');toastMenu(tr('saveOld'))}};
document.querySelectorAll('[data-to]').forEach(b=>b.onclick=()=>go(b.dataset.to));
document.addEventListener('click',e=>{if(e.target.closest('button')&&!$('game').classList.contains('on'))sfx('tap')});

/* экран героя */
let hK='guard',hFrom='menu';
function openHeroes(w,from){who=w;hFrom=from;hK=heroSel[w];go('heroes');$('hT').textContent=smode==='duo'&&from==='setup'?tr('pickHeroN',w+1):tr('heroes');$('hGrid').innerHTML=HEROES.map((k,i)=>`<button data-h="${k}" aria-label="${hT(k,0)}" style="--i:${i}"><img src="${PORT[k][0]}" alt=""><i></i></button>`).join('');$('hErr').textContent='';View.k=null;heroUi()}
const lockOn=()=>who===2,shut=k=>lockOn()&&!owned(k);
function heroUi(d=1){if(d)$('hErr').textContent='';const fz=shut(hK);View.iceTo=fz?1:0;if(d)View.ice=View.iceTo;View.tier=lockOn()&&!fz?tierOf(heroLv(lvMine(hK))):null;$('hStage').classList.toggle('frozen',fz);View.show($('hView'),hK,{spin:(fz?2:6)*d});$('hGem').innerHTML=lockOn()?gemI+Acc.prog().g:'';statUi();$('hView').style.setProperty('--c',HERO[hK].at);
 $('hInfo').innerHTML=`<h2>${hT(hK,0)}</h2><div class="ab"><small>${tr('passive')}</small><p>${hT(hK,1)}</p></div>${[1,2].map(k=>`<div class="ab"><small>${tr(k===1?'skill':'ult')}, ${ECOST[k]} ${tr('energy')}</small><b>${hT(hK,k*2)}</b><p>${hT(hK,k*2+1)}</p><button data-a="${k}">${tr('show')}</button></div>`).join('')}`;
 $('hInfo').querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>{View.cast(+b.dataset.a);Voice.say(hK,+b.dataset.a,{prio:1})});
 $('hGrid').querySelectorAll('[data-h]').forEach(b=>{const k=b.dataset.h,s=shut(k),n=heroLv(lvMine(k));b.setAttribute('aria-pressed',k===hK);b.classList.toggle('shut',s);const tq=!s&&lockOn()&&tierOf(n);b.style.setProperty('--t',tq?tq[1]:'transparent');b.lastChild.innerHTML=!lockOn()?'':s?gemI+PRICE[k]:n>1?n:''});const s=shut(hK),p=$('hPick');p.disabled=false;p.className='big '+(s?'gold':'hot');p.innerHTML=s?tr('unlock',gemI+PRICE[hK]):tr(heroSel[who]===hK?'chosen':'choose')}
function statUi(){const b=$('hStats');if(!lockOn()){b.innerHTML=`<p class="note">${tr('allOpen')}</p>`;return}const s=shut(hK),l=lvMine(hK),g=Acc.prog().g;b.innerHTML=`<h2>${tr('upg')}${s?'':'. '+tr('level',heroLv(l))}</h2><p class="note">${tr(s?'needHero':'upgD')}</p>`+STATS.map((k,i)=>{const f=FAV[hK]===k,v=n=>Math.round(n*(f?1.5:1)*LVK[k]*1000)/10,c=STEP[l[i]];return`<div class="st ${f?'fav':''}"><img src="${IMG['i_'+({attack:'atk',energy:'energy',armor:'shield',command:'cap'}[k]||k)]}" alt=""><div><b>${ST[k][li()]}</b> <em>+${v(l[i])}%</em><small>${ST[k][2+li()]}${f?', '+tr('talent'):''}</small><span class="pips">${[1,2,3,4,5].map(n=>`<i class="${n<=l[i]?'on':''}"></i>`).join('')}</span></div><button data-u="${i}" ${s||c===undefined||g<c?'disabled':''} aria-label="${ST[k][li()]}, ${c||tr('max')}">${c===undefined?tr('max'):`+${Math.round((v(l[i]+1)-v(l[i]))*10)/10}%<br>${gemI}${c}`}</button></div>`}).join('');
 b.querySelectorAll('[data-u]').forEach(q=>q.onclick=()=>spend(+q.dataset.u))}
let busy=false;async function spend(i){if(busy)return;busy=true;const k=hK,src=Spark.mid($('hGem')),btn=i===undefined?$('hPick'):$('hStats').querySelector(`[data-u="${i}"]`),dst=Spark.mid(btn),e=await Acc.spend(k,i);if(!e)await new Promise(r=>{src.y=Math.max(0,src.y);Spark.fly(src,dst,i===undefined?12:6,r);setTimeout(r,1500)});busy=false;if(e){$('hErr').textContent=e==='gems'?tr('noGems'):TXT['a_'+e]?tr('a_'+e):tr('e_bad');sfx('hit');heroUi(0);return}$('hErr').textContent=i===undefined?tr('unlocked',hT(k,0)):'';const v=Spark.mid($('hView')),was=tierOf(heroLv(lvMine(k))-1);if(i===undefined){$('heroes').scrollTo({top:0});const q=Spark.mid($('hView'));heroUi(0);sfx('boom');buzz([30,40,80]);Spark.shatter(q);tune([390,520,660,880,1040]);$('hStage').classList.add('open');setTimeout(()=>$('hStage').classList.remove('open'),1400);setTimeout(()=>{if(hK===k&&View.host===$('hView'))View.cast(2);Spark.rise(q,[HERO[k].at,'#fff','#ffc83d'],50)},260);return}
 heroUi(0);const row=$('hStats').querySelector(`[data-u="${i}"]`).closest('.st');row.classList.add('up');const now=tierOf(heroLv(lvMine(k))),m=Spark.mid(row.querySelector('.pips'));tune([520,700,880]);buzz(25);Spark.burst(m,['#fff','#4fc8f5','#ffc83d'],26,190);const on=row.querySelectorAll('.pips .on');on[on.length-1].classList.add('new');
 if(now!==was&&now){toastUp(tr('level',heroLv(lvMine(k))),now[1]);Spark.ring({x:$('app').clientWidth/2,y:$('app').clientHeight/2},now[1],320);Spark.burst({x:$('app').clientWidth/2,y:$('app').clientHeight/2},now.slice(1),80,420);tune([390,520,660,880,1040])}if(v.y>0)View.cast(1)}
function toastUp(t,c){const e=document.createElement('div');e.className='lvup';e.style.setProperty('--c',c);e.innerHTML=`<img src="${PORT[hK][0]}" alt=""><b>${t}</b>`;$('app').append(e);setTimeout(()=>e.remove(),1500)}
$('hGrid').onclick=e=>{const b=e.target.closest('[data-h]');if(b){hK=b.dataset.h;heroUi();b.scrollIntoView({block:'nearest',inline:'center',behavior:still?'auto':'smooth'})}};
const hStep=d=>{hK=HEROES[(HEROES.indexOf(hK)+d+HEROES.length)%HEROES.length];heroUi(d);const g=$('hGrid').querySelector('[aria-pressed=true]');g&&g.scrollIntoView({block:'nearest',inline:'center'})};$('hPrev').onclick=()=>hStep(-1);$('hNext').onclick=()=>hStep(1);
const hBack=()=>{if(hFrom==='setup'){go('setup');setup()}else go(hFrom)};$('hBack').onclick=hBack;
$('hPick').onclick=()=>{if(shut(hK)){Acc.prog().g<PRICE[hK]?($('hErr').textContent=tr('noGems'),sfx('hit')):spend();return}heroSel[who]=hK;store.set(['hero','hero2','main'][who],hK);if(who===0)Net.hero();tune([440,660]);View.cast(2);Voice.say(hK,0,{prio:1});setTimeout(()=>$('heroes').classList.contains('on')&&hBack(),still?0:1100);heroUi()};

/* справка */
let cT0='u';
function codex(){const T0={u:'unitsTab',b:'bldTab',f:'forms',o:'orders',r:'rewards',x:'relics'};$('cTabs').innerHTML=Object.keys(T0).map(k=>`<button data-c="${k}" aria-pressed="${k===cT0}">${tr(T0[k])}</button>`).join('');const u=$('units');u.innerHTML='';
 const card=(im,t,a,b)=>`<div><img src="${im}" alt=""><b>${t}</b>${a?`<span class="note2">${a}</span>`:''}<span>${b}</span></div>`;
 if(cT0==='u')u.innerHTML=TYPES.map(t=>card(IMG[t],uN(t),tr('cost',U[t].cost,U[t].hp,U[t].atk),uD(t))).join('');if(cT0==='b')u.innerHTML=BTYPES.map(t=>card(IMG[t],uN(t),t==='trap'?tr('costT',BL[t].cost):tr('costB',BL[t].cost,BL[t].hp),uD(t))).join('');
 if(cT0==='f')u.append(formList([]));if(cT0==='o')u.innerHTML=ORDERS.map(o=>card(IMG['i_'+o],OT[o][li()],'',OT[o][2+li()])).join('');if(cT0==='r')u.innerHTML=BOONK.map(o=>card(IMG['i_'+o],RT[o][li()],'',rD(o))).join('');if(cT0==='x')u.innerHTML=RELK.map(o=>card(IMG['i_'+o],RT[o][li()],'',rD(o))).join('')}
$('cTabs').onclick=e=>{const b=e.target.closest('[data-c]');if(b){cT0=b.dataset.c;codex()}};

/* настройки */
function optPage(){const sl=(k,n)=>`<label class="op"><span>${tr(n)}</span><input type="range" min="0" max="100" step="5" data-r="${k}" value="${SET[k]}"><b>${SET[k]}</b></label>`,sw=(k,n)=>`<div class="op"><span>${tr(n)}</span><button data-w="${k}" role="switch" aria-checked="${!!SET[k]}" aria-label="${tr(n)}"><i></i>${tr(SET[k]?'on':'off')}</button></div>`,ch=(k,n,o)=>`<div class="op"><span>${tr(n)}</span><div class="seg" style="--n:${o.length}">${o.map(([v,t])=>`<button data-k="${k}" data-v='${JSON.stringify(v)}' aria-pressed="${SET[k]===v}">${t}</button>`).join('')}</div></div>`;
 $('optBox').innerHTML=ch('lang','sLang',[['en','English'],['ru','Русский']])+`<h2>${tr('sSound')}</h2>`+sl('sfx','sSfx')+sl('music','sMusic')+sl('voice','sVoice')+sw('vib','sVib')+`<h2>${tr('sFight')}</h2>`+ch('speed','sSpeed',SPEEDS.map(v=>[v,'×'+v]))+sw('slow','sSlow')+sw('auto','sAuto')+sw('intro','sIntro')+`<h2>${tr('sView')}</h2>`+ch('parts','sPart',[[0,tr('low')],[1,tr('mid')],[2,tr('high')]])+sw('nums','sNum')+sw('shake','sShake')+sw('snow','sSnow')+sw('spin','sSpin')+`<button id="oRes">${tr('sReset')}</button>`;
 const b=$('optBox');b.querySelectorAll('[data-r]').forEach(e=>e.oninput=()=>{SET[e.dataset.r]=+e.value;e.nextElementSibling.textContent=e.value;saveSet();if(e.dataset.r==='sfx')beep(520,.06);if(e.dataset.r==='voice'){clearTimeout(optPage.t);optPage.t=setTimeout(()=>Voice.say(mainHero(),1,{prio:1}),250)}});
 b.querySelectorAll('[data-w]').forEach(e=>e.onclick=()=>{const k=e.dataset.w;SET[k]=!SET[k];saveSet();if(k==='vib')buzz(40);optPage()});
 b.querySelectorAll('[data-k]').forEach(e=>e.onclick=()=>{const v=JSON.parse(e.dataset.v);if(e.dataset.k==='lang')setLang(v);else{SET[e.dataset.k]=v;saveSet()}optPage()});
 $('oRes').onclick=()=>{const l=SET.lang;Object.assign(SET,SETD,{lang:l});saveSet();optPage()}}

/* ---------- Заставка: полярная ночь ---------- */
let sc=null;
function scene(){let W;const c=$('scene'),w=c.clientWidth,h=c.clientHeight;if(!w)return;const k=Math.max(2,Math.round(Math.min(w,h)/150)),H=Math.ceil(h/k);W=Math.ceil(w/k);c.width=W;c.height=H;const V=W,l=document.createElement('canvas');W=Math.ceil(V*1.55);l.width=W;l.height=H;const x=l.getContext('2d'),r=seeded(41),R=(q,a,b,ww=1,hh=1)=>{x.fillStyle=q;x.fillRect(a|0,b|0,ww,hh)},land=w>h,hz=Math.round(H*(land?.66:.6));
 const ridge=(b,a,s,c1,c2,c3)=>{for(let i=0;i<W;i++){const t=Math.abs(((i*s+b*7)%46)-23)/23*a+Math.sin(i*.4+b)*1.2+Math.sin(i*.09+b)*4,y=Math.round(hz-b-a+t);R(c1,i,y,1,hz-y+1);R(c3,i,y,1,2+(i*5+b)%4);if(((i*s+b*7)%46)>23)R(c2,i,y+2+(i*5+b)%4,1,hz-y)}};
 ridge(10,20,.8,'#2c6aa3','#235589','#a9d8f2');ridge(2,14,1.15,'#4b97cb','#3a7db3','#e9f8ff');
 for(let j=hz;j<H;j++){const q=(j-hz)/(H-hz);R(q<.12?'#ffffff':q<.45?'#e6f4fc':'#cfe7f6',0,j,W)}for(let i=0;i<W*(H-hz)/34;i++)R(r()<.5?'#ffffff':'#b3d7ec',r()*W,hz+2+r()*(H-hz),r()<.3?4:2);
 for(let i=0;i<5;i++){const a=r()*W,b=hz+8+r()*(H-hz)*.8,q=8+r()*12|0;R('#8fc4e4',a,b+3,q,1);R('#7fd0f0',a,b,q,3);R('#ffffff',a,b-1,q-1,1)}
 const p=[];for(let i=0;i<(land?6:4);i++)p.push({x:r()*W,y:hz+4+r()*(H-hz)*(land?.75:.3),d:r()<.5?1:-1,v:3+r()*3,t:r()*9,k:r()<.25?'bomber':'penguin'});
 const s=[];for(let i=0;i<46;i++)s.push({x:r()*W,y:r()*H,v:7+r()*12,w:r()*6,b:r()<.25});const st=[];for(let i=0;i<40;i++)st.push([r()*W|0,r()*hz*.6|0,r()*6]);sc={W,V,H,hz,l,p,s,st,x:c.getContext('2d'),at:0,pan:sc?sc.pan:0,to:sc?sc.to:0,col:AUR.menu.map(hexc),aim:AUR.menu.map(hexc)};sceneTo(atS||'menu')}
/* у каждого экрана своё место на леднике и свой цвет сияния */
const hexc=c=>[1,3,5].map(i=>parseInt(c.substr(i,2),16)),AURO=[.42,.3,.24,.2],AUR={menu:['#4df0b0','#35d0b8','#6a8cf0','#b58be8'],heroes:['#c08cff','#8f7bf0','#4fa9e6','#ff9ec4'],rank:['#ffd76a','#ffb35c','#ff8a7a','#b58be8'],exp:['#6df0e6','#4fc8f5','#4df0b0','#ffe58a'],base:['#4fc8f5','#6a8cf0','#6df0e6','#4df0b0'],dft:['#6fdcff','#8f7bf0','#ff9ec4','#ffd76a'],modes:['#ff8a9c','#c08cff','#6a8cf0','#ffb35c'],setup:['#4df0b0','#6df0e6','#4fa9e6','#c08cff'],codex:['#ffe58a','#4df0b0','#35d0b8','#4fa9e6'],opts:['#8fd8ff','#6a8cf0','#35d0b8','#b58be8'],acc:['#4df0b0','#8fd8ff','#c08cff','#ff9ec4'],draft:['#ff6a52','#ff8a9c','#c08cff','#6a8cf0']},SPOT={menu:0,setup:.35,modes:.5,exp:.8,base:1,heroes:.62,rank:.9,acc:.2,opts:.12,codex:.28,draft:.7};
function sceneTo(id){if(!sc)return;sc.to=SPOT[id]||0;sc.aim=(AUR[id]||AUR.menu).map(hexc)}
function drawScene(dt){const q=sc;if(!q)return;q.at+=dt;if(q.at<1/30)return;const d=q.at;q.at=0;const x=q.x,{W,V,H,hz}=q,t=still?2:T;q.pan+=(q.to-q.pan)*Math.min(1,d*2.6);const off=Math.round(q.pan*(W-V)*(atS==='menu'?1:1)+(still?0:Math.sin(t*.07)*6+6)*(q.pan<.5?1:-1)*.5);q.col.forEach((c,i)=>c.forEach((v,k)=>c[k]=v+(q.aim[i][k]-v)*Math.min(1,d*2)));['#0a1838','#0d2149','#112d5e','#163c74','#1d4f8c','#2a68a6'].forEach((c,i)=>{x.fillStyle=c;x.fillRect(0,hz*i/6|0,W,hz/6+2)});
 for(const[a,b,o]of q.st){x.globalAlpha=.45+.5*Math.abs(Math.sin(t*.8+o));x.fillStyle='#e9f6ff';x.fillRect(a-off*.25|0,b,1,1)}
 const cl=q.col.map(c=>`rgb(${c.map(Math.round).join()})`);for(let i=0;i<V;i+=2){AURO.forEach((o,k)=>{const c=cl[k];const y=hz*(.2+k*.07)+Math.sin(i*.035+t*.22+k*.9)*hz*.09+Math.sin(i*.011-t*.13+k)*hz*.08,h=hz*(.13+.07*Math.sin(i*.09+t*.5+k*2));x.fillStyle=c;x.globalAlpha=o*(.6+.4*Math.sin(i*.05-t*.4+k));x.fillRect(i,y|0,2,h|0);x.globalAlpha*=.45;x.fillRect(i,y-h*.8|0,2,h*.8|0)})}x.globalAlpha=1;x.drawImage(q.l,-off,0);x.save();x.translate(-off,0);
 for(const p of q.p.sort((a,b)=>a.y-b.y)){if(!still){p.t+=d;const go=Math.sin(p.t*.5)>-.3;if(go){p.x+=p.d*p.v*d;if(p.x<-12)p.d=1;if(p.x>W+12)p.d=-1}}const im=SP[p.k][0].n;x.fillStyle='#9cc6e2';x.fillRect(p.x-6|0,p.y|0,12,2);x.save();x.translate(Math.round(p.x),Math.round(p.y+1));x.rotate(Math.sin(p.t*7)*.07);x.scale(-p.d,1);x.drawImage(im,-im.width/2|0,-im.height);x.restore()}x.restore();
 if(SET.snow&&!still){x.fillStyle='#ffffff';for(const s of q.s){s.y+=s.v*d;s.w+=d;s.x+=Math.sin(s.w)*d*4;if(s.y>H){s.y=-2;s.x=rnd(V)}x.fillRect(s.x|0,s.y|0,s.b?2:1,s.b?2:1)}}}
addEventListener('resize',()=>scene());scene();
document.querySelectorAll('[data-i]').forEach(e=>e.src=IMG['i_'+e.dataset.i]);Spark.init();$('logo').append(logo());document.documentElement.style.setProperty('--gem',`url(${IMG.i_gem})`);document.documentElement.style.setProperty('--cup',`url(${IMG.i_cup})`);

/* кнопка «Назад» на Android: true, если игра обработала её сама */
function appBack(){if($('sheet').classList.contains('on')){if($('sheet').dataset.c)closeSheet();else go('menu');return true}if($('menu').classList.contains('on'))return false;if($('setup').classList.contains('on'))$('setBack').click();else if($('draft').classList.contains('on'))$('dBack').click();else if($('heroes').classList.contains('on'))hBack();else if($('base').classList.contains('on'))$('bBack').click();else if($('game').classList.contains('on'))(phase==='end'?$('toMenu'):$('mid')).click();else go('menu');return true}

/* ---------- Главный цикл: бой идёт ровными шагами по 1/60 секунды ---------- */
let last=0,acc=0;
function advance(dt){if(Clash.on){Clash.step(dt);return}stepFx(dt*(phase==='fight'&&!isNet()?SET.speed:1));if(!B||(phase!=='fight'&&phase!=='result'))return;
 if(phase==='fight'){const bh=isNet()&&Net.behind();if(bh&&!$('ban').classList.contains('on'))banner(tr('catchup'),'',900);acc+=dt*(bh?10:isNet()?1:aim&&SET.slow?.15:SET.speed);let n=0;
  while(acc>=TICK&&n<(isNet()?40:14)&&B.win===null){if(isNet()&&!Net.tick())break;step();if(G.mode==='bot')botCast(1,DIFFS.indexOf(G.diff));acc-=TICK;n++}if(acc>.5)acc=.5;
  cnt();hud();if(B.win!==null){aim=null;over+=dt;if(over>.7)finish()}}
 else for(const u of B.u)if(u.hp<=0)u.dead+=dt}
function loop(t){const dt=Math.min(.05,(t-last)/1000||0);last=t;T+=dt;if($('game').classList.contains('on')){advance(dt);zoomStep(dt);edgePan(dt);draw()}else drawScene(dt);if(Load.on)Load.step(dt);if(atS==='base')baseDraw();if(atS==='exp')expDraw(dt);View.step(dt);Spark.step(dt);requestAnimationFrame(loop)}


addEventListener('blur',dropStale);document.addEventListener('visibilitychange',dropStale);
