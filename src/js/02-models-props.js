------ props ---------- */
const leafPat=(pc,nc)=>[null,(vn3(pc[0]*.4+5,pc[1]*.4,pc[2]*.4)-.5)*.75+(hsh3(pc[0]|0,pc[1]|0,pc[2]|0)-.5)*.1];
const barkPat=pc=>[null,(Math.sin(Math.atan2(pc[2],pc[0])*7+pc[1]*.25)>.5?-.2:0)+(hsh3(pc[0]|0,pc[1]|0,pc[2]|0)-.5)*.1];
const stonePat=v=>(pc,nc)=>[(v===1&&nc[1]>.55&&vn3(pc[0]*.45,pc[1]*.45,pc[2]*.45)>.42)?'moss':null,(hsh3(pc[0]*1.4|0,pc[1]*1.4|0,pc[2]*1.4|0)-.5)*.18];
function treeM(v,sw,bd=0){const r=mkR(100+v*17),sc=.9+r()*.25,lx=(r()-.5)*3+bd,lz=(r()-.5)*3-bd,top=[lx,21*sc,lz];
 tube([[0,0,0],[lx*.2,7*sc,lz*.2],[lx*.6,14*sc,lz*.6],top],t=>(2.5-1.25*t)*sc*(1+.45*Math.max(0,1-t/.13)**2),'bark',1,barkPat);
 for(let i=0;i<3;i++){const a=i/3*TAU+r()*.8,L=(4.6+r()*1.6)*sc;tube([[Math.cos(a)*.6,3*sc,Math.sin(a)*.6],[Math.cos(a)*L*.55,.9,Math.sin(a)*L*.55],[Math.cos(a)*L,-.3,Math.sin(a)*L]],t=>(1.5-1.15*t)*sc,'bark',1,barkPat)}
 const C=add(top,[sw+bd*.6,3.6*sc-Math.abs(bd)*.25,-sw-bd*.6]),ox=(r()-.5)*3*sc,oz=(r()-.5)*3*sc;
 /* limbs up into the crown: mostly hidden, so plain tapered pieces */
 for(let i=0;i<3;i++){const a=i/3*TAU+r(),b0=lrp([0,0,0],top,.7),e=add(C,[Math.cos(a)*5*sc,-1.5*sc,Math.sin(a)*5*sc]),m0=add(lrp(b0,e,.5),[0,1*sc,0]);seg(b0,m0,1*sc,'bark',1,barkPat,.8);seg(m0,e,.7*sc,'bark',1,barkPat,.8)}
 /* the crown: a top clump and three or four side clumps, each a soft core with small leaf tufts over its top and
    sides, so the outline breaks up like foliage rather than one round dome */
 const nl=3+(r()*2|0),L0=[[ox*.3,3.2*sc,oz*.3,5*sc]];for(let i=0;i<nl;i++){const a=i/nl*TAU+r()*.7,d=(4.4+r()*1.8)*sc;L0.push([Math.cos(a)*d+ox*.3,(r()-.45)*2.8*sc,Math.sin(a)*d+oz*.3,(4+r()*1.4)*sc])}
 for(const[x,y,z,R]of L0){const c=add(C,[x,y,z]);E(c,[R*1.02,R*.74,R],Ry(r()*3),'leaf',10,canPat);
  const nt=Math.round(R/sc*1.25);for(let i=0;i<nt;i++){const u=r()*TAU,cy=.95-r()*1.25,sy=Math.sqrt(Math.max(0,1-cy*cy));
   ball(add(c,[Math.cos(u)*sy*R*.92,cy*R*.66,Math.sin(u)*sy*R*.92]),(1.25+r()*.85)*sc,'leaf',10,canPat)}}}
const canPat=(pc,nc)=>[null,(vn3(pc[0]*.55+5,pc[1]*.55,pc[2]*.55)-.5)*.55+(hsh3(pc[0]*1.6|0,pc[1]*1.6|0,pc[2]*1.6|0)-.5)*.28+(nc[1]<-.25?-.22:0)];
function palmM(v,co,sw,bd=0){const r=mkR(300+v*31),ln=(r()-.5)*14+bd*1.6,lz=(r()-.5)*12-bd*1.6,H=29+r()*5-Math.abs(bd)*.5,pts=[],rs=[];
 for(let i=0;i<=7;i++){const t=i/7;pts.push([ln*t*t,H*t,lz*t*t]);rs.push(2.3-t*.85)}
 tube([...pts.slice(0,7),lrp(pts[6],pts[7],.75)],t=>2.35-.95*t,'ptr',1,pc=>[null,Math.sin(pc[1]*1.55)>.3?-.2:.05]);const top=pts[7];
 /* the top of the trunk is hidden under a spike of young fronds, short and nearly upright, between the old ones */
 for(let i=0;i<4;i++){const a=(i+.5)/4*TAU+r()*.5+v,ca=Math.cos(a),sa=Math.sin(a),L=6.5+r()*2,ps=[];
  for(let j=0;j<=4;j++){const s=j/4,w=sw*.6*s*s;ps.push(add(top,[ca*L*s*.42+w,-.6+L*(.95*s-.3*s*s),sa*L*s*.42-w]))}
  for(let j=1;j<=4;j++){const d=sub(ps[j],ps[j-1]),s=j/4;E(lrp(ps[j-1],ps[j],.5),[len(d)/2+.7,.4,1.7-s*1.1],fr3(d,[0,1,0]),'pleaf',27+i,leafPat)}}
 for(let i=0;i<7;i++){const a=i/7*TAU+r()*.4+v,ca=Math.cos(a),sa=Math.sin(a),L=13+r()*3,ps=[];
  for(let j=0;j<=6;j++){const s=j/6,w=sw*s*s;ps.push(add(top,[ca*L*s+w,2.6*s-11*s*s,sa*L*s-w]))}
  for(let j=1;j<=6;j++){const d=sub(ps[j],ps[j-1]),s=j/6;E(lrp(ps[j-1],ps[j],.5),[len(d)/2+.9,.45,2.7-s*1.7],fr3(d,[0,1,0]),'pleaf',20+i,leafPat)}}
 for(let i=0;i<co;i++){const a=i*2.1+v;ball(add(top,[Math.cos(a)*2,-1.9,Math.sin(a)*2]),1.75,'coco',40+i)}}
const snowPat=base=>(pc,nc)=>nc[1]>.42+(vn3(pc[0]*.5,pc[1]*.5,pc[2]*.5)-.5)*.5?['snow',(hsh3(pc[0]|0,pc[1]|0,pc[2]|0)-.5)*.08]:base?base(pc,nc):[null,(hsh3(pc[0]|0,pc[1]|0,pc[2]|0)-.5)*.12];
/* a fallen coconut: a brown husked ball, a touch oval, with the pointed end of the husk to one side */
function cocoM(){E([0,2.1,0],[2.6,2.1,2.2],ID,'coco',1);E([2.3,2.3,0],[.9,.8,.8],ID,'coco',1)}
const COCO_FALL=.55;
/* loose sticks and stones on the ground: the first materials, picked up by hand */
/* driftwood: a bleached log, snapped off at one end, a stub of root at the other */
function dlogM(){seg([-9,1.7,0],[8,2,.6],1.9,'woodE',1,barkPat);
 for(const[a,b,r]of[[[8,2,.6],[10.4,2.8,1.5],.8],[[8,2,.6],[10.2,1.2,-.6],.7],[[-9,1.7,0],[-11.6,3.3,1.7],.9],[[-9,1.7,0],[-11.2,1,-1.8],.8],[[-9,2.1,0],[-10.6,4.3,-.6],.6]])seg(a,b,r,'woodE',2,barkPat)}
function stickM(v){const r=mkR(1700+v*11),a=(r()-.5)*.7,L=5+r()*2.5,c=Math.cos(a),s=Math.sin(a),A=[-c*L,1.1,-s*L],B=[c*L,1.3+r()*.5,s*L];seg(A,B,.85,'wood',1,barkPat);
 const m=[A[0]+(B[0]-A[0])*.62,1.35,A[2]+(B[2]-A[2])*.62];seg(m,[m[0]+1.2+r(),1.5+r()*.6,m[2]+(2.4+r())*(r()<.5?1:-1)],.5,'wood',2,barkPat)}
function stonesM(v){const r=mkR(1900+v*17),n=2+(v%2);for(let i=0;i<n;i++){const x=(r()-.5)*5.5,z=(r()-.5)*5.5,k=2+r()*1.6;E([x,k*.62,z],[k*1.25,k*.75,k],Ry(r()*3),'stone',1+i,stonePat(0),1)}}
/* a thermal vent: a raised mound of dark basalt and ash, a ragged rim round a crater of glowing lava (scaled per vent) */
/* smooth shading (no facets): faceting rounds normals in view space, so on a smooth mound the facets slid about as
   the camera turned */
/* a little pile of boulders (scree at a cliff's foot, or loose rock on its rim) */
function taluM(v,m){const r=mkR(1700+v*31),pf=w=>stonePat(w);const nb=3+Math.floor(r()*3);
 for(let i=0;i<nb;i++){const a=r()*TAU,d=r()*5,s=1.2+r()*2.4;E([Math.cos(a)*d,s*.55,Math.sin(a)*d],[s*(1+r()*.4),s*(.7+r()*.3),s*(1+r()*.4)],Ry(r()*3),m,1+(i%3),pf(3+i),1)}}
/* Tavis: they were rings of the same lump stacked round a middle, like plates. So nothing here goes round in a ring: broken, tilted rock of all
   sizes in three forms, two of each. 0: a small crater, high at the back, its front broken down and a tongue of lava in the gap. 1: a
   crack in the ground, spatter piled along it, higher one side. 2: two chimneys, a leaning one and a stub beside it. The hot part stays
   within about 9 of the middle: that's what burns you (11 updPlayer) and what you can't walk through (07 solidR) */
const THERM_N=6;
function thermM(v){const r=mkR(941+v*37),k=v%3,g=stonePat(3),
  /* a slab or boulder, tipped outward from the middle: s wide, h high */
  rock=(x,z,s,h,m='vgnd',y=0)=>{const a=Math.atan2(z,x);E([x,y+h*.3,z],[s*(.8+r()*.3),h*.72,s*(1.05+r()*.45)],m3(Ry(-a+(r()-.5)*.9),Rz(-.12-r()*.3)),m,1+(r()*4|0),stonePat(4+(r()*5|0)),1)},
  ash=(x,z,a,b,y=1.1,w=r()*TAU)=>E([x,-.5,z],[a,y+.5,b],Ry(w),'vgnd',1,g,0),
  hot=(x,y,z,a,b,w=0,h=.8)=>E([x,y,z],[a,h,b],Ry(w),'lavaM',7,null,0);
 /* ash and cinders thrown about, further one way than the other */
 const lee=r()*TAU;for(let i=0;i<6;i++){const a=lee+(r()-.5)*(i<4?1.6:TAU),d=6+r()*(i<4?10:5);ash(Math.cos(a)*d,Math.sin(a)*d,5+r()*5,3+r()*3,.6+r()*.8)}
 for(let i=0;i<4;i++){const a=lee+(r()-.5)*(i<3?2:TAU),d=12+r()*6,s=.9+r()*1.2;rock(Math.cos(a)*d,Math.sin(a)*d,s,s*1.2,'volcR')}
 if(k===0){const gap=r()*TAU,P=(a,d)=>[Math.cos(gap+a)*d,Math.sin(gap+a)*d];/* gap: where the rim has fallen in */
  ash(...P(PI,2.5),10.5,8.5,4.4,-gap);ash(...P(2.2,6),6.5,5,3.4);ash(...P(-2,5.5),5.5,6,2.8);
  /* its pool, lopsided and part crusted over */{const[x,z]=P(-.3,1),[X,Z]=P(1.1,2.2),[u,w]=P(PI-.5,2.4);hot(x,3.9,z,4.6,3.7,-gap+.3);hot(X,3.8,Z,2.9,2.3,-gap-.6);E([u,4.1,w],[2.6,.9,1.7],Ry(-gap+.9),'volcR',3,stonePat(6),1)}
  for(const[a,d,s,h]of[[PI-.15,6.6,3.6,9.5],[PI+.75,6.4,2.8,6.6],[PI-.95,6.8,3.1,7.4],[PI+1.55,6.3,2.3,4.7],[1.25,6.5,2.5,4.9],[.72,7.4,1.7,3]]){const j=1+(r()-.5)*.3,[x,z]=P(a+(r()-.5)*.25,d*j);rock(x,z,s*(.85+r()*.3),h*(.85+r()*.3))}
  for(let i=0;i<5;i++){const w=Math.sin(i*1.4+v)*.2,[x,z]=P(w,3.6+i*1.75);hot(x,3.7-i*.76,z,2.2-i*.18,1.9-i*.27,-gap-w*2,.9)}}
 else if(k===1){const w=r()*TAU,c=Math.cos(w),n=Math.sin(w),b=[2+r()*2,-1.6-r()*1.4,r()*3-1],at=(t,o)=>{const u=t<0?-t:t,m=(t<0?b[0]:b[2])*u*u+b[1]*(1-u)*.8+o;return[c*t*10-n*m,n*t*10+c*m]};
  for(let i=0;i<5;i++){const t=-1+i*.5,[x,z]=at(t,0);ash(x,z,6.2,4.8-Math.abs(t)*1.2,2.9-t*t*1.6,-w)}
  for(let i=0;i<=12;i++){const t=-1+i/6,[x,z]=at(t,(r()-.5)*.7),q=1-t*t;hot(x,3-t*t*1.9,z,1.5,.7+q*1.7*(.75+r()*.45),-w+(r()-.5)*.5,.9)}
  const hi=r()<.5?-1:1;for(const q of[-1,1])for(let t=-.9+r()*.2;t<.95;t+=.34+r()*.2){const f=1-t*t*.6,[x,z]=at(t,q*(3.9*f+1.5+r()*.8));rock(x,z,(1.7+r()*1.3)*(.6+f*.5),(q===hi?3.4+r()*3.6:1.7+r()*1.3)*f+.6)}}
 else{/* a chimney: spatter built up in lumps, each narrower, leaning; its mouth open to one side with lava in it and running down */
  const chim=(x,z,H,w,le)=>{const la=r()*TAU,lx=Math.cos(la)*le,lz=Math.sin(la)*le,at=t=>[x+lx*t*t,z+lz*t*t];ash(x,z,w*1.9,w*1.55,H*.36);
   const n=H>9?5:3;for(let i=0;i<n;i++){const t=i/n,[X,Z]=at(t),q=w*(1-t*.62);E([X+(r()-.5)*q*.5,H*(t*.9+.08),Z+(r()-.5)*q*.5],[q*(.85+r()*.35),H/n*(.85+r()*.35),q*(.7+r()*.3)],m3(Ry(r()*TAU),Rz((r()-.5)*.5)),'vgnd',1+i%5,stonePat(4+i),1)}
   const[X,Z]=at(1);hot(X,H*.99,Z,w*.42,w*.36,0,H*.07);const a=la+(r()-.5)*1.2;for(let i=0;i<4;i++){const t=i/7,d=w*(.3+t*.62),b=a+Math.sin(i*2.1+v)*.34;hot(X+(x-X)*t+Math.cos(b)*d,H*(.92-t*.86),Z+(z-Z)*t+Math.sin(b)*d,w*(.23-i*.045),w*(.23-i*.045),0,H*.062)}/* (it doesn't get far before it sets) */
   for(let i=0;i<2;i++){const b=a+PI*(.7+i*.6)+(r()-.5)*.4;E([X+Math.cos(b)*w*.4,H*1.02,Z+Math.sin(b)*w*.4],[w*.24,H*(.1+r()*.07),w*.3],Ry(-b),'vgnd',2,stonePat(5),1)}};
  const a=r()*TAU;chim(Math.cos(a)*2,Math.sin(a)*2,14+r()*2.5,6,2.6);chim(-Math.cos(a+.5)*6.6,-Math.sin(a+.5)*6.6,5.6+r()*1.4,3.6,.8);for(let i=0;i<3;i++){const b=a+1.2+i*1.5+r(),d=8+r()*3;rock(Math.cos(b)*d,Math.sin(b)*d,1.5+r()*1.2,1.8+r()*2)}}}
/* which of them one is, from its own numbers (so it's always the same one) */
const thermV=p=>p.vv??((p.v|0)%3+3*(Math.floor((p.ph||0)*3.7)%2));
function rockM(v,st,m='stone',sn=0){const r=mkR(500+v*13),pf=w=>m==='stone'?stonePat(w):(pc=>[null,(hsh3(pc[0]*1.4|0,pc[1]*1.4|0,pc[2]*1.4|0)-.5)*.18]),pt=w=>sn?snowPat(pf(w)):pf(w);
 if(st===3){ball([-2,1,1],1.7,m,1,pt(9),1);ball([2,.9,-1],1.4,m,2,pt(9),1);ball([.4,.8,3],1.1,m,3,pt(9),1);return}
 const s=[1,.82,.64][st];E([0,3.8*s,0],[7.2*s,4.8*s,6.2*s],Ry(r()*3),m,1,pt(v),1);
 for(let i=0;i<3;i++){const a=r()*TAU;E([Math.cos(a)*5*s,2*s,Math.sin(a)*5*s],[(3+r()*2)*s,(2.4+r())*s,(3+r()*1.5)*s],Ry(r()*3),m,2+i,pt(v),1)}}
