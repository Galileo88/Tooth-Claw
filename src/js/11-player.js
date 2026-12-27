------ player ---------- */
function faceTo(o){P.ang=Math.atan2(o.y-P.y,o.x-P.x);const q=Math.hypot(o.x-P.x,o.y-P.y)||1;P.fx=(o.x-P.x)/q;P.fy=(o.y-P.y)/q}
const useful=p=>p.k==='stick'||p.k==='stones'||p.k==='dlog'||p.k==='raft'?false:WALL[p.k]?true:p.k==='tree'?p.hp>0:p.k==='palm'?p.hp>0:p.k==='rock'?p.amt>0:p.k==='bush'?p.be>0||(p.fib??3)>0:p.k==='torch'?true:false;
const TW={iclub:[9,.85,.5],iknife:[4,.62,.24],ispear:[13,1.15,.42],iaxe:[5,.75,.2],ipick:[5,.75,.22],mallet:[2.5,.7,.42],hoe:[2,.8,.4],shovel:[2,.75,.4],sickle:[2.5,.65,.3],bspear:[10,1.15,.44],baxe:[4,.75,.26],bpick:[4,.75,.28],club:[5,.8,.46],knife:[2,.6,.26],bclub:[7,.85,.5],bknife:[3,.62,.26],spear:[7,1.15,.48],axe:[3,.75,.36],pick:[3,.75,.4],fist:[1,.6,.3]};
/* durability: every hit a tool lands (on a creature, a tree, a rock or a wall) uses one point; at none it breaks and is
   gone from the hotbar, and you can craft another */
const OLD_TOOL_DUR={iclub:170,iknife:200,ispear:180,iaxe:240,ipick:240,mallet:90,hoe:90,shovel:90,sickle:80,bspear:120,baxe:160,bpick:160,bbow:130,club:70,knife:80,bclub:110,bknife:130,spear:80,axe:100,pick:100,bow:80};
const DUR={hcap:80,hmoc:100,lmoc:100,iclub:150,iknife:200,ispear:180,iaxe:200,ipick:200,iarmor:160,ihelm:140,mallet:50,hoe:40,shovel:40,sickle:35,bspear:75,baxe:80,bpick:80,bbow:100,larmor:60,barmor:100,fcoat:100,skull:80,club:20,knife:30,bclub:50,bknife:75,spear:30,axe:30,pick:30,bow:40};
const durOf=id=>P.dur&&P.dur[id]!=null?P.dur[id]:DUR[id];
function wear(id,cost=1){if(!DUR[id]||!P[id])return;P.dur=P.dur||{};
 const before=durOf(id),warn=DUR[id]*.1;P.dur[id]=before-cost;
 if(before>warn&&P.dur[id]<=warn&&P.dur[id]>0)toast(TNAME[id]+' is about to break');
 if(P.dur[id]<=0){delete P.dur[id];P[id]=Math.max(0,(P[id]|0)-1);if(P[id]){toast(`${TNAME[id]} broke: you take out your spare (${P[id]} left)`);nSnd('tool_weapon_break',.6);burst(P.x,P.y,'#a8875a',8,5);hudC.hb=null;updInv();return}if(P.tool===id)P.tool='fist';toast(TNAME[id]+' broke');nSnd('tool_weapon_break',.6);burst(P.x,P.y,'#a8875a',8,5)}
 hudC.hb=null;updInv()}
/* ---------- hotbar: nine fixed slots, like Minecraft. Things you get drop into the first free slot and stay there;
   an empty slot means bare hands ---------- */
const HB_ALL=['club','knife','bclub','bknife','iclub','iknife','axe','baxe','iaxe','pick','bpick','ipick','spear','bspear','ispear','bow','bbow','mallet','sickle','hoe','shovel','arrow','barrow','iarrow','farrow','torch','ttorch','flask','berry','coco','meat','jerky','cfish','dfish','cegg','flatbread','cake','broth','fbroth','raw','fish','egg','cmpegg','paraegg','trikegg','prhegg','qtzegg','saddle','flute','heal','bmeal','kfire','kspike','klogw','kstonew','kgate','kbgate','klean','ktent','kbasket','kbench','kfurnace','skull','larmor','barmor','fcoat','pouch','krack','ktrap','kdry','krain','kseat','kcairn','knbox','kfwp','raft','gcanoe','map','ihelm','iarmor','hcap','hmoc','lmoc'],TOOLS={iclub:1,iknife:1,ispear:1,iaxe:1,ipick:1,club:1,knife:1,bclub:1,bknife:1,axe:1,pick:1,spear:1,bow:1,bspear:1,baxe:1,bpick:1,bbow:1,mallet:1,hoe:1,shovel:1,sickle:1},
 TNAME={iclub:'Iron mace',iknife:'Iron knife',ispear:'Iron spear',iaxe:'Iron axe',ipick:'Iron pick',bspear:'Bone spear',baxe:'Bone axe',bpick:'Bone pick',bbow:'Bone bow',mallet:'Stone mallet',hoe:'Hoe',shovel:'Shovel',sickle:'Stone sickle',club:'Wooden club',knife:'Stone knife',bclub:'Bone club',bknife:'Bone knife',axe:'Stone axe',pick:'Stone pick',spear:'Spear',bow:'Bow',raft:'Raft',gcanoe:'Great Canoe',map:'Map',flask:'Waterskin'},MATS=['hide','ingot','shaped','wood','log','alog','tstick','stone','bseed','wseed','tseed','grain','fiber','cord','leather','bone','miron','crystal','lamp'],KIT={kfurnace:'furnace',kfire:'fire',kspike:'spike',klogw:'logw',kstonew:'stonew',kgate:'gate',kbgate:'bgate',klean:'lean',ktent:'tent',kbench:'bench',kbasket:'basket',krack:'rack',ktrap:'trap',kdry:'dry',krain:'rain',kseat:'seat',kcairn:'cairn',knbox:'nbox',kfwp:'fwp'},FOODS={berry:1,coco:1,meat:1,raw:1,egg:1,cegg:1,fish:1,cfish:1,jerky:1,dfish:1,flatbread:1,cake:1,broth:1,fbroth:1};
/* what's in your hand when slot item id is selected: fire arrows are held with the bow that shoots them */
const isTorch=id=>id==='torch'||id==='ttorch',
 toolFor=id=>id&&TOOLS[id]||isTorch(id)?id:id==='farrow'&&(P.bbow||P.bow)?(P.bbow?'bbow':'bow'):'fist';
/* one-of-a-kind items show no count; the raft stays yours (and in its slot) while it is out on the water */
/* things you wear: crafted into the inventory, then put on in a worn slot. WEAR says which slot each goes in */
const WEAR={hcap:'head',hmoc:'feet',lmoc:'feet',skull:'head',ihelm:'head',larmor:'body',barmor:'body',iarmor:'body',fcoat:'back',pouch:'belt'},WSLOT=['head','body','back','feet','belt'],WSNAME={head:'Head',body:'Body',back:'Back',feet:'Feet',belt:'Belt'};
/* what you wear sets the armour level, the coat, the helmet and the pouch's extra row; the inventory grows to 20 slots
   while the pouch is on */
function wornSync(){const W=P.worn||(P.worn={});P.cap=W.head==='hcap'?1:0;P.shoes=W.feet==='hmoc'?1:W.feet==='lmoc'?2:0;const b=W.body;P.armor=b==='iarmor'?3:b==='barmor'?2:b==='larmor'?1:0;P.coat=W.back==='fcoat'?1:0;P.helm=W.head==='ihelm'?2:W.head==='skull'?1:0;
 const n=16+(W.belt==='pouch'?POUCH_SLOTS:0);if(!P.bag)P.bag=Array(16).fill(null);while(P.bag.length<n)P.bag.push(null);if(P.bag.length>n)P.bag.length=n;if(typeof armBuild==='function')armBuild()}
const solo=id=>id==='hand'||!!TOOLS[id]||!!WEAR[id]||id==='raft'||id==='gcanoe'||id==='map'||id==='flask',hbHas=id=>id==='map'?!!P.map:id==='gcanoe'?!!P.gcanoe:id==='flask'?!!P.flask:id==='raft'?!!(P.raftMade&&(P.raft||P.riding||raftProp())):TOOLS[id]?!!P[id]:P.inv[id]>0,held=()=>{const v=P.slots[P.sel];return v&&v!=='hand'?v:null},hbName=id=>id==='hand'?'Bare hands':id?TNAME[id]||NAMES[id]:'Empty';
/* everything you own sits in the 8-slot hotbar or the 16-slot backpack. Tools, the map and the raft take one slot each;
   everything else stacks up to 30 in a slot, and a bigger pile takes another slot (45 wood = 30 + 15). Anything new goes
   to the hotbar while it has a free slot, then to the backpack; only the map starts in the backpack. When every slot is
   full, nothing more can be picked up. A slot empties when its stack runs out */
const axeHeld=()=>{const h=held();return h==='axe'||h==='baxe'||h==='iaxe'};
/* each waterskin holds 6 drinks (dg278; was 3) */
const POUCH_SLOTS=4,DRINKS_PER_FLASK=6;
const FCAP=()=>DRINKS_PER_FLASK*Math.max(1,P.flask|0);
const slotLbl=(w,i,id)=>id==='flask'?(P.flask>1?String(P.flask):'')/* how many waterskins; the drinks are the blue bar (dg305) */:id&&TOOLS[id]&&P[id]>1?String(P[id]):id&&WEAR[id]&&P.inv[id]>1?String(P.inv[id]):id==='raft'&&P.raft>1?String(P.raft):id&&!solo(id)?String(freeStack(w,i,id)):'';
const STACK=30,slotsNeeded=id=>id==='map'?0:/* the map has its own button by the clock */solo(id)?(hbHas(id)?1:0):Math.ceil(Math.max(0,P.inv[id]||0)/STACK);
const occOf=id=>P.slots.filter(x=>x===id).length+P.bag.filter(x=>x===id).length;
function hbSync(){wornSync();const B=P.bag,A=P.slots;for(const k in NAMES)if(!(P.inv[k]>=0))P.inv[k]=0;
 /* slot 1 is always your bare hands: it can't be moved or filled, and anything found there moves to another slot */
 for(let i=0;i<B.length;i++)if(B[i]==='hand')B[i]=null;for(let i=1;i<A.length;i++)if(A[i]==='hand')A[i]=null;A[0]='hand';
 for(const L of[A,B])for(let i=0;i<L.length;i++){const id=L[i];if(id&&id!=='hand'&&!slotsNeeded(id))L[i]=null}
 scSync();
 for(const id of[...HB_ALL,...MATS]){let need=slotsNeeded(id),have=occOf(id);
  // more slots than it needs: let go of a stack that's used up (part-full stacks stay). If that was a hotbar stack and
  // the bag has more of it, the bag's last stack moves up into the hotbar slot instead, so you keep eating from your hand
  while(have>need){let z=-1;for(let j=A.length+B.length-1;j>=0;j--){const L=j<A.length?A:B,i=j<A.length?j:j-A.length;if(L[i]===id&&(solo(id)||scAt(j)===0)){z=j;break}}
   if(z<0)break;if(z<A.length&&!solo(id)){const bi=B.lastIndexOf(id);if(bi>=0){B[bi]=null;have--;continue}
    /* the one in your hand: another hotbar stack of it moves in too */if(z===P.sel){let ai=-1;for(let i=A.length-1;i>0;i--)if(i!==z&&A[i]===id){ai=i;break}if(ai>0){A[ai]=null;have--;continue}}}
   if(z<A.length)A[z]=null;else B[z-A.length]=null;have--}
  // a new stack: hotbar first (the map: backpack first), then the other
  const m=id==='map',a=m?B:A,b=m?A:B;
  /* an empty slot that's selected fills like any other, in order: you then simply hold what you picked up */
  const free=L=>L.indexOf(null);
  while(have<need){let e=free(a),L=a;if(e<0){e=free(b);L=b}if(e<0)break;L[e]=id;have++;if(L===A&&e===P.sel)hbFlash(hbName(id))}}
 scSync();const id=held();if(P.grab<=0&&P.atk<=0)P.tool=toolFor(id);if(placing&&KIT[id]!==placing.id)endPlace()}
/* The stone frame changes height with the layout. Use its top edge
   and the slot index, since the selected class may still be updating. */
function positionHotbarName(){
 const e=$('hbName');if(!P||!e.classList.contains('on'))return;
 const bar=$('hotbar'),slot=bar.querySelector('[data-i="'+P.sel+'"]');if(!slot)return;
 const r=slot.getBoundingClientRect(),pad=e.getBoundingClientRect().width/2+6;
 e.style.left=Math.max(pad,Math.min(innerWidth-pad,r.left+r.width/2))+'px';
 e.style.top=bar.getBoundingClientRect().top-5+'px'}
let hbT=0;function hbFlash(t){const e=$('hbName');e.textContent=t;e.classList.add('on');positionHotbarName();clearTimeout(hbT);hbT=setTimeout(()=>e.classList.remove('on'),1300)}
function selectIdx(i){if(!P||(state!=='play'&&state!=='bag'))return;i=(i%8+8)%8;const ch=P.sel!==i;P.sel=i;const id=held();P.tool=toolFor(id);
 if(KIT[id]){if(!placing||placing.id!==KIT[id])startPlace(KIT[id])}else if(placing)endPlace();if(ch){if(id)hbFlash(hbName(id));else $('hbName').classList.remove('on');uiSnd('hotbar')}updInv()}
const selStep=d=>selectIdx(P.sel+d),selectId=id=>{const i=P.slots.indexOf(id);if(i>=0)selectIdx(i)};
function setTool(t){if(t==='fist'){return}P.tool=t;const i=P.slots.indexOf(t);if(i>=0&&P.sel!==i){P.sel=i;hbFlash(hbName(t))}updInv()}
function eatItem(k){const I=P.inv;if(!(I[k]>0))return;if(P.swim){toast("Can't eat while swimming");return}I[k]--;
  if(k==='broth'||k==='fbroth'){P.chill=0;P.warmT=120;ftext(P.x,P.y-.3,'Warm','#ffc27a',34)}
 eatNeeds(k);
 if(k==='raw'||k==='fish')toast('Should have cooked that');else if(k==='egg')toast('Raw egg: better cooked');pSnd('player_eating');updInv()}
/* one action button (F / click, X on a pad, Use on touch): it gathers or picks up what's in front of you, otherwise uses what you hold */
/* the Use button works whatever is in front of you (pick up, skin, cut grass, drink, open...) whatever you hold, and
   with nothing in front it uses what you hold (eat, swing, place, shoot). Two exceptions: a weapon in hand with an animal
   in reach fights, and by water the waterskin fills (and the spear fishes, when fish are in reach) instead of drinking */
const fightNow=()=>{const h=held(),id=h==='farrow'?toolFor(h):h;/* (fire arrows count as the bow that shoots them) */if(!(TOOLS[id]&&P[id]))return false;const rr=fam(id)==='bow'?6:(TW[id]||TW.fist)[1]+.3;
 for(const d of dinos){if(!live(d)||d.tame||(d.sp.fly&&d.alt>14))continue;if(Math.hypot(d.x-P.x,d.y-P.y)-d.r-P.r<rr)return true}return false};
