/* ===== Achievements (called feats in the code) =====
   Unlocks and counters belong to this save's player. Stable ids also let the
   optional Steam bridge report platform achievements independently.
   Each has a little cave painting, made from the game's own animal models seen side on (or from above, for flyers
   and swimmers) and painted in red and yellow ochre and white clay. A feat not yet done shows only a faint scratched
   outline of its painting. */
const FEATS=[
 /* hunting */
 {id:'first_kill',g:'hunt',n:'First Kill',d:'Bring down any creature.',art:[{s:'compy',x:30,y:14,w:28,h:20},{m:'throw',x:6,y:6,h:32,t:'spear'}]},
 {id:'bare_hands',g:'hunt',n:'Bare Hands',d:'Kill a compy with no weapon.',art:[{s:'compy',x:32,y:16,w:26,h:20,f:1},{m:'arms',x:12,y:6,h:32}]},
 {id:'knife_raptor',g:'hunt',n:'Close Quarters',d:'Kill a raptor with a knife.',art:[{s:'raptor',x:24,y:6,w:38,h:30,f:1},{m:'stab',x:4,y:8,h:30,t:'knife'}]},
 {id:'sky_shot',g:'hunt',n:'Out of the Sky',d:'Shoot a pterodactyl down with your bow.',art:[{s:'ptero',top:1,x:22,y:2,w:38,h:22},{m:'bow',x:6,y:12,h:30,t:'bow'}]},
 {id:'rex',g:'hunt',n:'Tyrant Slayer',d:'Kill a T-rex.',art:[{s:'rex',x:4,y:4,w:56,h:36},{sp:[[18,4,28,22],[30,2,36,20],[40,6,42,24]]}]},
 {id:'spino',g:'hunt',n:'River Giant',d:'Kill a spinosaurus.',art:[{s:'spino',x:2,y:2,w:60,h:34},{wv:[4,38,56,2]},{sp:[[24,2,30,18],[36,4,38,20]]}]},
 {id:'apex',g:'hunt',n:'Lord of the Rocks',d:'Kill the great quetzalcoatlus of the Screaming Rocks.',art:[{s:'quetz',top:1,x:4,y:2,w:56,h:30},{sp:[[24,30,30,14],[34,32,36,16]],c:'y'}]},
 {id:'apex_rex',g:'hunt',n:'Tyrant King',d:'Kill the apex T-rex.',art:[{s:'rex',x:0,y:2,w:64,h:40,c:'w'},{sp:[[20,4,28,22],[30,2,36,20],[40,6,42,24],[48,10,48,26]]}]},
 {id:'apex_spino',g:'hunt',n:'King of the River',d:'Kill the apex spinosaurus.',art:[{s:'spino',x:0,y:0,w:64,h:36,c:'w'},{wv:[2,40,60,2]},{sp:[[22,2,28,18],[34,4,36,20],[44,6,44,22]]}]},
 {id:'mammoth',g:'hunt',n:'Mammoth Hunter',d:'Kill a woolly mammoth.',art:[{s:'mammoth',x:10,y:4,w:46,h:36,fr:2},{sp:[[22,2,30,18],[34,0,38,16]]}]},
 {id:'saber',g:'hunt',n:'Fang for Fang',d:'Kill a sabre-toothed cat.',art:[{s:'saber',x:8,y:8,w:50,h:30,fr:2},{sp:[[26,4,32,20]]}]},
 {id:'bronto',g:'hunt',n:'Earthshaker',d:'Kill a brontosaurus.',art:[{s:'bronto',x:4,y:0,w:56,h:42,fr:2},{sp:[[22,12,28,26],[30,14,34,28],[38,12,40,28]]}]},
 {id:'terror',g:'hunt',n:'Terror Bird',d:'Kill a terror bird.',art:[{s:'terrorbird',x:12,y:0,w:40,h:42},{sp:[[20,10,28,20]]}]},
 {id:'krono',g:'hunt',n:'Sea Monster',d:'Kill a kronosaurus.',art:[{s:'krono',top:2,x:6,y:4,w:52,h:28},{wv:[2,34,60,3]}]},
 {id:'hunts_100',g:'hunt',n:'Hundred Hunts',d:'Kill 100 creatures in this save.',cnt:['kills',100],art:[{hand:[0,6,30]},{ty:[34,6,20,2]}]},
 /* staying alive */
 {id:'survive_10',g:'live',n:'Living Off the Land',d:'Survive 10 days with both survival settings on.',art:[{sun:[16,16,9],c:'y'},{dots:[29,5,30,8]}]},
 {id:'survive_30',g:'live',n:'Seasoned Survivor',d:'Survive 30 days with both survival settings on.',art:[{moon:[16,16,9]},{dots:[29,5,30,8]}]},

 {id:'first_light',g:'live',n:'First Light',d:'Live through your first night.',art:[{sun:[32,36,10,1],c:'y'},{ln:[[2,36,62,36]]}]},
 {id:'day_7',g:'live',n:'Seven Days',d:'Reach day 7 in one world.',art:[{sun:[14,14,8],c:'y'},{ty:[30,14,7,2]}]},
 {id:'day_30',g:'live',n:'Thirty Days',d:'Reach day 30 in one world.',art:[{moon:[12,14,9],c:'w'},{dots:[26,6,30,8]}]},
 {id:'outrun',g:'live',n:'Outrun the Tyrant',d:'Get away from a T-rex that is chasing you.',art:[{s:'rex',x:0,y:6,w:42,h:30},{m:'run',x:44,y:8,h:28}]},
 {id:'close_call',g:'live',n:'By a Thread',d:'Fall to 5 health or less, then heal back to 40.',art:[{hand:[14,2,36]}]},
 {id:'cold_night',g:'live',n:'Cold Crossing',d:'Walk 60 paces across the frozen island in one night.',art:[{moon:[50,10,7],c:'w'},{ft:[2,34,44,8]},{m:'walk',x:44,y:12,h:28,c:'w'}]},
 /* exploring */
 {id:'islands',g:'explore',n:'Island Hopper',d:'Set foot on all five islands.',art:[{isl:1},{wv:[2,38,60,2]}]},
 {id:'mapped_one',g:'explore',n:'Cartographer',d:'Map a whole island.',art:[{coast:[32,22,22,15,7]}]},
 {id:'mapped_all',g:'explore',n:'Every Shore',d:'Map every island.',art:[{coast:[16,12,12,8,3]},{coast:[48,12,10,7,4],c:'y'},{coast:[18,33,10,7,5],c:'y'},{coast:[46,33,12,7,6]}]},
 {id:'landmarks_3',g:'explore',n:'Wanderer',d:'Find three landmarks.',art:[{ft:[2,30,60,9]},{dots:[50,6,3,3],c:'y'}]},
 {id:'landmarks_all',g:'explore',n:'Seen It All',d:'Find one of every kind of landmark.',art:[{ring:[32,22,14,6]},{ft:[26,20,10,2],c:'y'}]},
 {id:'high_stone',g:'explore',n:'Above the Trees',d:'Climb to the top of a stone spire.',art:[{spire:[24,4,16,40]},{m:'arms',x:26,y:-2,h:14,c:'y'}]},
 {id:'warm_pool',g:'explore',n:'Hot Soak',d:'Bathe in the warm water of a spring.',art:[{wv:[4,30,56,3]},{steam:[[18,26],[32,24],[46,26]],c:'w'}]},
 {id:'geyser',g:'explore',n:'The Earth Breathes',d:'Be close by when a geyser erupts.',art:[{plume:[32,40,36]},{wv:[8,38,48,1]}],c:'w'},
 {id:'egg_thief',g:'explore',n:'Egg Thief',d:'Take an egg from the Screaming Rocks.',art:[{s:'quetz',top:1,x:10,y:0,w:44,h:24},{egg:[[22,34,4],[32,35,4],[42,34,4]],c:'w'}]},
 {id:'edge',g:'explore',n:'Edge of the World',d:'Sail the Great Canoe to the edge of the world.',art:[{raft:[10,26,44]},{wv:[2,34,60,2]},{wv:[6,40,52,2]}]},
 {id:'raft',g:'explore',n:'Cast Off',d:'Build a raft.',art:[{raft:[10,26,44]},{wv:[2,34,60,2]},{m:'stand',x:26,y:4,h:22,t:'spear'}]},
 /* the camp */
 {id:'toolmaker',g:'camp',n:'Toolmaker',d:'Make your first tool.',art:[{axe:[14,4,36]},{m:'stand',x:40,y:8,h:30}]},
 {id:'bone_age',g:'camp',n:'Bone Age',d:'Make every bone tool.',art:[{bone:[[8,10,30,14],[34,30,56,22],[12,34,28,38]]}],c:'w'},
 {id:'shelter',g:'camp',n:'Shelter',d:'Build a lean-to or a hide tent.',art:[{lean:[12,4,40,38]}]},
 {id:'stockade',g:'camp',n:'Stockade',d:'Build 20 walls in this save.',cnt:['walls',20],art:[{pal:[6,10,52,30,9]}]},
 {id:'harvest',g:'camp',n:'First Harvest',d:'Harvest wheat you planted.',art:[{wheat:[[16,40,30],[30,40,34],[44,40,28]]}],c:'y'},
 {id:'camp_cook',g:'camp',n:'Camp Cook',d:'Cook every kind of meal on a fire.',art:[{fire:[32,40,32]},{fire:[32,38,16],c:'y'}]},
 {id:'hatchling',g:'camp',n:'Hatchling',d:'Hatch a compy in a nest box.',art:[{egg:[[20,30,9]],c:'w',cr:1},{s:'compy',x:30,y:16,w:28,h:20,f:1}]},
 {id:'pack',g:'camp',n:'Pack of Three',d:'Keep three tame compys at once.',art:[{s:'compy',x:0,y:2,w:34,h:22,f:1},{s:'compy',x:24,y:20,w:34,h:22,f:1},{s:'compy',x:-2,y:22,w:30,h:20,f:1},{m:'stand',x:48,y:2,h:24,c:'y'}]},
 {id:'dressed',g:'camp',n:'Dressed to Hunt',d:'Wear bone armour and a skull helmet together.',art:[{m:'stand',x:22,y:2,h:40,t:'spear',sk:1}]}];
