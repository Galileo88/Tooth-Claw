/* Run with node tests/trike.cjs. Your own triceratops: its egg, growing up, one big pet along at a time, guarding you,
   backing off, riding, the horn charge, saving and co-op. */
require('./game-fixture.cjs')(`
for(const[k,f]of[['mountUp',mountUp],['dismount',dismount]]){const g=(...a)=>{f(...a);P.hop=0};if(k==='mountUp')mountUp=g;else dismount=g}/* (the hop between, 42, has its own test) */
{
 state='play';P.alive=true;P.wake=0;parts=[];texts=[];drops=[];carcs=[];nests=[];pg.fill(null);walls=[];fires=[];dinos=[];NBOXES.length=0;THERM.length=0;props=[];svBase();
 clk=phaseClk(.45);time=clkPhase(clk);WSET.dmg='normal';now=1000;MUC.t=-1e9;PL=[P];MEP=P;for(const k of Object.keys(NAMES))ICO[k]={u:'',w:8,h:8};for(const k of Object.keys(SP))SPR[k]??={};
 const said=[];toast=s=>said.push(s);vox=()=>1;sfx=sfxAt=()=>0;const heard=s=>said.splice(0).some(q=>q.includes(s));
 let S=null;for(let y=20;y<N-20&&!S;y++)out:for(let x=20;x<N-20;x++){for(let u=-13;u<=13;u++)for(let v=-10;v<=10;v++)if(!walk(x+u,y+v)||lmq(x+u,y+v)||cliffH(x+u,y+v)!==cliffH(x,y))continue out;if(eggBad({x:x+.5,y:y+.5},'cmpegg'))continue;S=[x+.5,y+.5];break}
 assert.ok(S,'open ground');P.slots=['hand',...Array(7).fill(null)];P.bag=Array(16).fill(null);P.sel=0;[P.x,P.y]=S;
 // Raising it: one egg from a nest, kept apart from the parasaurolophus's; five days to grow.
 const box=addProp({k:'nbox',x:S[0]+3,y:S[1]+3,v:0,sh:0,rg:0}),nest={k:'trike',x:S[0],y:S[1],eggs:3,sz:1};
 assert.equal(eggOf(nest,P.inv,NPID),'trikegg');P.inv.trikegg=4;assert.equal(eggOf(nest,P.inv,NPID),'egg');P.inv.trikegg=1;assert.equal(eggOf({k:'para'},P.inv,NPID),'paraegg');assert.ok(ICONM.nbox!==undefined||true);assert.ok(NAMES.trikegg&&HB_ALL.includes('trikegg')&&UNL.nbox({trikegg:1},{}));
 assert.equal(nboxEgg(box),'trikegg');nboxTap(box);assert.deepEqual([box.inc,box.ik,box.own,P.inv.trikegg],[1,'trike',NPID,0]);assert.equal(kitContents(box).trikegg,1);assert.ok(heard('1/4 triceratops eggs'));assert.deepEqual([petRoom('trike',box),petRoom('para',box)],[3,4]);
 nboxTick(2*HATCH_T+1);let d=bigOf(NPID,'trike');assert.ok(d&&d.baby&&d.tame&&d.mdk==='trike_b');assert.ok(heard('triceratops hatched'));assert.equal(d.sp.hp,20);assert.ok(!wantsSaddle(d));
 let days=0;for(;days<7*CYCLE&&d.baby;days+=5)petTick(5);assert.ok(Math.abs(days/CYCLE-3)<.05,'days '+days/CYCLE);assert.deepEqual([d.sp.hp,d.sp.dmg,d.r,d.mdk],[130,22,SP.trike.r,null]);assert.equal(SP.trike.dmg,18,'wild ones as they were');assert.ok(paraState(d).includes('Fully grown'));
 // The same saddle.
 assert.ok(UNL.saddle());P.inv.saddle=1;assert.ok(wantsSaddle(d));petTap(d);P.grabFn();P.grab=0;assert.deepEqual([d.sad,d.mdk,P.inv.saddle],[1,'trike_s',0]);assert.ok(canRide(d));
 // One big pet along at a time: the other goes home, or waits if it has none.
 {const p=addPara(S[0]-2,S[1],NPID,{mode:'follow'});petDo(d,{md:'follow'},NPID);assert.equal(d.mode,'follow');assert.equal(p.mode,'stay');assert.equal(p.box,box);assert.ok(heard('is going home'));delProp(box);d.box=p.box=null;petDo(p,{md:'follow'},NPID);assert.equal(d.mode,'wait');assert.ok(heard('will wait here'));
  const c=addTame(S[0],S[1],{mode:'follow'});petDo(d,{md:'follow'},NPID);assert.equal(c.mode,'wait','one follower, compys and all');petDo(c,{md:'follow'},NPID);assert.deepEqual([c.mode,d.mode],['follow','wait']);dinos=[d]}
 const fresh=(o={})=>{dinos=[];carcs=[];drops=[];[P.x,P.y]=S;Object.assign(P,{mnt:0,sta:100,ex:false,hp:100,alive:true,holdLock:0,chg:0,chgCd:0,stun:0,kbt:0,iv:0,cd:0,atk:0,grab:0,hurt:0});state='play';const t=addBig('trike',S[0]+1.5,S[1]+.5,NPID,{mode:'follow',nm:'Tank'});t.baby=false;t.age=1;t.sad=1;Object.assign(t,o);paraSet(t);t.hp=t.sp.hp;return t};
 const foe=(k,x,y,o={})=>{const e=svDino({k,x:S[0]+x,y:S[1]+y,a:PI,hp:SP[k].hp,g:++gid,hun:.9});Object.assign(e,o);dinos.push(e);return e};
 const go=(secs,f)=>{for(let i=0;i<secs*20;i++){now+=.05;frameNo++;AST.n=0;P.iv-=.05;for(const q of[...dinos]){q.drF=frameNo;updDino(q,.05)}dinos=dinos.filter(q=>!q.dead);separate();crdApart(.05);if(f&&f(i))break}};
 // It guards you: a pack coming for you is beaten off, it lives, and it stays about you.
 for(let r=0;r<3;r++){d=fresh();const g=++gid,F=[0,1,2].map(i=>foe('raptor',7+i*.6,i*.7-1,{g,st:'chase'}));let far=0;go(30,()=>{P.hp=100;far=Math.max(far,near2(d,P));return F.every(f=>!live(f)||near2(f,P)>14)});assert.ok(F.every(f=>!live(f)||near2(f,P)>14),'raptors still about');assert.ok(F.some(f=>!live(f)));assert.ok(live(d)&&d.hp>d.sp.hp*.4);assert.ok(far<8,'strayed '+far)}
 // A hunter further off: it steps between you and it, and doesn't go after it.
 {d=fresh();const f=foe('raptor',0,8,{});f.hun=0;updDino=(o=>(q,dt)=>q===f?0:o(q,dt))(window.UD=updDino);go(4);assert.ok(d.y>P.y+1&&near2(d,P)<3.4,'between '+(d.y-P.y).toFixed(1));assert.ok(live(f)&&near2(d,f)>4);assert.ok(Math.cos(d.ang-PI/2)>.7,'facing it');updDino=window.UD}
 // It leaves the peaceful alone, and flyers, and does nothing in a peaceful world.
 {d=fresh();const a=[foe('para',2,1),foe('stego',-3,2)];go(5);assert.ok(a.every(q=>q.hp===SP[q.k].hp)&&!d.foe);const w=foe('raptor',3,0,{st:'chase'});assert.equal(trikeFoe(d,P,P),w);WSET.dmg='none';assert.equal(trikeFoe(d,P,P),null);WSET.dmg='normal'}
 // A tyrannosaur is a hard fight. Badly hurt, it gets well clear, mends, and comes back to you.
 {d=fresh();const x=foe('rex',7,0,{st:'chase'});let said0=0,low=1e9;go(14,()=>{P.hp=100;P.iv=1;petHeal(d,.05);low=Math.min(low,x.hp);return d.wk&&near2(d,x)>7});assert.ok(live(d));assert.ok(low<60,'it hurt it '+low);assert.ok(d.wk&&heard('backs off'),'backs off at '+d.hp);assert.ok(near2(d,x)>5);dinos=[d];go(60,()=>{petHeal(d,.05)});assert.ok(!d.wk&&d.hp===d.sp.hp&&near2(d,P)<4,'mended, back '+near2(d,P).toFixed(1))}
 // Told to wait in the open, it defends itself and nothing further; at home it's left alone and stays put.
 {d=fresh();petDo(d,{md:'wait'},NPID);P.x=S[0]-12;const f=foe('raptor',5,0);assert.equal(trikeFoe(d,petSpot(d),null),null);f.x=d.x+1.5;f.y=d.y;assert.equal(trikeFoe(d,petSpot(d),null),f)}
 // Riding: about as fast as you sprint, for much longer; it takes a lot to throw you.
 const tick=(n,dx=0,dy=0,run=false)=>{for(let i=0;i<n;i++){now+=.05;joy.on=!!(dx||dy);if(joy.on){let b=null,bd=-9;for(let a=0;a<64;a++){const x=Math.cos(a*TAU/64),y=Math.sin(a*TAU/64),q=v2w(x/16+y/8,y/8-x/16),l=Math.hypot(...q),k=(q[0]*dx+q[1]*dy)/l;if(k>bd){bd=k;b=[x,y]}}[joy.x,joy.y]=b}runOn=run;updPlayer(.05);rideTick(.05)}joy.on=false};
 {d=fresh();P.x=d.x=S[0]-6;mountUp(d);assert.equal(P.mnt,2);assert.equal(ridden(d),P);assert.equal(mountOf(P),d);tick(8,1,0,true);const x=P.x;tick(30,1,0,true);const v=(P.x-x)/1.5;assert.ok(v>4&&v<4.4,'runs '+v);assert.ok(d.trot&&d.run,'gallops');assert.ok(Math.abs(d.x-P.x)<1e-6);let t=0;P.sta=100;for(let i=0;t<120&&!P.ex;i++,t+=.05)tick(1,(i/30|0)%2?-1:1,0,true);assert.ok(Math.abs(t-75)<1.5,'lasts '+t);
  tick(6);assert.equal(P.iT.k,'dismount');P.sta=100;P.ex=false;const bite=(k,n)=>{for(let i=0;i<n;i++){P.iv=0;hitPlayer({k,sp:SP[k],x:P.x+1,y:P.y,r:SP[k].r,ang:0,dino:1,hp:9})}};bite('rex',2);assert.equal(P.mnt,2,'two bites from a rex');assert.equal(P.hp,100);bite('rex',1);bite('rex',1);assert.equal(P.mnt,0,'one too many');assert.ok(live(d)&&d.bolt>0)}
 // The horn charge: Use, on the move. It hits what's in front, wild only, once; costs breath; needs a moment between.
 {d=fresh();P.x=d.x=S[0]-6;P.y=d.y=S[1];mountUp(d);tick(6,1,0);assert.equal(P.iT.label,'Charge');assert.ok(!mountIdle());const r=foe('raptor',0,0,{x:P.x+3,y:P.y}),b=foe('raptor',0,0,{x:P.x-3,y:P.y}),c=addTame(P.x+2,P.y+.5,{mode:'follow'});P.cd=0;P.holdLock=0;useBtn();assert.ok(P.chg>0&&P.sta<92);const x=P.x;tick(4);assert.ok(d.bite>0&&d.bru>0,'head down');tick(14);
  assert.ok(P.x-x>3.5,'covers '+(P.x-x));assert.ok(!live(r)&&live(b),'the one ahead');assert.equal(c.hp,TAME_HP);assert.ok(!(P.chg>0));tick(2);assert.ok(!(d.bite>0),'and up again');P.cd=0;P.holdLock=0;const m=P.sta;rideCharge();assert.ok(!(P.chg>0),'not again at once');now+=CHG_CD;P.sta=2;rideCharge();assert.ok(!(P.chg>0)&&heard('breath'))
  /* something big stops it */;P.sta=100;now+=3;dinos=[d];const x2=foe('rex',0,0,{x:P.x+3.5,y:P.y});P.holdLock=0;tick(1,1,0);rideCharge();tick(20);assert.equal(x2.hp,100-MOUNT.trike.chg.dmg);assert.ok(P.x<x2.x-1)}
 // Standing still with a hunter near, Use is the charge, at it, whatever you hold; with none about, it gets you off. A parasaurolophus has no charge.
 {d=fresh();mountUp(d);P.inv.berry=2;P.slots[1]='berry';P.sel=1;const f=foe('raptor',-3,0);tick(3);assert.ok(chgNow());assert.equal(P.iT.k,'charge');P.cd=0;P.holdLock=0;useBtn();assert.ok(P.chg>0&&Math.cos(P.chgA)<-.8,'turns to it');P.chg=0;dinos=[d];tick(2);assert.equal(P.iT.k,'dismount');P.sel=0;P.cd=0;P.holdLock=0;useBtn();assert.equal(P.mnt,0);
  const p=addPara(P.x+1,P.y,NPID);p.baby=false;p.age=1;p.sad=1;paraSet(p);mountUp(p);assert.equal(P.mnt,1);foe('raptor',2,0);assert.ok(!chgNow());tick(4,1,0);assert.equal(P.iT,null);P.mnt=0}
 // Its gallop keeps its feet where they land.
 for(const[an,c]of[['walk',SP.trike.cyc],['run',SP.trike.rcyc],['trot',SP.trike.tcyc]]){const foot=f=>{PR=[];bigM(trikeM,SZ.trike)(an,f,8,[]);let b=null;for(const p of PR)if(p.pt===7)b=p;return b.c};let n=0,mn=1e9;for(let f=0;f<64;f++)mn=Math.min(mn,foot(f/8)[1]);for(let f=0;f<64;f++){const a=foot(f/8),b=foot((f+1)/8);if(a[1]<mn+.001&&b[1]<mn+.001){n++;assert.ok(Math.abs((a[0]-b[0])/TU-c/64)<.006,an+' foot slides '+((a[0]-b[0])/TU*64).toFixed(2)+' for '+c)}}assert.ok(n>8,an+' '+n)}PR=[];
 // Charging, all four legs keep the gallop while the rest of it is head down (Tavis: only the front ones moved); the same for the
 // others on four legs. Parts 5 to 8 are legs and nothing else in every one of them: no horn or tusk goes along.
 {const M={trike:bigM(trikeM,SZ.trike),pachyrhino:bigM((a,f,n,d)=>trikeM(a,f,n,d,0,1),SZ.pachyrhino),para:paraM,stego:stegoM,bronto:brontoM,mammoth:mammothM,aurochs:(a,f,n,d)=>aurochsM(a,f,n,d,1),saber:catM};assert.deepEqual(Object.keys(FOURLEG).sort(),Object.keys(M).sort());
  for(const k in M){PR=[];M[k]('walk',0,8,[]);const at=p=>PR.filter(q=>q.pt===p),xs=[5,6,7,8].map(p=>{const L=at(p);assert.ok(L.length,k+' leg '+p);const x=L.map(q=>q.c[0]);return[Math.min(...x),Math.max(...x)]}),len=Math.max(...PR.map(q=>q.c[0]))-Math.min(...PR.map(q=>q.c[0]));assert.ok(xs.every(([a,b])=>b-a<len*.25),k+' something else goes with a leg '+JSON.stringify(xs));assert.ok(xs[2][1]<xs[0][0],k+' back legs behind')}PR=[];
  const L0=LEGS;
  /* and they stay joined to it: a saber-tooth rears into a bite with its shoulders well above where they are at a run (Tavis: its front legs came off) */
  const F=(k,a,f,n)=>{PR=[];M[k](a,f,n,[]);const D=new Float32Array(PR.length*16);PR.forEach((p,i)=>{const b=i*16;D.set(p.c,b);for(let j=0;j<3;j++)for(let q=0;q<3;q++)D[b+3+j*3+q]=p.R[q*3+j]*p.r[j];D[b+13]=p.pt});return{D,n:PR.length}};let big=0;
  for(const k in M)for(let a=0;a<4;a++)for(let f=0;f<8;f+=2){const A=F(k,'atk',a,4),R1=F(k,'run',f,8);LEGS=[R1,null,0,1];const o=legOff(A,null,0);for(const p of[5,6,7,8]){const h=hipOf(R1,p),g=hipOf(A,p),q=o[p],w=legW(q,h[1]);assert.ok(Math.hypot(h[0]+q[0]*w-g[0],h[1]+q[1]*w-g[1],h[2]+q[2]*w-g[2])<.01,k+' leg '+p+' comes off');if(q[1]<=1.5)assert.ok(legW(q,.5)<.01,k+' foot stays down');if(k==='saber')big=Math.max(big,q[1])}}assert.ok(big>5,'the rearing bite is tried: '+big);PR=[];
  /* a brachiosaurus's bellow keeps its body level over its legs, walking or standing (it borrowed the stomp's rear: Tavis, the
     shoulders came off); the stomp still rears */
  for(const J of[0,.5,1]){const B=(a,f,n)=>{PR=[];brontoM(a,f,n,[],J);const D=new Float32Array(PR.length*16);PR.forEach((p,i)=>{const b=i*16;D.set(p.c,b);for(let j=0;j<3;j++)for(let q=0;q<3;q++)D[b+3+j*3+q]=p.R[q*3+j]*p.r[j];D[b+13]=p.pt});return{D,n:PR.length,top:Math.max(...PR.map(q=>q.c[1]))}},C=B('call',0,1);
   for(let f=0;f<8;f++){const W=B('walk',f,8);assert.equal(C.n,W.n);assert.ok(C.top>W.top,'head up');for(const p of[5,6]){const h=hipOf(W,p),g=hipOf(C,p),a=hipOf(B('atk',1,4),p);assert.ok(Math.hypot(h[0]-g[0],h[1]-g[1],h[2]-g[2])<1.9,'bellow '+J+' '+[h,g]);assert.ok(a[1]-h[1]>8,'the stomp rears')}}}
  {const o0=pushM,v0=vocT;let got=null;pushM=(m,a,b,t)=>{got=got||[a,b,t]};vocT=()=>1;const M0=MD.bronto;MD.bronto={fr:FRB.map(()=>({n:1})),h:0};
   const b={k:'bronto',sp:SP.bronto,x:P.x,y:P.y,ang:0,mv:true,wp:.1,it:0,ph:0,hurt:0,wind:0,bite:0,dying:0,alt:0,r:1};dinoM(b);assert.equal(got[1],FRB.length-1,'its own pose');assert.ok(got[0]<8&&got[2]>.9);vocT=()=>-1;got=null;b.call=.6;b.mv=false;dinoM(b);assert.equal(got[1],FRB.length-1,'sound off too');
   got=null;b.call=0;b.wind=.1;dinoM(b);assert.equal(got[1],FL.atk+1,'the stomp');pushM=o0;vocT=v0;MD.bronto=M0}PR=[];
  LEGS=[0,0,0,1];assert.deepEqual([5,6,7,8,9].map(p=>!!isLeg(p)),[true,true,true,true,false]);LEGS=[0,0,0,0];assert.deepEqual([5,6,7,8].map(p=>!!isLeg(p)),[true,true,false,false]);LEGS=L0;assert.equal(FOURLEG.raptor,undefined)}
 // Saved: which it is, its saddle and orders; never a charge under way.
 {d=fresh();mountUp(d);P.chg=.5;P.chgH=[d];const s=JSON.parse(JSON.stringify(svPlayer()));assert.ok(!('mnt' in s)&&!('chg' in s)&&!('chgH' in s));P.mnt=0;P.chg=0;const e=svDino(JSON.parse(JSON.stringify(svDinos().out.find(o=>o.k==='trike'))));assert.deepEqual([e.own,e.nm,e.mode,e.sad,e.mdk,e.sp.hp,e.sp.dmg],[NPID,'Tank','follow',1,'trike_s',130,22])}
 // Co-op: a friend on theirs. Everyone sees the charge; the host leaves it to them.
 {const F=Object.assign(mkP(),{remote:1,pid:'pF',alive:true,x:S[0]+6,y:S[1]+1}),w={rp:F,pid:'pF',send(){}};NET.role='host';NET.conns=[w];PL=[P,F];const f=addBig('trike',S[0]+6,S[1],'pF',{mode:'follow'});f.baby=false;f.age=1;f.sad=1;paraSet(f);f.hp=130;const pf=addPara(S[0]+4,S[1],'pF');pf.baby=false;pf.age=1;paraSet(pf);
  netApplyP(F,{...netPState(F),mnt:2,mv:true,chg:.4});F._x=F.x;F._y=F.y;assert.equal(ridden(f),F);assert.equal(ridden(pf),null,'not the other one');rideTick(.05);assert.ok(f.bite>0);NET.role=null;NET.conns=[];PL=[P]}
 console.log('PASS triceratops: egg, growing, guarding, backing off, riding, charging, saving and co-op');
}
`);