/* biome trees: swamp cypress, conifer (optionally snowy), dead snag */
function cypM(v,sw,bd=0){const r=mkR(1100+v*19),sc=.95+r()*.2,lx=(r()-.5)*2+bd,lz=(r()-.5)*2-bd,top=[lx,25*sc,lz];
 for(let i=0;i<5;i++){const a=i/5*TAU+r(),L=4.2+r()*1.4;tube([[Math.cos(a)*.8,5,Math.sin(a)*.8],[Math.cos(a)*L*.6,1.3,Math.sin(a)*L*.6],[Math.cos(a)*L,-.3,Math.sin(a)*L]],t=>1.7-1.25*t,'cbark',1,barkPat)}
 tube([[0,0,0],[lx*.2,8*sc,lz*.2],[lx*.6,17*sc,lz*.6],top],t=>(2.9-1.5*t)*sc*(1+.35*Math.max(0,1-t/.15)**2),'cbark',1,barkPat);
 const C=add(top,[sw+bd*.6,2*sc,-sw-bd*.6]);
 /* bald cypress: a few flat pads of foliage stepped round the top, each with small tufts on its upper side */
 const np=4+(r()*2|0);for(let i=0;i<=np;i++){const a=i/np*TAU+r()*.6,d=i===np?0:(4.2+r()*2.6)*sc,c=add(C,[Math.cos(a)*d,(i===np?1.8:(r()-.6)*3.2)*sc,Math.sin(a)*d]),R=(i===np?4.6:3.4+r()*1.4)*sc;
  E(c,[R,R*.36,R*.95],Ry(r()*3),'cyl',10,canPat);for(let j=0;j<6;j++){const u=r()*TAU,q=.35+r()*.6;ball(add(c,[Math.cos(u)*R*q,R*.22,Math.sin(u)*R*q]),(1.1+r()*.7)*sc,'cyl',10,canPat)}}
 for(let i=0;i<7;i++){const a=r()*TAU,rr=4+r()*6,p0=add(C,[Math.cos(a)*rr,-2*sc,Math.sin(a)*rr]);seg(p0,add(p0,[sw*.4,-(4+r()*6)*sc,0]),.55,'smoss',30+i)}}
function pineM(v,sw,bd=0,sn=0){const r=mkR(1300+v*23),sc=.9+r()*.3,H=36*sc,lx=bd*.8,lz=-bd*.8,pat=sn?snowPat(leafPat):leafPat;
 tube([[0,0,0],[lx*.5,H*.5,lz*.5],[lx,H,lz]],t=>(2.1-1.8*t)*sc,'bark',1,barkPat);
 for(let i=0;i<7;i++){const t=i/6,y=6*sc+t*(H-5*sc),L=(9.8-t*7.2)*sc,c=[lx*(y/H)+sw*t*1.2,y,lz*(y/H)-sw*t*1.2],nb=9-(t*4|0);
  E(add(c,[0,-.8*sc,0]),[L*.42,2*sc,L*.42],ID,'pine',10+i,pat);
  for(let k=0;k<nb;k++){const a=k/nb*TAU+r()*.5+i*.7,ll=L*(.85+r()*.3),dr=.36+r()*.22;
   E(add(c,[Math.cos(a)*ll*.5,-ll*.5*Math.sin(dr),Math.sin(a)*ll*.5]),[ll*.56,1.1*sc,1.6*sc],m3(Ry(a),Rz(-dr)),'pine',10+i,pat)}}
 ball(add([lx,H+1.2*sc,lz],[sw*1.3,0,-sw*1.3]),1.3*sc,'pine',20,pat)}
/* dead trees: six shapes, each in its own wood (grey-brown, charred, bleached). v picks the shape (v%6) and seeds the
   details; sw is the sway offset for the idle frames, bd the push-bend at the top. Every limb tip moves with sw by its
   height, so the sway reads as the whole crown rocking */
function deadM(v,sw,bd=0){const r=mkR(1500+v*29),k=v%6,sc=.9+r()*.25,M=['deadw','deadc','deadw','deadb','deadb','deadw'][k];let pt=1;
 const sway=p=>{const h=Math.min(1,Math.max(0,p[1])/(20*sc));return[p[0]+sw*.5*h*h+bd*h,p[1],p[2]-bd*h]};
 const T=(pts,r0,r1,fl=0)=>{tube(pts.map(sway),t=>(r0+(r1-r0)*Math.pow(t,.8))*(1+fl*Math.max(0,1-t/.14)**2),M,Math.min(12,pt),barkPat,.4);pt=Math.min(12,pt+1)};
 const jit=(p,a)=>[p[0]+(r()-.5)*a,p[1]+(r()-.5)*a*.5,p[2]+(r()-.5)*a];
 /* a limb: leaves the trunk at b heading a, rises as it goes (droop sags it first), ends in a fine point; forks
    split off part-way, thinner and steeper */
 const limb=(b,a,L,up,r0,forks=1,droop=0)=>{const ca=Math.cos(a),sa=Math.sin(a);
  const P=[b,jit(add(b,[ca*L*.38,L*(up*.28-droop),sa*L*.38]),L*.12),jit(add(b,[ca*L*.72,L*(up*.62-droop*.6),sa*L*.72]),L*.14),add(b,[ca*L,L*(up+.12-droop*.1),sa*L])];
  T(P,Math.max(.75,r0),Math.max(.42,r0*.3));
  for(let j=0;j<forks;j++){const t=.4+r()*.35,q=along(P,t),a2=a+(r()<.5?-1:1)*(.55+r()*.6),L2=L*(.34+r()*.22),r2=Math.max(.6,r0*(1-t*.75)*.72);
   const c2=Math.cos(a2),s2=Math.sin(a2);T([q,jit(add(q,[c2*L2*.5,L2*(up*.45+.25),s2*L2*.5]),L2*.15),add(q,[c2*L2,L2*(up*.8+.45),s2*L2])],r2,.4)}};
 const roots=(n,R0)=>{for(let i=0;i<n;i++){const a=i/n*TAU+r()*.9,L=(2.4+r()*1.8)*sc;T([[Math.cos(a)*.4,2.2*sc,Math.sin(a)*.4],[Math.cos(a)*L*.55,.7,Math.sin(a)*L*.55],[Math.cos(a)*L,-.3,Math.sin(a)*L]],R0*.45,.45)}};
 const lx=(r()-.5)*3,lz=(r()-.5)*3;
 if(k===0){/* the classic snag: a slightly curved trunk, limbs climbing it and forking */
  const H=20*sc,Tp=[[0,0,0],jit([lx*.25,H*.35,lz*.25],1.4),jit([lx*.6,H*.7,lz*.6],1.4),[lx,H,lz]];roots(3,1.9*sc);T(Tp,1.9*sc,.22,.35);
  const n=4+(r()*2|0);for(let i=0;i<n;i++){const t=.34+i/n*.55+r()*.06;limb(along(Tp,t),r()*TAU,(5.5+r()*5)*sc*(1.15-t*.4),.75,1.9*sc*(1-t)*.62,1)}}
 else if(k===1){/* snapped off: a short thick trunk ending in splintered spikes, a couple of broken stubs, burnt dark */
  const h=(10+r()*3)*sc,Tp=[[0,0,0],jit([lx*.15,h*.5,lz*.15],1),[lx*.3,h,lz*.3]];roots(4,2.4*sc);T(Tp,2.4*sc,1.55*sc,.3);
  for(let i=0;i<4;i++){const a=i/4*TAU+r(),rr=1.1*sc,b=add(Tp[2],[Math.cos(a)*rr,-.6,Math.sin(a)*rr]),l=(2.2+r()*3.4)*sc;T([b,add(b,[Math.cos(a)*.6,l*.6,Math.sin(a)*.6]),add(b,[Math.cos(a)*1.1,l,Math.sin(a)*1.1])],1.05*sc,.4)}
  for(let i=0;i<2;i++){const t=.35+r()*.3,a=r()*TAU,b=along(Tp,t),l=(2.4+r()*1.6)*sc;T([b,add(b,[Math.cos(a)*l*.6,l*.25,Math.sin(a)*l*.6]),add(b,[Math.cos(a)*l,l*.45,Math.sin(a)*l])],.85*sc,.42*sc)}}
 else if(k===2){/* crooked: the trunk kinks over to one side, limbs reaching out over the lean */
  const a=r()*TAU,c=Math.cos(a),n=Math.sin(a),Tp=[[0,0,0],[c*1.6*sc,6*sc,n*1.6*sc],[c*.4*sc-n*2.4*sc,11*sc,n*.4*sc+c*2.4*sc],[c*4.6*sc,15.5*sc,n*4.6*sc],[c*7.8*sc,18.5*sc,n*7.8*sc]];
  roots(3,1.8*sc);T(Tp,1.8*sc,.25,.35);
  for(let i=0;i<3;i++){const t=.45+i*.17;limb(along(Tp,t),a+(r()-.5)*1.9,(5+r()*4)*sc,.5,1.8*sc*(1-t)*.65,1,.12)}}
 else if(k===3){/* forked: one trunk splitting into two leaders, bleached pale */
  const f=[lx*.2,8*sc,lz*.2],a=r()*TAU,L1=[f[0]+Math.cos(a)*4.5*sc,19*sc,f[2]+Math.sin(a)*4.5*sc],L2=[f[0]-Math.cos(a)*5*sc,16*sc,f[2]-Math.sin(a)*5*sc];
  roots(3,2*sc);T([[0,0,0],jit([lx*.1,4*sc,lz*.1],.6),f],2*sc,1.45*sc,.35);
  const A=[f,jit(lrp(f,L1,.5),1.2),L1],B=[f,jit(lrp(f,L2,.5),1.2),L2];T(A,1.3*sc,.2);T(B,1.15*sc,.2);
  for(const P of[A,B])for(let i=0;i<2;i++){const t=.4+i*.3+r()*.1;limb(along(P,t),r()*TAU,(3.2+r()*3)*sc,.8,1.2*sc*(1-t)*.6,1)}}
 else if(k===4){/* spreading: short thick trunk, long limbs that sag out sideways and turn up at the ends */
  const h=9*sc,Tp=[[0,0,0],jit([lx*.15,h*.55,lz*.15],.8),[lx*.3,h,lz*.3]];roots(5,2.4*sc);T(Tp,2.4*sc,1.5*sc,.3);const n0=4+(r()*2|0),a0=r()*TAU;
  for(let i=0;i<n0;i++)limb(along(Tp,.75+r()*.25),a0+i/n0*TAU+(r()-.5)*.6,(9.5+r()*4)*sc,.42,1.05*sc,2,.22)}
 else{/* spindly: tall and thin, lots of short twigs */
  const H=24*sc,Tp=[[0,0,0],jit([lx*.2,H*.4,lz*.2],1),jit([lx*.45,H*.72,lz*.45],1),[lx*.6,H,lz*.6]];roots(3,1.3*sc);T(Tp,1.3*sc,.15,.3);
  for(let i=0;i<8;i++){const t=.28+i/8*.66;limb(along(Tp,t),r()*TAU,(2.6+r()*3)*sc*(1.25-t*.6),.85,1.3*sc*(1-t)*.6,i%2)}}}
function raftM(){for(let i=0;i<7;i++){const z=(i-3)*4.1;seg([-17+(i%2)*2,1.2,z],[17-(i%2)*2,1.2,z],2.15,'wood',1+i,barkPat)}
 for(const x of[-11,0,11])seg([x,3.3,-14.4],[x,3.3,14.4],.75,'band',9)}
function furM(){E([0,1.3,0],[5,1.2,3.6],Ry(.3),'fur',1,(pc,nc)=>[null,(hsh3(pc[0]*1.5|0,pc[1]*1.5|0,pc[2]*1.5|0)-.5)*.3]);for(const s of[-1,1])E([3.6,.8,s*2.8],[1.6,.6,1],Ry(s*.6),'fur',2)}
/* woolly mammoth */
const furPat=(pc,nc)=>{const sp=(hsh3(pc[0]*1.3|0,pc[1]*1.3|0,pc[2]*1.3|0)-.5)*.22;if(nc[1]<-.55)return['furD',sp];return[null,sp+(Math.sin(pc[1]*1.4+vn3(pc[0]*.4,pc[1]*.4,pc[2]*.4)*5)>.6?-.18:0)]};
function mammothM(an,f,nf,dec,J=0,SAD=0){const k=1.25,q=f/nf,st=4.8*k,lf=2*k,kh=k*(1+.42*J),tk=1-.88*J,FP=J?babyPat(furPat):furPat,DK=J?'furDJ':'furD';
 const ft=ph=>{ph=((ph%1)+1)%1;if(ph<.6)return[st*(.5-ph/.6),0];const s=(ph-.6)/.4;return[-st/2+st*sm(s),lf*Math.sin(PI*s)]};
 let F=[[1.2*k,0],[-.4*k,0],[.4*k,0],[-1.2*k,0]],bob=0,hx=0,hy=0,hd=0,ts=0,tA=0,br=1,roll=0,tr=0,up=0;
 /* the walk, after an elephant's: one foot at a time, hind then the front on the same side (left hind, left front,
    right hind, right front); each foot is down for 70% of the stride; the hind feet barely leave the ground and
    swing through low, the front feet lift higher with the wrist folding them back a little */
 if(an==='walk'){const eF=ph=>{ph=((ph%1)+1)%1;if(ph<.7)return[st*(.5-ph/.7),0];const s=(ph-.7)/.3;return[-st/2+st*sm(s)-st*.16*Math.sin(PI*s)*(1-s),lf*1.15*Math.sin(PI*Math.pow(s,.8))]},
   eH=ph=>{ph=((ph%1)+1)%1;if(ph<.7)return[st*(.5-ph/.7),0];const s=(ph-.7)/.3;return[-st/2+st*sm(s),lf*.5*Math.sin(PI*s)]};
  F=[eF(q+.75),eF(q+.25),eH(q),eH(q+.5)];bob=.3*k*Math.cos(q*4*PI);ts=q*TAU;tA=.8*k;hy=.3*k*Math.sin(q*TAU*2);tr=.2*Math.sin(q*TAU)}
 else if(an==='run'){const g=gait(st*1.5,lf*1.6,.45);F=[g(q),g(q+.5),g(q+.5),g(q)];bob=-.4*k+.8*k*Math.cos(q*4*PI);ts=q*TAU;tA=.6*k;hd=.15;tr=.45;hx=.8*k}
 else if(an==='trot'){/* yours, hurrying: an elephant's fast walk, the same order of feet as the walk but a longer reach */const g=gait(14,lf*1.5,.42);F=[g(q+.75),g(q+.25),g(q),g(q+.5)];bob=-.3*k+.55*k*Math.cos(q*4*PI);ts=q*TAU;tA=.8*k;hd=.08;hy=.3*k*Math.sin(q*TAU*2);tr=.35+.12*Math.sin(q*TAU)}
 else if(an==='idle'){br=1+.03*Math.sin(q*TAU);tr=.3*Math.sin(q*TAU);hd=.06*Math.sin(q*TAU);ts=q*TAU;tA=.5*k}
 else if(an==='atk'){hx=[-1.5,3,2.5,1][f]*k;hy=[1.5,-1.5,-1,0][f]*k;hd=[-.3,.45,.35,.1][f];tr=[.9,-.2,0,.3][f];bob=[.3,-.4,-.3,0][f]*k}
 else if(an==='call'){/* the trumpet: head up, trunk curled high */hd=.24;hy=1.2*k;hx=-.6*k;bob=.3*k;up=1}
 else roll=[.35,.85,1.3,1.5][f];
 const y0=15*k+bob,sk=J?'furJ':'fur',base=PR.length,LG=[[5.4,-2.9],[5.4,2.9],[-6.3,-2.9],[-6.3,2.9]];
 for(let i=0;i<4;i++){const x=LG[i][0]*k,z=LG[i][1]*k,ff=F[i],top=[x,y0+.5*k,z],fp=[x+ff[0],ff[1],z],kn=[x+ff[0]*.45+.25*k,7*k+ff[1]*.6,z];
  smooth([top,kn,add(fp,[0,1.5*k,0])],[2.7*k,2.75*k,2.55*k],8,sk,5+i,FP);E(add(fp,[.2*k,.9*k,0]),[2.8*k,1*k,2.65*k],ID,DK,5+i)}
 /* the lower chest, full and round in front of the front legs so their tops don't show */
 E([6.4*k,y0-1.6*k,0],[4.2*k,4.6*k,5.6*k],ID,sk,1,FP);
 E([-1.5*k,y0+.5*k,0],[10.5*k,8*k*br,7.6*k*br],ID,sk,1,FP);E([4.5*k,y0+4*k,0],[6.5*k,6.6*k,6*k],ID,sk,1,FP);E([-7.5*k,y0,0],[6*k,6.8*k,6.4*k],ID,sk,1,FP);
 E([0,y0-5.6*k,0],[9*k,2.6*k,6.4*k],ID,'furD',1,FP);
 const Hc=[11*k+hx,y0+4.5*k+hy,0],HR=Rz(hd),hp=o=>add(Hc,mv(HR,scl(o,kh))),tp=o=>hp([3+(o[0]-3)*tk,-2.6+(o[1]+2.6)*tk,1.7*Math.sign(o[2])+(o[2]-1.7*Math.sign(o[2]))*tk]);
 E(Hc,[4.4*kh,5.2*kh,4*kh],HR,sk,3,FP);ball(hp([-.6,3.6,0]),2.8*kh,sk,3,FP);
 for(const s of[-1,1])E(hp([-1.3,.8,3.9*s]),[2.6*kh,3*kh,.75*kh],HR,DK,3);
 smooth(up?[hp([3.6,-1.4,0]),hp([7.4,-2.4,0]),hp([10.2,1.2,0]),hp([10.6,6.4,0]),hp([8.4,10.4,0])]:[hp([3.6,-1.4,0]),hp([5.2,-4.6,0]),hp([5.6+tr*2,-8.6+tr*2,0]),hp([4.8+tr*4,-12+tr*4,0]),hp([3.6+tr*6,-13.6+tr*7,0])],[1.8*kh,1.5*kh,1.2*kh,.9*kh,.6*kh],12,DK,4);
 for(const s of[-1,1])chain([hp([3,-2.6,1.7*s]),tp([6.4,-6,2.6*s]),tp([9.4,-6.4,3.2*s]),tp([11.4,-4,3*s]),tp([11.3,-1.4,2.4*s])],[.95*k,.85*k,.7*k,.5*k,.15*k],'bone',s<0?9:10);
 for(const s of[-1,1])dec.push({eye:1,p:hp([3,1.2,3.5*s]),c:'#0e0804',b:1.6*(1+.5*J)});
 chain([[-13*k,y0+1*k,0],[-15.5*k,y0-3*k,tA*Math.sin(ts)],[-16*k,y0-5.5*k,tA*1.4*Math.sin(ts-.8)]],[1*k,.6*k,.4*k],sk,2,FP);
 if(J)juvLegs(base,dec,5.4*k,y0,-6.3*k,y0,1-.2*J);
 /* the saddle, behind the hump; its girth; and the band the reins are tied to */
 if(SAD){saddleM([-2.8*k,y0+8.9*k,0],.98);const G=[];for(let i=0;i<=14;i++){const a=i/14*TAU;G.push([-2.4*k,y0+.2*k+Math.cos(a)*8.4*k,Math.sin(a)*7.9*k])}chain(G,G.map(()=>.6),'belt',1);reinBand(5.4*k,y0+2.6*k,8.2*k,6.3*k,.65)}
 if(roll)xform(base,dec,Rx(roll),y0,y0+(8*k-y0)*Math.min(1,roll/1.5))}
