/* ---------- what's in the caves: models ---------- */
/* a lump of cave wall, about a tile and a quarter wide and well over your head: leaning blocks, no two alike */
function cvWallM(v){const r=mkR(6100+v*41),rk=(x,y,z,a,h,b)=>E([x,y,z],[a,h,b],m3(Ry(r()*TAU),Rz((r()-.5)*.35)),'cvrk',1+(r()*5|0),stonePat(4+(r()*5|0)),1);
 rk(0,10,0,10.5,13,9.5);rk((r()-.5)*4,25,(r()-.5)*4,9.4,12,8.6);rk((r()-.5)*5,37+r()*4,(r()-.5)*5,7.6,9+r()*3,7);
 for(let i=0;i<5;i++){const a=i/5*TAU+r(),d=7+r()*2.5,y=3+r()*30;rk(Math.cos(a)*d,y,Math.sin(a)*d,4+r()*2.4,4+r()*5,3.6+r()*2)}
 for(let i=0;i<3;i++){const a=r()*TAU;rk(Math.cos(a)*10.5,1.2,Math.sin(a)*10.5,2+r()*1.6,1.6+r(),1.8+r())}}
/* a smooth face of rock with a painting on it: the pictures are the story stones' own (31 TABMK), in ochre and soot */
function cvPicM(ti){const S=1.95,mk=TABMK[0][ti],sp=stonePat(5),pat=p=>{const x=p[0]/S,y=(p[1]+1)/S;if(p[2]>0&&mk.some(m=>capD(x,y,m)<.16))return['ochre',(hsh3(p[0]|0,p[1]|0,3)-.5)*.3];return sp(p)};
 const r=mkR(77+ti),sl=(x,y,z,a,h,b,t)=>{E([x,y,z],[a,h,b],m3(Rx(-.12),Rz(t)),'cvpnt',1,pat);PR[PR.length-1].hr=2};
 /* a few broad slabs run together, so its outline's ragged */sl(-7,17,-4,15,19,7.6,.22);sl(9,21,-4.6,13.5,21,7.8,-.16);sl(-2,33,-5.6,15,13,7.4,.3);sl(-15,31,-6.4,8,11,6,-.35);sl(14,9,-4,10,11,7.4,.5);
 for(const[x,y,a,h]of[[-19,22,6,13],[20,31,6.5,10],[4,45,8,6.5],[-9,43,7,6]])E([x,y,-7],[a,h,6.5],m3(Ry(r()),Rz((r()-.5)*.6)),'cvrk',3,stonePat(5),1);
 for(let i=0;i<6;i++){const a=i/6*TAU+r();E([Math.cos(a)*18,3+r()*2,-5+Math.sin(a)*4],[4+r()*2,3.5+r()*3,4],Ry(r()*TAU),'cvrk',2,stonePat(6),1)}}
/* the way out: daylight between two leaning rocks */
function cvExitM(){E([0,16,0],[13,18,2.4],ID,'cvday',1);E([0,1,7],[12,.7,9],ID,'cvday',1);const r=mkR(515);for(const s of[-1,1])for(let i=0;i<5;i++)E([2+r()*2,4+i*7.5,s*(13.5-Math.max(0,i-2)*3.6)],[5+r()*2,6,5+r()*1.6],m3(Ry(r()*TAU),Rx(s*.12*i)),'cvrk',2+i%3,stonePat(4+i),1);
 for(let i=0;i<4;i++)E([1+r()*2,37+r()*3,(i-1.5)*5],[5.5,4.6,4.4],Ry(r()*TAU),'cvrk',3,stonePat(5+i),1)}
