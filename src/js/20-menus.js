------ menus: main menu, New Game, Options, Controls, Save / Load, Pause, Quit and the death screen. One shows at a
   time and Back returns to the one before. Arrow keys, WASD or the d-pad move the flint cursor between buttons; Enter,
   Space or A presses; Esc or B goes back (and leaves the pause menu) ---------- */
const MENUS=['title','newgame','options','saves','pause','testItems','quit','dead','ach','coop','join','friends'];let MENU='title',MSTACK=[],MF=null;
const mBtns=()=>MENU?[...$(MENU).querySelectorAll('button:not([disabled])')].filter(b=>b.offsetParent):[];
function menuFocus(el,keep){if(!MENU)return;const L=mBtns();if(!L.length)return;if(!el||!L.includes(el))el=L.find(b=>b.hasAttribute('data-def'))||L[0];MF=el;UNAV.scr=MENU;navSet(el,keep);
 for(const b of $(MENU).querySelectorAll('button')){b.classList.toggle('f',b===el&&b.classList.contains('mb'));b.classList.toggle('kf',b===el&&!b.classList.contains('mb'))}
 /* a list that scrolls brings the chosen button into view */
 if(el.closest('.mscroll'))el.scrollIntoView({block:'nearest'})}
/* the controller cursor's rules (navStep, in 19-input): up / down to the nearest row, then the button most nearly in
   line; left / right only along the row. A list redrawn under the cursor (Save / Load) keeps it on the same slot */
function menuNav(dx,dy){const L=mBtns();if(!L.length)return;
 if(!MF||!L.includes(MF)){menuFocus(navCur(MENU,L,()=>L.find(b=>b.hasAttribute('data-def'))),1);return}
 const b=navMove(L,MF,dx,dy,false);if(b){menuFocus(b,1);uiSnd('click')}}
function menuOpen(id){if(id==='testItems'){if(!P?.testWorld||state!=='pause')return;renderTestItems()}if(MENU)MSTACK.push(MENU);if(id==='save'||id==='load'||id==='both'){svMode=id;renderSaves();id='saves'}if(id==='newgame')ngReset();if(id==='options'){const gt=$('optTabs').querySelector('[data-otab=game]'),tl=state==='title';gt.hidden=tl;if(tl&&OPT_TAB==='game')OPT_TAB='snd';optSync();optTab(OPT_TAB)}if(id==='join')joinSync();if(id==='friends')friendsSync();if(id==='ach'){ftDirty=1;ftRender()}if(id==='coop')worldSync();if(id==='quit')$('qMsg').textContent=P?.testWorld?'This temporary test world will be discarded.':"Anything you haven't saved will be lost.";show(id)}
function menuBack(){const id=MSTACK.pop();if(id)show(id);else if(MENU==='pause')resume()}
function menuEsc(){if(MENU==='pause')resume();else if(MENU&&MENU!=='title'&&MENU!=='dead')menuBack()}
function toTitle(){/* leaving the world stops sharing it (a host with friends still in hands it over) */if(NET.role){if(NET.role==='host')netHandOver();else netStop()}if(placing)endPlace();if(P&&P.slp>0){P.slp=0;fadeTo(0,0)}document.body.classList.remove('bagopen');state='title';MSTACK=[];show('title')}
/* New Game: the choices wait until Start. A different world size or player rebuilds the page (the island is built on
   load), then starts straight away */
/* what happens when you die, chosen for each new world: reload the last save, go back for your things, or permadeath
   (one life: the world's own save is deleted when you die) */
