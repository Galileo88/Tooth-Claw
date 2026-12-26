------ the sea: hunger, fish first ---------- */
function thinkSea(d,dist,pl){const k=d.k,G=d.goal;
 /* a Leedsichthys lives on the schools of fish (dg203): hungry, it makes for the nearest school it can reach and
    cruises through it mouth open (updSwim, leedsFeed); fed, it cruises on until it's hungry again. It never hunts
    anything else (hurt, it swims off: d.scared, from damageDino) */
 if(d.lvP)return;/* (on its way out of a crowded cove: 40) */
 if(k==='leeds'){if(G==='fish'){if(d.tgt&&d.tgt.f.length&&schools.includes(d.tgt)&&d.hun>.05)return;setG(d,null)}
  if(d.hun<.3||d.gu>0)return;const sc=leedsSchool(d);if(sc)setG(d,'fish',sc,40);return}
 /* an elasmosaurus keeps clear of a kronosaurus going by, but one that comes for it (hunting it, or that bit it in the
    last few seconds) it turns and fights, biting back, until it is badly hurt; then it flees */
 if(k==='elasmo'){let th=null,td=8;for(const o of dinos)if(o.k==='krono'&&live(o)){const q=near2(o,d);if(q<td){td=q;th=o}}
  if(th){const atk=(th.goal==='prey'&&th.tgt===d)||(d.hitBy===th&&now-(d.hitT||-99)<6);
   if(atk&&d.hp>d.sp.hp*.3){if(!(G==='prey'&&d.tgt===th))setG(d,'prey',th,8);return}
   setG(d,'flee',th,3);return}}
 if(G==='flee')return;
 /* a hungry hunter (or one you swim right up to) leaves the fish or the trap for you */
 if(PCHASE[k]&&pl&&!WPEACE()&&dist<d.sp.aggro&&(d.hun>HUNGRY||d.prov>0||dist<CLOSE+d.r)&&(G==='fish'||G==='trap')){setG(d,null);return}
 if(G==='feed'){const c=d.tgt;if(c&&c.meat>.05&&!c.fade&&d.hun>.04)return;setG(d,null)}
 if(G==='prey'){if(live(d.tgt)&&near2(d,d.tgt)<16)return;setG(d,null)}
 if(G==='fish'){if(d.tgt.f.length&&d.hun>.05)return;setG(d,null)}
 if(G==='trap'){if(TRAPS.includes(d.tgt))return;setG(d,null)}
 if(d.hun<HUNGRY||d.gu>0)return;
 if(PCHASE[k]&&pl&&dist<d.sp.aggro)return;
 for(const c of carcs)if(c.aq&&c.meat>.05&&!c.fade&&near2(c,d)<14){setG(d,'feed',c,0);return}
 /* a fish trap with fish in it is a temptation: now and then (a 1-in-8 roll every 30 s while hungry and close by) one
    swims in and wrecks it, eating trap and catch alike */
 if((d.trapR=(d.trapR??R()*30)-(now-(d.trapN??now)))<=0){d.trapR=30;if(R()<1/8){let bt=null,bd=16;for(const t of TRAPS)if(t.fish>0){const q=Math.hypot(t.x-d.x,t.y-d.y);if(q<bd){bd=q;bt=t}}if(bt){setG(d,'trap',bt,25);d.trapN=now;return}}}
 d.trapN=now;
 let bs=null,bd=k==='krono'?14:12;for(const sc of schools){if(!sc.f.length)continue;const q=Math.hypot(sc.x-d.x,sc.y-d.y);if(q<bd&&!seaTaken(sc,d)){bd=q;bs=sc}}
 if(bs){setG(d,'fish',bs,12);return}
 /* a kronosaurus only goes for an elasmosaurus when it is very hungry */
 if(k==='krono'&&d.hun>.92)for(const o of dinos)if((o.k==='elasmo'||o.k==='leeds')&&live(o)&&near2(o,d)<14){setG(d,'prey',o,14);return}}
/* ---------- the Leedsichthys and the fish (dg203) ----------
   A school it can reach: some spot within 3.5 tiles of it has room for the great fish (the schools keep near the coasts) */
function leedsSpot(sc){for(const q of[0,1.5,3,3.5])for(let a=0;a<(q?8:1);a++){const x=sc.x+Math.cos(a*PI/4)*q,y=sc.y+Math.sin(a*PI/4)*q;if(swimOk(x,y,SP.leeds))return[x,y]}return null}
function leedsSchool(d,R0=30){let b=null,bd=R0;for(const sc of schools){if(!sc.f.length)continue;const q=Math.hypot(sc.x-d.x,sc.y-d.y);if(q<bd&&leedsSpot(sc)&&!seaTaken(sc,d)){bd=q;b=sc}}return b}
/* swim through the school: head for the fish (or as near as there's room), mouth first; every fish that comes within
   the gape is swallowed, one at a time, with a little splash. Fish don't flee it (updFish), it's too slow to bother */
function leedsFeed(d,sc,dt){const s=d.sp,mx=d.x+Math.cos(d.ang)*d.r*1.2,my=d.y+Math.sin(d.ang)*d.r*1.2;d.st='wander';
 if((d.ft-=dt)<=0){let b=-1,bd=1.7;sc.f.forEach((f,i)=>{const q=Math.hypot(f.x-mx,f.y-my);if(q<bd){bd=q;b=i}});
  if(b>=0){sc.f.splice(b,1);d.hun=Math.max(0,d.hun-HUN.leeds.b);d.ft=.7;burst(mx,my,'#cfe8ee',4,2,.8)}}
 /* aim a little past the middle of the school, so it cruises through rather than stopping on it */
 const p=leedsSpot(sc)||[sc.x,sc.y],ax=p[0]-d.x,ay=p[1]-d.y,q=Math.hypot(ax,ay)||1;
 const gx=q<2?d.x+Math.cos(d.ang)*3:p[0]+ax/q*2,gy=q<2?d.y+Math.sin(d.ang)*3:p[1]+ay/q*2;return[gx,gy,q<4?s.wsp:s.spd*.8]}
/* where one turns up: never just anywhere. Each check (manage, every few seconds) with none about, it comes in from the
   open water beside a school it can reach, out of sight of you, and makes for the fish */
function leedsArrive(){const far=18*SPF/15;for(const sc of schools){if(!sc.f.length)continue;const pd=Math.hypot(sc.x-P.x,sc.y-P.y);if(pd<far||pd>SPN)continue;
  for(let t=0;t<12;t++){const a=R()*TAU,r=6+R()*6,x=sc.x+Math.cos(a)*r,y=sc.y+Math.sin(a)*r;if(Math.hypot(x-P.x,y-P.y)<far||seaCove(x,y))continue;
   if(spawnGroup('leeds',1,0,[x,y])){const L=dinos[dinos.length-1];L.hun=.5+R()*.3;L.ang=Math.atan2(sc.y-y,sc.x-x);if(leedsSpot(sc))setG(L,'fish',sc,40);return true}}}return false}
/* where a long sea animal's body is, for your blows and arrows (dg208): a line from its tail to the tip of its head
   (tiles from its middle: [ahead, behind, half its thickness], measured off the models), not a circle round its middle,
   so you can strike the head or tail and not only the middle. Anything else: its circle (d.r) as before */
function bodyGap(d,x,y){const g=Math.hypot(d.x-x,d.y-y)-d.r,b=SP[d.k]?.body;if(!b)return g;const s=d.bsz||1,c=Math.cos(d.ang),n=Math.sin(d.ang),dx=x-d.x,dy=y-d.y,u=Math.max(-b[1]*s,Math.min(b[0]*s,dx*c+dy*n));return Math.min(g,Math.hypot(dx-c*u,dy-n*u)-b[2]*s)}/* the nearer of its old circle and the head-to-tail line: never shorter reach than before (dg209) */
/* ---------- under the water (dg210) ----------
   d.dep: 0 at the surface (as they always swam) to 1 cruising deep (D below, in the model's own units); drawn lower and
   darker through the water, with no wake. A kronosaurus or elasmosaurus holds its breath (air, seconds) and comes up to
   breathe and rest at the surface for a while, eats fish from below, and rises to the surface to strike: your blows and
   arrows only reach one at the surface (dep < .15), and it can only bite you there. Fleeing, it dives. A Leedsichthys
   cruises fully under and rises just under the surface to sieve a school. d.pch: nose up rising, down diving; d.nk:
   the elasmosaurus's neck stretched out ahead underwater (its 'dive' frames). Map dots stay as they are. */
