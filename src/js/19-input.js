------ input ---------- */
addEventListener('keydown',e=>{if(EDIT)return;if(state==='ending'){endKey(e);return}if(state==='tablet'){if(TB&&/^Arrow/.test(e.code)){e.preventDefault();TB.gx=TB.gy=null;TB.vx=TB.vy=0;TB.ry+=e.code==='ArrowLeft'?-12:e.code==='ArrowRight'?12:0;TB.rx+=e.code==='ArrowUp'?10:e.code==='ArrowDown'?-10:0;return}if(!e.repeat){if(/^(Enter|NumpadEnter|Space|KeyE|KeyF)$/.test(e.code)){e.preventDefault();tabTurn()}else if(/^(Escape|KeyQ|Tab|KeyP|Backspace)$/.test(e.code)){e.preventDefault();tabClose()}}return}if(state==='name'){if(e.target!==$('nmIn')){if(e.code==='Enter'){e.preventDefault();nameDone(1)}else if(e.code==='Escape'){e.preventDefault();nameDone(0)}}return}if(e.code==='F3'||e.code==='Backquote'){e.preventDefault();if(!e.repeat)prfToggle();return}if(e.code==='F4'){e.preventDefault();if(!e.repeat)saveLog();return}keys[e.code]=true;if(inMode==='pad')setMode('kb');if((e.code==='ShiftLeft'||e.code==='ShiftRight')&&!e.repeat&&state==='play'&&P&&P.riding)rowToggle();
 if(MENU&&$(MENU).classList.contains('on')&&/^(Arrow(Up|Down|Left|Right)|Key[WASDPQE]|Enter|NumpadEnter|Space|Escape|Tab)$/.test(e.code)){const c=e.code;e.preventDefault();if(e.repeat&&/Enter|Space|Escape|KeyP/.test(c))return;
  if(/Enter|Space/.test(c)){if(MF)MF.click()}else if(c==='Escape'||c==='KeyP')menuEsc();else if(MENU==='options'&&OPT_TAB==='ctl'&&(c==='KeyQ'||c==='KeyE'||c==='Tab'))ctlTab(c==='KeyQ'||e.shiftKey?-1:1);else if(/Arrow|Key[WASD]/.test(c))menuNav(/Left|KeyA/.test(c)?-1:/Right|KeyD/.test(c)?1:0,/Up|KeyW/.test(c)?-1:/Down|KeyS/.test(c)?1:0);return}
 if(state==='play'&&/^Digit[1-8]$/.test(e.code))selectIdx(+e.code.slice(5)-1);
 if(state==='bag'&&/^(Enter|NumpadEnter|Space)$/.test(e.code)&&e.target.closest?.('#mCraft [data-result],#mCraft [data-ingredient]')){e.preventDefault();if(!e.repeat)beginResult(e.target.closest('button'),e.code)}
 else if(e.code==='Space'&&state!=='craft'){if(state==='play'){if(!e.repeat){if(placing)actQ=true;else jumpQ=true}e.preventDefault()}}
 else if(state==='craft'&&/^(Arrow(Up|Down|Left|Right)|Key[WASDQE]|Tab|Enter|NumpadEnter|Space)$/.test(e.code)){const c=e.code;e.preventDefault();if(/Enter|Space/.test(c)){if(!e.repeat){const el=craftNav(0,0);if(isTrayControl(el))beginResult(el,c);else useCraftFocus()}}else if(c==='KeyQ')craftTab(-1);else if(c==='KeyE'||c==='Tab')craftTab(e.shiftKey?-1:1);else craftNav(/Left|KeyA/.test(c)?-1:/Right|KeyD/.test(c)?1:0,/Up|KeyW/.test(c)?-1:/Down|KeyS/.test(c)?1:0);
  UNAV.el?.focus({preventScroll:true})}
 else if(state==='map'&&e.code==='Tab'){e.preventDefault();if(!e.repeat)mapTabStep()}
 else if(state==='map'&&mapTab==='journal'&&/^(Enter|NumpadEnter|Space|KeyT)$/.test(e.code)){e.preventDefault();if(!e.repeat)jrTurn()}
 else if(state==='map'&&mapTab==='journal'&&/^(KeyQ|KeyE|Arrow(Up|Down|Left|Right)|Key[WASD])$/.test(e.code)){e.preventDefault();const c=e.code;if(c==='KeyQ')jrStepCat(-1);else if(c==='KeyE')jrStepCat(1);else jrMove(/Left|KeyA/.test(c)?-1:/Right|KeyD/.test(c)?1:0,/Up|KeyW/.test(c)?-1:/Down|KeyS/.test(c)?1:0)}
 else if(state==='map'&&/^(Equal|NumpadAdd|Minus|NumpadSubtract|Arrow(Up|Down|Left|Right)|Key[WASD])$/.test(e.code)){const c=e.code;if(c==='Equal'||c==='NumpadAdd')mapZoom(1.6);else if(c==='Minus'||c==='NumpadSubtract')mapZoom(1/1.6);else{const r=BMS()*.12;mapPan(/Left|KeyA/.test(c)?r:/Right|KeyD/.test(c)?-r:0,/Up|KeyW/.test(c)?r:/Down|KeyS/.test(c)?-r:0)}e.preventDefault()}
 else if(e.code==='KeyI')state==='bag'?closeBag():openBag();else if(e.code==='KeyM')state==='map'?closeMap():openMap();else if(e.code==='KeyJ'){if(state==='map')mapTab==='journal'?closeMap():(nSnd('ui_switch_tabs',.4),setMapTab('journal'));else openMap('journal')}else if(e.code==='KeyZ'){if(state==='play'&&!e.repeat)zoomStep()}else if(e.code==='KeyV'){if(!e.repeat)camTog()}else if(e.code==='KeyF'&&state==='play'){if(!e.repeat)actQ=true}else if(e.code==='KeyR'){const d=placing||e.repeat?null:petBy();d?petFlip(d):rotatePlace()}else if(e.code==='KeyT'){const d=e.repeat?null:petBy();if(d){e.preventDefault();nameCompy(d)}}else if(e.code==='KeyH'){const d=e.repeat?null:petBy();if(d)petHomeTap(d)}else if(e.code==='KeyC')placing?endPlace():state==='craft'?closeCraft():state==='bag'?closeBag():openBag();
 else if(e.code==='Escape'&&placing)endPlace();
 else if(e.code==='Escape'&&state==='craft'&&ivPick){ivPick=null;updInv()}
 else if(e.code==='KeyP'||e.code==='Escape')state==='map'?closeMap():state==='pause'?resume():state==='craft'?closeCraft():state==='bag'?closeBag():pause();
 if(e.code.startsWith('Arrow')&&state==='play')e.preventDefault()});
