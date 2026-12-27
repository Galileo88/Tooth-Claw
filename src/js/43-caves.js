/* ---------- caves ----------
   One, for now: under the main island. You go in at its mouth, a rocky mound (cvm); inside it's a place of its own, kept in a corner
   of the sea nothing else reaches (tiles CVT in T: 12), so saves, co-op and the animals' code work there as anywhere else. Whoever is
   outside sees sea there and can't sail or land on it. Whoever is inside sees only the cave: caveView swaps the ground's textures over.
   It's made from the world's seed and isn't saved, only what you've changed in it (sv.cave). A world from before caves gets one too.
   Rooms: the way in, a painted hall with a side chamber, the bear's den, and the crystals past it. */
const CVT=12,CVS=38;let CV=null;
const inCv=o=>!!CV&&!!o&&o.x>=CV.x0&&o.y>=CV.y0&&o.x<CV.x0+CVS&&o.y<CV.y0+CVS;
/* how far inside the walls a spot is, in tiles (less than 0: in the rock) */
function cvSd(x,y){if(!CV)return-9;const n=CV.gn,u=Math.max(0,Math.min(n-1.001,(x-CV.x0)*2)),v=Math.max(0,Math.min(n-1.001,(y-CV.y0)*2)),i=Math.floor(u),j=Math.floor(v),a=u-i,b=v-j,G=CV.G,k=j*n+i;
 return(G[k]*(1-a)+G[k+1]*a)*(1-b)+(G[k+n]*(1-a)+G[k+n+1]*a)*b}
const cvWalk=(x,y)=>cvSd(x,y)>.3;
/* the rooms, on a CVS square: [x,y,radius]; links: pairs, joined by a passage with a bend in it */
function cvRooms(r){const M=5.2;for(let t=0;t<400;t++){const A=[[0,0,2.7],0,0,0,0],rad=[2.7,4.5,4.6,2.9,2.1],from=[-1,0,1,2,1];let a=r()*TAU,ok=true;
  for(let i=1;i<5&&ok;i++){const f=A[from[i]],d=f[2]+rad[i]+2.6+r()*1.8,w=i===4?a+(r()<.5?-1:1)*(1.5+r()*.6):(a+=(r()-.5)*1.7);A[i]=[f[0]+Math.cos(w)*d,f[1]+Math.sin(w)*d,rad[i]];
   for(let j=0;j<i;j++)if(Math.hypot(A[i][0]-A[j][0],A[i][1]-A[j][1])<rad[i]+rad[j]+2.4)ok=false}
  if(!ok)continue;const X=A.map(q=>q[0]),Y=A.map(q=>q[1]),x0=Math.min(...X.map((x,i)=>x-rad[i])),x1=Math.max(...X.map((x,i)=>x+rad[i])),y0=Math.min(...Y.map((y,i)=>y-rad[i])),y1=Math.max(...Y.map((y,i)=>y+rad[i]));
  if(x1-x0>CVS-M||y1-y0>CVS-M)continue;const ox=(CVS-x0-x1)/2,oy=(CVS-y0-y1)/2;return A.map(q=>[q[0]+ox,q[1]+oy,q[2]])}return null}
const CVA=Math.atan2(.5,.86);/* the way its mouth faces: towards the usual view, like the story stones */
/* where its mouth stands: open, level ground on the main island, a walk from where you start, with nothing on it */
function cvSpot(r,busy){for(let k=0;k<70000;k++){const a=r()*TAU,far=k>=24000,d=far?Math.sqrt(r())*ISL[0].r*N:20+r()*(k<8000?40:k<16000?75:140),near0=k<16000?2.6:2.15,x=(far?ISL[0].x*N:START[0])+Math.cos(a)*d,y=(far?ISL[0].y*N:START[1])+Math.sin(a)*d,h=cliffH(x,y);if(![2,3,5,6,7,15].includes(tile(Math.floor(x),Math.floor(y)))||islOf(x,y)!==0)continue;
  let ok=true;for(let v=-3.2;v<=3.2&&ok;v+=.8)for(let u=-3.2;u<=3.2;u+=.8)if(Math.hypot(u,v)<=3.3&&(!walk(x+u,y+v)||Math.abs(cliffH(x+u,y+v)-h)>1||rampZone(x+u,y+v))){ok=false;break}
  if(!ok||LMS.some(l=>Math.hypot(l.x-x,l.y-y)<13)||busy.some(p=>Math.hypot(p.x-x,p.y-y)<6))continue;
  for(let j=Math.floor(y)-7;j<=Math.floor(y)+7&&ok;j++)for(let i=Math.floor(x)-7;i<=Math.floor(x)+7;i++)if((pg[j*N+i]||[]).some(p=>{const q=Math.hypot(p.x-x,p.y-y);return q<(solidR(p)||p.k==='bush'?near0:p.k==='tablet'?4:0)||Math.hypot(p.x-x-Math.cos(CVA)*2.4,p.y-y-Math.sin(CVA)*2.4)<.9||p.k!=='stick'&&p.k!=='stones'&&(()=>{const u=(p.x-x)*Math.cos(CVA)+(p.y-y)*Math.sin(CVA),w=Math.abs(-(p.x-x)*Math.sin(CVA)+(p.y-y)*Math.cos(CVA));const tall=solidR(p)>0&&p.k!=='rock';/* (nothing tall between it and the view) */return u>0&&u<(tall&&k<16000?7:5)&&w<(tall?k<8000?3.6:k<16000?2.6:1.6:1)})()})){ok=false;break}
  if(ok)return[x,y]}return null}
