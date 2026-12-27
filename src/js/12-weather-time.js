------ weather ----------
   Most days are clear: each day has an 18% chance of one spell of weather (a rain shower, a windy spell or a
   thunderstorm) at some time of day, lasting 2 to 5 minutes and easing in and out over about half a minute, and a
   separate 12% chance of a spell of light rain lasting 3 to 6 minutes.
   rain/storm/wind are 0..1; wd is the wind's heading (tiles), drifting slowly; wet is how soaked the ground is (puddles),
   filling while it rains and drying after. On the snowy country (the frozen island and its
   islets) all of it falls as snow: a light spell, a shower or a snowstorm, as often as it rains anywhere else */
const WXK={clear:{rain:0,storm:0,wind:.12},light:{rain:.3,storm:0,wind:.15},shower:{rain:.8,storm:0,wind:.25},storm:{rain:1,storm:1,wind:.85},windy:{rain:0,storm:0,wind:.8}};
const WX={kind:'clear',rain:0,storm:0,wind:.12,wd:0,wet:0,fs:0,gust:0,fl:0,flS:0,bolt:null,nb:8,cold:0,pd:-1,pk:null,p0:0,p1:0};
function wxReset(){Object.assign(WX,{kind:'clear',rain:0,storm:0,wind:.12,wd:R()*TAU,wet:0,fs:0,fl:0,bolt:null,nb:8,pd:-1,pk:null,p0:0,p1:0,lk:null,l0:0,l1:0})}
function wxPlan(){WX.pd=dayN;WX.pk=WX.lk=null;const lo=dayN===1?clk+60:0,when=d=>{const a=lo+R()*Math.max(0,CYCLE-d-lo);return[a,a+d]};
 if(R()<.18){const r=R();WX.pk=r<.4?'shower':r<.75?'windy':'storm';[WX.p0,WX.p1]=when(120+R()*180)}
 if(R()<.12){WX.lk='light';[WX.l0,WX.l1]=when(180+R()*180)}}
function updWeather(dt){
 if(WX.pd!==dayN)wxPlan();WX.kind=WX.pk&&clk>=WX.p0&&clk<WX.p1?WX.pk:WX.lk&&clk>=WX.l0&&clk<WX.l1?'light':'clear';if(NET.role!=='guest'&&eruNear()&&eruHere()>.3)WX.kind='clear';/* ash, not rain, while you're on the volcano's island and it's at it (in co-op the host's say); the other islands have their weather as ever */
 const K=WXK[WX.kind],ease=(v,tg,r)=>v+Math.max(-r*dt,Math.min(r*dt,tg-v));
 WX.rain=ease(WX.rain,K.rain,1/30);WX.storm=ease(WX.storm,K.storm,1/35);WX.wind=ease(WX.wind,K.wind,1/25);
 WX.wd+=(vnP(now*.02,3.7,64)-.5)*dt*.12;WX.gust=.5+.5*Math.sin(now*.9)*Math.sin(now*.37+1.3);
 WX.wet=Math.max(0,Math.min(1,WX.wet+dt*(WX.rain>.05?WX.rain/45:-(1+(1-dark()))/200)));
 WX.cold=P&&islDist(ISD.s,P.x,P.y)<1?1:0;
 /* lightning: every few seconds in a storm, somewhere round the player; the thunder follows, later the further off */
 WX.fl=Math.max(0,WX.fl-dt*3.2);if(WX.bolt&&(WX.bolt.t-=dt)<=0)WX.bolt=null;
 if(WX.storm>.5&&(WX.nb-=dt)<=0&&P){WX.nb=(5+R()*13)/WX.storm;const a=R()*TAU,r=4+R()*16,x=P.x+Math.cos(a)*r,y=P.y+Math.sin(a)*r;
  WX.fl=1;WX.flS=R()*9;const pts=[];let ox=(R()-.5)*30;for(let k=0;k<=12;k++){const u=k/12;pts.push([ox*(1-u)+(k&&k<12?(R()-.5)*7:0),u])}
  WX.bolt={x,y,t:.32,pts,br:3+(R()*6|0)};thunderS(r)}}
/* how grey the sky is */
const overcast=()=>Math.min(1,Math.max(eruGrey(),WX.rain*.85+WX.storm*.15));/* (or full of ash, by the volcano: 32) */
/* ---------- time & world ---------- */
/* a day is 24 minutes: 10 of day, 2 of sunset, 10 of night, 2 of sunrise. The clock (clk, seconds since the day began)
   is mapped onto the 0..1 phase everything else reads: day .0-.6, dusk .6-.72, night .72-.94, dawn .94-1 */
const DSEG=[[0,.6,600],[.6,.72,120],[.72,.94,600],[.94,1,120]];let clk=0;
function clkPhase(c){for(const[a,b,d]of DSEG){if(c<d)return a+(b-a)*c/d;c-=d}return 0}
/* World settings, Day length: the day's four parts all stretch together (rescale keeps the time of day when it changes
   in a running world) */