const FTI={};FEATS.forEach((f,i)=>{f.i=i;FTI[f.id]=f});
const FTG=[['hunt','Hunting'],['live','Staying alive'],['explore','Exploring'],['camp','The camp']];

/* Copy both maps so a running game never mutates an earlier snapshot.
   The old browser-wide record cannot identify which world earned a feat. */
function ftRecord(p){
 if(p.feats)return {got:{...p.feats.got},n:{...p.feats.n}};
 const D=p.did||{},kills=p.kills|0,walls=Math.max(D.wall?1:0,(D.spikes|0)+(D.logw?1:0)),got={};
 if(kills>0)got.first_kill=true;
 if(p.endN>0)got.edge=true;
 if(p.jr?.includes('b:lean')||p.jr?.includes('b:tent'))got.shelter=true;
 const n={kills,walls};
 for(const f of FEATS)if(f.cnt&&n[f.cnt[0]]>=f.cnt[1])got[f.id]=true;
 return {got,n}}
function ftReset(){
 ftQ.length=0;ftCT=0;FTW=null;ftT=1;ftSlow=8;ftDirty=1;
 $('ftCard').classList.remove('on')}
const featGot=id=>!!P?.feats?.got[id],ftLive=()=>!!(P&&P.alive&&state!=='title'&&state!=='dead');
let ftQ=[],ftCT=0;
function feat(id){if(!ftLive()||!FTI[id]||featGot(id))return;P.feats.got[id]=Date.now();logEv('feat: '+id);ftQ.push(id);ftDirty=1;
 try{if(window.STEAM&&STEAM.unlock)STEAM.unlock(id)}catch(e){}}
