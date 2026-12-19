------ optional survival rules ---------- */
function survivalDefaults(){return {fullness:100,hydration:100,heat:0,survivalDays:0}}
const FOOD_NEEDS={
 berry:[10,10],coco:[15,30],raw:[15,0],meat:[40,0],fish:[10,0],cfish:[35,0],
 egg:[10,0],cegg:[20,0],jerky:[30,0],dfish:[25,0],flatbread:[35,0],broth:[50,40],fbroth:[45,40]};
function eatNeeds(k){
 if(!WSET.needs||!FOOD_NEEDS[k])return;
 const [food,water]=FOOD_NEEDS[k];
 P.fullness=Math.min(100,P.fullness+food);P.hydration=Math.min(100,P.hydration+water)}
function drinkWater(){
 if(WSET.needs)P.hydration=Math.min(100,P.hydration+40);
 P.sta=Math.min(100,P.sta+35);P.fresh=30;P.ex=false}
function survivalTip(el,txt){
 if(!WSET.needs)return '';
 const id=el.dataset.id||Object.keys(FOOD_NEEDS).find(k=>hbName(k)===txt);
 const gain=FOOD_NEEDS[id]||(txt===hbName('flask')?[0,40]:null);
 if(!gain)return '';
 return (gain[0]?' · Food +'+gain[0]+'%':'')+(gain[1]?' · Water +'+gain[1]+'%':'')}
const lowNeeds=()=>WSET.needs&&Math.min(P.fullness,P.hydration)<=10;
const emptyNeeds=()=>WSET.needs&&Math.min(P.fullness,P.hydration)<=0;
function syncSurvival(){
 if(!WSET.temp){P.heat=0;if(!WSET.legacyCold)P.chill=0}
 if(!WSET.needs||!WSET.temp)P.survivalDays=0}
function spendNeeds(dt,effort){
 if(!WSET.needs)return;
 const days=dt/CYCLE;
 if(WSET.temp)P.survivalDays+=days;
 P.fullness=Math.max(0,P.fullness-50*days*effort*(1+P.chill*.5));
 P.hydration=Math.max(0,P.hydration-100*days*effort*(1+P.heat*.75))}
function survivalSleep(seconds){
 if(WSET.temp)P.chill=P.heat=0;
 spendNeeds(seconds,.25)}
function survivalTick(dt,biome,running){
 if(!P.alive)return;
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

/* White chalk symbols stay fixed while the outer ring wipes from noon. */
const survivalSymbols={
 Food:'M28 13Q32 12 35 13L35 22C44 16 52 23 50 34C49 44 40 49 31 43C26 40 24 43 24 51L17 51Q17 30 29 35Q36 32 31 28Q26 26 28 13Z',
 Water:'M32 12C29 19 19 30 21 40Q23 51 32 51Q44 50 43 37C42 29 36 19 32 12Z',
 Temperature:'M27 37V18A5 5 0 0 1 37 18V37A9 9 0 1 1 27 37Z'};
function survivalRing(name){
 return '<svg viewBox="0 0 64 64" role="img">'+
  '<circle cx="32" cy="32" r="31" fill="#211e1b" fill-opacity=".89"/>'+
  '<g fill="none" stroke-width="6"><circle cx="32" cy="32" r="27" stroke="#514d46"/>'+
  '<circle class="wipe" cx="32" cy="32" r="27" transform="rotate(-90 32 32)" pathLength="100" stroke-dasharray="100 100" stroke="currentColor"/></g>'+
  '<path class="symbol" d="'+survivalSymbols[name]+'" fill="#fffaf0" stroke="#100e0c" stroke-width="1.2"/></svg>'}
function drawSurvival(){
 const food=WSET.needs?Math.ceil(P.fullness):-1,water=WSET.needs?Math.ceil(P.hydration):-1;
 const temp=WSET.temp?Math.trunc((P.heat-P.chill)*100):null;
 const key=food+'|'+water+'|'+temp;
 if(hudC.survival===key)return;
 hudC.survival=key;
 const box=$('survival'),mode=(WSET.needs?1:0)+(WSET.temp?2:0);
 if(hudC.survivalMode!==mode){
  hudC.survivalMode=mode;box.hidden=!mode;
  box.innerHTML=(WSET.needs?survivalRing('Food')+survivalRing('Water'):'')+(WSET.temp?survivalRing('Temperature'):'')}
 let i=0;
 function meter(label,value,color,critical){
  const svg=box.children[i++];
  svg.setAttribute('aria-label',label);svg.style.color=color;
  svg.classList.toggle('critical',critical);
  const arc=svg.querySelector('.wipe');
  // Changing between neutral and exposure must not animate through a false extreme.
  const neutral=label==='Comfortable';
  arc.style.transitionProperty=neutral||svg.dataset.neutral==='1'?'none':'';
  svg.dataset.neutral=neutral?'1':'0';
  arc.setAttribute('stroke-dashoffset',100-value)}
 function need(name,value,color){
  meter(name+' '+value+'%',value,value<=10?'#ff6147':value<=30?'#ffac52':color,value<=10)}
 if(WSET.needs){need('Food',food,'#efbc52');need('Water',water,'#65cafa')}
 if(WSET.temp){
  const n=Math.abs(temp),kind=temp<0?'Cold':'Heat';
  meter(n?kind+' '+n+'%':'Comfortable',n||100,temp<0?'#91ddff':temp>0?'#ff8d44':'#e9e2ce',n>=90)}}

/* ----
