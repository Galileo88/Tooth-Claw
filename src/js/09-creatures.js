------ entities ---------- */
/* The pale shallows end 1.6 tiles from the shore. Reserve a full turn of
   the longer end of the body, plus one tile for irregular beach edges.
   Steer using the underlying distance field so decorative shoreline
   noise cannot catch swimmers as they turn parallel to the beach.
   Archelon uses its own beach approach and nesting movement in updArch. */
const SHALLOWS=1.6;
function swimOk(x,y,s,scale=1){
 const b=s.body,reach=(b?Math.max(b[0],b[1])+b[2]:s.r)*scale,edge=reach+1.5;
 return x>edge&&y>edge&&x<N-edge&&y<N-edge&&!fordAt(x,y)&&-shoreDistance(x,y)>=reach+SHALLOWS+1}
function swimLine(d,x,y){
 const dx=x-d.x,dy=y-d.y,n=Math.ceil(Math.hypot(dx,dy)/.5);
 for(let i=1;i<n;i++)if(!swimOkD(d,d.x+dx*i/n,d.y+dy*i/n))return false;
 return swimOkD(d,x,y)}
function swimStep(e,dx,dy){if(swimOkD(e,e.x+dx,e.y))e.x+=dx;if(swimOkD(e,e.x,e.y+dy))e.y+=dy}
/* water a sea creature may swim in: Apex Island's own (d.isl) stay in its crater lagoon, and the sea's keep out of it
   (one already in may swim out); dg224 */
const inLagoon=(x,y)=>!!CRT&&(x-CRT.x)**2+(y-CRT.y)**2<(CRT.Rn*.52)**2;
function swimOkD(d,x,y){if(!swimOk(x,y,d.sp,d.bsz||1))return false;if(!CRT)return true;if(d.isl)return inLagoon(x,y);return!inLagoon(x,y)||inLagoon(d.x,d.y)&&Math.hypot(x-CRT.x,y-CRT.y)>Math.hypot(d.x-CRT.x,d.y-CRT.y)}
const nudge=(e,dx,dy)=>e.sp.fly||e.own&&ridden(e)?0:/* (one that's ridden goes where its rider goes: rideBump) */e.sp.aq?swimStep(e,dx,dy):move(e,dx,dy);
function shoreSpot(x,y){for(let rr=0;rr<=4.5;rr+=.5)for(let a=0;a<16;a++){const px=x+Math.cos(a/16*TAU)*rr,py=y+Math.sin(a/16*TAU)*rr;if(canStand(px,py,.25))return[px,py]}return null}
/* big grazers (open:1) need room: plains with few trees, and open ground all round, so they never get boxed in */
function treesNear(x,y,r){let n=0;for(let j=Math.floor(y-r);j<=Math.floor(y+r);j++)for(let i=Math.floor(x-r);i<=Math.floor(x+r);i++){if(i<0||j<0||i>=N||j>=N)continue;const L=pg[j*N+i];
 if(L)for(const p of L)if((p.k==='tree'||p.k==='palm')&&p.hp>0&&Math.hypot(p.x-x,p.y-y)<r)n++}return n}
function roomy(x,y,R){for(let a=0;a<12;a++){const c=Math.cos(a/12*TAU),s=Math.sin(a/12*TAU);if(!canStand(x+c*R,y+s*R,.4)||!canStand(x+c*R*.5,y+s*R*.5,.4))return false}return true}
const openOk=(x,y,r=4,R=3)=>tile(Math.floor(x),Math.floor(y))===2&&treesNear(x,y,r)<=2&&roomy(x,y,R);
/* the T-rex keeps out of the frozen island: it's deadly enough there with the cold. The frozen island's zone is the
   land and sea nearer to it (or one of its islets) than to any other island, measured against each island's size */
/* kept out of the frozen island: the T-rex (the cold is deadly enough) and raptors (the imperobator is the cold's raptor) */
const NOCOLD={rex:1,raptor:1};
function frozenZone(x,y){let bq=-1,bd=1e9;for(let q=0;q<ISL.length;q++){const s=ISL[q],dd=Math.hypot(x-s.x*N,y-s.y*N)/(s.r*N);if(dd<bd){bd=dd;bq=q}}return bq>=0&&ISL[bq].th===1}
/* the game's clock in days, always rising (for the rex and spinosaurus return timers) */
function gameDays(){return dayN+clk/CYCLE}
/* land creatures never spawn up on the cliffs (plateau tops or their ramps); they can still walk up later */
const lowlandSpecies=new Set(Object.keys(LOWLAND).map(k=>SP[k]));
const canSpawn=(s,x,y,first,scale=1)=>(s===SP.rex||s===SP.raptor)&&frozenZone(x,y)?false:/* Apex Island's land animals are its own (29-apex-island) */!ISLSP&&!s.fly&&!s.aq&&crtZone(x,y)?false:s.fly?true:s.aq?OCN[Math.floor(y)*N+Math.floor(x)]&&swimOk(x,y,s,scale)&&(ISLSP?inLagoon(x,y):!inLagoon(x,y)):!(PHG&&cliffH(x,y)>(lowlandSpecies.has(s)?0:6))&&canStand(x,y,s.r)&&(!s.open||openOk(x,y))&&(!first||ISLSP||!s.bio||s.bio.includes(tile(Math.floor(x),Math.floor(y))));
/* ---------- babies ----------
   Some parasaurolophus, triceratops and stegosaurus herds have young. A baby is the same species with d.baby set, an
   age (0 newborn .. 1 grown) and its mother (d.mom). It gets its own copy of the species numbers (d.sp), scaled to its
   size and refreshed as it grows, so hunting, carcasses and herds all work as for adults. It is drawn with the baby
   model (big head, short legs, nubs for horns, pale) until it is a youngster, then the youngster model, then the adult
   one, scaled by d.bsz. It grows up over about three days, and then it is simply another adult in the herd */
const BABY={para:{n:[1,3],ch:.55},trike:{n:[1,2],ch:.45},stego:{n:[1,2],ch:.45},aurochs:{n:[1,2],ch:.45},pachyrhino:{n:[1,2],ch:.5},bronto:{n:[1,1],ch:.5},mammoth:{n:[1,1],ch:.55}},GROW=3*CYCLE;
/* predators that will take a baby they can't take grown */
const BABYEAT={raptor:1,rex:1,spino:1};
const babyZ=a=>.38+.62*a;
function babySet(d){const S=SP[d.k],z=d.k==='quetz'?qyBig(d.age):babyZ(d.age),z2=z*z,h0=d.sp.hp;
 d.sp=Object.assign({},S,{baby:1,hp:Math.max(3,Math.round(S.hp*z2*1.2)),r:Math.max(.22,S.r*z),meat:Math.max(1,Math.round(S.meat*z2)),dmg:0,aggro:0,reach:S.reach*z,
  sh:S.sh*z,hz:S.hz*z,kb:Math.min(.6,S.kb*1.8+.1*(1-z)),cyc:S.cyc*z,rcyc:S.rcyc*z,wsp:S.wsp*(.8+.2*z),spd:S.spd*(.85+.15*z),tr:S.tr*1.3});
 d.r=d.sp.r;d.bsz=z;d.mdk=d.age<.4?d.k+'_b':d.age<.8?d.k+'_y':d.k;if(h0&&h0!==d.sp.hp)d.hp=Math.max(1,d.hp*d.sp.hp/h0)}
function growUp(d){const S=SP[d.k],f=d.hp/d.sp.hp;d.baby=false;d.sp=S;d.r=S.r;d.hp=Math.max(1,Math.round(S.hp*f));d.bsz=1;d.mdk=null;d.mom=null}
/* a newborn or young one beside its mother */
function addBaby(m,age){const a=R()*TAU,off=m.r+.6;let x=m.x+Math.cos(a)*off,y=m.y+Math.sin(a)*off;if(!canStand(x,y,.25)||(LOWLAND[m.k]&&cliffH(x,y)>0)){x=m.x;y=m.y}
 /* a fresh creature (not a copy of the mother: the renderer keeps its own notes on each one) */
 const b={k:m.k,sp:SP[m.k],x,y,r:m.r,hp:0,g:m.g,dino:1,st:'wander',tx:x,ty:y,wt:R()*3,wp:R(),it:R()*5,ang:m.ang+(R()-.5),wind:0,bite:0,cd:0,hurt:0,mad:0,scared:0,spk:0,dying:0,
  side:R()<.5?-1:1,ph:R()*9,hun:0,goal:null,tgt:null,gt:0,guard:0,prov:0,calm:0,gu:0,th:R()*.5,ft:0,vx:0,vy:0,baby:true,age,mom:m};
 babySet(b);if(spireGap(b,fpOf(b),x,y,b.ang)<0){b.x=b.tx=m.x;b.y=b.ty=m.y;b.ang=m.ang}
 b.hp=b.sp.hp;dinos.push(b);return b}
function babyTick(d,dt){if(d.tame)return;/* (yours grows as it's fed: petTick) */d.age+=dt/GROW;if((d.gt2=(d.gt2||0)-dt)<=0){d.gt2=3;if(d.age>=1)return growUp(d);babySet(d)}
 /* a baby never fights: anything that would make it turn on something makes it run instead */
 if(d.mad>0){d.mad=0;if(d.goal!=='flee')setG(d,'flee',null,2.5)}if(d.goal==='fight'||d.goal==='bunch')setG(d,'flee',d.tgt,2.5);d.prov=0;d.ram=null;
 if(!live(d.mom)){d.mom=null;for(const o of dinos)if(o!==d&&o.g===d.g&&live(o)&&!o.baby){d.mom=o;break}}}
/* ---------- nests and eggs ----------
   Some parasaurolophus, triceratops and stegosaurus herds keep a nest: a clutch of eggs with the mother standing guard
   (the herd stays round it). The eggs hatch, after a while, into babies that follow her. Hungry compys and raptors raid
   a nest she has left; you can take eggs too, if you dare */
const NEST={compy:{n:[2,3],ch:.4},archelon:{n:[5,8],ch:0},para:{n:[3,5],ch:.3},trike:{n:[2,4],ch:.28},stego:{n:[2,4],ch:.28},pachyrhino:{n:[2,3],ch:.3}},HATCH=[.2*CYCLE,.7*CYCLE],NSZ={compy:.55,para:.9,trike:1,stego:1.05,pachyrhino:.95,archelon:1.25};
let nests=[];
/* ---------- tame compys: hatched from a wild compy egg in your nest box. Tougher than
   wild ones and they heal; nothing of yours hurts them; they never wander off the map; and one that dies is gone for
   good. Each has a name and either follows you or stays home at its nest box ---------- */
/* in a nest box: half a day for a compy, a whole day for the big ones */
const TAME_HP=14,HATCH_T=.5*CYCLE,hatchT=k=>MOUNT[k]?2*HATCH_T:HATCH_T;
/* ---------- how many ----------
   PET_MAX of each kind on each land (06 landOf), its eggs that are warming there counted; the big ones are each player's
   own, compys are everyone's. A nest box warms up to BOX_MAX eggs of one kind (p.its: seconds left for each, soonest first;
   p.inc how many, p.it the soonest, p.ik the kind, none for compys, p.own whose) */
const PET_MAX=4,BOX_MAX=4,KINDS={compy:['compy','Compys'],para:['parasaur','Parasaurs'],trike:['triceratops','Triceratops'],pachyrhino:['pachyrhino','Pachyrhinos'],mammoth:['mammoth','Mammoths'],quetz:['quetzalcoatlus','Quetzalcoatlus']};
const eggKind=e=>EGGK[e]||'compy',kindEgg=k=>MOUNT[k]?.egg||'cmpegg',isPetEgg=e=>e==='cmpegg'||!!EGGK[e],boxKind=p=>p.ik||'compy';
/* each pet's own number, saved with it (which one a player rides: P.mtid) */
let pidN=0;const petId=()=>Date.now()%1e8*10+(++pidN%10);
const petsHere=(k,at,pid=NPID)=>k==='quetz'?qzCount(pid):dinos.filter(d=>d.tame&&live(d)&&d.k===k&&(!d.own||d.own===pid)&&sameLand(at,d)).length;
function petCount(k,at,pid=NPID){if(k==='quetz')return qzCount(pid);let n=petsHere(k,at,pid);for(const b of NBOXES)if(b.k==='nbox'&&b.inc&&boxKind(b)===k&&(!b.own||b.own===pid)&&sameLand(at,b))n+=b.inc;return n}
const petRoom=(k,at,pid)=>Math.max(0,petMax(k)-petCount(k,at,pid)),petTally=(k,at,pid)=>`${KINDS[k][1]} ${petCount(k,at,pid)}/${petMax(k)}`;
const pets=()=>dinos.filter(d=>d.tame&&!d.dead&&!d.dying),tames=()=>pets().filter(d=>d.k==='compy');
const tameSp=()=>Object.assign({},SP.compy,{hp:TAME_HP,dmg:3,aggro:0});
function tameName(){const used=new Set(tames().map(d=>d.nm));let i=1;while(used.has('Compy '+i))i++;return'Compy '+i}
function addTame(x,y,o={}){const s=tameSp(),g=++gid,e={k:'compy',sp:s,x,y,r:s.r,hp:o.hp??TAME_HP,g,dino:1,st:'wander',tx:x,ty:y,wt:R()*3,wp:R(),it:R()*5,ang:o.a??R()*TAU,wind:0,bite:0,cd:0,hurt:0,mad:0,scared:0,spk:0,dying:0,
  side:R()<.5?-1:1,ph:R()*9,hun:0,goal:null,tgt:null,gt:0,guard:0,prov:0,calm:0,gu:0,th:R()*.5,ft:0,vx:0,vy:0,tame:1,tid:o.tid||petId(),nm:o.nm||tameName(),mode:o.mode||'stay',hx:o.hx??x,hy:o.hy??y};
 dinos.push(e);return e}
/* ---------- your own big pets: hatched from a wild one's egg in your nest box. Each belongs to whoever
   put the egg in (d.own, their player id), and follows only them; while they're away it stays home. It grows up
   by itself, over GROW: no pet needs feeding. At home by its nest box nothing can hurt it; out with you, hunters can take it, for good ---------- */
const PARA_HOME=6;
/* the big pets: each its own egg. grow: how long to grow up. hp: its health, newborn and what it
   gains by growing up. sp: what's different from a wild one. Riding: walk and run speeds, sta: seconds of running,
   hit: a blow this hard throws you off, low: so does being left with less than this share of its health, wide: how much
   room you take up on it, up and fwd: where you sit. chg: it fights, and charges with you on it (35): how hard, and for one
   that shoves, how far it throws what it hits (tiles) and how long that's dazed; or call: it
   trumpets instead (37). r: how wide it is as a pet, to fit a Dino gate. egg: none for one that has calves. P.mnt says which you're on (its place in MKIND) */
const MOUNT={para:{egg:'paraegg',nm:'Parasaur',short:'parasaur',full:'parasaurolophus',grow:GROW,hp:[12,28],sp:{},walk:2.9,run:5,sta:45,hit:13,low:.35,wide:.42,up:19,fwd:.6},
 trike:{egg:'trikegg',nm:'Trike',short:'triceratops',full:'triceratops',grow:GROW,hp:[20,110],sp:{dmg:22,spd:3.7},walk:2.6,run:4.2,sta:75,hit:60,low:.2,wide:.6,up:27,fwd:-1,chg:{dmg:26}},
 pachyrhino:{egg:'prhegg',nm:'Pachyrhino',short:'pachyrhino',full:'pachyrhinosaurus',grow:GROW,hp:[22,118],sp:{dmg:13,spd:3.5},walk:2.5,run:4,sta:80,hit:60,low:.2,wide:.55,up:23.3,fwd:-.9,chg:{dmg:11,far:2.4,daze:3}},
 mammoth:{egg:null,nm:'Mammoth',short:'mammoth',full:'woolly mammoth',grow:GROW,hp:[40,150],sp:{dmg:24,spd:3.2},r:.85,walk:2.2,run:3.7,sta:90,hit:70,low:.15,wide:.65,up:36.6,fwd:-4,chg:{call:1}},
 /* (it flies: 38) */
 quetz:{egg:'qtzegg',nm:'Quetz',short:'quetzalcoatlus',full:'quetzalcoatlus',grow:GROW,hp:[20,60],sp:{carn:0,wsp:1.4,cyc:1.3,rcyc:1.3},r:.8,walk:1.7,run:1.7,sta:60,hit:40,low:.2,wide:.6,up:29,fwd:0}},
 MKIND=['','para','trike','pachyrhino','mammoth','quetz'],EGGK={paraegg:'para',trikegg:'trike',prhegg:'pachyrhino',qtzegg:'quetz'},horned=k=>!!(MOUNT[k]&&MOUNT[k].chg),/* the charge of the one you're on, or null */chgOf=()=>P.mnt&&mountCfg().chg||null;
/* the player (here in the world) a pet belongs to */
const pidOf=p=>p.remote?p.pid:NPID,ownerP=d=>(PL.length?PL:[P]).find(p=>pidOf(p)===d.own)||null;
const bigOf=(pid,k)=>(dinos||[]).find(d=>d.own===pid&&d.k===k&&live(d))||null,paraOf=pid=>bigOf(pid,'para'),
 /* the one a player is on (p.mtid: which) */mountOf=p=>!p.mnt?null:p.mtid?(dinos||[]).find(d=>d.tid===p.mtid&&d.k===MKIND[+p.mnt]&&live(d))||null:bigOf(pidOf(p),MKIND[+p.mnt]),mountCfg=()=>MOUNT[MKIND[+P.mnt]]||MOUNT.para;
/* its size and numbers for its age: tougher than a wild one */
function paraSet(d){const C=MOUNT[d.k],f=d.sp&&d.sp.hp?d.hp/d.sp.hp:1;if(d.baby)babySet(d);else{d.r=SP[d.k].r;d.bsz=1;d.mdk=d.sad?d.k+'_s':null}
 d.sp=Object.assign({},d.baby?d.sp:SP[d.k],d.baby?null:C.sp,{hp:Math.round(C.hp[0]+C.hp[1]*(d.baby?d.age:1))});if(C.r)d.r=d.sp.r=Math.min(d.r,C.r);if(d.k==='quetz'&&d.baby)qySet(d);d.hp=Math.max(1,f*d.sp.hp)}
function addBig(k,x,y,own,o={}){const used=new Set(pets().map(d=>d.nm)),nm=MOUNT[k].nm;let i=2,n=nm;while(used.has(n))n=nm+' '+i++;const d=addTame(x,y,{nm:n,...o});Object.assign(d,{k,own,sp:SP[k],baby:true,age:0});paraSet(d);d.hp=d.sp.hp;return d}
const addPara=(x,y,own,o)=>addBig('para',x,y,own,o);
/* one pet comes along at a time, big or small: tell one to follow and the other goes home (or waits, with no home). d.fo: who
   a compy follows */
function petAlone(d,pid=NPID){const me=d.own||pid;for(const o of dinos)if(o!==d&&o.tame&&live(o)&&o.mode==='follow'&&(o.own||o.fo||me)===me&&sameLand(o,d)){petDo(o,{md:'stay'},me);if(!netMirr())ownTell(o,o.mode==='stay'?`${o.nm} is going home`:`${o.nm} will wait here`)}}
/* safe at home: beside its nest box or in its pen, and not following you (or its owner's away) */
function paraHome(d){if(d.mode==='follow'&&ownerP(d)&&sameLand(d,ownerP(d)))return false;const b=tameBox(d);return!!b&&!b.spot&&near2(b,d)<PARA_HOME||inPen(d)}
/* tell its owner, wherever they're playing from */
function ownTell(d,s){const w=d.own||d.fo,p=w?(PL.length?PL:[P]).find(p=>pidOf(p)===w)||(d.own?null:P):P;if(!p)return;if(!p.remote)toast(s);else NET.conns.find(w=>w.rp===p)?.send({t:'tell',s})}
/* growing, a step at a time (or all at once, for a night slept through) */
let folT=0;function petTick(dt){layTick(dt);/* (36) *//* (more than one coming along, from before: the big one, or the first) */if((folT-=dt)<=0){folT=2;if(PL.length<2){const F=pets().filter(d=>d.mode==='follow'&&(!d.own||d.own===NPID));for(const d of F)if(d.mode==='follow'&&F.some(o=>o!==d&&o.mode==='follow'&&sameLand(o,d)))petAlone(F.find(o=>MOUNT[o.k]&&o.mode==='follow'&&sameLand(o,d))||d)}}
 for(const d of dinos)if(d.tame&&live(d)){petHeal(d,dt);if(!d.own||!d.baby)continue;d.age+=dt/MOUNT[d.k].grow;if(d.k==='quetz')d.age=Math.min(1,d.age);/* (grown once it has flown: 39) */
  if(d.age>=1&&d.k!=='quetz'){d.age=1;d.baby=false;paraSet(d);ownTell(d,`${d.nm} is fully grown!`)}
  else if((d.gt2=(d.gt2||0)-dt)<=0){d.gt2=3;paraSet(d)}}}
/* healing: once PET_CALM seconds have gone by with nothing hurting it, it mends by itself, all the way in PET_HEAL. In the
   thick of a fight it doesn't mend at all, so step away */
const PET_CALM=8,PET_HEAL=40;
function petHeal(d,dt){const m=d.k==='compy'?TAME_HP:d.sp.hp;if(d.hp<(d.hpL??d.hp)-.01)d.clT=0;else d.clT=(d.clT||0)+dt;
 if(d.clT>PET_CALM&&d.hp<m)d.hp=Math.min(m,d.hp+Math.min(dt,d.clT-PET_CALM)*m/PET_HEAL);d.hpL=d.hp}
/* what its owner asks of a pet (or anyone, of a compy): a name, and an order (d.mode): 'follow'; 'wait', stay
   here; or 'stay', go home to its nest box and stay there (with none, it waits where it is). The host does it (27 'pet') */
function petDo(d,o,pid){if(!live(d)||!d.tame||d.own&&d.own!==pid)return;
 if(typeof o.nm==='string'&&o.nm.trim())d.nm=o.nm.trim().slice(0,18);
 if(wingd(d)){if(o.sad&&!d.sad){d.sad=1;paraSet(d)}if(o.away&&!ridden(d)){d.qg='go';d.goT=0}if(o.bolt||o.hurt){d.qg='go';if(o.hurt)d.hurt=.12}return}/* (38: it takes no other orders) */
 if(o.free){if(!d.mir)petFree(d);return}/* (a friend's game waits to be told) */
 if(o.hm&&penHere(d)){d.hs=1;d.hx=d.x;d.hy=d.y;d.box=null;o={...o,md:'stay'}}
 if(o.md==='follow'){d.mode='follow';if(!d.own)d.fo=pid;petAlone(d,pid)}else if(o.md){const h=o.md==='stay'?petHome(d):null;if(h){d.mode='stay';if(!h.spot){d.hs=0;d.box=h;d.hx=h.x;d.hy=h.y}}else petWait(d);d.tx=d.x;d.ty=d.y;d.wt=0;d.rt=null;d.pnG=d.flw=0}
 if(o.feed&&!feedNo(d))d.fed=1;
 if(o.uns&&d.sad&&!ridden(d)){d.sad=0;paraSet(d)}
 if(o.sad&&MOUNT[d.k]&&!d.baby&&!d.sad){d.sad=1;paraSet(d)}
 /* hit while ridden: it takes the blow, but is never killed under you; badly hurt, it throws its rider and bolts */
 if(o.hurt>0){d.hp=Math.max(4,d.hp-Math.min(60,+o.hurt||0));d.hurt=.12;voxCd(d,'H',.9,30);burst(d.x,d.y,'#c8303a',6,18)}
 if(o.bolt){d.bolt=BOLT_T;d.bx=+o.fx||0;d.by=+o.fy||0;d.mode='follow'}}
/* stay here: on this spot, or anywhere in the pen it's in */
function petWait(d){d.mode='wait';d.pX=d.x;d.pY=d.y}
/* where a pet keeps to while it isn't following: the spot it was told to stay on, or its nest box */
function petSpot(d){if(d.mode!=='wait')return tameBox(d);if(!d.pA||d.pA.x!==d.pX||d.pA.y!==d.pY)d.pA={x:d.pX,y:d.pY};return d.pA}
/* the closed pen it's standing in (its tiles), or null */
function penHere(d){const k=Math.floor(d.y)*N+Math.floor(d.x);if(!d.phO||d.phK!==k){d.phO={x:d.x,y:d.y};d.phK=k}return penOf(d.phO)}
/* a pen can be its home, with no nest box: Set home while it's in one (d.hs; its spot is hx, hy). What the home button does
   now: 'set' in a pen that isn't its home, 'home' where it has one to go to, or null */
function homeBtn(d){if(wingd(d))return null;const L=penHere(d),b=tameBox(d);return L&&!(b&&L.has(Math.floor(b.y)*N+Math.floor(b.x)))?'set':petHome(d)?'home':null}
function petSetHome(d,nm){if(!penHere(d)){toast('Bring it into a closed pen first');return}petAsk(d,nm?{nm,hm:1}:{hm:1});nSnd('ui_select',.4);toast(`This pen is ${d.nm}'s home now`)}
const petHomeTap=d=>homeBtn(d)==='set'?petSetHome(d):petOrder(d,'stay');
/* its saddle off again, back in your pack */
function petUnsaddle(d){if(!d.sad||ridden(d))return;if(room('saddle')<1){packFull();return}if(netClaim('petUnsaddle',d))return;give('saddle',1);hbSync();updInv();claimDone('petUnsaddle',d)}
/* what you see once one of these has gone through: at once in your own game, on the host's word in a friend's (27 netReceipt), so
   nothing is spent or gained that the host turns down, and two of you at it can't undo each other */
function claimDone(op,p,items){
 if(op==='petSaddle'){petDo(p,{sad:1},NPID);nSnd('place_build',.4);toast(`${p.nm} is saddled and ready to ride`)}
 else if(op==='petUnsaddle'){petDo(p,{uns:1},NPID);nSnd('place_build',.4);if(state==='name'&&NM&&NM.p===p)nmModeUI()}
 else if(op==='petFeed'){petDo(p,{feed:1},NPID);nSnd('player_eating',.5);voxCd(p,'I',1,18);ftext(p.x,p.y,'Fed','#e8f0c8',p.sp.hz||18)}
 else if(op==='calfFeed'){nSnd('player_eating',.5);ftext(p.x,p.y,`${Math.min(CALF_N,(p.tru|0)+1)} of ${CALF_N}`,'#e8f0c8',p.sp.hz||18);if(p.mir){p.tru=(p.tru|0)+1;p.chw=CALF_CHEW}else calfFed(p,NPID)}
 else if(op==='boxTake')p.eggs=0;
 else if(op==='boxPut'){const e=Object.keys(items)[0],n=-items[e];boxAdd(p,eggKind(e),n,NPID);nSnd('move_items_inventory',.45);ftext(p.x,p.y,n>1?n+' eggs in':'Egg in','#fff3c8',8);toast(boxTally(p))}}