/* a walking hoofed animal's front foot: on the ground for 70% of the stride, then it curls up and back under the
   knee (the knee folds forward) before reaching out ahead; the hind foot swings through lower (see the cattle-walk
   and deer studies) */
const hoofF=(st,lf)=>ph=>{ph=((ph%1)+1)%1;if(ph<.7)return[st*(.5-ph/.7),0];const s=(ph-.7)/.3;return[-st/2+st*sm(s)-st*.32*Math.sin(PI*s)*(1-s),lf*1.35*Math.sin(PI*Math.pow(s,.75))]};
const hoofH=(st,lf)=>ph=>{ph=((ph%1)+1)%1;if(ph<.7)return[st*(.5-ph/.7),0];const s=(ph-.7)/.3;return[-st/2+st*sm(s),lf*.8*Math.sin(PI*s)]};
/* aurochs: wild cattle of the cold steppe. The bull is near-black with a pale stripe down the spine and a pale muzzle,
   long-legged and deep in the chest, with big horns that sweep out and then forward; cows are smaller and reddish-brown
   with slimmer, more upright horns. Calves (J) are leggy and big-headed, with nubs for horns */
const aurPat=(st,dk)=>(pc,nc)=>{const sp=(hsh3(pc[0]*1.2|0,pc[1]*1.2|0,pc[2]*1.2|0)-.5)*.14;if(st&&nc[1]>.8&&Math.abs(pc[2])<.9)return[st,sp];if(dk&&nc[1]<-.55)return[dk,sp];return[null,sp]};
function aurochsM(an,f,nf,dec,bull,J=0){const k=bull?1.08:.95,q=f/nf,st=4.6*k,lf=2.4*k,hk=1+.3*J,bl=1-.12*J,
 coat=bull?'aurB':J>.7?'aurY':'aurC',dark=bull?'aurB':'aurCd',bp=aurPat(bull?'aurS':null,null),lp=aurPat(null,null);
 const ft=ph=>{ph=((ph%1)+1)%1;if(ph<.6)return[st*(.5-ph/.6),0];const s=(ph-.6)/.4;return[-st/2+st*sm(s),lf*Math.sin(PI*s)]};
 let F=[[1*k,0],[-.5*k,0],[.5*k,0],[-1*k,0]],bob=0,hx=0,hy=0,hd=0,br=1,roll=0,tsw=0,pitch=0;
 if(an==='walk'){const fF=hoofF(st,lf*.68),fH=hoofH(st,lf);/* cattle lift the front feet less than a deer */F=[fF(q+.75),fF(q+.25),fH(q),fH(q+.5)];bob=.3*k*Math.cos(q*4*PI);hy=-.25*k*Math.cos(q*4*PI);hd=.04*Math.sin(q*TAU*2);tsw=.6*k*Math.sin(q*TAU)}
 else if(an==='run'){const g=gait(st*1.8,lf*1.6,.42);F=[g(q),g(q+.12),g(q+.5),g(q+.62)];pitch=.08*Math.sin(q*TAU);bob=-.4*k+.9*k*Math.max(0,Math.sin(q*TAU+1));hx=.5*k;hy=-1.3*k;hd=-.3;tsw=1.2*k}
 else if(an==='idle'){br=1+.03*Math.sin(q*TAU);tsw=1.4*k*Math.sin(q*TAU);hd=.05*Math.sin(q*TAU);hy=-.15*k*Math.sin(q*TAU)}
 else if(an==='atk'){hd=[-.65,.5,.3,0][f];hx=[-.6,1.4,1,.2][f]*k;hy=[-2.4,1.6,.8,0][f]*k;bob=[-.6,.3,.1,0][f]*k;pitch=[-.04,.1,.04,0][f];
  F[0]=[[1.8,0],[1.2,.6],[1,0],[1,0]][f].map(v=>v*k);F[1]=[[1.2,0],[-.2,0],[-.4,0],[-.5,0]][f].map(v=>v*k);tsw=[.4,-.8,.6,0][f]*k}
 else roll=[.35,.85,1.3,1.5][f];
 const y0=13.2*k*(1+.08*J)+bob,base=PR.length;
 /* how they stand: the front leg a straight column from elbow to hoof (a little longer than shoulder to ground only by
    a hair, so it bends just when lifted); the hind gaskin slopes down and back to a high hock and the cannon below it stands
    upright, so the hind hoof sits under the hock, behind the hip */
 const leg=(i,front)=>{const s=i%2?1:-1,x=(front?5.8:-5.4)*k*bl,z=2.3*k*s,ff=F[i],H=[x,y0-(front?1.8:2.3)*k,z],dr=H[1]-1.3*k,
  L=front?[dr*.49,dr*.52]:[5.6*k,dr-5.6*k*.9],A=[x+ff[0]-(front?0:5.6*k*.44),ff[1]+1.3*k,z],K=ik2(H,A,L[0],L[1],front?1:-1),pid=5+i;
  smooth([H,lrp(H,K,.5),K],front?[2*k,1.55*k,1*k]:[2.6*k,1.95*k,1.05*k],6,coat,pid,lp);seg(K,A,.85*k,dark,pid,lp);E(add(A,[.35*k,-.65*k,0]),[1*k,.65*k,.85*k],ID,'aurK',pid)};
 leg(2,0);leg(3,0);const b2=PR.length,d2=dec.length;
 E([-6*k*bl,y0+.9*k,0],[4.3*k,4.4*k*br,3.5*k*br],ID,coat,1,bp);E([-.6*k*bl,y0+.3*k,0],[7.4*k*bl,4.5*k*br,3.9*k*br],ID,coat,1,bp);E([4.6*k*bl,y0+.7*k,0],[4.6*k,5.3*k*br,3.8*k*br],ID,coat,1,bp);
 if(!J)E([3.8*k,y0+(bull?4:3.4)*k,0],[4.2*k,(bull?2.8:2)*k,2.6*k],ID,coat,1,bp);
 E([7*k*bl,y0-2.2*k,0],[2*k,2.6*k,2.1*k],ID,dark,1,lp);
 const H=[11.2*k*bl+hx,y0+.6*k+hy,0],HR=Rz(-.6+hd),kh=k*hk,hp=o=>add(H,mv(HR,scl(o,kh)));
 chain([[6.6*k*bl,y0+2.6*k,0],lrp([6.6*k*bl,y0+2.6*k,0],hp([-1.6,.6,0]),.55),hp([-1.6,.6,0])],[3.3*k,2.6*k,2.1*kh],coat,1,bp);
 E(hp([.3,0,0]),[3.3*kh,1.85*kh,1.65*kh],HR,dark,3,lp);E(hp([-1.5,.9,0]),[1.6*kh,1.55*kh,1.8*kh],HR,dark,3,lp);E(hp([3.1,-.35,0]),[1.35*kh,1.35*kh,1.4*kh],HR,'aurM',3);
 for(const s of[-1,1]){E(hp([-1.9,.5,2.3*s]),[1.15*kh,.42*kh,.7*kh],m3(HR,Ry(-s*.5)),dark,3);dec.push({eye:1,p:hp([-.2,.85,1.55*s]),c:'#0c0806',b:1.5});dec.push({p:hp([4.35,-.3,.55*s]),c:'#14100c',b:1.2})}
 /* horns: out to the side from the poll, then up and forward; the last stretch dark */
 const hs=J?.18+.5*(1-J):1;
 if(hs>.1)for(const s of[-1,1]){const P0=bull?[[-1.7,1.5,1.2],[-2,2,3.4],[-1.5,3,5.3],[.4,4.4,6],[2.4,5.3,5.2],[3.7,5.6,3.9]]:[[-1.6,1.5,1.05],[-1.7,2.3,2.5],[-1.2,3.5,3.4],[-.1,4.7,3.4],[.8,5.4,2.7]];
  const pts=P0.map(([x,y,z])=>hp([x*(hs<1?.8:1),1.5+(y-1.5)*hs,(z-1)*hs*s+s])),rr=(bull?[.95,.85,.7,.54,.36,.14]:[.55,.48,.38,.27,.12]).map(r=>r*kh*Math.max(.6,hs)),n=pts.length;
  chain(pts.slice(0,n-1),rr.slice(0,n-1),'aurH',s<0?9:10);chain(pts.slice(n-2),rr.slice(n-2),'aurHt',s<0?9:10)}
 chain([[-10*k*bl,y0+3*k,0],[-10.9*k*bl,y0+1*k,tsw*.3],[-11.3*k*bl,y0-2.4*k,tsw*.7],[-11.5*k*bl,y0-5.2*k,tsw]],[.65*k,.45*k,.38*k,.34*k],coat,2,lp);
 E([-11.6*k*bl,y0-6.2*k,tsw*1.1],[.55*k,1.2*k,.55*k],ID,'aurK',2);
 leg(0,1);leg(1,1);
 if(pitch)rotP(b2,d2,dec,Rz(pitch),[-6*k,y0-1*k,0]);
 if(roll)xform(base,dec,Rx(roll),y0,y0+(4*k-y0)*Math.min(1,roll/1.5))}
/* santuccimeryx: a small, deer-like grazer of the grassland, no antlers. Thin legs
   with dark shins, the back arched higher at the hips than the shoulders, a white throat, chest and belly, rows of
   white spots along the flanks, small rounded ears, big dark eyes and a tiny tail. Bounds when it runs */
const merPat=(pc,nc)=>{const sp=(hsh3(pc[0]*1.3|0,pc[1]*1.3|0,pc[2]*1.3|0)-.5)*.12;if(nc[1]<-.45)return['merW',sp];if(nc[1]>.75)return['merD',sp];return[null,sp]};
function merycM(an,f,nf,dec){const k=.78,q=f/nf,st=4.2*k,lf=2.6*k;
 const ft=ph=>{ph=((ph%1)+1)%1;if(ph<.6)return[st*(.5-ph/.6),0];const s=(ph-.6)/.4;return[-st/2+st*sm(s),lf*Math.sin(PI*s)]};
 let F=[[.8*k,0],[-.4*k,0],[.4*k,0],[-.8*k,0]],bob=0,hx=0,hy=0,hd=0,br=1,roll=0,pitch=0,tw=0;
 if(an==='walk'){const fF=hoofF(st,lf),fH=hoofH(st,lf);F=[fF(q+.75),fF(q+.25),fH(q),fH(q+.5)];bob=.35*k*Math.cos(q*4*PI);hy=-.3*k*Math.cos(q*4*PI);hd=.05*Math.sin(q*TAU*2)}
 /* the run is a bounding gallop: hind feet together, then the front pair, the back flexing */
 else if(an==='run'){const g=gait(st*2.5,lf*1.8,.3);F=[g(q+.55),g(q+.43),g(q+.08),g(q)];pitch=.15*Math.sin(q*TAU-.6);bob=-.4*k+1.8*k*Math.max(0,Math.sin(q*TAU-1.1));hx=.6*k;hy=-.8*k;hd=-.25}
 /* idle frame 0 is the alert pose it holds when it freezes: head up, ears up, still */
 else if(an==='idle'){br=1+.03*Math.sin(q*TAU);hd=f?(.08*Math.sin(q*TAU)-.15):.15;hy=f?(-1.2*k+.4*k*Math.sin(q*TAU)):.6*k;tw=.3*Math.sin(q*TAU*2)}
 else if(an==='atk'){hd=[-.5,.4,.2,0][f];hx=[-.4,1,.8,.2][f]*k;hy=[-1.6,1,.4,0][f]*k}
 else roll=[.35,.85,1.3,1.5][f];
 const y0=11*k+bob,base=PR.length;
 /* a level back; slim legs, the upper part muscled and tapering to the knee / hock */
 const leg=(i,front)=>{const s=i%2?1:-1,x=(front?5:-5.4)*k,z=1.9*k*s,ff=F[i],H=[x,y0+(front?-1.4:-.4)*k,z],dr=H[1]-1*k,
  L=front?[dr*.49,dr*.52]:[6*k,dr-6*k*.9],A=[x+ff[0]-(front?0:6*k*.44),ff[1]+1*k,z],K=ik2(H,A,L[0],L[1],front?1:-1),pid=5+i;
  smooth([H,lrp(H,K,.5),K],front?[1.3*k,1*k,.62*k]:[1.7*k,1.25*k,.66*k],6,'mer',pid,merPat);seg(K,A,.56*k,'merL',pid);E(add(A,[.25*k,-.5*k,0]),[.6*k,.45*k,.5*k],ID,'aurK',pid)};
 leg(2,0);leg(3,0);const b2=PR.length,d2=dec.length;
 E([-5*k,y0+.8*k,0],[3.6*k,3.5*k*br,2.9*k*br],ID,'mer',1,merPat);E([-.4*k,y0+.6*k,0],[5.8*k,3.4*k*br,3*k*br],ID,'mer',1,merPat);E([3.8*k,y0-.1*k,0],[3.4*k,3.5*k*br,2.8*k*br],ID,'mer',1,merPat);
 E([5.4*k,y0-1*k,0],[2*k,2.2*k,2*k],ID,'merW',1);
 const H=[9.4*k+hx,y0+3.6*k+hy,0],HR=Rz(-.5+hd),hp=o=>add(H,mv(HR,scl(o,k)));
 chain([[5.4*k,y0+1.4*k,0],lrp([5.4*k,y0+1.4*k,0],hp([-1.2,.2,0]),.5),hp([-1.2,.2,0])],[1.9*k,1.45*k,1.1*k],'mer',1,merPat);
 chain([[6*k,y0-.6*k,0],hp([-.6,-1,0])],[1.5*k,.8*k],'merW',1);
 E(hp([.5,0,0]),[2.2*k,1.35*k,1.2*k],HR,'mer',3,merPat);E(hp([2.5,-.45,0]),[1.15*k,.8*k,.75*k],HR,'merW',3);
 for(const s of[-1,1]){E(hp([-1,1.4,.95*s]),[.55*k,1.15*k,.7*k],m3(HR,Rx(s*(.35+tw*.2))),'merD',3);
  dec.push({eye:1,p:hp([.7,.45,1.05*s]),c:'#0a0604',b:1.7});dec.push({p:hp([3.3,-.35,.4*s]),c:'#1a0f0a',b:1})}
 E([-8.4*k,y0+1.7*k,0],[.7*k,.5*k,.45*k],ID,'merW',2);
 /* rows of white spots and short stripes along each flank */
 for(const s of[-1,1])for(let r=0;r<3;r++)for(let i=0;i<6;i++){const x=(-6+i*1.9+r*.6)*k;dec.push({p:[x,y0+(2.2-r*1.05)*k+(-x*.02),s*(2.85-r*.15)*k],c:'#f2eadb',b:1.45})}
 leg(0,1);leg(1,1);
 if(pitch)rotP(b2,d2,dec,Rz(pitch),[-5*k,y0,0]);
 if(roll)xform(base,dec,Rx(roll),y0,y0+(3*k-y0)*Math.min(1,roll/1.5))}
/* terror bird: a tall, flightless hunting bird. A round blue-grey body speckled white, tiny dark
   wings, a drooping fan of dark tail feathers, a long pale speckled neck, a white crest, bare red face and a huge
   hooked beak, yellow-orange with a dark tip; long orange scaly legs with big claws. It runs with the body and neck
   stretched out level, and strikes down with the beak like an axe */