const SUBM={krono:{D:22,air:50},elasmo:{D:20,air:38},leeds:{D:22,air:0}};const SURF=.15,atSurf=d=>!(d.dep>SURF);/* (a Leedsichthys never breaks the surface: only a spear thrust down reaches it, while it's up feeding, dg218) */
function seaDepth(d,dt,dist,pl){const S=SUBM[d.k];if(!S)return;if(d.dep==null)d.dep=d.k==='leeds'?1:.7;if(d.air==null)d.air=1;
 const G=d.goal,o=d.tgt;let td;
 if(d.k==='leeds')td=d.scared>0?Math.max(.74,d.dep):/* hurt, it startles and swims off at the depth it was at, still within a spear's reach if it was up feeding, instead of diving away (dg219) */G==='fish'&&o&&o.f&&o.f.length&&Math.hypot(o.x-d.x,o.y-d.y)<d.r+4.5?.74:1;/* always fully under: feeding it comes up only until its tail tip is just below the surface (dg211) */
 else{const near=(x,y,r)=>Math.hypot(x-d.x,y-d.y)<r;
  if(d.wind>0||d.bite>0)td=d.wo?(d.wo.dep||0):d.wf?.45:0;
  else if(d.scared>0||G==='flee')td=1;
  else if(d.st==='chase')td=dist<d.sp.reach+d.r+P.r+3.5?0:.6;/* stalks you from below, rises to strike */
  else if(G==='prey'&&live(o))td=near(o.x,o.y,d.r+o.r+4)?(o.dep||0):.6;
  else if(G==='feed'&&o)td=near(o.x,o.y,d.r+(o.r||1)+3)?0:.55;/* a floating body: up to it */
  else if(G==='fish')td=.45;/* eats a school from below */
  else{if(d.surf>0){d.surf-=dt;td=0}else{if(d.air<.12){d.surf=8+R()*12;td=0}else td=d.wdp??(d.wdp=.55+R()*.45)}
   if((d.wdT=(d.wdT||0)-dt)<=0){d.wdT=12+R()*16;d.wdp=.55+R()*.45;if(R()<.25&&d.air>.5)d.surf=6+R()*10}}/* now and then it just cruises at the surface */
  if(d.air<=0&&td>0)td=0}/* out of air: up, whatever it's doing */
 const p0=d.dep,dd=td-d.dep,r=(td>d.dep?.32:.45)*Math.min(1,.2+Math.abs(dd)/.18);d.dep+=Math.sign(dd)*Math.min(Math.abs(dd),r*dt);/* eases into its depth instead of stopping dead (dg214) */
 if(S.air)d.air=d.dep>.3?Math.max(0,d.air-dt/S.air):Math.min(1,d.air+dt/5);
 const vd=dt>0?(d.dep-p0)/dt:0,pt=Math.max(-.42,Math.min(.42,-vd*S.D/22))*Math.min(1,d.dep/.25);d.pch=(d.pch||0)+(pt-(d.pch||0))*Math.min(1,dt*4);/* levels out as it nears the surface, not after (dg214) */
 if(d.k==='elasmo'){let nt=d.wind>0||d.bite>0||td<.05?0:Math.max(0,Math.min(1,(d.dep-.06)/.4));/* rising to the surface (to strike, breathe or feed) it lifts its neck on the way up (dg215) */nt=nt*nt*(3-2*nt);d.nk=(d.nk||0)+Math.max(-dt*.6,Math.min(dt*.6,nt-(d.nk||0)))}}/* the neck stretches out ahead as it goes down and rises as it comes up, with the depth (dg214) */
function wreckTrap(d,t){if(!hasProp(t))return;d.hun=Math.max(0,d.hun-.1*(t.fish|0));delProp(t);
 burst(t.x,t.y,'#cfe8ee',14,6,1.4);burst(t.x,t.y,'#a8875a',8,5);nSndAt('ocean_dino_bite',t.x,t.y,24,.7);
 const nm=d.k==='krono'?'A kronosaurus':'An elasmosaurus';toast(Math.hypot(t.x-P.x,t.y-P.y)<30?nm+' wrecked your fish trap!':'Something wrecked one of your fish traps');logEv(d.k+' wrecked a trap')}
function nearFish(sc,x,y){let b=null,bd=1e9;for(const f of sc.f){const q=Math.hypot(f.x-x,f.y-y);if(q<bd){bd=q;b=f}}return b}
/* the spinosaurus fishes from the shore: it picks a school near the coast, walks to the dry ground nearest the fish,
   waits at the water's edge facing them, and snaps when one comes within reach of its snout */
function landNear(x,y,r){for(let rr=0;rr<=5;rr+=.5)for(let a=0;a<16;a++){const px=x+Math.cos(a/16*TAU)*rr,py=y+Math.sin(a/16*TAU)*rr;if(canStand(px,py,r))return[px,py]}return null}
function spinoSchool(d){let b=null,bd=16;for(const sc of schools){if(!sc.f.length)continue;const q=Math.hypot(sc.x-d.x,sc.y-d.y);if(q<bd&&coastDist(sc.x,sc.y)<=4){bd=q;b=sc}}return b}
function spinoFish(d,sc,dt){const s=d.sp,f=nearFish(sc,d.x,d.y);d.st='fish';
 if((d.fst=(d.fst||0)-dt)<=0||!d.fsp){d.fst=1.5;d.fsp=landNear(f.x,f.y,d.r)}
 if(!d.fsp){setG(d,null);d.gu=6;return[0,0,0,null]}
 const mx=d.x+Math.cos(d.ang)*(d.r+s.reach*.5),my=d.y+Math.sin(d.ang)*(d.r+s.reach*.5),fa=Math.atan2(f.y-d.y,f.x-d.x);
 if(Math.hypot(f.x-mx,f.y-my)<(s.reach*.6+.7)*.7&&d.cd<=0){d.wind=s.wind*.8;d.wf=sc;return[0,0,0,fa]}
 const ax=d.fsp[0]-d.x,ay=d.fsp[1]-d.y,q=Math.hypot(ax,ay);
 if(q>.5)return[ax/q,ay/q,q>4?s.spd*.7:s.wsp*1.2,null];
 return[0,0,0,fa]}
/* the lunge: up to three fish near the jaws */
function gulp(d,sc){const s=d.sp,mx=d.x+Math.cos(d.ang)*(d.r+s.reach*.5),my=d.y+Math.sin(d.ang)*(d.r+s.reach*.5),R0=s.reach*.6+.7;let n=0;
 sc.f.sort((a,b)=>Math.hypot(a.x-mx,a.y-my)-Math.hypot(b.x-mx,b.y-my));
 while(n<3&&sc.f.length&&Math.hypot(sc.f[0].x-mx,sc.f[0].y-my)<R0){sc.f.shift();n++;d.hun=Math.max(0,d.hun-(d.k==='krono'?.1:.12))}
 if(n)burst(mx,my,'#cfe8ee',4,3,1);return n}
function coastDist(x,y){for(let r=1;r<=10;r++)for(let a=0;a<8;a++)if(land(x+Math.cos(a*PI/4)*r,y+Math.sin(a*PI/4)*r))return r;return 11}
/* Schools stay close enough for spear fishing while wading. The centre
   leaves room for individual fish circling it or fleeing a predator. */
const fishDepth=(x,y)=>x>1.5&&y>1.5&&x<N-1.5&&y<N-1.5&&!fordAt(x,y)?-SDw(x,y):-Infinity;
const fishW=(x,y)=>fishDepth(x,y)>SHALLOWS+.2;
function fishGo(x0,y0,x,y,margin=.2){
 const depth=fishDepth(x,y);
 return depth>SHALLOWS+margin||depth>0&&depth>fishDepth(x0,y0)}
const fishOk=(x,y)=>fishDepth(x,y)>SHALLOWS+.9&&coastDist(x,y)<=9;
function spawnSchool(near){for(let t=0;t<80;t++){const a=R()*TAU,r=(near?6:16*SPF/15)+R()*(near?48:SPN+16-16*SPF/15),x=P.x+Math.cos(a)*r,y=P.y+Math.sin(a)*r;
  if(x<3||y<3||x>N-3||y>N-3||!OCN[Math.floor(y)*N+Math.floor(x)]||!fishOk(x,y))continue;const cd=coastDist(x,y);if(cd<2||cd>8)continue;
  const n=6+(R()*7|0),sc={x,y,tx:x,ty:y,wt:0,f:[]};for(let i=0;i<n;i++){const fx=x+(R()-.5)*1.2,fy=y+(R()-.5)*1.2;if(fishW(fx,fy))sc.f.push({x:fx,y:fy,vx:0,vy:0,a:R()*TAU,ph:R()*9,o:R()*TAU,or:.25+R()*.45})}
  schools.push(sc);return true}return false}
/* a raft sitting still draws a school in close (in its shade), one being rowed or drifting near scares it off;
   true while it's steering the school */
function raftPull(sc,dt){if(!P.riding||!P.alive)return false;const rx=P.rx??P.x,ry=P.ry??P.y,q=Math.hypot(sc.x-rx,sc.y-ry);if(q>9)return false;
 const still=!P.row&&Math.hypot(P.rvx||0,P.rvy||0)<.3;
 if(!still){if(q<3){sc.tx=sc.x+(sc.x-rx)/(q||1)*4;sc.ty=sc.y+(sc.y-ry)/(q||1)*4;sc.scare=1;return true}return false}
 if(q<1.8)return false;if((sc.rp=(sc.rp||0)-dt)>0)return true;sc.rp=4+R()*4;
 const a=Math.atan2(sc.y-ry,sc.x-rx)+(R()-.5)*1.2,r=1.6+R()*.8,x=rx+Math.cos(a)*r,y=ry+Math.sin(a)*r;if(fishOk(x,y)){sc.tx=x;sc.ty=y;return true}return false}
