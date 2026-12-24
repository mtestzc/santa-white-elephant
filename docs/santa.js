// A living Santa. Two photos are cut into parts and moved by joints, live, with WebGL:
// back to front it draws his body, the card, the raised forearm, the near arm and the front of the sack.
const Santa=(()=>{
const cv=document.getElementById('puppet'),off={ok:false,ready:Promise.resolve(false),rest(){},dig(){},pull:()=>Promise.resolve(),thud(){},hit(){},laugh(){},where:()=>[0,0]};
if(!cv||matchMedia('(prefers-reduced-motion: reduce)').matches)return off;
const gl=cv.getContext('webgl',{alpha:false,antialias:false,preserveDrawingBuffer:false});if(!gl)return off;
const W=1920,H=1080,PI=Math.PI,mix=(a,b,t)=>a+(b-a)*t,cl=t=>t<0?0:t>1?1:t,sm=(a,b,t)=>{t=cl((t-a)/(b-a));return t*t*(3-2*t)};
const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));return o};
let prog,blit,vb,qb,fbo,fbt,tex={},ib={};
const VS='attribute vec2 p;attribute vec4 uv;attribute vec2 k;varying vec4 v;varying vec2 q;void main(){v=uv;q=k;gl_Position=vec4(p.x/960.-1.,1.-p.y/540.,0.,1.);}';
const FS=`precision highp float;varying vec4 v;varying vec2 q;uniform sampler2D A,B,M;uniform int mode;uniform float lid,lid1,al;
vec2 fold(vec2 a){return 1.-abs(1.-abs(a));}
float part(vec2 a,vec2 b,vec3 w){a=clamp(fold(a),.001,.999);b=clamp(fold(b),.001,.999);return mix(dot(texture2D(M,vec2(a.x,a.y*.5)).rgb,w),dot(texture2D(M,vec2(b.x,.5+b.y*.5)).rgb,w),q.x);}
void main(){vec4 c;
 if(mode==3){c=texture2D(A,v.xy);c.a*=al;}
 else if(mode==4){c=vec4(texture2D(A,v.xy).rgb,1.);vec2 e=min(v.xy,1.-v.xy)*vec2(370.,243.);c.a=al*smoothstep(0.,1.6,min(e.x,e.y));}
 else{vec2 a=fold(v.xy),b=fold(v.zw);if(lid1>0.){vec2 l=(a-vec2(.3585,.2535))*vec2(1920.,1080.)/vec2(30.,13.),r=(a-vec2(.4065,.2665))*vec2(1920.,1080.)/vec2(26.,12.);a.y-=lid1*.0145*(exp(-dot(l,l))+exp(-dot(r,r)));}if(lid>0.){vec2 l=(b-vec2(.3395,.2065))*vec2(1920.,1080.)/vec2(33.,15.),r=(b-vec2(.399,.2375))*vec2(1920.,1080.)/vec2(31.,14.);b.y-=lid*.0205*(exp(-dot(l,l))+exp(-dot(r,r)));}
  c=vec4(mix(texture2D(A,a).rgb,texture2D(B,b).rgb,q.x),1.);
  if(mode==1)c.a=smoothstep(.12,.88,part(v.xy,v.zw,vec3(0.,1.,0.)));if(mode==2)c.a=smoothstep(.15,.85,part(v.xy,v.zw,vec3(1.,0.,0.)));}
 c.rgb*=1.+q.y;gl_FragColor=vec4(c.rgb*c.a,c.a);}`;
function init(){const link=(v,f)=>{const p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,v));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,f));gl.bindAttribLocation(p,0,'p');gl.bindAttribLocation(p,1,'uv');gl.bindAttribLocation(p,2,'k');gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));return p};
 prog=link(VS,FS);blit=link('attribute vec2 p;varying vec2 u;void main(){u=p*.5+.5;gl_Position=vec4(p,0.,1.);}','precision mediump float;varying vec2 u;uniform sampler2D A;uniform float al;void main(){gl_FragColor=vec4(texture2D(A,u).rgb*al,al);}');
 for(const n of['A','B','M','mode','lid','lid1','al'])prog[n]=gl.getUniformLocation(prog,n);blit.al=gl.getUniformLocation(blit,'al');
 vb=gl.createBuffer();qb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,qb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
 fbt=gl.createTexture();fbo=gl.createFramebuffer();gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA)}
