------ manual crafting and shared stack controls ------ */
let stackMode='all';
const stackAmount=(n,mode=stackMode)=>mode==='one'?Math.min(n,1):mode==='half'?Math.ceil(n/2):n;
function quantityBar(){
 return '<span class="qty">'+[['one','1'],['half','Half'],['all','All']].map(([id,label])=>
  '<button class="sq" data-qty="'+id+'" aria-pressed="'+(stackMode===id)+'">'+label+'</button>').join('')+'</span>'}
function setQuantity(mode){
 stackMode=mode;if(ivPick)delete ivPick.mode;
 for(const b of document.querySelectorAll('[data-qty]'))b.setAttribute('aria-pressed',b.dataset.qty===mode)}
// Split and merge stackable items. Leave equipment and whole-slot swaps
// to the existing transfer code, which also carries durability and wear.
function splitMove(src,w,i,mode){
 const fromBox=src.w==='box',toBox=w==='box';
 if((fromBox||toBox)&&(!BOX||!netBoxReady(BOX)))return true;
 const a=ivGet(src.w,src.v),b=ivGet(w,i),id=fromBox?a?.id:a;
 if(!id||solo(id))return false;
 const count=fromBox?a.n:slotN(src.w,src.v),wanted=stackAmount(count,mode||src.mode);
 if(b&&(toBox?b.id:b)!==id){
  if(wanted===count)return false;
  toast('Choose an empty slot or matching stack');return true}
 const have=b?(toBox?b.n:slotN(w,i)):0,n=Math.min(wanted,STACK-have);
 if(!n)return true;
 const j=(area,v)=>area==='hb'?v:P.slots.length+v;
 const dest=toBox?(b||{id,n:0}):P;
 if(id==='kfire'&&fromBox!==toBox)movePackedFires(fromBox?a:P,dest,n);
 if(id==='kfire'&&fromBox&&toBox)movePackedFires(a,dest,n);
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
let recipePinned=false;
function resetTray(){ingredients.fill(null);ivPick=null;recipePinned=false}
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
function matchTray(){
 if(recipePinned||state==='craft'&&craftMode!=='bench')return;
 const hand=handTray(),keys=Object.keys(trayCounts());
 const matches=REC.filter(r=>(hand?stOf(r)==='hand':inCM(r))&&recShown(r)&&trayLimit(r)&&
  keys.every(k=>r.c[k]||k==='alog'&&r.c.log));
 if(!matches.length)return;
 const r=matches.find(r=>r.id===(hand?hcSel:cSel))||matches[0];
 if(hand)hcSel=r.id;else{cSel=r.id;cTab=RCAT.findIndex(t=>t[0]===r.g)}}
function trayCounts(){
 const c={};for(const e of ingredients)if(e){
  c[e.k]=(c[e.k]||0)+e.n;
  if(e.anc){c.log-=e.anc;c.alog=(c.alog||0)+e.anc}}
 return c}
const trayTotal=(c,k)=>k==='log'?(c.log||0)+(c.alog||0):c[k]||0;
function trayLimit(r){
 const c=trayCounts();
 return Math.min(...Object.entries(r.c).map(([k,n])=>Math.floor(trayTotal(c,k)/n)))}
function batchLimit(r){
 const max=trayLimit(r);if(!max||stOf(r)==='fire')return max;
 const out=KIT['k'+r.id]?'k'+r.id:r.id,space=room(out);
 for(let n=max;n>0;n--){
  const needed=solo(out)?1:n*(r.out||1);
  if(space>=needed)return n;
  // Spending the last stack of an ingredient can make room for the result.
  let free=0;
  for(const [k,cost] of Object.entries(trayCost(r,n))){
   const remaining=(P.inv[k]||0)-cost;
   free+=Math.max(0,occOf(k)-(remaining>0?Math.ceil(remaining/STACK):0))}
  if(space+free*STACK>=needed)return n}
 return 0}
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
 if(craftMode==='fire'&&state==='craft'&&!cookItems.has(k)){toast(k==='log'||k==='alog'?'Use Add log for fuel':'Choose a cooking ingredient');return}
 if(ivPick?.w==='ingredient'){putTray(k,ivPick.v,{w,v,mode});return}
 ivPick=ivPick?.w===w&&ivPick.v===v?null:{w,v,food:k,mode};
 uiSnd('click');trayRefresh()}
