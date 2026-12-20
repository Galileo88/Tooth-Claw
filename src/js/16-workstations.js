------ rack controls and processing ------ */
const tanCount=r=>(r.hides|0)+(r.fur|0);
const tanKind=r=>r.curing==='fur'&&r.fur?'fur':r.hides?'hide':r.fur?'fur':null;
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
   r.tt-=TAN_T;r[tanKind(r)==='hide'?'hides':'fur']--;r.curing=null;
   r.lth=(r.lth||0)+1;netDirty(r)}
  if(!tanCount(r))r.tt=0}}
function rackSpend(r,op,a,inv){
 const {k,n}=a;
 if(!Number.isInteger(n)||n<1||n>STACK)return;
 if(r.k==='rack'){
  if(op==='leather'&&r.lth>=n&&a.space>=n){r.lth-=n;return {leather:n}}
  if(k!=='hide'&&k!=='fur')return;
  const field=k==='hide'?'hides':'fur';
  if(op==='tan'&&inv[k]>=n&&tanCount(r)+n<=8){
   r.curing=tanKind(r)||k;r[field]=(r[field]|0)+n;return {[k]:-n}}
  if(op==='untan'&&r[field]>=n&&a.space>=n){
   if(tanKind(r)===k&&n===r[field]){r.tt=0;r.curing=null}
   r[field]-=n;return {[k]:n}}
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
const rackInputs=()=>craftMode==='dry'?['raw','fish']:['hide','fur'];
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
 return Math.min(invN(cSel),p.k==='dry'?DRY_N-(p.hang?.length||0):8-tanCount(p))}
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
function stationPick(k){
 if(!k||!stationAccepts(k))return;
 if(isRackMode()){cSel=k;stageStation(1)}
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
 }else rackAction('tan',{k:cSel,n})}
function stationInput(i,k,need,chosen){
 const have=k==='log'?P.inv.log:invN(k),short=have<need;
 return '<button class="hs traySlot'+(chosen?' pk':' ghost')+(short?' wrong':'')+'" data-ingredient="'+i+'" aria-label="'+NAMES[k]+'">'+hsIcon(k)+
  (need?'<span class="n">'+(short?have+'/':'')+need+'</span>':'')+'</button>'}
function stationAccepts(k){
 if(!k||state!=='craft'||craftMode==='bench')return true;
 if(craftMode==='rack')return k==='hide'||k==='fur';
 if(craftMode==='dry')return k==='fish'||k==='raw';
 if(isFireLog(k))return true;
 if(craftMode==='furnace')return k==='miron';
 const guide=fireRecipes.find(r=>r.id===cSel&&recShown(r)),id=k==='flask'?'water':k;
 return guide?!!guide.c[id]:cookItems.has(id)}
function rackSig(r){
 return r.k==='dry'?[r.dm,r.df,...dryingSlots(r).map(h=>h?.k)].join('|'):[r.hides,r.fur,r.lth,tanKind(r)].join('|')}
function rackProgress(){
 const r=CFIRE;
 if(r.k==='dry'){
  for(const h of r.hang||[]){
   const el=$('hookTime'+h.i);if(el)el.style.width=h.t*100/DRY_T+'%'}}
 else if(tanCount(r)){
  $('tanTime').textContent=Math.ceil(TAN_T-(r.tt||0))+'s';
  $('tanBar').style.width=(r.tt||0)*100/TAN_T+'%'}}
function renderRack(){
 const r=CFIRE,dry=r.k==='dry',active=tanKind(r),busy=dry?r.hang?.length||0:tanCount(r);
 const max=stationMax(),ready=!!ingredients[0]&&batchCount<=max;
 const out=(k,n)=>'<button data-rack-out="'+k+'" class="hs '+(n?'res ok':'e')+'" aria-label="Collect '+NAMES[k]+'" '+(n?'':'disabled')+'>'+(n?hsIcon(k)+'<span class="n">'+n+'</span>':'')+'</button>';
 const product=dry?(cSel==='fish'?'dfish':'jerky'):'leather';
 const hint=!cSel?(dry?'Choose meat or fish':'Choose hide or fur'):busy>=(dry?DRY_N:8)?'Rack full':!invN(cSel)?'Missing materials':NAMES[product]+' &middot; '+(dry?DRY_T:TAN_T*batchCount)+'s';
 $('cdLbl').innerHTML='<span>'+(dry?'Drying rack':'Tanning rack')+'</span><span>Processing</span>';
 const hooks=dry?'<div class="hooks">'+dryingSlots(r).map((h,i)=>'<button class="hs" '+(h?'data-retrieve="'+i+'" aria-label="Remove '+NAMES[h.k]+'"':'disabled')+'>'+
  (h?hsIcon(h.k)+'<i class="db"><b id="hookTime'+i+'"></b></i>':'')+'</button>').join('')+'</div>':
  '<div class="dish">'+(active?hsIcon(active)+NAMES[active]:'Idle')+'</div><div class="fb"><p id="tanTime"></p><i><b id="tanBar"></b></i></div>';
 $('cDet').innerHTML='<div class="prep rackPrep"><div class="inputs">'+rackInputs().map((k,i)=>stationInput(i,k,cSel===k?batchCount:0,cSel===k&&!!ingredients[0])).join('')+
 '<span>&rarr;</span>'+previewIcon(cSel?product:null)+'</div><div class="stationNote">'+hint+'</div>'+
 '<div class="stationNote">'+busy+' / '+(dry?DRY_N:8)+' occupied</div>'+batchControls(max,dry?'Dry':'Tan',ready)+'</div>'+
 '<div class="hearth">'+hooks+'<div>'+(dry?'Drying '+busy+' in parallel':'Queued &middot; '+Math.max(0,busy-1))+'</div>'+
 (dry?'<div></div>':'<div class="rackRow">'+rackInputs().map(k=>'<button class="sq" data-retrieve="'+k+'" '+(r[k==='fur'?'fur':'hides']?'':'disabled')+'>Return '+k+'</button>').join('')+'</div>')+
 '<div class="dish">Ready '+(dry?out('jerky',r.dm)+out('dfish',r.df):out('leather',r.lth))+'</div></div>';
 fuelLoop.sig=rackSig(r);rackProgress()}
function retrieveRack(id){
 const h=craftMode==='dry'?dryingSlots(CFIRE)[+id]:null,k=h?h.k:id;
 if(!room(k)){packFull();return}
 rackAction(h?'unhang':'untan',{k,i:+id,n:1,space:room(k)})}
/* ----
