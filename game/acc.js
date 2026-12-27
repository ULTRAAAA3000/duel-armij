/* ---------- Аккаунт и рейтинг ---------- */
const SERVER='@@SERVER@@';
const base=()=>SERVER||(/^https?:$/.test(location.protocol)&&window.DUEL_ONLINE?location.origin:'');
const Acc={tok:store.get('tok',''),me:store.get('me',null),guest:store.get('guest','')||(()=>{const g='Guest'+(1000+Math.floor(Math.random()*99000));store.set('guest',g);return g})(),top:null,ws:null,
 local:store.get('prog',null)||progNew(),prog:()=>Acc.me&&Acc.me.p||Acc.local,
 /* открыть героя (i не задано) или поднять характеристику */
 async spend(k,i){if(Acc.tok){const r=await Acc.api(i===undefined?'hero/open':'hero/up',{k,i});return r.err||''}const ok=i===undefined?progOpen(Acc.local,k):progUp(Acc.local,k,i);store.set('prog',Acc.local);accUi();return ok?'':'gems'},
 earn(n){Acc.local.g+=n;store.set('prog',Acc.local);accUi()},
 name:()=>Acc.me?Acc.me.name:Acc.guest,
 async api(path,body={}){if(!base())return{err:'net'};try{const c=new AbortController(),to=setTimeout(()=>c.abort(),12000),r=await fetch(base()+'/api/'+path,{method:'POST',headers:{'content-type':'application/json',authorization:'Bearer '+Acc.tok},body:JSON.stringify(body),signal:c.signal});clearTimeout(to);const o=await r.json();if(o.err==='session'&&Acc.tok&&path!=='logout'){Acc.set('',null)}else if(o.me)Acc.set(o.tok||Acc.tok,o.me);return o}catch(e){return{err:'net'}}},
 set(tok,m){Acc.tok=tok;Acc.me=m;store.set('tok',tok||null);store.set('me',m);accUi()},
 async refresh(){if(!Acc.tok||!base())return;await Acc.flush();await Acc.api('me')},
 /* итоги матчей с ботом, которые не дошли до сервера */
 async flush(){const l=store.get('pend',[]);while(l.length){const r=await Acc.api('bot/end',l[0]);if(r.err==='net')return;l.shift();store.set('pend',l)}},
 async botStart(g){if(!Acc.tok)return;await Acc.flush();const r=await Acc.api('bot/start',{diff:g.diff});if(r.id){g.ticket=r.id;if(G===g)save()}},
 async botEnd(id,w){const l=store.get('pend',[]);l.push({id,w});store.set('pend',l);const r=await Acc.api('bot/end',{id,w});if(r.err!=='net')store.set('pend',store.get('pend',[]).filter(q=>q.id!==id));return r},
 live(on){if(!on){if(Acc.ws){Acc.ws.onclose=null;Acc.ws.close();Acc.ws=null}return}if(!base()||Acc.ws)return;const w=Acc.ws=new WebSocket(base().replace(/^http/,'ws')+'/ws/rank');w.onmessage=e=>{const m=JSON.parse(e.data);if(m.t==='top'){Acc.top=m.top;rankUi();if(Acc.tok)Acc.api('me')}};w.onclose=()=>{Acc.ws=null;if($('rank').classList.contains('on'))setTimeout(()=>$('rank').classList.contains('on')&&Acc.live(true),3000)}}};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const cupI='<i class="cup"></i>',badge=c=>{const l=leagueOf(c);return`<span class="lg" style="--c:${l[3]}">${leagueN(l)}</span>`};
