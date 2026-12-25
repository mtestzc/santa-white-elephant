// Snow, snowballs, confetti and sound. app.js calls FX and never draws by itself.
const FX=(()=>{
const cv=document.getElementById('fx'),cx=cv.getContext('2d'),R=Math.random,still=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
let W=1,H=1,D=1,gust=0,last=0;
const flakes=Array.from({length:150},()=>({x:R(),y:R(),z:.25+R()**2.2,p:R()*6})),bits=[],balls=[],splats=[],rockets=[],bells=[];
function size(){W=innerWidth;H=innerHeight;D=Math.min(2,devicePixelRatio||1,Math.max(1,Math.sqrt(4.4e6/(W*H))));cv.width=W*D;cv.height=H*D}
addEventListener('resize',size);size();
const ease=t=>1-(1-t)**2;
function frame(t){const dt=Math.min(.05,(t-last)/1000);last=t;cx.setTransform(D,0,0,D,0,0);cx.clearRect(0,0,W,H);
 gust=Math.max(0,gust-dt*.75);const g=Math.sin(gust*Math.PI);
 if(g>0){cx.fillStyle=`rgba(226,240,255,${g*.36})`;cx.fillRect(0,0,W,H)}
 // splats stick to the screen like it was glass, then slide down and fade
 for(let i=splats.length;i--;){const s=splats[i];s.t+=dt;if(s.t>s.life){splats.splice(i,1);continue}
  const a=Math.min(1,(s.life-s.t)/1.2),sl=Math.max(0,s.t-.5)**1.6*16;
  const im=snowArt(s.v),k=Math.min(1,s.t*13),z=s.r*4.6*k;cx.save();cx.globalAlpha=a;cx.translate(s.x,s.y+sl*.6);
  cx.rotate(s.a);cx.drawImage(im,-z/2,-z/2,z,z);cx.restore();
  for(const b of s.b){const y=s.y+b.y+sl*b.v,r=b.r*k;cx.globalAlpha=a*.95;cx.fillStyle='#eaf2fa';cx.beginPath();cx.ellipse(s.x+b.x,y,r,r*(1.1+sl*b.v/220),0,0,7);cx.fill()}
  if(s.who){cx.globalAlpha=a;cx.textAlign='center';cx.fillStyle='#22405a';const ln=s.who.split('\n'),f=Math.max(30,s.r*.46);ln.forEach((t,i)=>{let z=f*(i?1.25:1);cx.font=`700 ${z}px ${hand(t)}`;const w=cx.measureText(t).width,mx=s.r*2.5;if(ln.length>1&&w>mx)cx.font=`700 ${z*mx/w}px ${hand(t)}`;cx.fillText(t,s.x,s.y+sl*.6+9+(i-(ln.length-1)/2)*f*1.15)})}}
 for(let i=balls.length;i--;){const b=balls[i];b.t+=dt/b.d;const k=Math.min(1,b.t),x=b.x0+(b.x1-b.x0)*k,y=b.y0+(b.y1-b.y0)*ease(k)-Math.sin(k*Math.PI)*H*.1,r=b.r0+(b.r1-b.r0)*k;
  cx.globalAlpha=1;const q=cx.createRadialGradient(x-r*.35,y-r*.4,r*.1,x,y,r);q.addColorStop(0,'#fff');q.addColorStop(.6,'#e6eff8');q.addColorStop(1,'#9fb7cf');cx.fillStyle=q;cx.beginPath();const sg=r>14?72:22;for(let w=0;w<=sg;w++){const A=w/sg*6.283+k*5,q0=w/sg*6.283,e=r*(1+(r>14?.01:.045)*Math.sin(Math.round(22*.43)*q0+b.x1)+(r>14?.005:.03)*Math.sin(17*q0));cx.lineTo(x+Math.cos(A)*e,y+Math.sin(A)*e)}cx.fill();
  if(R()<.8)bits.push(flake(x,y,60));
  if(b.t>=1){balls.splice(i,1);const w=b.land?b.land(b.x1,b.y1):null;if(w==='miss'){powder(b.x1,b.y1,5);continue}powder(b.x1,b.y1,b.stick||w?22:46);if(b.stick||w==='stick')splat(b.x1,b.y1,b.r1*1.5,b.who,b.life||(b.land?1.3:3.4));if(w!=='hit')thump();b.done?.(b.x1,b.y1)}}
 for(let i=rockets.length;i--;){const r=rockets[i];r.t+=dt/r.d;const k=Math.min(1,r.t),x=r.x0+(r.x1-r.x0)*k,y=r.y0+(r.y1-r.y0)*ease(k);cx.globalAlpha=1;cx.fillStyle='#fff1cf';cx.beginPath();cx.arc(x,y,3.4,0,7);cx.fill();for(let q=0;q<2;q++)bits.push({x,y,vx:(R()-.5)*50,vy:60+R()*90,g:90,drag:2,t:0,life:.3+R()*.4,c:'#ffc477',round:1,w:1+R()*1.8,a:0,s:0});
  if(r.t>=1){rockets.splice(i,1);boom(x,y,r.c,r.who)}}
 for(let i=bills.length;i--;){const b=bills[i];b.t+=dt;b.y+=b.vy*dt;b.a+=b.s*dt;const x=b.x+Math.sin(b.t*b.q+b.f)*42;if(b.y>H+60){bills.splice(i,1);continue}const h=b.w*.45,k=Math.cos(b.t*b.q*1.3+b.f);cx.save();cx.translate(x,b.y);cx.rotate(b.a);cx.scale(1,Math.abs(k)<.12?.12:k);cx.fillStyle=k>0?'#bcd6a9':'#a4c493';cx.fillRect(-b.w/2,-h/2,b.w,h);cx.strokeStyle='#2c6243';cx.lineWidth=1.5;cx.strokeRect(-b.w/2+3,-h/2+3,b.w-6,h-6);cx.fillStyle='#2c6243';cx.beginPath();cx.arc(0,0,h*.27,0,7);cx.fill();cx.restore()}
 for(let i=notes.length;i--;){const p=notes[i];p.t+=dt;if(p.t<0)continue;const k=Math.min(1,p.t/.62),e=k*k*(3-2*k),x=p.x0+(p.x1-p.x0)*e,y=p.y0+(p.y1-p.y0)*e-Math.sin(k*3.14)*H*.24;cx.save();cx.globalAlpha=1;cx.translate(x,y);cx.rotate(p.a+k*p.s);cx.scale(1-.35*k,(1-.35*k)*Math.cos(k*7+p.a));cx.fillStyle='#f3e2bd';cx.fillRect(-34,-15,68,30);cx.fillStyle='#34100f';cx.font='700 23px '+hand(p.who);cx.textAlign='center';cx.fillText(p.who.slice(0,9),0,7);cx.restore();if(k===1){notes.splice(i,1);powder(p.x1,p.y1,3);if(!real('slip',{vol:.35,rate:near(.12)}))noise(0,.09,2600,1400,.12);p.done?.()}}
 for(let i=bells.length;i--;){const b=bells[i];b.t+=dt;if(b.t>2.6){bells.splice(i,1);continue}const o=b.t<.3?ease(b.t/.3):b.t>2.1?1-((b.t-2.1)/.5)**2:1;bellShape(b,-150*b.z+o*265*b.z,Math.sin(b.t*10.5)*.5*Math.exp(-b.t*.9))}
 for(let i=bits.length;i--;){const p=bits[i];p.t+=dt;if(p.t>p.life||p.y>H+40){bits.splice(i,1);continue}
  p.vy+=p.g*dt;p.vx*=1-p.drag*dt;p.vy*=1-p.drag*dt;p.x+=p.vx*dt+(p.sway?Math.sin(p.t*4+p.a)*.9:0);p.y+=p.vy*dt;p.a+=p.s*dt;
  cx.globalAlpha=Math.min(1,(p.life-p.t)*2);cx.fillStyle=p.c;
  if(p.round){cx.beginPath();cx.arc(p.x,p.y,p.w,0,7);cx.fill()}else{cx.save();cx.translate(p.x,p.y);cx.rotate(p.a);cx.scale(1,Math.cos(p.a*1.7));cx.fillRect(-p.w/2,-p.h/2,p.w,p.h);cx.restore()}}
 cx.fillStyle='#fff';for(const f of flakes){f.y+=dt*(.045+f.z*.08+g*.4);f.x+=dt*(Math.sin(t/1500+f.p)*.013+g*1.5*f.z);if(f.y>1.02){f.y=-.02;f.x=R()}if(f.x>1.03)f.x=-.03;if(f.x<-.04)f.x=1.02;
  cx.globalAlpha=.16+f.z*.5;const r=.9+f.z*2.7;cx.beginPath();cx.ellipse(f.x*W,f.y*H,r*(1+g*4),r,0,0,7);cx.fill()}
 for(let i=tags.length;i--;){const g_=tags[i];g_.t+=dt;if(g_.t>g_.life){tags.splice(i,1);continue}cx.globalAlpha=Math.min(1,g_.t*6,(g_.life-g_.t)*1.6);cx.font='700 46px '+hand(g_.who);cx.textAlign='center';cx.fillStyle=g_.c;cx.shadowColor='rgba(0,0,0,.8)';cx.shadowBlur=12;cx.fillText(g_.who,g_.x,g_.y+14+g_.t*12);cx.shadowBlur=0}
 if(bits.length>1500)bits.splice(0,bits.length-1500);
 cx.globalAlpha=1;requestAnimationFrame(frame)}
if(!still())requestAnimationFrame(frame);
const FIRE=[['#ff5b57','#ffd0a8'],['#ffc85e','#fff3cf'],['#6fd6a5','#e2ffe9'],['#8fd0ff','#ffffff'],['#ff9ad0','#ffe6f3']];
function boom(x,y,c,who){const[a,b]=FIRE[c%5],n=110,sp=Math.min(W,H)*.62;if(!real(any('boom',4),{vol:.75,rate:near(.12)})){noise(0,.5,220,60,.8,'lowpass');for(let i=0;i<9;i++)noise(.25+R()*.6,.03,3500+R()*3000,2500,.16)}
 for(let i=0;i<n;i++){const t=i/n*6.283,v=sp*(i%3?1:.6)*(.92+R()*.16);bits.push({x,y,vx:Math.cos(t)*v,vy:Math.sin(t)*v,g:95,drag:2.1,t:0,life:1.1+R()*.9,c:i%4?a:b,round:1,w:1.6+R()*2.4,a:0,s:0,tail:1})}if(who)tags.push({x,y,who,t:0,life:1.9,c:b})}
const tags=[],notes=[],bills=[];
// banknotes that flutter down, and the till that rings with them
function money(n){if(still())return;for(let i=0;i<n;i++)bills.push({x:R()*W,y:-40-R()*H*.5,vy:170+R()*170,w:46+R()*44,a:R()*6.3,s:(R()-.5)*2.4,f:R()*6.3,q:2+R()*3,t:0});if(bills.length>120)bills.splice(0,bills.length-120)}
const cash=()=>{if(real('cash',{vol:.8})){duck(1.4);return}duck(1.4);noise(0,.05,2400,1200,.5);noise(.09,.16,900,2600,.3,'bandpass',1.2);bell(.17,2093,.13);bell(.2,2637,.11);bell(.23,3136,.07);for(let i=0;i<9;i++)tone(.42+i*.055+R()*.03,3600+R()*2600,.09,.05)};
function post(x0,y0,x1,y1,who,delay=0,done){if(still()){done?.();return}notes.push({x0,y0,x1:x1+(R()-.5)*60,y1:y1+(R()-.5)*24,who,t:-delay,a:(R()-.5)*.6,s:(R()-.5)*5,done})}
function dust(x,y,n=26){if(still())return;for(let i=0;i<n;i++){const a=R()*6.3,v=60+R()*360;bits.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-60,g:420,drag:2.2,t:0,life:.6+R()*.8,c:R()<.7?'#15151a':'#3a3a44',round:1,w:2+R()**2*9,a:0,s:0})}}
function firework(o){if(still())return;const x1=o.x??W*(.12+.76*R()),y1=o.y??H*(.12+.26*R());rockets.push({x0:x1+(R()-.5)*W*.16,y0:H+10,x1,y1,t:0,d:.85,c:o.c??Math.floor(R()*5),who:o.who});if(!real('launch',{vol:.28,rate:near()}))tone(0,520,.8,.05,'sine',1900)}
function bellShape(b,y,a){const z=b.z;cx.save();cx.globalAlpha=1;cx.translate(b.x,y-150*z);cx.rotate(a*.35);cx.strokeStyle='#a5121f';cx.lineWidth=9*z;cx.beginPath();cx.moveTo(0,-200*z);cx.lineTo(0,150*z);cx.stroke();cx.translate(0,150*z);cx.rotate(a);
 const g=cx.createLinearGradient(-52*z,0,52*z,0);for(const[o,c]of[[0,'#7a4a10'],[.22,'#e9b44c'],[.4,'#fff2c2'],[.58,'#e0a63c'],[1,'#6b3f0c']])g.addColorStop(o,c);
 cx.fillStyle='#5c3508';cx.beginPath();cx.arc(-a*26*z,92*z,13*z,0,7);cx.fill();cx.fillStyle=g;cx.beginPath();cx.moveTo(0,-6*z);cx.bezierCurveTo(40*z,-4*z,34*z,50*z,56*z,82*z);cx.quadraticCurveTo(0,98*z,-56*z,82*z);cx.bezierCurveTo(-34*z,50*z,-40*z,-4*z,0,-6*z);cx.fill();cx.strokeStyle='rgba(90,50,8,.55)';cx.lineWidth=3*z;cx.beginPath();cx.moveTo(-47*z,66*z);cx.quadraticCurveTo(0,81*z,47*z,66*z);cx.stroke();cx.restore();
 if(b.who){cx.globalAlpha=Math.min(1,(2.6-b.t)*2);cx.font=`700 ${34*z}px ${hand(b.who)}`;cx.textAlign='center';cx.fillStyle='#ffe9bd';cx.fillText(b.who,b.x,y+146*z)}}
