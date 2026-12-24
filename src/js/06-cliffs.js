------ cliffs: rocky plateaus with cliff faces, gullies (ramps) and vines ----------
   Plateaus one or two levels high (CTH px each) in country that suits them (highlands, badlands, forest, tundra...), away
   from water and the start. A smooth field E (own random stream: nothing else in the world changes); level k where E
   passes CA[k]. Heights live on a half-tile grid (PHG); the drop sits in a narrow band (CWW tiles) along each contour,
   hidden by rock-column wall segments (CLS) laid along it; the band itself can't be walked (CDG = distance to a drop). */
/* cliffs are on, except in worlds from saves made before them (the old sizes: s1/m1/l1), which must stay flat to
   load as they were; #nocliffs in the address turns them off for testing */
const CLIFFS_ON=!/nocliffs/.test(location.hash)&&!['s1','m1','l1'].includes(WSIZE),CTH=44,CA=[.5,.655];let PHG=null,PHM=null,rampZone=()=>false,CDG=null,CLS=[],CLB=null,CLW=0,CE=null,RMP=[],CTHt=null,CTB=null,CLDBG=null,VINES=[],VRES=[];
const CBIO={2:.45,3:.3,5:.75,6:1,7:1,8:.55,9:.4,10:.6,15:.25},CLM={6:3,8:1,9:2,10:2,7:2};
/* the rock of a whole plateau: whichever kind most of the ground a little way inside it calls for (so a face doesn't
   switch rock piece by piece where the plateau crosses into other country) */
const CLROCK=(x,y)=>{const c=[0,0,0,0];for(let v=-2;v<=2;v++)for(let u=-2;u<=2;u++){const t=tile(Math.floor(x)+u*2,Math.floor(y)+v*2);if(t)c[CLM[t===TALL?2:t]||0]++}let b=0;for(let k=1;k<4;k++)if(c[k]>c[b])b=k;return b};/* rock by country: tan, basalt, grey, red sandstone */
/* made outside genCliffs on purpose: a function created inside it would keep its whole scope alive after it returns,
   and with it every map-sized working grid (hundreds of MB on the biggest world) */
/* a typed-array map without Float32Array.from's slow per-element callback path */
const f32map=(F,fn)=>{const o=new Float32Array(F.length);for(let k=0;k<F.length;k++)o[k]=fn(F[k]);return o};
/* pieces binned by position (cell s tiles): near(x,y,r) lists those whose middle may be within r, in their original order */
const binPieces=(L,s)=>{const M=new Map();L.forEach((o,i)=>{const k=Math.floor(o.y/s)*65536+Math.floor(o.x/s);let l=M.get(k);if(!l)M.set(k,l=[]);l.push(i)});
 return(x,y,r)=>{const ix=[];for(let j=Math.floor((y-r)/s);j<=Math.floor((y+r)/s);j++)for(let i=Math.floor((x-r)/s);i<=Math.floor((x+r)/s);i++){const l=M.get(j*65536+i);if(l)ix.push(...l)}ix.sort((a,b)=>a-b);return ix.map(i=>L[i])}};
const mkRampZone=(RA0,RA1,RW2)=>(x,y)=>{for(const R of RMP){const ex=x-R.x,ey=y-R.y;if(Math.abs(ex)>9||Math.abs(ey)>9)continue;const a=ex*R.nx+ey*R.ny,b=Math.abs(-ex*R.ny+ey*R.nx);if(a<RA1+1.8&&a>RA0-3.2&&b<RW2+.9)return true}return false};
// Share the generated slope profile and spatial index with creature movement.
const RA1=2.4,RA0=-1.6,RW2=1.25,RMPB=new Map();
function rampRise(a){
 const t=Math.max(0,Math.min(1,(RA1-a)/(RA1-RA0)));
 return t*t*(3-2*t)}
