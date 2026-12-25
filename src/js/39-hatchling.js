/* ---------- raising your quetzalcoatlus ----------
   One egg, in one nest of the Screaming Rocks (23 lmrook: p.qe it's there, p.qeD the day it was last taken; back QEGG_T days
   later). Each player can have one quetzalcoatlus, ever, eggs counted. Hatched in a nest box, it's a pet like the others while
   it's young (09: follows, waits, has a home, stays on its island, can be lost), with its own way of getting about, by age:
   1 hatchling: hops after you, and trips now and then; 2 flapper: stops to beat its wings; 3 fledgling: runs, flaps and
   glides a little way, landing clumsily. A day of each, and it's ready: with you by it, in the open, on a clear day, it takes off,
   circles over you and comes down again, and from then on it's the grown one that comes to the flute (38).
   d.ya is what it's up to besides walking (1 flapping, 2 tripped, 3 gliding, 4 running to take off, 5 stumbling as it lands), d.yt
   for how long, d.yT how long that lasts, d.yd which way, d.yn how long till it thinks of something, d.ff on its first flight */
const QEGG_T=4,wingd=d=>d.k==='quetz'&&!d.baby,young=d=>d.k==='quetz'&&!!d.baby&&!!d.tame;
const qyStage=d=>d.age<1/3?1:d.age<2/3?2:3,QYN=['','Hatchling','Flapper','Fledgling'];
/* how many of a kind you can keep (on each land; the quetzalcoatlus, anywhere) */
const petMax=k=>k==='quetz'?1:PET_MAX;
/* player pid's: living in the wild, in the world, or an egg that's warming */
function qzCount(pid=NPID){let n=0;for(const d of dinos)if(d.tame&&d.k==='quetz'&&live(d)&&d.own===pid)n++;if(!n){const p=pid===NPID?P:(PL||[]).find(p=>pidOf(p)===pid);if(p&&!p.remote===(pid===NPID)&&p.qzn)n=1}
 for(const b of NBOXES)if(b.k==='nbox'&&b.inc&&boxKind(b)==='quetz'&&b.own===pid)n+=b.inc;return n}
/* what its size and age make of it: on foot, nobody's hunter, its stride long enough for hops */
const qyBig=a=>.25+.75*a;
function qySet(d){d.mdk=d.age<.33?'quetz_b':d.age<.67?'quetz_y':'quetz_f';Object.assign(d.sp,{fly:0,carn:0,dmg:0,tr:7,wsp:1.3,spd:3.7+.8*d.age,cyc:Math.max(.8,1.3*d.bsz),rcyc:Math.max(1.05,1.6*d.bsz)})}
/* your own game, each frame: hatching one teaches you the flute; once it has flown it's yours for good (P.qzn), with or without a saddle (P.qzs) */
function qyMine(){const d=P&&!P.remote?bigOf(NPID,'quetz'):null;if(!d)return;P.qzh=1;if(!d.baby){if(!P.qzn)P.qzn=d.nm;P.qzs=d.sad?1:0}}
/* is there a clear, level way of L tiles from it along a? */
function qyClear(d,a,L){const r=Math.max(.3,d.r*.8),c=Math.cos(a),s=Math.sin(a),h=gz(d.x,d.y);for(let q=.5;q<=L;q+=.5){const x=d.x+c*q,y=d.y+s*q;if(!land(x,y)||!canStand(x,y,r)||Math.abs(gz(x,y)-h)>7||nearFire(x,y,1.2)||eruLavaAt(x,y))return false}return clearLine(d.x,d.y,d.x+c*L,d.y+s*L,r,false)}
const eruLavaAt=(x,y)=>typeof eruLava==='function'&&!!eruLava(x,y,.5);
/* somewhere to run: the clearest of a few headings, near the way it's facing first, that would leave it within 6.5 tiles of c
   (you, or its home), and never straight at whoever it's with; or null */
