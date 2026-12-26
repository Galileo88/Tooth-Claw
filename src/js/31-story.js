/* ---------- the story's places (dg246): the volcano is a landmark now (named, marked on the map, found when you come near
   its foot), and the green isle has the Tree of Life: one giant tree, far taller and thicker than any other, that can't
   be cut down. Both are added after everything else the world makes (storyGen, called last in newGame), so a world
   saved before keeps every one of its things in the same place in the list, and its save still lines up: old worlds
   get them too. The ground under the tree is cleared the way the landmarks clear theirs (lmClear: what was there stays
   in the list, just nowhere) */
/* (their names and what they are: in LMT, 23, which the journal reads before this file loads) */
const LIFE_R=2.6;/* the ground it needs, tiles (its roots reach about this far) */
function storyGen(){const r=mkR((WSEED^0x7ee11fe)|0);lifeGen(r);ancGen(mkR((WSEED^0x5a1c0de)|0));tabGen(mkR((WSEED^0x7ab1e75)|0));ancScat(mkR((WSEED^0x5ca77e5)|0));ancForests(mkR((WSEED^0x45f07e5)|0))}/* new generation goes last, so saved props keep their numbers */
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
   give one ancient log; the wood is so hard each blow wears the axe twice; and they never grow back. The original groves have
   about 20 on the biggest, fewer on smaller ones, with more logs each, so the groves supply about ANC_LOGS
   logs (the great canoe needs 30). Added after everything else, like the tree, so old saves still line up */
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
/* lone giants (dg307): besides the groves, ancient trees dotted over the Green isle, standing up out of its thick forest.
   Only in forest (plenty of trees round about), well apart from each other, the groves, the landmarks and the stones.
   They are the same trees as in the groves: they can be chopped for ancient logs too */
function ancScat(r){const q=3,s=ISL[q];if(!s)return;const cx=s.x*N,cy=s.y*N,R0=s.r*N,A=props.filter(p=>p.ts==='anc');if(!A.length)return;
 const hp=A[0].hp,life=LMS.find(L=>L.t==='life'),got=[],want=Math.max(10,Math.min(28,Math.round(A.length*1.4)));
 const trees=(x,y)=>{let n=0;for(let j=Math.floor(y-3.5);j<=y+3.5;j++)for(let i=Math.floor(x-3.5);i<=x+3.5;i++){if(i<0||j<0||i>=N||j>=N)continue;const L=pg[j*N+i];if(L)for(const p of L)if((p.k==='tree'||p.k==='palm')&&p.ts!=='anc'&&Math.hypot(p.x-x,p.y-y)<3.5)n++}return n};
 const ok=(x,y)=>{if(x<10||y<10||x>N-10||y>N-10||islOf(x,y)!==q||lmNoGo(x,y))return false;const b=tile(Math.floor(x),Math.floor(y));if(b!==2&&b!==3)return false;
  if(life&&Math.hypot(life.x-x,life.y-y)<12)return false;if(LMS.some(L=>L!==life&&Math.hypot(L.x-x,L.y-y)<8)||LMPOOL.some(p=>Math.hypot(p.x-x,p.y-y)<6))return false;
  if(A.some(p=>Math.hypot(p.x-x,p.y-y)<8)||got.some(g=>Math.hypot(g[0]-x,g[1]-y)<10)||TABP.some(p=>Math.hypot(p.x-x,p.y-y)<5))return false;
  return trees(x,y)>=6&&lmFit(x,y,1,1,0)>=0};
 for(let t=0;t<9000&&got.length<want;t++){const a=r()*TAU,d=Math.sqrt(r())*R0*1.2,x=Math.floor(cx+Math.cos(a)*d)+.5,y=Math.floor(cy+Math.sin(a)*d)+.5;if(ok(x,y))got.push([x,y])}
 for(const[x,y]of got){lmClear(x,y,1,1,0,false);addProp({k:'tree',ts:'anc',x,y,v:(r()*12)|0,ph:r()*7,sh:0,rg:0,hp,sz:.95+r()*.2})}}
/* Promote a living tree in each wooded patch, preserving prop indices and the other seed streams.
   Existing groves keep their original yield and positions. No giants on the frozen isle. */
function ancForests(r){
 const span=24,cols=Math.ceil(N/span),patches=new Map(),giants=[];
 function eligible(p){
  if(p.k!=='tree'||p.lmc||p.hp<=0||p.ts==='anc'||p.ts==='dead'||p.ts==='spine')return false;
  const b=tile(Math.floor(p.x),Math.floor(p.y));
  return b===2||b===3||b===4||b===5||b===7||b===TALL}
 for(const p of props){
  if(p.ts==='anc'&&!p.lmc&&p.hp>0){giants.push(p);continue}
  if(!eligible(p))continue;
  const cell=Math.floor(p.y/span)*cols+Math.floor(p.x/span);
  if(!patches.has(cell))patches.set(cell,[]);
  patches.get(cell).push(p)}
 const hp=giants[0]?.hp||ANC_HITS*3,original=giants.length;
 function wooded(x,y){
  let count=0;
  for(let j=Math.floor(y-4);j<=y+4;j++)for(let i=Math.floor(x-4);i<=x+4;i++){
   const L=pg[j*N+i];if(!L)continue;
   for(const p of L)if(p.k==='tree'&&p.ts!=='dead'&&(p.x-x)**2+(p.y-y)**2<16&&++count>=6)return true}
  return false}
 const close=(L,x,y,d)=>L.some(p=>(p.x-x)**2+(p.y-y)**2<d*d);
 function safe(x,y){
  return x>=10&&y>=10&&x<=N-10&&y<=N-10&&!frozenZone(x,y)&&
   !close(LMS,x,y,10)&&!close(LMPOOL,x,y,6)&&!close(TABP,x,y,5)&&
   Math.hypot(P.x-x,P.y-y)>=6&&wooded(x,y)&&lmFit(x,y,1,1,0)>=0}
 for(const candidates of patches.values()){
  for(let t=0;t<16&&candidates.length;t++){
   const i=Math.floor(r()*candidates.length),p=candidates[i],{x,y}=p;
   candidates[i]=candidates[candidates.length-1];candidates.pop();
   if(lmNoGo(x,y)||close(giants,x,y,12)||!safe(x,y))continue;
   p.ts='anc';p.hp=hp;p.sz=.95+r()*.2;giants.push(p);break}}
 /* Grow a few of the scattered giants into groves. Try ordinary trees
    too, so forests without a lone giant (including Apex) are eligible.
    Only change existing trunks, after the original seed sequence ends. */
 const groves=[];
 const groveSite=(x,y)=>(crtZone(x,y)||islOf(x,y)!==3)&&safe(x,y);
 function grove(p){
  const {x,y}=p;
  if(close(groves,x,y,32)||!groveSite(x,y))return;
  const group=[p],want=4+Math.floor(r()*3),near=[];
  if(p.ts!=='anc'&&close(giants,x,y,2.7))return;
  for(let j=Math.floor(y-6);j<=y+6;j++)for(let i=Math.floor(x-6);i<=x+6;i++){
   const L=pg[j*N+i];if(!L)continue;
   for(const t of L)if(eligible(t)&&(t.x-x)**2+(t.y-y)**2<=36)near.push(t)}
  while(near.length&&group.length<want){
   const i=Math.floor(r()*near.length),t=near[i];near[i]=near[near.length-1];near.pop();
   if(close(group,t.x,t.y,2.7)||close(giants,t.x,t.y,2.7)||!groveSite(t.x,t.y))continue;
   group.push(t)}
  if(group.length<4)return;
  groves.push(p);
  for(const t of group)if(t.ts!=='anc'){t.ts='anc';t.hp=hp;t.sz=.92+r()*.16;giants.push(t)}}
 for(const p of giants.slice(original))grove(p);
 for(const candidates of patches.values())for(let t=0;t<6&&candidates.length;t++){
  const p=candidates[Math.floor(r()*candidates.length)];if(p.ts!=='anc')grove(p)}}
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
 const free=(x,y,loose,pool)=>{if(x<6||y<6||x>N-6||y>N-6||!walk(x,y)||(pool?poolMk(x,y):lmq(x,y))||lmNoGo(x,y))return false;if(used.some(u=>Math.hypot(u[0]-x,u[1]-y)<6))return false;
  if(LMPOOL.some(p=>Math.hypot(p.x-x,p.y-y)<p.r+1.2))return false;if(LIFEP&&Math.hypot(LIFEP.x-x,LIFEP.y-y)<5)return false;
  for(let a=0;a<8;a++){const u=x+Math.cos(a*.785)*1.2,v=y+Math.sin(a*.785)*1.2;if(!walk(u,v)||pool&&poolMk(u,v))return false}return loose||pool||lmFit(x,y,.8,.8,0)>=0};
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
/* what's painted on each stone, front and back: its story and the next place (JPIC st_, sb_ in 26) boiled down to a few
   thick strokes, since a stone is only about 28 by 38 pixels on screen. [x0,y0,x1,y1,half width] or a dot [x,y,radius],
   in the slab's units: x -6.5 to 6.5, y 3.5 to 23 */
