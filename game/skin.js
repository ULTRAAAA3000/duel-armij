/* ---------- Рамки из резного льда ----------
   Каждая рамка это картинка 24×24, которую браузер растягивает по девяти частям. Рисуем их один раз при запуске. */
{const hx=c=>[1,3,5].map(i=>parseInt(c.substr(i,2),16)),mix=(a,b,t)=>{a=hx(a);b=hx(b);return`rgb(${a.map((v,i)=>Math.round(v+(b[i]-v)*t)).join()})`};
/* o: e контур, hi блик, a верх, b низ, d нижняя грань, g искры */
const frame=o=>{const n=24,c=document.createElement('canvas');c.width=c.height=n;const x=c.getContext('2d'),R=(q,i,j,w=1,h=1)=>{x.fillStyle=q;x.fillRect(i,j,w,h)},cut=j=>{const k=Math.min(j,n-1-j);return k===0?3:k===1?1:k===2?1:0};
 for(let j=0;j<n;j++){const l=cut(j),w=n-2*l;R(o.e,l,j,w);if(j>0&&j<n-1){const m=Math.max(l,cut(j-1),cut(j+1))+1;if(j<n-4){const t=j<8?0:j>15?1:(j-8)/7;R(o.o?`rgba(${hx(o.a).join()},${o.o})`:mix(o.a,o.b,t),m,j,n-2*m);if(o.o)x.clearRect(m,j,n-2*m,1),R(`rgba(${hx(mix2(o.a,o.b,t)).join()},${o.o})`,m,j,n-2*m)}else R(o.d,m,j,n-2*m)}}
 R(o.hi,3,1,n-6);R(o.hi,2,2,2);R(o.hi,1,3,1,n-9);if(!o.flat){R(o.hi,n-5,3,2);R(o.hi,n-4,4);R(o.g||o.hi,3,5,2);R(o.g||o.hi,3,6);R(mix(o.a,o.d,.45),n-2,4,1,n-9);R(mix(o.b,o.d,.5),3,n-5,n-6);R(o.g||o.hi,n-7,n-7);R(o.g||o.hi,n-6,n-8)}
 return c};
const mix2=(a,b,t)=>{const p=hx(a),q=hx(b);return'#'+p.map((v,i)=>Math.round(v+(q[i]-v)*t).toString(16).padStart(2,'0')).join('')};
const F={ice:{e:'#071730',hi:'#ffffff',a:'#eef9ff',b:'#bfe3f5',d:'#6fa9cc'},hot:{e:'#3a0b12',hi:'#ffb39a',a:'#ff6a4a',b:'#d63a28',d:'#8a1f1c',g:'#ffd9b8'},gold:{e:'#3f2206',hi:'#fff8d0',a:'#ffdf6b',b:'#ffb52c',d:'#b8741a'},off:{e:'#0a1a33',hi:'#8fb0c8',a:'#6f90aa',b:'#5a7a95',d:'#3d5a75',g:'#7f9fb8'},
 blue:{e:'#071730',hi:'#a8dcff',a:'#4a9cf0',b:'#2769c4',d:'#153f82'},epic:{e:'#1c0f38',hi:'#ffffff',a:'#e9d8ff',b:'#bd9bee',d:'#7a54b8'},green:{e:'#06281c',hi:'#d8ffe6',a:'#5fe08c',b:'#2fae62',d:'#176a3c'},
 slot:{e:'#071730',hi:'#c4ecff',a:'#6db4e2',b:'#3f86bf',d:'#255c8f'},slotr:{e:'#2a0a14',hi:'#ffc2b0',a:'#e87a68',b:'#b8443c',d:'#7a2422'},
 dark:{e:'#04101f',hi:'#3f7fb0',a:'#143a66',b:'#0d2850',d:'#081a38',g:'#5fa8dc'},deep:{e:'#04101f',hi:'#2b5c88',a:'#0c2547',b:'#081b38',d:'#050f22',g:'#3f7fb0'},glass:{e:'#5fa3d0',hi:'#a9ddfa',a:'#0d2b52',b:'#0a2140',d:'#0a1c38',o:.72,flat:1},ring:{e:'#ffc83d',hi:'#fff3b0',a:'#143a66',b:'#0d2850',d:'#b8741a',g:'#ffc83d'}};
const st=document.documentElement.style;for(const k in F)st.setProperty('--f-'+k,`url(${frame(F[k]).toDataURL()})`);
/* снежная шапка: лежит сверху на заголовках и главных кнопках */
{const w=64,h=12,c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');for(let i=0;i<w;i++){const e=Math.min(i,w-1-i),up=e<1?4:e<3?3:e<6?2:1+Math.round(Math.sin(i*.5)*.6+.4),dn=e<2?5:Math.round(6+Math.sin(i*.39+1)*1.7+Math.sin(i*.93)*1.2);x.fillStyle='#ffffff';x.fillRect(i,up,1,dn-up);x.fillStyle='#b9def2';x.fillRect(i,dn,1,1);if(i%5===2){x.fillStyle='#dff2fc';x.fillRect(i,up+2,2,1)}if(e>4&&i%13===6){x.fillStyle='#dff6ff';x.fillRect(i,dn+1,1,3);x.fillStyle='#8fcdf0';x.fillRect(i+1,dn+1,1,1)}}st.setProperty('--cap',`url(${c.toDataURL()})`)}
/* тёмный лёд для больших панелей: трещины и крапинки */
{const n=96,c=document.createElement('canvas');c.width=c.height=n;const x=c.getContext('2d');let s=7;const r=()=>(s=(s*16807)%2147483647)/2147483647;x.fillStyle='#0b2345';x.fillRect(0,0,n,n);for(let i=0;i<150;i++){x.fillStyle=r()<.5?'#0d2a52':'#091d3b';x.fillRect(r()*n|0,r()*n|0,2+r()*5|0,1+r()*2|0)}for(let k=0;k<5;k++){let a=r()*n,b=r()*n,d=r()*6.28;for(let i=0;i<26;i++){x.fillStyle=i%7<5?'#16406f':'#2a679e';x.fillRect((a+n)%n|0,(b+n)%n|0,1,1);d+=(r()-.5)*.9;a+=Math.cos(d);b+=Math.sin(d)}}st.setProperty('--rock',`url(${c.toDataURL()})`)}
st.setProperty('--core',`url(${IMG.i_core})`)}