function qyWay(d,L,c){for(let i=0;i<14;i++){const a=d.ang+(i%2?1:-1)*Math.ceil(i/2)*TAU/14;if(c&&Math.hypot(d.x+Math.cos(a)*L-c.x,d.y+Math.sin(a)*L-c.y)>6.5||P.alive&&near2(d,P)<L+1&&Math.abs(angD(Math.atan2(P.y-d.y,P.x-d.x),a))<.9)continue;if(qyClear(d,a,L))return a}return null}
const qyDo=(d,a,T,dir)=>{d.ya=a;d.yt=0;d.yT=T;if(dir!=null)d.yd=dir};
/* somewhere near its owner with the room for it, when it's boxed in where it is (by its nest box, a fence, trees) */
function qySpot(d,o){for(const q of[2.5,4,5.5,7])for(let i=0;i<12;i++){const a=i*TAU/12+q,x=o.x+Math.cos(a)*q,y=o.y+Math.sin(a)*q,e={x,y,r:d.r,ang:a};if(sameLand(o,e)&&!qzNo(x,y,true)&&canStand(x,y,d.r)&&Math.abs(cliffH(x,y)-cliffH(d.x,d.y))<4&&!wallOff({x:d.x,y:d.y},{x,y})&&qyWay(e,3)!==null)return e}return null}
/* what keeps it from its first flight, or null: said in its panel */
function qyNo(d){const o=ownerP(d);if(d.age<1)return'young';if(!o||!o.alive||near2(o,d)>9||!sameLand(o,d))return'It wants you beside it';if(dark()>.4)return'It waits for daylight';if(WX.storm>.5)return'It waits for the storm to pass';if(huntersBy(d.x,d.y,9))return'There is a hunter about';
 return qzNo(d.x,d.y,true)||(qyWay(d,3)===null?'It needs more room to run':null)}
/* each step, in place of the plain pet's: paraMove tells it where to go, and between times it practises */
function qyMove(d,dt,pl,dist,dx,dy){const s=qyStage(d);if(s!==d.ys){if(d.ys&&s>d.ys)ownTell(d,`${d.nm} ${s===2?'is beating its wings':'is trying to fly'}!`);d.ys=s}
 const m=paraMove(d,dt,pl,dist,dx,dy),scare=d.wrO&&live(d.wrO)||d.bolt>0||d.scared>0||d.dz>0||d.hurt>0;
 if(d.ya){d.yt+=dt;const u=d.yt,c=Math.cos(d.yd??d.ang),n=Math.sin(d.yd??d.ang),end=u>=d.yT;
  if(scare&&(d.ya===1||d.ya===4))d.ya=0;
  else if(d.ya===1){if(end)d.ya=0;else return[0,0,0,dist<7&&pl?Math.atan2(dy,dx):null]}
  else if(d.ya===2){if(end)d.ya=0;else return[Math.cos(d.ang),Math.sin(d.ang),u<.3?2.2*(1-u/.3):0,d.ang]}
  else if(d.ya===4){if(end){if(d.yr===2){qyUp(d);return[0,0,0,d.ang]}qyDo(d,3,1+R()*.4);puff(d.x,d.y,'dust')}else if(!qyClear(d,d.yd,.9)){d.ya=0;if(d.yr===2)d.yr=1}else return[c,n,s===3?Math.min(4.4,1.8+u*3.4):2,null]}
  else if(d.ya===3){if(end||!qyClear(d,d.yd,.7)||d.mode==='follow'&&dist>8&&c*dx+n*dy<0){puff(d.x,d.y,'dust');if(R()<.55)qyDo(d,5,.7);else d.ya=0}else return[c,n,4.3,null]}
  else if(d.ya===5){if(end)d.ya=0;else return[c,n,2.6*Math.max(0,1-u/.4),null]}}
 if(d.age>=1&&!d.ya&&(d.yq=(d.yq||0)-dt)<=0){d.yq=1.5;if(!d.yr){d.yr=1;ownTell(d,`${d.nm} is ready to fly! Take it out in the open by day`)}
  const no=state==='play'?qyNo(d):'';if(no&&!d.yg&&(no.includes('room')||no.includes('sky'))){const g=qySpot(d,ownerP(d));if(g){d.yg={x:g.x,y:g.y,t:9};d.yn=9}}
  if(no===null){d.yg=null;const a=qyWay(d,5)??qyWay(d,3);d.yr=2;qyDo(d,4,1.5,a);ownTell(d,`${d.nm} is taking off!`);voxCd(d,'C',2,40);return[Math.cos(a),Math.sin(a),2,null]}}
 if(d.yg){const g=d.yg,q=Math.hypot(g.x-d.x,g.y-d.y);if(scare||q<.5||(g.t-=dt)<=0||!pl||dist>14)d.yg=null;else{const w=routeTo(d,g.x,g.y);return[w[0],w[1],2.2,null]}}
 if(scare){d.yn=Math.max(d.yn||0,4);return m}
 if((d.yn=(d.yn??3+R()*4)-dt)>0)return m;const go=m[2]>.8;d.yn=(s===1?9:6)+R()*(s===1?12:7);
 if(s===1){if(go&&m[2]>1.4&&R()<.6)qyDo(d,2,1.15);else if(!go&&R()<.4)qyDo(d,1,.8+R()*.5)}
 else if(s===2){if(dist<9||!go)qyDo(d,1,1.6+R()*1.3)}
 else if(!go&&R()<.35)qyDo(d,1,1.5+R()*1.2);
 else{/* a run at it: along the way it's going, or anywhere there's room */const a=go?Math.atan2(m[1],m[0]):qyWay(d,6,d.mode==='follow'?P:petSpot(d));if(a!=null&&(!go||qyClear(d,a,6))&&dist<14)qyDo(d,4,.65+R()*.25,a);else d.yn=2}
 return m}