/* let go, for good: a wild one of its kind from now on, where it stands. Its saddle is left */
function petFree(d){if(ridden(d))return;if(d.k==='quetz'){if(d.baby)qyFree(d);return}if(d.sad)drops.push({drop:1,k:'saddle',x:d.x+.4,y:d.y+.3,b:0});const S=SP[d.k],w=svDino({k:d.k,x:d.x,y:d.y,a:d.ang,hp:S.hp,g:++gid,hun:.2,b:d.baby?1:0,age:d.age||1});
 if(w){w.hp=Math.max(1,w.sp.hp*Math.min(1,d.hp/d.sp.hp));dinos.push(w)}d.tame=0;d.dead=true;anyDead=true;logEv('set free '+d.k)}
function petAsk(d,o){petDo(d,o,NPID);if(d.mir&&NET.hc)NET.hc.send({t:'pet',event:netId(),i:d.nid,...o})}
/* where it would stay: its nest box, or if that's gone another one close by */
function petHome(d){let b=tameBox(d),bd=14;if(!b)for(const p of NBOXES){const q=near2(p,d);if(q<bd&&sameLand(d,p)){bd=q;b=p}}return b}
/* tapped: a saddle goes on if it needs one; otherwise its name and orders */
function petTap(d){if(d.own&&d.own!==NPID){faceTo(d);toast(`${d.nm} belongs to ${netName(d.own)}`);return}
 if(wantsSaddle(d)&&P.inv.saddle>0){faceTo(d);grab(()=>{if(!live(d)||d.sad||!(P.inv.saddle>0)||netClaim('petSaddle',d))return;P.inv.saddle--;hbSync();updInv();claimDone('petSaddle',d)},d);return}
 nameCompy(d)}
const petHint=d=>d.own&&d.own!==NPID?`${netName(d.own)}'s`:(d.mode==='follow'?'following you':d.mode==='wait'?'waiting here':'staying home')+(d.hp<d.sp.hp*.6?', hurt':wantsSaddle(d)?', needs a saddle':'');
/* standing by a pet of yours (or a compy), its orders are to hand: on a phone the Jump, Run and spare buttons turn into Wait,
   Follow and Go home, on a keyboard R and H, on a pad the right stick's button. Not on the move, nor in a fight. Returns the pet */
function petBy(){const t=P&&P.iT;return state==='play'&&t&&t.k==='pet'&&!placing&&!P.mnt&&P.stillT>.25&&live(t.d)&&(!t.d.own||t.d.own===NPID)&&!fightNow()?t.d:null}
function petOrder(d,m,nm){if(m==='stay'&&!petHome(d)){toast('It has no home to go to');return}
 petAsk(d,nm?{nm,md:m}:{md:m});nSnd('ui_select',.4);toast(d.nm+(m==='follow'?' will follow you':m==='wait'?' will wait here':near2(d,petSpot(d)||d)<PARA_HOME?' will stay home':' is going home'))}
const petFlip=d=>wingd(d)?qzAway(d):petOrder(d,d.mode==='follow'?'wait':'follow');
/* the keys for them, for the prompt */
function petKeys(d){if(d.own&&d.own!==NPID)return'';const pad=inMode==='pad';if(wingd(d))return(pad?'R3':'R')+': send away'+(pad?'':' · T: info');const hb=homeBtn(d),home=hb==='set'||d.mode!=='stay'&&hb,hl=hb==='set'?'set home':'go home';return(pad?'R3':'R')+(d.mode==='follow'?': wait':': follow')+(home?pad?' · hold X: '+hl:' · H: '+hl:'')+(pad?home?'':' · hold X: info':' · T: info')}
/* how it's getting on, for the naming panel */
function paraState(d){if(!d.baby)return'Fully grown.';const n=(1-d.age)*MOUNT[d.k].grow/CYCLE;if(d.k==='quetz')return n>0?`${QYN[qyStage(d)]}. Flies in ${n<1?'less than a day':`about ${Math.round(n)} day${Math.round(n)>1?'s':''}`}.`:`Ready to fly. ${qyNo(d)||'Any moment now'}.`;
 return(n<1?'Grown in less than a day':`Grown in about ${Math.round(n)} day${Math.round(n)>1?'s':''}`)+'.'}
/* ---------- riding it ----------
   Saddled and grown, you get on (P.mnt) and it goes as you do: a parasaurolophus's run beats anything on the ground, for MOUNT's sta
   seconds on a full stamina bar (yours: there's only the one). No fighting, climbing, jumping or deep water from its back. A hard
   hit, or one too many, throws you off and it bolts. Your own game moves you; every game puts the animal under its
   rider (rideTick), and the host leaves it alone meanwhile */
const BOLT_T=5,RIDEK=new Set(['wp','mv','run','trot','it','st','hurt']);
let MEP=null;const meP=()=>P.remote?MEP:P;
const wantsSaddle=d=>!!MOUNT[d.k]&&!!d.own&&!d.baby&&!d.sad,canRide=d=>!!MOUNT[d.k]&&d.own===NPID&&!d.baby&&!!d.sad&&live(d)&&!(d.bolt>0);
/* its rider, or null */
function ridden(d){if(!d.own||d.baby||!live(d))return null;const p=d.own===NPID?meP():netOthers().find(p=>p.pid===d.own);return p&&p.mnt&&MKIND[+p.mnt]===d.k&&(p.mtid?p.mtid===d.tid:bigOf(d.own,d.k)===d)&&p.alive?p:null}
/* Test World: a grown one of yours, saddled and well, on clear ground beside you (the one you have, if you have one).
   Returns it, or null where there's no room for it */
function paraTest(k='para'){if(!P?.testWorld||!P.alive)return null;if(k==='quetz')return qzTest();if(k.startsWith('quetz'))return qyTest(+k[5]);if(P.mnt)return mountOf(P);let d=bigOf(NPID,k);let at=null;const l=cliffH(P.x,P.y);
 for(const q of[1.25,1.45,2.2,3,4,5.5,7]){for(let i=0;i<16&&!at;i++){const a=P.ang+(i%2?1:-1)*Math.ceil(i/2)*PI/8,x=P.x+Math.cos(a)*q,y=P.y+Math.sin(a)*q;if(land(x,y)&&canStand(x,y,SP[k].r)&&pStand(x,y,l)&&cliffH(x,y)===l&&clearLine(P.x,P.y,x,y,.3,false))at=[x,y]}if(at)break}
 if(!at)return null;if(!d)d=addBig(k,at[0],at[1],NPID,{mode:'follow'});
 Object.assign(d,{x:at[0],y:at[1],baby:false,age:1,sad:1,mode:'follow',bolt:0,scared:0,rt:null,pr:null,path:null,ang:Math.atan2(P.y-at[1],P.x-at[0])+PI/2});paraSet(d);d.hp=d.sp.hp;petAlone(d);P.sta=restCap();P.ex=false;return d}
function mountUp(d){if(!canRide(d)||P.mnt||P.swim||P.inTar||P.riding||P.climb||P.fall)return;const x=P.x,y=P.y;P.mnt=MKIND.indexOf(d.k);P.mtid=d.tid;P.x=d.x;P.y=d.y;
 if(!pStand(d.x,d.y)){P.mnt=0;P.x=x;P.y=y;toast('Not enough room to get on here');return}
 P.sit=null;P.jz=0;P.ang=d.ang;P.cd=.35;P.tool=null;P.chg=0;endPlace();if(d.k==='quetz')P.fly=0;else petAsk(d,{md:'follow'});hopOn(d.k);voxCd(d,'C',2,22)}
/* off to one side, wherever there's room */
function dismount(){const a=P.ang;hopOff(MKIND[P.mnt]);P.mnt=0;P.chg=0;P.cd=.35;P.holdLock=1;setRun(false);
 for(const q of[1.05,.8,1.4])for(const k of[.5,-.5,.75,-.75,.25,-.25,1,0]){const x=P.x+Math.cos(a+k*PI)*q,y=P.y+Math.sin(a+k*PI)*q;if(land(x,y)&&pStand(x,y,cliffH(P.x,P.y))&&clearLine(P.x,P.y,x,y,.2,false)){P.x=x;P.y=y;return}}}
/* off the hard way: from fx,fy, hurt for n */
function throwOff(fx,fy,n){const d=mountOf(P),ax=P.x-fx,ay=P.y-fy,q=Math.hypot(ax,ay)||1;hopOff(null,1);P.mnt=0;P.chg=0;setRun(false);P.kbx=ax/q*1.3-ay/q*.8;P.kby=ay/q*1.3+ax/q*.8;P.kbt=.22;P.stun=.7;P.iv=1;P.hurt=.3;shake=Math.max(shake,.5);
 nSnd('player_rammed',.7);ftext(P.x,P.y,'Thrown off!','#ffe08a',30);if(d)petAsk(d,{bolt:1,fx,fy});if(n>0)hurtP(n,'thrown')}
/* something bites at you up there: your mount takes it */
function rideHit(o){const d=mountOf(P),C=mountCfg();if(!d){P.mnt=0;return}const n=o.sp.dmg||8,left=d.hp-n;P.iv=.5;muHit(o);shake=Math.max(shake,.3);flash=Math.max(flash,.3);rumble(.4,.3,150);petAsk(d,{hurt:n,fx:o.x,fy:o.y});
 if(n>=C.hit||left<d.sp.hp*C.low)throwOff(o.x,o.y,6)}
/* there's one stamina bar, yours, on foot or riding (Tavis). Running on a mount uses it up at the mount's own rate: how many seconds
   a full one lasts (MOUNT sta), against RUN_STA on your own feet */
const RUN_STA=12,staDrain=()=>100/(P.mnt?mountCfg().sta:RUN_STA);
/* every ridden one goes under its rider: yours here, a friend's where they're drawn */
function rideAt(d,p){d.x=p.remote?p._x??p.x:p.x;d.y=p.remote?p._y??p.y:p.y;d.ang=p.remote?p._ang??p.ang:p.ang}
/* how far one full step carries it, in tiles, and which run of frames shows it: walking, trotting (a grown parasaurolophus
   at a speed between the two; for your triceratops 'trot' is its gallop) or running */
const strideOf=d=>d.trot?d.sp.tcyc||d.sp.rcyc:d.run?d.sp.rcyc:d.sp.cyc,gaitF=(d,F)=>d.trot?F.trot||0:d.run?F.run:0;
/* whatever it was in the middle of when you got on (a honk at a bite, a mouthful, a bite of its own) is dropped: its own
   clock (updDino) is stopped while you ride, and a pose left on would hold for good, the legs sliding along */
/* (on a mammoth, Use's trumpet lifts its trunk for as long as P.chg lasts) */
const RIDE_DROP=['call','frz','tw','wind','bite','bru','rec','toss','eatT','eW','pivT'];
function rideTick(dt){if(!P)return;qyMine();for(const p of PL.length?PL:[P])p.rm=null;if(!P.remote)P.wht=held()==='grain'?1:0;if(!P.remote)MEP=P;if(P.mnt&&P.alive){const m=mountOf(P);if(!m||m.baby){if((P.mntX=(P.mntX||0)+dt)>1){P.mnt=0;P.mntX=0}}else P.mntX=0}
 for(const d of dinos){const p=ridden(d);if(!p)continue;if(d.k==='quetz'){qzRide(d,p,dt);continue}for(const k of RIDE_DROP)if(d[k]>0&&!(p.chg>0&&(k==='bite'||k==='bru'||k==='call')))d[k]=0;d.dg=d.ram=null;const x=d.x,y=d.y;rideAt(d,p);p.rm=d;if(dt>0){d.vx=Math.max(-5,Math.min(5,(d.x-x)/dt));d.vy=Math.max(-5,Math.min(5,(d.y-y)/dt))}/* (so the others see it coming and go round: 33) */const q=Math.hypot(d.x-x,d.y-y),v=dt>0?q/dt:0;d.mv=!!p.mv&&v>.3;
  if(horned(d.k)){d.run=d.mv&&v>(d.run?1.1:1.4);d.trot=d.mv&&v>(d.trot?2.9:3.2)}else{d.run=d.mv&&!!p.run;d.trot=d.mv&&!d.run&&v>(d.trot?1.35:1.6)}if(p.chg>0&&MOUNT[d.k].chg?.call)d.call=p.chg;else if(p.chg>0){d.bite=.18;d.bru=.3}/* (charging: head down) */d.st='wander';d.goal=d.tgt=null;d.tx=d.x;d.ty=d.y;d.ta=d.ang;if(!(d.hurt<=0))d.hurt-=dt;
  if(d.mv){const w=d.wp;d.wp+=Math.min(q,.6)/strideOf(d);if(Math.floor(w*2)!==Math.floor(d.wp*2))step(d)}else d.it+=dt;rideTrees(d)}}
/* you, riding, against the other animals: they and your mount keep out of each other, and since your mount is wherever you are, it's
   you that gives way, more the smaller it is beside them (separate and crdApart, 33, move them). Bodies, nose to tail; a hunter
   that's after you may come right up to its side. One step at a time, never a jump. Ones standing about in your way move over */
function rideBump(dt){if(!(dt>0))return;
 /* a hunter after a rider stops at the mount's hide, and is walked back by it (the host's job, for everyone's mounts) */
 if(!netMirr())for(const m of dinos){if(!m.own||m.dying||!ridden(m)||m.alt>4)continue;const B=crdB(m),c=Math.cos(m.ang),s=Math.sin(m.ang);
  for(const a of dinos){if(a.st!=='chase'||a===m||a.tame||a.dying||a.sp.fly||a.sp.aq||a.r<.3||Math.abs(a.x-m.x)>5||Math.abs(a.y-m.y)>5||lvlGap(a,m))continue;const ov=B.w+a.r*.85-crdPt(a.x,a.y,m.x,m.y,c,s,B);if(!(ov>0))continue;const nx=a.x-CQ[0],ny=a.y-CQ[1],l=Math.hypot(nx,ny);if(l<1e-3)continue;const k=Math.min(ov,6*dt)/l;nudge(a,nx*k,ny*k)}}
 const M=P.mnt&&!P.fly&&P.alive&&dt>0?mountOf(P):null;if(!M)return;rideAt(M,P);let px=0,py=0;const c=Math.cos(P.ang),s=Math.sin(P.ang),mm=M.r*M.r;
 for(const a of dinos){if(a===M||a.dead||a.dying||a.sp.fly||a.sp.aq||a.pool||a.r<.3)continue;const dx=P.x-a.x,dy=P.y-a.y,q=Math.hypot(dx,dy);if(q>6||lvlGap(a,P))continue;
  if(P.mv&&a.wOn&&!(a.wv>.1)&&!a.path&&a.r<M.r*1.3&&q<M.r+a.r+2.2&&-(dx*c+dy*s)>q*.6){a.cMv=1;a.cMx=c;a.cMy=s;a.cMo=M}
  const w=a.r*a.r/(a.r*a.r+mm);let ov=(a.r+M.r)*.92-q,nx=q>1e-3?dx/q:-c,ny=q>1e-3?dy/q:-s;if(a.st!=='chase'){const g=-crdBetween(M,a);if(g>ov){const l=Math.hypot(CN[0],CN[1]);ov=g;if(l>1e-3){nx=nx*.35+CN[0]/l;ny=ny*.35+CN[1]/l;const k=Math.hypot(nx,ny)||1;nx/=k;ny/=k}}}
  if(ov>0){px+=nx*ov*w;py+=ny*ov*w}}
 const l=Math.hypot(px,py);if(l>1e-4){const k=Math.min(1,4*dt/l);move(P,px*k,py*k);rideAt(M,P)}}
/* the trees it pushes through bend out of its way (08 move does this for the rest); on every screen in co-op */
function rideTrees(d){for(const p of near2p(d.x,d.y,d.r+1))if(p.k==='tree'&&p.ts!=='anc'||p.k==='palm'){const s=solidR(p);if(!s)continue;const[x,y]=cpt(p,d.x,d.y);if(Math.hypot(d.x-x,d.y-y)<(s+d.r)*.85){bendTree(p,d);if(d.mv&&Math.hypot(d.x-P.x,d.y-P.y)<24)folSnd(d,1)}}}
/* where you sit: how high above the ground its saddle is as it moves, and how far forward */
function seatOf(d){const C=MOUNT[d.k]||MOUNT.para,q=((d.wp%1)+1)%1,b=Math.cos(q*4*PI),wet=land(d.x,d.y)?0:Math.min(1,Math.max(0,-SDw(d.x,d.y))/1.2),md=MD[d.k],w=wet*(md&&md.h?md.h*.32:8*HU);
 if(horned(d.k))return[C.up+(d.mv?d.trot?-.4+1.5*b:d.run?-.8+1.3*b:.65*b:0)-w,C.fwd];
 return[C.up+(d.mv?d.run?1.1+b:b*(d.trot?.85:.5):0)-w,d.run&&d.mv?.2:C.fwd]}
const SEAT_UP=19;
/* ---------- pets stay on their land ----------
   No pet crosses the sea: it lives on the land it hatched on (LAND, 06). Leave by raft and one that was following goes home
   to its nest box, or with none waits where you left it; it's following again once you're back on its land. p: who it follows.
   Returns the place it keeps to meanwhile, or null while you're there */
function petLeft(d,p){if(!p||!p.alive||sameLand(d,p)){d.lfA=null;d.lfS=1;return null}const b=tameBox(d);
 if(!d.lfA||b&&d.lfA!==b){const first=!d.lfA;d.lfA=b||{x:d.x,y:d.y};d.wt=0;d.rt=null;d.pnG=0;d.tx=d.x;d.ty=d.y;if(first&&d.lfS&&!netMirr())ownTell(d,`${d.nm} can't cross the sea. ${b?'It is going home':'It will wait here'}`);d.lfS=0}return d.lfA}
/* left behind for good: far off, or well off and for a while getting no nearer (no way round, or a gap too narrow for it).
   Only out of sight (drF: the last frame it was drawn in); then it turns up behind you, on your level */
const LOST_T=12;
function petLost(d,dt,dist){if(d.drF>=frameNo-2||dist<8){d.lsT=0;d.lsD=dist;return false}if(!(dist>d.lsD-1)){d.lsD=dist;d.lsT=0}d.lsT=(d.lsT||0)+dt;return dist>30||d.lsT>LOST_T}
function petCatch(d,L){const a0=P.ang+PI+(R()-.5);for(const k of[0,.8,-.8,1.6,-1.6])for(const q of L){const x=P.x+Math.cos(a0+k)*q,y=P.y+Math.sin(a0+k)*q;if(canStand(x,y,Math.max(.25,d.r))&&Math.abs(cliffH(x,y)-cliffH(P.x,P.y))<8&&sameLand(d,{x,y})&&spireGap(d,fpOf(d),x,y,d.ang)>=0&&bodyClr(d,x,y,d.ang)>=0&&!wallOff({x:P.x,y:P.y},{x,y})){d.x=x;d.y=y;d.rt=null;d.lsT=0;return}}}
/* on another level of the cliffs from p */
const petOff=(d,p)=>!!PHG&&!p.climb&&!p.perch&&!p.fall&&land(p.x,p.y)&&Math.abs(cliffH(d.x,d.y)-cliffH(p.x,p.y))>CTH*.5;
/* its home on another level too */
const homeOff=(d,h)=>!!PHG&&Math.abs(cliffH(d.x,d.y)-cliffH(h.x,h.y))>CTH*.5;
/* its way to you there (or to x,y): a heading, or null where there's no more it can do */
function petClimb(d,x=P.x,y=P.y){const w=routeTo(d,x,y,true,true),e=d.rt&&d.rt[d.rt.length-1];return!d.rt||!d.rtOk&&Math.hypot(e[0]-d.x,e[1]-d.y)<.8?null:w}
/* how far off you get before it comes along (a young one sooner) */
const FOLLOW_AT=4,FOLLOW_BABY=2.8;
/* following: at your side, on the far side of you from any hunter; at home: grazing round its box */
function paraMove(d,dt,pl,dist,dx,dy){const s=d.sp,me=ownerP(d);d.goal=d.tgt=null;
 if(d.bolt>0){d.bolt-=dt;let a=Math.atan2(d.y-d.by,d.x-d.bx);for(const k of[0,.6,-.6,1.2,-1.2,1.8,-1.8])if(canStand(d.x+Math.cos(a+k)*1.6,d.y+Math.sin(a+k)*1.6,.35)){a+=k;break}d.st='flee';return[Math.cos(a),Math.sin(a),s.spd*1.25,null]}
 if((d.wcT=(d.wcT||0)-dt)<=0){d.wcT=.5;let b=null,bq=10;for(const o of dinos){if(!PCHASE[o.k]||!live(o)||o.tame||o.baby||o.sp.fly||o.sp.aq||o.goal==='feed'||lvlGap(o,d))continue;const q=near2(o,d);if(q<bq){bq=q;b=o}}
  if(b&&!d.wrO&&!paraHome(d))voxCd(d,'A',14,34);d.wrO=b}
 if(d.mode==='stay'&&!tameBox(d))petWait(d);/* its nest box is gone: it stays where it is */
 if(horned(d.k)&&!d.baby){const g=trikeGuard(d,dt,me);if(g)return g}/* (35-trike.js) */
 const left=d.mode==='follow'?petLeft(d,me):null,box=left||petSpot(d),wait=d.mode==='wait'||!!left&&left!==tameBox(d),HR=wait?2.5:PARA_HOME,go=d.mode==='follow'&&me&&me.alive&&!left,home=box||{x:d.hx,y:d.hy},lost=!(d.drF>=frameNo-2);
 let ax,ay,run,near;
 if(go){if(petLost(d,dt,dist))petCatch(d,[3,2.4,3.8]);
  const h=d.wrO&&live(d.wrO)?d.wrO:null,R0=1.3+d.r;let a;
  /* you have some room to move about before it follows: it stands and watches you go, then sets off gently, quicker the
     further off you are, and stops as it reaches you on the side it came from. With a hunter near it keeps close at once */
  /* you're up on another level: the way round, by the ramps, however near you look. No way up there: as close as it can get */
  if(petOff(d,P)){d.flw=1;const w=petClimb(d);if(!w){d.fvl=0;d.st='wander';return[0,0,0,Math.atan2(dy,dx)]}d.fvl=Math.max(2.4,Math.min(s.spd,dist*.7));d.st=d.fvl>3?'chase':'wander';return[w[0],w[1],d.fvl,null]}
  if(!h){if(dist<R0+.35)d.flw=0;else if(dist>(d.baby?FOLLOW_BABY:FOLLOW_AT))d.flw=1;
   if(!d.flw){d.fvl=0;d.st='wander';return[0,0,0,P.mv&&dist>2.6?Math.atan2(dy,dx):null]}
   const v=Math.max(.9,Math.min(s.spd*1.12,.7+(dist-R0)*.9));d.fvl=(d.fvl||0)+(v-(d.fvl||0))*Math.min(1,dt*2.5);d.st=d.fvl>3?'chase':'wander';const w=routeTo(d,P.x,P.y);return[w[0],w[1],Math.max(.4,d.fvl),null]}
  d.flw=1;d.fvl=s.spd;a=Math.atan2(P.y-h.y,P.x-h.x);ax=P.x+Math.cos(a)*R0;ay=P.y+Math.sin(a)*R0;run=true;near=.6}
  else{const hq=near2(home,d),pen=box&&penOf(box);if(hq<=30&&!(pen&&inPen(d))&&homeOff(d,home)){const w=petClimb(d,home.x,home.y);if(w){d.st='wander';d.tx=home.x;d.ty=home.y;return[w[0],w[1],Math.min(s.spd,2.6),null]}}if(pen){if(inPen(d))return penMove(d,dt,pen);penHome(d,pen,box)}if(hq>30&&lost&&nearPD(d.x,d.y)>30&&nearPD(home.x,home.y)>30&&canStand(home.x+1,home.y,.3)){d.x=home.x+1;d.y=home.y}
  if((d.wt-=dt)<=0||d.tx==null){d.wt=8+R()*14;const a=R()*TAU,r=wait?R()*1.4:1.2+d.r+R()*2;d.tx=home.x+Math.cos(a)*r;d.ty=home.y+Math.sin(a)*r;if(!canStand(d.tx,d.ty,Math.max(.25,d.r)))d.tx=d.x,d.ty=d.y}
  if(!pen&&hq>HR&&near2({x:d.tx,y:d.ty},home)>HR){d.tx=home.x;d.ty=home.y}ax=d.tx;ay=d.ty;run=hq>HR+2;near=hq>HR?1.2:.4}
 const ex=ax-d.x,ey=ay-d.y,q=Math.hypot(ex,ey);
 if(q<near){d.st='wander';return[0,0,0,go&&dist<6&&P.mv?Math.atan2(dy,dx):null]}
 d.st=run?'chase':'wander';const w=routeTo(d,ax,ay);return[w[0],w[1],run?s.spd*1.12:Math.min(s.wsp*(go?2.6:1),.5+q*1.3),null]}
/* which egg a nest gives you: one to raise, as many as you have room for on that land (one, with no room, to take
   elsewhere); otherwise one for the pot */
const eggOf=(n,inv,pid)=>{if(!KINDS[n.k])return'egg';const e=kindEgg(n.k);return(inv[e]||0)<Math.max(1,petRoom(n.k,n,pid))?e:'egg'};
/* the egg you'd put in a nest box: the one in your hand, or one you have room for */
const myEggs=()=>[P.slots[P.sel],...Object.keys(EGGK),'cmpegg'].filter((e,i,L)=>e&&isPetEgg(e)&&P.inv[e]>0&&L.indexOf(e)===i);
/* why this box won't take that egg: hot, cold or warm (eggBad), 'full' (enough of them on this land), 'kind' (it's warming
   another kind, or a friend's), 'box' (no room in it), or null */
const boxNo=(p,e,pid=NPID)=>eggBad(p,e)||(p.inc&&(boxKind(p)!==eggKind(e)||p.own&&p.own!==pid)?'kind':p.inc>=BOX_MAX?'box':petRoom(eggKind(e),p,pid)<1?'full':null);
const nboxEgg=p=>myEggs().find(e=>!boxNo(p,e))||null;
/* n more eggs of kind k go in, own's: the only way in, by hand (16 nboxTap) or laid there (36) */
function boxAdd(p,k,n,own){const T=p.its||Array(p.inc|0).fill(p.it||0);p.its=[...T,...Array(n).fill(hatchT(k))];p.inc=p.its.length;p.it=p.its[0];if(MOUNT[k]){p.ik=k;p.own=own||NPID}else{delete p.ik;delete p.own}netDirty(p)}
/* what's in it, as it says everywhere: 2/4 compy eggs */
const boxTally=(p,k=boxKind(p))=>k==='quetz'?`${p.inc|0}/1 quetzalcoatlus egg`:`${p.inc|0}/${BOX_MAX} ${MOUNT[k]?.full||'compy'} eggs`;
/* its prompt: what a tap does */
function boxLabel(p){if(p.eggs>0)return[`Take eggs (${p.eggs})`,''];const e=nboxEgg(p);if(e)return[`Put in ${KINDS[eggKind(e)][0]} egg`,boxTally(p,eggKind(e))+' · '];if(p.inc)return[boxTally(p),''];
 const m=myEggs()[0],no=m&&boxNo(p,m);return[no==='full'?petTally(eggKind(m),p):no?`Too ${no} here`:'Nest box: empty','']}
