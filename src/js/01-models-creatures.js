------ creature models ---------- */
const FR=[...[...Array(8)].map((_,i)=>['walk',i,8]),...[...Array(8)].map((_,i)=>['run',i,8]),...[...Array(4)].map((_,i)=>['idle',i,4]),...[...Array(4)].map((_,i)=>['atk',i,4]),...[...Array(4)].map((_,i)=>['die',i,4])];
/* meat-eaters also get a feeding cycle: head down into the carcass, bite, tug a strip loose, lift and gulp.
   eatFix keeps the head and jaw (parts 3 and 4) out of the ground: it builds each feeding pose once to measure how low
   they reach, then builds it again with the head raised (EAT_LIFT) so the lowest point just meets the meat, a little
   above the soles of the feet */
let EAT_LIFT=0,EAT_P=0;
/* bending over to feed: everything but the legs tips forward about the hips (tail up, chest and head down) */
function eatTip(base,dec,d0,d1,M,P0,Mi){for(let i=base;i<PR.length;i++){const p=PR[i];if(p.pt===5||p.pt===6)continue;p.c=add(mv(M,sub(p.c,P0)),P0);p.R=m3(M,p.R);
  /* skin patterns are laid out on the upright body: look them up where the point was before the bend */
  if(p.pat){const f0=p.pat;p.pat=(pc,nc)=>f0(add(mv(Mi,sub(pc,P0)),P0),mv(Mi,nc))}}
 for(let i=0;i<dec.length;i++)if(i<d0||i>=d1)dec[i].p=add(mv(M,sub(dec[i].p,P0)),P0)}
/* for the two-legged hunters: find how far to bend over so the open jaws just reach the meat on the first two
   frames (bite, tear), and come up part-way on the last two (tug a strip loose, lift and gulp) */
const eatBend=F=>(a,f,n,d)=>{if(a!=='eat')return F(a,f,n,d);
 const low=P=>{EAT_P=P;const b=PR.length;F(a,f,n,[]);let hm=1e9,fm=1e9;for(let i=b;i<PR.length;i++){const p=PR[i],R=p.R,r=p.r,y=p.c[1]-Math.sqrt((R[3]*r[0])**2+(R[4]*r[1])**2+(R[5]*r[2])**2);
  if(p.pt===3||p.pt===4)hm=Math.min(hm,y);else if(p.pt===5||p.pt===6)fm=Math.min(fm,y)}PR.length=b;return[hm,fm]};
 const[h0,fm]=low(0),tg=fm+.45+[0,0,.18,.42][f]*(h0-fm);let lo=0,hi=1.4;
 if(h0<=tg)EAT_P=0;else{for(let it=0;it<18;it++){const m=(lo+hi)/2;if(low(m)[0]>tg)lo=m;else hi=m}EAT_P=(lo+hi)/2}
 const r=F(a,f,n,d);EAT_P=0;return r};
const eatFix=F=>(a,f,n,d)=>{if(a!=='eat')return F(a,f,n,d);EAT_LIFT=0;
 for(let it=0;it<3;it++){const b=PR.length;F(a,f,n,[]);let hm=1e9,fm=1e9;
  for(let i=b;i<PR.length;i++){const p=PR[i],R=p.R,r=p.r,y=p.c[1]-Math.sqrt((R[3]*r[0])**2+(R[4]*r[1])**2+(R[5]*r[2])**2);if(p.pt===3||p.pt===4)hm=Math.min(hm,y);else if(p.pt===5||p.pt===6)fm=Math.min(fm,y)}
  PR.length=b;const need=fm+.45-hm;if(Math.abs(need)<.05||fm>1e8)break;EAT_LIFT=Math.max(0,EAT_LIFT+need);if(EAT_LIFT===0)break}
 const r=F(a,f,n,d);EAT_LIFT=0;return r};
/* the parasaurolophus has a trot as well (FL.trot) */
const FRP=[...FR,...[...Array(8)].map((_,i)=>['trot',i,8])],FRM=[...FRP,['call',0,1]]/* the mammoth's, with its trumpet last */,FRB=[...FR,['call',0,1]]/* the brachiosaurus's, with its bellow last */;
const FRC=[...FR,...[0,1,2,3].map(i=>['eat',i,4])];
const DIR8=[...Array(8)].map((_,i)=>i*PI/4);
const FRS=(L)=>L.flatMap(([a,n])=>[...Array(n)].map((_,i)=>[a,i,n]));
const PF=FRS([['walk',8],['run',8],['idle',8],['act',8],['die',6],['hurt',2],['grab',6],['rise',5],['swim',8],['shake',4],['skin',4],['climb',8],['eat',8]]),PO={};PF.forEach(([a,f],i)=>{if(!f)PO[a]=i});PO.actd=PF.length;/* the spear sets have 8 more: the downward thrust */
const PFS=[...PF,...FRS([['actd',8]])];
/* empty hands also have 8 on a mount: 4 at a stand or walk, 4 at a run */
const PFR=[...PF,...FRS([['ride',8]])];PO.ride=PF.length;
const framesFor=t=>t.endsWith('spear')?PFS:t==='fist'?PFR:PF;
const FRA=FRS([['swim',8],['idle',4],['atk',4],['die',4]]),PTF=FRS([['fly',8],['glide',2],['dive',2],['die',2],['perch',2]]),QTF=FRS([['fly',8],['glide',2],['walk',8],['idle',4],['atk',4],['die',2],['launch',7]]),QF={glide:8,walk:10,idle:18,atk:22,die:26,launch:28,flap:35},/* its young have one more: standing, beating its wings */QYF=QTF.concat(FRS([['flap',8]])),PTF_PERCH=14;
const SPC={
 compy:{k:.46,m:'cmp',s:'cmpS',b:'cmpB',hd:1.15,neck:1.2,tail:1.15,leg:1.05,body:.9,arm:1,eye:'#100c08',str:0,spot:1},
 raptor:{k:1,m:'rap',s:'rapS',b:'rapB',hd:.92,neck:1.12,tail:.95,leg:1.14,body:.8,arm:1.1,eye:'#ffd23a',str:1,quill:1},
 imperobator:{k:1.2,m:'imp',s:'impS',b:'impB',hd:1,neck:1.3,tail:.85,leg:1.3,body:.72,arm:1.35,eye:'#e8a020',str:0,mot:1,wing:1,mask:1},
 rex:{lips:1,face:1,nx:16.2,k:2.2,m:'rex',s:'rexS',b:'rexB',hd:1.05,neck:0.557,tail:1.375,leg:1.08,body:1.085,arm:.74,shX:11.9,shY:-1.4,shZ:2.6,eye:'#d09a28',str:0,mot:1,teeth:1,cr:0.8,bh:1.18,by:0.5,tb:0.67,tu:2.1,td:0.5}};
const thPat=(S,Q)=>{const fq=TAU/(5.2*S.k);return(pc,nc)=>{const sp=(hsh3(Math.floor(pc[0]/S.k),Math.floor(pc[1]/S.k),Math.floor(pc[2]/S.k))-.5)*.08;
 /* the T-rex: brown above, pale below one smooth line (Q.cl) that runs along the lips, down the throat and along the lower chest and belly, narrowing away at the hips */
 if(S.face&&Q&&Q.hc){const rx=pc[0]-Q.hc[0];
  if(Q.cl){const L=Q.cl(pc[0]);if(L!==null&&pc[1]<L+(vn3(pc[0]*.35/S.k,pc[1]*.35/S.k,pc[2]*.35/S.k+3)-.5)*1.4*S.k)return[S.b,sp]}
  if(nc[1]<-.36)return[null,sp]}
 if(nc[1]<-.36)return[S.b,sp];
 if(S.str&&nc[1]>.3&&Math.sin(pc[0]*fq+pc[1]*.3/S.k+vn3(pc[0]*.3/S.k,pc[1]*.3/S.k,pc[2]*.3/S.k)*3)>.62)return[S.s,sp];
 if(S.spot&&nc[1]>.1&&vn3(pc[0]*1.3,pc[1]*1.3,pc[2]*1.3)>.66)return[S.s,sp];
 if(S.mot&&nc[1]>.3&&vn3(pc[0]*(S.face?.7:.32)/S.k+3,pc[1]*(S.face?.7:.32)/S.k,pc[2]*(S.face?.7:.32)/S.k)>(S.face?.66:.6))return[S.s,sp];
 return[null,sp]}};
function theroM(S,an,f,nf,dec){
 const k=S.k,B=S.body,Lg=S.leg,Hd=S.hd,q=f/nf,hipH=12*k*Lg,st=4.8*k*Lg,lift=2.8*k*Lg;
 const ft=ph=>{ph=((ph%1)+1)%1;if(ph<.55)return[st*(.5-ph/.55),0];const s=(ph-.55)/.45,e=sm(s);return[-st/2+st*e,lift*Math.sin(PI*s)]};
 let fl=[1.4*k,0],fr=[-1.4*k,0],bob=0,hx=0,hy=0,jaw=.05,br=1,ts=0,tA=0,armS=0,roll=0,tl=0;
 if(an==='walk'){fl=ft(q);fr=ft(q+.5);bob=.6*k*Math.cos(q*4*PI);ts=q*TAU;tA=1.9*k;hy=-.45*k*Math.cos(q*4*PI);armS=Math.sin(q*TAU)*.35}
 else if(an==='run'){const g=gait(st*1.6,lift*1.35,.42);fl=g(q);fr=g(q+.5);bob=-1.1*k+.9*k*Math.cos(q*4*PI);ts=q*TAU;tA=.7*k;hx=1.9*k;hy=-2.3*k-.6*k*Math.cos(q*4*PI);tl=1.2*k;armS=.15*Math.sin(q*TAU);jaw=.2}
 else if(an==='idle'){br=1+.05*Math.sin(q*TAU);hy=.55*k*Math.sin(q*TAU);hx=.3*k*Math.sin(q*TAU+1);ts=q*TAU;tA=.9*k;jaw=.05+.06*Math.max(0,Math.sin(q*TAU))}
 else if(an==='eat'){fl=[2.2*k,0];fr=[-1.8*k,0];bob=[-.9,-1,-.7,-.5][f]*k;hx=[1.5,1.6,1,.6][f]*k;jaw=[.75,.06,.1,.4][f];
  hy=-[2.4,2.4,1.6,.6][f]*k;tA=.7*k;ts=f*1.2;tl=[.4,.5,.2,0][f]*k;br=1+[0,0,.02,.05][f]}
 else if(an==='atk'){fl=[2.6*k,0];fr=[-2.2*k,0];hx=[-2.8,4.4,3.8,1.2][f]*k*(S.teeth?.7:1);hy=[1.8,-2,-1.4,0][f]*k;jaw=[.65,1.05,.05,.25][f];bob=[.5,-.7,-.5,0][f]*k;tA=1.2*k;ts=f*1.4;tl=[.6,-.4,-.2,0][f]*k}
 else{roll=[.35,.85,1.3,1.52][f];fl=[2.2*k,.4*k];fr=[-.6*k,1.6*k];jaw=.55;tA=.6*k;ts=f}
 const y0=hipH+bob,sk=S.m,Q={},pat=thPat(S,Q),base=PR.length,BH=S.bh||1,BY=(S.by||0)*k;
 E([-.6*k,y0+.6*k+BY,0],[5.2*k*B,4.6*k*B*(S.lips?1:BH),4*k*B],ID,sk,1,pat);
 if(S.lips)seg([9*k*B,y0+2.6*k+BY,0],[-6*k*B,y0+2.4*k+BY,0],3.4*k,sk,1,pat,.6);
 E([4.4*k*B,y0-.2*k+BY,0],[5.7*k*B,4.9*k*B*br*BH,4.3*k*B*br],ID,sk,1,pat);
 const lx=an==='atk'?hx*.3:0;E([8.9*k*B+lx,y0+1.1*k+BY,0],[4.5*k*B,4.3*k*B*br*BH,3.7*k*B],ID,sk,1,pat);
 const nb=[11*k*B+lx*1.2,y0+3*k+BY,0],hb=[(S.nx||13.8)*k*B+hx*.85,y0+7.2*S.neck*k+hy*.8,0],Hc=[hb[0]+3.2*k*Hd+hx*.15,hb[1]+1.3*k*Hd+hy*.2,0],kh=k*Hd;Q.hc=Hc;Q.kh=kh;Q.y0=y0;Q.bx=4*k*B;
 if(S.face){const P=[[Hc[0]+9*kh,Hc[1]-3*kh],[Hc[0]-1.6*kh,Hc[1]-2.3*kh],[9.4*k*B,y0+1.1*k+BY-4.3*k*B*BH*.5],[4.4*k*B,y0-.2*k+BY-4.9*k*B*BH*.5],[-.6*k*B,y0+.6*k+BY-4.6*k*B*.95]];
  Q.cl=x=>{if(x>P[0][0]+2||x<P[4][0])return null;for(let i=1;i<P.length;i++)if(x>=P[i][0]){const a=P[i-1],b=P[i],t=(a[0]-x)/(a[0]-b[0]),u=t*t*(3-2*t);return a[1]+(b[1]-a[1])*u}return null}}
 smooth([nb,lrp(nb,hb,.5),hb],S.lips?[3.4*k*B,3*k*B,2.75*k*B]:[3*k*B,2.6*k*B*(S.neck<1?1.25:1),2.3*kh],6,sk,S.lips?1:3,pat);
 const bx=S.teeth?1:0;E(Hc,[3.9*kh,(2.75+bx*.45)*kh,2.45*kh],ID,sk,3,pat,bx);
 if(S.lips){const t0=[Hc[0]-2.2*kh,Hc[1]-1.6*kh,0],t1=[9.4*k*B+lx,y0-1.2*k+BY,0];{const[o]=curve([t0,lrp(t0,t1,.5),t1],[0,0,0],6);for(let i=1;i<o.length;i++){const r=(1.5+1.1*(i-.5)/6)*k;seg(o[i-1],o[i],r,sk,1,pat,.95)}}}
 if(S.cr)E([Hc[0]-1.6*kh,Hc[1]+S.cr*.45*kh,0],[2.6*kh,(2.6+S.cr*.5)*kh,2.5*kh],ID,sk,3,pat);
 E([Hc[0]+3.9*kh,Hc[1]-.6*kh,0],[3.6*kh,(1.95+bx*.35+(S.lips?.4:0))*kh,1.75*kh],ID,sk,3,pat,bx);
 if(bx)for(const s of[-1,1]){if(S.lips)E([Hc[0]+1.3*kh,Hc[1]+2.05*kh,1.55*kh*s],[1.7*kh,.5*kh,.5*kh],Rz(.1),sk,3,pat);else E([Hc[0]+1.1*kh,Hc[1]+2.3*kh,1.5*kh*s],[1.5*kh,.65*kh,.75*kh],ID,sk,3,pat)}
 const J=[Hc[0]-1.4*kh,Hc[1]-1.5*kh,0],ja=-.12-jaw*(S.lips&&jaw>.3?.55:.72),jd=[Math.cos(ja),Math.sin(ja),0];
 if(S.lips&&jaw>.3){const JO=[Hc[0]-2.6*kh,Hc[1]-2.1*kh,0],oa=-.1-jaw*.45,od=[Math.cos(oa),Math.sin(oa),0],OR=fr3(od,[0,1,0]),op=t=>add(JO,scl(od,t*kh));
  E(op(2.3),[2.6*kh,1.3*kh,2*kh],OR,sk,4,pat);E(op(5.2),[2.6*kh,.9*kh,1.55*kh],OR,sk,4,pat);
  
  for(let i=0;i<6;i++)for(const s of[-1,1]){dec.push({p:[Hc[0]+(.4+i*1.2)*kh,Hc[1]-(2.55+i*.06)*kh,s*1.1*kh],c:'#f6f0dc',b:.6*kh});if(i<5)dec.push({p:add(op(3+i*.85),mv(OR,[0,.9*kh-i*.04*kh,1.05*kh*s])),c:'#f6f0dc',b:.6*kh})}}
 else{E(add(J,scl(jd,3.9*kh)),[4.3*kh,(S.lips?1.2:1.15)*kh,(S.lips?1.7:1.6)*kh],fr3(jd,[0,1,0]),sk,4,pat);
  /* a hidden piece inside the closed jaw, so open and closed frames have the same pieces and share one skin pattern */
  if(S.lips)E(add(J,scl(jd,3.9*kh)),[.3*kh,.3*kh,.3*kh],ID,sk,4,pat)}
 /* the inside of the mouth: always there (tucked away inside the head when shut) so open and shut frames blend */
 if(!S.lips){if(jaw>.3)E([Hc[0]+2.8*kh,Hc[1]-1.95*kh,0],[3.2*kh,.95*kh*Math.min(1.4,jaw*1.3),1.25*kh],ID,'mouth',3);else E([Hc[0]+1.5*kh,Hc[1]-.5*kh,0],[.3*kh,.2*kh,.3*kh],ID,'mouth',3)}
 for(const s of[-1,1]){dec.push({eye:1,p:[Hc[0]+1*kh,Hc[1]+.95*kh,s*2.12*kh],c:S.eye,g:S.eye!=='#100c08',b:1.6*kh,c2:k>2?'#2a2414':null})}
 if(jaw<.3)for(let i=0;i<9;i++)for(const s of[-1,1]){const x=-1+i*.95,y=S.lips?-(2.35+i*.08):-(1.95+i*.06),u=(x-3.9)/3.6,zs=S.lips?Math.max(.6,1.75*Math.sqrt(Math.max(0,1-u*u-((y+.6)/3.1)**2))):1.62;
  dec.push({p:[Hc[0]+x*kh,Hc[1]+y*kh,s*zs*kh],c:'#1c120e',b:1.2*kh})}
 if(!S.lips&&(S.teeth||jaw>.3))for(let i=0;i<5;i++)for(const s of[-1,1]){dec.push({p:[Hc[0]+(1.4+i*1.3)*kh,Hc[1]-2.35*kh,s*1.5*kh],c:'#f6f0dc',b:1.2*kh});
  if(jaw>.3)dec.push({p:add(add(J,scl(jd,(2.2+i*1.2)*kh)),[0,1.05*kh,s*1.3*kh]),c:'#f6f0dc',b:1.2*kh})}
 const tb=[-4.2*k*B,y0+1.2*k+BY,0],TL=22*k*S.tail,tp=[tb],tr=[3.9*k*B*(S.tb||1)];
 for(let i=1;i<=8;i++){const t=i/8;tp.push([tb[0]-t*TL,tb[1]+(S.tu||0)*k*Math.sin(t*PI*.7)-t*t*3.2*k*(S.td??1)+tl*t,tA*Math.sin(ts-t*2.4)*Math.pow(t,1.3)]);tr.push(Math.max(.5*k,3.9*k*B*(S.tb||1)*(1-t*.88)))}
 if(S.wing){/* a feathered tail: a slim core and a broad, flat fan of long feathers spreading wider towards the end,
    the tips barred dark (seen from above it reads as a fan, not a tapering lizard tail) */
  smooth(tp,tr.map((r,i)=>r*(i<2?.85:.5)),16,sk,2,pat);
  for(let i=2;i<=8;i++){const t=i/8,c=tp[i],w=(1+t*2.6)*k,dd=sub(tp[Math.min(8,i+1)],tp[i-1]),dl=len(dd)||1,ux=scl(dd,1/dl);
   E(c,[2.6*k,.3*k,w],fr3(ux,[0,1,0]),'impF',2,(pc)=>{const r=sub(pc,c),side=Math.abs(r[2])/w;return t>.6&&Math.sin((pc[0]-pc[2])*1.7/k)>0||side>.8&&t>.4?['impK',0]:[null,(hsh3(pc[0]*2|0,pc[1]*2|0,pc[2]*2|0)-.5)*.12]})}}
 else smooth(tp,tr,16,sk,2,pat);
 if(S.wing){/* shaggy feathers: tufts along the back, over the hips and down the neck and chest break up the smooth outline */
  for(let i=0;i<10;i++){const x=(9-i*1.6)*k*B,y=y0+(3.4+Math.sin(i*1.7)*.5)*k+BY+(i<3?1.5*k*(3-i)/3:0);ball([x+(hsh3(i,1,2)-.5)*k,y,(hsh3(i,5,7)-.5)*1.4*k],(1.2+hsh3(i,3,3)*.7)*k,sk,1,pat)}
  for(let i=0;i<6;i++){const t=i/5,p=lrp(nb,hb,t);ball([p[0]-.6*k,p[1]+.4*k,(i%2?.6:-.6)*k],(1.5-t*.5)*k,sk,3,pat);ball([p[0]+1.2*k,p[1]-1.1*k,0],(1.3-t*.4)*k,'impB',3)}
  for(let i=0;i<5;i++)ball([(7.5-i*2.2)*k*B,y0-3.2*k+BY+(i%2)*.4*k,(i%2?1:-1)*1.2*k],1.3*k,'impB',1)}
 if(S.quill)for(let i=0;i<4;i++)dec.push({p:[ -1*k-i*2.6*k,y0+5.3*k-i*.3*k,0],c:'#3a1810',b:1.4});
 const DL0=dec.length;for(const s of[-1,1]){const z=2.8*k*B*s,F=s<0?fl:fr,H=[-.4*k,y0-.4*k,z],T=[F[0]+1.4*k*Lg,F[1],z],A=[F[0]-1.1*k*Lg,F[1]+3.3*k*Lg,z],K=ik2(H,A,6.2*k*Lg,6.6*k*Lg,1),pid=s<0?5:6;
  const lp=S.face?(pc,nc)=>[null,(hsh3(Math.floor(pc[0]/k),Math.floor(pc[1]/k),Math.floor(pc[2]/k))-.5)*.08]:pat;
  seg(H,K,2.75*k*Lg*B,sk,pid,lp);seg(K,A,1.45*k*Lg,sk,pid,lp);seg(A,T,1.05*k*Lg,sk,pid,lp);
  E([T[0]+.4*k,T[1]+.55*k,z],[1.9*k*Lg,.75*k*Lg,1.3*k*Lg],ID,sk,pid);
  dec.push({p:[T[0]+2.3*k*Lg,T[1]+.35*k,z],c:'#e8dcc0',b:1.2})}const DL1=dec.length;
 if(S.lips){/* the T-rex's arms, placed from the reference side view: the shoulder on the side of the chest at about
    mid-height, the upper arm down and back to the elbow, the forearm hanging so the two clawed fingers end at the
    belly line. About a metre long */
  for(const s of[-1,1]){const sw=(armS+(an==='idle'?.12*Math.sin(q*TAU*2):0))*k,pid=s<0?7:8,ap=(pc)=>[null,(hsh3(Math.floor(pc[0]/k),Math.floor(pc[1]/k),Math.floor(pc[2]/k))-.5)*.08],
   sh=[30+lx,y0+4.2+BY*0,7.9*s],el=[26.1+lx+sw*.5,y0+.5,8.5*s],hd2=[24.6+lx+sw,y0-3.4,7.9*s];
   seg(sh,el,.58*k,sk,pid,ap);seg(el,hd2,.46*k,sk,pid,ap);ball(hd2,.42*k,sk,pid,ap);
   for(const z of[-.25,.25]){const f0=add(hd2,[.15*k,-.25*k,z*k*s]),f1=add(f0,[.2*k,-.6*k,0]),f2=add(f1,[.35*k,-.4*k,0]);seg(f0,f1,.17*k,sk,pid,ap);seg(f1,f2,.1*k,'horn',pid)}}}
 else for(const s of[-1,1]){const a=S.arm,sh=[(S.shX||10)*k*B+lx,y0+(S.shY??-.3)*k,(S.shZ||2.6)*k*B*s],sw=armS+(an==='idle'?.15*Math.sin(q*TAU*2):0),
  el=add(sh,[1.3*k*a+sw*s*k*a,-2.8*k*a,.4*k*s]),hd=add(el,[2.5*k*a,.35*k*a,0]),pid=s<0?7:8,rr=k*Math.max(a,.62)*(S.shX?.8:1);
  if(S.shX)ball(add(sh,[-.3*k,.2*k,-.4*k*s]),1.35*rr,sk,1,pat);const ap=S.face?(pc)=>[null,(hsh3(Math.floor(pc[0]/k),Math.floor(pc[1]/k),Math.floor(pc[2]/k))-.5)*.08]:pat;seg(sh,el,1.05*rr,sk,pid,ap);seg(el,hd,.78*rr,sk,pid,ap);
  if(S.shX){ball(add(hd,[.5*k*a,0,0]),.85*rr,sk,pid,pat);for(const c of[-.45,.45])dec.push({p:add(hd,[1.6*k*a,-.5*k*a,c*k*a]),c:'#efe6cc',b:1.6})}
  else dec.push({p:add(hd,[.9*k*a,-.3*k,0]),c:'#e8dcc0',b:1});
  /* feathered arms (the imperobator): a broad fan of feathers trailing back and down from the forearm, the tips barred
     dark; it flares out wide in the lunge */
  if(S.wing){const fl2=an==='atk'?[.2,.9,1.1,.4][f]:an==='run'?.3:0,wc=add(lrp(el,hd,.4),[-3.2*k*a,-1.4*k*a+fl2*1.4*k,s*(2+fl2*1.6)*k]),
    wp=(pc)=>{const r=sub(pc,wc);return(r[1]<-.2*k*a||r[0]<-1.2*k*a)&&Math.sin((r[0]-r[1])*2.2/k)>-.3?['impK',0]:[null,(hsh3(pc[0]*2|0,pc[1]*2|0,pc[2]*2|0)-.5)*.1]};
   E(wc,[5.2*k*a,.45*k,2.8*k*a],m3(Rz(.45),Rx(s*(1.25-fl2*.5))),'impF',pid,wp)}}
 if(S.mask){/* a dark stripe back through the eye, and a fluffy ruff where the neck meets the body */
  for(const s of[-1,1])for(let i=0;i<4;i++)dec.push({p:[Hc[0]+(.2-i*.9)*kh,Hc[1]+(.85-i*.12)*kh,s*2.05*kh],c:'#2a2624',b:1.3*kh});
  E([nb[0]-.8*k,nb[1]-.4*k,0],[3.6*k*B,3.4*k*B,3.3*k*B],ID,sk,1,pat);
  /* a few long feathers laying back off the back of the head, the tips dark */
  for(const[z,L,up]of[[-.75,4.6,.6],[-.25,5.6,1.1],[.25,5.2,.9],[.75,4.2,.5]]){const p0=[Hc[0]-1.2*kh,Hc[1]+1.7*kh,z*kh],p1=[Hc[0]-(1.2+L*.55)*kh,Hc[1]+(1.9+up*.6)*kh,z*1.25*kh],p2=[Hc[0]-(1.2+L)*kh,Hc[1]+(1.6+up)*kh,z*1.5*kh];
   chain([p0,p1],[.55*kh,.4*kh],'impF',3);chain([p1,p2],[.4*kh,.12*kh],'impK',3)}}
 if(an==='eat'&&EAT_P)eatTip(base,dec,DL0,DL1,Rz(-EAT_P),[-.4*k,y0-.4*k,0],Rz(EAT_P));
 if(roll)xform(base,dec,Rx(roll),y0,y0+(4.2*k*B-y0)*Math.min(1,roll/1.5))}