/* a pet of yours is killed like any other animal: by a weapon in your hand, standing right by it. So that it's never by mistake,
   not while anything wild is about (within 5 tiles), and a swing at a tree or a rock is still that. t: what Use would act on */
const armed=()=>{const h=held(),id=h==='farrow'?toolFor(h):h;return!!(TOOLS[id]&&P[id])};
const petHit=t=>t&&t.k==='pet'&&!wingd(t.d)&&armed()&&(!t.d.own||t.d.own===NPID)&&!dinos.some(o=>live(o)&&!o.tame&&!o.sp.aq&&!(o.sp.fly&&o.alt>14)&&Math.hypot(o.x-P.x,o.y-P.y)<5);
/* food in hand: the Use button eats it, whatever is in front of you (boarding or landing a raft aside) */
const foodHeld=()=>!!FOODS[held()];
/* eating takes a moment: the food goes up to the mouth and is bitten at EAT_B of the way through (that's when it counts),
   then chewed. You stand still while you eat; a hit before the bite makes you drop your hand (and keep the food) */
const EAT_T=1.25,EAT_B=.36,DROP_MAX=120;
function startEat(k){if(!(P.inv[k]>0))return;if(P.swim){toast(k==='heal'?"Can't do that while swimming":"Can't eat while swimming");P.cd=.4;return}P.eat=EAT_T;P.eatK=k;P.eatDone=0;P.cd=EAT_T}
function eatTick(dt){if(!(P.eat>0))return;if(!P.alive||P.swim||(P.hurt>.2&&!P.eatDone)){P.eat=0;return}const u=1-P.eat/EAT_T;
 if(!P.eatDone&&u>=EAT_B){P.eatDone=1;const k=P.eatK;if(k==='heal'){if(P.inv.heal>0){P.inv.heal--;healText(Math.min(50,restCap()-P.hp));P.hp=Math.min(restCap(),P.hp+50);pSnd('player_eating');updInv()}}else eatItem(k)}
 P.eat=Math.max(0,P.eat-dt)}
/* in the saddle: what you can use from it goes before getting off (an empty waterskin doesn't) */
const saddleUse=()=>foodHeld()||held()==='heal'||held()==='flask'&&P.flaskW>0;
/* riding along with nothing in hand to use up there: the big button has nothing to do till you stop (Get off) */
const mountIdle=()=>!!P.mnt&&!P.iT&&!saddleUse()&&held()!=='map';
const heldOverride=t=>t&&t.k!=='qland'&&(t.k==='dismount'&&saddleUse()||t.k==='charge'&&saddleUse()&&!chgNow()||(foodHeld()&&t.k!=='raftctx'&&!t.feed)||t.k==='drink'&&held()==='flask'||(t.k==='drink'||t.k==='raftctx')&&!!fishInReach());
/* spear fishing, from the shore or the shallows (not swimming) or from the raft: with a spear in hand, a fish of
   a school within the spear's reach can be jabbed. About half the jabs land one (raw fish); hit or miss, the school
   darts off a few tiles, so it can't be emptied in one go */
const FISH_R=1.7;
function fishInReach(){if(!P||!P.alive||P.swim||P.climb||fam(held())!=='spear'||!P[held()])return null;let b=null,bd=FISH_R;
 for(const sc of schools){if(Math.hypot(sc.x-P.x,sc.y-P.y)>FISH_R+2)continue;for(const f of sc.f){const q=Math.hypot(f.x-P.x,f.y-P.y);if(q<bd){bd=q;b={sc,f}}}}return b}
/* a spear is thrust down into the water from the raft, swimming, or standing at the water's edge facing it (dg218) */
function spearDown(){if(P.riding||P.swim)return true;for(const r of[1,1.8,2.6])if(!land(P.x+Math.cos(P.ang)*r,P.y+Math.sin(P.ang)*r))return true;return false}
function spearFish(){const t=fishInReach();if(!t)return false;const id=held();P.tool=id;P.cd=.6;P.atk=.3;P.atkD=1;swingSnd('spear');faceTo(t.f);slash();fishSplash();
 const sc=t.sc,hit=R()<.5;burst(t.f.x,t.f.y,'#e6fbff',hit?10:6,3,1.2);
 if(hit){if(room('fish')<1){packFull();return true}const i=sc.f.indexOf(t.f);if(i>=0)sc.f.splice(i,1);burst(t.f.x,t.f.y,'#c8303a',3,2,1);give('fish',1);countWork('fished');countWork('fish_'+id);logEv('speared a fish')}
 else ftext(t.f.x,t.f.y,'Missed','#d8f0ff',14);
 const ax=sc.x-P.x,ay=sc.y-P.y,q=Math.hypot(ax,ay)||1;sc.tx=sc.x+ax/q*3.5;sc.ty=sc.y+ay/q*3.5;sc.wt=1.5;sc.scare=1.5;wear(id);return true}
function useBtn(){if(P.fly)return;if(P.mnt){/* one use a press: held down past your last berry, it would get you off */if(chgNow())rideCharge();else if(saddleUse()){act();P.holdLock=1}else if(P.mv&&held()==='map')act();else interact();return}const t=iTarget();if(t?.k==='till'){tillAhead(t);return}if(t?.k==='pet'&&armed()){act();return}if(t&&!fightNow()&&!heldOverride(t)){interact();return}act()}
function act(){const id=held()||'fist';
 if(P.mnt&&!FOODS[id]&&!['heal','map','flask'].includes(id)){if(!(now-(P.mntM||-9)<4)){P.mntM=now;toast('Get off first')}P.cd=.4;return}
 if(FOODS[id]){startEat(id);return}
 if(id==='heal'){startEat('heal');return}
 if(KIT[id]){if(!placing)startPlace(KIT[id]);return}
 if(id==='map'){openMap();return}
 if(id==='flute'){playFlute();return}
 if(fam(id)==='bow'&&P[id]||id==='farrow'){shoot();return}
 if(id==='flask'){useFlask();return}
 if(isTorch(id)){plantTorch(id);return}
 if(id==='hoe'&&P.hoe){tillAhead();return}
 if(id==='shovel'&&P.shovel){shovelAhead();return}
 if(id==='gcanoe'){const t=gcTarget();if(t&&t.k==='gcl')gcUse(t);else if(!t&&!tabNear())gcUse({k:'gcl'})/* says where to launch it */;return}
 if(id==='raft'){const c=raftCtx();if(c==='Board'){if(!P.raftLock){packRaft();P.cd=.3}}else if(c){raftAct();P.cd=.3}return}
 if(fam(id)==='spear'&&!fightNow()&&spearFish())return;
 const fw=TOOLS[id]&&P[id]?id:'fist',w=TW[fw];P.tool=fw;P.cd=w[2];P.atk=.3;P.atkD=fam(fw)==='spear'&&spearDown()?1:0;swingSnd(fw);
 const spr=fam(fw)==='spear';let best=null,bd=9;for(const d of dinos){if(d.dead||d.dying||d.tame||(d.sp.fly&&d.alt>14)||(d.sp.aq&&!atSurf(d)&&!(spr&&!(d.dep>.8))))continue;/* under the water: out of reach, except to a spear thrust a little way down (dg210, dg218) */const dd=bodyGap(d,P.x,P.y)-P.r;if(dd<w[1]&&dd<bd){bd=dd;best=d}}
 if(!best){const t=iTarget();if(petHit(t)){best=t.d;bd=.5}}
 /* co-op: a player not in your band, nearer than any creature, takes the blow (27) */
 {const rv=netRival(w[1],best?bd:9);if(rv){swingSta(w);faceTo({x:rv._x??rv.x,y:rv._y??rv.y});slash();netPvp(rv,w[0],fw);hitSnd(fw);shake=Math.max(shake,.1);return}}
 if(best){swingSta(w);faceTo(best);slash();damageDino(best,w[0],P.x,P.y,1,null,fw);hitSnd(fw);shake=Math.max(shake,.1);
  /* the club knocks what it hits back and dazes it for a moment: its own attack is cut off and put back */
  if((fw==='club'||fw==='bclub'||fw==='iclub')&&live(best)){best.wind=0;best.cd=Math.max(best.cd||0,fw==='iclub'?1.6:fw==='bclub'?1.2:.8);best.hurt=.3;const ax=best.x-P.x,ay=best.y-P.y,q=Math.hypot(ax,ay)||1,kb=.5/Math.max(.6,best.r);if(!best.sp.fly&&!best.sp.aq)nudge(best,ax/q*kb,ay/q*kb)}
  wear(fw);return}
 /* with the right tool, a swing at a tree or rock also works it: axe on trees and palm trunks, pick on rocks */
 let bp=null,bq=9;const ti=Math.floor(P.x),tj=Math.floor(P.y);
 for(let j=tj-1;j<=tj+1;j++)for(let i=ti-1;i<=ti+1;i++){const L=pg[j*N+i];if(L)for(const p of L){
  const ok=(fam(fw)==='axe'&&(p.k==='tree'&&p.hp>0||p.k==='palm'&&p.hp>0))||(fam(fw)==='pick'&&p.k==='rock'&&p.amt>0)||(fw==='mallet'&&WALL[p.k]&&p.hp<WHP[p.k])||(fw==='sickle'&&p.k==='bush');if(!ok)continue;
  const dd=Math.hypot(p.x-P.x,p.y-P.y)-(solidR(p)||.25)-P.r;if(dd<.55&&dd<bq){bq=dd;bp=p}}}
 if(bp){faceTo(bp);workHit(bp,true,fw);return}
 if(fw==='sickle'&&sickleGrass()){wear(fw);return}
 slash();P.cd=.25;swingSta([0,0,.25])}
/* fighting costs stamina: 4 a swing at a creature or at the air (not when working a tree, rock or
   bush), and the bar stops refilling for a second after each. With too little left you still swing, at half speed */
let DISC_T=0;const SWING_STA=4;function swingSta(w){if(WSET.needs&&P.ex&&!staInf()&&P.sta<SWING_STA)hurtP(1,'exhaustion');if(P.sta>=SWING_STA){P.sta-=SWING_STA;if(P.sta<=0){P.sta=0;P.ex=true}}else{P.sta=0;P.ex=true;P.cd=w[2]*2}P.staP=1}
/* what the interact button would do right here: loose items first, then the nearest thing to work, then water, then the raft */
const torchPickup=p=>p.fuel>0?p.tar?'ttorch':'torch':'wood';
const LBL={tree:'Chop',rock:'Mine rock',bush:'Pick berries',raft:'Pack up raft',spike:'Take down',gate:'Take down',bgate:'Take down',logw:'Take down',stonew:'Take down'};
const toolFits=p=>(p.k!=='tree'&&!(p.k==='palm'&&!(p.co>0))||fam(held())==='axe')&&(p.k!=='rock'||fam(held())==='pick');
/* the Use button: with empty hands it does whatever is in front of you (pick up, pick berries, drink, chop, launch the
   raft...); holding a tool or weapon it swings, holding food it eats, holding a kit it places. Nothing in front of
   empty hands: a punch */