const upload=(n,img)=>{const t=tex[n]??=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v)};
const grid=(nx,ny)=>{const o=[];for(let y=0;y<ny;y++)for(let x=0;x<nx;x++){const a=y*(nx+1)+x,b=a+nx+1;o.push(a,a+1,b,b,a+1,b+1)}return new Uint16Array(o)};
const layer=(name,nx,ny)=>{const b=gl.createBuffer(),d=grid(nx,ny);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,b);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,d,gl.STATIC_DRAW);ib[name]={b,n:d.length,v:new Float32Array((nx+1)*(ny+1)*8),nx,ny}};
let cardImg,ctx2,cardC;
function write(text){ctx2.globalCompositeOperation='source-over';ctx2.drawImage(cardImg,0,0,760,500);if(text){const L=text.split('\n');let s=230;const f=()=>ctx2.font=`700 ${s}px Caveat,"Segoe Print",cursive`;f();while(s>40&&Math.max(...L.map(l=>ctx2.measureText(l).width))>560){s-=4;f()}s=Math.min(s,L.length>1?150:230);f();
 ctx2.globalCompositeOperation='multiply';ctx2.fillStyle='#4a1512';ctx2.textAlign='center';ctx2.textBaseline='middle';L.forEach((l,i)=>ctx2.fillText(l,338,262+(i-(L.length-1)/2)*s*.92));ctx2.globalCompositeOperation='source-over'}upload('card',cardC)}

// ---------- the performance ----------
const LEAD=.34,LIFT=.98,E0=[1046,676],E1=[1240,700],HIP=[600,1040],NECK=[612,470],GRIP=[1418,345],CARD=[[1068,162],[1434,137],[1445,379],[1082,401]];
let mode='rest',t0=0,digAt=0,hits=[],kicks=[],laughAt=-9,now=0;
const lift=u=>{if(u<=0)return 0;if(u<1){const e=u*u*u*(u*(u*6-15)+10);return mix(e,1-(1-u)**3,.35*u)}const d=(u-1)*LIFT;return 1+.05*Math.exp(-5.5*d)*Math.sin(11*d)};
function pose(T){const t=T-t0,P={},d=T-digAt;
 const digging=mode==='dig'?sm(0,.45,t):mode==='pull'?1-sm(0,.24,t):0,w=2*PI*1.18,a=d*w,vary=.78+.22*Math.sin(d*2.3+1);
 const pn=(.5-.5*Math.cos(a))*vary,pf=(.5-.5*Math.cos(a+2.5))*vary;
 // just before the pull he reaches in as far as he can
 const deep=mode==='pull'?sm(.02,.24,t)*(1-sm(LEAD,LEAD+.22,t)):0,u=mode==='pull'?(t-LEAD)/LIFT:mode==='hold'?9:-1;
 P.p=lift(u);P.v=(lift(u+.03)-lift(u-.03))/.06;P.raised=u>0;
 P.near=[digging*(78*pn-6)+44*deep,digging*(40*pn-8+10*Math.sin(a*.5))+16*deep];P.far=[digging*(66*pf-4)+74*deep,digging*(58*pf-12)+54*deep];
 const br=Math.sin(T*1.7),slow=Math.sin(T*.63)*.6+Math.sin(T*.37+2)*.4;P.br=br;
 P.lean=.0016*slow+digging*(.012+.03*(pn+pf)*.5+.006*Math.sin(a*.5))+deep*.042-.011*Math.sin(PI*cl(u*.8));
 P.head=.007*Math.sin(T*.9)+digging*(.034*Math.sin(a*.5+.6)+.02*Math.sin(a))+deep*.035-.03*P.v*.12;P.nod=digging*7*Math.sin(a+.7)+deep*9;
 P.pom=.02*Math.sin(T*1.3)+digging*.13*Math.sin(a-.9)+.16*Math.sin(cl(u)*PI*2)*(u<1?1:0)+(u>1?.12*Math.exp(-2.6*(u-1))*Math.sin(9*(u-1)):0);
 P.mb=u>8?1:sm(.02,.98,u);P.mh=u>8?1:sm(.16,1.2,u);P.ms=u>8?1:sm(.04,.7,u);
 P.swing=u>8?0:(1-sm(.3,1.02,u));P.card=u>8?0:u>1?.07*Math.exp(-3.2*(u-1))*Math.sin(10*(u-1)):0;P.sway=u>1?.008*Math.sin(T*1.15)+.005*Math.sin(T*2.1):0;
 // laughing shakes his belly and shoulders, a snowball knocks him back
 const l=T-laughAt,ha=l>0&&l<1.7?Math.sin(PI*cl(l/1.7))**.6:0,hb=Math.abs(Math.sin(l*2*PI*1.47));P.ha=ha*hb;P.lean-=ha*.012;P.head-=ha*(.02+.014*hb);P.nod-=ha*(5+7*hb);P.pom+=ha*.09*Math.sin(l*9.2);
 P.kick=0;P.wince=0;for(const k of kicks){const d2=T-k.t;if(d2<0||d2>1.4)continue;const e=Math.exp(-4.2*d2)*Math.cos(d2*11)*sm(0,.05,d2);P.head+=k.p*.125*k.d*e;P.nod+=k.p*-13*e*(k.d<0?.6:1);P.lean+=k.p*.016*k.d*e;P.pom+=k.p*.42*k.d*Math.exp(-2.6*d2)*Math.sin(d2*12);P.wince=Math.max(P.wince,k.p>.8?sm(0,.06,d2)*(1-sm(.42,.62,d2)):0)}
 // blinking, once he looks up
 const q=(T+.6)%3.9;P.lid=P.mh>.98?Math.max(P.wince,ha>.4?.62:0,sm(0,.07,q)*(1-sm(.1,.22,q))):0;P.lid1=P.mh<.02?Math.max(P.wince,sm(0,.07,q)*(1-sm(.1,.22,q))):0;
 // what pushes the sack around from inside: x, y, size, strength
 P.b=[[1330+70*Math.sin(a*.5)+P.near[0]*.6,880+34*Math.cos(a*.7),150,digging*52*pn+deep*22],[1520+90*Math.sin(a*.35+1),800+40*Math.sin(a*.8),165,digging*56*pf+deep*44],[1400,690-60*sm(0,.5,u),120,34*sm(0,.12,u)*(1-sm(.32,.62,u))]];
 for(const h of hits){const k=T-h.t;if(k<.7&&k>0)P.b.push([h.x,h.y,130,-26*Math.sin(k*9)*Math.exp(-5*k)])}
 P.flap=[digging*(9*pf-3)+deep*12,-digging*(10*pf)-deep*4-24*Math.sin(PI*cl(u/.55))];return P}