const prhPat=(pc,nc)=>{const sp=(hsh3(Math.floor(pc[0]),Math.floor(pc[1]),Math.floor(pc[2]))-.5)*.12;
 if(nc[1]<-.35)return['prhB',sp];if(nc[1]>.1&&vn3(pc[0]*.18,pc[1]*.18,pc[2]*.18)>.5)return['prhS',sp];return[null,sp]};
const triPat=(pc,nc)=>{const sp=(hsh3(Math.floor(pc[0]),Math.floor(pc[1]),Math.floor(pc[2]))-.5)*.12;
 if(nc[1]<-.4)return['triB',sp];if(nc[1]>.15&&vn3(pc[0]*.22,pc[1]*.22,pc[2]*.22)>.56)return['triS',sp];return[null,sp]};
const frillPat=(fc,a1,Rr,Rw=Rr)=>(pc)=>{const rel=sub(pc,fc),u=(rel[0]*a1[0]+rel[1]*a1[1]+rel[2]*a1[2])/Rr,w=rel[2]/Rw,d=Math.hypot(u,w);
 if(d>.8)return['frilR',0];return[null,vn3(pc[0]*.55,pc[1]*.55,pc[2]*.55)>.62?-.26:(hsh3(pc[0]|0,pc[1]|0,pc[2]|0)-.5)*.1]};
/* a two-bone limb from H to the ankle A (lengths l1, l2), the joint bending toward pole */
function limb2(H,A,l1,l2,pole){const v=sub(A,H),D=Math.min(len(v),l1+l2-.05),u=nrm(v),a=(l1*l1-l2*l2+D*D)/(2*D),h=Math.sqrt(Math.max(0,l1*l1-a*a));
 let p=sub(pole,scl(u,dot3(pole,u)));p=nrm(p);return[add(add(H,scl(u,a)),scl(p,h)),add(H,scl(u,D))]}
/* triceratops, built from the real animal's proportions. The back is highest over the hips and slopes down to lower
   shoulders; the hind legs are long near-straight columns, the front legs shorter with the elbows bent back; the tail
   tapers off the hips, held clear of the ground. The head is about a third of the body, carried low: a cranium
   behind the eyes, a long deep face angled down, heavy cheeks, a short nose horn and a hooked beak, with two long
   brow horns pointing forward. The frill is part of the skull: it grows from the back of the head, leans back about
   40 degrees and rises clear above the shoulders, its lower corners at the cheeks, bony knobs along the rim. Walks
   one foot at a time (back left, front left, back right, front right); the charge is a trot */
/* V=1: the pachyrhinosaurus, the triceratops' cold-country cousin: no horns on the face but a broad,
   flat, rough boss across the top of the snout and smaller ones over the eyes; a shorter frill with a knobbly rim,
   small spikes round its edge and two pairs of curved spikes on top pointing up and forward; grey and green-grey */
/* SAD: yours, saddled; 'trot': its gallop, a longer stride than the charge */
function trikeM(an,f,nf,dec,J=0,V=0,SAD=0){const k=1,kh=k*(1+.55*J),hn=1-.8*J,TP0=V?prhPat:triPat,TP=J?babyPat(TP0):TP0,q=f/nf,st=6.6*k,lf=2.4*k;
 const ft=ph=>{ph=((ph%1)+1)%1;if(ph<.7)return[st*(.5-ph/.7),0];const s=(ph-.7)/.3;return[-st/2+st*sm(s),lf*Math.sin(PI*s)]};
 let F=[[1.5*k,0],[-.5*k,0],[.5*k,0],[-1.5*k,0]],bob=0,hx=0,hy=0,hd=0,ts=0,tA=0,br=1,roll=0;
 if(an==='walk'){/* one foot at a time: left hind, left fore, right hind, right fore */F=[ft(q+.75),ft(q+.25),ft(q),ft(q+.5)];bob=.5*k*Math.cos(q*4*PI);ts=q*TAU;tA=1.8*k;hy=.4*k*Math.sin(q*TAU*2);hd=.04*Math.sin(q*TAU*2)}
 else if(an==='run'){const g=gait(st*1.7,lf*1.8,.45);F=[g(q+.5),g(q),g(q),g(q+.5)];bob=-.6*k+1*k*Math.cos(q*4*PI);ts=q*TAU;tA=1.1*k;hd=.22;hy=-1.2*k;hx=1*k}
 else if(an==='trot'){const g=gait(14.9*k,lf*2.1,.36);F=[g(q+.42),g(q+.5),g(q),g(q+.08)];bob=-.3*k+1.15*k*Math.cos(q*4*PI);ts=q*TAU;tA=.9*k;hd=.26+.05*Math.sin(q*TAU*2);hy=-1.6*k;hx=1.4*k}
 else if(an==='idle'){br=1+.035*Math.sin(q*TAU);hd=.06*Math.sin(q*TAU);hy=.3*k*Math.sin(q*TAU);ts=q*TAU;tA=.8*k}
 else if(an==='atk'){hx=[-1.5,3.4,3,1][f]*k;hy=[1,-2.6,-2.2,0][f]*k;hd=[-.2,.45,.4,.1][f];bob=[.3,-.6,-.5,0][f]*k}
 else roll=[.35,.85,1.3,1.5][f];
 const Y=bob,base=PR.length,sk=V?(J?'prhJ':'prh'):J?'triJ':'tri',BK=V?'prhK':'beak',HN=V?'prhK':'horn';
 /* body: rump (highest), barrel, chest and shoulders (lower) */
 E([-9*k,18.5*k+Y,0],[8.5*k,8.8*k*br,7.4*k*br],ID,sk,1,TP);E([-1*k,17*k+Y,0],[10.5*k,8.6*k*br,8.8*k*br],ID,sk,1,TP);E([7.5*k,15*k+Y,0],[7.5*k,7.8*k*br,7.6*k],ID,sk,1,TP);
 const tp=[[-15*k,19*k+Y,0]],tr=[5.6*k];for(let i=1;i<=6;i++){const t=i/6;tp.push([-15*k-t*28*k*(1-.42*J),19*k+Y-t*11*k+Math.sin(t*PI)*1.2*k,tA*Math.sin(ts-t*2)*t]);tr.push(5.6*k*(1-t*.88))}smooth(tp,tr,12,sk,2,TP);
 /* head: O is the back of the skull, where the frill grows from. Face parts sit in a frame pitched nose-down */
 const O=[(17-2.4*J)*k+hx,(16.4-.6*J)*k+Y+hy,0],HR=Rz(-hd),FD=m3(HR,Rz(-.28)),FB=1.4,hp=v=>add(O,mv(FD,scl([v[0]-FB,v[1],v[2]],kh))),fp=v=>add(O,mv(HR,scl(v,kh))),hb=(b,v)=>hp([b[0]+(v[0]-b[0])*hn,b[1]+(v[1]-b[1])*hn,b[2]+(v[2]-b[2])*hn]);
 /* a thick neck from the shoulders, under the frill, into the jaw hinge behind the cheek */
 {const J=hp([3.4,-2.2,0]);smooth([[10.5*k,15.6*k+Y,0],[13.6*k+hx*.4,15.8*k+Y+hy*.4,0],lrp([13.6*k+hx*.4,15.8*k+Y+hy*.4,0],J,.6),J],[5.6*k,5.2*k,4.4*k,3.4*k],8,sk,1,TP);
  E(hp([7,-1,0]),[2.8*kh,2.9*kh,2.8*kh],FD,sk,3,TP)}
 /* face (pitched nose-down): forehead, a long deep face, cheeks, snout, hooked beak, short nose horn, long brow horns.
    There is no skull bulge behind the eyes: that is where the frill begins */
 E(hp([5.5,1.8,0]),[3.2*kh,2.6*kh,3*kh],FD,sk,3,TP);
 E(hp([7.5,-.2,0]),[5*kh,3.6*kh,2.8*kh],FD,sk,3,TP);
 E(hp([7.8,-2.6,0]),[2.8*kh,2.2*kh,3.3*kh],FD,sk,3,TP);
 E(hp([11.5,-.6,0]),[2.6*kh,2.6*kh,1.9*kh],FD,sk,3,TP);
 chain([hp([13.2,.4,0]),hp([14.8,-1.4,0]),hp([15.2,-3.4,0])],[1.6*kh,1.1*kh,.4*kh],'beak',3);
 seg(hp([10.8,-3.2,0]),hp([13.6,-3.6,0]),1*kh,'beak',3);
 if(V){/* the nose boss: a broad, flat, rough pad over the snout; smaller pads over the eyes */
  E(hp([10.2,2.2,0]),[3.8*kh,1.6*kh,2.4*kh],FD,'prhK',3);E(hp([8,2.4,0]),[1.8*kh,1.2*kh,2*kh],FD,'prhK',3);
  for(const s of[-1,1])E(hp([4.8,3.2,1.9*s]),[1.4*kh,.9*kh,1.2*kh],FD,'prhK',3)}
 else{chain([hp([11.6,2,0]),hb([11.6,2,0],[12.6,3.8,0]),hb([11.6,2,0],[13.1,5,0])],[1*kh*(1-.35*J),.55*kh*(1-.35*J),.15*kh],'horn',3);
 for(const s of[-1,1])chain([hp([4.2,3.6,2.1*s]),hb([4.2,3.6,2.1*s],[8.5,6.2,2.6*s]),hb([4.2,3.6,2.1*s],[13,7.6,2.8*s]),hb([4.2,3.6,2.1*s],[16.5,7.8,2.8*s])],[1.45*kh*(1-.4*J),1*kh*(1-.4*J),.55*kh*(1-.3*J),.15*kh],'horn',s<0?9:10)}/* (5 to 8 are the legs) */
 for(const s of[-1,1])dec.push({eye:1,p:hp([4.3,1.8,3.5*s]),c:'#120c08',b:1.6*(1+.7*J)});
 /* the frill: a broad flat plate rising from right behind the eyes, leaning back about 30 degrees, reaching well above
    the shoulders, its lower corners down at the jaw behind the cheeks; skin-coloured where it leaves the head, bony
    knobs along the rim */
 const a1=mv(HR,nrm([-.5,.866,0])),nv=mv(HR,nrm([.866,.5,0])),FRR=11*kh*(1-.42*J)*(V?.74:1),FRW=11*kh*(1-.42*J)*(V?.84:1),fc=add(fp([2.6,-3.4,0]),scl(a1,FRR));
 const rim=t=>add(add(fc,scl(a1,Math.cos(t)*FRR)),[0,0,Math.sin(t)*FRW]),rd=t=>nrm(add(scl(a1,Math.cos(t)*FRR),[0,0,Math.sin(t)*FRW]));
 if(V){E(fc,[FRR,1.1*k,FRW],cols(a1,nv,[0,0,1]),J?'prhFJ':'prhF',4,(pc)=>{const rel=sub(pc,fc),u=(rel[0]*a1[0]+rel[1]*a1[1]+rel[2]*a1[2])/FRR,w=rel[2]/FRW;return Math.hypot(u,w)>.8?['prhS',0]:[null,(hsh3(pc[0]|0,pc[1]|0,pc[2]|0)-.5)*.12]});
  /* knobs and short spikes round the rim; on top, two pairs of long spikes curving up and forward */
  for(let i=0;i<13;i++){const t=(i/12-.5)*PI*1.3;ball(rim(t),.75*k*(1-.55*J),'prhK',4);if(Math.abs(t)>.75)chain([rim(t),add(rim(t),scl(rd(t),1.6*kh*(1-.5*J)))],[.6*kh,.12*kh],'prhK',4)}
  for(const[t,L]of[[-.16,1],[.16,1],[-.46,.75],[.46,.75]]){const p0=rim(t),o=rd(t),Lk=L*kh*(1-.55*J);
   chain([p0,add(p0,add(scl(o,2.2*Lk),scl(nv,.5*Lk))),add(p0,add(scl(o,3.8*Lk),scl(nv,1.9*Lk))),add(p0,add(scl(o,4.6*Lk),scl(nv,3.4*Lk)))],[.85*Lk,.6*Lk,.35*Lk,.1*Lk],'prhK',4)}}
 else{E(fc,[FRR,1.1*k,FRW],cols(a1,nv,[0,0,1]),J?'frilJ':'fril',4,frillPat(fc,a1,FRR,FRW,1));
 for(let i=0;i<11;i++){const t=(i/10-.5)*PI*1.24;ball(rim(t),.8*k*(1-.55*J),'horn',4)}}
 /* legs: [front left, front right, back left, back right] */
 for(let i=0;i<4;i++){const s=i%2?1:-1,fr=i<2,ff=F[i];
  if(fr){const H=[8*k,13*k+Y,4.6*k*s],P=[8.6*k+ff[0],ff[1],5.6*k*s],A=add(P,[0,1.6*k,0]),[K,A2]=limb2(H,A,6.9*k,6.6*k,[-1,0,.6*s]);
   seg(H,K,3*k,sk,5+i,TP);seg(K,A2,2.3*k,sk,5+i,TP);E(add(P,[.5*k,1*k,0]),[2.6*k,1.15*k,2.4*k],ID,sk,5+i);
   for(const z of[-1,0,1])dec.push({p:add(P,[2.9*k,.5*k,z*1.1*k]),c:'#e8dcc0',b:1.4})}
  else{const H=[-8*k,16.6*k+Y,5*k*s],P=[-8*k+ff[0],ff[1],5.4*k*s],A=add(P,[-.6*k,3*k,0]),[K,A2]=limb2(H,A,8.6*k,6.8*k,[1,0,.2*s]);
   seg(H,K,3.8*k,sk,5+i,TP);seg(K,A2,2.7*k,sk,5+i,TP);seg(A2,add(P,[.6*k,1*k,0]),2.1*k,sk,5+i,TP);E(add(P,[.9*k,1*k,0]),[2.9*k,1.2*k,2.6*k],ID,sk,5+i);
   for(const z of[-1,0,1])dec.push({p:add(P,[3.4*k,.5*k,z*1.1*k]),c:'#e8dcc0',b:1.4})}}
 if(SAD){const o=[-1.2*k,24.9*k+Y,0];saddleM(o,1.08*k);const G=[];for(let i=0;i<=14;i++){const a=i/14*TAU;G.push([-1*k,17*k+Y+Math.cos(a)*8.9*k,Math.sin(a)*9.1*k])}chain(G,G.map(()=>.55*k),'belt',1);reinBand((V?10.4:9)*k,15*k+Y,(V?7.4:7.9)*k,(V?7.2:7.7)*k,.6*k)}
 if(J)juvLegs(base,dec,8*k,13*k,-8*k,16.6*k,1-.36*J);
 if(roll)xform(base,dec,Rx(roll),17*k,17*k+(8*k-17*k)*Math.min(1,roll/1.5))}
/* quetzalcoatlus: a giant pterosaur. A small body, a long stiff neck and a huge pointed beak; rust-red along the back
   and the top of the neck, pale cream underneath, reddish-brown wings. In the air the arm angles forward to the
   wrist, where three small clawed fingers stick out, and the long wing finger sweeps back to a pointed tip; the
   membrane runs from the arm back to the knees; the shins and feet hang free below. Wings
   much longer than the neck and head together. On the ground it walks on all fours like a giant stork, wings folded along
   its long forearms, standing taller than a T-rex at the head; its "attack" frames are a lunge of the neck */
/* open wings: the top faces the sun and would come out much lighter than the folded ones on the ground, so it is shaded
   down to match; the underside is a lighter brown, lifted so it shows lighter even facing away from the sun */
const qtzSide=U=>(pc,nc)=>dot3(nc,U)<0?['qtzU',.3]:[null,-.62];
/* colour by which way the skin faces: D is "up the back" for the pose (tilted on the ground, where the neck rises) */
const qtzPat=(D,Y)=>(pc,nc)=>{const d=dot3(nc,D),sp=(hsh3(Math.floor(pc[0]*.6),Math.floor(pc[1]*.6),Math.floor(pc[2]*.6))-.5)*.08;
 if(d<.05)return[Y?'qdnB':'qtzB',sp];if(d>.74+.16*(vn3(pc[0]*.3,pc[1]*.3,pc[2]*.3)-.5))return[Y?'qdnS':'qtzS',sp];return[null,sp]};
/* J: how young. 1: newly hatched, all head and feet, a stub of a beak and stubby wings, in down; .5: half grown, the wings
   coming; 0: grown */