function featAdd(k,v=1){if(!ftLive())return;const n=P.feats.n;n[k]=(n[k]|0)+v;for(const f of FEATS)if(f.cnt&&f.cnt[0]===k&&n[k]>=f.cnt[1])feat(f.id);ftDirty=1}

/* ---------- what triggers them ---------- */
let FTW=null;/* the weapon of a kill when it isn't the one in your hand (an arrow already flying) */
function featKill(d){const w=FTW||P.tool||'fist',k=d.k;featAdd('kills');feat('first_kill');
 if(k==='compy'&&(w==='fist'||w==='hand'))feat('bare_hands');
 if(k==='raptor'&&/knife/.test(w))feat('knife_raptor');
 if(k==='ptero'&&/bow/.test(w))feat('sky_shot');
 if(d.apex&&(k==='rex'||k==='spino'||k==='quetz'))feat(k==='rex'?'apex_rex':k==='spino'?'apex_spino':'apex');
 const M={rex:'rex',spino:'spino',mammoth:'mammoth',saber:'saber',bronto:'bronto',terrorbird:'terror',krono:'krono'};if(M[k])feat(M[k])}
const BONET=['bclub','bknife','bspear','baxe','bpick','bbow'],IRONT=['iclub','iknife','ispear','iaxe','ipick'],TOOLT=['club','knife','spear','axe','pick','bow','mallet','sickle','hoe','shovel',...BONET,...IRONT],MEALS=['meat','cfish','cegg','flatbread','cake','broth','fbroth'];
let ftT=0,ftSlow=0;
function featTick(dt){if(!ftLive())return;
 /* the T-rex: it has to have been after you for a few seconds, then lose you while you live */
 for(const d of dinos){if(d.k!=='rex'||!live(d))continue;const q=Math.hypot(d.x-P.x,d.y-P.y);
  if(d.st==='chase'&&!d.goal&&q<12)d.ftC=(d.ftC||0)+dt;else{if((d.ftC||0)>4&&q>9)feat('outrun');d.ftC=0}}
 /* the frozen island at night: paces walked there in one night */
 const nt=dark()>.8;if(nt&&islOf(P.x,P.y)===1&&land(P.x,P.y)){const v=Math.hypot(P.vx||0,P.vy||0);if(v<8)P.ftIce+=v*dt;if(P.ftIce>=60)feat('cold_night')}else if(!nt)P.ftIce=0;
 if(P.hp<=5)P.ftLow=1;else if(P.ftLow&&P.hp>=40){P.ftLow=0;feat('close_call')}
 if((ftT+=dt)<1)return;ftT=0;
 const D=DID(),M=P.made||{};
 if(P.survivalDays>=10)feat('survive_10');if(P.survivalDays>=30)feat('survive_30');
 if(dayN>=2)feat('first_light');if(dayN>=7)feat('day_7');if(dayN>=30)feat('day_30');
 if(D.look)feat('high_stone');if(D.soak)feat('warm_pool');if(D.geyser)feat('geyser');if(D.pegg)feat('egg_thief');
 if(TOOLT.some(t=>M[t]))feat('toolmaker');if(BONET.every(t=>M[t]))feat('bone_age');if(MEALS.every(t=>M[t]))feat('camp_cook');
 if(P.raftMade||M.raft)feat('raft');if(P.armor===2&&P.helm)feat('dressed');if(tames().length>=3)feat('pack');
 if(land(P.x,P.y)){const s=P.ftIsl||(P.ftIsl=[0,0,0,0,0]);s[islMap(P.x,P.y)]=1;if(ISLS.every((_,q)=>s[q]))feat('islands')}/* all five, Apex Island too (dg304) */
 const F=P.lmF||[];if(F.length>=3)feat('landmarks_3');if(F.length){const ks=new Set(F.map(id=>{const L=LMS.find(l=>l.id===id);return L&&L.t}));if(Object.keys(LMT).every(t=>ks.has(t)))feat('landmarks_all')}
 if((ftSlow+=1)>=8){ftSlow=0;const s=islSeen();if(s.some(v=>v>=.97))feat('mapped_one');if(s.every(v=>v>=.97))feat('mapped_all')}}
