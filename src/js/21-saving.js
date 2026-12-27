------ saving ----------
   A save keeps the world seed (the island is rebuilt from it) and only what has changed since: what was gathered,
   chopped, taken or built, the player and everything they carry, the creatures, nests, carcasses and dropped things
   round them, the time, the weather and the explored map. Four slots in this browser's storage: Autosave (written by
   the lean-to) and Slots 1-3 (from the pause menu). A save from another world size or player reloads the page with
   those settings first, then loads */
const SV_V=4,SV_KEY=i=>'dinoIsleSave'+i,WS_NAME={small:'Small',medium:'Medium',large:'Large',xl:'Extra large',s1:'Small (old size)',m1:'Medium (old size)',l1:'Large (old size)'};
/* saves before the sizes doubled are version 1: their size names meant the old sizes (192/384/512), so they map to those
   (new saves are version 2, which a game without the new sizes ignores rather than building the wrong world) */
const svUp=d=>{if(d&&d.v===1){d.v=2;d.size={small:'s1',medium:'m1',large:'l1'}[d.size]||d.size}return d};
/* moment-to-moment fields that are never saved: sway and lean, the last tick, mid-action timers */
/* (also the size a tree works out from where it stands, and the few seconds' progress toward the next berry,
   coconut or fibre: the counts themselves are saved) */
/* (ta: a tree's turn, worked out from where it stands and only cached on it) */
const SV_PT=new Set(['box','_i','ta','tcid','tcr',/* tcid, tcr: the tree cache's id and record (null once freed), given out as trees are drawn */'lid','lidV','lidGo','lt','bend','bdir','lvx','lvy','lx','ly','ltx','lty','ls','lp','sh','sz','chH','od','mg','bt','ct','ft2']),
 SV_PP=new Set(['cvT','cvD','cvP','hop','mnt','mtid','chg','chgA','chgH','chgCd','chgM','wht','fly','flX','flY','flT','flG','flM','tune','ldW','qz','rm','mntX','mntM','wake','slp','atk','cd','iv','grab','shk','skn','dying','hurt','mv','alive','it','wp','r']),
 SV_WX=new Set(['bolt','fl','flS','gust','fs']);
const svNum=v=>typeof v==='number'&&!Number.isInteger(v)?Math.round(v*1000)/1000:v;
/* the plain values of an object (numbers, text, true/false, lists of those); links to other things are left out */
function svPick(o,skip){const r={};for(const k in o){if(skip&&skip.has(k))continue;const v=o[k],t=typeof v;
 if(t==='number'){if(isFinite(v))r[k]=svNum(v)}else if(t==='string'||t==='boolean'||v===null)r[k]=v;
 else if(k==='hang'&&o.k==='dry'&&Array.isArray(v))r.hang=v.map(h=>({k:h.k,t:svNum(h.t),...(Number.isInteger(h.i)?{i:h.i}:{})}));
 else if(Array.isArray(v)&&v.every(x=>x===null||typeof x!=='object'))r[k]=v.map(svNum)}return r}
const svSame=(a,b)=>a===b||(Array.isArray(a)&&Array.isArray(b)&&a.length===b.length&&a.every((x,i)=>x===b[i]));
/* the island's things: which generated ones changed (and how), which are gone, and what was added (built, planted) */
/* a fingerprint (two different 32-bit hashes) of each generated thing's saved fields as it started, instead of a full
   copy: at save time anything whose fingerprint still matches is as generated and isn't written; anything else is
   written whole, marked '=' (only the few things you've touched, so saves stay small) */
const svH=(s,h,m)=>{for(let i=0;i<s.length;i++){h=Math.imul(h^s.charCodeAt(i),m);h^=h>>>15}return h>>>0};
const svFp=c=>{const s=JSON.stringify(c);return[svH(s,0x811c9dc5,16777619),svH(s,0x9747b28c,0x5bd1e995)]};
/* Track edits for the common harvested resources. New kinds default to the full comparison.
   Keep changes across saves (each slot is relative to the seed), including co-op edits and regrowth. */
