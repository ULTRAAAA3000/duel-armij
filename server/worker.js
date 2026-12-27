// Сервер «Antarctic»: раздаёт игру, соединяет соперников, хранит аккаунты и рейтинг.
import {DurableObject} from 'cloudflare:workers';
import {GEMS,CORES,EXPN,EXPMAX,progNew,progFix,progOwn,progOpen,progUp,progWorth,baseUp,baseNew,baseWorth,expCores,expGems,LV0} from './prog.mjs'; // создаёт build.js из game/prog.js
const json=o=>JSON.stringify(o),V=11,DAY=864e5;
const CORS={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'content-type,authorization','Access-Control-Allow-Methods':'POST,OPTIONS','Access-Control-Max-Age':'86400'};
const reply=(o,status=200)=>new Response(json(o),{status,headers:{...CORS,'content-type':'application/json','cache-control':'no-store'}});
const hex=b=>[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join(''),enc=s=>new TextEncoder().encode(s),sha=async s=>hex(await crypto.subtle.digest('SHA-256',enc(s))),rand=n=>hex(crypto.getRandomValues(new Uint8Array(n)));
const rank=env=>env.RANK.get(env.RANK.idFromName('all'));
export default{async fetch(req,env){const u=new URL(req.url),m=u.pathname.match(/^\/ws\/room\/([A-Z0-9]{4,12})$/),ws=req.headers.get('Upgrade')==='websocket';
 if(u.pathname.startsWith('/ws/')){if(!ws)return new Response('websocket only',{status:426});
  if(m)return env.ROOM.get(env.ROOM.idFromName(m[1])).fetch(req);if(u.pathname==='/ws/queue')return env.QUEUE.get(env.QUEUE.idFromName('all')).fetch(req);if(u.pathname==='/ws/rank')return rank(env).fetch(req);return new Response('not found',{status:404})}
 if(u.pathname.startsWith('/api/')){if(req.method==='OPTIONS')return new Response(null,{status:204,headers:CORS});if(req.method!=='POST')return reply({err:'bad'},405);
  let b;try{const t=await req.text();if(t.length>2000)throw 0;b=JSON.parse(t||'{}')}catch(e){return reply({err:'bad'},400)}if(!b||typeof b!=='object')return reply({err:'bad'},400);
  const tok=(req.headers.get('authorization')||'').replace(/^Bearer /,'').slice(0,80),r=await rank(env).api(u.pathname.slice(5),b,tok,req.headers.get('cf-connecting-ip')||'local');return reply(r,r.err?400:200)}
 return env.ASSETS.fetch(req)}};

/* ---------- Аккаунты, кубки, таблица ---------- */
const BOT={easy:[3,0],norm:[8,-3],hard:[16,-6]},BOTCAP=100,PAIRCAP=5,GUESTMAX=600,GUESTCORES=150,EXPDAY=12; /* больше этого с гостя в новый аккаунт не переносим */
export class Rank extends DurableObject{
 constructor(ctx,env){super(ctx,env);this.sql=ctx.storage.sql;this.sql.exec(`CREATE TABLE IF NOT EXISTS users(id INTEGER PRIMARY KEY,name TEXT NOT NULL,lkey TEXT NOT NULL UNIQUE,salt TEXT NOT NULL,hash TEXT NOT NULL,cups INTEGER NOT NULL DEFAULT 0,wins INTEGER NOT NULL DEFAULT 0,losses INTEGER NOT NULL DEFAULT 0,day INTEGER NOT NULL DEFAULT 0,botcups INTEGER NOT NULL DEFAULT 0,made INTEGER NOT NULL);
  CREATE INDEX IF NOT EXISTS byCups ON users(cups DESC);
  CREATE TABLE IF NOT EXISTS sess(tok TEXT PRIMARY KEY,uid INTEGER NOT NULL,at INTEGER NOT NULL);
  CREATE TABLE IF NOT EXISTS ticket(uid INTEGER PRIMARY KEY,id TEXT NOT NULL,diff TEXT NOT NULL,at INTEGER NOT NULL);
  CREATE TABLE IF NOT EXISTS exped(uid INTEGER PRIMARY KEY,id TEXT NOT NULL,st INTEGER NOT NULL,at INTEGER NOT NULL);
  CREATE TABLE IF NOT EXISTS tries(k TEXT PRIMARY KEY,n INTEGER NOT NULL,till INTEGER NOT NULL);`);
  if(!this.sql.exec('PRAGMA table_info(users)').toArray().some(c=>c.name==='prog'))this.sql.exec('ALTER TABLE users ADD COLUMN prog TEXT')}
 prog(u){return progFix(u.prog?JSON.parse(u.prog):progNew())}
 keep(id,s){this.sql.exec('UPDATE users SET prog=? WHERE id=?',json(s),id)}
 gems(id,n){const s=this.prog(this.one('SELECT prog FROM users WHERE id=?',id));s.g+=n;this.keep(id,s)}
 one(q,...a){return this.sql.exec(q,...a).toArray()[0]||null}
 /* не больше max раз за отрезок времени */
 limit(k,max,ms){const t=Date.now(),r=this.one('SELECT n,till FROM tries WHERE k=?',k);if(!r||r.till<t){if(Math.random()<.02)this.sql.exec('DELETE FROM tries WHERE till<?',t);this.sql.exec('INSERT OR REPLACE INTO tries VALUES(?,1,?)',k,t+ms);return true}if(r.n>=max)return false;this.sql.exec('UPDATE tries SET n=n+1 WHERE k=?',k);return true}
 async hash(p,salt){const k=await crypto.subtle.importKey('raw',enc(p),'PBKDF2',false,['deriveBits']);return hex(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:enc(salt),iterations:100000},k,256))}
 async session(uid){const t=rand(24);this.sql.exec('INSERT INTO sess VALUES(?,?,?)',await sha(t),uid,Date.now());this.sql.exec('DELETE FROM sess WHERE at<?',Date.now()-180*DAY);return t}
 async user(tok){if(!tok)return null;const h=await sha(tok);return this.one('SELECT u.* FROM sess s JOIN users u ON u.id=s.uid WHERE s.tok=?',h)}
 async who(tok){const u=await this.user(String(tok||''));return u?{uid:u.id,name:u.name,cups:u.cups,h:this.prog(u).h,n:this.prog(u).n}:null}
 view(u){const place=this.one('SELECT COUNT(*) c FROM users WHERE cups>?',u.cups).c+1,today=Math.floor(Date.now()/DAY);return{name:u.name,cups:u.cups,wins:u.wins,losses:u.losses,place,left:BOTCAP-(u.day===today?u.botcups:0),p:this.prog(u)}}
 top(){return this.sql.exec('SELECT name,cups,wins,losses FROM users WHERE cups>0 ORDER BY cups DESC,wins DESC,id LIMIT 50').toArray().map(u=>[u.name,u.cups,u.wins,u.losses])}
 tell(){if(this.soon)return;this.soon=true;setTimeout(()=>{this.soon=false;const m=json({t:'top',top:this.top()});for(const w of this.ctx.getWebSockets())try{w.send(m)}catch(e){}},700)}
 change(id,d,won){this.sql.exec('UPDATE users SET cups=MAX(0,cups+?),wins=wins+?,losses=losses+? WHERE id=?',d,won===1?1:0,won===0?1:0,id);this.tell();return this.one('SELECT * FROM users WHERE id=?',id)}
 async api(path,b,tok,ip){const L=String(b.login||'').trim(),P=String(b.pass||''),key=L.toLowerCase();
  if(path==='register'){if(!/^[\p{L}\p{N}_]{3,16}$/u.test(L)||/^guest\d*$/i.test(L))return{err:'login'};if(P.length<8||P.length>100)return{err:'pass'};if(!this.limit('r'+ip,20,DAY/24))return{err:'many'};
   if(this.one('SELECT id FROM users WHERE lkey=?',key))return{err:'taken'};const salt=rand(16),h=await this.hash(P,salt);if(this.one('SELECT id FROM users WHERE lkey=?',key))return{err:'taken'};
   this.sql.exec('INSERT INTO users(name,lkey,salt,hash,made) VALUES(?,?,?,?,?)',L,key,salt,h,Date.now());let u=this.one('SELECT * FROM users WHERE lkey=?',key);const n=progWorth(b.prog);let s=progNew();if(n!==null)s=n<=GUESTMAX?{g:b.prog.g,h:{...s.h,...b.prog.h}}:{...s,g:GUESTMAX};progFix(s);
   const c=n===null||b.prog.c===undefined?null:baseWorth(b.prog);if(c!==null){if(c<=GUESTCORES){s.c=b.prog.c;s.b=[...b.prog.b];s.n=[...b.prog.n];s.x=Math.min(3,b.prog.x)}else s.c=GUESTCORES}this.keep(u.id,s);u=this.one('SELECT * FROM users WHERE lkey=?',key);return{tok:await this.session(u.id),me:this.view(u)}}
  if(path==='login'){if(!this.limit('i'+ip,30,6e5)||!this.limit('l'+key.slice(0,32)+ip,8,6e5))return{err:'many'};const u=this.one('SELECT * FROM users WHERE lkey=?',key),h=await this.hash(P.slice(0,100),u?u.salt:'none');if(!u||h!==u.hash)return{err:'wrong'};
   this.sql.exec('DELETE FROM tries WHERE k=?','l'+key.slice(0,32)+ip);return{tok:await this.session(u.id),me:this.view(u)}}
  const u=await this.user(tok);if(!u)return{err:'session'};
  if(path==='me')return{me:this.view(u)};
  if(path==='logout'){this.sql.exec('DELETE FROM sess WHERE tok=?',await sha(tok));return{ok:1}}
  if(path==='hero/open'||path==='hero/up'){const s=this.prog(u);if(!(path==='hero/open'?progOpen(s,String(b.k)):progUp(s,String(b.k),b.i)))return{err:'gems',me:this.view(u)};this.keep(u.id,s);return{ok:1,me:this.view(this.one('SELECT * FROM users WHERE id=?',u.id))}}
  if(path==='base/up'||path==='base/new'){const s=this.prog(u);if(!(path==='base/up'?baseUp(s,b.k):baseNew(s,String(b.k))))return{err:'cores',me:this.view(u)};this.keep(u.id,s);return{ok:1,me:this.view(this.one('SELECT * FROM users WHERE id=?',u.id))}}
  if(path==='exp/start'){const s=this.prog(u);if(!Number.isInteger(b.st)||b.st<1||b.st>Math.min(EXPMAX,s.x+1))return{err:'bad'};const id=rand(8);this.sql.exec('INSERT OR REPLACE INTO exped VALUES(?,?,?,?)',u.id,id,b.st,Date.now());return{id}}
  /* итог похода: ядра считает сервер по пройденным шагам; слишком быстрый поход и лишние за день не считаются */
  if(path==='exp/end'){const t=this.one('SELECT * FROM exped WHERE uid=?',u.id);if(!t||t.id!==b.id)return{err:'gone',me:this.view(u)};const got=Array.isArray(b.got)?b.got.slice(0,EXPN).map(String):[],full=got.length===EXPN&&got[EXPN-1]==='boss';if(!got.every((k,i)=>Object.hasOwn(CORES,k)&&(k==='boss')===(i===EXPN-1)))return{err:'bad',me:this.view(u)};
   this.sql.exec('DELETE FROM exped WHERE uid=?',u.id);if(got.length&&(Date.now()-t.at<got.filter(k=>k!=='camp'&&k!=='cache').length*6000||!this.limit('x'+u.id,EXPDAY,DAY)))return{c:0,me:this.view(u)};
   const s=this.prog(u),c=expCores(got,t.st);s.c+=c;s.g+=expGems(full,t.st);if(full)s.x=Math.max(s.x,t.st);this.keep(u.id,s);return{c,me:this.view(this.one('SELECT * FROM users WHERE id=?',u.id))}}
  if(path==='bot/start'){if(!BOT[b.diff])return{err:'bad'};const old=this.one('SELECT * FROM ticket WHERE uid=?',u.id);let n=u;if(old&&old.id[0]!=='z'&&BOT[old.diff][1]<0)n=this.change(u.id,BOT[old.diff][1],0); /* брошенный матч считается поражением */
   const id=(b.free?'z':'')+rand(8);this.sql.exec('INSERT OR REPLACE INTO ticket VALUES(?,?,?,?)',u.id,id,b.diff,Date.now()); /* z: режим без кубков, только кристаллы */return{id,me:this.view(n)}}
  if(path==='bot/end'){const t=this.one('SELECT * FROM ticket WHERE uid=?',u.id);if(!t||t.id!==b.id)return{d:0,me:this.view(u)};this.sql.exec('DELETE FROM ticket WHERE uid=?',u.id);
   const win=b.w===1,draw=b.w===2,today=Math.floor(Date.now()/DAY),got=u.day===today?u.botcups:0;let d=draw||t.id[0]==='z'?0:BOT[t.diff][win?0:1];if(win&&Date.now()-t.at<45000)d=0;if(d>0){d=Math.min(d,Math.max(0,BOTCAP-got));this.sql.exec('UPDATE users SET day=?,botcups=? WHERE id=?',today,got+d,u.id)}
   const g=win&&Date.now()-t.at>=45000?GEMS[t.diff]:0;if(g)this.gems(u.id,g);const n=this.change(u.id,d,draw?2:win?1:0);return{d:n.cups-u.cups,g,me:this.view(n)}}
  return{err:'bad'}}
 /* итог сетевого матча: w=0 или 1 победитель, 2 ничья */
 async result(a,b,w){const A=this.one('SELECT * FROM users WHERE id=?',a),B=this.one('SELECT * FROM users WHERE id=?',b);if(!A||!B||a===b)return null;if(!this.limit('p'+Math.min(a,b)+'-'+Math.max(a,b),PAIRCAP,DAY))return[{d:0,why:'pair',me:this.view(A)},{d:0,why:'pair',me:this.view(B)}];
  const W=w===0?A:B,L=w===0?B:A,q=w===2?0:Math.max(10,Math.min(36,Math.round(44/(1+Math.pow(10,(W.cups-L.cups)/500)))));
  const G=[0,1].map(i=>w===2?GEMS.rankDraw:w===i?GEMS.rankWin:GEMS.rankLose);this.gems(a,G[0]);this.gems(b,G[1]);
  const n=[A,B].map((u,i)=>this.change(u.id,w===2?0:w===i?q:-Math.round(q*.8),w===2?2:w===i?1:0));return[A,B].map((u,i)=>({d:n[i].cups-u.cups,g:G[i],me:this.view(n[i])}))}
 async fetch(){const[c,s]=Object.values(new WebSocketPair());this.ctx.acceptWebSocket(s);s.send(json({t:'top',top:this.top()}));return new Response(null,{status:101,webSocket:c})}
 webSocketMessage(){} webSocketClose(w){try{w.close()}catch(e){}} webSocketError(w){this.webSocketClose(w)}}

