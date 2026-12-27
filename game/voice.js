/* ---------- Голоса героев ----------
   Записи собраны заранее (voice/make.py). В файле для телефона и ПК они лежат внутри страницы, на сайте докачиваются отдельно. */
const Voice={d:{},b:{},cur:null,last:0,
 load(l=lang){if(Voice.d[l])return Voice.d[l];const e=$('vo-'+l);return Voice.d[l]=e?Promise.resolve().then(()=>JSON.parse(e.textContent)).catch(()=>null):window.DUEL_ONLINE?fetch('voice/'+l+'.json').then(r=>r.ok?r.json():null).catch(()=>{Voice.d[l]=null;return null}):Promise.resolve(null)},
 async clip(h,i,l){const k=h+l+i;if(Voice.b[k])return Voice.b[k];const o=await Voice.load(l);if(!o||!o[h]||!ac)return null;const s=atob(o[h][i]),u=new Uint8Array(s.length);for(let n=0;n<s.length;n++)u[n]=s.charCodeAt(n);return Voice.b[k]=await new Promise(r=>ac.decodeAudioData(u.buffer,r,()=>r(null)))},
 /* сказать реплику i (0 встреча, 1 навык, 2 ультиматив, 3 победа, 4 поражение). pan: слева или справа, prio: перебить того, кто говорит */
 async say(h,i,{pan=0,prio=0}={}){if(!SET.voice||!ac||!LINES[h])return;const now=performance.now(),l=lang;if(Voice.cur&&!prio&&now<Voice.last)return;const id=Voice.id=(Voice.id||0)+1;Voice.last=now+900;const b=await Voice.clip(h,i,l);if(!b||id!==Voice.id||document.hidden)return;
  Voice.stop();const s=ac.createBufferSource(),g=ac.createGain();s.buffer=b;g.gain.value=SET.voice/100*1.5;s.connect(g);let o=g;if(ac.createStereoPanner){o=ac.createStereoPanner();o.pan.value=pan;g.connect(o)}o.connect(ac.destination);s.start();Voice.cur=s;Voice.last=performance.now()+b.duration*1000;s.onended=()=>{if(Voice.cur===s)Voice.cur=null}},
 stop(){if(Voice.cur){try{Voice.cur.stop()}catch(e){}Voice.cur=null}}};
const lineOf=(h,i)=>LINES[h]?LINES[h][lang][i]:'';
