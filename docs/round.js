// The snowball round on the TV: lights that count down, moving targets, everyone's crosshair, and what breaks.
const Round=(()=>{
const cv=document.getElementById('range'),cx=cv.getContext('2d'),R=Math.random,shards=[],cross=new Map(),bulb={on:new Image(),off:new Image()};
bulb.on.src='t-on.webp';bulb.off.src='t-off.webp';Range.load();
let serial=0,W=1,H=1,D=1,G=null,raf=0,last=0,glow=null;
function size(){W=innerWidth;H=innerHeight;D=Math.min(2,devicePixelRatio||1,Math.max(1,Math.sqrt(4.4e6/(W*H))));cv.width=W*D;cv.height=H*D}addEventListener('resize',()=>{size();wake()});size();
const now=()=>G?(performance.now()-G.t0)/1000:0;
const wake=()=>{if(!raf&&!FX.still()){last=performance.now();raf=requestAnimationFrame(frame)}};
// eight pieces of the picture that was hit
const cuts=new Map();function pieces(k,w){const s=Range.sprite(k,w,D);if(!s)return[];const key=k+s.width;if(cuts.has(key))return cuts.get(key);const n=k==='snowman'?14:8,o=[],mx=s.width/2,my=s.height*Range.PIC[k].cy;
 for(let i=0;i<n;i++){const a0=i/n*6.283,a1=(i+1)/n*6.283,c=document.createElement('canvas');c.width=s.width;c.height=s.height;const g=c.getContext('2d'),q=s.width*1.2;g.beginPath();g.moveTo(mx+Math.cos(a0*3)*s.width*.05,my+Math.sin(a1*5)*s.width*.05);g.lineTo(mx+Math.cos(a0)*q,my+Math.sin(a0)*q);g.lineTo(mx+Math.cos(a1)*q,my+Math.sin(a1)*q);g.closePath();g.clip();g.drawImage(s,0,0);o.push({c,a:(a0+a1)/2})}
 if(cuts.size>24)cuts.clear();cuts.set(key,o);return o}
function burst(T,p){const[w,h]=Range.box(T.k,p.r),v=T.k==='snowman'?260:330;for(const{c,a}of pieces(T.k,w))shards.push({c,w,h,cy:Range.PIC[T.k].cy,x:p.x,y:p.y,vx:Math.cos(a)*v*(.6+R()*.8),vy:Math.sin(a)*v*(.6+R()*.8)-170,a:p.a,s:(R()-.5)*9,t:0,life:.95+R()*.4});if(shards.length>140)shards.splice(0,shards.length-140)}
function glowArt(){if(glow)return glow;glow=document.createElement('canvas');glow.width=glow.height=128;const g=glow.getContext('2d'),q=g.createRadialGradient(64,64,0,64,64,64);q.addColorStop(0,'rgba(255,204,120,.85)');q.addColorStop(.25,'rgba(255,170,74,.38)');q.addColorStop(1,'rgba(255,150,50,0)');g.fillStyle=q;g.fillRect(0,0,128,128);return glow}
// one bulb per second. They go out from right to left.
function lights(t){const n=Range.LEN,sw=W<760?2:4,z=Math.min(W/n*.95,H*.07),left=t<0?n:n-t,wire=u=>{const k=u*sw%1;return H*.006+4*k*(1-k)*H*.05};
 cx.lineWidth=Math.max(2,z*.07);cx.strokeStyle='#0c1c14';cx.beginPath();for(let i=0;i<=120;i++){const u=i/120*.9999;i?cx.lineTo(u*W,wire(u)):cx.moveTo(0,wire(0))}cx.stroke();
 for(let i=0;i<n;i++){const u=(i+.5)/n,x=u*W,y=wire(u),dead=i>=left,p=t<0?Math.min(1,Math.max(0,(t+Range.LEAD)*9-i*.32)):1,pulse=t>n-5&&!dead?.75+.25*Math.sin(t*12):1,m=dead||p<1?bulb.off:bulb.on;
  if(!dead&&p===1){cx.save();cx.globalCompositeOperation='lighter';cx.globalAlpha=pulse;cx.drawImage(glowArt(),x-z*1.7,y+z*.42-z*1.7,z*3.4,z*3.4);cx.restore()}
  if(m.complete&&m.naturalWidth){cx.save();cx.translate(x,y);cx.rotate(Math.sin(performance.now()/900+i*1.7)*.09);cx.drawImage(m,-z*.6,-z*.12,z*1.2,z*1.2);cx.restore()}}}
function crosshair(c,dt){const k=1-Math.exp(-dt*24);c.x+=(c.tx-c.x)*k;c.y+=(c.ty-c.y)*k;const age=(performance.now()-c.t)/1000,a=Math.min(1,(3.2-age)*2);if(a<=0)return false;
 const r=Math.max(20,H*.034)*(1+.5*Math.max(0,1-(performance.now()-(c.fired||0))/220));cx.save();cx.globalAlpha=a;cx.translate(c.x,c.y);const lw=Math.max(3,H*.0052);cx.beginPath();cx.arc(0,0,r,0,7);for(let i=0;i<4;i++){const q=i*Math.PI/2;cx.moveTo(Math.cos(q)*r*.62,Math.sin(q)*r*.62);cx.lineTo(Math.cos(q)*r*1.36,Math.sin(q)*r*1.36)}cx.lineWidth=lw+4;cx.strokeStyle='rgba(4,8,16,.6)';cx.stroke();cx.lineWidth=lw;cx.strokeStyle=c.color;cx.stroke();
 if(c.hot){cx.globalAlpha=a*(.6+.4*Math.sin(performance.now()/70));cx.strokeStyle='#ffb13d';cx.beginPath();cx.arc(0,0,r*1.55,0,7);cx.stroke();cx.globalAlpha=a}
 const nm=(c.hot?T('{0} x2',c.name):c.name);cx.font=`700 ${Math.max(22,H*.032)}px ${hand(nm)}`;cx.textAlign='center';cx.lineJoin='round';cx.lineWidth=6;cx.strokeStyle='rgba(4,8,16,.75)';const ny=r*1.3+Math.max(20,H*.03);cx.strokeText(nm,0,ny);cx.fillStyle=c.color;cx.fillText(nm,0,ny);cx.restore();return true}
function practise(){const t=now();const had=G.T.map(T=>T.id).join();G.T=G.T.filter(T=>T.hit==null&&t<T.t+T.d);if(W/H<1.3)return;while(G.T.length<2){const o=[],T=Range.make(['red','green','bell'][Math.floor(R()*3)],t+R()*1.2,Math.random,o);T.d=9;T.x=G.T.length&&G.T[0].x<.24?.3+R()*.14:.05+R()*.13;T.L=.16+R()*.26;T.g=0;T.id=++serial;G.T.push(T)}if(had!==G.T.map(T=>T.id).join())api.changed?.()}
function frame(n){raf=0;const dt=Math.min(.05,(n-last)/1000);last=n;cx.setTransform(D,0,0,D,0,0);cx.clearRect(0,0,W,H);
 if(G){if(G.practice)practise();const t=now();
  for(const T of G.T)if(T.k==='snowman')Range.draw(cx,T,t,W,H,D);for(const T of G.T)if(T.k!=='snowman')Range.draw(cx,T,t,W,H,D);
  for(const T of G.T)if(T.k==='snowman'&&T.hp<T.full){const p=Range.at(T,t,W,H);if(p){const w=p.r*.8;cx.fillStyle='rgba(6,12,23,.7)';cx.fillRect(p.x-w/2,p.y-p.r*1.12,w,9);cx.fillStyle='#ffc477';cx.fillRect(p.x-w/2,p.y-p.r*1.12,w*T.hp/T.full,9)}}
  if(!G.practice)lights(t)}
 for(let i=shards.length;i--;){const s=shards[i];s.t+=dt;if(s.t>s.life){shards.splice(i,1);continue}s.vy+=1150*dt;s.x+=s.vx*dt;s.y+=s.vy*dt;s.a+=s.s*dt;cx.save();cx.globalAlpha=Math.min(1,(s.life-s.t)*3);cx.translate(s.x,s.y);cx.rotate(s.a);cx.drawImage(s.c,-s.w/2,-s.cy*s.h,s.w,s.h);cx.restore()}
 for(const[id,c]of cross)if(!crosshair(c,dt))cross.delete(id);
 if(G||shards.length||cross.size)raf=requestAnimationFrame(frame)}
const api={
 // the practice targets in the lobby, for the phones
 get lobby(){return G?.practice?G.T.filter(T=>T.hit==null):[]},
 start(o){G={T:Range.plan(o.seed,o.i,o.n,o.lv),t0:performance.now()+Range.LEAD*1000,...o};shards.length=0;wake()},
 practice(yes){if(yes){if(!G){G={practice:true,T:[],t0:performance.now()};wake()}}else if(G?.practice){G=null;wake()}},
 stop(){if(G&&!G.practice)G=null;wake()},
 get on(){return!!G&&!G.practice},get live(){return!!G&&!G.practice&&now()>=0&&now()<=Range.LEN+.5},get time(){return now()},
 get gone(){return G?G.T.filter(T=>T.hit!=null).map(T=>T.id):[]},
 aim(id,x,y,color,name,hot){let c=cross.get(id);if(!c)cross.set(id,c={x,y});Object.assign(c,{tx:x,ty:y,color,name,hot,t:performance.now()});wake()},
 fired(id){const c=cross.get(id);if(c)c.fired=c.t=performance.now()},
 // what did this throw hit? Returns the kind and its points, or null
 // (when is the moment to judge by: a phone without a direct line aims at what it saw, not at what is there now)
 hit(x,y,when){if(!G)return null;const n0=now(),t=when??n0;let b=null,q=1,body=null;for(const T of G.T){const m=Range.miss(T,x,y,t,W,H);if(m===-1)body=T;else if(m<q){q=m;b=T}}if(!b)return body?{k:'body',n:0,x,y}:null;const p=Range.at(b,n0,W,H)||Range.at(b,t,W,H);let n=Range.POINTS[b.k],ko=false;
  if(b.k==='snowman'){b.shk=t;b.hp--;if(b.hp>0)return{k:b.k,n,x,y,id:-1};n=Range.KO;ko=true}
  b.hit=t;burst(b,p);return{k:b.k,n,ko,x:p.x,y:p.y,id:b.id}}};return api})();
