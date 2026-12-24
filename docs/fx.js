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
  cx.globalAlpha=1;const q=cx.createRadialGradient(x-r*.35,y-r*.4,r*.1,x,y,r);q.addColorStop(0,'#fff');q.addColorStop(.6,'#e6eff8');q.addColorStop(1,'#9fb7cf');cx.fillStyle=q;cx.beginPath();const sg=r>50?72:22;for(let w=0;w<=sg;w++){const A=w/sg*6.283+k*5,q0=w/sg*6.283,e=r*(1+(r>50?.01:.045)*Math.sin(Math.round(22*.43)*q0+b.x1)+(r>50?.005:.03)*Math.sin(17*q0));cx.lineTo(x+Math.cos(A)*e,y+Math.sin(A)*e)}cx.fill();
  if(R()<.8)bits.push(flake(x,y,60));
  if(b.t>=1){balls.splice(i,1);const w=b.land?b.land(b.x1,b.y1):null;if(w==='miss'){powder(b.x1,b.y1,5);continue}powder(b.x1,b.y1,b.stick||w?22:46);if(b.stick||w==='stick')splat(b.x1,b.y1,b.r1*1.5,b.who,b.life||(b.land?1.3:3.4));if(w!=='hit')thump();b.done?.(b.x1,b.y1)}}
 for(let i=rockets.length;i--;){const r=rockets[i];r.t+=dt/r.d;const k=Math.min(1,r.t),x=r.x0+(r.x1-r.x0)*k,y=r.y0+(r.y1-r.y0)*ease(k);cx.globalAlpha=1;cx.fillStyle='#fff1cf';cx.beginPath();cx.arc(x,y,3.4,0,7);cx.fill();for(let q=0;q<2;q++)bits.push({x,y,vx:(R()-.5)*50,vy:60+R()*90,g:90,drag:2,t:0,life:.3+R()*.4,c:'#ffc477',round:1,w:1+R()*1.8,a:0,s:0});
  if(r.t>=1){rockets.splice(i,1);boom(x,y,r.c,r.who)}}
 for(let i=notes.length;i--;){const p=notes[i];p.t+=dt;if(p.t<0)continue;const k=Math.min(1,p.t/.62),e=k*k*(3-2*k),x=p.x0+(p.x1-p.x0)*e,y=p.y0+(p.y1-p.y0)*e-Math.sin(k*3.14)*H*.24;cx.save();cx.globalAlpha=1;cx.translate(x,y);cx.rotate(p.a+k*p.s);cx.scale(1-.35*k,(1-.35*k)*Math.cos(k*7+p.a));cx.fillStyle='#f3e2bd';cx.fillRect(-34,-15,68,30);cx.fillStyle='#34100f';cx.font='700 23px '+hand(p.who);cx.textAlign='center';cx.fillText(p.who.slice(0,9),0,7);cx.restore();if(k===1){notes.splice(i,1);powder(p.x1,p.y1,3);noise(0,.09,2600,1400,.12);p.done?.()}}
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
function boom(x,y,c,who){const[a,b]=FIRE[c%5],n=110,sp=Math.min(W,H)*.62;noise(0,.5,220,60,.8,'lowpass');for(let i=0;i<9;i++)noise(.25+R()*.6,.03,3500+R()*3000,2500,.16);
 for(let i=0;i<n;i++){const t=i/n*6.283,v=sp*(i%3?1:.6)*(.92+R()*.16);bits.push({x,y,vx:Math.cos(t)*v,vy:Math.sin(t)*v,g:95,drag:2.1,t:0,life:1.1+R()*.9,c:i%4?a:b,round:1,w:1.6+R()*2.4,a:0,s:0,tail:1})}if(who)tags.push({x,y,who,t:0,life:1.9,c:b})}
