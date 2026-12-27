'use strict';
const PAL={i:'#bfeaff',l:'#7cc54b',n:'#2b3a67',v:'#b58be8',m:'#c3cfae',a:'#ff9ec4',f:'#c08a3a',x:'#e9edf2',z:'#35b5a5',u:'#7d6a58',j:'#93a0a8',q:'#5d6a73',s:'#f2b98a',S:'#c98656',w:'#fff6e0',W:'#d9e3e6',g:'#a3b4bf',d:'#667683',k:'#352c44',K:'#231c30',b:'#8a5230',B:'#5d351f',y:'#ffc83d',o:'#e8622c',O:'#ffa14a',e:'#1c1420',p:'#7a4bb8',P:'#56318c',c:'#6df0e6',r:'#a82b3a',R:'#7a1c2c',h:'#d9a04a',G:'#4d8f4a'};
const TEAM=[{T:'#3f86ee',t:'#2559b0'},{T:'#e8492f',t:'#a32a1c'}];
const ART={
knight:['......TT......','.....TTT......','....gWWWgg....','...gWWWgggg...','...gkkkkkkg...','...gkykkykg...','...gggggggd...','..TTgWgggdTT..','.yyyyyTTTTgg..','.yTTTyTTTtgg..','.yTwTyTTTt.g..','.yTTTyyyyy.g..','.yTTTyTTtt....','..yyy.dd.dd...','......dd.dd...'],
archer:['.....TTTT.....','....TTTTTT.b..','...TTtssst..b.','...TtsesestwbW','...TTsssss.w.b','....TTsssT.w.b','...TTTTTT..w.b','..sTTTTTTsswsb','..sTtTTTt..w.b','...tbbbbt..w.b','....TTTT...wb.','....bb.bb..b..','....bb.bb.....','....BB.BB.....'],
mage:['......pp......','.....ppP......','.....pppP.....','....pppypP....','..TTTTTTTTT...','....sesess.ccc','....ssssss.cwc','....wwwwww.ccc','...pwwwwwpp.b.','..pppwwwpppsb.','..sppTwTpp..b.','...ppTTTpp..b.','...ppppppp..b.','..pPpppPppp.b.'],
rogue:['.....kkkk.....','....kkkkkk....','...kkkkkkkk...','...kkssssskk..','...kkesseskk..','...kkTTTTTk...','..TTTTTTTT....','.TTkkkkkkkk...','TT.kkKKkkk.k..','.Wk.kkkkk.kW..','.W..bbybb..W..','.W..kkkkk..W..','....kk.kk.....','....KK.KK.....'],
healer:['....wwwwww....','...wwwwwwww...','...wwhhhhww.y.','...whssssh.yyy','...wsessesw.y.','...wssssssw.b.','....wsssw...b.','...wwwwwwww.b.','..wwwTTwwwssb.','..swTTTTww..b.','...wwTTwww..b.','...wwwwwww..b.','..wwwwwwwww.b.','..WWWWWWWWW.b.'],
shielder:['.....gggg.....','....gWWWgg....','....gggggg....','....sesess....','....ssssss....','..yyyyyyyyyy..','.yTTTTyyTTTTy.','.yTTTTyyTTTTy.','.yTTyyyyyyTTy.','.yTTyyyyyyTTy.','.yTTTTyyTTTTy.','..yTTTyyTTTy..','...yyyyyyyy...','....dd..dd....'],
rider:['.....gggg...........','....gWWggg..........','....gsesss.....bb...','....ssssss....bbbb..','...TTTTTT....bbbbeb.','..sTTTTTTs..BbbbbbbS','..sTtTTTssbbBbbb.bb.','.b.TTTTT.bbBbbb.....','bbbbTTbbbbbbbbb.....','b.bbbbbbbbbbbb......','..bbbbbbbbbbbb......','..bb.bb...bb.bb.....','..bb..b...bb..b.....','..kk..k...kk..k.....'],
sapper:['....yyyyyy....','...yyyyyyyy...','..yyyywwyyyy..','...sssssss....','...sesses.....','...sosssos.o..','....ooooo.kO..','..TTTTTTT.kk..','.sTTbTTbTskkk.','.sTtbTTbt.kkkk','...bbbbbb.kkkk','...bbbbbb..kk.','...bb..bb.....','...BB..BB.....'],
wolf:['...........q.q..','...........qqqq.','q.........qqqeq.','qq..jjjjjjqqqqqk','.qqjjjjjjjjqqww.','..jjjjjjjjjjw...','..jjwjjjjjjj....','..jj.w...jjj....','..j..j...j.j....','..q..q...q.q....'],
golem:['....jjjjjj....','...jjjjjjjj...','...jcjjjcjj...','...jjjjjjjj...','.jjjqqqqqjjjj.','jjjjjjjjjjjjjj','jjjqjjTTjjqjjj','jjj.jjTTjj.jjj','jjj.jjjjjj.jjj','qqq.jqqqqj.qqq','qqq.jjjjjj.qqq','....jjj.jjj...','....qqq.qqq...','....qqq.qqq...'],
berserk:['..w........w..','..ww.gggg.ww..','...wggggggw...','....gyyyyg....','....sesses.gg.','....oooooo.ggg','....oosooobggg','..sssooosssbgg','..ssssssssbbg.','..sSssssSs.b..','..ssbyybb..b..','...bTTTTb..b..','...bb..bb.....','...BB..BB.....']};
const BART={
wall:['jjjj.jjjj.jjjj.jj','jWjj.jWjj.jWjj.jj','jjjjjjjjjjjjjjjjj','qqqqqqqqqqqqqqqqq','jjWjjjqjjjWjjqjjj','jjjjjjqjjjjjjqjjj','qqqqqqqqqqqqqqqqq','jjqjjjWjjqjjjjWjj','jjqjjjjjjqjjjjjjj','qqqqqqqqqqqqqqqqq','jWjjjqjjjWjjqjjjj','jjjjjqjjjjjjqjjjj','qqqqqqqqqqqqqqqqq'],
tower:['.......TTT....','.......TTTTT..','.......b......','jj.jj..b.jj.jj','jjjjjjjjjjjjjj','jWjjjjjjjjjjqq','.qqqqqqqqqqqq.','..jWjjjjjjqq..','..jjjkkkjjqq..','..jjjkkkjjqq..','..jWjjjjjjqq..','..jjjjWjjjqq..','..jjjjjjjjqq..','..jWjjTTjjqq..','..jjjTTTTjqq..','..jjjTTTTjqq..','..jjjjTTjjqq..','..jjWjjjjjqq..','.jjjjjjjjjqqq.','.qqqqqqqqqqqq.'],
trap:['..W...W...W...','..W...W...W...','.Wg..Wg..Wg...','.Wg..Wg..Wg.W.','BWgBBWgBBWgBWg','BbbbbbbbbbbbbB','.BBBBBBBBBBBB.'],
dome:['......ii......','.....iwii.....','.....icci.....','....icwcci....','....iccccz....','....icccz.....','.....iczz.....','......zz......','...y......y...','...yyyyyyyy...','....fyyyyf....','.....jjjj.....','.....jWjq.....','....jjjjqq....','...jjjjjqqq...','...qqqqqqqq...'],
catapult:['...........jj.','..........jjqj','.........bjjjj','........bb.jj.','.......bb.....','......bb......','.b...bb...b...','.bb.bbB..bb...','..bbbbB.bb....','..Bbbbbbbbbb..','.bbbbTTbbbbbb.','.BBBBBBBBBBBB.','..kkk....kkk..','.kkfkk..kkfkk.','..kkk....kkk..'],
barracks:['.......b......','.......TTT....','.......b......','......TTt.....','.....TTTtt....','....TTwTttt...','...TTTwTtttt..','..TTTwwTttttt.','.TTTTwkkwttttt','.wwwwkkkkwwww.','.TTTwkkkkwttt.','.TTTwkkkkwttt.','.TTwkkkkkkwtt.','.BBBkkkkkkBBB.'],
decoy:['.....yyyy.....','....yhhhhy....','....heyheh....','....hhkkhh....','.....yhhy.....','bbbbTTTTTTbbbb','.yh.TTTTTT.hy.','.y..TTttTT..y.','....yhyhyh....','....hyhyhy....','.....yhyh.....','......bb......','......bb......','.....bBBb.....']};
const FACE={ /* половины портретов, вторая сторона зеркальная */
engineer:['........','.....fff','...fffff','..ffffff','..fkkkkf','.BkkccWk','..fkcckk','..bkkkkb','...sssss','...ssess','...sssss','...hhhhs','....hhhh','..yyyyss','.yyyyybb','yyyybbbb'],
illusion:['.....nnn','...nnnnn','...nnvnn','...nnnnn','...nnnnn','.nnnnnnn','nnnnnnnn','...kssss','...wwwww','...wkkww','...wwwww','....wwrr','.....sss','..nnnnay','.nnnnnaa','nnnvnnnn'],
necro:['........','....PPPP','...PPPPP','..PPPPkk','..PPkkmm','..PPkmmm','..PkmmGm'.replace('G','l'),'..Pkmkkm','..Pkmmmm','..PPkmmk','..PPkkww','...PPkkm','..PPPPkk','.PPPPPPP','PPPPwPPP','PPPwwwPP'],
spy:['........','....rrrr','..rrrrrr','..rRRRRR','.kkkkkkk','kkkkkkkk','...bbsss','...bssss','...bsess','..bbssss','..bbkkkk','..bbkkkk','..bb.kkk','..kkkkkk','.kkkkkkk','kkkkrkkk'],
storm:['.....x..','...xxx.x','..xxxxxx','.xxxxxxx','.xxxxsss','..xxssss','..xxxsss','..xsscss','..xsssss','..xxsxxx','..xxxxxx','...xxxxr','...xxxxx','..nnxxxx','.nnnnxxx','nnynnnxx'],
frost:['.......i','...i..iw','...ii.ii','...iiiic','..xxxxxx','..xxxxxx','.xxxwwww','.xxwwwww','.xxwwnww','.xxwwwww','.xxwwwwa','.xx.wwww','.xx..www','..iiiiww','.iiiiiic','iiiciiii'],
druid:['b..b....','bb.b....','.bbb.lll','..bblllG','..lllGll','.llGllll','..llllss','...lssss','...ssess','...sssss','..bbsbbb','..bbbbbb','...bbbbb','..GGbbbb','.GGGGbbb','GGlGGGbb'],
giant:['....y..y','....yy.y','....yyyy','....yryy','...jjjjj','..jjjjjj','..jssssj','..ssssss','..ssseSs','..jsssss','..jjjjjj','..jjjjrr','..jjjjjj','.qqjjjjj','qqqqjjjj','qqqqqjjj'],
vampire:['........','....kkkk','...kkkkk','..kkkkkk','..kkkkwk','..kkwwww','..kwwwww','...wwwww','...wwrww','...wwwww','k..wwwww','kk..wrrr','kkk.wwKw'.replace('K','k'),'kkrr.www','krrrrkkw','krrrkkkr'],
alchemist:['........','....GGGG','...GGGGG','..GGGGGG','..GGkkkk','..GkGGGk','..GkkkkG','..Gklllk','..Gklllk','..GkkkkG','..GGkBBB','...GkBff','....kBff','..GGGkBB','.GGGGGkk','GGGlGGGG'],
wind:['..w...w.','..wz.zw.','..zwzzwz','...zzzzz','..yyyyyy','..kkkkkk','..kkssss','..kSSSSS','..kSSeSS','..kwwSSS','..kSSSSS','..kSSSrr','..kkSSSS','..zzzSSS','.zzwzzzz','zzzzwzzz'],
bard:['.....w..','....ww..','...wwaaa','..waaaaa','.aaaaaaa','aaaaaaaa','..hhhsss','..hhssss','..hsseSs','..hsssss','..hsssra','..hhssss','...h.sss','..vvvvyy','.vvvvvvv','vvyvvvvv'],
gunner:['........','...nnnnn','..nnnnnn','.nnnnyyy','nnnnnnwn','nyyyyyyy','...kssss','...sssss','...ssess','...sssss','...BBBBs','..BBBBBB','....BBBB','..nnyBBB','.nnnynnn','ynnnynnn'],
chrono:['....yyyy','...ywwww','..ywwwwk','..ywwwwk','..ywwwwk','..ywwwkk','...ywwww','....yyyy','...sssss','...ssess','...sssss','...xxxxx','....xxxx','..zzzxxx','.zzzzzxx','zzyzzzzx'],
beast:['..u.....','.uuu..uu','.uauuuuu','.uuuuuuu','..uuuuuu','..uukuuu','..uuuuuk','..bbbsss','..bbssss','..bsseSs','..bsssss','..bssssr','..bb.sss','..uuuuww','.uuuuuuw','uuuuBuuu'],
guard:['.......y','.....yyy','....gWWW','...gWWWW','...gWyyy','...gkkkk','...gkckk','...gWWkg','...gWWkW','....gWkW','..yygggg','.yTTyggg','yTTTTyyy','yTTTTTyT','TTTTTTyy','tTTTTTyT'],
witch:['......o.','.....oOo','...oooOO','..ooOOOO','..oOOOss','.ooOssss','.oOsssss','.oOssess','.oOsssss','..oOsssr','..oOOsss','...oOOss','..rrrOss','.rrrrrry','rrrrrrry','rrRrrrrr'],
chief:['..d.....','..dd....','..dddddd','..dgdddd','..dgkddW','...ddWWW','..ddkkkk','..dsssss','..dssess','..drrsss','...sssss','...bbSSS','..bbbbbk','.ddbbbbb','ddddbbbs','dddddsss']};
function sprite(rows,side,line){
 const w=Math.max(...rows.map(r=>r.length))+2,h=rows.length+2,c=document.createElement('canvas');c.width=w;c.height=h;
 const x=c.getContext('2d'),at=(i,j)=>{const q=rows[j]&&rows[j][i];return q&&q!=='.'?q:0};
 for(let j=-1;j<=rows.length;j++)for(let i=-1;i<w-1;i++){
  const q=at(i,j);
  if(q)x.fillStyle=TEAM[side][q]||PAL[q];
  else if(at(i-1,j)||at(i+1,j)||at(i,j-1)||at(i,j+1))x.fillStyle=line||'#1c1420';else continue;
  x.fillRect(i+1,j+1,1,1)}
 return c}
