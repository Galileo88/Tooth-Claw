/* ---------- landmarks: a few one-off places in every world: the bones of a giant, a pterosaur rookery on a high cliff (home
   of an apex quetzalcoatlus), a hot spring and a tar pit (pools in the land itself, carved when the island is made, so
   they have shores like the lakes), a lookout spire with vines to climb on the highest ground, and a mammoth graveyard
   (more of them on bigger worlds). Placed from random streams of their own; the props come after everything else the
   world makes.
   Coming within sight of one shows its name, marks it on the map and uncovers the map round it.
   P.lmF: ids found; P.lmR: lookouts climbed; P.apexK: the apex quetzalcoatlus is dead */
mat('obone',['#7a705a','#968a70','#b2a688','#cbc0a0','#e0d8bc'],'#332d20');
mat('tar',['#060508','#0d0b10','#16131a','#231f2a','#3a3546'],'#000000');
mat('tarhi',['#4a4458','#6b647c','#8b849c','#aaa4ba','#c6c1d2'],'#000000');/* the glint on a bubble of it */
mat('guano',['#8e8a7e','#b0ac9e','#ccc8ba','#e4e2d8'],'#45433a');

const LMT={
 skel:{nm:['The Bone Field','Giants’ Rest','The Old Bones'],what:'The bones of a giant'},
 rook:{nm:['Screaming Rocks','Wingstone Crag','The Rookery'],what:'A pterosaur rookery'},
 spring:{nm:['The Warm Pool','Steaming Springs','Ember Pool'],what:'A hot spring'},
 look:{nm:['The High Stone','Sky Rock','The Far Stone','Wind Rock','The Lone Spire','Cloud Rock','The Watch Stone','Sun Rock','Moss Top','The Tall Stone'],what:'A lookout'},
 tar:{nm:['The Black Mire','The Sinking Pit','Tar Hollow'],what:'A tar pit'},
 tusk:{nm:['Tusk Hollow','The Long Sleep','Ivory Field'],what:'A mammoth graveyard'},
 /* placed by storyGen (31), after everything else: dg246 */
 volc:{nm:['The Burning Mountain','Smoke Peak','Fire Mountain'],what:'A volcano'},
 life:{nm:['The Elder Tree','The Mother Tree','The First Tree'],what:'The great tree'}};
/* what each world gets, in order of placing: [kind, islands to try (0 main, 1 frozen, 2 fire, 3 green), biomes to try];
   the first LMN of them. A kind with nowhere suitable is skipped */
const LMPLAN=[['look',[0],null],['rook',[0,2],[7,8,6,5]],['skel',[0],[2,15,6]],['tar',[0,3],[6,2,15]],['spring',[2,1],[8,7,10,9]],['tusk',[1],[10,9]],
 ['skel',[3,0],[2,15,3]],['spring',[1,2],[10,9,8]],['look',[2,1,3],null],['tar',[3,0],[2,15,6]]];
const LMN={small:6,medium:7,large:8,xl:10,s1:6,m1:7,l1:8}[WSIZE]||6,ISLN=['the main island','the frozen isle','the fire isle','the green isle'],
 ISLS=['Main island','Frozen isle','Fire isle','Green isle'];
/* found landmarks and climbed lookouts: flat lists of ids (a save keeps only flat lists on the player) */
const lmGot=id=>!!(P.lmF&&P.lmF.includes(id)),lmLooked=id=>!!(P.lmR&&P.lmR.includes(id));
/* a model point (x along, z across, in model units) of prop p, in tiles */
const lmPt=(p,x,z)=>{const c=Math.cos(p.ang||0),s=Math.sin(p.ang||0);return[p.x+(c*x-s*z)/TU,p.y+(s*x+c*z)/TU]};
/* which of the five islands a spot belongs to, for the map and achievements: Apex Island (29) counts as its own (dg304).
   islOf stays as it was (the first four only): landmark and story placement use it, and changing it would move them */
const islMap=(x,y)=>CRT&&crtZone(x,y)?4:islOf(x,y);
const islOf=(x,y)=>{let b=0,bd=1e9;for(let q=0;q<4;q++){const s=ISL[q],d=Math.hypot(x-s.x*N,y-s.y*N)/(s.r*N);if(d<bd){bd=d;b=q}}return b};

/* ---------- models (model units: a tile is TU, about 22.6). Everything is built from many small, irregular pieces:
   outlines wobble, rocks are clusters of tilted blocks, bones are shaped and weathered ---------- */
mat('sinter',['#8e8670','#ada48a','#c8bfa2','#ddd6bc','#ece6d2'],'#4a4434');
mat('gwat',['#7fb8c8','#a6d4de','#c8e8ee','#e4f6f8','#ffffff'],'#4a7a88');
mat('spring',['#2a737a','#3a9298','#56b2b0','#86d2c8','#c4eee4'],'#10363a');
mat('ivory',['#86765a','#a49270','#c0ae8a','#d6c6a2','#e8dcbe'],'#3c3222');
const Rypr=(y,p,r)=>m3(Ry(y),m3(Rz(p),Rx(r)));
/* build with fn, then turn (M) and move (t) what it made, painted dots too */
function lmX(M,t,fn,dec){const i0=PR.length,d0=dec?dec.length:0;fn();for(let i=i0;i<PR.length;i++){const p=PR[i];p.c=add(mv(M,p.c),t);p.R=m3(M,p.R||ID)}
 if(dec)for(let i=d0;i<dec.length;i++)dec[i].p=add(mv(M,dec[i].p),t)}
/* weathered bone: blotchy, with fine cracks and earth staining low down */
const bonePat=pc=>{const n=vn3(pc[0]*.3,pc[1]*.3,pc[2]*.3),c=Math.abs(vn3(pc[0]*.13+7,pc[1]*.13,pc[2]*.13)-.5)<.035;
 return[null,(n-.5)*.4+(c?-.45:0)+(pc[1]<2.5?-.3:0)+(hsh3(pc[0]*2|0,pc[1]*2|0,pc[2]*2|0)-.5)*.1]};
/* bone stained black where it went into the tar (below y0) */
const tarBone=y0=>pc=>pc[1]+(vn3(pc[0]*.2,0,pc[2]*.2)-.5)*3<y0?['tar',(vn3(pc[0]*.4,pc[1]*.4,pc[2]*.4)-.5)*.5]:bonePat(pc);
/* rough rock: lumpy shading and the odd darker seam */
const rockPat=pc=>[null,(vn3(pc[0]*.22,pc[1]*.22,pc[2]*.22)-.5)*.55+(Math.abs(vn3(pc[0]*.1+3,pc[1]*.1,pc[2]*.1)-.5)<.03?-.5:0)+(hsh3(pc[0]|0,pc[1]|0,pc[2]|0)-.5)*.14];
/* rock in layers (the lookout): bands across it, wavering */
const strataPat=pc=>[null,Math.sin(pc[1]*.62+vn3(pc[0]*.08,pc[1]*.05,pc[2]*.08)*5)*.22+(vn3(pc[0]*.25,pc[1]*.25,pc[2]*.25)-.5)*.35];
/* rock with droppings streaked down it from the top (the rookery) */
const guanoPat=pc=>{const s=vn3(pc[0]*.35,pc[1]*.05,pc[2]*.35);return s>.6&&pc[1]>3?['guano',(s-.6)*.8]:rockPat(pc)};
/* a rock: a few squashed blocks at odd tilts, so it has edges and faces rather than one smooth curve */
function rock(c,s,m,seed,flat=.62,pat=rockPat){for(let i=0;i<5;i++){const q=k=>hsh3(seed,i,k);
 E([c[0]+(q(1)-.5)*s*.75,c[1]+(q(2)-.35)*s*.45*flat*1.6,c[2]+(q(3)-.5)*s*.75],[s*(.5+q(4)*.45),s*flat*(.45+q(5)*.45),s*(.42+q(6)*.4)],Rypr(q(7)*TAU,(q(8)-.5)*1.1,(q(9)-.5)*1.1),m,1+i%4,pat)}}
/* an organic outline: a radius for each direction, wobbling with a few low harmonics (s: which wobble) */
const blobR=(R,s,e=1)=>a=>R*(1+.17*Math.sin(2*a+s)+.11*Math.sin(3*a+s*1.7)+.06*Math.sin(5*a+s*2.3)+.035*Math.sin(9*a+s*3.1))*(1+(e-1)*Math.abs(Math.cos(a)));
const lmNd=(rf,pc)=>Math.hypot(pc[0],pc[2])/rf(Math.atan2(pc[2],pc[0]));
/* a flat sheet filling an outline: two crossed ovals in the middle and lobes round the edge; ring: the edge lobes only
   (a lip). Its edge scallops where the lobes meet, like a real pool's */
function sheet(rf,y,th,m,pat,pt,n=16,ring=0){if(!ring){E([0,y,0],[rf(0)*.66,th,rf(PI/2)*.66],ID,m,pt,pat);E([0,y,0],[rf(PI/4)*.66,th,rf(3*PI/4)*.66],Ry(PI/4),m,pt,pat)}
 for(let i=0;i<n;i++){const a=(i+.5*hsh3(i,n,3))/n*TAU,r=rf(a),c=ring?r*(1+ring):r*.68,rr=ring?r*.16:r*.35;
  E([Math.cos(a)*c,y+(ring?th*.6:0),Math.sin(a)*c],[rr,th*(ring?1.6:1),TAU*r/n*.62],Ry(a),m,pt,pat)}}
/* a backbone: a vertebra at c along dir (unit), r its size, sp the height of its spine, lean how far that tips back */
function vert(c,dir,r,sp,lean=.3,m='obone'){const B=m,pat=bonePat;seg(add(c,scl(dir,-r*.75)),add(c,scl(dir,r*.75)),r,B,1,pat);
 if(sp>0){const top=[c[0]-dir[0]*sp*lean,c[1]+r+sp,c[2]];const mid=scl(add(add(c,[0,r*.7,0]),top),.5),L=Math.hypot(top[0]-c[0],top[1]-c[1]-r*.7);
  E(mid,[L/2,r*.55,r*.22],fr3(sub(top,add(c,[0,r*.7,0])),dir),B,2,pat)}
 for(const s of[-1,1])seg(add(c,[0,r*.35,s*r*.8]),add(c,[-dir[0]*r*.3,r*.6,s*r*2]),r*.26,B,2,pat)}
/* a rib: a flat blade bending out and down from the backbone, tapering; ys: its ends (from, to) */
function rib(pts,r0,m='obone',pat=bonePat){for(let i=1;i<pts.length;i++){const a=pts[i-1],b=pts[i],d=sub(b,a),L=len(d)||.01,r=r0*(1-.45*i/pts.length);
 E(scl(add(a,b),.5),[L/2+r*.3,r,r*.48],fr3(d,[0,1,0]),m,3,pat)}}

/* the sauropod's skull, built facing +x, upright; laid on its side where it's used */
function sauroSkull(dec,pat=bonePat){const B='obone';
 E([-6,6.5,0],[5,5.2,4.6],ID,B,5,pat);E([-9,5,0],[2.6,3,3],ID,B,5,pat);/* braincase, and the knob it hinged on */
 for(const s of[-1,1]){seg([-4,10.6,s*2.4],[2,13.4,s*1.5],1.3,B,5,pat);seg([2,13.4,s*1.5],[7.5,9.4,s*1.9],1.2,B,5,pat)}/* the arch over the nostrils */
 E([2.2,11,0],[3.2,1.9,1.4],ID,'ash',6);
 E([8,5.4,0],[6.2,4.4,4.3],ID,B,5,pat);E([13,4.2,0],[3.6,3.6,3.9],ID,B,5,pat);/* the deep, broad snout */
 for(const s of[-1,1]){seg([-6,3.6,s*4.3],[6,2.6,s*4.5],1,B,5,pat);seg([-2,4,s*4.4],[-3,10,s*3.4],.85,B,5,pat);/* cheek bar, and the bar behind the eye */
  E([-1.5,7.8,s*4],[2.5,2.8,1.3],ID,'ash',6);const c=[-1.5,7.8,s*4.6];for(let k=0;k<7;k++){const a=k/7*TAU,b=(k+1)/7*TAU;seg([c[0]+Math.cos(a)*2.7,c[1]+Math.sin(a)*3,c[2]],[c[0]+Math.cos(b)*2.7,c[1]+Math.sin(b)*3,c[2]],.5,B,5,pat)}
  E([3.6,6.4,s*4.4],[1.9,1.3,.8],ID,'ash',6);/* the window in front of the eye */
  for(let i=0;i<8;i++){const x=4+i*1.35,z=s*(4.1-i*.22);seg([x,1.8,z],[x+.35,-.5,z*1.02],.55,'bone',7);dec.push({p:[x+.2,-.5,z*1.06],c:'#fbf6e6',b:.7})}/* the stout peg teeth */
  chain([[-7,1.2,s*3.9],[0,-1.6,s*3.8],[8,-2.8,s*3.2],[13.6,-2.2,s*1.5]],[1.4,1.2,1,.9],B,8,pat);/* the lower jaw, dropped open */
  for(let i=0;i<6;i++){const x=5+i*1.45;seg([x,-2.4,s*(3.3-i*.27)],[x+.2,-.7,s*(3.3-i*.27)],.45,'bone',7)}}
 seg([13.6,-2.2,1.5],[13.6,-2.2,-1.5],1,B,8,pat)}
