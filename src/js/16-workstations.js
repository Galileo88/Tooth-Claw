------ rack controls and processing ------ */
const TAN_CAP=8,tanCount=r=>r.hides|0;
const dryField={jerky:'dm',dfish:'df'};
// Old saves store a compact list. Assign stable positions before a piece finishes.
function dryingSlots(r){
 const slots=Array(DRY_N).fill(null);
 for(const h of r.hang||[]){
  if(!Number.isInteger(h.i)||h.i<0||h.i>=DRY_N||slots[h.i])h.i=slots.indexOf(null);
  if(h.i>=0)slots[h.i]=h}
 return slots}
function advanceRack(r,dt){
 if(r.k==='dry'){
  if(!r.hang?.length)return;
  if(r.hang.some(h=>h.i==null))dryingSlots(r);
  for(let i=r.hang.length-1;i>=0;i--){
   const h=r.hang[i];h.t+=dt;
   if(h.t<DRY_T)continue;
   const key=h.k==='raw'?'dm':'df';
   r[key]=(r[key]|0)+1;r.hang.splice(i,1);netDirty(r)}
 }else if(tanCount(r)){
  r.tt=(r.tt||0)+dt;
  while(r.tt>=TAN_T&&tanCount(r)){
   r.tt-=TAN_T;r.hides--;
   r.lth=(r.lth||0)+1;netDirty(r)}
  if(!tanCount(r))r.tt=0}}
function rackSpend(r,op,a,inv){
 const {k,n}=a;
 if(!Number.isInteger(n)||n<1||n>STACK)return;
 if(r.k==='rack'){
  if(op==='leather'&&r.lth>=n&&a.space>=n){r.lth-=n;return {leather:n}}
  if(k!=='hide')return;
  if(op==='tan'&&inv.hide>=n&&tanCount(r)+n<=TAN_CAP){
   r.hides=tanCount(r)+n;return {hide:-n}}
  if(op==='untan'&&tanCount(r)>=n&&a.space>=n){
   r.hides-=n;if(!r.hides)r.tt=0;return {hide:n}}
 }else if(r.k==='dry'){
  const slots=dryingSlots(r);
  if(op==='dry'&&(k==='jerky'||k==='dfish')&&r[dryField[k]]>=n&&a.space>=n){
   r[dryField[k]]-=n;return {[k]:n}}
  if(k!=='raw'&&k!=='fish')return;
  if(op==='hang'&&inv[k]>=n){
   const target=a.slots;
   if(!Array.isArray(target)||target.length!==n||new Set(target).size!==n||
    target.some(i=>!Number.isInteger(i)||slots[i]!==null))return;
   for(const i of target)(r.hang??=[]).push({k,i,t:0});
   return {[k]:-n}}
  if(op==='unhang'&&n===1&&a.space>=1&&Number.isInteger(a.i)&&slots[a.i]?.k===k){
   r.hang.splice(r.hang.indexOf(slots[a.i]),1);return {[k]:1}}}}
function rackAction(op,a){
 const r=CFIRE;
 if(!isRackMode()||!r||!hasProp(r))return;
 ivPick=null;
 if(netClaim(op,r,a)){updInv();return}
 const delta=rackSpend(r,op,a,P.inv);
 if(!delta){toast('Check the rack and bag space');updInv();return}
 if(op==='tan'||op==='hang')resetTray();
 netDirty(r);stationResult(op);
 for(const [k,n] of Object.entries(delta))if(n>0)give(k,n);else P.inv[k]+=n;
 pickSnd();updInv()}
function rackCollect(k){
 const count=k==='leather'?CFIRE.lth:CFIRE[dryField[k]],space=room(k);
 if(!space){packFull();return}
 if(count)rackAction(k==='leather'?'leather':'dry',{k,n:Math.min(count,space,STACK),space})}
