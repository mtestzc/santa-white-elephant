{
translatePage();handReady();
const $=i=>document.getElementById(i),KEY='santa-white-elephant',sleep=ms=>new Promise(r=>setTimeout(r,FX.still()?0:ms));
const fresh=()=>({phase:'lobby',view:'stage',players:[],drawn:[],gifts:[],cur:null,block:null,thefts:{},hist:[],open:true,back:true,final:true,balls:true,sound:true,room:null,code:null,score:{},guess:{},right:{},votes:{},game:true,luck:{},pal:{},played:false,rnd:0,odd:null,bribe:true,paid:{},mirror:true,music:true});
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
const PART=['phase','drawn','gifts','cur','block','thefts','played'];
const mark=()=>{S.hist.push(JSON.stringify(Object.fromEntries(PART.map(k=>[k,S[k]]))));if(S.hist.length>80)S.hist.shift()};
const play=(e,c,ms)=>{e.classList.remove(c);void e.offsetWidth;e.classList.add(c);setTimeout(()=>e.classList.remove(c),ms)};
const mid=e=>{const r=e.getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]};

// ---------- luck: everyone starts with 5 slips in the sack, and every point adds one more ----------
const gaming=()=>S.game&&S.balls&&!FX.still(),START=5;
const slipsOf=id=>gaming()?START+(S.luck[id]||0):1;
const allSlips=()=>waiting().reduce((n,p)=>n+slipsOf(p.id),0),chance=id=>slipsOf(id)/allSlips()*100;
// whole percents, unless two different scores would then look the same
const close=()=>{const m=new Map();return waiting().some(p=>{const k=slipsOf(p.id),q=Math.round(chance(p.id)),was=m.get(q);m.set(q,k);return was!=null&&was!==k})};
const pct=id=>PCT(close()?+chance(id).toFixed(1):Math.round(chance(id)));
const drawOne=()=>{const w=waiting();let k=rand(allSlips());for(const p of w){k-=slipsOf(p.id);if(k<0)return p}return w[0]};
const COLORS=['#63ccff','#ffd450','#80e592','#ff9bdc','#fff1d6','#bda3ff','#ffa54e','#58e4d3','#cdf257','#98bbff','#ff86b8','#ff8a7a'],colorOf=p=>COLORS[S.players.indexOf(p)%COLORS.length];

// ---------- rules ----------
function addPlayer(n,errId){n=n.trim().replace(/\s+/g,' ');const e=$(errId);
 if(!n){e.textContent=T('Type a name first.');return false}
 if(S.players.some(p=>p.name.toLowerCase()===n.toLowerCase())){e.textContent=T('{0} is already in the sack. Add a last initial.',n);return false}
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
 Round.practice(v==='lobby'&&S.balls);if(v==='lobby')lobby();else if(v==='board')board(changed);else stage(changed);
 $('undo').hidden=!S.hist.length;$('lateB').hidden=v==='lobby';$('rulesB').hidden=v!=='lobby'&&!(v==='draw'&&(S.phase==='draw'||S.phase==='play'));$('justPlay').hidden=!S.balls||FX.still();
 $('offT').hidden=S.sound;if(!S.sound)$('quietT').hidden=true;$('musicB').setAttribute('aria-pressed',S.music);$('musicB').classList.toggle('off',!S.music);$('waves').style.display=S.sound?'':'none';$('mute').style.display=S.sound?'none':'';$('soundB').setAttribute('aria-pressed',S.sound);sync();showTip()}
const slips=new Map();
function fitSlips(){const b=$('slips'),n=Math.max(6,S.players.length),tall=b.clientHeight||240;b.style.setProperty('--fs',Math.round(Math.max(18,Math.min(26+innerWidth*.012,Math.sqrt(b.clientWidth*Math.max(200,innerWidth<=860?320:tall)/(n*13.5)))))+'px')}
function lobby(){const n=S.players.length;ranks();st.remove('dig','show');Santa.rest();
 text('cnt',n?T('{0} in the sack',plural(n,'name')):T('The sack is empty'));
 fitSlips();
 for(const[id,l]of slips)if(!S.players.some(p=>p.id===id)){l.remove();slips.delete(id)}
 S.players.forEach((p,i)=>{if(slips.has(p.id))return;const l=el('li'),b=el('button','',p.name),r=((i*47)%9-4)*.9;b.type='button';b.dir='auto';b.style.setProperty('--r',r+'deg');b.setAttribute('aria-label',T('Remove {0}',p.name));b.dataset.x=T('Remove');b.onclick=()=>kick(p);l.append(b);$('slips').append(l);slips.set(p.id,l);
  if(ready&&!FX.still()){const y=-l.getBoundingClientRect().bottom-40;l.animate([{transform:`translate(${rand(160)-80}px,${y}px) rotate(${rand(120)-60}deg)`,easing:'cubic-bezier(.5,0,.9,.6)'},{transform:`translate(${rand(30)-15}px,${y*.45}px) rotate(${rand(60)-30}deg)`,offset:.45,easing:'cubic-bezier(.3,0,.8,.5)'},{transform:'translateY(6px) scale(1.06,.9)',offset:.82},{transform:'none'}],{duration:850});setTimeout(()=>{const[x,y]=mid(l);if(Santa.ok)Santa.thud(x,y);else play($('world'),'thud',460);FX.paper();FX.sleigh(2);FX.powder(x,y,14)},690)}})}
const st=$('world').classList;
function big(t,small){const c=$('call');c.className=(t+(small||'')).length>26||t.length>12?'long':'';c.replaceChildren();c.setAttribute('aria-label',t+(small?' '+small:''));
 if(/^[\u0000-\u024f’]+$/.test(t)){const w=el('span','word');w.dir='ltr';[...t].forEach((ch,i)=>{const s=el('i','',ch);s.style.setProperty('--i',i);w.append(s)});c.append(w)}else c.append(el('i','',t));
 if(small)c.append(el('small','',small))}
const say=t=>{const c=$('call');c.className=t.length>12?'long':'';c.removeAttribute('aria-label');c.textContent=t};
function ink(t){const e=$('ink');e.textContent=t;const n=Math.max(...t.split('\n').map(x=>x.length),4);e.style.whiteSpace='pre';e.style.fontSize=Math.min(6.4,33/n)+'cqw'}
function stage(changed){if(busy)return;const w=waiting().length,free=S.phase==='play',play=S.phase==='draw'&&gaming()&&w>1&&!S.played;$('real').hidden=!free;$('zero').hidden=!free||!Object.values(S.score).some(Boolean);$('awards').replaceChildren();$('skip').hidden=!play;odds();
 if(S.phase==='done'){finale(changed);return}

 // snowballs only: no names drawn, no gifts, as many rounds as people like
 if(free){st.remove('dig','show');Santa.rest();const any=Object.values(S.score).some(Boolean);say(T('Snowball game'));$('left').hidden=false;text('left',T('Just for fun. No gifts yet.'));$('pick').hidden=false;text('pick',T(any?'Play another round':'Start a round'));$('pick').onclick=playRound;if(changed)$('pick').focus({preventScroll:true});return}
 if(S.phase==='turn'){S.view='board';render();return}
 st.remove('dig','show');Santa.rest();say(T(S.drawn.length?"Who's next?":'Who goes first?'));leftText();$('left').hidden=false;$('pick').hidden=false;text('pick',T(play?'Start the snowball round':'Pick a name'));$('pick').onclick=play?playRound:pick;if(changed)$('pick').focus({preventScroll:true})}
