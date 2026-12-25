/* Run with node tests/palm-coconuts.cjs. The stored drawing of a palm keeps up with its coconuts: burned or felled out
   of reach none are left hanging, and one that grows never spills into the next tree's (Tavis). */
require('./game-fixture.cjs')(`
 const fr=n=>({n,D:new Float32Array(n*16).fill(1),sl:new Uint8Array(n*4).fill(7)}),F=[];for(let co=0;co<4;co++)for(let f=0;f<4;f++)F.push(fr(10+co*2));
 const md={fr:F,h:40,blur:0,cg:{},sg:{}};MD.palm=[md,md,md];const p={k:'palm',v:0,hp:3,co:3,x:9,y:9,ph:0,sh:0},ROOM=16;
 let m=tcModel(p);assert.equal(m.md.fr[m.f0].n,16);assert.equal(tcRoom(m),ROOM);
 const A=new Float32Array((ROOM+5)*TCF),shown=()=>{let n=0;for(let i=0;i<ROOM;i++)if(A[i*TCF+49]<2)n++;return n},next=()=>A.slice(ROOM*TCF).every(v=>v===0);
 for(const[co,n]of[[3,16],[1,12],[0,10],[2,14],[3,16],[0,10]]){p.co=co;m=tcModel(p);assert.equal(tcRoom(m),ROOM,'always the same room');tcPack(A,0,p,m,false,ROOM);assert.equal(shown(),n,co+' coconuts');assert.ok(next(),'the next tree is left alone')}
 /* burned down in one go, from three coconuts: nothing of it is shown */
 p.co=3;tcPack(A,0,p,tcModel(p),false,ROOM);p.hp=0;p.co=0;assert.ok(tcDyn(p));tcPack(A,0,p,tcModel(p),true,ROOM);assert.equal(shown(),0,'coconuts left hanging');
 console.log('PASS palm coconuts');
`);