const tint=(c,col)=>{const d=document.createElement('canvas');d.width=c.width;d.height=c.height;const x=d.getContext('2d');x.drawImage(c,0,0);x.globalCompositeOperation='source-in';x.fillStyle=col;x.fillRect(0,0,d.width,d.height);return d};
const SP={},IMG={};
const BSP={};
for(const k in ART){SP[k]=[0,1].map(s=>{const n=sprite(ART[k],s);return{n,f:tint(n,'#fff'),g:tint(n,'#4a3550'),i:tint(n,'#bfeaff'),p:tint(n,'#b58be8')}});IMG[k]=SP[k][0].n.toDataURL()}
for(const k in BART){SP[k]=[0,1].map(s=>{const n=sprite(BART[k],s);return{n,f:tint(n,'#fff'),g:tint(n,'#4a3550'),i:n,p:n}});IMG[k]=SP[k][0].n.toDataURL()}
for(const k in FACE)IMG[k]=sprite(FACE[k].map(r=>r+[...r].reverse().join('')),0).toDataURL();
const CIT=[0,1].map(s=>{const c=document.createElement('canvas');c.width=78;c.height=26;const x=c.getContext('2d'),R=(q,a,b,w,h)=>{x.fillStyle=q;x.fillRect(a,b,w,h)},m=s?'#a8776a':'#8296b0',d=s?'#865648':'#5f7390',l=s?'#c29384':'#a4b6cc',K='#1c1420';
 const box=(a,b,w,h)=>{R(K,a-1,b-3,w+2,h+4);for(let i=0;i<w;i+=4){R(m,a+i,b-2,2,2);if(i+2<w)x.clearRect(a+i+2,b-3,2,1)}R(m,a,b,w,h);R(d,a+w-3,b,3,h);R(l,a,b,w,1);for(let i=0;i<w*h/22;i++)R(i%2?d:l,a+1+(i*7)%(w-3),b+2+(i*5)%(h-3),2,1)};
 box(12,12,54,13);box(2,6,14,19);box(62,6,14,19);box(29,8,20,17);R(K,35,15,8,10);R('#5d351f',36,16,6,9);R('#3d2114',38,16,1,9);R('#ffd84a',7,11,3,4);R('#ffd84a',67,11,3,4);R(TEAM[s].T,32,10,14,3);R(TEAM[s].t,32,13,2,2);R(TEAM[s].t,44,13,2,2);return c});
