/* ---------- the story's places (dg246): the volcano is a landmark now (named, marked on the map, found when you come near
   its foot), and the green isle has the Tree of Life: one giant tree, far taller and thicker than any other, that can't
   be cut down. Both are added after everything else the world makes (storyGen, called last in newGame), so a world
   saved before keeps every one of its things in the same place in the list, and its save still lines up: old worlds
   get them too. The ground under the tree is cleared the way the landmarks clear theirs (lmClear: what was there stays
   in the list, just nowhere) */
/* (their names and what they are: in LMT, 23, which the journal reads before this file loads) */
const LIFE_R=2.6;/* the ground it needs, tiles (its roots reach about this far) */
function storyGen(){const r=mkR((WSEED^0x7ee11fe)|0);lifeGen(r);ancGen(mkR((WSEED^0x5a1c0de)|0));tabGen(mkR((WSEED^0x7ab1e75)|0))}
let LIFEP=null;/* the Tree of Life's prop: flyers keep above its crown (canopyAt, 10) */
function lifeGen(r){LIFEP=null;
 if(VOLC){const id=LMS.length;LMS.push({id,t:'volc',x:VOLC.x,y:VOLC.y,isl:2,nm:LMT.volc.nm[(r()*3)|0],ang:0})}
 /* the tree: near the middle of the green isle, on flat jungle or plain well in from the shore, clear of the other landmarks */
 const q=3,s=ISL[q];if(!s)return;const cx=s.x*N,cy=s.y*N,R0=s.r*N;
 const shore=(x,y)=>{let m=12;for(let a=0;a<16;a++){const c=Math.cos(a*PI/8),sn=Math.sin(a*PI/8);for(let d=1;d<m;d++)if(!walk(x+c*d,y+sn*d)){m=d;break}}return m};
 let best=null,bs=-1e9;
 for(const strict of[true,false]){if(best)break;
  for(let t=0;t<2400;t++){const a=r()*TAU,d=Math.sqrt(r())*R0*.75,x=Math.floor(cx+Math.cos(a)*d)+.5,y=Math.floor(cy+Math.sin(a)*d)+.5;
   if(x<10||y<10||x>N-10||y>N-10||islOf(x,y)!==q||lmNoGo(x,y))continue;const b=tile(Math.floor(x),Math.floor(y));if(strict&&b!==3&&b!==2)continue;
   if(LMS.some(L=>Math.hypot(L.x-x,L.y-y)<12)||LMPOOL.some(p=>Math.hypot(p.x-x,p.y-y)<10))continue;
   const n=lmFit(x,y,LIFE_R,LIFE_R,0);if(n<0)continue;const sc=shore(x,y)*2-d/R0*6+(b===3?3:0)-n*.05;if(sc>bs){bs=sc;best=[x,y]}}}
 if(!best)return;const[x,y]=best,ang=r()*TAU,id=LMS.length;
 lmClear(x,y,LIFE_R+1.6,LIFE_R+1.6,0,true);
 const p=addProp({k:'lmlife',lm:id,x,y,ang,vis:560});LMP.push(p);LIFEP=p;
 /* in the way: the trunk, and the buttress roots round it */
 addProp({k:'lmblk',x,y,r:1.55});for(let i=0;i<9;i++){const a=ang+i/9*TAU+.2,w=[x+Math.cos(a)*2.05,y+Math.sin(a)*2.05];addProp({k:'lmblk',x:w[0],y:w[1],r:.32})}
 LMS.push({id,t:'life',x,y,isl:3,nm:LMT.life.nm[(r()*3)|0],ang})}

/* ---------- the ancient forest (dg261): giant old trees spread over the green isle, far taller than the forest round
   them (about twice a broadleaf's height) but well short of the Tree of Life. They are trees like any other (k 'tree',
   kind 'anc'), in groves, so chopping, falling and stumps all work as usual, but: only an axe chops them; every ANC_HITS blows
   give one ancient log; the wood is so hard each blow wears the axe twice; and they never grow back. A fixed number in
   each world: about 20 on the biggest, fewer on smaller ones, with more logs each, so every world holds about ANC_LOGS
   logs in all (the great canoe needs 30). Added after everything else, like the tree, so old saves still line up */
const ANC_HITS=4,ANC_LOGS=60;
function ancGen(r){const q=3,s=ISL[q];if(!s)return;const cx=s.x*N,cy=s.y*N,R0=s.r*N,E0=R0*1.4;
 let land=0;for(let j=Math.max(0,Math.floor(cy-E0));j<Math.min(N,Math.ceil(cy+E0));j++)for(let i=Math.max(0,Math.floor(cx-E0));i<Math.min(N,Math.ceil(cx+E0));i++)if(tile(i,j)&&islOf(i+.5,j+.5)===q)land++;
 if(!land)return;const n=Math.max(8,Math.min(20,Math.round(4+Math.sqrt(land)*.08))),logs=Math.ceil(ANC_LOGS/n);
 const life=LMS.find(L=>L.t==='life'),got=[];
 const shore=(x,y)=>{for(let a=0;a<12;a++){const c=Math.cos(a*PI/6),sn=Math.sin(a*PI/6);for(let d=1;d<=3;d++)if(!walk(x+c*d,y+sn*d))return 0}return 1};
 const ok=(x,y)=>{if(x<10||y<10||x>N-10||y>N-10||islOf(x,y)!==q||lmNoGo(x,y))return false;const b=tile(Math.floor(x),Math.floor(y));if(b!==2&&b!==3)return false;
  if(life&&Math.hypot(life.x-x,life.y-y)<10)return false;if(LMS.some(L=>L!==life&&Math.hypot(L.x-x,L.y-y)<8)||LMPOOL.some(p=>Math.hypot(p.x-x,p.y-y)<6))return false;
  return shore(x,y)&&lmFit(x,y,1.2,1.2,0)>=0};
 /* in groves (dg262): a few clumps of 4-6 giants spread far apart over the isle, so each grove looks like a real old
    forest and you travel from one to the next as they run out */
 const ng=Math.max(2,Math.min(5,Math.round(n/5))),G=[];
 let gap=Math.sqrt(land/ng)*.8;
 for(let pass=0;pass<8&&G.length<ng;pass++,gap*=.75)
  for(let t=0;t<4000&&G.length<ng;t++){const a=r()*TAU,d=Math.sqrt(r())*R0*1.2,x=Math.floor(cx+Math.cos(a)*d)+.5,y=Math.floor(cy+Math.sin(a)*d)+.5;
   if(G.some(g=>Math.hypot(g[0]-x,g[1]-y)<gap)||!ok(x,y))continue;G.push([x,y])}
 const near=(x,y)=>got.some(g=>Math.hypot(g[0]-x,g[1]-y)<2.7);
 /* each grove's share of the trees; what one can't fit goes on to the next, then anywhere */
 let left=n;G.forEach((g,k)=>{let want=Math.round(left/(G.length-k));
  for(let t=0;t<1500&&want>0;t++){const R=2.5+t/1500*5,a=r()*TAU,d=Math.sqrt(r())*R,x=Math.floor(g[0]+Math.cos(a)*d)+.5,y=Math.floor(g[1]+Math.sin(a)*d)+.5;
   if(near(x,y)||!ok(x,y))continue;got.push([x,y]);want--;left--}});
 for(let t=0;t<5000&&left>0;t++){const a=r()*TAU,d=Math.sqrt(r())*R0*1.2,x=Math.floor(cx+Math.cos(a)*d)+.5,y=Math.floor(cy+Math.sin(a)*d)+.5;if(near(x,y)||!ok(x,y))continue;got.push([x,y]);left--}
 for(const[x,y]of got){lmClear(x,y,1.3,1.3,0,false);addProp({k:'tree',ts:'anc',x,y,v:(r()*12)|0,ph:r()*7,sh:0,rg:0,hp:logs*ANC_HITS,sz:.92+r()*.16})}}
