// Shared card art and small page helpers. Cards 0-51 are suit*13+rank (rank 0 is a two, 12 an ace); 52 and up are jokers.
const Kit=(()=>{
const suit=c=>c/13|0,rank=c=>c%13,RN=['2','3','4','5','6','7','8','9','10','J','Q','K','A'],SUITS=['clubs','diamonds','spades','hearts'];
const WORDS={J:'Jack',Q:'Queen',K:'King',A:'Ace'},cname=c=>c>=52?'Joker':(WORDS[RN[rank(c)]]||RN[rank(c)])+' of '+SUITS[suit(c)];
let retro=true;
const HERE=document.currentScript.src.replace(/[^/]*$/,''),DECKS=[['english','English pattern'],['paris','Paris 1898'],['nuremberg','Nuremberg, 1900s'],['simple','Simple']];
const deck=()=>{const d=load('cards-deck');return DECKS.some(x=>x[0]===d)?d:'english'};
const pic=f=>`<img class="art court" alt="" draggable="false" decoding="sync" src="${HERE}decks/${f}.webp">`;
const BACK=`<svg class="back" viewBox="0 0 100 142"><rect width="100" height="142" fill="#fffaf0"/><rect x="5" y="5" width="90" height="132" rx="5" fill="#1f6f73"/><circle cx="50" cy="71" r="33" fill="#ffd479"/><g transform="translate(50 72) scale(.62)" fill="#1f4f5c"><path d="M0 0C-10-26-44-30-46-10-46 6-22 12 0 4 22 12 46 6 46-10 44-30 10-26 0 0Z"/><path d="M0 4C-16 8-26 22-16 30-6 32-1 18 0 8 1 18 6 32 16 30 26 22 16 8 0 4Z"/></g><g fill="#ffd479"><circle cx="18" cy="20" r="4"/><circle cx="82" cy="20" r="4"/><circle cx="18" cy="122" r="4"/><circle cx="82" cy="122" r="4"/></g></svg>`;
// ---- art ----
const P=['M12 2a4.700 4.700 0 0 1 4.300 6.600 4.700 4.700 0 1 1-2.900 8.300c.2 2.200 1 3.900 2.600 5.100H8c1.600-1.200 2.400-2.900 2.600-5.100a4.700 4.700 0 1 1-2.900-8.300A4.700 4.700 0 0 1 12 2Z',
'M12 1.500Q15.500 7.500 20.500 12 15.500 16.500 12 22.500 8.500 16.500 3.500 12 8.500 7.500 12 1.500Z',
'M12 2C16 7 21.500 10 21.500 14.200c0 2.600-2 4.300-4.300 4.300-1.700 0-3-.8-3.900-2 .2 2.500 1 4.300 2.700 5.500H8c1.700-1.200 2.500-3 2.700-5.500-.9 1.200-2.200 2-3.900 2-2.300 0-4.300-1.700-4.300-4.300C2.500 10 8 7 12 2Z',
'M12 21C5 15 2 11.500 2 7.800 2 4.800 4.300 3 6.800 3 9 3 11 4.300 12 6.300 13 4.300 15 3 17.200 3 19.700 3 22 4.800 22 7.800 22 11.500 19 15 12 21Z'];
const pip=(s,x,y,z,f)=>`<path d="${P[s]}" transform="translate(${x} ${y})${f?' rotate(180)':''} scale(${z}) translate(-12 -12)"/>`;
const a=37,b=50,c3=63,Y=[24,118],m=71;
const SP={2:[[b,24],[b,118]],3:[[b,24],[b,m],[b,118]],4:[[a,24],[c3,24],[a,118],[c3,118]]};
SP[5]=[...SP[4],[b,m]];SP[6]=[...SP[4],[a,m],[c3,m]];SP[7]=[...SP[6],[b,47]];SP[8]=[...SP[7],[b,95]];
const four=[24,55,87,118].flatMap(y=>[[a,y],[c3,y]]);SP[9]=[...four,[b,m]];SP[10]=[...four,[b,40],[b,102]];
function bust(r,s){ // original court figures: a lamplighter, a moth queen and a lantern king
  const C=retro,A=C?(s%2?'#c8102e':'#1d3a7a'):s%2?'#d3263f':'#3c1d52',B=C?'#f2c230':s%2?'#f0a23c':'#2f9c93',sk='#f6cfa9';
  const hat={9:`<path d="M33 37Q50 15 68 37Z" fill="${A}"/><path d="M64 34Q82 22 74 10 62 16 64 34Z" fill="${B}"/><rect x="31" y="35" width="38" height="5" rx="2.500" fill="${B}"/>`,
  10:`<path d="M50 34C44 14 24 12 24 24 25 34 40 38 50 34ZM50 34C56 14 76 12 76 24 75 34 60 38 50 34Z" fill="${B}"/><path d="M35 40Q34 66 27 68L73 68Q66 66 65 40Q50 26 35 40Z" fill="${A}"/><circle cx="50" cy="31" r="4" fill="#ffd479"/>`,
  11:`<path d="M33 38 29 16 41 26 50 12 59 26 71 16 67 38Z" fill="#e7a94b"/><circle cx="50" cy="29" r="4" fill="${A}"/>`}[r];
  const beard=r===11?`<path d="M37 48Q38 68 50 69 62 68 63 48 50 56 37 48Z" fill="${A}"/>`:'';
  return `<g>${r===10?hat:''}<path d="M20 71Q24 58 42 57H58Q76 58 80 71Z" fill="${A}"/><path d="M42 57 50 71 58 57Z" fill="${B}"/><ellipse cx="50" cy="46" rx="13" ry="14" fill="${sk}"/>${beard}<circle cx="45" cy="45" r="1.700" fill="#2b1630"/><circle cx="55" cy="45" r="1.700" fill="#2b1630"/><path d="M46 52Q50 55 54 52" stroke="#2b1630" stroke-width="1.500" fill="none"/>${r===10?'<path d="M36 42Q50 28 64 42 50 36 36 42Z" fill="'+A+'"/>':hat}</g>`}
function face(c){
  if(c>=52)return jokerFace(c);
  const s=suit(c),r=rank(c),ic=`<svg viewBox="0 0 24 24"><path d="${P[s]}"/></svg>`;let art,big='';
  if(r>=9&&r<12&&deck()!=='simple')art=pic(`${deck()}/${['jack','queen','king'][r-9]}-${SUITS[s]}`);
  else if(r===12&&deck()!=='simple'){art=`<svg class="art pips" viewBox="0 0 100 142">${s===2?ornate():pip(s,50,71,2)}</svg>`;big=`<svg class="big" viewBox="0 0 24 24"><path d="${P[s]}"/></svg>`}
  else if(r>=9&&r<12){const f=bust(r,s);art=`<svg class="art" viewBox="0 0 100 142"><rect x="26" y="10" width="48" height="122" ${retro?'fill="#fff" stroke="#1d3a7a"':'fill="#f7e3c8"'}/>${f}<g transform="rotate(180 50 71)">${f}</g><path d="M20 71H80" stroke="#e7a94b" stroke-width="2"/></svg>`}
  else{const ps=r===12?[[50,71]]:SP[r+2];
    art=`<svg class="art pips" viewBox="0 0 100 142">${ps.map(([x,y])=>pip(s,x,y,r===12?2:.72,y>72)).join('')}</svg>`;big=`<svg class="big" viewBox="0 0 24 24"><path d="${P[s]}"/></svg>`}
  return `${art}${big}<i>${RN[r]}${ic}</i><i class="b">${RN[r]}${ic}</i>${BACK}`}

function ornate(){ // the ace of spades gets a large pip with white scrollwork
  const half='<path d="M50 52C42 60 31 68 31 79 31 88 41 90 45 83 47 78 42 74 39 78M50 62C46 70 44 74 47 80M37 70C41 68 44 69 45 72M35 88C39 93 46 92 48 86"/><circle cx="39" cy="82" r="1.300" fill="#fff"/>';
  return `${pip(2,50,71,3.100)}<g fill="none" stroke="#fff" stroke-width="1.300" stroke-linecap="round">${half}<g transform="translate(100 0) scale(-1 1)">${half}</g><path d="M50 46V88"/><path fill="#fff" stroke="none" d="M50 39 52.500 44 50 49 47.500 44Z"/></g><g fill="none" stroke="currentColor" stroke-width="1"><path d="M27 36Q50 18 73 36M30 112Q50 124 70 112"/><path d="M34 31Q50 21 66 31" stroke-dasharray=".1 3" stroke-width="2" stroke-linecap="round"/></g>`}
function jokerFace(c){
  if(deck()!=='simple'){const A=c%2?'#1d3a7a':'#c8102e';return `${pic('paris/joker')}<i style="color:${A}">★</i><span class="jk" style="color:${A}">JOKER</span>${BACK}`} // an original jester, red or dark
  const A=c%2?'#1d3a7a':'#c8102e',B='#f2c230';
  return `<svg class="art joker" viewBox="0 0 100 142"><path d="M50 62C44 40 24 34 16 48 24 48 28 56 30 70ZM50 62C56 40 76 34 84 48 76 48 72 56 70 70Z" fill="${A}"/><path d="M34 66Q36 30 50 22 64 30 66 66Z" fill="${B}"/><circle cx="16" cy="50" r="5" fill="${B}"/><circle cx="84" cy="50" r="5" fill="${B}"/><circle cx="50" cy="20" r="5" fill="${A}"/><ellipse cx="50" cy="76" rx="17" ry="18" fill="#f6cfa9"/><path d="M31 66Q50 54 69 66L67 71Q50 61 33 71Z" fill="${A}"/><circle cx="44" cy="74" r="2.200" fill="#2b1630"/><circle cx="56" cy="74" r="2.200" fill="#2b1630"/><path d="M41 82Q50 92 59 82" stroke="#2b1630" stroke-width="2" fill="none"/><path d="M28 98 36 91 43 101 50 92 57 101 64 91 72 98 64 112H36Z" fill="${A}"/><text x="50" y="131" text-anchor="middle" font-size="17" font-weight="700" fill="${A}" font-family="Georgia,serif">JOKER</text></svg><i style="color:${A}">★</i>${BACK}`}
// An original engraved back: Greek key frame, laurel border, scrolling vines, an urn at each end and a rosette
function backArt(){
  const key=(n,x,y,rot)=>`<path transform="translate(${x} ${y}) rotate(${rot})" d="${[...Array(n)].map((_,i)=>`M${i*6} 4.5V0H${i*6+4.5}V3H${i*6+2.2}M${i*6} 4.5H${i*6+6}`).join('')}"/>`;
  const leaf=(x,y,a,z=1)=>`<path transform="translate(${x} ${y}) rotate(${a}) scale(${z})" d="M0 0C2-3 6-3 9 0 6 3 2 3 0 0Z" fill="#fff" stroke="none"/>`;
  const laurel=[...Array(8)].map((_,i)=>leaf(19,68-i*5,-50,.5)+leaf(19,68-i*5,-130,.5)).join('');
  const quarter=`<path d="M19 71V27"/>${laurel}
   <path d="M46 52C34 54 26 47 28 38 30 30 41 31 41 38 41 43 35 44 34 40M28 38C25 31 30 24 37 25 43 26 42 32 38 31M31 50C25 54 24 61 29 64 34 66 37 61 33 59"/>
   ${leaf(29,45,160,.6)}${leaf(36,51,70,.7)}${leaf(40,52,110,.6)}${leaf(31,29,-120,.6)}${leaf(41,35,-40,.6)}${leaf(26,58,150,.5)}${leaf(36,26,-70,.5)}`;
  const urn=`<path fill="#fff" stroke="none" d="M45 22H55L53.500 25C59 28 58 36 52 40V42H55V44H45V42H48V40C42 36 41 28 46.500 25Z"/><path d="M45 25C40 24 39 31 43 32M55 25C60 24 61 31 57 32"/><path d="M43.500 30.500H56.500M44 33.500H56" stroke="#1b2f73"/>${leaf(50,22,-90,.6)}${leaf(48,22,-135,.6)}${leaf(52,22,-45,.6)}`;
  const half=quarter+`<g transform="translate(100 0) scale(-1 1)">${quarter}</g>`+urn;
  const petals=[...Array(12)].map((_,i)=>`<g transform="translate(50 71) rotate(${i*30})">${i%2?'<path d="M8 0H13"/><circle cx="14.500" r="1" fill="#fff" stroke="none"/>':'<path d="M4 0C7-4 11-3 14 0 11 3 7 4 4 0Z" fill="#fff" stroke="none"/>'}</g>`).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 142" width="300" height="426"><rect width="100" height="142" fill="#fff"/><rect x="5" y="5" width="90" height="132" fill="#1b2f73"/><g fill="none" stroke="#fff" stroke-width=".9" stroke-linecap="round"><g stroke-width=".8">${key(14,8,8,0)}${key(14,92,134,180)}${key(20,92,11,90)}${key(20,8,131,-90)}</g><rect x="14.500" y="14.500" width="71" height="113" stroke-width="1.100"/>${half}<g transform="rotate(180 50 71)">${half}</g><circle cx="50" cy="71" r="18"/><circle cx="50" cy="71" r="19.800" stroke-dasharray=".1 2.300" stroke-width="1.300"/>${petals}<circle cx="50" cy="71" r="2.600" fill="#fff"/></g></svg>`}

const backURI=`url("data:image/svg+xml,${encodeURIComponent(backArt())}")`;
document.body.style.setProperty('--back',backURI);
const esc=t=>String(t).replace(/[&<>"']/g,x=>'&#'+x.charCodeAt(0)+';');
const suitSvg=s=>`<svg viewBox="0 0 24 24"><path d="${P[s]}"/></svg>`;
const load=k=>{try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}};
const store=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
let AC;const snd=(f,d=.07,g=.12)=>{try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume().catch(()=>{});const o=AC.createOscillator(),v=AC.createGain(),t=AC.currentTime;o.type='triangle';o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f*.6,t+d);v.gain.setValueAtTime(g,t);v.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(v).connect(AC.destination);o.start();o.stop(t+d)}catch(e){}};
const open=html=>{const d=document.getElementById('dlg');d.onchange=null;d.innerHTML=html;if(!d.open)d.showModal();return d};
// Let the page breathe between slices of work. Unlike setTimeout, this is not slowed down in a background tab.
const breathe=()=>new Promise(r=>{const c=new MessageChannel();c.port1.onmessage=()=>{c.port1.close();r()};c.port2.postMessage(0)});
// Look settings shared by every game: card faces and card size (a multiplier used by each layout)
const SIZES=[['1','Standard'],['1.22','Large'],['1.42','Extra large']],size=()=>{const v=String(load('cards-size'));return SIZES.some(x=>x[0]===v)?+v:1.22};
const deckRadios=()=>radios('deck',deck(),DECKS,'Card faces')+radios('size',size(),SIZES,'Card size');
// A tight hand shows only the corner strip of each card; one card at a time opens fully.
const tight=()=>load('cards-hand')!=='spread',STRIP=.27;
function fan(n,cw,W,open){ // left edge of each card, for a hand centred in width W
  const s=Math.min(cw*STRIP,(W-16-cw)/Math.max(1,n-1)),x0=(W-cw-s*(n-1))/2;if(open<0||open>=n-1)return Array.from({length:n},(_,i)=>x0+i*s);
  const t=Math.min(s,(W-16-2*cw)/Math.max(1,n-2)),x1=Math.max(8,Math.min(x0,W-8-2*cw-t*(n-2)));
  return Array.from({length:n},(_,i)=>x1+(i<=open?i*t:(i-1)*t+cw+2));
}
let touch=false;addEventListener('pointerdown',e=>touch=e.pointerType==='touch'||e.pointerType==='pen',true);addEventListener('keydown',()=>touch=false,true);
const handRadios=()=>radios('hand',tight()?'tight':'spread',[['tight','Tight: a strip of each card. Point at or tap one to open it'],['spread','Spread out']],'Cards in your hand');
const look=t=>{if(t.name==='hand'){store('cards-hand',t.value);return true}if(t.name==='deck')store('cards-deck',t.value);else if(t.name==='size')store('cards-size',t.value);else return false;return true};
const radios=(name,val,items,title)=>`<fieldset><legend>${title}</legend>${items.map(([v,t])=>`<label><input type="radio" name="${name}" id="${name}-${v}" value="${v}" ${String(val)===String(v)?'checked':''}>${t}</label>`).join('')}</fieldset>`;
const GAMES=[['hearts','Hearts'],['gin-rummy','Gin Rummy'],['solitaire','Solitaire'],['freecell','FreeCell']];
const links=here=>`<nav class="links" aria-label="Other games">${GAMES.filter(g=>g[0]!==here).map(g=>`<a href="../${g[0]}/index.html">${g[1]}</a>`).join('')}</nav>`;
return{handRadios,tight,fan,get touch(){return touch},deckRadios,look,size,breathe,suit,rank,RN,SUITS,cname,esc,suitSvg,load,store,snd,open,radios,links,BACK,
  face:(c,classic)=>{retro=classic;return face(c)},
  style:()=>load('cards-style')||'classic',
  setStyle:v=>{store('cards-style',v);document.body.classList.toggle('classic',v==='classic')}};
})();
