/* Правила и бой. Без картинок, без текстов и без Math.sin/hypot: одинаковый ход боя на любых устройствах. */
const TICK=1/60,SIEGE=6,EMAX=100,ECOST=[0,35,100];
const rnd=n=>Math.random()*n,pick=a=>a[Math.floor(rnd(a.length))],clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const U={
knight:{cost:3,row:0,hp:330,atk:16,cd:1.1,rng:17,spd:26},
berserk:{cost:3,row:0,hp:255,atk:26,cd:1,rng:17,spd:34},
shielder:{cost:2,row:0,hp:345,atk:16,cd:1.1,rng:17,spd:24},
yeti:{cost:4,row:0,hp:445,atk:29,cd:1.4,rng:18,spd:24},
conq:{cost:5,row:0,hp:420,atk:30,cd:1.1,rng:17,spd:31},
seal:{cost:4,row:0,hp:330,atk:31,cd:1,rng:17,spd:36},
spirit:{cost:3,row:0,hp:215,atk:20,cd:1,rng:17,spd:33},
rogue:{cost:3,row:1,hp:190,atk:25,cd:.8,rng:17,spd:44},
rider:{cost:3,row:1,hp:425,atk:34,cd:1,rng:17,spd:52},
sapper:{cost:2,row:1,hp:510,atk:34,cd:1,rng:17,spd:36},
bomber:{cost:2,row:1,hp:410,atk:10,cd:1,rng:17,spd:62},
drummer:{cost:3,row:1,hp:260,atk:15,cd:1.1,rng:52,spd:24},
thief:{cost:3,row:1,hp:290,atk:28,cd:.8,rng:17,spd:44},
archer:{cost:2,row:2,hp:102,atk:10.4,cd:1,rng:80,spd:24},
mage:{cost:3,row:2,hp:120,atk:12.6,cd:1.3,rng:66,spd:22},
healer:{cost:2,row:2,hp:155,atk:11,cd:1.2,rng:64,spd:24},
harpoon:{cost:3,row:2,hp:175,atk:25,cd:1.6,rng:70,spd:23},
snowman:{cost:2,row:2,hp:135,atk:8.5,cd:1,rng:66,spd:23},
cannon:{cost:4,row:2,hp:138,atk:21,cd:2.6,rng:92,spd:16},
shaman:{cost:3,row:2,hp:165,atk:12,cd:1.2,rng:64,spd:23},
walrus:{cost:4,row:0,hp:410,atk:22,cd:1.3,rng:17,spd:20},
paladin:{cost:4,row:0,hp:400,atk:24,cd:1.1,rng:17,spd:25},
spear:{cost:2,row:0,hp:310,atk:26,cd:1.15,rng:27,spd:27},
mammoth:{cost:5,row:0,hp:540,atk:30,cd:1.9,rng:20,spd:17},
duel:{cost:3,row:0,hp:285,atk:26,cd:.9,rng:17,spd:33},
muskox:{cost:3,row:0,hp:390,atk:26,cd:1.1,rng:17,spd:38},
icekn:{cost:3,row:0,hp:380,atk:17,cd:1.1,rng:17,spd:25},
leech:{cost:3,row:0,hp:290,atk:25,cd:.95,rng:17,spd:32},
musher:{cost:4,row:1,hp:310,atk:24,cd:1,rng:17,spd:38},
owl:{cost:3,row:1,hp:440,atk:35,cd:.9,rng:17,spd:46},
banner:{cost:3,row:1,hp:590,atk:27,cd:1.1,rng:17,spd:24},
skier:{cost:3,row:1,hp:200,atk:19,cd:.9,rng:56,spd:42},
dancer:{cost:4,row:1,hp:460,atk:34,cd:.85,rng:17,spd:36},
xbow:{cost:3,row:2,hp:125,atk:19,cd:1.7,rng:86,spd:22},
icemage:{cost:4,row:2,hp:130,atk:12,cd:1.3,rng:66,spd:22},
firearch:{cost:3,row:2,hp:118,atk:11,cd:1,rng:74,spd:24},
summoner:{cost:4,row:2,hp:170,atk:12,cd:1.3,rng:62,spd:22},
monk:{cost:2,row:2,hp:165,atk:12,cd:1.2,rng:60,spd:24},
zapper:{cost:4,row:2,hp:130,atk:16,cd:1.4,rng:64,spd:22},
hexer:{cost:3,row:2,hp:145,atk:11,cd:1.3,rng:64,spd:22},
bear:{cost:4,row:0,hp:415,atk:26,cd:1.2,rng:18,spd:27},
turtle:{cost:3,row:0,hp:370,atk:17,cd:1.2,rng:17,spd:18},
hammer:{cost:3,row:0,hp:345,atk:24,cd:1.3,rng:17,spd:26},
halberd:{cost:3,row:0,hp:355,atk:25,cd:1.15,rng:23,spd:26},
gladi:{cost:3,row:0,hp:320,atk:22,cd:1.05,rng:17,spd:30},
snowball:{cost:3,row:0,hp:330,atk:20,cd:1.1,rng:17,spd:25},
jarl:{cost:4,row:0,hp:380,atk:26,cd:1.1,rng:17,spd:28},
crab:{cost:3,row:0,hp:375,atk:23,cd:1.1,rng:17,spd:24},
wolf:{cost:2,row:1,hp:365,atk:28,cd:.85,rng:17,spd:50},
harpy:{cost:3,row:1,hp:430,atk:36,cd:.9,rng:17,spd:48},
lantern:{cost:3,row:1,hp:620,atk:27,cd:1.1,rng:17,spd:24},
rocket:{cost:4,row:1,hp:300,atk:24,cd:1,rng:17,spd:36},
were:{cost:4,row:1,hp:375,atk:26,cd:.95,rng:17,spd:36},
hedge:{cost:2,row:1,hp:440,atk:22,cd:1,rng:17,spd:32},
slinger:{cost:2,row:2,hp:138,atk:12,cd:1,rng:70,spd:26},
sniper:{cost:4,row:2,hp:88,atk:30,cd:2.8,rng:112,spd:18},
herbal:{cost:3,row:2,hp:200,atk:16,cd:1.2,rng:62,spd:23},
windm:{cost:3,row:2,hp:180,atk:18,cd:1.1,rng:66,spd:23},
astra:{cost:4,row:2,hp:130,atk:12,cd:1.3,rng:66,spd:22},
bell:{cost:3,row:2,hp:170,atk:11,cd:1.2,rng:56,spd:22},
husky:{hid:1,cost:0,row:0,hp:105,atk:15,cd:.7,rng:17,spd:56},
penguin:{hid:1,cost:0,row:0,hp:120,atk:13,cd:.8,rng:16,spd:42},
ghost:{hid:1,cost:0,row:0,hp:170,atk:22,cd:.9,rng:17,spd:38},
golem:{hid:1,cost:0,row:0,hp:430,atk:27,cd:1.4,rng:18,spd:20},
/* боссы экспедиции: огромные, big во сколько раз больше обычного бойца */
titan:{hid:1,boss:2.6,cost:0,row:0,hp:3400,atk:70,cd:1.7,rng:34,spd:13},
queen:{hid:1,boss:2.2,cost:0,row:2,hp:2500,atk:46,cd:1.5,rng:84,spd:12},
tusk:{hid:1,boss:2.4,cost:0,row:0,hp:3000,atk:58,cd:1.5,rng:32,spd:20}};
const BOSSES=['titan','queen','tusk'];
const TYPES=Object.keys(U).filter(k=>!U[k].hid);
const BL={
wall:{cost:2,hp:620},tower:{cost:4,hp:240,atk:21,cd:1.1,rng:74},trap:{cost:2,hp:1},decoy:{cost:1,hp:125},dome:{cost:3,hp:170},
fire:{cost:3,hp:180,rng:33},totem:{cost:3,hp:190,rng:40},catapult:{cost:4,hp:170,atk:52,cd:4},barracks:{cost:4,hp:220},
/* открываются на своей базе, а с другом доступны всем */
blower:{cost:4,hp:210,atk:13,cd:2.4,rng:64},igloo:{cost:3,hp:230,cd:3.5},horn:{cost:3,hp:190,cd:8,rng:62},mine:{cost:4,hp:200},coil:{cost:5,hp:200,atk:19,cd:2,rng:68},portal:{cost:5,hp:230,cd:8},gen:{cost:4,hp:180},geyser:{cost:5,hp:190,atk:40,cd:5.5,rng:112}};
const BTYPES=Object.keys(BL),BNEW=Object.keys(BPRICE),BOLD=BTYPES.filter(t=>!BNEW.includes(t));
/* что игрок может строить: allow задан против бота и в рейтинге, а с другом открыто всё. На All-in доходные постройки ни к чему */
const canBld=p=>(p.allow?BTYPES.filter(t=>!BNEW.includes(t)||p.allow.includes(t)):BTYPES).filter(t=>!G||!G.allin||t!=='mine'&&t!=='barracks');
/* aim: радиус прицела для навыка и ультиматива, 0 значит без прицела; at: цвет обычного выстрела */
const HERO={
guard:{aim:[0,0],at:'#ffc83d'},witch:{aim:[17,30],at:'#ff8a2a'},chief:{aim:[0,0],at:'#e8492f'},engineer:{aim:[14,0],at:'#ffc83d',own:1},
illusion:{aim:[0,0],at:'#b58be8'},necro:{aim:[0,0],at:'#7cc54b'},spy:{aim:[0,0],at:'#d9e3e6'},storm:{aim:[0,0],at:'#6df0e6'},
frost:{aim:[16,38],at:'#bfeaff'},druid:{aim:[0,0],at:'#7cc54b'},giant:{aim:[18,0],at:'#93a0a8'},vampire:{aim:[0,0],at:'#a82b3a'},
alchemist:{aim:[19,34],at:'#b6e36b'},wind:{aim:[28,0],at:'#dff6ff'},bard:{aim:[0,0],at:'#ff9ec4'},gunner:{aim:[0,0],at:'#ffc83d'},
chrono:{aim:[0,0],at:'#35b5a5'},beast:{aim:[0,0],at:'#c08a3a'},emperor:{aim:[0,0],at:'#ffc83d'},yeti:{aim:[0,0],at:'#dff6ff'},
whaler:{aim:[0,0],at:'#d9e3e6'},explorer:{aim:[32,0],at:'#ff8a2a'},oracle:{aim:[12,0],at:'#7df5c0'},captain:{aim:[14,0],at:'#8fe8d8'},
dawn:{aim:[24,0],at:'#ffe58a'},shade:{aim:[0,0],at:'#8a6ad8'},miner:{aim:[16,0],at:'#ffb02a'},keeper:{aim:[10,0],at:'#fff3b0',ax:'h'},
hunter:{aim:[0,0],at:'#8ccc5c'},runes:{aim:[26,0],at:'#6df0e6'},plague:{aim:[0,0],at:'#b6e36b'},dragon:{aim:[12,0],at:'#ff7a2a',ax:'v'},
abbot:{aim:[0,0],at:'#ffb35c'},mirror:{aim:[0,0],at:'#dff6ff'},dice:{aim:[0,0],at:'#ff5a7a'},general:{aim:[0,0],at:'#ffc83d'},
cook:{aim:[28,0],at:'#ffb8a0'},tinker:{aim:[0,0],at:'#c08a3a'},raven:{aim:[0,0],at:'#7a6ab8'},tide:{aim:[26,0],at:'#4fc8f5'},
smith:{aim:[0,0],at:'#ff8a3a'},astro:{aim:[24,0],at:'#c9b6f2'},thorn:{aim:[30,0],at:'#e06aa8'},magnet:{aim:[34,46],at:'#ff6a6a'},
boar:{aim:[14,0],at:'#d8a878',ax:'v'},banshee:{aim:[32,0],at:'#a8e8dc'},mason:{aim:[10,0],at:'#d9e3e6',own:1},phoenix:{aim:[0,0],at:'#ff9a3a'}};
const HEROES=Object.keys(HERO);
const BOONS={rich:1,tax:1,atk:1,hp:1,cap:1,bcap:1,energy:1,hero:1,cit:1,crit:1,leech:1,shield:1,roll:1,spikes:1,siege:1,thorns:1,star:1},BOONK=Object.keys(BOONS);
/* находки экспедиции: сильнее обычных наград, действуют весь поход, бывают и у врагов */
const RELICS={xfrost:1,xblast:1,xghost:1,xgiant:1,xaim:1,xrush:1,xpeng:1,xmeteor:1,xtime:1,xcap:2,xgold:2,xlife:2,xbuild:1,xfire:1,xvolt:1,xbear:1},RELK=Object.keys(RELICS);
/* прокачка: доля прибавки за уровень. power навыки, attack и speed выстрелы героя, energy энергия, armor цитадель, command войско */
const LVK={power:.05,attack:.14,speed:.07,energy:.05,armor:.04,command:.01};
const lvOf=(h,l)=>{const o={};STATS.forEach((k,i)=>o[k]=((l&&l[i])||0)*(FAV[h]===k?1.5:1)*LVK[k]);return o};
const DIFFS=['easy','norm','hard'];
const MULT=[0,1,1.85,3.42],mult=s=>MULT[s],bmul=r=>1+.13*(r-1),smul=r=>1+.24*(r-1);
/* один и тот же матч у обоих игроков: состав бойцов и погода берутся из seed */
function hash(a,b){let t=Math.imul((a|0)^0x9E3779B9,0x85EBCA6B)+Math.imul((b|0)+0x3C6EF372,0xC2B2AE35)|0;t^=t>>>15;t=Math.imul(t,0x2C1B3C6D);t^=t>>>12;t=Math.imul(t,0x297A2D39);t^=t>>>15;return t>>>0}
/* режим блокировок: вместо запрещённого бойца приходит другой из того же ряда */
function poolBan(seed,n,ban){const base=poolOf(seed,n),p=base.filter(t=>!ban.includes(t)),o=TYPES.filter(t=>t!=='conq'&&!base.includes(t)&&!ban.includes(t)).sort((a,b)=>hash(seed,TYPES.indexOf(a)+31)-hash(seed,TYPES.indexOf(b)+31));
 for(const b of base.filter(t=>ban.includes(t))){const i=Math.max(0,o.findIndex(t=>U[t].row===U[b].row));if(o.length)p.push(o.splice(i,1)[0])}return p.sort((a,b)=>TYPES.indexOf(a)-TYPES.indexOf(b))}
function poolOf(seed,n=12){const e=n>13?4:3;const front=TYPES.filter(t=>U[t].row===0),back=TYPES.filter(t=>U[t].row===2),o=l=>[...l].sort((a,b)=>hash(seed,TYPES.indexOf(a)+7)-hash(seed,TYPES.indexOf(b)+7)),must=['conq',...o(front.filter(t=>t!=='conq')).slice(0,e),...o(back).slice(0,e)];return[...must,...o(TYPES.filter(t=>!must.includes(t))).slice(0,n-must.length)].sort((a,b)=>TYPES.indexOf(a)-TYPES.indexOf(b))}