function wsDay(rescale){const L=DAYLEN[WSET.day]||1440;if(L!==CYCLE){if(rescale)clk=clk*L/CYCLE;CYCLE=L}const q=L/1440;DSEG[0][2]=DSEG[2][2]=600*q;DSEG[1][2]=DSEG[3][2]=120*q}
function wsApply(rescale){wsDay(rescale);if(P)syncSurvival();document.body.classList.toggle('nocomp',!WSET.comp);try{FOG.dirty=1}catch(e){}}
function wsTake(o,rescale){const a=JSON.stringify(WSET);Object.assign(WSET,WDEF(),o&&WPRE[o.dif]&&o.dmg==null?WPRE[o.dif]:{},o||{});if(o&&o.temp==null)Object.assign(WSET,{needs:0,temp:0,sleep:0,legacyCold:1});else if(o&&o.sleep==null)WSET.sleep=WSET.needs;/* (from before Sleep had its own switch: it went with Hunger/Thirst) */if(o&&o.lmq==null&&WPRE[o.dif])WSET.lmq=WPRE[o.dif].lmq;/* a world from before 'Landmarks on map': its difficulty's (dg303) */if(JSON.stringify(WSET)!==a){wsApply(rescale);if(MENU==='options')optSync()}}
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
function manage(){const cvIn=inCv(P);const night=dark()>.5,gs={};for(const k in SP)gs[k]=new Set;
 for(const d of dinos)if(!d.dying&&!d.tame&&d.st!=='chase'&&d.st!=='dive'&&nearPD(d.x,d.y)>DESP){d.dead=true;anyDead=true}
 for(const d of dinos)if(!d.dying&&!d.dead)gs[d.k].add(d.g);
 if(cvIn)return;/* nothing wanders into a cave */
 /* raptors: by day a pack or two hunting the tall grass (when there's tall grass about); at night more of them, anywhere */
 const tallBy=ringTall()>RING_M*.012,wr=night?Math.min(gL(4),1+dayN):tallBy?Math.min(2,gL(1.6)):0;
 if(gs.compy.size<gL(4))spawnGroup('compy',2+(R()<.5));if(gs.spino.size<gL(1)&&gameDays()>=BACK.spino&&spawnGroup('spino',1,18)){apexMaybe(dinos[dinos.length-1],'spino');bossBack('spino')}
 if(gs.ptero.size<gA(2))spawnGroup('ptero',1,14);if(!gs.quetz.size&&dayN+time>.12&&R()<.25)spawnGroup('quetz',1,26);if(gs.elasmo.size<gA(3))spawnGroup('elasmo',1,12);if(!gs.leeds.size)leedsArrive();if(gs.krono.size<gA(2))spawnGroup('krono',1,14);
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
 apxManage();
 if(gs.raptor.size>wr)for(const d of dinos)if(d.k==='raptor'&&!d.isl&&!d.dying&&d.st!=='chase'&&Math.hypot(d.x-P.x,d.y-P.y)>13){d.dead=true;anyDead=true}}
/* back after its 3-6 days away: the T-rex or spinosaurus announces itself with a roar from far off */
function bossBack(k){if(!(BACK[k]>0))return;BACK[k]=0;const d=dinos.filter(o=>o.k===k&&live(o)).pop();if(!d)return;
 /* heard from wherever it is, but quietly: the range is set so it comes in at about half loudness */const q=P?Math.hypot(d.x-P.x,d.y-P.y):30;if(vox(d,'R',Math.max(45,q*1.5),{vol:1.4,max:6})<0)sfx('roarFar')/* the roar alone, no message */}
let PTT=0,PRI=0;
function tickFireFuel(f,dt){
  burnFire(f,dt);if(f.fuel<=0&&NET.role==='host')netDirty(f);if(f.fuel<=0&&f.k!=='torch'&&P)(P.did||(P.did={})).fireOut=1;
  /* a lit campfire beside a firewood pile feeds itself from it when it burns low */
  if(f.k!=='torch'&&!f.fuelN&&f.fuel<=REFUEL_AT){let w=null;/* only the tiles round the fire (not every prop in the world, every frame) */for(let j=Math.max(0,Math.floor(f.y-3));j<=Math.min(N-1,Math.floor(f.y+3))&&!w;j++)for(let i=Math.max(0,Math.floor(f.x-3));i<=Math.min(N-1,Math.floor(f.x+3))&&!w;i++){const L=pg[j*N+i];if(L)for(const q of L)if(q.k==='fwp'&&q.logs>0&&Math.hypot(q.x-f.x,q.y-f.y)<2.6){w=q;break}}if(w){f.fuel+=logFuel(popLog(w));burst(f.x,f.y,'#ffd24a',6,8)}}
}
function menuStationTick(dt){
 rackTick(dt);dryTick(dt);
 for(const f of fires)if(f.k==='fire'&&f.fuel>0)tickFireFuel(f,dt)}