/* the giant: a sauropod lying where it died, long since picked clean and sinking into the earth. Tail to -x, head +x */
function skelM(dec){const K=[[-132,1.4,22],[-110,3,15],[-88,7,8],[-66,14,3],[-44,24,0],[-22,33,0],[-2,37,0],[20,35,0],[42,31,0],[58,31,-1],[76,36,-4],[94,31,-9],[110,20,-14],[122,10,-17]];
 const at=t=>{const f=t*(K.length-1),i=Math.min(K.length-2,Math.floor(f)),u=f-i,a=K[i],b=K[i+1];return[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u,a[2]+(b[2]-a[2])*u]};
 const n=40;for(let i=0;i<n;i++){const t=i/(n-1),c=at(t),d=nrm(sub(at(Math.min(1,t+.01)),at(Math.max(0,t-.01)))),q=hsh3(i,7,3);
  if(q<.08&&t<.3)continue;/* a few tail bones lost */
  const r=t<.25?1.1+t*8.4:t<.6?3.2:3.2-(t-.6)*4.2,sp=t<.2?0:t<.62?(5+11*Math.sin((t-.2)/.42*PI))*(.85+q*.3):t<.78?3:1.2;
  vert(c,d,r,sp,t>.6?-.2:.35);if(t<.42&&t>.04&&i%2)seg(add(c,[0,-r,0]),add(c,[-r*1.6,-r*2.6,0]),r*.35,'obone',2,bonePat)/* chevrons under the tail */}
 /* the ribs: flat blades arching out and down into the earth each side; some broken short, a few fallen flat */
 for(let i=0;i<11;i++){const x=4+i*5.2,c=at((x+132)/254),L=1-Math.abs(i-4.5)*.065;
  for(const s of[-1,1]){const q=hsh3(i,s+3,17);if(q<.1)continue;const y=c[1]-1.5,o=c[2],P=[[x,y,o+s*2.5],[x+1.5,y+3*L,o+s*12*L],[x+3,y-2*L,o+s*22*L],[x+4,y-12*L,o+s*27*L],[x+5,y-24*L,o+s*27*L],[x+5.5,0,o+s*24*L]];
   if(q<.22){rib([[x+8,1,o+s*30],[x+16,1.2,o+s*38],[x+26,1,o+s*41]],1.3);continue}/* fallen */
   rib(P.slice(0,q<.36?3:6),1.5);ball(add(P[0],[0,.6,0]),1.1,'obone',3,bonePat)}}
 /* hips: the two great blades over the backbone, and the bones below them */
 for(const s of[-1,1]){E([-20,33,s*6.5],[12,7.5,1.3],Rypr(0,0,s*.5),'obone',4,bonePat);seg([-14,28,s*5],[-6,16,s*7],1.6,'obone',4,bonePat);seg([-26,28,s*5],[-36,17,s*6],1.6,'obone',4,bonePat)}
 /* shoulder blades, slipped down the sides of the ribcage */
 for(const s of[-1,1])E([46,24,s*17],[11,3.6,1],Rypr(s*.25,-.7,s*.5),'obone',4,bonePat);
 /* one hind leg still in place: thigh, shin and the bones of the foot spread on the ground */
 seg([-16,28,9],[-20,14,15],2.4,'obone',7,bonePat);ball([-16,28,9],3,'obone',7,bonePat);ball([-20,14,15],2.8,'obone',7,bonePat);
 seg([-20,14,15],[-14,2.6,17],1.8,'obone',7,bonePat);seg([-21,13,16.5],[-16,2.6,19],1,'obone',7,bonePat);
 for(let i=0;i<4;i++){const a=-.6+i*.4;seg([-14,1.6,17],[-14+Math.cos(a)*7,1,17+Math.sin(a)*7],.7,'obone',7,bonePat)}
 /* the other limbs fallen about */
 seg([-34,2,-24],[-8,2.2,-34],2.3,'obone',7,bonePat);ball([-35,2.4,-23],3.2,'obone',7,bonePat);E([-7,2.4,-35],[2.6,2.2,3.4],Ry(.4),'obone',7,bonePat);
 seg([58,1.8,30],[78,1.8,23],1.9,'obone',7,bonePat);ball([57,2,31],2.4,'obone',7,bonePat);seg([28,1.5,-36],[44,1.5,-42],1.6,'obone',7,bonePat);
 for(let i=0;i<9;i++){const q=hsh3(i,3,9),a=q*TAU,r=40+q*30;seg([Math.cos(a)*r,1,Math.sin(a)*r*.6],[Math.cos(a)*r+3+q*3,1,Math.sin(a)*r*.6+2],.5+q*.4,'obone',7,bonePat)}
 /* the skull, on its side at the end of the neck, jaw open */
 lmX(Rypr(-.35,0,1.4),[132,5.2,-18],()=>sauroSkull(dec),dec)}
/* a mammoth that lay down and never got up: the high-domed skull and spiralling tusks, the humped backbone, ribs in a
   heap, half under drifted snow. v: which one (0-2) */
function mamSkull(dec,v){const B='obone',pat=bonePat;
 E([0,15,0],[8,10,8.5],Rz(-.25),B,4,pat);E([-3,22,0],[6.5,5,7],Rz(-.45),B,4,pat);E([-7,14,0],[4,6,6.5],ID,B,4,pat);/* the dome, high over the brow */
 E([6,9,0],[5,8.5,7],Rz(.2),B,4,pat);
 for(const s of[-1,1]){seg([6,12,s*3.6],[10.5,1.5,s*4.8],3.3,B,4,pat);/* the tusk sockets: great tubes down the face */
  E([2.6,12,s*7.6],[2.2,2.5,1.2],ID,'ash',5);const c=[2.6,12,s*8.2];for(let k=0;k<6;k++){const a=k/6*TAU,b=(k+1)/6*TAU;seg([c[0]+Math.cos(a)*2.4,c[1]+Math.sin(a)*2.7,c[2]],[c[0]+Math.cos(b)*2.4,c[1]+Math.sin(b)*2.7,c[2]],.55,B,5,pat)}
  seg([-4,8,s*7.5],[4,7,s*8.2],1.1,B,5,pat)}
 E([9.6,14,0],[1.6,3.4,3],ID,'ash',5);/* the single nasal opening, high in the middle of the face */
 /* the lower jaw, fallen forward, with its ridged grinding teeth */
 for(const s of[-1,1]){chain([[-4,3,s*5.4],[6,1.6,s*5.6],[13,2,s*3]],[1.8,1.6,1.4],B,6,pat);E([4,3.2,s*4.6],[3.4,1.1,1.6],ID,'ivory',6,pc=>[null,Math.sin(pc[0]*2.2)*.35])}
 /* the tusks: down and out of the sockets, then forward, up and in, ringed with growth lines; one broken in some */
 for(const s of[-1,1]){const T=[[10.5,1.5,s*4.8],[17,.6,s*7],[26,1.4,s*11],[34,5.6,s*13],[40,12,s*12],[42,18,s*8.5],[41,22,s*4]],
   cut=v===1&&s>0?4:T.length;chain(T.slice(0,cut),[2.2,2.1,1.9,1.6,1.3,.9,.5],'ivory',6,pc=>[null,Math.sin((pc[0]+pc[1])*1.1)*.12+(vn3(pc[0]*.3,pc[1]*.3,pc[2]*.3)-.5)*.3])}}
function tuskM(dec,v){const k=.95+v*.08,B='obone';
 lmX([k,0,0,0,k,0,0,0,k],[0,0,0],()=>{
  const S=[[-30,3,0],[-22,8,0],[-14,13,0],[-4,17,0],[8,18.5,0],[18,17,0],[26,15,0]];
  for(let i=0;i<S.length;i++){const c=S[i],d=nrm(sub(S[Math.min(S.length-1,i+1)],S[Math.max(0,i-1)]));vert(c,d,2.2,i>=3&&i<=5?7+(i===4?3:0):2.5,.4)}/* the hump over the shoulders */
  for(let i=0;i<7;i++){const x=-10+i*4.8,y=16-Math.abs(i-3)*.8;for(const s of[-1,1]){const q=hsh3(i,s+v*3,5);if(q<.12)continue;
   if(q<.35){rib([[x+4,.8,s*13],[x+10,.9,s*18],[x+17,.8,s*19]],1.1);continue}rib([[x,y,s*1.6],[x+1,y+2,s*9],[x+2,y-5,s*13.5],[x+2.5,y-11,s*14],[x+2.6,.6,s*12.5]],1.2)}}
  for(const s of[-1,1])E([-16,13,s*5],[8,5,1.2],Rypr(0,0,s*.55),B,3,bonePat);/* hips */
  seg([-6,2,14],[-20,2,22],2,B,7,bonePat);ball([-5.6,2.2,13.6],2.5,B,7,bonePat);seg([10,2,-15],[24,2,-21],1.8,B,7,bonePat);ball([24.6,2,-21.4],2.2,B,7,bonePat);
  lmX(Ry(v*.3-.15),[28,0,0],()=>mamSkull(dec,v),dec);
  /* drifted snow over parts of it */
  for(let i=0;i<4;i++){const q=hsh3(i,v,41);lmX(ID,[(-34+i*20)*1,0,(q-.5)*30],()=>sheet(blobR(7+q*6,q*9),.6,1.3,'snow',null,8,8))}},dec)}
/* the geyser has no model of its own: its vent is a little pool carved in the crust, and the ground shader paints the
   bands round it; only its eruption is drawn */
/* its eruption: a column of white water, wider and broken where it spreads at the top; f: which (they flicker) */
function gcolM(f){for(let i=0;i<9;i++){const t=i/8,q=hsh3(i,f,7),y=t*150,w=(3.2+t*4.5)*(.85+q*.4);E([(q-.5)*2.4*t,y,(hsh3(i,f,8)-.5)*2.4*t],[w,12,w*.9],ID,'gwat',1,pc=>[null,(vn3(pc[0]*.4,pc[1]*.12+f*3,pc[2]*.4)-.5)*.6])}
 for(let i=0;i<8;i++){const a=i/8*TAU+f,q=hsh3(i,f,3),r=6+q*6;E([Math.cos(a)*r,130+q*20,Math.sin(a)*r],[5+q*3,6+q*4,5+q*3],ID,'gwat',2)}}
/* the lookout: a hoodoo, a column of soft layered rock narrowing as it rises under a harder, wider cap, in the stone of
   the cliffs round it (m). A vine climbs its +x face from the foot to the top, moss in its cracks and on its ledges,
   and on the cap a flat mossy top to stand on (LOOKT up). Rubble fallen at its foot.
   st: the country it stands in (lookSt), which dresses it: 0 green (moss, leafy vine), 1 snow (snow on the cap and
   ledges, icicles, a bare frosted vine), 2 volcanic (ash drifts, a tough grey-green creeper with small leaves), 3 badlands (sand drifts,
   dry grass, a dry woody creeper), 4 rocky highlands (lichen, a thinner vine) */
const LOOKH=78,LOOKT=LOOKH+4.4;
const mossPat=pc=>[vn3(pc[0]*.3,pc[1]*.3,pc[2]*.3)>.62?'leaf':null,(vn3(pc[0]*.5,pc[1]*.5,pc[2]*.5)-.5)*.45];
const driftPat=pc=>[null,(vn3(pc[0]*.35,pc[1]*.35,pc[2]*.35)-.5)*.3];
const lichPat=pc=>[vn3(pc[0]*.4,pc[1]*.4,pc[2]*.4)>.66?'moss':null,(vn3(pc[0]*.6,pc[1]*.6,pc[2]*.6)-.5)*.4];
/* per country: drift material and pattern, whether ledge drifts lie on top of a ledge (snow, sand, ash) or tuck under
   it (moss), the vine's stem, what grows along it and how often (lf, lfN), the rubble's other stone, the cap's cover */
const LOOKD=[
 {dr:'moss',dp:mossPat,top:0,vine:'vineL',lf:'leaf',lfN:1,rub:'stone',cap:'moss'},
 {dr:'snow',dp:driftPat,top:1,vine:'vineS',lf:'snow',lfN:2,rub:'stone',cap:'snow'},
 {dr:'ash',dp:driftPat,top:1,vine:'smoss',lf:'smoss',lfN:2,rub:'bstone',cap:'ash',sm:1},
 {dr:'sand',dp:driftPat,top:1,vine:'deadw',lf:'fiber',lfN:3,rub:'rstone',cap:'sand'},
 {dr:'smoss',dp:lichPat,top:0,vine:'vineL',lf:'leaf',lfN:2,rub:'stone',cap:'smoss'}];
const LOOKRK=['cliffK','cliffB','cliffK','cliffS'];
/* the outside of a set of ellipsoids (model parts): lookOutX the furthest +x any of them reaches at height y and depth z
   (-1e9 if none), lookTopY the highest y at x, z (0 if none). Each part's axes are the columns of R, scaled by r */
function lookOutX(S,y,z){let best=-1e9;for(const p of S){const R=p.R,r=p.r,c=p.c;let A=0,B=0,C=-1;
  for(let j=0;j<3;j++){const al=R[j]/r[j],be=(R[3+j]*(y-c[1])+R[6+j]*(z-c[2])-R[j]*c[0])/r[j];A+=al*al;B+=2*al*be;C+=be*be}
  const D=B*B-4*A*C;if(A>1e-12&&D>=0){const x=(-B+Math.sqrt(D))/(2*A);if(x>best)best=x}}return best}
function lookTopY(S,x,z){let best=0;for(const p of S){const R=p.R,r=p.r,c=p.c;let A=0,B=0,C=-1;
  for(let j=0;j<3;j++){const al=R[3+j]/r[j],be=(R[j]*(x-c[0])+R[6+j]*(z-c[2])-R[3+j]*c[1])/r[j];A+=al*al;B+=2*al*be;C+=be*be}
  const D=B*B-4*A*C;if(A>1e-12&&D>=0){const y=(-B+Math.sqrt(D))/(2*A);if(y>best)best=y}}return best}
