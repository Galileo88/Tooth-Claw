/* Run with node tests/sea-room.cjs. The big sea animals keep out of each other, share out the schools, and don't crowd a cove. */
require('./game-fixture.cjs')(`
{
 parts=[];texts=[];drops=[];carcs=[];nests=[];walls=[];fires=[];TRAPS.length=0;toast=()=>{};burst=()=>{};puff=()=>{};wake=()=>{};svBase();state='play';P.alive=false;P.wake=0;PL=[P];MEP=P;hitPlayer=()=>{};
 for(const k of Object.keys(SP))SPR[k]??={};
 const DT=1/20,COMP=['krono','krono','elasmo','elasmo','elasmo','leeds'];
 const sw=(x,y)=>OCN[Math.floor(y)*N+Math.floor(x)]&&swimOk(x,y,SP.elasmo)&&!inLagoon(x,y);
 /* the coves there are: spots with room for one, shut in most of the way round, and a way out */
 const CV=[],OP=[];for(let y=10;y<N-10;y+=3)for(let x=10;x<N-10;x+=3){if(!sw(x,y))continue;const n=seaOpen(x,y);if(n<=7&&!CV.some(c=>Math.hypot(c[0]-x,c[1]-y)<20))CV.push([x+.5,y+.5]);if(n===16&&!OP.length&&x>60&&y>60)OP.push([x+.5,y+.5])}
 assert.ok(CV.length>2&&OP.length,'coves '+CV.length);
 const mk=(k,x,y)=>{const d=svDino({k,x,y,a:R()*TAU,hp:SP[k].hp,g:++gid,hun:.7});d.ang=R()*TAU;dinos.push(d);return d};
 const fish=(x,y)=>{const sc={x,y,tx:x,ty:y,wt:9,f:[]};for(let i=0;i<9;i++)sc.f.push({x:x+(R()-.5)*1.2,y:y+(R()-.5)*1.2,vx:0,vy:0,a:0,ph:0,o:0,or:.3});return sc};
 const OLD={};let deep=0,all=0,worst=0,inCv=0,cvN=0,jump=0,atOne=0,still=0;
 const run=(C,secs,sch,after)=>{dinos=[];schools=sch?[fish(...C)]:[];P.x=C[0];P.y=C[1]+4;let t=0;for(const k of COMP)for(let q=0;q<80;q++){const x=C[0]+(R()-.5)*9,y=C[1]+(R()-.5)*9;if(swimOk(x,y,SP[k])){mk(k,x,y);break}}const n0=dinos.length;
  for(let i=0;i<secs/DT;i++){now+=DT;const pos=dinos.map(d=>[d.x,d.y]);for(const d of dinos){const ox=d.x,oy=d.y;updDino(d,DT);d.avx=(d.x-ox)/DT}separate();crdApart(DT);dinos.forEach((d,j)=>{const m=Math.hypot(d.x-pos[j][0],d.y-pos[j][1]);if(i*DT>=after)jump=Math.max(jump,m/DT);assert.ok(Number.isFinite(d.x+d.ang))});
   if(sch&&schools[0].f.length<6)schools[0]=fish(...C);
   if(i*DT<after)continue;for(let a=0;a<dinos.length;a++)for(let b=a+1;b<dinos.length;b++){const A=dinos[a],B=dinos[b];if(crdPair(A,B)||Math.hypot(A.x-B.x,A.y-B.y)>8)continue;const g=-crdBetween(A,B);all++;if(g>.25)deep++;worst=Math.max(worst,g)}
   if(i%20===0){cvN++;inCv+=dinos.filter(d=>near2(d,{x:C[0],y:C[1]})<14&&seaCove(d.x,d.y)&&!seaKeen(d)).length;atOne=Math.max(atOne,dinos.filter(d=>d.goal==='fish'&&d.tgt===schools[0]).length)}}
  return n0};
 const zero=()=>{deep=all=worst=inCv=cvN=jump=atOne=0};
 const report=n=>console.log(n,'deep',(100*deep/Math.max(1,all)).toFixed(1)+'% worst',worst.toFixed(2),'in cove',(inCv/Math.max(1,cvN)).toFixed(2),'at a school',atOne,'fastest',jump.toFixed(1));
 for(const C of CV.slice(0,4))run(C,90,1,45);report('coves');const cov=[deep/Math.max(1,all),inCv/cvN,atOne,jump];zero();
 run(OP[0],90,1,25);report('open sea');
 assert.ok(cov[0]<.06,'bodies overlap in a cove '+cov[0]);assert.ok(cov[1]<1.7,'too many in a cove '+cov[1]);assert.equal(cov[2],1);assert.ok(cov[3]<6.5,'no jumps '+cov[3]);
 assert.ok(deep/Math.max(1,all)<.05,'bodies overlap at sea '+deep/all);assert.equal(atOne,1);
 console.log('PASS sea animals: room for each body, one to a school, one to a cove');
}
`);