function world(dt){
 /* shaking, bending and leaning only show near you; regrowth and coconuts tick a slice of the island a frame,
    each prop given the time since its last turn */
 for(const p of near(P.x,P.y).p){if(p.fT&&!p.fL&&now-p.fT>=FALL_T)treeLand(p);if(p.sh>0)p.sh-=dt;if(p.bend>0)p.bend-=dt*1.4;if(p.lp>0||p.lx||p.ly)leanStep(p,dt)}
 /* (at most 2500 a frame: an XL world has ~466,000 props, so a pass round it takes about 3 s rather than half a second;
    each prop counts the time since its last turn, so nothing comes out short) */
 PTT+=dt;{const n=props.length,m=Math.min(n,48+(n>>5),2500);for(let c=0;c<m;c++){if(PRI>=n)PRI=0;const p=props[PRI++],e=PTT-(p.lt??PTT);p.lt=PTT;if(!(e>0))continue;
  if(p.rg>0){p.rg-=e;if(p.rg<=0){if(Math.hypot(p.x-P.x,p.y-P.y)<1.2)p.rg=3;else regrow(p)}}
  if(p.k==='palm'&&p.hp>0&&p.co<3&&(p.ct=(p.ct||0)+e)>70){svTouch(p);p.co++;p.ct=0}}}
 /* the volcano: a great plume of smoke rising out of the crater, spreading as it climbs and leaning with the wind, far
    above the top of the screen; now and then an ember. Many ragged billows running together (03 smokeLook), starting
    above the rim (so none sit on the lava), each drifting out the side it rose on (ox, oy) */
 if(VOLC&&P&&Math.hypot(VOLC.x-P.x,VOLC.y-P.y)<70){const V=VOLC,wv=.25+(WX.wind||0)*.6,wx=Math.cos(WX.wd||0)*wv,wy=Math.sin(WX.wd||0)*wv;
  let k=dt*13*(eruOn()?0:1+.6*eruSky());while(k>0){if(R()<k){const a=R()*TAU,d=R()*V.rim*.35,l=7.5+R()*4,sp=.13+R()*.2,b=a+(R()-.5)*1.2;
    parts.push({x:V.x+Math.cos(a)*d,y:V.y+Math.sin(a)*d,z:V.lvH+4,vx:wx+Math.cos(b)*sp,vy:wy+Math.sin(b)*sp,vz:42+R()*18,g:1.6,lf:R()*9,l,L:l,pf:'plume',pv:Math.floor(R()*SMK_N),ox:Math.cos(a),oy:Math.sin(a),pt:1})}k--}
  if(R()<dt*3)parts.push({x:V.x+(R()-.5)*V.rim*.6,y:V.y+(R()-.5)*V.rim*.6,z:V.lvH,vx:(R()-.5)*.6,vy:(R()-.5)*.6,vz:30+R()*30,g:-14,l:.8+R()*.6,col:R()<.5?'#ffd24a':'#ff7a26',s:1,pt:1})}
 furnaceSmoke(dt);
 for(const f of fires)if(f.fuel>0){tickFireFuel(f,dt);
  if(f.k==='torch'){if(R()<dt*5)parts.push({x:f.x,y:f.y,z:13,vx:(R()-.5)*.2,vy:(R()-.5)*.2,vz:10+R()*10,g:-5,l:.5+R()*.5,col:R()<.5?'#ffd24a':'#ff7a26',s:1,pt:1});if(f.fuel<=0)f.fuel=0;continue}
  if(R()<dt*10)parts.push({x:f.x+(R()-.5)*.2,y:f.y+(R()-.5)*.2,z:8,vx:(R()-.5)*.25,vy:(R()-.5)*.25,vz:14+R()*14,g:-6,l:.8+R()*.8,col:R()<.5?'#ffd24a':'#ff7a26',s:1,pt:1});
  if(R()<dt*2.5)puff(f.x,f.y,'smoke',16);
  if(f.fuel<=0&&state==='play'&&Math.hypot(f.x-P.x,f.y-P.y)<9)toast('Fire went out')}

 if(state==='play'){const pk=Math.floor(P.y)*N+Math.floor(P.x);NAV.t-=dt;if((pk!==NAV.pk&&NAV.t<.45)||NAV.t<=0)navUpdate(pk)}
 AST.n=0;
 /* every creature's real speed this frame (av), and a flyer's climb or drop (aa): the bow leads a moving target by it */
if(netMirr())netMirrorTick(dt);/* a co-op guest shows the host's creatures */
 else for(const d of dinos)if(!d.dead){if(d.cine){cineStep(d,dt);continue}/* the ending's passers-by (31) */if(d.burn>0)burnTick(d,dt);if(d.fl)d.fl.e+=dt;/* the hit flinch runs on game time (it freezes with a hit-stop) */const ox=d.x,oy=d.y,oa=d.alt||0;{const fp=PL.length>1?focusP(d):P;if(fp===P)updDino(d,dt);else withP(fp,()=>updDino(d,dt))}if(dt>0){d.avx=(d.x-ox)/dt;d.avy=(d.y-oy)/dt;d.aa=((d.alt||0)-oa)/dt}}
 if(!netMirr()){separate();crdApart(dt);nestTick(dt)}
 if(!netMirr())carcTick(dt);arrowTick(dt);updFish(dt);updBirds(dt);callsTick(dt);voxTick(dt);
 if(P.alive&&isTorch(P.tool)&&P.inv[P.tool]>0){const id=P.tool,tk=torchK(id),was=torchPct(id);P[tk]=(P[tk]??torchT(id))-dt;if(torchPct(id)!==was)updInv();/* (its bar) */if(R()<dt*6)parts.push({x:P.x+Math.cos(P.ang+.5)*.36,y:P.y+Math.sin(P.ang+.5)*.36,z:20,vx:(R()-.5)*.2,vy:(R()-.5)*.2,vz:10+R()*10,g:-5,l:.5+R()*.5,col:R()<.5?'#ffd24a':'#ff7a26',s:1,pt:1});
  if(P[tk]<=0){P.inv[id]--;P[tk]=torchT(id);toast(P.inv[id]>0?'Your torch burnt out: lit another':'Your torch burnt out');hudC.hb=null;updInv()}}
 for(let i=0;i<dinos.length;i++){const a=dinos[i];if(a.dying||a.sp.fly)continue;for(let j=i+1;j<dinos.length;j++){const b=dinos[j];if(b.dying||b.sp.fly||!a.sp.aq!==!b.sp.aq)continue;const dx=b.x-a.x,dy=b.y-a.y;if(Math.abs(dx)>3||Math.abs(dy)>3)continue;const d=Math.hypot(dx,dy),m=a.r+b.r;if(d<m&&d>1e-3){const c=(m-d)*.45/d,wa=b.r*b.r/(a.r*a.r+b.r*b.r);nudge(a,-dx*c*wa,-dy*c*wa);nudge(b,dx*c*(1-wa),dy*c*(1-wa))}}
  if(P.alive&&state!=='title'&&!a.sp.aq&&!P.fly&&!P.mnt/* (rideBump) */){const dx=P.x-a.x,dy=P.y-a.y,d=Math.hypot(dx,dy),m=a.r+P.r;if(d<m&&d>1e-3)move(P,dx/d*(m-d),dy/d*(m-d))}}
 if(state!=='title')rideBump(dt);
 if(anyDead){dinos=dinos.filter(d=>!d.dead);anyDead=false}
 if(walls.some(p=>p.gone)){gatePairs();for(const p of walls.filter(p=>p.gone)){delProp(p);burst(p.x,p.y,'#a7743f',10,8);puff(p.x,p.y,'dust');if(p.refund){refundWall(p.k)}}}
 gateTick(dt);
 if(P.dying)P.dying+=dt;
 for(const p of parts){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vz-=p.g*dt;if(p.lf!==undefined){p.vx+=Math.sin(now*5+p.lf)*dt*1.2;p.vz=Math.max(p.vz,-7)}p.z+=p.vz*dt;
  if(p.z<0){p.z=0;p.vz*=-.3;p.vx*=.5;p.vy*=.5}p.l-=dt}
 for(const t of texts){t.z+=16*dt;t.l-=dt}
 parts=parts.filter(p=>p.l>0);texts=texts.filter(t=>t.l>0);
 if(state==='play'&&!netMirr()&&(spawnT-=dt)<=0){spawnT=2.5;manage()}
 rexRoar-=dt;shake=Math.max(0,shake-dt*1.3);flash=Math.max(0,flash-dt*2)}