/* its home: the nest box it hatched in (or was last sent to) */
function tameBox(d){if(d.hs){if(!d.hO||d.hO.x!==d.hx||d.hO.y!==d.hy)d.hO={x:d.hx,y:d.hy,spot:1};return d.hO}if(d.box&&NBOXES.includes(d.box))return d.box;d.box=null;for(const p of NBOXES)if(p.k==='nbox'&&Math.hypot(p.x-d.hx,p.y-d.hy)<.6&&sameLand(d,p)){d.box=p;break}return d.box}
/* flyers leave a tame compy alone within PET_SAFE tiles of a living player or its own nest box, or in its pen. Ground hunters don't care */
const PET_SAFE=5;
function petSafe(d){if(!d.tame)return false;const near=p=>Math.hypot(p.x-d.x,p.y-d.y)<=PET_SAFE,box=tameBox(d);
 return!!box&&!box.spot&&near(box)||inPen(d)||(PL.length<2?[P]:PL).some(p=>p.alive&&near(p))}
/* ---------- a tame compy warns you of hunters ----------
   One that comes within WARN_R tiles (a raptor notices you at 8, 11 at night) makes it stop, face the hunter and chirp
   twice, with a ! over its head (warnMarks) for WARN_T seconds; any others near it look the same way. Following you, it
   minds your level: a hunter on another cliff level ignores you, so it does too. At home it minds the camp's, and only tells you while you're
   there yourself (WARN_HOME tiles; Tavis: no good to you from across the map). Once per
   hunter or pack, and again only when that one starts after you, or comes back after WARN_GAP seconds away. Not for one
   you're already fighting or face to face with, nor one it can't get to you from (over the sea). The host decides; friends
   see the ! (wrn, sent with the creature) and hear the chirps like any creature's */
const WARN_R=16,WARN_T=2.4,WARN_GAP=30,WARN_HEAR=34,WARN_HOME=18,
 /* near enough to you to be any use */tellsYou=d=>near2(P,d)<=(d.mode==='follow'?WARN_HEAR:WARN_HOME);
/* the ground a hunter could come over to reach x,y, within R tiles: walls don't count (it goes for them), sea and cliffs do */
function comesFrom(x,y,R){const W=2*R+1,ti=Math.floor(x),tj=Math.floor(y),seen=new Uint8Array(W*W),ix=(i,j)=>(j-tj+R)*W+(i-ti+R),Q=[[ti,tj]];seen[ix(ti,tj)]=1;
 while(Q.length){const[i,j]=Q.pop();for(const[u,v]of[[1,0],[-1,0],[0,1],[0,-1]]){const a=i+u,b=j+v;if(Math.abs(a-ti)>R||Math.abs(b-tj)>R||seen[ix(a,b)]||!walk(a+.5,b+.5))continue;seen[ix(a,b)]=1;Q.push([a,b])}}
 return(px,py)=>{const i=Math.floor(px),j=Math.floor(py);return Math.abs(i-ti)<=R&&Math.abs(j-tj)<=R&&!!seen[ix(i,j)]}}
function tameWatch(d,dt){if(d.wrn>0)d.wrn=Math.max(0,d.wrn-dt);if(d.lkT>0)d.lkT-=dt;if(d.wr2>0&&(d.wr2-=dt)<=0)vox(d,'C',WARN_HEAR,{pitch:1.3,max:.5,vol:1.3});
 if((d.wcT=(d.wcT??R()*.4)-dt)>0)return;d.wcT=.4;
 if(WPEACE()||state!=='play'||!P.alive||P.slp>0&&P.slp<SLEEP_LIE||!tellsYou(d))return;
 let b=null,bq=WARN_R,way=null;for(const o of dinos){if(!PCHASE[o.k]||!live(o)||o.baby||o.tame||o.sp.fly||o.sp.aq)continue;const q=near2(o,d);if(q>WARN_R+4)continue;
  /* still about since the last warning: that one stands, till it's been gone a while or it comes for you */
  const hunt=o.st==='chase',told=now-(o.wrT??-1e9)<WARN_GAP&&!(hunt&&!o.wrC&&now-o.wrL>10);if(told){o.wrT=now;if(!hunt)o.wrC=0;continue}
  if(q>=bq||near2(o,P)<4||now-MUC.t<6)continue;
  if(!(d.mode==='follow'?seesLvl(o,P):!lvlGap(o,d)))continue;
  way??=comesFrom(d.x,d.y,WARN_R+1);if(!way(o.x,o.y))continue;
  /* the nearest one tells you, of those that could: not one it can't get to, or on another level */
  if(tames().some(t=>t!==d&&near2(t,o)<q&&tellsYou(t)&&(t.mode==='follow'?seesLvl(o,P):!lvlGap(o,t))&&near2(t,o)<=WARN_R&&comesFrom(t.x,t.y,WARN_R+1)(o.x,o.y)))continue;b=o;bq=q}
 if(!b)return;
 for(const o of dinos)if(o.g===b.g||o===b){o.wrT=o.wrL=now;o.wrC=b.st==='chase'?1:0}
 d.wrn=WARN_T;d.wr2=.42;d.wrO=b;vox(d,'C',WARN_HEAR,{pitch:1.2,max:.5,vol:1.3});
 for(const t of tames())if(t!==d&&near2(t,d)<9){t.lkT=WARN_T;t.wrO=b}}
/* ---------- a tame compy digs things up ----------
   Out with you, about every DIG_GAP seconds, one trots a few steps off, digs for DIG_T seconds and turns something up,
   then waits by it a moment for you to come. One clock for all of them and everyone playing (DIGC: t, n seconds till
   the next, x y the last find, f the frame it last ran; saved with the world), and it only runs while a compy is following you about: not on the spot (DIG_FAR tiles from the last find), not while a hunter is
   near or in a fight, and it waits till you're not running. A hunter, a hit or your going off ends a dig; it tries again
   soon. Where nothing grows it turns up bones and stones instead of berries and seeds */
const DIG_GAP=360,DIG_T=3,DIG_FAR=20,DIG_WAIT=7;
const DIGC={t:0,n:DIG_GAP,x:null,y:0,f:0},digReset=o=>Object.assign(DIGC,{t:0,n:DIG_GAP,x:null,y:0,f:0},o||{});
const DIGS=[['berry',38],['seed',27],['bone',20],['egg',10],['miron',5]],DIGS_BARE=[['bone',55],['stone',30],['egg',10],['miron',5]],BARE=new Set([8,9,10,11]);
/* what comes up out of ground b */
function digFind(b){const L=BARE.has(b)?DIGS_BARE:DIGS;let q=R()*100,k=L[0][0];for(const[id,w]of L){k=id;if((q-=w)<0)break}
 if(k==='berry'&&b===1)k='coco';return k==='seed'?['bseed','wseed','tseed'][Math.floor(R()*3)]:k}
const DIRT=b=>b===1?'#a47c42':b>=9&&b<=11?'#b8cce0':b===8?'#5a4e54':'#6a4628';
const huntersBy=(x,y,q)=>dinos.some(o=>PCHASE[o.k]&&live(o)&&!o.baby&&!o.tame&&!(o.sp.fly&&o.st!=='dive')&&!o.sp.aq&&Math.hypot(o.x-x,o.y-y)<q);
const digCalm=d=>state==='play'&&P.alive&&!P.swim&&!P.riding&&!P.climb&&!P.perch&&!(P.slp>0)&&now-MUC.t>10&&!(d.hurt>0)&&!(d.wrn>0)&&!(d.lkT>0)&&!huntersBy(d.x,d.y,WARN_R);
/* open ground to dig in, near the compy and you: level, dry, nothing standing on it, clear of what you've built */
function digSpot(d){for(let t=0;t<14;t++){const a=R()*TAU,q=1.4+R()*2,x=d.x+Math.cos(a)*q,y=d.y+Math.sin(a)*q;
  if(!land(x,y)||!canStand(x,y,.3)||lvlGap(d,{x,y})||Math.hypot(x-P.x,y-P.y)<1.2||Math.hypot(x-P.x,y-P.y)>5||lmq(x,y)||!clearLine(d.x,d.y,x,y,d.r,false,d))continue;
  if(near(x,y).p.some(p=>Math.hypot(p.x-x,p.y-y)<(solidR(p)||.2)+.6||KIT['k'+p.k]||WALL[p.k]||p.k==='farm'))continue;return[x,y]}return null}
/* how far a digging pet is tipped nose down (radians), rocking as it scratches: eases in and out */
function digTilt(d,dt){if(!d.tame)return 0;const on=d.st==='dig'&&!d.vocOn;d.digA=Math.max(0,Math.min(1,(d.digA||0)+(on?dt*5:-dt*5)));return d.digA>.01?d.digA*(.42+Math.sin(now*17)*.09):0}
/* one frame of it: null when there's no digging, else its move (as tameMove) */
function tameDig(d,dt,dist){const G=d.dg;
 if(!G){if(d.mode!=='follow'||dist>6)return null;d.digS=P.mv?0:(d.digS||0)+dt;/* (seconds you've stood still; dgA, dgS and dgT are dodge()'s) */if(tames().some(t=>t.dg))return null;
  /* the clock: once a frame, while you're out and about (a short stop counts, sitting at camp doesn't) */
  if(DIGC.t<DIGC.n){if(DIGC.f!==now&&d.digS<8&&digCalm(d)){DIGC.f=now;DIGC.t+=dt}return null}
  if((d.dgW=(d.dgW||0)-dt)>0)return null;d.dgW=1;
  if(P.run&&P.mv||DIGC.x!=null&&Math.hypot(P.x-DIGC.x,P.y-DIGC.y)<DIG_FAR||!digCalm(d))return null;const s=digSpot(d);if(!s)return null;
  d.dg={st:'go',x:s[0],y:s[1],t:0};return null}
 G.t+=dt;const ex=G.x-d.x,ey=G.y-d.y,q=Math.hypot(ex,ey);
 if(d.mode!=='follow'||dist>10||(G.st!=='wait'&&!digCalm(d))||G.st==='go'&&G.t>6){d.dg=null;d.dgW=20;return null}
 if(G.st==='go'){if(q<.25){G.st='dig';G.t=0}else{d.st='wander';return[ex/q,ey/q,d.sp.spd*.7,null]}}
 if(G.st==='dig'){d.st='dig';
  if(G.t<DIG_T)return[0,0,0,null];
  const k=digFind(tile(Math.floor(G.x),Math.floor(G.y))),n=k==='berry'?2:1,fx=d.x+Math.cos(d.ang)*.42,fy=d.y+Math.sin(d.ang)*.42;for(let i=0;i<n;i++)drops.push({drop:1,k,x:fx+(i?(R()-.5)*.5:0),y:fy+(i?(R()-.5)*.5:0),b:R()*7});
  burst(fx,fy,DIRT(tile(Math.floor(fx),Math.floor(fy))),12,6,.8);voxCd(d,'I',1,14,{vol:.9});logEv('compy dug up '+k);
  digReset({n:DIG_GAP*(.8+R()*.4),x:P.x,y:P.y});G.st='wait';G.t=0;G.fx=fx;G.fy=fy}
 /* it waits by the find, looking at you, till it's picked up or you leave */
 if(G.t>DIG_WAIT||dist>7||d.wrn>0||!drops.some(o=>!o.got&&Math.hypot(o.x-G.fx,o.y-G.fy)<.8)){d.dg=null;return null}
 d.st='stand';return[0,0,0,Math.atan2(P.y-d.y,P.x-d.x)]}
/* where it goes: following, a spot at your heel (each its own side); at home, pottering round the box */
function tameMove(d,dt,pl,dist,dx,dy){const s=d.sp;tameWatch(d,dt);
 /* stock-still, facing the hunter (unless you're leaving it behind) */
 if((d.wrn>0||d.lkT>0)&&d.wrO&&live(d.wrO)&&(d.mode!=='follow'||dist<5.5)){d.st='stand';return[0,0,0,Math.atan2(d.wrO.y-d.y,d.wrO.x-d.x)]}
 {const g=tameDig(d,dt,dist);if(g)return g}
 if(d.mode==='stay'&&!tameBox(d))petWait(d);const left=d.mode==='follow'?petLeft(d,P):null,box=left||petSpot(d);
 let ax,ay,run=0;
 if(d.mode==='follow'&&!left){
  /* lost far behind (left on the other side of the island): it turns up beside you, out of sight */
  if(petLost(d,dt,dist))petCatch(d,[2.5,2,3]);
  if(petOff(d,P)){const w=petClimb(d);if(!w){d.st='wander';return[0,0,0,Math.atan2(dy,dx)]}d.st='chase';return[w[0],w[1],s.spd*(dist>4.5?1.15:.8),null]}
  const i=tames().indexOf(d),sa=P.ang+PI+(i-1)*.9,R0=1.5+i*.25;ax=P.x+Math.cos(sa)*R0;ay=P.y+Math.sin(sa)*R0;run=dist>4.5}
 else{const pen=penOf(box);if(!(pen&&inPen(d))&&homeOff(d,box)){const w=petClimb(d,box.x,box.y);if(w){d.st='wander';return[w[0],w[1],s.wsp*1.8,null]}}if(pen){if(inPen(d))return penMove(d,dt,pen);penHome(d,pen,box)}if((d.wt-=dt)<=0||d.tx==null){d.wt=3+R()*5;const a=R()*TAU,r=d.mode==='wait'||left&&left!==tameBox(d)?R()*1.2:.9+R()*1.6;d.tx=box.x+Math.cos(a)*r;d.ty=box.y+Math.sin(a)*r;if(!canStand(d.tx,d.ty,.25)){d.tx=box.x;d.ty=box.y}}ax=d.tx;ay=d.ty}
 const ex=ax-d.x,ey=ay-d.y,q=Math.hypot(ex,ey);
 if(q<(d.mode==='follow'&&!left?.55:.35)){d.st='wander';return[0,0,0,d.mode==='follow'&&!left&&pl&&dist<6?Math.atan2(dy,dx):null]}
 d.st=run?'chase':'wander';const w=routeTo(d,ax,ay);return[w[0],w[1],run?s.spd*1.15:Math.min(s.wsp*1.8,.6+q*1.4),null]}
/* where an egg will hatch: warm eggs anywhere but the snowy country, cold ones (EGG_COLD) only there, and none on the volcano's
   island. Why not, here at p, or null where it will. One that's already warming goes on, wherever it is */
const EGG_COLD={prhegg:1};
function eggBad(p,e){if(islDist(ISD.v,p.x,p.y)<=1)return'hot';const c=islDist(ISD.s,p.x,p.y)<=1;return c&&!EGG_COLD[e]?'cold':!c&&EGG_COLD[e]?'warm':null}
const EGG_WHY={hot:'Too hot here for any egg',cold:'Too cold here for this egg',warm:'Too warm here for this egg'};
/* the nest box: an egg in it keeps warm for hatchT(its kind), then hatches tame (if you have room for another). The host's job:
   a friend's game waits to be told */
/* (in a friend's game it only counts down; the host says when something hatches) */
function nboxTick(dt){if(netMirr()){for(const p of NBOXES)if(p.inc&&p.its){p.its=p.its.map(t=>Math.max(0,t-dt));p.it=p.its[0]}return}petTick(dt);for(const p of NBOXES){if(p.k!=='nbox'||!p.inc)continue;const T=p.its??=Array(p.inc).fill(p.it||0);for(let i=0;i<T.length;i++)T[i]-=dt;if(dt>5)netDirty(p);/* (a night slept through) */
  const k=boxKind(p),own=MOUNT[k]?p.own||NPID:null,a0=R()*TAU;let n=0,d=null;const L=penOf(p),U=[];
  while(T.length&&T[0]<=0){if(k==='quetz'?petsHere(k,p,own)>1:petsHere(k,p,own||NPID)>=PET_MAX)break;/* (none to spare: it waits, warm) */T.shift();const[x,y]=youngSpot(p,L,a0+n*TAU/BOX_MAX,own?.75:.6,U);U.push([x,y]);d=own?addBig(k,x,y,own,{hx:p.x,hy:p.y}):addTame(x,y,{hx:p.x,hy:p.y});d.box=p;n++}
  for(let i=0;i<T.length;i++)T[i]=Math.max(0,T[i]);p.inc=T.length;p.it=T[0]||0;if(!p.inc){delete p.ik;delete p.own;delete p.its}if(!n)continue;netDirty(p);
  burst(p.x,p.y,own?'#d8c89a':'#f4ecd2',10+n*2,3,1.2);if(Math.hypot(p.x-P.x,p.y-P.y)<16){sfxAt('crack',p.x,p.y,20);if(own)voxCd(d,'B',1,20);else setTimeout(()=>sfxAt('peep',p.x,p.y,20),250);ftext(p.x,p.y,'Hatched!','#fff3c8',10)}
  ownTell(d,(n>1?`${n} ${own?MOUNT[k].full:'compys'} hatched in your nest box! Tap each one`:`A ${own?MOUNT[k].full:'compy'} hatched in your nest box! Go and tap it`)+' to give it a name');if(!own)feat('hatchling')}}
const nestOf=g=>{for(const n of nests)if(n.g===g&&n.eggs>0&&!n.gone)return n;return null};
/* a nest goes on open ground: not under any tree's crown, clear of trunks,
   rocks, bushes and anything else solid, and not too close to another nest. It looks a little further out if it must;
   with nowhere clear there's no nest this time */
function nestOk(x,y){if(!canStand(x,y,.6)||!land(x,y)||canopyAt(x,y,1.7)>0||nests.some(o=>near2(o,{x,y})<6))return false;
 for(const p of near(x,y).p){if(p.taken)continue;const r=solidR(p)||(p.k==='bush'?.45:0);if(r>0&&Math.hypot(p.x-x,p.y-y)<r+.75)return false}return true}
function addNest(m){if(!m)return null;let x=null,y=null;for(let t=0;t<64;t++){const a=R()*TAU,rr=1+R()*(t<16?1.5:t<40?3.5:6),px=m.x+Math.cos(a)*rr,py=m.y+Math.sin(a)*rr;if(nestOk(px,py)){x=px;y=py;break}}
 if(x===null)return null;
 /* wild compy eggs never hatch on their own: they hatch tame, in your nest box */
 const e=NEST[m.k].n[0]+Math.floor(R()*(NEST[m.k].n[1]-NEST[m.k].n[0]+1)),n={nest:1,k:m.k,g:m.g,mom:m,x,y,eggs:e,max:e,cr:0,t:m.k==='compy'?1e12:HATCH[0]+R()*(HATCH[1]-HATCH[0]),sz:NSZ[m.k],ph:R()*TAU,r:.5};
 nests.push(n);m.nest=n;return n}
function hatch(n){let m=live(n.mom)?n.mom:null;if(!m)for(const o of dinos)if(o.g===n.g&&live(o)&&!o.baby){m=o;break}
 const par=m||{k:n.k,g:n.g,r:SP[n.k].r,ang:R()*TAU,x:n.x,y:n.y};
 for(let i=0;i<n.eggs;i++){const b=addBaby(par,0),a=R()*TAU;b.x=n.x+Math.cos(a)*.35;b.y=n.y+Math.sin(a)*.35;if(!m)b.mom=null}
 n.cr+=n.eggs;n.eggs=0;burst(n.x,n.y,'#f4ecd2',10,3,1.2);if(near2(n,P)<14){if(!eggSnd('hatch',n.x,n.y,20)){sfxAt('crack',n.x,n.y,20);setTimeout(()=>sfxAt('peep',n.x,n.y,20),250)}ftext(n.x,n.y,'Hatching!','#fff3c8',10)}
 if(m&&m.nest===n)m.nest=null}
function nestTick(dt){for(const n of nests){
  if(!live(n.mom)||n.mom.nest!==n){n.mom=null;if(n.eggs>0)for(const o of dinos)if(o.g===n.g&&live(o)&&!o.baby&&!o.nest){n.mom=o;o.nest=n;break}}
  if(n.eggs>0){n.t-=dt;if(n.t<=0)hatch(n)}else{if(n.mom&&n.mom.nest===n)n.mom.nest=null;n.et=(n.et||0)+dt;if(n.et>150)n.fade=(n.fade||0)+dt}
  if(nearPD(n.x,n.y)>DESP+10||n.fade>1.6){n.gone=1;if(n.mom&&n.mom.nest===n)n.mom.nest=null}}
 if(nests.some(n=>n.gone))nests=nests.filter(n=>!n.gone)}
/* a raider at a nest: up to it, then an egg at a time */
function atNest(d,n,dt){const ax=n.x-d.x,ay=n.y-d.y,q=Math.hypot(ax,ay)||.001,rch=d.r+.45*n.sz;d.st='raid';
 if(q>rch){let mx=ax/q,my=ay/q;if(wallAhead(d,mx,my)){setG(d,null);return[0,0,0,null]}return[mx,my,d.sp.spd*(d.k==='compy'?.8:.7),null]}
 if((d.ft=(d.ft||0)-dt)<=0){d.ft=d.k==='compy'?1.6:1.1;n.eggs--;n.cr++;d.bite=.3;d.hun=Math.max(0,d.hun-(d.k==='compy'?.3:.22));burst(n.x,n.y,'#f4ecd2',6,4,1);if(near2(d,P)<14&&!eggSnd('crack',n.x,n.y,16))sfxAt('crack',n.x,n.y,16);if(n.eggs<=0)setG(d,null)}
 return[0,0,0,Math.atan2(ay,ax)]}
const myKid=m=>{let b=null,bq=1e9;for(const o of dinos)if(o.mom===m&&live(o)){const q=near2(o,m);if(q<bq){bq=q;b=o}}return b};
/* room between groups on land: a new herd keeps HGAP from any other animal, anything else a smaller gap, so groups
   spread out instead of piling into the one patch of their ground that happens to be near you */
const HGAP=WPAR[2],SGAP=HGAP*.55;
function roomFor(x,y,gap){for(const d of dinos)if(!d.dead&&!d.dying&&!d.baby&&!d.sp.fly&&!d.sp.aq&&Math.abs(d.x-x)<gap&&Math.abs(d.y-y)<gap&&Math.hypot(d.x-x,d.y-y)<gap)return false;return true}
function spawnGroup(k,n,far,at,scale=1){const s=SP[k];if(!SPR[k])return false;far=(far||15)*SPF/15;const gap=s.fly||s.aq?0:HERB[k]?HGAP:SGAP;
 /* a maximum of each kind round the player */
 {let c=0;for(const d of dinos)if(d.k===k&&!d.dead&&!d.baby&&!d.tame&&!d.isl)c++;/* (Apex Island's own don't count against the rest) */const cp=k==='rex'?1:Math.round((CAP[k]||99)*GM);if(!ISLSP){if(c>=cp)return false;n=Math.min(n,cp-c)}}
 for(let t=0;t<(at?1:120);t++){const a=R()*TAU,d=far+R()*(SPN-far),x=at?at[0]:P.x+Math.cos(a)*d,y=at?at[1]:P.y+Math.sin(a)*d;
  if(x<2||y<2||x>N-2||y>N-2||!canSpawn(s,x,y,1,scale)||s.aq&&!ISLSP&&!at&&t<90&&seaCove(x,y)||(!s.fly&&nearFire(x,y,6))||(gap&&!roomFor(x,y,gap)))continue;const g=++gid,a0=R()*TAU;
  for(let m=0;m<n;m++){const sa=m/n*TAU+R(),sr=m?s.r*2.6+.8:0;let ax=x+Math.cos(sa)*sr,ay=y+Math.sin(sa)*sr;if(!canSpawn(s,ax,ay,0,scale)){ax=x+(R()-.5)*3;ay=y+(R()-.5)*3;if(!canSpawn(s,ax,ay,0,scale)){ax=x;ay=y}}
   const e={k,sp:s,x:ax,y:ay,r:s.r,hp:s.hp,g,dino:1,st:'wander',tx:ax,ty:ay,wt:R()*3,wp:R(),it:R()*5,ang:a0+(R()-.5),wind:0,bite:0,cd:0,hurt:0,mad:0,scared:0,spk:0,dying:0,side:R()<.5?-1:1,ph:R()*9,
    hun:!HUN[k]?0:k==='rex'?.65+R()*.3:k==='raptor'&&dark()>.5?.7+R()*.25:.3+R()*.55,goal:null,tgt:null,gt:0,guard:0,prov:0,calm:0,gu:0,th:R()*.5,ft:0,vx:0,vy:0};
   if(k==='quetz'){e.st='soar';e.cruise=e.alt=110+R()*25;e.cx=e.wx=ax;e.cy=e.wy=ay;e.cr=9+R()*5;e.ca=R()*TAU;e.cw=(R()<.5?-1:1)*.22;e.cd=20+R()*20;e.wt=0;e.hun=.3+R()*.3}
   else if(s.fly){e.st='soar';e.cruise=e.alt=54+R()*20;e.cx=e.wx=ax;e.cy=e.wy=ay;e.cr=3.5+R()*3;e.ca=R()*TAU;e.cw=(R()<.5?-1:1)*(.55+R()*.3);e.flap=0;e.cd=25+R()*25}
   /* clear of every cliff, nose to tail (turned whichever way fits): nothing spawns with its head in the rock or its
      body against a face (Tavis: "dinos still spawn on cliffs", Apex Island's too; dg224) */
   if(bodyCk(e)&&land(e.x,e.y)){if(scale!==1)e.bsz=scale;let ok=false;for(let i=0;i<8&&!ok;i++){const a=e.ang+i*PI/4;if(bodyClr(e,e.x,e.y,a)>=.15){e.ang=a;ok=true}}if(!ok){if(!m)break;continue}}
   dinos.push(e);if(k==='aurochs'&&!m)bullSet(e)}
  if(!dinos.some(o=>o.g===g)){if(at)return false;continue}
  {const B=BABY[k],NS=NEST[k];if(NS&&R()<NS.ch){const ad=dinos.filter(o=>o.g===g);addNest(ad[Math.floor(R()*ad.length)])}else if(B&&R()<B.ch){const ad=dinos.filter(o=>o.g===g);for(let i=0,nb=B.n[0]+Math.floor(R()*(B.n[1]-B.n[0]+1));i<nb;i++)addBaby(ad[Math.floor(R()*ad.length)],Math.pow(R(),1.6)*.78)}}
  return true}return false}
