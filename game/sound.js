/* ---------- Настройки, память, звук ---------- */
const $=i=>document.getElementById(i);
const store={get(k,d){try{const v=localStorage.getItem('ant3.'+k);return v===null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{v===null?localStorage.removeItem('ant3.'+k):localStorage.setItem('ant3.'+k,JSON.stringify(v))}catch(e){}}};
const SETD={lang:'en',sfx:70,music:35,voice:80,intro:true,vib:true,speed:1,nums:true,shake:true,parts:1,slow:true,auto:true,snow:true,spin:true};
const SET=Object.assign({},SETD,store.get('set',{}));lang=LANGS.includes(SET.lang)?SET.lang:'en';
const saveSet=()=>store.set('set',SET);
let ac=null,mus=null,lastS={};
function beep(f,d=.08,type='square',v=.05,to=f){if(!SET.sfx||!ac)return;v*=SET.sfx/70;const k=type+Math.round(f/40),t=ac.currentTime;if(lastS[k]&&t-lastS[k]<.05)return;lastS[k]=t;const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(Math.max(30,to),t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+d)}
const tune=a=>a.forEach((f,i)=>setTimeout(()=>beep(f,.16,'square',.05),i*110));
const SND={die:[170,.16,'sawtooth',.05,50],boom:[130,.3,'sawtooth',.08,40],hit:[260,.05,'square',.03,120],crit:[420,.06,'square',.04,140],shot:[800,.05,'triangle',.04,480],clang:[1200,.06,'square',.025,900],heal:[620,.14,'triangle',.05,900],jump:[700,.15,'triangle',.05,300],cast:[240,.45,'sawtooth',.06,760],skill:[420,.2,'triangle',.07,840],ice:[1400,.15,'triangle',.04,700],tap:[520,.05,'triangle',.05,620]};
const sfx=k=>SND[k]&&beep(...SND[k]),buzz=n=>{if(SET.vib&&navigator.vibrate)try{navigator.vibrate(n)}catch(e){}};
/* музыка: тихие ледяные колокольчики, в бою добавляются бас и ритм */
const CHORD=[[57,60,64,71],[53,57,60,67],[48,55,60,64],[55,59,62,69]],hz=n=>440*Math.pow(2,(n-69)/12);
let mStep=0,mNext=0,mFight=false;
function note1(f,t,d,type,v){const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.value=f;g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+.015);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(mus);o.start(t);o.stop(t+d+.02)}
setInterval(()=>{if(!ac||ac.state!=='running'||!SET.music||document.hidden){mNext=0;return}if(!mus){mus=ac.createGain();mus.connect(ac.destination)}mus.gain.value=SET.music/100*(Voice.cur?.2:.5);if(mNext<ac.currentTime)mNext=ac.currentTime+.05;
 while(mNext<ac.currentTime+.35){const c=CHORD[(mStep>>4)%4],s=mStep%16,sp=mFight?.15:.21,arp=[0,2,1,3,2,3,1,2,0,3,2,1,3,2,0,1][s];
  if(mFight||s%2===0||(mStep*7)%5===0)note1(hz(c[arp]+12+((mStep*5)%11===0?12:0)),mNext,mFight?.22:.7,'triangle',.09);if(s%8===0)note1(hz(c[0]-12),mNext,mFight?.5:1.6,'sine',.16);
  if(mFight){if(s%4===0)note1(s%8?90:62,mNext,.12,'square',.05);if(s%4===2)note1(hz(c[0]-12),mNext,.14,'triangle',.1)}else if(s===0)for(const n of c)note1(hz(n),mNext,3.2,'sine',.025);mNext+=sp;mStep++}},120);
addEventListener('pointerdown',()=>{if(!ac)try{ac=new(window.AudioContext||window.webkitAudioContext)()}catch(e){}if(ac&&ac.state==='suspended')ac.resume()},true);
document.addEventListener('visibilitychange',()=>{if(ac)document.hidden?ac.suspend():ac.resume()});
