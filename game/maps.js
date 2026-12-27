/* ---------- Карты: размер, вид, преграды и дорога в обход ----------
   Размер задаёт клетки, экономику и число бойцов. Вид задаёт преграды в середине поля.
   Всё зеркально сверху вниз, поэтому у обоих игроков условия одинаковые. */
const CW=22,CH=20;
/* k во сколько раз больше целей у умений, rk радиусы, tl добавка ко времени боя, cap/bcap пределы бойцов и построек по раундам, inc доход, mot разных бойцов для пёстрой компании, own/grab захват клеток всего и за бой */
const SIZE={
s:{cols:6,rows:3,cit:2000,shop:5,pool:12,k:1,rk:1,tl:0,first:11,inc:r=>6+Math.min(5,r),cap:r=>Math.min(8,2+r),bcap:r=>Math.min(5,1+Math.ceil(r/2)),rich:7,tax:2,capB:1,bcapB:1,mot:6,own:3,grab:2,half:26,gap:{field:10,river:28,rocks:34,lake:36,canyon:30,pole:64}},
m:{cols:9,rows:4,cit:3300,shop:7,pool:14,k:1.6,rk:1.15,tl:5,first:20,inc:r=>11+2*Math.min(5,r),cap:r=>Math.min(16,3+2*r),bcap:r=>Math.min(8,2+r),rich:12,tax:3,capB:1,bcapB:1,mot:8,own:4,grab:3,half:44,gap:{field:24,river:36,rocks:50,lake:54,canyon:40,pole:84}},
l:{cols:14,rows:5,cit:7000,shop:10,pool:16,k:2.6,rk:1.35,tl:12,first:36,inc:r=>22+4*Math.min(5,r),cap:r=>Math.min(28,6+4*r),bcap:r=>Math.min(12,3+2*r),rich:22,tax:6,capB:1,bcapB:2,mot:10,own:6,grab:4,half:74,gap:{field:40,river:48,rocks:70,lake:74,canyon:52,pole:104}}};
const SIZES=Object.keys(SIZE),KINDS=['field','river','rocks','lake','canyon'],isKind=k=>KINDS.includes(k)||k==='pole';
/* «Полюс»: алтарь всегда в центре, на средней карте по бокам две точки на выбор, на гигантской все пять */
const PTK=['gun','store','spring','light'];let PTS=[];
const ptsOf=seed=>{const a=hash(seed,911)%4,b=(a+1+hash(seed,912)%3)%4;return[PTK[a],PTK[b]]};
/* текущее поле: COLS×ROWS клеток, GW ширина, CX середина, MID линия посередине, YT..YB где можно стоять, CITY высота цитаделей (своя, чужая) */
let K=SIZE.s,KIND='field',COLS=6,ROWS=3,BENCH=6,GW=144,CX=72,GAP=10,MID=96,YT=37,YB=155,CITY=[163,29],CITMAX=2000,OBS=[],BLK=[],NAV=null;
const kindOf=seed=>KINDS[hash(seed,4021)%KINDS.length];
let MAPN=0; /* меняется с каждой картой, по нему картинка перерисовывает фон */
function setMap(size,kind,seed=0,pts){MAPN++;
 K=SIZE[size]||SIZE.s;KIND=isKind(kind)?kind:'field';COLS=BENCH=K.cols;ROWS=K.rows;GW=12+COLS*CW;CX=GW/2;GAP=K.gap[KIND];CITMAX=K.cit;
 const e0=24+(ROWS-1)*CH+17,o0=24+ROWS*CH+GAP+17;MID=(e0+o0)/2;YT=37;YB=2*MID-YT;CITY=[2*MID-29,29];OBS=[];BLK=[];PTS=[];
 if(KIND==='pole'){const two=Array.isArray(pts)&&pts.length===2&&pts.every(k=>PTK.includes(k))?pts:ptsOf(seed),l=size==='l'?[['light',.1],['gun',.3],['altar',.5],['store',.7],['spring',.9]]:[[two[0],.18],['altar',.5],[two[1],.82]];PTS=l.map(([k,f],i)=>({i,k,x:Math.round(GW*f),y:MID}))}
 const hh=GAP/2-8,R=n=>hash(seed,n+77),big=SIZES.indexOf(size);
 /* полоса поперёк поля с проходами: ws середины проходов, w их ширина */
 const band=(ws,w,t)=>{let x=-40;for(const c of ws){OBS.push({x0:x,x1:c-w/2,y0:MID-hh,y1:MID+hh,t});x=c+w/2}OBS.push({x0:x,x1:GW+40,y0:MID-hh,y1:MID+hh,t})};
 const at=l=>l.map(f=>Math.round(GW*f));
 if(KIND==='river')band(at([[.24,.76],[.18,.5,.82],[.13,.38,.62,.87]][big]),big?34:30,'water');
 if(KIND==='canyon')band(at([[.5],[.27,.73],[.18,.5,.82]][big]),[44,46,52][big],'cliff');
 if(KIND==='lake')for(const[a,b]of[[[.27,.73]],[[.24,.76]],[[.15,.42],[.58,.85]]][big])OBS.push({x0:Math.round(GW*a),x1:Math.round(GW*b),y0:MID-hh,y1:MID+hh,t:'lake'});
 if(KIND==='rocks'){const n=[2,3,5][big],w=(GW-20)/n;for(let i=0;i<n;i++){const x=10+w*(i+.3+R(i)%40/100),r=5+R(i+20)%4;if(R(i+40)%3)for(const s of[-1,1])OBS.push({x,y:MID+s*(hh-r+1),r,t:'rock'});else OBS.push({x,y:MID,r:r+2,t:'rock'})}
  /* на больших картах несколько валунов стоят прямо в клетках, у обоих в одних и тех же */
  for(let i=0;i<[0,2,4][big];i++){const c=Math.floor((i+R(i+60)%80/100)*COLS/[1,2,4][big]),r=1+R(i+80)%(ROWS-2);BLK.push([r,c]);for(const s of[0,1]){const q=cell(s,r,c);OBS.push({x:q.x,y:q.y,r:7,t:'rock',in:1})}}}
 NAV=OBS.length?{w:Math.ceil(GW/8),h:Math.ceil(2*MID/8),f:new Map(),free:null}:null;
 if(NAV){NAV.free=new Uint8Array(NAV.w*NAV.h);for(let j=0;j<NAV.h;j++)for(let i=0;i<NAV.w;i++){const x=i*8+4,y=j*8+4;NAV.free[j*NAV.w+i]=x>=8&&x<=GW-8&&y>=YT-6&&y<=YB+6&&!hitObs(x,y,5)?1:0}}}
