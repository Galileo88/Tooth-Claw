/* Run with node tests/pet-music.cjs */
require('./game-fixture.cjs')(`
dinos=[];
const pet=addTame(P.x-6,P.y,{mode:'follow',nm:'Buddy'});
tameMove(pet,0.1,true,6,6,0);
assert.equal(pet.st,'chase');
assert.deepEqual(muThreat(),{w:0,c:0,cb:0});
const before=MUC.t;
muHit(pet);
assert.equal(MUC.t,before);
const rex={k:'rex',sp:SP.rex,x:P.x+6,y:P.y,st:'chase'};
dinos.push(rex);
assert.deepEqual(muThreat(),{w:0,c:1,cb:1});
muHit(rex);
assert.equal(MUC.t,now);
assert.equal(MUC.big,now);
`);