const flake=(x,y,v)=>({x,y,vx:(R()-.5)*v,vy:(R()-.5)*v,g:120,drag:1.5,t:0,life:.4+R()*.5,c:'#fff',round:1,w:1+R()*3,a:0,s:0});
function powder(x,y,n=40){if(still())return;for(let i=0;i<n;i++){const a=R()*6.3,v=80+R()*460;bits.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-90,g:620,drag:2,t:0,life:.6+R()*.8,c:R()<.7?'#fff':'#cfe2f2',round:1,w:1.5+R()**2*9,a:0,s:0})}}
const PARTY=['#c51f2e','#ffc477','#f6e8cb','#1f6a4c','#fff'];
function confetti(x,y,n=90,power=1){if(still())return;for(let i=0;i<n;i++){const a=-Math.PI/2+(R()-.5)*2.5,v=(300+R()*900)*power;bits.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,g:520,drag:1.4,t:0,life:2.6+R()*2,c:PARTY[i%5],w:6+R()*8,h:9+R()*11,a:R()*6,s:(R()-.5)*13,sway:1})}}
function sparks(x,y,n=60){if(still())return;for(let i=0;i<n;i++){const a=R()*6.3,v=60+R()*560;bits.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-160,g:160,drag:2.2,t:0,life:.7+R()*1.1,c:R()<.6?'#ffd48c':'#fff4d6',round:1,w:1+R()*3,a:0,s:0})}}
function slips(x,y,n=3){if(still())return;for(let i=0;i<n;i++){const a=-Math.PI/2+(R()-.5)*1.5,v=420+R()*420;bits.push({x:x+(R()-.5)*70,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,g:560,drag:1.1,t:0,life:2.2+R(),c:R()<.6?'#f6e8cb':'#e6d2a6',w:26+R()*20,h:14+R()*8,a:R()*6,s:(R()-.5)*9,sway:1})}}
// packed snow, painted once: a lumpy crystal edge, soft shadows and grain
const art=[];function snowArt(i){if(art[i])return art[i];const n=460,c=document.createElement('canvas');c.width=c.height=n;const g=c.getContext('2d'),m=n/2,ph=R()*9,edge=a=>1+.16*Math.sin(a*3+ph)+.11*Math.sin(a*7+ph*2)+.07*Math.sin(a*13+ph*3);
 g.fillStyle='#fff';for(let k=0;k<2600;k++){const a=R()*6.283,q=R()**.62,d=q*n*.27*edge(a),r=(1-q)*26+2+R()*7;g.globalAlpha=q>.86?.75:1;g.beginPath();g.ellipse(m+Math.cos(a)*d,m+Math.sin(a)*d,r,r*(.7+R()*.3),R()*3,0,7);g.fill()}
 for(let k=0;k<240;k++){const a=R()*6.283,d=n*(.27*edge(a)+R()**2.4*.19);g.globalAlpha=.5+R()*.5;g.beginPath();g.arc(m+Math.cos(a)*d,m+Math.sin(a)*d,.7+R()**2*4.6,0,7);g.fill()}
 g.globalAlpha=1;g.globalCompositeOperation='source-atop';let q=g.createRadialGradient(m-n*.07,m-n*.1,n*.03,m,m,n*.37);q.addColorStop(0,'rgba(255,255,255,0)');q.addColorStop(.5,'rgba(196,214,233,.32)');q.addColorStop(1,'rgba(120,150,184,.72)');g.fillStyle=q;g.fillRect(0,0,n,n);
 for(let k=0;k<150;k++){const a=R()*6.283,d=R()**.6*n*.25,x=m+Math.cos(a)*d,y=m+Math.sin(a)*d,r=7+R()*22;q=g.createRadialGradient(x-r*.3,y-r*.4,0,x,y,r);q.addColorStop(0,'rgba(255,255,255,.75)');q.addColorStop(.6,'rgba(255,255,255,.16)');q.addColorStop(1,'rgba(150,176,205,.14)');g.fillStyle=q;g.beginPath();g.arc(x,y,r,0,7);g.fill()}
 for(let k=0;k<2600;k++){const v=R();g.fillStyle=v<.5?'rgba(255,255,255,.85)':'rgba(140,166,196,.28)';g.fillRect(R()*n,R()*n,1+R()*1.6,1+R()*1.6)}return art[i]=c}