/* the smoothed coastline is only known after r3World: step the start inland until it's dry ground */
function fixStart(){if(!STARTB)return;for(let r=0;r<4;r+=.2){const x=START[0]+Math.cos(STARTA)*r,y=START[1]+Math.sin(STARTA)*r;if(canStand(x,y,.3)){START=[x,y];return}}}
/* a fresh player at the start (also the template for a co-op friend's player on the host: every field the game reads) */
function mkP(){const p={...MY_STYLE,feats:{got:{},n:{}},ftIce:0,...survivalDefaults(),x:START[0],y:START[1],wake:STARTB?WAKE_T:0,r:.22,hp:100,sta:100,fresh:0,chill:0,warm:100,ex:false,inv:{wood:0,log:0,stone:0,berry:0,coco:0,raw:0,meat:0,egg:0,cegg:0,hide:0,fiber:0,cord:0,leather:0,bone:0,arrow:0,torch:0,heal:0,kfire:0,kspike:0,kseat:0,kcairn:0,knbox:0,cmpegg:0,paraegg:0,trikegg:0,prhegg:0,qtzegg:0,saddle:0,kfwp:0,klogw:0,kstonew:0,kgate:0,kbgate:0,klean:0,kbasket:0,krack:0,ktrap:0,kdry:0,krain:0,jerky:0,dfish:0,ktent:0,kbench:0,fish:0,cfish:0},slots:['hand',null,null,null,null,null,null,null],bag:Array(16).fill(null),sel:0,club:0,knife:0,bclub:0,bknife:0,armor:0,coat:0,helm:0,worn:{head:null,body:null,back:null,feet:null,belt:null},seen:{},known:{},axe:0,pick:0,spear:0,raft:0,raftMade:0,riding:0,map:1,jrV:2,bio:2,bioT:0,tipT:0,tool:'fist',grab:0,shk:0,skn:0,shkP:null,ang:PI/4,fx:.7,fy:.7,wp:0,it:0,mv:false,atk:0,cd:0,iv:0,cook:0,kills:0,alive:true,dying:0,hurt:0};p.ang=STARTA;return p}
function newGame(sv,world){NET.left={};NET.mps=null;logEv(sv?'loading a saved world':'new world');WSEED=sv?sv.seed:(world?.seed??newSeed());LMV=sv?(sv.lmv|0):(world?.layout??WORLD_LAYOUT);reseed(WSEED);
 EDGE_DEEP=false;genMap();volcGen();initGround();genCliffs();r3World();fixStart();genProps();vineClear();driftGen();
 /* A candidate route must use vines that actually survive the step-off check. */
 P=mkP();ftReset();if(LMV>=3)vineTops();
 genLandmarks();volcClear();apxGen();LMRCH=null;storyGen();EDGE_DEEP=true;
 /* every generated thing keeps its place in the list (_i) and a note of how it started, so a save can store just the
    differences; then play goes on from a fresh random seed */
 svBase();caveGen(sv);reseed(newSeed());placing=null;setPlaceUI(false);
 /* Repair existing Apex routes in place after all original indices have been assigned. */
 if(LMV<3){vineTops();lmReach(LMS.filter(l=>l.t==='rook'&&l.isl===4),true)}
 /* Verify every layout version in place, with the real cliff-edge movement rules enabled. */
 lmVerifyRoutes();
 FOG.seen=null;NAV.pk=-1;NAV.t=0;LIDS.clear();digReset();eruReset();dinos=[];drops=[];carcs=[];nests=[];schools=[];flocks=[];callCd=8;parts=[];texts=[];FLY=[];MSH.on=0;MSH.night=-1;MSH.fl=[];METS=[];MTP=[];MSC=[];time=.06;clk=phaseClk(.06);dayN=1;wxReset();gid=0;shake=0;flash=0;spawnT=0;rexRoar=0;/* a new game gives you two full days to learn the island before the T-rex and spinosaurus arrive, on the morning of day 3, each announced by its far-off roar */BACK={rex:3+phaseClk(.3)/CYCLE,spino:3+phaseClk(.36)/CYCLE};
 kronoSeen=0;
 if(sv)svApply(sv);else{
 spawnGroup('compy',2);spawnGroup('compy',3);spawnGroup('compy',2);spawnGroup('compy',2);spawnGroup('trike',2);spawnGroup('trike',1);spawnGroup('trike',2);spawnGroup('para',4);spawnGroup('para',3);spawnGroup('pachy',2);spawnGroup('pachy',1);spawnGroup('stego',2);/* no spinosaurus at the start: it arrives on day 3 (BACK) */
 spawnGroup('bronto',2,12);spawnGroup('bronto',1,12);spawnGroup('ptero',1,10);spawnGroup('ptero',1,14)}
 for(let i=0;i<6;i++)spawnSchool(i<3);
 for(let i=0;i<gN(4);i++)spawnFlock(i<2);
 /* each tile's list of things exactly as long as it is (lists grown one push at a time keep room for ~17) */
 pg.forEach((L,k)=>{pg[k]=L.slice()});
 initExploration();PL=[P];updInv()}
/* ---------- players (co-op, step 2) ----------
   PL lists every player in the world, this device's first (PL[0]); outside a creature's update P is always PL[0].
   The host runs every creature: for each one's update P is set to its focus player (focusP: the nearest player still
   alive, keeping its current one unless another is clearly closer), so all the creature code written for "the player"
   (hunting, fleeing, mothers, bites, hitPlayer) works on whichever player it is dealing with. With one player PL is
   [P] and nothing changes. nearPD: distance to the nearest player (what keeps creatures, nests, carcasses, fish and
   birds in the world). Remote players' own effects (flash, shake, sounds on a hit) are for step 4 */
let PL=[];
function focusP(d){if(PL.length<2)return PL[0]||P;if(d.own||d.fo&&d.mode==='follow'){const w=d.own||d.fo,o=PL.find(p=>pidOf(p)===w);if(o)return d.fp=o}let b=null,bd=1e9;/* (one it can't notice, on another cliff level, counts as far off) */const far=p=>Math.hypot(p.x-d.x,p.y-d.y)+(d.tame||seesLvl(d,p)?0:1e3);for(const p of PL){if(!p.alive)continue;const q=far(p);if(q<bd){bd=q;b=p}}
 const f=d.fp;if(f&&f.alive&&PL.includes(f)&&far(f)<bd*1.3+1)return f;return d.fp=b||PL[0]}
function nearPD(x,y){if(PL.length<2)return Math.hypot(P.x-x,P.y-y);let m=1e9;for(const p of PL){const q=Math.hypot(p.x-x,p.y-y);if(q<m)m=q}return m}
function withP(p,fn){const s=P;P=p;try{return fn()}finally{P=s}}
/* bodies never share space: any two creatures closer than their sizes allow (land with land, swimmers with swimmers)
   are eased apart every frame, standing or moving, the smaller one more. Never into water, cliffs or walls; at most a
   quarter tile a frame, so a pile-up spreads out over a few frames instead of jumping */
function separate(){const L=dinos.filter(d=>!d.dead&&!d.dying&&!d.sp.fly);
 for(let i=0;i<L.length;i++){const a=L[i];for(let j=i+1;j<L.length;j++){const b=L[j];if(!a.sp.aq!==!b.sp.aq)continue;const m=(a.r+b.r)*.92,dx=b.x-a.x,dy=b.y-a.y;
  if(Math.abs(dx)>=m||Math.abs(dy)>=m)continue;let q=Math.hypot(dx,dy),ux,uy;if(q>=m)continue;
  if(q<1e-3){const t=R()*TAU;ux=Math.cos(t);uy=Math.sin(t)}else{ux=dx/q;uy=dy/q}
  const ov=Math.min(m-q,.25),wa=b.r*b.r/(a.r*a.r+b.r*b.r),wb=1-wa;nudge(a,-ux*ov*wa,-uy*ov*wa);nudge(b,ux*ov*wb,uy*ov*wb)}}}
/* feelers: a short look ahead along the way it means to go. If a trunk or boulder is in the way it turns just enough
   to clear it, keeping to the side it picked last time (for half a second), so it goes round instead of dithering.
   Big animals push through trees and over-step rocks, so they don't need it */
function dodge(d,mx,my){if(d.r>.5)return null;const L=.7+d.r*1.6,r=d.r*.85,a0=Math.atan2(my,mx);
 const ok=(a,l=L)=>clearLine(d.x,d.y,d.x+Math.cos(a)*l,d.y+Math.sin(a)*l,r,false,d.tame?d:undefined);/* (a pet sees through a gate it may use) */
 /* going round something: stay on that side until the way it wants to go is clear well ahead (half as far again) */
 if(d.dgT>0){d.dgT-=DT1;if(ok(a0,L*1.6)){d.dgT=0;d.dgA=null;return null}
  for(let k=1;k<=9;k++){const a=a0+d.dgS*k*.28;if(ok(a)){d.dgT=.6;return ease(d,a)}}d.dgS=-d.dgS;d.dgT=.3;return null}
 if(ok(a0))return null;
 /* blocked: pick the side that opens up first */
 let sd=0;for(let k=1;k<=9&&!sd;k++){const a=ok(a0+k*.28),b=ok(a0-k*.28);if(a&&b)sd=d.side||1;else if(a)sd=1;else if(b)sd=-1}
 if(!sd)return null;d.dgS=sd;d.dgT=.6;for(let k=1;k<=9;k++){const a=a0+sd*k*.28;if(ok(a))return ease(d,a)}return null}
/* turn the heading towards a, quickly but not in one jump */
function ease(d,a){if(d.dgA==null)d.dgA=a;else d.dgA+=angD(a,d.dgA)*Math.min(1,DT1*12);return[Math.cos(d.dgA),Math.sin(d.dgA)]}
/* after prey that's out of sight behind cover: a route round the obstacles (the same planner wandering uses), refreshed
   as the prey moves; heads for the furthest point on it still in a clear line */
function preyRoute(d,o){if(LOWLAND[d.k]&&PHG&&groundRoute(d.x,d.y)&&groundRoute(o.x,o.y))return routeTo(d,o.x,o.y);if(d.r>.5)return null;const q=Math.hypot(o.x-d.x,o.y-d.y);if(q<2||clearLine(d.x,d.y,o.x,o.y,d.r*.8,false)){d.pr=null;return null}
 if(!d.pr||now-d.prT>.7||Math.hypot(d.prX-o.x,d.prY-o.y)>1.5){if(AST.n<3){d.pr=tilePath(d,o.x,o.y);d.prT=now;d.prX=o.x;d.prY=o.y}}
 const R0=d.pr;if(!R0||!R0.length)return null;while(R0.length>1&&Math.hypot(R0[0][0]-d.x,R0[0][1]-d.y)<.5)R0.shift();
 let w=R0[0];for(let i=R0.length-1;i>0;i--)if(clearLine(d.x,d.y,R0[i][0],R0[i][1],d.r*.8,false)){w=R0[i];R0.splice(0,i);break}
 const ax=w[0]-d.x,ay=w[1]-d.y,l=Math.hypot(ax,ay)||1;return[ax/l,ay/l]}
/* following: a hunter keeps a herd it can eat in range, a little beyond where it would be seen as a threat; compys trail
   the T-rex for its leftovers. FOLLOW: the kinds each follows; FBAND: how far it keeps from them (when peckish, and when
   full it hangs further back); FSCENT: how far off it can find them */
const FOLLOW={rex:{trike:1,para:1,stego:1},saber:{mammoth:1,aurochs:1,pachyrhino:1},imperobator:{aurochs:1},compy:{rex:1}},FBAND={rex:[10,13],saber:[9,12],imperobator:[10,13],compy:[6,10]},FBANDH={rex:[5,7],saber:[7,9],imperobator:[7,9]},FSCENT=40;
function followPick(d){const F=FOLLOW[d.k];if(!F)return null;let c=d.fol;
 if(c&&!live(c)){const g=c.g;c=null;for(const o of dinos)if(o.g===g&&live(o)&&!o.baby){c=o;break}}
 if(c&&live(c)&&near2(c,d)<FSCENT+8&&!uphill(d,c.x,c.y))return d.fol=c;
 let b=null,bd=FSCENT;for(const o of dinos){if(!F[o.k]||!live(o)||o.baby||o===d)continue;const q=near2(o,d);if(q<bd&&!uphill(d,o.x,o.y)){bd=q;b=o}}return d.fol=b}
/* the middle of the herd o belongs to */
function herdMid(o){let x=0,y=0,n=0;for(const q of dinos)if(q.g===o.g&&live(q)&&!q.baby&&near2(q,o)<16){x+=q.x;y+=q.y;n++}return n?[x/n,y/n]:[o.x,o.y]}
/* a way to (x,y): straight on if the line is clear, else along a planned route (refreshed now and then) */
/* blocked: there's no straight line, whatever it looks like. wide: search further round. d.rtOk: the way it's on gets there */
function routeTo(d,x,y,blocked=false,wide=false){const big=d.r>.5;if(!blocked&&clearLine(d.x,d.y,x,y,big?d.r*.6:d.r*.8,big,d)){d.rt=null;d.rtOk=true;const ax=x-d.x,ay=y-d.y,l=Math.hypot(ax,ay)||1;return[ax/l,ay/l]}
 if(!d.rt&&!(wide&&now-d.rtT<1)||now-d.rtT>(wide?3:1.5)||Math.hypot(d.rtX-x,d.rtY-y)>3){if(AST.n<3){d.rt=tilePath(d,x,y,wide);{const e=d.rt&&d.rt[d.rt.length-1];d.rtOk=!!e&&Math.hypot(e[0]-x,e[1]-y)<.1}if(d.tame){rampPts(d);gatePts(d)}d.rtT=now;d.rtX=x;d.rtY=y}}
 const R0=d.rt;if(!R0||!R0.length){const ax=x-d.x,ay=y-d.y,l=Math.hypot(ax,ay)||1;return[ax/l,ay/l]}
 while(R0.length>1&&Math.hypot(R0[0][0]-d.x,R0[0][1]-d.y)<.6)R0.shift();
 let w=R0[0];const mk=R0.findIndex(p=>p[2]);for(let i=mk<0?R0.length-1:mk;i>0;i--)if(clearLine(d.x,d.y,R0[i][0],R0[i][1],big?d.r*.6:d.r*.8,big,d)){w=R0[i];R0.splice(0,i);break}
 const ax=w[0]-d.x,ay=w[1]-d.y,l=Math.hypot(ax,ay)||1;return[ax/l,ay/l]}
/* shadowing: keep the band from the middle of the herd (further back when full). Out of it: walk to the near edge of the
   band; too close: back off; inside: stand and watch (resting when they rest), moving again only once well out of it */
function shadowMove(d,o){const s=d.sp,hg=d.hun>=HUNGRY&&FBANDH[d.k],B=hg?FBANDH[d.k]:FBAND[d.k]||[10,13],full=d.hun<.2,lo=full?B[1]:B[0],hi=full?B[1]+7:B[1],c=d.k==='compy'?[o.x,o.y]:herdMid(o),ax=c[0]-d.x,ay=c[1]-d.y,q=Math.hypot(ax,ay)||1;
 d.st='shadow';const slack=d.shIn?1.5:0;
 if(q>hi+slack){d.shIn=0;const m=(lo+hi)/2,r=routeTo(d,c[0]-ax/q*m,c[1]-ay/q*m);return[r[0],r[1],q>hi+10?s.wsp*1.6:hg&&q<hi+7?s.wsp*.8:s.wsp*1.15,null]}
 if(q<lo-slack){d.shIn=0;return[-ax/q,-ay/q,s.wsp*.9,null]}
 d.shIn=1;return[0,0,0,Math.atan2(ay,ax)]}
let DT1=0;function updDino(d,dt){if(d.k==='bear')return bearTick(d,dt);/* (43) */if(d.own&&ridden(d))return;/* its rider moves it (rideTick) */if(d.k==='quetz'){if(d.wildT>0&&!d.dying)return qyGone(d,dt);if(d.tame&&!d.baby)return qzTick(d,dt)}if(d.pool){if(poolDino(d,dt))return}else if(d.sink)d.sink=0;const s=d.sp;if(s.aq)return updSwim(d,dt);
 if(live(d)&&bodyCk(d)&&land(d.x,d.y)&&(d.bck=(d.bck||R()*.25)-dt)<=0){d.bck=.25;unwedge(d)}if(d.k==='archelon')return updArch(d,dt);DT1=dt;if(d.brst>0)d.brst-=dt;if(d.k==='quetz'&&!d.baby){if(giantAt(d,dt))return;/* steps on the ground (its walk cycle, two a stride like the others) and one as it touches down */
  const pw=d.wp,pst=d.st;updQuetz(d,dt);
  if(!d.dying&&d.alt<.5){if(pst==='descend'&&(d.st==='forage'||d.st==='stalk'))footSnd(d);else if(Math.floor(pw*2)!==Math.floor(d.wp*2))footSnd(d)}return}if(s.fly)return updFly(d,dt);d.cd-=dt;if(d.call>0)d.call-=dt;if(d.callCd>0)d.callCd-=dt;if(d.tcd>0)d.tcd-=dt;if(d.bcd>0)d.bcd-=dt;if(d.toss>0)d.toss-=dt;if(d.sparCd>0)d.sparCd-=dt;if(d.k==='stego')d.prov-=dt;d.hurt-=dt;d.spk-=dt;d.scared-=dt;d.mad-=dt;d.bite=Math.max(0,d.bite-dt);if(d.bru>0)d.bru-=dt;if(d.rec>0)d.rec-=dt;
 if(d.dying){d.dying+=dt;if(d.dying>1.6){d.dead=true;anyDead=true}return}
 const dx=P.x-d.x,dy=P.y-d.y,dist=Math.hypot(dx,dy)||.001,escaped=P.alive&&state==='play'&&!d.tame&&(!!P.fly||uphill(d,P.x,P.y)||!seesLvl(d,P)),pl=P.alive&&state==='play'&&!escaped;let mx=0,my=0,sp=0,tg=null;
 /* you're on another level: it forgets you there and then, even a bite it had started */
 if(escaped){if(d.st==='chase'&&s.carn){d.st='wander';d.siege=null;d.nt=0;d.wt=0}if(d.wind>0&&!d.wt2&&!d.wo&&!d.wf){d.wind=0;d.wrun=0}}
 d.inW=groundRoute(d.x,d.y)?0:(d.inW||0)+dt;if(d.eatT>0)d.eatT-=dt;if(d.warnT>0)d.warnT-=dt;if(d.baby)babyTick(d,dt);const wasW=d.wOn,wx0=d.x,wy0=d.y;d.wOn=false;let wd=false;
 if(s.carn){const f=nearFire(d.x,d.y,3.3)||heldTorchNear(d.x,d.y,2.4);if(f){d.scared=1;d.fx=f.x;d.fy=f.y}}
 d.bored=(d.bored||0)-dt;foodTick(d,dt,dx,dy,dist,pl);const G=d.goal,o=d.tgt;
 if(d.kt>0)shoved(d,dt);
 if(d.dz>0)dazed(d,dt);/* (35) */
 else if(d.wind>0){if(d.wind>(d.wLast||0)+1e-4)biteCue(d,dist,0);d.wind-=dt;d.wLast=Math.max(0,d.wind);const w=d.wt2,q=d.wo,fh=d.wf&&nearFish(d.wf,d.x,d.y);tg=w?Math.atan2(cpt(w,d.x,d.y)[1]-d.y,cpt(w,d.x,d.y)[0]-d.x):q?Math.atan2(q.y-d.y,q.x-d.x):fh?Math.atan2(fh.y-d.y,fh.x-d.x):Math.atan2(dy,dx);
  /* a bite at you on the run: it keeps coming as it opens its jaws */
  const wr=d.wrun&&!w&&!q&&!d.wf;if(wr&&pl&&d.k!=='bronto'){const m=pressIn(d,dist,dx,dy,1);if(m)[mx,my,sp]=m}
  /* the same at another creature: the hunter keeps running at it through the wind-up, so prey that's running away (a
     mammoth from a sabertooth, a parasaurolophus from raptors) is still in reach when the jaws close */
  let wq=false;if(q&&!w&&live(q)&&d.k!=='bronto'){const ax=q.x-d.x,ay=q.y-d.y,qq=Math.hypot(ax,ay)||1;if(qq>d.r+q.r+.15){mx=ax/qq;my=ay/qq;sp=s.spd;wq=true;d.wrun=1;d.wmv=1}}
  if(d.wind<=0&&d.k==='bronto'&&!w){d.wo=null;d.wrun=0;d.bite=.2;/* straight into the slam and settle frames */bStomp(d);d.cd=s.cool}
  else if(d.wind<=0){d.bite=.3;d.bru=wr||wq?.3:0;d.rec=wr||wq?.5:0;d.wrun=0;d.bq=wq?q:null;if(w){d.wt2=null;if(hasProp(w))hitWall(d,w)}else if(q){d.wo=null;if(live(q)&&near2(q,d)<s.reach+d.r+q.r+.35)bite(d,q)}
   else if(d.wf){const mx=d.x+Math.cos(d.ang)*(d.r+s.reach*.5),my=d.y+Math.sin(d.ang)*(d.r+s.reach*.5);gulp(d,d.wf);d.wf=null;burst(mx,my,'#e6fbff',9,3,1.3);if(state==='play')nSndAt('ocean_dino_bite',mx,my,16,.8)}
   else if(pl&&dist<s.reach+d.r+pR(d)+.1&&!wallBetween(d))hitPlayer(d);d.cd=s.cool}}
 else if(d.tame)[mx,my,sp,tg]=eruPet(d,dt,()=>(d.k==='quetz'?qyMove:MOUNT[d.k]?paraMove:tameMove)(d,dt,pl,dist,dx,dy));
 else if(d.frz>0){/* frozen stock-still, watching the danger, until it bolts */d.frz-=dt;d.st='freeze';const f=d.frzBy;tg=f&&(f===P||live(f))?Math.atan2(f.y-d.y,f.x-d.x):d.ang;if(d.frz<=0)merBolt(d,f===P?null:f)}
 else if(d.scared>0){const ax=d.x-d.fx,ay=d.y-d.fy,q=Math.hypot(ax,ay)||1;mx=ax/q;my=ay/q;sp=d.burn>0?s.spd*.9:s.wsp*1.7;/* (on fire: it runs) */d.st='wander'}
 else if(d.bite>0){if(d.bru>0&&d.bq){/* running through a bite at a creature, as at you */const q=d.bq;if(live(q)){const ax=q.x-d.x,ay=q.y-d.y,qq=Math.hypot(ax,ay)||1;if(qq>d.r+q.r+.15){mx=ax/qq;my=ay/qq;sp=s.spd*.8;tg=Math.atan2(ay,ax)}}}else if(d.bru>0&&pl){const m=pressIn(d,dist,dx,dy,.8);if(m)[mx,my,sp]=m}}
 else if(d.call>0){d.st='call';if(live(o))tg=Math.atan2(o.y-d.y,o.x-d.x)}
 else if(d.k==='stego'&&!d.baby&&(d._tl=stegoTail(d,dt,pl,dist)))[mx,my,sp,tg]=d._tl;
 else if(d.k==='mammoth'&&d.baby&&(d._cm=calfMove(d,dt,pl,dist,dx,dy)))[mx,my,sp,tg]=d._cm;
 else if(d.ram)[mx,my,sp,tg]=pachyRam(d,dt,pl,dist);
 else if(d.bw)[mx,my,sp,tg]=bullMove(d,dt,pl,dist);
 else if(G==='fish'&&o&&o.f&&o.f.length)[mx,my,sp,tg]=spinoFish(d,o,dt);
 /* running from something: each one veers its own way, so a group scatters */
 else if(G==='flee'&&d.baby&&live(d.mom)&&!d.mom.dying){const t=live(o)?o:P,m=d.mom,ax=m.x-t.x,ay=m.y-t.y,q=Math.hypot(ax,ay)||1,hx=m.x+ax/q*(m.r+d.r+.4),hy=m.y+ay/q*(m.r+d.r+.4),ex=hx-d.x,ey=hy-d.y,qe=Math.hypot(ex,ey);
  /* behind mum, away from the danger; there it cowers, facing the danger */
  d.st='flee';if(qe>.35){mx=ex/qe;my=ey/qe;sp=Math.min(s.spd,.6+qe*1.2)}else tg=Math.atan2(t.y-d.y,t.x-d.x)}
 else if(G==='flee'){const t=live(o)?o:P,ax=d.x-t.x,ay=d.y-t.y,q=Math.hypot(ax,ay)||1;mx=ax/q-ay/q*d.side*.6;my=ay/q+ax/q*d.side*.6;sp=s.spd*(d.k==='compy'?.85:.8);d.st='flee';
  /* the way straight off leads into the water (or a wall of rock): bend along the shore instead, keeping to dry land */
  if((d.fc2=(d.fc2||0)-dt)<=0){d.fc2=.3;const a0=Math.atan2(my,mx);d.fla=null;const ok=a=>{const x=d.x+Math.cos(a)*1.6,y=d.y+Math.sin(a)*1.6;return !uphill(d,x,y)&&canStand(x,y,Math.min(d.r,.35))};
   if(!ok(a0))for(const da of[.6,-.6,1.2,-1.2,1.75,-1.75,2.3,-2.3].map(v=>v*d.side)){if(ok(a0+da)){d.fla=a0+da;break}}}
  if(d.fla!=null){mx=Math.cos(d.fla);my=Math.sin(d.fla)}
  if(d.inW>3){const L=landNear(d.x,d.y,Math.min(d.r,.35));if(L){const ex=L[0]-d.x,ey=L[1]-d.y,el=Math.hypot(ex,ey)||1;mx=ex/el;my=ey/el}}}
 /* going after another creature: a hunter after its prey, or a plant-eater charging a predator */
 else if((G==='prey'||G==='fight')&&live(o)){const ax=o.x-d.x,ay=o.y-d.y,q=Math.hypot(ax,ay)||.001,rch=s.reach+d.r+o.r;d.st=G==='prey'?'hunt':'fight';
  if(q<rch&&!lvlGap(d,o)){if(d.cd<=0){d.wind=s.wind;d.wo=o}tg=Math.atan2(ay,ax)}
  else if(d.k==='bronto'&&q>rch+2.5)setG(d,null);
  else{const ld=Math.min(.6,q/(s.spd*2));mx=ax+(o.vx||0)*ld;my=ay+(o.vy||0)*ld;const ml=Math.hypot(mx,my)||1;mx/=ml;my/=ml;
   if(G==='prey'){const rt=preyRoute(d,o);if(rt){mx=rt[0];my=rt[1]}}
   if(d.sst>0){d.sst-=dt;const ux=mx;mx=mx*.35-my*d.sd;my=my*.35+ux*d.sd}
   sp=d.k==='bronto'?s.wsp*1.4:d.k==='raptor'&&G==='prey'?stalkSp(d,q):s.spd*(G==='fight'?1.05:1);
   if(wallAhead(d,mx,my)){setG(d,null);d.gu=6;sp=0}}}
 else if((G==='feed'||G==='scav')&&!(d.guard>0)&&o&&!o.fade&&o.meat>.05)[mx,my,sp,tg]=atCarc(d,o,dt,pl);
 else if(G==='raid'&&o&&o.nest&&o.eggs>0)[mx,my,sp,tg]=atNest(d,o,dt);
 else if(G==='shadow'&&live(o))[mx,my,sp,tg]=shadowMove(d,o);
 /* mammoths close ranks, facing the threat */
 else if(G==='bunch'){let cx=0,cy=0,n=0;for(const q of dinos)if(q!==d&&q.g===d.g&&live(q)){cx+=q.x;cy+=q.y;n++}d.st='bunch';
  if(n){cx/=n;cy/=n;const ax=cx-d.x,ay=cy-d.y,q=Math.hypot(ax,ay)||1;if(q>d.r*2.4+.4){mx=ax/q;my=ay/q;sp=q>4?s.spd*.8:s.wsp*1.4}}
  if(!sp&&live(o))tg=Math.atan2(o.y-d.y,o.x-d.x)}
 /* a fed T-rex holds its ground: inside TERR_W it turns to face you and roars; inside TERR_C it charges to drive you off
    (a short rush, then it lets you go for a while) */
 else if(d.k==='rex'&&pl&&!WPEACE()&&d.hun<HUNGRY&&!(d.guard>0)&&!(d.prov>0)&&!(d.terrCd>0)&&d.st!=='chase'&&dist<TERR_W&&land(P.x,P.y)){
  if(dist<TERR_C){d.guard=2.4;d.terrCd=9;if(vox(d,'R',40)<0)sfxAt('roar',d.x,d.y,40);shake=Math.max(shake,.35)}
  else{d.st='stand';tg=Math.atan2(dy,dx);if(!(d.warnT>0)){d.warnT=6;d.call=.9;if(vox(d,'R',40)<0)sfxAt('roar',d.x,d.y,40);shake=Math.max(shake,.2)}}}
 else{const ag=s.aggro*(dark()>.5?1.4:1)*WAW(),gd=d.guard>0,want=PCHASE[d.k]&&(d.hun>HUNGRY||d.prov>0||gd||dist<CLOSE+d.r)||(d.k==='compy'&&d.mad>0)/* a compy pack whose egg you took comes after you while it's angry */,
  hunt=pl&&!WPEACE()&&(d.bored<=0||dist<2||gd)&&(s.carn?want&&(d.st==='chase'||gd?dist<ag*1.8:dist<ag):d.mad>0&&!lvlGap(d,P))&&!(d.k==='terrorbird'&&underTrees(P.x,P.y));/* the terror bird: as fast as your sprint, so trees, water or a vine are the way out: under trees it gives up */
  if(hunt){if(d.st!=='chase'){d.st='chase';for(const o of dinos)if(o.g===d.g&&!o.goal)o.st='chase';
    if(d.k==='rex'&&rexRoar<=0){rexRoar=25;if(vox(d,'R',90,{vol:1.2,max:6})<0)sfx('roar');shake=.8;}}
   /* walled off from you: it picks ONE section, the nearest in the way, and keeps at it until it breaks (or you're
      no longer behind a wall for a moment), instead of pacing along the wall hitting whichever section lines up */
   const wbNow=wallBetweenNear(d);if(wbNow)d.sgT=0;else if((d.sgT=(d.sgT||0)+dt)>1.5)d.siege=null;
   if(d.siege&&(d.siege.gone||!hasProp(d.siege)||Math.hypot(...sub2(cpt(d.siege,d.x,d.y),d))>6))d.siege=null;
   if(!d.siege&&wbNow&&Math.hypot(...sub2(cpt(wbNow,d.x,d.y),d))<4)d.siege=wbNow;
   const wb=d.siege;
   if(wb&&Math.hypot(...sub2(cpt(wb,d.x,d.y),d))<d.r+.6){if(d.cd<=0){d.wind=s.wind;d.wt2=wb;d.wmv=0}tg=Math.atan2(cpt(wb,d.x,d.y)[1]-d.y,cpt(wb,d.x,d.y)[0]-d.x);d.wl=1}
   /* on its way to that section: to the middle of it */
   else if(wb){const gx=(wb.ax+wb.bx)/2-d.x,gy=(wb.ay+wb.by)/2-d.y,gl=Math.hypot(gx,gy)||1;mx=gx/gl;my=gy/gl;sp=s.spd*.75;tg=Math.atan2(gy,gx);d.wl=1}
   /* the bite starts early enough that it lands as the hunter runs in (allowing for how fast you're getting away), and
      it keeps running through it; between bites it stays on you instead of standing still */
   else if(d.cd<=0&&dist<biteFrom(d,dist,dx,dy)){d.wind=s.wind;d.wt2=d.wo=d.wf=null;tg=Math.atan2(dy,dx);
    /* a brachiosaurus plants its feet to rear up and stomp: it doesn't walk on through the wind-up */
    if(d.k==='bronto'){d.wrun=0;d.wmv=0}else{d.wrun=1;const m=pressIn(d,dist,dx,dy,1);if(m)[mx,my,sp]=m;d.wmv=!!m||d.mv}}
   else if(dist<s.reach+d.r+pR(d)){tg=Math.atan2(dy,dx);const m=pressIn(d,dist,dx,dy,.85);if(m)[mx,my,sp]=m}
   else{/* (no chase target yet, as when it comes straight off a hunt that got stuck: pick one now) */if((d.nt=(d.nt||0)-dt)<=0||d.gx==null){d.nt=.18+R()*.08;steer(d)}const gx=d.gx-d.x,gy=d.gy-d.y,gl=Math.hypot(gx,gy)||1;mx=gx/gl;my=gy/gl;
    if(d.sst>0){d.sst-=dt;const ux=mx;mx=mx*.35-my*d.sd;my=my*.35+ux*d.sd}
    if(d.los&&dist>2.2&&d.k!=='trike'){mx+=-dy/dist*.4*d.side;my+=dx/dist*.4*d.side}sp=d.k==='raptor'?stalkSp(d,dist):s.spd;
    const wa=wallAhead(d,mx,my);if(wa){sp=0;if(d.cd<=0){d.wind=s.wind;d.wt2=wa}if(wbNow)d.siege=wa;tg=Math.atan2(my,mx);d.wl=1}}
   if((d.pt2=(d.pt2||0)-dt)<=0){d.pt2=2;if(d.ld!==undefined&&dist>d.ld-.4&&dist>s.reach+d.r+1.2&&!d.wl)d.np=(d.np||0)+2;else d.np=0;d.ld=dist;d.wl=0;
    if(d.np>=6*WAW()){d.bored=6+R()*6;d.st='wander';d.np=0;d.ld=undefined;d.wt=0}}}
  /* nothing to do: rest, graze and travel (see wander) */
  else{d.st='wander';d.siege=null;d.wOn=wd=true;d.burst=d.stalk=0;d.stT=0;const f=wander(d,dt,!wasW);if(f!==null)tg=f}}
 const ox=wd?wx0:d.x,oy=wd?wy0:d.y;if(sp){let q=Math.hypot(mx,my)||1;mx/=q;my/=q;if(d.tame&&d.lvE)d.dgT=0;/* (getting out of lava: it has already picked a clear way) */else{/* round the others (crdSteer), or out of where it's wedged (crdFree); the turn off its way is eased in and out */
   let a0=Math.atan2(my,mx);if(G==='shadow'||G==='scav'){/* keeping its distance, waiting its turn: it curves round, no darting to and fro */const p=d.mA==null||now-d.mAt>.3?d.ang:d.mA;a0=d.mA=p+angD(a0,p)*Math.min(1,dt*4);d.mAt=now;mx=Math.cos(a0);my=Math.sin(a0)}
   const av=spikeAvoid(d,0,0),c=crdSteer(d,Math.atan2(my+av[1],mx+av[0]),sp,dt),h=d.st==='chase'&&dist<s.reach+d.r+pR(d)+.4?a0:crdFree(d,a0,sp,dt);
   if(h===null){sp=0;d.st='stand'}else{const w=angD(d.uT>0?h:c[0],a0);d.cS=angD((d.cS||0)+angD(w,d.cS||0)*Math.min(1,dt*(d.uT>0?9:4.5)),0);if(Math.abs(d.cS)<.02)d.cS=0;
    mx=Math.cos(a0+d.cS);my=Math.sin(a0+d.cS);d.cV=(d.cV??1)+(c[1]-(d.cV??1))*Math.min(1,dt*4);sp*=d.cV;const dg=dodge(d,mx,my);if(dg){mx=dg[0];my=dg[1]}}}
  tg=Math.atan2(my,mx);if(d.tame&&!d.lvE){const h=eruTurn(d,tg);if(h===null){sp=0;d.st='stand'}else if(h!==tg){tg=h;mx=Math.cos(h);my=Math.sin(h)}}
  move(d,mx*sp*dt,my*sp*dt)}
 const mvd=Math.hypot(d.x-ox,d.y-oy);d.mv=mvd>dt*(wd?.08:d.mv?.18:.25);d.run=wd?d.wv>s.wsp*1.45:sp>s.wsp*(d.run?1.25:1.5);if(d.k==='para'&&!d.baby&&dt>0){const v=mvd/dt;d.trot=d.mv&&v>(d.trot?1.35:1.6)&&v<(d.trot?3.5:3.2)}else if(horned(d.k)&&d.tame&&!d.baby&&dt>0)d.trot=d.mv&&mvd/dt>(d.trot?2.9:3.2);if(dt>0){d.vx=(d.x-ox)/dt;d.vy=(d.y-oy)/dt}
 if(sp){if(mvd<sp*dt*.3){d.stk=(d.stk||0)+dt;const ch=d.st==='chase'||d.st==='hunt'||d.st==='fight';if(d.stk>(ch?.3:.5)){d.stk=0;if(ch){d.sd=R()<.5?-1:1;d.sst=.45+R()*.3;d.nt=d.sst}else if(d.st==='flee')d.side=-d.side;else d.wt=0}}else d.stk=0}
 if(d.mv){const pw=d.wp;d.wp+=mvd/strideOf(d);if(Math.floor(pw*2)!==Math.floor(d.wp*2))step(d)}else d.it+=dt;
 if(tg!==null){const a0=d.ang;turn(d,tg,dt,wd&&!(d.wv>.05)?Math.min(s.tr,1.4):s.tr);
  /* turning on the spot (the stegosaurus swinging its tail round, anything facing a threat): it steps its feet round
     with the walk cycle instead of sliding round on the spot */
  const da=Math.abs(Math.atan2(Math.sin(d.ang-a0),Math.cos(d.ang-a0)));
  if(!d.mv&&da>dt*.3){const pw=d.wp;d.wp+=da*Math.max(.6,d.r)*.6/s.cyc;d.pivT=.18;if(Math.floor(pw*2)!==Math.floor(d.wp*2))step(d)}}
 if(d.pivT>0)d.pivT-=dt}