mat('abark',['#26140c','#3c2014','#56301c','#704226','#8a5630','#a46c3e'],'#140a06');
mat('aleaf',['#0c2418','#123420','#1a4628','#245a30','#327038','#468846','#62a256'],'#071510');
TRUNKM.add('abark');
/* deep furrows running up the bark, a little wavy */
const ancPat=pc=>{const g=Math.sin(Math.atan2(pc[2],pc[0])*10+vn3(pc[0]*.1,pc[1]*.03,pc[2]*.1)*3);return[null,(g>.55?-.3:g<-.7?.1:0)+(hsh3(pc[0]|0,pc[1]|0,pc[2]|0)-.5)*.1]};
/* (before scaling by 1.75, as the forest trees are) a tall, straight, bare trunk flaring into buttress roots, a few
   limbs high up with a lower tier of leaf clumps, and a wide head of clumps on top, in a deep old green */
function ancM(v,sw,bd=0){const r=mkR(2300+v*29),sc=.95+r()*.12,H=56*sc,lx=(r()-.5)*2.4+bd,lz=(r()-.5)*2.4-bd,top=[lx,H,lz],B='abark',Lf='aleaf',O=[0,0,0];
 tube([[0,-.5,0],[lx*.12,H*.3,lz*.12],[lx*.45,H*.66,lz*.45],top],t=>(3.9-1.9*t)*sc*(1+.7*Math.max(0,1-t/.1)**2),B,1,ancPat);
 for(let i=0;i<6;i++){const a=i/6*TAU+r()*.5,L=(6.5+r()*2.5)*sc,c=Math.cos(a),s=Math.sin(a);tube([[c*1.2,5.5*sc,s*1.2],[c*L*.5,1.5,s*L*.5],[c*L,-.4,s*L]],t=>(2.3-1.8*t)*sc,B,1,ancPat)}
 /* a broken-off limb or two on the bare trunk */
 for(let i=0;i<2;i++){const f=.38+r()*.22,a=r()*TAU,b=lrp(O,top,f);seg(b,add(b,[Math.cos(a)*3.2*sc,1.4,Math.sin(a)*3.2*sc]),.9*sc,B,1,ancPat,.7)}
 const tuft=(c,R)=>{E(c,[R*1.02,R*.7,R],Ry(r()*3),Lf,10,canPat);const nt=Math.round(R/sc*1.3);
  for(let i=0;i<nt;i++){const u=r()*TAU,cy=.95-r()*1.25,sy=Math.sqrt(Math.max(0,1-cy*cy));ball(add(c,[Math.cos(u)*sy*R*.92,cy*R*.64,Math.sin(u)*sy*R*.92]),(1.3+r()*.9)*sc,Lf,10,canPat)}};
 /* the lower tier: three limbs out from high on the trunk, each ending in a clump */
 const off=[sw*.6+bd*.3,0,-sw*.6-bd*.3];
 for(let i=0;i<4;i++){const f=.6+r()*.1,bl=lrp(O,top,f),a=i/4*TAU+r()*.8+v,L=(9.5+r()*2.5)*sc,e=add(bl,[Math.cos(a)*L,4*sc,Math.sin(a)*L]);seg(bl,e,1.3*sc,B,1,ancPat,.75);tuft(add(add(e,off),[0,1.8*sc,0]),(5.4+r()*1)*sc)}
 /* the head */
 const C=add(top,[sw+bd*.6,3*sc,-sw-bd*.6]);
 for(let i=0;i<3;i++){const a=i/3*TAU+r(),e=add(C,[Math.cos(a)*5*sc,-1*sc,Math.sin(a)*5*sc]);seg(lrp(O,top,.9),e,1*sc,B,1,ancPat,.8)}
 for(let i=0;i<4;i++){const a=i/4*TAU+r(),e=add(C,[Math.cos(a)*8*sc,-1.5*sc,Math.sin(a)*8*sc]);seg(lrp(O,top,.86),e,1.1*sc,B,1,ancPat,.8)}
 tuft(add(C,[0,3.8*sc,0]),7.2*sc);for(let i=0;i<7;i++){const a=i/7*TAU+r()*.5,d=(8+r()*2)*sc;tuft(add(C,[Math.cos(a)*d,(r()-.5)*2.6*sc,Math.sin(a)*d]),(5.4+r()*1.4)*sc)}}
LATE.push(()=>{MD.anc=[0,1,2].map(v=>model([...[0,.3,0,-.3].map(s=>big(()=>ancM(v,s),1.75)),...[-3.5,-7,3.5,7].map(b=>big(()=>ancM(v,0,b*.6),1.75))],{blur:1}));MD.astump=model([()=>stumpM(0,'abark',2.8)])});

