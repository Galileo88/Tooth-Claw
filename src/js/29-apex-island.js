/* ================= Apex Island: the meteor crater isle (dg194) =================
   The crater isle is home to the biggest hunters there are and the herds they live on, and it is where meteorite iron
   is found away from a shower:
   - iron boulders: some of the isle's own rocks are meteorite iron (rs 'rockI'). Any pick breaks off one piece of iron a
     hit, APX_FE pieces in all; a boulder mined out stays gone.
   - mounds (prop 'imnd'): low heaps of dark, ashy earth on a scorch mark over buried iron, on the isle's low ground. Three digs with the
     shovel and it gives up 1-2 pieces of iron and leaves a hole. Each meteor shower buries a few more (apxBury), up to
     twice as many as the isle starts with.
   - two screaming egg sites: pterosaur rookeries on the rim's cliff tops (landmarks, like the Screaming Rocks but with
     no quetzalcoatlus: just aggressive pterodactyls round the nests; eggs come back every couple of days).
   - its animals: an apex raptor pack, a pair of apex T-rexes, an apex terror bird, an apex saber-tooth and an apex
     spinosaurus by the lagoon, and herds of parasaurolophus, stegosaurus and triceratops. They are the isle's own
     (d.isl): they spawn only on it, round you while it's near, and never leave it; no other land animal spawns on it or
     walks onto it. An apex kind wiped out (every one of it there killed) comes back 3-5 days later (P.apxT).
   Everything generated here is made last, after the landmarks (apxGen in newGame), so older saves still line up with
   the things they changed. ---------- */
/* the crater isle's land and the water round it: within 1.12 of its radius of the crater's middle (the other islands'
   land has all sunk away by 1.15, so nothing else is in it) */
const crtZone=(x,y)=>!!CRT&&(x-CRT.x)**2+(y-CRT.y)**2<(CRT.Rn*1.12)**2;
/* set while spawning the isle's own animals: canSpawn skips the biome and the crater check, spawnGroup the head count */
let ISLSP=0;
const APX_FE=4;
ISLN[4]='Apex Island';ISLS[4]='Apex Island';
FB.rockI='rock';/* drawn as a plain rock until its own model is baked */
/* ---- materials: the iron boulders and mounds ---- */
mat('mnds',['#2a2522','#3a332e','#4c433c','#5e534a','#70645a'],'#0e0b09');/* scorched, ashy crater earth: dark against the red crater floor */
/* the apex raptor, terror bird and saber-tooth: their colours, swapped in by the object shader (23, APXM) */
mat('rapA',['#1c211d','#283029','#364037','#465146','#566355'],'#080a08');
mat('rapSA',['#080908','#0e100e','#141714','#1b1f1b','#232823'],'#030403');
mat('rapBA',['#4a463e','#6a6458','#8c8474','#aaa290'],'#141210');
mat('trbA',['#1c211d','#283029','#364037','#465146','#566355'],'#080a08');
mat('trbDA',['#0a0c0a','#111411','#191d19','#222722'],'#040504');
mat('trbNA',['#3a403a','#4c544b','#60695e','#757f72','#8a9586'],'#101310');
mat('trbSA',['#3a3a40','#4e4e56','#64646e','#7a7a86'],'#101014');
mat('trbWA',['#5a5852','#76746c','#94928a','#b0aea4'],'#1a1a18');
mat('trbRA',['#4a5446','#5e6a58','#74806c','#8a9682','#a0ac96'],'#141812');
mat('trbKA',['#6a6250','#8e846c','#b2a88a','#d0c6a6','#e6dec0'],'#221e16');
mat('trbLA',['#1e1612','#2c201a','#3c2c22','#4c382c','#5c4636'],'#0a0706');
mat('catA',['#1e221f','#2a302b','#384038','#475046','#566055','#66705f'],'#080a08');
mat('catSA',['#080908','#0e100e','#141714','#1b1f1b','#232823'],'#030403');
/* the lagoon's apex kronosaurus and elasmosaurus (dg224): near-black backs with the isle's dark green-grey, pale grey bellies */
mat('kroA',['#0b0f12','#12181d','#1b232a','#263038','#323e46','#404e56'],'#040608');
mat('kroSA',['#080b0e','#0d1216','#141a20','#1d252c','#27313a'],'#040608');
mat('kroBA',['#3e463f','#58625a','#747e74','#8e988c'],'#0a0c0a');
mat('elaA',['#0c1210','#151e1a','#202b25','#2c3a32','#3a4a40'],'#050806');
mat('elaSA',['#080c0a','#0e1411','#151e19','#1e2a23','#28362e'],'#050806');
mat('elaBA',['#464c42','#62685c','#80867a','#9ca294'],'#0c0e0b');
APXM.push({rap:'rapA',rapS:'rapSA',rapB:'rapBA'},
 {trb:'trbA',trbD:'trbDA',trbN:'trbNA',trbS:'trbSA',trbW:'trbWA',trbR:'trbRA',trbK:'trbKA',trbL:'trbLA'},
 {cat:'catA',catS:'catSA'},
 {kro:'kroA',kroS:'kroSA',kroB:'kroBA'},
 {ela:'elaA',elaS:'elaSA',elaB:'elaBA'});