const TABMK=(()=>{
 const zig=(y,x0=-6)=>{const o=[];for(let x=x0,u=0;x<6;x+=2,u^=1)o.push([x,y+u*1.5,x+2,y+(u^1)*1.5,.5]);return o},
  man=(x,y,z=1)=>[[x,y+5.2*z,.95*z],[x,y+4*z,x,y+2*z,.6*z],[x,y+2*z,x-1.1*z,y,.45*z],[x,y+2*z,x+1.1*z,y,.45*z]],
  flake=(x,y)=>[[x-2,y,x+2,y,.4],[x,y-2,x,y+2,.4],[x-1.3,y-1.3,x+1.3,y+1.3,.3],[x-1.3,y+1.3,x+1.3,y-1.3,.3]],
  boat=(y,w=5.2,k=.95)=>[[-w,y+2.6,1-w+1,y+.3,.7],[2-w,y,w-2,y,k],[w-2,y+.3,w,y+2.6,.7]],
  bones=(y=0,up=0)=>[[-6,9+y,-4.2,13+y,.75],[-4.2,13+y,-1.4,15+y,.75],[-1.4,15+y,1.6,14.4+y,.75],[1.6,14.4+y,3.8,17+y,.7],[3.8,17+y,4.8,20.6+y,.65],[4.8,20.8+y,6.4,20.2+y,.75],
   [-4.2,13+y,-4,8.6+y+up,.5],[-2,14.6+y,-1.6,8+y+up,.5],[.3,14.6+y,.7,8.4+y+up,.5]],
  steam=(y=0)=>[[-3.4,8.2+y,3.4,8.2+y,1.6],...[-3.2,0,3.2].flatMap(x=>[[x,11.4+y,x-.9,13.8+y,.6],[x-.9,13.8+y,x+.9,16.6+y,.6],[x+.9,16.6+y,x,19.4+y,.6]])],
  spire=[[0,4.6,0,13.4,1.9],[0,13.4,0,17,1.25]],
  flyer=(y=0)=>[[-6,20.4+y,0,18.4+y,.8],[0,18.4+y,6,20.4+y,.8],[0,18.4+y,1.1,21.8+y,.55]],
  volcano=[[-5.4,5.6,-1.5,14,.8],[5.4,5.6,1.5,14,.8],[-4.4,5.8,4.4,5.8,1],[-3,8,3,8,1.3],[-1.8,10.6,1.8,10.6,1.3],[-1,13,1,13,1],[0,17,1.2],[2.2,19.2,1.5],[-1.5,20.4,1.1],[4.4,16.8,.7]],
  stone=[[5.3,5.2,5.3,7.6,1]];/* the little stone that waits there: only on the backs */
 const shift=(L,dx,k=1)=>L.map(m=>m.length>3?[m[0]*k+dx,m[1],m[2]*k+dx,m[3],m[4]]:[m[0]*k+dx,m[1],m[2]]);/* moved over, to leave room for it */
 const front=[
  [[-3.6,20,3.6,20,1.7],[-1,21.2,1.8,21.2,1.5],[1,18,-.9,15.8,.55],[-.9,15.8,1.1,15.2,.55],[1.1,15.2,-.6,12.6,.55],...zig(8.8),...zig(5.6)],
  [...bones(2,1.4),...man(-3,4.8,.74),...man(.6,4.8,.74),...man(4.2,4.8,.74)],
  [...shift(steam(1.4),0,.66),...man(-4.9,6.4,1.05),...man(4.9,6.4,1.05)],
  [...spire,[0,22.2,.95],[0,21,0,18.4,.6],[0,20.4,2.6,21.4,.45],[-5.4,7.6,-3.8,7.6,.8],[4,10,5.6,10,.8]],
  [...flyer(.9),[-4.8,11.2,-1.8,11.2,.85],[-6,12.6,-4.8,11,.4],[-.6,12.6,-1.8,11,.4],[-4.3,13.7,.85],[-2.2,13.7,.85],
   [2.4,14.2,1.05],[2.2,12.8,1.5,9.8,.7],[1.5,9.8,3.6,8.6,.5],[3.6,8.6,3.2,6.2,.5],[1.5,9.8,-.4,8,.5],[-.4,8,-2.2,8.2,.45],[2.2,12,4.2,11.4,.45],[5.3,12,.95],[-5,5,4.6,5,.35]],
  [[-4.4,7.6,4.4,7.6,1.7],[-2,13,1.4,13.2,1.7],[3.8,14,1.6],[4.4,15,6.2,17.2,.42],[5,13.8,6.6,15,.42],[-3.4,13,-5.8,11.6,.55],[-1.8,11.4,-1.8,9.4,.6],[1.3,11.4,1.3,9.4,.6]],
  [...flake(-3,18),...flake(2.8,19),...man(-4.2,6),...man(0,5.6),...man(4.2,5.2)],
  volcano,
  [[-2.4,19.2,2.4,19.2,2.2],[0,17,0,12.2,.85],[-1.8,12,1.8,12,.5],...boat(6)],
  [[0,20,2.2],...boat(11.4),...man(-1.6,12.2,.7),...man(1.6,12.2,.7),...zig(6)]];
 const back=[[...bones(1),...stone],[...shift(steam(1),-1.4,.82),...stone],[...spire,[0,17,0,20.4,.8],[-1.6,16,-1.9,9,.4],...stone],
  [[-4.6,5.4,1.6,5.4,1.2],[-3.9,7.8,1.2,7.8,1.4],[-3.2,10.2,.8,10.2,1.4],[-3.4,13.4,1.2,13.4,.6],[-4.2,14.6,-3,13.2,.4],[2,14.6,.8,13.2,.4],[-1.8,14.9,.8],[-.2,14.9,.8],...flyer(.9),...stone],
  [[-4,8,1.2,8,1.7],[-2.8,9,-3.6,14.4,.55],[-.6,9,.4,13,.55],[-1.6,17.6,1],[1.8,16.2,.7],[-3.8,19.4,.7],...stone],
  [...[-4.6,.2].flatMap(x=>[[x,5.4,x-.9,9.6,.95],[x-.9,9.6,x+.5,13,.75],[x+.5,13,x+2.8,14.4,.5]]),...flake(-2.8,19),...flake(3.4,18.4),...stone],
  [...shift(volcano,-1.7,.66),...stone],
  [[-3,18,3,18,3],[0,20.6,2.4],[0,15.4,0,5,1.35],[-2.4,4.6,2.2,4.6,.6],...stone],
  [[-2.8,6,-1.8,16,.75],...[[-6,14.4],[-4.6,19],[1,19.4],[2.8,15]].map(([x,y])=>[-1.8,16,x,y,.65]),[4,20,1.7],...zig(3.6,-2).map(m=>[m[0],m[1]-.4,m[2],m[3]-.4,.4]),[1.8,7.6,1.8,9.8,1]],
  [...boat(9,6,1.1),[-3,10.6,-3,14.6,.45],[0,10.6,0,14.6,.45],[3,10.6,3,14.6,.45],[-4.4,14.8,4.4,14.8,.4],[-3,16.4,.7],[0,16.4,.7],[3,16.4,.7],...zig(4.6)]];
 // Smaller than the slab allows, so the drawing has the same clear margin as on the turning stone and in the journal
 // (the pebbles hide the slab's foot). Lines stay about a pixel wide or they'd break up.
 const K=.82,at=y=>14+(y-13.6)*K,fit=L=>L.map(m=>m.length>3?
  [m[0]*K,at(m[1]),m[2]*K,at(m[3]),Math.max(.36,m[4]*K)]:[m[0]*K,at(m[1]),Math.max(.45,m[2]*K)]);
 return[front.map(fit),back.map(fit)]})();