const trbPat=(pc,nc)=>{const sp=(hsh3(pc[0]*1.4|0,pc[1]*1.4|0,pc[2]*1.4|0)-.5)*.12;return[null,sp]};/* no white speckles */
function terrorM(an,f,nf,dec){const k=1.45,q=f/nf,st=5.4*k,lf=3*k;
 const ft=ph=>{ph=((ph%1)+1)%1;if(ph<.55)return[st*(.5-ph/.55),0];const s=(ph-.55)/.45;return[-st/2+st*sm(s),lf*Math.sin(PI*s)]};
 let fl=[1.2*k,0],fr=[-1.2*k,0],bob=0,hx=0,hy=0,jaw=.05,pitch=0,roll=0,tw=0;
 if(an==='walk'){fl=ft(q);fr=ft(q+.5);bob=.5*k*Math.cos(q*4*PI);hx=2.4*k+.9*k*Math.sin(q*4*PI);hy=-3*k-.2*k*Math.cos(q*4*PI);pitch=-.1;tw=.2*Math.sin(q*TAU);jaw=.2}
 else if(an==='run'){const g=gait(st*2,lf*1.6,.42);fl=g(q);fr=g(q+.5);bob=-.8*k+1*k*Math.cos(q*4*PI);pitch=-.22;hx=4*k;hy=-4.5*k;jaw=.15}
 else if(an==='idle'){bob=.15*k*Math.sin(q*TAU);hx=2*k+.6*k*Math.sin(q*TAU*2);hy=-2.6*k+.4*k*Math.sin(q*TAU);pitch=-.08;tw=.15*Math.sin(q*TAU);jaw=.22+.12*Math.max(0,Math.sin(q*TAU))}
 else if(an==='eat'){fl=[1.8*k,0];fr=[-1.4*k,0];pitch=-.2;hx=[3.4,3.6,2.6,2][f]*k;hy=[-10,-10.6,-8.8,-7][f]*k;jaw=[.7,.1,.2,.5][f]}
 else if(an==='atk'){fl=[2.2*k,0];fr=[-1.8*k,0];pitch=[.1,-.15,-.12,0][f];hx=[-2.4,4.4,3.8,1][f]*k;hy=[2.4,-6,-5,-1][f]*k;jaw=[.9,.2,.05,.3][f]}
 else roll=[.35,.85,1.3,1.5][f];
 const y0=19*k+bob,base=PR.length;
 /* legs, built like a real bird's: the thigh hidden in the body feathers, a long shin (feathered at
    the top, bare below) down to a backward-pointing heel about halfway to the ground, then a long bare scaly foot bone
    to the toes, big hooked claws. Lifting a foot folds the heel up and back */
 const leg=s=>{const F=s<0?fl:fr,z=1.9*k*s,pid=s<0?5:6,lift=F[1]/(lf*1.6),
   H=[-1*k,y0+3*k,z],T=[F[0]-.8*k,F[1]+.7*k,z],Hl=add(T,[-3.2*k-lift*3*k,8.2*k-lift*2.4*k,0]),K=ik2(H,Hl,4.6*k,11*k,1);
  /* the feathered thigh stays inside the body; below the belly the leg is bare and scaly */
  seg(H,K,2.4*k,'trb',pid,trbPat);seg(K,lrp(K,Hl,.35),1*k,'trbL',pid);seg(lrp(K,Hl,.3),Hl,.72*k,'trbL',pid);
  ball(Hl,.75*k,'trbL',pid);seg(Hl,T,.6*k,'trbL',pid);
  for(const c of[-.8,0,.8]){const t1=add(T,[2.4*k,-.6*k,c*1.3*k]);seg(T,t1,.45*k,'trbL',pid);seg(t1,add(t1,[.9*k,-.5*k,0]),.25*k,'beak',pid)}
  seg(T,add(T,[-1.1*k,-.5*k,0]),.38*k,'trbL',pid)};
 leg(-1);leg(1);const b2=PR.length,d2=dec.length;
 E([0,y0+3.2*k,0],[7*k,3.9*k,3.4*k],ID,'trb',1,trbPat);E([4.2*k,y0+3.8*k,0],[3.4*k,3.4*k,3*k],ID,'trb',1,trbPat);
 /* tail: a drooping fan of dark feathers */
 for(const[z,dz]of[[0,0],[-1,-.25],[1,.25]])E([-6.4*k,y0+2.6*k,z*1.2*k],[3.4*k,1*k,1.7*k],m3(Rz(-.55),Ry(dz)),'trbD',2);
 /* tiny wings folded at the sides */
 for(const s of[-1,1])E([1.2*k,y0+4*k,s*3.7*k],[3.4*k,1.6*k,.55*k],m3(Rz(-.35+tw),Rx(s*.12)),'trbD',2);
 /* the neck: long, rising from the chest in an S to the head, pale and speckled */
 const n0=[5.4*k,y0+5*k,0],H=[9.6*k+hx,y0+14*k+hy,0],n1=[7.8*k+hx*.3,y0+8.8*k+hy*.35,0],n2=[8.4*k+hx*.7,y0+12*k+hy*.75,0];
 smooth([n0,n1,n2,H],[2.6*k,2*k,1.7*k,1.6*k],10,'trbN',3,trbPat);
 E(H,[2.4*k,2.2*k,1.8*k],ID,'trbR',4);
 /* the beak: deep and hooked, half as long again as the head */
 const B0=add(H,[2.2*k,.3*k,0]);E(add(B0,[1.9*k,0,0]),[3.8*k,1.95*k,1.2*k],Rz(-.1),'trbK',4);
 chain([add(B0,[4.6*k,.8*k,0]),add(B0,[5.9*k,-.1*k,0]),add(B0,[6.2*k,-1.5*k,0]),add(B0,[5.6*k,-2.4*k,0])],[1.15*k,.85*k,.45*k,.12*k],'beak',4);
 {const ja=-.12-jaw*.6,jd=[Math.cos(ja),Math.sin(ja),0];E(add(add(H,[1.8*k,-1.1*k,0]),scl(jd,2.6*k)),[3*k,.6*k,.95*k],fr3(jd,[0,1,0]),'trbK',4)}
 if(jaw>.3)E(add(H,[3*k,-1*k,0]),[2.4*k,.5*k*Math.min(1.4,jaw*1.5),.8*k],ID,'mouth',4);
 for(const s of[-1,1]){E(add(H,[.7*k,1.25*k,1.2*k*s]),[1.5*k,.45*k,.6*k],m3(Rz(-.4),Rx(s*.3)),'trbR',4);dec.push({eye:1,p:add(H,[.9*k,.55*k,1.8*k*s]),c:'#e8b020',g:1,b:1.2});dec.push({p:add(H,[1.4*k,.85*k,1.75*k*s]),c:'#3a0c0c',b:1.1})}
 /* a white crest of feathers on the crown, swept back */
 for(const[z,L,u]of[[-.6,3.4,.2],[-.2,4.4,.8],[.2,4.2,.6],[.6,3.2,.1]])chain([add(H,[-.6*k,1.5*k,z*k]),add(H,[-(.6+L*.6)*k,(2.2+u*.5)*k,z*1.3*k]),add(H,[-(.6+L)*k,(1.8+u)*k,z*1.6*k])],[.6*k,.4*k,.08*k],'trbW',4);
 if(pitch)rotP(b2,d2,dec,Rz(pitch),[0,y0+2*k,0]);
 if(roll)xform(base,dec,Rx(roll),y0,y0+(4*k-y0)*Math.min(1,roll/1.5))}
/* archelon: a giant sea turtle. A broad, low, leathery shell with ridges running front to back, a pale underside, a
   heavy head with a hooked beak, huge front flippers and small back ones. On land it heaves itself along with both
   front flippers together, the body lurching forward with each stroke */
const arcShell=(pc,nc)=>{const sp=(hsh3(pc[0]*.8|0,pc[1]*.8|0,pc[2]*.8|0)-.5)*.1;return Math.abs(Math.sin(pc[2]*.62))<.16&&nc[1]>.2?['arcR',sp]:[null,sp]};
function archM(an,f,nf,dec){const k=2,q=f/nf;let bob=0,fa=0,ra=0,hx=0,hy=0,roll=0,pitch=0;
 if(an==='walk'||an==='run'){const p=q*TAU;fa=Math.sin(p)*.7;ra=Math.sin(p+PI)*.35;bob=.5*k*Math.max(0,Math.sin(p));pitch=.04*Math.sin(p);hx=.6*k*Math.sin(p);hy=-.3*k*Math.cos(p)}
 else if(an==='idle'){fa=.15*Math.sin(q*TAU);hy=.4*k*Math.sin(q*TAU);hx=.3*k*Math.sin(q*TAU)}
 else if(an==='atk'){/* digging the nest: the back flippers scoop, the body rocks */ra=[.5,-.4,.5,-.4][f];pitch=[.04,-.04,.04,-.04][f];hy=-.3*k}
 else roll=[.3,.8,1.4,2][f];
 const y0=4.2*k+bob,base=PR.length;
 for(const s of[-1,1]){/* front flippers: long paddles sweeping forward and back */
  const sh=[4.2*k,y0-.6*k,s*5.4*k],dir=[Math.cos(-.55+fa*s*0+fa),0,s*Math.sin(.95)];const fr=m3(Ry(s*(.9-fa)),Rz(-.12));
  E(add(sh,mv(fr,[4.4*k,0,0])),[6.4*k,.6*k,2.1*k],fr,'arc',5+(s>0?1:0));
  const rr=m3(Ry(s*(2.3+ra)),Rz(-.1));E(add([-6*k,y0-1*k,s*4.6*k],mv(rr,[1.8*k,0,0])),[2.6*k,.45*k,1.3*k],rr,'arc',7+(s>0?1:0))}
 const b2=PR.length,d2=dec.length;
 E([0,y0+.9*k,0],[9*k,3*k,6.6*k],ID,'arcS',1,arcShell);E([0,y0-.6*k,0],[8.4*k,1.6*k,6.2*k],ID,'arcB',1);
 E([-8.4*k,y0+.2*k,0],[2.4*k,1*k,1.2*k],ID,'arc',2);
 const H=[11.8*k+hx,y0+.7*k+hy,0];chain([[7.6*k,y0+.2*k,0],H],[2.4*k,2*k],'arc',3);
 E(H,[2.7*k,2*k,2*k],ID,'arc',3);chain([add(H,[2.2*k,.4*k,0]),add(H,[3.6*k,-.4*k,0]),add(H,[3.4*k,-1.6*k,0])],[1.1*k,.7*k,.25*k],'beak',3);
 for(const s of[-1,1])dec.push({eye:1,p:add(H,[1.2*k,.8*k,1.8*k*s]),c:'#0c0a08',b:1.5});
 if(pitch)rotP(b2,d2,dec,Rz(pitch),[0,y0,0]);
 if(roll)xform(base,dec,Rx(roll),y0,y0+(6*k-y0)*Math.min(1,roll/1.5))}
/* saber-tooth cat */
const catPat=(pc,nc)=>{const sp=(hsh3(pc[0]|0,pc[1]|0,pc[2]|0)-.5)*.1;if(nc[1]<-.35)return['catB',sp];if(nc[1]>.15&&vn3(pc[0]*.55,pc[1]*.55,pc[2]*.55)>.64)return['catS',sp];return[null,sp]};
function catM(an,f,nf,dec){const k=1.05,q=f/nf,st=4.4*k,lf=2.2*k;
 const ft=ph=>{ph=((ph%1)+1)%1;if(ph<.65)return[st*(.5-ph/.65),0];const s=(ph-.65)/.35;return[-st/2+st*sm(s),lf*Math.sin(PI*s)]};
 let F=[[1*k,0],[-.6*k,0],[.6*k,0],[-1*k,0]],bob=0,hx=0,hy=0,jaw=.05,br=1,roll=0,pitch=0,tl=0;
 if(an==='walk'){/* a cat walks one foot at a time: left hind, left fore, right hind, right fore */F=[ft(q+.75),ft(q+.25),ft(q),ft(q+.5)];bob=.35*k*Math.cos(q*4*PI);hy=-.3*k*Math.cos(q*4*PI);tl=.5*k*Math.sin(q*TAU)}
 else if(an==='run'){const g=gait(st*2,lf*1.8,.4);F=[g(q),g(q+.1),g(q+.5),g(q+.6)];pitch=.12*Math.sin(q*TAU);bob=-.6*k+1.2*k*Math.max(0,Math.sin(q*TAU+1));hx=1*k;hy=-1*k;tl=k}
 else if(an==='idle'){br=1+.04*Math.sin(q*TAU);tl=1.2*k*Math.sin(q*TAU*2);hx=.3*k*Math.sin(q*TAU)}
 else if(an==='eat'){bob=[-2,-2.1,-1.8,-1.6][f]*k;F=[[1.6*k,0],[1.2*k,0],[.4*k,0],[-.6*k,0]];hx=[1.6,1.8,.6,.6][f]*k;jaw=[.7,.1,.15,.45][f];
  hy=[2.2,2.1,3.6,5][f]*k-(10*k+bob+3.4*k)+EAT_LIFT;pitch=-.06;tl=.6*k*Math.sin(f*1.6)}
 else if(an==='atk'){pitch=[.05,.32,.12,0][f];F[0]=[[1,0],[4,3.5],[4.5,1],[2,0]][f].map(v=>v*k);F[1]=[[.6,0],[3.6,3],[4.2,.8],[1.6,0]][f].map(v=>v*k);jaw=[.6,1.1,.4,.2][f];hx=[-.6,2,2.2,.6][f]*k;hy=[.6,1,-.4,0][f]*k;bob=[-.8,.6,.2,0][f]*k}
 else roll=[.35,.85,1.3,1.5][f];
 const y0=10*k+bob,sk='cat',base=PR.length;
 const leg=(i,front)=>{const s=i%2?1:-1,x=(front?6.2:-6.2)*k,z=2.6*k*s,ff=F[i],H=[x,y0-1.2*k,z],A=[x+ff[0],ff[1]+1.6*k,z],K=ik2(H,A,4.8*k,4.8*k,front?-1:1),pid=5+i;
  seg(H,K,1.8*k,sk,pid,catPat);seg(K,A,1.1*k,sk,pid,catPat);E(add(A,[.6*k,-.6*k,0]),[1.5*k,.8*k,1.1*k],ID,sk,pid)};
 leg(2,0);leg(3,0);const b2=PR.length,d2=dec.length;
 E([-5*k,y0+.6*k,0],[4.4*k,4.2*k*br,3.6*k*br],ID,sk,1,catPat);E([0,y0,0],[7*k,3.8*k*br,3.4*k*br],ID,sk,1,catPat);E([4.2*k,y0+.6*k,0],[5*k,4.4*k*br,3.8*k*br],ID,sk,1,catPat);
 const H=[10.6*k+hx,y0+3.4*k+hy,0];chain([[7.4*k,y0+1.8*k,0],H],[2.8*k,2.3*k],sk,3,catPat);
 E(H,[3*k,2.5*k,2.4*k],ID,sk,3,catPat);E(add(H,[2.6*k,-.6*k,0]),[1.8*k,1.4*k,1.6*k],ID,sk,3,catPat);
 for(const s of[-1,1])ball(add(H,[-1*k,2.2*k,1.4*k*s]),.75*k,sk,3);
 const J=add(H,[.2*k,-1.4*k,0]),ja=-.15-jaw*.7,jd=[Math.cos(ja),Math.sin(ja),0];E(add(J,scl(jd,2.2*k)),[2.4*k,.6*k,1.3*k],fr3(jd,[0,1,0]),sk,4,catPat);
 if(jaw>.3)E(add(H,[2*k,-1.4*k,0]),[1.8*k,.6*k*Math.min(1.5,jaw*1.4),1.1*k],ID,'mouth',3);else E(add(H,[1*k,-.4*k,0]),[.25*k,.2*k,.25*k],ID,'mouth',3);
 for(const s of[-1,1])chain([add(H,[2.7*k,-1.3*k,.6*s*k]),add(H,[3.1*k,-3.1*k,.65*s*k]),add(H,[3.3*k,-4.6*k,.6*s*k])],[.42*k,.32*k,.1*k],'bone',4);
 for(const s of[-1,1])dec.push({eye:1,p:add(H,[1.6*k,.8*k,1.6*k*s]),c:'#ffd23a',g:1,b:1.4});dec.push({p:add(H,[4.3*k,-.2*k,0]),c:'#2a1610',b:1.4});
 chain([[-9*k,y0+1.6*k,0],[-11.2*k,y0+1.4*k+tl*.4,tl*.5],[-12.2*k,y0+1*k+tl,tl]],[1.1*k,.8*k,.5*k],sk,2,catPat);
 leg(0,1);leg(1,1);
 if(pitch)rotP(b2,d2,dec,Rz(pitch),[-6*k,y0-1*k,0]);
 if(roll)xform(base,dec,Rx(roll),y0,y0+(4*k-y0)*Math.min(1,roll/1.5))}
function bushM(v,dec){const r=mkR(700+v*7);ball([0,4.5,0],5.3,'bush',1,leafPat);
 for(let i=0;i<6;i++){const a=i/6*TAU+r();ball([Math.cos(a)*4.6,2.8+r()*2.5,Math.sin(a)*4.6],3.4+r()*1.4,'bush',2+i,leafPat)}
 ball([r()-.5,8.2,r()-.5],3.5,'bush',9,leafPat);
 for(const o of[[3.6,6,3.6],[5.4,4,.4],[.4,4.5,5.8],[2.2,8.6,2.2],[5.6,6.4,-2.2],[-2.2,6,5.6]])dec.push({p:o,mk:1,b:3.5})}
/* a cut stump; m and sz give each kind of tree its own wood and trunk width */
function stumpM(palm,m,sz){const s=sz||(palm?1.1:1.6);chain([[0,0,0],[0,4*s,0]],[3.3*s,3*s],m||(palm?'ptr':'bark'),1,barkPat);
 E([0,4.3*s,0],[2.9*s,.5,2.9*s],ID,m&&m.startsWith('dead')?'deadb':'woodE',2,pc=>[null,Math.sin(Math.hypot(pc[0],pc[2])*2.4)>0?-.15:0])}
function fireM(lit,part){for(let i=0;i<9;i++){const a=i/9*TAU+.2;if((Math.cos(a)+Math.sin(a)>.15)!==(part==='front'))continue;ball([Math.cos(a)*6.6,1.3,Math.sin(a)*6.6],2.1+(i%3)*.25,'stone',i+1,stonePat(9),1)}
 if(part==='front')return;if(lit){seg([-5,1.2,-2],[5,3,2],1.3,'wood',20);seg([-4,1.4,3],[4.5,3.2,-2.5],1.3,'wood',21);seg([.5,1.2,-5],[0,3.4,4.6],1.2,'wood',22)}
 else{E([0,.6,0],[4.8,.8,4.8],ID,'ash',20);ball([1,1.2,-.5],1.2,'wood',21);ball([-1.2,1,1],1,'wood',22)}}
function spikeM(dec){for(let i=0;i<5;i++){const z=-10+i*5,h=11+(i%2)*2.5,b=[-1.2,0,z],t=[1.4,h,z];seg(b,t,1.55,'wood',1+i);
  chain([t,add(t,[.9,2.4,0]),add(t,[1.5,4.2,0])],[1.35,.7,.12],'woodE',1+i);dec.push({p:[.2,5.4,z+.8],c:'#d6b678',b:2})}
 seg([.2,5,-12.5],[.2,5,12.5],.95,'wood',9)}
/* log wall: five thick upright logs packed side by side, cut flat on top, lashed by two bands of cord */
function logwM(){for(let i=0;i<5;i++){const z=-10+i*5,h=21+((i*3)%4)*.8,b=barkPat;seg([0,0,z],[0,h,z],2.45,'wood',1+i,b);E([0,h+.1,z],[2.3,.45,2.3],ID,'woodL',1+i);E([.6,h+.2,z-.5],[1.2,.3,1.1],ID,'woodE',1+i)}
 for(const y of[5,15])seg([2.3,y,-12.3],[2.3,y,12.3],.5,'cord',7)}
/* stone wall: a dry-stone wall of fitted rocks in courses, thicker at the base, with flat capstones on top */
function stonewM(){const h=(a,b,c)=>hsh3(a,b,c);for(let r=0;r<6;r++){const y=1.6+r*3,th=3.8-r*.3,n=5+(r%2),w=25/n;
  for(let i=0;i<n;i++){const z=-12.5+w*(i+.5)+(r%2?-.2:.2),q=h(i,r,7);E([(q-.5)*.5,y,z],[th,1.75+q*.35,w*.55],Ry((q-.5)*.4),q>.55?'mstone':'stone',1+((i+r)%5),pc=>[null,(hsh3(pc[0]*.9|0,pc[1]*.9|0,pc[2]*.9|0)-.5)*.25])}}
 for(let i=0;i<4;i++){const z=-9.4+i*6.25,q=h(i,9,3);E([0,19.4,z],[2.8,1,3.3],Ry((q-.5)*.5),'stone',6)}}
