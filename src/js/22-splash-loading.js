/* ---------- studio logo, splash and loading screen ----------
   One black screen (#boot) covers everything from the first paint until the game is ready to show:
   1. the SuperBusy Studios logo (video/superbusy_logo.mp4, 8 s). It plays straight away, with sound where it's allowed
      (in a wrapped PC or phone app always; in a browser only after a click or tap, so there it plays silent). Once it
      has been seen to the end once, any press skips it. Meanwhile the menu's world builds behind it.
   2. splash: "Press any button" ("Tap to start" on phones). That press starts the game's audio, then
   3. loading: a bar, while anything is still being built (the world, then the models baked after it). The menu (or the
      game) only appears once all of it is done.
   A page reloaded to go straight into a game (New Game at another size, or loading a save) skips 1 and 2: it shows the
   loading bar and starts the game when everything is ready. Starting a game that needs a new world from the menu also
   shows the loading bar while it builds. While the screen is up, keys, taps and pad buttons go to it, not the menus. */
const BOOT=(()=>{const el=$('boot'),press=$('bootPress'),vid=$('logoVid'),load=$('bootLoad'),bar=$('bootBar'),tip=$('bootTip');
 const TIPS=['Climb up a vine to get to the top of a cliff.',
  'Jumping off a cliff will hurt you. Use a vine instead.',
  'Rest in your lean-to during the day to save your game.',
  'Sleep in your lean-to at night to skip to morning.',
  'Cook your meat on a fire. Raw meat does not help much.',
  'Fill your waterskin at a lake. A drink gives you more energy.',
  'Watch out for raptors hiding in tall grass!',
  'Flying dinosaurs attack in the daytime. Stay near trees or a fire.'];
 /* (a reload to join a friend's world of another size counts too: no logo, no 'press to start') */
 const intoGame=AUTOSTART||PENDLOAD!=null||(()=>{try{return sessionStorage.getItem('tcJoin')!=null||sessionStorage.getItem('tcCloud')!=null}catch(e){return false}})();
 let seen=false;try{seen=localStorage.getItem('tcLogoSeen')==='1'}catch(e){}
 /* The bar's shares follow the time each part takes: the world, then its models (most of it), then the first frames of
    the game. A visit to the title needs only the world. */
 const WORLD=.2,SPAWN=.93,B={on:true,phase:'',prog:0,shownAt:0,minT:0,after:null,downAt:-1e9,world:intoGame?.2:1};
 const modelBar=()=>WORLD+(SPAWN-WORLD)*Math.min(1,lateI/LATE.length);
 /* one wait can hand over to the next with no gap: it stays one wait, with the same tip, and the bar carries on */
 const carriesOn=()=>performance.now()-B.downAt<1000;
 const setPhase=ph=>{/* splash to loading: the splash fades to black round its logo (css .xf) */const xf=ph==='load'&&B.phase==='press';el.classList.toggle('xf',xf);if(xf)setTimeout(()=>el.classList.remove('xf'),900);
  B.phase=ph;el.dataset.phase=ph;if(ph==='load'){B.shownAt=performance.now();if(!carriesOn())tip.textContent=TIPS[Math.floor(Math.random()*TIPS.length)]}};
 B.progress=p=>{B.prog=Math.max(B.prog,Math.min(1,p));bar.style.width=(B.prog*100).toFixed(1)+'%'};
 /* everything the first minutes of play need: the world and its models (baked one at a time after it) */
 const allBuilt=()=>ready&&lateI>=LATE.length;
 B.runAfter=fn=>{if(B.on)B.after=fn;else fn()};
 // Keep the loader over the real spawn camera while the renderer uploads the
 // model atlas and prepares nearby trees. An existing load may still have its own timer.
 B.prepareSpawn=()=>{
  B.warming={frames:0,menus:0,release:!B.on};
  if(!B.on){el.style.display='';el.classList.remove('out');if(!carriesOn())B.prog=0;B.on=true;setPhase('load')}
  B.progress(SPAWN)
 };
 B.spawnFrame=()=>{
  const w=B.warming;
  w.frames++;
  // One menu a frame. A menu that fails here still opens normally later.
  if(w.frames>1&&w.menus<MENU_WARM.length){
   try{MENU_WARM[w.menus++]()}catch(e){logEv('menu warm-up failed '+e)}
   B.progress(SPAWN+(1-SPAWN)*w.menus/MENU_WARM.length);return}
  if(!w.release||w.frames<5||(w.pending&&w.frames<12))return;
  B.warming=null;
  finish()
 };
 function finish(){
  if(!B.on)return;
  if(B.warming){B.warming.release=true;return}
  B.on=false;B.downAt=performance.now();setPhase('done');
  const fn=B.after;B.after=null;
  try{
   if(AUTOSTART){AUTOSTART=false;start(AUTOTEST)}
   else if(fn)fn()
  }finally{
   if(!B.on){
    B.progress(1);
    if(state==='play'&&P.wake>0){fadeTo(1,0);fadeTo(0,3.2)}
    el.classList.add('out');
    setTimeout(()=>{if(!B.on)el.style.display='none'},650)}}
  if(state==='title'&&MENU==='title'){try{menuFocus($('start'))}catch(e){}}}
 /* after the splash press (or straight away for a reload into a game): the menu as soon as it's all built, else the bar */
 /* into a game (a reload): world and models; to the title: just its island, the models bake on behind the menus, and a
    game started before they're done waits for them (B.afterModels). A world of another size reloads anyway, so on the
    title the wait for models was the first half of a double wait */
 const upReady=()=>intoGame?allBuilt():ready;
 function next(){if(upReady())finish();else setPhase('load')}
 function toSplash(){try{vid.pause()}catch(e){}vid.removeAttribute('src');vid.load();setPhase('press')}
 function startAudio(){try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();AC.resume()}catch(e){AC=null}try{sndUnlock();sPreload()}catch(e){}}
 function playLogo(){setPhase('logo');let done=false;const end=()=>{if(done)return;done=true;toSplash()};
  vid.onended=()=>{seen=true;try{localStorage.setItem('tcLogoSeen','1')}catch(e){}end()};vid.onerror=end;{let left=12000;const tk=setInterval(()=>{if(done){clearInterval(tk);return}if(!rotOn())left-=250;if(left<=0){clearInterval(tk);end()}},250)}/* the safety skip doesn't count time spent turned upright */
  vid.muted=false;vid.currentTime=0;const p=vid.play();if(p&&p.catch)p.catch(()=>{vid.muted=true;vid.play().catch(end)})}
 /* held upright, the "turn your phone sideways" notice covers everything: the logo waits for it (and pauses if the phone
    is turned upright part way through), and taps on the notice don't count as presses */
 const rotOn=()=>{const r=$('rot');return!!r&&getComputedStyle(r).display!=='none'};
 const rotWatch=()=>{if(B.phase==='logo'&&!vid.ended){if(rotOn())vid.pause();else if(vid.paused&&B.logoGo)vid.play().catch(()=>{})}};
 addEventListener('resize',rotWatch);addEventListener('orientationchange',()=>setTimeout(rotWatch,250));
 function whenLand(fn){if(!rotOn())return fn();const t=setInterval(()=>{if(!rotOn()){clearInterval(t);fn()}},200)}
 function onPress(){if(rotOn())return;if(B.phase==='press'){startAudio();next()}else if(B.phase==='logo'&&seen)toSplash()}
 /* while the screen is up, input is its own: nothing reaches the menus behind it */
 const keep=e=>{if(!B.on)return;e.stopImmediatePropagation();if(e.type==='keydown'&&!e.repeat&&!/^(F5|F11|F12)$/.test(e.key))onPress();else if(e.type==='pointerdown')onPress()};
 for(const t of['keydown','keyup','pointerdown','pointerup','click','touchstart','touchend','wheel','contextmenu'])addEventListener(t,keep,true);
 /* pad buttons: a browser doesn't count them as a press that allows sound, so the logo may play silent after one */
 let padHeld=true;(function padPoll(){if(!B.on)return;let any=false;try{for(const p of navigator.getGamepads?navigator.getGamepads():[])if(p&&p.buttons.some(b=>b.pressed))any=true}catch(e){}
  if(any&&!padHeld)onPress();padHeld=any;requestAnimationFrame(padPoll)})();
 /* the loading bar fills with the world build and then the models baked after it, and goes as soon as both are
    done (and it has been up a moment, so it never just flashes) */
 (function loadTick(){if(!B.on)return;if(!B.warming)B.progress(ready&&intoGame?modelBar():B.prog);
  if(B.phase==='load'&&!B.hold&&upReady()&&performance.now()-B.shownAt>=B.minT)finish();requestAnimationFrame(loadTick)})();
 /* a game started from the menus while the models are still baking: the bar until they're done, then the game */
 B.afterModels=fn=>{if(allBuilt()||B.on){fn();return}el.style.display='';el.classList.remove('out');B.on=true;B.prog=0;B.after=fn;B.minT=500;setPhase('load');
  const w=()=>{if(!B.on)return;B.progress(.8*Math.min(1,lateI/LATE.length));if(allBuilt()&&performance.now()-B.shownAt>=B.minT)finish();else requestAnimationFrame(w)};requestAnimationFrame(w)};
 /* starting a game whose world still has to be made (from the menu or after dying): the bar, while newGame runs */
 B.loadThen=fn=>{el.style.display='';el.classList.remove('out');B.on=true;if(!carriesOn())B.prog=0;B.progress(.4);B.minT=900;setPhase('load');
  requestAnimationFrame(()=>requestAnimationFrame(()=>{
   /* the screen always comes down, even if building throws (the error is still reported) */
   try{fn()}catch(e){B.err=e;setTimeout(()=>{throw e})}B.progress(ready?modelBar():.4);const wait=()=>{if(performance.now()-B.shownAt>=B.minT&&allBuilt())finish();else{if(ready&&!B.warming)B.progress(modelBar());requestAnimationFrame(wait)}};wait()}))};
 press.textContent=MOBILE?'Tap to start':'Press any button';
 if(intoGame){B.minT=1200;setPhase('load')}else{setPhase('logo');whenLand(()=>{B.logoGo=1;playLogo()})}
 return B})();
