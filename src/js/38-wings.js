/* ---------- your quetzalcoatlus ----------
   The one pet that isn't kept. Once you have one of your own (P.qzn: its name) it lives wild, and comes when you play the bone
   flute (P.qzh: you've hatched one, so you know how to make it). Get on, Fly, and it takes you over anything; get off and it
   waits by you till you send it away, walk off, or a hunter comes. It never fights and is never lost.
   In the world only while it's with you: d.qg is what it's up to: 'come', 'stay' or 'go'. On its back in the air, P.fly is 1 and
   your own game flies it (flyPlayer); P.qz carries how it looks to the other players. FLY_H: how high it flies over the ground
   (the end of the wild one's leap, 09). It can't be steered up or down, and never tires: only Flap uses stamina up */
const FLY_H=66,FLY_V=5.6,FLAP_V=8.6,FLAP_T=11,QZ_R=1.55,FLYK=new Set(['alt','lt','ldT','qlift','bank','pit','flap','lwf','pX','pY']);
const FOREST={3:1,5:1};
/* why it can't come down (or take off) at x,y, or null: never on water, lava or tar, nor in a forest, gaps and all */
function qzNo(x,y,up){if(CV&&inCv({x,y}))return'It can\'t land on water';const T=tile(Math.floor(x),Math.floor(y));if(!land(x,y))return'It can\'t land on water';if(FOREST[T]||canopyAt(x,y,2)>0)return up?'It needs open sky to take off':'Too many trees to land';
 if(up)return WX.storm>.5?'It won\'t take off in a storm':null;
 const g=gz(x,y);if(!canStand(x,y,.7)||tarAt(x,y)||!ptClear(x,y,.75,false))return'No room to land here';for(let i=0;i<8;i++){const u=x+Math.cos(i*PI/4)*.9,v=y+Math.sin(i*PI/4)*.9;if(!walk(u,v)||Math.abs(gz(u,v)-g)>6)return'No room to land here'}return null}
/* ---------- big trees in its way (yours and the wild ones) ----------
   Anything it can clear, it rises over: how high it must be to pass over the tallest crown on its way (looking further ahead the
   faster it goes), looked for a few times a second. The ancient trees stand up to twice as high as it flies */
function skyTop(d,dt,v){if((d.skT=(d.skT||0)-dt)<=0){d.skT=.16;let c=0;const L=3+v*1.5;for(let q=0;q<=L;q+=2.2)c=Math.max(c,canopyAt(d.x+Math.cos(d.ang)*q,d.y+Math.sin(d.ang)*q,2.2,true));d.sky=c>0?c+13:0}return d.sky||0}
/* the Tree of Life and the volcano it can't: it bends its way round them, whichever side it's nearer to passing. skyTall: what's too
   tall, and how near its middle anything may fly: a wing's tip off the leaves, or off the slope where it stands as high as they fly */
function skyTall(){const L=[];if(LIFEP)L.push([LIFEP.x,LIFEP.y,6.9]);if(VOLC)L.push([VOLC.x,VOLC.y,VOLC.fr??=volcFR()]);return L}
function volcFR(){let m=VOLC.rim;for(let i=0;i<48;i++){const a=i*TAU/48,c=Math.cos(a),s=Math.sin(a);let d=VOLC.rb*1.3;while(d>m&&volcXY(VOLC.x+c*d,VOLC.y+s*d)<42)d-=.1;m=Math.max(m,d)}return m+1.6}
/* a: the way it means to go, v: how fast; gives the way to go instead */
function skyRound(d,a,v){let R=0,dx=0,dy=0,q=1e9;for(const[x,y,z]of skyTall()){const l=Math.hypot(x-d.x,y-d.y);if(l<z+3+v*.7&&l-z<q-R){R=z;q=l;dx=x-d.x;dy=y-d.y}}
 if(!R)return a;const b=Math.atan2(dy,dx),R0=R+.7,w=q>R0?Math.asin(R0/q):PI/2+Math.min(.9,(R0-q)*.9),u=angD(a,b);if(Math.abs(u)>=w)return a;
 const h=angD(d.ang,b),s=Math.abs(h)>.12?Math.sign(h):u<0?-1:1;return b+s*(w+.04)}