/* ---------- the Tree of Life's model (model units; a tile is TU, about 22.6; an ordinary tree stands about 50 high). About
   210 high and 190 across: not a big ordinary tree but its own kind (dg247): a huge, fat trunk in warm, pale bark, flaring
   wide at the foot into great roots and gnarled all over with ridges that twist up it; thick limbs fanning out from the
   top like an umbrella; a broad, flat-topped crown in a brighter green than the forest round it; vines hanging from it */
mat('lbark',['#3b2414','#5a3a20','#7c5430','#9c6e40','#ba8a56','#d4a874'],'#1c1008');
mat('lleaf',['#172c12','#203c17','#2c501d','#3b6624','#4e7e2c','#659836','#80ae44'],'#0c180a');/* darker (dg260) */
TRUNKM.add('lbark');
const lifePat=pc=>{const g=Math.sin(Math.atan2(pc[2],pc[0])*9+pc[1]*.06+vn3(pc[0]*.05,pc[1]*.04,pc[2]*.05)*4);return[null,(g>.55?-.32:g<-.6?.12:0)+(vn3(pc[0]*.12,pc[1]*.12,pc[2]*.12)-.5)*.4+(hsh3(pc[0]|0,pc[1]|0,pc[2]|0)-.5)*.08]};
const lifeLeaf=(pc,nc)=>[null,(vn3(pc[0]*.4+5,pc[1]*.4,pc[2]*.4)-.5)*.5+(hsh3(pc[0]*1.7|0,pc[1]*1.7|0,pc[2]*1.7|0)-.5)*.3+(nc[1]<-.25?-.28:nc[1]>.6?.08:0)];/* the grain of the other trees' leaves (canPat) */
function lifeM(dec){const r=mkR(7741),H=118,B='lbark';
 /* the trunk's girth at height y: very wide at the foot, narrowing to the waist, swelling again where the limbs part */
 const rad=y=>{const t=Math.max(0,Math.min(1,y/H));return 30-15*t+16*Math.max(0,1-t/.16)**2+6*Math.max(0,(t-.78)/.22)**2};
 tube([[0,-3,0],[0,H*.35,0],[0,H*.7,0],[0,H+4,0]],t=>rad(t*(H+7)-3)*.82,B,1,lifePat);
 /* ridges: fat strands of wood twisting up round it, so it reads gnarled and old */
 for(let k=0;k<11;k++){const a0=k/11*TAU+r()*.3,tw=(r()-.5)*1.6,pts=[];for(let i=0;i<=7;i++){const t=i/7,y=t*(H+2)-2,a=a0+tw*t;pts.push([Math.cos(a)*rad(y)*.86,y,Math.sin(a)*rad(y)*.86])}
  tube(pts,t=>(7.5-2.5*t)*(1+.5*Math.max(0,1-t/.15)),B,1,lifePat)}
 /* the roots: thick, low and wide, running out from the foot and into the ground */
 for(let k=0;k<9;k++){const a=k/9*TAU+r()*.3,c=Math.cos(a),s=Math.sin(a),L=48+r()*14,P=[[c*24,16,s*24],[c*36,7,s*36],[c*L*.85,2,s*L*.85],[c*L,-2,s*L]];
  tube(P,t=>9-6.5*t,B,1,lifePat);const d=[c,0,s];E([c*30,9,s*30],[13,10,5],fr3(d,[0,1,0]),B,1,lifePat)}
 /* the limbs: nine thick limbs fanning out and up from the top like an umbrella's ribs, each forking twice at the end */
 const tips=[];
 for(let k=0;k<9;k++){const a=k/9*TAU+(r()-.5)*.3,c=Math.cos(a),s=Math.sin(a),o=50+r()*12,m=[c*o*.45,H+18+r()*6,s*o*.45],e=[c*o,H+34+r()*10,s*o];
  tube([[c*8,H-14,s*8],m,e],t=>11-6*t,B,1,lifePat);
  for(const f of[-.35,.35]){const b=a+f,L=o+12+r()*10,q=[Math.cos(b)*L,198-Math.pow(L/100,2)*62-16,Math.sin(b)*L];seg(e,q,3.6,B,1,lifePat,.6);tips.push(q)}}/* (the forks end inside the leaves: dg251) */
 /* the crown (dg253, "blended"): big clumps overlapping so much they merge into one mass, of uneven sizes and at uneven
    heights so the top rises and dips; rough leaf grain (roughLeaf) and many tiny tufts so it reads as leaves, not
    smooth cushions; darker clumps under it */
 const crownY=d=>198-Math.pow(d/100,2)*58;
 const roughLeaf=(pc,nc)=>[null,(vn3(pc[0]*.5+5,pc[1]*.5,pc[2]*.5)-.5)*.55+(hsh3(pc[0]*1.8|0,pc[1]*1.8|0,pc[2]*1.8|0)-.5)*.36+(nc[1]<-.25?-.26:nc[1]>.6?.06:0)];
 /* each clump with lumps about a third its size spread round it (as the forest trees' crowns have), and two or three
    half its size low round its sides, filling the seams between clumps a little (dg256) */
 /* each clump with lumps a third its size round it (as the forest trees' crowns have) and two or three half its size low
    round its sides to fill the seams (dg256); the lumps all much the same size and sunk well into the clump, so they're
    subtle bumps, not warts (dg259); bigger, and sunk deeper to stay subtle (dg260) */
 const clump=(c,R,m)=>{E(c,[R*1.02,R*(.66+r()*.16),R],Ry(r()*3),m,10,roughLeaf);const nt=Math.round(R*.72);
  for(let i=0;i<nt;i++){const u=r()*TAU,cy=.95-r()*1.25,sy=Math.sqrt(Math.max(0,1-cy*cy));ball(add(c,[Math.cos(u)*sy*R*.7,cy*R*.5,Math.sin(u)*sy*R*.7]),R*.42*(.95+r()*.1),m,10,roughLeaf)}
  const nh=2+(r()<.5?1:0);for(let i=0;i<nh;i++){const u=r()*TAU,cy=-.2+r()*.5,sy=Math.sqrt(1-cy*cy);ball(add(c,[Math.cos(u)*sy*R*.64,cy*R*.5,Math.sin(u)*sy*R*.64]),R*.6*(.95+r()*.1),m,10,roughLeaf)}};
 for(let i=0;i<16;i++){const d=Math.sqrt(r())*62,a=r()*TAU;clump([Math.cos(a)*d,crownY(d)-16-r()*6,Math.sin(a)*d],13+r()*8,'leaf')}
 const NC=60;for(let i=0;i<NC;i++){const t=Math.sqrt((i+.5)/NC),d=t*94+(r()-.5)*8,a=i*2.39996+(r()-.5)*.25,R=12+Math.pow(r(),.7)*16;
  clump([Math.cos(a)*d,Math.max(crownY(d)-8,crownY(d)-2+(r()-.5)*18+(R-18)*.4),Math.sin(a)*d],R,'lleaf')}/* (never sagging below the crown: dg253) */
 /* an even ring round the edge, so the rim is continuous and no single clump hangs out below its neighbours */
 for(let k=0;k<18;k++){const a=k/18*TAU+(r()-.5)*.1,d=86+r()*5;clump([Math.cos(a)*d,crownY(d)-3+(r()-.5)*5,Math.sin(a)*d],13+r()*4,'lleaf')}
 /* vines (dg247): hanging from under the crown, some long enough to reach the ground, with leaves along them; and a few
    climbing the trunk */
 for(let k=0;k<22;k++){const a=k/22*TAU+r()*.25,d=34+r()*56,x=Math.cos(a)*d,z=Math.sin(a)*d,y0=140+(1-d/90)*16,y1=k%3===0?-1:30+r()*60,b=(r()-.5)*5,pts=[];
  for(let i=0;i<=4;i++){const t=i/4;pts.push([x+b*Math.sin(t*3),y0+(y1-y0)*t,z+b*.6*Math.cos(t*3)])}
  tube(pts,t=>1.5-.4*t,'leaf',10,canPat);
  for(let i=1;i<=5;i++){const t=i/6+(r()-.5)*.08,q=lrp(pts[Math.floor(t*4)],pts[Math.min(4,Math.floor(t*4)+1)],(t*4)%1);ball(add(q,[(r()-.5)*3,0,(r()-.5)*3]),1.7+r(),'leaf',10,canPat)}}
 /* the vines on the trunk (dg254): the climbing vines' own look (the cliff and lookout vines, 06): two thin stems weaving
    side to side, a small leaf at every step, lying on the bark from the ground up into the crown */
 const outR=y=>rad(y)*.86+7.5*(1-.33*Math.min(1,y/H))+.9;
 for(let k=0;k<6;k++){const a0=k/6*TAU+r()*.4,sd=(r()*97)|0;
  for(const sg of[-1,1]){const pts=[],at=[];for(let y=1;y<=H*.95;y+=2.2){const R0=outR(y),off=(sg*1.6+Math.sin(y*.11+sg+sd%7)*2.2)/R0,a=a0+off;at.push([a,y,R0]);pts.push([Math.cos(a)*R0,y,Math.sin(a)*R0])}
   chain(pts,pts.map(()=>VINER),'vineL',9);
   at.forEach(([a,y,R0],i)=>{const q=hsh3(i+sd,sg+3,5),la=a+(q-.5)*5/R0,lr=R0+.6;E([Math.cos(la)*lr,y+(q-.5)*2,Math.sin(la)*lr],[1.8,1.1,2.4],Rypr(q*3,q-.5,0),'leaf',9)})}}}
