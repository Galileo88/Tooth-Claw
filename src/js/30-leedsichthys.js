/* ================= Leedsichthys (dg200) =================
   A giant filter-feeding fish of the open sea: the biggest thing in the water, and harmless. It cruises slowly just under
   the surface, its tall dorsal fin and the top of its tail cutting the water, its huge mouth gaping as it sieves the sea.
   It never attacks. Hurt, it swims off (damageDino sets d.scared). A very hungry kronosaurus may hunt it (10 thinkSea).
   One at a time, now and then, in open water (12 manage). Model: a deep, slightly flattened body that sways more and
   more toward a tall forked tail; long swept pectoral fins; dark blue-grey above, pale below (by height on the body,
   not by which way a surface faces, so the fins don't pick up the belly colour); faint pale spots on the back ---------- */
mat('lds',['#16202a','#1f2d3a','#2b3d4c','#3a5060','#4c6676','#628092'],'#080c10');
mat('ldsB',['#6e7a7c','#929e9e','#b4bebc','#d2dad6'],'#0e1214');
mat('ldsD',['#0e151c','#16202a','#1f2d3a','#2b3d4c','#3a4f5e'],'#06090c');
mat('ldsM',['#06080b','#0b0f14','#11171e','#182029'],'#030405');
/* a flat fin from root to tip: thin across its normal nv, W wide at the base, tapering to a rounded tip (three thin
   blades on one axis, like the kronosaurus's flippers), so it reads as a fin and not a row of lumps */
function lfin(root,tip,W,T,nv,m,pt){const d=sub(tip,root),L=len(d),R=fr3(d,nv);
 E(add(root,scl(d,.3)),[L*.34,T,W],R,m,pt);E(add(root,scl(d,.64)),[L*.26,T*.8,W*.62],R,m,pt);E(add(root,scl(d,.87)),[L*.15,T*.6,W*.3],R,m,pt)}