function genCliffs(){RMPB.clear();PHG=null;VINES=[];PHM=null;CDG=null;CLS=[];CLB=null;CE=null;RMP=[];CTHt=null;CTB=null;if(!CLIFFS_ON)return;
 const r=mkR((WSEED^0x2c1f)|0),o=[r()*300,r()*300,r()*300,r()*300],p1=15*BSC,p2=5.5*BSC,n=2*N+1,sm2=t=>t<=0?0:t>=1?1:t*t*(3-2*t);
 /* suitability per tile, softened over the neighbours so a plateau fades out at a biome border instead of stopping on it */
 let W=new Float32Array(N*N);for(let k=0;k<N*N;k++){const t=T[k]===TALL?15:T[k];W[k]=(CBIO[t]||0)*sm2((SDT[k]-3)/4)*sm2((Math.hypot(k%N+.5-START[0],((k/N)|0)+.5-START[1])-9)/6)*(VOLC?sm2((Math.hypot(k%N+.5-VOLC.x,((k/N)|0)+.5-VOLC.y)-VOLC.rb*1.15-3)/6):1)}
 for(let it=0;it<3;it++){const V=new Float32Array(N*N);for(let j=1;j<N-1;j++)for(let i=1;i<N-1;i++){let a=0;for(let v=-1;v<=1;v++)for(let u=-1;u<=1;u++)a+=W[(j+v)*N+i+u];V[j*N+i]=a/9}W=V}
 const Wt=(x,y)=>{const fx=x-.5,fy=y-.5,i=Math.max(0,Math.min(N-2,Math.floor(fx))),j=Math.max(0,Math.min(N-2,Math.floor(fy))),ax=Math.min(1,Math.max(0,fx-i)),ay=Math.min(1,Math.max(0,fy-j)),k=j*N+i;
  return W[k]*(1-ax)*(1-ay)+W[k+1]*ax*(1-ay)+W[k+N]*(1-ax)*ay+W[k+N+1]*ax*ay};
 /* broad shapes, plus finer, sharper detail so the edges are rocky: promontories and notches (~3 tiles), and creased
    noise (|n-.5|) at ~1.5 tiles that turns curves into angles */
 const E=CE=new Float32Array(n*n);for(let j=0;j<n;j++)for(let i=0;i<n;i++){const x=i/2,y=j/2,wt=Wt(x,y);if(wt===0)continue;
  E[j*n+i]=(vn(x/p1+o[0],y/p1+o[1])*.6+vn(x/p2+o[2],y/p2+o[3])*.26+vn(x/3.1+o[1]*.7,y/3.1+o[0]*.9)*.1+(.5-Math.abs(vn(x/1.6+o[3]*.8,y/1.6+o[2]*.6)-.5))*.1)*wt}
 /* where the ledge between the two levels would be narrower than CLW tiles (the gap between the contours is about
    (CA1-CA0)/slope), the lower level's edge moves in to meet the upper one (E0), so the two faces become one tall face
    with no seam; it eases back out over .6 tile where the levels part */
 const CLWm=1.1,E0=new Float32Array(n*n),CSs=new Float32Array(n*n);
 /* how far (tiles) to the upper level: only where there IS one close by can the lower edge move in to meet it */
 /* the same two-pass chamfer distances, kept only below cap (every use compares them with something smaller, so all
    decisions come out the same), and done in 32-point stretches of a row: a stretch that is all 0 can't change, and
    one with nothing under the cap in it or next to it stays as it is. Same answers, far less work on a big map */
 const CHAM=(D,cap=2)=>{const C=32,nc=Math.ceil(n/C),Z=new Uint8Array(n*nc),S=new Uint8Array(n*nc);
   const flag=(j,c)=>{let z=1,s=0;for(let k=j*n+c*C,b=j*n+Math.min(n,(c+1)*C);k<b;k++){const v=D[k];if(v!==0)z=0;if(v<cap)s=1}Z[j*nc+c]=z;S[j*nc+c]=s};
   for(let j=0;j<n;j++)for(let c=0;c<nc;c++)flag(j,c);
   const sm=(j,c)=>c>=0&&c<nc&&S[j*nc+c]===1;
   for(let it=0;it<2;it++){
    for(let j=1;j<n-1;j++)for(let c=0;c<nc;c++){if(Z[j*nc+c])continue;const i0=Math.max(1,c*C),i1=Math.min(n-1,(c+1)*C);if(i0>=i1)continue;
     if(!S[j*nc+c]&&!sm(j-1,c-1)&&!sm(j-1,c)&&!sm(j-1,c+1)&&!(D[j*n+i0-1]<cap))continue;
     for(let i=i0;i<i1;i++){const k=j*n+i,v=Math.min(D[k],D[k-1]+.5,D[k-n]+.5,D[k-n-1]+.707,D[k-n+1]+.707);if(v<cap)D[k]=v}flag(j,c)}
    for(let j=n-2;j>0;j--)for(let c=nc-1;c>=0;c--){if(Z[j*nc+c])continue;const i0=Math.max(1,c*C),i1=Math.min(n-1,(c+1)*C);if(i0>=i1)continue;
     if(!S[j*nc+c]&&!sm(j+1,c-1)&&!sm(j+1,c)&&!sm(j+1,c+1)&&!(D[j*n+i1]<cap))continue;
     for(let i=i1-1;i>=i0;i--){const k=j*n+i,v=Math.min(D[k],D[k+1]+.5,D[k+n]+.5,D[k+n+1]+.707,D[k+n-1]+.707);if(v<cap)D[k]=v}flag(j,c)}}return D},
  /* the same for the low ground: a slot of it narrower than about 2r tiles running into a level (too narrow for a wall
     each side) is filled in */
  THINL=(F,th,r,fill)=>{const DI=CHAM(f32map(F,v=>v>th?0:99)),DC=CHAM(f32map(DI,v=>v>=r?0:99));for(let k=0;k<n*n;k++)if(F[k]<=th&&DC[k]>r+.05)fill(k)},
  THIN=(F,th,cut)=>{const DI=CHAM(f32map(F,v=>v>th?99:0)),DC=CHAM(f32map(DI,v=>v>=1.1?0:99));for(let k=0;k<n*n;k++)if(F[k]>th&&DC[k]>1.15)cut(k)};
 const CLEAN=(F,th,set)=>{const lab=new Int32Array(n*n);let id=0;for(let s0=0;s0<n*n;s0++){if(lab[s0])continue;const up=F[s0]>th,st=[s0],cells=[s0];lab[s0]=++id;let edge=false;
   const vis=kk=>{if(!lab[kk]&&(F[kk]>th)===up){lab[kk]=id;st.push(kk);cells.push(kk)}};
   while(st.length){const k=st.pop(),i=k%n,j=(k/n)|0;if(i===0||j===0||i===n-1||j===n-1)edge=true;if(i+1<n)vis(k+1);if(i>0)vis(k-1);if(j+1<n)vis(k+n);if(j>0)vis(k-n)}
   if(cells.length<144&&(up||!edge))for(const k of cells)set(k,up)}};
 /* what's taken away (or filled in) is blended over about a tile, so the edge left behind runs smooth instead of
    stepping along the grid */
 const SOFT=(F,th,mark,also)=>{const D=new Float32Array(n*n),U=new Float32Array(n*n);mark(D,U);
   const bl=A=>{let B=A;for(let it=0;it<2;it++){const C=new Float32Array(n*n),RZ=new Uint8Array(n);for(let j=0;j<n;j++){let z=1;for(let i=0,o=j*n;i<n;i++)if(B[o+i]!==0){z=0;break}RZ[j]=z}for(let j=1;j<n-1;j++){if(RZ[j-1]&&RZ[j]&&RZ[j+1])continue;for(let i=1;i<n-1;i++){const k=j*n+i;C[k]=(B[k-n-1]+B[k-n]+B[k-n+1]+B[k-1]+B[k]+B[k+1]+B[k+n-1]+B[k+n]+B[k+n+1])/9}}B=C}return B},Db=bl(D),Ub=bl(U);
   for(let k=0;k<n*n;k++){const d=Math.max(D[k],Db[k]),u=Math.max(U[k],Ub[k]);if(d>0&&F[k]>th-.25){F[k]-=d*(F[k]-(th-.25));if(also&&D[k])also(k)}if(u>0&&F[k]<th+.25)F[k]+=u*(th+.25-F[k])}};
 /* the meteor crater: the field is a ring over its rim (rising from the coast, highest along the middle, dropping to the
    crater floor), so the rim stands as cliffs facing the sea outside and the crater inside, a double wall at its
    heart; it fades out at the gap where the sea broke in */
 if(CRT){const C=CRT,R1=C.Rn*1.1;/* the same sea fade as every other cliff (no cliff within 3 tiles of the sea, full height from 7), softened the same way */
   let Ws=new Float32Array(N*N);for(let k=0;k<N*N;k++)Ws[k]=sm2((SDT[k]-3)/4);for(let it=0;it<3;it++){const V=new Float32Array(N*N);for(let j=1;j<N-1;j++)for(let i=1;i<N-1;i++){let a=0;for(let v=-1;v<=1;v++)for(let u=-1;u<=1;u++)a+=Ws[(j+v)*N+i+u];V[j*N+i]=a/9}Ws=V}
   const Wsea=(x,y)=>{const fx=x-.5,fy=y-.5,i=Math.max(0,Math.min(N-2,Math.floor(fx))),j=Math.max(0,Math.min(N-2,Math.floor(fy))),ax=Math.min(1,Math.max(0,fx-i)),ay=Math.min(1,Math.max(0,fy-j)),k=j*N+i;return Ws[k]*(1-ax)*(1-ay)+Ws[k+1]*ax*(1-ay)+Ws[k+N]*(1-ax)*ay+Ws[k+N+1]*ax*ay};
   for(let j=Math.max(0,Math.floor((C.y-R1)*2));j<=Math.min(n-1,(C.y+R1)*2);j++)for(let i=Math.max(0,Math.floor((C.x-R1)*2));i<=Math.min(n-1,(C.x+R1)*2);i++){
   const x=i/2,y=j/2,dm=Math.hypot(x-C.x,y-C.y)/C.Rn;if(dm>1.08)continue;const t=tile(Math.floor(x),Math.floor(y));
   const da=C.gd(x,y),gap=sm2((da-.26-.1*dm)/.3),u=(dm-.57)/(.93-.57);
   E[j*n+i]=t===6||t===7?(u>0&&u<1?(.4+.4*Math.sin(PI*u)+(vn(x/3.1+o[1],y/3.1+o[0])-.5)*.12)*gap:.2)*Wsea(x,y):0}}
 SOFT(E,CA[1],D=>THIN(E,CA[1],k=>{D[k]=1}));
 SOFT(E,CA[1],(D,U)=>THINL(E,CA[1],.85,k=>{U[k]=1}));
 SOFT(E,CA[1],(D,U)=>CLEAN(E,CA[1],(k,up)=>{(up?D:U)[k]=1}));
 const D1=new Float32Array(n*n);for(let k=0;k<n*n;k++)D1[k]=E[k]>CA[1]?0:99;CHAM(D1,2);
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){const k=j*n+i;let s0=0;if(j>0&&i>0&&j<n-1&&i<n-1){const g=Math.max(1e-4,Math.hypot(E[k+1]-E[k-1],E[k+n]-E[k-n])),lw=(CA[1]-CA[0])/g;s0=sm2((CLWm+.6-lw)/.6)*sm2((1.6-D1[k])/.5)}
  CSs[k]=s0;E0[k]=E[k]-(CA[1]-CA[0])*s0}
 const lowE=k=>{E[k]=Math.min(E[k],CA[0]-.25)};
 SOFT(E0,CA[0],D=>THIN(E0,CA[0],k=>{D[k]=1}),lowE);
 SOFT(E0,CA[0],(D,U)=>THINL(E0,CA[0],.85,k=>{U[k]=1}));
 SOFT(E0,CA[0],(D,U)=>CLEAN(E0,CA[0],(k,up)=>{(up?D:U)[k]=1}),lowE);
 /* wall pieces: marching squares on each level's field; each piece keeps its ends and the way out (down the slope) */
 let EU=null;const Eg=(x,y)=>{const fx=Math.max(1,Math.min(n-2,x*2)),fy=Math.max(1,Math.min(n-2,y*2)),i=Math.round(fx),j=Math.round(fy),k=j*n+i,G=EU||E;return[G[k+1]-G[k-1],G[k+n]-G[k-n]]};
 const GI=(x,y)=>Math.round(Math.max(0,Math.min(n-1,y*2)))*n+Math.round(Math.max(0,Math.min(n-1,x*2)));
 let NCH=null;const mkCLS=()=>{CLS=[];for(let q=0;q<2;q++){const a=CA[q],F=q?E:E0,S=[],T0=q?CLS.filter(c=>c.tall===2):[],sgd=(c,x,y)=>{const dx=c.bx-c.ax,dy=c.by-c.ay,u=Math.max(0,Math.min(1,((x-c.ax)*dx+(y-c.ay)*dy)/(dx*dx+dy*dy||1)));return Math.hypot(c.ax+dx*u-x,c.ay+dy*u-y)};
  for(let j=0;j<n-1;j++)for(let i=0;i<n-1;i++){const e0=F[j*n+i],e1=F[j*n+i+1],e2=F[(j+1)*n+i+1],e3=F[(j+1)*n+i],P=[];
   const ed=(ea,eb,xa,ya,xb,yb)=>{if((ea>=a)!==(eb>=a)){const t=(a-ea)/(eb-ea);P.push([(xa+(xb-xa)*t)/2,(ya+(yb-ya)*t)/2])}};
   ed(e0,e1,i,j,i+1,j);ed(e1,e2,i+1,j,i+1,j+1);ed(e2,e3,i+1,j+1,i,j+1);ed(e3,e0,i,j+1,i,j);
   for(let m=0;m+1<P.length;m+=2){const[A,B]=[P[m],P[m+1]],x=(A[0]+B[0])/2,y=(A[1]+B[1])/2;if(Math.hypot(B[0]-A[0],B[1]-A[1])<.002)continue;const sk=CSs[GI(x,y)];
    /* where the levels meet: the lower face runs the full two levels; the upper one isn't needed */
    if(q===0&&sk>.5&&D1[GI(x,y)]<.5)continue;S.push([A,B,1])}}
  /* the little marching-squares segments are joined into runs along the edge, and each run is cut into pieces about .9
     tile long: far fewer pieces (and rocks at their feet) to draw, and blocks of a steady size */
  const K=p=>Math.round(p[0]*2e3)+','+Math.round(p[1]*2e3),ends=new Map();S.forEach((g,i)=>{for(const e of[0,1]){const k=K(g[e]);let l=ends.get(k);if(!l)ends.set(k,l=[]);l.push(i)}});
  const used=new Uint8Array(S.length);
  for(let s0=0;s0<S.length;s0++){if(used[s0])continue;used[s0]=1;const tl=S[s0][2],pts=[S[s0][0],S[s0][1]];
   for(const fw of[1,0])for(;;){const end=fw?pts[pts.length-1]:pts[0],ke=K(end);let nx=-1;for(const i of ends.get(ke)||[])if(!used[i]&&S[i][2]===tl){nx=i;break}if(nx<0)break;
    used[nx]=1;const g=S[nx],o=K(g[0])===ke?g[1]:g[0];if(fw)pts.push(o);else pts.unshift(o)}
   const cum=[0];for(let i=1;i<pts.length;i++)cum.push(cum[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]));const tot=cum[cum.length-1];if(tot<.03||(tot<2.6&&K(pts[0])===K(pts[pts.length-1])))continue;
   const np=Math.max(1,Math.round(tot/.9)),at=d=>{let i=1;while(i<cum.length-1&&cum[i]<d)i++;const t=Math.max(0,Math.min(1,(d-cum[i-1])/((cum[i]-cum[i-1])||1)));return[pts[i-1][0]+(pts[i][0]-pts[i-1][0])*t,pts[i-1][1]+(pts[i][1]-pts[i-1][1])*t]};
   for(let k=0;k<np;k++){const A=at(tot*k/np),B=at(tot*(k+1)/np),M=at(tot*(k+.5)/np),x=M[0],y=M[1],sk=CSs[GI(x,y)];
    const nc=NCH&&NCH[GI(x,y)]>0,G=nc?(()=>{const fx=Math.max(1,Math.min(n-2,x*2)),fy=Math.max(1,Math.min(n-2,y*2)),kk=Math.round(fy)*n+Math.round(fx);return[F[kk+1]-F[kk-1],F[kk+n]-F[kk-n]]})():Eg(x,y),gl=Math.hypot(G[0],G[1])||1;
    /* the piece faces square out from its own line, down the slope */
    const LL=Math.hypot(B[0]-A[0],B[1]-A[1])||1;let pnx=-(B[1]-A[1])/LL,pny=(B[0]-A[0])/LL;if(pnx*G[0]+pny*G[1]>0){pnx=-pnx;pny=-pny}
    /* in a tight inside corner the slope at one point can point the wrong way: the level itself decides (the side
       where it's lower is the front) */
    {let df=0;for(const dd of[.25,.45])df+=F[GI(x+pnx*dd,y+pny*dd)]-F[GI(x-pnx*dd,y-pny*dd)];if(df>0){pnx=-pnx;pny=-pny}}
    CLS.push({tall:tl,sk,x,y,ax:A[0],ay:A[1],bx:B[0],by:B[1],nx:pnx,ny:pny,ang:Math.atan2(B[1]-A[1],B[0]-A[0]),lv:q,v:(Math.floor(x*7.3+y*3.1)%6+6)%6,m:CLROCK(x+G[0]/gl*1.5,y+G[1]/gl*1.5)})}}}};mkCLS();
 /* ramps: every separate patch of each level gets one, and one more for every ~45 tiles of edge, at least 14 tiles
    apart, where there's open dry ground at the foot (on the lower level) and solid top behind, and never where the two
    levels have merged into one tall face */
 const LB=[0,1].map(q=>{const F=q?E:E0,Lb=new Int32Array(n*n);let id=0;
  for(let s0=0;s0<n*n;s0++){if(Lb[s0]||F[s0]<=CA[q])continue;id++;const st=[s0];Lb[s0]=id;
   while(st.length){const k=st.pop(),i=k%n,j=(k/n)|0;for(const[u,v]of[[1,0],[-1,0],[0,1],[0,-1]]){const a=i+u,b=j+v;if(a<0||b<0||a>=n||b>=n)continue;const kk=b*n+a;if(!Lb[kk]&&F[kk]>CA[q]){Lb[kk]=id;st.push(kk)}}}}return Lb});
 const low=(q,x,y)=>{const k=GI(x,y),t=T[Math.floor(y)*N+Math.floor(x)];if(!t||SDT[Math.floor(y)*N+Math.floor(x)]<1.5)return false;return q?E[k]<CA[1]-.004&&E0[k]>CA[0]+.004&&CSs[k]<.3:E0[k]<CA[0]-.004};
 CLDBG={n:0,tall:0,lab:0,deep:0,f1:0,f2:0};const grp=new Map();for(const c of CLS){if(c.lv)CLDBG.n++;if(c.tall!==1||c.sk>.15){if(c.lv)CLDBG.tall++;continue}const kin=GI(c.x-c.nx*.9,c.y-c.ny*.9),lab=LB[c.lv][kin];if(!lab){if(c.lv)CLDBG.lab++;continue}if(LB[c.lv][GI(c.x-c.nx*1.8,c.y-c.ny*1.8)]!==lab){if(c.lv)CLDBG.deep++;continue}
  /* must: ground in front for the bank's foot. Then points for each thing that makes it a good spot: room for the whole
     bank and its sides, open level behind the top, clear of the next level up; each patch takes its best spots */
  if(!low(c.lv,c.x+c.nx*1.2,c.y+c.ny*1.2)||!low(c.lv,c.x+c.nx*2.4,c.y+c.ny*2.4)){if(c.lv)CLDBG.f1++;continue}
  let sc=0;for(const[aa,bb]of[[3.3,0],[1.8,1.6],[1.8,-1.6]])if(low(c.lv,c.x+c.nx*aa-c.ny*bb,c.y+c.ny*aa+c.nx*bb))sc+=2;
  for(const aa of[2.2,3.2])for(const bb of[-1.2,0,1.2]){const x=c.x-c.nx*aa-c.ny*bb,y=c.y-c.ny*aa+c.nx*bb,k=GI(x,y);if(LB[c.lv][k]===lab)sc+=1;else sc-=2;if(c.lv===0&&(E[k]>=CA[1]-.02||D1[k]<(aa<3?1.6:.9)))sc-=6}
  /* a good spot has level ground behind the cut and on both sides of it; a patch with none still gets its best other spot */
  const solid=LB[c.lv][GI(c.x-c.nx*3.2,c.y-c.ny*3.2)]===lab&&[[.6,2.4],[.6,-2.4],[1.4,2.4],[1.4,-2.4],[2.4,2.4],[2.4,-2.4],[3.4,1.6],[3.4,-1.6]].every(([aa,bb])=>LB[c.lv][GI(c.x-c.nx*aa-c.ny*bb,c.y-c.ny*aa+c.nx*bb)]===lab)
   &&[[.9,2.2],[.9,-2.2],[.9,3],[.9,-3],[1.8,2.4],[1.8,-2.4]].every(([aa,bb])=>low(c.lv,c.x+c.nx*aa-c.ny*bb,c.y+c.ny*aa+c.nx*bb));
  c.rsc=sc+r()*.5-(solid?0:100);const key=c.lv*1e6+lab;if(!grp.has(key))grp.set(key,[]);grp.get(key).push(c)}
 const per=new Map();for(const c of CLS){const lab=LB[c.lv][GI(c.x-c.nx*.9,c.y-c.ny*.9)];if(lab){const key=c.lv*1e6+lab;per.set(key,(per.get(key)||0)+Math.hypot(c.bx-c.ax,c.by-c.ay))}}
 // Only cut the face the ramp starts on. Check the whole width of both
 // landings against nearby segments, including walls of a different tier.
 const nearRamp=LMV>=4?binPieces(CLS,4):null;
 function roomForRamp(c){
  if(!nearRamp)return true;
  for(const o of nearRamp(c.x,c.y,5)){
   const dx=o.ax-c.x,dy=o.ay-c.y,ex=o.bx-c.x,ey=o.by-c.y;
   const a=dx*c.nx+dy*c.ny,b=dy*c.nx-dx*c.ny,A=ex*c.nx+ey*c.ny,B=ey*c.nx-ex*c.ny;
   if(Math.min(b,B)>RW2+.25||Math.max(b,B)<-RW2-.25||Math.min(a,A)>RA1+1.25||Math.max(a,A)<RA0-1.25)continue;
   if(o.lv!==c.lv||o.tall!==1||Math.max(a,A)>1.2||Math.min(a,A)<-1.2||o.nx*c.nx+o.ny*c.ny<.3)return false}
  return true}
 RMP=[];for(const[key,L]of grp){const want=1+Math.floor((per.get(key)||0)/45);L.sort((p,q)=>q.rsc-p.rsc);
  for(const c of L){if(RMP.filter(R=>R.key===key).length>=want||c.rsc<12&&RMP.some(R=>R.key===key)||c.rsc<-50)break;if(!roomForRamp(c)||RMP.some(R=>Math.hypot(R.x-c.x,R.y-c.y)<(R.lv===c.lv?14:nearRamp?6:5)))continue;RMP.push({key,x:c.x,y:c.y,nx:c.nx,ny:c.ny,lv:c.lv,sc:c.rsc,per:per.get(key)})}
  /* every patch gets its way up, even if that means two ramps closer together */
  if(!RMP.some(R=>R.key===key)){const c=L.find(o=>o.rsc>-50&&roomForRamp(o)&&(!nearRamp||!RMP.some(r=>Math.hypot(r.x-o.x,r.y-o.y)<6)));if(!c)continue;RMP.push({key,x:c.x,y:c.y,nx:c.nx,ny:c.ny,lv:c.lv})}}
 /* a ramp: a bank of earth and fallen rock piled out in front of the cliff (from RA1 tiles out, its sides sloping
    away), climbing on through a short shallow notch RA0 tiles into the level, where rock walls stand either side (built
    with the faces) and the ground behind them changes height under a strip of top ground. RAMP: how much the ramp
    takes over at a point, its floor height there (fraction of the level), whether the point is right against a notch
    wall, and how much the notch alone takes over (for which cliff pieces it removes) */
 const RAMP=(q,x,y)=>{let w=0,f=0,sd=0,wn=0,nr=0,fn=0;const RL=RMPB.get((Math.floor(y/8))*4096+Math.floor(x/8));if(RL)for(const R of RL){if(R.lv!==q)continue;const ex=x-R.x,ey=y-R.y;if(Math.abs(ex)>5||Math.abs(ey)>5)continue;const a=ex*R.nx+ey*R.ny,b=Math.abs(-ex*R.ny+ey*R.nx);
  if(a>RA1+.8||a<RA0-1.6)continue;const fl=rampRise(a);
  const win=b<RW2?1:b<RW2+.45?1-sm2((b-RW2)/.45):0,wout=(b<RW2?1:b<RW2+1.1?1-sm2((b-RW2)/1.1):0)*(a>RA1?1-sm2((a-RA1)/.6):1);
  const ww=a<0?win:wout;if(a<0&&a>RA0&&b>RW2-.32&&b<RW2+.1)sd=1;if(a<.6&&win>wn)wn=win;if(b<RW2+.7&&a<RA1&&a>.1){nr=1;fn=fl}
  if(ww>w){w=ww;f=fl}}const o=RAMPO;o[0]=w;o[1]=f;o[2]=sd;o[3]=wn;o[4]=nr;o[5]=fn;return o},RAMPO=[0,0,0,0,0,0],RAMP0=[0,0,0,0,0,0];
 /* ramps by 8-tile bucket (each listed in every bucket within 5 tiles of it), so RAMP looks only at the ones nearby */
 for(const R of RMP)for(let bj=Math.floor((R.y-5)/8);bj<=Math.floor((R.y+5)/8);bj++)for(let bi=Math.floor((R.x-5)/8);bi<=Math.floor((R.x+5)/8);bi++){const k=bj*4096+bi;let L=RMPB.get(k);if(!L)RMPB.set(k,L=[]);L.push(R)}
 EU=E.slice();
 /* heights: the wall face stands on the contour (d=0); the ground rises only behind it (d .1-.55), under a strip of
    top ground laid over the rim, so no slope shows; on a ramp it rises evenly instead. CDG = how far outside the ground
    that can't be walked: the band at a face (d -.62 to .75, not on a ramp), and anything steeper than a ramp */
 const XE=[0,1].map(q=>{const F=q?E:E0,th=CA[q],X=new Uint8Array(n*n);for(let j=1;j<n-1;j++)for(let i=1;i<n-1;i++){const k=j*n+i,u=F[k]>th;if((F[k+1]>th)!==u||(F[k-1]>th)!==u||(F[k+n]>th)!==u||(F[k-n]>th)!==u)X[k]=1}
   for(let it=0;it<2;it++){const Y=X.slice();for(let j=1;j<n-1;j++)for(let i=1;i<n-1;i++){const k=j*n+i;if(Y[k+1]||Y[k-1]||Y[k+n]||Y[k-n])X[k]=1}}return X});
 PHG=new Float32Array(n*n);CDG=new Float32Array(n*n).fill(9);const ONR=new Uint8Array(n*n);
 /* how far inside each level a point is (to the nearest point off it): a point a tile or more in is always at full
    height, so a thin dip in the field inside a plateau (with no edge, so no wall) never shows as a crack of low ground */
 const DIN=[0,1].map(q=>{const F=q?E:E0,D=new Float32Array(n*n);for(let k=0;k<n*n;k++)D[k]=F[k]>CA[q]?99:0;CHAM(D);return D});
 for(let j=1;j<n-1;j++)for(let i=1;i<n-1;i++){const k=j*n+i,e=E[k],g=Math.max(1e-4,Math.hypot(EU[k+1]-EU[k-1],EU[k+n]-EU[k-n]));let h=0,b=9,t0=0,t1r=0;
  for(let q=0;q<2;q++){const d=((q?e:E0[k])-CA[q])/g;let[w,f,sd,wn,nr,fn]=RMP.length?RAMP(q,i/2,j/2):RAMP0;const pr=DIN[q][k]>=1?1:sm2((d-.16)/.3);
   /* beside a ramp, near a face: the ramp's floor runs right up to the face and the ground only changes height behind it */
   if(nr&&d>-.8){w=1-pr;f=fn}let tq=pr*(1-w)+f*w;if(q){t1r=tq;tq=Math.min(tq,t0)}else t0=tq;h+=CTH*tq;if(w>=.5||wn>=.5)ONR[k]=1;if(XE[q][k]&&wn<.75&&w<.75)b=Math.min(b,d<-.05?-.05-d:d>.3?d-.3:0)}PHG[k]=h;CDG[k]=b}
 /* a point lower than the level above it on three or four sides (part way up, or a tooth of the level below poking in
    at an edge) is a pinhole in that level, not a slope behind a face: it goes up to that level (else the ground mesh
    dips into a little pit there) */
 for(let it=0;it<3;it++)for(let j=1;j<n-1;j++)for(let i=1;i<n-1;i++){const k=j*n+i,h=PHG[k],hm=h%CTH;if(ONR[k]||hm>=CTH-1)continue;const up=Math.floor(h/CTH)*CTH+CTH,u3=up-3;const c=(PHG[k+1]>=u3)+(PHG[k-1]>=u3)+(PHG[k+n]>=u3)+(PHG[k-n]>=u3);if(c>=3)PHG[k]=up}
 /* off the ramps, ground part way between two levels is the hidden slope behind a face: not to be walked on */
 for(let k=0;k<n*n;k++){const hm=PHG[k]%CTH;if(!ONR[k]&&hm>3&&hm<CTH-3)CDG[k]=0}
 /* the ground mesh's own heights: its points on that hidden slope sit down at the foot, so the mesh climbs behind the
    face (under the strip of top ground) rather than slanting out in front of it between the rocks */
 PHM=new Float32Array(PHG.length);for(let k=0;k<PHG.length;k++){const h=PHG[k];PHM[k]=!ONR[k]&&h%CTH>1&&h%CTH<CTH-1?Math.floor(h/CTH)*CTH:h}
 /* and a lone point of the mesh above (or below) three of its four neighbours is a spike that would poke out through
    the face (or a pinhole in the top): it goes to their level */
 for(let it=0;it<2;it++)for(let j=1;j<n-1;j++)for(let i=1;i<n-1;i++){const k=j*n+i;if(ONR[k])continue;const h=PHM[k],a=PHM[k+1],b=PHM[k-1],c=PHM[k+n],d=PHM[k-n],L=h-10,H=h+10;
  if((a<=L)+(b<=L)+(c<=L)+(d<=L)>=3){let m=-Infinity;if(a<=L)m=Math.max(m,a);if(b<=L)m=Math.max(m,b);if(c<=L)m=Math.max(m,c);if(d<=L)m=Math.max(m,d);PHM[k]=m}
  else if((a>=H)+(b>=H)+(c>=H)+(d>=H)>=3){let m=Infinity;if(a>=H)m=Math.min(m,a);if(b>=H)m=Math.min(m,b);if(c>=H)m=Math.min(m,c);if(d>=H)m=Math.min(m,d);PHM[k]=m}}
 for(let j=1;j<n-1;j++)for(let i=1;i<n-1;i++){const k=j*n+i,sl=Math.hypot(PHG[k+1]-PHG[k-1],PHG[k+n]-PHG[k-n]);if(sl>24)CDG[k]=0}
 /* no wall where a ramp is */
 /* an upper face stands on whatever is in front of it: where the ledge below has narrowed away it reaches right down */

 /* an upper wall stands on whatever is in front of it: where the ledge below narrows away it reaches right down */
 for(const c of CLS){if(c.lv!==1)continue;let g=CTH;for(const t of[0,.5,1])for(const dd of[.3,.5])g=Math.min(g,gridAt(PHG,c.ax+(c.bx-c.ax)*t+c.nx*dd,c.ay+(c.by-c.ay)*t+c.ny*dd));if(g<CTH-3)c.h0o=Math.max(0,g-3)}
 /* the cliff stops at the gully's edges: a piece across its mouth is cut back to the edge, one inside it goes */
 {const out=[];for(const c of CLS){let keep=true;for(const R of RMP){if(R.lv!==c.lv)continue;if(Math.abs(c.x-R.x)>6||Math.abs(c.y-R.y)>6)continue;
   const lo=(px,py)=>[(px-R.x)*R.nx+(py-R.y)*R.ny,-(px-R.x)*R.ny+(py-R.y)*R.nx],[aA,bA]=lo(c.ax,c.ay),[aB,bB]=lo(c.bx,c.by),inr=(a,b)=>Math.abs(b)<RW2&&a>RA0-1&&a<RA1+1;
   if(Math.max(aA,aB)<RA0-1||Math.min(aA,aB)>RA1+1)continue;const iA=inr(aA,bA),iB=inr(aB,bB);
   if((iA&&iB)||(!iA&&!iB&&Math.sign(bA)!==Math.sign(bB)&&Math.min(aA,aB)<RA1+1&&Math.max(aA,aB)>RA0-1)){keep=false;break}
   if(iA||iB){const s0=Math.sign(iA?bB:bA)||1,t=Math.max(0,Math.min(1,(s0*RW2-bA)/((bB-bA)||1e-6))),X=c.ax+(c.bx-c.ax)*t,Y=c.ay+(c.by-c.ay)*t;
    if(iA){c.ax=X;c.ay=Y}else{c.bx=X;c.by=Y}{const ac=(X-R.x)*R.nx+(Y-R.y)*R.ny;R.cut=R.cut||{};if(R.cut[s0]==null||ac>R.cut[s0])R.cut[s0]=ac}c.x=(c.ax+c.bx)/2;c.y=(c.ay+c.by)/2;if(Math.hypot(c.bx-c.ax,c.by-c.ay)<.1){keep=false;break}}}
  if(keep)out.push(c)}CLS=out}
 /* the gully's sides: one wall each side, from just out past the cliff line back to where the floor reaches the top,
    standing on the floor (its foot rises with it) up to the top; none where there's no level beside it */
 for(const R of RMP){const tx=-R.ny,ty=R.nx,base=R.lv*CTH,top=base+CTH,m=CLROCK(R.x-R.nx*1.5,R.y-R.ny*1.5),FL=a=>base+CTH*sm2((RA1-a)/(RA1-RA0));
  let aE=0;while(aE>RA0-1&&FL(aE)<top-4)aE-=.05;
  for(const sg of[-1,1]){const PT=a=>[R.x+R.nx*a+tx*sg*RW2,R.y+R.ny*a+ty*sg*RW2],F=R.lv?E:E0;
   /* the wall starts where the cliff meets the gully's edge, so the two join in one corner */
   let a0=1.6;while(a0>aE+.3){const x=R.x+R.nx*a0+tx*sg*(RW2+.3),y=R.y+R.ny*a0+ty*sg*(RW2+.3);if(F[GI(x,y)]>CA[R.lv])break;a0-=.05}a0=Math.min(.15,a0+.05);/* where the cliff was cut back at this edge, the wall starts right there (they share the corner point) */const cutA=R.cut&&R.cut[sg]!=null;if(cutA)a0=Math.max(aE+.3,Math.min(1.2,R.cut[sg]));const ns=Math.max(1,Math.round((a0-aE)/.4));
   /* only a wall that starts at the cliff's end (so it reads as the cliff turning in), and only as far as there's
      level beside it the whole way: never a piece standing on its own */
   for(let k=0;k<ns;k++){const aa=a0-(a0-aE)*k/ns,ab=a0-(a0-aE)*(k+1)/ns,A=PT(aa),B=PT(ab),mx=(A[0]+B[0])/2+tx*sg*.75,my=(A[1]+B[1])/2+ty*sg*.75;
    /* a side wall only where the level stands beside it (behind it, away from the gully) along its whole length:
       never out over the ramp's bank in front of the cliff */
    if(!(k===0&&cutA)&&F[GI(B[0]+tx*sg*.45,B[1]+ty*sg*.45)]<=CA[R.lv])continue;
    if(top-(FL(aa)+FL(ab))/2<6)continue;
    CLS.push({side:1,nch:1,h0o:FL(aa)-3,h0b:FL(ab)-3,h1o:top,h1b:top,tall:1,sk:0,x:(A[0]+B[0])/2,y:(A[1]+B[1])/2,ax:A[0],ay:A[1],bx:B[0],by:B[1],nx:-tx*sg,ny:-ty*sg,ang:0,lv:R.lv,v:k%6,m})}}}
 /* beside a gully the level stands at its full height right up to the side wall, so the wall reads as the plateau's
    own rock: where the gully runs near the plateau's edge the ground there was only part way up (the slope towards
    that edge), leaving a sunken strip between the wall's top and the plateau. Only ground on the level is raised (never
    out past its edge), fully to .6 tile behind the wall, easing back to its own height by 1.05 */
 for(const c of CLS){if(!c.side)continue;const top=c.h1o,F=c.lv?E:E0,th=CA[c.lv],L=Math.hypot(c.bx-c.ax,c.by-c.ay)||1,tx=(c.bx-c.ax)/L,ty=(c.by-c.ay)/L,
   i0=Math.max(1,Math.floor((Math.min(c.ax,c.bx)-1.2)*2)),i1=Math.min(n-2,Math.ceil((Math.max(c.ax,c.bx)+1.2)*2)),j0=Math.max(1,Math.floor((Math.min(c.ay,c.by)-1.2)*2)),j1=Math.min(n-2,Math.ceil((Math.max(c.ay,c.by)+1.2)*2));
  for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const k=j*n+i;if(F[k]<=th)continue;const x=i/2-c.ax,y=j/2-c.ay,t=x*tx+y*ty,bd=-(x*c.nx+y*c.ny);if(t<-.2||t>L+.2||bd<-.05||bd>1.05)continue;
   const w=bd<.6?1:1-sm2((bd-.6)/.45),h=PHG[k]+(top-PHG[k])*w;if(h>PHG[k]+.5){PHG[k]=h;PHM[k]=Math.max(PHM[k],h)}}}
 rampZone=mkRampZone(RA0,RA1,RW2);
 /* behind each wall: how deep the level reaches (its strip of top ground goes no further, so none hangs off a
    narrow edge); a ramp wall with no level behind it at all is dropped. Then every wall of one plateau takes the
    plateau's most common rock, so a cliff doesn't change colour along its length */
 {const tlv=c=>c.side?c.lv:c.lv+(c.tall===2?1:0),deep=(c,x,y)=>{const t=tlv(c),F=t?E:E0;let d=0;for(const dd of[.2,.4,.6,.85]){const k=GI(x-c.nx*dd,y-c.ny*dd);if(F[k]>CA[t]-.01||(PHG[k]>=(t+1)*CTH-4))d=dd;else break}return d};
  /* a wall with no drop in front of it (standing on the level it should be the edge of) is never drawn */
  CLS=CLS.filter(c=>{if(c.side)return true;const top=(tlv(c)+1)*CTH;let lo=1e9;for(const t of[.15,.5,.85])lo=Math.min(lo,gridAt(PHG,c.ax+(c.bx-c.ax)*t+c.nx*.6,c.ay+(c.by-c.ay)*t+c.ny*.6));const ok=lo<top-10;return ok});
  CLS=CLS.filter(c=>{c.rda=deep(c,c.ax,c.ay);c.rdb=deep(c,c.bx,c.by);const dm=deep(c,c.x,c.y);return !(c.side&&dm<.2&&c.rda<.2&&c.rdb<.2)});
  /* a ramp's side wall is solid rock: its top reaches back only as far as there's level behind it (or to the plateau's
     own wall), and where the level behind it ends in a drop it gets a back face there, so from outside it reads as a
     block of rock, never a thin slab with the ground showing behind it */
  {const ord=CLS.filter(c=>!c.side),ordN=binPieces(ord,2),bk=[];for(const c of CLS){if(!c.side||c.back)continue;const top=(c.lv+1)*CTH;
   const hit=(x,y)=>{for(const o of ordN(x,y,1.2)){if(o.lv!==c.lv||Math.abs(o.x-x)>1.2||Math.abs(o.y-y)>1.2)continue;const dx=o.bx-o.ax,dy=o.by-o.ay,L2=dx*dx+dy*dy||1,u=Math.max(0,Math.min(1,((x-o.ax)*dx+(y-o.ay)*dy)/L2));if(Math.hypot(o.ax+dx*u-x,o.ay+dy*u-y)<.15)return true}return false};
   let dd=.1,open=false;for(;dd<.85;dd+=.05){const x=c.x-c.nx*dd,y=c.y-c.ny*dd;if(hit(x,y))break;if(gridAt(PHG,x,y)<top-8){open=true;break}}
   dd=Math.max(.25,Math.min(.85,dd));c.rimD=dd;
   if(open){const ox=-c.nx*dd,oy=-c.ny*dd,g=Math.min(gridAt(PHG,c.x-c.nx*(dd+.3),c.y-c.ny*(dd+.3)),gridAt(PHG,c.x-c.nx*(dd+.6),c.y-c.ny*(dd+.6)));if(g<top-CTH*.6)
    bk.push({side:1,back:1,nch:1,h0o:Math.max(0,g-3),h0b:Math.max(0,g-3),h1o:c.h1o,h1b:c.h1b,tall:1,sk:0,x:c.x+ox,y:c.y+oy,ax:c.bx+ox,ay:c.by+oy,bx:c.ax+ox,by:c.ay+oy,nx:-c.nx,ny:-c.ny,ang:0,lv:c.lv,v:(c.v+2)%6,m:c.m,rimD:0,fr:c})}}
   for(const b of bk)CLS.push(b)}
  const tally=new Map(),key=c=>{const t=tlv(c),l=LB[t][GI(c.x-c.nx*.9,c.y-c.ny*.9)];return l?t*1e6+l:0};
  for(const c of CLS){const k=key(c);if(!k)continue;let a=tally.get(k);if(!a)tally.set(k,a=[0,0,0,0]);a[c.m]+=Math.hypot(c.bx-c.ax,c.by-c.ay)}
  for(const c of CLS){const a=tally.get(key(c));if(a){let b=0;for(let i=1;i<4;i++)if(a[i]>a[b])b=i;c.m=b}}
  /* a ramp's side walls take the rock of the cliff they meet */
  {const ord=CLS.filter(c=>!c.side),ordN=binPieces(ord,4);for(const c of CLS){if(!c.side||c.back)continue;let bd=4,bm=-1;for(const o of ordN(c.x,c.y,4)){if(o.lv!==c.lv)continue;const d=Math.hypot(o.x-c.x,o.y-c.y);if(d<bd){bd=d;bm=o.m}}if(bm>=0)c.m=bm}}
  for(const c of CLS)if(c.back)c.m=c.fr.m;}
 /* each piece's neighbours along the edge (they share an end), for the corners */
 {const M=new Map(),K=(x,y)=>Math.round(x*400)+','+Math.round(y*400);for(const c of CLS)for(const[e,x,y]of[[0,c.ax,c.ay],[1,c.bx,c.by]]){const k=K(x,y);let l=M.get(k);if(!l)M.set(k,l=[]);l.push([c,e])}
  for(const l of M.values())if(l.length===2){const[[c1,e1],[c2,e2]]=l;if(e1)c1.nb=c2;else c1.na=c2;if(e2)c2.nb=c1;else c2.na=c1}}
 /* a mesh point let down onto the hidden slope has to be hidden: under the strip of top ground behind some wall (from
    its face back to its rim depth, along its length). Where no wall covers it (a wall cut back at a gully's mouth, one
    left out, the end of a side wall) it would show as a pit in the top, so it keeps the ground's own height instead. Only points close behind a face (within .35 tile) need letting
    down at all: deeper ones would leave a dip past the back of the rim strip, so they keep their height too */
 {const cov=new Uint8Array(n*n),BD=new Float32Array(n*n).fill(9);for(const c of CLS){const RD=c.rimD??.85;if(RD<=0)continue;const L=Math.hypot(c.bx-c.ax,c.by-c.ay)||1,tx=(c.bx-c.ax)/L,ty=(c.by-c.ay)/L,
   i0=Math.max(0,Math.floor((Math.min(c.ax,c.bx)-1)*2)),i1=Math.min(n-1,Math.ceil((Math.max(c.ax,c.bx)+1)*2)),j0=Math.max(0,Math.floor((Math.min(c.ay,c.by)-1)*2)),j1=Math.min(n-1,Math.ceil((Math.max(c.ay,c.by)+1)*2));
   for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const x=i/2-c.ax,y=j/2-c.ay,t=x*tx+y*ty,bd=-(x*c.nx+y*c.ny);if(t>=-.1&&t<=L+.1&&bd>=-.15&&bd<=RD+.05){const k=j*n+i;cov[k]=1;if(bd<BD[k])BD[k]=bd}}}
  for(let k=0;k<n*n;k++)if((!cov[k]||BD[k]>.35)&&PHM[k]<PHG[k]-1)PHM[k]=PHG[k]}
 CLW=Math.ceil(N/8);CLB=[...Array(CLW*CLW)].map(()=>[]);for(const c of CLS)CLB[Math.floor(c.y/8)*CLW+Math.floor(c.x/8)].push(c);
 for(const c of CLS){const L=Math.hypot(c.bx-c.ax,c.by-c.ay)||1,tx=(c.bx-c.ax)/L,ty=(c.by-c.ay)/L,i0=Math.max(1,Math.floor((Math.min(c.ax,c.bx)-.9)*2)),i1=Math.min(n-2,Math.ceil((Math.max(c.ax,c.bx)+.9)*2)),j0=Math.max(1,Math.floor((Math.min(c.ay,c.by)-.9)*2)),j1=Math.min(n-2,Math.ceil((Math.max(c.ay,c.by)+.9)*2));
  for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const x=i/2-c.ax,y=j/2-c.ay,t=x*tx+y*ty,sd2=x*c.nx+y*c.ny;if(t<-.15||t>L+.15)continue;const k=j*n+i,ob=.04,v=sd2>ob?sd2-ob:sd2<-.3?-.3-sd2:0;if(v<CDG[k])CDG[k]=v}}
 /* every value in CDG is a distance (tiles) to ground that can't be walked, so walking stops a margin short of it */
 {const D=CHAM(f32map(CDG,v=>v<.01?0:99),9);for(let k=0;k<n*n;k++)if(D[k]<CDG[k])CDG[k]=D[k]}
 CTHt=new Float32Array(N*N);CTB=new Uint8Array(N*N);for(let j=0;j<N;j++)for(let i=0;i<N;i++){const k=j*N+i;CTHt[k]=cliffH(i+.5,j+.5);CTB[k]=onDrop(i+.5,j+.5)?1:0}
 /* climbable vines (the player's only): on single and double faces in green country (plains, jungle, swamp, pine
    forest, tall grass), about 40 on a medium island (as many again for the land a larger one adds), at least 7 tiles
    apart, never on a gully's walls, and only where there is ground to stand on at the foot and an edge to step off at
    the top */
 {const VB={2:1,3:1,4:1,5:1,15:1,7:2},want=Math.round(40*N*N/(384*384)),rv=mkR((WSEED^0x51e3)|0),L=[];
  for(const c of CLS){if(c.side||c.back||Math.hypot(c.bx-c.ax,c.by-c.ay)<.7)continue;const fx=c.x+c.nx*.55,fy=c.y+c.ny*.55,tx=c.x-c.nx*.3,ty=c.y-c.ny*.3;
   const bq=[VB[tile(Math.floor(fx),Math.floor(fy))],VB[tile(Math.floor(tx),Math.floor(ty))],VB[tile(Math.floor(c.x+c.nx*1.6),Math.floor(c.y+c.ny*1.6))]].filter(Boolean);if(!bq.length)continue;if(rampZone(c.x,c.y))continue;c._vq=Math.min(...bq);L.push(c)}
  for(let i=L.length-1;i>0;i--){const j=(rv()*(i+1))|0;[L[i],L[j]]=[L[j],L[i]]}L.sort((a,b)=>a._vq-b._vq);
  VRES=[];const all=[];for(const c of L){if(all.some(v=>Math.hypot(v.x-c.x,v.y-c.y)<4.5))continue;
   const h0=c.h0o??c.lv*CTH,h1=c.h1o??c.lv*CTH+CTH*(c.tall||1),fx=c.x+c.nx*.55,fy=c.y+c.ny*.55,tx=c.x-c.nx*.3,ty=c.y-c.ny*.3;
   /* (the top to step off onto must be at the vine's own top: a lower wall standing right against a taller one, with no
      ledge between, had a vine to half way that then dropped you on the top of the tall one; dg225) */
   /* one level only: no double vines (a face two levels high, or a short lip between two): the climb went wrong part way.
      To get up two levels you find a ramp or another vine (dg244) */
   if(h1-h0>CTH*1.5)continue;
   if(!walk(fx,fy)||Math.abs(cliffH(fx,fy)-h0)>4)continue;{const et=edgeTop(tx,ty);if(!(et!=null&&Math.abs(et-h1)<6)&&!(walk(tx,ty)&&Math.abs(cliffH(tx,ty)-h1)<4))continue}
   const v={c,x:c.x,y:c.y,nx:c.nx,ny:c.ny,h0,h1};all.push(v);if(VINES.length<want){VINES.push(v);c.vine=v}else VRES.push(v)}}
 let l1=0,l2=0;for(let k=0;k<n*n;k++){if(PHG[k]>CTH*.5)l1++;if(PHG[k]>CTH*1.5)l2++}logEv(`cliffs: ${RMP.length} ramps, ${CLS.length} wall pieces, ${VINES.length} vines, ${(l1/(n*n)*100).toFixed(1)}% raised, ${(l2/(n*n)*100).toFixed(1)}% two levels`);
 /* kept from here on as 16-bit whole numbers with a scale (half the memory): heights to 1/64 px, distances to 1/2048 tile */
 let clip=0;const q16=(F,sc)=>{const Q=new Int16Array(F.length),m=1/sc;for(let k=0;k<F.length;k++){let v=Math.round(F[k]*m);if(v>32767){v=32767;clip++}else if(v<-32768){v=-32768;clip++}Q[k]=v}Q.sc=sc;return Q};
 PHG=q16(PHG,1/64);PHM=q16(PHM,1/64);CDG=q16(CDG,1/2048);CE=q16(CE,1/16384);if(clip)logEv('cliff grids: '+clip+' values out of 16-bit range')}