function caveGen(sv){CV=null;if(/nocave/.test(location.hash)||['s1','m1','l1'].includes(WSIZE))return;const r=mkR((WSEED^0x0ca7e5)|0),rooms=cvRooms(r);if(!rooms)return;
 /* somewhere along the edge of the map with nothing but sea in it and round it */
 const sea=(x,y,m)=>{for(let j=Math.max(0,y-m);j<Math.min(N,y+CVS+m);j++)for(let i=Math.max(0,x-m);i<Math.min(N,x+CVS+m);i++)if(T[j*N+i])return false;return true},e=N-CVS-2;let C=[];
 for(const m of[14,9,5]){for(let q=2;q<=e&&!C.length;q+=6)for(const[x,y]of[[2,q],[e,q],[q,2],[q,e]])if(sea(x,y,m))C.push([x,y]);if(C.length)break}
 if(!C.length)return;const[x0,y0]=C[Math.floor(r()*C.length)],s0=sv?.cave,at=s0?.m||cvSpot(mkR((WSEED^0x3d5c1)|0),sv?.props?.add||[])/* (its own numbers: the rest is the same wherever it is) */;if(!at)return;
 const n=CVS*2+1,G=new Float32Array(n*n),L=[[0,1],[1,2],[2,3],[1,4]].map(([a,b])=>{const A=rooms[a],B=rooms[b],dx=B[0]-A[0],dy=B[1]-A[1],q=(r()-.5)*.34;return[A,[(A[0]+B[0])/2-dy*q,(A[1]+B[1])/2+dx*q],B]}),sx=r()*90,sy=r()*90;
 const cap=(x,y,a,b)=>{const dx=b[0]-a[0],dy=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(y-a[1])*dy)/(dx*dx+dy*dy)));return Math.hypot(x-a[0]-dx*t,y-a[1]-dy*t)};
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){const x=i/2,y=j/2;let b=-9;for(const q of rooms)b=Math.max(b,q[2]-Math.hypot(x-q[0],y-q[1]));for(const[a,k,c]of L)b=Math.max(b,1.55-cap(x,y,a,k),1.55-cap(x,y,k,c));
  G[j*n+i]=b+(vn(x*.5+sx,y*.5+sy)-.5)*1.5+(vn(x*1.4+sy,y*1.4+sx)-.5)*.45}
 CV={x0,y0,G,gn:n,rooms:rooms.map(q=>[q[0]+x0,q[1]+y0,q[2]]),m:at,on:false,walls:[],pics:[],lit:[],bt:s0?.bt??-99,seen:s0?.seen|0,ct:s0?.ct||{}};
 for(let j=0;j<CVS;j++)for(let i=0;i<CVS;i++){const k=(y0+j)*N+x0+i,q=cvSd(x0+i+.5,y0+j+.5);T[k]=CVT;BLK[k]=q>.3?0:1;MIX[k]=0;NEAR[k]=0;SDT[k]=9;if(LAND)LAND[k]=60000}
 cvWalls(r);
 /* what stands in it */
 const R0=CV.rooms,put=p=>{p.cv=1;p.v??=0;p.ph=0;p.sh=0;p.rg=0;p._n='cv'+(CV.np=(CV.np|0)+1);addProp(p);return p},wallAt=(q,a,d=1)=>{let x=q[0],y=q[1];for(let i=0;i<90;i++){const u=x+Math.cos(a)*.1,v=y+Math.sin(a)*.1;if(cvSd(u,v)<d)break;x=u;y=v}return[x,y]};
 {const a=Math.atan2(R0[0][1]-R0[1][1],R0[0][0]-R0[1][0]),q=wallAt(R0[0],a,.55);CV.exit={x:q[0],y:q[1],a};CV.inn=[q[0]-Math.cos(a)*1.5,q[1]-Math.sin(a)*1.5];CV.lit.push([q[0],q[1]])}
 CV.den=[R0[2][0],R0[2][1]];CV.cr=[];const got=[];
 for(let i=0,t=0;i<4&&t<200;t++){const q=wallAt(R0[3],r()*TAU,.85);if(got.some(g=>Math.hypot(g[0]-q[0],g[1]-q[1])<1.5)||cap(q[0],q[1],R0[2],R0[3])<1.4)continue;got.push(q);const am=CV.ct[i]?.[0]??3;CV.cr.push(put({k:'rock',rs:'cryst',x:q[0],y:q[1],v:i,amt:am}));i++}
 for(let i=0,t=0;i<13&&t<300;t++){const q=R0[[0,1,1,2,2,4][Math.floor(r()*6)]],p=wallAt(q,r()*TAU,.6+r()*.9);if(got.some(g=>Math.hypot(g[0]-p[0],g[1]-p[1])<2)||Math.hypot(p[0]-CV.exit.x,p[1]-CV.exit.y)<2.6||R0.some(o=>cap(p[0],p[1],q,o)<1.3&&o!==q))continue;got.push(p);put({k:'cvs',x:p[0],y:p[1],v:Math.floor(r()*5),sz:.75+r()*.5});i++}
 for(let i=0;i<7;i++){const a=r()*TAU,d=1.6+r()*2;put({k:'cvb',x:CV.den[0]+Math.cos(a)*d,y:CV.den[1]+Math.sin(a)*d,v:Math.floor(r()*3),ang:r()*TAU})}
 put({k:'cvm',x:at[0],y:at[1],ang:CVA});for(const d of decor)if(Math.abs(d.x-at[0])<3&&Math.abs(d.y-at[1])<3&&Math.hypot(d.x-at[0],d.y-at[1])<2.7){d.cutT=0;d.cutR=1e12}
 if(R3.ok&&TX.tt)caveTex(false)}