function iTarget(){if(!P.alive||placing)return null;if(P.fly){const d=mountOf(P);return d&&d.st==='soar'?{k:'qland',label:'Land',no:!d.lnd}:null}if(P.mnt)return chgOf()&&(P.mv||P.chg>0||chgNow())?{k:'charge',label:chgOf().call?'Trumpet':'Charge'}:P.mv?null:{k:'dismount',label:'Get off',hint:onWings()?(inMode==='pad'?'A':'Space')+': fly':''};
 /* While aiming the hoe, a nearby seed prompt must not take over the highlighted tile. */
 if(hoeReady())return tillTarget();
 const rc=raftCtx();if(held()==='raft'&&rc==='Launch'&&!tabNear())return{k:'raftctx',label:'Launch raft'};/* a painted stone comes first (dg306) */
 /* a sea creature's body floating alongside, to skin and butcher: from the raft, swimming, or from the shore (dg204, dg206) */
 {let bc=null,bd=1.6;for(const c of carcs){if(!c.aq||c.fade||!carcJob(c))continue;const q=bodyGap(c,P.x,P.y);if(q<bd){bd=q;bc=c}}/* reach along the whole body, head to tail (dg209) */if(bc)return{k:'carc',c:bc,label:carcJob(bc)}}if(P.riding||rc==='Board')return rc?{k:'raftctx',label:rc==='Board'?(raftProp()||{}).gc?'Board canoe':'Board raft':rc==='Land'?'Get off':rc,hint:rc==='Board'&&!(raftProp()||{}).gc?'hold to pack up':''}:null;
 {const t=caveTarget()||lmTarget();if(t)return t}
 {let bn=null,bd=.9;for(const n of nests){if(n.eggs<=0||n.fade)continue;const q=Math.hypot(n.x-P.x,n.y-P.y)-.4*n.sz;if(q<bd){bd=q;bn=n}}if(bn)return{k:'nest',n:bn,label:(e=>e==='egg'?'Take egg':`Take ${KINDS[eggKind(e)][0]} egg`)(eggOf(bn,P.inv,NPID))}}
 /* a saddle its wearer left, before the body lying over it */
 {const s=dropNear('saddle');if(s&&room('saddle')>0)return{k:'loose',p:s,label:dropLabel(s)}}
 {let bc=null,bd=.9;for(const c of carcs){if(c.aq||c.fade||!carcJob(c))continue;const q=Math.hypot(c.x-P.x,c.y-P.y)-c.r;if(q<bd){bd=q;bc=c}}if(bc)return{k:'carc',c:bc,label:carcJob(bc)}}
 const ti=Math.floor(P.x),tj=Math.floor(P.y);let lt=null,ld=.95,lf=null,lfd=.95;
 for(let j=tj-1;j<=tj+1;j++)for(let i=ti-1;i<=ti+1;i++){const L=pg[j*N+i];if(L)for(const p of L)if((p.k==='stick'||p.k==='stones'||p.k==='dlog'||p.k==='arrow'||p.k==='mtr'||(p.k==='coco'&&now-p.t0>COCO_FALL))&&!p.taken){const d=Math.hypot(p.x-P.x,p.y-P.y);if(d<ld){ld=d;lt=p}if(d<lfd&&looseFits(p)){lfd=d;lf=p}}}
 lt=lf||lt;/* (one there's room for first) */
 {let bb=null,bd=.9;for(const p of near(P.x,P.y).p)if(p.k==='bundle'){const q=Math.hypot(p.x-P.x,p.y-P.y);if(q<bd){bd=q;bb=p}}if(bb)return{k:'bundle',p:bb,label:'Pick up things'}}
 {let bb=null,bd=.75;for(const p of near(P.x,P.y).p)if(p.k==='basket'){const q=Math.hypot(p.x-P.x,p.y-P.y)-.3-P.r;if(q<bd){bd=q;bb=p}}if(bb)return{k:'basket',p:bb,label:'Open basket',hint:'hold: pick up'}}
 {let br=null,bd=.8;for(const r of RACKS){const q=Math.hypot(r.x-P.x,r.y-P.y)-.3-P.r;if(q<bd){bd=q;br=r}}
  if(br)return{k:'rack',p:br,label:'Tanning rack',hint:'hold: pick up'}}
 /* a mound of buried iron (29-apex-island) */
 {let bm=null,bd=.9;for(const p of near(P.x,P.y).p)if(p.k==='imnd'){const q=Math.hypot(p.x-P.x,p.y-P.y)-.45-P.r;if(q<bd){bd=q;bm=p}}if(bm)return{k:'imnd',p:bm,label:P.shovel?'Dig up the mound':'Mound: dig it with a shovel'}}
 /* a dug hole: plant a seed or coconut in it */
 {let bh=null,bd=.7;for(const p of near(P.x,P.y).p)if(p.k==='hole'){const q=Math.hypot(p.x-P.x,p.y-P.y)-.3-P.r;if(q<bd){bd=q;bh=p}}
  if(bh){const sd=bh.sand?'coco':'tseed',has=P.inv[sd]>0;return{k:'hole',p:bh,label:has?(bh.sand?'Plant coconut':'Plant tree seed'):(bh.sand?'Hole: needs a coconut':'Hole: needs a tree seed')}}}
 /* a wild mammoth calf, with grain in your hand (37) */
 {const c=calfBy();if(c)return{k:'calf',d:c,label:'Feed calf',hint:`${c.tru|0}/${CALF_N}`}}
 /* something dropped, before a pet: a compy waits right beside what it dug up. With no room for it, the pet first */
 const dr=dropNear();if(dr&&room(dr.k||'raw')>0)return{k:'loose',p:dr,label:dropLabel(dr)};
 /* your compys: tap one to name it, or give it orders: follow, stay here or go home */
 {let bt=null,bd=.75;for(const d of dinos)if(d.tame&&live(d)&&!(wingd(d)&&d.st!=='forage')){const q=Math.hypot(d.x-P.x,d.y-P.y)-d.r-P.r;if(q<bd){bd=q;bt=d}}if(bt){const mine=bt.own===NPID;if(armed())return{k:'pet',d:bt,label:petHit({k:'pet',d:bt})?'Attack '+bt.nm:bt.nm,hint:petKeys(bt)};if(canFeed(bt))return{k:'pet',d:bt,feed:1,label:'Feed '+bt.nm,hint:petKeys(bt)};return canRide(bt)?{k:'pet',d:bt,label:'Ride '+bt.nm,hint:petKeys(bt)}:mine&&wantsSaddle(bt)&&P.inv.saddle>0?{k:'pet',d:bt,label:'Saddle '+bt.nm,hint:petKeys(bt)}:{k:'pet',d:bt,label:bt.nm,hint:petHint(bt)+(petKeys(bt)?' · '+petKeys(bt):'')}}}
 /* the nest box: take the eggs your compys laid, put a compy egg in to hatch, or see how it's coming along */
 {let bn=null,bd=.8;for(const p of near(P.x,P.y).p)if(p.k==='nbox'){const q=Math.hypot(p.x-P.x,p.y-P.y)-.45-P.r;if(q<bd){bd=q;bn=p}}
  if(bn)return{k:'nbox',p:bn,label:boxLabel(bn)[0],hint:boxLabel(bn)[1]+'hold: pick up'}}
 {let bc=null,bd=.75;for(const p of near(P.x,P.y).p)if(p.k==='cairn'){const q=Math.hypot(p.x-P.x,p.y-P.y)-.42-P.r;if(q<bd){bd=q;bc=p}}if(bc)return{k:'cairn',p:bc,label:'Rename '+(bc.nm||'cairn'),hint:'hold: pick up'}}
 {let bs=null,bd=.7;for(const p of near(P.x,P.y).p)if(p.k==='seat'){const q=Math.hypot(p.x-P.x,p.y-P.y)-.35-P.r;if(q<bd){bd=q;bs=p}}if(bs)return{k:'seat',p:bs,label:'Sit',hint:'hold: pick up'}}
 {let bw=null,bd=.8;for(const p of near(P.x,P.y).p)if(p.k==='fwp'){const q=Math.hypot(p.x-P.x,p.y-P.y)-.4-P.r;if(q<bd){bd=q;bw=p}}
  if(bw){const n=bw.logs|0;return{k:'fwp',p:bw,label:logCount()>0&&n<FWP_N?'Stack logs':n?`Take logs (${n})`:'Firewood pile: empty',hint:'hold: pick up'}}}
 {let bd2=null,bd=.8;for(const r of DRYS){const q=Math.hypot(r.x-P.x,r.y-P.y)-.35-P.r;if(q<bd){bd=q;bd2=r}}
  if(bd2)return{k:'dry',p:bd2,label:'Drying rack',hint:'hold: pick up'}}
 {let bc=null,bd=.8;for(const r of RAINS){const q=Math.hypot(r.x-P.x,r.y-P.y)-.4-P.r;if(q<bd){bd=q;bc=r}}
  if(bc){const n=Math.floor(bc.w||0);if(n<1)return{k:'rain',p:bc,label:'Rain catcher: empty',hint:'hold: pick up'};
   return{k:'rain',p:bc,label:held()==='flask'&&(P.flaskW||0)<FCAP()?`Fill waterskin (${n})`:`Drink (${n})`,hint:'hold: pick up'}}}
 {let bt=null,bd=1.3;for(const t of TRAPS){const q=Math.hypot(t.x-P.x,t.y-P.y);if(q<bd){bd=q;bt=t}}
  if(bt){const f=bt.fish|0;return{k:'trap',p:bt,label:f?`Take fish (${f})`:'Fish trap: empty',hint:'hold: pick up'}}}
 {let bf=null,bd=.75;for(const p of near(P.x,P.y).p)if(p.k==='farm'){const q=Math.hypot(p.x-P.x,p.y-P.y);if(q<bd){bd=q;bf=p}}
  if(bf){const f=bf,hs=held();if(f.crop==='wheat'&&f.g>=1)return{k:'farm',p:f,label:'Harvest wheat'};
   if(f.crop&&f.g<1&&!f.bm&&P.inv.bmeal>0)return{k:'farm',p:f,label:'Add bone meal',bm:1,hint:Math.floor(f.g*100)+'% grown'};
    if(f.crop)return{k:'farm',p:f,label:(f.crop==='wheat'?'Wheat':'Berry seedling')+' growing',hint:Math.floor(f.g*100)+'% grown'+(f.bm?', bone meal':'')};
   const sd=(hs==='bseed'||hs==='wseed')&&P.inv[hs]>0?hs:P.inv.wseed>0?'wseed':P.inv.bseed>0?'bseed':null;
   if(sd)return{k:'farm',p:f,label:sd==='wseed'?'Plant wheat':'Plant berries',sd}}}
 for(const f of FURNACES)if(Math.hypot(f.x-P.x,f.y-P.y)<1.45)
  return{k:'furnace',p:f,label:'Furnace',hint:'hold: pick up'};
 {let bb=null,bd=.8;for(const p of near(P.x,P.y).p)if(p.k==='bench'){const q=Math.hypot(p.x-P.x,p.y-P.y)-.4-P.r;if(q<bd){bd=q;bb=p}}if(bb)return{k:'bench',p:bb,label:'Craft',hint:'hold: pick up'}}
 /* When a shelter and a fire are both in reach, use the closer one. */
 const camp=nearCamp(P.x,P.y,1.15),lp=!P.swim&&nearLean();
 if(lp&&(!camp||Math.hypot(lp.x-P.x,lp.y-P.y)<Math.hypot(camp.x-P.x,camp.y-P.y)))
  return{k:'lean',p:lp,label:isNight()?'Sleep':'Save',hint:'hold: pick up'};
 if(dr&&!lt)return{k:'loose',p:dr,label:dropLabel(dr)};
 if(lt)return{k:'loose',p:lt,label:'Pick up '+(lt.k==='mtr'?'meteorite':lt.k==='arrow'?'arrow':lt.k==='stick'?'stick':lt.k==='dlog'?'driftwood':lt.k==='coco'?'coconut':'stones')};
 if(camp)return{k:'fire',p:camp,label:'Use campfire',hint:'hold: pick up'};
 /* chopping and mining are only offered with the right tool in hand: an axe for trees and palm trunks, a pick for rock */
 let bp=null,bd=9;for(let j=tj-1;j<=tj+1;j++)for(let i=ti-1;i<=ti+1;i++){const L=pg[j*N+i];if(L)for(const p of L){if(!useful(p)||!toolFits(p))continue;const[qx,qy]=cpt(p,P.x,P.y),dd=Math.hypot(qx-P.x,qy-P.y)-(solidR(p)||.25)-P.r+(WALL[p.k]?.2:0);if(dd<.55&&dd<bd){bd=dd;bp=p}}}
 if(bp)return{k:'prop',p:bp,label:bp.k==='palm'?(bp.co>0&&!axeHeld()?'Shake palm':'Chop'):bp.k==='bush'?(bp.be>0?'Pick berries':'Strip fiber'):bp.k==='torch'?(torchPickup(bp)==='wood'?'Take stick':'Take torch'):bp.rs==='cryst'?'Mine crystals':LBL[bp.k]||'Use'};
 /* grass: cut a tuft for fiber; it grows back */
 {let bg=null,bd=.75;for(let j=tj-1;j<=tj+1;j++)for(let dq=dgLo(j*N+ti-1),dqe=dgLo(j*N+ti+2);dq<dqe;dq++){{const d=DS[dq];if(!GRASS[d.k]||grassCut(d))continue;const q=Math.hypot(d.x-P.x,d.y-P.y);if(q<bd){bd=q;bg=d}}}
  if(bg)return{k:'grass',d:bg,label:'Cut grass'}}
 if(rc==='Launch'&&P.sta>=95)return{k:'raftctx',label:'Launch raft'};
 for(let a=0;a<8;a++){const x=P.x+Math.cos(a*PI/4)*.85,y=P.y+Math.sin(a*PI/4)*.85;if(!P.swim&&!land(x,y)&&!isSea(x,y)&&!lmq(x,y))return{k:'drink',a:a*PI/4,x,y,label:'Drink'}}
 return rc?{k:'raftctx',label:rc+' raft'}:null}
/* the grab animation: bend, reach, come back up; a picked-up item leaves the ground when the hand gets there */
/* shaking a palm: both hands on the trunk, rock it; the crown sways, and partway through a coconut drops from the top
   and lands on the ground nearby (on your side of the tree), where it can be picked up */
const SHK_T=1.1,SKN_T=1.3,GRASS_T=200,GRASS={tuft:1,jtuft:1,ftuft:1,reed:1,dry:1,fern:1};
/* what a carcass offers next: the hide, then meat, then bones */
/* everything from a carcass (meat and hide) needs a knife; bare bones, once the meat is gone, are picked up by hand */
/* a hunter's bites leave uneven amounts: half a portion or more is one last piece for you, less is nothing but bones
   (carcTick; Tavis: a scrap too small to take kept you from the bones) */
const SCRAP=.5;
const carcJob=c=>{const j=c.bones?(c.bone>0?'Take bones':null):c.hide>0?'Skin':c.meat>=SCRAP?(c.k==='leeds'?'Take fish':'Take meat'):null;return j&&j!=='Take bones'&&!hasKnife()?'Butcher (needs a knife)':j};
const hasKnife=()=>!!(P.knife||P.bknife||P.iknife);
function workTool(kind){
 const h=held();if(P[h]&&[kind,'b'+kind,'i'+kind].includes(h))return h;
 return [kind,'b'+kind,'i'+kind].find(k=>P[k])||'fist'}
function knifeWear(c,tool=workTool('knife')){
 DID().harvest=1;
 // Only the first portion of a carcass earns skill credit.
 if(!c.cutCredit){c.cutCredit=1;countWork('use_'+tool)}
 wear(tool)}
function huntCredit(tool,kill){
 if(tool==='bow')countWork('use_bow');
 if(kill&&['club','bclub','spear','bspear'].includes(tool))countWork('use_'+tool)}
function workHit(p,chop,tool){
 const ancient=p.k==='tree'&&p.ts==='anc';
 if(ancient&&tool!=='baxe'&&tool!=='iaxe'){toast('Ancient trees need a bone or iron axe');return}
 if(p.k==='tree'&&p.hp<=0||p.k==='rock'&&p.amt<=0||p.gone)return;
 if(!gather(p,chop,tool))return;
 if(p.k==='tree'&&p.hp<=0){
  if(!ancient)countWork('trees');
  if(!ancient||tool==='baxe')countWork('use_'+tool)}
 if(p.k==='rock'){
  if(p.rs!=='rockI'&&p.rs!=='cryst')DID().mined=1;
  if(p.amt<=0)countWork('use_'+tool)}
 wear(tool,ancient?2:1)}

const grassCut=d=>d.cutT!==undefined&&now-d.cutT<(d.cutR||GRASS_T)||FARMT.size>0&&FARMT.has(Math.floor(d.y)*N+Math.floor(d.x));
function wearClothing(slot,cost){
 const id=P.worn?.[slot];if(!id||!CLOTHING[id])return;
 P.dur??={};const before=durOf(id),left=P.dur[id]=before-cost;
 if(left<=0){delete P.dur[id];P.worn[slot]=null;wornSync();toast(NAMES[id]+' fell apart');nSnd('tool_weapon_break',.5);burst(P.x,P.y,'#c8b894',10,6)}
 else if(before>15&&left<=15)toast(NAMES[id]+' wearing thin')}
function coatWear(dt){
 if(P.coat)wearClothing('back',dt/6);
 if(P.cap)wearClothing('head',dt/6)}
function skinDone(c){if(!(c.hide>0))return;jrHarv(c);const out='hide';if(room(out)<1){packFull();return}if(netClaim('hide',c,{tool:workTool('knife')}))return;DID().skinned=1;c.hide--;c.jolt=.3;give(out,1);knifeWear(c);pickSnd();burst(c.x,c.y,'#8e1a1a',5,5);
 if(!c.hide){c.skinned=1;puff(c.x,c.y,'dust')}for(const o of dinos)if(live(o)&&o.goal==='feed'&&o.tgt===c&&PCHASE[o.k])o.guard=5}
function shakePalm(p){faceTo(p);P.shk=SHK_T;P.shkDone=0;P.cd=SHK_T;P.shkP=p;nSnd('tree_shake',.55);leaves(p.x,p.y,3);
 P.shkFn=()=>{if(!(p.co>0))return;const c=cocoAt(p,p.co-1);svTouch(p);p.co--;p.sh=.2;leaves(p.x,p.y,4);
  /* it lands just past where it hangs, a little toward you (but not on you), on ground you can reach */
  const a0=Math.atan2(P.y-c.y,P.x-c.x);let x=null,y=null;
  for(let t=0;t<16;t++){const a=a0+(R()-.5)*(t<8?2.2:6),r=.2+R()*.35,cx=c.x+Math.cos(a)*r,cy=c.y+Math.sin(a)*r;if(walk(cx,cy)&&Math.hypot(cx-P.x,cy-P.y)>.4){x=cx;y=cy;break}}
  if(x===null){give('coco',1);return}
  addProp({k:'coco',x,y,v:0,ang:R()*TAU,t0:now,x0:c.x,y0:c.y,z0:gz(p.x,p.y)+c.z})}}
