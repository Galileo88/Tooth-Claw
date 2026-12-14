------ weather ----------
   Most days are clear: each day has an 18% chance of one spell of weather (a rain shower, a windy spell or a
   thunderstorm) at some time of day, lasting 2 to 5 minutes and easing in and out over about half a minute, and a
   separate 12% chance of a spell of light rain (light snow on the frozen island) lasting 3 to 6 minutes.
   rain/storm/wind are 0..1; wd is the wind's heading (tiles), drifting slowly; wet is how soaked the ground is (puddles),
   filling while it rains and drying after. On the frozen island the rain falls as snow */
const WXK={clear:{rain:0,storm:0,wind:.12},light:{rain:.3,storm:0,wind:.15},shower:{rain:.8,storm:0,wind:.25},storm:{rain:1,storm:1,wind:.85},windy:{rain:0,storm:0,wind:.8}};
const WX={kind:'clear',rain:0,storm:0,wind:.12,wd:0,wet:0,fs:0,gust:0,fl:0,flS:0,bolt:null,nb:8,cold:0,pd:-1,pk:null,p0:0,p1:0};
function wxReset(){Object.assign(WX,{kind:'clear',rain:0,storm:0,wind:.12,wd:R()*TAU,wet:0,fs:0,fl:0,bolt:null,nb:8,pd:-1,pk:null,p0:0,p1:0,lk:null,l0:0,l1:0})}
function wxPlan(){WX.pd=dayN;WX.pk=WX.lk=null;const lo=dayN===1?clk+60:0,when=d=>{const a=lo+R()*Math.max(0,CYCLE-d-lo);return[a,a+d]};
 if(R()<.18){const r=R();WX.pk=r<.4?'shower':r<.75?'windy':'storm';[WX.p0,WX.p1]=when(120+R()*180)}
 if(R()<.12){WX.lk='light';[WX.l0,WX.l1]=when(180+R()*180)}}
function updWeather(dt){
 if(WX.pd!==dayN)wxPlan();WX.kind=WX.pk&&clk>=WX.p0&&clk<WX.p1?WX.pk:WX.lk&&clk>=WX.l0&&clk<WX.l1?'light':'clear';
 const K=WXK[WX.kind],ease=(v,tg,r)=>v+Math.max(-r*dt,Math.min(r*dt,tg-v));
 WX.rain=ease(WX.rain,K.rain,1/30);WX.storm=ease(WX.storm,K.storm,1/35);WX.wind=ease(WX.wind,K.wind,1/25);
 WX.wd+=(vnP(now*.02,3.7,64)-.5)*dt*.12;WX.gust=.5+.5*Math.sin(now*.9)*Math.sin(now*.37+1.3);
 WX.wet=Math.max(0,Math.min(1,WX.wet+dt*(WX.rain>.05?WX.rain/45:-(1+(1-dark()))/200)));
 WX.cold=P&&P.bio>=9&&P.bio<=11?1:0;
 /* lightning: every few seconds in a storm, somewhere round the player; the thunder follows, later the further off */
 WX.fl=Math.max(0,WX.fl-dt*3.2);if(WX.bolt&&(WX.bolt.t-=dt)<=0)WX.bolt=null;
 if(WX.storm>.5&&(WX.nb-=dt)<=0&&P){WX.nb=(5+R()*13)/WX.storm;const a=R()*TAU,r=4+R()*16,x=P.x+Math.cos(a)*r,y=P.y+Math.sin(a)*r;
  WX.fl=1;WX.flS=R()*9;const pts=[];let ox=(R()-.5)*30;for(let k=0;k<=12;k++){const u=k/12;pts.push([ox*(1-u)+(k&&k<12?(R()-.5)*7:0),u])}
  WX.bolt={x,y,t:.32,pts,br:3+(R()*6|0)};thunderS(r)}}
/* how grey the sky is */
const overcast=()=>Math.min(1,WX.rain*.85+WX.storm*.15);
/* ---------- time & world ---------- */
/* a day is 24 minutes: 10 of day, 2 of sunset, 10 of night, 2 of sunrise. The clock (clk, seconds since the day began)
   is mapped onto the 0..1 phase everything else reads: day .0-.6, dusk .6-.72, night .72-.94, dawn .94-1 */
