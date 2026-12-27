------ per-frame instance assembly ---------- */
/* the river's flow map for the water shader: per tile the current's direction (r, g), its strength (b) and fords (a);
   rebuilt when the world (its river) changes, a 1x1 blank when there is none */
function flowTex(){if(TX.fl&&TX.flR===RIV)return TX.fl;if(TX.fl)gl.deleteTexture(TX.fl);TX.flR=RIV;
 if(!RIV||!RIVI){TX.fl=mkTex(1,1,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([128,128,0,0]));return TX.fl}
 const D=new Uint8Array(N*N*4);for(let k=0;k<N*N;k++){const o=k*4;D[o]=D[o+1]=128;if(RIVI[k]<0)continue;const f=flowAt(k%N+.5,((k/N)|0)+.5);
  if(f){const v=Math.hypot(f[0],f[1]);D[o]=128+Math.round(f[0]/v*127);D[o+1]=128+Math.round(f[1]/v*127);D[o+2]=Math.round(Math.min(1,v/RIV_SP)*255)}if(FORD)D[o+3]=FORD[k]}
 TX.fl=mkTex(N,N,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,D,true);return TX.fl}
/* a damaged wall section shows a health bar above it; it goes once the section is mended back to full */
const WBH={spike:22,gate:22,bgate:26,logw:28,stonew:28};
function wallBars(at){for(const p of walls){const mx=WHP[p.k];if(!mx||!(p.hp<mx)||p.hp<=0)continue;const q=at(p);if(!q)continue;const X=Math.round(q[0])-8,Y=Math.round(q[1]);
 if(X<-20||Y<-20||X>pbW+20||Y>pbH+40)continue;const f=Math.max(0,Math.min(1,p.hp/mx)),w=Math.max(1,Math.round(14*f));
 px.fillStyle='rgba(20,14,10,.85)';px.fillRect(X,Y,16,4);px.fillStyle=f>.6?'#7fd65a':f>.3?'#e8c547':'#e0533c';px.fillRect(X+1,Y+1,w,2)}}

/* which fireflies are really in view: after the particles are drawn (each tested against the scene's depth, so whatever
   is in front hides it), the finished pixel at each one's spot is read back without stalling (into a buffer, fenced,
   collected a frame later). If it is the firefly's own colour it showed, and lighting() keeps the night off it */
/* what's in front of the meteors: their pixels have to shine through the night overlay (lighting() lights them), but
   only where nothing nearer hides them. GLW holds this frame's glowing pixels (x,y,w,h,depth); the scene's depth and the
   trees' depth and cover (FBO.c and FBO.c2, one texel a game pixel) are read back without waiting, a frame or two old,
   and lighting() tests each glowing pixel against them the way the particle shader does (shifted for any camera move) */
const GLW=[],GDR={st:0,buf:[],sync:null,fmt:0,D:null,FD:null,FA:null,bx:0,by:0,mz:0,w:0,h:0,f:0};
/* Reuse the CPU copies until the internal render size changes. */
function glowArray(key,Type,n){const a=GDR[key];return a&&a.length===n?a:(GDR[key]=new Type(n))}
function glowRead(bx,by,mz){const G=GDR;
 if(G.sync){if(gl.getSyncParameter(G.sync,gl.SYNC_STATUS)!==gl.SIGNALED)return;const n=G.w*G.h,get=(b,a)=>{gl.bindBuffer(gl.PIXEL_PACK_BUFFER,b);gl.getBufferSubData(gl.PIXEL_PACK_BUFFER,0,a)};
  const A=glowArray('a',Float32Array,n*G.fmt),B=glowArray('b',Float32Array,n*G.fmt),C=glowArray('color',Uint8Array,n*4);get(G.buf[0],A);get(G.buf[1],B);get(G.buf[2],C);gl.bindBuffer(gl.PIXEL_PACK_BUFFER,null);
  if(G.fmt>1){const a=glowArray('depth',Float32Array,n),b=glowArray('front',Float32Array,n);for(let i=0;i<n;i++){a[i]=A[i*G.fmt];b[i]=B[i*G.fmt]}G.D=a;G.FD=b}else{G.D=A;G.FD=B}
  G.FA=C;G.bx=G.nbx;G.by=G.nby;G.mz=G.nmz;G.rw=G.w;G.rh=G.h;gl.deleteSync(G.sync);G.sync=null}
 if(!GLW.length){G.D=null;return}if(G.f++%2)return;/* every other frame: the scene behind hardly changes */
 const w=pbW,h=pbH;if(!G.buf.length)for(let i=0;i<3;i++)G.buf.push(gl.createBuffer());
 gl.bindFramebuffer(gl.READ_FRAMEBUFFER,FBO.c.f);gl.readBuffer(gl.COLOR_ATTACHMENT1);
 if(!G.fmt){const f=gl.getParameter(gl.IMPLEMENTATION_COLOR_READ_FORMAT),t=gl.getParameter(gl.IMPLEMENTATION_COLOR_READ_TYPE);G.fmt=f===gl.RED&&t===gl.FLOAT?1:4}
 const ff=G.fmt===1?gl.RED:gl.RGBA,sz=w*h*4*G.fmt;if(G.w!==w||G.h!==h){for(let i=0;i<3;i++){gl.bindBuffer(gl.PIXEL_PACK_BUFFER,G.buf[i]);gl.bufferData(gl.PIXEL_PACK_BUFFER,i<2?sz:w*h*4,gl.STREAM_READ)}G.w=w;G.h=h}
 gl.bindBuffer(gl.PIXEL_PACK_BUFFER,G.buf[0]);gl.readPixels(0,0,w,h,ff,gl.FLOAT,0);
 gl.bindFramebuffer(gl.READ_FRAMEBUFFER,FBO.c2.f);gl.readBuffer(gl.COLOR_ATTACHMENT1);gl.bindBuffer(gl.PIXEL_PACK_BUFFER,G.buf[1]);gl.readPixels(0,0,w,h,ff,gl.FLOAT,0);
 gl.readBuffer(gl.COLOR_ATTACHMENT0);gl.bindBuffer(gl.PIXEL_PACK_BUFFER,G.buf[2]);gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,0);
 gl.bindBuffer(gl.PIXEL_PACK_BUFFER,null);gl.readBuffer(gl.COLOR_ATTACHMENT0);gl.bindFramebuffer(gl.READ_FRAMEBUFFER,null);G.nbx=bx;G.nby=by;G.nmz=mz;G.sync=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0)}
/* is the glowing pixel X,Y (this frame) at depth dd in sight? */
function glowSeen(X,Y,dd){const G=GDR;if(!G.D)return 1;const x=X+R3.bx-G.bx,y=Y+R3.by-G.by;if(x<0||y<0||x>=G.rw||y>=G.rh)return 1;
 const k=(G.rh-1-y)*G.rw+x,pd=dd-3+(R3.mz-G.mz);if(G.D[k]<pd)return 0;if(G.FA[k*4+3]>127&&G.FD[k]<pd)return 0;return 1}
const FLR={buf:null,sync:null,ids:[],n:0,pixels:new Uint8Array(96*4)};
const PI2=[];
let particleData=new Float32Array(12*256);
function flyRead(offX,offY){
 if(FLR.sync){if(gl.getSyncParameter(FLR.sync,gl.SYNC_STATUS)!==gl.SIGNALED)return;const a=FLR.pixels;gl.bindBuffer(gl.PIXEL_PACK_BUFFER,FLR.buf);gl.getBufferSubData(gl.PIXEL_PACK_BUFFER,0,a,0,FLR.n*4);
  gl.bindBuffer(gl.PIXEL_PACK_BUFFER,null);gl.deleteSync(FLR.sync);FLR.sync=null;for(let i=0;i<FLR.n;i++){const f=FLR.ids[i];if(f)f.vis=a[i*4]>215&&a[i*4+1]>215&&a[i*4+2]>110&&a[i*4+2]<240?1:0}}
 if(!FLY.length)return;if(!FLR.buf){FLR.buf=gl.createBuffer();gl.bindBuffer(gl.PIXEL_PACK_BUFFER,FLR.buf);gl.bufferData(gl.PIXEL_PACK_BUFFER,96*4,gl.STREAM_READ)}/* (96: the Tree of Life's swarm, dg264) */
 gl.bindBuffer(gl.PIXEL_PACK_BUFFER,FLR.buf);FLR.ids.length=0;let i=0;
 for(const f of FLY){if(i>=96)break;if(!(f.b>.2)||f.sx==null)continue;const cx=Math.floor((f.sx+.5)*S-offX),cy=glc.height-1-Math.floor((f.sy+.5)*S-offY);
  if(cx<0||cy<0||cx>=glc.width||cy>=glc.height)continue;gl.readPixels(cx,cy,1,1,gl.RGBA,gl.UNSIGNED_BYTE,i*4);FLR.ids[i]=f;i++}
 gl.bindBuffer(gl.PIXEL_PACK_BUFFER,null);FLR.n=i;if(i)FLR.sync=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0)}
let IB=new Float32Array(20*8192),nI=0,IB2=new Float32Array(20*2048),nI2=0,IB3=new Float32Array(20*1024),nI3=0,DB3=[],DB=[],BBB=[],DSC=[],oid=0;
const growI=n=>{if(n*20>IB.length){const nb=new Float32Array(Math.max(n*20,IB.length*2));nb.set(IB);IB=nb}};
function snapW(W){const X=dot3(R3.r,W),Y=-dot3(R3.u,W),dx=Math.round(X)-X,dy=Math.round(Y)-Y;return[W[0]+R3.r[0]*dx-R3.u[0]*dy,W[1]+R3.r[1]*dx-R3.u[1]*dy,W[2]+R3.r[2]*dx-R3.u[2]*dy]}
/* fl: 2*blur + 8*tint (1 white, 2 ok-ghost, 3 bad-ghost) + 32*screen-door fade level (1..3) */
let LEAN=null;const FLINCH_T=.28;/* how long a creature's hit flinch lasts (s) */
/* its shape: snaps to full in 0.05 s, eases back with a slight overshoot past upright */
const flinchAmt=e=>e<.05?e/.05:(()=>{const u=(e-.05)/(FLINCH_T-.05);return Math.pow(1-u,2)-.18*Math.sin(u*Math.PI)*u})();/* [lean x, lean z, model height] for the model being pushed, or null */
function pushM(md,fa,fb,t,W,ang,fl=0,decs=true){if(!md)return;const A=md.fr[fa];if(!A)return;
 /* 1024: a tree near the player whose leaves may be cut away round them: the canopy goes to the second list at full
    strength, while trunk and branches stay solid in the main one, so a thinned forest still reads as a forest */
 if(fl&1024){const f2=fl&~1536,split=A.trunk&&A.trunk.some(v=>v),sv=IB,sn=nI;IB=IB2;nI=nI2;pushM2(md,fa,fb,t,W,ang,f2,decs,split?1:0);IB2=IB;nI2=nI;IB=sv;nI=sn;
  if(split)pushM2(md,fa,fb,t,W,ang,f2,false,2);return}
 /* translucent things (covering trees, damage blink, build preview) are built in the second list */
 if(R3.toP){const sv=IB,sn=nI,sd=DB;IB=IB3;nI=nI3;DB=DB3;pushM2(md,fa,fb,t,W,ang,fl,decs);IB3=IB;nI3=nI;IB=sv;nI=sn;DB=sd;return}
 if(fl&96){const split=!(fl&512)&&A.trunk&&A.trunk.some(v=>v),f2=fl&~512;
  const sv=IB,sn=nI;IB=IB2;nI=nI2;pushM2(md,fa,fb,t,W,ang,f2,decs,split?1:0);IB2=IB;nI2=nI;IB=sv;nI=sn;
  if(split)pushM2(md,fa,fb,t,W,ang,f2&~96,false,2);return}
 pushM2(md,fa,fb,t,W,ang,fl,decs)}
/* SCL: size of the thing being drawn, about its base (trees and palms vary in height). MROT: an extra turn of the model
   in its own frame before its heading, such as a flier banking into a turn and pitching (null for none) */
let SCL=1,MROT=null;
/* how the part of a thing below the surface is drawn: 128 seen dimly through water, with foam round it; 2048 in a tar
   pit, not at all */
const wetFl=(x,y)=>tarAt(x,y)?2048:128;
/* LEGS: when set ([frame A, frame B or null, t, four]), the legs (parts 5 and 6; and 7 and 8, a two-legged animal's arms, if
   it goes on all fours) are posed from these frames instead, claws and all, so a creature biting on the run keeps its
   stride while the rest of it strikes */
let LEGS=null;const isLeg=p=>p===5||p===6||LEGS[3]&&(p===7||p===8),
 FOURLEG={trike:1,pachyrhino:1,para:1,stego:1,bronto:1,mammoth:1,aurochs:1,saber:1};
/* where a leg joins the body in one frame: the top end of its first piece (every leg is built from the hip down; 00 seg) */
function hipOf(F,pt){const H=F.hip??={};if(H[pt]!==undefined)return H[pt];const D=F.D;for(let i=0;i<F.n;i++){const b=i*16;if(D[b+13]!==pt)continue;const r0=Math.hypot(D[b+3],D[b+4],D[b+5])||1,k=1-.4*Math.hypot(D[b+6],D[b+7],D[b+8])/r0;return H[pt]=[D[b]-D[b+3]*k,D[b+1]-D[b+4]*k,D[b+2]-D[b+5]*k]}return H[pt]=null}
/* on all fours, the legs' own frames hang from a body that isn't in the same place: it dips its head to charge, or rears up
   into a bite (a saber-tooth's front legs came right away from its shoulders; Tavis). How far each leg has to go along to stay
   joined, by part, for body frames A, B, t. The top goes all the way; the foot stays on the ground unless it's lifted well clear */
function legOff(A,B,t){const o={};for(let p=5;p<9;p++){const a=hipOf(A,p),l=hipOf(LEGS[0],p);if(!a||!l)continue;const b=B&&hipOf(B,p)||a,m=LEGS[1]&&hipOf(LEGS[1],p)||l,u=LEGS[2],d=[0,1,2].map(j=>a[j]+(b[j]-a[j])*t-l[j]-(m[j]-l[j])*u);d.push(l[1]+(m[1]-l[1])*u,Math.max(0,Math.min(1,(d[1]-1.5)/3)));o[p]=d}return o}
const legW=(o,y)=>o[4]+(1-o[4])*Math.max(0,Math.min(1,(y/o[3]-.12)/.5));
/* MSWAP: materials swapped while one model is drawn. SKINSW turns a skinned carcass's hide to raw meat; horn, beak,
   bone, plates, crests and frills keep their own colours */
let MSWAP=null;const SKINSW=(()=>{const keep=new Set(['horn','beak','bone','splate','crest','fril','frilR','mouth']),a=new Float32Array(MAT.length);
 for(const n in MI)a[MI[n]]=keep.has(n)?MI[n]:MI.raw;return a})();
function pushM2(md,fa,fb,t,W,ang,fl,decs,sel=0){const A=md.fr[fa];if(GHC)GHC.push({A,W,ang,S:SCL});let B=fb>=0?md.fr[fb]:null;if(!B||B.n!==A.n||!(t>0))B=null;
 const ca=Math.cos(ang),sa=Math.sin(ang),n=A.n,Da=A.D,Db=B&&B.D,sl=A.sl,id=++oid,f0=fl+2*md.blur;growI(nI+n);if(R3.dbg)R3.dbg[id]=R3.cur;
 const HS=decs?headSnap(A,B,t,W,ca,sa):null;
 const LO=LEGS&&LEGS[3]?legOff(A,B,t):null;
 let m=0;for(let i=0;i<n;i++){if(sel&&(A.trunk[i]?sel===1:sel===2))continue;const b=i*16,o=(nI+m)*20;m++;
  const lg=LEGS&&isLeg(Da[b+13]),PA=lg?LEGS[0].D:Da,PB=lg?LEGS[1]&&LEGS[1].D:Db,tt=lg?LEGS[2]:t;const v=k=>PB?PA[b+k]+(PB[b+k]-PA[b+k])*tt:PA[b+k];
  let x=v(0),y=v(1),z=v(2);if(lg&&LO&&LO[Da[b+13]]){const q=LO[Da[b+13]],w=legW(q,y);x+=q[0]*w;y+=q[1]*w;z+=q[2]*w}x*=SCL;y*=SCL;z*=SCL;if(MROT){const M=MROT,x0=x,y0=y;x=M[0]*x0+M[1]*y0+M[2]*z;y=M[3]*x0+M[4]*y0+M[5]*z;z=M[6]*x0+M[7]*y0+M[8]*z}IB[o]=W[0]+ca*x-sa*z;IB[o+1]=W[1]+y;IB[o+2]=W[2]+sa*x+ca*z;const hs=HS&&Da[b+13]===HS[3];
  /* a pushed tree: rotate about its base; the angle grows up the trunk, so the trunk curves and the crown tips over whole */
  let rk=null;if(LEAN){const A=Math.hypot(LEAN[0],LEAN[1]);if(A>1e-4){const th=A*Math.pow(Math.min(1,Math.max(0,y/LEAN[2])),LEAN[3]??.6),c=Math.cos(th),sn=Math.sin(th),kx=LEAN[1]/A,kz=-LEAN[0]/A;
   rk=(vx,vy,vz)=>{const kv=kx*vx+kz*vz;return[vx*c-kz*vy*sn+kx*kv*(1-c),vy*c+(kz*vx-kx*vz)*sn,vz*c+kx*vy*sn+kz*kv*(1-c)]};
   const r=rk(IB[o]-W[0],y,IB[o+2]-W[2]);IB[o]=W[0]+r[0];IB[o+1]=W[1]+r[1];IB[o+2]=W[2]+r[2]}}
  if(hs){IB[o]+=HS[0];IB[o+1]+=HS[1];IB[o+2]+=HS[2]}
  const Ax=PB?blendAxes(PA,PB,b,tt):PA.subarray(b+3,b+12);
  for(let j=0;j<3;j++){let ax=Ax[j*3],ay=Ax[j*3+1],az=Ax[j*3+2];const q=o+3+j*3;if(MROT){const M=MROT,a0=ax,a1=ay;ax=M[0]*a0+M[1]*a1+M[2]*az;ay=M[3]*a0+M[4]*a1+M[5]*az;az=M[6]*a0+M[7]*a1+M[8]*az}IB[q]=(ca*ax-sa*az)*SCL;IB[q+1]=ay*SCL;IB[q+2]=(sa*ax+ca*az)*SCL;if(rk){const r=rk(IB[q],IB[q+1],IB[q+2]);IB[q]=r[0];IB[q+1]=r[1];IB[q+2]=r[2]}}
  const pt=Da[b+13];IB[o+12]=MSWAP?MSWAP[Da[b+12]]:Da[b+12];IB[o+13]=id*16+(md.cg[pt]??pt);IB[o+14]=id*16+(md.sg[pt]??pt);IB[o+15]=Da[b+14]+f0;
  IB[o+16]=sl[i*4];IB[o+17]=sl[i*4+1];IB[o+18]=sl[i*4+2];IB[o+19]=sl[i*4+3];
  /* a strip of wing skin is a thin sheet, dark on top and pale below: give all of it the colour of the side facing the
     camera (one dot of its paint), or the other side's rim pokes through where strips overlap, as pale specks */
  if(Da[b+15]&&sl[i*4+2]){const top=IB[o+6]*M4V[2]+IB[o+7]*M4V[6]+IB[o+8]*M4V[10]>0;
   IB[o+16]+=top?0:sl[i*4+2]>>1;IB[o+17]+=sl[i*4+3]>>1;IB[o+18]=IB[o+19]=1}}
 nI+=m;
 if(decs){const t0=t,LA=LEAN?Math.hypot(LEAN[0],LEAN[1]):0,Bd=B&&B.dec.length===A.dec.length?B.dec:null,cb0=M4V[2],cb1=M4V[6],cb2=M4V[10],DO=[];
 for(let di=0;di<A.dec.length;di++){let d=A.dec[di];if(d.mk)continue;let e=Bd&&Bd[di],t=t0;if(LEGS&&isLeg(d.pt)&&LEGS[0].dec.length===A.dec.length){d=LEGS[0].dec[di];e=LEGS[1]&&LEGS[1].dec[di];t=LEGS[2]}
  /* the dot moves with the blended pose, not just the first of the two frames */
  let p=e?[d.p[0]+(e.p[0]-d.p[0])*t,d.p[1]+(e.p[1]-d.p[1])*t,d.p[2]+(e.p[2]-d.p[2])*t]:d.p;if(LO&&isLeg(d.pt)&&LO[d.pt]){const q=LO[d.pt],w=legW(q,p[1]);p=[p[0]+q[0]*w,p[1]+q[1]*w,p[2]+q[2]*w]}let bias=d.b??1.5,vis=true,fac=1;
  if(d.n){let q=e&&e.n?[d.n[0]+(e.n[0]-d.n[0])*t,d.n[1]+(e.n[1]-d.n[1])*t,d.n[2]+(e.n[2]-d.n[2])*t]:d.n;if(MROT)q=mv(MROT,q);
   const wx=ca*q[0]-sa*q[2],wz=sa*q[0]+ca*q[2],ql=Math.hypot(wx,q[1],wz)||1;
   /* on the far side of the part it sits on: hidden, as paint would be */
   fac=(wx*cb0+q[1]*cb1+wz*cb2)/ql;if(fac<-.3)vis=false;
   bias=Math.min(bias,((e&&e.s!=null?d.s+(e.s-d.s)*t:d.s)*1.5+.45)*SCL);
   /* an eye on the side of the head that faces you keeps its own reach (b): held to how deep it sits, a T-rex's eye was
      lost under the curve of its own big head seen from above (dg225) */
   if(d.eye&&fac>.2)bias=Math.max(bias,(d.b??1.5)*SCL)}
  if(!vis&&!d.eye)continue;
  const c3=hex3(d.c);if(MROT)p=mv(MROT,p);let x=(ca*p[0]-sa*p[2])*SCL,y=p[1]*SCL,z=(sa*p[0]+ca*p[2])*SCL;
  if(LA>1e-4){const th=LA*Math.pow(Math.min(1,Math.max(0,y/LEAN[2])),LEAN[3]??.6),c=Math.cos(th),sn=Math.sin(th),kx=LEAN[1]/LA,kz=-LEAN[0]/LA,kv=kx*x+kz*z;
   [x,y,z]=[x*c-kz*y*sn+kx*kv*(1-c),y*c+(kz*x-kx*z)*sn,z*c+kx*y*sn+kz*kv*(1-c)]}
  if(HS&&d.pt===HS[3]){x+=HS[0];y+=HS[1];z+=HS[2]}
  DO.push({x,y,z,c3,bias,vis,fac,eye:d.eye,s:d.p[2]})}
 eyePairs(DO,W);
 for(const o of DO)if(o.vis&&!(fl&2048&&W[1]+o.y<-CLIFF*HU))DB.push(W[0]+o.x,W[1]+o.y,W[2]+o.z,o.c3[0],o.c3[1],o.c3[2],o.bias,1)}}