function lookM(m,st=0){const H=LOOKH,D=LOOKD[st]||LOOKD[0];
 for(let i=0;i<13;i++){const t=i/12,y=4+t*(H-10),w=14.5*(1-.42*t)+2.2*Math.sin(t*11+1),q=hsh3(i,1,2);
  for(let j=0;j<3;j++){const a=j/3*TAU+i*.9+q,o=w*.3;E([Math.cos(a)*o+t*5,y,Math.sin(a)*o],[w*(.6+hsh3(i,j,3)*.25),4.4+q*2,w*(.52+hsh3(i,j,4)*.25)],Rypr(a+q,(hsh3(i,j,5)-.5)*.3,(hsh3(i,j,6)-.5)*.3),m,1+(i+j)%5,strataPat)}
  /* moss and lichen in the shade of each ledge; snow, sand and ash lying on it */
  if(i%2&&i<11){const a=PI*.6+hsh3(i,4,4)*PI*.8;
   if(D.top)E([Math.cos(a)*w*.62+t*5,y+3.2,Math.sin(a)*w*.62],[w*.4,1.5,w*.3],Ry(a),D.dr,6,D.dp);
   else E([Math.cos(a)*w*.7+t*5,y-1.5,Math.sin(a)*w*.7],[w*.32,1.4,w*.26],Ry(a),D.dr,6,D.dp)}}
 /* the cap: a wide, flat, overhanging slab with its cover on top */
 E([5,H,0],[15,3.6,12.5],Ry(.3),m,7,strataPat);E([9,H-2,4],[10,3,8],Ry(1.1),m,7,strataPat);E([1,H-2.5,-5],[9,3,7],Ry(2.2),m,7,strataPat);
 if(st===4){/* lichen in patches on bare rock */for(let k=0;k<6;k++){const a=k/6*TAU+.7,r=4+hsh3(k,5,5)*6;E([5+Math.cos(a)*r,H+2.2,Math.sin(a)*r*.8],[4.2,1.2,3.4],Ry(a),'smoss',8,lichPat)}}
 else{E([5,H+2.4,0],[st===1?13.5:12,st===1?2.2:1.6,st===1?11.2:10],Ry(.3),D.cap,8,D.dp);
  for(let k=0;k<5;k++){const a=k/5*TAU+.4;E([5+Math.cos(a)*(st===1?13:12),H+(st===1?1.4:1),Math.sin(a)*(st===1?10.8:10)],[3.2,st===1?2.6:2.2,2.4],Ry(a),D.cap,8,D.dp)}}
 /* the solid rock and its cover, as built so far: the vine follows its outside */
 const SOL=PR.slice();
 /* the vine's lane: the +x face, within about 26 degrees of it, kept clear of icicles and fallen rock */
 const lane=a=>Math.abs(Math.atan2(Math.sin(a),Math.cos(a)))<.46;
 /* icicles hanging from the cap's overhang */
 if(st===1)for(let k=0;k<11;k++){const a=k/11*TAU+hsh3(k,3,3)*.4,L=2.5+hsh3(k,2,2)*4.5,c=Math.cos(.3),s=Math.sin(.3),u=Math.cos(a)*14.2,v=Math.sin(a)*11.6,x=5+u*c-v*s,z=u*s+v*c;
  if(!lane(Math.atan2(z,x-5)))E([x,H-3.2-L*.5,z],[1,L*.5,1],ID,'snow',8)}
 /* the vine: two stems twisting up the +x face from the ground to the cap, out under the overhang to its lip, over it
    and onto the top, every point just outside the rock (lookOutX, lookTopY), so no stem runs inside a stone or shows
    through the cap. In snow it's bare and frosted, on ash a hardy grey-green creeper with small leaves, in the
    badlands dry and woody with a few dry leaves */
 const VR=st===3?VINER*1.15:VINER;
 for(const s of[-1,1]){const zf=y=>s*1.6+Math.sin(y/H*9+s)*2.2,X=[];
  /* how far out the rock reaches at each height (every half unit), then each point takes the furthest within a unit
     either side, so the stem between two points stays clear too */
  for(let y=0;y<=H+6;y+=.5)X.push(lookOutX(SOL,y,zf(y)));
  const reach=y=>{let r=-1e9;for(let k=Math.max(0,Math.round(y*2)-8);k<=Math.min(X.length-1,Math.round(y*2)+6);k++)r=Math.max(r,X[k]);return r};/* 4 below (stay out over a ledge), 3 above */
  const pts=[];for(let y=1;y<=H+6;y+=2){const r=reach(y);if(r<-1e8||X[Math.round(y*2)]<-1e8)break;pts.push([r,y,zf(y)])}
  {const D=vineOut(pts.map(p=>p[0]),VR);pts.forEach((p,k)=>p[0]=D[k])}
  /* over the lip and onto the top */
  const lx=pts[pts.length-1][0];for(const d of[2.2,5])pts.push([lx-d,lookTopY(SOL,lx-d,zf(H)+s*.6*d)+VR*.8,zf(H)+s*.6*d]);
  chain(pts,pts.map(()=>VR),D.vine,9);
  pts.forEach((p,k)=>{const q=hsh3(k,s+3,5);if(!D.lf||k%D.lfN)return;
   const top=k>=pts.length-2,lz=p[2]+(q-.5)*(D.sm?4:st===1?2:5),
    lx2=top?p[0]+(q-.5)*2:Math.max(p[0]+.3,lookOutX(SOL,p[1],lz)+.9),ly=top?p[1]+.4:p[1]+(q-.5)*2;
   if(st===1)E([lx2,ly+.6,lz],[1.3,.7,1.6],ID,'snow',9);
   else if(D.sm)E([lx2,ly,lz],[1.2,.75,1.6],Rypr(q*3,q-.5,0),D.lf,9,lichPat);
   else E([lx2+.1,ly,lz],[1.8,1.1,2.4],Rypr(q*3,q-.5,0),D.lf,9)})}
 /* rubble fallen at the foot, none on the vine's line */
 for(let i=0;i<12;i++){let a=hsh3(i,9,3)*TAU;const r=17+hsh3(i,8,2)*18;if(lane(a)&&r<31)a+=a<PI?.9:-.9;rock([Math.cos(a)*r,1.5,Math.sin(a)*r],3+hsh3(i,7,1)*5,i%3?m:D.rub,90+i,.55)}
 for(let i=0;i<6;i++){const a=hsh3(i,2,9)*TAU,r=14+hsh3(i,3,9)*10;E([Math.cos(a)*r,.8,Math.sin(a)*r],[5,st===1?1.6:1.2,4],Ry(a),D.dr,8,D.dp)}
 /* dry grass tufts at the foot and on the cap in the badlands */
 if(st===3)for(let i=0;i<9;i++){const cap=i>5,a=hsh3(i,6,4)*TAU,r=cap?3+hsh3(i,5,4)*7:15+hsh3(i,4,6)*12,x=(cap?5:0)+Math.cos(a)*r,y=cap?H+2.4:.5,z=Math.sin(a)*r;
  for(let b=0;b<4;b++){const d=b/4*TAU+i;seg([x,y,z],[x+Math.cos(d)*1.6,y+2.6+hsh3(i,b,7),z+Math.sin(d)*1.6],.28,b%2?'thatch':'fiber',10)}}}
/* the country a lookout stands in, from the ground round it (most of the tiles within about 9): see LOOKD */
function lookSt(x,y){const c=[0,0,0,0,0];for(let v=-4;v<=4;v++)for(let u=-4;u<=4;u++){const t=tile(Math.floor(x)+u*2,Math.floor(y)+v*2);if(!t)continue;
  c[t===9||t===10||t===11?1:t===8?2:t===6?3:t===7?4:0]++}
 let b=0;for(let k=1;k<5;k++)if(c[k]>c[b])b=k;return b}
/* a lookout's model: the green ones in the cliffs' rock (MD.lmlook, baked at start, also used for the journal and
   achievement pictures); the others baked once each, on first use, by rock and country */
const LOOKX={};
function lookMd(p){const st=p.ls|0,rk=p.rk|0;if(!st)return MD.lmlook?[MD.lmlook,rk]:null;
 const k=(rk===2?0:rk)*8+st;if(!LOOKX[k]&&MD.lmlook){logEv('baking lookout '+k);LOOKX[k]=model([()=>lookM(LOOKRK[rk],st)])}return LOOKX[k]?[LOOKX[k],0]:null}
/* what the tar pit has taken, sticking up out of it (drawn at the surface of the pool, which is the carved water):
   the top of a ribcage, a skull, a leg bone, a branch, all stained black to the waterline (its bubbles: tarBubs) */
function tarM(dec){const st=tarBone(2.4);
 for(let i=0;i<5;i++)for(const s of[-1,1])rib([[-12+i*4.2,0,s*3],[-11+i*4.2,8-i*.7,s*7],[-10+i*4.2,6,s*11],[-9+i*4.2,0,s*12.5]],1,'obone',st);
 for(let i=0;i<4;i++)vert([-12+i*4.2,1.4,0],[1,0,0],1.3,1.6,.3);
 lmX(Rypr(.6,.25,1.2),[26,1.2,-20],()=>sauroSkull(dec,st),dec);
 seg([-34,0,22],[-20,6,30],1.6,'obone',6,st);ball([-20,6,30],2.3,'obone',6,st);
 seg([34,0,18],[20,12,28],1.4,'deadw',7,pc=>pc[1]<2.4?['tar',0]:[null,(vn3(pc[0]*.4,pc[1]*.4,pc[2]*.4)-.5)*.4]);seg([26,7.5,23],[24,14,18],.7,'deadw',7)}
/* the tar's bubbles, each on its own clock: a dome slowly swells up out of the tar, trembles as its skin stretches, then
   pops (a ring running out across the surface and a few drops flung up), and the next one comes up somewhere else. All
   worked out from the time, so there's nothing to keep but which pops have been shown */
const TARB=new Map(),TARPOP=.74,BUBR=5;
/* dark and glossy, with a small glint up on the side the light comes from and a paler sheen low on the far side */
const tarBubM=()=>E([0,0,0],[BUBR,BUBR*.9,BUBR],ID,'tar',4,pc=>{const l=Math.hypot(...pc)||1,g=(-.5*pc[0]+.8*pc[1]+.33*pc[2])/l,o=(.75*pc[0]+.35*pc[1]+.1*pc[2])/l;
 return g>.955?['tarhi',.1]:['tar',o>.78?.62:g>.75?.3:.12]});
function tarBubs(p){if(!MD.tarbub)return;let seen=TARB.get(p);if(!seen)TARB.set(p,seen=[]);const y0=-CLIFF*HU;
 for(let i=0;i<8;i++){const q=now/(3.4+hsh3(i,1,3)*3.2)+hsh3(i,2,5),c=Math.floor(q),u=q-c,h=k=>hsh3(i*7+k,c%997,p.x|0),
   a=h(1)*TAU,r=(p.br||2.4)*Math.sqrt(h(2)),x=p.x+Math.cos(a)*r,y=p.y+Math.sin(a)*r;
  if(!tarAt(x+.3,y)||!tarAt(x-.3,y)||!tarAt(x,y+.3)||!tarAt(x,y-.3))continue;
  const s=2.6+h(3)*h(3)*4,X=x*TU,Z=y*TU;
  if(u<TARPOP){const g=u/TARPOP,up=Math.sin(Math.min(1,g*1.1)*PI/2),w=g>.8?Math.sin(now*22)*.035*(g-.8)*5:0;
   SCL=s/BUBR*(.45+.55*up)*(1+w);pushM(MD.tarbub,0,-1,0,[X,y0-s*.75*(1-up),Z],0);SCL=1;seen[i]=c-1;continue}
  if(seen[i]===c-1&&state==='play')burst(x,y,'#4a4458',3+(s>3?2:0),1.5,.3);seen[i]=c;
  const f=(u-TARPOP)/.14;if(f<1){const R=s*(.9+f*1.3);DSC.push(X,y0+.5,Z,R,.33,.31,.38,.95*(1-f*f),1,0,Math.max(0,1-1.5/R),-1)}}}
/* the rookery: big untidy nests of sticks lined with dry grass on bare rock whitened by generations of droppings;
   blocky boulders the pterosaurs perch on, streaked white; fish bones about */
function rookM(dec){const NP=ROOKN;
 for(let i=0;i<9;i++){const q=hsh3(i,4,8),a=q*TAU,r=8+hsh3(i,2,6)*40;lmX(ID,[Math.cos(a)*r,0,Math.sin(a)*r],()=>sheet(blobR(6+q*8,q*11),.7,1,'guano',pc=>[null,(vn3(pc[0]*.3,0,pc[2]*.3)-.5)*.4],1,7))}
 for(const[x,z]of NP){const sd=(x*7+z*3)|0;
  for(let i=0;i<30;i++){const q=k=>hsh3(i,sd,k),a=q(1)*TAU,r=8+q(2)*6,t=a+PI/2+(q(3)-.5)*1.6,L=6+q(4)*7;
   const c=[x+Math.cos(a)*r,2+q(5)*2.6,z+Math.sin(a)*r];seg([c[0]-Math.cos(t)*L/2,c[1]-(q(6)-.5)*2,c[2]-Math.sin(t)*L/2],[c[0]+Math.cos(t)*L/2,c[1]+(q(6)-.5)*2,c[2]+Math.sin(t)*L/2],.45+q(7)*.4,q(8)>.5?'woodE':'deadw',2)}
  for(let k=0;k<3;k++){const q=hsh3(k,sd,9);E([x+(q-.5)*4,3+k*.2,z+(hsh3(k,sd,8)-.5)*4],[8.5-k*1.5,2.2,7.5-k],Ry(q*3),'thatch',3)}
  for(let k=0;k<7;k++){const a=hsh3(k,sd,5)*TAU,r=3+hsh3(k,sd,6)*5;dec.push({p:[x+Math.cos(a)*r,5,z+Math.sin(a)*r],c:'#ece8dc',b:.9})}}/* down feathers */
 for(let i=0;i<5;i++){const q=hsh3(i,3,1),a=i/5*TAU+.6,r=40+q*8;rock([Math.cos(a)*r,4,Math.sin(a)*r],8+q*5,'stone',50+i,.7,guanoPat)}
 /* fish bones: a little backbone and its ribs, and a skull */
 for(let i=0;i<5;i++){const q=hsh3(i,7,7),a=q*TAU,r=18+q*24,x=Math.cos(a)*r,z=Math.sin(a)*r,d=hsh3(i,6,6)*TAU,c=Math.cos(d),s=Math.sin(d);
  seg([x,1.2,z],[x+c*8,1.2,z+s*8],.3,'bone',5);for(let k=1;k<5;k++)for(const sg of[-1,1])seg([x+c*k*1.6,1.2,z+s*k*1.6],[x+c*k*1.6-s*sg*2,1.2,z+s*k*1.6+c*sg*2],.15,'bone',5);
  E([x+c*9,1.4,z+s*9],[1.6,.8,1],Ry(-d),'bone',5)}}
