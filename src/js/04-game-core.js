= Terrasaura: game ===== */
const $=id=>document.getElementById(id);
/* one random source for everything. It can be restarted from a seed: each world is built from its own seed (WSEED), so
   the same seed always builds the same island, and a save only has to keep the seed plus what has changed since */
let RS=mkR((Math.random()*2**31)|0);const R=()=>RS(),reseed=s=>{RS=mkR(s)},newSeed=()=>(Math.random()*2**31)|0;let WSEED=0,BH0=new Uint32Array(0),BH1=new Uint32Array(0);
const cv=$('cv'),c=cv.getContext('2d'),pb=mkC(8,8),px=pb.getContext('2d'),ovC=mkC(8,8),ovX=ovC.getContext('2d');
/* world size, picked on the title screen (picking one reloads the page): small is the original island */
/* A phone can report its primary pointer late during a reload. A touchscreen
   with no hovering pointer is enough to start with the mobile controls. */
function touchFirst(){
 return matchMedia('(pointer:coarse)').matches||
  (navigator.maxTouchPoints>0&&matchMedia('(hover:none)').matches)}
/* A size or character change reloads the page. Carry the controls used to
   select the game across that one navigation, even if input detection is late. */
const MOBILE=(()=>{
 let touch=false;
 try{touch=sessionStorage.getItem('tcTouch')==='1';sessionStorage.removeItem('tcTouch')}catch(e){}
 return touch||touchFirst()})();
/* SIZE_PICK: the size last picked on New Game (lit there next time). WSIZE: the world this page builds. Going straight
   into a game (New Game at another size, or loading a save of another size, reloads the page with tcAutoStart/tcLoad
   set) builds that game's size; otherwise the page is the main menu, whose background is always a quick Small world */
/* world sizes, 256 apart; every one also runs on a phone (the biggest only a little over the old phone limit, 1024) */
// A new world can require a reload. Keep the launch request on this
// history entry too, so a blocked session store cannot drop the selection.
const WORLD_LAYOUT=4;
const seedSizes={S:'small',M:'medium',L:'large',XL:'xl'};
function seedText(size,seed,layout){
 const key=Object.keys(seedSizes).find(k=>seedSizes[k]===size);
 return key?key+'-'+seed+'-'+layout:''}
function parseWorldSeed(text){
 const m=/^(S|M|L|XL)-([0-9]{1,10})-([0-9])$/.exec(text.trim().toUpperCase());
 if(!m||+m[2]>2147483647||+m[3]>WORLD_LAYOUT)return null;
 return {size:seedSizes[m[1]],seed:+m[2],layout:+m[3]}}
function takeLaunch(){
 let request=null;
 try{
  const {tcLaunch,...rest}=history.state||{};
  if(tcLaunch){history.replaceState(rest,'');request=tcLaunch}
 }catch(e){}
 try{
  const raw=sessionStorage.getItem('tcLaunch');
  if(raw){sessionStorage.removeItem('tcLaunch');request??=JSON.parse(raw)}
 }catch(e){}
 if(request?.world){const w=parseWorldSeed(request.world);if(!w||w.size!==request.size)return null;request.world=w}
 return request&&['small','medium','large','xl'].includes(request.size)&&
  ['man','woman'].includes(request.look)&&['play','test'].includes(request.mode)?request:null}
const launch=takeLaunch();
const WSZ={small:384,medium:640,large:896,xl:1152,s1:192,m1:384,l1:512},
 SIZE_PICK=(()=>{let s=null;try{s=localStorage.getItem('dinoIsleSize')}catch(e){}return WSZ[s]?s:'medium'})(),
 WSIZE=(()=>{if(launch)return launch.size;let s=null,go=false;try{go=['1','test'].includes(sessionStorage.getItem('tcAutoStart'))||sessionStorage.getItem('tcLoad')!=null||sessionStorage.getItem('tcJoin')!=null||sessionStorage.getItem('tcCloud')!=null;/* opening a shared world counts too (without it a world of another size reloaded for ever) */const m=/size=(small|medium|large|xl|s1|m1|l1)/.exec(location.hash);s=m?m[1]:SIZE_PICK}catch(e){}
  return go&&WSZ[s]?s:'small'})();
/* the player: an early human, a man or a woman (picked on the title screen, like the world size) */
let HLOOK=null;
const LOOK=(()=>{if(launch)return launch.look;let s=null;try{const m=/look=(man|woman)/.exec(location.hash);s=m?m[1]:localStorage.getItem('dinoIsleLook')}catch(e){}return s==='woman'?'woman':'man'})();
/* Reuse the same meshes, animation frames and texture patterns for every outfit.
   Index zero preserves the original art, including on older saves. */
const CHAR_COLORS={
 tone:[['Sunlit','#c48656'],['Ivory','#f4d0ad'],['Sand','#e8ae82'],['Copper','#ac6946'],['Umber','#825036'],['Ebony','#563327']],
 hairTint:[['Dark brown','#4e3226'],['Black','#272329'],['Chestnut','#875334'],['Auburn','#a3492e'],['Blond','#e3ba6e'],['Gray','#92908a'],['White','#eee5d7']],
 clothTint:[['Natural hide','#9c7652'],['Ochre','#b74434'],['Clay','#d27738'],['Honey','#d6a83b'],['Moss','#659354'],['Indigo','#4578ae'],['Berry','#925a94'],['Charcoal','#424048'],['Chalk','#ded5bd']]};
const CHAR_KEYS=Object.keys(CHAR_COLORS),CHAR_MAP=new Map();
for(const k of CHAR_KEYS)CHAR_COLORS[k].forEach(([,color],i)=>{
 if(!i)return;
 const shade=(factor,light=0)=>'#'+color.slice(1).match(/../g).map(c=>Math.round(parseInt(c,16)*factor+255*light).toString(16).padStart(2,'0')).join('');
 mat(k+i,[shade(.42),shade(.73),color,shade(.72,.28)],shade(.24))});
function charStyle(o={}){
 const s={look:o.look==='woman'?'woman':'man'};
 for(const k of CHAR_KEYS)s[k]=Number.isInteger(o[k])&&CHAR_COLORS[k][o[k]]?o[k]:0;
 return s}
let MY_STYLE=charStyle({look:LOOK}),styleChosen=false;
try{styleChosen=sessionStorage.getItem('tcJoinStyle')==='1';sessionStorage.removeItem('tcJoinStyle')}catch(e){}
try{const s=JSON.parse(localStorage.getItem('tcCharacter'));if(s)MY_STYLE=charStyle(s)}catch(e){}
const charKey=s=>[s.look,s.tone,s.hairTint,s.clothTint].join('/');
function charPalette(p){
 if(!p.tone&&!p.hairTint&&!p.clothTint)return null;
 const s=charStyle(p),key=charKey(s);
 if(!CHAR_MAP.has(key)){
  const a=Uint16Array.from(MAT,(_,i)=>i);
  if(s.tone)a[MI.skin]=MI['tone'+s.tone];
  if(s.hairTint)a[MI.hair]=MI['hairTint'+s.hairTint];
  if(s.clothTint){const dye=MI['clothTint'+s.clothTint];
   if(s.look==='woman')a[MI.buck]=dye;else a[MI.furV]=a[MI.fur]=dye}
  CHAR_MAP.set(key,a)}
 return CHAR_MAP.get(key)}
function charBake(s,frames,dirs){
 const old=HLOOK;HLOOK=s.look;
 try{return bake(frames,dirs,{palette:charPalette(s)})}finally{HLOOK=old}}
/* WSC: how many times wider than the original; BSC: how much bigger each biome region is */
const WPAR={s1:[1,.5,12,40,15,40,60,1],m1:[1.5,1,18,60,26,64,88,1.25],l1:[1.8,1.25,20,66,30,72,96,1.3],
 small:[1.5,1,18,60,26,64,88,1.25],medium:[2,1.35,21,67,29,69,93,1.32],large:[2.35,1.6,23,72,31,74,98,1.38],xl:[2.6,1.8,25,75,32,77,101,1.41]}[WSIZE];
/* the sizes on the New Game screen (the old ones only come back through a save made before the sizes doubled) */
const WSIZES=['small','medium','large','xl'];
const LOG_SECONDS=30,SMELT_T=LOG_SECONDS,REFUEL_AT=5;
const logFuel=k=>k==='alog'?2*LOG_SECONDS:LOG_SECONDS;
const N=WSZ[WSIZE],WSC=N/192,BSC=WPAR[0],CLIFF=8,OX=N*16,FMAX=4*LOG_SECONDS,B4=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v=>v/16);
/* view zoom: 1x, 1.2x or 1.4x, stepped with Z or the d-pad's up (zoomStep), on touch screens set in
   Options, kept between visits (an old 1.5x or 2x becomes 1.4x); the pixel scale stays a whole number so the art stays
   crisp, and each step is at least one more (see resize) */ const ZOOMS=[1,1.2,1.4];let ZOOM=(()=>{try{const z=+localStorage.getItem('dinoIsleZoom');return ZOOMS.includes(z)?z:z>1?1.4:1}catch(e){return 1}})();
/* the old device setting (infinite sprint/stamina): now a world setting; this is only the default for New Game and old saves */
let CYCLE=1440;/* a whole day in seconds: World settings, Day length */
/* World settings: picked on New Game, saved with the world, changed later from Options, Game (in co-op by the host only;
   the guests get the host's in every snap). dif: peace / easy / normal / hard (creature damage, how far predators notice
   you and how long they keep after you; peaceful: nothing attacks you), map: exp (explore) / rev (revealed), comp: the
   compass, day: short / normal / long, pvp: players can hurt each other (co-op), inf: infinite stamina */