async function pick(){if(busy||S.phase!=='draw')return;const w=waiting();if(!w.length)return;const p=drawOne(),odd=chance(p.id),shownPct=pct(p.id),many=w.length>1&&gaming();$('skip').hidden=true;$('odds').hidden=true;
 busy=true;$('pick').hidden=true;$('left').hidden=true;$('undo').hidden=true;const bets=S.guess;S.guess={};say(T('Digging through the sack'));ink(p.name);
 FX.rustle();FX.drum();FX.carol(3.1);
 if(Santa.ok){Santa.dig();for(const t of[620,1050,1480,1900])setTimeout(()=>{if(busy)FX.slips(...Santa.where(1390,640),2)},t);await sleep(2450);const up=Santa.pull(p.name);setTimeout(()=>{FX.whoosh();const[x,y]=Santa.where(1390,640);FX.powder(x,y,24);FX.slips(x,y,5)},(Santa.LEAD+.3)*1000);await up}
 else{st.add('dig');await sleep(2500);FX.gust();await sleep(340);st.remove('dig');st.add('show');await sleep(820)}
 mark();S.played=false;if(many&&(!S.odd||odd<S.odd.pct))S.odd={id:p.id,pct:odd};S.drawn.push(p.id);S.cur=p.id;S.block=null;S.phase='turn';S.votes={};const knew=S.players.filter(q=>bets[q.id]===p.id);for(const q of knew)S.right[q.id]=(S.right[q.id]||0)+1;save();sync();
 FX.reveal();FX.crash();FX.cheer(2.2);const c=$('santa').getBoundingClientRect();FX.confetti(c.left+c.width*.637,c.top+c.height*.2,110);
 big(p.name,T(S.drawn.length===1?'You go first!':"You're up!"));const why=[many?(odd<12?T('Against all odds!')+' ':'')+T('{0} had a {1} chance.',p.name,shownPct):'',knew.length?T('{0} guessed it!',list(knew.map(q=>q.name))):''].filter(Boolean).join(' ');if(why){$('left').hidden=false;text('left',why)}setTimeout(()=>{Santa.laugh();FX.hoho()},450);await sleep(500);
 busy=false;$('undo').hidden=false;$('pick').hidden=false;text('pick',T('Go to the gifts'));$('pick').onclick=()=>{S.view='board';render()};$('pick').focus({preventScroll:true})}
function finale(changed){const wish=T('Merry\nChristmas!');if(Santa.ok){if(changed){Santa.rest();setTimeout(()=>{if(shown==='finale')Santa.pull(wish)},500)}}else{ink(wish);st.remove('dig');st.add('show')}$('left').hidden=true;big(T('That’s a wrap!'));
 const top=Math.max(0,...S.gifts.map(g=>g.steals)),th=Math.max(0,...Object.values(S.thefts)),A=(i,t,x)=>{const d=el('div','',t),b=el('b','',x);b.dir='auto';d.append(b);d.style.setProperty('--i',i);return d};
 if(top)$('awards').append(A(0,T('Most wanted gift'),list(S.gifts.filter(g=>g.steals===top).map(g=>g.name))));const kings=Object.keys(S.thefts).filter(k=>S.thefts[k]===th);if(th&&kings.length<3)$('awards').append(A(1,T('Biggest thief, {0}',plural(th,'steal')),list(kings.map(name))));
 const best=(o,min)=>{const m=Math.max(0,...Object.values(o));const k=Object.keys(o).filter(i=>o[i]===m&&name(i));return m>=min&&k.length&&k.length<4?[m,list(k.map(name))]:null},aim=best(S.score,1),know=best(S.right,1);
 if(aim)$('awards').append(A(2,T('Best snowball aim, {0}',plural(aim[0],'point')),aim[1]));if(S.odd&&S.odd.pct<25&&name(S.odd.id))$('awards').append(A(4,T('Luckiest pick, {0} chance',PCT(Math.max(1,Math.round(S.odd.pct)))),name(S.odd.id)));const rich=S.players.map(p=>[S.paid[p.id]||0,p.name]).sort((a,b)=>b[0]-a[0])[0];if(rich?.[0])$('awards').append(A(5,T('Biggest bribe, {0}',USD(rich[0])),rich[1]));if(know)$('awards').append(A(3,T('Best at guessing, {0} right',know[0]),know[1]));
 $('pick').hidden=false;text('pick',T('See who got what'));$('pick').onclick=()=>{S.view='board';render()};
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
  if(mustOpen()){text('who',T('{0} opens a new gift',c));text('hint',T('{0} stole “{1}”. Choose any wrapped gift.',name(g?.owner),g?.name||''))}
  else{text('who',T("{0}'s turn",c));text('hint',T(any?'Open a wrapped gift, or steal one that is already open.':'Choose any wrapped gift to open.'))}}
 else if(S.phase==='final'){text('who',T('{0} gets one last swap',c));text('hint',T('Choose a gift to trade for yours.'));cta(T('Keep my gift'),keepMine)}
 else if(S.phase==='done'){text('who',T('Who got what'));text('hint',T('Merry Christmas!'));cta(T('Play again'),askReset)}
 else{text('who',T(S.gifts.length?"Who's next?":'The gifts are waiting'));text('hint',T('{0} left in the sack.',plural(waiting().length,'name')));cta(T('Ask Santa'),()=>{if(busy)return;S.view='stage';render()})}
 layout(n);
 for(let i=0;i<n;i++){const o=slots[i],g=S.gifts.find(x=>x.slot===i),ok=act&&(g?can(g):S.phase==='turn'),b=o.b;
  b.classList.toggle('opened',!!g);b.dataset.s=g?g.steals:0;b.disabled=!ok;b.classList.toggle('can',ok);b.classList.toggle('dim',act&&!ok);
  b.setAttribute('aria-label',!g?T('Open this wrapped gift'):T(S.phase==='final'?'Swap for {0} from {1}':'Steal {0} from {1}',g.name,name(g.owner)));
  const key=g?[g.name,g.owner,g.past.join(),g.steals].join('|'):'';if(key!==o.key){const had=o.key;o.key=key;o.t.hidden=!g;
   if(g){const own=el('p','own');own.dir='auto';for(const q of g.past)own.append(el('s','',name(q)));own.append(name(g.owner));const h=el('h3','',g.name);h.dir='auto';o.p.className=g.steals>2?'iced':'';o.p.replaceChildren(h,own);if(g.steals)o.p.append(el('p','note',T(g.steals>2?'Frozen and locked':g.steals===2?'One steal left':'Stolen once')));if(had||!changed)play(o.t,'swing',1350)}}}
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
 S.votes={};save();sync();FX.zap();setTimeout(()=>FX.trombone(),420);FX.ice(g.steals);if(g.steals>2)FX.sparks(x,y,40);board(false);
 $('shout').style.setProperty('--top',y<innerHeight*.5?'74%':'32%');await sleep(350);ribbon(T(g.steals>2?'Frozen solid!':swap?'Swapped!':'Stolen!'),swap&&mine?T('{0} trades “{1}” for “{2}”',name(thief),mine.name,g.name):T('{0} takes “{1}” from {2}',name(thief),g.name,name(victim)),g.steals>2);
  await sleep(2200);busy=false;if(S.phase==='done'){await sleep(900);S.view='stage'}render()}