/* closing in on you to bite: straight at you, up to where its jaws are on you (BITE_IN of its reach in from the tip) and
   no further (and it picks its chase path afresh when it next needs one). f: share of its running speed. Returns [mx,my,speed], or null when it's already there or a wall's between */
const BITE_IN=.15;
/* how far out from your middle you begin, to a hunter at d: on your mount, its hide on that side, nose, flank or tail (P.rm: your
   mount, rideTick) */
const pR=d=>{const M=P.rm;if(!M||!P.mnt||P.fly)return P.r;const B=crdB(M),q=crdPt(d.x,d.y,P.x,P.y,Math.cos(P.ang),Math.sin(P.ang),B)-B.w;return Math.max(P.r,Math.hypot(d.x-P.x,d.y-P.y)-Math.max(0,q))};
function pressIn(d,dist,dx,dy,f){d.nt=0;const s=d.sp,cl=d.r+pR(d)+s.reach*(1-BITE_IN),gap=dist-cl;
 /* the speed eases off as it gets there and matches yours if you're edging away, so it settles in one smooth step
    instead of twitching between standing and running */
 const vr=((P.vx||0)*dx+(P.vy||0)*dy)/dist,sp=Math.min(s.spd*(d.brst>0?1.15:1)*f,Math.max(0,vr+Math.sqrt(Math.max(0,gap)*s.spd*8)));
 if(sp<s.wsp*(d.mv?.25:.6)||wallBetween(d))return null;
 const mx=dx/dist,my=dy/dist;if(wallAhead(d,mx,my))return null;return[mx,my,sp]}
/* how close you have to be for the hunter to start its bite: in reach, or near enough that it will have run the rest
   of the way in by the time the bite lands (less if you're getting away, more if you're coming at it) */
function biteFrom(d,dist,dx,dy){const s=d.sp,rch=s.reach+d.r+pR(d),cl=d.r+pR(d)+s.reach*(1-BITE_IN),vr=((P.vx||0)*dx+(P.vy||0)*dy)/dist;
 return Math.max(rch,cl+Math.max(0,Math.min(s.spd*1.4,s.spd-vr))*s.wind*.9)}
/* a raptor hunting from tall grass creeps in slowly and quietly, then bursts out: when it's close (STALK_D), when it has
   crept for STALK_T, when it's hit, or when it leaves the grass. The pack goes together. Returns the speed to move at */
const STALK_D=4.5,STALK_T=4;
function stalkSp(d,q){const s=d.sp;if(d.brst>0)return s.spd*1.15;
 /* each raptor decides as the hunt starts: in tall grass it stalks, out of it it just runs */
 if(!d.burst&&!d.stalk){if(inTall(d.x,d.y))d.stalk=1;else d.burst=1}
 if(d.stalk&&q>STALK_D&&(d.stT||0)<STALK_T&&!(d.hurt>0)){d.stT=(d.stT||0)+DT1;return s.wsp*.8}
 if(d.stalk){for(const o of dinos)if(o.g===d.g&&live(o)&&o.stalk&&near2(o,d)<10){o.burst=1;o.brst=1.4;o.stalk=0}d.burst=1;d.brst=1.4;d.stalk=0;vox(d,'C',24,{ids:PICK.raptorGo})}
 return s.spd}
const sub2=(q,d)=>[q[0]-d.x,q[1]-d.y];
function nearWalls(x,y,f){const ti=Math.floor(x),tj=Math.floor(y);for(let j=tj-2;j<=tj+2;j++)for(let i=ti-2;i<=ti+2;i++){if(i<0||j<0||i>=N||j>=N)continue;const L=pg[j*N+i];if(L)for(const p of L)if(WALL[p.k]&&!p.gone&&f(p))return p}return null}
function wallAhead(d,mx,my){return nearWalls(d.x,d.y,p=>{const[qx,qy]=cpt(p,d.x,d.y),ax=qx-d.x,ay=qy-d.y,q=Math.hypot(ax,ay);return q<d.r+.5&&(ax*mx+ay*my)/(q||1)>.15})}
function segX(ax,ay,bx,by,cx,cy,dx,dy){const r=(bx-ax)*(dy-cy)-(by-ay)*(dx-cx);if(Math.abs(r)<1e-9)return false;const t=((cx-ax)*(dy-cy)-(cy-ay)*(dx-cx))/r,u=((cx-ax)*(by-ay)-(cy-ay)*(bx-ax))/r;return t>=0&&t<=1&&u>=0&&u<=1}
/* on different cliff levels (more than half a level apart): nothing on the ground can bite, stomp or hit across that.
   Fliers and sea creatures aren't held to it */
function lvlGap(a,b){if((a.sp&&(a.sp.fly||a.sp.aq))||(b.sp&&(b.sp.fly||b.sp.aq))||!PHG)return false;return Math.abs(gz(a.x,a.y)-gz(b.x,b.y))>CTH*.5}
/* whether a ground animal notices this player at all: only on its own level (Tavis: predators shouldn't even acknowledge
   you on a cliff above them). One already on your heels keeps coming while you're both on the same ramp. How high the
   player is counts a climbed vine and a lookout's top. Fliers and sea creatures aren't held to it */
function seesLvl(d,p){if(!PHG||d.sp.fly||d.sp.aq)return true;if(p.perch)return false;
 const a=cliffH(d.x,d.y),b=p.climb?p.climb.h:cliffH(p.x,p.y);
 return Math.abs(a-b)<=CTH*.5||d.st==='chase'&&!p.climb&&followsRamp(d.x,d.y,a,p.x,p.y,b)}
function wallBetween(d){return nearWalls(d.x,d.y,p=>segX(d.x,d.y,P.x,P.y,p.ax,p.ay,p.bx,p.by))}
/* the wall section in the way to you that's nearest this creature (wallBetween gives the first it finds) */
function wallBetweenNear(d){let b=null,bd=1e9;nearWalls(d.x,d.y,p=>{if(segX(d.x,d.y,P.x,P.y,p.ax,p.ay,p.bx,p.by)){const c=cpt(p,d.x,d.y),q=Math.hypot(c[0]-d.x,c[1]-d.y);if(q<bd){bd=q;b=p}}return false});return b}
/* spike walls hurt, so creatures keep clear of them; not while breaking in (d.siege), when it goes for its section */
function spikeAvoid(d,ax,ay){if(d.siege||!walls.length)return[ax,ay];nearWalls(d.x,d.y,p=>{if(p.k!=='spike')return false;const c=cpt(p,d.x,d.y),ex=d.x-c[0],ey=d.y-c[1],q=Math.hypot(ex,ey),R=d.r+1.1;
 if(q<R&&q>1e-3){const w=(1-q/R)*2.5;ax+=ex/q*w;ay+=ey/q*w}return false});return[ax,ay]}
function hitWall(d,p){p.hp-=WD[d.k];if(P)(P.did||(P.did={})).wallHit=1;p.sh=.3;burst(p.x,p.y,p.k==='stonew'?'#a8a8a0':'#a7743f',7,8);nSndAt('wooden_ram',p.x,p.y,20,.8);if(p.k==='spike')damageDino(d,SPIKE_DMG,p.x,p.y,0);
 if(p.hp<=0&&!p.gone){p.gone=1;NAV.t=0;if(state==='play'&&Math.hypot(p.x-P.x,p.y-P.y)<9)toast(GATE[p.k]?'Gate broken':'Wall broken')}}
function step(d){footSnd(d);if(d.k==='compy'||(d.baby&&d.age<.8))return;const f=d.k==='rex'||d.k==='bronto'?.55:d.k==='trike'||d.k==='spino'||d.k==='pachyrhino'?.5:.2,a=d.ang+(Math.floor(d.wp*2)%2?1:-1)*PI/2;
 puff(d.x+Math.cos(a)*d.r*f,d.y+Math.sin(a)*d.r*f,'dust');
 if((d.k==='rex'||d.k==='bronto')&&state==='play'){const q=Math.hypot(d.x-P.x,d.y-P.y);if(q<12){shake=Math.max(shake,(d.k==='rex'?.22:.14)*(1-q/12));if(!SNDB.ft_claw)sfx('stomp',1-q/12)}puff(d.x,d.y,'dust')}}
/* ---------- signs of life: calls in the distance, so there's something to go and find ---------- */
/* sounds with a place: quieter with distance, panned to the side of the screen they come from. Returns the distance */
function sfxAt(k,x,y,range){if(!P)return 1e9;const d=Math.hypot(x-P.x,y-P.y);if(d>range)return d;const v=vw(x,y),q=vw(P.x,P.y),sx=((v[0]-v[1])-(q[0]-q[1]))*16;
 sfx(k,Math.pow(1-d/range,1.4)*.9+.1,Math.max(-1,Math.min(1,sx/((d+1)*22)))*.8);return d}
/* calls: each kind's sound, how far it carries (tiles), and how often a group calls (per second) */
const CALL={rex:['roarFar',80,1/45],bronto:['bellow',60,1/35],mammoth:['trumpet',55,1/40],aurochs:['low',45,1/45],para:['honk',60,1/40],pachy:['snort',30,1/50],stego:['bellow',45,1/55],spino:['bellow',50,1/50],trike:['snort',30,1/45],pachyrhino:['snort',34,1/45],raptor:['yip',40,1/30],imperobator:['yip',45,1/35],terrorbird:['screech',45,1/45],saber:['growl',30,1/50],quetz:['screech',70,1/35],ptero:['screech',35,1/50]};
let callCd=0;
function callsTick(dt){callCd-=dt;if(state!=='play'||callCd>0)return;const seen=new Set;
 for(const d of dinos){const c=CALL[d.k];if(!c||!live(d)||d.baby||seen.has(d.g))continue;seen.add(d.g);
  if(d.stalk)continue;const rate=c[2]*(d.k==='raptor'&&dark()>.5?2.5:1)*(d.goal==='prey'||d.st==='chase'?2:1);if(R()>=rate*dt)continue;
  let q=vox(d,d.sp.carn&&Math.random()<.35?'R':'C',c[1]);if(q<0)q=sfxAt(c[0],d.x,d.y,c[1]);if(q>c[1])continue;callCd=3+R()*3;
  break}}
/* ---------- sea reptiles ---------- */
/* ---------- the food chain (see the hunting plan): who eats whom, hunger, and how prey answers back ----------
   hun: 0 full .. 1 starving. A predator hunts once past HUNGRY, eats for a while after a kill, then stays full a few
   minutes. r: hunger gained a second; b: hunger a mouthful takes off; m: meat a mouthful takes; ft: seconds a mouthful */
const TERR_W=8,TERR_C=5,HUNGRY=.45,CLOSE=2.5,CARC_T=480,BONE_T=720,ACT=WPAR[3];
const HUN={rex:{r:.005,b:.13,m:1,ft:2.2},raptor:{r:.003,b:.2,m:.7,ft:1.6},saber:{r:.0026,b:.18,m:.8,ft:1.7},imperobator:{r:.003,b:.2,m:.7,ft:1.6},terrorbird:{r:.003,b:.2,m:.7,ft:1.5},compy:{r:.004,b:.3,m:.25,ft:1.1},
 ptero:{r:.0035,b:.3,m:.35,ft:1.4},krono:{r:.0022,b:.12,m:1,ft:2},spino:{r:.0024,b:.12,m:1,ft:2},elasmo:{r:.003,b:.2,m:.6,ft:1.8},leeds:{r:.004,b:.1,m:0,ft:0}};/* leeds: fish only, swallowed whole (10 leedsFeed) */
/* the Food chain tab: prey each hunter will go after (fish are handled by the sea code) */
const DIET={rex:{trike:1,raptor:1,compy:1,para:1,pachy:1,stego:1},raptor:{compy:1,trike:1,para:1,pachy:1,santuccimeryx:1,terrorbird:1},compy:{santuccimeryx:1},saber:{mammoth:1,aurochs:1,pachyrhino:1,compy:1},imperobator:{aurochs:1,compy:1},terrorbird:{santuccimeryx:1,compy:1,para:1,raptor:1},ptero:{compy:1},krono:{elasmo:1,leeds:1},spino:{compy:1}};
/* the ones that also go for the player (when hungry, provoked, or you walk right up to them) */
const PCHASE={raptor:1,rex:1,saber:1,imperobator:1,terrorbird:1,ptero:1,krono:1,spino:1,elasmo:1};
/* pecking order at a carcass and who counts as "bigger" */
const RANK={quetz:2,compy:0,ptero:1,elasmo:1,raptor:2,saber:2,imperobator:2.2,terrorbird:2.4,para:2,pachy:2,trike:3,stego:3,mammoth:3,aurochs:3,pachyrhino:3,archelon:3,santuccimeryx:1,rex:4,spino:3.5,krono:4,bronto:5};
/* land dinosaurs that will swim, and how far from shore (tiles) */
const SWIM={spino:3.5,bronto:3,mammoth:2.5,aurochs:1.6,pachyrhino:1.2,santuccimeryx:.4,rex:2,para:2,raptor:1.4,trike:1.4,saber:1.4,imperobator:1.2,stego:.8,pachy:.8,compy:.4};
const dSwimOk=(e,x,y)=>{const r=SWIM[e.k];if(!r||land(x,y)||x<2||y<2||x>N-2||y>N-2)return false;const i=Math.floor(x),j=Math.floor(y);if(!(NEAR&&NEAR[j*N+i]))return false;return -SDw(x,y)<r};
const HERB={trike:1,mammoth:1,aurochs:1,pachyrhino:1,santuccimeryx:1,bronto:1,para:1,pachy:1,stego:1},BIG={rex:1,krono:1,spino:1};
/* most of each kind alive at once round the player */
const CAP={quetz:1,compy:14,trike:9,para:12,pachy:8,stego:6,spino:2,bronto:5,ptero:3,elasmo:4,leeds:1,krono:2,mammoth:8,aurochs:10,pachyrhino:10,santuccimeryx:10,saber:3,imperobator:4,terrorbird:2,raptor:9,rex:1};
let carcs=[],schools=[],flocks=[];
/* spacing by world size: SPF/SPN the nearest and farthest a new group appears, DESP where creatures far from you are
   removed, GM how many more groups are kept round you (over a bigger ring, so fewer per area: they're spread out) */
const SPF=WPAR[4],SPN=WPAR[5],DESP=WPAR[6],GM=WPAR[7];
const gN=n=>Math.round(n*GM);
const live=o=>!!o&&!o.dead&&!o.dying;
const near2=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
/* a parasaurolophus that spots a predator stops, throws its head up and honks; its herd and any other herd in earshot
   stampede away from the danger, and compys nearby scatter too. You hear it from a long way off */
let paraSeen=0;
function paraAlarm(d,th){if(d.goal==='flee'&&d.tgt===th)return;const src=th||P;
 const heard=dinos.some(o=>o!==d&&o.k==='para'&&live(o)&&o.callCd>6&&near2(o,d)<16);
 if(!(d.callCd>0)&&!heard){d.call=.9;d.callCd=8;const pd=Math.hypot(d.x-P.x,d.y-P.y);if(state==='play'&&pd<40){if(vox(d,'A',40)<0){sfx('honk',Math.max(.2,1-pd/40));setTimeout(()=>sfx('honk',Math.max(.15,.8-pd/40)),380)}}
  if(state==='play'&&!paraSeen&&pd<30){paraSeen=1;}}
 setG(d,'flee',th,4.5+R()*2);
 for(const o of dinos){if(o===d||!live(o))continue;const q=near2(o,d);
  if(o.k==='para'&&q<16&&o.goal!=='flee')setG(o,'flee',th,4+R()*2.5);
  else if(o.k==='compy'&&q<10&&o.goal!=='feed')setG(o,'flee',th,2+R())}}
/* the pachycephalosaurus: warn (face you, bob and snort), then charge head-down, steering only a little so you can
   sidestep. Contact is a headbutt that throws you back and dazes you; a wall in the way takes the ram instead (two
   break a gate). Sparring partners charge each other and clash. Returns [mx,my,speed,facing] */
/* the stegosaurus: when something threatening comes close (you, or a predator), it turns slowly to put its tail
   toward it; anything beside or behind it within the tail's reach gets swung at (a wind-up, then the sweep). Its face
   is the safe side, if you can stay in front of the turn. Returns [mx,my,speed,facing], or null to carry on as usual */
