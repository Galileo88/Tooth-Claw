require('./game-fixture.cjs')(`
{
 state='craft';craftMode='bench';clk=60;dayN=1;parts=[];texts=[];dinos=[];nests=[];carcs=[];drops=[];
 const place=(k,data)=>addProp({k,x:P.x+.4,y:P.y,sh:0,v:0,rg:0,...data});
 const fire=place('fire',{fuel:90,ck:['meat']});
 const forge=place('furnace',{ore:2,logs:1});
 const tan=place('rack',{hides:1}),dry=place('dry',{hang:[{k:'raw',t:0}]});
 stepSimulation(12);
 assert.equal(fire.dn[0],'meat');assert.equal(fire.fuel,78);
 assert.equal(forge.smeltT,SMELT_T-12);assert.equal(tan.tt,12);assert.equal(dry.hang[0].t,12);
 craftMode='furnace';CFIRE=forge;stepSimulation(33);
 assert.equal(forge.ready,1);assert.equal(tan.tt,45);assert.equal(fire.fuel,45);
 state='bag';stepSimulation(15);assert.equal(tan.lth,1);assert.equal(dry.hang[0].t,60);
 state='pause';stepSimulation(20);assert.equal(fire.fuel,30);assert.equal(clk,60);
 state='craft';craftMode='bench';NET.role='guest';stepSimulation(2);
 assert.equal(dry.hang[0].t,60);assert.equal(fire.fuel,30);
 NET.role='host';
 stepSimulation(.05);assert.equal(clk,60.05);assert.equal(dry.hang[0].t,60.05);assert.equal(fire.fuel,29.95);
 console.log('PASS simultaneous station timers, Bag, pause and co-op authority');
}
`);