/* tanning racks: hide hung on one cures into leather, one piece per in-game hour (60 s) */
/* drying rack: each hanging piece dries in DRY_T (2 in-game hours); rain catcher: fills with rain (or snow melt)
   at up to about a drink per in-game hour of heavy rain, holding 3 */
const DRY_T=120,DRY_N=6;function dryTick(dt){if(!netMirr())for(const r of DRYS)if(r.hang?.length)advanceRack(r,dt)}
function catchTick(dt){if(WX.rain<.15)return;for(const r of RAINS)r.w=Math.min(3,(r.w||0)+dt*WX.rain/60)}
const TAN_T=60;
// The chimney rim is 21 model units high. Particle heights use screen pixels.
function furnaceSmoke(dt){
 for(const f of FURNACES)if(f.smeltT>0&&Math.abs(f.x-P.x)+Math.abs(f.y-P.y)<60&&R()<dt*4)puff(f.x,f.y,'smoke',22/HU)}
function rackTick(dt){
 if(netMirr())return;
 for(const r of RACKS)if(tanCount(r))advanceRack(r,dt);
 for(const f of FURNACES)if(f.smeltT>0||f.ore>=2&&forgeFuel(f)&&!(f.ready>=STACK))forgeTick(f,dt)}
/* fish traps: each in-game day a trap catches 1-5 fish at random times through the day; it holds up to 5 until
   emptied (catches while it's full are lost). The day's catch times are kept on the trap (pl), so they survive a save */
const TRAP_MAX=5,trapPlan=()=>Array.from({length:1+Math.floor(R()*5)},()=>Math.round(R()*CYCLE)).sort((a,b)=>a-b);
function trapTick(dt){for(const t of TRAPS){t.tt=(t.tt||0)+dt;if(!t.pl)t.pl=trapPlan();
 for(;;){while(t.pl.length&&t.pl[0]<=t.tt){t.pl.shift();if((t.fish|0)<TRAP_MAX)t.fish=(t.fish|0)+1}if(t.tt<CYCLE)break;t.tt-=CYCLE;t.pl=trapPlan()}}}
/* a shared world doesn't stop for its host: paused or on the death screen, its time, weather and the island's own
   timers (racks, traps, crops, drying, catches, nest boxes, holes) go on (only sleeping skips ahead; with everyone gone it
   stops, saved as it was) */
function worldTime(dt){updWeather(dt);flyTick(dt);meteorTick(dt);rackTick(dt);trapTick(dt);farmTick(dt);dryTick(dt);catchTick(dt);nboxTick(dt);holeTick(dt);eruTick(dt);clk+=dt;if(clk>=CYCLE){clk-=CYCLE;dayN++}time=clkPhase(clk)}
function update(dt){const pt=time;if(state==='ending')endTick(dt);updWeather(dt);flyTick(dt);meteorTick(dt);rackTick(dt);trapTick(dt);farmTick(dt);dryTick(dt);catchTick(dt);nboxTick(dt);holeTick(dt);caveTick(dt);eruTick(dt);lmTick(dt);featTick(dt);featCard(dt);jrTick(dt);lidTick(dt);clk+=dt;if(clk>=CYCLE){clk-=CYCLE;dayN++}time=clkPhase(clk);fogTick();
 const px0=P.x,py0=P.y;updPlayer(dt);rideTick(dt);if(dt>0){P.vx=(P.x-px0)/dt;P.vy=(P.y-py0)/dt}}
function burst(x,y,col,n,z,sp=1,top=0){for(let i=0;i<n;i++)parts.push({x,y,z,vx:(R()-.5)*2*sp,vy:(R()-.5)*2*sp,vz:12+R()*28,g:75,l:.35+R()*.4,col,s:R()<.3?2:1,pt:1,top})}
function leaves(x,y,n){for(let i=0;i<n;i++)parts.push({x:x+(R()-.5)*.6,y:y+(R()-.5)*.6,z:24+R()*16,vx:(R()-.5)*.5,vy:(R()-.5)*.5,vz:3,g:10,l:1.6+R(),col:R()<.5?'#4f9a44':'#8ccf62',s:1,lf:R()*9,pt:1})}
/* a thermal's smoke: big soft puffs rising from the crater, swaying, drifting with the wind, spreading and fading */
function thermSmoke(p,dt){const z=p.sz;if(p.gy){if(R()<dt*3)steam(p.x+(R()-.5)*.2,p.y+(R()-.5)*.2,11*z,.9);return}if(R()>=dt*5.5*z)return;const wv=(WX.wind||0)*.35,l=3.2+R()*1.2;
 parts.push({x:p.x+(R()-.5)*.14*z,y:p.y+(R()-.5)*.14*z,z:11*z,vx:Math.cos(WX.wd||0)*wv+(R()-.5)*.06,vy:Math.sin(WX.wd||0)*wv+(R()-.5)*.06,vz:7+R()*3,g:1.1,lf:R()*9,l,L:l,pf:'vsmoke',pt:1})}