function splat(x,y,r,who,life=3.4){const b=[];for(let i=0;i<5;i++){const a=R()*3.1,q=r*(.75+R()*.5);b.push({x:Math.cos(a)*q,y:Math.sin(a)*q*.8,r:Math.min(13,r*(.05+R()*.1)),v:1+R()*2.2})}splats.push({x,y,r,b,who,v:Math.floor(R()*5),a:R()*6.3,t:0,life});if(splats.length>14)splats.shift()}
function ball(o){if(still()){o.done?.();return}balls.push({t:0,d:.5,x0:W*(.2+R()*.6),y0:H+80,r0:Math.min(W,H)*.13,r1:Math.min(W,H)*.035,...o});whoosh()}
// ---- sound, all made here, no files ----
let ac,desk,on=true;
const bus=a=>{if(desk)return desk;const lim=a.createDynamicsCompressor(),dry=a.createGain(),wet=a.createGain(),room=a.createConvolver(),n=Math.floor(a.sampleRate*1.1),ir=a.createBuffer(2,n,a.sampleRate);for(let c=0;c<2;c++){const d=ir.getChannelData(c);let lp=0;for(let i=0;i<n;i++){lp+=((R()*2-1)-lp)*.35;d[i]=lp*(1-i/n)**3}}room.buffer=ir;
 lim.threshold.value=-9;lim.knee.value=8;lim.ratio.value=12;lim.attack.value=.002;lim.release.value=.14;desk=a.createGain();desk.gain.value=1.9;desk.connect(dry).connect(lim);wet.gain.value=.17;desk.connect(room).connect(wet).connect(lim);desk.lim=lim;stage_=null;const end=a.createGain();end.gain.value=.86;lim.connect(end);end.connect(a.destination);return desk};
