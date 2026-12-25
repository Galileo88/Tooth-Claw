/* Run with node tests/wings.cjs. Your own quetzalcoatlus: taking off, flying, where it lands, Flap, the bone flute, sending it
   away, hunters, storms, saving in the air and co-op. */
require('./game-fixture.cjs')(`
{
 state='play';P.alive=true;P.wake=0;parts=[];texts=[];drops=[];carcs=[];nests=[];pg.fill(null);walls=[];fires=[];dinos=[];NBOXES.length=0;THERM.length=0;props=[];svBase();
 clk=phaseClk(.45);time=clkPhase(clk);WSET.dmg='normal';WSET.needs=0;now=1000;gid=1;MUC.t=-1e9;PL=[P];MEP=P;WX.storm=0;for(const k of Object.keys(NAMES))ICO[k]={u:'',w:8,h:8};for(const k of Object.keys(SP))SPR[k]??={};
 const said=[];toast=s=>said.push(s);vox=()=>1;sfx=sfxAt=()=>0;const heard=s=>said.splice(0).some(q=>q.includes(s));ownTell=(d,s)=>said.push(s);
 let S=null;for(let y=20;y<N-20&&!S;y++)out:for(let x=20;x<N-20;x++){if(FOREST[tile(x,y)])continue;for(let u=-9;u<=9;u++)for(let v=-9;v<=9;v++)if(!walk(x+u,y+v)||lmq(x+u,y+v)||FOREST[tile(x+u,y+v)]||cliffH(x+u,y+v)!==cliffH(x,y))continue out;S=[x+.5,y+.5];break}
 assert.ok(S,'open ground');P.slots=['hand',...Array(7).fill(null)];P.bag=Array(16).fill(null);P.sel=0;[P.x,P.y]=S;
 const calm=()=>{Object.assign(P,{mnt:0,fly:0,mst:100,mex:false,hp:100,alive:true,holdLock:0,chg:0,stun:0,kbt:0,iv:0,cd:0,atk:0,grab:0,hurt:0,tune:0,ldW:0,flX:null});[P.x,P.y]=S;runOn=false;state='play';WX.storm=0;said.length=0};
 const tick=(n,dx=0,dy=0,f)=>{for(let i=0;i<n;i++){now+=.05;frameNo++;joy.on=!!(dx||dy);if(joy.on){let b=null,bd=-9;for(let a=0;a<64;a++){const x=Math.cos(a*TAU/64),y=Math.sin(a*TAU/64),q=v2w(x/16+y/8,y/8-x/16),l=Math.hypot(...q),k=(q[0]*dx+q[1]*dy)/l;if(k>bd){bd=k;b=[x,y]}}[joy.x,joy.y]=b}updPlayer(.05);rideTick(.05);for(const q of[...dinos])if(!q.dead)updDino(q,.05);dinos=dinos.filter(q=>!q.dead);if(f&&f(i))break}joy.on=false};
 const mine=()=>bigOf(NPID,'quetz');
 // The flute: no making it till you've hatched one; nothing answers until you have one grown.
 assert.ok(!UNL.flute({},{}));P.qzh=1;assert.ok(UNL.flute({},{}));assert.ok(NAMES.flute&&HB_ALL.includes('flute')&&REC.some(q=>q.id==='flute'));assert.ok(!qzCall(P));
 // Called, it comes in from out of sight and lands beside you, and stands there.
 calm();P.qzn='Skye';P.inv.flute=1;P.slots[1]='flute';P.sel=1;act();assert.ok(P.tune>0&&heard('Skye is on its way'));let d=mine();assert.ok(d&&d.st==='soar'&&near2(d,P)>25&&d.sad&&d.mdk==='quetz_s');let secs=0;tick(400,0,0,()=>{secs+=.05;return d.st==='forage'});assert.ok(secs<14,'took '+secs);assert.ok(near2(d,P)>1.5&&near2(d,P)<8,'beside you '+near2(d,P).toFixed(1));assert.ok(!qzNo(d.x,d.y));P.cd=0;P.tune=0;act();assert.ok(heard('already here'));
 // It stays, then goes when you've walked off; or when sent away; and is out of the world once it's out of sight.
 P.sel=0;tick(100);assert.equal(d.st,'forage');P.x=d.x-1.6;P.y=d.y;P.stillT=1;P.iT=iTarget();assert.equal(P.iT.label,'Ride Skye');assert.equal(homeBtn(d),null);assert.ok(petKeys(d).includes('send away'));petFlip(d);assert.equal(d.qg,'go');tick(260);assert.equal(mine(),null);
 calm();d=qzAdd(NPID,'Skye',S[0]+2,S[1],0,false);P.x=S[0]-16;tick(400);assert.equal(mine(),null,'left behind, it leaves');
 // Getting on; one tap takes it all the way up.
 const up=()=>{calm();dinos=[];d=qzAdd(NPID,'Skye',S[0]+1.4,S[1],0,false);mountUp(d);assert.equal(P.mnt,5);assert.ok(ridden(d)===P)};up();tick(3);assert.equal(P.iT.label,'Get off');const x0=P.x;tick(20,1,0);assert.ok((P.x-x0)/1<1.9,'walks slowly');qzFly();assert.ok(P.fly);secs=0;tick(100,0,0,()=>{secs+=.05;return d.st==='soar'});assert.ok(secs>1.7&&secs<2.1,'up in '+secs);assert.ok(d.alt>60);assert.ok(P.x===d.x&&P.y===d.y);
 // Steering: it goes where you point; let go and it circles. Flap is quicker, till its breath runs out; it never falls.
 tick(40,1,0);const xa=P.x;tick(20,1,0);const v1=P.x-xa;assert.ok(v1>5&&v1<6.2&&v1>MOUNT.para.run,'glides at '+v1);tick(40,-1,0);assert.ok(Math.cos(d.ang)<-.9,'turned');setRun(true);tick(30,-1,0);const xb=P.x;tick(20,-1,0);assert.ok(xb-P.x>v1*1.35,'flaps at '+(xb-P.x));tick(260,1,0);assert.ok(P.mex||P.mst<60);assert.ok(!runOn&&d.alt>60&&P.fly);tick(20);const xc=P.x,yc=P.y;let far=0;tick(300,0,0,()=>{far=Math.max(far,Math.hypot(P.x-xc,P.y-yc))});assert.ok(far<16&&far>4,'circles '+far.toFixed(1));assert.ok(P.mst>90);
 // Nothing on the ground can touch you.
 {const hp=P.hp,f=svDino({k:'raptor',x:P.x,y:P.y,a:0,hp:20,g:9,hun:.9});hitPlayer({k:'rex',sp:SP.rex,x:P.x,y:P.y,r:1,ang:0,dino:1,hp:9});assert.equal(P.hp,hp);assert.equal(P.mnt,5);dinos.push(f);tick(40);assert.notEqual(f.st,'chase');f.dead=true}
 // Landing: not on water, not in a forest even between the trees; else round and down onto that very spot.
 {const put=(x,y)=>{P.x=d.x=x;P.y=d.y=y;d.gb=null;d.lnd=qzNear(d);P.iT=iTarget();P.cd=0;said.length=0;P.flM=-9};let W=null,F=null;for(let y=6;y<N-6;y++)for(let x=6;x<N-6;x++){if(!W&&!land(x+.5,y+.5)&&!walk(x+.5,y+.5))W=[x+.5,y+.5];if(!F&&FOREST[tile(x,y)]&&canStand(x+.5,y+.5,1)&&!(canopyAt(x+.5,y+.5,3)>0))F=[x+.5,y+.5]}assert.ok(W&&F);
  put(...W);assert.ok(P.iT.k==='qland'&&P.iT.no);qzLand();assert.equal(d.st,'soar');assert.ok(heard('water'));put(...F);qzLand();if(d.st==='soar')assert.ok(heard('Too many trees'));else{assert.ok(!FOREST[tile(Math.floor(d.ld.x),Math.floor(d.ld.y))]);d.st='soar';d.ld=null}
  /* a spot close by will do: it's found, and landed on */{const p0=addProp({k:'rock',x:S[0],y:S[1],amt:5,v:0,rs:'rock',sh:0,rg:0});put(...S);assert.ok(qzNo(...S)&&!P.iT.no);const t=d.lnd;qzLand();tick(120,0,0,()=>!P.fly);assert.ok(Math.hypot(P.x-t[0],P.y-t[1])<.6&&!qzNo(P.x,P.y));delProp(p0);up();qzFly();tick(60)}
  put(...S);assert.ok(!P.iT.no);const h=d.ang;actQ=true;tick(1);assert.equal(d.st,'descend');secs=0;tick(120,0,0,()=>{secs+=.05;return !P.fly});assert.ok(secs<3.6,'down in '+secs);assert.ok(Math.hypot(P.x-S[0],P.y-S[1])<.6,'on the spot');assert.ok(Math.abs(angD(d.ang,h))<.2);assert.equal(d.alt,0);tick(12);dismount();assert.equal(P.mnt,0);assert.ok(live(d)&&d.qg==='stay')}
 // No taking off in a storm; nor called in one.
 {up();tick(2);WX.storm=1;qzFly();assert.ok(!P.fly&&heard('storm'));calm();dinos=[];WX.storm=1;P.sel=1;P.slots[1]='flute';act();assert.ok(heard("won't fly in a storm")&&!mine())}
 // It won't land while a hunter's about, and leaves when one comes; hurt, it just goes. It can't be lost.
 {calm();dinos=[];d=qzCall(P);const f=svDino({k:'raptor',x:P.x+4,y:P.y,a:0,hp:20,g:9,hun:0});f.dz=1e9;dinos.push(f);tick(240);assert.equal(d.st,'soar');assert.ok(heard('hunter so close'));f.dead=true;tick(300,0,0,()=>d.st==='forage');assert.equal(d.st,'forage');const g=svDino({k:'raptor',x:d.x+3,y:d.y,a:0,hp:20,g:9,hun:0});g.dz=1e9;dinos.push(g);tick(30);assert.equal(d.qg,'go');assert.ok(heard('flies off'));
  dinos=[];d=qzAdd(NPID,'Skye',S[0]+2,S[1],0,false);const hp=d.hp;damageDino(d,30,S[0],S[1],true);assert.ok(d.hp===hp&&d.qg==='go'&&live(d))}
 // It isn't your follower: the one with you stays yours, and waits.
 {calm();dinos=[];const t=addBig('trike',S[0]-2,S[1],NPID,{mode:'follow'});d=qzAdd(NPID,'Skye',S[0]+1.4,S[1],0,false);mountUp(d);assert.equal(t.mode,'follow')}
 // Saved in the air: on the ground where you last could have landed, off its back, and it isn't in the world till it's called.
 {up();qzFly();tick(60);const s0=JSON.parse(JSON.stringify(svPlayer()));assert.ok(!qzNo(s0.x,s0.y));for(const k of['fly','mnt','qz','flX'])assert.ok(!(k in s0),k);assert.deepEqual([s0.qzn,s0.qzh],['Skye',1]);assert.ok(!svDinos().out.some(o=>o.k==='quetz'))}
 // Its mount gone from under you, or dead up there: put down safe.
 {up();qzFly();tick(60);P.flX=S[0];P.flY=S[1];dinos=[];tick(30);assert.deepEqual([P.fly,P.mnt,P.x,P.y],[0,0,S[0],S[1]])}
 // Naming it; and Test World's.
 {calm();dinos=[];d=qzAdd(NPID,'Skye',S[0]+2,S[1],0,false);nameCompy(d);$('nmIn').value='Kite';nameDone(1);assert.deepEqual([d.nm,P.qzn,d.st],['Kite','Kite','forage']);dinos=[];P.inv.flute=0;P.testWorld=1;const t=paraTest('quetz');assert.ok(t&&t.k==='quetz'&&canRide(t)&&P.inv.flute===1);P.testWorld=0}
 // Co-op: a friend's flute and flight.
 {const F=Object.assign(mkP(),{remote:1,pid:'pF',alive:true,x:S[0],y:S[1]}),w={rp:F,pid:'pF',send(){}};calm();P.x=S[0]+30;dinos=[];NET.role='host';NET.conns=[w];PL=[P,F];netHostMsg(w,{t:'flute',event:'f1',nm:'Gale'});const q=bigOf('pF','quetz');assert.ok(q&&q.nm==='Gale'&&q.st==='soar');for(let i=0;i<400&&q.st!=='forage';i++){now+=.05;withP(focusP(q),()=>updDino(q,.05))}assert.equal(q.st,'forage');assert.ok(near2(q,F)<8);
  netApplyP(F,{...netPState(F),mnt:5,fly:1,x:S[0]+3,y:S[1],qz:[2,66,-1,-1,0,.3,0,.5]});F._x=F.x;F._y=F.y;assert.equal(ridden(q),F);rideTick(.05);assert.deepEqual([q.st,q.alt,q.bank,q.x],['soar',66,.3,S[0]+3]);assert.ok(NRS.includes('fly')&&NRS.includes('qz')&&NDF.includes('alt'));netHostMsg(w,{t:'pet',event:'f2',i:q.nid??=901,away:1});assert.equal(q.qg,'stay','not from under them');F.mnt=0;netHostMsg(w,{t:'pet',event:'f3',i:q.nid,away:1});assert.equal(q.qg,'go');NET.role=null;NET.conns=[];PL=[P]}
 console.log('PASS quetzalcoatlus: flute, flying, landing, sending away, hunters, storms, saving and co-op');
}
`);