const setGeo=g=>{setMap(g.size||'s',g.map||'field',g.seed|0,g.pts);if(g.allin)BENCH=0};
const blkd=(r,c)=>BLK.some(b=>b[0]===r&&b[1]===c);
const inObs=(o,x,y,p)=>o.r?(x-o.x)*(x-o.x)+(y-o.y)*(y-o.y)<(o.r+p)*(o.r+p):x>o.x0-p&&x<o.x1+p&&y>o.y0-p&&y<o.y1+p;
const hitObs=(x,y,p)=>OBS.some(o=>inObs(o,x,y,p));
/* пересекает ли отрезок преграду с запасом p */
function segHit(o,x0,y0,x1,y1,p){const dx=x1-x0,dy=y1-y0;
 if(o.r){const l=dx*dx+dy*dy,t=l?Math.max(0,Math.min(1,((o.x-x0)*dx+(o.y-y0)*dy)/l)):0,a=x0+dx*t-o.x,b=y0+dy*t-o.y;return a*a+b*b<(o.r+p)*(o.r+p)}
 let a=0,b=1;for(const[s,d,l,h]of[[x0,dx,o.x0-p,o.x1+p],[y0,dy,o.y0-p,o.y1+p]]){if(Math.abs(d)<1e-9){if(s<=l||s>=h)return false;continue}let u=(l-s)/d,v=(h-s)/d;if(u>v){const q=u;u=v;v=q}if(u>a)a=u;if(v<b)b=v;if(a>=b)return false}return true}