const WDEF=()=>({legacyCold:0,needs:1,temp:1,sleep:1,dif:'normal',dmg:'normal',aw:'normal',map:'exp',comp:1,lmq:0,day:'normal',pvp:1,inf:0,nm:0}),WSET=WDEF();/* nm: names over the other players (dg237); lmq: a ? on the map where each landmark not yet found is (dg303) */
/* dmg: how hard creatures hit you (none: nothing attacks you at all); aw: predators, how far off they notice you and how long they keep after you */
const DIFK={none:0,low:.6,normal:1,high:1.4},AWK={calm:.75,normal:1,alert:1.3},DAYLEN={short:720,normal:1440,long:2880};
const WPEACE=()=>WSET.dmg==='none',WAW=()=>AWK[WSET.aw]||1,staInf=()=>!!WSET.inf;
/* difficulty presets the map and compass (each can still be changed on its own) */
/* the difficulties are presets of damage, predators, map and compass; change any of those and it's Custom */
const WPRE={peace:{needs:0,temp:0,sleep:0,dmg:'none',aw:'normal',map:'rev',comp:1,lmq:0},easy:{needs:0,temp:0,sleep:0,dmg:'low',aw:'calm',map:'rev',comp:1,lmq:1},normal:{needs:1,temp:1,sleep:1,dmg:'normal',aw:'normal',map:'exp',comp:1,lmq:0},hard:{needs:1,temp:1,sleep:1,dmg:'high',aw:'alert',map:'exp',comp:0,lmq:0}},WPK=['needs','temp','sleep','dmg','aw','map','comp','lmq'];
const wsMatch=T=>{for(const d in WPRE)if(WPK.every(k=>String(WPRE[d][k])===String(T[k])))return d;return'custom'};
let SPRINT_INF=(()=>{try{return localStorage.getItem('dinoIsleSprint')==='1'}catch(e){return false}})();
let W=1,H=1,DPR=1,S=3,pbW=8,pbH=8,now=0,state='title',ready=false,ovI=null,ov32=null,LVb=null,WMb=null,frameNo=0;
let T,MIX,COAST,BLK,OCN,ISL,START=[N/2,N/2],props,pg,fires,dinos,drops,parts,texts,decor,NEAR,SDT,P,time,dayN,gid,shake=0,flash=0,spawnT=0,rexRoar=0,HITSTOP=0,BACK={rex:0,spino:0},anyDead=false,mb,WP=[],kronoSeen=0,fresh=false;
const cam={x:0,y:N*8},keys={},joy={on:false,x:0,y:0};let actQ=false,useQ=false,jumpQ=false,actHeld=false,runOn=false,AC=null,muted=false;
const SPR={},ICO={};
const SP={
 compy:{hp:3,spd:3.4,wsp:1.3,dmg:4,aggro:5.5,reach:.45,r:.2,meat:1,wind:.25,cool:.8,carn:1,cyc:.37,rcyc:.97,sh:4,kb:.5,hz:9,tr:10},
 raptor:{hp:20,spd:3.6,wsp:1.4,dmg:10,aggro:8,reach:.7,r:.3,meat:2,wind:.32,cool:1,carn:1,cyc:.44,rcyc:1.03,sh:8,kb:.35,hz:19,tr:9},
 trike:{hp:35,spd:3.2,wsp:.8,dmg:18,aggro:0,reach:1.2,r:.62,meat:5,wind:.4,cool:1.3,cyc:.47,rcyc:1.1,tcyc:2.4,sh:17,kb:.15,hz:24,tr:4},
 rex:{hp:100,spd:2.9,wsp:1.1,dmg:34,aggro:9,reach:1.5,r:.85,meat:10,wind:.5,cool:1.5,carn:1,cyc:1.05,rcyc:2.2,sh:24,kb:.06,hz:46,tr:4},
 spino:{hp:95,spd:3.1,wsp:1,dmg:28,aggro:7,reach:1.8,r:.9,meat:10,wind:.5,cool:1.4,carn:1,cyc:.8,rcyc:1.65,sh:26,kb:.06,hz:40,tr:3.4,bio:[1,4],home:[4,1]},
 stego:{hp:75,spd:2.4,wsp:.7,dmg:22,aggro:0,reach:2,r:.9,meat:8,wind:.55,cool:1.8,cyc:.49,rcyc:1.15,sh:24,kb:.05,hz:36,tr:1.3,bio:[2,5]},
 pachy:{hp:28,spd:4.1,wsp:1,dmg:9,aggro:0,reach:.7,r:.45,meat:3,wind:.25,cool:1.2,cyc:.57,rcyc:1.84,sh:12,kb:.2,hz:22,tr:5,bio:[6,7]},
 para:{hp:20,spd:4,wsp:.9,dmg:0,aggro:0,reach:.8,r:.55,meat:4,wind:.4,cool:1.2,cyc:.73,tcyc:1.46,rcyc:2,sh:15,kb:.2,hz:30,tr:4.5,bio:[2,3,4]},
 bronto:{hp:130,spd:2.4,wsp:.85,dmg:30,aggro:0,reach:1.8,r:1.35,meat:12,wind:.85,cool:1.7,cyc:.74,rcyc:1.23,sh:38,kb:.02,hz:70,tr:1.8,home:[2],open:1},
 quetz:{hp:30,spd:5,wsp:1.4,dmg:14,aggro:0,reach:3.4,r:1,meat:4,cool:1.4,carn:1,fly:1,sh:34,kb:.1,hz:64,tr:2},
 ptero:{hp:6,spd:6.2,wsp:4.2,dmg:8,aggro:11,reach:.6,r:.35,meat:1,cool:1,carn:1,fly:1,sh:5,kb:0,hz:8,tr:2.6},
 leeds:{hp:160,spd:1.7,wsp:.9,dmg:0,aggro:0,reach:2,r:1.9,meat:16,wind:.5,cool:2,aq:1,body:[2.3,2.8,.7],cyc:1.5,rcyc:1.5,sh:44,kb:.004,hz:30,tr:.7},/* Leedsichthys: a giant filter-feeding fish, harmless (30-leedsichthys) */
 elasmo:{hp:40,spd:2.4,wsp:1.2,dmg:16,aggro:7,carn:1,/* hunts swimmers and rafts, fights off a kronosaurus (dg196) */reach:2.4,r:1.1,meat:6,wind:.45,cool:1.4,aq:1,body:[1.75,1.55,.45],cyc:1.4,rcyc:1.4,sh:22,kb:.05,hz:36,tr:2.2},
 krono:{hp:100,spd:3.2,wsp:1.4,dmg:26,aggro:10,reach:2.1,r:1.5,meat:10,wind:.55,cool:1.6,carn:1,aq:1,body:[2.6,2.1,.6],cyc:1.7,rcyc:1.7,sh:32,kb:.03,hz:22,tr:2.6},
 mammoth:{hp:70,spd:2.7,wsp:.8,dmg:22,aggro:0,reach:1.3,r:.8,meat:6,wind:.45,cool:1.4,cyc:.44,rcyc:.88,tcyc:2.0623,sh:20,kb:.06,hz:34,tr:2.6,bio:[9,10,11]},
 pachyrhino:{hp:45,spd:3,wsp:.75,dmg:20,aggro:0,reach:1.2,r:.6,meat:6,wind:.4,cool:1.3,cyc:.47,rcyc:1.1,tcyc:2.068,sh:16,kb:.12,hz:22,tr:3.6,bio:[9,10,11]},
 santuccimeryx:{hp:10,spd:4.6,wsp:.9,dmg:0,aggro:0,reach:.7,r:.42,meat:3,wind:.3,cool:1,cyc:.42,rcyc:.8,sh:10,kb:.35,hz:16,tr:8,bio:[2,15]},
 imperobator:{hp:22,spd:3.9,wsp:1.3,dmg:13,aggro:8,reach:.85,r:.38,meat:3,wind:.32,cool:1,carn:1,cyc:.5,rcyc:1.1,sh:10,kb:.3,hz:24,tr:8,bio:[9,10,11]},
 terrorbird:{hp:45,/* enough that a raptor pack can't drop it before it fights back */spd:4.2,wsp:1.2,dmg:15,aggro:8,reach:1.5,r:.6,meat:5,wind:.4,cool:1.2,carn:1,cyc:.7,rcyc:1.5,sh:18,kb:.2,hz:60,tr:7,bio:[2,6,15]},
 archelon:{hp:110,spd:.9,wsp:.5,dmg:0,aggro:0,reach:1.4,r:1.6,meat:12,wind:.5,cool:2,cyc:1.5,rcyc:1.5,sh:42,kb:.008,hz:19,tr:1},
 aurochs:{hp:40,spd:3.6,wsp:.85,dmg:20,aggro:0,reach:1.2,r:.62,meat:6,wind:.4,cool:1.4,cyc:.33,rcyc:.8,sh:17,kb:.1,hz:28,tr:3,bio:[9,10,11]},
 bear:{hp:95,spd:3.7,wsp:.9,dmg:24,aggro:0,reach:.95,r:.7,meat:8,wind:.45,cool:1.3,carn:1,cyc:.62,rcyc:.62,sh:19,kb:.06,hz:30,tr:4,bio:[]},/* the cave bear (43) */
 saber:{hp:24,spd:4,wsp:1.2,dmg:14,aggro:7.5,reach:.8,r:.4,meat:2,wind:.3,cool:1,carn:1,cyc:.32,rcyc:.97,sh:9,kb:.25,hz:18,tr:8,bio:[9,10]}};
