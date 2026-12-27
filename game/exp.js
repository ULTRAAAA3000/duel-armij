/* ---------- Экспедиция: правила ----------
   Поход из EXPN шагов по карте. На каждом шаге две или три точки на выбор: бой, сильный враг, лагерь, находка. В конце босс.
   Войско, постройки и находки остаются на весь поход, цитадель перед каждым боем цела. Проиграл бой, гаснет факел; погасли все, поход окончен. */
const TORCH=3,EXPSIZE='m',rngOf=s=>{let a=s|0;return()=>{a=(a+0x6D2B79F5)|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
/* шаги: [[вид, вид, …], …], переходы: соседние по номеру точки следующего шага */
function expMap(seed){const r=rngOf(seed),m=[['fight']];for(let i=1;i<EXPN-1;i++){const n=i%3===2?2:3,l=[];
  for(let k=0;k<n;k++){const q=r();l.push(i<2?'fight':q<.5?'fight':q<.74?'elite':q<.88?'cache':'camp')}
  if(i===4||i===8)l[Math.floor(r()*n)]='camp';if(i===3)l[Math.floor(r()*n)]='cache';if(!l.some(k=>k==='fight'||k==='elite'))l[Math.floor(r()*n)]='fight';if(l.every(k=>k==='elite'))l[0]='fight';m.push(l)}
 m.push(['boss']);return m}
/* куда можно пойти с точки k шага i */
const expNext=(m,i,k)=>{if(i<0)return[0];const a=m[i].length,b=m[i+1]?m[i+1].length:0;return Array.from({length:b},(_,j)=>j).filter(j=>a===1||b===1||Math.abs(j/(b-1)-k/(a-1))<=.5)};
const isFight=k=>k==='fight'||k==='elite'||k==='boss';
/* во сколько раз больше доход врага на этом шаге */
const expPow=(st,i,kind)=>.62+.045*i+.085*(st-1)+(kind==='elite'?.16:0)+(kind==='boss'?-.1:0);
/* враг для точки: копит и строит, как обычный бот, столько же раундов, только с другим доходом */
function expFoe(st,i,kind,pool){const old=G,p=newP(pick(HEROES),''),q=newP('guard','');p.allow=st>2?BNEW:st>1?BNEW.slice(0,4):[];const f=expPow(st,i,kind);G={mode:'exp',round:0,pool,size:EXPSIZE,p:[q,p]};
 try{for(let r=1;r<=i+1;r++){G.round=r;pay(p);const inc=r===1?K.first:K.inc(r);p.gold=Math.max(0,p.gold+Math.round(inc*(f-1)));botPrep(p,i>1||st>1)}
  p.boons=[];if(kind==='elite')p.boons.push(pick(RELK.filter(k=>RELICS[k]===1)));if(st>4&&kind!=='boss')p.boons.push(pick(['hp','atk','shield','crit','leech']));if(st>7)p.boons.push(pick(['hp','atk','energy']));
  if(kind==='boss'){const b=pick(BOSSES),c=COLS>>1,keep=field(p).sort((a,b)=>U[b.type].cost*mult(b.star)-U[a.type].cost*mult(a.star)).slice(0,Math.round(cap(p)*.45));p.units=keep;p.blds=p.blds.filter(v=>v.type!=='barracks');for(const l of[p.units,p.blds])for(const u of[...l])if(Math.abs(u.c-c)<=1&&u.r<=1){u.r=-9;const w=cellBy(p,rowsBy([1,2,0]),colsBy(1),(r,x)=>Math.abs(x-c)>1||r>1);if(w)Object.assign(u,w);else l.splice(l.indexOf(u),1)}
   p.units.push({id:uid++,type:b,star:1,f:true,r:U[b].row?1:0,c,mul:1.75+.15*(st-1)});p.boss=b}
  p.plan=null}finally{G=old}return p}
/* три находки на выбор: одна из них обычно особая, экспедиционная */
const expOffer=(p,n=3)=>{const a=RELK.filter(k=>!(p.boons.includes(k)&&k!=='xcap'&&k!=='xgold')),b=BOONK.filter(k=>!['cit','roll','bcap'].includes(k)&&!(has(p,k)&&['cap'].includes(k))),o=[];while(o.length<n){const k=pick(Math.random()<.55?a:b);if(!o.includes(k))o.push(k)}return o};
/* утешение за проигранный бой: немного денег, чтобы вторая попытка была другой */
const expPity=()=>Math.round(K.inc(G.round)*.45);
