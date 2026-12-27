/* ---------- Прокачка героев ---------- общая для игры и сервера: build.js кладёт копию в server/prog.mjs
   Состояние: {g: кристаллы, h: {герой: [уровни характеристик]}} */
const STATS=['power','attack','speed','energy','armor','command'],STATMAX=5,STEP=[20,40,70,110,160],GEM0=60;
const STARTERS=['guard','witch','druid','beast'];
const PRICE={chief:60,engineer:60,frost:60,whaler:60,explorer:60,illusion:120,storm:120,giant:120,alchemist:120,gunner:120,necro:200,spy:200,wind:200,bard:200,vampire:200,captain:200,emperor:300,yeti:300,chrono:300,oracle:300,
miner:60,hunter:60,cook:60,general:60,keeper:120,abbot:120,tinker:120,smith:120,tide:120,boar:120,dawn:200,shade:200,runes:200,plague:200,raven:200,thorn:200,mason:200,banshee:200,dragon:300,mirror:300,dice:300,astro:300,magnet:300,phoenix:300};
/* любимая характеристика героя растёт в полтора раза быстрее */
const FAV={guard:'armor',witch:'power',druid:'command',beast:'command',chief:'command',engineer:'armor',frost:'power',whaler:'attack',explorer:'energy',illusion:'energy',storm:'speed',giant:'armor',alchemist:'power',gunner:'attack',necro:'energy',spy:'attack',wind:'speed',bard:'energy',vampire:'command',captain:'power',emperor:'command',yeti:'armor',chrono:'energy',oracle:'power',
miner:'power',hunter:'attack',cook:'command',general:'command',keeper:'attack',abbot:'armor',tinker:'energy',smith:'command',tide:'power',boar:'attack',dawn:'armor',shade:'speed',runes:'power',plague:'energy',raven:'speed',thorn:'power',mason:'armor',banshee:'energy',dragon:'attack',mirror:'power',dice:'energy',astro:'power',magnet:'speed',phoenix:'power'};
const GEMS={easy:10,norm:30,hard:60,rankWin:50,rankDraw:25,rankLose:10};
const LV0=()=>STATS.map(()=>0),progNew=()=>({g:GEM0,h:Object.fromEntries(STARTERS.map(k=>[k,LV0()]))});
const progOwn=(s,k)=>Object.prototype.hasOwnProperty.call(s.h,k);
function progOpen(s,k){if(!Object.prototype.hasOwnProperty.call(PRICE,k)||progOwn(s,k)||s.g<PRICE[k])return false;s.g-=PRICE[k];s.h[k]=LV0();return true}
function progUp(s,k,i){if(!progOwn(s,k)||!Number.isInteger(i)||i<0||i>=STATS.length||s.h[k][i]>=STATMAX||s.g<STEP[s.h[k][i]])return false;s.g-=STEP[s.h[k][i]];s.h[k][i]++;return true}
/* сколько кристаллов вложено всего; null, если состояние испорчено */
function progWorth(s){if(!s||typeof s!=='object'||!Number.isInteger(s.g)||s.g<0||!s.h||typeof s.h!=='object')return null;let n=s.g;for(const k of Object.keys(s.h)){const l=s.h[k];if(!STARTERS.includes(k)&&!Object.prototype.hasOwnProperty.call(PRICE,k)||!Array.isArray(l)||l.length!==STATS.length||l.some(v=>!Number.isInteger(v)||v<0||v>STATMAX))return null;n+=STARTERS.includes(k)?0:PRICE[k];for(const v of l)for(let i=0;i<v;i++)n+=STEP[i]}return n}
const heroLv=l=>1+l.reduce((a,b)=>a+b,0);
/* ---------- Своя база ---------- за ядра льда из экспедиций. c: ядра, b: уровни крепости, n: открытые постройки, x: сколько ступеней экспедиции пройдено */
const BASEK=['hull','guns','mason','store','hearth'],BASEMAX=5,BSTEP=[12,25,45,75,110];
const BPRICE={blower:20,igloo:25,horn:30,mine:35,coil:45,portal:55,gen:60,geyser:75};
/* награда за шаг экспедиции: ядра за бой, сильного врага, находку и босса */
const CORES={fight:3,elite:7,cache:2,camp:0,boss:25},EXPN=10,EXPMAX=10,coreK=st=>1+.15*(st-1);
const progFix=s=>{s.c=s.c||0;s.b=s.b||BASEK.map(()=>0);s.n=s.n||[];s.x=s.x||0;return s};
function baseUp(s,i){progFix(s);if(!Number.isInteger(i)||i<0||i>=BASEK.length||s.b[i]>=BASEMAX||s.c<BSTEP[s.b[i]])return false;s.c-=BSTEP[s.b[i]];s.b[i]++;return true}
function baseNew(s,k){progFix(s);if(!Object.prototype.hasOwnProperty.call(BPRICE,k)||s.n.includes(k)||s.c<BPRICE[k])return false;s.c-=BPRICE[k];s.n.push(k);return true}
/* сколько ядер вложено в базу; null, если состояние испорчено */
function baseWorth(s){if(!s||typeof s!=='object')return null;if(s.c===undefined&&s.b===undefined&&s.n===undefined&&s.x===undefined)return 0;if(!Number.isInteger(s.c)||s.c<0||!Array.isArray(s.b)||s.b.length!==BASEK.length||s.b.some(v=>!Number.isInteger(v)||v<0||v>BASEMAX)||!Array.isArray(s.n)||new Set(s.n).size!==s.n.length||s.n.some(k=>!Object.prototype.hasOwnProperty.call(BPRICE,k))||!Number.isInteger(s.x)||s.x<0||s.x>EXPMAX)return null;let n=s.c;for(const v of s.b)for(let i=0;i<v;i++)n+=BSTEP[i];for(const k of s.n)n+=BPRICE[k];return n}
/* ядра за поход: got это список пройденных точек */
const expCores=(got,st)=>Math.round(got.reduce((a,k)=>a+(CORES[k]||0),0)*coreK(st)),expGems=(win,st)=>win?30+10*st:0;
