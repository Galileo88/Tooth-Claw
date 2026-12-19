/* Offline character, co-op appearance, HUD and rest checks. */
require('./game-fixture.cjs')(`
{
 state='play';parts=[];texts=[];dinos=[];carcs=[];drops=[];nests=[];clk=60;dayN=1;svBase();
 wsTake({...WDEF(),needs:1,temp:1});
 const s=charStyle({look:'woman',tone:5,hairTint:3,clothTint:4}),pal=charPalette(s);
 assert.equal(pal[MI.skin],MI.tone5);assert.equal(pal[MI.buck],MI.clothTint4);
 assert.equal(pal[MI.armL],MI.armL);assert.equal(pal[MI.hair],MI.hairTint3);
 const man=charPalette({...s,look:'man'});assert.equal(man[MI.furV],MI.clothTint4);
 assert.equal(man[MI.fur],MI.clothTint4);
 for(const look of ['woman','man']){
  EDIT={style:{...s,look},cache:new Map(),turn:0};
  for(let i=0;i<32;i++){EDIT.turn=i;editPaint()}
  assert.equal(EDIT.cache.size,32);assert.equal(HLOOK,null);
  for(const b of EDIT.cache.values())assert.ok(b.fh>20&&b.fw>6)
 }
 EDIT=null;Object.assign(P,s);drawPort();assert.ok(PORT);
 const rp=mkP();netApplyP(rp,netPState(P));assert.deepEqual(charStyle(rp),s);
 drawVitals();assert.equal(hudC.dials.length,4);
 assert.equal($('cvHp').title,'Health 100 of 100');assert.equal($('cvSta').title,'Stamina 100 of 100');
 assert.deepEqual(hudC.dials.map(cv=>cv.title.split(' ')[0]),['Food','Water','Comfortable','Sleep']);
 for(const H of [34,38,42,46,50,62,80,98,116]){
  const {bar,gap,dial,spacing}=vitalLayout(H);
  assert.equal(bar*2+gap,H);assert.equal(4*dial+3*spacing,9*bar);assert.ok(spacing>=2)}
 restTick(CYCLE*1.6);assert.equal(restCap(),100);restTick(CYCLE*.4-.1);assert.equal(restCap(),100);restTick(.1);
 assert.equal(restCap(),75);assert.equal(P.hp,75);assert.equal(P.sta,75);
 drinkWater();assert.equal(P.sta,75);drawVitals();assert.equal($('cvHp').title,'Health 75 of 75');assert.equal($('cvSta').title,'Stamina 75 of 75');
 const saved=JSON.parse(JSON.stringify(svMake()));P=mkP();svApply(saved);
 assert.deepEqual(charStyle(P),s);assert.equal(restCap(),75);
 restTick(CYCLE);assert.equal(P.hp,50);assert.equal(P.sta,50);restTick(CYCLE*2);
 assert.equal(restCap(),50);P.hp=31;restTick(.1);assert.equal(P.hp,31);drawVitals();assert.equal($('cvHp').title,'Health 31 of 50');assert.equal($('cvSta').title,'Stamina 50 of 50');
 wakeUp(12);assert.equal(restCap(),100);assert.equal(P.hp,100);assert.equal(P.sta,100);
 wsTake({...WDEF(),needs:0,temp:0});restTick(4*CYCLE);drawVitals();
 assert.equal(restCap(),100);assert.equal(hudC.dials.length,0);
 for(const [needs,temp,count] of [[0,1,1],[1,0,3],[1,1,4],[0,0,0]]){
  wsTake({...WDEF(),needs,temp});drawVitals();assert.equal(hudC.dials.length,count);
  assert.equal($('survival').hidden,count===0);
  assert.equal($('cvHp').title,'Health 100 of 100');assert.equal($('cvSta').title,'Stamina 100 of 100')}
 console.log('PASS 64 preview poses, palette swaps, co-op appearance, saves, sleep limits, HUD');
}
`);
