------ movement ---------- */
/* cliff edges: walking stops at them, but a jump at an edge you're facing takes you over it. The fall follows the
   jump's own arc on down to the lower ground (or water) beyond the face, with a yell on a double drop (the user's
   falling_ recordings):
   a single cliff costs half your health, a double one three quarters (so it kills only below that), water is a soft
   landing. Creatures never go over */
/* vines: walk into one from its foot to climb up it, or off the edge where it hangs to climb down. Pushing toward the
   rock climbs, away from it goes down, no push hangs there (no stamina either way while hanging). Climbing up costs
   stamina (a double face twice as much as a single); run out, or press Jump, and you let go and fall */
/* a vine on the tall back face of a double cliff, with a lower wall standing a little in front of it (a lip between the two):
   how far out from the vine's face line the rock reaches at height h (tiles; 0 above the lower wall's top). The climber
   hangs that far out (plus .3), so below the lip they're on the lower wall and step in over the lip on the way up (they
   were held at the back face, on top of the lip: grabbing the vine put them on the ledge, half way up; dg224) */
function vReach(v,h){if(v.spire||v.h1-v.h0<CTH*1.5)return 0;if(!v.rch){v.rch=[];for(let s=.12;s<=1.6;s+=.02)v.rch.push([s,cliffH(v.x+v.nx*s,v.y+v.ny*s)])}
 let m=0;for(const[s,ch]of v.rch)if(ch>=h+.5&&s>m)m=s;return m}
function vineCheck(ix,iy){if(!VINES.length&&!SVINES.length)return false;let[wx,wy]=v2w(ix/16+iy/8,iy/8-ix/16);const q=Math.hypot(wx,wy)||1;wx/=q;wy/=q;const h=cliffH(P.x,P.y);
 for(const v of SVINES.length?VINES.concat(SVINES):VINES){const dx=P.x-v.x,dy=P.y-v.y;if(dx*dx+dy*dy>3.2)continue;const sd=dx*v.nx+dy*v.ny,tt=Math.abs(-dx*v.ny+dy*v.nx),al=wx*v.nx+wy*v.ny;if(tt>.45)continue;
  const r0=vReach(v,v.h0+1);if(sd>r0&&sd<r0+.9&&al<-.6&&Math.abs(h-v.h0)<6&&P.sta>0&&!P.ex){P.climb={v,h:v.h0+1,s:r0};return true}
  /* from the top: anywhere you can get to within 1.1 tiles of the lip (the edge stops you short of it in places) */
  if(sd<.02&&sd>-1.1&&al>.6&&Math.abs(h-v.h1)<6){P.climb={v,h:v.h1-1,s:0};return true}}return false}
function climbStep(dt,ix,iy,moving){const C=P.climb,v=C.v;
 /* over the top: a short walk in off the lip, on rails (nothing to steer, no letting go), ending on open ground */
 if(C.off){const o=C.off;o.t=Math.min(o.T,o.t+dt);const u=o.t/o.T;jumpQ=false;P.x=o.x0+(o.x1-o.x0)*u;P.y=o.y0+(o.y1-o.y0)*u;P.wp+=dt*2.2/gaitTiles(HG.walk);
  const g=gz(P.x,P.y);P.jz=v.h1-g>2?v.h1-g:0;P.jv=0;if(u>=1){P.climb=null;P.jz=0}return}
 if(jumpQ){jumpQ=false;vineLetGo(.45);return}
 let dir=0;if(moving){let[wx,wy]=v2w(ix/16+iy/8,iy/8-ix/16);const q=Math.hypot(wx,wy)||1,al=(wx*v.nx+wy*v.ny)/q;dir=al<-.3?1:al>.3?-1:0}
 if(dir){C.h+=dir*(dir>0?30:42)*dt;P.sta-=dt*(dir>0?16:6);P.wp+=dt*2.4;if(P.sta<=0){P.sta=0;P.ex=true;vineLetGo(.3);return}}
 /* out in front of whatever rock is at this height (vReach), moving in or out to it at a climbing pace; never lower than
    the rock under the hands (coming down onto the lip you stand on it while stepping out over its edge) */
 const tg=vReach(v,C.h),s0=C.s??tg;C.s=s0+Math.max(-dt*1.6,Math.min(dt*1.6,tg-s0));
 P.x=v.x+v.nx*(.3+C.s);P.y=v.y+v.ny*(.3+C.s);P.ang=Math.atan2(-v.ny,-v.nx);
 if(tg>C.s+.005){const fl=cliffH(P.x,P.y)-.6;if(C.h<fl)C.h=fl}
 if(C.h>=v.h1&&v.spire){perchOn(v);return}
 if(C.h>=v.h1){P.jv=0;/* still out over the foot this frame: keep the height of the top (zeroing it drew you a level down
   for a frame, a flicker, before the walk in began) */P.jz=Math.max(0,v.h1-gz(P.x,P.y));
  /* the strip right at the lip is standing room, but it doesn't always join up with the open ground behind it (a thin seam
     where the cliff band reaches deeper than the strip, at bends and where wall pieces meet). So step in off the lip onto
     open ground at the top's own height (the start of a run of it, not a pocket), up to 1.8 tiles back, as a short walk; only where there's none (a narrow ledge)
     land on the strip as before */
  const t=vineTop(v);if(t&&t.walk){C.h=v.h1;C.off={x0:P.x,y0:P.y,x1:t.x,y1:t.y,t:0,T:Math.max(.18,Math.hypot(t.x-P.x,t.y-P.y)/2.2)};return}
  P.climb=null;P.jz=0;if(t){P.x=t.x;P.y=t.y}else for(const d of[.25,.35,.5,.7]){const x=v.x-v.nx*d,y=v.y-v.ny*d;if(pStand(x,y)){P.x=x;P.y=y;break}}return}
 if(C.h<=v.h0){P.climb=null;P.jz=0;P.jv=0;const r0=vReach(v,v.h0+1);for(const d of[.5,.65,.85]){const x=v.x+v.nx*(d+r0),y=v.y+v.ny*(d+r0);if(pStand(x,y)){P.x=x;P.y=y;break}}return}
 P.jz=Math.max(.01,C.h-gz(P.x,P.y));P.jv=dir>0?.5:dir<0?-.5:0}
/* where a vine's climber steps off at the top: the start of a run of open ground at the top's own height, up to 1.8
   tiles back (walk: a short walk in), or else a spot right at the lip at that height; null if there's nowhere at that
   height to stand (such a vine is swapped for another when the world is built: vineTops; dg225) */
function vineTop(v){const open=(x,y)=>{const m=.22;return pOk(x,y)&&pOk(x+m,y)&&pOk(x-m,y)&&pOk(x,y+m)&&pOk(x,y-m)&&!onDrop(x,y)&&Math.abs(cliffH(x,y)-v.h1)<4};
 const run=d=>[0,.1,.2,.3].every(e=>open(v.x-v.nx*(d+e),v.y-v.ny*(d+e)));
 for(let d=.25;d<=1.8;d+=.05)if(run(d))return{x:v.x-v.nx*d,y:v.y-v.ny*d,walk:1};
 for(const d of[.25,.35,.5,.7]){const x=v.x-v.nx*d,y=v.y-v.ny*d;if(pStand(x,y)&&Math.abs(cliffH(x,y)-v.h1)<6)return{x,y}}return null}
function vineTops(){if(!VINES.length||P.riding)return;const want=VINES.length,keep=VINES.filter(v=>v.spire||v.lk||vineTop(v));for(const v of VINES)if(!keep.includes(v))v.c.vine=null;
 for(const v of VRES){if(keep.length>=want)break;if(vineTop(v)){keep.push(v);v.c.vine=v}}if(keep.length<want)logEv('vines: '+(want-keep.length)+' with no top to step off dropped');VINES=keep;VRES=[]}
function vineLetGo(push){const C=P.climb,v=C.v,r=C.s||0;P.climb=null;let x1=v.x+v.nx*(.3+r+push),y1=v.y+v.ny*(.3+r+push);if(!pStand(x1,y1)){x1=v.x+v.nx*(.6+r);y1=v.y+v.ny*(.6+r)}
 const w=!land(x1,y1),h1=w?Math.min(v.h0,gz(x1,y1)):cliffH(x1,y1),drop=Math.max(0,C.h-h1);if(drop<1){P.jz=0;P.x=x1;P.y=y1;return}
 P.fall={x0:P.x,y0:P.y,x1,y1,h0:C.h,h1,t:0,T:Math.sqrt(2*drop/JUMP_G),w,v0:0}}
function dropStart(){if(AC&&!dropStart.pre){dropStart.pre=1;sBuf(NS(lookK('falling')))}/* the yell is loaded on the first jump, ready by the first fall */
 if(!CDG||!PHG||P.fall)return;const mv=Math.hypot(P.fx||0,P.fy||0);let dx,dy;
 if(P.mv&&mv>.01){dx=P.fx/mv;dy=P.fy/mv}else{dx=Math.cos(P.ang);dy=Math.sin(P.ang)}
 let sB=-1;for(let s=.15;s<=1.05;s+=.05)if(onDrop(P.x+dx*s,P.y+dy*s)){sB=s;break}if(sB<0)return;
 const h0=cliffH(P.x,P.y);let L=null;
 for(let s=sB;s<=sB+2.4;s+=.05){const x=P.x+dx*s,y=P.y+dy*s;if(!land(x,y)){L=[x+dx*.35,y+dy*.35,1];break}
  if(!onDrop(x,y)){for(let e=.2;e<=.9;e+=.1){const X=x+dx*e,Y=y+dy*e;if(pStand(X,Y)){L=[X,Y,0];break}}break}}
 if(!L)return;const h1=L[2]?Math.min(h0-CTH,gz(L[0],L[1])):cliffH(L[0],L[1]);if(h0-h1<CTH*.5)return;
 const drop=h0-h1,T=(JUMP_V+Math.sqrt(JUMP_V*JUMP_V+2*JUMP_G*drop))/JUMP_G;
 P.fall={x0:P.x,y0:P.y,x1:L[0],y1:L[1],h0,h1,t:0,T,w:!!L[2]};P.fx=dx;P.fy=dy}
/* the yell: only on a double drop, from when you've fallen a fifth of the way (80% of the height still below you)
   until it's cut off the moment you land */
function yellPlay(F){if(!AC||muted||!SVOL.fx)return;sBuf(NS(lookK('falling'))).then(buf=>{if(!buf||!AC||F.done)return;try{
  const s=AC.createBufferSource(),g=AC.createGain();s.buffer=buf;s.playbackRate.value=pjit('nfalling',.03);g.gain.value=.8*VOXV;s.connect(g);g.connect(bus('fx'));s.start();F.ys={s,g}}catch(e){}})}