addEventListener('keyup',e=>{keys[e.code]=false;endResult(e.code,true)});
addEventListener('blur',()=>{for(const k in keys)keys[k]=false;actHeld=false;mouseL=false;yawDrag=null;document.body.classList.remove('spin');pause()});
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
cv.addEventListener('contextmenu',e=>e.preventDefault());
let JRS=0,whT=0;cv.addEventListener('wheel',e=>{if(state!=='play')return;e.preventDefault();const t=performance.now();if(t-whT<70)return;whT=t;selStep(e.deltaY>0?1:-1)},{passive:false});
$('hotbar').addEventListener('click',e=>{if(state==='bag')return;const b=e.target.closest('.hs');if(b){selectIdx(+b.dataset.i);b.blur()}});
$('bBag').addEventListener('click',e=>{openBag();e.currentTarget.blur()});$('bBagD').addEventListener('click',e=>{openBag();e.currentTarget.blur()});$('ivClose').addEventListener('click',closeBag);
$('compass').addEventListener('pointerdown',()=>{const t=performance.now();DBG.taps=DBG.taps.filter(x=>t-x<4000);DBG.taps.push(t);if(DBG.taps.length>=5){DBG.taps=[];DBG.on=!DBG.on;toast(DBG.on?'Animal markers on (tap the compass 5 times to hide)':'Animal markers off')}});
{const box=$('bag'),down=e=>{const item=e.target.closest('[data-iv]');
 const bench=state==='craft'&&craftMode==='bench';
 if(!bench&&(state==='bag'||state==='craft')&&e.button===0&&!e.shiftKey&&item&&isTrayControl(item)){
  e.preventDefault();if(e.isPrimary)beginResult(item,e.pointerId);return}
 if(state==='craft'){const el=item;if(el&&e.button===0){e.preventDefault();
   if(!e.shiftKey){if(!e.isPrimary)return;const k=ivGet(el.dataset.iv,+el.dataset.i);if(!k)return;
    dragOn(el,e);DRG.food=k;DRG.w=el.dataset.iv;DRG.v=+el.dataset.i;DRG.pointer=e.pointerId;DRG.time=performance.now();
    if(bench&&isTrayControl(el))beginResult(el,e.pointerId)}
   else craftSlot(el,e.shiftKey)}return}if(state!=='bag'||e.button!==0)return;const el=e.target.closest('[data-iv]');if(!el)return;e.preventDefault();if(e.shiftKey&&e.button===0){ivDrag=null;quickMove(el);return}const had=!!ivPick&&!ivPick.carry;bagTap(el);ivDrag=!had&&ivPick?{w:el.dataset.iv,i:el.dataset.i}:null;if(ivDrag){dragOn(el,e);DRG.time=performance.now()}};
 box.addEventListener('pointerdown',down);$('hotbar').addEventListener('pointerdown',down);$('cBag').addEventListener('pointerdown',down);
 /* drag: let go over another slot to drop it there */
 addEventListener('pointerup',e=>{const g=DRG;if(g&&g.food){
   if(e.pointerId!==g.pointer)return;endResult(g.pointer);dragOff();if(state!=='craft')return;
   const target=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-ingredient]');
   const mode=dragAmount(g);
   if(target)distributeTray({w:g.w,v:g.v},[+target.dataset.ingredient],mode);else if(!g.mv)craftSlot({dataset:{iv:g.w,i:g.v}},false,mode);
   return}
  dragOff();if(state!=='bag'||!ivDrag||!ivPick)return;const d=ivDrag;ivDrag=null;const t=document.elementFromPoint(e.clientX,e.clientY),el=t&&t.closest('[data-iv]');
  const slot=t?.closest('#mCraft [data-ingredient]');if(slot){distributeTray(ivPick,[+slot.dataset.ingredient],dragAmount(g));return}
  if(el&&!(el.dataset.iv===d.w&&el.dataset.i===d.i))bagTap(el,undefined,true);
  /* dragged off and let go over nothing: it goes back where it was (a tap without moving still picks it, to tap where it goes) */
  else if(!el&&g&&g.mv){ivPick=null;renderBag()}});
 addEventListener('pointercancel',()=>{if(DRG){dragOff();ivDrag=null}});
 addEventListener('pointermove',e=>{if(!DRG||(DRG.food&&DRG.pointer!==e.pointerId))return;const g=DRG;g.g.style.left=e.clientX+'px';g.g.style.top=e.clientY+'px';if(!g.mv&&Math.hypot(e.clientX-g.x0,e.clientY-g.y0)>6){g.mv=1;if(g.food)endResult(g.pointer)}
  const t=document.elementFromPoint(e.clientX,e.clientY),el=t&&t.closest(g.food?'[data-ingredient]':'#bag [data-iv],#hotbar [data-iv],#mCraft [data-ingredient]');
  if(g.ov!==el){g.overAt=performance.now();if(g.ov)g.ov.classList.remove('dov');g.ov=el;if(el&&!el.classList.contains('pk'))el.classList.add('dov')}});
 box.addEventListener('click',e=>{if(e.target===box&&state==='bag')closeBag()})}
cv.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse'){if((state==='play'||state==='craft')&&!yawDrag){yawDrag={id:e.pointerId,x:e.clientX,t:1};try{cv.setPointerCapture(e.pointerId)}catch(_){}P.turnTip=1;e.preventDefault()}return}if(inMode==='pad')setMode('kb');if(e.button===0&&state==='play')actQ=true;
 if(e.button===2&&state==='play'){yawDrag={id:e.pointerId,x:e.clientX};try{cv.setPointerCapture(e.pointerId)}catch(_){}document.body.classList.add('spin');e.preventDefault()}});
cv.addEventListener('pointermove',e=>{if(!yawDrag||e.pointerId!==yawDrag.id)return;yawT+=(e.clientX-yawDrag.x)*(yawDrag.t?.0082:.0075);yawDrag.x=e.clientX});
const spinEnd=e=>{if(yawDrag&&e.pointerId===yawDrag.id){yawDrag=null;document.body.classList.remove('spin')}};cv.addEventListener('pointerup',spinEnd);cv.addEventListener('pointercancel',spinEnd);
/* a drag must always end when its finger (or button) lifts, wherever that happens: lifted over a HUD button or a menu
   that opened mid-drag, or the canvas losing hold of it (iOS interrupting a touch). Otherwise the stale drag stayed
   set and every later drag was ignored: the camera could no longer be turned */