/* and never through one, however it was turned: eased back out to the edge */
function skyOut(d,dt){for(const[x,y,R]of skyTall()){const dx=d.x-x,dy=d.y-y,q=Math.hypot(dx,dy);if(q>=R-.3||q<1e-3)continue;const m=Math.min(R-.3-q,dt*3);d.x+=dx/q*m;d.y+=dy/q*m}}
/* one step of it off the ground, whoever is flying it. c: {a: the way to go (null: round in a wide circle), v: how fast, flap} */
function qzStep(d,dt,c){const a0=d.ang,z0=d.alt;let sp=0;d.it+=dt;if(d.hurt>0)d.hurt-=dt;const f1=()=>{d.flap=Math.max(d.flap||0,dt*2)};
 if(d.st==='takeoff'){/* the wild one's: a few quick strides, a crouch, the vault, and up */const t=d.lt=(d.lt||0)+dt,mx=Math.cos(d.ang),my=Math.sin(d.ang),v=d.sp.wsp*1.8,fwd=f=>{const x=d.x+mx*f*dt,y=d.y+my*f*dt;if(canStand(d.x+mx*.7,d.y+my*.7,.4)&&Math.abs(gz(d.x+mx*.7,d.y+my*.7)-gz(d.x,d.y))<6){d.x=x;d.y=y}};d.flap=0;d.qlift=0;d.bank=d.pit=0;
  if(t<.6){d.alt=0;d.mv=true;fwd(v);d.wp+=v*dt/1.3;d.lwf=((Math.floor(d.wp*8)%8)+8)%8}
  else if(t<1){d.alt=0;d.mv=false;fwd(v*Math.max(0,1-(t-.6)/.3))}
  else if(t<1.36){const u=(t-1)/.36;d.alt=6*sm(u);d.qlift=t<1.18?0:37*sm((t-1.18)/.18);d.mv=false;fwd(v*.6*u)}
  else if(t<QLT){const u=(t-1.36)/(QLT-1.36),e=u*u*(3-2*u);d.qlift=37*(1-e);d.alt=43+31*u-8.35*u*u-d.qlift;sp=FLY_V*(.2+.6*u)}
  else{d.st='soar';d.lt=null;d.qlift=0;d.ldT=null;d.wp=Math.floor(d.wp)+.75;d.flap=1.1;d.fv=FLY_V*.8;d.ft=5}}
 else if(d.st==='descend'){/* round once, tight and down, onto the spot it was over */const L=d.ld,u=Math.min(1,(L.t+=dt)/L.T),s=Math.min(1,(L.v*L.t+(L.w-L.v)*L.t*L.t/(2*L.T))/L.len),h=L.a+L.s*s*TAU;
  const m=sm(Math.min(1,u*1.12));d.x=L.cx+L.r*L.s*Math.sin(h)+L.dx*m;d.y=L.cy-L.r*L.s*Math.cos(h)+L.dy*m;d.ang=angD(h,0);d.alt=L.h*Math.pow(1-u,1.35);d.qlift=37*sm(qLandU(d.alt));d.mv=true;if(d.alt<14)f1();
  if(u>=1){d.x=L.x;d.y=L.y;d.st='forage';d.alt=0;d.qlift=37;d.ldT=0;d.ld=null;d.mv=false;d.flap=0;puff(d.x,d.y,'dust');puff(d.x,d.y,'dust')}}
 else if(d.st==='soar'){d.mv=true;{const v=c.v||FLY_V,a=c.a==null?d.ang:c.a,b=skyRound(d,a,v);if(b!==a)c.a=b}d.fv=(d.fv??FLY_V)+((c.v||FLY_V)-(d.fv??FLY_V))*Math.min(1,dt*1.8);sp=d.fv;const rate=c.a==null?(d.cs||1)*.62:Math.max(-1.9,Math.min(1.9,angD(c.a,d.ang)*2.6));d.tw=(d.tw||0)+(rate-(d.tw||0))*Math.min(1,dt*(c.st&&Math.abs(rate)<Math.abs(d.tw||0)?14:5));d.ang=angD(d.ang+d.tw*dt,0);if(c.a!=null&&Math.abs(d.tw)>.2)d.cs=Math.sign(d.tw);
  if(c.flap)f1();else if((d.ft=(d.ft??5)-dt)<=0){d.ft=5+R()*6;d.wp=Math.floor(d.wp);d.flap=(2+Math.floor(R()*2))/1.6}
  /* up over what's ahead in good time, beating its wings to climb; gently down again behind it */
  const tz=Math.max(c.h||FLY_H,skyTop(d,dt,sp)),e=tz-d.alt,vz=Math.max(-13,Math.min(46,e*2.4));d.vz=(d.vz||0)+(vz-(d.vz||0))*Math.min(1,dt*(vz>(d.vz||0)?7:3));d.alt+=d.vz*dt;if(e>9)f1()}
 else{/* down */d.alt=0;d.gb=null;d.bank=d.pit=0;d.flap=0;if(d.ldT!=null)d.ldT+=dt;d.qlift=d.ldT!=null&&d.ldT<.35?37*(1-sm(d.ldT/.35)):0;return}
 if(sp){d.x+=Math.cos(d.ang)*sp*dt;d.y+=Math.sin(d.ang)*sp*dt}d.x=Math.max(2,Math.min(N-2,d.x));d.y=Math.max(2,Math.min(N-2,d.y));if(d.st==='soar')skyOut(d,dt);flyBase(d,dt);
 if(dt>0){const air=d.st==='soar'||d.st==='descend'&&d.alt>QLA*.7,tw=air?Math.max(-.6,Math.min(.6,angD(d.ang,a0)/dt*Math.max(sp,3)*.1)):0,pw=air?Math.max(-.22,Math.min(.22,(d.alt-z0)/dt/90)):0,k=Math.min(1,dt*3);d.bank=(d.bank||0)+(tw-(d.bank||0))*k;d.pit=(d.pit||0)+(pw-(d.pit||0))*k}
 if(d.flap>0){d.flap=Math.max(0,d.flap-dt);d.wp+=dt*1.6}}
