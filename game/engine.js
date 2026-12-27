/* Правила и бой. Без картинок и без Math.sin/hypot: одинаковый ход боя на любых устройствах. */
const COLS=6,CW=22,CH=20,BENCH=6,CITMAX=1800,TICK=1/60,SIEGE=6;
const rnd=n=>Math.random()*n,pick=a=>a[Math.floor(rnd(a.length))],clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const U={
knight:{n:'Рыцарь',cost:3,row:0,hp:330,atk:16,cd:1.1,rng:17,spd:26,ab:'Провокация',d:'Раз в 6 секунд закрывается щитом, и ближние враги бьют только его.'},
berserk:{n:'Берсерк',cost:3,row:0,hp:255,atk:26,cd:1,rng:17,spd:34,ab:'Ярость',d:'Чем сильнее ранен, тем быстрее машет топором.'},
shielder:{n:'Щитник',cost:2,row:0,hp:300,atk:14,cd:1.1,rng:17,spd:24,ab:'Стена щитов',d:'Ловит стрелы и чары, летящие в тех, кто рядом, и гасит половину урона.'},
rogue:{n:'Убийца',cost:3,row:1,hp:160,atk:21,cd:.8,rng:17,spd:44,ab:'Прыжок в тыл',d:'В начале боя прыгает к самому дальнему врагу. Каждый четвёртый удар двойной.'},
rider:{n:'Всадник',cost:3,row:1,hp:285,atk:25,cd:1,rng:17,spd:52,ab:'Рывок',d:'Перескакивает первый ряд и стены. Первый удар втрое сильнее.'},
sapper:{n:'Сапёр',cost:2,row:1,hp:300,atk:22,cd:1,rng:17,spd:34,ab:'Подрыв',d:'Идёт к постройкам и бьёт по ним и по цитадели втрое сильнее.'},
archer:{n:'Лучник',cost:2,row:2,hp:112,atk:17,cd:1,rng:80,spd:24,ab:'Залп',d:'Бьёт издалека. Каждый четвёртый выстрел летит сразу в трёх врагов.'},
mage:{n:'Маг',cost:3,row:2,hp:125,atk:16,cd:1.3,rng:66,spd:22,ab:'Огненный шар',d:'Раз в 5 секунд бросает шар, который ранит всех рядом с целью.'},
healer:{n:'Лекарь',cost:2,row:2,hp:155,atk:11,cd:1.2,rng:64,spd:24,ab:'Лечение',d:'Раз в 2,5 секунды лечит самого раненого из своих.'},
wolf:{n:'Волк',hid:1,cost:0,row:0,hp:105,atk:15,cd:.7,rng:17,spd:56},
golem:{n:'Голем',hid:1,cost:0,row:0,hp:430,atk:27,cd:1.4,rng:18,spd:20}};
const TYPES=Object.keys(U).filter(k=>!U[k].hid);
const BL={
wall:{n:'Стена',cost:2,hp:620,d:'Задерживает врагов: чтобы пройти, её надо сломать.'},
tower:{n:'Башня',cost:4,hp:240,atk:21,cd:1.1,rng:74,d:'Сама стреляет по врагам, которые подошли.'},
trap:{n:'Ловушка',cost:2,hp:1,d:'Враг её никогда не видит. Взрывается под ногами и оглушает. Одноразовая.'},
decoy:{n:'Обманка',cost:1,hp:125,d:'Соломенный боец. Враг принимает его за настоящего и бьёт первым.'},
dome:{n:'Купол',cost:3,hp:170,d:'В начале боя накрывает щитом всех на соседних клетках.'},
catapult:{n:'Катапульта',cost:4,hp:170,atk:52,cd:4,d:'Через всё поле бьёт по чужим постройкам, а если их нет, по цитадели.'},
barracks:{n:'Казарма',cost:4,hp:220,d:'Каждый раунд первые два бойца дешевле на монету. Только одна.'}};
const BTYPES=Object.keys(BL);
const HERO={
guard:{n:'Страж',s:'Щит',d:'Накрывает всех твоих бойцов щитом, который поглощает урон.'},
witch:{n:'Ведьма',s:'Огненный удар',aim:27,d:'Огонь падает туда, куда ты укажешь. Ранит бойцов и постройки.'},
chief:{n:'Вождь',s:'Боевой клич',d:'6 секунд твои бойцы бьют почти вдвое чаще и бегают быстрее.'},
engineer:{n:'Инженер',s:'Срочный ремонт',d:'Чинит все твои постройки и ставит боевую башню до конца раунда.'},
illusion:{n:'Иллюзионист',s:'Двойники',d:'Создаёт копии трёх твоих сильнейших бойцов. Копии живут 9 секунд.'},
necro:{n:'Некромант',s:'Восстаньте!',d:'Поднимает трёх твоих павших бойцов с половиной здоровья.'},
spy:{n:'Шпионка',s:'Разоблачение',d:'Уничтожает ловушки и обманки врага, а его бойцы 6 секунд получают на 40% больше урона. Видит, где они стояли в прошлом раунде.'},
storm:{n:'Громовержец',s:'Гроза',d:'Пять молний бьют по врагам, а чужие башни и катапульты молчат 7 секунд.'},
frost:{n:'Ледяная дева',s:'Мороз',aim:32,d:'Замораживает всех врагов в указанном месте на 3,5 секунды.'},
druid:{n:'Друид',s:'Живая роща',d:'Лечит всех твоих бойцов на 55% здоровья.'},
giant:{n:'Горный король',s:'Призыв голема',d:'Призывает каменного голема, который держит удар.'},
vampire:{n:'Вампир',s:'Кровавый пир',d:'7 секунд твои бойцы лечатся от каждого своего удара.'},
alchemist:{n:'Алхимик',s:'Ядовитое облако',aim:30,d:'Облако яда 6 секунд травит всех врагов внутри.'},
wind:{n:'Шаман ветра',s:'Ураган',d:'Отбрасывает врагов к их цитадели и ненадолго сбивает с ног.'},
bard:{n:'Бард',s:'Песня измены',d:'Сильнейший боец врага 5 секунд сражается за тебя.'},
gunner:{n:'Канонир',s:'Бомбардировка',d:'Шесть ядер летят по чужим постройкам и цитадели.'},
chrono:{n:'Хрономант',s:'Вязкое время',d:'6 секунд враги двигаются и бьют вдвое медленнее.'},
beast:{n:'Зверолов',s:'Стая',d:'Выпускает трёх быстрых волков.'}};
const DIFF={easy:{n:'Лёгкий',d:'Бот ставит бойцов как попало и получает меньше монет.'},norm:{n:'Средний',d:'Бот играет на равных: столько же монет, разумная расстановка.'},hard:{n:'Сложный',d:'Бот расставляет с умом и получает на 1 монету в раунд больше.'}};
const MULT=[0,1,1.85,3.42],mult=s=>MULT[s],bmul=r=>1+.13*(r-1),smul=r=>1+.24*(r-1);

