/* Run with node tests/skeletons.cjs. Every animal leaves its own skeleton, its own size, and the young a smaller one (Tavis). */
require('./game-fixture.cjs')(`
 const seen=new Set(),box=k=>{PR=[];skelOf(k,[]);const b={n:PR.length,x0:1e9,x1:-1e9,y0:1e9,y1:-1e9};for(const p of PR){for(const v of[...p.c,...p.r,...p.R])assert.ok(Number.isFinite(v),k);assert.ok(MI[p.m]!=null,k+' '+p.m);assert.ok(Math.min(...p.r)>0,k);
   const e=j=>Math.hypot(p.R[j*3]*p.r[0],p.R[j*3+1]*p.r[1],p.R[j*3+2]*p.r[2]);b.x0=Math.min(b.x0,p.c[0]-e(0));b.x1=Math.max(b.x1,p.c[0]+e(0));b.y0=Math.min(b.y0,p.c[1]-e(1));b.y1=Math.max(b.y1,p.c[1]+e(1))}PR=[];return b};
 for(const k of Object.keys(SP)){assert.ok(SKEL[k],'a skeleton for '+k);const b=box(k);assert.ok(b.n>=80&&b.n<420,k+' '+b.n);const id=[b.n,b.x0.toFixed(1),b.x1.toFixed(1),b.y1.toFixed(1)].join();assert.ok(!seen.has(id),k+' its own');seen.add(id);assert.ok(b.y0>-4.5,k+' lies on the ground, not in it '+b.y0)}
 /* about as long as the living animal */
 for(const[k,f,s]of[['trike',trikeM,SZ.trike],['stego',stegoM,1],['para',paraM,1],['pachy',pachyM,1],['aurochs',aurochsM,1],['santuccimeryx',merycM,1],['mammoth',mammothM,SZ.mammoth],['bronto',brontoM,1]]){PR=[];f('idle',0,4,[],0);let a=1e9,c=-1e9;for(const p of PR){a=Math.min(a,p.c[0]*s);c=Math.max(c,p.c[0]*s)}const b=box(k),q=(b.x1-b.x0)/(c-a);assert.ok(q>.8&&q<1.5,k+' '+q.toFixed(2))}
 /* a stripped carcass is drawn with it; a young one's smaller; nothing breaks before it's built */
 {const o=pushM;let got=null;pushM=(m,a,b,t,W,ang,fl)=>{got={m,s:SCL,fl}};const M0=MD.trike,M1=MD.trike_b,S0=MD.skl.trike,B0=MD.bones;MD.trike={rad:50};MD.trike_b={rad:40};MD.skl.trike={k:'trike',h:10};MD.bones={rad:10};
  const c=(q={})=>({k:'trike',sp:SP.trike,x:P.x,y:P.y,ang:0,bones:1,bone:2,meat:0,max:10,hide:0,...q});carcM(c());assert.equal(got.m.k,'trike');assert.equal(got.s,1);carcM(c({mdk:'trike_b',bsz:.5}));assert.equal(got.s,.4);
  carcM(c({aq:true,bones:0,fade:2}));assert.equal(got.m.k,'trike');assert.ok(got.fl&128,'under the water');MD.skl.trike=null;carcM(c());assert.equal(got.m,MD.bones);assert.equal(SCL,1);pushM=o;MD.trike=M0;MD.trike_b=M1;MD.skl.trike=S0;MD.bones=B0}
 console.log('PASS skeletons',seen.size,'kinds');
`);