function featCheck(){ftT=1;ftSlow=8;featTick(0)}

/* the card when one is done: shown one at a time, under the landmark card */
function featCard(dt){if(ftCT>0){if((ftCT-=dt)<=0)$('ftCard').classList.remove('on');return}
 const id=ftQ.shift();if(!id)return;const f=FTI[id],c=$('ftCard');c.querySelector('img').src=ftArt(f,1);c.querySelector('h3').textContent=f.n;c.querySelector('.d').textContent=f.d;
 c.classList.add('on');ftCT=4.2;nSnd('finish_craft',.5)}

/* ---------- the paintings ---------- */
const FW=64,FH=44,FTC={r:[178,72,42],y:[212,158,78],w:[226,214,188]};
const fHash=(x,y,s)=>{let h=(x*374761393+y*668265263+s*1442695041)|0;h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967296};
/* one frame of a model seen from the side (h=x across, v=y up) or from above, as a mask fitted into w x h */
function ftSil(k,fi,top,w,h){let md=MD[k];if(Array.isArray(md))md=md[0];if(!md||!md.fr)return null;const fr=md.fr[Math.min(fi,md.fr.length-1)],D=fr.D,n=fr.n;
 const H0=top===1?2:0,V0=top===1?0:top?2:1,Z0=top?1:2,sv=top===1?-1:1;let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;const L=[];
 for(let i=0;i<n;i++){const b=i*16,c=[D[b],D[b+1],D[b+2]],a=[0,1,2].map(j=>[D[b+3+j*3],D[b+4+j*3],D[b+5+j*3]]);
  /* m: columns are the three half-axes; its inverse maps a world offset into the unit sphere */
  const m=[[a[0][0],a[1][0],a[2][0]],[a[0][1],a[1][1],a[2][1]],[a[0][2],a[1][2],a[2][2]]],
   det=m[0][0]*(m[1][1]*m[2][2]-m[1][2]*m[2][1])-m[0][1]*(m[1][0]*m[2][2]-m[1][2]*m[2][0])+m[0][2]*(m[1][0]*m[2][1]-m[1][1]*m[2][0]);if(Math.abs(det)<1e-9)continue;
  const iv=[[(m[1][1]*m[2][2]-m[1][2]*m[2][1])/det,(m[0][2]*m[2][1]-m[0][1]*m[2][2])/det,(m[0][1]*m[1][2]-m[0][2]*m[1][1])/det],
   [(m[1][2]*m[2][0]-m[1][0]*m[2][2])/det,(m[0][0]*m[2][2]-m[0][2]*m[2][0])/det,(m[0][2]*m[1][0]-m[0][0]*m[1][2])/det],
   [(m[1][0]*m[2][1]-m[1][1]*m[2][0])/det,(m[0][1]*m[2][0]-m[0][0]*m[2][1])/det,(m[0][0]*m[1][1]-m[0][1]*m[1][0])/det]];
  const e=[0,1,2].map(r=>Math.hypot(m[r][0],m[r][1],m[r][2]));
  x0=Math.min(x0,c[H0]-e[H0]);x1=Math.max(x1,c[H0]+e[H0]);y0=Math.min(y0,sv*c[V0]-e[V0]);y1=Math.max(y1,sv*c[V0]+e[V0]);L.push({c,iv,e})}
 if(!L.length)return null;const s=Math.min(w/(x1-x0),h/(y1-y0)),ox=(w-(x1-x0)*s)/2,M=new Uint8Array(w*h);
 for(const{c,iv,e}of L){const dv=[iv[0][Z0],iv[1][Z0],iv[2][Z0]],A=dv[0]*dv[0]+dv[1]*dv[1]+dv[2]*dv[2];
  const xa=Math.max(0,Math.floor(ox+(c[H0]-e[H0]-x0)*s)),xb=Math.min(w-1,Math.ceil(ox+(c[H0]+e[H0]-x0)*s)),
   ya=Math.max(0,Math.floor(h-(sv*c[V0]+e[V0]-y0)*s)),yb=Math.min(h-1,Math.ceil(h-(sv*c[V0]-e[V0]-y0)*s));
  for(let y=ya;y<=yb;y++)for(let x=xa;x<=xb;x++){const q=[0,0,0];q[H0]=(x+.5-ox)/s+x0-c[H0];q[V0]=sv*((h-(y+.5))/s+y0)-c[V0];
   const o0=iv[0][0]*q[0]+iv[0][1]*q[1]+iv[0][2]*q[2],o1=iv[1][0]*q[0]+iv[1][1]*q[1]+iv[1][2]*q[2],o2=iv[2][0]*q[0]+iv[2][1]*q[1]+iv[2][2]*q[2],
    B=2*(o0*dv[0]+o1*dv[1]+o2*dv[2]),C=o0*o0+o1*o1+o2*o2-1;if(B*B-4*A*C>=0)M[y*w+x]=1}}
 return M}