/* the walls: lumps of rock along the edge of the floor, and a taller, rougher row behind. nx,ny: towards the floor */
function cvWalls(r){const W=CV.walls,add=(x,y,nx,ny,bk)=>W.push({x,y,nx,ny,v:Math.floor(r()*6),s:(bk?1.12:.92)+r()*.22,a:r()*TAU,k:0,bk}),grad=(x,y)=>{const u=cvSd(x+.3,y)-cvSd(x-.3,y),v=cvSd(x,y+.3)-cvSd(x,y-.3),l=Math.hypot(u,v)||1;return[u/l,v/l]};
 for(const[lv,sp,bk]of[[-.35,.72,0],[-1.25,1.05,1]]){const P=[];for(let y=CV.y0+.6;y<CV.y0+CVS-.6;y+=.2)for(let x=CV.x0+.6;x<CV.x0+CVS-.6;x+=.2){if(Math.abs(cvSd(x,y)-lv)>.16||P.some(p=>Math.abs(p[0]-x)<sp&&Math.abs(p[1]-y)<sp&&Math.hypot(p[0]-x,p[1]-y)<sp))continue;P.push([x,y]);const[nx,ny]=grad(x,y);add(x,y,nx,ny,bk)}}
 /* paintings, on walls you see from the usual view: in the hall and the chamber beside it */
 const c=[Math.cos(CVA),Math.sin(CVA)];for(const[ri,n]of[[1,3],[4,1]]){const q=CV.rooms[ri],L=W.filter(w=>!w.bk&&Math.hypot(w.x-q[0],w.y-q[1])<q[2]+1.1&&w.nx*c[0]+w.ny*c[1]>.55).sort((a,b)=>(b.nx*c[0]+b.ny*c[1])-(a.nx*c[0]+a.ny*c[1]));let k=0;
  for(const w of L){if(k>=n||CV.pics.some(p=>Math.hypot(p.x-w.x,p.y-w.y)<3.1))continue;k++;CV.pics.push({x:w.x+w.nx*.62,y:w.y+w.ny*.62,nx:w.nx,ny:w.ny,ti:[8,2,6,4][CV.pics.length%4],k:0})}}
 /* the rock in front of them (pc) shows only as the low edge, when you see them from behind */
 for(const w of W)w.pc=!w.bk&&CV.pics.some(p=>{const u=(w.x-p.x)*p.nx+(w.y-p.y)*p.ny,v=Math.abs(-(w.x-p.x)*p.ny+(w.y-p.y)*p.nx);return u>-.55&&v<1.2})}
