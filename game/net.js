/* ---------- Сетевая игра ----------
   Сервер только пересылает расстановки и нажатия. Бой оба устройства считают сами, шаг в шаг,
   поэтому он у обоих одинаковый. TURN это 9 шагов боя, нажатие срабатывает через LAG таких отрезков. */
const NETV=11;
const Net={ws:null,code:'',tok:'',s:0,TURN:9,LAG:3,inp:[{},{}],free:[1e9,1e9],sent:-1,pend:null,stallT:0,peer:false,waitT:0,tries:0,want:false,rand:false,lob:null,away:false,far:-1,hid:0,live:false,re:false,fin:false,
 setup(){const b=$('netBox');if(!base()){b.innerHTML=`<p class="note">${tr('nNoServer')}</p>`;return}
  if(Net.lob){const L=Net.lob;b.innerHTML=`<div class="room">${L.s===0&&!L.names[1]?`<p class="note">${tr('lobCode')}</p>`:''}<div class="rr"><p class="code">${Net.code}</p>${L.s===0&&!L.names[1]?`<button id="nCopy">${tr('copy')}</button>`:''}<button id="nStop">${tr('lobOut')}</button></div><p class="note" id="nMsg" role="status">${L.off?tr('lobRe'):''}</p></div>`;$('nStop').onclick=()=>{Net.leave();setup()};if($('nCopy'))$('nCopy').onclick=e=>{const t=e.target;try{navigator.clipboard.writeText(Net.code).then(()=>t.textContent=tr('copied'),()=>{})}catch(_){}};return}
  if(Net.want){if(Net.fin||!b.querySelector('.srch'))Net.lobby(tr(Net.fin?'lobEndW':'nConn'),'');return}if(smode==='rank'){b.innerHTML=`<p class="note" id="nMsg" role="status"></p><button class="hot big" id="nRand">${tr('play')}</button>`;$('nRand').onclick=Net.random}
  else{b.innerHTML=`<p class="note">${tr('friendD')}</p><button class="hot big" id="nNew">${tr('nNew')}</button><div class="join"><input id="nCode" maxlength="12" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="${tr('nCode')}" aria-label="${tr('nCode')}"><button id="nJoin">${tr('nJoin')}</button></div><p class="note" id="nMsg" role="status"></p>`;
   $('nNew').onclick=()=>Net.open(Net.mkCode(),true);$('nJoin').onclick=()=>{const c=$('nCode').value.toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,4);const o=store.get('net',null);if(o&&o.code===c&&Date.now()-o.at<36e5)Net.resume(o);else if(c.length===4)Net.open(c);else Net.say(tr('nShort'))}}
  const old=store.get('net',null);if(old&&Date.now()-old.at<36e5){const q=document.createElement('button');q.className='gold big';q.textContent=tr('nBack');q.onclick=()=>Net.resume(old);b.prepend(q)}},
 say(t){if($('nMsg'))$('nMsg').textContent=t},
 mkCode(){const a='ABCDEFGHJKMNPQRSTUVWXYZ23456789',r=crypto.getRandomValues(new Uint8Array(4));return[...r].map(x=>a[x%a.length]).join('')},
 lobby(t,code,d=''){$('mapBox').innerHTML='';$('netBox').innerHTML=`<div class="srch"><img src="${IMG.penguin}" alt=""><p>${t}</p>${code?`<p class="code">${code}</p>`:''}<p class="note">${d}</p><p class="note" id="nMsg" role="status"></p><div id="nMore"></div><button id="nStop">${tr('nStop')}</button></div>`;$('nStop').onclick=()=>{Net.leave();setup()}},
 url(p){return base().replace(/^http/,'ws')+p},
 random(){Net.want=true;Net.lobby(tr('nFind'),'',tr('nFindD'));const w=Net.q=new WebSocket(Net.url('/ws/queue'));w.onopen=()=>w.send(JSON.stringify({t:'q',v:NETV,acc:Acc.tok}));
  const more=setTimeout(()=>{if(Net.q===w&&$('nMore')){$('nMore').innerHTML=`<button class="hot">${tr('nBotIn')}</button>`;$('nMore').firstChild.onclick=()=>{Net.leave();startBot()}}},15000);
  w.onmessage=e=>{const m=JSON.parse(e.data);clearTimeout(more);if(m.t==='room'){w.onclose=null;w.close();Net.q=null;Net.open(m.code,false,true)}else if(m.t==='err'){Net.want=false;w.onclose=null;w.close();setup();Net.say(tr('e_'+m.c))}};w.onclose=()=>{clearTimeout(more);if(Net.want){Net.want=false;setup();Net.say(tr('nLostC'))}}},
 open(code,make,rand){Net.want=true;Net.rand=!!rand;Net.code=code;const rm=store.get('room',null);Net.tok=!make&&!rand&&rm&&rm.code===code?rm.tok:[...crypto.getRandomValues(new Uint8Array(16))].map(x=>x.toString(16).padStart(2,'0')).join('');Net.round0();G=null;Net.lob=null;Net.fin=false;Net.lobby(tr('nConn'),'');Net.dial(make?'new':rand?'any':'join')},
 dial(how){Net.live=false;Net.re=how==='back';const w=Net.ws=new WebSocket(Net.url('/ws/room/'+Net.code));w.onopen=()=>{Net.tries=0;w.send(JSON.stringify({t:'hello',v:NETV,how,g:!!G,tok:Net.tok,hero:heroSel[Net.rand?2:0],size:mapSel[0],map:mapSel[1],mode:modeSel,pts:polePts,name:Acc.guest,acc:Acc.tok||undefined}))};w.onmessage=e=>{if(w===Net.ws)Net.on(JSON.parse(e.data))};
  w.onclose=()=>{if(w!==Net.ws||!Net.want)return;if(!G&&!Net.lob&&!Net.fin){Net.want=false;Net.room();Net.say(tr('nFail'));return}if(Net.tries++<60||G)setTimeout(()=>Net.want&&w===Net.ws&&Net.dial('back'),Math.min(4000,500*Net.tries));else if(!G){Net.want=false;Net.lob=null;Net.room();Net.say(tr('nFail'));return}if(G){if(phase!=='end')banner(tr('nDrop'),tr('nRe'),2000)}else if(Net.lob){Net.lob.off=1;Net.room()}}},
 /* показать комнату там, где игрок сейчас: на экране героев не мешаем */
 room(){if(Net.lob&&Net.lob.draft&&Net.lob.draft.kind==='d'){dftNet(Net.lob);return}if(Df&&Df.mode==='net'){clearTimeout(Df.tm);Df=null}if($('dft').classList.contains('on')){go('setup');setup();return}
  if(Net.lob&&Net.lob.draft){if(!$('draft').classList.contains('on'))go('draft');draftUi();return}if($('draft').classList.contains('on'))go('setup');setup()},
 /* после матча с другом: обратно в ту же комнату */
 toRoom(){Net.fin=!Net.lob;store.set('net',null);smode='net';go('setup');Net.hero();Net.room()},
 redial(){const w=Net.ws;Net.tries=0;Net.dial('back');if(w)w.close()},
 hero(){if(Net.lob)Net.send({t:'hero',h:heroSel[0]})},
 send(o){if(Net.lob&&Net.lob.local)return localSend(o);if(Net.ws&&Net.ws.readyState===1)Net.ws.send(JSON.stringify(o))},
 round0(){Net.inp=[{},{}];Net.free=[1e9,1e9];Net.sent=-1;Net.far=-1;Net.pend=null;Net.stallT=0},
 on(m){
  if(m.t==='err'){const t=tr('e_'+(m.c||'bad'));Net.want=false;Net.lob=null;Net.fin=false;const w=Net.ws;Net.ws=null;w.close();store.set('net',null);if(G){go('menu');toastMenu(t)}else{if(!$('setup').classList.contains('on'))go('setup');setup();Net.say(t)}return}
  if(m.t==='lobby'&&G){Net.lob=m;Net.s=m.s; /* бой досматриваем до конца, а если вернулись после обрыва, матч уже кончился */
   if(phase!=='end'&&Net.re){Net.toRoom();toastMenu(tr('overAway'))}Net.re=false;return}
  if(m.t==='claimed'){Net.toRoom();toastMenu(tr('e_claim'));return}
  if(m.t==='lobby'){const was=Net.lob,n=m.names.length;Net.lob=m;Net.s=m.s;Net.re=Net.fin=false;store.set('room',{code:Net.code,tok:Net.tok});smode='net';if(was&&m.s===0&&n>was.names.length){tune([440,560,700]);buzz(30)}else if(was&&m.ready&&!was.ready)tune([560,760]);if((!was||was.off)&&!m.draft)Net.hero();Net.room();return}
  if(m.t==='start'&&Df&&Df.mode==='net'){Df.start=m;if(Df.show==null&&m.dr&&Df.step===DSTEPS-1){Df.P=m.dr;dftReveal(DSTEPS)}else if(Df.show==null){Df=null;Net.on(m)}return}
  if(m.t==='start'){Net.live=true;Net.re=Net.fin=false;Net.lob=null;Net.peer=true;Net.away=false;me=Net.s=m.s;go('game');const size=SIZE[m.size]?m.size:'m',map=m.mode==='pole'?'pole':KINDS.includes(m.map)?m.map:kindOf(m.seed),pts=m.mode==='pole'&&m.pts&&m.pts.length===2?m.pts:undefined;setGeo({size,map,seed:m.seed,pts,allin:m.mode==='all'});G={mode:'net',rule:m.mode||'usual',...(pts?{pts}:{}),...(m.mode==='all'?{allin:1}:{}),friend:m.friend,ranked:m.ranked,seed:m.seed,size,map,pool:poolBan(m.seed,K.pool,m.ban||[]),round:0,turn:0,p:(m.dr?m.dr.map((_,i)=>draftHero(m.seed,m.dr,i)):m.heroes).map((h,i)=>newP(HERO[h]?h:'guard',m.names[i],m.lv&&m.lv[i])),cups:m.cups};if(m.allow)G.p.forEach((p,i)=>p.allow=(m.allow[i]||[]).filter(k=>BNEW.includes(k)));if(m.dr)dftSet(m.dr);nextRound();if(m.dr)dftFin(()=>{});return}
  if(m.t==='cups'){if(m.me)Acc.set(Acc.tok,m.me);cupsGot(m);const w=Net.ws;Net.ws=null;Net.want=false;if(w)w.close();return}
  if(m.t==='away'){Net.away=m.on;return}
  if(m.t==='peer'){Net.peer=m.on;Net.away=false;if(G&&phase!=='end')banner(tr(m.on?'nPeerOn':'nPeerOff'),m.on?'':tr('nPeerW'),1800);return}
  if(m.t==='left'){if(G&&phase!=='end'){endMatch('left')}return}
  if(m.t==='fight'){Net.fight(m);return}
  if(m.t==='in'){if(m.r===G.round){Net.inp[m.s][m.n]=m.i;Net.far=Math.max(Net.far,m.n)}return}
  if(m.t==='free'){if(m.r===G.round)Net.free[m.s]=m.n;return}
  if(m.t==='sync'){Net.live=true;Net.re=false;/* вернулись после обрыва: сервер прислал всё про текущий раунд */
   if(m.f&&G&&m.f.r===G.round&&(phase==='wait'||phase==='prep'))Net.fight(m.f);
   if(m.f&&G&&m.f.r===G.round&&phase==='fight'){m.f.inp.forEach((l,s)=>{for(const[n,i]of l)Net.inp[s][n]=i;for(let n=0;n<=m.f.top[s];n++)if(Net.inp[s][n]===undefined)Net.inp[s][n]=null});Net.far=m.f.top[1-me];Net.free=m.f.free.map(x=>x===null?1e9:x);for(let n=m.f.top[me]+1;n<=Net.sent+Net.LAG;n++)Net.send({t:'in',r:G.round,n,i:Net.inp[me][n]||null})}
   else if(phase==='wait')Net.army(armyOf(P()));else if(phase==='prep')Net.unarm();else if(phase==='end')Net.end(Net.endW);return}},
 fight(m){if(m.r!==G.round||phase!=='prep'&&phase!=='wait')return;Net.round0();for(let n=0;n<Net.LAG;n++)Net.inp[0][n]=Net.inp[1][n]=null;m.hp&&m.hp.forEach((h,i)=>G.p[i].hp=h);closeSheet();m.a.forEach((a,i)=>{a.hero=G.p[i].hero;a.lv=G.p[i].lv;delete a.bs});launch(m.a,m.seed)},
 keep(){store.set('net',{code:Net.code,tok:Net.tok,s:Net.s,at:Date.now(),G})},
 prep(){Net.keep();Net.waitT=performance.now()},
 army(a){Net.keep();Net.waitT=performance.now();Net.send({t:'army',r:G.round,a})},
 unarm(){Net.send({t:'unarm',r:G.round})},
 /* вкладку сворачивали: соперник ушёл вперёд, догоняем его быстрым просмотром */
 behind(){return Net.far-Net.LAG-Math.floor(B.tick/Net.TURN)>4},
 cast(i){Net.pend=i},
 /* можно ли сделать следующий шаг боя */
 tick(){const n=Math.floor(B.tick/Net.TURN);if(B.tick%Net.TURN)return true;
  while(Net.sent<n){Net.sent++;const at=Net.sent+Net.LAG;if(Net.inp[me][at]!==undefined)continue;const i=Net.pend;Net.pend=null;if(at<Net.free[me]){Net.inp[me][at]=i;if(Net.live)Net.send({t:'in',r:G.round,n:at,i})}}
  for(const s of[0,1])if(Net.inp[s][n]===undefined&&n<Net.free[s]){if(!Net.stallT)Net.stallT=performance.now();const w=performance.now()-Net.stallT;if(w>1500&&!$('ban').classList.contains('on'))banner(tr('nLag'),tr('nLagD'),900);if(w>12000){Net.stallT=performance.now();Net.send({t:'stall',r:G.round,s,n})}return false}
  Net.stallT=0;for(const s of[0,1]){const i=n<Net.free[s]?Net.inp[s][n]:null;if(Array.isArray(i)&&(i[0]===1||i[0]===2)){act(s,i[0],i.length>2?+i[1]:undefined,i.length>2?+i[2]:undefined)}}return true},
 result(hp){Net.send({t:'res',r:G.round,hp})},
 end(w){Net.endW=w;Net.send({t:'end',w})},
 resume(o){Net.want=true;Net.code=o.code;Net.tok=o.tok;Net.s=me=o.s;Net.round0();go('game');G=restore(o.G);uid=1+Math.max(0,...G.p.flatMap(p=>[...p.units,...p.blds].map(u=>u.id)));openPrep();Net.dial('back')},
 leave(){Net.want=false;Net.lob=null;Net.fin=false;if(Net.q){Net.q.onclose=null;Net.q.close();Net.q=null}if(Net.ws){Net.send({t:'leave'});Net.ws.onclose=null;Net.ws.close();Net.ws=null}store.set('net',null)}};
