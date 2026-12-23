const load=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},keep=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
const cfg=Object.assign({speed:1,felt:'#1d8a72',back:'#b3202e',hokm:7,shelem:1165},load('cfg',{})),stats=load('stats',{w:0,l:0});
let rounds=[];
const el=i=>document.getElementById(i);
function look(){document.body.style.setProperty('--felt',cfg.felt);document.body.style.setProperty('--back',cfg.back)}
function setCfg(k,v){cfg[k]=k=='felt'||k=='back'?v:+v;keep('cfg',cfg);look()}
function openSettings(){for(const k in cfg)el('c-'+k).value=cfg[k];el('set').showModal()}
function openScores(){
 el('rows').innerHTML=rounds.length?rounds.map((r,i)=>`<tr><td>${i+1}</td><td>${r[0]}</td><td>${r[1]}</td></tr>`).join(''):'<tr><td colspan="3">هنوز دستی تموم نشده</td></tr>';
 el('stat').textContent=`بازی‌های برده: ${stats.w} | باخته: ${stats.l}`;el('tbl').showModal();
}
const record=(a,b)=>rounds.push([a,b]);
function finish(win){stats[win?'w':'l']++;keep('stats',stats);if(win)party('🏆 بازی رو بردید!')}
function party(text){
 const t=document.createElement('div');t.className='cheer';t.textContent=text;document.body.append(t);setTimeout(()=>t.remove(),2200);
 for(let i=0;i<70;i++){const c=document.createElement('i');c.className='conf';c.style.left=Math.random()*100+'vw';c.style.background=`hsl(${Math.random()*360} 90% 60%)`;document.body.append(c);
  c.animate([{transform:'none'},{transform:`translate(${Math.random()*120-60}px,110vh) rotate(${Math.random()*900}deg)`}],{duration:1400+Math.random()*1200,fill:'forwards'}).finished.then(()=>c.remove())}
 if(mute||!ac)return;
 [523,659,784,1047].forEach((f,i)=>{const o=ac.createOscillator(),g=ac.createGain(),s=ac.currentTime+i*.13;o.type='triangle';o.frequency.value=f;g.gain.setValueAtTime(.25,s);g.gain.exponentialRampToValueAtTime(.001,s+.35);o.connect(g).connect(ac.destination);o.start(s);o.stop(s+.4)});
}
function home(){return new Promise(res=>{el('home').hidden=false;const go=g=>()=>{el('home').hidden=true;rounds=[];res(g)};el('g-hokm').onclick=go(hokm);el('g-shelem').onclick=go(shelem)})}
look();
function summary(){
 const d=el('sum');
 el('sumtitle').textContent=$('msg').textContent;
 el('tricks').replaceChildren(...hist.map((t,i)=>{const row=document.createElement('section'),h=document.createElement('h4');h.textContent=`دست ${i+1} — ${t.w%2?'تیم حریف':'تیم ما'}`;row.append(h,...t.cards.map(x=>{const f=document.createElement('figure');if(x.p==t.w)f.className='won';f.append(card(x.c),N[x.p]);return f}));return row}));
 el('sumrows').innerHTML=rounds.map((r,i)=>`<tr><td>${i+1}</td><td>${r[0]}</td><td>${r[1]}</td></tr>`).join('')+`<tr><th>جمع</th><th>${score[0]}</th><th>${score[1]}</th></tr>`;
 d.showModal();el('tricks').scrollTop=0;
 return new Promise(res=>d.onclose=()=>res());
}