/* a pair of eyes is placed as a pair, like a hand-drawn
   sprite: their midpoint is rounded to a pixel (so they move with the head as one), both sit on the same pixel row,
   and the gap between them is a fixed 3, 2 or 0 pixels by how much of the face is towards you (0: just the nearer eye,
   in profile). Each eye is moved only across the screen (not in depth), so it stays on its face */
/* a world-space step that moves a point one pixel down the screen without changing its depth or its X */
function scrDown(){const r=R3.r,u=R3.u,b=R3.b;let cx=b[1]*r[2]-b[2]*r[1],cy=b[2]*r[0]-b[0]*r[2],cz=b[0]*r[1]-b[1]*r[0];const k=-(cx*u[0]+cy*u[1]+cz*u[2]);return Math.abs(k)<1e-6?null:[cx/k,cy/k,cz/k]}
/* where a model dot ends up (offset from the model's origin), with the same turn, scale and lean as the parts */
function dotAt(d,e,t,ca,sa){let p=e?[d.p[0]+(e.p[0]-d.p[0])*t,d.p[1]+(e.p[1]-d.p[1])*t,d.p[2]+(e.p[2]-d.p[2])*t]:d.p;if(MROT)p=mv(MROT,p);
 let x=(ca*p[0]-sa*p[2])*SCL,y=p[1]*SCL,z=(sa*p[0]+ca*p[2])*SCL;const LA=LEAN?Math.hypot(LEAN[0],LEAN[1]):0;
 if(LA>1e-4){const th=LA*Math.pow(Math.min(1,Math.max(0,y/LEAN[2])),LEAN[3]??.6),c=Math.cos(th),sn=Math.sin(th),kx=LEAN[1]/LA,kz=-LEAN[0]/LA,kv=kx*x+kz*z;
  [x,y,z]=[x*c-kz*y*sn+kx*kv*(1-c),y*c+(kz*x-kx*z)*sn,z*c+kx*y*sn+kz*kv*(1-c)]}return[x,y,z]}
/* the head is snapped to the pixel grid as one
   piece, by the point between its eyes: its parts and dots all shift by the same fraction of a pixel (across the screen
   only, not in depth), so the head, brows, beard and eyes rasterise the same way every frame instead of each edge
   rounding on its own as the head bobs. Returns the shift and the head's part number, or null */
function headSnap(A,B,t,W,ca,sa){const dec=A.dec,Bd=B&&B.dec.length===dec.length?B.dec:null;let i=-1,j=-1;
 for(let q=0;q<dec.length;q++)if(dec[q].eye&&dec[q].pt!=null){if(i<0)i=q;else{j=q;break}}
 if(j<0||dec[i].pt!==dec[j].pt)return null;const a=dotAt(dec[i],Bd&&Bd[i],t,ca,sa),b=dotAt(dec[j],Bd&&Bd[j],t,ca,sa),dn=scrDown();if(!dn)return null;
 const r=R3.r,u=R3.u,m=[W[0]+(a[0]+b[0])/2,W[1]+(a[1]+b[1])/2,W[2]+(a[2]+b[2])/2],X=dot3(r,m),Y=-dot3(u,m),dx=Math.round(X)-X,dy=Math.round(Y)-Y;
 return[r[0]*dx+dn[0]*dy,r[1]*dx+dn[1]*dy,r[2]*dx+dn[2]*dy,dec[i].pt]}
function eyePairs(DO,W){const r=R3.r,u=R3.u,sx=o=>(W[0]+o.x)*r[0]+(W[1]+o.y)*r[1]+(W[2]+o.z)*r[2],sy=o=>-((W[0]+o.x)*u[0]+(W[1]+o.y)*u[1]+(W[2]+o.z)*u[2]);
 const dn=scrDown();if(!dn)return;const[cx,cy,cz]=dn;
 const mvTo=(o,X,Y)=>{const dx=X+.5-sx(o),dy=Y+.5-sy(o);o.x+=r[0]*dx+cx*dy;o.y+=r[1]*dx+cy*dy;o.z+=r[2]*dx+cz*dy};
 for(let i=0;i<DO.length;i++){const a=DO[i];if(!a.eye||a.pd)continue;let j=-1;
  for(let q=i+1;q<DO.length;q++){const o=DO[q];if(o.eye&&!o.pd&&Math.sign(o.s)===-Math.sign(a.s)&&o.c3===a.c3||o.eye&&!o.pd&&Math.sign(o.s)===-Math.sign(a.s)&&o.c3[0]===a.c3[0]&&o.c3[1]===a.c3[1]){j=q;break}}
  if(j<0){a.pd=1;continue}const o=DO[j];a.pd=o.pd=1;
  const Xa=sx(a),Xb=sx(o),Ym=Math.round((sy(a)+sy(o))/2),Xm=(Xa+Xb)/2,ad=Math.abs(Xb-Xa),sep=ad>=2.4?3:ad>=1.1?2:0;
  const[L,Rr]=Xa<=Xb?[a,o]:[o,a];
  if(sep){const lx=Math.round(Xm-sep/2);mvTo(L,lx,Ym);mvTo(Rr,lx+sep,Ym)}
  else{const c=!L.vis?Rr:!Rr.vis?L:L.fac>=Rr.fac?L:Rr,h=c===L?Rr:L;mvTo(c,Math.round(Xm),Ym);h.vis=false}}}
/* blending two poses of one ellipsoid: a part's axes can flip sign between frames (same shape), and a plain lerp
   would squash it flat half-way; so flip to match, lerp, rebuild an orthonormal frame and restore the radii */
const BA=new Float32Array(9),bv=[[0,0,0],[0,0,0],[0,0,0]],bl=[0,0,0];
function blendAxes(Da,Db,b,t){const ord=[0,1,2];
 for(let j=0;j<3;j++){const k=b+3+j*3;let a0=Da[k],a1=Da[k+1],a2=Da[k+2],c0=Db[k],c1=Db[k+1],c2=Db[k+2];if(a0*c0+a1*c1+a2*c2<0){c0=-c0;c1=-c1;c2=-c2}
  const la=Math.hypot(a0,a1,a2),lb=Math.hypot(c0,c1,c2);bl[j]=la+(lb-la)*t;bv[j][0]=a0+(c0-a0)*t;bv[j][1]=a1+(c1-a1)*t;bv[j][2]=a2+(c2-a2)*t}
 ord.sort((p,q)=>bl[q]-bl[p]);const[i0,i1,i2]=ord,e0=nrm(bv[i0]),m1=bv[i1],d=m1[0]*e0[0]+m1[1]*e0[1]+m1[2]*e0[2];
 const e1=nrm([m1[0]-d*e0[0],m1[1]-d*e0[1],m1[2]-d*e0[2]]);let e2=crs(e0,e1);if(e2[0]*bv[i2][0]+e2[1]*bv[i2][1]+e2[2]*bv[i2][2]<0)e2=scl(e2,-1);
 const E=[];E[i0]=e0;E[i1]=e1;E[i2]=e2;for(let j=0;j<3;j++){BA[j*3]=E[j][0]*bl[j];BA[j*3+1]=E[j][1]*bl[j];BA[j*3+2]=E[j][2]*bl[j]}return BA}
const cyc=(q,n,base)=>{const f=Math.floor(q),t=q-f;return[base+((f%n)+n)%n,base+(((f+1)%n)+n)%n,t]};
/* ---------- the sun (and moon): one path, shared with the sky clock. At noon it sits where the art was first lit from
   (57 degrees up), and swings from one side at sunrise to the other at sunset. Shading eases back to that noon light
   when the sun or moon is low, so nothing jumps when one sets and the other rises ---------- */
const NOON=nrm([-.4206,.8426,.3366]),NAZ=Math.atan2(NOON[2],NOON[0]),NEL=Math.asin(NOON[1]);
function sunNow(){const sp=sunPos(time),h=Math.sin(Math.PI*sp.u),az=NAZ+(sp.u-.5)*Math.PI*.72,el=(sp.day?NEL:NEL*.8)*Math.pow(h,.85);
 const L=[Math.cos(el)*Math.cos(az),Math.sin(el),Math.cos(el)*Math.sin(az)],se=Math.max(el,.25),Ls=[Math.cos(se)*Math.cos(az),Math.sin(se),Math.cos(se)*Math.sin(az)];
 const k=Math.min(1,Math.max(0,(h-.03)/.17)),st=k*k*(3-2*k)*(sp.day?.8:.3),mx=Math.min(1,h*2.5);
 return{L:nrm(NOON.map((v,i)=>v+(L[i]-v)*mx)),Ls,st,day:sp.day}}
const SUN={st:0};const SMAPN=1024;
/* round contact shadows only stand in when there are no real ones (around sunrise and sunset), so nothing has two */
/* a flyer's stand-in shadow: its outline from above (a narrow body and long thin wings) turned to its heading */
function shadowWing(x,y,hpx,span,ang,a=.3){a*=SUN.ok?Math.max(0,1-(SUN.st||0)/.2):1;if(a<=.01)return;const W=wpt(x,y,hpx),c=[.031,.094,.059];
 DSC.push(W[0],W[1]+.6,W[2],span,c[0],c[1],c[2],a,.13,ang+PI/2,0,1);DSC.push(W[0],W[1]+.6,W[2],span*.3,c[0],c[1],c[2],a*.8,.3,ang,0,1)}
/* a scorched patch where a meteor came down (k 0-1: how fresh; it fades over the last part) */
function scorch(x,y,k){if(k<=.01)return;const W=wpt(x,y,gz(x,y));DSC.push(W[0],W[1]+.6,W[2],23,.06,.045,.035,.55*k,1,0,0,1);DSC.push(W[0],W[1]+.62,W[2],15,.035,.028,.022,.75*k,1,0,0,1)}
function shadow(x,y,hpx,rx,col=[.031,.094,.059],a=.36){a*=SUN.ok?Math.max(0,1-(SUN.st||0)/.2):1;if(a<=.01)return;const W=wpt(x,y,hpx);DSC.push(W[0],W[1]+.6,W[2],rx*1.12,col[0],col[1],col[2],a,1,0,0,1)}
/* wakes: foam left on the water by anything moving through the sea. Moving things drop points at the bow; each point's
   two arms spread sideways as it ages, so together they draw a V that follows the real path, breaking up and dithering
   away, with churned foam down the middle once the body has passed. Still things send out faint broken ripples.
   b: bow ahead of centre, w: half-width where the arms start, l: life (s), r/q/g: ripple start radius, squash, growth (px) */
let WT=0;const WAKES=[],WKS={leeds:{b:30,w:6,l:2.7,r:17,q:.72,g:17},elasmo:{b:16,w:4,l:2.3,r:11,q:.72,g:14},krono:{b:27,w:6,l:2.5,r:15,q:.72,g:16},raft:{b:18,w:12,l:2.2,r:19,q:.82,g:12},swim:{b:5,w:2,l:1.3,r:4,q:.85,g:8}};
function wakeSrc(o,kind,ang){const c=WKS[kind],s=o.wk||(o.wk={x:o.x,y:o.y,t:WT,mt:-9,rt:WT+R()}),d=Math.hypot(o.x-s.x,o.y-s.y);
 if(d>2.5||WT<s.t){s.x=o.x;s.y=o.y;s.t=WT;s.mt=WT;return}
 if(d>=.14){const v=Math.min(4,Math.max(.5,d/Math.max(.02,WT-s.t))),h=c.b/TU;
  WAKES.push({x:o.x+Math.cos(ang)*h,y:o.y+Math.sin(ang)*h,a:ang,t:WT,w:c.w,sp:v*TU*.36,v:v*TU,l:c.l,sd:R(),k:0});s.x=o.x;s.y=o.y;s.t=WT;s.mt=WT}
 else if(WT-s.mt>.35&&WT>=s.rt){s.rt=WT+1.1+R()*.8;WAKES.push({x:o.x,y:o.y,a:ang,t:WT,w:c.r,q:c.q,g:c.g,l:1.7,sd:R(),k:1})}}
function drawWakes(){if(state!=='pause')WT+=rdt;const sy=-CLIFF*HU+.5;let j=0;
 /* nothing under the raft you ride: its wake shows in the open water round it, never in the gaps between its logs */
 const rr=P&&P.riding&&P.alive&&P.rx!=null,rc=rr?Math.cos(P.ra):0,rs=rr?Math.sin(P.ra):0,n0=DSC.length,
  under=(X,Z)=>{if(!rr)return false;const ex=X/TU-P.rx,ey=Z/TU-P.ry;return Math.abs(ex*rc+ey*rs)<DECK_L+.5&&Math.abs(-ex*rs+ey*rc)<DECK_W+.5};
 for(const w of WAKES){const e=WT-w.t,f=e/w.l;if(f>=1||f<0)continue;WAKES[j++]=w;const X=w.x*TU,Z=w.y*TU,ca=Math.cos(w.a),sa=Math.sin(w.a);
  if(w.k){const r=w.w+w.g*Math.pow(f,.7);DSC.push(X,sy,Z,r,.86,.97,1,(1-f)*.75,w.q+(1-w.q)*f,w.a,1-2.3/r,-2-w.sd*.99);continue}
  /* arms: solid overlapping dashes while fresh, so they read as lines and not as the sea's own sparkle; past halfway they
     break into gaps and dither out, and the foam cools from white to pale blue */
  const lat=w.w+w.sp*e,th=Math.atan2(w.sp,w.v),al=f<.55?1:1-(f-.55)/.45,cr=.97-f*.2,cg=1-f*.07,hl=2.7-f*.9,tk=f<.2?2.6:f<.5?2:1.5;
  for(const s of[-1,1]){if(f>.4&&(w.sd*(s+3)*7.31)%1<(f-.4)*1.1)continue;
   const jt=lat+((w.sd*(s+5)*3.7)%1-.5)*(1+f*2.2);DSC.push(X-sa*s*jt,sy,Z+ca*s*jt,hl,cr,cg,1,al,tk/hl,w.a-s*th,0,-1)}
  /* churned water down the middle */
  if(f<.5){const jl=(w.sd*13.7%1-.5)*(w.w*.9+w.sp*e*.5),r=1.4+(w.sd*5.3%1)*1.1;DSC.push(X-sa*jl,sy,Z+ca*jl,r,.93,.99,1,f<.25?1:1-(f-.25)/.25,1,0,0,-1)}}
 if(rr){let o=n0;for(let i=n0;i<DSC.length;i+=12){if(under(DSC[i],DSC[i+2]))continue;for(let q=0;q<12;q++)DSC[o+q]=DSC[i+q];o+=12}DSC.length=o}
 WAKES.length=j;if(j>2500)WAKES.splice(0,j-2500)}
const SEAT_H=7.5;/* how high the seat of the sitting log is (model units) */
/* a gate stands tall when a log or stone wall meets either of its ends; checked once a second */
function gateTall(p){if(!(now-(p.tT??-9)<1)){p.tT=now;const E=[[p.ax,p.ay],[p.bx,p.by]];p.tall=walls.some(w=>(w.k==='logw'||w.k==='stonew')&&!w.gone&&[[w.ax,w.ay],[w.bx,w.by]].some(([x,y])=>E.some(([u,v])=>Math.abs(x-u)+Math.abs(y-v)<.05)))}return p.tall}
/* the raft's own wake source (it keeps its state on the object) */
const RWO={x:0,y:0};
/* how much lighter each cliff level is (see FS_GROUND) */
let GLIFT=.12;
/* the food in your hand while you eat: the inventory's own model of it, small, at the hand (EATH, from the eat frames),
   turned with you; after the bite what's left is smaller, and once the hand has come down to the chest it's gone */
function eatFood(W,k,t){const k2=Math.min(7,k+1),T=EATH[(P.look||LOOK)==='woman'?1:0],a=T[k],b=T[k2];if(!a||!b||!MD.food)return;const md=MD.food[P.eatK]||MD.food.meat;if(!md)return;
 const u=(k+t)/8;if(u>.62)return;const h=[0,1,2].map(i=>a[i]+(b[i]-a[i])*t),c=Math.cos(P.ang),s=Math.sin(P.ang);
 const fx=h[0]+1+1.6*Math.min(1,Math.max(0,(h[1]-17)/4));/* held out in front of the hand, further forward as it nears the mouth, so it isn't lost in the face */
 SCL=u<EAT_B?.46:.32;pushM(md,0,-1,0,[W[0]+c*fx-s*h[2]*.6,W[1]+h[1]-1.4,W[2]+s*fx+c*h[2]*.6],P.ang+1.1);SCL=1}