const capD=(x,y,m)=>{if(m.length===3)return Math.hypot(x-m[0],y-m[1])-m[2];const[ax,ay,bx,by,w]=m,dx=bx-ax,dy=by-ay,L2=dx*dx+dy*dy||1e-6,t=Math.max(0,Math.min(1,((x-ax)*dx+(y-ay)*dy)/L2));return Math.hypot(x-ax-dx*t,y-ay-dy*t)-w};
/* (the slab is made 1.5 times bigger after it's shaped, and the paint is laid on at that size) */
const TABSZ=1.5,tabPat=ti=>p0=>{const pc=scl(p0,1/TABSZ),n=(hsh3(p0[0]*.9|0,p0[1]*.9|0,p0[2]*.9|0)-.5)*.22,z=pc[2],s=z<0?1:0;
 /* seen from behind, left and right swap */
 if(Math.abs(z)>.5&&TABMK[s][ti].some(m=>capD(s?-pc[0]:pc[0],pc[1],m)<0))return['ochre',.12+n*.3];return[null,n]};
function tabM(ti){const pat=tabPat(ti),slab=(...a)=>{E(...a,'tslab',1,pat);PR[PR.length-1].hr=2};slab([0,8,0],[8.8,8.4,2.4],Rx(-.04));slab([0,15.6,-.3],[8.1,9.4,2.3],Rx(-.05));
 for(let i=0;i<5;i++){const a=i/5*TAU+.4,q=hsh3(i,3,7);E([Math.cos(a)*7.6,1,Math.sin(a)*4.4],[2.2+q,1.4+q*.5,2+q*.6],Ry(a),q>.5?'mstone':'stone',2,pc=>[null,(hsh3(pc[0]|0,pc[1]|0,pc[2]|0)-.5)*.2])}}