function quetzM(an,f,nf,dec,SAD=0,J=0){const k=2,q=f/nf,base=PR.length,dn=J>.7,sk=dn?'qdn':'qtz',fat=1+.2*J,hS=1+.95*J,nkR=t=>(1.05+1.45*Math.pow(1-t,2.2))*k*(1+.3*J);
 /* Every pose, on the ground or in the air, is built from the same parts in the same order (torso, neck, head, tail,
    two hind legs, two wings), so any two frames blend smoothly into each other: walking into the take-off crouch,
    the vault into the first wingbeats, and the landing flare back down into standing. Each pose just places them.
    In the air after the vault (launch frames 2-6): wings raised and mostly folded, half open, fully up, then the
    first downstroke down to the bottom of the beat (the flapping takes over from there); the body pitched up, levelling out */
 const LB=an==='launch'?f-2:-1,air=an==='fly'||an==='glide'||an==='die'||LB>=0;
 let TOR,NK,Hc,HR,TL,LEGS=[],WINGS=[],post=null;
 if(air){let fl=an==='fly'?Math.sin(q*TAU)*.7:an==='glide'?.12+.05*Math.sin(q*TAU*2):LB>=0?[-1.15,-.1,1,.15,-.7][LB]:.5,roll=an==='die'?[1,2.3][f]:0;
  let ext=LB>=0?[.1,.5,1,1,1][LB]:1,a1=fl*.8,a2=fl,a3=fl*1.35,swp=0,bil=0;
  const wq=an==='fly'?q:LB>=2?[.25,.5,.75][LB-2]:null;
  if(wq!==null){const c=Math.cos(wq*TAU),sn=x=>Math.sin(wq*TAU-x),up=Math.max(0,c);a1=.6*sn(0);a2=.82*sn(.5);a3=1.1*sn(1.1);ext*=1-.34*up;swp=up*.8;bil=-c*2*k}
  TOR=[[[0,0,0],ID],[[3*k,.7*k,0],ID]];Hc=[19.8*k,2.9*k,0];HR=Rz(-.05);
  NK=[[2.4*k,.8*k,0],[9*k,2*k,0],[15*k,2.7*k,0]];TL=[[-5*k,-.3*k,0],[-7.6*k,-.9*k,0]];
  /* hind legs hanging down and back and a little apart; they swing a touch with the wingbeat */
  for(const s of[-1,1]){const H=[-3.4*k,-1.2*k,1.8*k*s],sw=wq!==null?.1*Math.sin(wq*TAU-1):0,
   K=add(H,scl(nrm([-.55,-.6+sw,.45*s]),6*k)),A=add(K,scl(nrm([-.75,-.55+sw,.25*s]),6.2*k)),fd=nrm([-.25,-.95,.1*s]);
   LEGS.push({s,H,K,A,hl:add(A,scl(fd,.9*k)),fd})}
  for(const s of[-1,1]){const o=a=>[0,Math.sin(a),s*Math.cos(a)],S=[2*k,.9*k,1.8*k*s],
   El=add(add(S,scl(o(a1),5*k*(.65+.35*ext))),[-2.2*k,0,0]),W=add(add(El,scl(o(a2),9.5*k*(.55+.45*ext))),[3*k*ext-1.5*k*(1-ext),0,0]),Tp=add(W,lrp([-19*k,3.5*k,2.6*k*s],add(scl(o(a3),26*k),[-(10.5+swp*7)*k,0,0]),ext));
   WINGS.push({s,S,El,W,Hn:add(W,[.8*k,-.1*k,0]),Tp,Fm:add(lrp(W,Tp,.45),[.6*k,0,0]),bil,cs:1})}
  post=()=>{if(roll)xform(base,dec,Rx(roll),0,0);if(LB>=0)xform(base,dec,Rz([1.05,.68,.36,.15,0][LB]),0,0)}}
 else{const st=5*k,lf=2.2*k,ft=ph=>{ph=((ph%1)+1)%1;if(ph<.6)return[st*(.5-ph/.6),0];const s=(ph-.6)/.4;return[-st/2+st*sm(s),lf*Math.sin(PI*s)]};
  let F=[[.8*k,0],[-.4*k,0],[.4*k,0],[-.8*k,0]],bob=0,hx=0,hy=0,hd=0;
  if(an==='walk'){/* one foot at a time: left hind, left fore, right hind, right fore */F=[ft(q+.75),ft(q+.25),ft(q),ft(q+.5)];bob=.5*k*Math.cos(q*4*PI);hy=.6*k*Math.sin(q*TAU*2);hx=.5*k*Math.sin(q*TAU*2)}
  else if(an==='idle'){hy=.6*k*Math.sin(q*TAU);hd=.1*Math.sin(q*TAU+1);hx=.4*k*Math.sin(q*TAU)}
  else if(an==='atk'){hx=[-2,7,6,1][f]*k;hy=[1.5,-8,-7,-1][f]*k;hd=[-.2,.75,.7,.2][f]}
  /* the launch: crouch low on all fours, push off with the hind legs, then vault up off the folded wings.
     0: a deep crouch, head pulled low; 1: the vault, shoving off the folded wings, hind legs trailing */
  else if(an==='launch'){bob=[-4.2,3][f]*k;hx=[-2.5,2][f]*k;hy=[-5.5,3][f]*k;hd=[.35,-.3][f];
   const fr=[[2.8,0],[-2.8,0]][f],hi=[[1.6,0],[-4.8,3.8]][f];F=[fr,fr,hi,hi].map(v=>v.map(x=>x*k))}
  /* on its hind legs, wings beating: up on its toes at the bottom of each beat */
  else if(an==='flap'){bob=(.6-1.1*Math.cos(q*TAU))*k;hy=-.5*k*Math.cos(q*TAU+.6);hd=-.12;F=[[0,0],[0,0],[1.6*k,0],[.4*k,0]]}
  const Y=bob;TOR=[[[.5*k,15.5*k+Y,0],Rz(.6)],[[3*k,18.3*k+Y,0],Rz(.9)]];Hc=[13*k+hx,31*k+Y+hy,0];HR=Rz(-.35-hd);
  NK=[[2.8*k,18.4*k+Y,0],[5.4*k+hx*.3,24.6*k+Y+hy*.4,0],[8.8*k+hx*.7,29.4*k+Y+hy*.8,0]];TL=[[-3.5*k,13*k+Y,0],[-6.5*k,12*k+Y,0]];
  for(const i of[2,3]){const s=i%2?1:-1,ff=F[i],H=[-2*k,12.5*k+Y,2.2*k*s],P=[-1*k+ff[0],ff[1],2.6*k*s],A=add(P,[-.4*k,1.6*k,0]),[K,A2]=limb2(H,A,6*k,6.2*k,[1,0,.2*s]);
   LEGS.push({s,H,K,A:A2,hl:add(P,[.2*k,.45*k,0]),fd:[1,0,0]})}
  /* the folded wing: a long forearm down to the knuckles, the finger and membrane folded back up along it */
  for(const i of[0,1]){const s=i%2?1:-1,ff=F[i],H=[3.5*k,19*k+Y,2.6*k*s],P=[7.5*k+ff[0],ff[1],4.2*k*s],A=add(P,[0,1.2*k,0]),[K,A2]=limb2(H,A,8*k,10.5*k,[-1,.3,.8*s]),fT=add(K,[-4*k,6*k,.6*k*s]);
   /* the membrane, folded: a slack sheet from the folded finger (tip down to the elbow) back along the flank to the knee */
   const g=LEGS[s<0?0:1],hp0=add(g.H,[.5*k,2.5*k,-.4*k*s]);
   WINGS.push({s,S:H,El:K,W:A2,Hn:add(P,[.6*k,.5*k,0]),Tp:fT,Fm:add(lrp(A2,fT,.45),[.3*k,0,.3*k*s]),bil:0,cs:.15,
    mem:{LE:u=>lrp(fT,K,u),TE:u=>lrp(hp0,g.K,u),sag:u=>scl([0,-.6*k,.5*k*s],Math.sin(PI*u)),th:()=>.3*k,ex:.2*k,pat:false}})}
  if(an==='flap'){WINGS=[];const a=Math.sin(q*TAU),up=Math.max(0,Math.cos(q*TAU));for(const s of[-1,1]){const o=v=>[0,Math.sin(v),s*Math.cos(v)],S=[3.4*k,19.4*k+Y,2.5*k*s],El=add(add(S,scl(o(.25+.62*a),5*k)),[-1.6*k,0,0]),W=add(add(El,scl(o(.2+.85*Math.sin(q*TAU-.5)),8.6*k)),[2*k,0,0]),Tp=add(W,add(scl(o(.05+1.1*Math.sin(q*TAU-1.1)),17*k*(1-.25*up)),[-(8+5*up)*k,-1*k,0]));
   WINGS.push({s,S,El,W,Hn:add(W,[.8*k,-.1*k,0]),Tp,Fm:add(lrp(W,Tp,.45),[.6*k,0,0]),bil:-Math.cos(q*TAU)*1.4*k,cs:1})}}
  if(an==='launch'&&f===1)post=()=>{xform(base,dec,Rz(.42),0,3*k);/* the nose-up pitch turns about the feet, which swings the raised body back; carry it forward again so the torso holds its place over the planted feet and the vault reads as going forward, not back */const dx=7.6*k;for(let i=base;i<PR.length;i++){const c=PR[i].c;PR[i].c=[c[0]+dx,c[1],c[2]]}for(const d of dec)d.p=[d.p[0]+dx,d.p[1],d.p[2]]}}
 if(J){const n=1-.42*J,b0=NK[0];Hc=lrp(b0,Hc,n);NK=NK.map(p=>lrp(b0,p,n));if(!WINGS[0].mem)for(const w of WINGS){w.Tp=lrp(w.W,w.Tp,1-.38*J);w.Fm=add(lrp(w.W,w.Tp,.45),[.4*k,0,0])}}
 /* ---- the parts, always the same ones in the same order ---- */
 const pat=air?qtzPat([0,1,0],dn):qtzPat(nrm([-.7,.72,0]),dn),hp=v=>add(Hc,mv(HR,scl(J&&v[0]>2?[2+(v[0]-2)*(1-.62*J),v[1],v[2]]:v,k*hS)));
 E(TOR[0][0],[5.2*k,2.7*k*fat,2.75*k*fat],TOR[0][1],sk,1,pat);E(TOR[1][0],[3.2*k,2.5*k*fat,3*k*fat],TOR[1][1],sk,1,pat);
 tube([...NK,hp([-1.6,-.2,0])],nkR,sk,2,pat,.3,12);
 E(Hc,[3*k*hS,1.5*k*hS*(1+.16*J),1.3*k*hS*(1+.16*J)],HR,sk,2,air?pat:qtzPat(mv(HR,[0,1,0]),dn));tube([hp([2,-.3,0]),hp([7,-1.2,0]),hp([12,-2,0])],t=>(1.05-.95*t)*k*(1+.5*J),'qtzb',2,null,.15,12);
 {const c=1-.72*J;chain([hp([-1,1.1,0]),hp([-1-2*c,1.1+1.7*c,0]),hp([-1-3*c,1.1+2.4*c,0])],[.7*k,.4*k,.1*k],dn?'qdnS':'crest',2)}
 for(const s of[-1,1])dec.push({eye:1,p:hp([.8,.6,1.2*s]),c:'#140a06',b:1.3+.9*J});
 /* the saddle, set along the back however the body is tipped, its girth, and the band at the root of the neck the reins are tied
    to. The dot (never drawn) says where the saddle's middle is, for its rider (38, 15 playerM) */
 {const[T0,TR0]=TOR[0],on=v=>add(T0,mv(TR0,v));dec.push({mk:'seat',p:on([.6*k,3.1*k,0]),c:'#000000'});
  if(SAD){const b0=PR.length;saddleM([.6*k,3.1*k,0],.72);const G=[];for(let i=0;i<=12;i++){const a=i/12*TAU;G.push([.6*k,Math.cos(a)*2.95*k,Math.sin(a)*3*k])}chain(G,G.map(()=>.5),'belt',1);for(let i=b0;i<PR.length;i++){const p=PR[i];p.c=on(p.c);p.R=m3(TR0,p.R)}
   const c=lrp(NK[0],NK[1],.62),u=nrm(sub(NK[1],NK[0])),w=[-u[1],u[0],0],B=[];for(let i=0;i<=10;i++){const a=i/10*TAU;B.push(add(c,add(scl(w,Math.cos(a)*2.05*k),[0,0,Math.sin(a)*2.05*k])))}chain(B,B.map(()=>.5),'leather',2)}}
 seg(TL[0],TL[1],.6*k,sk,1);
 /* hind legs: a thigh muscle sunk into the hip (body group, so no seam), a thigh tapering to the knee, a slim shin
    thickening a little at the ankle, and a narrow foot with three toes */
 for(const g of LEGS){const{s,H,K,A,hl,fd}=g,up=sub(K,H),Lu=len(up),lo=sub(A,K),Ll=len(lo),pid=s<0?7:8;
  E(add(H,[.6*k,.1*k,-.4*k*s]),[1.8*k,2*k,1.3*k],Rz(-.35),sk,1,pat);
  for(let j=0;j<4;j++){const t=(j+.5)/4,r=(1.3-.6*t)*k;E(add(H,scl(up,.1+t*.85)),[Lu*.19+r*.6,r,r*.85],fr3(up,[1,0,0]),sk,pid,null)}
  for(let j=0;j<4;j++){const t=(j+.5)/4,r=(.7-.22*t+.12*Math.max(0,t-.7)/.3)*k;E(add(K,scl(lo,.05+t*.9)),[Ll*.18+r*.6,r,r*.9],fr3(lo,[1,0,0]),sk,pid,null)}
  seg(A,hl,.5*k,sk,pid,null);const fc=add(hl,scl(fd,.8*k)),side=[0,0,1];E(add(fc,[0,-.1*k,0]),[1.4*k,.38*k,.75*k],fr3(fd,[0,1,0]),sk,pid,null);
  for(const c of[-1,0,1])dec.push({p:add(add(fc,scl(fd,1.3*k)),[0,-.1*k,c*.45*k]),c:'#2a1c14',b:1.4})}
 /* wings: bones along the leading edge (upper arm, forearm to the wrist, a short hand, then the long wing finger
    tapering out), three small clawed fingers, and the membrane: a sheet from the bones back to a trailing edge that
    runs from the knee out to the wing tip. Folded on the ground, the sheet is drawn in tight along the bones */
 for(const w of WINGS){const{s,S,El,W,Hn,Tp,Fm,bil}=w,pid=s<0?11:12,An=LEGS[s<0?0:1].K;
  seg(S,El,1.15*k,sk,pid,null);seg(El,W,.95*k,sk,pid,null);seg(W,Hn,.65*k,sk,pid,null);tube([W,Fm,Tp],t=>(.8-.65*t)*k,'qtzw',pid,null,.15,24);
  const cs=w.cs;for(const z of[-.5,0,.5]){const c0=add(lrp(W,Hn,.5),scl([.4*k,.2*k,z*k*s],cs));chain([c0,add(c0,scl([1.3*k,.1*k,z*.4*k*s],cs)),add(c0,scl([1.9*k,-.5*k,z*.5*k*s],cs))],[.32*k,.22*k,.08*k].map(r=>r*Math.max(cs,.5)),'qtzb',pid)}
  const bn=[S,El,W,Fm,Tp],cl=[0];for(let i=1;i<5;i++)cl.push(cl[i-1]+len(sub(bn[i],bn[i-1])));
  const Pu=u=>{const t=u*cl[4];let i=1;while(i<4&&cl[i]<t)i++;return lrp(bn[i-1],bn[i],(t-cl[i-1])/(cl[i]-cl[i-1]))},
   Tu=u=>{const P=Pu(u),T=add(lrp(An,Tp,u),[0,bil*Math.sin(PI*u),0]);return lrp(T,P,.13*Math.sin(PI*u))};
  const M=w.mem||{LE:Pu,TE:Tu,sag:()=>[0,0,0],th:u=>(.45-.3*u)*k,ex:.15*k,pat:true};
  const n=16;for(let j=0;j<n;j++){const u0=j/n,u1=(j+1)/n,um=(u0+u1)/2,P0=M.LE(u0),P1=M.LE(u1),T0=M.TE(u0),T1=M.TE(u1),
   L=lrp(P0,P1,.5),Tm=lrp(T0,T1,.5),c=sub(Tm,L),cd=nrm(c),sp=sub(lrp(P1,T1,.5),lrp(P0,T0,.5)),x=nrm(sub(sp,scl(cd,dot3(sp,cd)))),U=scl(crs(cd,x),s);
   E(add(lrp(L,Tm,.5),M.sag(um)),[len(sp)*1.2+.2*k,M.th(um),len(c)/2+M.ex],cols(x,crs(cd,x),cd),'qtzw',pid,M.pat?qtzSide(U):null);
   if(M.pat)PR[PR.length-1].sheet=1}}
 if(post)post()}
/* spinosaurus: the big river hunter. Long legs and an upright stance like the T-rex, but longer and slimmer; a tall
   sail rounded across the top, from the shoulders to the hips, ridged where each spine runs up it, dark at the base
   and red-orange toward the rim; a thick S-curved neck; a long skull with a hump and crest over the eyes, a narrow
   reddish snout that dips behind a bulb of teeth at the tip, and teeth all along the jaws; long arms with big hooked
   claws; a long tapering tail. Walks one foot at a time; its "attack" frames are a fast snap, down and forward */
/* limbs take the body's pattern without the belly colour: their undersides face down too, and read as pale patches */
const noBelly=(P0,b)=>(pc,nc)=>{const r=P0(pc,nc);return r&&r[0]===b?[null,r[1]]:r};
const spinoPat=(pc,nc)=>{const sp=(hsh3(Math.floor(pc[0]*.6),Math.floor(pc[1]*.6),Math.floor(pc[2]*.6))-.5)*.1;
 if(nc[1]<-.3)return['spinoB',sp];
 if(nc[1]>.2&&vn3(pc[0]*.22,pc[1]*.22,pc[2]*.22)>.58)return['spinoS',sp];return[null,sp]};
/* the sail: body colour at the base, red-orange toward the rim, a dark ridge up each spine */
const sailPat=(yb,h)=>(pc)=>{const u=(pc[1]-yb)/h,sp=(hsh3(Math.floor(pc[0]*.5),Math.floor(pc[1]*.5),0)-.5)*.06,
  blot=vn3(pc[0]*.2,pc[1]*.28,3)>.68,band=Math.abs(((pc[0]*.36)%1+1)%1-.5)<.05;
 if(u<.22)return[blot?'spinoS':'spino',sp+.2];return[blot||band?'spsailD':null,sp+.24+(u>.8?.06:0)]};
function spinoM(an,f,nf,dec){const k=2.1,q=f/nf,hipH=12.4*k,st=5*k,lift=2.8*k,base=PR.length,sk='spino',pat=spinoPat,lpat=noBelly(spinoPat,'spinoB');
 const ft=ph=>{ph=((ph%1)+1)%1;if(ph<.55)return[st*(.5-ph/.55),0];const s=(ph-.55)/.45;return[-st/2+st*sm(s),lift*Math.sin(PI*s)]};
 let fl=[1.4*k,0],fr=[-1.4*k,0],bob=0,hx=0,hy=0,hd=0,jaw=.05,br=1,ts=0,tA=0,armS=0,roll=0;
 if(an==='walk'){fl=ft(q);fr=ft(q+.5);bob=.6*k*Math.cos(q*4*PI);ts=q*TAU;tA=2*k;hy=-.4*k*Math.cos(q*4*PI);armS=Math.sin(q*TAU)*.3}
 else if(an==='run'){const g=gait(st*1.6,lift*1.35,.42);fl=g(q);fr=g(q+.5);bob=-1*k+.9*k*Math.cos(q*4*PI);ts=q*TAU;tA=.8*k;hx=1.8*k;hy=-2*k;hd=.08;jaw=.15;armS=.12*Math.sin(q*TAU)}
 else if(an==='idle'){br=1+.04*Math.sin(q*TAU);hy=.5*k*Math.sin(q*TAU);hx=.3*k*Math.sin(q*TAU+1);ts=q*TAU;tA=.9*k;jaw=.05+.07*Math.max(0,Math.sin(q*TAU))}
 else if(an==='eat'){fl=[2.2*k,0];fr=[-1.8*k,0];bob=[-.8,-.9,-.6,-.4][f]*k;hx=[3.6,3.8,2.6,1.4][f]*k;hd=[.5,.46,.3,.1][f];jaw=[.8,.05,.12,.45][f];
  hy=-[4.4,4.4,3.2,1.6][f]*k;tA=.7*k;ts=f*1.2}
 else if(an==='atk'){fl=[2.4*k,0];fr=[-2*k,0];hx=[-2.4,4.6,4,1.2][f]*k;hy=[1.8,-4.2,-3.4,-.4][f]*k;hd=[-.2,.45,.35,.08][f];jaw=[.8,.05,.55,.2][f];bob=[.5,-.8,-.6,0][f]*k;tA=1.1*k;ts=f*1.4}
 else{roll=[.35,.85,1.3,1.52][f];fl=[2.2*k,.4*k];fr=[-.6*k,1.6*k];jaw=.5;tA=.6*k;ts=f}
 const y0=hipH+bob;
 /* body: hips, a long deep barrel, the chest */
 E([-1.4*k,y0+.6*k,0],[4.8*k,3.9*k,3.3*k],ID,sk,1,pat);
 E([3.6*k,y0-.4*k,0],[5.8*k,4.4*k*br,3.7*k*br],ID,sk,1,pat);
 const lx=an==='atk'?hx*.3:0;E([8.2*k+lx,y0+.4*k,0],[4.2*k,4*k*br,3.4*k],ID,sk,1,pat);
 /* neck: thick, in an S from the chest up and forward to the back of the skull */
 const Hc=[15.4*k+hx,y0+9.4*k+hy,0],HR=Rz(-.02-hd),hp=v=>add(Hc,mv(HR,scl(v,k)));
 smooth([[10.2*k+lx,y0+2.2*k,0],[12*k+lx+hx*.4,y0+6*k+hy*.5,0],[13*k+hx*.8,y0+8.8*k+hy*.85,0],hp([-1.4,0,0])],[3*k,2.4*k,2.1*k,2*k],10,sk,3,pat);
 /* head: a deep skull behind the eyes with a hump and crest over them; a long narrow snout that dips behind a bulb
    of teeth at the tip. Nostrils sit well back */
 E(hp([.1,.1,0]),[2.9*k,1.9*k,1.6*k],HR,sk,3,pat);
 tube([hp([1.6,.3,0]),hp([4.4,-.15,0]),hp([7.2,-.55,0])],t=>(1.35-.55*t)*k,sk,3,pat,.3);
 E(hp([8.6,-.4,0]),[1.6*k,.85*k,.85*k],HR,sk,3,pat);
 E(hp([1.2,1.5,0]),[1.7*k,.6*k,.5*k],m3(HR,Rz(-.15)),'spinoR',3);
 /* lower jaw: long and slim, hinged under the back of the skull */
 const J=hp([-1.8,-1.1,0]),ja=-.12-hd-jaw*.62,jd=[Math.cos(ja),Math.sin(ja),0];
 tube([J,add(J,scl(jd,5*k)),add(J,scl(jd,10.6*k))],t=>(1.05-.45*t)*k,sk,4,pat,.3);
 if(jaw>.3)E(lrp(hp([4.5,-1,0]),add(J,scl(jd,5.2*k)),.5),[4.4*k,.55*k*Math.min(1.4,jaw*1.6),.75*k],fr3(sub(hp([9,-.8,0]),J),[0,1,0]),'mouth',3);else E(hp([3,-.2,0]),[.3*k,.2*k,.3*k],HR,'mouth',3);
 for(const s of[-1,1]){dec.push({eye:1,p:hp([.7,.7,1.5*s]),c:'#c8a030',g:1,b:1.6*k,c2:'#1a1410'});dec.push({p:hp([5,.2,.6*s]),c:'#140e0a',b:1.2})}
 for(let i=0;i<6;i++)for(const s of[-1,1]){dec.push({p:hp([3.4+i*.95,-1.05-i*.04,.72*s]),c:'#efe6cc',b:1.2*k});
  if(jaw>.3)dec.push({p:add(add(J,scl(jd,(3.4+i*1.1)*k)),[0,.85*k,.6*s*k]),c:'#efe6cc',b:1.2*k})}
 /* tail: long and tapering, held out straight behind and swaying */
 const tb=[-5*k,y0+1*k,0],TL=28*k,tp=[tb],tr=[3.6*k];
 for(let i=1;i<=8;i++){const t=i/8;tp.push([tb[0]-t*TL,tb[1]-t*t*2.4*k,tA*Math.sin(ts-t*2.4)*Math.pow(t,1.3)]);tr.push(Math.max(.6*k,3.6*k*(1-t*.84)))}
 smooth(tp,tr,16,sk,2,pat);
 {const[o]=curve(tp,tp.map(()=>0),26);for(let i=3;i<o.length-1;i++){const t=i/(o.length-1),a=o[i],b=o[i+1],d=sub(b,a),
   h=(.4+1.9*Math.pow(Math.sin(Math.min(1,t/.92)*PI*.78),1.3))*k*(t>.9?Math.sqrt(Math.max(0,(1-t)/.1)):1);
   for(const sg of[1,-.85])E(add(lrp(a,b,.5),[0,sg*h*.55,0]),[len(d)*.95,h*.62,.34*k],fr3(d,[0,1,0]),sk,2,pat)}}
 /* the sail: a row of thin panels, one per spine, overlapping, from the shoulders to the hips, rounded across the top */
 {const n=17,x0=7.6*k,x1=-5.2*k;for(let i=0;i<n;i++){const t=i/(n-1),x=x0+(x1-x0)*t,yb=y0+(3.2+.5*Math.sin(t*PI))*k,
   h=(1.2+9.6*Math.pow(Math.sin(t*PI),.42)+.45*Math.sin(t*23))*k,w=(x0-x1)/(n-1);
   E([x,yb+h*.5,0],[w*.95,h*.5+.25*k,.34*k],ID,'spsail',9,sailPat(yb,h))}}
 /* hind legs: long, the thigh heavy, standing on three big toes */
 const DL0=dec.length;for(const s of[-1,1]){const z=2.8*k*s,F=s<0?fl:fr,H=[-.8*k,y0-.4*k,z],T=[F[0]+1.4*k,F[1],z],A=[F[0]-1.1*k,F[1]+3.3*k,z],K=ik2(H,A,6.4*k,6.6*k,1),pid=s<0?5:6;
  seg(H,K,2.8*k,sk,pid,lpat);seg(K,A,1.45*k,sk,pid,lpat);seg(A,T,1.05*k,sk,pid,lpat);
  E([T[0]+.4*k,T[1]+.55*k,z],[1.9*k,.75*k,1.3*k],ID,sk,pid);for(const c of[-.5,0,.5])dec.push({p:[T[0]+2.3*k,T[1]+.35*k,z+c*k],c:'#e8dcc0',b:1.2})}const DL1=dec.length;
 /* arms: long and strong, hanging forward, with big hooked claws */
 for(const s of[-1,1]){const sh=[9*k+lx,y0-1.2*k,2.6*k*s],sw=armS+(an==='idle'?.12*Math.sin(q*TAU*2):0),
  el=add(sh,[.6*k+sw*s*k,-2.9*k,.5*k*s]),hd2=add(el,[2.4*k,-.9*k,.1*k*s]),pid=s<0?7:8;
  seg(sh,el,1.1*k,sk,pid,lpat);seg(el,hd2,.82*k,sk,pid,lpat);ball(hd2,.75*k,sk,pid);
  for(const c of[-.4,.1,.5]){const b=add(hd2,[.3*k,-.2*k,c*k*s]);chain([b,add(b,[.9*k,-.5*k,0]),add(b,[1.1*k,-1.5*k,0])],[.3*k,.2*k,.05*k],'horn',pid)}}
 if(an==='eat'&&EAT_P)eatTip(base,dec,DL0,DL1,Rz(-EAT_P),[-.8*k,y0-.4*k,0],Rz(EAT_P));
 if(roll)xform(base,dec,Rx(roll),y0,y0+(4.2*k-y0)*Math.min(1,roll/1.5))}
/* stegosaurus: hips very high, back arching down to low shoulders and a small low head; two rows of tall plates
   alternating along the back, biggest over the hips; four spikes at the end of the tail. Walks one foot at a time,
   trots when it runs; its "attack" frames are the tail swing: cocked to one side, then swept across */
const stegoPat=(pc,nc)=>{const sp=(hsh3(Math.floor(pc[0]),Math.floor(pc[1]),Math.floor(pc[2]))-.5)*.12;
 if(nc[1]<-.35)return['stegoB',sp];if(nc[1]>.2&&vn3(pc[0]*.25,pc[1]*.25,pc[2]*.25)>.6)return[null,sp-.18];return[null,sp]};
