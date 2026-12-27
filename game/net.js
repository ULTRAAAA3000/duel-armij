/* ---------- Сетевая игра ----------
   Сервер только пересылает расстановки и нажатия. Бой оба устройства считают сами, шаг в шаг,
   поэтому он у обоих одинаковый. TURN это 9 шагов боя, нажатие срабатывает через LAG таких отрезков. */
const SERVER='@@SERVER@@';
const Net={ws:null,code:'',tok:'',s:0,TURN:9,LAG:3,inp:[{},{}],free:[1e9,1e9],sent:-1,pend:null,casted:false,early:null,stallT:0,peer:false,waitT:0,tries:0,want:false,
 base(){if(SERVER)return SERVER;if(/^https?:$/.test(location.protocol)&&window.DUEL_ONLINE)return location.origin;return''},
 setup(){const b=$('netBox');if(!Net.base()){b.innerHTML='<p class="note">Игра по сети заработает, когда сервер будет запущен на Cloudflare. Пока можно играть против бота или вдвоём на одном устройстве.</p>';return}
  if(Net.want)return;b.innerHTML='<button class="hot" id="nNew">Создать комнату</button><div class="join"><input id="nCode" maxlength="4" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="Код" aria-label="Код комнаты"><button id="nJoin">Войти к другу</button></div><button id="nRand">Случайный соперник</button><p class="note" id="nMsg" role="status"></p>';
  $('nNew').onclick=()=>Net.open(Net.mkCode(),true);$('nJoin').onclick=()=>{const c=$('nCode').value.trim().toUpperCase();if(c.length===4)Net.open(c);else Net.say('Введи код из четырёх знаков.')};$('nRand').onclick=Net.random;
  const old=store.get('net',null);if(old&&Date.now()-old.at<36e5){const q=document.createElement('button');q.className='hot';q.textContent='Вернуться в матч';q.onclick=()=>Net.resume(old);b.prepend(q)}},
 say(t){if($('nMsg'))$('nMsg').textContent=t},
 mkCode(){const a='ABCDEFGHJKMNPQRSTUVWXYZ23456789',r=crypto.getRandomValues(new Uint8Array(4));return[...r].map(x=>a[x%a.length]).join('')},
 lobby(t,code){$('netBox').innerHTML=`<p>${t}</p>${code?`<p class="code">${code}</p>`:''}<p class="note" id="nMsg" role="status"></p><button id="nStop">Отменить</button>`;$('nStop').onclick=()=>{Net.leave();setup()}},
 url(p){return Net.base().replace(/^http/,'ws')+p},
 random(){Net.want=true;Net.lobby('Ищем соперника…');const w=Net.q=new WebSocket(Net.url('/ws/queue'));w.onmessage=e=>{const m=JSON.parse(e.data);if(m.t==='room'){w.onclose=null;w.close();Net.open(m.code,false,true)}};w.onclose=()=>{if(Net.want){Net.want=false;setup();Net.say('Связь прервалась. Попробуй ещё раз.')}}},
 open(code,make,rand){Net.want=true;Net.code=code;Net.tok=[...crypto.getRandomValues(new Uint8Array(16))].map(x=>x.toString(16).padStart(2,'0')).join('');Net.round0();G=null;Net.lobby(make?'Отправь другу этот код и жди:':'Подключаемся…',make?code:'');Net.dial(make?'new':rand?'any':'join')},
 dial(how){const w=Net.ws=new WebSocket(Net.url('/ws/room/'+Net.code));w.onopen=()=>{Net.tries=0;w.send(JSON.stringify({t:'hello',how,tok:Net.tok,hero:heroes[0]}))};w.onmessage=e=>{if(w===Net.ws)Net.on(JSON.parse(e.data))};
  w.onclose=()=>{if(w!==Net.ws||!Net.want)return;if(!G){Net.want=false;setup();Net.say('Не получилось подключиться. Проверь интернет.');return}if(Net.tries++<20)setTimeout(()=>Net.want&&w===Net.ws&&Net.dial('back'),Math.min(4000,500*Net.tries));banner('Связь потеряна','Подключаемся заново',2000)}},
 send(o){if(Net.ws&&Net.ws.readyState===1)Net.ws.send(JSON.stringify(o))},
 round0(){Net.inp=[{},{}];Net.free=[1e9,1e9];Net.sent=-1;Net.pend=null;Net.casted=false;Net.stallT=0},
 on(m){
  if(m.t==='err'){Net.want=false;const w=Net.ws;Net.ws=null;w.close();store.set('net',null);if(G){banner(m.m,'',2500);go('menu')}else{setup();Net.say(m.m)}return}
  if(m.t==='start'){Net.peer=true;me=Net.s=m.s;go('game');G={mode:'net',round:0,turn:0,p:m.heroes.map((h,i)=>newP(h,i===me?'Ты':'Соперник'))};nextRound();return}
  if(m.t==='peer'){Net.peer=m.on;if(G&&phase!=='end')banner(m.on?'Соперник вернулся':'Соперник отключился',m.on?'':'Ждём, пока он вернётся',1800);return}
  if(m.t==='left'){if(G&&phase!=='end'){endMatch('left')}return}
  if(m.t==='fight'){Net.fight(m);return}
  if(m.t==='in'){if(m.r===G.round)Net.inp[m.s][m.n]=m.i;return}
  if(m.t==='free'){if(m.r===G.round)Net.free[m.s]=m.n;return}
  if(m.t==='sync'){/* вернулись после обрыва: сервер прислал всё про текущий раунд */
   if(m.f&&G&&m.f.r===G.round&&(phase==='wait'||phase==='prep'))Net.fight(m.f);
   if(m.f&&G&&m.f.r===G.round&&phase==='fight'){m.f.inp.forEach((l,s)=>{for(const[n,i]of l)Net.inp[s][n]=i;for(let n=0;n<=m.f.top[s];n++)if(Net.inp[s][n]===undefined)Net.inp[s][n]=null});if(m.f.inp[me].length)Net.casted=true;Net.free=m.f.free.map(x=>x===null?1e9:x);for(let n=m.f.top[me]+1;n<=Net.sent+Net.LAG;n++)Net.send({t:'in',r:G.round,n,i:Net.inp[me][n]||null})}
   else if(phase==='wait')Net.army(armyOf(P()));return}},
 fight(m){const f=()=>{Net.round0();for(let n=0;n<Net.LAG;n++)Net.inp[0][n]=Net.inp[1][n]=null;m.hp&&m.hp.forEach((h,i)=>G.p[i].hp=h);launch(m.a,m.seed)};
  if(m.r!==G.round)return;if(phase==='prep'||phase==='wait')f()},
 keep(){store.set('net',{code:Net.code,tok:Net.tok,s:Net.s,at:Date.now(),G})},
 prep(){Net.keep();Net.waitT=performance.now()},
 army(a){Net.keep();Net.waitT=performance.now();Net.send({t:'army',r:G.round,a})},
 cast(i){if(Net.casted)return;Net.casted=true;Net.pend=i||1},
 /* можно ли сделать следующий шаг боя */
 tick(){const n=Math.floor(B.tick/Net.TURN);if(B.tick%Net.TURN)return true;
  while(Net.sent<n){Net.sent++;const at=Net.sent+Net.LAG;if(Net.inp[me][at]!==undefined)continue;const i=Net.pend;Net.pend=null;if(at<Net.free[me]){Net.inp[me][at]=i;Net.send({t:'in',r:G.round,n:at,i})}}
  for(const s of[0,1])if(Net.inp[s][n]===undefined&&n<Net.free[s]){if(!Net.stallT)Net.stallT=performance.now();const w=performance.now()-Net.stallT;if(w>1500&&!$('ban').classList.contains('on'))banner('Ждём соперника','Связь притормозила',900);if(w>12000){Net.stallT=performance.now();Net.send({t:'stall',r:G.round,s,n})}return false}
  Net.stallT=0;for(const s of[0,1]){const i=n<Net.free[s]?Net.inp[s][n]:null;if(i){i===1?cast(s):cast(s,i[0],i[1]);fightUi()}}return true},
 result(hp){Net.send({t:'res',r:G.round,hp})},
 over(){Net.want=false;store.set('net',null);const w=Net.ws;Net.ws=null;if(w)setTimeout(()=>w.close(),1500)},
 resume(o){Net.want=true;Net.code=o.code;Net.tok=o.tok;Net.s=me=o.s;Net.round0();go('game');G=o.G;uid=1+Math.max(0,...G.p.flatMap(p=>[...p.units,...p.blds].map(u=>u.id)));openPrep();Net.dial('back')},
 leave(){Net.want=false;if(Net.q){Net.q.onclose=null;Net.q.close();Net.q=null}if(Net.ws){Net.send({t:'leave'});Net.ws.onclose=null;Net.ws.close();Net.ws=null}store.set('net',null)}};
setInterval(()=>{if(!isNet()||phase!=='wait')return;const w=(performance.now()-Net.waitT)/1000;if(w>90){Net.waitT=performance.now()-60000;Net.send({t:'claim',r:G.round})}},2000);