/* ---- models ---- */
/* an iron boulder: a lump of dark meteorite iron, pitted, with rust in its hollows and bright metal where it's been
   struck; st 0-3 as it's mined away, like a rock */
function irockM(v,st){const b=PR.length;rockM(v,st,'miron');
 const ip=pc=>{const h=hsh3(pc[0]*1.1|0,pc[1]*1.1|0,pc[2]*1.1|0);return[h>.86?'ihmr':h<.12?'mrust':null,(hsh3(pc[0]*1.9|0,pc[1]*1.9|0,pc[2]*1.9|0)-.5)*.3]};
 for(let i=b;i<PR.length;i++)PR[i].pat=ip}
/* a mound: a low dome of scorched earth with lumps of iron showing through, dug lower each time (st 0-2) */
function imndM(st){const r=mkR(7713),k=[1,.7,.42][st],K=1.35,sp=pc=>[hsh3(pc[0]*.8|0,pc[1]*.8|0,pc[2]*.8|0)>.72?'ash':null,(hsh3(pc[0]*1.5|0,pc[1]*1.5|0,pc[2]*1.5|0)-.5)*.3];
 E([0,1.5*k*K,0],[6.6*K,2.6*k*K,5.8*K],ID,'mnds',1,sp);E([.8*K,2.8*k*K,-.6*K],[3.8*K,1.7*k*K,3.3*K],Ry(.5),'mnds',1,sp);
 for(let i=0;i<8;i++){const a=i/8*TAU+r()*.5,d=(5.6+r()*1.4)*K,q=(.8+r()*.6)*K;E([Math.cos(a)*d,.45,Math.sin(a)*d],[1.3*q,.65*q,1.1*q],Ry(a),r()<.6?'mnds':'ash',2)}
 const mp=pc=>{const h=hsh3(pc[0]|0,pc[1]|0,pc[2]|0);return[h>.62?'ihmr':h<.15?'mrust':null,(hsh3(pc[0]*1.7|0,pc[1]*1.7|0,pc[2]*1.7|0)-.5)*.3]};
 /* the iron showing: more of it the deeper it's dug */
 const L=[[1.8,3,1.2,1.1],[-2.4,2.3,-1,.95],[.2,3.7,-2.1,.85],[-1,1.9,2.6,1]].slice(0,2+st);
 for(const[x,y,z,s]of L)E([x*K,y*k*K+(st?.3:0),z*K],[1.7*s,1.1*s,1.4*s],Ry(x),'miron',3,mp)}
LATE.push(()=>{MD.rockI=[0,1,2].map(v=>model([0,1,2,3].map(s=>()=>irockM(v,s))));MD.imnd=model([0,1,2].map(st=>()=>imndM(st)))});

/* ---- generation (newGame, last of all) ---- */
function apxGen(){if(!CRT)return;const r=mkR((WSEED^0x5ea1f00d)|0),C=CRT,Rn=C.Rn,sq=Math.sqrt(WSC);
 const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
 const spaced=(L,x,y,d)=>L.every(q=>Math.hypot(q.x-x,q.y-y)>d);
 /* iron boulders: some of the isle's grey rocks, well spread out */
 {const nb=Math.round(5*sq),got=[];for(const p of shuffle(props.filter(p=>p.k==='rock'&&!p.rs&&!p.lmc&&crtZone(p.x,p.y)))){if(got.length>=nb)break;
   if(!spaced(got,p.x,p.y,Rn*.22))continue;p.rs='rockI';p.amt=APX_FE;got.push(p)}}
 /* mounds of buried iron on the low ground */
 for(let i=0,n=Math.round(4*sq),t=0;i<n&&t<4000;t++){const s=apxSpot(r,1.2);if(!s||!spaced(MOUNDS,s[0],s[1],Rn*.15))continue;apxMound(s[0],s[1],r);i++}
 /* the screaming egg sites */
 if(PHG){const nm=['Shrieking Ledge','Wailing Crag'],at=[];
  for(let n=0;n<2;n++){const s=apxHigh(r,at,Rn,nm[n]);if(!s)break;at.push(s);lmClear(s[0],s[1],LMR.rook[0]+1.2,LMR.rook[1]+1.2,s[2],true);
   const L={id:LMS.length,t:'rook',x:s[0],y:s[1],isl:4,nm:nm[n],ang:s[2]};LMS.push(L);lmBuild(L,r);ROOKS[ROOKS.length-1].nq=1;
   if(LMV>=3)L.rc=s[3]}}}