function updFish(dt){for(const sc of schools){
  let th=null,td=4.5;for(const d of dinos)if(d.sp.aq&&live(d)&&d.k!=='leeds'){const q=Math.hypot(d.x-sc.x,d.y-sc.y);if(q<td){td=q;th=d}}
  let sp=.8;if(th){sp=2.4;sc.tx=sc.x+(sc.x-th.x)/td*4;sc.ty=sc.y+(sc.y-th.y)/td*4;sc.wt=1}
  else if(sc.scare>0){sc.scare-=dt;sp=2.4}
  else if(raftPull(sc,dt)){}
  else if((sc.wt-=dt)<=0||Math.hypot(sc.tx-sc.x,sc.ty-sc.y)<.5){sc.wt=4+R()*5;for(let t=0;t<10;t++){const a=R()*TAU,r=1.5+R()*5,x=sc.x+Math.cos(a)*r,y=sc.y+Math.sin(a)*r;if(fishOk(x,y)){sc.tx=x;sc.ty=y;break}}}
  const ax=sc.tx-sc.x,ay=sc.ty-sc.y,q=Math.hypot(ax,ay);if(q>.1){const nx=sc.x+ax/q*sp*dt,ny=sc.y+ay/q*sp*dt;if(fishGo(sc.x,sc.y,nx,ny,.75)){sc.x=nx;sc.y=ny}else sc.wt=0}
  /* each fish: keep to its own spot round the middle (which slowly turns), not too close to the next one */
  for(const f of sc.f){f.o+=dt*.6;const gx=sc.x+Math.cos(f.o)*f.or,gy=sc.y+Math.sin(f.o)*f.or;let vx=(gx-f.x)*2.2,vy=(gy-f.y)*2.2;
   for(const g of sc.f){if(g===f)continue;const ex=f.x-g.x,ey=f.y-g.y,e=Math.hypot(ex,ey);if(e<.22&&e>1e-4){vx+=ex/e*.8;vy+=ey/e*.8}}
   const v=Math.hypot(vx,vy),mv=th?3.4:1.8;if(v>mv){vx*=mv/v;vy*=mv/v}f.vx+=(vx-f.vx)*Math.min(1,dt*6);f.vy+=(vy-f.vy)*Math.min(1,dt*6);
   const nx=f.x+f.vx*dt,ny=f.y+f.vy*dt;if(fishGo(f.x,f.y,nx,ny)){f.x=nx;f.y=ny}else{f.vx*=-.5;f.vy*=-.5}
   if(Math.hypot(f.vx,f.vy)>.15)f.a=Math.atan2(f.vy,f.vx)}}
 if(schools.some(sc=>!sc.f.length||nearPD(sc.x,sc.y)>DESP+2))schools=schools.filter(sc=>sc.f.length&&nearPD(sc.x,sc.y)<=DESP+2)}
function fishM(f){const w=Math.sin(f/4*TAU)*.6;E([0,0,0],[4.2,1.5,1.15],ID,'fish',1);E([1.2,1,0],[2.3,.5,.35],ID,'fishD',1);
 E([-3.9-1.5*Math.cos(w),0,1.5*Math.sin(w)],[1.8,1.25,.35],Ry(w),'fish',2)}
/* ---------- birds: small flocks of 2-5 that wheel about over the island, drop down to peck on open ground, and burst up
   and away together when you or anything big comes close; they settle again somewhere else a little later ---------- */
const birdOk=(x,y)=>x>3&&y>3&&x<N-3&&y<N-3&&canStand(x,y,.3)&&canopyAt(x,y,1)<=0;
/* what makes a flock on the ground take off: you (further when you run, swing or are on the raft), or a walking dinosaur */
function birdThreat(x,y){const pl=P.alive&&state==='play';
 if(pl){const r=P.run?5.5:P.atk>0?4.6:P.riding?4.2:3.3;if(Math.hypot(P.x-x,P.y-y)<r)return P}
 for(const d of dinos){if(!live(d)||d.sp.aq||(d.sp.fly&&d.alt>20)||d.k==='compy')continue;if(Math.hypot(d.x-x,d.y-y)<d.r+(d.mv?3:2))return d}return null}
function flockSpot(x0,y0,r0,r1){for(let t=0;t<30;t++){const a=R()*TAU,r=r0+R()*(r1-r0),x=x0+Math.cos(a)*r,y=y0+Math.sin(a)*r;if(birdOk(x,y)&&birdOk(x+.6,y)&&birdOk(x-.6,y)&&!birdThreat(x,y)&&Math.hypot(x-P.x,y-P.y)>5)return[x,y]}return null}
/* somewhere to fly to: over land, staying round the player's part of the island */
function flockAim(fk,r0,r1,away){for(let t=0;t<20;t++){let a=R()*TAU;if(away!==undefined)a=away+(R()-.5)*1.2;const r=r0+R()*(r1-r0),x=fk.x+Math.cos(a)*r,y=fk.y+Math.sin(a)*r;
  if(x<4||y<4||x>N-4||y>N-4)continue;if(Math.hypot(x-P.x,y-P.y)>SPN*.9&&t<15)continue;fk.tx=x;fk.ty=y;return}fk.tx=P.x+(R()-.5)*20;fk.ty=P.y+(R()-.5)*20}
function mkBird(fk,x,y,gr){return{x,y,z:gr?0:fk.alt+(R()-.5)*8,vx:0,vy:0,a:R()*TAU,ph:R()*9,o:R()*TAU,or:1+R()*2.2,ow:fk.cw*(.6+R()*.6),dz:(R()-.5)*14,gr,lx:x,ly:y,
  wp:R(),fl:0,pk:0,hp:.5+R()*3,hop:0,hx:x,hy:y,dl:0}}
function spawnFlock(near){for(let t=0;t<60;t++){const a=R()*TAU,r=(near?7:14*SPF/15)+R()*(near?20:SPN-14*SPF/15),x=P.x+Math.cos(a)*r,y=P.y+Math.sin(a)*r;
  if(!birdOk(x,y))continue;const nt=flyNight();if(nt&&birdThreat(x,y))continue;const coast=coastDist(x,y)<=4,n=2+(R()*4|0),gr=(nt||R()<.6)&&!birdThreat(x,y),
   fk={x,y,tx:x,ty:y,v:coast?0:1,st:gr?'ground':'fly',t:gr?6+R()*20:6+R()*10,alt:80+R()*14,cw:R()<.5?-1:1,b:[]};
  for(let i=0;i<n;i++){let bx=x,by=y;if(gr){for(let k=0;k<6;k++){const q=Math.sqrt(R())*1.2,e=R()*TAU;bx=x+Math.cos(e)*q;by=y+Math.sin(e)*q;if(birdOk(bx,by))break;bx=x;by=y}}
   else{bx=x+(R()-.5)*5;by=y+(R()-.5)*5}fk.b.push(mkBird(fk,bx,by,gr))}
  if(!gr)flockAim(fk,8,22);flocks.push(fk);return true}return false}
/* scatter: every bird on the ground takes off within a quarter of a second, the flock climbs fast away from the threat */
function spook(fk,sx,sy){if(fk.st==='flee')return;const aw=Math.atan2(fk.y-sy,fk.x-sx);fk.st='flee';fk.t=2.4+R()*1.2;flockAim(fk,18,28,aw);fk.fx=Math.cos(aw);fk.fy=Math.sin(aw);
 for(const b of fk.b){if(b.gr)b.dl=R()*.25;b.fl=2.5}
 const q=Math.hypot(fk.x-P.x,fk.y-P.y);if(state==='play'&&q<18)nSndAt('birds',fk.x,fk.y,18,.8)
 /* one flock going up startles another nearby on the ground */
 for(const o of flocks)if(o!==fk&&o.st==='ground'&&Math.hypot(o.x-fk.x,o.y-fk.y)<5)spook(o,sx,sy)}
/* birds don't fly about at night: a flock in the air settles soon after dusk and stays down till dawn (a scare still
   puts it up, and it comes down again somewhere else). By day a flock now and then lands up on a high cliff top */
function birdPerch(fk){const L=perchList();if(!L.length)return null;const c=[];for(const q of L)if(Math.hypot(q[0]-fk.x,q[1]-fk.y)<16&&Math.hypot(q[0]-P.x,q[1]-P.y)>6&&birdOk(q[0],q[1]))c.push(q);
 return c.length?c[Math.floor(R()*c.length)]:null}
