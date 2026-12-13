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
const NRS=['x','y','ang','atk','bknife','knife','drown','dying','alive','eat','eatK','gait','grab','hurt','it','iv','jz','mv','ra','riding','row','rvx','rvy','rx','ry','shk','skn','swim','tool','wake','wp','wz','armor','coat','helm','hp','run','sta','r','slp','look'];
function netPState(p){const o={pid:p.pid||NPID};for(const k of NRS){const v=p[k];if(v!==undefined)o[k]=typeof v==='number'?Math.round(v*100)/100:v}
 if(p.climb)o.cl={h:p.climb.h||0,h0:p.climb.v?p.climb.v.h0:0,off:p.climb.off?1:0};if(p.sit)o.sit=1;if(p.perch)o.perch=1;if(p.fall)o.fall=1;if(!o.look)o.look=LOOK;return o}
function netApplyP(p,s){for(const k of NRS)if(k in s)p[k]=s[k];p.climb=s.cl?{h:s.cl.h,v:{h0:s.cl.h0,nx:0,ny:0},off:s.cl.off?{}:null}:null;
 p.sit=s.sit?{}:null;p.perch=s.perch?{}:null;p.fall=s.fall?{}:null;if(p._x==null){p._x=p.x;p._y=p.y}
 /* animation clocks only arrive 10 times a second: keep them running in between (netAnim) so legs don't step or look slow */
 const now=performance.now(),dtr=p._at?Math.max(.04,(now-p._at)/1000):.1,v=p._b&&typeof s.wp==='number'&&s.wp>=p._b.wp?Math.min(8,(s.wp-p._b.wp)/dtr):0;
 p._wpv=(p._wpv||0)*.4+v*.6;p._b={};for(const k of NANI)p._b[k]=p[k];p._at=now}
const NANI=['wp','it','dying','atk','eat','hurt','shk','skn','wake','grab','iv'],NDOWN=['atk','eat','hurt','shk','skn','wake','grab','iv'];
function netAnim(p){const b=p._b;if(!b)return;const e=Math.min(.15,(performance.now()-p._at)/1000);
 if(typeof b.wp==='number')p.wp=b.wp+p._wpv*e;for(const k of NDOWN)if(b[k]>0)p[k]=Math.max(0,b[k]-e);if(b.it>0)p.it=b.it+e;if(b.dying>0)p.dying=b.dying+e}

/* ---------- hosting ---------- */
function netHost(){if(NET.role)return;if(DEATH==='perma'){netStatus("Permadeath worlds can't be shared.");return}
 if(WSIZE==='xl'){netStatus("Extra large worlds are single-player only.");return}
 const code=[...Array(4)].map(()=>NABC[Math.floor(Math.random()*NABC.length)]).join('');netStatus('Opening a room…');
 ntLoad().then(()=>{NET.role='host';NET.code=code;P.pid=NPID;P.look=LOOK;netWReset();
  if(NT_TEST){NET.tr=ntBCHost(code,netAccept);netStatus('');coopSync();return}
  const peer=new Peer(NPFX+code);NET.peer=peer;
  peer.on('open',()=>{netStatus('');coopSync()});peer.on('connection',c=>netAccept(ntWrapPJ(c)));
  peer.on('error',e=>{if(e.type==='unavailable-id'){try{peer.destroy()}catch(_){}NET.role=null;netHost()}else netStatus('Problem: '+(e.type||e))});
  peer.on('disconnected',()=>{try{peer.reconnect()}catch(_){}})}).catch(e=>netStatus(e.message))}
