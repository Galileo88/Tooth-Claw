------ menus: main menu, New Game, Options, Controls, Save / Load, Pause, Quit and the death screen. One shows at a
   time and Back returns to the one before. Arrow keys, WASD or the d-pad move the flint cursor between buttons; Enter,
   Space or A presses; Esc or B goes back (and leaves the pause menu) ---------- */
const MENUS=['title','newgame','options','saves','pause','quit','dead','ach','coop','join','friends'];let MENU='title',MSTACK=[],MF=null;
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
function menuOpen(id){if(MENU)MSTACK.push(MENU);if(id==='save'||id==='load'||id==='both'){svMode=id;renderSaves();id='saves'}if(id==='newgame')ngReset();if(id==='options'){const gt=$('optTabs').querySelector('[data-otab=game]'),tl=state==='title';gt.hidden=tl;if(tl&&OPT_TAB==='game')OPT_TAB='snd';optSync();optTab(OPT_TAB)}if(id==='join')joinSync();if(id==='friends')friendsSync();if(id==='ach'){ftDirty=1;ftRender()}if(id==='coop')worldSync();if(id==='quit')$('qMsg').textContent="Anything you haven't saved will be lost.";show(id)}
function menuBack(){const id=MSTACK.pop();if(id)show(id);else if(MENU==='pause')resume()}
function menuEsc(){if(MENU==='pause')resume();else if(MENU&&MENU!=='title'&&MENU!=='dead')menuBack()}
function toTitle(){/* leaving the world stops sharing it (a host with friends still in hands it over) */if(NET.role){if(NET.role==='host')netHandOver();else netStop()}if(placing)endPlace();if(P&&P.slp>0){P.slp=0;fadeTo(0,0)}document.body.classList.remove('bagopen');state='title';MSTACK=[];show('title')}
/* New Game: the choices wait until Start. A different world size or player rebuilds the page (the island is built on
   load), then starts straight away */
/* what happens when you die, chosen for each new world: reload the last save, go back for your things, or permadeath
   (one life: the world's own save is deleted when you die) */
let DEATH='reload',PID=0,NEWDEATH='reload';try{const d=sessionStorage.getItem('tcDeath');if(d){sessionStorage.removeItem('tcDeath');NEWDEATH=d}}catch(e){}
/* the world settings New Game starts with: the last ones picked (carried over the reload a new size needs) */
let NEWWS=(()=>{const o=Object.assign(WDEF(),{inf:SPRINT_INF?1:0});try{const L=JSON.parse(localStorage.getItem('tcNG')||'{}');if(WPRE[L.dif]&&L.dmg==null)Object.assign(o,WPRE[L.dif]);Object.assign(o,L);if(L.lmq==null&&WPRE[L.dif])o.lmq=WPRE[L.dif].lmq;/* picked before there was this setting: its difficulty's */const w=sessionStorage.getItem('tcWS');if(w){sessionStorage.removeItem('tcWS');Object.assign(o,JSON.parse(w))}}catch(e){}return o})();
/* world settings: one a row on New Game and in Options (dg201b); the 4th element marks a row that spans every column */
const WS_ROWS=[['dif','Difficulty',[['peace','Peaceful'],['easy','Easy'],['normal','Normal'],['hard','Hard'],['custom','Custom']],1],['dmg','Damage',[['none','None'],['low','Low'],['normal','Normal'],['high','High']],1],['aw','Predators',[['calm','Calm'],['normal','Normal'],['alert','Alert']],1],['map','Map',[['exp','Explore'],['rev','Revealed']]],['comp','Compass',[[1,'On'],[0,'Off']]],['lmq','Landmarks on map',[[0,'Off'],[1,'On']]],
 ['day','Day length',[['short','Short'],['normal','Normal'],['long','Long']],1],['pvp','PvP',[[1,'On'],[0,'Off']]],['inf','Infinite stamina',[[0,'Off'],[1,'On']]],['nm','Show names',[[0,'Off'],[1,'On']]]];
function wsHTML(){return WS_ROWS.map(([k,l,o,f])=>`<div class="wsr${f?' full':''}"><p class="lbl">${l}</p><div class="segs" role="radiogroup" aria-label="${l}">${o.map(([v,t])=>`<button class="seg" data-ws="${k}:${v}" role="radio">${t}</button>`).join('')}</div></div>`).join('')}
/* a world setting picked: on New Game (ng) or for the world you're in. A difficulty brings its map and compass with it */
function wsPick(k,v,ng){const T=ng?NG.ws:WSET;T[k]=v;if(k==='dif'){if(WPRE[v])Object.assign(T,WPRE[v])}else if(WPK.includes(k))T.dif=wsMatch(T);if(ng){ngSync();return}wsApply(true);optSync()}
function wsSegs(root,T,lock){for(const b of root.querySelectorAll('[data-ws]')){const[k,v]=b.dataset.ws.split(':'),on=String(T[k])===v;b.classList.toggle('on',on);b.setAttribute('aria-checked',on);b.disabled=!!lock}}
for(const id of ['ngWS','optWS']){const e=$(id);if(e)e.innerHTML=wsHTML()}
/* where a world saves itself (the lean-to, waking): Autosave. A permadeath world saves like any other; when you die in
   one, every save of that world is deleted (see die) */
