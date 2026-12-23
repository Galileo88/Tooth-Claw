------ manual crafting and shared stack controls ------ */
const isRackMode=()=>state==='craft'&&(craftMode==='rack'||craftMode==='dry');
const stackAmount=(n,mode)=>mode==='all'?n:Math.min(n,1);
// Split and merge stackable items. Leave equipment and whole-slot swaps
// to the existing transfer code, which also carries durability and wear.
function splitMove(src,w,i,mode){
 const fromBox=src.w==='box',toBox=w==='box';
 if((fromBox||toBox)&&(!BOX||!netBoxReady(BOX)))return true;
 const a=ivGet(src.w,src.v),b=ivGet(w,i),id=fromBox?a?.id:a;
 if(!id||solo(id))return false;
 const count=fromBox?a.n:slotN(src.w,src.v),wanted=stackAmount(count,mode||src.mode||'all');
 if(b&&(toBox?b.id:b)!==id){
  if(wanted===count)return false;
  toast('Choose an empty slot or matching stack');return true}
 const have=b?(toBox?b.n:slotN(w,i)):0,n=Math.min(wanted,STACK-have);
 if(!n)return true;
 const j=(area,v)=>area==='hb'?v:P.slots.length+v;
 const dest=toBox?(b||{id,n:0}):P;
 if(fromBox!==toBox)movePacked(id,fromBox?a:P,dest,n);
 if(fromBox&&toBox)movePacked(id,a,dest,n);
 if(fromBox){a.n-=n;if(!a.n)getBox(BOX)[src.v]=null}
 else{
  SC.n[j(src.w,src.v)]=count-n;
  if(count===n){ivSet(src.w,src.v,null);SC.pos[j(src.w,src.v)]=null}}
 if(toBox){dest.n+=n;getBox(BOX)[i]=dest}
 else{ivSet(w,i,id);SC.pos[j(w,i)]=id;SC.n[j(w,i)]=have+n}
 if(fromBox!==toBox)P.inv[id]=(P.inv[id]||0)+(fromBox?n:-n);
 if(fromBox||toBox){saveBox(BOX);netBoxSave(BOX)}
 nSnd('move_items_inventory',.45);return true}
function trayRefresh(){
 if(state==='bag')renderBag();else updInv()}
const ingredients=Array(4).fill(null);
let autoBatch=false;
function resetTray(){ingredients.fill(null);ivPick=null;autoBatch=false}
// Bag and bench trays reserve inventory. Campfire slots mirror the actual station.
const canClearTray=()=>ingredients.some(Boolean)||!!(state==='craft'&&craftMode==='fire'&&(cSel||ivPick));
function clearTray(){
 if(!canClearTray())return;
 if(state==='craft'&&craftMode==='fire'){if(CFIRE.food?.length){returnFood();return}cSel=null}
 resetTray();uiSnd('click');trayRefresh()}
function clearTrayButton(){
 return '<button class="sq clearTray" data-clear-tray="1" aria-label="Clear unused ingredients" '+(canClearTray()?'':'disabled')+'>Clear</button>'}
function trayRecipe(){
 const id=state==='bag'?hcSel:cSel;
 return REC.find(r=>r.id===id&&recShown(r))}
// Preview one recipe. Holding the action uses the available inventory.
function prefillRecipe(r=trayRecipe()){
 resetTray();
 if(!r||!has(r.c))return;
 autoBatch=true;
 const cost=materialCost(r.c);
 Object.entries(r.c).forEach(([k,n],i)=>{
  const e=ingredients[i]={k:k==='alog'?'log':k,n};
  if((k==='log'||k==='alog')&&cost.alog)e.anc=cost.alog})}
// Recipe size limits batch counts independently of the visible workbench grid.
function traySize(r){
 return r&&Object.keys(r.c).length>2?4:2}
