{
const $=i=>document.getElementById(i),KEY='santa-white-elephant',sleep=ms=>new Promise(r=>setTimeout(r,FX.still()?0:ms));
const fresh=()=>({phase:'lobby',view:'stage',players:[],drawn:[],gifts:[],cur:null,block:null,thefts:{},hist:[],open:true,back:true,final:true,balls:true,sound:true,room:null,code:null,score:{},guess:{},right:{},votes:{}});
// phases: lobby, draw (Santa picks a name), turn (open or steal), final (first player's swap), done
let S=fresh(),busy=false,api=false,unwrapping=null;
try{const o=JSON.parse(localStorage.getItem(KEY));if(o&&Array.isArray(o.players))S={...S,...o}}catch{}
{const used=new Set(S.gifts.map(g=>g.slot));for(const g of S.gifts){if(g.slot==null){let i=0;while(used.has(i))i++;g.slot=i;used.add(i)}g.past??=[]}}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}};
const uid=()=>crypto.randomUUID?.()||String(Math.random()).slice(2);
const name=id=>S.players.find(p=>p.id===id)?.name||'';
const waiting=()=>S.players.filter(p=>!S.drawn.includes(p.id));
const rand=n=>{const a=new Uint32Array(1),m=2**32-2**32%n;do crypto.getRandomValues(a);while(a[0]>=m);return a[0]%n};
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const text=(id,x)=>{const e=$(id);if(e.textContent!==x)e.textContent=x};
const plural=(n,w)=>n+' '+w+(n===1?'':'s');
const PART=['phase','drawn','gifts','cur','block','thefts'];
const mark=()=>{S.hist.push(JSON.stringify(Object.fromEntries(PART.map(k=>[k,S[k]]))));if(S.hist.length>80)S.hist.shift()};
const play=(e,c,ms)=>{e.classList.remove(c);void e.offsetWidth;e.classList.add(c);setTimeout(()=>e.classList.remove(c),ms)};
const mid=e=>{const r=e.getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]};

// ---------- rules ----------
function addPlayer(n,errId){n=n.trim().replace(/\s+/g,' ');const e=$(errId);
 if(!n){e.textContent='Type a name first.';return false}
 if(S.players.some(p=>p.name.toLowerCase()===n.toLowerCase())){e.textContent=n+' is already in the sack. Add a last initial.';return false}
 S.players.push({id:uid(),name:n});if(S.phase==='final'||S.phase==='done'){S.phase='draw';S.cur=null;S.view='board'}
 e.textContent='';render();return true}
const canSwap=g=>g.steals<3&&g.owner!==S.drawn[0];
const mustOpen=()=>S.open&&S.block!=null;
const canSteal=g=>!mustOpen()&&g.steals<3&&g.owner!==S.cur&&!(S.back&&S.block===g.id);
function nextStep(){S.cur=null;S.block=null;
 if(waiting().length)S.phase='draw';
 else if(S.final&&S.players.length>1&&S.gifts.some(canSwap)){S.phase='final';S.cur=S.drawn[0]}
 else S.phase='done'}

// ---------- screens ----------
let shown='';
function render(){save();
 const v=S.phase==='lobby'?'lobby':S.view==='board'?'board':S.phase==='done'?'finale':'draw',changed=v!==shown;
 document.body.dataset.view=v;shown=v;
 if(v==='lobby')lobby();else if(v==='board')board(changed);else stage(changed);
 $('undo').hidden=!S.hist.length;$('lateB').hidden=v==='lobby';$('rulesB').hidden=v!=='lobby';
 $('waves').style.display=S.sound?'':'none';$('mute').style.display=S.sound?'none':'';$('soundB').setAttribute('aria-pressed',S.sound);sync()}
const slips=new Map();
function fitSlips(){const b=$('slips'),n=Math.max(6,S.players.length),tall=b.clientHeight||240;b.style.setProperty('--fs',Math.round(Math.max(18,Math.min(26+innerWidth*.012,Math.sqrt(b.clientWidth*Math.max(200,innerWidth<=860?320:tall)/(n*13.5)))))+'px')}
function lobby(){const n=S.players.length;ranks();st.remove('dig','show');Santa.rest();
 text('cnt',n?plural(n,'name')+' in the sack':'The sack is empty');
 fitSlips();
 for(const[id,l]of slips)if(!S.players.some(p=>p.id===id)){l.remove();slips.delete(id)}
 S.players.forEach((p,i)=>{if(slips.has(p.id))return;const l=el('li'),b=el('button','',p.name),r=((i*47)%9-4)*.9;b.type='button';b.dir='auto';b.style.setProperty('--r',r+'deg');b.setAttribute('aria-label','Remove '+p.name);b.onclick=()=>kick(p);l.append(b);$('slips').append(l);slips.set(p.id,l);
  if(ready&&!FX.still()){const y=-l.getBoundingClientRect().bottom-40;l.animate([{transform:`translate(${rand(160)-80}px,${y}px) rotate(${rand(120)-60}deg)`,easing:'cubic-bezier(.5,0,.9,.6)'},{transform:`translate(${rand(30)-15}px,${y*.45}px) rotate(${rand(60)-30}deg)`,offset:.45,easing:'cubic-bezier(.3,0,.8,.5)'},{transform:'translateY(6px) scale(1.06,.9)',offset:.82},{transform:'none'}],{duration:850});setTimeout(()=>{const[x,y]=mid(l);if(Santa.ok)Santa.thud(x,y);else play($('world'),'thud',460);FX.paper();FX.powder(x,y,14)},690)}})}
