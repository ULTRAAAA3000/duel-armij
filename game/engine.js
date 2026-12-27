/* Правила и бой. Без картинок, без текстов и без Math.sin/hypot: одинаковый ход боя на любых устройствах. */
const COLS=6,CW=22,CH=20,BENCH=6,CITMAX=2000,TICK=1/60,SIEGE=6,EMAX=100,ECOST=[0,35,100];
const rnd=n=>Math.random()*n,pick=a=>a[Math.floor(rnd(a.length))],clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const U={
knight:{cost:3,row:0,hp:330,atk:16,cd:1.1,rng:17,spd:26},
berserk:{cost:3,row:0,hp:255,atk:26,cd:1,rng:17,spd:34},
shielder:{cost:2,row:0,hp:345,atk:16,cd:1.1,rng:17,spd:24},
yeti:{cost:4,row:0,hp:460,atk:30,cd:1.4,rng:18,spd:24},
conq:{cost:5,row:0,hp:420,atk:30,cd:1.1,rng:17,spd:31},
seal:{cost:4,row:0,hp:330,atk:31,cd:1,rng:17,spd:36},
spirit:{cost:3,row:0,hp:215,atk:20,cd:1,rng:17,spd:33},
rogue:{cost:3,row:1,hp:175,atk:23,cd:.8,rng:17,spd:44},
rider:{cost:3,row:1,hp:425,atk:34,cd:1,rng:17,spd:52},
sapper:{cost:2,row:1,hp:385,atk:29,cd:1,rng:17,spd:36},
bomber:{cost:2,row:1,hp:330,atk:10,cd:1,rng:17,spd:62},
drummer:{cost:3,row:1,hp:260,atk:15,cd:1.1,rng:52,spd:24},
thief:{cost:2,row:1,hp:325,atk:32,cd:.8,rng:17,spd:44},
archer:{cost:2,row:2,hp:102,atk:10.4,cd:1,rng:80,spd:24},
mage:{cost:3,row:2,hp:120,atk:12.6,cd:1.3,rng:66,spd:22},
healer:{cost:2,row:2,hp:155,atk:11,cd:1.2,rng:64,spd:24},
harpoon:{cost:3,row:2,hp:175,atk:25,cd:1.6,rng:70,spd:23},
snowman:{cost:2,row:2,hp:135,atk:8.5,cd:1,rng:66,spd:23},
cannon:{cost:4,row:2,hp:138,atk:21,cd:2.6,rng:92,spd:16},
shaman:{cost:3,row:2,hp:175,atk:13,cd:1.2,rng:64,spd:23},
husky:{hid:1,cost:0,row:0,hp:105,atk:15,cd:.7,rng:17,spd:56},
penguin:{hid:1,cost:0,row:0,hp:120,atk:13,cd:.8,rng:16,spd:42},
ghost:{hid:1,cost:0,row:0,hp:170,atk:22,cd:.9,rng:17,spd:38},
golem:{hid:1,cost:0,row:0,hp:430,atk:27,cd:1.4,rng:18,spd:20}};
const TYPES=Object.keys(U).filter(k=>!U[k].hid),POOL=12;
const BL={
wall:{cost:2,hp:620},tower:{cost:4,hp:240,atk:21,cd:1.1,rng:74},trap:{cost:2,hp:1},decoy:{cost:1,hp:125},dome:{cost:3,hp:170},
fire:{cost:3,hp:180,rng:33},totem:{cost:3,hp:190,rng:40},catapult:{cost:4,hp:170,atk:52,cd:4},barracks:{cost:4,hp:220}};
const BTYPES=Object.keys(BL);
/* aim: радиус прицела для навыка и ультиматива, 0 значит без прицела; at: цвет обычного выстрела */
const HERO={
guard:{aim:[0,0],at:'#ffc83d'},witch:{aim:[17,30],at:'#ff8a2a'},chief:{aim:[0,0],at:'#e8492f'},engineer:{aim:[14,0],at:'#ffc83d',own:1},
illusion:{aim:[0,0],at:'#b58be8'},necro:{aim:[0,0],at:'#7cc54b'},spy:{aim:[0,0],at:'#d9e3e6'},storm:{aim:[0,0],at:'#6df0e6'},
frost:{aim:[16,38],at:'#bfeaff'},druid:{aim:[0,0],at:'#7cc54b'},giant:{aim:[18,0],at:'#93a0a8'},vampire:{aim:[0,0],at:'#a82b3a'},
alchemist:{aim:[19,34],at:'#b6e36b'},wind:{aim:[28,0],at:'#dff6ff'},bard:{aim:[0,0],at:'#ff9ec4'},gunner:{aim:[0,0],at:'#ffc83d'},
chrono:{aim:[0,0],at:'#35b5a5'},beast:{aim:[0,0],at:'#c08a3a'},emperor:{aim:[0,0],at:'#ffc83d'},yeti:{aim:[0,0],at:'#dff6ff'},
whaler:{aim:[0,0],at:'#d9e3e6'},explorer:{aim:[32,0],at:'#ff8a2a'},oracle:{aim:[12,0],at:'#7df5c0'},captain:{aim:[14,0],at:'#8fe8d8'}};
const HEROES=Object.keys(HERO);
const BOONS={rich:1,tax:1,atk:1,hp:1,cap:1,bcap:1,energy:1,hero:1,cit:1,crit:1,leech:1,shield:1,roll:1,spikes:1,siege:1,thorns:1,star:1},BOONK=Object.keys(BOONS);
/* прокачка: доля прибавки за уровень. power навыки, attack и speed выстрелы героя, energy энергия, armor цитадель, command войско */
const LVK={power:.05,attack:.14,speed:.07,energy:.05,armor:.04,command:.01};
const lvOf=(h,l)=>{const o={};STATS.forEach((k,i)=>o[k]=((l&&l[i])||0)*(FAV[h]===k?1.5:1)*LVK[k]);return o};
const DIFFS=['easy','norm','hard'];
const MULT=[0,1,1.85,3.42],mult=s=>MULT[s],bmul=r=>1+.13*(r-1),smul=r=>1+.24*(r-1);
/* один и тот же матч у обоих игроков: состав бойцов и погода берутся из seed */
function hash(a,b){let t=Math.imul((a|0)^0x9E3779B9,0x85EBCA6B)+Math.imul((b|0)+0x3C6EF372,0xC2B2AE35)|0;t^=t>>>15;t=Math.imul(t,0x2C1B3C6D);t^=t>>>12;t=Math.imul(t,0x297A2D39);t^=t>>>15;return t>>>0}
function poolOf(seed){const front=TYPES.filter(t=>U[t].row===0),back=TYPES.filter(t=>U[t].row===2),o=l=>[...l].sort((a,b)=>hash(seed,TYPES.indexOf(a)+7)-hash(seed,TYPES.indexOf(b)+7)),must=['conq',...o(front.filter(t=>t!=='conq')).slice(0,3),...o(back).slice(0,3)];return[...must,...o(TYPES.filter(t=>!must.includes(t))).slice(0,POOL-must.length)].sort((a,b)=>TYPES.indexOf(a)-TYPES.indexOf(b))}

/* ---------- Подготовка ---------- */
let G=null,B=null,uid=1;
const newP=(h,name,lv)=>({lv:lv||LV0(),hp:CITMAX,gold:0,hero:h,name,units:[],blds:[],shop:[],last:[],disc:0,boons:[],offer:null,free:0,out:[],order:'charge'});
const has=(p,b)=>p.boons.filter(x=>x===b).length;
const foeP=p=>G.p[0]===p?G.p[1]:G.p[0],lost=p=>foeP(p).out,OUTMAX=3;
/* клетка доступна: своя и не захвачена врагом, либо захваченная мной в его первом ряду (r=-1) */
const ownCell=(p,r,c)=>r===-1?p.out.includes(c):r>=0&&r<3&&!(r===0&&lost(p).includes(c));
const cap=p=>Math.min(8,2+G.round)+has(p,'cap'),bcap=p=>Math.min(5,1+Math.ceil(G.round/2))+has(p,'bcap');
const deal=p=>{p.shop=[0,1,2,3,4].map(()=>{const t=pick(G.pool);return t==='conq'&&(G.round<2||Math.random()<.45)?pick(G.pool.filter(x=>x!=='conq')):t})};
const income=()=>6+Math.min(5,G.round);
function pay(p,extra=0){
 p.gold+=(G.round===1?11:income())+extra+2*has(p,'tax')+(p.hero==='explorer'?1:0);
 p.disc=p.blds.some(b=>b.type==='barracks'&&b.hp>0)?2:0;p.free=2*has(p,'roll');
 p.offer=G.round%2===0&&G.round<=8?BOONK.filter(b=>!(has(p,b)&&['cap','bcap','roll'].includes(b))&&!(b==='cit'&&p.hp>CITMAX*.85)).sort(()=>Math.random()-.5).slice(0,3):null;
 deal(p)}