const gemI='<i class="gem"></i>';
function accUi(){const m=Acc.me;$('mGem').innerHTML=gemI+Acc.prog().g;if($('heroes').classList.contains('on'))heroUi(0);$('mAcc').innerHTML=m?`<b>${esc(m.name)}</b><span>${cupI}${m.cups} ${badge(m.cups)}</span>`:`<b>${esc(Acc.guest)}</b><span>${tr('signin')}</span>`;if($('rank').classList.contains('on'))rankUi()}
let accMode='login';
function accPage(msg=''){const b=$('accBox'),m=Acc.me;
 if(m){b.innerHTML=`<p class="hi">${tr('signedAs',esc(m.name))}</p><div class="stat3"><div>${cupI}<b>${m.cups}</b><small>${tr('cups')}</small></div><div><b>${m.wins}</b><small>${tr('wins')}</small></div><div><b>${m.losses}</b><small>${tr('losses')}</small></div></div><button id="aOut">${tr('signout')}</button>`;$('aOut').onclick=async()=>{await Acc.api('logout');Acc.set('',null);accPage()};return}
 const up=accMode==='signup';b.innerHTML=`<p class="note">${tr('accWhy')}</p>${base()?'':`<p class="note">${tr('nNoServer')}</p>`}<form id="aForm"><label>${tr('login')}<input name="username" autocomplete="username" maxlength="16" autocapitalize="off" spellcheck="false" required>${up?`<small>${tr('loginRule')}</small>`:''}</label><label>${tr('pass')}<input name="password" type="password" autocomplete="${up?'new-password':'current-password'}" maxlength="100" required>${up?`<small>${tr('passRule')}</small>`:''}</label>${up?`<label>${tr('pass2')}<input name="p2" type="password" autocomplete="new-password" maxlength="100" required></label>`:''}<p class="err" role="alert"></p><button class="hot big">${tr(up?'signup':'signin')}</button></form><button id="aGoo"><i class="goo">G</i>${tr('google')}</button><button id="aSw" class="lnk">${tr(up?'toLogin':'toSignup')}</button>`;
 const er=b.querySelector('.err');er.textContent=msg;$('aSw').onclick=()=>{accMode=up?'login':'signup';accPage()};$('aGoo').onclick=()=>{er.textContent=tr('googleSoon')};
 $('aForm').onsubmit=async e=>{e.preventDefault();const f=e.target,login=f.username.value.trim(),pass=f.password.value;if(up){if(!/^[\p{L}\p{N}_]{3,16}$/u.test(login)){er.textContent=tr('a_login');return}if(pass.length<8){er.textContent=tr('a_pass');return}if(pass!==f.p2.value){er.textContent=tr('a_match');return}}
  const bt=f.querySelector('button');bt.disabled=true;const r=await Acc.api(up?'register':'login',up?{login,pass,prog:Acc.local}:{login,pass});bt.disabled=false;if(!r.err&&up){Acc.local=progNew();store.set('prog',null)}if(r.err){er.textContent=TXT['a_'+r.err]?tr('a_'+r.err):tr('e_bad');sfx('hit');return}tune([520,660,880]);go('menu')}}
function rankUi(){const m=Acc.me,c=m?m.cups:0,l=leagueOf(c),nx=LEAGUE[LEAGUE.indexOf(l)+1];
 $('rLive').textContent=base()?tr('live'):'';
 $('rMe').innerHTML=m?`<div class="card"><div class="big3">${cupI}${c}</div><div><b>${esc(m.name)}</b> ${badge(c)}<br><span>${tr('place')}: ${m.place}. ${tr('wins')}: ${m.wins}. ${tr('losses')}: ${m.losses}.</span>${nx?`<div class="bar"><i style="width:${(c-l[0])/(nx[0]-l[0])*100}%"></i></div><span>${tr('nextL',nx[0]-c,leagueN(nx))}</span>`:''}</div></div>`:`<div class="card"><p>${tr('guestNote')}</p><button id="rIn" class="hot">${tr('signin')}</button></div>`;if($('rIn'))$('rIn').onclick=()=>go('acc');
 $('rLeag').innerHTML=LEAGUE.map(q=>`<span class="lg ${m&&q===l?'me':''}" style="--c:${q[3]}">${leagueN(q)} ${q[0]}</span>`).join('');
 const t=Acc.top;$('rTop').innerHTML=!base()?`<p class="note">${tr('nNoServer')}</p>`:!t?`<p class="note">${tr('nConn')}</p>`:!t.length?`<p class="note">${tr('topEmpty')}</p>`:t.map((q,i)=>`<li class="${m&&q[0]===m.name?'me':''} t${i}"><b>${i+1}</b><span>${esc(q[0])}</span>${badge(q[1])}<em>${cupI}${q[1]}</em></li>`).join('')}
