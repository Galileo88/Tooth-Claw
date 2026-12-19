------ optional survival rules ---------- */
function survivalDefaults(){return {awakeDays:0,fullness:100,hydration:100,heat:0,survivalDays:0}}
const FOOD_NEEDS={
 berry:[10,10],coco:[15,30],raw:[15,0],meat:[40,0],fish:[10,0],cfish:[35,0],
 egg:[10,0],cegg:[20,0],jerky:[30,0],dfish:[25,0],flatbread:[35,0],broth:[50,40],fbroth:[45,40]};
function eatNeeds(k){
 if(!WSET.needs||!FOOD_NEEDS[k])return;
 const [food,water]=FOOD_NEEDS[k];
 P.fullness=Math.min(100,P.fullness+food);P.hydration=Math.min(100,P.hydration+water)}
function drinkWater(){
 if(WSET.needs)P.hydration=Math.min(100,P.hydration+40);
 P.sta=Math.min(restCap(),P.sta+35);P.fresh=30;P.ex=false}
function survivalTip(el,txt){
 if(!WSET.needs)return '';
 const id=el.dataset.id||Object.keys(FOOD_NEEDS).find(k=>hbName(k)===txt);
 const gain=FOOD_NEEDS[id]||(txt===hbName('flask')?[0,40]:null);
 if(!gain)return '';
 return (gain[0]?' · Food +'+gain[0]+'%':'')+(gain[1]?' · Water +'+gain[1]+'%':'')}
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
 if(!WSET.needs)P.awakeDays=0;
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
 spendNeeds(seconds,.25)}
function survivalTick(dt,biome,running){
 if(!P.alive)return;
 restTick(dt);
 if(P.warmT>0)P.warmT-=dt;
 if(WSET.temp||WSET.legacyCold){
  const fire=nearFire(P.x,P.y,3.2)||(P.tool==='torch'&&!P.swim)||P.warmT>0;
  const snow=biome>=9&&biome<=11,coat=P.coat?.25:1;
  if(!WSET.temp){
   // Worlds created before survival keep their original frozen-island rules.
   if(snow&&!fire){coatWear(dt);P.chill=Math.min(1,P.chill+dt*coat/45);hurtP(dt*coat*(.35+.9*P.chill),'cold')}
   else P.chill=Math.max(0,P.chill-dt/(fire?4:12))
  }else{
   const shelter=LEANS.some(p=>(p.x-P.x)**2+(p.y-P.y)**2<1.45**2);
   const rain=(WXK[WX.kind]?.rain||0)>0,night=dark()>.5;
   const hot=biome===6||biome===8,shade=hot&&!night&&canopyAt(P.x,P.y,1.6)>0;
   // Ordinary nights and showers give a mild chill. Only severe exposure
   // can fill the ring. All tree species use the same shade radius.
   const cooling=(night?.12:0)+(rain?.22:0)+(P.swim?.35:0);
   let target=0;
   if(!shelter){
    if(hot&&!night&&!shade&&!P.swim)target=rain?.35:1;
    else if(!fire)target=snow?-1:-cooling}
   let exposure=P.heat-P.chill;
   const colder=target<exposure,building=colder?exposure<=0:exposure>=0;
   let rate=1/(fire&&exposure<0||P.swim&&exposure>0?4:12);
   if(building)rate=colder?coat/(snow?45:90):1/(biome===8?45:90);
   if(snow&&target<0)coatWear(dt);
   exposure+=Math.sign(target-exposure)*Math.min(Math.abs(target-exposure),dt*rate);
   P.chill=Math.max(0,-exposure);P.heat=Math.max(0,exposure);
   if(P.chill>=1)hurtP(dt*coat*1.25,'cold');
   else if(P.heat>=1)hurtP(dt,'heat')
  }}
 if(!WSET.needs||!P.alive)return;
 const exerting=running||P.swim||P.climb||P.workT>0;
 if(P.workT>0)P.workT=Math.max(0,P.workT-dt);
 spendNeeds(dt,exerting?1.5:P.mv?1:P.sit?.4:.65);
 if(emptyNeeds())hurtP(dt*((P.fullness<=0?.35:0)+(P.hydration<=0?.55:0)),P.hydration<=0?'thirst':'hunger')}

/* ----