/* fireflies: from dusk through the night, over plains, tall grass and the forests (broadleaf and pine) round you, more as
   it darkens (up to 18, gathered in 2-3 small patches of up to 6, open ground between): small green-gold lights drifting low, each wandering lazily round its own spot and blinking on
   its own slow rhythm, easing on and off. Drawn in the world (trees and hills hide them), each lighting a little of the
   ground while it glows. Nothing to catch, nothing saved */
const FLY_T=new Set([2,3,5,15]),FLY_MAX=18;let FLY=[],FLYP=[];/* FLYP: the few patches they gather in */
function flyTick(dt){const dk=dark();if(state!=='play'||!P||dk<.2){FLY.length=0;FLYP.length=0;return}
 const want=Math.round(FLY_MAX*Math.min(1,(dk-.2)/.45));
 /* 2-3 patches within about 25 tiles, each on their ground; one left behind is dropped and another found */
 FLYP=FLYP.filter(q=>Math.abs(q.x-P.x)+Math.abs(q.y-P.y)<36);
 for(let t=0;t<4&&FLYP.filter(q=>!q.life).length<3;t++){const a=R()*TAU,d=6+R()*19,x=P.x+Math.cos(a)*d,y=P.y+Math.sin(a)*d;if(x<4||y<4||x>N-4||y>N-4)continue;
  if(FLY_T.has(tile(x|0,y|0))&&walk(x,y)&&FLYP.every(q=>Math.hypot(q.x-x,q.y-y)>9))FLYP.push({x,y})}
 /* round the Tree of Life (31): a swarm of its own, many more, spread under its crown and drifting higher (dg264) */
 if(LIFEP&&Math.abs(LIFEP.x-P.x)+Math.abs(LIFEP.y-P.y)<34){let q=FLYP.find(q=>q.life);if(!q){q={x:LIFEP.x,y:LIFEP.y,life:1};FLYP.push(q)}
  const wl=Math.round(80*Math.min(1,(dk-.2)/.45));let have=FLY.filter(f=>f.q===q).length;
  for(let t=0;t<4&&have<wl;t++){const a=R()*TAU,d=3+Math.sqrt(R())*8.5,x=q.x+Math.cos(a)*d,y=q.y+Math.sin(a)*d;if(!walk(x,y))continue;have++;
   FLY.push({q,lf:1,x,y,hx:x,hy:y,z:20,z0:10+Math.pow(R(),.7)*150,a:R()*TAU,sp:.3+R()*.45,ph:R()*TAU,sd:R()*100,bl:R()*3,on:0,b:0})}}
 const PL=FLYP.filter(q=>!q.life);
 for(let t=0;t<3&&FLY.filter(f=>!f.q.life).length<want&&PL.length;t++){const q=PL[Math.floor(R()*PL.length)];if(FLY.filter(f=>f.q===q).length>=6)continue;
  const a=R()*TAU,d=Math.sqrt(R())*1.6,x=q.x+Math.cos(a)*d,y=q.y+Math.sin(a)*d;
  if(!FLY_T.has(tile(x|0,y|0))||!walk(x,y))continue;FLY.push({q,x,y,hx:x,hy:y,z:14,z0:10+R()*16,a:R()*TAU,sp:.45+R()*.5,ph:R()*TAU,sd:R()*100,bl:R()*3,on:0,b:0})}
 for(const f of FLY){/* flying: heading turns smoothly (noise), drawn back toward its spot when it strays past 4 tiles; height rises and dips */
  const t=now*.6+f.sd,dx=f.hx-f.x,dy=f.hy-f.y,dh=Math.hypot(dx,dy);f.a+=(vn(t,f.sd)-.5)*3.2*dt*2;
  if(dh>1.8){const want=Math.atan2(dy,dx),da=((want-f.a)%TAU+3*PI)%TAU-PI;f.a+=da*Math.min(1,dt*1.5)}
  f.x+=Math.cos(f.a)*f.sp*dt;f.y+=Math.sin(f.a)*f.sp*dt;f.z=f.z0+Math.sin(now*1.3+f.ph)*6+(vn(f.sd,t*.7)-.5)*10;
  f.bl-=dt;if(f.bl<=0){f.on^=1;f.bl=f.lf?(f.on?1+R()*1.2:.4+R()*.8):f.on?.6+R()*.8:.8+R()*1.6}/* the Tree of Life's stay lit longer */f.b+=((f.on?1:0)-f.b)*Math.min(1,dt*7)}
 FLY=FLY.filter(f=>FLYP.includes(f.q)&&(f.q.life||FLY_T.has(tile(f.hx|0,f.hy|0))))}
/* meteor showers: now and then (a night in ten, from the third) a shower comes down over the area round where you are
   when it starts (centred there, about 30 tiles across; it stays put if you walk off). For two or three minutes 6-10 small
   meteors land in it, each from off the screen along the shower's direction (one direction in the world: across the
   view as it was when the shower began), lighting the ground as it falls; then a flash, a ring of dust, sparks and
   smoke. At most 1-2 per shower leave meteorite iron in a hot scorched hole; the rest leave a scorched patch that smokes,
   then fades; in water a splash. Between them, two or three times as many thin streaks high up burn out before landing.
   All drawn in the 3D scene with real depth (15: the meteor pixels and lighting()). In co-op one shower for everyone at once, over each
   player (or group): see mtrSend below */
/* how hot a fallen meteorite or crater still is (H: seconds it stays hot): from when it landed (t0), which never changes,
   so nothing about it has to be sent to the others in co-op; a t0 ahead of the clock (a save from before a reload) is cold */
