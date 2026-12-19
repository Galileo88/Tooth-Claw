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

/* A 25px dial. Cache the pixel geometry once; only repaint a changed dial.
   The outside track wipes clockwise from twelve, with hatched pixels for lost capacity. */
const dialGlyph={
 Health:['...........','..###.###..','.#+#######.','##+########','###########','.#########.','..#######..','...#####...','....###....','.....#.....','...........'],
 Stamina:['......##...','.....##....','....###....','...###.....','..########.','.########..','.....###...','....###....','....##.....','...##......','..#........'],
 Food:['...##......','...##......','...##..##..','...######+.','....#####+.','.....#####.','..#######..','.##..###...','.##........','.##........','...........'],
 Water:['.....#.....','....###....','....###....','...#####...','..#######..','..#+#####..','.##+######.','.##++#####.','..#######..','...#####...','...........'],
 Temperature:['....###....','....#+#....','....#+#.##.','....###....','....###.##.','....###....','...#####...','..##+####..','..#######..','...#####...','....###....'],
 Sleep:['....###....','..####.....','.####......','.###....+..','####...+++.', '####....+..','####.......','.####.....#','.#########.','..#######..','....###....']};
const dialPixels=[];
for(let y=-12;y<=12;y++)for(let x=-12;x<=12;x++){
 const r=Math.hypot(x,y);if(r>12.5)continue;
 dialPixels.push([x+12,y+12,r,(Math.atan2(x,-y)/TAU+1)%1*100])}
function paintDial(cv,name,value,color,limit=100,warning=false,flash=false){
 const g=cv.getContext('2d');g.clearRect(0,0,25,25);
 for(const [x,y,r,a] of dialPixels){
  let ink=r>=11.6||r<8.6&&r>=7.6?'#16110e':r<7.6?(y<12?'#40372f':'#302721'):
   a>=limit?((x+y)%4<2?'#211b17':'#735044'):a>=value?'#635749':color;
  g.fillStyle=ink;g.fillRect(x,y,1,1);
  if(r>=8.6&&r<11.6&&a<value&&(r>10.6||r<9.4)){
   g.fillStyle=r>10.6?'#fff7d94f':'#24140e55';g.fillRect(x,y,1,1)}}
 const glyph=dialGlyph[name],heart=name==='Health',sprint=name==='Stamina'&&runOn;
 for(let pass=0;pass<2;pass++)glyph.forEach((row,y)=>{
  for(let x=0;x<row.length;x++)if(row[x]!=='.'){
   const highlight=row[x]==='+';
   g.fillStyle=!pass?'#130f0c':flash?'#fffbe5':
    heart?(highlight?'#ffb6a1':y<6?'#ff5544':'#cd3229'):
    sprint?(y<6?'#ffe169':'#f3a12c'):highlight?'#fffbe5':warning?'#ff7353':y<6?'#fff2c9':'#e5c591';
   g.fillRect(x+7,y+(pass?7:8),1,1)}})}
function drawSurvival(){
 const box=$('survival'),cap=restCap(),temp=Math.round((P.heat-P.chill)*100);
 const hp=Math.max(0,Math.ceil(P.hp)),t=performance.now();
 // A hit flashes once. Continuous exposure should not leave the heart white.
 if(hudC.vitalPlayer!==P){hudC.vitalPlayer=P;hudC.flashEnd=0}
 else if(hp<hudC.lastHP&&cap===hudC.lastCap&&t>hudC.flashEnd+500)hudC.flashEnd=t+115;
 hudC.lastHP=hp;hudC.lastCap=cap;
 const rows=[['Health',hp,P.chill>.5?'#9fd8f2':'#ef4c3c',cap],
  ['Stamina',Math.max(0,Math.ceil(P.sta)),P.ex?'#88945e':'#b5df56',cap]];
 if(WSET.needs)rows.push(['Food',Math.ceil(P.fullness),'#e9ac43'],['Water',Math.ceil(P.hydration),'#58bdee']);
 if(WSET.temp)rows.push(['Temperature',100-Math.abs(temp),temp<0?'#91ddff':temp>0?'#ff9040':'#e8ddc2']);
 if(WSET.needs)rows.push(['Sleep',Math.max(0,Math.ceil(100-50*P.awakeDays)),'#b2a1ea']);
 const mode=(WSET.needs?1:0)+(WSET.temp?2:0);
 if(hudC.survivalMode!==mode){
  hudC.survivalMode=mode;box.hidden=false;requestAnimationFrame(()=>hudFit());box.replaceChildren();
  hudC.dials=rows.map(([name])=>{
   const cv=document.createElement('canvas');cv.width=cv.height=25;cv.setAttribute('role','img');box.appendChild(cv);return cv})}
 rows.forEach(([name,v,color,max=100],i)=>{
  const cv=hudC.dials[i],climate=name==='Temperature';
  const heart=name==='Health',flash=heart&&t<hudC.flashEnd,sprint=name==='Stamina'&&runOn;
  const key=[v,color,max,flash,sprint].join('|');if(cv.dataset.dial===key)return;
  cv.dataset.dial=key;const critical=heart?v<25:v<=10;
  const label=climate?(temp?(temp<0?'Cold ':'Heat ')+Math.abs(temp)+'%':'Comfortable'):
   name+' '+v+'%'+(max<100?', maximum '+max+'%':'')+(sprint?', sprint on':'');
  cv.setAttribute('aria-label',label);cv.title=label;cv.classList.toggle('critical',critical);
  paintDial(cv,name,v,heart||climate?color:critical?'#f16041':v<=25?'#f5953d':color,max,critical,flash)})}

/* ----