addEventListener('pointerup',spinEnd,true);addEventListener('pointercancel',spinEnd,true);cv.addEventListener('lostpointercapture',spinEnd);
const pad=$('pad'),base=$('base'),knob=$('knob');let padId=null,bx=0,by=0,padM=52;
/* the stick moves by transform, not left/top: on iPhone moving it by left/top left thin lines of old picture behind (dg309) */
const stickAt=(el,x,y)=>{el.style.transform=`translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)`};
function homeStick(){const r=pad.getBoundingClientRect(),m=innerHeight<=520?78:100;bx=Math.min(m,r.width/2);by=r.height-m;stickAt(base,bx,by);stickAt(knob,bx,by);base.style.opacity=knob.style.opacity=.55}
pad.addEventListener('pointerdown',e=>{padId=e.pointerId;pad.setPointerCapture(e.pointerId);const r=pad.getBoundingClientRect();bx=e.clientX-r.left;by=e.clientY-r.top;padM=Math.min(52,(base.offsetWidth||96)*.55);
 stickAt(base,bx,by);stickAt(knob,bx,by);base.style.opacity=knob.style.opacity=1;joy.on=true;joy.x=joy.y=0;e.preventDefault()});
pad.addEventListener('pointermove',e=>{if(e.pointerId!==padId)return;const r=pad.getBoundingClientRect();let dx=e.clientX-r.left-bx,dy=e.clientY-r.top-by;const q=Math.hypot(dx,dy),M=padM;
 /* a thumb slid past the ring takes the ring along, so the way back answers at once instead of after sliding all the way in again */
 if(q>M){bx+=dx*(1-M/q);by+=dy*(1-M/q);dx*=M/q;dy*=M/q;stickAt(base,bx,by)}stickAt(knob,bx+dx,by+dy);joy.x=dx/M;joy.y=dy/M});
const padEnd=e=>{if(e.pointerId!==padId)return;padId=null;joy.on=false;joy.x=joy.y=0;homeStick()};
pad.addEventListener('pointerup',padEnd);pad.addEventListener('pointercancel',padEnd);
cv.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&e.button===0)mouseL=true});addEventListener('pointerup',e=>{if(e.button===0)mouseL=false});
const bAct=$('bAct');bAct.addEventListener('pointerdown',e=>{e.preventDefault();actHeld=true;actQ=true;bAct.classList.add('on')});
for(const ev of['pointerup','pointercancel','pointerleave'])bAct.addEventListener(ev,()=>{actHeld=false;bAct.classList.remove('on')});
/* a screen the button opens comes up under the finger still on it: lifting that finger isn't a tap on the screen (some phones took it
   for one on the dark round it, and closed it again) */
{let on=null;addEventListener('pointerdown',e=>{on=e.target},true);
 addEventListener('click',e=>{if(on&&bAct.contains(on)&&!bAct.contains(e.target)&&e.pointerType!=='mouse'&&e.detail){e.stopImmediatePropagation();e.preventDefault()}},true)}
$('bRun').addEventListener('pointerdown',e=>{e.preventDefault();const d=petBy();if(d)petFlip(d);else if(state==='play'&&P&&P.riding)rowToggle();else if(state==='play'&&P&&onWings()&&!P.fly)qzFly();else setRun(!runOn)});
let infoD=null;/* (the panel opens as the finger lifts, or the same tap would press what's in it) */
$('bJump').addEventListener('pointerdown',e=>{e.preventDefault();infoD=petBy();if(!infoD&&state==='play')jumpQ=true});
$('bJump').addEventListener('click',e=>{if(infoD&&petBy()===infoD)nameCompy(infoD);infoD=null;e.currentTarget.blur()});
/* the Rotate button only shows while placing a wall; food is eaten by selecting it and pressing Use */
$('bEat').addEventListener('click',e=>{const d=petBy();if(placing)rotatePlace();else if(d)petHomeTap(d);e.currentTarget.blur()});
$('bCraft').addEventListener('click',e=>{placing?endPlace():openBag();e.currentTarget.blur()});
$('bPause').addEventListener('click',e=>{pause();e.currentTarget.blur()});$('bTurn').addEventListener('click',e=>{yawT+=PI/4;e.currentTarget.blur()});
$('cClose').addEventListener('click',closeCraft);$('mClose').addEventListener('click',closeMap);$('mapov').addEventListener('click',e=>{if(e.target.id==='mapov'&&!MZ.moved)closeMap()});
$('mzIn').addEventListener('click',e=>{mapZoom(1.6);e.currentTarget.blur()});$('mzOut').addEventListener('click',e=>{mapZoom(1/1.6);e.currentTarget.blur()});
{const bm=$('bigmap');
 bm.addEventListener('pointerdown',e=>{MZ.ptr.set(e.pointerId,[e.clientX,e.clientY]);MZ.moved=0;try{bm.setPointerCapture(e.pointerId)}catch(_){}
  if(MZ.ptr.size===2){const[a,b]=[...MZ.ptr.values()];MZ.pd=Math.hypot(a[0]-b[0],a[1]-b[1]);MZ.mx=(a[0]+b[0])/2;MZ.my=(a[1]+b[1])/2}e.preventDefault()});
 bm.addEventListener('pointermove',e=>{const q=MZ.ptr.get(e.pointerId);if(!q)return;const dx=e.clientX-q[0],dy=e.clientY-q[1];MZ.ptr.set(e.pointerId,[e.clientX,e.clientY]);
  if(MZ.ptr.size===1){MZ.moved+=Math.abs(dx)+Math.abs(dy);mapPan(dx,dy)}
  else if(MZ.ptr.size===2){const[a,b]=[...MZ.ptr.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]),mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2;MZ.moved+=99;
   if(MZ.pd>0)mapZoom(d/MZ.pd);MZ.pd=d;MZ.mx=mx;MZ.my=my}});
 const up=e=>{MZ.ptr.delete(e.pointerId);if(MZ.ptr.size<2)MZ.pd=0;if(MZ.ptr.size===1){const[a]=[...MZ.ptr.values()];MZ.mx=a[0];MZ.my=a[1]}};
 bm.addEventListener('pointerup',up);bm.addEventListener('pointercancel',up);
 bm.addEventListener('wheel',e=>{e.preventDefault();mapZoom(Math.exp(-e.deltaY*.0015))},{passive:false});
 bm.addEventListener('dblclick',e=>mapZoom(2))}$('resume').addEventListener('click',resume);for(const b of document.querySelectorAll('#mTabs .tab'))b.addEventListener('click',()=>{if(mapTab!==b.dataset.mt){nSnd('ui_switch_tabs',.4);setMapTab(b.dataset.mt)}});