/* ---------- Подготовка ---------- */
let G=null,B=null,uid=1;
const newP=(h,name)=>({hp:CITMAX,gold:0,hero:h,name,units:[],blds:[],shop:[],last:[],disc:0});
const cap=()=>Math.min(8,2+G.round),bcap=()=>Math.min(5,1+Math.ceil(G.round/2));
const deal=p=>{p.shop=[0,1,2,3,4].map(()=>pick(TYPES))};
const income=()=>6+Math.min(5,G.round);
function pay(p,extra=0){p.gold+=(G.round===1?11:income())+extra;p.disc=p.blds.some(b=>b.type==='barracks'&&b.hp>0)?2:0;deal(p)}
const field=p=>p.units.filter(u=>u.f),bench=p=>p.units.filter(u=>!u.f);
const atF=(p,r,c)=>p.units.find(u=>u.f&&u.r===r&&u.c===c)||p.blds.find(b=>b.r===r&&b.c===c),atB=(p,c)=>p.units.find(u=>!u.f&&u.c===c);
const cellBy=(p,rows,cs=[2,3,1,4,0,5])=>{for(const r of rows)for(const c of cs)if(!atF(p,r,c))return{r,c};return null};
const freeCell=(p,t)=>cellBy(p,[[0,1,2],[1,0,2],[2,1,0]][U[t].row]);
function place(p,u){
 if(field(p).length<cap()){const q=freeCell(p,u.type);if(q){Object.assign(u,{f:true},q);return true}}
 for(let c=0;c<BENCH;c++)if(!atB(p,c)){Object.assign(u,{f:false,r:0,c});return true}
 return false}