const st=$('world').classList;
function big(t,small){const c=$('call');c.className=(t+(small||'')).length>26||t.length>12?'long':'';c.replaceChildren();c.setAttribute('aria-label',t+(small?' '+small:''));
 if(/^[\u0000-\u024f’]+$/.test(t))[...t].forEach((ch,i)=>{const s=el('i','',ch);s.style.setProperty('--i',i);c.append(s)});else c.append(t);
 if(small)c.append(el('small','',small))}
const say=t=>{const c=$('call');c.className=t.length>12?'long':'';c.removeAttribute('aria-label');c.textContent=t};
function ink(t){const e=$('ink');e.textContent=t;const n=Math.max(...t.split('\n').map(x=>x.length),4);e.style.whiteSpace='pre';e.style.fontSize=Math.min(6.4,33/n)+'cqw'}
function stage(changed){if(busy)return;const w=waiting().length;$('awards').replaceChildren();
 if(S.phase==='done'){finale(changed);return}
 if(S.phase==='turn'){S.view='board';render();return}
 st.remove('dig','show');Santa.rest();say(S.drawn.length?"Who's next?":'Who goes first?');leftText();$('left').hidden=false;$('pick').hidden=false;text('pick','Pick a name');$('pick').onclick=pick;if(changed)$('pick').focus({preventScroll:true})}
async function pick(){if(busy||S.phase!=='draw')return;const w=waiting();if(!w.length)return;const p=w[rand(w.length)];
 busy=true;$('pick').hidden=true;$('left').hidden=true;$('undo').hidden=true;const bets=S.guess;S.guess={};say('Digging through the sack');ink(p.name);
 FX.rustle();FX.drum();
 if(Santa.ok){Santa.dig();for(const t of[620,1050,1480,1900])setTimeout(()=>{if(busy)FX.slips(...Santa.where(1390,640),2)},t);await sleep(2450);const up=Santa.pull(p.name);setTimeout(()=>{FX.whoosh();const[x,y]=Santa.where(1390,640);FX.powder(x,y,24);FX.slips(x,y,5)},(Santa.LEAD+.3)*1000);await up}
 else{st.add('dig');await sleep(2500);FX.gust();await sleep(340);st.remove('dig');st.add('show');await sleep(820)}
 mark();S.drawn.push(p.id);S.cur=p.id;S.block=null;S.phase='turn';S.votes={};const knew=S.players.filter(q=>bets[q.id]===p.id);for(const q of knew)S.right[q.id]=(S.right[q.id]||0)+1;save();sync();
 FX.reveal();const c=$('santa').getBoundingClientRect();FX.confetti(c.left+c.width*.637,c.top+c.height*.2,110);
 big(p.name,S.drawn.length===1?'You go first!':"You're up!");if(knew.length){$('left').hidden=false;text('left',list(knew.map(q=>q.name))+' guessed it!')}setTimeout(()=>{Santa.laugh();FX.hoho()},450);await sleep(500);
 busy=false;$('undo').hidden=false;$('pick').hidden=false;text('pick','Go to the gifts');$('pick').onclick=()=>{S.view='board';render()};$('pick').focus({preventScroll:true})}
function finale(changed){const wish='Merry\nChristmas!';if(Santa.ok){if(changed){Santa.rest();setTimeout(()=>{if(shown==='finale')Santa.pull(wish)},500)}}else{ink(wish);st.remove('dig');st.add('show')}$('left').hidden=true;big('That’s a wrap!');
 const top=Math.max(0,...S.gifts.map(g=>g.steals)),th=Math.max(0,...Object.values(S.thefts)),A=(i,t,x)=>{const d=el('div','',t),b=el('b','',x);b.dir='auto';d.append(b);d.style.setProperty('--i',i);return d};
 if(top)$('awards').append(A(0,'Most wanted gift',S.gifts.filter(g=>g.steals===top).map(g=>g.name).join(', ')));const kings=Object.keys(S.thefts).filter(k=>S.thefts[k]===th);if(th&&kings.length<3)$('awards').append(A(1,'Biggest thief, '+plural(th,'steal'),kings.map(name).join(' and ')));
 const best=(o,min)=>{const m=Math.max(0,...Object.values(o));const k=Object.keys(o).filter(i=>o[i]===m&&name(i));return m>=min&&k.length&&k.length<4?[m,list(k.map(name))]:null},aim=best(S.score,1),know=best(S.right,1);
 if(aim)$('awards').append(A(2,'Best snowball aim, '+plural(aim[0],'point'),aim[1]));if(know)$('awards').append(A(3,'Best at guessing, '+know[0]+' right',know[1]));
 $('pick').hidden=false;text('pick','See who got what');$('pick').onclick=()=>{S.view='board';render()};
 if(changed){FX.gust();FX.finale();for(let i=0;i<7;i++)setTimeout(()=>document.body.dataset.view==='finale'&&FX.confetti(innerWidth*(.12+.76*Math.random()),innerHeight*(.35+.3*Math.random()),70),350+i*420);for(let i=0;i<6;i++)setTimeout(()=>document.body.dataset.view==='finale'&&FX.firework({}),2600+i*650);setTimeout(()=>{if(document.body.dataset.view==='finale'){Santa.laugh();FX.hoho()}},2300)}}

