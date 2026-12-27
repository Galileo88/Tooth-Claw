
/* ---------- what each animal leaves: its own skeleton ----------
   Every carcass used to end as the same little rack of sticks, whatever it had been. Now each kind has its own, at its
   own size, in the same shaped and weathered bone as the bone field, the tar pit and the old mammoths (23-landmarks;
   Tavis): a backbone of vertebrae with their spines, flat curved ribs (a few broken or fallen), hips and shoulder
   blades, knuckled limb bones lying where they fell, and a skull you can tell it by. Built where the animal lay: tail to
   -x, head +x, the backbone resting on its ribs. One model per grown kind; the young use it smaller (carcM) */
const SKB='obone';
/* weathered bone at a small animal's size: blotchy, earthy low down (y0) */
const skPat=y0=>pc=>[null,(vn3(pc[0]*.45,pc[1]*.45,pc[2]*.45)-.5)*.42+(Math.abs(vn3(pc[0]*.2+7,pc[1]*.2,pc[2]*.2)-.5)<.03?-.35:0)+(pc[1]<y0?-.25:0)];
/* a smooth way through points: at(t), t 0-1 */
const skWay=K=>t=>{const f=Math.max(0,Math.min(.9999,t))*(K.length-1),i=Math.floor(f),u=f-i,g=j=>K[Math.max(0,Math.min(K.length-1,j))],a=g(i-1),b=g(i),c=g(i+1),d=g(i+2);
 return[0,1,2].map(q=>.5*(2*b[q]+(c[q]-a[q])*u+(2*a[q]-5*b[q]+4*c[q]-d[q])*u*u+(3*b[q]-a[q]-3*c[q]+d[q])*u*u*u))};
/* a limb bone: a shaft, a knuckled end at each side */
function skBone(a,b,r,pt,pat){seg(a,b,r*.7,SKB,pt,pat,.2);const d=nrm(sub(b,a)),n=nrm(crs(d,[0,1,0]));
 for(const p of[a,b])if(r>1.1)for(const s of[-1,1])ball(add(p,scl(n,s*r*.55)),r*.95,SKB,pt,pat);else ball(p,r*1.05,SKB,pt,pat)}
/* a limb lying on the ground, from its joint p: each bone [how it lies (angle on the ground), its length]; then the foot:
   n toes of length tl fanning about the last angle, clawed */
function skLimb(p,L,r,n,tl,pt,pat,claw='horn'){let q=p,a=0;L.forEach(([an,l],i)=>{a=an;const e=[q[0]+Math.cos(a)*l,Math.max(.6,r*(.95-i*.18)),q[2]+Math.sin(a)*l];skBone(q,e,r*(1-i*.2),pt,pat);q=e});
 for(let i=0;i<n;i++){const b=a+(i-(n-1)/2)*.42,m=[q[0]+Math.cos(b)*tl*.62,Math.max(.5,r*.5),q[2]+Math.sin(b)*tl*.62],w=Math.max(.42,r*.42);seg(q,m,w,SKB,pt,pat);
  seg(m,[m[0]+Math.cos(b)*tl*.45,Math.max(.4,r*.3),m[2]+Math.sin(b)*tl*.45],w*.8,claw,pt)}return q}
/* backbone, ribs, hips and shoulder blades. o: K the way of the backbone from the tail's tip, hip and sh where along it (0-1)
   the hips and shoulders are, r a vertebra's size, sp(t) its spine's height, w and n the ribs' reach and how many, seed */
function skTrunk(o,pat){const at=skWay(o.K),L=(()=>{let l=0,p=at(0);for(let i=1;i<=40;i++){const q=at(i/40);l+=len(sub(q,p));p=q}return l})(),r=o.r,n=Math.round(L/Math.max(2.1,r*2.15)),sd=o.seed||1,sm=r<1.1;/* sm: a small animal, a few pixels high: less, further apart, so each bone still shows */
 for(let i=0;i<=n;i++){const t=i/n,c=at(t),d=nrm(sub(at(t+.01),at(t-.01))),q=hsh3(i,sd,3),k=t<o.hip?.32+.68*t/o.hip:t<o.sh?1:1-.35*(t-o.sh)/(1-o.sh);
  if(q<.1&&t<o.hip*.55)continue;/* a few tail bones lost */
  const R=Math.max(.6,r*k),h=o.sp?o.sp(t)*(.88+q*.24):0;
  if(R>1)vert(c,d,R,h,t>o.sh?-.15:.35);else{seg(add(c,scl(d,-R*.8)),add(c,scl(d,R*.8)),R,SKB,1,pat);if(h>.5)seg(c,[c[0]-d[0]*h*.35,c[1]+R+h,c[2]],Math.max(.38,R*.4),SKB,2,pat)}}
 const a=o.hip+(o.sh-o.hip)*(sm?.34:.2),b=o.sh+(o.r0||.02),N=Math.min(o.n,Math.max(3,Math.floor((b-a)*L/3.05)+1));
 for(let i=0;i<N;i++){const u=i/(N-1),c=at(a+(b-a)*u),l=.72+.34*Math.sin((.18+u*.72)*PI),w=o.w*l,y=c[1],rr=Math.max(.44,o.rr||r*.44);
  for(const s of[-1,1]){const q=hsh3(i,s+sd*3,17),z=c[2],P=[[c[0],y,z+s*r*.5],[c[0]-w*.06,y+w*.12,z+s*w*.52],[c[0]-w*.14,y*.8,z+s*w*.93],[c[0]-w*.24,y*.42,z+s*w*1.03],[c[0]-w*.3,Math.min(.6,y*.1),z+s*w*.86]];
   if(q<.09){rib([[c[0]-w*.2,.6,z+s*w*1.2],[c[0]+w*.2,.7,z+s*w*1.5],[c[0]+w*.7,.6,z+s*w*1.55]],rr,SKB,pat);continue}/* fallen */
   rib(P.slice(0,q<.2?3:5),rr,SKB,pat)}}
 /* hips: a blade each side over the backbone, and the bars below */
 const H=at(o.hip),hs=(o.hs||o.w*.62)*(sm?.72:1);for(const s of[-1,1]){E([H[0],H[1]+hs*.1,H[2]+s*(r+hs*.18)],[hs*.95,hs*.52,Math.max(.5,r*.4)],Rypr(0,.12,s*.45),SKB,4,pat);
  seg([H[0]+hs*.2,H[1]-hs*.1,H[2]+s*r*1.3],[H[0]+hs*.75,Math.max(.7,H[1]*.3),H[2]+s*r*1.5],Math.max(.5,r*.42),SKB,4,pat);seg([H[0]-hs*.2,H[1]-hs*.1,H[2]+s*r*1.3],[H[0]-hs*.95,Math.max(.7,H[1]*.35),H[2]+s*r*1.4],Math.max(.5,r*.42),SKB,4,pat)}
 const S=at(o.sh);if(!sm)for(const s of[-1,1])E([S[0]-o.w*.18,S[1]*.72,S[2]+s*o.w*.86],[o.w*.62,o.w*.2,Math.max(.45,r*.32)],Rypr(s*.2,-.6,s*.45),SKB,4,pat);
 return{at,H,S,E:at(1)}}