function playerM(){/* your own figure goes in the player layer, nudged by the camera's fraction of a pixel so it never
 wobbles as it follows you; another player (co-op) is drawn with the world instead, on its pixel grid like a creature:
 in your layer it took your nudge and shivered as you moved */const rem=!!P.remote;R3.toP=rem?0:1;const W0=wpt(P.x,P.y,gz(P.x,P.y));const pk='p'+(P.skn>0?(P.iknife?'iknife':P.bknife?'bknife':P.knife?'knife':'fist'):P.mnt||P.hop>0||P.grab>0||P.eat>0||P.tune>0?'fist':P.tool||'fist'),ak=pk+gearK();if(ak!==pk&&!MD[ak])armBuild(pk);
 let W=W0,md=mset(ak)||mset(pk),fa=0,fb=-1,t=0,fl=0;
 /* a co-op friend of the other look: their own models once built (27 lookQ), till then this look's */
 {const lk=P.look&&P.look!==LOOK?P.look:null;if(lk){const k2=(MD[ak]?ak:pk)+'~'+lk;if(MD[k2])md=MD[k2];else lookQ(k2)}}
 if(P.riding&&P.alive&&mset('raft')){const RMD=P.rideGC&&MD.gcanoe||mset('raft');/* the Great Canoe or the raft (dg288) */const rx=P.rx??P.x,ry=P.ry??P.y,ra=P.ra??P.ang;/* rowing, the raft moves with you, so it goes in your layer; walking about on the deck it stays put, so it goes with the world on its pixel grid (in your layer it shimmered as you moved, dg211) */if(rem||!P.row){const tp=R3.toP;R3.toP=0;pushM(RMD,0,-1,0,snapW(wpt(rx,ry,gz(rx,ry))),ra,128);R3.toP=tp}else pushM(RMD,0,-1,0,wpt(rx,ry,gz(rx,ry)),ra,128);if(P.row!==0||Math.hypot(P.rvx||0,P.rvy||0)>.3){RWO.x=rx;RWO.y=ry;wakeSrc(RWO,'raft',ra)}}
 else if(P.alive&&!P.mnt&&!land(P.x,P.y)&&!tarAt(P.x,P.y))wakeSrc(P,'swim',P.ang);
 if(P.riding&&P.alive){W=[W0[0],W0[1]+(P.rideGC?8.6:4)*HU,W0[2]]}/* on the canoe's deck (dg289) */
 const swimD=!P.riding&&P.swim;if(!P.riding&&!P.mnt&&P.alive&&(P.wz||0)>.05)W=[W0[0],W0[1]-(P.wz+(P.drown>0?3.5:0)),W0[2]];
 if(P.jz>0)W=[W[0],W[1]+P.jz*HU,W[2]];
 if(P.riding&&P.row!==0&&P.alive&&P.atk<=0&&mset('prow')){md=mset('prow');if(P.look&&P.look!==LOOK){const k='prow~'+P.look;if(MD[k])md=MD[k];else lookQ(k)}if(P.mv)[fa,fb,t]=cyc(P.wp*6,6,0)}
 /* on your quetzalcoatlus: on its saddle, wherever the pose it was last drawn in has it (dinoM d.sk), tipping with it as it banks */
 else if(P.mnt&&P.alive&&mountOf(P)?.k==='quetz'){const m=mountOf(P),k=m.sk,h=flyH(m,gz(P.x,P.y))+(m.alt||0)+(m.qlift||0),fl2=m.alt>4,M=fl2?m3(Rz(m.pit||0),Rx(m.bank||0)):ID;let s=[1.2,6.2,0];if(k&&k[0]){const f=F=>F&&F.dec.find(d=>d.mk==='seat'),a=f(k[0]),b=f(k[1]);if(a)s=b?lrp(a.p,b.p,k[2]):a.p}
  s=mv(M,add(s,[.2,-7.4,0]));const c=Math.cos(P.ang),n=Math.sin(P.ang),w=wpt(P.x,P.y,h);W=[w[0]+c*s[0]-n*s[2],w[1]+s[1],w[2]+n*s[0]+c*s[2]];if(fl2)MROT=M;if(md.fr.length>PO.ride+7)[fa,fb,t]=fl2?cyc(P.it*1.6,4,PO.ride+4):cyc(P.it*1.4,4,PO.ride);else fa=PO.rise+2}
 /* astride your mount: up with its back, wherever the stride has it */
 else if(P.mnt&&P.alive){const m=mountOf(P),[u,v]=m?seatOf(m):[SEAT_UP,.6],run=P.mv&&P.run;if(md.fr.length>PO.ride+7)[fa,fb,t]=run?cyc((m?m.wp:P.wp)*8,4,PO.ride+4):cyc(P.mv?(m?m.wp:P.wp)*8:P.it*1.4,4,PO.ride);else fa=PO.rise+2;W=[W[0]+Math.cos(P.ang)*v,W[1]+u,W[2]+Math.sin(P.ang)*v]}
 else if(P.sit&&P.alive){fa=PO.rise+2;W=[W[0],W[1]+SEAT_H,W[2]]}
 /* asleep: the getting-up frames backwards as you lie down, then flat */
 else if(P.slp>0&&P.alive){const u=Math.min(4,Math.max(0,(P.slp-SLEEP_LIE)/LAYD_T*4)),k=Math.floor(u);fa=PO.rise+k;if(k<4){fb=fa+1;t=u-k}}
 else if(P.wake>0){const u=Math.max(0,1-P.wake/RISE_T);let k=0;while(k+1<RK.length&&u>=RK[k+1][0])k++;const[t0,f0]=RK[k],nx=RK[k+1]||[1,-1];
  fa=PO.rise+f0;fb=nx[1]<0?PO.idle:nx[1]===f0?-1:PO.rise+nx[1];t=fb<0?0:sm((u-t0)/(nx[0]-t0))}
 else if(!P.alive){const k=pick(DTT,P.dying);fa=PO.die+k;if(k<DTT.length-1){fb=fa+1;t=Math.min(1,(P.dying-DTT[k])/(DTT[k+1]-DTT[k]))}}
 else if(P.atk>0){const u=1-P.atk/.3,k=pick(ATT,u);fa=(P.atkD&&md.fr.length>PO.actd+7?PO.actd:PO.act)+k;if(k<ATT.length-1){fb=fa+1;t=(u-ATT[k])/(ATT[k+1]-ATT[k])}}
 else if(P.climb&&P.climb.off&&P.alive)[fa,fb,t]=cyc(P.wp*8,8,PO.walk);/* stepping in off the lip at the top */
 else if(P.climb&&P.alive)[fa,fb,t]=cyc(P.climb.h*8/20,8,PO.climb);/* a full cycle (both hands) every 20 px climbed */
 else if(P.tune>0){/* the flute, held up to the mouth */fa=PO.eat+3;fb=PO.eat+4;t=.5+.35*Math.sin(P.it*5);fluteM(W)}
 else if(P.eat>0){const q=(1-P.eat/EAT_T)*8,k=Math.min(7,Math.floor(q));fa=PO.eat+k;fb=k<7?fa+1:-1;t=q-k;eatFood(W,k,t)}
 else if(P.grab>0){const q=(1-P.grab/GRAB_T)*5,k=Math.min(4,Math.floor(q));fa=PO.grab+k;fb=fa+1;t=q-k}
 else if(P.shk>0)[fa,fb,t]=cyc((SHK_T-P.shk)*7,4,PO.shake);
 else if(P.skn>0)[fa,fb,t]=cyc((SKN_T-P.skn)*5.5,4,PO.skin);
 else if(P.hurt>0&&P.hurt<=.22)fa=PO.hurt+(P.hurt<.09?1:0);
 else if(swimD&&P.alive)[fa,fb,t]=cyc(P.mv?P.wp*3.2:P.it*1.1,8,PO.swim);
 /* in the air: legs tucked mid-stride going up, reaching down coming in */
 else if(P.jz>0&&!P.perch){fa=PO.run+(P.jv>0?1:3);fb=PO.run+(P.jv>0?2:4);t=.5}/* standing on a lookout's cap is not in the air */
 else if(P.mv)[fa,fb,t]=cyc(P.wp*8,8,PO[P.gait]);else[fa,fb,t]=cyc(P.it*2.6,8,PO.idle);
 if(P.alive&&P.hurt>.22)fl|=8;if(!P.riding&&!P.mnt&&!land(P.x,P.y))fl|=wetFl(P.x,P.y);if(P.alive&&P.iv>0&&Math.floor(P.iv*24)%2)fl|=64;
 let pa=P.ang;{const H=hopDraw(P,W,pa);if(H){W=H.W;pa=H.a;if(md.fr.length>PO.ride+7){fa=H.fa;fb=H.fb;t=H.t}}}
 MSWAP=charPalette(P);try{pushM(md,fa,fb,t,rem?snapW(W):W,pa,fl)}finally{MSWAP=null;MROT=null;R3.toP=0}return W}
/* the bone flute at the mouth, slanting down to the hand */
function fluteM(W){const T=EATH[(P.look||LOOK)==='woman'?1:0],h=T&&T[3];if(!h||!MD.flute)return;const c=Math.cos(P.ang),s=Math.sin(P.ang),x=h[0]+1.4;pushM(MD.flute,0,-1,0,[W[0]+c*x-s*h[2]*.5,W[1]+h[1]+.4,W[2]+s*x+c*h[2]*.5],P.ang)}
/* flying, the camera looks at a point between you and the ground under you, so you see where you'd come down. Eased, and over a
   smoothed ground, so a cliff edge passing underneath doesn't jolt it */
/* (from behind, it looks further ahead: you sit a little below the middle of the screen) */
let FCZ=0,FCB=0;function flyCam(){const d=P.fly?mountOf(P):null,g=gz(P.x,P.y),h=d?flyH(d,g)-g+(d.alt||0):0;FCB+=((FLYCAM&&d?1:0)-FCB)*(1-Math.exp(-2.2*rdt));const z=d?h*(.66+.34*FCB)+30*FCB*Math.min(1,(d.alt||0)/40):0;return FCZ=P.fly||FCZ>.5?z||FCZ*Math.exp(-6*rdt):0}
/* a flame sprite at a world point, drawn in front of whatever it's on (near: world units toward the camera) */
function flameAt(W,tier,ph,near=0){const fl=SPR.flame[tier][Math.floor(now*12+ph*7)%8],b=R3.b;BBB.push(W[0]+b[0]*near,W[1]+b[1]*near,W[2]+b[2]*near,...bbRect(fl))}
/* a creature set alight by a fire arrow: flames along its back, more of them on a big one */
function burnM(d,h){const n=d.r>.7?4:d.r>.4?3:2,c=Math.cos(d.ang),s=Math.sin(d.ang),top=h+(d.sp.fly?d.alt:(d.sp.hz||16)*(d.bsz||1)*.5);
 for(let i=0;i<n;i++){const u=(i-(n-1)/2)/n*2*Math.min(1.1,d.r*1.1);flameAt(wpt(d.x+c*u,d.y+s*u,top+(i%2)*2),d.r>.7&&i%2?0:d.r>.4?1:2,i+(d.ph||0),(d.r+.3)*TU)}
 if(R()<rdt*14)parts.push({x:d.x+(R()-.5)*d.r,y:d.y+(R()-.5)*d.r,z:(d.sp.fly?d.alt:(d.sp.hz||16)*.7),vx:0,vy:0,vz:12+R()*10,g:-5,l:.4+R()*.4,col:R()<.5?'#ffd24a':'#ff7a26',s:1,pt:1})}
/* what else gives light at night: burning creatures and fire arrows in flight (up: how far above the ground, r: reach) */
/* the ! over a tame compy that has seen a hunter (09 tameWatch): it pops up, then holds. If the compy is off the screen it
   waits at the edge on that side, so you know with the sound off too. Drawn over the night. at: tile to screen pixels */
function warnMarks(at){if(state==='title')return;for(const d of dinos){if(!(d.wrn>0)||!d.tame||!live(d))continue;const[X0,Y0]=at(d),im=textSpr('!','#ffd24a'),e=WARN_T-d.wrn,s=e<.08?1:e<.18?3:2,w=im.width*s,h=im.height*s,
  off=X0<2||X0>pbW-2||Y0<4||Y0>pbH+8,X=off?Math.max(w+3,Math.min(pbW-w-3,X0)):X0,Y=off?Math.max(pbH*.24+h,Math.min(pbH*.72,Y0)):Math.max(h+2,Y0-(d.sp.hz||9)-7);px.globalAlpha=Math.min(1,d.wrn/.3);px.drawImage(im,Math.round(X-w/2),Math.round(Y-h),w,h)}px.globalAlpha=1}
function burning(){const L=[];for(const a of arrows)if(a.b===3)L.push({x:a.x,y:a.y,up:12,r:34});for(const d of dinos)if(d.burn>0&&!d.dying&&(!d.sp.fly||d.alt<60))L.push({x:d.x,y:d.y,up:d.sp.fly?d.alt:(d.sp.hz||16)*.6,r:52+d.r*20});eruLights(L);return L}
function dinoM(d){const md=MD[d.mdk||d.k]||MD[d.k];if(!md)return;/* your young quetzalcoatlus (39) */const YP=d.k==='quetz'&&d.baby?qyPose(d):null;if(YP&&d.dying>1.1&&Math.floor(d.dying*14)%2)return;const wet=!d.sp.aq&&!d.sp.fly&&!land(d.x,d.y),dep=wet?Math.min(1,Math.max(0,-SDw(d.x,d.y))/1.2):0,h=d.sp.aq?-CLIFF-(d.dep||0)*(SUBM[d.k]?SUBM[d.k].D:0)*(d.bsz||1):d.sp.fly?flyH(d,gz(d.x,d.y)):gz(d.x,d.y)-(d.sink||0),/* the hit flinch's jolt: the body is knocked back a touch (up to about a sixth of a tile for a small creature) */
 fj=d.fl&&d.fl.e<FLINCH_T?flinchAmt(d.fl.e)*d.fl.k*.16:0,
 W=(R3.toP?v=>v:snapW)(wpt(d.x+(fj?d.fl.x*fj:0),d.y+(fj?d.fl.y*fj:0),h+(d.sp.fly?d.alt+(d.qlift||0):YP?YP.z:0)-dep*(md.h?md.h/HU*.32:8)));let fa,fb=-1,t=0;
 if(YP){({fa,fb,t}=YP);if(YP.legs){const[a,b,q]=cyc(d.wp*8,8,QF.walk);LEGS=[md.fr[a],md.fr[b],q,1]}}
 else if(d.k==='quetz'){const gr=d.alt<.5&&(d.st==='stalk'||d.st==='forage'||d.st==='roost');
  if(d.dying)fa=QF.die+(d.down?1:0);else if(d.st==='descend'&&d.alt<QLA&&!(d.flap>0&&d.alt>QLA*.7)){const p=Math.min(1.999,qLandU(d.alt)*2),i=Math.floor(p);fa=QF.launch+5-i;fb=fa-1;t=p-i}
  else if(gr&&d.ldT!=null&&d.ldT<.7&&!(d.bite>0)){const L=QF.launch,u=d.ldT;if(u<.35){fa=L+3;fb=L;t=sm(u/.35)}else{fa=L;fb=QF.idle;t=sm((u-.35)/.4)}}
  /* (the first frame after it decides to go, before the take-off has run once, counts as the start of it) */
  else if(d.st==='takeoff'&&(d.lt??(d.alt<.5?0:9))<QLT){const L=QF.launch,u=d.lt??0,sm2=x=>x*x*(3-2*x);
   if(u<.6)[fa,fb,t]=cyc(d.wp*8,8,QF.walk);else if(u<.85){fa=QF.walk+(d.lwf||0);fb=L;t=sm2((u-.6)/.25)}else if(u<1)fa=L;
   else if(u<1.18){fa=L;fb=L+1;t=sm2((u-1)/.18)}else if(u<1.36){fa=L+1;fb=L+2;t=sm2((u-1.18)/.18)}else{const p=Math.min(3.999,(u-1.36)/(QLT-1.36)*4),i=Math.floor(p);fa=L+2+i;fb=fa+1;t=p-i}}else if(gr){if(d.bite>0)fa=QF.atk+Math.min(3,Math.floor((1-d.bite/.45)*4));else if(d.mv)[fa,fb,t]=cyc(d.wp*8,8,QF.walk);else[fa,fb,t]=cyc(d.it*2.5,4,QF.idle)}
  else if(d.flap>0)[fa,fb,t]=cyc(d.wp*8,8,0);else[fa,fb,t]=cyc(now*1.2+d.ph,2,QF.glide);
  if(d.tame)d.sk=[md.fr[fa],fb>=0?md.fr[fb]:null,t]}
 else if(d.k==='bear'&&d.zz>0&&!d.dying&&md.fr.length>FL.slp){/* asleep, or on its way up or down */const S=Math.floor(now*1.1+d.ph)%4;if(d.zz>=1){fa=FL.slp+S;fb=FL.slp+(S+1)%4;t=(now*1.1+d.ph)%1}else{fa=d.mv?FL.run:FL.idle;fb=FL.slp;t=sm(d.zz)}}
 else if(d.sp.fly&&!d.dying&&(d.st==='eat'||d.st==='roost'))fa=PTF_PERCH+(d.bite>0?1:0);/* on the ground: wings folded (pecking while it bites) */
 else if(d.sp.fly){if(d.dying){if(d.down){if(d.dying>1.9&&Math.floor(d.dying*14)%2)return;fa=13}else fa=12+(Math.floor(d.dying*8)%2)}
  else if(d.st==='dive')fa=10+(Math.floor(now*6)%2);else if(d.flap>0||d.st==='climb')[fa,fb,t]=cyc(d.wp*8,8,0);else fa=8+(Math.floor(now*1.5+d.ph)%2)}
 else{const F=d.sp.aq?FA:FL;d.vocOn=0;
  if(d.dying&&d.flt)return;/* a sea animal's body is its floating carcass now (dg204) */
  if(d.dying){const q=d.dying/.12,k=Math.min(3,Math.floor(q));fa=F.die+k;if(k<3){fb=fa+1;t=q-k}if(d.dying>1.1&&Math.floor(d.dying*14)%2)return}
  else if(!d.mv&&d.k==='para'&&d.own&&(d.rU=Math.max(0,Math.min(1,(d.rU||0)+(ridden(d)?rdt:-rdt)/.35)))>0){/* a rider up: head up, not grazing (it comes up as you get on, and goes down again after) */fa=F.atk;if(d.rU<1){[fa]=cyc(d.it*3.5,4,F.idle);fb=F.atk;t=sm(d.rU)}}
  else if(d.k==='mammoth'&&d.call>0&&md.fr.length===FRM.length){/* (its trumpet: the trunk goes up, and down again) */[fa]=d.mv?cyc(d.wp*8,8,gaitF(d,F)):cyc(d.it*3.5,4,F.idle);fb=FRM.length-1;t=sm(Math.max(0,Math.min(1,d.call/.25,(TRM_UP-d.call)/.2)))}
  else if(d.vocOn=vocPose(d)){[fa,fb,t]=d.mv?cyc(d.wp*8,8,gaitF(d,F)):cyc(d.it*3.5,4,F.idle);fb=d.k==='bronto'&&md.fr.length===FRB.length?FRB.length-1:F.atk+d.vocF;t=d.vocA}
  else if(d.k==='bronto'&&d.call>0&&md.fr.length===FRB.length){/* (calling with the sound off, and either side of the sound) */[fa]=d.mv?cyc(d.wp*8,8,gaitF(d,F)):cyc(d.it*3.5,4,F.idle);fb=FRB.length-1;t=sm(Math.max(0,Math.min(1,(d.call-.25)/.25,(.9-d.call)/.2)))}
  else if(d.call>0)fa=F.atk+Math.min(3,Math.floor((1-Math.min(d.call,.9)/.9)*4));else if(d.frz>0){fa=F.idle;fb=F.idle;t=0}else if(d.st==='dig'){/* (a tame compy digs nose down, dirt flying out behind) */if(d.tame&&md.fr.length>FL.eat){[fa,fb,t]=cyc(now*3,4,FL.eat);if(R()<rdt*26)parts.push({x:d.x+Math.cos(d.ang)*.12,y:d.y+Math.sin(d.ang)*.12,z:2,vx:-Math.cos(d.ang)*(.5+R()*.8)+(R()-.5)*.5,vy:-Math.sin(d.ang)*(.5+R()*.8)+(R()-.5)*.5,vz:16+R()*14,g:70,l:.45+R()*.25,col:DIRT(tile(Math.floor(d.x),Math.floor(d.y))),s:R()<.6?2:1,pt:1})}else[fa,fb,t]=cyc(now*2.2,4,F.atk)}else if(d.ram&&d.ram.st==='warn'){fa=F.idle;fb=F.atk;t=.5+.5*Math.sin(now*11)}else if(d.bw&&d.bw.st==='warn'&&!d.mv){fa=F.atk;if(d.toss>0){fb=F.atk+1;t=Math.sin(Math.min(1,(.5-d.toss)/.5)*PI)*.85}else{fb=F.idle;t=.2+.1*Math.sin(now*3)}}else if(d.tw>0)fa=F.atk;else if(d.wind>0&&d.wmv&&d.wrun){/* biting on the run: the legs keep going and the head comes up into the bite at the end (the whole
   wind-up uses the running pose, even if it stops short, so it doesn't jump between poses) */[fa,fb,t]=cyc(d.wp*8,8,F.run);const u=d.wind/(d.sp.wind||.4);if(u<.45){fb=F.atk;t=Math.min(1,(.45-u)/.3)}}else if(d.wind>0&&d.k==='bronto'){/* the stomp: first eases from the pose it was in (walking or standing) into the start of the rear, then rears up through the wind-up, highest just before the feet come down */const p=1-d.wind/d.sp.wind;if(p<.25){fa=d.bLF??F.idle;fb=F.atk;t=sm(p/.25)}else{fa=F.atk;fb=F.atk+1;t=Math.min(1,(p-.25)/.6)}}else if(d.wind>0)fa=F.atk;else if(d.eatT>0&&!d.sp.aq&&md.fr.length>FL.eat)[fa,fb,t]=cyc(d.eatPh*2.2,4,FL.eat);else if(d.bite>0)fa=F.atk+1+Math.max(0,Math.min(2,Math.floor((1-d.bite/.3)*3)));
  /* straight out of a bite into the run: ease from the end of the bite into the stride */
  else if(d.mv&&d.rec>0){[fa,fb,t]=cyc(d.wp*8,8,d.run?F.run:0);fb=F.atk+3;t=Math.min(1,d.rec/.2)}
  else if(d.mv||d.pivT>0)[fa,fb,t]=cyc(d.wp*8,8,d.mv?gaitF(d,F):0);else[fa,fb,t]=cyc(d.it*3.5,4,F.idle);
  if(d.k==='bronto'&&!(d.wind>0)&&!(d.bite>0))d.bLF=t>.5&&fb>=0?fb:fa;/* the pose a stomp eases out of */
  /* easing into and out of feeding: the head comes down to the food and lifts back up (about half a second each way)
     instead of snapping between the feeding pose and standing */
  if(md.fr.length>FL.eat&&!d.sp.aq&&!d.dying){const dd=Math.min(.1,Math.max(0,now-(d.eDT??now)));d.eDT=now;
   const busy=d.call>0||d.vocOn||d.tw>0||d.wind>0||(d.bite>0&&!(d.eatT>0)),eating=d.eatT>0&&!busy;
   if(busy)d.eW=0;
   else if(eating){d.eLF=t>.5&&fb>=0?fb:fa;d.eW=Math.min(1,(d.eW||0)+dd/.4);if(d.eW<1){const st=d.mv?Math.floor(((d.wp*8)%8+8)%8):F.idle;fb=d.eLF;fa=st;t=sm(d.eW)}}
   else if(d.eW>0){d.eW=Math.max(0,d.eW-dd/.55);const nf=t>.5&&fb>=0?fb:fa;fa=d.eLF??FL.eat+3;fb=nf;t=1-sm(d.eW)}}}
 if(traceAnimals()){d.dbgFa=fa;d.dbgFb=fb;d.dbgOk=!!md.fr[fa];d.dbgMd=d.mdk||d.k;{const q=prjW(W);d.dbgX=Math.round(q[0]);d.dbgY=Math.round(q[1]);d.dbgH=+W[1].toFixed(1)}}
 /* biting on the run (the wind-up, the bite and the step back into the stride), or calling on the move: the legs keep going */
 if(!d.sp.aq&&!d.sp.fly&&!d.dying&&((d.wind>0&&d.wmv&&d.wrun)||(d.bite>0&&d.bru>0)||(d.rec>0&&d.mv)||((d.vocOn||d.call>0)&&d.mv))){const[la,lb,lt]=cyc(d.wp*8,8,d.vocOn||d.call>0||d.trot?gaitF(d,FL):FL.run),A0=md.fr[la],B0=md.fr[lb],A1=md.fr[fa];
  if(A0&&A1&&A0.n===A1.n)LEGS=[A0,B0&&B0.n===A0.n?B0:null,lt,FOURLEG[d.k]];
  /* (a parasaurolophus's honk is built of other parts than its stride: it just goes on running) */else if(d.call>0&&d.mv&&A0)[fa,fb,t]=[la,lb,lt]}
 SCL=d.bsz||1;if(d.fl){const e=d.fl.e;if(e<FLINCH_T){const a=flinchAmt(e)*d.fl.k*.5;LEAN=[d.fl.x*a,d.fl.y*a,(d.sp.hz||20)*(d.bsz||1)*1.1,1.4]}else d.fl=null}if(d.dz>0&&!d.dying&&!LEAN)dazeSway(d,rdt);const tip=digTilt(d,rdt);
 MROT=tip?Rz(-tip):YP?Math.abs(YP.pit)+Math.abs(YP.rol)>.01?m3(Rz(YP.pit),Rx(YP.rol)):null:d.k==='quetz'&&(Math.abs(d.bank||0)+Math.abs(d.pit||0))>.01?m3(Rz(d.pit||0),Rx(d.bank||0)):d.sp.aq&&!d.dying&&Math.abs(d.pch||0)>.01?Rz(d.pch):null;/* a sea creature noses up rising, down diving (dg210) */
 /* the elasmosaurus underwater swims with its neck out ahead: its 'dive' frames, blended in by d.nk (dg210) */
 if(d.k==='elasmo'&&d.nk>.01&&!d.dying&&md.fr.length>FA.dive+7){const sw=x=>x>=0&&x<8;if(sw(fa)&&(fb<0||sw(fb))){if(d.nk>.99){fa+=FA.dive;if(fb>=0)fb+=FA.dive}else{fb=fa+FA.dive;t=d.nk}}
  else if(fa>=FA.idle&&fa<FA.idle+4){const[a2]=cyc(d.it*2,8,FA.dive);if(d.nk>.99){fa=a2;fb=-1;t=0}else{fb=a2;t=d.nk}}
  else if(fa>=FA.atk&&fa<FA.atk+4){fb=FA.dive+(fa-FA.atk)*2;t=d.nk}}/* striking with the neck still part-way out: the strike blends from the underwater pose, no jump (dg215) */const L0=traceAnimals()?[nI,nI2,nI3]:null;if(L0)d.dbgI0=oid+1;pushM(md,fa,fb,t,W,d.ang,(d.hurt>0?8:0)|(d.sp.aq?128:wet?wetFl(d.x,d.y):0)|apexF(d)|(d.fad>0&&d.sp.aq?Math.min(31,Math.round(d.fad*31))<<16:0)/* the ending's swimmers fading into the deep (dg300) */);if(L0)d.dbgI1=oid;SCL=1;MROT=null;LEGS=null;LEAN=null;
 if(d.burn>0&&!d.dying)burnM(d,h);
 if(L0)dbgList(d,L0);
 if((d.sp.aq||wet&&!tarAt(d.x,d.y))&&!(d.dying>1.1)&&!(d.dep>.12))wakeSrc(d,d.sp.aq?d.k:'swim',d.ang);
 if(d.carry>0&&MD.compy&&!(d.carry<1&&Math.floor(d.carry*14)%2))pushM(MD.compy,FL.die+3,-1,0,snapW(wpt(d.x,d.y,h+d.alt-7)),d.ang+PI/2);
 if(!d.sp.aq&&!wet){if(d.sp.fly&&d.alt>=.5&&!d.dying)shadowWing(d.x,d.y,gz(d.x,d.y),d.k==='quetz'?Math.max(24,44-d.alt/7):Math.max(8,15-d.alt/10),d.ang,d.k==='quetz'?.3:.26);
  else shadow(d.x,d.y,gz(d.x,d.y),d.k==='quetz'?d.sp.sh:d.sp.fly?Math.max(2,6-d.alt/14):d.sp.sh*(d.dying?1.2:1))}}