/* the nearest place it could come down, from right under it out to LAND_R tiles, ahead of it first; or null (d.lnd, looked for a
   few times a second while you fly: it lights the Land button) */
const LAND_R=4.5;
function qzNear(d){if(!qzNo(d.x,d.y))return[d.x,d.y];for(let q=1;q<=LAND_R;q+=.7)for(let i=0;i<14;i++){const a=d.ang+(i%2?1:-1)*Math.ceil(i/2)*TAU/14,x=d.x+Math.cos(a)*q,y=d.y+Math.sin(a)*q;if(!qzNo(x,y))return[x,y]}return null}
/* start down, onto where it is now or to a spot nearby: once round, drifting across to it on the way */
function qzDown(d,to){const s=(d.tw||0)<0?-1:1,r=QZ_R,v=Math.max(5.2,d.fv||FLY_V),w=1.2,len=TAU*r;d.ld={x:to?to[0]:d.x,y:to?to[1]:d.y,dx:to?to[0]-d.x:0,dy:to?to[1]-d.y:0,a:d.ang,s,r,cx:d.x-Math.sin(d.ang)*r*s,cy:d.y+Math.cos(d.ang)*r*s,v,w,len,T:2*len/(v+w),t:0,h:d.alt};d.st='descend';d.flap=0;d.tw=d.vz=0}
const qzUp=d=>{d.st='takeoff';d.vz=0;d.lt=0;d.ldT=null;d.qlift=0;d.alt=0;d.ld=null;d.wp=Math.floor(d.wp||0)};
/* ---------- with you on its back ---------- */
const onWings=()=>P.mnt===MKIND.indexOf('quetz');
function qzFly(){const d=mountOf(P);if(!d||P.fly||P.stun>0||P.hop>0||P.ldW>0)return;const no=qzNo(d.x,d.y,true);if(no){if(!(now-(P.flM||-9)<2)){P.flM=now;toast(no)}return}
 P.fly=1;P.flX=P.x;P.flY=P.y;setRun(false);P.chg=0;P.wz=0;qzUp(d);voxCd(d,'C',2,40)}