// before the first click browsers keep pages silent. Skipping sounds until then stops them from piling up and all playing at once
const au=()=>{if(!on||navigator.userActivation?.hasBeenActive===false)return null;try{if(ac?.state==='closed'){ac=desk=band=bg=null;bandEnd=0}ac??=new AudioContext();if(ac.state!=='running')ac.resume().catch(()=>{});return ac}catch{return null}};
// iPhones and iPads mute web pages when the silent switch is on, unless the page says it plays sound
try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch{}
// a browser can stay stuck on the speaker it started with, for example after plugging in a projector. Starting over picks up the right one
function reconnect(){const old=ac;ac=desk=band=bg=null;bandEnd=0;try{old?.close()?.catch?.(()=>{})}catch{}return au()}
let swap;try{navigator.mediaDevices?.addEventListener('devicechange',()=>{if(!ac)return;clearTimeout(swap);swap=setTimeout(reconnect,700)})}catch{}
function noise(at,len,f0,f1,vol,type='bandpass',q=1){const a=au();if(!a)return;const b=a.createBuffer(1,Math.max(1,a.sampleRate*len),a.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(R()*2-1)*(1-i/d.length)**2;const s=a.createBufferSource(),f=a.createBiquadFilter(),g=a.createGain(),t=a.currentTime+at;s.buffer=b;f.type=type;f.Q.value=q;f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(f1,t+len);g.gain.value=vol;s.connect(f).connect(g).connect(bus(a));s.start(t)}
function tone(at,freq,len,vol,type='sine',to){const a=au();if(!a)return;const o=a.createOscillator(),g=a.createGain(),t=a.currentTime+at;o.type=type;o.frequency.setValueAtTime(freq,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+len);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+len);o.connect(g).connect(bus(a));o.start(t);o.stop(t+len+.05)}
const BELLS_=[[72,523.3],[78,740],[84,1046.5],[90,1480],[96,2093]];
const bell=(at,f,v=.1)=>{const[n,h]=BELLS_.reduce((a,b)=>Math.abs(Math.log(b[1]/f))<Math.abs(Math.log(a[1]/f))?b:a);if(real('bell'+n,{at,vol:Math.min(.8,v*4),rate:f/h,hall:true}))return;tone(at,f,1.3,v);tone(at,f*2.76,.7,v*.4);tone(at,f*5.4,.3,v*.2)};
// ---------- recordings: real instruments, snow, paper, coins, fireworks and people. See the README for where they come from ----------
const SOUNDS='click tick tock whoosh1 whoosh2 whoosh3 snow1 snow2 snow3 snow4 laugh chuckle oof1 oof2 bell72 bell78 bell84 bell90 bell96 horn dig rustle reveal crash cheer1 cheer2 claps carol jingle over paper1 paper2 paper3 slip tear cork sparkle glass crunch ding twinkle bad bodyhit cash zap trombone ice1 ice2 ice3 gust sleigh yay launch boom1 boom2 boom3 boom4 finale'.split(' ');
const buf={},from={},wait_={};
// an mp3 starts with a few silent milliseconds. Skipping them keeps every hit on time
function edge(b){const d=b.getChannelData(0),n=Math.min(d.length,b.sampleRate*.2);let i=0;while(i<n&&Math.abs(d[i])<.004)i++;return i>=n?0:Math.max(0,i-40)/b.sampleRate}
function get(n,url){return buf[n]?Promise.resolve(buf[n]):wait_[n]??=fetch(url||'a/'+n+'.mp3?v='+VER).then(r=>r.ok?r.arrayBuffer():Promise.reject(r.status)).then(b=>new OfflineAudioContext(1,1,44100).decodeAudioData(b)).then(b=>{from[n]=n==='carol'?0:edge(b);return buf[n]=b}).catch(()=>{delete wait_[n];return null})}
(async()=>{let i=0;const one=async()=>{while(i<SOUNDS.length)await get(SOUNDS[i++])};await Promise.all([one(),one(),one(),one()]);for(const n of SOUNDS)if(!buf[n]){await new Promise(r=>setTimeout(r,1500));await get(n)}})();
let stage_=null;const stage=a=>{bus(a);if(!stage_){stage_=a.createGain();stage_.gain.value=1.5;stage_.connect(desk.lim)}return stage_};
// plays one recording. hall: it was recorded with its own echo already
function real(n,{at=0,vol=.6,rate=1,skip=0,len=0,fade=.25,hall=false,to}={}){const b=buf[n],a=au();if(!b)return null;if(!a)return true;const s=a.createBufferSource(),g=a.createGain(),t=a.currentTime+at;s.buffer=b;s.playbackRate.value=rate;g.gain.setValueAtTime(vol,t);if(len){g.gain.setValueAtTime(vol,t+Math.max(0,len-fade));g.gain.linearRampToValueAtTime(0,t+len)}s.connect(g).connect(to||(hall?stage(a):bus(a)));s.start(t,(from[n]||0)+skip);if(len)s.stop(t+len+.05);return s}
const any=(n,k)=>n+(1+Math.floor(R()*k)),near=(d=.08)=>1-d+R()*d*2;
const thump=(v=.8)=>{if(!real(any('snow',4),{vol:v,rate:near(.1)})){tone(0,170,.18,.4,'sine',50);noise(0,.16,1500,300,.6,'lowpass')}},whoosh=()=>{if(!real(any('whoosh',3),{vol:.5,rate:near(.12)}))noise(0,.42,400,2600,.28,'bandpass',.8)};
let band=null,bandEnd=0;const hush=()=>{bandEnd=0;if(!band)return;const b=band;band=null;try{b.gain.cancelScheduledValues(ac.currentTime);b.gain.setTargetAtTime(0,ac.currentTime,.05);setTimeout(()=>b.disconnect(),400)}catch{}};
function tune(notes,beat,len,vol,bass){const a=au();hush();if(!a)return;const g=band=a.createGain();bandEnd=a.currentTime+len+.3;g.gain.value=1;g.connect(bus(a));const pl=(t,m,l,v,type='triangle')=>{const f=440*2**((m-69)/12);for(const[k,w]of[[1,1],[3.01,.16]]){const o=a.createOscillator(),e=a.createGain(),s=a.currentTime+t;o.type=type;o.frequency.value=f*k;e.gain.setValueAtTime(.0001,s);e.gain.linearRampToValueAtTime(v*w,s+.006);e.gain.exponentialRampToValueAtTime(.0001,s+l);o.connect(e).connect(g);o.start(s);o.stop(s+l+.02)}};
 let t=.05,i=0;while(t<len){const[m,b]=notes[i++%notes.length];if(m)pl(t,m,Math.max(.22,b*beat*1.5),vol);t+=b*beat}if(bass)for(let q=0,k=0;q<len;q+=beat*2,k++){const m=bass[Math.floor(k/2)%bass.length];pl(q+.05,k%2?m+12:m,beat*1.6,vol*.8,'sine')}}