for(const[k,b]of Object.entries({compy:[1,2,3,4,5,6,15],raptor:[2,3,4,5,6,7,8,15],trike:[2,6,4,15],rex:[2,3,5,6,7,8,15],bronto:[2]}))SP[k].bio=b;
SP.para.bio.push(15);SP.raptor.home=[15];
const CAUSE={exhaustion:'Collapsed from exhaustion.',fall:'Fell from a cliff.',burn:'Burned on a volcanic vent.',compy:'Compys got you.',bear:'Woke a cave bear.',thrown:'Thrown from the saddle.',rock:'Hit by a falling rock.',lava:'Walked into lava.',efire:'Burned in a fire.',raptor:'Raptors got you.',trike:'Trampled by a trike.',para:'Trampled by a parasaurolophus herd.',pachy:'Rammed by a pachycephalosaurus.',stego:'Struck by a stegosaurus tail.',spino:'Snapped up by a spinosaurus.',quetz:'Snapped up by a quetzalcoatlus.',rex:'Eaten by the T-rex.',bronto:'Stomped by a brachiosaurus.',ptero:'Pterodactyls got you.',elasmo:'Dragged under by an elasmosaurus.',krono:'Taken by a kronosaurus.',mammoth:'Trampled by a mammoth.',aurochs:'Gored by an aurochs bull.',pachyrhino:'Charged by a pachyrhinosaurus.',saber:'Mauled by a saber-tooth.',terrorbird:'Run down by a terror bird.',imperobator:'Imperobators got you.',heat:'Died from overheating.',hunger:'Starved to death.',thirst:'Died of thirst.',cold:'Froze to death.',drown:'Drowned.'};
const NAMES={crystal:'Crystals',lamp:'Crystal lamp',hcap:'Hide cap',hmoc:'Hide moccasins',lmoc:'Leather moccasins',hide:'Hide',shaped:'Shaped bone',ingot:'Iron ingot',kfurnace:'Furnace',wood:'Sticks',log:'Logs',alog:'Ancient logs',tstick:'Tar sticks',bseed:'Berry seeds',wseed:'Wheat seeds',tseed:'Tree seeds',grain:'Grain',flatbread:'Flatbread',cake:'Meat pie',broth:'Warm broth',fbroth:'Warm fish broth',bmeal:'Bone meal',water:'Water',stone:'Stone',berry:'Berries',coco:'Coconuts',raw:'Raw meat',meat:'Cooked meat',egg:'Egg',cegg:'Cooked egg',fiber:'Fiber',cord:'Cordage',leather:'Leather',larmor:'Leather armour',barmor:'Bone armour',skull:'Skull helmet',pouch:'Leather pouch',bone:'Bone',arrow:'Arrows',barrow:'Bone arrows',torch:'Torch',ttorch:'Tar torch',farrow:'Fire arrows',heal:'Poultice',kfire:'Campfire',kspike:'Spike wall',klogw:'Log wall',kstonew:'Stone wall',kgate:'Gate',kbgate:'Dino gate',klean:'Lean-to',kbasket:'Basket',kbench:'Craft bench',krack:'Tanning rack',ktent:'Hide tent',ktrap:'Fish trap',kseat:'Sitting log',kcairn:'Cairn',knbox:'Nest box',cmpegg:'Compy egg',paraegg:'Parasaur egg',trikegg:'Triceratops egg',prhegg:'Pachyrhino egg',qtzegg:'Quetzalcoatlus egg',saddle:'Saddle',flute:'Bone flute',kfwp:'Firewood pile',kdry:'Drying rack',krain:'Rain catcher',jerky:'Jerky',dfish:'Dried fish',fish:'Raw fish',cfish:'Cooked fish',fcoat:'Hide coat',miron:'Meteorite iron',iarrow:'Iron arrows',iarmor:'Iron armour',ihelm:'Iron helmet'};
/* recipes: each names its tab in the craft menu (g). New recipes just need a g; a new tab just needs a line in RCAT */
const RCAT=[['tools','Tools'],['build','Build'],['supplies','Supplies']],RICO={furnace:'kfurnace',fire:'kfire',spike:'kspike',logw:'klogw',stonew:'kstonew',gate:'kgate',bgate:'kbgate',lean:'klean',basket:'kbasket',bench:'kbench',rack:'krack',tent:'ktent',trap:'ktrap',dry:'kdry',rain:'krain',seat:'kseat',cairn:'kcairn',nbox:'knbox',fwp:'kfwp'};
const COOKT={meat:12,cfish:10,cegg:8,heal:10,flatbread:10,cake:15,broth:14,fbroth:12};
const REC=[
 {id:'shaped',g:'supplies',n:'Shaped bone',d:'Shape two bones into a strong edge for bone equipment.',c:{bone:2}},
 {id:'furnace',g:'build',n:'Furnace',d:'Load iron and logs. Each ingot takes two ore and '+SMELT_T+' seconds.',c:{stone:20,log:8,cord:4}},
 {id:'ingot',g:'supplies',st:'furnace',n:'Iron ingot',d:'Smelt two meteorite iron with log fuel at the furnace.',c:{miron:2}},
 {id:'club',st:'hand',g:'tools',n:'Wooden club',d:'Your first weapon. A heavy swing that knocks back and briefly dazes what it hits.',c:{wood:4},once:1},
 {id:'knife',st:'hand',g:'tools',n:'Stone knife',d:'Needed to skin a carcass for hide. A quick, light weapon too.',c:{wood:2,stone:3},once:1},
 {id:'bclub',g:'tools',n:'Bone club',bone:1,d:'A heavy thigh bone lashed to a handle. Hits harder than the wooden club and dazes for longer.',c:{wood:4,shaped:2,cord:1},once:1},
 {id:'bknife',g:'tools',n:'Bone knife',bone:1,d:'A long blade ground from bone. Hits harder than the stone knife and lasts longer. Skins like any knife.',c:{shaped:1,cord:1},once:1},
 {id:'barrow',g:'tools',n:'Bone arrows',bone:1,d:'Four bone-tipped arrows. They hit much harder than flint arrows and your bow uses them first.',c:{wood:2,shaped:1,fiber:1},out:4},
 {id:'iclub',g:'tools',n:'Iron mace',iron:1,d:'A lump of meteorite iron on a handle. The hardest-hitting club: it dazes for longest and lasts longest.',c:{ingot:3,wood:3,leather:2},once:1},
 {id:'iknife',g:'tools',n:'Iron knife',iron:1,d:'A long blade of meteorite iron. The best knife: hits hardest and lasts longest. Skins like any knife.',c:{ingot:2,leather:1},once:1},
 {id:'iarrow',g:'tools',n:'Iron arrows',iron:1,d:'Four iron-tipped arrows. They hit hardest of all, and your bow uses them first.',c:{ingot:1,wood:2,fiber:1},out:4},
 {id:'farrow',g:'tools',n:'Fire arrows',d:'Four arrows dipped in tar. Hold them to shoot them with your bow. They set animals alight and send hunters running.',c:{arrow:4,tstick:1},out:4},
 {id:'spear',st:'hand',g:'tools',n:'Spear',d:'Longer reach, big damage.',c:{wood:5,stone:3},once:1},
 {id:'axe',st:'hand',g:'tools',n:'Stone axe',d:'Chop trees for logs, twice as fast.',c:{wood:3,stone:3},once:1},
 {id:'pick',st:'hand',g:'tools',n:'Stone pick',d:'Break rocks for stone, twice as fast.',c:{wood:3,stone:4},once:1},
 {id:'ispear',g:'tools',n:'Iron spear',iron:1,d:'A meteorite iron point on a long shaft. The hardest-hitting weapon there is, and it lasts longest.',c:{ingot:3,wood:5,leather:2},once:1},
 {id:'iaxe',g:'tools',n:'Iron axe',iron:1,d:'A meteorite iron blade. Chops trees fastest of all and lasts longest.',c:{ingot:3,wood:4,leather:2},once:1},
 {id:'ipick',g:'tools',n:'Iron pick',iron:1,d:'A meteorite iron pick. Breaks rock fastest of all and lasts longest.',c:{ingot:4,wood:4,leather:2},once:1},
 {id:'bspear',g:'tools',n:'Bone spear',bone:1,d:'A bone point on a long shaft. Hits much harder than the spear and lasts longer.',c:{wood:5,shaped:2,cord:1},once:1},
 {id:'baxe',g:'tools',n:'Bone axe',bone:1,d:'A heavy bone blade. Chops trees faster than the stone axe and lasts longer.',c:{wood:3,shaped:2,cord:2},once:1},
 {id:'bpick',g:'tools',n:'Bone pick',bone:1,d:'A bone pick. Breaks rock faster than the stone pick and lasts longer.',c:{wood:3,shaped:2,cord:2},once:1},
 {id:'bbow',g:'tools',n:'Bone bow',bone:1,d:'A bow stiffened with bone. Arrows hit half as hard again.',c:{wood:5,shaped:2,cord:3},once:1},
 {id:'mallet',g:'tools',n:'Stone mallet',d:'A heavy stone on a handle. Hit your own damaged walls and gates to repair them.',c:{wood:3,stone:4,cord:2},once:1},
 {id:'sickle',g:'tools',n:'Stone sickle',d:'A curved flint blade. Cuts a bush down in one go for all its berries and double the fiber; the bush is gone for good.',c:{wood:3,stone:3,cord:2},once:1},
 {id:'hoe',g:'tools',n:'Hoe',d:'Till the highlighted tile. Use the hoe again to restore the ground and recover any planted seed.',c:{wood:4,stone:3,cord:2},once:1},
 {id:'shovel',g:'tools',n:'Shovel',d:'A wooden spade carved from a log. Plants tree seeds in open ground (coconuts in sand) and digs out stumps.',c:{log:1,stone:3,cord:2},once:1},
 {id:'bow',g:'tools',n:'Bow',d:'Shoots at whatever you face, from a safe distance. Needs arrows.',c:{wood:5,cord:3},once:1},
 {id:'arrow',st:'hand',g:'tools',n:'Arrows',d:'Four flint-tipped arrows. Some can be picked up again after a shot.',c:{wood:2,stone:2},out:4},
 {id:'fire',st:'hand',g:'build',n:'Campfire',d:'Light, warmth and cooking. Keeps hunters away. Hold Use to pack it up. Fuel and food stay with the fire.',c:{stone:6,log:3}},
 {id:'bench',st:'hand',g:'build',n:'Craft bench',d:'A split-log workbench. Stand at it to make everything beyond the basics. Goes to your hotbar to place; hold to pick it up.',c:{log:8,cord:2}},
 {id:'spike',g:'build',n:'Spike wall',d:'Hurts anything that pushes on it.',c:{log:4}},
 {id:'logw',g:'build',st:'bench',n:'Log wall',d:'Thick logs packed upright and lashed. It doesn\'t hurt what pushes on it, but it takes three times the punishment of a spike wall. Mend it with the stone mallet.',c:{log:5,cord:1}},
 {id:'stonew',g:'build',st:'bench',n:'Stone wall',d:'Fitted stones stacked into a solid wall: the strongest wall there is, five times a spike wall. Mend it with the stone mallet; take it down with a pick.',c:{stone:10,log:2}},
 {id:'gate',g:'build',n:'Gate',d:'Opens for you and for small pets, not for wild animals.',c:{log:6,stone:2,cord:2}},
 {id:'bgate',g:'build',st:'bench',n:'Dino gate',d:'Two doors, two tiles wide: room for the biggest of your pets, or to ride through. Opens for you, for pets that follow you and for pets going home. Put a nest box inside a fence and your pets have the run of it.',c:{log:12,stone:4,cord:4}},
 {id:'basket',st:'hand',g:'build',n:'Basket',d:'Holds 20 stacks of your things.',c:{fiber:12,wood:4}},
 {id:'lean',st:'hand',g:'build',n:'Lean-to',d:'Save here by day. Sleep here at night.',c:{log:8,fiber:10}},
 {id:'tent',g:'build',n:'Hide tent',d:'A tipi of poles covered in stitched hides. Save here by day. Sleep here at night. Hold to pick it up.',c:{hide:8,log:8,cord:4}},
 {id:'rack',g:'build',n:'Tanning rack',d:'Cure hides into leather, one piece per minute. Goes to your hotbar to place.',c:{log:4,wood:6,cord:3}},
 {id:'hcap',g:'supplies',n:'Hide cap',d:'Insulates your head in the cold. Wears down in snow.',c:{hide:3,cord:2},once:1},
 {id:'hmoc',g:'supplies',n:'Hide moccasins',d:'Insulated shoes for snowy ground.',c:{hide:4,cord:2},once:1},
 {id:'lmoc',g:'supplies',n:'Leather moccasins',d:'Light footwear for faster travel on land.',c:{leather:4,cord:2},once:1},
 {id:'fcoat',g:'supplies',n:'Hide coat',d:'A heavy hide coat with sleeves. You freeze much more slowly in the cold. Wears out with time spent in the cold. Worn on the back.',c:{hide:8,cord:4},once:1},
 {id:'dry',g:'build',n:'Drying rack',d:'A pole frame for drying food. Hang raw meat or raw fish on it and in about 2 hours each piece dries into jerky or dried fish, which fill you up more than cooked food. Holds 6. Hold to pick it up.',c:{log:3,wood:6,cord:3}},
 {id:'rain',g:'build',n:'Rain catcher',d:'A hide bowl stretched between stakes. It fills when it rains and holds 3 drinks: drink from it, or fill your waterskin from it. Hold to pick it up.',c:{leather:4,wood:6,cord:3}},
 {id:'seat',g:'build',st:'bench',n:'Sitting log',d:'A log to sit on round the fire. Sit to get your stamina back twice as fast; move to get up. Hold to pick it up.',c:{log:2}},
 {id:'fwp',g:'build',st:'bench',n:'Firewood pile',d:'A rack for stacking up to 20 logs. A lit campfire close by feeds itself from the pile when it burns low. Hold to pick it up.',c:{log:6,cord:2}},
 {id:'cairn',g:'build',st:'bench',n:'Cairn',d:'A stack of stones to mark a place. Give it a name and it shows on your map. Tap it to rename it; hold to pick it up.',c:{stone:8}},
 {id:'nbox',g:'build',st:'bench',n:'Nest box',d:'A box of dry grass for an egg. A wild compy egg hatches into a tame compy, a parasaur or triceratops egg into one of your own to raise. It warms up to 4 eggs of one kind, and you can have 4 of each kind on an island. Pets stay on the island they hatch on. Warm eggs need warm ground: not the snow, and never the volcano island. Hold to pick it up.',c:{wood:8,fiber:10,cord:2}},
 {id:'trap',g:'build',n:'Fish trap',d:'A woven cone of sticks. Set it in shallow water at the shore and it catches 1 to 5 fish a day. Hold to pick it up.',c:{wood:8,fiber:6,cord:2}},
 /* campfire food goes on the fire and cooks one piece at a time: COOKT seconds each (60 s is an in-game hour) */
 {id:'meat',g:'supplies',st:'fire',n:'Cooked meat',d:'Raw meat roasted over the fire. Far better for you than raw.',c:{raw:1}},
 {id:'cfish',g:'supplies',st:'fire',n:'Cooked fish',d:'A fish roasted over the fire.',c:{fish:1}},
 /* flatbread gives grain its use; warm broth takes a drink from your waterskin and warms you through; bone meal
    doubles a crop's growing speed */
 // Keep the original item key for saved stacks, discovery, and campfire queues.
 {id:'cake',g:'supplies',st:'fire',n:'Meat pie',d:'Meat baked in a golden grain crust. A hearty meal that restores stamina.',c:{grain:2,raw:1}},
 {id:'flatbread',g:'supplies',st:'fire',n:'Flatbread',d:'Grain pressed flat and baked on a hot stone. Fills you up and keeps you going.',c:{grain:2}},
 {id:'broth',g:'supplies',st:'fire',n:'Warm broth',d:'Meat simmered in water from your waterskin. Heals you, restores stamina and keeps you warm.',c:{raw:1,water:1}},
 {id:'fbroth',g:'supplies',st:'fire',n:'Warm fish broth',d:'Fish simmered in water from your waterskin. Heals you, restores stamina and keeps you warm.',c:{fish:1,water:1}},
 {id:'bmeal',g:'supplies',n:'Bone meal',out:2,d:'Crushed bone. Scatter it on a planted crop (Use) to make it grow twice as fast.',c:{bone:1}},
 {id:'cegg',g:'supplies',st:'fire',n:'Cooked egg',d:'An egg fried on a hot stone by the fire.',c:{egg:1}},
 {id:'heal',g:'supplies',st:'fire',n:'Berry poultice',d:'+50 health when used from your hotbar.',c:{berry:6,fiber:3}},
 {id:'skull',g:'supplies',n:'Skull helmet',bone:1,d:'A big skull worn as a helmet. Creature attacks do 15% less damage, on top of any armour. Worn on the head.',c:{shaped:3,leather:2,cord:2},once:1},
 {id:'pouch',g:'supplies',n:'Leather pouch',d:'A leather pouch worn on the belt. Adds a row of 4 slots to your inventory.',c:{leather:5,cord:3},once:1},
 {id:'lamp',g:'supplies',n:'Crystal lamp',d:'Cave crystals in a leather cradle. Keep it in your pack and it lights the dark around you, with both hands free. It never burns out.',c:{crystal:3,leather:1,cord:1},once:1},
 {id:'saddle',g:'supplies',st:'bench',n:'Saddle',d:'A leather saddle for a fully grown parasaurolophus or triceratops of your own. Put it on and ride; take it off again to use it on another. A parasaurolophus is the fastest thing on land; a triceratops charges with its horns.',c:{leather:5,cord:4,wood:2}},
 {id:'flute',g:'supplies',n:'Bone flute',d:'Play it anywhere under open sky and your quetzalcoatlus flies in and lands beside you. Not in a storm, nor while a hunter is close. A young one comes running.',c:{bone:2,cord:1}},
 {id:'larmor',g:'supplies',n:'Leather armour',d:'A stitched leather jerkin with shoulder pads, bracers and shin wraps. Creature attacks do a quarter less damage. Worn on the body.',c:{leather:6,cord:3},once:1},
 {id:'iarmor',g:'supplies',n:'Iron armour',iron:1,d:'Leather armour under a breastplate of meteorite iron. Creature attacks do only about a third of their damage. Worn on the body.',c:{ingot:8,leather:6,cord:3},once:1},
 {id:'ihelm',g:'supplies',n:'Iron helmet',iron:1,d:'A cap of meteorite iron. Creature attacks do 25% less damage, on top of any armour. Worn on the head.',c:{ingot:4,leather:2},once:1},
 {id:'barmor',g:'supplies',n:'Bone armour',bone:1,d:'Leather armour plated with bone. Creature attacks do half damage. Worn on the body.',c:{shaped:5,leather:6,cord:3},once:1},
 {id:'flask',g:'supplies',n:'Waterskin',d:'Fill it at fresh water for six drinks on the go.',c:{leather:3,cord:1},once:1},
 {id:'torch',st:'hand',g:'supplies',n:'Torch',d:'Carry or plant to keep hunters away. Once a planted torch burns out, collect the stick.',c:{wood:1,fiber:3}},
 {id:'ttorch',g:'supplies',n:'Tar torch',d:'Tar burns slow and bright. Lasts three times as long as a torch. Carry or plant to keep hunters away.',c:{tstick:1,fiber:2}},
 {id:'cord',st:'hand',g:'supplies',n:'Cordage',d:'Plant fibre twisted into a cord, for lashing and bowstrings.',c:{fiber:3}},
 {id:'raft',g:'build',n:'Raft',d:'Paddle across the sea to the other islands. Kronosaurus hunt open water.',c:{log:18,wood:6,cord:6},once:1},
 /* the Great Canoe (31, dg288): shown once the last painted stone is read */
 {id:'gcanoe',g:'build',n:'Great Canoe',d:'A great canoe for the open sea, like the one the old tribe sailed away in. Launch it from a beach, then load it with food and water.',c:{alog:30,tstick:30,cord:30,leather:30}}];