/* ---------- Подготовка ---------- */
let G=null,B=null,uid=1;
const citOf=bs=>Math.round(CITMAX*(1+.06*(bs?bs[0]:0))),maxOf=p=>p.max||CITMAX;
const newP=(h,name,lv,bs)=>({lv:lv||LV0(),bs:bs||null,max:citOf(bs),hp:citOf(bs),gold:0,hero:h,name,units:[],blds:[],shop:[],last:[],disc:0,boons:[],offer:null,free:0,out:[],order:'charge'});
const has=(p,b)=>p.boons.filter(x=>x===b).length;
const foeP=p=>G.p[0]===p?G.p[1]:G.p[0],lost=p=>foeP(p).out;
/* клетка доступна: своя и не захвачена врагом, либо захваченная мной в его первом ряду (r=-1) */
const ownCell=(p,r,c)=>r===-1?p.out.includes(c):r>=0&&r<ROWS&&!blkd(r,c)&&!(r===0&&lost(p).includes(c));
const cap=p=>G.allin?COLS*ROWS:K.cap(G.round)+K.capB*(has(p,'cap')+2*has(p,'xcap')+(p.hero==='general'?1:0)),bcap=p=>G.allin?COLS*ROWS:K.bcap(G.round)+K.bcapB*(has(p,'bcap')+(p.hero==='mason'?1:0)),kN=n=>Math.round(n*K.k);
/* в драфте у каждого свой отряд, в остальных режимах набор бойцов общий */
const poolP=p=>p.pool||G.pool;
const deal=p=>{p.shop=Array.from({length:K.shop},()=>{const L=poolP(p),t=pick(L);return t==='conq'&&(G.round<2||Math.random()<.45)?pick(L.filter(x=>x!=='conq')):t})};
function pay(p,extra=0){
 if(G.allin){p.offer=null;p.order='charge';return}
 if(G.round===1&&p.bs)p.gold+=kN(p.bs[3]);
 p.gold+=(G.round===1?K.first:K.inc(G.round))+kN(extra)+K.tax*has(p,'tax')+(p.hero==='explorer'?kN(1):p.hero==='dice'?Math.floor(Math.random()*(1+kN(3))):0)+Math.round(K.inc(G.round)*.25*has(p,'xgold'))+(G.round>1&&p.blds.some(b=>b.type==='mine'&&b.hp>0)?kN(1):0);
 p.disc=p.blds.some(b=>b.type==='barracks'&&b.hp>0)?2:0;p.free=2*has(p,'roll');
 /* лишний боец решает бой сильнее любой другой награды, поэтому он один и достаётся только тому, чья цитадель слабее */
 p.offer=G.mode!=='exp'&&G.round%2===0&&G.round<=8?BOONK.filter(b=>!(has(p,b)&&['cap','bcap','roll'].includes(b))&&!(b==='cit'&&p.hp>maxOf(p)*.8)&&!(b==='cap'&&p.hp>=Math.max(...G.p.map(q=>q.hp)))).sort(()=>Math.random()-.5).slice(0,3):null;
 deal(p)}
function takeBoon(p,b){if(!p.offer||!p.offer.includes(b))return false;p.offer=null;p.boons.push(b);if(b==='rich')p.gold+=K.rich;if(b==='tax')p.gold+=K.tax;if(b==='cit')p.hp=Math.min(maxOf(p),p.hp+maxOf(p)*.2);if(b==='roll')p.free+=2;if(b==='star'){const u=p.units.filter(u=>u.star===1).sort((a,b)=>(b.f?1:0)-(a.f?1:0)||U[b.type].cost-U[a.type].cost)[0];if(u){u.star=2;merge(p)}else p.gold+=5}return true}
function reroll(p){if(p.free>0)p.free--;else if(p.gold>=1)p.gold--;else return false;deal(p);return true}
const field=p=>p.units.filter(u=>u.f),bench=p=>p.units.filter(u=>!u.f);
const atF=(p,r,c)=>p.units.find(u=>u.f&&u.r===r&&u.c===c)||p.blds.find(b=>b.r===r&&b.c===c),atB=(p,c)=>p.units.find(u=>!u.f&&u.c===c);
/* столбцы по порядку: f=0 от середины, f=1 от краёв; ряды: 0 первый, 1 средние, 2 последний */
const colsBy=(f=0)=>Array.from({length:COLS},(_,i)=>i).sort((a,b)=>Math.abs(Math.abs(2*a-COLS+1)/(COLS-1)-f)-Math.abs(Math.abs(2*b-COLS+1)/(COLS-1)-f)||a-b);
const rowsBy=l=>{const o=[];l.forEach((v,i)=>{if(v<0)o.push(v);else if(v===0)o.push(0);else if(v===2)o.push(ROWS-1);else{const m=Array.from({length:ROWS-2},(_,q)=>q+1);if(l[0]===2)m.reverse();else if(i===0&&l[1]===2)m.reverse();o.push(...m)}});return o};
const cellBy=(p,rows,cs=colsBy(),ok)=>{for(const r of rows)for(const c of cs)if(ownCell(p,r,c)&&!atF(p,r,c)&&(!ok||ok(r,c)))return{r,c};return null};
/* ---------- Проход ----------
   Стена вытянута вдоль ряда или, если повёрнута, вдоль столбца. SEG половина её длины, SEGR толщина с запасом на бойца; остальные постройки круглые. */
const SEG=7,SEGR=9,BLDR=16;
const wallAt=(b,x,y)=>b.rot?{x:b.x,y:clamp(y,b.y-SEG,b.y+SEG)}:{x:clamp(x,b.x-SEG,b.x+SEG),y:b.y};
/* сколько клеток и построек на половине игрока оказались замурованы: туда не дойти от вражеской половины */
let PASS={n:-1};
function sealed(p){const g=2,y0=cell(1,0,0).y,w=Math.ceil(GW/g),h=Math.ceil((YB-y0)/g)+1;
 if(PASS.n!==MAPN){const m=new Uint8Array(w*h);for(let j=0;j<h;j++)for(let i=0;i<w;i++){const x=i*g,y=y0+j*g;m[j*w+i]=x>=11&&x<=GW-11&&y<=YB&&!hitObs(x,y,4)?1:0}PASS={n:MAPN,m}}
 const m=PASS.m.slice(),solid=p.blds.filter(b=>b.type!=='trap'&&b.r>=0);
 for(const b of solid){const q={...cell(0,b.r,b.c),rot:b.rot},wl=b.type==='wall',R=BLDR+2;for(let j=Math.max(0,Math.floor((q.y-R-y0)/g));j<=Math.min(h-1,Math.ceil((q.y+R-y0)/g));j++)for(let i=Math.max(0,Math.floor((q.x-R)/g));i<=Math.min(w-1,Math.ceil((q.x+R)/g));i++){const x=i*g,y=y0+j*g,c=wl?wallAt(q,x,y):q;if((x-c.x)*(x-c.x)+(y-c.y)*(y-c.y)<(wl?(SEGR+1.2)*(SEGR+1.2):(BLDR+1.2)*(BLDR+1.2)))m[j*w+i]=0}}
 const st=[];for(let i=0;i<w;i++)if(m[i]===1){m[i]=2;st.push(i)}
 while(st.length){const k=st.pop(),i=k%w;for(const n of[i?k-1:-1,i<w-1?k+1:-1,k-w,k+w])if(n>=0&&n<w*h&&m[n]===1){m[n]=2;st.push(n)}}
 const open=(q,R)=>{for(let j=Math.max(0,Math.floor((q.y-R-y0)/g));j<=Math.min(h-1,Math.ceil((q.y+R-y0)/g));j++)for(let i=Math.max(0,Math.floor((q.x-R)/g));i<=Math.min(w-1,Math.ceil((q.x+R)/g));i++)if(m[j*w+i]===2&&(i*g-q.x)*(i*g-q.x)+(y0+j*g-q.y)*(y0+j*g-q.y)<=R*R)return true;return false};
 let n=0;for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++){if(blkd(r,c))continue;const b=solid.find(v=>v.r===r&&v.c===c);if(b&&b.type==='wall')continue;if(!open(cell(0,r,c),b?BLDR+5:5))n++}return n}
/* можно ли изменить расстановку построек действием f, не замуровав ничего нового; если нельзя, возвращает всё назад */
function keepPass(p,f){const all=[...p.units,...p.blds].map(u=>[u,u.r,u.c,u.f,u.rot]),n=sealed(p);f();if(sealed(p)<=n)return true;for(const[u,r,c,o,t]of all){u.r=r;u.c=c;if(o!==undefined)u.f=o;if(t===undefined)delete u.rot;else u.rot=t}return false}
/* клетка для постройки b (она пока снята с поля), которая никого не замурует */
const bldCell=(p,b,cs)=>{const n=sealed(p);return cellBy(p,rowsBy(BROW[b.type]),cs||colsBy(BCOL[b.type]),b.type==='trap'?null:(r,c)=>{const o=[b.r,b.c],had=p.blds.includes(b);if(!had)p.blds.push(b);b.r=r;b.c=c;const k=sealed(p);b.r=o[0];b.c=o[1];if(!had)p.blds.pop();return k<=n})};
const turn=(p,b)=>keepPass(p,()=>{b.rot=b.rot?0:1});
const freeCell=(p,t,out)=>cellBy(p,rowsBy([out?[-1,0,1,2]:[0,1,2],[1,0,2],[2,1,0]][U[t].row]));
/* враг захватил клетку: кто на ней стоял, уходит на другую */
function evict(p){for(const u of[...p.units.filter(u=>u.f),...p.blds])if(!ownCell(p,u.r,u.c)){const b=!!BL[u.type];u.r=-9;const q=b?bldCell(p,u,colsBy()):freeCell(p,u.type);if(q)Object.assign(u,q);else if(b)p.blds=p.blds.filter(v=>v!==u);else{u.f=false;u.r=0;u.c=-1;for(let c=0;c<BENCH;c++)if(!atB(p,c)){u.c=c;break}if(u.c<0)sell(p,u)}}}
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
/* All-in: любой боец даром, но не больше двух одинаковых */
const ALLMAX=2,left2=(p,t)=>ALLMAX-p.units.filter(u=>u.type===t).length;
function allPut(p,t,at){if(left2(p,t)<=0)return'two';const u={id:uid++,type:t,star:1,f:false,r:0,c:-1,paid:0};
 if(at){if(!at.f||at.r<0)return'field';if(!ownCell(p,at.r,at.c))return'lost';if(atF(p,at.r,at.c))return'taken';Object.assign(u,{f:true,r:at.r,c:at.c})}
 else{const q=freeCell(p,t);if(!q)return'room';Object.assign(u,{f:true},q)}p.units.push(u);return{u}}
/* расставить войско самому: смесь рядов, танки впереди, стрелки сзади. keep: не трогать то, что уже стоит */
function autoAll(p,smart=true){const room=()=>COLS*ROWS-BLK.length-field(p).length-p.blds.length,w=t=>U[t].cost+rnd(smart?1.6:6),row=[0,1,2].map(r=>TYPES.filter(t=>t!=='conq'&&U[t].row===r).flatMap(t=>[t,t]).map(t=>[w(t),t]).sort((a,b)=>b[0]-a[0]).map(x=>x[1]));
 if(smart&&!p.blds.length){const l=canBld(p).filter(t=>!['decoy','wall','trap'].includes(t));for(let i=0;i<7;i++){const r=build(p,i<2?'dome':pick(l));if(!r.b)break}}
 const per=[Math.ceil(COLS*1.7),Math.ceil(COLS*1.2),99];for(const r of[0,1,2]){let n=0;for(const t of row[r]){if(room()<=0||n>=per[r])break;if(left2(p,t)>0&&allPut(p,t).u)n++}}
 for(const r of[1,0])for(const t of row[r])if(room()>0&&left2(p,t)>0)allPut(p,t);if(smart)polish(p)}
const price=u=>u.star===1?(u.paid||U[u.type].cost):U[u.type].cost*(u.star===2?3:9)-u.star+1;
function sell(p,u){p.gold+=price(u);p.units=p.units.filter(v=>v!==u)}
const BROW={blower:[0,1,2],igloo:[2,1,0],horn:[1,2,0],mine:[2,1,0],coil:[1,0,2],portal:[1,2,0],gen:[2,1,0],geyser:[2,1,0],wall:[0,1,2],tower:[1,2,0],trap:[0,1,2],decoy:[0,1,2],dome:[1,2,0],fire:[1,2,0],totem:[0,1,2],catapult:[2,1,0],barracks:[2,1,0]};
const BCOL={blower:.33,igloo:.33,horn:0,mine:1,coil:.4,portal:.7,gen:1,geyser:.66,wall:0,tower:.6,trap:.6,decoy:.66,dome:0,fire:0,totem:.6,catapult:1,barracks:1};
function build(p,t,at){
 if(p.gold<BL[t].cost&&!G.allin)return'gold';if(p.blds.length>=bcap(p))return'cap';if(['barracks','mine'].includes(t)&&p.blds.some(b=>b.type===t))return'one';if(!canBld(p).includes(t))return'gold';
 if(at){if(!at.f||at.r<0)return'field';if(!ownCell(p,at.r,at.c))return'lost';if(atF(p,at.r,at.c))return'taken'}
 const b={id:uid++,type:t,hp:1,r:-9,c:0,nw:G.round},q=at||bldCell(p,b);if(!q)return'room';if(t==='decoy')b.as=pick(poolP(p));
 p.blds.push(b);if(!keepPass(p,()=>{b.r=q.r;b.c=q.c})){p.blds.pop();return'seal'}
 if(!G.allin)p.gold-=BL[t].cost;if(t==='barracks')p.disc=2;return{b}}
const fixCost=b=>b.hp>=.995?0:Math.max(1,Math.ceil(BL[b.type].cost*(1-b.hp)*.5));
const scrap=b=>b.nw===G.round?BL[b.type].cost:b.hp<=0?0:Math.floor(BL[b.type].cost*b.hp/2);
function fix(p,b){const c=fixCost(b);if(p.gold<c)return false;p.gold-=c;b.hp=1;return true}
function raze(p,b){p.gold+=scrap(b);p.blds=p.blds.filter(v=>v!==b);if(b.type==='barracks')p.disc=0}
function fill(p){let n=0;for(const u of bench(p).sort((a,b)=>b.star-a.star)){if(field(p).length>=cap(p))break;const q=freeCell(p,u.type);if(q){Object.assign(u,{f:true},q);n++}}return n}
const armyOf=p=>({hero:p.hero,lv:p.lv,...(p.bs?{bs:p.bs}:{}),boons:p.boons,order:p.order,units:field(p).map(u=>({type:u.type,star:u.star,r:u.r,c:u.c,...(u.mul?{mul:u.mul}:{}),...(PTS.length&&PTS[u.pt]?{pt:u.pt}:{})})),blds:p.blds.filter(b=>b.hp>0).map(b=>({id:b.id,type:b.type,hp:b.hp,r:b.r,c:b.c,as:b.as,...(b.rot?{rot:1}:{})}))});
/* что враг увидит в следующем раунде: обманка выглядит бойцом, ловушки не видно */
const scoutOf=a=>[...a.units,...a.blds.map(b=>b.type==='decoy'?{type:b.as,star:1,r:b.r,c:b.c,fake:1}:{type:b.type,b:1,r:b.r,c:b.c,rot:b.rot?1:0,fake:b.type==='trap'?1:0})];

