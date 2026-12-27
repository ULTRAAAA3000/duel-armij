/* ---------- Драфт: экран выбора ----------
   Df описывает идущую раздачу. Против бота и вдвоём всё решается здесь, с другом выборы приходят с сервера. */
let Df=null;
const dMe=()=>Df.mode==='duo'?Df.who:Df.mode==='net'?Net.s:0,dOpt=()=>{const D=draftOf(Df.seed),i=dMe(),s=Df.step;return s===0?D.h[i]:s===5?D.k[i]:D.tr[s-1][i]};
function dftNew(mode,names,o){Df={mode,names,seed:Math.random()*2**31|0,step:0,P:[[],[]],pend:[null,null],who:0,sel:[null,null],t:DTIME,on:true,...o};go('dft');if(mode==='duo')dftHand();else dftStep()}
function dftStep(){Df.sel=[null,null];Df.sent=false;Df.t=DTIME;Df.at=performance.now();Df.on=true;Df.show=null;dftUi(true)}
/* вдвоём за одним устройством: выбирают по очереди, и каждый шаг начинает тот, кто держал телефон последним */
function dftHand(){Df.on=false;$('dfB').innerHTML='';$('hand').innerHTML=`<img src="${IMG.i_mduo||IMG.penguin}" alt=""><h2></h2><p>${tr('dfHand')}</p><button class="hot big">${tr('handGo')}</button>`;$('hand').querySelector('h2').textContent=Df.names[Df.who];$('hand').classList.add('on');$('hand').querySelector('button').onclick=()=>{$('hand').classList.remove('on');dftStep()}}
function dftCommit(v){if(!Df||!Df.on||Df.sent)return;Df.sent=true;const i=dMe(),d=Df;sfx('clang');buzz(20);
 if(Df.mode==='net'){Net.send({t:'dp',k:Df.step,v});dftUi();return}
 Df.pend[i]=v;if(Df.mode==='bot'){dftUi();setTimeout(()=>{if(Df!==d)return;Df.pend[1]=draftBot(Df.seed,Df.P,1,Df.step,Df.diff);dftBoth()},still?0:650);return}
 if(Df.pend[1-i]===null){Df.who=1-i;dftHand()}else dftBoth()}
function dftBoth(){for(const i of[0,1])Df.P[i][Df.step]=Df.pend[i];Df.pend=[null,null];dftReveal(Df.step+1)}
/* оба выбрали: показываем, что сделал соперник */
function dftReveal(next){const d=Df,s=Df.step;Df.on=false;Df.show=s;Df.step=next;Df.at=performance.now();dftUi(true);if(s===5)tune([330,440,660]);else{tune([440,560,740]);sfx('ice')}
 const go1=()=>{if(Df!==d||Df.show!==s)return;clearTimeout(Df.tm);if(next<DSTEPS){dftStep();return}if(Df.mode!=='net')dftGame();else if(Df.start){const m=Df.start;Df=null;Net.on(m)}else{Df.show=null;Df.wait=1;dftUi()}};Df.next=go1;Df.tm=setTimeout(go1,still?1200:s===5?1700:3200)}
function dftGame(){const d=Df;Df=null;go('game');newMatch(d.mode,d.P.map((p,i)=>draftHero(d.seed,d.P,i)),d.names,d.diff,{rule:'draft',seed:d.seed,size:d.size,map:d.map,P:d.P})}
/* после старта: у каждого в магазине только свой отряд */
function dftSet(P){G.dseed=G.seed;G.sq=draftSq(G.seed,P);G.pool=TYPES;G.p.forEach((p,i)=>{p.pool=[...G.sq[i].map(q=>q.t).filter(Boolean),'conq'];p.swap=null})}
/* сообщение комнаты: пришли выборы обоих, показываем их и идём дальше */
function dftNet(L){const d=L.draft;if(!Df||Df.mode!=='net'||Df.seed!==d.seed){Df={mode:'net',names:L.names,seed:d.seed,step:d.step,P:d.h,pend:[null,null],sel:[null,null]};go('dft');dftStep();Df.sent=d.done[Net.s];dftUi();return}
 Df.names=L.names;Df.here=L.here;Df.done=d.done;Df.off=L.off;if(d.step>Df.step&&Df.show==null){Df.P=d.h;dftReveal(d.step);return}if(Df.show!=null&&d.step>=Df.step){Df.P=d.h;Df.step=d.step;return}Df.sent=d.done[Net.s];dftUi()}