/* the thagomizer tip sits about 2.1 tiles behind the stegosaurus' middle (47 model units, 22.6 to a tile) */
const STEGO_TIP=2.1;
function stegoTail(d,dt,pl,dist){const s=d.sp;let T=null,td=1e9;
 if(pl&&dist<(d.prov>0?7:4.2)&&land(P.x,P.y)){T=P;td=dist}
 for(const o of dinos){if(o===d||!live(o)||!o.sp.carn||o.k==='compy'||o.sp.fly||o.sp.aq)continue;const q=near2(o,d);if(q<5&&q<td){T=o;td=q}}
 if(!T){d.tw=0;return null}
 const a=Math.atan2(T.y-d.y,T.x-d.x),rel=Math.atan2(Math.sin(a-d.ang),Math.cos(a-d.ang)),tr=T===P?pR(d):T.r,reach=STEGO_TIP+tr;d.st='guard';
 if(d.tw>0){d.tw-=dt;if(d.tw<=0){d.bite=.3;d.cd=s.cool;nSndAt('steg_tail',d.x,d.y,18,.9);voxCd(d,'T',1.2,24);const q=Math.hypot(T.x-d.x,T.y-d.y),r2=Math.atan2(Math.sin(a-d.ang),Math.cos(a-d.ang));
   const be=PI-Math.abs(r2);if(be<.85&&q>.45&&q<reach+.15-.3*Math.min(1,be/.75)){if(T===P){if(!wallBetween(d))stegoHit(d)}else bite(d,T)}}return[0,0,0,null]}
 if(Math.abs(rel)>PI-.6&&Math.hypot(T.x-d.x,T.y-d.y)<reach-.1&&d.cd<=0){d.tw=s.wind;return[0,0,0,null]}
 return[0,0,0,a+PI]}
function stegoHit(d){if(P.iv>0||!P.alive)return;hitPlayer(d);if(!P.alive)return;const ax=P.x-d.x,ay=P.y-d.y,q=Math.hypot(ax,ay)||1;P.kbx=ax/q*1.2;P.kby=ay/q*1.2;P.kbt=.22;shake=Math.max(shake,.5)}
/* the aurochs bull keeps watch over his herd. Come close (to him, or to his cows and calves) and he turns to face you,
   lowers his horns, paws the ground and snorts: that's the warning. Stay, come closer, or run about near the herd and
   his temper rises until he charges: a straight rush that gores and throws you if it connects. Then he walks back to the
   herd and, if you're still about, warns again, quicker to anger the second time. Back off and he settles */
const BULLSP=Object.assign({},SP.aurochs,{hp:46,dmg:26,r:.7,sh:20,hz:32,kb:.05,spd:3.8,reach:1.3}),BULL_W=9,BULL_WH=6,BULL_C=3.8;
let bullSeen=0;
function bullSet(e){e.bull=1;e.sp=BULLSP;e.r=BULLSP.r;e.mdk='aurochsB';if(e.hp===SP.aurochs.hp)e.hp=BULLSP.hp}
function herdOf(d){let cx=0,cy=0,n=0,near=1e9;for(const o of dinos)if(o!==d&&o.g===d.g&&live(o)){cx+=o.x;cy+=o.y;n++;near=Math.min(near,Math.hypot(P.x-o.x,P.y-o.y))}return n?{x:cx/n,y:cy/n,n,near}:{x:d.x,y:d.y,n:0,near:1e9}}
function bullThink(d,pl,dist){if(d.bw||!pl||d.bcd>0||!land(P.x,P.y)||d.goal==='fight')return;const h=herdOf(d);
 if(dist<BULL_W||h.near<BULL_WH){d.bw={st:'warn',t:0,ang:d.bAng||0,sn:.4,pw:.2,out:0};d.bAng=0;setG(d,null);(vox(d,'A',22,{max:2.2})<0&&sfxAt('snort',d.x,d.y,20));
  if(!bullSeen&&dist<14){bullSeen=1;toast('An aurochs bull is warning you off his herd. Back away, or he charges.')}}}
function bullMove(d,dt,pl,dist){const W=d.bw,s=d.sp,h=herdOf(d),ax=P.x-d.x,ay=P.y-d.y,q=Math.hypot(ax,ay)||.001;W.t+=dt;
 if(!pl){d.bw=null;return[0,0,0,null]}
 if(W.st==='warn'){d.st='warn';const inZ=dist<BULL_W+1||h.near<BULL_WH+1;
  /* temper: rises faster the closer you are, if you run, or if you're in among the cows; falls once you back off */
  if(inZ){const cl=1-Math.min(1,Math.max(0,(dist-BULL_C)/(BULL_W-BULL_C)));W.ang+=dt*(.14+.42*cl+(P.run&&P.mv?.3:0)+(h.near<3.5?.35:0));W.out=0}
  else{W.ang-=dt*.45;W.out+=dt;if(W.out>1.6&&W.ang<=0){d.bw=null;d.bcd=2;return[0,0,0,null]}}
  W.ang=Math.max(0,W.ang);
  if((W.ang>=1||dist<BULL_C)&&W.t>.9){W.st='charge';W.t=0;W.dx=ax/q;W.dy=ay/q;(vox(d,'R',40)<0&&sfxAt('low',d.x,d.y,40));if(dist<10)shake=Math.max(shake,.25);return[0,0,0,Math.atan2(ay,ax)]}
  /* he paws the ground and snorts now and then */
  if((W.pw-=dt)<=0){W.pw=.75+R()*.4;puff(d.x+Math.cos(d.ang)*d.r*.9,d.y+Math.sin(d.ang)*d.r*.9,'dust');{const q=sPos(d.x,d.y,16);if(q&&AC&&!muted)sPlay(sPick('paw',PICK.paw),q[0]*.7*vjit(),q[1],.9*pjit('paw',.1),0,1.2)}}
  if((W.sn-=dt)<=0){W.sn=1.6+R()*1.2;d.toss=.5;(vox(d,'A',22,{max:2.2})<0&&sfxAt('snort',d.x,d.y,20))}
  /* and keeps himself between you and the herd */
  let mx=0,my=0,sp=0;if(h.n){const hx=P.x-h.x,hy=P.y-h.y,hl=Math.hypot(hx,hy)||1,gx=h.x+hx/hl*Math.min(3,hl*.5),gy=h.y+hy/hl*Math.min(3,hl*.5),ex=gx-d.x,ey=gy-d.y,el=Math.hypot(ex,ey);
   if(el>1.2){mx=ex/el;my=ey/el;sp=s.wsp*(el>4?1.6:1)}}
  return[mx,my,sp,sp?null:Math.atan2(ay,ax)]}
 if(W.st==='charge'){d.st='charge';const k=Math.min(1,dt*.9);W.dx+=(ax/q-W.dx)*k;W.dy+=(ay/q-W.dy)*k;const l=Math.hypot(W.dx,W.dy)||1;W.dx/=l;W.dy/=l;
  const wa=wallAhead(d,W.dx,W.dy);
  if(wa){hitWall(d,wa);if(dist<8)shake=Math.max(shake,.3);puff(d.x+W.dx*.6,d.y+W.dy*.6,'dust');nudge(d,-W.dx*.6,-W.dy*.6);d.bite=.3;W.st='back';W.t=-.5;return[0,0,0,null]}
  if(dist<s.reach+d.r+P.r&&!wallBetween(d)){bullHit(d,W);d.bite=.3;W.st='back';W.t=-.6;return[0,0,0,null]}
  /* past you, or out of steam: he skids to a stop */
  if(W.t>2.6||(W.dx*ax+W.dy*ay<0&&q>1.5)){puff(d.x,d.y,'dust');W.st='back';W.t=-.4;return[0,0,0,null]}
  return[W.dx,W.dy,s.spd*1.15,null]}
 /* back to the herd, then a breather before he warns again */
 d.st='wander';if(W.t<0)return[0,0,0,Math.atan2(ay,ax)];const ex=h.x-d.x,ey=h.y-d.y,el=Math.hypot(ex,ey)||1;
 if(W.t>4||!h.n||el<2.5){d.bw=null;d.bcd=1.5+R();d.bAng=.45;return[0,0,0,null]}
 return[ex/el,ey/el,s.wsp*1.3,null]}
function bullHit(d,W){if(P.iv>0||!P.alive)return;hitPlayer(d);if(!P.alive)return;const ax=P.x-d.x,ay=P.y-d.y,q=Math.hypot(ax,ay)||1,bx=ax/q+W.dx,by=ay/q+W.dy,bl=Math.hypot(bx,by)||1;
 P.kbx=bx/bl*2.2;P.kby=by/bl*2.2;P.kbt=.3;P.stun=.8;shake=Math.max(shake,.55);nSnd('player_rammed',.7);ftext(P.x,P.y,'Gored','#ffe08a',24)}
let pachySeen=0;
function pachyRam(d,dt,pl,dist){const R0=d.ram,s=d.sp,T=R0.tg===P?P:R0.tg,ax=T.x-d.x,ay=T.y-d.y,q=Math.hypot(ax,ay)||.001;R0.t-=dt;
 if(R0.tg===P?!seesLvl(d,P):!live(T)){d.ram=null;return[0,0,0,null]}
 if(R0.st==='warn'){d.st='warn';if(R0.t<=0){if(pl&&dist<8&&land(P.x,P.y)){R0.st='charge';R0.t=2.6;R0.dx=ax/q;R0.dy=ay/q;if(!pachySeen&&dist<12){pachySeen=1;}}else{d.ram=null;d.tcd=3}}return[0,0,0,Math.atan2(ay,ax)]}
 /* charge (at you) or spar (at a rival): locked heading, turning a little toward the target */
 const k=Math.min(1,dt*(R0.st==='spar'?2.5:1.1));if(R0.dx==null){R0.dx=ax/q;R0.dy=ay/q}R0.dx+=(ax/q-R0.dx)*k;R0.dy+=(ay/q-R0.dy)*k;const l=Math.hypot(R0.dx,R0.dy)||1;R0.dx/=l;R0.dy/=l;
 d.st='charge';const wa=wallAhead(d,R0.dx,R0.dy);
 if(wa){hitWall(d,wa);if(dist<8)shake=Math.max(shake,.3);puff(d.x+R0.dx*.5,d.y+R0.dy*.5,'dust');nudge(d,-R0.dx*.6,-R0.dy*.6);d.bite=.3;d.ram=null;d.tcd=2.2+R()*1.2;return[0,0,0,null]}
 if(R0.st==='spar'){const o=T;if(q<d.r+o.r+.75){nSndAt('player_rammed',d.x,d.y,20,.8);puff((d.x+o.x)/2,(d.y+o.y)/2,'dust');for(const e of[d,o]){const bx=e.x-(d.x+o.x)/2,by=e.y-(d.y+o.y)/2,bl=Math.hypot(bx,by)||1;nudge(e,bx/bl*.9,by/bl*.9);e.ram=null;e.sparCd=30+R()*35;e.bite=.3}return[0,0,0,null]}
  if(R0.t<=0){d.ram=null;d.sparCd=20;return[0,0,0,null]}return[R0.dx,R0.dy,s.spd*.8,null]}
 if(pl&&dist<s.reach+d.r+P.r&&!wallBetween(d)){pachyHit(d);d.ram=null;d.bite=.3;d.tcd=7+R()*4;setG(d,'flee',null,1.4);return[0,0,0,null]}
 if(R0.t<=0||!pl||(R0.dx*ax+R0.dy*ay<0&&q>1.4)){d.ram=null;d.tcd=3.5;return[0,0,0,null]}
 return[R0.dx,R0.dy,s.spd,null]}
function pachyHit(d){if(P.iv>0||!P.alive)return;hitPlayer(d);if(!P.alive)return;const ax=P.x-d.x,ay=P.y-d.y,q=Math.hypot(ax,ay)||1;
 P.kbx=ax/q*1.5;P.kby=ay/q*1.5;P.kbt=.22;P.stun=.7;shake=Math.max(shake,.45);nSnd('player_rammed',.65);ftext(P.x,P.y,'Dazed','#ffe08a',24)}
function setG(d,g,t,time){d.goal=g;d.tgt=t||null;d.gt=time||0;if(!g){d.wo=null;d.wf=null}}
function packSize(d,R){let n=0;for(const o of dinos)if(o.k===d.k&&o.g===d.g&&live(o)&&near2(o,d)<R)n++;return n}
function herdNear(o,R){for(const q of dinos)if(q!==o&&q.k===o.k&&live(q)&&near2(q,o)<R)return true;return false}
/* could d bring o down? raptors count their pack before taking on a triceratops, and only a lone one;
   a saber-tooth only takes a mammoth that has wandered from its herd */
function canTake(d,o){if(!live(o)||lvlGap(d,o)||uphill(d,o.x,o.y)||!DIET[d.k]||!(DIET[d.k][o.k]||(o.baby&&BABYEAT[d.k]))||o.tame&&(o.own?paraHome(o)||ridden(o):o.mode!=='follow'&&inPen(o)))return false;/* (one being ridden: they go for its rider) */
 /* a baby with its herd close by is guarded; one that has strayed is fair game */
 if(o.baby)return!herdNear(o,d.k==='rex'?2.5:4.5);
 if(d.k==='compy')return o.k==='santuccimeryx'&&packSize(d,6)>=2;
 if(d.k==='raptor'&&o.k==='trike')return packSize(d,6)>=3&&!herdNear(o,5);
 /* raptors and terror birds: a pack of three or more raptors takes on a terror bird; a terror bird picks off a raptor
    caught on its own, away from its pack */
 if(d.k==='raptor'&&o.k==='terrorbird')return packSize(d,6)>=3;
 if(d.k==='terrorbird'&&o.k==='raptor')return!herdNear(o,6);
 /* the imperobator: hunts in pairs, trailing an aurochs herd and taking one that strays from it */
 if(d.k==='terrorbird'&&o.k==='para')return!herdNear(o,6);
 /* compys that wander onto the frozen island are prey for its hunters too: easy pickings, alone or in a pair */
 if(o.k==='compy'&&(d.k==='imperobator'||d.k==='saber'))return true;
 if(d.k==='imperobator')return packSize(d,8)>=2&&!herdNear(o,5);
 if(d.k==='saber'&&(o.k==='mammoth'||o.k==='aurochs'||o.k==='pachyrhino'))return!herdNear(o,5);
 return true}
/* something of higher rank is already eating here */
function outranked(d,c){for(const o of dinos)if(o!==d&&live(o)&&o.goal==='feed'&&o.tgt===c&&RANK[o.k]>RANK[d.k])return true;return false}
/* a big ground creature close by: pterodactyls on the ground keep clear of them */
function bigNear(p,R){for(const o of dinos)if(live(o)&&!o.sp.fly&&!o.sp.aq&&RANK[o.k]>=2&&near2(o,p)<R)return true;return false}
/* what d reacts to: compys run from anything bigger, raptors from the T-rex; plant-eaters stand up to a predator that
   is hunting near them (one busy eating is left alone) */
function threat(d,o,q){const k=d.k;
 if(k==='para')return o.sp.carn&&o.k!=='compy'&&o.goal!=='feed'&&q<8;
 if(k==='compy')return o.k!=='compy'&&o.k!=='santuccimeryx'&&(o.goal==='feed'?q<1.8:q<3.5);
 if(k==='raptor')return(o.k==='rex'||o.k==='spino')&&q<7||o.k==='terrorbird'&&o.goal==='prey'&&o.tgt===d&&packSize(d,6)<3&&q<7;/* a lone raptor runs from a terror bird that's after it */
 if(k==='santuccimeryx')return o.sp.carn&&o.goal!=='feed'&&q<9;
 if(HERB[k]){if(!o.sp.carn||o.k==='compy'||o.goal==='feed')return false;const R0=k==='trike'?4.5:k==='pachyrhino'?6.5:k==='mammoth'?7:k==='aurochs'?6.5:2.8;
  /* one hunting their kind, or one that walks right into them */
  return q<R0&&((o.goal==='prey'&&o.tgt&&o.tgt.k===k)||q<R0*.55)}
 return false}
/* hunger and timers every frame; the decisions a few times a second, and only near the player */
function foodTick(d,dt,dx,dy,dist,pl){if(d.tame)return;const h=HUN[d.k];if(h)d.hun=Math.min(1,d.hun+h.r*dt);
 d.gt-=dt;d.guard-=dt;d.prov-=dt;d.calm-=dt;d.gu-=dt;d.rivCd=(d.rivCd||0)-dt;
 d.unT-=dt;d.terrCd-=dt;if(d.goal&&d.gt<=0&&d.goal!=='feed'&&d.goal!=='scav'){if(d.goal==='prey'||d.goal==='fish')d.gu=6;if(d.goal==='fight')d.calm=7;setG(d,null)}
 /* every two seconds: is the chase closing in, is the flight getting anywhere? Twice not, and it gives up */
 if(d.goal&&(d.pgt=(d.pgt||0)-dt)<=0){d.pgt=2;const G=d.goal,t=d.tgt;let m=null;
  if((G==='prey'||G==='fight')&&live(t))m=near2(t,d);else if(G==='fish'&&t&&t.f.length){const f=nearFish(t,d.x,d.y);m=Math.hypot(f.x-d.x,f.y-d.y)}else if(G==='flee')m=-Math.hypot(d.x-(d.px??d.x),d.y-(d.py??d.y));
  if(m!==null){const near=G!=='flee'&&m<d.sp.reach+d.r+(t.r||0)+.6;if(!near&&d.pm!=null&&d.pg2===G&&(G==='flee'?m>-.6:m>d.pm-.5))d.np2=(d.np2||0)+1;else d.np2=0;
   if(d.np2>=2){d.np2=0;if(G==='flee')d.side=-d.side;else d.gu=8;if(G==='fight')d.calm=7;setG(d,null)}}
  d.pm=m;d.pg2=G;d.px=d.x;d.py=d.y}

 if(Math.abs(dx)<ACT&&Math.abs(dy)<ACT){if((d.th-=dt)<=0){d.th=.4+R()*.3;(d.sp.aq?thinkSea:d.sp.fly?thinkFly:think)(d,dist,pl)}}
 else if(d.goal)setG(d,null)}
function think(d,dist,pl){const k=d.k,s=d.sp,G=d.goal;
 /* a baby: runs from any hunter close by, or from you if you come too near (or run at it) */
 if(d.baby){let th=null,td=1e9;for(const o of dinos){if(o===d||!live(o)||o.sp.aq||o.sp.fly||!o.sp.carn)continue;const q=near2(o,d);if(q<8&&q<td){td=q;th=o}}
  if(pl&&dist<(P.run?5.5:3.2)&&dist<td&&!calfCalm(d)){th=P;td=dist}
  if(th&&G!=='flee')setG(d,'flee',th===P?null:th,2+R()*1.5);return}
 /* danger first */
 let th=null,td=1e9;
 for(const o of dinos){if(o===d||!live(o)||o.sp.aq||o.sp.fly)continue;const q=near2(o,d);if(q<9&&q<td&&threat(d,o,q)){td=q;th=o}}
 if(k==='compy'&&pl&&dist<3.4&&dist<td&&!(d.mad>0)){th=P;td=dist}/* (not while angry: then it comes for you) */
 if(k==='santuccimeryx'&&pl&&dist<(P.run?9:6)&&dist<td){th=P;td=dist}
 if(th){const tt=th===P?null:th;
  if(k==='para'){paraAlarm(d,tt);return}
  if(k==='santuccimeryx'){merAlarm(d,tt,td);return}
  if(k==='stego')return;
  if(k==='pachy'){d.ram=null;const rch=s.reach+d.r+(th.r||.2)+1.2;if(th.k==='rex'||th.k==='spino')setG(d,'flee',tt,4);else if(td<rch)setG(d,'fight',tt,3);return}
  if(HERB[k]){if(d.calm>0&&G!=='fight')return;const rch=s.reach+d.r+(th.r||.2)+1.2;
   if(k==='trike'){if(G!=='fight')setG(d,'fight',tt,5)}
   else if(k==='aurochs'){if(d.bull){d.bw=null;if(G!=='fight')setG(d,'fight',tt,5)}else if(G!=='flee')setG(d,'flee',tt,3+R())}
   /* pachyrhinosaurus: the herd stands its ground; adults bunch up round their young, facing out, and charge
      anything that comes right up; one caught alone runs */
   else if(k==='pachyrhino'){if(!herdNear(d,6))setG(d,'flee',tt,4);else if(td<rch)setG(d,'fight',tt,4);else if(G!=='fight')setG(d,'bunch',tt,3)}
   else if(k==='mammoth'){if(!herdNear(d,6))setG(d,'flee',tt,4);else if(td<rch)setG(d,'fight',tt,4);else if(G!=='fight')setG(d,'bunch',tt,3)}
   else if(td<rch)setG(d,'fight',tt,3);
   return}
  setG(d,'flee',tt,k==='compy'?1.4+R():3+R()*2);return}
 /* a mother with her baby: come too close to it and she charges you (a parasaurolophus sounds the alarm and the
    herd hurries off); a hunter near it and a triceratops or stegosaurus mother goes for the hunter */
 /* aurochs: the bull deals with you; the cows just move off if you come close or run at them */
 if(k==='aurochs'){if(d.bull)bullThink(d,pl&&!WPEACE(),dist);else if(pl&&G!=='flee'&&(dist<3.6||(P.run&&P.mv&&dist<6))){setG(d,'flee',null,2+R()*1.5);return}}
 /* a brachiosaurus doesn't guard its young the way other herds do: it just stomps whatever comes too close to it, you
    or a hunter, and doesn't go after anything */
 if(k==='bronto'&&!d.baby&&!(d.calm>0)){const near=d.r+2.2;if(pl&&dist<near&&!lvlGap(d,P))d.mad=Math.max(d.mad,1.4);
  else if(G!=='fight')for(const o of dinos){if(!live(o)||!o.sp.carn||o.sp.fly||o.sp.aq||lvlGap(d,o))continue;if(near2(o,d)<near+o.r){setG(d,'fight',o,1.6);break}}}
 if(BABY[k]&&!d.baby&&k!=='aurochs'&&k!=='bronto'){const kid=myKid(d),nst=d.nest&&d.nest.eggs>0?d.nest:null;for(const T of[kid,nst]){if(!T)continue;
  if(pl&&!(d.calm>0)&&!lvlGap(T,P)&&!lvlGap(d,P)&&!calfCalm(d)){const q=Math.hypot(P.x-T.x,P.y-T.y);if(q<(k==='para'?5.5:T===nst?3.8:4.2)){/* not across a cliff (Tavis: mothers jumped a level to attack) */
   if(k==='para'){if(G!=='flee')paraAlarm(d,null)}else{d.mad=Math.max(d.mad,6);if(k==='stego')d.prov=12;if(!(d.warnT>0)){d.warnT=8;(vox(d,'A',CALL[k][1])<0&&sfxAt(CALL[k][0],d.x,d.y,CALL[k][1]))}}return}}
  if(k!=='para'&&G!=='fight'){for(const o of dinos){if(!live(o)||!o.sp.carn||o.sp.fly||o.sp.aq||lvlGap(o,T))continue;if(near2(o,T)<6){setG(d,'fight',o,6);return}}}}}
 if(k==='pachy'&&!d.ram&&G!=='flee'&&G!=='fight'){
  if(pl&&!WPEACE()&&!(d.tcd>0)&&dist<5.5&&land(P.x,P.y)){d.ram={st:'warn',t:1.1,tg:P};vox(d,'A',22,{max:2.4});return}
  if(!(d.sparCd>0)&&(!pl||dist>10)&&R()<.05){for(const o of dinos)if(o!==d&&o.k==='pachy'&&live(o)&&!o.ram&&!o.goal&&!(o.sparCd>0)){const q=near2(o,d);if(q>2.2&&q<7){d.ram={st:'spar',t:3,tg:o};o.ram={st:'spar',t:3,tg:d};break}}}}
 if(k==='para'&&pl&&G!=='flee'&&(dist<3.2||(P.run&&dist<5.5))){for(const o of dinos)if(o.k==='para'&&live(o)&&near2(o,d)<9&&o.goal!=='flee')setG(o,'flee',null,2.5+R()*1.5);return}
 if(HERB[k]&&!G&&!d.baby)for(const o of dinos)if(o.goal==='shadow'&&live(o)&&o.tgt&&o.tgt.g===d.g&&near2(o,d)<15){
  if(!(d.unT>0)&&d.wm==='rest')d.wtm=Math.min(d.wtm??9,.6+R());d.unT=8;d.unX=o.x;d.unY=o.y;break}
 if(G==='flee'||G==='fight'||G==='bunch'||HERB[k])return;
 if(RIVAL[k]&&rivalCheck(d,G))return;
 /* food: keep eating while there's meat and room for it; keep chasing while the prey is still worth it */
 if(G==='feed'){const c=d.tgt;if(c&&c.meat>.05&&!c.fade&&d.hun>.04&&!(k!=='compy'&&outranked(d,c)))return;setG(d,null)}
 if(G==='fish'){if(d.tgt&&d.tgt.f.length&&d.hun>.05)return;setG(d,null)}
 if(G==='prey'){if(canTake(d,d.tgt)&&near2(d,d.tgt)<s.aggro*2)return;setG(d,null);d.gu=6}
 if(G==='raid'){const n=d.tgt;if(n&&n.eggs>0&&!n.gone&&!(live(n.mom)&&n.mom.nest===n&&near2(n.mom,n)<3.2)&&d.hun>.05)return;setG(d,null);d.gu=4}
 /* a follower: you, close by, when it's hungry or riled, still come first (the chase code below handles you) */
 const fol=FOLLOW[k]?followPick(d):null;
 if(fol&&PCHASE[k]&&pl&&!WPEACE()&&dist<s.aggro*WAW()&&(d.hun>=HUNGRY||d.prov>0||dist<CLOSE+d.r+.5||(k==='rex'&&dist<TERR_W))){if(G)setG(d,null);return}
 if(d.hun<HUNGRY){if(G==='scav')setG(d,null);if(fol){if(G!=='shadow'||d.tgt!==fol)setG(d,'shadow',fol,30)}else if(G==='shadow')setG(d,null);return}
 if((k==='compy'||k==='raptor')&&d.gu<=0&&!(PCHASE[k]&&pl&&dist<s.aggro))for(const n of nests){if(n.eggs<=0||n.gone||near2(n,d)>16||(k==='compy'&&n.k==='compy'))continue;if(live(n.mom)&&n.mom.nest===n&&near2(n.mom,n)<4.5)continue;
  setG(d,'raid',n,18);for(const o of dinos)if(o!==d&&o.k===k&&o.g===d.g&&live(o)&&!o.goal)setG(o,'raid',n,18);return}
 if(k==='spino'&&d.gu<=0&&!(pl&&dist<s.aggro)){const sc=spinoSchool(d);if(sc){setG(d,'fish',sc,16);return}}
 let bc=null,bcd=k==='compy'?22:12,wc=null,wcd=22;
 for(const c of carcs){if(c.meat<=.05||c.fade||c.aq||lvlGap(d,c))continue;const q=near2(c,d);if(q<bcd&&!outranked(d,c)&&!(k==='compy'&&c.by&&live(c.by)&&c.by.goal==='feed'&&c.by.tgt===c)){bcd=q;bc=c}else if(k==='compy'&&q<wcd){wcd=q;wc=c}}
 let bp=null,bpd=Math.min(bcd,(s.aggro||8)*1.3);
 if(d.gu<=0&&DIET[k])for(const o of dinos){if(o===d||o.sp.fly||o.sp.aq)continue;const q=near2(o,d);{const qe=o.baby?q*.6:q;if(qe<bpd&&canTake(d,o)){bpd=qe;bp=o}}}
 /* the player counts as prey too, and the closest wins: the chase code below handles you */
 if(PCHASE[k]&&pl&&dist<s.aggro&&dist<Math.min(bcd,bp?bpd:1e9)){if(G)setG(d,null);return}
 if(bp&&(!bc||bpd<bcd)){setG(d,'prey',bp,14);
  if(k==='raptor')for(const o of dinos)if(o!==d&&o.k==='raptor'&&o.g===d.g&&live(o)&&o.goal!=='feed'&&near2(o,d)<8)setG(o,'prey',bp,14)}
 else if(bc)setG(d,'feed',bc,0);
 else if(wc)setG(d,'scav',wc,0);
 /* hungry, nothing in reach: keep close to the herd and wait for a chance */
 else if(fol){if(G!=='shadow'||d.tgt!==fol)setG(d,'shadow',fol,30)}
 else if(G==='shadow')setG(d,null)}
