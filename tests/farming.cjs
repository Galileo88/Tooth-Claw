/* Run with node tests/farming.cjs [seed] [size]. */
require('./game-fixture.cjs')(`
  for(const k of Object.keys(NAMES))ICO[k]={u:'',w:8,h:8};
  parts=[];texts=[];dinos=[];svBase();
  {
   const original=RS,style=getComputedStyle;
   for(const tool of ['hand','sickle'])for(const roll of [.249,.25]){
    const bush=addProp(mk('bush',P.x,P.y)),start=P.inv.bseed||0;
    bush.be=4;RS=()=>roll;
    if(tool==='hand'){
     for(let i=0;i<4;i++)gather(bush,false,tool);
     assert.ok(hasProp(bush));assert.equal(bush.fib,1);assert.equal(P.inv.bseed||0,start)}
    gather(bush,false,tool);gather(bush,false,tool);
    assert.ok(!hasProp(bush));assert.equal(P.inv.bseed||0,start+(roll<.25?1:0))}
   for(const [k,chance] of [['stick',.5],['stones',.35],['dlog',.25]]){
    const item=props.find(q=>q.k===k&&!looseBlocked(q));
    pickLoose(item);assert.equal(item.rg,0);assert.ok(depletedLoose.has(item));
    const plot=addProp({k:'farm',x:item.x,y:item.y});
    replenishLoose(()=>0);assert.ok(item.taken);delProp(plot);
    replenishLoose(()=>chance);assert.ok(item.taken);
    replenishLoose(()=>chance-.001);assert.ok(!item.taken)}
   const item=props.find(q=>q.k==='stick'&&!looseBlocked(q));
   pickLoose(item);item.rg=5;trackLoose(item);assert.equal(item.rg,0);
   RS=()=>.2;P.slp=1.3;clk=phaseClk(.75);
   getComputedStyle=()=>({opacity:'0.999'});updPlayer(2);assert.ok(item.taken);
   getComputedStyle=()=>({opacity:'1'});updPlayer(.01);assert.ok(item.taken);
   updPlayer(.01);assert.ok(!item.taken);assert.equal(P.slp,0);
   getComputedStyle=style;RS=original;P=mkP();
   console.log('PASS finite bushes, seed threshold, blocked tiles, sleep odds and blackout timing')}
  P.hoe=1;P.inv.wseed=2;P.inv.bseed=2;updInv();P.sel=P.slots.indexOf('hoe');
  const mallet=REC.find(r=>r.id==='mallet');
  assert.ok(!recShown(mallet));
  DID().bench=1;discover();assert.ok(P.known.mallet,'placing the bench unlocks the mallet');
  assert.ok(!DID().wallHit);
  for(let i=0;i<8;i++){P.ang=i*PI/4;if(iTarget().ok)break}
  const {x,y,ok}=iTarget(),tileId=Math.floor(y)*N+Math.floor(x);
  assert.ok(ok);assert.equal(iTarget().label,'Till soil');
  const press=()=>{P.cd=P.holdLock=P.atk=0;useBtn()};
  press();assert.ok(P.holdLock);
  assert.equal(FARMS.length,1);assert.equal(farmAt(x,y),FARMS[0]);
  assert.ok(FARMT.has(tileId));assert.equal(iTarget().label,'Undo till');
  const durability=durOf('hoe');
  press();assert.equal(durOf('hoe'),durability);
  assert.equal(FARMS.length,0);assert.ok(!FARMT.has(tileId));
  assert.equal(P.inv.wseed,2);assert.equal(P.inv.bseed,2);
  for(const [crop,seed] of [['wheat','wseed'],['berry','bseed']]){
    press();const f=farmAt(x,y);Object.assign(f,{crop,g:.5,bm:1});
    const before=P.inv[seed];assert.equal(iTarget().seed,seed);
    press();assert.equal(P.inv[seed],before+1);assert.equal(P.inv.grain,0);
    assert.ok(!hasProp(f));assert.ok(!FARMT.has(tileId));
    assert.ok(!svProps().add.some(p=>p.k==='farm'),'removed plots stay removed in saves')}
  const blocker=addProp({k:'rock',x,y,amt:5});
  assert.ok(!iTarget().ok);press();assert.equal(FARMS.length,0);delProp(blocker);
  press();const f=farmAt(x,y);f.crop='wheat';f.g=1;
  P.inv.wseed=STACK;P.inv.wood=STACK*20;hbSync();
  assert.equal(room('wseed'),0);assert.equal(iTarget().label,'Bag full');
  press();assert.ok(hasProp(f));assert.equal(P.inv.wseed,STACK);
  P.inv.wseed--;hbSync();press();assert.equal(P.inv.wseed,STACK);assert.ok(!hasProp(f));
  console.log('PASS',seed,size,'hoe preview, undo, seed recovery, full bag and mallet unlock');
`);