/* where the rookery's nests sit (model units round its middle) */
const ROOKN=[[-24,-12],[10,-26],[27,10],[-6,25]];
LATE.push(()=>{MD.lmskel=model([d=>skelM(d)]);MD.lmtusk=model([0,1,2].map(v=>d=>tuskM(d,v)))},
 ()=>{MD.gcol=model([0,1,2].map(f=>()=>gcolM(f)))},
 ()=>{MD.lmlook=model(LOOKRK.map(m=>()=>lookM(m)));for(const p of props)if(p.k==='lmlook')lookMd(p);MD.lmtar=model([d=>tarM(d)]);MD.tarbub=model([tarBubM]);MD.lmrook=model([d=>rookM(d)])});

/* ---------- the pools: carved into the land in genMap (before its shores are worked out), so each is shaped and shored
   like a lake. LMQ marks every tile of a pool and the ground round it (40 spring, 80 tar), for the ground shader
   (the colour of the water and of its shore), the map and play ---------- */
/* LMV: landmark layout version. 1 (dg199): the landmark plan never puts a landmark on Apex Island (lmNoGo); the extra
   lookouts (lmMoreLooks) still may. 0: a world saved before, which keeps its old layout so its save still lines up */
let LMV=1;const lmNoGo=(x,y)=>LMV>0&&crtZone(x,y);
let LMPOOL=[],LMQ=null;const POOLC={spring:40,tar:80},POOLR={spring:2.7,tar:3.4};
const lmq=(x,y)=>{if(!LMQ)return 0;const i=Math.floor(x),j=Math.floor(y);return i<0||j<0||i>=N||j>=N?0:LMQ[j*N+i]};
/* LMSD: how far each tile is from a pool's own water, as SDT is from any water (tiles; below 0 in it). The pools' shores and
   their edges go by this: by SDT, an ordinary pond beside a tar pit got a tar shore of its own (Tavis) */
let LMSD=null;
function lmShore(){LMSD=new Float32Array(N*N).fill(8.5);if(!LMQ)return;for(let j=6;j<N-6;j++)for(let i=6;i<N-6;i++){const k=j*N+i;if(!LMQ[k]||T[k])continue;LMSD[k]=SDT[k];
  for(let v=-6;v<=6;v++)for(let u=-6;u<=6;u++){const q=k+v*N+u;if(LMQ[q]&&!T[q])continue;const a=Math.abs(u),b=Math.abs(v),d=Math.max(a,b)+.414*Math.min(a,b)-.5;if(d<LMSD[q])LMSD[q]=d}}}
const lmsd=(i,j)=>i<0||j<0||i>=N||j>=N?8.5:LMSD[j*N+i];
const inPool=(x,y)=>{if(!LMSD)return true;const fx=x-.5,fy=y-.5,i=Math.floor(fx),j=Math.floor(fy),ax=fx-i,ay=fy-j;return(lmsd(i,j)*(1-ax)+lmsd(i+1,j)*ax)*(1-ay)+(lmsd(i,j+1)*(1-ax)+lmsd(i+1,j+1)*ax)*ay+SHN(x,y)<=0};
/* poolMk: water on ground marked as a pool's, whoever's water it is. Only for placing the story's things, whose places must never change */
const poolMk=(x,y)=>lmq(x,y)>0&&!land(x,y),tarAt=(x,y)=>lmq(x,y)===80&&!land(x,y)&&inPool(x,y),springAt=(x,y)=>lmq(x,y)===40&&!land(x,y)&&inPool(x,y);
function lmPools(){LMPOOL=[];LMQ=new Uint8Array(N*N);const PR=mkR((WSEED^0x51ab3)|0),D=Math.min(46,10+20*Math.sqrt(WSC/1.5));
 LMPLAN.slice(0,LMN).forEach(([t,isl,bio],pi)=>{if(t!=='tar'&&t!=='spring')return;const R0=POOLR[t];let at=null;
  for(const q of isl){if(at)break;const s=ISL[q],cx=s.x*N,cy=s.y*N,RR=s.r*N*1.2;
   for(const strict of[true,false]){if(at)break;for(let n=0;n<5000;n++){const a=PR()*TAU,d=Math.sqrt(PR())*RR,x=Math.floor(cx+Math.cos(a)*d)+.5,y=Math.floor(cy+Math.sin(a)*d)+.5;
    if(x<12||y<12||x>N-12||y>N-12)continue;const b=T[Math.floor(y)*N+Math.floor(x)];if(!b||b===1||(strict&&!bio.includes(b)))continue;
    if(islOf(x,y)!==q||lmNoGo(x,y)||Math.hypot(x-START[0],y-START[1])<D||LMPOOL.some(p=>Math.hypot(p.x-x,p.y-y)<D))continue;
    /* dry land all round, well clear of the sea, beaches and any lake */
    let ok=true;const W=Math.ceil(R0+(t==='spring'?9:6));for(let v=-W;v<=W&&ok;v++)for(let u=-W;u<=W;u++){if(u*u+v*v>W*W)continue;const k=(Math.floor(y)+v)*N+Math.floor(x)+u;if(!T[k]||T[k]===1){ok=false;break}}
    if(ok){at=[x,y];break}}}}
  /* the marking takes this landmark's own pools (own) and dry ground only: a pond or lake that comes within reach of
     it stays an ordinary pond (it was drawn, and acted, as tar or hot water up to the edge of the circle) */
  if(!at)return;const own=new Set(),carve=(x,y,R)=>{const sd=PR()*9,rf=blobR(R,sd,1.15),c=Math.floor(x),r=Math.floor(y),M=Math.ceil(R*1.5);
   for(let v=-M;v<=M;v++)for(let u=-M;u<=M;u++){if(Math.hypot(u,v)<rf(Math.atan2(v,u))){const k=(r+v)*N+c+u;T[k]=0;own.add(k)}}
   const W=M+5;for(let v=-W;v<=W;v++)for(let u=-W;u<=W;u++)if(u*u+v*v<=W*W){const k=(r+v)*N+c+u;if(T[k]||own.has(k))LMQ[k]=POOLC[t]}};
  carve(at[0],at[1],R0);const pool={t,pi,x:at[0],y:at[1],r:R0,sub:[]};
  /* a hot spring has company: two or three smaller pools beside it, and a geyser on the crust a little way off */
  if(t==='spring'){const n=2+(PR()<.5?1:0),a0=PR()*TAU;for(let i=0;i<n;i++){const a=a0+i*1.9+PR()*.6,d=R0+2.3+PR()*1.6,R=.9+PR()*.7;
    const x=at[0]+Math.cos(a)*d,y=at[1]+Math.sin(a)*d;carve(x,y,R);pool.sub.push({x,y,r:R})}
   /* the geyser: its vent a little pool of its own on the crust, clear of the others */
   for(let k=0;k<16;k++){const a=a0+n*1.9+.8+k*.4,d=R0+2.8,x=at[0]+Math.cos(a)*d,y=at[1]+Math.sin(a)*d;
    if(T[Math.floor(y)*N+Math.floor(x)]&&pool.sub.every(s=>Math.hypot(s.x-x,s.y-y)>s.r+2.4)){carve(x,y,1.05);pool.gx=x;pool.gy=y;break}}}
  LMPOOL.push(pool)})}

/* ---------- placing the rest ---------- */
/* where each kind's bones are, for walking into them (blockers; model units) */
const SKELB=[[-70,2],[-50,0],[-32,0],[-16,0],[0,0],[16,0],[32,0],[48,0],[64,-1],[82,-4],[100,-9],[116,-15],[134,-18],
 [10,-24],[24,-25],[38,-25],[52,-24],[10,24],[24,25],[38,25],[52,24],[10,-12],[24,-13],[38,-13],[52,-12],[10,12],[24,13],[38,13],[52,12],[-20,15]],
 TUSKB=[[-22,0],[-8,0],[6,0],[20,0],[38,0],[62,11],[62,-11],[78,0]];
/* open ground for a landmark: an ellipse (rx along ang, ry across, tiles) all dry and flat, off the coast, off ramps and
   cliff edges, away from vents and pools. Trees, rocks and bushes in the way are cleared (lmClear), so the answer is how
   many would go (-1: no good) */
const LMCLR=new Set(['tree','palm','rock','bush','stick','stones','dlog','coco','arrow']);
function lmFit(x,y,rx,ry,ang){if(!walk(x,y)||lmq(x,y))return -1;const h0=gz(x,y),c=Math.cos(ang),s=Math.sin(ang);
 for(let a=0;a<16;a++)for(const f of[.5,1]){const u=Math.cos(a*PI/8)*rx*f,v=Math.sin(a*PI/8)*ry*f,px=x+c*u-s*v,py=y+s*u+c*v,k=Math.floor(py)*N+Math.floor(px);
  if(!walk(px,py)||Math.abs(gz(px,py)-h0)>5||COAST[k]||rampZone(px,py))return -1}
 for(const v of VSPOT)if(Math.hypot(v.x-x,v.y-y)<Math.max(rx,ry)+1.5)return -1;
 let n=0;for(const p of lmUnder(x,y,rx,ry,ang)){if(!LMCLR.has(p.k))return -1;n++}return n}
function lmUnder(x,y,rx,ry,ang){const c=Math.cos(ang),s=Math.sin(ang),R0=Math.max(rx,ry)+1,o=[];
 for(let j=Math.max(0,Math.floor(y-R0));j<=Math.min(N-1,Math.floor(y+R0));j++)for(let i=Math.max(0,Math.floor(x-R0));i<=Math.min(N-1,Math.floor(x+R0));i++){const L=pg[j*N+i];
  if(L)for(const p of L){let sr=solidR(p)||(p.k==='bush'?.45:LMCLR.has(p.k)?.3:0);if(!sr)continue;if(p.k==='tree'||p.k==='palm')sr+=.8;
   const dx=p.x-x,dy=p.y-y,u=(c*dx+s*dy)/(rx+sr+.2),v=(-s*dx+c*dy)/(ry+sr+.2);if(u*u+v*v<1)o.push(p)}}return o}
/* clearing the ground: what was there stays in the list of things the world made, it just isn't anywhere: no longer on
   its tile, so it is neither drawn nor in the way. grass: also hide the grass and reeds (bones keep theirs, growing up
   through them) */
function lmClear(x,y,rx,ry,ang,grass){for(const p of lmUnder(x,y,rx,ry,ang)){if(!LMCLR.has(p.k))continue;const k=Math.floor(p.y)*N+Math.floor(p.x),L=pg[k];if(L){const i=L.indexOf(p);if(i>=0)L.splice(i,1)}p.lmc=1;MTR_HIDDEN.add(p)}
 if(grass){const c=Math.cos(ang),s=Math.sin(ang),R0=Math.max(rx,ry)+1;for(let j=Math.max(0,Math.floor(y-R0));j<=Math.min(N-1,Math.floor(y+R0));j++)for(let q=dgLo(j*N+Math.max(0,Math.floor(x-R0))),e=dgLo(j*N+Math.min(N-1,Math.floor(x+R0))+1);q<e;q++){const d=DS[q],dx=d.x-x,dy=d.y-y,u=(c*dx+s*dy)/(rx+.3),v=(-s*dx+c*dy)/(ry+.3);if(u*u+v*v<1)d.lmc=1}}
 NC.dirty=1}
function lmGround(LR,q,bio,rx,ry,far,needRoute=false){const s=ISL[q],cx=s.x*N,cy=s.y*N,R0=s.r*N*1.25;
 for(const strict of[true,false]){let best=null,bn=1e9,found=0;
  for(let t=0;t<8000&&found<14;t++){const a=LR()*TAU,d=Math.sqrt(LR())*R0,x=Math.floor(cx+Math.cos(a)*d)+.5,y=Math.floor(cy+Math.sin(a)*d)+.5,an=LR()*TAU;
   if(x<8||y<8||x>N-8||y>N-8)continue;const b=tile(Math.floor(x),Math.floor(y));if(!b||(strict&&bio&&!bio.includes(b)))continue;
   if(islOf(x,y)!==q||lmNoGo(x,y)||!far(x,y)||needRoute&&LMRCH&&!LMRCH(x,y))continue;const n=lmFit(x,y,rx,ry,an);if(n<0)continue;found++;if(n<bn){bn=n;best=[x,y,an]}}
  if(best)return best}return null}
function lmHigh(LR,q,far,rook,bio){if(!PHG)return null;const s=ISL[q],cx=s.x*N,cy=s.y*N,R0=s.r*N*1.25,r=rook?1.9:1.5,C=[];let top=-1;
 const st=Math.max(1,Math.floor(N/450));
 for(let j=Math.max(6,Math.floor(cy-R0));j<Math.min(N-6,cy+R0);j+=st)for(let i=Math.max(6,Math.floor(cx-R0));i<Math.min(N-6,cx+R0);i+=st){const x=i+.5,y=j+.5;
  if(!walk(x,y)||islOf(x,y)!==q||lmNoGo(x,y))continue;const h=gz(x,y);if(h<CTH-6)continue;
  if(rook){let e=0;for(let a=0;a<12&&!e;a++)for(const f of[2.4,3.2,4])if(gz(x+Math.cos(a*PI/6)*f,y+Math.sin(a*PI/6)*f)<h-20){e=1;break}if(!e)continue}
  C.push([x,y,h,tile(i,j)]);if(h>top)top=h}
 for(const pass of[0,1,2]){const L=C.filter(c=>c[2]>=(pass<2?top-4:CTH-6)&&(!bio||pass>0||bio.includes(c[3])));
  for(let i=L.length-1;i>0;i--){const j=Math.floor(LR()*(i+1));[L[i],L[j]]=[L[j],L[i]]}
  let best=null,bn=1e9,found=0;for(const c of L.slice(0,600)){const an=LR()*TAU;if(!far(c[0],c[1])||LMRCH&&!LMRCH(c[0],c[1]))continue;const n=lmFit(c[0],c[1],r,r,an);if(n<0)continue;if(n<bn){bn=n;best=[c[0],c[1],an]}if(++found>=10)break}
  if(best)return best}
 return null}