$('jrnl').addEventListener('click',e=>{const c=e.target.closest('[data-jc]'),g=e.target.closest('[data-je]');if(c&&c.dataset.jc!==jrCat){jrCat=c.dataset.jc;jrSel=null;jrDirty=1;nSnd('ui_switch_tabs',.4);jrRender()}else if(g){jrPick(g.dataset.je);nSnd('ui_click',.3)}});
$('nmOk').addEventListener('click',()=>nameDone(1));
document.getElementById('nmMode').addEventListener('click',e=>{const b=e.target.closest('[data-m]');if(!b||b.disabled||!NM)return;NM.mode=b.dataset.m;NM.set=NM.mode==='stay'&&homeBtn(NM.p)==='set';uiSnd('click');nameDone(1)});$('nmFree').addEventListener('click',()=>nmFree());$('nmSad').addEventListener('click',()=>nmSaddle());$('nmCancel').addEventListener('click',()=>nameDone(0));
$('nmIn').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();nameDone(1)}else if(e.key==='Escape'){e.preventDefault();nameDone(0)}e.stopPropagation()});
const TRAY_HOLD_MS=500;
const dragAmount=g=>g&&performance.now()-(g.overAt??g.time)>=TRAY_HOLD_MS?'all':undefined;
const isTrayControl=el=>el&&(el.dataset.meal||el.dataset.result||el.dataset.collectDry||el.dataset.rackOut||el.dataset.ingots||el.dataset.take||(state==='craft'&&isPack(el.dataset.iv)&&ivGet(el.dataset.iv,+el.dataset.i)&&stationAccepts(ivGet(el.dataset.iv,+el.dataset.i)))||el.dataset.ingredient!=null||
 (ivPick?.w==='ingredient'&&isPack(el.dataset.iv)));
function holdFocused(h){
 if(!h.el.isConnected||state!==h.state)return false;
 if(typeof h.id==='number')return true;
 return (h.id==='pad'||state==='craft'?UNAV.el:document.activeElement)===h.el}
function trayPress(el,all){
 const d=el.dataset;
 if(d.collectButton||d.take||d.collectDry)all=true;
 if(d.meal)selectMeal(d.meal,all);
 else if(d.result)confirmBatch(all);
 else if(d.collectDry||d.rackOut||d.take||d.ingots)collectOutput(d,all);
 else quantityPress(el,all?'all':undefined)}
let resultHold=null;
function endResult(id,activate=false){
 const h=resultHold;if(!h||id!==h.id)return;
 clearTimeout(h.timer);resultHold=null;h.el.classList.remove('holding');
 if(activate&&holdFocused(h)&&isTrayControl(h.el))trayPress(h.el,false)}
function beginResult(el,id){
 if(el.disabled)return;
 if(resultHold)endResult(resultHold.id);
 delete el.dataset.held;
 const h=resultHold={el,id,state};el.classList.add('holding');
 h.timer=setTimeout(()=>{
  if(resultHold!==h)return;
  endResult(id);
  if(!holdFocused(h)||!isTrayControl(el))return;
  if(typeof id==='number'){
   el.dataset.held='1';
   if(DRG?.food&&DRG.pointer===id)dragOff()}
  trayPress(el,true)},TRAY_HOLD_MS)}
for(const id of ['mCraft','cDet'])$(id).addEventListener('pointerdown',e=>{
 const el=e.target.closest('[data-meal],[data-result],[data-ingredient],[data-rack-out],[data-collect-dry],[data-ingots],[data-take]');
 if(el&&e.isPrimary&&e.button===0)beginResult(el,e.pointerId)});
addEventListener('pointermove',e=>{
 if(resultHold?.id===e.pointerId&&!resultHold.el.contains(document.elementFromPoint(e.clientX,e.clientY)))endResult(e.pointerId)});
for(const type of ['pointerup','pointercancel'])addEventListener(type,e=>endResult(e.pointerId,type==='pointerup'&&!!resultHold?.el.dataset.iv));
addEventListener('blur',()=>{if(resultHold)endResult(resultHold.id)});
function quantityPress(el,mode){
 if(el.dataset.ingredient!=null)tapIngredient(+el.dataset.ingredient,mode);
 else if(el.dataset.iv){if(state==='bag')bagTap(el,mode);else craftSlot(el,false,mode)}}
for(const id of ['bag','craft','hotbar']){
 $(id).addEventListener('contextmenu',e=>{if(state==='bag'||state==='craft')e.preventDefault()});
 $(id).addEventListener('pointerdown',e=>{
  if(e.button!==2||e.pointerType!=='mouse'||(state!=='bag'&&state!=='craft'))return;
  const el=e.target.closest('[data-iv],[data-ingredient]');if(!el)return;
  e.preventDefault();quantityPress(el,'one')})}
$('cRec').addEventListener('click',e=>{const t=e.target.closest('[data-t],[data-id]');if(!t)return;if(t.dataset.t!=null){const d=+t.dataset.t-cTab;if(d)craftTab(d)}else craftPick(t.dataset.id)});
$('cDet').addEventListener('click',e=>{const t=e.target.closest('button');if(!t||state!=='craft')return;
 const d=t.dataset;if(d.held)return;
 if(d.stationClear)returnStationItems('clearStation');
 else if(d.clearTray)clearTray();
 else if(d.meal)selectMeal(d.meal);
 else if(d.repair)repairTool(d.repair);
 else if(d.ingredient!=null)tapIngredient(+d.ingredient);
 else if(d.retrieve!=null)retrieveRack(d.retrieve);
 else if(isTrayControl(t))trayPress(t,false);
 });
$('craft').addEventListener('click',e=>{if(e.target===$('craft')&&state==='craft')closeCraft()});
function hcTap(t){if(t.dataset.held)return;if(t.dataset.clearTray){clearTray();return}if(t.dataset.result){confirmBatch();return}if(t.dataset.ingredient!=null){tapIngredient(+t.dataset.ingredient);return}if(t.dataset.hc){hcSel=t.dataset.hc;prefillRecipe();uiSnd('click');renderBag()}}
$('mCraft').addEventListener('click',e=>{const t=e.target.closest('[data-hc],[data-result],[data-ingredient],[data-clear-tray]');if(t)hcTap(t)});
/* turning the player: the arrows, or a drag across the portrait (an eighth of a turn every 28px) */
$('rotL').addEventListener('click',e=>{portTurn(1);e.currentTarget.blur()});$('rotR').addEventListener('click',e=>{portTurn(-1);e.currentTarget.blur()});
{const ch=$('mChar');let dg=null;ch.addEventListener('pointerdown',e=>{dg={id:e.pointerId,x:e.clientX,start:e.clientX,y:e.clientY,moved:false};try{ch.setPointerCapture(e.pointerId)}catch(_){}e.preventDefault()});
 ch.addEventListener('pointermove',e=>{if(!dg||e.pointerId!==dg.id)return;const dx=e.clientX-dg.x;if(Math.hypot(e.clientX-dg.start,e.clientY-dg.y)>8)dg.moved=true;if(Math.abs(dx)>=28){portTurn(dx>0?-1:1);dg.x=e.clientX}});
 const end=e=>{if(dg&&e.pointerId===dg.id){const tap=!dg.moved&&e.type==='pointerup';dg=null;if(tap)editOpen()}};ch.addEventListener('pointerup',end);ch.addEventListener('pointercancel',end)}