/* at a carcass: wait your turn round the edge, or step up and eat */
function mouthOf(md){const A=md&&md.fr[FL.eat];if(!A)return null;let mx=-1e9;for(let i=0;i<A.n;i++){const b=i*16,pt=A.D[b+13];if(pt!==3&&pt!==4)continue;
 mx=Math.max(mx,A.D[b]+Math.hypot(A.D[b+3],A.D[b+6],A.D[b+9]))}return mx>-1e9?mx/TU:null}
function atCarc(d,c,dt,pl){const s=d.sp,ax=c.x-d.x,ay=c.y-d.y,q=Math.hypot(ax,ay)||.001;
 if(d.goal==='scav'||outranked(d,c)){
  d.ra=(d.ra??Math.atan2(-ay,-ax))+dt*.25*d.side;const rr=c.r+2.6,tx=c.x+Math.cos(d.ra)*rr,ty=c.y+Math.sin(d.ra)*rr,ex=tx-d.x,ey=ty-d.y,el=Math.hypot(ex,ey);d.st='scav';
  return el>.35?[ex/el,ey/el,el>2?s.spd*.6:s.wsp,null]:[0,0,0,Math.atan2(ay,ax)]}
 const md=MD[d.k];if(md&&md.mouth===undefined)md.mouth=mouthOf(md);
 /* where the jaws reach the body: the snout tip a little way into the carcass from its edge */
 const ring=md&&md.mouth?Math.max(d.r*.6,md.mouth*(d.bsz||1)+c.r*.35-.05):c.r+d.r*.7+.1;d.st='feed';
 /* each feeder has its own place round the body, spread out so the pack doesn't queue up on one side */
 if(d.fc!==c){d.fc=c;d.fa=Math.atan2(-ay,-ax)}
 for(const o of dinos){if(o===d||o.fc!==c||!live(o)||o.goal!=='feed')continue;const da=angD(d.fa,o.fa),m=Math.max((d.r+o.r)*1.1/Math.max(.6,ring),(crdB(d).w+crdB(o).w+.1)/Math.max(.5,ring-crdB(d).f*.35));if(Math.abs(da)<m)d.fa+=(da>0?1:da<0?-1:d.side)*Math.min(m-Math.abs(da),dt*1.4)}
 const tx=c.x+Math.cos(d.fa)*ring,ty=c.y+Math.sin(d.fa)*ring,ex=tx-d.x,ey=ty-d.y,el=Math.hypot(ex,ey);
 if(el>.3){/* its place is round the far side: round the body, not over it or through the others eating */
  const cur=Math.atan2(-ay,-ax),da=angD(d.fa,cur);if(q<ring+2.5&&Math.abs(da)>.7){const a=cur+Math.sign(da)*.6,rr=Math.max(ring+crdB(d).l*.45,Math.min(q,ring+2)),gx=c.x+Math.cos(a)*rr-d.x,gy=c.y+Math.sin(a)*rr-d.y,gl=Math.hypot(gx,gy)||1;return[gx/gl,gy/gl,s.wsp*1.6,null]}
  return[ex/el,ey/el,el>3?s.spd*.75:s.wsp*1.2,el<1.2?Math.atan2(ay,ax):null]}
 d.eatT=.35;d.eatPh=(d.eatPh||0)+dt;
 /* a predator on its kill: the player coming close is a threat to the meal */
 if(PCHASE[d.k]&&pl&&near2(c,P)<c.r+2.2)d.guard=4;
 if((d.ft-=dt)<=0){const h=HUN[d.k];d.ft=h.ft*(.8+R()*.4);d.bite=.3;c.meat-=h.m;d.hun=Math.max(0,d.hun-h.b);d.hp=Math.min(s.hp,d.hp+s.hp*.04);
  burst(c.x,c.y,'#c8303a',2,4,.5);if(state==='play')feedSnd(c,d)}
 return[0,0,0,Math.atan2(ay,ax)]}
/* one creature biting another. Plant-eaters only drive the big hunters off: they can't bring a T-rex down */
/* a hunter that's attacked stands its ground and fights back, unless it's badly hurt or clearly outmatched (then it
   runs); its pack joins in. Compys always run */
function defend(o,a){if(!live(o)||!live(a)||!o.sp.carn||o.sp.fly||o.sp.aq)return;
 const weak=o.hp<o.sp.hp*.3,outm=!BIG[o.k]&&(RANK[a.k]??0)>(RANK[o.k]??0)+.6;
 if(o.k==='compy'||weak||outm){if(o.goal!=='flee')setG(o,'flee',a,2.5+R());return}
 o.scared=0;o.calm=0;if(!(o.goal==='fight'&&o.tgt===a))setG(o,'fight',a,7);else o.gt=Math.max(o.gt,4);
 for(const m of dinos)if(m!==o&&m.k===o.k&&m.g===o.g&&live(m)&&m.goal!=='fight'&&m.goal!=='flee'&&near2(m,o)<10)setG(m,'fight',a,6)}
/* a brachiosaurus doesn't bite: it rears up and stomps. The front feet come down just ahead of it and everything in a
   ring there is hit (you, or any creature not of its own herd), thrown back, with a cloud of dust, a heavy double
   thud and the ground shaking */
function bStomp(d){const s=d.sp,cx=d.x+Math.cos(d.ang)*(d.r+.9),cy=d.y+Math.sin(d.ang)*(d.r+.9),R0=2.3;
 burst(cx,cy,'#b8a070',12,2,1.6);for(let i=0;i<10;i++){const a=i/10*TAU;puff(cx+Math.cos(a)*1.5,cy+Math.sin(a)*1.5,'dust')}
 if(state==='play'){const q=Math.hypot(P.x-cx,P.y-cy);if(q<18){shake=Math.max(shake,.55*(1-q/18));rumble(.9*(1-q/18),.6,300)}stompSnd(d,cx,cy)}
 if(P.alive&&Math.hypot(P.x-cx,P.y-cy)<R0+P.r&&!wallBetween(d)&&!lvlGap(d,P))hitPlayer(d);
 for(const o of dinos){if(o===d||!live(o)||o.g===d.g||o.sp.fly||o.sp.aq||lvlGap(d,o))continue;const ax=o.x-cx,ay=o.y-cy,q=Math.hypot(ax,ay)||.01;if(q>R0+o.r)continue;
  const dmg=BIG[o.k]?Math.min(s.dmg,o.hp-o.sp.hp*.4):s.dmg;if(dmg>=1)damageDino(o,Math.round(dmg),cx,cy,0,d);else{o.hurt=.12;defend(o,d)}
  nudge(o,ax/q*.35,ay/q*.35)}}
/* ---------- rivals: the T-rex and the spinosaurus never hunt each other, but they fight when they meet ----------
. They stop, face each other and
   roar, then fight. It's a contest, not a hunt: once one is badly hurt (under 45%) it backs off and the winner gives
   a victory roar. Only now and then (1 fight in 8) does it go to the death, and the winner roars over the body. Each
   then leaves the other alone for a few minutes */
const RIVAL={rex:'spino',spino:'rex'},RIV_R=7;
function victoryRoar(d){if(!live(d))return;d.call=1.3;d.st='call';d.wind=0;if(vox(d,'R',70)<0)sfxAt('roar',d.x,d.y,70);
 if(state==='play'){const q=Math.hypot(P.x-d.x,P.y-d.y);if(q<26){shake=Math.max(shake,.35*(1-q/26));rumble(.5*(1-q/26),.3,350)}}}
function rivalCheck(d,G){if(d.rivCd>0||d.baby||d.st==='chase'||!land(d.x,d.y))return false;const rk=RIVAL[d.k];let o=null,od=RIV_R;
 for(const e of dinos)if(e.k===rk&&live(e)&&!e.baby&&!(e.rivCd>0)&&e.goal!=='flee'&&land(e.x,e.y)&&!lvlGap(d,e)){const q=near2(e,d);if(q<od){od=q;o=e}}if(!o)return false;
 const toDeath=R()<1/8;for(const[a,b]of[[d,o],[o,d]]){setG(a,'fight',b,12);a.rivF=b;a.toDeath=toDeath;a.cd=Math.max(a.cd,1.4+R()*.6);a.call=.9;const face=Math.atan2(b.y-a.y,b.x-a.x);if(spireGap(a,fpOf(a),a.x,a.y,face)>=0)a.ang=face}
 if(vox(d,'R',50)<0)sfxAt('roar',d.x,d.y,50);setTimeout(()=>{if(live(o)&&vox(o,'R',50)<0)sfxAt('roar',o.x,o.y,50)},450);
 if(state==='play'){const q=Math.hypot(P.x-d.x,P.y-d.y);if(q<20)shake=Math.max(shake,.25*(1-q/20))}return true}
function rivalHit(d,o,dmg){if(!(d.rivF===o&&o.rivF===d)||o.toDeath)return dmg;dmg*=.4;/* a contest: bites hold back */const floor=o.sp.hp*.3;dmg=Math.min(dmg,Math.max(0,o.hp-floor));
 if(o.hp-dmg<o.sp.hp*.45){/* the loser backs off, the winner lets it go with a roar */if(dmg>=1)damageDino(o,Math.round(dmg),d.x,d.y,0,d);setG(o,'flee',d,6);o.scared=0;setG(d,null);d.guard=0;setTimeout(()=>victoryRoar(d),350);
  for(const e of[d,o]){e.rivF=null;e.toDeath=false;e.rivCd=150+R()*90}if(state==='play')dinoBiteSnd(d);return -1}
 return dmg}
/* santuccimeryx: when it senses danger it FREEZES, stock-still and watching, then BOLTS. The whole group freezes
   together; it bolts as soon as the danger comes close (4 tiles) or after a second or so frozen */
function merAlarm(d,tt,td){if(d.goal==='flee')return;if(td<4){merBolt(d,tt);return}if(d.frz>0)return;
 for(const o of dinos)if(o.k===d.k&&o.g===d.g&&live(o)&&near2(o,d)<10&&o.goal!=='flee'&&!(o.frz>0)){o.frz=.9+R()*.9;o.frzBy=tt||P;setG(o,null);o.wind=0}}
function merBolt(d,tt){let first=true;for(const o of dinos)if(o.k===d.k&&o.g===d.g&&live(o)&&near2(o,d)<12&&o.goal!=='flee'){o.frz=0;setG(o,'flee',tt,4+R()*2);if(first){first=false;vox(o,'A',22)}}}
/* ---------- archelon: a rare night event. A giant sea turtle swims in, hauls itself up the beach, digs a nest,
   lays its eggs and crawls back into the sea, where it's gone. Peaceful: hit it and it just hurries back to the
   water. Its eggs never hatch here; you (or raiding compys and raptors) can take them */
let archDay=-1,archSeen=0;
function archSpawn(){if(archDay===dayN||dinos.some(d=>d.k==='archelon'&&!d.dead&&d.ar&&d.ar.st!=='sea')||!MD.archelon)return;
 for(let t=0;t<50;t++){const a=R()*TAU,r=12+R()*14,bx=Math.floor(P.x+Math.cos(a)*r),by=Math.floor(P.y+Math.sin(a)*r);
  if(bx<4||by<4||bx>N-4||by>N-4||tile(bx,by)!==1||!canStand(bx+.5,by+.5,1))continue;
  /* the nearest open sea, and a start point out in it */
  let sx=null,sy=null,best=1e9;for(let j=-7;j<=7;j++)for(let i=-7;i<=7;i++){const x=bx+i,y=by+j;if(x<2||y<2||x>N-3||y>N-3||!OCN[y*N+x])continue;const q=i*i+j*j;if(q<best){best=q;sx=x+.5;sy=y+.5}}
  if(sx===null)continue;const ux=(sx-bx-.5)/Math.sqrt(best),uy=(sy-by-.5)/Math.sqrt(best),x0=sx+ux*5,y0=sy+uy*5;
  /* one of the turtles living offshore, if one's about: it swims to the spot off this beach first, then comes in */
  const res=dinos.find(o=>o.k==='archelon'&&!o.dead&&!o.dying&&o.ar&&o.ar.st==='sea'&&Math.hypot(o.x-bx,o.y-by)<45);
  if(res){res.ar={st:'app',tx:bx+.5-ux*1.2,ty:by+.5-uy*1.2,ox:x0,oy:y0,t:0,sk:res.ar.sk||0};archDay=dayN;if(!archSeen&&near2(res,P)<45){archSeen=1;toast('A giant sea turtle is coming ashore to lay its eggs. Stay back and watch.')}return}
  if(!spawnGroup('archelon',1,0,[bx+.5,by+.5]))return;const d=dinos[dinos.length-1];if(d.k!=='archelon')return;
  d.x=x0;d.y=y0;d.ang=Math.atan2(-uy,-ux);d.ar={st:'in',tx:bx+.5-ux*1.2,ty:by+.5-uy*1.2,ox:x0,oy:y0,t:0};archDay=dayN;
  if(!archSeen&&near2(d,P)<30){archSeen=1;toast('A giant sea turtle is coming ashore to lay its eggs. Stay back and watch.')}return}}
/* archelons live offshore: about one near you, cruising the open sea as a shadow under the surface and coming up to
   breathe every half a minute or so. On a nesting night one comes ashore (archSpawn), and afterwards swims back out */
const archDeep=(x,y)=>{const i=Math.floor(x),j=Math.floor(y);return i>3&&j>3&&i<N-4&&j<N-4&&OCN[j*N+i]&&SDw(x,y)<-1.5};
function archSea(){if(!MD.archelon)return;for(let t=0;t<40;t++){const a=R()*TAU,r=16+R()*16,x=P.x+Math.cos(a)*r,y=P.y+Math.sin(a)*r;if(!archDeep(x,y))continue;
  let L=null;for(let k=0;k<80&&!L;k++){const b=R()*TAU,q=R()*30,u=x+Math.cos(b)*q,v=y+Math.sin(b)*q;if(u>2&&v>2&&u<N-2&&v<N-2&&canSpawn(SP.archelon,u,v,1))L=[u,v]}
  if(!L||!spawnGroup('archelon',1,0,L))return;const d=dinos[dinos.length-1];if(d.k!=='archelon')return;d.x=x;d.y=y;d.ang=R()*TAU;d.ar={st:'sea',t:0,sk:6};return}}
function updArch(d,dt){const s=d.sp,A=d.ar;d.hurt-=dt;d.bite=Math.max(0,d.bite-dt);d.mad-=dt;
 if(d.dying){d.dying+=dt;if(d.dying>1.6){d.dead=true;anyDead=true}return}
 if(!A){d.dead=true;anyDead=true;return}A.t+=dt;let tx=null,ty=null,sp=0;
 if(A.st==='sea'){if(d.hurt>0){A.up=false;A.bt=20}}else if(A.st!=='out'&&(d.hurt>0||d.mad>0)){if(A.st==='app'){A.st='sea';A.t=0}else{A.st='out';A.t=0}}
 let skT=0;
 if(A.st==='sea'){/* cruising: from one stretch of open water to another, never across land */
  if(A.wx==null||Math.hypot(A.wx-d.x,A.wy-d.y)<1.5||A.t>40){A.t=0;A.wx=null;for(let k=0;k<20;k++){const a=d.ang+(R()-.5)*2.6,r=8+R()*10,wx=d.x+Math.cos(a)*r,wy=d.y+Math.sin(a)*r;let ok=archDeep(wx,wy);for(let m=1;m<6&&ok;m++)ok=archDeep(d.x+(wx-d.x)*m/6,d.y+(wy-d.y)*m/6);if(ok){A.wx=wx;A.wy=wy;break}}if(A.wx==null){A.wx=d.x-Math.cos(d.ang)*6;A.wy=d.y-Math.sin(d.ang)*6}}
  tx=A.wx;ty=A.wy;sp=s.spd*.6;
  A.bt=(A.bt??(10+R()*20))-dt;if(A.bt<=0){A.up=!A.up;A.bt=A.up?4+R()*3:20+R()*20;if(A.up)for(let i=0;i<4;i++)wake(d)}skT=A.up?0:ARCH_SK}
 else if(A.st==='app'){/* heading for the water off the beach it'll come up */tx=A.ox;ty=A.oy;sp=s.spd;skT=4;if(Math.hypot(tx-d.x,ty-d.y)<1.5||A.t>70){A.st='in';A.t=0}}
 else if(A.st==='in'){tx=A.tx;ty=A.ty;sp=land(d.x,d.y)?s.wsp:s.spd;if(Math.hypot(tx-d.x,ty-d.y)<.5||A.t>90){A.st='dig';A.t=0;vox(d,'C',30)}}
 else if(A.st==='dig'){/* digging the nest with the back flippers, sand flying */d.wind=0;if(R()<dt*3)puff(d.x-Math.cos(d.ang)*d.r,d.y-Math.sin(d.ang)*d.r,'dust');if(R()<dt*.7)archSnd(d,'dig');if(A.t>7){A.st='lay';A.t=0}}
 else if(A.st==='lay'){if(A.t>6){const n={nest:1,k:'archelon',g:d.g,mom:null,x:d.x-Math.cos(d.ang)*d.r*.8,y:d.y-Math.sin(d.ang)*d.r*.8,eggs:5+(R()*4|0),max:8,cr:0,t:1e12,sz:NSZ.archelon,ph:R()*TAU,r:.5};n.max=n.eggs;nests.push(n);A.st='out';A.t=0;vox(d,'C',30)}}
 else{tx=A.ox;ty=A.oy;sp=land(d.x,d.y)?s.wsp*(d.hurt>0||d.mad>0?1.5:1):s.spd;
  /* back in deep enough water (or out where it came from) it dives: it slides under the surface over a few seconds,
     still swimming on, with foam where it went down, and only then is it gone */
  if(!land(d.x,d.y)&&(SDw(d.x,d.y)<-1.2||Math.hypot(tx-d.x,ty-d.y)<1||A.t>120)){if(!A.dv){A.dv=1e-3;for(let i=0;i<6;i++)wake(d)}A.dv+=dt/3.5;sp*=1-.5*A.dv;if(R()<dt*6)wake(d);
   if(A.dv>=1){d.ar={st:'sea',t:0,sk:6};return}}}
 /* how far under the surface: eased toward where it's heading (the dive sets it outright) */
 if(A.st==='out'&&A.dv)A.sk=6*sm(Math.min(1,A.dv));else{const c=A.sk||0;A.sk=c+Math.max(-dt*8,Math.min(dt*8,skT-c))}d.sink=A.sk;
 const ox=d.x,oy=d.y;if(tx!==null){const ax=tx-d.x,ay=ty-d.y,q=Math.hypot(ax,ay)||1,ta=Math.atan2(ay,ax);let da=((ta-d.ang+PI)%TAU+TAU)%TAU-PI;d.ang+=Math.max(-dt*.8,Math.min(dt*.8,da));
  if(Math.abs(da)<.9){/* on land it heaves along in surges, one with each stroke of the front flippers */const surge=land(d.x,d.y)?.35+.65*Math.max(0,Math.sin(d.wp*TAU)):1,v=sp*surge*dt;d.x+=Math.cos(d.ang)*v;d.y+=Math.sin(d.ang)*v}}
 const mvd=Math.hypot(d.x-ox,d.y-oy);d.mv=tx!==null;d.run=false;d.st=A.st==='dig'?'dig':'walk';
 if(d.mv)d.wp+=Math.max(mvd,dt*.25)/s.cyc;else d.it+=dt;if(A.st==='dig'||A.st==='lay')d.mv=false;
 /* sound: the drag of the flippers once per heave on land (the heave is one turn of wp) */
 {const b=Math.floor(d.wp);if(d.mv&&land(d.x,d.y)&&d.wpS!=null&&b!==d.wpS)archSnd(d,'mv');d.wpS=b}}
/* how far below the surface an archelon cruises between breaths (px): deep enough that its shell stays under and doesn't
   foam the whole time (it was 6; dg196) */
let ARCH_SK=10;
function bite(d,o){if(!live(o)||lvlGap(d,o))return;let dmg=d.sp.dmg;const riv=RIVAL[d.k]===o.k&&d.rivF===o;if(RIVAL[d.k]===o.k){dmg=rivalHit(d,o,dmg);if(dmg<0)return}
 /* a plant-eater can drive off one of the big hunters but not kill it */
 if(!d.sp.carn&&!d.tame&&(BIG[o.k]||o.k==='saber'))dmg=Math.min(dmg,o.hp-o.sp.hp*.4);/* the sabertooth too: its prey drives it off hurt rather than killing it, so a lone cat wears a mammoth down over several attacks */
 if(dmg>=1)damageDino(o,Math.round(dmg),d.x,d.y,0,d);else{o.hurt=.12;defend(o,d);const ax=o.x-d.x,ay=o.y-d.y,q=Math.hypot(ax,ay)||1;nudge(o,ax/q*o.sp.kb,ay/q*o.sp.kb)}
 if(d.tame&&MOUNT[d.k]?.chg?.daze)shoveDino(o,o.x-d.x,o.y-d.y,.9,1.2);/* (your pachyrhinosaurus's blow) */
 if(state==='play')dinoBiteSnd(d);
 if(riv&&!live(o)){d.rivF=null;d.toDeath=false;d.rivCd=180;setG(d,null);setTimeout(()=>victoryRoar(d),400)}}/* a fight to the death: the winner roars over the body */
function mkCarc(d,by){const s=d.sp,c={carc:1,k:d.k,sp:s,mdk:d.mdk,bsz:d.bsz,x:d.x,y:d.y,ang:d.ang,r:s.r,apex:d.apex?1:0,meat:s.meat*2,max:s.meat*2,hide:Math.max(1,Math.min(6,Math.round(s.meat*.5))),bone:Math.max(1,Math.min(5,Math.round(s.meat*.4))),t:0,by,aq:!!s.aq};carcs.push(c);
return c}
/* carcasses rot away if nothing finishes them; the last of one blinks out */
/* a carcass lasts long enough to work: skin it for leather, butcher it for meat, then
   take the bones. Scavengers that eat into it tear the hide (it can't be skinned once they've had half the meat). When the
   meat is gone, eaten or rotted, the bones stay a good while longer. Ones in the sea just sink away */
function carcTick(dt){for(const c of carcs){c.t+=dt;if(c.jolt>0)c.jolt=Math.max(0,c.jolt-dt);
  if(c.aq){if((c.meat<SCRAP&&!(c.hide>0))||c.t>CARC_T||nearPD(c.x,c.y)>DESP+10)c.fade=(c.fade||0)+dt;continue}
  if(!c.skinned&&c.meat<c.max*.5){c.hide=0;c.skinned=1}
  if(!c.bones&&(c.meat<SCRAP||c.t>CARC_T)){c.bones=1;c.meat=0;c.hide=0;c.skinned=1;c.bt=0;puff(c.x,c.y,'dust')}
  if(c.bones)c.bt+=dt;
  if((c.bones&&(c.bone<=0||c.bt>BONE_T))||nearPD(c.x,c.y)>DESP*1.6)c.fade=(c.fade||0)+dt}
 if(carcs.some(c=>c.fade>(c.aq?4.2:1.2)))carcs=carcs.filter(c=>!(c.fade>(c.aq?4.2:1.2)))}/* sea bones take 4 s to sink (carcM) */
/* a nest: the ring of earth, the eggs in the hollow, and broken shells (hatched or eaten) */
const EGGP=[[.3,3],[2.4,3.4],[4.5,3],[1.4,.4],[3.5,1.2],[5.6,3.6]],SHP=[[1,5],[3.1,4.6],[5.2,5.3],[.2,6],[2.2,5.8]];
function nestDraw(n){if(!MD.nest||(n.fade&&Math.floor(n.fade*14)%2))return;const g=gz(n.x,n.y),W=snapW(wpt(n.x,n.y,g)),c=Math.cos(n.ph),s=Math.sin(n.ph),S=n.sz;
 SCL=S;pushM(MD.nest,0,-1,0,W,n.ph);
 const at=(a,r,y)=>[W[0]+(c*Math.cos(a)*r-s*Math.sin(a)*r)*S,W[1]+y*S,W[2]+(s*Math.cos(a)*r+c*Math.sin(a)*r)*S];
 for(let i=0;i<Math.min(n.eggs,EGGP.length);i++){const[a,r]=EGGP[i];pushM(MD.egg,0,-1,0,at(a,r,1),n.ph+a*2)}
 for(let i=0;i<Math.min(n.cr,SHP.length);i++){const[a,r]=SHP[i];pushM(MD.shell,0,-1,0,at(a,r,1.2),n.ph+a*3)}
 SCL=1;shadow(n.x,n.y,g,9*S,undefined,.18)}
function carcM(c){const md=MD[c.mdk||c.k]||MD[c.k];if(!md||(c.fade&&!c.aq&&Math.floor(c.fade*14)%2))return;
 /* a sea body that's finished (stripped, or eaten): its skeleton stays just under the surface, settling a little as it
    fades away over about four seconds (no blinking, no jump; dg207, dg213). Bones that sink can't be taken */
 if(c.aq&&(c.fade||(c.meat<.5&&!(c.hide>0)))){/* finished: less than half a portion left, no hide (dg209) */const s=Math.min(1,(c.fade||0)/4),h=-CLIFF-(.15+.4*s)*(c.sp.hz||20)*(c.bsz||1),tl=s<.25?0:s<.5?32:s<.75?64:96;/* settles a little and fades out (72%, 45%, 22%), rather than sinking out of sight (dg213) */
  skelPush(c,md,snapW(wpt(c.x,c.y,h-skelTall(c))),128|tl);return}
 if(c.bones){const g=gz(c.x,c.y);skelPush(c,md,snapW(wpt(c.x,c.y,g)));shadow(c.x,c.y,g,c.sp.sh*.7);return}
 /* The fallen pose and bones share the same ground level. Only the shadow shrinks as meat is taken. */
 const ja=c.jolt>0?Math.sin(c.jolt*55)*.035*c.jolt*4:0;if(c.skinned)MSWAP=SKINSW;const F=c.aq?FA:FL,k=1-Math.max(0,c.meat)/c.max,g=gz(c.x,c.y),h=c.aq?-CLIFF:g;
 /* a body in the sea rolls over onto its back in its first 1.2 s (die frames 0-1 blended into 2), floats belly up while
   there is meat or hide on it, and only
   goes right under (faded) once it's finished or left */
 const u=c.aq?Math.min(2,c.t/.6):0,fd=c.aq?F.die+(c.fade||(c.meat<=.05&&!(c.hide>0))?3:Math.floor(u)):F.die+3,fb=c.aq&&u<2&&fd<F.die+3?fd+1:-1;SCL=c.bsz||1;pushM(md,fd,fb,fb>=0?u%1:0,snapW(wpt(c.x,c.y,h)),c.ang+ja,c.aq&&(c.fade||c.meat<=.05)?128:0);SCL=1;MSWAP=null;if(!c.aq)shadow(c.x,c.y,g,c.sp.sh*1.1*(1-k*.4))}