// ---------- shelves ----------
const slots=[];let shape='',dropped=false;
function giftEl(i){const k=(i+Math.floor(i/6)*2)%6+1,b=el('button','g'+(Math.floor(i/6)%2?' flip':''));b.type='button';for(const c of'abc'){const m=new Image();m.src=`gift${k}${c}.webp`;m.alt='';m.className=c;m.draggable=false;b.append(m)}return b}
function slot(i){const e=el('div','slot'),b=giftEl(i),t=el('div','tag'),p=el('div');t.append(p);t.hidden=true;e.style.setProperty('--r',((i*37)%7-3)*.8+'deg');e.style.setProperty('--n',i);e.style.setProperty('--t',((i*53)%50-25)+'deg');e.append(b,t);b.onclick=()=>choose(i);return{e,b,t,p,key:''}}
function layout(n){const box=$('shelves'),W=box.clientWidth-24,H=box.clientHeight-24;let best={cw:0,r:1};
 for(let r=1;r<=n;r++){const c=Math.ceil(n/r),cw=Math.min(W/c,H/(r*1.28),390);if(cw>best.cw)best={cw,r}}
 if(best.cw<128){const c=Math.max(2,Math.floor(W/170));best={cw:Math.min(W/c,210),r:Math.ceil(n/c)}}
 const cw=Math.floor(best.cw);box.style.setProperty('--cw',cw+'px');const s=n+':'+best.r;if(s===shape)return;shape=s;box.replaceChildren();
 let i=0;for(let r=0;r<best.r;r++){const row=el('div','row');row.style.setProperty('--off',-r*430+'px');for(let k=Math.floor(n/best.r)+(r<n%best.r?1:0);k--;)row.append(slots[i++].e);box.append(row)}}
function board(changed){poll();const n=Math.max(S.players.length,...S.gifts.map(g=>g.slot+1),1);while(slots.length<n)slots.push(slot(slots.length));
 const act=S.phase==='turn'||S.phase==='final',can=S.phase==='final'?canSwap:canSteal,c=name(S.cur),any=S.gifts.some(can);
 $('cta').replaceChildren();const cta=(t,f)=>{const b=el('button','btn',t);b.type='button';b.onclick=f;$('cta').append(b);if(changed||!document.activeElement||document.activeElement===document.body)b.focus({preventScroll:true})};
 if(S.phase==='turn'){const g=S.gifts.find(x=>x.id===S.block);
  if(mustOpen()){text('who',c+' opens a new gift');text('hint',`${name(g?.owner)} stole “${g?.name}”. Choose any wrapped gift.`)}
  else{text('who',c+"'s turn");text('hint',any?'Open a wrapped gift, or steal one that is already open.':'Choose any wrapped gift to open.')}}
 else if(S.phase==='final'){text('who',c+' gets one last swap');text('hint','Choose a gift to trade for yours.');cta('Keep my gift',keepMine)}
 else if(S.phase==='done'){text('who','Who got what');text('hint','Merry Christmas!');cta('Play again',askReset)}
 else{text('who',S.gifts.length?"Who's next?":'The gifts are waiting');text('hint',plural(waiting().length,'name')+' left in the sack.');cta('Ask Santa',()=>{if(busy)return;S.view='stage';render()})}
 layout(n);
 for(let i=0;i<n;i++){const o=slots[i],g=S.gifts.find(x=>x.slot===i),ok=act&&(g?can(g):S.phase==='turn'),b=o.b;
  b.classList.toggle('opened',!!g);b.dataset.s=g?g.steals:0;b.disabled=!ok;b.classList.toggle('can',ok);b.classList.toggle('dim',act&&!ok);
  b.setAttribute('aria-label',!g?'Open this wrapped gift':(S.phase==='final'?'Swap for ':'Steal ')+g.name+' from '+name(g.owner));
  const key=g?[g.name,g.owner,g.past.join(),g.steals].join('|'):'';if(key!==o.key){const had=o.key;o.key=key;o.t.hidden=!g;
   if(g){const own=el('p','own');own.dir='auto';for(const q of g.past)own.append(el('s','',name(q)));own.append(name(g.owner));const h=el('h3','',g.name);h.dir='auto';o.p.className=g.steals>2?'iced':'';o.p.replaceChildren(h,own);if(g.steals)o.p.append(el('p','note',g.steals>2?'Frozen and locked':g.steals===2?'One steal left':'Stolen once'));if(had||!changed)play(o.t,'swing',1350)}}}
 if(changed&&!dropped&&!S.gifts.length&&!FX.still()){dropped=true;for(let i=0;i<n;i++){play(slots[i].b,'land',900+i*70);setTimeout(FX.thump,430+i*70)}}}
