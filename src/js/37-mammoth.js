/* ---------- winning over a mammoth calf ----------
   Mammoths don't lay eggs. In the snow some herds have a calf; walk up to it with grain in your hand and it comes to you, and
   its mother lets you be. Run at it, or put the grain away while you're near, and she comes for you (09 think). Feed it
   CALF_N times, with a moment to chew in between, and it's yours, as old as it was. d.tru: how many it has had; d.chw: seconds
   left chewing; P.wht: that player has grain in their hand */
const CALF_N=4,CALF_CHEW=5,CALF_SEE=8;
/* is it (or its mother) easy about the player P */
const calfCalm=d=>d.k==='mammoth'&&!d.tame&&!!P.wht&&!P.run&&!P.mnt&&P.alive&&!(d.mad>0);
/* its move while there's grain about, or null: up to you, and it stands there to be fed */
function calfMove(d,dt,pl,dist,dx,dy){if(d.chw>0)d.chw=Math.max(0,d.chw-dt);if(!pl||dist>CALF_SEE||d.goal==='flee'||!calfCalm(d)||lvlGap(d,P)||d.mom&&d.mom.mad>0)return null;
 const a=Math.atan2(dy,dx);d.st='wander';if(d.chw>0||dist<d.r+P.r+.4)return[0,0,0,a];const w=routeTo(d,P.x,P.y);return[w[0],w[1],Math.min(1.5,.5+dist*.4),null]}
/* the calf you could feed, or null */
function calfBy(){if(held()!=='grain'||!(P.inv.grain>0))return null;let b=null,bd=.85;for(const d of dinos)if(d.k==='mammoth'&&d.baby&&!d.tame&&live(d)){const q=near2(d,P)-d.r-P.r;if(q<bd){bd=q;b=d}}return b}
const calfNo=d=>petRoom('mammoth',d)<1?petTally('mammoth',d):d.chw>0?'It is still chewing':null;
function calfFeed(d){faceTo(d);const no=calfNo(d);if(no){toast(no);P.cd=.4;return}
 grab(()=>{if(!live(d)||d.tame||calfNo(d)||!(P.inv.grain>0))return;P.inv.grain--;hbSync();updInv();nSnd('player_eating',.5);ftext(d.x,d.y,`${Math.min(CALF_N,(d.tru|0)+1)} of ${CALF_N}`,'#e8f0c8',d.sp.hz||18);
  if(d.mir){d.tru=(d.tru|0)+1;d.chw=CALF_CHEW;if(NET.hc)NET.hc.send({t:'calf',event:netId(),i:d.nid})}else calfFed(d,NPID)},d)}
/* the host's side: another mouthful from player pid, and the last one makes it theirs */
function calfFed(d,pid){if(!live(d)||d.tame||!d.baby||d.k!=='mammoth'||petRoom('mammoth',d,pid)<1)return null;d.tru=(d.tru|0)+1;d.chw=CALF_CHEW;if(d.tru<CALF_N)return null;
 const e=addBig('mammoth',d.x,d.y,pid,{mode:'follow',a:d.ang}),f=d.hp/d.sp.hp;e.age=Math.min(.95,d.age);paraSet(e);e.hp=Math.max(1,e.sp.hp*f);d.dead=true;anyDead=true;petAlone(e,pid);voxCd(e,'C',1,30);
 burst(e.x,e.y,'#ffe9a8',12,14,1.2);ownTell(e,'The calf is yours! Tap it to give it a name');return e}
/* ---------- the trumpet, riding a grown one ----------
   Use: up goes the trunk, and every hunter within TRM_R turns and runs for TRM_T seconds. No harm done to anything. It takes some
   of its breath, and TRM_CD before the next. Apex animals aren't impressed */
const TRM_R=10,TRM_T=8,TRM_CD=10,TRM_STA=14,TRM_UP=1.4;
function trumpet(d){const h=NET.role==='guest'?NET.hc:null;P.chg=TRM_UP;P.chgCd=now+TRM_CD;P.mst-=staInf()?0:TRM_STA;P.holdLock=1;if(vox(d,'C',60)<0)sfxAt('trumpet',d.x,d.y,60);shake=Math.max(shake,.3);rumble(.4,.6,350);
 for(let i=0;i<8;i++)puff(d.x+(R()-.5)*d.r*2,d.y+(R()-.5)*d.r*2,'dust');if(h)h.send({t:'trm',event:netId()});else scareAll()}
function scareAll(){let n=0;for(const o of dinos){if(!PCHASE[o.k]||!live(o)||o.tame||o.apex||o.sp.fly||o.sp.aq||near2(o,P)>TRM_R||lvlGap(o,P))continue;setG(o,'flee',null,TRM_T);o.st='flee';o.bored=TRM_T+4;o.wind=o.guard=o.prov=o.mad=0;o.siege=null;n++}return n}
/* Test World: a wild calf beside you, its mother wherever there's room near it, and grain in your hand. Returns the calf, or null
   with no room for it */
function calfTest(){if(!P?.testWorld||!P.alive||P.mnt)return null;const l=cliffH(P.x,P.y),S=SP.mammoth,
  ring=(o,r,Q,ok)=>{for(const q of Q)for(let i=0;i<16;i++){const a=P.ang+(i%2?1:-1)*Math.ceil(i/2)*PI/8,x=o.x+Math.cos(a)*q,y=o.y+Math.sin(a)*q;if(land(x,y)&&canStand(x,y,r)&&cliffH(x,y)===l&&clearLine(o.x,o.y,x,y,.3,false)&&ok(x,y))return[x,y]}return null},
  at=ring(P,.6,[4,5,3,6,2.2,1.6,8],()=>true);if(!at)return null;
 const m0=ring({x:at[0],y:at[1]},S.r,[2.6,3.4,4.4,5.6,7,9],(x,y)=>Math.hypot(x-P.x,y-P.y)>3.5),m=svDino({k:'mammoth',x:m0?m0[0]:at[0],y:m0?m0[1]:at[1],a:P.ang+PI,hp:S.hp,g:++gid,hun:0});if(!m)return null;
 const c=addBaby(m,.3);c.x=c.tx=at[0];c.y=c.ty=at[1];if(m0)dinos.push(m);else c.mom=null;P.inv.grain=(P.inv.grain|0)+8;let s=P.slots.indexOf('grain');if(s<0){s=P.slots.indexOf(null);if(s>=0)P.slots[s]='grain'}if(s>=0)P.sel=s;hbSync();updInv();return c}