const MCS=new WeakMap();/* each meteorite's sizzle timer, kept off the thing itself (so it isn't saved or sent) */
const mHeat=(p,H)=>{const a=now-p.t0;return p.t0==null||!(a>=0)?0:Math.max(0,H-a)};
const MSH={on:0,t:0,L:0,dir:0,tn:1,areas:[],imp:[],sk:[],iron:0,cap:0,night:-1,fl:[]},MSC_L=150;let METS=[],MTP=[],MSC=[];
/* co-op: the host has the showers (single-player: you are the host). It sends one when it begins (msh) and every landing
   meteor as it starts to fall (mtl: where it lands, its line, how long it takes), so everyone sees the same ones come down in
   the same places at the same moment; only the host makes the craters and the iron, which reach the others as world things.
   Each player's own small streaks are made on their own page, on the shower's line and slope. Areas: one round each player
   (or each group of players standing together) as it begins; they stay put */
function mtrSend(m){if(typeof NET!=='undefined'&&NET.role==='host')for(const w of NET.conns)if(w.rp)w.send(m)}
const mtrHost=()=>typeof NET==='undefined'||!NET.role||NET.role==='host';
function mtrBegin(m){try{for(const k of['meteor','meteor_hit','meteor_cool'])sBuf(NS(k))}catch(e){}/* loaded now, so the first impact isn't dropped while it downloads */
 MSH.on=1;MSH.t=0;MSH.L=m.L;MSH.dir=m.dir;MSH.tn=m.tn;MSH.areas=m.areas.map(a=>({x:a[0],y:a[1]}));MSH.night=dayN;
 /* when: spread over the shower, bunched towards its middle */
 const at=u=>MSH.L*(.06+.88*(.5-Math.cos(PI*u)*.5)),nA=MSH.areas.length;MSH.at=at;
 MSH.sk=[];const m2=Math.round((6+R()*4)*(2+R()));for(let i=0;i<m2;i++)MSH.sk.push(at(R()));MSH.sk.sort((a,b)=>a-b);
 toast('Stars are falling from the sky...')}
function mtrStart(Lo){if(!mtrHost())return;const ar=[];for(const q of PL.length?PL:[P])if(q&&q.alive!==false&&q.x!=null&&!ar.some(a=>Math.hypot(a[0]-q.x,a[1]-q.y)<20))ar.push([Math.round(q.x*10)/10,Math.round(q.y*10)/10]);
 const bx=R3&&R3.b?R3.b[0]:0,bz=R3&&R3.b?R3.b[2]:1,m={t:'msh',L:Lo||120+R()*60,tn:Math.tan((45+R()*5)*PI/180)/* one slope for the whole shower: everything in it comes from the same point in the sky */,
  dir:Math.atan2(bx,-bz)+(R()<.5?0:PI)+(R()-.5)*.7,areas:ar};
 mtrBegin(m);mtrSend(m);MSH.iron=0;apxBury();MSH.cap=1+(R()<.5?1:0);/* the whole shower's iron, however many areas */
 MSH.imp=[];for(let a=0;a<ar.length;a++){const n=6+Math.floor(R()*5);for(let i=0;i<n;i++)MSH.imp.push({t:MSH.at((i+.2+.6*R())/n),ai:a})}MSH.imp.sort((a,b)=>a.t-b.t)}
/* a guest: the host's shower beginning */
function mtrJoin(m){mtrBegin(m);MSH.imp=[]}
/* where one lands: in its area, not on top of anyone; water is fine (a splash); land must be open ground clear of things and
   nothing anyone has built */
/* Landmark clearing takes props out of pg while keeping them in the world.
   Include these few hidden props so the same seed still picks the same impacts. */
const MTR_HIDDEN=new Set();
function mtrClear(x,y){
 const blocks=q=>{
  const dx=Math.abs(q.x-x),dy=Math.abs(q.y-y);
  if(dx>=3.5||dy>=3.5)return false;
  if(dx<1.6&&dy<1.6&&(q.k!=='tree'||Math.hypot(dx,dy)<1.6))return true;
  return (NAMES['k'+q.k]||q.k==='lean'||q.k==='raft'||q.k==='farm')&&Math.hypot(dx,dy)<3.5};
 for(let j=Math.max(0,Math.floor(y-3.5));j<=Math.min(N-1,Math.floor(y+3.5));j++)
  for(let i=Math.max(0,Math.floor(x-3.5));i<=Math.min(N-1,Math.floor(x+3.5));i++){
   const a=pg[j*N+i];if(a&&a.some(blocks))return false}
 for(const q of MTR_HIDDEN)if(blocks(q))return false;
 return true}
function mtrSpot(A){for(let t=0;t<40;t++){const a=R()*TAU,d=Math.sqrt(R())*26,x=A.x+Math.cos(a)*d,y=A.y+Math.sin(a)*d;if(x<3||y<3||x>N-3||y>N-3||(PL.length?PL:[P]).some(q=>q&&Math.hypot(x-q.x,y-q.y)<2.5))continue;
  if(!land(x,y)&&!fordAt(x,y))return{x,y,w:1};
  if(walk(x,y)&&mtrClear(x,y))/* nothing you have built is ever hit */return{x,y,w:0}}return null}
/* the host sends one down: its line (a little either side of the shower's), how far back and how high it starts, and the
   time it takes, the same on every page */
function mtrLand(imp){const m={t:'mtl',x:Math.round(imp.x*100)/100,y:Math.round(imp.y*100)/100,w:imp.w?1:0,d:MSH.dir+(R()-.5)*.3,D0:12+R()*5,Tf:2.1+R()*.6};m.Z0=m.D0*MSH.tn*(TU/HU)*(.96+R()*.08);
 mtrSend(m);mtrFall(m,0)}
/* one coming down, on any page: high up, back along its line (on the shower's slope), pushed further back until its start
   is off this page's screen, landing Tf seconds from now wherever it started; heights (za) absolute px. rem: the host's
   meteor seen on a guest's page (the host makes what it leaves behind) */
