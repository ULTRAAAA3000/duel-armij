/* ---------- Драфт: беру, дарю, сжигаю ----------
   Вся раздача выводится из seed, поэтому у обоих устройств она одна. Шаги: 0 герой, 1–4 тройки бойцов, 5 тайный козырь.
   Выбор шага: номер варианта, а для тройки пара [беру, дарю]. Сервер хранит только эти числа. */
const DSTEPS=6,DTIME=20;
/* сила бойца по пробным матчам ботов: тройки двух игроков собираются из соседей по силе */
const DPOW={archer:-.03,astra:-.07,banner:.08,bear:-.05,bell:-.09,berserk:-.05,bomber:.1,cannon:-.11,crab:.07,dancer:.13,drummer:.05,duel:.03,firearch:-.17,gladi:-.01,halberd:.08,hammer:.1,harpoon:-.04,harpy:.04,healer:-.07,hedge:.12,herbal:.01,hexer:-.11,icekn:.02,icemage:-.08,jarl:-.01,knight:-.03,lantern:.09,leech:.02,mage:.03,mammoth:-.1,monk:.07,musher:-.03,muskox:.03,owl:.18,paladin:-.07,rider:.03,rocket:-.13,rogue:-.21,sapper:.11,seal:.04,shaman:-.16,shielder:.1,skier:-.01,slinger:.02,sniper:-.17,snowball:.04,snowman:.05,spear:.06,spirit:-.06,summoner:-.11,thief:.13,turtle:.06,walrus:-.03,were:-.01,windm:-.01,wolf:.08,xbow:-.09,yeti:-.07,zapper:-.08};
const DROLE=[t=>U[t].row===0,t=>U[t].row===2,t=>U[t].row===0,t=>U[t].row>0],three=[0,1,2];
/* доля побед героя при равных войсках, средняя по второму и шестому раунду */
const DHERO={guard:.45,chief:.61,illusion:.62,spy:.46,frost:.41,giant:.34,alchemist:.41,bard:.51,chrono:.64,emperor:.45,whaler:.53,oracle:.42,dawn:.52,miner:.52,hunter:.64,plague:.58,abbot:.73,dice:.36,cook:.57,raven:.44,smith:.6,thorn:.6,boar:.49,mason:.62,witch:.36,engineer:.43,necro:.4,storm:.51,druid:.62,vampire:.65,wind:.46,gunner:.4,beast:.51,yeti:.38,explorer:.41,captain:.44,shade:.54,keeper:.45,runes:.41,dragon:.42,mirror:.72,general:.53,tinker:.49,tide:.35,astro:.45,magnet:.5,banshee:.47,phoenix:.67};
let dMemo=null;
/* {h:[трое, трое], tr:[шаг][игрок][трое], k:[трое, трое], sw:[двое, двое]} */
function draftOf(seed){if(dMemo&&dMemo.seed===seed)return dMemo;let n=0;const R=m=>hash(seed,5000+n++)%m,shuf=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=R(i+1),t=a[i];a[i]=a[j];a[j]=t}return a},used=new Set(['conq']);
 const near=(f,k)=>{const l=TYPES.filter(t=>!used.has(t)&&f(t)).sort((a,b)=>DPOW[a]-DPOW[b]),i=R(l.length-k+1),q=shuf(l.slice(i,i+k));q.forEach(t=>used.add(t));return q};
 /* из десяти делений шестёрки на две тройки берём одно из самых ровных */
 const split=(q,W=DPOW)=>{const o=[];for(let i=1;i<6;i++)for(let j=i+1;j<6;j++){const a=[q[0],q[i],q[j]],b=q.filter(t=>!a.includes(t)),s=l=>l.reduce((x,t)=>x+(W[t]||0),0);o.push([Math.abs(s(a)-s(b)),a,b])}o.sort((a,b)=>a[0]-b[0]);const w=o[R(3)];return R(2)?[w[1],w[2]]:[w[2],w[1]]};
 /* герои тоже из соседей по силе: шестеро подряд из списка, поделённые поровну */
 const hs=[...HEROES].sort((a,b)=>(DHERO[a]||.5)-(DHERO[b]||.5)),h0=R(hs.length-5);return dMemo={seed,h:split(shuf(hs.slice(h0,h0+6)),DHERO),tr:DROLE.map(f=>split(near(f,6))),k:split(near(()=>true,6)),sw:(q=>[[q[0],q[1]],[q[2],q[3]]])(near(()=>true,4))}}
/* отряды по сделанным выборам: k откуда боец: t взял, g подарили, k козырь. Чего ещё не знаем, того в списке нет */
function draftSq(seed,P){const D=draftOf(seed),o=[[],[]];for(let s=1;s<5;s++){const a=P.map(p=>p[s]);if(!a[0]||!a[1])break;for(const i of[0,1])o[i].push({t:D.tr[s-1][i][a[i][0]],k:'t'},{t:D.tr[s-1][1-i][a[1-i][1]],k:'g'})}
 if(o[0].length===8)for(const i of[0,1])if(P[i][5]!=null)o[i].push({t:P[i][5]<0?null:D.k[i][P[i][5]],k:'k'});return o}