/* where coconut i hangs on a standing palm: the top of its (seeded, curved) trunk, as palmM builds it, scaled like the model */
function cocoAt(p,i){const v=p.v%3,r=mkR(300+v*31),ln=(r()-.5)*14,lz=(r()-.5)*12,H=29+r()*5,k=TSC.palm*treeS(p),a=i*2.1+v,ra=treeA(p),ca=Math.cos(ra),sa=Math.sin(ra),lx=ln+Math.cos(a)*2,lz2=lz+Math.sin(a)*2;
 return{x:p.x+(ca*lx-sa*lz2)*k/TU,y:p.y+(sa*lx+ca*lz2)*k/TU,z:(H-1.9)*k/HU}}
const GRAB_T=.5;function grab(fn,face){P.grab=GRAB_T;P.grabFn=fn;P.grabDone=0;if(face)faceTo(face);P.cd=GRAB_T}
/* ---------- bow and arrows ----------
   An arrow flies the way you face (with a little help onto the nearest animal ahead), hits the first one it meets for
   ARROW_DMG, and sometimes survives to be picked up again: where it lands, or where the animal was */
const BOW_POWER={bow:1,bbow:1.5};
let arrows=[];const ARROW_SPD=13,ARROW_RNG=10,ARROW_DMG=6,ARROW_DMG_B=10,ARROW_DMG_I=14,ARROW_ALT=40,AZ0=11*cp;/* AZ0: an arrow's usual height, in the same units as a flyer's alt *//* bone arrows hit harder and break less often */
/* fire arrows (b 3): shot by holding them (a bow in hand uses the others, so none is wasted by accident). The hit is a
   flint arrow's, then the creature burns: BURN_DMG a second for BURN_T seconds, and a hunter runs from whoever lit it
   and loses interest for a while. Water puts it out. They burn up, so there's none to pick up again */
const BURN_T=5,BURN_DMG=2,/* BURN_T: whole seconds, a blow at the end of each */arrowDmg=a=>[ARROW_DMG,ARROW_DMG_B,ARROW_DMG_I,ARROW_DMG][a.b|0]*BOW_POWER[a.bb?'bbow':'bow'];
const wetAt=d=>!d.sp.fly&&!land(d.x,d.y);
/* by: the co-op friend's link when one of theirs did it (the host runs every creature) */
function ignite(d,by){if(!live(d)||d.tame||d.sp.aq||wetAt(d))return;/* burnN: blows still to come, burnK: seconds to the next. burn, the time left, is always worked out from those two, so
    the last blow can't be missed however the frames fall. Lit again, the blow already on its way still comes on time */
 if(!(d.burn>0&&d.burnN>0))d.burnK=1;d.burnN=BURN_T;d.burn=d.burnK+BURN_T-1;d.burnBy=by||null;
 if(d.sp.carn&&!d.sp.fly){d.scared=BURN_T;d.fx=P.x;d.fy=P.y;d.prov=d.guard=d.wind=0;d.bored=BURN_T+6;d.st='wander';if(d.goal)setG(d,null)}}
function setAlight(d){if(d.mir){if(live(d)&&!d.tame&&!d.sp.aq&&NET.hc){d.burn=BURN_T;NET.hc.send({t:'ig',event:netId(),i:d.nid})}}else ignite(d)}
function burnTick(d,dt){if(!live(d)||wetAt(d)){if(live(d))puff(d.x,d.y,'smoke',d.sp.hz*.5);d.burn=0;return}
 if(!(d.burnN>0)){d.burnN=Math.ceil(d.burn);d.burnK=d.burn-d.burnN+1}/* (taken over from a co-op host who left: only burn was sent) */
 d.burnK-=dt;while(d.burn>0&&d.burnN>0&&d.burnK<=1e-6){d.burnN--;d.burnK+=1;burnHit(d)}
 d.burn=d.burn>0&&d.burnN>0?d.burnK+d.burnN-1:0}
function burnHit(d){
 if(d.hp>BURN_DMG){d.hp-=BURN_DMG;d.hurt=.08;ftext(d.x,d.y,'-'+BURN_DMG,'#ffb04a',(d.sp.fly?d.alt+4:d.sp.hz)+6);return}
 /* its last: the kill is whoever lit it's */
 const w=d.burnBy,hit=()=>damageDino(d,BURN_DMG,P.x,P.y,true);d.burn=0;
 if(!w){hit();return}const was=NET.noFeat;NET.noFeat=1;try{withP(w.rp,hit)}finally{NET.noFeat=was}
 if(!w.gone)w.send({t:'kill',event:netId(),i:d.nid})}
function shoot(){const hf=held()==='farrow';if(hf&&!P.bow&&!P.bbow){toast('Fire arrows need a bow');P.cd=.4;return}
 const bn=hf?3:P.inv.iarrow>0?2:P.inv.barrow>0?1:0;if(!bn&&P.inv.farrow>0&&!(P.inv.arrow>0)){toast('Hold your fire arrows to shoot them');P.cd=.4;return}if(!bn&&!(P.inv.arrow>0)){toast('No arrows: craft some from sticks, stone and fiber');P.cd=.4;return}
 /* aim help: the creature nearest where you face (within about 35 degrees and the arrow's reach), aimed where it will
    be when the arrow gets there. A flyer counts if it will be low enough by then (one diving at you). Never your compys */
 let tg=null,bs=1e9,tx=0,ty=0,tz=AZ0;for(const d of dinos){if(!live(d)||d.tame)continue;const L=arrowLead(d);if(!L)continue;const dx=L[0]-P.x,dy=L[1]-P.y,q=Math.hypot(dx,dy);if(q>ARROW_RNG+.5)continue;
  const da=Math.abs(((Math.atan2(dy,dx)-P.ang)%TAU+TAU+PI)%TAU-PI),da0=Math.abs(((Math.atan2(d.y-P.y,d.x-P.x)-P.ang)%TAU+TAU+PI)%TAU-PI);if(Math.min(da,da0)>.6)continue;const sc=q+Math.min(da,da0)*6;if(sc<bs){bs=sc;tg=d;tx=L[0];ty=L[1];tz=L[2]}}
 /* (a pet, only as petHit has it: an arrow meant for anything else flies past them) */let pet=null;if(!tg){const t=iTarget();if(petHit(t)){pet=tg=t.d;tx=tg.x;ty=tg.y}}
 if(tg){P.ang=Math.atan2(ty-P.y,tx-P.x);faceTo({x:tx,y:ty})}if(bn===3)P.inv.farrow--;else if(bn===2)P.inv.iarrow--;else if(bn)P.inv.barrow--;else P.inv.arrow--;const bw=fam(held())==='bow'?held():P.bbow?'bbow':'bow';P.tool=bw;P.atk=.3;P.cd=.75;swingSnd('bow');
 const a=P.ang;/* an arrow loosed at a flyer climbs toward the height it will be at (z), so a pterosaur diving in can be shot */
 arrows.push({pet,x:P.x+Math.cos(a)*.35,y:P.y+Math.sin(a)*.35,vx:Math.cos(a)*ARROW_SPD,vy:Math.sin(a)*ARROW_SPD,ang:a,d:0,b:bn,bb:bw==='bbow'?1:0,z:AZ0,tz,td:tg?Math.max(1,Math.hypot(tx-P.x,ty-P.y)):1});wear(bw);updInv()}
/* where to shoot at d so the arrow meets it: its speed this frame, solved twice for the arrow's flight time; null for a
   flyer that will still be too high to hit when the arrow arrives */
function arrowLead(d){const vx=d.avx||0,vy=d.avy||0;let x=d.x,y=d.y,t=0;
 for(let i=0;i<3;i++){t=Math.hypot(x-P.x,y-P.y)/ARROW_SPD;x=d.x+vx*t;y=d.y+vy*t}
 const z=d.sp.fly?Math.max(0,(d.alt||0)+(d.aa||0)*t):AZ0;if(d.sp.fly&&z>ARROW_ALT&&d.alt>ARROW_ALT)return null;return[x,y,Math.max(AZ0,Math.min(ARROW_ALT,z))]}
function dropArrow(x,y,ang,b){if(land(x,y)&&canStand(x,y,.1))addProp({k:'arrow',x,y,ang,v:0,b:b|0})}
function arrowTick(dt){if(!arrows.length)return;for(const a of arrows){const st=Math.max(1,Math.ceil(dt*ARROW_SPD/.25));
 for(let k=0;k<st&&!a.done;k++){const e=dt/st;a.x+=a.vx*e;a.y+=a.vy*e;a.d+=ARROW_SPD*e;a.z=AZ0+((a.tz||AZ0)-AZ0)*Math.min(1,a.d/(a.td||1));
  for(const d of dinos){if(!live(d)||d.tame&&d!==a.pet||(d.sp.fly&&Math.abs((d.alt||0)-a.z)>12)||(d.sp.aq&&!atSurf(d)))continue;if(bodyGap(d,a.x,a.y)<.18){FTW='bow';damageDino(d,arrowDmg(a),P.x,P.y,1,null,a.bb?'bbow':'bow');FTW=null;if(a.b===3)setAlight(d);/* the bone bow: half as much again */nSndAt('arrow_hit',a.x,a.y,20,.8);a.done=1;if(a.b!==3&&R()<(a.b?.5:.35))dropArrow(d.x+(R()-.5)*.8,d.y+(R()-.5)*.8,a.ang,a.b);break}}
  if(!a.done&&NET.role){const rv=netArrowRival(a);if(rv){netPvp(rv,arrowDmg(a)+(a.b===3?6:0));nSndAt('arrow_hit',a.x,a.y,20,.8);a.done=1}}
  if(a.done)break;
  const L=pg[Math.floor(a.y)*N+Math.floor(a.x)];if(L)for(const p of L){const sr=solidR(p);if(sr&&Math.hypot(p.x-a.x,p.y-a.y)<sr){a.done=1;nSndAt('arrow_tree_hit',a.x,a.y,20,.7);if(a.b!==3&&R()<(a.b?.65:.5))dropArrow(a.x-a.vx*.04,a.y-a.vy*.04,a.ang,a.b);break}}
  if(!a.done&&a.d>=ARROW_RNG){a.done=1;if(a.b!==3&&R()<.7)dropArrow(a.x,a.y,a.ang)}}}
 for(const a of arrows)if(a.b===3){if(a.done){burst(a.x,a.y,'#ff9a3a',7,6,.7);puff(a.x,a.y,'smoke',4)}else if(R()<dt*40)parts.push({x:a.x,y:a.y,z:a.z||AZ0,vx:0,vy:0,vz:4,g:-3,l:.25+R()*.25,col:R()<.5?'#ffd24a':'#ff7a26',s:1,pt:1})}
 arrows=arrows.filter(a=>!a.done)}
/* ---------- waterskin: fill it at fresh water (six drinks), drink from it anywhere ---------- */
function freshNear(){if(P.swim)return null;for(let a=0;a<8;a++){const x=P.x+Math.cos(a*PI/4)*.85,y=P.y+Math.sin(a*PI/4)*.85;if(!land(x,y)&&!isSea(x,y)&&!lmq(x,y))return{x,y}}return null}
function useFlask(){const w=freshNear();
 if(w&&(P.flaskW||0)<FCAP()){grab(()=>{P.flaskW=FCAP();pSnd('fill');ftext(P.x,P.y,'Waterskin full','#bfe8ff');burst(w.x,w.y,'#d8f6ff',6,2,1.4);hudC.hb=null;updInv()},w);return}
 if((P.flaskW||0)>0){P.flaskW--;drinkWater();pSnd('player_drinking');P.cd=.6;hudC.hb=null;updInv();return}
 toast('The waterskin is empty: fill it at fresh water');P.cd=.4}
/* ---------- torches: carried, one burns TORCH_T seconds (the next in the stack lights when it's done) and lights the
   way and keeps hunters back; planted, it stands as a small fire for TORCH_FUEL seconds and can be taken up again ---------- */
const TORCH_T=150,TORCH_FUEL=240,TAR_LAST=3;/* a tar torch lasts this many times as long */
/* seconds a held torch of this kind burns, and where the one in your hand keeps its time */
const torchT=id=>TORCH_T*(id==='ttorch'?TAR_LAST:1),torchK=id=>id==='ttorch'?'ttorchT':'torchT';
/* the share of its time a torch has left goes with it, into the ground and back out: planted (torchLeft: the one in hand)
   and taken up (standLeft). Torches stack and only one of a stack can be part burnt, so a part-burnt one taken up is
   added to what you carry: its time goes on the one you've started, and past a whole torch that's one more. Returns
   how many more that makes (0 or 1); q is the player, or a co-op guest's record on the host */
const torchLeft=(q,id)=>Math.max(0,Math.min(1,(q[torchK(id)]??torchT(id))/torchT(id))),
 standLeft=p=>Math.max(0,Math.min(1,p.fuel/(TORCH_FUEL*(p.tar?TAR_LAST:1))));
/* in whole percents, as its bar shows it (rounded up, so only a new one is 100 and one still burning is never 0) */
const torchPct=id=>{const f=torchLeft(P,id);return f>=1?100:Math.min(99,Math.max(1,Math.ceil(f*100)))};
function takeTorch(q,id,left){const n=q.inv[id]||0,m=n+torchGain(q,id,left);q[torchK(id)]=Math.min(1,torchSum(q,id)+left-m+1)*torchT(id);return m-n}
/* what you carry, in whole torches' worth of time; and how many more a part-burnt one would make, without taking it */
const torchSum=(q,id)=>{const n=q.inv[id]||0;return n>0?n-1+torchLeft(q,id):0},
 torchGain=(q,id,left)=>Math.max(1,Math.ceil(torchSum(q,id)+left-1e-6))-(q.inv[id]||0),
 /* the slots' room a planted torch needs: none if its time fits into the one you've started, so a full pack still takes it */
 standNeeds=p=>p.fuel>0?torchGain(P,torchPickup(p),standLeft(p)):1;
const TORCH_ADDED='Its fire went into the torch you had';
function plantTorch(id='torch'){if(!(P.inv[id]>0))return;const x=P.x+Math.cos(P.ang)*.6,y=P.y+Math.sin(P.ang)*.6;
 if(!canStand(x,y,.15)||props.some(p=>solidR(p)&&Math.hypot(p.x-x,p.y-y)<solidR(p)+.2)){toast('No room to plant it here');P.cd=.3;return}
 const tar=id==='ttorch';addProp({k:'torch',x,y,v:0,ph:R()*7,fuel:TORCH_FUEL*(tar?TAR_LAST:1)*torchLeft(P,id),sh:0,rg:0,...(tar?{tar:1}:{})});P.inv[id]--;P[torchK(id)]=torchT(id);nSnd('plant_torch',.55);puff(x,y,'dust');P.cd=.4;NAV.t=0;updInv()}
