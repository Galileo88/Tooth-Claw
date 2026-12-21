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
 const before=readyCount(r);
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
  if(!tanCount(r))r.tt=0}
 if(readyCount(r)>before)stationDone(r)}
function rackSpend(r,op,a,inv){
 const {k,n}=a;
 if(!Number.isInteger(n)||n<1||(n>STACK&&op!=='leather'&&op!=='dry'))return;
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
// Shared station buttons operate on the same inventory as the individual slots.
function stationInputs(p){
 if(p.k==='furnace')return {miron:p.ore|0,log:p.logs|0,alog:p.alogs|0};
 if(p.k==='rack')return {hide:tanCount(p)};
 if(p.k==='dry'){
  const counts={raw:0,fish:0};
  for(const h of p.hang||[])counts[h.k]++;
  return counts}
 return {}}
function stationStatus(label,phase='idle'){
 return '<div class="stationStatus '+phase+'" role="status">'+label+'</div>'}
// Compare actual stack sizes after inventory sync, including split stacks.
function collectionSlots(){
 return [P.slots,P.bag].map((slots,row)=>slots.map((id,i)=>[id,id?slotN(row?'bag':'hb',i):0]))}
function collectionFeedback(before,wanted){
 let received=0;
 collectionSlots().forEach((slots,row)=>slots.forEach(([id,n],i)=>{
  const [prev,old]=before[row][i]||[],added=n-(prev===id?old:0);
  if(!id||added<=0)return;
  received+=added;
  const root=row?'cBag':'hotbar';
  $(root).querySelector('[data-iv][data-i="'+i+'"]')?.classList.add('justReady')}));
 if(received&&received<wanted)packFull()}
function collectOutput(d,all){
 const p=CFIRE;if(!p)return;
 const total=d.rackOut?p[d.rackOut==='leather'?'lth':dryField[d.rackOut]]:readyCount(p);
 if(!total)return;
 const wanted=all?total:1,before=collectionSlots(),pending=NET.claim;
 if(d.collectDry)returnStationItems('collectDry',all);
 else if(d.rackOut)rackCollect(d.rackOut,all);
 else if(d.take)fireTake(p,all);
 else{
  const n=Math.min(room('ingot'),wanted);
  if(n)forgeAction('ingot','ingot',n);else packFull()}
 // Guests receive the actual inventory credit with the host receipt.
 if(NET.claim&&NET.claim!==pending)NET.claim.collectWanted=wanted;
 else collectionFeedback(before,wanted)}
function collectLabel(n){return n?'Collect '+n:'Collect'}
function stationButtons(p,collect,ready){
 const loaded=Object.values(stationInputs(p)).some(n=>n>0);
 return '<div class="stationButtons"><button class="sq" data-station-clear="1" '+(loaded?'':'disabled')+'>Clear</button>'+
  '<button class="sq collect" data-collect-button="1" '+collect+' '+(ready?'':'disabled')+'>'+collectLabel(ready)+'</button></div>'}
// Reserve each empty slot only once when several item types come back together.
function stationSpace(counts,all){
 let free=P.bag.filter(x=>!x).length+P.slots.filter(x=>!x).length;
 const space={};
 for(const [k,count] of Object.entries(counts)){
  const partial=Math.max(0,occOf(k)*STACK-(P.inv[k]||0));
  const n=Math.min(count,partial+free*STACK,all?Infinity:1);
  if(n>0){
   space[k]=n;if(!all)break;
   free-=Math.ceil(Math.max(0,n-partial)/STACK)}}
 return space}
function stationReturn(p,op,space){
 if(!space)return;
 if(op==='collectDry'&&p.k==='dry'){
  const items={};
  for(const [k,field] of Object.entries(dryField)){
   const n=Math.min(p[field]|0,space[k]);
   if(Number.isInteger(n)&&n>0){items[k]=n;p[field]-=n}}
  if(Object.keys(items).length)return items;
  return}
 if(op!=='clearStation')return;
 const items={};
 for(const [k,n] of Object.entries(stationInputs(p)))if(n>0){
  if(!(space[k]>=n))return;
  items[k]=n}
 if(!Object.keys(items).length)return;
 if(p.k==='furnace')p.ore=p.logs=p.alogs=0;
 else if(p.k==='rack')p.hides=p.tt=0;
 else p.hang=[];
 return items}
function returnStationItems(op,all=true){
 const p=CFIRE;if(!p||!hasProp(p)||state!=='craft'||p.k!==craftMode)return;
 const clear=op==='clearStation',counts=clear?stationInputs(p):{jerky:p.dm|0,dfish:p.df|0};
 if(!Object.values(counts).some(n=>n>0))return;
 const space=stationSpace(counts,all);
 if(!Object.keys(space).length||clear&&Object.entries(counts).some(([k,n])=>n>(space[k]||0))){packFull();return}
 if(netClaim(op,p,{space}))return;
 const items=stationReturn(p,op,space);if(!items)return;
 for(const [k,n] of Object.entries(items)){P.inv[k]=(P.inv[k]||0)+n;gainText(k,n)}
 netDirty(p);pickSnd();updInv()}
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
function rackCollect(k,all=true){
 const count=k==='leather'?CFIRE.lth:CFIRE[dryField[k]],space=room(k);
 if(!space){packFull();return}
 if(count)rackAction(k==='leather'?'leather':'dry',{k,n:Math.min(count,space,all?Infinity:1),space})}
function stationPick(k,mode){
 if(!k||!stationAccepts(k))return;
 if(craftMode==='rack'){
  const roomLeft=TAN_CAP-tanCount(CFIRE);
  if(!roomLeft){toast('Rack full');return}
  const n=Math.min(invN('hide'),mode==='all'?roomLeft:1);
  if(n)rackAction('tan',{k:'hide',n});
  return}
 if(craftMode==='furnace'){loadForge(k,mode);return}
 if(craftMode!=='dry'||!CFIRE)return;
 const free=dryingSlots(CFIRE).flatMap((h,i)=>h?[]:[i]);
 if(!free.length){toast('Rack full');return}
 const n=stackAmount(Math.min(invN(k),free.length),mode);
 if(n)rackAction('hang',{k,n,slots:free.slice(0,n)})}
function stationAccepts(k){
 if(!k||state!=='craft')return true;
 if(craftMode==='bench')return benchSlot(k)>=0;
 if(craftMode==='rack')return k==='hide';
 if(craftMode==='dry')return k==='fish'||k==='raw';
 if(isFireLog(k))return true;
 if(craftMode==='furnace')return k==='miron';
 return cookItems.has(k==='flask'?'water':k)}
function rackSig(r){
 return r.k==='dry'?[r.dm,r.df,...dryingSlots(r).map(h=>h?.k)].join('|'):[r.hides,r.lth].join('|')}
function rackProgress(){
 const r=CFIRE;
 if(r.k==='dry'){
  let next=DRY_T;
  for(const h of r.hang||[]){
   next=Math.min(next,DRY_T-h.t);
   const el=$('hookTime'+h.i);if(el)el.style.width=h.t*100/DRY_T+'%'}
  if(r.hang?.length)$('dryTime').textContent=stationTime(next)}
 else if(tanCount(r)){
  $('tanTime').textContent=stationTime(TAN_T-(r.tt||0));
  $('tanBar').style.width=(r.tt||0)*100/TAN_T+'%'}}
function rackOutput(k,n){
 return '<button data-rack-out="'+k+'" class="hs '+(n?'res ok':'e')+'" aria-label="Collect '+NAMES[k]+'" '+(n?'':'disabled')+'>'+(n?hsIcon(k)+'<span class="n">'+n+'</span>':'')+'</button>'}
function renderTanning(r){
 const n=tanCount(r);
 $('cdLbl').textContent='Tanning rack';
 $('cDet').innerHTML='<div class="tanFlow">'+
  '<span>Hide</span><span id="tanTime"></span><span>Leather</span>'+
  '<button class="hs traySlot '+(n?'':'ghost')+'" data-ingredient="0" aria-label="Return hide" '+(n?'':'disabled')+'>'+hsIcon('hide')+
  '<span class="n">'+n+'/'+TAN_CAP+'</span></button>'+
  '<div class="stoneArrow" aria-hidden="true"><i><b id="tanBar"></b></i></div>'+rackOutput('leather',r.lth)+
  stationButtons(r,'data-rack-out="leather"',r.lth)+
  stationStatus(n?'Tanning hide':r.lth?'Leather ready':'Add hide',n?'active':r.lth?'done':'idle')+'</div>'}
function renderRack(){
 const r=CFIRE;
 if(r.k==='rack')renderTanning(r);
 else renderDrying(r);
 fuelLoop.sig=rackSig(r);rackProgress()}
function renderDrying(r){
 const busy=r.hang?.length||0;
 $('cdLbl').textContent='Drying rack';
 const hooks='<div class="hooks">'+dryingSlots(r).map((h,i)=>'<button class="hs" '+(h?'data-retrieve="'+i+'" aria-label="Remove '+NAMES[h.k]+'"':'disabled')+'>'+
  (h?hsIcon(h.k)+'<i class="db"><b id="hookTime'+i+'"></b></i>':'')+'</button>').join('')+'</div>';
 const ready=Object.keys(dryField).filter(k=>r[dryField[k]]>0);
 const time=busy?'<span>Next in <span id="dryTime"></span></span>':'';
 const status=busy?'Drying '+[...new Set(r.hang.map(h=>h.k==='raw'?'meat':'fish'))].sort().join(' and '):ready.length?'Dried food ready':'Add meat or fish';
 $('cDet').innerHTML='<div class="dryFlow">'+hooks+
  '<div class="dryReady">'+time+ready.map(k=>rackOutput(k,r[dryField[k]])).join('')+'</div>'+
  stationStatus(status,busy?'active':ready.length?'done':'idle')+
  stationButtons(r,'data-collect-dry="1"',ready.reduce((n,k)=>n+r[dryField[k]],0))+'</div>'}
function retrieveRack(id,mode){
 const h=craftMode==='dry'?dryingSlots(CFIRE)[+id]:null;
 if(!h&&craftMode!=='rack')return;
 const k=h?h.k:id;
 if(!room(k)){packFull();return}
 const space=room(k),n=h?1:stackAmount(Math.min(space,tanCount(CFIRE)),mode);
 rackAction(h?'unhang':'untan',{k,i:+id,n,space})}
/* ----
