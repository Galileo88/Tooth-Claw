/* Run with node tests/pets-ramps.cjs. Your pets go up and down the ramps after you and to their nest box, big ones too, and one
   that can't get to you catches up once it's out of sight. */
require('./game-fixture.cjs')(`
{
 state='play';P.alive=true;P.wake=0;parts=[];texts=[];drops=[];carcs=[];nests=[];walls=[];fires=[];dinos=[];svBase();clk=phaseClk(.45);time=clkPhase(clk);WSET.dmg='none';now=1000;MUC.t=-1e9;PL=[P];MEP=P;for(const k of Object.keys(NAMES))ICO[k]={u:'',w:8,h:8};for(const k of Object.keys(SP))SPR[k]??={};toast=()=>{};vox=()=>1;sfx=sfxAt=()=>0;
 assert.ok(PHG&&RMP.length);
 /* the kinds that never climb in the wild do as pets */
 assert.ok(lowOnly({k:'mammoth'})&&lowOnly({k:'pachyrhino'})&&!lowOnly({k:'mammoth',tame:1})&&!lowOnly({k:'trike'}));
 const mk=(kind,x,y)=>{let d;if(kind==='compy')d=addTame(x,y,{mode:'follow'});else{d=addBig(kind,x,y,NPID,{mode:'follow'});d.baby=false;d.age=1;paraSet(d);d.hp=d.sp.hp}return d};
 const go=(d,secs,done,seen=true)=>{let t=0;for(;t<secs;t+=.05){now+=.05;frameNo++;AST.n=0;NAV.t-=.05;if(NAV.t<=0)navUpdate((P.y|0)*N+(P.x|0));if(seen)d.drF=frameNo;updDino(d,.05);if(done())return t}return null};
 /* the foot and the head of ramps with room about them */
 const L=[];for(const r of RMP){const A=[r.x+r.nx*(RA1+3),r.y+r.ny*(RA1+3)],B=[r.x+r.nx*(RA0-3),r.y+r.ny*(RA0-3)];if([A,B].every(([x,y])=>canStand(x,y,1)&&walk(x+1,y)&&walk(x-1,y)&&walk(x,y+1)&&walk(x,y-1)&&canStand(x+1,y+1,.35)&&canStand(x-1,y-1,.35))&&cliffH(...B)-cliffH(...A)>CTH*.8)L.push([A,B])}
 assert.ok(L.length>=3,'ramps '+L.length);const T=L.slice(0,8);
 for(const kind of['compy','para','trike','pachyrhino','mammoth']){let ok=0,n=0,slow=0;for(const[a,b]of T)for(const[f,t]of[[a,b],[b,a]]){n++;dinos=[];[P.x,P.y]=t;P.mv=false;const d=mk(kind,...f);assert.ok(petOff(d,P));const s=go(d,30,()=>near2(d,P)<4.6&&!petOff(d,P));if(s!=null){ok++;slow=Math.max(slow,s)}}assert.ok(ok>=n*.8,kind+' '+ok+' of '+n)}
 /* home: the nest box is at the top, it's at the foot */
 {const[a,b]=T.find(([a,b])=>!near(b[0],b[1]).p.some(p=>solidR(p)&&Math.hypot(p.x-b[0],p.y-b[1])<1.4))||T[0];for(const kind of['compy','trike']){dinos=[];const x=addProp({k:'nbox',x:b[0],y:b[1],v:0,sh:0,rg:0}),d=mk(kind,...a);[P.x,P.y]=[a[0]+40<N?a[0]+40:a[0]-40,a[1]];d.box=x;d.hx=x.x;d.hy=x.y;petDo(d,{md:'stay'},NPID);assert.equal(d.box,x);assert.ok(go(d,30,()=>!homeOff(d,x))!=null,kind+' goes up home');delProp(x)}}
 /* no way to you: it stays put while you can see it, and turns up on your level once you can't */
 {const[a,b]=T[0],tp=tilePath;dinos=[];[P.x,P.y]=b;const q=T.map(([c])=>c).find(c=>Math.hypot(c[0]-b[0],c[1]-b[1])>12&&Math.hypot(c[0]-b[0],c[1]-b[1])<29)||[a[0]+(a[0]-b[0])*2,a[1]+(a[1]-b[1])*2];const d=mk('compy',...q);d.sp={...d.sp,spd:0,wsp:0};const mv=move;tilePath=()=>null;move=(e,x,y)=>{if(e!==d)mv(e,x,y)};
  if(near2(d,P)>8&&near2(d,P)<30){assert.equal(go(d,20,()=>near2(d,P)<5),null,'in sight, no jumps');d.drF=-9;const s=go(d,20,()=>near2(d,P)<5,false);assert.ok(s!=null&&s>LOST_T-1,'catches up '+s);assert.ok(!petOff(d,P))}tilePath=tp;move=mv}
 console.log('PASS pets and ramps: up, down, home and catching up');
}
`);