const DSEG=[[0,.6,600],[.6,.72,120],[.72,.94,600],[.94,1,120]];let clk=0;
function clkPhase(c){for(const[a,b,d]of DSEG){if(c<d)return a+(b-a)*c/d;c-=d}return 0}
/* World settings, Day length: the day's four parts all stretch together (rescale keeps the time of day when it changes
   in a running world) */
function wsDay(rescale){const L=DAYLEN[WSET.day]||1440;if(L!==CYCLE){if(rescale)clk=clk*L/CYCLE;CYCLE=L}const q=L/1440;DSEG[0][2]=DSEG[2][2]=600*q;DSEG[1][2]=DSEG[3][2]=120*q}
function wsApply(rescale){wsDay(rescale);document.body.classList.toggle('nocomp',!WSET.comp);try{FOG.dirty=1}catch(e){}}
function wsTake(o,rescale){const a=JSON.stringify(WSET);Object.assign(WSET,WDEF(),o&&WPRE[o.dif]&&o.dmg==null?WPRE[o.dif]:{},o||{});if(JSON.stringify(WSET)!==a){wsApply(rescale);if(MENU==='options')optSync()}}
function phaseClk(t){let c=0;for(const[a,b,d]of DSEG){if(t<b)return c+(t-a)/(b-a)*d;c+=d}return 0}
/* morning fog: it gathers in the last few minutes of the night, is thickest through sunrise and burns off over the
   first few minutes of the day. Some mornings are clear, the rest vary in how thick it gets */
function morningFog(){const t=time,day=t>.5?dayN+1:dayN,h=hsh(day*7919,31),k=h<.22?0:.55+.45*((h-.22)/.78);
 const a=t>=.94?1:t>=.5?sm(Math.max(0,Math.min(1,(t-.84)/.1))):1-sm(Math.max(0,Math.min(1,(t-.025)/.18)));return k*a}
function dark(){const t=time;return t<.6?0:t<.72?(t-.6)/.12:t<.94?1:1-(t-.94)/.06}
const phaseName=()=>time<.28?'Morning':time<.48?'Midday':time<.6?'Afternoon':time<.72?'Dusk':time<.94?'Night':'Dawn';
/* plant-eater herds share one budget round the player (HBUD) instead of each kind keeping its own count. A spawn picks a
   spot first, then a kind that lives on that ground and is under its own limit (HMAX), favouring the scarcer kinds.
   HSIZE is how many in a herd */
/* numbers scale with the land round you, so every island and every spot is as busy as any other: the counts are set
   for a medium island's spawn ring that is all land (RING_M), and shrink with a smaller ring (small islands) or one that
   is partly sea (the coast). The land is sampled on a fixed pattern of points, again whenever you've moved a few tiles */
const RING_A=PI*(SPN*SPN-SPF*SPF),RING_M=PI*(64*64-26*26);let LR={x:-1e9,y:-1e9,a:0};
function ringLand(){if(Math.hypot(P.x-LR.x,P.y-LR.y)<6)return LR.a;let n=0,l=0,tl=0;
 for(let i=0;i<32;i++)for(let j=0;j<12;j++){const a=(i+.5)/32*TAU+j*.37,r=Math.sqrt(SPF*SPF+(j+.5)/12*(SPN*SPN-SPF*SPF)),x=P.x+Math.cos(a)*r,y=P.y+Math.sin(a)*r;n++;if(land(x,y)){l++;if(inTall(x,y))tl++}}
 LR={x:P.x,y:P.y,a:RING_A*l/n,t:RING_A*tl/n};return LR.a}
const ringTall=()=>(ringLand(),LR.t);
/* a group dropped somewhere in the tall grass round the player */
function spawnInTall(k,n){const far=15*SPF/15;for(let t=0;t<60;t++){const a=R()*TAU,d=far+R()*(SPN-far),x=P.x+Math.cos(a)*d,y=P.y+Math.sin(a)*d;if(inTall(x,y)&&spawnGroup(k,n,0,[x,y]))return true}return false}
/* gL: a count for land animals (always at least one where there's any land), gA: for the air and the sea */
const gL=n=>ringLand()<RING_M*.04?0:Math.max(1,Math.round(n*1.25*ringLand()/RING_M)),gA=n=>Math.max(1,Math.round(n*1.25*RING_A/RING_M));
const HBUD=10,HMAX={trike:3,para:2,pachy:2,stego:2,bronto:2,mammoth:2,aurochs:2,pachyrhino:2,santuccimeryx:2},
 HSIZE={trike:()=>1+(R()<.5),para:()=>3+(R()*3|0),pachy:()=>1+(R()<.6),stego:()=>1+(R()<.5),bronto:()=>1+(R()<.5),mammoth:()=>1+(R()<.5),aurochs:()=>3+(R()*3|0),pachyrhino:()=>3+(R()*3|0),santuccimeryx:()=>2+(R()*3|0)};
