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
async function clPatch(id,o,opt={}){let q='?key='+FS_KEY;for(const k of opt.mask||[])q+='&updateMask.fieldPaths='+k;if(opt.ut)q+='&currentDocument.updateTime='+encodeURIComponent(opt.ut);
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
async function clStart(force){if(NET.role!=='host'||CL.off)return;clStop(1);WMP=true;WCODE=NET.code;if(!WCID)WCID=clRand(24);if(!WOWN)WOWN=NPID;
 if(force){try{const d=await clGet(WCID);if(d)CL.v=Math.max(CL.v,d.v||0)}catch(e){}}
 if(!force){try{const d=await clGet(WCID);if(d&&!d.d){WCID=clRand(24);CL.v=0}/* deleted for everyone: a fresh online copy */
  /* outdated only if someone else uploaded since this device last did (your own later upload isn't a reason) */
  else if(d&&(d.v||0)>Math.max(CL.v,clMine(WCID))){CL.off=1;toast('A newer version of this world is online: open it from Co-op, Shared worlds. This copy stays off the cloud');return}}catch(e){CL.off=1;return}}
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
 if(!doc||!doc.d){netStatus('That world is no longer online.');clForget(id);netUnhold();if(MENU==='coop')coopSync();return}
 if(doc.size==='xl'&&MOBILE){netStatus('That world is too big for this device.');netUnhold();return}
 if(doc.size!==WSIZE){try{sessionStorage.setItem('tcCloud',id)}catch(e){}netStatus('Getting the world ready…');reloadWith(doc.size,LOOK);return}
 if(doc.host&&doc.code&&doc.until>Date.now()-600000){NET.cloudTry=id;netJoin(doc.code);return}/* maybe someone's on: join them */
 clTake(id,doc)}
async function clTake(id,doc){netStatus('Nobody is on: opening it yourself…');
 try{doc=doc||await clGet(id);await clPatch(id,{host:NPID,until:Date.now()+90000},{mask:['host','until'],ut:doc._ut})}
 catch(e){/* someone took it a moment ago: join them */try{const d2=await clGet(id);if(d2&&d2.code&&d2.host&&d2.host!==NPID){netJoin(d2.code);return}}catch(_){}netStatus("Couldn't open the world. Try again.");netUnhold();return}
 let sv;try{sv=await clUnpack(doc.d)}catch(e){netStatus("The world couldn't be read.");netUnhold();return}
 /* you, as the world kept you; the last host goes in with the kept characters */
 sv.mp=sv.mp||{};if(sv.hpid&&sv.hpid!==NPID&&sv.P)sv.mp[sv.hpid]=Object.assign({},sv.P);const mine=sv.mp[NPID],at=sv.P?[sv.P.x,sv.P.y]:null;delete sv.mp[NPID];
 sv.P=mine||{map:1,jrV:2,inv:{},hp:100};if(sv.wown)clRemember({id,own:sv.wown});sv.look=LOOK;sv.wcid=id;sv.cv=doc.v||0;if(!sv.death||sv.death==='perma')sv.death='things';
 clRemember({id,nm:sv.hnm||clName(),size:doc.size,day:doc.day});
 BOOT.hold=false;BOOT.loadThen(()=>{svLoadNow(sv);if(!mine&&at){const s=netSpot(at[0],at[1]);P.x=s[0];P.y=s[1];[cam.x,cam.y]=scrF(P)}
  netStatus('');toast('You opened the shared world');netHost(doc.code)})}
/* the Co-op screen (title): your shared worlds */
const clSz=s=>({small:'Small',medium:'Medium',large:'Large',xl:'X-Large',s1:'Small',l1:'Large'})[s]||s;
function clHTML(){const L=clList();if(!L.length)return'';let h=`<p class="lbl">Shared worlds</p><p class="msub">Yours online: ${clOwned()} of ${CL_MAX}</p>`;
 for(const w of L){const mine=w.own===NPID;h+=`<div class="mrow"><button class="mb" style="flex:1" data-cw="${esc(w.id)}">${esc(w.nm||'A shared world')} · ${clSz(w.size)}${w.day?' · day '+w.day:''}</button>`+
  `<button class="mb" data-cwx="${esc(w.id)}" data-own="${mine?1:''}">${mine?'Take offline':'Remove'}</button></div>`}return h}
function clBind(){for(const b of document.querySelectorAll('[data-cw]'))b.onclick=()=>{b.textContent='Opening…';clOpen(b.dataset.cw)};
 for(const b of document.querySelectorAll('[data-cwx]'))b.onclick=()=>{const id=b.dataset.cwx,own=!!b.dataset.own;
  if(!b.dataset.arm){b.dataset.arm=1;b.textContent=own?'Sure? Friends lose it':'Sure?';return}if(own)clTakeOffline(id);else{clForget(id);coopSync()}}}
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
 if(NGMP){NGMP=false;WMP=true;NET.autoHost=null;netHost();return}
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
const CL_FULLMSG=`You have ${CL_MAX} worlds online. Take one offline first: Co-op on the title screen, Shared worlds.`;
/* taking your world offline: the latest online copy becomes a single-player save in a free slot, and leaves the cloud */
async function clTakeOffline(id){netStatus('Taking the world offline…');let doc;try{doc=await clGet(id)}catch(e){netStatus("Couldn't reach the shared worlds.");return}
 if(doc&&doc.d){if(doc.host&&doc.until>Date.now()){netStatus('Someone is playing it right now. Try again when they stop.');return}
  let sv;try{sv=await clUnpack(doc.d)}catch(e){netStatus("The world couldn't be read.");return}
  const slot=SAVES.ids().find(i=>i!=='0'&&!SAVES.read(i));if(!slot){netStatus('No free save slot: delete a save first.');return}
  sv.mp=sv.mp||{};const mine=sv.mp[NPID];if(sv.hpid&&sv.hpid!==NPID&&sv.P)sv.mp[sv.hpid]=sv.P;if(mine)sv.P=mine;
  /* everyone's camps are part of the world and stay; friends' characters stay too (mp), for if it ever goes online again */
  for(const k of['wcid','cv','wmp','wcode','wown','hpid','hnm'])delete sv[k];sv.look=sv.look||LOOK;sv.when=Date.now();
  try{localStorage.setItem(SV_KEY(slot),JSON.stringify(sv))}catch(e){netStatus("Couldn't save it on this device.");return}
  netStatus(`Saved as a single-player world in ${SAVES.name(slot)}.`)}else netStatus('It was already offline.');
 clWipe(id);coopSync()}