const gridAt=(G,x,y)=>{const n=2*N+1,fx=Math.max(0,Math.min(n-1.001,x*2)),fy=Math.max(0,Math.min(n-1.001,y*2)),i=Math.floor(fx),j=Math.floor(fy),ax=fx-i,ay=fy-j,k=j*n+i;
 return(G[k]*(1-ax)*(1-ay)+G[k+1]*ax*(1-ay)+G[k+n]*(1-ax)*ay+G[k+n+1]*ax*ay)*(G.sc||1)};
/* the height things stand at: from the grid points around, leaving out ground nobody can stand on (the hidden slope
   behind a face), so nothing sinks into a cliff's lip or rises up its foot. raw: the ground mesh's own heights */
/* the strip right behind a face (.08 to .7 tile back) that the band shuts: the player may stand there, on the face's top.
   Found from the wall pieces themselves (the band's grid is too coarse to draw a line at the face): behind a piece,
   along its length, on its own level, and not in front of (or on) any other face. null where that isn't so */
/* EDGE_DEEP: once a world is built, the strip runs as deep as the band does (up to 1.6 tiles back at bends) and a spot
   just past another piece's end (where two pieces meet at an angle) counts too. Off while a world is generated, so
   worlds (and their vines) come out exactly as before */
let EDGE_DEEP=false;
function edgeTop(x,y,back=.7,joint=false){if(!CLB)return null;if(joint)return edgeTopN(x,y,back);const bx=Math.floor(x/8),by=Math.floor(y/8);let top=null;
 for(let v=by-1;v<=by+1;v++)for(let u=bx-1;u<=bx+1;u++){if(u<0||v<0||u>=CLW||v>=CLW)continue;for(const c of CLB[v*CLW+u]){
  const dx=c.bx-c.ax,dy=c.by-c.ay,L=Math.hypot(dx,dy)||1,t=((x-c.ax)*dx+(y-c.ay)*dy)/L,sd=(x-c.ax)*c.nx+(y-c.ay)*c.ny;
  if(t<-.12||t>L+.12)continue;if(sd>-.08&&sd<.9){if(joint&&(t<0||t>L))continue;return null}
  if(sd>=-back&&sd<=-.08&&t>=-.05&&t<=L+.05){const h=c.h1o??(c.lv+(c.tall||1))*CTH,g=gridAt(PHG,x,y);if(g>h-CTH-1&&g<=h+1&&(top==null||h>top))top=h}}}
 return top}
/* the deep strip: a spot belongs to the face nearest it (so where pieces meet at an angle, each corner spot goes to
   one face, not vetoed by the other): its top height if it's behind that face, on its level, within back tiles */
function edgeTopN(x,y,back){const bx=Math.floor(x/8),by=Math.floor(y/8);let best=null,bd=1e9;
 for(let v=by-1;v<=by+1;v++)for(let u=bx-1;u<=bx+1;u++){if(u<0||v<0||u>=CLW||v>=CLW)continue;for(const c of CLB[v*CLW+u]){
  const dx=c.bx-c.ax,dy=c.by-c.ay,L=Math.hypot(dx,dy)||1,t=((x-c.ax)*dx+(y-c.ay)*dy)/L,tc=Math.max(0,Math.min(L,t)),
   ex=x-(c.ax+dx/L*tc),ey=y-(c.ay+dy/L*tc),d=ex*ex+ey*ey;if(d<bd){bd=d;best={c,t,L}}}}
 if(!best||bd>(back+.25)**2)return null;const{c,t,L}=best,sd=(x-c.ax)*c.nx+(y-c.ay)*c.ny;
 if(sd>-.08||sd<-back||t<-.12||t>L+.12)return null;const h=c.h1o??(c.lv+(c.tall||1))*CTH,g=gridAt(PHG,x,y);
 return g>h-CTH-1&&g<=h+1?h:null}
const cliffH=(x,y,raw)=>{if(!PHG)return 0;if(raw||!CDG)return gridAt(raw===2&&PHM?PHM:PHG,x,y);if(gridAt(CDG,x,y)<.6){let et=edgeTop(x,y);if(et==null&&EDGE_DEEP)et=edgeTopN(x,y,1.6);if(et!=null)return et}const n=2*N+1,fx=Math.max(0,Math.min(n-1.001,x*2)),fy=Math.max(0,Math.min(n-1.001,y*2)),i=Math.floor(fx),j=Math.floor(fy),ax=fx-i,ay=fy-j,k=j*n+i;
 let h=0,w=0;for(const[kk,ww]of[[k,(1-ax)*(1-ay)],[k+1,ax*(1-ay)],[k+n,(1-ax)*ay],[k+n+1,ax*ay]])if(CDG[kk]*(CDG.sc||1)>=.01){h+=PHG[kk]*(PHG.sc||1)*ww;w+=ww}return w>1e-6?h/w:gridAt(PHG,x,y)},onDrop=(x,y)=>!!CDG&&gridAt(CDG,x,y)<.04;
/* the cliff meshes: per wall piece, rock columns standing out from the face by different amounts (so the gaps between
   them get outlined like gullies), each with a front in three rows, two sides and a top; plus a strip of the higher
   ground laid over the rim (drawn by the ground shader, so it matches the plateau) */
let CFM=null;
/* wall pieces in the 8-tile buckets round (x,y): everything within ~8 tiles */
function clNear(x,y){const out=[],bi=Math.floor(x/8),bj=Math.floor(y/8);for(let j=bj-1;j<=bj+1;j++)for(let i=bi-1;i<=bi+1;i++){if(i<0||j<0||i>=CLW||j>=CLW)continue;const L=CLB[j*CLW+i];if(L)for(const o of L)out.push(o)}return out}
function cfVis(m=40){if(!CFM)return[];const r=R3.r,u=R3.u,out=[],vr=R3.vr+m/8,b0=Math.max(0,Math.floor((R3.fx-vr)/8)),b1=Math.min(CLW-1,Math.floor((R3.fx+vr)/8)),c0=Math.max(0,Math.floor((R3.fy-vr)/8)),c1=Math.min(CLW-1,Math.floor((R3.fy+vr)/8));
 for(let bj=c0;bj<=c1;bj++)for(let bi=b0;bi<=b1;bi++){const c=CFM.g.get(bj*CLW+bi);if(!c)continue;let X0=1e9,X1=-1e9,Y0=1e9,Y1=-1e9;
  for(const x of[c.x0,c.x0+8])for(const y of[c.y0,c.y0+8])for(const hh of[0,2*CTH+8]){const W=wpt(x,y,hh),X=dot3(r,W)-R3.bx,Y=-dot3(u,W)-R3.by;if(X<X0)X0=X;if(X>X1)X1=X;if(Y<Y0)Y0=Y;if(Y>Y1)Y1=Y}
  if(X1>-m&&X0<pbW+m&&Y1>-m&&Y0<pbH+m)out.push(c)}return out}
/* how deep a piece's rim strip reaches, in short sections along it (about a quarter tile each). The ground mesh behind
   a face climbs from its last point let down onto the hidden slope back up to the top; where that climb ran past the
   strip's inner edge, or the strip's edge stood out over a dip further in, a low camera looked under the edge and into
   the rock (a hole in the top). So each section's strip ends just past where the mesh is back at the top there (from
   .3 to 2 tiles); where it never gets back up within 2 (a ramp, a gully, ground rising to another level), where it
   comes closest. An explicit rimD (0 = none) still wins. Drawing only: walking heights and the world are unchanged */
function rimSegs(c){if(c.rimS)return c.rimS;const h1=c.h1o??c.lv*CTH+CTH*(c.tall||1),dx=c.bx-c.ax,dy=c.by-c.ay,L=Math.hypot(dx,dy)||1,K=Math.max(1,Math.ceil(L/.25));
 const need=t=>{const fx=c.ax+dx*t,fy=c.ay+dy*t;let bd=.85,bg=-1e9;for(let d=.25;d<=2.001;d+=.05){const g=gz(fx-c.nx*d,fy-c.ny*d,2);if(g>=h1-1.5)return Math.max(.3,d+.08);if(d>=.5&&g>bg){bg=g;bd=d+.03}}return bd};
 const nt=[];for(let i=0;i<=2*K;i++)nt.push(need(i/(2*K)));const d=[];for(let i=0;i<K;i++)d.push(Math.min(2.1,Math.max(nt[2*i],nt[2*i+1],nt[2*i+2])));
 return c.rimS={K,d}}
const rimDepth=c=>c.rimD!=null?c.rimD:Math.max(...rimSegs(c).d);
function cfDraw(L,rim){for(const c of L){const g=cfGet(c),v=rim?g.cv:g.v,n=rim?g.cn:g.n;if(n){gl.bindVertexArray(v);gl.drawArrays(gl.TRIANGLES,0,n)}}}
/* a vine stem's distance out from the rock along its length (raw: how far the rock reaches at each point, vr: the stem's
   radius, same units): evened out over three points either side so it runs straight past seams and ledges, sinking up to
   about three quarters of its thickness into a bulge rather than jogging out round it, but never further. Used by the
   cliff vines (here) and the lookout spires' (23) */
const VINER=.8;
function vineOut(raw,vr){const n=raw.length,o=[];for(let k=0;k<n;k++){let s=0,c=0;for(let j=Math.max(0,k-3);j<=Math.min(n-1,k+3);j++){s+=raw[j]+vr*.9;c++}o.push(Math.max(s/c,raw[k]+vr*.25))}return o}
const cliffHash=(a,b)=>{let h=Math.imul(a|0,374761393)+Math.imul(b|0,668265263);h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967296};
const cliffBlocks=(L,qx,qy,r)=>Math.max(1,Math.round(L/.32+(cliffHash(qx+r*11,qy+r)-.5)*.8));
const cliffBlockDepth=(qx,qy,r,b)=>.07+.17*cliffHash(qx+r*31+b*7,qy+b*13)+(r===0?.05:0);
// Cache the bottom edge in local coordinates. Match the rendered joints,
// tapered corners and middle vertex without waiting for a GPU mesh.
function cliffFoot(c,L){
 if(c.foot)return c.foot;
 const qx=Math.round(c.x*37),qy=Math.round(c.y*37),n=cliffBlocks(L,qx,qy,0);
 const sharp=o=>o&&o.nx*c.nx+o.ny*c.ny<.8,A=sharp(c.na),B=sharp(c.nb);
 const start=A?0:-.07,end=L+(B?0:.07),points=[];
 let left=0;
 for(let b=0;b<n;b++){
  const right=b===n-1?1:(b+1+(cliffHash(qx+(b+1)*5,qy)-.5)*.5)/n;
  const depth=cliffBlockDepth(qx,qy,0,b);
  for(const u of [0,.5,1]){
   const t=(left+(b?.006:0))*(1-u)+(right-(b+1<n?.006:0))*u;
   const taper=Math.min(1,A?.15+t*L/.28:1,B?.15+(1-t)*L/.28:1);
   points.push(start+(end-start)*t,depth*taper*(u===.5?.95:.62))}
  left=right}
 return c.foot=points}
