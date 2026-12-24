/* Run with node tests/gates.cjs. The big gate, who gates open for, pens, and pets finding their way through. */
require('./game-fixture.cjs')(`
{
 state='play';P.alive=true;P.wake=0;parts=[];texts=[];drops=[];carcs=[];nests=[];pg.fill(null);walls=[];fires=[];dinos=[];NBOXES.length=0;THERM.length=0;props=[];svBase();
 WSET.dmg='normal';WSET.build='normal';now=1000;PL=[P];for(const k of Object.keys(NAMES))ICO[k]={u:'',w:8,h:8};for(const k of['para','compy','raptor','rex','trike'])SPR[k]??={};toast=()=>{};vox=()=>1;sfx=sfxAt=()=>0;MUC.t=-1e9;
 let S=null;for(let y=14;y<N-14&&!S;y++)out:for(let x=14;x<N-26;x++){for(let u=-10;u<=16;u++)for(let v=-9;v<=9;v++)if(!walk(x+u,y+v)||lmq(x+u,y+v)||cliffH(x+u,y+v)!==cliffH(x,y))continue out;S=[x,y];break}
 assert.ok(S,'open ground');const[X,Y]=S;
 const wall=(k,ax,ay,bx,by,o={})=>{const v=ax===bx;return addProp({k,x:(ax+bx)/2,y:(ay+by)/2,ax,ay,bx,by,d:v?0:2,v:0,hp:WHP[k],open:0,sh:0,rg:0,...o})};
 const clear=()=>{for(const p of[...walls])delProp(p);for(const p of[...NBOXES])delProp(p);dinos=[];now+=10;NAV.t=0;navUpdate(Y*N+X)};
 /* a square pen, X..X+w by Y..Y+h, with a big gate in its near (west) side */
 const pen=(w,h,gk='bgate')=>{clear();for(let i=0;i<w;i++){wall('logw',X+i,Y,X+i+1,Y);wall('logw',X+i,Y+h,X+i+1,Y+h)}for(let j=0;j<h;j++){wall('logw',X+w,Y+j,X+w,Y+j+1);if(gk==='bgate'?j!==2&&j!==3:j!==2)wall('logw',X,Y+j,X,Y+j+1)}
  if(gk==='bgate'){wall('bgate',X,Y+2,X,Y+3,{hg:0});wall('bgate',X,Y+3,X,Y+4,{hg:1})}else if(gk)wall('gate',X,Y+2,X,Y+3);const b=addProp({k:'nbox',x:X+w-1.5,y:Y+1.5,v:0,sh:0,rg:0});NAV.t=0;navUpdate(Y*N+X);return b};
 const pet=(x,y,b,mode,o={})=>{const d=addPara(x,y,NPID,{nm:'Fern',mode,hx:b.x,hy:b.y});d.baby=false;d.age=1;Object.assign(d,o);paraSet(d);d.hp=d.sp.hp;d.box=b;return d};
 let gate=()=>walls.find(w=>w.k==='bgate');
 const go=(secs,f)=>{for(let i=0;i<secs*20;i++){now+=.05;frameNo++;AST.n=0;NAV.t-=.05;if(NAV.t<=0)navUpdate(Math.floor(P.y)*N+Math.floor(P.x));for(const d of[...dinos]){d.drF=frameNo;updDino(d,.05)}gateTick(.05);separate();crdApart(.05);if(f)f(i)}};
 // Placing it: two sections in line, posts at the outer ends, one kit; it carries a wall on, and takes the place of two sections of one.
 clear();const aim=(x,y,a)=>{[P.x,P.y]=[x,y];P.ang=a;P.fx=Math.cos(a);P.fy=Math.sin(a)},place=()=>{P.inv.kbgate=1;placing={id:'bgate',rot:0};doPlace();placing=null};
 aim(X-.6,Y+3.4,0);place();{const g=walls.filter(w=>w.k==='bgate');assert.equal(g.length,2);assert.equal(P.inv.kbgate,0);assert.equal(gateMate(g[0]),g[1]);assert.equal(gateMate(g[1]),g[0]);assert.ok(Math.abs(Math.hypot(g[0].x-g[1].x,g[0].y-g[1].y)-1)<1e-9);assert.notEqual(g[0].hg,g[1].hg);assert.deepEqual([...gateMid(g[0])],[...gateMid(g[1])]);
  /* taking one half down brings both, and gives back half of what it cost, once */P.inv.log=P.inv.stone=P.inv.cord=0;g[0].gone=1;g[0].refund=1;NET.role=null;world(.01);assert.equal(walls.length,0);assert.deepEqual([P.inv.log,P.inv.stone,P.inv.cord],[6,2,2])}
 clear();wall('logw',X,Y,X,Y+1);wall('logw',X,Y+1,X,Y+2);aim(X-.5,Y+2.6,PI/4);place();{const g=walls.filter(w=>w.k==='bgate');assert.deepEqual(g.map(w=>w.y).sort(),[Y+2.5,Y+3.5],'carries the wall on');assert.ok(g.every(w=>w.x===X))}
 clear();for(let j=0;j<5;j++)wall('logw',X,Y+j,X,Y+j+1);aim(X-.7,Y+2.5,0);P.inv.log=0;place();{const g=walls.filter(w=>w.k==='bgate');assert.equal(g.length,2,'set into a fence');assert.equal(walls.length,5);assert.equal(P.inv.log,4,'the two sections it replaced');assert.ok(gateMate(g[0]))}
 /* a wall put over one half takes the whole gate, and pays for it once */{P.inv.log=0;P.inv.klogw=1;const g=walls.find(w=>w.k==='bgate');aim(X-.7,g.y,0);placing={id:'logw',rot:0};const ps=placeSpot;placeSpot=()=>edgeOf(g.ax,g.ay,g.bx,g.by,1,0);doPlace();placeSpot=ps;placing=null;assert.equal(walls.filter(w=>w.k==='bgate').length,0);assert.equal(P.inv.log,6);for(let j=0;j<5;j++)if(!wallAt({x:X,y:Y+j+.5}))wall('logw',X,Y+j,X,Y+j+1)}
 aim(X-.7,Y+2.5,0);P.inv.kbgate=1;placing={id:'bgate',rot:0};const w0=walls.length;placing.rot=0;const s0=placeSpot();placing=null;assert.ok(s0.s2);
 // What it's made of, and when you learn it.
 {const r=REC.find(r=>r.id==='bgate');assert.ok(r&&r.st==='bench'&&NAMES.kbgate&&ICONM.kbgate&&KIT.kbgate==='bgate');P.made={};assert.ok(!UNL.bgate({}, {bench:1}));P.made={gate:1};assert.ok(UNL.bgate({}, {bench:1}))}
 // It opens for you, on foot or riding, and shuts behind you; both doors together, away from you.
 pen(6,6);[P.x,P.y]=[X-3,Y+3];go(1);assert.ok(!(gate().open>0));P.x=X-.7;go(1);const g=gate(),m=gateMate(g);assert.equal(g.open,1);assert.equal(m.open,1);assert.equal(g.od,m.od);const sw=(p)=>{const[f,a]=bgateFr(p);return[Math.cos(a),f]};assert.ok(sw(g)[0]>0&&sw(m)[0]>0,'swings in, away from you');assert.notEqual(sw(g)[1]>4,sw(m)[1]>4,'a post each side');
  P.x=X+3;go(1.5);assert.equal(g.open,0);P.x=X+.7;go(1);assert.ok(sw(g)[0]<0&&sw(m)[0]<0,'out, from inside');
 // Wild animals: never, even standing open.
 {const rap=svDino({k:'raptor',x:X-1,y:Y+3,a:0,hp:20,g:9,hun:0});dinos=[rap];[P.x,P.y]=[X+.5,Y+3];go(.5);assert.equal(gate().open,1);for(let i=0;i<60;i++)move(rap,.05,0);assert.ok(rap.x<X,'held out')}
 // Pets by size: a big one through the big gate only, a compy through either.
 const thru=(gk,d)=>{const b=pen(6,6,gk);d=d(b);[P.x,P.y]=[X+4,Y+3];dinos=[d];for(let i=0;i<80;i++)move(d,.05,0);return d.x>X+1};
 assert.ok(thru('bgate',b=>pet(X-1.5,Y+3,b,'follow')));assert.ok(!thru('gate',b=>pet(X-1.5,Y+2.5,b,'follow')));assert.ok(thru('gate',b=>addTame(X-1.5,Y+2.5,{mode:'follow'})));assert.ok(thru('bgate',b=>addTame(X-1.5,Y+3.2,{mode:'follow'})));
 assert.ok(thru('bgate',b=>{const d=pet(X-1.8,Y+3,b,'follow');d.r=SP.trike.r;return d}),'one as wide as a triceratops');
 // A pen: shut in all round with a nest box inside. A gap, or no walls, and it isn't one.
 {const b=pen(6,6);assert.equal(penOf(b).size,36);delProp(walls.find(w=>w.k==='logw'));now+=5;assert.equal(penOf(b),null);clear();const q=addProp({k:'nbox',x:X+2.5,y:Y+2.5,v:0,sh:0,rg:0});assert.equal(penOf(q),null)}
 // Told to stay, it has the run of the pen, stays in, rests between, and the gate stays shut to it. Nothing can take it anywhere in there.
 {const b=pen(8,8),d=pet(X+3,Y+4,b,'stay');dinos=[d];[P.x,P.y]=[X-8,Y+4];const seen=new Set();let mv=0,n=0,op=0,out=0;go(240,()=>{n++;if(d.mv)mv++;seen.add(Math.floor((d.x-X)/2)+','+Math.floor((d.y-Y)/2));if(gate().open>0)op++;if(!inPen(d))out++});
  assert.equal(out,0,'never out');assert.equal(op,0,'gate stays shut');assert.ok(seen.size>=5,'goes about: '+seen.size+' of 16');assert.ok(mv/n>.08&&mv/n<.6,'moving '+(mv/n).toFixed(2));
  d.x=X+1;d.y=Y+7;assert.ok(near2(d,b)>PARA_HOME&&paraHome(d));const rex=svDino({k:'rex',x:X-2,y:Y+7,a:0,hp:100,g:8,hun:1});assert.ok(!canTake(rex,d));
  const c=addTame(X+4,Y+4,{mode:'stay',hx:b.x,hy:b.y});c.box=b;dinos=[d,c];let co=0;go(60,()=>{if(!inPen(c))co++});assert.equal(co,0,'compys too')}
 // Told to follow, with you round the far side of the fence, it goes out by the gate and round to you. Told to stay, back in by it.
 for(const kind of['para','compy','trike']){const b=pen(6,6),d=kind==='trike'?(q=>{q.baby=false;q.age=1;paraSet(q);q.hp=q.sp.hp;return q})(addBig('trike',X+4,Y+4,NPID,{mode:'follow',hx:b.x,hy:b.y})):kind==='para'?pet(X+4,Y+4.5,b,'follow'):addTame(X+4,Y+4.5,{mode:'follow',hx:b.x,hy:b.y});d.box=b;dinos=[d];[P.x,P.y]=[X+9.5,Y+3];let op=0;go(25,()=>{op=Math.max(op,gate().open)});assert.equal(op,1,kind+': opened for it');assert.ok(!inPen(d)&&near2(d,P)<4.6,kind+' came round: '+near2(d,P).toFixed(1));
  go(3);assert.equal(gate().open,0);d.mode='stay';go(30);assert.ok(inPen(d),kind+' went home: '+(d.x-X).toFixed(1)+','+(d.y-Y).toFixed(1));go(3);assert.equal(gate().open,0,'and shut')}
 // Stay here: with no nest box anywhere, let off inside a pen it stays in as you walk out, has the run of it, and is safe.
 // Out in the open it keeps to the spot. Follow and go home work from there.
 for(const kind of['para','compy']){const b=pen(6,6);delProp(b);now+=10;const mk=(x,y)=>{const d=kind==='para'?pet(x,y,b,'follow'):addTame(x,y,{mode:'follow',hx:b.x,hy:b.y});d.box=null;return d};let d=mk(X+2,Y+3);dinos=[d];[P.x,P.y]=[X+1,Y+3.2];
  petDo(d,{md:'wait'},NPID);assert.equal(d.mode,'wait');assert.equal(petHint(d).split(',')[0],'waiting here');let out=0,op=0;const seen=new Set();go(90,i=>{if(P.x>X-6)P.x-=.05;if(!inPen(d))out++;if(i>200&&gate().open>0)op++;seen.add(Math.floor((d.x-X)/2)+','+Math.floor((d.y-Y)/2))});assert.equal(out,0,kind+' stays in');assert.equal(op,0,'gate shut');assert.ok(seen.size>=2,kind+' goes about '+seen.size);
  const rex=svDino({k:kind==='para'?'rex':'raptor',x:X-2,y:Y+3,a:0,hp:100,g:8,hun:1});assert.ok(!canTake(rex,d),kind+' safe');assert.ok(petSafe(d));
  petDo(d,{md:'stay'},NPID);assert.equal(d.mode,'wait','no home: stays');petDo(d,{md:'follow'},NPID);go(20);assert.ok(!inPen(d)&&near2(d,P)<4.6,kind+' follows out: '+near2(d,P).toFixed(1));
  d=mk(X-6,Y+3);dinos=[d];[P.x,P.y]=[X-7,Y+3];petDo(d,{md:'wait'},NPID);let far=0;go(60,()=>{P.x=Math.min(X+14,P.x+.1);far=Math.max(far,Math.hypot(d.x-d.pX,d.y-d.pY))});assert.ok(far<3,kind+' keeps to the spot '+far.toFixed(1));assert.equal(gate().open,0);
  /* saved, and sent to friends */const s=svDinos().out[0],e=svDino(JSON.parse(JSON.stringify(s)));assert.deepEqual([e.mode,+e.pX.toFixed(1),+e.pY.toFixed(1)],['wait',+d.pX.toFixed(1),+d.pY.toFixed(1)]);assert.ok(NDF.includes('pX')&&NDF.includes('pY'));
  const h=addProp({k:'nbox',x:X+4.5,y:Y+1.5,v:0,sh:0,rg:0});now+=10;petDo(d,{md:'stay'},NPID);assert.equal(d.mode,'stay');go(30);assert.ok(inPen(d),kind+' went home');delProp(h);go(.2);assert.equal(d.mode,'wait','box gone: stays put')}
 // The panel: an order tapped is given there and then; going home needs a nest box.
 {pen(6,6);for(const p of[...NBOXES])delProp(p);now+=10;const d=pet(X+2,Y+3,{x:X,y:Y},'follow');d.box=null;dinos=[d];nameCompy(d);assert.equal(state,'name');assert.equal(homeBtn(d),'set');assert.ok($('nmHome').textContent.includes('1/4'));NM.mode='wait';nameDone(1);assert.equal(state,'play');assert.equal(d.mode,'wait')}
 // Beside a pet the buttons are its orders: Use rides (or names a compy), Jump waits, Run follows, and Go home where it has one.
 {pen(6,6);const box=NBOXES[0],d=pet(X+2,Y+3,box,'follow',{sad:1});paraSet(d);d.box=box;dinos=[d];[P.x,P.y]=[X+2,Y+3-d.r-.5];P.tool=null;P.inv.saddle=0;P.iT=iTarget();P.stillT=1;assert.equal(petBy(),d);assert.ok(canRide(d));
  assert.equal(P.iT.label,'Ride Fern');assert.equal(P.iT.hint,'R: wait · H: go home · T: info');petOrder(d,'wait');assert.equal(d.mode,'wait');assert.equal(iTarget().hint,'R: follow · H: go home · T: info');petFlip(d);assert.equal(d.mode,'follow');petOrder(d,'stay');assert.equal(d.mode,'stay');
  P.stillT=0;assert.equal(petBy(),null,'moving: Run and Jump again');P.stillT=1;P.mnt=1;assert.equal(petBy(),null);P.mnt=0;d.own='someone';P.iT=iTarget();assert.equal(petBy(),null,"not a friend's");
  const c=addTame(X+2,Y+3,{mode:'follow'});dinos=[c];[P.x,P.y]=[X+2.7,Y+3];P.iT=iTarget();assert.equal(petBy(),c);assert.equal(P.iT.label,c.nm)}
 // Saved with which end its posts are; how far open isn't kept.
 {pen(6,6);const s=JSON.parse(JSON.stringify(svPick(gate(),SV_PT)));assert.equal(s.k,'bgate');assert.equal(s.hg,0);assert.ok(!('od' in s))}
 console.log('PASS gates: placing, taking down, who gets through, pens, and pets going out and home');
}`);
