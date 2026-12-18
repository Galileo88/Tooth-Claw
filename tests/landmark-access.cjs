/* Run with node tests/landmark-access.cjs. The generator and player climbing
   run unmodified; the DOM/canvas shim avoids baking art or starting the UI. */
require('./game-fixture.cjs')(`
  if(LMV<3){vineTops();lmReach(LMS.filter(l=>l.t==='rook'&&l.isl===4),true)}
  const layoutBefore=JSON.stringify(LMS.map(({rc,...L})=>L)),propsBefore=props.slice(),oldVines=VINES.slice();
  lmVerifyRoutes();
  assert.equal(JSON.stringify(LMS.map(({rc,...L})=>L)),layoutBefore,'landmarks must not move');
  assert.equal(props.length,propsBefore.length);
  assert.ok(props.every((p,i)=>p===propsBefore[i]),'generated prop order must not change');
  const added=VINES.filter(v=>!oldVines.includes(v));
  const sites=LMS.filter(L=>L.t==='rook'||L.t==='look');
  const failed=sites.filter(L=>!L.rc);
  assert.equal(failed.length,0,'unverified landmark routes: '+failed.map(L=>L.nm).join(', '));
  const count=VINES.length;lmVerifyRoutes();assert.equal(VINES.length,count,'repair must be idempotent');
  const climb=v=>{
   P=mkP();const d=[.5,.65,.85].find(d=>pStand(v.x+v.nx*d,v.y+v.ny*d));
   assert.ok(d,'vine foot');P.x=v.x+v.nx*d;P.y=v.y+v.ny*d;
   const ix=8*(-v.nx+v.ny),iy=4*(-v.nx-v.ny);
   assert.ok(vineCheck(ix,iy),'vine must grab from the foot');assert.equal(P.climb.v,v,'must grab the expected vine');
   for(let i=0;P.climb&&i<300;i++)climbStep(1/60,ix,iy,true);
   assert.ok(!P.climb,'climb must finish');
   if(v.spire)assert.equal(P.perch,v,'must reach the cap');
   else assert.ok(Math.abs(cliffH(P.x,P.y)-v.h1)<6,'must land on the upper platform');
  };
  for(const v of added)climb(v);
  lookOut=()=>{};for(const v of SVINES)climb(v);
  if(seed===1388796852&&size==='small'&&layout>=1){
   const site=sites.find(L=>L.t==='look'&&L.x===236.5&&L.y===269.5);
   assert.ok(site,'reported spire must keep its position');
   assert.equal(site.rc,1);assert.ok(added.some(v=>v.h0===44&&v.h1===88&&Math.hypot(v.x-site.x,v.y-site.y)<12),'expected missing second-level access vine');

  }
  if(seed===4&&size==='small'&&layout===3){const L=sites.find(L=>L.t==='look'&&L.x===182.5&&L.y===182.5);assert.ok(L);assert.notEqual(SVINES.find(v=>v.spire.lm===L.id).spire.ang,L.ang,'spire vine must face accessible ground')}
  console.log('PASS',seed,size,'layout',layout,sites.length,'verified sites;',added.length,'access vines added');
`);