function updBirds(dt){const nt=flyNight(),nd=dark()>NIGHT_OFF;
 for(const fk of flocks){fk.t-=dt;
  if(nt&&fk.st==='fly'&&fk.t>1.5)fk.t=R()*1.5;
  if(fk.st==='ground'||fk.st==='land'){const th=birdThreat(fk.x,fk.y);if(th)spook(fk,th.x,th.y)}
  if(fk.st==='fly'){
   if(fk.t<=0){const sp=(!nt&&R()<.3&&birdPerch(fk))||flockSpot(fk.x,fk.y,1,nt?20:12);
    if(sp){fk.st='land';fk.t=14;fk.tx=sp[0];fk.ty=sp[1];const used=[];for(const b of fk.b){let lx=sp[0],ly=sp[1];for(let k=0;k<10;k++){const q=Math.sqrt(R())*1.4,e=R()*TAU,x=sp[0]+Math.cos(e)*q,y=sp[1]+Math.sin(e)*q;if(birdOk(x,y)&&used.every(u=>Math.hypot(u[0]-x,u[1]-y)>.45)){lx=x;ly=y;break}}used.push([lx,ly]);b.lx=lx;b.ly=ly}}
    else fk.t=nt?1:3+R()*3}
   else if(Math.hypot(fk.tx-fk.x,fk.ty-fk.y)<2.5)flockAim(fk,8,22)}
  else if(fk.st==='flee'&&fk.t<=0){fk.st='fly';fk.t=10+R()*14;flockAim(fk,10,24)}
  else if(fk.st==='land'){
   if(fk.b.every(b=>b.gr)){fk.st='ground';fk.t=10+R()*20}
   else if(birdThreat(fk.tx,fk.ty)||(fk.t<=0&&!nd)){fk.st='fly';fk.t=nd?1+R():5+R()*6;flockAim(fk,8,20)}
   else if(fk.t<=0)fk.t=4}
  else if(fk.st==='ground'&&fk.t<=0&&nd)fk.t=5+R()*10;
  else if(fk.st==='ground'&&fk.t<=0){fk.st='fly';fk.t=12+R()*16;flockAim(fk,10,24);for(const b of fk.b)b.dl=R()*1.2}
  /* the tallest treetop anywhere the flock wheels round, or just ahead of it: the flying birds keep above it */
  if((fk.ct=(fk.ct||0)-dt)<=0){fk.ct=.4;const ax=fk.tx-fk.x,ay=fk.ty-fk.y,q=Math.hypot(ax,ay)||1;let c=canopyAt(fk.x,fk.y,4.2);for(const k of[3,6])c=Math.max(c,canopyAt(fk.x+ax/q*k,fk.y+ay/q*k,3.4));fk.cn=c}
  /* the ground under the flock, smoothed (as flyBase does for the big flyers): the highest ground round where the birds
     wheel and just ahead, risen to at most 100 px/s and let down at 25, so a flying bird crossing a cliff edge no longer
     jumps up (or drops) a whole level; on the ground they stand on the ground itself */
  {let m=gz(fk.x,fk.y);for(const r of[2,4,6])for(let a=0;a<8;a++){const x=fk.x+Math.cos(a*.7854)*r,y=fk.y+Math.sin(a*.7854)*r;if(x>1&&y>1&&x<N-1&&y<N-1)m=Math.max(m,gz(x,y))}
   {const ax=fk.tx-fk.x,ay=fk.ty-fk.y,q=Math.hypot(ax,ay)||1;for(const k of[3,6,9,12]){const x=fk.x+ax/q*k,y=fk.y+ay/q*k;if(x>1&&y>1&&x<N-1&&y<N-1)m=Math.max(m,gz(x,y))}}
   if(fk.gb==null||fk.st==='ground'){fk.gb=m;fk.gbv=0}else glide(fk,'gb',m,dt,1.8,60,22)/* eased (dg263) */}
  /* the flock's centre: where the birds wheel round when flying */
  const fsp=fk.st==='flee'?6.2:fk.st==='land'?3.2:3.4;
  if(fk.st!=='ground'){const ax=fk.tx-fk.x,ay=fk.ty-fk.y,q=Math.hypot(ax,ay);if(q>.05){const m=Math.min(q,fsp*dt);fk.x+=ax/q*m;fk.y+=ay/q*m}}
  else{let sx=0,sy=0;for(const b of fk.b){sx+=b.x;sy+=b.y}fk.x=sx/fk.b.length;fk.y=sy/fk.b.length}
  for(const b of fk.b){
   if(b.gr){
    if(fk.st==='ground'||fk.st==='land'){
     b.pk=Math.max(0,b.pk-dt);
     if(b.hop>0){b.hop-=dt;const u=1-Math.max(0,b.hop)/.28;b.x=b.hx+(b.lx-b.hx)*u;b.y=b.hy+(b.ly-b.hy)*u;b.z=Math.sin(Math.PI*u)*3;if(b.hop<=0)b.z=0}
     else if((b.hp-=dt)<=0){b.hp=.8+R()*3.5;
      if(R()<.55){for(let k=0;k<4;k++){const e=R()*TAU,q=.15+R()*.3,x=b.x+Math.cos(e)*q,y=b.y+Math.sin(e)*q;if(birdOk(x,y)&&Math.hypot(x-fk.x,y-fk.y)<1.6){b.hx=b.x;b.hy=b.y;b.lx=x;b.ly=y;b.hop=.28;b.a=e;break}}}
      else if(R()<.7)b.pk=.5+R()*.6;else b.a+=(R()-.5)*2}
     continue}
    /* taking off: a short wait (scattered on a scare), then straight up */
    if((b.dl-=dt)>0)continue;b.gr=false;b.z=Math.max(b.z,1);b.fl=Math.max(b.fl,1.5);
    if(fk.st==='flee'){const e=Math.atan2(fk.fy,fk.fx)+(R()-.5)*1.6;b.vx=Math.cos(e)*3;b.vy=Math.sin(e)*3}}
   /* flying: wheel round the flock's centre (or drop to a landing spot), not too close to the next bird */
   let gx,gy,gzz,mx=fk.st==='flee'?7:4.6;
   if(fk.st==='land'){gx=b.lx;gy=b.ly;const q=Math.hypot(gx-b.x,gy-b.y);gzz=q<.5?0:Math.min(fk.alt,q*13);mx=Math.max(1.2,Math.min(4,q*2.2));
    if((q<.1&&b.z<2)||(q<.55&&b.z<2.5&&birdOk(b.x,b.y))){b.gr=true;b.z=0;if(q<.1){b.x=gx;b.y=gy}b.vx=b.vy=0;b.hp=.4+R()*2;b.pk=0;b.hop=0;continue}}
   else{b.o+=dt*b.ow*(fk.st==='flee'?.5:1.1);const rr=b.or*(fk.st==='flee'?.8:1)*(1+.25*Math.sin(b.o*.7+b.ph));gx=fk.x+Math.cos(b.o)*rr;gy=fk.y+Math.sin(b.o)*rr;gzz=fk.alt+b.dz+(fk.st==='flee'?14:0)}
   /* clear the treetops: the tallest crown under the bird or a little way ahead, checked a few times a second */
   if((b.ct=(b.ct||0)-dt)<=0){b.ct=.25+R()*.1;const sv0=Math.hypot(b.vx,b.vy)||1,ax=b.vx/sv0,ay=b.vy/sv0;let c=canopyAt(b.x,b.y,1.1);for(const k of[1.4,2.8,4.2])c=Math.max(c,canopyAt(b.x+ax*k,b.y+ay*k,1.1));b.cn=c}
   if(!(fk.st==='land'&&Math.hypot(b.lx-b.x,b.ly-b.y)<1.2)){const c=Math.max(b.cn||0,fk.st==='land'?0:fk.cn||0);if(c>0)gzz=Math.max(gzz,c+12)}
   let vx=(gx-b.x)*2,vy=(gy-b.y)*2;
   {const sw=fk.st==='land'?Math.min(1,b.z/10):1;if(sw>0)for(const c of fk.b){if(c===b||c.gr)continue;const ex=b.x-c.x,ey=b.y-c.y,e=Math.hypot(ex,ey);if(e<.9&&e>1e-4){vx+=ex/e*2.8*(1-e/.9)*sw;vy+=ey/e*2.8*(1-e/.9)*sw}}}
   /* well below the treetops round it (just taken off): rise steeply before heading off */
   if(gzz-b.z>14&&(b.cn>0||fk.cn>0)&&fk.st!=='land')mx=Math.min(mx,1.1);
   const v=Math.hypot(vx,vy);if(v>mx){vx*=mx/v;vy*=mx/v}const k=Math.min(1,dt*(fk.st==='flee'?4:2.6));b.vx+=(vx-b.vx)*k;b.vy+=(vy-b.vy)*k;b.x+=b.vx*dt;b.y+=b.vy*dt;
   const dz=gzz-b.z,cl=fk.st==='flee'?60:dz>6?60:fk.st==='land'?34:24;if(fk.st==='flee'||fk.st==='land'||b.z<3){b.z+=Math.max(-cl*dt,Math.min(cl*dt,dz));b.zv=0}else glide(b,'z',gzz,dt,2,cl,24);b.z=Math.max(0,b.z);
   /* each bird's own ground level, eased (dg263): from the ground under it toward the flock's level as it climbs, and back
      down to the ground as it lands, so taking off below a cliff no longer pops it up a level */
   {const g0=gz(b.x,b.y),tg=fk.st==='land'?g0:g0+((fk.gb??g0)-g0)*Math.min(1,b.z/12);if(b.gb==null){b.gb=g0;b.gbv=0}glide(b,'gb',tg,dt,fk.st==='land'?3:2,70,fk.st==='land'?80:30)}
   const sv=Math.hypot(b.vx,b.vy);if(sv>.25){const ta=Math.atan2(b.vy,b.vx);let da=((ta-b.a+PI)%TAU+TAU)%TAU-PI;b.a+=da*Math.min(1,dt*6)}
   /* flap when climbing, scared or slow; otherwise glide now and then */
   b.fl-=dt;if(dz>4||fk.st==='flee'||sv<1.2)b.fl=Math.max(b.fl,.3);else if(b.fl<-1.5&&R()<dt*.8)b.fl=.6+R()*1.2;
   b.wp+=dt*(fk.st==='flee'?4.6:3.2)}}
 if(flocks.some(fk=>nearPD(fk.x,fk.y)>DESP+4))flocks=flocks.filter(fk=>nearPD(fk.x,fk.y)<=DESP+4)}