addEventListener('resize',()=>{if(S.phase==='lobby')fitSlips();if(document.body.dataset.view==='board')layout(Math.max(S.players.length,...S.gifts.map(g=>g.slot+1),1))});
// wrapped gifts fidget now and then so people notice they can be chosen
setInterval(()=>{if(busy||unwrapping!=null||S.phase!=='turn'||document.body.dataset.view!=='board')return;const w=slots.filter(o=>!o.b.disabled&&!o.b.classList.contains('opened')&&o.e.isConnected);if(w.length)play(w[rand(w.length)].b,'nudge',720)},1700);
function keepMine(){if(busy||S.phase!=='final')return;mark();S.phase='done';S.cur=null;S.view='stage';render()}
function choose(i){if(busy||unwrapping!=null)return;const g=S.gifts.find(x=>x.slot===i);if(g)steal(g);else if(S.phase==='turn')unwrap(i)}
function ribbon(t,sub,cold,ms=2100){const r=$('shout');r.firstElementChild.textContent=t;r.lastElementChild.textContent=sub;r.classList.toggle('cold',!!cold);r.style.setProperty('--d',ms+'ms');r.classList.remove('on');void r.offsetWidth;r.classList.add('on');setTimeout(()=>r.classList.remove('on'),ms+50)}
async function steal(g){const swap=S.phase==='final';if(!(swap?canSwap(g):canSteal(g)))return;busy=true;const o=slots[g.slot],thief=S.cur,victim=g.owner,[x,y]=mid(o.b);
 await new Promise(done=>FX.ball({x1:x,y1:y,done}));play(o.b,'hit',560);
 mark();S.thefts={...S.thefts,[thief]:(S.thefts[thief]||0)+1};let mine;
 if(swap){mine=S.gifts.find(q=>q.owner===thief);if(mine){mine.past=[...mine.past,thief];mine.owner=victim}}
 g.past=[...g.past,victim];g.owner=thief;g.steals++;
 if(swap){S.phase='done';S.cur=null}else{S.block=g.id;S.cur=victim}
 S.votes={};save();sync();FX.ice(g.steals);if(g.steals>2)FX.sparks(x,y,40);board(false);
 $('shout').style.setProperty('--top',y<innerHeight*.5?'74%':'32%');await sleep(350);ribbon(g.steals>2?'Frozen solid!':swap?'Swapped!':'Stolen!',swap&&mine?`${name(thief)} trades “${mine.name}” for “${g.name}”`:`${name(thief)} takes “${g.name}” from ${name(victim)}`,g.steals>2);
  await sleep(2200);busy=false;if(S.phase==='done'){await sleep(900);S.view='stage'}render()}

// ---------- opening a gift ----------
const fly=(from,to)=>{const a=from.getBoundingClientRect(),b=to.getBoundingClientRect();return`translate(${a.left+a.width/2-b.left-b.width/2}px,${a.top+a.height/2-b.top-b.height/2}px) scale(${a.width/b.width})`};
let asking=false;
async function unwrap(i){busy=true;unwrapping=i;const o=slots[i],B=$('big'),g=giftEl(i);g.disabled=true;g.dataset.s=0;B.querySelector('.g')?.remove();B.append(g);
 $('uw').textContent=name(S.cur)+' picked this one';$('gn').value='';$('gnE').textContent='';$('gf').style.visibility='hidden';$('unwrap').classList.remove('lit');$('unwrap').hidden=false;$('app').inert=true;o.b.style.visibility='hidden';
 if(!FX.still())g.animate([{transform:fly(o.b,g)},{transform:'none'}],{duration:620,easing:'cubic-bezier(.3,1.25,.4,1)'});FX.whoosh();await sleep(700);
 g.classList.add('quake');for(let k=0;k<4;k++)setTimeout(FX.paper,k*170);await sleep(850);if(unwrapping!==i)return;g.classList.remove('quake');
 g.classList.add('opened','burst');$('unwrap').classList.add('lit');FX.pop();const[x,y]=mid(g);FX.sparks(x,y,90);FX.confetti(x,y,80,.9);
 $('uw').textContent='What did '+name(S.cur)+' get?';await sleep(420);$('gf').style.visibility='';$('gn').focus();busy=false;asking=true;sync()}
async function closeUnwrap(keep){asking=false;const i=unwrapping,o=slots[i],g=$('big').querySelector('.g');busy=true;$('gf').style.visibility='hidden';$('uw').textContent='';$('unwrap').classList.remove('lit');if(!keep)g.classList.remove('opened');
 if(!FX.still())await g.animate([{transform:'none'},{transform:fly(o.b,g)}],{duration:480,easing:'cubic-bezier(.5,0,.3,1)',fill:'forwards'}).finished.catch(()=>{});
 $('unwrap').hidden=true;$('app').inert=false;o.b.style.visibility='';unwrapping=null;busy=false;g.remove()}