/* a person, painted as people painted themselves: a stick body, a round head, thin limbs */
function ftMan(g,o){const H=o.h,x=o.x,y=o.y,u=H/32,P2=(a,b)=>[x+a*u,y+b*u],ln=(p,q,w=2.2)=>{g.lineWidth=w*u;g.beginPath();g.moveTo(...P2(...p));g.lineTo(...P2(...q));g.stroke()};
 g.save();if(o.f){g.translate(2*x+16*u,0);g.scale(-1,1)}
 const pose=o.m;let hip=[16,20],nk=[16,9],lA,rA,lL,rL;
 if(pose==='run'){hip=[15,19];nk=[18,8];lL=[[9,25],[5,31]];rL=[[21,25],[24,31]];lA=[[12,13],[8,16]];rA=[[23,12],[27,9]]}
 else if(pose==='walk'){lL=[[13,26],[12,31]];rL=[[19,25],[20,31]];lA=[[13,14],[12,19]];rA=[[19,14],[21,18]]}
 else if(pose==='throw'){hip=[15,20];nk=[17,9];lL=[[11,26],[8,31]];rL=[[19,26],[22,31]];lA=[[21,11],[25,12]];rA=[[11,8],[7,4]]}
 else if(pose==='stab'){hip=[14,20];nk=[17,9];lL=[[9,26],[6,31]];rL=[[19,26],[21,31]];lA=[[22,12],[27,12]];rA=[[12,14],[10,18]]}
 else if(pose==='bow'){lL=[[12,26],[10,31]];rL=[[20,26],[22,31]];lA=[[22,9],[27,8]];rA=[[19,10],[20,9]]}
 else if(pose==='arms'){lL=[[12,26],[10,31]];rL=[[20,26],[22,31]];lA=[[11,6],[9,1]];rA=[[21,6],[23,1]]}
 else{lL=[[14,26],[13,31]];rL=[[18,26],[19,31]];lA=[[13,14],[11,19]];rA=[[20,14],[23,12]]}
 g.lineCap='round';ln(nk,hip,2.8);for(const L of[lL,rL]){ln(hip,L[0]);ln(L[0],L[1])}for(const A of[lA,rA]){ln(nk,A[0],2);ln(A[0],A[1],2)}
 const hd=[nk[0]+.4,nk[1]-3.2];g.beginPath();g.arc(...P2(...hd),(o.sk?3.4:2.7)*u,0,TAU);g.fill();
 if(o.sk){ln([hd[0]-2,hd[1]-2],[hd[0]-4,hd[1]-6],1.4);ln([hd[0]+2,hd[1]-2],[hd[0]+4,hd[1]-6],1.4)}
 const hA=(pose==='arms'||pose==='walk'||pose==='stand'||pose==='run')?rA[1]:lA[1];
 if(o.t==='spear'){const a=pose==='throw'?rA[1]:hA,d=pose==='throw'?[1,.6]:pose==='stand'?[.15,-1]:[.85,-.5];ln([a[0]-d[0]*10,a[1]-d[1]*10],[a[0]+d[0]*12,a[1]+d[1]*12],1.3);
  const t=[a[0]+d[0]*12,a[1]+d[1]*12];g.beginPath();g.moveTo(...P2(t[0]+d[0]*3,t[1]+d[1]*3));g.lineTo(...P2(t[0]-d[1]*1.5,t[1]+d[0]*1.5));g.lineTo(...P2(t[0]+d[1]*1.5,t[1]-d[0]*1.5));g.fill()}
 else if(o.t==='knife'){const a=lA[1];ln(a,[a[0]+5,a[1]-1],1.6)}
 else if(o.t==='bow'){const a=lA[1];g.lineWidth=1.3*u;g.beginPath();g.arc(...P2(a[0]-5,a[1]),8*u,-1.1,1.1);g.stroke();ln([a[0]-1.4,a[1]-7.1],[a[0]-1.4,a[1]+7.1],.7);ln([a[0]-1.4,a[1]],[a[0]+6,a[1]-.4],.9)}
 g.restore()}