function stegoM(an,f,nf,dec,J=0){const k=1.25,kh=k*(1+.65*J),hn=1-.6*J,SPT=J?babyPat(stegoPat):stegoPat,q=f/nf,st=5.5*k,lf=2*k;
 const ft=ph=>{ph=((ph%1)+1)%1;if(ph<.7)return[st*(.5-ph/.7),0];const s=(ph-.7)/.3;return[-st/2+st*sm(s),lf*Math.sin(PI*s)]};
 let F=[[1.2*k,0],[-.4*k,0],[.4*k,0],[-1.2*k,0]],bob=0,hx=0,hy=0,ts=0,tA=0,br=1,roll=0,sw=0,tl=0;
 if(an==='walk'){/* one foot at a time: left hind, left fore, right hind, right fore */F=[ft(q+.75),ft(q+.25),ft(q),ft(q+.5)];bob=.45*k*Math.cos(q*4*PI);ts=q*TAU;tA=2*k;hy=.3*k*Math.sin(q*TAU*2)}
 else if(an==='run'){const g=gait(st*1.7,lf*1.7,.45);F=[g(q+.5),g(q),g(q),g(q+.5)];bob=-.5*k+.9*k*Math.cos(q*4*PI);ts=q*TAU;tA=1.4*k;hy=-.6*k}
 else if(an==='idle'){br=1+.03*Math.sin(q*TAU);hy=-1.2*k+.5*k*Math.sin(q*TAU);ts=q*TAU;tA=1*k}
 else if(an==='atk'){sw=[-.8,.6,1,.35][f];tl=[2,1.2,1.6,.5][f]*k;bob=[.2,-.4,-.3,0][f]*k}
 else roll=[.35,.85,1.3,1.5][f];
 const Y=bob,base=PR.length,sk=J?'stegoJ':'stego';
 E([-5*k,17*k+Y,0],[8*k,8.4*k*br,6.4*k*br],ID,sk,1,SPT);E([1*k,15*k+Y,0],[9*k,7.6*k*br,7*k*br],ID,sk,1,SPT);E([7*k,11.5*k+Y,0],[5.5*k,6*k,5.4*k],ID,sk,1,SPT);
 /* tail: sways as it walks; in the swing it is cocked to one side, then swept across and lifted */
 const tp=[[-11*k,18.5*k+Y,0]],tr=[4.8*k],TC=[[-17,16.8],[-23,14.5],[-29,12],[-34,10],[-38,8.6]];
 for(let i=0;i<TC.length;i++){const t=(i+1)/TC.length,dx=(TC[i][0]+11)*k*(1-.4*J),ph=sw*Math.pow(t,.55),c=Math.cos(ph),sn=Math.sin(ph);
  tp.push([-11*k+dx*c,TC[i][1]*k+Y+tl*t,tA*Math.sin(ts-t*2.2)*t-dx*sn]);tr.push(Math.max(.7*k,4.8*k*(1-t*.86)))}
 smooth(tp,tr,12,sk,2,SPT);
 /* the thagomizer: two pairs of spikes near the tip, pointing up and out */
 for(const[i,l]of[[4,6],[5,5.2]]){const p=tp[i],d=nrm(sub(tp[i],tp[i-1]));for(const s of[-1,1]){const dir=nrm([d[0]*.35,.55,s*.8+d[2]]),b=add(p,[0,.6*k,s*.8*k]);chain([b,add(b,scl(dir,l*.55*k*hn)),add(b,scl(dir,l*k*hn))],[.8*k*(1-.35*J),.45*k*(1-.35*J),.12*k],'horn',2)}}
 /* plates: two alternating rows along the spine, tallest over the hips */
 const TOP=[[12,13.4],[7,17.6],[1,21.2],[-5,24],[-11,22.8],[-16,20]];
 for(let i=0;i<9;i++){const t=i/8,p=along(TOP,t),h=(1.8+4.4*Math.sin(PI*(.12+.8*t)))*k*hn,w=h*.46,s=i%2?1:-1,c=[p[0]*k,p[1]*k+Y+h*.62,s*1.05*k];
  E(c,[w,h,.4*k],m3(Rx(s*.2),Rz(.1-t*.25)),J?'splateJ':'splate',4,null)}
 /* neck and small low head */
 const Hc=[(17.6-2*J)*k+hx,(8.6+.6*J)*k+Y+hy,0];
 smooth([[10.5*k,11.5*k+Y,0],[(14-1*J)*k,9.6*k+Y+hy*.5,0],[Hc[0]-2.6*k,Hc[1]+.4*k,0]],[3.6*k,2.9*k,2.4*k],6,sk,3,SPT);
 E(Hc,[3.9*kh,2.2*kh*(1+.15*J),2.1*kh],Rz(-.2),sk,3,SPT);E([Hc[0]+3.6*kh,Hc[1]-.8*kh,0],[1.5*kh,1.05*kh,1.2*kh],ID,'beak',3);
 for(const s of[-1,1])dec.push({eye:1,p:[Hc[0]+.8*kh,Hc[1]+.8*kh,s*(1.95+.3*J)*kh],c:'#100c08',b:1.5*(1+.7*J)});
 for(let i=0;i<4;i++){const s=i%2?1:-1,fr=i<2,ff=F[i];
  if(fr){const H=[6.5*k,10.5*k+Y,4.4*k*s],P=[7*k+ff[0],ff[1],5*k*s],A=add(P,[0,1.4*k,0]),[K,A2]=limb2(H,A,5.2*k,4.9*k,[-1,0,.4*s]);
   seg(H,K,2.5*k,sk,5+i,SPT);seg(K,A2,2*k,sk,5+i,SPT);E(add(P,[.4*k,.9*k,0]),[2.2*k,1*k,2*k],ID,sk,5+i);for(const z of[-1,0,1])dec.push({p:add(P,[2.4*k,.4*k,z*.9*k]),c:'#e8dcc0',b:1.3})}
  else{const H=[-5*k,15.5*k+Y,5*k*s],P=[-5*k+ff[0],ff[1],5.4*k*s],A=add(P,[-.5*k,2.6*k,0]),[K,A2]=limb2(H,A,7.6*k,6.6*k,[1,0,.2*s]);
   seg(H,K,3.4*k,sk,5+i,SPT);seg(K,A2,2.4*k,sk,5+i,SPT);seg(A2,add(P,[.5*k,.9*k,0]),1.9*k,sk,5+i,SPT);E(add(P,[.8*k,.9*k,0]),[2.6*k,1.1*k,2.3*k],ID,sk,5+i);for(const z of[-1,0,1])dec.push({p:add(P,[3*k,.4*k,z*.9*k]),c:'#e8dcc0',b:1.3})}}
 if(J)juvLegs(base,dec,6.5*k,10.5*k,-5*k,15.5*k,1-.36*J);
 if(roll)xform(base,dec,Rx(roll),15*k,15*k+(7*k-15*k)*Math.min(1,roll/1.5))}
/* parasaurolophus: hips high, long tail, a duck bill and a hollow crest sweeping back from the head. Walks on all
   fours, sprints up on its hind legs (front legs tucked, body tipped up), grazes with its head down when idle,
   and its "attack" frames are the alarm call: head thrown up and back */
const paraPat=(pc,nc)=>{const sp=(hsh3(Math.floor(pc[0]),Math.floor(pc[1]),Math.floor(pc[2]))-.5)*.12;
 if(nc[1]<-.35)return['paraB',sp];if(nc[1]>-.15&&Math.sin(pc[0]*.42+vn3(pc[0]*.2,pc[1]*.2,pc[2]*.2)*2.4)>.42)return['paraS',sp];return[null,sp]};
/* the bone flute, along x */
function fluteP(k){seg([-4.4*k,1.4*k,0],[4.4*k,1.4*k,0],.62*k,'bone',1);for(const x of[-1.6,.2,2])E([x*k,1.95*k,0],[.3*k,.2*k,.3*k],ID,'hideD',1);seg([2.9*k,1.4*k,0],[3.5*k,1.4*k,0],.78*k,'leather',1)}
/* the saddle: a hide blanket, a padded leather seat raised at the front and back, lashed with cord (o: the middle of it) */
function saddleM(o,k=1){const at=(x,y,z)=>[o[0]+x*k,o[1]+y*k,o[2]+z*k];
 E(at(0,-1.4,0),[5.2*k,2*k,6.3*k],ID,'hideD',1);E(at(0,.4,0),[4.2*k,1.1*k,3.6*k],ID,'leather',1);
 E(at(-3.7,1.3,0),[1*k,1.5*k,3*k],Rz(.3),'armL',1);E(at(3.7,1.2,0),[.9*k,1.5*k,2.2*k],Rz(-.3),'armL',1);
 for(const s of[-1,1]){seg(at(-3,.5,3.2*s),at(3,.4,3.4*s),.34*k,'cord',1);seg(at(.6,-.8,5*s),at(.8,-6.2,6.9*s),.5*k,'belt',1)}}
/* the band round its shoulders that the reins are tied to: at x, about a middle y high, ry and rz to its skin. REIN: where the
   reins meet it, from the rider (humanM 'ride') */
const REIN=[12.7,1.5,2.7];
function reinBand(x,y,ry,rz,w){const G=[];for(let i=0;i<=14;i++){const a=i/14*TAU;G.push([x,y+Math.cos(a)*ry,Math.sin(a)*rz])}chain(G,G.map(()=>w),'leather',1)}
function paraM(an,f,nf,dec,J=0,SAD=0){const k=1.1,kh=k*(1+.55*J),hn=1-.75*J,PP=J?babyPat(paraPat):paraPat,q=f/nf;
 /* strides: how far a foot reaches, how high it lifts, and its share of each step on the ground. How far one step carries it
    (SP.para cyc, tcyc, rcyc) is reach / share, so the feet stay put on the ground */
 const ft=gait(9*k,2.4*k,.6);
 let F=[[1.2*k,0],[-.3*k,0],[.4*k,0],[-1.2*k,0]],bob=0,hx=0,hy=0,hd=0,ts=0,tA=0,br=1,roll=0,pitch=0,tuck=0,jaw=0;
 if(an==='walk'){/* one foot at a time: left hind, left fore, right hind, right fore */F=[ft(q+.75),ft(q+.25),ft(q),ft(q+.5)];bob=.45*k*Math.cos(q*4*PI);ts=q*TAU;tA=1.8*k;hy=.4*k*Math.sin(q*TAU*2);hd=.05*Math.sin(q*TAU*2)}
 else if(an==='trot'){/* faster than a walk, still on all fours: opposite feet together, with a moment off the ground */const g=gait(12*k,3.2*k,.4);F=[g(q+.5),g(q),g(q),g(q+.5)];bob=.8*k*Math.cos(q*4*PI);ts=q*TAU;tA=1.5*k;hx=.6*k;hy=.5*k*Math.sin(q*TAU*2);hd=.06}
 else if(an==='run'){const g=gait(14*k,4.6*k,.34);F=[[0,0],[0,0],g(q),g(q+.5)];tuck=1;pitch=.2;bob=.9*k*Math.cos(q*4*PI)-.4*k;ts=q*TAU;tA=1.2*k;hx=1.2*k;hy=-1*k;hd=.12}
 else if(an==='idle'){/* grazing */br=1+.03*Math.sin(q*TAU);hx=-1.5*k;hy=-17.5*k*(1-.3*J)+.5*k*Math.sin(q*TAU*2);hd=.75+.06*Math.sin(q*TAU*2);ts=q*TAU;tA=.7*k}
 else if(an==='atk'){/* the call */hx=[-1.5,-3,-3,-1][f]*k;hy=[2,4.5,4.8,1.5][f]*k;hd=[-.25,-.62,-.66,-.2][f];jaw=[0,1,1,.2][f];bob=[0,.4,.4,0][f]*k}
 else roll=[.35,.85,1.3,1.5][f];
 const y0=17*k+bob,base=PR.length,d0=dec.length,sk=J?'paraJ':'para';
 /* body: rump (highest), barrel, chest */
 E([-6*k,y0+1.2*k,0],[8.4*k,7.6*k*br,6.4*k*br],ID,sk,1,PP);E([1*k,y0-.4*k,0],[9.6*k,8*k*br,6.8*k*br],ID,sk,1,PP);E([7.6*k,y0-2.6*k,0],[6.2*k,6.6*k,5.4*k],ID,sk,1,PP);
 const tp=[[-12*k,y0+1.8*k,0]],tr=[5*k];for(let i=1;i<=6;i++){const t=i/6;tp.push([-12*k-t*23*k*(1-.42*J),y0+1.8*k-t*4.5*k+Math.sin(t*PI)*1.2*k,tA*Math.sin(ts-t*2.2)*t]);tr.push(5*k*(1-t*.86))}smooth(tp,tr,12,sk,2,PP);
 /* neck up to the head */
 const Hc=[(17-2.6*J)*k+hx,y0+(8.5-2.2*J)*k+hy,0],HR=Rz(-hd),hp=o=>add(Hc,mv(HR,scl(o,kh))),hb=(b,v)=>hp([b[0]+(v[0]-b[0])*hn,b[1]+(v[1]-b[1])*hn,b[2]+(v[2]-b[2])*hn]);
 smooth([[9*k,y0-1*k,0],[(12.5-1.2*J)*k+hx*.25,y0+(2.4-.6*J)*k+hy*.35,0],[(15-2.4*J)*k+hx*.65,y0+(6-1.6*J)*k+hy*.75,0],add(Hc,mv(HR,[-2.4*k,-.6*k,0]))],[3.8*k,3.2*k,2.7*k,2.4*k],8,sk,3,PP);
 E(Hc,[3.9*kh,3*kh,2.6*kh],HR,sk,3,PP);
 chain([hp([2.6,-.8,0]),hp([5.6,-1.8,0]),hp([7.4,-2.4,0])],[2.3*kh,1.8*kh,1.5*kh],sk,3,PP);
 E(hp([8.3,-2.6-jaw*.3,0]),[1.9*kh,.75*kh,1.7*kh],HR,'beak',3);
 if(jaw)E(hp([6.6,-3.6-jaw*.9,0]),[2.4*kh,.6*kh,1.2*kh],m3(HR,Rz(-.35*jaw)),'beak',3);
 /* the crest: a hollow tube sweeping back over the neck */
 smooth([hp([.4,1.6,0]),hb([.4,1.6,0],[-3.8,3.9,0]),hb([.4,1.6,0],[-8,5.4,0]),hb([.4,1.6,0],[-11.4,6.1,0])],[1.9*k*(1-.3*J),1.85*k*(1-.3*J),1.6*k*(1-.35*J),1.05*k*(1-.4*J)],6,J?'crestJ':'crest',4);
 for(const s of[-1,1])dec.push({eye:1,p:hp([1.4,.7,2.4*s]),c:'#100c08',b:1.5*(1+.7*J)});
 /* legs: front pair short and slim, hind pair long with a forward knee and a backward ankle */
 const LG=[[7.8,-3.8],[7.8,3.8],[-6,-4.6],[-6,4.6]];
 /* running, the body leans forward (the turn at the end), and the hind feet with it: set first so that they come out level on the ground */
 const lv=pitch?p=>add([-6*k,y0,0],mv(Rz(-pitch),sub(p,[-6*k,y0,0]))):p=>p,FR0=pitch?Rz(-pitch):ID;
 for(let i=0;i<4;i++){const x=LG[i][0]*k,z=LG[i][1]*k,ff=F[i];
  if(i<2){const top=[x,y0-5*k,z];if(tuck){const el=[x+1.4*k,y0-9*k,z*1.05],hd2=[x+3.6*k,y0-8.2*k+(i?.6:-.6)*k*Math.sin(q*TAU),z];seg(top,el,1.7*k,sk,5+i,PP);seg(el,hd2,1.3*k,sk,5+i,PP);continue}
   const fp=[x+ff[0],ff[1],z],el=[x+ff[0]*.4-.8*k,7.2*k+ff[1]*.6,z];seg(top,el,1.9*k,sk,5+i,PP);seg(el,add(fp,[0,1.1*k,0]),1.4*k,sk,5+i,PP);E(add(fp,[.5*k,.7*k,0]),[1.7*k,.8*k,1.5*k],ID,sk,5+i)}
  else{const top=[x,y0-1.5*k,z],fp=[x+ff[0],ff[1],z],kn=lv([x+ff[0]*.5+2.6*k,9.6*k+ff[1]*.55,z]),an2=lv([fp[0]-1.8*k,3.8*k+ff[1]*.9,z]);
   seg(top,kn,3.6*k,sk,5+i,PP);seg(kn,an2,2.4*k,sk,5+i,PP);seg(an2,lv(add(fp,[.4*k,.9*k,0])),1.7*k,sk,5+i,PP);E(lv(add(fp,[1*k,.8*k,0])),[2.5*k,1*k,2.1*k],FR0,sk,5+i)}}
 if(J)juvLegs(base,dec,7.8*k,y0-5*k,-6*k,y0-1.5*k,1-.36*J);
 if(SAD){const o=[.4*k,y0+7.2*k,0];saddleM(o,k);/* and its girth, round the belly */
  const G=[];for(let i=0;i<=12;i++){const a=i/12*TAU;G.push([1.2*k,y0-.4*k+Math.cos(a)*8.2*k,Math.sin(a)*7*k])}chain(G,G.map(()=>.6*k),'belt',1);reinBand(11.6*k,y0-2.4*k,5.1*k,4.3*k,.6*k)}
 if(pitch)rotP(base,d0,dec,Rz(pitch),[-6*k,y0,0]);
 if(roll)xform(base,dec,Rx(roll),y0,y0+(8*k-y0)*Math.min(1,roll/1.5))}
/* pachycephalosaurus: a stocky two-legged plant-eater with a great bony dome on its head ringed with knobs, a short
   thick neck, small arms and a heavy tail. The run is its charge (head down, dome first); the "attack" frames are the
   headbutt: rear back, then drive the dome forward */
const pachyPat=(pc,nc)=>{const sp=(hsh3(Math.floor(pc[0]),Math.floor(pc[1]),Math.floor(pc[2]))-.5)*.12;
 if(nc[1]<-.35)return['pachyB',sp];if(nc[1]>.1&&vn3(pc[0]*.3,pc[1]*.3,pc[2]*.3)>.58)return['pachyS',sp];return[null,sp]};
function pachyM(an,f,nf,dec){const k=1.05,q=f/nf,hipH=12.5*k,st=6.8*k,lift=3*k;
 const ft=ph=>{ph=((ph%1)+1)%1;if(ph<.55)return[st*(.5-ph/.55),0];const s=(ph-.55)/.45,e=sm(s);return[-st/2+st*e,lift*Math.sin(PI*s)]};
 let fl=[1.3*k,0],fr=[-1.3*k,0],bob=0,hx=0,hy=0,hd=0,br=1,ts=0,tA=0,tl=0,armS=0,roll=0;
 if(an==='walk'){fl=ft(q);fr=ft(q+.5);bob=.8*k*Math.cos(q*4*PI);ts=q*TAU;tA=1.8*k;hy=-.6*k*Math.cos(q*4*PI);hd=.08;armS=Math.sin(q*TAU)*.45}
 else if(an==='run'){/* bounding: long strides, both feet off the ground between steps, body dipping at each landing */const g=gait(st*2.1,lift*1.75,.36);fl=g(q);fr=g(q+.5);bob=-1.3*k+1.5*k*Math.cos(q*4*PI-.6);ts=q*TAU;tA=.35*k;tl=1.8*k;hx=2.6*k;hy=-4.4*k+.5*k*Math.cos(q*4*PI);hd=1.05;armS=.9*Math.sin(q*TAU)}
 else if(an==='idle'){br=1+.04*Math.sin(q*TAU);hy=.5*k*Math.sin(q*TAU);hd=.1+.08*Math.sin(q*TAU+1);ts=q*TAU;tA=.8*k}
 else if(an==='atk'){fl=[2.4*k,0];fr=[-2*k,0];hx=[-1.6,3.6,3.2,1][f]*k;hy=[1.6,-4.4,-4,-1.2][f]*k;hd=[-.35,1.15,1.05,.35][f];bob=[.4,-1,-.9,-.2][f]*k;tl=[.4,1.2,1,.3][f]*k}
 else{roll=[.35,.85,1.3,1.52][f];fl=[2*k,.4*k];fr=[-.6*k,1.5*k];tA=.6*k;ts=f}
 const y0=hipH+bob,sk='pachy',base=PR.length;
 E([-1*k,y0+.8*k,0],[5.4*k,4.8*k,4.3*k],ID,sk,1,pachyPat);E([4*k,y0-.3*k,0],[5.8*k,5*k*br,4.6*k*br],ID,sk,1,pachyPat);E([7.8*k,y0+.5*k,0],[4.2*k,4.2*k*br,3.8*k],ID,sk,1,pachyPat);
 const nb=[9.6*k,y0+2*k,0],hb=[12.6*k+hx*.8,y0+4.4*k+hy*.8,0],Hc=[hb[0]+2*k+hx*.2,hb[1]+1.3*k+hy*.2,0],HR=Rz(-hd),hp=o=>add(Hc,mv(HR,scl(o,k)));
 smooth([nb,lrp(nb,hb,.5),hb],[3*k,2.7*k,2.4*k],5,sk,3,pachyPat);
 E(Hc,[3*k,2.3*k,2.3*k],HR,sk,3,pachyPat);
 E(hp([-.3,2.4,0]),[3.3*k,2.8*k,2.75*k],HR,'pachyD',3);
 E(hp([3,-.9,0]),[2.4*k,1.5*k,1.45*k],HR,sk,3,pachyPat);E(hp([5,-1.5,0]),[1.1*k,.85*k,.95*k],HR,'beak',3);
 /* knobs round the back and sides of the dome, and a few on the snout */
 for(let i=0;i<7;i++){const a=(i/6-.5)*PI*1.1;ball(hp([-1.4-Math.cos(a)*2.4,1.3,Math.sin(a)*2.7]),.55*k,'horn',3)}
 for(const s of[-1,1]){ball(hp([-2.6,.6,2.1*s]),.6*k,'horn',3);ball(hp([-3.2,1.7,1.3*s]),.55*k,'horn',3);ball(hp([3.4,.4,.8*s]),.42*k,'horn',3)}
 for(const s of[-1,1])dec.push({eye:1,p:hp([1.4,.6,2.15*s]),c:'#100c08',b:1.5});
 const tb=[-5*k,y0+1*k,0],TL=19*k,tp=[tb],tr=[3.8*k];
 for(let i=1;i<=7;i++){const t=i/7;tp.push([tb[0]-t*TL,tb[1]-t*t*2.6*k+tl*t,tA*Math.sin(ts-t*2.3)*Math.pow(t,1.3)]);tr.push(Math.max(.5*k,3.8*k*(1-t*.86)))}
 smooth(tp,tr,12,sk,2,pachyPat);
 for(const s of[-1,1]){const z=2.9*k*s,F=s<0?fl:fr,H=[-.6*k,y0-.4*k,z],T=[F[0]+1.4*k,F[1],z],A=[F[0]-1.1*k,F[1]+3.2*k,z],K=ik2(H,A,6*k,6.4*k,1),pid=s<0?5:6;
  seg(H,K,2.9*k,sk,pid,pachyPat);seg(K,A,1.55*k,sk,pid,pachyPat);seg(A,T,1.1*k,sk,pid,pachyPat);E([T[0]+.4*k,T[1]+.55*k,z],[1.9*k,.75*k,1.3*k],ID,sk,pid);
  dec.push({p:[T[0]+2.3*k,T[1]+.35*k,z],c:'#e8dcc0',b:1.2})}
 for(const s of[-1,1]){const sh=[8.6*k,y0-1.2*k,2.5*k*s],el=add(sh,[1.1*k+armS*s*k,-2.2*k,.3*k*s]),hd2=add(el,[1.9*k,.2*k,0]),pid=s<0?7:8;
  seg(sh,el,.8*k,sk,pid,pachyPat);seg(el,hd2,.6*k,sk,pid,pachyPat)}
 if(roll)xform(base,dec,Rx(roll),y0,y0+(4.2*k-y0)*Math.min(1,roll/1.5))}
function curve(pts,rs,n){const o=[],or=[],L=pts.length-1;for(let s=0;s<=n;s++){const u=s/n*L,i=Math.min(L-1,Math.floor(u)),t=u-i,p0=pts[Math.max(0,i-1)],p1=pts[i],p2=pts[i+1],p3=pts[Math.min(L,i+2)];
  o.push([0,1,2].map(a=>.5*(2*p1[a]+(-p0[a]+p2[a])*t+(2*p0[a]-5*p1[a]+4*p2[a]-p3[a])*t*t+(-p0[a]+3*p1[a]-3*p2[a]+p3[a])*t*t*t)));or.push(rs[i]+(rs[i+1]-rs[i])*t)}return[o,or]}
function smooth(pts,rs,n,m,pt,pat){const[o,or]=curve(pts,rs,n);for(let i=1;i<o.length;i++)seg(o[i-1],o[i],(or[i-1]+or[i])/2,m,pt,pat,.9)}
/* a tapering tube along a smooth curve: many short, heavily overlapping pieces, so the outline runs straight from
   thick to thin with no pinches or bulges at the joints. rf(t) gives the radius from base (0) to tip (1). Pieces
   too thin to show the bark pattern skip it */
function tube(pts,rf,m,pt,pat,rmin=.12,nfix){let L=0;for(let i=1;i<pts.length;i++)L+=len(sub(pts[i],pts[i-1]));
 const ra=(rf(0)+rf(.5)*2+rf(1))/4,n=nfix||Math.max(2,Math.min(30,Math.ceil(L/Math.max(1.7,ra*.95))));const[o]=curve(pts,pts.map(()=>0),n);
 for(let i=1;i<o.length;i++){const t=(i-.5)/(o.length-1),rr=Math.max(rmin,rf(t));seg(o[i-1],o[i],rr,m,pt,rr>.6?pat:null,rr>.9?.95:.75)}}
