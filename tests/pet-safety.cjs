/* Run with node tests/pet-safety.cjs [seed] [size]. */
require('./game-fixture.cjs')(`
{
 state='play';dayN=1;clk=60;dinos=[];nests=[];carcs=[];drops=[];texts=[];parts=[];svBase();
 for(const k of ['compy','ptero','quetz','raptor'])SPR[k]??={};
 sfx=sfxAt=()=>0;toast=()=>{};dark=()=>0;
 // Clear the trees so only the rules under test can protect a compy.
 for(const p of props.filter(p=>p.k==='tree'||p.k==='palm'))delProp(p);
 LIFEP=null;fires.length=0;
 // Open, level ground with room for a pet well away from the player.
 let spot=null;
 for(let y=20;y<N-20&&!spot;y++)for(let x=20;x<N-20&&!spot;x++){
  let ok=true;
  for(let i=-3;i<=15&&ok;i++)for(let j=-3;j<=3&&ok;j++)ok=qOpen(x+i,y+j)&&Math.abs(gz(x+i,y+j)-gz(x,y))<2;
  if(ok)spot=[x,y]}
 assert.ok(spot,'open ground');
 const [X,Y]=spot,place=(p,x)=>{p.x=X+x;p.y=Y};
 const flyer=(k,x)=>{dinos=dinos.filter(d=>!d.sp.fly);
  const s=SP[k],d={k,sp:s,x:X+x,y:Y,r:s.r,hp:s.hp,g:++gid,dino:1,ang:0,alt:20,cruise:30,cx:X+x,cy:Y,cr:5,cw:.3,ca:0,
   cd:0,hun:.9,flap:0,wp:0,it:0,hurt:0,bite:0,wt:99,ft:99,rt:99,pt:99,qr:99,dying:0,st:'soar'};
  dinos.push(d);return d};
 // Real update loops. Random rolls are left alone, so allow time for several tries.
 function hunt(k,pet,seconds=40){
  const d=flyer(k,pet.x-X-5);let dived=false;
  for(let t=0;t<seconds&&!pet.dead;t+=.05){
   now+=.05;d.hun=.9;
   if(d.st==='soar'){d.cd=Math.min(d.cd,0);d.x=pet.x-5;d.y=pet.y;d.cx=d.x;d.cy=d.y;d.rt=d.qr=d.pt=99;
    if(k==='ptero')thinkFly(d,Math.hypot(P.x-d.x,P.y-d.y),true)}
   if(d.st==='dive'&&d.prey===pet||d.tgt===pet)dived=true;
   if(k==='quetz')updQuetz(d,.05);else updFly(d,.05)}
  return {taken:!!pet.dead,dived}}
 function pet(x,o){dinos=dinos.filter(d=>!d.tame&&d.k!=='compy');return addTame(X+x,Y,o)}
 WSET.dmg='none'; // flyers must choose between pets, not the player
 place(P,0);

 // Distance rule, including its edge. Wild compys get no help from the player.
 assert.ok(petSafe(pet(PET_SAFE)));assert.ok(!petSafe(pet(PET_SAFE+.1)));
 const wild=pet(1);wild.tame=0;assert.ok(!petSafe(wild));
 P.alive=false;assert.ok(!petSafe(pet(1)));P.alive=true;

 for(const k of ['ptero','quetz']){
  let e=pet(3);assert.deepEqual(hunt(k,e),{taken:false,dived:false},k+' leaves a pet beside the player');
  e=pet(12);assert.ok(hunt(k,e,400).taken,k+' can still take a pet alone in the open')}

 // Its own nest box protects it with the player gone. Another pet's box does not.
 const box=addProp({k:'nbox',x:X+12,y:Y,v:0,sh:0,rg:0});
 for(const k of ['ptero','quetz']){
  const e=pet(11,{hx:box.x,hy:box.y});assert.equal(tameBox(e),box);
  assert.deepEqual(hunt(k,e),{taken:false,dived:false},k+' leaves a pet at its nest box')}
 assert.ok(!petSafe(pet(11,{hx:X-3,hy:Y})));
 delProp(box);assert.ok(!petSafe(pet(11,{hx:X+12,hy:Y})),'a removed box stops protecting');

 // Reaching the player during an attack calls it off.
 {const e=pet(12),d=flyer('ptero',9);d.st='dive';d.dt=0;d.prey=e;place(P,12);updFly(d,.05);
  assert.equal(d.st,'climb');assert.equal(d.prey,null);assert.ok(!e.dead)}
 for(const st of ['descend','stalk']){
  const e=pet(12),d=flyer('quetz',10);Object.assign(d,{st,tgt:e,lx:X+10,ly:Y,alt:0,stT:0,snapT:.01,bite:.4});
  updQuetz(d,.05);assert.equal(d.st,'takeoff');assert.equal(d.tgt,null);assert.ok(!e.dead)}
 place(P,0);

 // Trees and lit campfires still protect away from the player.
 {const e=pet(12),fire=addProp({k:'fire',x:X+13,y:Y,fuel:1000,v:0,sh:0,rg:0});
  for(const k of ['ptero','quetz'])assert.deepEqual(hunt(k,e),{taken:false,dived:false},k+' and campfire');
  // A fire lit mid-hunt sends the Quetzalcoatlus away. It never shields the player.
  for(const st of ['descend','stalk']){
   const d=flyer('quetz',10);Object.assign(d,{st,tgt:e,lx:X+10,ly:Y,alt:0,stT:0,snapT:.01,bite:.4});
   updQuetz(d,.05);assert.equal(d.st,'takeoff');assert.ok(!e.dead)}
  place(P,12);assert.ok(!qSafe(P));place(P,0);
  fire.fuel=0;assert.ok(!qSafe(e),'an unlit fire gives no protection');delProp(fire);
  const tree=addProp({k:'tree',ts:'tree',x:X+13,y:Y,hp:5,v:0,sh:0,rg:0});
  assert.ok(!hunt('ptero',e).taken,'tree');delProp(tree)}

 // In co-op, any living player protects a pet.
 {const e=pet(12),guest=Object.assign(mkP(),{x:X+11,y:Y});
  PL=[P,guest];assert.ok(petSafe(e));guest.alive=false;assert.ok(!petSafe(e));PL=[P]}

 // Ground hunters are still dangerous beside the player.
 {const e=pet(1),hp=e.hp;damageDino(e,5,e.x-1,e.y,0,{k:'raptor'});assert.ok(e.hp<hp);
  damageDino(e,99,e.x-1,e.y,0,{k:'raptor'});assert.ok(e.dying>0)}
 console.log('PASS pet safety near players and nest boxes, broken-off attacks, trees, campfires, co-op and ground hunters');
}
`);