// Show reserved quantities without putting temporary station state in a save.
function freeStack(w,i,id){
 const n=slotN(w,i);
 if(state==='craft'&&craftMode==='fire')return n;
 if((state!=='craft'&&state!=='bag')||!ingredients.some(Boolean))return n;
 let held=trayCounts()[id]||0;if(!held)return n;
 const j=w==='hb'?i:i+P.slots.length;
 const first=ingredients.find(e=>e&&(e.k===id||id==='alog'&&e.anc))?.source;
 if(first!==j){
  if(SC.pos[first]===id)held-=scAt(first);
  for(let a=0;a<j;a++)if(a!==first&&SC.pos[a]===id)held-=scAt(a)}
 return Math.max(0,n-Math.max(0,held))}
// Items waiting in the tray remember their slot, so follow a stack that moves.
const packIndex=s=>s.w==='hb'?s.v:P.slots.length+s.v;
function moveTraySource(from,to){
 const a=packIndex(from),b=packIndex(to);
 for(const e of ingredients)if(e?.source===a)e.source=b}
function trayCounts(){
 const c={};for(const e of ingredients)if(e){
  c[e.k]=(c[e.k]||0)+e.n;
  if(e.anc){c.log-=e.anc;c.alog=(c.alog||0)+e.anc}}
 return c}
const trayTotal=(c,k)=>k==='log'?(c.log||0)+(c.alog||0):c[k]||0;
function trayLimit(r){
 const c=trayCounts();
 return Math.min(...Object.entries(r.c).map(([k,n])=>Math.floor(trayTotal(c,k)/n)))}
function fitsBatch(r,n,cost){
 if(stOf(r)==='fire')return true;
 const out=KIT['k'+r.id]?'k'+r.id:r.id,space=room(out),needed=solo(out)?1:n*(r.out||1);
 if(space>=needed)return true;
 // Using a whole stack can free a slot even when smaller batches do not fit.
 let free=0;
 for(const [k,v] of Object.entries(cost)){
  const remaining=(P.inv[k]||0)-v;
  free+=Math.max(0,occOf(k)-(remaining>0?Math.ceil(remaining/STACK):0))}
 return space+free*STACK>=needed}
function recipeMax(r){
 const staged=r?trayLimit(r):0;
 if(!staged)return 0;
 const limit=Math.min(autoBatch?Infinity:staged,r.id==='map'?1:traySize(r)*STACK,...Object.entries(r.c).map(([k,n])=>Math.floor(invN(k)/n)));
 for(let n=limit;n>0;n--){
  if(canMakeBatch(r,n,staged))return n}
 return 0}
function canMakeBatch(r,n=1,staged=trayLimit(r)){
 if(staged<(autoBatch?1:n))return false;
 const cost=trayCost(r,n);
 return Object.entries(cost).every(([k,v])=>v<=(k==='water'?invN(k):P.inv[k]||0))&&fitsBatch(r,n,cost)}
function trayCost(r,n){
 const c=Object.fromEntries(Object.entries(r.c).map(([k,v])=>[k,n*v]));
 if(autoBatch)return materialCost(c);
 if(c.log){const a=Math.max(0,c.log-(trayCounts().log||0));if(a){c.log-=a;c.alog=a}}
 return c}
function useTray(cost){
 for(const [k,n] of Object.entries(cost)){
  let left=n;
  for(let i=0;i<ingredients.length&&left;i++){
   const e=ingredients[i];if(!e)continue;
   const take=Math.min(left,k==='alog'&&e.k==='log'?e.anc||0:k===e.k?e.n-(e.anc||0):0);
   if(!take)continue;
   e.n-=take;if(k==='alog'&&e.k==='log')e.anc-=take;left-=take;
   if(!e.n)ingredients[i]=null}}
 ivPick=null}
const handTray=()=>state==='bag';
function benchSlot(k){
 if(!k||k==='hand')return -1;
 const r=trayRecipe();
 return r?Object.keys(r.c).findIndex(id=>id===k||id==='log'&&k==='alog'):-1}
function removeBenchInput(i,mode){
 const e=ingredients[i];if(!e)return;
 if(mode==='all'||e.n===1)ingredients[i]=null;
 else{e.n--;if(e.anc)e.anc--}
 autoBatch=false;ivPick=null;uiSnd('click');trayRefresh()}