/* some kinds are built bigger than their model functions draw them: every part and dot is scaled about the feet, and the
   surface patterns are kept to the same size on the body. SZ also scales their footprint, reach and stride (below) */
const SZ={mammoth:1.4,trike:1.3,rex:1.2,pachyrhino:1.12};
const bigM=(F,z)=>(a,f,n,d)=>{const b=PR.length,d0=d.length;F(a,f,n,d);
 for(let i=b;i<PR.length;i++){const p=PR[i];p.c=scl(p.c,z);p.r=p.r.map(v=>v*z);if(p.pat){const g=p.pat;p.pat=(pc,nc)=>g(scl(pc,1/z),nc)}}
 for(let i=d0;i<d.length;i++)d[i].p=scl(d[i].p,z)};
for(const k in SZ){const z=SZ[k],S=SP[k];for(const f of['r','sh','hz','reach','cyc','rcyc'])S[f]=+(S[f]*z).toFixed(3)}
/* ---------- sprite baking (spread over frames so the title stays live) ---------- */
const JOBS=[
 ()=>{r3Init()},
 ()=>{MD.pfist=model(PFR.map(([a,f,n])=>d=>humanM(a,f,n,'fist',d)))},
 ()=>{MD.paxe=model(PF.map(([a,f,n])=>d=>humanM(a,f,n,'axe',d)))},
 ()=>{MD.pspear=model(PFS.map(([a,f,n])=>d=>humanM(a,f,n,'spear',d)))},
 ()=>{MD.ppick=model(PF.map(([a,f,n])=>d=>humanM(a,f,n,'pick',d)))},
 ()=>{MD.pclub=model(PF.map(([a,f,n])=>d=>humanM(a,f,n,'club',d)))},
 ()=>{MD.pknife=model(PF.map(([a,f,n])=>d=>humanM(a,f,n,'knife',d)))},
 ()=>{MD.pbclub=model(PF.map(([a,f,n])=>d=>humanM(a,f,n,'bclub',d)))},
 ()=>{MD.pbknife=model(PF.map(([a,f,n])=>d=>humanM(a,f,n,'bknife',d)))},
 ...['iclub','iknife','ispear','iaxe','ipick'].map(t=>()=>{MD['p'+t]=model((t.endsWith('spear')?PFS:PF).map(([a,f,n])=>d=>humanM(a,f,n,t,d)))}),
 ()=>{MD.pbow=model(PF.map(([a,f,n])=>d=>humanM(a,f,n,'bow',d)))},
 ...['bspear','baxe','bpick','bbow','mallet','hoe','shovel','sickle'].map(t=>()=>{MD['p'+t]=model((t.endsWith('spear')?PFS:PF).map(([a,f,n])=>d=>humanM(a,f,n,t,d)))}),
 ()=>{MD.ptorch=model(PF.map(([a,f,n])=>d=>humanM(a,f,n,'torch',d)))},
 ()=>{MD.pttorch=model(PF.map(([a,f,n])=>d=>humanM(a,f,n,'ttorch',d)))},
 ()=>{SPR.compy=MD.compy=model(FRC.map(([a,f,n])=>d=>eatBend((a,f,n,d)=>theroM(SPC.compy,a,f,n,d))(a,f,n,d)),{blur:1,sg:{2:1,3:1},cg:{2:1}})},
 ()=>{SPR.raptor=MD.raptor=model(FRC.map(([a,f,n])=>d=>eatBend((a,f,n,d)=>theroM(SPC.raptor,a,f,n,d))(a,f,n,d)),{blur:2,sg:{2:1,3:1},cg:{2:1}})},
 ()=>{SPR.trike=MD.trike=model(FRP.map(([a,f,n])=>d=>bigM(trikeM,SZ.trike)(a,f,n,d)),{blur:2,sg:{2:1,3:1},cg:{2:1}})},
 ()=>{SPR.rex=MD.rex=model(FRC.map(([a,f,n])=>d=>bigM(eatBend((a,f,n,d)=>theroM(SPC.rex,a,f,n,d)),SZ.rex)(a,f,n,d)),{blur:3,sg:{2:1,3:1,4:1},cg:{2:1}});
  SPR.rexLogo=bake(FR.slice(16,24).map(([a,f,n])=>d=>theroM(SPC.rex,a,f,n,d)),[DIR8[7]],{blur:3,sg:{2:1,3:1,4:1},cg:{2:1}})},
 ()=>{SPR.bronto=MD.bronto=model(FRB.map(([a,f,n])=>d=>brontoM(a,f,n,d)),{blur:3,sg:{2:1,3:1},cg:{2:1,3:1}})},
 ()=>{SPR.para=MD.para=model(FRP.map(([a,f,n])=>d=>paraM(a,f,n,d)),{blur:2,sg:{2:1,3:1,4:1},cg:{2:1}})},
 ()=>{SPR.quetz=MD.quetz=model(QTF.map(([a,f,n])=>d=>quetzM(a,f,n,d)),{ft:QF.idle,blur:2,sg:{2:1,11:1,12:1},cg:{2:1}})},
 ()=>{MD.flute=model([()=>{const b=PR.length;fluteP(.62);const M=Rz(-.55);for(let i=b;i<PR.length;i++){const p=PR[i];p.c=mv(M,p.c);p.R=m3(M,p.R)}}])},
 ()=>{MD.qegg=model([()=>qeggM()]);MD.quetz_b=model(QYF.map(([a,f,n])=>d=>quetzM(a,f,n,d,0,1)),{ft:QF.idle,blur:1,sg:{2:1,11:1,12:1},cg:{2:1}})},
 ()=>{MD.quetz_f=model(QYF.map(([a,f,n])=>d=>quetzM(a,f,n,d,0,.2)),{ft:QF.idle,blur:2,sg:{2:1,11:1,12:1},cg:{2:1}})},
 ()=>{MD.quetz_y=model(QYF.map(([a,f,n])=>d=>quetzM(a,f,n,d,0,.5)),{ft:QF.idle,blur:2,sg:{2:1,11:1,12:1},cg:{2:1}})},
 ()=>{MD.quetz_s=model(QTF.map(([a,f,n])=>d=>quetzM(a,f,n,d,1)),{ft:QF.idle,blur:2,sg:{2:1,11:1,12:1},cg:{2:1}})},
   ()=>{SPR.stego=MD.stego=model(FR.map(([a,f,n])=>d=>stegoM(a,f,n,d)),{blur:3,sg:{2:1,3:1},cg:{2:1}})},
 /* babies and youngsters (see BABY) */
 ()=>{for(const[t,J]of[['_b',1],['_y',.5]])MD['bronto'+t]=model(FRB.map(([a,f,n])=>d=>brontoM(a,f,n,d,J)),{blur:J>.7?2:3,sg:{2:1,3:1},cg:{2:1,3:1}})},
 ()=>{for(const[t,J]of[['_b',1],['_y',.5]])MD['trike'+t]=model(FR.map(([a,f,n])=>d=>bigM((a,f,n,d)=>trikeM(a,f,n,d,J),SZ.trike)(a,f,n,d)),{blur:J>.7?1:2,sg:{2:1,3:1},cg:{2:1}})},
 /* yours, saddled */
 ()=>{MD.trike_s=model(FRP.map(([a,f,n])=>d=>bigM((a,f,n,d)=>trikeM(a,f,n,d,0,0,1),SZ.trike)(a,f,n,d)),{blur:2,sg:{2:1,3:1},cg:{2:1}})},
 ()=>{MD.para_s=model(FRP.map(([a,f,n])=>d=>paraM(a,f,n,d,0,1)),{blur:2,sg:{2:1,3:1,4:1},cg:{2:1}})},
 ()=>{for(const[t,J]of[['_b',1],['_y',.5]])MD['para'+t]=model(FR.map(([a,f,n])=>d=>paraM(a,f,n,d,J)),{blur:J>.7?1:2,sg:{2:1,3:1,4:1},cg:{2:1}})},
 ()=>{for(const[t,J]of[['_b',1],['_y',.5]])MD['stego'+t]=model(FR.map(([a,f,n])=>d=>stegoM(a,f,n,d,J)),{blur:J>.7?2:3,sg:{2:1,3:1},cg:{2:1}})},
  ()=>{SPR.spino=MD.spino=model(FRC.map(([a,f,n])=>d=>eatBend((a,f,n,d)=>spinoM(a,f,n,d))(a,f,n,d)),{blur:3,sg:{2:1,3:1},cg:{2:1}})},
 ()=>{SPR.pachy=MD.pachy=model(FR.map(([a,f,n])=>d=>pachyM(a,f,n,d)),{blur:2,sg:{2:1,3:1},cg:{2:1}})},
 ()=>{SPR.ptero=MD.ptero=model(PTF.map(([a,f,n])=>d=>pteroM(a,f,n,d)))},
 ()=>{MD.tree=[0,1,2,3].map(v=>model([...[0,.3,0,-.3].map(s=>big(()=>treeM(v,s),TSC.tree)),...[-3.5,-7,3.5,7].map(b=>big(()=>treeM(v,0,b),TSC.tree))],{blur:1}))},
 ()=>{MD.palm=[0,1,2].map(v=>model([...[0,1,2,3].flatMap(co=>[0,.4,0,-.4].map(s=>big(()=>palmM(v,co,s),TSC.palm))),...[0,1,2,3].flatMap(co=>[-2.5,-5,2.5,5].map(b=>big(()=>palmM(v,co,0,b),TSC.palm)))]))},
 ()=>{const TS=(M,k)=>[0,1,2].map(v=>model([...[0,.3,0,-.3].map(s=>big(()=>M(v,s),k)),...[-3.5,-7,3.5,7].map(b=>big(()=>M(v,0,b),k))]));MD.cyp=TS(cypM,TSC.cyp);MD.pine=TS(pineM,TSC.pine);MD.dead=[0,1,2,3,4,5].map(v=>model([...[0,.3,0,-.3].map(s=>big(()=>deadM(v,s),TSC.dead)),...[-3.5,-7,3.5,7].map(b=>big(()=>deadM(v,0,b),TSC.dead))]))},
 ()=>{MD.rockR=[0,1,2].map(v=>model([0,1,2,3].map(s=>()=>rockM(v,s,'rstone'))))},
 ()=>{MD.rock=[0,1,2].map(v=>model([0,1,2,3].map(s=>()=>rockM(v,s))));MD.bush=[0,1,2].map(v=>model([d=>bushM(v,d)]));
  MD.stump=model([()=>stumpM(0),()=>stumpM(1)]);MD.cstump=model([()=>stumpM(0,'cbark',1.45)]);MD.dstump=['deadw','deadc','deadb'].map(m=>model([()=>stumpM(0,m,1.05)]));MD.fire=model([()=>fireM(1,'back'),()=>fireM(0,'back')]);MD.fireF=model([()=>fireM(1,'front')]);MD.spit=model([()=>spitM(1),()=>spitM(0)]);
  MD.spike=model([d=>spikeM(d)]);MD.logw=model([()=>logwM()]);MD.stonew=model([()=>stonewM()]);MD.lean=model([()=>leanM(1)]);MD.tent=model([()=>tentM(1.35)]);MD.bundle=model([()=>bundleM()]);MD.basket=model([0,1/3,2/3,1].map(l=>()=>basketM(1,l)));MD.gate=model([0,.5,1].map(o=>()=>gateM(o)).concat([0,.5,1].map(o=>()=>gateM(o,1))));MD.bgate=model([-1,1].flatMap(s=>[0,.25,.5,.75,1].map(o=>()=>bgateM(o,s))));MD.meat=model([()=>meatM(1)]);MD.bones=model([()=>boneM()]);MD.arrowF=model([()=>arrowM()]);MD.torchP=model([()=>torchPM(),()=>torchPM(1)]);MD.dlog=model([()=>dlogM()]);MD.stick=[0,1,2].map(v=>model([()=>stickM(v)]));MD.stones=[0,1,2].map(v=>model([()=>stonesM(v)]));MD.furI=model([()=>furM()]);MD.cocoI=model([()=>cocoM()]);MD.nest=model([()=>nestM0()]);MD.egg=model([()=>eggM(0)]);MD.shell=model([()=>shellM()])},
 ()=>{const ks=Object.keys(ICONM),ic=bake(ks.map(k=>d=>ICONM[k](d)),[-PI/4]);const id=ic.img.getContext('2d').getImageData(0,0,ic.img.width,ic.fh).data;
  ks.forEach((k,i)=>{let x0=ic.fw,y0=ic.fh,x1=0,y1=0;for(let y=0;y<ic.fh;y++)for(let x=0;x<ic.fw;x++)if(id[(y*ic.img.width+i*ic.fw+x)*4+3]){x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x);y1=Math.max(y1,y)}
   const w=x1-x0+1,h=y1-y0+1,cc=mkC(w,h);cc.getContext('2d').drawImage(ic.img,i*ic.fw+x0,y0,w,h,0,0,w,h);ICO[k]={u:cc.toDataURL(),w,h}});
  {const G=['.........oo.......','......ooo32ooo....','.....o32o32o32o...','.....o32o32o32o...','.....o32o32o32ooo.','.....o32o32o32o32o','.....o32o32o32o32o',
   '.oo..o32o32o32o32o','o32o.o32o32o32o32o','o322o322222222222o','.o32232222222222'+'1o','..o3222222222222'+'1o','...o322222222222'+'1o','....o32222222222'+'1o','.....o3222222222'+'1o','......o32222222'+'11o','......o22222222'+'1o.','......ooooooooooo.'],
   C={o:'#2a160c','1':'#9a5e3a','2':'#c98a5c','3':'#ebb88a'},cc=mkC(18,18),x=cc.getContext('2d');
   G.forEach((r,y)=>[...r].forEach((c,i)=>{if(C[c]){x.fillStyle=C[c];x.fillRect(i,y,1,1)}}));ICO.hand={u:cc.toDataURL(),w:18,h:18}}
  /* the bow icon is drawn by hand */
  {const G=["..............o.", ".............o1o", "............os3o", "...........oso1o", "..........osoo1o", ".........osoo31o", "........oso.o31o", ".......oso..o31o", "......oso..o31o.", ".....oso..o331o.", "....oso..oggGo..", "...oso..o3gGGo..", "..osoooo33GGo...", ".osoo33311oo....", "o1311111oo......", ".ooooooo........"],C={o:'#2a160c','1':'#6e4628','3':'#b27c4a',g:'#78503a',G:'#50321e',s:'#ece2c8'},cc=mkC(16,16),x=cc.getContext('2d');
   G.forEach((r,y)=>[...r].forEach((c,i)=>{if(C[c]){x.fillStyle=C[c];x.fillRect(i,y,1,1)}}));ICO.bow={u:cc.toDataURL(),w:16,h:16}}
  /* the bone bow: the same bow, the stave in bone */
  {const G=["..............o.", ".............o1o", "............os3o", "...........oso1o", "..........osoo1o", ".........osoo31o", "........oso.o31o", ".......oso..o31o", "......oso..o31o.", ".....oso..o331o.", "....oso..oggGo..", "...oso..o3gGGo..", "..osoooo33GGo...", ".osoo33311oo....", "o1311111oo......", ".ooooooo........"],C={o:'#2a160c','1':'#b4aa94','3':'#f0eadc',g:'#78503a',G:'#50321e',s:'#ece2c8'},cc=mkC(16,16),x=cc.getContext('2d');
   G.forEach((r,y)=>[...r].forEach((c,i)=>{if(C[c]){x.fillStyle=C[c];x.fillRect(i,y,1,1)}}));ICO.bbow={u:cc.toDataURL(),w:16,h:16}}
  /* sticks and logs, drawn by hand so they read at slot size */
  for(const[k,G,C]of[
   ['wood',["............o...", "...........o3o..", "..........o32oo.", ".........o32oo3o", "........o32oo32o", ".......o32oo32oo", "......o32oo32oo3", ".....og2oo32oo32", "....o3goo32oo32o", "...o32oog2oo32o.", "..o32oo3goo32o..", ".o32oo32oog2o...", "o32oo32oo3go....", "o2oo32oo32o.....", ".oo32oo32o......", "...oo..oo......."],{o:'#2a160c','2':'#8a5c34','3':'#cc9a60',g:'#7c9634'}],
   ['log',[".oooo.ooooo.....", "oHHHHoHHHHKo....", "oHHHHHHHHKLKo...", "ommmmdmdmLLLo...", "ommmmmDmmrcro...", "odDdddDDdLLLo...", "oddDdDdDdKLKo...", "oDDDDHDDDDKHKo..", ".ooHHHHHHHHKLKo.", "..ommmmmdmmLLLo.", "..ommmmmDmmrcro.", "..oDddddddDLLLo.", "..oDdDddDddKLKo.", "..oDDDDDoDDDKo..", "...ooooo.oooo...", "................"],{o:'#2a160c',H:'#a87444',m:'#7a502e',d:'#5e3c22',D:'#422816',K:'#603e22',L:'#e2be80',r:'#b2864e',c:'#966c3e'}],
   /* tar sticks (dg265): a stick with a black glob of tar on the end */
   ['tstick',["..........ooo...", ".........otTTo..", "........otTTTto.", "........ottTtto.", ".......oottttto.", "......o3ottttoo.", ".....o32ootto...", "....o32o.otto...", "...o32o...oo....", "..o32o....ot....", ".o32o......o....", "o32o............", "o2o.............", ".o..............", "................", "................"],{o:'#120c08','2':'#8a5c34','3':'#cc9a60',t:'#16131a',T:'#4a4458'}],
   /* ancient logs (31): the same logs in the ancient trees' dark red wood */
   ['alog',[".oooo.ooooo.....", "oHHHHoHHHHKo....", "oHHHHHHHHKLKo...", "ommmmdmdmLLLo...", "ommmmmDmmrcro...", "odDdddDDdLLLo...", "oddDdDdDdKLKo...", "oDDDDHDDDDKHKo..", ".ooHHHHHHHHKLKo.", "..ommmmmdmmLLLo.", "..ommmmmDmmrcro.", "..oDddddddDLLLo.", "..oDdDddDddKLKo.", "..oDDDDDoDDDKo..", "...ooooo.oooo...", "................"],{o:'#1e0e08',H:'#9a5a3a',m:'#6e3a24',d:'#52281a',D:'#381a10',K:'#4e2a18',L:'#d8a070',r:'#a8683e',c:'#8a5030'}],
   /* farming: berry seeds by a berry, wheat seeds by an ear, an acorn for tree seeds, a tied bundle of wheat lying on a diagonal for grain (an upright sheaf looked like a tree) */
   ['bseed',["...........oGggo", ".........oooogo.", "........orRrroo.", "........oRRrrro.", ".......orrrrrrko", ".......orrrrrkko", "........orrrkko.", "......o..orkko..", "..o..ofo..ooo...", ".ofoohffo.......", "ohffoffdo...o...", "offofodofo.ofo..", ".oohffohffohffo.", "..offdoffdoffdo.", "...odo.odo.odo..", "....o...o...o..."],{o:"#2a160c","f":"#a8743c","h":"#e0b070","d":"#6a4422","r":"#c0283a","R":"#ff6a6a","k":"#7a1022","g":"#4f9a44","G":"#8ccf62"}],
   ['wseed',[".............oo.", "............oEeo", "...........oEedo", "...........oEeeo", "...........oeedo", "..........oeEeo.", "..........oEedo.", "......o...oeeeo.", "..o..ofo...oeo..", ".ofoohffo..ooo..", "ohffoffdo.oso...", "offofodofooso...", ".oohffohffoo....", "..offdoffdo.....", "...odo.odo......", "....o...o......."],{o:"#2a160c","f":"#d6a838","h":"#f8e08a","d":"#9a7020","s":"#c49a34","e":"#e0b440","E":"#fbe48a"}],
   ['tseed',[".......oo.......", "......osso......", ".....oooooo.....", "...oocCccCcoo...", "..occCccCccCco..", "..ocCccCccCcco..", "..okooooooooko..", "...onNnnnnmmo...", "...onNNnnnmmo...", "...onNNnnnmmo...", "...onNNnnnmmo...", "....oNnnnnmo....", "....oNnnnnmo....", ".....ommmmo.....", ".....ommmmo.....", "......oooo......"],{o:"#2a160c","c":"#7a5230","C":"#a8784a","k":"#4e321a","n":"#c88a3c","N":"#e8b060","m":"#8a5a24","s":"#5e3c22"}],
   ['grain',[".......oEo......", ".......oedo..oo.", "......oeeeo.oeeo", "......oeedooEeo.", "......oEeooEeeo.", "......oedoeeeo..", "......oeeoedo...", "......oooodooooo", ".....ososoooEeEe", "....oossoooeeede", "...oTTTosoeedeoo", "ooo3TTtsoooooo..", "33312tto........", "o1142oo.........", "1o42o...........", "o42o............"],{o:"#2a160c","s":"#c49a34","e":"#e0b440","E":"#fbe48a","d":"#a07824","t":"#7a4e26","T":"#a8743c","1":"#8a6418","2":"#c49a34","3":"#e8c04c","4":"#a87c22"}],
   /* drying rack food: jerky strips, a dried split fish */
   ['jerky',["................", ".........oo.....", "........obco....", ".......obcbbo...", "......obcbbbco..", "....oobcfbbcoo..", "..oobbcbbboooao.", ".obbbcbboobaaabo", "obbbfbboobaaabao", "obbcbboobafabao.", ".ocbboobaaabao..", "..oboofaaabao...", "...oabaaaboo....", "...obaaaoo......", "...oaaao........", "....oabo........"],{o:"#2a160c","a":"#5a2214","b":"#7e3420","c":"#a04a2c","f":"#d08a5a"}],
   ['dfish',["................", "................", "................", "..............oo", "....ododod...obb", "..oocccccoo.obbb", ".occcccccccobbbb", ".oebbbbbbbbbbboo", "obbbrrrrrrrbbbo.", ".obbbbbbbbbaaaoo", ".oaaaaaaaaaoaaaa", "..ooaaaaaoo.oaaa", "....ooooo....oaa", "..............oo", "................", "................"],{o:"#2a160c","a":"#9a6a38","b":"#c08a4a","c":"#e0b070","d":"#5e3a1c","e":"#1a0c06","r":"#b0603a"}],
   /* firewood pile kit: cut log ends stacked between two stakes */
   ['skull',["................", "................", "..ooooo.........", ".oWWbbbooo......", "oWbbbbbbbbooo...", "obbommobbbbbdoo.", "obommmmobbbbbddo", "obbommobbbbdddmo", "ohbbbbbbbddddddo", ".ohbbddddddddho.", "..omtmtmtmtmto..", "..ohdddddddho...", "...ohhhhhhoo....", "....oooooo......", "................", "................"],{o:"#282018",W:"#f6f2e4",b:"#ded6c0",m:"#3a2c20",d:"#b8ae94",h:"#8a8068",t:"#fcf8ec"}],
   ['cmpegg',["................", "................", "................", "......oooo......", ".....oHlllo.....", ".....oHHllo.....", "....oHHmlldo....", "....oHmllldo....", "...ollllldmso...", "...ollllmddso...", "....olmldddo....", "....odddddso....", "....oddddmso....", ".....osssso.....", "......oooo......", "................"],{o:"#2a1e14",H:"#faf4de",l:"#e8debe",m:"#7a5430",d:"#ccbe96",s:"#a4946c"}],
   ['paraegg',["................", "................", ".....ooooo......", "....oHHllloo....", "...oHHlmmlldo...", "...oHlllmlldo...", "..oHllllllmldo..", "..olmmlllmmldo..", "..ollmmllllddso.", "..olllllmlldmso.", "..odlllmmldddso.", "...odlllldmdso..", "...osddddddsso..", "....osssdssoo...", "......ooooo.....", "................"],{o:"#20281a",H:"#e6ecc8",l:"#bcc894",m:"#56683a",d:"#96a270",s:"#6c7850"}],
   ['flute',["................", "................", "............oo..", "...........oHlo.", "..........oHlso.", ".........oHkso..", "........oHlso...", ".......oHkso....", "......oHlso.....", ".....oHkso......", "....orrso.......", "...oHlso........", "..oHlso.........", "..olso..........", "...oo...........", "................"],{o:"#2a1c12",H:"#f6ecd2",l:"#dcc9a0",s:"#ab9268",k:"#4a3420",r:"#8a5a34"}],
   ['prhegg',["................", "......oooo......", ".....oHHllo.....", "....oHHlllmo....", "...oHHlllmmmo...", "...oHllllmmlo...", "..oHllmlllllld..", "..ollmmmllllldo.", "..ollmmlllmlldo.", "..olllllllmmddo.", "..odlllmllllddo.", "...odllmmlldso..", "...osddllddsso..", "....osddddsso...", ".....oosssoo....", "................"],{o:"#1a222a",H:"#f2f7f8",l:"#bfced2",m:"#5f7a80",d:"#94a8ae",s:"#6c8088"}],
   ['qtzegg',["......oooo......", ".....oHHllo.....", "....oHHlllmo....", "....oHlllllo....", "...oHlllmlldo...", "...oHllllmldo...", "..oHllmlllllso..", "..ollmmmlllldo..", "..olmmmlllmldo..", "..ollmlllmmmdo..", "..olmllmmmmmdo..", "..ommmlmmmmmso..", "..osmmmmmdmmso..", "...osmmdddmso...", "....osssssso....", ".....oooooo....."],{o:"#0c2226",H:"#d8f6ee",l:"#80c8be",m:"#6e3820",d:"#4ca09c",s:"#2e7274"}],
   ['trikegg',["................", ".....oooooo.....", "....oHHlllmo....", "...oHHlllllmo...", "..oHHlmmlllldo..", "..oHllmmmllldo..", ".oHlllllllmmldo.", ".olllmllllmmddo.", ".ollmmmlllllddo.", ".olllmllmmldmdo.", ".odlllllmmmddso.", "..odllllllddso..", "..osdmmddddsso..", "...osddddssso...", "....oosssso.....", "................"],{o:"#2a160e",H:"#f6e6c6",l:"#dcb888",m:"#8a4a2c",d:"#b88c5c",s:"#8c6440"}],
   ['kcairn',[".......ooo......", "......oHlo......", ".....ooooo......", "....ommHHlo.....", "....olllldo.....", ".....oooooo.....", "....ommmHHloo...", "...oHHHHHlldo...", "....ollllddoo...", "....oooooooo....", "..oommmmHHlloo..", ".oHHmmmHHHllldo.", ".oHHHHHHHlllddo.", ".olllllllldddso.", "..oodddddddsoo..", "....oooooooo...."],{o:"#221e1a",H:"#ccc6b8",l:"#a49e92",m:"#ece8dc",d:"#7c776d",s:"#5a564e"}],
   ['kfwp',["................", "P..............p", "P..............p", "P..............p", "P.bb..bb..bb..bb", "PbrRbbrRbbrRbbrR", "PbRcbbRcbbRcbbRc", "P.bb..bb..bb..bb", "P...bb..bb..bb.p", "P..brRbbrRbbrRbp", "P..bRcbbRcbbRcbp", "P...bb..bb..bb.p", "P.bb..bb..bb..bb", "PbrRbbrRbbrRbbrR", "PbRcbbRcbbRcbbRc", "P.bb..bb..bb..bb"],{o:"#2a160c","p":"#6a4426","P":"#8a5c34","b":"#5a3a20","r":"#e8c890","R":"#c8a060","c":"#9a6a3a","d":"#6e4626"}]]){
   const cc=mkC(16,16),x=cc.getContext('2d');G.forEach((r,y)=>[...r].forEach((c,i)=>{if(C[c]){x.fillStyle=C[c];x.fillRect(i,y,1,1)}}));ICO[k]={u:cc.toDataURL(),w:16,h:16}}
  /* the iron helmet's icon, drawn by hand (user, dg198): a rounded iron dome, lit from the top left, with a dark rim band */
  {const G=["...aaaa...", "..abbcda..", ".abbecfea.", "abbbcfecca", "abbbeeccda", "aeeecccdda", "gchhiijjkg", "glmmmmmmng", ".goooooog.", "..gggggg.."],
   C={a:'#0c0e12',b:'#aeb8c6',c:'#5d6675',d:'#414957',e:'#818b9b',f:'#454952',g:'#08080b',h:'#373d46',i:'#575e6b',j:'#2c323b',k:'#3a404d',l:'#6c717c',m:'#23272f',n:'#4c505a',o:'#1b1d20'},cc=mkC(10,10),x=cc.getContext('2d');
   G.forEach((r,y)=>[...r].forEach((c,i)=>{if(C[c]){x.fillStyle=C[c];x.fillRect(i,y,1,1)}}));ICO.ihelm={u:cc.toDataURL(),w:10,h:10}}
  SPR.flame=[flameFrames(1.15),flameFrames(.85),flameFrames(.55)];SPR.glow=glowSpr(17);SPR.tuft=[0,1,2].map(v=>tuftFrames(v,['#2e5e2e','#4f9a44','#8ccf62']));SPR.jtuft=[0,1].map(v=>tuftFrames(v+5,['#173621','#2c6a34','#4f8a44']));
  SPR.fern=[0,1].map(v=>fernFrames(v));SPR.tall=[0,1,2,3].map(tallFrames);SPR.cattail=[0,1,2,3].map(cattailFrames);SPR.cattailW=SPR.cattail.map(fs=>fs.map(c=>wetFade(c,7,'#46b8c4')));SPR.lily=[0,1,2,3,4,5,6,7].map(lilyFrames);SPR.reed=[0,1,2,3].map(reedFrames);SPR.dry=[0,1].map(v=>tuftFrames(v+9,['#6e4e24','#a07a3a','#d0aa62']));SPR.ftuft=[0,1].map(v=>tuftFrames(v+12,['#6a7466','#9aa498','#d6dee0']));
  SPR.pebble=[0,1,2].map(v=>[pebbleSpr(v,0)]);SPR.pebbleB=[0,1,2].map(v=>[pebbleSpr(v,1)]);SPR.drift=[0,1,2].map(v=>[driftSpr(v)]);SPR.vent=ventFrames();SPR.furI=bake([()=>furM()],[0]);SPR.flower=['#fff6d8','#ffd84a','#ff8fb1','#9ad0ff'].map(flowerSpr);SPR.dust=puffFrames('#e8d8b0');SPR.smoke=puffFrames('#a4a8a6');SPR.vsmoke=smokeLFrames();SPR.steam=smokeLFrames(['#c4ced2','#ffffff','#e6eef0']);
  bakeWater();uiArt();
  const cell=(c1,c2)=>px2(33,17,D=>{for(let y=0;y<17;y++)for(let x=0;x<33;x++){const d=Math.abs(x-16)/16.5+Math.abs(y-8)/8.5;if(d>1)continue;if(d>.84)D[y*33+x]=C32(c1,.95);else if(!((x+y)&1))D[y*33+x]=C32(c2,.32)}});
  SPR.cellOk=cell('#d8f8ff','#9ee8ff');SPR.cellBad=cell('#ff7a6a','#ff3a2a')},
 ()=>{newGame(null,launch?.world);fresh=true}];
