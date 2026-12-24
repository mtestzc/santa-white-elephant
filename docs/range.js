// The targets of the snowball round. The TV and the phones both load this file: the same seed gives the same
// targets at the same moment, so a phone without a direct line can still draw what is on the TV.
const Range=(()=>{
const LEN=20,LEAD=5,FLY=.34; // seconds of play, and of getting ready before it
const POINTS={red:3,green:3,ginger:4,bell:5,star:10,coal:-5,snowman:3},KO=10;
const ROUNDS=[
 {t:'Warm up',s:'Hit the ornaments and the bells.',mix:'red green red green bell ginger',show:['red','bell','ginger','star']},
 {t:'Gingerbread run',s:'They turn around when you least expect it.',mix:'ginger ginger ginger ginger ginger red bell',show:['ginger','red','bell','star']},
 {t:'Snowman attack',s:'Only his head counts, and he ducks. The last hit wins 10.',mix:'red green bell ginger',man:1,show:['snowman','red','bell','star']},
 {t:'Naughty list',s:'Whatever you do, don’t hit the coal.',mix:'coal coal red green bell coal ginger',show:['coal','red','bell','star']},
 {t:'Star shower',s:'Every star is worth 10. Aim ahead of them.',mix:'star star red star green',show:['star','red','green','bell']},
 {t:'Everything at once',s:'Good luck with that.',mix:'red green bell ginger star coal ginger',man:1,show:['snowman','star','bell','coal']}];
// where the thing sits inside its picture: r = radius, cy = middle, top = where the string ties on
const PIC={red:{r:.4,cy:.548,top:.03},green:{r:.4,cy:.548,top:.03},bell:{r:.35,cy:.57,top:.13},coal:{r:.41,cy:.5,top:.24},star:{r:.42,cy:.5},ginger:{r:.44,cy:.5},snowman:{r:.5,cy:.5}};
const SIZE={red:.047,green:.047,bell:.042,coal:.05,star:.041,ginger:.066,snowman:.31};
const img={};function load(){for(const k in PIC){const m=img[k]=new Image();m.src='t-'+k+'.webp'}return img}
const rng=a=>()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
// v is the speed: it goes up a little every round
function make(k,t,R,out,v=1){const T={k,t,id:out.length};
 if(k==='ginger'){T.d=(3.7+R()*1.3)/v;T.dir=R()<.5?1:-1;T.y=.7+R()*.09;T.w=10+R()*3;if(R()<.45)T.far=.35+R()*.5}
 else if(k==='star'){T.d=(2.2+R()*.7)/v;T.dir=R()<.5?1:-1;T.y=.16+R()*.24;T.c=.2+R()*.3;T.b=.012+R()*.025}
 else if(k==='snowman'){T.d=6;T.w=(2+R())*v}
 else{T.d=4+R()*1.6;T.L=.2+.38*R();T.A=.22+.26*R();T.w=(1.6+R()*.9)*v;T.u=.02+R()*.06;T.q=(1.6+R()*1.4)*v;T.ph=R()*6.3;T.g=(R()-.5)*.02;let best=-1;
  for(let i=0;i<7;i++){const x=.06+.88*R();let near=1;for(const o of out)if(o.x!=null&&o.t<t+T.d&&o.t+o.d>t)near=Math.min(near,Math.abs(o.x-x));if(near>best){best=near;T.x=x}}}
 out.push(T);return T}
function plan(seed,i,n,lv=0){const v=Math.min(1.35,1+lv*.05),R=rng(seed),r=ROUNDS[i%ROUNDS.length],mix=r.mix.split(' '),out=[],rate=Math.min(2.5,1.1+n*.11);let bag=[];
 const next=()=>{if(!bag.length)bag=mix.slice();return bag.splice(Math.floor(R()*bag.length),1)[0]};
 for(let t=.05;t<LEN-1.6;t+=(t<1?.45:1)*(.6+R()*.8)/rate)make(next(),t,R,out,v);
 if(r.man)for(const[t,x]of[[1,.62],[7.6,.34],[14,.74]]){const m=make('snowman',t,R,out,v);m.at=x;m.hp=m.full=Math.min(12,2+n)}
 for(let k=0;k<4;k++)make('star',LEN-5.4+k*1.1,R,out,v); // the last seconds always rain stars
 return out}
const back=k=>1+2.2*(k-1)**3+1.2*(k-1)**2;
// position in pixels, or null when it isn't on screen
function at(T,t,W,H){const a=t-T.t;if(a<0||a>T.d||T.hit!=null)return null;const u=Math.min(1,W/H/1.25)*H,r=SIZE[T.k]*u,k=a/T.d;
 if(T.k==='ginger'){const m=T.far?(k<.5?k*2:2-k*2)*T.far:k,s=T.dir>0?m:1-m;return{x:(-.08+1.16*s)*W,y:T.y*H-Math.abs(Math.sin(a*T.w*.5))*.075*u,a:Math.sin(a*T.w*.5)*.17+T.dir*.07,r}}
 if(T.k==='star'){const s=T.dir>0?k:1-k;return{x:(-.08+1.16*s)*W,y:(T.y+T.c*(k-.35)**2*1.6+T.b*Math.sin(a*8))*H,a:a*3*T.dir,r}}
 if(T.k==='snowman'){const p=a<.7?back(a/.7):T.d-a<.5?(T.d-a)/.5:1,sh=T.shk!=null?Math.max(0,1-(t-T.shk)/.35):0;const duck=Math.max(0,Math.sin(a*T.w-1.2))**2*.85;return{x:T.at*W+Math.sin(a*T.w*.6)*.07*u+Math.sin(t*70)*sh*.012*u,y:H*.94-r*.98*p+(1-p)*r*1.3+duck*r,a:Math.sin(a*T.w)*.045+Math.sin(t*50)*sh*.03,r}}
 const p=a<.75?back(a/.75):T.d-a<.45?((T.d-a)/.45)**.6:1,L=(-.16+(T.L*(1+T.u/T.L*Math.sin(T.q*a))+.16)*p)*Math.min(H,W*1.1),q=T.A*Math.sin(T.w*a+T.ph),px=(T.x+T.g*a)*W,py=-.015*H;
 return{x:px+Math.sin(q)*L,y:py+Math.cos(q)*L,a:-q,r,px,py}}
const cache=new Map();
function sprite(k,z,D){const px=Math.max(8,Math.round(z*D/6)*6),key=k+px;let c=cache.get(key);if(c)return c;const m=img[k];if(!m?.complete||!m.naturalWidth)return null;c=document.createElement('canvas');c.width=px;c.height=Math.round(px*m.naturalHeight/m.naturalWidth);const g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(m,0,0,c.width,c.height);if(cache.size>40)cache.clear();cache.set(key,c);return c}
const box=(k,r)=>{const m=img[k],h=k==='snowman'?r*2:0,ra=m?.naturalWidth?m.naturalHeight/m.naturalWidth:1;return k==='snowman'?[h/ra,h]:[r/PIC[k].r,r/PIC[k].r*ra]};
function draw(c,T,t,W,H,D=1){const p=at(T,t,W,H);if(!p)return;const P=PIC[T.k],[w,h]=box(T.k,p.r),s=sprite(T.k,w,D);if(!s)return;
 if(T.k==='star'){c.save();c.globalCompositeOperation='lighter';const g=c.createLinearGradient(p.x,p.y,p.x-T.dir*p.r*7,p.y-p.r*1.2);g.addColorStop(0,'rgba(255,205,120,.55)');g.addColorStop(1,'rgba(255,190,90,0)');c.fillStyle=g;c.beginPath();c.moveTo(p.x,p.y-p.r*.6);c.lineTo(p.x-T.dir*p.r*7,p.y-p.r*1.2);c.lineTo(p.x,p.y+p.r*.6);c.fill();const o=c.createRadialGradient(p.x,p.y,0,p.x,p.y,p.r*2.1);o.addColorStop(0,'rgba(255,214,140,.55)');o.addColorStop(1,'rgba(255,190,90,0)');c.fillStyle=o;c.fillRect(p.x-p.r*2.2,p.y-p.r*2.2,p.r*4.4,p.r*4.4);c.restore()}
 c.save();c.translate(p.x,p.y);c.rotate(p.a);
 if(p.px!=null){const L=Math.hypot(p.x-p.px,p.y-p.py),y=(P.top-P.cy)*h;c.lineCap='butt';c.lineWidth=Math.max(1.5,p.r*.06);c.strokeStyle='#7d0f19';c.beginPath();c.moveTo(0,-L);c.lineTo(0,y);c.stroke();c.lineWidth*=.35;c.strokeStyle='rgba(255,150,140,.28)';c.stroke()}
 c.drawImage(s,-w/2,-P.cy*h,w,h);c.restore()}
// how close a throw came: below 1 is a hit, -1 is the snowman's body, which stops the ball but is worth nothing
function miss(T,x,y,t,W,H){const p=at(T,t,W,H);if(!p)return 9;if(T.k==='snowman'){if(Math.hypot((x-p.x)/(p.r*.3),(y-p.y+p.r*.56)/(p.r*.36))<1)return .5;return Math.hypot((x-p.x)/(p.r*.5),(y-p.y-p.r*.36)/(p.r*.66))<1?-1:9}
 return Math.hypot(x-p.x,y-p.y)/(p.r*1.1+H*.005)}
return{LEN,LEAD,FLY,POINTS,KO,ROUNDS,load,plan,make,rng,at,draw,miss,sprite,box,img,PIC}})();
