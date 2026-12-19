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
 drawVitals();
 const icons=hudC.needIcons;
 assert.deepEqual(Object.values(icons).map(cv=>cv.title),['Hunger 50%','Thirst 0%','Comfortable','Sleep 100%']);
 assert.ok(Object.values(icons).every(cv=>cv.width===14&&cv.height===14));
 // The remaining color occupies the bottom rows, with one outline pixel on either side.
 const calls=[],flags=[];
 const cv={dataset:{},setAttribute(){},classList:{toggle:(k,v)=>flags.push(v)},
  getContext:()=>({clearRect(){},drawImage:(...a)=>calls.push(a)})};
 for(const [percent,y,h] of [[100,1,12],[50,7,6],[10,12,1],[0,13,0]]){
  calls.length=0;drawNeed(cv,'Hunger','food',percent);
  assert.equal(flags.at(-1),percent<=10);assert.equal(calls[0][0],hudC.needArt.food.empty);
  if(h){assert.equal(calls[1][0],percent<=10?hudC.needArt.food.alert:hudC.needArt.food.full);
   assert.deepEqual(calls[1].slice(1),[0,y,14,h,0,y,14,h])}
  else assert.equal(calls.length,1)}
 P.chill=.5;drawVitals();assert.equal(icons.temperature.title,'Cold 50%');
 P.chill=0;P.heat=.5;drawVitals();assert.equal(icons.temperature.title,'Heat 50%');
 P.heat=.95;drawVitals();assert.equal(icons.temperature.dataset.percent,'5');P.heat=0;
 assert.ok(survivalTip({dataset:{}},hbName('coco')).includes('Water +30%'));
 wsTake({...WDEF(),temp:0});drawVitals();assert.equal(Object.keys(hudC.needIcons).length,3);
 wsTake({...WDEF(),needs:0});drawVitals();assert.equal(Object.keys(hudC.needIcons).length,1);
 assert.equal(hudC.needIcons.temperature.title,'Comfortable');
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
 drawVitals();assert.equal(Object.keys(hudC.needIcons).length,0);assert.ok($('survival').hidden);
 assert.ok($('cvHp').title.startsWith('Health '));assert.ok($('cvSta').title.startsWith('Stamina '));
 console.log('PASS survival presets, food, water, climate, rest, saves and guests');
}
`);