const tags=[],notes=[];
function post(x0,y0,x1,y1,who,delay=0,done){if(still()){done?.();return}notes.push({x0,y0,x1:x1+(R()-.5)*60,y1:y1+(R()-.5)*24,who,t:-delay,a:(R()-.5)*.6,s:(R()-.5)*5,done})}
function dust(x,y,n=26){if(still())return;for(let i=0;i<n;i++){const a=R()*6.3,v=60+R()*360;bits.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-60,g:420,drag:2.2,t:0,life:.6+R()*.8,c:R()<.7?'#15151a':'#3a3a44',round:1,w:2+R()**2*9,a:0,s:0})}}
function firework(o){if(still())return;const x1=o.x??W*(.12+.76*R()),y1=o.y??H*(.12+.26*R());rockets.push({x0:x1+(R()-.5)*W*.16,y0:H+10,x1,y1,t:0,d:.85,c:o.c??Math.floor(R()*5),who:o.who});tone(0,520,.8,.05,'sine',1900)}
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
let ac,on=true;const au=()=>{if(!on)return null;try{ac??=new AudioContext();if(ac.state==='suspended')ac.resume();return ac}catch{return null}};
function noise(at,len,f0,f1,vol,type='bandpass',q=1){const a=au();if(!a)return;const b=a.createBuffer(1,Math.max(1,a.sampleRate*len),a.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(R()*2-1)*(1-i/d.length)**2;const s=a.createBufferSource(),f=a.createBiquadFilter(),g=a.createGain(),t=a.currentTime+at;s.buffer=b;f.type=type;f.Q.value=q;f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(f1,t+len);g.gain.value=vol;s.connect(f).connect(g).connect(a.destination);s.start(t)}
function tone(at,freq,len,vol,type='sine',to){const a=au();if(!a)return;const o=a.createOscillator(),g=a.createGain(),t=a.currentTime+at;o.type=type;o.frequency.setValueAtTime(freq,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+len);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+len);o.connect(g).connect(a.destination);o.start(t);o.stop(t+len+.05)}
const bell=(at,f,v=.1)=>{tone(at,f,1.3,v);tone(at,f*2.76,.7,v*.4);tone(at,f*5.4,.3,v*.2)};
const thump=()=>{tone(0,170,.18,.4,'sine',50);noise(0,.16,1500,300,.6,'lowpass')},whoosh=()=>noise(0,.42,400,2600,.28,'bandpass',.8);
let band=null;const hush=()=>{if(!band)return;const b=band;band=null;try{b.gain.cancelScheduledValues(ac.currentTime);b.gain.setTargetAtTime(0,ac.currentTime,.05);setTimeout(()=>b.disconnect(),400)}catch{}};
function tune(notes,beat,len,vol,bass){const a=au();hush();if(!a)return;const g=band=a.createGain();g.gain.value=1;g.connect(a.destination);const pl=(t,m,l,v,type='triangle')=>{const f=440*2**((m-69)/12);for(const[k,w]of[[1,1],[3.01,.16]]){const o=a.createOscillator(),e=a.createGain(),s=a.currentTime+t;o.type=type;o.frequency.value=f*k;e.gain.setValueAtTime(.0001,s);e.gain.linearRampToValueAtTime(v*w,s+.006);e.gain.exponentialRampToValueAtTime(.0001,s+l);o.connect(e).connect(g);o.start(s);o.stop(s+l+.02)}};
 let t=.05,i=0;while(t<len){const[m,b]=notes[i++%notes.length];if(m)pl(t,m,Math.max(.22,b*beat*1.5),vol);t+=b*beat}if(bass)for(let q=0,k=0;q<len;q+=beat*2,k++){const m=bass[Math.floor(k/2)%bass.length];pl(q+.05,k%2?m+12:m,beat*1.6,vol*.8,'sine')}}
