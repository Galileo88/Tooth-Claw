/* ---------- land animals and each other ----------
   Every land animal counts as the body you see, nose to tail, not a small circle at its middle: a T-rex is seven tiles
   long, and used to be spaced as if it were two across, so herds walked and stood inside each other. Here:
   crdSteer: looks a few seconds ahead along the way an animal wants to go, sees where the others will be by then, and
     picks the way nearest to it that keeps clear: a small turn early, or slowing to let one pass, instead of a shove
     once they touch. Used by everything that walks: wandering, hunting, fleeing, feeding, pets
   crdApart: bodies that do overlap ease apart, stepping their feet as they go
   crdRoom, crdShift: somewhere with room to stop, and moving over when there isn't
   crdGap: how far apart a herd walks (its places are in wSlot) */
/* the body as a line down its middle (from b behind to f in front) with a half-width w; the thin end of a tail doesn't count */
function crdB(d){if(d.sp.aq&&d.sp.body){/* a sea animal's: SP.body, and room for its flippers */const z=d.bsz||1;if(d._cb&&d._cbr===z)return d._cb;d._cbr=z;const[F,B,W0]=d.sp.body.map(v=>v*z),W=W0+.4*z;return d._cb={w:W,f:Math.max(0,F-W),b:Math.max(0,B*.9-W),l:F+B*.9}}
 const f=fpOf(d);if(d._cbf===f&&d._cbr===d.r&&d._cb)return d._cb;d._cbf=f;d._cbr=d.r;const w=f?Math.max(.12,f.W):d.r*.8;
 return d._cb={w,f:f?Math.max(0,f.F-w):0,b:f?Math.max(0,f.B*.82-w):0,l:f?f.F+f.B*.82:d.r*2}}
/* bodies that never touch each other this way: fliers with walkers, one on a cliff above, the dead */
const crdNo=(d,o)=>o===d||o.dying||o.dead||o.sp.fly||!o.sp.aq!==!d.sp.aq||!!o.pool;
/* two at the same meal, both at the body: their places round it are already spread out (atCarc) */
const crdMeal=(d,o)=>!!d.fc&&d.fc===o.fc&&d.goal==='feed'&&o.goal==='feed'&&near2(d,d.fc)<d.fc.r+crdB(d).l*.7+.4&&near2(o,d.fc)<d.fc.r+crdB(o).l*.7+.4;
/* ones that mean to be close: a hunter and its prey, two fighting, a mother and her young */
const crdPair=(d,o)=>d.tgt===o||o.tgt===d||d.wo===o||o.wo===d||d.mom===o||o.mom===d||!!(d.mom&&d.mom===o.mom)||crdMeal(d,o);
/* distance from a point to the middle line of a body at x, y facing c, s; CQ: the nearest point on it */
const CQ=[0,0];function crdPt(px,py,x,y,c,s,B){let t=(px-x)*c+(py-y)*s;t=t<-B.b?-B.b:t>B.f?B.f:t;CQ[0]=x+c*t;CQ[1]=y+s*t;return Math.hypot(px-CQ[0],py-CQ[1])}
/* the gap between two bodies as they stand (less than 0: how far in), and into CN which way is out for a, and how far
   along each body they touch (from its middle, in front of it or behind) */
const CN=[0,0,0,0];function crdBetween(a,b){const A=crdB(a),B=crdB(b),ac=Math.cos(a.ang),as=Math.sin(a.ang),bc=Math.cos(b.ang),bs=Math.sin(b.ang);let m=1e9;
 const na=Math.min(6,Math.max(1,Math.ceil((A.f+A.b)/Math.max(.35,A.w+B.w)))),nb=Math.min(6,Math.max(1,Math.ceil((B.f+B.b)/Math.max(.35,A.w+B.w))));
 for(let i=0;i<=na;i++){const t=-A.b+(A.f+A.b)*i/na,x=a.x+ac*t,y=a.y+as*t,q=crdPt(x,y,b.x,b.y,bc,bs,B);if(q<m){m=q;CN[0]=x-CQ[0];CN[1]=y-CQ[1];CN[2]=t;CN[3]=(CQ[0]-b.x)*bc+(CQ[1]-b.y)*bs}}
 for(let i=0;i<=nb;i++){const t=-B.b+(B.f+B.b)*i/nb,x=b.x+bc*t,y=b.y+bs*t,q=crdPt(x,y,a.x,a.y,ac,as,A);if(q<m){m=q;CN[0]=CQ[0]-x;CN[1]=CQ[1]-y;CN[2]=(CQ[0]-a.x)*ac+(CQ[1]-a.y)*as;CN[3]=t}}
 return m-A.w-B.w}