/* ---------- pterodactyls: snatch compys out in the open, circle down over carcasses ---------- */
function thinkFly(d,dist,pl){if(d.st!=='soar'&&d.st!=='circ')return;
 if(d.hun<HUNGRY){if(d.st==='circ'){d.st='soar';d.cc=null}return}
 if(d.cd<=0&&dark()<.45&&R()<.5){let b=null,bd=9;for(const o of dinos)if(o.k==='compy'&&live(o)){const q=near2(o,d);if(q<bd&&canopyAt(o.x,o.y,3)<=0&&!nearFire(o.x,o.y,3)&&!petSafe(o)){bd=q;b=o}}
  if(b&&!(pl&&dist<bd)){d.st='dive';d.dt=0;d.prey=b;if(state==='play'&&dist<14&&vox(d,'T',20)<0)sfx('screech');return}}
 let bc=null,bd=30;for(const c of carcs){if(c.meat<=.05||c.fade)continue;const q=Math.hypot(c.x-d.cx,c.y-d.cy);if(q<bd){bd=q;bc=c}}
 if(bc){if(d.cc!==bc){d.cc=bc;d.crr=d.cr}d.st='circ'}else if(d.st==='circ')d.st='soar'}
/* after going for the player: head off and soar somewhere else for a while */
function pteroLeave(d){const a=Math.atan2(d.y-P.y,d.x-P.x)+(R()-.5)*1.2,L=18+R()*12;d.cx=d.x;d.cy=d.y;d.wx=Math.max(4,Math.min(N-4,d.x+Math.cos(a)*L));d.wy=Math.max(4,Math.min(N-4,d.y+Math.sin(a)*L));d.wt=20+R()*10;d.away=1;d.prov=0}
/* the quetzalcoatlus: soars high in wide circles, now and then passing over you (a big shadow sweeping by). In
   daylight, when hungry, it picks prey in the open (a compy, or you if you're out in the open), glides down to land a
   few tiles off and stalks it on foot, then lunges with its long neck: a compy is snatched and eaten, you're bitten.
   It gives up and takes off if the prey gets under trees or away, after eating, at dusk, or when badly hurt.
   Between hunts it also comes down every so often to forage: it lands on clear open ground away from you and strides
   about pecking at the ground, then takes off again after a while, or straight away if you or a big predator come close */
/* a compy it leaves alone: a guarded pet, or any compy by a lit fire (as pterodactyls do). Fires don't hide you from it */
const qSafe=o=>o!==P&&(petSafe(o)||!!nearFire(o.x,o.y,3.2));
function qOpen(x,y){return walk(x,y)&&canStand(x,y,1)&&canopyAt(x,y,3.6)<=0}
/* flyers don't fly about at night: they come down to roost, up on the top of a high (level 2) cliff where there's
   one near, otherwise on open ground away from you; by day they sometimes stop on a high cliff top for a while too.
   NIGHT_ON: dusk, when they go down; they stay down until dark is under NIGHT_OFF (dawn) */
const NIGHT_ON=.55,NIGHT_OFF=.35,flyNight=()=>dark()>NIGHT_ON;
/* the level-2 cliff tops, every other tile, worked out once per world (CLS is a new array for each world).
   e: a drop within 2.5 tiles, so it sits looking out over the edge.
   This looks at the whole world, so it's done while loading (see 15). The stored tile heights (CTHt) rule out all but
   the high ground at once: measuring every spot took a third of a second in an XL world, when the first bird landed */
let PERCH=null;
function perchList(){if(PERCH&&PERCH.cls===CLS)return PERCH;PERCH=[];PERCH.cls=CLS;if(!CLS.length||!PHG)return PERCH;const H=2*CTH-6;
 for(let j=4;j<N-4;j+=2)for(let i=4;i<N-4;i+=2){if(CTHt&&CTHt[j*N+i]<CTH)continue;const x=i+.5,y=j+.5;if(!walk(x,y)||gz(x,y)<H)continue;let ok=true,e=0;
  for(let a=0;a<8;a++){const c=Math.cos(a*PI/4),s=Math.sin(a*PI/4);if(gz(x+c*.7,y+s*.7)<H||!walk(x+c*.7,y+s*.7)){ok=false;break}if(gz(x+c*2.5,y+s*2.5)<H-20)e=1}
  if(ok)PERCH.push([x,y,e])}return PERCH}
/* a free cliff-top perch near (x,y) for a flyer of radius rad: flat and clear round it, not under trees, not taken, away from you */
/* a camp: no flyer perches, roosts or lands to forage within LEANZ tiles of a lean-to (or tent), and one already
   sitting there takes off, so you can sleep without fighting them off first. The list of lean-tos is refreshed
   (LEANS, kept by addProp/delProp) */
const LEANZ=14;const leanList=()=>LEANS;
function inCamp(x,y){for(const p of leanList())if(!p.gone&&!(p.hp<=0)&&Math.hypot(p.x-x,p.y-y)<LEANZ)return p;return null}
function pickPerch(d,r,rad){const L=perchList();if(!L.length)return null;let b=null,bs=1e9;
 for(const q of L){const ds=Math.hypot(q[0]-d.x,q[1]-d.y);if(ds>r)continue;const sc=ds-(q[2]?10:0)-(rookAt(q[0],q[1])?22:0)+R()*6;if(sc>=bs)continue;
  if(P.alive&&Math.hypot(q[0]-P.x,q[1]-P.y)<8)continue;if(canopyAt(q[0],q[1],rad+.6)>0||inCamp(q[0],q[1]))continue;
  if(dinos.some(o=>o!==d&&o.sp.fly&&o.px!=null&&Math.hypot(o.px-q[0],o.py-q[1])<rad*2+.6))continue;
  if(rad>.8){const H=gz(q[0],q[1])-6;let ok=true;for(let a=0;a<8&&ok;a++){const x=q[0]+Math.cos(a*PI/4)*rad,y=q[1]+Math.sin(a*PI/4)*rad;if(!walk(x,y)||gz(x,y)<H)ok=false}if(!ok)continue}
  bs=sc;b=q}
 return b?[b[0],b[1]]:null}
/* no cliff top near: somewhere open on the ground, well away from you and from big hunters */
function roostGround(d,r,open){for(let t=0;t<24;t++){const a=R()*TAU,q=4+R()*r,x=d.x+Math.cos(a)*q,y=d.y+Math.sin(a)*q;if(x<6||y<6||x>N-6||y>N-6)continue;
 if(!open(x,y)||(P.alive&&Math.hypot(x-P.x,y-P.y)<12)||bigNear({x,y},5)||inCamp(x,y))continue;return[x,y]}return null}
/* how long the take-off runs before ordinary flapping takes over */
const QLT=1.9,QLA=32;
/* how far through the landing it is, by height: 0 at QLA, 1 once it's down to about the last pixel */
const qLandU=a=>Math.max(0,Math.min(1,1-(a-1)/(QLA-1)));
function updQuetz(d,dt){const s=d.sp;d.cd-=dt;d.hurt-=dt;d.bite=Math.max(0,(d.bite||0)-dt);d.hun=Math.min(1,(d.hun||0)+dt*.004);
 if(d.dying){d.dying+=dt;d.alt=Math.max(0,d.alt-dt*(24+d.dying*70));if(d.alt<=0&&!d.down){d.down=1;puff(d.x,d.y,'dust');for(let m=0;m<s.meat;m++){let x=d.x+(R()-.5)*1.4,y=d.y+(R()-.5)*1.4;if(!land(x,y)){const sp=shoreSpot(d.x,d.y);if(!sp)break;x=sp[0];y=sp[1]}drops.push({drop:1,x,y,b:R()*7})}}
  if(d.dying>2.6){d.dead=true;anyDead=true}return}
 if(d.st==='climb'){if(d.alt<.5){d.st='stalk';d.tgt=P;d.stT=0}else d.st='soar'}
 const pl=P.alive&&state==='play'&&!P.fly,day=dark()<.4;let sp=0,tx=d.x,ty=d.y,talt=d.cruise,tr=s.tr;d.mv=true;
 const T=d.tgt===P?(pl?P:null):live(d.tgt)?d.tgt:null;
 /* soaring like a vulture or an albatross: circle in a thermal, banked, climbing; then leave on a long straight-ish glide
    (weaving a little, slowly losing height) to find the next one. A few deep wingbeats when it needs height */
 if(d.st==='soar'){
  if(!d.fm){d.fm='th';d.fmT=10+R()*12;d.thU=0;d.cw=(R()<.5?-1:1)*(.2+R()*.08);d.ca=Math.atan2(d.y-d.cy,d.x-d.cx)}
  d.fmT-=dt;
  if((d.ft=(d.ft??3+R()*6)-dt)<=0&&!(d.flap>0)){d.ft=(d.fm==='gl'?7:12)+R()*10;if(d.fm==='gl'||d.alt<d.cruise-6){d.wp=Math.floor(d.wp);d.flap=(3+Math.floor(R()*3))/1.6}}
  if(d.fm==='th'){/* round the thermal: fly the circle's tangent, easing in or out to hold its radius (smooth, no overshoot) */
   const rx=d.x-d.cx,ry=d.y-d.cy,rq=Math.hypot(rx,ry)||1,sd=d.cw<0?-1:1,h=Math.atan2(ry,rx)+sd*(PI/2+Math.max(-.8,Math.min(.8,(rq-d.cr)/d.cr*1.6)));
   d.cx+=dt*.12*Math.cos(d.ph||0);d.cy+=dt*.12*Math.sin(d.ph||0);tx=d.x+Math.cos(h)*6;ty=d.y+Math.sin(h)*6;sp=s.spd*.62;d.thU=Math.min(30,(d.thU||0)+dt*1.5);talt=d.cruise+d.thU;
   if(d.fmT<=0){let a=d.ang+(R()-.5)*1.2,L=26+R()*24;if(R()<.35&&Math.abs(angD(Math.atan2(P.y-d.y,P.x-d.x),d.ang))<1.2){a=Math.atan2(P.y-d.y,P.x-d.x)+(R()-.5)*.8;L=Math.hypot(P.x-d.x,P.y-d.y)+6+R()*10}
    d.gx=Math.max(8,Math.min(N-8,d.x+Math.cos(a)*L));d.gy=Math.max(8,Math.min(N-8,d.y+Math.sin(a)*L));d.fm='gl';d.fmT=45;d.wob=R()*TAU;d.gz=d.alt}}
  else{const ax=d.gx-d.x,ay=d.gy-d.y,q=Math.hypot(ax,ay),a=Math.atan2(ay,ax)+.3*Math.sin(d.wob=(d.wob||0)+dt*.3);
   tx=d.x+Math.cos(a)*8;ty=d.y+Math.sin(a)*8;sp=s.spd*.85;d.gz=Math.max(d.cruise-14,(d.gz??d.alt)-dt*1.6);talt=d.gz;
   /* reached it: start circling, the turn's centre off to one side so it simply rolls into the turn */
   if(q<10||d.fmT<=0){const sd=R()<.5?-1:1;d.fm='th';d.fmT=10+R()*12;d.thU=0;d.cr=8+R()*6;d.cw=sd*(.2+R()*.08);
    d.cx=d.x-Math.sin(d.ang)*d.cr*sd;d.cy=d.y+Math.cos(d.ang)*d.cr*sd;d.ca=Math.atan2(d.y-d.cy,d.x-d.cx)}}
  if(day&&d.cd<=0&&d.hun>.45&&R()<dt*.12){let best=null,bd=28;
   for(const o of dinos)if(o.k==='compy'&&live(o)&&qOpen(o.x,o.y)&&!qSafe(o)){const q=Math.hypot(o.x-d.x,o.y-d.y);if(q<bd){bd=q;best=o}}
   if(pl&&!WPEACE()&&land(P.x,P.y)&&qOpen(P.x,P.y)){const q=Math.hypot(P.x-d.x,P.y-d.y);if(q<28*WAW()&&(!best||R()<.35||d.apex)){best=P;bd=q}}
   if(best){for(let t=0;t<10;t++){const a=Math.atan2(d.y-best.y,d.x-best.x)+(R()-.5)*1.2,r=4.5+R()*1.5,lx=best.x+Math.cos(a)*r,ly=best.y+Math.sin(a)*r;if(qOpen(lx,ly)){d.tgt=best;d.lx=lx;d.ly=ly;d.st='descend';break}}}
   if(d.st!=='descend')d.cd=8}
  /* at dusk it heads down to roost for the night; by day now and then it stops a while on a high cliff top */
  if(d.st==='soar'){const nt=flyNight();if(nt&&(d.qr??9)>4)d.qr=R()*4;
   if((d.qr=(d.qr??40+R()*50)-dt)<=0){d.qr=nt?3:50+R()*60;const sp=pickPerch(d,nt?60:40,1.5)||(nt?roostGround(d,30,qOpen):null);
    if(sp){d.st='descend';d.rest=1;d.roost=1;d.rN=nt?1:0;d.lx=d.px=sp[0];d.ly=d.py=sp[1];d.tgt=null}}}
  if(d.st==='soar'&&(d.rt=(d.rt??20+R()*25)-dt)<=0){d.rt=6;
   /* within sight of the player where it can (on its side of them, not on top of them), otherwise ahead of it */
   const sight=pl&&Math.hypot(P.x-d.x,P.y-d.y)<70;
   if(dark()<.6)for(let t=0;t<30;t++){let lx,ly;if(sight&&t<24){const a=Math.atan2(d.y-P.y,d.x-P.x)+(R()-.5)*(t<12?2.2:5),r=9+R()*11;lx=P.x+Math.cos(a)*r;ly=P.y+Math.sin(a)*r}
    else{const a=d.ang+(R()-.5)*2.4,r=4+R()*14;lx=d.x+Math.cos(a)*r;ly=d.y+Math.sin(a)*r}
    if(lx<6||ly<6||lx>N-6||ly>N-6||!qOpen(lx,ly))continue;if(pl&&Math.hypot(P.x-lx,P.y-ly)<9)continue;if(bigNear({x:lx,y:ly},4))continue;
    d.st='descend';d.rest=1;d.tgt=null;d.lx=lx;d.ly=ly;break}}}
 else if(d.st==='descend'){const q=Math.hypot(d.lx-d.x,d.ly-d.y);tx=d.lx;ty=d.ly;talt=Math.min(d.cruise,q*7);sp=Math.max(1.2,Math.min(s.spd*.8,q*1.4));tr=3;
  /* coming in to land: flare, fold, reach down; held up so the feet land, not the belly (the air poses hang from the
     body, 37 above the feet). It comes in with the wings half open, flared, until its feet touch; only then does it
     fold them and settle down into standing */
  if(q<.8)talt=0;d.qlift=37*sm(qLandU(d.alt));
  if(d.rest){if((pl&&Math.hypot(P.x-d.lx,P.y-d.ly)<6)||bigNear({x:d.lx,y:d.ly},3.5)||inCamp(d.lx,d.ly)){d.st='takeoff';d.rest=0;d.roost=0;d.px=null}
   else if(q<.6&&d.alt<.8&&d.roost){d.st='roost';d.alt=0;d.qlift=37;d.x=d.lx;d.y=d.ly;d.ldT=0;d.rT=d.rN?0:15+R()*25;d.ra=null}
   else if(q<.6&&d.alt<.8){d.st='forage';d.alt=0;d.qlift=37;d.x=d.lx;d.y=d.ly;d.fT=20+R()*20;d.fpause=1.5;d.fx=null;d.ldT=0}}
  else if(!T||!day||qSafe(T)){d.st='takeoff';d.tgt=null}else if(q<.6&&d.alt<.8){d.st='stalk';d.alt=0;d.qlift=37;d.x=d.lx;d.y=d.ly;d.stT=0;d.ldT=0}}
 else if(d.st==='forage'){d.alt=0;talt=0;d.fT-=dt;if(d.ldT!=null)d.ldT+=dt;d.qlift=d.ldT!=null&&d.ldT<.35?37*(1-sm(d.ldT/.35)):0;
  const scare=(pl&&Math.hypot(P.x-d.x,P.y-d.y)<(P.run?6.5:4.5))||bigNear(d,3)||inCamp(d.x,d.y);
  if(d.fT<=0||scare||dark()>.6||d.hp<s.hp*.5||d.hurt>0){d.st='takeoff';d.rest=0;d.fx=null}
  else{if(d.bite>0)d.mv=false;
   else if(d.fpause>0){d.fpause-=dt;d.mv=false;if(R()<dt*.8)d.bite=.45}
   else{if(d.fx==null){for(let t=0;t<8;t++){const a=R()*TAU,r=.8+R()*1.8,x=d.x+Math.cos(a)*r,y=d.y+Math.sin(a)*r;if(qOpen(x,y)){d.fx=x;d.fy=y;break}}if(d.fx==null)d.fpause=1}
    if(d.fx!=null){const ax=d.fx-d.x,ay=d.fy-d.y,q=Math.hypot(ax,ay)||1;turn(d,Math.atan2(ay,ax),dt,2);
     if(q<.25){d.fx=null;d.fpause=1+R()*3}else{const v=s.wsp*.45;move(d,ax/q*v*dt,ay/q*v*dt);d.wp+=v*dt/1.3}}}
   if(!d.mv)d.it+=dt}
  return}
 else if(d.st==='roost'){d.alt=0;talt=0;d.mv=false;d.it+=dt;if(d.ldT!=null)d.ldT+=dt;d.qlift=d.ldT!=null&&d.ldT<.35?37*(1-sm(d.ldT/.35)):0;
  const nt=dark()>NIGHT_OFF,scare=(pl&&Math.hypot(P.x-d.x,P.y-d.y)<(P.run?6.5:4.5))||bigNear(d,3)||d.hurt>0||inCamp(d.x,d.y);
  if(d.rN&&!nt){d.rN=0;d.rT=2+R()*25}
  if(scare||(!d.rN&&(d.rT-=dt)<=0)){d.st='takeoff';d.rest=0;d.roost=0;d.px=null;d.ra=null;if(scare&&nt)d.qr=2}
  else{if(R()<dt*.08)d.ra=d.ang+(R()-.5)*1.6;if(d.ra!=null)turn(d,d.ra,dt,.8)}
  return}
 else if(d.st==='stalk'){d.alt=0;d.stT+=dt;talt=0;if(d.ldT!=null)d.ldT+=dt;d.qlift=d.ldT!=null&&d.ldT<.35?37*(1-sm(d.ldT/.35)):0;
  if(!T||!day||qSafe(T)||d.stT>25||underTrees(T.x,T.y)||Math.hypot(T.x-d.x,T.y-d.y)>12||d.hp<s.hp*.5){d.st='takeoff';d.tgt=null}
  else{const ax=T.x-d.x,ay=T.y-d.y,q=Math.hypot(ax,ay)||1,rch=s.reach+(T===P?pR(d):T.r);turn(d,Math.atan2(ay,ax),dt,2.5);
   if(d.eat>0){d.eat-=dt;d.mv=false;if(d.eat<=0){d.st='takeoff';d.tgt=null}}
   else if(q<rch){d.mv=false;if(d.cd<=0&&!(d.bite>0)){d.bite=.45;d.cd=s.cool;d.snapT=.22}}
   else{const mx=ax/q,my=ay/q;if(qOpen(d.x+mx*.5,d.y+my*.5)){move(d,mx*s.wsp*dt,my*s.wsp*dt)}else{d.st='takeoff';d.tgt=null}d.wp+=s.wsp*dt/1.3}
   if(d.snapT>0&&(d.snapT-=dt)<=0){const q2=Math.hypot(T.x-d.x,T.y-d.y);if(q2<rch+.4){if(T===P)hitPlayer(d);else{T.dead=true;anyDead=true;burst(T.x,T.y,'#c8303a',4,6);d.hun=Math.max(0,d.hun-.7);d.eat=2.5}}}
   if(!d.mv)d.it+=dt}
  return}
 else if(d.st==='takeoff'&&(d.lt=(d.lt??(d.alt<.5?0:9))+dt)<QLT){/* a few quick strides, slow into a crouch, vault up off the
    folded wings, then open them and beat down: the height follows the throw of the vault, slowing into a steady climb */
  tx=d.x+Math.cos(d.ang)*6;ty=d.y+Math.sin(d.ang)*6;tr=1.5;const t=d.lt,v=s.wsp*1.8,mx=Math.cos(d.ang),my=Math.sin(d.ang);d.flap=0;d.qlift=0;
  const fwd=f=>{if(qOpen(d.x+mx*.8,d.y+my*.8))move(d,mx*f*dt,my*f*dt)};
  if(t<.6){sp=0;d.alt=0;fwd(v);d.wp+=v*dt/1.3;d.mv=true;d.lwf=Math.floor(d.wp*8)%8}
  else if(t<1){sp=0;d.alt=0;d.mv=false;fwd(v*Math.max(0,1-(t-.6)/.3))}
  else if(t<1.36){sp=0;const u=(t-1)/.36;d.alt=6*sm(u);d.qlift=t<1.18?0:37*sm((t-1.18)/.18);d.mv=false;fwd(v*.6*u)}
  else{const u=(t-1.36)/(QLT-1.36),e=u*u*(3-2*u),C=43+31*u-8.35*u*u;d.qlift=37*(1-e);d.alt=C-d.qlift;sp=s.spd*(.2+.4*u)}
  talt=d.alt}
 else if(d.st==='takeoff'){if(d.lt!=null&&d.lt<QLT+.5&&!d.qfl){d.qfl=1;d.wp=Math.floor(d.wp)+.75;d.qlift=0}
  /* a landing broken off part-way: hand the hang of the air pose back to the height, gently */
  if(d.qlift>0){const m=Math.min(d.qlift,dt*40);d.qlift-=m;d.alt+=m}sp=s.spd*.7;tx=d.x+Math.cos(d.ang)*6;ty=d.y+Math.sin(d.ang)*6;talt=d.cruise;d.flap=1;if(d.alt>d.cruise-10){d.st='soar';d.flap=(Math.ceil(d.wp)-d.wp)/1.6+dt;d.ft=8+R()*10;d.cx=d.x;d.cy=d.y;d.cd=30+R()*30;d.wt=0;d.rt=25+R()*25;d.lt=null;d.qfl=0;d.fm=null}}
 const qa0=d.ang,qz0=d.alt;
 /* over the tallest trees, and round the Tree of Life (38) */
 if(d.st==='soar'){talt=Math.max(talt,skyTop(d,dt,sp));const a=Math.atan2(ty-d.y,tx-d.x),b=skyRound(d,a,sp+2);if(b!==a){tx=d.x+Math.cos(b)*6;ty=d.y+Math.sin(b)*6;tr=Math.max(tr,1.9)}}
 turn(d,Math.atan2(ty-d.y,tx-d.x),dt,tr);d.x=Math.max(1,Math.min(N-1,d.x+Math.cos(d.ang)*sp*dt));d.y=Math.max(1,Math.min(N-1,d.y+Math.sin(d.ang)*sp*dt));if(d.st==='soar')skyOut(d,dt);
 d.alt+=Math.max(-dt*26,Math.min(dt*(d.st==='takeoff'?22:14),talt-d.alt));d.alt=Math.max(0,d.alt);flyBase(d,dt);
 /* banked into the turn (steeper the tighter and faster it turns), nose up when climbing, down when gliding down */
 if(dt>0){const air=d.alt>4&&!d.dying&&!(d.st==='takeoff'&&d.lt<QLT)&&!(d.st==='descend'&&d.alt<QLA),tw=air?Math.max(-.62,Math.min(.62,angD(d.ang,qa0)/dt*sp*.34)):0,pw=air?Math.max(-.22,Math.min(.22,(d.alt-qz0)/dt/70)):0,k=Math.min(1,dt*1.8);
  d.bank=(d.bank||0)+(tw-(d.bank||0))*k;d.pit=(d.pit||0)+(pw-(d.pit||0))*k}
 d.flap=(d.st==='takeoff'&&!(d.lt<QLT))||(d.st==='descend'&&d.alt<12)?1:Math.max(0,(d.flap||0)-dt);if(d.flap>0)d.wp+=dt*1.6;d.it+=dt}
/* a flyer's height is kept over a smoothed ground (d.gb) that looks ahead and around it: it rises early for a plateau in
   its path (at most 80 px/s) and sinks back gently (25 px/s) after, so a cliff edge passing underneath no longer jerks it
   up or drops it. With cliffs about, airborne flyers also keep a little higher (pteros +30 px, quetz +20). Both blend in
   with height above the ground, so landing, perching and dives still meet the ground itself */
/* (dg263) eased, not stepped: a soft spring (glide) with a long look ahead (12 tiles, about two seconds of flight) and
   all round (to 6 tiles), so it starts rising early and slowly, eases to a stop, and settles back the same way; and the
   drawn height no longer snaps up to the ground when the smoothed level lags under it (it only keeps clear of it) */
function glide(o,k,tg,dt,w,up,dn){const kv=k+'v';let x=o[k],v=o[kv]||0;const n=Math.max(1,Math.ceil(dt/.034)),h=dt/n;
 for(let i=0;i<n;i++){v+=(w*w*(tg-x)-2*w*v)*h;v=Math.max(-dn,Math.min(up,v));x+=v*h}o[k]=x;o[kv]=v}
function flyBase(d,dt){const g=gz(d.x,d.y);if(d.alt<.5||d.gb==null){d.gb=g;d.gbv=0;return}let m=g;const c=Math.cos(d.ang),s=Math.sin(d.ang);
 for(let k=1.5;k<=12;k+=1.5){const x=d.x+c*k,y=d.y+s*k;if(x>1&&y>1&&x<N-1&&y<N-1)m=Math.max(m,gz(x,y))}
 /* and all round: a flyer circling meets cliffs from the side, where looking along its heading misses them */
 for(const r of[2,4,6])for(let a=0;a<8;a++){const x=d.x+Math.cos(a*.7854)*r,y=d.y+Math.sin(a*.7854)*r;if(x>1&&y>1&&x<N-1&&y<N-1)m=Math.max(m,gz(x,y))}
 glide(d,'gb',m,dt,1.6,55,22)}
const flyH=(d,g)=>{const a=d.alt||0,w=Math.min(1,a/30),lift=CLS.length?(d.k==='quetz'?20:30):0,b=g+((d.gb??g)+lift-g)*w;return Math.max(b,g-a+Math.min(a,8))};
function snatch(d,o){o.dead=true;anyDead=true;d.hun=Math.max(0,d.hun-.6);d.carry=12;burst(o.x,o.y,'#c8303a',4,6);puff(o.x,o.y,'dust')}
/* ----