/* ---------- Подбор: близкие кубки, со временем круг шире ---------- */
export class Queue extends DurableObject{
 async fetch(){const[c,s]=Object.values(new WebSocketPair());this.ctx.acceptWebSocket(s);return new Response(null,{status:101,webSocket:c})}
 async webSocketMessage(w,raw){if(typeof raw!=='string'||raw.length>500||w.deserializeAttachment())return;let m;try{m=JSON.parse(raw)}catch(e){return}if(!m||m.t!=='q')return;
  if(m.v!==V){w.send(json({t:'err',c:'old'}));return w.close(1000)}const u=m.acc?await rank(this.env).who(m.acc):null;w.serializeAttachment({uid:u?u.uid:null,cups:u?u.cups:0,at:Date.now()});await this.pair()}
 async pair(){const t=Date.now(),l=this.ctx.getWebSockets().filter(w=>w.readyState===1).map(w=>({w,a:w.deserializeAttachment()})).filter(q=>q.a).sort((x,y)=>x.a.at-y.a.at);
  while(l.length>1){const x=l.shift(),wide=80+30*(t-x.a.at)/1000,y=l.filter(q=>!(q.a.uid!==null&&q.a.uid===x.a.uid)&&(t-x.a.at>15000||Math.abs(q.a.cups-x.a.cups)<=wide)).sort((p,q)=>Math.abs(p.a.cups-x.a.cups)-Math.abs(q.a.cups-x.a.cups))[0];if(!y)continue;l.splice(l.indexOf(y),1);
   const a='ABCDEFGHJKMNPQRSTUVWXYZ23456789',code=[...crypto.getRandomValues(new Uint8Array(8))].map(q=>a[q%a.length]).join('');await this.env.ROOM.get(this.env.ROOM.idFromName(code)).reserve([x.a.uid,y.a.uid]);
   for(const q of[x,y]){q.w.serializeAttachment(null);try{q.w.send(json({t:'room',code}));q.w.close(1000)}catch(e){}}}
  if(this.ctx.getWebSockets().some(w=>w.readyState===1&&w.deserializeAttachment()))await this.ctx.storage.setAlarm(Date.now()+2000)}
 alarm(){return this.pair()}
 webSocketClose(w){w.serializeAttachment(null);try{w.close()}catch(e){}} webSocketError(w){this.webSocketClose(w)}}

