// Solitaire and FreeCell share this file. Each page calls Patience({kind, title, key}).
const val=c=>c%13===12?1:c%13+2, sut=c=>c/13|0, red=c=>sut(c)%2;   // ace is low here
function rng(seed){let a=seed>>>0;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function dealPatience(kind,no,draw){
  const r=rng(no*2654435761%4294967296),d=[...Array(52).keys()];for(let i=51;i>0;i--){const j=r()*(i+1)|0;[d[i],d[j]]=[d[j],d[i]]}
  const S={kind,no,draw,t:[],f:[[],[],[],[]],c:[],stock:[],waste:[],down:[],score:0,moves:0,secs:0,won:false};
  if(kind==='freecell'){S.t=Array.from({length:8},()=>[]);d.forEach((c,i)=>S.t[i%8].push(c));S.c=[[],[],[],[]];S.down=Array(8).fill(0)}
  else{for(let i=0;i<7;i++){S.t.push(d.splice(0,i+1));S.down.push(i)}S.stock=d}
  return S;
}
const pile=(S,k,i)=>k==='stock'||k==='waste'?S[k]:S[k][i];
const fits=(a,b)=>red(a)!==red(b)&&val(a)===val(b)-1;            // a may sit on b
function canPick(S,k,i,idx){const p=pile(S,k,i);if(idx<0||idx>=p.length||k==='stock')return false;if(k!=='t')return idx===p.length-1;
  if(idx<S.down[i])return false;for(let x=idx;x<p.length-1;x++)if(!fits(p[x+1],p[x]))return false;return true}
function room(S,target){const e=S.t.filter((p,i)=>!p.length&&i!==target).length,c=S.c.filter(p=>!p.length).length;return(c+1)*2**e}
function canDrop(S,cs,k,i){
  const p=pile(S,k,i),top=p[p.length-1];
  if(k==='f')return cs.length===1&&(p.length?sut(top)===sut(cs[0])&&val(cs[0])===val(top)+1:val(cs[0])===1);
  if(k==='c')return cs.length===1&&!p.length;
  if(k!=='t')return false;
  if(S.kind==='freecell'&&cs.length>room(S,i))return false;
  return p.length?fits(cs[0],top)&&S.down[i]<p.length:S.kind==='freecell'||val(cs[0])===13;
}
function movePatience(S,k,i,idx,k2,i2){
  const cs=pile(S,k,i).splice(idx);pile(S,k2,i2).push(...cs);S.moves++;
  let d=k2==='f'&&k!=='f'?10:k==='waste'&&k2==='t'?5:k==='f'&&k2!=='f'?-15:0;
  if(k==='t'&&S.down[i]&&S.down[i]===S.t[i].length){S.down[i]--;d+=5}
  S.score=Math.max(0,S.score+d);S.won=S.f.every(p=>p.length===13);
}
function turnStock(S){
  if(S.stock.length){for(let n=S.draw;n&&S.stock.length;n--)S.waste.push(S.stock.pop())}
  else if(S.waste.length){S.stock=S.waste.reverse();S.waste=[];if(S.draw===1)S.score=Math.max(0,S.score-100)}else return false;
  S.moves++;return true;
}
function safeUp(S){ // a card that can go up with no possible later use on the table
  const h=[0,0,0,0];S.f.forEach(p=>{if(p.length)h[sut(p[0])]=p.length});
  const src=[...S.t.map((p,i)=>['t',i]),...S.c.map((p,i)=>['c',i])];if(S.kind!=='freecell')src.push(['waste',0]);
  for(const[k,i]of src){const p=pile(S,k,i);if(!p.length)continue;const c=p[p.length-1],o=red(c)?[0,2]:[1,3];
    if(val(c)>2&&val(c)-1>Math.min(h[o[0]],h[o[1]]))continue;
    const j=S.f.findIndex((_,x)=>canDrop(S,[c],'f',x));if(j>=0)return[k,i,p.length-1,'f',j]}
  return null;
}
const canFinish=S=>!S.won&&(S.kind==='freecell'?S.t.every(p=>p.every((c,i)=>!i||val(c)<=val(p[i-1]))):!S.stock.length&&!S.waste.length&&S.down.every(n=>!n));
function anyUp(S){for(const[k,i]of[...S.t.map((p,i)=>['t',i]),...S.c.map((p,i)=>['c',i])]){const p=pile(S,k,i);if(p.length){const j=S.f.findIndex((_,x)=>canDrop(S,[p[p.length-1]],'f',x));if(j>=0)return[k,i,p.length-1,'f',j]}}return null}

function hintKlondike(S){
  const F=(c)=>S.f.findIndex((_,x)=>canDrop(S,[c],'f',x));
  for(let i=0;i<7;i++){const p=S.t[i];if(p.length){const j=F(p[p.length-1]);if(j>=0)return['t',i,p.length-1,'f',j]}}
  if(S.waste.length){const j=F(S.waste.at(-1));if(j>=0)return['waste',0,S.waste.length-1,'f',j]}
  const order=[0,1,2,3,4,5,6].sort((a,b)=>S.down[b]-S.down[a]);
  for(const i of order){const p=S.t[i],d=S.down[i];if(!p.length||!d&&val(p[0])===13)continue;
    if(!d&&!S.t.some((q,x)=>q.length&&x!==i&&val(q[S.down[x]])===13&&S.down[x])&&!(S.waste.length&&val(S.waste.at(-1))===13))continue;
    for(let j=0;j<7;j++)if(j!==i&&canDrop(S,p.slice(d),'t',j))return['t',i,d,'t',j]}
  if(S.waste.length)for(let j=0;j<7;j++)if(canDrop(S,[S.waste.at(-1)],'t',j))return['waste',0,S.waste.length-1,'t',j];
  const all=[...S.stock,...S.waste],useful=all.some(c=>F(c)>=0||S.t.some((_,j)=>canDrop(S,[c],'t',j)));
  return useful?['stock']:null;
}
// Best-first search over single-card moves. Yields regularly; returns a list of moves or null.
function* solveFreecell(S0,limit=60000){
  const key=s=>s.t.map(p=>String.fromCharCode(...p.map(c=>c+40))).sort().join('|')+'/'+s.c.map(p=>p.length?p[0]:-1).sort((a,b)=>a-b).join();
  const clone=s=>({kind:'freecell',t:s.t.map(p=>p.slice()),c:s.c.map(p=>p.slice()),f:s.f.map(p=>p.slice()),down:s.down});
  const step=(s,m)=>pile(s,m[3],m[4]).push(pile(s,m[0],m[1]).pop());
  const H=s=>{const h=[0,0,0,0];s.f.forEach(p=>{if(p.length)h[sut(p[0])]=p.length});let left=52-h[0]-h[1]-h[2]-h[3],v=left*2,bad=0;
    for(const p of s.t)for(let i=0;i<p.length;i++){if(val(p[i])===h[sut(p[i])]+1)v+=(p.length-1-i)*1.5;if(i){let m=99;for(let x=0;x<i;x++)if(val(p[x])<m)m=val(p[x]);if(m<val(p[i]))bad++}}
    return v+bad*2+s.c.filter(p=>p.length).length*1.5-s.t.filter(p=>!p.length).length*3};
  const heap=[],push=n=>{let i=heap.push(n)-1;while(i){const q=i-1>>1;if(heap[q].h<=n.h)break;heap[i]=heap[q];i=q}heap[i]=n};
  const pop=()=>{const t=heap[0],n=heap.pop();if(heap.length){let i=0;for(;;){let j=2*i+1;if(j>=heap.length)break;if(j+1<heap.length&&heap[j+1].h<heap[j].h)j++;if(heap[j].h>=n.h)break;heap[i]=heap[j];i=j}heap[i]=n}return t};
  const seen=new Set(),s0=clone(S0);push({s:s0,h:H(s0),g:0});seen.add(key(s0));let n=0;
  while(heap.length&&n++<limit){
    const N=pop(),s=N.s;if(n%40===0)yield;
    const mv=[],srcs=[];s.t.forEach((p,i)=>p.length&&srcs.push(['t',i]));s.c.forEach((p,i)=>p.length&&srcs.push(['c',i]));
    for(const[k,i]of srcs){const p=pile(s,k,i),c=p[p.length-1];let blank=false;
      const f=s.f.findIndex((_,x)=>canDrop(s,[c],'f',x));if(f>=0)mv.push([k,i,p.length-1,'f',f]);
      s.t.forEach((q,j)=>{if(k==='t'&&i===j)return;if(!q.length){if(blank||k==='t'&&p.length===1)return;blank=true}else if(!fits(c,q[q.length-1]))return;mv.push([k,i,p.length-1,'t',j])});
      if(k==='t'){const j=s.c.findIndex(q=>!q.length);if(j>=0)mv.push([k,i,p.length-1,'c',j])}}
    for(const m of mv){const x=clone(s);step(x,m);const path=[m];for(let u;(u=safeUp(x));){step(x,u);path.push(u)}
      const K=key(x);if(seen.has(K))continue;seen.add(K);
      const node={s:x,g:N.g+1,prev:N,path};node.h=H(x)+node.g*.12;
      if(x.f.every(p=>p.length===13)){const out=[];for(let q=node;q.prev;q=q.prev)out.unshift(...q.path);return out}
      push(node)}
  }
  return null;
}

function Patience({kind,title,key,dir}){
  const $=i=>document.getElementById(i),stage=$('stage'),dlg=$('dlg'),free=kind==='freecell',n=free?8:7,K=Kit;
  let D=K.load(key)||{},S=D.S,hist=D.hist||[],opt=Object.assign({draw:1,auto:free,sound:true},D.opt),st=Object.assign({played:0,won:0,streak:0,bestStreak:0,bestTime:null},D.st),pos={},busy=false,plan=null;
  const classic=()=>K.style()==='classic',still=matchMedia('(prefers-reduced-motion:reduce)').matches,wait=ms=>new Promise(r=>setTimeout(r,ms));
  const snd=(...a)=>opt.sound&&K.snd(...a),save=()=>K.store(key,{S,hist:hist.slice(-150),opt,st});
  const els=[...Array(52).keys()].map(c=>{const e=document.createElement('div');e.className='card'+(red(c)?' red':'');e.dataset.c=c;$('cards').append(e);return e});
  const slots=[];const slot=(k,i,html='')=>{const e=document.createElement('div');e.className='slot';e.innerHTML=html;e.dataset.k=k;e.dataset.i=i;$('slots').append(e);slots.push(e)};
  if(free)for(let i=0;i<4;i++)slot('c',i);else slot('stock',0,'↻');
  for(let i=0;i<4;i++)slot('f',i,'A');for(let i=0;i<n;i++)slot('t',i);
  const where=c=>{for(const[k,i]of spots()){const x=pile(S,k,i).indexOf(c);if(x>=0)return[k,i,x]}};
  const spots=()=>[...S.t.map((_,i)=>['t',i]),...S.f.map((_,i)=>['f',i]),...S.c.map((_,i)=>['c',i]),['stock',0],['waste',0]];
  const say=t=>{$('msg').textContent=t;clearTimeout(say.t);if(t)say.t=setTimeout(()=>$('msg').textContent='',3500)};

  function geometry(){
    const W=stage.clientWidth,H=stage.clientHeight,z=K.size(),g=(W<600?.09:.2)/(z>1?2.5:1),cw=Math.min((W-(z>1?6:10))/(n+(n-1)*g),H*.21*z/1.420,122*z),ch=cw*1.420,gap=cw*g,x0=(W-(n*cw+(n-1)*gap))/2,X=i=>x0+i*(cw+gap),top=8;
    return{W,H,cw,ch,X,top,row2:top+ch*1.140+4}}
  function layout(){
    const G=geometry();if(!G.W)return;const{cw,ch,X,top,row2,H}=G;
    stage.style.setProperty('--cw',cw+'px');stage.style.setProperty('--ch',ch+'px');stage.style.setProperty('--t',still?'0s':'.2s');stage.classList.toggle('small',cw<76);
    pos={};const at=(k,i,x,y,h=ch)=>pos[k+i]={k,i,x,y,h};
    const put=(c,x,y,z,up)=>{const e=els[c];e.dataset.x=x;e.dataset.y=y;if(!e.classList.contains('drag'))e.style.transform=`translate(${x}px,${y}px)`;e.style.zIndex=z;e.classList.toggle('down',!up)};
    if(free)S.c.forEach((p,i)=>{at('c',i,X(i),top);p.forEach(c=>put(c,X(i),top,5,1))});
    else{at('stock',0,X(0),top);S.stock.forEach((c,j)=>put(c,X(0),top,j+1,0));
      const w=S.waste,sh=S.draw===3?Math.min(3,w.length):1;w.forEach((c,j)=>put(c,X(1)+Math.max(0,j-(w.length-sh))*cw*.3,top,j+1,1))}
    S.f.forEach((p,i)=>{const x=X(n-4+i);at('f',i,x,top);p.forEach((c,j)=>put(c,x,top,j+1,1))});
    S.t.forEach((p,i)=>{let fd=ch*.13,fu=ch*(cw<76?.34:.25);const d=S.down[i],need=d*fd+Math.max(0,p.length-1-d)*fu,av=H-row2-ch-6;if(need>av){const z=av/need;fd*=z;fu*=z}
      let y=row2;p.forEach((c,j)=>{put(c,X(i),y,j+1,j>=d);if(j<p.length-1)y+=j<d?fd:fu});at('t',i,X(i),row2,y-row2+ch)});
    slots.forEach(e=>{const q=pos[e.dataset.k+e.dataset.i];if(q)e.style.transform=`translate(${q.x}px,${q.y}px)`});
    hud();$('bUndo').disabled=!hist.length;$('act').hidden=!canFinish(S)||busy;$('act').style.top=H*.75+'px';
  }
  const clock=s=>(s/60|0)+':'+String(s%60).padStart(2,'0');
  const hud=()=>$('hud').innerHTML=`<span>Time ${clock(S.secs)}</span><span>Moves ${S.moves}</span>${free?'':`<span>Score ${S.score}</span>`}<span>Game ${S.no}</span>`;
  const mark=()=>{hist.push(JSON.stringify(S));if(hist.length>400)hist.shift()};
  function unlit(){els.forEach(e=>e.classList.remove('lit'))}
  async function doMove(m,chain=true){
    unlit();if(!S.moves){st.played++}
    mark();movePatience(S,...m);snd(m[3]==='f'?700:480);layout();save();
    if(chain&&opt.auto&&!S.won){busy=true;for(let u;(u=safeUp(S));){await wait(130);movePatience(S,...u);S.moves--;snd(700);layout()}busy=false;layout();save()}
    if(S.won)win();
  }
  async function finish(){busy=true;mark();for(let u;(u=anyUp(S));){movePatience(S,...u);S.moves--;snd(700,.05,.07);layout();await wait(70)}busy=false;layout();save();if(S.won)win()}
  async function win(){
    st.won++;st.streak++;st.bestStreak=Math.max(st.bestStreak,st.streak);if(st.bestTime===null||S.secs<st.bestTime)st.bestTime=S.secs;save();
    if(!still){const{W,H,cw,ch}=geometry();stage.style.setProperty('--t','.9s');els.forEach((e,i)=>{const a=i/52*Math.PI*2;e.style.transform=`translate(${W/2-cw/2+Math.cos(a)*W*.36}px,${H/2-ch/2+Math.sin(a)*H*.33}px) rotate(${a*57+90}deg)`});[520,660,780,1040].forEach((f,i)=>setTimeout(()=>snd(f,.25),i*140));await wait(1700)}
    stats('You win');
  }
  const abandon=()=>{if(S&&S.moves&&!S.won)st.streak=0};
  function fresh(no=1+Math.random()*999999|0){abandon();S=dealPatience(kind,no,+opt.draw);hist=[];plan=null;unlit();say('');layout();save()}
  function stats(h='Statistics'){const d=K.open(`<h2>${h}</h2>${S.won?`<p>Game ${S.no} in ${clock(S.secs)} with ${S.moves} moves${free?'':` and ${S.score} points`}.</p>`:''}<table><tbody>${[['Games played',st.played],['Games won',st.won+(st.played?` (${Math.round(st.won/st.played*100)}%)`:'')],['Current streak',st.streak],['Longest streak',st.bestStreak],['Fastest win',st.bestTime===null?'None yet':clock(st.bestTime)]].map(r=>`<tr><td>${r[0]}</td><td>${r[1]}</td></tr>`).join('')}</tbody></table><div class="row-btn"><button class="go" id="dOk">${S.won?'New game':'Done'}</button></div>`);$('dOk').onclick=()=>{d.close();if(S.won)fresh()}}

  // Tap moves a card to its best place; dragging chooses the place.
  function tapMove(k,i,idx){
    const cs=pile(S,k,i).slice(idx),to=[];
    if(cs.length===1&&k!=='f')S.f.forEach((_,j)=>to.push(['f',j]));
    S.t.forEach((p,j)=>p.length&&!(k==='t'&&j===i)&&to.push(['t',j]));
    if(k!=='f'&&!(k==='t'&&idx===0))S.t.forEach((p,j)=>!p.length&&to.push(['t',j]));
    if(k==='t')S.c.forEach((_,j)=>to.push(['c',j]));
    const g=to.find(([a,b])=>canDrop(S,cs,a,b));
    if(g){doMove([k,i,idx,...g]);return}
    say(free&&cs.length>1?'No room to move those cards':'No place for that card');snd(170,.1,.08);
  }
  let drag=null;
  stage.addEventListener('pointerdown',e=>{
    if(busy||S.won||e.button||!e.isPrimary)return;const t=e.target.closest('.card,.slot');if(!t)return;
    if(t.dataset.k){if(t.dataset.k==='stock')deck();return}
    const c=+t.dataset.c,w=where(c);if(w[0]==='stock')return deck();
    if(!canPick(S,...w))return;
    drag={w,cs:pile(S,w[0],w[1]).slice(w[2]),x:e.clientX,y:e.clientY,on:false};stage.setPointerCapture(e.pointerId)});
  stage.addEventListener('pointermove',e=>{if(!drag)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(!drag.on&&Math.hypot(dx,dy)<7)return;
    drag.on=true;drag.dx=dx;drag.dy=dy;drag.cs.forEach((c,j)=>{const q=els[c];q.classList.add('drag');q.style.zIndex=500+j;q.style.transform=`translate(${+q.dataset.x+dx}px,${+q.dataset.y+dy}px)`})});
  const drop=ok=>{if(!drag)return;const d=drag;drag=null;d.cs.forEach(c=>els[c].classList.remove('drag'));
    if(!d.on){if(ok)tapMove(...d.w);return}
    const q=els[d.cs[0]],x=+q.dataset.x+d.dx,y=+q.dataset.y+d.dy,{cw,ch}=geometry();let best=null,bv=0;
    for(const p of Object.values(pos)){if(p.k===d.w[0]&&p.i===d.w[1]||!canDrop(S,d.cs,p.k,p.i))continue;
      const ox=Math.min(x+cw,p.x+cw)-Math.max(x,p.x),oy=Math.min(y+ch,p.y+p.h)-Math.max(y,p.y),v=ox>0&&oy>0?ox*oy:0;if(v>bv){bv=v;best=p}}
    if(ok&&best)doMove([...d.w,best.k,best.i]);else layout()};
  stage.addEventListener('pointerup',()=>drop(true));stage.addEventListener('pointercancel',()=>drop(false));
  function deck(){if(!S.stock.length&&!S.waste.length)return;if(!S.moves)st.played++;unlit();mark();turnStock(S);snd(420);layout();save()}

  async function hint(){
    if(busy||S.won)return;unlit();let m;
    if(free){
      const sig=()=>JSON.stringify([S.t,S.c]);
      if(!(plan&&plan.sig===sig()&&plan.moves.length)){busy=true;say('Looking for a way through…');const it=solveFreecell(S),end=performance.now()+6000;let r,t=performance.now()+10;
        do{r=it.next();if(performance.now()>t){await K.breathe();t=performance.now()+10}}while(!r.done&&performance.now()<end);busy=false;
        plan=r.done&&r.value?{sig:sig(),moves:r.value}:null;
        if(!plan){say(r.done&&r.value===null?'No way to win found from here. Try Undo':'No hint found in time. Try Undo');return}}
      m=plan.moves[0];
      const T=JSON.parse(JSON.stringify(S));movePatience(T,...m);plan={sig:JSON.stringify([T.t,T.c]),moves:plan.moves.slice(1)};
    }else m=hintKlondike(S);
    if(!m)return say('No useful move found. Try Undo or a new game');
    if(m[0]==='stock')return say(S.stock.length?'Turn over the next cards':'Turn the deck over');
    const c=pile(S,m[0],m[1])[m[2]],p=pile(S,m[3],m[4]);els[c].classList.add('lit');
    say(K.cname(c)+(m[3]==='f'?' goes up':m[3]==='c'?' to a free cell':p.length?' onto the '+K.cname(p.at(-1)):' to the empty column'));
  }
  const undo=()=>{if(busy||!hist.length||S.won)return;const t=S.secs;S=JSON.parse(hist.pop());S.secs=t;unlit();layout();save()};
  function restyle(){document.body.classList.toggle('classic',classic());els.forEach((e,c)=>e.innerHTML=K.face(c,classic()))}
  $('bUndo').onclick=undo;$('bHint').onclick=hint;$('bAct').onclick=finish;$('bStats').onclick=()=>stats();
  $('bNew').onclick=()=>{const d=K.open(`<h2>New game</h2>${free?'':K.radios('draw',opt.draw,[[1,'Turn one card at a time'],[3,'Turn three cards at a time']],'Deck')}<div class="field"><label for="no">Game number, if you want a certain deal</label><input class="num" id="no" inputmode="numeric" placeholder="Random"></div><p>Leaving an unfinished game ends your winning streak.</p><div class="row-btn"><button class="alt" id="dNo">Cancel</button><button class="alt" id="dAgain">Restart this deal</button><button class="go" id="dYes">Deal</button></div>`);
    const draw=()=>{const r=d.querySelector('[name=draw]:checked');if(r)opt.draw=+r.value};
    $('dNo').onclick=()=>d.close();$('dAgain').onclick=()=>{draw();fresh(S.no);d.close()};$('dYes').onclick=()=>{draw();const v=parseInt($('no').value,10);fresh(v>0?Math.min(v,999999):undefined);d.close()}};
  $('bOpt').onclick=()=>{const d=K.open(`<h2>Options</h2>${K.radios('style',K.style(),[['classic','Classic green'],['lamplight','Lamplight']],'Style')}${K.deckRadios()}<label><input type="checkbox" id="auto" ${opt.auto?'checked':''}>Move safe cards up by themselves</label><label><input type="checkbox" id="sound" ${opt.sound?'checked':''}>Sound</label><details><summary>How to play</summary><p>${free?'Build each suit up from ace to king in the top right. Columns run down in alternating colours. The four cells on the left each hold one card. Any card can fill an empty column. You can move several cards at once if there are enough empty cells and columns.':'Build each suit up from ace to king in the top right. Columns run down in alternating colours, and only a king can fill an empty column. Tap the deck to turn cards over.'} Tap a card to send it to the best place, or drag it where you want it.</p></details>${K.links(dir)}<div class="row-btn"><button class="go" id="dOk">Done</button></div>`);
    d.onchange=e=>{const t=e.target;if(K.look(t)){restyle();layout()}if(t.name==='style'){K.setStyle(t.value);restyle();layout()}if(t.id==='auto')opt.auto=t.checked;if(t.id==='sound')opt.sound=t.checked;save()};$('dOk').onclick=()=>d.close()};
  addEventListener('keydown',e=>{if(dlg.open)return;const k=e.key.toLowerCase();if(k==='z'&&(e.metaKey||e.ctrlKey)){e.preventDefault();undo()}else if(!e.metaKey&&!e.ctrlKey){if(k==='u')undo();if(k==='h')hint();if(k===' '&&!free&&e.target===document.body){e.preventDefault();deck()}}});
  dlg.addEventListener('close',()=>{if(S.won)fresh()});
  setInterval(()=>{if(S.moves&&!S.won&&!document.hidden&&!dlg.open){S.secs++;hud();if(S.secs%10===0)save()}},1000);
  restyle();if(!S)fresh();else if(S.won)fresh();
  const ro=new ResizeObserver(layout);ro.observe(stage);layout();
}