// ---------- opening a gift ----------
const fly=(from,to)=>{const a=from.getBoundingClientRect(),b=to.getBoundingClientRect();return`translate(${a.left+a.width/2-b.left-b.width/2}px,${a.top+a.height/2-b.top-b.height/2}px) scale(${a.width/b.width})`};
let asking=false;
async function unwrap(i){busy=true;unwrapping=i;const o=slots[i],B=$('big'),g=giftEl(i);g.disabled=true;g.dataset.s=0;B.querySelector('.g')?.remove();B.append(g);
 $('uw').textContent=T('{0} picked this one',name(S.cur));$('gn').value='';$('gnE').textContent='';$('gf').style.visibility='hidden';$('unwrap').classList.remove('lit');$('unwrap').hidden=false;$('app').inert=true;o.b.style.visibility='hidden';
 if(!FX.still())g.animate([{transform:fly(o.b,g)},{transform:'none'}],{duration:620,easing:'cubic-bezier(.3,1.25,.4,1)'});FX.whoosh();await sleep(700);
 g.classList.add('quake');for(let k=0;k<4;k++)setTimeout(FX.paper,k*170);await sleep(850);if(unwrapping!==i)return;g.classList.remove('quake');
 g.classList.add('opened','burst');$('unwrap').classList.add('lit');FX.pop();FX.crash(.16);FX.claps(1.5,.13);const[x,y]=mid(g);FX.sparks(x,y,90);FX.confetti(x,y,80,.9);
 $('uw').textContent=T('What did {0} get?',name(S.cur));await sleep(420);$('gf').style.visibility='';$('gn').focus();busy=false;asking=true;sync()}
async function closeUnwrap(keep){asking=false;const i=unwrapping,o=slots[i],g=$('big').querySelector('.g');busy=true;$('gf').style.visibility='hidden';$('uw').textContent='';$('unwrap').classList.remove('lit');if(!keep)g.classList.remove('opened');
 if(!FX.still())await g.animate([{transform:'none'},{transform:fly(o.b,g)}],{duration:480,easing:'cubic-bezier(.5,0,.3,1)',fill:'forwards'}).finished.catch(()=>{});
 $('unwrap').hidden=true;$('app').inert=false;o.b.style.visibility='';unwrapping=null;busy=false;g.remove()}
$('gf').onsubmit=async e=>{e.preventDefault();if(busy||unwrapping==null)return;const v=$('gn').value.trim();if(!v){$('gnE').textContent=T('Type what the gift is first.');$('gn').focus();return}
 mark();const who=S.cur,i=unwrapping;S.gifts.push({id:uid(),name:v,owner:who,steals:0,slot:i,past:[]});S.votes={};nextStep();save();const p=closeUnwrap(true);board(false);await p;FX.thump();const[x,y]=mid(slots[i].b);FX.powder(x,y+slots[i].b.offsetHeight*.4,26);
 if(S.phase==='done'){busy=true;await sleep(1300);busy=false;S.view='stage'}render();$('cta').firstElementChild?.focus({preventScroll:true})};
$('gn').oninput=()=>$('gnE').textContent='';$('cancel').onclick=()=>{if(!busy)closeUnwrap(false)};
$('unwrap').onkeydown=e=>{if(e.key==='Escape'&&!busy)closeUnwrap(false)};

// ---------- phones ----------
// On its own server (Cloudflare) names go through api/. On a static host such as GitHub Pages they arrive
// through the free PeerJS server, inside the connection request, so it also works on strict Wi-Fi.
const call=(path,method='GET',body)=>fetch('api/'+path,{method,headers:{'content-type':'application/json',...(S.room?{'x-host-key':S.room.key}:{})},body:body&&JSON.stringify(body)});
async function kick(p){if(p.remote&&S.room){try{const r=await call(`rooms/${S.room.code}/players/${p.id}`,'DELETE');if(!r.ok)throw 0}catch{$('nmE').textContent=T("Couldn't remove {0}. Check the connection and try again.",p.name);return}}tell(p.id,{reset:1});S.players=S.players.filter(x=>x.id!==p.id);render()}
function showQR(path){const u=new URL(path,location.href).href,q=qrcode(0,'M');q.addData(u);q.make();$('qr').innerHTML=q.createSvgTag({scalable:true,margin:0});$('qr2').innerHTML=$('qr').innerHTML;$('lateQ').hidden=false;$('join').hidden=false;$('lead').textContent=T('Scan to drop your name in the sack, or write it here.')}
async function openRoom(){try{const r=await call('info');api=r.ok&&(await r.json()).app==='santa'}catch{api=false}if(!api){openPeer();return}if(S.phase!=='lobby')return;
 try{if(S.room){const r=await call('rooms/'+S.room.code);if(!r.ok)S.room=null}if(!S.room){const r=await call('rooms','POST',{});if(!r.ok)return;S.room=await r.json();S.players=S.players.filter(p=>!p.remote)}}catch{return}save();showQR('join#'+S.room.code)}
setInterval(async()=>{if(!api||!S.room||S.phase!=='lobby')return;const code=S.room.code;try{const r=await call('rooms/'+code);if(!r.ok)return;const{players}=await r.json();if(S.phase!=='lobby'||S.room?.code!==code)return;
 const next=[...S.players.filter(p=>!p.remote),...players.map(p=>({id:p.id,name:p.name,remote:true}))];if(JSON.stringify(next)!==JSON.stringify(S.players)){S.players=next;render()}}catch{}},2000);
