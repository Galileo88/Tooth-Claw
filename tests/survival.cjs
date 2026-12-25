/* Run with node tests/survival.cjs. */
require('./game-fixture.cjs')(`
{
 state='play';dinos=[];texts=[];parts=[];nests=[];drops=[];carcs=[];dayN=1;time=.25;clk=0;svBase();initExploration();
 for(const k of Object.keys(NAMES))ICO[k]={u:'',w:8,h:8};
 for(const dif of ['peace','easy','normal','hard']){
  wsTake({dif,...WPRE[dif]});
  assert.equal(WSET.needs,+(dif==='normal'||dif==='hard'));
  assert.equal(WSET.temp,WSET.needs);assert.equal(WSET.sleep,WSET.needs);assert.equal(wsMatch(WSET),dif)}
 /* Sleep has its own switch; a world from before it had one goes by Hunger/Thirst */
 for(const n of[0,1]){const o={...WDEF(),needs:n};delete o.sleep;wsTake(o);assert.equal(WSET.sleep,n)}
 for(const[n,z]of[[0,1],[1,0]]){wsTake({...WDEF(),needs:n,sleep:z});P=mkP();restTick(3*CYCLE);assert.equal(restCap(),z?50:100);spendNeeds(CYCLE*.5,1);assert.equal(P.fullness<100,!!n)}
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
  for(const [percent,color] of [[100,'green'],[75,'yellow'],[50,'orange'],[25,'red'],[10,'red'],[.1,'red'],[0,'grey'],[100,'green']]){
   calls.length=0;drawNeed(cv,kind,kind,percent);
   assert.equal(cv.title,kind+' '+Math.ceil(percent)+'%');
   assert.deepEqual(calls,[[art[color],1]])}
  calls.length=0;drawNeed(cv,kind,kind,87.5);drawNeed(cv,kind,kind,87.5);
  assert.deepEqual(calls,[[art.yellow,1],[art.green,.52]])}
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
 calls.length=0;drawSleep(moonPreview,0);drawSleep(moonPreview,.25);
 assert.deepEqual(calls,[[art.sleep.green,1],[art.sleep.green,1],[art.sleep.yellow,.5]]);
 for(const [days,color,zs] of [[.49,'green',0],[.5,'yellow',0],[.99,'yellow',0],[1,'orange',1],[1.5,'orange',2],[2,'red',3],[3,'purple',3],[0,'green',0]]){
  P.awakeDays=days;drawVitals();const moon=icons.sleep;
  assert.equal(moon.dataset.color,color);assert.equal(moon.dataset.zs,String(zs));
  assert.equal(moon.width,zs?18:14)}
 assert.ok(survivalTip({dataset:{}},hbName('coco')).includes('Water +25%'));
 wsTake({...WDEF(),temp:0});drawVitals();assert.equal(Object.keys(hudC.needIcons).length,3);
 wsTake({...WDEF(),needs:0,sleep:0});drawVitals();assert.equal(Object.keys(hudC.needIcons).length,1);
 assert.equal(hudC.needIcons.temperature.title,'Comfortable');
 wsTake(WDEF());
 P.flask=1;P.flaskW=3;useFlask();assert.equal(P.hydration,40);
 P.inv.broth=1;eatItem('broth');assert.equal(P.fullness,100);assert.equal(P.hydration,80);
 P.warmT=0;P.hp=100;P.hydration=0;survivalTick(1,2,false);assert.ok(P.hp<100);
 P=mkP();WX.kind='clear';fires=[];LEANS.length=0;
 // Food gives its health over a few seconds, at any level of hunger or thirst.
 const heal=s=>{for(let i=0;i<Math.round(s*20);i++)recoverHealth(.05)},near=(a,b)=>assert.ok(Math.abs(a-b)<.01,a+' is not '+b);
 for(const needs of [1,0]){
  wsTake({...WDEF(),needs});P=mkP();P.hp=20;P.fullness=P.hydration=10;P.regenDelay=1e9;P.inv.berry=1;texts=[];eatItem('berry');
  assert.deepEqual([P.hp,P.fullness,P.hydration],needs?[20,15,13]:[20,10,10]);
  assert.ok(texts.some(t=>t.txt==='+5 health'));heal(3);near(P.hp,25);
  P.inv.meat=2;eatItem('meat');heal(1);near(P.hp,29);heal(7);near(P.hp,57);
  // A second meal adds on, and being hurt doesn't stop either of them.
  P.hp=20;P.inv.meat=2;eatItem('meat');eatItem('meat');heal(8);near(P.hp,52);hurtP(10,'burn');heal(8);near(P.hp,74);
  // Never more than you're missing, so nothing is saved up at full health.
  P.hp=95;P.inv.meat=1;texts=[];eatItem('meat');assert.ok(texts.some(t=>t.txt==='+5 health'));heal(8);near(P.hp,100);near(P.mealHeal,0);
  P.inv.meat=1;texts=[];eatItem('meat');assert.ok(!texts.some(t=>t.txt.includes('health')));near(P.mealHeal,0);
  for(const k of Object.keys(FOODS)){
   P.hp=20;P.mealHeal=0;P.regenDelay=1e9;P.inv[k]=1;eatItem(k);heal(12);near(P.hp,20+FOOD_EFFECTS[k].hp);
   assert.ok(foodBenefits(k)[0]==='+'+FOOD_EFFECTS[k].hp+' health',k);
   assert.equal(foodBenefits(k).join().includes('Food'),!!needs,k)}
  P.hp=20;P.inv.heal=1;startEat('heal');for(let i=0;i<30;i++)eatTick(.05);assert.equal(P.hp,70)}
 // Slow healing: all or nothing at 25% food and water, twice as fast sitting or by a fire.
 wsTake(WDEF());P=mkP();P.hp=40;
 for(const [n,ok] of [[100,true],[25,true],[24,false],[0,false]]){
  P.fullness=n;P.hydration=100;assert.equal(wellFed(),ok);
  P.fullness=100;P.hydration=n;assert.equal(wellFed(),ok)}
 P.hydration=20;heal(60);assert.equal(P.hp,40);
 P.hydration=100;hurtP(5,'burn');heal(10);near(P.hp,35);heal(20);near(P.hp,39);
 P.sit=1;heal(20);near(P.hp,47);P.sit=null;
 fires.push({x:P.x,y:P.y,fuel:10});heal(20);near(P.hp,55);fires=[];
 P.hp=40;heal(299);assert.ok(P.hp<100);heal(2);assert.equal(P.hp,100);
 P.awakeDays=2.5;P.hp=40;P.inv.jerky=2;eatItem('jerky');eatItem('jerky');heal(20);assert.equal(P.hp,75);P.awakeDays=0;
 // Half-eaten meals survive a save, and old saves without them load.
 P.hp=20;P.inv.broth=1;eatItem('broth');heal(1);hurtP(1,'burn');const mealSave=JSON.parse(JSON.stringify(svMake()));
 P=mkP();svApply(mealSave);near(P.mealHeal,22);near(P.regenDelay,10);near(netGuestSave({sv:netMe()}).P.mealHeal,22);
 delete mealSave.P.mealHeal;mealSave.P.mealRate=2;mealSave.P.mealHours=4;P=mkP();svApply(mealSave);assert.equal(P.mealHeal,0);
 // Sleep restores you fully unless you're hungry or thirsty.
 P.hp=20;P.fullness=60;P.hydration=100;survivalSleep(CYCLE*.25);assert.equal(P.hp,100);
 P.hp=20;P.hydration=20;P.mealHeal=5;survivalSleep(20);assert.equal(P.hp,25);assert.equal(P.mealHeal,0);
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
