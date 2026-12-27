/* ===== Co-op (step 3a): hosting, joining, seeing each other; the host's creatures, time and weather on guests =====
   One player hosts their world: their game runs it (creatures, spawning, time, weather) and sends each guest what is
   near them about ten times a second. A guest's own player runs on the guest (moving, climbing, swimming) and sends
   its state to the host, where it stands in PL as a "remote" player the creatures can hunt (09 focusP). Joining: the
   guest gives the 4-letter room code; the host answers with its world (a save), the guest builds the same island and
   appears beside the host. Each device keeps a lasting player id (localStorage tcPid), so a friend who drops and joins
   again takes back their own player. A link that goes quiet for 6 s is let go.
   Transport: PeerJS (the free cloud matchmaker, 0.peerjs.com) on real devices; with #mptest in the address, a
   BroadcastChannel between windows of one browser, for testing without the internet.
   Still to come (step 3b): chopping, building, fires, drops and carcasses shared; hits on creatures sent to the host;
   creature damage beyond bites; guests' characters saved in the host's world. */
/* set only on the page load that a join's size reload made: a second mismatch then is a real failure, not a loop (an old note from a join that dropped must not block the next one) */
const NJTRY=(()=>{let v=null;try{v=sessionStorage.getItem('tcJoinTry');sessionStorage.removeItem('tcJoinTry')}catch(e){}return v})();
const NET={role:null,code:'',peer:null,tr:null,conns:[],hc:null,others:{},mir:new Map(),ids:0,snapT:0,stT:0,hseen:0,status:'',left:{}};
/* Old clients award items before contacting the host. Mixing that protocol with
   host-confirmed transactions would duplicate or strand items. */
const NET_PROTOCOL=23;
const NPFX='toothclaw-',NABC='ABCDEFGHJKLMNPQRSTUVWXYZ',NT_TEST=/mptest/.test(location.hash),NMAX=4;
/* (in a #mptest window the id is per window, as two test windows share one browser's storage) */
let NPID='';try{const S=NT_TEST?sessionStorage:localStorage;NPID=S.getItem('tcPid')||'';if(!NPID){NPID='p'+Math.random().toString(36).slice(2,10);S.setItem('tcPid',NPID)}}catch(e){NPID='p'+Math.random().toString(36).slice(2,10)}

/* ---------- transport ---------- */
function ntLoad(){if(NT_TEST||window.Peer)return Promise.resolve();return new Promise((ok,no)=>{const s=document.createElement('script');
 s.src='https://cdn.jsdelivr.net/npm/peerjs@1.5.5/dist/peerjs.min.js';s.onload=ok;s.onerror=()=>no(new Error("Couldn't reach the co-op service. Are you online?"));document.head.appendChild(s)})}
/* a link to one other device: send(msg), onmsg, onclose, open */
function ntWrapPJ(c){const w={open:false,send:m=>{if(w.open)try{c.send(m)}catch(e){}},
  /* still pushing out earlier messages: a slow link (often a relay on mobile data) would otherwise queue them up and fall further and further behind */
  busy:()=>{try{const dc=c.dataChannel;return !!dc&&dc.bufferedAmount>16000}catch(e){return false}},close:()=>{try{c.close()}catch(e){}},onmsg:null,onclose:null,onopen:null};
 c.on('open',()=>{w.open=true;if(w.onopen)w.onopen()});c.on('data',d=>{if(w.onmsg)w.onmsg(d)});
 c.on('close',()=>{if(w.dead)return;w.dead=1;w.open=false;if(w.onclose)w.onclose()});c.on('error',e=>netStatus('Link problem: '+(e.type||e)));return w}
function ntBCHost(code,onConn){const ch=new BroadcastChannel('tcmp-'+code),cs={};
 ch.onmessage=e=>{const d=e.data;if(d.to!=='host')return;
  if(d.ty==='conn'){const w={open:true,send:m=>ch.postMessage({to:d.f,ty:'msg',m}),close:()=>{ch.postMessage({to:d.f,ty:'close'});delete cs[d.f]}};cs[d.f]=w;ch.postMessage({to:d.f,ty:'ok'});onConn(w);return}
  const w=cs[d.f];if(!w)return;if(d.ty==='close'){delete cs[d.f];w.open=false;if(w.onclose)w.onclose();return}if(w.onmsg)w.onmsg(d.m)};
 return{close:()=>ch.close()}}
function ntBCJoin(code,onOpen){const id='g'+Math.random().toString(36).slice(2,8),ch=new BroadcastChannel('tcmp-'+code);
 const w={open:false,send:m=>ch.postMessage({f:id,to:'host',ty:'msg',m}),close:()=>{try{ch.postMessage({f:id,to:'host',ty:'close'});ch.close()}catch(e){}}};
 ch.onmessage=e=>{const d=e.data;if(d.to!==id)return;if(d.ty==='ok'){w.open=true;onOpen(w);return}if(d.ty==='close'){w.open=false;if(w.onclose)w.onclose();return}if(w.onmsg)w.onmsg(d.m)};
 ch.postMessage({f:id,to:'host',ty:'conn'});return w}

/* ---------- what a player looks like to the others ---------- */
const NRS=['dn','pnm','jv','x','y','ang','atk','atkD','bknife','iknife','knife','drown','dying','alive','eat','eatK','gait','grab','hurt','it','iv','jz','mv','ra','riding','mnt','mtid','hop','chg','wht','fly','qz','tune','row','rvx','rvy','rx','ry','shk','skn','swim','tool','wake','wp','wz','armor','coat','helm','cap','shoes','hp','run','sta','r','slp','look',...CHAR_KEYS];
function netPState(p){const o={pid:p.pid||NPID};for(const k of NRS){const v=p[k];if(v!==undefined)o[k]=typeof v==='number'?Math.round(v*100)/100:v}
 if(p.climb)o.cl={h:p.climb.h||0,h0:p.climb.v?p.climb.v.h0:0,off:p.climb.off?1:0};if(p.sit)o.sit=1;if(p.perch)o.perch=1;if(p.fall)o.fall=1;if(!o.look)o.look=LOOK;return o}
function netApplyP(p,s){for(const k of NRS)if(k in s)p[k]=s[k];p.climb=s.cl?{h:s.cl.h,v:{h0:s.cl.h0,nx:0,ny:0},off:s.cl.off?{}:null}:null;
 p.sit=s.sit?{}:null;p.perch=s.perch?{}:null;p.fall=s.fall?{}:null;if(p._x==null){p._x=p.x;p._y=p.y}
 /* animation clocks only arrive 10 times a second: keep them running in between (netAnim) so legs don't step or look slow */
 const now=performance.now(),dtr=p._at?Math.max(.04,(now-p._at)/1000):.1,v=p._b&&typeof s.wp==='number'&&s.wp>=p._b.wp?Math.min(8,(s.wp-p._b.wp)/dtr):0;
 p._wpv=(p._wpv||0)*.4+v*.6;const ch=p.climb?p.climb.h:null,pch=p._b?p._b.ch:null;p._chv=ch!=null&&pch!=null?Math.max(-300,Math.min(300,(ch-pch)/dtr)):0;
 p._b={ch};for(const k of NANI)p._b[k]=p[k];p._at=now}
const NANI=['jz','jv','wp','it','dying','atk','eat','hurt','shk','skn','wake','grab','iv','hop'],NDOWN=['atk','eat','hurt','shk','skn','wake','grab','iv','hop'];
function netAnim(p){const b=p._b;if(!b)return;const e=Math.min(.15,(performance.now()-p._at)/1000);
 if(typeof b.wp==='number')p.wp=b.wp+p._wpv*e;
 /* a jump carries on along its arc (same pull as the player's own) until it lands */
 if(p.climb&&b.ch!=null)p.climb.h=b.ch+p._chv*e;
 if(b.jz>0&&typeof b.jv==='number')p.jz=Math.max(0,b.jz+b.jv*e-.5*JUMP_G*e*e);for(const k of NDOWN)if(b[k]>0)p[k]=Math.max(0,b[k]-e);if(b.it>0)p.it=b.it+e;if(b.dying>0)p.dying=b.dying+e}

/* ---------- hosting ---------- */
function netHost(fixed){if(NET.role||P?.testWorld&&state!=='title')return;if(DEATH==='perma'){netStatus("Permadeath worlds can't be shared.");return}
 const code=fixed||[...Array(4)].map(()=>NABC[Math.floor(Math.random()*NABC.length)]).join('');netStatus('Opening a room…');
 ntLoad().then(()=>{NET.role='host';NET.code=code;P.pid=NPID;P.pnm=NNAME;if(NET.death0==null){NET.death0=DEATH;DEATH='things'}NET.bd={};NET.boff={};netWReset();
  if(NT_TEST){NET.tr=ntBCHost(code,netAccept);netStatus('');coopSync();clStart();return}
  const peer=new Peer(NPFX+code);NET.peer=peer;
  peer.on('open',()=>{NET.hTries=0;netStatus('');coopSync();clStart()});peer.on('connection',c=>netAccept(ntWrapPJ(c)));
  peer.on('error',e=>{if(e.type==='unavailable-id'){try{peer.destroy()}catch(_){}NET.role=null;
   /* a shared world's own code can be held for a while after its last host vanished: wait for it */
   if(fixed){if((NET.hTries=(NET.hTries||0)+1)<30){netStatus('Waiting for the room to free up…');setTimeout(()=>netHost(fixed),3000)}else netStatus('That room is still in use. Try again in a minute.')}else netHost()}else netStatus('Problem: '+(e.type||e))});
  peer.on('disconnected',()=>{try{peer.reconnect()}catch(_){}})}).catch(e=>netStatus(e.message))}
function netAccept(w){w.seen=performance.now();w.onmsg=m=>netHostMsg(w,m);w.onclose=()=>netDrop(w)}
function netHostMsg(w,m){w.seen=performance.now();
 if(m.t==='hello'&&m.protocol!==NET_PROTOCOL){netStatus('Your friend needs the latest game version.');w.send({t:'full',incompatible:1});setTimeout(()=>w.close(),500);return}
 if(m.t==='hello'&&m.sz&&m.sz!==WSIZE){w.send({t:'welcome',protocol:NET_PROTOCOL,size:WSIZE});return}
 if(m.t==='hello'&&m.mig){const old=NET.conns.find(c=>c.pid===m.pid);if(old){NET.conns=NET.conns.filter(c=>c!==old);old.dropped=1}
  let rp=PL.find(p=>p!==P&&p.pid===m.pid)||NET.left[m.pid];if(!rp){rp=mkP();rp.wake=0;rp.inv={...rp.inv};const kept=NET.mps&&NET.mps.seed===WSEED&&NET.mps.m[m.pid];if(kept)rp.sv=kept}
  rp.x=m.x;rp.y=m.y;Object.assign(rp,{pid:m.pid,look:m.look,pnm:String(m.nm||'A friend').slice(0,14),remote:1,alive:true,dying:0});delete NET.left[m.pid];if(!PL.includes(rp))PL.push(rp);
  w.pid=m.pid;w.rp=rp;w.live=1;NET.conns.push(w);w.send({t:'rewelcome',size:WSIZE,hn:NNAME,hp:NPID});w.send({t:'band',bd:Object.assign({},NET.bd||{})});toast(`${rp.pnm} is back`);coopSync();return}
 if(m.t==='hello'){const old=NET.conns.find(c=>c.pid===m.pid);if(old){NET.conns=NET.conns.filter(c=>c!==old);old.dropped=1;try{old.close()}catch(e){}}
  else if(NET.conns.length>=NMAX-1){w.send({t:'full'});setTimeout(()=>w.close(),300);return}
  if(m.pid===NPID){w.send({t:'full'});setTimeout(()=>w.close(),300);return}/* (the same device twice) */
  let rp=PL.find(p=>p!==P&&p.pid===m.pid)||NET.left[m.pid];
  if(!rp){rp=mkP();rp.wake=0;rp.inv={...rp.inv};const s=netFarSpot();rp.x=s[0];rp.y=s[1];
   const kept=NET.mps&&NET.mps.seed===WSEED&&NET.mps.m[m.pid];if(kept){rp.sv=kept;if(kept.x!=null&&walk(kept.x,kept.y)){rp.x=kept.x;rp.y=kept.y}}}
  Object.assign(rp,{pid:m.pid,look:m.look,pnm:String(m.nm||'A friend').slice(0,14),remote:1,alive:true,dying:0});delete NET.left[m.pid];if(!PL.includes(rp))PL.push(rp);
  w.pid=m.pid;w.rp=rp;NET.conns.push(w);netSendWorld(w,rp);
  if(NET.bd)w.send({t:'band',bd:Object.assign({},NET.bd)});
  toast(old?`${rp.pnm} is back`:`${rp.pnm} joined your world`);coopSync();return}
 if(!w.rp||w.dropped||w.gone)return;
 if(m.t==='st'&&m.ev&&NET.srel)for(const e of m.ev){netSndPlay(e);NET.srel.push([w.pid,e])}
 if(m.t==='boff'||m.t==='bacc'||m.t==='bleave'){netBandDo(w.pid,m);return}
 if(m.t==='pvp'){if(firstPacket(w,m.event))netPvpRoute(w.pid,m);return}
 if(m.t==='pvpAck'){netPvpCredit(w.pid,m.event);return}
 if(m.t==='rev'){netReviveRoute(w.pid,m);return}
 if(m.t==='fog'){if(m.to===NPID)netFogMerge(m.f);else{const o=NET.conns.find(c=>c.pid===m.to);if(o)o.send({t:'fog',f:m.f})}return}
 if(m.t==='station'){netHostStation(w,m);return}
 if(m.t==='claim'){netHostClaim(w,m);return}
 if(m.t==='w'){
  m.c=(m.c||[]).filter(([id])=>{const p=netLookup(id);return p&&!NDEL.has(p)&&p.k!=='torch'&&!sharedStations.has(p.k)});
  m.g=(m.g||[]).filter(id=>{const k=netLookup(id)?.k;return k!=='torch'&&!sharedStations.has(k)});
  m.a=(m.a||[]).filter(([id])=>!netLookup(id));
  if(m.s){netKeep(w,m.s);delete m.s}
  netWApply(m);for(const o of NET.conns)if(o!==w&&o.rp)o.send(m);return}

 if(m.t==='da'){if(!drops.some(o=>o._n===m.o[0])){const d={drop:1,x:m.o[2],y:m.o[3],b:m.o[4],_n:m.o[0]};if(m.o[1])d.k=m.o[1];drops.push(d)}return}
 /* Harvesting is an ordered request. Never accept a guest's absolute carcass counts. */
 if(m.t==='me'){netKeep(w,m.s);return}
 if(m.t==='dd'){if(!firstPacket(w,m.event))return;const d=dinos.find(e=>e.nid===m.i);if(d){const was=d.dying||d.dead,hs=HITSTOP;NET.noFeat=1;try{withP(w.rp,()=>damageDino(d,m.dmg,m.fx,m.fy,true))}finally{NET.noFeat=0;HITSTOP=hs}
   if(!was&&!d.tame)w.send({t:d.dying||d.dead?'kill':'strike',event:m.event,i:m.i,tool:m.tool})}return}
 if(m.t==='pet'){if(!firstPacket(w,m.event))return;const d=dinos.find(e=>e.nid===m.i);if(d)petDo(d,{nm:m.nm,md:m.md,hm:m.hm,free:m.free,hurt:m.hurt,bolt:m.bolt,away:m.away,fx:m.fx,fy:m.fy},w.pid);return}/* a name or an order for a pet, or what happened to it as they rode (a meal or its saddle is a claim: netSpend) */
 if(m.t==='flute'){if(!firstPacket(w,m.event))return;w.rp.qzn=String(m.nm||'').slice(0,18);w.rp.qzs=m.sd?1:0;withP(w.rp,()=>qzCall(w.rp));return}/* they played their flute */
 if(m.t==='trm'){if(!firstPacket(w,m.event))return;withP(w.rp,scareAll);return}/* their mammoth trumpeted */
 if(m.t==='shv'){if(!firstPacket(w,m.event))return;const d=dinos.find(e=>e.nid===m.i);if(d)shoveDino(d,m.x,m.y,m.T,m.far);return}/* their pachyrhinosaurus threw it back */
 if(m.t==='ig'){if(!firstPacket(w,m.event))return;const d=dinos.find(e=>e.nid===m.i);if(d)withP(w.rp,()=>ignite(d,w));return}/* their fire arrow set it alight */
 if(m.t==='st'){w.live=1;netApplyP(w.rp,m.s);if(m.e!=null)w.rtt=Math.max(0,Math.round(performance.now()-m.e))}else if(m.t==='bye')netDrop(w)}
