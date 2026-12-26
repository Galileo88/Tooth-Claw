/* Run with node tests/story-stone-close.cjs. A story stone closes, and stays closed, however it was opened (Tavis: it wouldn't). */
require('./game-fixture.cjs')(`
 NET.role=null;NET.conns=[];const t=TABP.find(p=>p&&tabOn(p));assert.ok(t,'the first stone stands');tabShow=()=>{};
 const at=()=>{for(let a=0;a<6.3;a+=.1){const x=t.x+Math.cos(a)*1.2,y=t.y+Math.sin(a)*1.2;if(walk(x,y)){P.x=x;P.y=y;if(iTarget()?.k==='lmtab')return}}assert.fail('nowhere to stand')};
 dinos=[];drops=[];P.alive=true;P.wake=0;state='play';P.cd=P.atk=P.grab=P.skn=0;P.slots=['hand',...Array(7).fill(null)];P.sel=0;at();
 /* opened with the button, and the finger's lift never heard of */
 actHeld=actQ=true;for(let i=0;i<6&&state==='play';i++)updPlayer(.05);assert.equal(state,'tablet','opens');
 stepSimulation(.016);assert.ok(!actHeld&&!actQ,'not held behind the stone');
 actHeld=true;tabClose();assert.equal(state,'play');assert.equal(TB,null);for(let i=0;i<40;i++)updPlayer(.05);assert.equal(state,'play','stays closed');
 /* let go, a new press opens it again */
 actHeld=false;for(let i=0;i<3;i++)updPlayer(.05);
 actHeld=actQ=true;for(let i=0;i<20&&state==='play';i++)updPlayer(.05);assert.equal(state,'tablet','a new press opens it');
 /* killed while reading: it goes, and you stay dead */
 state='dead';tabSpin(performance.now());assert.equal(TB,null);assert.equal(state,'dead');
 console.log('PASS story stone closes');
`);