function mtrFall(m,rem){const imp={x:m.x,y:m.y,w:m.w,rem},dx=Math.cos(m.d),dy=Math.sin(m.d),g=gz(imp.x,imp.y),D0=m.D0,Z0=m.Z0,T=m.Tf;let f=1;
 if(pbW&&typeof prj==='function')for(;f<4;f+=.25){const q=prj(imp.x-dx*D0*f,imp.y-dy*D0*f,g+Z0*f);if(q[0]<-30||q[1]<-30||q[0]>pbW+30||q[1]>pbH+30)break}
 const D=D0*f,z0=Z0*f;METS.push({x:imp.x-dx*D,y:imp.y-dy*D,za:g+z0,z0,vx:dx*D/T,vy:dy*D/T,vz:-z0/T,big:1,imp,tz:g});
 nSndAt('meteor',imp.x,imp.y,60,.9)/* its whoosh, swelling to the landing */}
/* a small one that burns up: high over an area of the shower, on its line and slope, gone before it gets low; k: its size.
   Mostly over you while you are in an area, so you see them */
function mtrStreak(){const d=MSH.dir+(R()-.5)*.35,dx=Math.cos(d),dy=Math.sin(d),a=R()*TAU,A0=MSH.areas||[],near=A0.find(A=>Math.hypot(P.x-A.x,P.y-A.y)<18),nr=near&&R()<.6,A=near||A0[Math.floor(R()*A0.length)]||{x:P.x,y:P.y},
  r=Math.sqrt(R())*(nr?9:30),cx=(nr?P.x:A.x)+Math.cos(a)*r,cy=(nr?P.y:A.y)+Math.sin(a)*r,g=gz(cx,cy),zs=g+150+R()*110,l=.45+R()*.45,vz=-(zs-(g+30+R()*40))/l,sp=-vz/(MSH.tn*(TU/HU)*(.96+R()*.08));/* the shower's slope too; burnt out well above the ground */
 METS.push({x:cx-dx*sp*l*.5,y:cy-dy*sp*l*.5,za:zs,vx:dx*sp,vy:dy*sp,vz,l,L:l,k:.4+.5*R()})}
/* the landing on land as seen and heard: a flash, a ring of dust thrown out low and fast, dust and sparks up, smoke, a jolt if
   you are close (also played when a fresh crater comes in from another player's shower in co-op) */
function mtrBoom(x,y){const dd=Math.hypot(x-P.x,y-P.y);
 for(let i=0;i<36;i++){const a=i/36*TAU+R()*.1,v=3+R()*1.5;parts.push({x,y,z:1,vx:Math.cos(a)*v,vy:Math.sin(a)*v,vz:8+R()*14,g:40,l:.45+R()*.25,col:R()<.5?'#9a8a74':'#c4b49c',s:R()<.4?2:1,pt:1})}
 for(let i=0;i<22;i++){const a=R()*TAU,v=.5+R()*2;parts.push({x,y,z:1,vx:Math.cos(a)*v,vy:Math.sin(a)*v,vz:60+R()*80,g:170,l:.7+R()*.5,col:R()<.5?'#8a7a66':'#b4a48e',s:R()<.3?2:1,pt:1})}
 for(let i=0;i<20;i++){const a=R()*TAU,v=1+R()*2.8;MTP.push({x,y,za:gz(x,y)+2,vx:Math.cos(a)*v,vy:Math.sin(a)*v,vz:50+R()*100,g:150,l:.45+R()*.45,L:.9,s:1,sp:1})}
 for(let i=0;i<6;i++)puff(x+(R()-.5)*1,y+(R()-.5)*1,'smoke',3);
 MSH.fl.push({x,y,l:1,L:1,r:270});if(dd<12)shake=Math.max(shake,.15+.35*(1-dd/12));nSndAt('meteor_hit',x,y,45,1);}
function mtrHit(m){const s=m.imp,x=s.x,y=s.y,dd=Math.hypot(x-P.x,y-P.y);
 if(s.w||!walk(x,y)){/* water: a splash, rings and a puff of steam; nothing to find */
  /* a tall column of water thrown straight up, a crown of drops thrown outwards, a cloud of steam, rings spreading out */
  for(let i=0;i<90;i++){const a=R()*TAU,v=R()*.55,u=R();parts.push({x:x+(R()-.5)*.35,y:y+(R()-.5)*.35,z:1+u*6,vx:Math.cos(a)*v,vy:Math.sin(a)*v,vz:130+u*150,g:240,l:1.4+R()*.7,gl:.5+R()*.4,col:R()<.6?'#f2fdff':'#b4e6f2',s:R()<.7?2:1,pt:1})}
  for(let i=0;i<64;i++){const a=i/64*TAU+R()*.1,v=1.6+R()*1.8;parts.push({x,y,z:1,vx:Math.cos(a)*v,vy:Math.sin(a)*v,vz:60+R()*70,g:230,l:.7+R()*.5,gl:.25+R()*.2,col:R()<.5?'#e6fbff':'#9fdcea',s:R()<.35?2:1,pt:1})}
  for(let i=0;i<14;i++)parts.push({x:x+(R()-.5)*1.4,y:y+(R()-.5)*1.2,z:4+R()*10,vx:(R()-.5)*.5,vy:(R()-.5)*.5,vz:16+R()*14,g:0,l:2.2+R(),L:3,pf:'steam',pt:1});
  if(typeof WAKES!=='undefined')for(const[w,g,l]of[[3,56,2.4],[1,36,2],[0,20,1.5]])WAKES.push({x,y,a:0,t:WT,w,q:.4,g,l,sd:R(),k:1});/* rings spreading at different speeds: one inside another */
  MSH.fl.push({x,y,l:1.3,L:1.3,r:210,lin:1});if(dd<12)shake=Math.max(shake,.1+.25*(1-dd/12));nSndAt('meteor_hit',x,y,45,.8);nSndAt('meteor_cool',x,y,25,.6)/* and the hiss of the steam */;return}
 mtrBoom(x,y);if(s.rem)return;/* the host's meteor: the crater and any iron come from the host */

 /* iron: at most this shower's 1-2, given out over its landings (likelier the more are left to give and the fewer landings remain) */
 addProp({k:'crat',x,y,ang:R()*TAU,t0:now,dn:dayN,sd:R()*1e3|0,sh:0,rg:0,ph:0});/* the crater: hot for a minute or so, gone the day after next */
 const left=MSH.cap-MSH.iron;if(left>0&&(R()<left/Math.max(1,MSH.imp.length+1)||!MSH.imp.length)){MSH.iron++;addProp({k:'mtr',x,y,ang:R()*TAU,t0:now,sh:0,rg:0,ph:0})}
 else MSC.push({x,y,l:MSC_L})}