let peer=null,tries=0;const phones=new Map(S.players.filter(p=>p.from).map(p=>[p.id,p.from])),link=(p,from)=>{p.from=from;phones.set(p.id,from);save()};
const lines=new Map(),sent=new Map();
const send=(to,md)=>{const l=lines.get(to);if(l?.open){l.send(md);return}if(!peer?.open)return;const r=peer.connect(to,{metadata:md});setTimeout(()=>r?.close(),7000)},tell=(id,md)=>{const p=phones.get(id);if(p)send(p,md)};
// what one phone needs to know to draw its screen
function news(p){const turn=S.cur===p.id&&(S.phase==='turn'||S.phase==='final'),g=S.gifts.find(x=>x.owner===p.id),s={v:VER,ph:S.phase,turn,gift:g?.name||null,cur:name(S.cur),fun:!S.balls?0:paused()?1:2,pts:S.score[p.id]||0,bg:document.body.dataset.view==='lobby'?'l':document.body.dataset.view==='board'?'b':'d',ar:+(innerWidth/innerHeight).toFixed(2),col:colorOf(p),tip:canTip(p)};
 if(S.phase==='draw'&&gaming()){if(waiting().includes(p)){if(waiting().length>1){s.slips=slipsOf(p.id);s.pct=pct(p.id);s.luck=S.luck[p.id]||0}}else if(waiting().length>1){s.pals=waiting().map(q=>[q.id,q.name]);s.pal=palOf(p)?.id||null}}
 if(S.phase==='lobby'&&S.mirror&&S.balls&&lines.get(phones.get(p.id))?.open){const T=Round.lobby;if(T.length){const r=$('santa').getBoundingClientRect();s.pr={T,r:[(r.left+r.width*.06)/innerWidth,(r.top+r.height*.04)/innerHeight,r.width*.44/innerWidth,r.height*.78/innerHeight].map(x=>+x.toFixed(4))}}}
 if(Round.on){s.rd={i:S.rnd%Range.ROUNDS.length,seed:seed,lv:S.rnd,n:crew(),got:got[p.id]||0,m:S.mirror?1:0,f:S.phase==='play'?1:0,tot:S.score[p.id]||0,pl:[1+Object.values(got).filter(v=>v>(got[p.id]||0)).length,phones.size]};if(S.mirror||!lines.get(phones.get(p.id))?.open)s.rd.gone=Round.gone;return s}
 if(turn){const fin=S.phase==='final';s.fin=fin;s.ask=asking;if(mustOpen()){const b=S.gifts.find(x=>x.id===S.block);s.lost=[b?.name,name(b?.owner)]}
  const n=Math.max(S.players.length,...S.gifts.map(x=>x.slot+1));s.free=fin?[]:Array.from({length:n},(_,i)=>i).filter(i=>!S.gifts.some(x=>x.slot===i));s.take=S.gifts.filter(fin?canSwap:canSteal).map(x=>[x.slot,x.name,name(x.owner),x.steals])}
 else if(S.phase==='turn'&&!mustOpen()&&S.gifts.some(canSteal))s.vote=S.votes[p.id]||1;
 else if(S.phase==='draw'&&waiting().length>1){if(!gaming()||S.played){s.who=waiting().map(q=>[q.id,q.name,gaming()?pct(q.id):null]);s.bet=S.guess[p.id]||null}}
 return s}
let syncT=0;function sync(){if(syncT)return;syncT=setTimeout(()=>{syncT=0;for(const p of S.players){const to=phones.get(p.id);if(!to)continue;const s=news(p),j=JSON.stringify(s);if(sent.get(to)===j)continue;if(s.rd){if(!lines.get(to)?.open&&Round.live&&Date.now()-(slow.get(to)||0)<1600){setTimeout(sync,900);continue}slow.set(to,Date.now());s.rd.t=Round.time;s.rd.ar=+(innerWidth/innerHeight).toFixed(3)}if(s.pr)s.pr.t=Round.time;sent.set(to,j);send(to,{s})}},160)}
const slow=new Map();
const SHOUTS=['Steal it!','Don’t do it!','Ho ho ho!','Nooo!','So lucky!','Hurry up!'],pace=new Map();
const num=(v,d)=>typeof v==='number'&&isFinite(v)?Math.min(1,Math.max(0,v)):d;
function hear(from,md){const p=S.players.find(x=>phones.get(x.id)===from);if(!p||!md||typeof md!=='object')return;
 if(md.a){if(S.balls&&!paused()&&Array.isArray(md.a))aimAt(p,num(md.a[0],.5),num(md.a[1],.5));return}
 if(typeof md.pal==='string'){if(waiting().some(q=>q.id===md.pal)){S.pal={...S.pal,[p.id]:md.pal};save();sync()}return}
 if(p.id===S.cur&&(S.phase==='turn'||S.phase==='final')){
  if(Number.isInteger(md.pick)&&md.pick>=0&&md.pick<Math.max(S.players.length,...S.gifts.map(x=>x.slot+1))){if(busy||unwrapping!=null)return;if(S.view!=='board'){S.view='board';render();setTimeout(()=>choose(md.pick),1000)}else choose(md.pick);return}
  if(typeof md.gift==='string'&&asking&&!busy){$('gn').value=md.gift.slice(0,40);$('gf').requestSubmit();return}
  if(md.keep&&S.phase==='final'&&!busy){keepMine();return}}
 if(md.vote&&S.phase==='turn'&&p.id!==S.cur){S.votes={...S.votes,[p.id]:md.vote==='s'?'s':'o'};save();poll();sync();return}
 if(typeof md.bet==='string'&&S.phase==='draw'&&!busy&&waiting().some(q=>q.id===md.bet)){S.guess={...S.guess,[p.id]:md.bet};save();leftText();sync();return}
 if(!S.balls||(paused()&&md.shout==null))return;const t=Date.now();if(t-(pace.get(from)||0)<330)return;pace.set(from,t);const i=S.players.indexOf(p);if(Round.on&&!md.ball)return;
 if(md.ball)toss(num(md.x,.2+Math.random()*.6),num(md.y,.15+Math.random()*.5),p,md.t);
 else if(md.pay!=null)tip(p,md.pay);
 else if(md.fire)FX.firework({who:p.name,c:i});
 else if(md.bell)FX.ring(p.name,i);
 else if(Number.isInteger(md.shout)&&SHOUTS[md.shout])bubble(p.name,T(SHOUTS[md.shout]))}

// ---------- snowball fight ----------
const leftText=()=>{const n=Object.keys(S.guess).length;text('left',T('{0} in the sack',plural(waiting().length,'name'))+(n?'. '+T(n===1?'{0} is in':'{0} are in',plural(n,'guess')):''))};
const onSanta=()=>['lobby','draw','finale'].includes(document.body.dataset.view);
const inPhoto=(x,y)=>{const r=$('santa').getBoundingClientRect();return[(x-r.left)/r.width*1920,(y-r.top)/r.height*1080,r]};
// while someone chooses a gift, the snowball game stops for everyone
const paused=()=>S.phase==='turn'||S.phase==='final';
// where a phone's aim lands on the TV. In the lobby it stays on Santa's side, away from the QR code
function spot(ax,ay){let x=innerWidth*ax,y=innerHeight*ay;if(document.body.dataset.view==='lobby'){const r=$('santa').getBoundingClientRect();x=r.left+r.width*(.06+ax*.44);y=r.top+r.height*(.04+ay*.78)}return[Math.max(24,Math.min(innerWidth-24,x)),Math.max(24,Math.min(innerHeight-24,y))]}
function aimAt(p,ax,ay){if(Round.on&&Round.time>Range.LEN)return;Round.aim(p.id,...spot(ax,ay),colorOf(p),p.name,(streak[p.id]||0)>=3)}
function toss(ax,ay,p,seen){if(Round.on&&!Round.live)return;const[x,y]=spot(ax,ay);aimAt(p,ax,ay);Round.fired(p.id);fling(x,y,p,Round.on&&typeof seen==='number'&&!lines.get(phones.get(p.id))?.open?Math.max(Round.time-3,Math.min(Round.time,seen))+Range.FLY:undefined)}
function fling(x,y,p,when){const i=p?S.players.indexOf(p):4;if(Round.on){FX.ball({x1:x,y1:y,x0:innerWidth*(.08+.84*((i*5)%11)/10),d:Range.FLY,r0:Math.min(innerWidth,innerHeight)*.075,r1:Math.min(innerWidth,innerHeight)*.03,land:(a,b)=>landed(a,b,p,when)});return}
 let got=false;FX.ball({x1:x,y1:y,x0:x+(Math.random()-.5)*innerWidth*.4,who:p?.name,land:(a,b)=>{const h=Round.hit(a,b);if(h){got=true;smash(h);reward(p,h.n);pop(h.x,h.y-30,SIGN(h.n));return'hit'}return'stick'},done:()=>{if(!got)struck(x,y,p)}})}