function qzLand(){const d=mountOf(P);if(!d||!P.fly||d.st!=='soar')return;P.cd=.4;P.holdLock=1;if(giantSky(P.x,P.y)){if(!(now-(P.flM||-9)<1.5)){P.flM=now;toast('Not with the giant after you')}return}const to=qzNear(d);if(!to){const no=qzNo(d.x,d.y)||'No room to land here';if(!(now-(P.flM||-9)<1.5)){P.flM=now;toast(no)}return}setRun(false);d.lnd=to;qzDown(d,to)}
/* put down where you were last over good ground (its flight cut short: it vanished, you died, or the game was saved) */
function flySafe(){P.fly=0;if(P.flX!=null){P.x=P.flX;P.y=P.flY}}
/* you, in the air: called instead of the rest of updPlayer */
/* ---------- the view while you ride, on the ground or in the air ----------
   Free (as on foot: it stays as you turned it), or fixed: it stays behind you (FLYCAM, picked in Options, World; V; the right
   stick pressed). Free, the stick points where to go on screen, and flying feels like working against the animal. Fixed, the stick
   steers: up is straight on, over to a side turns that way, harder the further over; let go and it
   flies straight on (either way), or on the ground stops, and then you can look all round. The view may swing up to FC_R off your tail as you bank (or as you drag it), and eases back behind you */
let FLYCAM=0;try{FLYCAM=localStorage.getItem('tcFlyCam')==='1'?1:0}catch(e){}
const FC_R=PI/4,FC_T=1.3;
function camSet(v){FLYCAM=v?1:0;try{localStorage.setItem('tcFlyCam',FLYCAM?'1':'0')}catch(e){}}
function camTog(){if(state!=='play'||!P||!P.mnt)return;camSet(!FLYCAM);uiSnd('click')}
/* how hard the stick turns you, fixed: 0 is straight on, 1 is right over to a side, more is pulled back. A thumb never points quite
   straight, so within FC_S of up is straight, and past it the turn comes in gently. A small push steers less (near the middle a
   thumb's wobble swings the angle about) */
const FC_S=.27;
function stickTurn(ix,iy){const s=Math.atan2(ix,-iy),q=Math.max(0,Math.abs(s)-FC_S)/(PI/2-FC_S);return Math.sign(s)*Math.pow(q,1.3)*Math.min(1,Math.hypot(ix,iy)/.6)}
/* the heading to steer for, in the air */
function fixedWay(d,ix,iy){return d.ang+Math.max(-1,Math.min(1,stickTurn(ix,iy)))*FC_T/2.6}
/* the same on the ground (11 updPlayer): the stick turned into one that points the way it should go, bit by bit. Pushed right back it
   comes about quicker */
const GR_T=2.1;
function fixedStick(dt,ix,iy){const w=P.ang+GR_T*Math.max(-1.4,Math.min(1.4,stickTurn(ix,iy)))*dt,c=Math.cos(yaw),n=Math.sin(yaw),x=Math.cos(w),y=Math.sin(w),a=c*x-n*y,b=n*x+c*y,m=Math.hypot(ix,iy)/Math.hypot((a-b)*8,(a+b)*4);return[(a-b)*8*m,(a+b)*4*m]}
/* the edge of the world turns it back, whatever the stick says: off it at the angle it came, like the old screensaver, in one
   smooth turn (d.edA: the way it'll be going). Null when it's nowhere near */