/* ---------- its first flight: grown from here on ---------- */
const FF_T=15;
function qyUp(d){d.baby=false;d.age=1;paraSet(d);d.hp=d.sp.hp;Object.assign(d,{ya:0,yr:0,ff:.01,mode:'wait',pX:d.x,pY:d.y,fo:null,hs:0,box:null,qg:'come',goA:null,goT:0,pT:0,spT:0,sp1:null,cruise:FLY_H,flap:0,bank:0,pit:0,fv:FLY_V,cs:R()<.5?-1:1,tw:0,rt:null});qzUp(d);voxCd(d,'C',1,50)}
/* round and round over you, before it looks for a place to land by you (38 qzTick). True while it's at it */
function qyFirst(d,dt,o){d.ff+=dt;if(d.ff>FF_T||!o||!o.alive||d.qg==='go')return false;const q=Math.hypot(o.x-d.x,o.y-d.y),a=Math.atan2(o.y-d.y,o.x-d.x);qzStep(d,dt,{a:q>4.5?a:a+PI*.52*(d.cs||1),v:q>12?FLY_V+1:FLY_V*.7,h:42});if(R()<dt*.12)voxCd(d,'C',5,40);return true}
function qyDown(d){d.ff=0;ownTell(d,`${d.nm} can fly! Put a saddle on it to ride`)}
/* set free while it's young: off it runs, and it's gone once it's well away. (No wild one takes in a chick) */
function qyFree(d){d.own=null;d.tame=0;d.wildT=.01;d.ya=0;d.yF=ownerP(d)||P;logEv('set free quetz')}
function qyGone(d,dt){d.wildT+=dt;const p=P,a=Math.atan2(d.y-p.y,d.x-p.x);if(d.hurt>0)d.hurt-=dt;let h=a;for(const k of[0,.5,-.5,1,-1,1.6,-1.6,2.4,-2.4])if(canStand(d.x+Math.cos(a+k)*1.1,d.y+Math.sin(a+k)*1.1,.3)){h=a+k;break}
 turn(d,h,dt,6);const x=d.x,y=d.y;move(d,Math.cos(d.ang)*3.6*dt,Math.sin(d.ang)*3.6*dt);const q=Math.hypot(d.x-x,d.y-y);d.mv=q>dt*.4;d.run=true;d.st='flee';d.wp+=q/d.sp.rcyc;if(near2(d,p)>24||d.wildT>16){d.dead=true;anyDead=true}}
/* ---------- how it looks ----------
   Which two frames of its model, how far between them, and how high it's off the ground, nose up or down, and rolled over */