// ---- background music: "We Wish You a Merry Christmas", a traditional English carol, in a small waltz arrangement of our own ----
// each bar: the tune as [note, beat it starts on, length], then the bass note and the chord above it
const cG=[43,[59,62,67]],cC=[48,[60,64,67]],cA=[45,[60,64,69]],cD=[50,[57,62,66]],cB=[47,[57,63,66]],cE=[52,[59,64,67]],cX=[48,[60,64,69],50,[60,62,66]];
const VERSE=[[[[67,0,1],[67,1,.5],[69,1.5,.5],[67,2,.5],[66,2.5,.5]],cG],[[[64,0,1],[64,1,1],[64,2,1]],cC],[[[69,0,1],[69,1,.5],[71,1.5,.5],[69,2,.5],[67,2.5,.5]],cA],[[[66,0,1],[62,1,1],[62,2,1]],cD],[[[71,0,1],[71,1,.5],[72,1.5,.5],[71,2,.5],[69,2.5,.5]],cB],[[[67,0,1],[64,1,1],[62,2,.5],[62,2.5,.5]],cE],[[[64,0,1],[69,1,1],[66,2,1]],cX],[[[67,0,2],[62,2,1]],cG]];
const TIDE=[[[[67,0,1],[67,1,1],[67,2,1]],cG],[[[66,0,2],[66,2,1]],cD],[[[67,0,1],[66,1,1],[64,2,1]],cA],[[[62,0,2],[69,2,1]],cD],[[[71,0,1],[69,1,1],[67,2,1]],cG],[[[74,0,1],[62,1,1],[62,2,.5],[62,2.5,.5]],cD],[[[64,0,1],[69,1,1],[66,2,1]],cX],[[[67,0,2],[62,2,1]],cG]];
const SONG=[...VERSE.map(b=>[...b,0]),...TIDE.map(b=>[...b,0]),...VERSE.map(b=>[...b,12])],BEAT=.37;
let bg=null,bgOn=false,bgNext=0,bar=0,first=true,dip=0;
function pluck(t,m,len,v,type='triangle'){const f=440*2**((m-69)/12);for(const[k,w]of[[1,1],[2,.22],[4.02,.07]]){const o=ac.createOscillator(),e=ac.createGain();o.type=type;o.frequency.value=f*k;e.gain.setValueAtTime(.0001,t);e.gain.linearRampToValueAtTime(v*w,t+.008);e.gain.exponentialRampToValueAtTime(.0001,t+len);o.connect(e).connect(bg);o.start(t);o.stop(t+len+.02)}}
const quiet=()=>{if(!bg)return;const b=bg;bg=null;if(!b.old){const p=bgFrom+Math.max(0,ac.currentTime-bgAt);resume_=PARTS.filter(x=>x<=p%LOOP).pop()||0}try{b.gain.cancelScheduledValues(ac.currentTime);b.gain.setTargetAtTime(0,ac.currentTime,.12);setTimeout(()=>b.disconnect(),900)}catch{}};
// plays one bar at a time, a little ahead, so it can stop or start within a moment
function oldPump(){if(!bgOn||!on){quiet();return}const a=au();if(!a||a.state!=='running')return;if(a.currentTime<bandEnd){quiet();return}
 if(!bg){bg=a.createGain();bg.old=true;bg.gain.setValueAtTime(0,a.currentTime);bg.gain.linearRampToValueAtTime(1,a.currentTime+1.2);bg.connect(bus(a));bgNext=a.currentTime+.25;bar=0;first=true}
 if(bgNext<a.currentTime)bgNext=a.currentTime+.1;
 while(bgNext<a.currentTime+1.4){let t=bgNext;if(first){pluck(t,62,.5,.05);t+=BEAT;bgNext=t;first=false}const[tune_,[b1,c1,b2,c2],up]=SONG[bar];
  for(const[m,s,l]of tune_){pluck(t+s*BEAT,m+up,Math.max(.32,l*BEAT*1.5),up?.042:.05);if(up)pluck(t+s*BEAT,m,Math.max(.32,l*BEAT*1.3),.026)}
  pluck(t,b1,BEAT*2.2,.05,'sine');if(b2)pluck(t+2*BEAT,b2,BEAT*1.2,.045,'sine');for(const n of[1,2])for(const m of(b2&&n===2?c2:c1))pluck(t+n*BEAT,m,BEAT*1.1,.011);
  bgNext+=3*BEAT;bar=(bar+1)%SONG.length}}