function pickSwim(d){d.wt=3+R()*5;for(let t=0;t<10;t++){const a=R()*TAU,r=3+R()*9,tx=d.x+Math.cos(a)*r,ty=d.y+Math.sin(a)*r;if(swimLine(d,tx,ty)&&(t>6||d.isl||!seaCove(tx,ty)||seaCove(d.x,d.y))){d.tx=tx;d.ty=ty;return}}d.tx=d.x;d.ty=d.y}
function wake(d){const a=d.ang+PI+(R()-.5)*1.2,r=d.r*(.9+R()*.8);parts.push({x:d.x+Math.cos(a)*r,y:d.y+Math.sin(a)*r,z:0,vx:0,vy:0,vz:0,g:0,l:.45+R()*.4,col:R()<.5?'#e6fbff':'#9fdcea',s:R()<.3?2:1,pt:1})}
/* A clear destination can still sit beyond a bump in the shoreline.
   Check the first part of the turn too, and keep turning the same way
   while blocked so a head-on approach never oscillates in place. */
function swimHeading(d,want,look){
 for(const o of[0,.35,-.35,.7,-.7,1.1,-1.1,1.6,-1.6,2.3,-2.3,3]){
  const a=want+o*d.side,c=Math.cos(a),s=Math.sin(a);
  if(swimOkD(d,d.x+c*look,d.y+s*look)&&swimOkD(d,d.x+c*.35,d.y+s*.35))return a}
 d.wt=0;return d.ang+1.2*d.side}
function updSwim(d,dt){const s=d.sp;d.cd-=dt;d.hurt-=dt;d.scared-=dt;d.mad-=dt;d.bored=(d.bored||0)-dt;d.bite=Math.max(0,d.bite-dt);
 if(d.dying){d.dying+=dt;if(R()<dt*8)wake(d);if(d.dying>1.6){d.dead=true;anyDead=true}return}
 /* sea creatures only go after you when you're out on the raft; on land you're out of their world */
 const dx=P.x-d.x,dy=P.y-d.y,dist=Math.hypot(dx,dy)||.001,pl=P.alive&&state==='play'&&(P.riding||P.swim),rch=s.reach+d.r+P.r;let gx=0,gy=0,sp=0,tg=null;
 if(s.carn){const f=nearFire(d.x,d.y,3.8)||heldTorchNear(d.x,d.y,2.6);if(f){d.scared=1.5;d.fx=f.x;d.fy=f.y}}
 foodTick(d,dt,dx,dy,dist,pl);const G=d.goal,o=d.tgt;
 if(d.wind>0){if(d.wind>(d.wLast||0)+1e-4)biteCue(d,dist,1);d.wind-=dt;d.wLast=Math.max(0,d.wind);const q=d.wo,f=d.wf&&nearFish(d.wf,d.x,d.y);tg=q?Math.atan2(q.y-d.y,q.x-d.x):f?Math.atan2(f.y-d.y,f.x-d.x):Math.atan2(dy,dx);
  /* it strikes on the move, like the land hunters (Tavis: they stopped to attack; dg224): still swimming at what it's going for */
  if(d.k!=='leeds'){const T=q||f||(pl?P:null);if(T){gx=T.x;gy=T.y;sp=s.spd*.8}}
  if(d.wind<=0){d.bite=.35;burst(d.x+Math.cos(d.ang)*d.r*1.5,d.y+Math.sin(d.ang)*d.r*1.5,'#e6fbff',9,3,1.3);if(state==='play')nSndAt('ocean_dino_bite',d.x,d.y,16,.8);
   if(q){d.wo=null;if(live(q)&&near2(q,d)<s.reach+d.r+q.r+.5)bite(d,q)}else if(d.wf){gulp(d,d.wf);d.wf=null}else if(pl&&dist<rch+.6&&Math.abs(angD(Math.atan2(dy,dx),d.ang))<1.3)hitPlayer(d);d.cd=s.cool;if(d.k!=='leeds'&&!q&&!d.wf)d.pass=.6+R()*.5}}
 else if(d.scared>0){gx=d.x+(d.x-d.fx);gy=d.y+(d.y-d.fy);sp=s.wsp*1.6;d.st='wander'}
 else if(d.bite>0);
 else if(G==='flee'&&live(o)){gx=d.x+(d.x-o.x)*2;gy=d.y+(d.y-o.y)*2;sp=s.spd;d.st='flee'}
 /* fish: swim at the nearest one and lunge when the jaws can reach */
 else if(G==='fish'&&d.k==='leeds'&&o&&o.f.length)[gx,gy,sp]=leedsFeed(d,o,dt);
 else if(G==='fish'&&o&&o.f.length){const f=nearFish(o,d.x,d.y),q=Math.hypot(f.x-d.x,f.y-d.y);d.st='hunt';
  if(q<s.reach+d.r*.9&&d.cd<=0){d.wind=s.wind*.8;d.wf=o}gx=f.x;gy=f.y;sp=s.spd*(q<s.reach+d.r?.6:.85)}
 else if(G==='prey'&&live(o)){const q=near2(o,d);d.st='hunt';if(q<s.reach+d.r+o.r&&d.cd<=0&&Math.abs(angD(Math.atan2(o.y-d.y,o.x-d.x),d.ang))<1.1){d.wind=s.wind;d.wo=o}gx=o.x;gy=o.y;sp=s.spd*(q<s.reach+d.r+o.r?.8:1)}
 else if(G==='feed'&&o&&o.meat>.05&&!o.fade){const q=near2(o,d);d.st='feed';
  if(q>o.r+d.r*.6+.4){gx=o.x;gy=o.y;sp=s.wsp*1.3}
  else{tg=Math.atan2(o.y-d.y,o.x-d.x);if((d.ft-=dt)<=0){const h=HUN[d.k];d.ft=h.ft*(.8+R()*.4);d.bite=.35;o.meat-=h.m;d.hun=Math.max(0,d.hun-h.b);wake(d);o.jolt=.25;burst(o.x,o.y,'#b0262e',5,2,.8)}}}/* each mouthful jerks the body and clouds the water red */
 /* a fish trap: swim in close (as close as the water lets it) and snap it up, catch and all */
 else if(G==='trap'&&o&&TRAPS.includes(o)){const q=Math.hypot(o.x-d.x,o.y-d.y);d.st='hunt';tg=Math.atan2(o.y-d.y,o.x-d.x);
  if(q<s.reach+d.r+1.3){if(d.cd<=0){d.bite=.35;d.cd=s.cool;wreckTrap(d,o);setG(d,null);d.gu=10}}else{gx=o.x;gy=o.y;sp=s.spd*.7}}
 else{const want=PCHASE[d.k]&&(d.hun>HUNGRY||d.prov>0||dist<CLOSE+d.r),hunt=pl&&!WPEACE()&&d.bored<=0&&s.dmg>0&&(s.carn?want&&dist<s.aggro*WAW()*(d.st==='chase'?1.6:1):d.mad>0&&dist<12);
  if(hunt){if(d.st!=='chase'){d.st='chase';d.chT=0;if(d.k==='krono'&&!kronoSeen){kronoSeen=1;nSndAt('ocean_dino_bite',d.x,d.y,24,.6)}}
   /* it keeps swimming at you all through the strike (it starts the lunge a little before it's in reach, while you're in
      front of it), so a miss carries it on past and it sweeps round for another pass (dg224) */
   const lead=s.spd*s.wind*.5;gx=P.x;gy=P.y;sp=s.spd*(dist<rch+lead?.8:1);
   /* a pass: close by with you off to its side (inside the circle it can turn in), or just after a strike, it runs on
      straight out for a moment and then swings round wide for another go, rather than circling you tight */
   if(d.pass>0){d.pass-=dt;gx=d.x+Math.cos(d.ang)*6;gy=d.y+Math.sin(d.ang)*6;sp=s.spd}
   else if(dist<rch+1.5&&Math.abs(angD(Math.atan2(dy,dx),d.ang))>1.3)d.pass=.9+R()*.7;
   else if(dist<rch+lead){d.chT=0;if(d.cd<=0&&atSurf(d)&&!(d.nk>.3)&&Math.abs(angD(Math.atan2(dy,dx),d.ang))<1)d.wind=s.wind}/* an elasmosaurus strikes once its neck is up (dg215) *//* it bites you only once it has risen to the surface (dg210) */else if((d.chT+=dt)>7*WAW()){d.bored=8+R()*6;d.st='wander';d.wt=0}}
  else{d.st='wander';if(!seaLeave(d,dt)){d.wt-=dt;if(d.wt<=0)pickSwim(d)}gx=d.tx;gy=d.ty;const q=Math.hypot(gx-d.x,gy-d.y);
   /* (a kronosaurus or an elasmosaurus cruises on to the next spot rather than pulling up at each one) */
   if(q<d.r+1&&d.k!=='leeds'&&!d.lvP){pickSwim(d);gx=d.tx;gy=d.ty}if(Math.hypot(gx-d.x,gy-d.y)>.6)sp=s.wsp}}
 const ox=d.x,oy=d.y;
 if(sp&&d.k==='leeds'){/* the great fish (dg206): it only ever swims forward along the way it faces, turning toward where it wants to
    go (around anything in the way, looking a body length ahead) and slowing in a tight turn, so it sweeps round in an
    arc instead of sliding sideways or spinning on the spot like the smaller swimmers */
  const a0=swimHeading(d,seaSteer(d,Math.atan2(gy-d.y,gx-d.x),sp,dt),d.r+2);
  turn(d,a0,dt,s.tr);const df=Math.abs(((a0-d.ang)%TAU+TAU*1.5)%TAU-PI),v=sp*Math.max(.35,Math.cos(Math.min(df,1.35)));
  const nx=d.x+Math.cos(d.ang)*v*dt,ny=d.y+Math.sin(d.ang)*v*dt;if(swimOkD(d,nx,ny)){d.x=nx;d.y=ny}else{d.wt=0}
  sp=0;tg=null}
 /* a kronosaurus or an elasmosaurus (dg224; Tavis: they stopped and turned on the spot): like the great fish it swims
    forward along the way it faces, turning toward where it wants to go along an arc about its own size (never tighter
    than about 1.6 body radii at speed), easing off a little in a tight turn rather than stopping, and speeding up and
    slowing down gradually (d.cvel). Looking ahead (further the faster it goes), it bears off round anything in the way */
 if(d.k!=='leeds'&&(sp||tg!==null||d.cvel>.05)){const v0=d.cvel||0,Rt=d.r*1.6*(d.bsz||1),want=sp?Math.atan2(gy-d.y,gx-d.x):tg!==null?tg:d.ang,a0=swimHeading(d,sp&&!(d.wind>0)?seaSteer(d,want,v0,dt):want,d.r+1.2+v0*.5);
  const df=Math.abs(angD(a0,d.ang)),vt=sp*Math.max(.45,Math.cos(Math.min(df,1.3)));d.cvel=v0+Math.max(-2.2*dt,Math.min(1.6*dt,vt-v0));
  turn(d,a0,dt,Math.min(s.tr,Math.max(.55,(d.cvel+.3)/Rt)));
  const nx=d.x+Math.cos(d.ang)*d.cvel*dt,ny=d.y+Math.sin(d.ang)*d.cvel*dt;if(swimOkD(d,nx,ny)){d.x=nx;d.y=ny}else{d.wt=0;d.cvel*=.5}
  tg=null;sp=0}
 seaDepth(d,dt,dist,pl);
 const mvd=Math.hypot(d.x-ox,d.y-oy);d.mv=mvd>dt*.2;d.run=false;if(dt>0){d.vx=(d.x-ox)/dt;d.vy=(d.y-oy)/dt}
 if(d.mv){d.wp+=mvd/s.cyc;if(R()<dt*7&&!(d.dep>.12))wake(d)}else d.it+=dt;
 if(tg!==null)turn(d,tg,dt,s.tr)}