function qyPose(d){const b=d.bsz||1,L=QF.launch,s=qyStage(d),A=Math.floor;let fa=QF.idle,fb=-1,t=0,z=0,pit=0,rol=0,legs=0;
 if(d.dying){const k=sm(Math.min(1,d.dying/.45));return{fa:L,fb:-1,t:0,z:4*b*k,pit:0,rol:1.45*k,legs:0}}
 const u=d.yt||0,T=d.yT||1,ez=Math.min(1,u/.22,(T-u)/.22),beat=(v,n=0)=>{const q=((u*v*8+n)%8+8)%8;fa=QF.flap+A(q);fb=QF.flap+(A(q)+1)%8;t=q-A(q)};
 if(d.ya===1){if(ez<1){fa=QF.idle;fb=QF.flap+2;t=sm(Math.max(0,ez))}else beat(s===1?2.6:1.9,2);z=s>1?Math.max(0,Math.sin(u*(s===3?3.8:0)*PI))*5*b*Math.max(0,ez):0}
 else if(d.ya===2){/* nose down, a moment on its belly, up again */const k=u<.22?sm(u/.22):u<.62?1:1-sm(Math.min(1,(u-.62)/.45));fa=QF.idle;fb=L;t=k;pit=-.62*k;z=(u<.22?Math.sin(u/.22*PI)*5:0)*b;if(u>.62)rol=Math.sin((u-.62)*30)*.07*(1-Math.min(1,(u-.62)/.4))}
 else if(d.ya===3){/* up it goes: the wings take the weight, a few beats, then a wobbling glide down */const v=Math.min(1,u/T),k=Math.min(1,u/.16,(T-u)/.16),H=(15+7*d.age)*Math.pow(Math.sin(PI*Math.min(1,v)),.8);
  if(k<1){fa=QF.flap+2;fb=2;t=sm(Math.max(0,k));z=37*b*t}else{z=37*b;if(v<.62){const q=((u*2.3*8)%8+8)%8;fa=A(q);fb=(A(q)+1)%8;t=q-A(q)}else{fa=QF.glide;fb=QF.glide+1;t=.5+.5*Math.sin(u*9)}}z+=H*b+Math.sin(u*11)*1.2*b;rol=Math.sin(u*7+d.ph)*.2;pit=.16*Math.cos(PI*v)}
 else if(d.ya===4){beat(2.2,2);legs=1;z=Math.max(0,Math.sin(d.wp*TAU*2))*2.5*b*Math.min(1,u)}
 else if(d.ya===5){const k=u<.18?sm(u/.18):1-sm(Math.min(1,(u-.18)/.5));fa=QF.idle;fb=L;t=k;pit=-.36*k;rol=Math.sin(u*22)*.12*k}
 else if(d.mv&&s===1){/* hop, hop: a crouch, up with its stubs of wings out, and down */const v=((d.wp*2)%1+1)%1,g=.24;if(v<g||v>1-g/2){fa=QF.idle;fb=L;t=.75*(v<g?Math.sin(v/g*PI):0)}else{const w=(v-g)/(1-g*1.5);fa=QF.idle;fb=QF.flap+2;t=.62*Math.sin(w*PI);z=Math.sin(w*PI)*(d.run?20:14)*b;pit=.2*Math.cos(w*PI)}}
 else if(d.mv){const q=((d.wp*8)%8+8)%8;fa=QF.walk+A(q);fb=QF.walk+(A(q)+1)%8;t=q-A(q);if(s===2)z=Math.abs(Math.sin(d.wp*TAU))*(d.run?7:3)*b}
 else{const q=d.it*(s===1?3.4:2.7),i=((A(q)%4)+4)%4;fa=QF.idle+i;fb=QF.idle+(i+1)%4;t=q-A(q)}
 return{fa,fb,t,z,pit,rol,legs}}
/* ---------- the egg at the Screaming Rocks ---------- */
const QEGG_N=2;
function qeggTick(p){if(!p.nq&&p.qe===0&&dayN>=(p.qeD|0)+QEGG_T)p.qe=1}
const qeggHere=p=>!p.nq&&p.qe!==0,/* that nest holds nothing else */rookEggs=(p,i)=>i===QEGG_N&&!p.nq?0:p.eg[i]|0;
function qeggTake(p){if(!qeggHere(p))return;if(qzCount()+(P.inv.qtzegg|0)>0){toast(P.inv.qtzegg>0?'You have its egg already':petTally('quetz',P));return}
 if(room('qtzegg')<1){packFull();return}p.qe=0;p.qeD=dayN;give('qtzegg',1);DID().pegg=1;rookAngry(p);toast('A quetzalcoatlus egg! Get it home to a nest box')}
/* ---------- the giant, in the air ----------
   It rules the sky round the Screaming Rocks (GIANT_R tiles). Fly in there and it comes up after you, and your own won't go near:
   it turns away, and won't come down there. A blow from it knocks the breath out of your mount and sends you off, but nobody falls.
   With the giant dead that sky is free. Not in a peaceful world */