let DEATH='reload',PID=0,NEWDEATH='reload';try{const d=sessionStorage.getItem('tcDeath');if(d){sessionStorage.removeItem('tcDeath');NEWDEATH=d}}catch(e){}
/* the world settings New Game starts with: the last ones picked (carried over the reload a new size needs) */
let NEWWS=(()=>{const o=Object.assign(WDEF(),{inf:SPRINT_INF?1:0});try{const L=JSON.parse(localStorage.getItem('tcNG')||'{}');if(WPRE[L.dif]&&L.dmg==null)Object.assign(o,WPRE[L.dif]);if(L.needs==null&&WPRE[L.dif])Object.assign(o,{needs:WPRE[L.dif].needs,temp:WPRE[L.dif].temp});Object.assign(o,L);if(L.sleep==null)o.sleep=o.needs;if(L.lmq==null&&WPRE[L.dif])o.lmq=WPRE[L.dif].lmq;/* picked before there was this setting: its difficulty's */const w=sessionStorage.getItem('tcWS');if(w){sessionStorage.removeItem('tcWS');Object.assign(o,JSON.parse(w))}}catch(e){}return o})();
/* world settings: one a row on New Game and in Options (dg201b); the 4th element marks a row that spans every column */
const WS_ROWS=[['needs','Hunger/Thirst',[[0,'Off'],[1,'On']]],['temp','Temperature',[[0,'Off'],[1,'On']]],['sleep','Sleep',[[0,'Off'],[1,'On']]],['dif','Difficulty',[['peace','Peaceful'],['easy','Easy'],['normal','Normal'],['hard','Hard'],['custom','Custom']],1],['dmg','Damage',[['none','None'],['low','Low'],['normal','Normal'],['high','High']],1],['aw','Predators',[['calm','Calm'],['normal','Normal'],['alert','Alert']],1],['map','Map',[['exp','Explore'],['rev','Revealed']]],['comp','Compass',[[1,'On'],[0,'Off']]],['lmq','Landmarks on map',[[0,'Off'],[1,'On']]],
 ['day','Day length',[['short','Short'],['normal','Normal'],['long','Long']],1],['pvp','PvP',[[1,'On'],[0,'Off']]],['inf','Infinite stamina',[[0,'Off'],[1,'On']]],['nm','Show names',[[0,'Off'],[1,'On']]]];
/* the C layout (dg318): world settings in groups, in three columns. A setting with a few choices is a ‹ value › picker
   (it goes round), an on / off one a switch. New Game and Options, World build theirs from the same rows */
