------ menus: main menu, New Game, Options, Controls, Save / Load, Pause, Quit and the death screen. One shows at a
   time and Back returns to the one before. Arrow keys, WASD or the d-pad move the flint cursor between buttons; Enter,
   Space or A presses; Esc or B goes back (and leaves the pause menu) ---------- */
const MENUS=['title','newgame','options','controls','saves','pause','quit','dead','ach','coop'];let MENU='title',MSTACK=[],MF=null;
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
function menuOpen(id){if(MENU)MSTACK.push(MENU);if(id==='save'||id==='load'||id==='both'){svMode=id;renderSaves();id='saves'}if(id==='newgame')ngReset();if(id==='options')optSync();if(id==='ach'){ftDirty=1;ftRender()}if(id==='coop')coopSync();if(id==='controls')ctlTab('kb');if(id==='quit')$('qMsg').textContent="Anything you haven't saved will be lost.";show(id)}
function menuBack(){const id=MSTACK.pop();if(id)show(id);else if(MENU==='pause')resume()}
function menuEsc(){if(MENU==='pause')resume();else if(MENU&&MENU!=='title'&&MENU!=='dead')menuBack()}
function toTitle(){if(placing)endPlace();if(P&&P.slp>0){P.slp=0;fadeTo(0,0)}document.body.classList.remove('bagopen');state='title';MSTACK=[];show('title')}
/* New Game: the choices wait until Start. A different world size or player rebuilds the page (the island is built on
   load), then starts straight away */
/* what happens when you die, chosen for each new world: reload the last save, go back for your things, or permadeath
   (one life: the world's own save is deleted when you die) */
let DEATH='reload',PID=0,NEWDEATH='reload';try{const d=sessionStorage.getItem('tcDeath');if(d){sessionStorage.removeItem('tcDeath');NEWDEATH=d}}catch(e){}
/* where a world saves itself (the lean-to, waking): Autosave. A permadeath world saves like any other; when you die in
   one, every save of that world is deleted (see die) */
const svSlot=()=>'0';
/* how fast the main menu's view drifts round its island (radians a second) */
const TPAN=.012;
const NG={size:WSIZES.includes(SIZE_PICK)?SIZE_PICK:'medium',look:LOOK,death:NEWDEATH,mode:'sp'};
function ngReset(){NG.mode='sp';NG.size=WSIZES.includes(SIZE_PICK)?SIZE_PICK:({s1:'small',m1:'small',l1:'medium'}[SIZE_PICK]||'medium');NG.look=LOOK;NG.death=NEWDEATH;ngSync()}
/* scrolling menu lists: fade the bottom while there's more below */
function mFade(root){if(!root)return;for(const e of root.querySelectorAll('.mscroll'))e.classList.toggle('more',e.scrollTop+e.clientHeight<e.scrollHeight-4)}
addEventListener('scroll',e=>{const t=e.target;if(t&&t.classList&&t.classList.contains('mscroll'))mFade(t.parentNode)},true);
addEventListener('resize',()=>{if(MENU)mFade($(MENU))});
function ngSync(){const mp=NG.mode==='mp';if(mp&&NG.size==='xl')NG.size='large';
 for(const b of $('newgame').querySelectorAll('.seg')){const on=b.dataset.mode?b.dataset.mode===NG.mode:b.dataset.size?b.dataset.size===NG.size:b.dataset.death?b.dataset.death===NG.death:b.dataset.look===NG.look;b.classList.toggle('on',on);b.setAttribute('aria-checked',on);
  /* multiplayer: no X-Large (too big for phones), and dying always drops your bag (friends can get you up first) */if(b.dataset.size==='xl')b.style.display=mp?'none':''}
 const dr=$('ngDeath');if(dr)dr.style.display=mp?'none':'';
 const n=$('ngNote'),x=NG.size==='xl',d=NG.death==='perma';if(n){n.textContent=mp?'Multiplayer: the world is kept online so friends can join, now or later. Dying drops your bag, and friends can get you back up first.':x&&d?"Single player only: X-Large and Permadeath worlds can't be made multiplayer.":x?"Single player only: X-Large worlds are too big for phones to join.":d?"Single player only: Permadeath worlds can't be made multiplayer.":'';n.style.display=mp||x||d?'':'none'}}
function ngGo(){const mp=NG.mode==='mp';if(mp&&clOwned()>=CL_MAX){const n=$('ngNote');n.textContent=CL_FULLMSG;n.style.display='';return}NEWDEATH=mp?'things':NG.death;NGMP=mp;if(NG.size!==WSIZE||NG.look!==LOOK){try{sessionStorage.setItem('tcAutoStart','1');sessionStorage.setItem('tcDeath',NEWDEATH);if(mp)sessionStorage.setItem('tcMP','1')}catch(e){}reloadWith(NG.size,NG.look)}else start()}
/* a new multiplayer world goes online once it has started (28) */
let NGMP=false;try{NGMP=sessionStorage.getItem('tcMP')==='1';sessionStorage.removeItem('tcMP')}catch(e){}
let AUTOSTART=false;try{AUTOSTART=sessionStorage.getItem('tcAutoStart')==='1';sessionStorage.removeItem('tcAutoStart')}catch(e){}
function optSync(){for(const b of $('options').querySelectorAll('.seg')){const v=b.dataset.vol&&b.dataset.vol.split(':'),on=v?SVOL[v[0]]===+v[1]:b.dataset.sprint?(b.dataset.sprint==='1')===SPRINT_INF:+b.dataset.zoom===ZOOM;b.classList.toggle('on',on);b.setAttribute('aria-checked',on)}}
/* Controls: one list per way of playing */
const CTL={kb:[['W A S D','Move'],['Shift','Run'],['Space','Jump'],['F / Click','Use, pick up, gather'],['1 – 8 / Wheel','Hotbar slot'],['Shift + click','Move a stack between bag and hotbar'],['I / C','Inventory and crafting'],['M','Map'],['Z','Zoom'],['Q / Right-drag','Turn the view'],['Esc','Pause']],
 gp:[['Left stick','Move'],['LT','Run'],['A','Jump'],['X','Use, pick up, gather'],['RT','Use what you hold'],['LB / RB','Hotbar slot'],['X (inventory)','Move a stack between bag and hotbar'],['View / Y','Inventory and crafting'],['D-pad right','Map'],['D-pad up','Zoom'],['Right stick','Turn the view'],['Start','Pause']],
 tc:[['Left stick','Move'],['Run','Run'],['Jump','Jump'],['Use','Use, pick up'],['Hotbar','Tap a slot'],['Bag','Inventory and crafting'],['Map in hotbar','Open the map'],['Drag the island','Turn the view'],['Pause button','Pause']]};
function ctlTab(k){const keys=Object.keys(CTL);if(typeof k==='number'){nSnd('ui_switch_tabs',.4);const cur=$('controls').querySelector('.tab.on');k=keys[(keys.indexOf(cur?cur.dataset.tab:'kb')+k+keys.length)%keys.length]}
 for(const t of $('controls').querySelectorAll('.tab')){const on=t.dataset.tab===k;t.classList.toggle('on',on);t.setAttribute('aria-selected',on)}
 const R=$('ctlRows');R.textContent='';for(const[a,b]of CTL[k]){const row=document.createElement('div'),ky=document.createElement('span'),ac=document.createElement('span');row.className='row';ky.className='key';ky.textContent=a;ac.textContent=b;row.append(ky,ac);R.append(row)}
 requestAnimationFrame(()=>{$('ctlRows').scrollTop=0;mFade($('controls'))})}
/* ----