/* steering. a0: the way it wants to go, v: how fast. Returns [the way to go, share of its speed]. Thought about about
   eight times a second (sooner if it changes its mind), and held to in between, so nobody dithers */
const CRA=[0,.28,-.28,.6,-.6,.95,-.95,1.35,-1.35,1.8,-1.8],CRL=[];
function crdSteer(d,a0,v,dt){d.cT=(d.cT||0)-dt;if(d.cT>0&&d.cA0!=null&&Math.abs(angD(a0,d.cA0))<.5)return[a0+(d.cO||0),d.cK??1];
 d.cT=.14+R()*.05;d.cA0=a0;const D=crdB(d);v=Math.max(v,.3);const T=Math.max(1.1,Math.min(4.2,(2.4+D.l*.45)/v)),rg=v*T+D.f+D.w+.6;let n=0;
 for(const o of dinos){const ax=o.x-d.x,ay=o.y-d.y;if(ax>rg+6||ax<-rg-6||ay>rg+6||ay<-rg-6||crdNo(d,o)||crdPair(d,o))continue;const O=crdB(o);
  const ov=o.wOn&&o.wv!=null&&!(o.wv>.05)?0:1,vx=(o.vx||0)*ov,vy=(o.vy||0)*ov,rr=rg+O.l*.6+Math.hypot(vx,vy)*T*.6;if(ax*ax+ay*ay>rr*rr||lvlGap(d,o))continue;
  const c=Math.cos(o.ang),s=Math.sin(o.ang),w=D.w+O.w+Math.min(.22,.08+D.w*.2),dc=Math.cos(d.ang),ds=Math.sin(d.ang);
  /* how it stands with this one now: already touching, only getting deeper counts */
  const p0=Math.max(0,w-crdPt(d.x+dc*D.f,d.y+ds*D.f,o.x,o.y,c,s,O)),p1=Math.max(0,w-crdPt(d.x,d.y,o.x,o.y,c,s,O));
  /* who gives way: the smaller one more; and nobody walks round something much smaller than itself for long */
  const m=o.r*o.r,q=Math.max(.35,Math.min(1.5,2*m/(m+d.r*d.r)));CRL[n++]={o,O,vx,vy,c,s,w,p0,p1,q,g:o.g===d.g}}
 if(!n){d.cO=0;d.cK=1;d.cW=0;return[a0,1]}
 const hit=(a,k)=>{const ca=Math.cos(a),sa=Math.sin(a),V=v*k;let cost=0;for(let i=0;i<n;i++){const o=CRL[i];
   for(let j=1;j<=6;j++){const u=j/6,t=T*u*u*.7+T*u*.3,x=d.x+ca*V*t,y=d.y+sa*V*t,ox=o.o.x+o.vx*t,oy=o.o.y+o.vy*t;
    const e0=o.w-crdPt(x+ca*D.f,y+sa*D.f,ox,oy,o.c,o.s,o.O),e1=o.w-crdPt(x,y,ox,oy,o.c,o.s,o.O);
    if(e0>o.p0+.03||e1>o.p1+.03){const near=1-t/(T*1.15);cost+=near*near*o.q*(1.5+2.2*Math.min(1,Math.max(e0-o.p0,e1-o.p1)/o.w));break}}}return cost};
 let c0=hit(a0,1),best=c0,bo=0,bk=1;
 if(c0>.02){const big=wBig(d),b=Math.min(d.r,.35),was=d.cO||0,st=Math.max(.7,d.r+.3);best=c0+Math.abs(was)*.22;
  for(let i=1;i<CRA.length;i++){const f=CRA[i],a=a0+f;let c=(1-Math.cos(f))*1.15+Math.abs(f-was)*.22+(f*was<0?.3:0)+(f<0?.03:0);if(c>=best)continue;c+=hit(a,1);if(c>=best)continue;
   /* never into a tree, the water or a cliff to get by */
   const x=d.x+Math.cos(a)*st,y=d.y+Math.sin(a)*st;if(!canStand(x,y,b)||uphill(d,x,y)||!clearLine(d.x,d.y,x,y,d.r*.8,big,d))continue;best=c;bo=f;bk=1}
  /* or ease off, or stand a moment and let it go by (not for ever: the longer it has waited the less it wants to) */
  const wt=d.cW||0;if(best>.25)for(const k of[.5,0]){const c=(k?.22:.5)+wt*.3+Math.abs(was)*.05+hit(a0,k);if(c<best){best=c;bo=0;bk=k}}}
 d.cW=bk<.9?(d.cW||0)+.13:Math.max(0,(d.cW||0)-.1);
 /* a small one at rest in the path of something big gets out of the way */
 if(c0>.3)for(let i=0;i<n;i++){const o=CRL[i];if(o.o.r<d.r*.95&&o.o.wOn&&!(o.o.wv>.1)&&!o.o.path&&Math.hypot(o.o.x-d.x,o.o.y-d.y)<D.l*.6+2.2){o.o.cMv=1;o.o.cMx=Math.cos(a0);o.o.cMy=Math.sin(a0);o.o.cMo=d}}
 d.cO=bo;d.cK=bk;return[a0+bo,bk]}