/* where you are as the map sees it: in the cave, you're at its mouth */
const mapAt=()=>inCv(P)?{x:CV.m[0],y:CV.m[1]}:P;
/* ---- seeing it ---- */
/* the ground's textures over the cave's corner: its floor (whoever's inside) or the open sea. 77: solid rock, not drawn */
function caveTex(on){const n=CVS*CVS,t=new Uint8Array(n*4),s=new Float32Array(n*2);for(let j=0;j<CVS;j++)for(let i=0;i<CVS;i++){const k=j*CVS+i,q=cvSd(CV.x0+i+.5,CV.y0+j+.5);t.set(on?[7,0,0,q<-.75?77:0]:[0,0,0,255],k*4);s[k*2]=on?9:-9;s[k*2+1]=8.5}
 gl.activeTexture(gl.TEXTURE0);gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);gl.bindTexture(gl.TEXTURE_2D,TX.tt);gl.texSubImage2D(gl.TEXTURE_2D,0,CV.x0,CV.y0,CVS,CVS,gl.RGBA,gl.UNSIGNED_BYTE,t);gl.bindTexture(gl.TEXTURE_2D,TX.sd);gl.texSubImage2D(gl.TEXTURE_2D,0,CV.x0,CV.y0,CVS,CVS,gl.RG,gl.FLOAT,s);
 if(GRN)for(const[id,g]of[...GRN.cache]){const c=GRN.ch[id];if(c&&cvChunk(c)){gl.deleteBuffer(g.b);gl.deleteVertexArray(g.v);GRN.cache.delete(id)}}}
const cvChunk=c=>c.x1>CV.x0&&c.x0<CV.x0+CVS&&c.y1>CV.y0&&c.y0<CV.y0+CVS;
/* at the start of each frame: is it the cave you see? */
function caveView(){const on=state!=='title'&&inCv(P);if(CV&&CV.on!==on&&TX.tt){CV.on=on;caveTex(on);camInit=false;for(const w of CV.walls)w.k=-1}return on}
/* the walls, seen from above and a bit to the front: whatever stands between you and the view, or has its back to it, sinks to a low
   edge, so it never hides you or the floor. dt: it eases as you walk and turn */
function caveDraw(inV,dt){if(!CV||!CV.on||!MD.cvw)return;const b=R3.b,l=Math.hypot(b[0],b[2])||1,cx=b[0]/l,cy=b[2]/l,low=(w,nx,ny)=>{const t=(w.x-P.x)*cx+(w.y-P.y)*cy,f=nx*cx+ny*cy,g=Math.max(sm(Math.max(0,Math.min(1,(t+.2)/1.1))),sm(Math.max(0,Math.min(1,(.12-f)/.42))));w.k=w.k<0?g:w.k+(g-w.k)*Math.min(1,dt*7);return w.k};
 for(const w of CV.walls){const k=low(w,w.nx,w.ny);if(!inV(w.x,w.y,110)||w.bk&&k>.6||w.pc&&k<.6)continue;const W=wpt(w.x,w.y,0);W[1]-=(w.pc?1+(1-k)*.9:k)*40*w.s;SCL=w.s;pushM(MD.cvw[w.v],0,-1,0,W,w.a);SCL=1}
 if(MD.cvp)for(const p of CV.pics){const k=low(p,p.nx,p.ny);if(!inV(p.x,p.y,90)||k>.9)continue;const W=wpt(p.x,p.y,0);W[1]-=k*36;pushM(MD.cvp[p.ti],0,-1,0,W,Math.atan2(p.ny,p.nx)-PI/2)}
 if(MD.cvx){const e=CV.exit;e.k??=-1;const k=low(e,-Math.cos(e.a),-Math.sin(e.a)),W=wpt(e.x,e.y,0);W[1]-=k*20;pushM(MD.cvx,0,-1,0,W,e.a+PI)}
 if(R()<dt*1.2){const q=CV.rooms[Math.floor(R()*5)],a=R()*TAU,d=R()*q[2]*.8;parts.push({x:q[0]+Math.cos(a)*d,y:q[1]+Math.sin(a)*d,z:52,vx:0,vy:0,vz:0,g:120,l:.93,col:'#9fc4d8',s:1})}/* a drip from the roof */}
