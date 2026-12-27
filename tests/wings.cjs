/* Run with node tests/wings.cjs. Your own quetzalcoatlus: taking off, flying, where it lands, Flap, the bone flute, sending it
   away, hunters, storms, saving in the air and co-op. */
require('./game-fixture.cjs')(`
for(const[k,f]of[['mountUp',mountUp],['dismount',dismount]]){const g=(...a)=>{f(...a);P.hop=0};if(k==='mountUp')mountUp=g;else dismount=g}/* (the hop between, 42, has its own test) */
{
 state='play';P.alive=true;P.wake=0;parts=[];texts=[];drops=[];carcs=[];nests=[];pg.fill(null);walls=[];fires=[];dinos=[];NBOXES.length=0;THERM.length=0;props=[];svBase();
 clk=phaseClk(.45);time=clkPhase(clk);WSET.dmg='normal';WSET.needs=0;now=1000;gid=1;MUC.t=-1e9;PL=[P];MEP=P;WX.storm=0;for(const k of Object.keys(NAMES))ICO[k]={u:'',w:8,h:8};for(const k of Object.keys(SP))SPR[k]??={};
 const said=[];toast=s=>said.push(s);vox=()=>1;sfx=sfxAt=()=>0;const heard=s=>said.splice(0).some(q=>q.includes(s));ownTell=(d,s)=>said.push(s);
 let S=null;for(let y=20;y<N-20&&!S;y++)out:for(let x=20;x<N-20;x++){if(FOREST[tile(x,y)])continue;for(let u=-9;u<=9;u++)for(let v=-9;v<=9;v++)if(!walk(x+u,y+v)||lmq(x+u,y+v)||FOREST[tile(x+u,y+v)]||cliffH(x+u,y+v)!==cliffH(x,y))continue out;S=[x+.5,y+.5];break}
 assert.ok(S,'open ground');P.slots=['hand',...Array(7).fill(null)];P.bag=Array(16).fill(null);P.sel=0;[P.x,P.y]=S;
 const calm=()=>{Object.assign(P,{mnt:0,fly:0,sta:100,ex:false,hp:100,alive:true,holdLock:0,chg:0,stun:0,kbt:0,iv:0,cd:0,atk:0,grab:0,hurt:0,tune:0,ldW:0,flX:null});[P.x,P.y]=S;runOn=false;state='play';WX.storm=0;said.length=0};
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
 tick(40,1,0);const xa=P.x;tick(20,1,0);const v1=P.x-xa;assert.ok(v1>5&&v1<6.2&&v1>MOUNT.para.run,'glides at '+v1);tick(40,-1,0);assert.ok(Math.cos(d.ang)<-.9,'turned');setRun(true);tick(30,-1,0);const xb=P.x;tick(20,-1,0);assert.ok(xb-P.x>v1*1.35,'flaps at '+(xb-P.x));tick(260,1,0);assert.ok(P.ex||P.sta<60);assert.ok(!runOn&&d.alt>60&&P.fly);tick(20);const xc=P.x,yc=P.y;let far=0;tick(300,0,0,()=>{far=Math.max(far,Math.hypot(P.x-xc,P.y-yc))});assert.ok(far>60,'let go, straight on '+far.toFixed(1));P.x=d.x=xc;P.y=d.y=yc;d.gb=null;d.edA=null;assert.ok(P.sta>90);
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
 // Big trees: it rises over what it can (the tallest is 126 high), and comes down again after; round the Tree of Life, whichever way it's flown.
 {assert.ok(LIFEP&&VOLC);const big=skyTall();assert.equal(big.length,2);const VR=big[1][2];assert.ok(VR>4&&VR<VOLC.rb+4,'volcano '+VR);for(let i=0;i<48;i++)assert.ok(volcXY(VOLC.x+Math.cos(i*TAU/48)*(VR-1),VOLC.y+Math.sin(i*TAU/48)*(VR-1))<48);const fly=(x,y,a,v)=>({k:'quetz',st:'soar',x,y,ang:a,alt:FLY_H,cruise:FLY_H,fv:v,wp:0,it:0,ft:99,ph:0,sp:SP.quetz,gb:null,bsz:1});
  for(const[X,Y,Z]of big)for(const v of[FLY_V,FLAP_V])for(let i=0;i<24;i++){const b=i*TAU/24,x0=X+Math.cos(b)*(Z+13),y0=Y+Math.sin(b)*(Z+13),off=((i%5)-2)*.16,A=b+PI+off;let q=fly(x0,y0,A,v),mn=99,back=0;for(let t=0;t<(Z*2+24)/v;t+=.033){const x=q.x,y=q.y;qzStep(q,.033,{a:A,v});mn=Math.min(mn,Math.hypot(q.x-X,q.y-Y));assert.ok(Math.hypot(q.x-x,q.y-y)<v*.033*2.2+.02,'no jumps');assert.ok(Math.hypot(q.x-x,q.y-y)>v*.033*.45,'never stuck '+[Math.hypot(q.x-x,q.y-y)/v/.033,i,v,t])}
    assert.ok(mn>Z-1.1,'through it '+mn+' '+i);const far=(q.x-X)*Math.cos(A)+(q.y-Y)*Math.sin(A);assert.ok(far>2,'and on past it '+far)}
  /* circling with nothing pressed, right beside it */{const q=fly(LIFEP.x+8,LIFEP.y,PI/2,FLY_V);for(let t=0;t<40;t+=.033){qzStep(q,.033,{v:FLY_V*.7});assert.ok(Math.hypot(q.x-LIFEP.x,q.y-LIFEP.y)>5.9)}}
  const T=[addProp({k:'tree',ts:'anc',x:S[0]+.5,y:S[1]+.5,v:0,ph:0,hp:10,sh:0,rg:0,chH:126})];
  for(const v of[FLY_V,FLAP_V])for(const p of T.slice(0,8))for(let i=0;i<4;i++){const A=i*PI/2+.3,q=fly(p.x-Math.cos(A)*18,p.y-Math.sin(A)*18,A,v);if(q.x<4||q.y<4||q.x>N-4||q.y>N-4)continue;let a0=q.alt;for(let t=0;t<18/v;t+=.033){qzStep(q,.033,{a:A,v});assert.ok(Math.abs(q.alt-a0)<46*.033+.01);a0=q.alt;const d=Math.hypot(q.x-p.x,q.y-p.y);if(d<1.7)assert.ok(q.alt>124,'over the ancient tree: '+q.alt+' at '+d+' v '+v)}}
  {const q=fly(S[0],S[1],0,FLY_V);q.alt=130;q.skT=99;q.sky=0;for(let t=0;t<9;t+=.033)qzStep(q,.033,{v:FLY_V});assert.ok(Math.abs(q.alt-FLY_H)<4,'down again '+q.alt)}
  for(const p of T)delProp(p);
  /* the pterodactyls, low as they fly, go round the volcano */{const g=svDino({k:'ptero',x:VOLC.x+VR+3,y:VOLC.y,a:PI,hp:20,g:9,hun:0,f:{alt:60,cruise:60,cx:VOLC.x,cy:VOLC.y,cr:4}});g.wx=VOLC.x;g.wy=VOLC.y;g.st='soar';g.cd=g.pt=g.wt=999;let mn=99;for(let k=0;k<1200;k++){g.pt=g.cd=999;updDino(g,.05);mn=Math.min(mn,Math.hypot(g.x-VOLC.x,g.y-VOLC.y))}assert.ok(mn>VR-1.1,'ptero through it '+mn+' '+VR)}
  /* the wild ones too */{const g=svDino({k:'quetz',x:LIFEP.x+14,y:LIFEP.y,a:PI,hp:50,g:9,hun:0,f:{alt:115,cruise:115,cx:LIFEP.x,cy:LIFEP.y+1,cr:9}});g.fm='gl';g.gx=LIFEP.x-20;g.gy=LIFEP.y;g.fmT=45;g.rt=g.qr=g.cd=999;P.x=S[0];P.y=S[1];let mn=99;for(let t=0;t<60;t+=.05){updQuetz(g,.05);mn=Math.min(mn,Math.hypot(g.x-LIFEP.x,g.y-LIFEP.y))}assert.ok(mn>5.9,'wild one through it '+mn)}}
 // The view: free it stays put; fixed it keeps behind you, never more than 45 degrees off once there; the stick steers.
 {calm();dinos=[];ROOKS.length=0;const d=qzAdd(NPID,'Skye',S[0]+1.4,S[1],0,false);P.qzn='Skye';mountUp(d);qzFly();d.st='soar';d.alt=FLY_H;d.lt=null;d.x=P.x=S[0];d.y=P.y=S[1];const off=()=>Math.abs(angD(yawT,-.75*PI-d.ang)),go=(n,ix,iy,f)=>{for(let i=0;i<n;i++){now+=.05;d.x=S[0];d.y=S[1];flyPlayer(.05,ix,iy,!!(ix||iy));flyYaw(.05);yaw=yawT;if(f)f(i)}};
  FLYCAM=0;yawT=yaw=2;go(40,1,0);assert.equal(yawT,2,'free: left alone');camTog();assert.equal(FLYCAM,1);
  go(80,0,-1);assert.ok(off()<.12,'behind '+off());{const[x,y]=v2w(-1/8,-1/8);assert.ok(Math.abs(angD(Math.atan2(y,x),d.ang))<.13,'up the screen is ahead')}
  const a0=d.ang;go(100,0,-1);assert.ok(Math.abs(angD(d.ang,a0))<.01,'straight on');go(60,.1,-1);assert.ok(Math.abs(angD(d.ang,a0))<.01,'a thumb a little off is still straight');
  let mx=0,turned=0,pa=d.ang;const turn6=(x,y)=>{mx=turned=0;pa=d.ang;go(120,x,y,()=>{mx=Math.max(mx,off());turned+=angD(d.ang,pa);pa=d.ang});return turned};
  const soft=turn6(.5,-1);go(60,0,-1);const hard=turn6(1,0);assert.ok(mx>.5&&mx<PI/4+.25,'swings a little '+mx);assert.ok(Math.abs(hard)>5&&Math.abs(hard)<9&&Math.abs(soft)<Math.abs(hard)*.6&&soft*hard>0,'harder further over '+[soft,hard]);assert.ok(turn6(-1,0)*hard<0);turn6(1,0);
  {const v0=v2w(1/16,-1/16),r=Math.atan2(v0[1],v0[0]);const s0=Math.sign(turned);assert.equal(Math.sign(angD(r,-.75*PI-yaw)),s0,'right on the stick is right on screen')}
  go(20,0,0);const a1=d.ang;go(80,0,0);assert.ok(Math.abs(angD(d.ang,a1))<.01,'let go, it holds its direction');assert.ok(off()<.12,'eases back '+off());go(300,0,0);assert.ok(Math.abs(angD(d.ang,a1))<.01,'however long');
  yawDrag={id:1,x:0};yawT+=2;go(60,0,-1);assert.ok(off()<PI/4+.05&&off()>.6,'dragged, held at the edge '+off());yawDrag=null;
  /* free, the stick still points where to go on screen; let go, straight on too */camTog();yaw=yawT=1;d.ang=.4;d.tw=0;go(200,0,0);assert.ok(Math.abs(angD(d.ang,.4))<.01,'free: straight on');go(80,1,0);{const[x,y]=v2w(1/16,-1/16);assert.ok(Math.abs(angD(Math.atan2(y,x),d.ang))<.05&&yawT===1,'free as before')}camTog();
  d.st='descend';d.ld={x:S[0],y:S[1],dx:0,dy:0,a:d.ang,s:1,r:QZ_R,cx:S[0],cy:S[1],v:5,w:1.2,len:9,T:3,t:0,h:60};const y1=yawT;flyYaw(.05);assert.equal(yawT,y1,'still, coming in');camTog();assert.equal(FLYCAM,0);P.fly=0;P.mnt=0;camTog();assert.equal(FLYCAM,0,'only riding');yaw=yawT=0}
 // The edge of the world turns it back at the angle it came, whatever the stick or the wings are doing, and never lets it stick there.
 {calm();dinos=[];ROOKS.length=0;const V=VOLC,L=LIFEP;VOLC=LIFEP=null;P.qzn='Skye';const d=qzAdd(NPID,'Skye',S[0]+1.4,S[1],0,false);mountUp(d);qzFly();const M=N/2,at=(x,y,a)=>{d.st='soar';d.alt=FLY_H;d.lt=null;d.tw=0;d.edA=null;P.x=d.x=x;P.y=d.y=y;d.ang=P.ang=a;P.gaT=0;P.sta=100;P.ex=false};
  for(const FC of[0,1])for(const fl of[0,1])for(const[x,y,a,w]of[[20,M,PI-.6,.6],[N-20,M,.5,PI-.5],[M,20,-1.1,1.1],[M,N-20,1.9,-1.9],[20,M,PI,0],[22,22,-PI*.75,PI/4]]){FLYCAM=FC;at(x,y,a);yaw=yawT=0;let mn=99;for(let i=0;i<220;i++){now+=.04;keys.ShiftLeft=!!fl;P.sta=100;const ox=d.x,oy=d.y;flyPlayer(.04,0,0,false);assert.ok(Math.hypot(d.x-ox,d.y-oy)>.1,'never stuck '+[x,y,a,i]);mn=Math.min(mn,d.x,d.y,N-d.x,N-d.y)}keys.ShiftLeft=false;assert.ok(mn>2.2,'off the edge '+[mn,x,y,a,fl]);assert.ok(Math.abs(angD(d.ang,w))<.2,'bounced '+[x,y,a,d.ang,w])}
  FLYCAM=0;at(20,M,PI);yaw=yawT=0;const w=[-1,0];let bk=0;for(let i=0;i<300;i++){now+=.04;const q=v2w(1,0);let b=null,bd=-9;for(let k=0;k<32;k++){const ix=Math.cos(k*TAU/32),iy=Math.sin(k*TAU/32),v=v2w(ix/16+iy/8,iy/8-ix/16),c=-v[0]/Math.hypot(...v);if(c>bd){bd=c;b=[ix,iy]}}flyPlayer(.04,...b,true);if(Math.cos(d.ang)>.9)bk=1;assert.ok(d.x>2.2)}assert.ok(bk,'turned back though pushed on');
  VOLC=V;LIFEP=L;P.fly=0;P.mnt=0;FLYCAM=0}
 // The same view on every animal you ride: behind you, the stick steering; stopped, you can look about; free, as before.
 for(const k of['para','trike','pachyrhino','mammoth','quetz']){calm();dinos=[];ROOKS.length=0;P.qzn=null;const d=k==='quetz'?qzAdd(NPID,'Skye',S[0]+1.4,S[1],0,false):addBig(k,S[0]+1.4,S[1],NPID,{sad:1,age:1,baby:false,mode:'wait'});if(k!=='quetz'){d.baby=false;d.age=1;d.sad=1;paraSet(d)}mountUp(d);assert.ok(P.mnt&&!P.fly,k);
  const off=()=>Math.abs(angD(yawT,-.75*PI-P.ang)),go=(n,x,y,f)=>{for(let i=0;i<n;i++){now+=.05;frameNo++;[P.x,P.y]=S;P.chg=0;joy.on=!!(x||y);joy.x=x;joy.y=y;updPlayer(.05);flyYaw(.05);yaw=yawT;rideTick(.05);if(f)f()}joy.on=false};
  FLYCAM=1;yaw=yawT=2;P.ang=.5;go(20,0,0);assert.equal(yawT,2,'standing, it stays');go(90,0,-1);assert.ok(Math.abs(angD(P.ang,.5))<.03,k+' straight on '+P.ang);assert.ok(off()<.1,'behind '+off());
  const turned=(n,x,y)=>{let t=0,a=P.ang,m=0;go(n,x,y,()=>{t+=angD(P.ang,a);a=P.ang;m=Math.max(m,off())});return[t,m]};const[a,m]=turned(60,.6,-1),[b,m2]=turned(60,1,0),[c]=turned(60,-1,0);assert.ok(a*b>0&&b*c<0&&Math.abs(a)<Math.abs(b)*.7,'steers '+[a,b,c]);assert.ok(Math.abs(b)>4&&Math.abs(b)<8&&m2>.4&&m2<PI/4+.35,'swings '+m2);
  {const w=v2w(1/16,-1/16);assert.equal(Math.sign(angD(Math.atan2(w[1],w[0]),-.75*PI-yaw)),Math.sign(b),'right is right')}
  {const[t]=turned(30,0,1);assert.ok(Math.abs(t)>2.6,'back, it comes about '+t)}
  go(5,0,0);const y0=yawT;yawT+=2;go(40,0,0);assert.ok(Math.abs(yawT-y0-2)<1e-9,'look about');
  FLYCAM=0;yaw=yawT=1;go(40,1,0);{const w=v2w(1/16,-1/16);assert.ok(Math.abs(angD(Math.atan2(w[1],w[0]),P.ang))<.05&&yawT===1,'free as before')}yaw=yawT=0;P.mnt=0}
 // The stick holds a line: a thumb a little off straight doesn't wander, straightening up straightens you, and the view gets back behind.
 for(const k of['trike','quetz']){calm();dinos=[];ROOKS.length=0;P.qzn=null;const d=k==='quetz'?qzAdd(NPID,'Skye',S[0]+1.4,S[1],0,false):addBig(k,S[0]+1.4,S[1],NPID,{sad:1,age:1,baby:false,mode:'wait'});if(k!=='quetz'){d.baby=false;d.age=1;d.sad=1;paraSet(d)}mountUp(d);if(k==='quetz'){qzFly();d.st='soar';d.alt=66;d.lt=null}
  const H=()=>k==='quetz'?d.ang:P.ang,go=(n,x,y)=>{const a=H();for(let i=0;i<n;i++){now+=1/60;frameNo++;P.x=d.x=S[0];P.y=d.y=S[1];P.chg=0;joy.on=!!(x||y);joy.x=x;joy.y=y;updPlayer(1/60);flyYaw(1/60);yaw=yawT;rideTick(1/60)}joy.on=false;return angD(H(),a)*180/PI},lean=(o,m=1)=>[Math.sin(o*PI/180)*m,-Math.cos(o*PI/180)*m];
  FLYCAM=1;yaw=yawT=0;P.ang=d.ang=0;P.fcA=null;go(300,0,-1);
  assert.ok(Math.abs(go(180,...lean(15)))<.5,k+' 15 off is straight');go(60,0,-1);{const t=Math.abs(go(180,...lean(20)));assert.ok(t>.5&&t<16,k+' a slight lean, a slight turn '+t)}go(60,0,-1);
  {const t=Math.abs(go(60,...lean(45))),u=Math.abs(go(60,...lean(90)));assert.ok(t>8&&u>t*2,k+' harder over, harder round '+[t,u])}
  const o=Math.abs(go(60,0,-1)),v=Math.abs(angD(yawT,-.75*PI-H()))*180/PI;assert.ok(o<7,k+' straightens up '+o);assert.ok(v<6,k+' the view behind '+v);
  {const w=Math.abs(go(30,...lean(90,.25)));go(60,0,-1);assert.ok(w<Math.abs(go(30,...lean(90)))*.6,k+' a small push steers less')}
  P.mnt=0;P.fly=0;FLYCAM=0;yaw=yawT=0}
 // Flying over cliff edges, up or off, the camera glides: it never jumps with the ground underneath.
 {calm();dinos=[];const E=[];for(let y=20;y<N-20&&E.length<12;y+=3)for(let x=30;x<N-30;x++)if(T[y*N+x]&&gz(x+1,y)-gz(x-.2,y)>36){E.push([x,y]);break}assert.ok(E.length>3,'cliffs');P.mnt=5;P.fly=1;rdt=1/60;
  for(const cam of[0,1])for(const s of[1,-1])for(const[x,y]of E){const d=qzAdd(NPID,'Skye',x-16*s,y+.3,s>0?0:PI,false);d.st='soar';d.alt=66;dinos=[d];P.mtid=d.tid;assert.equal(mountOf(P),d);FLYCAM=FCB=cam;let q=null;
   for(let i=0;i<340;i++){d.x+=s*FLY_V/60;P.x=d.x;P.y=d.y;flyBase(d,1/60);const t=gz(P.x,P.y)+flyCam();if(q!=null)assert.ok(Math.abs(t-q)<1.6,'the camera jumps '+(t-q));q=t}
   /* and it comes down to the ground itself */d.alt=0;for(let i=0;i<200;i++)flyCam();assert.ok(Math.abs(flyCam())<.01)}
  P.mnt=P.fly=0;P.mtid=null;FLYCAM=FCB=FCZ=0;dinos=[]}
 // A thermal vent or an erupting geyser burns you on the ground, not in the air over it. And they come in all six shapes, each always the same.
 {NET.role=null;PL=[P];calm();[P.x,P.y]=S;const d=qzAdd(NPID,'Skye',S[0],S[1],0,false);P.mnt=5;P.mtid=d.tid;P.hop=0;P.fly=1;d.st='soar';d.alt=66;const L=[],H0=hurtP,by=[];hurtP=(n,c)=>{by.push(c);return H0(n,c)};
  for(let i=-6;i<=6;i++)for(const gy of[0,1])L.push(addProp({k:'therm',x:S[0]+i,y:S[1]+gy*.6,v:0,sz:1.4,ph:1,ang:0,sh:0,rg:0,...(gy?{gy:1,er:5}:{})}));
  P.hp=100;P.burnT=0;tick(40,1,0);assert.ok(P.fly&&!by.includes('burn')&&!by.includes('scald')&&!(P.burnT>0),'burned in the air '+by);P.fly=0;P.mnt=0;dinos=[];[P.x,P.y]=S;P.iv=0;updPlayer(.05);assert.ok((by.includes('burn')||by.includes('scald'))&&P.burnT>0,'burned on the ground');for(const p of L)delProp(p);hurtP=H0;
  const seen=new Set();for(let i=0;i<300;i++){const p={v:R()*3|0,ph:R()*9},n=thermV(p);assert.ok(n>=0&&n<THERM_N&&n===thermV({...p}));seen.add(n)}assert.equal(seen.size,THERM_N)}
 console.log('PASS quetzalcoatlus: flute, flying, landing, sending away, hunters, storms, saving and co-op');
}
`);