/* ---------- pterodactyls: soar in circles, dive at you (or a compy) in daylight, circle down over a kill ---------- */
/* tree crowns, for things that fly: the crown height (in flight-altitude units) of the tallest tree or palm within r tiles */
/* wind on a tree: a lean downwind, swaying with the gusts; palms bend further */
function windL(p,palm){if(WX.wind<.05)return null;const g=.5+.5*Math.sin(now*1.8+p.x*.37+p.y*.23)*Math.sin(now*.7+p.x*.11),a=WX.wind*(.03+.06*g*(.4+.6*WX.gust))*(palm?1.6:1);return[Math.cos(WX.wd)*a,Math.sin(WX.wd)*a]}
const LEANW=(p,h,palm)=>{const w=state==='title'?null:windL(p,palm);if(!(p.lx||p.ly||w))return null;return[(p.lx||0)+(w?w[0]:0),(p.ly||0)+(w?w[1]:0),h]};
/* each tree and palm faces its own way: a full turn spread by a hash of where it stands (no saved data, no random draws);
   dead snags keep the turn they always had */
const treeA=p=>p.ts==='dead'?p.ph*2.7:p.ta??(p.ta=hsh3(Math.floor(p.x*71),Math.floor(p.y*83),13)*TAU);
const treeS=p=>p.sz??(p.sz=.72+.56*(hsh3(Math.floor(p.x*97),Math.floor(p.y*89),7)+hsh3(Math.floor(p.y*61),Math.floor(p.x*53),11))/2);
function crownH(p){if(p.chH==null){const st=p.k==='palm'?MD.palm:mset(p.ts||'tree'),md=st&&st[p.v%st.length];p.chH=(md&&md.h?md.h/HU:40)*treeS(p)}return p.chH}
function canopyAt(x,y,r,noLife){let h=0;for(let j=Math.floor(y-r-1);j<=Math.floor(y+r+1);j++)for(let i=Math.floor(x-r-1);i<=Math.floor(x+r+1);i++){if(i<0||j<0||i>=N||j>=N)continue;const L=pg[j*N+i];
 if(L)for(const p of L)if((p.k==='tree'||p.k==='palm')&&p.hp>0&&Math.hypot(p.x-x,p.y-y)<r)h=Math.max(h,crownH(p))}
 /* the Tree of Life's crown (31) reaches over 4 tiles out from its trunk */
 if(!noLife&&LIFEP&&Math.abs(LIFEP.x-x)<r+4.6&&Math.abs(LIFEP.y-y)<r+4.6&&Math.hypot(LIFEP.x-x,LIFEP.y-y)<r+4.4)h=Math.max(h,(MD.lmlife?MD.lmlife.h:226)/HU);return h}
