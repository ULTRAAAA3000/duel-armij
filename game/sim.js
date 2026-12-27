// Проверка баланса: node game/sim.js match|heroes|units|blds|boons <n>
const fs=require('fs'),src=fs.readFileSync(__dirname+'/prog.js','utf8')+fs.readFileSync(__dirname+'/engine.js','utf8');
new Function('what','n','part',src+`
const S=()=>Math.floor(Math.random()*2**31),H=HEROES;
const run=(c0,c1)=>{while(B.win===null){step();if(c0)botCast(0);if(c1)botCast(1);if(B.tick>9000){console.log('stuck',JSON.stringify(B.u.filter(u=>u.hp>0).map(u=>[u.type,u.side,u.x|0,u.y|0,+u.hp.toFixed(1),+u.stun.toFixed(1),u.jump,u.tg&&(u.tg.type||'cit'),u.charm,u.god])),B.ord,B.siege);throw Error('stuck')}}return B.win};
const score=()=>(B.win===0?1:B.win===1?0:.5)*.5+.5*(B.cit[0]>B.cit[1]?1:B.cit[0]===B.cit[1]?.5:0);
const put=(p,l)=>{p.units=[];p.blds=[];for(const t of l){const u={id:uid++,type:t,star:1,f:true};Object.assign(u,freeCell(p,t));p.units.push(u)}};
const mkG=r=>{G={round:r,seed:S(),p:[newP('guard'),newP('guard')]};G.pool=TYPES};
if(what==='match')for(const d of part?[part]:DIFFS){let w=0,r=0,t=0,k=0,dr=0,us=0,gr=0,ff=0;for(let i=0;i<n;i++){const seed=S();G={round:0,seed,pool:poolOf(seed),p:[newP(pick(H)),newP(pick(H))]};
 for(;;){G.round++;pay(G.p[0]);pay(G.p[1],d==='easy'&&G.round>1?-2:d==='hard'?1:0);botPrep(G.p[0],true);botPrep(G.p[1],d!=='easy');
  makeBattle(G.p.map(armyOf),G.round,S(),G.p.map(p=>p.hp));run(1,1);us+=B.used[0];t+=B.t;k++;settle(G.p[0],0);settle(G.p[1],1);conquer();G.p.forEach(evict);gr+=B.grab[0].length;ff+=B.forms[0].length;if(B.win===2)dr++;if(G.p[0].hp<=0||G.p[1].hp<=0||G.round>=20)break}
 if(G.p[0].hp>G.p[1].hp)w++;r+=G.round}
 console.log(d,'игрок выиграл',(w/n).toFixed(2),'раундов',(r/n).toFixed(1),'сек/бой',(t/k).toFixed(1),'ничьих',(dr/k).toFixed(2),'умений за бой',(us/k).toFixed(1),'захватов за матч',(gr/n).toFixed(1),'построений',(ff/k).toFixed(1))}
if(what==='heroes')for(const h of part?H.filter((_,i)=>i%4==part-1):H){let r='';for(const R of[2,6]){let w=0;mkG(R);
 for(let i=0;i<n;i++){const l=Array.from({length:R+2},()=>pick(TYPES));for(const p of G.p){put(p,l);for(const b of['wall','tower','trap','decoy'].slice(0,bcap(p))){p.gold=9;build(p,b)}if(R>4)for(const u of p.units)if(u.id%2)u.star=2}
  const o=i%2;G.p[o?0:1].hero=h;G.p[o?1:0].hero=pick(H.filter(x=>x!==h));makeBattle(G.p.map(armyOf),R,S(),[CITMAX,CITMAX]);run(1,1);const q=score();w+=o?q:1-q}r+=' р'+R+' '+(w/n).toFixed(2)}console.log(h.padEnd(10),r)}
if(what==='units'){mkG(4);for(const a of TYPES){let w=0;for(let i=0;i<n;i++){const o=i%2,c=pick(TYPES.filter(t=>t!==a)),b=['knight','archer','berserk','mage'];put(G.p[o],[...b,a,a]);put(G.p[1-o],[...b,c,c]);for(const p of G.p){p.gold=9;build(p,'wall');p.gold=9;build(p,'tower')}makeBattle(G.p.map(armyOf),4,S(),[CITMAX,CITMAX]);B.en=[-1e9,-1e9];run();w+=o?1-score():score()}console.log(a.padEnd(9),U[a].cost,(w/n).toFixed(2))}}
if(what==='level')for(const k of['all',...STATS]){let w=0;for(let i=0;i<n;i++){const o=i%2,R=2+i%5,l=Array.from({length:R+2},()=>pick(TYPES));mkG(R);for(const p of G.p){put(p,l);p.gold=9;build(p,'tower');p.gold=9;build(p,'wall')}const h=pick(H);G.p[0].hero=G.p[1].hero=h;G.p[o].lv=STATS.map(q=>k==='all'||q===k?5:0);makeBattle(G.p.map(armyOf),R,S(),[CITMAX,CITMAX]);run(1,1);w+=o?1-score():score()}console.log(k.padEnd(8),(w/n).toFixed(2))}
if(what==='orders'){for(const a of ORDERS){let r='';for(const b of ORDERS){let w=0;for(let i=0;i<n;i++){mkG(4);const o=i%2,l=Array.from({length:6},()=>pick(TYPES));for(const p of G.p){put(p,l);p.gold=9;build(p,'tower')}G.p[o].order=a;G.p[1-o].order=b;makeBattle(G.p.map(armyOf),4,S(),[CITMAX,CITMAX]);run(1,1);w+=o?1-score():score()}r+=' '+b+' '+(w/n).toFixed(2)}console.log(a.padEnd(7),r)}}
if(what==='blds'||what==='boons'){mkG(4);for(const a of what==='blds'?BTYPES:BOONK){let w=0;for(let i=0;i<n;i++){const o=i%2,b=['knight','archer','berserk','mage','rider','healer'];for(const p of G.p){put(p,b);p.boons=[]}if(what==='blds'){G.p[o].gold=9;build(G.p[o],a)}else G.p[o].boons=[a];makeBattle(G.p.map(armyOf),4,S(),[CITMAX,CITMAX]);B.en=[-1e9,-1e9];if(a==='energy')B.en=[25,25];run(a==='energy',a==='energy');w+=B.cit[o]-B.cit[1-o]}console.log(a.padEnd(9),'перевес цитадели',(w/n).toFixed(0))}}
`)(process.argv[2],+process.argv[3]||40,process.argv[4]);