/* everything else: suns, moons, tallies, waves, footprints and the rest */
function ftGlyph(g,it){const ln=(a,b,c,d,w=2)=>{g.lineWidth=w;g.beginPath();g.moveTo(a,b);g.lineTo(c,d);g.stroke()},circ=(x,y,r)=>{g.beginPath();g.arc(x,y,r,0,TAU);g.fill()};g.lineCap='round';
 if(it.sun){const[x,y,r,half]=it.sun;g.beginPath();g.arc(x,y,r,half?Math.PI:0,TAU);g.fill();for(let i=0;i<(half?7:10);i++){const a=half?Math.PI+(i+.5)/7*Math.PI:i/10*TAU;ln(x+Math.cos(a)*(r+2.5),y+Math.sin(a)*(r+2.5),x+Math.cos(a)*(r+6),y+Math.sin(a)*(r+6),1.6)}}
 if(it.moon){const[x,y,r]=it.moon;g.beginPath();g.arc(x,y,r,0,TAU);g.fill();g.globalCompositeOperation='destination-out';g.beginPath();g.arc(x+r*.55,y-r*.2,r*.85,0,TAU);g.fill();g.globalCompositeOperation='source-over'}
 if(it.ty){const[x,y,n,cols]=it.ty;/* tally marks in fives: four strokes and one across */
  for(let i=0;i<n;i++){const gi=i/5|0,j=i%5,gx=x+(gi%cols)*15,gy=y+(gi/cols|0)*13;if(j<4)ln(gx+j*3.4,gy,gx+j*3.4+.4,gy+10,1.3);else ln(gx-1.5,gy+8,gx+11.5,gy+2,1.2)}}
 if(it.dots){const[x,y,n,cols]=it.dots;for(let i=0;i<n;i++)circ(x+(i%cols)*4.2,y+(i/cols|0)*5,1.1)}
 if(it.ln)for(const[a,b,c,d]of it.ln)ln(a,b,c,d,1.6);
 if(it.sp)for(const[a,b,c,d]of it.sp){ln(a,b,c,d,1.3);const dx=c-a,dy=d-b,q=Math.hypot(dx,dy);g.beginPath();g.moveTo(a-dx/q*2.5,b-dy/q*2.5);g.lineTo(a+dy/q*1.4,b-dx/q*1.4);g.lineTo(a-dy/q*1.4,b+dx/q*1.4);g.fill()}
 if(it.wv){const[x,y,w,n]=it.wv;g.lineWidth=1.5;for(let k=0;k<n;k++){g.beginPath();for(let i=0;i<=w;i+=1)g.lineTo(x+i,y-k*4+Math.sin(i*.55+k)*1.4);g.stroke()}}
 if(it.hand){const[x,y,S]=it.hand,s=S/36;/* a hand pressed to the rock: a palm and five spread fingers */
  g.beginPath();g.ellipse(x+17*s,y+27*s,6.2*s,7*s,0,0,TAU);g.fill();g.lineWidth=2.7*s;
  for(const[a,l]of[[-2.7,10],[-2.05,13],[-1.62,15],[-1.2,13.5],[-.75,10.5]]){const bx=x+17*s+Math.cos(a)*5*s,by=y+26*s+Math.sin(a)*5.5*s;g.beginPath();g.moveTo(bx,by);g.lineTo(bx+Math.cos(a)*l*s,by+Math.sin(a)*l*s);g.stroke()}}
 if(it.ft){const[x,y,w,n]=it.ft;for(let i=0;i<n;i++){const X=x+i*w/n,Y=y+(i%2?3:-1);g.beginPath();g.ellipse(X,Y,2.1,1.2,0,0,TAU);g.fill();circ(X+2.6,Y-.6,.6)}}
 if(it.isl){for(const[x,y,a,b]of[[12,12,8,6],[44,10,9,5],[16,30,7,5],[46,28,10,6]]){g.beginPath();g.ellipse(x,y,a,b,.3,0,TAU);g.fill()}}
 if(it.coast){const[x,y,a,b,sd]=it.coast;g.beginPath();for(let i=0;i<=40;i++){const t=i/40*TAU,r=1+(fHash(i%40,sd,1)-.5)*.35+Math.sin(t*3+sd)*.12;g.lineTo(x+Math.cos(t)*a*r,y+Math.sin(t)*b*r)}g.lineWidth=1.8;g.stroke()}
 if(it.ring){const[x,y,r,n]=it.ring;for(let i=0;i<n;i++){const a=i/n*TAU-Math.PI/2;circ(x+Math.cos(a)*r,y+Math.sin(a)*r,2.4)}}
 if(it.spire){const[x,y,w,h]=it.spire;g.beginPath();g.moveTo(x,y+h);g.lineTo(x+w*.18,y+h*.4);g.lineTo(x+w*.1,y+4);g.lineTo(x+w*.5,y);g.lineTo(x+w*.92,y+5);g.lineTo(x+w*.8,y+h*.45);g.lineTo(x+w,y+h);g.fill()}
 if(it.steam)for(const[x,y]of it.steam){g.lineWidth=1.3;g.beginPath();for(let i=0;i<=14;i++)g.lineTo(x+Math.sin(i*.6)*2,y-i*1.4);g.stroke()}
 if(it.plume){const[x,y,h]=it.plume;g.beginPath();g.moveTo(x-3,y);g.quadraticCurveTo(x-2,y-h*.6,x-8,y-h);g.quadraticCurveTo(x,y-h*1.1,x+8,y-h);g.quadraticCurveTo(x+2,y-h*.6,x+3,y);g.fill()}
 if(it.egg)for(const[x,y,r]of it.egg){g.beginPath();g.ellipse(x,y,r*.78,r,0,0,TAU);g.fill();if(it.cr){g.globalCompositeOperation='destination-out';g.lineWidth=1.2;g.beginPath();g.moveTo(x-r,y-r*.2);for(let i=0;i<5;i++)g.lineTo(x-r+(i+1)*r*.4,y-r*.2+(i%2?-2:2));g.stroke();g.fillRect(x-r,y-r*1.2,r*2,r*.9);g.globalCompositeOperation='source-over'}}
 if(it.raft){const[x,y,w]=it.raft;for(let i=0;i<5;i++){g.beginPath();g.ellipse(x+w/2,y+i*1.6-3,w/2,1,0,0,TAU);g.fill()}}
 if(it.axe){const[x,y,h]=it.axe,k=h/30;ln(x,y+h,x+12*k,y+4*k,2.6*k);g.beginPath();g.moveTo(x+7*k,y);g.quadraticCurveTo(x+24*k,y+1*k,x+23*k,y+13*k);g.lineTo(x+9*k,y+10*k);g.fill()}
 if(it.bone)for(const[a,b,c,d]of it.bone){ln(a,b,c,d,2.4);for(const[p,q]of[[a,b],[c,d]]){const dx=c-a,dy=d-b,l=Math.hypot(dx,dy),nx=-dy/l*1.6,ny=dx/l*1.6;circ(p+nx,q+ny,1.8);circ(p-nx,q-ny,1.8)}}
 if(it.lean){const[x,y,w,h]=it.lean;g.beginPath();g.moveTo(x,y+h);g.lineTo(x+w*.42,y);g.lineTo(x+w,y+h);g.closePath();g.lineWidth=2;g.stroke();for(let i=1;i<6;i++)ln(x+w*.42,y,x+i*w/6,y+h,1.1);ln(x+w*.42-3,y-3,x+w*.42+4,y+3,1.4)}
 if(it.pal){const[x,y,w,h,n]=it.pal;for(let i=0;i<n;i++){const X=x+i*w/(n-1),T=y+(i%2)*2;g.beginPath();g.moveTo(X-2,y+h);g.lineTo(X-2,T+3);g.lineTo(X,T);g.lineTo(X+2,T+3);g.lineTo(X+2,y+h);g.fill()}ln(x-2,y+h*.45,x+w+2,y+h*.45,1.2)}
 if(it.wheat)for(const[x,y,h]of it.wheat){ln(x,y,x+1,y-h,1.2);for(let i=0;i<5;i++){const Y=y-h+3+i*3;g.beginPath();g.ellipse(x-1.6,Y,1.6,.9,-.6,0,TAU);g.fill();g.beginPath();g.ellipse(x+2.6,Y-.6,1.6,.9,.6,0,TAU);g.fill()}}
 if(it.fire){const[x,y,h]=it.fire;g.beginPath();g.moveTo(x-12,y);g.quadraticCurveTo(x-14,y-h*.5,x-4,y-h*.62);g.quadraticCurveTo(x-6,y-h*.3,x,y-h);g.quadraticCurveTo(x+6,y-h*.45,x+4,y-h*.55);g.quadraticCurveTo(x+14,y-h*.4,x+12,y);g.fill();
  ln(x-15,y+2,x+13,y-2,2.2);ln(x-13,y-2,x+15,y+2,2.2)}}
