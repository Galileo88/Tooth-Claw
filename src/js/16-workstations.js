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
function rackCollect(k,all=true){
 const count=k==='leather'?CFIRE.lth:CFIRE[dryField[k]],space=room(k);
 if(!space){packFull();return}
 if(count)rackAction(k==='leather'?'leather':'dry',{k,n:Math.min(count,space,all?STACK:1),space})}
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
  '<span>Raw hide</span><span id="tanTime">'+(n?'':stationTime(TAN_T))+'</span><span>Leather</span>'+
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
 const busy=r.hang?.length||0;
 $('cdLbl').textContent='Drying rack';
 const hooks='<div class="hooks">'+dryingSlots(r).map((h,i)=>'<button class="hs" '+(h?'data-retrieve="'+i+'" aria-label="Remove '+NAMES[h.k]+'"':'disabled')+'>'+
  (h?hsIcon(h.k)+'<i class="db"><b id="hookTime'+i+'"></b></i>':'')+'</button>').join('')+'</div>';
 const ready=Object.keys(dryField).filter(k=>r[dryField[k]]>0);
 const time=busy?'Next in <span id="dryTime"></span>':stationTime(DRY_T)+' per piece';
 $('cDet').innerHTML='<div class="dryFlow">'+hooks+
  '<div>'+busy+' / '+DRY_N+' hooks &middot; '+time+'</div>'+
  '<div class="dryReady">'+(ready.length?'Ready '+ready.map(k=>rackOutput(k,r[dryField[k]])).join(''):busy?'Tap a hook to take food back.':'')+'</div>'+
  '<div>Tap raw meat or fish in your bag.<br>Hold to fill the rack.</div></div>'}
function retrieveRack(id,mode){
 const h=craftMode==='dry'?dryingSlots(CFIRE)[+id]:null;
 if(!h&&craftMode!=='rack')return;
 const k=h?h.k:id;
 if(!room(k)){packFull();return}
 const space=room(k),n=h?1:stackAmount(Math.min(space,tanCount(CFIRE)),mode);
 rackAction(h?'unhang':'untan',{k,i:+id,n,space})}
/* ----
