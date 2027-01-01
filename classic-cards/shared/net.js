// Playing with friends. One browser hosts and runs the game; others connect straight to it (WebRTC).
// PeerJS's free public service only introduces the browsers to each other.
const Net=(()=>{
  const PRE='classic-hearts-cards-',LET='ABCDEFGHJKMNPQRSTUVWXYZ',$=i=>document.getElementById(i),esc=Kit.esc;
  let h,peer=null,role=null,code='',status='',conns=new Map(),link=null,tries=0,gone=false,timer=null,epoch=0;
  const myId=(()=>{let v;try{v=sessionStorage.getItem('cards-id')}catch(e){}if(!v){v=[...crypto.getRandomValues(new Uint8Array(12))].map(x=>x.toString(36)).join('');try{sessionStorage.setItem('cards-id',v)}catch(e){}}return v})();
  let name=Kit.load('cards-name')||'';
  const clean=t=>String(t||'').replace(/\s+/g,' ').trim().slice(0,14);
  const lib=()=>window.Peer?Promise.resolve():new Promise((ok,no)=>{const s=document.createElement('script');s.src='../shared/peerjs.min.js';s.onload=ok;s.onerror=no;document.head.append(s)});
  const set=t=>{status=t;const b=$('bNet');if(b)b.textContent=role?'Friends ●':'Friends';if($('dlg').open&&$('netBox'))show()};
  const put=(c,m)=>{try{if(c&&c.open)c.send(m)}catch(e){}};
  function stop(){epoch++;clearInterval(timer);timer=null;conns.clear();link=null;if(peer){const p=peer;peer=null;try{p.destroy()}catch(e){}}role=null;code='';tries=0;try{sessionStorage.removeItem('cards-host-'+h.game)}catch(e){}}
  function beat(){clearInterval(timer);timer=setInterval(()=>{const t=Date.now();
    if(role==='host')for(const[id,c]of conns){put(c,{t:'ping'});if(t-c.seen>20000){drop(id,c)}}
    if(role==='guest'&&link){put(link,{t:'ping'});if(t-link.seen>20000){const l=link;link=null;try{l.close()}catch(e){}again()}}},4000)}
  function drop(id,c){if(conns.get(id)!==c)return;conns.delete(id);try{c.close()}catch(e){}h.leave(id);set(status)}

  async function host(resume){
    stop();const me=epoch;role='host';code=resume||Array.from(crypto.getRandomValues(new Uint8Array(6)),x=>LET[x%LET.length]).join('');set('Opening the table…');
    try{await lib()}catch(e){stop();return set('Could not load the multiplayer code')}
    if(me!==epoch)return;
    const make=()=>{const p=peer=new Peer(PRE+h.game+'-'+code);
      p.on('open',()=>{tries=0;try{sessionStorage.setItem('cards-host-'+h.game,code)}catch(e){}set('open');h.changed()});
      p.on('connection',c=>{let id=null;c.seen=Date.now();
        c.on('data',m=>{if(!m||typeof m!=='object'||role!=='host')return;c.seen=Date.now();
          if(m.t==='hello'&&!id){const who=String(m.id||'').slice(0,40);if(!who)return;const old=conns.get(who);conns.set(who,c);if(old&&old!==c)try{old.close()}catch(e){}
            if(!h.join(who,clean(m.name)||'Guest')){conns.delete(who);put(c,{t:'full'});return}id=who;set('open');h.changed()}
          else if(id&&m.t==='bye')drop(id,c);
          else if(id&&m.t!=='ping'&&conns.get(id)===c)h.msg(id,m)});
        c.on('close',()=>id&&drop(id,c));c.on('error',()=>id&&drop(id,c))});
      p.on('disconnected',()=>{if(peer===p)setTimeout(()=>{if(peer===p&&!p.destroyed)try{p.reconnect()}catch(e){}},2000)});
      p.on('error',e=>{if(peer!==p)return;
        if(e.type==='unavailable-id'&&tries++<12){try{p.destroy()}catch(x){}set('Reopening the table…');setTimeout(()=>me===epoch&&make(),3000)}
        else if(!p.open&&!conns.size){stop();set('Could not reach the multiplayer service. Check your connection and try again')}})};
    make();beat();
  }
  function again(){if(role!=='guest'||gone)return;if(tries++>20){const t='The host has left';stop();h.end(t);return set(t)}set('Reconnecting…');h.lost&&h.lost();const me=epoch;setTimeout(()=>me===epoch&&dial(),2000)}
  function dial(){
    const me=epoch;if(peer)try{peer.destroy()}catch(e){}
    const p=peer=new Peer();let done=false;const fail=()=>{if(done||peer!==p||me!==epoch)return;done=true;again()};
    p.on('open',()=>{const c=p.connect(PRE+h.game+'-'+code,{reliable:true});
      c.on('open',()=>{link=c;c.seen=Date.now();put(c,{t:'hello',id:myId,name})});
      c.on('data',m=>{if(!m||typeof m!=='object'||role!=='guest')return;c.seen=Date.now();
        if(m.t==='full'){stop();h.end('That table is full');return set('That table is full')}
        if(m.t==='closed'){stop();h.end('The host ended the game');return set('The host ended the game')}
        if(m.t!=='ping'){const first=status!=='open';tries=0;everIn=true;if(first)set('open');h.state(m);if(first&&$('dlg').open&&$('netBox'))$('dlg').close()}});
      c.on('close',()=>{if(link===c)link=null;fail()});setTimeout(()=>{if(!c.open)fail()},12000)});
    p.on('error',e=>{if(peer!==p)return;if(e.type==='peer-unavailable'&&!everIn){stop();return set('No table with that code is open')}fail()});
  }
  let everIn=false;
  async function join(c){stop();const me=epoch;role='guest';gone=false;everIn=false;code=c;set('Joining…');try{await lib()}catch(e){stop();return set('Could not load the multiplayer code')}if(me!==epoch)return;dial();beat()}
  function leave(){if(!role)return;const was=role;if(was==='guest')put(link,{t:'bye'});else for(const c of conns.values())put(c,{t:'closed'});
    const ids=[...conns.keys()];const p=peer;peer=null;stop();setTimeout(()=>{try{p&&p.destroy()}catch(e){}},400);
    if(was==='host')ids.forEach(i=>h.leave(i));else h.end('');set('');h.changed()}
  const DIR={hearts:'hearts',rummy:'gin-rummy'};
  const url=()=>(location.protocol==='file:'?'https://reedharder.github.io/classic-cards/'+DIR[h.game]+'/':location.href.split('#')[0].replace(/index\.html$/,''))+'#join-'+code;

  function show(pre=''){
    const err=!role&&status?`<p role="alert"><b>${esc(status)}</b></p>`:'',nm=$('netName')?$('netName').value:name,cd=$('netCode')?$('netCode').value:pre;
    let b;
    if(!/^https?:|^file:/.test(location.protocol)||!window.RTCPeerConnection)b='<p>This browser cannot connect to other players.</p>';
    else if(!role)b=`${err}<label for="netName" style="min-height:30px">Your name</label><input type="text" id="netName" maxlength="14" autocomplete="off" value="${esc(nm)}">
      ${pre||cd?'':`<div class="row-btn"><button class="go" id="netHost">Open a table</button></div><p>Friends take the place of computer players in your current game.</p>`}
      <label for="netCode" style="min-height:30px">Code from a friend</label><input type="text" id="netCode" maxlength="6" autocapitalize="characters" autocomplete="off" value="${esc(cd)}"><div class="row-btn"><button class="${pre?'go':'alt'}" id="netJoin">Join their table</button></div>`;
    else if(role==='host')b=status==='open'?`<p>Send friends this link, or have them enter the code under Friends.</p><p style="font-size:34px;font-weight:700;letter-spacing:.12em;text-align:center;margin:6px 0;-webkit-user-select:text;user-select:text">${code}</p><p style="overflow-wrap:anywhere;-webkit-user-select:text;user-select:text">${esc(url())}</p><p><b>At the table:</b> ${h.people().map(esc).join(', ')}</p><p>Keep this page open and in front: the game runs in your browser.</p><div class="row-btn"><button class="alt" id="netStop">Close the table</button><button class="go" id="netCopy">Copy link</button></div>`:`<p>${esc(status)}</p><div class="row-btn"><button class="alt" id="netStop">Cancel</button></div>`;
    else b=`<p>${status==='open'?`You are at table ${code}. At the table: ${h.people().map(esc).join(', ')}`:esc(status)}</p><div class="row-btn"><button class="alt" id="netStop">Leave</button></div>`;
    const d=Kit.open(`<h2>Play with friends</h2><div id="netBox">${b}</div><div class="row-btn"><button class="alt" id="netOk">${role==='host'&&status==='open'?'Back to the game':'Close'}</button></div>`);
    const keep=()=>{name=clean($('netName').value)||'Guest';Kit.store('cards-name',name)};
    $('netOk').onclick=()=>d.close();
    if($('netHost'))$('netHost').onclick=()=>{keep();host()};
    if($('netJoin'))$('netJoin').onclick=()=>{const c=$('netCode').value.toUpperCase().replace(/[^A-Z]/g,'');if(c.length!==6){status='The code is six letters';return show(pre)}keep();join(c)};
    if($('netStop'))$('netStop').onclick=()=>{leave();d.close()};
    if($('netCopy'))$('netCopy').onclick=()=>navigator.clipboard.writeText(url()).then(()=>$('netCopy').textContent='Copied',()=>$('netCopy').textContent='Copy it by hand');
  }
  function init(hooks){h=hooks;$('bNet').onclick=()=>{if(!role)status='';show()};
    const m=/^#join-([A-Za-z]{6})$/.exec(location.hash);if(m){history.replaceState(null,'',location.pathname+location.search);show(m[1].toUpperCase());return}
    let c;try{c=sessionStorage.getItem('cards-host-'+h.game)}catch(e){}if(c)host(c)}
  return{init,leave,show,get role(){return role},get name(){return name},get ready(){return role==='guest'&&!!link},get live(){return status==='open'},
    send:(id,m)=>put(conns.get(id),m),say:m=>put(link,m)};
})();