LATE.push(()=>{MD.lmlife=model([d=>lifeM(d)])});

/* ---------- the painted stones (dg266, story step 4) ----------
   Ten stone tablets tell the story in pictures, one at a landmark for each chapter. Only the first stands at the start;
   each of the others appears once the one before it has been read. The front of each is a cave painting of what
   happened there; the back is a picture of where the next one stands (no words, no mark on the map). A stone you've
   read is marked on the stone itself (p.rd), so it saves with the world, and in co-op the change goes round like any
   other (the host's world is the story everyone shares). Each player's journal keeps the stones they've read */
const TABN=10,TABP=[],TABAT=['start','skel','spring','look','rook','tar','tusk','volc','life','edge'];
const tabOn=p=>!!p&&(p.ti===0||!!(TABP[p.ti-1]&&TABP[p.ti-1].rd)),storyN=()=>TABP.filter(p=>p.rd).length;
function tabGen(r){TABP.length=0;const used=[];
 /* pool: beside a tar pit or spring, the ground round the pool counts as part of the landmark: only its water is out (dg280) */
 const free=(x,y,loose,pool)=>{if(x<6||y<6||x>N-6||y>N-6||!walk(x,y)||(pool?tarAt(x,y)||springAt(x,y):lmq(x,y))||lmNoGo(x,y))return false;if(used.some(u=>Math.hypot(u[0]-x,u[1]-y)<6))return false;
  if(LMPOOL.some(p=>Math.hypot(p.x-x,p.y-y)<p.r+1.2))return false;if(LIFEP&&Math.hypot(LIFEP.x-x,LIFEP.y-y)<5)return false;
  for(let a=0;a<8;a++){const u=x+Math.cos(a*.785)*1.2,v=y+Math.sin(a*.785)*1.2;if(!walk(u,v)||pool&&(tarAt(u,v)||springAt(u,v)))return false}return loose||pool||lmFit(x,y,.8,.8,0)>=0};
 const ring=(cx,cy,r0,r1,a0,da,loose,pool)=>{for(let t=0;t<900;t++){const a=a0==null?r()*TAU:a0+(r()-.5)*da,d=r0+r()*(r1-r0),x=Math.floor(cx+Math.cos(a)*d)+.5,y=Math.floor(cy+Math.sin(a)*d)+.5;if(free(x,y,loose,pool))return[x,y]}return null};
 /* of a kind with more than one, the one on the main island, else not the Screaming Rocks, nearest the start */
 const pick=t=>{const L=LMS.filter(L=>L.t===t);if(!L.length)return null;const A=L.filter(L=>L.isl===0),B=L.filter(L=>L.isl!==4),C=A.length?A:B.length?B:L;
  return C.slice().sort((a,b)=>Math.hypot(a.x-START[0],a.y-START[1])-Math.hypot(b.x-START[0],b.y-START[1]))[0]};
 const spot=t=>{
  if(t==='start')return ring(START[0],START[1],2.5,5,STARTB?STARTA:null,2.2,1)||ring(START[0],START[1],2,8,null,0,1);
  if(t==='volc')return VOLC?ring(VOLC.x,VOLC.y,VOLC.rb+2,VOLC.rb+8):null;
  if(t==='life')return LIFEP?ring(LIFEP.x,LIFEP.y,6.5,10):null;
  if(t==='edge'){/* the green isle's shore nearest the edge of the world, where the boats left */const s=ISL[3];if(!s)return null;const cx=s.x*N,cy=s.y*N,E0=s.r*N*1.4;let best=null,bd=-1;
   for(let j=Math.max(6,Math.floor(cy-E0));j<Math.min(N-6,cy+E0);j++)for(let i=Math.max(6,Math.floor(cx-E0));i<Math.min(N-6,cx+E0);i++){const x=i+.5,y=j+.5;if(tile(i,j)!==1||islOf(x,y)!==3)continue;
    const d=Math.max(Math.abs(x-N/2),Math.abs(y-N/2));if(d>bd&&free(x,y,1)){bd=d;best=[x,y]}}return best}
  const L=pick(t);if(!L)return null;const pl=(t==='tar'||t==='spring')&&LMPOOL.find(p=>p.t===t&&Math.hypot(p.x-L.x,p.y-L.y)<2);
  if(pl)return ring(pl.x,pl.y,pl.r+1.6,pl.r+4.5,null,0,0,1)||ring(pl.x,pl.y,pl.r+1.2,pl.r+8,null,0,0,1);return ring(L.x,L.y,t==='rook'?7:t==='skel'?5:4.5,t==='rook'?11:8.5)};
 TABAT.forEach((t,i)=>{let at=spot(t);
  /* a world without that place (a small one): somewhere on the main island instead */
  if(!at){const s=ISL[0];at=ring(s.x*N,s.y*N,8,s.r*N*.7)||ring(START[0],START[1],6,20,null,0,1)}if(!at)return;
  const[x,y]=at;used.push(at);lmClear(x,y,.9,.9,0,true);
  TABP[i]=addProp({k:'tablet',ti:i,x,y,ang:TABA+(r()-.5)*.7})})}