const LMR={skel:[6.6,2.2],tusk:[4.6,4.6],look:[1.5,1.5],rook:[1.9,1.9]};
let LMS=[],ROOKS=[],SVINES=[],GEYS=[],LMI=null,LMC=null;const LMP=[];
function genLandmarks(){LMS=[];ROOKS=[];SVINES=[];GEYS=[];LMI=null;LMC=null;LMP.length=0;LMRCH=LMV>=2?lmReachMap():null;
 const LR=mkR((WSEED^0x4c3a91)|0),D=Math.min(46,10+20*Math.sqrt(WSC/1.5)),used={};
 const far=(x,y)=>Math.hypot(x-START[0],y-START[1])>D*.9&&LMS.every(L=>Math.hypot(L.x-x,L.y-y)>D)&&LMPOOL.every(p=>Math.hypot(p.x-x,p.y-y)>D*.7);
 const name=t=>{const L=LMT[t].nm,i=used[t]|0;used[t]=i+1;return L[i%L.length]};
 LMPLAN.slice(0,LMN).forEach(([t,isl,bio],pi)=>{let at=null;
  if(t==='tar'||t==='spring'){const pl=LMPOOL.find(p=>p.pi===pi);if(!pl)return;at=[pl.x,pl.y,0];
   /* nothing grows on the crust or in the mud right round a pool */
   for(const q of[pl,...pl.sub,...(pl.gx!=null?[{x:pl.gx,y:pl.gy,r:.6}]:[])]){const R=q.r+(t==='spring'?3.6:2.2);lmClear(q.x,q.y,R,R,0,true)}}
  else{for(const q of isl){if(at)break;at=t==='look'?lmHigh(LR,q,far,0,bio):t==='rook'?lmHigh(LR,q,far,1,bio):lmGround(LR,q,bio,LMR[t][0],LMR[t][1],far)}
   if(!at&&(t==='look'||t==='rook'))for(const q of isl){if(at)break;at=lmGround(LR,q,[7,8,6],1.8,1.8,far,LMV>=3)}
   if(!at)return;const cw=t==='rook'?1.2:t==='look'?.9:0;lmClear(at[0],at[1],LMR[t][0]+cw,LMR[t][1]+cw,at[2],t==='rook'||t==='look')}
  const L={id:LMS.length,t,x:at[0],y:at[1],isl:islOf(at[0],at[1]),nm:name(t),ang:at[2]};LMS.push(L);lmBuild(L,LR)});
 lmMoreLooks(LR,far,name);lmReach()}
/* a cliff face a vine could go on to get down from high ground (dg322): not a side or back piece, not tiny, no vine yet,
   not in a gully; one level tall; its top on ground in the set given (any of the open tiles just behind it), open
   ground at its foot at its own height, a clear top to step off onto, no vine within 3 tiles and nothing solid at
   either end. Gives its foot and top heights */
const lmTk=(x,y)=>Math.floor(y)*N+Math.floor(x);
const lmSolid=(x,y)=>{for(let j=Math.floor(y)-2;j<=Math.floor(y)+2;j++)for(let i=Math.floor(x)-2;i<=Math.floor(x)+2;i++){const L=pg[j*N+i];if(L)for(const o of L){const r=solidR(o);if(r&&Math.hypot(o.x-x,o.y-y)<r+.5)return true}}return false};
function lmVineFace(c,on,strict=LMV>=3){if(c.side||c.back||c.vine||Math.hypot(c.bx-c.ax,c.by-c.ay)<.7||rampZone(c.x,c.y))return null;
 if(on&&![.4,.8,1.2].some(d=>on.has(lmTk(c.x-c.nx*d,c.y-c.ny*d))))return null;
 const h0=c.h0o??c.lv*CTH,h1=c.h1o??c.lv*CTH+CTH*(c.tall||1);if(h1-h0>CTH*1.5)return null;
 const fx=c.x+c.nx*.55,fy=c.y+c.ny*.55;if(!walk(fx,fy)||Math.abs(cliffH(fx,fy)-h0)>4)return null;
 if(strict){
  /* The player can walk in from the lip. Check the actual landing instead of
     rejecting an entire cliff because the first fraction of a tile is steep. */
  const top=vineTop({x:c.x,y:c.y,nx:c.nx,ny:c.ny,h1});
  if(!top||lmSolid(top.x,top.y)||!pStand(fx,fy))return null;
  const ends=lmVineEnds(c,true);
  if(!ends||on&&(!on.has(ends[0])||on.has(ends[1])))return null;
 }else if(![.3,.45,.6,.75].every(d=>{const x=c.x-c.nx*d,y=c.y-c.ny*d;return walk(x,y)&&!onDrop(x,y)&&Math.abs(cliffH(x,y)-h1)<4}))return null;
 if(VINES.some(v=>Math.hypot(v.x-c.x,v.y-c.y)<3)||lmSolid(c.x-c.nx*.35,c.y-c.ny*.35)||lmSolid(fx,fy))return null;return{h0,h1}}
/* the ends of a vine (or a face that could have one): the first open tile above its top and at its foot */
function lmVineEnds(v,strict=LMV>=3){
 if(strict){
  const h0=v.h0??v.h0o??v.lv*CTH,h1=v.h1??v.h1o??(v.lv+(v.tall||1))*CTH;
  const end=(h,sign)=>{for(const d of [.4,.55,.8,1.1,1.4,1.75]){
   const k=lmTk(v.x+v.nx*d*sign,v.y+v.ny*d*sign);
   if(Math.abs(CTHt[k]-h)<6&&walk(k%N+.5,(k/N|0)+.5))return k}
   return -1};
  const a=end(h1,-1),b=end(h0,1);return a>=0&&b>=0?[a,b]:null}
 const t=[.4,.7,1,1.3].map(d=>[v.x-v.nx*d,v.y-v.ny*d]).find(([x,y])=>walk(x,y)),f=[.55,.8,1.1,1.4].map(d=>[v.x+v.nx*d,v.y+v.ny*d]).find(([x,y])=>walk(x,y));return t&&f?[lmTk(...t),lmTk(...f)]:null}
/* new worlds (LMV 2): a lookout or rookery only goes where you can get to it: on ground joined to the low ground by
   walking (ramps), by vines, or by faces lmReach could put a vine on. The ground is split into pieces once (union-find
   over the tiles), and LMRCH(x,y) says whether a spot's piece is joined to low ground */
let LMRCH=null;
function lmReachMap(){if(!PHG||!CTHt)return null;const n=N*N,par=new Int32Array(n);for(let k=0;k<n;k++)par[k]=k;
 const fd=k=>{while(par[k]!==k){par[k]=par[par[k]];k=par[k]}return k},un=(a,b)=>{a=fd(a);b=fd(b);if(a!==b)par[a]=b};
 const ok=new Uint8Array(n);for(let j=1;j<N-1;j++)for(let i=1;i<N-1;i++)if(walk(i+.5,j+.5))ok[j*N+i]=1;
 for(let j=1;j<N-1;j++)for(let i=1;i<N-1;i++){const k=j*N+i;if(!ok[k])continue;if(ok[k+1]&&Math.abs(CTHt[k]-CTHt[k+1])<=26)un(k,k+1);if(ok[k+N]&&Math.abs(CTHt[k]-CTHt[k+N])<=26)un(k,k+N)}
 for(const v of VINES){const e=lmVineEnds(v);if(e)un(e[0],e[1])}
 for(const c of CLS)if(lmVineFace(c,null)){const e=lmVineEnds(c);if(e)un(e[0],e[1])}
 const low=new Uint8Array(n);for(let k=0;k<n;k++)if(ok[k]&&CTHt[k]<CTH*.5)low[fd(k)]=1;
 return(x,y)=>{const k=lmTk(x,y);if(ok[k])return!!low[fd(k)];for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,-1],[1,-1],[-1,1]]){const q=lmTk(x+dx,y+dy);if(ok[q])return!!low[fd(q)]}return false}}
/* every lookout (and rookery) must be one you can get to (dg322, Tavis: a spire on a second level with no way up was no
   use). From its foot, walk out the way the player can (no step of more than 26 between tiles, so up ramps but not up
   faces; existing vines count both ways): if that never reaches the low ground, a vine is put on a face of that high
   ground, one level tall, foot on open ground, top on the same ground the spire stands on. Then again from there, until
   it connects (two levels: two vines), at most 4. Nothing is moved, so saved worlds still line up */
function lmReach(sites=LMS,strict=LMV>=3){if(!PHG||!CTHt)return;const lowH=CTH*.5,st=new Map();
 /* a vine joins the first open tile above its top to the first open tile at its foot (both ways) */
 const link=v=>{const e=lmVineEnds(v,strict);if(!e)return;const[a,b]=e;(st.get(a)||st.set(a,[]).get(a)).push(b);(st.get(b)||st.set(b,[]).get(b)).push(a)};for(const v of VINES)link(v);
 const ok=k=>walk(k%N+.5,(k/N|0)+.5);
 const fill=seeds=>{const seen=new Set(),q=[];for(const k of seeds)if(ok(k)&&!seen.has(k)){seen.add(k);q.push(k)}
  for(let h=0;h<q.length;h++){const k=q[h];if(CTHt[k]<lowH)return{low:1,seen};if(seen.size>60000&&!strict)return{low:1,seen};const i=k%N,j=k/N|0;
   for(let dj=-1;dj<=1;dj++)for(let di=-1;di<=1;di++){if(!di&&!dj)continue;const ni=i+di,nj=j+dj;if(ni<1||nj<1||ni>N-2||nj>N-2)continue;const nk=nj*N+ni;if(seen.has(nk)||!ok(nk)||Math.abs(CTHt[k]-CTHt[nk])>26)continue;
    if(di&&dj&&(!ok(j*N+ni)||!ok(nj*N+i)))continue;seen.add(nk);q.push(nk)}
   const E=st.get(k);if(E)for(const nk of E)if(!seen.has(nk)&&ok(nk)){seen.add(nk);q.push(nk)}}
  return{low:0,seen}};
 let added=0;for(const L of sites){if(L.t!=='look'&&L.t!=='rook')continue;
  /* On Apex, start on the actual nest tile. A tile below the lip can be two steps
     away horizontally but on the wrong side of a cliff. */
  const apex=L.isl===4&&L.t==='rook';
  const seeds=apex?[lmTk(L.x,L.y)]:[];if(!apex)for(let a=0;a<16;a++)for(const r of[1.6,2.2,2.9]){const x=L.x+Math.cos(a*PI/8)*r,y=L.y+Math.sin(a*PI/8)*r;if(walk(x,y))seeds.push(Math.floor(y)*N+Math.floor(x))}
  L.rc=0;for(let tries=0;tries<=4;tries++){const R=fill(seeds);if(R.low){L.rc=tries+1;break}if(tries===4)break;
   /* a face whose top is on this ground: the lowest foot first, then the nearest the spire */
   let best=null,bs=1e9;for(const c of CLS){const f=lmVineFace(c,R.seen,strict);if(!f)continue;const{h0,h1}=f;
    const sc=h0*10+Math.hypot(c.x-L.x,c.y-L.y);if(sc<bs){bs=sc;best={c,h0,h1}}}
   if(!best){logEv('lookout '+L.nm+': no face for a vine, it may be out of reach');break}
   const{c,h0,h1}=best,v={c,x:c.x,y:c.y,nx:c.nx,ny:c.ny,h0,h1,lk:1};VINES.push(v);c.vine=v;added++;link(v)}}
 if(added)logEv('lookouts: '+added+' vines added so each can be reached')}
/* Check the finished world, not the coarse layout map above. The latter intentionally stays
   unchanged so a save's landmark ids, positions and generated prop indices still line up.
   A half-tile route must have continuous standing room, and vines must connect their real
   grab/step-off positions, not merely the tiles nearest a wall. Only add vines on a proven
   route to low ground; search even if the old check gave the site rc=1. */
