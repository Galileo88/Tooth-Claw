/* Run with node tests/hop-on.cjs. Getting on and off a mount: a hop between the two spots, drawn from where you stood to its
   back and down again, that nothing you press gets into; thrown off, killed, saved and in co-op. */
require('./game-fixture.cjs')(`
{
 state='play';P.alive=true;P.wake=0;parts=[];texts=[];drops=[];carcs=[];nests=[];pg.fill(null);walls=[];fires=[];dinos=[];NBOXES.length=0;THERM.length=0;props=[];svBase();
 clk=phaseClk(.45);time=clkPhase(clk);WSET.dmg='normal';now=1000;gid=1;MUC.t=-1e9;PL=[P];MEP=P;for(const k of Object.keys(NAMES))ICO[k]={u:'',w:8,h:8};for(const k of Object.keys(SP))SPR[k]??={};
 toast=()=>{};vox=()=>1;sfx=sfxAt=()=>0;P.slots=['hand',...Array(7).fill(null)];P.bag=Array(16).fill(null);P.sel=0;
 const S=(()=>{for(let y=20;y<N-20;y++)out:for(let x=20;x<N-20;x++){for(let u=-8;u<=8;u++)for(let v=-8;v<=8;v++)if(!walk(x+u,y+v)||lmq(x+u,y+v)||cliffH(x+u,y+v)!==cliffH(x,y))continue out;return[x+.5,y+.5]}})();
 const off=(p=P)=>wpt(p.x,p.y,gz(p.x,p.y)),up=d=>{const[u,v]=seatOf(d),W=off();return[W[0]+Math.cos(P.ang)*v,W[1]+u,W[2]+Math.sin(P.ang)*v]};
 const look=d=>hopDraw(P,P.mnt?up(d):off(),P.ang),gap=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);
 for(const k of['para','trike','pachyrhino','mammoth','quetz']){dinos=[];[P.x,P.y]=S;Object.assign(P,{mnt:0,hop:0,mst:100,mex:false,hp:100,cd:0,holdLock:0,stun:0,hurt:0,kbt:0,jz:0,ang:0});
  const d=addBig(k,S[0]+1.6,S[1],NPID,{mode:'wait'});d.baby=false;d.age=1;d.sad=1;paraSet(d);d.hp=d.sp.hp;d.ang=1.6;
  assert.equal(look(d),null,'standing: no hop');const A=off();mountUp(d);assert.ok(P.mnt&&P.hop>.3&&P.hop<.7,k+' '+P.hop);
  /* the first of it is where you stood, the last on its back, no step in between a jump; over its back by the end, not through it */
  let h=look(d),last=h.W,top=h.W[1],n=0;assert.ok(gap(h.W,A)<1,k+': from where you stood');const B=up(d),x=P.x,y=P.y;joy.on=true;joy.x=1;joy.y=0;
  for(;P.hop>.018&&n<60;n++){actQ=useQ=jumpQ=true;updPlayer(1/60);h=look(d);if(!h)break;assert.ok(gap(h.W,last)<7,k+': a jump of '+gap(h.W,last).toFixed(1));last=h.W;top=Math.max(top,h.W[1])}
  assert.ok(n>15&&n<45,k+': '+n);assert.ok(gap(last,B)<4,k+': onto its back');assert.ok(top>B[1]+2,k+': over it');assert.ok(P.mnt&&P.x===x&&P.y===y,k+': rooted, and still on');
  joy.on=false;actQ=useQ=jumpQ=false;updPlayer(1/60);updPlayer(1/60);assert.equal(look(d),null);
  /* Use held all through it, at a slow frame rate too, never gets you off, nor right after it: let go and press again */
  for(const[key,dt]of[['KeyF',.05],['KeyF',1/60],['act',.05],['pad',.05]]){Object.assign(P,{mnt:0,hop:0,cd:0,holdLock:0,x:S[0],y:S[1]});mountUp(d);const hold=v=>{if(key==='act')actHeld=v;else if(key==='pad')GP.act=v;else keys[key]=v};hold(true);
   for(let t=0;t<1.2;t+=dt){updPlayer(dt);assert.ok(P.mnt,k+': '+key+' held, off after '+t.toFixed(2)+' at '+dt)}hold(false);updPlayer(dt);assert.ok(P.mnt);hold(true);for(let i=0;i<3&&P.mnt;i++)updPlayer(dt);assert.ok(!P.mnt,k+': a new press gets you off');
   /* nor does it get you back on, or do anything else, on the way down */const it=interact;let did=0;interact=()=>{did++};for(let i=0;i<60&&P.hop>dt;i++)updPlayer(dt);assert.equal(did,0,k+': nothing done in the air');interact=it;hold(false);P.hop=0;updPlayer(dt)}
  Object.assign(P,{mnt:0,hop:0,cd:0,holdLock:0,x:S[0],y:S[1]});mountUp(d);P.hop=0;updPlayer(1/60);
  /* and off again */
  const C=up(d);look(d);dismount();assert.ok(!P.mnt&&P.hop>0);h=look(d);assert.ok(gap(h.W,C)<1.5,k+': down from its back');last=h.W;for(n=0;P.hop>0&&n<60;n++){updPlayer(1/60);h=look(d);if(!h)break;assert.ok(gap(h.W,last)<7);last=h.W}assert.ok(gap(last,off())<1,k+': to where you stand');assert.equal(look(d),null);
  /* thrown off, dead, put somewhere else */
  if(k!=='para')continue;P.cd=0;[P.x,P.y]=[d.x+1.2,d.y];mountUp(d);P.hop=0;look(d);throwOff(d.x+1,d.y,0);assert.ok(P.hop>0&&P.stun>0);assert.ok(look(d).W[1]>off()[1]+10,'down from the saddle');P.hop=0;P.stun=0;P.hurt=0;P.kbt=0;d.bolt=0;look(d);
  [P.x,P.y]=[d.x-1.2,d.y];look(d);mountUp(d);const o=svPlayer();assert.ok(!('hop'in o)&&!('mnt'in o),'not saved');look(d);P.x+=20;P.mnt=0;P.hop=.4;assert.equal(look(d),null,'too far for a hop')}
 /* a friend's: sent, counted down between updates, and drawn */
 assert.ok(NRS.includes('hop')&&NDOWN.includes('hop')&&NANI.includes('hop'));P.hop=.31;assert.equal(netPState(P).hop,.31);
 /* it peaks a little over the higher end */
 for(const[a,b]of[[0,19],[37,0],[0,0]]){let m=-9;for(let i=0;i<=100;i++)m=Math.max(m,hopArc(a,b,4,i/100));assert.ok(Math.abs(m-Math.max(a,b)-4)<.05);assert.ok(Math.abs(hopArc(a,b,4,0)-a)<1e-9&&Math.abs(hopArc(a,b,4,1)-b)<1e-9)}
 console.log('PASS hop-on: up beside it and over onto its back, down again, rooted meanwhile, thrown, unsaved, co-op')
}
`);