/* does any part of this model, nearer the camera than the player, sit over the window round the player on screen?
   Marks which window samples it covers (COV), so the frame knows how thickly the player is hemmed in */
const PSAMP=[[-5,-25],[0,-25],[5,-25],[-5,-17],[0,-17],[5,-17],[-5,-9],[0,-9],[5,-9],[-4,-2],[4,-2]];
/* the see-through window: a circle of WIN pixels round the player's middle */
const WIN=40;for(const rr of[14,27,WIN])for(let k=0;k<10;k++){const a=k/10*TAU+rr*.1;PSAMP.push([Math.cos(a)*rr,-13+Math.sin(a)*rr])}
const COV=new Uint8Array(PSAMP.length);
function occl(md,f,W,PW,pX,pY,ang=0){const A=md&&md.fr[f];if(!A)return false;const{r,u,b}=R3,pz=dot3(b,PW)-20,D=A.D,n=PSAMP.length,ca=Math.cos(ang),sa=Math.sin(ang);let hit=false;
 const S=SCL;for(let i=0;i<A.n;i++){const k=i*16,c=[W[0]+(ca*D[k]-sa*D[k+2])*S,W[1]+D[k+1]*S,W[2]+(sa*D[k]+ca*D[k+2])*S];if(dot3(b,c)<=pz)continue;
  let hx=0,hy=0;for(let j=0;j<3;j++){const q=k+3+j*3,a=[(ca*D[q]-sa*D[q+2])*S,D[q+1]*S,(sa*D[q]+ca*D[q+2])*S];hx+=dot3(r,a)**2;hy+=dot3(u,a)**2}hx=Math.sqrt(hx)+.5;hy=Math.sqrt(hy)+.5;
  const X=dot3(r,c)-R3.bx,Y=-dot3(u,c)-R3.by;if(Math.abs(X-pX)>hx+WIN+2||Math.abs(Y-(pY-13))>hy+WIN+2)continue;
  for(let s=0;s<n;s++){const dx=(pX+PSAMP[s][0]-X)/hx,dy=(pY+PSAMP[s][1]-Y)/hy;if(dx*dx+dy*dy<=1){COV[s]=1;hit=true}}}
 return hit}
const FADE_LV=a=>a>.95?0:a>.68?32:a>.38?64:96;
function propM(p,PW,pX,pY){if(p.gone)return;R3.cur=p;let W=wpt(p.x,p.y,gz(p.x,p.y));if(p.sh>0){const s=Math.sin(p.sh*70)>0?1:-1;W=[W[0]+R3.r[0]*s,W[1],W[2]+R3.r[2]*s]}
 /* trees over the window go to the cut layer at full strength; how much shows through is decided per pixel later */
 const fade=(md,f,ang=0)=>md&&PW&&P.alive&&Math.abs(p.x-P.x)+Math.abs(p.y-P.y)<9&&occl(md,f,W,PW,pX,pY,ang)?1024:0;
 switch(p.k){
 case'tree':{if(tcSkip(p))break;const st=mset(p.ts||'tree'),md=st&&st[p.v%st.length];const ra=treeA(p),S=treeS(p);SCL=S;if(p.hp<=0){const sm=p.ts==='anc'&&MD.astump?MD.astump:p.ts==='dead'&&MD.dstump?MD.dstump[[0,1,0,2,2,0][p.v%6]]:p.ts==='cyp'&&MD.cstump?MD.cstump:MD.stump;pushM(sm,0,-1,0,W,ra);felledM(p,md,0,W,ra);SCL=1;return}if(!st){SCL=1;return}
  {const[a,b,t]=cyc(now*.9+p.ph,4,0);LEAN=LEANW(p,(md.h||40)*S,0);pushM(md,a,b,t,W,ra,fade(md,a,ra));LEAN=null}SCL=1;shadow(p.x,p.y,gz(p.x,p.y),17*S);break}
 case'palm':{if(tcSkip(p))break;const st=MD.palm,S=treeS(p),ra=treeA(p);SCL=S;if(p.hp<=0){pushM(MD.stump,1,-1,0,W,ra);if(st)felledM(p,st[p.v%3],0,W,ra);SCL=1;return}if(!st){SCL=1;return}const md=st[p.v%3],co=Math.min(3,p.co)*4;
  {const[a,b,t]=cyc(now*.8+p.ph,4,co);LEAN=LEANW(p,(md.h||40)*S,1);pushM(md,a,b,t,W,ra,fade(md,a,ra));LEAN=null}SCL=1;shadow(p.x,p.y,gz(p.x,p.y),11*S);break}
 case'therm':{if(p.gy){if(p.er>0&&MD.gcol){const u=Math.min(1,(GEY_T-p.er)*1.6,p.er*.8);SCL=Math.max(.05,u);pushM(MD.gcol,Math.floor(now*9)%3,-1,0,W,now*.7);SCL=1}break}/* a geyser: only its eruption */const md=MD.therm&&MD.therm[thermV(p)];if(!md)return;SCL=p.sz;pushM(md,0,-1,0,W,p.ang||0);SCL=1;break}
 case'cvm':if(MD.cvm)pushM(MD.cvm,0,-1,0,W,p.ang);break;
 case'cvs':if(MD.cvs){SCL=p.sz;pushM(MD.cvs[p.v],0,-1,0,W,p.ph);SCL=1;shadow(p.x,p.y,0,8*p.sz)}break;
 case'cvb':if(MD.cvb)pushM(MD.cvb[p.v],0,-1,0,W,p.ang);break;
 case'rock':{const st=mset(p.rs||'rock');if(!st)return;pushM(st[p.v%3],p.amt>=4?0:p.amt>=2?1:p.amt>=1?2:3,-1,0,W,0);if(p.amt>0)shadow(p.x,p.y,gz(p.x,p.y),9);break}
 case'bush':{const md=MD.bush&&MD.bush[p.v%3];if(!md)return;pushM(md,0,-1,0,W,0,0,false);shadow(p.x,p.y,gz(p.x,p.y),9);
  let k=0;for(const d of md.fr[0].dec){if(!d.mk)continue;if(k++>=p.be)break;DB.push(W[0]+d.p[0],W[1]+d.p[1],W[2]+d.p[2],.91,.22,.29,2,2)}break}
 case'fire':{pushM(MD.fire,p.fuel>0?0:1,-1,0,W,0);pushM(MD.fireF,0,-1,0,W,0);/* food on the fire: raw on the spit while cooking, roasted when it's ready */if((p.ck&&p.ck.length)||(p.dn&&p.dn.length))pushM(MD.spit,p.ck&&p.ck.length?1:0,-1,0,W,0);
  if(p.fuel>0){const tier=p.fuel>90?0:p.fuel>35?1:2,fl=SPR.flame[tier][Math.floor(now*12+p.ph)%8],r=bbRect(fl);BBB.push(W[0],W[1]+1,W[2],...r);
   DSC.push(W[0],W[1]+.5,W[2],22,1,.6,.24,.22+Math.sin(now*9+p.ph)*.05,1,0,0,1)}else shadow(p.x,p.y,gz(p.x,p.y),10);break}
 case'raft':pushM(p.gc&&MD.gcanoe?MD.gcanoe:MD.raft,0,-1,0,W,p.ang||0,128);wakeSrc(p,'raft',p.ang||0);break;
 case'dlog':{if(p.taken)return;if(MD.dlog)pushM(MD.dlog,0,-1,0,W,p.ang||0);shadow(p.x,p.y,gz(p.x,p.y),8);break}
 case'arrow':{if(p.taken||!MD.arrowF)return;pushM(MD.arrowF,0,-1,0,[W[0],W[1]+.8,W[2]],p.ang||0);break}
 case'torch':{if(MD.torchP)pushM(MD.torchP,p.tar?1:0,-1,0,W,0);if(p.fuel>0){const fl=SPR.flame[p.tar?1:2][Math.floor(now*12+p.ph)%8],r=bbRect(fl);BBB.push(W[0],W[1]+11,W[2],...r)}break}
 case'crat':{if(!MD.crat)return;scorch(p.x,p.y,1);pushM(MD.crat,0,-1,0,W,p.ang||0);break}
 case'mtr':{if(p.taken||!MD.mtr)return;pushM(MD.mtr,0,-1,0,W,p.ang||0);shadow(p.x,p.y,gz(p.x,p.y),5);break}
 case'stick':case'stones':{if(p.taken)return;const st=MD[p.k];if(!st)return;pushM(st[p.v%3],0,-1,0,W,p.ang||0);shadow(p.x,p.y,gz(p.x,p.y),p.k==='stick'?6:4);break}
 case'coco':{if(p.taken||!MD.cocoI)return;const t=now-p.t0,g=520,zg=gz(p.x,p.y),z0=p.z0??zg,tf=Math.sqrt(2*Math.max(0,z0-zg)/g);let x=p.x,y=p.y,z=zg,spin=0;
  if(t<tf){const u=t/tf;x=p.x0+(p.x-p.x0)*u;y=p.y0+(p.y-p.y0)*u;z=z0-.5*g*t*t;spin=t*9}
  else{const u=t-tf,bt=.22;if(u<bt)z=zg+Math.max(0,(g*bt/2)*.5*u-(g*.5/2)*u*u);if(!p.thud){p.thud=1;puff(p.x,p.y,'dust');nSndAt('coconut_land',p.x,p.y,14,.6)}}
  pushM(MD.cocoI,0,-1,0,snapW(wpt(x,y,z)),p.ang+spin);shadow(p.x,p.y,zg,3);break}
 case'spike':pushM(MD.spike,0,-1,0,W,(p.d||0)*PI/4);shadow(p.x,p.y,gz(p.x,p.y),9);break;
 case'logw':pushM(MD.logw,0,-1,0,W,(p.d||0)*PI/4);shadow(p.x,p.y,gz(p.x,p.y),9);break;
 case'stonew':pushM(MD.stonew,0,-1,0,W,(p.d||0)*PI/4);shadow(p.x,p.y,gz(p.x,p.y),9);break;
 case'bgate':{if(!MD.bgate)break;const[f,a]=bgateFr(p);pushM(MD.bgate,f,-1,0,W,a);shadow(p.x,p.y,gz(p.x,p.y),9);break}
 case'gate':pushM(MD.gate,Math.round((p.open||0)*2)+(gateTall(p)?3:0),-1,0,W,(p.d||0)*PI/4);shadow(p.x,p.y,gz(p.x,p.y),9);break;
 case'bundle':pushM(MD.bundle,0,-1,0,W,p.ang||0);shadow(p.x,p.y,gz(p.x,p.y),4);break;
 case'basket':pushM(MD.basket,Math.round((p.lid||0)*3),-1,0,W,p.ang||0);shadow(p.x,p.y,gz(p.x,p.y),5);break;
 case'hole':if(MD.hole)pushM(MD.hole,p.sand?1:0,-1,0,W,p.v*.5);break;
 case'imnd':if(MD.imnd){scorch(p.x,p.y,.55);pushM(MD.imnd,Math.max(0,Math.min(2,3-(p.hp|0))),-1,0,W,p.ang||0);shadow(p.x,p.y,gz(p.x,p.y),8)}break;
 case'nbox':if(MD.nbox){const a=p.ang||0;pushM(MD.nbox,0,-1,0,W,a);shadow(p.x,p.y,gz(p.x,p.y),9);
  if(MD.egg){const c=Math.cos(a),s=Math.sin(a),at=(u,v,y)=>[W[0]+u*c-v*s,W[1]+y,W[2]+u*s+v*c];
   if(p.inc){SCL=horned(p.ik)?1.2:p.ik==='para'?1.05:.75;const n=Math.min(p.inc,4),q=n>1?SCL*(n>2?2.7:2.1):0;for(let i=0;i<n;i++){const t=i/n*TAU+.6;pushM(MD.egg,0,-1,0,at(Math.cos(t)*q,Math.sin(t)*q,6.2),a+i*1.7)}SCL=1}
   for(let i=0;i<Math.min(p.eggs|0,6);i++){const t=i/6*TAU+.4,r=p.inc?3:i?2.6:0;pushM(MD.egg,0,-1,0,at(Math.cos(t)*r,Math.sin(t)*r,6),a+i)}}}break;
 case'lmskel':case'lmtusk':case'lmlook':case'lmtar':case'lmrook':lmDraw(p,W);break;
 case'tablet':{if(!tabOn(p))break;pushM(MD.tablets[p.ti],0,-1,0,W,p.ang);shadow(p.x,p.y,gz(p.x,p.y),20)}break;
 case'lmlife':{const md=MD.lmlife;if(!md)break;/* the Tree of Life: never goes see-through (dg248); your outline shows through it */pushM(md,0,-1,0,W,p.ang);shadow(p.x,p.y,gz(p.x,p.y),70)}break;
 case'lmblk':break;
 case'cairn':if(MD.cairn){pushM(MD.cairn,0,-1,0,W,p.ang||0);shadow(p.x,p.y,gz(p.x,p.y),10)}break;
 case'seat':if(MD.seat){pushM(MD.seat,0,-1,0,W,(p.ang||0)+PI/2);shadow(p.x,p.y,gz(p.x,p.y),8)}break;
 case'fwp':if(MD.fwp){pushM(MD.fwp,Math.min(4,Math.ceil((p.logs|0)/5)),-1,0,W,(p.ang||0)+PI/2);shadow(p.x,p.y,gz(p.x,p.y),9)}break;
 case'dry':if(MD.dry){const w=(p.hang||[]).length>0,d=(p.dm|0)+(p.df|0)>0;pushM(MD.dry,w&&d?3:d?2:w?1:0,-1,0,W,p.ang||0);shadow(p.x,p.y,gz(p.x,p.y),6)}break;
 case'rain':if(MD.rain){pushM(MD.rain,(p.w||0)>=2.5?2:(p.w||0)>=.5?1:0,-1,0,W,p.ang||0);shadow(p.x,p.y,gz(p.x,p.y),6)}break;
 case'trap':if(MD.trap)pushM(MD.trap,p.fish>0?1:0,-1,0,W,p.ang||0);break;
 case'farm':if(MD.farm){const fr=!p.crop?0:p.crop==='wheat'?(p.g<.34?1:p.g<1?2:3):(p.g<.5?4:5);pushM(MD.farm,fr,-1,0,W,0,!p.crop&&p.t>FARM_T*.6?FADE_LV(1-(p.t-FARM_T*.6)/(FARM_T*.4))|512:0)}break;
 case'sap':if(MD.sap){pushM(MD.sap,(p.kind==='palm'?2:0)+(p.g<.5?0:1),-1,0,W,p.v*.5);shadow(p.x,p.y,gz(p.x,p.y),3)}break;
 case'furnace':if(MD.furnace){
  const a=p.ang||0,lit=p.smeltT>0;
  pushM(MD.furnace,lit?1+(Math.floor(now*7+p.x)&1):p.ready||p.ore>=2?3:0,-1,0,W,a);
  shadow(p.x,p.y,gz(p.x,p.y),10);
  if(lit)DSC.push(W[0]-Math.sin(a)*10,W[1]+.6,W[2]+Math.cos(a)*10,15,1,.47,.12,.32+.06*Math.sin(now*9+p.x),1,0,0,1)}break;
 case'bench':if(MD.bench){pushM(MD.bench,0,-1,0,W,p.ang||0);shadow(p.x,p.y,gz(p.x,p.y),9)}break;
 case'rack':if(MD.rack){pushM(MD.rack,p.hides>0?1:p.lth>0?2:0,-1,0,W,p.ang||0);shadow(p.x,p.y,gz(p.x,p.y),6)}break;
 case'lean':pushM(p.tent&&MD.tent?MD.tent:MD.lean,0,-1,0,W,(p.d||0)*PI/4);shadow(p.x,p.y,gz(p.x,p.y),16);break}}