/* lying down to sleep skips the night's shower (user, dg199): one under way ends (nothing more falls), and none starts
   later that night or at dawn */
function mtrSleep(){MSH.night=dayN;if(!MSH.on)return;MSH.imp=[];MSH.sk=[];METS=METS.filter(m=>!m.big);logEv('meteor shower skipped by sleep')}
function meteorTick(dt){if(state!=='play'||!P)return;
 if(dark()>.6&&MSH.night!==dayN&&mtrHost()&&!eruNear()){MSH.night=dayN;if(dayN>=3&&R()<.1)mtrStart()}
 if(MSH.on){MSH.t+=dt;while(MSH.imp.length&&MSH.imp[0].t<=MSH.t){const e=MSH.imp.shift(),A=MSH.areas[e.ai];const s=A&&mtrSpot(A);if(s)mtrLand(s)}while(MSH.sk.length&&MSH.sk[0]<=MSH.t){MSH.sk.shift();mtrStreak()}if(!MSH.imp.length&&!MSH.sk.length&&!METS.some(m=>m.big))MSH.on=0}
 for(const m of METS){const ox=m.x,oy=m.y,oz=m.za;m.x+=m.vx*dt;m.y+=m.vy*dt;m.za+=m.vz*dt;if(m.big){if(m.za<m.tz)m.za=m.tz}else m.l-=dt;
  /* the trail: points every pixel or so back along this step (MTP: newest white, then yellow, orange, red as they fade);
     a falling one's is thicker and lasts longer the lower it comes */
  const lo=m.big?1-Math.max(0,Math.min(1,(m.za-m.tz)/m.z0)):0,n=Math.max(1,Math.min(120,Math.ceil(Math.hypot((m.x-ox)*16,(m.y-oy)*16,m.za-oz)/1.1)));
  for(let i=0;i<n;i++){const f=(i+1)/n,l=(m.big?.75+.35*lo:.3+.25*m.k)*(.3+R()*.7);MTP.push({x:ox+(m.x-ox)*f,y:oy+(m.y-oy)*f,za:m.big?Math.max(oz+(m.za-oz)*f,m.tz+1):oz+(m.za-oz)*f,l,L:l,s:m.big?3+Math.round(2*lo):m.k>.7?2:1})}
  /* sparks breaking off the head, drifting down and winking out */
  if(R()<dt*(m.big?70:18))MTP.push({x:m.x,y:m.y,za:m.za,vx:(R()-.5)*1.4,vy:(R()-.5)*1.4,vz:-15-R()*35,g:0,l:.35+R()*.5,L:.85,s:1,sp:1});
  if(m.big&&m.za<=m.tz){m.done=1;mtrHit(m)}
  /* a small one burning out: a last puff of sparks */
  if(!m.big&&m.l<=0){m.done=1;for(let i=0;i<5+8*m.k;i++)MTP.push({x:m.x,y:m.y,za:m.za,vx:(R()-.5)*1.6+m.vx*.12,vy:(R()-.5)*1.6+m.vy*.12,vz:-10-R()*30,g:0,l:.3+R()*.5,L:.8,s:1,sp:1})}}
 METS=METS.filter(m=>!m.done);
 /* fallen ones cool over a couple of minutes: smoke and embers, and the sizzle when you are near */
 for(const p of MTRS){const ht=mHeat(p,150);if(ht>0&&Math.abs(p.x-P.x)+Math.abs(p.y-P.y)<60){const h=Math.min(1,ht/90);
  if(Math.hypot(p.x-P.x,p.y-P.y)<14){const cs=(MCS.get(p)||0)-dt;MCS.set(p,cs<=0?7.6:cs);if(cs<=0){nSndAt('meteor_cool',p.x,p.y,14,.4+.6*Math.min(1,ht/60))}}
  if(R()<dt*(.8+1.8*h))puff(p.x+(R()-.5)*.3,p.y+(R()-.5)*.3,'smoke',4);if(R()<dt*5*h)parts.push({x:p.x+(R()-.5)*.4,y:p.y+(R()-.5)*.4,z:3,vx:(R()-.5)*.3,vy:(R()-.5)*.3,vz:14+R()*14,g:-6,l:.5+R()*.5,col:R()<.5?'#ffd24a':'#ff7a26',s:1,pt:1})}}
 for(const c of CRATS)if(dayN>c.dn+1)c.gone=1;if(CRATS.some(c=>c.gone))for(const c of CRATS.filter(c=>c.gone))delProp(c);
 /* scorched patches with nothing in them: smoke for the first half minute, then fade away */
 for(const c of MSC){c.l-=dt;if(c.l>MSC_L-30&&Math.abs(c.x-P.x)+Math.abs(c.y-P.y)<60&&R()<dt*1.6)puff(c.x+(R()-.5)*.4,c.y+(R()-.5)*.4,'smoke',3)}if(MSC.length)MSC=MSC.filter(c=>c.l>0);
 for(const f of MSH.fl)f.l-=dt;MSH.fl=MSH.fl.filter(f=>f.l>0);
 for(const q of MTP){q.l-=dt;if(q.sp){q.x+=q.vx*dt;q.y+=q.vy*dt;q.vz-=(q.g||0)*dt;q.za+=q.vz*dt}}if(MTP.length)MTP=MTP.filter(q=>q.l>0)}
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