/* every stone turns its painted face to the camera (give or take), so you can see there's a painting on it */
const TABA=Math.atan2(.5,.86)-PI/2;
/* the model: an upright slab of warm grey stone, its face painted in red ochre, a few stones round its foot */
mat('tslab',['#5a5048','#746a60','#8e8478','#a89e90','#c2b8a8','#dad2c2'],'#241e18');
const TABMK=[[-4.4,19.6,-4.4,19.6,1.9],[1.6,17.6,1.6,17.6,1.25],[1.6,16.2,1.6,12.8,.6],[0,15.4,3.2,15.4,.5],[1.6,12.8,.6,9.8,.5],[1.6,12.8,2.6,9.8,.5],
 [5.2,15.6,5.2,15.6,1],[5.2,14.6,5.2,12.4,.5],[5.2,12.4,4.6,10.4,.45],[5.2,12.4,5.8,10.4,.45],[-6,7.2,6,7.2,.7],[-5.6,7,-4.4,5,.5],[5.6,7,4.4,5,.5],[-4.4,5,4.4,5,.6]];
const capD=(x,y,[ax,ay,bx,by,w])=>{const dx=bx-ax,dy=by-ay,L2=dx*dx+dy*dy||1e-6,t=Math.max(0,Math.min(1,((x-ax)*dx+(y-ay)*dy)/L2));return Math.hypot(x-ax-dx*t,y-ay-dy*t)-w};
const tabPat=pc=>{const n=(hsh3(pc[0]*.9|0,pc[1]*.9|0,pc[2]*.9|0)-.5)*.22;if(pc[2]>1.1&&TABMK.some(m=>capD(pc[0],pc[1],m)<0))return['ochre',.08+n*.3];return[null,n]};
function tabM(){E([0,8,0],[8.8,8.4,2.4],Rx(-.04),'tslab',1,tabPat);E([0,15.6,-.3],[8.1,9.4,2.3],Rx(-.05),'tslab',1,tabPat);
 for(let i=0;i<5;i++){const a=i/5*TAU+.4,q=hsh3(i,3,7);E([Math.cos(a)*7.6,1,Math.sin(a)*4.4],[2.2+q,1.4+q*.5,2+q*.6],Ry(a),q>.5?'mstone':'stone',2,pc=>[null,(hsh3(pc[0]|0,pc[1]|0,pc[2]|0)-.5)*.2])}}
LATE.push(()=>{MD.tablet=model([big(()=>tabM(),1.5)])});
/* an unread stone in sight glints now and then, so a child spots it */
let tabGl=0;function storyTick(dt){if((tabGl-=dt)>0)return;tabGl=.8;for(const p of TABP)if(p&&!p.rd&&tabOn(p)&&Math.abs(p.x-P.x)<26&&Math.abs(p.y-P.y)<26)burst(p.x+(R()-.5)*.5,p.y+(R()-.5)*.2,'#ffe9a0',2,24,.5)}
/* near one: look at it */
function tabNear(){let b=null,bd=.95;for(const p of TABP){if(!p||!tabOn(p)||Math.abs(p.x-P.x)>2||Math.abs(p.y-P.y)>2)continue;const q=Math.hypot(p.x-P.x,p.y-P.y)-.55-P.r;if(q<bd){bd=q;b=p}}return b}
/* reading one: the stone big on screen, front first; Turn shows the back */
const SBK={},tabBack=k=>SBK[k]||(SBK[k]={id:'sb:'+k,g:'storyb',k:String(k),i:900+(+k),src:{}});
let TB=null;
function tabOpen(p){if(!p||state!=='play')return;faceTo(p);const fresh=!p.rd;p.rd=1;jrSee('s:'+p.ti);
 /* it comes up turned a little, then settles facing you, a touch tilted so you see how thick it is */
 TB={p,fresh,rx:-4,ry:-38,vx:0,vy:0,gx:-7,gy:-14,drag:null,moved:0,last:performance.now()};state='tablet';
 $('tabov').classList.add('on');tabShow();nSnd('ui_select',.4);requestAnimationFrame(tabSpin)}