function r3Cliffs(){if(TX.ch){gl.deleteTexture(TX.ch);TX.ch=null}if(PHG){const n=2*N+1;let F=PHG;if(PHG.sc){F=new Float32Array(PHG.length);for(let k=0;k<F.length;k++)F[k]=PHG[k]*PHG.sc}TX.ch=mkTex(n,n,gl.R16F,gl.RED,gl.FLOAT,F,1)}
 if(CFM){for(const g of CFM.cache.values())cfFree(g);CFM=null}
 if(!CLS.length||!PG.cf)return;let V=[],C=[];let pid=0;const hs=cliffHash;
 const W=(x,y,h)=>[x*TU,h*HU,y*TU];
 const tri=(a,b,c,want,m,pt,ua,ub,uc)=>{const u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],v=[c[0]-a[0],c[1]-a[1],c[2]-a[2]];let n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];const l=Math.hypot(...n)||1;n=n.map(x=>x/l);
  if(n[0]*want[0]+n[1]*want[1]+n[2]*want[2]<0)n=n.map(x=>-x);for(const[p,uv]of[[a,ua],[b,ub],[c,uc]])V.push(p[0],p[1],p[2],n[0],n[1],n[2],m,pt,uv[0],uv[1])};
 const quad=(a,b,c,d,want,m,pt,ua,ub,uc,ud)=>{tri(a,b,c,want,m,pt,ua,ub,uc);tri(a,c,d,want,m,pt,ua,uc,ud)};
 const triN=(P3,N3,U3,m,pt)=>{for(let i=0;i<3;i++){const p=P3[i],n=N3[i];V.push(p[0],p[1],p[2],n[0],n[1],n[2],m,pt,U3[i][0],U3[i][1])}};
 const MM=['cliffK','cliffB','cliffK','cliffS'].map(k=>MI[k]),MOSS=MI.mossC;/* one grey for ordinary country (neighbouring plateaus match) */
 /* outward (down the slope) at any point, from the field, so neighbouring pieces bend the same way where they meet */
 const n2=2*N+1,OUT=(x,y)=>{const i=Math.max(1,Math.min(n2-2,Math.round(x*2))),j=Math.max(1,Math.min(n2-2,Math.round(y*2))),k=j*n2+i,gx=CE[k+1]-CE[k-1],gy=CE[k+n2]-CE[k-n2],l=Math.hypot(gx,gy)||1;return[-gx/l,-gy/l]};
 /* how far the rock stands out at a point of the face (tiles): broad bulges and smaller crags, from world position (so it
    is continuous from piece to piece), flaring out into scree at the foot */
 const RK=[...Array(6)].map((_,i)=>(WSEED%977)*.37+i*53.1),DSP=(x,y,f)=>{const z=f*2.2;
  return .06+.16*vn(x*1.9+z+RK[0],y*1.9-z*.7+RK[1])+.12*vn(x*5.3-z*2+RK[2],y*5.3+z*2.4+RK[3])+.13*vn(x*11+z*6+RK[4],y*11-z*5+RK[5])
   +.09*Math.floor(vn(x*1.4+RK[5],y*1.4+f*2.6)*3)/2+.32*Math.pow(1-f,3)};
 const RW=8,QN=4;
 /* the faces: rows of rough blocks. The seams between rows run on a slant (each cut has its own height at either end
    of the piece), the joints within a row lean too, and each block's face is a little 3x3 grid that bulges in the
    middle with bevelled corners, so it reads as a chunky slab, not a box. Each block its own part number, so the
    outlines draw round it; tops of blocks on the lower rows may carry moss */
 /* built per 8x8-tile bucket, only when the bucket first comes into view (cfGet), and dropped again when it hasn't been
    seen for a while: the whole world's cliffs at once ran to millions of triangles on the big worlds. Everything in a
    piece comes from its own position, so a bucket rebuilt later is identical (part numbers start from the bucket's own) */
 const CH=[];for(let bi=0;bi<CLB.length;bi++)if(CLB[bi].length)CH.push({x0:(bi%CLW)*8,y0:Math.floor(bi/CLW)*8,bi});
 const build=bi=>{const BL=CLB[bi];V.length=0;C.length=0;pid=(bi*61)%800;
 /* one wall piece; solo: its rock only (no vine), built into a scratch list to see how far it reaches (vineRZ) */
 const piece=(c,solo)=>{const h0=c.h0o??c.lv*CTH,h1=c.h1o??c.lv*CTH+CTH*(c.tall||1),h0B=c.h0b??h0,h1B=c.h1b??h1,H0=t=>h0+(h0B-h0)*t,H1=t=>h1+(h1B-h1)*t,m=MM[c.m],dx=c.bx-c.ax,dy=c.by-c.ay,L=Math.hypot(dx,dy),tx=dx/L,ty=dy/L,nx=c.nx,ny=c.ny,out=[nx,0,ny];
  const qx=Math.round(c.x*37),qy=Math.round(c.y*37),nr=Math.max(c.side?1:2,Math.round(Math.max(h1-h0,h1B-h0B)/(12+hs(qx,qy)*7)));
  /* row cuts: height at t=0 and t=1 (fractions of the face) */
  const cut=[[0,0]];for(let r=1;r<nr;r++){const b=r/nr,j2=.42/nr;cut.push([b+(hs(qx+r*7,qy-r*3)-.5)*j2*2,b+(hs(qx-r*5,qy+r*9)-.5)*j2*2])}cut.push([1,1]);
  const shA=c.na&&c.na.nx*nx+c.na.ny*ny<.8,shB=c.nb&&c.nb.nx*nx+c.nb.ny*ny<.8,exA=shA?0:.07,exB=shB?0:.07,tp=t=>Math.min(1,shA?.15+t*L/.28:1,shB?.15+(1-t)*L/.28:1),
   P=(t,d,h)=>{const dd=d*tp(t);return W(c.ax-tx*exA+(dx+tx*(exA+exB))*t+nx*dd,c.ay-ty*exA+(dy+ty*(exA+exB))*t+ny*dd,h)},HC=(r,t)=>{const k=cut[r];return H0(t)+(H1(t)-H0(t))*(k[0]+(k[1]-k[0])*t)};
  const FD=[];for(let r=0;r<nr;r++){
   const nb=cliffBlocks(L,qx,qy,r),sp=[[0,0]];for(let b=1;b<nb;b++){const u=(b+(hs(qx-r+b*5,qy+r*5)-.5)*.5)/nb,w=(b+(hs(qx+r*3,qy-r*7+b*3)-.5)*.5)/nb;sp.push([u,w])}sp.push([1,1]);FD[r]={sp,bd:[]};
   for(let b=0;b+1<sp.length;b++){const pt=100+(pid++%800),dB=cliffBlockDepth(qx,qy,r,b),dT=Math.max(.04,dB+(hs(qx+b,qy+r*3)-.6)*.09);FD[r].bd[b]=[dB,dT];
    const top=r===nr-1,dip=top&&hs(qx+r,qy+b*5)<.35?2+hs(qy,qx+r)*6:0;
    /* the block's face as a 3x3 grid: u across, v up; its edges follow the slanted cuts and leaning joints */
    const tAt=(u,v)=>{const l=sp[b][0]+(sp[b][1]-sp[b][0])*v,rr=sp[b+1][0]+(sp[b+1][1]-sp[b+1][0])*v,g=.006;return (b>0?l+g:l)+((b+2<sp.length?rr-g:rr)-(b>0?l+g:l))*u};
    const GV=[0,.5,1].map(v=>[0,.5,1].map(u=>{const t=tAt(u,v),hA=HC(r,t),hB=top?H1(t)-dip*(1-Math.abs(u-.5)):HC(r+1,t),h=hA+(hB-hA)*v+(u===.5||v===.5?(hs(qx+u*9+b,qy+v*9+r)-.5)*3:0);
     const e=(u===.5?1:0)+(v===.5?1:0),d=(dB+(dT-dB)*v)*(e===2?1.22:e===1?.95:.62);return P(t,d,h)}));
    const BK=[0,.5,1].map(v=>{const t0=tAt(0,v),t1=tAt(1,v),hA0=HC(r,t0),hB0=top?H1(t0)-dip:HC(r+1,t0),hA1=HC(r,t1),hB1=top?H1(t1)-dip:HC(r+1,t1);return[P(t0,0,hA0+(hB0-hA0)*v),P(t1,0,hA1+(hB1-hA1)*v)]});
    for(let v=0;v<2;v++)for(let u=0;u<2;u++){const A=GV[v][u],B=GV[v][u+1],C2=GV[v+1][u+1],D=GV[v+1][u];if((u+v)&1)quad(A,B,C2,D,out,m,pt,[0,0],[1,0],[1,1],[0,1]);else quad(B,C2,D,A,out,m,pt,[0,0],[1,0],[1,1],[0,1])}
    for(let v=0;v<2;v++){quad(BK[v][0],GV[v][0],GV[v+1][0],BK[v+1][0],[-tx,0,-ty],m,pt,[0,0],[1,0],[1,1],[0,1]);quad(GV[v][2],BK[v][1],BK[v+1][1],GV[v+1][2],[tx,0,ty],m,pt,[0,0],[1,0],[1,1],[0,1])}
    const mo=!top&&(c.m===0||c.m===2)&&hs(qx+r*5,qy+b*9)<.3;
    for(let u=0;u<2;u++){const ba=u?[BK[2][0],BK[2][1]]:null;const T0=GV[2][u],T1=GV[2][u+1],B0=P(tAt(u*.5,1),0,top?H1(tAt(u*.5,1))-dip:HC(r+1,tAt(u*.5,1))),B1=P(tAt(u*.5+.5,1),0,top?H1(tAt(u*.5+.5,1))-dip:HC(r+1,tAt(u*.5+.5,1)));
     quad(T0,T1,B1,B0,[0,1,0],mo?MOSS:m,pt,[0,0],[1,0],[1,1],[0,1])}}}
  /* a plain backing of rock just behind the blocks, so no gap between them ever shows the ground behind the face */
  {const bp=100+(pid++%800),d0=-.02;quad(P(0,d0,H0(0)-2),P(1,d0,H0(1)-2),P(1,d0,H1(1)-1),P(0,d0,H1(0)-1),out,m,bp,[0,0],[1,0],[1,1],[0,1])}
  /* how far out the rock reaches at each spot of the vine, from the real blocks of this piece and of every piece near it
     (on a double cliff the lower wall stands in front of the tall one behind): the pieces are built into a scratch list
     and their triangles stamped onto a grid across the vine (o: tiles along the piece from its middle, every .02, and
     height every .5), keeping the furthest out (tiles out from the face line) */
  let RZ=null;const LL=L+exA+exB,A0x=c.ax-tx*exA,A0y=c.ay-ty*exA,ZO=.62,ZC=Math.round(ZO*2/.02)+1,zh0=Math.min(h0,h0B)-6,zh1=Math.max(h1,h1B)+8,ZR=Math.ceil((zh1-zh0)/.5)+1;
  if(c.vine&&!solo&&c.vine.md===undefined){const sV=V,sC=C,sp0=pid;V=[];C=[];for(const q of CLS)if(Math.abs(q.x-c.x)<3.5&&Math.abs(q.y-c.y)<3.5)piece(q,1);const TV=V;V=sV;C=sC;pid=sp0;
   const Z=new Float32Array(ZC*ZR).fill(-1e9),loc=(k)=>{const x=TV[k]/TU,y=TV[k+2]/TU,h=TV[k+1]/HU,ax2=x-A0x,ay2=y-A0y;return[(ax2*tx+ay2*ty)-LL*.5,ax2*nx+ay2*ny,h]};
   for(let k=0;k<TV.length;k+=30){const a=loc(k),b=loc(k+10),e=loc(k+20);
    if(Math.max(a[0],b[0],e[0])<-ZO||Math.min(a[0],b[0],e[0])>ZO||Math.max(a[2],b[2],e[2])<zh0||Math.min(a[2],b[2],e[2])>zh1)continue;
    const span=Math.max(Math.abs(a[0]-b[0]),Math.abs(a[0]-e[0]),Math.abs(b[0]-e[0]))/.02+Math.max(Math.abs(a[2]-b[2]),Math.abs(a[2]-e[2]),Math.abs(b[2]-e[2]))/.5,ns=Math.min(80,Math.ceil(span)+1);
    for(let i=0;i<=ns;i++)for(let j=0;j<=ns-i;j++){const u=i/ns,v=j/ns,w=1-u-v,o=a[0]*w+b[0]*u+e[0]*v,d=a[1]*w+b[1]*u+e[1]*v,h=a[2]*w+b[2]*u+e[2]*v,ci=Math.round((o+ZO)/.02),ri=Math.round((h-zh0)/.5);
     if(ci<0||ci>=ZC||ri<0||ri>=ZR||d<-.6||d>.95)continue;const q=ri*ZC+ci;if(d>Z[q])Z[q]=d}}/* only rock near this face: from just behind it to a lower wall a little in front (not walls across a gully) */
   /* spread by a cell each way, so nothing between two stamped points is missed */
   RZ=new Float32Array(ZC*ZR).fill(-1e9);for(let r=0;r<ZR;r++)for(let ci=0;ci<ZC;ci++){let m=-1e9;for(let dr=-1;dr<=1;dr++)for(let dc=-1;dc<=1;dc++){const rr=r+dr,cc=ci+dc;if(rr>=0&&rr<ZR&&cc>=0&&cc<ZC&&Z[rr*ZC+cc]>m)m=Z[rr*ZC+cc]}RZ[r*ZC+ci]=m}}
  /* the vine: the lookout spire's vine (two round stems twisting up, leaves along them), baked once into a model of its
     own (v.md, drawn with the talus in 15 at v.W), every point just outside the rock as the reach grid has it, so it
     never runs inside a block or a lower wall standing in front; over the lip it lies on the top */
  if(c.vine&&!solo&&c.vine.md===undefined){const v=c.vine,O=wpt(v.x,v.y,h0),VR=VINER,sd=Math.round(c.x*131)*7+Math.round(c.y*71)*13,
    rzR=(o,h)=>{if(!RZ)return -1e9;const ci=Math.round((o+ZO)/.02),ri=Math.round((h-zh0)/.5);return ci<0||ci>=ZC||ri<0||ri>=ZR?-1e9:RZ[ri*ZC+ci]},
    reach=(o,h,w,lo=-1.2,hi=1.2)=>{let m=-1e9;for(let dh=lo;dh<=hi+1e-6;dh+=.6)for(const dl of[-1,0,1])m=Math.max(m,rzR(o+dl*w,h+dh/HU));return m},
    G=(o,d,h)=>{const q=LL*.5+o,w=wpt(A0x+tx*q+nx*d,A0y+ty*q+ny*d,h);return[w[0]-O[0],w[1]-O[1],w[2]-O[2]]};
   v.W=O;v.md=RZ?model([()=>{for(const s of[-1,1]){const zf=h=>(s*1.6+Math.sin(h*HU*.11+s+sd%7)*2.2)/TU,pts=[],at=[];
     for(let h=H0(.5)+.2;h<=H1(.5)+.6;h+=2/HU){const o=zf(h),r=reach(o,h,VR/TU,-4.2,3);if(r<-1e8)break;at.push([o,r,h])}
     if(at.length<2)continue;const RAW=at.map(a=>a[1]);{const D=vineOut(RAW,VR/TU);at.forEach((a,k)=>a[1]=D[k])}
     /* over the lip and onto the top (never into a wall rising behind it) */
     const l=at[at.length-1];for(const dd of[2.2,5]){const o=l[0]+s*.6*dd/TU,h=H1(.5)+VR*.8/HU;at.push([o,Math.max(-dd/TU,rzR(o,H1(.5)+2)+VR/TU),h])}
     for(const a of at)pts.push(G(a[0],a[1],a[2]));chain(pts,pts.map(()=>VR),'vineL',9);
     at.forEach((a,k)=>{{const q=hsh3(k+sd%97,s+3,5),top=k>=at.length-2,lo=a[0]+(q-.5)*5/TU,
      lh=top?a[2]+.4/HU:a[2]+(q-.5)*2/HU,ld=top?a[1]:Math.max(a[1]+.2/TU,reach(lo,lh,1.2/TU)+.5/TU);
      E(G(lo,ld,lh),[1.8,1.1,2.4],Rypr(q*3,q-.5,0),'leaf',9)}
      /* where the rock steps in or out (a ledge, a seam between rows) a few more leaves, further out, so the vine reads
         as unbroken where the lip would hide the stem */
      if(k>0&&k<RAW.length-1&&Math.abs(RAW[k+1]-RAW[k-1])>.6/TU)for(let e=0;e<2;e++){const q=hsh3(k+sd%89,e,11),lo=a[0]+(q-.5)*3/TU,lh=a[2]+(e-.5)*.9/HU;
       E(G(lo,Math.max(a[1],reach(lo,lh,1.2/TU)+.5/TU)+.7/TU,lh),[2,1.2,2.6],Rypr(q*5,q-.5,0),'leaf',9)}})}}]):null}
  /* the rim strip, at the top height, from just behind the face to .8 tile in */
  const ax=c.ax-tx*(shA?0:.08),ay=c.ay-ty*(shA?0:.08),bx=c.bx+tx*(shB?0:.08),by=c.by+ty*(shB?0:.08),hz=h1*HU,
   rcut=(o,x0,y0,d)=>{if(!o)return d;const s0=(x0-o.ax)*o.nx+(y0-o.ay)*o.ny,s1=(x0-nx*d-o.ax)*o.nx+(y0-ny*d-o.ay)*o.ny;return s1>0&&s0<=0?Math.max(.1,d*s0/(s0-s1)):d},RS=c.rimD!=null?null:rimSegs(c),RD=rimDepth(c),dAt=i=>RS?RS.d[i]:RD,KS=RS?RS.K:1,ra=rcut(shA&&c.na,ax,ay,dAt(0)),rb=rcut(shB&&c.nb,bx,by,dAt(KS-1));
  /* in sections, each as deep as its own ground needs (see rimSegs); the two end ones cut back at a sharp corner */
  if(RD>0)for(let i=0;i<KS;i++){const u0=i/KS,u1=(i+1)/KS,x0=ax+(bx-ax)*u0,y0=ay+(by-ay)*u0,x1=ax+(bx-ax)*u1,y1=ay+(by-ay)*u1,d0=i===0?ra:dAt(i),d1=i===KS-1?rb:dAt(i);
   C.push(x0-nx*.03,y0-ny*.03,hz,x1-nx*.03,y1-ny*.03,hz,x1-nx*d1,y1-ny*d1,hz,x0-nx*.03,y0-ny*.03,hz,x1-nx*d1,y1-ny*d1,hz,x0-nx*d0,y0-ny*d0,hz)}
  /* where this piece meets the next one at an angle, the two strips spread apart behind the bend: a patch over the
     corner (from the shared point back along both pieces' insides) closes it */
  if(RD>0)for(const[o,px,py,rr]of[[c.na,c.ax,c.ay,ra],[c.nb,c.bx,c.by,rb]]){if(!o||o.back||rimDepth(o)<=0)continue;const oh=o.h1o??o.lv*CTH+CTH*(o.tall||1);if(Math.abs(oh-h1)>1)continue;
   const dn=o.nx*nx+o.ny*ny;if(dn>.995)continue;const r2=Math.min(rr,rimDepth(o)),mx=nx+o.nx,my=ny+o.ny,ml=Math.hypot(mx,my)||1,rm=r2/Math.max(.5,ml/2);
   C.push(px,py,hz,px-nx*r2,py-ny*r2,hz,px-mx/ml*rm,py-my/ml*rm,hz,px,py,hz,px-mx/ml*rm,py-my/ml*rm,hz,px-o.nx*r2,py-o.ny*r2,hz)}};
 for(const c of BL)piece(c);
 const g={n:V.length/10,cn:C.length/3,v:null,b:null,cv:null,cb:null};
  if(g.n)[g.b,g.v]=mk(V,()=>{att(PG.cf,'aP',3,10,0);att(PG.cf,'aN',3,10,3);att(PG.cf,'aI',4,10,6)});
  if(g.cn)[g.cb,g.cv]=mk(C,()=>{att(PG.ground,'aP',3,3,0)});V.length=0;C.length=0;CFM.tri+=g.n/3;return g};
 const mk=(data,set)=>{const b=gl.createBuffer(),v=gl.createVertexArray();gl.bindVertexArray(v);gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.STATIC_DRAW);set();gl.bindVertexArray(null);return[b,v]};
 const att=(pr,nm,sz,st,of)=>{const l=pr.a[nm];if(l==null||l<0)return;gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,sz,gl.FLOAT,false,st*4,of*4);gl.vertexAttribDivisor(l,0)};
 CFM={v:null,cv:null,n:CH.length,cn:CH.length,ch:CH,g:new Map(CH.map(c=>[c.bi,c])),cache:new Map(),build,tri:0};logEv(`cliff mesh: ${CH.length} buckets, built as they come into view`)}