// the carol comes back at the start of the part it was in, and runs into itself without a gap
const PARTS=[0,4.61,14.06,23.5,37.68,47.12,56.57],LOOP=69.446;let bgFrom=0,bgAt=0,bgEnd=0;
function pump(){if(!bgOn||!on){quiet();return}if(!buf.carol)return oldPump();const a=au();if(!a||a.state!=='running')return;if(a.currentTime<bandEnd){quiet();return}
 const go=(t,from_)=>{const s=a.createBufferSource();s.buffer=buf.carol;s.connect(bg);s.start(t,from_);bgAt=t;bgFrom=from_;bgEnd=t+LOOP-from_};
 if(!bg||bg.old){if(bg)quiet();bg=a.createGain();bg.gain.setValueAtTime(0,a.currentTime);bg.gain.linearRampToValueAtTime(1,a.currentTime+1.4);const v=a.createGain();v.gain.value=.31;bg.connect(v).connect(stage(a));go(a.currentTime+.1,resume_);return}
 if(a.currentTime>bgEnd-1.2)go(bgEnd,0)}
let resume_=0;
const duck=s=>{if(!bg||!ac)return;const t=ac.currentTime;try{bg.gain.cancelScheduledValues(t);bg.gain.setTargetAtTime(.18,t,.08);bg.gain.setTargetAtTime(1,t+s,.5)}catch{}};
setInterval(pump,350);
const JINGLE=[[76,1],[76,1],[76,2],[76,1],[76,1],[76,2],[76,1],[79,1],[72,1.5],[74,.5],[76,4],[77,1],[77,1],[77,1.5],[77,.5],[77,1],[76,1],[76,1],[76,.5],[76,.5],[76,1],[74,1],[74,1],[76,1],[74,2],[79,2],[76,1],[76,1],[76,2],[76,1],[76,1],[76,2],[76,1],[79,1],[72,1.5],[74,.5],[76,4],[77,1],[77,1],[77,1.5],[77,.5],[77,1],[76,1],[76,1],[76,.5],[76,.5],[79,1],[79,1],[77,1],[74,1],[72,4]],JBASS=[48,48,48,48,53,48,50,55,48,48,48,48,53,48,55,48],BELLS=[[82,1],[81,.5],[82,.5],[79,1]];
const SCALE=[523,587,659,784,880,1047,1175,1319,1568];
function ring(who,i=0){const f=SCALE[i%9];for(const t of[0,.3,.6])bell(t,f,.13-t*.09);if(still())return;const z=Math.min(1.5,Math.max(.75,W/1300)),n=Math.max(3,Math.floor(W/(170*z)));bells.push({x:W*((i%n+.5)/n),who,t:0,z});if(bells.length>9)bells.shift()}
const MOUTH={o:[[440,7,.6],[820,9,.32],[2400,8,.05]],a:[[760,7,.55],[1180,8,.4],[2650,8,.1]],e:[[420,8,.5],[1900,10,.22],[2550,8,.08]]};
function vox(at,f0,f1,len,m='o',vol=1,breath=.16){const a=au();if(!a)return;if(breath)noise(at,.07,900,600,breath,'bandpass',1.2);const t=a.currentTime+at+(breath?.04:0),o=a.createOscillator(),v=a.createOscillator(),vg=a.createGain(),g=a.createGain();o.type='sawtooth';o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+len);v.frequency.value=6;vg.gain.value=f0*.018;v.connect(vg).connect(o.frequency);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+.03);g.gain.setValueAtTime(vol,t+len*.45);g.gain.exponentialRampToValueAtTime(.001,t+len);o.connect(g);for(const[c,q,w]of MOUTH[m]){const b=a.createBiquadFilter(),e=a.createGain();b.type='bandpass';b.frequency.value=c;b.Q.value=q;e.gain.value=w;g.connect(b).connect(e).connect(bus(a))}for(const x of[o,v]){x.start(t);x.stop(t+len+.03)}}
const hoho=()=>real('chuckle',{vol:.75,rate:near(.04)})?duck(2):[0,.34,.68].forEach((at,i)=>vox(at,[168,152,137][i],[120,109,98][i],.29,'o'));
const hahaha=()=>[0,.21,.42,.63,.86].forEach((at,i)=>vox(at,[205,196,186,176,168][i],[158,150,142,134,112][i],i===4?.42:.18,'a',1.1));
const oof=()=>{if(real(any('oof',2),{vol:.75,rate:near(.05)}))return;noise(0,.13,1100,260,.8,'lowpass');vox(.05,212,118,.32,'o',1.15,0)};
// bells, claps, brass
const sleigh=(n=4,gap=.13)=>{if(real('sleigh',{vol:.5,len:n*gap+.7,fade:.5,hall:true}))return;for(let k=0;k<n;k++)for(let i=0;i<4;i++){const f=3300+R()*3600;tone(k*gap+R()*.02,f,.09+R()*.09,.028);tone(k*gap+R()*.02,f*1.41,.06,.014)}};
function claps(len,vol=.2){if(real('claps',{vol:Math.min(.8,vol*3.4),skip:R()*.9,len:len+.6,fade:.9}))return;const n=Math.floor(len*46);for(let i=0;i<n;i++){const t=len*(i/n)**1.05+R()*.03,e=Math.min(1,t*5,(len-t)*1.5);if(e>0)noise(t,.035,1900+R()*900,900+R()*500,vol*e*(.4+R()*.6),'bandpass',1.3)}}
const cheer=len=>{if(real(any('cheer',2),{vol:.7,len:Math.min(4.3,len+1),fade:1.1}))return;claps(len);for(let i=0;i<7;i++){const f=260+R()*300;vox(.05+R()*.3,f,f*(1.25+R()*.4),Math.min(1.1,len*.5)+R()*.3,R()<.5?'a':'e',.09,0)}};
function brass(at,f,len,vol=.1){const a=au();if(!a)return;const t=a.currentTime+at,g=a.createGain(),l=a.createBiquadFilter();l.type='lowpass';l.frequency.setValueAtTime(500,t);l.frequency.linearRampToValueAtTime(2600,t+.07);l.frequency.exponentialRampToValueAtTime(900,t+len);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+.035);g.gain.setValueAtTime(vol,t+len*.7);g.gain.exponentialRampToValueAtTime(.0001,t+len);for(const d of[-4,4]){const o=a.createOscillator();o.type='sawtooth';o.frequency.value=f;o.detune.value=d;o.connect(l);o.start(t);o.stop(t+len+.02)}l.connect(g).connect(bus(a))}
const fanfare=()=>duck(2.4)||[[0,392,.14],[.15,523,.14],[.3,659,.14],[.45,784,.34],[.8,659,.14],[.95,784,.8]].forEach(([t,f,l])=>{brass(t,f,l,.085);brass(t,f/2,l,.06)});
function wah(at,f,len,slide=1){const a=au();if(!a)return;const t=a.currentTime+at,o=a.createOscillator(),l=a.createBiquadFilter(),g=a.createGain(),v=a.createOscillator(),vg=a.createGain();o.type='sawtooth';o.frequency.setValueAtTime(f,t);o.frequency.linearRampToValueAtTime(f*slide,t+len);v.frequency.value=5.5;vg.gain.setValueAtTime(0,t);vg.gain.linearRampToValueAtTime(f*.025,t+len);v.connect(vg).connect(o.frequency);l.type='lowpass';l.Q.value=5;l.frequency.setValueAtTime(320,t);l.frequency.linearRampToValueAtTime(1300,t+len*.35);l.frequency.linearRampToValueAtTime(340,t+len);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(.16,t+.03);g.gain.setValueAtTime(.16,t+len*.75);g.gain.exponentialRampToValueAtTime(.0001,t+len);o.connect(l).connect(g).connect(bus(a));for(const x of[o,v]){x.start(t);x.stop(t+len+.02)}}
const trombone=()=>duck(2.2)||real('trombone',{vol:.7,hall:true})||[[0,294,.3],[.33,277,.3],[.66,262,.3],[.99,247,1,.94]].forEach(x=>wah(...x));
const zap=()=>{if(real('zap',{vol:.7}))return;tone(0,300,.2,.16,'sawtooth',1500);noise(0,.22,600,4200,.35,'bandpass',.8)}; // snatched away
const crash=(vol=.32)=>{if(real('crash',{vol:vol*1.6,hall:true}))return;noise(0,1.3,7500,5200,vol,'highpass');noise(0,.3,3000,1800,vol*.7,'bandpass',.6)};
const click=()=>{if(real('click',{vol:.6,rate:near(.05)}))return;tone(0,900,.05,.13,'triangle',520);noise(0,.03,3200,1800,.16)};
const combo=c=>[0,.07].forEach((t,i)=>bell(t,SCALE[Math.min(8,c)]*(i?1.5:1),.075));
// Santa laughs, then says the name out loud. The laugh is a real recording. Names can be anything, so the device's own voice says them
let voice,persian,laughter=null,callAt;
const human=v=>(/natural|neural|premium|enhanced|siri/i.test(v.name)?4:0)+(/daniel|\bmale|uk english male|david|guy|arthur|george|fred|alex|mark|ryan|christopher|eric|roger|aaron/i.test(v.name)&&!/female/i.test(v.name)?6:0)+(/google/i.test(v.name)?1:0)-(/fred|albert|zarvox|whisper|bells|boing|bubbles|cellos|organ|trinoids|jester|superstar|wobble|bad news|good news|eddy|flo|grandma|grandpa|reed|rocko|sandy|shelley/i.test(v.name)?5:0);
const voices=()=>{try{const all=speechSynthesis.getVoices();voice=all.filter(x=>/^en/i.test(x.lang)).sort((x,y)=>human(y)-human(x))[0];persian=all.find(x=>/^fa/i.test(x.lang))}catch{}};try{voices();speechSynthesis.addEventListener('voiceschanged',voices)}catch{}
// the first name, the way it is stored: small Latin letters without marks, or Persian letters
const plain=t=>t.normalize('NFD').toLowerCase().replace(/ي/g,'ی').replace(/ك/g,'ک').replace(/[^a-z\u0621-\u064a\u067e-\u06cc]/g,'');
function called(who){if(!who||typeof CALLS==='undefined')return null;for(const t of[who,...who.trim().split(/[\s._-]+/).slice(0,1)]){const k=plain(t),n=CALLS.has(k)?k:ALSO[k];if(n)return'n/'+n}return null}
function call(who){if(!on||!who)return;const c=called(who);if(c&&real(c,{vol:.9}))return;const v=/[\u0600-\u06ff]/.test(who)?persian:voice;if(v)try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(who+'!');u.voice=v;u.lang=v.lang;u.pitch=.7;u.rate=.95;speechSynthesis.speak(u)}catch{}}
function haha(who){if(!on)return;duck(3.2);let len=1.3;const c=called(who);if(c)get(c,c+'.mp3');if(real('laugh',{vol:.85,rate:near(.03)}))len=2.05;else hahaha();
 if(band&&ac){const t=ac.currentTime;band.gain.setTargetAtTime(.35,t,.08);band.gain.setTargetAtTime(1,t+3,.4)}
 clearTimeout(callAt);callAt=setTimeout(()=>call(who),len*1000)}