const SV_RES=new Set(['tree','palm','bush','rock','stick','stones','dlog']);
let svChanged=null;
const svRemoved=new Set();
function svTouch(p){if(svChanged)svChanged.add(p)}
function svBase(){svChanged=new Set();svRemoved.clear();const n=props.length;BH0=new Uint32Array(n);BH1=new Uint32Array(n);for(let i=0;i<n;i++){const p=props[i];p._i=i;if(!SV_RES.has(p.k))svTouch(p);const f=svFp(svPick(p,SV_PT));BH0[i]=f[0];BH1[i]=f[1]}}
function svProps(){const ch=[],add=[];
 for(const p of svChanged){if(p.cv)continue;/* the cave makes its own (43) */const c=svPick(p,SV_PT);if(p._i==null){add.push(c);continue}const f=svFp(c);if(f[0]===BH0[p._i]&&f[1]===BH1[p._i])continue;c['=']=1;ch.push([p._i,c])}
 return{ch,add,gone:Array.from(svRemoved)}}
/* the explored map, run-length coded in 16 steps of brightness */
function svFog(){const S=FOG.seen;if(!S)return null;const o=[];let v=S[0]>>4,n=0;for(let i=0;i<S.length;i++){const q=S[i]>>4;if(q===v)n++;else{o.push(v,n);v=q;n=1}}o.push(v,n);return o.join(',')}
function svFogLoad(str){if(!str)return;const a=str.split(',').map(Number),S=new Uint8Array(N*N);let k=0;
 for(let i=0;i+1<a.length;i+=2){S.fill(a[i]*17,k,k+a[i+1]);k+=a[i+1]}FOG.seen=S;FOG.x=-99;FOG.dirty=1}
/* creatures: who they are, where, how hurt and hungry, their herd, and for the young their age and mother */
function svDinos(){const L=dinos.filter(d=>d.k!=='bear'&&!(d.tame&&wingd(d))&&!(d.wildT>0)&&/* (it comes when it's called: 38) */!d.dead&&!d.dying&&d.hp>0),ix=new Map(L.map((d,i)=>[d,i]));
 const out=L.map(d=>{const o={k:d.k,x:svNum(d.x),y:svNum(d.y),a:svNum(d.ang),hp:svNum(d.hp),g:d.g,hun:svNum(d.hun||0)};if(d.bull)o.bu=1;if(d.isl)o.il=1;if(d.apex){o.ap=1;o.bz=svNum(d.bsz||1);o.hx=svNum(d.hx??d.x);o.hy=svNum(d.hy??d.y)}if(d.tame){o.t=1;o.nm=d.nm;o.md=d.mode;o.hx=svNum(d.hx);o.hy=svNum(d.hy);o.tid=d.tid;if(d.hs)o.hs=1;if(d.fo)o.fo=d.fo;if(d.fed)o.fed=1;if(d.layT>0)o.ly=svNum(d.layT);if(d.mode==='wait'){o.px=svNum(d.pX);o.py=svNum(d.pY)}if(d.own){o.own=d.own;if(d.sad)o.sad=1}}
  if(d.baby){o.b=1;if(d.tru)o.tr=d.tru;o.age=svNum(d.age);o.m=d.mom&&ix.has(d.mom)?ix.get(d.mom):-1}
  if(d.sp.fly&&d.st==='soar'){o.f={};for(const k of['alt','cruise','cx','cy','cr','ca','cw'])if(typeof d[k]==='number')o.f[k]=svNum(d[k])}
  return o});return{out,ix}}
/* Older saves can leave swimmers too close to shore to take a step.
   Find clear water on the same side of the crater rim, once on load. */
function restoreSwimmer(d){
 if(swimOkD(d,d.x,d.y))return;
 for(let r=.5;r<N;r+=.5)for(let i=0;i<24;i++){
  const a=i*TAU/24,x=d.x+Math.cos(a)*r,y=d.y+Math.sin(a)*r;
  if(swimOk(x,y,d.sp,d.bsz||1)&&inLagoon(x,y)===!!d.isl&&OCN[Math.floor(y)*N+Math.floor(x)]){
   d.x=d.tx=x;d.y=d.ty=y;return}}}