function yellStop(F){F.done=1;const y=F.ys;if(!y||!AC)return;try{const t=AC.currentTime;y.g.gain.cancelScheduledValues(t);y.g.gain.setValueAtTime(y.g.gain.value,t);y.g.gain.linearRampToValueAtTime(.0001,t+.04);y.s.stop(t+.05)}catch(e){}}
function dropStep(dt){const F=P.fall;F.t+=dt;if(!F.yd&&F.h0-F.h1>=CTH*1.5&&F.t>=((F.v0??JUMP_V)+Math.sqrt((F.v0??JUMP_V)**2+.4*JUMP_G*(F.h0-F.h1)))/JUMP_G){F.yd=1;yellPlay(F)}const u=Math.min(1,F.t/F.T);P.x=F.x0+(F.x1-F.x0)*u;P.y=F.y0+(F.y1-F.y0)*u;
 if(u<1){const v0=F.v0??JUMP_V,z=F.h0+v0*F.t-JUMP_G*F.t*F.t/2;P.jv=v0-JUMP_G*F.t;P.jz=Math.max(.01,z-gz(P.x,P.y));return}
 yellStop(F);P.fall=null;P.jz=0;P.jv=0;
 if(F.w||!land(P.x,P.y)){burst(P.x,P.y,'#d8f4ff',12,10,1,1);return}
 puff(P.x,P.y,'dust');nSnd(lookK('land'),.8);const lv=Math.round((F.h0-F.h1-6)/CTH);
 if(lv>=1){flash=1;shake=Math.max(shake,lv>=2?.7:.45);rumble(lv>=2?1:.7,.5,lv>=2?320:220);pHurtSnd();P.hurt=.3;burst(P.x,P.y,'#e03a3a',lv>=2?12:8,14,1,1);hurtP(lv>=2?50:25,'fall')}}
/* how far a creature keeps from cliffs: its whole body, not just its middle (Tavis: heads, tails and halves of bodies
   went into the rock, or hung over a lip). The body is the model's own footprint (its first frame, scaled to the animal):
   points along its length from tail to nose, about every half tile so no cliff band (at least that wide) slips between
   two, and one each side of the middle. Each must be off the band (CDG: distance to ground that can't be stood on) by a
   margin, and at the height the animal stands at (a point past the band on a top above, or out over a drop, fails).
   bodyClr: the worst point's margin (<0: something is in the rock or over the edge). dg224 */
const FPC={};function fpOf(e){const k=(e.mdk||e.k)+'|'+(e.bsz||1);if(FPC[k]!==undefined)return FPC[k];const md=MD[e.mdk||e.k]||MD[e.k];
 if(!md||!md.ex)return null;/* (models come in as the game loads: none yet, look again next time) */
 const sc=(e.bsz||1)/TU,F=md.ex[1]*sc,B=-md.ex[0]*sc,W=md.ex[3]*sc,pts=[],n=Math.max(2,Math.ceil((F+B)*.9/.45));
 for(let i=0;i<=n;i++){const t=-B*.9+(F+B)*.9*i/n;if(Math.abs(t)<.2)continue;const end=Math.min(Math.abs(t)/(t>0?F:B),1);pts.push([t,0,end>.8?.03:.1])}
 if(W>.25)pts.push([0,W*.7,.06],[0,-W*.7,.06]);return FPC[k]={F,B,W,pts}}
/* Keep the player's small vine-foot blocker. For animals, measure from the
   stone column to the whole rotated model, from nose to tail. A signed gap lets a creature already in the rock work its way out. */
function spireGap(e,f,x,y,a){
 const radius=20/TU,range=radius+(f?Math.max(f.F,f.B)+f.W:e.r);
 let gap=Infinity;
 for(const v of SVINES){
  const dx=v.spire.x-x,dy=v.spire.y-y;
  if(Math.abs(dx)>range+.15||Math.abs(dy)>range+.15)continue;
  if(!f){gap=Math.min(gap,Math.hypot(dx,dy)-radius-e.r);continue}
  const c=Math.cos(a),s=Math.sin(a),along=dx*c+dy*s;
  const u=Math.max(along-f.F,-along-f.B),w=Math.abs(dy*c-dx*s)-f.W;
  gap=Math.min(gap,(u>0&&w>0?Math.hypot(u,w):Math.max(u,w))-radius)}
 return gap}
// A long animal can span both landings. Only accept a height difference when
// both samples follow the same ramp, inside its width and at its own level.
function onRampFloor(r,x,y,h){
 const dx=x-r.x,dy=y-r.y;
 if(Math.abs(dy*r.nx-dx*r.ny)>RW2)return false;
 const a=dx*r.nx+dy*r.ny;
 return Math.abs(h-CTH*(r.lv+rampRise(a)))<5}
function followsRamp(x,y,h,px,py,ph){
 const ramps=RMPB.get(Math.floor(y/8)*4096+Math.floor(x/8));
 return !!ramps&&ramps.some(r=>onRampFloor(r,x,y,h)&&onRampFloor(r,px,py,ph))}
/* (when something is in the way, how much: the shortfalls added up, a whole one for each point at another height, so
   backing a head out of the rock bit by bit counts as better each step and the animal can work itself free) */
function bodyClr(e,x,y,a){const f=fpOf(e),gap=spireGap(e,f,x,y,a);if(!CDG)return gap;
 const c0=gridAt(CDG,x,y)-(f?Math.min(.45,e.r*.5+.08):Math.min(1.1,e.r+.12));if(!f)return Math.min(gap,c0);const h=cliffH(x,y),ca=Math.cos(a),sa=Math.sin(a);let m=Math.min(gap,c0),bad=Math.max(0,-gap)+Math.max(0,-c0);
 for(const[t,l,nd]of f.pts){const px=x+ca*t-sa*l,py=y+sa*t+ca*l,c=gridAt(CDG,px,py)-nd;if(c<m)m=c;if(c<0)bad-=c;
  const ph=cliffH(px,py);if(Math.abs(ph-h)>12&&land(px,py)&&!followsRamp(x,y,h,px,py,ph))bad+=1+Math.max(0,c)}/* (past the band: the further past, the worse) */
 return bad>0?-bad:m}
const bodyCk=e=>(CDG||SVINES.length)&&e.dino&&!e.sp.fly&&!e.sp.aq&&!e.pool;
// Species rules stay independent of model scaling, including babies.
// Ignore sub-pixel variation at landings. Existing high-ground animals can descend.
const LOWLAND={bronto:1,rex:1,spino:1,mammoth:1,pachyrhino:1};
/* (yours go wherever you do) */
const lowOnly=d=>LOWLAND[d.k]&&!d.tame;
const PREFERS_FLAT={trike:1,stego:1,aurochs:1};
function rampHeight(h){const flat=Math.round(h/CTH)*CTH;return Math.abs(flat-h)<1?flat:h}
function uphill(d,x,y){
 return lowOnly(d)&&PHG&&rampHeight(cliffH(x,y))>rampHeight(cliffH(d.x,d.y))}
function cliffClear(e,x,y){if(!bodyCk(e))return true;
 /* never a step that changes level (a shove by a boulder, a knock-back: across a thin band onto the top, a pop) */
 const h0=cliffH(e.x,e.y),h1=cliffH(x,y);if(lowOnly(e)&&rampHeight(h1)>rampHeight(h0))return false;
 if(Math.abs(h1-h0)>8&&land(x,y)&&land(e.x,e.y))return false;
 const q=Math.hypot(x-e.x,y-e.y);if(q>.3){
  const f=fpOf(e),start=Math.min(0,spireGap(e,f,e.x,e.y,e.ang));
  for(let i=1,n=Math.ceil(q/.25);i<n;i++){const u=i/n,mx=e.x+(x-e.x)*u,my=e.y+(y-e.y)*u;if(CDG&&land(mx,my)&&(gridAt(CDG,mx,my)<.02||Math.abs(cliffH(mx,my)-h0)>8))return false;
  if(spireGap(e,f,mx,my,e.ang)<start)return false}}
 const c=bodyClr(e,x,y,e.ang);if(c>=0)return true;
 /* one already too close may still move to where it's less so */
 return c>bodyClr(e,e.x,e.y,e.ang)+1e-5}
/* turning near a cliff: a turn that would swing the head or tail into the rock is held, and the animal backs off a little
   (the way that frees it most) so it can come round */
function turnClr(e,a0,dt){if(!bodyCk(e)||!land(e.x,e.y))return true;const c=bodyClr(e,e.x,e.y,e.ang);if(c>=0)return true;const c0=bodyClr(e,e.x,e.y,a0);if(c>c0-1e-5)return true;
 const st=Math.min(.12,1.2*dt);let bx=0,by=0,bc=c;for(let i=0;i<8;i++){const a=i*PI/4,x=e.x+Math.cos(a)*st,y=e.y+Math.sin(a)*st;if(!canStand(x,y,e.r)||uphill(e,x,y))continue;const v=bodyClr(e,x,y,e.ang);if(v>bc){bc=v;bx=x;by=y}}
 if(bc>=0||bc>c0){e.x=bx;e.y=by;return true}
 const nb=[];for(let i=0;i<8;i++){const a=i*PI/4,x=e.x+Math.cos(a)*st,y=e.y+Math.sin(a)*st;if(canStand(x,y,e.r)&&!uphill(e,x,y)){const v=bodyClr(e,x,y,a0);if(v>c0+1e-5)nb.push([v,x,y])}}
 if(nb.length){nb.sort((p,q)=>q[0]-p[0]);e.x=nb[0][1];e.y=nb[0][2]}return false}
/* a creature standing with part of itself in the rock (one from an older save, or squeezed in somehow) eases itself free
   even while it stands still: a small step or a small turn, whichever frees it most, four times a second */
function unwedge(d){const c=bodyClr(d,d.x,d.y,d.ang);if(c>=0)return;let b=null,bc=c;
 for(let i=0;i<8;i++){const a=i*PI/4,x=d.x+Math.cos(a)*.1,y=d.y+Math.sin(a)*.1;if(!canStand(x,y,d.r)||uphill(d,x,y)||Math.abs(cliffH(x,y)-cliffH(d.x,d.y))>8)continue;const v=bodyClr(d,x,y,d.ang);if(v>bc){bc=v;b=[x,y,d.ang]}}
 for(const da of[-.25,.25]){const v=bodyClr(d,d.x,d.y,d.ang+da);if(v>bc){bc=v;b=[d.x,d.y,d.ang+da]}}
 if(b){d.x=b[0];d.y=b[1];d.ang=b[2]}}
