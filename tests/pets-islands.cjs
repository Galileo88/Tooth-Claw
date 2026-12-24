/* Run with node tests/pets-islands.cjs. Pets stay on the land they hatched on: leave by sea and they go home or wait, and join you
   again when you're back. And where eggs hatch: warm ones not in the snow, none on the volcano's island. */
require('./game-fixture.cjs')(`
{
 state='play';P.alive=true;P.wake=0;parts=[];texts=[];drops=[];carcs=[];nests=[];walls=[];fires=[];dinos=[];NBOXES.length=0;svBase();clk=phaseClk(.45);time=clkPhase(clk);WSET.dmg='none';now=1000;MUC.t=-1e9;PL=[P];MEP=P;for(const k of Object.keys(NAMES))ICO[k]={u:'',w:8,h:8};for(const k of Object.keys(SP))SPR[k]??={};
 const said=[];toast=s=>said.push(s);vox=()=>1;sfx=sfxAt=()=>0;const heard=s=>said.splice(0).some(q=>q.includes(s));
 /* open ground on each island, well inside it */
 const spot=(th,no)=>{let b=null,bs=-1;for(let y=8;y<N-8;y+=2)for(let x=8;x<N-8;x+=2){if(ISL[HI[y*N+x]]?.th!==th||no&&LAND[y*N+x]===no)continue;if(!walk(x,y))continue;let s=0;for(let u=-6;u<=6;u+=2)for(let v=-6;v<=6;v+=2)if(walk(x+u,y+v)&&!lmq(x+u,y+v)&&cliffH(x+u,y+v)===cliffH(x,y)&&!(pg[(y+v)*N+x+u]||[]).some(p=>solidR(p)))s++;if(s>bs){bs=s;b=[x+.5,y+.5]}}return b};
 const A=spot(0),C=spot(1),V=spot(2),at=q=>({x:q[0],y:q[1]});assert.ok(A&&C&&V);
 // Each island is its own land; standing in the shallows still counts, far out to sea doesn't.
 assert.ok(landOf(at(A))&&landOf(at(C))&&landOf(at(V)));assert.equal(new Set([A,C,V].map(q=>landOf(at(q)))).size,3);let sea=null;for(let y=4;y<N-4&&!sea;y+=2)for(let x=4;x<N-4;x+=2)if(OCN[y*N+x]&&!landOf({x,y})){sea=[x,y];break}assert.ok(sea);
 assert.ok(sameLand(at(A),at(A))&&!sameLand(at(A),at(C))&&!sameLand(at(A),at(sea)));{let sh=null;for(let y=5;y<N-5&&!sh;y++)for(let x=5;x<N-5;x++)if(OCN[y*N+x]&&LAND[y*N+x+2]===landOf(at(A))&&OCN[y*N+x+1]){sh=[x+.5,y+.5];break}assert.ok(sh&&sameLand(at(A),at(sh)),'just off the beach')}
 const go=(d,secs,f,seen)=>{for(let i=0;i<secs*20;i++){now+=.05;frameNo++;AST.n=0;NAV.t-=.05;if(NAV.t<=0)navUpdate((P.y|0)*N+(P.x|0));d.drF=seen?frameNo:-9;updDino(d,.05);if(f&&f())return true}return false},to=q=>{[P.x,P.y]=q};
 const mk=(kind,q)=>{let d;if(kind==='compy')d=addTame(q[0]+1,q[1],{mode:'follow',nm:'Bit'});else{d=addBig(kind,q[0]+1,q[1],NPID,{mode:'follow',nm:'Fern'});d.baby=false;d.age=1;paraSet(d);d.hp=d.sp.hp}return d};
 for(const kind of['compy','para','trike'])for(const home of[true,false]){dinos=[];for(const p of[...NBOXES])delProp(p);to(A);const box=home?addProp({k:'nbox',x:A[0]+3,y:A[1]+2,v:0,sh:0,rg:0}):null,d=mk(kind,A);dinos=[d];if(box){d.hx=box.x;d.hy=box.y;d.box=box}go(d,2);said.length=0;
  /* off to sea, then ashore elsewhere, for minutes, never on screen: it doesn't come */
  to(sea);go(d,3);assert.ok(heard("can't cross the sea"),kind+' says so');const n0=said.length;to(C);let off=0;go(d,90,()=>{if(landOf(d)!==landOf(at(A)))off++});assert.equal(off,0,kind+' stays on its land');assert.equal(d.mode,'follow');assert.equal(said.length,n0,'said once');
  const p=box||d.lfA;assert.ok(near2(d,p)<PARA_HOME,kind+(home?' went home ':' waits ')+near2(d,p).toFixed(1));if(box&&d.own)assert.ok(paraHome(d),'safe at home');
  /* back again: it's with you */
  to([A[0]-2,A[1]-1]);go(d,40,()=>near2(d,P)<4.6);assert.ok(near2(d,P)<4.6&&!d.lfA,kind+' is back with you '+near2(d,P).toFixed(1))}
 // The catch-up for one that's stuck never puts it across the water.
 {dinos=[];to(C);const d=mk('compy',A);for(let i=0;i<40;i++)petCatch(d,[2.5,2,3]);assert.equal(landOf(d),landOf(at(A)));to([A[0]+4,A[1]]);d.x=A[0]-3;petCatch(d,[2.5,2,3]);assert.ok(near2(d,P)<4)}
 // One big pet along at a time, on each land: one here has nothing to do with one there. A nest box over the sea is no home.
 {dinos=[];for(const p of[...NBOXES])delProp(p);const a=mk('para',A),b=mk('trike',C);petDo(b,{md:'follow'},NPID);assert.deepEqual([a.mode,b.mode],['follow','follow']);b.x=A[0]-1;b.y=A[1];petDo(b,{md:'follow'},NPID);assert.equal(a.mode,'wait');const x=addProp({k:'nbox',x:C[0],y:C[1],v:0,sh:0,rg:0});a.hx=x.x;a.hy=x.y;a.box=null;assert.equal(petHome(a),null);delProp(x)}
 // Eggs: warm ones anywhere but the snow and the volcano's island; cold ones only in the snow. The egg stays with you, and it says why.
 {const E=['cmpegg','paraegg','trikegg'];for(const e of E)assert.deepEqual([eggBad(at(A),e),eggBad(at(C),e),eggBad(at(V),e)],[null,'cold','hot'],e);EGG_COLD.testegg=1;assert.deepEqual([A,C,V].map(q=>eggBad(at(q),'testegg')),['warm',null,'hot']);delete EGG_COLD.testegg;
  P.slots=['hand',...Array(7).fill(null)];P.bag=Array(16).fill(null);P.sel=0;dinos=[];for(const e of E)P.inv[e]=0;P.inv.paraegg=1;for(const[q,w]of[[C,'too cold'],[V,'too hot']]){to(q);const x=addProp({k:'nbox',x:q[0]+.9,y:q[1],v:0,sh:0,rg:0});assert.ok(iTarget().label.includes(w),iTarget().label);said.length=0;nboxTap(x);assert.ok(!x.inc&&P.inv.paraegg===1);assert.ok(heard(w));delProp(x)}
  to(A);const x=addProp({k:'nbox',x:A[0]+.9,y:A[1],v:0,sh:0,rg:0});assert.equal(iTarget().label,'Put in parasaur egg');nboxTap(x);assert.ok(x.inc&&P.inv.paraegg===0);delProp(x);
  /* one already warming in the snow, from before, still hatches there */const o=addProp({k:'nbox',x:C[0],y:C[1],v:0,sh:0,rg:0,inc:1,it:1,ik:'para',own:NPID});nboxTick(2);const d=paraOf(NPID);assert.ok(d&&landOf(d)===landOf(at(C)));delProp(o)}
 console.log('PASS pets and islands: they stay on their land, go home or wait, join you again, and where eggs hatch');
}
`);
