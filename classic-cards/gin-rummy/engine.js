// Gin Rummy rules and computer players. No page code here.
// Cards 0-51 are suit*13+rank (rank 0 is a two, 12 an ace); 52 and up are jokers.
// A table meld is {type:'set'|'run', cards:[{c, as, pos, by}]}. "as" is the card it counts as; "pos" is its place
// in a run, from 0 (ace low) through 12 (king) to 13 (ace high).
const Rummy=(()=>{
const suit=c=>c/13|0,rank=c=>c%13,isJ=c=>c>=52,cardAt=(s,pos)=>s*13+(pos===0?12:pos-1),posOf=c=>rank(c)+1;
const RULES={players:4,hand:0,jokers:2,joker:'dead',pile:'all',end:'score',target:300,rounds:5};
const autoHand=n=>n<=3?8:n<=5?7:n<=7?6:n===8?5:4;
const maxHand=(n,j)=>Math.min(13,Math.floor((52+j-4)/n));
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const face=c=>{const r=rank(c);return r===12?20:r>=8?10:r+2};          // ace 20, ten and court cards 10
const worth=e=>e.pos===0?1:face(e.as);                                  // an ace used low in a run is worth 1
const penalty=c=>isJ(c)?35:face(c);

function newGame(rules,seats){
  const R={...RULES,...rules};
  const S={rules:R,seats,scores:Array(R.players).fill(0),history:[],round:0,first:Math.random()*R.players|0};deal(S);return S}
function deal(S){
  const R=S.rules,n=R.players,h=Math.min(R.hand||autoHand(n),maxHand(n,R.jokers)),d=shuffle([...Array(52+R.jokers).keys()]);
  S.round++;S.handSize=h;S.hands=Array.from({length:n},()=>d.splice(0,h));S.discard=[d.pop()];S.stock=d;S.melds=[];S.points=Array(n).fill(0);
  S.turn=(S.first+S.round-1)%n;S.phase='draw';S.must=null;S.took=null;S.reshuffles=0;S.last=null;S.out=null;S.result=null;S.turns=0;S.quiet=0;
}
const usedAs=S=>new Set(S.melds.flatMap(m=>m.cards.map(e=>e.as)));
const deadCards=S=>S.rules.joker==='dead'?new Set(S.melds.flatMap(m=>m.cards.filter(e=>isJ(e.c)).map(e=>e.as))):new Set();

// Every way these cards can form a meld, or join meld M. Each way is a full list of entries.
function ways(S,cards,M){
  const dead=S.rules.joker==='dead',used=usedAs(S),J=cards.filter(isJ),N=cards.filter(c=>!isJ(c)),old=M?M.cards:[],out=[],seen=new Set();
  if(!cards.length||new Set(cards).size!==cards.length)return out;
  if(dead&&N.some(c=>used.has(c)))return out;
  const total=old.length+cards.length;if(total<3||!M&&!N.length)return out;
  const add=(type,list)=>{const k=type+list.map(e=>e.c+':'+e.as+':'+e.pos).join();if(!seen.has(k)){seen.add(k);out.push({type,cards:list,key:type+list.filter(e=>isJ(e.c)).map(e=>e.as+'@'+e.pos).sort().join('+')})}};
  if(total<=4&&(!M||M.type==='set')){
    const real=[...old.filter(e=>!isJ(e.c)).map(e=>e.c),...N],r=real.length?rank(real[0]):rank(old[0].as);
    if(real.every(c=>rank(c)===r)){
      const taken=new Set(N.map(suit));old.forEach(e=>{if(dead||!isJ(e.c))taken.add(suit(e.as))});
      if(taken.size===N.length+old.filter(e=>dead||!isJ(e.c)).length){
        const freeS=[0,1,2,3].filter(s=>!taken.has(s)&&!(dead&&used.has(s*13+r)));
        if(dead){
          const pick=(k,from,got)=>{if(k===J.length){add('set',[...old,...N.map(c=>({c,as:c,pos:-1})),...J.map((c,i)=>({c,as:got[i],pos:-1}))]);return}
            for(let i=from;i<freeS.length;i++)pick(k+1,i+1,[...got,freeS[i]*13+r])};pick(0,0,[]);
        }else{ // duplicates allowed: a joker in a set simply takes whichever suit is missing
          const js=[...old.filter(e=>isJ(e.c)),...J.map(c=>({c}))];
          if(js.length<=freeS.length)add('set',[...old.filter(e=>!isJ(e.c)),...N.map(c=>({c,as:c,pos:-1})),...js.map((e,i)=>({...e,as:freeS[i]*13+r,pos:-1}))]);
        }
      }
    }
  }
  if(total<=13&&(!M||M.type==='run')){
    const s=old.length?suit(old[0].as):suit(N[0]);
    if(N.every(c=>suit(c)===s)){
      const lo=old.length?old[0].pos:0,hi=old.length?old[old.length-1].pos:13;
      for(let p=old.length?Math.max(0,hi-total+1):0;p<=(old.length?lo:14-total)&&p+total<=14;p++){
        const list=[],n=new Set(N);let ji=0,ok=true;
        for(let q=p;q<p+total&&ok;q++){
          if(old.length&&q>=lo&&q<=hi){list.push(old[q-lo]);continue}
          const c=cardAt(s,q);
          if(n.has(c)){n.delete(c);list.push({c,as:c,pos:q})}
          else if(ji<J.length&&!(dead&&(used.has(c)||N.includes(c))))list.push({c:J[ji++],as:c,pos:q});
          else ok=false}
        if(ok&&!n.size&&ji===J.length)add('run',list)}
    }
  }
  return out;
}
const ownerOf=m=>m.owner===undefined?m.cards[0].by:m.owner;   // whoever laid the group down first
const gain=(w,cards)=>w.cards.filter(e=>cards.includes(e.c)).reduce((a,e)=>a+worth(e),0);

// Candidate plays from a hand: new melds and additions to table melds
function plays(S,hand){
  const dead=deadCards(S),J=hand.filter(isJ),N=hand.filter(c=>!isJ(c)&&!dead.has(c)),res=[],tried=new Set();
  const tryIt=(cards,m)=>{const k=m+':'+cards.slice().sort((a,b)=>a-b).join();if(tried.has(k))return;tried.add(k);
    for(const w of ways(S,cards,m<0?null:S.melds[m]))res.push({m,cards,key:w.key,gain:gain(w,cards)})};
  const subsets=(a,k)=>k===0?[[]]:a.length<k?[]:[...subsets(a.slice(1),k-1).map(x=>[a[0],...x]),...subsets(a.slice(1),k)];
  for(let r=0;r<13;r++){const g=N.filter(c=>rank(c)===r);for(let k=1;k<=g.length;k++)for(let j=0;j<=J.length&&j+k<=4;j++)if(j+k>=3)for(const x of subsets(g,k))tryIt([...x,...J.slice(0,j)],-1)}
  for(let s=0;s<4;s++){const has=new Set(N.filter(c=>suit(c)===s));if(!has.size)continue;
    for(let p=0;p<=11;p++){const got=[];let miss=0;for(let q=p;q<=13&&q<p+13;q++){const c=cardAt(s,q);if(has.has(c)&&!got.includes(c))got.push(c);else if(++miss>J.length)break;
      if(q-p>=2&&got.length)tryIt([...got,...J.slice(0,miss)],-1)}}}
  S.melds.forEach((m,i)=>{for(const c of N)tryIt([c],i);if(J.length)tryIt([J[0]],i);
    if(m.type==='run'){const s=suit(m.cards[0].as),lo=m.cards[0].pos,hi=m.cards[m.cards.length-1].pos;
      for(const[st,d]of[[lo-1,-1],[hi+1,1]]){const got=[];let j=0;for(let q=st;q>=0&&q<=13;q+=d){const c=cardAt(s,q);if(N.includes(c)&&!got.includes(c))got.push(c);else if(j<J.length)j++;else break;if(got.length+j>1)tryIt([...got,...J.slice(0,j)],i)}}}});
  return res;
}
const canUse=(S,hand,c)=>plays(S,hand).some(p=>p.cards.includes(c));
const handAfterDraw=(S,i)=>[...S.hands[S.turn],...S.discard.slice(i)];
function canTake(S,i){ // i is a place in the discard pile
  if(S.phase!=='draw'||!S.discard[i]&&S.discard[i]!==0)return false;
  if(S.rules.pile==='all')return i===0;      // the whole pile or nothing
  if(i===S.discard.length-1)return true;
  return S.rules.pile==='any'&&canUse(S,handAfterDraw(S,i),S.discard[i]);
}

// Apply one action for the player whose turn it is. Returns an error message, or '' when it worked.
function act(S,a){
  const p=S.turn,h=S.hands[p];
  if(a.t==='draw'){
    if(S.phase!=='draw')return'You have already drawn';
    if(a.from==='stock'){if(!S.stock.length)refill(S);if(!S.stock.length){endRound(S,null);return''}h.push(S.stock.pop());S.took=null;S.last={p,t:'stock'}}
    else{const all=S.rules.pile==='all',i=all?0:a.i===undefined?S.discard.length-1:a.i;if(!Number.isInteger(i)||!canTake(S,i))return S.rules.pile==='any'?'You can only take that card if you can play it now':'Only the top card can be taken';
      const deep=!all&&i<S.discard.length-1,t=S.discard.splice(i);h.push(...t);S.must=deep?t[0]:null;S.took=t.length>1?null:t[0];S.last={p,t:'take',c:t[0],n:t.length}}
    S.phase='play';return''}
  if(S.phase!=='play')return S.phase==='draw'?'Draw a card first':'The round is over';
  if(a.t==='meld'||a.t==='add'){
    const cs=a.cards;if(!Array.isArray(cs)||!cs.every(c=>h.includes(c)))return'Those cards are not in your hand';
    const M=a.t==='add'?S.melds[a.m]:null;if(a.t==='add'&&!M)return'Choose a group on the table';
    const W=ways(S,cs,M);if(!W.length){const d=deadCards(S);return cs.some(c=>d.has(c))?'That card is dead: a joker is standing in for it':M?'Those cards do not fit there':'Those cards do not make a set or a run'}
    const w=a.key?W.find(x=>x.key===a.key):W[0];if(!w)return'Choose what the joker stands for';
    const rest=h.filter(c=>!cs.includes(c)),made={type:w.type,owner:M?ownerOf(M):p,cards:w.cards.map(e=>e.by===undefined?{...e,by:p}:e)};
    const before=S.melds.slice();if(M)S.melds[a.m]=made;else S.melds.push(made);
    if(S.must!==null&&!cs.includes(S.must)&&!canUse(S,rest,S.must)){S.melds=before;return'You must play the card you took from the pile first'}
    if(cs.includes(S.must))S.must=null;
    S.hands[p]=rest;S.points[p]+=gain(w,cs);S.quiet=-1;S.last={p,t:a.t,cards:cs,m:M?a.m:S.melds.length-1};
    if(!rest.length)endRound(S,p);return''}
  if(a.t==='discard'){
    if(!h.includes(a.c))return'That card is not in your hand';
    if(S.must!==null)return'Play the card you took from the pile first';
    if(a.c===S.took&&h.length>1)return'You cannot put back the card you just took';
    h.splice(h.indexOf(a.c),1);S.discard.push(a.c);S.last={p,t:'discard',c:a.c};S.took=null;
    if(!h.length)endRound(S,p);else{if(S.reshuffles||S.quiet<0)S.quiet++;S.turn=(p+1)%S.hands.length;S.phase='draw';S.turns++;
      if(S.reshuffles&&S.quiet>=S.hands.length)endRound(S,null);else if(!S.stock.length){refill(S);if(!S.stock.length)endRound(S,null)}}
    return''}
  return'Unknown move';
}
function refill(S){ // the deck ran out: turn the discards over, leaving the top one
  if(S.discard.length<2)return;S.reshuffles++;const top=S.discard.pop();S.stock=shuffle(S.discard);S.discard=[top]}
// Once the deck has run out, the round ends if play goes once around the table with nobody laying down a card.
const turnsLeft=S=>S.reshuffles?S.hands.length-Math.max(0,S.quiet):null;
function endRound(S,out){
  const left=S.hands.map(h=>h.reduce((a,c)=>a+penalty(c),0)),net=S.points.map((x,i)=>x-left[i]);
  S.out=out;S.result={melded:S.points.slice(),left,net};S.history.push(net);S.scores=S.scores.map((x,i)=>x+net[i]);S.must=null;
  const R=S.rules;S.phase=R.end==='score'&&Math.max(...S.scores)>=R.target||R.end==='rounds'&&S.round>=R.rounds?'over':'scored';
}

// ---- computer players ----
const TUNE={t:0,w:.2}; // how picky Hard is about the discard pile, and how much it fears high cards
function bestPlan(S,hand,need=null){ // the set of plays worth most, counting the penalty each played card avoids
  const P=plays(S,hand).map(p=>({...p,v:p.gain+p.cards.reduce((a,c)=>a+penalty(c),0)})).sort((a,b)=>b.v-a.v).slice(0,60);
  let best={v:0,list:[]},n=0;
  const go=(i,used,v,list)=>{if((need===null||used.has(need))&&v>best.v)best={v,list};if(n++>2500)return;
    for(let k=i;k<P.length;k++){const p=P[k];if(p.cards.some(c=>used.has(c))||p.m>=0&&list.some(q=>q.m===p.m))continue;go(k+1,new Set([...used,...p.cards]),v+p.v,[...list,p])}};
  go(0,new Set(),0,[]);return best;
}
function keepValue(S,hand,c,level){
  if(isJ(c))return 999;const dead=deadCards(S),gone=new Set([...dead,...S.melds.flatMap(m=>m.cards.map(e=>e.c)),...(level==='hard'?S.discard:[])]);if(dead.has(c))return -50;
  let v=0;const live=x=>!gone.has(x);
  for(let s=0;s<4;s++){const x=s*13+rank(c);if(x!==c&&live(x))v+=hand.includes(x)?9:1}
  const ps=rank(c)===12?[0,13]:[posOf(c)];for(const q of ps)for(const[d,w]of[[-2,4],[-1,9],[1,9],[2,4]]){const t=q+d;if(t<0||t>13)continue;const x=cardAt(suit(c),t);if(live(x))v+=hand.includes(x)?w:.6}
  return v;
}
function think(S,level='normal'){ // one action for the current player
  const p=S.turn,h=S.hands[p];
  if(S.phase==='draw'){
    const base=bestPlan(S,h).v;let pick={from:'stock',v:level==='easy'?14:level==='hard'?TUNE.t:7};
    if(S.rules.pile==='all'){ // worth it when the new plays beat the cards it would be left holding
      const t=S.discard,b=bestPlan(S,[...h,...t]),u=new Set(b.list.flatMap(x=>x.cards));
      const v=b.v-base-t.filter(c=>!u.has(c)).reduce((a,c)=>a+penalty(c)*.7,0);
      return t.length&&v>(level==='easy'?14:level==='hard'?2:6)?{t:'draw',from:'discard',i:0}:{t:'draw',from:'stock'}}
    const from=S.rules.pile==='any'?0:S.discard.length-1;
    for(let i=S.discard.length-1;i>=from&&S.discard.length-i<=(level==='easy'?1:12);i--){
      if(!canTake(S,i))continue;const t=S.discard.slice(i),H=[...h,...t],b=bestPlan(S,H,S.discard.length-1===i?null:t[0]);if(!b.list.length)continue;
      const u=new Set(b.list.flatMap(x=>x.cards));if(!u.has(t[0]))continue;
      const extra=t.slice(1).filter(c=>!u.has(c)).reduce((a,c)=>a+penalty(c)*.8,0),v=b.v-base-extra-(t.length===1?penalty(t[0]):0);
      if(v>pick.v)pick={from:'discard',i,v}}
    return pick.from==='stock'?{t:'draw',from:'stock'}:{t:'draw',from:'discard',i:pick.i};
  }
  if(!(level==='easy'&&S.must===null&&Math.random()<.3)){
    const b=bestPlan(S,h,S.must);
    if(b.list.length){const x=(S.must!==null&&b.list.find(q=>q.cards.includes(S.must)))||b.list[0];return x.m<0?{t:'meld',cards:x.cards,key:x.key}:{t:'add',m:x.m,cards:x.cards,key:x.key}}
    if(S.must!==null){const x=plays(S,h).find(q=>q.cards.includes(S.must));return x.m<0?{t:'meld',cards:x.cards,key:x.key}:{t:'add',m:x.m,cards:x.cards,key:x.key}}
  }
  const ok=h.filter(c=>c!==S.took||h.length===1),few=Math.min(...(S.counts||S.hands.map(x=>x.length)))<=3?1.6:1;
  const score=c=>penalty(c)*(level==='easy'?1:(level==='hard'?TUNE.w:.9)*few)-keepValue(S,h,c,level)*(level==='easy'?.5:1);
  return{t:'discard',c:ok.reduce((a,b)=>score(b)>score(a)?b:a)};
}

// What one player is allowed to see: other hands and the stock become counts
function view(S,me){const V=JSON.parse(JSON.stringify(S));V.me=me;V.counts=S.hands.map(h=>h.length);V.stockLeft=S.stock.length;delete V.stock;
  const show=S.phase==='scored'||S.phase==='over';V.hands=S.hands.map((h,i)=>i===me||show?h.slice():[]);if(S.turn!==me){V.took=null}return V}
return{ownerOf,TUNE,turnsLeft,RULES,autoHand,maxHand,newGame,deal,act,think,ways,plays,canTake,deadCards,view,penalty,worth,gain,isJ,suit,rank};
})();