/* one bucket's cliff meshes, built if need be; kept most-recently-used last, the oldest freed past CF_KEEP */
const CF_KEEP=700;
// Start with the normal shadow and rim passes. On subsequent loading frames
// prepare the next strip of cliffs without adding it to either draw list.
function warmCliffView(w){
 if(!w.frames||w.cliffsDone)return;
 const until=performance.now()+3;
 for(const c of cfVis(300)){
  if(CFM.cache.size>=CF_KEEP)break;
  if(CFM.cache.has(c.bi))continue;
  cfGet(c);
  if(performance.now()>=until){w.pending=true;return}
 }
 w.cliffsDone=true
}
/* in play: the cliffs just beyond the edge of the screen, one block a frame, so they're ready when you reach them. Building
   several in the frame they came into view was a stutter you could see */
const CFQ={x:-1e9,y:0,yaw:0,q:[]};
function cliffAhead(){
 if(CFQ.w!==CFM||Math.abs(R3.fx-CFQ.x)>2||Math.abs(R3.fy-CFQ.y)>2||Math.abs(yaw-CFQ.yaw)>.2){
  CFQ.w=CFM;CFQ.x=R3.fx;CFQ.y=R3.fy;CFQ.yaw=yaw;
  CFQ.q=cfVis(170).filter(c=>!CFM.cache.has(c.bi)).sort((a,b)=>Math.hypot(b.x0+4-R3.fx,b.y0+4-R3.fy)-Math.hypot(a.x0+4-R3.fx,a.y0+4-R3.fy))}
 let c;while((c=CFQ.q.pop()))if(!CFM.cache.has(c.bi)){cfGet(c);return}}
function cfFree(g){for(const b of[g.b,g.cb])if(b)gl.deleteBuffer(b);for(const v of[g.v,g.cv])if(v)gl.deleteVertexArray(v)}
function cfGet(c){const C=CFM.cache;let g=C.get(c.bi);if(g){C.delete(c.bi);C.set(c.bi,g);return g}g=CFM.build(c.bi);C.set(c.bi,g);
 while(C.size>CF_KEEP){const[k,o]=C.entries().next().value;cfFree(o);C.delete(k)}return g}
function genMap(){NEAR=null;T=new Uint8Array(N*N);HM=new Float32Array(N*N);HI=new Uint8Array(N*N);BLK=new Uint8Array(N*N);const o=[...Array(10)].map(()=>R()*200),jt=()=>(R()-.5)*.05;
 ISL=[{x:.43+jt(),y:.5+jt(),r:.27,th:0},{x:.84+jt(),y:.18+jt(),r:.135,th:1},{x:.83+jt(),y:.83+jt(),r:.11,th:2},{x:.17+jt(),y:.17+jt(),r:.1,th:3},{x:.165,y:.835,r:.1,th:4,cr:1}];/* 4: the meteor crater */
 /* not the same map every time: from the seed (its own stream, so the rest of the island is unchanged) the frozen and
    volcanic isles may trade corners (both lie on the far side from the main island, with room for either), then the
    whole layout is turned and/or mirrored: 16 layouts, any outer isle in any corner, the spacing always the same */
 {const lr=mkR((WSEED^0x7a11)|0);if(lr()<.5){const a=ISL[1],b=ISL[2],ax=a.x-.84,ay=a.y-.18,bx=b.x-.83,by=b.y-.83;a.x=.83+ax;a.y=.83+ay;b.x=.84+bx;b.y=.18+by}
  const s=Math.floor(lr()*8);for(const q of ISL){if(s&1)q.x=1-q.x;if(s&2)q.y=1-q.y;if(s&4){const t=q.x;q.x=q.y;q.y=t}}}
 {const ci=ISL.findIndex(q=>q.cr),s=ISL[ci];CRT=s?{i:ci,x:s.x*N,y:s.y*N,Rn:s.r*N*1.28,ba:Math.atan2(s.y-.5,s.x-.5)}:null
  /* the gap's angle from its middle, ragged: the channel wanders a little on its way in and its sides are broken by noise
     (two scales), so it reads as rock the sea broke through, not a wedge cut out. genMap (the sea in it) and genCliffs
     (the rim fading out beside it) both use this, so the walls follow the same ragged edge */
  if(CRT){const C=CRT,g0=o[3]*.37+11,g1=o[4]*.41+23;C.gd=(x,y)=>{const dx=x-C.x,dy=y-C.y,dm=Math.hypot(dx,dy)/C.Rn,bend=(vn(dm*2.4+g0,g1)-.5)*.45;
   const Rn=C.Rn,nt=(vn(x/(Rn*.07)+g0,y/(Rn*.07)+g1)-.5)*Rn*.1+(vn(x/(Rn*.032)+g1,y/(Rn*.032)+g0)-.5)*Rn*.018;
   return Math.abs(((Math.atan2(dy,dx)-C.ba-bend)%TAU+3*PI)%TAU-PI)+nt/(Math.max(.3,dm)*Rn)}}}
 addIslets();
 /* coastlines stretched with the world (WSC), so a big island has the same shape of shore as the original, only larger;
    biome noise stretched by BSC, so each region is bigger, and there are more of them */
 const c1=13*WSC,c2=4.5*WSC,b1=24*BSC,b2=28*BSC,b3=20*BSC,b4=5*BSC;
 /* only islands near enough to make land count at a tile (nz is at most 1, so land needs dd < 1.29): each 32-tile cell
    lists those, in order; a tile with none is open sea whichever island is "nearest", as before */
 const IC=32,ICW=Math.ceil(N/IC),ICL=[...Array(ICW*ICW)].map(()=>[]);ISL.forEach((s,q)=>{const R=s.r*N*1.28*1.3+1;
  for(let cj=Math.max(0,Math.floor((s.y*N-R)/IC));cj<=Math.min(ICW-1,Math.floor((s.y*N+R)/IC));cj++)for(let ci=Math.max(0,Math.floor((s.x*N-R)/IC));ci<=Math.min(ICW-1,Math.floor((s.x*N+R)/IC));ci++)ICL[cj*ICW+ci].push(q)});
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){const nz=vn(i/c1+o[0],j/c1+o[1])*.6+vn(i/c2+o[2],j/c2)*.4;let h=-9,I=0,dm=0;const dC=CRT?Math.hypot(i+.5-CRT.x,j+.5-CRT.y)/CRT.Rn:9,sup=dC<1.55?.62*sm(Math.min(1,(1.55-dC)/.4)):0;
  for(const q of ICL[Math.floor(j/IC)*ICW+Math.floor(i/IC)]){const s=ISL[q],dd=Math.hypot(i+.5-s.x*N,j+.5-s.y*N)/(s.r*N*1.28),hh=nz+.5-dd*.98-(CRT&&q!==CRT.i?sup:0);if(hh>h){h=hh;I=q;dm=dd}}
  /* near the meteor crater the other islands' land sinks away gradually (from 1.55 crater radii in, full by 1.15), so
     their own coast curves away naturally and a channel always parts them from it; no hard cut */
  /* its coast is the island's own coastline noise (lobes, bays, little peninsulas), with a band of land always round
     the rim so the ring never breaks but at its gap */
  if(CRT&&dC<(.72+(nz-.5)*.12)&&h<.3){h=.3;I=CRT.i;dm=dC}
  const k=j*N+i;let t=0;
  if(h>=.24&&i>1&&j>1&&i<N-2&&j<N-2){const th=ISL[I].th,co=h<.31,m=vn(i/b1+o[3],j/b1+o[4]),c=vn(i/b2+o[5],j/b2+o[6]),w=vn(i/b3+o[7],j/b3+o[8]),lk=vn(i/b4+o[9],j/b4+9)>.83&&dm>.15&&dm<.6;
   if(th===0){if(co)t=1;else if(lk)t=0;else if(c>.63&&h>.42){t=7}else if(m>.63)t=h<.62?4:3;else if(m>.5)t=3;else if(m<.34)t=6;else t=w>.56?5:2}
   else if(th===1){if(co)t=9;else if(lk||m>.7)t=11;else if(c>.58&&h>.42){t=9}else t=w>.45?10:9}
   else if(th===2){if(co)t=1;else t=c>.58&&dm>.35?7:8}
   else if(th===4){if(!ISL[I].cr)t=co?1:7;else{const s=ISL[I],ax=i+.5-s.x*N,ay=j+.5-s.y*N,dn=dm+(nz-.5)*.14,e=(CRT.gd(i+.5,j+.5)-.2-.1*dm)*Math.max(.3,dm)*CRT.Rn,tp=Math.min(1,Math.max(0,e/(CRT.Rn*.14)));
     /* e: tiles from the gap's side. The sea fills the gap; its sides and the lagoon's shore get a beach like any shore (2-3.5 tiles), and the
        crater floor narrows away as it nears the gap, so the rim runs down to the lagoon there instead of ending square */
     if(dn<.46||e<0&&dm<1.05)t=0;else if(e<2+1.5*nz&&dm<1.05||(dn-.46)*CRT.Rn<2+1.5*nz)t=1;else if(dn<.46+.1*sm(tp))t=6;else t=co?1:7}}
   else{if(co)t=1;else if(lk)t=0;else t=m>.45?3:2}}
  HM[k]=h;HI[k]=I;T[k]=t}
 for(let j=1;j<N-1;j++)for(let i=1;i<N-1;i++){const k=j*N+i;if(!T[k]&&T[k-1]&&T[k+1]&&T[k-N]&&T[k+N])T[k]=T[k-1]}
 /* tall grass: meadows in the plains, from noise of their own (built from the offsets above, drawing no new random
    numbers, so every world, saved ones included, keeps its trees, rocks and start) */
 {const b5=13*BSC;for(let j=0;j<N;j++)for(let i=0;i<N;i++){const k=j*N+i;if(T[k]!==2)continue;
  const g=vn(i/b5+o[1]*1.37+71,j/b5+o[8]*1.21+33)*.75+vn(i/(b5*.35)+o[3]*.9+5,j/(b5*.35)+o[5]*.7+11)*.25;if(g>.57)T[k]=TALL}}

 /* the river (below): water at sea level, like the lakes, cut before the ocean, the start and the shores are worked out */
 riverGen();
 OCN=new Uint8Array(N*N);{const st=[0];OCN[0]=1;while(st.length){const k=st.pop(),i=k%N,j=(k/N)|0;for(const[u,v]of[[1,0],[-1,0],[0,1],[0,-1]]){const a=i+u,b=j+v;if(a<0||b<0||a>=N||b>=N)continue;const kk=b*N+a;if(!OCN[kk]&&!T[kk]&&!RIVM[kk]){OCN[kk]=1;st.push(kk)}}}}
 /* the start: washed up on a beach of the main island, at the edge of the open sea, facing inland. Sand that meets the sea,
    with land around it and solid ground behind (not a spit); a different stretch of shore each world */
 STARTB=0;STARTA=PI/4;{const m=ISL[0],cx=m.x*N,cy=m.y*N,c=[];
  for(let j=4;j<N-4;j++)for(let i=4;i<N-4;i++){const k=j*N+i;if(T[k]!==1)continue;
   let sea1=false;for(const[u,v]of[[1,0],[-1,0],[0,1],[0,-1]])if(OCN[(j+v)*N+i+u])sea1=true;if(!sea1)continue;
   let bq=0,bd=1e9;for(let q=0;q<ISL.length;q++){const s=ISL[q],dd=Math.hypot(i+.5-s.x*N,j+.5-s.y*N)/(s.r*N);if(dd<bd){bd=dd;bq=q}}if(bq)continue;
   let n=0,sd=0;for(let v=-3;v<=3;v++)for(let u=-3;u<=3;u++){const t=T[(j+v)*N+i+u];if(t)n++;if(t===1)sd++}if(n<26||sd<22)continue;
   const dx=cx-i,dy=cy-j,dl=Math.hypot(dx,dy)||1;let inl=true;for(let r=1;r<=5&&inl;r++){const kk=Math.floor(j+.5+dy/dl*r)*N+Math.floor(i+.5+dx/dl*r);if(!T[kk])inl=false}if(!inl)continue;
   c.push(k)}
  if(c.length){const k=c[Math.floor(R()*c.length)],i=k%N,j=(k/N)|0;START=[i+.5,j+.5];STARTA=Math.atan2(cy-j-.5,cx-i-.5);STARTB=1}}
 /* no beach that fits: open land near the middle instead */
 if(!STARTB)/* the start: open land near the middle of the main island, as the ground already is (no painted patch). Plains are
    best; any other dry ground will do, a little further out. Only if nothing fits is a patch of plains laid down */
 {const cx=Math.floor(ISL[0].x*N),cy=Math.floor(ISL[0].y*N),R0=Math.round(40*WSC);let best=null,bs=1e9;
  for(let j=cy-R0;j<=cy+R0;j++)for(let i=cx-R0;i<=cx+R0;i++){const d=Math.hypot(i-cx,j-cy);if(d>R0||i<4||j<4||i>N-5||j>N-5)continue;const t=T[j*N+i];if(!t||t===1)continue;
   const sc=d+(t===2||t===TALL?0:12*WSC);if(sc>=bs)continue;let ok=true;for(let v=-3;v<=3&&ok;v++)for(let u=-3;u<=3;u++){const n=T[(j+v)*N+i+u];if(!n||n===1){ok=false;break}}if(ok){bs=sc;best=[i,j]}}
  if(best)START=[best[0]+.5,best[1]+.5];else{START=[cx+.5,cy+.5];for(let v=-3;v<=3;v++)for(let u=-3;u<=3;u++)T[(cy+v)*N+cx+u]=2}}
 lmPools();
 MIX=new Uint8Array(N*N);COAST=new Uint8Array(N*N);
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){const t=T[j*N+i];for(let v=-1;v<=1;v++)for(let u=-1;u<=1;u++){const n=tile(i+u,j+v);if(t&&!n)COAST[j*N+i]=1;if(!t&&n)COAST[j*N+i]=2;if(t&&n&&n!==t)MIX[j*N+i]=1}
  if(!MIX[j*N+i]&&t)for(let v=-2;v<=2&&!MIX[j*N+i];v++)for(let u=-2;u<=2;u++){const n=tile(i+u,j+v);if(n&&n!==t){MIX[j*N+i]=1;break}}}}
/* ---------- the volcano: a mountain in the middle of the volcanic isle, built in the cliffs' own rock ----------
   A cone of rough basalt rising in uneven terraces, cut by gullies running down from the rim. The crater at the top is
   open, with a lake of lava in it that lights the night. Its slopes can't be climbed (the tiles under them are blocked):
   you walk round its foot. The ground under it is volcanic field, kept flat (no plateaus) so the foot meets it cleanly. */
/* the main island's river: water at sea level (T 0, like a lake), so the shores, swimming and the cliffs' keeping back
   from water all hold along it. RIV = {p:[[x,y,w],...]} (tile coords, width in
   tiles), RIVM = the tiles under it. It crosses the island from shore to shore through the low ground: a least-cost path
   over the island's own height (genMap's h, kept in HM) on a 4-tile grid, smoothed, then given broad meanders that
   die out at the two mouths. HI: which island each tile belongs to */