/* baked in the background after Play is available: things that live away from the starting area */
/* the player in armour: those models are built only once you own armour, one at a time (the one in your hand first) so
   play never stalls; until each is ready the unarmoured one is drawn */
const PTOOLS=['fist','axe','spear','pick','club','knife','bclub','bknife','bow','torch','ttorch','bspear','baxe','bpick','bbow','mallet','hoe','shovel','sickle','iclub','iknife','ispear','iaxe','ipick'],armQ=[];let armOn=0;
/* what the player wears, as a model-name suffix: A1/A2/A3 for leather/bone/iron armour, C for the hide coat, H/H2/H3 for skull/iron/hide headwear, S1/S2 for hide/leather shoes */
const gearK=()=>(P&&P.armor?'A'+P.armor:'')+(P&&P.coat?'C':'')+(P?.cap?'H3':P?.helm?(P.helm>1?'H2':'H'):'')+(P?.shoes===1?'S1':P?.shoes===2?'S2':'');
function armBuild(first){const g=gearK();if(!g||typeof PF==='undefined')return;
 const ks=PTOOLS.map(t=>'p'+t+g);if(first&&ks.includes(first+g))ks.unshift(first+g);
 for(const k of ks)if(!MD[k]&&!armQ.includes(k))armQ.push(k);
 if(armOn||!armQ.length)return;armOn=1;
 const step=()=>{const k=armQ.shift();if(k&&!MD[k]){const m=/^p([a-z]+)(?:A(\d))?(C?)(H[23]?)?(?:S([12]))?$/.exec(k);logEv('baking '+k);MD[k]=model(framesFor(m[1]).map(([a,f,n])=>d=>humanM(a,f,n,m[1],d,+(m[2]||0),m[3]?1:0,m[4]?+(m[4][1]||1):0,+(m[5]||0))))}
  if(armQ.length)setTimeout(step,80);else armOn=0};setTimeout(step,0)}
