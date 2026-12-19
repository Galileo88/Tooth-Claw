/* Run with node tests/achievements.cjs. */
require('./game-fixture.cjs')(`
{
  const storage=new Map([['toothclaw.feats.1','{"got":{"edge":true},"n":{"kills":500}}']]);
  localStorage.getItem=k=>storage.get(k)??null;
  localStorage.setItem=(k,v)=>storage.set(k,v);
  state='play';dinos=[];nests=[];carcs=[];drops=[];dayN=1;clk=0;svBase();
  function start(slot){
    P=mkP();ftReset();
    if(slot)svApply(SAVES.read(slot));
    assert.equal(ftCT,0);assert.equal(ftQ.length,0);
  }
  start();
  featKill({k:'rex'});featAdd('kills',98);featAdd('walls',19);P.ftIce=42;
  assert.ok(featGot('rex')&&!featGot('edge')&&!featGot('hunts_100'));
  assert.ok(SAVES.save('1'),svMsg);
  const snapshot=svPlayer();
  featKill({k:'compy'});featAdd('walls');
  assert.ok(featGot('stockade')&&featGot('hunts_100'));
  assert.equal(snapshot.feats.n.walls,19);assert.ok(!snapshot.feats.got.stockade);
  assert.ok(SAVES.save('2'),svMsg);
  ftCT=3;start();
  assert.ok(!featGot('rex')&&!featGot('stockade'));
  assert.equal(P.ftIce,0);assert.deepEqual(P.feats.n,{});
  feat('shelter');assert.ok(SAVES.save('3'),svMsg);
  start('1');
  assert.ok(featGot('rex')&&!featGot('shelter')&&!featGot('stockade'));
  assert.equal(P.ftIce,42);assert.equal(P.feats.n.kills,99);
  ftArt=()=>'';ftRender();
  assert.equal($('ftN').textContent,'2 of '+FEATS.length);
  assert.ok($('ftList').innerHTML.includes('99 / 100'));
  assert.ok($('ftList').innerHTML.includes('19 / 20'));
  featAdd('walls');assert.ok(featGot('stockade'));
  start('2');assert.ok(featGot('hunts_100')&&featGot('stockade'));
  start('3');assert.ok(featGot('shelter')&&!featGot('rex'));
  ftRender();assert.equal($('ftN').textContent,'1 of '+FEATS.length);
  assert.ok($('ftList').innerHTML.includes('0 / 100'));
  const old=SAVES.read('1');delete old.P.feats;old.P.kills=12;old.P.did={spikes:4};
  P=mkP();ftReset();svApply(old);
  assert.ok(featGot('first_kill')&&!featGot('edge')&&!featGot('rex'));
  assert.deepEqual(P.feats.n,{kills:12,walls:4});
  assert.equal(JSON.parse(storage.get('toothclaw.feats.1')).n.kills,500);
  console.log('PASS achievement isolation, slot snapshots, counters and legacy saves');
}
`);
