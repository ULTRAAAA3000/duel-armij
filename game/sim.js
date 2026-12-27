// node sim.js heroes|units|match <n>
const fs=require('fs');let src=fs.readFileSync(__dirname+'/engine.js','utf8');
const [what,n]=[process.argv[2],+process.argv[3]||40];
new Function('what','n',src+`
let L={};
const run=(c0,c1)=>{while(B.win===null){step();if(c0)botCast(0);if(c1)botCast(1);if(B.tick>9000)throw Error('stuck')}return B.win};
const S=()=>Math.floor(Math.random()*2**31);
if(what==='match'){for(const d of['easy','norm','hard']){let w=0,r=0,t=0,k=0,dr=0;for(let i=0;i<n;i++){G={round:0,p:[newP(pick(Object.keys(HERO))),newP(pick(Object.keys(HERO)))]};
 for(;;){G.round++;pay(G.p[0]);pay(G.p[1],d==='easy'&&G.round>1?-2:d==='hard'?1:0);botPrep(G.p[0],true);botPrep(G.p[1],d!=='easy');
  makeBattle(G.p.map(armyOf),G.round,S(),G.p.map(p=>p.hp));run(1,1);t+=B.t;k++;settle(G.p[0],0);settle(G.p[1],1);if(B.win===2)dr++;if(G.p[0].hp<=0||G.p[1].hp<=0||G.round>=30)break}
 if(G.p[0].hp>0&&G.p[1].hp<=0)w++;r+=G.round}
 console.log(d,'умный игрок выиграл',(w/n).toFixed(2),'раундов',(r/n).toFixed(1),'сек/бой',(t/k).toFixed(1),'ничьих',(dr/k).toFixed(2))}}
const put=(p,l)=>{p.units=[];p.blds=[];for(const t of l){const u={id:uid++,type:t,star:1,f:true};Object.assign(u,freeCell(p,t));p.units.push(u)}};
const score=()=>B.win===0?1:B.win===1?0:.5;
if(what==='heroes'){const H=Object.keys(HERO);for(const h of H){let r='';for(const R of[2,6]){let w=0;G={round:R,p:[newP(h),newP(h)]};
 for(let i=0;i<n;i++){const l=Array.from({length:R+2},()=>pick(TYPES));for(const p of G.p){put(p,l);for(const b of['wall','tower','trap','decoy'].slice(0,bcap())){p.gold=9;build(p,b)}if(R>4)for(const u of p.units)if(u.id%2)u.star=2}
  const o=i%2;G.p[0].hero=o?h:pick(H.filter(x=>x!==h));G.p[1].hero=o?pick(H.filter(x=>x!==h)):h;makeBattle(G.p.map(armyOf),R,S(),[CITMAX,CITMAX]);run(1,1);const q=score()*.5+.5*(B.cit[0]-B.cit[1]>0?1:B.cit[0]===B.cit[1]?.5:0);w+=o?q:1-q}r+=' р'+R+' '+(w/n).toFixed(2)}console.log(h,r)}}
if(what==='units'){G={round:4,p:[newP('guard'),newP('guard')]};for(const a of TYPES){let w=0;for(let i=0;i<n;i++){const o=i%2,c=pick(TYPES.filter(t=>t!==a)),b=['knight','archer','berserk','mage'];put(G.p[o],[...b,a,a]);put(G.p[1-o],[...b,c,c]);for(const p of G.p){p.gold=9;build(p,'wall');p.gold=9;build(p,'tower')}makeBattle(G.p.map(armyOf),4,S(),[CITMAX,CITMAX]);B.cast=[1,1];run();w+=o?1-score():score()}console.log(a,U[a].cost,(w/n).toFixed(2))}
 for(const a of[...BTYPES]){let w=0;for(let i=0;i<n;i++){const o=i%2,b=['knight','archer','berserk','mage','rider'];put(G.p[o],b);put(G.p[1-o],b);G.p[o].gold=9;build(G.p[o],a);G.p[1-o].gold=9;makeBattle(G.p.map(armyOf),4,S(),[CITMAX,CITMAX]);B.cast=[1,1];run();const c=B.cit[o]-B.cit[1-o];w+=c}console.log(a,BL[a].cost,'перевес цитадели',(w/n).toFixed(0))}}
`)(what,n);
