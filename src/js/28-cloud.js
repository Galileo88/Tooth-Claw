/* ================= shared worlds in the cloud (Firestore, project tooth-claw) =================
   A shared world lives online under a long secret id (WCID, kept in its saves), so anyone who has played it can open it
   again later, host or not. The cloud copy is one document (worlds/<id>): the world save, gzipped (v version, d data,
   host + until: who's hosting it and until when, code: its room code, seed/size/day/at for the list). The host holds it
   (renewed every 30 s, lapses 90 s after it stops) and uploads it every 2 minutes and when it stops sharing.
   Opening a world from the list: if it names a host, join them live; if nobody answers, take the hold, download it and
   host it on the same room code. You play as the character the world kept for you (mp, by player id); the last host's
   joins the kept ones. A local save older than the cloud copy won't overwrite it. No cloud: sharing works as before.
   Nobody can list the worlds (rules): only those who have the id can open one */
const FS_KEY='AIzaSyAnax_yExXUwKdORaswN9R8Pt_-VlhMYb0',FS_URL='https://firestore.googleapis.com/v1/projects/tooth-claw/databases/(default)/documents/worlds/';
let WCID=null;const CL={v:0,hb:null,up:null,off:0};
const clRand=n=>{const a='abcdefghijkmnpqrstuvwxyz23456789',r=crypto.getRandomValues(new Uint8Array(n));let s='';for(const v of r)s+=a[v%a.length];return s};
async function clPack(o){const j=JSON.stringify(o);if(typeof CompressionStream!=='function')return'j:'+j;
 const b=new Uint8Array(await new Response(new Blob([j]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer());let t='';for(let i=0;i<b.length;i+=0x8000)t+=String.fromCharCode.apply(null,b.subarray(i,i+0x8000));return'g:'+btoa(t)}
async function clUnpack(s){if(s.startsWith('j:'))return JSON.parse(s.slice(2));const b=Uint8Array.from(atob(s.slice(2)),c=>c.charCodeAt(0));
 return JSON.parse(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).text())}
const clEnc=o=>{const f={};for(const k in o){const v=o[k];f[k]=typeof v==='number'?{integerValue:String(Math.round(v))}:{stringValue:String(v??'')}}return f};
const clDec=f=>{const o={};for(const k in f||{}){const v=f[k];o[k]=v.integerValue!=null?+v.integerValue:v.stringValue!=null?v.stringValue:null}return o};
async function clGet(id){const r=await fetch(FS_URL+id+'?key='+FS_KEY);if(r.status===404)return null;if(!r.ok){const e=new Error('cloud '+r.status);e.status=r.status;throw e}
 const j=await r.json(),o=clDec(j.fields);o._ut=j.updateTime;return o}
async function clPatch(id,o,opt={}){let q='?key='+FS_KEY;for(const k of opt.mask||[])q+='&updateMask.fieldPaths='+k;if(opt.ut)q+='&currentDocument.updateTime='+encodeURIComponent(opt.ut);if(opt.create)q+='&currentDocument.exists=false';
 const r=await fetch(FS_URL+id+q,{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify({fields:clEnc(o)}),keepalive:!!opt.keep});
 if(!r.ok){const e=new Error('cloud '+r.status);e.status=r.status;throw e}return(await r.json()).updateTime}
/* the worlds you've played, on this device */
function clList(){try{return JSON.parse(localStorage.getItem('tcWorlds')||'[]')}catch(e){return[]}}
function clRemember(o){const L=clList().filter(w=>w.id!==o.id),old=clList().find(w=>w.id===o.id)||{};L.unshift(Object.assign(old,o,{t:Date.now()}));
 let n=0;const K=L.filter(w=>w.own===NPID||n++<10);try{localStorage.setItem('tcWorlds',JSON.stringify(K))}catch(e){}}
function clForget(id){try{localStorage.setItem('tcWorlds',JSON.stringify(clList().filter(w=>w.id!==id)))}catch(e){}}
/* saves carry the world's id and the cloud version they came from; a new world has neither */
{const m0=svMake;svMake=function(){const s=m0();if(WCID){s.wcid=WCID;s.cv=CL.v}return s}}
{const a0=svApply;svApply=function(sv){WCID=sv&&sv.wcid||null;CL.v=sv&&sv.cv||0;return a0(sv)}}
{const g0=newGame;newGame=function(sv){CL.off=0;if(!sv){WCID=null;CL.v=0}return g0.apply(this,arguments)}}
/* hosting: hold the world and keep the cloud copy fresh. force: taking over a session (no check against older copies) */
async function clStart(force){if(NET.role!=='host'||CL.off)return;clStop(1);WMP=true;WCODE=NET.code;if(!WCID)WCID=clRand(24);if(!WOWN)WOWN=NPID;coopSync();
 if(force){try{const d=await clGet(WCID);if(d)CL.v=Math.max(CL.v,d.v||0)}catch(e){}}
 if(!force){try{const d=await clGet(WCID);if(d&&!d.d){WCID=clRand(24);CL.v=0}/* deleted for everyone: a fresh online copy */
  /* outdated only if someone else uploaded since this device last did (your own later upload isn't a reason) */
  else if(d&&(d.v||0)>Math.max(CL.v,clMine(WCID))){/* friends played on while you were away: carry on from theirs */
   toast('Friends played on while you were away: loading the newer version');const id=WCID;NET.handed=1;netStop();clTake(id,d);return}}catch(e){CL.off=1;return}}
 clRemember({id:WCID,nm:clName(),size:WSIZE,day:dayN,own:WOWN});await clUpload(false).catch(()=>{});
 CL.hb=setInterval(()=>{if(NET.role==='host'&&WCID)clPatch(WCID,{host:NPID,until:Date.now()+90000},{mask:['host','until']}).catch(()=>{})},30000);
 CL.up=setInterval(()=>{clUpload(false).catch(()=>{})},120000)}
const clName=()=>{const L=clList().find(w=>w.id===WCID);return L&&L.nm||NNAME+"'s world"};
const clMine=id=>{try{return+localStorage.getItem('tcCV'+id)||0}catch(e){return 0}};
async function clUpload(release){if(!WCID||CL.off||(NET.role!=='host'&&!release))return;const id=WCID,code=NET.code||'',v=++CL.v,s=svMake();try{localStorage.setItem('tcCV'+id,v)}catch(e){}s.hpid=NPID;s.hnm=clName();s.cv=v;
 /* (everything read before the first wait: stopping clears the room straight after) */
 const d=await clPack(s);await clPatch(id,{v,d,host:release?'':NPID,until:release?0:Date.now()+90000,code,seed:WSEED,size:WSIZE,day:dayN,at:Date.now()});
 clRemember({id:WCID,nm:clName(),size:WSIZE,day:dayN})}
function clStop(quiet){clearInterval(CL.hb);clearInterval(CL.up);CL.hb=CL.up=null;if(!quiet&&WCID&&!CL.off&&!NET.handed)clUpload(true).catch(()=>{})}
/* opening a world from the list */
let NCLOUD=null;try{NCLOUD=sessionStorage.getItem('tcCloud');sessionStorage.removeItem('tcCloud')}catch(e){}
if(NCLOUD){BOOT.hold=true;try{$('bootTip').textContent='Opening the shared world…'}catch(e){}}
setInterval(()=>{if(!ready||lateI<LATE.length||!NCLOUD||NET.role)return;const id=NCLOUD;NCLOUD=null;clOpen(id)},500);
async function clOpen(id){netStatus('Checking the world…');let doc;
 try{doc=await clGet(id)}catch(e){netStatus("Couldn't reach the shared worlds. Check your connection.");netUnhold();return}
 if(!doc||!doc.d){netStatus('That world is no longer online.');clForget(id);netUnhold();coopSync();return}
 
 if(doc.size!==WSIZE){try{if(styleChosen)sessionStorage.setItem('tcJoinStyle','1');sessionStorage.setItem('tcCloud',id)}catch(e){}netStatus('Getting the world ready…');reloadWith(doc.size,LOOK);return}
 if(doc.host&&doc.code&&doc.until>Date.now()-600000){NET.cloudTry=id;netJoin(doc.code);return}/* maybe someone's on: join them */
 clTake(id,doc)}
async function clTake(id,doc){netStatus('Nobody is on: opening it yourself…');
 try{doc=doc||await clGet(id);await clPatch(id,{host:NPID,until:Date.now()+90000},{mask:['host','until'],ut:doc._ut})}
 catch(e){/* someone took it a moment ago: join them */try{const d2=await clGet(id);if(d2&&d2.code&&d2.host&&d2.host!==NPID){netJoin(d2.code);return}}catch(_){}netStatus("Couldn't open the world. Try again.");netUnhold();return}
 let sv;try{sv=await clUnpack(doc.d)}catch(e){netStatus("The world couldn't be read.");netUnhold();return}
 if(!sv||sv.v!==SV_V){netStatus('That world is from an older version and can no longer be opened.');netUnhold();return}
 /* you, as the world kept you; the last host goes in with the kept characters */
 sv.mp=sv.mp||{};if(sv.hpid&&sv.hpid!==NPID&&sv.P)sv.mp[sv.hpid]=Object.assign({explored:sv.fog},sv.P);const mine=sv.hpid===NPID&&sv.P?{...sv.P,explored:sv.fog}:sv.mp[NPID],at=sv.P?[sv.P.x,sv.P.y]:null;delete sv.mp[NPID];
 sv.P=mine||{map:1,jrV:2,inv:{},hp:100};if(styleChosen||!mine)Object.assign(sv.P,MY_STYLE);sv.fog=mine?.explored||null;delete sv.P.explored;if(sv.wown)clRemember({id,own:sv.wown});sv.look=LOOK;sv.wcid=id;sv.cv=doc.v||0;if(!sv.death||sv.death==='perma')sv.death='things';
 clRemember({id,nm:sv.hnm||clName(),size:doc.size,day:doc.day});
 BOOT.hold=false;BOOT.loadThen(()=>{svLoadNow(sv);if(!mine&&at){const s=netSpot(at[0],at[1]);P.x=s[0];P.y=s[1];[cam.x,cam.y]=scrF(P)}
  netStatus('');toast('You opened the shared world');netHost(doc.code)})}
/* the Co-op screen (title): your shared worlds */
const clSz=s=>({small:'Small',medium:'Medium',large:'Large',xl:'X-Large',s1:'Small',l1:'Large'})[s]||s;
function clHTML(){const L=clList();if(!L.length)return'';let h=`<p class="lbl">Worlds you've played</p>`;
 for(const w of L){const mine=w.own===NPID;/* the name cuts off with … when it's long; size and day always show (dg315) */h+=`<div class="mrow cwr"><button class="mb cwb" data-cw="${esc(w.id)}"><span class="cwn">${esc(w.nm||'A shared world')}</span><span class="cwd">· ${clSz(w.size)}${w.day?' · day '+w.day:''}</span></button>`+
  `<button class="mb" data-cwx="${esc(w.id)}" data-own="${mine?1:''}">${mine?'Delete':'Remove'}</button></div>`}return h}
function clBind(){for(const b of document.querySelectorAll('[data-cw]'))b.onclick=()=>{b.textContent='Opening…';clOpen(b.dataset.cw)};
 for(const b of document.querySelectorAll('[data-cwx]'))b.onclick=()=>{const id=b.dataset.cwx,own=!!b.dataset.own;
  if(!b.dataset.arm){b.dataset.arm=1;b.textContent='Sure?'/* just Sure? (Tavis: "'friends lose it' can go away", dg315) */;return}if(own)clDeleteOnline(id);else{clForget(id);coopSync()}}}
/* the owner deletes a world for everyone (not while someone is playing it) */
async function clDeleteOnline(id){try{const d=await clGet(id);if(d&&d.host&&d.until>Date.now()){netStatus('Someone is playing it right now. Try again when they stop.');return}}catch(e){netStatus("Couldn't reach the shared worlds.");return}
 clWipe(id);netStatus('');/* no 'Deleted it for everyone' line: the world simply goes from the list (Tavis, dg314) */coopSync()}
/* ---------- single player and multiplayer worlds ----------
   WMP: this world is multiplayer (chosen at New Game, or switched on once from the Co-op screen: it can't go back).
   WCODE: its lasting room code. Both are kept in its saves (wmp, wcode); a friend's copy of the world has neither.
   Loading a multiplayer save opens its room again */
let WMP=false,WCODE=null;
{const m0=svMake;svMake=function(){const s=m0();if(WMP){s.wmp=1;if(WCODE)s.wcode=WCODE}return s}}
{const a0=svApply;svApply=function(sv){WMP=!!(sv&&(sv.wmp||sv.wcid));WCODE=sv&&sv.wcode||null;NET.autoHost=WMP&&!NET.role?(WCODE||'new'):null;return a0(sv)}}
{const g0=newGame;newGame=function(sv){if(!sv){WMP=false;WCODE=null;NET.autoHost=null}return g0.apply(this,arguments)}}
{const n0=netGuestSave;netGuestSave=function(rp){const s=n0(rp);delete s.wmp;delete s.wcode;return s}}
/* open the room of a multiplayer world once it's being played: a new one, or a loaded save */
setInterval(()=>{if(state!=='play'||NET.role||!ready)return;
 if(NET.autoHost){const c=NET.autoHost;NET.autoHost=null;netHost(c==='new'?undefined:c)}},500);
function clWipe(id){clPatch(id,{v:999999,d:'',host:'',until:0,code:'',seed:0,size:'',day:0,at:Date.now()}).catch(()=>{});clForget(id)}
/* ---------- who owns a world ----------
   The device that made a world multiplayer owns it (WOWN, its player id, kept in the saves; there are no accounts).
   Only the owner can take it offline (back to a single-player save on their device) or delete it everywhere; anyone
   else only removes it from their own list. Each owner can have CL_MAX worlds online: a new one asks you to take one
   offline first, so space stays bounded without anything expiring behind anyone's back */
const CL_MAX=5;let WOWN=null;
{const m0=svMake;svMake=function(){const s=m0();if(WOWN)s.wown=WOWN;return s}}
{const a0=svApply;svApply=function(sv){WOWN=sv&&sv.wown||null;return a0(sv)}}
{const g0=newGame;newGame=function(sv){if(!sv)WOWN=null;return g0.apply(this,arguments)}}
const clOwned=()=>clList().filter(w=>w.own===NPID).length;
const clFull=()=>!WOWN&&clOwned()>=CL_MAX;/* (a world you already own is fine) */
const CL_FULLMSG=`You already have ${CL_MAX} multiplayer worlds. Delete one first (Join World, then Worlds you've played).`;
/* a single-player copy of the world as it is now, in a free save slot: a separate world (the online one carries on) */
function netSpCopy(){const slot=SAVES.ids().find(i=>i!=='0'&&!SAVES.read(i));if(!slot){netStatus('No free save slot: delete a save first.');return}
 const sv=svMake();for(const k of['wcid','cv','wmp','wcode','wown','hpid','hnm','mp'])delete sv[k];if(sv.death==='perma')sv.death='things';sv.when=Date.now();
 try{localStorage.setItem(SV_KEY(slot),JSON.stringify(sv))}catch(e){netStatus("Couldn't save it on this device.");return}
 netStatus(`Saved a single-player copy in ${SAVES.name(slot)}.`);contSync()}
/* ---------- you: a public id, and a secret player code ----------
   NPID is your public id: worlds keep your character under it, friends find you by it, other players see it. Your
   player code is a separate secret (NSEC, 10 characters): it keys your private record online (worlds/priv-<secret>-
   toothclaw: your id, name, tag number, Shared worlds list and friends), so typing it on another device makes that device
   you. Last change wins. (No accounts: this keeps honest friends honest, not a determined cheat) */
let NSEC=(()=>{try{let s=localStorage.getItem('tcSec');if(!s){s=clRand(10);localStorage.setItem('tcSec',s)}return s}catch(e){return clRand(10)}})();
const netPCode=()=>NSEC.toUpperCase().replace(/^(.{4})(.{4})(.+)$/,'$1-$2-$3');
const CL_PRIV=()=>'priv-'+NSEC+'-toothclaw';
function clSyncUp(){clearTimeout(CL.su);CL.su=setTimeout(()=>{const at=Date.now();try{localStorage.setItem('tcWorldsAt',at)}catch(e){}
 clPatch(CL_PRIV(),{d:JSON.stringify({pid:NPID,w:clList(),nm:NNAME,tn:NTAGN,f:FRIENDS}),at}).catch(()=>{})},2500)}
async function clSyncDown(){try{const d=await clGet(CL_PRIV());if(!d||!d.d)return;const mine=+(localStorage.getItem('tcWorldsAt')||0);if((d.at||0)<=mine)return;
 const o=JSON.parse(d.d);localStorage.setItem('tcWorlds',JSON.stringify(o.w||[]));localStorage.setItem('tcWorldsAt',d.at);
 if(o.f){FRIENDS=o.f;localStorage.setItem('tcFriends',JSON.stringify(FRIENDS))}
 if(o.nm&&o.tn){NNAME=o.nm;NTAGN=o.tn;CL.tagOk=o.nm+'_'+o.tn;try{localStorage.setItem('tcName',o.nm);localStorage.setItem('tcTagN',o.tn)}catch(e){}if(P)P.pnm=o.nm}
 coopSync()}catch(e){}}
{const r0=clRemember;clRemember=function(o){r0(o);clSyncUp()}}
{const f0=clForget;clForget=function(id){f0(id);clSyncUp()}}
/* the old record was kept under the public id (so anyone who knew it could read it): cleared once */
setTimeout(()=>{try{if(localStorage.getItem('tcPlGone'))return;localStorage.setItem('tcPlGone','1')}catch(e){return}
 const id='plist-'+NPID+'-toothclaw';clGet(id).then(d=>{if(d&&d.d)return clPatch(id,{d:'',at:0},{ut:d._ut})}).catch(()=>{});clSyncUp()},4000);
async function netUseCode(v){const c=String(v||'').toLowerCase().replace(/[^a-z0-9]/g,'');if(c.length!==10){netStatus('A player code has 10 letters and numbers, like ABCD-EFGH-JK.');return}
 if(c===NSEC){netStatus("That's already your code.");return}netStatus('Looking for that player…');let d;
 try{d=await clGet('priv-'+c+'-toothclaw')}catch(e){netStatus("Couldn't reach the players list. Check your connection.");return}
 let o=null;try{o=d&&d.d?JSON.parse(d.d):null}catch(e){}if(!o||!o.pid){netStatus('No player has that code.');return}
 try{(NT_TEST?sessionStorage:localStorage).setItem('tcPid',o.pid);localStorage.setItem('tcSec',c);localStorage.setItem('tcWorlds',JSON.stringify(o.w||[]));localStorage.setItem('tcWorldsAt',d.at);
  localStorage.setItem('tcFriends',JSON.stringify(o.f||[]));if(o.nm)localStorage.setItem('tcName',o.nm);if(o.tn)localStorage.setItem('tcTagN',o.tn)}catch(e){netStatus("Couldn't save it on this device.");return}
 netStatus(`Welcome back${o.nm?', '+o.nm:''}…`);setTimeout(()=>location.reload(),500)}
function netCodeHTML(){return`<p class="lbl">Your player code (keep it secret)</p><div class="mrow"><div class="pcw"><div id="coPCv" class="cocodein cotag">${netPStars()}</div><button class="pceye" id="coPCshow" aria-label="Show my code">${PCEYE(0)}</button></div><button class="mb" id="coPCcopy">Copy</button></div>`+
 `<p class="lbl">Have a player code on another device?</p><div class="mrow"><input id="coPC" class="cocodein" style="flex:1;min-width:0" maxlength="14" autocomplete="off" autocapitalize="characters" placeholder="PLAYER CODE"><button class="mb" id="coPCgo">Use</button></div>`}
/* the code hidden as stars until the eye at the field's right is tapped (dg241; was a Show my code button, dg237) */
const PCEYE=sl=>`<svg viewBox="-1 -1 15 11" aria-hidden="true" shape-rendering="crispEdges" fill="currentColor"><rect x="4" y="0" width="5" height="1"/><rect x="2" y="1" width="2" height="1"/><rect x="9" y="1" width="2" height="1"/><rect x="1" y="2" width="1" height="1"/><rect x="5" y="2" width="3" height="1"/><rect x="11" y="2" width="1" height="1"/><rect x="0" y="3" width="1" height="1"/><rect x="4" y="3" width="2" height="1"/><rect x="7" y="3" width="2" height="1"/><rect x="12" y="3" width="1" height="1"/><rect x="0" y="4" width="1" height="1"/><rect x="4" y="4" width="1" height="1"/><rect x="8" y="4" width="1" height="1"/><rect x="12" y="4" width="1" height="1"/><rect x="0" y="5" width="1" height="1"/><rect x="4" y="5" width="2" height="1"/><rect x="7" y="5" width="2" height="1"/><rect x="12" y="5" width="1" height="1"/><rect x="1" y="6" width="1" height="1"/><rect x="5" y="6" width="3" height="1"/><rect x="11" y="6" width="1" height="1"/><rect x="2" y="7" width="2" height="1"/><rect x="9" y="7" width="2" height="1"/><rect x="4" y="8" width="5" height="1"/>${sl?'<g fill="#2a221a"><rect x="1" y="-1" width="1" height="1"/><rect x="1" y="1" width="1" height="1"/><rect x="2" y="0" width="1" height="1"/><rect x="2" y="2" width="1" height="1"/><rect x="3" y="1" width="1" height="1"/><rect x="3" y="3" width="1" height="1"/><rect x="4" y="1" width="1" height="1"/><rect x="4" y="3" width="1" height="1"/><rect x="5" y="2" width="1" height="1"/><rect x="5" y="4" width="1" height="1"/><rect x="6" y="3" width="1" height="1"/><rect x="6" y="5" width="1" height="1"/><rect x="7" y="4" width="1" height="1"/><rect x="7" y="6" width="1" height="1"/><rect x="8" y="5" width="1" height="1"/><rect x="8" y="7" width="1" height="1"/><rect x="9" y="5" width="1" height="1"/><rect x="9" y="7" width="1" height="1"/><rect x="10" y="6" width="1" height="1"/><rect x="10" y="8" width="1" height="1"/><rect x="11" y="7" width="1" height="1"/><rect x="11" y="9" width="1" height="1"/></g><rect x="1" y="0" width="1" height="1"/><rect x="2" y="1" width="1" height="1"/><rect x="3" y="2" width="1" height="1"/><rect x="4" y="2" width="1" height="1"/><rect x="5" y="3" width="1" height="1"/><rect x="6" y="4" width="1" height="1"/><rect x="7" y="5" width="1" height="1"/><rect x="8" y="6" width="1" height="1"/><rect x="9" y="6" width="1" height="1"/><rect x="10" y="7" width="1" height="1"/><rect x="11" y="8" width="1" height="1"/>':''}</svg>`;
const netPStars=()=>netPCode().replace(/[^-]/g,'*');
function netCodeBind(){const s=$('coPCshow'),v=$('coPCv');if(s&&v)s.onclick=()=>{const on=v.textContent!==netPCode();v.textContent=on?netPCode():netPStars();s.innerHTML=PCEYE(on);s.setAttribute('aria-label',on?'Hide my code':'Show my code')};const cp=$('coPCcopy');if(cp)cp.onclick=e=>{btnPress(cp,e.detail>0);clCopy(netPCode(),null,cp)};const i=$('coPC'),b=$('coPCgo');if(!i||!b)return;b.onclick=()=>{if(!b.dataset.arm){b.dataset.arm=1;b.textContent='Sure?';return}netUseCode(i.value)};i.onkeydown=e=>e.stopPropagation()}
/* ---------- your tag: Name_1234 ----------
   Friends know you by a tag that nobody else has: your name and 4 digits (the game only ever shows the name). It's held
   online (worlds/tag-<name>_<n>-toothclaw: d your player id; a released one has d ''), claimed create-only or over a
   released one; taken -> another number. Renaming keeps your number if that's free, and releases the old tag. Not a
   key: your player code is (so a known tag can't be used to be you) */
let NTAGN=(()=>{try{return localStorage.getItem('tcTagN')||''}catch(e){return''}})();
const netTagKey=nm=>(String(nm).toLowerCase().replace(/[^a-z0-9]/g,'')||'player');
const clTagId=(nm,n)=>'tag-'+netTagKey(nm)+'_'+n+'-toothclaw';
const netTag=()=>NNAME+'_'+(NTAGN||'····');
async function clClaimTag(){if(CL.tagBusy){CL.tagAgain=1;return}/* (a rename mid-check runs straight after) */CL.tagBusy=1;const nm=NNAME,old=CL.tagOk;let n=NTAGN||String(1000+Math.floor(Math.random()*9000));
 try{for(let t=0;t<12;t++){const id=clTagId(nm,n);let d;try{d=await clGet(id)}catch(e){return}
   if(!d||!d.d||d.d===NPID){try{await clPatch(id,{d:NPID,at:Date.now()},d?{ut:d._ut}:{create:1})}catch(e){if(!e.status||e.status>=500)return;n=String(1000+Math.floor(Math.random()*9000));continue}
    NTAGN=n;CL.tagOk=nm+'_'+n;try{localStorage.setItem('tcTagN',n)}catch(e){}
    if(old&&old!==CL.tagOk){const[on,onum]=[old.slice(0,old.lastIndexOf('_')),old.slice(old.lastIndexOf('_')+1)];const oid=clTagId(on,onum);
     if(oid!==id)clGet(oid).then(o=>{if(o&&o.d===NPID)return clPatch(oid,{d:'',at:Date.now()},{ut:o._ut})}).catch(()=>{})}
    clSyncUp();coopSync();return}
   n=String(1000+Math.floor(Math.random()*9000))}}finally{CL.tagBusy=0;if(CL.tagAgain){CL.tagAgain=0;setTimeout(clClaimTag,0)}}}
/* ---------- friends ----------
   Add a friend by their tag (Name_1234): your list is private (in your record) and one-way, like following. Each player
   online keeps a profile (worlds/prof-<id>-toothclaw: d {nm, tag, st}, code: the room they're hosting, until: online
   until, at: last seen, size) up to date every minute. Your friends' profiles are read while Join Game or Multiplayer is
   open: hosting (Join), online, or last seen. Hosting, you can invite a friend: it goes in their inbox
   (worlds/inbox-<id>-toothclaw: the last 5 invites, 10 minutes each), which every game checks every 30 s */
let FRIENDS=(()=>{try{return JSON.parse(localStorage.getItem('tcFriends')||'[]')}catch(e){return[]}})();const FRST={};
const CL_PROF=pid=>'prof-'+pid+'-toothclaw',CL_INBOX=pid=>'inbox-'+pid+'-toothclaw';
function frSave(){try{localStorage.setItem('tcFriends',JSON.stringify(FRIENDS))}catch(e){}clSyncUp()}
function clPresence(off){const st=state==='play'||state==='pause'||state==='dead'?'play':'menu';
 return clPatch(CL_PROF(NPID),{d:JSON.stringify({nm:NNAME,tag:NTAGN?netTag():'',st}),code:!off&&NET.role==='host'?NET.code:'',until:off?0:Date.now()+150000,at:Date.now(),size:WSIZE},{keep:!!off}).catch(()=>{})}
async function frAdd(v){const m=/^(.+?)[_#\s]?(\d{4})$/.exec(String(v||'').trim());if(!m){netStatus('Type their tag, like Rex_2559.');return}
 let d;try{d=await clGet(clTagId(m[1],m[2]))}catch(e){netStatus("Couldn't reach the friends list.");return}
 if(!d||!d.d){netStatus('No player has that tag.');return}if(d.d===NPID){netStatus("That's you.");return}
 const pid=d.d,tag=m[1]+'_'+m[2],had=FRIENDS.find(f=>f.pid===pid);if(had&&!had.wait){netStatus('Already in your friends.');return}
 /* they already asked you: that's a yes */
 if((NET.freqs||[]).some(r=>r.from===pid)){frAnswer(pid,true);return}
 const ok=await frBox(pid,L=>L.filter(r=>!(r.t==='req'&&r.from===NPID)).concat([{t:'req',from:NPID,nm:NNAME,tag:netTag(),at:Date.now()}]));
 if(!ok){netStatus("Couldn't send it. Try again.");return}
 if(!had)FRIENDS.push({pid,tag,wait:1});frSave();netStatus('');frRender()}/* (the list says waiting for response: dg244) */
/* friend requests (dg243): adding a tag asks them first. Each player has a box (worlds/freq-<id>-toothclaw: d = a list of
   {t:'req'} asks and {t:'ok'} yeses, 30 days each); yours is read with your inbox every 30 s. A request shows at the top
   of their Friends screen with Yes / No; Yes adds you to theirs and tells you, and you stop "waiting for response" */
const CL_FREQ=pid=>'freq-'+pid+'-toothclaw',FR_TTL=30*864e5;
async function frBox(pid,fn){for(let t=0;t<3;t++){try{const d=await clGet(CL_FREQ(pid));let L=[];try{L=d&&d.d?JSON.parse(d.d):[]}catch(e){}
  L=fn(L.filter(r=>Date.now()-r.at<FR_TTL)).slice(-30);await clPatch(CL_FREQ(pid),{d:JSON.stringify(L),at:Date.now()},d?{ut:d._ut}:{create:1});return true}catch(e){}}return false}
async function frReqs(){let d;try{d=await clGet(CL_FREQ(NPID))}catch(e){return}if(!d||!d.d)return;let L=[];try{L=JSON.parse(d.d)}catch(e){return}
 L=L.filter(r=>Date.now()-r.at<FR_TTL);let ch=0;
 /* yeses: they're your friend now */
 for(const r of L.filter(r=>r.t==='ok')){const f=FRIENDS.find(f=>f.pid===r.from);if(f&&f.wait){delete f.wait;ch=1;toast(`${r.nm} said yes. You're friends now`)}}
 /* someone you'd already asked asks you: friends both ways */
 const reqs=L.filter(r=>r.t==='req'&&r.from!==NPID);for(const r of reqs){const f=FRIENDS.find(f=>f.pid===r.from);if(f&&f.wait){delete f.wait;ch=1;frBox(r.from,X=>X.concat([{t:'ok',from:NPID,nm:NNAME,tag:netTag(),at:Date.now()}]))}}
 if(ch)frSave();
 NET.freqs=reqs.filter(r=>!FRIENDS.some(f=>f.pid===r.from&&!f.wait));
 const seen=+(localStorage.getItem('tcFrSeen')||0);for(const r of NET.freqs)if(r.at>seen){if(state==='play')askPush({key:'fr'+r.from,q:`Be friends with ${r.nm}?`,yes:()=>frAnswer(r.from,true),no:()=>frAnswer(r.from,false)});else toast(`${r.nm} wants to be your friend. See Friends`)}/* in game: Yes / No right there (dg244) */
 if(NET.freqs.length)localStorage.setItem('tcFrSeen',Math.max(seen,...NET.freqs.map(r=>r.at)));
 /* the yeses are read: clear them out of the box (and any request already answered) */
 if(L.some(r=>r.t==='ok')||reqs.length!==NET.freqs.length)frBox(NPID,X=>X.filter(r=>r.t==='req'&&!FRIENDS.some(f=>f.pid===r.from&&!f.wait)));/* (a request that came in meanwhile stays) */
 frRender()}
async function frAnswer(pid,yes){const r=(NET.freqs||[]).find(r=>r.from===pid);NET.freqs=(NET.freqs||[]).filter(r=>r.from!==pid);frRender();
 if(yes&&r){let f=FRIENDS.find(f=>f.pid===pid);if(f)delete f.wait;else FRIENDS.push({pid,tag:r.tag||r.nm});frSave();if(MENU==='friends')netStatus(`You and ${r.nm} are friends now.`);else toast(`You and ${r.nm} are friends now`);
  frBox(pid,L=>L.filter(x=>!(x.t==='ok'&&x.from===NPID)).concat([{t:'ok',from:NPID,nm:NNAME,tag:netTag(),at:Date.now()}]))}
 await frBox(NPID,L=>L.filter(x=>!(x.t==='req'&&x.from===pid)));frRefresh()}
async function frRefresh(){CL.frT=Date.now();await Promise.all(FRIENDS.filter(f=>!f.wait).map(f=>clGet(CL_PROF(f.pid)).then(d=>{if(d){let o={};try{o=JSON.parse(d.d||'{}')}catch(e){}FRST[f.pid]=Object.assign(o,{code:d.code,until:d.until,at:d.at,size:d.size})}}).catch(()=>{})));frRender()}
async function frInvite(pid){if(NET.role!=='host')return false;const inv={from:NPID,nm:NNAME,tag:netTag(),code:NET.code,at:Date.now()};
 for(let t=0;t<2;t++){try{const d=await clGet(CL_INBOX(pid));let L=[];try{L=d&&d.d?JSON.parse(d.d):[]}catch(e){}
  L=L.filter(i=>Date.now()-i.at<600000&&i.from!==NPID);L.push(inv);
  await clPatch(CL_INBOX(pid),{d:JSON.stringify(L.slice(-5)),at:Date.now()},d?{ut:d._ut}:{create:1});return true}catch(e){}}return false}
async function frInbox(){frReqs();try{const d=await clGet(CL_INBOX(NPID));if(!d||!d.d)return;const L=JSON.parse(d.d).filter(i=>Date.now()-i.at<600000&&!(NET.role&&i.code===NET.code));
 const seen=+(localStorage.getItem('tcInvSeen')||0);NET.invites=L;
 for(const i of L)if(i.at>seen)toast(`${i.nm} invites you to their world. To join: ${state==='title'?'Friends':'Pause, then Friends'}`)/* (invites live on the Friends screen now: dg242) */;
 if(L.length)localStorage.setItem('tcInvSeen',Math.max(seen,...L.map(i=>i.at)));frRender()}catch(e){}}
/* joining a friend: from a world of your own, you leave it first */
function frJoin(code){if(state!=='title'){toTitle();setTimeout(()=>{menuOpen('join');netJoin(code)},400)}else netJoin(code)}
const frAgo=t=>{const s=(Date.now()-t)/1000;return!t?'not seen yet':s<120?'just now':s<7200?Math.round(s/60)+' minutes ago':s<172800?Math.round(s/3600)+' hours ago':Math.round(s/86400)+' days ago'};
function frInner(){/* the Friends screen: invites, your friends, then a box to add one (your tag is in its top right corner: dg236) */let h='';const now=Date.now(),inv=(NET.invites||[]).filter(i=>now-i.at<600000);
 if(inv.length){h+='<p class="lbl">Invites</p>';for(const i of inv)h+=`<div class="mrow"><p class="msub" style="flex:1;margin:0">${esc(i.nm)} invites you to their world</p><button class="mb sel" data-frj="${esc(i.code)}">Join</button></div>`}
 const rq=NET.freqs||[];if(rq.length){h+='<p class="lbl">Friend requests</p>';for(const r of rq)h+=`<div class="mrow"><p class="msub" style="flex:1;margin:0">${esc(r.nm)} wants to be friends</p><button class="mb sel" data-fry="${esc(r.from)}">Yes</button><button class="mb" data-frn="${esc(r.from)}">No</button></div>`}
 if(!FRIENDS.length)h+='<p class="msub">No friends yet.</p>';
 for(const f of FRIENDS){if(f.wait){h+=`<div class="mrow"><p class="msub" style="flex:1;margin:0">${esc(f.tag.replace(/_\d{4}$/,''))} · waiting for response</p><button class="mb" data-frx="${esc(f.pid)}">✕</button></div>`;continue}const s=FRST[f.pid]||{},on=s.until>now,nm=s.nm||f.tag.replace(/_\d{4}$/,''),host=on&&s.code,inMine=NET.role==='host'&&PL.some(p=>p.pid===f.pid);
  const st=inMine?'in your world':host&&NET.code===s.code?'in this world':host?'hosting a world':on?(s.st==='play'?'playing':'online'):'last seen '+frAgo(s.at);
  let b='';if(host&&NET.code!==s.code)b=`<button class="mb" data-frj="${esc(s.code)}">Join</button>`;else if(NET.role==='host'&&on&&!inMine)b=`<button class="mb" data-fri="${esc(f.pid)}">Invite</button>`;
  h+=`<div class="mrow"><p class="msub" style="flex:1;margin:0">${esc(nm)} · ${st}</p>${b}<button class="mb" data-frx="${esc(f.pid)}">✕</button></div>`}
 h+=`<div class="mrow"><input id="coFrAdd" class="cocodein" style="font-size:18px;letter-spacing:1px;flex:1" maxlength="20" autocomplete="off" placeholder="Friend's tag, like Sam_1234"><button class="mb" id="coFrGo">Add</button></div>`;return h}
const frHTML=()=>`<div id="coFrW">${frInner()}</div>`;
function frRender(){const w=$('coFrW');if(!w||MENU!=='friends')return;const a=$('coFrAdd'),v=a?a.value:'',f=document.activeElement===a;w.innerHTML=frInner();const a2=$('coFrAdd');if(a2){a2.value=v;if(f)a2.focus()}frBind()}
function frBind(){const a=$('coFrAdd'),g=$('coFrGo');if(a){a.onkeydown=e=>{if(e.key==='Enter')frAdd(a.value);e.stopPropagation()}}if(g)g.onclick=()=>frAdd(a.value);
 for(const b of document.querySelectorAll('[data-frj]'))b.onclick=()=>{if(state!=='title'&&!b.dataset.arm){b.dataset.arm=1;b.textContent='Leave this world?';return}frJoin(b.dataset.frj)};
 for(const b of document.querySelectorAll('[data-fri]'))b.onclick=()=>{b.textContent='Inviting…';b.disabled=true;frInvite(b.dataset.fri).then(ok=>{b.textContent=ok?'Invited':'Try again';b.disabled=!!ok})};
 for(const b of document.querySelectorAll('[data-fry]'))b.onclick=()=>frAnswer(b.dataset.fry,true);for(const b of document.querySelectorAll('[data-frn]'))b.onclick=()=>frAnswer(b.dataset.frn,false);
 for(const b of document.querySelectorAll('[data-frx]'))b.onclick=()=>{if(!b.dataset.arm){b.dataset.arm=1;b.textContent='Remove?';return}FRIENDS=FRIENDS.filter(f=>f.pid!==b.dataset.frx);frSave();frRender()}}
/* every 5 s: your profile each minute, your inbox every 30 s, your friends every 30 s while the screen is open */
setInterval(()=>{if(!ready||document.visibilityState==='hidden')return;const t=Date.now();
 if(t-(CL.prT||0)>60000){CL.prT=t;clPresence()}if(t-(CL.inT||0)>30000){CL.inT=t;frInbox()}if(MENU==='friends'&&t-(CL.frT||0)>30000)frRefresh();
 /* your tag (for the main menu's corner): claimed once you're online, tried again each minute until it is */
 if(CL.tagOk!==NNAME+'_'+NTAGN&&!CL.tagBusy&&t-(CL.tgT||0)>60000){CL.tgT=t;clClaimTag()}},5000);
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden'){if(NET.role!=='host')clPresence(true)}else CL.prT=0});
/* the Friends screen (main menu and pause): friend requests, world invites, your friends, add one */
function friendsSync(){const b=$('frBody');if(!b)return;b.innerHTML=frHTML();frBind();netStatus(NET.status);if(Date.now()-(CL.rqT||0)>8000){CL.rqT=Date.now();frReqs()}
 if(Date.now()-(CL.frT||0)>8000)frRefresh();if(CL.tagOk!==NNAME+'_'+NTAGN&&!CL.tagBusy)clClaimTag()}
/* your tag, top right of the Friends screen and the Player tab (tap to copy it; empty, so hidden, until you have one: dg236) */
function tagCorner(){for(const g of document.querySelectorAll('[data-ptag]')){g.innerHTML=NTAGN?'Your tag: <b>'+esc(netTag())+'</b>':'';g.onclick=()=>{if(NTAGN)clCopy(netTag(),null,g)}}}
tagCorner();
/* copy text to the clipboard (the async API where it's allowed, the old textarea way where it isn't) */
function clCopy(t,msg,btn){const ok=()=>btn?tipAt(btn,'Copied'):toast(msg||'Copied'),old=()=>{try{const a=document.createElement('textarea');a.value=t;a.style.cssText='position:fixed;opacity:0';document.body.appendChild(a);a.select();const r=document.execCommand('copy');a.remove();r?ok():toast("Couldn't copy: "+t)}catch(e){toast("Couldn't copy: "+t)}};
 try{navigator.clipboard.writeText(t).then(ok,old)}catch(e){old()}}
/* a quick press on a button that does something on the spot (Copy): tapped or clicked, it doesn't stay picked afterwards
   (with a keyboard or gamepad it keeps the focus, so you can carry on from it) */
function btnPress(b,ptr){b.classList.add('prs');setTimeout(()=>{b.classList.remove('prs');if(ptr)b.classList.remove('f')},160)}
/* a small word ("Copied") that rises from a button and fades */
function tipAt(b,txt){const r=b.getBoundingClientRect(),t=document.createElement('span');t.className='ctip';t.textContent=txt;
 t.style.left=(r.left+r.width/2)+'px';t.style.top=r.top+'px';document.body.appendChild(t);setTimeout(()=>t.remove(),1300)}