/* ten models, one for each stone, built one at a time */
MD.tablets=[];TABMK[0].forEach((_,ti)=>LATE.push(()=>{MD.tablets[ti]=model([big(()=>tabM(ti),TABSZ)])}));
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
const TBS={},TBK=72,TBC=[[92,84,74],[124,115,102],[150,141,126],[172,163,147],[192,184,167],[210,203,187]];/* pale stone, so the paint stands out (dg267) */
function tabStone(ti,side){const key=ti+'|'+side;if(TBS[key])return TBS[key];const W=146,H=204,cv=mkC(W,H),g=cv.getContext('2d'),im=g.createImageData(W,H),O=im.data,sd=ti*7+side*3+11;
 const C=TBC;
 const inS=(x,y)=>{const u=(x-W/2)/(W/2-4),v=(y-H/2)/(H/2-4),p=v<0?2.2:4.5,n=(vn3(x*.09,y*.09,sd)-.5)*.16+(fHash(x>>1,y>>1,sd)>.93?.05:0);return Math.pow(Math.abs(u),p)+Math.pow(Math.abs(v),p)<1-n};
 const M0=new Uint8Array(W*H);for(let y=0;y<H;y++)for(let x=0;x<W;x++)M0[y*W+x]=inS(x,y)?1:0;
 /* the outline (dg306): rays out from the middle give a smooth outline; the face fills it and reaches a little past it,
    and the side wall (tabEdge) stands right on it, so there is no gap or dark seam where they meet */
 const cx=W/2,cy=H/2,P=side?tabStone(ti,0)._P.map(([x,y])=>[W-x,y])/* the back is seen turned round: the front's outline mirrored */:[];if(!side)for(let k=0;k<TBK;k++){const a=k/TBK*TAU,dx=Math.cos(a),dy=Math.sin(a);let r=0;
  for(let q=1;q<Math.max(W,H);q+=.5){const x=Math.round(cx+dx*q),y=Math.round(cy+dy*q);if(x<0||y<0||x>=W||y>=H||!M0[y*W+x])break;r=q}P.push([cx+dx*(r+.5),cy+dy*(r+.5)])}
 const pc=mkC(W,H),pg2=pc.getContext('2d');pg2.beginPath();P.forEach(([x,y],k)=>{const ex=x+(x-cx)/Math.hypot(x-cx,y-cy)*.6,ey=y+(y-cy)/Math.hypot(x-cx,y-cy)*.6;k?pg2.lineTo(ex,ey):pg2.moveTo(ex,ey)});pg2.closePath();pg2.fill();
 const PA=pg2.getImageData(0,0,W,H).data,M=new Uint8Array(W*H);for(let k=0;k<W*H;k++)M[k]=PA[k*4+3]>100?1:0;
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const k=y*W+x;if(!M[k])continue;
  const edge=!M[k-1]||!M[k+1]||!M[k-W]||!M[k+W],e2=!M[k-2]||!M[k+2]||!M[k-2*W]||!M[k+2*W],u=(x-W/2)/W,v=(y-H/2)/H;
  let t=3.2+(vn3(x*.05,y*.05,sd+1)-.5)*1.3+(vn3(x*.16,y*.16,sd+2)-.5)*.7-(side?-u:u)*.9-v*1.1;
  /* no rim: the face meets the edge flush (dg271) */const h=fHash(x,y,sd+4);if(h>.975)t+=1;else if(h<.02)t-=1;
  const c=C[Math.max(0,Math.min(5,Math.round(t)))],o=k*4;O[o]=c[0];O[o+1]=c[1];O[o+2]=c[2];O[o+3]=255}
 g.putImageData(im,0,0);cv._P=P;/* its outline, for the side wall */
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
/* the edge (dg305): a wall standing round the stone's outline, front face to back, like a real slab's side. It used to be
   22 flat slices stacked front to back, which showed as thin layers with gaps when the stone was turned edge-on. The outline
   is found by rays out from the middle (the stone is round enough for that); each short piece of the wall is a little
   canvas in the same stone as the faces (TBC tones, mottled, specks), the mottling running on round the wall and through
   it, a shade darker, and lit by which way that piece faces (light from the top left) */
const TBE={};
function tabEdge(ti){if(TBE[ti])return TBE[ti];const st=tabStone(ti,0),W=st.width,H=st.height,P=st._P,sd=ti*7+11,TH=Math.round(W*.16);
 const S=[];let cum=0;
 for(let k=0;k<TBK;k++){const a=P[k],b=P[(k+1)%TBK],ex=b[0]-a[0],ey=b[1]-a[1],L=Math.hypot(ex,ey),nx=ey/L,ny=-ex/L,lit=-(nx*-.6+ny*-.8)/* outward normal vs light */;
  const w=Math.max(2,Math.ceil(L+1.5)),cv=mkC(w,TH),g=cv.getContext('2d'),d=g.createImageData(w,TH),D=d.data;
  for(let y=0;y<TH;y++)for(let x=0;x<w;x++){const u=cum+x,z=y;
   let t=2.1+(vn3(u*.05,z*.05,sd+1)-.5)*1.3+(vn3(u*.16,z*.16,sd+2)-.5)*.7-lit*.7;const h=fHash(Math.round(u),z,sd+4);if(h>.975)t+=1;else if(h<.02)t-=1;
   const c=TBC[Math.max(0,Math.min(5,Math.round(t)))],o=(y*w+x)*4;D[o]=c[0];D[o+1]=c[1];D[o+2]=c[2];D[o+3]=255}
  g.putImageData(d,0,0);S.push({cv,mx:(a[0]+b[0])/2,my:(a[1]+b[1])/2,w,a:Math.atan2(ey,ex)});cum+=L}
 return TBE[ti]={S,W,H,TH}}
function tabRead(back){
 if(TB.back===back)return;
 TB.back=back;
 const i=TB.p.ti,[title,story,clue]=STORY[i];
 $('tbHeading').textContent=back?clue:title;
 $('tbText').textContent=back?storyNx(i):story;
 $('tbText').parentElement.scrollTop=0;
}
function tabShow(){if(!TB)return;tabRead(false);const ti=TB.p.ti,R=$('tbRot');tabFace($('tbCv'),ti,0);tabFace($('tbCvB'),ti,1);
 for(const c of[...R.querySelectorAll('.tbs,.tbi')])c.remove();const E=tabEdge(ti);
 /* (dg306 tried plain stone layers just inside the faces: on iPhone they fought the faces for which is in front and flickered; gone, dg308) */
 for(const q of E.S){const c=document.createElement('canvas');c.className='tbs';c.width=q.cv.width;c.height=q.cv.height;c.getContext('2d').drawImage(q.cv,0,0);c._q=q;R.insertBefore(c,$('tbCvB'))}
 R._E=E;tabLay()}
/* where everything sits: the faces a thickness apart (a sixth of the stone's width), the wall pieces standing between them */
function tabLay(){const R=$('tbRot'),w=R.offsetWidth||200,E=R._E,sc=E?w/E.W:1,T=E?E.TH*sc:w*.16;
 $('tbCv').style.transform=`translateZ(${(T/2).toFixed(2)}px)`;$('tbCvB').style.transform=`rotateY(180deg) translateZ(${(T/2).toFixed(2)}px)`;
 for(const c of R.querySelectorAll('.tbs')){const q=c._q;if(!q)continue;const cw=q.w*sc;
  const Tw=T;/* exactly the stone's depth: poking through the faces made iPhone flicker (dg308) */Object.assign(c.style,{width:cw.toFixed(2)+'px',height:Tw.toFixed(2)+'px',left:(q.mx*sc-cw/2).toFixed(2)+'px',top:(q.my*sc-Tw/2).toFixed(2)+'px',transform:`rotateZ(${q.a.toFixed(4)}rad) rotateX(90deg)`})}}
/* spinning: dragged, flung (it slows to a stop), steered by a stick or the arrows, or eased toward a goal (opening,
   Turn) */