function setZoom(z){if(!ZOOMS.includes(z))return;ZOOM=z;try{localStorage.setItem('dinoIsleZoom',z)}catch(e){}resize();r3Resize()}
function zoomStep(){setZoom(ZOOMS[(ZOOMS.indexOf(ZOOM)+1)%ZOOMS.length]);toast('Zoom '+ZOOM+'x');uiSnd('click')}
/* ---------- gamepad (standard mapping) ---------- */
let inMode='kb';const GP={prev:[],lx:0,ly:0,rx:0,ry:0,act:false,run:false,g:null,seen:false,nd:'',ns:false,nt:0};
function setMode(m){if(inMode===m)return;inMode=m;document.body.classList.toggle('pad',m==='pad');if(m==='pad'&&document.body.classList.contains('touch'))setTouch(false);hudC.rc=null;if(state==='craft')craftNav(0,0);else if(state==='bag')bagNav(0,0)}
function rumble(s,w,ms){try{const a=GP.g&&GP.g.vibrationActuator;if(a&&inMode==='pad')a.playEffect('dual-rumble',{duration:ms,strongMagnitude:s,weakMagnitude:w})}catch(e){}}
function stk(x,y,d){const m=Math.hypot(x,y);if(m<d)return[0,0];const k=Math.min(1,(m-d)/(1-d))/m;return[x*k,y*k]}
/* ---------- the controller cursor. One set of rules for
   every screen: the menus (menuNav), the inventory (bagNav) and the bench and campfire (craftNav).
   - It remembers the thing it's on, not a place in a list, so a screen that redraws (a recipe picked, a tab changed,
     an item moved, the hotbar updating) keeps it on the same slot, or on the one nearest where it was if that's gone.
   - Up / down: the nearest row that way, then the button in it most nearly in line with where you started (so a short
     row, like New Game's Player, is never skipped, and down then up comes back to the same slot).
   - Left / right: along the same row. Only the inventory, bench and campfire may step across to the next column when
     nothing is level with you (their columns don't line up row for row); a menu never jumps rows sideways.
   - Nothing that way: it stays where it is. ---------- */
const UNAV={scr:'',el:null,key:'',x:0,y:0,ax:null,ay:null};
/* what a button is, so it can be found again after a redraw: its box's id and its own id or data- attributes */
function navKey(el){const c=el.parentElement&&el.parentElement.closest('[id]'),h=(c?c.id:'')+'>'+(el.id||'');let k=h;
 for(const a of el.attributes)if(a.name.startsWith('data-')&&a.name!=='data-tip')k+='|'+a.name+'='+a.value;return k===h?k+(el.textContent||'').trim().slice(0,30):k}
function navSet(el,keep){UNAV.el=el;UNAV.key=el?navKey(el):'';if(el){const r=el.getBoundingClientRect();UNAV.x=r.left+r.width/2;UNAV.y=r.top+r.height/2}if(!keep)UNAV.ax=UNAV.ay=null}
/* the button the cursor is on among L (this screen's buttons); a screen opened afresh starts on def */
function navCur(scr,L,def){if(UNAV.scr!==scr){UNAV.scr=scr;UNAV.el=null;UNAV.key=''}let el=null;
 if(UNAV.el&&L.includes(UNAV.el))el=UNAV.el;
 else if(UNAV.key){el=L.find(e=>navKey(e)===UNAV.key)||null;
  if(!el){let bd=1e9;for(const e of L){const r=e.getBoundingClientRect(),d=Math.hypot(r.left+r.width/2-UNAV.x,r.top+r.height/2-UNAV.y);if(d<bd){bd=d;el=e}}}}
 if(!el){el=typeof def==='function'?def():def;if(!el||!L.includes(el))el=L[0];UNAV.ax=UNAV.ay=null}
 navSet(el,1);return el}
/* the button to go to from cur, one step (dx,dy), or null. grid: sideways may cross to the next column */
function navStep(L,cur,dx,dy,grid){const a=cur.getBoundingClientRect(),V=!!dy,s=V?dy:dx,
  alo=V?a.top:a.left,ahi=V?a.bottom:a.right,clo0=V?a.left:a.top,chi0=V?a.right:a.bottom,asz=V?a.width:a.height,
  anc=V?(UNAV.ax!=null?UNAV.ax:(a.left+a.right)/2):(UNAV.ay!=null?UNAV.ay:(a.top+a.bottom)/2),C=[];
 for(const el of L){if(el===cur)continue;const r=el.getBoundingClientRect();if(!r.width||!r.height)continue;
  const lo=V?r.top:r.left,hi=V?r.bottom:r.right;
  /* it has to lie that way: both its edges past ours */
  if(s>0?(lo<alo+4||hi<ahi+4):(hi>ahi-4||lo>alo-4))continue;
  const gap=Math.max(0,s>0?lo-ahi:alo-hi),clo=V?r.left:r.top,chi=V?r.right:r.bottom;
  C.push({el,gap,ov:Math.min(chi,chi0)-Math.max(clo,clo0),sz:chi-clo,off:anc<clo?clo-anc:anc>chi?anc-chi:0,cm:Math.abs((clo+chi)/2-anc)})}
 const near=(R,tol)=>{if(!R.length)return null;const g0=Math.min(...R.map(c=>c.gap));R=R.filter(c=>c.gap<=g0+tol);R.sort((p,q)=>p.off-q.off||p.cm-q.cm||p.gap-q.gap);return R[0].el};
 if(V)return near(C.filter(c=>c.off<=Math.max(160,2*asz)),Math.max(10,(ahi-alo)*.35));
 const lv=C.filter(c=>c.ov>=.25*Math.min(asz,c.sz));if(lv.length){lv.sort((p,q)=>p.gap-q.gap||p.off-q.off);return lv[0].el}
 return grid?near(C.filter(c=>c.off<=Math.max(1.5*asz,c.gap)),Math.max(10,(ahi-alo)*.35)):null}
/* move from el and remember the line you set off along (its centre), for the next steps the same way */
function navMove(L,el,dx,dy,grid){const b=navStep(L,el,dx,dy,grid);if(!b)return null;const r=el.getBoundingClientRect();
 if(dy){if(UNAV.ax==null)UNAV.ax=r.left+r.width/2;UNAV.ay=null}else{if(UNAV.ay==null)UNAV.ay=r.top+r.height/2;UNAV.ax=null}navSet(b,1);return b}
/* the white outline on the inventory / bench / campfire button the cursor is on: only while playing on a pad */
function navPaint(el){for(const e of document.querySelectorAll('.gsel'))if(e!==el)e.classList.remove('gsel');if(el)el.classList.toggle('gsel',inMode==='pad');if(inMode==='pad'){tipTouch=false;slotTip(el)}}
const CRQ='#cRec .hs[data-id],#cRec .tab,#cDet button:enabled,#cBag .hs,#hotbar .hs';
function useCraftFocus(){const el=craftNav(0,0);if(!el)return;
 const id=el.dataset.id;if(el.dataset.iv)craftSlot(el);else if(id)craftPick(id);else el.click()}