/* bodies ease apart. Their middles never get closer than separate() allows; this does the rest of the body, more slowly:
   a step aside, not a jump. The bigger one moves less */
function crdApart(dt){const L=[];for(const d of dinos){d.cP=0;d.cFx=d.cFy=d.cFt=0;if(!d.dead&&!d.dying&&!d.sp.fly&&!d.pool&&d.k!=='archelon')L.push(d)}
 for(let i=0;i<L.length;i++){const a=L[i],A=crdB(a);for(let j=i+1;j<L.length;j++){const b=L[j],B=crdB(b),dx=a.x-b.x,dy=a.y-b.y,m=(A.l+B.l)*.62+.2;if(dx>m||dx<-m||dy>m||dy<-m||!a.sp.aq!==!b.sp.aq)continue;
  if(crdPair(a,b)||lvlGap(a,b)||a.st==='chase'&&b.own&&ridden(b)||b.st==='chase'&&a.own&&ridden(a))continue;const g=crdBetween(a,b)+.04;if(g>=0)continue;let nx=CN[0],ny=CN[1],ta=CN[2],tb=CN[3],q=Math.hypot(nx,ny);const cq=Math.hypot(dx,dy)||1;
  /* out the way they touch, leaning towards their middles (all there is to go on where one lies right across the other) */
  if(q>1e-3){nx/=q;ny/=q}else nx=ny=0;const cw=q<(A.w+B.w)*.35?1:.35;nx+=dx/cq*cw;ny+=dy/cq*cw;q=Math.hypot(nx,ny);if(q<1e-3)continue;nx/=q;ny/=q;
  const ma=a.r*a.r,mb=b.r*b.r,wa=mb/(ma+mb),s=Math.min(1.3,-g*3);a.cP=Math.max(a.cP,-g);b.cP=Math.max(b.cP,-g);a.cPx=nx;a.cPy=ny;b.cPx=-nx;b.cPy=-ny;
  crdPush(a,nx,ny,s*wa,ta,A);crdPush(b,-nx,-ny,s*(1-wa),tb,B)}}
 for(const d of L)crdEase(d,dt);
 for(const d of L)d.cH=d.cP>.08?(d.cH||0)+dt:Math.max(0,(d.cH||0)-dt*2)}
/* every push on one animal this frame (tiles a second), and which way its touching end should swing; crdEase: all of
   them as one smooth shove */
function crdPush(d,nx,ny,s,t,B){d.cFx+=nx*s;d.cFy+=ny*s;const side=-Math.sin(d.ang)*nx+Math.cos(d.ang)*ny,h=Math.min(1,Math.abs(t)/Math.max(.5,B.l*.5));if(h>.3)d.cFt+=Math.sign(t)*side*h*Math.min(1,s*3)}
function crdEase(d,dt){const k=Math.min(1,dt*5);d.cGx=(d.cGx||0)+(d.cFx-(d.cGx||0))*k;d.cGy=(d.cGy||0)+(d.cFy-(d.cGy||0))*k;d.cGt=(d.cGt||0)+(d.cFt-(d.cGt||0))*k;
 const q=Math.hypot(d.cGx,d.cGy);if(q<.02&&!d.cP){d.cGx=d.cGy=d.cGt=0;return}if(d.own&&ridden(d))return;const m=Math.min(1,1.3/(q||1))*dt;nudge(d,d.cGx*m,d.cGy*m);
 /* standing still: it steps its feet as it shifts, and turns the end that's touching away */
 if(!d.mv&&q>.06&&!d.sp.aq){d.wp+=q*m/(d.sp.cyc||.6);d.pivT=.18;if(Math.abs(d.cGt)>.05&&!(d.wind>0)&&!(d.bite>0))turn(d,d.ang+Math.sign(d.cGt)*.5,dt,Math.min(d.sp.tr,.6)*Math.min(1,Math.abs(d.cGt)))}}

