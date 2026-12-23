/* Run with node tests/progression.cjs [seed] [size]. */
require('./game-fixture.cjs')(`
{
 state='play';dayN=1;clk=60;dinos=[];nests=[];carcs=[];drops=[];texts=[];parts=[];svBase();
 for(const k of ['kfurnace','hide','shaped','ingot','hcap','hmoc','lmoc'])model([()=>ICONM[k]()]);
 const furnaceFrames=model([()=>furnaceM(),()=>furnaceM(1,true),()=>furnaceM(1,true,1)]).fr;
 assert.ok(furnaceFrames[0].sl.every(v=>v===0));
 assert.ok(furnaceFrames[1].sl.some(v=>v>0));
 assert.notDeepEqual(furnaceFrames[1].D,furnaceFrames[2].D);
 assert.ok(!MATS.includes('mhide')&&!NAMES.mhide&&!ICONM.mhide);
 const hides={P:{inv:{mhide:4,hide:3},bag:['mhide']},mp:{a:{inv:{mhide:1},slots:['hand','mhide']}},
  props:{add:[{k:'bundle',b_mhide:3,b_hide:1},{k:'basket',bx:'wood*1,mhide*2'}]}};
 migrateHides(hides);migrateHides(hides);
 assert.equal(hides.P.inv.hide,7);assert.equal(hides.P.bag[0],'hide');
 assert.equal(hides.mp.a.slots[1],'hide');assert.equal(hides.props.add[0].b_hide,4);
 assert.equal(hides.props.add[1].bx,'wood*1,hide*2');
 assert.ok(!MATS.includes('fur')&&!NAMES.fur&&!ICONM.fur);
 {const oldRack={hides:2,fur:3,tt:37,curing:'fur',lth:1},packed=JSON.stringify(oldRack);
 const old={P:{inv:{hide:3,fur:5},bag:['fur'],worn:{back:'fcoat'},dur:{fcoat:47},jr:['m:fur','m:hide'],packedRacks:[packed]},
  mp:{a:{inv:{fur:7},slots:['hand','fur']}},carcs:[{furSkin:true,hide:3}],drops:[{k:'fur'}],
  props:{add:[{k:'rack',...oldRack},{k:'bundle',b_hide:1,b_fur:6,packedRacks:[packed]},
  {k:'basket',bx:'fur*4,,krack*1**'+encodeURIComponent(packed)}]}};
 migrateHides(old);migrateHides(old);
 assert.deepEqual(old.P.inv,{hide:8});assert.deepEqual(old.P.jr,['m:hide']);assert.equal(old.P.dur.fcoat,47);
 assert.equal(old.mp.a.inv.hide,7);assert.equal(old.mp.a.slots[1],'hide');
 assert.equal(old.carcs[0].hide,3);assert.equal(old.drops[0].k,'hide');
 const [rack,bundle,box]=old.props.add;assert.equal(bundle.b_hide,7);assert.equal(getBox(box)[0].id,'hide');
 for(const t of [rack,...[old.P,bundle,getBox(box)[2]].map(p=>JSON.parse(p.packedRacks[0]))]){
  assert.equal(t.hides,5);assert.equal(t.tt,37);assert.equal(t.lth,1);assert.ok(!('fur' in t))}}
 const beach=props.filter(p=>Math.hypot(p.x-START[0],p.y-START[1])<=24);
 for(const k of ['stick','stones','tree','bush'])assert.ok(beach.some(p=>p.k===k&&p.ts!=='anc'),k+' near spawn '+seed);
 for(const k of Object.keys(NAMES))ICO[k]={u:'',w:8,h:8};
 const at={x:P.x+.6,y:P.y},prop=(k,data={})=>addProp({...at,k,sh:0,v:0,rg:0,...data});
 const craftAt=id=>assert.equal(craft1(id),true,id);
 updInv();renderHandCraft();
 assert.equal(REC.length,70);
 for(const [id,slot,materials] of [['hcap','head',{hide:3,cord:2}],['hmoc','feet',{hide:4,cord:2}],['lmoc','feet',{leather:4,cord:2}]]){
  const recipe=REC.find(r=>r.id===id);
  assert.equal(WEAR[id],slot);assert.equal(stOf(recipe),'bench');
  assert.deepEqual(recipe.c,materials);assert.equal(UNL[id]({hide:1},{}),id==='lmoc'?undefined:1);
  assert.ok(HB_ALL.includes(id)&&ICONM[id]&&NAMES[id])}
 assert.ok(UNL.lmoc({},{leather:1}));
 assert.deepEqual(Object.keys(P.known).sort(),['axe','club','fire','knife','lean']);
 assert.equal(($('mCraft').innerHTML.match(/class="hs locked/g)||[]).length,7);
 assert.equal(REC.filter(r=>stOf(r)==='hand').length,12);
 for(const r of REC){
  if(stOf(r)==='hand')assert.ok(HAND_ORDER.includes(r.id)&&Object.keys(r.c).length<=2);
  if(r.g==='build'&&r.id!=='raft'&&r.id!=='gcanoe')assert.equal(KIT[RICO[r.id]],r.id);
  for(const k of Object.keys(r.c))assert.ok(NAMES[k],k)}
 Object.assign(P.inv,{wood:9,stone:12,fiber:16});updInv();
 craftAt('club');craftAt('knife');craftAt('axe');craftAt('cord');craftAt('cord');
 const chop=()=>{const tree=prop('tree',{hp:5});P.tool='axe';for(let i=0;i<5;i++)workHit(tree,true,'axe')};
 chop();chop();assert.equal(P.inv.log,20);assert.equal(DID().trees,2);
 craftAt('bench');craftAt('fire');craftAt('lean');
 assert.equal(P.inv.log,1);assert.equal(P.inv.fiber,0);assert.equal(P.inv.stone,0);
 const bench=prop('bench');openCraft();assert.ok(P.known.mallet&&P.known.pick);closeCraft();
 Object.assign(P.inv,{bone:8,wood:20,stone:22,cord:6});updInv();
 assert.ok(P.known.shaped&&!P.known.baxe&&!P.known.bpick);
 const oldRoom=room;room=()=>0;
 const oldWood=P.inv.wood;assert.equal(craft1('pick'),'room');assert.equal(P.inv.wood,oldWood);
 assert.ok(!P.made.pick);
 const blocked=prop('tree',{hp:5});workHit(blocked,true,'axe');
 assert.equal(blocked.hp,5);assert.equal(durOf('axe'),20);room=oldRoom;
 const ancient=prop('tree',{hp:8,ts:'anc'});workHit(ancient,true,'axe');assert.equal(ancient.hp,8);
 craftAt('pick');craftAt('mallet');craftAt('axe');
 repairTool('axe');assert.equal(durOf('axe'),30);assert.equal(P.axe,2);
 for(let n=0;n<10;n++){
  const rock=prop('rock',{amt:5});P.tool='pick';
  for(let j=0;j<3;j++)workHit(rock,true,'pick')}
 assert.equal(P.pick,0);assert.equal(DID().use_pick,10);assert.ok(P.known.bpick);
 // Get space back after mining, then earn the axe recipe.
 P.inv.stone=4;updInv();
 for(let n=0;n<8;n++)chop();
 assert.equal(P.axe,1);assert.equal(durOf('axe'),20);assert.ok(P.known.baxe);
 craftAt('shaped');craftAt('shaped');craftAt('baxe');P.tool='baxe';
 workHit(ancient,true,'baxe');assert.equal(durOf('baxe'),78);
 const body={k:'compy',hide:1};skinDone(body);knifeWear(body);
 assert.equal(DID().use_knife,1);assert.equal(P.inv.hide,1);assert.ok(P.known.rack&&P.known.spear);
 const rack=prop('rack');stationTap(rack);assert.equal(rack.hides||0,0);rackAction('tan',{k:'hide',n:1});assert.equal(rack.hides,1);
 rackTick(60);rackCollect('leather');closeCraft();assert.equal(P.inv.leather,1);
 drinkWater();discover();assert.ok(P.known.flask&&P.known.larmor&&!P.known.barmor);
 P.inv.miron=4;P.inv.log=0;P.inv.alog=1;updInv();assert.ok(P.known.furnace);
 const f=prop('furnace');stationTap(f);assert.equal(CFIRE,f);assert.equal(craftMode,'furnace');
 stationPick('alog');stationPick('miron');assert.ok(!f.smeltT);stationPick('miron');
 assert.equal(f.smeltT,30);
 assert.equal(P.inv.miron,2);assert.equal(f.embers,1);
 const puffStart=parts.length;furnaceSmoke(.25);
 assert.equal(parts.length,puffStart+1);assert.equal(parts.at(-1).pf,'smoke');
 assert.ok(parts.at(-1).z*HU>21&&parts.at(-1).vz>0);
 rackTick(30);furnaceSmoke(.25);assert.equal(parts.length,puffStart+1);
 forgeAction('ingot','ingot',1);assert.equal(P.inv.ingot,1);
 stationPick('miron','all');assert.equal(f.smeltT,30);assert.equal(f.embers,0);
 rackTick(30);forgeAction('ingot','ingot',1);closeCraft();
 assert.equal(P.inv.ingot,2);assert.ok(DID().smelt&&!P.known.iaxe);
 for(let j=0;j<10;j++)countWork('use_baxe');discover();assert.ok(P.known.iaxe);
 const b=prop('basket',{bx:'axe*2*50,wood*1'}),bundle=prop('bundle',{t_pick:1,u_pick:50});
 const legacy=JSON.parse(JSON.stringify(svMake()));
 delete legacy.toolVersion;delete legacy.P.toolVersion;legacy.P.dur.axe=50;
 legacy.mp={other:{dur:{knife:40}}};legacy.P.known.raft=1;
 migrateTools(legacy);migrateTools(legacy);
 assert.equal(legacy.mp.other.dur.knife,15);assert.equal(legacy.P.dur.axe,15);
 assert.equal(legacy.props.add.find(p=>p.k==='basket').bx,'axe*2*15,wood*1');
 assert.equal(legacy.props.add.find(p=>p.k==='bundle').u_pick,15);
 assert.ok(legacy.P.known.raft);
 console.log('PASS starter camp, milestones, durability, repair, hides, smelting and save migration');
}
`);