/* Browsing moves the cursor only. Confirming a recipe fills its inputs. */
function craftNav(dx,dy){if(!$('craft').classList.contains('on'))return null;const L=[...document.querySelectorAll(CRQ)].filter(e=>e.offsetParent);if(!L.length){navPaint(null);return null}
 if(UNAV.scr==='craft'&&UNAV.el&&!UNAV.el.isConnected&&UNAV.el.dataset.id&&!L.some(e=>navKey(e)===UNAV.key)){UNAV.el=null;UNAV.key=''}
 let el=navCur('craft',L,()=>L.find(e=>e.dataset.id&&e.classList.contains('on')));
 if(dx||dy){const b=navMove(L,el,dx,dy,true);if(b){el=b;uiSnd('click')}}
 navPaint(el);return el}
/* some setups list an idle virtual device first (Steam, DS4Windows, headsets, wheels): follow the pad that last sent input */
function pollPad(dt){if(BOOT.on)return;let g=null;try{let bs=-1;for(const p of navigator.getGamepads?navigator.getGamepads():[]){if(!p||!p.connected||p.buttons.length<4)continue;
  const sc=(p.timestamp||0)+(p.mapping==='standard'?400:0)+(GP.g&&p.index===GP.g.index?200:0);if(sc>bs){bs=sc;g=p}}}catch(e){}
 GP.g=g;if(!g){if(resultHold?.id==='pad')endResult('pad');GP.lx=GP.ly=GP.rx=GP.ry=0;GP.act=GP.run=false;GP.prev=[];return}
 const B=g.buttons,b=i=>!!(B[i]&&(B[i].pressed||B[i].value>.45)),pr=i=>b(i)&&!GP.prev[i],A=g.axes;
 let[lx,ly]=stk(A[0]||0,A[1]||0,.2),[rx,ry]=stk(A[2]||0,A[3]||0,.16);const rm=Math.hypot(rx,ry);if(rm){const k=rm**.7;rx*=k;ry*=k}
 const dx=(b(15)?1:0)-(b(14)?1:0),dy=(b(13)?1:0)-(b(12)?1:0),any=lx||ly||rx||ry||B.some((_,i)=>b(i));
 if(any){if(inMode!=='pad')setMode('pad');if(!GP.seen){GP.seen=true}}
 /* menu direction, one of four, with key-repeat. The d-pad: a button just pressed wins; with two held, the one held
    first. The left stick: pushed past .6, and clearly more one way than the other; it then keeps that direction until
    it's let back under .35, and only turns to the other axis when that's clearly the stronger, so a push a little off
    straight never flickers between two directions (each flicker was a step) */
 let md='';const dpd=[[15,'1,0'],[14,'-1,0'],[13,'0,1'],[12,'0,-1']].filter(q=>b(q[0]));
 if(dpd.length){const nw=dpd.find(q=>pr(q[0]));md=nw?nw[1]:(dpd.find(q=>q[1]===GP.nd)||dpd[0])[1]}
 else{const ax=Math.abs(lx),ay=Math.abs(ly);
  if(GP.ns&&GP.nd){const[hx,hy]=GP.nd.split(',').map(Number),along=hx?lx*hx:ly*hy,other=hx?ay:ax;if(along>.35&&!(other>.6&&other>along*1.4))md=GP.nd}
  if(!md&&Math.max(ax,ay)>.6&&Math.max(ax,ay)>1.25*Math.min(ax,ay))md=ax>ay?`${Math.sign(lx)},0`:`0,${Math.sign(ly)}`}
 let nav=null;if(md){if(md!==GP.nd){nav=md;GP.nt=.32}else if((GP.nt-=dt)<=0){nav=md;GP.nt=.12}}GP.nd=md;GP.ns=!dpd.length&&!!md;
 /* a screen redrawn under the cursor (the hotbar updating, say) gets its outline back */
 if((state==='bag'||state==='craft')&&inMode==='pad'&&UNAV.el&&!UNAV.el.isConnected)state==='bag'?bagNav(0,0):craftNav(0,0);
 GP.lx=GP.ly=GP.rx=GP.ry=GP.turn=0;GP.act=GP.run=false;
 if(EDIT){
  if(nav)editNav(...nav.split(',').map(Number));
  if(pr(1))editClose(false);else if(pr(9))editClose(true);else if(pr(0))document.activeElement?.click();
  else if(pr(4)||pr(5))editTurn(pr(4)?-4:4)}
 else if(state==='play'){GP.lx=lx;GP.ly=ly;if(pr(14))openMap();if(pr(15))openMap('journal');if(pr(12))zoomStep();/* D-pad down: drop what's in your hand, no hold */if(pr(13)&&!placing&&!HOLD)dropSlot('hb',P.sel);
  GP.act=b(2);GP.inter=false;if(pr(2))actQ=true;if(pr(7))useQ=true;if(pr(0)){if(placing)actQ=true;else jumpQ=true}GP.run=b(6);if(P&&P.riding){if(pr(10)||pr(6))rowToggle()}else if(pr(10))setRun(!runOn);
  /* Bumpers always change slots. Y rotates the preview while placing. */
  if(placing){if(pr(1))endPlace();else if(pr(3))rotatePlace()}else{if(pr(3)||pr(8))openBag();/* hold B: drop what's in your hand */if(pr(1))holdStart('hb',P.sel,'padB')}
  if(HOLD&&HOLD.src==='padB'&&!b(1))holdEnd();
  GP.turn=0;GP.rx=rx;if(pr(11)){const d=petBy();if(d)petFlip(d);else camTog()}if(pr(4))selStep(-1);else if(pr(5))selStep(1);if(pr(9))pause()}
 else if(state==='map'){const pt=t=>mapTab===t?closeMap():(nSnd('ui_switch_tabs',.4),setMapTab(t));/* D-pad left = map, right = journal: the open one closes */if(pr(14))pt('map');else if(pr(15))pt('journal');else if(pr(1)||pr(9))closeMap();else if(pr(3))mapTabStep();else if(mapTab==='journal'){if(pr(0)||pr(2))jrTurn();if(pr(4))jrStepCat(-1);if(pr(5))jrStepCat(1);if(pr(12))jrMove(0,-1);if(pr(13))jrMove(0,1);
  const st=Math.abs(lx)>.55||Math.abs(ly)>.55;if(st&&!(JRS>0)){JRS=.22;if(Math.abs(lx)>Math.abs(ly))jrMove(lx>0?1:-1,0);else jrMove(0,ly>0?1:-1)}JRS=st?(JRS||0)-dt:0}else{if(pr(5))mapZoom(1.6);if(pr(4))mapZoom(1/1.6);if(lx||ly){MZ.cx+=lx*dt*60/MZ.z;MZ.cy+=ly*dt*60/MZ.z;mapClamp()}}}
 else if(state==='bag'){if(nav){const[a,c]=nav.split(',').map(Number);bagNav(a,c)}
  if(pr(0)){const el=bagNav(0,0);if(el){if(isTrayControl(el))beginResult(el,'pad');else if(el.id==='mChar')editOpen();else if(el.id==='rotL'||el.id==='rotR')el.click();else if(el.closest('#mCraft'))hcTap(el);else{bagTap(el);/* held on: drop it */if(el.dataset.iv)holdStart(el.dataset.iv,+el.dataset.i||0,'padA')}bagNav(0,0)}}
  if(HOLD&&HOLD.src==='padA'&&!b(0))holdEnd();else if(pr(2)||pr(3)){const el=bagNav(0,0);if(el)quantityPress(el,pr(3)?'one':'all')}else if(pr(1)||pr(8)||pr(9))ivPick?(ivPick=null,renderBag()):closeBag()
  /* the right stick turns the player */
  {const t=Math.abs(rx)>.6?Math.sign(rx):0;if(t){if(t!==GP.pt){GP.pt=t;GP.ptt=.3;portTurn(-t)}else if((GP.ptt-=dt)<=0){GP.ptt=.18;portTurn(-t)}}else GP.pt=0}}
 else if(MENU&&$(MENU).classList.contains('on')){if(nav){const[a,c]=nav.split(',').map(Number);menuNav(a,c)}
  if(pr(0)){if(MF)MF.click()}else if(pr(1))menuEsc();else if(pr(9)){if(MENU==='pause')resume();else if(MF)MF.click()}else if(MENU==='options'&&OPT_TAB==='ctl'&&(pr(4)||pr(5)))ctlTab(pr(4)?-1:1)}
 else if(state==='ending')endPad(pr,nav);
 else if(state==='tablet'){if(TB){TB.stx=rx||lx;TB.sty=ry||ly}if(pr(0)||pr(2))tabTurn();else if(pr(1)||pr(9))tabClose()}
 else if(state==='name'){if(pr(0)||pr(9))nameDone(1);else if(pr(1))nameDone(0);else if(nav&&NM&&NM.kind==='pet'){const a=+nav.split(',')[0];if(a){const L=['wait','stay','follow'].filter(m=>m!=='stay'||homeBtn(NM.p)),m=L[L.indexOf(NM.mode)+Math.sign(a)];if(m){NM.mode=m;NM.set=m==='stay'&&homeBtn(NM.p)==='set';uiSnd('click');nmModeUI()}}}}
 else if(state==='craft'){if(nav){const[a,c]=nav.split(',').map(Number);craftNav(a,c)}
  if(pr(4))craftTab(-1);else if(pr(5))craftTab(1);
  if(pr(0)){const el=craftNav(0,0);if(isTrayControl(el))beginResult(el,'pad');else useCraftFocus()}else if(pr(2)||pr(3)){const el=craftNav(0,0);if(el)quantityPress(el,pr(3)?'one':'all')}else if(pr(1)&&ivPick){ivPick=null;updInv()}else if(pr(1)||pr(9))closeCraft()}
 if(resultHold?.id==='pad'&&!b(0))endResult('pad',true);
 GP.prev=B.map((_,i)=>b(i))}