function putTray(k,i,source={},amount){
 const fire=state==='craft'&&craftMode==='fire',r=trayRecipe();
 if(!Number.isInteger(i)||i<0||i>=(fire||handTray()?2:ingredients.length))return;
 if(k==='flask')k='water';
 const key=k==='alog'?'log':k;
 if(fire){
  if(!cookItems.has(k)){toast('Choose food or logs');return}
  const have=fireFood(CFIRE)[k]||0;
  const stack=k==='water'||!source.w?invN(k):slotN(source.w,source.v);
  const n=Math.min(amount??stackAmount(stack,source.mode),stack,STACK-have);
  if(!(n>0)){toast('No more room or materials');return}
  if(!have&&Object.keys(fireFood(CFIRE)).length>=2){toast('Clear ingredients first');return}
  if(foodAction({k,n,plan:r?.c[k]?r.id:null}))return n;
  return}
 if(!r||!(r.c[key]||r.c[k])){toast('Choose a material shown in the recipe');return}
 // A material always goes back into its existing stack, in any position.
 const found=ingredients.findIndex(e=>e?.k===key);
 if(found>=0)i=found;
 else if(ingredients[i]){
  const empty=ingredients.slice(0,handTray()?2:ingredients.length).indexOf(null);
  if(empty<0){toast('Use Clear to change ingredients');return}
  i=empty}
 const old=ingredients[i],same=!!old;
 const available=(k==='water'?invN(k):P.inv[k]||0)-(trayCounts()[k]||0);
 const stack=k==='water'||!source.w?available:Math.min(available,freeStack(source.w,source.v,k));
 const n=Math.min(amount??stackAmount(stack,source.mode),stack,STACK-(same?old.n:0));
 if(!(n>0)){toast('No more room or materials');return}
 const e=same?old:{k:key,n:0};e.n+=n;if(k==='alog')e.anc=(e.anc||0)+n;
 if(source.w&&!same)e.source=packIndex(source);
 ingredients[i]=e;
 finishPlacement(k,source,i);
 return n}
function finishPlacement(k,source,target){
 autoBatch=false;
 const left=k==='water'?invN(k)-(trayCounts().water||0):source.w?freeStack(source.w,source.v,k):0;
 ivPick=left>0&&handTray()?{...source,food:k,carry:true,target,mode:undefined}:null;
 uiSnd('click');trayRefresh()}
function removeFireInput(i,mode){
 if(i===2){fireFuelSlot(mode);return}
 const e=ingredients[i];
 if(e)returnFood(e.k,mode)}
function distributeTray(source,indices,mode){
 if(!source||!isPack(source.w)||!indices.length)return;
 if(state==='craft'&&craftMode==='fire'){craftSlot({dataset:{iv:source.w,i:source.v}},false,mode);return}
 if(state==='craft'&&craftMode==='bench'){putTray(ivGet(source.w,source.v),indices.at(-1),{...source,mode});return}
 ivPick=source;
 if(isRackMode()||state==='craft'&&craftMode==='furnace'){ivPick=null;stationPick(ivGet(source.w,source.v),mode);return}
 tapIngredient(indices.at(-1),mode)}
function tapIngredient(i,mode){
 if(state==='craft'&&craftMode==='bench'){removeBenchInput(i,mode);return}
 if(state==='craft'&&craftMode==='fire'){removeFireInput(i,mode);return}
 // Repeated taps add to the same input. Moving to another input only changes focus.
 if(ivPick?.target!=null&&ivPick.target!==i){
  ivPick={w:'ingredient',v:i};uiSnd('click');trayRefresh();return}
 if(isRackMode()){
  if(craftMode==='rack'&&tanCount(CFIRE))retrieveRack('hide',mode);
  return}
 if(state==='craft'&&craftMode==='furnace'){unloadForge(i,mode);return}
 if(ivPick&&isPack(ivPick.w)){
  const k=ivGet(ivPick.w,ivPick.v);
  putTray(k,i,{...ivPick,mode:mode||ivPick.mode});return}
 ivPick=ivPick?.w==='ingredient'&&ivPick.v===i?null:{w:'ingredient',v:i};
 uiSnd('click');trayRefresh()}