/* a dug hole: a dark pit with the dug earth heaped round it in clods; sand=1 for a hole on the beach */
function holeM(sand){const ml=sand?'sand':'soilL',md=sand?'soilL':'soil';
 /* the pit: a wide dark disc sunk level with the ground, darker toward the middle */
 E([0,.12,0],[4.6,.14,3.9],ID,'mud',1);E([0,.2,0],[3.3,.1,2.7],ID,'mud',0);
 /* the dug earth heaped round it */
 for(let i=0;i<11;i++){const a=i/11*TAU+.3,q=hsh3(i,5,3),r=4.9+q*.7;E([Math.cos(a)*r,.5+q*.4,Math.sin(a)*r*.88],[1.5+q*.6,.75+q*.35,1.2+q*.5],Ry(a),q>.45?ml:md,1+i%4)}}
/* nest box: a low log-cabin frame of sticks, corners crossing, filled with a bed of dry grass; eggs sit on top
   (drawn separately). k scales it (1 in the world, small for the icon) */
function nboxM(k=1){for(let r=0;r<4;r++){const y=(.9+r*1.45)*k,ax=r%2===0;
  for(const sd of[-1,1]){const q=hsh3(r,sd+2,5),off=sd*6*k;
   if(ax)seg([-7.6*k,y,off],[7.6*k,y+(q-.5)*.3*k,off],.8*k,q>.5?'woodE':'woodL',1+r%3);else seg([off,y,-7.6*k],[off+(q-.5)*.3*k,y,7.6*k],.8*k,q>.5?'woodE':'woodL',1+r%3)}}
 E([0,4.6*k,0],[5.6*k,1.2*k,5.6*k],ID,'thatch',2,pc=>[null,(hsh3(pc[0]*1.3|0,pc[1]|0,pc[2]*1.3|0)-.5)*.5]);
 for(let i=0;i<9;i++){const a=i/9*TAU,q=hsh3(i,3,9);seg([Math.cos(a)*4.2*k,5.4*k,Math.sin(a)*4.2*k],[Math.cos(a+.9)*5.6*k,(5.9+q)*k,Math.sin(a+.9)*5.6*k],.35*k,'thatch',3)}}
/* cairn: a waymarker of stacked stones, wide and rough at the foot, narrowing to a flat standing stone on top;
   k scales it (1 in the world, small for the icon) */
function cairnM(k=1){const L=[[0,4.3,7,1.9],[2.6,3.1,5,1.6],[4.9,1.9,4,1.35],[6.9,.9,3,1.1]];
 L.forEach(([y,rr,n,sz],l)=>{for(let i=0;i<n;i++){const a=i/n*TAU+l*.7,q=hsh3(i,l,11);
  E([Math.cos(a)*rr*k,(y+1.3)*k,Math.sin(a)*rr*k],[(sz+q*.35)*k*1.25,(sz*.8+q*.25)*k,(sz+(1-q)*.3)*k],Ry(a+q),q>.55?'mstone':'stone',1+((i+l)%5),pc=>[null,(hsh3(pc[0]*.9|0,pc[1]*.9|0,pc[2]*.9|0)-.5)*.25])}
  if(l<3){const q=hsh3(9,l,3);E([0,(y+1.6)*k,0],[sz*1.1*k,sz*.85*k,sz*1.1*k],Ry(q*3),'stone',6)}});
 /* the capstone: a flat slab stood on end */
 E([0,10.6*k,0],[1.5*k,2.4*k,.75*k],Ry(.3),'mstone',3)}
/* Stretched hide, with a flat arched doorway on the +x face. The entrance, seams
   and ochre band are all surface colour, so they never change the silhouette. */
function tentM(k=1){
 const cx=-8,H=30,R=13.6,slope=R/H;
 const skin=pc=>{
  const x=pc[0]/k-cx,y=pc[1]/k,z=pc[2]/k,a=Math.atan2(z,x);
  const door=Math.hypot(z,Math.max(0,y-9)*.75);
  if(x>0&&door<4.6)return door<3.9?['eye',-.4]:['belt',.06];
  const seam=a*8/TAU+.5+.025*Math.sin(y*.42+2*a),panel=Math.floor(seam),u=seam-panel;
  const shade=.08*(hsh(panel,19)-.5)+.055*Math.sin(x*.47+y*.18)*Math.cos(z*.38);
  if(y<1.1)return['belt',.12];
  if(Math.abs(y-8.4-.35*Math.sin(3*a))<.8)return['ochre',shade];
  if(y<24&&Math.min(u,1-u)<.045)return[null,shade-(Math.floor(y*.55)%2?.18:.09)];
  return[null,shade]};
 /* Each overlapping section is tangent to the same cone. Deep sections keep
    the surface normals nearly continuous instead of forming horizontal ridges. */
 for(let i=0;i<18;i++){
  const y=.7+i*1.57,r=R-y*slope,b=Math.min(3+y*.55,(H-y)*.92);
  const s=(r+Math.sqrt(r*r+4*slope*slope*b*b))*.5,w=Math.sqrt(r*s);
  E(scl([cx,y-slope*b*b/s,0],k),scl([b,w,w],k),Rz(PI/2),'leather',1,skin)}
 for(let i=0;i<6;i++){
  const a=i*TAU/6+.17,h=37+3*hsh(i,6),pole=(d,y)=>scl([cx+d*Math.cos(a),y,d*Math.sin(a)],k);
  seg(pole(2.2,23),pole(-3.6,h),.74*k,'woodE',3)}
 E(scl([cx,28,0],k),scl([1.9,1,1.9],k),ID,'cord',3)}
/* the lean-to: two forked uprights at the open front with a ridge pole lashed across them, rafters from the ridge back
   down to the ground, fresh fronds laid over them in overlapping rows, and dry grass for bedding underneath. The open
   side faces +x. k scales it (1 in the world, small for the icon) */
function leanM(k=1){const F=6*k,B=-22*k,H=16*k,W=18*k,v=(x,y,z)=>[x,y,z];
 for(const s of[-1,1]){const z=W*s;seg(v(F,0,z),v(F+.6*k,H+2*k,z),1.4*k,'wood',1,barkPat);
  seg(v(F+.6*k,H+1*k,z),v(F+1.8*k,H+4*k,z+s*.6*k),.55*k,'wood',1);seg(v(F+.6*k,H+1*k,z),v(F-.7*k,H+3.6*k,z-s*.5*k),.5*k,'wood',1)}
 seg(v(F+.6*k,H+.8*k,-W-4*k),v(F+.6*k,H+.8*k,W+4*k),1.05*k,'bark',2);
 const L=Math.hypot(F-B,H),ux=(B-F)/L,uy=-H/L,nx=uy,ny=-ux;
 /* rafters: from just past the ridge down to the ground at the back; the outer two show at the sides */
 for(let i=0;i<5;i++){const z=-W+1.5*k+i*(W*2-3*k)/4;seg(v(F+2.6*k*-ux*.6,H+2.2*k,z),v(B,0,z+(i%2?1:-1)*.6*k),.7*k,'wood',3)}
 /* thatch: straw tied in thin bundles laid side by side down the slope, in three courses; each course overlaps the top
    of the one below it, the bottom ends are uneven, and a roll of straw caps the top edge */
 for(let r=2;r>=0;r--){const t0=r*(L-2*k)/3,t1=(r+1)*(L-2*k)/3+3*k,off=(1.5+(2-r)*.85)*k;
  for(let zz=-W+.8*k,i=0;zz<=W-.8*k;zz+=1.75*k,i++){const h=hsh3(i,r,11),e=t1+(r===2?(h-.3)*3.2*k:(h-.5)*1.4*k),zj=zz+(h-.5)*.5*k,
   a=v(F+ux*t0+nx*off,H+uy*t0+ny*off,zj),b=v(F+ux*e+nx*off,H+uy*e+ny*off,zj),sh=(h-.5)*.9+(r===1?-.15:0);
   seg(a,b,1.2*k,h>.9?'cord':'thatch',4+r%2,pc=>[null,sh+(hsh3(pc[0]*2|0,pc[1]*2|0,pc[2]*2|0)-.5)*.35])}}
 seg(v(F+1*k+nx*2.6*k,H+ny*2.6*k,-W-1.5*k),v(F+1*k+nx*2.6*k,H+ny*2.6*k,W+1.5*k),2.1*k,'thatch',5,pc=>[null,(Math.sin(pc[2]/k*1.4)>.4?-.35:0)+(hsh3(pc[0]*2|0,pc[1]*2|0,pc[2]*2|0)-.5)*.3]);
 E(v(-4*k,.5*k,0),[8*k,.55*k,W*.75],ID,'fiber',6)}
/* the storage basket: a woven chest. Rows of reed laid round its four sides, each row a shade lighter or darker than the
   next, with stakes up the corners; a lid of reeds laid side by side that overhangs the box, bound round its edge with
   cord, and a cord loop and wooden toggle at the front to hold it shut. The front faces +x. k scales it (1 in the world,
   smaller for the icon); lid is how far the lid is lifted (0 shut, 1 open: it swings up on a hinge along the back edge);
   rot turns the whole chest (for the icon) */
function basketM(k=1,lid=0,rot=0){const rows=5,cr=Math.cos(rot),sr=Math.sin(rot),
  v=(x,y,z)=>[(x*cr-z*sr)*k,y*k,(x*sr+z*cr)*k],
  la=lid*1.9,ca=Math.cos(la),sa=Math.sin(la),hx=-9.2,hy=11,
  /* a point on the lid, swung up about the hinge */
  lv=(x,y,z)=>{const dx=x-hx,dy=y-hy;return v(hx+dx*ca-dy*sa,hy+dx*sa+dy*ca,z)};
 for(let r=0;r<rows;r++){const y=1+r*1.9,sh=r%2?.15:-.45,pat=pc=>[null,sh+(Math.sin((pc[0]+pc[2])/k*1.6+r*2)>.6?-.25:0)];
  seg(v(-8,y,-5.6),v(8,y,-5.6),1.05*k,'cord',1,pat);seg(v(-8,y,5.6),v(8,y,5.6),1.05*k,'cord',1,pat);
  seg(v(-8,y,-5.6),v(-8,y,5.6),1.05*k,'cord',1,pat);seg(v(8,y,-5.6),v(8,y,5.6),1.05*k,'cord',1,pat)}
 for(const sx of[-1,1])for(const sz of[-1,1])seg(v(sx*8,0,sz*5.6),v(sx*8,rows*1.9+.6,sz*5.6),1.2*k,'wood',2,barkPat);
 /* the dark inside, seen when the lid is up */
 E(v(0,4.8,0),[7.6*k,4.3*k,5.2*k],Ry(-rot),'hideD',9);
 for(let x=-8,n=0;x<=8;x+=1.6,n++)seg(lv(x,11.6,-6.4),lv(x,11.9,6.4),1.05*k,'thatch',3,pc=>[null,(n%2?-.35:.12)]);
 for(const z of[-6.6,6.6])seg(lv(-9,10.8,z),lv(9,10.8,z),1.15*k,'cord',4);for(const x of[-9,9])seg(lv(x,10.8,-6.6),lv(x,10.8,6.6),1.15*k,'cord',4);
 /* the loop hangs from the lid's front edge and goes up with it; the toggle stays on the box */
 const Lp=[];for(let a=0;a<=6;a++){const t=a/6*PI;Lp.push(lv(9.4+Math.sin(t)*1.6,10.6+Math.cos(t)-a*.45,0))}chain(Lp,Lp.map(()=>.55*k),'bark',5);
 seg(v(9.8,7.6,-1.4),v(9.8,7.6,1.4),.7*k,'wood',5)}
/* your things, rolled up in a hide and tied with cord, a tool handle sticking out */
function bundleM(){E([0,4,0],[8,4.2,6],ID,'leather',1);E([-2,7.4,.6],[4.6,2.2,3.8],ID,'leather',1);ball([4.6,6.6,-2.4],1.6,'leather',1);
 for(const z of[-3.2,2.8])seg([-7.6,4.4,z],[7.6,4.4,z],.8,'cord',2);seg([2,6,-1.6],[9.6,13.6,-5],1,'wood',3,barkPat);E([10,14.2,-5.2],[2.2,1.4,1.2],ID,'stone',3);
 seg([-3,6.4,2.4],[-9.4,11.8,6],.8,'wood',4,barkPat)}
function spitM(raw){for(const z of[-7.5,7.5]){seg([0,0,z],[0,10.4,z],.55,'wood',1);seg([0,10,z],[-1.3,12.6,z],.42,'wood',1);seg([0,10,z],[1.3,12.6,z],.42,'wood',1)}
 seg([0,11.3,-9.5],[0,11.3,9.5],.42,'wood',2);E([0,10.6,-.6],[2.5,2.5,3.6],ID,raw?'raw':'cook',3);seg([0,10.9,2.6],[0,10.9,5.2],.55,'bone',4);ball([0,11.2,5.4],.8,'bone',4)}
/* gate doors: upright barked sticks, slightly uneven, lashed with cord to
   stick crossbars and a diagonal brace. T: the tall gate, used when a log or stone wall meets it: taller posts
   and tall sticks with a third crossbar */
function gateM(o,T=0){const th=o*1.35,H=T?23.5:15,D=T?20:10.6,RL=T?[3.4,11.7,18]:[3.4,8.8];for(const s of[-1,1]){const z=11.2*s,pt=s>0?2:1,dp=s>0?12:11,dir=[Math.sin(th),0,-s*Math.cos(th)];
  seg([0,0,z],[0,H,z],T?1.9:1.7,'wood',pt,barkPat);ball([0,H+.6,z],T?1.6:1.45,'woodE',pt);
  /* thin crooked sticks with gaps between: each bends a little at a knot and some have a twig stub */
  for(let k=0;k<7;k++){const h=hsh3(k,s>0?3:5,T),c=scl(dir,1.5+k*1.45),top=D+(h-.5)*2.4,b=[c[0],.6,z+c[2]],m=add(b,[(h-.5)*.6,(top-.6)*(.4+h*.2),(hsh3(k,7,1)-.5)*.6]),t=[c[0]+(hsh3(k,2,9)-.5)*.5,top,z+c[2]+(h-.5)*.5];
   chain([b,m,t],[.38,.34,.26],'wood',dp);if(h>.6){const tw=add(m,[0,1.4,0]);seg(add(m,[0,.6,0]),add(tw,scl(dir,.9)),.18,'wood',dp)}}
  const fx=[.55,0,0];for(const y of RL){seg(add(add([0,y,z],scl(dir,.8)),fx),add(add([0,y+.3,z],scl(dir,10.6)),fx),.32,'woodE',dp);for(let k=0;k<7;k+=2){const c=scl(dir,1.5+k*1.45);E(add([c[0],y,z+c[2]],fx),[.3,.45,.45],ID,'cord',dp)}}
  for(let i=0;i+1<RL.length;i++)seg(add(add([0,RL[i],z],scl(dir,1.4)),fx),add(add([0,RL[i+1],z],scl(dir,9.8)),fx),.3,'woodE',dp)}}
/* one half of the big gate: a stout post at one end (s) and a door of poles a tile long, reaching to the middle */
function bgateM(o,s){const th=o*1.5,z=11.2*s,dir=[Math.sin(th),0,-s*Math.cos(th)],at=(q,y,x=0)=>[dir[0]*q+x,y,z+dir[2]*q];
 seg([0,0,z],[0,25,z],2.5,'wood',1,barkPat);ball([0,25.4,z],2.2,'woodE',1);for(const y of[4.6,17.2])seg([0,y,z-1.2],[0,y,z+1.2],2.8,'cord',1);
 for(let k=0;k<7;k++){const h=hsh3(k,s>0?3:5,2),q=3.4+k*2.85,top=18.6+(h-.5)*2.6;chain([at(q,.8),at(q+(h-.5)*.5,top*.5),at(q+(hsh3(k,2,9)-.5)*.5,top)],[.98,.92,.8],'wood',11);E(at(q+(hsh3(k,2,9)-.5)*.5,top+.1),[.8,.3,.8],ID,'woodL',11)}
 const f=1.15;for(const y of[4.6,10.8,17.2]){seg(at(1.6,y,f),at(21.2,y+.2,f),.78,'woodE',11);for(let k=0;k<7;k+=2)E(at(3.4+k*2.85,y,f+.1),[.62,.95,.95],ID,'cord',11)}
 seg(at(2.6,5,f+.3),at(20.4,16.8,f+.3),.72,'woodE',11)}
/* eggs: an upright oval with speckles; cooked, it is roasted brown. A nest: a low ring of earth with twigs and
   leaves pressed into it, a hollow lined with leaves in the middle. Shell: the broken halves left after hatching */
const eggPat=pc=>[vn3(pc[0]*.9,pc[1]*.9,pc[2]*.9)>.66?'eggS':null,(hsh3(pc[0]*3|0,pc[1]*3|0,pc[2]*3|0)-.5)*.08];
function eggM(ck){E([0,4,0],[3.1,4.1,3.1],ID,ck?'cook':'egg',1,ck?null:eggPat)}
/* the quetzalcoatlus's: tall and blue-green, blotched dark at the big end */
function qeggM(){E([0,5.4,0],[3.9,5.9,3.9],ID,'qegg',1,pc=>[vn3(pc[0]*.7,pc[1]*.7,pc[2]*.7)>.74-.034*pc[1]?'qeggS':null,(hsh3(pc[0]*3|0,pc[1]*3|0,pc[2]*3|0)-.5)*.08])}
function shellM(){E([.4,1.3,.2],[3,1.6,3],Rx(.3),'egg',1,eggPat);E([-3.3,1.1,-1.5],[2.1,1.3,2],m3(Rz(.9),Rx(-.4)),'egg',2,eggPat)}
function nestM0(){const r=mkR(55);E([0,.4,0],[9.5,1.2,9.5],ID,'mud',1);E([0,1.1,0],[6.4,.7,6.4],ID,'leaf',2);
 for(let i=0;i<15;i++){const a=i/15*TAU+r()*.2,rr=8.4+r()*1.2;E([Math.cos(a)*rr,1.8+r()*.7,Math.sin(a)*rr],[3.2+r(),2.1+r()*.6,2.6+r()],Ry(-a+r()*.4),'mud',3)}
 for(let i=0;i<11;i++){const a=r()*TAU,rr=8+r()*2.2,b=a+PI/2+(r()-.5);seg([Math.cos(a)*rr-Math.cos(b)*3,3.2+r(),Math.sin(a)*rr-Math.sin(b)*3],[Math.cos(a)*rr+Math.cos(b)*3,2.6+r(),Math.sin(a)*rr+Math.sin(b)*3],.35,'bark',4)}
 for(let i=0;i<9;i++){const a=r()*TAU,rr=6.5+r()*3;E([Math.cos(a)*rr,3+r()*.5,Math.sin(a)*rr],[1.8,.35,1],m3(Ry(r()*TAU),Rz(.3)),'leaf',5)}}