/* how far in front of a creature's middle its head reaches (tiles): from the model's furthest part, cached per kind */
const HEADR={};function headR(e){const k=e.mdk||e.k;if(HEADR[k]!=null)return HEADR[k];const md=MD[k]||MD[e.k];if(!md||!md.rad)return 0;return HEADR[k]=Math.max(0,Math.min(2.2,md.rad/TU*.8*(e.bsz||1)))}
function canStand(x,y,r,check=walk){const m=Math.min(r,.35);return check(x,y)&&check(x+m,y)&&check(x-m,y)&&check(x,y+m)&&check(x,y-m)}
/* with a raft the player can also stand on open water */
/* on your parasaurolophus: dry ground, fords and shallows it can wade, not deep water or tar */
const rideWet=(x,y)=>fordAt(x,y)||-SDw(x,y)<.8&&!tarAt(x,y);
const pOk=(x,y)=>P.mnt&&!P.riding&&!land(x,y)&&!rideWet(x,y)?false:P.riding?(!land(x,y)&&x>1.5&&y>1.5&&x<N-1.5&&y<N-1.5):walk(x,y)||(!land(x,y)&&x>1.5&&y>1.5&&x<N-1.5&&y<N-1.5);
/* the player's body (.22 each way) has to be clear of water, blocked tiles, the map's edge and cliff bands, except that
   on a plateau it may stand right at the edge: its centre may go into the band where edgeTop allows (and then only the
   centre is checked against cliffs). The strip reaches as deep as the band (EDGE_DEEP), so it joins the open ground
   behind it with no seam between. href: when moving, the height the player stands at; a spot on the strip only counts
   at that height, so walking can never take you up or down a level (where two faces stand one above the other, the
   lower face's strip lies right in front of the upper one) */
const pOkN=(x,y)=>P.mnt&&!land(x,y)&&!rideWet(x,y)?false:P.riding?pOk(x,y):(land(x,y)&&!BLK[Math.floor(y)*N+Math.floor(x)])||(!land(x,y)&&x>1.5&&y>1.5&&x<N-1.5&&y<N-1.5);
// Half-tile cliff samples can close a flat passage when only the outer
// footprint samples touch the band. Check the finite faces, including their
// endpoints, before allowing a player to walk along the foot of the wall.
function clearCliffFoot(x,y,r,h){
 if(!CLB||!land(x,y)||onDrop(x,y)||Math.abs(gridAt(PHG,x,y)-h)>2)return false;
 const level=Math.round(h/CTH)*CTH;
 if(Math.abs(h-level)>1)return false;
 let near=false;
 for(const c of clNear(x,y)){
  if(Math.abs(x-c.x)>2||Math.abs(y-c.y)>2)continue;
  const dx=c.bx-c.ax,dy=c.by-c.ay;
  const t=Math.max(0,Math.min(1,((x-c.ax)*dx+(y-c.ay)*dy)/(dx*dx+dy*dy||1)));
  const ex=x-c.ax-t*dx,ey=y-c.ay-t*dy,d2=ex*ex+ey*ey;
  if(d2>1)continue;
  // Keep space for the projecting bottom row of rock on the exposed side.
  if(ex*c.nx+ey*c.ny<0||c.side||c.lv*CTH!==level)return false;
  const L=Math.hypot(dx,dy);
  if(!L||d2<r*r)return false;
  const along=((x-c.ax)*dx+(y-c.ay)*dy)/L,out=ex*c.nx+ey*c.ny;
  const foot=cliffFoot(c,L);
  for(let i=2;i<foot.length;i+=2){
   const u=foot[i]-foot[i-2],v=foot[i+1]-foot[i-1],a=along-foot[i-2],b=out-foot[i-1];
   const f=Math.max(0,Math.min(1,(a*u+b*v)/(u*u+v*v||1)));
   if((a-u*f)**2+(b-v*f)**2<r*r)return false}
  near=true}
 return near}
function pStand(x,y,href){const m=.22;if(pOk(x,y)&&pOk(x+m,y)&&pOk(x-m,y)&&pOk(x,y+m)&&pOk(x,y-m))return true;
 if(P.riding||!CDG||!pOkN(x,y))return false;if(!pOkN(x+m,y)||!pOkN(x-m,y)||!pOkN(x,y+m)||!pOkN(x,y-m))return false;
 const h=EDGE_DEEP?edgeTop(x,y,1.6,true):edgeTop(x,y);
 if(h!=null)return href==null||Math.abs(h-href)<=6;
 if(!EDGE_DEEP)return false;
 const floor=cliffH(x,y);
 return (href==null||Math.abs(floor-href)<=2)&&clearCliffFoot(x,y,m,floor)}
const STEPOVER={rex:1,bronto:1,spino:1,stego:1,mammoth:1};
function move(e,dx,dy){if(e===P&&P.tarW){dx*=.3;dy*=.3}const pin=e===P&&CDG&&!pStand(e.x,e.y),href=e===P&&CDG&&!P.riding?cliffH(e.x,e.y):null,cs0=e===P?(x,y)=>pStand(x,y,href)||(pin&&land(x,y)&&gridAt(CDG,x,y)>gridAt(CDG,e.x,e.y)+1e-5):(x,y)=>(canStand(x,y,e.r,creatureWalk)&&cliffClear(e,x,y))||(e.dino&&!e.sp.aq&&!e.sp.fly&&(dSwimOk(e,x,y)||(SWIM[e.k]&&creatureWalk(x,y)&&cliffClear(e,x,y))||(SWIM[e.k]&&!land(e.x,e.y)&&!land(x,y)&&SDw(x,y)>SDw(e.x,e.y)))),/* (a wader at the shore still keeps clear of cliffs: this way round it had none, and could be shoved up onto a top) */
  /* the rex and raptors never set foot (or fin) in the frozen island's zone; one already there can walk out */
  cs1=NOCOLD[e.k]&&!frozenZone(e.x,e.y)?(x,y)=>cs0(x,y)&&!frozenZone(x,y):cs0,
  /* Apex Island's own animals stay on it, and the land animals of elsewhere stay off it (29-apex-island) */
  cs=e.dino&&CRT&&!e.sp.fly&&!e.sp.aq?(e.isl?(x,y)=>cs1(x,y)&&crtZone(x,y):crtZone(e.x,e.y)?cs1:(x,y)=>cs1(x,y)&&!crtZone(x,y)):cs1;
 /* (a wader may also stand right at the water's edge, its body over the water: the strip between dry ground and the shallows) */
 if(e!==P&&e.dino&&!land(e.x,e.y)){dx*=.5;dy*=.5}if(cs(e.x+dx,e.y))e.x+=dx;if(cs(e.x,e.y+dy))e.y+=dy;
 const er=e===P&&P.mnt?mountCfg().wide:/* mounted, you're as wide as it is */e.tame?Math.min(e.r,.7):e.r/* (a big pet squeezes through its gate) */,ti=Math.floor(e.x),tj=Math.floor(e.y),rr=e.r>.5||e===P?2:1;
 for(let j=tj-rr;j<=tj+rr;j++)for(let i=ti-rr;i<=ti+rr;i++){if(i<0||j<0||i>=N||j>=N)continue;const L=pg[j*N+i];if(!L)continue;
  for(const p of L){let sr=solidR(p);if(!sr||GATE[p.k]&&(!e.dino||petThrough(e,p))||(e===P&&p===P.sit))continue;if(e===P&&p.k==='rock'&&P.jz>=3)continue;
   if(e===P&&(p.k==='tree'||p.k==='palm'))sr*=.55;
   const[qx,qy]=cpt(p,e.x,e.y),ax=e.x-qx,ay=e.y-qy,d=Math.hypot(ax,ay),m=sr+er;
   if(e===P&&href!=null&&d<m&&(p.k==='tree'||p.k==='palm'||p.k==='rock')&&Math.abs(cliffH(p.x,p.y)-href)>CTH*.5)continue;
   /* the giants step over boulders instead of getting stuck behind them */
   if(e.dino&&STEPOVER[e.k]&&p.k==='rock')continue;
   if(e.dino&&e.r>.5&&(p.k==='tree'&&p.ts!=='anc'||p.k==='palm')){if(d<m*.85){bendTree(p,e);if(e.mv&&P&&Math.hypot(e.x-P.x,e.y-P.y)<24)folSnd(e,1)}continue}
   if(e===P&&P.mnt&&(p.k==='tree'&&p.ts!=='anc'||p.k==='palm'))continue;/* what you ride pushes its way through, as a wild one does (09 rideTrees) */
   if(e.baby&&e.age<.8&&(p.k==='tree'||p.k==='palm'))continue;
   if(e.dino&&e.r>.5&&p.k==='rock'){const m2=sr+e.r*.5;if(d<m2&&d>1e-4){const nx=e.x+ax/d*(m2-d),ny=e.y+ay/d*(m2-d);if(cs(nx,ny)){e.x=nx;e.y=ny}}continue}
   if(d<m&&d>1e-4){const nx=e.x+ax/d*(m-d),ny=e.y+ay/d*(m-d);if(cs(nx,ny)){e.x=nx;e.y=ny}
    if(e.dino&&!e.tame&&p.k==='spike'&&e.spk<=0){e.spk=.6;p.hp-=2;if(p.hp<=0)p.gone=1;damageDino(e,SPIKE_DMG,p.x,p.y,0)}
}}}}
/* a big creature pushing through a tree: the tree bends away from it (in the real direction), follows it round as it
   passes, then eases back upright. p.lx/p.ly: tilt (radians) at the crown, as a horizontal direction p.lx/p.ly is the lean (top offset as a share of height) */
function bendTree(p,e){const fx=Math.cos(e.ang),fy=Math.sin(e.ang),dx=p.x-e.x,dy=p.y-e.y;
 /* pushed aside, out of the creature's path (so the crown never sits inside its body), and a little forward; which side
    is fixed when the push starts, so the tree doesn't flip over as the creature walks past */
 if(!(p.lp>0)){leaves(p.x,p.y,3);p.ls=fx*dy-fy*dx>=0?1:-1}
 const ox=-fy*p.ls,oy=fx*p.ls,hx=ox*.88+fx*.4,hy=oy*.88+fy*.4,hq=Math.hypot(hx,hy)||1,A=Math.min(.55,.3+e.r*.15);p.lp=.3;p.ltx=hx/hq*A;p.lty=hy/hq*A;
 const sx=scr(p)[0]-scr(e)[0];p.bend=1;p.bdir=sx>=0?1:-1}
