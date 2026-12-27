// Сервер «Дуэли армий»: раздаёт страницу и соединяет двух игроков в комнате.
import {DurableObject} from 'cloudflare:workers';
const json=o=>JSON.stringify(o);
export default{async fetch(req,env){const u=new URL(req.url),m=u.pathname.match(/^\/ws\/room\/([A-Z0-9]{4,12})$/);
 if(m||u.pathname==='/ws/queue'){if(req.headers.get('Upgrade')!=='websocket')return new Response('websocket only',{status:426});
  return m?env.ROOM.get(env.ROOM.idFromName(m[1])).fetch(req):env.QUEUE.get(env.QUEUE.idFromName('all')).fetch(req)}
 return env.ASSETS.fetch(req)}};

export class Queue extends DurableObject{
 async fetch(){const[c,s]=Object.values(new WebSocketPair()),wait=this.ctx.getWebSockets().filter(w=>w.readyState===1);this.ctx.acceptWebSocket(s);
  if(wait.length){const a='ABCDEFGHJKMNPQRSTUVWXYZ23456789',code=[...crypto.getRandomValues(new Uint8Array(8))].map(x=>a[x%a.length]).join('');for(const w of[wait[0],s]){w.send(json({t:'room',code}));w.close(1000)}}
  return new Response(null,{status:101,webSocket:c})}
 webSocketMessage(){} webSocketClose(w){try{w.close()}catch(e){}}}

export class Room extends DurableObject{
 constructor(ctx,env){super(ctx,env);ctx.blockConcurrencyWhile(async()=>{this.s=await ctx.storage.get('s')||null})}
 save(){return this.ctx.storage.put('s',this.s)}
 async fetch(){const[c,s]=Object.values(new WebSocketPair());this.ctx.acceptWebSocket(s);return new Response(null,{status:101,webSocket:c})}
 socks(i){return this.ctx.getWebSockets().filter(w=>{const a=w.deserializeAttachment();return a&&a.i===i&&w.readyState===1})}
 to(i,o){for(const w of this.socks(i))try{w.send(json(o))}catch(e){}}
 async wipe(){this.s=null;await this.ctx.storage.deleteAll()}
 async alarm(){if(!this.s)return;const left=this.s.at+36e5-Date.now();if(left>0)await this.ctx.storage.setAlarm(Date.now()+left+1000);else await this.wipe()}
 async webSocketMessage(w,raw){
  if(typeof raw!=='string'||raw.length>20000)return w.close(1009);let m;try{m=JSON.parse(raw)}catch(e){return}if(!m||typeof m!=='object')return;
  const err=t=>{w.send(json({t:'err',m:t}));w.close(1000)};
  if(m.t==='hello'){
   const tok=String(m.tok||'').slice(0,64),hero=String(m.hero||'').slice(0,20);if(tok.length<8)return err('Ошибка входа.');
   if(m.how==='back'){const i=this.s?this.s.tok.indexOf(tok):-1;if(i<0)return err('Этот матч уже закончился.');for(const o of this.socks(i))o.close(1000);w.serializeAttachment({i});
    w.send(json({t:'sync',f:this.s.f||null}));this.to(1-i,{t:'peer',on:true});if(!this.socks(1-i).length)w.send(json({t:'peer',on:false}));return}
   if(this.s&&(this.s.tok.length===2||!this.socks(0).length)){if(Date.now()-this.s.at>36e5||this.s.tok.length<2)await this.wipe();else return err('Эта комната уже занята.')}
   if(!this.s){if(m.how==='join')return err('Комнаты с таким кодом нет. Проверь код.');this.s={tok:[tok],heroes:[hero],at:Date.now(),army:[null,null],hp:null,f:null};w.serializeAttachment({i:0});await this.save();await this.ctx.storage.setAlarm(Date.now()+36e5);return}
   if(m.how==='new')return err('Код занят, создай комнату ещё раз.');
   this.s.tok.push(tok);this.s.heroes.push(hero);this.s.at=Date.now();w.serializeAttachment({i:1});await this.save();for(const i of[0,1])this.to(i,{t:'start',s:i,heroes:this.s.heroes});return}
  const a=w.deserializeAttachment(),s=this.s;if(!a||!s)return;const i=a.i,f=s.f;
  if(m.t==='army'){if(!Number.isInteger(m.r)||(f&&m.r<=f.r))return;s.army[i]={r:m.r,a:m.a,at:Date.now()};s.at=Date.now();
   const[x,y]=s.army;if(x&&y&&x.r===y.r){s.f={r:m.r,seed:crypto.getRandomValues(new Int32Array(1))[0],a:[x.a,y.a],hp:s.hp,inp:[[],[]],top:[2,2],free:[null,null]};s.army=[null,null];const g=s.f;for(const k of[0,1])this.to(k,{t:'fight',r:g.r,seed:g.seed,a:g.a,hp:g.hp})}
   return this.save()}
  if(m.t==='in'){if(!f||m.r!==f.r||!Number.isInteger(m.n)||m.n!==f.top[i]+1||f.free[i]!==null)return;f.top[i]=m.n;this.to(1-i,{t:'in',r:f.r,s:i,n:m.n,i:m.i??null});
   if(m.i){f.inp[i].push([m.n,m.i]);return this.save()}if(m.n%20===0)return this.save();return}
  if(m.t==='stall'){const k=m.s===1?1:0;if(!f||m.r!==f.r||f.free[k]!==null)return;if(m.n>f.top[k]){f.free[k]=f.top[k]+1;for(const q of[0,1])this.to(q,{t:'free',r:f.r,s:k,n:f.free[k]});return this.save()}
   return}
  if(m.t==='res'){if(i===0&&Array.isArray(m.hp)){s.hp=m.hp.slice(0,2).map(Number);return this.save()}return}
  if(m.t==='claim'){const me=s.army[i],he=s.army[1-i];if(me&&me.r===m.r&&!(he&&he.r===m.r)&&Date.now()-me.at>85000){this.to(i,{t:'left'});this.to(1-i,{t:'err',m:'Ты слишком долго не отвечал, матч закончен.'});return this.wipe()}return}
  if(m.t==='leave'){if(s.tok.length===2)this.to(1-i,{t:'left'});return this.wipe()}}
 webSocketClose(w){const a=w.deserializeAttachment();try{w.close()}catch(e){}if(a&&this.s&&!this.socks(a.i).filter(o=>o!==w).length)this.to(1-a.i,{t:'peer',on:false})}
 webSocketError(w){this.webSocketClose(w)}}