/* bones: what is left of a stripped carcass: a curving spine and tail, a rack of ribs, the skull and jaw, the hips and a
   few leg bones lying loose. Built for a mid-sized animal and scaled to each kind when drawn */
function boneM(){chain([[-13,1.1,1.6],[-9,1.4,1],[-5,1.8,.4],[-1,2.2,0],[3,2.2,0],[6.5,2.5,-.6],[9,3,-1.6]],[.35,.5,.75,.95,.95,.8,.7],'bone',1);
 for(let i=0;i<6;i++){const x=-1.4+i*1.35,h=4.8-Math.abs(i-2.2)*.6;for(const s of[-1,1])chain([[x,2.2,0],[x+.3,2.3+h*.5,s*h*.5],[x+.7,2.5+h*.85,s*h*.22]],[.4,.32,.2],'bone',2)}
 E([11.4,2.7,-2.1],[2.7,1.5,1.5],Ry(.3),'bone',3);E([10.9,1.1,-1.3],[2.3,.5,.9],Ry(.45),'bone',3);E([-3.6,2,0],[1.8,1.3,2.2],ID,'bone',4);
 seg([-3.8,.6,2.6],[0,.5,5.4],.55,'bone',5);seg([0,.5,5.4],[2.9,.5,7.3],.45,'bone',5);seg([-3.4,.6,-2.6],[-6.6,.5,-5],.55,'bone',6);seg([-6.6,.5,-5],[-8.6,.5,-7.8],.45,'bone',6);
 for(let i=0;i<5;i++)ball([-13.6-i*1.6,1-i*.1,1.9+i*.35],.45-i*.05,'bone',1)}
/* an arrow (flying or lying): a shaft with a knapped stone point and grass fletching; a planted torch: a stake with its
   fibre-wrapped head (the flame is a sprite) */
function arrowM(){seg([-6,0,0],[5,0,0],.32,'wood',1);chain([[5,0,0],[6.3,0,0],[7.6,0,0]],[.9,.55,.06],'stone',2);E([-5.2,0,0],[1.4,.95,.14],ID,'fiber',3);E([-5.2,0,0],[1.4,.14,.95],ID,'fiber',3)}
function torchPM(tar){seg([0,0,0],[0,9.6,0],.7,'wood',1,barkPat);if(tar){E([0,10.2,0],[1.65,1.9,1.65],ID,'tar',2);E([.9,8.5,.6],[.5,1.1,.5],ID,'tar',2)}else E([0,10.2,0],[1.25,1.5,1.25],ID,'fiber',2);ball([0,.25,0],1.1,'mud',3)}
function meatM(raw){seg([-3.6,1,0],[3,1,0],.6,'bone',1);ball([3.5,1.3,.55],.95,'bone',1);ball([3.5,1.3,-.55],.95,'bone',1);E([-1.2,1.95,0],[3.1,2.25,2.25],ID,raw?'raw':'cook',2)}
/* item icons */
/* tanning rack: two posts and two cross poles lashed into a frame, leaning back a little; a hide laced into it
   with cord. st 0: empty, 1: fur stretched on it, 2: cured leather */
function rackM(st,ic){const b0=PR.length,T=Rz(.22),p=v=>mv(T,v);for(const z of[-4.6,4.6]){seg(p([0,0,z]),p([0,13,z]),.55,'woodE',1);E(p([0,13.2,z]),[.6,.5,.6],ID,'woodE',1)}
 for(const y of[2.4,12])seg(p([0,y,-5.4]),p([0,y,5.4]),.45,'woodE',2);
 for(const y of[2.4,12])for(const z of[-4.6,4.6])E(p([0,y,z]),[.62,.62,.62],ID,'cord',2);
 if(st){const m=st===1?'fur':'leather',pat=st===1?pc=>[null,(hsh3(pc[0]*1.6|0,pc[1]*1.6|0,pc[2]*1.6|0)-.5)*.35]:pc=>[null,(hsh3(pc[0]*1.2|0,pc[1]*1.2|0,pc[2]*1.2|0)-.5)*.12];
  E(p([.15,7.2,0]),[.3,4.2,3.6],T,m,3,pat);for(const[y,z]of[[3.2,-3.9],[3.2,3.9],[11.2,-3.9],[11.2,3.9],[7.2,-4.2],[7.2,4.2]])seg(p([.15,y,z*.82]),p([0,y+(y>10?.8:y<4?-.8:0),z*1.1]),.16,'cord',4)}
 /* about chest-high on the player */
 if(!ic)for(let i=b0;i<PR.length;i++){const q=PR[i];q.c=scl(q.c,1.4);q.r=q.r.map(v=>v*1.4)}}
/* fish trap: a long woven cone of thin sticks, the tip bound with cord, hoops of withy woven round it;
   it lies on its side half in the water, mouth toward the sea. st 1: a fish or two inside */
/* farmland and its crops: a tilled plot of dark soil with raised furrows. st 0: bare; 1-3: wheat sprouting,
   growing, ripe gold; 4-5: a berry seedling, then a young bush */
function farmM(st){const b0=PR.length,sp=pc=>[null,(hsh3(pc[0]*.8|0,0,pc[2]*.8|0)-.5)*.25];E([0,.2,0],[10.4,.6,10.4],ID,'soil',1,sp);
 for(let i=0;i<4;i++){const z=-7.5+i*5;E([0,.9,z],[9.6,.7,1.5],ID,'soilL',1,sp)}
 if(st>=1&&st<=3){const h=st===1?3:st===2?8:12,m=st===3?'wheatY':'wheatG';for(let i=0;i<4;i++)for(let k=0;k<5;k++){const x=-7.6+k*3.8+(i%2)*.9,z=-7.5+i*5,lean=((i*5+k)%3-1)*.15;
   seg([x,1.2,z],[x+lean*h,1.2+h,z+.3],st===1?.45:.35,m,2);if(st>=2)E([x+lean*h,1.6+h,z+.3],[.55,st===3?1.6:1.1,.55],ID,st===3?'wheatH':'wheatG',3)}}
 if(st===4){for(const[x,z]of[[-3,-2],[3,2.5],[0,0]])E([x,2.2,z],[1.6,1.4,1.6],ID,'leaf',2)}
 if(st===5){E([0,4.5,0],[5,4,5],ID,'leaf',2,sp);for(const[x,y,z]of[[2.5,6.5,2],[-3,5,1.5],[1,3.8,-3.5]])ball([x,y,z],.8,'berry',3)}for(let i=b0;i<PR.length;i++){const q=PR[i];q.c=scl(q.c,1.45);q.r=q.r.map(v=>v*1.45)}}
/* saplings: a young tree (st 0-1) or palm (2-3), smaller then taller */
function sapM(st){const b0=PR.length,pl=st>=2,big=st%2===1,h=big?14:7;seg([0,0,0],[0,h,0],big?.9:.55,pl?'bark':'wood',1);
 if(pl){for(let i=0;i<5;i++){const a=i/5*TAU;seg([0,h,0],[Math.cos(a)*(big?6:3.5),h-(big?2:1),Math.sin(a)*(big?6:3.5)],big?.7:.45,'leaf',2)}}
 else{E([0,h+(big?3:1.5),0],[big?4.5:2.4,big?4:2.2,big?4.5:2.4],ID,'leaf',2);if(big)E([1.6,h+1,1.2],[2.6,2.2,2.6],ID,'leaf',2)}for(let i=b0;i<PR.length;i++){const q=PR[i];q.c=scl(q.c,1.7);q.r=q.r.map(v=>v*1.7)}}
/* drying rack: two crossed-pole A-frames lashed at the top hold a ridge pole; strips of meat or fish hang
   from it. st 0 empty, 1 drying (raw red), 2 dried (dark), 3 some of each */
function dryM(st,ic){const b0=PR.length;for(const z of[-7,7]){seg([-4.5,0,z],[1.2,16,z],.6,'woodE',1);seg([4.5,0,z],[-1.2,16,z],.6,'woodE',1);E([0,13.8,z],[.9,.9,.9],ID,'cord',2)}
 seg([0,13.9,-9],[0,13.9,9],.55,'wood',1);
 if(st)for(let i=0;i<6;i++){const z=-5+i*2,wet=st===1||(st===3&&i%2===0),len=6+(i*7%3);seg([0,13.5,z],[i%2?.4:-.4,13.5-len,z],wet?.7:.55,wet?'raw':'jerky',3);E([0,13.6,z],[.35,.5,.35],ID,'cord',4)}
 if(!ic)for(let i=b0;i<PR.length;i++){const q=PR[i];q.c=scl(q.c,1.5);q.r=q.r.map(v=>v*1.5)}}
/* rain catcher: a hide stretched into a bowl between four stakes, tied at the corners; rain pools in it.
   st 0 empty, 1 some water, 2 full */
function rainM(st,ic){const b0=PR.length,C=[[-5,-5],[5,-5],[-5,5],[5,5]];
 for(const[x,z]of C){seg([x*.8,0,z*.8],[x*1.35,13,z*1.35],.6,'woodE',1);E([x*1.13,8.2,z*1.13],[.8,.8,.8],ID,'cord',2)}
 E([0,5.4,0],[5.8,3.4,5.8],ID,'leather',1,pc=>[null,(hsh3(pc[0]*.7|0,pc[1]*.7|0,pc[2]*.7|0)-.5)*.22]);
 for(const[x,z]of C)seg([x*1.13,8.2,z*1.13],[x*.75,7.4,z*.75],.4,'leather',1);
 E([0,8,0],[5.2,.45,5.2],ID,'hideD',2);if(st)E([0,st===2?8.25:7.9,0],[st===2?4.4:3,.35,st===2?4.4:3],ID,'water',3);
 if(!ic)for(let i=b0;i<PR.length;i++){const q=PR[i];q.c=scl(q.c,1.45);q.r=q.r.map(v=>v*1.45)}}
/* sitting log: a thick log on its side, chocked by two stones, its top hewn flat and worn smooth */
function seatM(ic){const b0=PR.length;seg([0,3.2,-10],[0,3.2,10],3.3,'bark',1,barkPat);for(const z of[-10.1,10.1])E([0,3.2,z],[2.9,2.9,.5],ID,'woodL',2);
 E([0,6.15,0],[1.6,.35,8.6],ID,'wood',3);for(const z of[-6,6])E([3.4,1,z],[1.5,1.1,1.6],ID,'stone',4);
 if(!ic)for(let i=b0;i<PR.length;i++){const q=PR[i];q.c=scl(q.c,1.2);q.r=q.r.map(v=>v*1.2)}}
/* firewood pile: split logs stacked crosswise between two pairs of stakes on a pair of base poles; st 0-4 is how
   full it is */
function fwpM(st,ic){const b0=PR.length;for(const x of[-4.6,4.6])seg([x,.8,-10],[x,.8,10],1,'woodE',1);for(const z of[-10.5,10.5])for(const x of[-5.6,5.6])seg([x,0,z],[x*1.05,13,z],.6,'woodE',1);
 for(let r=0;r<st*2;r++){const y=2.6+r*2.4,n=4,o=(r%2)*1.2;for(let i=0;i<n;i++){const z=-7.8+i*5.2+o,q=hsh3(i,r,3);seg([-5.2,y,z],[5.2,y,z+(q-.5)*.6],1.15,q>.5?'wood':'bark',2+(i+r)%3,barkPat);E([5.3,y,z],[.3,1.05,1.05],ID,'woodL',2+(i+r)%3)}}
 if(!ic)for(let i=b0;i<PR.length;i++){const q=PR[i];q.c=scl(q.c,1.2);q.r=q.r.map(v=>v*1.2)}}
/* crafting bench: four corner posts lashed with cord, a wide top of split logs laid side
   by side at the player's waist height, crossbars low on the legs, and the work on top: a flint, a hammerstone, a scrap of
   hide and a few sticks */
function benchM(k=1){const v=(x,y,z)=>[x*k,y*k,z*k],T=12.5,X=14,Z=8;
 for(const x of[-X+1.3,X-1.3])for(const z of[-Z+1.2,Z-1.2]){seg(v(x,0,z),v(x,T-.6,z),1.05*k,'woodE',1);E(v(x,T-1.6,z),[1.25*k,.6*k,1.25*k],ID,'cord',1)}
 for(const z of[-Z+1.2,Z-1.2])seg(v(-X+1.3,4.2,z),v(X-1.3,4.2,z),.6*k,'woodE',1);
 for(let i=0;i<6;i++){const z=-Z+1.3+i*(2*Z-2.6)/5;seg(v(-X,T,z),v(X,T,z),1.45*k,'wood',2,barkPat);E(v(0,T+1,z),[X*.97*k,.3*k,.95*k],ID,'wood',2,pc=>[null,.12])}
 E(v(-4,T+1.7,1.5),[2.4*k,.6*k,1.5*k],Ry(.5),'flint',3);ball(v(1.5,T+2.2,-1.8),1.6*k,'stone',3);
 E(v(5.5,T+1.4,1.8),[3*k,.3*k,2.4*k],Ry(-.3),'leather',3);
 for(const z of[-3,-2.3])seg(v(-8,T+1.6,z),v(-1.5,T+1.6,z+.4),.38*k,'wood',4)}
function trapM(st,ic){const b0=PR.length,L=ic?9:13,rT=ic?.7:.5,rM=ic?4.4:3.4,y0=1.4,at=(u,a,r)=>[-L/2+u*L,y0+Math.sin(a)*r,Math.cos(a)*r],rr=u=>rT+(rM-rT)*u;
 for(let i=0;i<9;i++){const a=i/9*TAU;seg(at(-.03,a,rT*.6),at(1.08,a,rM*1.04),.24,'wood',1)}
 for(const u of[.22,.36,.5,.64,.78,.96]){const r=rr(u)+.15,n=12;for(let i=0;i<n;i++){const a0=i/n*TAU,a1=(i+1)/n*TAU;seg(at(u,a0,r),at(u+.012,a1,r),u>.9?.3:.22,'thatch',2)}}
 E([-L/2+.4,y0,0],[.9,.75,.75],ID,'cord',3);
 if(st){E([.8,y0-.6,.5],[2,.65,.5],Ry(.3),'fishI',4);E([-1.6,y0-.5,-.6],[1.7,.55,.45],Ry(-.4),'fishI',4)}
 if(!ic)for(let i=b0;i<PR.length;i++){const q=PR[i];q.c=scl(q.c,1.5);q.r=q.r.map(v=>v*1.5)}}
/* the tanning rack's icon: the frame turned to face you, so it fills the square */
/* the fish trap's icon: a shorter, fatter cone so it fills its slot */
function trapIcon(){const b0=PR.length,L=11,rT=.8,rM=4.6,at=(u,a,r)=>[-L/2+u*L,Math.sin(a)*r,Math.cos(a)*r],rr=u=>rT+(rM-rT)*u;
 E([L*.2,0,0],[L*.3,rM*.55,rM*.55],ID,'eye',1);
 for(let i=0;i<7;i++){const a=i/7*TAU+.3;seg(at(-.02,a,rT*.5),at(1.1,a,rM*1.05),.5,'wood',2)}
 for(const u of[.35,.68,.98]){const r=rr(u)+.25,n=12;for(let i=0;i<n;i++){const a0=i/n*TAU,a1=(i+1)/n*TAU;seg(at(u,a0,r),at(u,a1,r),.6,'thatch',3)}}
 E(at(-.02,0,0),[1.1,1.1,1.1],ID,'cord',4);xform(b0,[],m3(Ry(-PI/4),Rz(.45)),0,0)}
function rackIcon(){const b0=PR.length;rackM(1,1);xform(b0,[],Ry(PI/2),0,0)}
/* fish icons: side-on, a deep body tapering to a forked tail, a fin on the back, an eye.
   Raw: silver with a dark back and pale belly. Cooked: browned, with dark grill marks and charred fins */
function fishIcon(ck){const b0=PR.length,B=ck?'cook':'fishI',D=ck?'belt':'fishID';
 E([.3,4,0],[4.4,2.9,1.2],ID,B,1);E([.1,5.6,0],[3.6,1.3,1.05],ID,D,1);
 E([-3.6,4,0],[1.6,1.4,.8],ID,B,1);for(const s of[-1,1])E([-5.6,4+s*1.5,0],[2.1,1,.35],Rz(s*.8),D,2);
 E([-.6,7,0],[2.2,1,.3],Rz(-.3),D,2);E([-.8,1.2,0],[1.4,.6,.25],Rz(.3),D,2);E([1.6,3.2,1],[1.1,.5,.2],Rz(.4),D,2);
 E([3.1,4.6,1.05],[.7,.7,.3],ID,ck?'bone':'eye',3);E([4.6,3.6,.6],[.55,.2,.3],ID,D,3);
 if(ck)for(const x of[-2.2,-.4,1.4])E([x,4.1,1.15],[.35,2.4,.2],Rz(.35),'belt',3);
 for(let i=b0;i<PR.length;i++){const q=PR[i];q.c=scl(q.c,1.5);q.r=q.r.map(v=>v*1.5)}}
/* cooked egg: fried over-easy, a white, slightly uneven disc with crisp browned edges and a round yolk on top */
function eggFried(){E([0,4,-.3],[4.6,3.8,.3],ID,'cook',1);E([0,4,0],[4.2,3.4,.4],ID,'bone',1);E([1.7,5.3,0],[2.6,2.1,.4],ID,'bone',1);E([-1.9,2.8,0],[2.4,1.9,.4],ID,'bone',1);
 E([.3,4.2,.55],[1.7,1.6,1],ID,'yolk',2);E([-.2,4.8,1.3],[.45,.4,.3],ID,'bone',3)}