function putTray(k,i,source={},amount){
 if(!Number.isInteger(i)||i<0||i>=(handTray()?2:4))return;
 if(k==='flask')k='water';
 const key=k==='alog'?'log':k;
 const fire=state==='craft'&&craftMode==='fire';
 if(fire?!cookItems.has(k):!REC.some(r=>(handTray()?stOf(r)==='hand':inCM(r))&&(r.c[key]||r.c[k]))){toast('Choose a crafting material');return}
 const old=ingredients[i],same=old?.k===key;
 const available=(k==='water'?invN(k):P.inv[k]||0)-(trayCounts()[k]||0);
 const stack=k==='water'||!source.w?available:Math.min(available,freeStack(source.w,source.v,k));
 const n=Math.min(amount??stackAmount(stack,source.mode),stack,STACK-(same?old.n:0));
 if(!(n>0)){toast('No more room or materials');return}
 const e=same?old:{k:key,n:0};e.n+=n;if(k==='alog')e.anc=(e.anc||0)+n;
 if(source.w&&!same)e.source=source.w==='hb'?source.v:P.slots.length+source.v;
 ingredients[i]=e;ivPick=null;matchTray();uiSnd('click');trayRefresh()}
function tapIngredient(i,mode){
 if(state==='craft'&&craftMode==='furnace'){forgeSlot(i,mode);return}
 if(ivPick&&isPack(ivPick.w)){
  const k=ivGet(ivPick.w,ivPick.v);
  putTray(k,i,{...ivPick,mode:mode||ivPick.mode});return}
 if(ingredients[i]){
  const e=ingredients[i],n=stackAmount(e.n,mode);
  e.n-=n;if(e.anc)e.anc=Math.min(e.n,e.anc);if(!e.n)ingredients[i]=null;ivPick=null}
 else ivPick=ivPick?.w==='ingredient'&&ivPick.v===i?null:{w:'ingredient',v:i};
 if(!ingredients.some(Boolean))recipePinned=false;
 uiSnd('click');trayRefresh()}
function traySlots(r,n){
 const keys=Object.keys(r?.c||{}),ghosts=keys.filter(k=>!ingredients.some(e=>e?.k===k||k==='alog'&&e?.anc));
 return ingredients.slice(0,n).map((e,i)=>{
  const k=e?.k||ghosts.shift(),icon=k==='water'?'flask':e&&e.anc===e.n?'alog':k;
  const selected=ivPick?.w==='ingredient'&&ivPick.v===i;
  const need=r?.c[k]??(e?.anc?r?.c.alog:0);
  const count=(e?.n||0)+(need?'/'+need:'');
  const label=(e?'Remove ':'Place ')+(k?NAMES[icon]||TNAME[icon]:'ingredient')+(e?' from':' in')+' slot '+(i+1);
  return '<button class="hs traySlot'+(e?'':k?' ghost':' e')+(selected?' pk':'')+'" data-ingredient="'+i+'" title="'+label+'" aria-label="'+label+'">'+(k?hsIcon(icon)+'<span class="n">'+count+'</span>':'+')+'</button>'}).join('')}
function batchButtons(verb,n,attr='batch',out=1){
 return '<div class="batch">'+[1,0].map(one=>'<button class="sq" data-'+attr+'="'+(one?'one':'all')+'" '+(n?'':'disabled')+'>'+verb+(one?' 1':' All'+(n?' ('+(n*out)+')':''))+'</button>').join('')+'</div>'}
