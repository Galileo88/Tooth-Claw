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
let batchCount=1,autoBatch=false;
function resetTray(){ingredients.fill(null);ivPick=null;batchCount=1;autoBatch=false}
// Tray entries reserve inventory. Releasing them never changes a station or credits items.
const canClearTray=()=>ingredients.some(Boolean)||!!(state==='craft'&&craftMode==='fire'&&(cSel||ivPick));
function clearTray(){
 if(!canClearTray())return;
 if(state==='craft'&&craftMode==='fire')cSel=null;
 resetTray();uiSnd('click');trayRefresh()}
function clearTrayButton(){
 return '<button class="sq clearTray" data-clear-tray="1" aria-label="Clear unused ingredients" '+(canClearTray()?'':'disabled')+'>Clear</button>'}
function trayRecipe(){
 const id=state==='bag'?hcSel:cSel;
 return REC.find(r=>r.id===id&&recShown(r))}
// Counts are recipe batches. Previewing a batch only reserves its materials.
function prefillRecipe(count=1,r=trayRecipe()){
 resetTray();
 if(!r||!has(r.c))return;
 batchCount=Math.max(1,Math.min(count,recipeMax(r)));
 autoBatch=true;
 const cost=materialCost(Object.fromEntries(Object.entries(r.c).map(([k,n])=>[k,n*batchCount])));
 Object.entries(r.c).forEach(([k,n],i)=>{
  const e=ingredients[i]={k:k==='alog'?'log':k,n:n*batchCount};
  if((k==='log'||k==='alog')&&cost.alog)e.anc=cost.alog})}
function traySize(r){
 return r&&Object.keys(r.c).length>2?4:2}
// Show reserved quantities without putting temporary station state in a save.
function freeStack(w,i,id){
 const n=slotN(w,i);
 if((state!=='craft'&&state!=='bag')||!ingredients.some(Boolean))return n;
 let held=trayCounts()[id]||0;if(!held)return n;
 const j=w==='hb'?i:i+P.slots.length;
 const first=ingredients.find(e=>e&&(e.k===id||id==='alog'&&e.anc))?.source;
 if(first!==j){
  if(SC.pos[first]===id)held-=scAt(first);
  for(let a=0;a<j;a++)if(a!==first&&SC.pos[a]===id)held-=scAt(a)}
 return Math.max(0,n-Math.max(0,held))}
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
 if(!r)return 0;
 const limit=Math.min(r.id==='map'?1:traySize(r)*STACK,...Object.entries(r.c).map(([k,n])=>Math.floor(invN(k)/n)));
 for(let n=limit;n>0;n--){
  const cost=materialCost(Object.fromEntries(Object.entries(r.c).map(([k,v])=>[k,n*v])));
  if(fitsBatch(r,n,cost))return n}
 return 0}
function canMakeBatch(r){
 if(!r||trayLimit(r)<batchCount)return false;
 const cost=trayCost(r,batchCount);
 return Object.entries(cost).every(([k,v])=>v<=(k==='water'?invN(k):P.inv[k]||0))&&fitsBatch(r,batchCount,cost)}
