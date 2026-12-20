------ optional survival rules ---------- */
// Percentage points add across slots. Only one torch bonus can apply.
const CLOTHING={
 fcoat:{cold:75,heat:40},hcap:{cold:10,heat:10},
 hmoc:{cold:5,heat:15,speed:5},lmoc:{speed:15}
};
const TORCH_PROTECTION=10,WINTER_HEAT=(CLOTHING.fcoat.heat+CLOTHING.hcap.heat+CLOTHING.hmoc.heat)/100;
function outfitBonus(key){
 return (P.coat?CLOTHING.fcoat[key]||0:0)+(P.cap?CLOTHING.hcap[key]||0:0)+
  (P.shoes===1?CLOTHING.hmoc[key]||0:P.shoes===2?CLOTHING.lmoc[key]||0:0)}
function landSpeedFactor(){return 1+outfitBonus('speed')/100}

function survivalDefaults(){return {awakeDays:0,fullness:100,hydration:100,heat:0,survivalDays:0,mealHours:0,mealRate:1,regenDelay:0}}
// Food, water and recovery apply with hunger enabled. Direct food healing is for other worlds.
const FOOD_EFFECTS={
 berry:{food:5,water:3,hp:5},coco:{food:10,water:25,hp:6,sta:20},
 raw:{food:10,hp:4},fish:{food:8,hp:3},egg:{food:8,hp:6,sta:6},
 meat:{food:40,hp:32,rate:1.5},cfish:{food:35,hp:24,sta:4,rate:1.5},cegg:{food:20,hp:20,sta:12,rate:1.5},
 jerky:{food:30,hp:42,sta:10},dfish:{food:25,hp:32,sta:12},cake:{food:55,hp:34,sta:25},flatbread:{food:35,hp:22,sta:15},
 broth:{food:50,water:40,hp:26,sta:30,rate:2},fbroth:{food:45,water:40,hp:24,sta:30,rate:2}};
const mealDuration=rate=>rate===2?4:2;
function eatNeeds(k){
 const f=FOOD_EFFECTS[k];
 if(!WSET.needs)P.hp=Math.min(restCap(),P.hp+f.hp);
 else{
  P.fullness=Math.min(100,P.fullness+f.food);
  P.hydration=Math.min(100,P.hydration+(f.water||0));
  if(f.rate&&f.rate>=P.mealRate){P.mealRate=f.rate;P.mealHours=mealDuration(f.rate)}}
 if(f.sta)P.sta=Math.min(restCap(),P.sta+f.sta)}
function loseHealth(amount){
 P.hp-=amount;
 if(WSET.needs&&amount>0)P.regenDelay=10}
function recoveryFraction(){
 if(!WSET.needs)return 1;
 const n=Math.min(P.fullness,P.hydration);
 return n>=75?1:n>=50?.5:n>=25?.25:0}
function advanceRecovery(dt){
 P.regenDelay=Math.max(0,P.regenDelay-dt);
 P.mealHours=Math.max(0,P.mealHours-dt*24/CYCLE);
 if(!P.mealHours)P.mealRate=1}
function recoverHealth(dt){
 let healingTime=dt;
 if(WSET.needs){
  const delay=P.regenDelay,boost=Math.min(dt,P.mealHours*CYCLE/24);
  // Only the portion of the tick after the damage delay can benefit from a meal.
  healingTime=Math.max(0,dt-delay)+(P.mealRate-1)*Math.max(0,boost-delay);
  advanceRecovery(dt)}
 const cap=restCap();
 if(!P.alive||P.hp>=cap||P.chill>0||P.heat>=1||healingTime<=0)return;
 const rate=recoveryFraction();
 if(!rate)return;
 let rest=1;
 if(WSET.needs){if(P.sit)rest=nearFire(P.x,P.y,2.4,1)?3:2}
 else if(P.sit||nearFire(P.x,P.y,2.4,1))rest=3;
 P.hp=Math.min(cap,P.hp+healingTime*.05*rate*rest)}
function drinkWater(){
 DID().drink=1;
 if(WSET.needs)P.hydration=Math.min(100,P.hydration+40);
 P.sta=Math.min(restCap(),P.sta+35);P.fresh=30;P.ex=false}
function foodBenefits(id){
 if(id==='heal')return ['+50 health'];
 const f=FOOD_EFFECTS[id];if(!f)return [];
 const gains=WSET.needs?['Food +'+f.food+'%']:['+'+f.hp+' health'];
 if(WSET.needs&&f.water)gains.push('Water +'+f.water+'%');
 if(f.sta)gains.push('+'+f.sta+' stamina');
 if(WSET.needs&&f.rate)gains.push(f.rate+'× healing for '+mealDuration(f.rate)+'h');
 return gains}
function survivalTip(el,txt){
 const id=el.dataset.id||Object.keys(FOOD_EFFECTS).find(k=>hbName(k)===txt);
 const gains=WSET.needs&&(id==='flask'||txt===hbName('flask'))?['Water +40%']:foodBenefits(id);
 return gains.length?' · '+gains.join(' · '):''}