function leanStep(p,dt){p.lp=(p.lp||0)-dt;const on=p.lp>0,tx=on?p.ltx:0,ty=on?p.lty:0;dt=Math.min(dt,.05);
 p.lvx=(p.lvx||0)+((tx-(p.lx||0))*55-(p.lvx||0)*13)*dt;p.lvy=(p.lvy||0)+((ty-(p.ly||0))*55-(p.lvy||0)*13)*dt;p.lx=(p.lx||0)+p.lvx*dt;p.ly=(p.ly||0)+p.lvy*dt;
 if(!on&&Math.abs(p.lx)+Math.abs(p.ly)+Math.abs(p.lvx)+Math.abs(p.lvy)<.002)p.lx=p.ly=p.lvx=p.lvy=0}
function turn(e,tg,dt,rate){/* a heading that isn't a number would make the model vanish: ignore a bad target, and repair a bad heading
   (logged once, so a debug log shows where it came from) */
 if(!Number.isFinite(tg)){if(e.dino&&!e.nanT){e.nanT=1;try{logInc(`bad target heading ${e.k} ${e.st}/${e.goal||'-'}`,pbW,pbH)}catch(_){}}return}if(!Number.isFinite(e.ang)){if(e.dino&&!e.nanL){e.nanL=1;try{logInc(`bad heading ${e.k} ${e.st}/${e.goal||'-'}`,pbW,pbH)}catch(_){}}e.ang=tg;return}
 const d=((tg-e.ang+PI)%TAU+TAU)%TAU-PI,m=rate*dt,a0=e.ang;e.ang+=Math.max(-m,Math.min(m,d));if(e.dino&&d&&!turnClr(e,a0,dt))e.ang=a0}
const dirOf=a=>((Math.round(a/(PI/4))%8)+8)%8;

/* ---------- navigation: flow fields toward the player ---------- */
/* distances in full precision: stored rounded to float32, a tile could look improvable every time it was re-checked,
   and the search went round and round (a long pause, sometimes seconds, sometimes out of memory) */
/* route maps for chasing: only ever filled in a window round the player (2*NR+1 tiles square), so they are that size,
   not the size of the world; nLoc turns a map tile into its place in the window (-1 outside it) */
const NR=34,NWS=2*NR+1;let NW=[0,0,0,0];
const NAV={s:new Float64Array(NWS*NWS).fill(1e9),l:new Float64Array(NWS*NWS).fill(1e9),cs:new Float32Array(NWS*NWS),cl:new Float32Array(NWS*NWS),t:0,pk:-1,pw:null};
const EX=new Uint8Array((N+1)*(N+1)),EY=new Uint8Array((N+1)*(N+1));
const nLoc=(i,j)=>{const a=i-NW[0],b=j-NW[2];return a<0||b<0||i>NW[1]||j>NW[3]?-1:b*NWS+a};
const navD=(D,i,j)=>{const q=nLoc(i,j);return q<0?1e9:D[q]};
// The shared chase map uses tile centers. Include marked shallows while
// leaving deep river tiles, peaks and cliff edges blocked.
const navTile=k=>(T[k]||(FORD&&FORD[k]>=128))&&!BLK[k]&&!(CTB&&CTB[k]);
function navUpdate(pk){const{cs,cl}=NAV,pi=pk%N,pj=(pk/N)|0,i0=Math.max(0,pi-NR),i1=Math.min(N-1,pi+NR),j0=Math.max(0,pj-NR),j1=Math.min(N-1,pj+NR);NW=[i0,i1,j0,j1];for(const[A,k]of NAV.we||[])A[k]=0;NAV.we=[];
 /* (1: a wall, 2: a small gate, 3: a big one; tilePath lets your pets through the ones they may use) */
 for(const p of walls){const v=p.k==='gate'?2:p.k==='bgate'?3:1;if(Math.abs(p.ax-p.bx)<.01){const k=Math.round(Math.min(p.ay,p.by))*(N+1)+Math.round(p.ax);EX[k]=v;NAV.we.push([EX,k])}else{const k=Math.round(p.ay)*(N+1)+Math.round(Math.min(p.ax,p.bx));EY[k]=v;NAV.we.push([EY,k])}}
 const wk=(i,j)=>i>=0&&j>=0&&i<N&&j<N&&navTile(j*N+i);cs.fill(0);cl.fill(0);
 for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const k=j*N+i,q=(j-j0)*NWS+(i-i0);if(!navTile(k))continue;cs[q]=1;cl[q]=(!wk(i+1,j)||!wk(i-1,j)||!wk(i,j+1)||!wk(i,j-1))?4:1;
  const L=pg[k];if(L)for(const p of L){const sr=solidR(p);if(!sr||WALL[p.k])continue;cs[q]+=sr>.25?3:1.5;cl[q]+=p.k==='rock'?14:1}}
 for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const L=pg[j*N+i];if(L)for(const p of L)if(p.k==='rock'&&p.amt>0)for(let v=-1;v<=1;v++)for(let u=-1;u<=1;u++){if(!u&&!v)continue;const ni=i+u,nj=j+v;if(ni<i0||nj<j0||ni>i1||nj>j1)continue;const q=(nj-j0)*NWS+(ni-i0);if(cl[q])cl[q]+=5}}
 for(const f of fires)if(f.fuel>0)for(let v=-3;v<=3;v++)for(let u=-3;u<=3;u++){const i=Math.floor(f.x)+u,j=Math.floor(f.y)+v;if(u*u+v*v>10)continue;const q=nLoc(i,j);if(q<0)continue;if(cs[q])cs[q]+=6;if(cl[q])cl[q]+=6}
 dijkstra(NAV.s,cs,pk);dijkstra(NAV.l,cl,pk);NAV.pw=NW;NAV.pk=pk;NAV.t=.7}
/* cheapest way back to the player from every tile of the window (C: cost to step onto a tile, 0 = can't) */
function dijkstra(D,C,src){const[i0,i1,j0,j1]=NW;D.fill(1e9);const s0=nLoc(src%N,(src/N)|0);if(s0<0)return;
 D[s0]=0;const hk=[s0],hd=[0];
 const push=(k,d)=>{let i=hk.length;hk.push(k);hd.push(d);while(i>0){const p=(i-1)>>1;if(hd[p]<=d)break;hk[i]=hk[p];hd[i]=hd[p];i=p}hk[i]=k;hd[i]=d};
 while(hk.length){const q=hk[0],d=hd[0],lk=hk.pop(),ld=hd.pop();if(hk.length){let i=0;const n=hk.length;for(;;){let c=2*i+1;if(c>=n)break;if(c+1<n&&hd[c+1]<hd[c])c++;if(hd[c]>=ld)break;hk[i]=hk[c];hd[i]=hd[c];i=c}hk[i]=lk;hd[i]=ld}
  if(d>D[q])continue;const li=q%NWS,lj=(q/NWS)|0,i=li+i0,j=lj+j0,k=j*N+i;
  for(let v=-1;v<=1;v++)for(let u=-1;u<=1;u++){if(!u&&!v)continue;const ni=i+u,nj=j+v;if(ni<i0||nj<j0||ni>i1||nj>j1)continue;const nq=(lj+v)*NWS+li+u,nk=nj*N+ni,cc=C[nq];if(!cc)continue;
   if(u&&v&&(!C[lj*NWS+li+u]||!C[(lj+v)*NWS+li]))continue;let wc=0;const cx=Math.max(i,ni),cy=Math.max(j,nj);
   if(u&&!v)wc=EX[j*(N+1)+cx]?30:0;else if(v&&!u)wc=EY[cy*(N+1)+i]?30:0;else if(EX[(cy-1)*(N+1)+cx]||EX[cy*(N+1)+cx]||EY[cy*(N+1)+cx-1]||EY[cy*(N+1)+cx])continue;
   if(CTHt&&Math.abs(CTHt[k]-CTHt[nk])>26)continue;
   const nd=d+(u&&v?1.414:1)*cc+wc;if(nd<D[nq]){D[nq]=nd;push(nq,nd)}}}}
function clearLine(x0,y0,x1,y1,r,big,d){
 let lastH=d&&lowOnly(d)&&PHG?rampHeight(cliffH(x0,y0)):null;const dx=x1-x0,dy=y1-y0,n=Math.max(1,Math.ceil(Math.hypot(dx,dy)/.3));
 for(let s=1;s<=n;s++){const t=s/n,x=x0+dx*t,y=y0+dy*t;if(!canStand(x,y,r,creatureWalk))return false;
  if(lastH!==null){const h=rampHeight(cliffH(x,y));if(h>lastH)return false;lastH=h}
  const ti=Math.floor(x),tj=Math.floor(y);
  for(let j=tj-1;j<=tj+1;j++)for(let i=ti-1;i<=ti+1;i++){if(i<0||j<0||i>=N||j>=N)continue;const L=pg[j*N+i];if(L)for(const p of L){const sr=solidR(p);if(!sr||(big&&(p.k==='tree'&&p.ts!=='anc'||p.k==='palm'))||d&&d.tame&&GATE[p.k]&&petThrough(d,p))continue;const[qx,qy]=cpt(p,x,y);if(Math.hypot(qx-x,qy-y)<sr+r*.8)return false}}}return true}
function wadeLine(d,x1,y1){const dx=x1-d.x,dy=y1-d.y,n=Math.max(1,Math.ceil(Math.hypot(dx,dy)/.3));for(let s=1;s<=n;s++){const x=d.x+dx*s/n,y=d.y+dy*s/n;if(!walk(x,y)&&!dSwimOk(d,x,y))return false}return true}
// Keep a pursuing animal lined up instead of flanking into a ramp wall.
function aimAlongRamp(d,gx,gy){
 const ramps=RMPB.get(Math.floor(d.y/8)*4096+Math.floor(d.x/8));
 if(!ramps)return;
 for(const r of ramps){
  const a=(d.x-r.x)*r.nx+(d.y-r.y)*r.ny,b=(gx-r.x)*r.nx+(gy-r.y)*r.ny;
  if(a<RA0-2.5||a>RA1+2.5||Math.abs((d.x-r.x)*r.ny-(d.y-r.y)*r.nx)>RW2)continue;
  if(Math.abs(rampRise(a)-rampRise(b))<.16||Math.abs(b-a)<1)continue;
  if(!onRampFloor(r,d.x,d.y,cliffH(d.x,d.y))||!onRampFloor(r,gx,gy,cliffH(gx,gy)))continue;
  const t=Math.max(RA0-.8,Math.min(RA1+.8,b)),x=r.x+r.nx*t,y=r.y+r.ny*t;
  if((t-a)*(b-a)<=0||!clearLine(d.x,d.y,x,y,d.r,d.r>.5))continue;
  d.gx=x;d.gy=y;return true}}
