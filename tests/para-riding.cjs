/* Run with node tests/para-riding.cjs. Riding your parasaurolophus: the saddle, getting on and off, speed and stamina,
   where it goes, what you can't do up there, being thrown, saving and co-op. */
require('./game-fixture.cjs')(`
for(const[k,f]of[['mountUp',mountUp],['dismount',dismount]]){const g=(...a)=>{f(...a);P.hop=0};if(k==='mountUp')mountUp=g;else dismount=g}/* (the hop between, 42, has its own test) */
{
 state='play';P.alive=true;P.wake=0;parts=[];texts=[];drops=[];carcs=[];nests=[];pg.fill(null);walls=[];fires=[];dinos=[];NBOXES.length=0;THERM.length=0;svBase();
 clk=phaseClk(.45);time=clkPhase(clk);WSET.dmg='normal';now=1000;MUC.t=-1e9;PL=[P];for(const k of Object.keys(NAMES))ICO[k]={u:'',w:8,h:8};for(const k of ['para','compy','raptor'])SPR[k]??={};
 const said=[];toast=s=>said.push(s);vox=()=>1;sfx=sfxAt=()=>0;const heard=s=>said.splice(0).some(q=>q.includes(s));
 let S=null;for(let y=10;y<N-10&&!S;y++)out:for(let x=10;x<N-20;x++){for(let u=-6;u<=16;u++)for(let v=-5;v<=5;v++)if(!walk(x+u,y+v)||lmq(x+u,y+v)||cliffH(x+u,y+v)!==cliffH(x,y))continue out;S=[x+.5,y+.5];break}
 assert.ok(S,'open ground');
 P.slots=['hand',...Array(7).fill(null)];P.bag=Array(16).fill(null);P.sel=0;P.hp=100;P.sta=100;[P.x,P.y]=S;MEP=P;
 /* a frame of the player, holding a way to go (as the world has it) */
 const tick=(n,dx=0,dy=0,run=false)=>{for(let i=0;i<n;i++){now+=.05;joy.on=!!(dx||dy);const v=w=>w;if(joy.on){let b=null,bd=-9;for(let a=0;a<64;a++){const x=Math.cos(a*TAU/64),y=Math.sin(a*TAU/64),q=v2w(x/16+y/8,y/8-x/16),l=Math.hypot(...q),k=(q[0]*dx+q[1]*dy)/l;if(k>bd){bd=k;b=[x,y]}}[joy.x,joy.y]=b}runOn=run;updPlayer(.05);rideTick(.05);for(const d of dinos)updDino(d,.05)}joy.on=false};
 const fresh=(o={})=>{dinos=[];drops=[];[P.x,P.y]=S;P.mnt=0;P.sta=100;P.ex=false;P.hp=100;P.stun=P.kbt=P.iv=P.cd=P.atk=P.grab=P.hurt=0;P.holdLock=0;P.alive=true;P.sta=100;const d=addPara(S[0]+1,S[1],NPID,{nm:'Fern',mode:'follow'});d.baby=false;d.age=1;d.sad=1;Object.assign(d,o);paraSet(d);d.hp=d.sp.hp;return d};
 // The saddle: learned once you have a grown one, made at the bench, put on for good.
 {const rec=REC.find(r=>r.id==='saddle');assert.ok(rec&&rec.st==='bench'&&ICONM.saddle);let d=fresh({sad:0,baby:true,age:.5});assert.ok(!UNL.saddle());assert.ok(!wantsSaddle(d));d=fresh({sad:0});assert.ok(UNL.saddle());assert.ok(!canRide(d)&&petHint(d).includes('needs a saddle'));
  P.inv.saddle=0;P.iT=null;assert.equal(iTarget().label,'Fern');P.inv.saddle=1;assert.equal(iTarget().label,'Saddle Fern');petTap(d);P.grabFn();P.grab=0;assert.deepEqual([d.sad,P.inv.saddle,d.mdk],[1,0,'para_s']);assert.ok(canRide(d));assert.equal(iTarget().label,'Ride Fern');
  const e=svDino(JSON.parse(JSON.stringify(svDinos().out.find(o=>o.k==='para'))));assert.deepEqual([e.sad,e.mdk],[1,'para_s'],'saved');assert.equal(svPlayer().mnt,undefined)}
 // The journal learns the saddle once you have one.
 P.jr=[];P.inv.saddle=1;for(let i=0;i<3;i++)jrTick(.3);assert.ok(jrHas('g:saddle'));assert.ok(jrPage(JRI['g:saddle']).includes('Any pet you can ride'));P.inv.saddle=0;
 // A tap gets on, holding asks for its orders. On, it's where you are; off, you stand clear of it.
 {const d=fresh();tick(1);interact();assert.ok(BH&&BH.k==='pet');basketHold(.05);assert.equal(P.mnt,1);assert.equal(BH,null);tick(1);assert.ok(near2(d,P)<1e-6);assert.equal(iTarget().k,'dismount');
  P.cd=0;P.holdLock=0;interact();assert.equal(P.mnt,0);assert.ok(near2(d,P)>.7&&near2(d,P)<1.6);assert.ok(pStand(P.x,P.y));
  P.holdLock=0;tick(1);P.x=d.x-.9;P.y=d.y;tick(1);P.cd=0;actHeld=true;interact();for(let i=0;i<40&&BH;i++)basketHold(.05);actHeld=false;assert.equal(P.mnt,0);assert.equal(state,'name');nameDone(0)}
 // Faster than you, and for longer; yours rests meanwhile. Then it needs a breather.
 {const speed=(run,secs)=>{const x=P.x;tick(secs*20,1,0,run);return(P.x-x)/secs};let d=fresh();P.x=S[0]-5;const foot=speed(true,1.5);d=fresh();P.x=d.x=S[0]-5;P.y=d.y=S[1];mountUp(d);assert.equal(P.mnt,1);tick(8,1,0,true);const ride=speed(true,1.5);
  assert.ok(foot>3.9&&foot<4.4,'on foot '+foot);assert.ok(ride>4.8&&ride<5.2,'riding '+ride);assert.ok(ride>Math.max(...['raptor','rex','terrorbird','saber','spino','imperobator'].map(k=>SP[k].spd)));
  assert.ok(d.run&&d.mv&&d.wp>0);/* one stamina bar, yours, used up at its rate */const P1={hp:P.hp,fullness:P.fullness,hydration:P.hydration,chill:P.chill,heat:P.heat,awakeDays:P.awakeDays,wet:P.wet};let t=0;P.sta=100;for(let i=0;t<90&&!P.ex;i++,t+=.05)tick(1,(i/30|0)%2?-1:1,0,true);assert.ok(Math.abs(t-MOUNT.para.sta)<1.5,'lasts '+t);tick(10,1,0,true);assert.ok(!P.run,'worn out');P.cd=0;P.holdLock=0;dismount();P.hop=0;assert.ok(P.ex&&P.sta<20,'and so are you, on foot');mountUp(d);assert.ok(P.ex,'getting on again changes nothing');tick(120);assert.ok(!P.ex&&P.sta>40,'it comes back '+P.sta);Object.assign(P,P1)}
 // Its legs keep to the ground it covers: an easy step, a trot at riding pace, a run; and a foot on the ground stays where it is.
 {const S0=P.x,rate=(run,mag)=>{const d=fresh();[P.x,P.y]=[S[0]-5,S[1]];d.x=P.x;d.y=P.y;mountUp(d);tick(8,mag,0,run);const w=d.wp,x=P.x;tick(24,mag,0,run);return[(d.wp-w)/1.2,!!d.trot,!!d.run]};
  const w=rate(false,1),r=rate(true,1);assert.ok(w[1]&&!w[2],'trots');assert.ok(w[0]>1.6&&w[0]<2.3,'steps a second, riding: '+w[0]);assert.ok(r[2]&&!r[1],'runs');assert.ok(r[0]>2&&r[0]<2.8,'running: '+r[0]);
  for(const[an,c]of[['walk',SP.para.cyc],['trot',SP.para.tcyc],['run',SP.para.rcyc]]){const foot=f=>{PR=[];paraM(an,f,8,[],0,0);let b=null;for(const p of PR)if(p.pt===8)b=p;return b.c};let n=0;
   for(let f=0;f<64;f++){const a=foot(f/8),b=foot((f+1)/8);if(a[1]<.881&&b[1]<.881){n++;assert.ok(Math.abs((a[0]-b[0])/TU-c/64)<.004,an+' foot slides '+((a[0]-b[0])/TU*64).toFixed(2)+' for '+c)}}assert.ok(n>8,an+' '+n)}
  PR=[]}
 // The big button is there only when it has something to do: not on the move with nothing in hand to use; to get off, once you stop.
 {const d=fresh();P.slots[1]=null;P.sel=0;mountUp(d);tick(8,1,0);assert.ok(P.mv&&mountIdle(),'moving, empty-handed');P.inv.berry=2;P.slots[1]='berry';P.sel=1;assert.ok(!mountIdle(),'something to eat');P.inv.berry=0;P.slots[1]=null;P.sel=0;tick(8);assert.equal(P.iT.k,'dismount');assert.ok(!mountIdle(),'stopped: get off');P.mnt=0;assert.ok(!mountIdle(),'on foot')}
 // Trees bend out of its way and let it by, as they do for a wild one; on foot they stop you, and an ancient one always does.
 {const go=(k,ts,mnt)=>{const d=fresh();[P.x,P.y]=[S[0]-3,S[1]];d.x=P.x;d.y=P.y;if(mnt)mountUp(d);else d.x-=30;const p=addProp({k,x:S[0],y:S[1],hp:9,ts,v:0,sh:0,rg:0,s:1});assert.ok(solidR(p));let b=0;for(let i=0;i<40;i++){tick(1,1,0);if(p.bend>.5)b++}const x=P.x-S[0];delProp(p);P.mnt=0;return[x,b]};
  let a=go('tree',undefined,1);assert.ok(a[0]>2,'through '+a[0]);assert.ok(a[1]>3,'it bent');a=go('palm',undefined,1);assert.ok(a[0]>2&&a[1]>3,'palm');a=go('tree',undefined,0);assert.equal(a[1],0,'not for you on foot');a=go('tree','anc',1);assert.ok(a[1]===0,'an ancient tree stands')}
 // Off it, you can walk about beside it; go further and it comes along, setting off gently, keeps up at a walk and a run, and stops near you.
 {const d=fresh();mountUp(d);tick(4);dismount();const x=d.x,y=d.y,go=(n,dx,run)=>{let mx=0;for(let i=0;i<n;i++){tick(1,dx,0,run);d.drF=frameNo;const a=d.x,b=d.y;updDino(d,.05);mx=Math.max(mx,Math.hypot(d.x-a,d.y-b)/.05)}return mx};
  P.x=x+1.1;P.y=y;go(20,1);assert.ok(P.x-x>2.9&&P.x-x<4,'you have gone '+(P.x-x));assert.ok(Math.hypot(d.x-x,d.y-y)<.05,'it stays');go(14,-1);assert.ok(Math.hypot(d.x-x,d.y-y)<.05,'and as you come back');
  for(let i=0;i<80&&!(d.fvl>0);i++)go(1,1);const v0=d.fvl;assert.ok(near2(d,P)>3.5&&v0<1.5,'off gently '+v0);go(50,1);assert.ok(near2(d,P)<4.6,'keeps up at a walk '+near2(d,P));
  go(60,-1,true);go(60,1,true);assert.ok(near2(d,P)<7,'and at a run '+near2(d,P));go(90,0);assert.ok(near2(d,P)<2.4&&near2(d,P)>1,'stops by you '+near2(d,P));const a=d.x,b=d.y;P.ang+=PI;go(20,0);assert.ok(Math.hypot(d.x-a,d.y-b)<.05,'turning on the spot does not move it')}
 // Not into deep water, nor by jumping, climbing, fighting or building.
 {const d=fresh();mountUp(d);let deep=null,edge=null;for(let y=6;y<N-6&&!deep;y+=3)for(let x=6;x<N-6;x+=3)if(!land(x,y)&&!fordAt(x,y)&&-SDw(x,y)>3){deep=[x,y];break}assert.ok(deep);assert.ok(!pOk(...deep)&&!pStand(...deep));P.mnt=0;assert.ok(pOk(...deep),'you can swim there');P.mnt=1;assert.ok(pStand(...S));
  jumpQ=true;tick(1);assert.ok(!(P.jz>0));for(const k of ['spear','bow','axe']){P[k]=1;P.slots[1]=k;P.sel=1;P.cd=0;P.atk=0;P.mntM=-9;said.length=0;act();assert.ok(!(P.atk>0),k);assert.ok(heard('Get off first'))}startPlace('fire');assert.ok(!placing);P.sel=0;P.slots[1]=null;P.spear=P.bow=P.axe=0}
 // Use, as a key, a click or a thumb sends it (actQ, then held down): food, a poultice and water go before getting off.
 {const d=fresh();mountUp(d);tick(10);const use=(k,mv)=>{P.slots[1]=k;P.sel=1;P.cd=P.eat=P.atk=P.grab=0;P.holdLock=0;now+=1;if(mv)tick(4,1,0);P.cd=0;actQ=true;if(mv)tick(1,1,0);else tick(1)};
  for(const mv of [false,true]){const w=mv?' riding':' standing';
   P.inv.berry=3;use('berry',mv);assert.ok(P.eat>0&&P.eatK==='berry'&&P.mnt===1,'eats'+w);for(let i=0;i<60;i++)eatTick(.05);assert.equal(P.inv.berry,2,'eaten'+w);
   P.inv.heal=1;P.hp=40;use('heal',mv);assert.ok(P.eat>0&&P.eatK==='heal'&&P.mnt===1,'heals'+w);for(let i=0;i<60;i++)eatTick(.05);assert.ok(P.hp>=80&&P.inv.heal===0,'healed'+w);
   P.flask=1;P.flaskW=2;use('flask',mv);assert.deepEqual([P.flaskW,P.mnt],[1,1],'drinks'+w)}
  // The button and the prompt say so.
  P.inv.berry=1;P.slots[1]='berry';P.sel=1;tick(4);assert.equal(P.iT.k,'dismount');assert.ok(heldOverride(P.iT));P.slots[1]='flask';assert.ok(heldOverride(P.iT));P.flaskW=0;assert.ok(!heldOverride(P.iT));
  // Held down past the last berry, you stay on till you press again; then, with nothing to use, you get off.
  P.inv.berry=1;P.slots[1]='berry';P.cd=P.eat=0;P.holdLock=0;actQ=actHeld=true;tick(80);assert.equal(P.inv.berry,0);assert.equal(P.mnt,1,'still on');actHeld=false;tick(2);assert.equal(P.holdLock,0);
  for(const k of ['flask','spear','berry',null]){if(!P.mnt){P.holdLock=0;P.cd=0;P.kbt=P.stun=0;mountUp(d);tick(10)}assert.equal(P.mnt,1);P.spear=1;P.flaskW=0;P.inv.berry=0;P.slots[1]=k;hbSync();use(P.slots[1]);assert.equal(P.mnt,0,'gets off with '+k)}
  // Moving with nothing to use, it does nothing; with the map in your hand, it opens.
  P.holdLock=0;P.cd=0;mountUp(d);tick(10);use(null,true);assert.equal(P.mnt,1);{const o0=state;P.map=1;use('map',true);assert.equal(state,'map');closeMap();state=o0}P.slots[1]=null;P.sel=0;P.spear=0;P.eat=0;P.mnt=0;P.hp=100}
 // It takes the bites. A small one hurts it, a hard one or one too many throws you, and it bolts from what bit.
 {const foe=(k)=>({k,sp:SP[k],x:P.x+1,y:P.y,r:SP[k].r,ang:0,dino:1,hp:9});let d=fresh();mountUp(d);tick(1);P.iv=0;const r=foe('raptor');hitPlayer(r);assert.deepEqual([P.mnt,P.hp,d.hp],[1,100,30]);P.iv=0;hitPlayer(r);assert.equal(P.mnt,1);P.iv=0;hitPlayer(r);assert.equal(P.mnt,0,'badly hurt');assert.ok(P.hp<100&&P.hp>88);assert.ok(P.stun>0&&d.bolt>0&&!canRide(d));
  d=fresh();mountUp(d);tick(1);P.iv=0;const x=foe('rex');hitPlayer(x);assert.equal(P.mnt,0);assert.ok(d.hp>=4&&live(d),'never killed under you');const q0=Math.hypot(d.x-x.x,d.y-x.y);d.bck=9;tick(60);assert.ok(Math.hypot(d.x-x.x,d.y-x.y)>q0+4,'bolts '+Math.hypot(d.x-x.x,d.y-x.y));tick(60);assert.ok(!(d.bolt>0));
  /* ridden, hunters go for you, not for it; and nothing gets at it another way */
  d=fresh();const rex=svDino({k:'raptor',x:S[0]+3,y:S[1],a:0,hp:20,g:9,hun:1});assert.ok(canTake(rex,d));mountUp(d);assert.ok(!canTake(rex,d));const h=d.hp;damageDino(d,9,0,0,false,rex);assert.equal(d.hp,h)}
 // It dies: its saddle is left. You die in the saddle: you're off. It's gone from under you: you're on foot.
 {let d=fresh();d.hp=1;damageDino(d,9,0,0,false,{k:'raptor',sp:SP.raptor,x:0,y:0});assert.ok(d.dying>0);assert.deepEqual(drops.map(o=>o.k),['saddle']);assert.ok(MD.find===undefined||MD.find.saddle);
  d=fresh();mountUp(d);dinos=[];tick(30);assert.equal(P.mnt,0)}
 // Where you sit follows its back, higher at a run, lower wading.
 {const d=fresh();d.mv=false;const a=seatOf(d)[0];d.mv=d.run=true;let hi=0;for(let i=0;i<20;i++){d.wp=i/20;hi=Math.max(hi,seatOf(d)[0])}assert.ok(hi>a+1&&a===SEAT_UP);assert.equal(PO.ride,PF.length);assert.equal(framesFor('fist').length,PF.length+8);assert.equal(framesFor('axe'),PF)}
 // Co-op: a friend's goes with them. The host leaves it to them, takes their word on a bite, and tells no one else to.
 {const mine=fresh(),F=Object.assign(mkP(),{remote:1,pid:'pF',alive:true,x:S[0]+6,y:S[1]+1}),w={rp:F,pid:'pF',send(){}};NET.role='host';NET.conns=[w];PL=[P,F];
  const f=addPara(S[0]+6,S[1],'pF',{nm:'Fig',mode:'follow'});f.baby=false;f.age=1;paraSet(f);f.hp=40;f.nid=5;let n=0;const say=(o,i=5)=>netHostMsg(w,{t:'pet',event:'r'+n++,i,...o});
  netHostMsg(w,{t:'claim',id:netId(),op:'petSaddle',r:5,args:{},s:{...netMe(),inv:{saddle:1}}});assert.equal(f.mdk,'para_s');assert.ok(!ridden(f));netApplyP(F,{...netPState(F),mnt:1,mv:true,run:true,x:S[0]+8});F._x=F.x;F._y=F.y;F._ang=1;assert.equal(ridden(f),F);assert.equal(ridden(mine),null);
  withP(F,()=>assert.equal(ridden(f),F));withP(F,()=>assert.equal(ridden(mine),null,'not mine because it is their turn'));rideTick(.05);assert.ok(Math.hypot(f.x-F.x,f.y-F.y)<1e-6);assert.equal(f.ang,1);
  const x=f.x;updDino(f,.05);assert.equal(f.x,x);say({hurt:10,fx:0,fy:0});assert.equal(f.hp,30);mine.nid=6;say({hurt:10},6);assert.equal(mine.hp,40,'not theirs');say({hurt:1e9});assert.equal(f.hp,4);
  netApplyP(F,{...netPState(F),mnt:0});say({bolt:1,fx:F.x-2,fy:F.y});assert.ok(!ridden(f)&&f.bolt>0);
  /* on their own screen the host's older idea of where it is doesn't tug it about */
  assert.ok(RIDEK.has('wp')&&netDSnap(f).sad===1);NET.role=null;NET.conns=[];PL=[P]}
 // Bitten just before you get on (Tavis: a terror bird, then its legs stopped moving): the honk's pose doesn't stay on.
 {const d=fresh(),bird=svDino({k:'raptor',x:d.x+1,y:d.y,a:0,hp:20,g:9,hun:0});damageDino(d,3,bird.x,bird.y,false,bird);assert.ok(d.call>0,'it honks');d.eatT=.3;d.bite=.2;mountUp(d);assert.equal(P.mnt,1);const w=d.wp;tick(20,1,0);assert.ok(d.mv&&d.wp!==w);assert.ok(RIDE_DROP.every(k=>!(d[k]>0)),'nothing left on');
  /* and one still coming as you ride */d.call=.9;tick(1,1,0);assert.equal(d.call,0)}
 console.log('PASS riding: saddle, on and off, speed, stamina, limits, thrown, saving and co-op');
}
`);