/* a creature rebuilt as the spawner builds one, then given its saved state */
function svDino(o){const s=SP[o.k];if(!s||!SPR[o.k])return null;const x=o.x,y=o.y,q=o.k==='quetz';
 const e={k:o.k,sp:s,x,y,r:s.r,hp:o.hp,g:o.g,dino:1,st:'wander',tx:x,ty:y,wt:R()*3,wp:R(),it:R()*5,ang:o.a,wind:0,bite:0,cd:0,hurt:0,mad:0,scared:0,spk:0,dying:0,
  side:R()<.5?-1:1,ph:R()*9,hun:o.hun,goal:null,tgt:null,gt:0,guard:0,prov:0,calm:0,gu:0,th:R()*.5,ft:0,vx:0,vy:0};
 if(s.fly&&!(o.t&&o.b)){Object.assign(e,{st:'soar',cruise:q?110+R()*25:54+R()*20,cx:x,cy:y,wx:x,wy:y,cr:q?9+R()*5:3.5+R()*3,ca:R()*TAU,cw:(R()<.5?-1:1)*(q?.22:.55+R()*.3),cd:q?20+R()*20:25+R()*25});
  if(o.f)for(const k in o.f)if(o.f[k]!=null)e[k]=o.f[k];e.alt=e.alt??e.cruise;e.wx=e.cx;e.wy=e.cy;if(q)e.wt=0;else e.flap=0}
 if(o.b){if(o.tr)e.tru=o.tr;e.baby=true;e.age=o.age;babySet(e);e.hp=o.hp}
 if(o.il)e.isl=1;
 if(o.ap){e.apex=1;e.bsz=o.bz||1.2;if(o.k==='quetz'){e.hx=o.hx;e.hy=o.hy}}
 if(o.bu&&o.k==='aurochs'&&!o.b){bullSet(e);e.hp=o.hp}
 if(o.t&&MOUNT[o.k]){Object.assign(e,{tame:1,own:o.own,sad:o.sad?1:0,nm:o.nm,mode:o.md||'stay',hx:o.hx,hy:o.hy});paraSet(e);e.hp=o.hp}
 else if(o.t){Object.assign(e,{tame:1,sp:tameSp(),nm:o.nm,mode:o.md||'stay',hx:o.hx,hy:o.hy})}
 if(e.tame){e.tid=o.tid||petId();if(o.hs)e.hs=1;if(o.fo)e.fo=o.fo;if(o.fed)e.fed=1;if(o.ly)e.layT=o.ly}
 if(o.md==='wait'){e.pX=o.px??e.x;e.pY=o.py??e.y}
 return e}
/* Only copy persistent player records. Other objects can point into the live world. */
function svPlayer(){const o=svPick(P,SV_PP);if(inCv(P)){o.x=svNum(CV.m[0]+Math.cos(CVA)*2.3);o.y=svNum(CV.m[1]+Math.sin(CVA)*2.3)}/* (saved in a cave: at its mouth) */if(P.fly&&P.flX!=null){o.x=svNum(P.flX);o.y=svNum(P.flY)}/* (saved in the air: on the ground, where you last could have landed) */
 if(SC.P===P){scSync();o.stacks=SC.n.slice()}o.toolVersion=1;o.feats=ftRecord(P);
 for(const k of ['inv','worn','dur','known','seen','did','made','rideGC'])if(P[k])o[k]={...P[k]};
 return o}
function svMake(){const pr=svProps(),dn=svDinos(),P0=svPlayer();
 return{v:SV_V,dev:NPID,toolVersion:1,seed:WSEED,lmv:LMV,size:WSIZE,look:P.look||LOOK,death:DEATH,ws:Object.assign({},WSET),pid:PID,day:dayN,when:Date.now(),clk:svNum(clk),
  wx:svPick(WX,SV_WX),gid,spawnT:svNum(spawnT),rexRoar:svNum(rexRoar),back:{rex:svNum(BACK.rex),spino:svNum(BACK.spino)},kronoSeen:svNum(kronoSeen),
  P:P0,props:pr,dinos:dn.out,dig:svPick(DIGC,new Set(['f'])),...(CV?{cave:{m:CV.m,bt:CV.bt,seen:CV.seen,ct:CV.ct}}:{}),eru:{at:ERU.at,l0:ERU.l0,cp:ERU.cp,fl:ERU.fl},
  nests:nests.filter(n=>!n.gone).map(n=>({k:n.k,g:n.g,m:n.mom&&dn.ix.has(n.mom)?dn.ix.get(n.mom):-1,x:svNum(n.x),y:svNum(n.y),eggs:n.eggs,max:n.max,cr:n.cr,t:svNum(n.t),sz:n.sz,ph:svNum(n.ph)})),
  drops:drops.filter(o=>!o.got).map(o=>svPick(o)),carcs:carcs.filter(c=>!c.gone).map(c=>svPick(c,new Set(['by']))),fog:svFog()}}