function spawnHerd(gs){const far=16*SPF/15;
 for(let t=0;t<40;t++){const a=R()*TAU,d=far+R()*(SPN-far),x=P.x+Math.cos(a)*d,y=P.y+Math.sin(a)*d;
  if(x<2||y<2||x>N-2||y>N-2||!canStand(x,y,.5)||!roomFor(x,y,HGAP))continue;const tt=tile(Math.floor(x),Math.floor(y));
  const C=[];let tw=0;for(const k in HMAX){const s=SP[k],m=gL(HMAX[k])-gs[k].size;if(m<=0||!SPR[k]||!s.bio||!s.bio.includes(tt)||(s.open&&!openOk(x,y)))continue;C.push([k,m]);tw+=m}
  if(!C.length)continue;let r=R()*tw,k=C[0][0];for(const[c,m]of C){if((r-=m)<0){k=c;break}}
  if(spawnGroup(k,HSIZE[k](),0,[x,y])){gs[k].add(gid);return true}}
 return false}
function manage(){const night=dark()>.5,gs={};for(const k in SP)gs[k]=new Set;
 for(const d of dinos)if(!d.dying&&!d.tame&&d.st!=='chase'&&d.st!=='dive'&&nearPD(d.x,d.y)>DESP){d.dead=true;anyDead=true}
 for(const d of dinos)if(!d.dying&&!d.dead)gs[d.k].add(d.g);
 /* raptors: by day a pack or two hunting the tall grass (when there's tall grass about); at night more of them, anywhere */
 const tallBy=ringTall()>RING_M*.012,wr=night?Math.min(gL(4),1+dayN):tallBy?Math.min(2,gL(1.6)):0;
 if(gs.compy.size<gL(4))spawnGroup('compy',2+(R()<.5));if(gs.spino.size<gL(1)&&gameDays()>=BACK.spino&&spawnGroup('spino',1,18)){apexMaybe(dinos[dinos.length-1],'spino');bossBack('spino')}
 if(gs.ptero.size<gA(2))spawnGroup('ptero',1,14);if(!gs.quetz.size&&dayN+time>.12&&R()<.25)spawnGroup('quetz',1,26);if(gs.elasmo.size<gA(3))spawnGroup('elasmo',1,12);if(gs.krono.size<gA(2))spawnGroup('krono',1,14);
 if(gs.saber.size<gL(2))spawnGroup('saber',1,16);
 /* a terror bird stalks the plains and badlands */if(gs.terrorbird.size<gL(1))spawnGroup('terrorbird',1,18);
 /* now and then on a night by the shore, a giant sea turtle comes up the beach to lay its eggs */if(night&&R()<.02)archSpawn();
 /* and the rest of the time one lives offshore */if(!gs.archelon.size&&R()<.2)archSea();
 /* imperobators hunt the cold country in pairs */if(gs.imperobator.size<gL(1))spawnGroup('imperobator',2,16);
 {let hn=0;const hb=gL(HBUD);for(const k in HMAX)hn+=gs[k].size;
  /* open plains big enough for sauropods are rare, so they get a search of their own: one herd near you when there's room */
  if(hn<hb&&!gs.bronto.size&&spawnGroup('bronto',HSIZE.bronto(),18))hn++;
  for(let i=0;i<3&&hn<hb;i++)if(spawnHerd(gs))hn++;else break}
 if(gs.raptor.size<wr){if(night&&!(tallBy&&R()<.4))spawnGroup('raptor',2+(dayN>=4));else spawnInTall('raptor',2+(dayN>=4))}
 if(schools.length<gA(8)&&R()<(schools.length<3?.3:.04))spawnSchool();
 if(flocks.length<gA(5)&&R()<(flocks.length<2?.3:.08))spawnFlock();
 if(gameDays()>=BACK.rex&&!gs.rex.size&&spawnGroup('rex',1,20)){apexMaybe(dinos[dinos.length-1],'rex');bossBack('rex')}
 /* a rex that somehow ended up in the frozen island's zone (an old save) leaves once you're away from it */
 for(const d of dinos)if(NOCOLD[d.k]&&!d.dying&&!d.dead&&frozenZone(d.x,d.y)&&Math.hypot(d.x-P.x,d.y-P.y)>16){d.dead=true;anyDead=true}
 if(gs.raptor.size>wr)for(const d of dinos)if(d.k==='raptor'&&!d.dying&&d.st!=='chase'&&Math.hypot(d.x-P.x,d.y-P.y)>13){d.dead=true;anyDead=true}}