const dryInputs=['raw','fish'];
// Legacy saves may already contain committed ore waiting for fuel.
const needsRefuel=p=>Math.floor((p.ore||0)/2)>forgeFuel(p);
function stationMax(){
 const p=CFIRE;
 if(craftMode==='furnace'){
  if(p.ready>=STACK)return 0;
  if(needsRefuel(p))return 1;
  const space=Math.floor((STACK-(p.ore||0))/2);
  return Math.min(space,Math.floor(invN('miron')/2),forgeFuel(p)-Math.floor((p.ore||0)/2)+invN('log')+invN('alog'))}
 if(!cSel)return 0;
 return Math.min(invN(cSel),p.k==='dry'?DRY_N-(p.hang?.length||0):TAN_CAP-tanCount(p))}
function stagedFuel(){
 const p=CFIRE,need=Math.max(0,Math.floor((p.ore||0)/2)+(needsRefuel(p)?0:batchCount)-forgeFuel(p));
 if(!need)return {logs:0,alogs:0};
 if(!ingredients[1])return null;
 const {n,anc=0}=ingredients[1];
 if(n-anc>P.inv.log||anc>P.inv.alog||n+anc<need||n+anc>need+(anc?1:0))return null;
 return {logs:n-anc,alogs:anc}}
function stageStation(n){
 const fuelChoice=ingredients[1]?.choice;
 resetTray();batchCount=n;
 if(isRackMode()){
  if(cSel&&n<=stationMax())ingredients[0]={k:cSel,n};
  return}
 const p=CFIRE,ore=needsRefuel(p)?0:n*2;
 if(ore>invN('miron'))return;
 ingredients[0]={k:'miron',n:ore};
 if(!fuelChoice)return;
 const need=Math.max(0,Math.floor(((p.ore||0)+ore)/2)-forgeFuel(p));
 const logs=fuelChoice==='log'?Math.min(P.inv.log,need):Math.max(0,need-P.inv.alog*2);
 const anc=Math.ceil((need-logs)/2);
 if(logs<=P.inv.log&&anc<=P.inv.alog&&logs+anc)ingredients[1]={k:'log',n:logs+anc,anc,choice:fuelChoice}}
function stationPick(k,mode){
 if(!k||!stationAccepts(k))return;
 if(craftMode==='rack'){
  const roomLeft=TAN_CAP-tanCount(CFIRE);
  if(!roomLeft){toast('Rack full');return}
  const n=Math.min(invN('hide'),mode==='all'?roomLeft:1);
  if(n)rackAction('tan',{k:'hide',n});
  return}
 if(craftMode==='dry'){cSel=k;stageStation(1)}
 else{
  if(k!=='miron'){
   if(!invN(k)||k==='log'&&!P.inv.log){toast('Missing fuel');return}
   ingredients[1]={choice:k}}
  stageStation(batchCount)}
 uiSnd('click');trayRefresh()}
function confirmStation(){
 const p=CFIRE,n=batchCount;
 if(!ingredients[0]||!p||!hasProp(p)||n>stationMax())return;
 if(craftMode==='furnace'){
  const fuel=stagedFuel();
  if(fuel)forgeAction(needsRefuel(p)?'refuel':'smelt','miron',n,fuel);
 }else if(p.k==='dry'){
  const slots=dryingSlots(p).flatMap((h,i)=>h?[]:[i]).slice(0,n);
  rackAction('hang',{k:cSel,n,slots})
 }}
function stationInput(i,k,need,chosen){
 const have=k==='log'?P.inv.log:invN(k),short=have<need;
 return '<button class="hs traySlot'+(chosen?' pk':' ghost')+(short?' wrong':'')+'" data-ingredient="'+i+'" aria-label="'+NAMES[k]+'">'+hsIcon(k)+
  (need?'<span class="n">'+(short?have+'/':'')+need+'</span>':'')+'</button>'}
function stationAccepts(k){
 if(!k||state!=='craft'||craftMode==='bench')return true;
 if(craftMode==='rack')return k==='hide';
 if(craftMode==='dry')return k==='fish'||k==='raw';
 if(isFireLog(k))return true;
 if(craftMode==='furnace')return k==='miron';
 const guide=fireRecipes.find(r=>r.id===cSel&&recShown(r)),id=k==='flask'?'water':k;
 return guide?!!guide.c[id]:cookItems.has(id)}