/* called by newGame once the island is rebuilt from the save's seed */
// Old saves store points, not percentages. Scale once, including equipment in storage.
function migrateTools(sv){
 function points(id,v){
  return Math.max(1,Math.min(DUR[id],Math.round(v*DUR[id]/OLD_TOOL_DUR[id])))}
 for(const s of [sv.P,...Object.values(sv.mp||{})]){
  if(!s||s.toolVersion)continue;
  for(const id of Object.keys(OLD_TOOL_DUR))if(s.dur?.[id]!=null)s.dur[id]=points(id,s.dur[id]);
  s.toolVersion=1}
 if(sv.toolVersion)return;
 for(const p of [...(sv.props?.add||[]),...(sv.props?.ch||[]).map(x=>x[1]),...(sv.drops||[])]){
  if(p.k==='bundle')for(const id of Object.keys(OLD_TOOL_DUR)){
   const k='u_'+id;if(p[k]!=null)p[k]=points(id,p[k])}
  if(p.k==='basket'&&p.bx){
   for(const e of getBox(p))if(e&&OLD_TOOL_DUR[e.id]&&e.u!=null)e.u=points(e.id,e.u);
   saveBox(p);delete p.box}}
 sv.toolVersion=1}
// Keep stack positions, coat IDs and processing timers intact in older worlds.
function migrateHides(sv){
 const retired=k=>k==='fur'||k==='mhide';
 function rack(p){
  if(p.fur!=null){p.hides=(p.hides||0)+p.fur;delete p.fur}
  delete p.curing}
 function record(raw){
  if(!raw.includes('"fur"')&&!raw.includes('"curing"'))return raw;
  const p=JSON.parse(raw);rack(p);return JSON.stringify(p)}
 function packed(p){if(p.packedRacks)p.packedRacks=p.packedRacks.map(record)}
 for(const s of [sv.P,...Object.values(sv.mp||{})]){
  if(!s)continue;
  packed(s);
  for(const k of ['mhide','fur']){
   if(s.inv?.[k]!=null){s.inv.hide=(s.inv.hide||0)+s.inv[k];delete s.inv[k]}
   if(s.seen?.[k]){s.seen.hide=1;delete s.seen[k]}}
  for(const slots of [s.slots,s.bag])if(slots)for(let i=0;i<slots.length;i++)if(retired(slots[i]))slots[i]='hide';
  if(s.jr)s.jr=[...new Set(s.jr.map(id=>id==='m:fur'?'m:hide':id))]}
 function update(p){
  if(p.k==='rack')rack(p);
  if(p.k==='bundle'){
   packed(p);
   for(const key of ['b_mhide','b_fur'])if(p[key]!=null){p.b_hide=(p.b_hide||0)+p[key];delete p[key]}}
  if(p.k==='basket'&&p.bx){
   p.bx=p.bx.split(',').map(slot=>{
    const a=slot.split('*');
    if(retired(a[0]))a[0]='hide';
    if(a[0]==='krack'&&a[3])a[3]=a[3].split(':').map(t=>encodeURIComponent(record(decodeURIComponent(t)))).join(':');
    return a.join('*')}).join(',');
   delete p.box}}
 for(const p of sv.props?.add||[])update(p);
 for(const [,p] of sv.props?.ch||[])update(p);
 for(const o of sv.drops||[])if(retired(o.k))o.k='hide';
 for(const c of sv.carcs||[]){
  if(c.fur)c.hide=(c.hide||0)+c.fur;
  delete c.fur;delete c.furSkin}}