/* back after its 3-6 days away: the T-rex or spinosaurus announces itself with a roar from far off */
function bossBack(k){if(!(BACK[k]>0))return;BACK[k]=0;const d=dinos.filter(o=>o.k===k&&live(o)).pop();if(!d)return;
 /* heard from wherever it is, but quietly: the range is set so it comes in at about half loudness */const q=P?Math.hypot(d.x-P.x,d.y-P.y):30;if(vox(d,'R',Math.max(45,q*1.5),{vol:1.4,max:6})<0)sfx('roarFar')/* the roar alone, no message */}
let PTT=0,PRI=0;
function world(dt){
 /* shaking, bending and leaning only show near you; regrowth, berries and coconuts tick a slice of the island a frame,
    each prop given the time since its last turn */
 for(const p of near(P.x,P.y).p){if(p.fT&&!p.fL&&now-p.fT>=FALL_T)treeLand(p);if(p.sh>0)p.sh-=dt;if(p.bend>0)p.bend-=dt*1.4;if(p.lp>0||p.lx||p.ly)leanStep(p,dt)}
 /* (at most 2500 a frame: an XL world has ~466,000 props, so a pass round it takes about 3 s rather than half a second;
    each prop counts the time since its last turn, so nothing comes out short) */
 PTT+=dt;{const n=props.length,m=Math.min(n,48+(n>>5),2500);for(let c=0;c<m;c++){if(PRI>=n)PRI=0;const p=props[PRI++],e=PTT-(p.lt??PTT);p.lt=PTT;if(!(e>0))continue;
  if(p.rg>0){p.rg-=e;if(p.rg<=0){if(Math.hypot(p.x-P.x,p.y-P.y)<1.2)p.rg=3;else regrow(p)}}
  if(p.k==='bush'&&p.be<4&&(p.bt=(p.bt||0)+e)>20){p.be++;p.bt=0}   if(p.k==='bush'&&(p.fib??3)<3&&(p.ft2=(p.ft2||0)+e)>40){p.fib=(p.fib??3)+1;p.ft2=0}
  if(p.k==='palm'&&p.hp>0&&p.co<3&&(p.ct=(p.ct||0)+e)>70){p.co++;p.ct=0}}}
 /* the volcano: a great plume of smoke rising out of the crater, spreading as it climbs and leaning with the wind, far
    above the top of the screen; now and then an ember. Many of the game's soft smoke puffs, starting above the rim (so
    none sit on the lava) */
 if(VOLC&&P&&Math.hypot(VOLC.x-P.x,VOLC.y-P.y)<70){const V=VOLC,wv=.25+(WX.wind||0)*.6,wx=Math.cos(WX.wd||0)*wv,wy=Math.sin(WX.wd||0)*wv;
  let k=dt*11;while(k>0){if(R()<k){const a=R()*TAU,d=R()*V.rim*.35,l=9+R()*5,sp=.1+R()*.2,b=R()*TAU;
    parts.push({x:V.x+Math.cos(a)*d,y:V.y+Math.sin(a)*d,z:V.lvH+4,vx:wx+Math.cos(b)*sp,vy:wy+Math.sin(b)*sp,vz:42+R()*18,g:1.6,lf:R()*9,l,L:l,pf:'plume',pv:Math.floor(R()*4),pt:1})}k--}
  if(R()<dt*3)parts.push({x:V.x+(R()-.5)*V.rim*.6,y:V.y+(R()-.5)*V.rim*.6,z:V.lvH,vx:(R()-.5)*.6,vy:(R()-.5)*.6,vz:30+R()*30,g:-14,l:.8+R()*.6,col:R()<.5?'#ffd24a':'#ff7a26',s:1,pt:1})}
 for(const f of fires)if(f.fuel>0){cookTick(f,dt);f.fuel-=dt;if(f.fuel<=0&&f.k!=='torch'&&P)(P.did||(P.did={})).fireOut=1;
  /* a lit campfire beside a firewood pile feeds itself from it when it burns low */
  if(f.k!=='torch'&&f.fuel<40){let w=null;/* only the tiles round the fire (not every prop in the world, every frame) */for(let j=Math.max(0,Math.floor(f.y-3));j<=Math.min(N-1,Math.floor(f.y+3))&&!w;j++)for(let i=Math.max(0,Math.floor(f.x-3));i<=Math.min(N-1,Math.floor(f.x+3))&&!w;i++){const L=pg[j*N+i];if(L)for(const q of L)if(q.k==='fwp'&&q.logs>0&&Math.hypot(q.x-f.x,q.y-f.y)<2.6){w=q;break}}if(w){w.logs--;f.fuel+=45;burst(f.x,f.y,'#ffd24a',6,8)}}
  if(f.k==='torch'){if(R()<dt*5)parts.push({x:f.x,y:f.y,z:13,vx:(R()-.5)*.2,vy:(R()-.5)*.2,vz:10+R()*10,g:-5,l:.5+R()*.5,col:R()<.5?'#ffd24a':'#ff7a26',s:1,pt:1});if(f.fuel<=0)f.out=1;continue}
  if(R()<dt*10)parts.push({x:f.x+(R()-.5)*.2,y:f.y+(R()-.5)*.2,z:8,vx:(R()-.5)*.25,vy:(R()-.5)*.25,vz:14+R()*14,g:-6,l:.8+R()*.8,col:R()<.5?'#ffd24a':'#ff7a26',s:1,pt:1});
  if(R()<dt*2.5)puff(f.x,f.y,'smoke',16);
  if(f.fuel<=0&&state==='play'&&Math.hypot(f.x-P.x,f.y-P.y)<9)toast('Fire went out')}
 if(fires.some(f=>f.out))for(const f of fires.filter(f=>f.out))delProp(f);
 if(state==='play'){const pk=Math.floor(P.y)*N+Math.floor(P.x);NAV.t-=dt;if((pk!==NAV.pk&&NAV.t<.45)||NAV.t<=0)navUpdate(pk)}
 AST.n=0;
 /* every creature's real speed this frame (av), and a flyer's climb or drop (aa): the bow leads a moving target by it */
if(netMirr())netMirrorTick(dt);/* a co-op guest shows the host's creatures */
 else for(const d of dinos)if(!d.dead){if(d.fl)d.fl.e+=dt;/* the hit flinch runs on game time (it freezes with a hit-stop) */const ox=d.x,oy=d.y,oa=d.alt||0;{const fp=PL.length>1?focusP(d):P;if(fp===P)updDino(d,dt);else withP(fp,()=>updDino(d,dt))}if(dt>0){d.avx=(d.x-ox)/dt;d.avy=(d.y-oy)/dt;d.aa=((d.alt||0)-oa)/dt}}
 if(!netMirr()){separate();nestTick(dt)}
 carcTick(dt);arrowTick(dt);updFish(dt);updBirds(dt);callsTick(dt);voxTick(dt);
 if(P.alive&&P.tool==='torch'&&P.inv.torch>0){P.torchT=(P.torchT??TORCH_T)-dt;if(R()<dt*6)parts.push({x:P.x+Math.cos(P.ang+.5)*.36,y:P.y+Math.sin(P.ang+.5)*.36,z:20,vx:(R()-.5)*.2,vy:(R()-.5)*.2,vz:10+R()*10,g:-5,l:.5+R()*.5,col:R()<.5?'#ffd24a':'#ff7a26',s:1,pt:1});
  if(P.torchT<=0){P.inv.torch--;P.torchT=TORCH_T;toast(P.inv.torch>0?'Your torch burnt out: lit another':'Your torch burnt out');hudC.hb=null;updInv()}}
 for(let i=0;i<dinos.length;i++){const a=dinos[i];if(a.dying||a.sp.fly)continue;for(let j=i+1;j<dinos.length;j++){const b=dinos[j];if(b.dying||b.sp.fly||!a.sp.aq!==!b.sp.aq)continue;const dx=b.x-a.x,dy=b.y-a.y;if(Math.abs(dx)>3||Math.abs(dy)>3)continue;const d=Math.hypot(dx,dy),m=a.r+b.r;if(d<m&&d>1e-3){const c=(m-d)*.45/d,wa=b.r*b.r/(a.r*a.r+b.r*b.r);nudge(a,-dx*c*wa,-dy*c*wa);nudge(b,dx*c*(1-wa),dy*c*(1-wa))}}
  if(P.alive&&state!=='title'&&!a.sp.aq){const dx=P.x-a.x,dy=P.y-a.y,d=Math.hypot(dx,dy),m=a.r+P.r;if(d<m&&d>1e-3)move(P,dx/d*(m-d),dy/d*(m-d))}}
 if(anyDead){dinos=dinos.filter(d=>!d.dead);anyDead=false}
 if(walls.some(p=>p.gone))for(const p of walls.filter(p=>p.gone)){delProp(p);burst(p.x,p.y,'#a7743f',10,8);puff(p.x,p.y,'dust');if(p.refund){const f=WREF[p.k]||['log',p.refund];give(f[0],f[1])}}
 for(const p of walls)if(p.k==='gate'){const[qx,qy]=cpt(p,P.x,P.y),near=P.alive&&state!=='title'&&Math.hypot(qx-P.x,qy-P.y)<.9;p.open=Math.max(0,Math.min(1,(p.open||0)+(near?dt*5:-dt*3)))}
 if(P.dying)P.dying+=dt;
 for(const p of parts){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vz-=p.g*dt;if(p.lf!==undefined){p.vx+=Math.sin(now*5+p.lf)*dt*1.2;p.vz=Math.max(p.vz,-7)}p.z+=p.vz*dt;
  if(p.z<0){p.z=0;p.vz*=-.3;p.vx*=.5;p.vy*=.5}p.l-=dt}
 for(const t of texts){t.z+=16*dt;t.l-=dt}
 parts=parts.filter(p=>p.l>0);texts=texts.filter(t=>t.l>0);
 if(state==='play'&&!netMirr()&&(spawnT-=dt)<=0){spawnT=2.5;manage()}
 rexRoar-=dt;shake=Math.max(0,shake-dt*1.3);flash=Math.max(0,flash-dt*2)}