/* ---------- Бот ---------- */
/* уровни героя бота: доля от вложенного игроком, раскиданная случайно */
function botLv(mine,diff){const l=LV0();let n=Math.round(mine.reduce((a,b)=>a+b,0)*{easy:0,norm:.3,hard:.7}[diff]);while(n>0){const i=Math.floor(rnd(6));if(l[i]<STATMAX){l[i]++;n--}}return l}
function botPrep(p,smart){
 if(G.allin){p.units=[];p.blds=[];p.order='charge';return autoAll(p,smart)}
 if(p.offer)takeBoon(p,smart?[...p.offer].sort((a,b)=>'star cap atk hp leech crit tax shield energy rich siege hero thorns bcap cit roll spikes'.indexOf(a)-'star cap atk hp leech crit tax shield energy rich siege hero thorns bcap cit roll spikes'.indexOf(b))[0]:pick(p.offer));
 const val=t=>{const same=p.units.filter(u=>u.type===t),n1=same.filter(u=>u.star===1).length,front=p.units.filter(u=>U[u.type].row===0).length,all=p.units.length;
  let v=1+same.length*1.2+(n1===2?5:0);if(front<all*.4&&U[t].row===0)v+=3;if(['healer','drummer','banner','monk','herbal','bell','lantern'].includes(t)&&(same.length>1||all<3))v-=3;if(t==='sapper'&&(same.length||!p.foeB))v-=2;return v};
 for(const b of p.blds)if(b.hp<.6&&fixCost(b)<=p.gold-3)fix(p,b);
 const want=p.plan||(p.plan=smart?pick([['wall','tower','decoy','trap','fire'],['tower','wall','totem','trap','dome'],['barracks','wall','tower','decoy','trap'],['trap','catapult','wall','tower','dome'],['decoy','totem','fire','tower','catapult'],...(p.allow&&!p.allow.length?[]:[['blower','wall','igloo','tower','horn'],['coil','wall','gen','portal','decoy'],['wall','geyser','tower','igloo','blower']].filter(l=>l.every(t=>canBld(p).includes(t))))]):[0,1,2,3].map(()=>pick(canBld(p))));while(want.length<bcap(p)+2)want.push(pick(canBld(p).filter(t=>t!=='barracks'&&t!=='mine'&&(t!=='trap'||K.k===1))));
 const spread=()=>pick(Array.from({length:ROWS*COLS},(_,i)=>({r:i/COLS|0,c:i%COLS})).filter(q=>ownCell(p,q.r,q.c)&&!atF(p,q.r,q.c)));
 const buildOne=()=>{const have=p.blds.map(b=>b.type),w=[...want];for(const h of have){const i=w.indexOf(h);if(i>=0)w.splice(i,1)}
  if(!w.length||p.blds.length>=bcap(p)||p.gold<BL[w[0]].cost+(G.round===1?5:4))return false;
  const r=build(p,w[0]);if(!r.b)return false;if(!smart)keepPass(p,()=>Object.assign(r.b,spread()));return true};
 for(let i=0;i<Math.ceil(K.k);i++)buildOne();
 let rolls=smart?kN(6):Math.ceil(K.k);
 for(let k=0;k<50*K.k;k++){
  const need=p.units.length<cap(p),o=p.shop.map((t,i)=>t?{i,t,v:smart?val(t):rnd(5)}:null).filter(x=>x&&ucost(p,x.t)<=p.gold).sort((a,b)=>b.v-a.v);
  if(o[0]&&(need||o[0].v>=2.2)){const r=buy(p,o[0].i);if(r==='full'){const w=bench(p).filter(u=>u.star===1).sort((a,b)=>val(a.type)-val(b.type))[0];if(!w)break;sell(p,w)}continue}
  if(!need&&buildOne())continue;
  if(rolls-->0&&(p.gold>=4||p.free>0)){reroll(p);continue}break}
 const pow=u=>U[u.type].cost*mult(u.star);p.units.forEach(u=>u.f=false);
 if(smart){for(const b of p.blds)b.r=-9;for(const b of p.blds)Object.assign(b,bldCell(p,b,rnd(1)<.5?colsBy(BCOL[b.type]):colsBy(BCOL[b.type]).map(c=>COLS-1-c))||{});p.blds=p.blds.filter(b=>b.r>=0)}
 p.order=smart?(p.units.some(u=>u.type==='sapper'||u.type==='bomber')&&rnd(1)<.4?'siege':p.units.filter(u=>U[u.type].row===2).length>=p.units.length*.5&&rnd(1)<.6?'hold':pick(['charge','charge','hunt'])):'charge';
 const all=[...p.units].sort((a,b)=>pow(b)-pow(a)),best=[];
 for(const u of all)if(best.length<cap(p)&&!(u.type==='healer'&&best.filter(v=>v.type==='healer').length>=kN(2)&&all.length>cap(p)))best.push(u);
 for(const u of best){const q=smart?freeCell(p,u.type,1):spread();if(q)Object.assign(u,{f:true},q)}
 let c=0;for(const u of bench(p)){if(c<BENCH)u.c=c++;else sell(p,u)}
 if(smart)polish(p);botFlags(p,G.diff||(smart?'norm':'easy'))}
/* умный бот пробует перестановки и оставляет те, где больше построений */
function polish(p){const sc=()=>formations(armyOf(p)).reduce((a,f)=>a+f.on.length,0);let best=sc();const F=field(p);if(F.length<2)return;for(let i=0;i<kN(40);i++){const a=pick(F),b=pick(F.filter(v=>v!==a));if(Math.abs(U[a.type].row-U[b.type].row)>1)continue;const sw=()=>{const r=a.r,c=a.c;a.r=b.r;a.c=b.c;b.r=r;b.c=c};sw();const n=sc();if(n>best)best=n;else sw()}}

/* ---------- Построения ----------
   Каждое смотрит на расстановку и возвращает список тех, кто получает бонус. m: множители бойца или постройки. */
const RANGED=['archer','mage','healer','harpoon','snowman','cannon','shaman','xbow','icemage','firearch','summoner','monk','zapper','hexer','slinger','sniper','herbal','windm','astra','bell'],TANKS=['bear','turtle','crab','snowball','knight','shielder','yeti','conq','walrus','paladin','mammoth','icekn'],SHOOT=['slinger','sniper','archer','harpoon','snowman','cannon','xbow','firearch'];
const FORM={
phalanx:{m:{hp:1.25},f:x=>x.pairs(['shielder'])},
archwall:{m:{atk:1.25,rng:14},f:x=>x.u.filter(u=>SHOOT.includes(u.type)&&x.b.some(b=>b.type==='wall'&&b.c===u.c&&b.r<u.r))},
guardian:{m:{dr:.8},f:x=>x.u.filter(u=>['healer','mage','shaman','icemage','summoner','monk','zapper','hexer','herbal','windm','astra','bell'].includes(u.type)&&x.has(TANKS,u.r-1,u.c))},
fury:{m:{as:1.18},f:x=>x.pairs(['berserk'])},
wings:{m:{atk:1.22,spd:1.15},f:x=>x.u.filter(u=>['rider','seal','muskox','skier','wolf'].includes(u.type)&&(u.c===0||u.c===COLS-1))},
shadow:{m:{atk:1.28},f:x=>x.u.filter(u=>['rogue','thief','owl','harpy'].includes(u.type)&&!x.near(u).length)},
circle:{m:{atk:1.2,as:1.1},f:x=>x.pairs(['mage','shaman','icemage','zapper','windm','astra'])},
volley:{m:{as:1.16},f:x=>x.lines(u=>RANGED.includes(u.type),3)},
shieldwall:{m:{sh:.14},f:x=>x.all.filter(v=>v.r===0).length>=Math.ceil(COLS*.75)?x.u.filter(u=>u.r===0):[]},
band:{m:{atk:1.12},f:x=>x.u.filter(u=>u.type==='drummer'&&x.near(u).filter(v=>!v.bld).length>=3).flatMap(d=>[d,...x.near(d).filter(v=>!v.bld)])},
garrison:{m:{atk:1.25,as:1.15},f:x=>x.b.filter(b=>['tower','catapult'].includes(b.type)&&x.near(b).filter(v=>!v.bld).length>=2)},
campfire:{m:{hp:1.12},f:x=>x.b.filter(b=>b.type==='fire').flatMap(b=>{const n=x.near(b,1).filter(v=>!v.bld);return n.length>=3?n:[]})},
powder:{m:{pow:1.35,atk:1.15},f:x=>x.u.filter(u=>['bomber','sapper','cannon'].includes(u.type)&&x.near(u).some(v=>['bomber','sapper','cannon','catapult'].includes(v.type)))},
anvil:{m:{atk:1.2},f:x=>x.u.filter(u=>['berserk','rogue','seal','spirit','duel','leech','dancer','jarl','were','halberd'].includes(u.type)&&x.has(['knight','shielder','icekn','turtle','crab'],u.r-1,u.c))},
/* клин только из бойцов, связанных по горизонтали и вертикали, и только один на войско: иначе он складывался с остальными построениями */
wedge:{m:{atk:1.12,spd:1.05},f:x=>{const g=(r,c)=>x.u.find(u=>u.r===r&&u.c===c);for(const u of[...x.u].sort((a,b)=>a.r-b.r||a.c-b.c)){const l=[g(u.r+1,u.c-1),g(u.r+1,u.c),g(u.r+1,u.c+1)];if(U[u.type].row===0&&l.every(Boolean)&&!x.at(u.r,u.c-1)&&!x.at(u.r,u.c+1))return[u,...l]}return[]}},
legion:{m:{hp:1.15,atk:1.08},f:x=>x.u.filter(u=>x.u.filter(v=>v.type===u.type).length>=3)},
motley:{m:{hp:1.08,atk:1.08},f:x=>new Set(x.u.map(u=>u.type)).size>=K.mot?x.u:[]},
beachhead:{m:{hp:1.2,atk:1.15},f:x=>x.u.filter(u=>u.r===-1)}};
const FORMS=Object.keys(FORM);
function formations(a){
 const u=a.units,b=a.blds.map(v=>({...v,src:v,bld:1})),all=[...u,...b],at=(r,c)=>all.find(v=>v.r===r&&v.c===c&&v.type!=='trap'),near=(v,d)=>all.filter(w=>w!==v&&w.type!=='trap'&&(Math.abs(w.r-v.r)+Math.abs(w.c-v.c)===1||d&&Math.abs(w.r-v.r)<=1&&Math.abs(w.c-v.c)<=1));
 const x={u,b,all,at,near,has:(ts,r,c)=>{const v=at(r,c);return!!v&&ts.includes(v.type)},pairs:ts=>u.filter(v=>ts.includes(v.type)&&near(v).some(w=>ts.includes(w.type))),
  lines:(f,n)=>{const o=[];for(let r=0;r<ROWS;r++){let run=[];for(let c=0;c<=COLS;c++){const v=c<COLS&&u.find(w=>w.r===r&&w.c===c);if(v&&f(v))run.push(v);else{if(run.length>=n)o.push(...run);run=[]}}}return o}};
 const out=[];for(const k of FORMS){const on=[...new Set(FORM[k].f(x))];if(on.length)out.push({k,on:on.map(v=>v.src||v)})}return out}
const ORDERS=['charge','hold','siege','hunt'];

/* характеристики для подсказки: те же множители, что и в ent и makeBattle. p нет: чужой боец, его бонусы неизвестны */
function statOf(p,type,star=1,fs=[]){
 const bld=!U[type],d=U[type]||BL[type],n=k=>p?has(p,k):0,h=p&&p.hero,cm=1+(p?lvOf(h,p.lv).command:0),m=bld?bmul(G.round):mult(star),f=k=>fs.reduce((a,x)=>a*(FORM[x].m[k]||1),1);
 const o={m,hp:d.hp*m*(bld?(1+.2*n('bcap')+(h==='engineer'?.2:0))*(1+.4*n('xbuild'))*(1+.06*(p&&p.bs?p.bs[2]:0)):(1+.15*n('hp'))*cm)*f('hp'),atk:(d.atk||0)*m*(bld?(h==='gunner'?1.25:1)*(1+.4*n('xbuild')):(1+.12*n('atk'))*cm*(h==='smith'?1.06:1)*(d.rng>30?1+.12*n('xaim'):1+.15*n('xrush')))*f('atk'),rate:f('as')*(!bld&&h==='bard'?1.08:1)/(d.cd||1),rng:(d.rng||0)+(!bld&&d.rng>30?22*n('xaim'):0)+fs.reduce((a,x)=>a+(FORM[x].m.rng||0),0),spd:(d.spd||0)*f('spd')*(h==='beast'?1.2:1)*(d.rng<30?1+.25*n('xrush'):1)};
 if(p&&!bld&&p.order==='charge'){o.atk*=1.09;o.spd*=1.15}
 if(type==='bomber')o.blast=300*m*f('pow');if(type==='healer')o.heal=26*m/2.5;if(type==='trap')o.blast=85*m*(1+n('spikes'));if(type==='dome')o.shield=65*m;if(type==='monk')o.shield=26*m;if(type==='fire')o.regen=3;if(type==='catapult')o.atk*=1.5;if(type==='igloo')o.heal=9;if(type==='portal')o.rate=0;
 return o}

