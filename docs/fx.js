// Snow, snowballs, confetti and sound. app.js calls FX and never draws by itself.
const FX=(()=>{
const cv=document.getElementById('fx'),cx=cv.getContext('2d'),R=Math.random,still=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
let W=1,H=1,D=1,gust=0,last=0;
const flakes=Array.from({length:150},()=>({x:R(),y:R(),z:.25+R()**2.2,p:R()*6})),bits=[],balls=[],splats=[];
function size(){D=Math.min(2,devicePixelRatio||1);W=innerWidth;H=innerHeight;cv.width=W*D;cv.height=H*D}
addEventListener('resize',size);size();
const ease=t=>1-(1-t)**2;
function frame(t){const dt=Math.min(.05,(t-last)/1000);last=t;cx.setTransform(D,0,0,D,0,0);cx.clearRect(0,0,W,H);
 gust=Math.max(0,gust-dt*.75);const g=Math.sin(gust*Math.PI);
 if(g>0){cx.fillStyle=`rgba(226,240,255,${g*.36})`;cx.fillRect(0,0,W,H)}
 // splats stick to the screen like it was glass, then slide down and fade
 for(let i=splats.length;i--;){const s=splats[i];s.t+=dt;if(s.t>s.life){splats.splice(i,1);continue}
  const a=Math.min(1,(s.life-s.t)/1.2),sl=Math.max(0,s.t-.5)**1.6*16;
  for(const b of s.b){const y=s.y+b.y+sl*b.v,r=b.r*Math.min(1,s.t*14);cx.globalAlpha=a*.96;cx.fillStyle='#dfeaf5';cx.beginPath();cx.ellipse(s.x+b.x,y+r*.1,r,r*(1+sl*b.v/300),0,0,7);cx.fill();cx.fillStyle='#fff';cx.beginPath();cx.ellipse(s.x+b.x-r*.1,y-r*.1,r*.82,r*.8,0,0,7);cx.fill()}
  if(s.who){cx.globalAlpha=a;cx.font='700 30px Caveat,cursive';cx.textAlign='center';cx.fillStyle='#22405a';cx.fillText(s.who,s.x,s.y+sl*.6+9)}}
 for(let i=balls.length;i--;){const b=balls[i];b.t+=dt/b.d;const k=Math.min(1,b.t),x=b.x0+(b.x1-b.x0)*k,y=b.y0+(b.y1-b.y0)*ease(k)-Math.sin(k*Math.PI)*H*.1,r=b.r0+(b.r1-b.r0)*k;
  cx.globalAlpha=1;const q=cx.createRadialGradient(x-r*.35,y-r*.4,r*.1,x,y,r);q.addColorStop(0,'#fff');q.addColorStop(.6,'#e6eff8');q.addColorStop(1,'#a9bfd4');cx.fillStyle=q;cx.beginPath();cx.arc(x,y,r,0,7);cx.fill();
  if(R()<.8)bits.push(flake(x,y,60));
  if(b.t>=1){balls.splice(i,1);powder(b.x1,b.y1,b.stick?26:46);if(b.stick)splat(b.x1,b.y1,b.r1*1.5,b.who);thump();b.done?.()}}
 for(let i=bits.length;i--;){const p=bits[i];p.t+=dt;if(p.t>p.life||p.y>H+40){bits.splice(i,1);continue}
  p.vy+=p.g*dt;p.vx*=1-p.drag*dt;p.vy*=1-p.drag*dt;p.x+=p.vx*dt+(p.sway?Math.sin(p.t*4+p.a)*.9:0);p.y+=p.vy*dt;p.a+=p.s*dt;
  cx.globalAlpha=Math.min(1,(p.life-p.t)*2);cx.fillStyle=p.c;
  if(p.round){cx.beginPath();cx.arc(p.x,p.y,p.w,0,7);cx.fill()}else{cx.save();cx.translate(p.x,p.y);cx.rotate(p.a);cx.scale(1,Math.cos(p.a*1.7));cx.fillRect(-p.w/2,-p.h/2,p.w,p.h);cx.restore()}}
 cx.fillStyle='#fff';for(const f of flakes){f.y+=dt*(.045+f.z*.08+g*.4);f.x+=dt*(Math.sin(t/1500+f.p)*.013+g*1.5*f.z);if(f.y>1.02){f.y=-.02;f.x=R()}if(f.x>1.03)f.x=-.03;if(f.x<-.04)f.x=1.02;
  cx.globalAlpha=.16+f.z*.5;const r=.9+f.z*2.7;cx.beginPath();cx.ellipse(f.x*W,f.y*H,r*(1+g*4),r,0,0,7);cx.fill()}
 cx.globalAlpha=1;requestAnimationFrame(frame)}
if(!still())requestAnimationFrame(frame);
const flake=(x,y,v)=>({x,y,vx:(R()-.5)*v,vy:(R()-.5)*v,g:120,drag:1.5,t:0,life:.4+R()*.5,c:'#fff',round:1,w:1+R()*3,a:0,s:0});
function powder(x,y,n=40){if(still())return;for(let i=0;i<n;i++){const a=R()*6.3,v=80+R()*460;bits.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-90,g:620,drag:2,t:0,life:.6+R()*.8,c:R()<.7?'#fff':'#cfe2f2',round:1,w:1.5+R()**2*9,a:0,s:0})}}
const PARTY=['#c51f2e','#ffc477','#f6e8cb','#1f6a4c','#fff'];
function confetti(x,y,n=90,power=1){if(still())return;for(let i=0;i<n;i++){const a=-Math.PI/2+(R()-.5)*2.5,v=(300+R()*900)*power;bits.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,g:520,drag:1.4,t:0,life:2.6+R()*2,c:PARTY[i%5],w:6+R()*8,h:9+R()*11,a:R()*6,s:(R()-.5)*13,sway:1})}}
function sparks(x,y,n=60){if(still())return;for(let i=0;i<n;i++){const a=R()*6.3,v=60+R()*560;bits.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-160,g:160,drag:2.2,t:0,life:.7+R()*1.1,c:R()<.6?'#ffd48c':'#fff4d6',round:1,w:1+R()*3,a:0,s:0})}}
function slips(x,y,n=3){if(still())return;for(let i=0;i<n;i++){const a=-Math.PI/2+(R()-.5)*1.5,v=420+R()*420;bits.push({x:x+(R()-.5)*70,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,g:560,drag:1.1,t:0,life:2.2+R(),c:R()<.6?'#f6e8cb':'#e6d2a6',w:26+R()*20,h:14+R()*8,a:R()*6,s:(R()-.5)*9,sway:1})}}
function splat(x,y,r,who){const b=[{x:0,y:0,r,v:.5}];for(let i=0;i<13;i++){const a=i/13*6.3+R()*.4,q=r*(.7+R()*.75);b.push({x:Math.cos(a)*q,y:Math.sin(a)*q,r:r*(.14+R()*.36),v:.3+R()*1.7})}splats.push({x,y,b,who,t:0,life:3.4});if(splats.length>14)splats.shift()}
function ball(o){if(still()){o.done?.();return}balls.push({t:0,d:.5,x0:W*(.2+R()*.6),y0:H+80,r0:Math.min(W,H)*.13,r1:Math.min(W,H)*.035,...o});whoosh()}
// ---- sound, all made here, no files ----
let ac,on=true;const au=()=>{if(!on)return null;try{ac??=new AudioContext();if(ac.state==='suspended')ac.resume();return ac}catch{return null}};
function noise(at,len,f0,f1,vol,type='bandpass',q=1){const a=au();if(!a)return;const b=a.createBuffer(1,Math.max(1,a.sampleRate*len),a.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(R()*2-1)*(1-i/d.length)**2;const s=a.createBufferSource(),f=a.createBiquadFilter(),g=a.createGain(),t=a.currentTime+at;s.buffer=b;f.type=type;f.Q.value=q;f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(f1,t+len);g.gain.value=vol;s.connect(f).connect(g).connect(a.destination);s.start(t)}
function tone(at,freq,len,vol,type='sine',to){const a=au();if(!a)return;const o=a.createOscillator(),g=a.createGain(),t=a.currentTime+at;o.type=type;o.frequency.setValueAtTime(freq,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+len);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+len);o.connect(g).connect(a.destination);o.start(t);o.stop(t+len+.05)}
const bell=(at,f,v=.1)=>{tone(at,f,1.3,v);tone(at,f*2.76,.7,v*.4);tone(at,f*5.4,.3,v*.2)};
const thump=()=>{tone(0,170,.18,.4,'sine',50);noise(0,.16,1500,300,.6,'lowpass')},whoosh=()=>noise(0,.42,400,2600,.28,'bandpass',.8);
return{still,confetti,powder,slips,sparks,ball,splat,gust:()=>{gust=1;noise(0,1.1,300,1500,.35,'bandpass',.6)},
 thump,whoosh,wake:au,set sound(v){on=v;if(!v)ac?.suspend()},
 rustle(){for(let i=0;i<10;i++)noise(i*.24+R()*.06,.2,600+R()*900,900,.24)},
 drum(){for(let i=0;i<52;i++)noise(i*.052,.07,190,120,.12+i*.007,'lowpass')},
 paper(){noise(0,.12,2600,1400,.2);noise(.09,.1,1900,900,.14)},
 pop(){noise(0,.09,900,2600,.5);[784,988,1175,1568,2093].forEach((f,i)=>bell(.05+i*.055,f,.07))},
 ice(n){for(let i=0;i<5+n*5;i++)noise(.05+R()*.16*n,.05,2500+R()*4500,2200,.6,'bandpass',6);if(n>2)[2637,2093,1568].forEach((f,i)=>bell(.25+i*.09,f,.05))},
 reveal(){[1047,1319,1568,2093].forEach((f,i)=>bell(i*.1,f,.11))},
 finale(){[523,659,784,1047,784,1047,1319,1568].forEach((f,i)=>bell(i*.15,f,.12))}};
})();