$('gf').onsubmit=async e=>{e.preventDefault();if(busy||unwrapping==null)return;const v=$('gn').value.trim();if(!v){$('gnE').textContent='Type what the gift is first.';$('gn').focus();return}
 mark();const who=S.cur,i=unwrapping;S.gifts.push({id:uid(),name:v,owner:who,steals:0,slot:i,past:[]});S.votes={};nextStep();save();const p=closeUnwrap(true);board(false);await p;FX.thump();const[x,y]=mid(slots[i].b);FX.powder(x,y+slots[i].b.offsetHeight*.4,26);
 if(S.phase==='done'){busy=true;await sleep(1300);busy=false;S.view='stage'}render();$('cta').firstElementChild?.focus({preventScroll:true})};
$('gn').oninput=()=>$('gnE').textContent='';$('cancel').onclick=()=>{if(!busy)closeUnwrap(false)};
$('unwrap').onkeydown=e=>{if(e.key==='Escape'&&!busy)closeUnwrap(false)};

// ---------- phones ----------
// On its own server (Cloudflare) names go through api/. On a static host such as GitHub Pages they arrive
// through the free PeerJS server, inside the connection request, so it also works on strict Wi-Fi.
const call=(path,method='GET',body)=>fetch('api/'+path,{method,headers:{'content-type':'application/json',...(S.room?{'x-host-key':S.room.key}:{})},body:body&&JSON.stringify(body)});
async function kick(p){if(p.remote&&S.room){try{const r=await call(`rooms/${S.room.code}/players/${p.id}`,'DELETE');if(!r.ok)throw 0}catch{$('nmE').textContent="Couldn't remove "+p.name+'. Check the connection and try again.';return}}tell(p.id,{reset:1});S.players=S.players.filter(x=>x.id!==p.id);render()}
function showQR(path){const u=new URL(path,location.href).href,q=qrcode(0,'M');q.addData(u);q.make();$('qr').innerHTML=q.createSvgTag({scalable:true,margin:0});$('join').hidden=false;$('lead').textContent='Scan to drop your name in the sack, or write it here.'}
async function openRoom(){try{const r=await call('info');api=r.ok&&(await r.json()).app==='santa'}catch{api=false}if(!api){openPeer();return}if(S.phase!=='lobby')return;
 try{if(S.room){const r=await call('rooms/'+S.room.code);if(!r.ok)S.room=null}if(!S.room){const r=await call('rooms','POST',{});if(!r.ok)return;S.room=await r.json();S.players=S.players.filter(p=>!p.remote)}}catch{return}save();showQR('join#'+S.room.code)}
setInterval(async()=>{if(!api||!S.room||S.phase!=='lobby')return;const code=S.room.code;try{const r=await call('rooms/'+code);if(!r.ok)return;const{players}=await r.json();if(S.phase!=='lobby'||S.room?.code!==code)return;
 const next=[...S.players.filter(p=>!p.remote),...players.map(p=>({id:p.id,name:p.name,remote:true}))];if(JSON.stringify(next)!==JSON.stringify(S.players)){S.players=next;render()}}catch{}},2000);
let peer=null,tries=0;const phones=new Map(S.players.filter(p=>p.from).map(p=>[p.id,p.from])),link=(p,from)=>{p.from=from;phones.set(p.id,from);save()};
const lines=new Map(),sent=new Map();
const send=(to,md)=>{const l=lines.get(to);if(l?.open){l.send(md);return}if(!peer?.open)return;const r=peer.connect(to,{metadata:md});setTimeout(()=>r?.close(),7000)},tell=(id,md)=>{const p=phones.get(id);if(p)send(p,md)};
// what one phone needs to know to draw its screen
function news(p){const turn=S.cur===p.id&&(S.phase==='turn'||S.phase==='final'),g=S.gifts.find(x=>x.owner===p.id),s={ph:S.phase,turn,gift:g?.name||null,cur:name(S.cur),fun:S.balls,pts:S.score[p.id]||0};
 if(turn){const fin=S.phase==='final';s.fin=fin;s.ask=asking;if(mustOpen()){const b=S.gifts.find(x=>x.id===S.block);s.lost=[b?.name,name(b?.owner)]}
  const n=Math.max(S.players.length,...S.gifts.map(x=>x.slot+1));s.free=fin?[]:Array.from({length:n},(_,i)=>i).filter(i=>!S.gifts.some(x=>x.slot===i));s.take=S.gifts.filter(fin?canSwap:canSteal).map(x=>[x.slot,x.name,name(x.owner),x.steals])}
 else if(S.phase==='turn'&&!mustOpen()&&S.gifts.some(canSteal))s.vote=S.votes[p.id]||1;
 else if(S.phase==='draw'&&waiting().length>1){s.who=waiting().map(q=>[q.id,q.name]);s.bet=S.guess[p.id]||null}
 return s}
