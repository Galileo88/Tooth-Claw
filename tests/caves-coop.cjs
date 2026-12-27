/* Run with node tests/caves-coop.cjs. The cave with a friend: they're down there while you're outside. Their cave is made from your world
   and matches yours; the bear wakes for them, their mining reaches your world and is heard, and crystals grow back for both. Transport is
   offline; each packet is cloned. */
require('./game-fixture.cjs')(`
{
 state='play';P.alive=true;P.wake=0;parts=[];texts=[];drops=[];carcs=[];nests=[];dinos=[];svBase();const T0=T.slice();caveGen(null);dayN=1;clk=phaseClk(.4);time=clkPhase(clk);now=1000;WSET.dmg='normal';for(const k of Object.keys(NAMES))ICO[k]={u:'',w:8,h:8};for(const k of Object.keys(SP))SPR[k]??={};vox=()=>1;sfx=sfxAt=()=>0;
 const clone=x=>JSON.parse(JSON.stringify(x)),F=Object.assign(mkP(),{x:CV.cr[0].x,y:CV.cr[0].y,remote:1,pid:'ga',alive:true}),a={rp:F,pid:'ga',out:[],send(m){this.out.push(clone(m))}};
 NET.role='host';NET.conns=[a];MEP=P;PL=[P,F];netWReset();[P.x,P.y]=[CV.m[0]+Math.cos(CVA)*3,CV.m[1]+Math.sin(CVA)*3];assert.ok(!inCv(P)&&inCv(F));
 /* the bear's there for them, asleep, and they get its pose */
 caveTick(.05);const bear=dinos.find(d=>d.k==='bear');assert.ok(bear);bearTick(bear,.05);const w=clone(netDSnap(bear));assert.equal(w.st,'sleep');assert.ok(w.zz>.9);
 /* they mine: it comes over as a change to the rock. It's kept for the save, and the bear stirs */
 const G=CV.cr[0],ref=netRef(G);assert.equal(netLookup(ref),G);assert.equal(typeof ref,'string');const rec=clone(netRec(G));rec.amt=2;netHostMsg(a,{t:'w',c:[[ref,rec]],a:[],g:[],s:{inv:{}}});assert.equal(G.amt,2,'mined here too');
 const st=bear.stir||0;caveTick(.05);assert.ok(bear.stir>st+.2,'heard');assert.equal(CV.ct[0][0],2);assert.equal(svMake().cave.ct[0]?.[0],2,'and kept');
 /* it goes for them, not for you outside; the bite is theirs */
 bear.stir=1.2;let hits=0,h0=P.hp;for(let i=0;i<900&&!hits;i++){bearTick(bear,.05);hits=a.out.filter(m=>m.t==='hit').length}assert.ok(hits,'the friend is bitten');assert.equal(P.hp,h0);assert.equal(w.i,bear.nid);
 /* it grows back, and they're told */
 dayN+=5;clk+=5*(phaseClk(.99)-phaseClk(0))*1.2;NET.wq.c.clear();G.amt=0;CV.ct[0]=[0,-9];caveTick(.05);assert.equal(G.amt,3);assert.ok(NET.wq.c.has(ref),'told');
 /* the friend's own: the same cave from the world they're sent */
 const shape=()=>JSON.stringify([CV.x0,CV.y0,CV.m,CV.rooms,props.filter(p=>p.cv).map(p=>[p._n,p.k,p.x.toFixed(2),p.y.toFixed(2)].join()).sort()]),s1=shape(),sv=clone(svMake());for(const p of props.filter(p=>p.cv))delProp(p);T.set(T0);caveGen(sv);assert.equal(shape(),s1);
 NET.role='guest';caveTick(.05);assert.equal(dinos.filter(d=>d.k==='bear').length,1,'only the host brings bears');
 console.log('PASS caves with a friend: same cave, the bear, mining and growing back')
}
`);