function traySlots(r,n){
 const keys=Object.keys(r?.c||{}),ghosts=keys.filter(k=>!ingredients.some(e=>e?.k===k||k==='alog'&&e?.anc));
 return ingredients.slice(0,n).map((e,i)=>{
  const k=e?.k||ghosts.shift(),icon=k==='water'?'flask':e&&e.anc===e.n?'alog':k;
  const selected=ivPick?.w==='ingredient'&&ivPick.v===i;
  const need=(r?.c[k]??(e?.anc?r?.c.alog:0));
  const wrong=e&&r&&!need||need&&(craftMode==='fire'&&state==='craft'?(e?.n||0):invN(e?.anc&&r?.c.alog?'alog':k))<need;
  const count=(e?.n||0)+(need?'/'+need:'');
  const label=state==='craft'?(e?'Return '+NAMES[icon]+' ('+e.n+')':k?'Needs '+NAMES[icon]:'Empty ingredient slot'):'Place '+(k?NAMES[icon]||TNAME[icon]:'ingredient')+' in slot '+(i+1)+(need?', '+(e?.n||0)+' of '+need:'');
  return '<button class="hs traySlot'+(wrong?' wrong':'')+(e?'':k?' ghost':' e')+(selected?' pk':'')+'" data-ingredient="'+i+'" '+(state==='craft'&&!e?'disabled ':'')+'title="'+label+'" aria-label="'+label+'">'+(k?hsIcon(icon)+'<span class="n">'+count+'</span>':'+')+'</button>'}).join('')}
function actionButtons(verb,enabled,max){
 const label=max>1?verb+' one, hold for '+max:verb;
 return clearTrayButton()+'<button class="sq commit" data-result="1" aria-label="'+label+'" '+(enabled?'':'disabled')+'>'+verb+'</button>'}
const previewArrow='<span class="arw stoneArrow" aria-hidden="true"><i></i></span>';
function previewIcon(k,n=1){
 return '<span class="hs preview" aria-label="Preview">'+(k?hsIcon(k):'')+(n>1?'<span class="n">'+n+'</span>':'')+'</span>'}
// Utility previews share the combat stat columns. Station instructions stay in the Journal.
const benchUse={
 furnace:['output','Produces','Iron ingots'],fire:['flame','Function','Cooking'],
 bench:['durability','Crafting','Advanced'],basket:['bag','Function','Storage'],
 lean:['moon','Function','Sleep / Save'],tent:['moon','Function','Sleep / Save'],
 rack:['output','Produces','Leather'],dry:['output','Produces','Dried food'],
 rain:['water','Collects','Fresh water'],fwp:['flame','Function','Auto-refuel'],
 cairn:['pin','Function','Map marker'],nbox:['output','Hatches','Tame compy'],
 trap:['pin','Set in','Shallow water'],raft:['water','Travel','By sea'],
 gcanoe:['pin','Launch','Beach'],shaped:['durability','Used for','Bone gear'],
 cord:['durability','Used for','Bindings']
};
// Bake the small stat glyphs once, using the same pixel shading as the HUD.
let benchIcons;
function makeBenchIcons(){
 const icon=(rows,...colors)=>maskIcon(rows,...colors).toDataURL();
 return {
  output:icon(['.....#...','.....##..','.....###.','#########','#########','.....###.','.....##..','.....#...'],'#dfb163','#ffedbb','#985d36'),
  bag:icon(['..#####..','..#...#..','.#######.','#########','###...###','#########','#########','.#######.'],'#b57b43','#f6d38f','#784327'),
  water:icon(['....#....','...###...','...###...','..#####..','.#######.','.#######.','.#######.','..#####..','...###...'],'#48bfea','#bcf4ff','#2866a8'),
  flame:icon(['.....#...','....##...','...####..','.#.####..','.#######.','.#######.','.#######.','..#####..','...###...'],'#fe8c32','#ffdf69','#c04423'),
  moon:icon(['...###...','..###....','.###.....','.###.....','.###.....','.####...#','..#######','...#####.'],'#c5b3f2','#fff0ff','#7664bd'),
  pin:icon(['..#####..','.#######.','.##...##.','.##...##.','.#######.','..#####..','...###...','....#....','....#....'],'#ef8760','#ffcf9f','#a23e28'),
  growth:icon(['.......##','.....####','##..#####','###.####.','####.##..','.####....','....#....','....#....','....#....'],'#8bbc48','#daf680','#54802c'),
  stamina:icon(['....####.','...####..','..####...','.#######.','...####..','...###...','..###....','..##.....','..#......'],'#b9dc54','#eeffa1','#769732'),
  speed:icon(['..###....','.####....','.####..##','..##..###','......###','..##..##.','..##.....','......##.','......##.'],'#c3d879','#efffbd','#6f8d43'),
  damage:icon(['.......##','......###','.....###.','....###..','.#.###...','.####....','..##.....','.##.#....','##.......'],'#e66a52','#ffb199','#922f23'),
  durability:icon(['..####...','..#####..','...#####.','....#####','...##.###','..##...#.','.##......','##.......','#........'],'#c99042','#ffe2a4','#88501f'),
  hp:icon(['.###.###.','#########','#########','#########','.#######.','..#####..','...###...','....#....'],'#e8473b','#ff9a8a','#a02a22'),
  protection:icon(['...###...','.#######.','.#######.','.#######.','.#######.','..#####..','..#####..','...###...','....#....'],'#74a9df','#c1e2ff','#3d608d'),
  cold:icon(['....#....','.#..#..#.','..#.#.#..','...###...','#########','...###...','..#.#.#..','.#..#..#.','....#....'],'#74dfff','#d2f6ff','#41a5d2')
 }}