/* the mouth, seen from outside: a mound of boulders with a black hole in its front (+x) */
function cvMouthM(){const r=mkR(909),rk=(x,y,z,a,h,b,m='stone')=>E([x,y,z],[a,h,b],m3(Ry(r()*TAU),Rz((r()-.5)*.4)),m,1+(r()*5|0),stonePat(4+(r()*5|0)),1);
 E([-7,6,0],[22,22,24],ID,'stone',1,stonePat(3));rk(-14,24,-4,13,9,12);rk(-4,28,5,11,8,11);rk(-16,12,15,12,13,10);rk(-15,12,-16,12,14,11);
 /* the opening: a tall dark hollow between two uprights, a slab across them */
 E([13.5,9,0],[4.6,13.5,8.4],ID,'cvdk',2);E([17,.4,0],[5,.7,7.6],ID,'cvdk',2);
 rk(14,8,11.5,6.6,12,5.4);rk(13.5,7.5,-11.8,7,12.5,5.6);rk(12.5,23.5,.8,7.5,5.4,13.5);rk(15.5,20.5,8.5,4.6,4,4.6);rk(15,21,-8,4.8,4.2,4.8);
 for(let i=0;i<13;i++){const a=.62+i/12*(TAU-1.24),d=24+r()*7,s=2.6+r()*4.2;rk(-5+Math.cos(a)*d,s*.4,Math.sin(a)*d,s,s*.9,s*.85)}
 for(let i=0;i<7;i++){const a=r()*TAU;E([-7+Math.cos(a)*15,25+r()*5,Math.sin(a)*14],[4.5+r()*3,2+r(),4+r()*2],Ry(r()*TAU),'bush',4,leafPat)}}
/* a stalagmite, now and then two or three together */
function cvStalM(v){const r=mkR(3300+v*17),one=(x,z,h,w)=>{const n=5;for(let i=0;i<n;i++){const t=i/n;E([x+(r()-.5)*.7,h*(t+.12),z+(r()-.5)*.7],[w*(1-t*.82),h/n*.85,w*(1-t*.82)*(.85+r()*.2)],Ry(r()*TAU),'cvrk',1+i%3,stonePat(7),1)}};one(0,0,15+r()*13,4.6+r());if(v>1)one(5.5+r()*2,(r()-.5)*6,8+r()*6,3.2);if(v>3)one(-4.5,4.5,6+r()*4,2.8)}
/* crystals: a cluster of leaning points, fewer as it's broken up */
function cvCrysM(v,st){const r=mkR(1200+v*23),n=[8,5,3,0][st];for(let i=0;i<4;i++){const a=i*1.6+r();E([Math.cos(a)*4,1.3,Math.sin(a)*4],[3.6+r(),2.2+r(),3.2],Ry(r()*TAU),'cvrk',1,stonePat(6),1)}
 for(let i=0;i<n;i++){const a=i*2.4+v,d=i?2.2+(i%3)*1.3:0,h=i?6+r()*7:15,w=1.5+h*.07,t=i?.28+r()*.3:.08,D=nrm([Math.cos(a)*t,1,Math.sin(a)*t]),B=[Math.cos(a)*d,1,Math.sin(a)*d];
  E(add(B,scl(D,h*.42)),[w,h*.5,w*.85],crysR(D),'cryst',2+i%4,null,1);E(add(B,scl(D,h*.86)),[w*.62,h*.2,w*.55],crysR(D),'cryst',2+i%4,null,1)}}