function lmVerifyRoutes(sites=LMS){
 if(!PHG||!CTHt)return;
 const n=2*N,low=CTH*.14,steps=[[1,0],[-1,0],[0,1],[0,-1]],key=(x,y)=>Math.floor(y*2)*n+Math.floor(x*2),
  xy=k=>[(k%n+.5)/2,(Math.floor(k/n)+.5)/2];
 /* The same body clearance and prop radii as walking. A conservative route never uses
    the hidden cliff band, jumping, swimming or a one-way drop as a shortcut. */
 const stand=(x,y)=>{if(x<1||y<1||x>N-1||y>N-1||!canStand(x,y,.22))return false;
  const i=Math.floor(x),j=Math.floor(y);
  for(let v=j-2;v<=j+2;v++)for(let u=i-2;u<=i+2;u++)for(const p of pg[v*N+u]||[]){
   let r=solidR(p);if(!r)continue;if(p.k==='tree'||p.k==='palm')r*=.55;
   const[a,b]=cpt(p,x,y);if(Math.hypot(x-a,y-b)<r+.22)return false}
  return true};
 const segment=(x,y,X,Y)=>{let h=cliffH(x,y);const m=Math.max(1,Math.ceil(Math.hypot(X-x,Y-y)/.125));
  for(let i=1;i<=m;i++){const a=x+(X-x)*i/m,b=y+(Y-y)*i/m,H=cliffH(a,b);if(!stand(a,b)||Math.abs(H-h)>7)return false;h=H}return true};
 const attach=(x,y)=>{const a=[];if(!stand(x,y))return a;
  for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){const k=key(x+i*.5,y+j*.5),[X,Y]=xy(k);if(segment(x,y,X,Y))a.push(k)}return a};
 /* At the foot the actual climb code allows entry at sd < .9 and lands at
    the first standable point of .5/.65/.85 on descent. Require that point. */
 const foot=v=>{for(const d of [.5,.65,.85]){const x=v.x+v.nx*d,y=v.y+v.ny*d;
  if(pStand(x,y)){if(Math.abs(cliffH(x,y)-v.h0)>=6)return[];return attach(x,y)}}return[]};
 const ends=v=>{const t=vineTop(v);if(!t)return null;const a=attach(t.x,t.y),b=foot(v);return a.length&&b.length?[a,b]:null};
 const links=new Map(),potential=new Map();
 const link=(map,a,b,v)=>{for(const k of a){let L=map.get(k);if(!L)map.set(k,L=[]);for(const q of b)L.push({q,v})}};
 for(const v of VINES){const e=ends(v);if(e){link(links,e[0],e[1],v);link(links,e[1],e[0],v)}}
 /* Only consider cliff faces near the explored high ground. This avoids
    scanning every wall in a large world to repair one isolated plateau. */
 const tested=new Set();
 const prepare=k=>{const[x,y]=xy(k);for(let j=Math.max(0,Math.floor((y-3)/8));j<=Math.min(CLW-1,Math.floor((y+3)/8));j++)
  for(let i=Math.max(0,Math.floor((x-3)/8));i<=Math.min(CLW-1,Math.floor((x+3)/8));i++)
   for(const c of CLB[j*CLW+i]){if(tested.has(c)||Math.abs(c.x-x)>3||Math.abs(c.y-y)>3)continue;tested.add(c);
    if(c.side||c.back||c.vine||Math.hypot(c.bx-c.ax,c.by-c.ay)<.7||rampZone(c.x,c.y))continue;
    const h0=c.h0o??c.lv*CTH,h1=c.h1o??c.lv*CTH+CTH*(c.tall||1);if(h1-h0>CTH*1.5||h1-h0<CTH*.5)continue;
    const v={c,x:c.x,y:c.y,nx:c.nx,ny:c.ny,h0,h1,lk:1},e=ends(v);if(e){link(potential,e[0],e[1],v);link(potential,e[1],e[0],v)}}};
 /* Walk out from the landmark to low ground. Existing vines cost no new
    construction; expand across a possible vine only when ordinary routes
    are exhausted. Remember the vine chain so dead ends never modify the map. */
 const search=(seeds,repair)=>{const seen=new Map(),Q=[];
  const add=(k,chain)=>{if(!seen.has(k)){seen.set(k,chain);Q.push(k)}};for(const k of seeds)add(k,[]);
  let h=0,front=0;
  for(;;){
   for(;h<Q.length;h++){const k=Q[h],[x,y]=xy(k),chain=seen.get(k);if(land(x,y)&&cliffH(x,y)<low)return chain;
    for(const[dx,dy]of steps){const q=k+dx+dy*n;if(!seen.has(q)&&segment(x,y,x+dx*.5,y+dy*.5))add(q,chain)}
    for(const e of links.get(k)||[])add(e.q,chain)}
   if(!repair)return null;
   const end=Q.length;for(let i=front;i<end;i++)prepare(Q[i]);for(;front<end;front++){const k=Q[front],chain=seen.get(k);for(const e of potential.get(k)||[]){
    if(!seen.has(e.q)&&chain.length<4)add(e.q,chain.includes(e.v)?chain:chain.concat(e.v))}}
   if(Q.length===end)return null
  }};
 let added=0;
 for(const L of sites){if(L.t!=='look'&&L.t!=='rook')continue;
  /* A lookout must actually connect to its own climbing vine, not to a
     lower tile on the other side of the surrounding cliff. */
  const v=L.t==='look'?SVINES.find(v=>v.spire.lm===L.id):null;
  const find=seeds=>{let route=search(seeds,false);if(!route&&seeds.length)route=search(seeds,true);return route};
  let route=find(v?foot(v):attach(L.x,L.y));
  if(!route&&v){
   /* The spire itself can face a drop even on a reachable plateau. Turn
      only that prop in place, in deterministic increments, to put the
      climbing vine on a safe approach. Leave the site's id/position alone. */
   const p=v.spire,ang=p.ang,old={x:v.x,y:v.y,nx:v.nx,ny:v.ny,h0:v.h0,tx:v.tx,ty:v.ty};
   const aim=a=>{p.ang=a;const b=lmPt(p,17,0),t=lmPt(p,5,0);
    Object.assign(v,{x:b[0],y:b[1],nx:Math.cos(a),ny:Math.sin(a),h0:gz(b[0],b[1]),tx:t[0],ty:t[1]})};
   for(let i=1;i<=8&&!route;i++)for(const s of [1,-1]){aim(ang+s*i*PI/8);if(Math.abs(v.h0-gz(p.x,p.y))<6)route=find(foot(v));if(route)break}
   if(!route){p.ang=ang;Object.assign(v,old)}
  }
  L.rc=route?1:0;
  if(!route){logEv('landmark '+L.nm+': no verified route to low ground');continue}
  for(const v of route){if(v.c.vine)continue;const e=ends(v);if(!e)continue;VINES.push(v);v.c.vine=v;link(links,e[0],e[1],v);link(links,e[1],e[0],v);added++}
 }
 if(added)logEv('landmark routes: '+added+' verified access vines added')
}
/* more lookouts, spread out so that between them their views cover most of the land. One at a time, each goes where it
   would show the most land no lookout shows yet (counted on a coarse grid; where you start counts as seen, a little way
   round), on the highest open ground in that spot. Stops at the cap for the world's size, or when another would show
   little new */
const LXN={small:3,medium:4,large:5,xl:7,s1:1,m1:2,l1:3}[WSIZE]||3;
function lmMoreLooks(LR,far,name){const R=Math.round(46*Math.pow(WSC,.7)),c=Math.max(4,Math.round(R/6)),G=Math.ceil(N/c),land=new Uint8Array(G*G),seen=new Uint8Array(G*G);
 for(let j=0;j<G;j++)for(let i=0;i<G;i++){let n=0;for(let v=0;v<3;v++)for(let u=0;u<3;u++){const x=Math.min(N-1,Math.floor((i+(u+.5)/3)*c)),y=Math.min(N-1,Math.floor((j+(v+.5)/3)*c));if(T[y*N+x]&&T[y*N+x]!==1)n++}land[j*G+i]=n>=4?1:0}
 const cover=(x,y,r)=>{const rc=r/c;for(let j=Math.max(0,Math.floor(y/c-rc));j<=Math.min(G-1,Math.ceil(y/c+rc));j++)for(let i=Math.max(0,Math.floor(x/c-rc));i<=Math.min(G-1,Math.ceil(x/c+rc));i++)if(Math.hypot((i+.5)*c-x,(j+.5)*c-y)<r*.9)seen[j*G+i]=1};
 const gain=(x,y)=>{const rc=R/c;let n=0;for(let j=Math.max(0,Math.floor(y/c-rc));j<=Math.min(G-1,Math.ceil(y/c+rc));j++)for(let i=Math.max(0,Math.floor(x/c-rc));i<=Math.min(G-1,Math.ceil(x/c+rc));i++){const k=j*G+i;if(land[k]&&!seen[k]&&Math.hypot((i+.5)*c-x,(j+.5)*c-y)<R*.9)n++}return n};
 cover(START[0],START[1],R*.5);for(const L of LMS)if(L.t==='look')cover(L.x,L.y,R);
 const disc=Math.PI*Math.pow(R*.9/c,2),bad=new Set();
 for(let n=0;n<LXN;n++){const C=[];for(let j=0;j<G;j++)for(let i=0;i<G;i++)if(land[j*G+i]&&!bad.has(j*G+i))C.push([gain((i+.5)*c,(j+.5)*c),i,j]);
  C.sort((a,b)=>b[0]-a[0]);let at=null;
  for(const[g,i,j]of C.slice(0,40)){if(g<disc*.18)break;
   /* the spot: the highest tiles in this cell that a spire fits on, clear of the other landmarks */
   const S=[];for(let v=0;v<c;v+=1)for(let u=0;u<c;u+=1){const x=Math.floor(i*c+u)+.5,y=Math.floor(j*c+v)+.5;if(x<8||y<8||x>N-8||y>N-8||!walk(x,y))continue;S.push([x,y,gz(x,y)])}
   S.sort((a,b)=>b[2]-a[2]);for(const t of S.slice(0,60)){if(!far(t[0],t[1])||LMRCH&&!LMRCH(t[0],t[1]))continue;const an=LR()*TAU;if(lmFit(t[0],t[1],1.5,1.5,an)>=0){at=[t[0],t[1],an];break}}
   if(at)break;bad.add(j*G+i)}
  if(!at)break;lmClear(at[0],at[1],2.4,2.4,at[2],true);cover(at[0],at[1],R);
  const L={id:LMS.length,t:'look',x:at[0],y:at[1],isl:LMV&&crtZone(at[0],at[1])?4:islOf(at[0],at[1]),nm:name('look'),ang:at[2]};LMS.push(L);lmBuild(L,LR)}}
function lmBuild(L,LR){const base={lm:L.id,x:L.x,y:L.y,ang:L.ang},blk=(p,pts,r)=>{for(const[x,z]of pts){const w=lmPt(p,x,z);addProp({k:'lmblk',x:w[0],y:w[1],r})}},add=o=>{const p=addProp(Object.assign({},base,o));LMP.push(p);return p};
 if(L.t==='skel'){const p=add({k:'lmskel',vis:300});blk(p,SKELB,.5)}
 else if(L.t==='tusk'){const off=[[-2.4,-1.3],[1.9,1.7],[2.2,-2.6]],c=Math.cos(L.ang),s=Math.sin(L.ang);
  off.forEach(([u,v],i)=>{const p=add({k:'lmtusk',x:L.x+c*u-s*v,y:L.y+s*u+c*v,ang:LR()*TAU,v:i,vis:160});blk(p,TUSKB,.45)})}
 else if(L.t==='tar'){add({k:'lmtar',ang:LR()*TAU,vis:200})}
 else if(L.t==='spring'){const pl=LMPOOL.find(p=>p.t==='spring'&&Math.hypot(p.x-L.x,p.y-L.y)<1);
  if(pl&&pl.gx!=null){
  /* the geyser: a cone of crust built up round its vent; it steams, and now and then it erupts */
  const g=addProp({k:'therm',gy:1,x:pl.gx,y:pl.gy,v:0,sz:1.15,ph:LR()*9,ang:LR()*TAU,sh:0,rg:0});GEYS.push(g);pl.g=g}}
 else if(L.t==='look'){const ls=lookSt(L.x,L.y),p=add({k:'lmlook',rk:PHG?CLROCK(L.x,L.y):[0,2,1,3,2][ls],ls,vis:320});addProp({k:'lmblk',x:p.x,y:p.y,r:.62});lookMd(p);
  if(ls&&L.nm==='Moss Top')L.nm=['','Frost Top','Ash Top','Dust Top','Lichen Top'][ls];
  /* its vine: up the +x face from the foot (h0) to the cap (h1); at the top you stand on the cap (tx, ty) */
  const b=lmPt(p,17,0),t=lmPt(p,5,0),c=Math.cos(L.ang),s=Math.sin(L.ang),g=gz(L.x,L.y);
  SVINES.push({x:b[0],y:b[1],nx:c,ny:s,h0:gz(b[0],b[1]),h1:g+LOOKT/HU,spire:p,tx:t[0],ty:t[1]})}
 else if(L.t==='rook'){const p=add({k:'lmrook',eg:ROOKE.slice(),egD:1,qe:1,qeD:0,vis:180});ROOKS.push(p)}}
const ROOKE=[2,3,1,2];

/* ---------- drawing (propM) ---------- */
function lmDraw(p,W){switch(p.k){
 case'lmskel':if(MD.lmskel)pushM(MD.lmskel,0,-1,0,W,p.ang);break;
 case'lmtusk':if(MD.lmtusk)pushM(MD.lmtusk,p.v%3,-1,0,W,p.ang);break;
 case'lmlook':{const q=lookMd(p);if(q){pushM(q[0],q[1],-1,0,W,p.ang);shadow(p.x,p.y,gz(p.x,p.y),26)}}break;
 case'lmtar':if(MD.lmtar)pushM(MD.lmtar,0,-1,0,W,p.ang);tarBubs(p);break;
 case'lmrook':if(MD.lmrook){pushM(MD.lmrook,0,-1,0,W,p.ang);if(MD.egg){const c=Math.cos(p.ang),s=Math.sin(p.ang);
  ROOKN.forEach(([x,z],i)=>{const n=Math.min(3,rookEggs(p,i));if(i===QEGG_N&&qeggHere(p)&&MD.qegg){SCL=1.3;pushM(MD.qegg,0,-1,0,[W[0]+c*x-s*z,W[1]+3.2,W[2]+s*x+c*z],0);SCL=1}
   for(let e=0;e<n;e++){const a=e/3*TAU+i,u=x+Math.cos(a)*(n>1?4:0),v=z+Math.sin(a)*(n>1?4:0);
   SCL=1.3;pushM(MD.egg,0,-1,0,[W[0]+c*u-s*v,W[1]+3.4,W[2]+s*u+c*v],a);SCL=1}})}}break}}

/* ---------- in play ---------- */
CAUSE.tar='Swallowed by the tar pit.';CAUSE.scald='Scalded in a hot spring.';
/* the map round x,y uncovered out to R tiles */
function fogReveal(x,y,R){if(!FOG.seen)FOG.seen=new Uint8Array(N*N);const S=FOG.seen;
 for(let j=Math.max(0,Math.floor(y-R));j<=Math.min(N-1,Math.ceil(y+R));j++)for(let i=Math.max(0,Math.floor(x-R));i<=Math.min(N-1,Math.ceil(x+R));i++){const d=Math.hypot(i+.5-x,j+.5-y)/R;if(d>=1)continue;
  const v=Math.min(255,Math.round((1-d)*4*255)),k=j*N+i;revealTile(S,k,v)}}
