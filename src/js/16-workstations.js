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
 netDirty(r);stationResult(op);
 for(const [k,n] of Object.entries(delta))if(n>0)give(k,n);else P.inv[k]+=n;
 pickSnd();updInv()}
function rackCollect(k){
 const count=k==='leather'?CFIRE.lth:CFIRE[dryField[k]],space=room(k);
 if(!space){packFull();return}
 if(count)rackAction(k==='leather'?'leather':'dry',{k,n:Math.min(count,space,STACK),space})}
function rackPick(w,v,k,mode){
 if(!k)return;
 if(!stationAccepts(k)){ivPick=null;trayRefresh();return}
 const target=ivPick?.w==='ingredient'?ivPick.v:null;
 ivPick=ivPick?.w===w&&ivPick.v===v?null:{w,v,mode};
 if(target!=null)rackSlot(target,mode);else trayRefresh()}
function rackDistribute(source,indices,mode){
 const r=CFIRE,k=ivGet(source.w,source.v),i=indices.at(-1);
 const amount=stackAmount(slotN(source.w,source.v),mode||source.mode);
 if(!amount||!stationAccepts(k)){toast(r.k==='dry'?'Choose meat or fish':'Choose hide or fur');return}
 if(r.k==='rack'){
  if(k!==(i?'fur':'hide')){toast('Use the matching slot');return}
  const n=Math.min(amount,8-tanCount(r));
  if(n>0)rackAction('tan',{k,n});else toast('Rack full');
  return}
 const free=dryingSlots(r),targets=[...new Set(indices)].filter(j=>free[j]===null);
 if(!targets.length){toast('Choose an empty hook');return}
 if(indices.length===1)for(let d=1;d<DRY_N;d++){
  const j=(i+d)%DRY_N;if(!free[j])targets.push(j)}
 const slots=targets.slice(0,amount);
 rackAction('hang',{k,n:slots.length,slots})}
function rackSlot(i,mode){
 if(ivPick&&isPack(ivPick.w)){rackDistribute(ivPick,[i],mode);return}
 const r=CFIRE,dry=r.k==='dry',entry=dry?dryingSlots(r)[i]:null;
 const k=dry?entry?.k:i?'fur':'hide',count=dry?+!!entry:(i?r.fur:r.hides)|0;
 if(!count){
  ivPick=ivPick?.w==='ingredient'&&ivPick.v===i?null:{w:'ingredient',v:i};trayRefresh();return}
 const space=room(k);if(!space){packFull();return}
 rackAction(dry?'unhang':'untan',{k,i,n:Math.min(space,stackAmount(count,mode)),space})}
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
 const r=CFIRE,dry=r.k==='dry';
 const input=(k,n,i,active=false)=>{
  const title=(k?NAMES[k]:'Meat or fish')+(n?' (tap to remove)':'');
  const picked=ivPick?.w==='ingredient'&&ivPick.v===i;
  return '<button data-ingredient="'+i+'" class="hs traySlot'+(!n?' ghost':'')+(picked?' pk':'')+'" title="'+title+'" aria-label="'+title+'">'+
   (k?hsIcon(k):'+')+(n&&!dry?'<span class="n">'+n+'</span>':'')+
   (active?'<span class="db"><b id="hookTime'+i+'"></b></span>':'')+'</button>'};
 const out=(k,n)=>'<button data-rack-out="'+k+'" class="hs res '+(n?'ok':'ghost')+'" title="'+NAMES[k]+'" aria-label="Collect '+NAMES[k]+'" '+(n?'':'disabled')+'>'+hsIcon(k)+(n?'<span class="n">'+n+'</span>':'')+'</button>';
 $('cdLbl').textContent=dry?'Drying rack':'Tanning rack';
 const active=tanKind(r);
 $('cDet').innerHTML=dry?
  '<div class="hooks">'+dryingSlots(r).map((h,i)=>input(h?.k,h?1:0,i,!!h)).join('')+'</div><div>Raw meat or fish</div><div class="rackRow">'+out('jerky',r.dm)+out('dfish',r.df)+'</div><div>Jerky &amp; dried fish</div>':
  '<div class="rackRow">'+input('hide',r.hides,0)+input('fur',r.fur,1)+'</div><div>Hide &amp; fur ('+tanCount(r)+'/8)</div><div class="fb"><p>'+(active?NAMES[active]+' &middot; <span id="tanTime"></span>':'Curing')+'</p><i><b id="tanBar" style="width:0"></b></i></div><div class="rackRow">'+out('leather',r.lth)+'</div><div>Leather</div>';
 fuelLoop.sig=rackSig(r);rackProgress()}
/* ----