function netAccept(w){w.seen=performance.now();w.onmsg=m=>netHostMsg(w,m);w.onclose=()=>netDrop(w)}
function netHostMsg(w,m){w.seen=performance.now();
 if(m.t==='hello'&&m.sz&&m.sz!==WSIZE){w.send({t:'welcome',size:WSIZE});return}
 if(m.t==='hello'){const old=NET.conns.find(c=>c.pid===m.pid);if(old){NET.conns=NET.conns.filter(c=>c!==old);old.dropped=1;try{old.close()}catch(e){}}
  else if(NET.conns.length>=NMAX-1){w.send({t:'full'});setTimeout(()=>w.close(),300);return}
  if(m.pid===NPID){w.send({t:'full'});setTimeout(()=>w.close(),300);return}/* (the same device twice) */
  let rp=PL.find(p=>p!==P&&p.pid===m.pid)||NET.left[m.pid];
  if(!rp){rp=mkP();rp.wake=0;rp.inv={...rp.inv};const s=netSpot(P.x,P.y);rp.x=s[0];rp.y=s[1];
   const kept=NET.mps&&NET.mps.seed===WSEED&&NET.mps.m[m.pid];if(kept){rp.sv=kept;if(kept.x!=null&&walk(kept.x,kept.y)){rp.x=kept.x;rp.y=kept.y}}}
  Object.assign(rp,{pid:m.pid,look:m.look,remote:1,alive:true,dying:0});delete NET.left[m.pid];if(!PL.includes(rp))PL.push(rp);
  w.pid=m.pid;w.rp=rp;NET.conns.push(w);netSendWorld(w,rp);
  toast(old?'Your friend is back':'A friend joined your world');coopSync();return}
 if(!w.rp||w.dropped)return;
 if(m.t==='st'&&m.ev&&NET.srel)for(const e of m.ev){netSndPlay(e);NET.srel.push([w.pid,e])}
 if(m.t==='w'){netWApply(m);for(const o of NET.conns)if(o!==w&&o.rp)o.send(m);return}
 if(m.t==='dg'){const o=drops.find(o=>o._n===m.n);if(o&&!o.got)o.got=2;return}
 if(m.t==='da'){if(!drops.some(o=>o._n===m.o[0])){const d={drop:1,x:m.o[2],y:m.o[3],b:m.o[4],_n:m.o[0]};if(m.o[1])d.k=m.o[1];drops.push(d)}return}
 if(m.t==='cc'){const c=carcs.find(c=>c._n===m.n);if(c)Object.assign(c,m.o);return}
 if(m.t==='me'){w.rp.sv=m.s;return}
 if(m.t==='dd'){const d=dinos.find(e=>e.nid===m.i);if(d){const was=d.dying||d.dead,hs=HITSTOP;NET.noFeat=1;try{withP(w.rp,()=>damageDino(d,m.dmg,m.fx,m.fy,true))}finally{NET.noFeat=0;HITSTOP=hs}
   if(!was&&(d.dying||d.dead))w.send({t:'kill',i:m.i})}return}
 if(m.t==='st'){w.live=1;netApplyP(w.rp,m.s);if(m.e!=null)w.rtt=Math.max(0,Math.round(performance.now()-m.e))}else if(m.t==='bye')netDrop(w)}
function netDrop(w){if(w.gone)return;w.gone=1;NET.conns=NET.conns.filter(c=>c!==w);if(w.dropped||!w.rp)return;/* (no rp: only asked the world size, never joined) */
 if(w.rp){PL=PL.filter(p=>p!==w.rp);NET.left[w.pid]=w.rp}toast('A friend left your world');coopSync()}
/* the world for a guest: this world's save, with their own player standing beside you and no creatures (those come
   from the host as they move) */
function netGuestSave(rp){const s=svMake();s.dinos=[];s.nests=[];s.carcs=[];s.drops=[];s.fog=null;s.death='things';delete s.mp;
 s.P=rp.sv?Object.assign({},rp.sv,{x:rp.x,y:rp.y}):{x:rp.x,y:rp.y,map:1,jrV:2,inv:{}};return s}
/* the world goes as small text pieces (a large island is a few hundred KB): one big message can stall on a slow link
   with no sign of life; pieces let the friend's screen count up, and their join only gives up when nothing arrives */
const NCH=12000;
function netSendWorld(w,rp){const j=JSON.stringify(netGuestSave(rp)),n=Math.ceil(j.length/NCH);
 w.send({t:'welcome',size:WSIZE,n});for(let i=0;i<n;i++)w.send({t:'wpart',i,d:j.slice(i*NCH,(i+1)*NCH)})}
/* a free spot to stand near (x, y) */
function netSpot(x,y){for(let r=2;r<8;r+=.5)for(let a=0;a<12;a++){const u=x+Math.cos(a/12*TAU+r)*r,v=y+Math.sin(a/12*TAU+r)*r;if(walk(u,v)&&canStand(u,v,.4))return[u,v]}return[x,y]}
function netStop(){if(NET.role==='host'){for(const w of NET.conns){w.send({t:'bye'});w.dropped=1;try{w.close()}catch(e){}}PL=PL.filter(p=>!p.remote)}
 if(NET.role==='guest'||NET.role==='joining'){if(NET.hc){NET.hc.send({t:'bye'});try{NET.hc.close()}catch(e){}}}
 try{if(NET.tr)NET.tr.close();if(NET.peer)NET.peer.destroy()}catch(e){}
 const wasGuest=NET.role==='guest';Object.assign(NET,{role:null,code:'',peer:null,tr:null,conns:[],hc:null,others:{},wparts:null,wq:null,sq:null});
 for(const d of NET.mir.values())d.dead=true;NET.mir.clear();anyDead=true;coopSync();return wasGuest}