/* tanning racks: fur hung on one cures into leather, one piece per in-game hour (60 s) */
/* drying rack: each hanging piece dries in DRY_T (2 in-game hours); rain catcher: fills with rain (or snow melt)
   at up to about a drink per in-game hour of heavy rain, holding 3 */
const DRY_T=120,DRY_N=6;function dryTick(dt){for(const r of DRYS){const h=r.hang;if(!h||!h.length)continue;for(let i=h.length-1;i>=0;i--){h[i].t+=dt;if(h[i].t>=DRY_T){if(h[i].k==='raw')r.dm=(r.dm|0)+1;else r.df=(r.df|0)+1;h.splice(i,1)}}}}
function catchTick(dt){if(WX.rain<.15)return;for(const r of RAINS)r.w=Math.min(3,(r.w||0)+dt*WX.rain/60)}
const TAN_T=60;function rackTick(dt){for(const r of RACKS)if(r.fur>0){r.tt=(r.tt||0)+dt;if(r.tt>=TAN_T){r.tt-=TAN_T;r.fur--;r.lth=(r.lth||0)+1}}else r.tt=0}
/* fish traps: each in-game day a trap catches 1-5 fish at random times through the day; it holds up to 5 until
   emptied (catches while it's full are lost). The day's catch times are kept on the trap (pl), so they survive a save */