function mocIcon(hide){
 for(const side of[-1,1]){
  const x=side*2.55,y=side===1?1:0;
  E([x,y+1,1],[2.18,.8,3.8],ID,'belt',1);
  E([x,y+2,1],[2.14,1.65,3.72],ID,hide?'hideD':'armL',2);
  E([x,y+3,-.6],[2,hide?3.1:1.6,2.34],ID,hide?'hideD':'armL',2);
  const top=y+(hide?5.9:4);
  E([x,top,-.6],[2.32,hide?1:.5,2.56],ID,hide?'furL':'cord',3);
  E([x,top+.48,-.6],[1.5,.59,1.65],ID,'belt',4);
  for(const z of[1.9,2.8])seg([x-1,y+3.35,z],[x+1,y+3.35,z],.23,'cord',4)}}
function coatIcon(){const cp=pc=>[null,(hsh3(pc[0]*1.4|0,pc[1]*1.4|0,pc[2]*1.4|0)-.5)*.35];
 E([0,4.2,-.3],[3.6,5,1.3],ID,'furL',1,cp);E([0,8.6,.2],[4.4,1.7,1.7],ID,'furL',2,cp);for(const s of[-1,1])seg([s*4,8.4,0],[s*4.9,2.6,.3],1.25,'furL',3);
 for(const y of[6.3,4.3])E([0,y,1.05],[.35,.3,.3],ID,'cord',4)}
function armIcon(lv){const lp=pc=>[null,(Math.abs(((pc[1]*.9)%1+1)%1-.5)<.07?-.22:0)+(hsh3(pc[0]*1.3|0,pc[1]*1.3|0,pc[2]*1.3|0)-.5)*.12];
 E([0,4.4,0],[3.3,4.3,1.5],ID,'armL',1,lp);E([0,.6,0],[3.1,.6,1.35],ID,'belt',1);
 for(let i=0;i<4;i++)E([0,2.4+i*1.5,1.45],[.3,.25,.25],ID,'cord',2);
 for(const s of[-1,1])E([s*3.3,7.7,0],lv>1?[2,1.15,1.6]:[1.75,1,1.45],Rz(-s*.35),lv>2?'ihmr':lv>1?'skullB':'armL',3);
 if(lv>2){E([0,4.6,.9],[3.1,3.6,1.1],ID,'ihmr',4,pc=>[null,(hsh3(pc[0]*2|0,pc[1]*2|0,pc[2]*2|0)-.5)*.16]);for(const x of[-2,0,2])for(const y of[7,2.2])ball([x,y,2],.3,'miron',4)}
 else if(lv>1){seg([0,7,1.6],[0,1.8,1.55],.42,'skullB',4);
  for(let i=0;i<3;i++){const y=5.9-i*1.7,w=2.9-i*.15;for(const s of[-1,1]){const pts=[];for(let j=0;j<=4;j++){const th=.12+j*.36;pts.push([s*w*Math.sin(th),y+.6*(1-Math.cos(th)),1.55*Math.cos(th)+.15])}
   chain(pts,[.3,.34,.34,.32,.26],'skullB',4)}}}}
/* bow icon: just the bow, a tall curved stave, a light beige string from tip to tip (set a little in front of
   the stave so it shows its whole length) and a wrapped grip */
function bowM(z){const A=[-5.4,-5.4,0],B=[5.4,5.4,0],n=[.71,-.71,0],pts=[];for(let i=0;i<=10;i++){const t=i/10,o=Math.sin(PI*t)*4.8;pts.push([A[0]+(B[0]-A[0])*t+n[0]*o,A[1]+(B[1]-A[1])*t+n[1]*o,0])}
  chain(pts,[.35,.5,.65,.78,.86,.9,.86,.78,.65,.5,.35],'woodE',1);seg([A[0],A[1],z],[B[0],B[1],z],.6,'string',2);E(pts[5],[1.3,1.3,1.1],Rz(.785),'band',3)}
/* a bone tool's icon: its stone one with the head or point in bone */
const ironIc=f=>()=>{const b0=PR.length;f();for(let i=b0;i<PR.length;i++)if(PR[i].m==='blade'||PR[i].m==='stone'||PR[i].m==='flint'||PR[i].m==='bone')PR[i].m='ihmr'};
const boneIc=f=>()=>{const b0=PR.length;f();for(let i=b0;i<PR.length;i++)if(PR[i].m==='blade'||PR[i].m==='stone'||PR[i].m==='flint')PR[i].m='bone'};
/* a carved wooden bowl, its broth near the rim, one chunk (meat or fish) showing and a few herbs */
function brothBowl(liq,chunk,dec){E([0,2.4,0],[5.4,2.6,5.4],ID,'wood',1);E([0,1.1,0],[3.2,1.1,3.2],ID,'wood',1);
 E([0,4.75,0],[4.6,.35,4.6],ID,liq,2);E([1.3,5.1,.9],[1.4,.7,1.1],Ry(.6),chunk,3);for(const[x,z]of[[-1.8,1.2],[-.6,-2],[2.2,-1.4],[-2.4,-.6]])dec.push({p:[x,5.2,z],c:'#4e8a2a',b:1})}
/* a meteorite: a pitted, lumpy chunk of dark iron with rusty patches (k sizes it: small on the ground, big as an icon) */
/* a rock thrown out by the volcano: a rough black lump, still glowing in its cracks */
function erockM(){const pt=pc=>[vn3(pc[0]*.62+3,pc[1]*.62,pc[2]*.62)>.6?'lavaM':null,(hsh3(pc[0]*1.3|0,pc[1]*1.3|0,pc[2]*1.3|0)-.5)*.3];
 E([0,0,0],[4.6,4,4.2],Ry(.4),'volcR',1,pt);E([2.4,1.2,1],[2.6,2.4,2.4],Rz(.6),'volcR',1,pt);E([-2,-1,-1.6],[2.8,2.4,2.4],Ry(1.1),'volcR',1,pt)}
function meteorM(k=1){const pt=pc=>[hsh3(pc[0]*.9|0,pc[1]*.9|0,pc[2]*.9|0)>.74?'mrust':null,(hsh3(pc[0]*1.7|0,pc[1]*1.7|0,pc[2]*1.7|0)-.5)*.32];
 E([0,1.8*k,0],[2.8*k,1.9*k,2.4*k],Ry(.4),'miron',1,pt);E([1.4*k,1.3*k,.9*k],[1.6*k,1.4*k,1.5*k],Ry(-.5),'miron',2,pt);E([-1.3*k,1.1*k,-.8*k],[1.4*k,1.1*k,1.3*k],Ry(1.1),'miron',3,pt)}
/* a small meteor crater: a ragged rim of thrown-up earth, scorched dark on top */
function craterM(){const r=mkR(4417);for(let i=0;i<15;i++){const a=i/15*TAU+(r()-.5)*.35,d=13.5+r()*3,k=1.05+r()*.65;
 E([Math.cos(a)*d,1.1*k,Math.sin(a)*d],[3.4*k,1.5*k,2.4*k],Ry(-a),r()<.45?'ash':'soil',1+i%3,(pc)=>[null,(hsh3(pc[0]|0,pc[1]|0,pc[2]|0)-.5)*.2])}}
// Stagger the cobbles over a recessed mortar core. Keep the same stones in every flame frame.
function furnaceM(k=1,lit=false,phase=0){
 const block=(x,y,z,w,h,d,m,i,heat=0)=>E([x*k,y*k,z*k],[w*k,h*k,d*k],ID,m,i,heat?()=>[null,heat]:null);
 const rand=mkR(7331);
 function course(y,r,n,offset,gap=0,h=1.85){
  const step=(TAU-2*gap)/n;
  for(let i=0;i<n;i++){
   const a=gap+(i+offset)*step,d=r+rand()*.36-.18;
   const width=r*Math.tan(step/2)*(1.05+rand()*.12);
   E([Math.sin(a)*d*k,(y+rand()*.32-.16)*k,Math.cos(a)*d*k],
    [width*k,(h+rand()*.24)*k,(1.95+rand()*.38)*k],m3(Ry(-a),Rz((rand()-.5)*.32)),
    rand()<.38?'mstone':'stone',8+(i+Math.floor(y))%8,null,true)}}
 for(let r=0;r<5;r++){
  const y=1.8+r*3,w=8-r*.55,mouth=r===1||r===2;
  block(0,y,mouth?-1:0,w+.6,2,mouth?w-1:w+.6,'bstone',r+1);
  course(y,w,[9,7,6,8,7][r],mouth?.5:r===3?0:.5,mouth?.56:0)}
 block(0,6,5.9,4,3.1,.4,'ash',1);
 if(lit==='coals')block(0,4,7.6,3.5,.8,.7,'lavaM',5,.08);
 else if(lit){
  block(0,6.1,6.65,3.95,2.95,.65,'lavaM',5,.28);
  for(let i=-2;i<=2;i++){
   const h=2.1-Math.abs(i)*.45+((i+phase)&1)*.7;
   block(i*1.38,3.5+h,7.4,.89,h,.65,'lavaM',6,.57);
   block(i*1.38,4.35,8,.8,.95,.45,'lavaM',7,.92)}}
 block(0,16.8,0,4.5,3,4.5,'bstone',3);
 course(16.8,3.4,5,.5,0,1.95);
 course(19.8,4,6,0,0,1.35);
 block(0,20,0,3.7,.3,3.7,'bstone',1)}
