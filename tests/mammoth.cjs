/* Run with node tests/mammoth.cjs. Your own woolly mammoth: winning over a wild calf with grain, its mother, growing up, the
   gate, riding, the trumpet, guarding, a calf of their own, saving and co-op. */
require('./game-fixture.cjs')(`
for(const[k,f]of[['mountUp',mountUp],['dismount',dismount]]){const g=(...a)=>{f(...a);P.hop=0};if(k==='mountUp')mountUp=g;else dismount=g}/* (the hop between, 42, has its own test) */
{
 state='play';P.alive=true;P.wake=0;parts=[];texts=[];drops=[];carcs=[];nests=[];pg.fill(null);walls=[];fires=[];dinos=[];NBOXES.length=0;THERM.length=0;props=[];svBase();
 clk=phaseClk(.45);time=clkPhase(clk);WSET.dmg='normal';now=1000;gid=1;MUC.t=-1e9;PL=[P];MEP=P;for(const k of Object.keys(NAMES))ICO[k]={u:'',w:8,h:8};for(const k of Object.keys(SP))SPR[k]??={};
 const said=[];toast=s=>said.push(s);vox=()=>1;sfx=sfxAt=()=>0;const heard=s=>said.splice(0).some(q=>q.includes(s));
 let S=null;for(let y=20;y<N-20&&!S;y++)out:for(let x=20;x<N-20;x++){if(eggBad({x:x+.5,y:y+.5},'prhegg')||!canSpawn(SP.mammoth,x+.5,y+.5,1))continue;for(let u=-13;u<=13;u++)for(let v=-10;v<=10;v++)if(!walk(x+u,y+v)||lmq(x+u,y+v)||cliffH(x+u,y+v)!==cliffH(x,y))continue out;S=[x+.5,y+.5];break}
 assert.ok(S,'open snow');P.slots=['hand','grain',...Array(6).fill(null)];P.bag=Array(16).fill(null);
 const go=(secs,f)=>{for(let i=0;i<secs*20;i++){now+=.05;frameNo++;AST.n=0;P.iv-=.05;P.wht=held()==='grain'?1:0;for(const q of[...dinos]){q.drF=frameNo;updDino(q,.05)}dinos=dinos.filter(q=>!q.dead);separate();crdApart(.05);if(f&&f(i))break}};
 const calm=()=>{Object.assign(P,{mnt:0,sta:100,ex:false,hp:100,alive:true,holdLock:0,chg:0,chgCd:0,stun:0,kbt:0,iv:0,cd:0,atk:0,grab:0,hurt:0,mv:false,run:false});state='play'};
 const herd=(q=6,age=.3)=>{calm();dinos=[];[P.x,P.y]=S;const m=svDino({k:'mammoth',x:S[0]+q+2.4,y:S[1],a:PI,hp:SP.mammoth.hp,g:++gid,hun:0});dinos.push(m);const c=addBaby(m,age);c.x=c.tx=S[0]+q;c.y=c.ty=S[1];return[m,c]};
 const feed=c=>{P.cd=0;P.grab=0;calfFeed(c);if(P.grabFn){P.grabFn();P.grabFn=null}P.grab=0};
 // Wild herds have calves; they don't nest.
 {let n=0;for(let i=0;i<60;i++){dinos=[];spawnGroup('mammoth',2,0,S);n+=dinos.filter(d=>d.baby).length}assert.ok(n>15&&n<50&&!nests.length,'calves '+n)}
 // With grain in hand it comes to you, and its mother lets it. With none it keeps away, and she won't have you near it.
 let[m,c]=herd();P.inv.grain=6;P.sel=1;assert.equal(held(),'grain');go(12);assert.ok(near2(c,P)<c.r+P.r+.75,'comes up '+near2(c,P).toFixed(1));assert.ok(!(m.mad>0)&&P.hp===100);assert.equal(iTarget().label,'Feed calf');
 feed(c);assert.deepEqual([c.tru,P.inv.grain],[1,5]);feed(c);assert.equal(c.tru,1);assert.ok(heard('still chewing'));go(CALF_CHEW+.5);feed(c);assert.equal(c.tru,2);assert.equal(iTarget().hint,'2/4');
 {const s=svDino(JSON.parse(JSON.stringify(svDinos().out.find(o=>o.b))));assert.equal(s.tru,2,'saved half won')}
 P.sel=0;go(3);assert.ok(m.mad>0,'grain away: she comes');assert.notEqual(iTarget()?.k,'calf');
 [m,c]=herd(3);P.sel=1;P.run=true;go(1.5);assert.ok(m.mad>0||c.goal==='flee','running at it');
 [m,c]=herd(3);P.sel=1;c.tru=3;damageDino(c,1,P.x,P.y,true);assert.equal(c.tru,0,'hurting it');
 // Four mouthfuls and it's yours: as old as it was, following you, its mother left in peace.
 [m,c]=herd(4,.35);P.sel=1;const p0=addPara(S[0]-2,S[1],NPID,{mode:'follow'});for(let i=0;i<4;i++){go(CALF_CHEW+3,()=>!(c.chw>0)&&near2(c,P)<c.r+P.r+.7);feed(c)}
 let d=bigOf(NPID,'mammoth');assert.ok(d&&d.baby&&Math.abs(d.age-.35)<.02&&d.mode==='follow'&&d.nm==='Mammoth','yours');assert.ok(c.dead);assert.equal(p0.mode,'wait','one follower');assert.ok(heard('calf is yours'));go(5);assert.ok(!(m.mad>0)&&P.hp===100);assert.equal(d.mdk,'mammoth_b');assert.equal(petTally('mammoth',d),'Mammoths 1/4');
 // No more than four.
 {const L=[1,2,3].map(()=>addBig('mammoth',S[0],S[1]+3,NPID,{mode:'wait'})),w=addBaby(m,.2);assert.equal(calfNo(w),'Mammoths 4/4');w.tru=3;assert.equal(calfFed(w,NPID),null);assert.ok(live(w));for(const q of L)q.dead=true;w.dead=true;dinos=dinos.filter(q=>!q.dead)}
 let days=0;for(;days<7*CYCLE&&d.baby;days+=5)petTick(5);assert.ok(Math.abs(days/CYCLE-1.95)<.06,'the rest of three days '+days/CYCLE);assert.deepEqual([d.sp.hp,d.sp.dmg,d.r],[190,24,.85]);assert.equal(SP.mammoth.r,1.12);
 P.inv.saddle=1;P.sel=0;assert.ok(wantsSaddle(d));petTap(d);P.grabFn();P.grab=0;assert.deepEqual([d.sad,d.mdk],[1,'mammoth_s']);assert.ok(canRide(d));
 const fresh=(o={})=>{calm();dinos=[];carcs=[];drops=[];[P.x,P.y]=S;const t=addBig('mammoth',S[0]+1.5,S[1]+.5,NPID,{mode:'follow',nm:'Tusk'});t.baby=false;t.age=1;t.sad=1;Object.assign(t,o);paraSet(t);t.hp=t.sp.hp;return t};
 const foe=(k,x,y,o={})=>{const e=svDino({k,x:P.x+x,y:P.y+y,a:PI,hp:SP[k].hp,g:++gid,hun:.9});Object.assign(e,o);dinos.push(e);return e};
 // It fits a Dino gate.
 {const Z=Math.round(S[0]),Y=Math.round(S[1])+2;for(let i=-4;i<4;i++)if(i!==0&&i!==1)addProp({k:'spike',ax:Z+i,ay:Y,bx:Z+i+1,by:Y,x:Z+i+.5,y:Y,hp:40});d=fresh();d.x=Z+1;d.y=Y+2;const g=addProp({k:'bgate',ax:Z,ay:Y,bx:Z+2,by:Y,x:Z+1,y:Y,hp:120});let ok=0;[P.x,P.y]=[Z+1,Y-5];go(14,()=>{gateTick(.05);return ok=d.y<Y-1});assert.ok(ok,'through the gate, at '+(d.y-Y).toFixed(1));for(const p of[...walls])delProp(p)}
 // Riding, and the trumpet: every hunter near runs, nothing is hurt, peaceful ones and pets take no notice.
 const tick=(n,dx=0,dy=0,run=false)=>{for(let i=0;i<n;i++){now+=.05;frameNo++;joy.on=!!(dx||dy);if(joy.on){let b=null,bd=-9;for(let a=0;a<64;a++){const x=Math.cos(a*TAU/64),y=Math.sin(a*TAU/64),q=v2w(x/16+y/8,y/8-x/16),l=Math.hypot(...q),k=(q[0]*dx+q[1]*dy)/l;if(k>bd){bd=k;b=[x,y]}}[joy.x,joy.y]=b}runOn=run;updPlayer(.05);rideTick(.05);for(const q of dinos)if(q!==d)updDino(q,.05)}joy.on=false};
 {d=fresh();P.x=d.x=S[0]-6;mountUp(d);assert.equal(P.mnt,4);assert.equal(mountOf(P),d);tick(8,1,0,true);const x=P.x;tick(30,1,0,true);const v=(P.x-x)/1.5;assert.ok(v>3.5&&v<3.9,'runs '+v);assert.ok(d.trot&&d.run)}
 {d=fresh();mountUp(d);const F=[foe('imperobator',4,0,{st:'chase'}),foe('imperobator',4,1.5,{st:'chase'}),foe('saber',-5,2,{st:'chase'})],a=foe('aurochs',3,-4),c=addTame(P.x,P.y-3,{mode:'wait'});tick(2);assert.equal(P.iT.label,'Trumpet');P.cd=0;P.holdLock=0;const q0=F.map(f=>near2(f,P));useBtn();assert.ok(P.chg>0&&P.sta<90);assert.ok(F.every(f=>f.goal==='flee'));tick(3);assert.ok(d.call>0,'trunk up');tick(60);
  assert.ok(F.every((f,i)=>near2(f,P)>q0[i]+4),'they run '+F.map(f=>near2(f,P).toFixed(1)));assert.ok(F.every(f=>f.hp===SP[f.k].hp));assert.ok(a.goal!=='flee');assert.equal(d.hp,d.sp.hp);assert.ok(!(P.chg>0)&&!(d.call>0));P.holdLock=0;P.cd=0;rideCharge();assert.ok(!(P.chg>0),'not again at once');now+=TRM_CD;P.sta=2;rideCharge();assert.ok(!(P.chg>0)&&heard('breath'));P.mnt=0}
 // On foot it guards you.
 {d=fresh();const g=++gid,F=[0,1].map(i=>foe('imperobator',7+i*.6,i*.7-1,{g,st:'chase'}));go(45,()=>{P.hp=100;return F.every(f=>!live(f)||near2(f,P)>14)});assert.ok(F.every(f=>!live(f)||near2(f,P)>14));assert.ok(live(d)&&d.hp>d.sp.hp*.4)}
 // Its feet stay where they land.
 for(const[an,cy]of[['walk',SP.mammoth.cyc],['run',SP.mammoth.rcyc],['trot',SP.mammoth.tcyc]]){const foot=f=>{PR=[];bigM(mammothM,SZ.mammoth)(an,f,8,[]);let b=null;for(const p of PR)if(p.pt===7)b=p;return b.c};let n=0,mn=1e9;for(let f=0;f<64;f++)mn=Math.min(mn,foot(f/8)[1]);for(let f=0;f<64;f++){const a=foot(f/8),b=foot((f+1)/8);if(a[1]<mn+.001&&b[1]<mn+.001){n++;assert.ok(Math.abs((a[0]-b[0])/TU-cy/64)<.006,an+' foot slides '+((a[0]-b[0])/TU*64).toFixed(2)+' for '+cy)}}assert.ok(n>8)}PR=[];
 // Two fed in a pen have one calf there, with no nest box; then they rest.
 {calm();dinos=[];const X=Math.round(S[0])-4,Y=Math.round(S[1])-4;for(let i=0;i<8;i++)for(const[ax,ay,bx,by]of[[X+i,Y,X+i+1,Y],[X+i,Y+8,X+i+1,Y+8],[X,Y+i,X,Y+i+1],[X+8,Y+i,X+8,Y+i+1]])addProp({k:'spike',ax,ay,bx,by,x:(ax+bx)/2,y:(ay+by)/2,hp:40});now+=5;
  const two=[2.5,5.5].map(u=>{const t=addBig('mammoth',X+u,Y+4,NPID,{mode:'wait'});t.baby=false;t.age=1;paraSet(t);petWait(t);return t});[P.x,P.y]=[X+4,Y+4];P.sel=1;P.slots[1]='grain';P.inv.grain=5;assert.ok(canFeed(two[0]));for(const t of two){P.cd=0;P.grab=0;petFeed(t);P.grabFn&&P.grabFn();P.grabFn=null}assert.ok(two.every(t=>t.fed));layK=0;layTick(1);
  const k=pets().filter(t=>t.baby);assert.equal(k.length,1);assert.ok(k[0].k==='mammoth'&&k[0].mode==='stay'&&k[0].own===NPID&&heard('calf is born'));assert.ok(two.every(t=>t.layT>0&&!t.fed));assert.ok(tameBox(k[0])&&paraHome(k[0]),'home in the pen');assert.equal(petTally('mammoth',two[0]),'Mammoths 3/4');for(const p of[...walls])delProp(p)}
 // Test World's calf.
 {calm();dinos=[];[P.x,P.y]=S;P.testWorld=0;assert.equal(calfTest(),null);P.testWorld=1;P.inv.grain=0;const c=calfTest();assert.ok(c&&c.baby&&c.mom&&dinos.includes(c.mom)&&P.inv.grain===8&&held()==='grain');for(const k of['para','trike','pachyrhino','mammoth']){const t=paraTest(k);assert.ok(t&&t.k===k&&canRide(t),k)}P.testWorld=0}
 // Saved.
 {d=fresh();const e=svDino(JSON.parse(JSON.stringify(svDinos().out.find(o=>o.k==='mammoth'))));assert.deepEqual([e.own,e.nm,e.mode,e.sad,e.mdk,e.sp.hp,e.r],[NPID,'Tusk','follow',1,'mammoth_s',190,.85])}
 // Co-op: a friend's feeding and trumpet are done by the host, for the friend.
 {const out=[];NET.hc={send:q=>out.push(q)};let[m,c]=herd(1);c.mir=1;c.nid=70;P.sel=1;P.slots[1]='grain';P.inv.grain=2;NET.role='guest';feed(c);assert.deepEqual([out[0].t,out[0].op,out[0].r,c.tru|0,P.inv.grain],['claim','calfFeed',70,0,2]);netReceipt({id:out[0].id,items:{grain:-1}});assert.deepEqual([c.tru,P.inv.grain],[1,1]);out.length=1;d=fresh();mountUp(d);trumpet(d);assert.equal(out[1].t,'trm');P.mnt=0;NET.hc=null;
  const F=Object.assign(mkP(),{remote:1,pid:'pF',alive:true,x:S[0],y:S[1]}),w={rp:F,pid:'pF',send(){}};NET.role='host';NET.conns=[w];PL=[P,F];[m,c]=herd(1);c.nid=70;P.x=S[0]+30;for(let i=0;i<4;i++){c.chw=0;netHostMsg(w,JSON.parse(JSON.stringify({...out[0],id:'e'+i})))}const y=dinos.find(q=>q.tame);assert.ok(y&&y.own==='pF'&&y.k==='mammoth');
  const f=svDino({k:'saber',x:S[0]+4,y:S[1],a:0,hp:20,g:++gid,hun:.9});dinos.push(f);netHostMsg(w,{t:'trm',event:'t1'});assert.equal(f.goal,'flee');assert.ok(NDF.includes('tru')&&NRS.includes('wht'));NET.role=null;NET.conns=[];PL=[P]}
 console.log('PASS mammoth: winning a calf over, growing, the gate, riding, trumpet, guarding, calves, saving and co-op');
}
`);