/* ---------- Комната на двоих ---------- */
export class Room extends DurableObject{
 constructor(ctx,env){super(ctx,env);ctx.blockConcurrencyWhile(async()=>{this.s=await ctx.storage.get('s')||null;this.rs=await ctx.storage.get('rs')||null})}
 /* сервер засыпает через десять секунд тишины и забывает несохранённое. Таймер не даёт заснуть, пока ход боя не записан */
 later(){if(!this.sv)this.sv=setTimeout(()=>{this.sv=0;if(this.s)this.save()},1500)}
 save(){return this.ctx.storage.put('s',this.s)}
 async reserve(uids){this.rs={uids,at:Date.now()};await this.ctx.storage.put('rs',this.rs);await this.ctx.storage.setAlarm(Date.now()+36e5)}
 async fetch(){const[c,s]=Object.values(new WebSocketPair());this.ctx.acceptWebSocket(s);return new Response(null,{status:101,webSocket:c})}
 socks(i){return this.ctx.getWebSockets().filter(w=>{const a=w.deserializeAttachment();return a&&a.i===i&&w.readyState===1})}
 to(i,o){for(const w of this.socks(i))try{w.send(json(o))}catch(e){}}
 async wipe(){this.s=null;this.rs=null;await this.ctx.storage.deleteAll()}
 async alarm(){const s=this.s;if(!s){if(this.rs)await this.wipe();return}
  if(s.end&&!s.done){const i=s.end.findIndex(v=>v!==null);if(i>=0&&!this.socks(1-i).length)await this.finish(s.end[i])}
  const left=s.at+36e5-Date.now();if(left>0)await this.ctx.storage.setAlarm(Date.now()+left+1000);else await this.wipe()}
 /* матч окончен: кубки меняются, только если подбор случайный и оба вошли в аккаунт */
 async finish(w){const s=this.s;if(!s||s.done)return;if(!this.rs)return this.toLobby();s.done=true;await this.save();const u=s.who||[];let r=null,why=null;if(!s.ranked)why='friend';else if(u[0]==null||u[1]==null)why='guest';else if(s.bad)why='bad';else r=await rank(this.env).result(u[0],u[1],w);for(const i of[0,1])this.to(i,{t:'cups',...(r?r[i]:{d:0,why})})}
 pickMap(m){const s=this.s;if(['s','m','l'].includes(m.size))s.size=m.size;if(['rand','field','river','rocks','lake','canyon'].includes(m.map))s.map=m.map;if(['usual','ban','all','draft','pole'].includes(m.mode))s.mode=m.mode;if(Array.isArray(m.pts)&&m.pts.length<3&&m.pts.every(k=>['gun','store','spring','light'].includes(k)))s.pts=[...new Set(m.pts)];if(s.mode==='pole'&&s.size==='s')s.size='m'}
 /* гость ушёл: место снова свободно */
 drop(){const s=this.s;for(const k of['tok','heroes','names','cups','who','own'])s[k].length=1;s.ready=false;s.draft=null}
 /* матч с другом закончился: комната с тем же кодом снова ждёт кнопку */
 async toLobby(){const s=this.s,n=s.tok.length;Object.assign(s,{started:false,ready:false,draft:null,army:[null,null],hp:null,f:null,end:[null,null],res:null,bad:false,done:false,own:Array(n).fill(null),seed:crypto.getRandomValues(new Int32Array(1))[0],at:Date.now()});await this.save();this.lobby()}
 /* игрок вышел из комнаты: она остаётся за вторым, и он становится хозяином */
 async exit(i){const s=this.s;for(const o of this.socks(i))o.serializeAttachment(null);/* вышли все: код ещё час действует, по нему можно войти снова */for(const k of['tok','heroes','names','cups','who'])s[k].splice(i,1);if(i===0)for(const o of this.socks(1))o.serializeAttachment({i:0});return this.toLobby()}
 /* драфт: выборы прошлых шагов видны обоим, козырь соперника скрыт (-1) */
 hist(i){return this.s.draft.h.map((l,k)=>l.map((v,n)=>n===5&&k!==i?-1:v))}
 step(){const s=this.s,d=s.draft;for(const i of[0,1]){d.h[i].push(d.p[i]);d.p[i]=null}d.step++;d.at=Date.now()}
 lobby(){const s=this.s,d=s.draft;for(const i of[0,1])this.to(i,{mode:s.mode||'usual',pts:s.pts||[],draft:d&&d.kind==='d'?{kind:'d',step:d.step,seed:s.seed,done:d.p.map(x=>x!==null),h:this.hist(i)}:d?{step:d.step,seed:s.seed,done:(d.step===1?d.b:d.p).map(x=>!!x),my:d.step===1?d.b[i]:d.p[i],bans:d.bans}:null,t:'lobby',s:i,names:s.names,cups:s.cups,size:s.size,map:s.map,ready:s.ready,here:[0,1].map(k=>this.socks(k).length>0)})}
 begin(i){const s=this.s;return{t:'start',s:i,heroes:s.heroes,names:s.names,cups:s.cups,seed:s.seed,ranked:s.ranked,friend:!this.rs,lv:s.lv,size:s.mode==='all'?'l':s.size,map:s.map,mode:s.mode||'usual',allow:s.allow,ban:s.draft&&s.draft.bans?s.draft.bans.u:[],pts:s.pts||[],dr:s.draft&&s.draft.kind==='d'?this.hist(i):undefined}}
 async launch(){const s=this.s,u=this.rs&&this.rs.uids;s.started=true;s.at=Date.now();s.ranked=!!u&&(u[0]===s.who[0]&&u[1]===s.who[1]||u[1]===s.who[0]&&u[0]===s.who[1]);
  /* рейтинговый бой: только свои герои и своя прокачка. С другом открыты все, прокачка выключена */
  s.lv=[LV0(),LV0()];s.allow=this.rs?[[],[]]:undefined;if(s.ranked)for(const i of[0,1]){const o=s.own[i];if(!o)continue;if(!progOwn(o,s.heroes[i]))s.heroes[i]='guard';s.lv[i]=o.h[s.heroes[i]];s.allow[i]=o.n}delete s.own;await this.save();for(const i of[0,1])this.to(i,this.begin(i))}
 async webSocketMessage(w,raw){
  if(typeof raw!=='string'||raw.length>20000)return w.close(1009);let m;try{m=JSON.parse(raw)}catch(e){return}if(!m||typeof m!=='object')return;
  const err=c=>{w.send(json({t:'err',c,m:'Обнови игру: вышла новая версия.'}));w.close(1000)};
  if(m.t==='hello'){
   if(m.v!==V)return err('old');const tok=String(m.tok||'').slice(0,64),hero=String(m.hero||'').slice(0,20);if(tok.length<8)return err('bad');
   if(m.how==='join'&&this.s&&!this.rs&&!this.s.started&&this.s.tok.includes(tok))m.how='back'; /* обновил страницу и вводит код своей комнаты */
   if(m.how==='back'){const i=this.s?this.s.tok.indexOf(tok):-1;if(i<0)return err('gone');for(const o of this.socks(i))o.close(1000);w.serializeAttachment({i});
    if(!this.s.started)return this.lobby();if(!m.g)w.send(json(this.begin(i))); /* бой начался, пока связи не было */
    w.send(json({t:'sync',f:this.s.f||null}));this.to(1-i,{t:'peer',on:true});if(!this.socks(1-i).length)w.send(json({t:'peer',on:false}));return}
   const u=m.acc?await rank(this.env).who(m.acc):null,uid=u?u.uid:null,name=u?u.name:(/^Guest\d{1,6}$/.test(m.name)?m.name:'Guest'),cups=u?u.cups:null,h=u?{h:u.h,n:u.n}:null;
   if(this.s){const s=this.s,old=Date.now()-s.at>36e5;
    if(old||m.how==='new'&&!s.tok.length||this.rs&&!s.started&&!this.socks(0).length){const rs=this.rs;await this.wipe();this.rs=rs}
    else if(s.started)return err('busy');else if(m.how==='new')return err('taken');
    else if(s.tok.length===2){if(this.socks(1).length)return err('busy');this.drop()}}
   if(!this.s){if(m.how==='join')return err('none');this.s={tok:[tok],heroes:[hero],names:[name],cups:[cups],who:[uid],own:[h],at:Date.now(),seed:crypto.getRandomValues(new Int32Array(1))[0],army:[null,null],hp:null,f:null,end:[null,null],started:false,ready:false,size:'m',map:'rand'};
    if(!this.rs)this.pickMap(m); /* в рейтинге всегда средняя карта и случайный вид */
    w.serializeAttachment({i:0});await this.save();await this.ctx.storage.setAlarm(Date.now()+36e5);if(!this.rs)this.lobby();return}
   const s=this.s;s.tok.push(tok);s.heroes.push(hero);s.names.push(name);s.cups.push(cups);s.who.push(uid);s.own.push(h);s.at=Date.now();s.ready=false;w.serializeAttachment({i:s.tok.length-1});
   if(this.rs)return this.launch();await this.save();return this.lobby()}
  const a=w.deserializeAttachment(),s=this.s;if(!a||!s)return;const i=a.i,f=s.f;
  /* комната до боя: хозяин меняет карту и начинает, гость говорит, что готов. Герой соперника никому не показывается */
  if(!s.started){
   const d=s.draft,id=x=>typeof x==='string'&&/^\w{1,20}$/.test(x);
   if(d&&d.kind==='d'&&m.t!=='leave'){ /* драфт: каждый шаг оба выбирают одновременно; за пропавшего через 25 секунд ходит сервер */
    const n3=x=>Number.isInteger(x)&&x>=0&&x<3,tri=d.step>0&&d.step<5;if(m.k!==d.step)return;
    if(m.t==='dp'){if(d.p[i]!==null||!(tri?Array.isArray(m.v)&&m.v.length===2&&m.v.every(n3)&&m.v[0]!==m.v[1]:n3(m.v)))return;d.p[i]=tri?[m.v[0],m.v[1]]:m.v}
    else if(m.t==='dlate'){if(d.p[i]===null||d.p[1-i]!==null||Date.now()-d.at<25000)return;const a=crypto.getRandomValues(new Uint8Array(1))[0]%3;d.p[1-i]=tri?[a,(a+1)%3]:a}
    else return;if(d.p[0]!==null&&d.p[1]!==null)this.step();s.at=Date.now();if(d.step===6)return this.launch();await this.save();return this.lobby()}
   if(d&&m.t!=='leave'){ /* блокировки: сначала запреты обоих, потом тайный выбор героя */
    if(m.t==='ban'&&d.step===1){if(m.v!==null&&!(m.v&&id(m.v.h)&&Array.isArray(m.v.u)&&m.v.u.length===3&&m.v.u.every(id)&&new Set(m.v.u).size===3))return;d.b[i]=m.v&&{h:m.v.h,u:m.v.u};if(d.b[0]&&d.b[1]){d.bans={h:d.b.map(b=>b.h),u:d.b.flatMap(b=>b.u)};d.step=2}}
    else if(m.t==='pick'&&d.step===2){if(m.h!==null&&(!id(m.h)||d.bans.h.includes(m.h)))return;d.p[i]=m.h;if(d.p[0]&&d.p[1]){s.heroes=[...d.p];return this.launch()}}
    else return;s.at=Date.now();await this.save();return this.lobby()}
   if(m.t==='hero'){s.heroes[i]=String(m.h||'').slice(0,20);s.at=Date.now();return this.save()}
   if(m.t==='set'&&i===0){this.pickMap(m);s.ready=false;s.at=Date.now();await this.save();return this.lobby()}
   if(m.t==='ready'&&i===1){s.ready=!!m.on;s.at=Date.now();await this.save();return this.lobby()}
   if(m.t==='go'&&i===0){if(s.tok.length===2&&s.ready&&this.socks(1).length){if(s.mode==='draft'){s.draft={kind:'d',step:0,p:[null,null],h:[[],[]],at:Date.now()};s.at=Date.now();await this.save();return this.lobby()}if(s.mode!=='ban')return this.launch();s.draft={step:1,b:[null,null],p:[null,null],bans:null};s.at=Date.now();await this.save()}return this.lobby()}
   if(m.t==='leave')return this.exit(i);
   return}
  if(m.t==='away')return this.to(1-i,{t:'away',on:!!m.on});
  if(m.t==='unarm'){if(s.army[i]&&s.army[i].r===m.r){s.army[i]=null;return this.save()}return}
  if(m.t==='army'){if(!Number.isInteger(m.r)||(f&&m.r<=f.r))return;s.army[i]={r:m.r,a:m.a,at:Date.now()};s.at=Date.now();
   const[x,y]=s.army;if(x&&y&&x.r===y.r){s.f={r:m.r,seed:crypto.getRandomValues(new Int32Array(1))[0],a:[x.a,y.a],hp:s.hp,inp:[[],[]],top:[2,2],free:[null,null]};s.army=[null,null];const g=s.f;for(const k of[0,1])this.to(k,{t:'fight',r:g.r,seed:g.seed,a:g.a,hp:g.hp})}
   return this.save()}
  if(m.t==='in'){if(!f||m.r!==f.r||!Number.isInteger(m.n)||m.n<=f.top[i]||f.free[i]!==null)return;f.top[i]=m.n;this.to(1-i,{t:'in',r:f.r,s:i,n:m.n,i:m.i??null});
   if(m.i){f.inp[i].push([m.n,m.i]);return this.save()}this.later();return}
  if(m.t==='stall'){const k=m.s===1?1:0;if(!f||m.r!==f.r||f.free[k]!==null)return;if(m.n>f.top[k]){f.free[k]=f.top[k]+1;for(const q of[0,1])this.to(q,{t:'free',r:f.r,s:k,n:f.free[k]});return this.save()}
   this.to(i,{t:'sync',f});return}
  if(m.t==='res'){if(Array.isArray(m.hp)){const hp=m.hp.slice(0,2).map(Number);(s.res??={})[i]=[m.r,...hp];const o=s.res[1-i];if(o&&o[0]===m.r&&(o[1]!==hp[0]||o[2]!==hp[1]))s.bad=true;if(i===0)s.hp=hp;return this.save()}return}
  if(m.t==='end'){if(![0,1,2].includes(m.w)||s.done)return;s.end[i]=m.w;if(s.end[1-i]!==null){if(s.end[0]!==s.end[1])s.bad=true;return this.finish(m.w)}await this.save();return this.ctx.storage.setAlarm(Date.now()+15000)}
  if(m.t==='claim'){const me=s.army[i],he=s.army[1-i];if(me&&me.r===m.r&&!(he&&he.r===m.r)&&Date.now()-me.at>(this.rs?170000:55000)){this.to(i,{t:'left'});/* сначала говорим проигравшему, что матч окончен: после итогов его связь закрыта, и он остался бы сидеть в бою */
   if(!this.rs){this.to(1-i,{t:'claimed'});return this.toLobby()}this.to(1-i,{t:'err',c:'slow'});await this.finish(i);return this.wipe()}return}
  if(m.t==='leave'){if(!this.rs){this.to(1-i,{t:'left'});return this.exit(i)}if(s.tok.length===2&&!s.done){this.to(1-i,{t:'left'});await this.finish(1-i)}return this.wipe()}}
 webSocketClose(w){const a=w.deserializeAttachment();try{w.close()}catch(e){}if(a&&this.s&&!this.s.started){if(!this.rs&&!this.socks(a.i).filter(o=>o!==w).length){if(a.i===1)this.s.ready=false;this.lobby()}return}if(a&&this.s&&!this.socks(a.i).filter(o=>o!==w).length)this.to(1-a.i,{t:'peer',on:false})}
 webSocketError(w){this.webSocketClose(w)}}