function trayCost(r,n){
 const c=Object.fromEntries(Object.entries(r.c).map(([k,v])=>[k,n*v]));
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
function trayPickItem(k,w,v,mode){
 if(!k||k==='hand')return;
 if(k==='flask')k='water';
 if(craftMode==='fire'&&state==='craft'&&!cookItems.has(k)&&!isFireLog(k)){toast('Choose food or logs');return}
 if(ivPick?.w==='ingredient'){putTray(k,ivPick.v,{w,v,mode});return}
 ivPick=ivPick?.w===w&&ivPick.v===v?null:{w,v,food:k,mode};
 uiSnd('click');trayRefresh()}
function putTray(k,i,source={},amount){
 const fire=state==='craft'&&craftMode==='fire',r=trayRecipe();
 if(!Number.isInteger(i)||i<0||i>=(fire?2:traySize(r)))return;
 if(k==='flask')k='water';
 const key=k==='alog'?'log':k;
 if(fire&&isFireLog(k)){toast('Place logs in the fuel slot');return}
 if(fire?!cookItems.has(k):!r||!(r.c[key]||r.c[k])){toast('Choose a material shown in the recipe');return}
 // A material always goes back into its existing stack, in any position.
 const found=ingredients.findIndex(e=>e?.k===key);
 if(found>=0)i=found;
 else if(ingredients[i]){
  const empty=ingredients.slice(0,fire?2:traySize(r)).indexOf(null);
  if(empty<0){toast('Use Clear to change ingredients');return}
  i=empty}
 const old=ingredients[i],same=!!old;
 const available=(k==='water'?invN(k):P.inv[k]||0)-(trayCounts()[k]||0);
 const stack=k==='water'||!source.w?available:Math.min(available,freeStack(source.w,source.v,k));
 const n=Math.min(amount??stackAmount(stack,source.mode),stack,STACK-(same?old.n:0));
 if(!(n>0)){toast('No more room or materials');return}
 const e=same?old:{k:key,n:0};e.n+=n;if(k==='alog')e.anc=(e.anc||0)+n;
 if(source.w&&!same)e.source=source.w==='hb'?source.v:P.slots.length+source.v;
 ingredients[i]=e;
 finishPlacement(k,source,i);
 return n}
function finishPlacement(k,source,target){
 autoBatch=false;
 const left=k==='water'?invN(k)-(trayCounts().water||0):source.w?freeStack(source.w,source.v,k):0;
 ivPick=left>0?{...source,food:k,carry:true,target,mode:undefined}:null;
 uiSnd('click');trayRefresh()}
// A station spends the actual stack. Keep the source selected for the next tap.
function keepStationPick(k,n,target){
 const p=ivPick;
 ivPick=p&&isPack(p.w)&&ivGet(p.w,p.v)===k&&slotN(p.w,p.v)>n?
  {w:p.w,v:p.v,food:k,carry:true,target}:null}
function distributeTray(source,indices,mode){
 if(!source||!isPack(source.w)||!indices.length)return;
 ivPick=source;
 if(isRackMode()||state==='craft'&&craftMode==='furnace'){ivPick=null;stationPick(ivGet(source.w,source.v),mode);return}
 tapIngredient(indices.at(-1),mode)}
function tapIngredient(i,mode){
 // Repeated taps add to the same input. Moving to another input only changes focus.
 if(ivPick?.target!=null&&ivPick.target!==i){
  ivPick={w:'ingredient',v:i};uiSnd('click');trayRefresh();return}
 if(isRackMode()){
  if(craftMode==='dry')stationPick(dryInputs[i]);
  else if(tanCount(CFIRE))retrieveRack('hide');
  return}
 if(state==='craft'&&craftMode==='fire'&&i>=2){if(i===2)fireFuelSlot(mode);return}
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
  const need=(r?.c[k]??(e?.anc?r?.c.alog:0))*batchCount;
  const wrong=e&&r&&!need||need&&invN(e?.anc&&r?.c.alog?'alog':k)<need;
  const count=(e?.n||0)+(need?'/'+need:'');
  const label='Place '+(k?NAMES[icon]||TNAME[icon]:'ingredient')+' in slot '+(i+1)+(need?', '+(e?.n||0)+' of '+need:'');
  return '<button class="hs traySlot'+(wrong?' wrong':'')+(e?'':k?' ghost':' e')+(selected?' pk':'')+'" data-ingredient="'+i+'" title="'+label+'" aria-label="'+label+'">'+(k?hsIcon(icon)+'<span class="n">'+count+'</span>':'+')+'</button>'}).join('')}
function batchControls(max,verb,enabled,output=1){
 const step=(d,label,disabled)=>'<button class="sq" data-step="'+d+'" aria-label="'+label+'" '+(disabled?'disabled':'')+'>'+(d>0?'+':'&minus;')+'</button>';
 return '<div class="amount">'+step(-1,'Decrease quantity, hold for one',batchCount<=1)+
  '<output aria-label="Quantity">'+batchCount+'</output>'+step(1,'Increase quantity, hold for maximum',batchCount>=max)+'</div>'+
  clearTrayButton()+'<button class="sq commit" data-result="1" '+(enabled?'':'disabled')+'>'+verb+' &times;'+batchCount*output+'</button>'}
function adjustBatch(d,extreme){
 if(state==='craft'&&(craftMode==='furnace'||craftMode==='fire'))return;
 const station=isRackMode();
 const r=station?null:trayRecipe();
 const max=station?stationMax():recipeMax(r);
 if(!max)return;
 const n=extreme?(d>0?max:1):Math.max(1,Math.min(max,batchCount+d));
 if(station)stageStation(n);else prefillRecipe(n,r);
 uiSnd('click');trayRefresh()}
function previewIcon(k){
 return '<span class="hs preview" aria-label="Preview">'+(k?hsIcon(k):'')+'</span>'}