function recipePanel(r,hand){
 const known=r&&recShown(r),n=known?batchLimit(r):0;
 const inputs=traySlots(known?r:null,hand?2:4)+'<span class="arw">&rarr;</span>'+
  slotI(known?RICO[r.id]||r.id:null,n*(r?.out||1),' res'+(n?' ok':' dim'));
 const actions=known?batchButtons('Craft',n,'batch',r.out||1):'<div class="trayHint">'+(r?recipeHint(r):'Select materials and place them in slots.')+'</div>';
 $(hand?'bagCraftTitle':'cdLbl').textContent=known?r.n:'Discovery';
 return hand?'<div class="krow">'+inputs+'</div>'+actions:inputs+'<div class="trayHint">'+(known?'Place materials above. Tap to return.':'')+'</div>'+actions+repairButton(r?.id)}
function bulkCraft(all){
 const hand=handTray(),fire=!hand&&craftMode==='fire';
 const r=fire?mealPreview().meal:REC.find(q=>q.id===(hand?hcSel:cSel));
 if(!r||!recShown(r)||(hand?stOf(r)!=='hand':!inCM(r)))return;
 const n=Math.min(batchLimit(r),all?Infinity:1);if(!n)return;
 const cost=trayCost(r,n),ok=craft1(r.id,n,cost);
 if(ok===true){
  if(!fire)useTray(cost);
  nSnd(fire?'move_items_inventory':'finish_craft',.55);toast(r.n+' × '+n*(r.out||1))}
 else if(ok!=='pending')toast(ok==='room'?'No room for more':'Missing materials or station');
 trayRefresh()}

// Furnace contents are stored on the prop. A job spends two ore and one
// 45-second fuel unit only as it starts. One ancient log supplies two units.
const forgeBusy=p=>!!(p.ore||p.logs||p.alogs||p.embers||p.ready||p.smeltT>0||p.jobs);
const forgeFuel=p=>(p.logs|0)+2*(p.alogs|0)+(p.embers|0);
const forgeFree=p=>Math.max(0,Math.floor((p.ore||0)/2)-(p.jobs||0));
function forgeTick(p,dt){
 const before=Math.ceil((p.smeltT||0)/5),out=p.ready|0;
 while(true){
  if(!(p.smeltT>0)){
   if(!p.jobs||p.ore<2||!forgeFuel(p)||p.ready>=STACK)break;
   if(p.embers)p.embers--;else if(p.logs)p.logs--;else{p.alogs--;p.embers=1}
   p.jobs--;p.ore-=2;p.smeltT=45}
  if(dt<p.smeltT){p.smeltT-=dt;break}
  dt-=p.smeltT;p.smeltT=0;p.ready=(p.ready|0)+1}
 if(out!==(p.ready|0)||before!==Math.ceil((p.smeltT||0)/5))netDirty(p)}
function forgeSpend(p,op,a,inv){
 const {k,n}=a;
 if(!Number.isInteger(n)||n<=0||n>STACK)return;
 if(op==='startForge'){
  if(n>forgeFree(p))return;
  p.jobs=(p.jobs||0)+n;forgeTick(p,0);return {}}
 if(op==='ingot'){
  if(!(p.ready>=n&&a.space>=n))return;
  p.ready-=n;forgeTick(p,0);return {ingot:n}}
 if(!['log','alog','miron'].includes(k))return;
 const field=k==='miron'?'ore':k==='log'?'logs':'alogs';
 const have=p[field]|0;
 if(op==='loadForge'){
  if(!(inv[k]>=n)||(k==='miron'?have:(p.logs|0)+(p.alogs|0))+n>STACK)return;
  p[field]=have+n;forgeTick(p,0);return {[k]:-n}}
 if(op==='unloadForge'&&a.space>=n){
  if(n>have+(k==='log'?p.embers|0:0))return;
  if(n>have)p.embers=0;
  p[field]=Math.max(0,have-n);
  if(k==='miron')p.jobs=Math.min(p.jobs|0,Math.floor(p.ore/2));
  return {[k]:n}}}
