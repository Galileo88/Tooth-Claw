/* ---------- your triceratops ----------
   Raised like the parasaurolophus (09 MOUNT), but it fights. Out with you it keeps between you and a hunter, and goes for
   one that comes close, or that goes for you or for it. It leaves peaceful animals alone, never runs far from you, and
   once it's badly hurt it stops fighting and keeps behind you till it has mended. Told to wait, it only defends itself */
const GUARD_R=9,GUARD_C=5.5,GUARD_WEAK=.35,GUARD_FIT=.6;
/* a wall in the way: no horns through a fence */
const wallOff=(d,o)=>!!nearWalls(d.x,d.y,p=>segX(d.x,d.y,o.x,o.y,p.ax,p.ay,p.bx,p.by));
/* the hunter it should see to: the nearest to who it's guarding (A), of those that mean harm */
function trikeFoe(d,A,me){let b=null,bs=1e9;if(WPEACE())return null;for(const o of dinos){if(!live(o)||!o.sp.carn||o.sp.fly||o.sp.aq||o.tame||o.baby||lvlGap(o,d))continue;
  const qa=Math.hypot(o.x-A.x,o.y-A.y);if(qa>GUARD_R)continue;const qd=near2(o,d),at=(o.goal==='prey'||o.goal==='fight')&&o.tgt===d||d.hitBy===o&&now-d.hitT<5;
  if(o.goal==='flee'&&qd>3.2||!at&&(o.goal==='feed'&&qa>2.5||o.k==='compy'&&o.st!=='chase'||!me&&qd>3||me&&o.st!=='chase'&&!PCHASE[o.k]))continue;
  const s=Math.min(qa,qd+1)-(d.foe===o?1.2:0)-(at?1:0);if(s<bs){bs=s;b=o}}return b}
/* its move while there's something to guard against, or null to go on as any pet does */
function trikeGuard(d,dt,me){const s=d.sp,A=d.mode==='follow'&&me&&me.alive&&sameLand(d,me)?me:d.mode==='wait'?petSpot(d):d,mine=A===me;
 if(d.wk){if(d.hp>s.hp*GUARD_FIT)d.wk=0}else if(d.hp<s.hp*GUARD_WEAK){d.wk=1;if(mine)ownTell(d,`${d.nm} is badly hurt and backs off`)}
 if(paraHome(d)){d.foe=null;return null}
 /* badly hurt: well clear of any hunter, watching it from there */
 if(d.wk){d.foe=null;let o=null,q=9;for(const e of dinos)if(live(e)&&PCHASE[e.k]&&!e.tame&&!e.baby&&!e.sp.fly&&!e.sp.aq&&!lvlGap(e,d)&&near2(e,d)<q){q=near2(e,d);o=e}
  if(!o)return null;const a0=Math.atan2(d.y-o.y,d.x-o.x);if(q>7)return[0,0,0,a0+PI];if((d.wkT=(d.wkT||0)-dt)<=0||d.wkA==null){d.wkT=.4;d.wkA=a0;for(const k of[0,.5,-.5,1,-1,1.5,-1.5,2,-2]){const x=d.x+Math.cos(a0+k)*2.2,y=d.y+Math.sin(a0+k)*2.2;if(canStand(x,y,d.r)&&!uphill(d,x,y)&&!wallOff(d,{x,y})){d.wkA=a0+k;break}}}
  d.st='flee';return[Math.cos(d.wkA),Math.sin(d.wkA),s.spd*1.15,null]}
 if((d.gfT=(d.gfT||0)-dt)<=0||d.foe&&!live(d.foe)){d.gfT=.25;const f=trikeFoe(d,A,mine?me:null);if(f&&f!==d.foe)voxCd(d,'A',4,30);d.foe=f}
 const o=d.foe;if(!o)return null;d.tgt=o;d.flw=1;d.fvl=s.spd;const ax=o.x-d.x,ay=o.y-d.y,q=Math.hypot(ax,ay)||.01,ta=Math.atan2(ay,ax),qa=Math.hypot(o.x-A.x,o.y-A.y),cut=wallOff(d,o);
 /* horns: in reach and facing it (a clean hit needs it in front) */
 if(q<s.reach+d.r+o.r&&!cut){d.st='fight';if(d.cd<=0&&Math.abs(angD(ta,d.ang))<.7){d.wind=s.wind;d.wo=o;d.wt2=d.wf=null;d.wrun=d.wmv=0}return[0,0,0,ta]}
 /* close to who it's guarding, or coming for them: at it */
 if(!cut&&(qa<GUARD_C||q<3.5||mine&&o.st==='chase'&&qa<GUARD_R-1.5)){d.st='fight';const t=Math.min(.5,q/(s.spd*2)),w=routeTo(d,o.x+(o.vx||0)*t,o.y+(o.vy||0)*t);return[w[0],w[1],s.spd*1.25,null]}
 if(!mine)return[0,0,0,ta];
 /* further off: stand between them, facing it */
 const k=(1.3+d.r)/(qa||1),gx=A.x+(o.x-A.x)*k-d.x,gy=A.y+(o.y-A.y)*k-d.y,g=Math.hypot(gx,gy);d.st='chase';if(g<.6){d.st='stand';return[0,0,0,ta]}
 const w=routeTo(d,d.x+gx,d.y+gy);return[w[0],w[1],Math.min(s.spd*1.15,1+g*1.6),null]}

