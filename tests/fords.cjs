/* Run with node tests/fords.cjs. Use real river banks and isolate them from props. */
require('./game-fixture.cjs')(`
pg.fill(null);CRT=null;
assert.ok(RIV&&RIV.fords.length);
let deep=0;
for(let i=0;i<RIVM.length;i++)if(RIVM[i]&&FORD[i]<128){
  assert.ok(!navTile(i),'unmarked river tile');
  deep++;
}
assert.ok(deep);
for(const n of RIV.fords){
  const [x,y,w]=RIV.p[n],a=RIV.p[n-2],b=RIV.p[n+2];
  const normal=Math.atan2(b[1]-a[1],b[0]-a[0])+PI/2;
  for(const sign of [1,-1]){
    const ang=normal+(sign<0?PI:0),ux=Math.cos(ang),uy=Math.sin(ang),L=w/2+4;
    P.x=x+L*ux;P.y=y+L*uy;
    navUpdate(Math.floor(P.y)*N+Math.floor(P.x));
    for(const k of ['raptor','trike','rex']){
      const d={k,r:SP[k].r,sp:SP[k],dino:1,ang,hd:ang,wv:0,x:x-L*ux,y:y-L*uy};
      dinos=[d];
      const cost=navD(d.r>.5?NAV.l:NAV.s,Math.floor(d.x),Math.floor(d.y));
      let crossed=false,done=false;
      if(wGo(d,P.x,P.y,'go',1))for(let i=0;i<1400;i++){
        if(fordAt(d.x,d.y))crossed=true;
        if(wFollow(d,.025,1)){done=true;break}
      }
      assert.ok(cost<1e9&&crossed&&done,k+' walking at ford '+n+' direction '+sign);
      if(k==='trike')continue;
      d.x=x-L*ux;d.y=y-L*uy;
      crossed=false;
      for(let i=0;i<600&&Math.hypot(P.x-d.x,P.y-d.y)>1;i++){
        if(i%5===0)steer(d);
        const dx=d.gx-d.x,dy=d.gy-d.y,len=Math.hypot(dx,dy)||1;
        move(d,.1*dx/len,.1*dy/len);
        if(fordAt(d.x,d.y))crossed=true;
      }
      assert.ok(crossed&&Math.hypot(P.x-d.x,P.y-d.y)<=1,k+' pursuit at ford '+n+' direction '+sign);
    }
  }
}
console.log('PASS roaming and pursuit across fords in both directions, unmarked river excluded');
`);