function merge(p){let up=null;for(;;){let hit=null;for(const t of TYPES)for(const s of[1,2]){const g=p.units.filter(u=>u.type===t&&u.star===s);if(g.length>=3){hit=g;break}}
 if(!hit)return up;hit.sort((a,b)=>(b.f?1:0)-(a.f?1:0));const k=hit[0];p.units=p.units.filter(u=>u!==hit[1]&&u!==hit[2]);k.star++;up=k}}
const ucost=(p,t)=>Math.max(1,U[t].cost-(p.disc>0?1:0));
function buy(p,i){
 const t=p.shop[i];if(!t)return null;const c=ucost(p,t);if(p.gold<c)return'gold';
 const u={id:uid++,type:t,star:1,f:false,r:0,c:-1,paid:c};
 if(!place(p,u)&&p.units.filter(v=>v.type===t&&v.star===1).length<2)return'full';
 p.units.push(u);p.gold-=c;if(p.disc>0)p.disc--;p.shop[i]=null;const up=merge(p);return{u:up||u,up}}
const price=u=>u.star===1?(u.paid||U[u.type].cost):U[u.type].cost*(u.star===2?3:9)-u.star+1;
function sell(p,u){p.gold+=price(u);p.units=p.units.filter(v=>v!==u)}
const BROW={wall:[0,1,2],tower:[1,2,0],trap:[0,1,2],decoy:[0,1,2],dome:[1,2,0],catapult:[2,1,0],barracks:[2,1,0]};
const BCOL={wall:[2,3,1,4,0,5],tower:[1,4,2,3,0,5],trap:[1,4,2,3,0,5],decoy:[1,4,0,5,2,3],dome:[2,3,1,4,0,5],catapult:[0,5,1,4,2,3],barracks:[5,0,4,1,3,2]};
function build(p,t){
 if(p.gold<BL[t].cost)return'gold';if(p.blds.length>=bcap())return'cap';if(t==='barracks'&&p.blds.some(b=>b.type===t))return'one';
 const q=cellBy(p,BROW[t],BCOL[t]);if(!q)return'room';
 const b={id:uid++,type:t,hp:1,r:q.r,c:q.c,nw:G.round};if(t==='decoy')b.as=pick(['knight','berserk','archer','mage']);
 p.blds.push(b);p.gold-=BL[t].cost;if(t==='barracks')p.disc=2;return{b}}
const fixCost=b=>b.hp>=.995?0:Math.max(1,Math.ceil(BL[b.type].cost*(1-b.hp)*.5));
const scrap=b=>b.nw===G.round?BL[b.type].cost:b.hp<=0?0:Math.floor(BL[b.type].cost*b.hp/2);
function fix(p,b){const c=fixCost(b);if(p.gold<c)return false;p.gold-=c;b.hp=1;return true}
function raze(p,b){p.gold+=scrap(b);p.blds=p.blds.filter(v=>v!==b);if(b.type==='barracks')p.disc=0}
function fill(p){let n=0;for(const u of bench(p).sort((a,b)=>b.star-a.star)){if(field(p).length>=cap())break;const q=freeCell(p,u.type);if(q){Object.assign(u,{f:true},q);n++}}return n}
const armyOf=p=>({hero:p.hero,units:field(p).map(u=>({type:u.type,star:u.star,r:u.r,c:u.c})),blds:p.blds.filter(b=>b.hp>0).map(b=>({id:b.id,type:b.type,hp:b.hp,r:b.r,c:b.c,as:b.as}))});
/* что враг увидит в следующем раунде: обманка выглядит бойцом, ловушки не видно */
const scoutOf=a=>[...a.units,...a.blds.map(b=>b.type==='decoy'?{type:b.as,star:1,r:b.r,c:b.c,fake:1}:{type:b.type,b:1,r:b.r,c:b.c,fake:b.type==='trap'?1:0})];