setInterval(()=>{if(!Df||!$('dft').classList.contains('on'))return;const s=(performance.now()-Df.at)/1000;if(Df.mode==='net'&&Df.on&&!Df.off&&s>DTIME+7&&Df.sent&&s-(Df.lt||0)>5){Df.lt=s;Net.send({t:'dlate',k:Df.step})}if(Df.on&&!Df.sent){const n=Math.max(0,Math.ceil(DTIME-s));if(n!==Df.t){Df.t=n;const e=$('dfT');if(e){e.textContent='0:'+String(n).padStart(2,'0');e.classList.toggle('low',n<6)}if(n<6&&n>0)beep(520,.05,'square',.03)}
  if(n<=0){const q=draftBot(Df.seed,Df.P,dMe(),Df.step,'norm'),[a,b]=Df.sel;let v=q;if(a!==null){v=a;if(Df.step>0&&Df.step<5)v=[a,b!==null?b:three.find(k=>k!==a)]}dftCommit(v)}}},250);
const dSlot=(q,hid,i)=>`<span class="sl ${q?q.k:''} ${q&&q.nw?'nw':''}" style="--i:${i||0}" ${q&&q.t&&!hid?`title="${uN(q.t)}"`:''}>${q?(hid||!q.t?'?':`<img src="${IMG[q.t]}" alt="">`):''}</span>`;
/* полоса отряда: герой и девять мест */
function dStrip(name,note,hero,l,hid,cls=''){return`<div class="sq ${cls}"><p><b>${esc(name)}</b><small>${note}</small></p><div><span class="sl hh">${hero?`<img src="${PORT[hero][0]}" alt="">`:'?'}</span>${Array.from({length:9},(_,i)=>dSlot(l[i],l[i]&&hid&&(l[i].k==='k'||l[i].k==='s')&&!l[i].see,i)).join('')}</div></div>`}
const dLeg=()=>`<div class="lg2"><span><i class="t"></i>${tr('dfTk')}</span><span><i class="g"></i>${tr('dfGf')}</span><span><i class="k"></i>${tr('dfTr')}</span></div>`,fN=l=>l.map(k=>FT[k][li()]).join(', ');
function dftUi(fresh){const d=Df,b=$('dfB');if(!d)return;const i=dMe(),D=draftOf(d.seed),s=d.show!=null?d.show:d.step,rev=d.show!=null,sq=draftSq(d.seed,d.P),duo=d.mode==='duo';
 if(rev&&fresh)for(const l of sq)l.forEach((q,n)=>q.nw=s===5?n===8:s>0&&n>=s*2-2&&n<s*2);
 const st=k=>rev||d.wait?(k===i&&!duo?'':''):k===i?(d.sent?tr('drDone'):tr('dfYou')):d.mode==='net'?(d.here&&!d.here[k]?tr('lobOff'):d.done&&d.done[k]?tr('drDone'):tr('drThink')):d.pend[k]!==null?tr('drDone'):tr('drThink'),
  strip=k=>dStrip(d.names[k],sq[k].length+'/9'+(st(k)?', '+st(k):''),draftHero(d.seed,d.P,k),sq[k],k!==i||rev&&duo,k===i?'my':'foe');
 let h=`<div class="hd"><h2>${tr(rev?'dfRev':s===0?'dfH':s===5?'dfK':'df3',s)}</h2>${rev||d.wait?'':`<span id="dfT">0:${String(d.t).padStart(2,'0')}</span>`}</div><div class="stp">${Array.from({length:DSTEPS},(_,n)=>`<i class="${n<d.step?'d':n===d.step?'c':''}"></i>`).join('')}</div><div class="sqs">${strip(i)}${strip(1-i)}</div>`;
 if(d.wait)h+=`<p class="note ctr">${tr('nConn')}</p>`;
 else if(rev){const im=(t,k,w,n)=>`<div class="rv ${k}" style="--i:${n}"><small>${w}</small>${t[0]?`<img src="${t[0]}" alt=""><b>${t[1]}</b>`:'<b class="qq">?</b>'}</div>`,row=k=>{const v=d.P[k][s],o=s===0?D.h[k]:s===5?D.k[k]:D.tr[s-1][k],u=t=>[IMG[t],uN(t)];if(s===0)return im([PORT[o[v]][1],hT(o[v],0)],'t hh',tr('dfPick'),0);if(s===5)return k===i&&!duo?im(u(o[v]),'k',tr('dfTr'),0):im(['','?'],'k q',tr('dfTr'),1);const c=three.find(n=>!v.includes(n));return im(u(o[v[0]]),'t',tr('dfTake'),0)+im(u(o[v[1]]),'g',tr('dfGive'),1)+im(u(o[c]),'x',tr('dfBurn'),2)};
  h+=`<div class="rvs ${s===0||s===5?"one":""}">${[i,1-i].map(k=>`<div class="${k===i?'my':'foe'}"><h3>${esc(d.names[k])}</h3><div class="n${s===0||s===5?1:3}">${row(k)}</div></div>`).join('')}</div><button class="big" id="dfN">${tr('dfNext')}</button>`}
 else{const o=dOpt(),my=sq[i].map(q=>q.t).filter(Boolean),he=sq[1-i].map(q=>q.t).filter(Boolean),[a,g]=d.sel,tri=s>0&&s<5;
  const cls=n=>s===0||s===5?(a===n?(s?'trp':'take'):''):a===n?'take':g===n?'gift':a!==null&&g!==null?'burn':'',lab={take:tr(s?'dfTake':'dfPick'),gift:tr('dfGive'),burn:tr('dfBurn'),trp:tr('dfTr')};
  h+=`<p class="note">${tr(s===0?'dfHD':s===5?'dfKD':'df3D')}</p><div class="cs ${s?'':'hs'} ${d.sent?'lock':''}">${o.map((t,n)=>{const c=cls(n),w=c?`<span class="w">${lab[c]}</span>`:'';if(!s)return`<button class="cd hc ${c}" data-n="${n}" style="--i:${n}">${w}<img src="${PORT[t][1]}" alt=""><b>${hT(t,0)}</b><span>${hT(t,1)}</span><span class="h"><b>${hT(t,2)}</b><br>${hT(t,3)}</span></button>`;
   const f1=draftNew(my,t),f2=draftNew(he,t);return`<button class="cd ${c}" data-n="${n}" style="--i:${n}">${w}<img src="${IMG[t]}" alt=""><b>${uN(t)}</b><span class="c"><i class="coin"></i>${U[t].cost}<em>${Math.round(U[t].hp)} ${tr('dfHp')}</em></span><span>${uD(t)}</span>${f1.length||f2.length&&tri?`<span class="h">${f1.length?`<u class="m">${tr('dfFm')}: ${fN(f1)}</u>`:''}${f2.length&&tri?`<u class="f">${tr('dfFf')}: ${fN(f2)}</u>`:''}</span>`:''}</button>`}).join('')}</div>${s?dLeg():''}<button class="hot big" id="dfG" ${d.sent||a===null||tri&&g===null?'disabled':''}>${tr(d.sent?'dfWait':a===null?(tri?'dfN1':s?'dfN3':'dfN0'):tri&&g===null?'dfN2':'dfOk')}</button>`}
 b.innerHTML=h;b.className=fresh?'fr':'';if($('dfN'))$('dfN').onclick=()=>d.next();if($('dfG'))$('dfG').onclick=()=>{const[a,g]=d.sel;dftCommit(d.step===0||d.step===5?a:[a,g])};
 if(rev&&fresh&&!still)b.querySelectorAll('.sl.nw,.rv.k').forEach((e,n)=>setTimeout(()=>{if(e.isConnected)Spark.burst(Spark.mid(e),e.classList.contains('g')?['#ff9ec4','#fff']:e.classList.contains('k')?['#ffc83d','#fff']:['#6fdcff','#fff'],16,170)},260+n*140))}