/* ---- skulls: about 20 long, the back of the head at 0, facing +x, standing on the ground; placed and turned by skHead ---- */
const skEye=(c,r,s,pat)=>{E(c,[r,r*.95,r*.45],ID,'ash',6);for(let k=0;k<6;k++){const a=k/6*TAU,b=(k+1)/6*TAU,z=c[2]+s*r*.3;seg([c[0]+Math.cos(a)*r*1.15,c[1]+Math.sin(a)*r*1.1,z],[c[0]+Math.cos(b)*r*1.15,c[1]+Math.sin(b)*r*1.1,z],r*.26,SKB,5,pat)}};
const skTeeth=(x0,x1,n,y,dy,z0,z1,r,s)=>{for(let i=0;i<n;i++){const u=i/(n-1),x=x0+(x1-x0)*u,z=s*(z0+(z1-z0)*u),l=dy*(.75+hsh3(i,n,s+5)*.5);seg([x,y,z],[x-.3,y+l,z*1.02],r*.82,'ivory',7)}};
/* a hunter's: l how long, h how deep, w how broad, t how big the teeth, n how many, crest: bumps over the eyes */
function skHunter(l,h,w,t,n,crest,pat){const B=SKB;E([-.5,6.4*h,0],[4,3.4*h,3.3*w],ID,B,5,pat);E([-3,5*h,0],[1.8,2.4*h,3.8*w],ID,B,5,pat);
 for(const s of[-1,1]){seg([-2.6,3*h,s*3.7*w],[6.5,3.2*h,s*3.3*w],.95,B,5,pat);seg([-3,3*h,s*3.7*w],[-2.2,8*h,s*2.9*w],.95,B,5,pat);seg([5.6,3.2*h,s*3.2*w],[5,8.2*h,s*2.2*w],.85,B,5,pat);
  seg([4,8.6*h,s*1.5*w],[l*.94,5.8*h,s*.75*w],1.05,B,5,pat);E([l*.66,4.6*h,s*1.75*w],[l*.33,1.85*h,.85],Ry(s*-.09),B,5,pat);
  skEye([1.6,6.5*h,s*3.35*w],1.75*Math.min(1.1,h),s,pat);E([7.3,6*h,s*2.55*w],[1.7,1.35*h,.7],Rz(-.2),'ash',6);E([l*.86,5.2*h,s*1.35*w],[1.1,.6*h,.6],ID,'ash',6);
  if(crest)E([3.4,8.9*h,s*2.1*w],[1.7,1,.8],Rz(.2),B,5,pat);
  skTeeth(l*.38,l*.95,n,3.3*h,-2.3*t,2*w,.9*w,.42*t+.12,s);
  chain([[-3.2,2.3*h,s*3.6*w],[3,-.4*h,s*3.1*w],[l*.6,-2.2*h,s*1.9*w],[l*.94,-2.3*h,s*.6*w]],[1,1.35*Math.min(1.1,h),1,.8],B,8,pat);skTeeth(l*.42,l*.9,n-1,-1.8*h,1.7*t,1.9*w,.8*w,.38*t+.12,s)}
 E([l*.95,4.5*h,0],[1.7,1.6*h,1.2*w],ID,B,5,pat);seg([l*.94,-2.3*h,.6*w],[l*.94,-2.3*h,-.6*w],.8,B,8,pat)}
/* a plant-eater's with a beak: l long, h deep, w broad; bill: a broad flat duck's bill */
function skGrazer(l,h,w,bill,pat){const B=SKB;E([0,6*h,0],[4,3.3*h,3.2*w],ID,B,5,pat);
 for(const s of[-1,1]){seg([-2,3*h,s*3.3*w],[7,3.4*h,s*2.8*w],.95,B,5,pat);seg([-2.4,3*h,s*3.3*w],[-1.8,7.4*h,s*2.6*w],.9,B,5,pat);skEye([2.4,6.3*h,s*3*w],1.7,s,pat);
  E([l*.55,4.6*h,s*1.7*w],[l*.3,1.7*h,.85],ID,B,5,pat);seg([4,7.6*h,s*1.2*w],[l*.86,5*h,s*.9*w],1,B,5,pat);E([l*.74,5*h,s*1.5*w],[1.7,.75*h,.55],Rz(-.2),'ash',6);
  for(let i=0;i<6;i++)seg([l*.3+i*l*.07,3.2*h,s*2.1*w],[l*.3+i*l*.07,2*h,s*2.1*w],.5,'bone',7);
  chain([[-2.4,2.2*h,s*3.2*w],[4,.6,s*2.6*w],[l*.8,.8,s*1.3*w],[l*.95,1,s*.8*w]],[1,1.2,.95,.8],B,8,pat)}
 if(bill){E([l*.93,3.6*h,0],[2.6,1.1*h,3*w],Rz(-.15),B,5,pat);E([l*.95,1.1,0],[2.2,.7,2.5*w],ID,B,8,pat)}else{chain([[l*.8,4.8*h,0],[l*.98,3.9*h,0],[l*1.03,2.4*h,0]],[1.7*w,1.2*w,.45],B,5,pat);seg([l*.8,.9,0],[l*.99,1.5,0],1.05*w,B,8,pat)}}