function steer(d){const D=d.r>.5?NAV.l:NAV.s,dist=Math.hypot(P.x-d.x,P.y-d.y);d.los=false;
 if(LOWLAND[d.k]&&PHG&&groundRoute(P.x,P.y)&&groundRoute(d.x,d.y)){
  if(uphill(d,P.x,P.y)){d.gx=d.x;d.gy=d.y;return}
  if(dist<10&&aimAlongRamp(d,P.x,P.y))return;
  if(!clearLine(d.x,d.y,P.x,P.y,d.r*.6,true,d)){
   const [vx,vy]=routeTo(d,P.x,P.y,true);d.gx=d.x+vx;d.gy=d.y+vy;return}
  d.gx=P.x;d.gy=P.y;d.los=true;return}
 if(dist<10&&aimAlongRamp(d,P.x,P.y))return;
 if(dist<7&&clearLine(d.x,d.y,P.x,P.y,d.r>.5?d.r*.6:d.r,d.r>.5)){d.gx=P.x;d.gy=P.y;d.los=true;return}
 /* you're in the water, within the depth this one will wade to: straight in after you (the route map covers land and fords) */
 if(SWIM[d.k]&&dist<10&&!land(P.x,P.y)&&dSwimOk(d,P.x,P.y)&&wadeLine(d,P.x,P.y)){d.gx=P.x;d.gy=P.y;d.los=true;return}
 let i=Math.floor(d.x),j=Math.floor(d.y),gx=null,gy=null;if(navD(D,i,j)>=1e9){d.gx=P.x;d.gy=P.y;return}
 for(let s=0;s<6;s++){let bk=-1,bd=navD(D,i,j);for(let v=-1;v<=1;v++)for(let u=-1;u<=1;u++){if(!u&&!v)continue;const ni=i+u,nj=j+v;if(ni<0||nj<0||ni>=N||nj>=N)continue;const dv=navD(D,ni,nj);if(dv<bd){bd=dv;bk=nj*N+ni}}
  if(bk<0)break;i=bk%N;j=(bk/N)|0;const cx=i+.5,cy=j+.5;if(gx===null||clearLine(d.x,d.y,cx,cy,d.r>.5?d.r*.6:d.r,d.r>.5)){gx=cx;gy=cy}else break;if(bd===0)break}
 if(gx===null){gx=P.x;gy=P.y}d.gx=gx;d.gy=gy;aimAlongRamp(d,gx,gy)}

/* ---------- wandering: rest and travel, herds that keep formation, paths round obstacles ---------- */
/* per species: rest (seconds between trips), trip (tiles), pace (share of walking speed on a trip), gap (formation spacing),
   spread (how far a resting herd drifts from its leader), drink (chance a trip heads for the shore) */
const WAN={
 compy:{rest:[6,16],trip:[6,14],pace:.9,gap:.75,spread:2.5,drink:.1},
 raptor:{rest:[10,24],trip:[14,28],pace:.9,gap:1.1,spread:3,drink:.15},
 rex:{rest:[12,28],trip:[18,34],pace:.85,gap:2.2,spread:4,drink:.2},
 spino:{rest:[12,28],trip:[16,30],pace:.85,gap:2.2,spread:4,drink:.35},
 saber:{rest:[10,24],trip:[14,28],pace:.9,gap:1.2,spread:3,drink:.15},
 trike:{rest:[35,70],trip:[6,14],pace:.85,gap:1.7,spread:4,drink:.2},
 stego:{rest:[35,70],trip:[6,13],pace:.85,gap:2.1,spread:4.5,drink:.2},
 pachy:{rest:[32,65],trip:[6,14],pace:.85,gap:1.3,spread:3.5,drink:.2},
 para:{rest:[35,75],trip:[8,16],pace:.85,gap:1.5,spread:4.5,drink:.25},
 bronto:{rest:[40,80],trip:[8,16],pace:.85,gap:2.8,spread:6,drink:.2},
 mammoth:{rest:[35,75],trip:[8,16],pace:.85,gap:1.9,spread:5,drink:.2},
 pachyrhino:{rest:[35,70],trip:[6,14],pace:.8,gap:1.6,spread:3.5,drink:.2},
 santuccimeryx:{rest:[20,45],trip:[5,12],pace:.9,gap:1.1,spread:3,drink:.25},
 aurochs:{rest:[30,70],trip:[8,16],pace:.85,gap:1.6,spread:4.5,drink:.25}},WAN0={rest:[20,45],trip:[8,18],pace:.85,gap:1.5,spread:4,drink:.15};
/* creatures that push through (or, for babies, slip between) trees */
const wBig=d=>d.r>.5||(d.baby&&d.age<.8);
const rr2=(a)=>a[0]+R()*(a[1]-a[0]),angD=(a,b)=>((a-b+PI)%TAU+TAU)%TAU-PI;
/* how fast a wandering creature can swing its heading (radians a second): slower than its combat turn, so big ones arc round */
const wTurn=s=>Math.max(.8,Math.min(2.4,s.tr*.45));

/* a coarse path over tiles (A*): eight ways, no cutting corners, player-built walls block; big creatures keep off the edges
   of cliffs and water and avoid rocks; trees cost small ones a detour (big ones push through); open-ground grazers keep to
   the plains. Then smoothed into straight runs wherever the way is clear. Returns a list of points, or null */
const AST={g:null,p:null,v:null,c:null,gen:0,n:0};
/* room to stand at (x,y) for a creature that can't push through trees */
function ptClear(x,y,r,rocksOnly,d){const ti=Math.floor(x),tj=Math.floor(y);for(let j=tj-1;j<=tj+1;j++)for(let i=ti-1;i<=ti+1;i++){if(i<0||j<0||i>=N||j>=N)continue;const L=pg[j*N+i];if(L)for(const p of L){const sr=solidR(p);if(!sr||d&&d.tame&&GATE[p.k]&&petThrough(d,p))continue;if(rocksOnly&&(p.k==='tree'||p.k==='palm'))continue;const[qx,qy]=cpt(p,x,y);if(Math.hypot(qx-x,qy-y)<sr+r*(rocksOnly?.95:.8))return false}}return true}
/* wide: look further round for the way (a ramp on the far side of a hill) */
function tilePath(d,gx,gy,wide){
 AST.n++;const gen=++AST.gen,s=d.sp,big=wBig(d),si=Math.floor(d.x),sj=Math.floor(d.y),ti=Math.floor(gx),tj=Math.floor(gy);
 if(si===ti&&sj===tj)return[[gx,gy]];
 const M=wide?26:12,i0=Math.max(1,Math.min(si,ti)-M),i1=Math.min(N-2,Math.max(si,ti)+M),j0=Math.max(1,Math.min(sj,tj)-M),j1=Math.min(N-2,Math.max(sj,tj)+M);
 /* scratch only for the box searched (start, goal and the 12-tile margin), not the whole world: L = place in the box */
 const bi=Math.min(i0,si,ti),bj=Math.min(j0,sj,tj),BW=Math.max(i1,si,ti)-bi+1,BH=Math.max(j1,sj,tj)-bj+1,L=k=>((k/N|0)-bj)*BW+(k%N-bi);
 if(!AST.g||AST.g.length<BW*BH){const z=Math.max(BW*BH,4096)*2;AST.g=new Float32Array(z);AST.p=new Int32Array(z);AST.v=new Uint32Array(z);AST.c=new Uint32Array(z)}const{g,p,v,c}=AST;
 const g2=!!d.tame&&petThrough(d,{k:'gate'}),g3=!!d.tame&&petThrough(d,{k:'bgate'}),shut=v=>v&&!(v===2&&g2||v===3&&g3);
 const ok=(i,j)=>creatureWalk(i+.5,j+.5)&&(d.r>.5?canStand(i+.5,j+.5,d.r,creatureWalk):big?canStand(i+.5,j+.5,d.r,creatureWalk)&&ptClear(i+.5,j+.5,d.r,1):ptClear(i+.5,j+.5,d.r));
 const cost=(i,j)=>{let q=1;if(big&&(!walk(i+1.5,j+.5)||!walk(i-.5,j+.5)||!walk(i+.5,j+1.5)||!walk(i+.5,j-.5)))q+=3;
  if(s.open&&tile(i,j)!==2)q+=6;const L=pg[j*N+i];if(L)for(const o of L){const sr=solidR(o);if(!sr||WALL[o.k])continue;q+=o.k==='rock'?(big?12:3):big?.3:1.5}
  for(const f of fires)if(f.fuel>0&&Math.abs(f.x-i-.5)<3.5&&Math.abs(f.y-j-.5)<3.5)q+=8;return q};
 const h=(i,j)=>{const a=Math.abs(i-ti),b=Math.abs(j-tj);return(a+b-.586*Math.min(a,b))*1.15};
 const hk=[],hf=[],push=(k,f)=>{let n=hk.length;hk.push(k);hf.push(f);while(n>0){const q=(n-1)>>1;if(hf[q]<=f)break;hk[n]=hk[q];hf[n]=hf[q];n=q}hk[n]=k;hf[n]=f};
 const pop=()=>{const k=hk[0],lk=hk.pop(),lf=hf.pop();if(hk.length){let n=0;const m=hk.length;for(;;){let q=2*n+1;if(q>=m)break;if(q+1<m&&hf[q+1]<hf[q])q++;if(hf[q]>=lf)break;hk[n]=hk[q];hf[n]=hf[q];n=q}hk[n]=lk;hf[n]=lf}return k};
 const sk=sj*N+si,tk=tj*N+ti,sq=L(sk);v[sq]=gen;g[sq]=0;p[sq]=-1;push(sk,h(si,sj));let found=false,exp=0,bestK=sk,bestH=1e9;
 while(hk.length&&exp<(wide?9000:2600)){const k=pop(),kq=L(k);if(c[kq]===gen)continue;c[kq]=gen;exp++;if(k===tk){found=true;break}
  const i=k%N,j=(k/N)|0,hh=h(i,j);if(hh<bestH){bestH=hh;bestK=k}
  for(let dj=-1;dj<=1;dj++)for(let di=-1;di<=1;di++){if(!di&&!dj)continue;const ni=i+di,nj=j+dj;if(ni<i0||nj<j0||ni>i1||nj>j1)continue;const nk=nj*N+ni,nq=(nj-bj)*BW+(ni-bi);if(c[nq]===gen)continue;
   if(nk!==tk&&!ok(ni,nj))continue;if(di&&dj&&(!ok(i+di,j)||!ok(i,j+dj)))continue;
   const cx=Math.max(i,ni),cy=Math.max(j,nj);
   if(di&&!dj){if(shut(EX[j*(N+1)+cx]))continue}else if(dj&&!di){if(shut(EY[cy*(N+1)+i]))continue}else if(EX[(cy-1)*(N+1)+cx]||EX[cy*(N+1)+cx]||EY[cy*(N+1)+cx-1]||EY[cy*(N+1)+cx])continue;
   const rise=CTHt?rampHeight(CTHt[nk])-rampHeight(CTHt[k]):0;
   if(Math.abs(rise)>26||(lowOnly(d)&&rise>0))continue;
   const ng=g[kq]+(di&&dj?1.414:1)*cost(ni,nj)+(PREFERS_FLAT[d.k]?Math.abs(rise)*.15:0);if(v[nq]!==gen||ng<g[nq]){v[nq]=gen;g[nq]=ng;p[nq]=k;push(nk,ng+h(ni,nj))}}}
 /* not reachable: settle for the closest tile it could get to, if that is a real step towards it */
 let end=tk;if(!found){if(bestK===sk||bestH>Math.hypot(gx-d.x,gy-d.y)*.7)return null;end=bestK}
 const pts=[];for(let k=end;k!==-1&&k!==sk;k=p[L(k)])pts.push([k%N+.5,((k/N)|0)+.5]);pts.reverse();if(found)pts[pts.length-1]=[gx,gy];
 if(!pts.length)return null;
 /* smoothing: from each corner, skip ahead to the furthest point still in a clear straight line */
 const rr=d.r,out=[];let ax=d.x,ay=d.y,a=0;
 /* can't even see the first corner from here (squeezed against water or a rock): step to the middle of this tile first */
 if(!clearLine(ax,ay,pts[0][0],pts[0][1],rr,big,d)&&walk(si+.5,sj+.5)){out.push([si+.5,sj+.5]);ax=si+.5;ay=sj+.5}
 while(a<pts.length){let b=a;for(let q=Math.min(pts.length-1,a+14);q>a;q--)if(clearLine(ax,ay,pts[q][0],pts[q][1],rr,big,d)){b=q;break}
  out.push(pts[b]);ax=pts[b][0];ay=pts[b][1];a=b+1}
 return out}

