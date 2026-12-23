/* Run with node tests/ramps.cjs. Exercise the generated terrain and actual body footprints. */
require('./game-fixture.cjs')(`
{
  parts=[];texts=[];
  const [a,f,n]=FRC[0];
  for(const k of ['compy','raptor','imperobator','rex']){
    const make=eatBend((a,f,n,d)=>theroM(SPC[k],a,f,n,d));
    MD[k]=SPR[k]=model([d=>(k==='rex'?bigM(make,SZ.rex):make)(a,f,n,d)]);
  }
  const bodies={spino:eatBend(spinoM),bronto:brontoM,mammoth:bigM(mammothM,SZ.mammoth),
    pachyrhino:bigM((a,f,n,d)=>trikeM(a,f,n,d,0,1),SZ.pachyrhino),
    saber:eatFix(catM),aurochs:aurochsM,trike:bigM(trikeM,SZ.trike),stego:stegoM};
  for(const [k,make] of Object.entries(bodies))MD[k]=SPR[k]=model([d=>make(a,f,n,d)]);
  const animal=k=>({k,dino:1,sp:SP[k],r:SP[k].r});
  // Choose an open ramp long enough for the rex's entire head and tail.
  const r=RMP.find(r=>{
    const d=animal('rex');
    for(let i=-34;i<=40;i++){
      const x=r.x+r.nx*i/10,y=r.y+r.ny*i/10;
      if(!canStand(x,y,d.r)||!onRampFloor(r,x,y,cliffH(x,y)))return false;
      for(const sign of [-1,1])if(bodyClr(d,x,y,Math.atan2(sign*r.ny,sign*r.nx))<.02)return false;
    }
    return true
  });
  assert.ok(r,'open ramp');
  const at=t=>[r.x+r.nx*t,r.y+r.ny*t];
  // Isolate terrain movement from props outside the ramp and Apex Island boundaries.
  pg.fill(null);CRT=null;
  for(const k of ['compy','raptor','imperobator','saber','aurochs','trike','stego','rex','spino','bronto','mammoth','pachyrhino'])for(const sign of [-1,1]){
    const d=animal(k);d.ang=Math.atan2(sign*r.ny,sign*r.nx);
    [d.x,d.y]=at(sign===1?-3:3.6);
    [P.x,P.y]=at(sign===1?3.6:-3);
    if(sign<0&&['bronto','rex','spino','mammoth','pachyrhino'].includes(k)){
      assert.ok(!wGo(d,P.x,P.y,'go',1),k+' avoids uphill trips');
      assert.ok(!clearLine(d.x,d.y,P.x,P.y,d.r,true,d));
      for(let i=0;i<66;i++)move(d,-r.nx*.1,-r.ny*.1);
      assert.ok(cliffH(d.x,d.y)<1,k+' stayed below');
      continue;
    }
    steer(d);
    assert.equal(d.los,false,k+' no sideways flanking on the slope');
    for(let i=0;i<66;i++)move(d,sign*r.nx*.1,sign*r.ny*.1);
    assert.ok(Math.hypot(d.x-P.x,d.y-P.y)<.2,k+' crossed the ramp '+sign);
  }
  // Exercise the path search itself, even when direct movement would skip it.
  navUpdate(Math.floor(P.y)*N+Math.floor(P.x));
  for(const k of ['trike','stego','aurochs','rex','raptor']){
    const walker=animal(k);
    [walker.x,walker.y]=at(3.6);
    const path=tilePath(walker,...at(-3));
    if(k==='rex')assert.ok(!path||path.every(([x,y])=>cliffH(x,y)<1),'no uphill route');
    else assert.ok(path&&Math.hypot(path.at(-1)[0]-at(-3)[0],path.at(-1)[1]-at(-3)[1])<.01,k+' found a ramp route');
  }
  state='play';P.alive=true;drops=[];dinos=[];carcs=[];
  [P.x,P.y]=at(-3);
  for(let i=0;P.wake>0&&i<600;i++)updPlayer(.016);
  const startX=P.x,startY=P.y;
  keys.KeyD=true;
  for(let i=0;i<8;i++)updPlayer(.016);
  keys.KeyD=false;
  assert.ok(Math.hypot(P.x-startX,P.y-startY)>.05,'player moves after pathfinding');
  [P.x,P.y]=at(-3);
  const chaser={...animal('rex'),ang:Math.atan2(-r.ny,-r.nx),st:'chase',hun:1,
    hp:SP.rex.hp,th:10,bck:1,wp:0,it:0,wind:0,bite:0,cd:0,hurt:0,mad:0,scared:0,spk:0,
    gt:0,guard:0,prov:0,calm:0,gu:0,side:1};
  [chaser.x,chaser.y]=at(3.6);
  dinos=[chaser];
  updDino(chaser,.05);
  assert.equal(chaser.st,'wander','forgets you at once');
  for(let i=0;i<50;i++)updDino(chaser,.05);
  assert.equal(chaser.st,'wander');
  assert.ok(!canTake(chaser,{...animal('trike'),x:P.x,y:P.y}));
  const h=CTH*r.lv;
  assert.ok(followsRamp(...at(2.4),h,...at(-1.6),h+CTH));
  assert.ok(!followsRamp(...at(2.4),h,...at(1.8),h+CTH),'abrupt height jump');
  assert.ok(!followsRamp(...at(2.4),h,r.x-r.ny*2,r.y+r.nx*2,h+CTH),'side wall');
  const d=animal('rex');
  d.ang=Math.atan2(-r.ny,-r.nx);
  assert.ok(bodyClr(d,r.x,r.y,d.ang)>=0);
  RMPB.clear();
  assert.ok(bodyClr(d,r.x,r.y,d.ang)<0,'unmarked cliff still blocks a long body');
  console.log('PASS route searches, player movement, uphill and downhill, flanking, cliff and side-wall guards');
}
`);