/* ---------- Бой ---------- */
const FXV={burst(){},say(){},ring(){},snd(){},bolt(){},shake(){},beam(){},act(){},hero(){},ray(){},cap(){}}; /* картинка подменяет эти функции */
const rr=()=>{B.rs=(B.rs+0x6D2B79F5)|0;let t=Math.imul(B.rs^B.rs>>>15,1|B.rs);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const cell=(side,r,c)=>r===-1?cell(1-side,0,c):({x:6+c*CW+CW/2,y:side?MID-GAP/2-10-r*CH:MID+GAP/2+10+r*CH});
const sq=(x,y)=>Math.sqrt(x*x+y*y),dist=(a,b)=>sq(a.x-b.x,a.y-b.y);
let eid=1;
function ent(type,side,x,y,m,o){const d=U[type]||BL[type],bld=!U[type],bo=B.bo[side],far=d.rng>30,hm=bld?(1+.2*(bo.bcap||0)+(B.hero[side]==='engineer'?.2:0))*(1+.4*(bo.xbuild||0))*(1+.06*B.bs[side][2]):(1+.15*(bo.hp||0))*(1+B.lv[side].command),am=bld?(B.hero[side]==='gunner'?1.25:1)*(1+.4*(bo.xbuild||0)):(1+.12*(bo.atk||0))*(1+B.lv[side].command)*(B.hero[side]==='smith'?1.06:1)*(far?1+.12*(bo.xaim||0):1+.15*(bo.xrush||0));
 return Object.assign({e:eid++,type,side,x,y,m,hp:d.hp*m*hm,max:d.hp*m*hm,atk:(d.atk||0)*m*am,rng:(d.rng||0)+(!bld&&far?22*(bo.xaim||0):0),spd:(d.spd||0)*(far||bld?1:1+.25*(bo.xrush||0)),boss:d.boss||0,cd:d.cd||1,bld,t:rr()*.4,ab:type==='mage'?2.2:type==='knight'?1.2:1.5,n:0,sh:0,face:1,hit:0,sw:0,walk:rr()*6,dead:0,taunt:0,tg:null,think:0,jump:0,lx:0,ly:0,leap:0,z:0,stun:0,chill:0,burn:0,mk:0,star:1,life:0,charm:0,god:0,drum:0,as:1,dr:type==='walrus'?.8:1,pow:1,fly:type==='owl'||type==='harpy',dim:0,rune:0,refl:0,flag:0},o)}
const two=v=>[v,v];
function makeBattle(a,round,seed,cit){
 eid=1;const bo=a.map(q=>{const o={};for(const b of q.boons||[])o[b]=(o[b]||0)+1;return o});
 B={bs:a.map(q=>Array.isArray(q.bs)?q.bs:[0,0,0,0,0]),lv:a.map(q=>lvOf(q.hero,q.lv)),t:0,tick:0,rs:seed|0,round,hero:a.map(q=>q.hero),bo,u:[],shots:[],zones:[],en:a.map(q=>(q.hero==='oracle'?50:25)+(q.bs?6*q.bs[4]:0)),gt:[2,2.3],used:[0,0],ht:[.8,.9],hsw:[0,0],kills:[0,0],citgod:two(0),rage:two(0),rally:two(0),vamp:two(0),slow:two(0),haste:two(0),mark:two(0),mute:two(0),over:two(0),aur:two(0),weak:two(0),blind:two(0),reborn:two(0),cit:[...cit],cit0:[...cit],max:a.map(q=>citOf(q.bs)),chit:two(0),fell:[[],[]],back:two(0),siege:0,win:null,jobs:[]};
 B.ord=a.map(q=>q.order||'charge');B.forms=a.map(formations);B.pts=PTS.map(q=>({...q,pole:1,hp:1,own:null,pr:0,by:null,con:false,t:0}));B.ch=G&&G.p?G.p.map(p=>p.glow||0):[0,0];B.rays=[0,0];B.loot=[0,0];B.grab=[0,0];B.taken=a.map(q=>q.blds.filter(b=>b.r===0).map(b=>b.c));
 const buff=(e,s,src)=>{for(const f of B.forms[s])if(f.on.includes(src)){const m=FORM[f.k].m;if(m.hp){e.hp*=m.hp;e.max*=m.hp}for(const k of['atk','spd','as','pow','dr'])if(m[k])e[k]*=m[k];if(m.rng)e.rng+=m.rng;if(m.sh)e.sh+=e.max*m.sh}};
 for(const s of[0,1]){
  for(const u of a[s].units){const q=cell(s,u.r,u.c),e=ent(u.type,s,q.x,q.y,mult(u.star)*(u.mul||1),{star:u.star,jump:u.type==='rogue'?.35:u.type==='rider'?.2:u.type==='rocket'?.9:0,ch:['rider','harpoon','muskox'].includes(u.type)?1:0});
   if(bo[s].shield)e.sh+=e.max*.12*bo[s].shield;if(B.hero[s]==='guard'&&u.r===0)e.sh+=e.max*.14;buff(e,s,u);if(B.hero[s]==='beast')e.spd*=1.2;if(B.ord[s]==='charge'){e.spd*=1.15;e.atk*=1.09}if(B.hero[1-s]==='tide')e.chill=4;e.n0=1;if(B.pts[u.pt]){e.pt=u.pt;e.jump=0}B.u.push(e);if(u.type==='musher')for(const i of[-1,1])summon('husky',s,q.x+i*9,q.y+(s?-4:4),mult(u.star),{ill:0,up:1,pet:1})}
  for(const b of a[s].blds){const q=cell(s,b.r,b.c),e=ent(b.type,s,q.x,q.y,bmul(round),{bid:b.id,as:b.as,rot:b.rot?1:0,t:b.type==='catapult'?2:.5});e.hp=e.max*b.hp;buff(e,s,b);if(B.hero[s]==='runes'&&b.type!=='trap')e.sh+=e.max*.35;B.u.push(e)}
  for(const d of B.u)if(d.side===s&&d.type==='dome')for(const v of B.u)if(v.side===s&&v!==d&&v.type!=='trap'&&dist(d,v)<33)v.sh+=65*bmul(round);
  for(let i=0,n=3*(bo[s].xpeng||0);i<n;i++)summon('penguin',s,CX+(i-(n-1)/2)*17,MID+(s?-1:1)*(GAP/2+22),.8+.26*round);if(bo[s].xgiant){const l=B.u.filter(u=>u.side===s&&!u.bld&&!u.up).sort((p,q)=>q.max*q.atk-p.max*p.atk).slice(0,bo[s].xgiant*kN(1));for(const u of l){u.giant=1;u.hp*=1.9;u.max*=1.9;u.atk*=1.35}}
  if(B.hero[s]==='emperor')for(let i=0;i<Math.round(K.k);i++)summon('penguin',s,CX+(i-(Math.round(K.k)-1)/2)*20,MID+(s?-1:1)*(GAP/2+27),.8+.24*round);B.army=B.army||[0,0];B.army[s]=B.u.filter(u=>u.side===s&&!u.bld).length}
 /* холод и замедление ставим, когда на поле уже обе стороны */for(const s of[0,1]){if(bo[s].xfrost)for(const u of B.u)if(u.side!==s)u.chill=6;if(bo[s].xtime)B.slow[1-s]=4;if(bo[s].xbear)B.rally[s]=6}
 return B}
const alive=s=>B.u.filter(u=>u.side===s&&u.hp>0&&!u.bld),blds=s=>B.u.filter(u=>u.side===s&&u.hp>0&&u.bld&&u.type!=='trap');
const cen=(u,s)=>({x:clamp(u.x,CX-K.half,CX+K.half),y:CITY[s],cit:1,side:s,hp:1});
const gain=(s,v)=>{B.en[s]=Math.min(EMAX,B.en[s]+v)};
function hurt(v,d,src,big){
 if(v.cit){if(B.citgod[v.side]>0)return;if(B.hero[v.side]==='giant')d*=.82;d*=1-B.lv[v.side].armor;d*=(1+.4*(B.bo[1-v.side].siege||0))*(B.ord[1-v.side]==='siege'?1.4:1);B.cit[v.side]=Math.max(0,B.cit[v.side]-d);B.chit[v.side]=.12;FXV.say(v.x,v.y,Math.round(d),'#ffc83d');FXV.burst(v.x,v.y,['#fff','#a9cfe6'],3);return}
 if(v.hp<=0||v.god>0)return;const foe=1-v.side;if(v.boss)d=Math.min(d,v.max*.045);if(src&&!src.bld&&B.bo[src.side].xfire&&!v.bld&&rr()<.25)ign(v,2.5,4*smul(B.round)*B.bo[src.side].xfire);d*=(.9+rr()*.2)*v.dr;if(v.flag)d*=.85;if(!v.bld&&B.ord[v.side]==='hold'&&B.t<6)d*=.97;if(v.bld&&B.ord[foe]==='siege')d*=1.35;if(!v.bld&&B.ord[foe]==='hunt')d*=1.05;
 if(src&&!src.bld){const f=src.side;if(B.bo[f].crit&&rr()<.12*B.bo[f].crit){d*=2;big=true}if(B.rally[f]>0)d*=1.2;if(src.type==='bear'&&src.hp<src.max*.5)d*=1.6;if(src.type==='jarl')d*=1+Math.min(.6,B.fell[f].length*.08);if(src.type==='wolf')d*=1+.18*Math.min(3,B.u.filter(w=>w!==src&&w.type==='wolf'&&w.side===f&&w.hp>0&&dist(w,src)<44).length);if(B.hero[f]==='chief')d*=1.04+Math.min(.3,B.kills[f]*.025);if(B.aur[f]>0)d*=1.3;if(src.rune>0)d*=1.55;if(src.dim>0)d*=.76;if(B.weak[f]>0)d*=.65;if(B.hero[f]==='shade'&&rr()<.1){d*=2;big=true}if(B.hero[f]==='boar'&&alive(f).length*2<B.army[f])d*=1.25;if(B.blind[f]>0&&rr()<.36){FXV.say(v.x,v.y,'~','#fff3b0');return}}
 if(v.bld&&B.hero[foe]==='miner')d*=1.4;
 if(!v.bld){const h=B.hero[v.side];if(h==='dawn'&&v.hp<v.max*.35)d*=.75;if(h==='abbot'&&B.t<8)d*=.85;if(B.hero[foe]==='raven'&&v.hp<v.max*.3)d*=1.2;
  const near=src&&!src.bld&&src.rng<30;if(v.type==='owl'&&near&&src.type!=='owl'&&rr()<.25){FXV.say(v.x,v.y,'~','#dff6ff');return}
  if(v.type==='duel'&&near&&v.stun<=0&&rr()<.3){FXV.say(v.x,v.y,'~','#ffc83d');FXV.snd('clang');if(src.type!=='duel')hurt(src,v.atk*.6,null);return}
  if(v.type==='icekn'&&near)src.chill=Math.max(src.chill,2);const rf=(v.refl>0?.7:0)+(h==='mirror'?.14:0)+(h==='thorn'&&near?.13:0)+(v.type==='hedge'&&near?.4:0);if(rf&&src&&!src.bld&&src.hp>0)src.hp=Math.max(1,src.hp-d*rf)}
 if(!v.bld){if(B.mark[v.side]>0||v.mk>0)d*=1.4;if(v.pois&&B.hero[foe]==='alchemist')d*=1.15;if(B.hero[foe]==='yeti'&&(foe?v.y<MID-4:v.y>MID+4))d*=1.22;if(src&&B.hero[v.side]==='illusion'&&rr()<.13){FXV.say(v.x,v.y,'~','#b58be8');return}}
 if(src&&src.hp>0&&!src.bld){const k=(B.vamp[src.side]>0?.85:0)+(B.hero[src.side]==='vampire'?.1:0)+.1*(B.bo[src.side].leech||0)+(src.type==='leech'?.45:0);if(k)src.hp=Math.min(src.max,src.hp+d*k);
  if(B.bo[v.side].thorns&&src.rng<30&&!v.bld)src.hp=Math.max(1,src.hp-d*.25*B.bo[v.side].thorns)}
 if(v.type==='crab')d=Math.min(d,v.max*.08);
 if(v.sh>0){const a=Math.min(v.sh,d);v.sh-=a;d-=a}
 v.hp-=d;v.hit=.12;if(src&&src.type==='seal'&&!v.bld&&v.hp>0&&v.hp<v.max*.2)v.hp=0;if(d>=1)FXV.say(v.x,v.y,Math.round(d),big?'#ffc83d':'#fff',big);
 if(v.type==='turtle'&&v.hp>0&&v.hp<v.max*.5&&!v.shell){v.shell=1;v.god=2.8;FXV.ring(v.x,v.y,15,'#8cf07a');FXV.snd('clang')}
 if(v.hp<=0){v.hp=0;v.dead=.001;FXV.burst(v.x,v.y,v.bld?['#a9cfe6','#6fa3c7','#fff']:['#fff','#1c1420',v.side?'#e8492f':'#3f86ee'],v.bld?18:12);FXV.snd('die');
  if(!v.bld){B.kills[foe]++;gain(foe,U[v.type].hid?2:B.hero[foe]==='necro'?10:6);
   if(v.type==='bomber'&&!v.done)blow(v);if(v.boss){boom(v.x,v.y,46,60,v.side,1,ICE);FXV.shake()}
   if(src&&src.type==='thief'&&B.loot[src.side]<kN(1)){B.loot[src.side]++;FXV.say(src.x,src.y,'+1','#ffc83d',true)}
   if(v.type==='conq'&&!v.ill&&!v.charm&&(v.side?v.y>MID-2:v.y<MID-6)){B.grab[v.side]+=v.star;FXV.ring(v.x,v.y,16,'#ffc83d');FXV.snd('cast')}
   if(v.type==='spirit'&&!v.ill&&!v.up)for(const i of[-1,1])summon('ghost',v.side,v.x+i*9,v.y,v.m*.5,{star:1,ill:1,life:9});
   if(v.type==='icekn'){for(const w of inR(v.x,v.y,20,foe))if(!w.bld)frz(w,1.1);FXV.ring(v.x,v.y,20,'#bfeaff')}
   const bx1=B.bo[v.side];if(bx1.xblast&&!v.ill)boom(v.x,v.y,20,26*v.m*bx1.xblast,v.side,1);if(bx1.xghost&&!v.ill&&!v.up&&!U[v.type].hid&&(B.gh=B.gh||[0,0])[v.side]<kN(3)*bx1.xghost){B.gh[v.side]++;summon('ghost',v.side,v.x,v.y,.8+.24*B.round,{ill:1,life:9})}
   const vh=B.hero[v.side];if(vh==='banshee')for(const w of inR(v.x,v.y,28,foe))w.chill=Math.max(w.chill,2);if(vh==='phoenix'&&!v.ill)boom(v.x,v.y,18,22*v.m,v.side,1);
   if(B.hero[foe]==='plague')for(const w of inR(v.x,v.y,24,v.side))if(!w.bld)ign(w,3,5*smul(B.round));if(src&&B.hero[foe]==='cook'&&!src.bld&&src.hp>0)src.hp=Math.min(src.max,src.hp+src.max*.1);
   if(B.reborn[v.side]>0&&!v.ill&&!v.up&&!v.charm&&!v.rb){const c=summon(v.type,v.side,v.x,v.y,v.m,{star:v.star,rb:1});c.hp=c.max*.4;FXV.ring(v.x,v.y,20,'#ff9a3a');return}
   if(!v.ill&&!U[v.type].hid){const w=B.u.find(w=>w.type==='shaman'&&w.side===v.side&&w.hp>0&&!w.rez&&w!==v);if(w&&v.type!=='bomber'&&v.type!=='conq'){w.rez=1;w.sw=1;const c=summon(v.type,v.side,v.x,v.y,v.m,{star:v.star,up:1});c.hp=c.max*.4}}
   if(!v.ill&&!v.up&&!U[v.type].hid&&!v.charm){B.fell[v.side].push(v);if(B.hero[v.side]==='captain'&&!B.back[v.side]){B.back[v.side]=1;const c=summon('ghost',v.side,v.x,v.y,.8+.24*B.round,{ill:1,life:8});c.t=.3}}}}}
/* поджечь или отравить: t секунд по d урона */
const ign=(v,t,d)=>{v.burn=Math.max(v.burn,t);v.bd=Math.max(v.burn>0?v.bd||0:0,d)};
function blow(v){v.done=1;boom(v.x,v.y,24,300*v.m*(v.pow||1),v.side,1.6);FXV.shake()}
const FIRE=['#fff3b0','#ffc83d','#ff8a2a','#e8492f'],ICE=['#fff','#bfeaff','#7cc8ee'];
const inR=(x,y,r,s)=>B.u.filter(v=>v.side===s&&v.hp>0&&v.type!=='trap'&&sq(v.x-x,v.y-y)<=r);
function boom(x,y,r,d,side,kb=1,c=FIRE){for(const v of inR(x,y,r,1-side))hurt(v,d*(v.bld?kb:1),null,true);FXV.burst(x,y,c,Math.round(r*1.4),r*4);FXV.ring(x,y,r,c[1]);FXV.snd('boom')}
function summon(type,s,x,y,m,o){const e=ent(type,s,clamp(x,11,GW-11),clamp(y,YT,YB),m,o);if(!e.bld)eject(e);B.u.push(e);FXV.ring(x,y,12,'#ffc83d');FXV.burst(x,y,['#fff','#ffc83d'],10);return e}
const push=(v,dy,st)=>{if(v.boss){dy*=.15;st=.2}v.y=clamp(v.y+dy,YT,YB);eject(v);v.stun=Math.max(v.stun,st);v.leap=0;v.z=0;FXV.burst(v.x,v.y,ICE,6)};
const heal=(u,q)=>{q=Math.min(u.max-u.hp,q);if(q<1)return;u.hp+=q;FXV.say(u.x,u.y,'+'+Math.round(q),'#5fce4e');FXV.burst(u.x,u.y,['#8cf07a','#e9ffd8'],7,22)};
const frz=(v,t)=>{if(v.god>0)return;v.stun=Math.max(v.stun,t);v.ice=1};
const can=(s,k)=>B&&B.win===null&&B.en[s]>=ECOST[k];
/* навык (k=1) или ультиматив (k=2) героя стороны s */
function act(s,k,x,y){
 if(!can(s,k))return false;const h=B.hero[s],w1=1+B.lv[s].power,p=smul(B.round)*w1,me=alive(s),en=alive(1-s),front=MID+(s?-1:1)*(GAP/2+17),f=s?1:-1,e=1-s,rk=K.rk,C0=CITY[s],mid=(n,i)=>CX+(i-(n-1)/2)*Math.min(24,(GW-40)/n),star=(X,Y,R,d)=>{FXV.bolt(X,Y,'#c9b6f2');boom(X,Y,R,d,s,1.4,['#fff','#c9b6f2','#ffe58a']);FXV.shake()};
 const top=l=>[...l].sort((a,b)=>b.max*b.atk-a.max*a.atk),weak=l=>[...l].sort((a,b)=>a.hp/a.max-b.hp/b.max),tw=(.8+.24*B.round)*w1;
 if(x===undefined||x===null||x<0){const c=cluster(OWNAIM.includes(h)?e:s);x=c?c.x:CX;y=c?c.y:MID-f*24;if(HERO[h].own)y=C0+f*31}
 const u1=k===1;
 if(u1&&(h==='necro'&&!B.fell[s].length||['illusion','guard','druid','chrono'].includes(h)&&!me.length||['spy','bard','vampire','whaler','storm','hunter','plague','raven','dice'].includes(h)&&!en.length||['abbot','mirror','smith','phoenix','shade'].includes(h)&&!me.filter(u=>h!=='shade'||u.rng<30).length))return false;
 B.en[s]-=ECOST[k];B.used[s]++;B.hsw[s]=u1?.6:1;FXV.act(s,k);FXV.snd(u1?'skill':'cast');
 switch(h){
 case'guard':if(u1)for(const u of weak(me).slice(0,kN(3))){u.sh+=48*p;FXV.ring(u.x,u.y,11,'#8fd8ff')}else{for(const u of me){u.sh+=36*p;FXV.ring(u.x,u.y,11,'#8fd8ff')}B.citgod[s]=6*w1}break;
 case'witch':if(u1)boom(x,y,17*rk,60*p,s,1.3);else for(let i=0;i<kN(5);i++)B.jobs.push({t:B.t+i*1.4/kN(5),k:'meteor',s,x:x+(rr()-.5)*30*rk*rk,y:y+(rr()-.5)*26*rk*rk,d:56*p});break;
 case'chief':B.rally[s]=(u1?5:7)*w1;if(!u1)B.rage[s]=7*w1;for(const u of me)u.sh+=(u1?17:18)*p;for(const u of me)FXV.burst(u.x,u.y,['#ff5a3a','#ffc83d'],6);break;
 case'engineer':if(u1)for(let i=0,n=kN(1);i<n;i++)summon('tower',s,x+(i-(n-1)/2)*18,y,smul(B.round)*1.35,{temp:1,life:15});else{for(const b of blds(s)){b.hp=b.max;FXV.burst(b.x,b.y,['#8cf07a','#ffc83d'],8)}B.over[s]=9*w1;for(let i=0;i<kN(2);i++)summon('tower',s,mid(kN(2),i),C0+f*23,smul(B.round)*1.9,{temp:1})}break;
 case'illusion':for(const u of top(me.filter(q=>!q.ill)).slice(0,kN(u1?1:3))){const c=summon(u.type,s,u.x+(u.x>CX?-11:11),u.y-f*5,u.m,{star:u.star,ill:1,life:9});c.hp=c.max*=.45*w1;c.atk*=.65}break;
 case'necro':for(const u of B.fell[s].splice(-kN(u1?1:5))){const c=summon(u.type,s,u.x,u.y,u.m,{star:u.star,up:1});c.hp=c.max*Math.min(1,(u1?.45:.6)*w1)}break;
 case'spy':if(u1){for(const v of top(en).slice(0,kN(1))){FXV.burst(v.x,v.y,['#fff','#a82b3a'],14);hurt(v,Math.max(66*p,v.hp*.6),null,true)}}else{B.mark[e]=9;B.mute[e]=9;for(const v of en)hurt(v,62*p);for(const v of B.u)if(v.side===e&&v.hp>0&&(v.type==='trap'||v.type==='decoy')){v.sh=0;v.used=v.type==='trap';hurt(v,1e5)}}break;
 case'storm':if(!u1)B.mute[e]=7;for(let i=0;i<kN(u1?2:8);i++)B.jobs.push({t:B.t+i*.16/K.k,k:'bolt',s,d:(u1?53:62)*p});break;
 case'frost':for(const v of inR(x,y,(u1?16:38)*rk,e))if(!v.bld){frz(v,u1?2.5:4);hurt(v,(u1?46:72)*p)}FXV.ring(x,y,(u1?16:38)*rk,'#bfeaff');FXV.burst(x,y,ICE,u1?20:50,u1?60:130);break;
 case'druid':if(u1)for(const u of weak(me).slice(0,kN(2)))heal(u,u.max*.32*w1);else{for(const u of me)heal(u,u.max*.4);B.zones.push({x:CX,y:C0+f*31,r:46*rk*rk,s,t:7,h:.05,d:0})}break;
 case'giant':if(u1){boom(x,y,18*rk,50*p,s,1.5,['#fff','#a9cfe6','#6fa3c7']);for(const v of inR(x,y,18*rk,e))v.stun=Math.max(v.stun,1.1)}else for(let i=0;i<Math.round(K.k);i++)summon('golem',s,mid(Math.round(K.k),i),front,1+.68*B.round);break;
 case'vampire':if(u1){for(const v of top(en).slice(0,kN(1))){FXV.beam(v.x,v.y,CX,CITY[s],'#e8492f');hurt(v,36*p,null,true);const w=weak(alive(s))[0];if(w)heal(w,60*p)}}else B.vamp[s]=B.rally[s]=7*w1;break;
 case'alchemist':B.zones.push({x,y,r:(u1?19:34)*rk,s,t:u1?4.5:7.5,d:(u1?17:19)*p,sl:!u1});break;
 case'wind':if(u1){for(const v of inR(x,y,28*rk,e))if(!v.bld){push(v,f*13,1.6);hurt(v,34*p)}}else{for(const v of en){push(v,f*16,3);hurt(v,50*p,null,true)}B.shots=B.shots.filter(q=>q.side===s)}break;
 case'bard':for(const v of top(en.filter(q=>!q.charm&&(u1||!q.boss))).slice(0,kN(u1?2:3))){if(u1){v.stun=Math.max(v.stun,4.5*w1);v.nap=1;hurt(v,14*p)}else{v.side=s;v.charm=6.5*w1;v.tg=null;v.taunt=0}FXV.ring(v.x,v.y,14,'#ff9ec4')}break;
 case'gunner':for(let i=0;i<kN(u1?2:8);i++)B.jobs.push({t:B.t+.1+i*.2/K.k,k:'ball',s,d:(u1?90:115)*p});break;
 case'chrono':if(u1){for(const w of weak(me).slice(0,kN(1))){heal(w,w.max*.5*w1);w.stun=0;w.ice=0}}else{B.slow[e]=6*w1;B.haste[s]=4*w1}break;
 case'beast':for(let i=0,n=kN(u1?1:4);i<n;i++)summon('husky',s,mid(n,i),front,.8+.28*B.round);break;
 case'emperor':for(let i=0,n=kN(u1?1:5);i<n;i++){const c=summon('penguin',s,mid(n,i),C0+f*23,u1?tw*.9:tw*.75);c.leap=.4;c.lx=0;c.ly=f*(u1?26:44)}break;
 case'yeti':if(u1){for(const v of en)if(s?v.y<MID+2:v.y>MID-2){v.stun=Math.max(v.stun,1.6);hurt(v,96*p)}FXV.shake()}else{for(const v of en){hurt(v,95*p,null,true);push(v,f*-22,1.2);v.chill=5}FXV.act(s,3);FXV.shake()}break;
 case'whaler':for(const v of[...en].sort((a,b)=>f*(b.y-a.y)).slice(0,kN(u1?1:4))){FXV.beam(v.x,v.y,CX,CITY[s],'#d9e3e6');hurt(v,(u1?34:46)*p,null,true);v.y=C0+f*(35-rr()*8);eject(v);v.stun=Math.max(v.stun,1.2);v.leap=0;v.z=0}break;
 case'explorer':if(u1){for(const v of inR(x,y,32*rk,e)){v.mk=7;hurt(v,24*p)}FXV.ring(x,y,32*rk,'#ff8a2a');FXV.burst(x,y,['#ff8a2a','#ffc83d'],26,90)}else{B.rally[s]=10;for(const u of me){heal(u,u.max*.4);u.sh+=48*p}}break;
 case'oracle':if(u1){FXV.beam(x,24,x,CITY[0]+5,'#7df5c0');for(const v of B.u)if(v.side===e&&v.hp>0&&v.type!=='trap'&&Math.abs(v.x-x)<12*rk)hurt(v,54*p,null,true)}else{for(const u of me){u.god=4*w1;FXV.ring(u.x,u.y,12,'#7df5c0')}B.aur[s]=6}break;
 case'captain':if(u1){boom(x,y,14*rk,62*p,s,1.8,['#8fe8d8','#35b5a5','#fff']);for(const v of inR(x,y,14*rk,e))v.stun=Math.max(v.stun,1.3)}else for(let i=0,n=kN(4);i<n;i++)summon('ghost',s,mid(n,i),front,tw*1.35,{ill:1,life:13});break;
 case'dawn':if(u1){for(const u of inR(x,y,24*rk,s))if(!u.bld)heal(u,u.max*.26*w1);for(const v of inR(x,y,24*rk,e))hurt(v,50*p,null,true);FXV.ring(x,y,24*rk,'#ffe58a');FXV.burst(x,y,['#fff','#ffe58a','#ffc83d'],30,80)}else{for(const u of me){heal(u,u.max*.32*w1);FXV.ring(u.x,u.y,11,'#ffe58a')}for(const v of en){v.stun=Math.max(v.stun,1.5);hurt(v,28*p)}}break;
 case'shade':{const l=top(me.filter(u=>u.rng<30)).slice(0,u1?kN(2):99);if(!u1){for(const u of me)u.god=2.2;B.rally[s]=5*w1}for(const u of l){u.ch=1;if(u1){u.god=1;u.sh+=30*p}FXV.burst(u.x,u.y,['#8a6ad8','#2b1f4a'],12);if(!en.length)continue;const v=u1?weak(en)[Math.floor(rr()*Math.min(3,en.length))]:null;if(v){u.tg=v;u.think=3;u.leap=.4;u.lx=clamp(v.x+(v.x>CX?-13:13),11,GW-11)-u.x;u.ly=v.y-u.y}}}break;
 case'miner':if(u1)for(let i=0;i<3;i++)later(i*.3,()=>{boom(x+(rr()-.5)*16,y+(rr()-.5)*14,16*rk,30*p,s,2.2,['#ffb02a','#8a5a30','#fff']);FXV.shake()});else for(let i=0;i<kN(10);i++)later(i*1.6/kN(10),()=>{const v=any(e);if(v){boom(v.x,v.y,13*rk,34*p,s,1.4,['#93a0a8','#5d6a73','#fff']);v.stun=Math.max(v.stun,.4)}});break;
 case'keeper':if(u1){FXV.beam(0,y,GW,y,'#fff3b0');for(const v of en)if(Math.abs(v.y-y)<10*rk){hurt(v,46*p,null,true);v.dim=5}}else{B.blind[e]=6*w1;for(const v of en){hurt(v,30*p);FXV.burst(v.x,v.y,['#fff','#fff3b0'],6)}}break;
 case'hunter':if(u1)for(const v of top(en).slice(0,kN(1))){FXV.beam(v.x,v.y,CX,C0,'#8ccc5c');hurt(v,42*p+v.max*.24,null,true);v.mk=4}else for(let i=0;i<kN(14);i++)later(i*1.8/kN(14),()=>{const v=any(e);if(v){FXV.beam(v.x-6,v.y-30,v.x,v.y,'#8ccc5c');hurt(v,45*p,null,true)}});break;
 case'runes':if(u1)B.zones.push({x,y,r:26*rk,s,t:7*w1,up:1,d:0}),inR(x,y,26*rk,s).forEach(u=>{u.sh+=34*p});else for(let i=0,n=kN(2);i<n;i++)summon('golem',s,mid(n,i),front,(1.5+1.3*B.round)*w1);break;
 case'plague':for(const v of en)ign(v,u1?4:6,(u1?13:13)*p);if(!u1)for(const v of top(en).slice(0,kN(4)))hurt(v,v.max*.18+16*p,null,true);for(const v of en)FXV.burst(v.x,v.y,['#b6e36b','#5fae35'],6);break;
 case'dragon':if(u1){FXV.beam(x,24,x,CITY[0]+5,'#ff7a2a');for(const v of B.u)if(v.side===e&&v.hp>0&&v.type!=='trap'&&Math.abs(v.x-x)<12*rk){hurt(v,46*p,null,true);if(!v.bld)ign(v,3,8*p);FXV.burst(v.x,v.y,FIRE,9)}}else{const n=Math.ceil(GW/26),Y=en.length?en.reduce((a,v)=>a+v.y,0)/en.length:MID;for(let i=0;i<n;i++)later(i*.13,()=>{boom(13+i*26,Y,22*rk,86*p,s,1.2);for(const v of inR(13+i*26,Y,22*rk,e))if(!v.bld)ign(v,3,6*p)})}break;
 case'abbot':if(u1){const a=me.reduce((q,u)=>q+u.hp/u.max,0)/me.length+.06*w1;for(const u of me)if(u.hp/u.max<a)heal(u,(Math.min(1,a)-u.hp/u.max)*u.max)}else for(const u of me){u.sh+=u.max*.17*w1;FXV.ring(u.x,u.y,12,'#ffb35c')}break;
 case'mirror':if(u1)for(const u of top(me).slice(0,kN(3))){u.refl=6*w1;u.sh+=22*p;FXV.ring(u.x,u.y,12,'#dff6ff')}else top(en.filter(q=>!q.ill&&!q.boss)).slice(0,kN(3)).forEach((u,i,l)=>{const c=summon(u.type,s,mid(l.length,i),front,u.m,{star:u.star,ill:1,life:11});c.hp=c.max*=.6*w1});break;
 case'dice':{const n=1+Math.floor(rr()*6);if(u1){FXV.say(CX,MID,'×'+n,'#ff5a7a',true);for(let i=0;i<kN(n);i++)later(i*.12,()=>{const v=any(e);if(v){FXV.burst(v.x,v.y,['#ff5a7a','#fff'],10);hurt(v,28*p,null,true)}})}else if(n<3){B.rally[s]=8*w1;for(const u of me)heal(u,u.max*.5)}else if(n<5)for(let i=0;i<kN(9);i++)B.jobs.push({t:B.t+i*.14/K.k,k:'bolt',s,d:44*p});else for(const v of en){v.stun=Math.max(v.stun,3);hurt(v,44*p)}}break;
 case'general':for(let i=0,n=kN(u1?1:2);i<n;i++){summon('knight',s,mid(n,i),front,tw*(u1?.4:.34),{up:1});if(!u1)summon('archer',s,mid(n,i),C0+f*25,tw*.34,{up:1})}break;
 case'cook':if(u1){for(const u of inR(x,y,28*rk,s))if(!u.bld){heal(u,u.max*.36*w1);u.rune=5.5}FXV.ring(x,y,28*rk,'#ffb8a0');FXV.burst(x,y,['#ffb8a0','#fff3dc','#ff5a5a'],26,80)}else for(const u of me){u.max*=1.28;heal(u,u.max*.6*w1)}break;
 case'tinker':for(let i=0,n=kN(u1?1:3);i<n;i++)summon('bomber',s,mid(n,i)+(u1?0:8),front,tw*(u1?.36:.3),{up:1});if(!u1)for(let i=0,n=Math.round(K.k);i<n;i++)summon('golem',s,mid(n,i),front,.4+.27*B.round);break;
 case'raven':for(let i=0,n=kN(u1?5:22);i<n;i++)later(i*(u1?.8:4)/n,()=>{const v=weak(alive(e))[Math.floor(rr()*(u1?2:5))]||any(e);if(v){FXV.burst(v.x,v.y,['#2b1f4a','#7a6ab8'],7);FXV.beam(v.x+(rr()-.5)*40,v.y-34,v.x,v.y,'#7a6ab8');hurt(v,(u1?17:21)*p,null,true)}});break;
 case'tide':if(u1){for(const v of inR(x,y,26*rk,e))if(!v.bld){push(v,f*11,.9);hurt(v,46*p);v.chill=4}FXV.ring(x,y,26*rk,'#4fc8f5');FXV.burst(x,y,['#4fc8f5','#fff','#2a86c6'],34,90)}else{for(const v of en){push(v,f*26,1.4);hurt(v,64*p,null,true);v.chill=6}for(const u of me){u.burn=0;heal(u,u.max*.15)}FXV.shake()}break;
 case'smith':for(const u of u1?top(me).slice(0,kN(3)):me){u.atk*=u1?1+.34*w1:1+.24*w1;u.sh+=(u1?14:20)*p;FXV.burst(u.x,u.y,['#ff8a3a','#ffe58a','#fff'],10);FXV.ring(u.x,u.y,11,'#ff8a3a')}FXV.snd('clang');break;
 case'astro':if(u1){FXV.ring(x,y,24*rk,'#c9b6f2');later(.8,()=>star(x,y,24*rk,64*p))}else for(let i=0;i<kN(7);i++)later(.2+i*1.6/kN(7),()=>{const v=any(e);if(v)star(v.x,v.y,17*rk,42*p)});break;
 case'thorn':for(const v of u1?inR(x,y,30*rk,e).filter(q=>!q.bld):en){v.stun=Math.max(v.stun,u1?2.3:1.5);hurt(v,(u1?30:22)*p);if(!u1)ign(v,5,10*p);FXV.burst(v.x,v.y,['#4d8f4a','#e06aa8','#8ccc5c'],9)}if(u1)FXV.ring(x,y,30*rk,'#e06aa8');break;
 case'magnet':for(const v of inR(x,y,(u1?34:46)*rk,e))if(!v.bld){v.x+=(x-v.x)*.75;v.y=clamp(v.y+(y-v.y)*.75,YT,YB);eject(v);v.leap=0;v.z=0;v.stun=Math.max(v.stun,u1?.9:1.8);hurt(v,(u1?36:38)*p)}if(!u1)B.zones.push({x,y,r:24*rk,s,t:4,d:24*p,sl:1,hole:1});FXV.ring(x,y,(u1?34:46)*rk,'#ff6a6a');break;
 case'boar':if(u1){FXV.beam(x,C0,x,CITY[e],'#d8a878');for(const v of en)if(Math.abs(v.x-x)<14*rk){push(v,f*11,.7);hurt(v,58*p,null,true)}}else{for(const v of en){hurt(v,46*p);v.stun=Math.max(v.stun,.8)}for(let i=0,n=kN(3);i<n;i++)summon('muskox',s,mid(n,i),front,tw*.85,{up:1,ch:1});FXV.shake()}break;
 case'banshee':for(const v of u1?inR(x,y,32*rk,e).filter(q=>!q.bld):en){hurt(v,(u1?32:44)*p);if(u1){v.dim=5;v.stun=Math.max(v.stun,1)}FXV.burst(v.x,v.y,['#a8e8dc','#fff'],6)}if(u1)FXV.ring(x,y,32*rk,'#a8e8dc');else B.weak[e]=8*w1;break;
 case'mason':if(u1)for(let i=0,n=kN(1);i<n;i++)summon('wall',s,x+(i-(n-1)/2)*20,y,smul(B.round)*w1,{temp:1,life:14}),me.forEach(u=>{u.sh+=26*p});else{for(let i=0,n=kN(3);i<n;i++)summon(i%2?'tower':'wall',s,mid(n,i),front,smul(B.round)*.85*w1,{temp:1});B.cit[s]=Math.min(B.max[s],B.cit[s]+B.max[s]*.05);for(const u of me)u.sh+=22*p}break;
 case'phoenix':if(u1)for(const w of weak(me).slice(0,kN(1))){heal(w,w.max*.36*w1);w.god=1.1;FXV.ring(w.x,w.y,14,'#ff9a3a');FXV.burst(w.x,w.y,FIRE,18)}else{B.reborn[s]=4.5*w1;for(const u of me){heal(u,u.max*.1);FXV.burst(u.x,u.y,FIRE,6)}}break}
 return true}
/* умения, которые целят в своих */
const OWNAIM=['cook','runes','dawn'];
/* отложенный удар героя */
const later=(t,f)=>B.jobs.push({t:B.t+t,f}),any=e=>{const l=alive(e);return l.length?l[Math.floor(rr()*l.length)]:null};
function cluster(s){let b=null;const l=alive(1-s);for(const e of l){const n=l.filter(v=>dist(v,e)<26).length;if(!b||n>b.n)b={n,x:e.x,y:e.y}}return b}
function botCast(s,lvl=2){if(!B||B.t<1.2||B.win!==null||B.tick%12)return;const h=B.hero[s],m=alive(s),en=alive(1-s),E=B.en[s];if(E<ECOST[1]||!en.length&&h!=='gunner')return;if(!m.length&&h!=='necro')return;if(lvl===0&&hash(B.tick,B.rs)%100<88)return;
 const f=m.reduce((a,u)=>a+u.hp,0)/Math.max(1,B.u.filter(u=>u.side===s&&!u.bld).reduce((a,u)=>a+u.max,0)),c=cluster(s);
 if(E>=100){const ok={guard:f<.9,druid:f<.65,vampire:f<.9,necro:B.fell[s].length>=3||m.length<2,oracle:f<.85,dawn:f<.75,abbot:f<.95,phoenix:f<.9,cook:f<.7}[h];if(ok===undefined?!(HERO[h].aim[1]&&c&&c.n<2&&B.t<20):ok||B.t>22)act(s,2);return}
 if(E<(B.used[s]||B.t>9?35:lvl===2?75:50))return;
 if(['druid','chrono','guard','abbot','phoenix','cook'].includes(h)){if(m.some(u=>u.hp<u.max*.5))act(s,1);return}
 if(h==='yeti'&&!en.some(v=>s?v.y<MID+2:v.y>MID-2))return;act(s,1)}
/* ---------- Полюс: точки на льду ----------
   Кто простоял в круге cap секунд без врагов, берёт точку и держит её, даже если ушёл. Каждый бой точки снова ничьи, а Сияние копится весь матч. */
const POLE={cap:4,r:22,need:40,ray:.2,gun:34,gunT:4,near:54,spring:.018,store:()=>Math.round(3*K.k/1.6)};
function poleStep(dt){for(const q of B.pts){const n=[0,0];for(const u of B.u)if(!u.bld&&u.hp>0&&!u.ill&&u.leap<=0&&dist(u,q)<POLE.r)n[u.side]++;q.con=n[0]>0&&n[1]>0;
  if(!q.con&&(n[0]||n[1])){const s=n[0]?0:1;if(q.own!==s){if(q.by!==s){q.by=s;q.pr=0}q.pr+=dt*(1+.25*Math.min(2,n[s]-1));if(q.pr>=POLE.cap){q.own=s;q.pr=0;q.by=null;q.t=0;FXV.cap(q,s)}}else q.pr=0}
  else if(!q.con&&q.pr>0)q.pr=Math.max(0,q.pr-dt*.5);
  const s=q.own;if(s===null)continue;
  if(q.k==='altar'){B.ch[s]+=dt;if(B.ch[s]>=POLE.need){B.ch[s]=0;B.rays[s]++;B.cit[1-s]=Math.max(0,B.cit[1-s]-CITMAX*POLE.ray);B.chit[1-s]=.5;FXV.ray(s,q)}}
  else if(q.k==='gun'){q.t+=dt;if(q.t>=POLE.gunT){const c=cluster(s);if(c){q.t=0;q.sh=B.t;q.tx=c.x;FXV.snd('shot');const x=c.x,y=c.y,d=POLE.gun*smul(B.round);FXV.beam(q.x,q.y,x,y,'#ffb84a');boom(x,y,16*K.rk,d,s,1)}}}
  else if(q.k==='spring'){for(const u of B.u)if(u.side===s&&!u.bld&&u.hp>0&&dist(u,q)<POLE.near){u.hp=Math.min(u.max,u.hp+u.max*POLE.spring*dt);u.warm=.2}}
  else if(q.k==='light')for(const u of B.u)if(u.side!==s&&!u.bld&&u.hp>0&&dist(u,q)<POLE.near)u.dim=Math.max(u.dim,.3)}}
/* боец с вымпелом: идёт к своей точке, рядом с ней бьёт тех, кто мешает, а дойдя, стреляет во всех, до кого достаёт */
function pickP(u){const q=B.pts[u.pt],at=dist(u,q)<POLE.r;let b=null,m=1e9;for(const v of B.u){if(v.side===u.side||v.hp<=0||v.type==='trap'||v.bld&&dist(v,q)>40)continue;const d=dist(u,v);if((dist(v,q)<46||d<30||at&&d<=u.rng)&&d<m){m=d;b=v}}return b||q}
/* бот раздаёт вымпелы: лёгкий по одному, обычный поровну, сложный смотрит, куда игрок ходил в прошлом бою */
function botFlags(p,diff){for(const u of p.units)delete u.pt;if(!PTS.length)return;const F=field(p).sort((a,b)=>U[a.type].row-U[b.type].row||b.star-a.star),N=PTS.length,mid=N>>1,ord=PTS.map(q=>q.i).sort((a,b)=>Math.abs(a-mid)-Math.abs(b-mid)||rnd(1)-.5),want=Array(N).fill(0),put=i=>want[i]++;
 let n=diff==='easy'?Math.min(N,F.length):Math.round(F.length*(diff==='hard'?.8:.6));const last=diff==='hard'&&foeP(p).lastPt;
 if(last&&last.length===N&&last.some(Boolean)){for(const i of[...ord].sort((a,b)=>(a===mid?-2:last[a])-(b===mid?-2:last[b])))for(let k=last[i]+1;k>0&&n>0;k--,n--)put(i)}
 for(let k=0;n>0;n--,k++)put(ord[k%N]);
 for(const u of F){const i=ord.filter(i=>want[i]>0).sort((a,b)=>want[b]-want[a])[0];if(i===undefined)break;want[i]--;u.pt=i}}
const ptCount=a=>PTS.map(q=>a.units.filter(u=>u.pt===q.i).length);
function pickT(u){if(u.pt!=null&&!B.siege&&B.t<30+K.tl)return pickP(u);const es=1-u.side,sap=u.type==='sapper';const ord=B.ord[u.side];let best=null,bd=1e9;
 for(const v of B.u){if(v.side!==es||v.hp<=0||v.type==='trap')continue;let d=dist(u,v);if(v.type==='decoy')d*=.65;else if(v.bld)d=sap?d*.75:d*1.5+14;else if((u.type==='harpy'||u.type==='sniper')&&U[v.type].row===2)d*=.35;if(B.siege&&v.bld)d+=60;if(!u.bld&&!B.siege){if(ord==='siege')d=v.bld?d*.7:d*1.15;if(ord==='hunt'&&!v.bld)d*=.45+.55*Math.min(1,v.hp/320)}if(d<bd){bd=d;best=v}}
 if(!u.bld){const c=cen(u,es);let d=dist(u,c);d=B.siege?d*.4:sap?d*.8+10:ord==='siege'?d*.95+8:d*1.5+18;if(d<bd)best=c}
 return best}
function shoot(u,tg,d,k,v=140){B.shots.push({x:u.x,y:u.y,tg,d,k,side:u.side,v,src:u})}
function step(){
 const dt=TICK;B.t+=dt;B.tick++;for(const k of['rage','rally','vamp','slow','haste','mark','mute','over','aur','weak','blind','reborn','citgod','chit','hsw'])for(const s of[0,1])if(B[k][s]>0)B[k][s]=Math.max(0,B[k][s]-dt);
 for(const s of[0,1]){gain(s,dt*4.6*(1+.3*(B.bo[s].energy||0))*(B.hero[s]==='chrono'?1.2:1)*(1+B.lv[s].energy));
  /* пушка крепости, прокачанная на базе */
  if(B.bs[s][1]&&B.win===null&&(B.gt[s]-=dt)<=0){const c={x:CX,y:CITY[s]},v=alive(1-s).sort((a,b)=>dist(c,a)-dist(c,b))[0];B.gt[s]=v?3.4:.3;if(v){B.shots.push({x:CX+(B.tick%2?18:-18),y:CITY[s],tg:v,d:(5+6*B.bs[s][1])*smul(B.round)*Math.sqrt(K.k),k:'ball',side:s,v:150});FXV.snd('shot')}}
  if(B.bo[s].xmeteor&&B.win===null&&B.tick%300===0){const c=cluster(s);if(c)for(let i=0;i<B.bo[s].xmeteor;i++)B.jobs.push({t:B.t+.1+i*.3,k:'meteor',s,x:c.x+(rr()-.5)*16,y:c.y+(rr()-.5)*12,d:36*smul(B.round)})}
  if(B.bo[s].xvolt&&B.win===null&&B.tick%210===100)for(let i=0;i<kN(1)*B.bo[s].xvolt;i++)B.jobs.push({t:B.t+i*.12,k:'bolt',s,d:30*smul(B.round)});
  /* герой на стене цитадели стреляет сам */
  B.ht[s]-=dt;if(B.ht[s]<=0&&B.win===null){const h=B.hero[s],c={x:CX,y:CITY[s]},R=(h==='whaler'?98:70)*K.rk+(K.gap[KIND]-10)*.4,v=alive(1-s).filter(v=>dist(c,v)<=R).sort((a,b)=>dist(c,a)-dist(c,b));if(v[0]){B.ht[s]=1.15/(1+B.lv[s].speed);if(!B.hsw[s])B.hsw[s]=.3;const d=(h==='spy'?30:h==='gunner'?17:11)*smul(B.round)*(1+(B.bo[s].hero||0))*(1+B.lv[s].attack);for(const q of v.slice(0,Math.round(K.k)*(h==='storm'?2:1)))B.shots.push({x:CX,y:CITY[s],tg:q,d,k:'hero',h,side:s,v:150});FXV.snd('shot')}else B.ht[s]=.2}}
 if(B.pts.length&&B.win===null)poleStep(dt);
 for(const j of B.jobs)if(!j.done&&B.t>=j.t){j.done=1;
  if(j.f)j.f();else if(j.k==='bolt'){const l=alive(1-j.s),v=l.length?l[Math.floor(rr()*l.length)]:null;if(v){FXV.bolt(v.x,v.y);hurt(v,j.d,null,true);v.stun=Math.max(v.stun,.6);FXV.snd('boom')}}
  else if(j.k==='meteor'){FXV.bolt(j.x,j.y,'#ff8a2a');boom(j.x,j.y,18*K.rk,j.d,j.s,1.5);FXV.shake()}
  else{const l=blds(1-j.s),v=l.length&&rr()<.6?l[Math.floor(rr()*l.length)]:{x:CX+(rr()-.5)*K.half*1.7,y:CITY[1-j.s],cit:1,side:1-j.s,hp:1};B.shots.push({x:CX,y:CITY[j.s],tg:v,d:j.d*(v.cit?1:2),k:'rock',side:j.s,v:170});FXV.snd('shot')}}
 B.jobs=B.jobs.filter(j=>!j.done);
 if(B.tick%480===0)for(const s of[0,1])if(B.hero[s]==='astro'&&B.win===null){const v=any(1-s);if(v){FXV.bolt(v.x,v.y,'#c9b6f2');boom(v.x,v.y,12,18*smul(B.round)*K.k,s,1,['#fff','#c9b6f2'])}}
 for(const z of B.zones){z.t-=dt;if(z.up){for(const v of alive(z.s))if(sq(v.x-z.x,v.y-z.y)<=z.r)v.rune=.2}else if(z.h){for(const v of alive(z.s))if(sq(v.x-z.x,v.y-z.y)<=z.r)v.hp=Math.min(v.max,v.hp+v.max*z.h*dt)}else for(const v of alive(1-z.s))if(v.god<=0&&sq(v.x-z.x,v.y-z.y)<=z.r){v.hp-=z.d*dt;v.pois=.2;if(z.sl)v.chill=Math.max(v.chill,.2);if(v.hp<=0){v.hp=.01;hurt(v,5)}}}
 B.zones=B.zones.filter(z=>z.t>0);
 for(const u of B.u)u.drum=u.flag=0;for(const d of B.u)if(d.type==='banner'&&d.hp>0&&d.stun<=0)for(const v of B.u)if(v.side===d.side&&!v.bld&&v!==d&&dist(d,v)<44)v.flag=1;for(const d of B.u)if(d.type==='drummer'&&d.hp>0&&d.stun<=0)for(const v of B.u)if(v.side===d.side&&!v.bld&&v!==d&&dist(d,v)<44)v.drum=1;
 for(const d of B.u)if(d.type==='lantern'&&d.hp>0&&d.stun<=0)for(const v of B.u)if(v.side!==d.side&&!v.bld&&v.hp>0&&dist(d,v)<42)v.dim=Math.max(v.dim,.2);
 for(const d of B.u)if(d.hp>0&&d.bld){if(d.type==='fire'){for(const v of B.u)if(v.side===d.side&&!v.bld&&v.hp>0&&dist(d,v)<d.rng+4){v.hp=Math.min(v.max,v.hp+v.max*.03*dt);v.warm=.2}}else if(d.type==='totem'&&B.mute[d.side]<=0)for(const v of B.u)if(v.side!==d.side&&!v.bld&&v.hp>0&&dist(d,v)<d.rng)v.chill=Math.max(v.chill,.2)}
 const list=B.tick%2?[...B.u]:[...B.u].reverse();
 for(const u of list){
  u.hit=Math.max(0,u.hit-dt);u.sw=Math.max(0,u.sw-dt*4);if(u.pois)u.pois=Math.max(0,u.pois-dt);if(u.warm)u.warm=Math.max(0,u.warm-dt);
  if(u.hp<=0){u.dead+=dt;continue}
  if(u.god>0)u.god-=dt;if(u.mk>0)u.mk-=dt;if(u.dim>0)u.dim-=dt;if(u.rune>0)u.rune-=dt;if(u.refl>0)u.refl-=dt;if(u.chill>0)u.chill-=dt;
  if(u.life>0){u.life-=dt;if(u.life<=0){u.hp=0;u.dead=.3;FXV.burst(u.x,u.y,['#b58be8','#fff'],8);continue}}
  if(u.charm>0){u.charm-=dt;if(u.charm<=0){u.charm=0;u.side=1-u.side;u.tg=null}}
  if(u.burn>0){u.burn-=dt;u.hp-=u.bd*dt;if(u.hp<=0){u.hp=.01;hurt(u,5);continue}}
  if(!u.bld&&B.hero[u.side]==='druid')u.hp=Math.min(u.max,u.hp+u.max*.01*dt);
  if(u.bld&&B.hero[u.side]==='engineer'&&u.type!=='trap')u.hp=Math.min(u.max,u.hp+u.max*.02*dt);
  if(!u.bld&&B.t>32+K.tl){u.hp=Math.max(B.t>45+K.tl?0:.5,u.hp-u.max*.03*dt*(1+(B.t-32-K.tl)*.15));if(u.hp<=0){u.dead=.001;continue}}
  if(u.boss&&u.stun>.4)u.stun=.4;if(u.stun>0){u.stun-=dt;if(u.stun<=0)u.ice=u.nap=0;continue}
  if(u.bld){
   if(u.type==='trap'){const v=alive(1-u.side).find(v=>v.leap<=0&&dist(u,v)<12);if(v){const k=1+(B.bo[u.side].spikes||0);u.hp=0;u.dead=1;u.used=B.bo[u.side].spikes?0:1;for(const w of alive(1-u.side))if(dist(u,w)<22)w.stun=Math.max(w.stun,1.6);boom(u.x,u.y,22,85*bmul(B.round)*k,u.side,1,ICE);FXV.shake()}continue}
   if(B.mute[u.side]>0)continue;u.t-=dt*(B.over[u.side]>0?2.5:1)*(B.hero[u.side]==='tinker'?1.25:1)*(B.hero[1-u.side]==='magnet'?.75:1);
   if(u.type==='tower'&&u.t<=0){const v=alive(1-u.side).filter(v=>dist(u,v)<=u.rng&&seen(u,v)).sort((a,b)=>dist(u,a)-dist(u,b))[0];if(v){u.t=u.cd;u.sw=1;shoot(u,v,u.atk,'arrow',170);FXV.snd('shot')}}
   if(u.type==='gen')gain(u.side,dt*1.15);
   else if(u.type==='igloo'){if(u.t<=0){const w=alive(u.side).filter(v=>v.hp<v.max*.92).sort((a,b)=>a.hp/a.max-b.hp/b.max).slice(0,kN(1));if(w[0]){u.t=u.cd;u.sw=1;for(const v of w){heal(v,v.boss?40*u.m:Math.min(v.max*.18,70*u.m));v.chill=0;FXV.beam(u.x,u.y,v.x,v.y,'#8cf07a')}FXV.snd('heal')}}}
   else if(u.type==='horn'){if(u.t<=0){u.t=u.cd;u.sw=1;for(const v of alive(u.side))if(dist(u,v)<u.rng)v.rune=Math.max(v.rune,3);FXV.ring(u.x,u.y,u.rng,'#ffc83d');FXV.snd('clang')}}
   else if(u.type==='portal'){if(u.t<=0&&(u.n||0)<6){u.t=u.cd;u.sw=1;u.n++;summon('penguin',u.side,u.x,u.y+(u.side?9:-9),u.m*.8);FXV.snd('cast')}}
   else if(u.t<=0&&(u.type==='blower'||u.type==='coil')){const v=alive(1-u.side).filter(v=>dist(u,v)<=u.rng&&seen(u,v)).sort((a,b)=>dist(u,a)-dist(u,b))[0];if(v){u.t=u.cd;u.sw=1;
     if(u.type==='blower'){for(const w of inR(v.x,v.y,19,1-u.side)){hurt(w,u.atk,u);if(!w.bld)w.chill=Math.max(w.chill,2.2)}FXV.beam(u.x,u.y,v.x,v.y,'#dff6ff');FXV.burst(v.x,v.y,['#fff','#cfe6f5','#9cc6e2'],16,60);FXV.snd('shot')}
     else{let a=v,n=1;const hit=[];for(let i=0;i<4&&a;i++){hit.push(a);const p=i?hit[i-1]:u;FXV.beam(p.x,p.y-(i?0:8),a.x,a.y,'#6df0e6');const q=a;hurt(a,u.atk*n,u);n*=.8;a=alive(1-u.side).filter(w=>!hit.includes(w)&&dist(w,q)<36).sort((x,y)=>dist(x,q)-dist(y,q))[0]}FXV.snd('cast')}}}
   else if(u.type==='geyser'&&u.t<=0){const c=cluster(u.side);if(c&&dist(u,c)<=u.rng){u.t=u.cd;u.sw=1;const s=u.side,d=u.atk;FXV.ring(c.x,c.y,20,'#4fc8f5');later(.7,()=>{boom(c.x,c.y,20,d,s,1,['#4fc8f5','#fff','#9ad8f5']);for(const w of inR(c.x,c.y,20,1-s))if(!w.bld&&!w.boss){w.stun=Math.max(w.stun,.8);w.leap=0;w.z=0}FXV.shake()})}}
   if(u.type==='catapult'&&u.t<=0){u.t=u.cd;u.sw=1;const l=blds(1-u.side).sort((a,b)=>dist(u,a)-dist(u,b)),v=l[0]||cen(u,1-u.side);shoot(u,v,u.atk*(v.cit?.55:1.5),'rock',110);FXV.snd('shot')}
   continue}
  if(B.win!==null)continue;
  const es=1-u.side,foes=alive(es),rage=B.rage[u.side]>0,sl=(B.slow[u.side]>0?.45:1)*(u.chill>0?.6:1);
  u.taunt=Math.max(0,u.taunt-dt);
  if(u.jump>0){u.jump-=dt;if(u.jump<=0){
    if(u.type==='rogue'&&foes.length){const far=foes.reduce((a,b)=>(u.side?b.y-a.y:a.y-b.y)>0||(b.y===a.y&&Math.abs(b.x-u.x)<Math.abs(a.x-u.x))?b:a);u.tg=far;u.think=3;u.lx=clamp(far.x+(far.x>CX?-14:14),11,GW-11)-u.x;u.ly=far.y-u.y}
    else if(u.type==='rocket'){const c=cluster(u.side)||cen(u,es);u.lx=clamp(c.x,11,GW-11)-u.x;u.ly=c.y-u.y;u.blast=1}
    else if(u.type==='rider'){u.lx=0;u.ly=(u.side?1:-1)*(52+GAP)}
    u.leap=.4;FXV.snd('jump')}continue}
  if(u.leap>0){const k=Math.min(dt,u.leap)/.4;u.x+=u.lx*k;u.y=clamp(u.y+u.ly*k,YT,YB);u.leap-=dt;const q=Math.max(0,u.leap)/.4;u.z=q*(1-q)*64;if(u.leap<=0){u.z=0;eject(u);if(u.slam){u.slam=0;boom(u.x,u.y,32,52*u.m,u.side,1.2,['#fff','#c98656','#93a0a8']);for(const v of inR(u.x,u.y,32,es))if(!v.bld)v.stun=Math.max(v.stun,.7);FXV.shake()}if(u.blast){u.blast=0;boom(u.x,u.y,20,62*u.m,u.side,1);FXV.shake()}}continue}
  u.think-=dt;
  if(!u.tg||u.tg.hp<=0||u.tg.side===u.side||(u.think<=0&&u.taunt<=0)){u.tg=pickT(u);u.think=.45}
  let e=u.tg;if(!e)continue;if(e.cit)e=u.tg=cen(u,es);
  const d=dist(u,e);if(Math.abs(e.x-u.x)>1)u.face=e.x>u.x?1:-1;
  u.t-=dt*sl*u.as*(rage?1.85:B.rally[u.side]>0?1.3:1)*(B.haste[u.side]>0?1.3:1)*(B.hero[u.side]==='bard'?1.08:1)*(u.drum?1.32:1)*(u.type==='berserk'?1+(1-u.hp/u.max):1);u.ab-=dt*sl;
  if(u.boss&&u.ab<=0&&B.t>2){
   if(u.type==='titan'&&d<60){u.ab=5.5;u.sw=1;boom(u.x,u.y,42,44*u.m,u.side,1.3,ICE);for(const v of inR(u.x,u.y,42,es))if(!v.bld)v.stun=Math.max(v.stun,1);FXV.ring(u.x,u.y,42,'#fff');FXV.shake()}
   else if(u.type==='queen'){const c=cluster(u.side);if(c){u.ab=6;u.sw=1;for(const v of inR(c.x,c.y,26,es))if(!v.bld){frz(v,1.8);hurt(v,34*u.m)}FXV.ring(c.x,c.y,26,'#bfeaff');FXV.burst(c.x,c.y,ICE,30,90);for(const i of[-1,1])if(alive(u.side).length<24)summon('penguin',u.side,u.x+i*18,u.y,u.m*.8);FXV.snd('cast')}}
   else if(u.type==='tusk'){const c=cluster(u.side);if(c){u.ab=6.5;u.lx=clamp(c.x,11,GW-11)-u.x;u.ly=c.y-u.y;u.leap=.4;u.slam=1;FXV.snd('jump');continue}}}
  if(u.type==='knight'&&u.ab<=0&&d<34){u.ab=6;u.sh+=u.max*.2;for(const v of foes)if(dist(u,v)<34&&v.leap<=0){v.tg=u;v.taunt=2.5}FXV.ring(u.x,u.y,16,'#ffc83d');FXV.snd('clang')}
  if(u.type==='healer'&&u.ab<=0){const w=alive(u.side).filter(v=>v.hp<v.max*.95).sort((a,b)=>a.hp/a.max-b.hp/b.max)[0];if(w){u.ab=2.5;u.sw=1;heal(w,26*u.m);FXV.snd('heal')}}
  if(u.type==='monk'&&u.ab<=0&&d<120){const w=alive(u.side).filter(v=>v.sh<v.max*.3).sort((a,b)=>a.hp/a.max-b.hp/b.max)[0];if(w){u.ab=3.5;u.sw=1;w.sh+=26*u.m;FXV.ring(w.x,w.y,10,'#8fd8ff');FXV.snd('heal')}}
  if(u.type==='summoner'&&u.ab<=0){u.ab=7;u.sw=1;summon('ghost',u.side,u.x+(u.x>CX?-9:9),u.y+(u.side?8:-8),u.m*.5,{ill:1,life:7});FXV.snd('cast')}
  if(u.type==='snowball'&&u.ab<=0&&(u.big||0)<8){u.ab=2.2;u.big=(u.big||0)+1;u.max*=1.08;u.hp*=1.08;u.atk*=1.08;FXV.burst(u.x,u.y,['#fff','#cfe0ee'],8)}
  if(u.type==='were'&&!u.beast&&B.t>6){u.beast=1;u.max*=1.5;u.hp=Math.min(u.max,u.hp+u.max*.4);u.atk*=1.5;u.spd*=1.3;u.stun=.3;FXV.ring(u.x,u.y,18,'#b58be8');FXV.burst(u.x,u.y,['#7a4bb8','#93a0a8','#fff'],18);FXV.snd('cast');continue}
  if(u.type==='gladi'&&u.ab<=0&&!e.cit&&!e.bld&&d<58&&e.stun<=0){u.ab=8;u.sw=1;e.stun=1.9;e.net=1.9;FXV.beam(u.x,u.y,e.x,e.y,'#d9a04a');FXV.snd('shot')}
  if(u.type==='herbal'&&u.ab<=0){const w=alive(u.side).filter(v=>v.hp<v.max*.8).sort((a,b)=>a.hp/a.max-b.hp/b.max)[0];if(w){u.ab=7;u.sw=1;B.zones.push({x:w.x,y:w.y,r:21,s:u.side,t:4,h:.045,d:0});FXV.ring(w.x,w.y,21,'#8cf07a');FXV.snd('heal')}}
  if(u.type==='bell'&&u.ab<=0&&d<130){u.ab=6;u.sw=1;for(const v of alive(u.side))if(dist(u,v)<62){v.burn=0;v.chill=0;v.dim=0;if(v.stun>0&&!v.nap){v.stun=0;v.ice=0}v.sh+=15*u.m}FXV.ring(u.x,u.y,62,'#ffc83d');FXV.snd('clang')}
  if(u.type==='astra'&&u.ab<=0){const c=cluster(u.side);if(c&&dist(u,c)<130){u.ab=6;u.sw=1;const x=c.x,y=c.y,s=u.side,q=46*u.m;FXV.ring(x,y,17,'#c9b6f2');later(.6,()=>{FXV.bolt(x,y,'#c9b6f2');boom(x,y,17,q,s,1,['#fff','#c9b6f2','#ffe58a'])});FXV.snd('cast')}}
  if(e.pole&&d<17){u.mv=0;u.think=Math.min(u.think,.2);continue}
  const reach=e.pole?15:u.rng+(e.cit?4:0),hid=u.rng>30&&u.type!=='cannon'&&!u.fly&&d<=reach&&!e.cit&&!e.pole&&!seen(u,e);
  if(u.type==='skier'&&!e.cit&&!e.pole&&d<30&&(u.side?u.y>YT+4:u.y<YB-4)){const v=u.spd*sl*.8*dt;u.x=clamp(u.x-(e.x-u.x)/d*v,11,GW-11);u.y=clamp(u.y-(e.y-u.y)/d*v,YT,YB);u.walk+=dt*11*sl;u.mv=1;if(u.t<=0){u.t=u.cd;u.n++;shoot(u,e,u.atk,'arrow');FXV.snd('shot')}continue}
  if(d>reach&&B.ord[u.side]==='hold'&&B.t<4&&!u.held&&d>38&&(u.side?u.y<MID-4:u.y>MID-4)){u.mv=0;if(u.hit>0)u.held=1}
  else if(d>reach||hid){const v=u.spd*sl*(rage||B.haste[u.side]>0?1.35:1)*dt,w=wayTo(u,e),dw=Math.max(.1,dist(u,w));u.x+=(w.x-u.x)/dw*v;u.y+=(w.y-u.y)/dw*v;u.walk+=dt*11*sl;u.mv=1}
  else{u.mv=0;
   if(u.type==='bomber'){u.hp=0;u.dead=.3;B.fell[u.side].push(u);blow(u);if(e.cit)hurt(e,120*u.m,null,true);continue}
   if(u.type==='mage'&&u.ab<=0&&!e.cit){u.ab=5;u.sw=1;shoot(u,e,58*u.m,'ball',85);FXV.snd('cast')}
   if(u.type==='icemage'&&u.ab<=0&&!e.cit&&!e.bld){u.ab=5.5;u.sw=1;frz(e,1.6);hurt(e,30*u.m,u);FXV.burst(e.x,e.y,ICE,14);FXV.beam(u.x,u.y,e.x,e.y,'#bfeaff');FXV.snd('cast')}
   else if(u.t<=0){u.t=u.cd;u.sw=1;u.n++;
    if(u.rng>30){const k={archer:'arrow',mage:'bolt',healer:'holy',harpoon:'harp',snowman:'snow',drummer:'wave',cannon:'shell',shaman:'holy',xbow:'arrow',icemage:'snow',firearch:'fire',summoner:'bolt',monk:'holy',zapper:'bolt',hexer:'hex',skier:'arrow',slinger:'stone',sniper:'bolt',herbal:'holy',windm:'gust',astra:'bolt',bell:'wave',queen:'snow'}[u.type],tg=u.type==='archer'&&u.n%4===0&&foes.length>1?[...foes].sort((a,b)=>dist(u,a)-dist(u,b)).slice(0,3):[e];if(u.type==='zapper'&&!e.cit){let a=e,n=1;const hit=[];for(let i=0;i<3&&a;i++){hit.push(a);FXV.beam(i?hit[i-1].x:u.x,i?hit[i-1].y:u.y,a.x,a.y,'#6df0e6');const p=a;hurt(a,u.atk*n*(a.bld?.7:1),u);n*=.75;a=foes.filter(v=>v.hp>0&&!hit.includes(v)&&dist(v,p)<34).sort((x,y)=>dist(x,p)-dist(y,p))[0]}}else for(const q of tg)shoot(u,q,u.atk*(q.bld||q.cit?.7:1)+(u.type==='xbow'&&!q.cit&&!q.bld?q.max*.03:0),k,u.type==='sniper'?320:140);if((u.type==='slinger'||u.type==='windm')&&u.n%3===0)B.shots[B.shots.length-1].third=1;if(u.ch&&k==='harp'){B.shots[B.shots.length-1].pull=1;u.ch=0}FXV.snd('shot')}
    else if(u.type==='titan'||u.type==='tusk'){for(const v of inR(e.x,e.y,20,es))if(v!==e)hurt(v,u.atk*.6,u);hurt(e,u.atk,u,true);FXV.ring(e.x,e.y,20,'#fff');FXV.snd('boom')}
    else if(u.type==='dancer'){for(const v of inR(u.x,u.y,21,es))hurt(v,u.atk*(u.ch?2:1),u);if(e.cit)hurt(e,u.atk,u);u.ch=0;FXV.ring(u.x,u.y,19,'#dff6ff');FXV.snd('hit')}
    else if(u.type==='mammoth'){for(const v of inR(e.x,e.y,20,es))if(v!==e){hurt(v,u.atk*.55,u);if(!v.bld&&v.leap<=0)push(v,u.side?6:-6,.15)}hurt(e,u.atk*(u.ch?2:1),u,true);u.ch=0;if(!e.cit&&!e.bld&&e.hp>0)push(e,u.side?9:-9,.4);FXV.ring(e.x,e.y,20,'#fff');FXV.snd('boom')}
    else{let q=1;const crit=u.type==='rogue'&&u.n%4===0||u.ch;if(crit)q=u.ch?(u.type==='muskox'?2:3):2;if(u.type==='muskox'&&u.ch&&!e.cit&&!e.bld){push(e,u.side?13:-13,1.1);FXV.ring(e.x,e.y,14,'#fff')}u.ch=0;if(u.type==='sapper'&&(e.bld||e.cit))q=3;hurt(e,u.atk*q,u,crit||q>2);
     if(u.type==='spear'&&!e.cit){const g=foes.find(v=>v!==e&&sq(v.x-e.x-(e.x-u.x)/d*14,v.y-e.y-(e.y-u.y)/d*14)<11);if(g)hurt(g,u.atk*.7,u)}
     if(u.type==='hammer'&&u.n%2===0&&!e.cit&&!e.bld){e.stun=Math.max(e.stun,.9);FXV.ring(e.x,e.y,12,'#ffc83d')}
     if(u.type==='halberd'){for(const v of inR(e.x,e.y,17,es))if(v!==e)hurt(v,u.atk*.6,u);FXV.ring(e.x,e.y,13,'#d9e3e6')}
     if(u.type==='paladin'&&u.n%3===0){for(const v of alive(u.side))if(dist(u,v)<32)heal(v,20*u.m);FXV.ring(u.x,u.y,26,'#ffe58a')}
     if(u.type==='yeti'&&u.n%3===0){for(const v of inR(e.x,e.y,18,es))if(v!==e&&!v.bld)hurt(v,u.atk*.6,u);if(!e.cit&&!e.bld)e.stun=Math.max(e.stun,.9);FXV.ring(e.x,e.y,17,'#fff');FXV.snd('boom')}
     FXV.burst(e.x,e.y,'#fff',3,30);FXV.snd(crit?'crit':'hit')}}}}
 const L=B.u.filter(u=>u.hp>0&&u.leap<=0&&u.jump<=0&&u.type!=='trap');
 for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const a=L[i],b=L[j],ey=b.y-a.y;if(ey>25||ey<-25)continue;const ex=b.x-a.x;if(ex>25||ex<-25||a.bld&&b.bld)continue;if((a.bld||b.bld)&&a.side===b.side)continue;
  const wa=a.type==='wall',wb=b.type==='wall',pa=wa?wallAt(a,b.x,b.y):a,pb=wb?wallAt(b,a.x,a.y):b;let dx=pb.x-pa.x,dy=pb.y-pa.y,d=sq(dx,dy);const R=wa||wb?SEGR:a.bld||b.bld?BLDR:a.boss||b.boss?24:14;if(d<R){if(d<.1){dx=rr()-.5;dy=.5;d=sq(dx,dy)}const k=(R-d)/d*(a.bld||b.bld?.9:.35);
   if(!a.bld){a.x-=dx*k;a.y-=dy*k;if(b.bld&&a.tg!==b&&a.taunt<=0){a.tg=b;a.think=1.6}}if(!b.bld){b.x+=dx*k;b.y+=dy*k;if(a.bld&&b.tg!==a&&b.taunt<=0){b.tg=a;b.think=1.6}}}}
 for(const u of L)if(!u.bld){if(NAV)eject(u);u.x=clamp(u.x,11,GW-11);u.y=clamp(u.y,YT,YB)}
 for(const s of B.shots){const q=s.tg,dx=q.x-s.x,dy=q.y-s.y,d=sq(dx,dy),v=s.v*dt;s.dx=dx;s.dy=dy;
  if(!['rock','ball','hero','shell'].includes(s.k)){const g=B.u.find(w=>w.type==='shielder'&&w.side!==s.side&&w.hp>0&&w!==q&&sq(w.x-s.x,w.y-s.y)<13);if(g){s.done=1;hurt(g,s.d*.5,s.src);FXV.snd('clang');continue}}
  if(d<=v+2){s.done=1;if(s.h==='dragon'&&!q.cit){boom(q.x,q.y,13,s.d,s.side,.8);continue}if(s.k==='ball'||s.k==='shell'&&!q.cit){boom(q.x,q.y,s.k==='shell'?15:20,s.d,s.side,s.k==='shell'?1:.6);continue}
   if(!q.cit&&q.hp>0&&B.hero[q.side]==='wind'&&s.k!=='rock'&&rr()<.2){FXV.say(q.x,q.y,'~','#7cc8ee');continue}
   hurt(q,s.d*(s.k!=='rock'&&q.type==='shielder'?.5:1),s.src);
   if(!q.cit&&!q.bld&&q.hp>0){if(s.k==='fire')ign(q,3,5*s.src.m);if(s.third&&s.k==='stone'){q.stun=Math.max(q.stun,.7);FXV.snd('clang')}if(s.third&&s.k==='gust'&&q.leap<=0){push(q,s.side?13:-13,.4);FXV.ring(q.x,q.y,11,'#fff')}if(s.k==='hex')q.mk=Math.max(q.mk,2.5);if(s.h==='keeper')q.dim=Math.max(q.dim,2);if(s.h==='hunter')hurt(q,q.max*.02,null);if(s.k==='snow')q.chill=Math.max(q.chill,1.6);if(s.pull&&q.leap<=0){q.x=s.src.x+(q.x>s.src.x?13:-13);q.y=s.src.y+(s.side?14:-14);q.stun=Math.max(q.stun,.7);FXV.beam(q.x,q.y,s.src.x,s.src.y,'#d9e3e6')}
    if(s.h==='witch'){q.burn=3;q.bd=5*smul(B.round)}if(s.h==='frost')q.chill=Math.max(q.chill,1.5);if(s.h==='alchemist'){q.burn=3;q.bd=5*smul(B.round);q.pois=1}}
   if(s.k==='rock'){FXV.burst(q.x,q.y,['#a9cfe6','#6fa3c7','#fff'],14,60);FXV.snd('boom')}}else{s.x+=dx/d*v;s.y+=dy/d*v}}
 B.shots=B.shots.filter(s=>!s.done);
 if(B.win===null){const a=alive(0).length,b=alive(1).length;
  if(B.cit[0]<=0||B.cit[1]<=0)B.win=B.cit[0]<=0?(B.cit[1]<=0?2:1):0;
  else if(!a&&!b)B.win=2;
  else if(!a||!b){if(!B.siege)B.siege=B.t;if(B.t-B.siege>=SIEGE)B.win=a?0:1}
  else B.siege=0}}