let GHC=null;
/* Project the corners at the soil model's height, so the outline rotates with the map. */
function drawTillTile(t){
 const {x,y,farm,ok}=t,z=gz(x,y)+.5;
 const corners=[prj(x-.5,y-.5,z),prj(x+.5,y-.5,z),prj(x+.5,y+.5,z),prj(x-.5,y+.5,z)];
 const color=!ok?'#ff7563':farm?'#ffce60':'#9af49b';
 px.save();px.lineJoin='round';px.beginPath();
 for(const [u,v] of corners)px.lineTo(u,v);
 px.closePath();px.fillStyle=color;px.globalAlpha=.2;px.fill();
 px.strokeStyle='#201a11';px.lineWidth=2.5;px.globalAlpha=.8;px.stroke();
 px.strokeStyle=color;px.lineWidth=1.25;px.globalAlpha=1;px.stroke();px.restore()}
function ghostM(){R3.gh=null;if(!placing||state!=='play'||!P.alive)return;const r=ghostM0();R3.gh=r;return r}
function ghostM0(){GHC=[];const r=ghostM1();if(r)r.L=GHC;GHC=null;return r}
function ghostM1(){const s=placeSpot(),ok=placeOk(s),W=wpt(s.x,s.y,gz(s.x,s.y)),fl=ok?16:24;
 if(placing.id==='bgate'){if(MD.bgate)for(const e of[s,s.s2]){const[f,a]=bgateFr({d:e.dir,hg:e.hg,open:0});pushM(MD.bgate,f,-1,0,wpt(e.x,e.y,gz(e.x,e.y)),a,fl)}}else if(WALL[placing.id])pushM(MD[placing.id==='gate'?'gate':MD[placing.id]?placing.id:'spike'],0,-1,0,W,s.dir*PI/4,fl);else if(placing.id==='lean')pushM(MD.lean,0,-1,0,W,s.dir*PI/4,fl);else if(placing.id==='tent')pushM(MD.tent,0,-1,0,W,s.dir*PI/4,fl);else if(placing.id==='basket')pushM(MD.basket,0,-1,0,W,s.dir*PI/4,fl);else if(placing.id==='furnace'&&MD.furnace)pushM(MD.furnace,0,-1,0,W,s.dir*PI/4,fl);else if(placing.id==='bench'&&MD.bench)pushM(MD.bench,0,-1,0,W,s.dir*PI/4,fl);else if(placing.id==='rack'&&MD.rack)pushM(MD.rack,0,-1,0,W,s.dir*PI/4,fl);else if(placing.id==='trap'&&MD.trap)pushM(MD.trap,0,-1,0,W,s.dir*PI/4,fl);else if(placing.id==='nbox'&&MD.nbox)pushM(MD.nbox,0,-1,0,W,s.dir*PI/4,fl);else if(placing.id==='cairn'&&MD.cairn)pushM(MD.cairn,0,-1,0,W,s.dir*PI/4,fl);else if(placing.id==='seat'&&MD.seat)pushM(MD.seat,0,-1,0,W,s.dir*PI/4+PI/2,fl);else if(placing.id==='fwp'&&MD.fwp)pushM(MD.fwp,0,-1,0,W,s.dir*PI/4+PI/2,fl);else if(placing.id==='dry'&&MD.dry)pushM(MD.dry,0,-1,0,W,s.dir*PI/4,fl);else if(placing.id==='rain'&&MD.rain)pushM(MD.rain,0,-1,0,W,s.dir*PI/4,fl);else{pushM(MD.fire,0,-1,0,W,0,fl);pushM(MD.fireF,0,-1,0,W,0,fl)}
 return{s,ok}}

/* cloud shadows (see cloudAt in FS_COMP): cover by the weather, easing over about a minute as it changes; they drift
   with the wind, faster when it blows */
const CLD={x:0,y:0,c:.4,v:0},CLDK={clear:.4,light:.52,windy:.45,shower:.62,storm:.72};
function cloudTick(dt){if(!(dt>0))return;const tc=state==='title'?.4:Math.max(CLDK[WX.kind]??.4,.74*eruGrey());CLD.c+=(tc-CLD.c)*Math.min(1,dt*.03);
 /* seen from above: the clouds come in as you climb toward a level-2 cliff top (up its ramp or a vine), from a
    little above the first level to full strength at the top, and thin out the same way going down */
 let up=0;if(state==='play'&&P&&P.alive&&!P.riding&&CLS.length){const h=P.climb?P.climb.h:gz(P.x,P.y),u=Math.max(0,Math.min(1,(h-1.1*CTH)/(.85*CTH)));up=u*u*(3-2*u)}
 CLD.v+=(up-CLD.v)*Math.min(1,dt*2.5);if(CLD.v<.01&&up===0)CLD.v=0;
 const sp=.35+1.6*(WX.wind||0);CLD.x+=Math.cos(WX.wd||0)*sp*dt;CLD.y+=Math.sin(WX.wd||0)*sp*dt}
/* ---------- camera ---------- */
const camW=[0,0,0];let camInit=false;
function updYaw(dt){const y0=yaw;let rate=0;
 if(state==='play'){if(keys.KeyQ)rate+=keys.ShiftLeft||keys.ShiftRight?-1:1;rate+=(GP.turn||0)+(GP.rx||0)}
 if(state==='title')yawT+=dt*.07;yawT+=rate*dt*2.1;if(state==='play')flyYaw(dt);
 /* ease out, but never slower than 0.9 rad/s: the last sliver of a turn finishes in a frame instead of creeping
    through sub-pixel steps, which is what made details tick and jitter as the view came to rest */
 {const d=yawT-yaw,ad=Math.abs(d);if(ad<1e-6)yaw=yawT;else yaw+=Math.sign(d)*Math.min(ad,Math.max(ad*(1-Math.exp(-14*dt)),.9*dt))}
 const w=dt>0?Math.abs(yaw-y0)/dt:0,tg=R3.aaForce??(w>.012?1:0);R3.aa=(R3.aa||0)+(tg-(R3.aa||0))*Math.min(1,dt*(tg?20:7));if(R3.aa<.02)R3.aa=0}