const heldTorchNear=(x,y,r)=>P&&P.alive&&isTorch(P.tool)&&P.inv[P.tool]>0&&Math.hypot(P.x-x,P.y-y)<r?{x:P.x,y:P.y,fuel:1}:null;
/* the swoosh follows the swing itself: slash only arms it, and
   while the swing plays, swingTrail works out where the tool's head is in the swing pose (the same arm sums the player
   model uses: shoulder, elbow, hand, then out along the tool) and lays a short-lived streak behind it, only through the
   strike part of each swing (overhead chops come down, the club and axe sweep across on the tool arm's side, a punch or
   spear thrust streaks straight out; no trail for the bow) */
const TLEN={knife:3.5,club:7.5,mallet:6,sickle:3,axe:7.5,pick:7.5,hoe:8.5,shovel:9,spear:10,torch:6,ttorch:6.5};
const TWIN={one:[.16,.5],two:[.14,.5],axe:[.14,.5],pick:[.1,.42],fist:[.12,.36],spear:[.12,.36],knife:[.12,.38],bknife:[.12,.38],iknife:[.12,.38]};
let TRL=0,TRU=0,TRN=0;
function slash(){TRL=1;TRU=0}
function swingK(wk){return ATK[wk]?[ATK[wk],wk]:['club','knife','bclub','bknife','iclub','iknife','mallet','sickle','torch','ttorch'].includes(wk)?[ATK.one,'one']:['hoe','shovel'].includes(wk)?[ATK.two,'two']:[ATK.fist,'fist']}
/* the tool head's offset from the player's feet at swing time u (0..1): world dx, dy (tiles) and height (px) */
function swingTip(u,wk){const[K,kn]=swingK(wk);let i=0;while(i+1<ATT.length&&u>=ATT[i+1])i++;const j=Math.min(7,i+1),t=i<7?Math.max(0,Math.min(1,(u-ATT[i])/(ATT[j]-ATT[i]))):0,
  v=k=>K[k]?K[k][i]+(K[k][j]-K[k][i])*t:0,lean=v('lean'),y0=-v('cr'),tw=v('tw'),a=v('aR'),b=v('bR'),ab=K.abR?v('abR'):wk==='pick'?.05:.1,hip=10.5+y0,
  up=q=>{const c=Math.cos(lean),s=Math.sin(lean),dx=q[0],dy=q[1]-hip;return[dx*c+dy*s,hip-dx*s+dy*c,q[2]]},sw=3.7,ca=Math.cos(ab),sa=Math.sin(ab),
  sh=up([.2+Math.sin(tw)*sw,18.3+y0,sw*Math.cos(tw)]),el=[sh[0]+Math.sin(a+lean)*4.1*ca,sh[1]-Math.cos(a+lean)*4.1*ca,sh[2]+.25+4.1*sa],ha=a+b+lean,
  hd=[el[0]+Math.sin(ha)*3.8*ca,el[1]-Math.cos(ha)*3.8*ca,el[2]-.2*(b>1?1:0)+3.8*sa*.6],L=wk==='fist'?.8:TLEN[wk]||6,
  tp=[hd[0]+Math.sin(ha)*L,hd[1]-Math.cos(ha)*L,hd[2]],c=Math.cos(P.ang),s=Math.sin(P.ang);
 return{x:(c*tp[0]-s*tp[2])/TU,y:(s*tp[0]+c*tp[2])/TU,z:Math.max(1,tp[1]/HU),kn}}
/* each frame fills in the stretch of the swing since the last one (sampled along the real arc, so a slow frame still
   leaves the whole streak), the older points fading first */
function swingTrail(){if(!TRL)return;if(!(P.atk>0)){TRL=0;return}const wk=fam(P.tool||'fist');if(wk==='bow'){TRL=0;return}
 const u=1-P.atk/.3,W=TWIN[wk==='axe'?'axe':swingK(wk)[1]]||TWIN.one,u0=Math.max(TRU,W[0]),u1=Math.min(u,W[1]);
 if(u1>u0)for(let q=u0;q<=u1+1e-6;q+=.022){const tp=swingTip(Math.min(q,u1),wk),l=.11-(u-q)*.3;if(l<.015)continue;const n=++TRN;
  parts.push({x:P.x+tp.x,y:P.y+tp.y,z:tp.z,vx:0,vy:0,vz:0,g:0,l,col:n%3?'#fff6d8':'#ffffff',s:n%2?2:1,pt:1,top:1})}
 TRU=Math.max(TRU,u1+.022);if(u>W[1])TRL=0}
/* how many more of something fit: the rest of its part-full stack, plus 30 for every empty slot */
function room(id){if(!P.bag)hbSync();const free=P.slots.filter(x=>!x).length+P.bag.filter(x=>!x).length;
 if(solo(id))return hbHas(id)||free>0?1:0;return Math.max(0,occOf(id)*STACK-(P.inv[id]||0))+free*STACK}
/* how many sit in one slot. The pack keeps one total per thing (P.inv); on top of it each slot has its own count (SC),
   so the stack you see is the one that changes: what you pick up tops up the stacks that aren't full (hotbar first,
   then the bag) before starting a new one; what you eat or use comes off the stack in your hand first, then the
   other hotbar stacks, then the bag; a stack you move takes its count with it. A slot is let go when it's empty */
let SC={pos:[],n:[],P:null};
function scSync(){if(!P||!P.bag)return;const L=[...P.slots,...P.bag],H=P.slots.length,n=new Array(L.length).fill(0),by=new Map();if(SC.P!==P)SC={pos:[],n:[],P};
 for(let j=0;j<L.length;j++){const id=L[j];if(id&&!solo(id)){if(!by.has(id))by.set(id,[]);by.get(id).push(j)}}
 for(const[id,ps]of by){const moved=[];let pool=0;
  for(const j of ps)if(SC.pos[j]===id)n[j]=SC.n[j]||0;else moved.push(j);
  for(let j=0;j<SC.pos.length;j++)if(SC.pos[j]===id&&L[j]!==id)pool+=SC.n[j]||0;/* the counts of stacks that moved away */
  for(const j of moved){const a=Math.min(STACK,pool);n[j]=a;pool-=a}
  /* no stack over 30: a stack that was overfilled (more picked up before its new slot was given) gives the extra back,
     and it goes on into the other stacks below, the new empty one included */
  for(const j of ps)if(n[j]>STACK)n[j]=STACK;
  let d=(P.inv[id]||0)-ps.reduce((s,j)=>s+n[j],0);
  if(d>0){for(const j of ps){if(d<=0)break;const a=Math.min(STACK-n[j],d);if(a>0){n[j]+=a;d-=a}}if(d>0)n[ps[ps.length-1]]+=d}
  else if(d<0){const ord=[];if(P.sel<H&&L[P.sel]===id)ord.push(P.sel);for(const j of ps)if(j<H&&j!==P.sel)ord.push(j);for(let k=ps.length-1;k>=0;k--)if(ps[k]>=H)ord.push(ps[k]);
   for(const j of ord){if(d>=0)break;const a=Math.min(n[j],-d);n[j]-=a;d+=a}}}
 SC.pos=L;SC.n=n}
const scAt=j=>SC.n[j]||0;
function slotN(w,i){const L=[...P.slots,...P.bag],j=w==='hb'?i:P.slots.length+i,id=L[j];if(!id||solo(id))return 0;
 if(SC.P!==P||SC.pos[j]!==id||SC.pos.length!==L.length)scSync();return scAt(j)}
let pfT=-99;function packFull(){if(P&&!(P.did&&P.did.full)){(P.did||(P.did={})).full=1;discover()}if(now-pfT<1.2)return;pfT=now;if(state==='craft')toast('Bag full',1400);
 else{ftext(P.x,P.y,'Inventory full','#ff9a8a');toast('Your inventory is full: drop or use something to make room')}nSnd('inventory_full',.45)}
/* add to the pack what fits; returns how many went in */
function give(k,n){const a=Math.min(n,room(k));if(a>0&&k==='bone'&&!P.boneSeen)P.boneSeen=1;if(a>0){P.inv[k]=(P.inv[k]||0)+a;gainText(k,a)}if(a<n)packFull();updInv();return a}
/* what lies about that isn't part of the island: a compy's find, meat off a flyer, a saddle. Picked up by hand like the rest
   (Tavis: they floated, and jumped into the pack as you walked over) */
const DROPN={raw:'meat',bseed:'seeds',wseed:'seeds',tseed:'seeds',berry:'berries',coco:'coconut',stone:'stones',miron:'meteorite',egg:'egg'};
const dropLabel=o=>'Pick up '+(DROPN[o.k||'raw']||(NAMES[o.k]||'').toLowerCase());
/* the nearest thing dropped that you've room for, or if there's none, the nearest (your pack's full). k: only this kind */
function dropNear(k){let b=null,bd=.95,f=null,fd=.95;for(const o of drops){if(o.got||k&&o.k!==k)continue;const q=Math.hypot(o.x-P.x,o.y-P.y);if(q<bd){bd=q;b=o}if(q<fd&&room(o.k||'raw')>0){fd=q;f=o}}return f||b}
/* a loose thing on the ground: what it is in your pack, and whether it all fits (a driftwood log is two) */
const looseId=p=>p.k==='mtr'?'miron':p.k==='coco'?'coco':p.k==='arrow'?(p.b===2?'iarrow':p.b?'barrow':'arrow'):p.k==='stones'?'stone':p.k==='dlog'?'log':'wood',looseFits=p=>room(looseId(p))>=(p.k==='dlog'?2:1);
function pickDrop(o){const k=o.k||'raw';if(o.got)return;if(room(k)<1){packFull();return}if(netClaim('drop',o))return;o.got=1;give(k,1);pickSnd(k==='miron'||k==='stone'?'stone':undefined);if(k==='miron'&&!P.mtrT){P.mtrT=1;toast('Meteorite iron: heavier and harder than any stone')}}
function pickLoose(p){if(p.drop){pickDrop(p);return}if(p.taken)return;svTouch(p);if(p.k==='mtr'){if(room('miron')<1){packFull();return}p.taken=1;delProp(p);give('miron',1);pickSnd('stone');burst(p.x,p.y,'#4c505a',5,5);if(!P.mtrT){P.mtrT=1;toast('Meteorite iron: heavier and harder than any stone')}return}if(!looseFits(p)){if(p.k==='dlog'&&room('log')>0)toast('No room for both logs');else packFull();return}p.taken=1;if(p.er){/* (left by an eruption: 32) */delProp(p);give('stone',1);pickSnd('stone');burst(p.x,p.y,'#c4c8cc',4,4);return}if(p.k==='arrow'){delProp(p);give(p.b===2?'iarrow':p.b?'barrow':'arrow',1);pickSnd();return}if(p.k==='coco'){give('coco',1);pickSnd();return}trackLoose(p);netDirty(p);give(p.k==='stones'?'stone':p.k==='dlog'?'log':'wood',p.k==='dlog'?2:1);pickSnd(p.k==='stones'?'stone':'wood');burst(p.x,p.y,p.k==='stones'?'#c4c8cc':p.k==='dlog'?'#cdb48a':'#8a5a2b',4,4)}
let needT=-99;function needAxe(p){burst(p.x,p.y,p.k==='rock'?'#c4c8cc':'#8a5a2b',3,6);gatherSnd(p);p.sh=.15;
 if(now-needT>5){needT=now;}}
/* chop: an axe swing, which fells a palm even with coconuts on it (they drop into your pack when it comes down) */
function gather(p,chop,tool=P.tool){if(p.k==='bush'&&!hasProp(p))return;if(p.k==='torch'&&(!hasProp(p)||(room(torchPickup(p))>=standNeeds(p)&&netClaim('kit',p))))return;svTouch(p);if(p.k==='stick'||p.k==='stones'||p.k==='dlog'||p.k==='coco'||p.k==='mtr'){pickLoose(p);return}
 {const gk=p.k==='rock'?(p.rs==='rockI'?'miron':p.rs==='cryst'?'crystal':'stone'):p.k==='bush'?(p.be>0?'berry':'fiber'):p.k==='palm'&&p.co>0&&!chop?'coco':p.k==='tree'||p.k==='palm'?(p.ts==='anc'?'alog':'log'):p.k==='torch'?torchPickup(p):null;if(gk&&room(gk)<(p.k==='torch'?standNeeds(p):1)){p.sh=.15;packFull();return}}const m=p.k==='rock'?(P.pick||P.bpick||P.ipick?2:1):fam(tool)==='axe'?2:1;p.sh=.25;gatherSnd(p);
 if(WSET.needs&&(p.k==='rock'||p.k==='tree'||p.k==='palm'&&(chop||!p.co)))P.workT=.6;
 /* an ancient tree (31): a log every ANC_HITS blows, and the hard wood wears the axe twice as fast; never grows back */
 if(p.k==='tree'&&p.ts==='anc'){p.hp--;burst(p.x,p.y,'#70422a',6,8);leaves(p.x,p.y,2);if(p.hp%ANC_HITS===0)give('alog',1);
  if(!P.ancTip){P.ancTip=1;toast('This old tree is very hard. It wears out your axe fast!')}
  if(p.hp<=0){jrSee('p:anc');give('wood',3);p.rg=0;leaves(p.x,p.y,18);puff(p.x,p.y,'dust');fell(p)}}
 else if(p.k==='tree'){p.hp--;give('log',m);burst(p.x,p.y,'#8a5a2b',6,8);leaves(p.x,p.y,4);if(p.hp<=0){jrSee('p:'+(p.ts||'tree'));give('wood',2+(R()<.5?1:0));give('tseed',1+(R()<.5?1:0));/* felled trees stay stumps now: replant with tree seeds */p.rg=0;leaves(p.x,p.y,10);puff(p.x,p.y,'dust');fell(p)}}
 else if(p.k==='palm'){if(p.co>0&&!chop){p.co--;give('coco',1);jrSee('p:palm')}else{p.hp--;give('log',m);if(p.hp<=0){jrSee('p:palm');give('wood',1);p.rg=0;if(p.co>0){give('coco',p.co);p.co=0}fell(p)}}leaves(p.x,p.y,3)}
 else if(p.k==='rock'&&p.rs==='rockI')mineIron(p);
 else if(p.k==='rock'&&p.rs==='cryst')caveMine(p,m);
 else if(p.k==='rock'){const n=Math.min(p.amt,m);p.amt-=n;give('stone',n);jrSee('m:rock');burst(p.x,p.y,'#c4c8cc',7,6);if(p.amt<=0){p.rg=150;puff(p.x,p.y,'dust')}}
 else if(p.k==='torch'){const id=torchPickup(p),n=isTorch(id)?takeTorch(P,id,standLeft(p)):1;delProp(p);if(n)give(id,n);else{toast(TORCH_ADDED);updInv()}}
 else if(p.k==='bush'){
  const cut=tool==='sickle',berries=cut?p.be:Math.min(2,p.be),fiber=cut?(p.fib??3):berries?0:1;
  const cleared=p.be===berries&&(p.fib??3)===fiber;
  // Keep the same roll if the player has to make room and try again.
  if(cleared&&p.seedDrop==null)p.seedDrop=R()<.25?1:0;
  const loot={berry:berries,fiber:fiber*(cut?2:1),bseed:cleared?p.seedDrop:0};
  if(!kitFits(loot)){packFull();return}
  jrSee('p:bush');p.be-=berries;p.fib=(p.fib??3)-fiber;
  if(berries&&!p.be){const D=P.did||(P.did={});D.berries=(D.berries|0)+1}
  for(const [k,n] of Object.entries(loot))if(n)give(k,n);
  if((cut||fiber)&&R()<(cut ? .5 : .25)&&room('wood')>0)give('wood',1);
  burst(p.x,p.y,berries&&!cut?'#d8263a':'#8a9a3a',cut?10:4,cut?8:6);leaves(p.x,p.y,cut?6:2);
  if(cleared){puff(p.x,p.y,'dust');delProp(p)}else netDirty(p)}
 else if(WALL[p.k]&&tool==='mallet'){/* the stone mallet knocks your own walls back into shape */p.hp=Math.min(WHP[p.k],p.hp+20);burst(p.x,p.y,'#c4c8cc',6,6);ftext(p.x,p.y,'Repaired','#9dff8a')}
 else if(WALL[p.k]){const st=p.k==='stonew';p.hp-=st?(fam(tool)==='pick'?16:3):fam(tool)==='axe'?16:8;burst(p.x,p.y,st?'#a8a8a0':'#a7743f',7,8);if(p.hp<=0&&!p.gone){p.gone=1;p.refund=GATE[p.k]?3:2;NAV.t=0}}
 else if(p.k==='raft'){packRaft()}
 else return false;return true}