$('dfB').addEventListener('click',e=>{const c=e.target.closest('.cd');if(!c||!Df||!Df.on||Df.sent)return;const n=+c.dataset.n,q=Df.sel,tri=Df.step>0&&Df.step<5;if(!tri)q[0]=n;else if(q[0]===n)q[0]=null;else if(q[1]===n)q[1]=null;else if(q[0]===null)q[0]=n;else q[1]=n;sfx('tap');buzz(10);Spark.burst(Spark.mid(c),q[0]===n?['#6fdcff','#fff']:q[1]===n?['#ff9ec4','#fff']:['#fff'],14,160);const y=$('dft').scrollTop;dftUi();$('dft').scrollTop=y});
function dftQuit(){const d=Df;Df=null;if(d)clearTimeout(d.tm);$('hand').classList.remove('on');if(d&&d.mode==='net'){Net.leave();go('setup');setup();return}openSetup(d?d.mode:'bot','draft')}
$('dfX').onclick=dftQuit;

/* ---------- Отряды в матче ---------- */
const sqHid=(i,q)=>(q.k==='k'||q.k==='s')&&!q.see&&(i!==me),sqKnown=i=>[...G.sq[i].filter(q=>q.t&&!sqHid(i,q)).map(q=>q.t),'conq'];
function sqGrid(i){return`<div class="sq big ${i===me?'my':'foe'}"><p><b>${esc(G.p[i].name)}</b><small>${hT(G.p[i].hero,0)}</small></p><div><span class="sl hh"><img src="${PORT[G.p[i].hero][1]}" alt=""></span>${G.sq[i].map((q,n)=>dSlot(q,sqHid(i,q),n)).join('')}</div></div>`}
const sqForms=()=>`<p class="fm"><b>${tr('dfMyF')}</b> ${fN(draftForms(sqKnown(me)))||tr('formsNone')}</p><p class="fm"><b>${tr('dfFoeF')}</b> ${fN(draftForms(sqKnown(1-me)))||tr('formsNone')}</p>`;
function dftFin(f){const duo=G.mode==='duo',m0=me;if(duo)me=-1;const g=[0,1].map(k=>duo?k:k?1-m0:m0).map(sqGrid).join('');me=m0;$('hand').innerHTML=`<div class="fin"><h2>${tr('dfFin')}</h2><div class="sqs">${g}</div>${duo?'':sqForms()}${dLeg()}<p class="note">${tr('dfConq')}</p><button class="hot big">${tr('dfGo')}</button></div>`;$('hand').classList.add('on');tune([392,494,587,784]);$('hand').querySelector('button').onclick=()=>{$('hand').classList.remove('on');f()}}
/* козырь виден сопернику, как только вышел на поле */
function dftSeen(i,a){if(!G.sq)return;for(const t of new Set(a.units.map(u=>u.type))){if(t==='conq')continue;let q=G.sq[i].find(q=>q.t===t);if(!q){q=G.sq[i].find(q=>!q.t);if(q)q.t=t;else G.sq[i].push(q={t,k:'s'})}if((q.k==='k'||q.k==='s')&&!q.see){q.see=1;if(G.mode!=='duo'&&i!==me&&q.k==='k')setTimeout(()=>{if(phase==='fight'){toast(tr('dfTrOut'),uN(t));tune([330,494,660])}},1500)}}}
let swSel=[null,null];
function squadSheet(){const p=P(),c=canSwap(p);p.swSeen=1;swSel=[null,null];sheet(`<h2>${tr(c?'dfSwT':'dfSq')}</h2><div id="sqB"></div>`,true);squadUi()}
function squadUi(){const p=P(),b=$('sqB'),c=canSwap(p)&&phase==='prep';if(!b)return;const D=draftOf(G.dseed),i=me;
 b.innerHTML=(c?`<p class="note">${tr('dfSwD')}</p><div class="cs two">${D.sw[i].map((t,n)=>`<button class="cd ${swSel[1]===t?'take':''}" data-to2="${t}"><img src="${IMG[t]}" alt=""><b>${uN(t)}</b><span class="c"><i class="coin"></i>${U[t].cost}</span><span>${uD(t)}</span></button>`).join('')}</div><h3>${tr('dfOut')}</h3><div class="outs">${p.pool.filter(t=>t!=='conq').map(t=>`<button data-fr="${t}" aria-pressed="${swSel[0]===t}"><img src="${IMG[t]}" alt=""><b>${uN(t)}</b></button>`).join('')}</div><button class="hot big" id="swG" ${swSel[0]&&swSel[1]?'':'disabled'}>${tr('dfSw')}</button>`:'')+`<div class="sqs">${sqGrid(me)}${sqGrid(1-me)}</div>${sqForms()}${dLeg()}`;
 b.querySelectorAll('[data-to2]').forEach(e=>e.onclick=()=>{swSel[1]=e.dataset.to2;sfx('tap');squadUi()});b.querySelectorAll('[data-fr]').forEach(e=>e.onclick=()=>{swSel[0]=e.dataset.fr;sfx('tap');squadUi()});
 if($('swG'))$('swG').onclick=()=>{const[f,t]=swSel;if(!doSwap(p,i,f,t))return;closeSheet();tune([392,523,659]);toast(uN(t),tr('dfSwOk',uN(f)));save();ui()}}
/* после третьего раунда один раз сами предлагаем замену */
const swapAsk=()=>{if(G&&G.sq&&phase==='prep'&&canSwap(P())&&!P().swSeen)squadSheet()};