const MOUNDS=[];
/* a spot for a mound: the isle's low ground (badlands floor or rocky ground off the cliff tops), dry and clear */
function apxSpot(r,clear){const C=CRT,a=r()*TAU,d=(.46+r()*.66)*C.Rn,x=C.x+Math.cos(a)*d,y=C.y+Math.sin(a)*d,t=tile(Math.floor(x),Math.floor(y));
 if(!crtZone(x,y)||(t!==6&&t!==7)||!canStand(x,y,.5)||(PHG&&cliffH(x,y)>6)||!spotFree(x,y,clear)||rampZone(x,y))return null;return[x,y]}
function apxMound(x,y,r){return addProp({k:'imnd',x,y,v:r()*12|0,sh:0,rg:0,hp:3,ang:r()*TAU})}
/* Layout 3 checks routes before clearing a site. Prefer the rim, then a reachable
   shelf, then open ground on the island. Older worlds must keep their prop indices. */
function apxHigh(r,at,Rn,nm){const C=CRT,L=[],shelves=[],ground=[],st=Math.max(1,Math.floor(N/450));
 for(let j=Math.floor(C.y-Rn*1.1);j<C.y+Rn*1.1;j+=st)for(let i=Math.floor(C.x-Rn*1.1);i<C.x+Rn*1.1;i+=st){const x=i+.5,y=j+.5;if(x<8||y<8||x>N-8||y>N-8||!crtZone(x,y)||!walk(x,y))continue;
  const h=gz(x,y);if(h<CTH-6){if(LMV>=3&&land(x,y))ground.push([x,y]);continue}let e=0;for(let a=0;a<12&&!e;a++)for(const f of[2.4,3.2,4])if(gz(x+Math.cos(a*PI/6)*f,y+Math.sin(a*PI/6)*f)<h-20){e=1;break}if(e)L.push([x,y]);else if(LMV>=3)shelves.push([x,y])}
 let blocked=false;
 for(const pool of LMV>=3?[L,shelves,ground]:[L]){
  /* Do not add a second lowland nest where there never was a second cliff site. */
  if(pool===ground&&at.length&&!blocked)break;
  shuffle2(pool,r);for(const[x,y]of pool.slice(0,900)){
   if(at.some(q=>Math.hypot(q[0]-x,q[1]-y)<Rn*.7))continue;
   const an=r()*TAU;if(lmFit(x,y,LMR.rook[0],LMR.rook[1],an)<0)continue;
   if(LMV<3)return[x,y,an];
   blocked=true;if(LMRCH&&!LMRCH(x,y))continue;
   const start=VINES.length,site={t:'rook',isl:4,x,y,nm};lmReach([site]);
   if(site.rc)return[x,y,an,site.rc];
   while(VINES.length>start)VINES.pop().c.vine=null}}
 return null}
function shuffle2(a,r){for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}

/* ---- iron: mining a boulder, digging a mound, a shower burying more ---- */
function mineIron(p){if(!(p.amt>0))return;if(room('miron')<1){p.sh=.15;packFull();return}svTouch(p);p.amt--;give('miron',1);jrSee('m:rock');burst(p.x,p.y,'#4c505a',7,6);burst(p.x,p.y,'#c8d2de',3,4);
 if(!P.apxF){P.apxF=1;toast('Meteorite iron, fused into the rock')}if(p.amt<=0){p.rg=0;puff(p.x,p.y,'dust')}}
function digMound(p){if(!hasProp(p))return;P.cd=TW.shovel[2];P.atk=.3;swingSnd('axe');
 if((p.hp|0)<=1&&room('miron')<1){packFull();return}
 p.hp=(p.hp|0)-1;burst(p.x,p.y,'#433022',10,6);puff(p.x,p.y,'dust');gatherSnd({k:'rock'});wear('shovel');p.sh=.2;
 if(p.hp>0)return;const n=1+(R()<.5?1:0);delProp(p);give('miron',n);pickSnd('stone');burst(p.x,p.y,'#4c505a',6,5);
 addProp({k:'hole',x:p.x,y:p.y,v:R()*12|0,sh:0,rg:0,age:0,sand:0});
 if(!P.apxM){P.apxM=1;toast(`Buried meteorite iron: ${n} piece${n>1?'s':''}`)}logEv('dug a mound: '+n+' iron')}