/* a point part-way along a polyline */
function along(pts,t){const u=Math.max(0,Math.min(.9999,t))*(pts.length-1),i=Math.floor(u);return lrp(pts[i],pts[i+1],u-i)}
function rotP(base,d0,dec,M,P0){for(let i=base;i<PR.length;i++){const p=PR[i];p.c=add(mv(M,sub(p.c,P0)),P0);p.R=m3(M,p.R)}for(let i=d0;i<dec.length;i++)dec[i].p=add(mv(M,sub(dec[i].p,P0)),P0)}
/* brachiosaurus (the game's 'bronto' kind): long front legs and a short back end, so the back slopes down from tall
   shoulders; a neck held up steeply like a giraffe's, a domed crest over the eyes, a shortish tail held level.
   Legs are built as muscle, not tubes: the thigh and shoulder are broad, flattened masses that sink into the body
   and share its shading and outline group (part 1), tapering to the knee; below that a column that flares into a
   padded, slightly splayed foot with toenails */
const braPat=(pc,nc)=>{const sp=(hsh3(Math.floor(pc[0]*.7),Math.floor(pc[1]*.7),Math.floor(pc[2]*.7))-.5)*.08;
 if(nc[1]<-.34&&pc[1]>24&&pc[1]<56)return['braB',sp];
 if(nc[1]>.35&&vn3(pc[0]*.12,pc[1]*.12,pc[2]*.12)>.62)return[null,sp-.1];
 return[null,sp]};
/* the tail: tan with dark bands across the top */
const braTail=(pc,nc)=>{const sp=(hsh3(pc[0]|0,pc[1]|0,pc[2]|0)-.5)*.08;if(nc[1]<-.4)return['braB',sp];
 if(nc[1]>-.15&&Math.sin(pc[0]*.55+vn3(pc[0]*.2,pc[1]*.2,pc[2]*.2)*2.5)>.35)return['braS',sp];return[null,sp]};
/* J: a young one (1 newborn, .5 youngster): a bigger head, a shorter neck and tail, shorter legs */
function brontoM(an,f,nf,dec,J=0){const k=1.9,q=f/nf,st=5.2*k,lf=2.2*k,sk='bra',pat=braPat,lpat=noBelly(braPat,'braB');
 const ft=ph=>{ph=((ph%1)+1)%1;if(ph<.7)return[st*(.5-ph/.7),0];const s=(ph-.7)/.3;return[-st/2+st*sm(s),lf*Math.sin(PI*s)]};
 let F=[[1.2*k,0],[-.6*k,0],[.6*k,0],[-1.2*k,0]],bob=0,hx=0,hy=0,ts=0,tA=0,br=1,roll=0,pitch=0,nz=0,ht=0,jw=0;
 if(an==='walk'){/* one foot at a time: left hind, left fore, right hind, right fore */F=[ft(q+.75),ft(q+.25),ft(q),ft(q+.5)];bob=.35*k*Math.cos(q*4*PI);ts=q*TAU;tA=1.6*k;hx=.5*k*Math.sin(q*TAU);hy=.4*k*Math.cos(q*4*PI);nz=.6*k*Math.sin(q*TAU)}
 else if(an==='run'){const g=gait(st*1.4,lf*1.5,.5);F=[g(q),g(q+.5),g(q+.5),g(q)];bob=-.4*k+.6*k*Math.cos(q*4*PI);ts=q*TAU;tA=1.2*k;hx=2*k;hy=-1.5*k;nz=.4*k*Math.sin(q*TAU)}
 else if(an==='idle'){br=1+.03*Math.sin(q*TAU);ts=q*TAU;tA=1*k;hx=1*k*Math.sin(q*TAU);hy=.8*k+1*k*Math.sin(q*TAU*2);nz=1.5*k*Math.sin(q*TAU)}
 /* the bellow: all four feet down and the body level, the neck drawn up and back, the muzzle lifted and the mouth open. (It used
    to borrow the stomp's rear, and walking along as it called, the chest tipped up off its own front legs; Tavis) */
 else if(an==='call'){F=[[.3*k,0],[-.3*k,0],[.3*k,0],[-.3*k,0]];br=1.05;tA=1*k;hx=-6.5*k;hy=2.2*k;ht=.38;jw=.42}
 /* the stomp (it doesn't bite): rears up on the hind legs with the front feet high and the head thrown up and back,
    then brings the front feet slamming down. Reared, the front legs stay nearly straight, reaching forward and down
    from the shoulders (feet well forward and only a little raised in the body's own frame, which then tips back): with
    the feet drawn up close under the chest the legs folded away and only a stub of forearm poked out of it */
 else if(an==='atk'){pitch=[.16,.42,-.06,.01][f];F[0]=[[2.2,4.4],[3.6,5.6],[3.4,0],[2,0]][f].map(v=>v*k);F[1]=[[1.6,3.8],[3,5],[3.2,0],[1.6,0]][f].map(v=>v*k);hx=[-2,-5,2,.5][f]*k;hy=[3,7,-2,0][f]*k;ts=f*1.2;tA=1.6*k}
 else{roll=[.3,.8,1.25,1.5][f];tA=.5*k;ts=f}
 /* proportions from the reference: shoulders about as high as the body is long, hips lower, a deep rounded belly
    hanging a bit below halfway down the legs; the neck about as long again as the shoulders are high */
 const yH=21.5*k+bob,yS=28.5*k+bob,xH=-7.5*k,xS=7.5*k,sl=Math.atan2(yS-yH,xS-xH),SR=Rz(sl);
 const LG=[[xS,-3.9],[xS,3.9],[xH,-4.3],[xH,4.3]];
 const leg=i=>{const fr=i<2,x=LG[i][0],z=LG[i][1]*k,s=Math.sign(z),ff=F[i],pid=5+i,top=fr?yS:yH,
   hip=[x,top-2.4*k,z],fp=[x+ff[0],ff[1],z],ank=add(fp,[0,2.4*k,0]),
   kn=[x+ff[0]*.42+(fr?-.2:.9)*k,top*(fr?.5:.52)+ff[1]*.6,z*1.03],up=sub(kn,hip),lo=sub(ank,kn),Lu=len(up);
  /* the shoulder / thigh: a broad, flat muscle sunk into the flank, in the body's own group so no cap shows */
  const mr=fr?[3.9*k,4.1*k,2.9*k]:[4.8*k,4.6*k,3.1*k];
  E(add(hip,[fr?.2*k:-.2*k,-.2*k,-s*.6*k]),mr,fr?SR:m3(SR,Rz(-.35)),sk,1,lpat);
  const ur=fr?[3.1,2.15]:[3.3,2.05];
  for(let j=0;j<3;j++){const t=(j+.5)/3,c=add(hip,scl(up,.15+t*.85)),r=(ur[0]+(ur[1]-ur[0])*t)*k;E(c,[Lu*.26+r*.5,r,r*.85],fr3(up,[1,0,0]),sk,pid,lpat)}
  const lr=fr?[1.9,1.7,1.95]:[2.05,1.85,2.1];
  for(let j=0;j<3;j++){const t=j/2,c=add(kn,scl(lo,.12+t*.8)),r=lr[j]*k;E(c,[len(lo)*.24+r*.55,r,r*.92],fr3(lo,[1,0,0]),sk,pid,lpat)}
  /* feet: round, elephant-like columns on a fleshy pad, the hind ones a little broader; short claws at the front */
  const fw=fr?1:1.12;E(add(fp,[.25*k,.9*k,s*.1*k]),[2.3*k*fw,1*k,2.1*k*fw],Ry(-s*.1),sk,pid,lpat);E(add(fp,[.05*k,1.8*k,0]),[2*k*fw,1.1*k,1.95*k*fw],ID,sk,pid,lpat);
  for(const c of[-1,0,1])dec.push({p:add(fp,[2.4*k*fw,.45*k,c*.85*k*fw]),c:'#d6ccb0',c2:'#a89c80',b:1.6})};
 const base0=PR.length;leg(2);leg(3);const base=PR.length,d0=dec.length;
 /* body: rounded hips, a deep barrel with the belly hanging low, a tall chest at the shoulders */
 E([xH+.5*k,yH+.4*k,0],[6.6*k,6.2*k*br,6*k*br],SR,sk,1,pat);
 E([-.3*k,(yH+yS)/2-1.2*k,0],[12.6*k,7.8*k*br,7.4*k*br],SR,sk,1,pat);
 E([xS-1.4*k,yS-1.4*k,0],[7.4*k,7.6*k*br,6.8*k*br],SR,sk,1,pat);
 /* withers and base of the throat: blend the back and chest into the neck so the top line runs on unbroken from the
    back up the neck, and the chest flows into the throat without a notch */
 E([xS+1*k,yS+3.6*k,0],[6.8*k,3.8*k,4.8*k],Rz(sl+.4),sk,1,pat);
 E([xS+3.2*k,yS+.2*k,0],[4.4*k,5*k,5*k],Rz(.5),sk,1,pat);
 /* neck: thick at the shoulders, climbing at about 45 degrees, then curving up to nearly vertical below the head */
 const NP=[[xS+3*k,yS+3.2*k],[xS+7*k,yS+7.5*k],[xS+10.5*k,yS+12.5*k],[xS+13.2*k,yS+18.5*k],[xS+14.9*k,yS+24.3*k],[xS+17*k,yS+28.8*k],[xS+19.8*k,yS+31.8*k]];
 const nk=NP.map((p,i)=>{const t=i/(NP.length-1),sj=1-.38*J,b=NP[0];return[b[0]+(p[0]-b[0])*sj+hx*t,b[1]+(p[1]-b[1])*sj+hy*t,nz*t]});
 const[nc0]=curve(nk,nk.map(()=>0),40),neckPat=(pc,nc)=>{let bi=0,bd=1e9;for(let i=0;i<nc0.length;i++){const d=(nc0[i][0]-pc[0])**2+(nc0[i][1]-pc[1])**2;if(d<bd){bd=d;bi=i}}
   const a=nc0[Math.max(0,bi-1)],b=nc0[Math.min(nc0.length-1,bi+1)],tx=b[0]-a[0],ty=b[1]-a[1],tl=Math.hypot(tx,ty)||1,fx=ty/tl,fy=-tx/tl,
    ox=pc[0]-nc0[bi][0],oy=pc[1]-nc0[bi][1],ol=Math.hypot(ox,oy,pc[2]-nc0[bi][2])||1,u=(ox*fx+oy*fy)/ol;
   /* the base of the neck sinks into the withers and chest: there it takes the body's own markings, so where the two
      surfaces lie almost on top of each other they're painted alike and nothing flickers between them; the neck's
      spots then fade in a little further up */
   const f=bi/(nc0.length-1);if(f<.2)return braPat(pc,nc);
   const sp=(hsh3(pc[0]|0,pc[1]|0,pc[2]|0)-.5)*.08;if(roll)return[null,sp];if(u>.58)return['braB',sp];
   if(u<-.25&&vn3(pc[0]*.3,pc[1]*.3,pc[2]*.3)>.52+Math.max(0,.34-f)*2)return['braS',sp];return[null,sp]};
 smooth(nk,[5.6*k,4.3*k,3.4*k,2.85*k,2.5*k,2.3*k,2.2*k].map(r=>r*(1-.12*J)),26,sk,3,neckPat);
 /* head (from the close-up reference): full cheeks and the eye at the back; a tall rounded nasal dome rising above and
    in front of the eye with the nostril on its front face; a broad, squared muzzle jutting forward beneath the dome;
    a deep lower jaw. Blue on the dome only, tan face, pale lips and jaw */
 const hd=add(nk[6],[1.6*k-1,.5*k+1,0]),HR=Rz(.12+ht),hk=1.4*k*(1+.5*J),hp=v=>add(hd,mv(HR,scl(v,hk))),domeP=(pc,nc)=>[nc[1]>.05&&vn3(pc[0]*.6,pc[1]*.6,pc[2]*.6)>.5?'braC':null,(hsh3(pc[0]|0,pc[1]|0,pc[2]|0)-.5)*.06],
  faceP=(pc,nc)=>[null,(hsh3(pc[0]|0,pc[1]|0,pc[2]|0)-.5)*.06];
 E(hp([.9,-.15,0]),[1.75*hk,1.5*hk,1.3*hk],HR,sk,3,faceP);
 {const a=nk[5],b=hp([.6,-.3,0]),dd=sub(b,a);E(lrp(a,b,.55),[len(dd)*.55+.6*k,2.3*k,1.9*k],fr3(dd,[0,1,0]),sk,3,faceP)}
 E(hp([3.15,1.55,0]),[1.45*hk,1.75*hk,1.05*hk],m3(HR,Rz(-.25)),sk,3,domeP);
 E(hp([4.2,.1,0]),[1.7*hk,1*hk,1.12*hk],HR,sk,3,faceP);
 E(hp([5.3,-.1,0]),[.8*hk,.92*hk,1.06*hk],HR,sk,3,faceP);
 {const c=Math.cos(jw),s=Math.sin(jw);/* (the jaw swings down from its hinge, under the eye) */E(hp([.9+2.1*c-.45*s,-.7-2.1*s-.45*c,0]),[2.6*hk,.72*hk,1.05*hk],m3(HR,Rz(-.04-jw)),sk,4,faceP)}
 for(const s of[-1,1]){dec.push({eye:1,p:hp([1.5,.5,s*1.22]),c:'#1a120a',c2:'#3a2c1a',b:1.6});dec.push({p:hp([4.25,2.2,s*.42]),c:'#14100a',b:1.3});}
 /* tail: long and thin, held out behind almost level, sloping gently down to a whip tip */
 const tb=[xH-4.5*k,yH+1.2*k,0],tp=[tb],tr=[4.3*k];
 for(let i=1;i<=10;i++){const t=i/10;tp.push([tb[0]-t*35*k*(1-.35*J),tb[1]-t*5*k-t*t*t*6*k,tA*Math.sin(ts-t*2.4)*Math.pow(t,1.2)]);tr.push(.16*k+4.4*k*Math.pow(1-t,1.55))}
 smooth(tp,tr,26,sk,2,braTail);leg(0);leg(1);
 if(J)juvLegs(base0,dec,xS,yS,xH,yH,1-.36*J);
 if(pitch)rotP(base,d0,dec,Rz(pitch),[xH,yH-2.4*k,0]);
 if(roll){const y0=(yH+yS)/2;xform(base0,dec,Rx(roll),y0,y0+(9*k-y0)*Math.min(1,roll/1.5))}}
/* pterodactyl: flapping membrane wings. perch: on the ground the way pterosaurs stood, on all fours on folded wings:
   the forearms down to the ground in front of the shoulders, the long wing finger folded up and back along the body,
   the legs under it; frame 1 pecks (head down). Built with its hands and feet at y=-2, then lifted so they stand on
   the ground */
function pteroM(an,f,nf,dec){const q=f/nf;let fl=0,fold=0,pitch=0,roll=0;
 if(an==='perch'){pteroPerch(f,dec);return}
 if(an==='fly')fl=Math.sin(q*TAU)*.8;else if(an==='glide')fl=.1+.06*Math.sin(q*TAU*2);else if(an==='dive'){fl=.3-.15*f;fold=.7;pitch=-.45}else{roll=[1,2.3][f];fl=.5;fold=.5}
 const base=PR.length,sk='pte';
 E([0,0,0],[3.4,1.5,1.6],ID,sk,1);ball([3.3,.8,0],1.15,sk,1);E([5.1,1.3,0],[2,1.05,1.05],ID,sk,2);
 chain([[6.4,1.15,0],[8.8,.65,0],[11.4,.15,0]],[.85,.45,.12],'ptb',2);
 chain([[4.8,2,0],[2.8,3.5,0],[.6,4.6,0]],[.75,.45,.12],'ptc',2);
 for(const s of[-1,1])dec.push({eye:1,p:[5.6,1.6,s*.95],c:'#140a06',b:1.2});
 seg([-3,-.1,0],[-5.4,-.4,0],.45,sk,1);for(const s of[-1,1])seg([-1.6,-.8,.8*s],[-4.3,-1.3,1*s],.42,sk,1);
 for(const s of[-1,1]){const S=[1.3,.5,1.2*s],L1=6*(1-fold*.45),L2=9.6*(1-fold*.6),pid=s<0?3:4,
  e1=add(S,[-.6-fold*1.8,Math.sin(fl)*L1,s*Math.cos(fl)*L1]),tip=add(e1,[-2-fold*3.2,Math.sin(fl*1.35)*L2,s*Math.cos(fl*1.35)*L2]),d1=sub(e1,S),d2=sub(tip,e1);
  seg(S,e1,.5,sk,pid);seg(e1,tip,.38,sk,pid);
  E(add(lrp(S,e1,.5),[-1.7,0,0]),[len(d1)/2+.6,.32,2.6-fold],fr3(d1,[0,1,0]),'ptw',pid);
  E(add(lrp(e1,tip,.45),[-1.3,0,0]),[len(d2)/2+.3,.28,1.9-fold*.7],fr3(d2,[0,1,0]),'ptw',pid)}
 if(pitch)xform(base,dec,Rz(pitch),0,0);if(roll)xform(base,dec,Rx(roll),0,0)}
function pteroPerch(f,dec){const sk='pte',R=(a,v)=>mv(Rz(a),v);
 /* the quetzal's stance (see quetzM), at the pterodactyl's size and lower: on all fours, the body pitched up from the
    hips to the shoulders, the long forearms planted in front, and each wing finger folded from the wrist back up past
    the elbow so its tip stands up behind the shoulders; the membrane hangs folded along it. Feet at y=0.
    Frame 1 pecks: the body tips forward and the head reaches down to the ground in front */
 const pk=f===1,pit=pk?.22:.5,TC=[.3,pk?5.6:6.4,0];
 E(TC,[3.4,1.5,1.6],Rz(pit),sk,1);
 const tb=add(TC,R(pit,[-3,-.2,0]));seg(tb,add(tb,R(pit-.35,[-2.6,0,0])),.45,sk,1);
 const SH=add(TC,R(pit,[2.6,.6,0])),HP=add(TC,R(pit,[-1.9,-.5,0]));
 /* hind legs: hip to a forward knee to the foot under it */
 const knees=[];for(const s of[-1,1]){const H=add(HP,[0,0,.9*s]),Ft=[-1.2,0,1.25*s],[K,A]=limb2(H,add(Ft,[0,.5,0]),2.9,2.9,[1,0,.2*s]);
  seg(H,K,.48,sk,1);seg(K,A,.36,sk,1);seg(A,add(Ft,[.6,.05,0]),.3,sk,1);knees.push(K)}
 /* wings, folded */
 for(const s of[-1,1]){const pid=s<0?3:4,S=add(SH,[0,0,1.1*s]),Hd=[pk?4.4:5,0,1.9*s],[El,W]=limb2(S,add(Hd,[0,.7,0]),3.6,5.8,[-1,.3,.8*s]);
  seg(S,El,.55,sk,pid);seg(El,W,.42,sk,pid);seg(W,add(Hd,[.5,.1,.15*s]),.3,sk,pid);
  const Tp=add(El,pk?[-3,3.2,.5*s]:[-2.6,4,.5*s]),fd=sub(Tp,W);seg(W,Tp,.3,sk,pid);
  /* the membrane: a narrow folded sheet behind the finger, and the inner part draped from the forearm back to the flank */
  E(add(lrp(W,Tp,.55),[-.35,0,.15*s]),[len(fd)/2-.3,.22,.85],fr3(fd,[0,1,0]),'ptw',pid);
  const K=knees[s<0?0:1],md=sub(lrp(El,W,.3),K);E(add(lrp(lrp(El,W,.3),K,.5),[0,.3,.3*s]),[len(md)/2,.2,1.3],fr3(md,[0,1,0]),'ptw',pid)}
 /* neck and head: the head built at the origin facing +x (as in flight), then turned and placed */
 const Hc=pk?[5.4,5.5,0]:[5.4,9.3,0],hd=pk?-.8:-.2,hp=v=>add(Hc,R(hd,v));
 seg(SH,hp([-1.5,-.2,0]),pk?.8:.9,sk,2);
 E(Hc,[2,1.05,1.05],Rz(hd),sk,2);
 chain([hp([1.3,-.15,0]),hp([3.7,-.65,0]),hp([6.3,-1.15,0])],[.85,.45,.12],'ptb',2);
 chain([hp([-.3,.7,0]),hp([-2.3,2.2,0]),hp([-4.5,3.3,0])],[.75,.45,.12],'ptc',2);
 for(const s of[-1,1])dec.push({eye:1,p:hp([.5,.3,.95*s]),c:'#140a06',b:1.2})}
/* sea reptiles: modelled with the water surface at y=0 */
/* a paddle flipper rowing from a root inside the flank: el lifts it (+ up), sw sweeps it back, tw feathers the blade.
   Two tapering parts, so the count never changes between frames and poses blend smoothly */
function flipper(root,s,L,Wd,T,el,sw,tw,m,pt,pat){const ce=Math.cos(el),d=[-Math.sin(sw)*ce,Math.sin(el),s*Math.cos(sw)*ce],F=fr3(d,[0,1,0]);
 const x=[F[0],F[3],F[6]],y=[F[1],F[4],F[7]],z=[F[2],F[5],F[8]],c=Math.cos(tw),n=Math.sin(tw)*s,y2=add(scl(y,c),scl(z,n)),z2=sub(scl(z,c),scl(y,n)),R=cols(x,y2,z2);
 E(add(root,scl(d,L*.3)),[L*.33,T,Wd],R,m,pt,pat);E(add(root,scl(d,L*.72)),[L*.31,T*.8,Wd*.72],R,m,pt,pat)}
/* a kronosaurus flipper: leaf-shaped and wing-like, three pieces, widest a third of the way out, the blade set
   behind the bones so the trailing edge is broad and the leading edge straight */
function kfin(root,s,L,Wd,T,el,sw,tw,m,pt,pat){const ce=Math.cos(el),d=[-Math.sin(sw)*ce,Math.sin(el),s*Math.cos(sw)*ce],F=fr3(d,[0,1,0]);
 const x=[F[0],F[3],F[6]],y=[F[1],F[4],F[7]],z=[F[2],F[5],F[8]],c=Math.cos(tw),n=Math.sin(tw)*s,y2=add(scl(y,c),scl(z,n)),z2=sub(scl(z,c),scl(y,n)),R=cols(x,y2,z2);
 /* all on one axis so the outline is one smooth leaf: a narrow wrist, the broad blade, a tapering rounded tip */
 E(add(root,scl(d,L*.14)),[L*.18,T*1.15,Wd*.42],R,m,pt,pat);
 E(add(root,scl(d,L*.44)),[L*.36,T,Wd*.78],R,m,pt,pat);
 E(add(root,scl(d,L*.76)),[L*.25,T*.75,Wd*.46],R,m,pt,pat)}
/* flipper stroke for a frame: [elevation, sweep offset, feather] for a pair at phase p */
function stroke(an,q,f,p,r){if(an==='swim')return[-.24+.5*Math.sin(p),-.3*Math.sin(p-.6),.5*Math.cos(p)];
 if(an==='idle')return[-.2+.12*Math.sin(p),.08*Math.cos(p),.2*Math.sin(p)];
 if(an==='atk')return[[[.25,-.45,-.35,-.1],[-.1,.2,.15,0]][r][f],0,0];
 return[-.3-.12*f,.1*f,0]}
/* a body rolled belly up (dead, afloat: roll PI then lowered by sink) is coloured as it was before the roll, so the pale
   belly is what shows on top (dg204) */
