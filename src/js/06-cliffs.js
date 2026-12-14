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
function genCliffs(){PHG=null;VINES=[];PHM=null;CDG=null;CLS=[];CLB=null;CE=null;RMP=[];CTHt=null;CTB=null;if(!CLIFFS_ON)return;
 const r=mkR((WSEED^0x2c1f)|0),o=[r()*300,r()*300,r()*300,r()*300],p1=15*BSC,p2=5.5*BSC,n=2*N+1,sm2=t=>t<=0?0:t>=1?1:t*t*(3-2*t);
 /* suitability per tile, softened over the neighbours so a plateau fades out at a biome border instead of stopping on it */
 let W=new Float32Array(N*N);for(let k=0;k<N*N;k++){const t=T[k]===TALL?15:T[k];W[k]=(CBIO[t]||0)*sm2((SDT[k]-3)/4)*sm2((Math.hypot(k%N+.5-START[0],((k/N)|0)+.5-START[1])-9)/6)}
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
 RMP=[];for(const[key,L]of grp){const want=1+Math.floor((per.get(key)||0)/45);L.sort((p,q)=>q.rsc-p.rsc);
  for(const c of L){if(RMP.filter(R=>R.key===key).length>=want||c.rsc<12&&RMP.some(R=>R.key===key)||c.rsc<-50)break;if(RMP.some(R=>Math.hypot(R.x-c.x,R.y-c.y)<(R.lv===c.lv?14:5)))continue;RMP.push({key,x:c.x,y:c.y,nx:c.nx,ny:c.ny,lv:c.lv,sc:c.rsc,per:per.get(key)})}
  /* every patch gets its way up, even if that means two ramps closer together */
  if(!RMP.some(R=>R.key===key)&&L[0].rsc>-50){const c=L[0];RMP.push({key,x:c.x,y:c.y,nx:c.nx,ny:c.ny,lv:c.lv})}}
 /* a ramp: a bank of earth and fallen rock piled out in front of the cliff (from RA1 tiles out, its sides sloping
    away), climbing on through a short shallow notch RA0 tiles into the level, where rock walls stand either side (built
    with the faces) and the ground behind them changes height under a strip of top ground. RAMP: how much the ramp
    takes over at a point, its floor height there (fraction of the level), whether the point is right against a notch
    wall, and how much the notch alone takes over (for which cliff pieces it removes) */
 const RA1=2.4,RA0=-1.6,RW2=1.25,RAMP=(q,x,y)=>{let w=0,f=0,sd=0,wn=0,nr=0,fn=0;const RL=RMPB.get((Math.floor(y/8))*4096+Math.floor(x/8));if(RL)for(const R of RL){if(R.lv!==q)continue;const ex=x-R.x,ey=y-R.y;if(Math.abs(ex)>5||Math.abs(ey)>5)continue;const a=ex*R.nx+ey*R.ny,b=Math.abs(-ex*R.ny+ey*R.nx);
  if(a>RA1+.8||a<RA0-1.6)continue;const fl=sm2((RA1-a)/(RA1-RA0));
  const win=b<RW2?1:b<RW2+.45?1-sm2((b-RW2)/.45):0,wout=(b<RW2?1:b<RW2+1.1?1-sm2((b-RW2)/1.1):0)*(a>RA1?1-sm2((a-RA1)/.6):1);
  const ww=a<0?win:wout;if(a<0&&a>RA0&&b>RW2-.32&&b<RW2+.1)sd=1;if(a<.6&&win>wn)wn=win;if(b<RW2+.7&&a<RA1&&a>.1){nr=1;fn=fl}
  if(ww>w){w=ww;f=fl}}const o=RAMPO;o[0]=w;o[1]=f;o[2]=sd;o[3]=wn;o[4]=nr;o[5]=fn;return o},RAMPO=[0,0,0,0,0,0],RAMP0=[0,0,0,0,0,0];
 /* ramps by 8-tile bucket (each listed in every bucket within 5 tiles of it), so RAMP looks only at the ones nearby */
 const RMPB=new Map();for(const R of RMP)for(let bj=Math.floor((R.y-5)/8);bj<=Math.floor((R.y+5)/8);bj++)for(let bi=Math.floor((R.x-5)/8);bi<=Math.floor((R.x+5)/8);bi++){const k=bj*4096+bi;let L=RMPB.get(k);if(!L)RMPB.set(k,L=[]);L.push(R)}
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
   if(!walk(fx,fy)||Math.abs(cliffH(fx,fy)-h0)>4)continue;if(edgeTop(tx,ty)==null&&!(walk(tx,ty)&&Math.abs(cliffH(tx,ty)-h1)<4))continue;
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
function r3Cliffs(){if(TX.ch){gl.deleteTexture(TX.ch);TX.ch=null}if(PHG){const n=2*N+1;let F=PHG;if(PHG.sc){F=new Float32Array(PHG.length);for(let k=0;k<F.length;k++)F[k]=PHG[k]*PHG.sc}TX.ch=mkTex(n,n,gl.R16F,gl.RED,gl.FLOAT,F,1)}
 if(CFM){for(const g of CFM.cache.values())cfFree(g);CFM=null}
 if(!CLS.length||!PG.cf)return;let V=[],C=[];let pid=0;const hs=(a,b)=>{let h=Math.imul(a|0,374761393)+Math.imul(b|0,668265263);h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967296};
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
   const nb=Math.max(1,Math.round(L/.32+(hs(qx+r*11,qy+r)-.5)*.8)),sp=[[0,0]];for(let b=1;b<nb;b++){const u=(b+(hs(qx-r+b*5,qy+r*5)-.5)*.5)/nb,w=(b+(hs(qx+r*3,qy-r*7+b*3)-.5)*.5)/nb;sp.push([u,w])}sp.push([1,1]);FD[r]={sp,bd:[]};
   for(let b=0;b+1<sp.length;b++){const k=hs(qx+r*31+b*7,qy+b*13),pt=100+(pid++%800),dB=.07+.17*k+(r===0?.05:0),dT=Math.max(.04,dB+(hs(qx+b,qy+r*3)-.6)*.09);FD[r].bd[b]=[dB,dT];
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
function cfFree(g){for(const b of[g.b,g.cb])if(b)gl.deleteBuffer(b);for(const v of[g.v,g.cv])if(v)gl.deleteVertexArray(v)}
function cfGet(c){const C=CFM.cache;let g=C.get(c.bi);if(g){C.delete(c.bi);C.set(c.bi,g);return g}g=CFM.build(c.bi);C.set(c.bi,g);
 while(C.size>CF_KEEP){const[k,o]=C.entries().next().value;cfFree(o);C.delete(k)}return g}
function genMap(){NEAR=null;T=new Uint8Array(N*N);BLK=new Uint8Array(N*N);const o=[...Array(10)].map(()=>R()*200),jt=()=>(R()-.5)*.05;
 ISL=[{x:.43+jt(),y:.5+jt(),r:.27,th:0},{x:.84+jt(),y:.18+jt(),r:.135,th:1},{x:.83+jt(),y:.83+jt(),r:.11,th:2},{x:.17+jt(),y:.17+jt(),r:.1,th:3}];
 /* not the same map every time: from the seed (its own stream, so the rest of the island is unchanged) the frozen and
    volcanic isles may trade corners (both lie on the far side from the main island, with room for either), then the
    whole layout is turned and/or mirrored: 16 layouts, any outer isle in any corner, the spacing always the same */
 {const lr=mkR((WSEED^0x7a11)|0);if(lr()<.5){const a=ISL[1],b=ISL[2],ax=a.x-.84,ay=a.y-.18,bx=b.x-.83,by=b.y-.83;a.x=.83+ax;a.y=.83+ay;b.x=.84+bx;b.y=.18+by}
  const s=Math.floor(lr()*8);for(const q of ISL){if(s&1)q.x=1-q.x;if(s&2)q.y=1-q.y;if(s&4){const t=q.x;q.x=q.y;q.y=t}}}
 addIslets();
 /* coastlines stretched with the world (WSC), so a big island has the same shape of shore as the original, only larger;
    biome noise stretched by BSC, so each region is bigger, and there are more of them */
 const c1=13*WSC,c2=4.5*WSC,b1=24*BSC,b2=28*BSC,b3=20*BSC,b4=5*BSC;
 /* only islands near enough to make land count at a tile (nz is at most 1, so land needs dd < 1.29): each 32-tile cell
    lists those, in order; a tile with none is open sea whichever island is "nearest", as before */
 const IC=32,ICW=Math.ceil(N/IC),ICL=[...Array(ICW*ICW)].map(()=>[]);ISL.forEach((s,q)=>{const R=s.r*N*1.28*1.3+1;
  for(let cj=Math.max(0,Math.floor((s.y*N-R)/IC));cj<=Math.min(ICW-1,Math.floor((s.y*N+R)/IC));cj++)for(let ci=Math.max(0,Math.floor((s.x*N-R)/IC));ci<=Math.min(ICW-1,Math.floor((s.x*N+R)/IC));ci++)ICL[cj*ICW+ci].push(q)});
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){const nz=vn(i/c1+o[0],j/c1+o[1])*.6+vn(i/c2+o[2],j/c2)*.4;let h=-9,I=0,dm=0;
  for(const q of ICL[Math.floor(j/IC)*ICW+Math.floor(i/IC)]){const s=ISL[q],dd=Math.hypot(i+.5-s.x*N,j+.5-s.y*N)/(s.r*N*1.28),hh=nz+.5-dd*.98;if(hh>h){h=hh;I=q;dm=dd}}
  const k=j*N+i;let t=0;
  if(h>=.24&&i>1&&j>1&&i<N-2&&j<N-2){const th=ISL[I].th,co=h<.31,m=vn(i/b1+o[3],j/b1+o[4]),c=vn(i/b2+o[5],j/b2+o[6]),w=vn(i/b3+o[7],j/b3+o[8]),lk=vn(i/b4+o[9],j/b4+9)>.83&&dm>.15&&dm<.6;
   if(th===0){if(co)t=1;else if(lk)t=0;else if(c>.63&&h>.42){t=7}else if(m>.63)t=h<.62?4:3;else if(m>.5)t=3;else if(m<.34)t=6;else t=w>.56?5:2}
   else if(th===1){if(co)t=9;else if(lk||m>.7)t=11;else if(c>.58&&h>.42){t=9}else t=w>.45?10:9}
   else if(th===2){if(co)t=1;else t=c>.58&&dm>.35?7:8}
   else{if(co)t=1;else if(lk)t=0;else t=m>.45?3:2}}
  T[k]=t}
 for(let j=1;j<N-1;j++)for(let i=1;i<N-1;i++){const k=j*N+i;if(!T[k]&&T[k-1]&&T[k+1]&&T[k-N]&&T[k+N])T[k]=T[k-1]}
 /* tall grass: meadows in the plains, from noise of their own (built from the offsets above, drawing no new random
    numbers, so every world, saved ones included, keeps its trees, rocks and start) */
 {const b5=13*BSC;for(let j=0;j<N;j++)for(let i=0;i<N;i++){const k=j*N+i;if(T[k]!==2)continue;
  const g=vn(i/b5+o[1]*1.37+71,j/b5+o[8]*1.21+33)*.75+vn(i/(b5*.35)+o[3]*.9+5,j/(b5*.35)+o[5]*.7+11)*.25;if(g>.57)T[k]=TALL}}

 OCN=new Uint8Array(N*N);{const st=[0];OCN[0]=1;while(st.length){const k=st.pop(),i=k%N,j=(k/N)|0;for(const[u,v]of[[1,0],[-1,0],[0,1],[0,-1]]){const a=i+u,b=j+v;if(a<0||b<0||a>=N||b>=N)continue;const kk=b*N+a;if(!OCN[kk]&&!T[kk]){OCN[kk]=1;st.push(kk)}}}}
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
/* ----