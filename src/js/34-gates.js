/* ---------- gates and pens ----------
   A gate is a wall section that opens for you and for your pets, and for nothing else. The small one is a tile wide and
   lets your compys through; the dino gate ('bgate') is two tiles wide, for the biggest. It is two sections side by side
   (each one tile, like any wall, with its own door and post: p.hg says which end the post is at), placed, opened and
   lost together (gateMate). A pet goes through while it follows you, or on its way home; one that's home, in its pen,
   stays in (petThrough), and so does one told to stay where it is.
   A pen: ground shut in all round by walls, gates, cliffs or water, round a pet's nest box or the spot it was told to stay on (penOf). It has the
   run of the place, and is as safe in all of it as by its box */
const GATE={gate:1,bgate:1},SMALL_PET=.4,PEN_MAX=240;
const gateMid=p=>p.hg?[p.ax,p.ay]:[p.bx,p.by],gateMate=p=>{const[x,y]=gateMid(p);return walls.find(w=>w!==p&&w.k==='bgate'&&!w.gone&&w.hg!==p.hg&&(w.ax===w.bx)===(p.ax===p.bx)&&gateMid(w)[0]===x&&gateMid(w)[1]===y)||null};
/* may this creature go through this gate */
const petThrough=(d,p)=>!!d.tame&&live(d)&&(p.k==='bgate'||d.r<=SMALL_PET)&&(d.mode==='follow'||!inPen(d)&&!(d.mode==='wait'&&near2(petSpot(d),d)<4));
/* every frame: doors swing open as someone who may pass comes up, away from them, and shut behind them */
function gateTick(dt){const who=(PL.length?PL:[P]).filter(q=>q.alive);if(!who.includes(P)&&P.alive)who.push(P);
 const near=p=>{let b=null;for(const q of who){const[x,y]=cpt(p,q.x,q.y);if(Math.hypot(x-q.x,y-q.y)<(q.mnt?1.7:.9))b=q}
  if(!b)for(const d of dinos){if(!d.tame||!d.mv||Math.abs(d.x-p.x)>3||Math.abs(d.y-p.y)>3)continue;const[x,y]=cpt(p,d.x,d.y);if(Math.hypot(x-d.x,y-d.y)<d.r+(d.r>SMALL_PET?1.1:.6)&&petThrough(d,p)){b=d;break}}return b};
 for(const p of walls)if(GATE[p.k]&&!(p.k==='bgate'&&p.hg&&gateMate(p))){const m=p.k==='bgate'?gateMate(p):null,b=state==='title'?null:near(p)||m&&near(m);
  if(b&&!(p.open>0)){const a=(p.d||0)*PI/4;p.od=(b.x-p.x)*Math.cos(a)+(b.y-p.y)*Math.sin(a)>0?-1:1}
  p.open=Math.max(0,Math.min(1,(p.open||0)+(b?dt*(p.k==='bgate'?3.5:5):-dt*(p.k==='bgate'?2:3))));if(m){m.open=p.open;m.od=p.od}}}
/* one half gone, the other falls with it (nothing back for it: the half taken down pays for both) */
function gatePairs(){for(const p of walls)if(p.gone&&p.k==='bgate'&&!p.mg){p.mg=1;const m=gateMate(p);if(m){m.gone=m.mg=1;delete m.refund}}}
/* which model of the big gate, and which way round: [frame, angle]. The door swings to +x of the angle; turned about, the
   other half's model is the same door swinging the other way */
function bgateFr(p){const f=Math.round((p.open||0)*4),post=((p.d|0)%8===0||(p.d|0)%8===6)===!p.hg?-1:1,o=p.od<0;return[f+((o?-post:post)>0?5:0),(p.d||0)*PI/4+(o?PI:0)]}
/* where a big gate would go: the section you face, or carrying on a wall, and the next one along. Facing a wall that's
   there already, it takes the place of two sections of it */
function bgateSpot(first,eX,eY,c,n){const next=(e,x,y)=>edgeOf(x,y,2*x-(x===e.ax&&y===e.ay?e.bx:e.ax),2*y-(x===e.ax&&y===e.ay?e.by:e.ay),c,n),
  has=(x,y)=>walls.some(w=>!w.gone&&(w.ax===x&&w.ay===y||w.bx===x&&w.by===y)),at=e=>walls.find(w=>!w.gone&&Math.abs(w.x-e.x)<.05&&Math.abs(w.y-e.y)<.05);
 const face=Math.abs(c)>=Math.abs(n)?eX:eY,s=at(face)&&!GATE[at(face).k]?face:first,A=next(s,s.ax,s.ay),B=next(s,s.bx,s.by);let toB;
 if(at(s))toB=!!at(B)&&!GATE[at(B).k]||!at(A)||!!GATE[at(A).k];else{const a=has(s.ax,s.ay),b=has(s.bx,s.by);toB=a!==b?a:Math.hypot(B.x-P.x-c*.9,B.y-P.y-n*.9)<=Math.hypot(A.x-P.x-c*.9,A.y-P.y-n*.9)}
 s.s2=toB?B:A;s.s2.dir=s.dir;/* posts at the outer ends */s.hg=toB?0:1;s.s2.hg=toB?1:0;return s}