function recipePanel(r,hand){
 const known=r&&recShown(r),max=known?recipeMax(r):0,ready=known&&canMakeBatch(r);
 const hint=!known?(r?recipeHint(r):'Place materials'):!has(r.c)?'Missing materials':
  trayLimit(r)>=batchCount&&!ready?'Bag full':'';
 $(hand?'bagCraftTitle':'cdLbl').textContent=known?(hand&&hint?hint:r.n):'Discovery';
 const inputs='<div class="workGrid">'+traySlots(known?r:null,hand?2:traySize(r))+'</div>';
 if(!known)return inputs+'<div class="trayHint">'+hint+'</div>';
 return inputs+previewIcon(RICO[r.id]||r.id)+batchControls(max,'Craft',ready,r.out||1)+
  (hand?'':repairButton(r.id)||'<div class="trayHint" aria-live="polite">'+hint+'</div>')}
function cookLimit(meal){
 const max=recipeMax(meal);
 return autoBatch?max:Math.min(max,trayLimit(meal))}
function confirmBatch(all=false){
 if(state==='craft'&&craftMode==='furnace')return;
 if(isRackMode()){confirmStation();return}
 const hand=handTray(),fire=!hand&&craftMode==='fire';
 const r=fire?mealPreview().meal:trayRecipe();
 if(!r||!recShown(r)||(hand?stOf(r)!=='hand':!inCM(r))||!canMakeBatch(r))return;
 const n=fire?(all?cookLimit(r):1):batchCount;
 if(!n)return;
 const cost=trayCost(r,n),refill=autoBatch,ok=craft1(r.id,n,cost);
 if(ok===true){
  if(!fire)useTray(cost);
  if(refill)prefillRecipe(fire?1:n,r);else batchCount=1;
  nSnd(fire?'move_items_inventory':'finish_craft',.55);toast(r.n+' x '+n*(r.out||1))}
 else if(ok!=='pending')toast(ok==='room'?'No room for more':'Missing materials or station');
 trayRefresh()}

// Furnace contents are stored on the prop. A job spends two ore and one
// 45-second fuel unit only as it starts. One ancient log supplies two units.
const SMELT_T=45;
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
 if(p.smeltT>0)return 'Smelting';
 if(p.ready>=STACK)return 'Collect ingots to continue';
 if(p.ore===1)return 'Add 1 more ore';
 if(p.ore>=2)return 'Add a log';
 if(forgeFuel(p))return 'Add 2 ore';
 return p.ready?'Tap ingots to collect':'Tap to load one &middot; Hold to fill'}
function forgeProgress(p){
 const t=p.smeltT||0;
 $('forgeTime').textContent=t?stationTime(t):'';
 $('forgeBar').style.width=(t?100-t*100/SMELT_T:0)+'%'}
function renderForge(){
 const p=CFIRE,ore=p.ore|0,logs=p.logs|0,anc=p.alogs|0,ready=p.ready|0;
 const fuel=!logs&&anc?'alog':'log';
 const input=(i,k,n)=>'<button class="hs traySlot'+(n?'':' ghost')+'" data-ingredient="'+i+'" aria-label="'+
  (n?'Return '+NAMES[k]:i?'Fuel':'Ore')+'" '+(n?'':'disabled')+'>'+hsIcon(k)+(n?'<span class="n">'+n+'</span>':'')+'</button>';
 const status=forgeStatus(p);
 const info=logs&&anc?logs+' normal + '+anc+' ancient logs':p.embers?'Heat left for 1 more ingot':'2 ore per ingot &middot; '+stationTime(SMELT_T);
 $('cdLbl').textContent='Furnace';
 $('cDet').innerHTML='<div class="forgeFlow">'+
  '<span>Ore</span><span></span><span>Fuel</span><span id="forgeTime"></span><span>Ingots</span>'+
  input(0,'miron',ore)+'<b aria-hidden="true">+</b>'+input(1,fuel,logs+anc)+
  '<div class="forgeArrow" aria-hidden="true"><b id="forgeBar"></b></div>'+
  '<button class="hs '+(ready?'res ok':'e')+'" data-ingots="1" aria-label="Collect '+ready+(ready===1?' ingot':' ingots')+'" '+(ready?'':'disabled')+'>'+
  (ready?hsIcon('ingot')+'<span class="n">'+ready+'</span>':'')+'</button>'+
  '<div class="forgeHint" aria-live="polite"><strong>'+status+'</strong><br>'+info+'</div></div>';
 fuelLoop.sig=fireSig(p);forgeProgress(p)}
/* ----