function forgeAction(op,k,n){
 const p=CFIRE;if(!p||p.k!=='furnace'||!hasProp(p)||!(n>0))return;
 const a={k,n,space:k?room(k):0};ivPick=null;
 if(netClaim(op,p,a)){updInv();return}
 const items=forgeSpend(p,op,a,P.inv);if(!items){toast('Check the furnace and bag space');updInv();return}
 for(const [id,v] of Object.entries(items))P.inv[id]=(P.inv[id]||0)+v;
 stationResult(op);netDirty(p);uiSnd('click');updInv()}
function forgeSlot(i,mode){
 const p=CFIRE;if(!p||i<0||i>1)return;
 if(ivPick&&isPack(ivPick.w)){
  const {w,v}=ivPick,k=ivGet(w,v);
  if(i===0?k!=='miron':!['log','alog'].includes(k)){toast(i?'Choose a log':'Choose meteorite iron');return}
  const free=STACK-(i?(p.logs|0)+(p.alogs|0):(p.ore|0));
  if(free<=0){toast('Slot full');return}
  forgeAction('loadForge',k,Math.min(free,stackAmount(slotN(w,v),mode||ivPick.mode)));return}
 const k=!i?'miron':p.logs||p.embers?'log':'alog';
 const count=!i?p.ore:k==='log'?(p.logs|0)+(p.embers|0):p.alogs;
 if(count){const n=Math.min(STACK,room(k),stackAmount(count,mode));if(!n){packFull();return}
  forgeAction('unloadForge',k,n);return}
 ivPick=ivPick?.w==='ingredient'&&ivPick.v===i?null:{w:'ingredient',v:i};updInv()}
function forgeStatus(p){
 return p.smeltT>0?'Smelting':p.ready>=STACK?'Output full':p.jobs?'Add fuel':p.ready?'Ready':p.ore||forgeFuel(p)?'Loaded':'Empty'}
function renderForge(){
 const p=CFIRE,n=forgeFree(p),fuel=forgeFuel(p),lit=p.smeltT>0;
 const slot=(i,k,count)=>'<button class="hs traySlot'+(count?'':' ghost')+(ivPick?.w==='ingredient'&&ivPick.v===i?' pk':'')+'" data-ingredient="'+i+'" aria-label="'+(i?'Fuel':'Ore')+'">'+hsIcon(k)+'<span class="n">'+(count||0)+'</span></button>';
 $('cdLbl').innerHTML='<span>Smelting</span><span>Furnace</span>';
 $('cDet').innerHTML='<div class="prep forge"><div class="dish">'+slot(0,'miron',p.ore)+'Meteorite iron</div>'+
 '<div class="dish">'+slot(1,p.alogs&&!p.logs?'alog':'log',(p.logs|0)+(p.alogs|0)+(p.embers|0))+'Logs or ancient logs</div>'+
 '<div>Tap a stack, then a slot. Tap a slot to withdraw.</div><div class="dish">'+slotI('ingot',n,'')+'Iron ingots × '+n+'</div>'+batchButtons('Smelt',n,'smelt')+
 '</div><div class="hearth forge"><div class="dish '+(lit?'burning':'')+'">'+hsIcon('kfurnace')+forgeStatus(p)+'</div>'+
 '<div class="fb"><p>Fuel · '+(fuel*45+Math.ceil(p.smeltT||0))+'s</p><i><b style="width:'+Math.min(100,(fuel+(p.smeltT||0)/45)*100/STACK)+'%"></b></i></div>'+
 '<div class="fb"><p>Queued · '+((p.jobs|0)+(lit?1:0))+'</p><i class="pb"><b style="width:'+(lit?100-p.smeltT*100/45:0)+'%"></b></i></div>'+
 '<div class="dish">'+slotI(p.ready?'ingot':null,p.ready,'')+'Ready · '+(p.ready|0)+' / 30</div>'+
 '<button class="sq" data-ingots="1" '+(p.ready?'':'disabled')+'>Take All</button></div>';
 fuelLoop.sig=fireSig(p)}
/* ----
