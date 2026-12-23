/* Run with node tests/carcass-leftovers.cjs. However much hunters have bitten off, you can work a carcass to the end. */
require('./game-fixture.cjs')(`
{
 state='play';dinos=[];carcs=[];parts=[];texts=[];drops=[];svBase();for(const k of Object.keys(NAMES))ICO[k]={u:'',w:8,h:8};
 P.knife=1;P.wake=0;let ran=0;
 const make=k=>{carcs=[];return mkCarc({k,sp:SP[k],x:P.x+.6,y:P.y,ang:0})};
 // Take whatever it offers next, as the Use button does, until there's nothing left to take.
 const work=c=>{const got={raw:0,fish:0,hide:0,bone:0};
  for(let i=0;i<60;i++){carcTick(.05);if(c.fade)break;const job=carcJob(c);if(!job)break;for(const k in got)P.inv[k]=0;P.knife=1;P.dur={};updInv();
   if(job==='Skin')skinDone(c);else{P.grab=P.cd=0;interactCarc(c);if(P.grabFn)P.grabFn();P.grabFn=null;P.grab=0}
   for(const k in got)got[k]+=P.inv[k]||0}
  return got};
 // (what interact() does with a carcass, without having to stand at it)
 const it0=iTarget;const interactCarc=c=>{iTarget=()=>({k:'carc',c});interact();iTarget=it0};
 for(const k of ['compy','raptor','trike','rex','stego','mammoth'])for(const eater of [null,'raptor','compy','saber','ptero','rex'])for(let bites=0;bites<60;bites++){
  const c=make(k),bones=c.bone;if(eater)c.meat-=HUN[eater].m*bites;else if(bites)break;if(c.meat<-1)break;
  const left=c.meat,got=work(c);ran++;
  assert.equal(got.bone,bones,k+' bones after '+bites+' bites by '+eater);
  assert.equal(got.raw,Math.max(0,Math.round(left+1e-9)),k+' meat from '+left);assert.ok(c.fade>0,'finished')}
 // A scrap is bones at once, not when it rots; half a portion is one more piece.
 let c=make('raptor');c.hide=0;c.skinned=1;c.meat=.4;assert.equal(carcJob(c),null);carcTick(.05);assert.ok(c.bones);assert.equal(carcJob(c),'Take bones');
 c=make('raptor');c.hide=0;c.skinned=1;c.meat=.5;carcTick(.05);assert.ok(!c.bones);assert.equal(carcJob(c),'Take meat');
 // Bitten between your own cuts too; and a hide not yet torn is still offered first.
 c=make('trike');c.meat-=.7;carcTick(.05);assert.equal(carcJob(c),'Skin');
 // Co-op: the host gives a friend the same last piece.
 NET.role='host';c=make('raptor');c._n='h.c1';c.hide=0;c.skinned=1;c.meat=.6;
 const w={rp:{...P,remote:1},pid:'g',out:[],send(m){this.out.push(m)}};NET.conns=[w];PL=[P,w.rp];
 netHostMsg(w,{t:'claim',id:netId(),op:'meat',r:'h.c1',args:{tool:'knife'},s:netMe()});const a=w.out.pop();assert.ok(a&&a.items,'given');assert.equal(c.meat,0);NET.role=null;
 console.log('PASS carcasses worked to the end after any number of bites',ran);
}
`);