/* ---------- the horn charge, riding it ----------
   Use, on the move or with a hunter close by: head down for CHG_T seconds at CHG_V, the way you're going (the stick only
   bends it). Everything wild it meets takes the horns once and is thrown back; it stops dead at something big, or a wall.
   It costs some of its stamina, and it needs CHG_CD between charges. Your own game does it, as with any blow of yours */
const CHG_T=.8,CHG_V=7.2,CHG_CD=2.4,CHG_DMG=26,CHG_STA=9;
/* a hunter close enough that Use should mean charge, whatever's in your hand */
const chgNow=()=>P.mnt===2&&dinos.some(o=>PCHASE[o.k]&&live(o)&&!o.tame&&!o.baby&&!o.sp.fly&&!o.sp.aq&&o.goal!=='flee'&&Math.hypot(o.x-P.x,o.y-P.y)<5&&!lvlGap(o,P));
function rideCharge(){const d=mountOf(P);if(!d||P.mnt!==2||P.chg>0||P.chgCd>now||P.eat>0||P.stun>0)return;P.cd=.3;P.holdLock=1;if(P.mex||P.mst<CHG_STA){if(!(now-(P.chgM||-9)<3)){P.chgM=now;toast(`${d.nm} needs to get its breath back`)}return}
 if(!staInf())P.mst-=CHG_STA;P.chg=CHG_T;P.chgCd=now+CHG_CD;P.chgH=[];let a=P.ang;
 /* standing with a hunter by you: at it */
 if(!P.mv){let bd=5;for(const o of dinos){const q=Math.hypot(o.x-P.x,o.y-P.y);if(PCHASE[o.k]&&live(o)&&!o.tame&&!o.sp.fly&&!o.sp.aq&&!lvlGap(o,P)&&q<bd){bd=q;a=Math.atan2(o.y-P.y,o.x-P.x)}}}
 P.chgA=a;voxCd(d,'A',1.2,30);nSnd('player_rammed',.25);rumble(.3,.5,120)}
/* a frame of it: wx,wy the way the stick points (0,0 for none). Returns false when there's no charge on */
function chargeTick(dt,wx,wy){if(!(P.chg>0))return false;if(P.mnt!==2||!P.alive||P.stun>0){P.chg=0;return false}
 P.chg=Math.max(0,P.chg-dt);if(wx||wy)P.chgA+=Math.max(-2*dt,Math.min(2*dt,angD(Math.atan2(wy,wx),P.chgA)));
 const c=Math.cos(P.chgA),s=Math.sin(P.chgA),v=CHG_V*(P.chg<.15?.55:1),x=P.x,y=P.y;move(P,c*v*dt,s*v*dt);P.fx=c;P.fy=s;turn(P,P.chgA,dt,14);if(R()<dt*26)puff(P.x-c*.9+(R()-.5)*.6,P.y-s*.9+(R()-.5)*.6,'dust');
 const R0=SP.trike.r;for(const o of dinos){if(o.tame||!live(o)||o.sp.aq||o.sp.fly&&o.alt>14||P.chgH.includes(o)||lvlGap(o,P))continue;const ax=o.x-P.x,ay=o.y-P.y,q=Math.hypot(ax,ay);if(q>R0+o.r+1||(ax*c+ay*s)<q*.35)continue;
  P.chgH.push(o);damageDino(o,CHG_DMG,P.x,P.y,true);shake=Math.max(shake,.35);rumble(.7,.4,160);nSnd('player_rammed',.7);puff(o.x,o.y,'dust');const k=.5/Math.max(.45,o.r);if(!o.sp.fly&&!o.mir)nudge(o,c*k,s*k);if(o.r>.7){P.chg=0;P.kbt=0;break}}
 if(P.chg>0&&Math.hypot(P.x-x,P.y-y)<v*dt*.3){P.chg=0;shake=Math.max(shake,.25)}return true}