function benchDetails(r,repair){
 const id=r.id,rows=[],icons=benchIcons??=makeBenchIcons();
 const stat=(key,label,value)=>rows.push('<span class="benchStat"><img alt="" src="'+icons[key]+'">'+label+' <b>'+value+'</b></span>');
 const reduction=k=>Math.round(100*(1-k))+'%';
 if(benchUse[id]){
  stat(...benchUse[id]);
  if(id==='fire')stat('flame','Provides','Warmth')}
 else if(id==='seat')stat('stamina','Stamina regen','&times;'+SEAT_REGEN);
 else if(id==='pouch')stat('bag','Inventory slots','+'+POUCH_SLOTS);
 else if(id==='flask')stat('water','Drinks',DRINKS_PER_FLASK);
 else if(id==='bmeal')stat('growth','Crop growth','&times;'+BONE_MEAL_RATE);
 else if(id==='torch'){
  stat('flame','Held',stationTime(TORCH_T));
  stat('flame','Planted',stationTime(TORCH_FUEL))}
 else if(id==='ttorch'){
  stat('flame','Held',stationTime(torchT(id)));
  stat('flame','Planted',stationTime(TORCH_FUEL*TAR_LAST))}
 else if(id==='farrow'){
  stat('damage','Damage',ARROW_DMG);
  stat('flame','Burning','+'+BURN_T*BURN_DMG)}
 else if(WHP[id]){
  stat('hp','HP',WHP[id]);
  if(id==='spike')stat('damage','Damage',SPIKE_DMG)}
 else if(BOW_POWER[id])stat('damage','Damage','&times;'+BOW_POWER[id]);
 else if(id==='arrow'||id==='barrow'||id==='iarrow')stat('damage','Damage',id==='iarrow'?ARROW_DMG_I:id==='barrow'?ARROW_DMG_B:ARROW_DMG);
 else if(CLOTHING[id]){
  const {cold,heat,speed}=CLOTHING[id];
  if(cold)stat('cold','Cold protection','+'+cold+'%');
  if(heat)stat('flame','Heat buildup','+'+heat+'%');
  if(speed)stat('speed','Move speed','+'+speed+'%')}
 else if(WEAR[id]==='body'||WEAR[id]==='head'){
  const k={larmor:ARMK[1],barmor:ARMK[2],iarmor:ARMK[3],skull:HELMK[1],ihelm:HELMK[2]}[id];
  stat('protection','Protection',reduction(k))}
 else if(TW[id]&&!['hoe','shovel','sickle','mallet'].includes(id))stat('damage','Damage',TW[id][0]);
 // The repair button already shows current and maximum durability.
 if(DUR[id]&&!repair)stat('durability','Durability',DUR[id]);
 return rows.join('')||(repair?'':'<span>'+(r.d||'')+'</span>')}
