const S=['♠','♥','♣','♦'],N=['😎 شما','🤖 حریف راست','🤝 یار شما','👾 حریف چپ'],R={11:'J',12:'Q',13:'K',14:'A'};
const $=i=>document.getElementById(i),sleep=t=>new Promise(r=>setTimeout(r,t*cfg.speed));
let bidding=null,live=null,last=[],lastWin=0,lord=0,H=[[],[],[],[]],trump=null,trick=[],turn=-1,score=[0,0],won=[0,0],game,info='';
const say=t=>$('msg').textContent=t,team=p=>p%2;
const eff=c=>c.s==4?trump:c.s;
const deck=(jokers)=>{let d=jokers?[{s:4,r:15},{s:4,r:16}]:[];for(let s=0;s<4;s++)for(let r=2;r<15;r++)d.push({s,r});for(let i=d.length-1;i;i--){let j=Math.random()*(i+1)|0;[d[i],d[j]]=[d[j],d[i]]}return d};
const sort=h=>h.sort((a,b)=>b.s==4?(a.s==4?b.r-a.r:1):a.s==4?-1:a.s-b.s||b.r-a.r);
const PIPS={2:'b1 b7',3:'b1 b4 b7',4:'a1 c1 a7 c7',5:'a1 c1 b4 a7 c7',6:'a1 c1 a4 c4 a7 c7',7:'a1 c1 b2.5 a4 c4 a7 c7',8:'a1 c1 b2.5 a4 c4 b5.5 a7 c7',9:'a1 c1 a3 c3 b4 a5 c5 a7 c7',10:'a1 c1 b2 a3 c3 a5 c5 b6 a7 c7'};
const txt=(x,y,size,v,extra='')=>`<text x="${x}" y="${y}" font-size="${size}" text-anchor="middle" dominant-baseline="central" fill="currentColor" ${extra}>${v}</text>`;
function figure(r){
 const robe=r==13?'#8d1f2d':r==12?'#6b2f8a':r==11?'#1f5c8d':'#2c7a4b';
 const hat=r==13?'<path d="M34 50V30l8 9 8-13 8 13 8-9v20z" fill="#e8b530" stroke="#7a5a10"/>'
  :r==12?'<path d="M32 74Q26 36 50 38T68 74L62 56H38z" fill="#5a3418"/><path d="M38 46l4-13 8 9 8-9 4 13z" fill="#e8b530" stroke="#7a5a10"/>'
  :r==11?'<path d="M34 50Q36 30 62 36l6 14z" fill="#2c7a4b"/><path d="M60 38q14-16 20-6-10 0-16 12z" fill="#e8b530"/>'
  :'<path d="M34 50Q20 26 30 30q14 4 20 16 6-28 14-22 4 6-2 18 14-8 18 2-8 0-14 8z" fill="#b3202e"/><g fill="#e8b530"><circle cx="30" cy="30" r="4"/><circle cx="62" cy="24" r="4"/><circle cx="80" cy="44" r="4"/></g>';
 return `<rect x="21" y="18" width="58" height="104" rx="5" fill="#f4e3b5" stroke="#c9a44c" stroke-width="2"/><path d="M24 121q2-42 26-42t26 42z" fill="${robe}"/><path d="M42 80l8 24 8-24z" fill="#e8b530"/><circle cx="50" cy="62" r="15" fill="#f1c7a1"/>${hat}<g fill="#222"><circle cx="44" cy="60" r="2"/><circle cx="56" cy="60" r="2"/></g>`
  +(r==13?'<path d="M36 66q2 24 14 26 12-2 14-26-14 10-28 0z" fill="#7b5a3a"/>':'<path d="M44 69q6 5 12 0" fill="none" stroke="#8d1f2d" stroke-width="2"/>');
}
function art(c){
 if(FACES[c.s+'-'+c.r])return `<img src="${FACES[c.s+'-'+c.r]}" alt="${R[c.r]}${S[c.s]}">`;
 if(c.s==4)return `<svg viewBox="0 0 100 140">${figure(0)}${txt(50,111,16,'JOKER','style="fill:#fff"')}${txt(11,14,20,'★')}${txt(89,126,20,'★')}</svg>`;
 const r=R[c.r]||c.r,s=S[c.s]+'\uFE0E',corner=txt(11,13,19,r)+txt(11,31,17,s);
 let mid=c.r==14?txt(50,72,62,s):c.r>10?figure(c.r)+txt(50,107,22,s,'style="fill:#fff"'):PIPS[c.r].split(' ').map(p=>txt({a:31,b:50,c:69}[p[0]],16+p.slice(1)*15.5-8,21,s)).join('');
 return `<svg viewBox="0 0 100 140">${mid}${corner}<g transform="rotate(180 50 70)">${corner}</g></svg>`;
}
function card(c,tag='div'){let e=document.createElement(tag);e.className='card'+((c.s<4?c.s%2:c.r==16)?' red':'');e.innerHTML=art(c);return e}
function draw(pick,legal,sel=[]){
 $('us').textContent=score[0];$('them').textContent=score[1];
 $('trump').textContent=trump==null?'؟':S[trump];$('trump').className=trump%2?'red':'';
 $('wus').textContent=`دست: ${won[0]}`;$('wthem').textContent=`دست: ${won[1]}`;
 $('info').textContent=info;drawLive();$('prev').disabled=!last.length;
 for(let p=0;p<4;p++){let e=$('p'+p),k=team(p),n=won[k];e.textContent=`${N[p]} (${H[p].length})`;e.classList.toggle('turn',p==turn);
  if(bidding&&bidding.said[p]){let s=document.createElement('em');s.className='say'+(bidding.said[p]=='پاس'?' pass':'');s.textContent=bidding.said[p];e.append(s)}
  if(n&&p==pileSeat(k)){let d=document.createElement('div');d.className='pile';d.innerHTML='<i></i>'.repeat(n)+`<b>${k?'تیم حریف':'تیم ما'}: ${n} دست</b>`;e.append(d)}}
 $('trick').replaceChildren(...trick.map(t=>{let e=card(t.c);e.classList.add('s'+t.p);return e}));
 if(bidding){let d=document.createElement('div');d.id='auction';d.dir='rtl';d.innerHTML=bidding.boss==null?'<small>خواندن شروع شد</small><b>100</b><small>شروع از ۱۰۰ تا ۲۰۰</small>':`<small>${bidding.done?'حاکم شد':'بالاترین خوانده'}</small><b>${bidding.bid}</b><small>${N[bidding.boss]}</small>`;$('trick').append(d)}
 $('hand').style.setProperty('--n',Math.max(H[0].length,2));
 $('hand').replaceChildren(...H[0].map((c,i)=>{let e=card(c,'button'),m=i-(H[0].length-1)/2,step=Math.min(4.5,52/H[0].length);
  e.style.setProperty('--a',m*step+'deg');e.style.setProperty('--y',m*m*step*.22+'px');c.el=e;if(sel.includes(c))e.classList.add('sel');if(pick){e.disabled=legal&&!legal.includes(c);e.onclick=()=>pick(c)}return e}));
}
const pileSeat=k=>(lord+(k==team(lord)?2:1))%4;
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
let mute=false,ac;
function unlock(){
 try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch{}
 ac=ac||new (window.AudioContext||window.webkitAudioContext)();if(ac.state!='running')ac.resume();
}
['pointerdown','touchend','click','keydown'].forEach(e=>addEventListener(e,unlock,true));
function snap(){
 if(mute||!ac)return;
 let n=ac.sampleRate*.11|0,buf=ac.createBuffer(1,n,ac.sampleRate),d=buf.getChannelData(0);
 for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.min(1,i/150)*(1-i/n)**5;
 let src=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();
 src.buffer=buf;f.type='bandpass';f.frequency.value=2600;f.Q.value=.8;g.gain.value=1.1;
 src.connect(f).connect(g).connect(ac.destination);src.start();
}
function move(el,rect,back){
 let a=el.getBoundingClientRect(),x=rect.x+rect.width/2-a.x-a.width/2,y=rect.y+rect.height/2-a.y-a.height/2;
 let far={transform:`translate(${x}px,${y}px) rotate(${back?180:-40}deg) scale(${back?.3:.8})`},mid={transform:`translate(${x/2}px,${y/2-40}px) rotateX(55deg) rotate(${back?90:-15}deg) scale(1.35)`,offset:.5};
 return el.animate(back?[{},mid,far]:[far,mid,{}],{duration:calm?1:500*cfg.speed,easing:'ease-in-out',fill:back?'forwards':'none'}).finished;
}
function showLast(){
 let w=lastWin;$('lastcards').replaceChildren(...last.map(x=>{let d=document.createElement('figure');d.append(card(x.c),N[x.p]+(x.p==w?' 🏆':''));return d}));$('dlg').showModal();
}
function drawLive(){
 for(let k=0;k<2;k++){
  const box=$('box'+k);box.hidden=!live;if(!live)continue;
  const{a,bid,got}=live,need=k==a?bid:205-bid,ok=got[k]>=need,lost=got[1-k]>=(k==a?205-bid:bid);
  box.className='prog'+(ok?' ok':lost?' lost':'');
  box.innerHTML=`<i><u style="width:${Math.min(100,got[k]/need*100)}%"></u></i>`+(ok?(k==a?'رسید ✓':'منفی شد ✓'):lost?'✗':`${need-got[k]} ${k==a?'تا قرارداد':'تا منفی'}`);
 }
}
function ask(opts){return new Promise(res=>$('bar').replaceChildren(...opts.map(([t,v])=>{let b=document.createElement('button');b.textContent=t;b.onclick=()=>{$('bar').replaceChildren();res(v)};return b})))}
const power=(c,lead)=>eff(c)==trump?100+c.r:eff(c)==lead?c.r:0;
const best=()=>trick.reduce((a,b)=>power(b.c,eff(trick[0].c))>power(a.c,eff(trick[0].c))?b:a);
const legal=p=>{if(!trick.length)return trump==null?H[p].filter(c=>c.s<4):H[p];let f=H[p].filter(c=>eff(c)==eff(trick[0].c));return f.length?f:H[p]};
let hist=[],seen=new Set(),voids=[];
const key=c=>c.s*100+c.r,reset=()=>{hist=[];seen=new Set();voids=[0,1,2,3].map(()=>new Set())};
function isBoss(c,p){
 let s=eff(c),all=deck(game==shelem);
 return !all.some(x=>eff(x)==s&&x.r+(x.s==4?100:0)>c.r+(c.s==4?100:0)&&!seen.has(key(x))&&!H[p].some(y=>key(y)==key(x)));
}
function ai(p){
 const pts=c=>game==shelem?points(c):0,foes=[(p+1)%4,(p+3)%4],mate=(p+2)%4;
 const cost=c=>(eff(c)==trump?100:0)+pts(c)*3+c.r+(isBoss(c,p)?30:0);
 let L=[...legal(p)].sort((a,b)=>cost(a)-cost(b));
 const cut=s=>foes.some(f=>voids[f].has(s)&&!voids[f].has(trump));
 if(!trick.length){
  if(trump==null){let s=strong(H[p]),m=H[p].filter(c=>c.s==s).sort((a,b)=>b.r-a.r);
   if(H[p].filter(c=>c.s==4).length==2)return m[0];
   return m.find(c=>c.r==13||c.r==12)||[...m].reverse().find(c=>!points(c))||m[m.length-1]}
  let sure=L.find(c=>eff(c)!=trump&&isBoss(c,p)&&!cut(eff(c)));if(sure)return sure;
  if(game==shelem&&team(p)==team(lord)&&L.some(c=>c.s==trump&&c.r==14&&!isBoss(c,p))){let low=L.find(c=>c.s==trump&&(c.r==13||c.r==12));if(low)return low}
  let tr=L.find(c=>eff(c)==trump&&isBoss(c,p));
  if(tr&&team(p)==team(lord)&&!foes.every(f=>voids[f].has(trump)))return tr;
  return L.find(c=>eff(c)!=trump&&voids[mate].has(eff(c))&&!voids[mate].has(trump)&&!pts(c))||L.find(c=>eff(c)!=trump&&!cut(eff(c))&&!pts(c))||L[0];
 }
 let w=best(),lead=eff(trick[0].c),last3=trick.length==3;
 let win=L.filter(c=>power(c,lead)>power(w.c,lead));
 if(team(w.p)==team(p)&&(last3||isBoss(w.c,p))){
  let give=L.filter(c=>eff(c)!=trump&&pts(c)&&!isBoss(c,p)).sort((a,b)=>pts(b)-pts(a))[0];return give||L[0];
 }
 if(win.length){
  if(last3)return win.sort((a,b)=>(eff(a)==trump)-(eff(b)==trump)||pts(b)-pts(a)||a.r-b.r)[0];
  let sure=win.find(c=>isBoss(c,p));if(sure)return sure;
  let safe=win.filter(c=>!pts(c));
  if(safe.length&&(trick.length==2||eff(safe[0])!=lead))return trick.length==2?safe.sort((a,b)=>b.r-a.r)[0]:safe[0];
 }
 return L.find(c=>!pts(c)||isBoss(c,p))||L[0];
}
async function deal(){
 draw();if(calm)return;
 const from=$('trick').getBoundingClientRect();
 for(let i=0;i<12;i++){
  let e=document.createElement('i'),to=$('p'+i%4).getBoundingClientRect();e.className='fly';
  e.style.left=from.x+from.width/2-20+'px';e.style.top=from.y+from.height/2-28+'px';document.body.append(e);
  e.animate([{},{transform:`translate(${to.x+to.width/2-from.x-from.width/2}px,${to.y-from.y-from.height/2}px) rotate(360deg) scale(.5)`}],{duration:350,fill:'forwards'}).finished.then(()=>e.remove());
  snap();await sleep(80);
 }
 await sleep(300);
}
async function playTrick(p){
 trick=[];
 for(let i=0;i<4;i++){turn=(p+i)%4;draw();let c;
  if(turn==0){say(trump==null?'اولین کارتی که بندازی حکم می‌شه':'نوبت شماست');c=await new Promise(r=>draw(r,legal(0)))}else{await sleep(550);c=ai(turn)}
  let from=(turn==0?c.el:$('p'+turn)).getBoundingClientRect();
  if(trump==null)trump=c.s;
  H[turn].splice(H[turn].indexOf(c),1);if(trick.length&&eff(c)!=eff(trick[0].c))voids[turn].add(eff(trick[0].c));
  seen.add(key(c));trick.push({p:turn,c});draw();await move($('trick').lastChild,from);snap()}
 let w=best().p;say(team(w)?'تیم حریف این دست رو برد':'تیم ما این دست رو برد');turn=-1;await sleep(800);
 let k=team(w),to=$('p'+pileSeat(k)).getBoundingClientRect();
 await Promise.all([...$('trick').children].map(e=>move(e,to,true)));snap();
 last=trick;lastWin=w;hist.push({cards:trick,w});trick=[];won[k]++;draw();return w;
}
const strong=h=>[0,1,2,3].sort((a,b)=>val(h,b)-val(h,a))[0];
const val=(h,s)=>h.filter(c=>c.s==s).reduce((v,c)=>v+10+c.r,0);
async function chooseTrump(p){
 if(p)return strong(H[p]);
 say('حکم را انتخاب کنید');draw();return ask(S.map((s,i)=>[s,i]));
}
async function hokm(){
 let hakem=Math.random()*4|0;
 while(Math.max(...score)<cfg.hokm){
  let d=deck();H=[[],[],[],[]];trick=[];trump=null;won=[0,0];last=[];lord=hakem;turn=-1;info='';
  H[hakem]=d.splice(0,5);sort(H[hakem]);reset();say(`حاکم: ${N[hakem]}`);await deal();draw();await sleep(600);
  trump=await chooseTrump(hakem);
  for(let p=0;p<4;p++){H[p].push(...d.splice(0,13-H[p].length));sort(H[p])}
  let lead=hakem;
  while(Math.max(...won)<7){lead=await playTrick(lead)}
  let w=won[0]==7?0:1,pts=won[1-w]?1:w==team(hakem)?2:3;score[w]+=pts;record(w?0:pts,w?pts:0);if(!w)party(pts>1?'🎉 کُت کردید!':'👏 این دور مال شما!');
  say(`${pts} امتیاز برای ${w?'آنها':'ما'}`);await summary();
  if(w!=team(hakem))hakem=(hakem+1)%4;
 }
}
const points=c=>c.r==16?20:c.r==15?15:c.r==14||c.r==10?10:c.r==5?5:0;
async function shelem(){
 let first=Math.random()*4|0;
 while(Math.max(...score)<cfg.shelem){
  let d=deck(true);H=[0,1,2,3].map(()=>sort(d.splice(0,12)));trick=[];trump=null;won=[0,0];last=[];info='';turn=-1;live=null;
  let bid=95,boss=null,passed=[],p=first;reset();await deal();
  bidding={said:[],bid,boss};const limit=H.map(h=>{let s=strong(h);return 70+h.filter(c=>c.r==14).length*15+h.filter(c=>c.s==s).length*7+h.filter(c=>c.s==4).length*20});
  while(passed.length<3+(boss==null)){
   if(!passed.includes(p)&&p!==boss){turn=p;draw();let yes=false;
    if(bid<200){if(p==0){say(boss==null?'خواندن را شروع کنید':`${N[boss]}: ${bid}`);yes=await ask([[`می‌خوانم ${bid+5}`,true],['پاس',false]])}else{await sleep(900);yes=bid+5<=limit[p]}}
    if(yes){bid+=5;boss=p}else passed.push(p);say(`${N[p]}: ${yes?bid:'پاس'}`);bidding.said[p]=yes?String(bid):'پاس';bidding.bid=bid;bidding.boss=boss;draw()}
   p=(p+1)%4;
  }
  if(boss==null){boss=first;bid=100}
  bidding={said:bidding.said,bid,boss,done:true};turn=-1;draw();say(`${N[boss]} با ${bid} حاکم شد`);await sleep(1800);bidding=null;
  H[boss].push(...d);sort(H[boss]);turn=boss;lord=boss;info=`قرارداد ${bid} (${N[boss]})`;let out=[];
  if(boss==0){
   while(true){say('۶ کارت برای کنار گذاشتن انتخاب کنید');
    let r=await new Promise(res=>{draw(res,null,out);if(out.length==6)ask([['کنار بگذار','ok']]).then(res);else $('bar').replaceChildren()});
    if(r=='ok')break;let i=out.indexOf(r);if(i>=0)out.splice(i,1);else if(out.length<6)out.push(r)}
  }else{let s=strong(H[boss]);out=[...H[boss]].sort((a,b)=>(a.s==s||a.s==4)-(b.s==s||b.s==4)||points(a)-points(b)||a.r-b.r).slice(0,6)}
  H[boss]=H[boss].filter(c=>!out.includes(c));
  let got=[0,0],lead=boss;
  got[team(boss)]=5+out.reduce((v,c)=>v+points(c),0);live={a:team(boss),bid,got};draw();
  while(H[0].length){lead=await playTrick(lead);let t=team(lead);got[t]+=5+last.reduce((v,x)=>v+points(x.c),0);draw()}
  let a=team(boss),b=1-a,res;
  if(won[a]==12)res=400;else if(got[a]>=bid)res=got[a];else res=got[a]<got[b]?-2*bid:-bid;
  score[a]+=res;score[b]+=got[b];record(a?got[b]:res,a?res:got[b]);if(a?res<0:res>0)party(res==400?'🎉 شلم!':'👏 این دور مال شما!');draw();
  say(`امتیاز این دست: ما ${a?got[b]:res}، آنها ${a?res:got[b]}`);await summary();
  first=(first+1)%4;
 }
}
function setMe(n,a){N[0]=`${a} ${n||'شما'}`;$('nm').value=n;$('av').value=a}
function profile(){
 return new Promise(res=>{$('me').showModal();$('me').onclose=()=>{let n=$('nm').value.trim(),a=$('av').value;setMe(n,a);try{localStorage.setItem('me',JSON.stringify([n,a]))}catch{}res()}});
}
try{let m=JSON.parse(localStorage.getItem('me'));if(m)setMe(...m)}catch{}
async function menu(){
 bidding=null;live=null;H=[[],[],[],[]];trick=[];trump=null;won=[0,0];last=[];score=[0,0];turn=-1;info='';draw();say('کدام بازی؟');
 game=await home();await game();
 finish(score[0]>score[1]);say(score[0]>score[1]?'شما بازی را بردید!':'حریف بازی را برد');await ask([['بازی جدید',1]]);menu();
}
menu();
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js');
