/* Run with node tests/compy-digging.cjs. Tame compys dig things up: when, where, what, how often, and what stops them. */
require('./game-fixture.cjs')(`
{
 state='play';P.alive=true;P.wake=0;parts=[];texts=[];drops=[];carcs=[];nests=[];pg.fill(null);walls=[];fires=[];dinos=[];svBase();
 clk=phaseClk(.45);time=clkPhase(clk);WSET.dmg='normal';WSET.aw='normal';now=1000;MUC.t=-1e9;PL=[P];for(const k of Object.keys(NAMES))ICO[k]={u:'',w:8,h:8};
 let S=null;for(let R0=6;R0>=3&&!S;R0--)for(let y=8;y<N-8&&!S;y++)out:for(let x=8;x<N-8;x++){if(BARE.has(tile(x,y))||tile(x,y)===1)continue;for(let u=-R0;u<=R0;u++)for(let v=-R0;v<=R0;v++)if(!walk(x+u,y+v)||lmq(x+u,y+v)||cliffH(x+u,y+v)!==cliffH(x,y))continue out;S=[x+.5,y+.5];break out}
 assert.ok(S,'open ground');
 const v0=vox;vox=()=>1;
 const make=(k,x,y,o={})=>{const d={k,dino:1,sp:SP[k],r:SP[k].r,hp:SP[k].hp,x,y,ang:0,st:'wander',hun:0,th:99,bck:99,wp:0,it:0,wind:0,bite:0,cd:0,hurt:0,mad:0,scared:0,spk:0,gt:0,guard:0,prov:0,calm:0,gu:0,side:1,g:++gid,wt:9,ph:0,dying:0,goal:null,tgt:null,ft:0,vx:0,vy:0,...o};dinos.push(d);return d};
 const run=(s,each)=>{for(let i=0;i<s*20;i++){now+=.05;if(each&&each()===false)return false;for(const d of dinos)if(d.tame){const m=tameMove(d,.05,true,Math.hypot(P.x-d.x,P.y-d.y),P.x-d.x,P.y-d.y);if(m[3]!=null)d.ang=m[3];if(m[2]){d.ang=Math.atan2(m[1],m[0]);move(d,m[0]*m[2]*.05,m[1]*m[2]*.05)}}}return true};
 const fresh=(o={})=>{dinos=[];drops=[];now+=1000;[P.x,P.y]=S;P.mv=true;P.run=false;P.stillT=0;digReset();P.climb=P.perch=null;P.swim=P.riding=0;P.slp=0;MUC.t=-1e9;return addTame(S[0]+1,S[1],{mode:'follow',...o})};
 const ready=()=>{digReset({t:DIG_GAP})};
 // It takes its time, then goes and digs: a few steps off, nose down, and something turns up beside it.
 let c=fresh();run(DIG_GAP-5);assert.equal(drops.length,0);assert.ok(DIGC.t>DIG_GAP-6);let saw=new Set();run(20,()=>{saw.add(c.dg&&c.dg.st);return !drops.length});
 assert.ok(saw.has('go')&&saw.has('dig'),[...saw].join());assert.ok(drops.length>=1);const o=drops[0];assert.ok(Math.hypot(o.x-c.x,o.y-c.y)<1);assert.ok(Math.hypot(o.x-S[0],o.y-S[1])<6.5);assert.equal(c.dg.st,'wait');assert.equal(DIGC.t,0);assert.ok(DIGC.n>=DIG_GAP*.8&&DIGC.n<=DIG_GAP*1.2);
 // It waits by it, then comes along; picked up, it comes at once.
 run(1);assert.equal(c.st,'stand');for(const q of drops)q.got=1;run(.1);assert.ok(!c.dg);
 // It lies there till you pick it up by hand, and the button is for it, not for the compy waiting beside it.
 {const p0=drops[0];p0.got=0;const k=p0.k,n0=P.inv[k]||0;drops=[p0];P.x=p0.x;P.y=p0.y;P.slots=['hand',...Array(7).fill(null)];P.bag=Array(16).fill(null);P.grab=P.cd=P.atk=0;P.skn=0;c.x=p0.x+.4;c.y=p0.y;
  for(let i=0;i<20;i++)updPlayer(.02);assert.equal((P.inv[k]||0),n0,'not by walking over it');assert.ok(P.iT&&P.iT.k==='loose'&&P.iT.p===p0,JSON.stringify(P.iT&&P.iT.label));assert.ok(/^Pick up [a-z]/.test(P.iT.label),P.iT.label);
  P.bag.fill('bow');P.slots=['hand',...Array(7).fill('bow')];if(room(k)<1){assert.equal(iTarget().k,'pet','no room: the compy');pickDrop(p0);assert.ok(!p0.got,'still there')}P.slots=['hand',...Array(7).fill(null)];P.bag=Array(16).fill(null);
  P.cd=0;interact();assert.ok(P.grab>0,'reaches down');for(let i=0;i<40;i++)updPlayer(.02);assert.equal((P.inv[k]||0),n0+1,k);assert.ok(!drops.length);assert.ok(!P.iT||P.iT.p!==p0)}
 // Everything that can be dropped says what it is.
 for(const[k,l]of[[undefined,'meat'],['saddle','saddle'],['bone','bone'],['miron','meteorite'],['tseed','seeds'],['berry','berries'],['stone','stones'],['egg','egg'],['coco','coconut']])assert.equal(dropLabel({k}),'Pick up '+l);
 // Three share one clock, and only one digs at a time.
 c=fresh();addTame(S[0]+2,S[1],{mode:'follow'});addTame(S[0],S[1]+1,{mode:'follow'});run(100);assert.ok(Math.abs(DIGC.t-100)<.2,'one clock '+DIGC.t);ready();let most=0;run(12,()=>{most=Math.max(most,dinos.filter(d=>d.dg).length)});assert.equal(most,1);assert.ok(drops.length>=1&&drops.length<=2);
 // Two players with a compy each still share it (a compy follows whoever is nearest).
 {c=fresh();const e=addTame(S[0]-1,S[1],{mode:'follow'}),B={...P,x:S[0]-3},A=P;for(let i=0;i<400;i++){now+=.05;for(const[d,p]of[[c,A],[e,B]])withP(p,()=>tameDig(d,.05,2))}assert.ok(Math.abs(DIGC.t-20)<.1,'two players '+DIGC.t)}
 // Not at home, not standing about at camp, not near the last find.
 c=fresh({mode:'stay'});const box=addProp({k:'nbox',x:S[0]+1,y:S[1],v:0,sh:0,rg:0});c.hx=box.x;c.hy=box.y;run(30);assert.equal(DIGC.t,0);delProp(box);
 c=fresh();P.mv=false;run(60);assert.ok(DIGC.t<8.2,'sitting still');c=fresh();ready();DIGC.x=S[0]+5;DIGC.y=S[1];run(5);assert.ok(!c.dg);DIGC.x=S[0]+DIG_FAR+2;run(3);assert.ok(c.dg);
 // Not with a hunter about (the clock stops too), in a fight, on the water or up a vine; it waits while you run.
 c=fresh();make('raptor',S[0]+12,S[1]);run(5);assert.equal(DIGC.t,0,'clock');ready();run(5);assert.ok(!c.dg);
 for(const f of [()=>{MUC.t=now+99},()=>{P.swim=1},()=>{P.riding=1},()=>{P.climb={}},()=>{P.perch={}},()=>{P.run=true}]){c=fresh();ready();f();run(3);assert.ok(!c.dg&&!drops.length,''+f)}
 // A hunter turning up ends it, nothing comes up, and it tries again later; so does your leaving.
 c=fresh();ready();run(6,()=>!(c.dg&&c.dg.st==='dig'));assert.equal(c.dg.st,'dig');const h=make('raptor',S[0]+10,S[1]);run(.2);assert.ok(!c.dg);assert.equal(drops.length,0);dinos=dinos.filter(d=>d!==h);assert.equal(DIGC.t,DIG_GAP,'kept');c.wrn=c.lkT=0;run(35,()=>!drops.length);assert.ok(drops.length>0,'later');
 c=fresh();ready();run(6,()=>!(c.dg&&c.dg.st==='dig'));P.x+=17;run(.1);assert.ok(!c.dg);
 // Never where you've built, or in a tar pit or spring.
 c=fresh();for(let u=-5;u<=5;u++)for(let v=-5;v<=5;v++)if((u||v)&&(u+v)%2)addProp({k:'farm',x:Math.floor(S[0])+u+.5,y:Math.floor(S[1])+v+.5,v:0,sh:0,rg:0});for(let i=0;i<40;i++){const s=digSpot(c);if(s)assert.ok(!near(s[0],s[1]).p.some(p=>p.k==='farm'&&Math.hypot(p.x-s[0],p.y-s[1])<.7))}pg.fill(null);
 // What turns up: mostly berries and seeds, some bone, now and then an egg, rarely meteorite iron; no berries out of bare ground.
 {const n={},M=20000;for(let i=0;i<M;i++){const k=digFind(3);n[k]=(n[k]||0)+1;assert.ok(NAMES[k],k)}const sh=k=>(n[k]||0)/M,seed=sh('bseed')+sh('wseed')+sh('tseed');
  assert.ok(Math.abs(sh('berry')-.38)<.02&&Math.abs(seed-.27)<.02&&Math.abs(sh('bone')-.2)<.02&&Math.abs(sh('egg')-.1)<.015&&Math.abs(sh('miron')-.05)<.01,JSON.stringify(n));
  for(const b of BARE)for(let i=0;i<300;i++)assert.ok(['bone','stone','egg','miron'].includes(digFind(b)));const g1=new Set();for(let i=0;i<500;i++)g1.add(digFind(1));assert.ok(g1.has('coco')&&!g1.has('berry'))}
 // Saved: the clock and what's lying there. Friends get it like anything on the ground.
 {c=fresh();DIGC.t=123.4;drops=[{drop:1,k:'miron',x:S[0],y:S[1],b:1}];const s=svMake();assert.equal(s.dig.t,123.4);digReset();digReset(s.dig);assert.equal(DIGC.t,123.4);digReset(undefined);assert.equal(DIGC.n,DIG_GAP);assert.equal(s.drops[0].k,'miron');assert.equal(netDropsNear(S[0],S[1])[0][1],'miron')}
 // Steering round things is its own business: neither the still-timer nor the digging pose touches the detour (dgA, dgS, dgT).
 {const nav=d=>[d.dgA,d.dgS,d.dgT].join();for(const mv of [true,false])for(const s of [1,-1]){c=fresh();c.dgA=2.4;c.dgS=s;c.dgT=.6;const n=nav(c);P.mv=mv;for(let i=0;i<20;i++){now+=.05;tameDig(c,.05,2);digTilt(c,.05)}assert.equal(nav(c),n,'tame '+mv+s)}
  const w=make('raptor',S[0],S[1],{dgA:2.4,dgS:-1,dgT:.6}),n=nav(w);for(const st of ['wander','dig']){w.st=st;for(let i=0;i<20;i++)assert.equal(digTilt(w,.05),0)}assert.equal(nav(w),n,'wild');assert.ok(!('digA' in w));
  c=fresh();c.st='dig';for(let i=0;i<20;i++)digTilt(c,.05);assert.ok(digTilt(c,.05)>.3);c.st='wander';for(let i=0;i<20;i++)digTilt(c,.05);assert.equal(digTilt(c,.05),0)}
 // So with a wall ahead it keeps to one way round, frame after frame, while you walk and it's drawn.
 {c=fresh();c.x=S[0]-3.8;c.y=S[1]+.2;for(let v=-1;v<=1;v++)addProp({k:'rock',amt:3,x:Math.floor(S[0])-3+.5,y:Math.floor(S[1])+v+.5,d:2,hp:200,v:0,sh:0,rg:0});DT1=.05;const L=[];
  for(let i=0;i<10;i++){now+=.05;tameDig(c,.05,3.5);digTilt(c,.05);L.push(dodge(c,1,0))}assert.ok(L.every(Boolean),'keeps turning '+L.map(g=>g?1:0));const a=L.map(g=>Math.atan2(g[1],g[0]));assert.ok(a.every(v=>Math.abs(v-a[0])<.05&&Math.abs(v)>.2),'one way round '+a.map(v=>v.toFixed(2)));pg.fill(null)}
 // Left far behind, a compy turns up beside you (this used to stop the game), but never vanishes while it's on screen.
 {c=fresh();c.x=S[0]+40;P.ang=0;frameNo=100;c.drF=99;tameMove(c,.05,true,40,-40,0);assert.equal(c.x,S[0]+40,'on screen');for(const f of [undefined,50]){c.x=S[0]+40;c.y=S[1];c.drF=f;tameMove(c,.05,true,40,-40,0);assert.ok(near2(c,P)<3.5,'caught up')}}
 vox=v0;console.log('PASS compy digging: timing, sharing, places, what stops it, finds, pickup and saving');
}
`);