let syncT;function sync(){clearTimeout(syncT);syncT=setTimeout(()=>{for(const p of S.players){const to=phones.get(p.id);if(!to)continue;const s=news(p),j=JSON.stringify(s);if(sent.get(to)===j)continue;sent.set(to,j);send(to,{s})}},160)}
const SHOUTS=['Steal it!','Don’t do it!','Ho ho ho!','Nooo!','So lucky!','Hurry up!'],pace=new Map();
const num=(v,d)=>typeof v==='number'&&isFinite(v)?Math.min(1,Math.max(0,v)):d;
function hear(from,md){const p=S.players.find(x=>phones.get(x.id)===from);if(!p||!md||typeof md!=='object')return;
 if(p.id===S.cur&&(S.phase==='turn'||S.phase==='final')){
  if(Number.isInteger(md.pick)&&md.pick>=0&&md.pick<Math.max(S.players.length,...S.gifts.map(x=>x.slot+1))){if(busy||unwrapping!=null)return;if(S.view!=='board'){S.view='board';render();setTimeout(()=>choose(md.pick),1000)}else choose(md.pick);return}
  if(typeof md.gift==='string'&&asking&&!busy){$('gn').value=md.gift.slice(0,40);$('gf').requestSubmit();return}
  if(md.keep&&S.phase==='final'&&!busy){keepMine();return}}
 if(md.vote&&S.phase==='turn'&&p.id!==S.cur){S.votes={...S.votes,[p.id]:md.vote==='s'?'s':'o'};save();poll();sync();return}
 if(typeof md.bet==='string'&&S.phase==='draw'&&!busy&&waiting().some(q=>q.id===md.bet)){S.guess={...S.guess,[p.id]:md.bet};save();leftText();sync();return}
 if(!S.balls)return;const t=Date.now();if(t-(pace.get(from)||0)<550)return;pace.set(from,t);const i=S.players.indexOf(p);
 if(md.ball)toss(num(md.x,.2+Math.random()*.6),num(md.y,.15+Math.random()*.5),p);
 else if(md.fire)FX.firework({who:p.name,c:i});
 else if(md.bell)FX.ring(p.name,i);
 else if(Number.isInteger(md.shout)&&SHOUTS[md.shout])bubble(p.name,SHOUTS[md.shout])}

// ---------- snowball fight ----------
const list=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' and '+a.at(-1);
const leftText=()=>{const n=Object.keys(S.guess).length;text('left',plural(waiting().length,'name')+' in the sack'+(n?'. '+plural(n,'guess').replace('guesss','guesses')+(n===1?' is in':' are in'):''))};
const onSanta=()=>['lobby','draw','finale'].includes(document.body.dataset.view);
const inPhoto=(x,y)=>{const r=$('santa').getBoundingClientRect();return[(x-r.left)/r.width*1920,(y-r.top)/r.height*1080,r]};
function toss(ax,ay,p){let x,y;if(onSanta()){const r=$('santa').getBoundingClientRect();x=r.left+r.width*(.06+ax*.52);y=r.top+r.height*(.04+ay*.78);x=Math.max(30,Math.min(innerWidth-30,x));y=Math.max(30,Math.min(innerHeight-60,y))}else{x=innerWidth*(.06+.88*ax);y=innerHeight*(.1+.8*ay)}
 FX.ball({x1:x,y1:y,x0:x+(Math.random()-.5)*innerWidth*.4,stick:true,who:p?.name,done:()=>struck(x,y,p)})}
let recent=[],lastStorm=0,lastBack=0;
function pop(x,y,t){const e=el('div','pop',t);e.style.left=x+'px';e.style.top=y+'px';$('crowd').append(e);setTimeout(()=>e.remove(),1300)}
function struck(x,y,p){const t=Date.now();recent=recent.filter(q=>t-q.t<14000);
 if(!onSanta()){const g=document.elementsFromPoint(x,y).map(e=>e.closest?.('.g')).find(Boolean)||slots.map(o=>o.b).find(b=>{const r=b.getBoundingClientRect();return r.width&&x>r.left&&x<r.right&&y>r.top&&y<r.bottom});if(g&&!busy)play(g,'hit',560);recent.push({t})}
 else{const[u,v]=inPhoto(x,y),face=((u-690)/195)**2+((v-250)/215)**2<1,puff=((u-335)/95)**2+((v-400)/95)**2<1,body=u>150&&u<1250&&v>380;
  const n=puff?5:face?3:body?1:0;if(n){Santa.hit(face||puff?1:.35,u<690?1:-1);if(!Santa.ok)play($('world'),'thud',460);if(p){S.score={...S.score,[p.id]:(S.score[p.id]||0)+n};save();ranks();sync()}pop(x,y-30,puff?'Pom pom! +5':'+'+n);if(n>2)FX.yay()}recent.push({t,n})}
 if(recent.length>=14&&t-lastStorm>45000&&t-lastBack>6000&&!busy){lastStorm=t;recent=[];FX.gust();setTimeout(FX.gust,900);$('shout').style.setProperty('--top','50%');ribbon('Snowstorm!','Everyone is throwing at once',true)}
 else if(onSanta()&&recent.filter(q=>q.n>1).length>=5&&t-lastBack>14000&&t-lastStorm>5000&&!busy){lastBack=t;recent=[];setTimeout(strikeBack,650)}}