let RIV=null,RIVM=null,RIVI=null,FORD=null,HM=null,HI=null;
function riverGen(){RIV=null;RIVI=null;FORD=null;RIVM=new Uint8Array(N*N);if(/noriver/.test(location.hash))return;const q=ISL.findIndex(s=>s.th===0);if(q<0)return;
 const r=mkR((WSEED^0x5a17)|0),o=[r()*300,r()*300,r()*300],s=ISL[q],cx=s.x*N,cy=s.y*N,
  land=(x,y)=>{const i=x|0,j=y|0;if(i<1||j<1||i>=N-1||j>=N-1)return false;const k=j*N+i;return HI[k]===q&&HM[k]>=.24};
 /* the shore along a line from the middle: the last land before open sea (lakes inside count as land) */
 const shore=a=>{const dx=Math.cos(a),dy=Math.sin(a);let last=null,sea=0;for(let d=0;d<N;d+=.5){const x=cx+dx*d,y=cy+dy*d;if(x<0||y<0||x>=N||y>=N)break;if(land(x,y)){last=[x,y,d];sea=0}else if(++sea>16)break}return last};
 let best=null,bs=-1;const a0=r()*PI;for(let k=0;k<12;k++){const a=a0+k*PI/12,A=shore(a),B=shore(a+PI);if(!A||!B)continue;const sc=(A[2]+B[2])*(.8+.4*r());if(sc>bs){bs=sc;best=[A,B]}}
 if(!best)return;
 /* least cost: low ground is cheap, high ground and rocky highlands dear, the sea off limits */
 const G=4,W=Math.ceil(N/G),cost=new Float32Array(W*W);for(let gj=0;gj<W;gj++)for(let gi=0;gi<W;gi++){const x=gi*G+G/2,y=gj*G+G/2;
  if(!land(x,y)){cost[gj*W+gi]=1e9;continue}const k=(y|0)*N+(x|0);cost[gj*W+gi]=1+4*Math.max(0,HM[k]-.42)+(T[k]===7?2:0)}
 /* the sea is off limits and the land near it dear (fading out about 20 tiles in), so the river keeps inland (no hugging
    the coast, no cutting across a bay) but at its two mouths */
 {const ds=new Float32Array(W*W).fill(1e9),Q=[];for(let k=0;k<W*W;k++)if(cost[k]>=1e9){ds[k]=0;Q.push(k)}
  for(let h=0;h<Q.length;h++){const k=Q[h],i=k%W,j=(k/W)|0;for(let v=-1;v<=1;v++)for(let u=-1;u<=1;u++){const a=i+u,b=j+v;if(a<0||b<0||a>=W||b>=W)continue;const kk=b*W+a;if(ds[kk]>ds[k]+1){ds[kk]=ds[k]+1;Q.push(kk)}}}
  for(let k=0;k<W*W;k++)if(cost[k]<1e9)cost[k]+=10*Math.max(0,1-(ds[k]-1)/5)}
 /* from coast to coast: any shore cell near each chosen mouth (within about a sixth of the island's
    radius) will do, so the river meets the sea wherever the going is easiest there instead of hooking round to one point */
 const Rm=s.r*N*1.28*.16,side=(k,e)=>{if(cost[k]>=1e9)return false;const i=k%W,j=(k/W)|0;if(Math.hypot(i*G+G/2-e[0],j*G+G/2-e[1])>Rm)return false;for(let v=-1;v<=1;v++)for(let u=-1;u<=1;u++){const ii=i+u,jj=j+v;if(ii<0||jj<0||ii>=W||jj>=W||cost[jj*W+ii]>=1e9)return true}return false};
 const push=(H,e)=>{H.push(e);let i=H.length-1;while(i){const pa=(i-1)>>1;if(H[pa][0]<=H[i][0])break;[H[pa],H[i]]=[H[i],H[pa]];i=pa}},
  pop=H=>{const t=H[0],l=H.pop();if(H.length){H[0]=l;let i=0;for(;;){const a=2*i+1,b=a+1;let m=i;if(a<H.length&&H[a][0]<H[m][0])m=a;if(b<H.length&&H[b][0]<H[m][0])m=b;if(m===i)break;[H[m],H[i]]=[H[i],H[m]];i=m}}return t};
 /* cheapest path from any source cell to any goal cell (cells, in order), or null. Distances in full precision: rounded
    ones re-queue the same cells over and over (it hung XL); the guard is a backstop */
 const dij=(src,goal)=>{const D=new Float64Array(W*W).fill(1e18),F=new Int32Array(W*W).fill(-1),H=[];for(const k of src){D[k]=0;push(H,[0,k])}
  let en=-1,guard=W*W*16;while(H.length&&guard-->0){const[d,k]=pop(H);if(d>D[k])continue;if(goal(k)){en=k;break}const i=k%W,j=(k/W)|0;
   for(let v=-1;v<=1;v++)for(let u=-1;u<=1;u++){if(!u&&!v)continue;const ii=i+u,jj=j+v;if(ii<0||jj<0||ii>=W||jj>=W)continue;const kk=jj*W+ii;if(cost[kk]>=1e9)continue;
    const nd=d+(cost[k]+cost[kk])*.5*(u&&v?1.414:1);if(nd<D[kk]){D[kk]=nd;F[kk]=k;push(H,[nd,kk])}}}
  if(en<0)return null;const out=[];for(let k=en;k>=0;k=F[k])out.push(k);return out.reverse()};
 /* through the middle: a waypoint, the cheapest land cell within about a fifth of the island's radius of its centre;
    one leg from the first mouth's shore to it, one on to the second mouth's */
 const SA=[],GB=new Uint8Array(W*W);for(let k=0;k<W*W;k++){if(side(k,best[0]))SA.push(k);if(side(k,best[1]))GB[k]=1}
 let wc=-1,wb=1e18;{const R0=s.r*N*1.28*.2;for(let k=0;k<W*W;k++){if(cost[k]>=1e9)continue;const d=Math.hypot((k%W)*G+G/2-cx,((k/W)|0)*G+G/2-cy);if(d>R0)continue;const sc=cost[k]+d/R0;if(sc<wb){wb=sc;wc=k}}}
 let C;if(wc>=0){const l1=dij(SA,k=>k===wc),l2=l1&&dij([wc],k=>GB[k]===1);C=l1&&l2?l1.concat(l2.slice(1)):null;
  /* the corner where the two legs meet is cut off (up to 6 cells, about 24 tiles, either side, as far as the straight
     join stays on land), so the river sweeps through the middle instead of turning hard at the waypoint */
  if(C){const iw=l1.length-1,clear=(a,b)=>{const ax=a%W,ay=(a/W)|0,bx=b%W,by=(b/W)|0,n=Math.max(Math.abs(bx-ax),Math.abs(by-ay))*2;for(let t=0;t<=n;t++){const x=Math.round(ax+(bx-ax)*t/n),y=Math.round(ay+(by-ay)*t/n);if(cost[y*W+x]>=1e9)return false}return true};
   for(let c=6;c>=2;c--){const a=iw-c,b=iw+c;if(a<1||b>C.length-2)continue;if(clear(C[a],C[b])){C=C.slice(0,a+1).concat(C.slice(b));break}}}}
 if(!C)C=dij(SA,k=>GB[k]===1);if(!C)return;let P=C.map(k=>[(k%W)*G+G/2,((k/W)|0)*G+G/2]);
 /* each mouth runs on a few tiles into the sea, straight out from the last stretch */
 {const ext=(a,b)=>{const l=Math.hypot(a[0]-b[0],a[1]-b[1])||1;return[a[0]+(a[0]-b[0])/l*G*1.5,a[1]+(a[1]-b[1])/l*G*1.5]};if(P.length>2){P.unshift(ext(P[0],P[Math.min(2,P.length-1)]));P.push(ext(P[P.length-1],P[Math.max(0,P.length-3)]))}}
 /* the grid's little zig-zags out (Douglas-Peucker, about two cells), then rounded */
 const DP=(Q,e)=>{if(Q.length<3)return Q;const a=Q[0],b=Q[Q.length-1],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1;let m=0,mi=0;
   for(let i=1;i<Q.length-1;i++){const d=Math.abs((Q[i][0]-a[0])*dy-(Q[i][1]-a[1])*dx)/l;if(d>m){m=d;mi=i}}return m>e?DP(Q.slice(0,mi+1),e).slice(0,-1).concat(DP(Q.slice(mi),e)):[a,b]};
 P=DP(P,G*2.2);
 for(let it=0;it<5;it++){const Q=[P[0]];for(let i=0;i<P.length-1;i++){const a=P[i],b=P[i+1];Q.push([a[0]*.75+b[0]*.25,a[1]*.75+b[1]*.25],[a[0]*.25+b[0]*.75,a[1]*.25+b[1]*.75])}Q.push(P[P.length-1]);P=Q}
 /* even steps of one tile, then the meanders: a sideways swing that fades in from each mouth, pulled back wherever it
    would leave the land */
 const S=[P[0]];let acc=0;for(let i=1;i<P.length;i++){const a=S[S.length-1],b=P[i],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(l<1)continue;const n=Math.floor(l);for(let t=1;t<=n;t++)S.push([a[0]+(b[0]-a[0])*t/l,a[1]+(b[1]-a[1])*t/l])}
 const L=S.length,A=4*BSC,wl=20*BSC,out=[];for(let i=0;i<L;i++){const a=S[Math.max(0,i-3)],b=S[Math.min(L-1,i+3)],tx=b[0]-a[0],ty=b[1]-a[1],tl=Math.hypot(tx,ty)||1,nx=-ty/tl,ny=tx/tl;
  const fade=Math.min(1,i/(wl*.8),(L-1-i)/(wl*.8)),off0=((vn(i/wl+o[0],o[1])-.5)*2+(vn(i/(wl*.45)+o[2],o[0])-.5)*.6)*A*fade;let off=off0;
  while(Math.abs(off)>.5&&!land(S[i][0]+nx*off,S[i][1]+ny*off))off*=.6;
  const mouth=Math.max(0,1-Math.min(i,L-1-i)/(wl*.6)),w=(2.6+1.8*vn(i/(wl*1.5)+o[1],o[2]))*Math.sqrt(BSC/1.5)+2*mouth;out.push([S[i][0]+nx*off,S[i][1]+ny*off,w])}
 /* smooth the bent line once more so the swings stay round */
 for(let it=0;it<Math.round(2*BSC);it++)for(let i=1;i<L-1;i++){out[i][0]=(out[i-1][0]+out[i][0]*2+out[i+1][0])/4;out[i][1]=(out[i-1][1]+out[i][1]*2+out[i+1][1])/4}
 /* each mouth runs on, straight out from its last stretch, until it is two tiles into open sea (not a lake), so it always
    opens onto the ocean instead of stopping at a strip of beach */
 {const sea=(x,y)=>{const i=x|0,j=y|0;if(i<0||j<0||i>=N||j>=N)return true;const k=j*N+i;return!T[k]&&HM[k]<.24},
   ours=(x,y)=>{const i=x|0,j=y|0;if(i<0||j<0||i>=N||j>=N)return false;const k=j*N+i;return HI[k]===q||sea(x,y)},
   /* a straight run from e along (dx,dy): the points, or null if it leaves the main island for another one first */
   run=(e,dx,dy,max)=>{const P=[];let inS=0;for(let t=1;t<=max&&inS<3;t++){const x=e[0]+dx*t,y=e[1]+dy*t;if(!ours(x,y))return null;P.push([x,y,e[2]]);if(sea(x,y))inS++;else inS=0}return inS>=3?P:null};
  for(const end of[0,1]){const e=end?out[out.length-1]:out[0],b=end?out[Math.max(0,out.length-6)]:out[Math.min(out.length-1,5)],l=Math.hypot(e[0]-b[0],e[1]-b[1])||1;
   let P=run(e,(e[0]-b[0])/l,(e[1]-b[1])/l,30);
   /* straight on doesn't reach open sea (another isle across a strait, say): aim at the nearest open sea that can be */
   if(!P){let best=null,bd=1e9;for(let v=-30;v<=30;v++)for(let u=-30;u<=30;u++){const d=Math.hypot(u,v);if(d>30||d>=bd||!sea(e[0]+u,e[1]+v))continue;const R=run(e,u/d,v/d,Math.ceil(d)+3);if(R){bd=d;best=R}}P=best}
   if(P){if(end)out.push(...P);else out.unshift(...P.reverse())}}}
 RIV={p:out};for(const[x,y,w]of out){const R2=w/2;for(let j=Math.floor(y-R2);j<=y+R2;j++)for(let i=Math.floor(x-R2);i<=x+R2;i++){if(i<0||j<0||i>=N||j>=N)continue;if(Math.hypot(i+.5-x,j+.5-y)<=R2&&land(i+.5,j+.5))RIVM[j*N+i]=1}}
 for(let k=0;k<N*N;k++)if(RIVM[k])T[k]=0;
 /* the current: for every tile in or beside the river, the nearest point of its course (RIVI); it runs one way the whole
    length, from the higher end down to the lower (genMap's height a fifth of the way in from each mouth) */
 RIVI=new Int32Array(N*N).fill(-1);const BD=new Float32Array(N*N).fill(1e9);
 for(let n=0;n<out.length;n++){const[x,y,w]=out[n],R2=w/2+1.5;for(let j=Math.floor(y-R2);j<=y+R2;j++)for(let i=Math.floor(x-R2);i<=x+R2;i++){if(i<0||j<0||i>=N||j>=N)continue;const k=j*N+i,d=Math.hypot(i+.5-x,j+.5-y);if(d<BD[k]){BD[k]=d;RIVI[k]=n}}}
 const hAt=f=>{const p=out[Math.floor((out.length-1)*f)];return HM[(p[1]|0)*N+(p[0]|0)]};RIV.dir=hAt(.2)>=hAt(.8)?1:-1
 /* fords: a strip about three tiles across the river (FORD 0-255: full in the middle, fading out over a tile and a half
    either side, the edges broken by noise; wadeable where it is past half) every 120 tiles or so (at least two, none near a mouth), shallow
    enough to wade: land animals and walkers cross there; it stays water, so a raft goes straight over */
 FORD=new Uint8Array(N*N);const LO=out.length,nf=Math.max(2,Math.round(LO/120)),at=[];for(let q=0;q<nf;q++){const n0=Math.round(LO*(q+1)/(nf+1));if(n0>25&&n0<LO-25)at.push(n0)}
 for(let k=0;k<N*N;k++){const n=RIVI[k];if(n<0||!RIVM[k])continue;const i=k%N,j=(k/N)|0,a=out[n],b=out[Math.min(LO-1,n+1)],c0=out[Math.max(0,n-1)],tx=b[0]-c0[0],ty=b[1]-c0[1],tl=Math.hypot(tx,ty)||1,
   s=n+((i+.5-a[0])*tx+(j+.5-a[1])*ty)/tl+(vn(i/2.3+o[0],j/2.3+o[1])-.5)*1.6;let f=0;for(const n0 of at){const e=Math.abs(s-n0);f=Math.max(f,e<1.4?1:e>3?0:1-(e-1.4)/1.6)}if(f>0)FORD[k]=Math.round(f*f*(3-2*f)*255)}RIV.fords=at}
function fordAt(x,y){if(!FORD)return false;const i=Math.floor(x),j=Math.floor(y);return i>=0&&j>=0&&i<N&&j<N&&FORD[j*N+i]>=128}
/* the river's push at a point (tiles/s, [x,y]) or null away from it: along the course, strongest mid-stream and gentle at
   the banks (so you can always swim out of it), easing off over the last stretch before each mouth */
const RIV_SP=3.2;
function flowAt(x,y){if(!RIVI||!RIV)return null;const i=Math.floor(x),j=Math.floor(y);if(i<0||j<0||i>=N||j>=N)return null;const n=RIVI[j*N+i];if(n<0)return null;
 const L=RIV.p,m=L.length,a=L[Math.max(0,n-2)],b=L[Math.min(m-1,n+2)],tx=b[0]-a[0],ty=b[1]-a[1],tl=Math.hypot(tx,ty)||1,c=L[n],
  d=Math.abs((x-c[0])*ty-(y-c[1])*tx)/tl,h=c[2]/2+.6,s=Math.max(0,1-(d/h)**2)*Math.min(1,Math.min(n,m-1-n)/10);if(s<=0)return null;
 const v=RIV_SP*s*RIV.dir/tl;return[tx*v,ty*v]}
let VOLC=null,CRT=null;
/* how far a place is from the shore of the volcano's island (ISD.v) and of the snowy country (ISD.s: the frozen isle and
   the frozen islets round it), in tiles: less than 0 on it, more than 0 off it, at most 60 either way. Ash and snow fall
   by these, thinning out over the sea. Kept for every other tile */
const ISD={v:null,s:null,w:0};
/* which piece of land a place is on, by number (0: at sea): everything the sea goes all the way round, its rivers and lakes
   with it. LAND: a number for every tile */
let LAND=null;
function landGen(){LAND=new Uint16Array(N*N);const st=new Int32Array(N*N);let id=0;for(let s=0;s<N*N;s++){if(LAND[s]||OCN[s])continue;id++;let n=0;st[n++]=s;LAND[s]=id;
  while(n){const k=st[--n],i=k%N;if(i&&!LAND[k-1]&&!OCN[k-1]){LAND[k-1]=id;st[n++]=k-1}if(i<N-1&&!LAND[k+1]&&!OCN[k+1]){LAND[k+1]=id;st[n++]=k+1}if(k>=N&&!LAND[k-N]&&!OCN[k-N]){LAND[k-N]=id;st[n++]=k-N}if(k<N*(N-1)&&!LAND[k+N]&&!OCN[k+N]){LAND[k+N]=id;st[n++]=k+N}}}}
/* the land something is on, or wading or rowing just off (3 tiles): 0 out at sea */
function landOf(p){if(!LAND)return 0;const x=Math.floor(p.x),y=Math.floor(p.y),at=(i,j)=>i<0||j<0||i>=N||j>=N?0:LAND[j*N+i],h=at(x,y);if(h)return h;
 for(let q=1;q<=3;q++)for(let u=-q;u<=q;u++){const l=at(x+u,y-q)||at(x+u,y+q)||at(x-q,y+u)||at(x+q,y+u);if(l)return l}return 0}
const sameLand=(a,b)=>{const l=landOf(a);return!l||l===landOf(b)};
function islGen(){landGen();const w=ISD.w=Math.ceil(N/2),vi=ISL.findIndex(q=>q.th===2),mk=on=>{const o=new Float32Array(w*w),n=new Float32Array(w*w);
  for(let j=0;j<w;j++)for(let i=0;i<w;i++){/* any of its four tiles; a lake on the island counts as the island */let q=false;for(let c=0;c<4&&!q;c++){const x=i*2+(c&1),y=j*2+(c>>1);if(x<N&&y<N){const k=y*N+x;q=(T[k]>0||HM[k]>=.3)&&on(k)}}o[j*w+i]=q?0:60;n[j*w+i]=q?60:0}
  /* there and back over the grid, each cell from the ones already done */
  for(const D of[o,n]){const f=(k,m,c)=>{if(D[m]+c<D[k])D[k]=D[m]+c};
   for(let j=0;j<w;j++)for(let i=0;i<w;i++){const k=j*w+i;if(i)f(k,k-1,2);if(j){f(k,k-w,2);if(i)f(k,k-w-1,2.83);if(i<w-1)f(k,k-w+1,2.83)}}
   for(let j=w-1;j>=0;j--)for(let i=w-1;i>=0;i--){const k=j*w+i;if(i<w-1)f(k,k+1,2);if(j<w-1){f(k,k+w,2);if(i<w-1)f(k,k+w+1,2.83);if(i)f(k,k+w-1,2.83)}}}
  const L=new Int8Array(w*w);for(let k=0;k<w*w;k++)L[k]=Math.round(o[k]?o[k]-1:1-n[k]);return L};
 ISD.v=vi<0?null:mk(k=>HI[k]===vi);ISD.s=mk(k=>ISL[HI[k]]?.th===1)}
function islDist(L,x,y){if(!L)return 60;const w=ISD.w,u=Math.max(0,Math.min(w-1.001,x/2)),v=Math.max(0,Math.min(w-1.001,y/2)),i=Math.floor(u),j=Math.floor(v),a=u-i,b=v-j,k=j*w+i;
 return(L[k]*(1-a)+L[k+1]*a)*(1-b)+(L[k+w]*(1-a)+L[k+w+1]*a)*b}
/* how much of the snow falls at a place, 0-1: all of it on the snowy country, a little less at its shore, none ten tiles out */
const snowK=(x,y)=>{const d=islDist(ISD.s,x,y);return d<=0?Math.min(1,.6-d*.1):d>=10?0:.6*(1-d/10)};
function volcGen(){islGen();VOLC=null;if(/novolc/.test(location.hash))return;const s=ISL.find(q=>q.th===2);if(!s)return;
 const r=mkR((WSEED^0x51c4)|0),RI=s.r*N*1.28,rb=Math.max(9,Math.min(10.5,RI*.19)),H=4.4*CTH;
 /* the spot: near the middle of the isle, where the most land lies all round (so the foot doesn't run into the sea) */
 const clear=(x,y,R)=>{let m=1e9;for(let a=0;a<24;a++){const c=Math.cos(a/24*TAU),sn=Math.sin(a/24*TAU);for(let d=1;d<=R;d+=1){if(!tile(Math.floor(x+c*d),Math.floor(y+sn*d))){m=Math.min(m,d);break}}}return m};
 const lava=(x,y,R)=>{let n=0,m=0;for(let k=0;k<48;k++){const a=k*2.39996,d=R*Math.sqrt((k+.5)/48),t=tile(Math.floor(x+Math.cos(a)*d),Math.floor(y+Math.sin(a)*d));if(t){m++;if(t===8)n++}}return m?n/m:0};
 let bx=s.x*N,by=s.y*N,bs=-1,bcl=0;for(let k=0;k<60;k++){const a=r()*TAU,d=k?r()*RI*.4:0,x=s.x*N+Math.cos(a)*d,y=s.y*N+Math.sin(a)*d,c=clear(x,y,rb+12),sc=Math.min(c,rb+8)+lava(x,y,rb+5)*14-d*.03;if(sc>bs){bs=sc;bx=x;by=y;bcl=c}}
 const rB=Math.min(rb,Math.max(7,bcl-4));
 /* gullies and ridges round the cone (a few wide lobes and more narrow ones) and an uneven rim */
 const o=[...Array(8)].map(()=>r()*100),rim=.24*rB;
 VOLC={x:bx,y:by,rb:rB,rim,H,o,lvH:H-.7*CTH,
  lobe:a=>.93+.12*vn(Math.cos(a)*1.3+o[0],Math.sin(a)*1.3+o[1])+.1*(vn(Math.cos(a)*3.2+o[2],Math.sin(a)*3.2+o[3])-.5)+.05*(vn(Math.cos(a)*7+o[4],Math.sin(a)*7+o[5])-.5),
  rimH:a=>{const M=volcHM(),fa=((a/TAU)%1+1)%1*VHA,a0=Math.floor(fa)%VHA,w=fa-Math.floor(fa);return(M[a0]*(1-w)+M[(a0+1)%VHA]*w)/200*H}};
 /* the ground under it: volcanic field; the slopes are blocked where they stand more than a few px high */
 const V=VOLC;for(let j=Math.floor(by-rB*1.3-9);j<=by+rB*1.3+9;j++)for(let i=Math.floor(bx-rB*1.3-9);i<=bx+rB*1.3+9;i++){if(i<1||j<1||i>=N-1||j>=N-1)continue;
  const dx=i+.5-bx,dy=j+.5-by,d=Math.hypot(dx,dy),a=Math.atan2(dy,dx),R0=V.rim+(rB-V.rim)*V.lobe(a);if(!T[j*N+i])continue;
  if(d<R0+3+3.5*vn(Math.cos(a)*2.2+o[6],Math.sin(a)*2.2+o[7])+(vn(i*.35+o[5],j*.35)-.5)*2.5&&T[j*N+i]!==1&&T[j*N+i]!==11)T[j*N+i]=8;if(volcH(volcPD(d,a),a)>6)BLK[j*N+i]=1}
 /* scree: boulders round the foot, where the ground meets the slope (some a little way out) */
 V.tal=[];const nt=Math.round(TAU*rB*1.6);for(let k=0;k<nt;k++){const a=r()*TAU;let d=V.rim+(rB-V.rim)*V.lobe(a)+.5;while(d>V.rim&&volcH(volcPD(d,a),a)<3)d-=.1;d+=.2+Math.pow(r(),2)*1.4;const x=bx+Math.cos(a)*d,y=by+Math.sin(a)*d;if(tile(Math.floor(x),Math.floor(y))>1)V.tal.push({x,y,v:Math.floor(r()*6),ang:r()*TAU,s:.55+r()*.7})}}
/* the mountain's shape: heights sampled from a sculpted volcano (deep ridges and gullies running down from the rim to a
   wide, spreading foot) on a polar grid, 192 angles round x 60 steps from the rim (row 0) out to the foot; 200 = the rim */
