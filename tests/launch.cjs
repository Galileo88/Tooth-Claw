// Exercise the New Game buttons and page handoff without rendering or saving a world.
const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm');
const src=name=>fs.readFileSync(__dirname+'/../src/js/'+name+'.js','utf8');
function section(name,begin,end){
 const s=src(name),a=s.indexOf(begin),b=s.indexOf(end,a+1);
 assert.ok(a>=0&&b>a,begin);return s.slice(a,b)}
const init=section('04-game-core','const WORLD_LAYOUT=', '/* Reuse the same meshes')+
 section('20-menus','let AUTOSTART=', 'function optSync');
const buttons=section('19-input','function reloadWith(', '/* dropping by holding')+
 section('20-menus','function ngGo(', 'let AUTOSTART=')+
 section('20-menus', "$('ngTest').addEventListener", "$('testGrid')")+
 section('21-saving', "$('ngStart').addEventListener", "$('again')");
{
 const parse=vm.runInNewContext(init+';parseWorldSeed');
 for(const bad of ['M-2147483648-4','L-1-5','Q-99-4','S-1',''])assert.equal(parse(bad),null);
 assert.equal(parse(' xl-2147483647-4 ').size,'xl');
 assert.equal(parse('M-0-3').layout,3);
}
for(const test of [true,false])for(const blocked of ['none','session','history','lost']){
 const storage=new Map(),handlers={},calls=[];
 const access=()=>{if(blocked==='session')throw Error('blocked')};
 const env={
  seedInput:{value:'S-0-4'},WSEED:0,LMV:4,
  NG:{size:'small',look:'man',ws:{needs:1,temp:0},death:'things'},
  NEWWS:{},NEWDEATH:'reload',DBG:{},document:{body:{classList:{contains:()=>false}}},
  localStorage:{getItem:()=>null,setItem(){}},
  sessionStorage:{getItem(k){access();return storage.get(k)??null},
   setItem(k,v){access();storage.set(k,v)},removeItem(k){access();storage.delete(k)}},
  location:{hash:'',reload(){calls.push('reload')}},
  history:{state:{keep:1},replaceState(state,_,url){
   if(blocked==='history')throw Error('blocked');
   this.state=structuredClone(state);if(url)env.location.hash=url}},
  $:id=>({addEventListener(type,fn){handlers[id]=fn}}),start:t=>calls.push(t)
 };
 const page=()=>vm.createContext({...env});
 vm.runInContext(init+buttons,page());
 const click=handlers[test?'ngTest':'ngStart'];
 click({type:'click'});assert.deepEqual(calls,[test]);
 env.seedInput.value='M-1006958957-4';Object.assign(env.NG,{size:'medium',look:'woman'});click({type:'click'});
 assert.deepEqual(calls,[test,'reload']);
 if(blocked==='lost')storage.clear();
 const got=vm.runInContext(init+';[WSIZE,LOOK,AUTOSTART,AUTOTEST,NEWWS.temp,NEWDEATH,launch.world.seed,launch.world.layout]',page());
 assert.deepEqual([...got],['medium','woman',true,test,test?undefined:0,test?'reload':'things',1006958957,4]);
 assert.equal(env.history.state.keep,1);
 assert.equal(vm.runInContext(init+';AUTOSTART',page()),false);
}
// The page behind everything shows as a line at the bottom of an iPhone, so it stays black in every style sheet.
{
 const css=__dirname+'/../src/css/';let black=0;
 for(const f of fs.readdirSync(css))for(const [,sel,body] of fs.readFileSync(css+f,'utf8').replace(/\/\*[^]*?\*\//g,'').matchAll(/([^{}]+)\{([^{}]*)\}/g)){
  if(!sel.split(',').some(s=>/^(html|body|:root)$/.test(s.trim())))continue;
  for(const [,v] of body.matchAll(/(?:^|;)\s*background(?:-color)?:([^;]+)/g)){assert.equal(v.trim(),'#000',f+' colours the page');black++}}
 assert.equal(black,1);
 // The world is drawn behind the loading screen, so it stays hidden until that lifts, and it has to come after it.
 assert.ok(fs.readFileSync(css+'boot.css','utf8').includes('#boot:not(.out)~*:not(#rot){visibility:hidden!important}'));
 const page=fs.readFileSync(__dirname+'/../src/index.html','utf8');
 for(const id of ['gl','cv','hud','hotbar'])assert.ok(page.indexOf('id="boot"')<page.indexOf('id="'+id+'"'),id+' is not behind the loading screen');
}
console.log('PASS Start and Test World buttons, same world, reload, blocked storage and single use');
{
 const timers=[],B={on:true,progress(){}},performance={now:()=>0},el={style:{},classList:{add(){}}};
 const finish=vm.runInNewContext(section('22-splash-loading','function finish()', '/* after the splash press')+';finish',
  {B,el,performance,AUTOSTART:false,state:'title',MENU:'newgame',setPhase(){},setTimeout:fn=>timers.push(fn)});
 finish();
 B.on=true;
 timers.shift()();
 assert.notEqual(el.style.display,'none','old splash timer must not hide loading');
 B.after=()=>{B.on=true};
 finish();assert.equal(timers.length,0,'nested load stays visible');
 finish();timers.shift()();assert.equal(el.style.display,'none');
 console.log('PASS loading overlay stays visible through consecutive loads');
}
// Run the real loading loop, menu transition and world entry with no network,
// persistent saves, browser or renderer. A callback that never runs must fail.
const startup=section('04-game-core','function boot()', '/* ----')+
 section('16-hud','function start(test=', '/* the fallback')+
 section('16-hud','function show(id)', 'function openCraft')+
 section('16-hud','function pause()', 'function resume()')+
 section('20-menus','function menuOpen(id)', 'function menuBack')+
 section('20-menus','function setupTestWorld()', 'function testGroups')+
 section('22-splash-loading','const BOOT=', 'return B})();')+'return B})();';
for(const test of [false,true])for(const path of ['reload','early','audio','error']){
 const frames=[],timers=[],elements=new Map(),noop=()=>{};
 let clock=0,saves=0,builds=0,draws=0,warmed=0;const fades=[];
 function $(id){
  if(!elements.has(id)){
   const classes=new Set(id==='title'?['on']:[]);
   elements.set(id,{style:{},dataset:{},querySelectorAll:()=>[],classList:{
    add:k=>classes.add(k),remove:k=>classes.delete(k),contains:k=>classes.has(k),
    toggle:(k,v)=>v?classes.add(k):classes.delete(k)}})}
  return elements.get(id)}
 const env={$,window:{AudioContext:class {resume(){}}},document:{body:$('body')},MOBILE:false,performance:{now:()=>clock},
  requestAnimationFrame:fn=>frames.push(fn),setTimeout:fn=>timers.push(fn),addEventListener:noop,
  navigator:{},localStorage:{getItem:()=>null},sessionStorage:{getItem:()=>null},
  AUTOSTART:true,AUTOTEST:test,PENDLOAD:null,ready:false,fresh:false,state:'title',
  MENU:'title',SHOWN:'title',MENUS:['newgame','title','pause','testItems'],MSTACK:[],
  JOBS:[()=>{builds++;env.fresh=true}],LATE:[noop,noop],
  // Every menu is prepared behind the loader, and one that fails must not hold it up.
  MENU_WARM:Array.from({length:7},(_,i)=>()=>{
   warmed++;assert.notEqual($('boot').style.display,'none');
   if(i===3)throw Error('Menu unavailable')}),r3Resize:noop,logEv:noop,
  menuFocus:noop,mFade:noop,uiClick:noop,slotTip:noop,fitGameHUD:noop,touchFirst:()=>false,
  inMode:'kb',WSIZE:'small',WSEED:0,LMV:4,seedText:()=> 'S-0-4',fadeTo:(...args)=>fades.push(args),P:{known:{},wake:5.5},NEWDEATH:'reload',NEWWS:{},WPRE:{peace:{}},WDEF:()=>({}),
  wsApply:noop,wsTake:noop,REC:[{id:'axe'}],cam:{},scrF:()=>[10,20],sndUnlock:noop,
  console:{error:noop},eruView:()=>null,ngReset:noop,renderTestItems:noop,updInv:noop,autoSave:()=>saves++};
 if(path==='audio')env.sndUnlock=()=>{throw Error('Audio unavailable')};
 if(path==='error')env.wsApply=()=>{throw Error('Settings unavailable')};
 const page=vm.createContext(env);
 vm.runInContext(startup+';boot()',page);
 timers.shift()();
 if(path==='early'){
  env.AUTOSTART=false;
  vm.runInContext("BOOT.on=false;show('newgame');start(AUTOTEST)",page);
 }else if(path==='reload'){
  vm.runInContext("BOOT.runAfter(()=>{throw Error('unrelated loader callback')})",page);
 }
 // One wait to the player: the bar never runs back or fills early, and the tip stays the same.
 let bar=0,tip='';const covered=()=>$('boot').style.display!=='none'&&vm.runInContext('BOOT.on',page);
 for(let tick=0;tick<40;tick++){
  clock+=100;
  const loader=vm.runInContext('BOOT',page);
  if(loader.warming){
   assert.ok(loader.on);assert.deepEqual(fades,[]);
   loader.warming.pending=path==='early';
   draws++;loader.spawnFrame()
  }
  for(const fn of [...timers.splice(0),...frames.splice(0)])fn();
  if(covered()&&$('bootTip').textContent){
   const at=parseFloat($('bootBar').style.width)||0;
   assert.ok(at>=bar,path+': bar went back from '+bar+' to '+at);bar=at;
   if(at===100)assert.equal(warmed,7,'full only when everything is ready');
   tip=tip||$('bootTip').textContent;assert.equal($('bootTip').textContent,tip,'tip changed while waiting')}}
 if(path!=='error')assert.equal($('bootBar').style.width,'100.0%');
 assert.equal(builds,1);
 if(path==='error'){
  assert.equal(env.MENU,'newgame');
  assert.match($('ngNote').textContent,/Settings unavailable/);
  assert.equal(saves,0);continue}
 assert.equal(env.state,test?'pause':'play');
 assert.equal(env.MENU,test?'testItems':null);
 assert.equal($('title').classList.contains('on'),false);
 assert.equal($('newgame').classList.contains('on'),false);
 assert.equal($('testItems').classList.contains('on'),test);
 assert.equal($('boot').style.display,'none');
 assert.equal(draws,path==='early'?12:9);assert.equal(warmed,7);
 assert.deepEqual(fades,test?[]:[[1,0],[0,3.2]]);
 assert.equal(saves,test?0:1);
}
console.log('PASS world build through menu dismissal, gameplay and test item picker');
