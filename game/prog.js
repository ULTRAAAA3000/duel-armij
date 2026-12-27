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
