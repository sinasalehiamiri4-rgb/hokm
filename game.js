const S=['♠','♥','♣','♦'],N=['شما','حریف راست','یار شما','حریف چپ'],R={11:'J',12:'Q',13:'K',14:'A'};
const $=i=>document.getElementById(i),sleep=t=>new Promise(r=>setTimeout(r,t));
let last=[],lastWin=0,lord=0,H=[[],[],[],[]],trump=null,trick=[],turn=-1,score=[0,0],won=[0,0],game,info='';
const say=t=>$('msg').textContent=t,team=p=>p%2;
const eff=c=>c.s==4?trump:c.s;
const deck=(jokers)=>{let d=jokers?[{s:4,r:15},{s:4,r:16}]:[];for(let s=0;s<4;s++)for(let r=2;r<15;r++)d.push({s,r});for(let i=d.length-1;i;i--){let j=Math.random()*(i+1)|0;[d[i],d[j]]=[d[j],d[i]]}return d};
const sort=h=>h.sort((a,b)=>b.s==4?(a.s==4?b.r-a.r:1):a.s==4?-1:a.s-b.s||b.r-a.r);
function card(c,tag='div'){let e=document.createElement(tag);e.className='card'+((c.s<4?c.s%2:c.r==16)?' red':'');e.innerHTML=c.s==4?'<span>★</span><small>جوکر</small>':`<span>${R[c.r]||c.r}</span><span>${S[c.s]}</span>`;return e}
function draw(pick,legal,sel=[]){
 $('us').textContent=score[0];$('them').textContent=score[1];
 $('trump').textContent=trump==null?'؟':S[trump];$('trump').className=trump%2?'red':'';
 $('info').textContent=info;$('prev').disabled=!last.length;
 for(let p=0;p<4;p++){let e=$('p'+p),k=team(p),n=won[k];e.textContent=`${N[p]} (${H[p].length})`;e.classList.toggle('turn',p==turn);
  if(n&&p==pileSeat(k)){let d=document.createElement('div');d.className='pile';d.innerHTML='<i></i>'.repeat(n)+`<b>${n} دست</b>`;e.append(d)}}
 $('trick').replaceChildren(...trick.map(t=>{let e=card(t.c);e.classList.add('s'+t.p);return e}));
 $('hand').replaceChildren(...H[0].map(c=>{let e=card(c,'button');c.el=e;if(sel.includes(c))e.classList.add('sel');if(pick){e.disabled=legal&&!legal.includes(c);e.onclick=()=>pick(c)}return e}));
}
const pileSeat=k=>(lord+(k==team(lord)?2:1))%4;
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
function move(el,rect,back){
 let a=el.getBoundingClientRect(),x=rect.x+rect.width/2-a.x-a.width/2,y=rect.y+rect.height/2-a.y-a.height/2;
 let far={transform:`translate(${x}px,${y}px) rotate(${back?180:-40}deg) scale(${back?.3:.8})`},mid={transform:`translate(${x/2}px,${y/2-40}px) rotateX(55deg) rotate(${back?90:-15}deg) scale(1.35)`,offset:.5};
 return el.animate(back?[{},mid,far]:[far,mid,{}],{duration:calm?1:500,easing:'ease-in-out',fill:back?'forwards':'none'}).finished;
}
function showLast(){
 let w=lastWin;$('lastcards').replaceChildren(...last.map(x=>{let d=document.createElement('figure');d.append(card(x.c),N[x.p]+(x.p==w?' 🏆':''));return d}));$('dlg').showModal();
}
function ask(opts){return new Promise(res=>$('bar').replaceChildren(...opts.map(([t,v])=>{let b=document.createElement('button');b.textContent=t;b.onclick=()=>{$('bar').replaceChildren();res(v)};return b})))}
const power=(c,lead)=>eff(c)==trump?100+c.r:eff(c)==lead?c.r:0;
const best=()=>trick.reduce((a,b)=>power(b.c,eff(trick[0].c))>power(a.c,eff(trick[0].c))?b:a);
const legal=p=>{if(!trick.length)return H[p];let f=H[p].filter(c=>eff(c)==eff(trick[0].c));return f.length?f:H[p]};
function ai(p){
 let L=[...legal(p)].sort((a,b)=>(eff(a)==trump)-(eff(b)==trump)||a.r-b.r);
 if(!trick.length)return L.find(c=>c.r==14&&eff(c)!=trump)||L[0];
 let w=best(),lead=eff(trick[0].c);
 if(team(w.p)==team(p))return L[0];
 return L.filter(c=>power(c,lead)>power(w.c,lead)).sort((a,b)=>power(a,lead)-power(b,lead))[0]||L[0];
}
async function playTrick(p){
 trick=[];
 for(let i=0;i<4;i++){turn=(p+i)%4;draw();let c;
  if(turn==0){say('نوبت شماست');c=await new Promise(r=>draw(r,legal(0)))}else{await sleep(550);c=ai(turn)}
  let from=(turn==0?c.el:$('p'+turn)).getBoundingClientRect();
  H[turn].splice(H[turn].indexOf(c),1);trick.push({p:turn,c});draw();await move($('trick').lastChild,from)}
 let w=best().p;say(`${N[w]} برد`);turn=-1;await sleep(800);
 let k=team(w),to=$('p'+pileSeat(k)).getBoundingClientRect();
 await Promise.all([...$('trick').children].map(e=>move(e,to,true)));
 last=trick;lastWin=w;trick=[];won[k]++;draw();return w;
}
const strong=h=>[0,1,2,3].sort((a,b)=>val(h,b)-val(h,a))[0];
const val=(h,s)=>h.filter(c=>c.s==s).reduce((v,c)=>v+10+c.r,0);
async function chooseTrump(p){
 if(p)return strong(H[p]);
 say('حکم را انتخاب کنید');draw();return ask(S.map((s,i)=>[s,i]));
}
async function hokm(){
 let hakem=Math.random()*4|0;
 while(Math.max(...score)<7){
  let d=deck();H=[[],[],[],[]];trick=[];trump=null;won=[0,0];last=[];lord=hakem;turn=-1;info='';
  H[hakem]=d.splice(0,5);sort(H[hakem]);say(`حاکم: ${N[hakem]}`);draw();await sleep(900);
  trump=await chooseTrump(hakem);
  for(let p=0;p<4;p++){H[p].push(...d.splice(0,13-H[p].length));sort(H[p])}
  let lead=hakem;
  while(Math.max(...won)<7){lead=await playTrick(lead)}
  let w=won[0]==7?0:1,pts=won[1-w]?1:w==team(hakem)?2:3;score[w]+=pts;
  say(`${pts} امتیاز برای ${w?'آنها':'ما'}`);await ask([['ادامه',1]]);
  if(w!=team(hakem))hakem=(hakem+1)%4;
 }
}
const points=c=>c.r==16?20:c.r==15?15:c.r==14||c.r==10?10:c.r==5?5:0;
async function shelem(){
 let first=Math.random()*4|0;
 while(Math.max(...score)<1165){
  let d=deck(true);H=[0,1,2,3].map(()=>sort(d.splice(0,12)));trick=[];trump=null;won=[0,0];last=[];info='';turn=-1;
  let bid=95,boss=null,passed=[],p=first;draw();
  const limit=H.map(h=>{let s=strong(h);return 70+h.filter(c=>c.r==14).length*15+h.filter(c=>c.s==s).length*7+h.filter(c=>c.s==4).length*20});
  while(passed.length<3+(boss==null)){
   if(!passed.includes(p)&&p!==boss){turn=p;draw();let yes=false;
    if(bid<200){if(p==0){say(boss==null?'خواندن را شروع کنید':`${N[boss]}: ${bid}`);yes=await ask([[`می‌خوانم ${bid+5}`,true],['پاس',false]])}else{await sleep(500);yes=bid+5<=limit[p]}}
    if(yes){bid+=5;boss=p}else passed.push(p);say(`${N[p]}: ${yes?bid:'پاس'}`)}
   p=(p+1)%4;
  }
  if(boss==null){boss=first;bid=100}
  H[boss].push(...d);sort(H[boss]);turn=boss;lord=boss;info=`قرارداد ${bid} (${N[boss]})`;let out=[];
  if(boss==0){
   while(true){say('۶ کارت برای کنار گذاشتن انتخاب کنید');
    let r=await new Promise(res=>{draw(res,null,out);if(out.length==6)ask([['کنار بگذار','ok']]).then(res);else $('bar').replaceChildren()});
    if(r=='ok')break;let i=out.indexOf(r);if(i>=0)out.splice(i,1);else if(out.length<6)out.push(r)}
  }else{let s=strong(H[boss]);out=[...H[boss]].sort((a,b)=>(a.s==s||a.s==4)-(b.s==s||b.s==4)||points(a)-points(b)||a.r-b.r).slice(0,6)}
  H[boss]=H[boss].filter(c=>!out.includes(c));
  trump=await chooseTrump(boss);
  let got=[0,0],lead=boss;
  got[team(boss)]=5+out.reduce((v,c)=>v+points(c),0);
  while(H[0].length){lead=await playTrick(lead);let t=team(lead);got[t]+=5+last.reduce((v,x)=>v+points(x.c),0)}
  let a=team(boss),b=1-a,res;
  if(won[a]==12)res=400;else if(got[a]>=bid)res=got[a];else res=got[a]<got[b]?-2*bid:-bid;
  score[a]+=res;score[b]+=got[b];draw();
  say(`امتیاز این دست: ما ${a?got[b]:res}، آنها ${a?res:got[b]}`);await ask([['ادامه',1]]);
  first=(first+1)%4;
 }
}
async function menu(){
 H=[[],[],[],[]];trick=[];trump=null;won=[0,0];last=[];score=[0,0];turn=-1;info='';draw();say('کدام بازی؟');
 game=await ask([['حکم',hokm],['شلم',shelem]]);await game();
 say(score[0]>score[1]?'شما بازی را بردید!':'حریف بازی را برد');await ask([['بازی جدید',1]]);menu();
}
menu();
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js');
