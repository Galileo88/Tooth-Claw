/* Capture the model and height submitted to the renderer at each harvest step. */
require('./game-fixture.cjs')(`
{
  carcs=[];parts=[];
  MD.bones={rad:10};
  let drawn;
  snapW=w=>w;
  shadow=()=>{};
  pushM=(md,fa,fb,t,w)=>{drawn={md,height:w[1]}};
  const check=(c,model,h)=>{
    drawn=null;carcM(c);
    assert.equal(drawn?.md,model,c.k+' model');
    assert.equal(drawn.height,h*HU,c.k+' height at '+c.meat+' meat');
  };
  for(const k of ['terrorbird','compy','rex','mammoth','bronto','krono']){
    MD[k]={rad:20};
    const c=mkCarc({k,sp:SP[k],x:P.x,y:P.y,ang:0});
    const h=c.aq?-CLIFF:gz(c.x,c.y);
    check(c,MD[k],h);
    c.skinned=1;c.hide=0;
    for(;c.meat>0;c.meat--){
      c.jolt=.1;check(c,MD[k],h);
    }
    c.meat=.1;
    if(!c.aq)check(c,MD[k],h);
    c.meat=0;carcTick(.05);
    if(c.aq){
      carcM(c);assert.equal(drawn.md,MD.bones);assert.ok(drawn.height<h*HU);
    }else check(c,MD.bones,h);
    carcs=[];
  }
  console.log('PASS land carcass and bone heights, sea skeleton sinking');
}
`);