let lmT=0,lmCT=0;const ROOKT=new Map(),LURE=new Map();
/* you in a pool (called from the player's update while in water): in the tar you're held fast, struggling, and it pulls
   you under bit by bit; in the spring the warm shallows soak the cold out of you, but the deep water over the vent
   scalds */
function poolPlayer(dt,wet,dep,moving){P.tarW=0;if(!wet||!P.alive||P.riding||P.mnt){P.inTar=0;P.soak=0;P.tarT=0;return}
 if(tarAt(P.x,P.y)){P.tarW=1;P.tarT=(P.tarT||0)+dt;P.sta=Math.max(0,P.sta-dt*(moving?14:5));if(!P.inTar){P.inTar=1;ftext(P.x,P.y-.3,'Stuck in the tar!','#d8c8a8',30)}
  if(P.tarT>4)hurtP(dt*(P.sta>0?3:9),'tar');if(R()<dt*3)puff(P.x,P.y,'dust');return}
 P.inTar=0;P.tarT=0;
 if(springAt(P.x,P.y)){if(dep>1.2){if(!P.scaldW){P.scaldW=1;ftext(P.x,P.y-.3,'Scalding!','#ff9a6a',34)}hurtP(dt*16,'scald');return}
  P.scaldW=0;if(!P.soak){P.soak=1;ftext(P.x,P.y-.3,'Warm water','#ffc27a',34);DID().soak=1}P.warmT=Math.max(P.warmT||0,90);P.chill=Math.max(0,(P.chill||0)-dt/2);
  if(!P.ex)P.sta=Math.min(restCap(),P.sta+dt*12);if(P.hp<restCap())P.hp=Math.min(restCap(),P.hp+dt*.6)}else P.soak=0}
function lmTick(dt){if(state!=='play'||!P||!LMS.length)return;edgeTick(dt);storyTick(dt);
 for(const p of LMPOOL)if(p.t==='spring'&&Math.abs(p.x-P.x)<30&&Math.abs(p.y-P.y)<30){if(R()<dt*6){const a=R()*TAU,r=Math.sqrt(R())*p.r*.9;steam(p.x+Math.cos(a)*r,p.y+Math.sin(a)*r,3,.8)}
  for(const s of p.sub)if(R()<dt*1.5)steam(s.x+(R()-.5)*s.r,s.y+(R()-.5)*s.r,2,.6)}
 for(const g of GEYS)geyserTick(g,dt);
 if(lmCT>0&&(lmCT-=dt)<=0)$('lmCard').classList.remove('on');
 if((lmT-=dt)>0)return;lmT=.5;
 for(const L of LMS)if(!lmGot(L.id)&&Math.hypot(P.x-L.x,P.y-L.y)<(L.t==='volc'?(VOLC?VOLC.rb+9:18):L.t==='life'?14:L.t==='skel'?11:L.t==='look'?7:L.t==='tar'||L.t==='spring'?9:8.5))lmFound(L);
 /* now and then an animal comes to a pool's edge: the tar takes it; at the spring it slips into the deep water */
 for(const p of LMPOOL){const d=Math.hypot(P.x-p.x,P.y-p.y);if(d>48)continue;const t=LURE.get(p);if(t==null){LURE.set(p,now+20+R()*20);continue}
  if(now>t){LURE.set(p,now+(p.t==='tar'?110+R()*140:240+R()*240));poolLure(p)}}
 for(const p of ROOKS)rookTick(p);
 /* (an apex that only wandered off and despawned is not dead: apexDied marks a real kill) */}
function lmFound(L){if(lmGot(L.id))return;(P.lmF||(P.lmF=[])).push(L.id);fogReveal(L.x,L.y,12);logEv('found '+L.nm);discover();/* (a tar pit unlocks its recipes) */
 const c=$('lmCard');c.querySelector('.k').textContent=LMT[L.t].what+' on '+ISLN[L.isl];c.querySelector('h3').textContent=L.nm;c.classList.add('on');lmCT=4.5;
 nSnd('open_close_map',.45);if(typeof featCheck==='function')featCheck()}

/* a wisp of steam (the big soft puffs, in white) */
function steam(x,y,z,s=1){const l=(2.2+R()*1.2)*s;parts.push({x,y,z,vx:Math.cos(WX.wd||0)*(WX.wind||0)*.3+(R()-.5)*.08,vy:Math.sin(WX.wd||0)*(WX.wind||0)*.3+(R()-.5)*.08,vz:8+R()*4,g:1,lf:R()*9,l,L:l,pf:'steam',pt:1})}
/* the geyser: quiet for a minute or two (steaming), then a few seconds' rumble and boiling at the vent, then it erupts:
   a column of scalding water and steam four or five tiles high for six seconds, rain falling round it. g.er: erupting
   (seconds left), g.gt: until the next */
/* a geyser erupts for GEY_T seconds; its roar (Tavis's recording, sfx/n/geyser.mp4: a 1.5 s rumble, the gush, then a
   fade) starts 1.5 s ahead so the gush lands as the column goes up */
const GEY_T=6.2,GEY_V=.9;
function geyserTick(g,dt){const near=Math.abs(g.x-P.x)<40&&Math.abs(g.y-P.y)<40;if(g.gt==null)g.gt=30+R()*40;
 if(g.er>0){g.er-=dt;if(near){for(let i=0;i<Math.round(dt*160);i++){const sp=R()<.7?.35:.9;parts.push({x:g.x+(R()-.5)*.25,y:g.y+(R()-.5)*.25,z:14,vx:(R()-.5)*sp,vy:(R()-.5)*sp,vz:130+R()*70*(g.er>1?1:g.er),g:75,l:1.4+R()*.8,col:R()<.6?'#e8fbff':'#bfe6ee',s:R()<.5?3:2,pt:1})}
   if(R()<dt*18)steam(g.x+(R()-.5)*.8,g.y+(R()-.5)*.8,30+R()*140,1.6);if(R()<dt*4)shake=Math.max(shake,.06)}
  if(g.er<=0){g.gt=60+R()*70;g.snd=0;if(NET.role==='host')netDirty(g)}}/* (friends' games are told when it's next due) */
 else{g.gt-=dt;if(near&&g.gt<4&&R()<dt*12){burst(g.x,g.y,'#e8fbff',2,10,.3);if(R()<.3)steam(g.x,g.y,10,.8)}if(!g.snd&&g.gt<=1.5){g.snd=1;nSndAt('geyser',g.x,g.y,36,GEY_V)}if(g.gt<=0){g.er=GEY_T;if(near)DID().geyser=1}}}

/* ---------- animals and the pools ---------- */
/* one comes down to the edge as if to drink: the nearest land animal within 28 tiles walks to the shore on its side */
function poolLure(p){let b=null,bd=28;for(const d of dinos){if(!live(d)||d.sp.fly||d.sp.aq||d.baby||d.tame||d.apex||d.pool||d.k==='archelon'||d.k==='bronto'||d.st==='chase'||d.st==='flee')continue;
  const q=Math.hypot(d.x-p.x,d.y-p.y);if(q<bd){bd=q;b=d}}if(!b)return;
 const a=Math.atan2(b.y-p.y,b.x-p.x);for(let r=p.r*.5;r<p.r+4;r+=.2){const x=p.x+Math.cos(a)*r,y=p.y+Math.sin(a)*r;if(land(x,y)&&canStand(x,y,b.r*.7)){b.pool={p,x,y,t:0,go:1};return}}}
/* an animal on its way to a pool, or caught in it (updDino hands it over while d.pool is set): true while it has it */
function poolDino(d,dt){const o=d.pool;o.t+=dt;
 if(o.go){if(d.hurt>0||d.prov>0||d.st==='chase'||d.st==='flee'||o.t>45){d.pool=null;return false}
  const dx=o.x-d.x,dy=o.y-d.y,q=Math.hypot(dx,dy);
  if(q<.35){/* in it goes: a step out into the pool, and it's caught */const a=Math.atan2(o.p.y-d.y,o.p.x-d.x);d.x+=Math.cos(a)*(.7+d.r);d.y+=Math.sin(a)*(.7+d.r);d.ang=a;o.go=0;o.t=0;
   burst(d.x,d.y,o.p.t==='tar'?'#141016':'#c8f0ff',10,8,.5,1);vox(d,'H',40);return true}
  const sp=(d.sp.wsp||1.2)*.9;move(d,dx/q*sp*dt,dy/q*sp*dt);d.ang=Math.atan2(dy,dx);d.mv=true;return true}
 /* caught: it thrashes and calls, sinking; the tar takes a long while, the scalding spring a few seconds */
 const tar=o.p.t==='tar',T=tar?42:4.5,md=MD[d.mdk||d.k]||MD[d.k],D=tar?(md&&md.h||40)/HU*.92*(d.bsz||1)*(1-.32*Math.min(1,Math.max(0,-SDw(d.x,d.y))/1.2))+2:30;/* (its last bit goes under at the end, however tall: dinoM already stands it a little way in) */d.mv=false;d.sink=Math.min(D,o.t/T*D);
 if(R()<dt*(tar?.9:3))d.fl={e:0,x:R()-.5,y:R()-.5,k:.9};if(R()<dt*(tar?.25:.8))vox(d,o.t>T*.7?'D':'H',45);if(R()<dt*2)burst(d.x,d.y,tar?'#141016':'#e8fbff',3,5,.4,1);
 if(o.t>T){d.dead=true;anyDead=true}return true}

/* ---------- the rookery: home of an apex quetzalcoatlus (bigger, far tougher, hunting anyone in its territory) and of a
   few pterodactyls that go for anything coming near their nests. Eggs come back each couple of days ---------- */
function rookTick(p){qeggTick(p);if(dayN>=(p.egD|0)+2){p.egD=dayN;p.eg=p.eg.map((e,i)=>Math.min(ROOKE[i],e+1))}
 const d=Math.hypot(P.x-p.x,P.y-p.y);if(d>70)return;
 if(now>(ROOKT.get(p)||0)){ROOKT.set(p,now+60);
  if(!p.nq&&!P.apexK&&!dinos.some(o=>o.apex&&o.k==='quetz'&&live(o))&&d>14){for(const o of dinos)if(o.k==='quetz'&&!o.apex&&Math.hypot(o.x-P.x,o.y-P.y)>40)o.dead=true;
   const k0=dinos.length;if(spawnGroup('quetz',1,0,[p.x,p.y])&&dinos.length>k0){const q=dinos[dinos.length-1];q.apex=1;q.bsz=1.3;q.hp=q.sp.hp*2.6;q.hx=p.x;q.hy=p.y;q.cx=p.x;q.cy=p.y;q.hun=.8}}
  let n=0;for(const o of dinos)if(o.k==='ptero'&&o.hx!=null&&live(o)&&Math.hypot(o.hx-p.x,o.hy-p.y)<1)n++;
  /* (Apex Island's egg sites keep their own pterodactyls, whatever others are about: 29-apex-island) */
  if(n<3&&d>12){const k0=dinos.length;if(p.nq)ISLSP=1;try{spawnGroup('ptero',3-n,0,[p.x+(R()-.5)*3,p.y+(R()-.5)*3])}finally{ISLSP=0}for(let i=k0;i<dinos.length;i++){dinos[i].hx=p.x;dinos[i].hy=p.y}}}
 for(const o of dinos){if(o.hx==null||!live(o))continue;const h=Math.hypot(o.x-o.hx,o.y-o.hy),pd=Math.hypot(P.x-o.hx,P.y-o.hy);
  if(o.k==='ptero'){if(pd<14&&P.alive)o.prov=12;if(h>16&&o.st==='soar'){o.cx=o.hx;o.cy=o.hy}}
  else if(o.apex){if(pd<24&&P.alive&&dark()<.4){o.hun=1;if(o.cd>2)o.cd=2}if(h>30&&o.st==='soar'&&o.fm==='th'){o.fm='gl';o.gx=o.hx;o.gy=o.hy;o.fmT=45}}}}
/* is x,y at a rookery (pterosaurs choose to land there) */
const rookAt=(x,y)=>ROOKS.length>0&&ROOKS.some(p=>Math.hypot(p.x-x,p.y-y)<7);
function rookAngry(p){let n=0;for(const o of dinos)if((o.k==='ptero'||o.apex&&o.k==='quetz')&&live(o)&&Math.hypot(o.x-p.x,o.y-p.y)<40){o.prov=12;if(o.apex){o.hun=1;o.cd=0}if(n++<2)vox(o,'R',50)}}

/* ---------- the lookout: climbing its vine (vineCheck, climbStep) brings you up onto its cap, where you stand looking
   out (P.perch) until you step back to the vine to climb down ---------- */
function perchOn(v){P.climb=null;P.perch=v;P.x=v.tx;P.y=v.ty;P.jz=v.h1-gz(P.x,P.y);P.jv=0;if(!lmLooked(v.spire.lm))lookOut(v.spire)}
function perchStep(dt,ix,iy,moving){const v=P.perch;P.x=v.tx;P.y=v.ty;P.jz=v.h1-gz(P.x,P.y);P.jv=0;
 if(moving){let[wx,wy]=v2w(ix/16+iy/8,iy/8-ix/16);const q=Math.hypot(wx,wy)||1;wx/=q;wy/=q;turn(P,Math.atan2(wy,wx),dt,10);
  /* toward the vine's side: over the lip and down */if(wx*v.nx+wy*v.ny>.6){P.perch=null;P.climb={v,h:v.h1-1}}}}
function lookOut(p){if(!lmLooked(p.lm))(P.lmR||(P.lmR=[])).push(p.lm);fogReveal(p.x,p.y,Math.round(46*Math.pow(WSC,.7)));const L=LMS[p.lm];if(L)lmFound(L);
 toast('From up here you can see far across '+ISLN[L?L.isl:islOf(p.x,p.y)]);nSnd('open_close_map',.5);DID().look=1;if(typeof featCheck==='function')featCheck();
 if(P.map)setTimeout(()=>{if(state==='play')openMap()},1200)}