/* fcam: how the view behaves riding (38 FLYCAM); on this device, not the world's, so a friend's world doesn't lock it */
const CG_X={fcam:['Camera',[['free','Free'],['fixed','Fixed']]],size:['World size',[['small','Small'],['medium','Medium'],['large','Large'],['xl','X-Large']]],look:['Gender',[['man','Man'],['woman','Woman']]],death:['On death',[['reload','Reload save'],['things','Drop bag'],['perma','Permadeath']]]};
const CG_LBL={inf:'Endless stamina',lmq:'Landmarks'};
const CG_SURV=['Survival',['needs','temp','sleep']],CG_FRIENDS=['Friends',['pvp','nm']];
const CG_NG=[[['Island',['dif','size','day']],CG_SURV],[['Danger',['dmg','aw','inf']],['You',['look','death']]],[['Map',['map','comp','lmq']],CG_FRIENDS]];
const CG_OP=[[['Island',['dif','day']],CG_SURV],[['Danger',['dmg','aw','inf']],['Mounted',['fcam']]],[['Map',['map','comp','lmq']],CG_FRIENDS]];
const CGAR='<svg viewBox="0 0 4 7" aria-hidden="true" shape-rendering="crispEdges" fill="currentColor"><path d="M2 0h2v1H2zM1 1h2v1H1zM0 2h2v1H0zM0 3h1v1H0zM0 4h2v1H0zM1 5h2v1H1zM2 6h2v1H2z"/></svg>';
const CG_VOL={m:'Master',mu:'Music',fx:'Effects',amb:'Ambience'},CG_SND=[[['Volume',['v.m','v.mu']],['Sounds',['v.fx','v.amb']]]];
function cgDef(k){if(CG_X[k])return CG_X[k];if(k[1]==='.')return[CG_VOL[k.slice(2)],[[0,'Off'],[1,'Low'],[2,'Med'],[3,'High']]];const r=WS_ROWS.find(r=>r[0]===k);return[CG_LBL[k]||r[1],r[2]]}
const cgTog=k=>{const o=cgDef(k)[1];return o.length===2&&o.every(([v])=>v===0||v===1)};
function cgHTML(L){return'<div class="cgrid'+(L.length<3?' c'+L.length:'')+'">'+L.map(col=>'<div class="ccol">'+col.map(([g,ks])=>`<p class="cgh">${g}</p>`+ks.map(k=>{if(k==='look')return '<div class="crow"><span class="cl">Character</span><button class="mb charEdit" data-character>Edit</button></div>';const l=cgDef(k)[0];return`<div class="crow"><span class="cl">${l}</span>`+(cgTog(k)?`<button class="seg tog" data-tg="${k}" role="switch" aria-label="${l}"><i></i></button>`:`<div class="pick"><button class="seg pkb" data-pk="${k}:-1" aria-label="${l}, previous">${CGAR}</button><b class="pkv" data-pv="${k}"></b><button class="seg pkb nx" data-pk="${k}:1" aria-label="${l}, next">${CGAR}</button></div>`)+'</div>'}).join('')).join('')+'</div>').join('')+'</div>'}
function cgVal(k,ng){return k==='fcam'?FLYCAM?'fixed':'free':k[1]==='.'?SVOL[k.slice(2)]:CG_X[k]?NG[k]:(ng?NG.ws:WSET)[k]}
function cgSync(root,ng,lock){if(!root)return;
 for(const e of root.querySelectorAll('[data-pv]')){const k=e.dataset.pv,o=cgDef(k)[1].find(([v])=>String(v)===String(cgVal(k,ng)));if(k[1]==='.'){const n=+cgVal(k,ng);e.innerHTML='<span class="vm">'+[1,2,3].map(i=>'<i'+(i<=n?' class="on"':'')+'></i>').join('')+'</span>'+(o?o[1]:'')}else e.textContent=o?o[1]:''}
 for(const b of root.querySelectorAll('[data-tg]')){const on=!!+cgVal(b.dataset.tg,ng);b.classList.toggle('on',on);b.setAttribute('aria-checked',on);b.disabled=!!lock}
 for(const b of root.querySelectorAll('[data-pk]'))b.disabled=!!lock&&!b.dataset.pk.startsWith('fcam')}
/* a picker's arrow: the next (or last) choice; Custom difficulty is only ever reached by changing a setting */
function cgStep(k,d,ng){if(ng&&k==='size'&&NG.shared)return;const o=cgDef(k)[1].filter(([v])=>v!=='custom'),cur=String(cgVal(k,ng));let i=o.findIndex(([v])=>String(v)===cur);
 /* volume stops at Off and High; everything else goes round */
 if(k[1]==='.'){volSet(k.slice(2),Math.max(0,Math.min(3,i+d)));optSync();return}if(i<0)i=d>0?-1:o.length;
 const v=o[(i+d+o.length)%o.length][0];if(k==='fcam'){camSet(v==='fixed');optSync()}else if(CG_X[k]){NG[k]=v;ngSync()}else wsPick(k,v,ng)}
function cgFlip(k,ng){wsPick(k,+cgVal(k,ng)?0:1,ng)}
/* a world setting picked: on New Game (ng) or for the world you're in. A difficulty brings its map and compass with it */
function wsPick(k,v,ng){const T=ng?NG.ws:WSET;T[k]=v;if(k==='temp'||k==='dif')T.legacyCold=0;if(k==='dif'){if(WPRE[v])Object.assign(T,WPRE[v])}else if(WPK.includes(k))T.dif=wsMatch(T);if(ng){ngSync();return}wsApply(true);optSync()}
{const a=$('ngWS'),b=$('optWS'),c=$('optSnd');if(a)a.innerHTML=cgHTML(CG_NG);if(b)b.innerHTML=cgHTML(CG_OP);if(c)c.innerHTML=cgHTML(CG_SND)}