const reward=(p,n)=>{if(!p||S.phase!=='lobby')return;S.score={...S.score,[p.id]:(S.score[p.id]||0)+n};save();ranks();sync()};
function smash(h){if(h.k==='red'||h.k==='green'){FX.glass();FX.sparks(h.x,h.y,16)}else if(h.k==='bell')FX.ding();else if(h.k==='star'){FX.twinkle();FX.sparks(h.x,h.y,60)}else if(h.k==='coal'){FX.bad();FX.dust(h.x,h.y)}else if(h.k==='ginger')FX.crunch();else{FX.thump();if(h.ko){FX.powder(h.x,h.y,120);FX.yay()}}}

// ---------- the snowball round ----------
let seed=0,got={},streak={},once={},cards=new Map(),solo=null;
const crew=()=>Math.max(2,S.players.filter(p=>phones.has(p.id)).length);
const palOf=p=>{const q=S.pal[p.id];return waiting().find(x=>x.id===q)};
Round.changed=()=>{if(S.phase==='lobby')sync()};
// every throw that lands goes to the phones straight away, so their picture stays the same as the TV's
let news10=[],newsT=0;
function relay(x,y,p,h){if(!S.mirror)return;news10.push([+(x/innerWidth).toFixed(3),+(y/innerHeight).toFixed(3),p?colorOf(p):'#fff',h?.id??-1,h?.n||0,p?.id||'']);if(!newsT)newsT=setTimeout(()=>{newsT=0;const z=news10;news10=[];for(const l of lines.values())if(l.open)try{l.send({z})}catch{}},70)}
function landed(x,y,p,when){const h=Round.hit(x,y,when);relay(x,y,p,h);let n=0,label='',k='';
 if(h){smash(h);n=h.n;k=h.k;x=h.x;y=h.y}
 else if(onSanta()){const[u,v]=inPhoto(x,y),puff=((u-335)/66)**2+((v-400)/66)**2<1,face=((u-690)/195)**2+((v-250)/215)**2<1,key=p?.id||'tv';if(puff||face||(u>150&&u<1250&&v>380)){Santa.hit(puff||face?1:.35,u<690?1:-1);if(puff&&!once[key]){once[key]=1;n=5;k='santa';FX.yay()}else{if(p)streak[p.id]=0;if(face&&!puff){FX.oof();faced(p)}return'stick'}}}
 if(k==='body'){if(p)streak[p.id]=0;return'stick'}
 if(!p){if(n)pop(x,y-34,SIGN(n));return h?'hit':k?'stick':'miss'}
 if(n>0){const c=streak[p.id]=(streak[p.id]||0)+1,x2=c>=3?2:1;if(c>1)FX.combo(c);if(c===3)FX.twinkle();n*=x2;label=iso(p.name)+' '+SIGN(n)}else{streak[p.id]=0;if(n<0)label=iso(p.name)+' '+SIGN(n)}
 if(n){got[p.id]=Math.max(0,(got[p.id]||0)+n);S.score={...S.score,[p.id]:Math.max(0,(S.score[p.id]||0)+n)};const to=waiting().includes(p)?p:palOf(p);if(to)S.luck={...S.luck,[to.id]:Math.max(0,(S.luck[to.id]||0)+n)};save();tally();pop(x,y-34,label,colorOf(p));sync()}
 const l=lines.get(phones.get(p.id));if(l?.open)l.send({h:[n,streak[p.id],k]});
 return h?'hit':k?'stick':'miss'}
// the score cards along the bottom: a card is a stack of slips, and the stack grows
function tally(){const w=waiting().slice().sort((a,b)=>(S.luck[b.id]||0)-(S.luck[a.id]||0)),box=$('strip'),was=new Map([...cards].map(([id,c])=>[id,c.getBoundingClientRect().left]));box.style.setProperty('--n',Math.min(w.length,innerWidth<760?5:10));
 for(const[id,c]of cards)if(!w.some(p=>p.id===id)){c.remove();cards.delete(id)}
 w.forEach((p,i)=>{let c=cards.get(p.id);if(!c){c=el('button','card');c.type='button';const n=el('b','',p.name);n.dir='auto';c.append(n,el('i'),el('span'));c.onclick=()=>{if(phones.has(p.id))return;solo=p.id;tally()};cards.set(p.id,c)}
  c.style.setProperty('--c',colorOf(p));const k=slipsOf(p.id);c.children[1].textContent=N(S.luck[p.id]||0);c.children[2].textContent=S.phase==='play'?T('total points'):plural(k,'slip');if(+c.dataset.k<k&&c.isConnected)play(c,'up',600);c.dataset.k=k;c.style.boxShadow=Array.from({length:S.phase==='play'?0:Math.min(9,Math.floor((k-START)/6))},(_,q)=>`${(q+1)*3*(q%2?1:.6)}px ${-(q+1)*6}px 0 -${q*.5}px ${q%2?'#f0deb6':'#cdb27e'}`).join(',')||'none';c.classList.toggle('me',solo===p.id);c.classList.toggle('free',!phones.has(p.id));if(box.children[i]!==c)box.insertBefore(c,box.children[i]||null)});
 for(const[id,c]of cards){const a=was.get(id),d=a==null?0:a-c.getBoundingClientRect().left;if(Math.abs(d)>4)c.animate([{transform:`translateX(${d}px)`},{transform:'none'}],{duration:320,easing:'cubic-bezier(.2,1.2,.4,1)'})}}
function odds(){if(S.phase==='play')return scores();const e=$('odds'),yes=S.phase==='draw'&&S.played&&gaming()&&waiting().length>1;e.hidden=!yes;if(!yes)return;const w=waiting().map(p=>[p,slipsOf(p.id),pct(p.id)]).sort((a,b)=>b[1]-a[1]),max=w[0][1];
 e.replaceChildren(el('h3','',T('Chance to be next')),...w.slice(0,8).map(([p,k,c],i)=>{const d=el('div','odd'),n=el('b','',p.name),bar=el('span'),v=el('i','',c);n.dir='auto';bar.style.setProperty('--w',k/max);bar.style.setProperty('--c',colorOf(p));d.style.setProperty('--i',i);d.append(n,bar,v);return d}));if(w.length>8)e.append(el('p','',T('and {0} more',w.length-8)))}
let halt=0;
// the score table of the snowball game
function scores(){const e=$('odds'),w=S.players.map(p=>[p,S.score[p.id]||0]).filter(q=>q[1]).sort((a,b)=>b[1]-a[1]);e.hidden=!w.length;if(!w.length)return;
 e.replaceChildren(el('h3','',T('Top scores')),...w.slice(0,8).map(([p,n],i)=>{const d=el('div','odd'),b=el('b','',p.name),bar=el('span'),v=el('i','',N(n));b.dir='auto';bar.style.setProperty('--w',n/w[0][1]);bar.style.setProperty('--c',colorOf(p));d.style.setProperty('--i',i);d.append(b,bar,v);return d}));if(w.length>8)e.append(el('p','',T('and {0} more',w.length-8)))}