/* room to stop at x, y: clear of the others, where they are and where they're going to stand */
function crdRoom(d,x,y){const D=crdB(d);for(const o of dinos){if(crdNo(d,o)||d.mom===o||o.mom===d||Math.abs(o.x-x)>14||Math.abs(o.y-y)>14)continue;const O=crdB(o),m=D.w+O.w+D.l*.3;
  if(crdPt(x,y,o.x,o.y,Math.cos(o.ang),Math.sin(o.ang),O)<m)return false;
  if(o.path&&o.wOn){const e=o.path[o.path.length-1];if(Math.hypot(e[0]-x,e[1]-y)<m+O.l*.25)return false}}return true}
/* at rest with someone standing in it, or something big coming through: over to a clear spot close by. True if it set off */
function crdShift(d,W){const big=d.cMv,why=d.cH>.7||big;if(!why)return false;d.cMv=0;if(d.cH>.7)d.cH=0;let a0=big?Math.atan2(d.cMy,d.cMx)+((d.x-d.cMo.x)*-d.cMy+(d.y-d.cMo.y)*d.cMx>0?1:-1)*PI/2:Math.atan2(d.cPy||0,d.cPx||1);const l=crdB(d).l;
 for(let t=0;t<10;t++){const a=a0+(R()-.5)*(.6+t*.4),q=.7+R()*(.6+l*.5),x=d.x+Math.cos(a)*q,y=d.y+Math.sin(a)*q;
  if(!canStand(x,y,d.r)||!groundRoute(x,y)||uphill(d,x,y)||!crdRoom(d,x,y)||!clearLine(d.x,d.y,x,y,d.r*.8,wBig(d),d))continue;d.path=[[x,y]];d.pi=0;d.wm='step';d.pace=big?1.1:.7;d.sc=.4;d.wsk=0;d.look=null;d.mt=Math.max(d.mt||0,2);return true}return false}
/* nose to tail and side by side in a walking herd */
const crdGap=(d,ld)=>[crdB(d).l*.5+crdB(ld).l*.5,crdB(d).w+crdB(ld).w];

/* trying to get somewhere and getting nowhere (wedged by a cliff corner, a trunk, the water's edge, or swinging to and fro
   between two ways): after most of a second it goes another way for a moment, by a heading its whole body really can
   take. If that wasn't enough, the next try turns further; and one only following or waiting its turn stops to watch for a bit
   rather than keep on at it. a: the way it means to go. Returns the way to go, or null to stand */
function crdFree(d,a,sp,dt){if(d.uW>0){d.uW-=dt;return null}if(d.uT>0){d.uT-=dt;return d.uA}
 if(d.uX==null||!(sp>.3)||now-(d.uN2||0)>.3){d.uX=d.x;d.uY=d.y;d.uC=0;d.uG=0}d.uN2=now;d.uC+=dt;d.uG+=sp*dt;if(d.uC<.8)return a;
 const got=Math.hypot(d.x-d.uX,d.y-d.uY),want=d.uG;d.uX=d.x;d.uY=d.y;d.uC=0;d.uG=0;if(got>want*.28){d.uK=Math.max(0,(d.uK||0)-.34);return a}
 d.uK=Math.min(4,(d.uK||0)+1);const G=d.goal;
 if(G==='scav')d.side=-d.side;else if(G==='feed'&&d.fa!=null)d.fa+=(R()<.5?-1:1)*(.7+R()*.8);/* round the body the other way, or another place at it */
 if(d.uK>=2&&(G==='scav'||G==='shadow')){d.uK=1;d.uW=2.5+R()*3;return null}
 const b=Math.min(d.r,.35),step=Math.max(.25,Math.min(.5,sp*.2)),L=crdB(d).l;let best=null,bs=-1e9;
 for(let i=0;i<16;i++){const h=a+i*PI/8,c=Math.cos(h),s=Math.sin(h);let q=0;for(let j=1;j<=5;j++){const x=d.x+c*step*j,y=d.y+s*step*j;
    if(!(canStand(x,y,b,creatureWalk)&&cliffClear(d,x,y)||dSwimOk(d,x,y)&&!land(x,y))||!ptClear(x,y,d.r,wBig(d),d))break;q=j}
  if(!q)continue;/* a good long way out, not too far off where it wants to go (less fussy each time), and not into the others */
  let sc=Math.min(q,4)*.5+Math.cos(h-a)*(1.6-d.uK*.5)+R()*.3*d.uK-(i?0:2);/* (straight on is what isn't working) */for(const o of dinos)if(!crdNo(d,o)&&near2(o,d)<L*.6+o.r+1.2&&Math.cos(Math.atan2(o.y-d.y,o.x-d.x)-h)>.6)sc-=.8;
  if(sc>bs){bs=sc;best=h}}
 if(best==null)return a;d.uA=best;d.uT=.45+.3*d.uK;d.rt=d.pr=null;return best}