const lowNeeds=()=>WSET.needs&&Math.min(P.fullness,P.hydration)<=10;
const emptyNeeds=()=>WSET.needs&&Math.min(P.fullness,P.hydration)<=0;
function restCap(){
 const d=WSET.needs?P.awakeDays||0:0;
 return d>=3-1e-9?50:d>=2-1e-9?75:100}
function restTick(dt){
 if(!WSET.needs)return;
 const old=restCap(),before=P.awakeDays||0;P.awakeDays=Math.min(3,(P.awakeDays||0)+dt/CYCLE);
 const cap=restCap();
 if(before<1.6&&P.awakeDays>=1.6&&cap===100)toast('Sleep tonight to keep full health and stamina');
 if(old!==cap)toast('Sleep needed. Health and stamina limited to '+cap+'%');
 P.hp=Math.min(P.hp,cap);P.sta=Math.min(P.sta,cap)}
function syncSurvival(){
 if(!WSET.needs){P.awakeDays=0;P.mealHours=0;P.mealRate=1;P.regenDelay=0}
 if(!WSET.temp){P.heat=0;if(!WSET.legacyCold)P.chill=0}
 if(!WSET.needs||!WSET.temp)P.survivalDays=0}
function spendNeeds(dt,effort){
 if(!WSET.needs)return;
 const days=dt/CYCLE;
 if(WSET.temp)P.survivalDays+=days;
 P.fullness=Math.max(0,P.fullness-50*days*effort*(1+P.chill*.5));
 P.hydration=Math.max(0,P.hydration-100*days*effort*(1+P.heat*.75))}
function survivalSleep(seconds){
 P.awakeDays=0;
 if(WSET.temp)P.chill=P.heat=0;
 spendNeeds(seconds,.25);
 if(WSET.needs)advanceRecovery(seconds);
 P.hp+=(100-P.hp)*recoveryFraction()}
function survivalTick(dt,biome,running){
 if(!P.alive)return;
 restTick(dt);
 if(P.warmT>0)P.warmT-=dt;
 if(WSET.temp||WSET.legacyCold){
  const source=nearFire(P.x,P.y,3.2),planted=source?.k==='torch';
  // A nearby torch must not mask a campfire later in the fire list.
  const fire=P.warmT>0||(planted?nearFire(P.x,P.y,3.2,true):source);
  const torch=planted||(P.tool==='torch'&&P.inv.torch>0&&!P.swim);
  const snow=biome>=9&&biome<=11;
  const coldRate=Math.max(0,100-outfitBonus('cold')-(torch?TORCH_PROTECTION:0))/100;
  if(!WSET.temp){
   // Worlds created before survival keep their original frozen-island rules.
   if(snow&&!fire){coatWear(dt);P.chill=Math.min(1,P.chill+dt*coldRate/45);if(coldRate>0)hurtP(dt*coldRate*(.35+.9*P.chill),'cold')}
   else P.chill=Math.max(0,P.chill-dt/(fire?4:12))
  }else{
   const shelter=LEANS.some(p=>(p.x-P.x)**2+(p.y-P.y)**2<1.45**2);
   const rain=(WXK[WX.kind]?.rain||0)>0,night=dark()>.5;
   const hot=biome===6||biome===8,insulation=outfitBonus('heat')/100;
   const shade=(hot||insulation>0)&&!snow&&!night&&!shelter&&!P.swim&&canopyAt(P.x,P.y,1.6)>0;
   // Ordinary nights and showers give a mild chill. Only severe exposure
   // can fill the ring. All tree species use the same shade radius.
   const cooling=(night?.12:0)+(rain?.22:0)+(P.swim?.35:0);
   let target=0;
   if(!shelter){
    if(hot&&!night&&!shade&&!P.swim)target=rain?.35:1;
    else if(!hot&&!snow&&insulation&&!night&&!shade&&!rain&&!P.swim){
     // Mild climates only reach dangerous heat in the full winter outfit.
     target=Math.min(1,insulation/WINTER_HEAT)}
    else if(!fire)target=snow?-1:-cooling}
   let exposure=P.heat-P.chill;
   const colder=target<exposure,building=colder?exposure<=0:exposure>=0;
   let rate=1/(fire&&exposure<0||P.swim&&exposure>0?4:12);
   if(building)rate=colder?coldRate/(snow?45:90):1/(biome===8?45:90);
   if(building&&!colder&&insulation){
    rate*=hot?1+insulation:insulation*(running?1.5:1)}
   if(snow&&target<0)coatWear(dt);
   exposure+=Math.sign(target-exposure)*Math.min(Math.abs(target-exposure),dt*rate);
   P.chill=Math.max(0,-exposure);P.heat=Math.max(0,exposure);
   if(P.chill>=1&&coldRate>0)hurtP(dt*coldRate*1.25,'cold');
   else if(P.heat>=1)hurtP(dt,'heat')
  }}
 if(!WSET.needs||!P.alive)return;
 const exerting=running||P.swim||P.climb||P.workT>0;
 if(P.workT>0)P.workT=Math.max(0,P.workT-dt);
 spendNeeds(dt,exerting?1.5:P.mv?1:P.sit?.4:.65);
 if(emptyNeeds())hurtP(dt*((P.fullness<=0?.35:0)+(P.hydration<=0?.55:0)),P.hydration<=0?'thirst':'hunger')}

/* ----