/* turned so its long way (y) lies along D */
const crysR=D=>m3(Ry(-Math.atan2(D[2],D[0])),Rz(-Math.acos(Math.max(-1,Math.min(1,D[1])))));
/* old bones in the bear's den */
function cvBonesM(v){const r=mkR(88+v*9);for(let i=0;i<3+v;i++){const a=r()*TAU,l=3+r()*3,x=(r()-.5)*9,z=(r()-.5)*9,A=[x-Math.cos(a)*l,.9,z-Math.sin(a)*l],B=[x+Math.cos(a)*l,.9,z+Math.sin(a)*l];seg(A,B,.6,'bone',1);ball(A,1,'bone',1);ball(B,1,'bone',1)}if(v===2)for(let i=0;i<4;i++){const z=(i-1.5)*2.4;chain([[-4,.8,z],[-2,5-i*.4,z],[2,5.4-i*.4,z]],[.55,.5,.3],'bone',2)}}
/* the cave bear: high in the shoulder, a heavy domed head, no tail to speak of */
const bearPat=(pc,nc)=>{const sp=(hsh3(pc[0]|0,pc[1]|0,pc[2]|0)-.5)*.13;if(nc[1]<-.5)return['bearD',sp];return[null,sp+(vn3(pc[0]*.3,pc[1]*.3,pc[2]*.3)-.5)*.2]};
function bearM(an,f,nf,dec){const k=1.62,q=f/nf,st=4.2*k,lf=1.9*k;
 const ft=ph=>{ph=((ph%1)+1)%1;if(ph<.65)return[st*(.5-ph/.65),0];const s=(ph-.65)/.35;return[-st/2+st*sm(s),lf*Math.sin(PI*s)]};
 let F=[[.6*k,0],[-.4*k,0],[.4*k,0],[-.6*k,0]],bob=0,hx=0,hy=0,jaw=.05,br=1,roll=0,pitch=0,lie=0;
 if(an==='walk'){F=[ft(q+.75),ft(q+.25),ft(q),ft(q+.5)];bob=.3*k*Math.cos(q*4*PI);hy=-.6*k-.3*k*Math.cos(q*4*PI);roll=.05*Math.sin(q*TAU)}
 else if(an==='run'){const g=gait(st*1.8,lf*1.7,.42);F=[g(q),g(q+.12),g(q+.5),g(q+.62)];pitch=.11*Math.sin(q*TAU);bob=-.4*k+1.1*k*Math.max(0,Math.sin(q*TAU+1));hx=.6*k;hy=-.6*k;jaw=.3}
 else if(an==='idle'){br=1+.03*Math.sin(q*TAU);hx=.25*k*Math.sin(q*TAU)}
 else if(an==='eat'){hx=[1,1.2,.4,.4][f]*k;hy=[-7,-7.2,-6,-5][f]*k;jaw=[.6,.1,.15,.4][f]}
 else if(an==='atk'){pitch=[.16,.42,.2,.03][f];F[0]=[[1.4,1],[4,6.2],[4.8,1.6],[1.8,0]][f].map(v=>v*k);F[1]=[[.4,0],[2.2,2.6],[2.8,.6],[1,0]][f].map(v=>v*k);jaw=[.8,1.2,.6,.2][f];hx=[-.5,1.2,1.8,.4][f]*k;hy=[.8,1.4,-.2,0][f]*k}
 else if(an==='slp'){lie=1;br=1+.045*Math.sin(q*TAU)}
 else roll=[.35,.85,1.3,1.5][f];
 const y0=(lie?5.1:9.6)*k+bob,sk='bear',base=PR.length;if(lie){hx=-1.4*k;hy=-5*k}
 const leg=(i,front)=>{const s=i%2?1:-1,x=(front?5.4:-5.6)*k,z=3*k*s,ff=F[i],pid=5+i;
  if(lie){const A=[x+(front?4.6:3.4)*k,1.3*k,z+s*(front?.2:1.6)*k];seg([x,y0-1.6*k,z],A,1.9*k,sk,pid,bearPat);E(add(A,[1*k,-.2*k,0]),[2*k,1.1*k,1.6*k],ID,'bearD',pid);return}
  const H=[x,y0-1.4*k,z],A=[x+ff[0],ff[1]+1.5*k,z],K=ik2(H,A,4.4*k,4.4*k,front?-1:1);seg(H,K,2.3*k,sk,pid,bearPat);seg(K,A,1.75*k,sk,pid,bearPat);E(add(A,[.8*k,-.4*k,0]),[2.1*k,1.1*k,1.7*k],ID,'bearD',pid)};
 leg(2,0);leg(3,0);const b2=PR.length,d2=dec.length;
 E([-5*k,y0+.4*k,0],[4.8*k,4.8*k*br,4.5*k*br],ID,sk,1,bearPat);E([0,y0+.3*k,0],[6.6*k,4.9*k*br,4.7*k*br],ID,sk,1,bearPat);E([4*k,y0+1.4*k,0],[5*k,5.3*k*br,4.6*k*br],ID,sk,1,bearPat);E([3.4*k,y0+4.6*k,0],[3.6*k,2.4*k,3*k],ID,sk,1,bearPat);
 const H=[10.4*k+hx,y0+3*k+hy,0];chain([[7*k,y0+2.2*k,0],H],[3.7*k,2.9*k],sk,3,bearPat);
 E(H,[3.2*k,3*k,3*k],ID,sk,3,bearPat);E(add(H,[.8*k,1.6*k,0]),[1.9*k,1.7*k,2.2*k],ID,sk,3,bearPat);E(add(H,[3.2*k,-.9*k,0]),[2.2*k,1.5*k,1.6*k],ID,'bearS',3);
 for(const s of[-1,1])ball(add(H,[-1*k,2.8*k,2.1*k*s]),1*k,'bearD',3);
 const J=add(H,[1*k,-1.8*k,0]),ja=-.12-jaw*.6,jd=[Math.cos(ja),Math.sin(ja),0];E(add(J,scl(jd,2.2*k)),[2.2*k,.7*k,1.3*k],fr3(jd,[0,1,0]),'bearD',4);
 if(jaw>.3){E(add(H,[2.8*k,-2*k,0]),[1.8*k,.6*k*Math.min(1.5,jaw*1.4),1.1*k],ID,'mouth',3);for(const s of[-1,1])chain([add(H,[4.2*k,-1.6*k,.7*s*k]),add(H,[4.4*k,-2.9*k,.7*s*k])],[.34*k,.1*k],'bone',4)}
 if(!lie)for(const s of[-1,1])dec.push({eye:1,p:add(H,[2.1*k,.9*k,1.9*k*s]),c:'#e8b04a',g:1,b:1.2});dec.push({p:add(H,[5.2*k,-.4*k,0]),c:'#120c0a',b:1.4});
 E([-9.4*k,y0+1*k,0],[1.2*k,1.1*k,1.1*k],ID,sk,2,bearPat);leg(0,1);leg(1,1);
 if(pitch)rotP(b2,d2,dec,Rz(pitch),[-6*k,y0-1*k,0]);if(roll)xform(base,dec,Rx(roll),y0,y0+(4.6*k-y0)*Math.min(1,Math.abs(roll)/1.5))}