/* where a world saves itself (the lean-to, waking): Autosave. A permadeath world saves like any other; when you die in
   one, every save of that world is deleted (see die) */
const svSlot=()=>'0';
/* how fast the main menu's view drifts round its island (radians a second) */
const TPAN=.012;
const NG={size:WSIZES.includes(SIZE_PICK)?SIZE_PICK:'medium',look:LOOK,death:NEWDEATH};
const seedInput=$('worldSeed');
function ngSeedSync(){
 seedInput.value=seedText(NG.size,NG.seed,NG.layout);
 $('seedReset').disabled=seedInput.value===NG.original;
 seedInput.removeAttribute('aria-invalid');
 $('ngStart').disabled=$('ngTest').disabled=false}
function ngSeedApply(text){
 const world=parseWorldSeed(text);
 if(!world){
  seedInput.setAttribute('aria-invalid','true');
  $('ngStart').disabled=$('ngTest').disabled=true;
  $('seedReset').disabled=false;
  $('ngNote').textContent='Invalid seed. Example: M-1006958957-'+WORLD_LAYOUT;
  $('ngNote').style.display='';return}
 Object.assign(NG,world);NG.shared=text!==NG.original;ngSync()}
seedInput.onfocus=()=>seedInput.select();
seedInput.onchange=()=>ngSeedApply(seedInput.value);
seedInput.onkeydown=e=>{
 e.stopPropagation();
 if(e.key==='Enter'||e.key==='Escape'){
  e.preventDefault();if(e.key==='Escape')ngSync();seedInput.blur()}}
$('seedRoll').onclick=()=>{NG.shared=false;NG.seed=newSeed();NG.layout=WORLD_LAYOUT;ngSync()};
$('seedReset').onclick=()=>ngSeedApply(NG.original);
function ngReset(){NG.ws=Object.assign({},NEWWS);NG.size=WSIZES.includes(SIZE_PICK)?SIZE_PICK:({s1:'small',m1:'small',l1:'medium'}[SIZE_PICK]||'medium');NG.look=MY_STYLE.look;NG.death=NEWDEATH;
 NG.shared=false;NG.seed=fresh?WSEED:newSeed();NG.layout=WORLD_LAYOUT;
 NG.original=seedText(NG.size,NG.seed,NG.layout);ngSync()}
/* scrolling menu lists: fade the bottom while there's more below */
function mFade(root){if(!root)return;for(const e of root.querySelectorAll('.mscroll'))e.classList.toggle('more',e.scrollTop+e.clientHeight<e.scrollHeight-4)}
addEventListener('scroll',e=>{const t=e.target;if(t&&t.classList&&t.classList.contains('mscroll'))mFade(t.parentNode)},true);
addEventListener('resize',()=>{if(MENU)mFade($(MENU))});
/* the title menu never scrolls (dg223): if its panel is taller (or wider) than what the screen actually shows (Safari's
   bars included: visualViewport), it's scaled down to fit, centred */
function fitTitle(){const t=document.getElementById('title'),c=t&&t.querySelector('.mtitle');if(!c||!t.classList.contains('on'))return;
 const was=c.style.transform;c.style.transform='';const vv=window.visualViewport,H=(vv?vv.height:innerHeight)-8,W=(vv?vv.width:innerWidth)-8,r=c.getBoundingClientRect(),s=Math.min(4,H/r.height,W/r.width);/* (up as well as down: the tablet is the phone's layout everywhere, scaled to fill the screen; dg234) */
 if(Math.abs(s-1)>.001){c.style.transform='scale('+s.toFixed(3)+')';c.style.transformOrigin='center center'}t.scrollTop=0;
 /* the cave paintings are laid out for the tablet's scale: paint them again when it changes */
 if(c.style.transform!==was&&window.caveArtQueue)caveArtQueue()}