const GIANT_R=20,GIANT_IN=14;
const giantRook=(x,y,r=GIANT_R)=>ROOKS.find(k=>!k.nq&&Math.hypot(k.x-x,k.y-y)<r)||null,giantUp=()=>!WPEACE()&&dinos.some(o=>o.apex&&o.k==='quetz'&&!o.tame&&live(o));
const giantSky=(x,y)=>giantUp()?giantRook(x,y):null;
/* the giant's own step (the host's): after whoever is flying there, or false to go about its day (09 updQuetz) */
function giantAt(d,dt){if(!d.apex||d.dying||WPEACE())return false;let p=null,bq=1e9;for(const o of PL.length?PL:[P])if(o.fly&&o.alive&&o.mnt&&giantRook(o.x,o.y,GIANT_R+(d.hr?5:0))){const q=Math.hypot(o.x-d.x,o.y-d.y);if(q<bq&&q<60){bq=q;p=o}}
 if(!p){if(d.hr){d.hr=0;Object.assign(d,{st:'soar',fm:null,cx:d.x,cy:d.y,cr:10,lt:null,ldT:null,ld:null,qfl:0,qlift:0,tgt:null,rest:0,roost:0,px:null,cd:20,wt:0});if(!(d.cruise>90))d.cruise=115}return false}
 if(!d.hr){d.hr=1;d.hrC=1;d.tgt=null;d.rest=d.roost=0;d.px=null;if(d.alt<.5)qzUp(d);else{d.st='soar';d.lt=d.ldT=null;d.qlift=0;d.fv=FLY_V}vox(d,'R',70)}
 if(d.st==='takeoff'){qzStep(d,dt,{});return true}if(d.st!=='soar')d.st='soar';
 const a=Math.atan2(p.y-d.y,p.x-d.x);if(d.hrC>0)d.hrC-=dt;const off=d.hrC>2.4;qzStep(d,dt,{a:off?d.ang:a,v:off?7:Math.abs(angD(a,d.ang))>.7?4.6:bq>4?10.4:8.2,flap:1,h:FLY_H+(off?16:4)});
 if(!off&&bq<2.4&&!(d.hrC>0)&&Math.abs(d.alt-FLY_H)<26){d.hrC=4.4;vox(d,'T',50);if(!p.remote)giantHit(d.x,d.y);else NET.conns.find(w=>w.rp===p)?.send({t:'gh',x:d.x,y:d.y})}return true}
/* it has caught you, up there */
function giantHit(x,y){if(!P.fly||!P.alive)return;P.mst=Math.max(0,P.mst-35);if(P.mst<=0)P.mex=true;P.gaT=2.4;P.gaA=Math.atan2(P.y-y,P.x-x);const d=mountOf(P);if(d){d.flap=.8;voxCd(d,'H',1,40)}shake=Math.max(shake,.5);flash=Math.max(flash,.25);rumble(.8,.5,220);nSnd('player_rammed',.7);ftext(P.x,P.y,'Struck!','#ffe08a',40)}
/* you, flying: the way it goes instead of yours, or null (38 flyPlayer) */
function giantTurn(dt){const k=giantSky(P.x,P.y);if(k&&!(now-(P.gaM||-99)<14)){P.gaM=now;const d=mountOf(P);toast(`The giant! ${d?d.nm:'It'} won't fly any closer`)}
 if(P.gaT>0){P.gaT-=dt;return P.gaA}return k&&Math.hypot(P.x-k.x,P.y-k.y)<GIANT_IN?Math.atan2(P.y-k.y,P.x-k.x):null}
/* ---------- Test World: one of each age beside you ---------- */
const QYT=[0,.06,.4,.72,1];
function qyTest(n){if(!P?.testWorld||!P.alive||P.mnt)return null;const s=qzSpot(P);if(!s)return null;for(const d of dinos)if(d.tame&&d.k==='quetz'&&d.own===NPID){d.dead=true;anyDead=true}P.qzn=null;P.qzs=0;
 const d=addBig('quetz',s[0],s[1],NPID,{mode:'follow',a:Math.atan2(P.y-s[1],P.x-s[0])});d.age=QYT[n]||.06;paraSet(d);d.hp=d.sp.hp;d.yn=2;d.yq=3;petAlone(d);return d}