// the spoken countdown
const said={};async function learn(n){const a=au();if(!a||said[n])return said[n];const b=atob(VOICE[LANG][n]),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return said[n]=a.decodeAudioData(u.buffer)}
const prepare=()=>{for(const n of[5,4,3,2,1])learn(n)?.catch?.(()=>{})};
function band_(n,len,vol){const a=au();if(!buf[n])return false;hush();if(!a)return true;const g=band=a.createGain();bandEnd=a.currentTime+len+.3;g.gain.value=1;g.connect(stage(a));real(n,{vol,to:g});return true}
async function count(n){try{const b=await learn(n),a=au();if(!b||!a)return;const s=a.createBufferSource(),g=a.createGain();s.buffer=b;g.gain.value=.95;s.connect(g).connect(bus(a));s.start()}catch{}}
return{music(v){if(bgOn!==v){bgOn=v;pump()}},get playing(){return!!bg},reconnect,prepare,count,money,cash,clear(){splats.length=0},hahaha,oof,sleigh,claps,cheer,fanfare,trombone,zap,crash,click,combo,haha,post,dust,hush,jingle:len=>band_('jingle',len,.42)||void tune(JINGLE,.235,len,.075,JBASS),carol:len=>band_('dig',3.6,.62)||tune(BELLS,.27,len,.085),tick:hi=>{if(!real(hi?'tick':'tock',{vol:hi?.6:1.1}))tone(0,hi?1568:1047,.13,.16,'triangle')},glass(){if(real('glass',{vol:.6,rate:near()}))return;for(let i=0;i<6;i++)tone(R()*.09,2400+R()*3600,.12+R()*.16,.045);noise(0,.13,5200,3200,.22,'highpass')},crunch(){if(real('crunch',{vol:.75,rate:near()}))return;noise(0,.09,1700,500,.4,'lowpass');noise(.05,.08,1200,400,.28,'lowpass')},ding(){if(real('ding',{vol:.6,hall:true}))return;bell(0,1319,.12);bell(.05,1760,.06)},twinkle(){if(real('twinkle',{vol:.55,hall:true}))return;[1568,2093,2637,3136].forEach((f,i)=>bell(i*.045,f,.06))},bad(){if(real('bad',{vol:.65,hall:true})){real('bodyhit',{vol:.6});return}wah(0,185,.24);wah(.22,139,.42,.9);noise(0,.2,500,120,.3,'lowpass')},horn(){if(real('horn',{vol:.65,hall:true}))return;brass(0,392,.16,.09);brass(.18,392,.16,.09);[523,659,784].forEach(f=>brass(.36,f,.65,.06));sleigh(6,.1)},over(){if(real('over',{vol:.65,hall:true}))return;[784,659,523,392].forEach((f,i)=>bell(i*.13,f,.1))},
 firework,ring,hoho,yay(){if(real('yay',{vol:.55,hall:true}))return;[784,988,1175].forEach((f,i)=>bell(i*.06,f,.07))},still,confetti,powder,slips,sparks,ball,splat,gust:()=>{gust=1;if(!real('gust',{vol:.5,rate:near()}))noise(0,1.1,300,1500,.35,'bandpass',.6)},
 thump,whoosh,wake:au,set sound(v){on=v;if(!v){hush();quiet();clearTimeout(callAt);try{speechSynthesis.cancel()}catch{}ac?.suspend()}},
 rustle(){if(real('rustle',{vol:.55}))return;for(let i=0;i<10;i++)noise(i*.24+R()*.06,.2,600+R()*900,900,.24)},
 drum(){if(buf.dig)return;for(let i=0;i<52;i++)noise(i*.052,.07,190,120,.12+i*.007,'lowpass')},
 paper(){if(real(any('paper',3),{vol:.5,rate:near()}))return;noise(0,.12,2600,1400,.2);noise(.09,.1,1900,900,.14)},
 pop(){if(real('tear',{vol:.6})){real('cork',{vol:.55});real('sparkle',{at:.05,vol:.6,hall:true});return}noise(0,.09,900,2600,.5);[784,988,1175,1568,2093].forEach((f,i)=>bell(.05+i*.055,f,.07))},
 ice(n){if(buf.ice1){for(let i=0;i<=n;i++)real('ice'+(i%3+1),{at:.04+R()*.13*n,vol:.55,rate:near(.15)});if(n>2)real('ding',{at:.3,vol:.4,hall:true});return}for(let i=0;i<5+n*5;i++)noise(.05+R()*.16*n,.05,2500+R()*4500,2200,.6,'bandpass',6);if(n>2)[2637,2093,1568].forEach((f,i)=>bell(.25+i*.09,f,.05))},
 reveal(){duck(2.6);if(real('reveal',{vol:.72,hall:true}))return;[1047,1319,1568,2093].forEach((f,i)=>bell(i*.1,f,.11));sleigh(5,.11)},
 finale(){if(real('finale',{vol:.75,hall:true})){duck(6);setTimeout(()=>cheer(3.3),2900);return}fanfare();[523,659,784,1047,784,1047,1319,1568].forEach((f,i)=>bell(i*.15,f,.09));crash(.22);setTimeout(()=>cheer(4),700)}};
})();