const EDGE_M=v=>5+v*.8;/* (sooner the faster it's going) */
function edgeTurn(d){if(d.edA!=null){if(Math.abs(angD(d.edA,d.ang))>.1)return d.edA;d.edA=null}const c=Math.cos(d.ang),s=Math.sin(d.ang),m=EDGE_M(d.fv||FLY_V),x=d.x<m&&c<0||d.x>N-m&&c>0,y=d.y<m&&s<0||d.y>N-m&&s>0;
 if(!x&&!y)return null;/* (skimming along it: enough of an angle to get clear) */const k=v=>Math.sign(v)*Math.max(.12,Math.abs(v));return d.edA=Math.atan2(y?-k(s):s,x?-k(c):c)}
/* each frame, before the view turns (15 updYaw): yawT eased round to behind you. Coming in to land, or standing about, it holds still.
   While you turn it trails (P.fcW: how fast you're turning); going straight it gets back behind you quicker */
function flyYaw(dt){const d=FLYCAM&&P&&P.mnt?mountOf(P):null;if(!d||(P.fly?d.st==='descend':!P.mv&&!(P.chg>0))||!(dt>0))return;const h=P.fly?d.ang:P.ang,w=P.fcA==null?0:Math.abs(angD(h,P.fcA))/dt;P.fcA=h;P.fcW=(P.fcW||0)+(Math.min(2,w)-(P.fcW||0))*Math.min(1,dt*10);
 const e=angD(yawT,-.75*PI-h),hold=yawDrag||keys.KeyQ||Math.abs(GP.rx||0)>.05;
 let n=hold?e:Math.sign(e)*Math.max(0,Math.abs(e)*Math.exp(-(1.4+2*Math.max(0,1-P.fcW/.7))*dt)-.05*dt);const x=Math.abs(n)-FC_R;if(x>0)n-=Math.sign(n)*x*(1-Math.exp(-9*dt));yawT+=Math.max(-3.1*dt,Math.min(3.1*dt,n-e))}
function flyPlayer(dt,ix,iy,moving){const d=mountOf(P);if(!d){if((P.flG=(P.flG||0)+dt)>1){P.flG=0;P.mnt=0;flySafe()}return}P.flG=0;jumpQ=false;
 let a=d.ang;if(moving){if(FLYCAM)a=fixedWay(d,ix,iy);else{const[x,y]=v2w(ix/16+iy/8,iy/8-ix/16);a=Math.atan2(y,x)}}
 if(d.st==='soar'){const g=giantTurn(dt),e=edgeTurn(d);if(e!=null)a=e;else if(g!=null)a=g}else d.edA=null;
 const want=d.st==='soar'&&(keys.ShiftLeft||keys.ShiftRight||runOn||GP.run),flap=want&&!P.ex&&P.sta>0;
 if(flap&&!staInf()){P.sta-=dt*100/FLAP_T;if(P.sta<=0){P.sta=0;P.ex=true;setRun(false)}}else if(!flap)P.sta=Math.min(restCap(),P.sta+dt*9);if(P.sta>30)P.ex=false;
 const s0=d.st,x0=d.x,y0=d.y;qzStep(d,dt,{a,v:flap?FLAP_V:FLY_V,flap,st:FLYCAM/* (steered: straighten the stick and it straightens at once) */});if(s0==='descend'&&d.st==='forage'){P.fly=0;P.ldW=.4;nSnd(lookK('land'),.5);shake=Math.max(shake,.12)}else if(s0!==d.st&&d.st==='soar')setRun(false);
 P.x=d.x;P.y=d.y;P.ang=d.ang;P.fx=Math.cos(d.ang);P.fy=Math.sin(d.ang);P.mv=false;P.run=flap;P.swim=false;P.dep=P.wz=0;P.sea=!land(P.x,P.y);P.it+=dt;P.cd-=dt;P.iv-=dt;P.hurt-=dt;P.sit=null;
 if((P.flT=(P.flT||0)-dt)<=0){P.flT=.15;if(d.st==='soar'){d.lnd=giantSky(d.x,d.y)?null:qzNear(d);if(d.lnd){P.flX=d.lnd[0];P.flY=d.lnd[1]}}}
 if(P.fresh>0)P.fresh-=dt;const bt=tile(Math.floor(P.x),Math.floor(P.y));if(bt&&bt!==P.bio){if((P.bioT+=dt)>1.2){P.bio=bt;P.bioT=0}}else P.bioT=0;
 survivalTick(dt,bt,false);recoverHealth(dt);if((DISC_T+=dt)>1){DISC_T=0;discover()}if(!P.alive)return;
 if(P.holdLock&&!(keys.KeyF||keys.Space||actHeld||mouseL||GP.inter||GP.act))P.holdLock=0;P.stillT=1;P.iT=state==='play'?iTarget():null;
 if((actQ||useQ)&&P.cd<=0){actQ=useQ=false;if(P.iT&&P.iT.k==='qland')qzLand()}}