function netDrop(w){if(w.gone)return;w.gone=1;w.station=null;NET.conns=NET.conns.filter(c=>c!==w);if(w.dropped||!w.rp)return;/* (no rp: only asked the world size, never joined) */
 if(w.rp){PL=PL.filter(p=>p!==w.rp);NET.left[w.pid]=w.rp}toast(`${w.rp&&w.rp.pnm||'A friend'} left your world`);
 if(NET.bd&&NET.bd[w.pid]){const b=NET.bd[w.pid];delete NET.bd[w.pid];netBandTidy();netBandSend({k:'leave',who:w.pid,band:b})}coopSync()}
/* the world for a guest: this world's save, with their own player standing beside you and no creatures (those come
   from the host as they move) */
function netGuestSave(rp){const s=svMake();s.hnm=clName();s.dinos=[];delete s.dev;s.nests=[];s.carcs=[];s.drops=[];s.fog=rp.sv?.explored||null;s.death='things';delete s.mp;
 s.P=rp.sv?Object.assign({},rp.sv,{x:rp.x,y:rp.y}):{x:rp.x,y:rp.y,map:1,jrV:2,inv:{}};delete s.P.explored;return s}
/* the world goes as small text pieces (a large island is a few hundred KB): one big message can stall on a slow link
   with no sign of life; pieces let the friend's screen count up, and their join only gives up when nothing arrives */
const NCH=12000;
function netSendWorld(w,rp){const j=JSON.stringify(netGuestSave(rp)),n=Math.ceil(j.length/NCH);
 w.send({t:'welcome',protocol:NET_PROTOCOL,size:WSIZE,n});for(let i=0;i<n;i++)w.send({t:'wpart',i,d:j.slice(i*NCH,(i+1)*NCH)})}
/* a free spot to stand near (x, y) */
function netSpot(x,y){for(let r=2;r<8;r+=.5)for(let a=0;a<12;a++){const u=x+Math.cos(a/12*TAU+r)*r,v=y+Math.sin(a/12*TAU+r)*r;if(walk(u,v)&&canStand(u,v,.4))return[u,v]}return[x,y]}
function netStop(){exitStation();NET.occupied=null;setTimeout(()=>{try{netTribeHud()}catch(e){}},0);if(NET.role==='host'){NET.mps={seed:WSEED,m:netSavedPlayers()};clStop();for(const w of NET.conns){w.send({t:'bye'});w.dropped=1;try{w.close()}catch(e){}}PL=PL.filter(p=>!p.remote)}
 if(NET.role==='guest'||NET.role==='joining'){if(NET.hc){if(NET.role==='guest'){netFlushGuest();NET.hc.send({t:'me',s:netMe(true)})}/* your latest self, for the world to keep */NET.hc.send({t:'bye'});try{NET.hc.close()}catch(e){}}}
 try{if(NET.tr)NET.tr.close();if(NET.peer)NET.peer.destroy()}catch(e){}
 if(NET.death0!=null){DEATH=NET.death0;NET.death0=null}if(P&&P.dn>0)netRealDie(P.dnc||'Bled out.');
 const wasGuest=NET.role==='guest';NET.handed=0;Object.assign(NET,{role:null,code:'',peer:null,tr:null,conns:[],hc:null,others:{},wparts:null,wq:null,sq:null});
 for(const d of NET.mir.values())d.dead=true;NET.mir.clear();anyDead=true;coopSync();return wasGuest}

/* ---------- joining ---------- */
function netJoin(code){code=(code||'').toUpperCase().trim();if(code.length!==4){netStatus('Type the 4-letter code first.');return}
 if(NET.role)netStop();netStatus('Looking for the game…');
 ntLoad().then(()=>{NET.role='joining';NET.code=code;
  /* never hang: if the join hasn't got into the world in 30 s, say where it stopped */
  const jt=NET.jt=(NET.jt||0)+1;NET.hseen=performance.now();
  const chk=()=>{if(NET.jt!==jt||NET.role!=='joining')return;if(performance.now()-NET.hseen<30000){setTimeout(chk,2000);return}
   netFail(!(NET.hc&&NET.hc.open)?"Couldn't reach the host. Check the code and try again.":NET.wparts?'The world stopped arriving at '+Math.floor(NET.wgot/NET.wparts.length*100)+'%. Try again.':"The host didn't answer. Is their game still open?")};setTimeout(chk,2000);
  const go=w=>{netStatus('Connected, getting the world…');NET.hc=w;NET.hseen=performance.now();w.onmsg=netGuestMsg;w.onclose=()=>netLost('The host left the game.');w.send({t:'hello',protocol:NET_PROTOCOL,pid:NPID,look:MY_STYLE.look,sz:WSIZE,nm:NNAME})};
  if(NT_TEST){const w=ntBCJoin(code,go);NET.hc=w;setTimeout(()=>{if(NET.role==='joining'&&!w.open)netFail('No game with that code.')},4000);return}
  const peer=new Peer();NET.peer=peer;
  peer.on('open',()=>{const w=ntWrapPJ(peer.connect(NPFX+code,{reliable:true}));w.onopen=()=>go(w);
   setTimeout(()=>{if(NET.role==='joining'&&!w.open)netStatus('Still trying to reach the host…')},10000)});
  peer.on('disconnected',()=>{if(NET.role==='joining')netStatus('Lost the co-op service, retrying…');try{peer.reconnect()}catch(e){}});
  peer.on('error',e=>netFail(e.type==='peer-unavailable'?'No game with that code.':'Problem: '+(e.type||e)))}).catch(e=>netFail(e.message))}