/* a felled tree topples away from you (faster as it goes), thumps down with a small bounce, lies a moment, then fades,
   leaving the stump. It is only drawn: nothing collides with it, and the timing runs off the clock */
const FALL_T=1.1,LIE_T=2.6,FADE_T=1.2;
function fell(p){treeFallSnd(p);p.fT=now;p.fL=0;p.fD=Math.atan2(p.y-P.y,p.x-P.x)+(R()-.5)*.5;p.lx=p.ly=p.lp=0;p.bend=0}
function treeLand(p){p.fL=1;const c=Math.cos(p.fD),n=Math.sin(p.fD),L=p.k==='palm'?1.5:p.ts==='anc'?4.2:1.8;
 for(let i=1;i<=4;i++)puff(p.x+c*L*i/4,p.y+n*L*i/4,'dust');leaves(p.x+c*L,p.y+n*L,p.k==='palm'?5:8);
 const d=Math.hypot(p.x-P.x,p.y-P.y);if(d<(p.ts==='anc'?12:6))shake=Math.max(shake,p.ts==='anc'?.5:.25)}
function felledM(p,md,fa,W,ang=0){if(!p.fT||!md)return;const age=now-p.fT;if(age>FALL_T+LIE_T+FADE_T)return;
 const TH=PI/2-.05,u=Math.min(1,age/FALL_T),b=age-FALL_T;let th=TH*u*u;if(b>0)th=TH-.09*Math.abs(Math.sin(b*11))*Math.exp(-b*7);
 const a=age>FALL_T+LIE_T?1-(age-FALL_T-LIE_T)/FADE_T:1,lv=FADE_LV(a);
 LEAN=[Math.cos(p.fD)*th,Math.sin(p.fD)*th,(md.h||40)*SCL,0];pushM(md,fa,-1,0,W,ang,lv?lv|512:0);LEAN=null}
/* ---------- farming ----------
   The hoe tills the tile in front of you into farmland, anywhere you can stand. Berry or wheat seeds are planted on
   it (Use). Wheat grows in 2 in-game days, then is harvested for grain and seeds and the soil stays tilled; a berry
   seedling grows into a berry bush in 2 days. Farmland left unplanted for 2 days turns back to plain ground.
   The shovel plants tree seeds in open ground (coconuts in sand) as saplings that grow into a full tree of that
   land's kind in 3 days, and digs out stumps. The sickle cuts tall grass for wheat seeds; it grows back in 2 days */
const BONE_MEAL_RATE=2,SEAT_REGEN=2;
const FARM_T=2*CYCLE,SAP_T=3*CYCLE,FARMS=[],SAPS=[];
const tileAhead=()=>{const x=Math.floor(P.x+Math.cos(P.ang)*.9)+.5,y=Math.floor(P.y+Math.sin(P.ang)*.9)+.5;return[x,y]};
const farmAt=(x,y)=>pg[Math.floor(y)*N+Math.floor(x)]?.find(p=>p.k==='farm');
const hoeReady=()=>held()==='hoe'&&P.hoe&&!P.riding&&!P.swim&&!P.climb&&!P.fall&&!P.perch;
const spotFree=(x,y,r)=>!near(x,y).p.some(q=>!q.taken&&q.k!=='farm'&&Math.hypot(q.x-x,q.y-y)<r+(solidR(q)||.15));
/* The preview, action prompt and swing all use the same tile and eligibility checks. */
function tillTarget(){
 const [x,y]=tileAhead(),farm=farmAt(x,y);
 if(farm){
  const seed=farm.crop==='wheat'?'wseed':farm.crop==='berry'?'bseed':null,ok=!seed||room(seed)>0;
  return {k:'till',x,y,farm,seed,ok,label:!ok?'Bag full':seed?'Recover seed':'Undo till',
   hint:ok&&seed?(seed==='wseed'?'wheat':'berry'):''}}
 const ok=land(x,y)&&canStand(x,y,.35)&&spotFree(x,y,.4)&&!RAFTS.some(q=>Math.hypot(q.x-x,q.y-y)<1.2);
 return {k:'till',x,y,ok,label:ok?'Till soil':'Blocked'}}
function tillAhead(target){
 if(!hoeReady()||P.grab>0||P.skn>0)return;
 const {x,y,farm,seed,ok}=target||tillTarget();
 /* One press, one change. Holding Use must never reverse the previous swing. */
 P.holdLock=1;P.cd=TW.hoe[2];
 if(!ok){if(seed)packFull();else toast("You can't till here");return}
 P.atk=.3;swingSnd('axe');
 if(farm){
  delProp(farm);if(seed)give(seed,1);logEv('restored ground')}
 else{
  addProp({k:'farm',x,y,v:0,sh:0,rg:0,t:0,crop:null,g:0});wear('hoe');logEv('tilled farmland')}
 burst(x,y,'#6a4a2a',10,6);puff(x,y,'dust');gatherSnd({k:'rock'})}
function shovelAhead(){const ax=P.x+Math.cos(P.ang)*.8,ay=P.y+Math.sin(P.ang)*.8;P.cd=TW.shovel[2];P.atk=.3;swingSnd('axe');
 /* a mound of buried meteorite iron in reach: dig into it (29-apex-island) */
 {const mn=near(P.x,P.y).p.find(q=>q.k==='imnd'&&Math.hypot(q.x-ax,q.y-ay)<1);if(mn){digMound(mn);return}}
 /* a stump in reach: dig it out (a little wood back), which frees the spot */
 const st=near(P.x,P.y).p.find(q=>(q.k==='tree'||q.k==='palm')&&q.hp<=0&&!q.fT2&&Math.hypot(q.x-ax,q.y-ay)<.75);
 if(st){faceTo(st);delProp(st);give('log',1);burst(st.x,st.y,'#6a4a2a',10,6);puff(st.x,st.y,'dust');gatherSnd({k:'rock'});wear('shovel');return}
 /* otherwise it digs a hole and nothing more: plant in it by tapping it. Digging an empty hole fills it in */
 const ho=near(P.x,P.y).p.find(q=>q.k==='hole'&&Math.hypot(q.x-ax,q.y-ay)<.6);
 if(ho){delProp(ho);burst(ho.x,ho.y,'#6a4a2a',8,5);gatherSnd({k:'bush'});return}
 const x=ax,y=ay;
 if(!land(x,y)||!canStand(x,y,.35)||!spotFree(x,y,.55)||farmAt(Math.floor(x)+.5,Math.floor(y)+.5)){toast("You can't dig here");return}
 addProp({k:'hole',x,y,v:R()*12|0,sh:0,rg:0,age:0,sand:tile(Math.floor(x),Math.floor(y))===1?1:0});burst(x,y,'#6a4a2a',10,5);puff(x,y,'dust');gatherSnd({k:'rock'});wear('shovel')}
/* a hole: a coconut goes in a hole in the sand (a palm grows), a tree seed in one anywhere else */
function plantHole(h){faceTo(h);const seed=h.sand?'coco':'tseed';
 if(!(P.inv[seed]>0)){toast(h.sand?'You need a coconut to plant a palm here':'You need a tree seed to plant here');return}
 P.inv[seed]--;hbSync();updInv();const{x,y}=h;delProp(h);addProp({k:'sap',x,y,v:R()*12|0,sh:0,rg:0,kind:h.sand?'palm':'tree',g:0});burst(x,y,'#6a4a2a',8,5);gatherSnd({k:'bush'});toast(h.sand?'Coconut planted':'Tree seed planted')}
const HOLE_T=CYCLE;function holeTick(dt){for(const p of HOLES.slice())if(p.k==='hole'&&(p.age=(p.age||0)+dt)>HOLE_T&&Math.hypot(p.x-P.x,p.y-P.y)>2)delProp(p)}
/* the sickle through tall grass: every clump in front is cut; a fiber, and now and then wheat seeds */
function sickleGrass(){const ax=P.x+Math.cos(P.ang)*.7,ay=P.y+Math.sin(P.ang)*.7,ti=Math.floor(ax),tj=Math.floor(ay);let n=0;
 for(let j=tj-1;j<=tj+1;j++)for(let dq=dgLo(j*N+ti-1),dqe=dgLo(j*N+ti+2);dq<dqe;dq++){const d=DS[dq];if((d.k!=='tall'&&!GRASS[d.k])||grassCut(d))continue;if(Math.hypot(d.x-ax,d.y-ay)<.8){d.cutT=now;d.cutR=d.k==='tall'?2*CYCLE:GRASS_T;n++;if(d.k==='tall'){burst(d.x,d.y,'#b8b060',3,4);jrSee('p:tall')}}}
 if(!n)return false;P.cd=TW.sickle[2];P.atk=.3;swingSnd('knife');gatherSnd({k:'bush'});give('fiber',1);if(R()<.35)give('wseed',1);return true}
/* the kind of tree that grows from a seed: whatever grows wild in that land */
const TREEB={2:'tree',3:'tree',15:'tree',4:'cyp',5:'pine',7:'pine',6:'dead',8:'dead',9:'spine',10:'spine',11:'spine'};
function farmTick(dt){for(const f of FARMS.slice()){if(!f.crop){f.t+=dt;if(f.t>=FARM_T){delProp(f);continue}}
  else if(f.g<1){f.g=Math.min(1,f.g+dt/FARM_T*(f.bm?BONE_MEAL_RATE:1));if(f.crop==='berry'&&f.g>=1&&!netMirr()){delProp(f);const b=mk('bush',f.x,f.y);b.be=4+(R()*3|0);addProp(b);puff(f.x,f.y,'dust')}}}
 for(const s of SAPS.slice()){s.g+=dt/SAP_T;if(s.g>=1){delProp(s);const k=s.kind==='palm'?'palm':TREEB[tile(Math.floor(s.x),Math.floor(s.y))]||'tree';const t=mk(k,s.x,s.y);if(t.k==='palm')t.co=1;addProp(t);leaves(s.x,s.y,6)}}}
function regrow(p){svTouch(p);p.fT=0;if(p.k==='tree')p.hp=5;if(p.k==='palm'){p.hp=3;p.co=1}if(p.k==='rock')p.amt=5}
const WAKE_T=5.5,JUMP_H=11,JUMP_T=.5,JUMP_V=4*JUMP_H/JUMP_T,JUMP_G=8*JUMP_H/(JUMP_T*JUMP_T);
/* the death screen's first button */
function deathAct(){if(state!=='dead')return;if(DEATH==='things'){goBack();return}const i=SAVES.lastOf(WSEED);if(i!=null)SAVES.load(i);else start()}
/* "go back for your things": everything you carried (except the map) is left in a bundle where you fell, or on the
   nearest dry ground, and you wake at the lean-to you last used, or on the beach. Bundles stay until you pick them up */
const B_TOOLS=['club','knife','bclub','bknife','axe','pick','spear','bow','bspear','baxe','bpick','bbow','mallet','hoe','shovel','sickle','iclub','iknife','ispear','iaxe','ipick'];
/* dropping a stack: hold its slot (bag or hotbar). It goes down by your feet in a bundle anyone can pick up; a tool
   keeps its wear. Bare hands, the map and the raft stay */
function dropSlot(w,i){const L=w==='hb'?P.slots:P.bag,id=L&&L[i];if(!id||id==='hand'||id==='map'||id==='raft'||id==='gcanoe'||(w==='hb'&&i===0))return false;
 const b={k:'bundle',x:P.x,y:P.y,ang:R()*TAU,v:0,sh:0,rg:0};
 if(B_TOOLS.includes(id)){if(!P[id])return false;b['t_'+id]=P[id]|0||1;if(P.dur&&P.dur[id]!=null){b['u_'+id]=P.dur[id];delete P.dur[id]}P[id]=0}
 else if(id==='flask'){if(!P.flask)return false;b.t_flask=P.flask|0||1;b.fw=P.flaskW||0;P.flask=0;P.flaskW=0}
 else{const n=slotN(w,i);if(n<=0)return false;b['b_'+id]=n;movePacked(id,P,b,n);P.inv[id]=Math.max(0,(P.inv[id]||0)-n)}
 L[i]=null;
 /* join a bundle already lying within reach rather than scattering a new one per drop (a tool or flask the bundle
    already holds gets its own, so no wear or water is lost) */
 {let hb=null,hd=1.5;for(const p of near(P.x,P.y).p)if(p.k==='bundle'&&!NDEL.has(p)){const q=Math.hypot(p.x-P.x,p.y-P.y);if(q<hd){hd=q;hb=p}}
  if(hb&&!Object.keys(b).some(k=>k[0]==='t'&&k[1]==='_'&&hb[k])){for(const k in b)if(/^[btu]_|^fw$/.test(k))hb[k]=k[0]==='b'&&k[1]==='_'?(hb[k]||0)+b[k]:b[k];
   movePacked(id,b,hb,b['b_'+id]);
   hbSync();updInv();nSnd('move_items_inventory',.5);ftext(P.x,P.y,'Dropped '+(NAMES[id]||id).toLowerCase(),'#e8dcc0');return true}}
 let sp=null;for(let r=.5;r<=3&&!sp;r+=.4)for(let a=0;a<12&&!sp;a++){const x=P.x+Math.cos(P.ang+a/12*TAU)*r,y=P.y+Math.sin(P.ang+a/12*TAU)*r;if(canStand(x,y,.2))sp=[x,y]}
 if(sp){b.x=sp[0];b.y=sp[1]}addProp(b);hbSync();updInv();nSnd('move_items_inventory',.5);ftext(P.x,P.y,'Dropped '+(NAMES[id]||id).toLowerCase(),'#e8dcc0');return true}