const TRAP_MAX=5,trapPlan=()=>Array.from({length:1+Math.floor(R()*5)},()=>Math.round(R()*CYCLE)).sort((a,b)=>a-b);
function trapTick(dt){for(const t of TRAPS){t.tt=(t.tt||0)+dt;if(!t.pl)t.pl=trapPlan();
 for(;;){while(t.pl.length&&t.pl[0]<=t.tt){t.pl.shift();if((t.fish|0)<TRAP_MAX)t.fish=(t.fish|0)+1}if(t.tt<CYCLE)break;t.tt-=CYCLE;t.pl=trapPlan()}}}
/* a shared world doesn't stop for its host: paused or on the death screen, its time, weather and the island's own
   timers (racks, traps, crops, drying, catches, nest boxes, holes) go on (only sleeping skips ahead; with everyone gone it
   stops, saved as it was) */
function worldTime(dt){updWeather(dt);rackTick(dt);trapTick(dt);farmTick(dt);dryTick(dt);catchTick(dt);nboxTick(dt);holeTick(dt);clk+=dt;if(clk>=CYCLE){clk-=CYCLE;dayN++}time=clkPhase(clk)}
function update(dt){const pt=time;updWeather(dt);rackTick(dt);trapTick(dt);farmTick(dt);dryTick(dt);catchTick(dt);nboxTick(dt);holeTick(dt);lmTick(dt);featTick(dt);featCard(dt);jrTick(dt);lidTick(dt);clk+=dt;if(clk>=CYCLE){clk-=CYCLE;dayN++}time=clkPhase(clk);fogTick();
 const px0=P.x,py0=P.y;updPlayer(dt);if(dt>0){P.vx=(P.x-px0)/dt;P.vy=(P.y-py0)/dt}}