/* ---------- Бот ---------- */
function botPrep(p,smart){
 const val=t=>{const same=p.units.filter(u=>u.type===t),n1=same.filter(u=>u.star===1).length,front=p.units.filter(u=>U[u.type].row===0).length,all=p.units.length;
  let v=1+same.length*1.2+(n1===2?5:0);if(front<all*.4&&U[t].row===0)v+=3;if(t==='healer'&&(same.length>1||all<3))v-=3;if(t==='sapper'&&(same.length||!p.foeB))v-=2;return v};
 for(const b of p.blds)if(b.hp<.6&&fixCost(b)<=p.gold-3)fix(p,b);
 const want=p.plan||(p.plan=smart?pick([['wall','tower','decoy','trap','dome'],['tower','wall','tower','trap','dome'],['barracks','wall','tower','decoy','trap'],['trap','catapult','wall','tower','dome'],['decoy','trap','dome','tower','catapult']]):[0,1,2,3].map(()=>pick(BTYPES)));
 const buildOne=()=>{const have=p.blds.map(b=>b.type),w=[...want];for(const h of have){const i=w.indexOf(h);if(i>=0)w.splice(i,1)}
  if(!w.length||p.blds.length>=bcap()||p.gold<BL[w[0]].cost+(G.round===1?5:4))return false;
  const r=build(p,w[0]);if(!r.b)return false;if(!smart){const q=pick([0,1,2].flatMap(r=>[0,1,2,3,4,5].map(c=>({r,c}))).filter(q=>!atF(p,q.r,q.c)));Object.assign(r.b,q)}return true};
 buildOne();
 let rolls=smart?6:1;
 for(let k=0;k<50;k++){
  const need=p.units.length<cap(),o=p.shop.map((t,i)=>t?{i,t,v:smart?val(t):rnd(5)}:null).filter(x=>x&&ucost(p,x.t)<=p.gold).sort((a,b)=>b.v-a.v);
  if(o[0]&&(need||o[0].v>=2.2)){const r=buy(p,o[0].i);if(r==='full'){const w=bench(p).filter(u=>u.star===1).sort((a,b)=>val(a.type)-val(b.type))[0];if(!w)break;sell(p,w)}continue}
  if(!need&&buildOne())continue;
  if(rolls-->0&&p.gold>=4){p.gold--;deal(p);continue}break}
 const pow=u=>U[u.type].cost*mult(u.star);p.units.forEach(u=>u.f=false);
 if(smart)for(const b of p.blds){b.r=-1}
 if(smart)for(const b of p.blds)Object.assign(b,cellBy(p,BROW[b.type],rnd(1)<.5?BCOL[b.type]:BCOL[b.type].map(c=>5-c)));
 const all=[...p.units].sort((a,b)=>pow(b)-pow(a)),best=[];
 for(const u of all)if(best.length<cap()&&!(u.type==='healer'&&best.filter(v=>v.type==='healer').length>=2&&all.length>cap()))best.push(u);
 for(const u of best){const q=smart?freeCell(p,u.type):pick([0,1,2].flatMap(r=>[0,1,2,3,4,5].map(c=>({r,c}))).filter(q=>!atF(p,q.r,q.c)));if(q)Object.assign(u,{f:true},q)}
 let c=0;for(const u of bench(p)){if(c<BENCH)u.c=c++;else sell(p,u)}}