const VOLHM='xMTDw8LBwsPExMTEwcHBwsbGx8jIycjIyMjJysrLzMzMzMvLysrKysrKysnIx8fHyMnJysrKysvLzM3Oz9DQ0dLT0NHR0tbW1tbW1dXV1dXU0NDPz87S0tLS0tLR0dHR0dDQ0M/Pzs7Ozs7Ozs7Ozs7Ozs3Nzc3NzczLycjHyMjIx8bFwr+9vL/BwcLBwcHAv7u5t7q+wMHBwcHAvLu7vsHDxMTExMTDwb68vL7BwsPDw8PDwsC9urm5u7/BwsPDvr6+vru5u72/v768ube4vMDBw8PDw8LAvr6/w8XGxsbHxsXCwMDDxMTFxMPBvr7Aw8TExcXFxcLCxMbIycrKy8vMycrLy8/Pz8/Pzs7Ozs7NzczLy8vLy8vLy8vKycnJysnJycjHxcTExcfHyMjIyMfGxcXHx8jIx8fFwsDAwsPDw8LAvLi1tbi7vb29vLy7ubazsLO3u7y9vbu5trKzt7q+v8DAwL++u7i1s7a6vb6+v76+vbq3tLGwtLi8vb6+ubm5t7SytLi5ubi1sa+zt7u9vr6+vr24tbW5vcDBwsLCwb66t7i8vr/Av766tba6vb+/wMDAvru5u8HDxMXFxcPExsjJycnJycfGx8jIyMjHx8XCwMDCxMXFxcTDwcDBxMPEw8LBvLm6vcHCw8PDwsG9u73Bw8PDw8K+u7i6vr/Av767t7Ovr7K1uLi4uLe2s7Ctqqyxtbi4uLazr6yrr7O4uru7u7q5trKvrK+zt7m5urm5t7SxrquqrbG1uLi5tLOzsa6rrrK0s7Gtqaqusra4ubm5uLWxrbC0uLu8vb28u7ezr7K2ubu7uriyrrG0uLq7u7u6t7Sxtru+wMC/vbq7wMPExMXEw7+9vsLDw8PDwr+7t7a5vr/AwL+9ube6vb6/vry6tbG0t7u9vr6+vbu2s7e7vr+/v7y4tLG1ubu8u7m1sa2pqaywsrOzs7Gwraqopaaqr7Kzsq+sqaakqKyxtba2trWzsK2ppqessLO0tbSzsa6rqKWkp6uvsrOzrq2sqqikp6utrKqmoqWprbCztLS0sq6ppquvs7a4uLi3tK+rqKyws7a2tbGsqKuvsrW2tra0sa6rsLa6u7u6trO1ur7AwMC/vbm1tru9vr6+vbm1sq6ytrm7u7m2s7Cztrm6ubezrqqusbW4ubm5uLSvrbG0uLq7urayrqqus7W2trOwq6ejo6eqrKysrKuppqShoKCkqautrKmmo5+coKWqrrCxsLCtqqejoKCkqayurq6tq6mmo6CdoKSoq62tpqalpKGeoKOlpaKenKCkp6qsrq6tq6eioaWqrbGys7KwrKijoqaprbCxr6qlo6aprK+wsbCuq6imq7G1t7azr6yus7m7u7u6uLOvr7S4ubm5t7SwrKmqr7O1trSwraqssLO0tLGsp6Woq6+ytLS0sq6op6uvsrW2tLCsp6OorK+vr62qpqGdnqGkpaWlpaSin52cm5ueoqSlpKKgnJmWmZ6ip6mqqqqnpKGempmdoqSmp6empKKgnZqYmp6hpKWmn5+fnZuYmZydnZuYl5qeoaSlp6emo6Cbm5+kp6usrayppaCcnKCjp6mqqKSenqCjpqiqqqqopaKgpquwsa+sqaWorbK2t7e1sq6pp6yxtLS0sq6rp6Sjp6uvr62qp6SmqautraqloZ+ipqmrra6tq6eioaWorK+vrqmloJ2ipaeop6akoJyXmZyenp+enZ2bmZmYl5aYm52enZyZl5OQkZabn6OkpKOhnpuYlZKWmp2fn5+fnpyal5SSk5ebnZ6fmJiYlpWSkpWWlpSRkpWYm52en5+enJiUlZqeoaWmpqWhnpmVlpqdoaKjoZ2YmJudn6Gio6Ohn5yboKaqqqilop+hp6ywsbGwrKikoKWqra2urKmmop6coKSnqKakoJ+foqSmpaOfmpqcn6KkpqampKCbm5+ipqipp6OemZecn6ChoJ+em5eTlJaYmJiXlpubl5STkpGSlZeYl5aUkY6Mio+UmJydnp2bmJaTkI2PkpWXmJiYl5WUkY+NjZGTlpeYkZGQkI6NjI6Pj42LjI+SlJaYmJiWlZGNj5SYm56gn56alpKOkZWYm5ycmpeTlJWXmZqbnJybmZeWm6Cjo6KfnJiboKWqq6uqpqOemZ2jpaampaOgnZmXmJyfoJ+dmpqam52enZuYlJSXmZydn5+fnJmUlZmcoKKioZyYk5KXmZqbmpmYlpKOj5GSkpKUmZ6fm5eTjY2Nj5GSkpGPjYuJhoiNkpWXmJeVk5CNi4iHi42PkJGRkI6NjImHh4qMjpCQioqKiYiGhYeIiIeFh4mMjY+RkZCPjYqHio6SlpiZmZeTj4uIjI+TlZaWlJGNj5CUmZ6ZlZWVk5GRlpqcnZuZlpKUmp+jpaWkoJ2YlJacnp+fnpyal5SSkpWXmJiWlZWVlZaWlZSRjo+Rk5aWmJiXlZKMj5OXmpycm5aRjI6RlJWVlZSTkY6KiYuNjZCXmpybmZeVj4mIiYuMjYyLioiFg4GGi46RkpGQjYuJhoOBg4aIiYqNjYqHhoSCgYOFh4mJiIyJhYKAf4CCgYCAgYOFh4mMiomIhoSBhImMkJKUk5CNiISDh4qOkJCQjouJi5OYnZ+clpCPjouMkZSWlpWTkIyOk5mdn5+empeTjo+Ul5iYl5aVlJGNi42PkJCPj5CQj46Pjo2KiI2Tl5eTkZGQj4uGio6RlZaWlI+KhYmMj5GUlZOQjImFg4aHiZGVlpeXlZOQjYqDhIWHiImJh4WCf3t/hIiLjIuKiIaEgX57fX+EiY2Rko+LiIN+e3x+gIGDjY+OiYJ6eXp7e3p6fYOIjI6QjYmFgH16foOHioyOjImGgX1/g4eKi4yLiIWEjZSWmJqYl5KKiIaIjI+QkZCNioeIjZOXmZmYlZGNiIiNkJGRkZGWmZaSjIaHiYmJiYqLiYiHh4WDiZOWl5eUj4uLiYSBhYiMj5CQjomEgISIjZKUk5GOioWBfoCCh4yPkJKTkI2LiIWCfn+BhoeGhIJ/e3d4fIGEhoaEgoB/fHl2dn2DiYuNj4yKhoB6dHV2eH+Ii4yKiIJ4c3R1dXV0e4KIi46PjYuGgHl0eH2BhYeHhoOAe3h7gISGiIiGg4CDio+SlJaUko+JgoCDh4uMjIqIhYGBh42Qk5STkIyIgoGGiYuMjZKVl5WUkoiAgYGChY2SjISBf31/iZCRkpGPjYmGg318gISHiouLiIN+eoCGi46QjoyKh4J9eHp8gYaJioyNi4iFgn98eXl+goSEgn98eHNxdXp+gH9+fXt5d3VycHd+hYeJi4mGgnt1b25vdYGKh4iGhH10bm5vcG9wd3+FiIuKiYeDfHRucXd7f4GBgH15dXN3fICDhYSCfnp+hImMj5GOjIiEf3t/g4eJiIaDgH17gYeLjo+Ni4eCfHqAhIaGjI6PkZCPjoZ8eHl/i5CSkIuAd3V5hYuLjIuJh4SBfHZ4fICDhYeHg354dXuBhomLiYeFg396c3N3e3+ChIWFhoOAfXp2c3N6f4KCgHx5dHBsbnN3eXl4dnVzcnBubHB3foKFiIWBfHZwamdpdYKGgoOBfXduaWtramlsdHuBhYiGhIJ9dm9oa3F1eXt7end0cG5zeX2AgoB9eXV4foOGiYuJhoJ9eHV6f4OFhIJ/fHh2e4GFiImIhYF9dnR5foGEhoiKi4qKiYN5cHGAi42OjIqEcG10f4SFhYSDgX58dXBzeHx/gYKCfXhyb3V7gIOGhIKAfnt2cGtwdXl8fX5/gH57d3RxbW52fH+AfXl1cWxpaGxwcnNycG9tbW1raWlwd3t+gX98d3FrZV9nc3+BfH16d3FpZmhoZmNpcHd8gIKAfnt2cGliZWpucnR1dHFubGpvdXl9f3x5dG9yd3yAg4WDgHx3cnB2e4CCgX57d3Rwdnt/g4SDgHx3cW5zeHx+gIKDhISDgn91a2mAh4mLiYaCcWVuen1+fn18e3l1bmtvc3h6fXx7d3JtaXB2e36Af317eXdya2Rpb3N2d3h6enl2cm9rZ2pyeH19eXZybWlmZWVpa21ramlnaGppZmJpcHR4enl2cmxmYFplcXh7dnZ0cGpjY2VkYV5lbHN3e3t6d3NvamRcXmRobG5wb2xpZ2VrcXV5end0b2pscXZ6fX99enZxbGpxd3x/fXp3c3BscHZ6fX59e3dxa2hucnZ5e3x9fX18e3lxZ2F8gIOGg4B8dF5pdHZ3d3Z1dHNuZ2drb3N2d3VzcW1oZGtxdXh7eHVzcnFuZ15jaW5wcXN0dHNxbWlmYmVtdHh3dXJuamZjYWFiZGZlZGJhY2VlY19iaW1xdHNwbGdhWldjbnJ1cHBtaWRdYWJgXFphaG5ydnVzcGxpZF5XWF1iZmhqaWdkYmFnbXF1dnNvamRma3B0d3p3dHBrZmVtc3h6eXZzb2tna3B0eHl4dXFsZWNobXFzdXZ2dnZ2dHJtYl51en2Afnp1cVtkbm9wcHBvbmxnYGNna25wb21samdjXmZsb3NzcW5ra2xoYllcZGlrbG1vbm1saGRgWGFpb3JycG5qZ2RhXl5cXV9fXVxcXmFjYFxaYWdrbW1qZ2JcVVRhaWxvampnY15aXl9cV1ZdZGltb25saWZiXllSUVdcYGJkY2JgXl1jaW1wcW5qZV9gZmtvcXRxbmplYGBobnN1dHJua2djZmtvcnNycGxmX11iZ2ttb29wcG9vbWtoXlxvc3d5eHRva1tfZ2lqamlpaGZgW19jZ2hqaGZkYmBeWWBmamtqamZlZWVjXFRVXmRmZ2hqaGdmY19aU1xlaWxramlnZGFdW1taVldZV1ZYWlxeXVpVWmFkZmhlYl1XUFJdY2dpZGRgXFhYW1tYUVJZYGRnaWhlYl9bWFROTFFWWlxeXl1bWVlfZWlsbGllYFlbYGVpbG5raWRfWVpjaW1vb25qZ2NfYGZqbW5ta2ZgWVhdYmZoaWlpaWloZ2VjWlpobXFzcm5qZVxaYWNkY2NiYWBaWFtfY2JjYV9dW1taVFtgY2JiYl9fX19dVk5QWF9hY2VmZGJgXlpTTldfZGVlZWZlYV5aV1dWU1BSUVFUVlhaWVZSU1peYGJfXFhSS09YXWFjXl1aVlJVWFZTTE5VW19iYmFeW1hVUk9JRktQVFdYWVhXVFVbYWRnZ2RgW1RVW2BjZmlmY19ZU1VeZGdpaWlmY19bW2BkZ2lnZWFbU1VZXWFiZGVkY2JiYV9cVVliZ2ttbGhkX1pUWlxeXVxcW1pTVFhbXV1cWldVVVZVUFRaW1taWVhYWFhXUElPVFpdYGFiYF5cWVRMSVJZXF5fX2NiX1tXU1NTUU1LS0xPUlRVVVJPTVRXWVtZV1JNR0xTV1tdV1dUUFBTVFJNRktRVlldXFpYVVJPTElFQkVKT1FSVFRSUFFXXGBiY2BbVk9QVVpeYWNgXVlUTlBZXmFkZGRiX1xXVVtfYmNiYFtVTlFVWV1eYGFgXlxbWllWUVZcYWVnZ2JeWVRPU1ZXV1ZWVVRNUVVXWVhWUlBOUFJRTU5TU1JRVFZVUlJRSkhNUldbXV1eXFpXVE5HRUxTVVdYXGBfXFlUT1BQTkpGRUhMTlBRUE5MSE1RU1VTUU1IQkhNUVVXUVFOS05QUE1IQkdNUVRWVVRRTktKR0VCPkBESUxOUFBOS05UWFteXltXUUpNUlZZXF9bWFRPSktUWFxeXmJfXFlTUFVaXF5cWlZQSk5SVllaXF1cWldVU1JPTFBWW19hYVxYVE5KTU9RUFFRT01KTlFUVFRRTUlKTE5NSUhMS0pOVFhWUk5KQkZLUFVYWVlaWFZTT0pEQUZLTk9QWV1cWVZSTExNS0hDQUVISkxMTEpIRUdKTE5OTElEP0NITFBQTEtJSUtMTElDQERJTE9QT01KR0lIRkNAPTxBRUhLTExKR0pQVFdZWVZSTEZKT1NWWFpXVFBLRUZOUlZYW2BcWVVQS1BVV1hXVVBKRktPUlVXWFlYVlNQTktJRkpRVVlbW1dUUElESExOS0tLSkdGS05QUE9MSERGSEpJRkJEQ0lOVFlWUk1IP0NITVJUVFVWVFFPSkZAPT9ERkhNVlpaV1NPSUlKSEVBPkJERkhISEZEQUFER0tLSUZBPEBFSUxLR0ZERkhJSEQ+PUJHSkxLSUdEREdGREE+Ozo+QkVHSEhGQkdNUVNVVVJOSEJHS09SVVZTUExHQUFITFBUWV1ZVVJMRktQUlNRT0tFQ0dLT1FTVFVUUk9NTElGQ0RLUVRWVlNQS0VCRkpMSUZFREFDR0pMTEtIQ0BCRUZFQzw9QkhNU1dTT0tGPT1DSU9QUFFSUE1LR0Q/Ozo8P0BMVFhXVFFMRUVGRUI+PD5BREVEQ0JAPjxAREdIRkQ/OT1CRkhHQkFBQ0RFQz85O0BER0lHRUE+QkVEQkA9OTc7P0JERERCPkRJTU9RUU5JQz9ESExOUVJPTEhDPTtCRktRVltXUk5IQkZLTU9NS0ZAQERHS01PUFFQTktLS0dEQUBHTVBSU1BNSEJBRUhKR0RCPjxAREdISEdDPjs+QUJCQDk7QEZLUFRQTEhDOjY8QklLTE1OTkxJRkM+Ojc1NzpLUlZUUU5JQkJDQT46OTxAQ0FAQEA/PDk8QERFQ0E8Nzo/QkRDPj0+P0BBPjo2OT1BQ0VDQDw8QENDQT47NzQ4PD5BQUA9OkBFSUtNTUpFPjxAREhLTU5LSEQ/OTY7QklOVFhUT0tFPkJHSUtJR0E8PkFFSEpLTExMSkdJSUVCPzxDSU1OT01KRT8/Q0dHREJAOzg9QUNFREM/OTg7Pj8+PDc4PkNJTVBOSUVBNzExO0JFRkdHTUtJRkI9ODQzMTlJT1NST0tGPz8/Pjs3ODw/Pz09PT89OjY5PUBCQD46NDc7P0A/Ojk6Ozw9OjUzNjs+QEE/OzY6P0JBPz06NjI1OTs9PTw5Nz1CRUdJSUZAOjg9QURHSUpHREA6NDE3P0ZMUVVRTEhBOj1DRUdGQz44PEBDRkZHSElHRUNGR0RAPTk+RUlKS0lHQjw9QkVFQkA9NzU6P0BCQkA7NTQ4Ozw7OTU2O0FGSkxLRkI+NC0uLjtAQUBAR0tJRUE8NzIwLjlGTVFPTEhDOzs8OjczODs+PDo6Oz07ODQ1OTw/PTs3MjQ4Ozw7Njc2Nzg4NTMyNDg7PT07NjM5PUA/PTs4NDAzNjg6Ojg1NDk+QkNFRUI8NTU5PUFDRUZDQDw2MCw0PENJT1JOSUU+Nzk/QkNCQDo0Oj5BRURDREVDQUFERUI/Ozc6QUVGR0VDPjg7QENEQD06MzI4PD5AQD44MTE1ODk5NjIxOT5CRklIRD87MSoqKissOTk5QklIRUA7NS8tKzlES01MSUU/Nzg5NzQzODo9Ojc3ODo6NzIwNjk7Ozk1MDI0ODg3NDUyMzQ0MDMxMjY4Ojk2MTE3PD89Ozk2Mi4wMzY3NzUxMjY7PkBBQT44MTI2Oj0/QUI/PDgyLCgxOkBGTE5LRkE7MzU7PkA+PDcxODxAQ0JAQUA+Oz9CQ0A9OjU2PUFDREJAOzU4PUBCPjs2MC81Ojw+PTs1LS4yNTc3NC8tNjs/Q0VEQTw4LSYmJicoKi84P0VIRD86My0qKDlAR0lJRkI8NDU2MzAyNzo7NzI1Njg4NTAsMjU4ODYzLzExNDQzMjMwLzAvMDIvLzM2NzUyLDA2Oj07OTc0MC4uMTM1NDIuMDQ4Ojw9PjkzLTAzNjk7Pj87ODQuKCUuNz5ESUtHQz43MDE3Ojw7ODMvNTo+QkA9PTw5NTxAQT87ODMyOT4/QT89ODI2Oz5APDkzLCwyNzk8OzkxKSsvMzY0MS0pMTg8P0JBPTk0KiIiIiQmKS42PUNGQj03MSknJTQ8REZGQz84MDI0MS0xNjk5NS0xMzU3NC8oLjI1NTQxLjAvMDAvMDEuLCwrMDEuLTAzMzEtJi81OTs5NzUzMC0tLzEyMS8qLjI2NTc5OjUvKy4wMzY4Ojs3NDAqJSIrNDtBRkdEQDs0LC00ODo5NjEsMzg8QD47OjczMTo/Pzw5NjEuNTo8PTw6NS8zOTs+OzcwKCkwNDc6OjYuJigsMDMyLyslLTQ5PD4+OjYxJh4fISMlJy0zO0BDPzo1LiYjIi44QENCPzs0LjAyLyswNTg3MyktMDI1Mi0kKi8yMjEvLTAvLCwtLy8sKSgqMC8sKy4wLy0oJC80ODk3NTIyLywrLS8vLisnLDA0MzI0NTEqKSwuMDI0Njc0MCwnIx8oMTg+QkRBPDgxKSoxNTc3NC4pMDc7Pjw5NTEtLjc9PTo4NDArMTc4Ozk3MiwwNjk8OTQsJSYtMjU4ODMrIyYqLjEwLSkjKTE1ODs6NjMtIhwdHyEkJSowOD4/PDcyKiIgHx4zPD8+PDgwLC8wLSkvNDc1MCUoLC8zMSwhJiwuMC8tLC8uKSgsLS0qJyUpMC4rKCstLCkjJC4zNzc1Mi8xLispKywsKyglKi4xMi4vMSwmJyosLi8xNDYwLSgkIR0lLjU7P0A9OTQuJicuMzU1Mi0mLTU5PTo3MisnKzQ7Ojg1Mi4pLTM2OTc0LyktNDc6NzEpISMqMDM2NjAoICMoKy8uKychJi4yNTg2Mi8pHxocHiEkJCguNjs8OTQvJyAfHR0rNjo5ODQsKy4uKycuMzYyLSIkKC0wMCofIygrLSwqKy8tJScqKysoJSIoLy0pJigqKCYfIywxNjUyMCkxLSonKSoqKCYjKCwvMCwrLCgiJSgqKywvMzQvKSUiHxsiKzI3PD05NjErIyMrMDMzMCskKzM3Ozg1MCkiKDI5ODYzMCwnKjA0NzUxLSYpMTQ3NC0mHh8nLTE0NS4mHSElKSwsKSMgJCouMTQyLismGxgaHCAjIictNTg4NTArIx8eHRwgLDQ0MzAoKiwsKSUsMjQwKx8gJSktLigdHyUoKiooKS0sIiUoKSkmIx8mLisnJCYmJSIbIiswNTMwKycwLSklJycnJiUiJiosLiomJiQgIyYoKSotMjMtJyMhHRkfKC80ODk2Mi4oICApLjEyLikiKDA1OjYyLSYdJS83NjMxLiolJi0xNDIuKiQlLjE1MSoiGhwlKi8yMy0kGx8jJyopJh8eIygrLjEuKigiGBcYGx8hICYtNTU1Mi0oIB4dHB0hJS4uLSwkKSsqJyMqMTItKBwbISYqLSYbGyElJycmJyspICMmKCgkIR0jKyglIiMjIR4XIikvNDAtJiYvLCgkJSUkJSUhIycqLCgkIR8eISMlJycsMDIsJSEfGxccJSwxNTYyLyslHR0mKy8wLCghJC4zODQwKyMZIiw1NDEuLCgjIyouMS8sJyEhKi4xLScfFxkiKCwwMSsiGh0hJCgnJBsbISUpLC8rJyUeFBUXGh4fHyYtNTMxLykkHB0cGx0hJSkoKCghJyopJSEoMDArJRoYHiMnKiQZFx4iJCQkJigkHSEkJiYiHxofJyUiHyAgHhkWISgtMi4pICUuKiYiIiIhJCQgISUoKiYiHRscHyEjJCUqLzAqIx8dGhYYIikuMzQvKygiGxojKSwuKyYgICoyNzIuKCAWHykwMS4sKSYhHyYqLi0pJR4dJystKSQcFRYfJSotLykgGBsfIiUkIRgZHiMmKSwpJCIbEBIWGh0eHSYuNDEuKyYhGxwcGx0hJickIyQfJiknIx8mLS0oIxgUGyAkJiEXFBsfISEhIyUgGx8jJSQhHRgbIyIgHR0dGxYVICYrLiokGiQtKSUhICAfIyMfHyMmKCUgGxcaHB8hIiIoLi8pIR4bGBQVHyYsMTEtKSUfGBcgJyotKSUfGyYuMzArJh4THCYsLSspJiQeHCMnKyomIhsZIycpJSAbExMdIycrLSceFhkdICMhHhUXHCEkJyknIh8XDREVGRwcGyYtMy8rKCIdGhsbGh0iJiYiHx8eJCglIR0iKiolIBYRFx0hIx4WERccHh8fICIbGR4hJCMfGxUXHx4dGhoaFxIVHiQpKiYfFyMpJiIeHR0eIyIeHSEjJiMfGRUXGh0fICAmLC4nHxwaFhISHSQpLy8rJyIcFRQeJCgrKSQeFiIqLy0pIxsRGiMnKigmJCEcGCAkKCYjHxgVICMlIR4ZEhAaICQoKSUdFBcbHiAeHBIUGh4iJCckIBwUDBAUGBsaGSUsMSwoJR8ZGBoaGR0iJiQgHBocIycjHxsfJiciHRQOFBoeIBwUDhQZGxwcHR4WFxwgISEdGRQTGxoZGBgXFA8UHCImJiIbFiEmIx8bGhoeIiIdGx4hIyEdGBIVGBsdHR4kKi0lHRoYFREQGiInLC0pJCAaExEbIiYpKCMeEx0nLCsmIRkPGB4jJiUjIR4aFR0hJCMhHRYTHB8hHRwYEQ0XHiIlJiMbEhUZHB0cGRASGBwfIiQhHhoRCw8TFxkYFyUsLyomIRsUFxkZGR0iJiIeGhYbISUhHRkbIiQfGhMMEhcbHRkSDBEWGBkaGhoSFRoeHx4bFxIPFxYWFRUUEQwTGh8jIx8WFB8iIBwYFxgdIiEcGRwfIR8bFhASFhgaGxwiKSskGhgXEw8NFx8lKiomIh0YEQ8ZICQoJyMeFBkjKCgkHxcNFhwfIiEgHhwYExkeISAeGhQRGRwdGhoXEAsVGx8iIyAZEBQXGhoZFg0QFRodHyEfHBcOCg4SFhgWFSQrLCgjHxgTFhgYGB4iJCAcGBQZICQfGxcYHyAcGBEKEBQYGhYQCg8TFRYXFxYOExgbHBsYFRAMExMTExMRDwoSGB0gHxsRExwfHRkVFRccISAbFxocHx0aFA4QExYYGRkfJioiGBYVEg4KFR0iJyckIBsWDw0XHiImJiIdFRUfJCUhHBULFRoaHh0cGxkWERYbHh0bFxIPFhgaGBgWEAkTGBwfIB4XDhIVFxgWFAoOExcbHR8cGRULCQ4RFRYVFCEoKiUhHBURFRgWFh4iIh4aFxMXHiIeGRUUGx0ZFQ8IDRIVFxQOCA0QExQUFBMMERYZGRgWEg4JDxAQERAPDAcQFhodGxcNEhocGhYSEhYbIR8ZFRgaHBsYEw0OERQWFxcdJCcgFhQUEQ0JEhogJCUiHhkUDgoVHCAkJSEcFRAcICIeGhMKExcXGhkZGBYUDxQYGxoYFRANExUXFRYVDwgRFhkcHRsWDRATFRUUEQgMERUYGhwZFxMJCA0QExQTEh8lJyMeGhMQFBYVFBwjIBwZFRETHCAcFxMRFxoWEgwGCw8SFBEMBgsOEBESEQ8KDxMWFhUTEAwHDA0ODg4MCgYOExcaGBMJERcYFxMPEBUbIB4YExYYGhkWEQsMEBIUFRUbIiQeFBISEA0JDxgeIiIfGxcSDAkTGh4hIyAbFgwZHR8cFxEJEhUUFxYWFRMSDREVGBcWEw8LERMUEhQTDgcOExYZGhkTCw4RExMRDwcLEBMWGBkXFBEHCAwPEhIREBwiJCAbFxEPExUTEhoiHxsXEw8QGR0ZFRENExYTDwoECQ0PEQ4JBQkLDQ8PDgsJDRETEhIQDQoGCQoLDAsKBwUMERQYFBAGDxQVExAMDxUaHx0WERMVFxcUEAoKDhASExMYHyEbERAQDwwIDRYbHx8dGRUQCwcSGBwfIR8bFgoVGRwZFRAIEBMRExMTEhEPCw8TFRUTEAwJDhAREBISDQcMERQWFxcRCQwPERAPDAYJDhETFRcUEg4FBwsOERAPDhkfIB0ZFA4OEhQREBkfHRkVEQ0NFhoXEw8KEBIQDAcDBwoNDgsHAwYJCwwMCwgHCw4QDw4NCwgEBggJCgkHBQQKDhIUEQ0DDBISEA0KDhQZHhsVDxETFRUSDggJDA4QEBEWHB4ZDw4ODQsHChMZHBwaFxMPCgYQFhocHh4aFQsRFhkWEw4GDhEPEBAQEA4NCgwQExIRDgoIDA0PDhAQDAYKDxETFBQPCAsNDw4MCQUIDA8RExQSDwwDBwoNEA8NDBccHRsWEQwNERIQDhccGhcTDwwKExYUEQ0IDA8NCQQABAcKCwgEAQQHCAoJCAQFCQsNCwsKCQYCAwUHBwYFAwMHDA8RDgkCCg8PDQsIDRMYHBkTDA8REhMQDQcHCgwODg8TGhsWDQ0NDAoHCBEWGRkXFBENCQQPFBcaGxwZFA0NExUUEAsGDQ8NDQ0NDQwKCAoOERAODAgGCQsMDA4PCwYIDA8RERINBwkLDAsKBwMHCg0PEBIQDQoCBgkMDg0MChQZGhgTDwoLEBEODBQaFxURDQoHEBMSDgoGCAsKBgIAAgUICAUBAAIEBgcHBQEDBwkKCAgHBwQAAAMFBQQDAAAFCQwOCwYBCA0LCggHDBIXGRYRCg0PEBEOCwYGCQsMDAwRFxkTCwsLCwkGBg8TFhcVEg8LBwMNERUXGRoYEw4JEBIRDgkFCw0LCQoKCgkIBggLDg0MCQYEBwgJCgwOCgUGCgwODw8KBQcJCgkIBQIFCAoMDg8NCwgCBQgKDAsKCBEWFhQRDAgKDg8MChIXFBMPCwgFDRAPDAgEBAcHAwAAAAIFBgIAAAACBAUEAgABBQcIBgYFBAIAAAACAwIAAAADBgkLBwMABQoIBwUGCxEVFhMPCQsMDg8MCQQFBwkKCgoOFBYRCQkJCggGBAwRFBQSEA0KBgILDxMVFhcWEg0FDQ8PCwcECgsJBwcHBwYFBAYJDAsJBwQCBQYGCAoMCQQEBwoLDA0IBAYHCAcFAgIEBggKCw0LCAYCBAcJCQkIBw4TExEOCgUIDAwJCA8TERANCQYDCg0NCQYCAAQEAAAAAAACAwAAAAAAAQMAAAAAAwQFBAQDAgAAAAAAAQAAAAAABAcIBAAAAgcFBAIFCg8TExAMBwkKCw0KBwMDBgcICAgMERMOBwcICAcFAgoOEREPDgsIBQIJDRASFBQUEQwFCgwMCQUDCQkHBQQEBAQDAgQHCQkHBQIAAgMEBggKBwMCBQcJCQoFAgQFBgUDAQACBAYICQoIBgQBAwUHBwcGBQsQEA4MBwIGCgoHBgwQDgwLBwQCBgoKBwMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQIDAgEAAAAAAAAAAAAAAAAAAAQFAQAAAAMCAAAECQ0REQ4KBQYICQoIBQICBAYHBgYJDhALBQYGBwYEAgcLDg8NCwkGAwEHCw4QERITEAsGBwkKBgIDBwcFAwEBAgEAAAIEBwYFAwAAAAACBAYIBQIAAgUGBwgDAAIDBAIBAAAAAgQFBgcGBAEAAgQFBQQEAwgNDQsJBAAECAcFAwkNCwkIBQIAAwcHBAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAECAAAAAAAAAAADBwsPDgsHAwQFBwgGAwAAAgQFBAQGCw0IBAQFBQUDAQUJCwwKCQcEAgEFCQwNDg8QDgoFBAYHBAABBQUDAAAAAAAAAAACBQQCAAAAAAAAAQQGAwAAAAIDBAUAAAABAgAAAAAAAAIDBAUEAQAAAAIEAwIBAAUKCggGAgACBQUCAQYKCAYFAwAAAAQFAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACBQoMCwgEAAIDBAYDAAAAAAIDAgIDCAoFAgIDBAMCAAMGCAkHBgUDAAADBwkLDA0ODAkEAQMFAQAAAwMBAAAAAAAAAAAAAgEAAAAAAAAAAAIEAgAAAAAAAQIAAAAAAAAAAAAAAAAAAQIBAAAAAAACAQAAAAIHBwUDAAAAAwIAAAMHBQMCAAAAAAACAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAgJCAYBAAAAAgMBAAAAAAAAAAAABQcCAAABAgIAAAADBgYFBAIAAAABBQcICQoLCwcDAAACAAAAAgEAAAAAAAAAAAAAAAAAAAAAAAAAAAACAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEAwEAAAAAAAAAAAAEAgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAgYHBQMAAAAAAAAAAAAAAAAAAAAAAgQAAAAAAAAAAAAAAwQCAQAAAAAAAgUGBwcICQUCAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQEAwAAAAAAAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAIDBAUGBwQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAIBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQIDBAIAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA',VHA=192,VHR=60;let VHM=null;
/* decoded once, and softened a little (a short blur round the mountain and along the slope) so no crease is sharp
   enough to fold the rock blocks laid over it; the ridges and gullies keep their shape */