function recipePanel(r,hand){
 const known=r&&recShown(r),max=known?recipeMax(r):0,ready=max>0;
 const hint=!known?(r?recipeHint(r):'Place materials'):!has(r.c)?'':
  trayLimit(r)&&!ready?'Bag full':'';
 $(hand?'bagCraftTitle':'cdLbl').textContent=known?(hand&&hint&&!ready?hint:r.n):'Discovery';
 const inputs='<div class="workGrid">'+traySlots(known?r:null,hand?2:ingredients.length)+'</div>';
 if(!known)return inputs+'<div class="trayHint">'+hint+'</div>';
 const repair=hand?'':repairButton(r.id);
 const description=hand?'':benchDetails(r,repair);
 const sideStatus=repair||CLOTHING[r.id]?.cold;
 const help=ready?'Ready to craft':hint;
 return inputs+previewArrow+previewIcon(RICO[r.id]||r.id,r.out)+actionButtons('Craft',ready,max)+
  (hand?'':'<div class="benchInfo" aria-live="polite"><span class="benchName">'+r.n+'</span>'+
   description+(sideStatus?'':stationStatus(help))+'</div>'+(sideStatus?stationStatus(help)+repair:''))}
function confirmBatch(all=false){
 if(state==='craft'&&(craftMode==='furnace'||craftMode==='fire'))return;
 if(isRackMode())return;
 const hand=handTray(),r=trayRecipe();
 if(!r||!recShown(r)||(hand?stOf(r)!=='hand':!inCM(r)))return;
 const n=all?recipeMax(r):canMakeBatch(r)?1:0;
 if(!n){if(!all&&recipeMax(r))toast('Bag full. Hold Craft to use the whole stack.');return}
 const cost=trayCost(r,n),refill=autoBatch,ok=craft1(r.id,n,cost);
 if(ok===true){
  useTray(cost);
  if(refill)prefillRecipe(r);
  if(hand)nSnd('finish_craft',.55);else playStationFinish('bench');
  toast(r.n+' x '+n*(r.out||1))}
 else if(ok!=='pending')toast(ok==='room'?'No room for more':'Missing materials or station');
 trayRefresh()}

// Furnace contents are stored on the prop. A job spends two ore and one
// normal log only as it starts. One ancient log supplies two units.
const forgeBusy=p=>!!(p.ore||p.logs||p.alogs||p.embers||p.ready||p.smeltT>0);
const forgeFuel=p=>(p.logs|0)+2*(p.alogs|0)+(p.embers|0);
const forgeQueued=p=>Math.floor((p.ore||0)/2)+(p.smeltT>0?1:0);
function forgeTick(p,dt){
 const before=Math.ceil((p.smeltT||0)/5),out=p.ready|0;
 while(true){
  if(!(p.smeltT>0)){
   if(!(p.ore>=2)||!forgeFuel(p)||p.ready>=STACK)break;
   if(p.embers)p.embers--;else if(p.logs)p.logs--;else{p.alogs--;p.embers=1}
   p.ore-=2;p.smeltT=SMELT_T}
  if(dt<p.smeltT){p.smeltT-=dt;break}
  dt-=p.smeltT;p.smeltT=0;p.ready=(p.ready|0)+1}
 if(out<(p.ready|0))stationDone(p);
 if(out!==(p.ready|0)||before!==Math.ceil((p.smeltT||0)/5))netDirty(p)}