/* what the others need to draw it (netPState), and theirs put on it here */
const QZS=['forage','takeoff','soar','descend'];
const qzPack=d=>[Math.max(0,QZS.indexOf(d.st)),d.alt||0,d.lt??-1,d.ldT??-1,d.qlift||0,d.bank||0,d.pit||0,d.flap||0].map(v=>Math.round(v*100)/100);
/* under its rider, each frame (09 rideTick) */
function qzRide(d,p,dt){d.goal=d.tgt=null;d.qg='stay';d.pT=0;if(p.remote){const q=Array.isArray(p.qz)?p.qz:null;rideAt(d,p);if(q){d.st=QZS[q[0]]||'forage';d.alt=+q[1]||0;d.lt=q[2]<0?null:q[2];d.ldT=q[3]<0?null:q[3];d.qlift=+q[4]||0;d.bank=+q[5]||0;d.pit=+q[6]||0;d.flap=+q[7]||0}
   flyBase(d,dt);d.it+=dt;if(d.st==='soar'||d.st==='descend'){d.mv=true;if(d.flap>0)d.wp+=dt*1.6}else{d.mv=!!p.mv;if(d.mv)d.wp+=dt*1.2}return}
 if(p.ldW>0)p.ldW-=dt;if(!p.fly){const x=d.x,y=d.y;rideAt(d,p);const q=Math.min(.6,Math.hypot(d.x-x,d.y-y));d.mv=dt>0&&q/dt>.3;if(d.st!=='forage'){d.st='forage';d.ldT=null}qzStep(d,dt,{});if(d.mv){d.wp+=q/1.3;d.ldT=null;d.qlift=0}}
 p.qz=qzPack(d)}