const ICONM={
 kfurnace:()=>furnaceM(.55,true),
 shaped:()=>{for(let i=0;i<5;i++)E([i*1.7-3.4,i*1.7,0],[2.8-i*.44,1.7,.85],Rz(-.72),'bone',i+1)},
 ingot:()=>{for(let i=0;i<3;i++)E([0,1+i*1.1,0],[5-i*.35,.75,2.7-i*.3],ID,'ihmr',i+1)},
 hide:()=>{E([0,4,0],[3.7,3.4,.7],ID,'leather',3);for(const x of [-1,1])for(const y of [-1,1])E([x*3.6,4+y*3.3,0],[2.2,1,.7],Rz(x*y*.72),'leather',2);seg([0,1,.8],[0,7,.8],.65,'wood',2)},
 miron:()=>meteorM(1.5),
 /* the new food icons, baked like the rest: a domed round flatbread with toasted spots; a carved wooden bowl
    of broth (a chunk of meat, or of fish, and green herbs); a heap of bone meal with a bone fragment; a water drop */
 /* two thin, wide flatbreads stacked a little askew, the top one
    with a few soft scorch patches, slightly irregular edges */
 cake:dec=>{E([0,1.3,0],[5,1.6,4.7],ID,'bread',1);E([0,2.7,0],[5.6,.85,5.1],ID,'cook',1);
  E([0,3.5,0],[5.4,1.45,5],ID,'bread',2);
  for(let i=0;i<16;i++){const a=TAU*i/16;ball([5.1*Math.cos(a),3.3,4.7*Math.sin(a)],.88,'bread',1)}
  for(const x of[-2,0,2])for(const z of[-1,0,1])dec.push({p:[x+z*.35,5-.04*x*x,z],c:'#743b20',b:1})},
 flatbread:dec=>{E([-.6,.55,.5],[6,.55,4.6],Ry(.2),'bread',1);E([.5,1.5,-.4],[5.8,.55,4.4],Ry(-.35),'bread',2);E([1.6,1.55,1.6],[1.5,.5,1.1],Ry(-.35),'bread',2);
  for(const[x,z]of[[-1.4,-.8],[1.8,-1.2],[.2,1.4]])for(const[u,v]of[[0,0],[.5,.2],[-.3,.4]])dec.push({p:[x+u,2.15,z+v],c:'#c48a40',b:1})},
 broth:dec=>{brothBowl('brothA','cook',dec)},fbroth:dec=>{brothBowl('brothF','fishI',dec)},
 bmeal:()=>{E([0,1.5,0],[4.8,1.6,4.2],ID,'meal',1);E([.3,2.9,.2],[3,1.5,2.7],ID,'meal',1);E([.5,4,.3],[1.5,.9,1.4],ID,'meal',1);
  seg([3.4,.9,-3],[6.2,1.6,-4.2],.6,'bone',2);ball([6.5,1.7,-4.6],.85,'bone',2);ball([6.6,1.9,-3.7],.8,'bone',2)},
 water:dec=>{ball([0,2.9,0],2.8,'drop',1);E([0,5.3,0],[1.9,2.1,1.9],ID,'drop',1);E([0,7.2,0],[.95,1.4,.95],ID,'drop',1);E([0,8.6,0],[.4,.8,.4],ID,'drop',1);
  dec.push({p:[-1.4,4.4,1.6],c:'#eaf8ff',b:2})},
 /* sticks: a small bundle of thin branches tied with grass, a twig forking off one */
 wood:()=>{for(const[y,z,a]of[[1.2,1.4,.05],[1.6,-.4,-.06],[2.6,.6,.12],[3.2,-1.2,-.1],[2.1,-2,.08]]){const d=[Math.cos(a),Math.sin(a),0];seg(add([0,y,z],scl(d,-5.6)),add([0,y,z],scl(d,5.6)),.62,'wood',1,barkPat);E(add([0,y,z],scl(d,5.7)),[.3,.62,.62],ID,'woodE',2)}
  seg([2.4,3.1,-1.2],[4.6,5.4,-1.2],.4,'wood',3);E([-1.6,2.1,0],[.6,1.9,2.9],ID,'fiber',4)},
 /* logs: two thick split logs, ends showing the pale rings */
 log:()=>{for(const[y,z,r]of[[2.2,1.6,2.1],[2.2,-2.6,1.9],[5.6,-.5,2]]){seg([-5.2,y,z],[4.6,y,z],r,'wood',1,barkPat);E([4.9,y,z],[.45,r*.95,r*.95],ID,'woodL',2);E([5.2,y,z],[.2,r*.35,r*.35],ID,'woodE',3)}},
 stone:()=>{E([0,2.8,0],[5.2,3.3,4.4],Ry(.5),'stone',1,stonePat(0),1);E([3.6,1.5,2.8],[2.2,1.6,2],Ry(1),'stone',2,stonePat(0),1)},
 berry:()=>{ball([0,2.2,1.8],2.3,'berry',1);ball([1.8,2.2,-1.2],2.3,'berry',2);ball([-1.6,2.4,-1],2.3,'berry',3);ball([.2,5.2,0],2.1,'berry',4);E([-1.2,7.4,0],[2.6,.5,1.3],Rz(.4),'bush',5)},
 coco:dec=>{ball([0,3.6,0],3.8,'coco',1,pc=>[null,(hsh3(pc[0]*2|0,pc[1]*2|0,pc[2]*2|0)-.5)*.2]);for(const o of[[2.6,5.6,1.4],[3.4,4.6,0],[2.6,5.6,-1.4]])dec.push({p:o,c:'#1a0e06',b:2})},
 raw:()=>meatM(1),meat:()=>meatM(0),egg:()=>{E([0,3.6,0],[2.9,3.8,2.9],Rz(-.18),'egg',1,eggPat)},cegg:()=>{const b=PR.length;eggFried();xform(b,[],Rx(-PI/2),0,0);for(let i=b;i<PR.length;i++){const q=PR[i];q.c=scl(q.c,1.5);q.r=q.r.map(v=>v*1.5)}},
 club:()=>{seg([-4.6,-5.6,0],[1.4,2.6,0],.8,'wood',1);E([3,4.8,0],[2,3.4,1.9],Rz(-.62),'wood',2);for(const o of[[2,6.6,1],[4.4,4.2,.8],[2.6,3.6,-1.2]])ball(o,.8,'woodE',3)},
 /* stone knife: a thick pale wooden handle about half the length, a brown leather binding at the
    join, and a knapped flint blade as wide as the handle at its base, tapering evenly to a point */
 knife:()=>{const d=nrm([1,1,0]),R=cols(d,[-d[1],d[0],0],[0,0,1]),at=t=>scl(d,t);
  seg(at(-7),at(-.6),1.3,'woodE',1);E(at(-7.1),[.4,1.25,1.25],R,'wood',1);
  seg(at(-1.2),at(.8),1.6,'leather',2);for(const t of[-.8,-.1,.5])E(at(t),[.22,1.68,1.68],R,'cord',2);
  for(let i=0;i<9;i++){const t=i/9,w=2.4*(1-t)+.15;E(at(1.3+t*9.6),[.8,w,.45],R,'flint',3,(pc)=>[null,(hsh3(pc[0]*2|0,pc[1]*2|0,pc[2]*2|0)-.5)*.22])}},
 bclub:()=>{const d=nrm([1,1,0]),at=t=>scl(d,t);seg(at(-7),at(-1.6),.85,'wood',1);for(const t of[-2.2,-1.4])E(at(t),[.3,1.05,1.05],cols(d,[-d[1],d[0],0],[0,0,1]),'cord',2);
  seg(at(-1.4),at(5.6),1.05,'bone',3);for(const s of[-1,1]){ball(add(at(6.2),[-s*.9,s*.9,0]),1.2,'bone',4);ball(add(at(-1.6),[-s*.7,s*.7,0]),.85,'bone',4)}},
 /* bone knife: a long, pale, smooth blade with a gently curved back tapering to a point, the grip
    wound with yellowish sinew */
 bknife:()=>{const d=nrm([1,1,0]),R=cols(d,[-d[1],d[0],0],[0,0,1]),at=t=>scl(d,t);seg(at(-7.6),at(-.6),1.15,'fiber',1);for(const t of[-6.6,-5,-3.4,-1.8])E(at(t),[.25,1.22,1.22],R,'cord',2);
  for(let i=0;i<10;i++){const t=i/10,w=1.7*Math.sqrt(Math.max(0,1-t*t*.92))+.1;E(add(at(.2+t*10),scl([-d[1],d[0],0],(1-t)*.25)),[.75,w,.4],R,'bone',3)}},
 barrow:()=>{for(const[s2,pt]of[[1,1],[-1,2]]){const a=[-4.4*s2,-5,0],b=[3.4*s2,4,0],d=nrm(sub(b,a));seg(a,b,.48,'woodE',pt);
   chain([b,add(b,scl(d,1.6)),add(b,scl(d,3.2))],[1.2,.75,.08],'bone',3);const f=add(a,scl(d,.9));E(f,[.5,1.6,.16],Rz(Math.atan2(d[1],d[0])-PI/2+.5),'fiber',4);E(f,[.5,1.6,.16],Rz(Math.atan2(d[1],d[0])-PI/2-.5),'fiber',4)}},
 axe:()=>{seg([-3.5,-4,0],[3,6,0],.8,'wood',1);E([3.6,4.6,0],[2.8,2,.8],cols(nrm([.84,-.55,0]),nrm([.55,.84,0]),[0,0,1]),'blade',2,null,1)},
 heal:()=>{E([0,3,0],[3.6,3,2.8],ID,'leaf',1,leafPat);for(const a of[-.9,.9])E([a*1.6,5.4,0],[1.6,1.4,.7],Rz(a*.9),'leaf',2,leafPat);
  seg([-3.4,3.6,1.2],[3.4,3.6,1.2],.5,'cord',3);seg([0,3.6,1.7],[0,7.2,.4],.4,'cord',3);ball([-.9,6.5,.8],1,'berry',4);ball([1,6.3,.6],.95,'berry',4);ball([.1,7.2,.2],.85,'berry',4)},
 kfire:()=>{for(let i=0;i<6;i++){const a=i/6*TAU;ball([Math.cos(a)*4.2,1.2,Math.sin(a)*4.2],1.4,'stone',1,stonePat(0),1)}seg([-3,1.6,-1.2],[3,2.4,1.2],.85,'wood',2,barkPat);seg([-3,1.6,1.2],[3,2.4,-1.2],.85,'wood',3,barkPat)},
 /* spike wall: four sharpened stakes fanning out, pale where they were whittled to long points, over a lashed crossbar */
 klean:()=>leanM(.34),ktent:()=>tentM(.34),
 kbasket:()=>basketM(.62,0,-.785),
 klogw:()=>{for(let i=0;i<4;i++){const x=-5.1+i*3.4,h=7.4+(i%2)*.6;seg([x,0,0],[x,h,0],1.55,'wood',1+i,barkPat);E([x,h+.1,0],[1.45,.35,1.45],ID,'woodL',1+i)}for(const y of[2.4,5.4])seg([-6.8,y,1.4],[6.8,y,1.4],.4,'cord',5)},
 kcairn:()=>cairnM(.62),knbox:()=>nboxM(.62),kstonew:()=>{for(let r=0;r<3;r++){const n=3+(r%2),w=13/n;for(let i=0;i<n;i++){const q=hsh3(i,r,5);E([-6.5+w*(i+.5),1.3+r*2.6,0],[w*.55,1.45+q*.2,1.6],ID,q>.5?'mstone':'stone',1+((i+r)%4))}}},
 kspike:()=>{for(let i=0;i<4;i++){const x=-5.1+i*3.4,lean=(i-1.5)*.55,h=6.6+(i%2?1.4:0),t=[x+lean*2.2,h,.8];seg([x,0,-.8],t,1.1,'wood',1+i,barkPat);
  chain([t,add(t,[lean*.9,1.8,.4]),add(t,[lean*1.6,3.8,.7])],[1,.6,.08],'woodE',1+i)}seg([-6.6,2.4,-.5],[6.6,2.4,-.5],.6,'band',5)},
 /* gate: two dark posts with knobbed tops framing a door of pale planks, held by two rails and a diagonal brace */
 kbgate:()=>{for(const s of[-1,1]){seg([s*7.2,0,0],[s*7.2,10.6,0],1.25,'wood',1,barkPat);ball([s*7.2,11,0],1.1,'woodE',1);
  for(let i=0;i<4;i++){const x=s*(1+i*1.55);seg([x,.5,0],[x,7.6+((i*7)%3-1)*.4,0],.62,'wood',2+(i%2))}for(const y of[2,6.2])seg([s*.6,y,.8],[s*6.8,y,.8],.42,'woodE',4);seg([s*6.4,2.2,1],[s*1,6,1],.4,'woodE',4)}},
 kgate:()=>{for(const s of[-1,1]){seg([s*5.8,0,0],[s*5.8,9.4,0],1.15,'wood',1,barkPat);ball([s*5.8,10,0],1.05,'woodE',1)}
  /* stick door: thin crooked sticks with gaps, cord ties, light crossbars and a brace, like the gate in the world */
  for(let i=0;i<5;i++){const x=-3.8+i*1.9,h=7.2+((i*7)%3-1)*.6,b=[x,.6,0],m=[x+((i*3)%3-1)*.3,3.8,0],t=[x+((i*5)%3-1)*.25,h,0];chain([b,m,t],[.6,.55,.45],'wood',2+(i%3));if(i===1||i===3)seg([m[0],4.4,0],[m[0]+.9,5.6,0],.3,'wood',2)}
  for(const y of[2.2,6])seg([-4.7,y,.8],[4.7,y+.15,.8],.45,'woodE',6);seg([-3.6,2.2,.9],[3.6,6,.9],.4,'woodE',7);for(const y of[2.2,6])for(const x of[-3.8,0,3.8])E([x,y,1.1],[.45,.55,.3],ID,'cord',8)},
 pick:()=>{seg([-3.5,-4,0],[3,6,0],.8,'wood',1);chain([[-.6,7.6,0],[1.4,7.2,0],[3.3,6.2,0],[5,4.6,0],[6.2,2.6,0]],[.25,.7,.95,.7,.25],'blade',2)},
 spear:()=>{seg([-5,-6,0],[3.4,5.4,0],.7,'wood',1);chain([[3.4,5.4,0],[4.8,7.3,0],[6.3,9.4,0]],[1.5,.9,.15],'blade',2)},
 ispear:()=>ICONM.spear&&ironIc(ICONM.spear)(),iaxe:()=>ironIc(ICONM.axe)(),ipick:()=>ironIc(ICONM.pick)(),iknife:()=>ironIc(ICONM.bknife)(),iarrow:()=>ironIc(ICONM.barrow)(),
 iclub:()=>{const d=nrm([1,1,0]),at=t=>scl(d,t);seg(at(-7),at(1),.85,'wood',1);for(const t of[-3.2,-2.2])E(at(t),[.3,1.05,1.05],cols(d,[-d[1],d[0],0],[0,0,1]),'cord',2);E(at(3.2),[3,2.4,2.4],cols(d,[-d[1],d[0],0],[0,0,1]),'ihmr',3);for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]])ball(add(at(3.2),[(-d[1]*a)*2.3,(d[0]*a)*2.3,b*2.2]),.85,'ihmr',3);ball(at(6.3),1,'ihmr',3)},
 bspear:()=>ICONM.spear&&boneIc(ICONM.spear)(),baxe:()=>boneIc(ICONM.axe)(),bpick:()=>boneIc(ICONM.pick)(),
 /* stone mallet: a round stone lashed across a short handle */
 mallet:()=>{seg([-4,-5,0],[2.6,4.4,0],.8,'wood',1);E([3.4,5.6,0],[3.2,2.3,2.3],Rz(-.62),'stone',2);E([2.6,4.6,0],[1,1,1],ID,'cord',3)},
 /* hoe: a long handle with a flat stone blade bound across the top */
 hoe:()=>{seg([-5,-6,0],[3.2,5.4,0],.75,'wood',1);E([5.6,3.6,0],[3.2,1,.6],Rz(-.62),'blade',2);E([3.4,5.6,0],[1,1,1],ID,'cord',3)},
 /* shovel: a carved wooden spade */
 /* shovel: square shoulders where the blade meets the handle, a flat pale face
    tapering to a rounded tip, a raised ridge down the middle, and the crossbar grip */
 shovel:()=>{const R=Rz(.95);seg([-5,-6,0],[1.4,2.8,0],.7,'wood',1);seg([-6.4,-4.6,0],[-3.6,-7.4,0],.75,'wood',1);
  E([2,3.6,0],[.9,2.9,.5],R,'woodL',2);E([3.5,5.7,0],[2.6,2.5,.5],R,'woodL',2);E([5,7.8,0],[1.3,1.4,.5],R,'woodL',2);
  seg([1.8,3.3,.45],[5,7.8,.45],.28,'wood',3);E([1.6,3,.1],[.8,1,.7],R,'cord',3)},
 /* stone sickle: a short grip and a curved flint blade */
 sickle:()=>{seg([-4.6,-5.6,0],[-1.6,-1.6,0],.9,'wood',1);E([-1.4,-1.3,0],[.9,.9,.9],ID,'cord',2);chain([[-1.2,-.8,0],[.4,2.8,0],[3.2,5.4,0],[6.4,5.6,0],[8.4,3.6,0]],[.8,1.15,1.15,.85,.3],'blade',2)},
 /* fiber: a bundle of grass stems tied round the middle; cordage: a coil of twisted cord; leather: a tanned hide,
    folded over; bone: two long bones crossed */
 fiber:()=>{const a=[-5,-6.2,0],b=[4.2,6.6,0],m=[-.4,.2,0],px=[.82,-.58,0];
  for(let i=0;i<9;i++){const u=(i-4)/4,z=(i%2-.5)*.9,o=k=>scl(px,u*k);chain([add(add(a,o(3.8)),[0,0,z]),add(add(m,o(1.2)),[0,0,z]),add(add(b,o(4.2)),[0,0,z])],[.6,.55,.42],i%2?'fiber':'fibI',1+i%4)}
  for(const t of[-1.3,1.7]){const c=add(m,[t*.58,t*.82,0]);E(c,[1.1,2.4,2.3],Rz(-.62),'wood',5)}},

 cord:()=>{for(let k=0;k<3;k++){const R=3.8-k*.15,y=1+k*.95,n=10;for(let i=0;i<n;i++){const a=i/n*TAU,b=(i+1)/n*TAU;seg([Math.cos(a)*R,y,Math.sin(a)*R],[Math.cos(b)*R,y,Math.sin(b)*R],.6,'cord',1+k)}}seg([3.4,3,0],[5.6,1.2,.8],.55,'cord',4)},
 leather:()=>{E([0,5.2,0],[3.9,3.4,.45],ID,'leather',1,(pc)=>[null,(hsh3(pc[0]*1.2|0,pc[1]*1.2|0,pc[2]*1.2|0)-.5)*.14]);
  for(const[x,y,a]of[[-3.8,8.2,-.7],[3.8,8.2,.7],[-3.6,2,.8],[3.6,2,-.8]])E([x,y,0],[1.5,.75,.4],Rz(a),'leather',2);E([0,9,0],[1,1.1,.4],ID,'leather',2);
  for(const[x,y]of[[-4.9,9.1],[4.9,9.1],[-4.6,1.1],[4.6,1.1]])ball([x,y,.4],.42,'cord',3)},
 bone:()=>{seg([-3.6,-3.6,0],[3.6,3.6,0],.95,'bone',1);for(const[e,s2]of[[-1,1],[1,2]])for(const w of[-1,1]){const c=[e*4.1+w*.75,e*4.1-w*.75,0];ball(c,1.15,'bone',s2)}},
 /* bow: a bent stave and its string; arrow: shaft, stone point, fletching; torch: a stake with a burning head;
    waterskin: a stitched leather bag with a wooden stopper and a carrying cord */
 /* bow: just the bow, a tall curved stave tapering to its
    tips, a straight string and a leather-wrapped grip */
 bow:()=>bowM(1.2),
 arrow:()=>{for(const[s2,pt]of[[1,1],[-1,2]]){const a=[-4.4*s2,-5,0],b=[3.4*s2,4,0],d=nrm(sub(b,a));seg(a,b,.48,'woodE',pt);
   chain([b,add(b,scl(d,1.4)),add(b,scl(d,2.8))],[1.1,.7,.08],'stone',3);const f=add(a,scl(d,.9));E(f,[.5,1.6,.16],Rz(Math.atan2(d[1],d[0])-PI/2+.5),'fiber',4);E(f,[.5,1.6,.16],Rz(Math.atan2(d[1],d[0])-PI/2-.5),'fiber',4)}},
 ttorch:()=>{seg([-3,-5.6,0],[1.4,3.6,0],.6,'wood',1);E([1.7,4.1,0],[1.75,1.9,1.6],Rz(-.4),'tar',2);E([2.9,7.2,0],[1.65,2.7,1.5],Rz(-.35),'flame',3,null,1)},
 farrow:()=>{ICONM.arrow();for(const s2 of[1,-1]){E([3.7*s2,4.4,.3],[1.2,1.2,1.1],ID,'tar',5);E([4.7*s2,6.3,.6],[1.35,2.1,1.2],Rz(-.35*s2),'flame',6,null,1)}},
 torch:()=>{seg([-3,-5.6,0],[1.4,3.6,0],.6,'wood',1);E([1.8,4.5,0],[1.15,1.4,1.15],Rz(-.4),'fiber',2);E([2.5,6.6,0],[1.25,2.1,1.25],Rz(-.35),'flame',3,null,1)},
 /* armour icons: a leather jerkin seen from the front, laced down the middle, with shoulder pads; the bone one adds
    bone slats across the chest and bone shoulder plates */
 krack:()=>rackIcon(),
 kbench:()=>benchM(.5),kseat:()=>{const b0=PR.length;seg([0,3.6,-5.5],[0,3.6,5.5],3.6,'bark',1,barkPat);E([0,3.6,5.6],[3.2,3.2,.5],ID,'woodL',2);for(let i=1;i<3;i++)E([0,3.6,5.9],[i*1,i*1,.2],ID,'woodE',3);E([0,6.9,-.5],[1.6,.35,4.8],ID,'wood',3);for(const[x,z]of[[3.4,-3.8],[3.4,3.8],[-3.4,-3.8],[-3.4,3.8]])E([x,1.2,z],[1.9,1.4,1.9],ID,'stone',4);xform(b0,[],Ry(-PI/4),0,0)},kfwp:()=>{const b0=PR.length;fwpM(3,1);xform(b0,[],Ry(-PI/4),0,0);for(let i=b0;i<PR.length;i++){const q=PR[i];q.c=scl(q.c,.6);q.r=q.r.map(v=>v*.6)}},kdry:()=>{const b0=PR.length;dryM(2,1);xform(b0,[],Ry(PI/2),0,0)},krain:()=>rainM(2,1),ktrap:()=>trapIcon(),fish:()=>fishIcon(0),cfish:()=>fishIcon(1),fcoat:()=>coatIcon(),
 hcap:()=>{E([0,5,0],[5,4.4,4.6],ID,'hideD',1);E([0,3.6,0],[5.5,1.25,5],ID,'furL',2);
  for(const side of[-1,1])E([side*4.1,2,0],[1.1,2.25,2],ID,'hideD',1);
  for(let i=0;i<4;i++)ball([0,5+i,4.65-i*i*.15],.34,'cord',3)},
 hmoc:()=>mocIcon(true),lmoc:()=>mocIcon(false),
 /* skull helmet: a bone dome with dark eye sockets, the snout jutting forward and a row of teeth */
 skull:()=>{E([0,4.6,0],[4.4,3.4,3.8],ID,'bone',1);E([3.6,3.6,0],[2.6,1.7,2.4],ID,'bone',1);for(const s of[-1,1])E([1.8,5.4,1.9*s],[1,.8,.8],ID,'belt',2);
  for(const z of[-1,0,1])E([5.4,2.1,z*.9],[.4,.7,.35],ID,'bone',2);E([-3.6,6.6,0],[1.4,.7,.7],Rz(.6),'bone',3)},
 /* leather pouch: a round leather bag with a darker fold-over flap, a toggle and a belt loop */
 saddle:()=>saddleM([0,3.4,0],.78),
 flute:()=>fluteP(1.25),lamp:()=>lampP(.95),crystal:()=>{for(const[x,z,h,t]of[[0,0,5.4,.1],[2.4,.8,3.4,.5],[-2.2,1,3.8,-.45]]){E([x,h*.8,z],[1.3,h*.85,1.15],Rz(-t),'cryst',1,null,1)}},
 pouch:()=>{E([0,3.6,0],[3.4,3.2,2],ID,'leather',1);E([0,5.6,.7],[3.2,1.5,1.4],ID,'armL',2);E([0,4.6,2.1],[.6,.6,.4],ID,'bone',3);seg([-2,7,0],[2,7,0],.45,'cord',3)},
 larmor:()=>armIcon(1),barmor:()=>armIcon(2),iarmor:()=>armIcon(3),
 ihelm:()=>{const ip=pc=>[null,(hsh3(pc[0]*2|0,pc[1]*2|0,pc[2]*2|0)-.5)*.14];E([0,3.6,0],[4.3,3.1,4.3],ID,'ihmr',1,ip);E([0,6.1,0],[2.3,2.2,2.3],ID,'ihmr',1,ip);ball([0,8.3,0],.5,'ihmr',2);/* a pointed iron war helm */chain([[0,3.2,4.4],[0,6.6,2.4],[0,8.4,0],[0,6.6,-2.4],[0,3.2,-4.4]],[.45,.5,.5,.5,.45],'miron',2);E([0,1.3,0],[4.6,.6,4.6],ID,'miron',2);E([0,.1,4.45],[.5,1.6,.45],ID,'ihmr',3);for(const s of[-1,1])E([s*4.1,-.6,1.4],[.45,2,1.6],ID,'ihmr',2,ip)},
 flask:()=>{E([0,3.6,0],[3.5,3.7,2.6],ID,'leather',1,(pc)=>[null,(hsh3(pc[0]*1.3|0,pc[1]*1.3|0,pc[2]*1.3|0)-.5)*.14]);seg([.2,6.8,0],[.7,8.6,0],.95,'leather',2);ball([.8,9.1,0],.85,'wood',3);
  chain([[-2.8,6,0],[-3.6,8.6,0],[-1.4,10.4,0],[.6,9.6,0]],[.3,.3,.3,.3],'cord',4)},
 raft:()=>{const T=Rx(-.9);for(let i=0;i<4;i++){const y=(i-1.5)*2.4;seg(mv(T,[-6,y,0]),mv(T,[6,y,0]),1.15,'wood',1+i,barkPat);E(mv(T,[6.2,y,0]),[.45,1.05,1.05],T,'woodE',5)}
  for(const x of[-3.8,3.8])seg(mv(T,[x,-4.6,1.1]),mv(T,[x,4.6,1.1]),.4,'band',6);seg(mv(T,[-5,-3,2.2]),mv(T,[4.4,3.4,2.2]),.38,'woodE',7);E(mv(T,[5.4,4.1,2.2]),[1.6,1,.3],m3(T,Rz(.6)),'woodE',7)},};
/* ----
