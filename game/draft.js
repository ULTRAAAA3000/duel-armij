/* ---------- Драфт: беру, дарю, сжигаю ----------
   Вся раздача выводится из seed, поэтому у обоих устройств она одна. Шаги: 0 герой, 1–4 тройки бойцов, 5 тайный козырь.
   Выбор шага: номер варианта, а для тройки пара [беру, дарю]. Сервер хранит только эти числа. */
const DSTEPS=6,DTIME=20;
/* сила бойца по пробным матчам ботов: тройки двух игроков собираются из соседей по силе */
const DPOW={archer:-.07,astra:-.11,banner:.11,bear:-.1,bell:-.01,berserk:-.04,bomber:.04,cannon:-.18,crab:.04,dancer:.13,drummer:.1,duel:-.01,firearch:-.18,gladi:-.09,halberd:.01,hammer:-.07,harpoon:-.13,harpy:.03,healer:.02,hedge:.1,herbal:.06,hexer:-.11,icekn:-.03,icemage:-.1,jarl:-.05,knight:.04,lantern:.12,leech:.06,mage:-.05,mammoth:-.07,monk:-.05,musher:.11,muskox:-.09,owl:.22,paladin:0,rider:.05,rocket:-.1,rogue:-.18,sapper:.15,seal:.02,shaman:-.12,shielder:.02,skier:.03,slinger:-.01,sniper:-.21,snowball:0,snowman:-.05,spear:.11,spirit:-.06,summoner:-.11,thief:.1,turtle:-.05,walrus:-.09,were:.15,windm:-.03,wolf:.1,xbow:-.08,yeti:.02,zapper:-.06};
const DROLE=[t=>U[t].row===0,t=>U[t].row===2,t=>U[t].row===0,t=>U[t].row>0],three=[0,1,2];
let dMemo=null;
/* {h:[трое, трое], tr:[шаг][игрок][трое], k:[трое, трое], sw:[двое, двое]} */
function draftOf(seed){if(dMemo&&dMemo.seed===seed)return dMemo;let n=0;const R=m=>hash(seed,5000+n++)%m,shuf=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=R(i+1),t=a[i];a[i]=a[j];a[j]=t}return a},used=new Set(['conq']);
 const near=(f,k)=>{const l=TYPES.filter(t=>!used.has(t)&&f(t)).sort((a,b)=>DPOW[a]-DPOW[b]),i=R(l.length-k+1),q=shuf(l.slice(i,i+k));q.forEach(t=>used.add(t));return q};
 /* из десяти делений шестёрки на две тройки берём одно из самых ровных */
 const split=q=>{const o=[];for(let i=1;i<6;i++)for(let j=i+1;j<6;j++){const a=[q[0],q[i],q[j]],b=q.filter(t=>!a.includes(t)),s=l=>l.reduce((x,t)=>x+DPOW[t],0);o.push([Math.abs(s(a)-s(b)),a,b])}o.sort((a,b)=>a[0]-b[0]);const w=o[R(3)];return R(2)?[w[1],w[2]]:[w[2],w[1]]};
 const h=shuf(HEROES);return dMemo={seed,h:[h.slice(0,3),h.slice(3,6)],tr:DROLE.map(f=>split(near(f,6))),k:split(near(()=>true,6)),sw:(q=>[[q[0],q[1]],[q[2],q[3]]])(near(()=>true,4))}}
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