/* ---------- joining ---------- */
function netJoin(code){code=(code||'').toUpperCase().trim();if(code.length!==4){netStatus('Type the 4-letter code first.');return}
 if(NET.role)netStop();netStatus('Looking for the game…');
 ntLoad().then(()=>{NET.role='joining';NET.code=code;
  /* never hang: if the join hasn't got into the world in 30 s, say where it stopped */
  const jt=NET.jt=(NET.jt||0)+1;NET.hseen=performance.now();
  const chk=()=>{if(NET.jt!==jt||NET.role!=='joining')return;if(performance.now()-NET.hseen<30000){setTimeout(chk,2000);return}
   netFail(!(NET.hc&&NET.hc.open)?"Couldn't reach the host. Check the code and try again.":NET.wparts?'The world stopped arriving at '+Math.floor(NET.wgot/NET.wparts.length*100)+'%. Try again.':"The host didn't answer. Is their game still open?")};setTimeout(chk,2000);
  const go=w=>{netStatus('Connected, getting the world…');NET.hc=w;NET.hseen=performance.now();w.onmsg=netGuestMsg;w.onclose=()=>netLost('The host left the game.');w.send({t:'hello',pid:NPID,look:LOOK,sz:WSIZE})};
  if(NT_TEST){const w=ntBCJoin(code,go);NET.hc=w;setTimeout(()=>{if(NET.role==='joining'&&!w.open)netFail('No game with that code.')},4000);return}
  const peer=new Peer();NET.peer=peer;
  peer.on('open',()=>{const w=ntWrapPJ(peer.connect(NPFX+code,{reliable:true}));w.onopen=()=>go(w);
   setTimeout(()=>{if(NET.role==='joining'&&!w.open)netStatus('Still trying to reach the host…')},10000)});
  peer.on('disconnected',()=>{if(NET.role==='joining')netStatus('Lost the co-op service, retrying…');try{peer.reconnect()}catch(e){}});
  peer.on('error',e=>netFail(e.type==='peer-unavailable'?'No game with that code.':'Problem: '+(e.type||e)))}).catch(e=>netFail(e.message))}
function netGuestMsg(m){NET.hseen=performance.now();
 if(m.t==='welcome'){if(m.size==='xl'&&MOBILE){netStatus("That world is too big for this device.");netStop();return}
  if(m.size!==WSIZE){/* a world of another size needs the page built for it: reload and join again */
   if(NJTRY===NET.code+m.size){netFail("Couldn't set up that world size on this device ("+m.size+' / '+WSIZE+').');return}
   try{sessionStorage.setItem('tcJoin',NET.code);sessionStorage.setItem('tcJoinTry',NET.code+m.size)}catch(e){}netStatus('Getting the world ready…');
   if(NET.hc){NET.hc.onclose=null;NET.hc.send({t:'bye'});try{NET.hc.close()}catch(e){}}NET.role=null;NET.jt=0;
   const pr=NET.peer;setTimeout(()=>{try{if(pr)pr.destroy()}catch(e){}reloadWith(m.size,LOOK)},250);return}
  if(m.save){NET.jt=0;netStatus("Building your friend's island…");netEnter(m.save);return}
  NET.wparts=new Array(m.n);NET.wgot=0;netStatus('Getting the world… 0%');return}
 if(m.t==='wpart'&&NET.role==='joining'&&NET.wparts){if(NET.wparts[m.i]==null){NET.wparts[m.i]=m.d;NET.wgot++}
  const n=NET.wparts.length;netStatus('Getting the world… '+Math.floor(NET.wgot/n*100)+'%');
  if(NET.wgot<n)return;let save=null;try{save=JSON.parse(NET.wparts.join(''))}catch(e){netFail("The world didn't arrive whole. Try joining again.");return}
  NET.wparts=null;NET.jt=0;netStatus("Building your friend's island…");netEnter(save);return}
 if(m.t==='snap'&&NET.role==='guest'){NET.ts=m.ts;NET.tsAt=performance.now();if(m.rt!=null)NET.rtt=m.rt;netSnap(m);netGObjs(m);if(m.ev)for(const e of m.ev)netSndPlay(e)}
 else if(m.t==='w'&&NET.role==='guest')netWApply(m);
 else if(m.t==='hurt'&&NET.role==='guest'){if(P.alive)hurtP(m.a,m.c)}
 else if(m.t==='kill'&&NET.role==='guest'){const d=NET.mir.get(m.i);P.kills=(P.kills||0)+1;if(d){try{jrKill(d)}catch(e){}try{if(typeof featKill==='function')featKill(d)}catch(e){}}}
 else if(m.t==='hit'&&NET.role==='guest'){const d=NET.mir.get(m.i);if(d&&P.alive)hitPlayer(d)}
 else if(m.t==='full')netFail('That game is full (4 players).');
 else if(m.t==='bye')netLost('The host ended the game.')}
function netEnter(save){if(!ready||lateI<LATE.length){setTimeout(()=>netEnter(save),300);return}
 BOOT.hold=false;BOOT.loadThen(()=>netEnter2(save))}