/* ---------- the frame ---------- */
const M4V=new Float32Array(16),M4P=new Float32Array(16),M4VP=new Float32Array(16);
function render3D(dt){rdt=dt;
 if(!ready||!R3.ok||!GRN){c.fillStyle='#0b1a14';c.fillRect(0,0,cv.width,cv.height);if(ready&&!R3.ok&&!R3.warned){R3.warned=1;toast('This 3D version needs WebGL 2')}return}
 const cvO=caveView();frameNo++;updYaw(dt);cloudTick(dt);if(cvO)CLD.v=CLD.c=0;basis(yaw);
 /* follow: the player's own pixel plus a smooth lag, as in the 2D version */
 let tgt;if(state==='title'){const a=now*TPAN;tgt=wpt(N*.45+Math.cos(a)*N*.16,N*.5+Math.sin(a)*N*.12,0)}else tgt=wpt(P.x,P.y,gz(P.x,P.y)+(P.climb||P.fall||P.perch?P.jz||0:0)+flyCam())/* climbing or falling, the camera follows you up or down; it went on watching the ground under you, then lurched a whole level when you stepped over the top */;
 if(!camInit||state==="title"){camW[0]=tgt[0];camW[1]=tgt[1];camW[2]=tgt[2];camInit=true}
 const ck=1-Math.exp(-5*dt);for(let i=0;i<3;i++)camW[i]+=(tgt[i]-camW[i])*ck;
 const XT=dot3(R3.r,tgt),YT=-dot3(R3.u,tgt),XC=dot3(R3.r,camW),YC=-dot3(R3.u,camW);
 /* the world scrolls with sub-pixel precision (whole-pixel render + fractional shift when scaling up); the player is
    drawn on its own grid that moves with it, so its pixels never re-shuffle, and is placed at its exact spot */
 let fx=XC,fy=YC-12;
 if(shake>0){fx+=Math.round((R()-.5)*shake*9);fy+=Math.round((R()-.5)*shake*9)}
 const lx0=fx-pbW/2,ly0=fy-pbH/2,bx=Math.floor(lx0),by=Math.floor(ly0),offX=Math.round((lx0-bx)*S),offY=Math.round((ly0-by)*S);R3.bx=bx;R3.by=by;R3.offX=offX;R3.offY=offY;
 const Xc=bx+pbW/2,Yc=by+pbH/2,Dz=dot3(R3.b,camW)+2500,{r,u,b}=R3;
 M4V.set([r[0],u[0],b[0],0,r[1],u[1],b[1],0,r[2],u[2],b[2],0,-Xc,Yc,-Dz,1]);M4P.set([2/pbW,0,0,0,0,2/pbH,0,0,0,0,-1/2500,0,0,0,-1,1]);
 const kx=Math.round(XT-lx0)+1,ky=Math.round(YT-ly0)+1,bxP=XT-kx,byP=YT-ky,offPX=Math.round((lx0-bxP)*S),offPY=Math.round((ly0-byP)*S);
 M4VP.set([r[0],u[0],b[0],0,r[1],u[1],b[1],0,r[2],u[2],b[2],0,-(bxP+pbW/2),byP+pbH/2,-Dz,1]);
 /* gather */
 const tg0=performance.now();nI=0;nI2=0;nI3=0;DB3.length=0;DB.length=0;BBB.length=0;DSC.length=0;oid=0;
 /* the part of the world that can be on screen: a square round what the camera follows (generous: the camera lags, cliffs
    stand tall, the shadow pass looks further); the culling loops only look at chunks inside it, not the whole world */
 R3.fx=state==='title'?N*.45+Math.cos(now*TPAN)*N*.16:P.x;R3.fy=state==='title'?N*.5+Math.sin(now*TPAN)*N*.12:P.y;R3.vr=pbW/16+pbH/8+40;
 const inV=(x,y,m=60)=>{const W=wpt(x,y,0),X=dot3(r,W)-bx,Y=-dot3(u,W)-by;return X>-m&&X<pbW+m&&Y>-m*.5&&Y<pbH+m*1.6};
 let PW=null,pX=0,pY=0;if(state!=='title'){PW=playerM();[pX,pY]=prjW(PW);/* (flying, the only shadow is your mount's) */if(!P.fly&&!hopShade(P,PW))shadow(P.x,P.y,gz(P.x,P.y),P.alive?Math.max(3.5,6-(P.jz||0)*.25):9);netDraw()}
 const nc=state==='title'?near(N*.45+Math.cos(now*TPAN)*N*.16,N*.5+Math.sin(now*TPAN)*N*.12):near(P.x,P.y);
 // Behind the loading screen: work that would otherwise wait for the first steps and make them stutter.
 // Pack the ground sprites of the whole world, not only those nearby, and find the cliff tops birds land on.
 if(BOOT.warming?.frames===0){
  const seen=new Set();
  for(const d of DS)if(!seen.has(d.fr)){seen.add(d.fr);for(const im of d.fr)bbRect(im)}
  perchList();
  for(const tier of SPR.flame)for(const im of tier)bbRect(im)
 }
 R3.tcl=tcFrame(r,u,bx,by);
 if(CFM&&CFM.n)if(BOOT.warming)warmCliffView(BOOT.warming);else cliffAhead();
 const finished=[];
 COV.fill(0);for(const p of nc.p)if(inCv(p)===cvO&&inV(p.x,p.y,p.vis||90)){
  propM(p,PW,pX,pY);
  if(state==='play'&&(p.lth||p.dm||p.df||p.dn?.length||p.k==='furnace'&&p.ready)&&
   (p.x-P.x)**2+(p.y-P.y)**2<25)finished.push(p)}
  if(CLB&&MD.talu){const b0=Math.max(0,Math.floor((R3.fx-R3.vr)/8)),b1=Math.min(CLW-1,Math.floor((R3.fx+R3.vr)/8)),c0=Math.max(0,Math.floor((R3.fy-R3.vr)/8)),c1=Math.min(CLW-1,Math.floor((R3.fy+R3.vr)/8));
  for(let bj=c0;bj<=c1;bj++)for(let bi=b0;bi<=b1;bi++){const b=bj*CLW+bi,L=CLB[b];if(!L||!L.length)continue;const cx=(b%CLW)*8+4,cy=Math.floor(b/CLW)*8+4;if(!inV(cx,cy,200))continue;
   for(const c of L){if(c.vine&&c.vine.md)pushM(c.vine.md,0,-1,0,c.vine.W,0);/* the cliff vine's model (06), once its bucket is built */
    if(c.tl==null){const q=(Math.floor(c.x*13.7)*31+Math.floor(c.y*11.3)*17)&255;c.tl=q<150&&!c.side&&!c.nch?1:0;c.tr=q%9<2&&!c.side&&!c.nch?1:0;c.ts=.5+(q%11)/10;/* only where the ground is really at the foot (or top) of this wall: none floating on a face where the two levels run flush, none on a ledge too narrow to hold them, none near a ramp */const base=c.lv*CTH,top=(c.lv+(c.tall||1))*CTH,d=.32+(c.v%3)*.08,gf=gridAt(PHG,c.x+c.nx*d,c.y+c.ny*d);if(c.tl&&(Math.abs(gf-base)>5||(c.h0o!=null&&c.h0o<base-6)||rampZone(c.x,c.y)))c.tl=0;if(c.tr){let ok=!rampZone(c.x,c.y);for(const dd of[.15,.5,1])if(Math.abs(gridAt(PHG,c.x-c.nx*dd,c.y-c.ny*dd)-top)>4)ok=false;if(c.lv===0)for(const o of clNear(c.x,c.y))if(o.lv===1&&Math.abs(o.x-c.x)<1.6&&Math.abs(o.y-c.y)<1.6&&Math.hypot(o.x-c.x,o.y-c.y)<1.4)ok=false;if(!ok)c.tr=0}}
    if(c.tl&&inV(c.x,c.y,60)){const d=.32+(c.v%3)*.08;SCL=c.ts;pushM(MD.talu[c.m][c.v],0,-1,0,wpt(c.x+c.nx*d,c.y+c.ny*d,c.lv*CTH),c.ang);SCL=1}
    if(c.tr&&inV(c.x,c.y,60)){SCL=c.ts*.8;pushM(MD.talu[c.m][(c.v+3)%6],0,-1,0,wpt(c.x-c.nx*.08,c.y-c.ny*.08,(c.lv+(c.tall||1))*CTH-1),c.ang);SCL=1}}}}
  if(VOLC&&VOLC.tal&&MD.talu&&inV(VOLC.x,VOLC.y,200))for(const t of VOLC.tal)if(inV(t.x,t.y,60)){SCL=t.s;pushM(MD.talu[(VOLC.pal??2)===2?1:0][t.v],0,-1,0,wpt(t.x,t.y,gz(t.x,t.y)),t.ang);SCL=1}
 /* open the window only when the canopy round the player is thick: a lone tree or a small clump stays whole (the
    player shows through it as an outline instead); opens a little faster than it closes */
 {let rc=0;for(let s=11;s<COV.length;s++)rc+=COV[s];rc/=COV.length-11;const tg=PW&&P.alive&&!P.fly?Math.min(1,Math.max(0,(rc-.36)/.36)):0,wo=R3.wo||0;
  R3.wo=wo+(sm(tg)-wo)*Math.min(1,dt*(tg>wo?4.5:2.2));if(R3.wo<.003)R3.wo=0}
 if(cvO)caveDraw(inV,dt);
 for(const d of dinos)if(!d.dead&&inCv(d)===cvO&&inV(d.x,d.y,d.sp.fly?140:80)){const n0=nI+nI2+nI3;/* the one you ride goes in your own layer, so it doesn't shimmer under you */const rd=d.own?ridden(d):null;if(rd)rideAt(d,rd);if(rd&&!rd.remote){R3.toP=1;try{dinoM(d)}finally{R3.toP=0}}else dinoM(d);d.drn=nI+nI2+nI3-n0;d.drF=frameNo;if(DBG.on&&!d.drn&&!d.dying)d.ndr=(d.ndr||0)+1}
  if(state==='play'&&traceAnimals())logFrame(pbW,pbH);
 for(const c of carcs)if(inCv(c)===cvO&&inV(c.x,c.y,80))carcM(c);
 if(state!=='title'){eruMesh();eruDraw()}
 if(MD.arrowF)for(const a of arrows){pushM(MD.arrowF,0,-1,0,wpt(a.x,a.y,gz(a.x,a.y)+(a.z||AZ0)),a.ang);if(a.b===3)flameAt(wpt(a.x+Math.cos(a.ang)*.3,a.y+Math.sin(a.ang)*.3,gz(a.x,a.y)+(a.z||AZ0)-2),2,a.d,4)}
 for(const n of nests)if(inV(n.x,n.y,40))nestDraw(n);
 /* fish below the surface, whole: dark shapes through the water, no foam */
 if(MD.fish)for(const sc of schools)if(inV(sc.x,sc.y,40))for(const f of sc.f)pushM(MD.fish,(Math.floor(now*9+f.ph)%4+4)%4,-1,0,snapW(wpt(f.x,f.y,-CLIFF-2.6/HU)),f.a,128);
 /* birds: flapping or gliding in the air, standing, pecking or hopping on the ground */
 if(MD.bird)for(const fk of flocks)if(inV(fk.x,fk.y,160))for(const b of fk.b){const g0=gz(b.x,b.y),h=b.gr?g0:Math.max(b.gb??g0,g0-(b.z||0)+Math.min(b.z||0,3));/* flying: the flock's smoothed ground (fk.gb), blended to the ground itself as a bird comes down */let fa,fb=-1,t=0;
  if(b.gr)fa=b.hop>0?BF.hop:b.pk>0?BF.peck+(Math.floor(b.pk*7)%2):BF.idle+(Math.floor(now*1.1+b.ph)%2);
  else if(b.fl>0||b.z<6)[fa,fb,t]=cyc(b.wp*6,6,0);else fa=BF.glide;
  pushM(fk.v?MD.bird2:MD.bird,fa,fb,t,snapW(wpt(b.x,b.y,Math.max(h,-CLIFF)+b.z)),b.a);if(h>-CLIFF)shadow(b.x,b.y,h,b.z<1?2.2:Math.max(1,3-b.z/30))}
 for(const o of drops)if(inCv(o)===cvO&&inV(o.x,o.y)){const W=snapW(wpt(o.x,o.y,gz(o.x,o.y)));{/* (lying still) */const st=o.k==='stone'&&MD.stones&&MD.stones[0],md=st||(o.k==='hide'?MD.furI:MD.find?.[o.k]||MD.meat);SCL=!st&&MD.find?.[o.k]?.7:1;pushM(md,0,-1,0,W,o.b||0);SCL=1;/* the rare find glints */if(o.k==='miron'&&R()<rdt*5)parts.push({x:o.x+(R()-.5)*.3,y:o.y+(R()-.5)*.3,z:3+R()*3,vx:0,vy:0,vz:5,g:0,l:.4,col:R()<.5?'#ffffff':'#ffd9a0',s:1,pt:1})}shadow(o.x,o.y,gz(o.x,o.y),4)}
 const gh=ghostM();drawWakes();
 tallPush(dt);
 const vents=[];for(const d of nc.d){if(!inV(d.x,d.y,20)||grassCut(d))continue;const fr=d.fr;let im;
  if(d.k==='tall'){const tg=d.bk;d.bk=0;if(tg||d.bn){d.bn+=(tg-d.bn)*Math.min(1,dt*(Math.abs(tg)>Math.abs(d.bn)?14:2.6));if(!tg&&Math.abs(d.bn)<.02)d.bn=0}
   im=Math.abs(d.bn)>.1?fr[Math.max(0,Math.min(8,4+Math.round(d.bn*4)))]:fr[[3,4,5,4][(Math.floor(now*DSPK[d.k]+d.ph)%4+4)%4]]}
  else im=fr.length>1?fr[(Math.floor(now*(d.sp??DSPK[d.k]??0)+d.ph)%fr.length+fr.length)%fr.length]:fr[0];const W=wpt(d.x,d.y,gz(d.x,d.y));
  BBB.push(W[0],W[1],W[2],...bbRect(im));if(d.k==='vent'){vents.push(d);if(R()<dt*.9)puff(d.x,d.y,'smoke',3)}}
 for(const p of THERM)if(inV(p.x,p.y,14)){vents.push(p);thermSmoke(p,dt)}
 R3.tg=(R3.tg||0)*.9+(performance.now()-tg0)*.1;
 /* upload: only the atlas rows that changed */
 if(atDirty){logEv('model atlas upload');if(!TX.at||TX.atH!==ATH){if(TX.at)gl.deleteTexture(TX.at);TX.at=mkTex(ATW,ATH,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,atl);TX.atH=ATH}
  else{const y0=atUp,y1=Math.min(ATH,atY+atRow);gl.bindTexture(gl.TEXTURE_2D,TX.at);gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);gl.texSubImage2D(gl.TEXTURE_2D,0,0,y0,ATW,y1-y0,gl.RGBA,gl.UNSIGNED_BYTE,atl.subarray(y0*ATW*4,y1*ATW*4))}atUp=atY;atDirty=false}
 if(BBcv)bbUpload();
 // Drivers can finish building a shader only when it first draws: draw one of each out of sight while loading.
 if(BOOT.warming){if(!BBB.length)BBB.push(-1e4,0,-1e4,0,0,1,1);if(!DSC.length)DSC.push(-1e4,0,-1e4,1,0,0,0,0,1,0,0,0)}
 /* ---- shadow map: everything gathered this frame, drawn from the sun over the ground the camera can see ---- */
 Object.assign(SUN,sunNow());SUN.st*=cvO?0:1-.8*overcast();SUN.ok=false;
 if(SUN.st>.01&&!R3.noShadow){const Lb=SUN.Ls,Lr=nrm([Lb[2],0,-Lb[0]]),Lu=crs(Lb,Lr);let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9,z1=-1e9;
  for(const vx of[-pbW/2-8,pbW/2+8])for(const vy of[-pbH/2-8,pbH/2+8])for(const Y of[-CLIFF*HU-20,150]){const a=vx+Xc,c2=vy-Yc,t=(Y-u[1]*c2)/b[1],w=[r[0]*a+u[0]*c2+b[0]*t,Y,r[2]*a+u[2]*c2+b[2]*t];
   const lx=dot3(Lr,w),ly=dot3(Lu,w),lz=dot3(Lb,w);x0=Math.min(x0,lx);x1=Math.max(x1,lx);y0=Math.min(y0,ly);y1=Math.max(y1,ly);z1=Math.max(z1,lz)}
  const k=Math.max(1,Math.ceil(Math.max(x1-x0,y1-y0)/SMAPN*4)/4);x0=Math.floor(x0/k)*k;y0=Math.floor(y0/k)*k;const tz=-(z1+300),sx=2/(SMAPN*k);
  Object.assign(SUN,{Lr,Lu,Lb,x0,y0,k,tz,ok:true});
  if(!FBO.sh){const t=mkTex(SMAPN,SMAPN,gl.RGBA32F,gl.RGBA,gl.FLOAT,null),d=gl.createRenderbuffer(),f=gl.createFramebuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,d);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT24,SMAPN,SMAPN);
   gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,d);FBO.sh={f,t,d};
   /* The new shadow texture is still bound to the active sampler. Detach it before
      the first cliff draw, which writes to it even before the volcano sets its samplers. */
   gl.bindTexture(gl.TEXTURE_2D,null)}
  const LVm=new Float32Array([Lr[0],Lu[0],Lb[0],0,Lr[1],Lu[1],Lb[1],0,Lr[2],Lu[2],Lb[2],0,0,0,tz,1]),LPm=new Float32Array([sx,0,0,0,0,sx,0,0,0,0,-1/2500,0,-1-x0*sx,-1-y0*sx,-1,1]);
  gl.bindFramebuffer(gl.FRAMEBUFFER,FBO.sh.f);gl.viewport(0,0,SMAPN,SMAPN);gl.drawBuffers([gl.COLOR_ATTACHMENT0]);gl.clearBufferfv(gl.COLOR,0,[0,0,0,1e6]);gl.clear(gl.DEPTH_BUFFER_BIT);
  gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.depthMask(true);gl.disable(gl.BLEND);
  const pr=PG.obj;gl.useProgram(pr.p);gl.uniformMatrix4fv(pr.u.uV,false,LVm);gl.uniformMatrix4fv(pr.u.uP,false,LPm);gl.uniform1f(pr.u.uSeaY,-CLIFF*HU);gl.uniform1f(pr.u.uBy,Lb[1]);gl.uniform1f(pr.u.uShd,1);
  if(CFM&&CFM.n||VOLC&&VOLC.gv){const pc=PG.cf;gl.useProgram(pc.p);gl.uniformMatrix4fv(pc.u.uV,false,LVm);gl.uniformMatrix4fv(pc.u.uP,false,LPm);gl.uniform1f(pc.u.uShd,1);bindCliffTextures();if(CFM&&CFM.n){gl.bindVertexArray(CFM.v);cfDraw(cfVis(160),0)}volcDraw();gl.useProgram(pr.p)}
  if(pr.u.uNow)gl.uniform1f(pr.u.uNow,now);bindT(pr,'tAt',0,TX.at);gl.bindVertexArray(VB.vObj);gl.bindBuffer(gl.ARRAY_BUFFER,VB.inst);
  for(const[B,n]of[[IB,nI],[IB2,nI2],[IB3,nI3]])if(n){gl.bufferData(gl.ARRAY_BUFFER,B.subarray(0,n*20),gl.DYNAMIC_DRAW);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,n)}
  {const pc=PG.objc;if(pc&&R3.tcl&&R3.tcl.length){gl.useProgram(pc.p);gl.uniformMatrix4fv(pc.u.uV,false,LVm);gl.uniformMatrix4fv(pc.u.uP,false,LPm);gl.uniform1f(pc.u.uSeaY,-CLIFF*HU);if(pc.u.uBy)gl.uniform1f(pc.u.uBy,Lb[1]);bindT(pc,'tAt',0,TX.at);tcDraw(R3.tcl,1);gl.useProgram(pr.p)}}
  /* back to the objects' own program before leaving shadow mode (the cached trees' program may be the current one) */
  gl.uniform1f(pr.u.uShd,0)}
 apexBind();
 /* G-buffer */
 gl.bindFramebuffer(gl.FRAMEBUFFER,FBO.g.f);gl.viewport(0,0,pbW,pbH);gl.drawBuffers([gl.COLOR_ATTACHMENT0,gl.COLOR_ATTACHMENT1]);
 gl.clearBufferfv(gl.COLOR,0,[0,0,0,1e6]);gl.clearBufferfv(gl.COLOR,1,[0,0,0,0]);gl.clear(gl.DEPTH_BUFFER_BIT);
 gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.depthMask(true);gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE);
 const cam=(pr,V=M4V,B=[bx,by])=>{gl.useProgram(pr.p);if(pr.u.uSeaY){gl.uniform1f(pr.u.uSeaY,-CLIFF*HU);gl.uniform1f(pr.u.uFoamM,MI.foam);if(pr.u.uTarM)gl.uniform1f(pr.u.uTarM,MI.tar);gl.uniform1f(pr.u.uBy,R3.b[1]);if(pr.u.uNow)gl.uniform1f(pr.u.uNow,now)}gl.uniformMatrix4fv(pr.u.uV,false,V);gl.uniformMatrix4fv(pr.u.uP,false,M4P);if(pr.u.uB)gl.uniform2i(pr.u.uB,B[0],B[1]);if(pr.u.uH)gl.uniform1i(pr.u.uH,pbH);if(pr.u.uSz)gl.uniform2f(pr.u.uSz,pbW,pbH)};
 gl.drawBuffers([gl.COLOR_ATTACHMENT0,gl.COLOR_ATTACHMENT1,gl.COLOR_ATTACHMENT2]);gl.clearBufferfv(gl.COLOR,2,[0,0,0,0]);/* the ground writes the sea's surface marks too (dg225) */
 {const pr=PG.ground;cam(pr);bindT(pr,'tTT',0,TX.tt);bindT(pr,'tSD',1,TX.sd);bindT(pr,'tNT',2,TX.nt);bindT(pr,'tVN',3,TX.vn);bindT(pr,'tGP',4,TX.gp);bindT(pr,'tFL',8,flowTex());bindT(pr,'tCH',5,TX.ch||(TX.ch=mkTex(1,1,gl.R16F,gl.RED,gl.FLOAT,new Float32Array(1),1)));
  gl.uniform1f(pr.u.uNow,now);gl.uniform1i(pr.u.uN,N);gl.uniform1f(pr.u.uCave,cvO?1:0);gl.uniform1f(pr.u.uWet,state==='title'||cvO?0:WX.wet);gl.uniform1f(pr.u.uLift,GLIFT);gl.uniform1f(pr.u.uRain,state==='title'||cvO||WX.cold?0:WX.rain);gl.uniform1f(pr.u.uWind,state==='title'?0:WX.wind);gl.uniform2f(pr.u.uWd,Math.cos(WX.wd),Math.sin(WX.wd));gl.uniform3fv(pr.u.uR,R3.r);gl.uniform3fv(pr.u.uU,R3.u);gl.uniform1f(pr.u.uAA,R3.aa||0);gl.uniform1f(pr.u.uSW,R3.sw??.45);
  {const f=[R3.r[2],0,-R3.r[0]],sg=-dot3(R3.u,f);gl.uniform3fv(pr.u.uF,f.map(v=>v/sg))}
  /* only the chunks whose box (from sea level up to the hilltops) lands on screen; those just off screen are built a few
     a frame ahead of time, so walking doesn't have to wait for them */
  let pre=3;const C=GRN.cache,GWn=Math.ceil(N/GCH),wc0=Math.max(0,Math.floor((R3.fx-R3.vr)/GCH)),wc1=Math.min(GWn-1,Math.floor((R3.fx+R3.vr)/GCH)),wr0=Math.max(0,Math.floor((R3.fy-R3.vr)/GCH)),wr1=Math.min(GWn-1,Math.floor((R3.fy+R3.vr)/GCH));
  for(let gj=wr0;gj<=wr1;gj++)for(let gi=wc0;gi<=wc1;gi++){const c=GRN.ch[gj*GWn+gi];if(cvO&&!cvChunk(c))continue;let X0=1e9,X1=-1e9,Y0=1e9,Y1=-1e9;for(const x of[c.x0,c.x1])for(const y of[c.y0,c.y1])for(const hh of[-CLIFF,CLS.length?2*CTH+8:48]){const W=wpt(x,y,hh),X=dot3(r,W)-bx,Y=-dot3(u,W)-by;
    if(X<X0)X0=X;if(X>X1)X1=X;if(Y<Y0)Y0=Y;if(Y>Y1)Y1=Y}
   if(X1<-120||X0>pbW+120||Y1<-120||Y0>pbH+120)continue;
   let g=C.get(c.id);const vis=!(X1<-16||X0>pbW+16||Y1<-16||Y0>pbH+16);
   if(!g){if(!vis&&pre<=0)continue;if(!vis)pre--;g=grnBuild(c)}else{C.delete(c.id);C.set(c.id,g)}
   if(vis){gl.bindVertexArray(g.v);gl.drawElements(gl.TRIANGLES,g.n,gl.UNSIGNED_SHORT,0)}}
  while(C.size>GRN_KEEP){const[k,g]=C.entries().next().value;gl.deleteBuffer(g.b);gl.deleteVertexArray(g.v);C.delete(k)}
  if(!cvO){gl.bindVertexArray(GRN.svao);gl.drawElements(gl.TRIANGLES,GRN.sn,gl.UNSIGNED_SHORT,0)}
  if(CFM&&CFM.cn){R3.cfv=cfVis(40);gl.bindVertexArray(CFM.cv);cfDraw(R3.cfv,1)}}
 gl.drawBuffers([gl.COLOR_ATTACHMENT0,gl.COLOR_ATTACHMENT1]);
 {if(CFM&&CFM.n||VOLC&&VOLC.gv){const pr=PG.cf;cam(pr);gl.uniform1f(pr.u.uShd,0);bindCliffTextures();if(CFM&&CFM.n){gl.bindVertexArray(CFM.v);cfDraw(R3.cfv||[],0)}volcDraw()}}
 if(DSC.length){const pr=PG.disc;cam(pr);gl.drawBuffers([gl.COLOR_ATTACHMENT0,gl.NONE,gl.COLOR_ATTACHMENT2]);gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ZERO,gl.ONE);gl.depthMask(false);
  gl.bindBuffer(gl.ARRAY_BUFFER,VB.disc);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(DSC),gl.DYNAMIC_DRAW);gl.bindVertexArray(VB.vDisc);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,DSC.length/12);
  gl.disable(gl.BLEND);gl.depthMask(true);gl.drawBuffers([gl.COLOR_ATTACHMENT0,gl.COLOR_ATTACHMENT1])}
 if(nI){const pr=PG.obj;cam(pr);bindT(pr,'tAt',0,TX.at);gl.bindBuffer(gl.ARRAY_BUFFER,VB.inst);gl.bufferData(gl.ARRAY_BUFFER,IB.subarray(0,nI*20),gl.DYNAMIC_DRAW);gl.bindVertexArray(VB.vObj);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,nI)}
 if(PG.objc&&R3.tcl&&R3.tcl.length){cam(PG.objc);bindT(PG.objc,'tAt',0,TX.at);tcDraw(R3.tcl,0)}
 if(BBB.length&&TX.bb){const pr=PG.bb;cam(pr);bindT(pr,'tBB',0,TX.bb);gl.bindBuffer(gl.ARRAY_BUFFER,VB.bbI);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(BBB),gl.DYNAMIC_DRAW);gl.bindVertexArray(VB.vBB);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,BBB.length/7)}
 if(DB.length){const pr=PG.dec;cam(pr);gl.bindBuffer(gl.ARRAY_BUFFER,VB.dec);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(DB),gl.DYNAMIC_DRAW);gl.bindVertexArray(VB.vDec);gl.drawArrays(gl.POINTS,0,DB.length/8)}
 /* translucent layer: same depth buffer, so whatever stands in front of a faded tree still hides it */
 gl.bindFramebuffer(gl.FRAMEBUFFER,FBO.g2.f);gl.drawBuffers([gl.COLOR_ATTACHMENT0,gl.COLOR_ATTACHMENT1]);gl.clearBufferfv(gl.COLOR,0,[0,0,0,1e6]);gl.clearBufferfv(gl.COLOR,1,[0,0,0,0]);
 if(nI2){const pr=PG.obj;cam(pr);bindT(pr,'tAt',0,TX.at);gl.bindBuffer(gl.ARRAY_BUFFER,VB.inst);gl.bufferData(gl.ARRAY_BUFFER,IB2.subarray(0,nI2*20),gl.DYNAMIC_DRAW);gl.bindVertexArray(VB.vObj);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,nI2)}
 /* the player layer */
 const BP=[-kx,-ky];gl.bindFramebuffer(gl.FRAMEBUFFER,FBO.g3.f);gl.drawBuffers([gl.COLOR_ATTACHMENT0,gl.COLOR_ATTACHMENT1]);gl.clearBufferfv(gl.COLOR,0,[0,0,0,1e6]);gl.clearBufferfv(gl.COLOR,1,[0,0,0,0]);gl.clear(gl.DEPTH_BUFFER_BIT);
 if(nI3){const pr=PG.obj;cam(pr,M4VP,BP);bindT(pr,'tAt',0,TX.at);gl.bindBuffer(gl.ARRAY_BUFFER,VB.inst);gl.bufferData(gl.ARRAY_BUFFER,IB3.subarray(0,nI3*20),gl.DYNAMIC_DRAW);gl.bindVertexArray(VB.vObj);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,nI3)}
 if(DB3.length){const pr=PG.dec;cam(pr,M4VP,BP);gl.bindBuffer(gl.ARRAY_BUFFER,VB.dec);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(DB3),gl.DYNAMIC_DRAW);gl.bindVertexArray(VB.vDec);gl.drawArrays(gl.POINTS,0,DB3.length/8)}
 /* composite at pixel scale, then scale up with the sub-pixel camera offset */
 gl.disable(gl.DEPTH_TEST);
 for(const[src,dst,lay,LB]of[[FBO.g,FBO.c,0,[bx,by]],[FBO.g2,FBO.c2,1,[bx,by]],[FBO.g3,FBO.c3,2,BP]]){gl.bindFramebuffer(gl.FRAMEBUFFER,dst.f);gl.drawBuffers([gl.COLOR_ATTACHMENT0,gl.COLOR_ATTACHMENT1]);
  const pr=PG.comp;gl.useProgram(pr.p);bindT(pr,'tG0',0,src.t[0]);bindT(pr,'tG1',1,src.t[1]);bindT(pr,'tMat',2,TX.mat);bindT(pr,'tOv',6,FBO.g.t[2]);gl.uniform2i(pr.u.uB,LB[0],LB[1]);gl.uniform1i(pr.u.uH,pbH);gl.uniform2i(pr.u.uSzI,pbW,pbH);
  gl.uniform1i(pr.u.uLay,lay);gl.uniform3fv(pr.u.uSea,hex3(cvO?'#040306':'#1c8cc0'));gl.uniform1f(pr.u.uNow,now);
  {const fa=state==='title'||cvO?0:morningFog()*(1-.85*WX.wind)*(1-.35*WX.rain),warm=time>=.94?(time-.94)/.06:time<.08?1-time/.08:0;if(TX.fog)bindT(pr,'tFog',4,TX.fog);gl.uniform1f(pr.u.uFog,TX.fog?fa:0);gl.uniform1f(pr.u.uFogG,TX.fog&&state!=='title'&&!cvO?.5*(1-.6*WX.wind)*(1-.3*WX.rain):0);gl.uniform3f(pr.u.uCl,CLD.x,CLD.y,CLD.c);gl.uniform1f(pr.u.uFN,N);
   /* by night the mist is a dim blue-grey, not the dawn's bright white (the green isle's stays all night: dg264) */
   const nk=time<.6?0:time<.72?sm((time-.6)/.12):time<.94?1:Math.max(0,1-(time-.94)/.03),fc=[(222+22*warm)/255,(233-6*warm)/255,(238-30*warm)/255],fn=[.17,.21,.29];
   gl.uniform3f(pr.u.uFogC,fc[0]+(fn[0]-fc[0])*nk,fc[1]+(fn[1]-fc[1])*nk,fc[2]+(fn[2]-fc[2])*nk);}
  {const V=lay===2?M4VP:M4V,L=SUN.L||NOON;gl.uniformMatrix4fv(pr.u.uVc,false,V);gl.uniform3f(pr.u.uLv,dot3(r,L),dot3(u,L),dot3(b,L));
   if(SUN.ok&&FBO.sh){bindT(pr,'tSh',3,FBO.sh.t);gl.uniform3fv(pr.u.uLr,SUN.Lr);gl.uniform3fv(pr.u.uLu,SUN.Lu);gl.uniform3fv(pr.u.uLb,SUN.Lb);gl.uniform2f(pr.u.uLo,SUN.x0,SUN.y0);
    gl.uniform1f(pr.u.uLt,SUN.tz);gl.uniform1f(pr.u.uLk,SUN.k);gl.uniform1i(pr.u.uShN,SMAPN);gl.uniform1f(pr.u.uShS,SUN.st);gl.uniform3f(pr.u.uShC,.62,.66,.84);gl.uniform1f(pr.u.uSlp,Math.min(4,Math.hypot(SUN.Lb[0],SUN.Lb[2])/Math.max(.2,SUN.Lb[1])))}else gl.uniform1f(pr.u.uShS,0)}gl.bindVertexArray(VB.vFull);gl.drawArrays(gl.TRIANGLES,0,3)}
 if(traceAnimals())try{gpuProbe()}catch(e){if(!GPB.er){GPB.er=1;LOGR.err.push('gpuProbe: '+e.message)}}
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,glc.width,glc.height);
 {const pr=PG.up;gl.useProgram(pr.p);bindT(pr,'tC',0,FBO.c.t[0]);bindT(pr,'tF',1,FBO.c2.t[0]);bindT(pr,'tP',2,FBO.c3.t[0]);bindT(pr,'tCd',3,FBO.c.t[1]);bindT(pr,'tFd',4,FBO.c2.t[1]);bindT(pr,'tPd',5,FBO.c3.t[1]);
  gl.uniform2i(pr.u.uOff,offX,offY);gl.uniform2i(pr.u.uOffP,offPX,offPY);gl.uniform3f(pr.u.uWin,PW?pX*S-offX:0,PW?(pY-13)*S-offY:0,PW&&P.alive?WIN*S*(.72+.28*(R3.wo||0)):0);if(pr.u.uWo)gl.uniform1f(pr.u.uWo,R3.wo||0);if(pr.u.uWx){const g=cvO?[1,1,1,0]:wxGrade();gl.uniform4f(pr.u.uWx,g[0],g[1],g[2],g[3])}gl.uniform2i(pr.u.uSzI,pbW,pbH);gl.uniform1i(pr.u.uS,S);gl.uniform1i(pr.u.uHs,glc.height);gl.uniform1i(pr.u.uHb,pbH);
   if(pr.u.uCv!=null){gl.uniform1f(pr.u.uCv,CLD.v);gl.uniformMatrix4fv(pr.u.uVc,false,M4V);gl.uniform3f(pr.u.uCl,CLD.x,CLD.y,CLD.c);gl.uniform1f(pr.u.uCh,(2*CTH+70)*HU);gl.uniform1f(pr.u.uCL,1-.6*dark());gl.uniform2f(pr.u.uPc,pX*S-offX,(pY-13)*S-offY)}gl.bindVertexArray(VB.vFullU);gl.drawArrays(gl.TRIANGLES,0,3)}
 {PI2.length=0;const MZ=M4V[14];R3.mz=MZ;GLW.length=0;for(const p of parts){const W=wpt(p.x,p.y,p.z+gz(p.x,p.y)),[X,Y]=prjW(W).map(Math.round),dd=-(dot3(R3.b,W)+MZ),tp=p.top?1:0;
   if(p.pf==='plume'||p.pf==='ash'){const q=smokeLook(1-p.l/p.L,R3.r[0]*(p.ox||0)+R3.r[2]*(p.oy||0),p.pf==='ash'),h=Math.round(q.r);PI2.push(X-h,Y-h,h*2,h*2,dd,-2-(p.pv|0)%SMK_N-q.th,tp,h,q.c[0],q.c[1],q.c[2],q.a)}
   else if(p.pf==='vsmoke'||p.pf==='steam'){const fi=(p.pf==='steam'?20:10)+2*Math.min(4,Math.floor((1-p.l/p.L)*5));PI2.push(X-7,Y-7,15,15,dd,fi,tp,7,0,0,0,0)}
   else if(p.pf){const fi=(p.pf==='smoke'?5:0)+Math.min(4,Math.floor((1-p.l/p.L)*5));PI2.push(X-4,Y-4,9,9,dd,fi,tp,4,0,0,0,0)}
   else{const c3=hex3(p.col);PI2.push(X,Y,p.s,p.s,dd,-1,tp,0,c3[0],c3[1],c3[2],1);if(p.gl!=null&&p.l>p.gl)GLW.push(X,Y,p.s,p.s,dd)/* lit by something glowing (a meteor's splash): shines through the night while it lasts */}}
  /* fireflies: a dot that brightens and grows as it lights (hidden behind trees and hills like any particle) */
  for(const f of FLY)if(f.b>.2){const W=wpt(f.x,f.y,f.z+gz(f.x,f.y)),[X,Y]=prjW(W).map(Math.round),dd=-(dot3(R3.b,W)+MZ);f.sx=X;f.sy=Y;
   if(f.b>.55){PI2.push(X-1,Y,3,1,dd,-1,0,0,.62,.9,.3,1);PI2.push(X,Y-1,1,3,dd,-1,0,0,.62,.9,.3,1)}PI2.push(X,Y,1,1,dd-.01,-1,0,0,1,1,.72,1)}
  if(METS.length||MTP.length){const C=[[1,1,.92],[1,.9,.5],[1,.6,.22],[.85,.3,.12]],pt=(x,y,za,s,c,a)=>{const W=wpt(x,y,za),q=prjW(W),X=Math.round(q[0]),Y=Math.round(q[1]),dd=-(dot3(R3.b,W)+MZ),h=s>>1;
    if(X<-8||Y<-8||X>pbW+8||Y>pbH+8)return;PI2.push(X-h,Y-h,s,s,dd,-1,0,0,c[0],c[1],c[2],a);GLW.push(X-h,Y-h,s,s,dd)};
   /* trail points: white when new, then yellow, orange, red as they fade */
   for(const q of MTP){const u=q.l/q.L,c=C[q.st?u>.85?1:u>.4?2:3:u>.78?0:u>.5?1:u>.25?2:3];if(q.st&&u>.3)/* a streak: a finer point just behind it */for(const b of[.018,.036])pt(q.x-q.vx*b,q.y-q.vy*b,q.za-q.vz*b,1,C[u>.6?2:3],.85);pt(q.x,q.y,q.za,q.sp?q.bs?Math.max(1,Math.round(q.bs*(.35+.65*u))):1:Math.max(1,Math.round(q.s*(.45+.55*u))),c,q.sp?.95:Math.min(1,.35+u))}
   /* heads: a white-hot core, bigger the lower a falling one comes */
   for(const m of METS){const lo=m.big?1-Math.max(0,Math.min(1,(m.za-m.tz)/m.z0)):0;pt(m.x,m.y,m.za,m.big?4+Math.round(2*lo):m.k>.7?3:2,C[1],1);pt(m.x,m.y,m.za,m.big?2+Math.round(2*lo):1,C[0],1)}}
  /* a hot crater: embers glowing in its floor, flickering, fewer and redder as it cools */
  for(const c of CRATS){const ht=mHeat(c,75);if(!(ht>0)||Math.abs(c.x-R3.fx)+Math.abs(c.y-R3.fy)>=40)continue;const h=Math.min(1,ht/60),n=Math.round(4+14*h),r=mkR(c.sd);for(let i=0;i<18;i++){const a=r()*TAU,d=Math.sqrt(r())*.55,ph=r()*9;if(i>=n)continue;
    const fl=.5+.5*Math.sin(now*(3+ph*.4)+ph);if(fl<.25)continue;const W=wpt(c.x+Math.cos(a)*d,c.y+Math.sin(a)*d,gz(c.x,c.y)+.5),q=prjW(W),X=Math.round(q[0]),Y=Math.round(q[1]),dd=-(dot3(R3.b,W)+MZ);
    const cc=h*fl>.55?[1,.85,.4]:h*fl>.25?[1,.5,.15]:[.8,.22,.08];PI2.push(X,Y,1,1,dd,-1,0,0,cc[0],cc[1],cc[2],1);GLW.push(X,Y,1,1,dd)}}
  if(state!=='title'&&P&&!cvO)wxParts(rdt,PI2,MZ);
  if(state!=='title'&&P&&!cvO&&(ASHP.length||eruAshN()>0))eruAsh(rdt,PI2,MZ);
  if(!TX.pa&&(PI2.length||BOOT.warming)){const ca=mkC(270+SMK_N*72,72),g=ca.getContext('2d');[...SPR.dust,...SPR.smoke].forEach((im,i)=>g.drawImage(im,i*9,0));SPR.vsmoke.forEach((im,i)=>g.drawImage(im,90+i*18,0));SPR.steam.forEach((im,i)=>g.drawImage(im,180+i*18,0));smokeTiles().forEach((im,i)=>g.drawImage(im,270+i*72,0));TX.pa=mkTex(270+SMK_N*72,72,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,ca)}
  if(PI2.length){
   const pr=PG.pt;gl.useProgram(pr.p);bindT(pr,'tA',0,TX.pa);bindT(pr,'tCd',1,FBO.c.t[1]);bindT(pr,'tP',2,FBO.c3.t[0]);bindT(pr,'tPd',3,FBO.c3.t[1]);bindT(pr,'tF',4,FBO.c2.t[0]);bindT(pr,'tFd',5,FBO.c2.t[1]);
   gl.uniform2f(pr.u.uScr,glc.width,glc.height);gl.uniform2f(pr.u.uOffF,offX,offY);gl.uniform1f(pr.u.uSf,S);
   gl.uniform2i(pr.u.uOff,offX,offY);gl.uniform2i(pr.u.uOffP,offPX,offPY);gl.uniform3f(pr.u.uWin,PW?pX*S-offX:0,PW?(pY-13)*S-offY:0,PW&&P.alive?WIN*S*(.72+.28*(R3.wo||0)):0);if(pr.u.uWo)gl.uniform1f(pr.u.uWo,R3.wo||0);if(pr.u.uWx){const g=cvO?[1,1,1,0]:wxGrade();gl.uniform4f(pr.u.uWx,g[0],g[1],g[2],g[3])}gl.uniform2i(pr.u.uSzI,pbW,pbH);gl.uniform1i(pr.u.uS,S);gl.uniform1i(pr.u.uHs,glc.height);gl.uniform1i(pr.u.uHb,pbH);
   gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ZERO,gl.ONE);
   if(particleData.length<PI2.length)particleData=new Float32Array(PI2.length*2);
   particleData.set(PI2);
   gl.bindBuffer(gl.ARRAY_BUFFER,VB.ptI);gl.bufferData(gl.ARRAY_BUFFER,particleData,gl.DYNAMIC_DRAW,0,PI2.length);gl.bindVertexArray(VB.vPt);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,PI2.length/12);gl.disable(gl.BLEND);flyRead(offX,offY)}glowRead(bx,by,MZ)}
 gl.bindVertexArray(null);
 /* 2D overlay: particles, floating text, dusk and night light */
 px.setTransform(1,0,0,1,0,0);px.clearRect(0,0,pbW,pbH);px.imageSmoothingEnabled=false;
 /* no placement outline: the item's own preview,
    tinted for a spot that works or doesn't, is the guide */
 wallBars(p=>{const[X,Y]=prj(p.x,p.y,gz(p.x,p.y));return[X,Y-(WBH[p.k]||24)]});
 for(const t of texts){const[X,Y]=prj(t.x,t.y,gz(t.x,t.y)).map(Math.round),im=textSpr(t.txt,t.col);/* fades out over its last moments instead of blinking */px.globalAlpha=Math.min(1,t.l/.35);px.drawImage(im,X-(im.width>>1),Math.round(Y-t.z))}px.globalAlpha=1;
 const du=cvO?0:Math.max(0,1-Math.abs(time-.63)/.07);if(du>0){px.fillStyle=`rgba(255,110,40,${du*.15})`;px.fillRect(0,0,pbW,pbH)}
 if(state!=='title')drawWeather(rdt);if(state!=='title'&&P&&!cvO)eruGlow();
 const dk=cvO?1.09:dark();if(dk>.01){const L=[];if(cvO)caveLights(L);if(state!=='title'&&P.alive){const[X,Y]=prj(P.x,P.y,gz(P.x,P.y));/* no glow of your own at night: only a torch in hand lights you */if(heldTorchNear(P.x,P.y,1))L.push({x:X,y:Y-14,r:(cvO?138:100)+(Math.floor(now*9)%3)*3,w:1});else if(P.inv.lamp>0)L.push({x:X,y:Y-12,r:cvO?118:88,w:0})}
  /* co-op: the other players' torches light the night as yours does */
  if(NET.role&&state!=='title')for(const p of(NET.role==='host'?PL.slice(1):Object.values(NET.others)))if(p._x!=null&&p.alive&&isTorch(p.tool)){const[X,Y]=prj(p._x,p._y,gz(p._x,p._y));L.push({x:X,y:Y-14,r:100+(Math.floor(now*9+2)%3)*3,w:1})}
  for(const o of burning()){const[X,Y]=prj(o.x,o.y,gz(o.x,o.y));L.push({x:X,y:Y-o.up,r:o.r+(Math.floor(now*11)%3)*3,w:1})}
  for(const f of fires)if(f.fuel>0){const[X,Y]=prj(f.x,f.y,gz(f.x,f.y));L.push({x:X,y:Y-6,r:f.k==='torch'?(f.tar?74:58)+(Math.floor(now*9+f.ph)%3)*3:(92+(Math.floor(now*9+f.ph)%3)*3)*Math.min(1,.45+f.fuel/60),w:1})}
  /* meteors: the ground brightening under one as it comes down; the flash where it lands; a hot one glowing faintly */
  for(const f of FURNACES)if(f.smeltT>0){
   const a=f.ang||0,[x,y]=prjW([f.x*TU-7*Math.sin(a),gz(f.x,f.y)*HU+6,f.y*TU+7*Math.cos(a)]);
   L.push({x,y,r:48+3*Math.sin(now*9+f.x),w:1})}
  for(const m of METS)if(m.big){const lo=1-Math.max(0,Math.min(1,(m.za-m.tz)/m.z0));if(lo>.25){const[X,Y]=prj(m.imp.x,m.imp.y,m.tz);L.push({x:X,y:Y,r:40+150*lo*lo,w:1})}}
  for(const f of MSH.fl){const[X,Y]=prj(f.x,f.y,gz(f.x,f.y)),k=f.l/f.L;L.push({x:X,y:Y-4,r:f.r*(f.lin?k:k*k),w:k<.6||f.lin?1:0})}
  for(const c of CRATS){const ht=mHeat(c,75);if(ht>0){const[X,Y]=prj(c.x,c.y,gz(c.x,c.y));L.push({x:X,y:Y-1,r:12+26*Math.min(1,ht/60),w:1})}}
  for(const p of MTRS){const ht=mHeat(p,150);if(ht>0){const[X,Y]=prj(p.x,p.y,gz(p.x,p.y));L.push({x:X,y:Y-2,r:14+22*Math.min(1,ht/90),w:1})}}
  for(const v of vents.slice(0,12)){const[X,Y]=prj(v.x,v.y,gz(v.x,v.y));L.push({x:X,y:Y-2,r:44+(Math.floor(now*7+v.ph)%3)*3,w:1})}
  /* each lit firefly lights a little round it */
  if(VOLC&&!cvO&&Math.hypot(VOLC.x-R3.fx,VOLC.y-R3.fy)<R3.vr+VOLC.rb){const V=VOLC,[X,Y]=prj(V.x,V.y,V.lvH);L.push({x:X,y:Y,r:150+(Math.floor(now*5)%3)*6,w:1})}
  lighting(dk,L.map(l=>Object.assign(l,{x:Math.round(l.x),y:Math.round(l.y)})),bx,by)}
 if(state!=='title'&&!cvO)drawBolt();
 warnMarks(d=>prj(d.x,d.y,gz(d.x,d.y)));
 // Small pixel check above nearby stations with output to collect.
 for(const p of finished){
  const [u,v]=prj(p.x,p.y,gz(p.x,p.y)),x=Math.round(u)-4,y=Math.round(v)-(p.k==='fire'?20:29);
  for(const border of [1,0]){
   px.fillStyle=border?'#372617':'#ffd674';
   for(let i=0;i<8;i++)px.fillRect(x+i-border,y+5-Math.abs(i-2)-border,1+2*border,2+2*border)}}
 if(state==='play'&&P.iT?.k==='till'&&hoeReady()&&!placing)drawTillTile(P.iT);
 c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,cv.width,cv.height);c.imageSmoothingEnabled=false;c.drawImage(pb,-offX,-offY,pbW*S,pbH*S);
 {const el=$('pick'),hp=pickupProgress(),it=state==='play'&&P.iT&&!(foodHeld()&&P.iT.k!=='raftctx'&&!P.iT.feed)&&!(P.iT.k==='dismount'&&saddleUse())&&(P.stillT>.25||hp>0)&&P.grab<=0&&P.atk<=0&&!document.body.classList.contains('touch')?P.iT:null,lt=it&&(it.p||P);
  if(lt){let[X,Y]=prj(lt.x,lt.y,gz(lt.x,lt.y));
   /* keep it off the player: anchored 10px above the thing, but never lower than just over the player's head (the player
      stands about 30px tall), and when the thing is right beside the player it goes over the head */
   Y-=10;{const[PX,PY]=prj(P.x,P.y,gz(P.x,P.y)),top=PY-(P.jz||0)-33-(P.mnt?20:0);if(lt===P||(Math.abs(X-PX)<26&&Y>top))Y=Math.min(Y,top),X=lt===P?PX:X}
   const key=inMode==='pad'?'X':'F',txt=`<b>${key}</b> ${it.label==='In use'?'<i class="useLock"></i>':''}${it.label}`+(it.hint?` <span class="ph">· ${it.hint}</span>`:'')+(hp?`<i class="hbar" style="width:${Math.round(hp*20)*5}%"></i>`:'');
   if(hudC.pk!==txt){el.innerHTML=txt;hudC.pk=txt}el.style.left=((X*S-offX)/DPR).toFixed(1)+'px';el.style.top=((Y*S-offY)/DPR).toFixed(1)+'px'}
  if(hudC.pkOn!==!!lt){hudC.pkOn=!!lt;el.classList.toggle('on',!!lt)}}
 if(DBG.on&&state!=='title')drawDbg(c,offX,offY);
 drawMini()}