/* ---------- Бой ---------- */
const FXV={burst(){},say(){},ring(){},snd(){},bolt(){},shake(){}}; /* картинка подменяет эти функции */
const rr=()=>{B.rs=(B.rs+0x6D2B79F5)|0;let t=Math.imul(B.rs^B.rs>>>15,1|B.rs);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const cell=(side,r,c)=>({x:6+c*CW+CW/2,y:side?81-r*CH:111+r*CH});
const CITY=[163,29],sq=(x,y)=>Math.sqrt(x*x+y*y),dist=(a,b)=>sq(a.x-b.x,a.y-b.y);
let eid=1;
function ent(type,side,x,y,m,o){const d=U[type]||BL[type],bld=!U[type];return Object.assign({e:eid++,type,side,x,y,m,hp:d.hp*m,max:d.hp*m,atk:(d.atk||0)*m,rng:d.rng||0,spd:d.spd||0,cd:d.cd||1,bld,t:rr()*.4,ab:type==='mage'?2.2:type==='knight'?1.2:1.5,n:0,sh:0,face:1,hit:0,sw:0,walk:rr()*6,dead:0,taunt:0,tg:null,think:0,jump:0,lx:0,ly:0,leap:0,z:0,stun:0,star:1,life:0,charm:0},o)}
function makeBattle(a,round,seed,cit){
 eid=1;B={t:0,tick:0,rs:seed|0,round,hero:a.map(q=>q.hero),u:[],shots:[],zones:[],cast:[0,0],rage:[0,0],vamp:[0,0],slow:[0,0],mark:[0,0],mute:[0,0],cit:[...cit],cit0:[...cit],chit:[0,0],fell:[[],[]],siege:0,win:null,jobs:[]};
 for(const s of[0,1]){
  for(const u of a[s].units){const q=cell(s,u.r,u.c);B.u.push(ent(u.type,s,q.x,q.y,mult(u.star),{star:u.star,jump:u.type==='rogue'?.35:u.type==='rider'?.2:0,ch:u.type==='rider'?1:0}))}
  for(const b of a[s].blds){const q=cell(s,b.r,b.c),e=ent(b.type,s,q.x,q.y,bmul(round),{bid:b.id,as:b.as,t:b.type==='catapult'?2:.5});e.hp=e.max*b.hp;B.u.push(e)}
  for(const d of B.u)if(d.side===s&&d.type==='dome')for(const v of B.u)if(v.side===s&&v!==d&&v.type!=='trap'&&dist(d,v)<33)v.sh+=65*bmul(round)}
 return B}
const alive=s=>B.u.filter(u=>u.side===s&&u.hp>0&&!u.bld),blds=s=>B.u.filter(u=>u.side===s&&u.hp>0&&u.bld&&u.type!=='trap');
const cen=(u,s)=>({x:clamp(u.x,46,98),y:CITY[s],cit:1,side:s,hp:1});
function hurt(v,d,src,big){
 if(v.cit){B.cit[v.side]=Math.max(0,B.cit[v.side]-d);B.chit[v.side]=.12;FXV.say(v.x,v.y,Math.round(d),'#ffc83d');FXV.burst(v.x,v.y,['#fff6e0','#a3b4bf'],3);return}
 if(v.hp<=0)return;d*=.9+rr()*.2;if(B.mark[v.side]>0&&!v.bld)d*=1.4;
 if(src&&B.vamp[src.side]>0&&src.hp>0&&!src.bld)src.hp=Math.min(src.max,src.hp+d*.85);
 if(v.sh>0){const a=Math.min(v.sh,d);v.sh-=a;d-=a}
 v.hp-=d;v.hit=.12;if(d>=1)FXV.say(v.x,v.y,Math.round(d),big?'#ffc83d':'#fff');
 if(v.hp<=0){v.hp=0;v.dead=.001;FXV.burst(v.x,v.y,v.bld?['#8a5230','#a3b4bf','#fff6e0']:['#fff6e0','#1c1420',v.side?'#e8492f':'#3f86ee'],v.bld?18:12);FXV.snd('die');
  if(!v.bld&&!v.ill&&!v.up&&!U[v.type].hid&&!v.charm)B.fell[v.side].push(v)}}
const FIRE=['#fff3b0','#ffc83d','#ff8a2a','#e8492f'];
function boom(x,y,r,d,side,kb=1){for(const v of B.u)if(v.side!==side&&v.hp>0&&v.type!=='trap'&&sq(v.x-x,v.y-y)<=r)hurt(v,d*(v.bld?kb:1),null,true);FXV.burst(x,y,FIRE,Math.round(r*1.4),r*4);FXV.ring(x,y,r,'#ffc83d');FXV.snd('boom')}
function summon(type,s,x,y,m,o){const e=ent(type,s,clamp(x,11,133),clamp(y,37,155),m,o);B.u.push(e);FXV.ring(x,y,12,'#ffc83d');FXV.burst(x,y,['#fff6e0','#ffc83d'],10);return e}
function cast(s,x,y){
 if(B.cast[s]||B.win!==null)return false;const h=B.hero[s],k=smul(B.round),me=alive(s),en=alive(1-s),front=s?74:118,f=s?1:-1;B.cast[s]=1;FXV.snd('cast');
 const top=l=>[...l].sort((a,b)=>b.max*b.atk-a.max*a.atk);
 if(x===undefined){const c=cluster(s);x=c?c.x:72;y=c?c.y:s?120:72}
 switch(h){
 case'guard':for(const u of me){u.sh+=40*k;FXV.ring(u.x,u.y,11,'#8fd8ff')}break;
 case'chief':B.rage[s]=6;break;
 case'witch':boom(x,y,27,78*k,s,1.5);FXV.shake();break;
 case'engineer':for(const b of blds(s)){b.hp=b.max;FXV.burst(b.x,b.y,['#8cf07a','#ffc83d'],8)}summon('tower',s,72+rr()*20-10,s?52:140,bmul(B.round)*1.25,{temp:1});break;
 case'illusion':for(const u of top(me).slice(0,3)){const c=summon(u.type,s,u.x+(u.x>72?-11:11),u.y-f*5,u.m,{star:u.star,ill:1,life:9});c.hp=c.max*=.4;c.atk*=.6}break;
 case'necro':for(const u of B.fell[s].splice(-3)){const c=summon(u.type,s,u.x,u.y,u.m,{star:u.star,up:1});c.hp=c.max*.5}break;
 case'spy':B.mark[1-s]=6;for(const v of B.u)if(v.side!==s&&v.hp>0&&(v.type==='trap'||v.type==='decoy')){v.sh=0;v.used=v.type==='trap';hurt(v,1e5)}break;
 case'storm':B.mute[1-s]=7;for(let i=0;i<5;i++)B.jobs.push({t:B.t+i*.18,k:'bolt',s,d:32*k});break;
 case'frost':for(const v of en)if(sq(v.x-x,v.y-y)<=32){v.stun=Math.max(v.stun,3.5);v.ice=1;hurt(v,26*k)}FXV.ring(x,y,32,'#bfeaff');FXV.burst(x,y,['#bfeaff','#fff'],40,120);break;
 case'druid':for(const u of me){const q=Math.min(u.max-u.hp,u.max*.55);u.hp+=q;FXV.say(u.x,u.y,'+'+Math.round(q),'#8cf07a');FXV.burst(u.x,u.y,['#8cf07a','#e9ffd8'],8)}break;
 case'giant':summon('golem',s,x&&me.length?me.reduce((a,u)=>a+u.x,0)/me.length:72,front,.5+.27*B.round);break;
 case'vampire':B.vamp[s]=7;break;
 case'alchemist':B.zones.push({x,y,r:30,s,t:6,d:17*k});break;
 case'wind':for(const v of en){v.y=clamp(v.y+f*46,37,155);v.stun=Math.max(v.stun,2.4);v.leap=0;v.z=0;hurt(v,30*k);FXV.burst(v.x,v.y,['#fff','#bfeaff'],6)}B.shots=B.shots.filter(q=>q.side===s);break;
 case'bard':{const v=top(en)[0];if(v){v.side=s;v.charm=5;v.tg=null;v.taunt=0;FXV.ring(v.x,v.y,14,'#ff9ec4')}}break;
 case'gunner':for(let i=0;i<6;i++)B.jobs.push({t:B.t+.2+i*.22,k:'ball',s,d:55*k});break;
 case'chrono':B.slow[1-s]=6;break;
 case'beast':for(const i of[-1,0,1])summon('wolf',s,72+i*26,front,.45+.15*B.round);break}
 return true}
function cluster(s){let b=null;const l=alive(1-s);for(const e of l){const n=l.filter(v=>dist(v,e)<26).length;if(!b||n>b.n)b={n,x:e.x,y:e.y}}return b}
function botCast(s){if(B.cast[s]||B.t<1.2||B.win!==null)return;const h=B.hero[s],m=alive(s),en=alive(1-s);if(!m.length&&h!=='necro')return;
 const f=m.reduce((a,u)=>a+u.hp,0)/Math.max(1,B.u.filter(u=>u.side===s&&!u.bld).reduce((a,u)=>a+u.max,0)),c=cluster(s),t=B.t,late=t>9;
 const ok={guard:f<.85,druid:f<.6,vampire:f<.8,necro:B.fell[s].length>=3||(B.fell[s].length&&m.length<2),engineer:t>3,illusion:t>1.5,spy:t>2,storm:t>2.4,giant:t>1.5,wind:t>4,bard:t>2.4,gunner:t>2,chrono:t>2.4,chief:t>2.4,beast:t>1.4}[h];
 if(HERO[h].aim?c&&(c.n>=3||t>3.6):ok||(late&&h!=='necro'))if(en.length||h==='gunner')cast(s)}
function pickT(u){const es=1-u.side,sap=u.type==='sapper';let best=null,bd=1e9;
 for(const v of B.u){if(v.side!==es||v.hp<=0||v.type==='trap')continue;let d=dist(u,v);if(v.type==='decoy')d*=.65;else if(v.bld)d=sap?d*.75:d*1.5+14;if(B.siege&&v.bld)d+=60;if(d<bd){bd=d;best=v}}
 if(!u.bld){const c=cen(u,es);let d=dist(u,c);d=B.siege?d*.4:sap?d*.8+10:d*1.5+18;if(d<bd)best=c}
 return best}
function shoot(u,tg,d,k,v=140){B.shots.push({x:u.x,y:u.y,tg,d,k,side:u.side,v,src:u})}
function step(){
 const dt=TICK;B.t+=dt;B.tick++;for(const k of['rage','vamp','slow','mark','mute','chit'])for(const s of[0,1])B[k][s]=Math.max(0,B[k][s]-dt);
 for(const j of B.jobs)if(!j.done&&B.t>=j.t){j.done=1;
  if(j.k==='bolt'){const l=alive(1-j.s),v=l.length?l[Math.floor(rr()*l.length)]:null;if(v){FXV.bolt(v.x,v.y);hurt(v,j.d,null,true);v.stun=Math.max(v.stun,.5);FXV.snd('boom')}}
  else{const l=blds(1-j.s),v=l.length&&rr()<.6?l[Math.floor(rr()*l.length)]:{x:50+rr()*44,y:CITY[1-j.s],cit:1,side:1-j.s,hp:1};B.shots.push({x:72,y:CITY[j.s],tg:v,d:j.d*(v.cit?1:2),k:'rock',side:j.s,v:170});FXV.snd('shot')}}
 B.jobs=B.jobs.filter(j=>!j.done);
 for(const z of B.zones){z.t-=dt;for(const v of alive(1-z.s))if(sq(v.x-z.x,v.y-z.y)<=z.r){v.hp-=z.d*dt;v.pois=.2;if(v.hp<=0){v.hp=.01;hurt(v,5)}}}
 B.zones=B.zones.filter(z=>z.t>0);
 const list=B.tick%2?B.u:[...B.u].reverse();
 for(const u of list){
  u.hit=Math.max(0,u.hit-dt);u.sw=Math.max(0,u.sw-dt*4);if(u.pois)u.pois=Math.max(0,u.pois-dt);
  if(u.hp<=0){u.dead+=dt;continue}
  if(u.life>0){u.life-=dt;if(u.life<=0){u.hp=0;u.dead=.3;FXV.burst(u.x,u.y,['#b58be8','#fff'],8);continue}}
  if(u.charm>0){u.charm-=dt;if(u.charm<=0){u.charm=0;u.side=1-u.side;u.tg=null}}
  if(!u.bld&&B.t>32)u.hp=Math.max(.5,u.hp-u.max*.03*dt*(1+(B.t-32)*.15));
  if(u.stun>0){u.stun-=dt;if(u.stun<=0)u.ice=0;continue}
  if(u.bld){
   if(u.type==='trap'){const v=alive(1-u.side).find(v=>v.leap<=0&&dist(u,v)<12);if(v){u.hp=0;u.dead=1;u.used=1;for(const w of alive(1-u.side))if(dist(u,w)<22)w.stun=Math.max(w.stun,1.6);boom(u.x,u.y,22,85*bmul(B.round),u.side);FXV.shake()}continue}
   if(B.mute[u.side]>0)continue;u.t-=dt;
   if(u.type==='tower'&&u.t<=0){const v=alive(1-u.side).filter(v=>dist(u,v)<=u.rng).sort((a,b)=>dist(u,a)-dist(u,b))[0];if(v){u.t=u.cd;u.sw=1;shoot(u,v,u.atk,'arrow',170);FXV.snd('shot')}}
   if(u.type==='catapult'&&u.t<=0){u.t=u.cd;u.sw=1;const l=blds(1-u.side).sort((a,b)=>dist(u,a)-dist(u,b)),v=l[0]||cen(u,1-u.side);shoot(u,v,u.atk*(v.cit?.55:1.5),'rock',110);FXV.snd('shot')}
   continue}
  if(B.win!==null)continue;
  const es=1-u.side,foes=alive(es),rage=B.rage[u.side]>0,sl=B.slow[u.side]>0?.5:1;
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
  u.t-=dt*sl*(rage?1.85:1)*(u.type==='berserk'?1+(1-u.hp/u.max):1);u.ab-=dt*sl;
  if(u.type==='knight'&&u.ab<=0&&d<34){u.ab=6;u.sh+=u.max*.2;for(const v of foes)if(dist(u,v)<34&&v.leap<=0){v.tg=u;v.taunt=2.5}FXV.ring(u.x,u.y,16,'#ffc83d');FXV.snd('clang')}
  if(u.type==='healer'&&u.ab<=0){const w=alive(u.side).filter(v=>v.hp<v.max*.95).sort((a,b)=>a.hp/a.max-b.hp/b.max)[0];if(w){u.ab=2.5;const h=Math.min(w.max-w.hp,36*u.m);w.hp+=h;u.sw=1;FXV.say(w.x,w.y,'+'+Math.round(h),'#8cf07a');FXV.burst(w.x,w.y,['#8cf07a','#e9ffd8'],8,22);FXV.snd('heal')}}
  const reach=u.rng+(e.cit?4:0);
  if(d>reach){const v=u.spd*sl*(rage?1.35:1)*dt;u.x+=(e.x-u.x)/d*v;u.y+=(e.y-u.y)/d*v;u.walk+=dt*11*sl;u.mv=1}
  else{u.mv=0;
   if(u.type==='mage'&&u.ab<=0&&!e.cit){u.ab=5;u.sw=1;shoot(u,e,58*u.m,'ball',85);FXV.snd('cast')}
   else if(u.t<=0){u.t=u.cd;u.sw=1;u.n++;
    if(u.rng>30){const k=u.type==='archer'?'arrow':u.type==='mage'?'bolt':'holy',tg=u.type==='archer'&&u.n%4===0&&foes.length>1?[...foes].sort((a,b)=>dist(u,a)-dist(u,b)).slice(0,3):[e];for(const q of tg)shoot(u,q,u.atk*(q.bld||q.cit?.7:1),k);FXV.snd('shot')}
    else{let q=1;const crit=u.type==='rogue'&&u.n%4===0||u.ch;if(crit)q=u.ch?3:2;u.ch=0;if(u.type==='sapper'&&(e.bld||e.cit))q=3;hurt(e,u.atk*q,u,crit||q>2);FXV.burst(e.x,e.y,'#fff6e0',3,30);FXV.snd(crit?'crit':'hit')}}}}
 const L=B.u.filter(u=>u.hp>0&&u.leap<=0&&u.jump<=0&&u.type!=='trap');
 for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const a=L[i],b=L[j];if(a.bld&&b.bld)continue;if((a.bld||b.bld)&&a.side===b.side)continue;
  let dx=b.x-a.x,dy=b.y-a.y,d=sq(dx,dy);const R=a.bld||b.bld?16:14;if(d<R){if(d<.1){dx=rr()-.5;dy=.5;d=sq(dx,dy)}const k=(R-d)/d*(a.bld||b.bld?.9:.35);
   if(!a.bld){a.x-=dx*k;a.y-=dy*k;if(b.bld&&a.tg!==b&&a.taunt<=0){a.tg=b;a.think=1.6}}if(!b.bld){b.x+=dx*k;b.y+=dy*k;if(a.bld&&b.tg!==a&&b.taunt<=0){b.tg=a;b.think=1.6}}}}
 for(const u of L)if(!u.bld){u.x=clamp(u.x,11,133);u.y=clamp(u.y,37,155)}
 for(const s of B.shots){const q=s.tg,dx=q.x-s.x,dy=q.y-s.y,d=sq(dx,dy),v=s.v*dt;s.dx=dx;s.dy=dy;
  if(s.k!=='rock'&&s.k!=='ball'){const g=B.u.find(w=>w.type==='shielder'&&w.side!==s.side&&w.hp>0&&w!==q&&sq(w.x-s.x,w.y-s.y)<13);if(g){s.done=1;hurt(g,s.d*.5,s.src);FXV.snd('clang');continue}}
  if(d<=v+2){s.done=1;if(s.k==='ball')boom(q.x,q.y,20,s.d,s.side,.6);else{hurt(q,s.d*(s.k!=='rock'&&q.type==='shielder'?.5:1),s.src);if(s.k==='rock'){FXV.burst(q.x,q.y,['#a3b4bf','#8a5230','#ffc83d'],14,60);FXV.snd('boom')}}}else{s.x+=dx/d*v;s.y+=dy/d*v}}
 B.shots=B.shots.filter(s=>!s.done);
 if(B.win===null){const a=alive(0).length,b=alive(1).length;
  if(B.cit[0]<=0||B.cit[1]<=0)B.win=B.cit[0]<=0?(B.cit[1]<=0?2:1):0;
  else if(!a&&!b)B.win=2;
  else if(!a||!b){if(!B.siege)B.siege=B.t;if(B.t-B.siege>=SIEGE)B.win=a?0:1}
  else B.siege=0}}
function settle(p,s){p.hp=Math.round(B.cit[s]);for(const e of B.u)if(e.bid){const b=p.blds.find(q=>q.id===e.bid);if(!b)continue;if(e.type==='trap'){if(e.used)p.blds=p.blds.filter(q=>q!==b)}else b.hp=Math.round(e.hp/e.max*1000)/1000}}
if(typeof module!=='undefined')module.exports={};