/* where to go next: mostly somewhere ahead (within about 70 degrees), in the creature's home ground, now and then the
   shore for a drink; open-ground grazers only pick open plains */
const shoreNear=(x,y)=>{for(let a=0;a<8;a++){const c=Math.cos(a*PI/4)*1.8,s=Math.sin(a*PI/4)*1.8;if(!land(x+c,y+s))return true}return false};
function pickTrip(d,W){const s=d.sp,hm=s.home||s.bio,drink=R()<W.drink,any=d.ab>0,NN=BABY[d.k]?nestOf(d.g):null;d.ab=0;let best=null,bs=-1e9;
 for(let t=0;t<16;t++){const fwd=!any&&t<11,a=d.hd+(fwd?(R()-.5)*2.4:R()*TAU),L=rr2(W.trip),x=d.x+Math.cos(a)*L,y=d.y+Math.sin(a)*L;
  if(x<3||y<3||x>N-3||y>N-3||!canStand(x,y,d.r)||nearFire(x,y,6))continue;if(s.open&&!openOk(x,y,3,2.2))continue;if(NN&&Math.hypot(x-NN.x,y-NN.y)>9)continue;
  if(uphill(d,x,y))continue;
  let sc=R()-(fwd?0:1.5);if(!crdRoom(d,x,y))sc-=4;
  if(PREFERS_FLAT[d.k]&&Math.abs(cliffH(x,y)-cliffH(d.x,d.y))>2)sc-=3;
  if(LOWLAND[d.k]&&cliffH(x,y)<cliffH(d.x,d.y)-2)sc+=3;
  if(hm&&hm.includes(tile(Math.floor(x),Math.floor(y))))sc+=2;if(drink&&shoreNear(x,y))sc+=3;
  if(P&&Math.hypot(x-P.x,y-P.y)>SPN)sc-=1;
  /* uneasy (a hunter shadowing the herd): trips that take them further from it */
  if(d.unT>0)sc+=(Math.hypot(x-d.unX,y-d.unY)-Math.hypot(d.x-d.unX,d.y-d.unY))*.3;
  if(sc>bs){bs=sc;best=[x,y]}}
 return best}
/* a short shuffle while resting, or (for waders) a few steps out into the shallows */
function pickStep(d,W,far){const s=d.sp;
 if(SWIM[d.k]>=.8&&!far&&R()<(SWIM[d.k]>=2?.4:SWIM[d.k]>=1?.25:.12))for(let t=0;t<14;t++){const a=R()*TAU,rr=2+R()*(2+SWIM[d.k]*1.5),tx=d.x+Math.cos(a)*rr,ty=d.y+Math.sin(a)*rr;if(land(tx,ty)||!dSwimOk(d,tx,ty))continue;
  let ok=true;for(let u=.1;u<=1&&ok;u+=.1){const x=d.x+(tx-d.x)*u,y=d.y+(ty-d.y)*u;if(!canStand(x,y,d.r)&&!dSwimOk(d,x,y))ok=false}if(ok)return[tx,ty]}
 for(let t=0;t<8;t++){const a=d.hd+(R()-.5)*PI*(far?2:.7),L=far?far*(.4+R()*.6):1+R()*1.8,x=d.x+Math.cos(a)*L,y=d.y+Math.sin(a)*L;
  if(!canStand(x,y,d.r)||!crdRoom(d,x,y)||!clearLine(d.x,d.y,x,y,d.r*.8,wBig(d),d))continue;if(s.open&&!openOk(x,y,2.5,1.8))continue;return[x,y]}return null}
/* plan a trip to (x,y): a path, or a straight line for the shallows */
function wGo(d,x,y,mode,pace){if(uphill(d,x,y))return false;const water=!groundRoute(x,y);d.wade=water;const pth=water||clearLine(d.x,d.y,x,y,d.r*.8,wBig(d),d)?[[x,y]]:tilePath(d,x,y);
 if(!pth)return false;d.path=pth;d.pi=0;d.wm=mode;d.pace=pace;d.tx=x;d.ty=y;d.wsk=0;d.rp=0;d.sc=.4;return true}

/* smooth walking: speed eases up and down (and in on arrival), the heading swings at a limited rate and the creature slows
   for a sharp turn instead of pivoting on the spot; it faces the way it is actually going */
function wMove(d,tx,ty,vt,dt,blend,arrive){const s=d.sp,ex=tx-d.x,ey=ty-d.y,q=Math.hypot(ex,ey);
 let wx=q>1e-3?ex/q:Math.cos(d.hd),wy=q>1e-3?ey/q:Math.sin(d.hd);
 if(blend){wx+=blend[0];wy+=blend[1]}
 if(vt>0){const av=spikeAvoid(d,0,0),c=crdSteer(d,Math.atan2(wy+av[1],wx+av[0]),Math.max(d.wv||0,vt*.7),dt);wx=Math.cos(c[0]);wy=Math.sin(c[0]);vt*=c[1]}
 /* the wanted direction is itself smoothed (about a third of a second), so small corrections never make it sway */
 const wa=Math.atan2(wy,wx);if(d.wa==null||vt<=0&&!(d.cW>0))d.wa=wa;else d.wa+=angD(wa,d.wa)*Math.min(1,dt*3.5);
 const da=angD(d.wa,d.hd),tr=wTurn(s)*(d.wv<s.wsp*.3?1.4:1);
 if(vt>0)d.hd+=Math.max(-tr*dt,Math.min(tr*dt,da));else if(d.wv===0)d.hd=d.ang;
 const c=Math.cos(da);if(c<.7)vt*=Math.max(.22,(c+1)/2.4);
 const acc=s.wsp*.8,dec=s.wsp*1.2;if(arrive)vt=Math.min(vt,Math.sqrt(2*dec*Math.max(0,q-.05)));
 d.wv+=Math.max(-dec*dt,Math.min(acc*dt,vt-d.wv));if(d.wv<.03&&vt<.03)d.wv=0;
 /* stuck: little real progress since last frame (being pushed back by another creature counts); the caller replans */
 if(d.lw>0&&d.lpx!=null){const got=Math.hypot(d.x-d.lpx,d.y-d.lpy);if(got<d.lw*.3)d.wsk=(d.wsk||0)+dt;else d.wsk=Math.max(0,(d.wsk||0)-dt*2)}
 d.lpx=d.x;d.lpy=d.y;d.lw=d.wv>.15?d.wv*dt:0;
 if(d.wv>0){let mx=Math.cos(d.hd)*d.wv*dt,my=Math.sin(d.hd)*d.wv*dt;
  /* Follow the bank unless a ford or an intentional wade leads across. */
  if(!d.wade&&groundRoute(d.x,d.y)&&!groundRoute(d.x+mx*3,d.y+my*3)){if(groundRoute(d.x+mx*3,d.y))my=0;else if(groundRoute(d.x,d.y+my*3))mx=0;else mx=my=0}
  if(mx||my)move(d,mx,my)}
 return q}
/* stuck behind another creature: add a corner beside it to walk round */
function wDetour(d){const fx=Math.cos(d.hd),fy=Math.sin(d.hd);let b=null,bq=1e9;for(const o of dinos){if(o===d||!live(o)||o.sp.fly||o.sp.aq)continue;const dx=o.x-d.x,dy=o.y-d.y,q=Math.hypot(dx,dy);if(q<d.r+o.r+1&&dx*fx+dy*fy>0&&q<bq){bq=q;b=o}}
 if(!b)return false;const cr=fx*(b.y-d.y)-fy*(b.x-d.x),first=cr>0?-1:1;
 for(const sd of[first,-first]){const off=d.r+b.r+.7,x=b.x-fy*sd*off+fx*.3,y=b.y+fx*sd*off+fy*.3;if(canStand(x,y,d.r)&&(d.wade||groundRoute(x,y))&&clearLine(d.x,d.y,x,y,d.r*.8,wBig(d),d)){d.path.splice(d.pi,0,[x,y]);d.sc=1.2;return true}}return false}