function tabSpin(t){if(!TB)return;if(state!=='tablet'){tabClose();return}/* (killed, or the host left, while you read) */const dt=Math.min(.05,(t-TB.last)/1000||0);TB.last=t;
 if(TB.stx||TB.sty){TB.vy=(TB.stx||0)*220;TB.vx=-(TB.sty||0)*160;TB.gx=TB.gy=null}
 if(!TB.drag){if(TB.gy!=null){const k=Math.min(1,dt*6);TB.ry+=(TB.gy-TB.ry)*k;TB.rx+=(TB.gx-TB.rx)*k;if(Math.abs(TB.gy-TB.ry)<.05&&Math.abs(TB.gx-TB.rx)<.05)TB.gx=TB.gy=null}
  else{TB.ry+=TB.vy*dt;TB.rx+=TB.vx*dt;const f=Math.pow(.06,dt);TB.vx*=f;TB.vy*=f}}
 // The visible face depends on both axes when dragging the stone.
 tabRead(Math.cos(TB.rx*Math.PI/180)*Math.cos(TB.ry*Math.PI/180)<0);
 $('tbRot').style.transform=`rotateX(${TB.rx.toFixed(2)}deg) rotateY(${TB.ry.toFixed(2)}deg)`;requestAnimationFrame(tabSpin)}
/* Turn: half round from whichever side is nearest facing you, upright again */
function tabTurn(){if(state!=='tablet'||!TB)return;uiSnd('click');const base=Math.round(TB.ry/180)*180;TB.gy=base+180;TB.gx=0;TB.vx=TB.vy=0}
{const sc=$('tbScene'),ov=$('tabov');
 sc.addEventListener('pointerdown',e=>{if(!TB)return;TB.drag={x:e.clientX,y:e.clientY,t:performance.now()};TB.moved=0;TB.gx=TB.gy=null;TB.vx=TB.vy=0;try{sc.setPointerCapture(e.pointerId)}catch(_){}});
 sc.addEventListener('pointermove',e=>{const d=TB&&TB.drag;if(!d)return;const dx=e.clientX-d.x,dy=e.clientY-d.y,n=performance.now(),dt=Math.max(.008,(n-d.t)/1000);
  TB.ry+=dx*.55;TB.rx-=dy*.55;TB.vy=TB.vy*.5+dx*.55/dt*.5;TB.vx=TB.vx*.5-dy*.55/dt*.5;TB.moved+=Math.abs(dx)+Math.abs(dy);d.x=e.clientX;d.y=e.clientY;d.t=n});
 const up=()=>{if(!TB||!TB.drag)return;if(performance.now()-TB.drag.t>90)TB.vx=TB.vy=0;TB.drag=null};sc.addEventListener('pointerup',up);sc.addEventListener('pointercancel',up);
 addEventListener('resize',()=>{if(state==='tablet')tabLay()})}
function tabClose(){if(!TB)return;TB=null;if(state==='tablet'){state='play';actHeld=actQ=false;P.holdLock=1;P.cd=Math.max(P.cd,.25)}/* (let go before it opens again) */$('tabov').classList.remove('on');hudC.rc=null;
 /* (the 'Turn the stone over' tip after closing a stone is gone: Tavis, dg317) */}
/* until each is painted (part 2): a placeholder front, and on the back the next place's own journal painting */
for(let i=0;i<TABN;i++){JPIC['st_'+i]=JPIC['st_'+i]||JPIC.st_ph;const nx=TABAT[i+1];JPIC['sb_'+i]=JPIC['sb_'+i]||(nx==='spring'?JPIC.sbx_spring:nx&&nx!=='edge'&&JPIC['l_'+nx]||JPIC.sbx_beach)}
$('tbTurn').addEventListener('click',tabTurn);$('tbClose').addEventListener('click',tabClose);
/* and the finger lifting off it is enough, should the click never come */
$('tbClose').addEventListener('pointerup',()=>{const t=TB;if(t)setTimeout(()=>{if(TB===t)tabClose()},300)});
$('tabov').addEventListener('click',e=>{if(e.target===$('tabov')&&!(TB&&TB.moved>6))tabClose()});
$('jrnl').addEventListener('click',e=>{if(e.target.closest('[data-jturn]')){JST^=1;jrDirty=1;uiSnd('click');jrRender()}});
/* the name of the place the next stone stands at (the landmark of its kind nearest it), for the journal's hint (dg280) */
function tabNextName(i){const t=TABAT[i+1],p=TABP[i+1];if(!t||!p||t==='edge'||t==='start')return'';let b=null,bd=16;
 for(const L of LMS)if(L.t===t){const d=Math.hypot(L.x-p.x,L.y-p.y)-(t==='volc'&&VOLC?VOLC.rb:0);if(d<bd){bd=d;b=L}}return b?b.nm:''}

/* ---------- the Great Canoe (dg288, story step 5) ----------
   Made at the craft bench once the last stone is read (30 ancient logs, 30 tar sticks, 30 cord, 30
   leather). It goes to the hotbar like the raft. Held on a beach by the sea (not a river), it launches; moored, it is a
   raft prop with gc:1 and its load (lj jerky, lb flatbread, lw full waterskins). It can't be boarded (raftProp skips
   it) until it holds 30 jerky, 30 flatbread and 5 full waterskins; then it rides like a raft, faster (4.2 vs 2.9),
   long and narrow on deck, and it can't be packed up again. The ending (step 6) starts from riding it to the edge */
const gcFull=p=>(p.lj|0)>=30&&(p.lb|0)>=30&&(p.lw|0)>=5;
function gcLaunchSpot(){if(P.swim||P.riding||P.inTar)return null;if(tile(Math.floor(P.x),Math.floor(P.y))!==1)return null;
 const sp=seaSpot();return sp&&isSea(sp[0],sp[1])?sp:null}
function gcTarget(){if(P.riding)return null;
 if(held()==='gcanoe'&&P.gcanoe>0){const sp=gcLaunchSpot();if(sp)return{k:'gcl',sp,label:'Launch the Great Canoe'}}/* away from the sea: nothing here, so the Use button stays free for other things (dg306); the hint comes last in lmTarget */
 for(const r of RAFTS)if(r.gc&&!gcFull(r)&&Math.abs(r.x-P.x)<2.2&&Math.abs(r.y-P.y)<2.2&&Math.hypot(r.x-P.x,r.y-P.y)<2)
  return{k:'gcld',p:r,label:'Load the canoe',hint:`Jerky ${r.lj|0}/30 · Flatbread ${r.lb|0}/30 · Waterskins ${r.lw|0}/5`};
 return null}