function burst(x,y,col,n,z,sp=1,top=0){for(let i=0;i<n;i++)parts.push({x,y,z,vx:(R()-.5)*2*sp,vy:(R()-.5)*2*sp,vz:12+R()*28,g:75,l:.35+R()*.4,col,s:R()<.3?2:1,pt:1,top})}
function leaves(x,y,n){for(let i=0;i<n;i++)parts.push({x:x+(R()-.5)*.6,y:y+(R()-.5)*.6,z:24+R()*16,vx:(R()-.5)*.5,vy:(R()-.5)*.5,vz:3,g:10,l:1.6+R(),col:R()<.5?'#4f9a44':'#8ccf62',s:1,lf:R()*9,pt:1})}
/* a thermal's smoke: big soft puffs rising from the crater, swaying, drifting with the wind, spreading and fading */
function thermSmoke(p,dt){const z=p.sz;if(p.gy){if(R()<dt*3)steam(p.x+(R()-.5)*.2,p.y+(R()-.5)*.2,11*z,.9);return}if(R()>=dt*5.5*z)return;const wv=(WX.wind||0)*.35,l=3.2+R()*1.2;
 parts.push({x:p.x+(R()-.5)*.14*z,y:p.y+(R()-.5)*.14*z,z:11*z,vx:Math.cos(WX.wd||0)*wv+(R()-.5)*.06,vy:Math.sin(WX.wd||0)*wv+(R()-.5)*.06,vz:7+R()*3,g:1.1,lf:R()*9,l,L:l,pf:'vsmoke',pt:1})}
function puff(x,y,kind,z=1){parts.push({x:x+(R()-.5)*.15,y:y+(R()-.5)*.15,z,vx:(R()-.5)*.3,vy:(R()-.5)*.3,vz:kind==='smoke'?10:3,g:0,l:kind==='smoke'?1.4:.5,L:kind==='smoke'?1.4:.5,pf:kind,pt:1})}
/* floating words. A new one starts at the usual height and any others
   near the same spot are pushed up so no two lines overlap (7 px text, 2 px apart): the newest is always at the bottom */
function ftext(x,y,txt,col,z=26){const t={x,y,z,txt,col,l:1.2};texts.push(t);ftStack(t);return t}
function ftStack(t){const G=texts.filter(q=>q.l>0&&Math.hypot(q.x-t.x,q.y-t.y)<1.6).sort((a,b)=>a.z-b.z);for(let i=1;i<G.length;i++)if(G[i].z<G[i-1].z+9)G[i].z=G[i-1].z+9}
/* picking things up: more of the same thing while its pop-up is still fresh adds to it (+1, +2, +3 Sticks) instead of
   starting another one */
function gainText(k,a){const t=texts.find(q=>q.gk===k&&q.l>.5&&Math.hypot(q.x-P.x,q.y-P.y)<3);
 if(t){t.gn+=a;t.txt=`+${t.gn} ${NAMES[k]}`;t.l=1.2;return}const n=ftext(P.x,P.y,`+${a} ${NAMES[k]}`,'#ffe9a8');n.gk=k;n.gn=a}

/* ----