const unflip=(p,sink,roll=PI)=>{const M=Rx(-roll);return(pc,nc)=>p(mv(M,[pc[0],pc[1]+sink,pc[2]]),nc&&mv(M,nc))};
const elaPat=(pc,nc)=>{const sp=(hsh3(pc[0]|0,pc[1]|0,pc[2]|0)-.5)*.1;if(nc[1]<-.3)return['elaB',sp];if(nc[1]>0&&vn3(pc[0]*.45,pc[1]*.45,pc[2]*.45)>.63)return['elaS',sp];return[null,sp]};
function elasM(an,f,nf,dec){const k=2,q=f/nf;let bob=0,hx=0,hy=0,sw=0,ts=0,tA=0,sink=0,roll=0,jaw=.05,ep=elaPat;
 if(an==='swim'){bob=.35*k*Math.sin(q*TAU*2);sw=.22*Math.sin(q*TAU);ts=q*TAU;tA=2*k;hy=.5*k*Math.sin(q*TAU*2+1)}
 /* underwater (dg210): the same stroke with the neck stretched straight out ahead of the body, the head leading */
 else if(an==='dive'){bob=.2*k*Math.sin(q*TAU*2);sw=.12*Math.sin(q*TAU);ts=q*TAU;tA=2.2*k;hx=6.4*k;hy=-14.6*k+.35*k*Math.sin(q*TAU*2+1)}
 else if(an==='idle'){bob=.25*k*Math.sin(q*TAU);sw=.4*Math.sin(q*TAU);hy=.7*k*Math.sin(q*TAU*2);ts=q*TAU;tA=.8*k}
 else if(an==='atk'){hx=[-2,5.5,4.5,1][f]*k;hy=[2.5,-7,-6,-1.5][f]*k;jaw=[.5,1,.15,.3][f];ts=f;tA=k}
 else{sink=[.26,1.6,2.6,18][f]*k;roll=[.1,.55,1,1][f]*PI;jaw=.4;ep=unflip(elaPat,sink,roll);const nl=[.3,.8,1,1][f];hx=6.6*k*nl;hy=-16.6*k*nl}/* dead: the neck swings forward to lie flat along the surface as it rolls, instead of hanging straight down under the upturned body (dg208) *//* dying: rolls over (frames 0-1) to float belly up (2); 3: sunk (dg204d) *//* dead: belly up, afloat (frame 0), then sinking (dg204) */
 const base=PR.length,sk='ela';
 E([0,-1.1*k+bob,0],[8.5*k,3.3*k,5.3*k],ID,sk,1,ep);E([-6.5*k,-1.5*k+bob,0],[4.6*k,2.6*k,3.9*k],ID,sk,1,ep);
 const tb=[-9.5*k,-1.2*k+bob,0],tp=[tb],tr=[2.6*k];for(let i=1;i<=5;i++){const t=i/5;tp.push([tb[0]-t*9*k,tb[1]-t*.6*k,tA*Math.sin(ts-t*2)*t]);tr.push(Math.max(.4*k,2.6*k*(1-t*.85)))}smooth(tp,tr,12,sk,2,ep);
 for(const s of[-1,1])for(const[fx,fz,L,b0,ph]of[[5,3.6,5.2,.45,0],[-4.5,3.2,4.6,.6,PI]]){const[el,sw,tw]=stroke(an,q,f,q*TAU+ph,ph?1:0);
  flipper([fx*k,-1.4*k+bob,s*fz*k],s,L*k,1.3*k,.55*k,el,b0+sw,tw,sk,7,ep)}
 const sz=i=>sw*k*i,n0=[7*k,.4*k+bob,0],n1=[10.5*k+hx*.15,3.6*k+bob+hy*.15,sz(2)],n2=[12.8*k+hx*.35,8*k+bob+hy*.35,sz(4)],n3=[13.8*k+hx*.65,12.8*k+hy*.65+bob,sz(6)],n4=[15.4*k+hx,16.6*k+hy+bob,sz(7)];
 let NK=[n0,n1,n2,n3,n4];
 /* underwater: the neck runs straight out ahead from the shoulders, sagging a touch and swaying gently (its points
    were the raised neck's pushed forward and down by different amounts, which kinked it, dg214) */
 let NR=[3.4*k,2.5*k,1.9*k,1.6*k,1.4*k];
 if(an==='dive'){/* the neck's base is lowered to the middle of the body and slimmed, so stretched out ahead it carries the line of the back on instead of standing up above it as a hump (dg217) */
  const B=[6.6*k,-1*k+bob,0],H=[21.6*k,-.1*k+bob+.3*k*Math.sin(q*TAU*2+1)];NK=[B];for(let i=1;i<=4;i++){const t=i/4;NK.push([B[0]+(H[0]-B[0])*t,B[1]+(H[1]-B[1])*t,sz([2,4,6,7][i-1])])}NR=[3*k,2.3*k,1.85*k,1.6*k,1.4*k]}
 smooth(NK,NR,18,sk,3,ep);
 const hd=add(NK[4],[1.9*k,.2*k,0]);E(hd,[2.3*k,1.2*k,1.15*k],ID,sk,4,ep);E(add(hd,[2.1*k,-.35*k,0]),[1.7*k,.7*k,.75*k],ID,sk,4,ep);
 if(jaw>.3){const J=add(hd,[-.6*k,-.6*k,0]),ja=-.15-jaw*.6,jd=[Math.cos(ja),Math.sin(ja),0];E(add(J,scl(jd,2.2*k)),[2.4*k,.5*k,.8*k],fr3(jd,[0,1,0]),sk,4);
  for(let i=0;i<3;i++)for(const s of[-1,1])dec.push({p:add(hd,[(1+i*1.1)*k,-.75*k,s*.6*k]),c:'#f2ecd6',b:1.2})}
 for(const s of[-1,1])dec.push({eye:1,p:add(hd,[.7*k,.55*k,s*1.05*k]),c:'#120c08',b:1.3});
 if(sink||roll)xform(base,dec,Rx(roll),0,-sink)}
/* kronosaurus: built to read from above, half under the water. The head leads: a broad, triangular pliosaur skull
   as wide as the shoulders at the back, heavy brows over the eyes, tapering to a long blunt snout lined with big
   teeth that hang over the lips even with the mouth shut. Behind it a slimmer streamlined body, four long wing-like
   flippers set high enough to show through the water, and a short tail with an upright fin. Slate grey, smooth,
   broad soft mottling above, pale grey below */
const kroPat=(pc,nc)=>{const sp=(hsh3(pc[0]|0,pc[1]|0,pc[2]|0)-.5)*.06;if(nc[1]<-.3)return['kroB',sp];
 const v=vn3(pc[0]*.32,pc[1]*.32,pc[2]*.32);if(nc[1]>-.1&&v>.7)return['kroS',sp];
 return[null,sp+(v>.6?-.05:0)+(nc[1]>.7?.04:0)]};
function kronoM(an,f,nf,dec){const k=2.2,q=f/nf;let pat=kroPat;let bob=0,hx=0,hy=0,ts=0,tA=0,sink=0,roll=0,jaw=.04,hp=0,yaw=0;
 if(an==='swim'){bob=.25*k*Math.sin(q*TAU*2);hy=.25*k*Math.sin(q*TAU*2+.8);ts=q*TAU;tA=2.4*k;yaw=.05*Math.sin(q*TAU)}
 else if(an==='idle'){bob=.2*k*Math.sin(q*TAU);hy=.25*k*Math.sin(q*TAU);ts=q*TAU;tA=.8*k;jaw=.04+.1*Math.max(0,Math.sin(q*TAU))}
 else if(an==='atk'){hx=[-1.5,4,3.5,1][f]*k;hy=[2.2,3.2,.8,0][f]*k;jaw=[.85,1.15,.08,.3][f];hp=[.22,.1,-.08,0][f];bob=[.4,.9,.3,0][f]*k;ts=f;tA=k}
 else{sink=[.3,1.8,3,17][f]*k;roll=[.1,.55,1,1][f]*PI;jaw=.5;pat=unflip(kroPat,sink,roll)}/* rolls over, floats belly up, sunk (dg204d) *//* dead: belly up, afloat (frame 0), then sinking (dg204) */
 const base=PR.length,sk='kro';
 /* body: a smooth torpedo, deepest behind the front flippers, the back just breaking the surface */
 E([1*k,-1.5*k+bob,0],[9*k,3.3*k,4.5*k],ID,sk,1,pat);
 E([7*k,-1.2*k+bob,0],[5.2*k,3.1*k,4.3*k],ID,sk,1,pat);
 E([-6.5*k,-1.8*k+bob,0],[5.2*k,2.6*k,3.4*k],ID,sk,1,pat);
 E([10.8*k+hx*.25,-.4*k+bob+hy*.3,0],[3.4*k,2.6*k,3.7*k],ID,sk,1,pat);
 /* tail: short and tapering, an upright fin at the tip with the bigger lobe on top */
 const tb=[-10*k,-2*k+bob,0],tp=[tb],tr=[2.8*k];for(let i=1;i<=6;i++){const t=i/6;tp.push([tb[0]-t*11*k,tb[1]+t*.5*k,tA*Math.sin(ts-t*2)*t]);tr.push(Math.max(.3*k,2.8*k*(1-t*.9)))}
 smooth(tp,tr,12,sk,2,pat);
 {const e=tp[6],dn=nrm(sub(tp[6],tp[5])),FR=fr3(dn,[0,1,0]);
  E(add(e,add(scl(dn,.9*k),[0,1.3*k,0])),[.75*k,1.9*k,.3*k],m3(FR,Rz(-.6)),sk,2,pat);
  E(add(e,add(scl(dn,.6*k),[0,-.7*k,0])),[.6*k,1.15*k,.26*k],m3(FR,Rz(.65)),sk,2,pat)}
 /* flippers: long, swept back like wings, just under the surface */
 for(const s of[-1,1])for(const[fx,fz,L,b0,ph]of[[5.4,3.3,10.6,.6,0],[-6.2,2.7,10.2,.8,PI]]){const[el,sw,tw]=stroke(an,q,f,q*TAU+ph,ph?1:0);
  kfin([fx*k,-1.1*k+bob,s*fz*k],s,L*k,3.3*k,.45*k,Math.min(.06,el*.55-.12),b0+sw*.8,tw*.7,sk,7,pat)}
 /* head: the skull is a broad wedge, as wide as the neck at the back, flat on top with brows over the eyes */
 const H0=[12.2*k+hx*.5,.45*k+bob+hy*.6,0],HR=m3(Rz(hp),Ry(yaw)),hpt=o=>add(H0,mv(HR,scl(o,k)));
 E(hpt([2.4,.4,0]),[3.6*k,2*k,3.7*k],HR,sk,3,pat);
 for(let i=0;i<6;i++){const t=i/5;E(hpt([4.8+t*9.6,.55-.5*t,0]),[2.1*k,(1.6-.6*t)*k,(3.1-1.75*t)*k],HR,sk,3,pat)}
 E(hpt([15.4,-.05,0]),[1.35*k,.95*k,1.5*k],HR,sk,3,pat);
 for(const s of[-1,1])E(hpt([3.8,1.55,s*2]),[1.5*k,.7*k,.95*k],m3(HR,Ry(s*.25)),sk,3,pat);
 /* lower jaw: as long and wide as the snout, hinged under the back of the skull */
 const J=hpt([.2,-.95,0]),ja=hp-.03-jaw*.42,jd=mv(Ry(yaw),[Math.cos(ja),Math.sin(ja),0]),JR=fr3(jd,[0,1,0]),jp=(d,y)=>add(add(J,scl(jd,d*k)),[0,y*k,0]);
 for(let i=0;i<6;i++){const t=i/5;E(jp(1.8+t*11.2,0),[2.1*k,(1-.35*t)*k,(2.9-1.6*t)*k],JR,sk,4,pat)}
 E(jp(13.5,.05),[1.1*k,.68*k,1.25*k],JR,sk,4,pat);
 if(jaw>.25){const gp=Math.min(1.2,jaw*1.1)*k;E(lrp(hpt([6.5,-.6,0]),jp(6,.6),.5),[4.6*k,gp,1.5*k],fr3(sub(hpt([12,-.5,0]),J),[0,1,0]),'kroM',3);
  E(lrp(hpt([3,-.6,0]),jp(2.6,.6),.5),[2.2*k,gp*.85,2.1*k],HR,'kroM',3)}
 /* teeth: big cones on both jaws; the upper row hangs over the lip, so a shut mouth still shows them */
 for(let i=0;i<9;i++){const t=i/8,x=5.2+t*10,u=Math.min(1,(x-4.8)/9.6),w=(3.1-1.75*u)*.82,y=-(1.05-.1*u);
  for(const s of[-1,1])dec.push({p:hpt([x,y,s*w]),c:'#efe8d2',c2:i%2?'#c8bea4':null,b:1.6})}
 for(const s of[-1,1]){dec.push({eye:1,p:hpt([3.9,1.75,s*2.35]),c:'#ffd23a',g:1,b:1.6,c2:'#141a20'});dec.push({p:hpt([13.4,.75,s*.6]),c:'#0c1014',b:1.2})}
 if(sink||roll)xform(base,dec,Rx(roll),0,-sink)}
/* birds: small, quick and everywhere; two kinds, white gull-like seabirds and brown birds inland. Model space: the feet
   at y 0, the body about 2.6 up, x forward. Frames: flap (6), glide, standing (2), pecking (2), mid-hop */
const BRF=FRS([['fly',6],['glide',1],['idle',2],['peck',2],['hop',1]]),BF={glide:6,idle:7,peck:9,hop:11};
const brdPat=(pc,nc)=>[nc[1]<-.25?'brdB':null,(hsh3(Math.floor(pc[0]*2),Math.floor(pc[1]*2),Math.floor(pc[2]*2))-.5)*.08];
function birdM(v,an,f,nf,dec){const q=f/nf,g=v?'brd':'gul',W=v?'brdW':'gulW',K=v?'brdW':'gulK',pat=v?brdPat:null,air=an==='fly'||an==='glide';
 let hy=0,hx=0,pitch=0,hop=0;
 if(an==='idle')hy=.25*f;else if(an==='peck'){hx=.5+.3*f;hy=-1.9-.4*f;pitch=.35+.15*f}else if(an==='hop')hop=1.4;
 const y0=2.6+hop,base=PR.length;
 const BT=air?ID:Rz(.22);E([0,y0,0],[2.1,1.2,1.15],BT,g,1,pat);E([1.1,y0+(air?.25:.6),0],[1.3,1.15,1.05],ID,g,1,pat);
 E([-2.5,y0+.35,0],[1.7,.22,(air?1.15:.75)],Rz(.12),air?g:W,2,pat);
 const H=[(air?2.5:2.1)+hx,y0+(air?.7:2.1)+hy,0];seg([1.4,y0+.7,0],H,.72,g,1,pat);ball(H,.9,g,3,pat);
 const bd=[Math.cos(-.15-pitch),Math.sin(-.15-pitch),0];seg(add(H,scl(bd,.6)),add(H,scl(bd,1.75)),.24,'ptb',3);
 for(const s of[-1,1])dec.push({eye:1,p:add(H,[.35,.25,s*.72]),c:'#0c0a08',b:1});
 if(air){const fl=an==='fly'?Math.sin(q*TAU)*.95:.1,fo=an==='fly'?.2*Math.cos(q*TAU):0;
  for(const s of[-1,1]){const S=[.7,y0+.55,s*.9],d1=nrm([-.22,Math.sin(fl),s*Math.cos(fl)]),e1=add(S,scl(d1,3.2)),a2=fl*1.3-fo,d2=nrm([-.6,Math.sin(a2),s*Math.cos(a2)]),tp=add(e1,scl(d2,4.2)),pid=s<0?4:5;
   E(add(lrp(S,e1,.5),[-.35,0,0]),[1.95,.26,1.45],fr3(d1,[0,1,0]),W,pid);
   E(add(lrp(e1,tp,.45),[-.25,0,0]),[2.2,.22,1.05],fr3(d2,[0,1,0]),W,pid);E(add(lrp(e1,tp,.85),[-.15,0,0]),[1,.2,.7],fr3(d2,[0,1,0]),K,pid)}}
 else{for(const s of[-1,1]){E([-.5,y0+.45,s*1],[2,.6,.3],Rz(.12),W,4);E([-2.3,y0+.15,s*.5],[1,.26,.3],Rz(.12),K,4);
   const hp=[.2,y0-.9,s*.55];seg(hp,[.35,.25,s*.6],.17,'ptb',6);seg([.35,.15,s*.6],[1.1,.1,s*.65],.12,'ptb',6)}}
 const K2=1.1;for(let i=base;i<PR.length;i++){const p=PR[i];p.c=scl(p.c,K2);p.r=p.r.map(v=>v*K2)}for(const d of dec)d.p=scl(d.p,K2)}
/* survivor */
/* survivor gaits: stride and stance length match ground speed, so feet stay planted */
const HG={walk:{st:12.5,sf:.6,lift:2,kick:.5,bob:.55,mid:.06,lean:.07,crouch:.15,arm:.62,elb:.28,elbF:.55,twK:.05,sway:.55,fz:1.3},
 run:{st:13.4,sf:.36,lift:4.4,kick:3,bob:.85,mid:.18,lean:.22,crouch:.85,arm:1.05,elb:1.5,elbF:.15,twK:.045,sway:.2,fz:1.45}};
const gaitTiles=g=>g.st/g.sf/(16*Math.SQRT2);
/* attack keyframes, 8 per weapon: wind-up (0-1), strike (2), impact (3-4), recover (5-7) */
const ATK={
 /* the bow: arm out with the bow, the other hand draws the string back to the cheek, then lets go */
 bow:{lean:[-.04,-.05,-.06,-.06,-.06,-.02,0,0],cr:[.3,.35,.4,.4,.4,.35,.3,.2],tw:[-.25,-.32,-.38,-.4,-.4,-.2,-.1,-.05],
  aR:[1.3,1.42,1.48,1.5,1.5,1.45,1.2,.8],bR:[.2,.1,.05,.05,.05,.1,.3,.5],aL:[1.1,1.25,1.3,1.32,1.2,.9,.8,.7],bL:[1,1.6,2.1,2.3,1.2,.6,.8,1],
  fx:[1.4,1.4,1.5,1.5,1.5,1.5,1.4,1.3],bx:[-1.6,-1.7,-1.8,-1.8,-1.8,-1.7,-1.5,-1.3],hp:[0,0,0,0,0,0,0,0]},
 /* the stone pick: overhead, straight down into the rock at the feet, one-handed: the free arm stays low and swings
    back a little as the pick comes down (it used to rise in front of the chest with the pick arm) */
 pick:{lean:[-.14,-.2,.1,.32,.3,.2,.1,.03],cr:[.3,.5,.7,1.5,1.4,1,.55,.2],tw:[-.32,-.4,0,.34,.32,.2,.08,0],
  aR:[3.25,3.55,2.45,.95,.85,.7,.48,.3],bR:[.45,.6,.15,.05,.08,.2,.32,.35],aL:[.4,.5,.3,-.2,-.25,-.1,.1,.2],bL:[.75,.8,.65,.5,.5,.6,.7,.75],abL:[.22,.26,.24,.3,.3,.24,.2,.2],
  fx:[1.4,1.3,2.4,3.1,3.1,2.8,2.2,1.6],bx:[-1.5,-1.8,-1.6,-1.9,-1.9,-1.7,-1.4,-1.1],hp:[-.4,-.5,.2,.7,.6,.3,.1,0]},
 /* the axe: a woodcutter's swing into a trunk at chest height. Feet planted wide, twist away and cock the axe back
    over the shoulder, then drive the hips and shoulders round and swing it level into the wood with the arm straight
    and the blade upright; a small bounce on impact, draw it back out, and settle to ready with the axe held up in
    front. The free hand comes across to the handle on the swing. Used now by the hoe and shovel (long handles, two
   hands); the axe itself swings one-handed (ATK.axe, after this list) */
 two:{lean:[-.04,-.12,-.02,.14,.12,.08,.05,.03],cr:[.35,.45,.55,.8,.75,.6,.45,.35],tw:[-.3,-.6,-.25,.45,.4,.25,.1,0],
  aR:[1.7,2.65,2.1,1.5,1.62,1.45,1.1,.75],bR:[.95,1.25,.6,.05,.12,.5,.75,.85],aL:[.9,1.15,1.3,1.42,1.38,1.1,.8,.6],bL:[.5,.4,.3,.2,.25,.45,.6,.65],
  abL:[.05,-.05,-.2,-.32,-.3,-.15,0,.08],abR:[.12,.3,.18,.04,.05,.08,.1,.1],
  fx:[1.9,1.9,2.1,2.4,2.4,2.3,2.1,1.9],bx:[-1.9,-2,-2,-1.9,-1.9,-1.9,-1.9,-1.9],hp:[.05,-.05,0,.15,.12,.08,.05,.03]},
 /* one-handed tools (club, knife, sickle, mallet): the right arm winds the tool up and back past the head, then
    strikes down and forward with the hips turning into it; the free arm stays off the handle, held out a little for
    balance and swinging back as the body turns */
 one:{lean:[-.05,-.12,0,.18,.16,.1,.05,.02],cr:[.35,.45,.55,.8,.75,.6,.45,.35],tw:[-.3,-.5,-.15,.42,.38,.22,.08,0],
  aR:[1.9,2.85,2.3,.9,.62,.55,.42,.3],bR:[1.1,1.45,.75,.1,.18,.5,.75,.85],abR:[.15,.35,.25,.08,.08,.1,.12,.12],
  aL:[.45,.6,.5,.05,-.05,.15,.3,.4],bL:[.85,.9,.8,.55,.55,.65,.8,.85],abL:[.22,.26,.22,.3,.3,.24,.2,.2],
  fx:[1.7,1.7,2.1,2.7,2.7,2.4,2,1.8],bx:[-1.8,-1.9,-1.9,-2,-2,-1.9,-1.8,-1.8],hp:[.05,-.05,0,.18,.15,.1,.05,.03]},
 fist:{lean:[-.06,-.08,.16,.24,.22,.14,.06,0],cr:[.35,.45,.6,.75,.7,.5,.35,.2],tw:[-.4,-.48,.2,.5,.46,.25,.05,-.1],
  aR:[.55,.5,1.2,1.5,1.45,1.1,.7,.4],bR:[1.9,2,.7,.05,.15,.8,1.4,1.5],aL:[.95,1,.8,.55,.6,.8,.9,.85],bL:[1.7,1.75,1.8,1.9,1.85,1.75,1.6,1.4],
  fx:[1.6,1.5,2.8,3.4,3.4,3,2.4,1.8],bx:[-1.6,-1.7,-1.8,-2,-2,-1.9,-1.7,-1.4],hp:[0,-.1,.2,.4,.35,.2,.1,0]},
 /* the spear: a one-handed thrust. The right arm draws back low, then drives the spear (held level) straight out as the
    hips turn and the weight goes onto the front foot; the free arm stays low and swings back a little against the
    thrust (it used to rise forward with the spear arm, both arms lifting together) */
 spear:{lean:[-.1,-.16,.14,.34,.32,.2,.06,0],cr:[.5,.7,1.1,1.9,1.8,1.3,.7,.3],tw:[-.45,-.55,.15,.5,.46,.25,.05,-.1],
  aR:[-.15,-.3,1,1.55,1.5,1.15,.6,.3],bR:[1.75,1.9,.55,0,.05,.5,1.1,1.3],aL:[.3,.35,.08,-.22,-.25,-.08,.12,.22],bL:[.55,.6,.5,.4,.4,.5,.55,.55],abL:[.2,.22,.2,.26,.26,.22,.2,.18],
  fx:[1.5,1.3,3,4.2,4.2,3.6,2.6,1.8],bx:[-1.8,-2.1,-2.2,-2.6,-2.6,-2.4,-2,-1.5],hp:[-.2,-.3,.2,.5,.45,.25,.1,0]}};
/* the spear thrust DOWN (from the raft, swimming, or at the water's edge; dg218): the spear comes up over the shoulder
   pointing down, then drives down and out into the water as the body leans in over it and the knees bend; the free arm
   stays low for balance */
ATK.spearD={lean:[-.05,-.1,.2,.55,.55,.4,.18,.05],cr:[.4,.6,1.2,2.1,2.05,1.5,.8,.4],tw:[-.3,-.4,.1,.35,.32,.18,.04,-.06],
 aR:[1.5,2.3,2.6,1.25,1.15,1.45,1.6,1.4],bR:[1.4,1.6,1.5,.25,.3,.7,1.1,1.25],aL:[.3,.35,.15,-.1,-.12,0,.15,.25],bL:[.55,.6,.55,.45,.45,.5,.55,.55],abL:[.22,.24,.22,.28,.28,.24,.2,.2],
 fx:[1.4,1.3,2.4,3.2,3.2,2.8,2.1,1.6],bx:[-1.6,-1.8,-2,-2.2,-2.2,-2,-1.8,-1.5],hp:[-.1,-.15,.25,.55,.5,.3,.12,0]};
/* the axe and bone axe swing one-handed: the woodcutter's swing
   for the body and the axe arm, with the free arm held off the handle like the club's */
ATK.axe={...ATK.two,aL:ATK.one.aL,bL:ATK.one.bL,abL:ATK.one.abL};
/* the axe (all axes) swings round from the side, one-handed (dg221): the body winds round to the right with the axe
   arm out to that side and the axe pointing back over the shoulder (ty: the tool turned about the hand), then the hips
   and shoulders turn through as the arm sweeps across in front and the axe comes round level to strike ahead, and on
   across the body; the free arm stays low */
ATK.axe={lean:[0,-.05,-.08,.06,.14,.12,.06,.02],cr:[.4,.5,.55,.7,.8,.7,.55,.45],tw:[-.3,-.75,-.95,-.2,.45,.7,.4,.05],
 aR:[1.1,1.3,1.35,1.45,1.5,1.4,1.2,.95],bR:[.75,.55,.45,.2,.1,.25,.5,.75],abR:[.4,.85,1,.45,0,-.35,-.15,.2],ty:[-.6,-1.3,-1.6,-.7,0,.7,.4,-.15],
 aL:ATK.one.aL,bL:ATK.one.bL,abL:ATK.one.abL,fx:[1.9,1.8,1.8,2.2,2.5,2.4,2.1,1.9],bx:[-1.9,-2.1,-2.1,-2,-1.9,-1.9,-1.9,-1.9],hp:[0,-.1,-.15,.1,.25,.2,.1,0]};