function netEnter2(save){try{netEnter3(save)}catch(e){const m=(e&&e.message)||String(e);setTimeout(()=>{toast("Joining hit a problem: "+m.slice(0,90))},1200);throw e}}
function netEnter3(save){
 newGame(save);netWReset();dinos.length=0;nests.length=0;NET.mir.clear();NET.role='guest';DEATH='things';
 fresh=false;state='play';MSTACK=[];show(null);[cam.x,cam.y]=scrF(P);camInit=false;updInv();netStatus('');toast('You joined your friend\'s world');
 /* building the world took a while: start the silence clock now and tell the host we're in */
 NET.hseen=performance.now();NET.stT=0;if(NET.hc)NET.hc.send({t:'st',s:netPState(P)})}
function netFail(msg){netStop();netStatus(msg);netUnhold();if(state==='title')coopSync()}
/* a join after a size reload that didn't work out: take the loading screen down and show why on the Co-op screen */
function netUnhold(){if(!BOOT.hold)return;BOOT.hold=false;if(state==='title')BOOT.runAfter(()=>{try{menuOpen('coop')}catch(e){}})}
function netLost(msg){if(NET.role==='joining'){netFail(msg);return}const g=netStop();if(g){toTitle();toast(msg)}}

/* ---------- the world, sent and received ---------- */
/* what a guest needs to draw a creature as the host sees it */
const NDF=['alt','bank','bite','bru','bsz','bw','call','dying','eDT','eLF','eW','eatPh','eatT','flap','frz','hurt','it','ldT','lt','lwf','mdk','mv','ph','pit','pivT','qlift','rec','run','sink','st','toss','tw','vocA','vocF','vocOn','wind','wmv','wp','wrun','hp','baby','age','apex','tame','nm','g'];
const NSMOOTH=['wp','it','alt','eatPh'];
function netDSnap(d){if(!d.nid)d.nid=++NET.ids;const o={i:d.nid,k:d.k,x:Math.round(d.x*100)/100,y:Math.round(d.y*100)/100,a:Math.round((d.ang||0)*100)/100};
 for(const k of NDF){const v=d[k];if(v===undefined||v===null||v===0||v===false)continue;o[k]=typeof v==='number'?Math.round(v*100)/100:v}
 if(d.fl)o.fl={e:d.fl.e,k:d.fl.k,x:d.fl.x,y:d.fl.y};if(d.ram)o.ram={st:d.ram.st,t:d.ram.t};return o}
function netSnap(m){clk=m.clk;time=clkPhase(clk);dayN=m.day;Object.assign(WX,m.wx||{});
 const seen=new Set();
 for(const o of m.d){seen.add(o.i);let d=NET.mir.get(o.i);
  if(!d){d=svDino({k:o.k,x:o.x,y:o.y,a:o.a,hp:o.hp||1,g:o.g||0,hun:0,b:o.baby?1:0,age:o.age||1,ap:o.apex?1:0,bz:o.bsz||1,t:o.tame?1:0,nm:o.nm,md:'stay'});if(!d)continue;
   d.nid=o.i;d.mir=1;NET.mir.set(o.i,d);dinos.push(d);for(const k of NSMOOTH)if(k in o)d[k]=o[k]}
  d.tx=o.x;d.ty=o.y;d.ta=o.a;
  for(const k of NDF){if(NSMOOTH.includes(k)){d['_'+k]=k in o?o[k]:0;continue}if(k in o)d[k]=o[k];else if(typeof d[k]==='number')d[k]=0;else if(typeof d[k]==='boolean')d[k]=false}
  d.fl=o.fl||null;d.ram=o.ram||null}
 for(const[i,d]of NET.mir)if(!seen.has(i)){NET.mir.delete(i);d.dead=true;anyDead=true}
 const ps=new Set();for(const s of m.pl){ps.add(s.pid);let p=NET.others[s.pid];if(!p){p=mkP();p.remote=1;p.pid=s.pid;p.wake=0;NET.others[s.pid]=p}netApplyP(p,s)}
 for(const pid in NET.others)if(!ps.has(pid))delete NET.others[pid]}
/* on a guest, in place of the creatures' own updates: ease each one toward where the host last had it */
function netMirrorTick(dt){const k=Math.min(1,dt*12);
 for(const d of NET.mir.values()){if(d.tx==null)continue;d.x+=(d.tx-d.x)*k;d.y+=(d.ty-d.y)*k;let da=d.ta-d.ang;da=Math.atan2(Math.sin(da),Math.cos(da));d.ang+=da*k;
  for(const f of NSMOOTH){const t=d['_'+f];if(t!==undefined)d[f]=(d[f]||0)+(t-(d[f]||0))*k}}}
/* the host, about ten times a second: each guest gets every creature within reach of them and everyone else's player;
   a guest sends its own player */