/* light: daylight at the way out, the crystals' own faint glow */
function caveLights(L){if(!CV||!CV.on)return;{const e=CV.exit,[X,Y]=prj(e.x,e.y,0),d=1-dark();L.push({x:X,y:Y-12,r:34+62*d,w:0})}for(const p of CV.cr)if(p.amt>0){const[X,Y]=prj(p.x,p.y,0);L.push({x:X,y:Y-7,r:20+p.amt*7+2*Math.sin(now*1.7+p.v),w:0})}}
/* ---- going in and out ---- */
function caveTarget(){if(!CV||P.swim||P.riding||P.mnt||P.climb||P.fall)return null;if(inCv(P))return Math.hypot(P.x-CV.exit.x,P.y-CV.exit.y)<1.35?{k:'cave',p:CV.exit,label:'Go outside'}:null;
 const f=[CV.m[0]+Math.cos(CVA)*1.9,CV.m[1]+Math.sin(CVA)*1.9];return Math.hypot(P.x-f[0],P.y-f[1])<1.25?{k:'cave',p:{x:CV.m[0]+Math.cos(CVA)*.9,y:CV.m[1]+Math.sin(CVA)*.9},label:'Go into the cave'}:null}
function caveGo(){if(!CV||P.cvT>0)return;P.cvT=.95;P.cvD=0;P.cd=.4;P.iv=Math.max(P.iv||0,1.6);setRun(false);fadeTo(1,.4)}
/* the screen goes dark, you're moved, and it comes back. Your pets wait at the mouth */
function caveStep(dt){if(!(P.cvT>0))return false;P.cvT-=dt;P.mv=false;P.it+=dt;actQ=useQ=jumpQ=false;if(P.cvT<=.5&&!P.cvD){P.cvD=1;caveMove(!inCv(P));fadeTo(0,.5)}if(P.cvT<=0)P.cvT=0;return true}
function caveMove(on){if(on){for(const d of dinos)if(d.tame&&live(d)&&d.mode==='follow'&&(d.own===NPID&&d.k!=='quetz'||!d.own&&near2(d,P)<9)){P.cvP=d.tid;petAsk(d,{md:'wait'})}[P.x,P.y]=CV.inn;P.ang=CV.exit.a+PI;
   if(!CV.seen){CV.seen=1;toast(heldTorchNear(P.x,P.y,1)?'It goes deep. Something is asleep in here':'Too dark to see far. Bring a torch')}else if(!heldTorchNear(P.x,P.y,1)&&!(P.inv.lamp>0))toast('Too dark to see far. Bring a torch')}
 else{P.x=CV.m[0]+Math.cos(CVA)*2.3;P.y=CV.m[1]+Math.sin(CVA)*2.3;P.ang=CVA;const d=P.cvP&&dinos.find(o=>o.tid===P.cvP&&live(o));if(d&&d.mode==='wait')petAsk(d,{md:'follow'});P.cvP=0}
 P.fx=Math.cos(P.ang);P.fy=Math.sin(P.ang);P.kbt=0;camInit=false}
/* ---- its crystals ---- */
const CV_BACK=3;/* days till a broken cluster has grown again */
function caveMine(p,m){const n=Math.min(p.amt,m);p.amt-=n;give('crystal',n);burst(p.x,p.y,'#8ff0ea',8,8);if(p.amt<=0)puff(p.x,p.y,'dust')}
/* a noise in the cave stirs what sleeps there */
function caveNoise(x,y,k){const d=dinos.find(o=>o.k==='bear'&&live(o));if(d&&d.st==='sleep'&&Math.hypot(d.x-x,d.y-y)<16)d.stir=(d.stir||0)+k}
/* ---- the cave bear ----
   It sleeps in the middle, between you and the crystals. Walk by and it lets you; run, stand close or break rock and it stirs, and once it's
   had enough it gets up. A torch doesn't frighten it. It won't follow you out, and sleeps again when you've gone */
