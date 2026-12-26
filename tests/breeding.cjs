/* Run with node tests/breeding.cjs. Two grown pets of a kind, fed in one closed pen, lay up to two eggs in a nest box there: when they
   will, when they won't, resting, room, hatching, saving and co-op. */
require('./game-fixture.cjs')(`
{
 state='play';P.alive=true;P.wake=0;parts=[];texts=[];drops=[];carcs=[];nests=[];pg.fill(null);walls=[];fires=[];dinos=[];NBOXES.length=0;THERM.length=0;props=[];svBase();clk=phaseClk(.45);time=clkPhase(clk);WSET.dmg='normal';now=1000;MUC.t=-1e9;PL=[P];MEP=P;
 for(const k of Object.keys(NAMES))ICO[k]={u:'',w:8,h:8};for(const k of Object.keys(SP))SPR[k]??={};const said=[];toast=s=>said.push(s);vox=()=>1;sfx=sfxAt=()=>0;const last=()=>said.splice(0).pop();
 let S=null;for(let y=14;y<N-14&&!S;y++)out:for(let x=14;x<N-26;x++){for(let u=-3;u<=14;u++)for(let v=-3;v<=12;v++)if(!walk(x+u,y+v)||lmq(x+u,y+v)||cliffH(x+u,y+v)!==cliffH(x,y))continue out;if(eggBad({x:x+.5,y:y+.5},'cmpegg'))continue;S=[x,y];break}assert.ok(S);const[X,Y]=S;
 const w=(ax,ay,bx,by)=>addProp({k:'logw',x:(ax+bx)/2,y:(ay+by)/2,ax,ay,bx,by,d:ax===bx?0:2,v:0,hp:120,open:0,sh:0,rg:0});for(let i=0;i<8;i++){w(X+i,Y,X+i+1,Y);w(X+i,Y+8,X+i+1,Y+8);w(X,Y+i,X,Y+i+1);w(X+8,Y+i,X+8,Y+i+1)}
 P.slots=['hand',...Array(7).fill(null)];P.bag=Array(16).fill(null);P.sel=0;const mk=(k,x,y,o={})=>{const d=k==='compy'?addTame(X+x,Y+y,{mode:'stay',hx:X+4,hy:Y+4}):addBig(k,X+x,Y+y,NPID,{mode:'stay'});if(k!=='compy'){d.baby=false;d.age=1;d.sad=1;paraSet(d);d.hp=d.sp.hp}d.hs=1;d.hx=X+4;d.hy=Y+4;Object.assign(d,o);return d};
 const hold=f=>{P.inv.grain=P.inv.raw=9;P.slots[1]=f;P.sel=1},by=d=>{P.x=d.x-d.r-P.r-.2;P.y=d.y;P.mnt=0;P.cd=P.atk=P.grab=P.eat=0;P.stillT=1;P.iT=iTarget()},feed=d=>{by(d);said.length=0;useBtn();if(P.grab>0){P.grabFn();P.grab=0}},tick=s=>{for(let t=0;t<s;t+=1){now+=1;nboxTick(1)}},reset=()=>{dinos=[];for(const b of[...NBOXES])delProp(b);now+=10};
 for(const k of['trike','para','compy']){reset();const f=FEED[k],nm=k==='compy'?'compy':MOUNT[k].full;hold(f);const a=mk(k,2.5,3),b=mk(k,5.5,6),box=addProp({k:'nbox',x:X+6.5,y:Y+1.5,v:0,sh:0,rg:0});
  /* food in hand, Use feeds it; empty-handed it's Ride as ever */
  by(a);assert.equal(P.iT.label,'Feed '+a.nm);P.sel=0;by(a);assert.equal(P.iT.label,k==='compy'?a.nm:'Ride '+a.nm);P.sel=1;
  feed(a);assert.ok(a.fed&&P.inv[f]===8,k+' eats');tick(3);assert.ok(!box.inc,'one is not enough');feed(a);assert.equal(P.inv[f],8);assert.equal(last(),a.nm+' has eaten');
  feed(b);tick(2);assert.deepEqual([box.inc,boxKind(box),P.inv[f]],[2,k,7]);assert.equal(last(),'2/4 '+nm+' eggs');if(k!=='compy')assert.equal(box.own,NPID);assert.ok(!a.fed&&!b.fed&&a.layT>0&&b.layT>0);
  /* they rest a day, then can again; the young grow up to be more */
  feed(a);assert.ok(last().includes('resting'));assert.equal(P.inv[f],7);tick(2*HATCH_T+2);assert.equal(petsHere(k,P),4);assert.equal(petCount(k,P),4);tick(CYCLE*.6);assert.ok(!(a.layT>0));
  /* four on the island: no more, and no food wasted */feed(a);assert.equal(last(),petTally(k,a));assert.ok(petTally(k,a).endsWith('4/4'));assert.equal(P.inv[f],7);
  /* one gone: room for one egg */const y=dinos.find(d=>d.k===k&&d!==a&&d!==b);dinos=dinos.filter(d=>d!==y);feed(a);feed(b);tick(2);assert.equal(box.inc,1);assert.equal(petCount(k,P),4)}
 // When they won't: alone, too young, a different kind, no box, a box of another kind or full, or nowhere shut in.
 {reset();hold('grain');const a=mk('trike',2.5,3);feed(a);assert.ok(last().includes('grown mate'));const p=mk('para',5.5,3);feed(a);assert.ok(last().includes('grown mate'));const b=mk('trike',5.5,6);feed(a);assert.ok(last().includes('nest box'));assert.equal(P.inv.grain,9);const box=addProp({k:'nbox',x:X+6.5,y:Y+1.5,v:0,sh:0,rg:0});boxAdd(box,'para',1,NPID);feed(a);assert.ok(last().includes('nest box'));delProp(box);
  const c=addProp({k:'nbox',x:X+1.5,y:Y+6.5,v:0,sh:0,rg:0}),e=addProp({k:'nbox',x:X+6.5,y:Y+6.5,v:0,sh:0,rg:0});b.baby=true;b.age=.5;feed(a);assert.ok(last().includes('grown mate'));feed(b);assert.ok(last().includes('too young'));b.baby=false;b.age=1;
  /* the box that has their eggs already is filled first, and what's over goes in the other */boxAdd(e,'trike',1,NPID);boxAdd(e,'trike',2,NPID);dinos=dinos.filter(d=>d!==p);assert.equal(petRoom('trike',a),0);e.inc=0;delete e.its;delete e.ik;feed(a);feed(b);tick(2);assert.equal((c.inc|0)+(e.inc|0),2);
  a.layT=b.layT=0;hold('raw');by(a);assert.ok(!P.iT.feed,'not raw meat');hold('grain');const g=walls[0];delProp(g);now+=5;by(a);assert.ok(!P.iT.feed&&P.iT.label.startsWith('Ride'),'a hole in the fence');addProp(g);now+=5}
 // Fed, then no room by the time the other eats: they keep, and lay once there is.
 {reset();hold('grain');const a=mk('para',2.5,3),b=mk('para',5.5,6),x=addProp({k:'nbox',x:X+6.5,y:Y+1.5,v:0,sh:0,rg:0});feed(a);b.fed=1;const c=mk('para',4,4),d=mk('para',4,6);tick(3);assert.ok(!x.inc&&a.fed&&b.fed);dinos=dinos.filter(q=>q!==c&&q!==d);tick(2);assert.equal(x.inc,2)}
 // Saved: eaten and resting. Co-op: the host is asked, a friend's pets are theirs, and only their own kind and owner pair.
 {reset();hold('grain');const a=mk('para',2.5,3,{fed:1}),b=mk('para',5.5,6,{layT:300});const L=JSON.parse(JSON.stringify(svDinos().out)).map(svDino);assert.deepEqual([L[0].fed,L[1].layT],[1,300]);assert.ok(NDF.includes('fed')&&NDF.includes('layT'));
  b.layT=0;b.own='pF';a.fed=0;addProp({k:'nbox',x:X+6.5,y:Y+1.5,v:0,sh:0,rg:0});feed(a);assert.ok(last().includes('grown mate'));by(b);assert.ok(!P.iT.feed);b.own=a.own='pF';const F=Object.assign(mkP(),{remote:1,pid:'pF',alive:true,x:X+3,y:Y+3}),wc={rp:F,pid:'pF',send(){}};NET.role='host';NET.conns=[wc];PL=[P,F];a.nid=5;b.nid=6;for(const i of[5,6])netHostMsg(wc,{t:'claim',id:netId(),op:'petFeed',r:i,args:{},s:{...netMe(),inv:{grain:1}}});assert.ok(a.fed&&b.fed);tick(2);const bx=NBOXES[0];assert.deepEqual([bx.inc,bx.own],[2,'pF']);NET.role=null;NET.conns=[];PL=[P]}
 console.log('PASS breeding: feeding, laying, resting, room, hatching, saving and co-op');
}
`);