/* the shovel digs (dg221): the blade lifted over the spot, driven steeply down into the ground as the body leans in and
   crouches over it, levered back on the handle to lift the earth, then brought up and back */
ATK.hoe={...ATK.two,grip:3.8};/* the hoe: the overhead chop, both hands on the handle */
ATK.shovel={grip:3.2,lean:[.05,.12,.42,.48,.25,.08,0,.04],cr:[.45,.7,1.4,1.5,1.05,.7,.5,.45],tw:[-.1,-.15,.05,.1,-.05,-.12,-.05,0],
 aR:[.8,.95,.2,.2,.35,.7,.85,.8],bR:[-.05,-.1,-.15,-.12,.05,.15,.1,0],abR:[.1,.12,.1,.1,.1,.12,.1,.1],
 aL:[.9,1.05,.45,.4,.55,.9,.95,.9],bL:[0,-.05,-.1,-.08,.05,.1,.05,0],abL:[-.15,-.18,-.12,-.1,-.12,-.15,-.15,-.15],
 fx:[1.9,2,2.4,2.4,2.2,2,1.9,1.9],bx:[-1.9,-1.9,-2.1,-2.1,-2,-1.9,-1.9,-1.9],hp:[0,.05,.35,.4,.2,.05,0,0]};
/* the knife and bone knife: a quick jab, not a chop. The hand draws back to the hip with the elbow bent (the blade
   already pointing forward along the forearm), then the arm drives straight out at chest height as the shoulder turns
   into it and the weight steps forward, and draws back again; the free arm stays low */
ATK.knife={lean:[-.04,-.08,.08,.2,.18,.1,.04,0],cr:[.4,.5,.7,1.1,1.05,.8,.55,.35],tw:[-.3,-.4,.1,.4,.36,.2,.05,-.05],
 aR:[-.2,-.4,.7,1.35,1.3,.9,.4,.15],bR:[1.75,1.95,1,.2,.25,.7,1.2,1.25],abR:[.12,.14,.1,.06,.06,.08,.1,.12],
 aL:[.35,.4,.2,-.1,-.12,0,.15,.25],bL:[.6,.65,.55,.45,.45,.5,.55,.6],abL:[.22,.24,.22,.26,.26,.22,.2,.2],
 fx:[1.6,1.5,2.4,3.2,3.2,2.8,2.2,1.7],bx:[-1.7,-1.9,-2,-2.3,-2.3,-2.1,-1.9,-1.6],hp:[0,-.1,.1,.3,.25,.15,.05,0]};
ATK.bknife=ATK.knife;ATK.iknife=ATK.knife;

const DIE=[ /* lean, bob, arms (a,b,abduct), feet back x/y, head pitch, fall */
 {lean:-.32,bob:-.3,aL:.75,bL:.6,aR:.75,bR:.6,ab:.7,f:[[1.2,0],[-1.6,0]],hp:-1,fall:0},
 {lean:.18,bob:-3.2,aL:.35,bL:.5,aR:.4,bR:.5,ab:.45,f:[[1.6,0],[-1.2,0]],hp:.6,fall:0},
 {lean:.3,bob:-5.4,aL:.15,bL:.3,aR:.2,bR:.3,ab:.3,f:[[-4.2,.5],[-4.6,.5]],hp:1,fall:0,kneel:1},
 {lean:.35,bob:-5.4,aL:.6,bL:.3,aR:.7,bR:.3,ab:.35,f:[[-4.2,.5],[-4.6,.5]],hp:.8,fall:-.55,kneel:1},
 {lean:.15,bob:-2.6,aL:1.9,bL:.4,aR:2,bR:.4,ab:.5,f:[[-2.2,0],[-2.8,.3]],hp:.4,fall:-1.05},
 {lean:0,bob:-.4,aL:2.9,bL:.3,aR:2.7,bR:.4,ab:.6,f:[[.2,0],[-.6,.2]],hp:-.3,fall:-1.52,flat:1}];
/* coming to on the sand: lying on the back, up on the elbows, sitting (a groggy pause), rocking forward into a crouch,
   standing. The torso turns about the hips, so sitting up reads as a sit-up, not a plank lifting off the ground */
const RISE=[
 {lean:-1.42,bob:-8.1,aL:2.9,bL:.15,aR:2.75,bR:.3,ab:.35,f:[[9.4,0],[8.9,0]],hp:-.35},
 {lean:-.75,bob:-8.1,aL:.25,bL:.45,aR:.3,bR:.4,ab:.35,f:[[8.6,0],[8.2,0]],hp:.1},
 {lean:.1,bob:-8.1,aL:-.18,bL:.12,aR:-.15,bR:.12,ab:.5,f:[[4.6,0],[4.2,0]],hp:.55},
 {lean:.72,bob:-5.4,aL:-.32,bL:.35,aR:-.28,bR:.35,ab:.3,f:[[.8,0],[-.6,0]],hp:.25},
 {lean:.2,bob:-1.6,aL:.02,bL:.3,aR:.04,bR:.3,ab:.14,f:[[1.2,0],[-1,0]],hp:.05}];
/* tool families: each bone tool works and poses like the stone or wooden one it upgrades */
const FAM={baxe:'axe',bpick:'pick',bspear:'spear',bbow:'bow',iaxe:'axe',ipick:'pick',ispear:'spear'},fam=id=>FAM[id]||id;
function humanM(an,f,nf,wk0,dec,arm=0,coat=0,helm=0,shoes=0){const wk=fam(wk0);const q=f/nf,base=PR.length,g=HG[an];
 let ty=0,grip=0,feet=[{x:.8,y:0,p:0},{x:-.8,y:0,p:0}],bob=0,lean=0,aL=.12,aR=.12,bL=.3,bR=.3,abL=.08,abR=.08,fall=0,br=0,thr=null,tw=0,ptw=0,hz=0,hp=0,hy=0,fz=1.6,flat=0,kneel=0,hup=0;
 if(g){const foot=ph=>{ph=((ph%1)+1)%1;if(ph<g.sf){const s=ph/g.sf;return{x:g.st*(.5-s),y:0,p:s<.18?.32*(1-s/.18):s>.7?-.55*(s-.7)/.3:0}}
   const s=(ph-g.sf)/(1-g.sf);return{x:-g.st/2+g.st*sm(s)-g.kick*Math.sin(PI*s)*(1-s),y:g.lift*Math.sin(PI*s),p:-.55*(1-s)+.3*s}};
  feet=[foot(q),foot(q+.5)];fz=g.fz;bob=-g.bob*Math.cos(4*PI*(q-g.mid))-g.crouch;lean=g.lean+.03*Math.cos(4*PI*(q-g.mid));
  const c=Math.cos(TAU*q);ptw=(feet[1].x-feet[0].x)*g.twK;tw=-ptw*1.3;hz=-g.sway*Math.sin(TAU*q+.5);hp=.15*Math.cos(4*PI*(q-g.mid));
  aL=-g.arm*c;aR=g.arm*c;bL=g.elb+g.elbF*Math.max(0,aL)/g.arm;bR=g.elb+g.elbF*Math.max(0,aR)/g.arm;abL=abR=.1}
 else if(an==='idle'){br=Math.sin(q*TAU);const w=Math.sin(q*TAU-1.1);feet=[{x:1.1,y:0,p:0},{x:-.7,y:0,p:-.05}];fz=1.85;
  hz=.55*w;bob=-.25-.12*Math.abs(w);aL=.1+br*.05;aR=.1-br*.03;bL=.3+br*.06;bR=.32;abL=abR=.12+br*.04;hy=.22*Math.sin(q*TAU-2);hp=.12*br;ptw=.06*w;tw=-.04*w}
 else if(an==='act'){const K=ATK[wk]||(['club','knife','bclub','bknife','iclub','iknife','mallet','sickle','torch','ttorch'].includes(wk)?ATK.one:['hoe','shovel'].includes(wk)?ATK.two:ATK.fist),v=k=>K[k][f];
  feet=[{x:v('fx'),y:0,p:0},{x:v('bx'),y:0,p:-.25}];lean=v('lean');bob=-v('cr');tw=v('tw');ptw=-tw*.45;aR=v('aR');bR=v('bR');aL=v('aL');bL=v('bL');hp=v('hp');abL=K.abL?v('abL'):.18;abR=K.abR?v('abR'):wk==='pick'?.05:.1;ty=K.ty?v('ty'):0;grip=K.grip||0;
  if(wk==='spear')thr=1}
 else if(an==='actd'){const K=ATK.spearD,v=k=>K[k][f];/* the downward spear thrust (spear sets only, frames after PF) */
  feet=[{x:v('fx'),y:0,p:0},{x:v('bx'),y:0,p:-.25}];lean=v('lean');bob=-v('cr');tw=v('tw');ptw=-tw*.45;aR=v('aR');bR=v('bR');aL=v('aL');bL=v('bL');hp=v('hp');abL=v('abL');abR=.1;thr=2}
 /* pick-up: a hip hinge, not a squat. Step in, bend the front knee a little (back heel lifts), fold forward from the hips,
    reach straight down with the right hand while the left rests on the front knee, then rise with the item at the hip */
 /* climbing a vine, facing the rock: hand over hand, one arm reaching high while the other pulls in at the chest, the
    opposite foot stepping up as that hand reaches; head tipped back to look up the vine */
 else if(an==='climb'){const u=.5-.5*Math.cos(TAU*q),w=1-u,sw=Math.sin(TAU*q),pull=Math.abs(Math.cos(TAU*q));lean=.15;bob=-.3-.9*(1-pull);fz=1.4;hp=-.35;
  /* the reaching arm goes high and out to the side; the other pulls down to the waist with the elbow bent out */
  aR=1.0+2.05*u-lean;bR=.15+1.5*w;abR=.12+.42*u;aL=1.0+2.05*w-lean;bL=.15+1.5*u;abL=.12+.42*w;
  /* the knee under the reaching arm's opposite side comes up high, the other leg hangs straight */
  feet=[{x:.4+2.2*w,y:5.6*w,p:.45*w},{x:.4+2.2*u,y:5.6*u,p:.45*u}];
  /* the body swings side to side as the weight moves from hand to hand */
  hz=1.1*sw;tw=.2*sw;ptw=-.12*sw}
 else if(an==='grab'){const k=[0,.6,1,.95,.5,.15][f],c=[0,0,0,.25,.7,.9][f];
  feet=[{x:.9+1.6*k,y:0,p:0},{x:-.9-.7*k,y:0,p:-.4*k}];lean=1.05*k;bob=-3*k;hp=.4*k;tw=.12*k;
  const rA=.2-lean,rB=.1;aR=rA+(.45-rA)*c;bR=rB+(1.35-rB)*c;aL=.1-.25*k;bL=.3+.45*k;abL=.22;abR=.08}
 /* skinning: down on one knee over the carcass, the left hand holding the hide back while the right saws with a flint */
else if(an==='skin'){const w=Math.sin(q*TAU);feet=[{x:2.4,y:0,p:0},{x:-1.4,y:0,p:-.45}];lean=.95+.05*w;bob=-3.1;hp=.4;tw=.1+.07*w;
     aR=-.62+.32*w;bR=.55-.3*w;aL=-.55;bL=.45;abL=.24;abR=.1}
 /* eating: the right hand brings the food up to the mouth as the head dips to meet it, a bite, then the hand drops to the
    chest while the jaw works; the other arm just hangs at the side. EATH: where the right hand is in each frame (by look),
    so the food can be drawn in it */
 else if(an==='eat'){const L=q<.3?sm(q/.3):q<.5?1:q<.75?1-.6*sm((q-.5)/.25):.4,ch=q>.45?Math.sin(q*TAU*5)*.07:0;
  feet=[{x:1,y:0,p:0},{x:-.8,y:0,p:-.05}];fz=1.8;bob=-.25;lean=.06+.05*L;aR=.2+1.2*L;bR=.8+1.4*L;abR=.2;aL=.1;bL=.3;abL=.12;/* only the eating hand moves: the other hangs relaxed at the side */hp=.08+.32*L+ch;tw=-.08*L}
 else if(an==='hurt'){const k=f?.5:1;feet=[{x:.6,y:0,p:0},{x:-1.8,y:0,p:-.3}];lean=-.3*k;bob=-.6*k;aL=.95*k+.1;bL=1.3*k+.3;aR=.85*k+.1;bR=1.4*k+.3;abL=abR=.35*k+.08;hp=-.9*k;tw=.18*k}
 else if(an==='row'){const c=Math.sin(q*TAU);feet=[{x:1.3,y:0,p:0},{x:-1.6,y:0,p:-.25}];bob=-1.6;lean=.16+.14*c;aR=.85+.75*c;bR=.75-.3*c;aL=.7+.75*c;bL=.85-.3*c;tw=.18*c;hp=.2*c;thr={row:q}}
 /* swimming (breaststroke), body laid out almost flat with the head held up out of the water: glide with the arms
    out in front, sweep them wide, tuck the hands in under the chin while the legs draw up, then shoot the arms forward
    as the legs kick back together. Arm keys give the arm's absolute angle from hanging (PI/2 = straight ahead) */
 else if(an==='swim'){lean=1.08;const key=(K,q)=>{for(let i=0;i<K.length-1;i++){const a=K[i],b=K[i+1];if(q<=b[0]){const u=sm((q-a[0])/(b[0]-a[0]));return a.map((v,j)=>v+(b[j]-v)*u)}}return K[K.length-1]};
  const A=key([[0,1.5,.05,.18],[.28,1.45,.1,.95],[.5,1.15,.7,1.15],[.68,.75,1.9,.45],[.84,1.25,.8,.2],[1,1.5,.05,.18]],q);
  aL=aR=A[1]-lean;bL=bR=A[2];abL=abR=A[3];
  /* legs: trailing straight behind, drawn up with knees out, then whipped back together */
  const L=key([[0,-9.6,8.4,1.4],[.4,-9.4,8.2,1.5],[.66,-5.4,6.2,3.4],[.8,-7.6,7.4,3.9],[.92,-9.8,8.6,1.6],[1,-9.6,8.4,1.4]],q);
  feet=[{x:L[1],y:L[2],p:-1.35},{x:L[1],y:L[2],p:-1.35}];fz=L[3];
  bob=.35*Math.sin(TAU*(q-.1));hp=-.6;hup=2.6;hy=0}
 /* riding: astride, knees bent round its sides, both hands on the reins (below); leaning into it at a run */
 else if(an==='ride'){const run=f>=4,w=Math.sin((f%4)/4*TAU);feet=[{x:run?-.6:.9,y:2.6,p:.1},{x:run?-.6:.9,y:2.6,p:.1}];fz=6.8;lean=run?.46+.05*w:.1+.025*w;bob=run?.3*w:.1*w;
  aL=aR=run?-.12-.06*w:.34;bL=bR=run?1.02:.8;abL=abR=-.2;hp=run?-.34:0;hy=run?0:.12*w}
 /* shaking a palm: feet planted apart, both hands on the trunk at chest height, rocking it back and forth */
 else if(an==='shake'){const w=Math.sin(q*TAU);feet=[{x:1.7,y:0,p:0},{x:-1.5,y:0,p:-.25}];lean=.2+.14*w;bob=-.5-.25*Math.cos(q*TAU*2);
  aL=aR=1.3+.12*w;bL=bR=.5-.3*w;abL=abR=.14;tw=.06*w;hp=-.15}
 else if(an==='rise'){const D=RISE[Math.min(f,RISE.length-1)];feet=D.f.map(([x,y])=>({x,y,p:0}));lean=D.lean;bob=D.bob;aL=D.aL;bL=D.bL;aR=D.aR;bR=D.bR;abL=abR=D.ab;hp=D.hp}
 else{const D=DIE[Math.min(f,DIE.length-1)];feet=D.f.map(([x,y])=>({x,y,p:D.kneel?.9:0}));lean=D.lean;bob=D.bob;aL=D.aL;bL=D.bL;aR=D.aR;bR=D.bR;abL=abR=D.ab;hp=D.hp;fall=D.fall;flat=D.flat;kneel=D.kneel}
 if(wk==='spear'&&(g||an==='idle')){aR=.3+(g?-aL*.3:.02*br);bR=1.15}
 /* a torch is held out in front, steady, lighting the way: it doesn't swing with the stride (the left arm still does) */
 if((wk==='torch'||wk==='ttorch')&&(g||an==='idle')){aR=g?.78:.62+.02*br;bR=g?.72:.82;abR=.14}
 const y0=bob,hip=10.5+y0,up=p=>{const c=Math.cos(lean),s=Math.sin(lean),dx=p[0],dy=p[1]-hip;return[dx*c+dy*s,hip-dx*s+dy*c,p[2]+hz*.6]},LR=Rz(-lean);
 for(const s of[-1,1]){const i=s<0?0:1,F=feet[i],H=[Math.sin(ptw)*1.75*s,10.4+y0,1.75*s*Math.cos(ptw)+hz],hl=F.p<0&&F.y===0?-F.p*1.9:0,
  kn=kneel||F.kn,A=kn?[F.x,F.y+1.2,fz*s*1.1]:[F.x,F.y+1.7+hl,fz*s],K=ik2(H,A,5.2,5,1),pid=s<0?5:6,BR=Rz(kn?1.3:F.p);
  /* bare legs and feet */
  seg(H,K,1.5,'skin',pid);seg(K,A,1.22,'skin',pid);if(shoes){
   const hide=shoes===1,boot=v=>add(A,mv(BR,v));
   E(boot([.85,-.86,0]),[2, .87,1.24],BR,hide?'hideD':'armL',pid);
   E(boot([.8,-1.42,0]),[2.02,.33,1.25],BR,'belt',pid);
   E(A,[1.46,hide?1.8:.86,1.36],BR,hide?'hideD':'armL',pid);
   E(boot([0,hide?1.45:.35,0]),hide?[1.86,1.03,1.75]:[1.58,.24,1.52],BR,hide?'furL':'cord',pid);
   for(const x of[1.1,1.65])seg(boot([x,-.22,-.8]),boot([x,-.22,.8]),.14,'cord',pid)
  }else E(add(A,mv(BR,[.8,-.95,0])),[1.85,.75,1.1],BR,'skin',pid);
  /* armour: leather wraps round the shins; bone armour adds a knee cap */
  if(arm){seg(add(K,scl(sub(A,K),.22)),add(K,scl(sub(A,K),.78)),1.42,'armL',pid);if(arm>1)ball(add(K,[.75,0,0]),1.25,arm>2?'ihmr':'skullB',pid)}}
 const W8=(HLOOK||LOOK)==='woman',TR=m3(LR,Ry(-tw));
 if(W8){
 /* A folded hide wrap. The belt follows the hips, the sash follows the shoulders. */
  const hipR=m3(LR,Ry(-ptw)),wide=2.85,
  chest=v=>add(up([.1,15.6+y0+br*.06,0]),mv(TR,v)),
  waist=v=>add([0,11.9+y0,hz],mv(hipR,v));
 E(waist([0,-1,0]),[2.45,3.25,3.15],hipR,'buck',1);
 E(waist([1.25,-1.5,.6]),[1.35,3.5,2.3],m3(hipR,Rx(-.38)),'buck',1);
 E(chest([0,0,0]),[2.3,4.15+br*.1,wide],TR,'buck',1);
 E(waist([0,.32,0]),[2.7,.92,3.25],hipR,'belt',1);
 if(!arm&&!coat){
  E(waist([1.65,0,-2.5]),[1.05,1.25,1.12],hipR,'hideD',2);
  for(const side of [-1,1]){
   const x=side*2.15;
   chain([[x*.5,3.8,wide*.73],[x,1.5,1],[x,-.8,-.75],[x*.63,-3,-2.2]].map(chest),[1,.88,.75,.58],'ochre',1)}
  E(chest([0,3.3,wide*.77]),[2.6,1.46,2.35],m3(TR,Rx(-.33)),'furL',1)}}
 else{
  E([0,11.3+y0,hz],[2.5,2.5,3.1],m3(LR,Ry(-ptw)),'fur',1,pc=>[null,(hsh3(pc[0]*1.6|0,pc[1]*1.6|0,pc[2]*1.6|0)-.5)*.25]);
 const bl=up([0,12.6+y0,0])[1];
  E(up([.1,15.4+y0+br*.06,0]),[2.6+br*.06,3.9+br*.1,3.55],TR,'furV',1,pc=>pc[1]<bl?['belt',0]:[null,(hsh3(pc[0]*1.8|0,pc[1]*1.8|0,pc[2]*1.8|0)-.5)*.3]);
  if(!arm)seg(up([2.55,18.4+y0,2.4]),up([2.6,13.2+y0,-2.3]),.5,'ochre',1)}
 /* armour: a stitched leather jerkin over the chest,
    laced up the front; bone armour adds bone slats across the chest and a bone plate on each shoulder */
 if(arm){const cw=W8?2.55:2.9,cz=W8?2.95:3.8;
  E(up([.15,15.9+y0+br*.06,0]),[cw,3.25+br*.1,cz],TR,'armL',1,pc=>[null,(Math.abs(((pc[1]*1.15)%1+1)%1-.5)<.08?-.25:0)+(hsh3(pc[0]*2|0,pc[1]*2|0,pc[2]*2|0)-.5)*.12]);
  for(let i=0;i<4;i++)E(up([cw+.05,14.2+i*1.15+y0,0]),[.22,.2,.5],TR,'cord',1);
  /* bone armour: a rib cage worn over the jerkin, a breastbone down the middle of the chest, ending where the ribs end, and three pairs of ribs curving round
     each side to the back, sloping down toward the front like real ribs */
  /* iron armour: overlapping bands of hammered meteorite iron round the chest over the jerkin, each band's lower edge
     dark, a plain plate down the middle of the chest with a row of rivets, and the top band riding up as a collar */
  if(arm>2){const c0=up([.15,15.9+y0+br*.06,0]),at=v=>add(c0,mv(TR,v)),iT=[TR[0],TR[3],TR[6],TR[1],TR[4],TR[7],TR[2],TR[5],TR[8]],
    band=pc=>{const l=mv(iT,sub(pc,c0)),n=(hsh3(pc[0]*2|0,pc[1]*2|0,pc[2]*2|0)-.5)*.14,rs=null;
     if(Math.abs(l[2])<.75&&l[0]>0)return[rs,n+.08];/* the middle plate */
     const f=((l[1]+3.2)/1.45%1+1)%1;return f<.22?['miron',0]:[rs,n+(f>.7?.1:0)]};/* dark lower edge of each band, lit top */
   E(add(c0,mv(TR,[.2,.15,0])),[cw+.3,3.15+br*.1,cz+.28],TR,'ihmr',1,band);
   for(const y of[2,.6,-.8,-2.2])ball(at([cw+.5,y,0]),.27,'miron',1)}
  /* bone armour, in the skull helmet's aged bone (skullB): one ribcage wrapped round the chest over the jerkin, solid
     bone with the gaps between the ribs cut dark, a breastbone down the front and a collar of bone across the top. One
     piece, so at this size it reads as a ribcage and not as loose pale bits */
  else if(arm>1){const c0=up([.15,15.9+y0+br*.06,0]),iT=[TR[0],TR[3],TR[6],TR[1],TR[4],TR[7],TR[2],TR[5],TR[8]],
    rib=pc=>{const l=mv(iT,sub(pc,c0)),y=l[1],n=(hsh3(pc[0]*1.3|0,pc[1]*1.3|0,pc[2]*1.3|0)-.5)*.28;
     if(y>2.05||(Math.abs(l[2])<.55&&l[0]>0))return[null,n];/* the collar and the breastbone */
     const f=((y+3.1)/1.7%1+1)%1;return f<.5?['belt',.05]:[null,n-(f<.62?.14:0)]};/* dark gaps between the ribs */
   E(add(c0,mv(TR,[.2,.05,0])),[cw+.28,3.05+br*.1,cz+.25],TR,'skullB',1,rib)}}
 if(!coat)E(up([-2.8*Math.cos(tw),15.6+y0,2.8*Math.sin(tw)]),[1.55,2.7,2.3],TR,'hideD',2);/* the coat's cape covers the back bundle */
 /* the man's pale fur collar sits high and wide on the shoulders, so it shows past the head from above */
 if(!W8)E(up([-.4,19.7+y0,0]),[2.9,1.35,4.8],TR,'furL',1,pc=>[null,(hsh3(pc[0]*1.8|0,pc[1]*1.8|0,pc[2]*1.8|0)-.5)*.35]);
 /* Keep the helmet pivot and face landmarks common to all poses. */
 const HR=4,hc=add(up([.5-lean*2.2,22.5+y0+br*.15,0]),[hp,-Math.abs(hp)*.25+hup,0]),HY=Ry(-hy),at=v=>add(hc,mv(HY,v));
 const hpat=pc=>[null,(hsh3(pc[0]*1.3|0,pc[1]*1.3|0,pc[2]*1.3|0)-.5)*.3];
 if(W8){
  const hk=helm?.8:1;
 E(hc,[3.85,4,3.72],HY,'skin',3);
 E(at([3.6,-.52,0]),[.79,.78,.65],HY,'skin',3);
 for(const s of[-1,1]){
  E(at([3.51,.21,1.58*s]),[.58,.93,.69],HY,'eye',3);
  E(at([3.04,1.49,1.58*s]),[.45,.25,.9],m3(HY,Rx(-s*.15)),'hair',3);
  E(at([-.4,-.64,3.55*s]),[.77,1.02,.56],HY,'skin',3)}
 E(at([-1.24,1.16,0]),[3.76*hk,3.64*hk,4.26*hk],HY,'hair',3);
 if(!helm){
  /* Large swept locks keep a stepped outline from above. */
  for(const s of[-1,1]){
   seg(at([1.7,2.42,2.25*s]),at([-3.85,1.55,3.02*s]),1.28,'hair',3);
   seg(at([.96,1.82,3.21*s]),at([.56,-.88,3.45*s]),.79,'hair',3)}
  seg(at([3.1,2.54,-1.53]),at([-2.95,3.95,.48]),1.43,'hair',3);
   ball(at([-4.55,3.18,0]),1.65,'ochre',3);
   seg(at([-5.95,3.68,0]),at([-8.3,1.35,0]),1.94,'hair',3);
   seg(at([-8.3,1.35,0]),at([-8.85,-3.05,.45]),1.44,'hair',3)}}
 else{
  const hk=helm?.82:1;
  ball(hc,HR,'skin',3);
 ball(at([HR*.96,-.45,0]),.72,'skin',3);
 for(const s of[-1,1]){E(at([HR*.83,.3,1.5*s]),[.75,1,.62],HY,'eye',3);E(at([HR*.8,1.55,1.55*s]),[.6,W8?.32:.45,W8?.95:1.15],HY,'hair',3)}
  /* a shaggy mane that sticks out in tufts, and a full beard */
  E(at([-1.35,1.05,0]),[3.9*hk,3.9*hk,4.5*hk],HY,'hair',3,hpat);
  if(!helm)for(const[x,y,z]of[[-1.2,3.7,1.6],[-2.9,2.8,-1.9],[.6,4,-1],[-3.6,.4,2.6],[-3.2,-.6,-2.9]])ball(at([x,y,z]),1.15,'hair',3,hpat);
  E(at([2.35,-2.35,0]),[1.85,2.1,2.85],HY,'hair',3,hpat);
  /* sideburns: a band of hair down each cheek from the hair above the ear to the side of the beard, its points
     on the skull's surface (radius HR) so it stands out from the face */
  for(const s of[-1,1])chain([[-.4,1.2],[.6,-.7],[1.5,-2.15]].map(([x,y])=>at([x,y,s*Math.sqrt(HR*HR-x*x-y*y)])),[.85,.85,.8],'hair',3)}
 /* fur coat: a shaggy pale fur cape hanging from the shoulders to the knees, a thick fur mantle round the
    shoulders and neck, and fur sleeves (below) */
 if(coat){const cp=pc=>[null,(hsh3(pc[0]*1.5|0,pc[1]*1.5|0,pc[2]*1.5|0)-.5)*.38];
  E(up([-2.5,13.6+y0,0]),[1.45,6.4,W8?3.6:4.4],TR,'furL',2,cp);E(up([-.5,19+y0,0]),[3.3,1.9,W8?4.3:5.2],TR,'furL',1,cp)}
 /* bone armour's skull helmet: the dome of a big skull over the head, its snout jutting out over the brow with
    a row of teeth along the edge, two dark eye sockets on top and a short horn at the back */
 /* iron helmet (user's icon, dg199): a round dome of hammered meteorite iron down over the hair to the brow, lit from
    above, with a dark rim band round its edge */
 if(helm===3){
  E(at([-.55,2.5,0]),[4.5,3.15,4.65],HY,'hideD',3,hpat);
  E(at([-.4,1.5,0]),[4.7,.85,4.95],HY,'furL',3,hpat);
  for(const side of[-1,1])E(at([-.6,.2,side*4.2]),[1.7,2.1,.66],HY,'hideD',3);
  for(let i=-2;i<=2;i++)ball(at([i*1.35-.55,5.62-i*i*.15,0]),.25,'cord',3)}
 else if(helm===2){const ip=pc=>[null,(hsh3(pc[0]*2|0,pc[1]*2|0,pc[2]*2|0)-.5)*.12];
  E(at([-.6,2.35,0]),[4.35,3.25,4.65],HY,'ihmr',3,ip);/* the dome */
  E(at([-.5,1.45,0]),[4.6,.62,4.9],HY,'miron',3)}/* the rim band */
 /* the skull helmet: a big predator's skull worn as a hood. The cranium caps the head; the upper jaw juts out over the
    brow, a dark mouth line under it with a row of teeth hanging down over the forehead; big dark eye sockets on the
    sides with a bony brow over each, the window-hole in front of each eye that dinosaur skulls have, nostrils at the tip,
    a ridge down the middle, and the lower jaw bones running down each cheek beside the beard, teeth up. Aged bone
    (skullB), shaded and mottled, so the dark holes read against it */
 else if(helm){const bp=pc=>[null,(hsh3(pc[0]*1.3|0,pc[1]*1.3|0,pc[2]*1.3|0)-.5)*.32],K='skullB';
  E(at([-.7,2.35,0]),[4.4,3.05,4.7],HY,K,3,bp);/* cranium */
  E(at([-2.75,1,0]),[2.45,2.8,4.35],HY,K,3,bp);/* the back of the skull, down over the back of the head */
  E(at([3.2,2.75,0]),[3.1,1.5,2.5],HY,K,3,bp);E(at([5.7,2.35,0]),[1.6,1.1,1.65],HY,K,3,bp);/* the snout and its tip */
  E(at([4.3,1.35,0]),[2.55,.5,2.3],HY,'eye',3);/* the dark line of the mouth under the snout */
  seg(at([6.6,2.9,0]),at([-1,5.45,0]),.55,K,3);seg(at([-1,5.45,0]),at([-4.3,2.4,0]),.55,K,3);/* the ridge, over the top and down the back */
  for(const s of[-1,1]){
   E(at([2.2,3.55,3.25*s]),[1.15,1.25,.7],m3(HY,Ry(.75*s)),'eye',3);/* eye sockets above the root of the snout, turned forward like a T-rex's */seg(at([3.4,4.7,2.15*s]),at([1.2,4.95,3.15*s]),.5,K,3);/* brow over each */
   E(at([4.25,2.65,2.35*s]),[.8,.5,.35],HY,'eye',3);/* the window in front of the eye */
   E(at([6.95,2.6,.65*s]),[.38,.38,.3],HY,'eye',3);/* nostrils */
   for(let i=0;i<4;i++){const x=6.2-i*1.05;E(at([x,.7,(1.55+i*.2)*s]),[.3,.7,.3],HY,'bone',3)}/* upper teeth hanging down */
   seg(at([-.9,1.1,4*s]),at([2.3,-2.7,3.05*s]),.5,K,3);ball(at([2.4,-2.85,2.95*s]),.55,K,3);/* the lower jaw bone down the cheek */
   for(let i=0;i<2;i++)E(at([1.5+i*.75,-1.6-i*.9,3.5*s]),[.2,.42,.2],HY,'bone',3)}/* its teeth */}
 const rowing=thr&&thr.row!=null,SHs=[],RHD=[];let GT=null;
 /* two-handed tools (grip): the right arm first, then the left hand reaches the handle that far further down it (dg222) */
 for(const s of(grip?[1,-1]:[-1,1])){let i=s<0?0:1,a=s>0?aR:aL,b=s>0?bR:bL,ab=s>0?abR:abL,sw=W8?2.9:3.7,sh=up([.2+Math.sin(tw)*sw*s,18.3+y0+br*.12,sw*s*Math.cos(tw)]),ca=Math.cos(ab),sa=Math.sin(ab),
  el=add(sh,[Math.sin(a+lean)*4.1*ca,-Math.cos(a+lean)*4.1*ca,(.25+4.1*sa)*s]),ha=a+b+lean,hd=add(el,[Math.sin(ha)*3.8*ca,-Math.cos(ha)*3.8*ca,(-.2*(b>1?1:0)+3.8*sa*.6)*s]),pid=s<0?7:8;
  if(rowing){SHs.push(sh);continue}
  if(s<0&&GT)[el,hd]=reach2(sh,GT,-.5);
  seg(sh,el,W8?1.1:1.25,'skin',pid);seg(el,hd,W8?.88:1.05,'skin',pid);ball(hd,1.25,'skin',pid);RHD[i]=hd;
  if(W8&&!arm&&!coat)seg(add(el,scl(sub(hd,el),.53)),add(el,scl(sub(hd,el),.76)),1.08,'belt',pid);
  /* armour: a pad over each shoulder (bone plates for bone armour) and a leather bracer on each forearm */
  /* the coat goes over the armour: its fur mantle and sleeves hide the shoulder pads */
  if(arm&&!coat){E(add(sh,[0,.55,.25*s]),arm>1?[2.1,1.05,1.75]:[1.85,.95,1.6],m3(TR,Rx(-.35*s)),arm>2?'ihmr':arm>1?'skullB':'armL',pid);
   /* bone armour: a ridge along each shoulder plate, so it reads as a big shoulder blade */
   if(arm===2)seg(add(sh,mv(TR,[-1.3,1.25,.55*s])),add(sh,mv(TR,[1.4,1.2,.75*s])),.42,'skullB',pid);
   /* iron armour: a second plate overlapping below the shoulder plate, and a dark rim */
   if(arm>2){E(add(sh,[0,-.65,.75*s]),[1.95,.85,1.35],m3(TR,Rx(-.6*s)),'ihmr',pid);E(add(sh,[0,.15,.55*s]),[2.2,.4,1.85],m3(TR,Rx(-.35*s)),'miron',pid)}}
  if(arm){
   seg(add(el,scl(sub(hd,el),.3)),add(el,scl(sub(hd,el),.82)),W8?1.08:1.25,'armL',pid)}
  if(coat)seg(sh,add(sh,scl(sub(el,sh),.85)),W8?1.4:1.6,'furL',pid);
  if(s>0){const b0=PR.length;tool(wk0,hd,ha,thr);if(ty){const M=Ry(ty);for(let i=b0;i<PR.length;i++){const p=PR[i];p.c=add(hd,mv(M,sub(p.c,hd)));p.R=m3(M,p.R)}}/* ty: the tool turned about the hand (the axe's side swing, dg221) */if(grip){const d0=scl([Math.sin(ha),-Math.cos(ha),0],grip);GT=add(hd,ty?mv(Ry(ty),d0):d0)}if(an==='eat'){const T=EATH[W8?1:0];T[f]=[hd[0],hd[1],hd[2],ha]}}}
 /* the reins you hold: from both hands forward and down to the band round its shoulders (reinBand), which is in much the
    same place in front of you on every mount (09 MOUNT up, fwd), and a loop hanging between your hands */
 if(an==='ride'){const G=[RHD[0],RHD[1]].map(h=>add(h,[.5,-.2,0]));for(const i of[0,1])chain([G[i],add(lrp(G[i],[REIN[0],REIN[1],REIN[2]*(i?1:-1)],.5),[0,-.5,0]),[REIN[0],REIN[1],REIN[2]*(i?1:-1)]],[.6,.6,.6],'leather',9);
  chain([G[0],add(lrp(G[0],G[1],.5),[-.6,-2.2,0]),G[1]],[.55,.55,.55],'leather',9)}
 if(rowing)rowArms(SHs[1],SHs[0],thr.row);
 if(an==='row'){for(let i=base;i<PR.length;i++)PR[i].c[2]+=ROWZ;for(const d of dec)d.p[2]+=ROWZ}
 if(fall)xform(base,dec,Rz(fall),1.4,1.4);
 /* keep the body on the ground: nothing sinks below it, and a body lying flat rests on it */
 if(fall||kneel||feet.some(F=>F.kn)){let mn=1e9;for(let i=base;i<PR.length;i++){const p=PR[i],R=p.R,r=p.r;mn=Math.min(mn,p.c[1]-Math.hypot(R[3]*r[0],R[4]*r[1],R[5]*r[2]))}
  const dy=flat?-mn+.3:Math.max(0,-mn);if(dy){for(let i=base;i<PR.length;i++)PR[i].c[1]+=dy;for(const d of dec)d.p[1]+=dy}}}