function takeBoon(p,b){if(!p.offer||!p.offer.includes(b))return false;p.offer=null;p.boons.push(b);if(b==='rich')p.gold+=7;if(b==='tax')p.gold+=2;if(b==='cit')p.hp=Math.min(CITMAX,p.hp+400);if(b==='roll')p.free+=2;if(b==='star'){const u=p.units.filter(u=>u.star===1).sort((a,b)=>(b.f?1:0)-(a.f?1:0)||U[b.type].cost-U[a.type].cost)[0];if(u){u.star=2;merge(p)}else p.gold+=5}return true}
function reroll(p){if(p.free>0)p.free--;else if(p.gold>=1)p.gold--;else return false;deal(p);return true}
const field=p=>p.units.filter(u=>u.f),bench=p=>p.units.filter(u=>!u.f);
const atF=(p,r,c)=>p.units.find(u=>u.f&&u.r===r&&u.c===c)||p.blds.find(b=>b.r===r&&b.c===c),atB=(p,c)=>p.units.find(u=>!u.f&&u.c===c);
const cellBy=(p,rows,cs=[2,3,1,4,0,5])=>{for(const r of rows)for(const c of cs)if(ownCell(p,r,c)&&!atF(p,r,c))return{r,c};return null};
const freeCell=(p,t,out)=>cellBy(p,[out?[-1,0,1,2]:[0,1,2],[1,0,2],[2,1,0]][U[t].row]);
/* враг захватил клетку: кто на ней стоял, уходит на другую */
function evict(p){for(const u of[...p.units.filter(u=>u.f),...p.blds])if(!ownCell(p,u.r,u.c)){const b=!!BL[u.type];u.r=-9;const q=b?cellBy(p,BROW[u.type]):freeCell(p,u.type);if(q)Object.assign(u,q);else if(b)p.blds=p.blds.filter(v=>v!==u);else{u.f=false;u.r=0;u.c=-1;for(let c=0;c<BENCH;c++)if(!atB(p,c)){u.c=c;break}if(u.c<0)sell(p,u)}}}
function place(p,u){
 if(field(p).length<cap(p)){const q=freeCell(p,u.type);if(q){Object.assign(u,{f:true},q);return true}}
 for(let c=0;c<BENCH;c++)if(!atB(p,c)){Object.assign(u,{f:false,r:0,c});return true}
 return false}
/* поставить новичка в выбранную клетку q; кто там стоял, отходит в сторону. Возвращает причину отказа или null */
function placeAt(p,u,q){
 const o=q.f?atF(p,q.r,q.c):atB(p,q.c),seat=()=>{for(let c=0;c<BENCH;c++)if(!atB(p,c))return c;return-1};
 if(!q.f){const c=o?seat():q.c;if(c<0)return'full';Object.assign(u,{f:false,r:0,c});return null}
 if(!ownCell(p,q.r,q.c))return'lost';if(o&&BL[o.type])return'busy';
 if(o){const n=field(p).length<cap(p)&&freeCell(p,o.type),c=seat();if(n)Object.assign(o,n);else if(c>=0)Object.assign(o,{f:false,r:0,c});else return'full'}
 else if(field(p).length>=cap(p))return'cap';
 Object.assign(u,{f:true,r:q.r,c:q.c});return null}
function merge(p){let up=null;for(;;){let hit=null;for(const t of TYPES)for(const s of[1,2]){const g=p.units.filter(u=>u.type===t&&u.star===s);if(g.length>=3){hit=g;break}}
 if(!hit)return up;hit.sort((a,b)=>(b.f?1:0)-(a.f?1:0));const k=hit[0];p.units=p.units.filter(u=>u!==hit[1]&&u!==hit[2]);k.star++;up=k}}
const ucost=(p,t)=>Math.max(1,U[t].cost-(p.disc>0?1:0));
function buy(p,i,at){
 const t=p.shop[i];if(!t)return null;const c=ucost(p,t);if(p.gold<c)return'gold';
 const u={id:uid++,type:t,star:1,f:false,r:0,c:-1,paid:c};
 const third=p.units.filter(v=>v.type===t&&v.star===1).length>=2;
 if(at&&!third){const e=placeAt(p,u,at);if(e)return e}else if(!place(p,u)&&!third)return'full';
 p.units.push(u);p.gold-=c;if(p.disc>0)p.disc--;p.shop[i]=null;const up=merge(p);return{u:up||u,up}}
const price=u=>u.star===1?(u.paid||U[u.type].cost):U[u.type].cost*(u.star===2?3:9)-u.star+1;
function sell(p,u){p.gold+=price(u);p.units=p.units.filter(v=>v!==u)}
const BROW={wall:[0,1,2],tower:[1,2,0],trap:[0,1,2],decoy:[0,1,2],dome:[1,2,0],fire:[1,2,0],totem:[0,1,2],catapult:[2,1,0],barracks:[2,1,0]};
const BCOL={wall:[2,3,1,4,0,5],tower:[1,4,2,3,0,5],trap:[1,4,2,3,0,5],decoy:[1,4,0,5,2,3],dome:[2,3,1,4,0,5],fire:[2,3,1,4,0,5],totem:[1,4,2,3,0,5],catapult:[0,5,1,4,2,3],barracks:[5,0,4,1,3,2]};
function build(p,t,at){
 if(p.gold<BL[t].cost)return'gold';if(p.blds.length>=bcap(p))return'cap';if(t==='barracks'&&p.blds.some(b=>b.type===t))return'one';
 if(at){if(!at.f||at.r<0)return'field';if(!ownCell(p,at.r,at.c))return'lost';if(atF(p,at.r,at.c))return'taken'}
 const q=at||cellBy(p,BROW[t],BCOL[t]);if(!q)return'room';
 const b={id:uid++,type:t,hp:1,r:q.r,c:q.c,nw:G.round};if(t==='decoy')b.as=pick(G.pool);
 p.blds.push(b);p.gold-=BL[t].cost;if(t==='barracks')p.disc=2;return{b}}
const fixCost=b=>b.hp>=.995?0:Math.max(1,Math.ceil(BL[b.type].cost*(1-b.hp)*.5));
const scrap=b=>b.nw===G.round?BL[b.type].cost:b.hp<=0?0:Math.floor(BL[b.type].cost*b.hp/2);
function fix(p,b){const c=fixCost(b);if(p.gold<c)return false;p.gold-=c;b.hp=1;return true}
function raze(p,b){p.gold+=scrap(b);p.blds=p.blds.filter(v=>v!==b);if(b.type==='barracks')p.disc=0}
function fill(p){let n=0;for(const u of bench(p).sort((a,b)=>b.star-a.star)){if(field(p).length>=cap(p))break;const q=freeCell(p,u.type);if(q){Object.assign(u,{f:true},q);n++}}return n}
const armyOf=p=>({hero:p.hero,lv:p.lv,boons:p.boons,order:p.order,units:field(p).map(u=>({type:u.type,star:u.star,r:u.r,c:u.c})),blds:p.blds.filter(b=>b.hp>0).map(b=>({id:b.id,type:b.type,hp:b.hp,r:b.r,c:b.c,as:b.as}))});
/* что враг увидит в следующем раунде: обманка выглядит бойцом, ловушки не видно */
const scoutOf=a=>[...a.units,...a.blds.map(b=>b.type==='decoy'?{type:b.as,star:1,r:b.r,c:b.c,fake:1}:{type:b.type,b:1,r:b.r,c:b.c,fake:b.type==='trap'?1:0})];