// breathing and leaning, shared by everything attached to his body
function torso(x,y,w,P,o){const k=(HIP[1]-y)/700,c=P.lean*w,b=P.br+P.ha*3.4;o[0]=x+(HIP[1]-y)*c+(x-590)*.0042*b*w;o[1]=y+(x-HIP[0])*c*.55-3.2*b*w*cl(k*1.3)}
const o=[0,0];
function body(P){const g=RIG.body,L=ib.body.v,n=g.a.length/2;for(let i=0;i<n;i++){const ax=g.a[i*2]/4,ay=g.a[i*2+1]/4,bx=g.b[i*2]/4,by=g.b[i*2+1]/4,k=i*6,wb=g.w[k]/255,wh=g.w[k+1]/255,wp=g.w[k+2]/255,wn=g.w[k+3]/255,wf=g.w[k+4]/255,hm=g.w[k+5]/255,m=mix(P.mb,P.mh,hm);
  let x=mix(ax,bx,m)+wn*P.near[0]+wf*P.far[0],y=mix(ay,by,m)+wn*P.near[1]+wf*P.far[1];
  if(wp){const c=P.pom*wp;x+=-(y-318)*c;y+=(x-362)*c}
  if(wh){const c=P.head*wh;const dx=x-NECK[0],dy=y-NECK[1];x+=-dy*c;y+=dx*c+P.nod*wh}
  torso(x,y,wb,P,o);const j=i*8;L[j]=o[0];L[j+1]=o[1];L[j+2]=ax/W;L[j+3]=ay/H;L[j+4]=bx/W;L[j+5]=by/H;L[j+6]=sm(.26-.2*wf,.74-.42*wf,m);L[j+7]=0}}
function sack(P){const g=RIG.sack,L=ib.sack.v,n=g.a.length/2;for(let i=0;i<n;i++){const ax=g.a[i*2]/4,ay=g.a[i*2+1]/4,bx=g.b[i*2]/4,by=g.b[i*2+1]/4,X=mix(ax,bx,P.ms),Y=mix(ay,by,P.ms);let x=X,y=Y,s=0;
  for(const[cx,cy,r,a]of P.b){if(!a)continue;const dx=(X-cx)/r,dy=(Y-cy)/r,e=a*Math.exp(-(dx*dx+dy*dy)*.7);x+=dx*e;y+=dy*e-e*.45;s+=-(dx*.55+dy*.83)*e*.0125}
  const fx=(X-1385)/125,fy=(Y-650)/95,f=Math.exp(-(fx*fx+fy*fy));x+=P.flap[0]*f;y+=P.flap[1]*f;const pin=sm(1080,960,Y);x=mix(X,x,pin);y=mix(Y,y,pin);
  const j=i*8;L[j]=x;L[j+1]=y;L[j+2]=ax/W;L[j+3]=ay/H;L[j+4]=bx/W;L[j+5]=by/H;L[j+6]=sm(.2,.7,P.ms);L[j+7]=Math.max(-.3,Math.min(.3,s))}}