function rackSig(r){
 return r.k==='dry'?[r.dm,r.df,...dryingSlots(r).map(h=>h?.k)].join('|'):[r.hides,r.lth].join('|')}
function rackProgress(){
 const r=CFIRE;
 if(r.k==='dry'){
  for(const h of r.hang||[]){
   const el=$('hookTime'+h.i);if(el)el.style.width=h.t*100/DRY_T+'%'}}
 else if(tanCount(r)){
  $('tanTime').textContent=Math.ceil(TAN_T-(r.tt||0))+'s';
  $('tanBar').style.width=(r.tt||0)*100/TAN_T+'%'}}
function rackOutput(k,n){
 return '<button data-rack-out="'+k+'" class="hs '+(n?'res ok':'e')+'" aria-label="Collect '+NAMES[k]+'" '+(n?'':'disabled')+'>'+(n?hsIcon(k)+'<span class="n">'+n+'</span>':'')+'</button>'}
function renderTanning(r){
 const n=tanCount(r);
 $('cdLbl').textContent='Tanning rack';
 $('cDet').innerHTML='<div class="tanFlow">'+
  '<span>Raw hide</span><span id="tanTime">'+(n?'':TAN_T+'s each')+'</span><span>Leather</span>'+
  '<button class="hs traySlot '+(n?'':'ghost')+'" data-ingredient="0" aria-label="Return raw hide" '+(n?'':'disabled')+'>'+hsIcon('hide')+
  '<span class="n">'+n+'/'+TAN_CAP+'</span></button>'+
  '<div class="tanArrow" aria-hidden="true"><b id="tanBar"></b></div>'+rackOutput('leather',r.lth)+
  '<div class="tanHelp">Tap hide in your bag to load one.<br>Hold to fill the rack.</div></div>'}
function renderRack(){
 const r=CFIRE;
 if(r.k==='rack')renderTanning(r);
 else renderDrying(r);
 fuelLoop.sig=rackSig(r);rackProgress()}
function renderDrying(r){
 const busy=r.hang?.length||0,max=stationMax(),ready=!!ingredients[0]&&batchCount<=max;
 const product=cSel==='fish'?'dfish':'jerky';
 const hint=!cSel?'Choose meat or fish':busy>=DRY_N?'Rack full':!invN(cSel)?'Missing materials':NAMES[product]+' &middot; '+DRY_T+'s';
 $('cdLbl').innerHTML='<span>Drying rack</span><span>Processing</span>';
 const hooks='<div class="hooks">'+dryingSlots(r).map((h,i)=>'<button class="hs" '+(h?'data-retrieve="'+i+'" aria-label="Remove '+NAMES[h.k]+'"':'disabled')+'>'+
  (h?hsIcon(h.k)+'<i class="db"><b id="hookTime'+i+'"></b></i>':'')+'</button>').join('')+'</div>';
 $('cDet').innerHTML='<div class="prep rackPrep"><div class="inputs">'+dryInputs.map((k,i)=>stationInput(i,k,cSel===k?batchCount:0,cSel===k&&!!ingredients[0])).join('')+
  '<span>&rarr;</span>'+previewIcon(cSel?product:null)+'</div><div class="stationNote">'+hint+'</div>'+
  '<div class="stationNote">'+busy+' / '+DRY_N+' occupied</div>'+batchControls(max,'Dry',ready)+'</div>'+
  '<div class="hearth">'+hooks+'<div>Drying '+busy+' in parallel</div><div></div>'+
  '<div class="dish">Ready '+rackOutput('jerky',r.dm)+rackOutput('dfish',r.df)+'</div></div>'}
function retrieveRack(id){
 const h=craftMode==='dry'?dryingSlots(CFIRE)[+id]:null,k=h?h.k:id;
 if(!room(k)){packFull();return}
 rackAction(h?'unhang':'untan',{k,i:+id,n:1,space:room(k)})}
/* ----