/* follow the planned path: aim at the next corner, skip a corner once the one after it is in clear view */
function wFollow(d,dt,vt){if((d.sc=(d.sc||0)-dt)<=0){d.sc=.4;const nx=d.path[d.pi+1];if(nx&&clearLine(d.x,d.y,nx[0],nx[1],d.r,wBig(d),d))d.pi++}
 d.pi=Math.min(d.pi,d.path.length-1);const pt=d.path[d.pi],last=d.pi>=d.path.length-1;
 const q=wMove(d,pt[0],pt[1],vt,dt,null,last);
 if(!last&&q<Math.max(.7,d.r*1.2))d.pi++;
 /* someone's standing on the spot: this will do */
 return last&&(q<.35||d.wsk>.45&&q<1+crdB(d).l*.35)}

/* formation: each follower keeps the same spot behind and beside the leader for the whole trip: a loose V, each a body's
   width clear of the next and half a length back */
function wSlot(d,ld,W){const fol=dinos.filter(o=>o.g===d.g&&o!==ld&&live(o)&&!o.baby),i=Math.max(0,fol.indexOf(d)),row=(i>>1)+1,sd=i%2?1:-1,[gl,gw]=crdGap(d,ld);
 const r2=mkR(d.g*31+i*7);return[row*Math.max(W.gap*.7,gl*.6)*(.9+r2()*.3),sd*row*Math.max(W.gap*.6,gw+.45)*(.95+r2()*.3)]}
/* where a follower's slot is: back along the leader's own footprints (so the herd follows the curve of its route), then
   out to the side; before there are enough footprints, simply behind the leader */
function wSlotPos(ld,b,sd){const C=ld.crumb;let px=ld.x,py=ld.y,left=b;
 if(C&&C.length>1)for(let i=C.length-1;i>=0;i--){const qx=C[i][0],qy=C[i][1],L=Math.hypot(px-qx,py-qy);if(L>=left){const t=left/(L||1),x=px+(qx-px)*t,y=py+(qy-py)*t,ux=(px-qx)/(L||1),uy=(py-qy)/(L||1);return[x-uy*sd,y+ux*sd,ux,uy]}left-=L;px=qx;py=qy}
 const fx=Math.cos(ld.hd),fy=Math.sin(ld.hd),x=px-fx*left,y=py-fy*left;return[x-fy*sd,y+fx*sd,fx,fy]}
function wLeader(d){for(const o of dinos)if(o.g===d.g&&live(o)&&!o.sp.fly&&!o.sp.aq&&!o.baby&&!(o.nest&&o.nest.eggs>0))return o;return d}

/* a baby: on the move it trots at its mother's side; while the herd rests it potters about near her, now and then
   dashes off and back, and never strays far */
function babyWander(d,dt,W){if(d.wsk>2){d.wsk=0;const cx=Math.floor(d.x)+.5,cy=Math.floor(d.y)+.5;if(canStand(cx,cy,d.r)&&Math.hypot(cx-d.x,cy-d.y)>.15){d.path=[[cx,cy]];d.pi=0;d.pace=.7;d.wm='step';d.mt=1}}
 const s=d.sp,m=d.mom,mh=m.hd??m.ang,mf=[Math.cos(mh),Math.sin(mh)],vM=m.wOn?(m.wv||0):Math.hypot(m.vx||0,m.vy||0),q0=Math.hypot(m.x-d.x,m.y-d.y);
 const trot=Math.min(s.spd*.8,s.wsp*2.2);
 if(vM>.15){/* walking with mum: a spot beside her, a little back */
  if(d.wm!=='catch'){d.path=null;d.wm='form'}const off=m.r+d.r+.35,sx=m.x-mf[1]*d.side*off-mf[0]*m.r*.35,sy=m.y+mf[0]*d.side*off-mf[1]*m.r*.35,ex=sx-d.x,ey=sy-d.y,q=Math.hypot(ex,ey);
  if(d.wsk>.8&&AST.n<2){d.wsk=0;const p2=tilePath(d,m.x,m.y);if(p2){d.path=p2;d.pi=0;d.wm='catch'}}
  if(d.wm==='catch'&&d.path){if(wFollow(d,dt,trot)||q<2.5){d.path=null;d.wm='form'}return d.wv>.05?d.hd:null}
  if(q>3||!clearLine(d.x,d.y,sx,sy,d.r*.8,wBig(d),d))wMove(d,q>3?sx:m.x,q>3?sy:m.y,trot,dt,null,false);
  else{const al=ex*mf[0]+ey*mf[1],vt=Math.max(vM*.5,Math.min(trot,vM+al*.7)),k=Math.min(.6,q*.3);wMove(d,d.x+mf[0]*2+ex*k*2,d.y+mf[1]*2+ey*k*2,vt,dt,null,false)}
  return d.wv>.05?d.hd:null}
 /* mum is standing: potter about */
 if(d.wm==='form'||d.wm==='catch'){d.wm='rest';d.mt=1+R()*3;d.path=null}
 if(d.path){const done=wFollow(d,dt,s.wsp*d.pace);if(done||d.wsk>1){if(!done)d.bst=(d.bst||0)+1;else d.bst=0;d.path=null;d.wsk=0;d.wm='rest';d.mt=d.mt>0?d.mt:2+R()*4}}
 else{d.mt=(d.mt||0)-dt;
  if(d.bst>0&&q0>2.5&&AST.n<2){const p2=tilePath(d,m.x,m.y);d.bst=0;if(p2){d.path=p2;d.pi=0;d.pace=1;d.wm='step';d.mt=3+R()*4}}
  else if(q0>5.5||(d.mt<=0&&q0>3.5)){/* back to mum's side */const a=Math.atan2(d.y-m.y,d.x-m.x)+(R()-.5),rr=m.r+d.r+.4,x=m.x+Math.cos(a)*rr,y=m.y+Math.sin(a)*rr;
   if(canStand(x,y,d.r)){d.path=clearLine(d.x,d.y,x,y,d.r,wBig(d),d)||AST.n>=2?[[x,y]]:(tilePath(d,x,y)||[[x,y]]);d.pi=0;d.pace=q0>5.5?1.6:.8;d.wm='step';d.mt=2+R()*5}}
  else if(d.mt<=0){d.mt=3+R()*6;const r=R();
   if(r<.55){/* a few steps to sniff at something */for(let t=0;t<6;t++){const a=R()*TAU,rr=1.2+R()*2.6,x=m.x+Math.cos(a)*rr,y=m.y+Math.sin(a)*rr;if(canStand(x,y,d.r)&&land(x,y)&&clearLine(d.x,d.y,x,y,d.r*.8,wBig(d),d)){d.path=[[x,y]];d.pi=0;d.pace=.55+R()*.2;d.wm='step';break}}}
   else if(r<.72){/* a dash out and back */for(let t=0;t<6;t++){const a=R()*TAU,rr=3+R()*1.8,x=m.x+Math.cos(a)*rr,y=m.y+Math.sin(a)*rr;if(canStand(x,y,d.r)&&land(x,y)&&clearLine(d.x,d.y,x,y,d.r*.8,wBig(d),d)){const bx=m.x+Math.cos(a+2)*(m.r+d.r+.5),by=m.y+Math.sin(a+2)*(m.r+d.r+.5);d.path=canStand(bx,by,d.r)?[[x,y],[bx,by]]:[[x,y]];d.pi=0;d.pace=2;d.wm='step';break}}}
   else d.look=d.ang+(R()<.5?-1:1)*(.5+R()*.8)}
  wMove(d,d.x,d.y,0,dt,null,false);if(d.look!=null){const f=d.look;if(Math.abs(angD(d.look,d.ang))<.05)d.look=null;return d.wv>.05?d.hd:f}}
 return d.wv>.05?d.hd:null}
/* a mother at her nest: back to it if she has wandered off, otherwise round and about it, now and then standing right
   over the eggs */
function nestWander(d,dt,W){const s=d.sp,n=d.nest,q0=Math.hypot(n.x-d.x,n.y-d.y);
 if(d.path){const done=wFollow(d,dt,s.wsp*d.pace);if(done||d.wsk>1){d.path=null;d.wsk=0;d.wm='rest'}}
 else{d.mt=(d.mt||0)-dt;
  if(q0>3.5&&d.mt<=0){d.mt=2;const p2=clearLine(d.x,d.y,n.x,n.y,d.r,wBig(d),d)?[[n.x,n.y]]:AST.n<2?tilePath(d,n.x,n.y):null;if(p2){d.path=p2;d.pi=0;d.pace=.9;d.wm='step'}}
  else if(d.mt<=0){d.mt=6+R()*10;const r=R();
   if(r<.5){for(let t=0;t<6;t++){const a=R()*TAU,rr=d.r+.9+R()*1.4,x=n.x+Math.cos(a)*rr,y=n.y+Math.sin(a)*rr;if(canStand(x,y,d.r)&&clearLine(d.x,d.y,x,y,d.r,wBig(d),d)){d.path=[[x,y]];d.pi=0;d.pace=.45;d.wm='step';break}}}
   else if(r<.7&&q0>.8){d.path=[[n.x,n.y]];d.pi=0;d.pace=.4;d.wm='step'}
   else d.look=d.ang+(R()<.5?-1:1)*(.4+R()*.7)}
  wMove(d,d.x,d.y,0,dt,null,false);if(d.look!=null){const f=d.look;if(Math.abs(angD(d.look,d.ang))<.05)d.look=null;return d.wv>.05?d.hd:f}}
 return d.wv>.05?d.hd:null}