addEventListener('gamepaddisconnected',()=>{if(inMode==='pad'){if(state==='play')pause();setMode('kb')}});
addEventListener('mousemove',e=>{if(inMode==='pad'&&(Math.abs(e.movementX)+Math.abs(e.movementY)>4))setMode('kb')});
function setTouch(on){document.body.classList.toggle('touch',on);if(on)requestAnimationFrame(homeStick);touchLayout()}
function bagAlign(){const hb=$('hotbar'),bg=$('bBag'),r=hb.getBoundingClientRect();if(!r.height)return;bg.style.left=r.right+8+'px';bg.style.top='auto';bg.style.height=bg.style.width=r.height+'px';bg.style.padding='0';bg.style.boxSizing='border-box';/* square, like Jump, Run and Use (dg321) */
 let b=parseFloat(bg.style.bottom);if(!(b>=0))b=innerHeight-r.bottom;const d=bg.getBoundingClientRect().bottom-r.bottom;if(Math.abs(d)>.5||!bg.style.bottom.endsWith('px'))bg.style.bottom=(b+d)+'px'}
/* hudFit owns the top row. Size it as soon as the game unhides the HUD, before
   the first paint, and use the same sizing on resize and input changes. */
function fitGameHUD(){
 if(!ready||state==='title')return;
 hudFit();
 if(document.body.classList.contains('touch'))bagAlign();
 positionHotbarName()}
function touchLayout(){const t=document.body.classList.contains('touch');
 fitGameHUD();
 /* held upright: pause, and wait for the phone to turn */
 if(t&&innerHeight>innerWidth&&state==='play')pause()}
try{new ResizeObserver(()=>requestAnimationFrame(touchLayout)).observe($('hotbar'))}catch(e){}
/* and checked once a second while playing on a touch screen (the hotbar can move without changing size) */
setInterval(()=>{if(document.body.classList.contains('touch')&&(state==='play'||state==='bag'||state==='craft'))bagAlign()},1000);addEventListener('resize',()=>touchLayout());
setTouch(MOBILE);
function useTouch(){if(!document.body.classList.contains('touch'))setTouch(true)}
addEventListener('touchstart',useTouch,{passive:true,capture:true});
matchMedia('(pointer:coarse)').addEventListener?.('change',e=>{if(e.matches&&inMode!=='pad')useTouch()});
function resize(){DPR=Math.min(3,devicePixelRatio||1);W=innerWidth;H=innerHeight;cv.width=Math.round(W*DPR);cv.height=Math.round(H*DPR);
 {const b=Math.max(2,Math.round(DPR*Math.sqrt(W*H)/400)),zi=Math.max(0,ZOOMS.indexOf(ZOOM));S=Math.max(2,b+Math.max(zi,Math.round(b*(ZOOM-1))))}pbW=Math.ceil(cv.width/S)+2;pbH=Math.ceil(cv.height/S)+2;pb.width=ovC.width=pbW;pb.height=ovC.height=pbH;
 ovI=ovX.createImageData(pbW,pbH);ov32=new Uint32Array(ovI.data.buffer);LVb=new Uint8Array(pbW*pbH);WMb=new Uint8Array(pbW*pbH);
 if(document.body.classList.contains('touch'))homeStick()}