/* your own world opened on another device: what was yours there is yours here (not in a world others play in too) */
function svMyPets(sv){if(!sv.dev||sv.dev===NPID||sv.wcid||Object.keys(sv.mp||{}).length)return;
 for(const o of[...(sv.dinos||[]),...(sv.props?.add||[])]){if(o.own===sv.dev)o.own=NPID;if(o.fo===sv.dev)o.fo=NPID}}
function svApply(sv){svMyPets(sv);migrateTools(sv);migrateHides(sv);DEATH=sv.death||'reload';wsTake(sv.ws||{inf:SPRINT_INF?1:0});wsApply();PID=sv.pid||0;const byI=props.slice(),pr=sv.props||{};
 for(const i of pr.gone||[])if(byI[i]&&!byI[i].gy)delProp(byI[i]);/* (nothing takes a geyser away: one that's gone was lost to an old eruption's tidying up, 32, and is back) */
 for(const[i,d0]of pr.ch||[]){const p=byI[i];if(!p||(d0.k&&d0.k!==p.k))continue;svTouch(p);let d=d0;
  /* a whole record: turned back into just what differs from the thing as generated (so nothing unchanged is touched) */
  if(d0['=']){const cur=svPick(p,SV_PT),del=[];d={};for(const k in d0)if(k!=='='&&!svSame(d0[k],cur[k]))d[k]=d0[k];for(const k in cur)if(!(k in d0))del.push(k);if(del.length)d['-']=del}
  const mv='x'in d||'y'in d;if(mv)delProp(p);
  for(const k in d)if(k!=='-'&&!SV_PT.has(k))p[k]=d[k];for(const k of d['-']||[])delete p[k];if(mv)addProp(p);if(p.taken)trackLoose(p);if(p.k==='bush'&&!p.be&&p.fib===0)delProp(p)}
 /* a tree or palm cut down before the save has long since fallen and its trunk faded: its fall was timed by the page's
    clock, which starts again with each load, so the saved time would land in the future and replay the fall backwards
    (the trunk swinging about over the stump) until it regrew. Mark the fall as over, so only the stump shows */
 for(const p of props)if(p.fT){p.fT=now-(FALL_T+LIE_T+FADE_T)-1;p.fL=1}
 /* a coconut that was falling has landed by now (the clock it fell by restarts with the page) */
 for(const a of pr.add||[]){const o=Object.assign({},a);delete o.tcid;if(o.k==='bush'&&!o.be&&o.fib===0)continue;if('t0'in o)o.t0=now-1e3;addProp(o)}
 const sp=sv.P||{};Object.assign(P,charStyle({look:sv.look,...sp}));for(const k in sp)if(k!=='inv'&&k!=='slots'&&k!=='bag')P[k]=sp[k];P.feats=ftRecord(sp);if(sp.jrV==null)P.jrV=0;/* a world from before the journal rules of dg122 */
 /* Early v4 saves kept the derived armour levels and bag length, but omitted the worn slots. */
 if(!sp.worn){
  P.worn.body=[null,'larmor','barmor','iarmor'][sp.armor]||null;
  P.worn.head=[null,'skull','ihelm'][sp.helm]||null;
  if(sp.coat)P.worn.back='fcoat';
  if(sp.bag&&sp.bag.length===20)P.worn.belt='pouch'}
 Object.assign(P.inv,sp.inv||{});if(sp.slots)P.slots=Array.from({length:8},(_,i)=>sp.slots[i]??null);if(sp.bag)P.bag=Array.from({length:P.worn.belt==='pouch'?20:16},(_,i)=>sp.bag[i]??null);
 if(Array.isArray(sp.stacks)&&sp.stacks.length===P.slots.length+P.bag.length){
  SC={P,pos:P.slots.concat(P.bag),n:sp.stacks.map(n=>Math.max(0,Math.min(STACK,n|0)))};scSync()}
 delete P.stacks;
 P.wake=0;P.alive=true;P.dying=0;P.hurt=0;P.atk=0;P.grab=0;
 clk=sv.clk;time=clkPhase(clk);dayN=sv.day;Object.assign(WX,sv.wx||{});WX.bolt=null;WX.fl=0;
 gid=sv.gid||0;spawnT=sv.spawnT||0;rexRoar=sv.rexRoar||0;BACK={rex:+(sv.back&&sv.back.rex)||0,spino:+(sv.back&&sv.back.spino)||0};kronoSeen=sv.kronoSeen||0;
 const D=(sv.dinos||[]).map(svDino);for(const e of D)if(e){if(e.sp.aq)restoreSwimmer(e);dinos.push(e)}
 (sv.dinos||[]).forEach((o,i)=>{if(D[i]&&o.b)D[i].mom=o.m>=0&&D[o.m]?D[o.m]:null});
 for(const n of sv.nests||[]){const m=n.m>=0?D[n.m]||null:null,o={nest:1,k:n.k,g:n.g,mom:m,x:n.x,y:n.y,eggs:n.eggs,max:n.max,cr:n.cr,t:n.t,sz:n.sz,ph:n.ph,r:.5};nests.push(o);if(m)m.nest=o}
 digReset(sv.dig);eruReset(sv.eru);drops=[];for(const o of sv.drops||[])if(o.k==='stone'&&land(o.x,o.y))addProp({k:'stones',x:o.x,y:o.y,v:R()*3|0,ang:R()*TAU,sh:0,rg:0,er:2});/* (eruption stones used to float, and a compy's find still does: 32) */else drops.push(Object.assign({},o));
 carcs=(sv.carcs||[]).filter(c=>SP[c.k]).map(c=>Object.assign({},c,{sp:SP[c.k],by:null}));
 syncSurvival();svFogLoad(sv.fog)}