function strikeBack(){if(busy||!onSanta())return;Santa.laugh();FX.hoho();const r=$('santa').getBoundingClientRect(),up=S.phase!=='lobby'&&document.body.dataset.view==='finale';
 setTimeout(()=>FX.ball({x0:r.left+r.width*(up?.75:.66),y0:r.top+r.height*(up?.34:.62),x1:innerWidth*.5,y1:innerHeight*.46,r0:9,r1:Math.min(innerWidth,innerHeight)*.27,d:.62,stick:true,who:'Ho ho ho!',done:()=>play($('app'),'jolt',500)}),850)}
function ranks(){const e=$('ranks'),top=Object.entries(S.score).filter(([i])=>name(i)).sort((a,b)=>b[1]-a[1]).slice(0,3);e.replaceChildren(...(top.length?[el('b','','Snowball aim'),...top.map(([i,n])=>{const d=el('span','',name(i));d.dir='auto';d.append(el('i','',n));return d})]:[el('span','tip','Click Santa. He can take it.')]))}
function bubble(who,t){const e=el('div','say'),b=el('b','',who);b.dir='auto';e.append(b,t);e.style.left=6+Math.random()*68+'%';e.style.setProperty('--r',(Math.random()*8-4)+'deg');$('crowd').append(e);FX.paper();setTimeout(()=>e.remove(),4200);while($('crowd').children.length>14)$('crowd').firstChild.remove()}
function poll(){const v=Object.values(S.votes),n=v.length,st_=v.filter(x=>x==='s').length,e=$('poll');e.hidden=!n||S.phase!=='turn'||mustOpen();if(e.hidden)return;e.style.setProperty('--s',(st_+.35)/(n+.7));e.children[0].textContent='Open '+(n-st_);e.children[1].textContent='Steal '+st_}
// on the big screen, any click that isn't on a control is a snowball too
addEventListener('pointerdown',e=>{if(e.button||unwrapping!=null||document.querySelector('dialog[open]')||!S.balls||e.target.closest('button:not(:disabled),input,a,label,nav,form,#qr,#slips li,.tag'))return;FX.wake();const x=e.clientX,y=e.clientY;FX.ball({x1:x,y1:y,x0:x+(Math.random()-.5)*innerWidth*.35,stick:true,done:()=>struck(x,y)})});
function openPeer(){if(peer||!window.Peer||!/(^|\.)github\.io$|^localhost$/.test(location.hostname))return;
 const abc='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';S.code??=[...crypto.getRandomValues(new Uint8Array(8))].map(b=>abc[b%32]).join('');save();
 const me=peer=new Peer('santa-elephant-'+S.code,window.SANTA_PEER||{});
 me.on('open',()=>{tries=0;showQR('join.html#'+S.code)});
 me.on('disconnected',()=>setTimeout(()=>{if(peer===me&&!me.destroyed)try{me.reconnect()}catch{}},2000));
 me.on('error',e=>{if(peer!==me||me.open||e.type==='peer-unavailable')return;peer=null;me.destroy();if(e.type==='unavailable-id'&&++tries>6){S.code=null;tries=0}setTimeout(openPeer,3500)});
 me.on('connection',c=>{const md=c.metadata||{},from=c.peer,no=x=>send(from,{error:x});
  // a direct line when the Wi-Fi allows it, otherwise every message is its own small connection request
  if(md.hi){const p=S.players.find(x=>x.id===md.hi);if(!p){send(from,{reset:1});setTimeout(()=>c.close(),7000);return}link(p,from);sent.delete(from);sync();c.on('open',()=>{lines.set(from,c);sent.delete(from);sync()});c.on('data',d=>hear(from,d));c.on('close',()=>{if(lines.get(from)===c)lines.delete(from)});setTimeout(()=>{if(!c.open)c.close()},15000);return}
  setTimeout(()=>c.close(),7000);
  if(!('name' in md)){hear(from,md);return}
  const n=typeof md.name==='string'?md.name.trim().replace(/\s+/g,' '):'';if(!n||n.length>24)return no('Use a name with 1 to 24 letters.');
  const old=S.players.find(x=>phones.get(x.id)===from);if(old)return send(from,{name:old.name,id:old.id});
  if(S.phase!=='lobby')return no('The game already started. Ask the host to add you.');if(S.players.length>=60)return no('The sack is full.');
  if(S.players.some(p=>p.name.toLowerCase()===n.toLowerCase()))return no(n+' is already in the sack. Add your last initial.');
  const p={id:uid(),name:n};S.players.push(p);link(p,from);render();send(from,{name:n,id:p.id})})}