/* the whole painting: shapes into colour layers, then worn into the rock: rough edges, uneven pigment, flaked spots.
   done=0 gives the faint scratched outline of a feat still to do */
const FTA={};
function ftArt(f,done,sc=2){const key=f.id+'|'+done+'|'+sc;if(FTA[key])return FTA[key];
 const cv=mkC(FW,FH),g=cv.getContext('2d'),CI=new Uint8Array(FW*FH),seed=f.i*31+7;
 for(const it of f.art){const ck=it.c||f.c||'r',ci=ck==='y'?2:ck==='w'?3:1;g.clearRect(0,0,FW,FH);g.fillStyle=g.strokeStyle='#fff';
  if(it.s){const m=ftSil(it.s,it.fr??(it.top?8:10),it.top,it.w,it.h);if(m){const im=g.getImageData(0,0,FW,FH);for(let y=0;y<it.h;y++)for(let x=0;x<it.w;x++)if(m[y*it.w+x]){const X=it.f?it.x+it.w-1-x:it.x+x,Y=it.y+y;if(X>=0&&X<FW&&Y>=0&&Y<FH)im.data[(Y*FW+X)*4+3]=255}g.putImageData(im,0,0)}}
  else if(it.m)ftMan(g,it);else ftGlyph(g,it);
  const a=g.getImageData(0,0,FW,FH).data;for(let i=0;i<FW*FH;i++)if(a[i*4+3]>100)CI[i]=ci}
 /* rough edges: a few boundary pixels grow or wear away, by a fixed hash so a painting never changes */
 const C2=CI.slice();for(let y=1;y<FH-1;y++)for(let x=1;x<FW-1;x++){const i=y*FW+x,v=CI[i],nb=[CI[i-1],CI[i+1],CI[i-FW],CI[i+FW]],h=fHash(x,y,seed);
  if(!v){const o=nb.find(Boolean);if(o&&h>.8)C2[i]=o}else if(nb.some(q=>!q)&&h<.16)C2[i]=0}
 const out=mkC(FW*sc,FH*sc),o=out.getContext('2d'),im=o.createImageData(FW*sc,FH*sc),O=im.data;
 for(let y=0;y<FH;y++)for(let x=0;x<FW;x++){const v=C2[y*FW+x];if(!v)continue;let r,gg,b,al;
  if(done){const col=FTC[v===2?'y':v===3?'w':'r'],w=.84+fHash(x>>1,y>>1,seed+5)*.24;r=col[0]*w;gg=col[1]*w;b=col[2]*w;al=.72+fHash(x,y,seed+9)*.26;if(fHash(x,y,seed+13)>.94)al*=.35}
  else{const i=y*FW+x,edge=!C2[i-1]||!C2[i+1]||!C2[i-FW]||!C2[i+FW];if(!edge||fHash(x,y,seed+3)<.3)continue;r=168;gg=156;b=134;al=.38}
  for(let dy=0;dy<sc;dy++)for(let dx=0;dx<sc;dx++){const p=((y*sc+dy)*FW*sc+x*sc+dx)*4;O[p]=r;O[p+1]=gg;O[p+2]=b;O[p+3]=al*255}}
 o.putImageData(im,0,0);return FTA[key]=out.toDataURL()}

/* ---------- the Achievements screen (title screen and Pause menu): a cave-wall panel with the paintings on it ---------- */
let ftDirty=1;
function ftRender(){if(!ftDirty)return;ftDirty=0;const n=FEATS.filter(f=>featGot(f.id)).length;$('ftN').textContent=n+' of '+FEATS.length;
 $('ftList').innerHTML=FTG.map(([g,t])=>`<p class="lbl">${t}</p><div class="fg">`+FEATS.filter(f=>f.g===g).map(f=>{const ok=featGot(f.id),c=f.cnt,pr=c&&!ok?`<span class="fp">${Math.min(c[1],P.feats.n[c[0]]|0)} / ${c[1]}</span>`:'';
  return`<div class="ft${ok?' ok':''}"><img src="${ftArt(f,ok)}" width="${FW*2}" height="${FH*2}" alt=""><div><b>${f.n}</b><span>${f.d}</span>${pr}</div></div>`}).join('')+'</div>').join('')}