/* захват клеток: сначала отбиваем свои, потом берём чужие, не больше двух за бой и трёх всего */
function conquer(){if(G.allin){B.grab=[[],[]];return}for(const s of[0,1]){if(B.win===s)B.grab[s]+=B.u.filter(u=>u.type==='conq'&&u.side===s&&u.hp>0&&!u.ill&&!u.charm).length;const p=G.p[s],q=G.p[1-s],got=[];
 for(let n=Math.min(K.grab,G.mode==='exp'?0:B.grab[s]);n>0;n--){if(q.out.length){got.push({c:q.out.pop(),back:1});continue}if(p.out.length>=K.own)break;const free=Array.from({length:COLS},(_,i)=>i).filter(c=>!p.out.includes(c)&&!B.taken[1-s].includes(c));if(!free.length)break;const c=free[hash(B.rs,s*7+n)%free.length];p.out.push(c);got.push({c})}B.grab[s]=got}}
function settle(p,s){p.hp=G.allin||G.mode==='exp'?maxOf(p):Math.round(B.cit[s]);if(G.allin){for(const b of p.blds)b.hp=1;return}p.gold+=B.loot[s];if(B.pts.length){p.glow=B.ch[s];for(const q of B.pts)if(q.k==='store'&&q.own===s)p.gold+=POLE.store()}for(const e of B.u)if(e.bid){const b=p.blds.find(q=>q.id===e.bid);if(!b)continue;if(e.type==='trap'){if(e.used)p.blds=p.blds.filter(q=>q!==b)}else b.hp=Math.round(e.hp/e.max*1000)/1000}}