const clearWay=(a,b,p=4)=>!OBS.some(o=>segHit(o,a.x,a.y,b.x,b.y,p));
/* скалы закрывают от прямых выстрелов */
const seen=(a,b)=>KIND!=='canyon'||!OBS.some(o=>segHit(o,a.x,a.y,b.x,b.y,0));
/* расстояния до клетки цели по сетке 8×8, считаются один раз за бой для каждой клетки */
function flow(x,y){const{w,h,free,f}=NAV,cl=(v,m)=>Math.max(0,Math.min(m-1,Math.floor(v/8)));let c=cl(y,h)*w+cl(x,w);if(f.has(c))return f.get(c);
 const d=new Int32Array(w*h).fill(1e9),q=[];let s=c;if(!free[s]){let b=1e9;for(let i=0;i<w*h;i++)if(free[i]){const a=i%w-c%w,e=(i/w|0)-(c/w|0),n=a*a+e*e;if(n<b){b=n;s=i}}}
 d[s]=0;q.push(s);for(let k=0;k<q.length;k++){const i=q[k],X=i%w,Y=i/w|0,D=d[i];for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){if(!a&&!b)continue;const x1=X+a,y1=Y+b;if(x1<0||y1<0||x1>=w||y1>=h)continue;const j=y1*w+x1;if(!free[j]||a&&b&&(!free[Y*w+x1]||!free[y1*w+X]))continue;const n=D+(a&&b?14:10);if(n<d[j]){d[j]=n;q.push(j)}}}
 f.set(c,d);return d}
/* куда шагать бойцу u, чтобы дойти до e */
function wayTo(u,e){
 if(!NAV||u.fly||clearWay(u,e))return e;if(u.way&&u.wayT>B.t&&(u.way.x-u.x)*(u.way.x-u.x)+(u.way.y-u.y)*(u.way.y-u.y)>9)return u.way;
 const{w,h}=NAV,d=flow(e.x,e.y);let i=Math.max(0,Math.min(h-1,Math.floor(u.y/8)))*w+Math.max(0,Math.min(w-1,Math.floor(u.x/8))),r=null;
 for(let n=0;n<16;n++){const X=i%w,Y=i/w|0,D=d[i];let b=D,j=-1;for(let a=-1;a<2;a++)for(let c=-1;c<2;c++){const x=X+a,y=Y+c;if(x<0||y<0||x>=w||y>=h)continue;const m=y*w+x;if(d[m]<b&&(D>=1e9||!a||!c||d[Y*w+x]<1e9&&d[y*w+X]<1e9)){b=d[m];j=m}}
  if(j<0)break;i=j;const p={x:(j%w)*8+4,y:(j/w|0)*8+4};if(!r||clearWay(u,p))r=p;else break}
 if(!r)return e;u.way=r;u.wayT=B.t+.3;return r}
/* вытолкнуть из преграды */
function eject(u){if(!NAV||u.fly)return;for(const o of OBS)if(inObs(o,u.x,u.y,4)){if(o.r){let dx=u.x-o.x,dy=u.y-o.y,d=Math.sqrt(dx*dx+dy*dy);if(d<.1){dy=u.side?-1:1;d=1}u.x=o.x+dx/d*(o.r+4);u.y=o.y+dy/d*(o.r+4)}
  else{const l=u.x-(o.x0-4),r=o.x1+4-u.x,t=u.y-(o.y0-4),b=o.y1+4-u.y,m=Math.min(l,r,t,b);if(m===l&&o.x0>8)u.x=o.x0-4;else if(m===r&&o.x1<GW-8)u.x=o.x1+4;else if(t<b)u.y=o.y0-4;else u.y=o.y1+4}}}
