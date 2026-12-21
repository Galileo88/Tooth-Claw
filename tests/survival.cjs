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
 assert.deepEqual(Object.values(icons).map(cv=>cv.title),['Hunger 50%','Thirst 0%','Comfortable','Sleep: Rested']);
 assert.ok(Object.values(icons).every(cv=>cv.width===14&&cv.height===14));
 // Blending changes the entire sprite and never fades warning marks.
 const calls=[],ctx={globalAlpha:1,clearRect(){},drawImage(img){assert.ok(img);calls.push([img,this.globalAlpha])}};
 const preview=()=>({dataset:{},setAttribute(){},getContext:()=>ctx});
 for(const kind of ['food','water']){
  const cv=preview(),art=hudC.needArt[kind];
  for(const [percent,color] of [[100,'green'],[50,'yellow'],[25,'orange'],[10,'red'],[.1,'red'],[0,'grey'],[100,'green']]){
   calls.length=0;drawNeed(cv,kind,kind,percent);
   assert.equal(cv.title,kind+' '+Math.ceil(percent)+'%');
   assert.deepEqual(calls,[[art[color],1]])}
  calls.length=0;drawNeed(cv,kind,kind,75);drawNeed(cv,kind,kind,75);
  assert.deepEqual(calls,[[art.yellow,1],[art.green,.5]])}
 for(const [n,color,warning] of [[-1,'deepBlue','cold'],[-.5,'blue','cold'],[-.49,'green',''],
   [0,'green',''],[.49,'green',''],[.5,'orange','heat'],[1,'red','heat'],[0,'green','']]){
  P.chill=Math.max(0,-n);P.heat=Math.max(0,n);drawVitals();
  const t=icons.temperature;assert.equal(t.dataset.color,color);assert.equal(t.dataset.warning,warning);
  assert.equal(t.width,warning?18:14)}
 const art=hudC.needArt;
 for(const sign of [-1,1]){
  calls.length=0;drawTemperature(preview(),sign*.75);
  assert.deepEqual(calls,sign<0?[[art.stem.blue,1],[art.stem.deepBlue,.5],[art.cold,1]]:
   [[art.stem.orange,1],[art.stem.red,.5],[art.heat,1]])}
 const moonPreview=preview();
 calls.length=0;drawSleep(moonPreview,0);drawSleep(moonPreview,.5);
 assert.deepEqual(calls,[[art.sleep.green,1],[art.sleep.green,1],[art.sleep.yellow,.5]]);
 for(const [days,color,zs] of [[.99,'green',0],[1,'yellow',1],[1.5,'orange',2],[2,'red',3],[3,'purple',3],[0,'green',0]]){
  P.awakeDays=days;drawVitals();const moon=icons.sleep;
  assert.equal(moon.dataset.color,color);assert.equal(moon.dataset.zs,String(zs));
  assert.equal(moon.width,zs?18:14)}
 assert.ok(survivalTip({dataset:{}},hbName('coco')).includes('Water +25%'));
 wsTake({...WDEF(),temp:0});drawVitals();assert.equal(Object.keys(hudC.needIcons).length,3);
 wsTake({...WDEF(),needs:0});drawVitals();assert.equal(Object.keys(hudC.needIcons).length,1);
 assert.equal(hudC.needIcons.temperature.title,'Comfortable');
 wsTake(WDEF());
 P.flask=1;P.flaskW=3;useFlask();assert.equal(P.hydration,40);
 P.inv.broth=1;eatItem('broth');assert.equal(P.fullness,100);assert.equal(P.hydration,80);
 P.warmT=0;P.hp=100;P.hydration=0;survivalTick(1,2,false);assert.ok(P.hp<100);
 P=mkP();WX.kind='clear';fires=[];LEANS.length=0;
 P.hp=20;P.fullness=P.hydration=10;P.inv.berry=1;eatItem('berry');
 assert.deepEqual([P.hp,P.fullness,P.hydration],[20,15,13]);
 for(const k of Object.keys(FOODS)){
  P.inv[k]=1;eatItem(k);assert.equal(P.hp,20,k);
  assert.ok(!foodBenefits(k).join().includes('health'),k)}
 P.inv.heal=1;startEat('heal');for(let i=0;i<30;i++)eatTick(.05);assert.equal(P.hp,70);
 P=mkP();P.hp=40;
 for(const [n,rate] of [[100,1],[75,1],[74,.5],[50,.5],[49,.25],[25,.25],[24,0],[0,0]]){
  P.fullness=n;P.hydration=100;assert.equal(recoveryFraction(),rate);
  P.fullness=100;P.hydration=n;assert.equal(recoveryFraction(),rate)}
 P.hydration=100;hurtP(5,'burn');recoverHealth(10);assert.equal(P.hp,35);
 recoverHealth(20);assert.equal(P.hp,36);
 P.sit=1;recoverHealth(20);assert.equal(P.hp,38);
 fires.push({x:P.x,y:P.y,fuel:10});recoverHealth(20);assert.equal(P.hp,41);
 P.inv.meat=1;eatItem('meat');assert.equal(P.mealHours,2);
 recoverHealth(20);assert.equal(P.hp,45.5);
 P.inv.broth=1;eatItem('broth');assert.equal(P.mealHours,4);
 recoverHealth(20);assert.equal(P.hp,51.5);
 const remaining=P.mealHours;P.inv.cegg=1;eatItem('cegg');
 assert.equal(P.mealRate,2);assert.equal(P.mealHours,remaining);
 hurtP(1,'burn');const mealSave=JSON.parse(JSON.stringify(svMake()));
 P=mkP();svApply(mealSave);
 assert.equal(P.regenDelay,10);assert.equal(P.mealRate,2);assert.ok(Math.abs(P.mealHours-remaining)<.001);
 assert.equal(netGuestSave({sv:netMe()}).P.mealRate,2);
 P.hp=20;P.fullness=60;P.hydration=100;survivalSleep(CYCLE*.25);
 assert.equal(P.hp,60);assert.equal(P.mealRate,1);assert.equal(P.regenDelay,0);
 P.hydration=20;survivalSleep(20);assert.equal(P.hp,60);
 wsTake({...WDEF(),needs:0});P.inv.berry=1;eatItem('berry');assert.equal(P.hp,65);
 P.inv.meat=1;eatItem('meat');assert.equal(P.hp,97);
 wsTake(WDEF());P=mkP();fires=[];
 const advance=(seconds,biome)=>{for(let i=0;i<seconds*20;i++)survivalTick(.05,biome,false)};
 // River cooling, even with rain and darkness, must not look like freezing.
 P.swim=true;advance(35,0);drawFrost();
 assert.ok(P.chill>0);assert.equal(FROST.lv,0);
 P.chill=.12+.22+.35;P.hp=10;drawFrost();assert.equal(FROST.lv,0);
 P=mkP();advance(36,9);drawFrost();assert.ok(FROST.lv>0);
 advance(12,0);drawFrost();assert.equal(FROST.lv,0);
 P=mkP();
 advance(46,9);assert.equal(P.chill,1);assert.ok(P.hp<100&&P.hp>98);
 P.chill=0;P.tool='torch';P.inv.torch=1;survivalTick(5,9,false);assert.equal(P.chill,.1);
 fires.push({k:'torch',x:P.x,y:P.y,fuel:100});
 survivalTick(5,9,false);assert.equal(P.chill,.2);
 P.tool='fist';survivalTick(5,9,false);assert.ok(Math.abs(P.chill-.3)<1e-6);
 fires.push({k:'fire',x:P.x,y:P.y,fuel:100});
 survivalTick(5,9,false);assert.equal(P.chill,0);fires=[];
 P.worn={head:'hcap',back:'fcoat',feet:'hmoc'};wornSync();
 assert.equal(outfitBonus('cold'),90);assert.equal(outfitBonus('heat'),65);
 assert.equal(landSpeedFactor(),1.05);assert.equal(P.helm,0);
 assert.equal(gearK(),'CH3S1');assert.equal(netPState(P).shoes,1);assert.equal(netPState(P).cap,1);
 survivalTick(45,9,false);assert.equal(P.chill,.1);
 P.tool='torch';survivalTick(45,9,false);assert.equal(P.chill,.1);
 P.worn.feet='lmoc';wornSync();assert.equal(landSpeedFactor(),1.15);
 survivalTick(45,9,false);assert.ok(Math.abs(P.chill-.15)<1e-6);
 const winterSave=JSON.parse(JSON.stringify(svMake()));P=mkP();svApply(winterSave);wornSync();
 assert.equal(P.shoes,2);assert.equal(P.cap,1);assert.equal(P.coat,1);
 P.dur.lmoc=.1;wearClothing('feet',1);assert.equal(P.shoes,0);
 P=mkP();
 P.tool='fist';const canopy=canopyAt;canopyAt=()=>0;
 P.worn={head:'hcap',back:'fcoat',feet:'hmoc'};wornSync();
 advance(29,8);assert.equal(P.heat,1);
 P.heat=0;advance(140,1);assert.equal(P.heat,1);
 P.heat=0;P.worn={feet:'hmoc'};wornSync();advance(150,1);assert.ok(P.heat>0&&P.heat<1);
 P=mkP();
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
