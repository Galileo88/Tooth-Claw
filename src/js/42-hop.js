/* ---------- getting on and off your mount ----------
   Where you are changes at once (09 mountUp, dismount, throwOff); what you see is a hop between the two spots: a crouch, up and
   over onto its back, or down off it, landing bent at the knees. P.hop: seconds of it left, which root you to the spot
   meanwhile (11 updPlayer). Friends in co-op are sent it (27 NRS), so they see it too. A big mount takes a little longer */
const hopT=k=>.34+(MOUNT[k]||MOUNT.para).up*.0075,HOP_THR=.36,HOP_C=.15/* the share of it spent crouching */;
function hopOn(k){P.hop=hopT(k);P.jz=P.jv=0;nSnd(lookK('jump'),.45)}
function hopOff(k,thrown){P.hop=thrown?HOP_THR:hopT(k)*.92;P.jz=P.jv=0}
/* your own, each frame. Nothing you press does anything meanwhile (11 updPlayer holds its actions back while P.hop is on), and a button
   still held when you land waits till you let go of it (P.holdLock), or it would get you straight off again */
function hopTick(dt){if(!(P.hop>0))return;if(!P.alive){P.hop=0;return}P.hop=Math.max(0,P.hop-dt);if(keys.KeyF||keys.Space||actHeld||mouseL||GP.inter||GP.act)P.holdLock=1;if(P.hop>0)return;
 if(P.mnt){nSnd('move_items_inventory',.4);rumble(.15,.1,60)}else if(land(P.x,P.y)){for(let i=0;i<3;i++)puff(P.x,P.y,'dust');nSnd(lookK('land'),.5)}}
/* a throw from height y0 to y1 that peaks c above the higher: how high it is v of the way through */
function hopArc(y0,y1,c,v){const d=Math.abs(y1-y0),b=8*d+16*c,h=(b+Math.sqrt(Math.max(0,b*b-64*d*d)))/32;return y0+(y1-y0)*v+4*h*v*(1-v)}
/* the hop as drawn (15 playerM). W: where you'd stand or sit now, a: which way you'd face. Gives where you are and the pose,
   or null when there's no hop on. It starts from wherever you were last drawn, so nothing jumps; too far from there to be a hop (you
   were put somewhere else), and there's none */
/* getting on, you go up beside it and then across, whichever side you're nearer (dead ahead or behind, the side towards the view), so you
   don't pass through its head or its flank. The point the way bends round */
function hopSide(p,F,S,a){const m=mountOf(p),c=Math.cos(a),n=Math.sin(a),l=-(F[0]-S[0])*n+(F[2]-S[2])*c,sd=Math.abs(l)>TU*.25?Math.sign(l):Math.sign(-R3.b[0]*n+R3.b[2]*c)||1,q=Math.max(Math.abs(l),((m?crdB(m).w:.4)+.45)*TU)*sd;return[S[0]-n*q,S[2]+c*q]}
const HOPS=new WeakMap();
function hopDraw(p,W,a){let s=HOPS.get(p);if(!s)HOPS.set(p,s={W,a,m:p.mnt|0,h:0,on:null});const h=p.alive&&p.hop>0?p.hop:0,m=p.mnt|0;
 if(!h)s.on=null;else if(h>s.h+.02||m!==s.m){const dx=W[0]-s.W[0],dz=W[2]-s.W[2];s.on=Math.hypot(dx,dz)>TU*4?null:{W:s.W,a:s.a,T:h,m,thr:!m&&p.stun>0||!m&&p.hurt>0,to:Math.hypot(dx,dz)>2?Math.atan2(dz,dx):a,by:m?hopSide(p,s.W,W,a):null}}
 s.h=h;s.m=m;const o=s.on;let r=null;if(o){const u=Math.min(1,Math.max(0,1-h/o.T)),R=PO.ride,C=HOP_C;let v,fa,fb,t,b;
  if(o.m){/* on: turn to it and bend, then up, turning to face the way it does as you come down astride it */
   v=Math.max(0,(u-C)/(1-C));b=u<C?o.a+angD(o.to,o.a)*u/C:o.to+angD(a,o.to)*sm(Math.min(1,v*1.25));
   if(u<C){fa=PO.idle;fb=PO.rise+3;t=sm(u/C)*.6}else if(v<.3){fa=PO.rise+3;fb=PO.run+1;t=.5+.5*sm(v/.3)}else{fa=PO.run+1;fb=R;t=sm((v-.3)/.7)}}
  else if(o.thr){v=u;b=o.a+angD(a,o.a)*v;fa=PO.hurt;fb=v>.7?PO.rise+3:-1;t=v>.7?(v-.7)/.3*.7:0}
  else{/* off: a leg over and down, landing bent at the knees */
   v=Math.min(1,u/(1-C));b=o.a+angD(a,o.a)*sm(v);if(v<.45){fa=R;fb=PO.run+3;t=sm(v/.45)}else if(v<1){fa=PO.run+3;fb=PO.rise+4;t=sm((v-.45)/.55)}else{const k=(u-1+C)/C;fa=k<.4?PO.rise+4:PO.rise+3;fb=k<.4?PO.rise+3:PO.idle;t=k<.4?k:.4+.6*sm((k-.4)/.6)}}
  const y=hopArc(o.W[1],W[1],o.thr?2:4.5,v),k=1-v,mx=o.by?o.by[0]:(o.W[0]+W[0])/2,mz=o.by?o.by[1]:(o.W[2]+W[2])/2;r={W:[k*k*o.W[0]+2*k*v*mx+v*v*W[0],y,k*k*o.W[2]+2*k*v*mz+v*v*W[2]],a:b,fa,fb,t}}
 s.W=r?r.W:W;s.a=r?r.a:a;return r}
/* its shadow keeps under you, a little smaller the higher you are */
function hopShade(p,W){const s=HOPS.get(p);if(!s||!s.on)return false;const x=W[0]/TU,y=W[2]/TU,g=gz(x,y);shadow(x,y,g,Math.max(3.5,6-Math.max(0,W[1]/HU-g)*.12));return true}