addEventListener('resize',()=>{resize();r3Resize()});resize();
/* iOS can hand the page back after a long idle (or after the phone was turned while away) with no resize event, or with
   one fired before the new size is known: the HUD stayed laid out for the wrong size, too big, until the next tap
   (dg321). Any change of size is caught here and every resize handler is run again; coming back to the page always
   runs them again too */
{let LW=innerWidth,LH=innerHeight,LD=devicePixelRatio;const chk=f=>{if(f||innerWidth!==LW||innerHeight!==LH||devicePixelRatio!==LD){LW=innerWidth;LH=innerHeight;LD=devicePixelRatio;dispatchEvent(new Event('resize'))}};
 addEventListener('resize',()=>{LW=innerWidth;LH=innerHeight;LD=devicePixelRatio});setInterval(()=>chk(),500);
 const again=()=>{for(const t of[80,400,1200])setTimeout(()=>chk(1),t)};
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)again()});addEventListener('pageshow',again);addEventListener('focus',again);addEventListener('orientationchange',again);
 if(window.visualViewport)visualViewport.addEventListener('resize',()=>setTimeout(chk,60))}
/* the best day is still recorded (dinoIsleBest) but no longer shown on the main menu */
/* world size buttons: the current size is lit; picking another saves it and reloads the page, which builds the new world */
/* the player buttons work the same way */
function reloadWith(z,l){
 try{if(document.body.classList.contains('touch'))sessionStorage.setItem('tcTouch','1')}catch(e){}
 try{localStorage.setItem('dinoIsleSize',z);localStorage.setItem('dinoIsleLook',l)}catch(e){}
 const hash='size='+z+'&look='+l+(/cliffs/.test(location.hash)?'&cliffs':'')+(/mptest/.test(location.hash)?'&mptest':'')+(DBG.trace?'&animaldebug':'');
 // Avoid racing a separate hash navigation against the reload.
 try{history.replaceState(history.state,'','#'+hash)}catch(e){location.hash=hash}
 location.reload()}
/* dropping by holding: a hotbar or bag slot (touch / mouse, in the bag or while playing), G on the keyboard (what's in
   your hand; in the bag, the slot you've picked), B on a pad while playing (what's in your hand) or A on a slot in
   the bag. One second; the bar only shows from 0.4 s, so a tap never flashes it. Moving off or letting go stops it */
let HOLD=null,HOLD_DONE=-1e9;const DROP_T=HOLD_T*1000,DROP_SHOW=HOLD_SHOW*1000;
const dropOk=(w,i)=>{if((w!=='hb'&&w!=='bag')||(w==='hb'&&i===0))return false;const id=(w==='hb'?P.slots:P.bag)[i];return!!id&&id!=='map'&&id!=='raft'};
function holdOff(){if(!HOLD)return;clearTimeout(HOLD.t);clearTimeout(HOLD.s);if(HOLD.g)HOLD.g.remove();HOLD=null}
/* let go: held long enough (even if a busy frame kept the timer waiting) drops it, otherwise nothing */
function holdEnd(){const h=HOLD;if(h&&performance.now()-h.t0>=DROP_T)holdDrop(h);else holdOff()}
function holdDrop(h){if(HOLD!==h)return;holdOff();if(state==='bag'){ivPick=null;ivDrag=null;dragOff()}if(dropSlot(h.w,h.i))HOLD_DONE=performance.now();if(state==='bag')renderBag()}
function holdStart(w,i,src,x,y){holdOff();if(!dropOk(w,i))return;const h={w,i,src,x,y,g:null,t0:performance.now()};HOLD=h;
 h.s=setTimeout(()=>{if(HOLD!==h)return;const el=document.querySelector(`#hotbar [data-iv="${w}"][data-i="${i}"],#bag [data-iv="${w}"][data-i="${i}"]`);if(!el)return;
  const r=el.getBoundingClientRect(),g=document.createElement('div');g.id='holdRing';g.style.cssText=`left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;animation-duration:${DROP_T-DROP_SHOW}ms`;document.body.appendChild(g);h.g=g},DROP_SHOW);
 h.t=setTimeout(()=>holdDrop(h),DROP_T)}
{const hd=e=>{if((state!=='bag'&&state!=='play')||e.button>0||resultHold?.id===e.pointerId)return;const el=e.target.closest('[data-iv]');if(!el)return;holdStart(el.dataset.iv,+el.dataset.i||0,'ptr',e.clientX,e.clientY)};
 $('bag').addEventListener('pointerdown',hd);$('hotbar').addEventListener('pointerdown',hd);
 addEventListener('pointermove',e=>{if(HOLD&&HOLD.src==='ptr'&&Math.hypot(e.clientX-HOLD.x,e.clientY-HOLD.y)>8)holdOff()});
 addEventListener('pointerup',()=>{if(HOLD&&HOLD.src==='ptr')holdEnd()});addEventListener('pointercancel',()=>{if(HOLD&&HOLD.src==='ptr')holdOff()});
 for(const id of['bag','hotbar'])$(id).addEventListener('contextmenu',e=>e.preventDefault());
 /* the click that ends a hold doesn't also pick the (now empty) slot */
 $('hotbar').addEventListener('click',e=>{if(performance.now()-HOLD_DONE<500)e.stopImmediatePropagation()},true);
 /* G: what's in your hand; in the bag the slot you've picked (else your hotbar slot) */
 addEventListener('keydown',e=>{if(e.code!=='KeyG'||e.repeat||(HOLD&&HOLD.src==='key'))return;
  if(state==='play')holdStart('hb',P.sel,'key');else if(state==='bag'){if(ivPick&&(ivPick.w==='hb'||ivPick.w==='bag'))holdStart(ivPick.w,ivPick.v,'key');else holdStart('hb',P.sel,'key')}});
 addEventListener('keyup',e=>{if(e.code==='KeyG'&&HOLD&&HOLD.src==='key')holdEnd()})}
/* dragging a thing in the bag: a copy of its slot, a little bigger, under your finger or the mouse; where it came from
   dims and the slot it's over lights up (the drop itself is the pick-and-place above) */
let DRG=null;
function dragOn(el0,e){dragOff();/* picking it up redraws the slots: measure the new one */const el=el0.isConnected?el0:document.querySelector(`#bag [data-iv="${el0.dataset.iv}"][data-i="${el0.dataset.i}"],#hotbar [data-iv="${el0.dataset.iv}"][data-i="${el0.dataset.i}"]`)||el0,r=el.getBoundingClientRect(),g=document.createElement('div');g.id='dragIc';g.className='hs pk';g.innerHTML=el.innerHTML;
 g.style.width=r.width+'px';g.style.height=r.height+'px';g.style.left=e.clientX+'px';g.style.top=e.clientY+'px';document.body.appendChild(g);document.body.classList.add('dragging');
 DRG={g,x0:e.clientX,y0:e.clientY,mv:0,ov:null}}
function dragOff(){if(!DRG)return;DRG.g.remove();for(const el of DRG.vis||[])el.classList.remove('dov');if(DRG.ov)DRG.ov.classList.remove('dov');DRG=null;document.body.classList.remove('dragging')}
/* ----