const ROWZ=4,EATH=[[],[]];
/* paddling with both hands: the left hand holds the top of the shaft in front of the chest, the shaft runs across the
   body to the blade, which follows a loop just outside the raft's right edge (raft half-width 14.45, the rower sits 4
   up and ROWZ to the right): in the water sweeping back, lifted clear going forward. The right hand holds the shaft
   lower down, wherever the right shoulder reaches it best. Both arms bend at the elbow to reach (4.1 + 3.8 long) */
function reach2(sh,T,out){const l1=4.1,l2=3.8,v=sub(T,sh),D=Math.min(len(v),l1+l2-.05),u=nrm(v),hd=add(sh,scl(u,D)),a=(l1*l1-l2*l2+D*D)/(2*D),h=Math.sqrt(Math.max(0,l1*l1-a*a));
 let pole=[.15,-1,out];pole=sub(pole,scl(u,dot3(pole,u)));pole=nrm(pole);return[add(add(sh,scl(u,a)),scl(pole,h)),hd]}
function rowArms(shR,shL,q){const p=q*TAU,PL=27;
 const B=[3+9*Math.sin(p),-4.5+10*Math.max(0,Math.cos(p)),18.5-ROWZ];
 const G=[5.4+2.2*Math.sin(p),shL[1]+1.2+1.4*Math.max(0,Math.cos(p))-.6*Math.max(0,-Math.cos(p)),.6];
 const u=nrm(sub(B,G)),bc=add(G,scl(u,PL));
 let t=6,bv=1e9;for(let k=4;k<=16;k+=.5){const v=Math.abs(len(sub(add(G,scl(u,k)),shR))-6.2);if(v<bv){bv=v;t=k}}
 const Rh=add(G,scl(u,t));
 for(const[sh,T,out,pid]of[[shL,G,-1,7],[shR,Rh,1,8]]){const[el,hd]=reach2(sh,T,out);seg(sh,el,1.12,'skin',pid);seg(el,hd,.95,'skin',pid);ball(hd,1.05,'skin',pid)}
 seg(sub(G,scl(u,1.6)),sub(bc,scl(u,1.6)),.45,'wood',9);E(bc,[2.6,.45,1.5],fr3(u,[0,0,1]),'wood',9,null,1)}
function tool(wk,hd,ang,thr){if(wk==='fist')return;const dir=[Math.sin(ang),-Math.cos(ang),0];
 /* bone and iron tools: drawn as their stone/wooden one with the head, point or limb tips in bone or meteorite iron */
 if(FAM[wk]){const b0=PR.length,mt=wk[0]==='i'?'ihmr':'bone';tool(FAM[wk],hd,ang,thr);for(let i=b0;i<PR.length;i++)if(PR[i].m==='blade'||PR[i].m==='stone'||PR[i].m==='flint')PR[i].m=mt;
  if(wk==='bbow'){const up=nrm([.12,1,0]);for(const s of[-1,1])E(add(hd,scl(up,s*6.6)),[.6,1.6,.6],ID,'bone',9)}return}
 /* stone mallet: a heavy round stone lashed across a short handle */
 if(wk==='mallet'){const e=add(hd,scl(dir,5.6)),perp=[-dir[1],dir[0],0];seg(sub(hd,scl(dir,1.2)),e,.5,'wood',9);E(e,[1.9,1.5,1.5],cols(perp,dir,[0,0,1]),'stone',9);seg(sub(e,scl(dir,1)),add(e,scl(dir,.2)),.62,'cord',9);return}
 /* hoe: a flat stone blade bound at right angles to a long handle */
 if(wk==='hoe'){const e=add(hd,scl(dir,8.5)),perp=[-dir[1],dir[0],0];seg(sub(hd,scl(dir,2)),e,.45,'wood',9);E(add(e,[0,0,-1.6]),[1.6,.35,1.9],cols(dir,perp,[0,0,1]),'flint',9);E(e,[.7,.7,.7],ID,'cord',9);return}
 /* shovel: a wooden spade carved from one log, a broad flat blade on a long handle */
 if(wk==='shovel'){const e=add(hd,scl(dir,7.5));seg(sub(hd,scl(dir,2)),e,.45,'wood',9);E(add(e,scl(dir,2)),[2.4,1.7,.4],cols(dir,[-dir[1],dir[0],0],[0,0,1]),'woodE',9);return}
 /* stone sickle: a short grip and a curved flint blade */
 if(wk==='sickle'){const perp=[-dir[1],dir[0],0];seg(sub(hd,scl(dir,1.4)),add(hd,scl(dir,1.4)),.5,'wood',9);
  chain([add(hd,scl(dir,1.6)),add(add(hd,scl(dir,3.6)),scl(perp,1.2)),add(add(hd,scl(dir,4.6)),scl(perp,3.2)),add(add(hd,scl(dir,3.8)),scl(perp,4.8))],[.45,.5,.42,.2],'flint',9);return}
 /* tar torch: the same stake, its head a fat black glob of tar and a bigger flame */
 if(wk==='ttorch'){const sd=nrm([.25,1,0]);seg(sub(hd,scl(sd,2.2)),add(hd,scl(sd,6.4)),.55,'wood',9);E(add(hd,scl(sd,7.1)),[1.45,1.75,1.45],ID,'tar',9);E(add(hd,scl(sd,9.7)),[1.3,2.4,1.3],ID,'flame',9,null,1);return}
 if(wk==='torch'){const sd=nrm([.25,1,0]);seg(sub(hd,scl(sd,2.2)),add(hd,scl(sd,6.4)),.55,'wood',9);E(add(hd,scl(sd,7.2)),[1.05,1.35,1.05],ID,'fiber',9);E(add(hd,scl(sd,9.2)),[1,1.9,1],ID,'flame',9,null,1);return}
 if(wk==='bow'){const up=nrm([.12,1,0]),fw=[1,0,0],P0=sub(hd,scl(up,7)),P1=add(hd,scl(up,7));
  chain([P0,add(sub(hd,scl(up,3.8)),scl(fw,1.6)),add(hd,scl(fw,2.3)),add(add(hd,scl(up,3.8)),scl(fw,1.6)),P1],[.3,.45,.55,.45,.3],'wood',9);seg(sub(P0,scl(fw,.2)),sub(P1,scl(fw,.2)),.12,'cord',9);return}
 if(wk==='pick'){const e=add(hd,scl(dir,6.4)),perp=[-dir[1],dir[0],0],c=sub(e,scl(dir,.5));seg(sub(hd,scl(dir,1.2)),e,.5,'wood',9);
  chain([sub(add(c,scl(perp,3.6)),scl(dir,.9)),add(c,scl(perp,1.6)),c,sub(c,scl(perp,1.6)),sub(sub(c,scl(perp,3.6)),scl(dir,.9))],[.12,.5,.72,.5,.12],'blade',9);return}
 /* the blade follows a loop just outside the raft's right edge (raft half-width 14.45, deck top 3.35, the rower sits 4 up
    and ROWZ to the right): in the water while it sweeps back, lifted clear on the way forward. The paddle keeps one length
    and slides through the hand, so the shaft never dips through the logs */
 if(wk==='paddle'){let d,bc;if(thr&&thr.row!=null){const p=thr.row*TAU,tg=[3+9*Math.sin(p),-4.5+6*Math.max(0,Math.cos(p)),18.5-ROWZ];
   d=nrm(sub(tg,hd));bc=tg}else{d=nrm([Math.sin(ang)*.55-.35,-1,.42]);bc=add(hd,scl(d,14.6))}
  const e=sub(bc,scl(d,1.6)),top=thr&&thr.row!=null?sub(bc,scl(d,29.6)):sub(hd,scl(d,4));seg(top,e,.45,'wood',9);E(bc,[2.6,.45,1.5],fr3(d,[0,0,1]),'wood',9,null,1);return}
 /* wooden club: a short grip swelling to a heavy, knobbly head */
 if(wk==='club'){seg(sub(hd,scl(dir,1.4)),add(hd,scl(dir,3.6)),.55,'wood',9);E(add(hd,scl(dir,6)),[2.6,1.35,1.35],fr3(dir,[0,0,1]),'wood',9);
  for(const o of[[1,.9],[-1,.6],[.3,-1.1]])ball(add(add(hd,scl(dir,6+o[1])),[o[0]*.9,0,o[0]*.5]),.55,'woodE',9);return}
 /* stone knife: a cord-bound wooden grip and a short, chipped stone blade */
 if(wk==='knife'){seg(sub(hd,scl(dir,1.6)),add(hd,scl(dir,1)),.55,'woodE',9);seg(add(hd,scl(dir,.9)),add(hd,scl(dir,1.6)),.62,'leather',9);
  const R=fr3(dir,[0,0,1]);for(let i=0;i<6;i++){const t=i/6;E(add(hd,scl(dir,1.8+t*4.2)),[.5,1*(1-t)+.1,.22],R,'flint',9)}return}
 /* bone club: a short wooden grip lashed to a big thigh bone with knobbly ends */
 if(wk==='bclub'){seg(sub(hd,scl(dir,1.4)),add(hd,scl(dir,1.6)),.55,'wood',9);seg(add(hd,scl(dir,1)),add(hd,scl(dir,2)),.65,'cord',9);
  seg(add(hd,scl(dir,1.8)),add(hd,scl(dir,7)),.75,'bone',9);for(const s of[-1,1])ball(add(add(hd,scl(dir,7.2)),[s*.6,0,s*.35]),.85,'bone',9);return}
 /* bone knife: a long pale blade with a curved back and a point, the grip bound with sinew */
 if(wk==='bknife'){seg(sub(hd,scl(dir,1.6)),add(hd,scl(dir,1.2)),.55,'fiber',9);const R=fr3(dir,[0,0,1]);
  for(let i=0;i<7;i++){const t=i/7;E(add(hd,scl(dir,1.8+t*5)),[.55,.8*Math.sqrt(1-t*t*.9)+.06,.18],R,'bone',9)}return}
 /* iron mace: a cord-bound wooden grip and a heavy lump of meteorite iron for a head, knobbed all round */
 if(wk==='iclub'){seg(sub(hd,scl(dir,1.4)),add(hd,scl(dir,4.6)),.55,'wood',9);seg(add(hd,scl(dir,.8)),add(hd,scl(dir,2)),.66,'cord',9);
  E(add(hd,scl(dir,6.4)),[2,1.55,1.55],fr3(dir,[0,0,1]),'ihmr',9);for(const o of[[1,0,0],[-1,0,0],[0,0,1],[0,0,-1],[.7,0,.7],[-.7,0,-.7]])ball(add(add(hd,scl(dir,6.4+o[1])),[o[0]*1.5,0,o[2]*1.4]),.62,'ihmr',9);
  ball(add(hd,scl(dir,8.3)),.7,'ihmr',9);return}
 /* iron knife: a leather-bound grip and a long, straight dark blade */
 if(wk==='iknife'){seg(sub(hd,scl(dir,1.6)),add(hd,scl(dir,1.1)),.55,'woodE',9);seg(add(hd,scl(dir,.7)),add(hd,scl(dir,1.5)),.66,'leather',9);const R=fr3(dir,[0,0,1]);
  for(let i=0;i<7;i++){const t=i/7;E(add(hd,scl(dir,1.8+t*5.4)),[.55,.85*(1-t*t)+.1,.16],R,'ihmr',9)}return}
 if(wk==='axe'){const e=add(hd,scl(dir,6.2)),perp=[-dir[1],dir[0],0];seg(sub(hd,scl(dir,1.2)),e,.5,'wood',9);
  E(add(sub(e,scl(dir,.9)),scl(perp,1.2)),[2,1.35,.5],cols(perp,dir,[0,0,1]),'blade',9,null,1);return}
 const sd=thr===2?nrm([.5,-1,0]):thr?nrm([1,-.1,0]):nrm([.28,1,0]);/* thr 2: pointing down and forward, the downward thrust */seg(sub(hd,scl(sd,7.5)),add(hd,scl(sd,9.5)),.45,'wood',9);
 chain([add(hd,scl(sd,9.4)),add(hd,scl(sd,11.4)),add(hd,scl(sd,13.4))],[.95,.6,.12],'blade',9)}
/* ----