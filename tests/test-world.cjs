require('./game-fixture.cjs')(`
for(const[k,f]of[['mountUp',mountUp],['dismount',dismount]]){const g=(...a)=>{f(...a);P.hop=0};if(k==='mountUp')mountUp=g;else dismount=g}/* (the hop between, 42, has its own test) */
{
 const settings=JSON.stringify(NEWWS),writes=[];
 localStorage.setItem=(k,v)=>writes.push(k);
 state='title';fresh=true;ready=true;lateI=LATE.length;
 for(const k of [...HB_ALL,...MATS])ICO[k]={u:'',w:8,h:8};
 dayN=1;clk=60;dinos=[];drops=[];carcs=[];nests=[];parts=[];start(true);
 assert.equal(MENU,'testItems');assert.equal(state,'pause');
 assert.equal(P.testWorld,true);assert.equal(WSET.dmg,'none');
 assert.equal(JSON.stringify(NEWWS),settings);
 assert.ok(REC.every(r=>P.known[r.id]));
 // It starts on the volcano's island, in sight of it, on open ground; and a button there sets it off.
 assert.ok(VOLC);const far=Math.hypot(P.x-VOLC.x,P.y-VOLC.y);assert.ok(far>VOLC.rb&&far<VOLC.rb+22,'near the volcano: '+far);assert.ok(walk(P.x,P.y)&&land(P.x,P.y));assert.deepEqual([P.x,P.y],[START[0],START[1]]);
 assert.ok($('testGrid').innerHTML.includes('data-test-erupt'));assert.ok(eruTest());assert.ok(!eruOn()&&eruNear());for(let i=0;i<60;i++){clk+=.05;eruTick(.05)}assert.ok(eruOn()&&ERU.fl.length>=2,'under way in 2 seconds');assert.ok(eruTest()&&!eruOn(),'and again');
 {const p=P;P=mkP();assert.equal(eruTest(),false,'only in a test world');P=p;eruReset()}
 // A grown parasaurolophus of yours, saddled, beside you at the press of a button; pressed again, it's the same one, back and well.
 assert.ok($('testGrid').innerHTML.includes('data-test-para'));{const d=paraTest();assert.ok(d&&!d.baby&&d.sad&&d.own===NPID&&d.hp===d.sp.hp&&near2(d,P)<8&&walk(d.x,d.y));assert.ok(canRide(d));
  mountUp(d);assert.equal(P.mnt,1,'you can ride it');assert.equal(paraTest(),d,'riding: it stays under you');assert.equal(P.mnt,1);dismount();assert.ok(!P.mnt);d.hp=3;d.x+=30;assert.equal(paraTest(),d);assert.ok(d.hp===d.sp.hp&&near2(d,P)<8);assert.equal(dinos.filter(q=>q.own).length,1);
  /* and a triceratops: it comes along instead */const t=paraTest('trike');assert.ok(t&&t.k==='trike'&&canRide(t)&&t.mode==='follow'&&d.mode!=='follow');mountUp(t);assert.equal(P.mnt,2);assert.equal(paraTest(),t,'riding');dismount();
  dinos=[];const p=P;P=mkP();assert.equal(paraTest(),null,'only in a test world');P=p}
 const ids=Object.values(testGroups()).flat();
 for(const r of REC)assert.ok(ids.includes(KIT['k'+r.id]?'k'+r.id:r.id),r.id);
 assert.ok(!$('testGrid').innerHTML.includes('undefined'));
 for(const k of ids){
  P=mkP();setupTestWorld();updInv();takeTestItem(k);
  assert.ok(hbHas(k),k);
  assert.ok(P.slots.includes(k)||P.bag.includes(k),k)}
 P=mkP();setupTestWorld();updInv();
 takeTestItem('kfurnace');takeTestItem('miron');takeTestItem('log');
 assert.equal(P.inv.kfurnace,1);assert.equal(P.inv.miron,10);
 resume();assert.equal(state,'play');
 autoSave();assert.equal(SAVES.save('1'),false);
 assert.ok(!writes.includes(SV_KEY('0'))&&!writes.includes(SV_KEY('1')));
 pause();menuOpen('testItems');assert.equal(MENU,'testItems');
 P=mkP();updInv();takeTestItem('kfurnace');
 assert.ok(!P.inv.kfurnace&&!P.known.furnace&&!P.testWorld);
 console.log('PASS test world, '+ids.length+' item types, temporary settings and save isolation');
}
`);