async function playRound(){if(busy||(S.phase!=='draw'&&S.phase!=='play'))return;busy=true;const just=S.phase==='play';$('real').hidden=$('zero').hidden=true;const me=++halt,i=S.rnd%Range.ROUNDS.length,r=Range.ROUNDS[i];FX.wake();FX.clear();seed=rand(2**31);$('bill').classList.remove('on');got={};streak={};once={};for(const c of cards.values())c.remove();cards.clear();
 const free=waiting().filter(p=>!phones.has(p.id));solo=free[0]?.id||null;$('pick').hidden=$('skip').hidden=$('left').hidden=$('odds').hidden=$('undo').hidden=true;document.body.classList.add('round');Santa.rest();say('');tally();
 $('noPhone').hidden=!free.length;$('rT').textContent=T(r.t);$('rS').textContent=T(r.s);$('rL').replaceChildren(...r.show.map(k=>{const d=el('div',Range.POINTS[k]<0?'bad':''),m=new Image();m.src='t-'+k+'.webp';m.alt=k;d.append(m,el('b','',SIGN(Range.POINTS[k])));return d}));$('intro').hidden=false;
 Round.start({i,seed,n:crew(),lv:S.rnd});FX.reveal();FX.whoosh();sync();const ok=()=>me===halt;
 $('intro').classList.remove('count');FX.prepare();await sleep((Range.LEAD-5)*1000);for(const n of[5,4,3,2,1]){if(!ok())return;$('intro').classList.add('count');$('rN').textContent=N(n);play($('rN'),'beat',960);FX.count(n);FX.tick();await sleep(1000)}if(!ok())return;
 $('rN').textContent='';$('intro').hidden=true;if(!FX.jingle(Range.LEN))FX.horn();big(T('Throw!'));setTimeout(()=>ok()&&Round.on&&say(''),900);
 const end=performance.now()+Range.LEN*1000;for(let n=5;n;n--){await sleep(Math.max(0,end-performance.now()-n*1000));if(!ok())return;FX.tick(true);const e=$('last');e.textContent=N(n);play(e,'beat',900)}await sleep(Math.max(0,end-performance.now()));if(!ok())return;
 $('last').textContent='';FX.hush();FX.over();FX.claps(1.8,.16);S.rnd++;$('shout').style.setProperty('--top','42%');const best=Math.max(0,...Object.values(got)),top=Object.keys(got).filter(k=>got[k]===best).map(name).filter(Boolean);ribbon(T('Time!'),best&&top.length?T('{0} scored the most: {1}',list(top.slice(0,3)),best):T(just?'Nobody scored this time':'Now Santa counts the slips'),false,2300);FX.clear();await sleep(700);if(!ok())return;Round.stop();
 // every slip a player earned flies into the sack
 if(just){await sleep(1500);if(!ok())return;Santa.laugh();FX.cheer(2);FX.confetti(innerWidth*.74,innerHeight*.3,120);endRound(true);return}
 await sleep(1300);if(!ok())return;const[sx,sy]=Santa.ok?Santa.where(1390,640):[innerWidth*.72,innerHeight*.62];let at=0;const w=waiting().slice().sort((a,b)=>slipsOf(b.id)-slipsOf(a.id)),few=p=>Math.min(10,1+Math.floor((slipsOf(p.id)-START)/5)),gap=Math.min(.085,2.4/w.reduce((n,p)=>n+few(p),0));for(const p of w){const c=cards.get(p.id);if(!c)continue;const[x,y]=mid(c);for(let k=few(p);k--;at+=gap)FX.post(Math.min(x,innerWidth-40),y,sx,sy,p.name,at,k%3?null:()=>Santa.thud(sx,sy))}
 await sleep(at*1000+900);if(!ok())return;endRound(true)}
function endRound(done){halt++;Round.stop();FX.hush();document.body.classList.remove('round');$('intro').hidden=true;$('last').textContent='';for(const c of cards.values())c.remove();cards.clear();S.played=S.played||done;busy=false;render()}
$('skip').onclick=()=>{if(busy)return;S.played=true;render()};
$('stopB').onclick=()=>{if(Round.on||document.body.classList.contains('round'))endRound(true)};
let recent=[],lastStorm=0,lastBack=0;
function pop(x,y,t,c){const e=el('div','pop',t);if(c)e.style.color=c;e.style.left=x+'px';e.style.top=y+'px';$('crowd').append(e);setTimeout(()=>e.remove(),1300)}
function struck(x,y,p){const t=Date.now();recent=recent.filter(q=>t-q.t<14000);
 if(!onSanta()){const g=document.elementsFromPoint(x,y).map(e=>e.closest?.('.g')).find(Boolean)||slots.map(o=>o.b).find(b=>{const r=b.getBoundingClientRect();return r.width&&x>r.left&&x<r.right&&y>r.top&&y<r.bottom});if(g&&!busy)play(g,'hit',560);recent.push({t})}
 else{const[u,v]=inPhoto(x,y),face=((u-690)/195)**2+((v-250)/215)**2<1,puff=((u-335)/95)**2+((v-400)/95)**2<1,body=u>150&&u<1250&&v>380;
  const n=puff?5:face?3:body?1:0;const real=!gaming()||S.phase==='lobby';if(n){Santa.hit(face||puff?1:.35,u<690?1:-1);if(!Santa.ok)play($('world'),'thud',460);if(real&&p){S.score={...S.score,[p.id]:(S.score[p.id]||0)+n};save();ranks();sync()}pop(x,y-30,real?(puff?T('Pom pom!')+' ':'')+SIGN(n):T(puff?'Pom pom!':face?'Right in the face!':'Bonk!'));if(n>2)FX.yay()}recent.push({t,n});if(face){FX.oof();faced(p)}}
 if(recent.length>=14&&t-lastStorm>45000&&t-lastBack>6000&&!busy){lastStorm=t;recent=[];FX.gust();setTimeout(FX.gust,900);$('shout').style.setProperty('--top','50%');ribbon(T('Snowstorm!'),T('Everyone is throwing at once'),true)}
}
// three snowballs in the face, and Santa throws a huge one back at whoever threw last
let faces=0;
function faced(p){const t=Date.now();faces++;if(faces<3||t-lastBack<7000||t-lastStorm<3500||(busy&&!Round.live)||(Round.on&&Round.time>Range.LEN-4)||paused()||!onSanta())return;lastBack=t;faces=0;recent=[];setTimeout(()=>strikeBack(p),450)}
function strikeBack(p){if((busy&&!Round.live)||paused()||!onSanta())return;Santa.laugh();FX.haha(p?.name);const r=$('santa').getBoundingClientRect(),up=document.body.dataset.view==='finale',m=Math.min(innerWidth,innerHeight);
 setTimeout(()=>FX.ball({x0:r.left+r.width*(up?.75:.66),y0:r.top+r.height*(up?.34:.62),x1:innerWidth*(Round.on?.3+Math.random()*.4:S.phase==='lobby'?.42:.5),y1:innerHeight*.46,r0:9,r1:m*(Round.on?.2:.27),d:.62,stick:true,life:Round.on?2.4:4.2,who:T('Ha ha ha!')+(p?'\n'+p.name:''),done:()=>{play($('app'),'jolt',500);FX.crash(.2)}}),650);
 // the same ball flies at the phone of the one who threw last, and at nobody else's
 if(p)tell(p.id,{back:1})}