/* ---------- pens ---------- */
const PENS=new WeakMap();let PENV=0;/* goes up as any wall comes or goes (07 addProp, delProp), so a pen is looked at afresh at once */
/* the tiles of the pen round a place (a nest box, or a spot), as a Map from tile to 1, or null where it isn't shut in */
function penOf(box){if(!box)return null;const c=PENS.get(box);if(c&&c.v===PENV&&now-c.t<3&&now>=c.t)return c.L;const X=new Set(),Y=new Set();
 for(const w of walls){if(w.gone||Math.abs(w.x-box.x)>PEN_MAX/4||Math.abs(w.y-box.y)>PEN_MAX/4)continue;if(w.ax===w.bx)X.add(Math.min(w.ay,w.by)*(N+1)+w.ax);else Y.add(w.ay*(N+1)+Math.min(w.ax,w.bx))}
 let L=new Map();const i0=Math.floor(box.x),j0=Math.floor(box.y),Q=[[i0,j0]];L.set(j0*N+i0,1);
 if(!X.size&&!Y.size)L=null;
 while(L&&Q.length){const[i,j]=Q.pop(),h=cliffH(i+.5,j+.5);
  for(const[u,v]of[[1,0],[-1,0],[0,1],[0,-1]]){const a=i+u,b=j+v,k=b*N+a;if(L.has(k)||(u?X.has(j*(N+1)+Math.max(i,a)):Y.has(Math.max(j,b)*(N+1)+i))||!walk(a+.5,b+.5)||Math.abs(cliffH(a+.5,b+.5)-h)>8)continue;
   L.set(k,1);Q.push([a,b]);if(L.size>PEN_MAX){L=null;break}}}
 PENS.set(box,{t:now,v:PENV,L});return L}
/* somewhere for a young one to appear, q from at (a nest box, or its mother) towards angle a or the nearest to it there's room: with nothing
   solid there and no wall between, on its level and on ground an animal can stand on (not pStand: that's what you can, and on a raft it's only
   water), and in the pen (L) if there is one. Nowhere like that: the same but squeezed in beside something solid, or at worst straight out. U: spots just given to the rest of the brood. m: one to try first */
function youngSpot(at,L,a,q,U=[],m){const h=cliffH(at.x,at.y),ok=(x,y,tight)=>{const i=Math.floor(x),j=Math.floor(y),l=Math.hypot(x-at.x,y-at.y)||1,ex=x+(x-at.x)/l*.25,ey=y+(y-at.y)/l*.25;if(!canStand(x,y,.22,creatureWalk)||Math.abs(cliffH(x,y)-h)>8||L&&!L.has(j*N+i)||U.some(u=>Math.hypot(u[0]-x,u[1]-y)<.2))return false;
  for(const w of walls)if(!w.gone&&Math.abs(w.x-x)<4&&Math.abs(w.y-y)<4&&segX(at.x,at.y,ex,ey,w.ax,w.ay,w.bx,w.by))return false;
  if(!tight)for(let v=j-1;v<=j+1;v++)for(let u=i-1;u<=i+1;u++)for(const p of pg[v*N+u]||[]){if(p===at||WALL[p.k])continue;const r=solidR(p);if(r&&Math.hypot(p.x-x,p.y-y)<r+.2)return false}return true};
 if(m&&ok(m[0],m[1]))return m;
 for(const t of[0,1])for(const f of[1,.75,1.4,.5])for(let i=0;i<16;i++){const b=a+(i&1?-1:1)*Math.ceil(i/2)*PI/8,x=at.x+Math.cos(b)*q*f,y=at.y+Math.sin(b)*q*f;if(ok(x,y,t))return[x,y]}return[at.x+Math.cos(a)*q,at.y+Math.sin(a)*q]}