/* a stone as a picture, painted face and all (the journal's Story pages and grid: dg277) */
const TBU={},tabImg=(ti,side)=>{const k=ti+'|'+(side?1:0);if(TBU[k])return TBU[k];const c=mkC(146,204);tabFace(c,ti,side?1:0);return TBU[k]=c.toDataURL()};
const TBS={},TBC=[[92,84,74],[124,115,102],[150,141,126],[172,163,147],[192,184,167],[210,203,187]];/* pale stone, so the paint stands out (dg267) */
function tabStone(ti,side){const key=ti+'|'+side;if(TBS[key])return TBS[key];const W=146,H=204,cv=mkC(W,H),g=cv.getContext('2d'),im=g.createImageData(W,H),O=im.data,sd=ti*7+side*3+11;
 const C=TBC;
 const inS=(x,y)=>{const u=(x-W/2)/(W/2-4),v=(y-H/2)/(H/2-4),p=v<0?2.2:4.5,n=(vn3(x*.09,y*.09,sd)-.5)*.16+(fHash(x>>1,y>>1,sd)>.93?.05:0);return Math.pow(Math.abs(u),p)+Math.pow(Math.abs(v),p)<1-n};
 const M=new Uint8Array(W*H);for(let y=0;y<H;y++)for(let x=0;x<W;x++)M[y*W+x]=inS(x,y)?1:0;
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const k=y*W+x;if(!M[k])continue;
  const edge=!M[k-1]||!M[k+1]||!M[k-W]||!M[k+W],e2=!M[k-2]||!M[k+2]||!M[k-2*W]||!M[k+2*W],u=(x-W/2)/W,v=(y-H/2)/H;
  let t=3.2+(vn3(x*.05,y*.05,sd+1)-.5)*1.3+(vn3(x*.16,y*.16,sd+2)-.5)*.7-(side?-u:u)*.9-v*1.1;
  /* no rim: the face meets the edge flush (dg271) */const h=fHash(x,y,sd+4);if(h>.975)t+=1;else if(h<.02)t-=1;
  const c=C[Math.max(0,Math.min(5,Math.round(t)))],o=k*4;O[o]=c[0];O[o+1]=c[1];O[o+2]=c[2];O[o+3]=255}
 g.putImageData(im,0,0);
 return TBS[key]=cv}
/* the painting on one face: deep red ochre, solid, a little uneven, with a darker rim, straight on the stone (dg267) */
function tabFace(cv,ti,side){const g=cv.getContext('2d'),e=side?tabBack(ti):JRI['s:'+ti];g.imageSmoothingEnabled=false;g.clearRect(0,0,cv.width,cv.height);g.drawImage(tabStone(ti,side),0,0);
 const w=116,h=160,ox=15,oy=24,M=jrMask(e,w,h)/* the tall painting, filling the stone (dg272) */;if(!M)return;const d=g.getImageData(ox,oy,w,h),D=d.data,sd=ti*5+side+3;
 /* painted as the journal paints (dg273): the outline nibbled and grown in places, the paint a rough wash, thinner here
    and there with the odd bare fleck, the stone showing through a little */
 const M2=M.slice();for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){const i=y*w+x,v=M[i],nb=(M[i-1]>0)+(M[i+1]>0)+(M[i-w]>0)+(M[i+w]>0),q=fHash(x,y,sd);if(!v&&nb&&q>.72)M2[i]=1;else if(v&&nb<4&&q<.22)M2[i]=0}
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x;if(!M2[i])continue;const o=i*4,k=.84+fHash(x>>1,y>>1,sd+5)*.24;let a=.7+fHash(x,y,sd+9)*.26;if(fHash(x,y,sd+13)>.93)a*=.3;
  D[o]=D[o]*(1-a)+150*k*a;D[o+1]=D[o+1]*(1-a)+38*k*a;D[o+2]=D[o+2]*(1-a)+22*k*a}
 g.putImageData(d,ox,oy)}
/* the edge: slices of the stone's outline stacked front to back, in the same stone as the faces (dg270): the same few
   tones, blotches and specks, the noise running through all three directions (along the edge and front to back) so
   the side is mottled like the faces rather than striped; a shade darker, turned from the light; no rim on a slice
   (that read as stacked paper) */
const TBN=22,TBE={};
function tabEdge(ti){if(TBE[ti])return TBE[ti];const st=tabStone(ti,0),W=st.width,H=st.height,A=st.getContext('2d').getImageData(0,0,W,H).data,L=[],sd=ti*7+11;
 for(let n=0;n<TBN;n++){const u=(n+.5)/TBN*2-1,z=n*(W*.16/TBN),cv=mkC(W,H),g=cv.getContext('2d'),d=g.createImageData(W,H),D=d.data;
  for(let k=0;k<W*H;k++){if(!A[k*4+3])continue;const x=k%W,y=(k/W)|0;
   let t=1.9+(vn3(x*.05,y*.05,z*.05+sd+1)-.5)*1.3+(vn3(x*.16,y*.16,z*.16+sd+2)-.5)*.7-(y/H-.5)*1.1-u*u*.4;const h=fHash(x+n*131,y,sd+4);if(h>.975)t+=1;else if(h<.02)t-=1;
   const c=TBC[Math.max(0,Math.min(5,Math.round(t)))];D[k*4]=c[0];D[k*4+1]=c[1];D[k*4+2]=c[2];D[k*4+3]=255}g.putImageData(d,0,0);L.push(cv)}
 return TBE[ti]=L}
function tabShow(){if(!TB)return;const ti=TB.p.ti,R=$('tbRot');tabFace($('tbCv'),ti,0);tabFace($('tbCvB'),ti,1);
 for(const c of[...R.querySelectorAll('.tbs')])c.remove();const L=tabEdge(ti);
 for(let i=0;i<TBN;i++){const c=document.createElement('canvas');c.className='tbs';c.width=L[0].width;c.height=L[0].height;c.getContext('2d').drawImage(L[i],0,0);R.insertBefore(c,$('tbCvB'))}tabLay()}
/* where each layer sits: the thickness is a sixth of the stone's width */
function tabLay(){const R=$('tbRot'),w=R.offsetWidth||200,T=w*.16,S=[...R.querySelectorAll('.tbs')];
 $('tbCv').style.transform=`translateZ(${T/2}px)`;$('tbCvB').style.transform=`rotateY(180deg) translateZ(${T/2}px)`;
 S.forEach((c,i)=>{const u=(i+.5)/S.length*2-1;c.style.transform=`translateZ(${(u*T/2*.97).toFixed(2)}px)`})}/* a straight extrusion: every slice the face's own size, so there's no lip (dg271) */
/* spinning: dragged, flung (it slows to a stop), steered by a stick or the arrows, or eased toward a goal (opening,
   Turn) */