for(const ev of['resize','orientationchange','load'])addEventListener(ev,()=>setTimeout(fitTitle,60));
if(window.visualViewport)visualViewport.addEventListener('resize',()=>setTimeout(fitTitle,60));
setInterval(fitTitle,1500);{const t=document.getElementById('title');if(t)new MutationObserver(()=>setTimeout(fitTitle,0)).observe(t,{attributes:true,attributeFilter:['class']})}
/* Test worlds are disposable. Keep the flag on this player, never on the
   saved New Game settings or the shared recipe definitions. */
function setupTestWorld(){
 DEATH='things';
 wsTake({...WDEF(),...WPRE.peace,dif:'peace',lmq:1,inf:1,pvp:0,day:'long'});
 P.testWorld=true;P.wake=0;
 {const s=eruView();if(s){START=s.slice();P.x=s[0];P.y=s[1];P.ang=Math.atan2(VOLC.y-s[1],VOLC.x-s[0])}}/* on the volcano's island, looking at it */
 for(const r of REC)P.known[r.id]=1}
function testGroups(){
 const ids=[...new Set([...HB_ALL,...MATS])].filter(k=>k!=='map');
 const groups={'Building kits':[],'Tools and weapons':[],'Clothing and gear':[],'Materials':[],'Food and supplies':[]};
 for(const k of ids){
  const group=KIT[k]||k==='raft'||k==='gcanoe'?'Building kits':TOOLS[k]||k.endsWith('arrow')?'Tools and weapons':
   WEAR[k]||k==='flask'||k==='lamp'?'Clothing and gear':MATS.includes(k)?'Materials':'Food and supplies';
  groups[group].push(k)}
 return groups}
function renderTestItems(){
 $('testNote').textContent='Temporary world. Tap an item to add it to your bag. No saves.';
 $('testGrid').innerHTML=(VOLC?'<h3>Volcano</h3><div class="testGroup"><button class="mb" data-test-erupt style="padding-left:34px">Start an eruption</button></div>':'')+(CV?'<h3>Caves</h3><div class="testGroup"><button class="mb" data-test-cave style="padding-left:34px">Go to the cave</button></div>':'')+'<h3>Pets</h3><div class="testGroup"><button class="mb" data-test-para style="padding-left:34px">Parasaurolophus to ride</button><button class="mb" data-test-para="trike" style="padding-left:34px">Triceratops to ride</button><button class="mb" data-test-para="pachyrhino" style="padding-left:34px">Pachyrhinosaurus to ride</button><button class="mb" data-test-para="mammoth" style="padding-left:34px">Woolly mammoth to ride</button><button class="mb" data-test-calf style="padding-left:34px">Mammoth calf to win over</button><button class="mb" data-test-para="quetz" style="padding-left:34px">Quetzalcoatlus to fly, and flute</button>'+[['Hatchling',1],['Flapper',2],['Fledgling',3],['First flight',4]].map(([n,i])=>`<button class="mb" data-test-para="quetz${i}" style="padding-left:34px">Quetzalcoatlus: ${n.toLowerCase()}</button>`).join('')+'</div>'+Object.entries(testGroups()).map(([name,ids])=>
  '<h3>'+name+'</h3><div class="testGroup">'+ids.map(k=>
   '<button class="mb" data-test-item="'+k+'">'+hsIcon(k)+hbName(k)+'</button>').join('')+'</div>').join('')}