/* the horned ones: the beaked face, and the frill rising behind it. v: 0 the triceratops's three horns, 1 the pachyrhinosaurus's
   bossed nose and spiked frill */
function skHorned(v,pat){const B=SKB;skGrazer(19,1,1,0,pat);const FR=v?11:12,FW=v?12:12.5,A=nrm([-.62,.78,0]),N=nrm([.78,.62,0]),c=add([-1.5,5,0],scl(A,FR*.92));
 E(c,[FR,1,FW],cols(A,N,[0,0,1]),B,4,pc=>{const q=sub(pc,c),u=(q[0]*A[0]+q[1]*A[1])/FR,w=q[2]/FW,e=Math.hypot(u,w);if(v&&Math.hypot(u-.1,(Math.abs(w)-.45)*1.1)<.27)return['ash',0];/* (its frill had two windows) */
  return[null,(Math.abs(Math.sin(Math.atan2(w,u)*7))<.16&&e>.35?-.35:0)+(e>.86?.3:0)+(vn3(pc[0]*.4,pc[1]*.4,pc[2]*.4)-.5)*.4]});
 const rim=t=>add(c,add(scl(A,Math.cos(t)*FR),[0,0,Math.sin(t)*FW]));for(let i=0;i<13;i++)ball(rim((i/12-.5)*PI*1.3),v?.8:1.05,B,4,pat);
 if(v){E([10,8.4,0],[4.6,2.6,3.2],Rz(-.3),'horn',9,pc=>[null,(vn3(pc[0]*1.1,pc[1]*1.1,pc[2]*1.1)-.5)*.8-.35]);for(const s of[-1,1])E([3.6,9,s*2],[1.8,1.1,1.4],ID,B,5,pat);
  for(const[t,L]of[[-.2,1],[.2,1],[-.62,.8],[.62,.8],[-1.1,.5],[1.1,.5]]){const p=rim(t),o=nrm(sub(p,c));chain([p,add(p,add(scl(o,3*L),scl(N,.8*L))),add(p,add(scl(o,5*L),scl(N,3.4*L)))],[1.3*L,.95*L,.3],'horn',7)}}
 else{chain([[13.6,6.8,0],[14.6,9.4,0],[15,11.2,0]],[1.4,.9,.25],'horn',7);for(const s of[-1,1])chain([[3.6,8.6,s*2.2],[8.5,12,s*3],[13.6,14.2,s*3.4],[18.4,14.8,s*3.2]],[1.75,1.35,.85,.25],'horn',7)}}
/* cloven and clawed beasts: a long face, cheek arches; kind: 'ox' its great horns, 'deer' small ones, 'cat' the sabres */
function skBeast(kind,pat){const B=SKB,br=kind==='bear',cat=kind==='cat'||br,l=cat?14:20;E([0,6.6,0],[4.4,3.6,3.6],ID,B,5,pat);
 for(const s of[-1,1]){chain([[-1,4,s*3.4],[4,4.2,s*4.6],[8,4.8,s*3]],[.85,.95,.85],B,5,pat);skEye([5,6.8,s*3.1],1.7,s,pat);
  chain([[-2,3,s*3.2],[4,.9,s*2.8],[l*.92,1,s*1.1]],[1.3,1.25,.9],B,8,pat);if(!cat)for(let i=0;i<6;i++)seg([6+i*1.4,3.4,s*1.9],[6+i*1.4,2.2,s*1.9],.55,'bone',7)}
 if(cat){E([8.5,6.2,0],[4.4,2.9,2.8],Rz(-.15),B,5,pat);E([12.4,6.3,0],[1.1,1.3,1.4],ID,'ash',6);
  for(const s of[-1,1]){chain(br?[[11.8,4.4,s*1.9],[12.4,2.6,s*2.1],[12,.8,s*2]]:[[11.8,4.6,s*1.9],[12.3,1.2,s*2.1],[11.2,-2.4,s*2]],[1.05,.8,.2],'bone',7);skTeeth(7,10,3,3.6,-1.2,2.5,2.3,.5,s)}E([-3.4,8.6,0],[2.6,1.4,.7],Rz(-.3),B,5,pat);if(br)E([3.2,8.8,0],[3.6,1.9,2.9],Rz(-.35),B,5,pat);/* a bear's: a high, domed brow */return}
 E([10,6,0],[7,2.9,2.4],Rz(-.12),B,5,pat);E([17.4,4.9,0],[2.8,1.7,1.9],ID,B,5,pat);E([16.2,6.4,0],[2.3,.8,1.1],Rz(-.15),'ash',6);
 if(kind==='ox')for(const s of[-1,1])chain([[.5,9,s*2.6],[0,10.4,s*8],[2,12,s*13],[7,14.6,s*15.5],[11.5,17,s*14]],[1.7,1.6,1.3,.85,.25],'horn',7,pc=>[null,Math.sin(pc[2]*2.4)*.12]);
 else for(const s of[-1,1]){chain([[1.5,9,s*1.9],[1,12.4,s*2.8],[2.6,15,s*3.2]],[1,.8,.4],B,7,pat)}
 if(kind==='deer')chain([[16,7,0],[16.6,10,0],[16,12.6,0]],[1,.8,.5],B,7,pat)}
/* a beaked head: l the beak's length, h its depth, hook at its tip, cr a crest behind */
function skBeaked(l,h,hook,cr,pat){const B=SKB;E([0,5.2,0],[3.6,3,2.8],ID,B,5,pat);for(const s of[-1,1]){skEye([1.4,5.6,s*2.4],1.5,s,pat);seg([-1.5,3,s*2.6],[5,3.6,s*2],.75,B,5,pat);E([5.2,5,s*1.5],[1.7,.8*h,.5],Rz(-.1),'ash',6);chain([[-2,2.2,s*2.4],[4,1.5,s*1.7],[l*.95,1.2,s*.25]],[.9,.8*Math.min(1.4,h),.3],B,8,pat)}
 if(hook)chain([[3,5.8,0],[l*.5,6.2,0],[l*.88,5.2,0],[l,2.6,0]],[2.5*h,2.3*h,1.6*h,.35],B,5,pat);else chain([[3,5.4,0],[l*.45,4.6,0],[l,3.2,0]],[2*h,1.4*h,.25],B,5,pat);
 if(cr)chain([[-1,7,0],[-cr*.6,9.4,0],[-cr,10.6,0]],[1.3,1,.35],B,5,pat)}