function tabSpin(t){if(state!=='tablet'||!TB)return;const dt=Math.min(.05,(t-TB.last)/1000||0);TB.last=t;
 if(TB.stx||TB.sty){TB.vy=(TB.stx||0)*220;TB.vx=-(TB.sty||0)*160;TB.gx=TB.gy=null}
 if(!TB.drag){if(TB.gy!=null){const k=Math.min(1,dt*6);TB.ry+=(TB.gy-TB.ry)*k;TB.rx+=(TB.gx-TB.rx)*k;if(Math.abs(TB.gy-TB.ry)<.05&&Math.abs(TB.gx-TB.rx)<.05)TB.gx=TB.gy=null}
  else{TB.ry+=TB.vy*dt;TB.rx+=TB.vx*dt;const f=Math.pow(.06,dt);TB.vx*=f;TB.vy*=f}}
 $('tbRot').style.transform=`rotateX(${TB.rx.toFixed(2)}deg) rotateY(${TB.ry.toFixed(2)}deg)`;requestAnimationFrame(tabSpin)}
/* Turn: half round from whichever side is nearest facing you, upright again */
function tabTurn(){if(state!=='tablet'||!TB)return;uiSnd('click');const base=Math.round(TB.ry/180)*180;TB.gy=base+180;TB.gx=0;TB.vx=TB.vy=0}
{const sc=$('tbScene'),ov=$('tabov');
 sc.addEventListener('pointerdown',e=>{if(!TB)return;TB.drag={x:e.clientX,y:e.clientY,t:performance.now()};TB.moved=0;TB.gx=TB.gy=null;TB.vx=TB.vy=0;try{sc.setPointerCapture(e.pointerId)}catch(_){}});
 sc.addEventListener('pointermove',e=>{const d=TB&&TB.drag;if(!d)return;const dx=e.clientX-d.x,dy=e.clientY-d.y,n=performance.now(),dt=Math.max(.008,(n-d.t)/1000);
  TB.ry+=dx*.55;TB.rx-=dy*.55;TB.vy=TB.vy*.5+dx*.55/dt*.5;TB.vx=TB.vx*.5-dy*.55/dt*.5;TB.moved+=Math.abs(dx)+Math.abs(dy);d.x=e.clientX;d.y=e.clientY;d.t=n});
 const up=()=>{if(!TB||!TB.drag)return;if(performance.now()-TB.drag.t>90)TB.vx=TB.vy=0;TB.drag=null};sc.addEventListener('pointerup',up);sc.addEventListener('pointercancel',up);
 addEventListener('resize',()=>{if(state==='tablet')tabLay()})}
function tabClose(){if(state!=='tablet')return;const t=TB;TB=null;state='play';$('tabov').classList.remove('on');hudC.rc=null;
 if(t&&t.fresh&&!P.tabTip){P.tabTip=1;toast('Turn the stone over to see where the next one is!')}}
/* until each is painted (part 2): a placeholder front, and on the back the next place's own journal painting */
for(let i=0;i<TABN;i++){JPIC['st_'+i]=JPIC['st_'+i]||JPIC.st_ph;const nx=TABAT[i+1];JPIC['sb_'+i]=JPIC['sb_'+i]||(nx==='spring'?JPIC.sbx_spring:nx&&nx!=='edge'&&JPIC['l_'+nx]||JPIC.sbx_beach)}
$('tbTurn').addEventListener('click',tabTurn);$('tbClose').addEventListener('click',tabClose);
$('tabov').addEventListener('click',e=>{if(e.target===$('tabov')&&!(TB&&TB.moved>6))tabClose()});
$('jrnl').addEventListener('click',e=>{if(e.target.closest('[data-jturn]')){JST^=1;jrDirty=1;uiSnd('click');jrRender()}});
/* the name of the place the next stone stands at (the landmark of its kind nearest it), for the journal's hint (dg280) */
function tabNextName(i){const t=TABAT[i+1],p=TABP[i+1];if(!t||!p||t==='edge'||t==='start')return'';let b=null,bd=16;
 for(const L of LMS)if(L.t===t){const d=Math.hypot(L.x-p.x,L.y-p.y)-(t==='volc'&&VOLC?VOLC.rb:0);if(d<bd){bd=d;b=L}}return b?b.nm:''}

/* ---------- the Great Canoe (dg288, story step 5) ----------
   Made at the craft bench once the last stone is read (30 ancient logs, 30 tar sticks, 3 mammoth hides, 30 cord, 30
   leather). It goes to the hotbar like the raft. Held on a beach by the sea (not a river), it launches; moored, it is a
   raft prop with gc:1 and its load (lj jerky, lb flatbread, lw full waterskins). It can't be boarded (raftProp skips
   it) until it holds 30 jerky, 30 flatbread and 5 full waterskins; then it rides like a raft, faster (4.2 vs 2.9),
   long and narrow on deck, and it can't be packed up again. The ending (step 6) starts from riding it to the edge */
const gcFull=p=>(p.lj|0)>=30&&(p.lb|0)>=30&&(p.lw|0)>=5;
function gcLaunchSpot(){if(P.swim||P.riding||P.inTar)return null;if(tile(Math.floor(P.x),Math.floor(P.y))!==1)return null;
 const sp=seaSpot();return sp&&isSea(sp[0],sp[1])?sp:null}
function gcTarget(){if(P.riding)return null;
 if(held()==='gcanoe'&&P.gcanoe>0){const sp=gcLaunchSpot();return sp?{k:'gcl',sp,label:'Launch the Great Canoe'}:{k:'gcl',label:'Launch it from a beach'}}
 for(const r of RAFTS)if(r.gc&&!gcFull(r)&&Math.abs(r.x-P.x)<2.2&&Math.abs(r.y-P.y)<2.2&&Math.hypot(r.x-P.x,r.y-P.y)<2)
  return{k:'gcld',p:r,label:'Load the canoe',hint:`Jerky ${r.lj|0}/30 · Flatbread ${r.lb|0}/30 · Waterskins ${r.lw|0}/5`};
 return null}
