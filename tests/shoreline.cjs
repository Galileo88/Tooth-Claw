/* Run with node tests/shoreline.cjs [seed] [size]. */
require('./game-fixture.cjs')(`
{
  dinos=[];parts=[];texts=[];schools=[];nests=[];carcs=[];
  state='play';dayN=1;gid=0;
  const swimmers=['krono','elasmo','leeds'];
  for(const k of [...swimmers,'archelon'])SPR[k]={};
  // Sweep the full turning circle along irregular, generated coasts.
  for(const k of swimmers){
    const s=SP[k],[nose,tail,width]=s.body,r=Math.max(nose,tail)+width;
    let samples=0,min=Infinity;
    for(let i=0;i<N*N;i+=5){
      if(!OCN[i]||SDT[i]<-7||SDT[i]>-3)continue;
      const x=i%N+.5,y=Math.floor(i/N)+.5;
      if(!canSpawn(s,x,y,1))continue;
      for(let j=0;j<24;j++){
        const a=j*TAU/24;
        min=Math.min(min,-SDw(x+Math.cos(a)*r,y+Math.sin(a)*r));
        samples++;
      }
    }
    assert.ok(samples&&min>=SHALLOWS,k+' minimum clearance '+min);
  }
  if(CRT){
    const d=svDino({k:'krono',x:CRT.x,y:CRT.y,il:1,ap:1,bz:1.3});
    restoreSwimmer(d);
    assert.ok(inLagoon(d.x,d.y)&&swimOkD(d,d.x,d.y),'apex has room inside lagoon');
    assert.ok(-SDw(d.x,d.y)>=3.2*1.3+SHALLOWS);
  }
  // A straight beach lets us force a head-on approach, even on different maps.
  const shore=N>>1,y=N>>1;
  FORD=null;
  for(let j=y-36;j<=y+36;j++)for(let i=shore-36;i<=shore+36;i++){
    const z=j*N+i;
    T[z]=i<shore?1:0;SDT[z]=shore-i-.5;OCN[z]=1-T[z];NEAR[z]=1;
  }
  P.x=shore-2;P.y=y;
  for(const k of swimmers){
    assert.equal(spawnGroup(k,1,0,[shore+3,y]),false);
    assert.ok(spawnGroup(k,1,0,[shore+9,y]));
    const d=dinos.pop();
    restoreSwimmer(d);
    assert.equal(d.x,shore+9);
    assert.equal(swimLine(d,shore+2,y),false);
    for(let i=0;i<100;i++)nudge(d,-.1,0);
    const [nose,tail,width]=d.sp.body;
    assert.ok(d.x-shore>=SHALLOWS+Math.max(nose,tail)+width,k+' turn');
    d.x=shore+2;restoreSwimmer(d);
    assert.ok(swimOkD(d,d.x,d.y)&&d.tx===d.x&&d.ty===d.y,k+' save');
    const x0=d.x,y0=d.y;
    Object.assign(d,{ang:PI,scared:12,fx:d.x+2,fy:d.y,th:20});
    for(let i=0;i<160;i++){
      updSwim(d,.05);
      assert.ok(swimOkD(d,d.x,d.y),k+' avoided shore');
    }
    assert.ok(Math.hypot(d.x-x0,d.y-y0)>1,k+' turned away');
  }
  assert.ok(fishOk(shore+4,y));
  assert.ok(!fishW(shore+1,y)&&!fishGo(shore+2,y,shore+1,y));
  const turtle=svDino({k:'archelon',x:shore+4,y,a:PI,hp:SP.archelon.hp,g:4,hun:0});
  turtle.ar={st:'in',tx:shore-3,ty:y,ox:shore+5,oy:y,t:0};
  for(let i=0;i<1800&&turtle.ar.st!=='sea';i++)updArch(turtle,.05);
  assert.equal(nests.length,1);
  assert.ok(nests[0].x<shore&&nests[0].eggs>0);
  assert.ok(turtle.ar.st==='sea'&&turtle.x>shore);
  console.log('Shoreline clearance and Archelon nesting passed',seed,size);
}
`);