function takeTestItem(k){
 if(!P?.testWorld||state!=='pause'||MENU!=='testItems'||k==='map'||!(HB_ALL.includes(k)||MATS.includes(k)))return;
 const n=Math.min(room(k),solo(k)||KIT[k]?1:10);
 if(!n){$('testNote').textContent='Bag full. Drop an item to make room.';return}
 if(TOOLS[k]||k==='raft'||k==='gcanoe'||k==='flask'){
  if(!P[k]&&P.dur)delete P.dur[k];
  P[k]=(P[k]||0)+1;
  if(k==='raft')P.raftMade=1;
  if(k==='flask')P.flaskW=FCAP()}
 else P.inv[k]=(P.inv[k]||0)+n;
 updInv();
 $('testNote').textContent='Added '+n+' '+hbName(k)+' to '+(P.slots.includes(k)?'hotbar':'bag')+'.'}
$('ngTest').addEventListener('click',()=>ngGo(true));
$('testGrid').addEventListener('click',e=>{
 if(e.target.closest('[data-test-cave]')){caveTest();resume();return}
 if(e.target.closest('[data-test-erupt]')){if(eruTest())resume();return}
 if(e.target.closest('[data-test-calf]')){if(calfTest()){resume();toast('A calf is near. Hold the grain and walk up to it')}else $('testNote').textContent='No room for them here. Try open ground.';return}
 if(e.target.closest('[data-test-para]')){const d=paraTest(e.target.closest('[data-test-para]').dataset.testPara||'para');if(d){resume();toast(young(d)?`${d.nm} is beside you`:P.mnt?`You're already riding ${d.nm}`:`${d.nm} is beside you, saddled and ready to ride`)}else $('testNote').textContent='No room for it here. Go to open ground and try again.';return}
 const b=e.target.closest('[data-test-item]');if(b)takeTestItem(b.dataset.testItem)});
$('testPlay').addEventListener('click',resume);
function ngSync(){ngSeedSync();if(!NG.ws)NG.ws=Object.assign({},NEWWS);cgSync($('ngWS'),1);
 for(const b of $('ngWS').querySelectorAll('[data-pk^="size:"]'))b.disabled=NG.shared;
 const n=$('ngNote'),d=NG.death==='perma';if(n){n.textContent=d?"Permadeath worlds can't be made multiplayer.":'';n.style.display=d?'':'none'}}
function ngGo(test=false){
 const world=parseWorldSeed(seedInput.value);
 if(!world){ngSeedApply(seedInput.value);return}
 Object.assign(NG,world);
 if(!test){
  NEWDEATH=NG.death;NEWWS=Object.assign({},NG.ws);
  try{localStorage.setItem('tcNG',JSON.stringify(NEWWS))}catch(e){}}
 if(NG.size===WSIZE&&NG.look===LOOK){
  if(world.seed!==WSEED||world.layout!==LMV)fresh=false;
  start(test,world);return}
 const request={world:seedText(NG.size,NG.seed,NG.layout),mode:test?'test':'play',size:NG.size,look:NG.look,death:NG.death,ws:NG.ws};
 let stored=false;
 try{sessionStorage.setItem('tcLaunch',JSON.stringify(request));stored=!!sessionStorage.getItem('tcLaunch')}catch(e){}
 try{history.replaceState({...history.state,tcLaunch:request},'');stored=true}catch(e){}
 if(!stored){toast('Storage unavailable. Choose Small and your current character.');return}
 reloadWith(NG.size,NG.look)}


let AUTOSTART=false,AUTOTEST=false;try{const mode=sessionStorage.getItem('tcAutoStart');AUTOTEST=mode==='test';AUTOSTART=AUTOTEST||mode==='1';sessionStorage.removeItem('tcAutoStart')}catch(e){}
if(launch){AUTOSTART=true;AUTOTEST=launch.mode==='test';
 if(!AUTOTEST){NEWDEATH=launch.death;NEWWS=Object.assign({},NEWWS,launch.ws)}}