function ranks(){const e=$('ranks'),top=Object.entries(S.score).filter(([i])=>name(i)).sort((a,b)=>b[1]-a[1]).slice(0,3);e.replaceChildren(...(top.length?[el('b','',T('Snowball practice')),...top.map(([i,n])=>{const d=el('span','',name(i));d.dir='auto';d.append(el('i','',N(n)));return d})]:[el('span','tip',T('Click Santa or the ornaments.'))]))}
// bribes from the phones, shown on the TV
const canTip=p=>S.balls&&S.bribe&&(S.phase==='lobby'||(S.phase==='draw'&&waiting().length>1&&waiting().includes(p)));
const jar=[],tipped=new Map();let billOn=false;
function tip(p,v){const n=Math.round(Number(v)),t=Date.now();if(!canTip(p)||!(n>=10&&n<=9999)||t-(tipped.get(p.id)||0)<2500)return;tipped.set(p.id,t);S.paid={...S.paid,[p.id]:(S.paid[p.id]||0)+n};save();jar.push([p.name,n]);if(jar.length>8)jar.shift();showTip()}
function showTip(){if(billOn||!jar.length||busy||unwrapping!=null||paused()||!['lobby','draw'].includes(S.phase))return;billOn=true;const[who,n]=jar.shift(),e=$('bill');e.querySelector('b').textContent=who;e.style.setProperty('--z',Math.min(1,11/[...who].length));e.querySelector('span').textContent=T('{0} paid {1} to get a higher chance!',who,USD(n));for(const i of e.querySelectorAll('i'))i.textContent=USD(n);
 e.classList.remove('on');void e.offsetWidth;e.classList.add('on');FX.cash();FX.money(Math.min(70,16+Math.round(n/4)));if(onSanta()){Santa.laugh();setTimeout(FX.hoho,900)}setTimeout(()=>{e.classList.remove('on');billOn=false;setTimeout(showTip,250)},jar.length?2900:4200)}
function bubble(who,t){const e=el('div','say'),b=el('b','',who);b.dir='auto';e.append(b,t);FX.click();e.style.left=6+Math.random()*68+'%';e.style.setProperty('--r',(Math.random()*8-4)+'deg');$('crowd').append(e);FX.paper();setTimeout(()=>e.remove(),4200);while($('crowd').children.length>14)$('crowd').firstChild.remove()}
function poll(){const v=Object.values(S.votes),n=v.length,st_=v.filter(x=>x==='s').length,e=$('poll');e.hidden=!n||S.phase!=='turn'||mustOpen();if(e.hidden)return;e.style.setProperty('--s',(st_+.35)/(n+.7));e.children[0].textContent=T('Open {0}',n-st_);e.children[1].textContent=T('Steal {0}',st_)}
// on the big screen, any click that isn't on a control is a snowball too
addEventListener('pointerdown',()=>FX.wake(),{capture:true});addEventListener('keydown',()=>FX.wake(),{capture:true});addEventListener('click',e=>{if(e.target.closest('button:not(.g,.card),.sw'))FX.click()});
addEventListener('pointerdown',e=>{if(e.button||unwrapping!=null||document.querySelector('dialog[open]')||!S.balls||paused()||(Round.on&&!Round.live)||e.target.closest('button:not(:disabled),input,a,label,nav,form,#qr,#slips li,.tag'))return;FX.wake();const x=e.clientX,y=e.clientY,p=Round.on?S.players.find(q=>q.id===solo):null;if(p){const t=performance.now();if(t-lastClick<430)return;lastClick=t;Round.aim(p.id,x,y,colorOf(p),p.name,(streak[p.id]||0)>=3);Round.fired(p.id)}fling(x,y,p)});let lastClick=0;
function openPeer(){if(peer||!window.Peer||!/(^|\.)github\.io$|^localhost$/.test(location.hostname))return;
 const abc='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';S.code??=[...crypto.getRandomValues(new Uint8Array(8))].map(b=>abc[b%32]).join('');save();
 const me=peer=new Peer('santa-elephant-'+S.code,window.SANTA_PEER||{});
 me.on('open',()=>{tries=0;showQR('join.html?v='+VER+(FARSI?'&lang=fa':'')+'#'+S.code)});
 me.on('disconnected',()=>setTimeout(()=>{if(peer===me&&!me.destroyed)try{me.reconnect()}catch{}},2000));
 me.on('error',e=>{if(peer!==me||me.open||e.type==='peer-unavailable')return;peer=null;me.destroy();if(e.type==='unavailable-id'&&++tries>6){S.code=null;tries=0}setTimeout(openPeer,3500)});
 me.on('connection',c=>{const md=c.metadata||{},from=c.peer,no=x=>send(from,{error:x});
  // a direct line when the Wi-Fi allows it, otherwise every message is its own small connection request
  if(md.hi){const p=S.players.find(x=>x.id===md.hi);if(!p){send(from,{reset:1});setTimeout(()=>c.close(),7000);return}link(p,from);sent.delete(from);sync();c.on('open',()=>{lines.set(from,c);sent.delete(from);sync()});c.on('data',d=>hear(from,d));c.on('close',()=>{if(lines.get(from)===c)lines.delete(from)});setTimeout(()=>{if(!c.open)c.close()},15000);return}
  setTimeout(()=>c.close(),7000);
  if(!('name' in md)){hear(from,md);return}
  const n=typeof md.name==='string'?md.name.trim().replace(/\s+/g,' '):'';if(!n||n.length>24)return no(T('Use a name with 1 to 24 letters.'));
  const old=S.players.find(x=>phones.get(x.id)===from);if(old)return send(from,{name:old.name,id:old.id});
  const mine=S.players.find(p=>p.name.toLowerCase()===n.toLowerCase()&&!phones.has(p.id));if(mine){link(mine,from);render();send(from,{name:mine.name,id:mine.id});return}
  if(S.phase!=='lobby'&&(busy||unwrapping!=null))return no(T('A round is running. Try again in a moment.'));if(S.phase==='final'||S.phase==='done')return no(T('The game is almost over. Ask the host to add you.'));if(S.players.length>=60)return no(T('The sack is full.'));
  if(S.players.some(p=>p.name.toLowerCase()===n.toLowerCase()))return no(T('{0} is already in the sack. Add your last initial.',n));
  const p={id:uid(),name:n};S.players.push(p);link(p,from);render();send(from,{name:n,id:p.id})})}