/* ---------- Бот ---------- */
/* уровни героя бота: доля от вложенного игроком, раскиданная случайно */
function botLv(mine,diff){const l=LV0();let n=Math.round(mine.reduce((a,b)=>a+b,0)*{easy:0,norm:.3,hard:.7}[diff]);while(n>0){const i=Math.floor(rnd(6));if(l[i]<STATMAX){l[i]++;n--}}return l}
function botPrep(p,smart){
 if(p.offer)takeBoon(p,smart?[...p.offer].sort((a,b)=>'star cap atk hp leech crit tax shield energy rich siege hero thorns bcap cit roll spikes'.indexOf(a)-'star cap atk hp leech crit tax shield energy rich siege hero thorns bcap cit roll spikes'.indexOf(b))[0]:pick(p.offer));
 const val=t=>{const same=p.units.filter(u=>u.type===t),n1=same.filter(u=>u.star===1).length,front=p.units.filter(u=>U[u.type].row===0).length,all=p.units.length;
  let v=1+same.length*1.2+(n1===2?5:0);if(front<all*.4&&U[t].row===0)v+=3;if((t==='healer'||t==='drummer')&&(same.length>1||all<3))v-=3;if(t==='sapper'&&(same.length||!p.foeB))v-=2;return v};
 for(const b of p.blds)if(b.hp<.6&&fixCost(b)<=p.gold-3)fix(p,b);
 const want=p.plan||(p.plan=smart?pick([['wall','tower','decoy','trap','fire'],['tower','wall','totem','trap','dome'],['barracks','wall','tower','decoy','trap'],['trap','catapult','wall','tower','dome'],['decoy','totem','fire','tower','catapult']]):[0,1,2,3].map(()=>pick(BTYPES)));
 const spread=()=>pick([0,1,2].flatMap(r=>[0,1,2,3,4,5].map(c=>({r,c}))).filter(q=>ownCell(p,q.r,q.c)&&!atF(p,q.r,q.c)));
 const buildOne=()=>{const have=p.blds.map(b=>b.type),w=[...want];for(const h of have){const i=w.indexOf(h);if(i>=0)w.splice(i,1)}
  if(!w.length||p.blds.length>=bcap(p)||p.gold<BL[w[0]].cost+(G.round===1?5:4))return false;
  const r=build(p,w[0]);if(!r.b)return false;if(!smart)Object.assign(r.b,spread());return true};
 buildOne();
 let rolls=smart?6:1;
 for(let k=0;k<50;k++){
  const need=p.units.length<cap(p),o=p.shop.map((t,i)=>t?{i,t,v:smart?val(t):rnd(5)}:null).filter(x=>x&&ucost(p,x.t)<=p.gold).sort((a,b)=>b.v-a.v);
  if(o[0]&&(need||o[0].v>=2.2)){const r=buy(p,o[0].i);if(r==='full'){const w=bench(p).filter(u=>u.star===1).sort((a,b)=>val(a.type)-val(b.type))[0];if(!w)break;sell(p,w)}continue}
  if(!need&&buildOne())continue;
  if(rolls-->0&&(p.gold>=4||p.free>0)){reroll(p);continue}break}
 const pow=u=>U[u.type].cost*mult(u.star);p.units.forEach(u=>u.f=false);
 if(smart){for(const b of p.blds)b.r=-9;for(const b of p.blds)Object.assign(b,cellBy(p,BROW[b.type],rnd(1)<.5?BCOL[b.type]:BCOL[b.type].map(c=>5-c))||{});p.blds=p.blds.filter(b=>b.r>=0)}
 p.order=smart?(p.units.some(u=>u.type==='sapper'||u.type==='bomber')&&rnd(1)<.4?'siege':p.units.filter(u=>U[u.type].row===2).length>=p.units.length*.5&&rnd(1)<.6?'hold':pick(['charge','charge','hunt'])):'charge';
 const all=[...p.units].sort((a,b)=>pow(b)-pow(a)),best=[];
 for(const u of all)if(best.length<cap(p)&&!(u.type==='healer'&&best.filter(v=>v.type==='healer').length>=2&&all.length>cap(p)))best.push(u);
 for(const u of best){const q=smart?freeCell(p,u.type,1):spread();if(q)Object.assign(u,{f:true},q)}
 let c=0;for(const u of bench(p)){if(c<BENCH)u.c=c++;else sell(p,u)}
 if(smart)polish(p)}
/* умный бот пробует перестановки и оставляет те, где больше построений */
function polish(p){const sc=()=>formations(armyOf(p)).reduce((a,f)=>a+f.on.length,0);let best=sc();const F=field(p);if(F.length<2)return;for(let i=0;i<40;i++){const a=pick(F),b=pick(F.filter(v=>v!==a));if(Math.abs(U[a.type].row-U[b.type].row)>1)continue;const sw=()=>{const r=a.r,c=a.c;a.r=b.r;a.c=b.c;b.r=r;b.c=c};sw();const n=sc();if(n>best)best=n;else sw()}}

/* ---------- Построения ----------
   Каждое смотрит на расстановку и возвращает список тех, кто получает бонус. m: множители бойца или постройки. */
const RANGED=['archer','mage','healer','harpoon','snowman','cannon','shaman'],TANKS=['knight','shielder','yeti','conq'],SHOOT=['archer','harpoon','snowman','cannon'];
const FORM={
phalanx:{m:{hp:1.25},f:x=>x.pairs(['shielder'])},
archwall:{m:{atk:1.25,rng:14},f:x=>x.u.filter(u=>SHOOT.includes(u.type)&&x.b.some(b=>b.type==='wall'&&b.c===u.c&&b.r<u.r))},
guardian:{m:{dr:.8},f:x=>x.u.filter(u=>['healer','mage','shaman'].includes(u.type)&&x.has(TANKS,u.r-1,u.c))},
fury:{m:{as:1.18},f:x=>x.pairs(['berserk'])},
wings:{m:{atk:1.22,spd:1.15},f:x=>x.u.filter(u=>['rider','seal'].includes(u.type)&&(u.c===0||u.c===5))},
shadow:{m:{atk:1.28},f:x=>x.u.filter(u=>['rogue','thief'].includes(u.type)&&!x.near(u).length)},
circle:{m:{atk:1.2,as:1.1},f:x=>x.pairs(['mage','shaman'])},
volley:{m:{as:1.16},f:x=>x.lines(u=>RANGED.includes(u.type),3)},
shieldwall:{m:{sh:.14},f:x=>x.all.filter(v=>v.r===0).length>=5?x.u.filter(u=>u.r===0):[]},
band:{m:{atk:1.12},f:x=>x.u.filter(u=>u.type==='drummer'&&x.near(u).filter(v=>!v.bld).length>=3).flatMap(d=>[d,...x.near(d).filter(v=>!v.bld)])},
garrison:{m:{atk:1.25,as:1.15},f:x=>x.b.filter(b=>['tower','catapult'].includes(b.type)&&x.near(b).filter(v=>!v.bld).length>=2)},
campfire:{m:{hp:1.12},f:x=>x.b.filter(b=>b.type==='fire').flatMap(b=>{const n=x.near(b,1).filter(v=>!v.bld);return n.length>=3?n:[]})},
powder:{m:{pow:1.35,atk:1.15},f:x=>x.u.filter(u=>['bomber','sapper','cannon'].includes(u.type)&&x.near(u).some(v=>['bomber','sapper','cannon','catapult'].includes(v.type)))},
anvil:{m:{atk:1.2},f:x=>x.u.filter(u=>['berserk','rogue','seal','spirit'].includes(u.type)&&x.has(['knight','shielder'],u.r-1,u.c))},
wedge:{m:{atk:1.15,spd:1.1},f:x=>x.u.filter(u=>u.r<2&&U[u.type].row<2&&x.at(u.r+1,u.c-1)&&x.at(u.r+1,u.c+1)&&!x.at(u.r,u.c-1)&&!x.at(u.r,u.c+1)).flatMap(u=>[u,x.at(u.r+1,u.c-1),x.at(u.r+1,u.c+1)])},
legion:{m:{hp:1.15,atk:1.08},f:x=>x.u.filter(u=>x.u.filter(v=>v.type===u.type).length>=3)},
motley:{m:{hp:1.08,atk:1.08},f:x=>new Set(x.u.map(u=>u.type)).size>=6?x.u:[]},
beachhead:{m:{hp:1.2,atk:1.15},f:x=>x.u.filter(u=>u.r===-1)}};
const FORMS=Object.keys(FORM);
function formations(a){
 const u=a.units,b=a.blds.map(v=>({...v,src:v,bld:1})),all=[...u,...b],at=(r,c)=>all.find(v=>v.r===r&&v.c===c&&v.type!=='trap'),near=(v,d)=>all.filter(w=>w!==v&&w.type!=='trap'&&(Math.abs(w.r-v.r)+Math.abs(w.c-v.c)===1||d&&Math.abs(w.r-v.r)<=1&&Math.abs(w.c-v.c)<=1));
 const x={u,b,all,at,near,has:(ts,r,c)=>{const v=at(r,c);return!!v&&ts.includes(v.type)},pairs:ts=>u.filter(v=>ts.includes(v.type)&&near(v).some(w=>ts.includes(w.type))),
  lines:(f,n)=>{const o=[];for(let r=0;r<3;r++){let run=[];for(let c=0;c<=COLS;c++){const v=c<COLS&&u.find(w=>w.r===r&&w.c===c);if(v&&f(v))run.push(v);else{if(run.length>=n)o.push(...run);run=[]}}}return o}};
 const out=[];for(const k of FORMS){const on=[...new Set(FORM[k].f(x))];if(on.length)out.push({k,on:on.map(v=>v.src||v)})}return out}
