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
  for(const shoes of [1,2]){
   const preview=charBake({...s,look},[d=>humanM('idle',0,8,'fist',d,0,1,3,shoes)],[0,PI/2,PI]);
   assert.ok(preview.fh>20&&preview.fw>6)}
  EDIT={style:{...s,look},cache:new Map(),turn:0};
  for(let i=0;i<32;i++){EDIT.turn=i;editPaint()}
  assert.equal(EDIT.cache.size,32);assert.equal(HLOOK,null);
  for(const b of EDIT.cache.values())assert.ok(b.fh>20&&b.fw>6)
 }
 EDIT=null;Object.assign(P,s);drawPort();assert.ok(PORT);
 const rp=mkP();netApplyP(rp,netPState(P));assert.deepEqual(charStyle(rp),s);
 drawVitals();assert.equal(Object.keys(hudC.needIcons).length,4);
 /* riding, a print is by the stamina bar in place of the bolt */
 {const g=$('cvSta').getContext('2d'),d0=g.drawImage,seen=()=>{const L=[];g.drawImage=i=>L.push(Object.keys(vitalIcons).find(k=>vitalIcons[k]===i));delete $('cvSta').dataset.bar;drawVitals();g.drawImage=d0;return L.join()},E=P.ex;
  P.ex=false;assert.equal(seen(),'bolt');P.mnt=2;assert.equal(seen(),'print');runOn=true;assert.equal(seen(),'print,sprint');assert.equal($('cvSta').title,'Stamina 100 of 100, riding, sprint on');runOn=false;P.ex=true;assert.equal(seen(),'printTired');P.mnt=0;assert.equal(seen(),'tired');P.ex=E;drawVitals()}
 assert.equal($('cvHp').title,'Health 100 of 100');assert.equal($('cvSta').title,'Stamina 100 of 100');
 assert.deepEqual(Object.keys(hudC.needIcons),['food','water','temperature','sleep']);
 for(const H of [34,38,42,46,50,62,80,98,116]){
  const {bar,gap}=vitalLayout(H,1600,3);assert.equal(bar*2+gap,H);
  for(const height of [320,375,430,568,768])for(const count of [2,3]){
   const layout=vitalLayout(H,height,count);
   const icons=count===3?layout.bar*14/9:0;
   assert.ok(layout.bar*2+icons+layout.gap*(count-1)<=height/3);
   assert.ok(layout.gap>=2&&layout.bar>=14)}}
 restTick(CYCLE*1.6);assert.equal(restCap(),100);restTick(CYCLE*.4-.1);assert.equal(restCap(),100);restTick(.1);
 assert.equal(restCap(),75);assert.equal(P.hp,75);assert.equal(P.sta,75);
 drinkWater();assert.equal(P.sta,75);drawVitals();assert.equal($('cvHp').title,'Health 75 of 75');assert.equal($('cvSta').title,'Stamina 75 of 75');
 const saved=JSON.parse(JSON.stringify(svMake()));P=mkP();svApply(saved);
 assert.deepEqual(charStyle(P),s);assert.equal(restCap(),75);
 restTick(CYCLE);assert.equal(P.hp,50);assert.equal(P.sta,50);restTick(CYCLE*2);
 assert.equal(restCap(),50);P.hp=31;restTick(.1);assert.equal(P.hp,31);drawVitals();assert.equal($('cvHp').title,'Health 31 of 50');assert.equal($('cvSta').title,'Stamina 50 of 50');
 wakeUp(12);assert.equal(restCap(),100);assert.equal(P.hp,100);assert.equal(P.sta,100);
 wsTake({...WDEF(),needs:0,temp:0,sleep:0});restTick(4*CYCLE);drawVitals();
 assert.equal(restCap(),100);assert.equal(Object.keys(hudC.needIcons).length,0);
 for(const [needs,temp,sleep,count] of [[0,1,0,1],[1,0,1,3],[1,1,1,4],[0,0,0,0],[1,1,0,3],[0,0,1,1]]){
  wsTake({...WDEF(),needs,temp,sleep});drawVitals();assert.equal(Object.keys(hudC.needIcons).length,count);
  assert.equal($('survival').hidden,count===0);
  assert.equal($('cvHp').title,'Health 100 of 100');assert.equal($('cvSta').title,'Stamina 100 of 100')}
 console.log('PASS 64 preview poses, palette swaps, co-op appearance, saves, sleep limits, HUD');
}
`);
