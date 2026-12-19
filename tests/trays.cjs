require('./game-fixture.cjs')(`
{
 state='play';dayN=1;clk=60;dinos=[];nests=[];carcs=[];drops=[];texts=[];parts=[];svBase();
 drawPort=()=>{};
 for(const k of [...MATS,...HB_ALL])ICO[k]={u:'',w:8,h:8};
 const prop=k=>addProp({x:P.x+.4,y:P.y,k,sh:0,v:0,rg:0});
 const src=k=>({dataset:P.slots.includes(k)?{iv:'hb',i:P.slots.indexOf(k)}:{iv:'bag',i:P.bag.indexOf(k)}});
 const put=(k,i,mode="all")=>{if(state==='bag')bagTap(src(k));else craftSlot(src(k));tapIngredient(i,mode)};
 Object.assign(P.inv,{wood:15,stone:12,raw:12,miron:20,alog:5,log:5,bone:8});updInv();
 state='craft';craftMode='bench';
 for(const id of Object.keys(toolPlans)){
  const r=REC.find(t=>t.id===id);
  assert.ok(r,id);
  for(const plan of toolLayouts(r,3)){
   resetTray();
   plan.forEach((c,i)=>{if(c){assert.ok(c.n>0,id);ingredients[i]={k:c.k,n:c.n*2}}});

   assert.equal(trayLimit(r),2,id);
   useTray(trayCost(r,1),toolLayout(r),1);assert.equal(trayLimit(r),1,id);assert.deepEqual(trayCounts(),r.c,id);
   useTray(trayCost(r,1),toolLayout(r),1);assert.ok(!ingredients.some(Boolean),id)}}
 resetTray();state='play';
 const equipped=P.sel;
 const hotbar=()=>$('hotbar').innerHTML;
 const checkPick=()=>{
  assert.ok(!hotbar().includes('class="hs on'));
  assert.equal(hotbar().split('class="hs pk"').length-1,1);
  assert.equal(P.sel,equipped)};
 const checkEquipped=()=>{
  assert.equal(P.sel,equipped);
  assert.ok(hotbar().includes('class="hs on" data-iv="hb" data-i="'+equipped+'"'));
  assert.ok(!hotbar().includes('class="hs pk"'))};
 checkEquipped();
 openBag();hcSel='axe';renderBag();
 bagTap(src('stone'));checkPick();bagTap(src('stone'));
 assert.ok($('mCraft').innerHTML.includes('ghost'));assert.ok(!ingredients.some(Boolean));
 const axe=REC.find(r=>r.id==='axe');
 assert.equal(($('mCraft').innerHTML.match(/data-ingredient=/g)||[]).length,4);
 assert.ok($('mCraft').innerHTML.includes('data-result'));
 bagTap(src('stone'));distributeTray(ivPick,[0,1,0],'all');
 assert.deepEqual(ingredients.slice(0,2).map(e=>e.n),[6,6]);
 resetTray();bagTap(src('stone'));distributeTray(ivPick,[0,1,1,2]);
 assert.ok(ivPick.carry);tapIngredient(3);assert.equal(trayCounts().stone,4);
 resetTray();putTray('stone',0);putTray('wood',1);
 assert.equal(trayLimit(axe),0,'reject wrong pattern');resetTray();hcSel='axe';
 putTray('stone',0,{},8);putTray('stone',1,{},4);put('wood',2);assert.equal(trayLimit(REC.find(r=>r.id==='axe')),4);
 const output={dataset:{result:'1'},classList:{add(){},remove(){}},isConnected:true};
 const schedule=setTimeout;let hold;
 setTimeout=(fn,ms)=>{if(ms===500)hold=fn};
 resetTray();bagTap(src('wood'));
 const cell={...output,dataset:{ingredient:'0'}};
 hcTap(cell);assert.equal(ingredients[0].n,1);
 beginResult(cell,3);hold();hcTap(cell);assert.equal(ingredients[0].n,15,'hold fills once');
 beginResult(cell,4);endResult(4);hcTap(cell);assert.equal(ingredients[0].n,14,'tap removes one');
 beginResult(cell,5);hold();hcTap(cell);assert.equal(ingredients[0],null,'hold clears once');
 tapIngredient(0);
 const item={...output,dataset:src('wood').dataset};
 beginResult(item,6);endResult(6,true);assert.equal(ingredients[0].n,1);
 resetTray();tapIngredient(0);beginResult(item,7);hold();endResult(7,true);
 assert.equal(ingredients[0].n,15,'slot first, hold item');
 resetTray();hcSel='axe';putTray('stone',0,{},8);putTray('stone',1,{},4);put('wood',2);
 beginResult(output,1);endResult(1);hold();assert.ok(!P.axe,'cancelled hold');
 hcTap(output);assert.equal(P.axe,1);assert.equal(P.inv.wood,12);assert.equal(ingredients[0].n,6);
 beginResult(output,2);hold();hcTap(output);setTimeout=schedule;assert.equal(P.axe,4);assert.equal(P.inv.stone,0);assert.equal(P.inv.wood,3);
 closeBag();checkEquipped();assert.ok(!ingredients.some(Boolean));assert.equal(P.inv.wood,3);
 openBag();const empty=P.bag.indexOf(null);
 for(let i=0;i<2;i++){bagTap(src('wood'));bagTap({dataset:{iv:'bag',i:empty}},'one')}
 assert.equal(slotN('bag',empty),2);assert.equal(P.inv.wood,3);
 assert.equal(svPlayer().stacks[P.slots.length+empty],2);
 bagTap({dataset:{iv:'bag',i:empty}});bagTap(src('wood'),'one');
 assert.equal(slotN('bag',empty),1);assert.equal(P.inv.wood,3);
 BOX=prop('basket');bagTap(src('wood'));bagTap({dataset:{iv:'box',i:0}},'one');
 assert.equal(getBox(BOX)[0].n,1);assert.equal(P.inv.wood,2);
 bagTap({dataset:{iv:'box',i:0}});bagTap(src('wood'));assert.equal(P.inv.wood,3);
 BOX=null;closeBag();
 prop('bench');openCraft();
 assert.ok(!hotbar().includes('class="hs on'));
 craftSlot(src('wood'));checkPick();craftSlot(src('wood'));
 assert.equal(($('cDet').innerHTML.match(/data-ingredient=/g)||[]).length,9);cTab=RCAT.findIndex(t=>t[0]==='supplies');craftPick('shaped');
 put('bone',3);bulkCraft(true);assert.equal(P.inv.shaped,4);assert.equal(P.inv.bone,0);closeCraft();checkEquipped();
 const fire=prop('fire');fire.fuel=100;openCraft('fire',fire);put('raw',1);
 bulkCraft(false);assert.equal(ingredients[1].n,11);bulkCraft(true);assert.equal(fire.ck.length,12);assert.equal(P.inv.raw,0);
 closeCraft();
 const f=prop('furnace');stationTap(f);put('miron',0);put('alog',1);
 assert.ok(!$('cDet').innerHTML.includes('data-smelt'));assert.equal(f.ore,18);assert.equal(f.alogs,4);assert.equal(forgeQueued(f),10);assert.equal(f.smeltT,45);closeCraft();rackTick(47);
 const saved=svMake().props.add.find(p=>p.k==='furnace');
 assert.equal(saved.ready,1);assert.equal(forgeQueued(saved),9);assert.equal(saved.smeltT,43);
 rackTick(403);assert.equal(f.ready,10);assert.equal(forgeFuel(f),0);assert.equal(f.ore,0);
 stationTap(f);forgeAction('ingot','ingot',10);assert.equal(P.inv.ingot,10);assert.ok(!forgeBusy(f));
 Object.assign(f,{ready:30,ore:4,logs:1});
 forgeTick(f,90);assert.equal(f.ore,4);forgeAction('ingot','ingot',30);forgeTick(f,90);
 assert.equal(f.ready,1);assert.equal(forgeQueued(f),1);assert.equal(forgeStatus(f),'Add fuel');
 put('log',1,'one');forgeTick(f,45);assert.equal(f.ready,2);assert.equal(forgeQueued(f),0);
 closeCraft();P=mkP();P.known.arrow=1;
 Object.assign(P.inv,{stone:30,wood:30,arrow:26,fiber:20*STACK});updInv();
 openBag();hcSel='arrow';put('stone',1);put('wood',2);
 assert.equal(room('arrow'),4);
 bulkCraft(true);assert.equal(P.inv.arrow,86,'using both full stacks frees space');
 closeBag();P=mkP();P.known.arrow=1;
 Object.assign(P.inv,{stone:29,wood:29,arrow:26,fiber:20*STACK});updInv();
 openBag();hcSel='arrow';put('stone',1);put('wood',2);
 bulkCraft(true);assert.equal(P.inv.arrow,30,'stop at partial stack capacity');
 assert.equal(ingredients[1].n,27);closeBag();assert.equal(P.inv.wood,27);
 P.inv.fiber-=STACK;updInv();fire.dn=['meat','cfish','meat'];fireTake(fire);
 assert.deepEqual(fire.dn,['cfish']);assert.equal(P.inv.meat,2);
 console.log('PASS patterns, hold and tap, split/merge, basket, Bag and bench batches, cooking, 10 ingots, saved timers and output limits');
}
`);