function netTick(dt){const t=performance.now();
 if(NET.role==='host'){
  /* a friend still building the world (slow on a phone) gets two minutes; after that, 10 s of silence drops them */
  for(const w of NET.conns.slice())if(t-w.seen>(w.live?10000:120000)){netDrop(w);try{w.close()}catch(e){}}
  if((NET.snapT+=dt)>=.1&&NET.conns.length){NET.snapT=0;
  const all=PL.map(p=>p===P?netPState(Object.assign(P,{pid:NPID,look:LOOK})):netPState(p));
  for(const w of NET.conns){if(!w.rp||(w.busy&&w.busy()))continue;const rx=w.rp.x,ry=w.rp.y,d=[];
   for(const e of dinos)if(!e.dead&&Math.abs(e.x-rx)<48&&Math.abs(e.y-ry)<48)d.push(netDSnap(e));
   const ev=[];for(const e of NET.sq)if(netSndNear(e,rx,ry))ev.push(e);for(const[o,e]of NET.srel)if(o!==w.pid&&netSndNear(e,rx,ry))ev.push(e);
   w.send({t:'snap',ts:Math.round(t),rt:w.rtt,clk:Math.round(clk*1000)/1000,day:dayN,wx:svPick(WX,SV_WX),d,pl:all.filter(s=>s.pid!==w.pid),dr:netDropsNear(rx,ry),cc:netCarcsNear(rx,ry),ev:ev.length?ev:undefined})}}
  if(NET.snapT===0||!NET.conns.length){NET.sq.length=0;NET.srel.length=0}
  if((NET.wT+=dt)>=.25){NET.wT=0;netWScan();const m=netWFlush();if(m)for(const w of NET.conns)if(w.rp)w.send(m)}}
 else if(NET.role==='guest'){if(t-NET.hseen>10000){netLost('Lost touch with the host.');return}
  netGTake();
  if((NET.wT+=dt)>=.25){NET.wT=0;netWScan();const m=netWFlush();if(m)NET.hc.send(m)}
  if((NET.meT+=dt)>=5){NET.meT=0;NET.hc.send({t:'me',s:netMe()})}
  if((NET.stT+=dt)>=.1){NET.stT=0;if(!(NET.hc.busy&&NET.hc.busy()))
  NET.hc.send({t:'st',s:netPState(P),e:NET.ts!=null?NET.ts+(t-NET.tsAt):null,ev:NET.sq.length?NET.sq.splice(0):undefined})}}
 netPing()
 /* other players drawn where they are, eased between updates */
 const L=NET.role==='host'?PL.slice(1):Object.values(NET.others),k=Math.min(1,dt*12);
 for(const p of L){if(p._x==null){p._x=p.x;p._y=p.y}p._x+=(p.x-p._x)*k;p._y+=(p.y-p._y)*k}}
/* the round trip to each friend, on the Co-op screen while it is open */
function netPing(){const e=$('coPing');if(!e||!(NET.pT=(NET.pT||0)+1)||NET.pT%10)return;
 const v=NET.role==='host'?NET.conns.filter(w=>w.rtt!=null).map(w=>w.rtt):NET.rtt!=null?[NET.rtt]:[];e.textContent=v.length?'Ping: '+v.join(', ')+' ms':''}
/* on the host, a creature biting a friend: their own game plays the bite (damage, knockback, sound) on its copy */
function netHit(p,d){const w=NET.conns.find(c=>c.rp===p);if(w){if(!d.nid)d.nid=++NET.ids;w.send({t:'hit',i:d.nid})}}

/* ---------- drawing the other players ---------- */
function netDraw(){if(!NET.role||state==='title')return;const L=NET.role==='host'?PL.slice(1):Object.values(NET.others);
 for(const p of L){if(p._x==null)continue;const sx=p.x,sy=p.y;p.x=p._x;p.y=p._y;
  netAnim(p);withP(p,()=>{try{playerM()}catch(e){}});shadow(p._x,p._y,gz(p._x,p._y),p.alive?Math.max(3.5,6-(p.jz||0)*.25):9);p.x=sx;p.y=sy}}
/* a friend of the other look (man or woman): their models are built when first needed, one at a time */
const LKQ=[];let lkOn=0;
function lookQ(key){if(MD[key]||LKQ.includes(key))return;LKQ.push(key);if(lkOn)return;lkOn=1;
 const step=()=>{const k=LKQ.shift();if(k&&!MD[k]){const m=/^p([a-z]+)(?:A(\d))?(C?)(H?)~(man|woman)$/.exec(k);
   if(m){HLOOK=m[5];try{MD[k]=model(PF.map(([a,f,n])=>d=>humanM(a,f,n,m[1],d,+(m[2]||0),m[3]?1:0,m[4]?1:0)))}finally{HLOOK=null}}}
  if(LKQ.length)setTimeout(step,60);else lkOn=0};setTimeout(step,0)}

