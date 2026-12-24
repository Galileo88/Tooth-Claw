/* Run with node tests/crowds.cjs. Land animals keep out of each other, nose to tail, and don't stay stuck. */
require('./game-fixture.cjs')(`
{
  parts=[];texts=[];drops=[];carcs=[];nests=[];walls=[];fires=[];toast=()=>{};burst=()=>{};puff=()=>{};svBase();state='play';P.alive=false;P.wake=0;NET.role=null;hitPlayer=()=>{};
  /* their real outlines: nose, tail and half-width in tiles */
  const BD={raptor:[.92,1.1,.21],trike:[1.95,2.54,.68],rex:[3.36,4.13,.73],bronto:[3.11,3.97,.62],para:[1.32,1.75,.4],stego:[1.25,2.21,.57],mammoth:[1.78,1.29,.59],pachyrhino:[1.53,2.18,.55]};
  for(const[k,[F,B,W]]of Object.entries(BD))MD[k]=SPR[k]={ex:[-B*TU,F*TU,-W*TU,W*TU],h:20,rad:F*TU,mouth:F*.8};
  const DT=1/30,flat=(x,y)=>{const h=cliffH(x,y);for(let r=2;r<=15;r+=2)for(let a=0;a<16;a++){const u=x+Math.cos(a*PI/8)*r,v=y+Math.sin(a*PI/8)*r;if(!land(u,v)||!canStand(u,v,.4)||Math.abs(cliffH(u,v)-h)>2||fordAt(u,v))return false}return true};
  let O=null;for(let t=0;t<20000&&!O;t++){const x=30+R()*(N-60),y=30+R()*(N-60);if(canStand(x,y,.4)&&flat(x,y))O=[x,y]}
  assert.ok(O,'open ground');for(let j=-20;j<=20;j++)for(let i=-20;i<=20;i++){const L=pg[(Math.floor(O[1])+j)*N+Math.floor(O[0])+i];if(L)for(const p of[...L])if(solidR(p))delProp(p)}
  [P.x,P.y]=O;
  const mk=(k,x,y,a,g,o={})=>{const d=svDino({k,x,y,a,hp:SP[k].hp,g,hun:0});Object.assign(d,{ang:a,wOn:true,hd:a,wm:'rest',wv:0,wtm:99,mt:99,side:R()<.5?-1:1},o);dinos.push(d);return d};
  let ov=0,all=0,mine=()=>true;const tick=()=>{now+=DT;frameNo++;for(const d of dinos)d.drF=frameNo;dinos=dinos.filter(mine);world(DT);const L=dinos.filter(d=>live(d)&&mine(d));
   for(const d of L){all++;if(L.some(o=>o!==d&&!crdPair(d,o)&&crdBetween(d,o)<-.15))ov++}};mine=d=>d.g>=900;
  const share=()=>{const s=ov/all;ov=all=0;return s};
  // The gap between two bodies is measured nose to tail, not middle to middle.
  dinos=[];const a=mk('rex',O[0],O[1],0,901),b=mk('trike',O[0]+3,O[1]+.3,PI/2,902);
  assert.ok(crdBetween(a,b)<-.5,'its head is in the other one');b.x=O[0]+5.2;assert.ok(crdBetween(a,b)>0);b.x=O[0];b.y=O[1]+3;b.ang=0;assert.ok(crdBetween(a,b)>.5,'side by side is fine');
  // Put down on top of each other, they ease apart, and stay apart.
  for(const k of['trike','bronto','pachyrhino']){dinos=[];for(let i=0;i<3;i++)mk(k,O[0]+i*1.2,O[1]+i*.6,R()*TAU,903,{wtm:2,mt:2});for(let i=0;i<8*30;i++)tick();share();for(let i=0;i<25*30;i++)tick();const s=share();assert.ok(s<.2,k+' at rest, in each other '+(s*100).toFixed(0)+'%')}
  // Two herds walking straight at each other pass through without walking through each other, and get there.
  let cr=[0,0];for(const[p,q]of[['para','trike'],['stego','para'],['mammoth','pachyrhino'],['bronto','stego']]){dinos=[];const put=(k,s,g)=>{for(let i=0;i<3;i++)mk(k,O[0]+s*(9+(i%2)*4),O[1]+(i-1)*2.4,s>0?PI:0,g)};put(p,-1,904);put(q,1,905);
   for(const g of[904,905]){const L=dinos.find(d=>d.g===g),s=g===904?1:-1;assert.ok(wGo(L,O[0]+s*10,O[1],'go',.9));L.trip=1;L.crumb=[[L.x,L.y]]}
   for(let i=0;i<34*30;i++)tick();for(const g of[904,905]){const L=dinos.find(d=>d.g===g),s=g===904?1:-1;assert.ok((L.x-O[0])*s>5,L.k+' got across, '+((L.x-O[0])*s).toFixed(1))}cr[0]+=ov;cr[1]+=all;share()}
  assert.ok(cr[0]/cr[1]<.12,'crossing, in each other '+(cr[0]/cr[1]*100).toFixed(0)+'%');
  // A hunter and its prey, and a mother and her young, may touch.
  dinos=[];const r=mk('raptor',O[0],O[1],0,906),t=mk('trike',O[0]+1.5,O[1],0,907);r.tgt=t;assert.ok(crdPair(r,t)&&crdPair(t,r));r.tgt=null;assert.ok(!crdPair(r,t));t.mom=r;assert.ok(crdPair(r,t));
  // Nothing in the way: it goes just as it meant to.
  dinos=[r];r.cT=0;assert.deepEqual([...crdSteer(r,1.2,2,DT)],[1.2,1]);
  // Something in the way: it turns off a little before it gets there.
  t.mom=null;dinos=[r,t];t.x=r.x+3.6;t.y=r.y+.2;t.ang=PI/2;r.cT=0;const w=crdSteer(r,0,2.4,DT);assert.ok(Math.abs(w[0])>.2||w[1]<1,'steers round');
  // Wedged: after a second of getting nowhere it tries another way; one only following stops and watches.
  dinos=[r];r.cO=0;r.uX=null;r.uK=0;r.goal=null;let turned=false;for(let i=0;i<60&&!turned;i++){now+=DT;turned=crdFree(r,0,2,DT)!==0}assert.ok(turned,'tries another way');
  Object.assign(r,{uX:null,uK:0,uT:0,uW:0,goal:'shadow'});let stood=false;for(let i=0;i<300&&!stood;i++){now+=DT;stood=crdFree(r,0,2,DT)===null}assert.ok(stood,'stops to watch');
  console.log('PASS crowds: bodies, easing apart, crossing herds, steering and getting unstuck');
}`);