const draftHero=(seed,P,i)=>P[i][0]==null?null:draftOf(seed).h[i][P[i][0]];
/* построения, которые отряд l может собрать сам */
const DFORM={phalanx:l=>l.includes('shielder'),fury:l=>l.includes('berserk'),band:l=>l.includes('drummer'),anvil:l=>l.some(t=>DHIT.includes(t))&&l.some(t=>DANV.includes(t)),guardian:l=>l.some(t=>DCAST.includes(t))&&l.some(t=>TANKS.includes(t)),circle:l=>l.filter(t=>DMAG.includes(t)).length>1,wings:l=>l.filter(t=>DWING.includes(t)).length>1,shadow:l=>l.filter(t=>DSHAD.includes(t)).length>1,powder:l=>l.filter(t=>DPOWD.includes(t)).length>1,archwall:l=>l.filter(t=>SHOOT.includes(t)).length>1,volley:l=>l.filter(t=>RANGED.includes(t)).length>2};
const DHIT=['berserk','rogue','seal','spirit','duel','leech','dancer','jarl','were','halberd'],DANV=['knight','shielder','icekn','turtle','crab'],DCAST=['healer','mage','shaman','icemage','summoner','monk','zapper','hexer','herbal','windm','astra','bell'],DMAG=['mage','shaman','icemage','zapper','windm','astra'],DWING=['rider','seal','muskox','skier','wolf'],DSHAD=['rogue','thief','owl','harpy'],DPOWD=['bomber','sapper','cannon'];
const draftForms=l=>Object.keys(DFORM).filter(k=>DFORM[k](l)),draftNew=(l,t)=>{const a=draftForms(l);return draftForms([...l,t]).filter(k=>!a.includes(k))};
/* насколько отряд складывается: построения, крепкий ряд, разнообразие ролей и сила бойцов */
function draftVal(l){const c=k=>l.filter(t=>k.includes(t)).length;return 2*Math.min(c(TANKS),2)*(c(DCAST)?1:0)+(c(DMAG)>1?c(DMAG)*1.2:0)+c(DWING)*.8+Math.min(3,c(RANGED))+(c(DPOWD)>1?2:0)+(c(DANV)?c(DHIT)*1.1:0)+Math.min(3,l.filter(t=>U[t].row===0).length)*1.2+l.reduce((a,t)=>a+(DPOW[t]||0),0)*9}
/* выбор бота: лёгкий наугад, обычный берёт лучшее себе, сложный ещё и думает, что дарит */
function draftBot(seed,P,i,step,diff){const D=draftOf(seed),r=()=>Math.floor(Math.random()*3),sq=draftSq(seed,P).map(l=>l.map(q=>q.t).filter(Boolean));
 if(step===0)return r();const o=step===5?D.k[i]:D.tr[step-1][i],gain=(l,t)=>draftVal([...l,t])-draftVal(l);
 if(step===5)return diff==='easy'?r():[...three].sort((a,b)=>gain(sq[i],o[b])-gain(sq[i],o[a]))[0];
 if(diff==='easy'){const a=r();return[a,(a+1+Math.floor(Math.random()*2))%3]}
 if(diff!=='hard'){const a=[...three].sort((x,y)=>gain(sq[i],o[y])-gain(sq[i],o[x]))[0];return[a,(a+1+Math.floor(Math.random()*2))%3]}
 let b=null;for(const a of three)for(const g of three)if(a!==g){const v=gain(sq[i],o[a])-gain(sq[1-i],o[g]);if(!b||v>b[0])b=[v,a,g]}return[b[1],b[2]]}
/* одна замена после третьего раунда */
const canSwap=p=>G&&G.rule==='draft'&&G.round>3&&!p.swap;
function doSwap(p,i,from,to){if(!canSwap(p)||!draftOf(G.dseed).sw[i].includes(to)||!p.pool.includes(from)||from==='conq')return false;p.swap=[from,to];p.pool=p.pool.map(t=>t===from?to:t);p.shop=p.shop.map(t=>t===from?to:t);const q=G.sq&&G.sq[i].find(q=>q.t===from);if(q){q.t=to;q.k='s';q.see=0}return true}
function botSwap(p,i,diff){if(!canSwap(p)||diff==='easy')return;const l=p.pool.filter(t=>t!=='conq'),v=draftVal(l);let b=null;for(const to of draftOf(G.dseed).sw[i])for(const f of l){if(p.units.some(u=>u.type===f))continue;const q=draftVal(l.map(t=>t===f?to:t))-v;if(q>.5&&(!b||q>b[0]))b=[q,f,to]}if(b)doSwap(p,i,b[1],b[2])}