/* ================= the world, shared (step 3b) =================
   Each device watches the things near its own player (trees, rocks, builds, fires: the props) and sends what changed,
   appeared or went; the host passes a guest's changes on to the others. Generated things are known by their index from
   the island build (_i, the same on every device); things made in play get a name (_n) when they appear. Drops and
   carcasses are the host's: it sends the ones near each friend with its snapshots, and a friend tells it what they took
   or cut. A friend's blows on a creature are dealt on the host, as them. Sounds: your player's (while it updates) and,
   on the host, the creatures', go to the others with where they happened, and play there */
function netId(){return(NET.role==='host'?'h':NPID.slice(-4))+'.'+(NET.uc=(NET.uc||0)+1)}
for(const k of['_nf','_hold'])SV_PT.add(k);
const NDEL=new WeakSet();/* things taken off the island (kept out of the things themselves) */
const NWR=16,netRef=p=>p._i!=null?p._i:p._n,netFpS=p=>svFp(svPick(p,SV_PT)).join(',');
function netWReset(){NET.byI=[];NET.byN=new Map();for(const p of props){if(p._i!=null)NET.byI[p._i]=p;else{if(!p._n)p._n=netId();NET.byN.set(p._n,p)}p._nf=undefined}
 NET.wq={c:new Map(),g:new Set(),a:new Map()};NET.wT=0;NET.dl=new Map();NET.dgone=new Set();NET.sq=[];NET.srel=[];NET.meT=0}
/* the island's own add/remove, watched (a move is a remove then an add: it goes as a change) */
{const a0=addProp,d0=delProp;
 addProp=function(p){const res=a0(p);NDEL.delete(p);const q=NET.wq;if(!NET.role||NET.ap||!q)return res;
  if(p._i!=null){NET.byI[p._i]=p;if(q.g.delete(p._i))q.c.set(p._i,p);return res}
  if(!p._n)p._n=netId();NET.byN.set(p._n,p);if(q.g.delete(p._n))q.c.set(p._n,p);else q.a.set(p._n,p);return res};
 delProp=function(p){const res=d0(p);NDEL.add(p);const q=NET.wq;if(!NET.role||NET.ap||!q)return res;const r=netRef(p);if(r==null)return res;
  if(q.a.delete(r)){NET.byN.delete(r);return res}q.c.delete(r);q.g.add(r);return res}}
/* what a thing is, to send: its saved fields, with its clocks as "so long ago" (each page's clock starts at its own load) */
function netRec(p){const c=svPick(p,SV_PT);delete c._n;if(typeof c.fT==='number')c.fT-=now;if(typeof c.t0==='number')c.t0-=now;return c}
function netWScan(){const q=NET.wq,x0=Math.max(0,Math.floor(P.x-NWR)),x1=Math.min(N-1,Math.floor(P.x+NWR)),y0=Math.max(0,Math.floor(P.y-NWR)),y1=Math.min(N-1,Math.floor(P.y+NWR));
 for(let j=y0;j<=y1;j++)for(let i=x0;i<=x1;i++){const L=pg[j*N+i];if(!L)continue;
  for(const p of L){const f=netFpS(p);if(p._nf===undefined){p._nf=f;continue}if(p._nf===f)continue;p._nf=f;const r=netRef(p);if(r!=null&&!q.a.has(r))q.c.set(r,p)}}}
function netWFlush(){const q=NET.wq;if(!q||(!q.c.size&&!q.g.size&&!q.a.size))return null;
 const m={t:'w',c:[],a:[],g:[...q.g]};for(const[r,p]of q.c)m.c.push([r,netRec(p)]);for(const[n,p]of q.a)m.a.push([n,netRec(p)]);
 for(const r of q.g)if(typeof r==='string')NET.byN.delete(r);q.c.clear();q.a.clear();q.g.clear();return m}
function netWSet(r,c0){const c=Object.assign({},c0);if(typeof c.fT==='number')c.fT+=now;if(typeof c.t0==='number')c.t0+=now;
 let p=typeof r==='number'?NET.byI[r]:NET.byN.get(r);
 if(!p){if(typeof r!=='string')return;c._n=r;addProp(c);NET.byN.set(r,c);c._nf=netFpS(c);return}
 const cur=svPick(p,SV_PT),dl=NDEL.has(p),mv=dl||c.x!==p.x||c.y!==p.y;if(mv&&!dl)delProp(p);
 for(const k in cur)if(!(k in c)&&k!=='_n')delete p[k];Object.assign(p,c);if(mv)addProp(p);p._nf=netFpS(p)}
function netWApply(m){NET.ap=1;try{for(const[r,c]of m.c||[])netWSet(r,c);for(const[n,c]of m.a||[])netWSet(n,c);
 for(const r of m.g||[]){const p=typeof r==='number'?NET.byI[r]:NET.byN.get(r);if(p&&!NDEL.has(p))delProp(p);if(typeof r==='string')NET.byN.delete(r)}}
 catch(e){logEv('net world: '+e.message)}finally{NET.ap=0}}