function gcUse(t){
 if(t.k==='gcl'){if(!t.sp){if(now-(P.gcT||-9)>3){P.gcT=now;toast('Stand on a beach next to the sea to launch it')}return}
  P.gcanoe=Math.max(0,(P.gcanoe|0)-1);addProp({k:'raft',gc:1,lj:0,lb:0,lw:0,x:t.sp[0],y:t.sp[1],ang:t.sp[2],sh:0,rg:0,ph:0});nSnd('place_raft',.7);updInv();hbSync();P.cd=.4;P.raftLock=1;
  if(!P.gcTip){P.gcTip=1;toast('Load it with 30 jerky, 30 flatbread and 5 full waterskins')}return}
 if(t.k==='gcld'){const r=t.p;grab(()=>{let any=0;
   const a=Math.min(30-(r.lj|0),P.inv.jerky|0);if(a>0){P.inv.jerky-=a;r.lj=(r.lj|0)+a;any=1}
   const b=Math.min(30-(r.lb|0),P.inv.flatbread|0);if(b>0){P.inv.flatbread-=b;r.lb=(r.lb|0)+b;any=1}
   /* whole waterskins, full: each takes its 6 drinks with it */
   const w=Math.min(5-(r.lw|0),P.flask|0,Math.floor((P.flaskW|0)/6));if(w>0){P.flask-=w;P.flaskW=Math.max(0,(P.flaskW|0)-w*6);r.lw=(r.lw|0)+w;any=1}
   updInv();hbSync();
   if(gcFull(r)){toast('The Great Canoe is ready! Climb in and sail');nSnd('ui_select',.5)}
   else{const need=[30-(r.lj|0)?`${30-(r.lj|0)} jerky`:'',30-(r.lb|0)?`${30-(r.lb|0)} flatbread`:'',5-(r.lw|0)?`${5-(r.lw|0)} full waterskins`:''].filter(Boolean).join(', ');
    toast(any?`Loaded. It still needs ${need}`:(P.flask|0)&&(r.lw|0)<5&&(P.flaskW|0)<6&&!(P.inv.jerky>0)&&!(P.inv.flatbread>0)?'Fill your waterskins first':`It still needs ${need}`)}},r)}}
/* the model (dg289): an ocean-going double canoe. Two long hulls of the ancient wood (ends swept up, dark hollows), a
   deck of lashed logs between them, a tall mast with a great sail of mammoth hide (three hides sewn together: the
   seams show) on a yard and boom, cord stays fore and aft, and bundles of food lashed on deck. About 3.2 tiles long */
mat('gcin',['#160b06','#1f1009','#2a160c','#361d10'],'#0a0503');
mat('gsail',['#5a4228','#76583a','#93724c','#ad8c60','#c6a676','#dcc092'],'#2a1c0e');
const gcPat=pc=>[null,(Math.sin(pc[0]*.5+vn3(pc[0]*.1,pc[1]*.2,pc[2]*.1)*3)>.7?-.2:0)+(hsh3(pc[0]|0,pc[1]|0,pc[2]|0)-.5)*.1];
const gsPat=pc=>{const sm=Math.abs(((pc[2]+30)%12)-6)<.6?-.3:0,rim=((pc[1]-36)/19)**2+(pc[2]/18)**2>.8?-.25:0,st=hsh3(pc[1]*.8|0,pc[2]*.8|0,3)>.94?-.12:0;return[null,sm+rim+st+(vn3(pc[1]*.12,pc[2]*.12,1)-.5)*.3]};/* three hides sewn together: seams, darker stitched edge */
function gcanoeM(){const Z=11;
 for(const z of[-Z,Z]){E([0,2.6,z],[34,4,5.2],ID,'abark',1,gcPat);E([0,6.1,z],[27,.7,3.4],ID,'gcin',2);
  for(const s of[-1,1]){seg([s*28,4,z],[s*36,9.4,z],2.4,'abark',1,barkPat,.5);ball([s*36.6,10.2,z],1.9,'abark',1)}
  for(const s of[-1,1])seg([-28,6,z+s*4.6],[28,6,z+s*4.6],.8,'band',9)}
 /* the deck: logs across both hulls, lashed */
 for(let x=-18;x<=18;x+=3.6)seg([x,7.2,-Z-3],[x,7.2,Z+3],1.5,'abark',3,barkPat);for(const x of[-19,0,19])seg([x,8.4,-Z-2],[x,8.4,Z+2],.55,'band',9);
 /* mast with a big billowed hide sail across the boat (dg290): thick in the middle so it still reads as a sail from the side */
 seg([4,8,0],[4,60,0],1.3,'abark',4,barkPat);
 E([8.5,36,0],[3.6,19,18],ID,'gsail',5,gsPat);
 seg([5.5,55.5,-20],[5.5,55.5,20],.9,'abark',4,barkPat);seg([5.5,16.5,-19],[5.5,16.5,19],.8,'abark',4,barkPat);
 /* ropes as a chain of short overlapping pieces: one long thin piece tapers and breaks up into dots (dg291) */
 const rope=(a,b)=>{const n=Math.ceil(len(sub(b,a))/3);for(let i=0;i<n;i++)seg(lrp(a,b,i/n),lrp(a,b,(i+1)/n),.42,'band',9,null,1.2)};
 for(const z of[-Z,Z]){rope([4,59,0],[36,10,z]);rope([4,59,0],[-34,10,z])}
 /* the stores: bundles of food and the waterskins, lashed down behind the mast */
 for(const[x,z,r]of[[-10,-5,2.6],[-13,2,2.3],[-8,6,2.1],[-16,-1,2]])E([x,9.6,z],[r,1.8,r*1.1],Ry(x),'leather',6);
 for(const z of[-7,-4.4])E([-4,9.4,z],[1.3,1.6,1.1],ID,'hide',7)}
LATE.push(()=>{MD.gcanoe=model([()=>gcanoeM()])});
/* hotbar and journal icons */
ICONM.gcanoe=()=>{const T=Rx(-.5);for(const z of[-2.2,2.2]){E(mv(T,[0,0,z]),[8,1.3,1.3],T,'abark',1);for(const s of[-1,1])seg(mv(T,[s*6.5,.5,z]),mv(T,[s*8.8,2.4,z]),.7,'abark',1)}seg(mv(T,[1,1,0]),mv(T,[1,12,0]),.45,'abark',2);for(let k=0;k<4;k++)E(mv(T,[1.4,3.4+k*2.2,0]),[.3,1.3,4.6-k*.5],T,'gsail',3)};
ICONM.mhide=()=>{const T=Rx(-.9);E(mv(T,[0,0,0]),[6.4,.6,5],T,'hide',1,pc=>[null,(hsh3(pc[0]*1.5|0,pc[1]*1.5|0,pc[2]*1.5|0)-.5)*.3]);for(const[x,z]of[[5,4],[-5,4],[5,-4],[-5,-4]])E(mv(T,[x,0,z]),[1.8,.5,1.3],T,'hide',2)};
