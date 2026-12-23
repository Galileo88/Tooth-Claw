/* Run with node tests/tar-uses.cjs. Tar torches and fire arrows: unlocking, burn times, creatures set alight. */
require('./game-fixture.cjs')(`
{
 state='play';dinos=[];nests=[];carcs=[];drops=[];texts=[];parts=[];fires=[];svBase();clk=phaseClk(.5);time=clkPhase(clk);
 for(const k of Object.keys(NAMES))ICO[k]={u:'',w:8,h:8};
 const rec=id=>REC.find(r=>r.id===id);
 // Hidden until you find a tar pit yourself; a friend's tar stick isn't enough.
 LMS=[{id:'a',t:'spring',x:1,y:1,isl:0,nm:'Spring'},{id:'b',t:'tar',x:2,y:2,isl:0,nm:'Mire'}];P.lmF=[];P.made={bow:1};
 Object.assign(P.inv,{tstick:3,fiber:9,arrow:8});updInv();
 assert.ok(!recShown(rec('ttorch'))&&!recShown(rec('farrow')));assert.equal(recipeHint(rec('ttorch')),'Find a tar pit');
 lmFound(LMS[0]);assert.ok(!recShown(rec('ttorch')));
 P.made={};lmFound(LMS[1]);assert.ok(P.known.ttorch,'found the pit');assert.ok(!recShown(rec('farrow')),'no bow yet');
 P.made={bow:1};updInv();assert.ok(P.known.farrow);
 addProp({k:'bench',x:P.x+.6,y:P.y,sh:0,v:0,rg:0});
 assert.equal(craft1('ttorch'),true);assert.equal(craft1('farrow'),true);
 assert.deepEqual([P.inv.ttorch,P.inv.farrow,P.inv.tstick,P.inv.arrow],[1,4,1,4]);
 // Three times as long, in the hand and in the ground, and it does all a torch does.
 P.slots=['hand','ttorch','farrow',null,null,null,null,null];P.bag.fill(null);P.sel=1;updInv();assert.equal(P.tool,'ttorch');
 assert.equal(torchT('ttorch'),3*torchT('torch'));assert.ok(heldTorchNear(P.x,P.y,1));
 plantTorch('ttorch');const stake=fires.find(f=>f.k==='torch');assert.ok(stake&&stake.tar);assert.equal(stake.fuel,3*TORCH_FUEL);assert.equal(P.inv.ttorch,0);
 assert.ok(svProps().add.some(p=>p.k==='torch'&&p.tar===1),'saved as a tar torch');
 assert.equal(torchPickup(stake),'ttorch');assert.equal(torchPickup({...stake,fuel:0}),'wood');
 P.inv.ttorch=2;P.inv.torch=1;P.torchT=10;P.ttorchT=undefined;P.wake=0;P.slots=['hand','ttorch','farrow','torch',null,null,null,null];P.sel=1;updInv();assert.equal(P.tool,'ttorch');
 for(let i=0;i<20;i++)world(.05);assert.ok(Math.abs(P.ttorchT-449)<.2,'burns down on its own clock '+P.ttorchT);assert.equal(P.torchT,10);
 delProp(stake);pg.fill(null);/* nothing in the arrows' way */
 // Planted and taken up again, a torch keeps the time it has left, in the hand and in the ground.
 for(const id of ['torch','ttorch']){const T=torchT(id),F=TORCH_FUEL*(id==='ttorch'?3:1),tk=torchK(id),near1=(a,b,m)=>assert.ok(Math.abs(a-b)<.01,id+' '+m+' '+a+' '+b);
  const held1=(n,left)=>{P.inv[id]=n;P[tk]=left*T;updInv()},stand=()=>fires.find(f=>f.k==='torch'),total=()=>P.inv[id]?(P.inv[id]-1)*T+P[tk]:0;
  held1(1,.4);plantTorch(id);near1(stand().fuel,.4*F,'planted part burnt');assert.equal(P.inv[id],0);
  stand().fuel/=2;gather(stand());assert.equal(P.inv[id],1);near1(P[tk],.2*T,'taken up');
  // Over and over, none is gained.
  for(let i=0;i<20;i++){plantTorch(id);gather(stand())}assert.equal(P.inv[id],1);near1(P[tk],.2*T,'twenty times');
  // The rest of a stack stays whole; the part-burnt one comes back to it.
  held1(3,.5);plantTorch(id);assert.equal(P.inv[id],2);near1(P[tk],T,'the next is a new one');gather(stand());assert.equal(P.inv[id],3);near1(P[tk],.5*T,'back in the stack');
  // Two part-burnt ones: their time adds up.
  held1(2,1);plantTorch(id);stand().fuel=.7*F;P[tk]=.6*T;gather(stand());assert.equal(P.inv[id],2);near1(total(),1.3*T,'1.3 torches');
  held1(2,1);plantTorch(id);stand().fuel=.2*F;P[tk]=.3*T;const said=[],t0=toast;toast=m=>said.push(m);gather(stand());toast=t0;assert.equal(P.inv[id],1);near1(total(),.5*T,'half a torch');assert.equal(said.length,1);
  // A full pack: one whose time fits into the torch you've started is still taken; one that would make another isn't.
  {const S=P.slots,B=P.bag,sel=P.sel;const full=n=>{P.sel=0;P.slots=['hand',id,...Array(6).fill('stone')];P.bag=Array(16).fill('stone');P.inv.stone=22*STACK;held1(n,.2);assert.equal(room(id),STACK-n)};
   const put=left=>addProp({k:'torch',x:P.x+.5,y:P.y,v:0,ph:1,fuel:left*F,sh:0,rg:0,...(id==='ttorch'?{tar:1}:{})});
   const t0=toast;toast=()=>{};full(STACK);let p=put(.2);gather(p);assert.ok(!hasProp(p),'merged into a full stack');assert.equal(P.inv[id],STACK);near1(P[tk],.4*T,'its time added');
   full(STACK);p=put(.9);gather(p);assert.ok(hasProp(p),'no room for one more');assert.equal(P.inv[id],STACK);near1(P[tk],.2*T,'nothing changed');
   // The same for a friend: asked for only when it fits.
   const sent=[];NET.role='guest';NET.hc={send:m=>m.t==='claim'&&sent.push(m)};NET.claim=null;p._n='h.f';gather(p);assert.equal(sent.length,0);assert.ok(hasProp(p));
   p.fuel=.2*F;gather(p);assert.equal(sent.length,1,'claimed');assert.equal(sent[0].op,'kit');assert.ok(hasProp(p));NET.role=null;NET.claim=null;NET.hc=null;toast=t0;delProp(p);
   P.slots=S;P.bag=B;P.sel=sel;P.inv.stone=0;P.inv[id]=0;updInv()}
  // The bar under it: none on a new one, then the time left, redrawn as it burns.
  held1(2,1);P.slots=['hand',id,null,null,null,null,null,null];P.bag.fill(null);P.sel=1;P.wake=0;updInv();assert.equal(P.tool,id);assert.equal(durBar(id),'');
  world(.05);assert.match(durBar(id),/width:99%/);P[tk]=.5*T+.02;updInv();const bar=hudC.hb;world(.05);assert.notEqual(hudC.hb,bar,'redrawn');assert.match(durBar(id),/width:50%;background:#ffd25e/);
  P[tk]=.004*T;assert.match(durBar(id),/width:1%;background:#ff5a46/);P.inv[id]=0;assert.equal(durBar(id),'');P.sel=0;updInv();
  // Burnt right out it's still just the stick.
  held1(1,1);plantTorch(id);stand().fuel=0;const w0=P.inv.wood||0;gather(stand());assert.equal(P.inv.wood,w0+1);assert.equal(P.inv[id],0);
  // Co-op: the host tells a friend how much was left, and both agree.
  {const p=addProp({k:'torch',x:P.x+.5,y:P.y,v:0,ph:1,fuel:.25*F,sh:0,rg:0,_n:'h.t'+id,...(id==='ttorch'?{tar:1}:{})}),rp={...P,remote:1},gw={rp,pid:'gg',out:[],send(m){this.out.push(JSON.parse(JSON.stringify(m)))}};
   held1(1,.5);NET.role='host';NET.conns=[gw];PL=[P,rp];netWReset();const s=netMe();netHostMsg(gw,{t:'claim',id:'c'+id,op:'kit',r:p._n,args:{},s});const a=gw.out.pop();NET.role=null;PL=[P];
   assert.ok(!hasProp(p));assert.equal(a.items[id],0);near1(gw.rp.sv[tk],.75*T,'kept by the host');
   NET.role='guest';NET.hc={send(){}};NET.claim={id:'c'+id,op:'kit',p,args:{}};netReceipt(a);NET.role=null;NET.claim=null;assert.equal(P.inv[id],1);near1(P[tk],.75*T,'and by the friend')}
  P.inv[id]=0}
 // Creatures.
 const make=(k,x=P.x+3,y=P.y)=>{const d={k,dino:1,sp:SP[k],r:SP[k].r,hp:SP[k].hp,x,y,ang:0,st:'chase',hun:1,th:10,bck:9,wp:0,it:0,wind:0,bite:0,cd:0,hurt:0,mad:0,scared:0,spk:0,gt:0,guard:0,prov:0,calm:0,gu:0,side:1,g:1,wt:0,ph:0,dying:0,goal:null,tgt:null,ft:0,vx:0,vy:0,ne:0};dinos=[d];return d};
 // (well inland on level ground, so nothing runs into the sea or a cliff)
 inland:for(let y=20;y<N-20;y+=2)for(let x=20;x<N-20;x+=2){let ok=true;for(let r=0;r<=14&&ok;r+=2)for(let a=0;a<12;a++){const u=x+Math.cos(a*PI/6)*r,v=y+Math.sin(a*PI/6)*r;if(!walk(u,v)||cliffH(u,v)!==cliffH(x,y)){ok=false;break}}if(ok){P.x=x;P.y=y;break inland}}
 const fly=()=>{for(let i=0;i<40&&arrows.length;i++)arrowTick(.05)};
 // Held, they go through your bow; with the bow in hand they're left alone.
 P.bow=1;P.inv.farrow=4;P.inv.arrow=4;P.sel=2;P.slots=['hand','bow','farrow','arrow',null,null,null,null];updInv();P.sel=2;updInv();assert.equal(P.tool,'bow');
 P.ang=0;let d=make('raptor');shoot();assert.equal(P.inv.farrow,3);assert.equal(P.inv.arrow,4);
 fly();assert.equal(d.hp,SP.raptor.hp-ARROW_DMG);assert.ok(d.burn>0);assert.ok(d.scared>0);assert.equal(d.st,'wander');assert.ok(!props.some(p=>p.k==='arrow'),'burnt up');
 P.sel=1;updInv();make('raptor');shoot();assert.equal(P.inv.farrow,3);assert.equal(P.inv.arrow,3);fly();assert.ok(!dinos[0].burn);
 P.inv.arrow=0;const said=[];const t0=toast;toast=m=>said.push(m);shoot();assert.equal(P.inv.farrow,3);assert.match(said.pop(),/Hold your fire arrows/);
 P.bow=0;P.slots[2]='farrow';P.sel=2;shoot();assert.match(said.pop(),/need a bow/);toast=t0;P.bow=1;
 // With a hunter in range they come before whatever you're standing by, as the bow does; not without a bow.
 {const k=make('raptor',P.x+4);P.inv.farrow=4;P.slots=['hand','bow','farrow',null,null,null,null,null];P.sel=1;updInv();assert.ok(fightNow());P.sel=2;updInv();assert.equal(held(),'farrow');assert.ok(fightNow());
  k.x=P.x+9;assert.ok(!fightNow());k.x=P.x+4;P.bow=0;assert.ok(!fightNow());P.bow=1}
 // It runs from you, burns for its time, and loses interest afterwards.
 d=make('rex');ignite(d);const q0=Math.hypot(d.x-P.x,d.y-P.y),hp=d.hp;
 for(let t=0;t<BURN_T+1;t+=.05){now+=.05;if(d.burn>0)burnTick(d,.05);updDino(d,.05);assert.notEqual(d.st,'chase')}
 assert.equal(hp-d.hp,BURN_T*BURN_DMG);assert.ok(!(d.burn>0));assert.ok(Math.hypot(d.x-P.x,d.y-P.y)>q0+2,'it got away from you');assert.ok(d.bored>0);
 // All of it lands whatever the frame rate, called just as world() does (only while it burns).
 for(const dt of [1/240,1/144,1/120,1/60,1/50,1/30,.05,.1,.4,1.5]){const e=make('rex'),h=e.hp;ignite(e);let t=0;for(;e.burn>0&&t<9;t+=dt)burnTick(e,dt);
  assert.equal(h-e.hp,BURN_T*BURN_DMG,'full burn at 1/'+(1/dt).toFixed(1));assert.ok(t>=BURN_T-.01&&t<BURN_T+dt+.05,'for its time '+t)}
 // A second one starts the clock again instead of adding up. Water puts it out; pets and sea creatures don't catch.
 ignite(d);burnTick(d,.75);ignite(d);assert.equal(d.burnN,BURN_T);assert.ok(d.burn>4.2&&d.burn<=BURN_T);
 {const h=d.hp;for(let i=0;i<8;i++){burnTick(d,.75);ignite(d)}assert.equal(h-d.hp,6*BURN_DMG,'shot again and again, it still burns every second')}
 // Taken over from a host who left, only the time left is known.
 {const e=make('rex'),h=e.hp;e.burn=2.4;for(let t=0;e.burn>0&&t<9;t+=.05)burnTick(e,.05);assert.equal(h-e.hp,3*BURN_DMG);d=make('rex')}
 const wet=(()=>{for(let i=0;i<N*N;i++)if(!T[i]){const x=i%N+.5,y=(i/N|0)+.5;if(!land(x,y))return[x,y]}})();
 [d.x,d.y]=wet;burnTick(d,.05);assert.equal(d.burn,0);ignite(d);assert.equal(d.burn,0,'nor does it light in the water');
 d=make('compy');d.tame=1;ignite(d);assert.ok(!d.burn);d=make('krono');ignite(d);assert.ok(!d.burn);
 // The fire can finish it: your kill.
 d=make('raptor');d.hp=2;ignite(d);let kills=0;const fk=jrKill;jrKill=()=>kills++;for(let i=0;i<30&&!d.dying;i++)burnTick(d,.05);assert.ok(d.dying>0);assert.equal(kills,1);assert.ok(!d.burn);jrKill=fk;
 // Co-op: a friend's arrow is reported to the host, who sets it alight; the kill is reported back.
 d=make('raptor');d.mir=1;d.nid=7;const sent=[];NET.role='guest';NET.hc={send:m=>sent.push(m)};setAlight(d);assert.equal(sent[0].t,'ig');assert.equal(sent[0].i,7);
 NET.role='host';d=make('raptor');d.nid=7;d.hp=2;const w={out:[],rp:{...P,x:P.x+9,remote:1},send(m){this.out.push(m)}};
 withP(w.rp,()=>ignite(d,w));assert.equal(d.fx,w.rp.x);assert.ok(netDSnap(d).burn>0,'friends see the flames');
 for(let i=0;i<30&&!d.dying;i++)burnTick(d,.05);assert.ok(d.dying>0);assert.deepEqual(w.out.map(m=>m.t),['kill']);NET.role=null;
 console.log('PASS tar pit recipes, torch times kept when planted and taken up, saving, fire arrows, burning, water, pets and co-op kills');
}
`);