function render(dt){rdt=dt;
 if(!ready){c.fillStyle='#0b1a14';c.fillRect(0,0,cv.width,cv.height);return}
 frameNo++;let tx,ty,fx=0,fy=0;if(state==='title'){const a=now*TPAN;tx=Math.cos(a)*N*2.6;ty=N*8+Math.sin(a)*N*1.3-30}else{[fx,fy]=scrF(P);tx=fx;ty=fy-12}
 const ck=1-Math.exp(-5*dt);cam.x+=(tx-cam.x)*ck;cam.y+=(ty-cam.y)*ck;
 /* pixel-locked follow: the view centre is the player's own rounded pixel plus a smooth lag,
    so the player never shimmers against the screen while the ground scrolls in whole pixels */
 let ox=cam.x,oy=cam.y;if(state!=='title'){ox=Math.round(fx)+(cam.x-fx);oy=Math.round(fy)+(cam.y-fy)}
 const shx=shake>0?Math.round((R()-.5)*shake*9):0,shy=shake>0?Math.round((R()-.5)*shake*9):0,vx=ox-cv.width/S/2+shx,vy=oy-cv.height/S/2+shy,bx=Math.floor(vx),by=Math.floor(vy);
 px.setTransform(1,0,0,1,-bx,-by);px.imageSmoothingEnabled=false;
 px.fillStyle=WP[Math.floor(now*5)%8];px.fillRect(bx,by,pbW,pbH);
 {const c0=Math.floor((bx+OX)/CS),c1=Math.floor((bx+OX+pbW)/CS),r0=Math.floor(by/CS),r1=Math.floor((by+pbH)/CS);let pre=0;
  const fa=.55+.35*Math.sin(now*1.9),fdy=Math.sin(now*.95)>.35?1:0;
  for(let cy=r0;cy<=r1;cy++)for(let cx=c0;cx<=c1;cx++)if(cx>=0&&cy>=0&&cx<CXN&&cy<CYN){const ch=chunk(cx,cy);px.drawImage(ch.c,cx*CS-OX,cy*CS);if(ch.f){px.globalAlpha=fa;px.drawImage(ch.f,cx*CS-OX,cy*CS+fdy);px.globalAlpha=1}}
  for(let cy=r0-1;cy<=r1+1&&!pre;cy++)for(let cx=c0-1;cx<=c1+1&&!pre;cx++)if(cx>=0&&cy>=0&&cx<CXN&&cy<CYN&&!CHK.has(cy*1000+cx)){chunk(cx,cy);pre=1}}
 const X0=bx-40,X1=bx+pbW+40,Y0=by-10,Y1=by+pbH+90;
 const vents=[];for(const d of decor){if(d.X===undefined){const v=vw(d.x,d.y);d.X=Math.round((v[0]-v[1])*16);d.Y=Math.round((v[0]+v[1])*8)}if(d.X<X0||d.X>X1||d.Y<Y0||d.Y>by+pbH+12||grassCut(d))continue;const fr=d.fr,im=fr.length>1?fr[(Math.floor(now*(d.sp??DSPK[d.k]??0)+d.ph)%fr.length+fr.length)%fr.length]:fr[0];
  px.drawImage(im,d.X-(im.width>>1),d.Y-im.height+1);if(d.k==='vent'){vents.push(d);if(R()<dt*.9)puff(d.x,d.y,'smoke',3)}}
 for(const p of THERM){const[X,Y]=scr(p);if(X<X0||X>X1||Y<Y0||Y>Y1)continue;vents.push({X,Y,ph:p.ph});thermSmoke(p,dt)}
 list.length=0;const vis=o=>{const v=vw(o.x,o.y),X=(v[0]-v[1])*16,Y=(v[0]+v[1])*8;return X>X0&&X<X1&&Y>Y0&&Y<Y1};
 const sky=[];for(const p of props)if(vis(p))list.push(p);for(const d of dinos)if(!d.dead&&vis(d))(d.sp.fly&&d.alt>20?sky:list).push(d);for(const o of drops)if(vis(o))list.push(o);if(state!=='title')list.push(P);
 for(const p of parts)if(!p.top&&vis(p))list.push(p);
 list.sort((a,b)=>dep(a)-dep(b));
 for(const f of fires)if(f.fuel>0&&vis(f)){const[X,Y]=scr(f),g=SPR.glow;px.globalAlpha=.75+Math.sin(now*9+f.ph)*.15;px.drawImage(g,X-(g.width>>1),Y-(g.height>>1)-1);px.globalAlpha=1}
 for(const o of list){if(o.pt)continue;const[X,Y]=scr(o);if(o===P)shd(X,Y,P.alive?6:9);else if(o.dino)shd(X,Y,o.sp.fly?Math.max(2,6-o.alt/14):o.sp.sh*(o.dying?1.2:1));else if(o.drop)shd(X,Y,4);else if(WALL[o.k]){const w=wallShadow(((o.d||0)+rot*2)%8);px.drawImage(w,X-13,Y-8)}else if(!(o.k==='tree'&&o.hp<=0)&&o.k!=='raft')shd(X,Y,SHR[o.k]||6)}
 for(const o of sky){const[X,Y]=scr(o);shd(X,Y,Math.max(2,6-o.alt/14))}
 for(const o of list){if(o.pt){drawPart(o);continue}const[X,Y]=scr(o);if(o===P)drawPlayer(X,Y);else if(o.dino)o.sp.fly?drawPtero(o,X,Y):drawDino(o,X,Y);else if(o.drop)spr(o.k==='hide'?SPR.furI:MD.find?.[o.k]||SPR.meat,0,0,X,Y-1);else drawProp(o,X,Y)}
 if(state!=='title'&&P.alive&&covered(list)){const[X,Y]=scr(P);px.globalAlpha=.34;drawPlayer(X,Y);px.globalAlpha=1}
 drawGhost();
 sky.sort((a,b)=>dep(a)-dep(b));for(const o of sky){const[X,Y]=scr(o);drawPtero(o,X,Y)}
 for(const p of parts)if(p.top)drawPart(p);
 wallBars(p=>{const[X,Y]=scr(p);return[X,Y-(WBH[p.k]||24)]});
 for(const t of texts){const[X,Y]=scr(t),im=textSpr(t.txt,t.col);px.globalAlpha=Math.min(1,t.l/.35);px.drawImage(im,X-(im.width>>1),Math.round(Y-t.z))}px.globalAlpha=1;
 px.setTransform(1,0,0,1,0,0);
 const du=Math.max(0,1-Math.abs(time-.63)/.07);if(du>0){px.fillStyle=`rgba(255,110,40,${du*.15})`;px.fillRect(0,0,pbW,pbH)}
 const dk=dark();if(dk>.01){const L=[];if(state!=='title'&&P.alive){const[X,Y]=scr(P);if(heldTorchNear(P.x,P.y,1))L.push({x:X-bx,y:Y-by-14,r:(P.tool==='ttorch'?116:100)+(Math.floor(now*9)%3)*3,w:1})}
  for(const o of burning()){const[X,Y]=scr(o);L.push({x:X-bx,y:Y-by-o.up,r:o.r+(Math.floor(now*11)%3)*3,w:1})}
  for(const f of fires)if(f.fuel>0){const[X,Y]=scr(f);L.push({x:X-bx,y:Y-by-6,r:f.k==='torch'?(f.tar?74:58)+(Math.floor(now*9+f.ph)%3)*3:(92+(Math.floor(now*9+f.ph)%3)*3)*Math.min(1,.45+f.fuel/60),w:1})}
  for(const v of vents.slice(0,12))L.push({x:v.X-bx,y:v.Y-by-2,r:44+(Math.floor(now*7+v.ph)%3)*3,w:1});
  lighting(dk,L,bx,by);
  if(dk>.4)for(const d of dinos){if(!d.sp.carn||d.dr!==frameNo||d.dying)continue;const ey=SPR[d.k].eyes[d.dd][d.df];px.fillStyle=`rgba(255,228,90,${Math.min(1,(dk-.4)*1.8)})`;for(const[a,b]of ey)px.fillRect(d.X-bx+a,d.Y-by+b,1,1)}}
 warnMarks(d=>{const[X,Y]=scr(d);return[X-bx,Y-by]});
 c.imageSmoothingEnabled=false;c.drawImage(pb,-Math.round((vx-bx)*S),-Math.round((vy-by)*S),pbW*S,pbH*S);
 drawMini()}