/* drops and carcasses near (x, y), as the host sends them */
const NOB=46,nr2=v=>Math.round(v*100)/100;
function netDropsNear(x,y){const L=[];for(const o of drops){if(o.got||Math.abs(o.x-x)>NOB||Math.abs(o.y-y)>NOB)continue;if(!o._n)o._n=netId();L.push([o._n,o.k||0,nr2(o.x),nr2(o.y),nr2(o.b||0)])}return L}
const NCSKIP=new Set(['sp','by','_cf','_hold']);
function netCarcsNear(x,y){const L=[];for(const c of carcs){if(c.fade||Math.abs(c.x-x)>NOB||Math.abs(c.y-y)>NOB)continue;if(!c._n)c._n=netId();
 const o={};for(const k in c){if(NCSKIP.has(k))continue;const v=c[k];o[k]=typeof v==='number'?nr2(v):v}L.push(o)}return L}
const netCF=c=>[c.meat,c.fur,c.hide,c.bone,c.skinned?1:0,c.bones?1:0].join(',');
/* a friend: bring the host's drops and carcasses near you into line */
function netGObjs(m){const cx=P.x,cy=P.y;
 if(m.dr){const have=new Map(),seen=new Set();for(const o of drops)if(o._n)have.set(o._n,o);
  for(const[n,k,x,y,b]of m.dr){seen.add(n);const o=have.get(n);if(o){o._h=1;if(!o.got){o.x=x;o.y=y}continue}if(NET.dgone.has(n))continue;
   const d={drop:1,x,y,b,_n:n,_h:1};if(k)d.k=k;drops.push(d)}
  for(const o of drops)if(o._n&&o._h&&!o.got&&!seen.has(o._n)&&Math.abs(o.x-cx)<NOB&&Math.abs(o.y-cy)<NOB){o._rm=1;o.got=2}}
 if(m.cc){const have=new Map(),seen=new Set(),t=performance.now();for(const c of carcs)if(c._n)have.set(c._n,c);
  for(const o of m.cc){seen.add(o._n);let c=have.get(o._n);if(c){if(c._hold>t)continue;Object.assign(c,o)}else{if(!SP[o.k])continue;c=Object.assign({},o,{sp:SP[o.k],by:null});carcs.push(c)}c._cf=netCF(c)}
  carcs=carcs.filter(c=>!(c._n&&!seen.has(c._n)&&Math.abs(c.x-cx)<NOB&&Math.abs(c.y-cy)<NOB))}}
/* a friend, every frame: what you picked up or dropped, and what you cut from a carcass, goes to the host */
function netGTake(){const hc=NET.hc,cur=new Map();
 for(const o of drops){if(o._n){if(!o.got)cur.set(o._n,o);continue}if(o.got)continue;o._n=netId();cur.set(o._n,o);hc.send({t:'da',o:[o._n,o.k||0,nr2(o.x),nr2(o.y),nr2(o.b||0)]})}
 for(const[n,o]of NET.dl)if(!cur.has(n)&&!o._rm){hc.send({t:'dg',n});NET.dgone.add(n)}NET.dl=cur;
 const t=performance.now();for(const c of carcs){if(!c._n)continue;const f=netCF(c);if(c._cf!==undefined&&f!==c._cf){hc.send({t:'cc',n:c._n,o:{meat:c.meat,fur:c.fur,hide:c.hide,bone:c.bone,skinned:c.skinned,bones:c.bones}});c._hold=t+1500}c._cf=f}}