/* ---------- on its own ---------- */
/* a clear spot for it by you, on your level, or null */
function qzSpot(p){if(!land(p.x,p.y))return null;const l=cliffH(p.x,p.y);for(const q of[2.6,3.4,4.4,5.6,7])for(let i=0;i<12;i++){const a=i*TAU/12+q,x=p.x+Math.cos(a)*q,y=p.y+Math.sin(a)*q;if(Math.abs(cliffH(x,y)-l)<4&&!qzNo(x,y)&&!wallOff({x:p.x,y:p.y},{x,y}))return[x,y]}return null}
/* P is its owner here (09 focusP) */
function qzTick(d,dt){const o=ownerP(d),dist=o?Math.hypot(o.x-d.x,o.y-d.y):99;d.fed=0;if(!o||!o.alive&&d.qg!=='go')d.qg='go';if(d.bolt>0){d.bolt=0;d.qg='go'}
 if(d.st==='takeoff'||d.st==='descend'){qzStep(d,dt,{});return}
 if(d.ff>0&&d.st==='soar'&&qyFirst(d,dt,o))return;if(d.ff>0&&d.st==='forage')qyDown(d);
 if(d.st!=='soar'){/* standing by you */if(d.st!=='forage')d.st='forage';d.mv=false;if(d.qg!=='go'){const h=huntersBy(d.x,d.y,6.5);d.pT=dist>15?(d.pT||0)+dt:0;if(h||d.pT>4){d.qg='go';if(h)ownTell(d,`A hunter! ${d.nm} flies off`)}}
  if(d.qg==='go'&&!(d.ldT!=null&&d.ldT<.6)){if(qzNo(d.x,d.y,true)&&(d.wtU=(d.wtU||0)+dt)<3)qzStep(d,dt,{});else{d.wtU=0;if(o)d.ang=Math.atan2(d.y-o.y,d.x-o.x);qzUp(d)}return}
  qzStep(d,dt,{});if(o&&dist<7){if((d.lkA=(d.lkA||0)-dt)<=0)d.lkA=2+R()*4,d.lkG=Math.atan2(o.y-d.y,o.x-d.x);if(d.lkG!=null&&Math.abs(angD(d.lkG,d.ang))>.7)turn(d,d.lkG,dt,1.6)}return}
 if(d.qg==='go'){/* away (not off the edge of the map), and gone once it's well out of sight */if(d.goA==null){const a0=o?Math.atan2(d.y-o.y,d.x-o.x):d.ang;d.goA=a0;for(const k of[0,.5,-.5,1,-1,1.6,-1.6,2.3,-2.3,3.1]){const x=d.x+Math.cos(a0+k)*44,y=d.y+Math.sin(a0+k)*44;if(x>3&&y>3&&x<N-3&&y<N-3){d.goA=a0+k;break}}}const a=d.goA;qzStep(d,dt,{a,v:FLAP_V,flap:1});if(dist>38||(d.goT=(d.goT||0)+dt)>14){d.dead=true;anyDead=true}return}
 d.goA=null;
 /* coming: over to a spot by you, and down. While something hunts you, or there's nowhere, it circles overhead */
 d.goT=0;if((d.spT=(d.spT||0)-dt)<=0){d.spT=.6;const hot=huntersBy(o.x,o.y,9);d.sp1=hot||o.fly||o.riding?null:qzSpot(o);if(!d.sp1&&dist<14&&(d.tlT=(d.tlT||0)-1)<=0){d.tlT=14;ownTell(d,hot?`${d.nm} won't land with a hunter so close`:`${d.nm} has nowhere to land here`)}}
 const s=d.sp1,far=dist>16;if(s){const q=Math.hypot(s[0]-d.x,s[1]-d.y),a=Math.atan2(s[1]-d.y,s[0]-d.x);if(q<1&&!qzNo(d.x,d.y)){qzDown(d);return}
   /* (too close to turn onto it: on past, and round again) */const tight=q<4&&Math.abs(angD(a,d.ang))>1.1;qzStep(d,dt,{a:tight?d.ang:a,v:far?FLAP_V+2:Math.max(3.4,Math.min(FLY_V,q*1.1)),flap:far});return}
 const a=Math.atan2(o.y-d.y,o.x-d.x);qzStep(d,dt,{a:dist>7?a:a+PI*.55,v:far?FLAP_V+2:FLY_V*.8,flap:far})}
/* a new one in the world for player pid, at x,y: in the air, or standing */
function qzAdd(pid,nm,x,y,ang,air,sad=1){const d=addBig('quetz',x,y,pid,{mode:'wait',nm:nm||MOUNT.quetz.nm,a:ang});Object.assign(d,{baby:false,age:1,sad:sad?1:0,pX:x,pY:y,cruise:FLY_H,alt:air?FLY_H:0,st:air?'soar':'forage',qg:air?'come':'stay',flap:0,bank:0,pit:0,ldT:null,lt:null,qlift:0,ang,fv:FLAP_V});paraSet(d);d.hp=d.sp.hp;return d}
/* the host's side of the flute: player p called */
function qzCall(p){const pid=pidOf(p);let d=bigOf(pid,'quetz');if(d){if(d.qg==='go'){d.qg='come';d.goT=0;if(d.st==='forage')d.qg='stay'}return d}
 const nm=p.qzn;if(!nm)return null;let a=R()*TAU,x=0,y=0;for(let i=0;i<12;i++,a+=.7){x=p.x+Math.cos(a)*34;y=p.y+Math.sin(a)*34;if(x>6&&y>6&&x<N-6&&y<N-6)break}x=Math.max(4,Math.min(N-4,x));y=Math.max(4,Math.min(N-4,y));
 d=qzAdd(pid,nm,x,y,Math.atan2(p.y-y,p.x-x),true,p.qzs);vox(d,'C',60);return d}