/* under cloud the world goes darker, greyer and a little cooler: done in the final GL passes (uWx), where the
   colour drains a little and the whole picture is multiplied down. Light rain is a touch dimmer, a shower clearly
   darker, a thunderstorm properly gloomy. The rain and snow themselves are 3D (wxParts) */
const wxGrade=()=>{const ov=overcast(),m=ov*.3+WX.storm*.15;return[1-m*1.05,1-m*.95,1-m*.75,Math.max(ov*.35*(1-eruGrey()),Math.min(1,WX.rain*.85+WX.storm*.15)*.35,eruGrey()*.16)]};
function drawWeather(dt){}
/* every frame, whatever the screen: weather beds, area ambience, music */
function sndTick(dt){rainTick();fireTick();loopTick();ambTick(dt);muTick(dt);flapTick();pWaterTick()}
/* rain and snow in the world: each drop is a point falling through the air over the ground in view, drawn as a short
   streak along its fall, depth-tested like everything else (so it passes behind trees and creatures). Where it lands
   it makes a tiny splash; on water, a tiny splash and then a small ring spreading out. Snowflakes drift down and
   just settle. A drop is placed by where it will land, anywhere on screen; one landing near the top of the view
   starts above the top edge and falls into sight, so splashes and rings cover the whole view, not just the middle */
const WP3={d:[],f:[],fx:[]},RAINC=[.8,.87,.96],SPLC=[.9,.95,1],RINGC=[.84,.93,.99],SNOWC=[.97,.98,1];
function wxSpot(top){for(let t=0;t<24;t++){const S=(pbW+pbH)/16+6,x=P.x+(R()*2-1)*S,y=P.y+(R()*2-1)*S,g=gz(x,y),[X,Y]=prj(x,y,g);
  if(X>-12&&X<pbW+12&&Y>-8&&Y<pbH+8)return{x,y,h:top?g+120+R()*50:g+R()*170,g,v:.85+R()*.3}}return null}
function wxParts(dt,PI2,MZ){const near=islDist(ISD.s,P.x,P.y)<44,sn=near?WX.rain:0,rn=WX.cold?0:WX.rain,A=pbW*pbH/(400*300),D=WP3.d,F=WP3.f,FX=WP3.fx;
 const dep=(x,y,h)=>{const W=wpt(x,y,h);return-(dot3(R3.b,W)+MZ)},put=(X,Y,dd,c,a)=>PI2.push(X,Y,1,1,dd,-1,0,0,c[0],c[1],c[2],a);
 const wv=WX.wind*3.2,wx=Math.cos(WX.wd)*wv,wy=Math.sin(WX.wd)*wv,nl=1-.5*dark();
 /* rain */
 const nR=Math.round(rn*560*A);while(D.length<nR){const p=wxSpot(false);if(!p)break;D.push(p)}if(D.length>nR)D.length=nR;
 for(let i=0;i<D.length;i++){const d=D[i],vz=260*d.v;d.h-=vz*dt;d.x+=wx*dt;d.y+=wy*dt;
  if(d.h<=d.g){const w=!land(d.x,d.y);if(FX.length<900&&!(near&&snowK(d.x,d.y)>.3))FX.push({x:d.x,y:d.y,h:d.g,t:0,w});const p=wxSpot(true);if(p)D[i]=p;continue}
  if((frameNo+i)%8===0){d.g=gz(d.x,d.y);const[X]=prj(d.x,d.y,d.h);if(X<-16||X>pbW+16){const p=wxSpot(true);if(p)D[i]=p;continue}}
  if(near&&snowK(d.x,d.y)>(d.v-.85)/.3)continue;/* over the snowy country it's snow */
  /* the streak: from where it is now back up along its path, about 5 pixels */
  const k=.018,x1=d.x-wx*k,y1=d.y-wy*k,h1=d.h+vz*k,[Xa,Ya]=prj(d.x,d.y,d.h),[Xb,Yb]=prj(x1,y1,h1),n=Math.max(1,Math.round(Math.max(Math.abs(Xb-Xa),Math.abs(Yb-Ya)))),da=dep(d.x,d.y,d.h),db=dep(x1,y1,h1);
  for(let q=0;q<n;q++){const u=q/n;put(Math.round(Xa+(Xb-Xa)*u),Math.round(Ya+(Yb-Ya)*u),da+(db-da)*u,RAINC,(.62-.3*u)*nl)}}
 /* splashes and rings */
 let j=0;for(const e of FX){e.t+=dt;const life=e.w?.5:.16;if(e.t>=life)continue;FX[j++]=e;const[X0,Y0]=prj(e.x,e.y,e.h),X=Math.round(X0),Y=Math.round(Y0),dd=dep(e.x,e.y,e.h)-1;
  if(e.t<.1){if(e.t<.05)put(X,Y-1,dd,SPLC,.75*nl);else{put(X-1,Y-1,dd,SPLC,.65*nl);put(X+1,Y-1,dd,SPLC,.65*nl)}}
  if(e.w&&e.t>.04){const u=(e.t-.04)/.46,r=1+u*3,m=r<2?6:10;for(let q=0;q<m;q++){const a=q/m*TAU;put(Math.round(X+Math.cos(a)*r),Math.round(Y+Math.sin(a)*r*.5),dd,RINGC,.68*(1-u*u)*nl)}}}
 FX.length=j;
 /* snow, where it's snowy country (snowK): each flake has its own place in the crowd (q), and falls only where there's that much */
 const fl0=t=>{const p=wxSpot(t);if(p){p.ph=R()*TAU;p.b=R()<.25;p.q=R();p.o=p.q<snowK(p.x,p.y)}return p};
 const nS=Math.round(sn*450*A);for(let q=0;F.length<nS&&q<12;){const p=fl0(false);if(p)F.push(p);else q++}if(F.length>nS)F.length=nS;
 for(let i=0;i<F.length;i++){const f=F[i];f.h-=(22+16*f.v)*dt;f.x+=(wx*.6+Math.sin(now*1.2+f.ph)*.25)*dt;f.y+=(wy*.6+Math.cos(now*.9+f.ph)*.25)*dt;
  if(f.h<=f.g){const p=fl0(true);if(p)F[i]=p;continue}
  if((frameNo+i)%8===0){f.g=gz(f.x,f.y);const[X]=prj(f.x,f.y,f.h);if(X<-16||X>pbW+16){const p=fl0(true);if(p)F[i]=p;continue}f.o=f.q<snowK(f.x,f.y)}
  if(!f.o)continue;
  const[X,Y]=prj(f.x,f.y,f.h),dd=dep(f.x,f.y,f.h);if(f.b)PI2.push(Math.round(X),Math.round(Y),2,2,dd,-1,0,0,SNOWC[0],SNOWC[1],SNOWC[2],.9*nl);else put(Math.round(X),Math.round(Y),dd,SNOWC,.9*nl)}}
/* lightning: the whole view lights up (flickering), and the bolt cracks down from the top of the view to the ground */
function drawBolt(){if(WX.fl>.01){const f=WX.fl*(Math.sin(now*60+WX.flS)>-.3?1:.45);px.fillStyle=`rgba(232,238,255,${(f*.42).toFixed(3)})`;px.fillRect(0,0,pbW,pbH)}
 const b=WX.bolt;if(!b)return;const[X,Y]=prj(b.x,b.y,gz(b.x,b.y)),top=-4,P2=b.pts.map(([dx,u])=>[Math.round(X+dx),Math.round(top+(Y-top)*u)]);
 const line=(a,c,w)=>{const n=Math.max(Math.abs(c[0]-a[0]),Math.abs(c[1]-a[1]),1);for(let k=0;k<=n;k++)px.fillRect(Math.round(a[0]+(c[0]-a[0])*k/n)-(w>>1),Math.round(a[1]+(c[1]-a[1])*k/n),w,1)};
 px.fillStyle='rgba(150,180,255,.55)';for(let i=0;i<P2.length-1;i++)line(P2[i],P2[i+1],3);
 px.fillStyle='#f4f8ff';for(let i=0;i<P2.length-1;i++)line(P2[i],P2[i+1],1);
 const k=b.br,q=P2[k],e=[q[0]+(P2[k+1][0]>q[0]?-1:1)*(8+k),q[1]+10+k];line(q,e,1)}
function lighting(A,L,bx,by){LVb.fill(0);WMb.fill(0);
 for(let i=0;i<GLW.length;i+=5){const X=GLW[i],Y=GLW[i+1],w=GLW[i+2],h=GLW[i+3],dd=GLW[i+4];for(let y=Y;y<Y+h;y++)for(let x=X;x<X+w;x++)if(x>=0&&y>=0&&x<pbW&&y<pbH&&glowSeen(x,y,dd))LVb[y*pbW+x]=4}
 /* a firefly the GPU found in view last frame (flyRead) keeps its own pixels out of the night; nothing round it is lit */
 if(R3.ok!==false)for(const f of FLY)if(f.vis&&f.b>.2&&f.sx>=1&&f.sy>=1&&f.sx<pbW-1&&f.sy<pbH-1){const k=f.sy*pbW+f.sx;LVb[k]=4;if(f.b>.55){LVb[k-1]=Math.max(LVb[k-1],3);LVb[k+1]=Math.max(LVb[k+1],3);LVb[k-pbW]=Math.max(LVb[k-pbW],3);LVb[k+pbW]=Math.max(LVb[k+pbW],3)}}
 for(const l of L){const r=l.r,x0=Math.max(0,Math.floor(l.x-r)),x1=Math.min(pbW-1,Math.ceil(l.x+r)),y0=Math.max(0,Math.floor(l.y-r/2)),y1=Math.min(pbH-1,Math.ceil(l.y+r/2));
  for(let y=y0;y<=y1;y++){const dy=(y-l.y)*2;for(let x=x0;x<=x1;x++){const dx=x-l.x,d=Math.sqrt(dx*dx+dy*dy)/r;if(d>=1)continue;
   const k=y*pbW+x,v=Math.max(0,Math.min(4,Math.floor((1-d)*5.4+B4[((x+bx)&3)+(((y+by)&3)<<2)]-.5)));if(v>LVb[k])LVb[k]=v;if(l.w&&v>WMb[k])WMb[k]=v}}}
 const dk=[],wm=[];for(let v=0;v<=4;v++){dk.push(C32(CV&&CV.on?'#050409':'#0a1034',Math.min(1,A*.86*(1-v/4))));wm.push(C32('#ff9a3c',A*.2*v/4))}
 for(let k=0;k<LVb.length;k++){const v=LVb[k],w=WMb[k];ov32[k]=w>=2&&v>=2?wm[w]:dk[v]}
 ghostGlow(A,bx,by);
 ovX.putImageData(ovI,0,0);px.drawImage(ovC,0,0)}
/* the build preview glows in the dark: its own shapes are found on screen (each part's ellipsoid, seen along the view)
   and the night is left off them, so the bright green (or red) preview shows at full strength, with a soft rim of
   its colour round it (one clean pixel). Nothing else is lit */
const GHM={m:null,w:0};
function ghostGlow(A,bx,by){const g=R3.gh;if(!g||!g.L||!g.L.length||A<.05)return;const r=R3.r,u=R3.u,b=R3.b,W=pbW,H=pbH;
 if(GHM.w!==W*H){GHM.m=new Uint8Array(W*H);GHM.w=W*H}const M=GHM.m;let x0=W,x1=-1,y0=H,y1=-1;const mark=[];
 for(const q of g.L){const D=q.A.D,n=q.A.n,ca=Math.cos(q.ang),sa=Math.sin(q.ang),S=q.S||1;
  for(let i=0;i<n;i++){const o=i*16,lx=D[o]*S,ly=D[o+1]*S,lz=D[o+2]*S,C=[q.W[0]+ca*lx-sa*lz,q.W[1]+ly,q.W[2]+sa*lx+ca*lz];
   const ax=[0,1,2].map(j=>{const X=D[o+3+j*3]*S,Y=D[o+4+j*3]*S,Z=D[o+5+j*3]*S;return[ca*X-sa*Z,Y,sa*X+ca*Z]});
   const m=[[ax[0][0],ax[1][0],ax[2][0]],[ax[0][1],ax[1][1],ax[2][1]],[ax[0][2],ax[1][2],ax[2][2]]],
    det=m[0][0]*(m[1][1]*m[2][2]-m[1][2]*m[2][1])-m[0][1]*(m[1][0]*m[2][2]-m[1][2]*m[2][0])+m[0][2]*(m[1][0]*m[2][1]-m[1][1]*m[2][0]);if(Math.abs(det)<1e-6)continue;
   const iv=[[(m[1][1]*m[2][2]-m[1][2]*m[2][1])/det,(m[0][2]*m[2][1]-m[0][1]*m[2][2])/det,(m[0][1]*m[1][2]-m[0][2]*m[1][1])/det],
    [(m[1][2]*m[2][0]-m[1][0]*m[2][2])/det,(m[0][0]*m[2][2]-m[0][2]*m[2][0])/det,(m[0][2]*m[1][0]-m[0][0]*m[1][2])/det],
    [(m[1][0]*m[2][1]-m[1][1]*m[2][0])/det,(m[0][1]*m[2][0]-m[0][0]*m[2][1])/det,(m[0][0]*m[1][1]-m[0][1]*m[1][0])/det]];
   const ivv=v=>[iv[0][0]*v[0]+iv[0][1]*v[1]+iv[0][2]*v[2],iv[1][0]*v[0]+iv[1][1]*v[1]+iv[1][2]*v[2],iv[2][0]*v[0]+iv[2][1]*v[1]+iv[2][2]*v[2]];
   const dv=ivv(b),AA=dv[0]*dv[0]+dv[1]*dv[1]+dv[2]*dv[2],rr=Math.max(Math.hypot(...ax[0]),Math.hypot(...ax[1]),Math.hypot(...ax[2]));
   const cx=dot3(r,C)-bx,cy=-dot3(u,C)-by,xa=Math.max(0,Math.floor(cx-rr)),xb=Math.min(W-1,Math.ceil(cx+rr)),ya=Math.max(0,Math.floor(cy-rr)),yb=Math.min(H-1,Math.ceil(cy+rr));
   for(let y=ya;y<=yb;y++)for(let x=xa;x<=xb;x++){const k=y*W+x;if(M[k])continue;const sx=x+.5+bx,sy=y+.5+by,
     P0=[r[0]*sx-u[0]*sy-C[0],r[1]*sx-u[1]*sy-C[1],r[2]*sx-u[2]*sy-C[2]],o2=ivv(P0),B=2*(o2[0]*dv[0]+o2[1]*dv[1]+o2[2]*dv[2]),Cc=o2[0]*o2[0]+o2[1]*o2[1]+o2[2]*o2[2]-1;
    if(B*B-4*AA*Cc>=0){M[k]=1;mark.push(k);if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}}}}
 if(!mark.length)return;const rim=C32(g.ok?'#62ff7a':'#ff5444',A*.6);
 for(let y=Math.max(0,y0-1);y<=Math.min(H-1,y1+1);y++)for(let x=Math.max(0,x0-1);x<=Math.min(W-1,x1+1);x++){const k=y*W+x;if(M[k])continue;
  if((x>0&&M[k-1])||(x<W-1&&M[k+1])||(y>0&&M[k-W])||(y<H-1&&M[k+W]))ov32[k]=rim}
 const fill=C32(g.ok?'#62ff7a':'#ff5444',A*.22);for(const k of mark){ov32[k]=fill;M[k]=0}}
const mm=$('mm'),mx=mm.getContext('2d');
/* ----