function leedsM(an,f,nf,dec){const k=2.8,q=f/nf;let ts=0,tA=0,jaw=.4,bob=0,yaw=0,sink=0,roll=0;
 if(an==='swim'){ts=q*TAU;tA=3.8*k;jaw=.55+.3*Math.sin(q*TAU);bob=.15*k*Math.sin(q*TAU*2);yaw=.09*Math.sin(q*TAU+PI)}/* dg206: the sway was ~4% of its length, it looked rigid */
 else if(an==='idle'){ts=q*TAU;tA=1.6*k;jaw=.75+.15*Math.sin(q*TAU);bob=.12*k*Math.sin(q*TAU)}
 else if(an==='atk'){ts=f*1.6;tA=2.4*k;jaw=.2;bob=[.2,.5,.3,0][f]*k}/* a flinch: a hard sweep of the tail */
 else{sink=[.5,3.2,5.4,18][f]*k;roll=[.1,.55,1,1][f]*PI;jaw=.6}/* rolls over, floats belly up, sunk (dg204d) *//* dead: belly up, afloat (frame 0, a carcass to work from the raft), then sinking (dg204) */
 const base=PR.length,top=-.35*k+bob;
 /* how far the body swings to the side at x (model units): nothing at the head, most at the tail */
 const sw=x=>{const t=Math.max(0,(11*k-x)/(31*k));return tA*Math.sin(ts-t*3.2)*t*(.35+.65*t)+yaw*x};/* the wave runs from behind the head to the tail, growing toward the tail */
 /* countershading: pale below the body's middle, darker above, mottled faintly */
 const cut=(cy,plain)=>(roll?p=>unflip(p,sink,roll):p=>p)(pc=>{const sp=(hsh3(pc[0]*.5|0,pc[1]*.5|0,pc[2]*.5|0)-.5)*.08;if(pc[1]<cy)return['ldsB',sp];
  /* pale blotches along the lower flanks (the reference's mottling), fading out up the back */
  if(!plain&&pc[1]<cy+2.2*k&&vn3(pc[0]*.33,pc[1]*.33,pc[2]*.33)>.6-.05*(pc[1]-cy)/k)return['ldsB',sp+.05];
  return[null,sp+(vn3(pc[0]*.12,pc[1]*.12,pc[2]*.12)>.62?-.12:0)]})
 /* the body: deep and a little flattened side to side, its back level just under the surface; many overlapping
    sections along a smooth profile, so it reads as one body and not a row of beads */
 const PROF=[[14,3],[8,3.9],[2,4.2],[-4,3.8],[-10,3],[-15,2],[-19.5,1.1]],at=(x,i)=>{for(let j=0;j<PROF.length-1;j++){const a=PROF[j],b=PROF[j+1];if(x<=a[0]&&x>=b[0]){const t=(a[0]-x)/(a[0]-b[0]);return a[1]+(b[1]-a[1])*t}}return PROF[PROF.length-1][1]};
 for(let x=14;x>=-19.5;x-=1.5){const ry=at(x),rz=ry*.76,cy=top-ry*k;E([x*k,cy,sw(x*k)],[2.2*k,ry*k,rz*k],Ry(-(sw(x*k+k)-sw(x*k-k))/(2*k)),'lds',1,cut(cy-ry*k*.15))}
 /* the head (after the user's reference): a big rounded head over a huge mouth that gapes wide as it feeds; the lower
    jaw a long thin flat bar hinged far back, reaching nearly to the end of the snout; a big bony gill cover behind */
 const hx=15.8*k,hy=top-3*k;/* its crown stays just under the surface */
 const up=jaw*.7*k;/* the snout lifts as the jaw drops, so the gape opens at both ends */
 E([hx-.6*k,hy+.7*k,0],[3.6*k,2.5*k,2.7*k],ID,'lds',3,cut(hy-.6*k,1));/* the head and snout, rounded and overhanging */
 E([hx+1.6*k,hy-.2*k+up,0],[2*k,1.5*k,2.1*k],Rz(jaw*.12),'lds',3,cut(hy-.9*k,1));
 /* the mouth (redone after "what is that jaw / the balloon"): nothing hangs out of the head. The lower jaw is a thin
    bar in the body colour along the bottom of the head, hinged under the gill cover and tipped down only a little; the
    open mouth is a dark hollow set into the front of the head, filling the gap between snout and jaw, its front kept
    behind the snout's front so it reads as a hole and never bulges out */
 const ja=.1+jaw*.28,J=[hx-3.6*k,hy-2.3*k,0],JD=[Math.cos(-ja),Math.sin(-ja),0],JL=6.9*k,jy=x=>J[1]-(x-J[0])*Math.tan(ja);
 E(add(J,scl(JD,JL*.5)),[JL*.5,.42*k,2.05*k],fr3(JD,[0,1,0]),'lds',3,pc=>[null,(hsh3(pc[0]*.5|0,pc[1]*.5|0,pc[2]*.5|0)-.5)*.08]);
 /* the inside of the mouth (dg200e, kept by the user): a fan of thin dark plates from the hinge, spread only between the
    jaw and the underside of the snout, each ending at the same line well behind the snout's and the jaw's tips */
 {const xe=hx+2*k,sy=hy-1.6*k+up*.9,a1=Math.atan2(sy-J[1],xe-J[0])-.03,a0=-ja+.05,n=9;
  for(let i=0;i<n;i++){const a=a0+(a1-a0)*i/(n-1),D=[Math.cos(a),Math.sin(a),0],L=(xe-J[0])/Math.cos(a);
   E(add(J,scl(D,L*.5)),[L*.5,.28*k,1.75*k],fr3(D,[0,1,0]),'ldsM',3)}}
 for(const s of[-1,1]){dec.push({eye:1,p:[hx+.4*k,hy+1.3*k,s*2.2*k],c:'#0c1014',b:1.4});
  /* the gill cover: a big rounded bony plate, edged dark, behind the head */
  E([hx-4.4*k,top-3.1*k,s*2.35*k],[2.1*k,2.7*k,.7*k],Ry(s*.25),'ldsD',3);seg([hx-6.2*k,top-1*k,s*2.6*k],[hx-6.4*k,top-5.4*k,s*2.5*k],.24*k,'ldsM',3)}
 /* the dorsal fin: tall and swept back; its tip breaks the surface */
 lfin([-.6*k,top-.4*k,sw(-.6*k)],[-3.6*k,top+3.4*k,sw(-3.6*k)],1.7*k,.22*k,[0,0,1],'ldsD',2);
 /* pectoral fins: long blades, swept back and out, lying nearly flat */
 for(const s of[-1,1])lfin([9*k,top-5.2*k,s*2.5*k],[1*k,top-6.8*k,s*7.8*k],1.4*k,.2*k,[0,1,-s*.35],'ldsD',7);
 /* pelvic and anal fins: small, under the back half */
 for(const s of[-1,1])lfin([-6*k,top-6.4*k,s*1.3*k],[-8.8*k,top-7.6*k,s*2.3*k],.6*k,.14*k,[0,1,-s*.5],'ldsD',7);
 lfin([-13*k,top-4.6*k,sw(-13*k)],[-15.6*k,top-6*k,sw(-15.6*k)],.6*k,.14*k,[0,0,1],'ldsD',7);
 /* the tail: a tall fork, upright, swinging with the body; its upper lobe longer */
 {const x0=-20.6*k,z0=sw(x0),c=[x0,top-1.2*k,z0],ang=Math.atan2(sw(x0+k)-sw(x0-k),2*k),nv=[Math.sin(ang),0,Math.cos(ang)];
  for(const[dy,L]of[[1,6.6],[-1,5.6]]){const tip=[x0-2.8*k*Math.cos(ang),top-1.2*k+dy*L*k,z0+2.8*k*Math.sin(ang)];lfin(c,tip,1.3*k,.2*k,nv,'ldsD',2)}}
 if(sink||roll)xform(base,dec,Rx(roll),0,-sink)}
LATE.push(()=>{SPR.leeds=MD.leeds=model(FRA.map(([a,f,n])=>d=>leedsM(a,f,n,d)),{blur:3,sg:{2:1,3:1,4:1,7:1},cg:{2:1}})});

