/* Run with node tests/cliff-passages.cjs and optionally with 1006958957 xl. */
process.argv[4] ??= '4';
require('./game-fixture.cjs')(`
if(seed===1006958957&&size==='xl'){
  const nearby=CLS.filter(c=>Math.hypot(c.x-786,c.y-875.4)<1.75&&!c.side);
  assert.ok(nearby.length>=4,'the neighboring cliff survives the ramp cut');
  assert.ok(!RMP.some(r=>Math.hypot(r.x-786.9,r.y-878.3)<.5),'blocked ramp relocated or omitted');
}
if(LMV>=4)for(const r of RMP)for(const a of Object.values(r.cut||{}))
  assert.ok(Math.abs(a)<=1.21,'only the local wall was cut');
// Exercise the actual movement loop with a populated collision grid.
pg.fill(null);
{
 const x=P.x,y=P.y;
 assert.ok(CDG && pStand(x,y),'walkable spawn with cliff collisions active');
 for(const prop of [{k:'rock',amt:1},{k:'tree',hp:1},{k:'palm',hp:1},{k:'bench'}]){
  P.x=x;P.y=y;
  prop.x=x+.3;prop.y=y;
  const cell=Math.floor(y)*N+Math.floor(prop.x);
  pg[cell]=[prop];
  for(let i=0;i<5;i++)move(P,.02,0);
  assert.ok(P.x<x && Number.isFinite(P.y),prop.k+' still blocks the player');
  pg[cell]=null;
 }
 P.x=x;P.y=y;
}
let gained=0;
for(const c of CLS){
  if(c.side||c.lv)continue;
  for(const f of [.46,.5,.55,.6,.65,.7]){
    const x=c.x+c.nx*f,y=c.y+c.ny*f;
    if(canStand(x,y,.22,pOk)||edgeTopN(x,y,1.6)!=null||!pStand(x,y,0))continue;
    if(!clearCliffFoot(x,y,.22,0))continue;
    P.x=x;P.y=y;
    for(let j=0;j<24;j++)move(P,-c.nx*.05,-c.ny*.05);
    assert.ok(cliffH(P.x,P.y)<6,'no stepping up a cliff');
    gained++;break;
  }
  if(gained>=12)break;
}
assert.ok(gained>0,'flat ground recovered beside a real wall');
// Build the real geometry with the fixture's WebGL stub.
PG.cf={a:{},u:{tVN:'noise',tNT:'terrain',uN:'size'}};
PG.ground={a:{}};
TX.vn={};TX.nt={};
r3Cliffs();
const bindings=[];
gl.bindTexture=(type,tex)=>bindings.push(tex);
bindCliffTextures();
assert.equal(bindings[0],TX.vn);
assert.equal(bindings[1],TX.nt);
for(const c of CFM.ch.slice(0,5))assert.ok(cfGet(c).n>0);
console.log('PASS cliff clearance and ramp cuts',gained,seed,size);
`);