// ---------- controls ----------
$('addF').onsubmit=async e=>{e.preventDefault();FX.wake();const v=$('nm').value;if(api&&S.room&&v.trim()){try{const r=await call(`rooms/${S.room.code}/players`,'POST',{name:v}),j=await r.json();$('nmE').textContent=r.ok?'':j.error;if(r.ok){if(!S.players.some(p=>p.id===j.id))S.players.push({id:j.id,name:j.name,remote:true});$('nm').value='';render()}}catch{$('nmE').textContent="Couldn't add that name. Check the connection and try again."}}else if(addPlayer(v,'nmE'))$('nm').value='';$('nm').focus()};
$('nm').oninput=()=>$('nmE').textContent='';$('late').oninput=()=>$('lateE').textContent='';
$('start').onclick=()=>{if(S.players.length<2){$('nmE').textContent='Add at least two players to start.';$('nm').focus();return}if(api&&S.room)call('rooms/'+S.room.code+'/close','POST',{}).catch(()=>{});FX.wake();FX.gust();S.phase='draw';S.view='stage';render()};
$('undo').onclick=()=>{if(busy)return;const h=S.hist.pop();if(!h)return;Object.assign(S,JSON.parse(h));S.view=S.phase==='draw'?(shown==='board'?'board':'stage'):'board';S.votes={};render()};
$('lateB').onclick=()=>{$('late').value='';$('lateE').textContent='';$('lateD').showModal()};$('lateF').onsubmit=e=>{e.preventDefault();if(!busy&&addPlayer($('late').value,'lateE')){$('lateD').close();FX.paper()}};
const rules={rOpen:'open',rBack:'back',rFinal:'final',rBalls:'balls'},syncRules=()=>{for(const k in rules)$(k).checked=S[rules[k]];$('backRow').hidden=S.open};
for(const k in rules)$(k).onchange=e=>{S[rules[k]]=e.target.checked;save();syncRules()};$('rulesB').onclick=()=>{syncRules();$('rulesD').showModal()};
$('soundB').onclick=()=>{S.sound=!S.sound;FX.sound=S.sound;render();if(S.sound)FX.reveal()};
$('fullB').hidden=!document.documentElement.requestFullscreen;$('fullB').onclick=()=>{(document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen())?.catch?.(()=>{})};
function askReset(){if(busy)return;const n=S.players.length;$('rp').textContent=S.phase==='lobby'?'This takes every name out of the sack.':'This clears every gift and every steal. You can’t undo it.';$('rSame').hidden=S.phase==='lobby'||!n;$('resetD').showModal()}
function restart(keep){const{open,back,final,balls,sound,code}=S,players=keep?S.players.map(p=>({id:p.id,name:p.name,from:p.from})):[];if(!keep){for(const p of S.players)tell(p.id,{reset:1});phones.clear();sent.clear()}
 S={...fresh(),open,back,final,balls,sound,code,players};dropped=false;busy=false;shape='';slots.length=0;$('shelves').replaceChildren();$('resetD').close();FX.gust();if(api){$('join').hidden=true;openRoom()}render();if(!keep)$('nm').focus()}
$('resetB').onclick=askReset;$('rSame').onclick=()=>restart(true);$('rAll').onclick=()=>restart(false);
for(const b of document.querySelectorAll('[data-close]'))b.onclick=()=>b.closest('dialog').close();
for(const d of document.querySelectorAll('dialog'))d.onclick=e=>{if(e.target===d)d.close()};

// ---------- small signs of life ----------
const L=(id,list)=>{for(const[x,y]of list){const i=el('div','light');i.style.cssText=`left:${x}%;top:${y}%;animation-delay:-${(Math.random()*4).toFixed(1)}s;animation-duration:${(2.4+Math.random()*3).toFixed(1)}s`;$(id).append(i)}};
L('santa',[[14.4,1.8],[13.3,5.7],[20.3,9.4],[18.3,12.8],[14.2,27.5],[10.8,27.8],[7.2,29],[4.4,26.9],[1.6,51.4],[5.5,65],[1,70.2],[4.2,88.2]]);
L('night',[[14.3,2.1],[37.4,4.1],[28.9,8.2],[18.2,13],[23.2,14.5],[10.6,27.8],[19.6,33.3],[23.5,36.1],[27.7,37.5],[46.6,38],[17.7,39.8],[45.4,45.9],[52.5,49],[20.8,59.6],[52.8,59.5],[45.3,62.1],[5.8,65.9],[60.1,74.8],[46.6,86.6],[54.1,90.2]]);
if(matchMedia('(hover:hover)').matches&&!FX.still()){let tx=0,ty=0,x=0,y=0,run=false;const step=()=>{x+=(tx-x)*.06;y+=(ty-y)*.06;$('world').style.setProperty('--px',x.toFixed(3));$('world').style.setProperty('--py',y.toFixed(3));run=Math.abs(tx-x)+Math.abs(ty-y)>.004;if(run)requestAnimationFrame(step)};addEventListener('pointermove',e=>{tx=e.clientX/innerWidth-.5;ty=e.clientY/innerHeight-.5;if(!run){run=true;requestAnimationFrame(step)}})}
var ready=false;FX.sound=S.sound;if(['turn','final'].includes(S.phase))S.view='board';render();ready=true;openRoom();
Santa.ready.then(ok=>{if(!ok)return;st.remove('dig','show');if(shown==='finale')Santa.pull('Merry\nChristmas!')});
}