const BEAR_BACK=4;/* days till another moves in */
function caveTick(dt){if(!CV||netMirr())return;const Q=PL.filter(p=>p.alive&&inCv(p));if(!Q.length)return;const gd=gameDays();
 CV.cr.forEach((p,i)=>{const w=CV.ct[i];/* mined, by you or a friend: the bear hears it */if(p.amt<(w?.[0]??3)){CV.ct[i]=[p.amt,gd];caveNoise(p.x,p.y,.27)}else if(p.amt<3&&gd-(w?.[1]??-9)>CV_BACK){p.amt=3;delete CV.ct[i];netDirty(p)}});
 if(gd-CV.bt<BEAR_BACK||dinos.some(d=>d.k==='bear'&&!d.dead))return;const d=svDino({k:'bear',x:CV.den[0],y:CV.den[1],a:CV.exit.a+PI*.75,hp:SP.bear.hp,g:++gid,hun:0});d.st='sleep';d.stir=0;d.zz=1;d.bsz=1;dinos.push(d)}
function bearTick(d,dt){const s=d.sp;for(const k of['cd','hurt','bite','rec','wind','dz'])if(d[k]>0)d[k]-=dt;d.it=(d.it||0)+dt;
 if(d.dying){if(!d.gone1&&CV){d.gone1=1;CV.bt=gameDays()}d.dying+=dt;if(d.dying>1.6){d.dead=true;anyDead=true}return}
 let t=null,q=1e9;if(CV)for(const p of PL)if(p.alive&&inCv(p)){const w=near2(p,d);if(w<q){q=w;t=p}}
 const go=(x,y,v,run)=>{const[u,w]=routeTo(d,x,y),x0=d.x,y0=d.y;turn(d,Math.atan2(w,u),dt,run?5:3);move(d,u*v*dt,w*v*dt);const l=Math.hypot(d.x-x0,d.y-y0);d.mv=l>v*dt*.2;d.run=run;d.wp=(d.wp||0)+l/(run?s.rcyc*s.spd:s.cyc*2)};d.mv=false;
 if(d.st==='sleep'){d.zz=Math.min(1,(d.zz||0)+dt*.8);if(!t||WPEACE())d.stir=0;else{const mv=t.mv,run=mv&&t.run;if(q<9&&run)d.stir+=dt*.6*(1.2-q/9);else if(q<2.4&&mv)d.stir+=dt*.3;else if(q<1.5)d.stir+=dt*.12;else d.stir=Math.max(0,d.stir-dt*.07)}
  if((d.zt=(d.zt||0)-dt)<=0){d.zt=2.1;if(d.stir<.55)ftext(d.x,d.y,d.stir<.25?'z':'Z?','#cfd8ea',26)}
  if(d.stir>.6&&!d.grum){d.grum=1;vox(d,'C',22)}if(d.stir<.3)d.grum=0;if(d.stir>=1||d.hurt>0){d.st='up';d.upT=1.05;vox(d,'R',30);shake=Math.max(shake,.15)}return}
 d.zz=Math.max(0,(d.zz||0)-dt*1.5);
 if(d.st==='up'){d.upT-=dt;if(t)turn(d,Math.atan2(t.y-d.y,t.x-d.x),dt,4);d.call=Math.max(0,d.upT);if(d.upT<=0){d.call=0;d.st='chase'}return}
 if(!t||WPEACE()){const h=CV?CV.den:[d.x,d.y],l=Math.hypot(h[0]-d.x,h[1]-d.y);d.st='home';d.bt=0;if(l>.4)go(h[0],h[1],s.wsp*1.6,false);else{d.st='sleep';d.stir=0;d.hp=Math.min(s.hp,d.hp+s.hp*.5)}return}
 d.st='chase';if(d.dz>0)return;const a=Math.atan2(t.y-d.y,t.x-d.x),rch=s.reach+d.r+(t.r||.22);
 if(d.wt){turn(d,a,dt,3);if(d.wind<=0){d.wt=0;d.bite=.35;d.cd=s.cool;if(q<rch+.35&&Math.abs(angD(a,d.ang))<1.1)withP(t,()=>hitPlayer(d))}return}
 if(q<rch&&d.cd<=0&&Math.abs(angD(a,d.ang))<.9){d.wt=1;d.wind=s.wind;return}
 if(q>rch*.8)go(t.x,t.y,s.spd,true);else turn(d,a,dt,4)}
/* Test World, Caves: to its mouth, with a torch lit and a pick to hand */
function caveTest(){if(!CV)return;if(P.mnt||P.fly||P.riding)return toast('Get off first');P.x=CV.m[0]+Math.cos(CVA)*3;P.y=CV.m[1]+Math.sin(CVA)*3;P.ang=CVA+PI;P.fx=Math.cos(P.ang);P.fy=Math.sin(P.ang);camInit=false;P.cvT=0;if(!(P.inv.torch>0))give('torch',3)}