const qzAway=d=>petAsk(d,{away:1});
/* ---------- the bone flute ---------- */
const TUNE_T=1.7;
function playFlute(){if(P.tune>0||P.swim||P.riding&&P.row)return;P.tune=TUNE_T;P.cd=TUNE_T+.1;P.tool=null;fluteSnd();const d=bigOf(NPID,'quetz');
 /* still young: it can't fly to you, but it comes running */
 if(d&&d.baby){if(!sameLand(P,d))toast(`${d.nm} can't cross the sea yet`);else{toast(`${d.nm} is on its way`);if(d.mode!=='follow')petAsk(d,{md:'follow'})}return}
 if(!P.qzn){setTimeout(()=>{if(state==='play')toast('Nothing answers')},TUNE_T*900);return}
 if(d&&d.qg!=='go'){toast(d.st==='forage'?`${d.nm} is already here`:`${d.nm} is on its way`);return}
 if(WX.storm>.5){toast(`${P.qzn} won't fly in a storm`);return}
 toast(`${P.qzn} is on its way`);if(NET.role==='guest'){if(NET.hc)NET.hc.send({t:'flute',event:netId(),nm:P.qzn,sd:P.qzs?1:0})}else qzCall(P)}
/* four low, breathy notes */
let FLUB=null;function fluteSnd(){if(!AC||muted||!SVOL.fx)return;try{if(!FLUB){const sr=AC.sampleRate,b=AC.createBuffer(1,Math.ceil(sr*TUNE_T),sr),D=b.getChannelData(0),S=[[0,.3,440],[.3,.24,523.25],[.54,.3,587.33],[.84,.8,440]];let lp=0;
   for(const[t0,L,f]of S){let ph=0;for(let i=0;i<L*sr;i++){const t=i/sr,e=Math.min(1,t/.045)*Math.min(1,(L-t)/(L>.5?.4:.05)),vb=1+.006*Math.sin(TAU*5.4*t)*Math.min(1,t/.25);ph+=TAU*f*vb*(1-.03*Math.exp(-t*30))/sr;lp+=((Math.random()*2-1)-lp)*.22;const j=Math.floor(t0*sr)+i;if(j<D.length)D[j]+=e*(.5*Math.sin(ph)+.11*Math.sin(2*ph)+.05*Math.sin(3*ph)+lp*.16)}}FLUB=b}
  const s=AC.createBufferSource(),g=AC.createGain();s.buffer=FLUB;g.gain.value=.34;s.connect(g);g.connect(bus('fx'));s.start()}catch(e){}}
/* Test World: yours, grown and saddled, beside you, with the flute in your bag */
function qzTest(){let d=bigOf(NPID,'quetz');if(P.mnt)return mountOf(P);const s=qzSpot(P);if(!s)return null;P.qzh=1;P.qzn=P.qzn||MOUNT.quetz.nm;P.qzs=1;if(!(P.inv.flute>0))give('flute',1);if(d&&d.baby){d.dead=true;anyDead=true;d=null}if(d&&!d.sad){d.sad=1;paraSet(d)}if(d)Object.assign(d,{x:s[0],y:s[1],st:'forage',alt:0,qg:'stay',ldT:null,qlift:0,ld:null,gb:null});else d=qzAdd(NPID,P.qzn,s[0],s[1],Math.atan2(P.y-s[1],P.x-s[0]),false);P.sta=restCap();P.ex=false;hbSync();updInv();return d}