// ---------- controls ----------
$('addF').onsubmit=async e=>{e.preventDefault();FX.wake();const v=$('nm').value;if(api&&S.room&&v.trim()){try{const r=await call(`rooms/${S.room.code}/players`,'POST',{name:v}),j=await r.json();$('nmE').textContent=r.ok?'':j.error;if(r.ok){if(!S.players.some(p=>p.id===j.id))S.players.push({id:j.id,name:j.name,remote:true});$('nm').value='';render()}}catch{$('nmE').textContent=T("Couldn't add that name. Check the connection and try again.")}}else if(addPlayer(v,'nmE'))$('nm').value='';$('nm').focus()};
$('nm').oninput=()=>$('nmE').textContent='';$('late').oninput=()=>$('lateE').textContent='';
$('justPlay').onclick=()=>{if(!S.players.length){$('nmE').textContent=T('Add a player first.');$('nm').focus();return}FX.wake();FX.gust();S.score={};S.luck={};S.rnd=0;S.phase='play';S.view='stage';render()};
$('zero').onclick=()=>{S.score={};S.luck={};S.rnd=0;render()};
// from the snowball game to the real thing: every point goes back to zero
$('real').onclick=()=>{if(busy)return;if(S.players.length<2){$('lateB').click();return}FX.gust();FX.reveal();S.score={};S.luck={};S.pal={};S.guess={};S.rnd=0;S.played=false;S.phase='draw';render();$('shout').style.setProperty('--top','42%');ribbon(T('Now for real!'),T('All points are back to zero'),false,2300)};
$('start').onclick=()=>{if(S.players.length<2){$('nmE').textContent=T('Add at least two players to start.');$('nm').focus();return}if(api&&S.room)call('rooms/'+S.room.code+'/close','POST',{}).catch(()=>{});FX.wake();FX.gust();S.score={};S.luck={};S.pal={};S.phase='draw';S.view='stage';render()};
$('undo').onclick=()=>{if(busy)return;const h=S.hist.pop();if(!h)return;Object.assign(S,JSON.parse(h));S.view=S.phase==='draw'?(shown==='board'?'board':'stage'):'board';S.votes={};render()};
$('lateB').onclick=()=>{$('late').value='';$('lateE').textContent='';$('lateD').showModal()};$('lateF').onsubmit=e=>{e.preventDefault();if(!busy&&addPlayer($('late').value,'lateE')){$('lateD').close();FX.paper()}};
const rules={rOpen:'open',rBack:'back',rFinal:'final',rBalls:'balls',rGame:'game',rBribe:'bribe',rMirror:'mirror'},syncRules=()=>{for(const k in rules)$(k).checked=S[rules[k]];$('backRow').hidden=S.open;$('gameRow').hidden=$('bribeRow').hidden=!S.balls;$('mirrorRow').hidden=!S.balls||!S.game};
for(const k in rules)$(k).onchange=e=>{S[rules[k]]=e.target.checked;save();syncRules()};$('langB').onclick=()=>{try{localStorage.setItem('santa-lang',FARSI?'en':'fa')}catch{}location.href=location.pathname+'?lang='+(FARSI?'en':'fa')};$('rulesB').onclick=()=>{syncRules();$('rulesD').showModal()};
$('soundB').onclick=()=>{S.sound=!S.sound;FX.sound=S.sound;render();if(S.sound){FX.reconnect();FX.reveal()}};
// the carol plays between rounds. During a round the faster music takes over
const carolNow=()=>FX.music(S.sound&&S.music&&!document.body.classList.contains('round'));setInterval(carolNow,300);
const showMusic=()=>{$('musicB').setAttribute('aria-pressed',S.music);$('musicB').classList.toggle('off',!S.music)};$('musicB').onclick=()=>{S.music=!S.music;save();showMusic();carolNow()};
$('testB').onclick=()=>{S.sound=FX.sound=true;save();FX.reconnect();FX.horn();setTimeout(FX.reveal,1000);const t=$('testT');t.hidden=false;t.textContent=T('Playing bells now. No sound? Quit the browser, choose the laptop’s speakers, and open it again.');$('offT').hidden=true;$('waves').style.display='';$('mute').style.display='none'};
// browsers keep a page silent until the first click, so say so instead of just being quiet
const loud=()=>{$('quietT').hidden=true};if(S.sound&&navigator.userActivation?.hasBeenActive===false)$('quietT').hidden=false;for(const t of['click','keydown','touchend'])addEventListener(t,()=>{loud();FX.wake()},{capture:true});document.addEventListener('visibilitychange',()=>{if(!document.hidden)FX.wake()});
$('fullB').hidden=!document.documentElement.requestFullscreen;$('fullB').onclick=()=>{(document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen())?.catch?.(()=>{})};
function askReset(){if(busy)return;const n=S.players.length;$('rp').textContent=T(S.phase==='lobby'?'This takes every name out of the sack.':'This clears every gift and every steal. You can’t undo it.');$('rSame').hidden=S.phase==='lobby'||!n;$('resetD').showModal()}
function restart(keep){halt++;Round.stop();FX.hush();document.body.classList.remove('round');$('intro').hidden=true;$('last').textContent='';for(const c of cards.values())c.remove();cards.clear();const{open,back,final,balls,sound,code,game,bribe,mirror,music}=S,players=keep?S.players.map(p=>({id:p.id,name:p.name,from:p.from})):[];if(!keep){for(const p of S.players)tell(p.id,{reset:1});phones.clear();sent.clear()}
 S={...fresh(),open,back,final,balls,sound,code,game,bribe,mirror,music,players};dropped=false;busy=false;shape='';slots.length=0;$('shelves').replaceChildren();$('resetD').close();FX.gust();if(api){$('join').hidden=true;openRoom()}render();if(!keep)$('nm').focus()}
$('resetB').onclick=askReset;$('rSame').onclick=()=>restart(true);$('rAll').onclick=()=>restart(false);
for(const b of document.querySelectorAll('[data-close]'))b.onclick=()=>b.closest('dialog').close();
for(const d of document.querySelectorAll('dialog'))d.onclick=e=>{if(e.target===d)d.close()};

// ---------- small signs of life ----------
const L=(id,list)=>{for(const[x,y]of list){const i=el('div','light');i.style.cssText=`left:${x}%;top:${y}%;animation-delay:-${(Math.random()*4).toFixed(1)}s;animation-duration:${(2.4+Math.random()*3).toFixed(1)}s`;$(id).append(i)}};
L('santa',[[14.4,1.8],[13.3,5.7],[20.3,9.4],[18.3,12.8],[14.2,27.5],[10.8,27.8],[7.2,29],[4.4,26.9],[1.6,51.4],[5.5,65],[1,70.2],[4.2,88.2]]);
L('night',[[14.3,2.1],[37.4,4.1],[28.9,8.2],[18.2,13],[23.2,14.5],[10.6,27.8],[19.6,33.3],[23.5,36.1],[27.7,37.5],[46.6,38],[17.7,39.8],[45.4,45.9],[52.5,49],[20.8,59.6],[52.8,59.5],[45.3,62.1],[5.8,65.9],[60.1,74.8],[46.6,86.6],[54.1,90.2]]);
if(matchMedia('(hover:hover)').matches&&!FX.still()){let tx=0,ty=0,x=0,y=0,run=false;const step=()=>{x+=(tx-x)*.06;y+=(ty-y)*.06;$('world').style.setProperty('--px',x.toFixed(3));$('world').style.setProperty('--py',y.toFixed(3));run=Math.abs(tx-x)+Math.abs(ty-y)>.004;if(run)requestAnimationFrame(step)};addEventListener('pointermove',e=>{tx=e.clientX/innerWidth-.5;ty=e.clientY/innerHeight-.5;if(!run){run=true;requestAnimationFrame(step)}})}
var ready=false;FX.sound=S.sound;if(['turn','final'].includes(S.phase))S.view='board';render();ready=true;openRoom();
Santa.ready.then(ok=>{if(!ok)return;st.remove('dig','show');if(shown==='finale')Santa.pull(T('Merry\nChristmas!'))});
}
