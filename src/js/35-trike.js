/* ---------- your triceratops, and your pachyrhinosaurus (09 horned) ----------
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

/* ---------- shoved and dazed ----------
   What sets the pachyrhinosaurus apart: its boss doesn't gore, it throws. A hunter it hits goes flying (far: tiles, less for a
   big one) and stands there dazed for T seconds, unable to do anything. Once it comes round it can't be dazed again for
   DAZE_GAP, so nothing is held helpless for good. Never a pet, a flyer or anything in the sea. The host's job in co-op */
const SHV_T=.26,DAZE_GAP=2.5,DAZE_BIG=.7;
function shoveDino(o,x,y,T,far){if(!live(o)||o.tame||o.sp.aq||o.sp.fly)return;const q=Math.hypot(x,y)||1,fresh=!(o.dz>0)&&!(o.dzN>now);
 if(fresh)ftext(o.x,o.y,'Dazed','#ffe08a',(o.sp.hz||20)+14);
 if(o.mir){if(NET.hc)NET.hc.send({t:'shv',event:netId(),i:o.nid,x:nr2(x/q),y:nr2(y/q),T,far});return}
 const z=o.r>DAZE_BIG?.35:1/Math.max(1,o.r*1.6);o.kx=x/q*far*z;o.ky=y/q*far*z;o.kt=SHV_T;if(!fresh)return;
 o.dz=T*(o.r>DAZE_BIG?.5:1);o.dzN=now+o.dz+DAZE_GAP}
function shoved(d,dt){const u=Math.min(dt,d.kt)/SHV_T;d.kt-=dt;move(d,d.kx*u,d.ky*u);if(R()<dt*20)puff(d.x,d.y,'dust')}
function dazed(d,dt){d.dz-=dt;d.wind=d.wrun=d.wmv=d.bite=d.bru=d.rec=0;d.wo=d.wt2=d.wf=null;d.st='stand'}
/* how it looks: it sways on its feet, with stars going round its head */
function dazeSway(d,dt){const a=now*4.2+(d.ph||0),k=.1*Math.min(1,d.dz*1.5),hz=(d.sp.hz||20)*(d.bsz||1);LEAN=[Math.cos(a)*k,Math.sin(a)*k,hz*1.1,1.4];if(!(dt>0))return;
 const x=d.x+Math.cos(d.ang)*d.r*1.1,y=d.y+Math.sin(d.ang)*d.r*1.1;for(let i=0;i<3;i++){const b=now*6+i*TAU/3;parts.push({x:x+Math.cos(b)*.42,y:y+Math.sin(b)*.42,z:hz+5,vx:0,vy:0,vz:0,g:0,l:.09,col:i?'#ffe08a':'#fff6d0',s:2,pt:1,top:1})}}

/* ---------- the charge, riding it ----------
   Use, on the move or with a hunter close by: head down for CHG_T seconds at CHG_V, the way you're going (the stick only
   bends it). Everything wild it meets takes the horns once and is thrown back; it stops dead at something big, or a wall.
   It costs some stamina, and it needs CHG_CD between charges. The pachyrhinosaurus hits a wider
   stretch, not as hard, and ploughs on through a pack, throwing them aside dazed (shoveDino). Your own game does it, as with any blow of yours */
const CHG_T=.8,CHG_V=7.2,CHG_CD=2.4,CHG_STA=9;
/* a hunter close enough that Use should mean charge, whatever's in your hand */
const chgNow=()=>!!chgOf()&&dinos.some(o=>PCHASE[o.k]&&live(o)&&!o.tame&&!o.baby&&!o.sp.fly&&!o.sp.aq&&o.goal!=='flee'&&Math.hypot(o.x-P.x,o.y-P.y)<(chgOf().call?8:5)&&!lvlGap(o,P));
function rideCharge(){const d=mountOf(P);if(!d||!chgOf()||P.chg>0||P.chgCd>now||P.eat>0||P.stun>0)return;P.cd=.3;P.holdLock=1;if(P.ex||P.sta<(chgOf().call?TRM_STA:CHG_STA)){if(!(now-(P.chgM||-9)<3)){P.chgM=now;toast(`${d.nm} needs to get its breath back`)}return}
 if(chgOf().call){trumpet(d);return}/* (your mammoth: 37) */
 if(!staInf())P.sta-=CHG_STA;P.chg=CHG_T;P.chgCd=now+CHG_CD;P.chgH=[];let a=P.ang;
 /* standing with a hunter by you: at it */
 if(!P.mv){let bd=5;for(const o of dinos){const q=Math.hypot(o.x-P.x,o.y-P.y);if(PCHASE[o.k]&&live(o)&&!o.tame&&!o.sp.fly&&!o.sp.aq&&!lvlGap(o,P)&&q<bd){bd=q;a=Math.atan2(o.y-P.y,o.x-P.x)}}}
 P.chgA=a;voxCd(d,'A',1.2,30);nSnd('player_rammed',.25);rumble(.3,.5,120)}
/* a frame of it: wx,wy the way the stick points (0,0 for none). Returns false when there's no charge on */
function chargeTick(dt,wx,wy){if(!(P.chg>0))return false;const K=chgOf();if(!K||!P.alive||P.stun>0){P.chg=0;return false}if(K.call){P.chg=Math.max(0,P.chg-dt);return false}/* (it goes on as it was) */
 P.chg=Math.max(0,P.chg-dt);if(wx||wy)P.chgA+=Math.max(-2*dt,Math.min(2*dt,angD(Math.atan2(wy,wx),P.chgA)));
 const c=Math.cos(P.chgA),s=Math.sin(P.chgA),v=CHG_V*(P.chg<.15?.55:1),x=P.x,y=P.y;move(P,c*v*dt,s*v*dt);P.fx=c;P.fy=s;turn(P,P.chgA,dt,14);if(R()<dt*26)puff(P.x-c*.9+(R()-.5)*.6,P.y-s*.9+(R()-.5)*.6,'dust');
 const R0=SP[MKIND[+P.mnt]].r,sv=K.daze?1:0;for(const o of dinos){if(o.tame||!live(o)||o.sp.aq||o.sp.fly&&o.alt>14||P.chgH.includes(o)||lvlGap(o,P))continue;const ax=o.x-P.x,ay=o.y-P.y,q=Math.hypot(ax,ay);if(q>R0+o.r+1+sv*.3||(ax*c+ay*s)<q*(sv?.05:.35))continue;
  P.chgH.push(o);damageDino(o,K.dmg,P.x,P.y,true);shake=Math.max(shake,.35);rumble(.7,.4,160);nSnd('player_rammed',.7);puff(o.x,o.y,'dust');const k=.5/Math.max(.45,o.r);if(sv){/* out of its way, to whichever side it's on */const l=c*ay-s*ax,b=Math.abs(l)<.05?(P.chgH.length%2?1:-1):Math.sign(l);shoveDino(o,c*.6-s*b,s*.6+c*b,K.daze,K.far)}else if(!o.sp.fly&&!o.mir)nudge(o,c*k,s*k);if(o.r>(sv?DAZE_BIG+.15:.7)){P.chg=0;P.kbt=0;break}}
 if(P.chg>0&&Math.hypot(P.x-x,P.y-y)<v*dt*.3){P.chg=0;shake=Math.max(shake,.25)}return true}