/* соперник не отвечает. В рейтинге победа через три минуты, с другом только если игрок сам согласится */
setInterval(()=>{if(!isNet()||phase!=='wait')return;const w=(performance.now()-Net.waitT)/1000;
 if(G.ranked){if(w>180){Net.waitT=performance.now()-150000;Net.send({t:'claim',r:G.round})}return}
 if(w<(Net.peer&&!Net.away?180:60)||$('sheet').classList.contains('on'))return;
 sheet(`<h2>${tr('awT')}</h2><p>${tr(!Net.peer?'awOff':Net.away?'awHid':'awLong',esc(G.p[1-me].name))}</p><button class="gold big" id="awW">${tr('awWait')}</button><button class="big" id="awC">${tr('awWin')}</button>`);const again=()=>{closeSheet();Net.waitT=performance.now()-(Net.peer&&!Net.away?120000:0)};
 $('awW').onclick=again;$('awC').onclick=()=>{Net.send({t:'claim',r:G.round});again()}},1000);
document.addEventListener('visibilitychange',()=>{if(!Net.want||!Net.ws)return;if(document.hidden){Net.hid=Date.now();Net.send({t:'away',on:true});return}Net.send({t:'away',on:false});if((G||Net.lob||Net.fin)&&Date.now()-Net.hid>5000)Net.redial()});
addEventListener('online',()=>{if(Net.want&&(G||Net.lob||Net.fin))Net.redial()});
