/* Run with node tests/pool-shores.cjs. A pond beside a tar pit or hot spring stays an ordinary pond, shore and all.
   World 101 has one at the edge of its tar pit's ground (Tavis: a tar shore round the pond, and tar in it). */
process.argv[2]=process.argv[2]||'101';
require('./game-fixture.cjs')(`
 const tar=LMPOOL.find(p=>p.t==='tar');let pond=0,wet=0,shore=0,pit=0;
 for(const p of LMPOOL)for(let y=p.y-14;y<p.y+14;y+=.25)for(let x=p.x-14;x<p.x+14;x+=.25){
  const c=lmq(x,y),s=SDw(x,y),i=Math.floor(x),j=Math.floor(y),k=j*N+i,own=LMQ[k]&&!T[k];
  /* water: the pool's near its middle, and only there */
  if(!land(x,y)){const mine=tarAt(x,y)||springAt(x,y);if(own&&s<-.4){assert.ok(mine,'the pool itself');pit++}
   if(p===tar&&Math.hypot(x-p.x,y-p.y)>8.5){assert.ok(!tarAt(x,y),'tar in the pond');pond++;if(c)wet++}}
  /* ground: right by the pond, but far from the pit, isn't the pit's shore */
  else if(p===tar&&c&&s<.8&&Math.hypot(x-p.x,y-p.y)>8.5){assert.ok(LMSD[k]>2.6,'crust by the pond '+LMSD[k]);shore++}}
 assert.ok(pit>100,'pools are pools');if(seed===101)assert.ok(pond>50&&wet>0&&shore>10,'the pond is there: '+[pond,wet,shore]);
 /* with no other water about, the pool's own shore is just as it was */
 let n=0;for(let v=-6;v<=6;v++)for(let u=-6;u<=6;u++){const k=(Math.floor(tar.y)+v)*N+Math.floor(tar.x)+u;if(SDT[k]<3){assert.ok(Math.abs(LMSD[k]-SDT[k])<.01);n++}}assert.ok(n>40);
 console.log('PASS pool shores',seed,size);
`);