/* a meteor shower buries a few more on the isle, away from everyone (the host makes them; they reach the others as
   world things) */
function apxBury(){if(!CRT||!mtrHost())return;const r=R,cap=Math.round(8*Math.sqrt(WSC));let n=2+Math.floor(R()*2);
 for(let t=0;t<600&&n>0&&MOUNDS.length<cap;t++){const s=apxSpot(r,1.2);if(!s||!spaced2(s[0],s[1]))continue;apxMound(s[0],s[1],r);n--}}
const spaced2=(x,y)=>MOUNDS.every(q=>Math.hypot(q.x-x,q.y-y)>CRT.Rn*.12)&&(PL.length?PL:[P]).every(q=>!q||q.x==null||Math.hypot(q.x-x,q.y-y)>20);

/* ---- its animals ---- */
/* kind, how many in the group, apex (bsz: drawn bigger; hp: times its kind's), shore: lives by the lagoon */
const APX=[{k:'raptor',n:()=>3,ap:1,bz:1.25,hk:2.2},{k:'rex',n:()=>2,ap:1,bz:1.22,hk:2.2},{k:'terrorbird',n:()=>1,ap:1,bz:1.3,hk:2.2},
 {k:'saber',n:()=>1,ap:1,bz:1.3,hk:2.2},{k:'spino',n:()=>1,ap:1,bz:1.2,hk:2.2,shore:1},
 {k:'para',n:()=>3+(R()*3|0)},{k:'stego',n:()=>1+(R()<.5?1:0)},{k:'trike',n:()=>1+(R()<.5?1:0)},
 /* the crater lagoon's own (dg224): an apex kronosaurus and a pair of apex elasmosaurs, born in it and never leaving it
    (swimOkD, 09); added last, so older saves' come-back days (P.apxT) still line up */
 {k:'krono',n:()=>1,ap:1,bz:1.3,hk:2.2,sea:1},{k:'elasmo',n:()=>2,ap:1,bz:1.25,hk:2.2,sea:1}];
/* P.apxT: when each apex kind may come back after it was wiped out (game days; a flat list, in APX order) */
function apxDied(d){const i=APX.findIndex(a=>a.k===d.k);if(i<0)return;if(dinos.some(o=>o!==d&&o.isl&&o.k===d.k&&live(o)))return;
 const T=P.apxT||(P.apxT=APX.map(()=>0));T[i]=gameDays()+3+R()*2;logEv('apex island '+d.k+' wiped out; back on day '+T[i].toFixed(1))}
/* from manage(): while the isle is in reach, each of its kinds that isn't about gets a group, out of sight */
function apxManage(){if(!CRT||!P||!SPR.rex)return;if(Math.hypot(P.x-CRT.x,P.y-CRT.y)>CRT.Rn*1.12+SPN)return;apxStray();
 APX.forEach((a,i)=>{if(dinos.some(d=>d.isl&&d.k===a.k&&!d.dead&&!d.dying))return;if(a.ap&&gameDays()<((P.apxT||[])[i]||0))return;if(R()<.5)return;apxSpawn(a)})}
function apxSpawn(a){const C=CRT,s=SP[a.k],far=16*SPF/15;
 for(let t=0;t<80;t++){const an=R()*TAU,d=(a.sea?R()*.42:a.shore?.42+R()*.14:.46+R()*.66)*C.Rn,x=C.x+Math.cos(an)*d,y=C.y+Math.sin(an)*d,pd=nearPD(x,y);
  if(pd<far||pd>SPN||!crtZone(x,y)||(a.sea&&!inLagoon(x,y)))continue;
  ISLSP=1;let ok=false;const k0=dinos.length;try{ok=spawnGroup(a.k,a.n(),0,[x,y],a.bz)}finally{ISLSP=0}if(!ok)continue;
  for(let i=k0;i<dinos.length;i++){const e=dinos[i];e.isl=1;if(a.ap&&!e.baby){e.apex=1;e.bsz=a.bz;e.hp=s.hp*a.hk}}
  logEv('apex island: '+a.k+' x'+(dinos.length-k0));return true}
 return false}
/* (an animal of elsewhere that ended up on the isle, from an older save, leaves once you're away from it) */
function apxStray(){for(const d of dinos)if(!d.isl&&!d.tame&&!d.sp.fly&&!d.sp.aq&&d.k!=='archelon'&&!d.dying&&!d.dead&&crtZone(d.x,d.y)&&nearPD(d.x,d.y)>16){d.dead=true;anyDead=true}}