// Only unspent items can move between the furnace and the pack.
// The host checks both the real item type and the shared fuel slot capacity.
const forgeField=k=>k==='miron'?'ore':k==='log'?'logs':k==='alog'?'alogs':null;
const forgeSpace=(p,k)=>STACK-(k==='miron'?p.ore|0:(p.logs|0)+(p.alogs|0));
function forgeSpend(p,op,a,inv){
 const {k,n}=a;
 if(!Number.isInteger(n)||n<1||n>STACK)return;
 if(op==='ingot'){
  if(!(p.ready>=n&&a.space>=n))return;
  p.ready-=n;forgeTick(p,0);return {ingot:n}}
 const field=forgeField(k);
 if(!field)return;
 if(op==='loadForge'&&inv[k]>=n&&forgeSpace(p,k)>=n){
  p[field]=(p[field]|0)+n;forgeTick(p,0);return {[k]:-n}}
 if(op==='unloadForge'&&p[field]>=n&&a.space>=n){
  p[field]-=n;return {[k]:n}}}
function forgeAction(op,k,n){
 const p=CFIRE;if(!p||p.k!=='furnace'||!hasProp(p)||!(n>0))return;
 const a={k,n,space:room(k)};ivPick=null;
 if(netClaim(op,p,a)){updInv();return}
 const items=forgeSpend(p,op,a,P.inv);if(!items){toast('Check the furnace and bag space');updInv();return}
 for(const [id,v] of Object.entries(items))P.inv[id]=(P.inv[id]||0)+v;
 stationResult(op);netDirty(p);uiSnd('click');updInv()}
function loadForge(k,mode){
 if(!forgeField(k))return;
 const space=forgeSpace(CFIRE,k);
 if(space<=0){toast(k==='miron'?'Ore slot full':'Fuel slot full');return}
 forgeAction('loadForge',k,Math.min(P.inv[k]|0,mode==='all'?space:1))}
function unloadForge(i,mode){
 const p=CFIRE,k=i===0?'miron':p.logs?'log':'alog',n=p[forgeField(k)]|0;
 if(!n)return;
 const space=room(k);if(!space){packFull();return}
 forgeAction('unloadForge',k,Math.min(n,mode==='all'?space:1))}
function forgeStatus(p){
 if(p.smeltT>0)return 'Smelting iron';
 if(p.ready>=STACK)return 'Ingots ready';
 if(p.ore===1)return 'Add 1 more ore';
 if(p.ore>=2)return 'Add a log';
 if(forgeFuel(p)&&!p.ready)return 'Add ore';
 return p.ready?'Ingots ready':'Add ore and fuel'}
function forgeProgress(p){
 const t=p.smeltT||0;
 $('forgeTime').textContent=t?stationTime(t):'';
 $('forgeBar').style.width=(t?Math.max(0,100-t*100/SMELT_T):0)+'%'}
function renderForge(){
 const p=CFIRE,ore=p.ore|0,logs=p.logs|0,anc=p.alogs|0,ready=p.ready|0;
 const fuel=!logs&&anc?'alog':'log';
 const input=(i,k,n)=>'<button class="hs traySlot'+(n?'':' ghost')+'" data-ingredient="'+i+'" aria-label="'+
  (n?'Return '+NAMES[k]:i?'Fuel':'Ore')+(i?'':', 2 per ingot')+'" '+(n?'':'disabled')+'>'+hsIcon(k)+(!i||n?'<span class="n">'+(!i&&n<2?n+'/2':n)+'</span>':'')+'</button>';
 const status=forgeStatus(p);
 $('cdLbl').textContent='Furnace';
 $('cDet').innerHTML='<div class="forgeFlow">'+
  '<span>Ore</span><span></span><span>Fuel</span><span id="forgeTime"></span><span>Ingots</span>'+
  input(0,'miron',ore)+'<b aria-hidden="true">+</b>'+input(1,fuel,logs+anc)+
  '<div class="stoneArrow" aria-hidden="true"><i><b id="forgeBar"></b></i></div>'+
  '<button class="hs '+(ready?'res ok':'e')+'" data-ingots="1" aria-label="Collect '+ready+(ready===1?' ingot':' ingots')+'" '+(ready?'':'disabled')+'>'+
  (ready?hsIcon('ingot')+'<span class="n">'+ready+'</span>':'')+'</button>'+
  stationButtons(p,'data-ingots="1"',ready)+
  stationStatus(status,p.smeltT>0?'active':status==='Ingots ready'?'done':'idle')+'</div>';
 fuelLoop.sig=fireSig(p);forgeProgress(p)}
/* ----