/* one wandering step for a land creature: returns the angle to face, or null */
function wander(d,dt,fresh){const s=d.sp,W=WAN[d.k]||WAN0;
 if(fresh){d.hd=Math.hypot(d.vx||0,d.vy||0)>.2?Math.atan2(d.vy,d.vx):d.ang;d.wv=Math.min(s.wsp,Math.hypot(d.vx||0,d.vy||0));d.path=null;d.wm='rest';d.wtm=2+R()*5;d.mt=1+R()*4;d.look=null;d.wsk=0;d.ftp=null}
 if(d.baby&&live(d.mom))return babyWander(d,dt,W);
 if(d.nest&&d.nest.eggs>0&&!d.nest.gone)return nestWander(d,dt,W);
 const ld=wLeader(d),lead=ld===d||!ld.wOn||ld.wm==null;let face=null;
 /* stepped out into the water: back to the nearest shore */
 /* out in the water too long (a paddle that can't reach its spot): give it up */
 if(d.inW>4+5*(SWIM[d.k]||0)&&d.path&&!land(...d.path[d.path.length-1])){d.path=null;d.wq=0;d.wm='rest'}
 /* standing in the water (waded out, or pushed): after a moment, back to the nearest shore */
 if(!groundRoute(d.x,d.y)&&!d.path&&(d.wq=(d.wq??(2+R()*2)*SWIM[d.k])-dt)<=0){d.wq=(2+R()*3)*Math.max(.6,SWIM[d.k]||1);let bd=1e9,fb=null;for(let t=0;t<24;t++){const a=t/24*TAU,rr=1+(t%3)*1.5,tx=d.x+Math.cos(a)*rr,ty=d.y+Math.sin(a)*rr;if(canStand(tx,ty,d.r)&&rr<bd){bd=rr;fb=[tx,ty]}}
  if(fb){d.path=[fb];d.pi=0;d.wm='step';d.pace=.7;d.sc=.4;d.wade=true}}
 if(lead){
  if(d.wm==='rest'){d.wtm-=dt;d.mt-=dt;
   if((d.cMv||d.cH>.7)&&crdShift(d,W)){}
   else if(d.wtm<=0){const t=pickTrip(d,W);if(t&&(AST.n<2)&&wGo(d,t[0],t[1],'go',W.pace)){d.trip=(d.trip||0)+1;d.look=null;d.ww=0;d.crumb=[[d.x,d.y]]}else d.wtm=1.5+R()*2}
   else if(d.mt<=0){d.mt=7+R()*11;if(R()<.35){const st=pickStep(d,W);if(st){wGo(d,st[0],st[1],'step',.45);d.look=null}}else d.look=d.ang+(R()<.5?-1:1)*(.35+R()*.6)}
   wMove(d,d.x,d.y,0,dt,null,false);if(d.look!=null){face=d.look;if(Math.abs(angD(d.look,d.ang))<.05)d.look=null}}
  else if(d.path){let vt=s.wsp*d.pace;
   /* wait for stragglers */
   if(d.wm==='go'){let lag=0;for(const o of dinos)if(o!==d&&o.g===d.g&&live(o)&&o.wOn)lag=Math.max(lag,Math.hypot(o.x-d.x,o.y-d.y));const gp=Math.max(W.gap*3,crdB(d).l*2)+2;if(lag>gp&&(d.ww=(d.ww||0)+dt)<6)vt*=lag>gp*2.2?0:.55}
   if(d.wm==='go'&&d.crumb){const c=d.crumb[d.crumb.length-1];if(Math.hypot(d.x-c[0],d.y-c[1])>.6){d.crumb.push([d.x,d.y]);if(d.crumb.length>80)d.crumb.shift()}}
   const done=wFollow(d,dt,vt);
   if(done){d.path=null;d.wade=false;if(d.wm==='go'){d.wtm=rr2(W.rest);d.mt=3+R()*6}d.wm='rest'}
   else if(d.wsk>.7){d.wsk=0;if(d.rp<3&&wDetour(d))d.rp++;else if(d.wm==='go'&&d.rp<3&&AST.n<2){d.rp++;const p2=tilePath(d,d.tx,d.ty);if(p2){d.path=p2;d.pi=0}else{d.path=null;d.wm='rest';d.wtm=2+R()*3;d.ab=1}}else{const g=d.wm==='go';d.path=null;d.wm='rest';d.wtm=g?2+R()*3:Math.max(d.wtm,1);if(g)d.ab=1}}}
  else{d.wm='rest';d.wtm=Math.min(d.wtm||0,3)}
  if(d.wv>.05)face=d.hd;return face}
 /* a herd member */
 const lq=Math.hypot(ld.x-d.x,ld.y-d.y),lf=[Math.cos(ld.hd),Math.sin(ld.hd)];
 if(ld.wm==='go'){
  if(d.ftp!==ld.trip){d.ftp=ld.trip;d.fo=wSlot(d,ld,W);d.lag=R()*1.4;d.path=null;d.wm='form'}
  if((d.lag-=dt)>0){wMove(d,d.x,d.y,0,dt,null,false);return d.wv>.05?d.hd:null}
  const[sx,sy,tfx,tfy]=wSlotPos(ld,d.fo[0],d.fo[1]),q=Math.hypot(sx-d.x,sy-d.y);
  const vL=ld.wv||0,trot=Math.min(s.spd*.75,s.wsp*1.9),cap=q>4?trot:s.wsp*1.3,ex=sx-d.x,ey=sy-d.y;
  /* can it see its slot? (checked twice a second, and only given up after a moment) */
  if((d.sc=(d.sc||0)-dt)<=0){d.sc=.5;const c=canStand(sx,sy,d.r)&&clearLine(d.x,d.y,sx,sy,d.r*.8,wBig(d),d);d.clr=c?(d.clr||0)+.5:0;d.nc=c?0:(d.nc||0)+.5;if(d.nc>=1)d.blk=true;else if(d.clr>=1.5)d.blk=false;
   /* blocked: walk in the leader's footsteps, from the newest footprint it can see */
   if(d.blk){d.ck=null;const C=ld.crumb||[];for(let i=C.length-1;i>=Math.max(0,C.length-25);i--)if(clearLine(d.x,d.y,C[i][0],C[i][1],d.r*.8,wBig(d),d)){d.ck=i;break}}}
  if(d.blk){const C=ld.crumb||[];let tx=ld.x,ty=ld.y;
   /* pinned while walking in the footprints: plan a proper way to the leader */
   if(d.wm==='trail'&&d.wsk>1&&AST.n<2){d.wsk=0;const p2=tilePath(d,ld.x,ld.y);if(p2){d.path=p2;d.pi=0;d.wm='catch';d.ck=null}}
   if(d.wm==='catch'&&d.path){if(wFollow(d,dt,Math.max(s.wsp,Math.min(cap,vL+lq*.3)))||d.wsk>1.5){d.path=null;d.wsk=0;d.wm='form';d.sc=0}return d.wv>.05?d.hd:null}
   if(d.ck!=null&&C[d.ck]){if(Math.hypot(C[d.ck][0]-d.x,C[d.ck][1]-d.y)<Math.max(.7,d.r)&&d.ck<C.length-1)d.ck++;[tx,ty]=C[Math.min(C.length-1,d.ck+1)];d.path=null;d.wm='trail'}
   else{if(d.wm!=='catch'&&AST.n<2){const p2=tilePath(d,ld.x,ld.y);if(p2){d.path=p2;d.pi=0;d.wm='catch';d.wsk=0}}
    if(d.path&&d.wm==='catch'){if(wFollow(d,dt,Math.max(s.wsp,Math.min(cap,vL+lq*.3)))||d.wsk>1.5){d.path=null;d.wsk=0;d.wm='form';d.sc=0}return d.wv>.05?d.hd:null}}
   wMove(d,tx,ty,Math.min(cap,Math.max(s.wsp*.6,vL+(lq-Math.max(W.gap,crdGap(d,ld)[0]))*.4)),dt,null,false);return d.wv>.05?d.hd:null}
  d.path=null;d.wm='form';
  if(vL>.15){/* the leader is walking: keep pace, steer gently towards the slot, never stop dead or turn round */
   const al=ex*tfx+ey*tfy,vt=Math.max(vL*.45,Math.min(cap,vL+al*.55)),k=Math.min(.5,q*.25);
   wMove(d,d.x+tfx*2+ex*k*2,d.y+tfy*2+ey*k*2,vt,dt,null,false)}
  else{/* the leader has stopped: ease into the slot, or just stand if already about there */
   if(d.fst){if(q>1.6)d.fst=false}else if(q<.5||(q<2.2&&Math.abs(angD(Math.atan2(ey,ex),d.hd))>1.9))d.fst=true;
   if(d.fst)wMove(d,d.x,d.y,0,dt,null,false);else wMove(d,sx,sy,Math.min(cap,s.wsp),dt,null,true)}
  return d.wv>.05?d.hd:null}
 /* the leader is resting: graze loosely around it, each on its own timer */
 const W2=Math.max(W.spread,crdB(d).l*1.1)+Math.sqrt(dinos.filter(o=>o.g===d.g).length);
 if(d.wm==='form'||d.wm==='catch'||d.wm==='trail'){d.wm='rest';d.path=null;d.mt=2+R()*8}
 if(d.path){const done=wFollow(d,dt,s.wsp*d.pace);if(done||d.wsk>1){d.path=null;d.wsk=0;d.wm='rest';d.wq=(2+R()*3)*Math.max(.6,SWIM[d.k]||1)}}
 else if(!(d.cMv||d.cH>.7)||!crdShift(d,W)){d.mt=(d.mt||0)-dt;if(groundRoute(d.x,d.y))d.wade=false;
  if(lq>W2*1.5&&d.mt<=0){d.mt=2+R()*3;const a=R()*TAU,rr=R()*W2*.6,x=ld.x+Math.cos(a)*rr,y=ld.y+Math.sin(a)*rr;if(canStand(x,y,d.r)&&crdRoom(d,x,y)&&AST.n<2){const p2=clearLine(d.x,d.y,x,y,d.r*.8,wBig(d),d)?[[x,y]]:tilePath(d,x,y);if(p2){d.path=p2;d.pi=0;d.pace=.8;d.wm='step'}}}
  else if(d.mt<=0){d.mt=10+R()*20;const wd=SWIM[d.k]>=.8&&R()<(SWIM[d.k]>=2?.3:.15)?pickStep(d,W):null;if(wd&&!land(wd[0],wd[1])){d.path=[wd];d.pi=0;d.pace=.5;d.wm='step';d.wade=true;d.look=null}
   else if(R()<.4){for(let t=0;t<6;t++){const a=R()*TAU,rr=R()*W2,x=ld.x+Math.cos(a)*rr,y=ld.y+Math.sin(a)*rr,L=Math.hypot(x-d.x,y-d.y);
     if(L<.6||L>W2*1.2||!canStand(x,y,d.r)||!crdRoom(d,x,y)||!clearLine(d.x,d.y,x,y,d.r*.8,wBig(d),d)||(s.open&&!openOk(x,y,2.5,1.8)))continue;d.path=[[x,y]];d.pi=0;d.pace=.45;d.wm='step';d.look=null;break}}
   else d.look=d.ang+(R()<.5?-1:1)*(.35+R()*.6)}
  wMove(d,d.x,d.y,0,dt,null,false);if(d.look!=null){face=d.look;if(Math.abs(angD(d.look,d.ang))<.05)d.look=null}}
 if(d.wv>.05)face=d.hd;return face}

/* ----