function gcUse(t){
 if(t.k==='gcl'){if(!t.sp){if(now-(P.gcT||-9)>3){P.gcT=now;toast('Stand on a beach next to the sea to launch it')}return}
  P.gcanoe=Math.max(0,(P.gcanoe|0)-1);P.gcL=[t.sp[0],t.sp[1],t.sp[2]];/* where it was launched: the ending brings you back here */addProp({k:'raft',gc:1,lj:0,lb:0,lw:0,x:t.sp[0],y:t.sp[1],ang:t.sp[2],sh:0,rg:0,ph:0});nSnd('place_raft',.7);updInv();hbSync();P.cd=.4;P.raftLock=1;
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
   deck of lashed logs between them, a tall mast with a great sail of leather patches sewn together on a yard and boom, cord stays fore and aft, and bundles of food lashed on deck. About 3.2 tiles long */
mat('gcin',['#160b06','#1f1009','#2a160c','#361d10'],'#0a0503');
mat('gsail',['#3e2412','#583418','#734622','#8e5a2e','#a8703c','#c0884e'],'#1c0e06');/* leather */
const gcPat=pc=>[null,(Math.sin(pc[0]*.5+vn3(pc[0]*.1,pc[1]*.2,pc[2]*.1)*3)>.7?-.2:0)+(hsh3(pc[0]|0,pc[1]|0,pc[2]|0)-.5)*.1];
const GSR=5,GSC=5,gsCell=pc=>[Math.floor((pc[1]-16.5)/(39/GSR)),Math.floor((pc[2]+18)/(36/GSC))];
/* patchwork: each patch its own shade (a few darker hide ones), a stitched seam round each patch */
const gsPat=pc=>{const[r,c]=gsCell(pc),h=hsh3(r,c,11),fy=((pc[1]-16.5)/(39/GSR))%1,fz=((pc[2]+18)/(36/GSC))%1,e=Math.min(fy,1-fy,fz,1-fz);
 const seam=e<.07?-.4:e<.13&&((pc[1]*1.3+pc[2]*1.3)|0)%2?-.25:0;return[h>.8?'hide':null,(h-.5)*.5+seam+(vn3(pc[1]*.2,pc[2]*.2,4)-.5)*.15]};
function gcanoeM(){const Z=11;
 for(const z of[-Z,Z]){E([0,2.6,z],[34,4,5.2],ID,'abark',1,gcPat);E([0,6.1,z],[27,.7,3.4],ID,'gcin',2);
  for(const s of[-1,1]){seg([s*28,4,z],[s*36,9.4,z],2.4,'abark',1,barkPat,.5);ball([s*36.6,10.2,z],1.9,'abark',1)}
  for(const s of[-1,1])seg([-28,6,z+s*4.6],[28,6,z+s*4.6],.8,'band',9)}
 /* the deck: logs across both hulls, lashed */
 for(let x=-18;x<=18;x+=3.6)seg([x,7.2,-Z-3],[x,7.2,Z+3],1.5,'abark',3,barkPat);for(const x of[-19,0,19])seg([x,8.4,-Z-2],[x,8.4,Z+2],.55,'band',9);
 /* mast and a square sail of leather patches sewn together (dg294). It bellies forward of the mast. Back ropes run from
    the masthead to the sterns, front ropes from the top pole's tips to the bows: none cross the sail */
 seg([4,8,0],[4,70,0],1.3,'abark',4,barkPat);/* the mast stands well above the top pole so the front ropes clear the sail (dg296) */
 const SX=(y,z)=>8.2-2.2*(((y-36)/20)**2+(z/19)**2);/* belly: furthest forward in the middle */
 for(let r=0;r<GSR;r++)for(let c=0;c<GSC;c++){const y=16.5+(r+.5)*39/GSR,z=-18+(c+.5)*36/GSC;E([SX(y,z),y,z],[1,39/GSR*.72,36/GSC*.72],ID,'gsail',5,gsPat)}
 for(let k=0;k<4;k++){const z=-13.5+k*9;E([SX(55,z),55,z],[.9,1.6,4.8],ID,'gsail',5,gsPat);E([SX(17,z),17,z],[.9,1.6,4.8],ID,'gsail',5,gsPat)}/* square off the top and bottom edges */
 seg([5.5,55.5,-20],[5.5,55.5,20],.9,'abark',4,barkPat);seg([5.5,16.5,-19],[5.5,16.5,19],.8,'abark',4,barkPat);
 /* ropes as a chain of short overlapping pieces: one long thin piece tapers and breaks up into dots (dg291) */
 const rope=(a,b)=>{const n=Math.max(1,Math.ceil(len(sub(b,a))/1.2));for(let i=0;i<n;i++)seg(lrp(a,b,i/n),lrp(a,b,(i+1)/n),.48,'band',9,null,2.5)};/* short pieces overlapping a lot: seen end-on from behind they still join up (dg295) */
 for(const z of[-Z,Z])rope([4,69,0],[-34,10,z]);
 /* front ropes: from the top of the mast to the bows. Starting high, they are already well in front of the sail
    when they pass it (dg296; dg294 ran them from the top pole's tips) */
 for(const z of[-Z,Z])rope([5,69,0],[36,10,z]);
 /* the sail's corners tied to the pole ends */
 for(const s of[-1,1]){rope([SX(54,s*17.5),54,s*17.5],[5.5,55.5,s*19.5]);rope([SX(18,s*17.5),18,s*17.5],[5.5,16.5,s*18.5])}
 /* the stores: bundles of food and the waterskins, lashed down behind the mast */
 for(const[x,z,r]of[[-10,-5,2.6],[-13,2,2.3],[-8,6,2.1],[-16,-1,2]])E([x,9.6,z],[r,1.8,r*1.1],Ry(x),'leather',6);
 for(const z of[-7,-4.4])E([-4,9.4,z],[1.3,1.6,1.1],ID,'hide',7)}
LATE.push(()=>{MD.gcanoe=model([()=>gcanoeM()])});
/* hotbar and journal icons */
ICONM.gcanoe=()=>{const T=Rx(-.5);for(const z of[-2.2,2.2]){E(mv(T,[0,0,z]),[8,1.3,1.3],T,'abark',1);for(const s of[-1,1])seg(mv(T,[s*6.5,.5,z]),mv(T,[s*8.8,2.4,z]),.7,'abark',1)}seg(mv(T,[1,1,0]),mv(T,[1,12,0]),.45,'abark',2);
 for(let r=0;r<3;r++)for(let c=0;c<3;c++)E(mv(T,[1.6,3.8+r*2.6,-2.8+c*2.8]),[.35,1.6,1.7],T,r*3+c===4||r*3+c===2?'hide':'gsail',3);
 seg(mv(T,[1.2,11.3,-4.2]),mv(T,[1.2,11.3,4.2]),.3,'abark',2);seg(mv(T,[1.2,2.8,-4]),mv(T,[1.2,2.8,4]),.3,'abark',2)};
/* ===================== the ending (story step 6, dg297) =====================
   Sail the loaded Great Canoe to the edge of the world (EDGE_GC tiles from any side of the map) and the ending starts:
   the canoe sails on by itself out past the edge, the credits roll, then the screen fades to "Thank you for playing"
   with Keep playing / Main menu. A raft near the edge is pushed back by the waves. Keep playing puts you back in the
   canoe where you launched it, still loaded, so sailing to the edge again plays the ending again. The credits can be
   skipped once you have seen them (P.endN, and on this device tcEndSeen). The world keeps running during the ending
   (state 'ending': update and world run, but nothing that needs state 'play', so no input, no spawning, no attacks) */
const EDGE_GC=4,EDGE_RAFT=8,END_FADE=77.5;/* the score (EndOfTheWorld, 87.6 s): sailing out, the credits, then the fade to black starts
   at 77.5 s, 10 s before the song ends, so its last bars play on the thank-you screen (Tavis, dg299). The credits wait until
   the achievement card has gone (dg302), so the roll runs from then until END_FADE */
const END_V=1.2;/* how fast the canoe sails itself, tiles/s: an easy pace the sea creatures keep up with at their own natural speed (was 3: dg300) */
let END=null,edgeTT=0;
/* from whatever speed you reached the edge at, easing to END_V */
const endSpd=()=>END?END_V+(END.v0-END_V)*Math.exp(-END.t*.7):0;
const edgeD=(x,y)=>Math.min(x,y,N-x,N-y);
function edgeOut(x,y){const d=[x,y,N-x,N-y],i=d.indexOf(Math.min(...d));return[[-1,0],[0,-1],[1,0],[0,1]][i]}/* the way out over the nearest edge */
/* called from lmTick in play: a raft is pushed back, the loaded canoe starts the ending */
function edgeTick(dt){if(!P||!P.alive||!P.riding||state!=='play')return;const x=P.rx??P.x,y=P.ry??P.y,e=edgeD(x,y);
 if(P.rideGC){if(e<EDGE_GC&&!NET.role)endStart();return}
 if(e>=EDGE_RAFT)return;const o=edgeOut(x,y),k=(EDGE_RAFT-e)/EDGE_RAFT,v=(1+6*k)*dt,nx=x-o[0]*v,ny=y-o[1]*v;
 if(!land(nx,ny)){P.rx=nx;P.ry=ny;P.x-=o[0]*v;P.y-=o[1]*v}
 if(R()<dt*5)burst(x+o[0]*.8+(R()-.5),y+o[1]*.8+(R()-.5),'#e8fbff',4,4,1.2);
 if(now-edgeTT>7){edgeTT=now;toast('The waves are too big for a raft out here');nSnd('splash',.4)}}
function endSkippable(){if(P.endN>0)return true;try{return localStorage.getItem('tcEndSeen')==='1'}catch(e){return false}}
function endStart(){const x=P.rx??P.x,y=P.ry??P.y,o=edgeOut(x,y);
 cineClear();END={t:0,w0:performance.now(),mo:null,o,v0:Math.min(2.2,Math.hypot(P.rvx||0,P.rvy||0)),ph:'sail',x0:x,y0:y,skip:endSkippable(),fd:0};state='ending';closeAllUI();
 P.row=1;P.x=P.rx=x;P.y=P.ry=y;P.ra=P.ang=Math.atan2(o[1],o[0]);P.rvx=P.rvy=0;
 $('endLogo').loading='eager';/* fetched only now, a few seconds before it rolls in (dg301) */document.body.classList.add('ending');const ov=$('endov');ov.classList.add('on');ov.classList.remove('thx','roll');$('endSkip').hidden=!END.skip;
 feat('edge');nSnd('ui_select',.5)}
function closeAllUI(){try{if(placing)endPlace()}catch(e){}try{if($('mapov').classList.contains('on'))closeMap()}catch(e){}try{if($('bag').classList.contains('on'))closeBag()}catch(e){}show(null)}
/* the canoe sails itself: eases to its cruising speed, then keeps on out over the edge */
function endPlayer(dt){if(!END)return;P.iv=9;P.hp=Math.max(P.hp,100);P.alive=true;
 const sp=endSpd(),dx=END.o[0]*sp*dt,dy=END.o[1]*sp*dt;P.x+=dx;P.y+=dy;P.rx=P.x;P.ry=P.y;P.rvx=dx/dt;P.rvy=dy/dt;
 P.mv=true;const pw=P.wp;P.wp+=sp*dt/1.6;P.it=0;P.cd=1}
/* the ending keeps time with the score while it plays (a slow frame rate makes game time lag the music), else the wall clock */
function endClock(){const w=(performance.now()-END.w0)/1000;let t=w;
 try{const p=MP.find(q=>q.k===MUE);if(p&&!p.e.paused&&p.e.currentTime>0){if(END.mo==null)END.mo=w-p.e.currentTime;/* when the song really started */t=p.e.currentTime+END.mo}}catch(e){}
 return Math.max(END.t,t)}
function endTick(dt){if(!END)return;END.t=endClock();cineTick();
 if(END.ph==='sail'&&(ftCT>0||ftQ.length))END.fg=END.t;/* the achievement card is up: wait */
 if(END.ph==='sail'&&END.t>3&&END.t>(END.fg??-9)+.8){END.ph='roll';END.rt=0;END.r0=END.t;END.rl=Math.max(30,END_FADE-END.t);$('endov').classList.add('roll');$('endRoll').style.transform=`translateY(0px)`}
 if(END.ph==='roll'){END.rt=END.t-END.r0;/* the roll moves by the clock: from just below the screen until the last line has gone off the top */
  const r=$('endRoll'),H=r.offsetHeight,vh=innerHeight;r.style.transform=`translateY(${-(H+vh)*Math.min(1,END.rt/END.rl)}px)`;if(END.rt>END.rl)endThanks()}
 if(END.ph==='fade'){END.fd+=dt;if(END.fd>2.2){END.ph='thx';$('endov').classList.add('thx');const b=$('endKeep');b&&b.focus()}}}
function endThanks(){if(!END||END.ph==='fade'||END.ph==='thx')return;END.ph='fade';END.fd=0;$('endov').classList.add('dark');$('endSkip').hidden=true;
 P.endN=(P.endN|0)+1;try{localStorage.setItem('tcEndSeen','1')}catch(e){}}
/* back where you launched the canoe, sitting in it, still loaded */
function endBack(){cineClear();const ov=$('endov');ov.classList.remove('on','roll','thx','dark');document.body.classList.remove('ending');
 const L=P.gcL&&isSea(P.gcL[0],P.gcL[1])?P.gcL:null;let x,y,a;
 if(L){[x,y,a]=L}else{x=END.x0-END.o[0]*10;y=END.y0-END.o[1]*10;a=Math.atan2(-END.o[1],-END.o[0])}
 P.x=P.rx=x;P.y=P.ry=y;P.ra=P.ang=a;P.rvx=P.rvy=0;P.row=0;P.riding=1;P.swim=false;P.iv=1;P.cd=.5;END=null;state='play';
 [cam.x,cam.y]=scrF(P);camInit=false;fadeTo(1,0);fadeTo(0,1.6)}
function endKeep(){if(!END||END.ph!=='thx')return;uiSnd('click');endBack();toast('Your canoe is back where you launched it')}
function endMenu(){if(!END||END.ph!=='thx')return;uiSnd('click');endBack();autoSave();toTitle()}
function endSkip(){if(END&&END.ph==='roll'&&END.skip){uiSnd('click');muStop(3);endThanks()}}
/* keys and pad while the ending plays (19-input) */
function endKey(e){if(!END)return;if(END.ph==='thx'){if(e.code==='Enter'||e.code==='Space'){const f=document.activeElement;if(f&&(f.id==='endKeep'||f.id==='endMenu'))f.click();else endKeep()}
  else if(/^Arrow(Left|Right|Up|Down)$/.test(e.code)){const k=$('endKeep'),m=$('endMenu');(document.activeElement===k?m:k).focus()}}
 else if(e.code==='Escape'||e.code==='Enter'||e.code==='Space')endSkip();e.preventDefault()}
function endPad(pr,nav){if(!END)return;if(END.ph==='thx'){if(nav){const k=$('endKeep'),m=$('endMenu');(document.activeElement===k?m:k).focus()}if(pr(0)){const f=document.activeElement;if(f&&f.id==='endMenu')endMenu();else endKeep()}}
 else if(pr(0)||pr(1)||pr(9))endSkip()}
{const bind=()=>{const q=id=>document.getElementById(id);if(!q('endov'))return;q('endKeep').onclick=endKeep;q('endMenu').onclick=endMenu;q('endSkip').onclick=endSkip};if(document.readyState==='loading')addEventListener('DOMContentLoaded',bind);else bind()}
/* ===================== the ending, part 2: creatures going by (dg298) =====================
   While the credits roll, sea creatures surface alongside the canoe and pterosaurs fly over. They are real creatures
   (drawn like any other) marked d.cine: the creature AI leaves them alone (12 update) and cineStep moves them along a
   path in the canoe's own frame (a: ahead of the canoe, b: to its side). Speeds ahead are through the water (tiles/s),
   each kind's natural cruising speed, near the canoe's own END_V, so nobody has to race to keep up (dg300).
   All are gone at the end (endBack). Schedule, seconds from the start of the ending (dg299: spread over the credits, all gone before the fade at 77.5 s):
   [time, kind, start ahead, start side, speed ahead, speed side, how long, height (flyers)] */
const CINE=[[9,'ptero',4,-26,1.6,6.2,9,46],[9.4,'ptero',6.5,-29,1.6,6.2,9.5,52],[9.9,'ptero',1.5,-31,1.6,6.2,10,40],
 [17,'elasmo',-1.5,5,1.35,0,17],[28,'leeds',3,-4.5,1,0,17],[39,'quetz',-28,9,4.8,-.5,17,70],
 [49,'krono',-2.5,-5,1.45,0,15],[59,'ptero',-26,3,5.6,.3,13,44],[59.3,'ptero',-29,6,5.6,.3,13.5,50],[59.6,'ptero',-27,0,5.6,.3,13,56],[60,'ptero',-31,4,5.6,.3,14,48],
 [65,'elasmo',-1,-5,1.3,0,12],[65.8,'elasmo',-3.5,6,1.35,0,11.4]];
function cineAdd(c){const[,k,a,b,va,vb,life,alt]=c,s=SP[k];if(!s||!MD[k])return;
 const d={k,sp:s,x:P.x,y:P.y,r:s.r,hp:s.hp,g:++gid,dino:1,cine:1,st:s.fly?'soar':'wander',tx:0,ty:0,wt:0,wp:R(),it:0,ang:0,wind:0,bite:0,cd:9,hurt:0,mad:0,scared:0,spk:0,dying:0,side:1,ph:R()*9,
  hun:0,goal:null,tgt:null,gt:0,guard:0,prov:0,calm:9,gu:0,th:0,ft:0,vx:0,vy:0,ca:a,cb:b,cva:va-END_V,cvb:vb,life,ct:0,t0:END?END.t:0,alt:alt||0,cruise:alt||0,flap:0,dep:s.aq?1.3:0,air:1,pch:0,nk:0,fad:s.aq?1:0};
 dinos.push(d);cineStep(d,0)}
/* swimmers: rise out of the deep over CIN s curving in toward the canoe, cruise at the surface, then for the last COUT s
   veer off and slow down, sinking and fading into the sea's own colour until nothing is left to take away (dg300) */
const CIN=3.5,COUT=6,csm=x=>(x=Math.max(0,Math.min(1,x)),x*x*(3-2*x));
function cineStep(d,dt){d.ct=END?END.t-d.t0:d.ct+dt;/* on the ending's clock, like the credits */const o=END?END.o:[1,0],sx=-o[1],sy=o[0],sp=endSpd(),u=d.ct,L=d.life,fly=d.sp.fly;
 let a=d.ca+d.cva*u,b=d.cb+d.cvb*u,va=d.cva,vb=d.cvb;
 if(!fly){const q=d.cb<0?-1:1,i=Math.max(0,CIN-u),e=Math.max(0,u-(L-COUT));b+=q*(.07*i*i+.07*e*e);vb+=q*.14*(e-i);a-=.035*e*e;va-=.07*e}
 d.x=P.x+o[0]*a+sx*b;d.y=P.y+o[1]*a+sy*b;
 const wx=o[0]*(sp+va)+sx*vb,wy=o[1]*(sp+va)+sy*vb,v=Math.hypot(wx,wy);if(v>.05)d.ang=Math.atan2(wy,wx);
 d.mv=true;d.wp+=v*dt/(d.sp.cyc||2);d.it=0;
 if(fly){d.flap=(u%4)<1.6?1:0;/* a few beats, then a glide */d.alt=d.cruise+Math.sin(u*.9+d.ph)*3}
 else{const top=d.k==='leeds'?.74:.04,up=csm(u/CIN),dn=csm((u-(L-COUT))/COUT),p0=d.dep;
  d.dep=1.3+(top-1.3)*up+(1.8-top)*dn+Math.sin(u*1.3)*.02*up*(1-dn);d.fad=Math.max(1-csm(u/2.8),csm((u-(L-4.2))/4));
  const vd=dt>0?(d.dep-p0)/dt:0,pt=Math.max(-.42,Math.min(.42,-vd*.9));d.pch+=(pt-d.pch)*Math.min(1,dt*4);d.nk=d.k==='elasmo'?csm((d.dep-.06)/.4):0;
  if(d.dep<.12&&R()<dt*5)wake(d)}
 if(u>L){d.dead=true;anyDead=true}}
function cineTick(){if(!END)return;for(const c of CINE)if(!c.done&&END.t>=c[0]){c.done=1;cineAdd(c)}}
function cineClear(){for(const d of dinos)if(d.cine){d.dead=true;anyDead=true}for(const c of CINE)c.done=0}
