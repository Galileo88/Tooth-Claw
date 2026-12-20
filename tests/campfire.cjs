/* Run with node tests/campfire.cjs [seed] [size]. */
require('./game-fixture.cjs')(`
  const giants=props.filter(p=>p.ts==='anc');
  assert.ok(giants.some(p=>islOf(p.x,p.y)!==3),'ancient trees outside the green isle');
  const groves=giants.filter(p=>islOf(p.x,p.y)!==3&&
    giants.filter(t=>(t.x-p.x)**2+(t.y-p.y)**2<=36).length>=4);
  assert.ok(groves.some(p=>groves.some(t=>Math.hypot(t.x-p.x,t.y-p.y)>24)),
    'separate ancient groves beyond the Green Isle');
  if(seed===1388796852&&size==='small'&&layout===3){
    for(const b of [3,4,5])assert.ok(groves.some(p=>tile(p.x|0,p.y|0)===b),'grove in biome '+b);
  }
  assert.ok(!giants.some(p=>frozenZone(p.x,p.y)||[9,10,11].includes(tile(p.x|0,p.y|0))));
  for(const k of Object.keys(NAMES))ICO[k]={u:'',w:8,h:8};
  texts=[];parts=[];dinos=[];
  svBase();
  Object.assign(P.inv,{raw:2,fish:2,grain:4,berry:6,fiber:3,egg:1,alog:7,log:1,stone:8});
  P.flask=1;P.flaskW=2;updInv();
  assert.equal(craft1('fire'),true);
  assert.equal(P.inv.log,0);
  assert.equal(P.inv.alog,5,'prefer ordinary logs, then substitute ancient logs');
  assert.equal(has({alog:6}),false);
  const place=(k,fields)=>addProp({k,x:P.x+.4,y:P.y,sh:0,rg:0,ph:0,...fields});
  const f=place('fire',{fuel:0}),pile=place('fwp',{logs:0});
  P.inv.log=1;fwpTap(pile);P.grabFn();
  assert.equal(pile.logs,6);assert.equal(pile.alogs,5);
  assert.ok(svProps().add.some(p=>p.k==='fwp'&&p.logs===6&&p.alogs===5));
  assert.equal(logFuel(popLog(pile)),45);
  assert.equal(logFuel(popLog(pile)),90);
  fwpTap(pile);P.grabFn();
  assert.equal(P.inv.alog,4);assert.equal(pile.logs,0);
  CFIRE=f;craftMode='fire';state='craft';
  const source=k=>({dataset:P.slots.includes(k)?{iv:'hb',i:P.slots.indexOf(k)}:{iv:'bag',i:P.bag.indexOf(k)}});
  const choose=k=>{assert.ok(isTrayControl(source(k)),k);trayPress(source(k),false)};
  putTray('raw');assert.ok(!ingredients.some(Boolean),'no default destination');
  choose('raw');assert.equal(ivPick,null);assert.equal(ingredients[0].n,1);
  choose('raw');assert.equal(ingredients[0].n,2);
  tapIngredient(0);assert.equal(ingredients[0].n,1);
  tapIngredient(0);assert.equal(ingredients[0],null);assert.equal(P.inv.raw,2);
  trayPress(source('raw'),true);assert.equal(ingredients[0].n,2);
  tapIngredient(0,'all');assert.equal(ingredients[0],null);
  const meatSlot=source('raw').dataset,other=meatSlot.iv==='hb'?'bag':'hb';
  const dest=(other==='hb'?P.slots:P.bag).findIndex((item,i)=>!item&&(other==='bag'||i>0));
  assert.ok(dest>=0);
  ivSet(meatSlot.iv,meatSlot.i,null);ivSet(other,dest,'raw');hbSync();
  assert.equal(source('raw').dataset.iv,other);
  choose('raw');assert.equal(ingredients[0].n,1);tapIngredient(0);assert.equal(P.inv.raw,2);
  const initialBag=JSON.stringify(P.inv);
  for(const r of fireRecipes){
    selectMeal(r.id);
    const ui=$('cDet').innerHTML;
    assert.equal((ui.match(/data-meal=/g)||[]).length,8);
    assert.equal(mealPreview().guide,r);
    assert.equal(mealPreview().meal,r);assert.deepEqual(trayCounts(),r.c);
    for(const n of Object.values(r.c))assert.ok(ui.includes(n+'/'+n+'</span>'),r.id);
    selectMeal(r.id);assert.deepEqual(trayCounts(),r.c)}
  assert.equal(JSON.stringify(P.inv),initialBag);
  P.flaskW=0;selectMeal('broth');
  assert.ok($('cDet').innerHTML.includes('Missing ingredients'));
  assert.ok(!ingredients.some(Boolean));assert.equal(P.inv.raw,2);
  P.flaskW=2;closeCraft();openCraft('fire',f);
  choose('raw');assert.equal(ingredients[0].n,1);
  assert.equal(mealPreview().meal.id,'meat');
  selectMeal('broth');
  assert.equal(mealPreview().meal.id,'broth');assert.equal(P.flaskW,2);
  assert.ok($('cDet').innerHTML.includes('Add fuel'));
  tapIngredient(ingredients.findIndex(e=>e?.k==='water'));
  assert.equal(mealPreview().meal.id,'meat');assert.equal(P.flaskW,2);assert.ok(!autoBatch);
  selectMeal('cfish');assert.deepEqual(trayCounts(),{fish:1});
  clearTray();choose('fish');assert.equal(ingredients[0].k,'fish');
  clearTray();assert.ok(!ingredients.some(Boolean));assert.equal(P.inv.fish,2);
  selectMeal('broth');clearTray();putTray('raw',1);tapIngredient(0);assert.equal(ingredients[0],null);
  choose('flask');assert.equal(mealPreview().meal.id,'broth');
  assert.deepEqual(ingredients.slice(0,4).map(e=>e&&e.k),['water','raw',null,null]);
  assert.equal(craft1('broth'),'station');
  assert.equal(P.inv.raw,2);assert.equal(P.flaskW,2);
  renderFire();
  const html=$('cDet').innerHTML;
  assert.ok(html.includes('arw stoneArrow')&&!html.includes(stationTime(COOKT.broth)));
  const needsBefore=WSET.needs;
  WSET.needs=1;
  assert.match(mealStats('broth'),/Food.*[+]50.*Water.*[+]40.*Stamina.*[+]30/);
  WSET.needs=0;
  assert.match(mealStats('broth'),/Health.*[+]26.*Stamina.*[+]30/);
  assert.ok(!mealStats('broth').includes('Water'));
  WSET.needs=needsBefore;
  assert.ok(!/data-step|class="amount"|Cook &times;|Idle|Finished/.test(html));
  const right=html.indexOf('class="hearth cookHearth"');
  assert.ok(right>html.lastIndexOf('data-meal=')&&html.includes('data-meal='));
  assert.match(html,/data-take="1"[^>]*disabled> Collect/);
  assert.ok(html.indexOf('data-fire-fuel')<html.indexOf('data-clear-tray'));
  for(const control of ['data-ingredient=','data-clear-tray','data-result=','data-fire-fuel'])assert.ok(html.indexOf(control)>right);
  assert.ok(!html.includes('Pack up')&&!html.includes('Add log'));
  assert.equal((html.match(/data-ingredient=/g)||[]).length,3);
  assert.ok(html.includes('data-fire-fuel')&&html.includes('data-result')&&!html.includes('data-batch'));
  choose('alog');assert.equal(f.fuel,90);assert.equal(P.inv.alog,3);
  assert.equal(mealPreview().meal.id,'broth');
  choose('alog');assert.equal(f.fuelN,1);
  tapIngredient(2);assert.equal(f.fuelN,0);assert.equal(P.inv.alog,3);
  choose('alog');choose('alog');
  assert.equal(P.inv.alog,1);assert.equal(f.fuelN,2);assert.equal(fuelLabel(f),'Fuel 4:30');
  assert.equal(fuelPct(f),100);
  const meter={k:'fire',fuel:45,fuelN:3,fuelKind:'log'};
  assert.equal(fuelLabel(meter),'Fuel 3:00');assert.equal(fuelPct(meter),100);
  burnFire(meter,45,1);
  assert.equal(fuelLabel(meter),'Fuel 2:15');assert.equal(fuelPct(meter),75);
  burnFire(meter,135,1);assert.equal(fuelLabel(meter),'Fire out');assert.equal(fuelPct(meter),0);
  assert.ok(svProps().add.some(q=>q.k==='fire'&&q.fuelN===2));
  packFire(f);const copy=unpackFire();burnFire(copy,181,1);
  assert.equal(copy.fuel,89);assert.equal(copy.fuelN,0);
  tapIngredient(2,'all');assert.equal(P.inv.alog,3);assert.equal(fuelPct(f),50);assert.equal(fuelLabel(f),'Fuel 1:30');
  assert.equal(craft1('meat'),false,'cannot cook a subset');
  assert.equal(craft1('broth'),true);assert.equal(P.flaskW,1);assert.equal(P.inv.raw,1);
  putTray('raw',0);putTray('water',1);clearTray();
  assert.equal(f.ck.length,1);assert.equal(f.fuel,90);assert.equal(P.flaskW,1);assert.equal(P.inv.raw,1);
  closeCraft();openCraft('fire',f);assert.equal(cSel,null);
  assert.match($('cDet').innerHTML,/stoneArrow.*cookBar.*cookTime/);
  assert.equal(cookRemaining(f),stationTime(COOKT.broth));
  P.inv.raw++;updInv(); // one more portion for meat pie
  for(const r of fireRecipes.filter(r=>r.id!=='broth')){
    let slot=1;
    for(const [k,n] of Object.entries(r.c))putTray(k,slot--,{},n);
    assert.equal(mealPreview().meal.id,r.id);
    assert.equal(craft1(r.id),true);assert.ok(!ingredients.some(Boolean))}
  assert.equal(P.flaskW,0);choose('flask');assert.ok(!ingredients.some(Boolean),'empty waterskin cannot add water');
  closeCraft();assert.equal(ivPick,null);
  cookTick(f,120,1);assert.equal(f.dn.length,8);
  fireTake(f);assert.ok(fireRecipes.every(r=>P.inv[r.id]===1));
  const torch=place('torch',{fuel:.01}),lit=place('torch',{fuel:30});
  world(.05);assert.equal(torch.fuel,0);assert.ok(hasProp(torch));
  assert.equal(torchPickup(lit),'torch');assert.equal(torchPickup(torch),'wood');
  assert.ok(svProps().add.some(p=>p.k==='torch'&&p.fuel===0));
  const sticks=P.inv.wood;gather(torch);gather(torch);assert.equal(P.inv.wood,sticks+1);
  autoSave=()=>{}; // No browser storage in the test harness.
  clk=phaseClk(.76);wakeUp();assert.equal(lit.fuel,0);gather(lit);
  assert.equal(P.inv.wood,sticks+2);assert.equal(P.inv.torch,0);
  // A hold targets the closer structure and preserves food even when the fire is out.
  {
    P=mkP();state='play';CFIRE=null;updInv();
    // Random starting pickups can take priority over the test campfire.
    for(const p of props.slice())if((p.k==='stones'||p.k==='stick')&&Math.hypot(p.x-P.x,p.y-P.y)<2)delProp(p);
    const tent=place('lean',{tent:1,x:P.x-1.25,d:0});
    const fire=place('fire',{x:P.x+.85,fuel:0,ck:['broth'],ckT:4.5,dn:['meat']});
    delProp(f);delProp(pile);
    P.iT=iTarget();assert.equal(P.iT.p,fire);
    assert.equal(DROP_T,1000);assert.equal(DROP_SHOW,400);
    keys.KeyF=true;interact();basketHold(.4);
    assert.equal(pickupProgress(),0,'no bar during the first 400 ms');
    basketHold(.3);assert.ok(Math.abs(pickupProgress()-.5)<.001,'half full at 700 ms');
    basketHold(.29);assert.ok(!BH.done&&hasProp(fire),'still holding at 990 ms');
    basketHold(.01);assert.ok(BH.done,'pickup at one second');
    assert.equal(pickupProgress(),0,'completed holds hide the bar');
    assert.ok(P.grab>0);P.grabFn();P.grabFn();keys.KeyF=false;basketHold(.01);
    assert.ok(!hasProp(fire)&&!fires.includes(fire)&&hasProp(tent));
    assert.equal(P.inv.kfire,1);assert.equal(svPlayer().packedFires.length,1);
    assert.equal(iTarget().p,tent);
    const bag=place('basket',{bx:''});
    const slot=P.slots.indexOf('kfire');
    getBox(bag)[0]=packTake('hb',slot);saveBox(bag);delete bag.box;
    packPut('hb',slot,getBox(bag)[0]);hbSync();
    assert.ok(dropSlot('hb',slot));takeBundle(props.find(p=>p.k==='bundle'));
    assert.deepEqual(unpackFire(),{fuel:0,ckT:4.5,ck:['broth'],dn:['meat']});
    assert.deepEqual(unpackFire(),{fuel:100},'newly crafted campfire');
    const litFire=place('fire',{fuel:42});
    P.inv.kfire=0;P.inv.wood=STACK*23;hbSync();P.grab=0;
    takeKit(litFire,'fire');assert.ok(hasProp(litFire));assert.equal(P.grab,0);
  }
  console.log('PASS',seed,size,giants.length,'ancient trees, mixed logs, campfire recipes, pickup and torch recovery');
`);
