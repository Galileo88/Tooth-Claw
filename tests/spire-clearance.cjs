/* Run with node tests/spire-clearance.cjs [seed] [size]. */
require('./game-fixture.cjs')(`
{
  const [a,f,n]=FRC[0];
  MD.rex=SPR.rex=model([d=>bigM(eatBend((a,f,n,d)=>theroM(SPC.rex,a,f,n,d)),SZ.rex)(a,f,n,d)]);
  const d={k:'rex',dino:1,sp:SP.rex,r:SP.rex.r,ang:0},foot=fpOf(d);
  assert.ok(SVINES.length&&foot.F>d.r&&foot.B>d.r);
  for(const {spire:p} of SVINES){
    for(const angle of [0,PI/4,PI/2,PI]){
      const x=p.x-Math.cos(angle)*(foot.F+.4),y=p.y-Math.sin(angle)*(foot.F+.4);
      assert.ok(bodyClr(d,x,y,angle)<0,'head blocked');
      assert.ok(bodyClr(d,p.x+Math.cos(angle)*(foot.B+.4),p.y+Math.sin(angle)*(foot.B+.4),angle)<0,'tail blocked');
    }
  }
  // Isolate the column from cliff edges and other obstacles.
  CDG=null;PHG=null;T.fill(2);NEAR.fill(0);pg.fill(null);dinos=[];gid=0;
  const p=SVINES[0].spire;
  assert.equal(spawnGroup('rex',1,0,[p.x,p.y]),false);
  d.x=p.x-foot.F-2;d.y=p.y;
  assert.ok(bodyClr(d,d.x,d.y,0)>0);
  assert.equal(cliffClear(d,p.x+foot.B+2,p.y),false,'long shove');
  for(let i=0;i<60;i++)move(d,.05,0);
  assert.ok(d.x>p.x-foot.F-2&&d.x<=p.x-foot.F-.8,'stopped before stone');
  d.x=p.x-foot.F-.4;
  for(let i=0;i<12;i++)unwedge(d);
  assert.ok(bodyClr(d,d.x,d.y,d.ang)>=0,'recover an overlapping save');
  d.x=p.x-foot.F-.4;d.y=p.y;d.ang=PI/2;
  for(let i=0;i<90;i++){
    turn(d,0,1/60,2);
    assert.ok(bodyClr(d,d.x,d.y,d.ang)>=0,'safe turn');
  }
  const apex={...d,bsz:1.22};
  assert.ok(bodyClr(apex,p.x-foot.F-1,p.y,0)<0,'larger apex head');
  const mother={k:'para',x:p.x-1.8,y:p.y,ang:PI/2,r:SP.para.r};
  for(let i=0;i<40;i++){
    const calf=addBaby(mother,0);
    assert.ok(bodyClr(calf,calf.x,calf.y,calf.ang)>=0,'calf beside spire');
  }
  console.log('PASS',SVINES.length,'spires, rex movement, turning, spawning and recovery');
}
`);