const underTrees=(x,y)=>canopyAt(x,y,1.3)>0;
function updFly(d,dt){const s=d.sp;d.cd-=dt;d.hurt-=dt;d.flap-=dt;d.bite=Math.max(0,(d.bite||0)-dt);if(d.carry>0)d.carry-=dt;
 if(d.dying){d.dying+=dt;d.alt=Math.max(0,d.alt-dt*(20+d.dying*70));if(!d.down){d.x+=Math.cos(d.ang)*dt*1.5;d.y+=Math.sin(d.ang)*dt*1.5}
  if(d.alt<=0&&!d.down){d.down=1;if(land(d.x,d.y)){puff(d.x,d.y,'dust');drops.push({drop:1,x:d.x,y:d.y,b:R()*7})}else{burst(d.x,d.y,'#e6fbff',8,2,1.2);const sp=shoreSpot(d.x,d.y);if(sp)drops.push({drop:1,x:sp[0],y:sp[1],b:R()*7})}}
  if(d.dying>2.4){d.dead=true;anyDead=true}return}
 const pl=P.alive&&state==='play',pd=Math.hypot(P.x-d.x,P.y-d.y)||.001;foodTick(d,dt,P.x-d.x,P.y-d.y,pd,pl);
 const T=live(d.prey)?d.prey:P,pr=T!==P,dx=T.x-d.x,dy=T.y-d.y,dist=Math.hypot(dx,dy)||.001;let tx,ty,talt=d.cruise,sp=s.wsp,tr=s.tr;
 /* on the ground at a carcass: peck, and take off if anything big (or the player) comes close */
 if(d.st==='eat'){const c=d.cc;
  if(!c||c.fade||c.meat<=.05||d.hun<.03||(pl&&pd<3.5)||bigNear(d,2.6)){d.st='climb';d.flap=2;d.cd=15+R()*10;d.cc=null;d.la=null}
  else{turn(d,Math.atan2(c.y-d.y,c.x-d.x),dt,3);if((d.ft-=dt)<=0){const h=HUN.ptero;d.ft=h.ft*(.8+R()*.4);d.bite=.3;c.meat-=h.m;d.hun=Math.max(0,d.hun-h.b)}d.mv=false;d.it+=dt;return}}
 /* roosting: at night until dawn, by day for a while; up and away if you or a big hunter come close (at night it
    then finds somewhere else to settle) */
 if(d.st==='roost'){d.alt=0;d.mv=false;d.it+=dt;const nt=dark()>NIGHT_OFF;
  if(d.rN&&!nt){d.rN=0;d.rT=2+R()*20}
  if((pl&&pd<(P.run?6:4.2))||bigNear(d,2.6)||d.hurt>0||inCamp(d.x,d.y)||(!d.rN&&(d.rT-=dt)<=0)){d.st='climb';d.flap=2;d.px=null;d.ra=null;d.pt=nt?2:30+R()*40;d.wt=0}
  else{if(R()<dt*.12)d.ra=d.ang+(R()-.5)*2;if(d.ra!=null)turn(d,d.ra,dt,1.5);return}}
 if((d.st==='soar'||(d.st==='climb'&&d.alt>20))&&!(d.carry>0)){const nt=flyNight();if(nt&&(d.pt??9)>4)d.pt=R()*4;
  if((d.pt=(d.pt??25+R()*40)-dt)<=0){d.pt=nt?3:35+R()*45;const q=pickPerch(d,nt?45:28,.6)||(nt?roostGround(d,25,(x,y)=>canStand(x,y,.4)&&canopyAt(x,y,1.2)<=0):null);
   if(q){d.st='perchgo';d.px=q[0];d.py=q[1];d.rN=nt?1:0}}}
 if(d.st==='perchgo'){const q=Math.hypot(d.px-d.x,d.py-d.y);
  if((pl&&Math.hypot(P.x-d.px,P.y-d.py)<5)||bigNear({x:d.px,y:d.py},2.6)||inCamp(d.px,d.py)){d.st='climb';d.px=null;d.pt=2;d.flap=2}
  else{tx=d.px;ty=d.py;talt=Math.min(d.cruise,q*6);sp=Math.max(1.2,Math.min(s.wsp,q*1.6));if(q<5)d.flap=Math.max(d.flap,.2);
   if(q<.6&&d.alt<3){d.st='roost';d.alt=0;d.x=d.px;d.y=d.py;d.mv=false;d.rT=d.rN?0:12+R()*25;d.ra=null;return}}}
 if(d.st==='perchgo'){}
 else if(d.st==='dive'){sp=s.spd;tr=4.4;tx=T.x;ty=T.y;talt=dist>1.4?Math.max(7,d.cruise*Math.min(1,(dist-1)/6)):9;d.dt=(d.dt||0)+dt;
  if((pr?underTrees(T.x,T.y)||nearFire(T.x,T.y,3.2)||petSafe(T):!pl||nearFire(P.x,P.y,3.2)||underTrees(P.x,P.y))||dist>14||(d.prey&&!pr)||d.dt>9){if(!pr){pteroLeave(d);d.cd=Math.max(d.cd,40+R()*30)}d.st='climb';d.prey=null}
  else if(dist<(pr?.6:.42)&&d.alt<17){if(pr)snatch(d,T);else{hitPlayer(d);pteroLeave(d)}d.st='climb';d.prey=null;d.cd=pr?35+R()*30:80+R()*60;d.flap=2}
  else if(dist<2.4&&d.alt<12&&Math.cos(d.ang)*dx+Math.sin(d.ang)*dy<0){d.st='climb';if(!pr)pteroLeave(d);d.prey=null;d.cd=pr?18+R()*15:45+R()*30;d.flap=2}}
 else if(d.st==='climb'){sp=s.spd*.85;tx=d.x+Math.cos(d.ang)*5;ty=d.y+Math.sin(d.ang)*5;d.flap=Math.max(d.flap,.3);if(d.alt>d.cruise-8)d.st='soar'}
 else if(d.st==='circ'||d.st==='land'){const c=d.cc;
  if(!c||c.fade||c.meat<=.05){d.st='climb';d.cc=null;tx=d.x+Math.cos(d.ang)*5;ty=d.y+Math.sin(d.ang)*5}
  else{/* circling lower and tighter over the kill; down to it once nothing big is guarding it */
   const busy=bigNear(c,3.2)||(pl&&near2(c,P)<5);d.ca+=dt*d.cw*1.3;d.cx+=(c.x-d.cx)*Math.min(1,dt*.5);d.cy+=(c.y-d.cy)*Math.min(1,dt*.5);
   d.crr=Math.max(2.4,(d.crr||d.cr)-dt*.25);tx=d.cx+Math.cos(d.ca)*d.crr;ty=d.cy+Math.sin(d.ca)*d.crr;talt=26;
   if(d.st==='circ'&&!busy&&d.hun>.2&&canopyAt(c.x,c.y,2)<=0&&Math.hypot(d.cx-c.x,d.cy-c.y)<1.5)d.st='land';
   if(d.st==='land'){if(busy)d.st='circ';else{const a=d.la??(d.la=R()*TAU),lx=c.x+Math.cos(a)*(c.r+.45),ly=c.y+Math.sin(a)*(c.r+.45),q=Math.hypot(lx-d.x,ly-d.y);
    tx=lx;ty=ly;talt=Math.min(d.cruise,q*6);sp=Math.max(1.2,Math.min(s.wsp,q*1.6));d.flap=Math.max(d.flap,.2);
    if(q<.6&&d.alt<3){d.st='eat';d.alt=0;d.x=lx;d.y=ly;d.ft=.6;d.mv=false;return}}}}}
 else{d.ca+=dt*d.cw;
  /* soaring: wander their own patch of sky (not round the player), and move the circle on if it ends up overhead */
  const over=Math.hypot(d.cx-P.x,d.cy-P.y)<9;
  if((d.wt-=dt)<=0||(over&&!d.away)){d.wt=10+R()*12;d.away=over?1:0;let a=R()*TAU,L=8+R()*16;
   if(over){a=Math.atan2(d.cy-P.y,d.cx-P.x)+(R()-.5)*1.2;L=14+R()*10}
   d.wx=Math.max(4,Math.min(N-4,d.cx+Math.cos(a)*L));d.wy=Math.max(4,Math.min(N-4,d.cy+Math.sin(a)*L))}
  if(!over)d.away=0;
  d.cx+=(d.wx-d.cx)*Math.min(1,dt*.12);d.cy+=(d.wy-d.cy)*Math.min(1,dt*.12);tx=d.cx+Math.cos(d.ca)*d.cr;ty=d.cy+Math.sin(d.ca)*d.cr;
  if(d.flap<=0&&R()<dt*.25)d.flap=1+R();
  if(pl&&!WPEACE()&&d.cd<=0&&pd<11*WAW()&&(d.hun>.55||d.prov>0)&&dark()<.45&&!nearFire(P.x,P.y,3.5)&&!underTrees(P.x,P.y)&&!dinos.some(o=>o.sp.fly&&o.st==='dive')&&R()<dt*.02){d.st='dive';d.dt=0;d.prey=null;vox(d,'T',30)}}
 /* keep over the treetops: look along the heading and clear the tallest crown ahead (climbing harder when far below it) */
 {const ca=Math.cos(d.ang),sa=Math.sin(d.ang),ld=d.st==='land'||(d.st==='perchgo'&&Math.hypot(d.px-d.x,d.py-d.y)<7);let c=canopyAt(d.x,d.y,ld?.9:1.4);if(!ld)for(const k of[1.5,3,4.5,6,7.5])c=Math.max(c,canopyAt(d.x+ca*k,d.y+sa*k,1.4));if(c>0)talt=Math.max(talt,c+15)}
 /* (and round the volcano: 38) */const sky=d.st==='soar'||d.st==='climb'||d.st==='perchgo';let ta=Math.atan2(ty-d.y,tx-d.x);if(sky&&VOLC&&Math.abs(d.x-VOLC.x)<24&&Math.abs(d.y-VOLC.y)<24){const b=skyRound(d,ta,sp);if(b!==ta){ta=b;tr=Math.max(tr,2.2)}}
 turn(d,ta,dt,tr);
 d.x=Math.max(1,Math.min(N-1,d.x+Math.cos(d.ang)*sp*dt));d.y=Math.max(1,Math.min(N-1,d.y+Math.sin(d.ang)*sp*dt));if(sky&&VOLC&&Math.hypot(d.x-VOLC.x,d.y-VOLC.y)<14)skyOut(d,dt);
 /* cruising, the height eases up and down (dg263); diving, landing and the rest keep their steady rates */
 if(d.alt>4&&(d.st==='soar'||d.st==='circ'||d.st==='climb'||d.st==='wander'))glide(d,'alt',talt,dt,1.5,talt>d.alt+12?48:30,34);
 else{d.alt+=Math.max(-dt*(d.st==='dive'||d.st==='land'?62:34),Math.min(dt*(talt>d.alt+12?48:22),talt-d.alt));d.altv=0}d.alt=Math.max(0,d.alt);flyBase(d,dt);if(d.flap>0||d.st==='climb')d.wp+=dt*2.6;d.mv=true;d.it+=dt}