/* ---------- the Use button at a landmark (iTarget): only the rookery's eggs ---------- */
/* the tar pit's edge (dg265, story step 3): stand on dry ground beside the tar and dip a stick in; one stick makes one
   tar stick (for the great canoe). Only from the edge: stuck in the tar you've other things to worry about */
function tarEdge(){if(P.swim||P.inTar||P.riding||!LMPOOL.some(p=>p.t==="tar"&&Math.abs(p.x-P.x)<p.r+3&&Math.abs(p.y-P.y)<p.r+3))return null;
 for(let a=0;a<8;a++){const x=P.x+Math.cos(a*PI/4)*.85,y=P.y+Math.sin(a*PI/4)*.85;if(tarAt(x,y))return{a:a*PI/4,x,y}}return null}
function lmTarget(){{const tb=tabNear();if(tb)return{k:'lmtab',p:tb,label:'Look at the stone'}}/* the stone first, whatever you hold (dg306) */{const g=gcTarget();if(g)return g}{const e=tarEdge();if(e)return{k:'lmtar',a:e.a,x:e.x,y:e.y,label:P.inv.wood>0?'Dip stick in tar':'Tar: needs a stick'}}
 {let b=null,bq=.95;for(const p of ROOKS){if(Math.abs(p.x-P.x)>4||Math.abs(p.y-P.y)>4)continue;
  for(let i=0;i<ROOKN.length;i++){const q=i===QEGG_N&&qeggHere(p);if(!q&&!rookEggs(p,i))continue;const w=lmPt(p,ROOKN[i][0],ROOKN[i][1]);const z=Math.hypot(w[0]-P.x,w[1]-P.y);if(z<bq){bq=z;b=q?{k:'lmegg',p,i,q,label:'Take quetzalcoatlus egg'}:{k:'lmegg',p,i,label:'Take pterosaur egg'}}}}if(b)return b}
 if(held()==='gcanoe'&&P.gcanoe>0&&!P.riding)return{k:'gcl',label:'Launch it from a beach'};/* only a hint, when nothing else is here */
 return null}
function lmUse(t){const p=t.p;if(t.k==='lmtab'){tabOpen(p);return}
 if(t.k==='lmtar'){P.ang=t.a;if(!(P.inv.wood>0)){if(now-(P.tarNT||-9)>3){P.tarNT=now;toast('Bring sticks to dip in the tar')}return}
  grab(()=>{if(!(P.inv.wood>0))return;if(room('tstick')<1&&P.inv.wood>1){packFull();return}P.inv.wood--;give('tstick',1);burst(t.x,t.y,'#141016',7,3,.6);
   if(AC&&!muted)sPlay(sPick('ptar',TSTEPS),TSTEPV*vjit(.1),0,pjit('ptar',.06),0,.9);if(!P.tstT){P.tstT=1;toast('A tar stick! Sticky and black.')}});return}
 if(t.k==='lmegg'&&t.q){grab(()=>qeggTake(p),p);return}
 if(t.k==='lmegg'){grab(()=>{if(!(p.eg[t.i]>0))return;if(room('egg')<1){packFull();return}p.eg[t.i]--;give('egg',1);DID().pegg=1;rookAngry(p)},p)}}

/* ---------- on the map ---------- */
/* each landmark found: a little mark in red ochre, as if painted, with its name */
function lmGlyph(g,t,u){g.beginPath();
 if(t==='skel'){g.moveTo(-7,1);g.quadraticCurveTo(0,-5,7,1);for(const x of[-3,0,3]){g.moveTo(x,-2);g.lineTo(x-1,4)}}
 else if(t==='tusk'){g.moveTo(-5,-4);g.quadraticCurveTo(-6,5,3,4);g.quadraticCurveTo(7,3,6,-2)}
 else if(t==='spring'){g.moveTo(-6,3);g.quadraticCurveTo(0,7,6,3);for(const x of[-3,0,3]){g.moveTo(x,1);g.quadraticCurveTo(x-2,-2,x,-4);g.quadraticCurveTo(x+2,-6,x,-8)}}
 else if(t==='look'){g.moveTo(-3,6);g.lineTo(-2,-2);g.lineTo(0,-7);g.lineTo(2,-3);g.lineTo(3,6);g.closePath()}
 else if(t==='tar'){g.moveTo(-6,3);g.quadraticCurveTo(-6,-2,0,-1);g.quadraticCurveTo(6,-2,6,3);g.closePath();g.moveTo(-2,-4);g.arc(-2,-4,1.2,0,TAU);g.moveTo(3,-6);g.arc(2,-6,1,0,TAU)}
 else if(t==='rook'){g.moveTo(-8,-1);g.lineTo(-3,-3);g.lineTo(0,1);g.lineTo(3,-3);g.lineTo(8,-1);g.moveTo(0,1);g.lineTo(0,4)}
 else if(t==='volc'){g.moveTo(-9,6);g.lineTo(-3,-3);g.lineTo(3,-3);g.lineTo(9,6);g.closePath();g.moveTo(0,-5);g.quadraticCurveTo(-3,-8,0,-10);g.quadraticCurveTo(3,-12,1,-15)}
 else if(t==='life'){g.moveTo(0,7);g.lineTo(0,-1);g.moveTo(-3,7);g.lineTo(0,3);g.lineTo(3,7);g.moveTo(6,-5);g.arc(0,-5,6,0,TAU)}
 g.lineCap='round';g.lineJoin='round';g.lineWidth=4.2;g.strokeStyle='#24130a';g.stroke();g.lineWidth=2;g.strokeStyle='#d0753c';g.stroke();
 if(t==='look'||t==='tar'||t==='volc'||t==='life'){g.fillStyle='#d0753c';g.fill()}}
function lmMap(g,at,F){if(!LMS.length||!P)return;const fs=Math.round(13*F);
 /* World settings, Landmarks on map: a ? where each landmark you haven't found yet is, on the part of the map you've seen
    (with Map: Explore, only where you've uncovered it); it stays until you find the landmark (dg303) */
 if(WSET.lmq){const qs=Math.round(20*F);g.font=`700 ${qs}px ${getComputedStyle(document.body).fontFamily}`;g.textBaseline='middle';g.textAlign='center';g.lineJoin='round';
  for(const L of LMS){if(lmGot(L.id)||!seenAt(L.x,L.y))continue;/* only on map you've uncovered (all of it when the map is Revealed) */const[X,Y]=at(L.x,L.y);g.lineWidth=Math.max(3,Math.round(5*F));g.strokeStyle='#24130a';g.strokeText('?',Math.round(X),Math.round(Y));g.fillStyle='#d0753c';g.fillText('?',Math.round(X),Math.round(Y))}
  g.textAlign='left'}
 for(const L of LMS){if(!lmGot(L.id))continue;const[X,Y]=at(L.x,L.y);g.save();g.translate(Math.round(X),Math.round(Y));g.scale(1.3*F,1.3*F);lmGlyph(g,L.t);g.restore();
  g.font=`700 ${fs}px ${getComputedStyle(document.body).fontFamily}`;g.textBaseline='top';g.textAlign='center';g.lineJoin='round';const ty=Math.round(Y+12*F);
  g.lineWidth=Math.max(3,Math.round(4*F));g.strokeStyle='#10261c';g.strokeText(L.nm,Math.round(X),ty);g.fillStyle='#f3d6b0';g.fillText(L.nm,Math.round(X),ty);g.textAlign='left'}}
/* how much of each of the five islands (Apex Island its own, dg304) you have seen: land you could stand on, islets counting with the big island
   they lie by */
let explored=[];
/* Build the island totals once during loading, after restoring any saved fog. */
function initExploration(){
 const S=FOG.seen;LMI=new Uint8Array(N*N).fill(255);
 LMC=ISLS.map(()=>0);explored=ISLS.map(()=>0);
 for(let k=0;k<N*N;k++)if(T[k]&&!BLK[k]){
  const q=islMap(k%N+.5,((k/N)|0)+.5);LMI[k]=q;LMC[q]++;
  if(S&&S[k]>128)explored[q]++}}
function revealTile(S,k,v){
 if(v<=S[k])return;
 if(v>128&&S[k]<=128&&LMI&&LMI[k]<explored.length)explored[LMI[k]]++;
 S[k]=v;FOG.dirty=1}
function islSeen(){return explored.map((v,q)=>LMC[q]?v/LMC[q]:0)}
function mapStats(){const el=$('mapSt');if(!el||!P)return;const f=islSeen(),pc=v=>Math.min(100,Math.floor(v*100+.0001)),seen=f.map((v,q)=>[v,q]).filter(([v])=>v>.002),un=f.length-seen.length;
 const fd=LMS.filter(L=>lmGot(L.id)).length;
 el.innerHTML='<p class="lbl">Explored</p>'+seen.map(([v,q])=>`<div class="mi"><span>${ISLS[q]}</span><b>${v>=.97?'Mapped':pc(v)+'%'}</b></div>`).join('')+
  (un?`<div class="mi dim">${['','One isle','Two isles','Three isles','Four isles'][un]||un+' isles'} not yet found</div>`:'')+
  `<p class="lbl">Landmarks</p><div class="mi"><span>Found</span><b>${fd} of ${LMS.length}</b></div>`}

/* ---------- apex animals: the great quetzalcoatlus of the Screaming Rocks, and one apex T-rex and one apex
   spinosaurus per world (from day 5, a T-rex or spinosaurus that turns up may be the apex). Bigger, much tougher, and
   in their own colours (dark, with green-grey for what was once red: the user found red unrealistic): the object shader swaps each part's colour through a small table (TX.sw, a row per animal),
   patterns included, so no second model is needed. Once killed (by you or anything else) an apex is gone for good:
   P.apexK (quetzalcoatlus), P.apexR (T-rex), P.apexS (spinosaurus) ---------- */
mat('qtzA',['#2a2624','#3c3632','#504842','#665c54','#7c7068'],'#120e0c');
mat('qtzSA',['#4a5446','#5e6a58','#74806c','#8a9682','#a0ac96'],'#141812');
mat('qtzBA',['#8a8478','#b4ae9e','#d8d2c2','#efeadc','#fdfbf4'],'#2a2620');
mat('qtzwA',['#120e0e','#1c1616','#282020','#362c2a','#463936'],'#080606');
mat('qtzbA',['#8a8478','#b4ae9e','#d8d2c2','#efeadc'],'#2a2620');
mat('qtzUA',['#1c201c','#272c26','#333931','#40473d','#4d554a'],'#0a0c0a');
mat('rexA',['#1a1e1a','#252b25','#323a31','#414b3f','#525d4f'],'#070807');
mat('rexSA',['#080908','#0e100e','#141714','#1b1f1b','#232823'],'#030403');
mat('rexBA',['#5e5a54','#7e7870','#a09890','#bcb4aa','#d4ccc0'],'#1a1816');
mat('spinoA',['#101218','#181b24','#232733','#303545','#3e4458'],'#06070a');
mat('spinoSA',['#08090c','#0e1014','#14171d','#1c2028','#252a34'],'#040506');
mat('spinoBA',['#6a675e','#8e8a7c','#b0ab9a','#ccc7b4'],'#1a1914');
/* the apex spinosaurus's sail: near black all over, its bands and blotches the same dark (the red read as blood) */
mat('spsailA',['#0c0a0c','#141014','#1e161c','#2a1e26','#382832'],'#060406');
mat('spsailDA',['#1a201a','#252d24','#313a30','#3e483c','#4b5649'],'#080a08');
const APXS={quetz:1,rex:2,spino:3,raptor:4,terrorbird:5,saber:6,krono:7,elasmo:8},APXM=[{qtz:'qtzA',qtzS:'qtzSA',qtzB:'qtzBA',qtzw:'qtzwA',qtzU:'qtzUA',qtzb:'qtzbA'},{rex:'rexA',rexS:'rexSA',rexB:'rexBA'},
 {spino:'spinoA',spinoS:'spinoSA',spinoB:'spinoBA',spsail:'spsailA',spsailD:'spsailA'}];
const apexF=d=>d.apex&&APXS[d.k]?APXS[d.k]<<12:0;
function apexTex(){const W=MAT.length,nm=[];for(const k in MI)nm[MI[k]]=k;const D=new Uint8Array(W*APXM.length*4);
 for(let s=0;s<APXM.length;s++)for(let m=0;m<W;m++){const t=APXM[s][nm[m]]!=null?MI[APXM[s][nm[m]]]:m,o=(s*W+m)*4;D[o]=t&255;D[o+1]=t>>8;D[o+3]=255}
 return mkTex(W,APXM.length,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,D)}
function apexBind(){if(!TX.sw){TX.sw=apexTex();gl.useProgram(PG.obj.p);if(PG.obj.u.tSw)gl.uniform1i(PG.obj.u.tSw,12)}gl.activeTexture(gl.TEXTURE0+12);gl.bindTexture(gl.TEXTURE_2D,TX.sw)}
/* a T-rex or spinosaurus just spawned: from day 5 it may be this world's apex, if that one still lives */
function apexMaybe(d,k){if(!d||d.k!==k||dayN<5)return;const dead=k==='rex'?P.apexR:P.apexS;if(dead||dinos.some(o=>o.apex&&!o.isl&&o.k===k&&live(o))||R()>.35)return;
 d.apex=1;d.bsz=k==='rex'?1.22:1.2;d.hp=d.sp.hp*2.2;logEv('apex '+k+' appeared');if(Math.hypot(d.x-P.x,d.y-P.y)<60)toast('A great roar: something huge is hunting')}
/* an apex killed, by anything: gone for good in this world */
function apexDied(d){if(!d.apex)return;if(d.isl){apxDied(d);return}if(d.k==='quetz')P.apexK=1;else if(d.k==='rex')P.apexR=1;else if(d.k==='spino')P.apexS=1}