function optSync(){for(const b of $('options').querySelectorAll('[data-vol],[data-sprint],[data-zoom]')){const v=b.dataset.vol&&b.dataset.vol.split(':'),on=v?SVOL[v[0]]===+v[1]:b.dataset.sprint?(b.dataset.sprint==='1')===staInf():+b.dataset.zoom===ZOOM;b.classList.toggle('on',on);b.setAttribute('aria-checked',on)};cgSync($('optSnd'),0);const g=NET.role&&NET.role!=='host',inW=state!=='title',w=$('optWS'),n=$('optWSn');if(w){w.style.display=inW?'':'none';cgSync(w,0,g)}if(n){n.textContent=!inW?'':g?"This world's settings are the host's choice.":WSET.legacyCold?'Original cold rules apply until Temperature is changed.':'World size, gender and death rules are set when the world is made.';n.style.display=n.textContent?'':'none'}}
/* Controls: one list per way of playing */
const CTL={kb:[['W A S D','Move'],['Shift','Run'],['Space','Jump'],['F / Click','Use, pick up, gather'],['1 – 8 / Wheel','Hotbar slot'],['Shift + click','Move to bag / hotbar'],['Hold G / bag slot','Drop a stack'],['Craft slot','Click for one, hold for all'],['I / C','Inventory and crafting'],['M / J','Map / journal'],['R / H / T (by a pet)','Wait or follow / go home / info'],['F / Click (on a triceratops)','Horn charge'],['Z','Zoom'],['Q / Right-drag','Rotate camera'],['V (riding)','Fixed or free view'],['Esc','Pause']],
 gp:[['Left stick','Move'],['LT','Run'],['A','Jump'],['X','Use, pick up, gather'],['RT','Use item'],['LB / RB','Hotbar slot'],['Y (placing)','Rotate piece'],['A (craft slot)','Tap for one, hold for all'],['D-pad down / hold B','Quick drop'],['Hold A (inventory)','Drop a stack'],['View / Y','Inventory and crafting'],['D-pad left / right','Map / journal'],['R3 (by a pet)','Wait or follow'],['X (on a triceratops)','Horn charge'],['D-pad up','Zoom'],['Right stick','Rotate camera'],['R3 (riding)','Fixed or free view'],['Start','Pause']],
 tc:[['Left stick','Move'],['Run','Run'],['Jump','Jump'],['Use','Use, pick up'],['By a pet','Buttons change to Follow or Wait, Go home and Info'],['On a big pet','Use charges or trumpets'],['Hotbar','Tap a slot'],['Hold a bag slot','Drop the stack'],['Craft slot','Tap for one, hold for all'],['Bag','Inventory and crafting'],['Map button','Map and journal'],['Drag the island','Rotate camera'],['Pause button','Pause']]};
/* Options: Sound, Game, Controls (its own Keyboard / Gamepad / Touch tabs) and Player */
let OPT_TAB='snd';
function optTab(k){OPT_TAB=k;for(const t of $('optTabs').querySelectorAll('.tab')){const on=t.dataset.otab===k;t.classList.toggle('on',on);t.setAttribute('aria-selected',on)}
 for(const d of $('options').querySelectorAll('[data-op]'))d.hidden=d.dataset.op!==k;if(k==='ctl')ctlTab('kb');if(k==='pl')optPlSync();requestAnimationFrame(()=>mFade($('options')))}
function ctlTab(k){const keys=Object.keys(CTL);if(typeof k==='number'){nSnd('ui_switch_tabs',.4);const cur=$('ctlTabs').querySelector('.tab.on');k=keys[(keys.indexOf(cur?cur.dataset.tab:'kb')+k+keys.length)%keys.length]}
 for(const t of $('ctlTabs').querySelectorAll('.tab')){const on=t.dataset.tab===k;t.classList.toggle('on',on);t.setAttribute('aria-selected',on)}
 const R=$('ctlRows');R.textContent='';for(const[a,b]of CTL[k]){const row=document.createElement('div'),ky=document.createElement('span'),ac=document.createElement('span');row.className='row';ky.className='key';ky.textContent=a;ac.textContent=b;row.append(ky,ac);R.append(row)}
 requestAnimationFrame(()=>{$('ctlRows').scrollTop=0;mFade($('options'))})}
/* ----