function damageDino(d,dmg,fx,fy,byP,by){if(d.dead||d.dying)return;if(by){d.hitBy=by;d.hitT=now}if(d.k==='leeds'){d.scared=6;d.fx=fx;d.fy=fy}/* your own weapons hurt your pets, as they would any animal (never a friend's); nothing else of yours does (byP: a blow by P) */if(d.tame&&(byP?d.own&&d.own!==pidOf(P)||ridden(d):!by||d.own&&(paraHome(d)||ridden(d))))return;if(d.tame&&wingd(d)){d.qg='go';d.hurt=.12;return}/* (it's off, unharmed) */if(byP)muHit(d);if(d.tru)d.tru=0;/* (a calf you were winning over: that's that) */d.hp-=dmg;d.hurt=.12;if(d.hp>0)voxCd(d,'H',.9,30);const ax=d.x-fx,ay=d.y-fy,q=Math.hypot(ax,ay)||1;nudge(d,ax/q*d.sp.kb,ay/q*d.sp.kb);
 /* a hit flinch for every creature: it rocks away from the blow, head snapping back most, for about a quarter
    second (drawn in 15). Harder for a hit that's big next to its health; the biggest animals barely move for a small
    one. Your own heavy hits also freeze the action for a moment (HITSTOP) so they land */
 {const fk=Math.min(1,Math.max(.3,dmg/(d.sp.hp*.2)))*Math.min(1,.75/Math.max(.3,d.r));d.fl={e:0,k:fk,x:ax/q,y:ay/q};if(byP&&(fk>=.6||d.hp<=0))HITSTOP=Math.max(HITSTOP,d.hp<=0?.07:.045)}
 const hz=d.sp.fly?d.alt+4:d.sp.hz;burst(d.x,d.y,'#fff3c8',5,hz*.7,1,1);burst(d.x,d.y,'#c8303a',3,hz*.6,1,1);if(!by)ftext(d.x,d.y,'-'+dmg,'#ffffff',hz+6);
 /* a hurt baby: its mother goes for whoever did it (a parasaurolophus mother calls the herd away instead) */
 if(d.baby&&live(d.mom)&&d.mom.k!=='para'){const m=d.mom;if(by&&!byP)setG(m,'fight',by,8);else if(byP){m.mad=10;m.calm=0;if(m.k==='stego')m.prov=12}}
 /* a herd turns on whatever hurt one of them: another creature, or you */
 if(d.k==='stego'){d.mad=0;d.prov=12}
 else if(d.k==='pachy'&&!by){d.mad=0;d.tcd=0;d.goal=null;d.ram={st:'warn',t:.35,tg:P}}
 else if(d.k==='para'){d.callCd=0;paraAlarm(d,by||null);for(const o of dinos)if(o.k==='para'&&live(o)&&near2(o,d)<16)setG(o,'flee',by||null,5+R()*2)}
 else if(d.k==='aurochs'){const b=d.bull?d:dinos.find(o=>o.k==='aurochs'&&o.bull&&o.g===d.g&&live(o)&&near2(o,d)<16);
  if(by){if(b){b.bw=null;setG(b,'fight',by,7)}for(const o of dinos)if(o.g===d.g&&live(o)&&!o.bull)setG(o,'flee',by,4+R()*2)}
  else{if(b&&!b.dying){const ax=P.x-b.x,ay=P.y-b.y,q=Math.hypot(ax,ay)||1;b.goal=null;b.bcd=0;b.bw={st:'charge',t:0,ang:1,sn:9,pw:9,out:0,dx:ax/q,dy:ay/q};(vox(b,'R',40)<0&&sfxAt('low',b.x,b.y,40))}
   for(const o of dinos)if(o.g===d.g&&live(o)&&!o.bull)setG(o,'flee',null,4+R()*2)}}
 else if(!d.sp.carn){if(by){for(const o of dinos)if(o.g===d.g&&live(o)&&near2(o,d)<12)setG(o,'fight',by,7)}else for(const o of dinos)if(o.g===d.g)o.mad=7}
 else if(by)defend(d,by);
 if(byP){d.prov=12;if(d.goal&&d.goal!=='flee')setG(d,null);
  if(d.k==='compy'){for(const o of dinos)if(o.k==='compy'&&o.g===d.g&&live(o))setG(o,'flee',null,3)}else if(d.sp.carn){if(d.sp.fly||d.sp.aq||seesLvl(d,P))d.st=d.sp.fly?'climb':'chase';else setG(d,'flee',null,4)/* hit from another cliff level: it can't get at you, so it runs */}}
 if(d.hp<=0){if(byP&&!d.tame&&typeof featKill==='function')featKill(d);if(byP&&!d.tame)jrKill(d);apexDied(d);d.dying=.001;d.wind=0;vox(d,'D',45);if(d.tame){ownTell(d,`${d.nm} has died`);if(d.sad){d.sad=0;d.mdk=null;drops.push({drop:1,k:'saddle',x:d.x+.4,y:d.y+.3,b:0})}logEv('tame '+d.k+' died: '+d.nm)}if(d.sp.fly||d.k==='quetz'){if(byP)P.kills++;return}burst(d.x,d.y,d.sp.aq?'#e6fbff':'#c8303a',10,d.sp.hz*.5);for(let i=0;i<5;i++)d.sp.aq?wake(d):puff(d.x+(R()-.5)*d.r*2,d.y+(R()-.5)*d.r*2,'dust');
  /* killed by another creature: the body stays as a carcass; the killer (and its pack) eat, the rest of a herd scatters */
  if(by&&!byP){const c=mkCarc(d,by);if(d.sp.aq)d.flt=1;
   for(const o of dinos){if(!live(o)||o===d)continue;const q=near2(o,d);
    if((o===by||(o.k===by.k&&o.g===by.g&&q<10))&&HUN[o.k])setG(o,'feed',c,0);
    else if(o.g===d.g&&!o.sp.carn&&q<14){setG(o,'flee',by,6);o.mad=0}}}
  /* killed by you: the body stays as a carcass too, to skin, butcher and strip; the rest of its herd scatters. A sea
     creature's body floats where it died (dg204), to be worked from the raft: a kronosaurus or elasmosaurus gives meat
     and leather, a Leedsichthys raw fish (it's a fish: no hide); their bones sink, so there are none to take */
  else if(!d.sp.aq){mkCarc(d,null);for(const o of dinos)if(live(o)&&o!==d&&o.g===d.g&&!o.sp.carn&&near2(o,d)<14){setG(o,'flee',null,6);o.mad=0}}
  else{const c=mkCarc(d,null);c.meat=c.max=d.sp.meat;c.bone=0;c.pk=1;d.flt=1;if(d.k==='leeds')c.hide=0}
  if(byP)P.kills++;
  /* a dead T-rex or spinosaurus (killed by you or anything else) stays gone for 3 to 6 days: your reward */
  if((d.k==='rex'||d.k==='spino')&&!d.isl)BACK[d.k]=gameDays()+3+R()*3;
  if(d.k==='rex'){toast('T-rex down');shake=.5}else if(d.k==='spino'&&byP)toast('Spinosaurus down')}}

/* armour cuts creature damage only: leather by a quarter, bone by half */
const ARMK=[1,.75,.5,.35],HELMK=[1,.85,.75];
const helmetFactor=tier=>HELMK[tier>1?2:tier?1:0];
/* armour wears a point with every creature hit it takes: leather lasts 40 hits, bone 80, then it breaks and
   comes off. A warning when it's nearly worn through */
/* each creature hit wears a point off the armour you have on and off the skull helmet (their DUR is in hits) */
function armWear(){P.dur=P.dur||{};for(const sl of['body','head']){const id=P.worn&&P.worn[sl];if(!id||id==='hcap')continue;P.dur[id]=durOf(id)-1;
 if(P.dur[id]===8)toast(`Your ${NAMES[id].toLowerCase()} is badly worn`);
 if(P.dur[id]<=0){delete P.dur[id];P.worn[sl]=null;wornSync();toast(NAMES[id]+' broke');nSnd('tool_weapon_break',.6);burst(P.x,P.y,'#7a4a22',10,6)}}}
function hitPlayer(d){if(WPEACE()||P.fly)return;/* (out of reach up there: 38) *//* World settings, Peaceful: nothing hurts you */if(P.remote){if(NET.role==='host')netHit(P,d);return}/* a co-op friend: their own game plays the bite */if(P.iv>0||!P.alive||lvlGap(d,P))return;if(P.mnt){rideHit(d);return}if(P.climb&&!d.sp.fly&&P.climb.h-P.climb.v.h0>14)return;if(P.perch&&!d.sp.fly)return;/* up a vine, out of reach of anything on the ground */muHit(d);try{logInc(`hit by ${d.k}#${d.lid||(d.lid=++LOGR.n)}`,pbW,pbH)}catch(e){}loseHealth(d.sp.dmg*(d.apex?1.7:1)*DIFK[WSET.dmg]*ARMK[P.armor|0]*helmetFactor(P.helm));/* the skull helmet takes a further 15% off */armWear();P.iv=.3;P.hurt=.3;if(!(now-(d.bSndT??-9)<1.5)){voxCd(d,'T',1,20);if(d.sp.carn)biteSnd(d.r>.7?'big':'small',P.x,P.y,10,1.1)}flash=1;rumble(d.k==='rex'||d.k==='spino'||d.k==='krono'||d.k==='bronto'?.9:.5,.6,d.k==='rex'?320:180);shake=Math.max(shake,d.k==='rex'?.6:.25);pHurtSnd();burst(P.x,P.y,'#e03a3a',8,14,1,1);
 const ax=P.x-d.x,ay=P.y-d.y,q=Math.hypot(ax,ay)||1;move(P,ax/q*.45,ay/q*.45);if(P.hp<=0)die(CAUSE[d.k])}
function hurtP(a,cause){if(P.remote){if(NET.role==='host')netHurt(P,a,cause);return}/* a co-op friend's health is theirs to keep (bites reach them through hitPlayer) */loseHealth(a);P.sit=null;if(P.hp<=0){P.cause=cause;die(CAUSE[cause])}}
function die(cause){if(!P.alive)return;P.climb=null;P.perch=null;P.mnt=0;P.hop=0;if(P.fly)flySafe();try{logInc('died: '+cause,pbW,pbH)}catch(e){}endPlace();if(P.slp>0){P.slp=0;fadeTo(0,0)}P.hp=0;P.alive=false;P.dying=.001;state='dead';rumble(1,.8,600);$('toast').classList.remove('on');nSnd(lookK('death'),.7);let best=1;
 try{best=Math.max(dayN,+localStorage.getItem('dinoIsleBest')||0);localStorage.setItem('dinoIsleBest',best)}catch(e){best=dayN}
 const perma=DEATH==='perma',ag=$('again');if(perma)SAVES.dropWorld(PID);
 $('dTitle').textContent=perma?'This world has ended.':`You made it to day ${dayN}.`;$('dCause').textContent=cause;
 ag.textContent=DEATH==='things'?'Go back for your things':SAVES.lastOf(WSEED)!=null?'Load last save':'Try Again';
 ag.style.display=$('dLoad').style.display=perma?'none':'';ag.toggleAttribute('data-def',!perma);ag.classList.toggle('sel',!perma);
 $('dNew').toggleAttribute('data-def',perma);$('dNew').classList.toggle('sel',perma);
 setTimeout(()=>show('dead'),1300)}

/* ----