/* a friend's blow on a creature: seen and felt at once on their screen, dealt on the host (as them) */
{const dd0=damageDino;damageDino=function(d,dmg,fx,fy,byP,by){
 if(NET.role==='guest'&&d&&d.mir){if(!byP||d.dead||d.dying||d.tame)return;d.hurt=.12;
  const ax=d.x-fx,ay=d.y-fy,q=Math.hypot(ax,ay)||1,fk=Math.min(1,Math.max(.3,dmg/(d.sp.hp*.2)))*Math.min(1,.75/Math.max(.3,d.r));d.fl={e:0,k:fk,x:ax/q,y:ay/q};if(fk>=.6)HITSTOP=Math.max(HITSTOP,.045);
  const hz=d.sp.fly?(d.alt||0)+4:d.sp.hz;burst(d.x,d.y,'#fff3c8',5,hz*.7,1,1);burst(d.x,d.y,'#c8303a',3,hz*.6,1,1);ftext(d.x,d.y,'-'+dmg,'#ffffff',hz+6);
  try{muHit(d)}catch(e){}if(NET.hc)NET.hc.send({t:'dd',i:d.nid,dmg,fx:nr2(fx),fy:nr2(fy)});return}
 return dd0(d,dmg,fx,fy,byP,by)}}
{const fk0=typeof featKill==='function'?featKill:null;if(fk0)featKill=function(d){if(NET.noFeat)return;return fk0(d)}}
function netHurt(p,a,cause){const w=NET.conns.find(c=>c.rp===p);if(w)w.send({t:'hurt',a,c:cause})}
/* sounds */
{const sp0=sPlay;sPlay=function(n,vol,pan,rate){if(NET.recP&&!NET.rpl&&NET.sq&&typeof n==='string'&&n.indexOf('ui_')<0&&NET.sq.length<40)
  NET.sq.push(['p',n,nr2(+vol||0),Math.round((+rate||1)*1000)/1000,nr2(P.x),nr2(P.y)]);return sp0.apply(this,arguments)}}
{const u0=updPlayer;updPlayer=function(dt){NET.recP=!!NET.role&&!P.remote;try{return u0(dt)}finally{NET.recP=false}}}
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
const netMe=()=>{const s=svPick(P,SV_PP);s.inv=Object.assign({},P.inv);return s};
{const m0=svMake;svMake=function(){const s=m0();const mp=NET.mps&&NET.mps.seed===WSEED?Object.assign({},NET.mps.m):{};
 for(const p of PL)if(p.remote&&p.pid&&p.sv)mp[p.pid]=p.sv;for(const id in NET.left)if(NET.left[id].sv)mp[id]=NET.left[id].sv;
 if(Object.keys(mp).length)s.mp=mp;return s}}
{const a0=svApply;svApply=function(sv){NET.mps=sv&&sv.mp?{seed:sv.seed,m:Object.assign({},sv.mp)}:null;return a0(sv)}}

/* ---------- the Co-op screen ---------- */
function netStatus(s){NET.status=s||'';const e=$('coSt');if(e)e.textContent=NET.status;
 /* joining under the loading screen (after a size reload): show each step there too */
 if(BOOT.hold&&NET.status)try{$('bootTip').textContent=NET.status}catch(e){}}
function coopSync(){const b=$('coBody');if(!b)return;const inGame=state!=='title';let h='';
 if(NET.role==='host'){const n=NET.conns.length+1;h=`<p class="lbl">Your room code</p><p class="cocode">${NET.code}</p><p class="msub">Friends tap Co-op on their title screen and type this code. ${n} of ${NMAX} players here.</p><p id="coPing" class="msub"></p><button class="mb" id="coStop">Stop sharing</button>`}
 else if(NET.role==='guest')h=`<p class="msub">You're in a friend's world (room ${NET.code}).</p><p id="coPing" class="msub"></p><button class="mb" id="coStop">Leave</button>`;
 else if(inGame&&(WSIZE==='xl'||DEATH==='perma'))h=`<p class="msub">${WSIZE==='xl'?'Extra large worlds are too big for phones, so they are single-player only.':'Permadeath worlds are single-player only.'} Start a Small, Medium or Large world to play with friends.</p><button class="mb" disabled>Share this world</button>`;
 else if(inGame)h=`<p class="msub">Let up to 3 friends join this world. They play on their own phone or computer.</p><button class="mb sel" id="coHost">Share this world</button>`;
 else h=`<p class="msub">Join a friend's world: type the room code they see.</p><input id="coCode" class="cocodein" maxlength="4" autocomplete="off" autocapitalize="characters" placeholder="CODE"><button class="mb sel" id="coJoin">Join</button>`;
 b.innerHTML=h;netStatus(NET.status);
 const q=id=>$(id);if(q('coHost'))q('coHost').onclick=()=>netHost();if(q('coStop'))q('coStop').onclick=()=>{const g=netStop();if(g)toTitle()};
 if(q('coJoin'))q('coJoin').onclick=()=>netJoin(q('coCode').value);if(q('coCode'))q('coCode').onkeydown=e=>{if(e.key==='Enter')netJoin(q('coCode').value);e.stopPropagation()}}
/* after a reload into the host's world size, join again by itself */
addEventListener('error',e=>{try{if(BOOT.on&&(BOOT.hold||NET.role))$('bootTip').textContent='Error: '+String(e.message||e.error||'?').slice(0,120)}catch(_){}});
/* read once as the page starts: the page being left (still running for a moment while a slow phone reloads) must not take it */
let NJOIN=null;try{NJOIN=sessionStorage.getItem('tcJoin');sessionStorage.removeItem('tcJoin')}catch(e){}
if(NJOIN){BOOT.hold=true;try{$('bootTip').textContent="Joining your friend's world…"}catch(e){}}
setInterval(()=>{if(!ready||lateI<LATE.length||!NJOIN||NET.role)return;const c=NJOIN;NJOIN=null;netJoin(c)},500);
addEventListener('pagehide',()=>{if(NET.role)netStop()});