const LATE=[
 ()=>{MD.mtr=model([()=>meteorM(.85)]);MD.crat=model([()=>craterM()])},
 /* food held while eating: the inventory models (jerky gets its own, dried fish shares the cooked fish's) */
 /* what a tame compy can dig up, lying on the ground (09 tameDig) */
 ()=>{MD.find={};for(const k of ['berry','coco','egg','bone','stone','saddle','crystal','lamp'])if(ICONM[k])MD.find[k]=model([d=>ICONM[k](d)]);MD.find.miron=MD.mtr||model([()=>meteorM(.85)]);
  for(const[k,c]of[['bseed','berry'],['wseed','fibI'],['tseed','woodL']])MD.find[k]=model([()=>{for(const[x,z,i]of[[-2.2,.6,1],[1.6,1.8,2],[.6,-2,3],[2.8,-.8,4]])E([x,1.3,z],[1.7,1.2,1.2],Ry(i*1.3),c,i)}])},
 ()=>{MD.food={};for(const k of Object.keys(FOODS).concat(['heal'])){const fn=k==='jerky'?()=>{for(let i=0;i<3;i++)E([-3+i*3,2,(i-1)*.6],[2.2,1,1.5],Rz((i-1)*.3),'jerky',1+i)}:ICONM[k==='dfish'?'cfish':k];if(fn)MD.food[k]=model([d=>fn(d)])}},
 ()=>{MD.farm=model([0,1,2,3,4,5].map(st=>()=>farmM(st)))},
 ()=>{MD.sap=model([0,1,2,3].map(st=>()=>sapM(st)))},
 ()=>{MD.furnace=model([()=>furnaceM(),()=>furnaceM(1,true),()=>furnaceM(1,true,1),()=>furnaceM(1,'coals')]);MD.bench=model([()=>benchM(1.1)])},
 ()=>{MD.dry=model([0,1,2,3].map(st=>()=>dryM(st)))},
 ()=>{MD.rain=model([0,1,2].map(st=>()=>rainM(st)))},
 ()=>{MD.seat=model([()=>seatM()])},
 ()=>{MD.cairn=model([()=>cairnM(1.7)])},
 ()=>{MD.hole=model([()=>holeM(0),()=>holeM(1)])},
 ()=>{MD.nbox=model([()=>nboxM()])},
 ()=>{MD.erock=model([()=>erockM()])},
 ()=>{MD.fwp=model([0,1,2,3,4].map(st=>()=>fwpM(st)))},
 ()=>{MD.trap=model([0,1].map(st=>()=>trapM(st)))},
 ()=>{MD.rack=model([0,1,2].map(st=>()=>rackM(st)))},
 ()=>{SPR.elasmo=MD.elasmo=model([...FRA,...FRS([['dive',8]])].map(([a,f,n])=>d=>elasM(a,f,n,d)),/* frames 20-27: 'dive', neck ahead (FA.dive) */{blur:3,sg:{2:1,3:1,4:1},cg:{2:1}})},
 ()=>{MD.fish=model([0,1,2,3].map(f=>()=>fishM(f)))},
 ()=>{MD.bird=model(BRF.map(([a,f,n])=>d=>birdM(0,a,f,n,d)),{blur:1,sg:{2:1,3:1},cg:{2:1,3:1}});MD.bird2=model(BRF.map(([a,f,n])=>d=>birdM(1,a,f,n,d)),{blur:1,sg:{2:1,3:1},cg:{2:1,3:1}})},
 ()=>{SPR.krono=MD.krono=model(FRA.map(([a,f,n])=>d=>kronoM(a,f,n,d)),{blur:3,sg:{2:1,3:1},cg:{2:1}})},
 ()=>{SPR.raft=MD.raft=model([()=>raftM()]);SPR.prow=MD.prow=model([0,1,2,3,4,5].map(f=>d=>humanM('row',f,6,'paddle',d)))},
 ()=>{SPR.mammoth=MD.mammoth=model(FRM.map(([a,f,n])=>d=>bigM(mammothM,SZ.mammoth)(a,f,n,d)),{blur:2,sg:{2:1,3:1},cg:{2:1}})},
 ()=>{MD.mammoth_s=model(FRM.map(([a,f,n])=>d=>bigM((a,f,n,d)=>mammothM(a,f,n,d,0,1),SZ.mammoth)(a,f,n,d)),{blur:2,sg:{2:1,3:1},cg:{2:1}})},
 ()=>{for(const[t,J]of[['_b',1],['_y',.5]])MD['mammoth'+t]=model(FR.map(([a,f,n])=>d=>bigM((a,f,n,d)=>mammothM(a,f,n,d,J),SZ.mammoth)(a,f,n,d)),{blur:J>.7?1:2,sg:{2:1,3:1},cg:{2:1}})},
 ()=>{for(const[key,B]of[['aurochs',0],['aurochsB',1]])MD[key]=model(FR.map(([a,f,n])=>d=>aurochsM(a,f,n,d,B)),{blur:2,sg:{2:1,3:1},cg:{2:1}});SPR.aurochs=MD.aurochs},
 ()=>{for(const[t,J]of[['_b',1],['_y',.5]])MD['aurochs'+t]=model(FR.map(([a,f,n])=>d=>aurochsM(a,f,n,d,0,J)),{blur:J>.7?1:2,sg:{2:1,3:1},cg:{2:1}})},
 ()=>{SPR.pachyrhino=MD.pachyrhino=model(FRP.map(([a,f,n])=>d=>bigM((a,f,n,d)=>trikeM(a,f,n,d,0,1),SZ.pachyrhino)(a,f,n,d)),{blur:2,sg:{2:1,3:1},cg:{2:1}})},
 ()=>{MD.pachyrhino_s=model(FRP.map(([a,f,n])=>d=>bigM((a,f,n,d)=>trikeM(a,f,n,d,0,1,1),SZ.pachyrhino)(a,f,n,d)),{blur:2,sg:{2:1,3:1},cg:{2:1}})},
 ()=>{for(const[t,J]of[['_b',1],['_y',.5]])MD['pachyrhino'+t]=model(FR.map(([a,f,n])=>d=>bigM((a,f,n,d)=>trikeM(a,f,n,d,J,1),SZ.pachyrhino)(a,f,n,d)),{blur:J>.7?1:2,sg:{2:1,3:1},cg:{2:1}})},
 ()=>{SPR.santuccimeryx=MD.santuccimeryx=model(FR.map(([a,f,n])=>d=>merycM(a,f,n,d)),{blur:1,sg:{2:1,3:1},cg:{2:1}})},
 ()=>{SPR.imperobator=MD.imperobator=model(FRC.map(([a,f,n])=>d=>eatBend((a,f,n,d)=>theroM(SPC.imperobator,a,f,n,d))(a,f,n,d)),{blur:2,sg:{2:1,3:1},cg:{2:1}})},
 ()=>{SPR.terrorbird=MD.terrorbird=model(FRC.map(([a,f,n])=>d=>terrorM(a,f,n,d)),{blur:2,sg:{2:1,3:1},cg:{2:1}})},
 ()=>{SPR.archelon=MD.archelon=model(FR.map(([a,f,n])=>d=>archM(a,f,n,d)),{blur:2,sg:{2:1,3:1},cg:{2:1}})},
 ()=>{SPR.saber=MD.saber=model(FRC.map(([a,f,n])=>d=>eatFix((a,f,n,d)=>catM(a,f,n,d))(a,f,n,d)),{blur:1,sg:{2:1,3:1},cg:{2:1}})},
 ()=>{MD.spine=[0,1,2].map(v=>model([...[0,.3,0,-.3].map(s=>big(()=>pineM(v,s,0,1),TSC.spine)),...[-3.5,-7,3.5,7].map(b=>big(()=>pineM(v,0,b,1),TSC.spine))]));MD.rockS=[0,1,2].map(v=>model([0,1,2,3].map(s=>()=>rockM(v,s,'stone',1))))},
 ()=>{MD.rockB=[0,1,2].map(v=>model([0,1,2,3].map(s=>()=>rockM(v,s,'bstone'))))},
 ()=>{MD.therm=Array.from({length:THERM_N},(_,i)=>i).map(v=>model([()=>thermM(v)]))},
 ()=>{MD.talu=['cliffK','cliffB','cliffK','cliffS'].map(m=>[0,1,2,3,4,5].map(v=>model([()=>taluM(v,m)])))}];