const ORDERS=['charge','hold','siege','hunt'];

/* характеристики для подсказки: те же множители, что и в ent и makeBattle. p нет: чужой боец, его бонусы неизвестны */
function statOf(p,type,star=1,fs=[]){
 const bld=!U[type],d=U[type]||BL[type],n=k=>p?has(p,k):0,h=p&&p.hero,cm=1+(p?lvOf(h,p.lv).command:0),m=bld?bmul(G.round):mult(star),f=k=>fs.reduce((a,x)=>a*(FORM[x].m[k]||1),1);
 const o={m,hp:d.hp*m*(bld?1+.2*n('bcap')+(h==='engineer'?.2:0):(1+.15*n('hp'))*cm)*f('hp'),atk:(d.atk||0)*m*(bld?(h==='gunner'?1.25:1):(1+.12*n('atk'))*cm)*f('atk'),rate:f('as')*(!bld&&h==='bard'?1.08:1)/(d.cd||1),rng:(d.rng||0)+fs.reduce((a,x)=>a+(FORM[x].m.rng||0),0),spd:(d.spd||0)*f('spd')*(h==='beast'?1.2:1)};
 if(p&&!bld&&p.order==='charge'){o.atk*=1.09;o.spd*=1.15}
 if(type==='bomber')o.blast=250*m*f('pow');if(type==='healer')o.heal=26*m/2.5;if(type==='trap')o.blast=85*m*(1+n('spikes'));if(type==='dome')o.shield=65*m;if(type==='fire')o.regen=3;if(type==='catapult')o.atk*=1.5;
 return o}

