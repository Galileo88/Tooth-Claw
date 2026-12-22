/* The fast search for cliff-top perches must find exactly what measuring every spot finds.
   Run with node tests/perches.cjs [seed] [size]. */
require('./game-fixture.cjs')(`
{
 const H=2*CTH-6,slow=[];
 for(let j=4;j<N-4;j+=2)for(let i=4;i<N-4;i+=2){
  const x=i+.5,y=j+.5;if(!walk(x,y)||gz(x,y)<H)continue;
  let ok=true,e=0;
  for(let a=0;a<8&&ok;a++){
   const c=Math.cos(a*PI/4),s=Math.sin(a*PI/4);
   if(gz(x+c*.7,y+s*.7)<H||!walk(x+c*.7,y+s*.7))ok=false;
   else if(gz(x+c*2.5,y+s*2.5)<H-20)e=1}
  if(ok)slow.push([x,y,e])}
 const fast=perchList();
 assert.ok(slow.length>0,'this world has perches');
 assert.deepEqual(fast.map(q=>[q[0],q[1],q[2]]),slow);
 assert.equal(perchList(),fast,'worked out once');
 console.log('PASS '+slow.length+' cliff-top perches, the same as the full search');
}
`);