function netGuestMsg(m){NET.hseen=performance.now();
 if(m.incompatible||m.t==='welcome'&&m.protocol!==NET_PROTOCOL){
  NET.cloudTry=null;netFail('Different game versions. Update both games before joining.');return}
 if(m.t==='welcome'){NET.joinChanges=[];
  if(m.size!==WSIZE){/* a world of another size needs the page built for it: reload and join again */
   if(NJTRY===NET.code+m.size){netFail("Couldn't set up that world size on this device ("+m.size+' / '+WSIZE+').');return}
   try{if(styleChosen)sessionStorage.setItem('tcJoinStyle','1');sessionStorage.setItem('tcJoin',NET.code);sessionStorage.setItem('tcJoinTry',NET.code+m.size)}catch(e){}netStatus('Getting the world ready…');
   if(NET.hc){NET.hc.onclose=null;NET.hc.send({t:'bye'});try{NET.hc.close()}catch(e){}}NET.role=null;NET.jt=0;
   const pr=NET.peer;setTimeout(()=>{try{if(pr)pr.destroy()}catch(e){}reloadWith(m.size,LOOK)},250);return}
  if(m.save){NET.jt=0;netStatus("Building your friend's island…");netEnter(m.save);return}
  NET.wparts=new Array(m.n);NET.wgot=0;netStatus('Getting the world… 0%');return}
 if(m.t==='wpart'&&NET.role==='joining'&&NET.wparts){if(NET.wparts[m.i]==null){NET.wparts[m.i]=m.d;NET.wgot++}
  const n=NET.wparts.length;netStatus('Getting the world… '+Math.floor(NET.wgot/n*100)+'%');
  if(NET.wgot<n)return;let save=null;try{save=JSON.parse(NET.wparts.join(''))}catch(e){netFail("The world didn't arrive whole. Try joining again.");return}
  NET.wparts=null;NET.jt=0;NET.hostName=(save.hnm||'').replace(/'s world$/,'');netStatus("Building your friend's island…");netEnter(save);return}
 if(m.t==='backup'&&NET.role==='guest'){netBackupPart(m);return}
 if(m.t==='station'&&NET.role==='guest'){netGuestStation(m);return}
 if(m.t==='receipt'&&NET.role==='guest'){netReceipt(m);return}
 if(m.t==='snap'&&NET.role==='guest'){NET.occupied=m.locks?new Map(m.locks):null;NET.ts=m.ts;if(m.sc)NET.succ=m.sc;if(m.hp)NET.hostPid=m.hp;NET.tsAt=performance.now();if(m.rt!=null)NET.rtt=m.rt;netSnap(m);netGObjs(m);if(m.ev)for(const e of m.ev)netSndPlay(e)}
 else if(m.t==='w'&&NET.role==='joining')(NET.joinChanges??=[]).push(m);
 else if(m.t==='w'&&NET.role==='guest')netWApply(m);
 else if(m.t==='msh'&&NET.role==='guest')mtrJoin(m);/* the host's meteor shower beginning */
 else if(m.t==='eru'&&NET.role==='guest'){const c=ERU.cp;eruSet(m);ERU.cp=c;ERS.mk='';ERS.rc=[]}/* the volcano: when, and the lava's way */
 else if(m.t==='ebl'&&NET.role==='guest')eruFall(m);/* one of its rocks on its way down */
 else if(m.t==='efi'&&NET.role==='guest')ERS.fire.push({x:m.f[0],y:m.f[1],tr:m.f[2],l:ERU_FIRE*(m.f[2]?.6:.5),ph:R()*9,p:null});
 else if(m.t==='mtl'&&NET.role==='guest')mtrFall(m,1);/* one of its meteors starting to fall */
 else if(m.t==='band')netBandSet(m);
 else if(m.t==='boff')netOffered(m.from,m.nm);
 else if(m.t==='pvph'&&NET.role==='guest'){
  if(firstPacket(NET,m.event)&&netTakeHit(m.dmg,m.fx,m.fy,m.from)&&m.event)NET.hc.send({t:'pvpAck',event:m.event})}
 else if(m.t==='pvpWear'&&NET.role==='guest'&&firstPacket(NET,m.event))wear(m.tool);
 else if(m.t==='gh')giantHit(+m.x||0,+m.y||0);
 else if(m.t==='tell')toast(String(m.s).slice(0,120));/* news of their own pet */
 else if(m.t==='fog')netFogMerge(m.f);
 else if(m.t==='revh'&&NET.role==='guest')netRevived(m.from);
 else if(m.t==='dim'&&NET.role==='guest'){if(P.slp>=SLEEP_LIE)netDim()}/* (up again already: the host sees it and calls it off) */
 else if(m.t==='undim')NET.dim=0;
 else if(m.t==='wake'&&NET.role==='guest'){if(P.slp>0)NET.wakeNow=m}
 else if(m.t==='hurt'&&NET.role==='guest'){if(P.alive)hurtP(m.a,m.c)}
 else if((m.t==='strike'||m.t==='kill')&&!firstPacket(NET,m.event))return;
 else if(m.t==='strike'&&NET.role==='guest')huntCredit(m.tool,false);
 else if(m.t==='kill'&&NET.role==='guest'){huntCredit(m.tool,true);const d=NET.mir.get(m.i);P.kills=(P.kills||0)+1;if(d){try{jrKill(d)}catch(e){}try{if(typeof featKill==='function')featKill(d)}catch(e){}}}
 else if(m.t==='hit'&&NET.role==='guest'){const d=NET.mir.get(m.i);if(d&&P.alive)hitPlayer(d)}
 else if(m.t==='full')netFail('That game is full (4 players).');
 else if(m.t==='hoh'){NET.hoParts=new Array(m.n);NET.hoGot=0}
 else if(m.t==='hop'&&NET.hoParts){if(NET.hoParts[m.i]==null){NET.hoParts[m.i]=m.d;NET.hoGot++}if(NET.hoGot===NET.hoParts.length){try{NET.hoState=JSON.parse(NET.hoParts.join(''))}catch(e){NET.hoState=null}NET.hoParts=null}}
 else if(m.t==='rewelcome'&&NET.role==='rejoining'){for(const d of dinos)d.dead=true;dinos.length=0;nests.length=0;NET.mir.clear();NET.others={};NET.mig=null;NET.role='guest';if(m.hp!==NET.hostPid)NET.backup=NET.backParts=null;NET.hostPid=m.hp;
  NET.hseen=performance.now();netStatus('');toast(`${m.hn||'Your friend'} is hosting now`);coopSync()}
 else if(m.t==='bye'){if(m.off&&NET.role==='guest'){netStop();toTitle();toast('The host took the world offline');return}if(NET.role==='guest')netMigrate(m.nh);else netLost('The host ended the game.')}}
function netEnter(save){if(!ready||lateI<LATE.length){setTimeout(()=>netEnter(save),300);return}
 BOOT.hold=false;BOOT.loadThen(()=>netEnter2(save))}
function netEnter2(save){try{netEnter3(save)}catch(e){const m=(e&&e.message)||String(e);setTimeout(()=>{toast("Joining hit a problem: "+m.slice(0,90))},1200);throw e}}
function netEnter3(save){
 if(styleChosen||!save.P?.look)Object.assign(save.P,MY_STYLE);newGame(save);netWReset();P.pnm=NNAME;NET.cloudTry=null;if(WCID)clRemember({id:WCID,nm:save.hnm||'A shared world',size:WSIZE,day:dayN});dinos.length=0;nests.length=0;NET.mir.clear();NET.role='guest';DEATH='things';
 for(const m of NET.joinChanges||[])netWApply(m);NET.joinChanges=null;
 fresh=false;state='play';MSTACK=[];show(null);[cam.x,cam.y]=scrF(P);camInit=false;updInv();netStatus('');toast('You joined your friend\'s world');
 /* building the world took a while: start the silence clock now and tell the host we're in */
 NET.hseen=performance.now();NET.stT=0;if(NET.hc)NET.hc.send({t:'st',s:netPState(P)})}
function netFail(msg){if(NET.cloudTry){const id=NET.cloudTry;NET.cloudTry=null;netStop();clTake(id);return}netStop();netStatus(msg);netUnhold();if(state==='title')coopSync()}
/* a join after a size reload that didn't work out: take the loading screen down and show why on the Co-op screen */
function netUnhold(){if(!BOOT.hold)return;BOOT.hold=false;if(state==='title')BOOT.runAfter(()=>{try{menuOpen('join')}catch(e){}})}
function netLost(msg){if(NET.role==='joining'){netFail(msg);return}if(NET.role==='guest'){netMigrate(null);return}const g=netStop();if(g){toTitle();toast(msg)}}

/* ---------- the world, sent and received ---------- */
/* what a guest needs to draw a creature as the host sees it */
const NDF=['zz','carry','down','alt','bank','bite','bru','bsz','bw','call','dying','eDT','eLF','eW','eatPh','eatT','flap','frz','hurt','it','ldT','lt','lwf','mdk','mv','ph','pit','pivT','qlift','rec','run','trot','sink','st','toss','tw','vocA','vocF','vocOn','wind','wmv','wp','wrn','wrun','burn','hp','baby','age','apex','tame','nm','own','mode','hx','hy','hs','tid','fed','layT','pX','pY','sad','g','dep','pch','nk','dz','tru','chw','qg','ya','yt','yT','ff','wildT'];
const NSMOOTH=['wp','it','alt','eatPh','dep','nk'];
function netDSnap(d){if(!d.nid)d.nid=++NET.ids;const o={i:d.nid,k:d.k,x:Math.round(d.x*100)/100,y:Math.round(d.y*100)/100,a:Math.round((d.ang||0)*100)/100};
 for(const k of NDF){const v=d[k];if(v===undefined||v===null||v===0||v===false)continue;o[k]=typeof v==='number'?Math.round(v*100)/100:v}
 if(d.fl)o.fl={e:d.fl.e,k:d.fl.k,x:d.fl.x,y:d.fl.y};if(d.ram)o.ram={st:d.ram.st,t:d.ram.t};return o}
function netSnap(m){if(m.ws)wsTake(m.ws);clk=m.clk;time=clkPhase(clk);dayN=m.day;Object.assign(WX,m.wx||{});
 const seen=new Set();
 for(const o of m.d){seen.add(o.i);let d=NET.mir.get(o.i);
  if(!d){d=svDino({k:o.k,x:o.x,y:o.y,a:o.a,hp:o.hp||1,g:o.g||0,hun:0,b:o.baby?1:0,age:o.age||1,ap:o.apex?1:0,bz:o.bsz||1,t:o.tame?1:0,nm:o.nm,md:'stay'});if(!d)continue;
   d.nid=o.i;d.mir=1;NET.mir.set(o.i,d);dinos.push(d);for(const k of NSMOOTH)if(k in o)d[k]=o[k]}
  d.tx=o.x;d.ty=o.y;d.ta=o.a;
  /* every clock the drawing uses keeps running between snapshots at the rate it was going (a bite's wind-up, a call,
     a wingbeat, the stride): only ten a second arrive. A jump in a value (a timer just started) isn't a rate */
  const tn=performance.now(),dtr=d._nat?Math.max(.04,(tn-d._nat)/1000):0;if(!d._nb){d._nb={};d._nr={}}
  const rd=ridden(d);
  for(const k of NDF){if(rd&&(RIDEK.has(k)||d.k==='quetz'&&FLYK.has(k))){if(d._nr)delete d._nr[k];continue}/* (ridden: it goes as its rider does, 09 rideTick) */const v=k in o?o[k]:typeof d[k]==='boolean'?false:typeof d[k]==='number'?0:k==='mdk'?null:d[k];
   if(typeof v==='number'&&!NSTILL.has(k)){const pv=d._nb[k];let r=dtr&&typeof pv==='number'?(v-pv)/dtr:0;if(Math.abs(r)>(NFAST.has(k)?40:6)||(!NFAST.has(k)&&r>1.5)||(NMONO.has(k)&&r<0))r=0;/* (a timer that just started jumps up: not a rate) */d._nb[k]=v;d._nr[k]=r}
   else{delete d._nr[k]}d[k]=v}
  d._nat=tn;if(d.k==='quetz'&&d.tame&&!!d.baby===!!d.sp.fly)paraSet(d);/* (it has flown: 39) */
  /* growing, grown or its saddle changed: its size, reach and full health here too (the host's own health for it stays) */
  if(d.tame&&MOUNT[d.k]){const g=(d.baby?1+Math.floor((d.age||0)*50):0)*2+(d.sad?1:0);if(d._gs!==g){d._gs=g;const h=d.hp;paraSet(d);d.hp=h}}
  d.fl=o.fl||null;d.ram=o.ram||null}
 for(const[i,d]of NET.mir)if(!seen.has(i)){NET.mir.delete(i);d.dead=true;anyDead=true}
 const ps=new Set();for(const s of m.pl){ps.add(s.pid);let p=NET.others[s.pid];if(!p){p=mkP();p.remote=1;p.pid=s.pid;p.wake=0;NET.others[s.pid]=p}netApplyP(p,s)}
 for(const pid in NET.others)if(!ps.has(pid))delete NET.others[pid]}
/* on a guest, in place of the creatures' own updates: ease each one toward where the host last had it */
const NSTILL=new Set(['hx','hy','hs','tid','fed','layT','pX','pY','sad','hp','age','apex','tame','g','bsz']),NFAST=new Set(['wp','ph','eatPh','alt','lt','ldT']),NMONO=new Set(['yt','wp','lt','ldT','eatPh','it']);
function netMirrorTick(dt){const k=Math.min(1,dt*12),tn=performance.now();
 for(const d of NET.mir.values()){if(d.tx==null)continue;d.x+=(d.tx-d.x)*k;d.y+=(d.ty-d.y)*k;let da=d.ta-d.ang;da=Math.atan2(Math.sin(da),Math.cos(da));d.ang+=da*k;
  if(d._nr){const e=Math.min(.12,(tn-d._nat)/1000);for(const f in d._nr){const r=d._nr[f];if(!r)continue;const b=d._nb[f];let v=b+r*e;if(b>=0&&v<0)v=0;d[f]=v}}}}
/* the host, about ten times a second: each guest gets every creature within reach of them and everyone else's player;
   a guest sends its own player */
function netTick(dt){const t=performance.now();if(NET.role)stationTick(dt);
 if(NET.role==='host'){
  /* a friend still building the world (slow on a phone) gets two minutes; after that, 10 s of silence drops them */
  for(const w of NET.conns.slice())if(t-w.seen>(w.live?10000:120000)){netDrop(w);try{w.close()}catch(e){}}
  if((NET.snapT+=dt)>=.1&&NET.conns.length){NET.snapT=0;netBackupTick();
  const locks=stationLocks(),all=PL.map(p=>p===P?netPState(Object.assign(P,{pid:NPID})):netPState(p));
  for(const w of NET.conns){if(!w.rp||(w.busy&&w.busy()))continue;const rx=w.rp.x,ry=w.rp.y,d=[];
   for(const e of dinos)if(!e.dead&&(e.own===w.pid||Math.abs(e.x-rx)<48&&Math.abs(e.y-ry)<48))d.push(/* (their own pet wherever it is, for their map) */netDSnap(e));
   const ev=[];for(const e of NET.sq)if(netSndNear(e,rx,ry))ev.push(e);for(const[o,e]of NET.srel)if(o!==w.pid&&netSndNear(e,rx,ry))ev.push(e);
   w.send({t:'snap',locks,hp:NPID,sc:NET.conns.filter(c=>c.rp&&!c.dropped).map(c=>c.pid),ts:Math.round(t),rt:w.rtt,clk:Math.round(clk*1000)/1000,day:dayN,ws:WSET,wx:svPick(WX,SV_WX),d,pl:all.filter(s=>s.pid!==w.pid),ns:netNestsNear(rx,ry),dr:netDropsNear(rx,ry),cc:netCarcsNear(rx,ry),ev:ev.length?ev:undefined})}}
  if(NET.snapT===0||!NET.conns.length){NET.sq.length=0;NET.srel.length=0}
  if((NET.fireT=(NET.fireT||0)+dt)>=5){NET.fireT=0;for(const f of fires)if(f.fuel>0)netDirty(f);for(const r of DRYS)if(r.hang?.length)netDirty(r);for(const r of RACKS)if(tanCount(r))netDirty(r);for(const f of FURNACES)if(f.smeltT>0)netDirty(f);for(const p of NBOXES)if(p.inc)netDirty(p)}
  if((NET.wT+=dt)>=.25){NET.wT=0;netWScan();const m=netWFlush();if(m)for(const w of NET.conns)if(w.rp)w.send(m)}}
 else if(NET.role==='guest'){if(t-NET.hseen>10000){netLost('Lost touch with the host.');return}
  netGTake();
  if((NET.wT+=dt)>=.25){NET.wT=0;netFlushGuest()}
  NET.mapT+=dt;if((NET.meT+=dt)>=5){NET.meT=0;const map=NET.mapT>=30;if(map)NET.mapT=0;NET.hc.send({t:'me',s:netMe(map)})}
  if((NET.stT+=dt)>=.1){NET.stT=0;if(!(NET.hc.busy&&NET.hc.busy()))
  NET.hc.send({t:'st',s:netPState(P),e:NET.ts!=null?NET.ts+(t-NET.tsAt):null,ev:NET.sq.length?NET.sq.splice(0):undefined})}}
 if((NET.role==='host'||NET.role==='guest')&&(state==='play'||NET.dim)){netReviveTick(dt);if((NET.slT=(NET.slT||0)+dt)>=.5){NET.slT=0;netSleepTold();netSleepCheck();netSpireTick();netTribeHud()}}
 if((NET.fgT=(NET.fgT||0)+dt)>=.5&&FOG.seen&&(NET.role==='host'||NET.role==='guest')){NET.fgT=0;for(const p of bandMates())netFogAt(p.x,p.y)}
 netPing()
 /* other players drawn where they are, eased between updates */
 const L=NET.role==='host'?PL.slice(1):Object.values(NET.others),k=Math.min(1,dt*12);
 for(const p of L){if(p._x==null||(p.mnt|0)!==(p._mn|0)){p._x=p.x;p._y=p.y;p._mn=p.mnt|0}/* (on or off a mount: straight there, and the hop, 42, is drawn between; eased, the mount slid over to them) */p._x+=(p.x-p._x)*k;p._y+=(p.y-p._y)*k;
  /* turning, and a raft (where it is and which way it points), eased the same way: they came 10 times a second */
  const ea=(a,b)=>a==null?b:a+angD(b,a)*k;p._ang=ea(p._ang,p.ang||0);
  if(p.riding&&p.rx!=null){if(p._rx==null||Math.hypot(p.rx-p._rx,p.ry-p._ry)>3){p._rx=p.rx;p._ry=p.ry}else{p._rx+=(p.rx-p._rx)*k;p._ry+=(p.ry-p._ry)*k}p._ra=ea(p._ra,p.ra??p.ang)}else p._rx=p._ra=null}}
/* the round trip to each friend, on the Co-op screen while it is open */
function netPing(){const e=$('coPing');if(!e||!(NET.pT=(NET.pT||0)+1)||NET.pT%10)return;
 const v=NET.role==='host'?NET.conns.filter(w=>w.rtt!=null).map(w=>w.rtt):NET.rtt!=null?[NET.rtt]:[];e.textContent=v.length?'Ping: '+v.join(', ')+' ms':''}
/* on the host, a creature biting a friend: their own game plays the bite (damage, knockback, sound) on its copy */
function netHit(p,d){const w=NET.conns.find(c=>c.rp===p);if(w){if(!d.nid)d.nid=++NET.ids;w.send({t:'hit',i:d.nid})}}

/* ---------- drawing the other players ---------- */
function netDraw(){if(!NET.role||state==='title')return;const L=NET.role==='host'?PL.slice(1):Object.values(NET.others);
 for(const p of L){if(p._x==null)continue;const sx=p.x,sy=p.y,sa=p.ang,srx=p.rx,sry=p.ry,sra=p.ra;p.x=p._x;p.y=p._y;if(p._ang!=null)p.ang=p._ang;if(p._rx!=null){p.rx=p._rx;p.ry=p._ry;p.ra=p._ra}
  netAnim(p);let pw=null;withP(p,()=>{try{pw=playerM()}catch(e){}});if(!p.fly&&!(pw&&hopShade(p,pw)))shadow(p._x,p._y,gz(p._x,p._y),p.alive?Math.max(3.5,6-(p.jz||0)*.25):9);p.x=sx;p.y=sy;p.ang=sa;p.rx=srx;p.ry=sry;p.ra=sra}}
/* a friend of the other look (man or woman): their models are built when first needed, one at a time */
const LKQ=[];let lkOn=0;
function lookQ(key){if(MD[key]||LKQ.includes(key))return;LKQ.push(key);if(lkOn)return;lkOn=1;
 const step=()=>{const k=LKQ.shift();if(k&&!MD[k]){const m=/^p([a-z]+)(?:A(\d))?(C?)(H[23]?)?(?:S([12]))?~(man|woman)$/.exec(k);
   if(m){HLOOK=m[6];try{MD[k]=m[1]==='row'?model([0,1,2,3,4,5].map(f=>d=>humanM('row',f,6,'paddle',d))):model(framesFor(m[1]).map(([a,f,n])=>d=>humanM(a,f,n,m[1],d,+(m[2]||0),m[3]?1:0,m[4]?+(m[4][1]||1):0,+(m[5]||0))))}finally{HLOOK=null}}}
  if(LKQ.length)setTimeout(step,60);else lkOn=0};setTimeout(step,0)}

/* ================= the world, shared (step 3b) =================
   Each device watches the things near its own player (trees, rocks, builds, fires: the props) and sends what changed,
   appeared or went; the host passes a guest's changes on to the others. Generated things are known by their index from
   the island build (_i, the same on every device); things made in play get a name (_n) when they appear. Drops and
   carcasses are the host's: it sends the ones near each friend with its snapshots, and a friend tells it what they took
   or cut. A friend's blows on a creature are dealt on the host, as them. Sounds: your player's (while it updates) and,
   on the host, the creatures', go to the others with where they happened, and play there */
/* A new namespace on each page load, including after a saved host restarts. */
const netPrefix=Math.random().toString(36).slice(2)+'.';
function netId(){return netPrefix+(NET.uc=(NET.uc||0)+1)}
for(const k of['_nf','_hold'])SV_PT.add(k);
const NDEL=new WeakSet();/* things taken off the island (kept out of the things themselves) */
const NWR=16,netRef=p=>p._i!=null?p._i:p._n,netFpS=p=>svFp(svPick(p,SV_PT)).join(',');
function netWReset(){NET.byI=[];NET.byN=new Map();NET.wakeNow=NET.dim=NET.dimAt=NET.slN=0;NET.claim=null;NET.station=NET.opening=NET.occupied=null;NET.fireT=0;NET.backup=NET.backParts=NET.hoState=NET.hoParts=null;NET.mapT=25;for(const p of props){if(p._i!=null)NET.byI[p._i]=p;else{if(!p._n||NET.byN.has(p._n))p._n=netId();NET.byN.set(p._n,p)}p._nf=undefined}
 NET.wq={c:new Map(),g:new Set(),a:new Map()};NET.wT=0;NET.dgone=new Set();NET.sq=[];NET.srel=[];NET.meT=0;netWScan()}
/* the island's own add/remove, watched (a move is a remove then an add: it goes as a change) */
{const a0=addProp,d0=delProp;
 addProp=function(p){const res=a0(p);NDEL.delete(p);const q=NET.wq;if(!NET.role||NET.ap||!q)return res;
  if(p._i!=null){NET.byI[p._i]=p;if(q.g.delete(p._i))q.c.set(p._i,p);return res}
  if(!p._n)p._n=netId();NET.byN.set(p._n,p);if(q.g.delete(p._n))q.c.set(p._n,p);else q.a.set(p._n,p);return res};
 delProp=function(p){const res=d0(p);NDEL.add(p);const q=NET.wq;if(!NET.role||NET.ap||!q)return res;const r=netRef(p);if(r==null)return res;
  if(q.a.delete(r)){NET.byN.delete(r);return res}q.c.delete(r);q.g.add(r);return res}}
/* what a thing is, to send: its saved fields, with its clocks as "so long ago" (each page's clock starts at its own load) */
function netRec(p){const c=svPick(p,SV_PT);delete c._n;if(typeof c.fT==='number')c.fT-=now;if(typeof c.t0==='number')c.t0-=now;return c}
function netDirty(p){if(!NET.role||!NET.wq||NET.ap||NDEL.has(p))return;
 const id=netRef(p);if(id!=null&&!NET.wq.a.has(id))NET.wq.c.set(id,p)}
function netFlushGuest(){if(!NET.wq||!NET.hc)return;netWScan();const m=netWFlush();if(m){m.s=netMe();NET.hc.send(m)}}
function netWScan(){const q=NET.wq,x0=Math.max(0,Math.floor(P.x-NWR)),x1=Math.min(N-1,Math.floor(P.x+NWR)),y0=Math.max(0,Math.floor(P.y-NWR)),y1=Math.min(N-1,Math.floor(P.y+NWR));
 for(let j=y0;j<=y1;j++)for(let i=x0;i<=x1;i++){const L=pg[j*N+i];if(!L)continue;
  for(const p of L){if(['basket','dry','fire','torch','rack','furnace','nbox'].includes(p.k)||p.gy)continue;/* (these only count down, and each game does that for itself: sent when something happens to one, netDirty) */const f=netFpS(p);if(p._nf===undefined){p._nf=f;continue}if(p._nf===f)continue;p._nf=f;const r=netRef(p);if(r!=null&&!q.a.has(r))q.c.set(r,p)}}}
function netWFlush(){const q=NET.wq;if(!q||(!q.c.size&&!q.g.size&&!q.a.size))return null;
 const m={t:'w',c:[],a:[],g:[...q.g]};for(const[r,p]of q.c)m.c.push([r,netRec(p)]);for(const[n,p]of q.a)m.a.push([n,netRec(p)]);
 for(const r of q.g)if(typeof r==='string')NET.byN.delete(r);q.c.clear();q.a.clear();q.g.clear();return m}
function netLookup(r){return typeof r==='number'?NET.byI[r]:NET.byN.get(r)}
function netWSet(r,c0,chg){
 /* A change cannot create an object. Only an explicit add can do that. */
 let p=netLookup(r);if(chg&&(!p||NDEL.has(p)))return;
 const c=Object.assign({},c0);if(typeof c.fT==='number')c.fT+=now;if(typeof c.t0==='number')c.t0+=now;

 if(!p){if(typeof r!=='string')return;c._n=r;addProp(c);NET.byN.set(r,c);c._nf=netFpS(c);return}
 if(p.k==='basket'&&NET.role==='guest'&&NET.station?.p===p)return;
 if(p.k==='basket'&&p.bx!==c.bx)delete p.box;
 // Guests receive finished outputs from the host instead of ticking jobs locally.
 if(chg&&NET.role==='guest'&&(p.k==='dry'||p.k==='rack'||p.k==='furnace')&&readyCount(c)>readyCount(p))stationDone(p);
 svTouch(p);const cur=svPick(p,SV_PT),dl=NDEL.has(p),mv=dl||c.x!==p.x||c.y!==p.y;if(mv&&!dl)delProp(p);
 for(const k in cur)if(!(k in c)&&k!=='_n')delete p[k];Object.assign(p,c);if(mv)addProp(p);trackLoose(p);p._nf=netFpS(p);if(BOX===p){ivPick=ivDrag=null;renderBag()}}
function netWApply(m){NET.ap=1;try{for(const[r,c]of m.c||[])netWSet(r,c,1);for(const[n,c]of m.a||[])netWSet(n,c);
 for(const r of m.g||[]){const p=typeof r==='number'?NET.byI[r]:NET.byN.get(r);if(p&&!NDEL.has(p)){if(BOX===p)closeBag();if(CFIRE===p&&state==='craft')closeCraft();delProp(p);NET.wq.c.delete(r);NET.wq.a.delete(r)}if(typeof r==='string')NET.byN.delete(r)}}
 catch(e){logEv('net world: '+e.message)}finally{NET.ap=0}}
/* drops and carcasses near (x, y), as the host sends them */
const NOB=46,nr2=v=>Math.round(v*100)/100;
function netNestsNear(x,y){const a=[];for(const n of nests){
 if(n.gone||Math.abs(n.x-x)>NOB||Math.abs(n.y-y)>NOB)continue;
 if(!n._n)n._n=netId();
 const {_n,k,g,x:nx,y:ny,eggs,max,cr,t,sz,ph,fade}=n;
 a.push({_n,k,g,x:nx,y:ny,eggs,max,cr,t,sz,ph,fade,m:n.mom?.nid})}return a}
function netDropsNear(x,y){const L=[];for(const o of drops){if(o.got||Math.abs(o.x-x)>NOB||Math.abs(o.y-y)>NOB)continue;if(!o._n)o._n=netId();L.push([o._n,o.k||0,nr2(o.x),nr2(o.y),nr2(o.b||0)])}return L}
const NCSKIP=new Set(['sp','by','_cf','_hold']);
function netCarcsNear(x,y){const L=[];for(const c of carcs){if(Math.abs(c.x-x)>NOB||Math.abs(c.y-y)>NOB)continue;if(!c._n)c._n=netId();
 const o={};for(const k in c){if(NCSKIP.has(k))continue;const v=c[k];o[k]=typeof v==='number'?nr2(v):v}L.push(o)}return L}
/* a friend: bring the host's drops and carcasses near you into line */
function netGObjs(m){const cx=P.x,cy=P.y;
 if(m.ns){const old=new Map(nests.map(n=>[n._n,n]));
  nests=m.ns.map(o=>Object.assign(old.get(o._n)||{},o,{nest:1,r:.5,mom:NET.mir.get(o.m)||null}))}
 if(m.dr){const have=new Map(),seen=new Set();for(const o of drops)if(o._n)have.set(o._n,o);
  for(const[n,k,x,y,b]of m.dr){seen.add(n);const o=have.get(n);if(o){o._h=1;if(!o.got){o.x=x;o.y=y}continue}if(NET.dgone.has(n))continue;
   const d={drop:1,x,y,b,_n:n,_h:1};if(k)d.k=k;drops.push(d)}
  for(const o of drops)if(o._n&&o._h&&!o.got&&!seen.has(o._n)&&Math.abs(o.x-cx)<NOB&&Math.abs(o.y-cy)<NOB){o._rm=1;o.got=2}}
 if(m.cc){const have=new Map(),seen=new Set();for(const c of carcs)if(c._n)have.set(c._n,c);
  for(const o of m.cc){seen.add(o._n);let c=have.get(o._n);if(c){Object.assign(c,o)}else{if(!SP[o.k])continue;c=Object.assign({},o,{sp:SP[o.k],by:null});carcs.push(c)}}
  carcs=carcs.filter(c=>!(c._n&&!seen.has(c._n)&&Math.abs(c.x-cx)<NOB&&Math.abs(c.y-cy)<NOB))}}
/* Locally spawned drops are announced before they can be claimed. */
function netGTake(){
 for(const o of drops)if(!o._n&&!o.got){
  o._n=netId();NET.hc.send({t:'da',o:[o._n,o.k||0,nr2(o.x),nr2(o.y),nr2(o.b||0)]})}}
/* a friend's blow on a creature: seen and felt at once on their screen, dealt on the host (as them) */
{const dd0=damageDino;damageDino=function(d,dmg,fx,fy,byP,by,tool){
 if(NET.role==='guest'&&d&&d.mir){if(!byP||d.dead||d.dying||d.tame&&d.own&&d.own!==NPID)return;d.hurt=.12;
  const ax=d.x-fx,ay=d.y-fy,q=Math.hypot(ax,ay)||1,fk=Math.min(1,Math.max(.3,dmg/(d.sp.hp*.2)))*Math.min(1,.75/Math.max(.3,d.r));d.fl={e:0,k:fk,x:ax/q,y:ay/q};if(fk>=.6)HITSTOP=Math.max(HITSTOP,.045);
  const hz=d.sp.fly?(d.alt||0)+4:d.sp.hz;burst(d.x,d.y,'#fff3c8',5,hz*.7,1,1);burst(d.x,d.y,'#c8303a',3,hz*.6,1,1);ftext(d.x,d.y,'-'+dmg,'#ffffff',hz+6);
  try{muHit(d)}catch(e){}if(NET.hc)NET.hc.send({t:'dd',event:netId(),i:d.nid,tool,dmg,fx:nr2(fx),fy:nr2(fy)});return}
 const alive=tool&&live(d)&&!d.tame;
 const result=dd0(d,dmg,fx,fy,byP,by);
 if(alive)huntCredit(tool,!!(d.dying||d.dead));
 return result}}
{const fk0=typeof featKill==='function'?featKill:null;if(fk0)featKill=function(d){if(NET.noFeat)return;return fk0(d)}}
function netHurt(p,a,cause){const w=NET.conns.find(c=>c.rp===p);if(w)w.send({t:'hurt',a,c:cause})}
/* sounds */
{const sp0=sPlay;sPlay=function(n,vol,pan,rate){if(NET.recP&&!NET.rpl&&NET.sq&&typeof n==='string'&&n.indexOf('ui_')<0&&NET.sq.length<40)
  NET.sq.push(['p',n,nr2(+vol||0),Math.round((+rate||1)*1000)/1000,nr2(P.x),nr2(P.y)]);return sp0.apply(this,arguments)}}
{const u0=updPlayer;updPlayer=function(dt){if(NET.role&&!P.remote&&netPlayerPre(dt))return;NET.recP=!!NET.role&&!P.remote;try{return u0(dt)}finally{NET.recP=false}}}
const netSRec=()=>NET.role==='host'&&!NET.recP&&!NET.rpl&&NET.sq&&NET.sq.length<40;
{const v0=vox;vox=function(d,st,range,o){if(netSRec()&&d&&!d.mir){if(!d.nid)d.nid=++NET.ids;NET.sq.push(['v',d.nid,st,range||40,nr2(d.x),nr2(d.y)])}return v0.apply(this,arguments)}}
{const s0=sfxAt;sfxAt=function(k,x,y,range){if(netSRec())NET.sq.push(['s',k,nr2(x),nr2(y),range]);return s0.apply(this,arguments)}}
{const n0=nSndAt;nSndAt=function(k,x,y,range,vol,at){if(netSRec())NET.sq.push(['a',k,nr2(x),nr2(y),range||16,vol==null?.8:vol]);return n0.apply(this,arguments)}}
function netSndPlay(e){NET.rpl=1;try{const t=e[0];
 if(t==='p'){const q=sPos(e[4],e[5],20);if(q)sPlay(e[1],e[2]*q[0],q[1],e[3])}
 else if(t==='v'){const d=NET.mir.get(e[1]);if(d)vox(d,e[2],e[3])}
 else if(t==='s')sfxAt(e[1],e[2],e[3],e[4]);else if(t==='a')nSndAt(e[1],e[2],e[3],e[4],e[5])}catch(_){}NET.rpl=0}
const netSndNear=(e,x,y)=>{const ex=e[0]==='p'?e[4]:e[0]==='v'?e[4]:e[2],ey=e[0]==='p'?e[5]:e[0]==='v'?e[5]:e[3];return Math.abs(ex-x)<40&&Math.abs(ey-y)<40};
/* a friend's character is kept in the host's world (their pack, health, journal) and handed back when they come again */
/* One open station per player. Only the host grants access. The request ID
   also identifies the session so a late close or action cannot affect a reopen. */
const sharedStations=new Set(['basket','bench','fire','furnace','rack','dry']);
function stationNear(player,p){
 return player?.alive&&!(player.dn>0)&&p&&!NDEL.has(p)&&Math.hypot(player.x-p.x,player.y-p.y)<2.5}
function stationOwner(p){
 if(!NET.role||!sharedStations.has(p?.k))return;
 if(NET.station?.p===p)return NPID;
 if(NET.role==='host')return NET.conns.find(w=>w.station?.p===p)?.pid;
 return NET.occupied?.get(netRef(p))}
function stationMessage(pid){return WSET.nm&&pid?'In use by '+netName(pid):'Already in use'}
function stationBlocked(p){
 const owner=stationOwner(p);
 if(!owner)return false;
 toast(stationMessage(owner));return true}
function stationLocks(){
 const list=[];
 if(NET.station)list.push([netRef(NET.station.p),NPID]);
 for(const w of NET.conns)if(w.station)list.push([netRef(w.station.p),w.pid]);
 return list.length?list:undefined}
function stationLidDown(p){if(p?.k==='basket'){p.lidV=-1;LIDS.add(p)}}
function netStationOpen(p){
 if(!NET.role)return true;
 if(!stationNear(P,p)||!sharedStations.has(p.k))return false;
 if(NET.station)return NET.station.p===p;
 if(NET.role==='host'){
  if(stationBlocked(p))return false;
  NET.station={p};return true}
 if(NET.role!=='guest'||NET.claim||NET.opening){toast('Waiting for the host');return false}
 netFlushGuest();
 const id=netId();NET.opening={p,id,until:performance.now()+10000};
 NET.hc.send({t:'station',op:'open',r:netRef(p),id});return false}
function netStationClose(){
 const s=NET.station;NET.station=null;
 if(s&&NET.occupied?.get(netRef(s.p))===NPID)NET.occupied.delete(netRef(s.p));
 if(s&&NET.role==='guest')NET.hc?.send({t:'station',op:'close',id:s.id,r:netRef(s.p)})}
function exitStation(){
 if(NET.station){
  if(state==='craft')closeCraft();
  else if(state==='bag'&&BOX)closeBag();
  else netStationClose()}
 if(NET.opening){
  const {p,id}=NET.opening;NET.opening=null;stationLidDown(p);
  if(NET.role==='guest')NET.hc?.send({t:'station',op:'close',id,r:netRef(p)})}}
function stationTick(dt=0){
 if(NET.station&&(!stationNear(P,NET.station.p)||state!==(NET.station.p.k==='basket'?'bag':'craft')))exitStation();
 if(NET.opening&&(state!=='play'||!stationNear(P,NET.opening.p)||performance.now()>NET.opening.until))exitStation();
 if(NET.role==='host')for(const w of NET.conns){
  const s=w.station;if(!s)continue;
  const p=s.p;
  if(!stationNear(w.rp,p)){
   w.station=null;w.send({t:'station',op:'revoke',id:s.id});continue}
  // Only the guest watching a running station needs second-by-second updates.
  if(!(p.smeltT>0||p.fuel>0||p.hides>0||p.hang?.length))continue;
  s.elapsed=(s.elapsed||0)+dt;
  if(s.elapsed>=1&&!w.busy?.()){s.elapsed%=1;w.send({t:'w',c:[[netRef(p),netRec(p)]]})}}}
function netBoxReady(p){return !NET.role||NET.station?.p===p}
function netBoxSave(p){
 if(NET.role==='guest'&&netBoxReady(p))NET.hc.send({t:'station',op:'save',id:NET.station.id,r:netRef(p),bx:p.bx,s:netMe()});
 else if(NET.role==='host')netDirty(p)}
function netHostStation(w,m){
 const p=netLookup(m.r);
 if(!m.id)return;
 if(m.op==='open'){
  const owner=stationOwner(p);
  const ok=!!(!w.station&&!owner&&sharedStations.has(p?.k)&&stationNear(w.rp,p));
  if(ok)w.station={p,id:m.id};
  w.send({t:'station',op:'reply',id:m.id,r:m.r,ok,owner,record:ok?netRec(p):undefined});return}
 if(!p||w.station?.id!==m.id||w.station.p!==p)return;
 if(m.op==='close'){w.station=null;return}
 if(m.op!=='save'||p.k!=='basket'||!stationNear(w.rp,p)||typeof m.bx!=='string'||!m.s)return;
 p.bx=m.bx;delete p.box;svTouch(p);netKeep(w,m.s);netDirty(p)}
function netGuestStation(m){
 if(m.op==='revoke'){if(NET.station?.id===m.id)exitStation();return}
 if(m.op!=='reply'||NET.station?.id===m.id)return;
 const p=netLookup(m.r),request=NET.opening;
 if(request?.id===m.id){
  NET.opening=null;
  if(m.ok&&p&&request.p===p&&state==='play'&&stationNear(P,p)&&!NET.station&&!NET.claim){
   netWSet(m.r,m.record,true);
   NET.station={p,id:m.id};
   if(p.k==='basket')openBasket(p);else openCraft(p.k,p);
   return}
  stationLidDown(request.p);
  if(!m.ok)toast(m.owner?stationMessage(m.owner):'Unavailable')}
 if(m.ok)NET.hc.send({t:'station',op:'close',id:m.id,r:m.r})}

/* The host spends the resource once, and saves the matching award before replying.
   An in-flight player snapshot must not overwrite that award. */
function netClaim(op,p,args={}){
 if(!NET.role||NET.role==='host')return false;
 if(NET.role!=='guest'||NET.claim){if(op!=='drop')toast('Waiting for the host');return true}
 if(op==='drop'&&!p._n)netGTake();
 netFlushGuest();
 const id=netId(),s=netMe();NET.claim={id,op,p,args,draft:ingredients[0]};
 NET.hc.send({t:'claim',id,op,r:PETOPS.has(op)?p.nid:netRef(p),session:NET.station?.id,args,s});return true}

/* what's spent on or got from an animal goes the same way: a meal, a saddle put on or taken off, a calf's mouthful */
const PETOPS=new Set(['petFeed','petSaddle','petUnsaddle','calfFeed']);
function netSpendPet(w,op,d,inv){const mine=d.tame&&(!d.own||d.own===w.pid);
 if(op==='petFeed'){const f=FEED[d.k];if(!mine||!(inv[f]>0)||feedNo(d))return;petDo(d,{feed:1},w.pid);return{[f]:-1}}
 if(op==='petSaddle'){if(!mine||d.sad||!(inv.saddle>0))return;petDo(d,{sad:1},w.pid);return d.sad?{saddle:-1}:undefined}
 if(op==='petUnsaddle'){if(!mine||!d.sad)return;petDo(d,{uns:1},w.pid);return d.sad?undefined:{saddle:1}}
 if(d.tame||!d.baby||d.k!=='mammoth'||d.chw>0||!(inv.grain>0)||petRoom('mammoth',d,w.pid)<1)return;calfFed(d,w.pid);return{grain:-1}}
/* eggs into a nest box: as many as they have, it holds and they've room for, once the host has counted what's in it */
function netSpendBox(w,op,p,a,inv){if(p.k!=='nbox')return;if(op==='boxTake'){const n=p.eggs|0;if(n<1||n>(a.space|0))return;p.eggs=0;netDirty(p);return{egg:n}}
 const e=a.egg,k=eggKind(e);if(!(inv[e]>0)||boxNo(p,e,w.pid))return;const n=Math.min(inv[e],BOX_MAX-(p.inc|0),petRoom(k,p,w.pid));if(n<1)return;boxAdd(p,k,n,w.pid);return{[e]:-n}}
function netSpend(w,m){
 const {op,r,args:a={},s}=m;
 const near=p=>p&&!p.gone&&!p.fade&&Math.hypot(p.x-w.rp.x,p.y-w.rp.y)<5;
 if(PETOPS.has(op)){const d=dinos.find(e=>e.nid===r);return near(d)&&live(d)?netSpendPet(w,op,d,s.inv):undefined}
 if(op==='drop'){
  const o=drops.find(o=>o._n===r);if(!near(o)||o.got)return;
  o.got=2;return {[o.k||'raw']:1}}
 if(op==='egg'){
  const n=nests.find(n=>n._n===r);if(!near(n)||!(n.eggs>0))return;
  const ek=eggOf(n,s.inv,w.pid);n.eggs--;nestAlarm(n);return {[ek]:1}}
 if(['meat','bone','hide'].includes(op)){
  const c=carcs.find(c=>c._n===r);if(!near(c)||!(c[op]>=(op==='meat'?SCRAP:1)))return;
  const k=op==='meat'?(c.k==='leeds'?'fish':'raw'):op;
  c[op]=Math.max(0,c[op]-1);c.jolt=.25;if(op==='hide'&&!c.hide)c.skinned=1;
  for(const d of dinos)if(live(d)&&d.goal==='feed'&&d.tgt===c&&PCHASE[d.k])d.guard=5;
  return {[k]:1}}
 const p=netLookup(r);if(!near(p)||NDEL.has(p))return;
 if(op==='boxPut'||op==='boxTake')return netSpendBox(w,op,p,a,s.inv);
 if(sharedStations.has(p.k)){
  if(!stationNear(w.rp,p))return;
  if(op==='kit'){if(stationOwner(p))return}
  else if(w.station?.p!==p||w.station.id!==m.session)return}
 if(['clearStation','collectDry','tan','untan','hang','unhang','dry','loadForge','unloadForge','ingot','leather'].includes(op)){
  const delta=stationSpend(p,op,a,s.inv);if(delta)netDirty(p);return delta}
 if(op==='kit'){
  delete m.station;delete m.fire;delete m.torch;
  if(!['furnace','torch','basket','dry','lean','rack','trap','seat','cairn','nbox','fwp','rain','bench','fire'].includes(p.k))return;
  if(p.k==='basket'&&getBox(p).some(Boolean))return;
  const items=kitContents(p);if(a.contents&&Object.keys(items).some(k=>items[k]>(a.contents[k]||0)))return;
  if(p.k==='fire')m.fire=fireRecord(p);
  else if(p.k==='torch'&&p.fuel>0){const id=torchPickup(p);m.torch=standLeft(p);items[id]=takeTorch(s,id,m.torch)}
  else if(stationFields[p.k])m.station={id:'k'+p.k,record:stationRecord(p)};
  delProp(p);return items}
 if(p.k==='fire'){
  if(op==='fuel'||op==='unfuel')return changeFireFuel(p,op,a,s.inv);
  if(op==='food')return changeFood(p,a,s);
  if(op==='cook'&&!p.food?.length&&p.fuel>0){
   const recipe=fireRecipes.find(q=>q.id===a.id);if(!recipe)return;
   const count=a.count??1;if(!Number.isInteger(count)||count<1||count>2*STACK)return;
   const cost=Object.entries(recipe.c).map(([k,n])=>[k,n*count]);
   if(!cost.every(([k,v])=>(k==='water'?s.flaskW:s.inv[k])>=v))return;
   delete p.food;delete p.foodPlan;(p.ck??=[]).push(...Array(count).fill(recipe.id));netDirty(p);
   return Object.fromEntries(cost.map(([k,v])=>[k,-v]))}
  if(op==='meal'&&p.dn?.length){
   const items={};p.dn=p.dn.filter(k=>{
    if(!((items[k]||0)<a.space?.[k]))return true;
    items[k]=(items[k]||0)+1;return false});
   if(Object.keys(items).length){netDirty(p);return items}}
  return}
}
function netCredit(player,k,n){
 if(k==='water')player.flaskW=(player.flaskW||0)+n;
 else player.inv[k]=(player.inv[k]||0)+n}
// Suppress delayed duplicate actions as well as immediate retransmissions.
function firstPacket(peer,id){
 if(!id)return true;
 const ids=peer.receivedActions??=new Set();
 if(ids.has(id))return false;
 ids.add(id);if(ids.size>256)ids.delete(ids.values().next().value);
 return true}
function netHostClaim(w,m){
 if(!m.id||!firstPacket(w,m.id))return;
 const items=m.s?.inv&&m.r!=null&&netSpend(w,m);
 if(items){
  for(const [k,n] of Object.entries(items))netCredit(m.s,k,n);
  if(m.station&&m.op==='kit')(m.s[packedKey[m.station.id]]??=[]).push(m.station.record);
  if(m.fire)(m.s.packedFires??=[]).push(m.fire);
  netKeep(w,m.s)}
 // Reflect the station slots and the pack together, before the next world update.
 const snapshot=items&&['furnace','fire'].includes(w.station?.p.k)&&netRef(w.station.p)===m.r?netRec(w.station.p):undefined;
 w.lastClaim=m.id;w.send({t:'receipt',id:m.id,items:items||null,fire:m.fire,torch:m.torch,station:m.station,furnace:snapshot?.k==='furnace'?snapshot:undefined,hearth:snapshot?.k==='fire'?snapshot:undefined})}
function netReceipt(m){
 const c=NET.claim;if(!c||c.id!==m.id)return;NET.claim=null;
 if(!m.items){if(c.op==='drop'){c.p._rm=1;c.p.got=2}else toast('Already taken or changed');return}
 const {op,p}=c,before=c.collectWanted&&collectionSlots();stationResult(op);
 const snapshot=m.hearth||m.furnace;
 if(snapshot&&snapshot.k===p.k&&netLookup(netRef(p))===p)netWSet(netRef(p),snapshot,true);
 if(op==='drop'){p.got=1;p._rm=1;NET.dgone.add(p._n)}
 if(op==='kit'){if(m.items.leather)DID().leather=1;if(P.sit===p)P.sit=null;if(hasProp(p))netWApply({g:[netRef(p)]})}
 if(m.station&&op==='kit')(P[packedKey[m.station.id]]??=[]).push(m.station.record);
 if(m.fire)(P.packedFires??=[]).push(m.fire);
 if(m.torch)for(const k in m.items)if(isTorch(k)&&!(m.items[k]=takeTorch(P,k,m.torch)))toast(TORCH_ADDED);/* (worked out again from what you hold now) */
 for(const [k,n] of Object.entries(m.items))if(n){
  netCredit(P,k,n);if(n>0){if(k==='bone')P.boneSeen=1;gainText(k,n)}}
 if(['meat','bone','hide'].includes(op)){jrHarv(p);if(op!=='bone'){if(op==='hide')DID().skinned=1;knifeWear(p,c.args.tool)}else if(p.sp.hp>=50)DID().skull=1}
 if(op==='food')foodChanged(p);
 if(PETOPS.has(op)||op==='boxPut'||op==='boxTake'){hbSync();NET.ap=1;try{claimDone(op,p,m.items)}finally{NET.ap=0}}
 if(op==='fuel'){DID().lit=1;if(c.args.lit)DID().refuel=1}
 if(op==='meal')recordMeals(m.items);
 if(CFIRE===p&&c.draft===ingredients[0]&&['hang','tan'].includes(op))resetTray();
 if(op==='cook'){
  (P.made??={})[c.args.id]=1;if(CFIRE===p&&c.draft===ingredients[0]){
   if(autoBatch)prefillRecipe();else useTray(Object.fromEntries(Object.entries(m.items).map(([k,v])=>[k,-v])));}
  toast('On the fire: '+NAMES[c.args.id])}
 updInv();pickSnd();if(before&&CFIRE===p)collectionFeedback(before,c.collectWanted);NET.hc.send({t:'me',s:netMe()})}

function netMe(map=false){const s=svPlayer();if(NET.claim)s.pending=NET.claim.id;if(map)s.explored=svFog();return s}
function netKeep(w,s){
 if(!s||s.pending&&w.lastClaim===s.pending)return;
 delete s.pending;
 if(!('explored' in s)&&w.rp.sv?.explored)s.explored=w.rp.sv.explored;
 w.rp.sv=s
}
function netSavedPlayers(){const mp=NET.mps&&NET.mps.seed===WSEED?Object.assign({},NET.mps.m):{};
 for(const p of PL)if(p.remote&&p.pid&&p.sv)mp[p.pid]=p.sv;for(const id in NET.left)if(NET.left[id].sv)mp[id]=NET.left[id].sv;
 return mp}
{const m0=svMake;svMake=function(){const s=m0(),mp=netSavedPlayers();if(Object.keys(mp).length)s.mp=mp;if(NET.death0!=null)s.death=NET.death0;return s}}
{const a0=svApply;svApply=function(sv){NET.mps=sv&&sv.mp?{seed:sv.seed,m:Object.assign({},sv.mp)}:null;return a0(sv)}}

/* ================= players apart (step 4a): separate starts, names, bands, rivals =================
   Everyone starts on their own, somewhere else on the main island. Meeting someone, you can offer to band together
   (they accept on their Co-op screen): a band shares its maps (merged once, then each sees round the others as they go),
   shows each other on the map, and can't hurt each other. Anyone not in your band your blows and arrows hit. Leaving a
   band is instant and announced. The host keeps the band table (NET.bd: pid -> band) and passes offers and blows on */
let NNAME=(()=>{let s='';try{s=localStorage.getItem('tcName')||''}catch(e){}return s.trim().slice(0,14)||('Player '+NPID.slice(-3).toUpperCase())})();
function netSetName(v){v=String(v||'').trim().slice(0,NNMAX);if(!v||v===NNAME)return;NNAME=v;try{localStorage.setItem('tcName',v)}catch(e){}if(P)P.pnm=v;if(typeof clClaimTag==='function')clClaimTag();if(typeof tagCorner==='function')tagCorner()}
const netOthers=()=>NET.role==='host'?PL.slice(1):Object.values(NET.others);
const netPById=pid=>pid===NPID?P:netOthers().find(p=>p.pid===pid);
const netName=pid=>pid===NPID?NNAME:((netPById(pid)||{}).pnm||'A player');
const bandOf=pid=>NET.bd&&NET.bd[pid]||null,sameBand=(a,b)=>{const x=bandOf(a);return!!x&&x===bandOf(b)};
const bandMates=()=>netOthers().filter(p=>p.pid&&sameBand(NPID,p.pid));
/* a start of your own: on the main island, about D from the nearest player (a third of the world, or what the island allows):
   out of sight, a few minutes' walk */
function netFarSpot(){const S=ISL[0],cx=S.x*N,cy=S.y*N,rr=S.r*N*1.28*.8,D=Math.min(rr*1.3,N*.3);let best=null,bs=-Infinity;
 for(let t=0;t<500;t++){const a=Math.random()*TAU,q=Math.sqrt(Math.random())*rr,x=cx+Math.cos(a)*q,y=cy+Math.sin(a)*q;
  if(x<6||y<6||x>N-6||y>N-6||!land(x,y)||!walk(x,y)||!canStand(x,y,.5))continue;
  let m=1e9;for(const p of PL)m=Math.min(m,Math.hypot(p.x-x,p.y-y));const sc=-Math.abs(m-D)+Math.random()*4;if(sc>bs){bs=sc;best=[x,y]}}
 return best||netSpot(P.x,P.y)}
/* asking: the host handles its own like anyone's */
function netBandAct(t,o){const m=Object.assign({t},o||{});if(NET.role==='host')netBandDo(NPID,m);else if(NET.hc)NET.hc.send(m)}
function netBandDo(from,m){NET.bd=NET.bd||{};NET.boff=NET.boff||{};const now2=performance.now();
 if(m.t==='boff'){const to=m.to,a=netPById(from),b=netPById(to);if(!a||!b||sameBand(from,to)||Math.hypot(a.x-b.x,a.y-b.y)>9)return;
  NET.boff[to]={from,t:now2};if(to===NPID)netOffered(from,netName(from));else{const w=NET.conns.find(c=>c.pid===to);if(w)w.send({t:'boff',from,nm:netName(from)})}return}
 if(m.t==='bacc'){const o=NET.boff[from];if(!o||o.from!==m.from||now2-o.t>90000)return;delete NET.boff[from];
  const b=bandOf(m.from)||('b'+m.from);NET.bd[m.from]=b;NET.bd[from]=b;netBandSend({k:'join',a:from,b:m.from});return}
 if(m.t==='bleave'){const b=bandOf(from);if(!b)return;delete NET.bd[from];netBandTidy();netBandSend({k:'leave',who:from,band:b});return}}
/* a band of one is no band */
function netBandTidy(){const n={};for(const id in NET.bd)n[NET.bd[id]]=(n[NET.bd[id]]||0)+1;for(const id in NET.bd)if(n[NET.bd[id]]<2)delete NET.bd[id]}
function netBandSend(ev){const m={t:'band',bd:Object.assign({},NET.bd),ev};for(const w of NET.conns)if(w.rp)w.send(m);netBandSet(m)}
/* everyone: the new table, and what happened */
function netBandSet(m){const old=NET.bd||{};if(NET.role!=='host')NET.bd=m.bd||{};const ev=m.ev;setTimeout(netTribeHud,0);
 if(ev&&ev.k==='join'&&sameBand(NPID,ev.a)){
  if(ev.a===NPID){toast(`You and ${netName(ev.b)} are now a tribe`);for(const p of bandMates())netSendFog(p.pid)}
  else{toast(`${netName(ev.a)} joined your tribe`);netSendFog(ev.a)}}
 if(ev&&ev.k==='leave'){if(ev.who===NPID)toast('You have gone your own way');else if(old[NPID]&&old[NPID]===ev.band)toast(`${netName(ev.who)} has gone their own way`)}
 if(MENU==='coop')coopSync()}
function netOffered(from,nm){const o=NET.myOff={from,nm,t:performance.now()};
 askPush({key:'tribe',q:`Join ${nm}'s tribe?`,yes:()=>{if(NET.myOff===o){NET.myOff=null;netBandAct('bacc',{from})}},no:()=>{if(NET.myOff===o)NET.myOff=null},gone:()=>{if(NET.myOff===o)NET.myOff=null}});if(MENU==='coop')coopSync()}
/* Yes / No questions in game, in the toast's spot, one at a time: a tribe invite (gone after 10 s: they ask again) or a
   friend request (after 10 s it waits on the Friends screen). Y / N keys too (dg243, dg244) */
let ASKQ=[],ASK=null;
function askPush(a){ASKQ=ASKQ.filter(x=>x.key!==a.key);if(ASK&&ASK.key===a.key){clearTimeout(ASK.t);ASK=null}ASKQ.push(a);askNext()}
function askNext(){const e=$('askPop');if(!e||ASK)return;const a=ASKQ.shift();if(!a){e.classList.remove('on');document.body.classList.remove('asking');return}ASK=a;
 $('taQ').textContent=a.q;e.classList.add('on');document.body.classList.add('asking');document.body.style.setProperty('--askH',e.offsetHeight+'px');
 const bar=e.querySelector('.tabar i');bar.style.transition='none';bar.style.width='100%';void bar.offsetWidth;bar.style.transition='width 10s linear';bar.style.width='0%';
 a.t=setTimeout(()=>{if(ASK!==a)return;ASK=null;a.gone&&a.gone();askNext();if(MENU==='coop')coopSync()},10000)}
function askAnswer(yes){const a=ASK;if(!a)return;clearTimeout(a.t);ASK=null;uiClick();(yes?a.yes:a.no)&&(yes?a.yes:a.no)();askNext();if(MENU==='coop')coopSync()}
$('taYes').onclick=()=>askAnswer(true);$('taNo').onclick=()=>askAnswer(false);
addEventListener('keydown',e=>{if(!ASK||e.repeat||/^(INPUT|TEXTAREA)$/.test((e.target||{}).tagName||''))return;if(e.code==='KeyY')askAnswer(true);else if(e.code==='KeyN')askAnswer(false)});
/* maps: sent whole once on banding, merged (each place the better seen of the two); then each device sees round its bandmates */
function netSendFog(to){const f=svFog();if(!f)return;if(NET.role==='host'){const w=NET.conns.find(c=>c.pid===to);if(w)w.send({t:'fog',f})}else if(NET.hc)NET.hc.send({t:'fog',to,f})}
function netFogMerge(str){if(!str)return;if(!FOG.seen){FOG.seen=new Uint8Array(N*N);FOG.x=-99}const S=FOG.seen,a=str.split(',').map(Number);let k=0;
 for(let i=0;i+1<a.length;i+=2){const v=a[i]*17,n=a[i+1];if(v>0)for(let j=k,e=Math.min(S.length,k+n);j<e;j++)revealTile(S,j,v);k+=n}}
function netFogAt(x,y){if(!FOG.seen)return;const R=13,S=FOG.seen;
 for(let j=Math.max(0,Math.floor(y-R));j<=Math.min(N-1,Math.ceil(y+R));j++)for(let i=Math.max(0,Math.floor(x-R));i<=Math.min(N-1,Math.ceil(x+R));i++){
  const d=Math.hypot(i+.5-x,j+.5-y)/R;if(d>=1)continue;const v=Math.min(255,Math.round((1-d)*3.2*255)),k=j*N+i;revealTile(S,k,v)}}
/* the big map: your bandmates, by name */
function netMapMarks(g,at,F){if(!NET.role)return;netSpotMarks(g,at,F);for(const p of bandMates()){const[X,Y]=at(p._x??p.x,p._y??p.y),r=Math.max(4,5*F);
 g.beginPath();g.arc(Math.round(X),Math.round(Y),r,0,TAU);g.lineWidth=3;g.strokeStyle='#10261c';g.stroke();g.fillStyle='#7fd0ff';g.fill();
 const nm=p.pnm||'';if(nm){const tx=Math.round(X+r+3),ty=Math.round(Y+4);g.lineWidth=Math.max(3,Math.round(4*F));g.strokeStyle='#10261c';g.strokeText(nm,tx,ty);g.fillStyle='#cfeeff';g.fillText(nm,tx,ty)}}}
/* rivals: anyone alive, on your level, not in your band */
function netRival(reach,maxd){if(!NET.role||NET.role==='joining'||!WSET.pvp)return null;let b=null,bd=maxd;
 for(const p of netOthers()){if(p.iv>0||!(p.alive||p.dn>0)||!p.pid||sameBand(NPID,p.pid))continue;const x=p._x??p.x,y=p._y??p.y;
  if(lvlGap(P,{x,y,jz:p.jz||0}))continue;const dd=Math.hypot(x-P.x,y-P.y)-P.r-(p.r||.3)-.2;/* a little generous: they're a moment behind */if(dd<reach&&dd<bd){bd=dd;b=p}}
 return b}
function netArrowRival(a){if(!NET.role||!WSET.pvp)return null;for(const p of netOthers()){if(!(p.alive||p.dn>0)||!p.pid||sameBand(NPID,p.pid))continue;const x=p._x??p.x,y=p._y??p.y;if(Math.hypot(x-a.x,y-a.y)<(p.r||.3)+.3)return p}return null}
function netPvp(p,dmg,tool){
 const m={t:'pvp',to:p.pid,dmg:Math.round(dmg*10)/10,fx:nr2(P.x),fy:nr2(P.y),event:netId(),tool};
 if(NET.role==='host')netPvpRoute(NPID,m);else if(NET.hc)NET.hc.send(m)}
function netPvpRoute(from,m){
 if(sameBand(from,m.to)||!WSET.pvp)return;
 const w=NET.conns.find(c=>c.pid===m.to);
 if(m.to!==NPID&&!w)return;
 if(TOOLS[m.tool]&&m.event){
  const pending=NET.blows??=new Map();
  if(pending.size>=128)pending.delete(pending.keys().next().value);
  pending.set(m.event,{from,to:m.to,tool:m.tool})}
 if(m.to===NPID){if(netTakeHit(m.dmg,m.fx,m.fy,from))netPvpCredit(NPID,m.event)}
 else w.send({t:'pvph',dmg:m.dmg,fx:m.fx,fy:m.fy,from,event:m.event})}
function netPvpCredit(to,event){
 const hit=NET.blows?.get(event);if(!hit||hit.to!==to)return;
 NET.blows.delete(event);
 if(hit.from===NPID)wear(hit.tool);
 else NET.conns.find(w=>w.pid===hit.from)?.send({t:'pvpWear',event,tool:hit.tool})}
/* struck by another player: as a creature's blow (armour counts), pushed away from them */
function netTakeHit(dmg,fx,fy,from){if(P.remote)return;if(P.dn>0){netRealDie(`Finished off by ${netName(from)}.`);return true}if(P.iv>0||!P.alive)return;loseHealth(dmg*ARMK[P.armor|0]*helmetFactor(P.helm));if(P.mnt)throwOff(fx,fy,0);try{armWear()}catch(e){}
 P.iv=.3;P.hurt=.3;flash=1;shake=Math.max(shake,.25);pHurtSnd();burst(P.x,P.y,'#e03a3a',8,14,1,1);
 const ax=P.x-fx,ay=P.y-fy,q=Math.hypot(ax,ay)||1;move(P,ax/q*.45,ay/q*.45);if(P.hp<=0)die(`Killed by ${netName(from)}.`);return true}
/* the Co-op screen's part: your name, your band, offers */
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
function netBandHTML(){if(NET.role!=='host'&&NET.role!=='guest')return'';const mates=bandMates(),me=bandOf(NPID);let h='<p class="lbl">Your tribe</p>';
 h+=`<p class="msub">${mates.length?'With '+mates.map(p=>esc(p.pnm||'a player')).join(', '):'On your own'}</p>`;
 const o=NET.myOff;/* (an invite to you pops up in game: askPush) */
 for(const p of netOthers())if(p.alive&&p.pid&&!sameBand(NPID,p.pid)&&!(o&&o.from===p.pid&&performance.now()-o.t<90000)&&Math.hypot((p._x??p.x)-P.x,(p._y??p.y)-P.y)<8)h+=`<button class="mb" data-boff="${esc(p.pid)}">Invite ${esc(p.pnm||'them')} to your tribe</button>`;
 if(me)h+=`<button class="mb" id="coLeave">Leave your tribe</button>`;return h}
const NNMAX=10;/* longest name: with its _1234 it still fits the Player tag box (dg238) */
const netNameHTML=()=>`<div class="plgrid"><p class="lbl">Your name</p><p class="lbl">Player tag</p><span></span><input id="coName" class="cocodein" maxlength="${NNMAX}" autocomplete="off" value="${esc(NNAME)}"><div id="coTag" class="cocodein cotag">${NTAGN?esc(netTag()):'Getting it…'}</div><button class="mb" id="coTagCopy"${NTAGN?'':' disabled'}>Copy</button></div>`;/* name and tag side by side, then the other-device box, then your player code (dg237) */
function netBandBind(){const q=id=>$(id);if(q('coName')){q('coName').onchange=e=>netSetName(e.target.value);q('coName').onkeydown=e=>{if(e.key==='Enter')e.target.blur();e.stopPropagation()}}
 if(q('coLeave'))q('coLeave').onclick=()=>{netBandAct('bleave');};
 for(const b of document.querySelectorAll('[data-boff]'))b.onclick=()=>{netBandAct('boff',{to:b.dataset.boff});b.textContent='Invite sent';b.disabled=true}}

/* ================= players apart (step 4b): downed and revived, sleeping together, seen from the spires =================
   At no health in a shared world you go down for DOWN_T s (lying, creatures lose interest: P.alive false, P.dn > 0).
   A tribemate standing by you for REV_T s gets you up; any blow from a rival finishes you; if nobody comes, you die as
   in "drop bag" (the bundle, lootable by anyone, where you fell; you wake at your shelter). While hosting, the world
   uses "drop bag" (its own choice is kept in its saves). Sleep: you lie there, awake, until every living player is lying down,
   then the screens fade together and the night passes for all (the host moves the clock); till then moving gets you up. On a lookout's cap you
   see the players not in your tribe within its view: a message and a red mark on the map for a minute */
const DOWN_T=30,REV_T=3;
{const die0=die;die=function(cause){
 if((NET.role==='host'||NET.role==='guest')&&P.alive&&!(P.dn>0)&&!P.remote&&!NET.realDie){
  P.climb=null;P.perch=null;try{endPlace()}catch(e){}if(P.slp>0){P.slp=0;fadeTo(0,0)}
  P.hp=0;P.alive=false;P.dying=.001;P.dn=DOWN_T;P.dnc=cause;NET.dnTo=0;nSnd(lookK('hurt'),.7);rumble(1,.6,400);
  toast(`You're down! A tribemate can get you up in the next ${DOWN_T} seconds`);return}
 /* down: only bleeding out or a rival's blow ends it (netRealDie); anything else that would kill you waits */
 if(P.dn>0){if(!NET.realDie)return;P.dn=0;P.alive=true}return die0(cause)}}
function netRealDie(cause){NET.realDie=1;try{P.dn=0;P.alive=true;die(cause)}finally{NET.realDie=0}}
/* each frame of your own player, before its usual update: downed, or lying down waiting for the others */
function netPlayerPre(dt){
 if(P.dn>0){P.dn-=dt;P.mv=false;P.dying+=dt;P.it+=dt;
  if((NET.dnTo-=dt)<=0&&P.dn>2){NET.dnTo=5;if(P.dn<DOWN_T-1)toast(`Down: ${Math.ceil(P.dn)} s left for a tribemate to reach you`)}
  if(P.dn<=0)netRealDie(P.dnc||'Bled out.');return true}
 if(P.slp>0){P.mv=false;P.it+=dt;
  // Lying awake with the world showing: the fade waits for the host to see everyone down.
  if(P.slp>=SLEEP_LIE){if(NET.wakeNow)netDim();else if(lying(dt))lieAwake(dt);return true}
  // The host is gone, or someone got up as it started: back to lying there.
  if(!NET.dim||(NET.role!=='host'&&NET.role!=='guest')||performance.now()-NET.dim>(NET.role==='host'?1e9:25000)){
   NET.dim=0;P.slp=SLEEP_LIE;fadeTo(0,.4);return true}
  if(sleepReady(dt)&&NET.wakeNow){const {gone,restored}=NET.wakeNow;
   for(const id of restored||[])restoreLoose(netLookup(id));
   NET.dim=NET.wakeNow=0;P.slp=0;wakeUp(gone)}
  return true}
 NET.wakeNow=0;if(NET.role==='guest')NET.dim=0;return false}
function netDim(){NET.dim=performance.now();sleepFade()}
/* the host: once everyone living is lying down the screens fade together, and once every screen is black it's morning.
   Until the fade starts anyone can get up; if someone did just then, or a screen never gets there, all of them come back */
function netSleepCheck(){if(NET.role!=='host'||NET.wakeNow)return;
 const L=[P,...PL.slice(1)].filter(p=>p.alive),t=performance.now(),tell=m=>{for(const w of NET.conns)if(w.rp)w.send(m)};
 if(!NET.dim){if(P.alive&&t>=(NET.dimAt||0)&&L.every(p=>p.slp===SLEEP_LIE)){tell({t:'dim'});netDim()}return}
 if(!P.alive||L.some(p=>!(p.slp>0))||t-NET.dim>20000){NET.dim=0;NET.dimAt=t+4000;tell({t:'undim'});return}
 if(!L.every(p=>p.slp===SLEEP_BLACK))return;
 const gone=Math.max(0,phaseClk(.962)-clk);const restored=gone>0?replenishLoose():[];NET.wakeNow={gone};tell({t:'wake',gone,restored})}
/* everyone hears how many are down, so the others know they're being waited for */
function netSleepTold(){const L=[P,...netOthers()].filter(p=>p.alive),n=L.filter(p=>p.slp>0).length;
 if(n===NET.slN)return;NET.slN=n;if(n&&n<L.length&&!NET.dim)toast(`${n} of ${L.length} sleeping`)}
/* reviving: stand by a downed tribemate */
function netReviveTick(dt){if(!P.alive||P.dn>0){NET.rvT={};return}NET.rvT=NET.rvT||{};
 for(const p of bandMates()){const k=p.pid;if(!(p.dn>0)||Math.hypot((p._x??p.x)-P.x,(p._y??p.y)-P.y)>1.7){delete NET.rvT[k];continue}
  const t0=NET.rvT[k]||0,t1=t0+dt;NET.rvT[k]=t1;if(Math.floor(t0*2)!==Math.floor(t1*2))ftext(p._x??p.x,p._y??p.y,t1<REV_T?'Reviving… '+Math.ceil(REV_T-t1):'Up you get!','#9fe6a0',30);
  if(t1>=REV_T){delete NET.rvT[k];netRevive(k);toast(`You got ${p.pnm||'them'} back on their feet`)}}}
function netRevive(to){if(NET.role==='host')netReviveRoute(NPID,{to});else if(NET.hc)NET.hc.send({t:'rev',to})}
function netReviveRoute(from,m){if(!sameBand(from,m.to))return;if(m.to===NPID){netRevived(from);return}const w=NET.conns.find(c=>c.pid===m.to);if(w)w.send({t:'revh',from})}
function netRevived(from){if(!(P.dn>0))return;P.dn=0;P.alive=true;P.dying=0;P.hp=30;P.iv=1.5;P.hurt=0;if(typeof RISE_T==='number')P.wake=RISE_T;toast(`${netName(from)} got you back on your feet`)}
/* the spires: who's out there */
const netDirs=['east','south-east','south','south-west','west','north-west','north','north-east'];
function netSpireTick(){if(!P.perch||!P.alive)return;const R=Math.round(46*Math.pow(WSC,.7)),t=performance.now();NET.spot=NET.spot||{};
 for(const p of netOthers()){if(!p.pid||sameBand(NPID,p.pid)||!(p.alive||p.dn>0))continue;const dx=p.x-P.x,dy=p.y-P.y;if(Math.hypot(dx,dy)>R)continue;
  const old=NET.spot[p.pid];if(!old||t-old.t>60000){const a=Math.atan2(dy,dx),dir=netDirs[((Math.round(a/(PI/4))%8)+8)%8];toast(`You spot ${p.pnm||'someone'} to the ${dir}`)}
  NET.spot[p.pid]={x:p.x,y:p.y,t,nm:p.pnm||''}}}
function netSpotMarks(g,at,F){if(!NET.spot)return;const t=performance.now();
 for(const id in NET.spot){const s=NET.spot[id],age=(t-s.t)/60000;if(age>=1){delete NET.spot[id];continue}const[X,Y]=at(s.x,s.y),r=Math.max(4,5*F);
  g.save();g.globalAlpha=1-age*.8;g.beginPath();g.arc(Math.round(X),Math.round(Y),r,0,TAU);g.lineWidth=3;g.strokeStyle='#10261c';g.stroke();g.fillStyle='#e0503a';g.fill();
  if(s.nm){const tx=Math.round(X+r+3),ty=Math.round(Y+4);g.lineWidth=Math.max(3,Math.round(4*F));g.strokeStyle='#10261c';g.strokeText(s.nm,tx,ty);g.fillStyle='#ffd2c8';g.fillText(s.nm,tx,ty)}g.restore()}}

/* ================= a new host when the host goes (step 4c) =================
   The host keeps a line of succession (guests in the order they joined: NET.succ, sent in its snapshots). Leaving on
   purpose (Stop sharing, Leave) it hands the next in line the whole world (creatures, nests, drops, carcasses, the
   characters it keeps, its own too) and tells everyone who's taking over; just vanishing, the next in line takes over
   with live sightings plus distant creatures and nests from the last complete backup. The new host opens the
   same room code; the others come back to it without building the island again. One left on their own simply plays on
   as the host. While it's being sorted out, nobody's creatures move (as for a guest) */
const netMirr=()=>NET.role==='guest'||NET.role==='migrating'||NET.role==='rejoining';
/* Keep a rolling copy on the next host. Send at most one chunk per snapshot
   and skip busy links. Only a fully received copy replaces the last good one. */
function netCheckpoint(){
 const dn=svDinos(),mp=netSavedPlayers();
 for(const [d,i] of dn.ix)dn.out[i].nid=d.nid||=++NET.ids;
 mp[NPID]=netMe(true);
 const ns=nests.filter(n=>!n.gone).map(n=>{
  n._n||=netId();return {...svPick(n),m:dn.ix.get(n.mom)??-1}});
 return {seed:WSEED,dinos:dn.out,nests:ns,mp,gid}}
function netBackupTick(){
 const w=NET.conns.find(w=>w.rp&&!w.dropped);if(!w?.live||w.busy?.())return;
 if(!w.back){
  if(w.nextBackup>performance.now())return;
  w.back=JSON.stringify(netCheckpoint());w.offset=0}
 const d=w.back.slice(w.offset,w.offset+NCH),first=!w.offset;
 w.offset+=d.length;const last=w.offset===w.back.length;
 w.send({t:'backup',first,last,d});
 if(last){w.back=null;w.nextBackup=performance.now()+15000}}
function netBackupPart(m){
 if(m.first)NET.backParts=[];
 if(!NET.backParts)return;
 NET.backParts.push(m.d);
 if(m.last){
  try{const b=JSON.parse(NET.backParts.join(''));if(b.seed===WSEED)NET.backup=b}catch(e){logEv('Incomplete host backup')}
  NET.backParts=null}}
function netRestoreDistant(){
 const b=NET.backup;
 if(!b||b.seed!==WSEED)return;
 /* Current nearby sightings take precedence over earlier positions in the backup. */
 const far=(o,r)=>Math.abs(o.x-P.x)>r||Math.abs(o.y-P.y)>r;
 const D=b.dinos.map(o=>{
  const seen=NET.mir.get(o.nid);if(seen)return seen;
  if(!far(o,48))return null;
  const d=svDino(o);if(d)dinos.push(d);return d});
 b.dinos.forEach((o,i)=>{if(D[i]&&o.b&&o.m>=0)D[i].mom=D[o.m]||null});
 const seen=new Map(nests.map(n=>[n._n,n]));
 for(const n of b.nests){
  let nest=seen.get(n._n);
  if(!nest&&far(n,NOB)){nest={...n,nest:1,r:.5,mom:D[n.m]||null};nests.push(nest)}
  if(nest?.mom)nest.mom.nest=nest}
 gid=Math.max(gid,b.gid||0);NET.mps={seed:WSEED,m:b.mp};delete NET.mps.m[NPID]}
function netHandOver(){const L=NET.conns.filter(w=>w.rp&&!w.dropped);if(NET.role!=='host'||!L.length){netStop();return}
 netWScan();const pending=netWFlush();if(pending)for(const w of L)w.send(pending);
 const nx=L[0],s=svMake();s.mp=s.mp||{};s.mp[NPID]=netMe(true);s.bd=NET.bd||{};const j=JSON.stringify(s),n=Math.ceil(j.length/NCH);
 nx.send({t:'hoh',n});for(let i=0;i<n;i++)nx.send({t:'hop',i,d:j.slice(i*NCH,(i+1)*NCH)});
 for(const w of L)w.send({t:'bye',nh:nx.pid,nm:nx.rp.pnm});for(const w of L)w.dropped=1;
 NET.handed=1;clStop(1);toast(`You handed the world over to ${nx.rp.pnm||'your friend'}`);setTimeout(()=>{if(NET.role==='host')netStop()},2500)}
/* a guest whose host has gone: the next in line takes over, the rest go to them */
function netMigrate(nh){const succ=(NET.succ||[]).slice();if(nh){const i=succ.indexOf(nh);if(i>0)succ.splice(i,1);if(i!==0)succ.unshift(nh)}
 /* gone without a word: maybe only your own link dropped, so first a few seconds trying the same host again */
 else succ.unshift('@host');
 exitStation();NET.occupied=null;NET.claim=null;if(NET.hc){NET.hc.onclose=null;try{NET.hc.close()}catch(e){}}NET.hc=null;const pr=NET.peer;NET.peer=null;NET.tr=null;setTimeout(()=>{try{if(pr)pr.destroy()}catch(e){}},300);
 NET.role='migrating';NET.mig={succ,i:0};netStatus('The host left: finding the new one…');netMigStep()}
function netMigStep(){const g=NET.mig;if(!g)return;const nh=g.succ[g.i];if(!nh||nh===NPID){netPromote();return}g.t1=performance.now();g.win=nh==='@host'?8000:20000;
 if(nh==='@host')netStatus('Lost the host: trying again…');else toast(`The host left: joining ${netName(nh)}…`);setTimeout(netRejoinTry,nh==='@host'?300:1500)}
function netRejoinTry(){const g=NET.mig;if(!g||(NET.role!=='migrating'&&NET.role!=='rejoining'))return;NET.role='rejoining';const code=NET.code;
 const again=()=>{if(NET.role!=='rejoining')return;try{if(NET.peer)NET.peer.destroy()}catch(e){}NET.peer=null;
  if(performance.now()-g.t1<g.win)setTimeout(netRejoinTry,2500);else{g.i++;NET.role='migrating';netMigStep()}};
 const go=w=>{NET.hc=w;NET.hseen=performance.now();w.onmsg=netGuestMsg;w.onclose=()=>{if(NET.role==='guest')netLost('The host left the game.');else again()};
  w.send({t:'hello',protocol:NET_PROTOCOL,pid:NPID,look:P.look||LOOK,sz:WSIZE,nm:NNAME,mig:1,x:nr2(P.x),y:nr2(P.y)})};
 if(NT_TEST){const w=ntBCJoin(code,go);NET.hc=w;setTimeout(()=>{if(NET.role==='rejoining'&&!w.open)again()},2000);return}
 const peer=new Peer();NET.peer=peer;let opened=false;
 peer.on('open',()=>{const w=ntWrapPJ(peer.connect(NPFX+code,{reliable:true}));w.onopen=()=>{opened=true;go(w)}});
 peer.on('error',()=>again());setTimeout(()=>{if(!opened)again()},7000)}
/* the next host: the old host's world if it handed it over, otherwise the creatures you could see become real */
function netPromote(){const hs=NET.hoState;NET.hoState=null;NET.mig=null;
 if(hs){for(const d of dinos)d.dead=true;dinos.length=0;NET.mir.clear();nests.length=0;
  const D=(hs.dinos||[]).map(svDino);for(const e of D)if(e)dinos.push(e);(hs.dinos||[]).forEach((o,i)=>{if(D[i]&&o.b)D[i].mom=o.m>=0&&D[o.m]?D[o.m]:null});
  for(const n of hs.nests||[]){const m=n.m>=0?D[n.m]||null:null,o={nest:1,k:n.k,g:n.g,mom:m,x:n.x,y:n.y,eggs:n.eggs,max:n.max,cr:n.cr,t:n.t,sz:n.sz,ph:n.ph,r:.5};nests.push(o);if(m)m.nest=o}
  drops=(hs.drops||[]).map(o=>Object.assign({},o));carcs=(hs.carcs||[]).filter(c=>SP[c.k]).map(c=>Object.assign({},c,{sp:SP[c.k],by:null}));
  if(hs.clk!=null){clk=hs.clk;time=clkPhase(clk);dayN=hs.day}NET.mps={seed:WSEED,m:Object.assign({},hs.mp||{})};if(hs.bd)NET.bd=hs.bd}
 else{netRestoreDistant();for(const d of NET.mir.values()){NET.ids=Math.max(NET.ids,d.nid||0);delete d.mir;d.tx=d.ty=d.ta=null;d._nb=d._nr=null;d.goal=null;d.tgt=null;if(!d.sp.fly)d.st='wander'}NET.mir.clear()}
 const oldHost=NET.hostPid;if(NET.bd&&oldHost){delete NET.bd[oldHost];netBandTidy()}
 NET.role='host';NET.conns=[];PL=[P];NET.others={};NET.left={};NET.boff={};NET.hostPid=NPID;P.pid=NPID;P.pnm=NNAME;if(NET.death0==null)NET.death0='things';DEATH='things';
 NET.bd=NET.bd||{};netStatus('');toast(`You're now hosting this world (room ${NET.code})`);netOpenRoom(NET.code,0);coopSync();clStart(true)}
/* the same room code again: the old host's hold on it can take a little while to clear */
function netOpenRoom(code,tries){if(NET.role!=='host')return;if(NT_TEST){NET.tr=ntBCHost(code,netAccept);return}
 const peer=new Peer(NPFX+code);NET.peer=peer;peer.on('connection',c=>netAccept(ntWrapPJ(c)));peer.on('disconnected',()=>{try{peer.reconnect()}catch(_){}});
 peer.on('error',e=>{if(e.type==='unavailable-id'&&tries<30){try{peer.destroy()}catch(_){}setTimeout(()=>netOpenRoom(code,tries+1),3000)}else netStatus('Problem: '+(e.type||e))})}

/* ---------- the Co-op screen ---------- */
function netStatus(s){NET.status=s||'';for(const e of document.querySelectorAll('.cost'))e.textContent=NET.status;
 /* joining under the loading screen (after a size reload): show each step there too */
 if(BOOT.hold&&NET.status)try{$('bootTip').textContent=NET.status}catch(e){}}
/* the multiplayer screens: Join World (title: a room code, your friends, the worlds you've played) and Multiplayer
   (pause: make this world multiplayer / its room code, who's here, your tribe; your friends, to invite). Your name and
   player code are in Options, Player */
function coopSync(){if(typeof tagCorner==='function')tagCorner();if(MENU==='coop')worldSync();else if(MENU==='join')joinSync();else if(MENU==='friends')friendsSync();else if(MENU==='options'&&OPT_TAB==='pl')optPlSync()}
function joinSync(){const b=$('joinBody');if(!b)return;
 b.innerHTML=`<p class="msub">Type the room code your friend sees.</p><input id="coCode" class="cocodein" maxlength="4" autocomplete="off" autocapitalize="characters" placeholder="CODE"><button class="mb sel" id="coJoin">Join</button>`+clHTML();
 netStatus(NET.status);clBind();const q=id=>$(id);
 q('coJoin').onclick=()=>netJoin(q('coCode').value);q('coCode').onkeydown=e=>{if(e.key==='Enter')netJoin(q('coCode').value);e.stopPropagation()};
 if(!joinSync.sy){joinSync.sy=1;clSyncDown().finally(()=>setTimeout(()=>joinSync.sy=0,5000))}}
const netWho=()=>{const L=NET.role==='host'?[NNAME,...PL.slice(1).map(p=>p.pnm||'a friend')]:[NET.hostName||'the host',...Object.values(NET.others).filter(p=>p.pid!==NET.hostPid).map(p=>p.pnm||'a friend'),NNAME];return[...new Set(L)].map(esc).join(', ')};
function worldSync(){const b=$('coBody');if(!b)return;let h='';
 const cp=`<button class="mb" id="coCopy">Make a single-player copy</button>`;
 if(NET.role==='host'){const n=NET.conns.length+1;h=`<p class="lbl">Room code</p><p class="cocode">${NET.code}</p><p class="msub">Friends tap Join World and type this code. Players: ${n} of ${NMAX}.</p><p class="msub">Playing: ${netWho()}</p><p id="coPing" class="msub"></p>${netBandHTML()}${cp}`}
 else if(NET.role==='guest')h=`<p class="msub">You're in ${esc(NET.hostName||'a friend')}'s world.</p><p class="msub">Playing: ${netWho()}</p><p id="coPing" class="msub"></p>${netBandHTML()}<button class="mb" id="coStop">Leave</button>`;
 else if(DEATH==='perma')h=`<p class="msub">Permadeath worlds can't be made multiplayer.</p>`;
 else if(!WMP)h=`<p class="msub">Let up to 3 friends play in this world with you.</p><button class="mb sel" id="coMake">Make this a multiplayer world</button>`;/* (plain words, for kids too: dg235) */
 else h=`<button class="mb sel" id="coHost">Share this world</button>${cp}`;
 b.innerHTML=h;netStatus(NET.status);netBandBind();/* (friends have their own screen now, not here: dg236) */
 const q=id=>$(id);if(q('coHost'))q('coHost').onclick=()=>netHost(WCODE||undefined);
 if(q('coMake'))q('coMake').onclick=()=>{const b=q('coMake');if(clFull()){netStatus(CL_FULLMSG);return}if(!b.dataset.arm){b.dataset.arm=1;b.textContent='Tap again to say yes';return}WMP=true;DEATH='things';netHost();worldSync()};
 if(q('coCopy'))q('coCopy').onclick=()=>netSpCopy();
 if(q('coStop'))q('coStop').onclick=()=>{const g=netStop();if(g)toTitle()}}
/* names over the other players (never over you) when the world's host has Show names on (New Game, or Options, Game): dg237 */
function nmTags(){const box=$('nmTags');if(!box)return;const L=state==='play'&&NET.role&&WSET.nm&&R3.ok?netOthers().filter(p=>p.alive&&p._x!=null):[];
 while(box.children.length<L.length){const d=document.createElement('div');d.className='nmtag';box.appendChild(d)}
 for(let i=0;i<box.children.length;i++){const e=box.children[i],p=L[i];if(!p){if(e.style.display!=='none')e.style.display='none';continue}
  const x=p._x,y=p._y,[X,Y]=prj(x,y,gz(x,y)+(p.jz||0)),sx=(X*S-(R3.offX||0))/DPR,sy=((Y-25)*S-(R3.offY||0))/DPR,t=p.pnm||'A player';
  if(e.textContent!==t)e.textContent=t;e.style.display='';e.style.transform=`translate(${sx.toFixed(1)}px,${sy.toFixed(1)}px) translate(-50%,-100%)`}}
/* Options, Player: your name (and the tag friends know you by) and your player code */
/* Options, Player in the C layout (dg318): you on the left, your player code on the right */
function optPlSync(){const b=$('optPl');if(!b)return;
 b.innerHTML=`<div class="cgrid c2"><div class="ccol"><p class="cgh">You</p><p class="cl">Name</p><div class="cline"><input id="coName" class="cocodein" maxlength="${NNMAX}" autocomplete="off" value="${esc(NNAME)}"></div><p class="cl">Player tag</p><div class="cline"><div id="coTag" class="cocodein cotag">${NTAGN?esc(netTag()):'Getting it…'}</div><button class="mb" id="coTagCopy"${NTAGN?'':' disabled'}>Copy</button></div><p class="msub small">Give your tag to friends so they can find you.</p></div>`+
  `<div class="ccol"><p class="cgh">Player code</p><p class="cl">Your code</p><div class="cline"><div class="pcw"><div id="coPCv" class="cocodein cotag">${netPStars()}</div><button class="pceye" id="coPCshow" aria-label="Show my code">${PCEYE(0)}</button></div><button class="mb" id="coPCcopy">Copy</button></div><p class="cl">Code from another device</p><div class="cline"><input id="coPC" class="cocodein" maxlength="14" autocomplete="off" autocapitalize="characters" placeholder="PLAYER CODE"><button class="mb" id="coPCgo">Use</button></div></div></div>`;netBandBind();netCodeBind();{const c=$('coTagCopy');if(c)c.onclick=e=>{if(!NTAGN)return;btnPress(c,e.detail>0);clCopy(netTag(),null,c)}}netStatus(NET.status);if(CL.tagOk!==NNAME+'_'+NTAGN&&!CL.tagBusy)clClaimTag()}
/* after a reload into the host's world size, join again by itself */
addEventListener('error',e=>{try{if(BOOT.on&&(BOOT.hold||NET.role))$('bootTip').textContent='Error: '+String(e.message||e.error||'?').slice(0,120)}catch(_){}});
/* read once as the page starts: the page being left (still running for a moment while a slow phone reloads) must not take it */
let NJOIN=null;try{NJOIN=sessionStorage.getItem('tcJoin');sessionStorage.removeItem('tcJoin')}catch(e){}
if(NJOIN){BOOT.hold=true;try{$('bootTip').textContent="Joining your friend's world…"}catch(e){}}
setInterval(()=>{if(!ready||lateI<LATE.length||!NJOIN||NET.role)return;const c=NJOIN;NJOIN=null;netJoin(c)},500);
addEventListener('pagehide',()=>{if(NET.role)netStop()});
/* the host's window in the background (another tab, minimised, behind another window): the browser stops drawing it, and
   with that the whole game stopped, so the guests' creatures froze where they were (flyers hanging in the air over their
   nests). A worker's timer isn't held back like the page's own, so while it's hidden it steps the world, the clock and
   what the guests are sent, 20 times a second, until it's in front again */
const NBG={w:null,last:0};
function netBgStep(){if(!document.hidden||NET.role!=='host'||!ready){NBG.last=0;return}
 const t=performance.now();let dt=NBG.last?Math.min(.5,(t-NBG.last)/1000):.05;NBG.last=t;now=t/1000;
 while(dt>1e-4){const s=Math.min(.05,dt);dt-=s;netTick(s);worldTime(s);world(s)}}
function netBgOn(){if(NBG.w||NET.role!=='host'||!document.hidden)return;NBG.last=0;
 try{NBG.w=new Worker(URL.createObjectURL(new Blob(['setInterval(()=>postMessage(0),50)'],{type:'text/javascript'})));NBG.w.onmessage=netBgStep}
 catch(e){NBG.w={terminate(){clearInterval(this.i)},i:setInterval(netBgStep,50)}}}
document.addEventListener('visibilitychange',()=>{if(document.hidden)netBgOn();else if(NBG.w){NBG.w.terminate();NBG.w=null}});
/* your tribe under the health and stamina: its name (after whoever started it, the first to invite) and who's in it
   with you, a downed tribemate in red. Kept up to date twice a second and whenever the tribes change */
function netTribeHud(){const e=$('tribe');if(!e)return;const b=(NET.role==='host'||NET.role==='guest')?bandOf(NPID):null;
 if(!b){if(!e.hidden){e.innerHTML='';e.hidden=true}return}
 NET.bnm=NET.bnm||{};const fp=b.slice(1);if(fp===NPID||netPById(fp))NET.bnm[b]=netName(fp);const tn=NET.bnm[b]?NET.bnm[b]+"'s tribe":'Your tribe';
 let h=`<b>${esc(tn)}</b><span>${esc(NNAME)} (you)</span>`;for(const p of bandMates())h+=`<span${p.dn>0?' class="dn"':''}>${esc(p.pnm||'A player')}${p.dn>0?' - down':''}</span>`;
 if(e.innerHTML!==h)e.innerHTML=h;e.hidden=false}