function bundleUp(){const b={k:'bundle',x:P.x,y:P.y,ang:R()*TAU,v:0,sh:0,rg:0};let n=0;
 for(const k in P.inv)if(P.inv[k]>0){b['b_'+k]=P.inv[k];P.inv[k]=0;n++}
 for(const id of Object.keys(packedKey))movePacked(id,P,b,b['b_'+id]);
 for(const t of B_TOOLS)if(P[t]){b['t_'+t]=P[t]|0||1;if(P.dur&&P.dur[t]!=null)b['u_'+t]=P.dur[t];P[t]=0;n++}
 if(P.flask){b.t_flask=P.flask|0||1;b.fw=P.flaskW||0;P.flask=0;P.flaskW=0;n++}
 if(P.raft){b.t_raft=P.raft|0||1;P.raft=0;n++}
 if(P.gcanoe){b.t_gcanoe=P.gcanoe|0;P.gcanoe=0;n++}
 P.dur={};P.slots=['hand',null,null,null,null,null,null,null];P.bag=Array(16).fill(null);P.sel=0;P.tool='fist';
 if(!n)return null;
 let sp=null;for(let r=0;r<=12&&!sp;r+=.5)for(let a=0;a<16&&!sp;a++){const x=P.x+Math.cos(a/16*TAU)*r,y=P.y+Math.sin(a/16*TAU)*r;if(canStand(x,y,.2))sp=[x,y]}
 if(sp){b.x=sp[0];b.y=sp[1]}return addProp(b)}
function goBack(){
 /* a raft you were on stays out on the water where you were */
 if(P.riding){addProp(Object.assign({k:'raft',x:P.rx??P.x,y:P.ry??P.y,ang:P.ra??P.ang,sh:0,rg:0,ph:0},P.rideGC||{}));P.riding=0;P.rideGC=null;P.rx=P.ry=null;P.row=0}
 bundleUp();
 const home=props.find(q=>q.k==='lean'&&q.x===P.homeX&&q.y===P.homeY);
 if(home){const a=(home.d||0)*PI/4;P.x=home.x+Math.cos(a)*.62;P.y=home.y+Math.sin(a)*.62;P.ang=a}else{P.x=START[0];P.y=START[1];P.ang=STARTA}
 Object.assign(P,{...survivalDefaults(),chill:0,hp:100,sta:100,ex:false,alive:true,dying:0,hurt:0,atk:0,grab:0,skn:0,shk:0,cd:0,kbt:0,stun:0,slp:0,swim:false,wake:WAKE_T,iT:null});
 for(const d of dinos)if(d.tgt===P)setG(d,null);
 hbSync();state='play';MSTACK=[];show(null);[cam.x,cam.y]=scrF(P);cam.y-=12;camInit=false;fadeTo(1,0);fadeTo(0,3.2);
 autoSave();updInv()}
/* picking a bundle up: everything that fits goes back in your pack; a tool you've since made again keeps whichever is
   less worn. Anything that doesn't fit stays in the bundle */
function takeBundle(p){if(!hasProp(p))return;let left=0;
 for(const k of Object.keys(p)){
  if(k.startsWith('b_')){const id=k.slice(2),n=p[k],a=Math.min(n,room(id));if(a>0){movePacked(id,p,P,a);P.inv[id]=(P.inv[id]||0)+a;hbSync()}if(a<n){p[k]=n-a;left++}else delete p[k]}
  else if(k.startsWith('t_')){const id=k.slice(2);
   if(id==='flask'){const cn=p[k]|0||1;if(P.flask){P.flask+=cn;P.flaskW=Math.min(FCAP(),(P.flaskW||0)+(p.fw||0))}else if(room('flask')){P.flask=cn;P.flaskW=p.fw||0}else{left++;continue}delete p.fw}
   else if(id==='gcanoe'){const cn=p[k]|0||1;if(!P.gcanoe&&!room('gcanoe')){left++;continue}P.gcanoe=(P.gcanoe|0)+cn}
   else if(id==='raft'){const cn=p[k]|0||1;if(!P.raft&&!room('raft')){left++;continue}P.raft=(P.raft|0)+cn;P.raftMade=1}
   else{const u=p['u_'+id]??DUR[id],cn=p[k]|0||1;if(P[id]){P[id]+=cn;if(u>durOf(id)){P.dur=P.dur||{};P.dur[id]=u}}else if(room(id)){P[id]=cn;P.dur=P.dur||{};P.dur[id]=u}else{left++;continue}delete p['u_'+id]}
   delete p[k];hbSync()}}
 nSnd('bundle_collect',.55);burst(p.x,p.y,'#a8875a',6,4);updInv();
 if(left)packFull();else delProp(p)}
/* ---------- the lean-to: use it by day to save (and you'll wake there); at night, to sleep until dawn ---------- */
const isNight=()=>time>=SUNDN&&time<.94;
function nearLean(){let b=null,bd=1.4;for(const p of near(P.x,P.y).p)if(p.k==='lean'){const d=Math.hypot(p.x-P.x,p.y-P.y);if(d<bd){bd=d;b=p}}return b}
function fadeTo(o,sec){const f=$('wakefade');f.style.transition=sec?`opacity ${sec}s ease-in`:'none';f.style.opacity=o;if(!sec)void f.offsetWidth}
/* can a hunter get to you? Walk the ground out from where you stand, stopped by walls, gates, water and cliffs. Any
   hunter standing on ground that walk reaches can get to you; inside a closed fence that's only one inside it.
   Fliers come over fences, so one coming for you always counts; swimmers can't leave the water */
function hunterNear(){const RAD=14,W=2*RAD+1,ti=Math.floor(P.x),tj=Math.floor(P.y),E=new Set();
 for(let j=tj-RAD-1;j<=tj+RAD+1;j++)for(let i=ti-RAD-1;i<=ti+RAD+1;i++){if(i<0||j<0||i>=N||j>=N)continue;const L=pg[j*N+i];if(L)for(const p of L)if(WALL[p.k]&&!p.gone&&p.hp>0)
  E.add(p.ax===p.bx?'x'+p.ax+','+Math.min(p.ay,p.by):'y'+Math.min(p.ax,p.bx)+','+p.ay)}
 const seen=new Uint8Array(W*W),ix=(i,j)=>(j-tj+RAD)*W+(i-ti+RAD),Q=[[ti,tj]];seen[ix(ti,tj)]=1;
 while(Q.length){const[i,j]=Q.pop();for(const[di,dj]of[[1,0],[-1,0],[0,1],[0,-1]]){const a=i+di,b=j+dj;if(Math.abs(a-ti)>RAD||Math.abs(b-tj)>RAD)continue;
  if(E.has(di?'x'+(di>0?a:i)+','+j:'y'+i+','+(dj>0?b:j)))continue;const k=ix(a,b);if(seen[k]||!walk(a+.5,b+.5))continue;seen[k]=1;Q.push([a,b])}}
 for(const d of dinos){if(!live(d)||!(d.sp.aggro>0)||d.sp.baby||d.sp.aq)continue;
  /* a flier only counts while it's coming for you: diving at you, or still angry with you (you hit it) and close.
     One soaring past or roosting nearby doesn't stop you sleeping */
    if(d.sp.fly){if(Math.hypot(d.x-P.x,d.y-P.y)<10&&((d.st==='dive'&&!live(d.prey))||(d.prov>0&&d.st!=='roost')))return d;continue}
  const i=Math.floor(d.x),j=Math.floor(d.y);if(Math.abs(i-ti)<=RAD&&Math.abs(j-tj)<=RAD&&seen[ix(i,j)])return d}
 return null}
function useLean(p){P.homeX=p.x;P.homeY=p.y;P.cd=.5;
 if(!isNight()){const ok=SAVES.save(svSlot());toast(ok?'Saved':svMsg);svMsg='';if(ok)nSnd('save',.5);return}
 if(hunterNear()){toast('Hunters are too close to sleep');nSnd('no_sleep_yet',.45);return}
 P.slp=SLEEP_LIE+LAYD_T;P.cd=.6;P.mv=false;P.iT=P.sit=null;P.hurt=0;SLEEP_FREE=0;lieIn(p)}
/* you lie in the doorway, head in under the roof, so you stand up clear of it */
function lieIn(p){const a=(p.d||0)*PI/4;P.x=p.x+Math.cos(a)*.62;P.y=p.y+Math.sin(a)*.62;P.ang=a}
/* P.slp while you sleep: lying down, then SLEEP_LIE for as long as you lie there with the world still showing, then
   under it while the screen fades, and SLEEP_BLACK once it's fully black. Alone the fade starts as soon as you're
   down; with friends it starts for everyone together, when the last of you is (27-net) */
const SLEEP_LIE=2,LAYD_T=.7,ASLEEP_IV=1;let SLEEP_FREE=0;/* (ASLEEP_IV: P.iv is kept up while you're asleep, so no blow lands) */
function sleepFade(){P.slp=1.3;P.iv=ASLEEP_IV;P.iT=null;mtrSleep();$('toast').classList.remove('on');fadeTo(1,1.2)}
const lying=dt=>{if(P.slp>SLEEP_LIE)P.slp=Math.max(SLEEP_LIE,P.slp-dt);return P.slp===SLEEP_LIE};
/* lying awake, waiting for the others: moving gets you up (once you've let go of the way you came in), and so do a blow
   and the dawn. Once the fade starts you're asleep: nothing can hurt you and nothing wakes you before morning */
function lieAwake(dt){P.iv-=dt;P.stillT=(P.stillT||0)+dt;
 const stir=keys.KeyA||keys.KeyD||keys.KeyW||keys.KeyS||keys.ArrowLeft||keys.ArrowRight||keys.ArrowUp||keys.ArrowDown||
  joy.on&&Math.hypot(joy.x,joy.y)>.15||Math.hypot(GP.lx||0,GP.ly||0)>.15;
 actQ=useQ=jumpQ=false;
 const struck=P.hurt>0||P.atk>0||P.eat>0||P.grab>0;
 if(!stir)SLEEP_FREE=1;
 if(struck||!isNight()||stir&&SLEEP_FREE){P.slp=0;P.iT=null;P.cd=.4;P.holdLock=1;if(!struck)P.wake=1.6}}
/* asleep under it: the night passes, the fires burn down, and you wake at dawn fully rested, and the game is saved */
// Reserve a distinct, network-safe sleep state for a fully opaque frame.
const SLEEP_BLACK=.05;
function sleepReady(dt){
 P.iv=ASLEEP_IV;
 if(P.slp===SLEEP_BLACK)return true;
 P.slp=Math.max(.1,P.slp-dt);
 if(P.slp===.1&&(document.hidden||Number(getComputedStyle($('wakefade')).opacity)===1)){
  fadeTo(1,0);P.slp=SLEEP_BLACK}
 return false}
function wakeUp(skipped){(P.did||(P.did={})).slept=1;mtrSleep();const p=props.find(q=>q.k==='lean'&&q.x===P.homeX&&q.y===P.homeY);
 if(p){if(!p.tent)DID().leanSleep=1;lieIn(p)}
 const c0=clk;clk=Math.max(clk,phaseClk(.962));time=clkPhase(clk);const gone=skipped??Math.max(0,clk-c0);survivalSleep(gone);rackTick(gone);dryTick(gone);nboxTick(gone);if(!netMirr())for(const f of fires)if(f.fuel>0){burnFire(f,gone,1);netDirty(f)}
 P.sta=100;P.ex=false;P.hurt=0;P.wake=WAKE_T;camInit=false;
 autoSave();fadeTo(0,3.2)}
/* the deck: about 1.5 tiles along the logs and 1.3 across; you keep a step in from the edge */
const DECK_L=.56,DECK_W=.44;
/* the raft glides on after you stop rowing, slowing to a stop; anything in the way stops it. You move with it */
function raftDrift(dt){const k=Math.exp(-1.1*dt);P.rvx*=k;P.rvy*=k;P.dvx=P.dvy=0;if(Math.hypot(P.rvx,P.rvy)<.02)P.rvx=P.rvy=0;
 /* in the river the current carries the raft along with whatever way it was already gliding */
 const f=flowAt(P.rx,P.ry);if(!f&&!P.rvx&&!P.rvy)return;
 const dx=(P.rvx+(f?f[0]:0))*dt,dy=(P.rvy+(f?f[1]:0))*dt,nx=P.rx+dx,ny=P.ry+dy;if(nx<2||ny<2||nx>N-2||ny>N-2||land(nx,ny)){P.rvx=P.rvy=0;return}
 P.rx=nx;P.ry=ny;P.x+=dx;P.y+=dy;P.dvx=dx;P.dvy=dy}
/* walking on the deck: kept inside the raft's outline, turned with the raft */
function deckWalk(dx,dy){const c=Math.cos(P.ra),s=Math.sin(P.ra),ex=P.x+dx-P.rx,ey=P.y+dy-P.ry,DL=P.rideGC?.85:DECK_L,DW=P.rideGC?.55:DECK_W;/* the canoe's deck between its hulls */
 const lx=Math.max(-DL,Math.min(DL,ex*c+ey*s)),ly=Math.max(-DW,Math.min(DW,-ex*s+ey*c));P.x=P.rx+lx*c-ly*s;P.y=P.ry+lx*s+ly*c}
/* Run on the raft: sit down in the middle and row, or stop rowing and stand. Sitting down, you turn to face the way
   the boat points; the boat itself never turns (it used to flip round to the end you faced) */
function rowToggle(){if(!P||!P.riding||!P.alive)return;if(P.rx==null){P.rx=P.x;P.ry=P.y;P.ra=P.ang;P.rvx=P.rvy=0}
 if(P.row){P.row=0;uiSnd('click');return}
 P.row=1;P.x=P.rx;P.y=P.ry;P.ang=P.ra;/* you turn to face the way the boat points; the boat never flips round (dg293) */uiSnd('click')}