/* put a head down at p: k its size, turned and laid over (y, p, r) */
const skHead=(p,k,a,b,c,fn,dec)=>lmX(m3(Rypr(a,b,c),[k,0,0,0,k,0,0,0,k]),p,fn,dec);
/* ---- the animals ---- */
const SKEL={
 compy(){const pt=skPat(.5),t=skTrunk({K:[[-14,.6,2.4],[-9.5,.9,.8],[-5,2.4,0],[-1,3.3,0],[2.6,3,.1],[5,2,-.7],[7,1.2,-1.6]],hip:.4,sh:.66,r:.62,sp:()=>.5,w:3,n:5,rr:.46,hs:1.9,seed:3},pt);
  skLimb([-3.6,1.2,1.2],[[.9,3],[2.4,3]],.55,3,1.6,7,pt);skLimb([-3.6,1.2,-1.2],[[-2.2,3],[-3.3,3]],.55,3,1.6,7,pt);skHead([7,.9,-1.8],.27,.3,0,.5,()=>skHunter(17,.8,.9,1.3,5,0,pt))},
 raptor(){const pt=skPat(.7),t=skTrunk({K:[[-25,.8,5],[-17,1.1,1.6],[-8,4.4,0],[-1,6.2,0],[5,5.6,.2],[9.5,3.6,-1.4],[13,2,-3.4]],hip:.4,sh:.68,r:.95,sp:t=>t<.3?.6:1.3,w:5.2,n:7,rr:.58,hs:3.4,seed:5},pt);
  const f=skLimb([-6,2.4,2.2],[[.8,5.6],[2.3,6],[1.2,3]],.9,2,2.6,7,pt);chain([f,[f[0]+1.6,1.6,f[2]+1.4],[f[0]+3.2,1,f[2]+.4]],[.7,.6,.2],'horn',7);/* the sickle claw */
  skLimb([-6,2.4,-2.2],[[-2.3,5.6],[-3.5,6],[-2.5,3]],.9,3,2.6,7,pt);skLimb([5.5,2,4],[[.4,3.2],[1.5,3]],.6,3,2.2,7,pt);skLimb([5.5,2,-4],[[-1.2,3.2],[-.2,3]],.6,3,2.2,7,pt);
  skHead([13.4,1.5,-4],.5,.35,0,.6,()=>skHunter(18.5,.78,.85,1.15,7,1,pt))},
 imperobator(){const pt=skPat(.8),t=skTrunk({K:[[-29,.9,-6],[-20,1.3,-2],[-9.5,5.6,0],[-1,7.8,0],[6,7,-.2],[11.5,4.6,1.6],[15.5,2.4,4]],hip:.4,sh:.68,r:1.15,sp:t=>t<.3?.8:1.8,w:6.4,n:8,rr:.68,hs:4.2,seed:8},pt);
  for(const s of[-1,1]){const f=skLimb([-7,3,s*2.8],[[s*.9,7],[s*2.4,7.6],[s*1.3,3.6]],1.1,2,3.2,7,pt);chain([f,[f[0]+2,2,f[2]+s*1.8],[f[0]+4,1.2,f[2]+s*.4]],[.85,.7,.2],'horn',7);skLimb([6.5,2.4,s*5],[[s*.5,3.8],[s*1.6,3.6]],.7,3,2.6,7,pt)}
  skHead([16,1.8,4.8],.6,-.4,0,-.6,()=>skHunter(20,.85,.9,.95,8,1,pt))},
 rex(){const t=skTrunk({K:[[-93,2,20],[-72,3.4,9],[-50,7.5,2],[-27,15,0],[-6,20,0],[14,19,0],[28,15,-1],[40,10.5,-5],[47,8,-9]],hip:.42,sh:.75,r:2.9,sp:t=>t<.2?1.5:t<.8?6.5-(Math.abs(t-.55)*8):3,w:18,n:11,rr:1.35,hs:15,seed:11},bonePat);
  skLimb([-24,11,7],[[.75,20],[2.4,21],[1.3,11]],3,3,9,7,bonePat);skLimb([-24,11,-7],[[-2,20],[-3.6,21],[-2.6,11]],3,3,9,7,bonePat);
  skLimb([22,8,17],[[.6,6],[1.9,5]],1.3,2,3.4,7,bonePat);skLimb([22,8,-17],[[-.3,6],[-1.6,5]],1.3,2,3.4,7,bonePat);/* those little arms */
  skHead([49,6.6,-11],1.4,.3,0,.6,()=>skHunter(20.5,1.2,1.05,1.5,7,1,bonePat))},
 spino(){const t=skTrunk({K:[[-71,1.7,-15],[-55,2.7,-6],[-37,6.5,-1],[-18,11.5,0],[-2,14.5,0],[13,13,0],[23,9.6,1.5],[31,6.6,5],[36,5,8]],hip:.41,sh:.74,r:2.2,w:13.5,n:10,rr:1.05,hs:10.5,seed:13,
   sp:t=>t<.24?1.2:t<.79?3+21*Math.pow(Math.sin(Math.min(1,Math.max(0,(t-.24)/.55))*PI),.75):2.4},bonePat);/* the sail's tall spines */
  skLimb([-17,8,5.5],[[.8,14],[2.3,14],[1.2,7]],2.1,3,7,7,bonePat);skLimb([-17,8,-5.5],[[-2,14],[-3.4,14],[-2.5,7]],2.1,3,7,7,bonePat);
  skLimb([16,6,13],[[.4,9],[1.5,8]],1.6,3,6.4,7,bonePat);skLimb([16,6,-13],[[-.9,9],[.2,8]],1.6,3,6.4,7,bonePat);
  skHead([38,4.4,9.5],.92,-.3,0,-.6,()=>skHunter(29,.72,.85,1.1,12,0,bonePat))},
 trike(){const t=skTrunk({K:[[-57,1.4,9],[-45,2.6,4],[-31,8,.6],[-15,14.5,0],[-1,16.5,0],[10,14.5,0],[17,11,0],[21,8.5,0]],hip:.47,sh:.84,r:2.1,sp:t=>t<.25?1:4.2,w:14.5,n:10,rr:1.1,hs:11.5,seed:17},bonePat);
  skLimb([-15,9,6],[[1.1,11],[2.5,10]],2.4,4,5,7,bonePat);skLimb([-15,9,-6],[[-2.2,11],[-3.4,10]],2.4,4,5,7,bonePat);skLimb([11,7,12],[[.9,9],[2,8]],2.1,4,4.6,7,bonePat);skLimb([11,7,-12],[[-.5,9],[-1.9,8]],2.1,4,4.6,7,bonePat);
  skHead([24,2.6,.6],1.12,.12,.05,.28,()=>skHorned(0,bonePat))},
 pachyrhino(){const t=skTrunk({K:[[-49,1.3,-8],[-38,2.4,-3],[-26,7,-.5],[-13,12.2,0],[-1,14,0],[8,12.4,0],[14,9.4,0],[17.5,7.4,0]],hip:.47,sh:.84,r:1.85,sp:t=>t<.25?.9:3.8,w:12.4,n:10,rr:.98,hs:9.8,seed:19},bonePat);
  skLimb([-13,7.5,5],[[1.1,9.4],[2.6,8.6]],2.1,4,4.4,7,bonePat);skLimb([-13,7.5,-5],[[-2.1,9.4],[-3.5,8.6]],2.1,4,4.4,7,bonePat);skLimb([9,6,10],[[.7,7.8],[1.9,7]],1.8,4,4,7,bonePat);skLimb([9,6,-10],[[-.8,7.8],[-2,7]],1.8,4,4,7,bonePat);
  skHead([20,2.3,-.4],1,.14,.05,.28,()=>skHorned(1,bonePat))},
 stego(){const t=skTrunk({K:[[-50,1.6,10],[-40,3,4.5],[-28,9.5,.8],[-13,18,0],[-1,18,0],[8,12.6,0],[15,7,-.6],[20.5,3.6,-2.6]],hip:.46,sh:.77,r:1.9,sp:t=>t<.2?1:3.4,w:13,n:10,rr:1,hs:10.5,seed:23},bonePat);
  /* the plates: some still standing along the back, others slipped down beside it */
  const pl=(p,s,R)=>{E(p,[s*.74,s,.75],R,'horn',9,pc=>{const q=sub(pc,p);return[null,(vn3(pc[0]*.5,pc[1]*.5,pc[2]*.5)-.5)*.45-.22+(Math.abs(Math.sin(Math.atan2(q[1]+s,q[0])*9))<.14?-.3:0)]});E(add(p,mv(R,[0,s*.72,0])),[s*.38,s*.55,.6],R,'horn',9,bonePat)};
  for(let i=0;i<7;i++){const u=i/6,T=.2+u*.7,c=t.at(T),s=2.4+3.1*Math.sin((.1+u*.8)*PI),q=hsh3(i,2,29),z=i%2?1:-1;pl([c[0],c[1]+3.2+s*.95,c[2]+z*1.2],s,Rypr(z*.12,(q-.5)*.5,z*.24))}
  for(const[x,z,s,q]of[[-22,17,4.4,.4],[3,18,3.8,2.1],[-9,-19,4.6,1]])pl([x,1,z],s,Rypr(q,0,PI/2-.12));
  for(const[x,z,a]of[[-46,8,1],[-44,6,-1],[-42,6.4,1.25],[-40,3.6,-1.2]])chain([[x,2.4,z],[x-3.4,4.6,z+a*4.4],[x-8,5.4,z+a*8.6]],[1.25,.9,.2],'horn',10);/* the tail's spikes */
  skLimb([-13,10,6],[[1.2,13],[2.4,8.6]],2.4,3,4.4,7,bonePat);skLimb([-13,10,-6],[[-2,13],[-3.3,8.6]],2.4,3,4.4,7,bonePat);skLimb([9,6,10],[[.8,7],[2,6]],1.9,3,3.8,7,bonePat);skLimb([9,6,-10],[[-.5,7],[-1.7,6]],1.9,3,3.8,7,bonePat);
  skHead([21.6,1.6,-3.6],.46,.35,0,.55,()=>skGrazer(20,.8,.75,0,skPat(1)))},
 para(){const pt=skPat(1.1),t=skTrunk({K:[[-39,1.2,-9],[-30,2.2,-3.6],[-19,6.4,-.5],[-8,9.8,0],[1,10.6,0],[9,8.6,0],[14.5,5.6,1.4],[18.5,3.6,3.6]],hip:.46,sh:.78,r:1.45,sp:t=>t<.2?.8:t<.8?3.6:1.4,w:9,n:9,rr:.78,hs:7.6,seed:29},pt);
  skLimb([-8,6,4],[[.9,9.4],[2.4,9],[1.3,4.4]],1.6,3,4,7,pt);skLimb([-8,6,-4],[[-2.1,9.4],[-3.5,9],[-2.6,4.4]],1.6,3,4,7,pt);skLimb([9.5,4.6,8],[[.5,6],[1.6,6]],1.15,3,2.8,7,pt);skLimb([9.5,4.6,-8],[[-.9,6],[.1,6]],1.15,3,2.8,7,pt);
  skHead([19.8,1.9,4.6],.66,-.35,0,-.3,()=>{skGrazer(21,.9,.85,1,pt);chain([[9,7,0],[4,11.4,0],[-2,16.4,0],[-8,20.4,0],[-12.4,21.6,0]],[1.4,2,2.2,2.1,1.4],'horn',9,pc=>[null,(vn3(pc[0]*.5,pc[1]*.5,pc[2]*.5)-.5)*.4-.25])})},
 pachy(){const pt=skPat(.8),t=skTrunk({K:[[-26,.9,5],[-19,1.4,2],[-10,5,.2],[-2,7.6,0],[5,7,0],[10,4.8,-1],[13.6,2.6,-2.8]],hip:.42,sh:.72,r:1.05,sp:t=>t<.25?.6:1.7,w:5.8,n:8,rr:.6,hs:4.8,seed:31},pt);
  skLimb([-7.5,3.2,2.8],[[.8,6.4],[2.3,6.6],[1.2,3.2]],1.1,3,3,7,pt);skLimb([-7.5,3.2,-2.8],[[-2.2,6.4],[-3.5,6.6],[-2.6,3.2]],1.1,3,3,7,pt);skLimb([5.4,2.6,5],[[.5,3.2],[1.6,2.8]],.65,3,1.8,7,pt);skLimb([5.4,2.6,-5],[[-.9,3.2],[.2,2.8]],.65,3,1.8,7,pt);
  skHead([14.2,1.7,-3.4],.54,.3,0,.5,()=>{skGrazer(15,.95,1,0,pt);E([.6,9.4,0],[4.4,4,3.7],ID,SKB,9,pt);for(let i=0;i<7;i++){const a=(i/6-.5)*PI*1.05;ball([-1.4-Math.cos(a)*2.6,7.2,Math.sin(a)*4],.85,'horn',9)}})},
 bronto(d){/* the bone field's giant, not so big */const k=.6;lmX([k,0,0,0,k,0,0,0,k],[-8,0,0],()=>skelM(d),d)},
 mammoth(d){const k=.8;lmX([k,0,0,0,k,0,0,0,k],[-6,0,0],()=>{
  const t=skTrunk({K:[[-30,2.6,3],[-23,6,1],[-15,12,0],[-5,16.5,0],[6,18.5,0],[14,17,0],[21,13.6,0]],hip:.36,sh:.8,r:2.2,sp:t=>t<.3?1.4:t<.6?4:7.5,w:13.5,n:10,rr:1.12,hs:10,seed:37},bonePat);
  skLimb([-14,9,6],[[1,13],[2.3,9.6]],2.7,4,3.2,7,bonePat,SKB);skLimb([-14,9,-6],[[-2.1,13],[-3.4,9.6]],2.7,4,3.2,7,bonePat,SKB);skLimb([11,8,11],[[.7,12],[2,9.4]],2.5,4,3.2,7,bonePat,SKB);skLimb([11,8,-11],[[-.6,12],[-1.9,9.4]],2.5,4,3.2,7,bonePat,SKB);
  lmX(Rypr(.12,0,.1),[25,0,0],()=>mamSkull(d,0),d)},d)},
 aurochs(){const pt=skPat(.7),t=skTrunk({K:[[-13,1.6,-1.6],[-10.6,3.8,-.5],[-7,6.2,0],[-1,7.2,0],[4,7.2,0],[7,5,0],[9.4,3,.4]],hip:.3,sh:.74,r:.85,sp:t=>t<.2?0:t>.55&&t<.85?2.4:1.1,w:4.2,n:8,rr:.48,hs:3.4,seed:41},pt);
  skLimb([-6.6,3,2],[[1.1,4],[2.5,3.8],[1.6,2.4]],.85,2,1.4,7,pt);skLimb([-6.6,3,-2],[[-2,4],[-3.4,3.8],[-2.6,2.4]],.85,2,1.4,7,pt);skLimb([4,2.6,3.6],[[.7,3.6],[1.9,3.4],[1,2.2]],.8,2,1.4,7,pt);skLimb([4,2.6,-3.6],[[-.7,3.6],[-1.9,3.4],[-1,2.2]],.8,2,1.4,7,pt);
  skHead([10,1.2,.7],.47,-.15,0,-.3,()=>skBeast('ox',pt))},
 saber(){const pt=skPat(.7),t=skTrunk({K:[[-12.4,.8,1.6],[-9.6,2.8,.6],[-6.4,4.8,0],[-1,5.8,0],[4,5.4,0],[7.4,3.6,-.4],[9.8,2,-1.4]],hip:.27,sh:.72,r:.8,sp:t=>t<.15?0:t>.6?1.5:.9,w:3.7,n:8,rr:.46,hs:3,seed:43},pt);
  skLimb([-6,2.4,1.8],[[1,3.8],[2.4,3.6]],.8,4,1.6,7,pt);skLimb([-6,2.4,-1.8],[[-2.1,3.8],[-3.4,3.6]],.8,4,1.6,7,pt);skLimb([4.2,2.4,3.3],[[.6,3.6],[1.7,3.4]],.85,4,1.7,7,pt);skLimb([4.2,2.4,-3.3],[[-.8,3.6],[-1.9,3.4]],.85,4,1.7,7,pt);
  skHead([10.4,1.6,-1.9],.46,.3,0,.6,()=>skBeast('cat',pt))},
 bear(){const pt=skPat(1),t=skTrunk({K:[[-16,2,1.2],[-13.6,4.4,.4],[-9,7.4,0],[-1,9,0],[6,9,0],[10.6,6,-.6],[13.8,3.4,-1.8]],hip:.25,sh:.72,r:1.15,sp:t=>t<.15?0:t>.55&&t<.85?2.6:1.3,w:6,n:9,rr:.62,hs:4.8,seed:67},pt);
  skLimb([-8.6,3.6,3],[[1,5.6],[2.4,5]],1.25,5,2.7,7,pt);skLimb([-8.6,3.6,-3],[[-2.1,5.6],[-3.3,5]],1.25,5,2.7,7,pt);skLimb([6.4,3.6,5],[[.6,5.4],[1.6,5]],1.35,5,2.9,7,pt);skLimb([6.4,3.6,-5],[[-.8,5.4],[-1.9,5]],1.35,5,2.9,7,pt);
  skHead([15,2,-2.6],.68,.3,0,.45,()=>skBeast('bear',pt))},
 santuccimeryx(){const pt=skPat(.5),t=skTrunk({K:[[-8,1.2,1],[-5.4,3.3,0],[-1,4.1,0],[2.6,3.9,0],[5,2.6,-.3],[6.8,1.4,-1]],hip:.24,sh:.62,r:.6,sp:()=>.5,w:2.4,n:6,rr:.42,hs:1.9,seed:47},pt);
  skLimb([-5,1.6,1.1],[[1,2.8],[2.4,2.8],[1.5,2]],.52,2,1,7,pt);skLimb([-5,1.6,-1.1],[[-2,2.8],[-3.4,2.8],[-2.6,2]],.52,2,1,7,pt);skLimb([2.4,1.6,2],[[.6,2.6],[1.8,2.6]],.5,2,1,7,pt);skLimb([2.4,1.6,-2],[[-.7,2.6],[-1.8,2.6]],.5,2,1,7,pt);
  skHead([7.2,.8,-1.3],.28,.3,0,.45,()=>skBeast('deer',pt))},
 terrorbird(){const pt=skPat(.8),t=skTrunk({K:[[-13,3,1],[-9.4,5,.3],[-3,6.6,0],[4,6.4,0],[9,5,-.6],[13.4,3.2,-2.6],[17,2.2,-5]],hip:.24,sh:.55,r:1.05,sp:t=>t<.2?.4:1,w:5.6,n:7,rr:.6,hs:5.4,seed:53},pt);
  E([2.4,1.6,0],[5.4,2.2,.6],Rz(.1),SKB,4,pt);/* the breastbone's keel */
  skLimb([-7,4,3],[[.7,8],[2.3,10.6],[1,8.4]],1.25,3,4.6,7,pt);skLimb([-7,4,-3],[[-2.2,8],[-3.6,10.6],[-2.4,8.4]],1.25,3,4.6,7,pt);skLimb([4.4,3.4,5],[[1.9,3.4],[2.9,3]],.65,1,1.4,7,pt);skLimb([4.4,3.4,-5],[[-1.9,3.4],[-2.9,3]],.65,1,1.4,7,pt);
  skHead([18.4,1.9,-6.4],.74,.35,0,.6,()=>skBeaked(18,1.25,1,0,pt))},
 ptero(){SKEL.fly(.5,.62,.42,[4.4,4.6,3.4,2.8],61)},quetz(){SKEL.fly(1.75,.95,1.02,[15,20,17,12],59)},
 /* the flyers: a small body, a long beak, and the wings' bones trailing out: arm, forearm, then the one great finger. k the body's size, hd the head's */
 fly(k,r,hd,W,sd){const pt=skPat(.6+k*.2),q=k>1,t=skTrunk({K:q?[[-12,1.4,1],[-7,3,0],[0,4.2,0],[7,4,0],[14,3,-1.4],[24,2,-6],[33,1.6,-12]]:[[-5,.8,.6],[-3,1.3,0],[0,1.7,0],[2.4,1.6,0],[3.8,1.2,-.5],[5,1,-1.3]],hip:q?.14:.2,sh:q?.42:.58,r,sp:()=>k*.5,w:q?5:2,n:6,rr:.36+k*.14,hs:q?3.4:1.5,seed:sd},pt);
  E([q?4:1.4,k*.9,0],[k*2.4,k*.5,k*1.6],Rz(.12),SKB,4,pt);
  for(const s of[-1,1]){let p=[t.S[0],t.S[1]*.7,t.S[2]+s*(q?4:1.6)],a=[1.9,.75,2.35,2.6];if(s<0)a=[2.2,1.1,2.1,2.5];W.forEach((l,i)=>{const e=[p[0]+Math.cos(a[i])*l,Math.max(.5,r*(.8-i*.12)),p[2]+s*Math.sin(a[i])*l];if(i<2)skBone(p,e,r*(.95-i*.15),7,pt);else{seg(p,e,Math.max(.42,r*(.62-(i-2)*.16)),SKB,7,pt);ball(p,Math.max(.5,r*.66),SKB,7,pt)}
     if(i===1)for(let j=0;j<3;j++)seg(e,[e[0]+Math.cos(.2+j*.5)*k*1.8,.5,e[2]+s*Math.sin(.2+j*.5)*k*1.8],Math.max(.38,r*.3),'horn',7);p=e});
   skLimb([t.H[0],t.H[1]*.6,t.H[2]+s*(q?2.4:1)],q?[[s*2.1,8],[s*2.9,9]]:[[s*2.1,2.2],[s*2.9,2.2]],Math.max(.5,r*.7),3,q?3:1.1,7,pt)}
  skHead([t.E[0]+k*.4,k*.7,t.E[2]-k*.5],hd,q?.35:.3,0,.55,()=>skBeaked(q?30:17,q?.95:1,0,q?5:9,pt))},
 /* the sea's: the same bones, paddles for limbs */
 paddle(p,a,l,r,pt,pat){const B=l*.34,e=[p[0]+Math.cos(a)*B,r,p[2]+Math.sin(a)*B];skBone(p,e,r*1.35,pt,pat);const n=[Math.sin(a),0,-Math.cos(a)];
  for(let i=0;i<4;i++)for(let j=0;j<5;j++){const u=B+(l-B)*(.1+j*.2),w=(i-1.5)*r*1.5*(1-j*.13),b=a-(i-1.5)*.05*j;if(j===4&&(i===0||i===3))continue;E([p[0]+Math.cos(b)*u+n[0]*w,r*.55,p[2]+Math.sin(b)*u+n[2]*w],[l*.066*(1.25-j*.09),r*.5,r*.62*(1.1-j*.1)],Ry(-b),SKB,pt,pat)}},
 elasmo(){const pt=skPat(1),t=skTrunk({K:[[-38,1.4,4],[-30,2.6,1.4],[-20,6,0],[-8,8,0],[2,7,0],[10,4.4,1],[19,3,6],[28,2.4,8.6],[36,2,5]],hip:.28,sh:.56,r:1.35,sp:t=>t<.15?.6:t<.6?2.2:1.1,w:9,n:9,rr:.8,hs:6,seed:67},pt);
  for(const s of[-1,1]){SKEL.paddle([2,2.4,s*7],s*1.1,17,1.25,7,pt);SKEL.paddle([-19,2.2,s*5],s*2.1,14,1.1,7,pt)}skHead([37.2,1.3,4.2],.44,.5,0,.5,()=>skHunter(17,.6,.9,1.5,8,0,pt))},
 krono(){const t=skTrunk({K:[[-51,1.8,-8],[-40,3.4,-3],[-27,8.4,0],[-12,12,0],[2,11.4,0],[13,8.4,0],[21,6,1]],hip:.36,sh:.78,r:2.3,sp:t=>t<.2?1:3.4,w:14.5,n:10,rr:1.15,hs:9.5,seed:71},bonePat);
  for(const s of[-1,1]){SKEL.paddle([8,3.4,s*12],s*1.2,23,1.9,7,bonePat);SKEL.paddle([-25,3.2,s*8],s*2.1,24,1.9,7,bonePat)}skHead([24,4.6,1.6],1.32,-.12,0,-.45,()=>skHunter(29,.72,1.25,1.5,12,0,bonePat))},
 /* the great fish: a long backbone with fine rays above and below, its tail's fork, the huge mouth's bones */
 leeds(){const at=skWay([[-46,3,5],[-28,3.4,1],[-8,4,0],[14,4.4,0],[32,4.6,-1]]),n=34;for(let i=0;i<=n;i++){const u=i/n,c=at(u),l=3+13*Math.sin((.1+u*.72)*PI);ball(c,1.1+u*.7,SKB,1,bonePat);if(hsh3(i,5,7)<.08)continue;
   for(const s of[-1,1])chain([c,[c[0]-l*.28,c[1]+.6,c[2]+s*l*.6],[c[0]-l*.62,1,c[2]+s*l]],[.62,.5,.34],SKB,s>0?2:3,bonePat)}
  for(const s of[-1,1])for(let i=0;i<8;i++)chain([[-46,3,5],[-54+i*.7,2.2,5+s*(5+i*1.1)],[-64+i*2.2,1,5+s*(11+i*1.5)]],[.7,.55,.3],SKB,4,bonePat);
  for(const s of[-1,1])for(let i=0;i<7;i++)seg([26,2.6,s*8],[14-i*1.2,1,s*(13+i*1.7)],.5,SKB,7,bonePat);
  E([39,6.4,-1],[8,4.2,6],ID,SKB,5,bonePat);for(const s of[-1,1]){skEye([43,6,-1+s*5.6],2,s,bonePat);chain([[34,2.4,-1+s*8],[45,1.4,-1+s*8.6],[53,1.8,-1+s*3]],[1.7,1.6,1.2],SKB,8,bonePat);chain([[40,8,-1+s*4],[49,7,-1+s*4.4],[53.5,4.8,-1+s*2]],[1.6,1.4,1],SKB,5,bonePat);
   for(let i=0;i<4;i++)chain([[36-i*2,7,-1+s*5],[33-i*2.2,4,-1+s*9],[35-i*2,1.2,-1+s*6]],[.75,.8,.6],SKB,6,bonePat)}},
 /* the great turtle: the ribs of its shell like the spokes of a wheel, inside a rim of plates */
 archelon(){const pt=skPat(1.2),X=17,Z=14.5;for(let i=0;i<=9;i++){const x=-14+i*3.1;vert([x,7.4-Math.abs(i-5)*.42,0],[1,0,0],1.35,.5,.2)}
  for(let i=0;i<8;i++)for(const s of[-1,1]){const x=-12+i*3.4,a=Math.atan2(s*1.15,(x)/X*1.5),e=[Math.cos(a)*X*.95,1.5,Math.sin(a)*Z*.95];rib([[x,7.2,s*1.4],[(x+e[0])*.5,6.2,e[2]*.55],[e[0]*.94,3.6,e[2]*.86],e],1.25,SKB,pt)}
  for(let i=0;i<22;i++){const a=(i+.5)/22*TAU;if(hsh3(i,3,5)<.12)continue;E([Math.cos(a)*X*1.03,1.4,Math.sin(a)*Z*1.05],[2.5,.95,1.5],Ry(-a+PI/2),SKB,4,pt)}
  for(const s of[-1,1]){SKEL.paddle([11,2,s*11],s*.95,20,1.5,7,pt);SKEL.paddle([-12,1.8,s*9],s*2.2,11,1.1,7,pt)}
  const at=skWay([[14,5,0],[19,3.4,.6],[23,2.6,1.6]]);for(let i=0;i<5;i++)ball(at(i/4),1.2,SKB,1,pt);skHead([24,1.4,2],.6,-.3,0,-.45,()=>skBeaked(12,1.7,1,3,pt))}
};
MD.skl={};
/* these came out a little bigger than the animal */
const SKFIT={aurochs:.84,santuccimeryx:.8,saber:.9,stego:.94};
function skelOf(k,d){const f=SKFIT[k]||1;lmX([f,0,0,0,f,0,0,0,f],[0,0,0],()=>SKEL[k](d),d)}
/* every animal's, a few at a time as the game loads */
{const K=Object.keys(SKEL).filter(k=>SP[k]);for(let i=0;i<K.length;i+=6){const S=K.slice(i,i+6);LATE.push(()=>{for(const k of S)MD.skl[k]=model([d=>skelOf(k,d)])})}}
/* how much lower a sea animal's lies, so its back is under the water too, not only its paddles */
const skelTall=c=>MD.skl[c.k]?MD.skl[c.k].h*(c.bsz||1)*.4:0;
/* the bones a carcass leaves, laid where it lay; a young one's are smaller. lie: how it's turned */
function skelPush(c,md,W,fl){const s=MD.skl[c.k],k=c.bsz||1,g=MD[c.k];if(s){SCL=k*(g&&md!==g?md.rad/g.rad:1);pushM(s,0,-1,0,W,c.ang,fl)}else if(MD.bones){SCL=k*md.rad/MD.bones.rad*.92;pushM(MD.bones,0,-1,0,W,c.ang,fl)}SCL=1}