// forearm: shoulder carries the elbow, the elbow turns the forearm, the wrist lags behind
function joint(P){const p=P.p,e=[mix(E0[0],E1[0],p)+P.far[0]*(1-cl(p))*.6,mix(E0[1],E1[1],p)+P.far[1]*(1-cl(p))*.6+34*Math.sin(PI*cl(p))],th=(1-p)*1.12+P.sway,s=mix(.74,1,cl(p)),lag=Math.max(-.5,Math.min(.5,P.v*.17));
 const c=Math.cos(th),n=Math.sin(th);return(x,y,f)=>{let dx=x-E1[0],dy=y-E1[1];if(f){const wx=1372-E1[0],wy=520-E1[1],b=lag*f,c2=Math.cos(b),s2=Math.sin(b),rx=dx-wx,ry=dy-wy;dx=wx+rx*c2-ry*s2;dy=wy+rx*s2+ry*c2}
  torso(e[0]+s*(dx*c-dy*n),e[1]+s*(dx*n+dy*c),.8,P,o);return o}}
function arm(P,J){const l=ib.arm,L=l.v;let j=0;for(let y=0;y<=l.ny;y++)for(let x=0;x<=l.nx;x++,j+=8){const u=x/l.nx,v=y/l.ny,px=1150+420*u,py=250+580*v,r=J(px,py,sm(560,455,py+(1400-px)*.25));L[j]=r[0];L[j+1]=r[1];L[j+2]=u;L[j+3]=v;L[j+7]=-.16*(1-cl(P.p))}}
function card(P,J){const l=ib.card,L=l.v,a=-3.5*P.swing+P.card-P.v*.03,c=Math.cos(a),n=Math.sin(a),fold=1-.42*Math.sin(PI*cl(P.swing*1.02)),bend=(P.v*.075+P.card*.5);let j=0;
 for(let y=0;y<=l.ny;y++)for(let x=0;x<=l.nx;x++,j+=8){const u=x/l.nx,v=y/l.ny,tx=mix(CARD[0][0],CARD[1][0],u),ty=mix(CARD[0][1],CARD[1][1],u),bx=mix(CARD[3][0],CARD[2][0],u),by=mix(CARD[3][1],CARD[2][1],u);let dx=mix(tx,bx,v)-GRIP[0],dy=(mix(ty,by,v)-GRIP[1])*fold;const q=dx/350;dy+=bend*150*q*q;
  const r=J(GRIP[0]+dx*c-dy*n,GRIP[1]+dx*n+dy*c,1);L[j]=r[0];L[j+1]=r[1];L[j+2]=u;L[j+3]=v;L[j+7]=-.3*(1-fold)+bend*.5*q}}
function draw(name,m,A,B,P,al=1){const l=ib[name];gl.bufferData(gl.ARRAY_BUFFER,l.v,gl.DYNAMIC_DRAW);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,l.b);gl.uniform1i(prog.mode,m);gl.uniform1f(prog.al,al);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tex[A]);if(B){gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,tex[B])}gl.drawElements(gl.TRIANGLES,l.n,gl.UNSIGNED_SHORT,0)}
function scene(T){const P=pose(T);gl.useProgram(prog);gl.bindBuffer(gl.ARRAY_BUFFER,vb);for(const[i,n,f]of[[0,2,0],[1,4,8],[2,2,24]]){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,32,f)}
 gl.uniform1i(prog.A,0);gl.uniform1i(prog.B,1);gl.uniform1i(prog.M,2);gl.uniform1f(prog.lid,P.lid);gl.uniform1f(prog.lid1,P.lid1);gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,tex.parts);
 body(P);draw('body',0,'one','two',P);
 if(P.raised){const J=joint(P),al=mode==='hold'?1:sm(0,.12,(T-t0-LEAD)/LIFT);card(P,J);draw('card',4,'card',null,P,al);arm(P,J);draw('arm',3,'arm',null,P,al)}
 gl.bufferData;const keep=ib.body.v;draw('body',1,'one','two',P);sack(P);draw('sack',2,'one','two',P);return P}
