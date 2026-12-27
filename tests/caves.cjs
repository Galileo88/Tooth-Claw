/* Run with node tests/caves.cjs. The cave: every world gets one, the same each time; its rooms join up; in and out; the bear
   sleeps till you wake it; crystals and the lamp; saving; and nobody outside sees it or can reach it. */
require('./game-fixture.cjs')(`
{
 state='play';P.alive=true;P.wake=0;parts=[];texts=[];dinos=[];drops=[];carcs=[];nests=[];PL=[P];MEP=P;for(const k of Object.keys(NAMES))ICO[k]={u:'',w:8,h:8};for(const k of Object.keys(SP))SPR[k]??={};const said=[];
 toast=s=>said.push(s);vox=()=>1;sfx=sfxAt=()=>0;fadeTo=()=>{};WSET.dmg='normal';WSET.needs=0;now=1000;P.slots=['hand',...Array(7).fill(null)];P.bag=Array(16).fill(null);P.sel=0;
 dayN=1;clk=phaseClk(.4);time=clkPhase(clk);
 const before=props.length,T0=T.slice();svBase();caveGen(null);assert.ok(CV,'every world has one');const n0=props.length;
 /* the island's own things keep their numbers, and nothing but empty sea was used */
 for(let i=0;i<before;i++)assert.equal(props[i]._i,i);for(let k=0;k<N*N;k++)if(T[k]!==T0[k]){assert.equal(T0[k],0);assert.equal(T[k],CVT)}
 const shape=()=>JSON.stringify([CV.x0,CV.y0,CV.m,CV.rooms,props.slice(before).map(p=>[p.k,p.x,p.y])]),s1=shape();
 /* its mouth: on the main island, clear ground in front, and you can walk up to it */
 {const f=[CV.m[0]+Math.cos(CVA)*1.95,CV.m[1]+Math.sin(CVA)*1.95];assert.equal(islOf(...CV.m),0);assert.ok(canStand(...f,.22));[P.x,P.y]=f;assert.equal(iTarget().label,'Go into the cave')}
 /* the rooms join up: from the way in you can walk to every one, the bear could follow, and each crystal can be reached */
 {const st=[CV.inn],seen=new Set(),key=(x,y)=>Math.round(x*4)*10000+Math.round(y*4);while(st.length){const[x,y]=st.pop(),k=key(x,y);if(seen.has(k)||!canStand(x,y,.3))continue;seen.add(k);for(const[u,v]of[[.25,0],[-.25,0],[0,.25],[0,-.25]])st.push([x+u,y+v])}
  const near0=(x,y,q)=>{for(let u=-q;u<=q;u+=.25)for(let v=-q;v<=q;v+=.25)if(Math.hypot(u,v)<=q&&seen.has(key(x+u,y+v)))return true;return false};for(const q of CV.rooms)assert.ok(near0(q[0],q[1],.5),'a room is cut off');assert.equal(CV.cr.length,4);for(const p of CV.cr)assert.ok(near0(p.x,p.y,1.1),'a crystal is out of reach');assert.ok(CV.pics.length>0)}
 /* from outside: sea. A raft can't sail in, nothing lands there */
 assert.equal(gz(...CV.den),-CLIFF);CV.on=true;assert.equal(gz(...CV.den),0);CV.on=false;P.riding=1;assert.ok(!pOk(...CV.den));P.riding=0;assert.ok(qzNo(...CV.den));
 /* in: the screen goes dark, you're moved; your pet waits, and comes along again when you're out */
 const run=s=>{for(let t=0;t<s;t+=.05){now+=.05;frameNo++;updPlayer(.05)}},pet=addTame(P.x+1,P.y,{mode:'follow',own:NPID});pet.tid=77;pet.nm='Pip';caveGo();assert.ok(!inCv(P));actQ=useQ=true;run(1.2);assert.ok(inCv(P)&&!(P.cvT>0));assert.equal(pet.mode,'wait');assert.ok(!P.mnt);
 const o=svPlayer();assert.ok(!inCv(o)&&Math.hypot(o.x-CV.m[0],o.y-CV.m[1])<3,'saved at its mouth');assert.equal(mapAt().x,CV.m[0]);assert.ok(!spawnN());function spawnN(){const n=dinos.length;for(let i=0;i<20;i++)manage();return dinos.length-n}
 /* the bear: asleep as you walk by, awake if you run or come too close, and it goes back to sleep once you've gone */
 dinos=dinos.filter(d=>d.tame);caveTick(.05);const bear=dinos.find(d=>d.k==='bear');assert.ok(bear&&bear.st==='sleep');caveTick(.05);assert.equal(dinos.filter(d=>d.k==='bear').length,1);
 const tick=(s,x,y,mv,rn)=>{for(let t=0;t<s;t+=.05){now+=.05;if(x!=null){P.x=x;P.y=y}P.mv=mv;P.run=rn;P.iv=0;updDino(bear,.05)}};
 tick(12,CV.den[0]+3,CV.den[1],true,false);assert.equal(bear.st,'sleep','walking by at a distance');tick(4,CV.den[0]+3,CV.den[1],true,true);assert.notEqual(bear.st,'sleep','running wakes it');
 P.hp=100;tick(3,CV.den[0]+2,CV.den[1],false,false);assert.equal(bear.st,'chase');assert.ok(P.hp<100,'it bites');P.hp=100;P.alive=true;state='play';
 [P.x,P.y]=[START[0],START[1]];tick(30,null,null,false,false);assert.equal(bear.st,'sleep','and sleeps again');assert.ok(near2(bear,{x:CV.den[0],y:CV.den[1]})<.6);
 bear.stir=0;[P.x,P.y]=[CV.den[0]+1.2,CV.den[1]];tick(12,CV.den[0]+1.2,CV.den[1],false,false);assert.notEqual(bear.st,'sleep','too close for too long');bear.st='sleep';bear.stir=0;WSET.dmg='none';tick(10,CV.den[0]+1,CV.den[1],true,true);assert.equal(bear.st,'sleep','a peaceful world');WSET.dmg='normal';
 /* breaking crystal is noisy; three make the lamp */
 bear.st='sleep';bear.stir=0;{const c=CV.cr[0];P.inv.crystal=0;P.pick=1;let h=0;while(c.amt>0&&h++<9){gather(c,true,'pick');caveTick(.01)}assert.equal(P.inv.crystal,3);assert.ok(bear.stir>.2);assert.equal(solidR(c),0);assert.ok(CV.ct[0]);assert.ok(REC.find(r=>r.id==='lamp').c.crystal<=12)}
 /* it can be killed, and another moves in after some days */
 damageDino(bear,999,P.x,P.y,1);for(let i=0;i<60;i++)updDino(bear,.05);assert.ok(bear.dead);dinos=dinos.filter(d=>!d.dead);caveTick(.05);assert.ok(!dinos.some(d=>d.k==='bear'));dayN+=5;caveTick(.05);assert.ok(dinos.some(d=>d.k==='bear'));assert.equal(CV.cr[0].amt,3,'the crystals grow back');
 /* saving: only what changed in it, and it comes back the same */
 CV.cr[1].amt=1;CV.ct[1]=[1,gameDays()];const sv=JSON.parse(JSON.stringify(svMake()));assert.ok(!sv.props.add.some(p=>/^cv|cryst/.test(p.k)||p.cv||p.rs==='cryst'));assert.ok(!sv.dinos.some(d=>d.k==='bear'));assert.deepEqual(sv.cave.ct[1][0],1);
 for(const p of props.slice(before))delProp(p);assert.equal(svRemoved.size,0);T.set(T0);caveGen(sv);assert.equal(shape(),s1,'the same cave');assert.equal(CV.cr[1].amt,1);
 /* and out */
 [P.x,P.y]=[CV.exit.x,CV.exit.y];assert.equal(iTarget().label,'Go outside');caveGo();run(1.2);assert.ok(!inCv(P)&&canStand(P.x,P.y,.22));assert.equal(pet.mode,'follow');
 /* a world where something's been built on the spot gets its mouth elsewhere */
 const m0=CV.m;T.set(T0);caveGen({props:{add:[{k:'lean',x:m0[0],y:m0[1]}]}});assert.ok(CV&&Math.hypot(CV.m[0]-m0[0],CV.m[1]-m0[1])>5);
 console.log('PASS caves: made the same, joined up, in and out, the bear, crystals, saving')
}
`);