/* ---------- Бой ---------- */
const FXV={burst(){},say(){},ring(){},snd(){},bolt(){},shake(){},beam(){},act(){},hero(){}}; /* картинка подменяет эти функции */
const rr=()=>{B.rs=(B.rs+0x6D2B79F5)|0;let t=Math.imul(B.rs^B.rs>>>15,1|B.rs);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const cell=(side,r,c)=>r===-1?cell(1-side,0,c):({x:6+c*CW+CW/2,y:side?81-r*CH:111+r*CH});
const CITY=[163,29],sq=(x,y)=>Math.sqrt(x*x+y*y),dist=(a,b)=>sq(a.x-b.x,a.y-b.y);
let eid=1;
function ent(type,side,x,y,m,o){const d=U[type]||BL[type],bld=!U[type],bo=B.bo[side],hm=bld?1+.2*(bo.bcap||0)+(B.hero[side]==='engineer'?.2:0):(1+.15*(bo.hp||0))*(1+B.lv[side].command),am=bld?(B.hero[side]==='gunner'?1.25:1):(1+.12*(bo.atk||0))*(1+B.lv[side].command);
 return Object.assign({e:eid++,type,side,x,y,m,hp:d.hp*m*hm,max:d.hp*m*hm,atk:(d.atk||0)*m*am,rng:d.rng||0,spd:d.spd||0,cd:d.cd||1,bld,t:rr()*.4,ab:type==='mage'?2.2:type==='knight'?1.2:1.5,n:0,sh:0,face:1,hit:0,sw:0,walk:rr()*6,dead:0,taunt:0,tg:null,think:0,jump:0,lx:0,ly:0,leap:0,z:0,stun:0,chill:0,burn:0,mk:0,star:1,life:0,charm:0,god:0,drum:0,as:1,dr:1,pow:1},o)}
const two=v=>[v,v];
function makeBattle(a,round,seed,cit){
 eid=1;const bo=a.map(q=>{const o={};for(const b of q.boons||[])o[b]=(o[b]||0)+1;return o});
 B={lv:a.map(q=>lvOf(q.hero,q.lv)),t:0,tick:0,rs:seed|0,round,hero:a.map(q=>q.hero),bo,u:[],shots:[],zones:[],en:a.map(q=>q.hero==='oracle'?50:25),used:[0,0],ht:[.8,.9],hsw:[0,0],kills:[0,0],citgod:two(0),rage:two(0),rally:two(0),vamp:two(0),slow:two(0),haste:two(0),mark:two(0),mute:two(0),over:two(0),aur:two(0),cit:[...cit],cit0:[...cit],chit:two(0),fell:[[],[]],back:two(0),siege:0,win:null,jobs:[]};
 B.ord=a.map(q=>q.order||'charge');B.forms=a.map(formations);B.loot=[0,0];B.grab=[0,0];B.taken=a.map(q=>q.blds.filter(b=>b.r===0).map(b=>b.c));
 const buff=(e,s,src)=>{for(const f of B.forms[s])if(f.on.includes(src)){const m=FORM[f.k].m;if(m.hp){e.hp*=m.hp;e.max*=m.hp}for(const k of['atk','spd','as','pow','dr'])if(m[k])e[k]*=m[k];if(m.rng)e.rng+=m.rng;if(m.sh)e.sh+=e.max*m.sh}};
 for(const s of[0,1]){
  for(const u of a[s].units){const q=cell(s,u.r,u.c),e=ent(u.type,s,q.x,q.y,mult(u.star),{star:u.star,jump:u.type==='rogue'?.35:u.type==='rider'?.2:0,ch:u.type==='rider'||u.type==='harpoon'?1:0});
   if(bo[s].shield)e.sh+=e.max*.12*bo[s].shield;if(B.hero[s]==='guard'&&u.r===0)e.sh+=e.max*.14;buff(e,s,u);if(B.hero[s]==='beast')e.spd*=1.2;if(B.ord[s]==='charge'){e.spd*=1.15;e.atk*=1.09}B.u.push(e)}
  for(const b of a[s].blds){const q=cell(s,b.r,b.c),e=ent(b.type,s,q.x,q.y,bmul(round),{bid:b.id,as:b.as,t:b.type==='catapult'?2:.5});e.hp=e.max*b.hp;buff(e,s,b);B.u.push(e)}
  for(const d of B.u)if(d.side===s&&d.type==='dome')for(const v of B.u)if(v.side===s&&v!==d&&v.type!=='trap'&&dist(d,v)<33)v.sh+=65*bmul(round);
  if(B.hero[s]==='emperor')summon('penguin',s,72,s?64:128,.8+.24*round)}
 return B}
const alive=s=>B.u.filter(u=>u.side===s&&u.hp>0&&!u.bld),blds=s=>B.u.filter(u=>u.side===s&&u.hp>0&&u.bld&&u.type!=='trap');
const cen=(u,s)=>({x:clamp(u.x,46,98),y:CITY[s],cit:1,side:s,hp:1});
const gain=(s,v)=>{B.en[s]=Math.min(EMAX,B.en[s]+v)};
function hurt(v,d,src,big){
 if(v.cit){if(B.citgod[v.side]>0)return;if(B.hero[v.side]==='giant')d*=.82;d*=1-B.lv[v.side].armor;d*=(1+.4*(B.bo[1-v.side].siege||0))*(B.ord[1-v.side]==='siege'?1.4:1);B.cit[v.side]=Math.max(0,B.cit[v.side]-d);B.chit[v.side]=.12;FXV.say(v.x,v.y,Math.round(d),'#ffc83d');FXV.burst(v.x,v.y,['#fff','#a9cfe6'],3);return}
 if(v.hp<=0||v.god>0)return;const foe=1-v.side;d*=(.9+rr()*.2)*v.dr;if(!v.bld&&B.ord[v.side]==='hold'&&B.t<6)d*=.97;if(v.bld&&B.ord[foe]==='siege')d*=1.35;if(!v.bld&&B.ord[foe]==='hunt')d*=1.05;
 if(src&&!src.bld){const f=src.side;if(B.bo[f].crit&&rr()<.12*B.bo[f].crit){d*=2;big=true}if(B.rally[f]>0)d*=1.2;if(B.hero[f]==='chief')d*=1.04+Math.min(.4,B.kills[f]*.035);if(B.aur[f]>0)d*=1.3}
 if(!v.bld){if(B.mark[v.side]>0||v.mk>0)d*=1.4;if(v.pois&&B.hero[foe]==='alchemist')d*=1.15;if(B.hero[foe]==='yeti'&&(foe?v.y<92:v.y>100))d*=1.15;if(src&&B.hero[v.side]==='illusion'&&rr()<.13){FXV.say(v.x,v.y,'~','#b58be8');return}}
 if(src&&src.hp>0&&!src.bld){const k=(B.vamp[src.side]>0?.85:0)+(B.hero[src.side]==='vampire'?.1:0)+.1*(B.bo[src.side].leech||0);if(k)src.hp=Math.min(src.max,src.hp+d*k);
  if(B.bo[v.side].thorns&&src.rng<30&&!v.bld)src.hp=Math.max(1,src.hp-d*.25*B.bo[v.side].thorns)}
 if(v.sh>0){const a=Math.min(v.sh,d);v.sh-=a;d-=a}
 v.hp-=d;v.hit=.12;if(src&&src.type==='seal'&&!v.bld&&v.hp>0&&v.hp<v.max*.2)v.hp=0;if(d>=1)FXV.say(v.x,v.y,Math.round(d),big?'#ffc83d':'#fff',big);
 if(v.hp<=0){v.hp=0;v.dead=.001;FXV.burst(v.x,v.y,v.bld?['#a9cfe6','#6fa3c7','#fff']:['#fff','#1c1420',v.side?'#e8492f':'#3f86ee'],v.bld?18:12);FXV.snd('die');
  if(!v.bld){B.kills[foe]++;gain(foe,U[v.type].hid?2:B.hero[foe]==='necro'?10:6);
   if(v.type==='bomber'&&!v.done)blow(v);
   if(src&&src.type==='thief'&&B.loot[src.side]<3){B.loot[src.side]++;FXV.say(src.x,src.y,'+1','#ffc83d',true)}
   if(v.type==='conq'&&!v.ill&&!v.charm&&(v.side?v.y>94:v.y<90)){B.grab[v.side]+=v.star;FXV.ring(v.x,v.y,16,'#ffc83d');FXV.snd('cast')}
   if(v.type==='spirit'&&!v.ill&&!v.up)for(const i of[-1,1])summon('ghost',v.side,v.x+i*9,v.y,v.m*.5,{star:1,ill:1,life:9});
   if(!v.ill&&!U[v.type].hid){const w=B.u.find(w=>w.type==='shaman'&&w.side===v.side&&w.hp>0&&!w.rez&&w!==v);if(w&&v.type!=='bomber'&&v.type!=='conq'){w.rez=1;w.sw=1;const c=summon(v.type,v.side,v.x,v.y,v.m,{star:v.star,up:1});c.hp=c.max*.4}}
   if(!v.ill&&!v.up&&!U[v.type].hid&&!v.charm){B.fell[v.side].push(v);if(B.hero[v.side]==='captain'&&!B.back[v.side]){B.back[v.side]=1;const c=summon('ghost',v.side,v.x,v.y,.8+.24*B.round,{ill:1,life:8});c.t=.3}}}}}
function blow(v){v.done=1;boom(v.x,v.y,24,250*v.m*(v.pow||1),v.side,1.6);FXV.shake()}
const FIRE=['#fff3b0','#ffc83d','#ff8a2a','#e8492f'],ICE=['#fff','#bfeaff','#7cc8ee'];
const inR=(x,y,r,s)=>B.u.filter(v=>v.side===s&&v.hp>0&&v.type!=='trap'&&sq(v.x-x,v.y-y)<=r);
function boom(x,y,r,d,side,kb=1,c=FIRE){for(const v of inR(x,y,r,1-side))hurt(v,d*(v.bld?kb:1),null,true);FXV.burst(x,y,c,Math.round(r*1.4),r*4);FXV.ring(x,y,r,c[1]);FXV.snd('boom')}
function summon(type,s,x,y,m,o){const e=ent(type,s,clamp(x,11,133),clamp(y,37,155),m,o);B.u.push(e);FXV.ring(x,y,12,'#ffc83d');FXV.burst(x,y,['#fff','#ffc83d'],10);return e}
const push=(v,dy,st)=>{v.y=clamp(v.y+dy,37,155);v.stun=Math.max(v.stun,st);v.leap=0;v.z=0;FXV.burst(v.x,v.y,ICE,6)};
const heal=(u,q)=>{q=Math.min(u.max-u.hp,q);if(q<1)return;u.hp+=q;FXV.say(u.x,u.y,'+'+Math.round(q),'#5fce4e');FXV.burst(u.x,u.y,['#8cf07a','#e9ffd8'],7,22)};
const frz=(v,t)=>{if(v.god>0)return;v.stun=Math.max(v.stun,t);v.ice=1};
const can=(s,k)=>B&&B.win===null&&B.en[s]>=ECOST[k];
/* навык (k=1) или ультиматив (k=2) героя стороны s */
function act(s,k,x,y){
 if(!can(s,k))return false;const h=B.hero[s],w1=1+B.lv[s].power,p=smul(B.round)*w1,me=alive(s),en=alive(1-s),front=s?74:118,f=s?1:-1,e=1-s;
 const top=l=>[...l].sort((a,b)=>b.max*b.atk-a.max*a.atk),weak=l=>[...l].sort((a,b)=>a.hp/a.max-b.hp/b.max),tw=(.8+.24*B.round)*w1;
 if(x===undefined||x===null||x<0){const c=cluster(s);x=c?c.x:72;y=c?c.y:s?120:72;if(HERO[h].own)y=s?60:132}
 const u1=k===1;
 if(u1&&(h==='necro'&&!B.fell[s].length||['illusion','guard','druid','chrono'].includes(h)&&!me.length||['spy','bard','vampire','whaler','storm'].includes(h)&&!en.length))return false;
 B.en[s]-=ECOST[k];B.used[s]++;B.hsw[s]=u1?.6:1;FXV.act(s,k);FXV.snd(u1?'skill':'cast');
 switch(h){
 case'guard':if(u1)for(const u of weak(me).slice(0,3)){u.sh+=48*p;FXV.ring(u.x,u.y,11,'#8fd8ff')}else{for(const u of me){u.sh+=36*p;FXV.ring(u.x,u.y,11,'#8fd8ff')}B.citgod[s]=6*w1}break;
 case'witch':if(u1)boom(x,y,17,54*p,s,1.3);else for(let i=0;i<5;i++)B.jobs.push({t:B.t+i*.28,k:'meteor',s,x:x+(rr()-.5)*30,y:y+(rr()-.5)*26,d:56*p});break;
 case'chief':B.rally[s]=(u1?5:9)*w1;if(!u1)B.rage[s]=9*w1;for(const u of me)u.sh+=(u1?10:26)*p;for(const u of me)FXV.burst(u.x,u.y,['#ff5a3a','#ffc83d'],6);break;
 case'engineer':if(u1)summon('tower',s,x,y,bmul(B.round),{temp:1,life:11});else{for(const b of blds(s)){b.hp=b.max;FXV.burst(b.x,b.y,['#8cf07a','#ffc83d'],8)}B.over[s]=9*w1;for(const i of[-1,1])summon('tower',s,72+i*24,s?52:140,bmul(B.round)*1.6,{temp:1})}break;
 case'illusion':for(const u of top(me.filter(q=>!q.ill)).slice(0,u1?1:3)){const c=summon(u.type,s,u.x+(u.x>72?-11:11),u.y-f*5,u.m,{star:u.star,ill:1,life:9});c.hp=c.max*=.45*w1;c.atk*=.65}break;
 case'necro':for(const u of B.fell[s].splice(u1?-1:-5)){const c=summon(u.type,s,u.x,u.y,u.m,{star:u.star,up:1});c.hp=c.max*Math.min(1,(u1?.45:.6)*w1)}break;
 case'spy':if(u1){const v=top(en)[0];if(v){FXV.burst(v.x,v.y,['#fff','#a82b3a'],14);hurt(v,Math.max(66*p,v.hp*.6),null,true)}}else{B.mark[e]=9;B.mute[e]=9;for(const v of en)hurt(v,62*p);for(const v of B.u)if(v.side===e&&v.hp>0&&(v.type==='trap'||v.type==='decoy')){v.sh=0;v.used=v.type==='trap';hurt(v,1e5)}}break;
 case'storm':if(!u1)B.mute[e]=7;for(let i=0;i<(u1?2:8);i++)B.jobs.push({t:B.t+i*.16,k:'bolt',s,d:(u1?40:42)*p});break;
 case'frost':for(const v of inR(x,y,u1?16:38,e))if(!v.bld){frz(v,u1?2.5:4);hurt(v,(u1?38:58)*p)}FXV.ring(x,y,u1?16:38,'#bfeaff');FXV.burst(x,y,ICE,u1?20:50,u1?60:130);break;
 case'druid':if(u1)for(const u of weak(me).slice(0,2))heal(u,u.max*.32*w1);else{for(const u of me)heal(u,u.max*.4);B.zones.push({x:72,y:s?60:132,r:46,s,t:7,h:.05,d:0})}break;
 case'giant':if(u1){boom(x,y,18,50*p,s,1.5,['#fff','#a9cfe6','#6fa3c7']);for(const v of inR(x,y,18,e))v.stun=Math.max(v.stun,1.1)}else summon('golem',s,72,front,1+.68*B.round);break;
 case'vampire':if(u1){const v=top(en)[0];if(v){FXV.beam(v.x,v.y,72,CITY[s],'#e8492f');hurt(v,36*p,null,true);const w=weak(me)[0];if(w)heal(w,60*p)}}else B.vamp[s]=B.rally[s]=7*w1;break;
 case'alchemist':B.zones.push({x,y,r:u1?19:34,s,t:u1?4.5:7.5,d:(u1?17:19)*p,sl:!u1});break;
 case'wind':if(u1){for(const v of inR(x,y,28,e))if(!v.bld){push(v,f*13,1.6);hurt(v,34*p)}}else{for(const v of en){push(v,f*16,3);hurt(v,50*p,null,true)}B.shots=B.shots.filter(q=>q.side===s)}break;
 case'bard':for(const v of top(en.filter(q=>!q.charm)).slice(0,u1?2:3)){if(u1){v.stun=Math.max(v.stun,4.5*w1);v.nap=1;hurt(v,14*p)}else{v.side=s;v.charm=6.5*w1;v.tg=null;v.taunt=0}FXV.ring(v.x,v.y,14,'#ff9ec4')}break;
 case'gunner':for(let i=0;i<(u1?2:8);i++)B.jobs.push({t:B.t+.1+i*.2,k:'ball',s,d:(u1?72:78)*p});break;
 case'chrono':if(u1){const w=weak(me)[0];if(w){heal(w,w.max*.5*w1);w.stun=0;w.ice=0}}else{B.slow[e]=6*w1;B.haste[s]=5*w1}break;
 case'beast':for(let i=0;i<(u1?1:4);i++)summon('husky',s,u1?72:36+i*24,front,.75+.27*B.round);break;
 case'emperor':for(let i=0;i<(u1?1:5);i++){const c=summon('penguin',s,u1?72:28+i*22,s?52:140,u1?tw*.9:tw*.75);c.leap=.4;c.lx=0;c.ly=f*(u1?26:44)}break;
 case'yeti':if(u1){for(const v of en)if(s?v.y<98:v.y>94){v.stun=Math.max(v.stun,1.4);hurt(v,66*p)}FXV.shake()}else{for(const v of en){hurt(v,95*p,null,true);push(v,f*-22,1.2);v.chill=5}FXV.act(s,3);FXV.shake()}break;
 case'whaler':for(const v of[...en].sort((a,b)=>f*(b.y-a.y)).slice(0,u1?1:4)){FXV.beam(v.x,v.y,72,CITY[s],'#d9e3e6');hurt(v,(u1?34:46)*p,null,true);v.y=s?64+rr()*8:128-rr()*8;v.stun=Math.max(v.stun,1.2);v.leap=0;v.z=0}break;
 case'explorer':if(u1){for(const v of inR(x,y,32,e)){v.mk=7;hurt(v,24*p)}FXV.ring(x,y,32,'#ff8a2a');FXV.burst(x,y,['#ff8a2a','#ffc83d'],26,90)}else{B.rally[s]=10;for(const u of me){heal(u,u.max*.4);u.sh+=48*p}}break;
 case'oracle':if(u1){FXV.beam(x,24,x,168,'#7df5c0');for(const v of B.u)if(v.side===e&&v.hp>0&&v.type!=='trap'&&Math.abs(v.x-x)<12)hurt(v,42*p,null,true)}else{for(const u of me){u.god=3.5*w1;FXV.ring(u.x,u.y,12,'#7df5c0')}B.aur[s]=6}break;
 case'captain':if(u1){boom(x,y,14,34*p,s,1.8,['#8fe8d8','#35b5a5','#fff']);for(const v of inR(x,y,14,e))v.stun=Math.max(v.stun,1.3)}else for(let i=0;i<4;i++)summon('ghost',s,30+i*28,front,tw*.62,{ill:1,life:11});break}
 return true}
function cluster(s){let b=null;const l=alive(1-s);for(const e of l){const n=l.filter(v=>dist(v,e)<26).length;if(!b||n>b.n)b={n,x:e.x,y:e.y}}return b}
function botCast(s,lvl=2){if(!B||B.t<1.2||B.win!==null||B.tick%12)return;const h=B.hero[s],m=alive(s),en=alive(1-s),E=B.en[s];if(E<ECOST[1]||!en.length&&h!=='gunner')return;if(!m.length&&h!=='necro')return;if(lvl===0&&hash(B.tick,B.rs)%100<88)return;
 const f=m.reduce((a,u)=>a+u.hp,0)/Math.max(1,B.u.filter(u=>u.side===s&&!u.bld).reduce((a,u)=>a+u.max,0)),c=cluster(s);
 if(E>=100){const ok={guard:f<.9,druid:f<.65,vampire:f<.9,necro:B.fell[s].length>=3||m.length<2,oracle:f<.85}[h];if(ok===undefined?!(HERO[h].aim[1]&&c&&c.n<2&&B.t<20):ok||B.t>22)act(s,2);return}
 if(E<(B.used[s]||B.t>9?35:lvl===2?75:50))return;
 if(h==='druid'||h==='chrono'||h==='guard'){if(m.some(u=>u.hp<u.max*.5))act(s,1);return}
 if(h==='yeti'&&!en.some(v=>s?v.y<98:v.y>94))return;act(s,1)}
function pickT(u){const es=1-u.side,sap=u.type==='sapper';const ord=B.ord[u.side];let best=null,bd=1e9;
 for(const v of B.u){if(v.side!==es||v.hp<=0||v.type==='trap')continue;let d=dist(u,v);if(v.type==='decoy')d*=.65;else if(v.bld)d=sap?d*.75:d*1.5+14;if(B.siege&&v.bld)d+=60;if(!u.bld&&!B.siege){if(ord==='siege')d=v.bld?d*.7:d*1.15;if(ord==='hunt'&&!v.bld)d*=.45+.55*Math.min(1,v.hp/320)}if(d<bd){bd=d;best=v}}
 if(!u.bld){const c=cen(u,es);let d=dist(u,c);d=B.siege?d*.4:sap?d*.8+10:ord==='siege'?d*.95+8:d*1.5+18;if(d<bd)best=c}
 return best}
function shoot(u,tg,d,k,v=140){B.shots.push({x:u.x,y:u.y,tg,d,k,side:u.side,v,src:u})}
function step(){
 const dt=TICK;B.t+=dt;B.tick++;for(const k of['rage','rally','vamp','slow','haste','mark','mute','over','aur','citgod','chit','hsw'])for(const s of[0,1])if(B[k][s]>0)B[k][s]=Math.max(0,B[k][s]-dt);
 for(const s of[0,1]){gain(s,dt*4.6*(1+.3*(B.bo[s].energy||0))*(B.hero[s]==='chrono'?1.2:1)*(1+B.lv[s].energy));
  /* герой на стене цитадели стреляет сам */
  B.ht[s]-=dt;if(B.ht[s]<=0&&B.win===null){const h=B.hero[s],c={x:72,y:CITY[s]},R=h==='whaler'?98:70,v=alive(1-s).filter(v=>dist(c,v)<=R).sort((a,b)=>dist(c,a)-dist(c,b));if(v[0]){B.ht[s]=1.15/(1+B.lv[s].speed);if(!B.hsw[s])B.hsw[s]=.3;const d=(h==='spy'?30:h==='gunner'?17:11)*smul(B.round)*(1+(B.bo[s].hero||0))*(1+B.lv[s].attack);for(const q of v.slice(0,h==='storm'?2:1))B.shots.push({x:72,y:CITY[s],tg:q,d,k:'hero',h,side:s,v:150});FXV.snd('shot')}else B.ht[s]=.2}}
 for(const j of B.jobs)if(!j.done&&B.t>=j.t){j.done=1;
  if(j.k==='bolt'){const l=alive(1-j.s),v=l.length?l[Math.floor(rr()*l.length)]:null;if(v){FXV.bolt(v.x,v.y);hurt(v,j.d,null,true);v.stun=Math.max(v.stun,.6);FXV.snd('boom')}}
  else if(j.k==='meteor'){FXV.bolt(j.x,j.y,'#ff8a2a');boom(j.x,j.y,18,j.d,j.s,1.5);FXV.shake()}
  else{const l=blds(1-j.s),v=l.length&&rr()<.6?l[Math.floor(rr()*l.length)]:{x:50+rr()*44,y:CITY[1-j.s],cit:1,side:1-j.s,hp:1};B.shots.push({x:72,y:CITY[j.s],tg:v,d:j.d*(v.cit?1:2),k:'rock',side:j.s,v:170});FXV.snd('shot')}}
 B.jobs=B.jobs.filter(j=>!j.done);
 for(const z of B.zones){z.t-=dt;if(z.h){for(const v of alive(z.s))if(sq(v.x-z.x,v.y-z.y)<=z.r)v.hp=Math.min(v.max,v.hp+v.max*z.h*dt)}else for(const v of alive(1-z.s))if(v.god<=0&&sq(v.x-z.x,v.y-z.y)<=z.r){v.hp-=z.d*dt;v.pois=.2;if(z.sl)v.chill=Math.max(v.chill,.2);if(v.hp<=0){v.hp=.01;hurt(v,5)}}}
 B.zones=B.zones.filter(z=>z.t>0);
 for(const u of B.u)u.drum=0;for(const d of B.u)if(d.type==='drummer'&&d.hp>0&&d.stun<=0)for(const v of B.u)if(v.side===d.side&&!v.bld&&v!==d&&dist(d,v)<44)v.drum=1;
 for(const d of B.u)if(d.hp>0&&d.bld){if(d.type==='fire'){for(const v of B.u)if(v.side===d.side&&!v.bld&&v.hp>0&&dist(d,v)<d.rng+4){v.hp=Math.min(v.max,v.hp+v.max*.03*dt);v.warm=.2}}else if(d.type==='totem'&&B.mute[d.side]<=0)for(const v of B.u)if(v.side!==d.side&&!v.bld&&v.hp>0&&dist(d,v)<d.rng)v.chill=Math.max(v.chill,.2)}
 const list=B.tick%2?[...B.u]:[...B.u].reverse();
 for(const u of list){
  u.hit=Math.max(0,u.hit-dt);u.sw=Math.max(0,u.sw-dt*4);if(u.pois)u.pois=Math.max(0,u.pois-dt);if(u.warm)u.warm=Math.max(0,u.warm-dt);
  if(u.hp<=0){u.dead+=dt;continue}
  if(u.god>0)u.god-=dt;if(u.mk>0)u.mk-=dt;if(u.chill>0)u.chill-=dt;
  if(u.life>0){u.life-=dt;if(u.life<=0){u.hp=0;u.dead=.3;FXV.burst(u.x,u.y,['#b58be8','#fff'],8);continue}}
  if(u.charm>0){u.charm-=dt;if(u.charm<=0){u.charm=0;u.side=1-u.side;u.tg=null}}
  if(u.burn>0){u.burn-=dt;u.hp-=u.bd*dt;if(u.hp<=0){u.hp=.01;hurt(u,5);continue}}
  if(!u.bld&&B.hero[u.side]==='druid')u.hp=Math.min(u.max,u.hp+u.max*.01*dt);
  if(u.bld&&B.hero[u.side]==='engineer'&&u.type!=='trap')u.hp=Math.min(u.max,u.hp+u.max*.02*dt);
  if(!u.bld&&B.t>32){u.hp=Math.max(B.t>45?0:.5,u.hp-u.max*.03*dt*(1+(B.t-32)*.15));if(u.hp<=0){u.dead=.001;continue}}
  if(u.stun>0){u.stun-=dt;if(u.stun<=0)u.ice=u.nap=0;continue}
  if(u.bld){
   if(u.type==='trap'){const v=alive(1-u.side).find(v=>v.leap<=0&&dist(u,v)<12);if(v){const k=1+(B.bo[u.side].spikes||0);u.hp=0;u.dead=1;u.used=B.bo[u.side].spikes?0:1;for(const w of alive(1-u.side))if(dist(u,w)<22)w.stun=Math.max(w.stun,1.6);boom(u.x,u.y,22,85*bmul(B.round)*k,u.side,1,ICE);FXV.shake()}continue}
   if(B.mute[u.side]>0)continue;u.t-=dt*(B.over[u.side]>0?2.5:1);
   if(u.type==='tower'&&u.t<=0){const v=alive(1-u.side).filter(v=>dist(u,v)<=u.rng).sort((a,b)=>dist(u,a)-dist(u,b))[0];if(v){u.t=u.cd;u.sw=1;shoot(u,v,u.atk,'arrow',170);FXV.snd('shot')}}
   if(u.type==='catapult'&&u.t<=0){u.t=u.cd;u.sw=1;const l=blds(1-u.side).sort((a,b)=>dist(u,a)-dist(u,b)),v=l[0]||cen(u,1-u.side);shoot(u,v,u.atk*(v.cit?.55:1.5),'rock',110);FXV.snd('shot')}
   continue}
  if(B.win!==null)continue;
  const es=1-u.side,foes=alive(es),rage=B.rage[u.side]>0,sl=(B.slow[u.side]>0?.45:1)*(u.chill>0?.6:1);
  u.taunt=Math.max(0,u.taunt-dt);
  if(u.jump>0){u.jump-=dt;if(u.jump<=0){
    if(u.type==='rogue'&&foes.length){const far=foes.reduce((a,b)=>(u.side?b.y-a.y:a.y-b.y)>0||(b.y===a.y&&Math.abs(b.x-u.x)<Math.abs(a.x-u.x))?b:a);u.tg=far;u.think=3;u.lx=clamp(far.x+(far.x>72?-14:14),11,133)-u.x;u.ly=far.y-u.y}
    else if(u.type==='rider'){u.lx=0;u.ly=u.side?62:-62}
    u.leap=.4;FXV.snd('jump')}continue}
  if(u.leap>0){const k=Math.min(dt,u.leap)/.4;u.x+=u.lx*k;u.y=clamp(u.y+u.ly*k,37,155);u.leap-=dt;const q=Math.max(0,u.leap)/.4;u.z=q*(1-q)*64;if(u.leap<=0)u.z=0;continue}
  u.think-=dt;
  if(!u.tg||u.tg.hp<=0||u.tg.side===u.side||(u.think<=0&&u.taunt<=0)){u.tg=pickT(u);u.think=.45}
  let e=u.tg;if(!e)continue;if(e.cit)e=u.tg=cen(u,es);
  const d=dist(u,e);if(Math.abs(e.x-u.x)>1)u.face=e.x>u.x?1:-1;
  u.t-=dt*sl*u.as*(rage?1.85:B.rally[u.side]>0?1.3:1)*(B.haste[u.side]>0?1.3:1)*(B.hero[u.side]==='bard'?1.08:1)*(u.drum?1.32:1)*(u.type==='berserk'?1+(1-u.hp/u.max):1);u.ab-=dt*sl;
  if(u.type==='knight'&&u.ab<=0&&d<34){u.ab=6;u.sh+=u.max*.2;for(const v of foes)if(dist(u,v)<34&&v.leap<=0){v.tg=u;v.taunt=2.5}FXV.ring(u.x,u.y,16,'#ffc83d');FXV.snd('clang')}
  if(u.type==='healer'&&u.ab<=0){const w=alive(u.side).filter(v=>v.hp<v.max*.95).sort((a,b)=>a.hp/a.max-b.hp/b.max)[0];if(w){u.ab=2.5;u.sw=1;heal(w,26*u.m);FXV.snd('heal')}}
  const reach=u.rng+(e.cit?4:0);
  if(d>reach&&B.ord[u.side]==='hold'&&B.t<4&&!u.held&&d>38&&(u.side?u.y<92:u.y>92)){u.mv=0;if(u.hit>0)u.held=1}
  else if(d>reach){const v=u.spd*sl*(rage||B.haste[u.side]>0?1.35:1)*dt;u.x+=(e.x-u.x)/d*v;u.y+=(e.y-u.y)/d*v;u.walk+=dt*11*sl;u.mv=1}
  else{u.mv=0;
   if(u.type==='bomber'){u.hp=0;u.dead=.3;B.fell[u.side].push(u);blow(u);if(e.cit)hurt(e,120*u.m,null,true);continue}
   if(u.type==='mage'&&u.ab<=0&&!e.cit){u.ab=5;u.sw=1;shoot(u,e,58*u.m,'ball',85);FXV.snd('cast')}
   else if(u.t<=0){u.t=u.cd;u.sw=1;u.n++;
    if(u.rng>30){const k={archer:'arrow',mage:'bolt',healer:'holy',harpoon:'harp',snowman:'snow',drummer:'wave',cannon:'shell',shaman:'holy'}[u.type],tg=u.type==='archer'&&u.n%4===0&&foes.length>1?[...foes].sort((a,b)=>dist(u,a)-dist(u,b)).slice(0,3):[e];for(const q of tg)shoot(u,q,u.atk*(q.bld||q.cit?.7:1),k);if(u.ch&&k==='harp'){B.shots[B.shots.length-1].pull=1;u.ch=0}FXV.snd('shot')}
    else{let q=1;const crit=u.type==='rogue'&&u.n%4===0||u.ch;if(crit)q=u.ch?3:2;u.ch=0;if(u.type==='sapper'&&(e.bld||e.cit))q=3;hurt(e,u.atk*q,u,crit||q>2);
     if(u.type==='yeti'&&u.n%3===0){for(const v of inR(e.x,e.y,18,es))if(v!==e&&!v.bld)hurt(v,u.atk*.6,u);if(!e.cit&&!e.bld)e.stun=Math.max(e.stun,.9);FXV.ring(e.x,e.y,17,'#fff');FXV.snd('boom')}
     FXV.burst(e.x,e.y,'#fff',3,30);FXV.snd(crit?'crit':'hit')}}}}
 const L=B.u.filter(u=>u.hp>0&&u.leap<=0&&u.jump<=0&&u.type!=='trap');
 for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const a=L[i],b=L[j];if(a.bld&&b.bld)continue;if((a.bld||b.bld)&&a.side===b.side)continue;
  let dx=b.x-a.x,dy=b.y-a.y,d=sq(dx,dy);const R=a.bld||b.bld?16:14;if(d<R){if(d<.1){dx=rr()-.5;dy=.5;d=sq(dx,dy)}const k=(R-d)/d*(a.bld||b.bld?.9:.35);
   if(!a.bld){a.x-=dx*k;a.y-=dy*k;if(b.bld&&a.tg!==b&&a.taunt<=0){a.tg=b;a.think=1.6}}if(!b.bld){b.x+=dx*k;b.y+=dy*k;if(a.bld&&b.tg!==a&&b.taunt<=0){b.tg=a;b.think=1.6}}}}
 for(const u of L)if(!u.bld){u.x=clamp(u.x,11,133);u.y=clamp(u.y,37,155)}
 for(const s of B.shots){const q=s.tg,dx=q.x-s.x,dy=q.y-s.y,d=sq(dx,dy),v=s.v*dt;s.dx=dx;s.dy=dy;
  if(!['rock','ball','hero','shell'].includes(s.k)){const g=B.u.find(w=>w.type==='shielder'&&w.side!==s.side&&w.hp>0&&w!==q&&sq(w.x-s.x,w.y-s.y)<13);if(g){s.done=1;hurt(g,s.d*.5,s.src);FXV.snd('clang');continue}}
  if(d<=v+2){s.done=1;if(s.k==='ball'||s.k==='shell'&&!q.cit){boom(q.x,q.y,s.k==='shell'?15:20,s.d,s.side,s.k==='shell'?1:.6);continue}
   if(!q.cit&&q.hp>0&&B.hero[q.side]==='wind'&&s.k!=='rock'&&rr()<.2){FXV.say(q.x,q.y,'~','#7cc8ee');continue}
   hurt(q,s.d*(s.k!=='rock'&&q.type==='shielder'?.5:1),s.src);
   if(!q.cit&&!q.bld&&q.hp>0){if(s.k==='snow')q.chill=Math.max(q.chill,1.6);if(s.pull&&q.leap<=0){q.x=s.src.x+(q.x>s.src.x?13:-13);q.y=s.src.y+(s.side?14:-14);q.stun=Math.max(q.stun,.7);FXV.beam(q.x,q.y,s.src.x,s.src.y,'#d9e3e6')}
    if(s.h==='witch'){q.burn=3;q.bd=5*smul(B.round)}if(s.h==='frost')q.chill=Math.max(q.chill,1.5);if(s.h==='alchemist'){q.burn=3;q.bd=5*smul(B.round);q.pois=1}}
   if(s.k==='rock'){FXV.burst(q.x,q.y,['#a9cfe6','#6fa3c7','#fff'],14,60);FXV.snd('boom')}}else{s.x+=dx/d*v;s.y+=dy/d*v}}
 B.shots=B.shots.filter(s=>!s.done);
 if(B.win===null){const a=alive(0).length,b=alive(1).length;
  if(B.cit[0]<=0||B.cit[1]<=0)B.win=B.cit[0]<=0?(B.cit[1]<=0?2:1):0;
  else if(!a&&!b)B.win=2;
  else if(!a||!b){if(!B.siege)B.siege=B.t;if(B.t-B.siege>=SIEGE)B.win=a?0:1}
  else B.siege=0}}
/* захват клеток: сначала отбиваем свои, потом берём чужие, не больше двух за бой и трёх всего */
function conquer(){for(const s of[0,1]){if(B.win===s)B.grab[s]+=B.u.filter(u=>u.type==='conq'&&u.side===s&&u.hp>0&&!u.ill&&!u.charm).length;const p=G.p[s],q=G.p[1-s],got=[];
 for(let n=Math.min(2,B.grab[s]);n>0;n--){if(q.out.length){got.push({c:q.out.pop(),back:1});continue}if(p.out.length>=OUTMAX)break;const free=[0,1,2,3,4,5].filter(c=>!p.out.includes(c)&&!B.taken[1-s].includes(c));if(!free.length)break;const c=free[hash(B.rs,s*7+n)%free.length];p.out.push(c);got.push({c})}B.grab[s]=got}}
function settle(p,s){p.hp=Math.round(B.cit[s]);p.gold+=B.loot[s];for(const e of B.u)if(e.bid){const b=p.blds.find(q=>q.id===e.bid);if(!b)continue;if(e.type==='trap'){if(e.used)p.blds=p.blds.filter(q=>q!==b)}else b.hp=Math.round(e.hp/e.max*1000)/1000}}
