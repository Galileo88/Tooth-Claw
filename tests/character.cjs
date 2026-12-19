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
 drawVitals();assert.equal(hudC.dials.length,6);
 assert.equal(hudC.dials[0].title,'Health 100%');assert.equal(hudC.dials[1].title,'Stamina 100%');
 for(const space of [120,220,300,480,740])for(const count of [2,3,5,6]){
  const cols=vitalColumns(count,50,4,space);
  assert.ok(cols*50+(cols-1)*4<=space);assert.ok(cols<=count)}
 assert.equal(vitalColumns(6,50,4,320),6);assert.equal(vitalColumns(6,34,3,200),3);
 restTick(CYCLE*1.6);assert.equal(restCap(),100);restTick(CYCLE*.4-.1);assert.equal(restCap(),100);restTick(.1);
 assert.equal(restCap(),75);assert.equal(P.hp,75);assert.equal(P.sta,75);
 drinkWater();assert.equal(P.sta,75);drawVitals();assert.equal(hudC.dials[0].title,'Health 75%, maximum 75%');
 const saved=JSON.parse(JSON.stringify(svMake()));P=mkP();svApply(saved);
 assert.deepEqual(charStyle(P),s);assert.equal(restCap(),75);
 restTick(CYCLE);assert.equal(P.hp,50);assert.equal(P.sta,50);restTick(CYCLE*2);
 assert.equal(restCap(),50);P.hp=31;restTick(.1);assert.equal(P.hp,31);
 wakeUp(12);assert.equal(restCap(),100);assert.equal(P.hp,100);assert.equal(P.sta,100);
 wsTake({...WDEF(),needs:0,temp:0});restTick(4*CYCLE);drawVitals();
 assert.equal(restCap(),100);assert.equal(hudC.dials.length,2);
 for(const [needs,temp,count] of [[0,1,3],[1,0,5],[1,1,6],[0,0,2]]){
  wsTake({...WDEF(),needs,temp});drawVitals();assert.equal(hudC.dials.length,count);
  assert.ok(hudC.dials[0].title.startsWith('Health '));assert.ok(hudC.dials[1].title.startsWith('Stamina '))}
 console.log('PASS 64 preview poses, palette swaps, co-op appearance, saves, sleep limits, HUD');
}
`);