let cw=0,ch=0;
function size(){const r=cv.clientWidth*Math.min(2,devicePixelRatio||1),w=Math.max(640,Math.min(1920,Math.round(r)));if(w===cw)return;cw=w;ch=Math.round(w*9/16);cv.width=cw;cv.height=ch;gl.bindTexture(gl.TEXTURE_2D,fbt);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,cw,ch,0,gl.RGBA,gl.UNSIGNED_BYTE,null);for(const k of[gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,k,gl.LINEAR);for(const k of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE);gl.bindFramebuffer(gl.FRAMEBUFFER,fbo);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,fbt,0)}
let slow=0;
function render(T){size();const t=T-t0,fast=mode==='pull'&&t>LEAD-.1&&t<LEAD+LIFT+.25,K=slow>12?1:fast?7:mode==='dig'?2:1,shut=fast?.0115:.009;gl.viewport(0,0,cw,ch);
 for(let i=0;i<K;i++){gl.bindFramebuffer(gl.FRAMEBUFFER,fbo);scene(T-shut*(K>1?i/(K-1)-.5:0));gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.useProgram(blit);gl.bindBuffer(gl.ARRAY_BUFFER,qb);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);gl.disableVertexAttribArray(1);gl.disableVertexAttribArray(2);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,fbt);gl.uniform1f(blit.al,1/(i+1));gl.drawArrays(gl.TRIANGLES,0,3)}}
let last=0,done=null,manual=false;
function loop(ms){requestAnimationFrame(loop);if(manual)return;const dt=Math.min(.25,(ms-last)/1000);last=ms;if(document.body.dataset.view==='board'||!api.ok)return;now+=dt;if(dt>.03&&mode!=='rest')slow++;else slow=Math.max(0,slow-.2);
 if(mode==='pull'&&now-t0>LEAD+LIFT*1.02&&done){const d=done;done=null;d()}if(mode==='pull'&&now-t0>LEAD+LIFT*9)mode='hold';render(now)}
const load=src=>new Promise((ok,bad)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>bad(Error(src));i.src=src});
const api={ok:false,ready:null,LEAD,LIFT,
 rest(){if(mode==='rest')return;mode='rest';t0=now;done=null},
 dig(){mode='dig';t0=digAt=now},
 pull(text){write(text);return new Promise(r=>{if(mode!=='dig')digAt=now-9;mode='pull';t0=now;done=r})},
 // a point of the photo in screen pixels, and back
 where(x,y){const r=cv.getBoundingClientRect();return[r.left+x/W*r.width,r.top+y/H*r.height]},
 thud(sx,sy){const r=cv.getBoundingClientRect(),x=Math.max(1250,Math.min(1800,(sx-r.left)/r.width*W)),y=Math.max(720,Math.min(980,(sy-r.top)/r.height*H));hits.push({t:now,x,y});if(hits.length>5)hits.shift()},
 hit(p=1,d=1){kicks.push({t:now,p,d});if(kicks.length>5)kicks.shift()},laugh(){laughAt=now},
 at(m,t,text,dug=2.4){manual=true;if(text!=null)write(text);mode=m;now=100;t0=now-t;digAt=m==='dig'?t0:t0-dug;render(now);gl.finish()},
 test(k){manual=true;now=200;t0=now-(k.m==='hold'?3:1);mode=k.m;kicks=k.hit!=null?[{t:now-k.hit,p:1,d:1}]:[];laughAt=k.laugh!=null?now-k.laugh:-9;render(now);gl.finish()}};
api.ready=(async()=>{try{init();const[one,two,parts,armI,c]=await Promise.all(['santa1.jpg','santa2b.jpg','parts.png','arm.webp','card.jpg'].map(load));upload('one',one);upload('two',two);upload('parts',parts);upload('arm',armI);cardImg=c;cardC=document.createElement('canvas');cardC.width=760;cardC.height=500;ctx2=cardC.getContext('2d');
 layer('body',RIG.body.nx,RIG.body.ny);layer('sack',RIG.sack.nx,RIG.sack.ny);layer('arm',10,14);layer('card',14,4);await document.fonts?.load('700 100px Caveat').catch(()=>{});write('');api.ok=true;now=1;render(now);document.getElementById('world').classList.add('live');return true}catch(e){console.warn('Santa falls back to still photos',e);return false}})();
cv.addEventListener('webglcontextlost',()=>{api.ok=false;document.getElementById('world').classList.remove('live')});
requestAnimationFrame(loop);return api})();
