/* Run with node tests/survival.cjs. */
require('./game-fixture.cjs')(`
{
 state='play';dinos=[];texts=[];parts=[];nests=[];drops=[];carcs=[];dayN=1;time=.25;clk=0;svBase();initExploration();
 for(const k of Object.keys(NAMES))ICO[k]={u:'',w:8,h:8};
 for(const dif of ['peace','easy','normal','hard']){
  wsTake({dif,...WPRE[dif]});
  assert.equal(WSET.needs,+(dif==='normal'||dif==='hard'));
  assert.equal(WSET.temp,WSET.needs)}
 for(const day of ['short','normal','long']){
  wsTake({...WDEF(),day});P=mkP();spendNeeds(CYCLE,1);
  assert.equal(P.fullness,50);assert.equal(P.hydration,0);
  assert.ok(emptyNeeds()&&lowNeeds())}
 const box=$('survival');
 box.children=Array.from({length:3},()=>{
   const arc={style:{},setAttribute(k,v){this[k]=v}};
   return {arc,dataset:{},style:{},setAttribute(){},classList:{toggle(){}},querySelector:()=>arc}});
 drawSurvival();
 const offsets=()=>box.children.map(s=>s.arc['stroke-dashoffset']);
 assert.deepEqual(offsets(),[50,100,0]);
 assert.equal((box.innerHTML.match(/class="wipe"/g)||[]).length,3);
 assert.ok(survivalTip({dataset:{}},hbName('coco')).includes('Water +30%'));
 wsTake({...WDEF(),temp:0});drawSurvival();assert.equal((box.innerHTML.match(/<svg/g)||[]).length,2);
 wsTake({...WDEF(),needs:0});drawSurvival();assert.equal((box.innerHTML.match(/<svg/g)||[]).length,1);
 wsTake(WDEF());
 P.flask=1;P.flaskW=3;useFlask();assert.equal(P.hydration,40);
 P.inv.broth=1;eatItem('broth');assert.equal(P.fullness,100);assert.equal(P.hydration,80);
 P.warmT=0;P.hp=100;P.hydration=0;survivalTick(1,2,false);assert.ok(P.hp<100);
 P=mkP();WX.kind='clear';fires=[];LEANS.length=0;
 const advance=(seconds,biome)=>{for(let i=0;i<seconds*20;i++)survivalTick(.05,biome,false)};
 advance(46,9);assert.equal(P.chill,1);assert.ok(P.hp<100&&P.hp>98);
 P.tool='torch';survivalTick(5,9,false);assert.equal(P.chill,0);
 P.tool='fist';const canopy=canopyAt;canopyAt=()=>0;
 advance(46,8);assert.equal(P.heat,1);
 canopyAt=()=>12;survivalTick(13,8,false);assert.equal(P.heat,0);canopyAt=canopy;
 LEANS.push({x:P.x,y:P.y,tent:1});survivalTick(20,9,false);assert.equal(P.chill,0);LEANS.length=0;
 P=mkP();survivalSleep(CYCLE*.4);assert.equal(P.hydration,90);assert.equal(P.fullness,95);
 P.survivalDays=10;featCheck();assert.ok(featGot('survive_10')&&!featGot('survive_30'));
 const saved=JSON.parse(JSON.stringify(svMake()));
 wsTake({...WDEF(),temp:0});survivalTick(2,9,false);assert.equal(P.chill,0);assert.equal(P.survivalDays,0);
 wsTake({...WDEF(),needs:0});const prev=P.fullness;survivalTick(2,9,false);
 assert.ok(P.chill>0);assert.equal(P.fullness,prev);
 P=mkP();svApply(saved);assert.equal(P.hydration,90);assert.equal(P.fullness,95);assert.equal(P.survivalDays,10);
 assert.equal(netGuestSave({x:P.x,y:P.y}).P.hydration,undefined);
 const guest=mkP();guest.hydration=12;assert.equal(netGuestSave({sv:guest}).P.hydration,12);
 assert.equal(P.hydration,90);
 delete saved.ws.needs;delete saved.ws.temp;delete saved.P.fullness;delete saved.P.hydration;
 P=mkP();svApply(saved);survivalTick(1,9,false);
 assert.equal(P.hydration,100);assert.equal(P.fullness,100);assert.ok(P.chill>0&&P.hp<100);
 drawSurvival();assert.equal(hudC.dials.length,2,'health and stamina remain visible in legacy games');
 console.log('PASS survival presets, food, water, climate, rest, saves and guests');
}
`);