const volcHM=()=>{if(VHM)return VHM;const R=Uint8Array.from(atob(VOLHM),c=>c.charCodeAt(0)),A=new Float32Array(R.length),O=new Float32Array(R.length);
 for(let r=0;r<VHR;r++)for(let c=0;c<VHA;c++){let s=0,w=0;for(let d=-2;d<=2;d++){const k=[.12,.22,.32,.22,.12][d+2];s+=R[r*VHA+(c+d+VHA)%VHA]*k;w+=k}A[r*VHA+c]=s/w}
 for(let r=0;r<VHR;r++)for(let c=0;c<VHA;c++){let s=0,w=0;for(let d=-1;d<=1;d++){const rr=Math.max(0,Math.min(VHR-1,r+d)),k=d?.25:.5;s+=A[rr*VHA+c]*k;w+=k}O[r*VHA+c]=s/w}
 return VHM=O};
/* the slope's height (px) at plain radius d (tiles) and angle a; inside the rim, the crater wall drops to the lava; toward
   the foot it sinks a little into the ground by an uneven amount, so the ground meets it along a wandering line */
function volcH(d,a){const V=VOLC;if(!V)return 0;
 if(d<=V.rim){const rh=V.rimH(a),t=Math.max(0,(d-V.rim*.62)/(V.rim*.38));return d<V.rim*.62?V.lvH:V.lvH+(rh-V.lvH)*Math.pow(t,1.4)}
 const t=(d-V.rim)/(V.rb-V.rim);if(t>=1)return-30;const M=volcHM(),fr=t*(VHR-1),r0=Math.floor(fr),r1=Math.min(VHR-1,r0+1),fa=((a/TAU)%1+1)%1*VHA,a0=Math.floor(fa)%VHA,a1=(a0+1)%VHA,u=fr-r0,w=fa-Math.floor(fa);
 const g=(r,c)=>M[r*VHA+c],h=((g(r0,a0)*(1-w)+g(r0,a1)*w)*(1-u)+(g(r1,a0)*(1-w)+g(r1,a1)*w)*u)/200*V.H;
 return h-(5+7*vn(Math.cos(a)*4+V.o[6]+t*2.5,Math.sin(a)*4+V.o[7]))*sm(Math.min(1,Math.max(0,(t-.5)/.5)))}
/* plain radius (as volcH takes it) of a point d tiles out at angle a, through the uneven footprint */
const volcPD=(d,a)=>{const V=VOLC;return d<=V.rim?d:V.rim+(d-V.rim)/V.lobe(a)};
/* height (px) at a world point (tiles) */
const volcXY=(x,y)=>{const V=VOLC,a=Math.atan2(y-V.y,x-V.x);return volcH(volcPD(Math.hypot(x-V.x,y-V.y),a),a)};
/* after the props: nothing grows or lies on its slopes */
function volcClear(){const V=VOLC;if(!V)return;const on=(x,y,m)=>{const a=Math.atan2(y-V.y,x-V.x);return volcH(volcPD(Math.hypot(x-V.x,y-V.y),a),a)>m};
 for(const p of[...props])if(on(p.x,p.y,-3))delProp(p);
 if(typeof decor!=='undefined'&&Array.isArray(decor))decor=decor.filter(p=>!on(p.x,p.y,-1))}
/* the mesh, in the cliff faces' format and drawn with them, built the way the cliffs are: the slopes are rows of rough
   rock blocks following the mountain's curve. The seams between rows run on a slant, the joints within a row are
   staggered and lean, and each block's face is a 3x3 grid that bulges in the middle with bevelled corners, with its
   own part number (so the outlines draw round it and it takes its own shade) and sides and a top where it stands out.
   Behind the blocks a plain backing of the same rock, so no gap shows through. The crater wall is blocks too, facing
   in; the lava a flat, lit lake of crust and glowing patches */
/* the mesh, drawn with the cliff faces: the mountain covered in the cliffs' own rock blocks, at about two and a half
   times their size. Rows of blocks follow the slope up the mountain; the seams between rows run on a slant, the joints
   within a row are staggered and lean, and each block's face is a 3x3 grid that bulges in the middle with bevelled
   corners, with sides and a top where it stands out, and its own part number (its outline and its own shade), as on
   the cliffs. Behind them a plain backing of the same rock, so no gap shows; the lava a flat lit floor in the crater */
function volcMesh(){const V=VOLC;if(V&&V.gb){gl.deleteBuffer(V.gb);gl.deleteVertexArray(V.gv);V.gb=V.gv=null}if(!V||!PG.cf)return;
 const D=[],K=MI[['cliffK','cliffG','volcR'][V.pal??2]],B=MI.cliffB,LV=MI.lavaM;
 const tri=(a,b,c,want,m,pt)=>{const u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],v=[c[0]-a[0],c[1]-a[1],c[2]-a[2]];let n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];const l=Math.hypot(...n)||1;n=n.map(x=>x/l);
  if(n[0]*want[0]+n[1]*want[1]+n[2]*want[2]<0)n=n.map(x=>-x);/* soft: each corner lit mostly by the smooth slope at that point (3/4) and a little by the block's own face, so the
   light flows across the blocks; their outlines stay */
  for(const p of[a,b,c]){let q=n;if(soft&&p[3]){q=n.map((x,k)=>x*.25+p[3][k]*.75);const l2=Math.hypot(...q)||1;q=q.map(x=>x/l2)}D.push(p[0],p[1],p[2],q[0],q[1],q[2],m,pt,p.uv?p.uv[0]:-1,p.uv?p.uv[1]:-1)}},
  quad=(a,b,c,d,want,m,pt)=>{tri(a,b,c,want,m,pt);tri(a,c,d,want,m,pt)};let soft=0;
 const hs=(a,b)=>{let h=Math.imul(a|0,374761393)+Math.imul(b|0,668265263);h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967296};
 const R=(a,d)=>d<=V.rim?d:V.rim+(d-V.rim)*V.lobe(a);
 /* a point (world units) at angle a, plain radius d, pushed out from the slope by o tiles, with the slope's normal there */
 const SP=(a,d,o)=>{const r=R(a,d),x=V.x+Math.cos(a)*r,y=V.y+Math.sin(a)*r,h=volcH(d,a),e=.12,hx=(volcXY(x+e,y)-volcXY(x-e,y))*HU/(2*e*TU),hy=(volcXY(x,y+e)-volcXY(x,y-e))*HU/(2*e*TU);
  let n=[-hx,1,-hy];const l=Math.hypot(...n);n=n.map(v=>v/l);return[x*TU+n[0]*o*TU,h*HU+n[1]*o*TU,y*TU+n[2]*o*TU,n]};
 /* length along the slope (world units, on the mean profile) <-> plain radius, from d0 (top) to d1 */
 const prof=(d0,d1)=>{const n=160,P=[];let L=0,pp=null;for(let i=0;i<=n;i++){const d=d0+(d1-d0)*i/n;let h=0;for(let k=0;k<12;k++)h+=volcH(d,k/12*TAU);h/=12;const q=[d*TU,h*HU];if(pp)L+=Math.hypot(q[0]-pp[0],q[1]-pp[1]);P.push([d,L]);pp=q}
  return{L,at:s=>{s=Math.max(0,Math.min(L,s));let i=1;while(i<P.length-1&&P[i][1]<s)i++;const a=P[i-1],b=P[i];return a[0]+(b[0]-a[0])*((s-a[1])/((b[1]-a[1])||1))}}};
 let pid=0;
 /* the backing */
 {const NA=96,RS=[];for(let k=0;k<=36;k++)RS.push(V.rim*.62+(V.rb+.3-V.rim*.62)*k/36);
  for(let ri=0;ri<RS.length-1;ri++)for(let ai=0;ai<NA;ai++){const a0=ai/NA*TAU,a1=(ai+1)/NA*TAU,p=(a,d)=>SP(a,d,-.02),A=p(a0,RS[ri]),Bq=p(a1,RS[ri]),C=p(a0,RS[ri+1]),Dq=p(a1,RS[ri+1]);quad(A,Bq,Dq,C,A[3],K,120)}}
 /* rows of blocks from d0 (top) to d1: rowL world units along the slope, blocks bw tiles wide */
 const band=(d0,d1,rowL,bw,seed)=>{const pf=prof(d0,d1),nr=Math.max(2,Math.round(pf.L/rowL)),RL=pf.L/nr;
  const cut=(k,a)=>k<=0?0:k>=nr?pf.L:(k+(vn(Math.cos(a)*3.4+k*1.7+seed,Math.sin(a)*3.4+k*.9)-.5)*.5)*RL;
  for(let k=0;k<nr;k++){const dm=pf.at((k+.5)*RL),nb=Math.max(6,Math.round(TAU*(dm>V.rim?V.rim+(dm-V.rim)*1.02:dm)/bw)),off=(k%2)*.5+hs(k,seed)*.3;
   const jt=[];for(let j=0;j<=nb;j++){if(j===nb){jt.push([jt[0][0]+TAU,jt[0][1]+TAU]);break}const q=((j+off+(hs(k*31+j,seed+7)-.5)*.5)/nb)*TAU;jt.push([q,q+(hs(k+j*13,seed+3)-.5)*.3/nb*TAU])}
   for(let j=0;j<nb;j++){const pt=130+(pid++%700),r=hs(k*7+j*3,seed+11);
    const aAt=(u,v)=>{const L0=jt[j][0]+(jt[j][1]-jt[j][0])*v,R0=jt[j+1][0]+(jt[j+1][1]-jt[j+1][0])*v,g=.002;return L0+g+(R0-g-L0-g)*u};
    const pAt=(u,v,o)=>{const a=aAt(u,v),s0=cut(k,a),s1=cut(k+1,a);return SP(a,pf.at(s0+(s1-s0)*v),o)};
    if(pAt(.5,1,0)[1]<-6*HU)continue;/* none under the ground */
    /* flush: the block's edges lie on the slope (no row hangs over the next), only its middle bulges gently; its own
       (u,v) go with it so the cracks between blocks are drawn as thin dark lines */
    const bul=.07+.13*r;
    const GV=[0,.5,1].map(v=>[0,.5,1].map(u=>{const e=(u===.5?1:0)+(v===.5?1:0),p=pAt(u,v,.012+bul*(e===2?1:e===1?.42:0));p.uv=[u,v];return p}));
    const w=GV[1][1][3];
    soft=1;for(let v=0;v<2;v++)for(let u=0;u<2;u++){const A=GV[v][u],Bq=GV[v][u+1],C=GV[v+1][u+1],Dq=GV[v+1][u];if((u+v)&1)quad(A,Bq,C,Dq,w,K,pt);else quad(Bq,C,Dq,A,w,K,pt)}soft=0}}};
 band(V.rim,V.rb+.3,48,.8,0);/* the mountain */
 band(V.rim,V.rim*.62,40,.75,5);/* the crater wall, facing in */
 /* the lava */
 {const NA=48,NR=4,rl=V.rim*.62;for(let ri=0;ri<NR;ri++)for(let ai=0;ai<NA;ai++){const r0=rl*ri/NR,r1=rl*(ri+1)/NR,a0=ai/NA*TAU,a1=(ai+1)/NA*TAU,hL=V.lvH*HU+1,P=(a,r)=>[(V.x+Math.cos(a)*r)*TU,hL,(V.y+Math.sin(a)*r)*TU];
   const mx=V.x+Math.cos((a0+a1)/2)*(r0+r1)/2,my=V.y+Math.sin((a0+a1)/2)*(r0+r1)/2,crust=false,pq=crust?960:1000+Math.floor(Math.min(9,Math.max(0,(vn(mx*2.4+V.o[3],my*2.4+V.o[4])-.25)*16)));
   quad(P(a0,r0),P(a1,r0),P(a1,r1),P(a0,r1),[0,1,0],crust?B:LV,pq)}}
 const b=gl.createBuffer(),v=gl.createVertexArray();gl.bindVertexArray(v);gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(D),gl.STATIC_DRAW);
 for(const[nm,sz,of]of[['aP',3,0],['aN',3,3],['aI',4,6]]){const l=PG.cf.a[nm];if(l==null||l<0)continue;gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,sz,gl.FLOAT,false,40,of*4);gl.vertexAttribDivisor(l,0)}
 gl.bindVertexArray(null);V.gb=b;V.gv=v;V.gn=D.length/10;logEv('volcano mesh: '+V.gn/3+' triangles')}
// The composite pass reuses texture unit 6 for a ground attachment.
 // Bind both samplers before the first cliff draw in each pass.
function bindCliffTextures(){
 bindT(PG.cf,'tVN',6,TX.vn);bindT(PG.cf,'tNT',7,TX.nt);gl.uniform1i(PG.cf.u.uN,N)}
function volcDraw(){const V=VOLC;if(!V||!V.gv)return;const u=PG.cf.u.uVo;if(u)gl.uniform4f(u,V.x*TU,V.y*TU,V.H*HU,1);gl.bindVertexArray(V.gv);gl.drawArrays(gl.TRIANGLES,0,V.gn);if(u)gl.uniform4f(u,0,0,1,0);eruLavaDraw()}
/* ----