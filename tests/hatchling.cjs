/* Run with node tests/hatchling.cjs. Raising a quetzalcoatlus: its egg at the Screaming Rocks, one each, the nest box, the
   hatchling, flapper and fledgling, the first flight, the saddle, setting one free, the flute, saving, co-op, and the giant in the air. */
require('./game-fixture.cjs')(`
for(const[k,f]of[['mountUp',mountUp],['dismount',dismount]]){const g=(...a)=>{f(...a);P.hop=0};if(k==='mountUp')mountUp=g;else dismount=g}/* (the hop between, 42, has its own test) */
{
 const RK0=ROOKS.find(k=>!k.nq);assert.ok(RK0,'Screaming Rocks');
 state='play';P.alive=true;P.wake=0;parts=[];texts=[];drops=[];carcs=[];nests=[];walls=[];fires=[];dinos=[];NBOXES.length=0;THERM.length=0;
 clk=phaseClk(.45);time=clkPhase(clk);dayN=3;WSET.dmg='normal';WSET.needs=0;now=1000;gid=1;MUC.t=-1e9;PL=[P];MEP=P;WX.storm=0;for(const k of Object.keys(NAMES))ICO[k]={u:'',w:8,h:8};for(const k of Object.keys(SP))SPR[k]??={};
 const said=[];toast=s=>said.push(s);vox=()=>1;sfx=sfxAt=()=>0;const heard=s=>said.splice(0).some(q=>q.includes(s));ownTell=(d,s)=>said.push(s);grab=f=>f();
 P.slots=['hand',...Array(7).fill(null)];P.bag=Array(16).fill(null);P.sel=0;
 // The egg: in one nest of the Screaming Rocks, not on Apex Island; taking it angers them; back four days on.
 {assert.ok(ROOKS.every(k=>qeggHere(k)===!k.nq));const w=lmPt(RK0,...ROOKN[QEGG_N]);P.x=w[0];P.y=w[1];const t=lmTarget();assert.equal(t.label,'Take quetzalcoatlus egg');const g=svDino({k:'quetz',x:RK0.x+5,y:RK0.y,a:0,hp:50,g:9,hun:0,ap:1});dinos.push(g);lmUse(t);assert.equal(P.inv.qtzegg,1);assert.ok(g.prov>0,'angry');assert.ok(!qeggHere(RK0));assert.equal(lmTarget(),null,'its nest is empty');P.x=lmPt(RK0,...ROOKN[1])[0];P.y=lmPt(RK0,...ROOKN[1])[1];assert.equal(lmTarget().label,'Take pterosaur egg');P.x=w[0];P.y=w[1];
  dayN=6;rookTick(RK0);assert.ok(!qeggHere(RK0));dayN=7;rookTick(RK0);assert.ok(qeggHere(RK0));lmUse(lmTarget());assert.equal(P.inv.qtzegg,1,'one is enough');assert.ok(heard('already'));dinos=[];
  assert.ok(UNL.nbox({qtzegg:1},{}));assert.ok(!UNL.flute({},{}))}
 pg.fill(null);props=[];svBase();
 let S=null;for(let y=20;y<N-20&&!S;y++)out:for(let x=20;x<N-20;x++){if(FOREST[tile(x,y)]||eggBad({x:x+.5,y:y+.5},'qtzegg'))continue;for(let u=-11;u<=11;u++)for(let v=-11;v<=11;v++)if(!walk(x+u,y+v)||lmq(x+u,y+v)||FOREST[tile(x+u,y+v)]||cliffH(x+u,y+v)!==cliffH(x,y))continue out;S=[x+.5,y+.5];break}
 assert.ok(S,'open ground');const calm=()=>{Object.assign(P,{mnt:0,fly:0,mst:100,mex:false,hp:100,alive:true,holdLock:0,chg:0,stun:0,kbt:0,iv:0,cd:0,atk:0,grab:0,hurt:0,tune:0,ldW:0,gaT:0,gaM:-99,flX:null});[P.x,P.y]=S;runOn=false;state='play';WX.storm=0;said.length=0};
 const tick=(n,dx=0,dy=0,f)=>{for(let i=0;i<n;i++){now+=.05;frameNo++;joy.on=!!(dx||dy);if(joy.on){let b=null,bd=-9;for(let a=0;a<64;a++){const x=Math.cos(a*TAU/64),y=Math.sin(a*TAU/64),q=v2w(x/16+y/8,y/8-x/16),l=Math.hypot(...q),k=(q[0]*dx+q[1]*dy)/l;if(k>bd){bd=k;b=[x,y]}}[joy.x,joy.y]=b}updPlayer(.05);rideTick(.05);for(const q of[...dinos])if(!q.dead)updDino(q,.05);dinos=dinos.filter(q=>!q.dead);if(f&&f(i))break}joy.on=false};
 const mine=()=>bigOf(NPID,'quetz');calm();
 // The nest box takes one, in the warm; and one's the most you can have, anywhere.
 const box=addProp({k:'nbox',x:S[0]+3,y:S[1],v:0,sh:0,rg:0});assert.equal(boxLabel(box)[0],'Put in quetzalcoatlus egg');P.inv.qtzegg=2;nboxTap(box);assert.deepEqual([box.inc,box.ik,P.inv.qtzegg],[1,'quetz',1]);assert.ok(heard('1/1 quetzalcoatlus egg'));assert.equal(qzCount(),1);
 {const b2=addProp({k:'nbox',x:S[0]-4,y:S[1],v:0,sh:0,rg:0});assert.equal(boxLabel(b2)[0],'Quetzalcoatlus 1/1');nboxTap(b2);assert.equal(P.inv.qtzegg,1);assert.ok(heard('Quetzalcoatlus 1/1'));delProp(b2);P.inv.qtzegg=0}
 nboxTick(2*HATCH_T+1);let d=mine();assert.ok(d&&d.baby&&young(d)&&!box.inc);assert.equal(d.mdk,'quetz_b');assert.ok(d.bsz<.3&&!d.sp.fly);assert.equal(qzCount(),1);rideTick(.05);assert.ok(P.qzh&&!P.qzn&&UNL.flute({},{}),'the flute can be made');
 // A hatchling is an ordinary pet: orders, a home, one follower, an attack button, a name.
 assert.equal(homeBtn(d),'home');assert.ok(petKeys(d).includes('follow'));{const t=addBig('trike',S[0]-2,S[1],NPID,{mode:'follow'});petOrder(d,'follow');assert.ok(t.mode!=='follow'&&d.mode==='follow');t.dead=true;dinos=dinos.filter(q=>q!==t)}
 assert.ok(paraState(d).startsWith('Hatchling. Flies in about 3 days'));assert.ok(!canRide(d)&&!wantsSaddle(d));
 // It hops after you, and now and then trips; and never leaves the ground for the rest of the game.
 const seen=n=>{const A=new Set();let hop=0;calm();d.x=S[0]+2;d.y=S[1];d.ya=0;for(let r=0;r<n;r++){const x=r%2?-1:1;tick(50,x,0,()=>{A.add(d.ya|0);hop=Math.max(hop,qyPose(d).z);assert.ok(Number.isFinite(d.x+d.y+d.ang+d.wp+qyPose(d).t));assert.ok(near2(d,P)<12)});tick(110,0,0,()=>{A.add(d.ya|0);hop=Math.max(hop,qyPose(d).z);assert.ok(land(d.x,d.y)&&Math.hypot(d.x-S[0],d.y-S[1])<22)})}return[A,hop]};
 {const[A,h]=seen(26);assert.ok(A.has(2),'trips');assert.ok(!A.has(3)&&!A.has(4),'no gliding yet');assert.ok(h>2,'hops '+h)}
 // It grows: flapping on the third day, trying to fly on the fifth.
 d.age=1.2/3;petTick(3.1);said.length=0;seen(1);assert.equal(qyStage(d),2);{const[A]=seen(10);assert.ok(A.has(1)&&!A.has(3)&&!A.has(2),'flaps, on the ground')}assert.ok(paraState(d).startsWith('Flapper'));
 d.age=2.05/3;petTick(3.1);{calm();d.ys=2;tick(2);assert.ok(heard('trying to fly'));const[A,h]=seen(16);assert.ok(A.has(4)&&A.has(3)&&A.has(5),'runs, glides and stumbles '+[...A]);assert.ok(h>25,'off the ground '+h)}assert.equal(d.mdk,'quetz_f');
 // In a small pen it stays in the pen, glides and all.
 {calm();dinos=[d];const L=[];for(let u=-3;u<=3;u++)for(const v of[-3,3]){L.push([u,v]);if(Math.abs(u)<3)L.push([v,u])}const W=L.map(([u,v])=>addProp({k:'spike',x:S[0]+u,y:S[1]+v,hp:40,v:0,sh:0,rg:0,d:0}));d.x=S[0];d.y=S[1];if(penHere(d)){petDo(d,{hm:1},NPID);P.x=S[0]+6;tick(1200,0,0,()=>assert.ok(Math.abs(d.x-S[0])<3.4&&Math.abs(d.y-S[1])<3.4,'in its pen'))}for(const w of W)delProp(w);d.hs=0}
 // Hurt or hunted it stops playing about; and, young, it can die: then you can raise another.
 {const s0=svDinos().out.find(o=>o.k==='quetz');assert.ok(s0&&s0.b&&s0.t);const e=svDino(JSON.parse(JSON.stringify(s0)));assert.ok(e.baby&&young(e)&&!e.sp.fly&&e.st==='wander'&&!(e.alt>0)&&e.mdk===d.mdk,'saved and loaded');damageDino(e,999,S[0],S[1],false,{x:1,y:1,k:'rex',sp:SP.rex,g:77,r:1});assert.ok(e.dying>0);assert.ok(Number.isFinite(qyPose(e).z))}
 // The flute calls a young one over, wherever it was told to stay; not over the sea.
 {calm();dinos=[d];d.x=S[0]+9;d.y=S[1];petOrder(d,'wait');P.inv.flute=1;P.slots[1]='flute';P.sel=1;playFlute();assert.equal(d.mode,'follow');assert.ok(heard('on its way'));P.sel=0;P.tune=0}
 // Three days old, it waits for you, daylight, clear weather and open sky; then off it goes, round over you, and down.
 {calm();dinos=[d];petTick(3*CYCLE);assert.ok(d.age===1&&d.baby,'waiting');d.x=S[0]+2.5;d.y=S[1];d.ya=0;WX.storm=1;tick(60);assert.ok(d.baby&&heard('ready to fly'));assert.ok(paraState(d).includes('storm'));WX.storm=0;clk=phaseClk(.8);time=clkPhase(clk);tick(60);assert.ok(d.baby&&paraState(d).includes('daylight'));clk=phaseClk(.45);time=clkPhase(clk);P.x=S[0]-12;d.mode='wait';d.pX=d.x;d.pY=d.y;assert.ok(paraState(d).includes('beside'));[P.x,P.y]=S;
  let up=0,secs=0,over=0;tick(1500,0,0,()=>{secs+=.05;if(d.st==='soar'){up=1;over=Math.max(over,near2(d,P))}return up&&d.st==='forage'&&!d.ff});assert.ok(heard('can fly'),'after '+secs+' '+d.st+' '+d.ya);assert.ok(secs>14&&secs<45,'took '+secs);assert.ok(over<16,'stays overhead '+over);assert.ok(near2(d,P)<9&&!d.baby&&!qzNo(d.x,d.y));assert.deepEqual([P.qzn,P.qzs,d.sad|0],[d.nm,0,0]);assert.ok(wingd(d)&&homeBtn(d)===null);
  // Unsaddled it still comes and goes; the saddle makes it yours to ride, and stays on.
  assert.ok(wantsSaddle(d)&&!canRide(d));P.inv.saddle=1;d.x=P.x+1.4;d.y=P.y;P.stillT=1;P.iT=iTarget();assert.equal(P.iT.label,'Saddle '+d.nm);petTap(d);assert.ok(d.sad&&P.inv.saddle===0&&canRide(d));rideTick(.05);assert.equal(P.qzs,1);dinos=[];d=qzCall(P);assert.ok(d.sad);dinos=[];P.qzs=0;d=qzCall(P);assert.ok(!d.sad);P.qzs=1;assert.equal(petTally('quetz',P),'Quetzalcoatlus 1/1');assert.ok(!svDinos().out.some(o=>o.k==='quetz'))}
 // Set free young, it runs off, and there's room for another.
 {calm();dinos=[];P.qzn=null;d=addBig('quetz',S[0]+2,S[1],NPID,{mode:'follow'});assert.equal(petRoom('quetz',P),0);petDo(d,{free:1},NPID);assert.equal(petRoom('quetz',P),1);tick(340);assert.ok(!dinos.length,'gone')}
 // Test World's: one of each age.
 {P.testWorld=1;for(const n of[1,2,3,4]){calm();P.qzn=null;const q=paraTest('quetz'+n);assert.ok(young(q)&&qyStage(q)===Math.min(3,n));dinos=dinos.filter(o=>!o.dead);assert.equal(dinos.length,1)}P.testWorld=0}
 // Co-op: a friend's own egg and young one; what it's up to is sent; and grown on the host, it's grown on theirs.
 {calm();dinos=[];const F=Object.assign(mkP(),{remote:1,pid:'pF',alive:true,x:S[0],y:S[1]});PL=[P,F];d=addBig('quetz',S[0]+2,S[1],'pF',{mode:'follow'});assert.deepEqual([qzCount('pF'),qzCount()],[1,0]);assert.ok(NDF.includes('ya')&&NDF.includes('yt')&&NDF.includes('yT'));d.ya=1;d.yt=.5;const s=netDSnap(d);assert.deepEqual([s.ya,s.yt,s.baby],[1,.5,true]);PL=[P]}
 // The giant: fly near its rocks and it comes up after you; your own turns away, won't land, and isn't thrown down.
 {ROOKS.length=0;ROOKS.push({k:'lmrook',x:S[0],y:S[1],eg:[0,0,0,0],egD:99,qe:1,qeD:0});rookTick=()=>{};calm();dinos=[];d=qzAdd(NPID,'Skye',S[0]+1.4,S[1],0,false);P.qzn='Skye';mountUp(d);const g=svDino({k:'quetz',x:S[0]+2,y:S[1]+4,a:0,hp:80,g:9,hun:0,ap:1,f:{alt:110,cruise:115,cx:S[0],cy:S[1],cr:10}});dinos.push(g);qzFly();assert.ok(P.fly);tick(45);assert.ok(heard('The giant!'));assert.ok(g.hr);let hit=0,far=0,low=100;P.cd=0;qzLand();assert.ok(d.st==='soar'&&heard('giant after you'));tick(500,-1,0,()=>{far=Math.max(far,Math.hypot(P.x-S[0],P.y-S[1]));if(P.gaT>0)hit=1;low=Math.min(low,P.mst);assert.ok(P.fly&&P.mnt&&P.hp===100)});assert.ok(hit,'caught you');assert.ok(low<80,'winded '+low);assert.ok(far>13,'driven off '+far);
  const X=S[0]+60<N-6?60:-60;P.x=d.x=S[0]+X;P.gaT=0;tick(5);assert.ok(!g.hr&&g.st==='soar','it lets you be');assert.equal(giantTurn(.05),null);P.x=d.x=S[0]+8;dinos=dinos.filter(o=>o!==g);tick(2);assert.equal(giantSky(P.x,P.y),null,'with it dead the sky is free')}
 console.log('PASS raising a quetzalcoatlus: egg, one each, hatchling, flapper, fledgling, first flight, saddle, flute, co-op and the giant');
}
`);