function inPen(d){const b=petSpot(d),L=b&&penOf(b);return!!L&&L.has(Math.floor(d.y)*N+Math.floor(d.x))}
/* somewhere in its pen with room for it: clear of the walls and the others */
function penSpot(d,L){const K=[...L.keys()];for(let t=0;t<14;t++){const k=K[Math.floor(R()*K.length)],x=k%N+.2+R()*.6,y=(k/N|0)+.2+R()*.6;if(canStand(x,y,Math.max(.25,d.r))&&ptClear(x,y,d.r*1.3,false)&&crdRoom(d,x,y))return[x,y]}return null}
/* a pet at home in its pen: a wander across it, a good rest, and another. Returns its move */
function penMove(d,dt,L){const s=d.sp,big=d.r>SMALL_PET;if(!d.pnG&&(d.wt=(d.wt??0)-dt)<=0){const p=penSpot(d,L);d.wt=2;if(p){d.tx=p[0];d.ty=p[1];d.pnG=1;d.pnT=0}}
 d.st='wander';if(!d.pnG)return[0,0,0,null];const q=Math.hypot(d.tx-d.x,d.ty-d.y);d.pnT+=dt;
 if(q<.35||d.pnT>14||!L.has(Math.floor(d.ty)*N+Math.floor(d.tx))){d.pnG=0;d.wt=(big?8:4)+R()*(big?18:9);return[0,0,0,null]}
 const r=routeTo(d,d.tx,d.ty);return[r[0],r[1],Math.min(s.wsp*(big?1:1.2),.4+q),null]}
/* on its way home to a pen: to somewhere inside it, not just near the box (the other side of the fence may be nearer) */
function penHome(d,L,box){if(d.tx!=null&&L.has(Math.floor(d.ty)*N+Math.floor(d.tx)))d.wt=Math.max(d.wt||0,1);else{const p=penSpot(d,L)||[box.x,box.y];d.tx=p[0];d.ty=p[1];d.wt=9}}
/* up or down a ramp by the middle, lined up with it before it gets there: a long body cutting the corner catches on the cliff.
   The two points it goes by (marked 1) aren't skipped (09 routeTo) */
function rampPts(d){const R0=d.rt;if(!R0||!PHG)return;const V=[[d.x,d.y],...R0];
 for(const r of RMP){if(Math.abs(r.x-d.x)>40||Math.abs(r.y-d.y)>40)continue;let a0=null,a1=0,i0=0,i1=0;
  for(let i=1;i<V.length;i++){const[x0,y0]=V[i-1],[x1,y1]=V[i],n=Math.max(1,Math.ceil(Math.hypot(x1-x0,y1-y0)/.25));for(let s=0;s<=n;s++){const ex=x0+(x1-x0)*s/n-r.x,ey=y0+(y1-y0)*s/n-r.y,a=ex*r.nx+ey*r.ny,b=Math.abs(-ex*r.ny+ey*r.nx);if(b>RW2+.9||a<RA0-.6||a>RA1+.6)continue;if(a0===null){a0=a;i0=i}a1=a;i1=i}}
  if(a0===null||Math.abs(a1-a0)<1)continue;const up=Math.sign(a1-a0),at=(e,q)=>{for(;q>=0;q-=.3){const a=e>0?RA1+q:RA0-q,x=r.x+r.nx*a,y=r.y+r.ny*a;if(canStand(x,y,d.r))return[x,y,1]}return null},
   on=(d.x-r.x)*r.nx+(d.y-r.y)*r.ny,off=Math.abs(-(d.x-r.x)*r.ny+(d.y-r.y)*r.nx),started=off<RW2+.3&&on>RA0-1.6&&on<RA1+1.6,A=started?null:at(-up,1.7),B=at(up,1.7);
  V.splice(i0,i1-i0,...[A,B].filter(Boolean));/* (the corner i1 is after it) */}
 d.rt=V.slice(1)}
/* through a dino gate by the middle: a route over the tiles runs along one side of it, too near the post for a big pet */
function gatePts(d){const R0=d.rt;if(!R0||d.r<=SMALL_PET)return;const out=[];let ax=d.x,ay=d.y;
 for(const p of R0){for(const w of walls)if(w.k==='bgate'&&!w.gone&&segX(ax,ay,p[0],p[1],w.ax,w.ay,w.bx,w.by)){const[mx,my]=gateMid(w),X=w.ax===w.bx,s=X?Math.sign(p[0]-ax)||1:Math.sign(p[1]-ay)||1;out.push([mx-(X?s*1.3:0),my-(X?0:s*1.3)],[mx+(X?s*1.3:0),my+(X?0:s*1.3)]);break}
  out.push(p);ax=p[0];ay=p[1]}d.rt=out}
