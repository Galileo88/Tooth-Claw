/* Run with node tests/mount-bumps.cjs. Riding into other animals: nobody is flung about, nothing sticks or shakes, big ones hold
   you up and small ones give way, and hunters can still get at your mount. */
require('./game-fixture.cjs')(`
for(const[k,f]of[['mountUp',mountUp],['dismount',dismount]]){const g=(...a)=>{f(...a);P.hop=0};if(k==='mountUp')mountUp=g;else dismount=g}/* (the hop between, 42, has its own test) */
{
 state='play';P.alive=true;P.wake=0;parts=[];texts=[];drops=[];carcs=[];nests=[];pg.fill(null);walls=[];fires=[];dinos=[];NBOXES.length=0;THERM.length=0;props=[];svBase();
 clk=phaseClk(.45);time=clkPhase(clk);WSET.dmg='normal';WSET.needs=0;now=1000;gid=1;MUC.t=-1e9;PL=[P];MEP=P;for(const k of Object.keys(NAMES))ICO[k]={u:'',w:8,h:8};for(const k of Object.keys(SP))SPR[k]??={};toast=()=>{};vox=()=>1;sfx=sfxAt=()=>0;manage=()=>{};
 let S=null;for(let y=20;y<N-20&&!S;y++)out:for(let x=20;x<N-20;x++){for(let u=-13;u<=13;u++)for(let v=-10;v<=10;v++)if(!walk(x+u,y+v)||lmq(x+u,y+v)||cliffH(x+u,y+v)!==cliffH(x,y))continue out;S=[x+.5,y+.5];break}
 assert.ok(S,'open ground');const DT=1/30,stick=(on,dx=1,dy=0)=>{joy.on=on;if(!on)return;let b=null,bd=-9;for(let a=0;a<64;a++){const x=Math.cos(a*TAU/64),y=Math.sin(a*TAU/64),q=v2w(x/16+y/8,y/8-x/16),l=Math.hypot(...q),k=(q[0]*dx+q[1]*dy)/l;if(k>bd){bd=k;b=[x,y]}}[joy.x,joy.y]=b};
 const ride=(M,x=-5)=>{dinos=[];carcs=[];parts=[];Object.assign(P,{x:S[0]+x,y:S[1],mnt:0,fly:0,mst:100,mex:false,hp:100,alive:true,holdLock:0,chg:0,chgCd:0,stun:0,kbt:0,iv:0,cd:0,atk:0,grab:0,hurt:0,ang:0,mv:false});runOn=false;const d=addBig(M,P.x,P.y,NPID,{mode:'follow'});d.baby=false;d.age=1;d.sad=1;paraSet(d);d.hp=d.sp.hp=99999;if(M==='quetz')Object.assign(d,{st:'forage',alt:0,qg:'stay'});mountUp(d);return d};
 const foe=(k,x,y,o={})=>{const e=svDino({k,x:S[0]+x,y:S[1]+y,a:PI/2,hp:9999,g:++gid,hun:0});Object.assign(e,o);dinos.push(e);return e};
 const step=()=>{P.stun=0;P.hp=100;P.kbt=0;update(DT);world(DT)};
 // Every mount into every kind of animal, walking and running.
 for(const M of['para','trike','pachyrhino','mammoth','quetz'])for(const run of[false,true]){for(const K of['trike','terrorbird','aurochs','raptor','pachy','mammoth','compy','para','stego']){const d=ride(M),o=foe(K,0,.1),top=(run?mountCfg().run:mountCfg().walk)*1.3+.4;runOn=run;stick(true);let v=0,ov=0,off=0,turned=0;
   for(let i=0;i<130;i++){P.iv=1;P.mst=100;const x=P.x,y=P.y,a=P.ang,ox=o.x,oy=o.y;step();if(!P.mnt)break;if(i>12){v=Math.max(v,Math.hypot(P.x-x,P.y-y)/DT);turned=Math.max(turned,Math.abs(angD(P.ang,a)))}off=Math.max(off,Math.hypot(P.x-d.x,P.y-d.y));ov=Math.max(ov,Math.hypot(o.x-ox,o.y-oy)/DT)}
   const t=M+(run?' running':'')+' into '+K;assert.ok(P.mnt,t);assert.ok(v<top,t+': you go '+v.toFixed(1)+', at most '+top.toFixed(1));assert.ok(off<.01,t+': apart '+off.toFixed(2));assert.ok(turned<.2,t+': spun');assert.ok(ov<Math.max(top,o.sp.spd*1.2)+1.5,t+': it goes '+ov.toFixed(1))}}
 // Big ones hold you up; a small one gives way.
 {const past=(M,K)=>{const d=ride(M,-3),o=foe(K,0,0);o.wOn=false;stick(true);const y0=P.y;for(let i=0;i<60;i++){P.iv=1;const dt=DT;P.stun=0;update(dt);separate();crdApart(dt);rideBump(dt)}return[P.x-S[0]+3,o.x-S[0]]};const a=past('para','mammoth'),b=past('mammoth','raptor');assert.ok(a[0]<4.5&&a[1]<b[1],'a mammoth in the way of a parasaur: '+a.map(v=>v.toFixed(1)));assert.ok(b[0]>3.6,'a raptor in the way of a mammoth: '+b.map(v=>v.toFixed(1)))}
 // Hungry hunters: they reach your mount and bite it, and stand at its side without shaking.
 let bites=0;const rh=rideHit;rideHit=o=>{bites++;rh(o)};
 for(const M of['mammoth','para','trike'])for(const K of['terrorbird','raptor','imperobator','saber'])for(const at of[[4,0],[-4,0],[0,4]]){const d=ride(M,0),o=foe(K,at[0],at[1],{hun:.9,st:'chase'});stick(false);d.sp.hp=d.hp=99999;bites=0;let flips=0,lx=0,ly=0,v=0,go=0;
  for(let i=0;i<300;i++){P.mst=100;const x=o.x,y=o.y;P.stun=0;P.iv=Math.min(P.iv,.4);update(DT);world(DT);if(!P.mnt){const m=dinos.find(q=>q.own);Object.assign(m,{x:P.x,y:P.y,bolt:0,hp:99999});P.stun=P.kbt=0;mountUp(m)}if(i>150){const ax=(o.x-x)/DT,ay=(o.y-y)/DT;v=Math.max(v,Math.hypot(ax,ay));if(ax*lx+ay*ly<-.6)flips++;lx=ax;ly=ay}}
  const t=K+' at '+M+' from '+at;assert.ok(bites>1,t+' bites '+bites);assert.ok(flips<12,t+' shakes '+flips);{const m=dinos.find(q=>q.own),B=crdB(m),gap=crdPt(o.x,o.y,m.x,m.y,Math.cos(m.ang),Math.sin(m.ang),B)-B.w;assert.ok(gap>o.r*.55&&gap<o.r+o.sp.reach+.4,t+' stands '+gap.toFixed(2)+' from its hide')}}
 rideHit=rh;
 // Off its back, your own pets and the wild ones still keep apart from you as before.
 {const d=ride('mammoth',0);dismount();for(let i=0;i<30;i++)step();assert.ok(!P.mnt&&near2(d,P)>d.r*.8);assert.equal(pR(d),P.r)}
 // Co-op, hosting: a friend's mount isn't pushed off them either.
 {dinos=[];P.mnt=0;P.x=S[0]+12;const F=Object.assign(mkP(),{remote:1,pid:'pF',alive:true,x:S[0],y:S[1],mnt:4});F._x=F.x;F._y=F.y;F._ang=0;NET.role='host';NET.conns=[{rp:F,pid:'pF',send(){}}];PL=[P,F];const d=addBig('mammoth',F.x,F.y,'pF',{mode:'follow'});d.baby=false;d.age=1;d.sad=1;paraSet(d);assert.equal(ridden(d),F);const o=foe('trike',.8,.2);rideTick(DT);separate();crdApart(DT);assert.deepEqual([d.x,d.y],[F.x,F.y]);assert.ok(o.x>S[0]+.8);assert.equal(F.rm,d);NET.role=null;NET.conns=[];PL=[P]}
 joy.on=false;console.log('PASS mounts and other animals: no flinging, sticking or shaking, and hunters still bite');
}
`);