const JINGLE=[[76,1],[76,1],[76,2],[76,1],[76,1],[76,2],[76,1],[79,1],[72,1.5],[74,.5],[76,4],[77,1],[77,1],[77,1.5],[77,.5],[77,1],[76,1],[76,1],[76,.5],[76,.5],[76,1],[74,1],[74,1],[76,1],[74,2],[79,2],[76,1],[76,1],[76,2],[76,1],[76,1],[76,2],[76,1],[79,1],[72,1.5],[74,.5],[76,4],[77,1],[77,1],[77,1.5],[77,.5],[77,1],[76,1],[76,1],[76,.5],[76,.5],[79,1],[79,1],[77,1],[74,1],[72,4]],JBASS=[48,48,48,48,53,48,50,55,48,48,48,48,53,48,55,48],BELLS=[[82,1],[81,.5],[82,.5],[79,1]];
const SCALE=[523,587,659,784,880,1047,1175,1319,1568];
function ring(who,i=0){const f=SCALE[i%9];for(const t of[0,.3,.6])bell(t,f,.13-t*.09);if(still())return;const z=Math.min(1.5,Math.max(.75,W/1300)),n=Math.max(3,Math.floor(W/(170*z)));bells.push({x:W*((i%n+.5)/n),who,t:0,z});if(bells.length>9)bells.shift()}
function hoho(){const a=au();if(!a)return;[0,.34,.68].forEach((at,i)=>{noise(at,.08,900,600,.16,'bandpass',1.2);const t=a.currentTime+at+.05,o=a.createOscillator(),g=a.createGain(),f=[150,136,122][i];o.type='sawtooth';o.frequency.setValueAtTime(f*1.12,t);o.frequency.exponentialRampToValueAtTime(f*.8,t+.26);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(1,t+.035);g.gain.exponentialRampToValueAtTime(.001,t+.29);o.connect(g);for(const[c,q,v]of[[440,7,.55],[820,9,.3],[2400,8,.05]]){const b=a.createBiquadFilter(),w=a.createGain();b.type='bandpass';b.frequency.value=c;b.Q.value=q;w.gain.value=v;g.connect(b).connect(w).connect(a.destination)}o.start(t);o.stop(t+.32)})}
// Santa laughs and says the name out loud, with the device's own voice when it has one
let voice;let persian;const voices=()=>{try{const all=speechSynthesis.getVoices(),v=all.filter(x=>/^en/i.test(x.lang));voice=v.find(x=>/daniel|male|david|guy|arthur|george|fred|alex|mark/i.test(x.name)&&!/female/i.test(x.name))||v[0];persian=all.find(x=>/^fa/i.test(x.lang))}catch{}};try{voices();speechSynthesis.addEventListener('voiceschanged',voices)}catch{}
function haha(who){if(!on)return;const fa=/[\u0600-\u06ff]/.test(who||''),v=fa?persian:voice;if(v)try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance((fa?'ها، ها، ها! ':'Ha, ha, ha! ')+(who?who+'!':''));u.voice=v;u.lang=v.lang;u.pitch=.35;u.rate=.92;speechSynthesis.speak(u);return}catch{}hoho()}
return{clear(){splats.length=0},haha,post,dust,hush,jingle:len=>tune(JINGLE,.235,len,.075,JBASS),carol:len=>tune(BELLS,.27,len,.085),tick:hi=>tone(0,hi?1568:1047,.13,.16,'triangle'),glass(){for(let i=0;i<6;i++)tone(R()*.09,2400+R()*3600,.12+R()*.16,.045);noise(0,.13,5200,3200,.22,'highpass')},crunch(){noise(0,.09,1700,500,.4,'lowpass');noise(.05,.08,1200,400,.28,'lowpass')},ding(){bell(0,1319,.12);bell(.05,1760,.06)},twinkle(){[1568,2093,2637,3136].forEach((f,i)=>bell(i*.045,f,.06))},bad(){tone(0,190,.34,.2,'sawtooth',92);noise(0,.2,500,120,.3,'lowpass')},horn(){[523,659,784].forEach(f=>tone(0,f,.7,.07,'triangle'))},over(){[784,659,523,392].forEach((f,i)=>bell(i*.13,f,.1))},
 firework,ring,hoho,yay(){[784,988,1175].forEach((f,i)=>bell(i*.06,f,.07))},still,confetti,powder,slips,sparks,ball,splat,gust:()=>{gust=1;noise(0,1.1,300,1500,.35,'bandpass',.6)},
 thump,whoosh,wake:au,set sound(v){on=v;if(!v){hush();try{speechSynthesis.cancel()}catch{}ac?.suspend()}},
 rustle(){for(let i=0;i<10;i++)noise(i*.24+R()*.06,.2,600+R()*900,900,.24)},
 drum(){for(let i=0;i<52;i++)noise(i*.052,.07,190,120,.12+i*.007,'lowpass')},
 paper(){noise(0,.12,2600,1400,.2);noise(.09,.1,1900,900,.14)},
 pop(){noise(0,.09,900,2600,.5);[784,988,1175,1568,2093].forEach((f,i)=>bell(.05+i*.055,f,.07))},
 ice(n){for(let i=0;i<5+n*5;i++)noise(.05+R()*.16*n,.05,2500+R()*4500,2200,.6,'bandpass',6);if(n>2)[2637,2093,1568].forEach((f,i)=>bell(.25+i*.09,f,.05))},
 reveal(){[1047,1319,1568,2093].forEach((f,i)=>bell(i*.1,f,.11))},
 finale(){[523,659,784,1047,784,1047,1319,1568].forEach((f,i)=>bell(i*.15,f,.12))}};
})();