/* the lamp: a crystal in a cradle of cord and bone */
function lampP(k){E([0,4.6*k,0],[1.9*k,3.4*k,1.7*k],Rz(.12),'cryst',1,null,1);E([.3*k,7.4*k,0],[1.1*k,1.5*k,1*k],ID,'cryst',1,null,1);for(const a of[0,1.57,3.14,4.71])seg([Math.cos(a)*2.3*k,1*k,Math.sin(a)*2.3*k],[Math.cos(a)*1.5*k,8.2*k,Math.sin(a)*1.5*k],.42*k,'leather',2);E([0,1*k,0],[2.7*k,.9*k,2.7*k],ID,'hideD',2);E([0,8.8*k,0],[1.8*k,.7*k,1.8*k],ID,'hideD',2)}
FB.cryst='rock';
const FRB2=[...FRC,...[0,1,2,3].map(i=>['slp',i,4])];
LATE.push(()=>{MD.cvw=[0,1,2,3,4,5].map(v=>model([()=>cvWallM(v)]))},()=>{MD.cvs=[0,1,2,3,4].map(v=>model([()=>cvStalM(v)]));MD.cvb=[0,1,2].map(v=>model([()=>cvBonesM(v)]))},()=>{MD.cvm=model([()=>cvMouthM()]);MD.cvx=model([()=>cvExitM()])},
 ()=>{MD.cryst=[0,1,2].map(v=>model([0,1,2,3].map(s=>()=>cvCrysM(v,s))))},()=>{MD.cvp={};for(const ti of[8,2,6,4])MD.cvp[ti]=model([()=>cvPicM(ti)])},
 ()=>{SPR.bear=MD.bear=model(FRB2.map(([a,f,n])=>d=>bearM(a,f,n,d)),{blur:1,sg:{2:1,3:1},cg:{2:1}})});