const big=(f,k)=>dec=>{f(dec);for(const p of PR){p.c=scl(p.c,k);p.r=scl(p.r,k)}for(const d of dec){d.p=scl(d.p,k);if(d.b)d.b*=k}};
function boot(){let i=0;const step=()=>{const t0=performance.now();while(i<JOBS.length&&performance.now()-t0<30)JOBS[i++]();
 if(i===JOBS.length)r3Resize();const b=$('start');if(i<JOBS.length){b.textContent=`Building islands ${Math.round(i/JOBS.length*100)}%`;BOOT.progress(i/JOBS.length*BOOT.world);setTimeout(step,0);return}
 b.textContent='New Game';b.disabled=false;ready=true;
 setTimeout(late,BOOT.on?0:120);
 // A requested new world is already built. The loader enters it once the
 // remaining models are ready, without first activating the title menu.
 if(AUTOSTART)return;
 try{window.warmImgs&&warmImgs(Object.values(ICO).map(o=>o.u));window.warmMenus&&warmMenus()}catch(e){}
 if(MENU==='title')menuFocus(b);
 if(PENDLOAD!=null){const i=PENDLOAD;PENDLOAD=null;BOOT.runAfter(()=>SAVES.load(i))}
 };setTimeout(step,20)}
let lateI=0;function late(){if(lateI<LATE.length){logEv('baking model '+lateI);LATE[lateI++]();setTimeout(late,state==='play'&&!BOOT.on?250:BOOT.on?0:40)}}

/* ----