function updPlayer(dt){if(state==='ending'){endPlayer(dt);return}/* the ending sails the canoe (31) */if(staInf()&&P.alive){P.sta=restCap();P.ex=false;P.staP=0}/* Options, Game, Infinite stamina: running, swimming, climbing, swings and jumps never tire you */if(P.slp>0){P.mv=false;P.it+=dt;if(P.slp>=SLEEP_LIE){P.iv=ASLEEP_IV;if(lying(dt))sleepFade();return}if(sleepReady(dt)){P.slp=0;if(clk<phaseClk(.962))replenishLoose();wakeUp()}return}
 if(P.wake>0){const w0=P.wake;P.wake=Math.max(0,P.wake-dt);P.mv=false;P.it+=dt;return}
 /* thrown back by a headbutt, then dazed for a moment */
 if((P.raftLock||P.holdLock)&&!(keys.KeyF||keys.Space||actHeld||mouseL||GP.inter||GP.act))P.raftLock=P.holdLock=0;
 hopTick(dt);if(caveStep(dt))return;
 if(P.kbt>0){const u=Math.min(dt,P.kbt)/.22;move(P,P.kbx*u,P.kby*u);P.kbt-=dt}if(P.stun>0)P.stun-=dt;
 /* a thermal vent burns you if you touch it, and throws you back off it (not in the air over it) */
 if(P.burnT>0)P.burnT-=dt;else if(P.alive&&!P.riding&&!P.fly)for(const q of THERM){if(q.gy&&!(q.er>0))continue;const ax=P.x-q.x,ay=P.y-q.y,d=Math.hypot(ax,ay);
  if(d<(q.gy?1.3:.5*q.sz)+P.r+.1){hurtP(q.gy?10:8,q.gy?'scald':'burn');if(!P.alive)break;P.burnT=.7;P.hurt=.3;flash=Math.max(flash,.7);pHurtSnd();rumble(.5,.4,160);
   burst(P.x,P.y,q.gy?'#e8fbff':'#ff8a2a',8,12,1,1);ftext(P.x,P.y,q.gy?'Scalded!':'Burned!',q.gy?'#ffd8c8':'#ff9a5a');const k=d||1;P.kbx=ax/k*(q.gy?1.6:.9);P.kby=ay/k*.9;P.kbt=.22;break}}
 let ix=0,iy=0;
 if(keys.KeyA||keys.ArrowLeft)ix--;if(keys.KeyD||keys.ArrowRight)ix++;if(keys.KeyW||keys.ArrowUp)iy--;if(keys.KeyS||keys.ArrowDown)iy++;
 if(joy.on){ix=joy.x;iy=joy.y}
 if(GP.lx||GP.ly){ix=GP.lx;iy=GP.ly}
 /* an action roots the player for its swing, so you can't glide around mid-chop */
 const mag=Math.min(1,Math.hypot(ix,iy)),moving=mag>.15;
 if(P.fly){flyPlayer(dt,ix,iy,moving);return}/* (on your quetzalcoatlus, in the air: 38) */
 if(moving&&P.mnt&&FLYCAM)[ix,iy]=fixedStick(dt,ix,iy);/* (the view fixed behind you: 38) */
 if(jumpQ&&onWings()){jumpQ=false;qzFly()}if(P.tune>0)P.tune-=dt;
 /* sitting on a log: pinned to the seat until you move, act or the log goes */
 if(P.sit){if(moving||P.atk>0||!hasProp(P.sit))P.sit=null;else{P.x=P.sit.sx;P.y=P.sit.sy;P.ang=P.sit.sa}}
 const rooted=P.tune>0||P.atk>0||P.grab>0||P.eat>0||P.shk>0||P.skn>0||P.stun>0||P.hop>0||P.cvT>0,wantRun=(keys.ShiftLeft||keys.ShiftRight||runOn||GP.run)&&moving&&!rooted&&!P.riding;
 if(P.ex&&P.sta>30)P.ex=false;const running=wantRun&&!P.ex&&P.sta>0;
 /* swimming tires you out and never rests you: hard strokes (run) burn it twice as fast; with nothing left you go under */
 /* depth in tiles out from the waterline: the shallows are waded through on foot, sinking steadily deeper,
    and only out where the caustics fade (~1.5 deep) does the player lose their footing and swim (and back at 1.3 to stand again) */
 const wet=!P.riding&&!land(P.x,P.y),dep=wet?Math.max(0,-SDw(P.x,P.y))*(fordAt(P.x,P.y)?0:1)+(wet&&fordAt(P.x,P.y)?.6:0):0,swim=wet&&dep>(P.swim?1.3:1.5);P.swim=swim;P.dep=dep;
 poolPlayer(dt,wet,dep,moving);const wzT=swim?12.5:wet?Math.min(1,dep/1.5)*11:0;P.wz=(P.wz||0)+(wzT-(P.wz||0))*Math.min(1,dt*7);
 if(swim){P.sta=Math.max(0,P.sta-dt*(running?12:moving?6:0));/* treading water still: no drain */if(P.sta<=0){P.ex=true;
   P.drown=(P.drown||0)+dt;hurtP(dt*14,'drown');if(R()<dt*6)burst(P.x,P.y,'#e8fbff',2,6,.4,1)}else P.drown=0}
 else if(P.climb)P.drown=0;/* on a vine: climbStep spends stamina, hanging still neither spends nor rests */
 else{P.drown=0;/* a full bar lasts 12 s of running (none with infinite stamina); an empty one refills in 10 s standing
    still (about 17 s walking), faster after a fresh drink */
  if(running){if(!staInf()){P.sta-=dt*staDrain();if(P.sta<=0){P.sta=0;P.ex=true;setRun(false)}}}else if(P.staP>0)P.staP-=dt;else P.sta=Math.min(restCap(),P.sta+dt*(moving?6:10)*(P.fresh>0?2.2:1)*(P.sit?SEAT_REGEN:1)*(lowNeeds()?.5:1))}
 if(P.perch)perchStep(dt,ix,iy,moving);else if(P.climb)climbStep(dt,ix,iy,moving);else if(moving&&!rooted&&!P.fall&&!(P.jz>0)&&!P.swim&&!P.riding&&!P.mnt&&P.alive)vineCheck(ix,iy);
 /* the raft has two modes: rowing (you sit in the middle; the stick paddles and steers, as before) and standing
    (the stick walks you about the deck while the raft glides to a stop and drifts). Run switches between them.
    The raft keeps its own centre (P.rx, P.ry), heading (P.ra) and drift (P.rvx, P.rvy); your P.x/P.y is where you stand */
 if(P.riding&&P.rx==null){P.rx=P.x;P.ry=P.y;P.ra=P.ang;P.rvx=P.rvy=0;P.row=1}
 const deck=P.riding&&!P.row;if(deck)raftDrift(dt);
 const ox=P.x,oy=P.y;let chg=false;if(P.chg>0){let w=[0,0];if(moving){const[a,b]=v2w(ix/16+iy/8,iy/8-ix/16),q=Math.hypot(a,b);w=[a/q,b/q]}chg=chargeTick(dt,w[0],w[1])}/* (your triceratops, horns down) */
 if(chg);
 else if(moving&&!rooted&&!P.climb&&deck){let[wx,wy]=v2w(ix/16+iy/8,iy/8-ix/16);const q=Math.hypot(wx,wy);wx/=q;wy/=q;deckWalk(wx*1.3*Math.max(.45,mag)*dt,wy*1.3*Math.max(.45,mag)*dt);P.fx=wx;P.fy=wy;turn(P,Math.atan2(wy,wx),dt,16)}
 else if(moving&&!rooted&&!P.climb&&!P.perch){let[wx,wy]=v2w(ix/16+iy/8,iy/8-ix/16);const q=Math.hypot(wx,wy);wx/=q;wy/=q;
  const sea=!land(P.x,P.y),an=running||!(GP.lx||GP.ly)?1:Math.max(.42,Math.min(1,mag*1.12)),sp=(P.riding?(P.rideGC?2.2:2.9)/* the Great Canoe is heavy: slower than the raft (dg300) */:P.swim?(running?2.3:1.6):(P.mnt?running?mountCfg().run:mountCfg().walk:(running?4.2:2.2)*landSpeedFactor())*(sea?1-.45*Math.min(1,P.dep/1.5):1))*an;/* a jump on the move carries you forward a little faster than a walk *//* up a ramp you slow with the climb (a little going down too) */const upS=PHG&&!P.riding?(cliffH(P.x+wx*.3,P.y+wy*.3)-cliffH(P.x,P.y))/.3:0,spS=sp/(1+Math.max(0,upS)*.05+Math.max(0,-upS)*.015);const spJ=P.jz>0?Math.max(spS,3.4):spS;if(!P.fall)move(P,wx*spJ*dt,wy*spJ*dt);if(sea&&R()<dt*8)wake(P);P.fx=wx;P.fy=wy;turn(P,Math.atan2(wy,wx),dt,P.mnt?9:16)}
 if(P.riding&&P.row&&dt>0){P.rvx=(P.x-ox)/dt;P.rvy=(P.y-oy)/dt;P.rx=P.x;P.ry=P.y;P.ra=P.ang}
 const mvd=Math.hypot(P.x-ox,P.y-oy)/* ox,oy are taken after raftDrift, so the drift is already out (taking it off again made the current count as walking) */;P.mv=mvd>dt*.25;
 if(P.shoes&&P.mv&&moving&&!P.mnt&&!P.riding&&!P.swim&&!P.climb&&!P.perch&&!P.fall&&!(P.jz>0))wearClothing('feet',Math.min(mvd,6*dt)/30);
 P.sea=!land(P.x,P.y);
 /* in the river the current carries you, swimming or rowing (after the stroke, so drifting alone doesn't count as swimming forward) */
 {const f=P.alive&&(wet||P.riding&&P.row)?flowAt(P.x,P.y):null;if(f){const kf=!P.riding&&!P.swim?.3:1;/* wading (a ford, the shallows) only nudges you */move(P,f[0]*kf*dt,f[1]*kf*dt);P.sea=!land(P.x,P.y);if(P.riding){P.rx=P.x;P.ry=P.y}}}/* rowing, you are the raft: it goes with you (standing on the deck, raftDrift carries it) */
 P.run=running;P.gait=running?'run':'walk';if(P.mv){const pw=P.wp;P.wp+=mvd/(P.swim?(running?.9:.7):gaitTiles(HG[P.gait]));if(Math.floor(pw*2)!==Math.floor(P.wp*2))pStep();if(!P.mnt&&!P.sea&&P.gait!=='walk'&&Math.floor(pw*2)!==Math.floor(P.wp*2))puff(P.x-P.fx*.2,P.y-P.fy*.2,'dust')}else P.it+=dt;
 P.cd-=dt;P.atk=Math.max(0,P.atk-dt);swingTrail();P.iv-=dt;P.hurt-=dt;
 /* a tap always acts once; holding the action button (F, X, Use) only repeats while you stand still */
 const held=(actHeld||keys.KeyF||GP.act)&&!moving;
 /* the jump: a hop about 11px high and half a second long, just enough to clear the biggest boulder (8.6px) when you
    take off at its edge on the move (moving, you leap forward a little faster than a walk). Boulders are the highest
    thing you can jump: trees, walls and fires still stop you. Costs a little stamina; not while swimming, rafting,
    mid-swing or worn out */
 if(jumpQ){jumpQ=false;if(!(P.jz>0)&&P.alive&&!P.riding&&!P.mnt&&!(P.hop>0)&&!P.swim&&land(P.x,P.y)&&!placing&&P.atk<=0&&P.grab<=0&&!(P.skn>0)&&!(P.stun>0)&&!(P.kbt>0)&&!P.ex&&P.sta>=4){P.sta-=4;P.jv=JUMP_V;P.jz=.01;nSnd(lookK('jump'),.55);dropStart()}}
 if(P.fall)dropStep(dt);else if(P.climb||P.perch){}else if(P.jz>0){P.jv-=JUMP_G*dt;P.jz+=P.jv*dt;if(P.jz<=0||P.swim||!land(P.x,P.y)){P.jz=0;P.jv=0;move(P,0,0);if(land(P.x,P.y)){puff(P.x,P.y,'dust');nSnd(lookK('land'),.5)}}}
 if(P.climb||P.fall||P.hop>0){actQ=useQ=false}/* hands full on a vine, falling, or hopping on or off a mount (42): no actions */
 else if(placing){if((actQ||useQ)&&P.cd<=0){actQ=useQ=false;doPlace()}}else if(useQ&&P.cd<=0){useQ=false;act()}else if((actQ||held)&&P.cd<=0&&!P.holdLock){actQ=false;useBtn()}

 if(P.fresh>0)P.fresh-=dt;
 const bt=tile(Math.floor(P.x),Math.floor(P.y));
 if(bt&&bt!==P.bio&&bt!==CVT){if((P.bioT+=dt)>1.2){P.bio=bt;P.bioT=0}}else P.bioT=0;
 survivalTick(dt,bt,running&&!P.mnt);
  if(!P.turnTip&&P.lootTip&&P.tipT>12&&document.body.classList.contains('touch')){P.turnTip=1;}
 if(!P.lootTip&&P.tipT>3&&!P.axe){P.lootTip=1;}
 if(!P.raftTip&&(P.tipT+=dt)>40){P.raftTip=1;}
 
 recoverHealth(dt);
  /* unlock triggers that come from the world (see UNL in 16) */
  {const D=P.did||(P.did={});if(P.chill>0)D.cold=1;if(((WXK[WX.kind]||{}).rain||0)>.2)D.rain=1;if((DISC_T+=dt)>1){DISC_T=0;discover()}}
 const f=nearFire(P.x,P.y,1.8,1);
 /* food doesn't cook by itself at a fire: cooking is a fire recipe in the craft menu */P.cf=null;P.cook=0;
 /* things left lying (meat off a kill you didn't take, ...) rot away after ten minutes when you're not about, and there are
    never more than DROP_MAX: they were kept for ever, a list every frame walks, growing the longer you played */
 for(const o of drops){if(o.got)continue;const q=Math.hypot(o.x-P.x,o.y-P.y);o.age=(o.age||0)+dt;if(o.age>600&&q>15)o.got=2}
 if(drops.length>DROP_MAX){let n=drops.length-DROP_MAX;for(const o of drops){if(n<=0)break;if(!o.got&&Math.hypot(o.x-P.x,o.y-P.y)>15){o.got=2;n--}}}
 /* what interact would do here; the on-screen reminder only shows after a short pause */
 P.stillT=P.mv?0:(P.stillT||0)+dt;P.iT=state==='play'&&!P.climb&&!P.fall?iTarget():null;/* no prompts on a vine or in a fall */
 if(P.iT&&stationOwner(P.iT.p)){P.iT.label='In use';P.iT.hint='';}
 eatTick(dt);
 if(P.grab>0){const u=1-P.grab/GRAB_T;if(!P.grabDone&&u>=.42){P.grabDone=1;if(P.grabFn)P.grabFn()}P.grab=Math.max(0,P.grab-dt)}
 if(P.shk>0&&P.shkP){const p=P.shkP,dx=p.x-P.x,dy=p.y-P.y,dq=Math.hypot(dx,dy)||1,w=Math.sin((SHK_T-P.shk)*1.75*TAU)*.32*Math.min(1,P.shk*4);p.lp=.12;p.ltx=dx/dq*w;p.lty=dy/dq*w}
 if(P.shk>0){const u=1-P.shk/SHK_T;if(!P.shkDone&&u>=.55){P.shkDone=1;if(P.shkFn)P.shkFn()}P.shk=Math.max(0,P.shk-dt)}
  /* skinning: each cut takes SKN_T; blood flecks as the flint works; a hit stops it */
  if(P.skn>0){const c=P.sknC;if(!c||c.fade||P.hurt>.2||!P.alive){P.skn=0;P.cd=0}else{if(R()<dt*7)burst(c.x+(P.x-c.x)*.35,c.y+(P.y-c.y)*.35,'#9a1e1e',1,3);
    P.skn=Math.max(0,P.skn-dt);if(P.skn<=0)skinDone(c)}}
 basketHold(dt);raftHold(dt);
 if(drops.some(o=>o.got))drops=drops.filter(o=>!o.got)}

/* ----