const svSlot=()=>'0';
/* how fast the main menu's view drifts round its island (radians a second) */
const TPAN=.012;
const NG={size:WSIZES.includes(SIZE_PICK)?SIZE_PICK:'medium',look:LOOK,death:NEWDEATH};
function ngReset(){NG.ws=Object.assign({},NEWWS);NG.size=WSIZES.includes(SIZE_PICK)?SIZE_PICK:({s1:'small',m1:'small',l1:'medium'}[SIZE_PICK]||'medium');NG.look=LOOK;NG.death=NEWDEATH;ngSync()}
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
function ngSync(){if(!NG.ws)NG.ws=Object.assign({},NEWWS);wsSegs($('newgame'),NG.ws);for(const b of $('newgame').querySelectorAll('.seg:not([data-ws])')){const on=b.dataset.size?b.dataset.size===NG.size:b.dataset.death?b.dataset.death===NG.death:b.dataset.look===NG.look;b.classList.toggle('on',on);b.setAttribute('aria-checked',on)}
 const n=$('ngNote'),d=NG.death==='perma';if(n){n.textContent=d?"Permadeath worlds can't be made multiplayer.":'';n.style.display=d?'':'none'}}
function ngGo(){NEWDEATH=NG.death;NEWWS=Object.assign({},NG.ws);try{localStorage.setItem('tcNG',JSON.stringify(NEWWS))}catch(e){}if(NG.size!==WSIZE||NG.look!==LOOK){try{sessionStorage.setItem('tcAutoStart','1');sessionStorage.setItem('tcDeath',NG.death);sessionStorage.setItem('tcWS',JSON.stringify(NG.ws))}catch(e){}reloadWith(NG.size,NG.look)}else start()}

let AUTOSTART=false;try{AUTOSTART=sessionStorage.getItem('tcAutoStart')==='1';sessionStorage.removeItem('tcAutoStart')}catch(e){}
function optSync(){for(const b of $('options').querySelectorAll('.seg:not([data-ws])')){const v=b.dataset.vol&&b.dataset.vol.split(':'),on=v?SVOL[v[0]]===+v[1]:b.dataset.sprint?(b.dataset.sprint==='1')===staInf():+b.dataset.zoom===ZOOM;b.classList.toggle('on',on);b.setAttribute('aria-checked',on)};const g=NET.role&&NET.role!=='host',inW=state!=='title',w=$('optWS'),n=$('optWSn');if(w){w.style.display=inW?'':'none';wsSegs(w,WSET,g)}if(n){n.textContent=!inW?'':g?"This world's settings are the host's choice.":'';n.style.display=n.textContent?'':'none'}}
/* Controls: one list per way of playing */
const CTL={kb:[['W A S D','Move'],['Shift','Run'],['Space','Jump'],['F / Click','Use, pick up, gather'],['1 – 8 / Wheel','Hotbar slot'],['Shift + click','Move to bag / hotbar'],['Hold G / hold a slot','Drop a stack'],['I / C','Inventory and crafting'],['M / J','Map / journal'],['Z','Zoom'],['Q / Right-drag','Turn the view'],['Esc','Pause']],
 gp:[['Left stick','Move'],['LT','Run'],['A','Jump'],['X','Use, pick up, gather'],['RT','Use what you hold'],['LB / RB','Hotbar slot'],['X (inventory)','Move to bag / hotbar'],['D-pad down / hold B','Drop what you hold'],['Hold A (inventory)','Drop a stack'],['View / Y','Inventory and crafting'],['D-pad left / right','Map / journal'],['D-pad up','Zoom'],['Right stick','Turn the view'],['Start','Pause']],
 tc:[['Left stick','Move'],['Run','Run'],['Jump','Jump'],['Use','Use, pick up'],['Hotbar','Tap a slot'],['Hold a slot','Drop the stack'],['Bag','Inventory and crafting'],['Map button','Map and journal'],['Drag the island','Turn the view'],['Pause button','Pause']]};
/* Options: Sound, Game, Controls (its own Keyboard / Gamepad / Touch tabs) and Player */
let OPT_TAB='snd';
function optTab(k){OPT_TAB=k;for(const t of $('optTabs').querySelectorAll('.tab')){const on=t.dataset.otab===k;t.classList.toggle('on',on);t.setAttribute('aria-selected',on)}
 for(const d of $('options').querySelectorAll('[data-op]'))d.hidden=d.dataset.op!==k;if(k==='ctl')ctlTab('kb');if(k==='pl')optPlSync();requestAnimationFrame(()=>mFade($('options')))}
function ctlTab(k){const keys=Object.keys(CTL);if(typeof k==='number'){nSnd('ui_switch_tabs',.4);const cur=$('ctlTabs').querySelector('.tab.on');k=keys[(keys.indexOf(cur?cur.dataset.tab:'kb')+k+keys.length)%keys.length]}
 for(const t of $('ctlTabs').querySelectorAll('.tab')){const on=t.dataset.tab===k;t.classList.toggle('on',on);t.setAttribute('aria-selected',on)}
 const R=$('ctlRows');R.textContent='';for(const[a,b]of CTL[k]){const row=document.createElement('div'),ky=document.createElement('span'),ac=document.createElement('span');row.className='row';ky.className='key';ky.textContent=a;ac.textContent=b;row.append(ky,ac);R.append(row)}
 requestAnimationFrame(()=>{$('ctlRows').scrollTop=0;mFade($('options'))})}
/* ----