const svWhen=t=>{try{return new Date(t).toLocaleString([],{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'})}catch(e){return''}};
let PENDLOAD=null,svMsg='';try{const i=sessionStorage.getItem('tcLoad');if(i!=null){sessionStorage.removeItem('tcLoad');PENDLOAD=i}}catch(e){}
/* start playing a saved world (from the title, the pause menu or the death screen) */
function svLoadNow(d){try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();AC.resume()}catch(e){AC=null}sndUnlock();
 if(placing)endPlace();document.body.classList.remove('bagopen');
 const go=()=>{newGame(d);fresh=false;state='play';MSTACK=[];show(null);[cam.x,cam.y]=scrF(P);camInit=false;updInv();BOOT.prepareSpawn()};
 if(state==='title')go();else{$('svNote').textContent='Loading…';setTimeout(go,30)}}
function autoSave(){
 if(P?.testWorld)return;
 if(NET.role==='guest')return;
 const ok=SAVES.save(svSlot());
 if(!ok)toast(svMsg||"Couldn't autosave. Please save manually.");
 svMsg=''}
const SAVES={slots:['Autosave','Slot 1','Slot 2','Slot 3'],
 ready:(()=>{try{localStorage.setItem('dinoIsleT','1');localStorage.removeItem('dinoIsleT');return true}catch(e){return false}})(),
 ids(){return['0','1','2','3']},
 name(i){return this.slots[+i]},
 read(i){try{const t=localStorage.getItem(SV_KEY(i));const d=svUp(t?JSON.parse(t):null);return d&&d.v===SV_V&&WSZ[d.size]?d:null}catch(e){return null}},
 info(i){const d=this.read(i);return d?{day:d.day,when:svWhen(d.when),size:WS_NAME[d.size]||d.size,t:d.when,seed:d.seed,worldSize:d.size,layout:d.lmv|0,perma:d.death==='perma',pid:d.pid,mp:!!(d.wmp||d.wcid)}:null},
 save(i){if(P?.testWorld){svMsg='Test worlds are temporary.';return false}if(state!=='play'&&state!=='pause')return false;if(NET.role==='guest'){svMsg="Your friend's world is saved on their device.";return false}
  let data;try{data=JSON.stringify(svMake())}catch(e){logEv('save failed '+e.message);svMsg="Couldn't prepare the save. Please try again.";return false}
  try{localStorage.setItem(SV_KEY(i),data)}catch(e){svMsg="Couldn't save. Browser storage is full or disabled.";return false}
  svMsg=`Saved to ${this.name(i)}.`;contSync();return true},
 load(i){i=String(i);if(!ready){PENDLOAD=i;return}const d=this.read(i);if(!d)return;
  if(d.size!==WSIZE||d.look!==LOOK){try{sessionStorage.setItem('tcLoad',i)}catch(e){}reloadWith(d.size,d.look);return}
  if(!BOOT.on&&lateI<LATE.length){BOOT.afterModels(()=>SAVES.load(i));return}svLoadNow(d)},
 latest(){let b=null,bt=-1;for(const i of this.ids()){const d=this.info(i);if(d&&d.t>bt){bt=d.t;b=i}}return b},
 /* the newest save of this island (for "reload last save") */
 lastOf(seed){let b=null,bt=-1;for(const i of this.ids()){const d=this.info(i);if(d&&!d.perma&&d.seed===seed&&d.worldSize===WSIZE&&d.layout===LMV&&d.t>bt){bt=d.t;b=i}}return b},
 drop(i){try{localStorage.removeItem(SV_KEY(i))}catch(e){}contSync()},
 /* dying in a permadeath world: every save of it goes, whichever slot it is in */
 dropWorld(pid){if(!pid)return;for(const i of this.ids()){const d=this.info(i);if(d&&d.perma&&d.pid===pid)this.drop(i)}}};
let svMode='load';
/* a permadeath world's save is marked with a small skull. In the Pause menu the screen saves and loads (svMode 'both'):
   each slot loads when pressed and has its own Save button (not Autosave) */
const SKULL='<svg class="skull" viewBox="0 0 5 5" aria-hidden="true" shape-rendering="crispEdges"><path d="M1 0h3v1h1v3h-1v1h-1v-1h-1v1h-1v-1h-1v-3h1zM1 2v1h1v-1zM3 2v1h1v-1z" fill-rule="evenodd" fill="currentColor"/></svg>';
function renderSaves(){const save=svMode==='save',both=svMode==='both',box=$('svSlots');$('svHead').textContent=save?'Save Game':both?'Save / Load':'Load Game';box.textContent='';
 for(const i of SAVES.ids()){if(save&&i==='0')continue;const d=SAVES.info(i),pm=!!(d&&d.perma);
  const b=document.createElement('button'),n=document.createElement('span'),info=document.createElement('small'),act=document.createElement('b');
  b.className='slot';n.textContent=SAVES.name(i);if(pm){n.insertAdjacentHTML('afterbegin',SKULL);b.classList.add('perma')}
  info.textContent=d?`${d.mp?'Multiplayer · ':''}Day ${d.day} · ${d.size} world · ${d.when}`:'Empty';act.textContent=save?(d?'Overwrite':'Save here'):(d?'Load':'');
  b.disabled=!save&&!d||!SAVES.ready;b.dataset.slot=i;b.append(n,info,act);
  /* a filled slot gets a Delete button beside it: the first press asks "Sure?", a second within 3 seconds deletes */
  const sv=both&&i!=='0'&&SAVES.ready?document.createElement('button'):null;if(sv){sv.className='slot sdel ssave';sv.dataset.sv=i;sv.textContent=d?'Overwrite':'Save';sv.setAttribute('aria-label',(d?'Overwrite ':'Save to ')+SAVES.name(i))}
  if(d&&SAVES.ready||sv){const row=document.createElement('div');row.className='srow';row.append(b);if(sv)row.append(sv);if(d&&SAVES.ready){const x=document.createElement('button');x.className='slot sdel';x.dataset.del=i;x.textContent='Delete';x.setAttribute('aria-label','Delete '+SAVES.name(i));row.append(x)}box.append(row)}else box.append(b)}
 $('svNote').textContent=SAVES.ready?(save||both?svMsg:''):"Saving isn't available in this browser.";svMsg='';requestAnimationFrame(()=>mFade($('saves')))}
function contSync(){}/* the title's Continue button is gone (Load Game does it) */
document.addEventListener('click',e=>{const b=e.target.closest('.menu button');if(!b||b.disabled)return;b.blur();
 if(b.dataset.go)menuOpen(b.dataset.go);else if(b.hasAttribute('data-back'))menuBack();
 else if(b.dataset.size||b.dataset.look||b.dataset.death){if(b.dataset.size)NG.size=b.dataset.size;else if(b.dataset.death)NG.death=b.dataset.death;else NG.look=b.dataset.look;ngSync()}
 else if(b.dataset.vol){const[k,i]=b.dataset.vol.split(':');volSet(k,+i);optSync();if(k!=='mu'&&k!=='amb')nSnd('ui_select',.5,undefined,.06)}
 else if(b.dataset.zoom){setZoom(+b.dataset.zoom);optSync()}
 else if(b.dataset.sprint){SPRINT_INF=b.dataset.sprint==='1';try{localStorage.setItem('dinoIsleSprint',SPRINT_INF?'1':'0')}catch(e){}optSync();nSnd('ui_select',.5,undefined,.06)}
 else if(b.dataset.pk){const[k,d]=b.dataset.pk.split(':');cgStep(k,+d,!!b.closest('#newgame'));nSnd('ui_select',.5,undefined,.06)}
 else if(b.dataset.tg){cgFlip(b.dataset.tg,!!b.closest('#newgame'));nSnd('ui_select',.5,undefined,.06)}
 else if(b.dataset.ws){const[k,v]=b.dataset.ws.split(':');wsPick(k,/^\d$/.test(v)?+v:v,!!b.closest('#newgame'));nSnd('ui_select',.5,undefined,.06)}
 else if(b.dataset.otab)optTab(b.dataset.otab);
 else if(b.dataset.tab)ctlTab(b.dataset.tab);
 else if(b.dataset.slot){const i=b.dataset.slot;svMode==='save'?SAVES.save(i):SAVES.load(i);renderSaves()}
 else if(b.dataset.sv){SAVES.save(b.dataset.sv);renderSaves();const f=$('svSlots').querySelector(`[data-sv="${b.dataset.sv}"]`);if(f)menuFocus(f);return}
 else if(b.dataset.delall){const i=b.dataset.delall,d=SAVES.read(i),nm=SAVES.name(i);if(d&&d.wcid)clWipe(d.wcid);SAVES.drop(i);renderSaves();$('svNote').textContent=`Deleted ${nm} everywhere.`;return}
 else if(b.dataset.del){const i=b.dataset.del;
  /* a multiplayer world: the second press asks whether it goes from this device only (it stays online for friends) or for everyone */
  if(b.dataset.arm&&!b.dataset.mpq){const d=SAVES.read(i);if(d&&d.wcid&&d.wown===NPID){b.dataset.mpq=1;clearTimeout(b._t);b.textContent='This device';b.classList.remove('arm');
   const e=document.createElement('button');e.className='slot sdel arm';e.textContent='Everywhere';e.dataset.delall=i;b.parentNode.append(e);
   $('svNote').textContent='Your multiplayer world: delete it from this device only (it stays online for your friends), or everywhere?';return}}
  if(b.dataset.arm){const nm=SAVES.name(i);SAVES.drop(i);renderSaves();$('svNote').textContent=`Deleted ${nm}.`;const f=$('svSlots').querySelector('button:not(:disabled)');if(f)menuFocus(f);return}
  b.dataset.arm=1;b.textContent='Sure?';b.classList.add('arm');clearTimeout(b._t);b._t=setTimeout(()=>{if(b.isConnected){delete b.dataset.arm;b.textContent='Delete';b.classList.remove('arm')}},3000)}
 if(MENU&&mBtns().includes(b))menuFocus(b)});
document.addEventListener('mouseover',e=>{if(inMode==='pad')return;const b=e.target.closest('.menu button');if(b&&!b.disabled&&b!==MF&&MENU&&$(MENU).contains(b))menuFocus(b)});
$('start').addEventListener('click',()=>menuOpen('newgame'));$('ngStart').addEventListener('click',()=>ngGo(false));$('again').addEventListener('click',deathAct);
$('dMenu').addEventListener('click',toTitle);$('qQuit').addEventListener('click',toTitle);

for(const[n,f]of Object.entries({update,world,render3D,manage,navUpdate,near,updFish,carcTick,callsTick,updDino,spawnGroup,spawnSchool,fogTick,late,drawVitals,drawClock,drawCompass,pollPad,gpuEnd}))eval(n+'=timed(n,f)');
