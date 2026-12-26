/* Run with node tests/coop-pets.cjs. Playing with a friend: eggs, meals and saddles go through the host, one at a time, and what a
   friend sees of your pets keeps up. Transport is offline; each packet is cloned. */
require('./game-fixture.cjs')(`
{
 state='play';P.alive=true;P.wake=0;parts=[];texts=[];dinos=[];drops=[];carcs=[];nests=[];pg.fill(null);walls=[];fires=[];NBOXES.length=0;THERM.length=0;props=[];svBase();clk=phaseClk(.45);time=clkPhase(clk);now=1000;WSET.dmg='normal';
 for(const k of Object.keys(NAMES))ICO[k]={u:'',w:8,h:8};for(const k of Object.keys(SP))SPR[k]??={};const said=[];toast=s=>said.push(s);vox=()=>1;sfx=sfxAt=()=>0;P.slots=['hand',...Array(7).fill(null)];P.bag=Array(16).fill(null);P.sel=0;
 let S=null;for(let y=14;y<N-14&&!S;y++)out:for(let x=14;x<N-26;x++){for(let u=-3;u<=12;u++)for(let v=-3;v<=12;v++)if(!walk(x+u,y+v)||lmq(x+u,y+v)||cliffH(x+u,y+v)!==cliffH(x,y))continue out;if(eggBad({x:x+.5,y:y+.5},'cmpegg'))continue;S=[x,y];break}const[X,Y]=S;[P.x,P.y]=[X+3,Y+3];
 const clone=x=>JSON.parse(JSON.stringify(x)),peer=pid=>({rp:Object.assign(mkP(),{x:P.x,y:P.y,remote:1,pid,alive:true}),pid,out:[],send(m){this.out.push(clone(m))}});
 const a=peer('ga'),b=peer('gb');NET.role='host';PL=[P,a.rp,b.rp];MEP=P;NET.conns=[a,b];const box=addProp({k:'nbox',x:X+4.5,y:Y+4.5,v:0,sh:0,rg:0,_n:'h.b'});netWReset();
 const ask=(w,op,r,args,inv)=>{const s=netMe();s.inv={...inv};w.out.length=0;netHostMsg(w,clone({t:'claim',id:netId(),op,r,args,s}));const m=w.out.find(m=>m.t==='receipt');assert.ok(m,op+' is answered');return m.items};
 /* two of them put compy eggs in at once: both count, and what's over the four stays in the pack */
 assert.deepEqual(ask(a,'boxPut',netRef(box),{egg:'cmpegg'},{cmpegg:3}),{cmpegg:-3});assert.deepEqual(ask(b,'boxPut',netRef(box),{egg:'cmpegg'},{cmpegg:3}),{cmpegg:-1});assert.equal(box.inc,4);assert.equal(ask(b,'boxPut',netRef(box),{egg:'cmpegg'},{cmpegg:2}),null);
 assert.equal(a.rp.sv.inv.cmpegg,0);assert.equal(ask(a,'boxPut',netRef(box),{egg:'cmpegg'},{}),null,'none to put');
 box.inc=0;delete box.its;assert.deepEqual(ask(a,'boxPut',netRef(box),{egg:'paraegg'},{paraegg:1}),{paraegg:-1});assert.equal(box.own,'ga');assert.equal(ask(b,'boxPut',netRef(box),{egg:'paraegg'},{paraegg:1}),null,'theirs');box.eggs=2;assert.equal(ask(b,'boxTake',netRef(box),{space:1},{}),null);assert.deepEqual(ask(b,'boxTake',netRef(box),{space:9},{}),{egg:2});assert.equal(ask(a,'boxTake',netRef(box),{space:9},{}),null);
 /* a box that's only warming sends nothing; one that hatches does. The same for a geyser */
 {const g=addProp({k:'therm',gy:1,x:X+7.5,y:Y+7.5,v:0,sz:1,ph:0,ang:0,sh:0,rg:0});g.gt=50;netWScan();netWFlush();for(let i=0;i<20;i++){nboxTick(.25);geyserTick(g,.25);netWScan();assert.equal(netWFlush(),null,'quiet')}g.er=.1;geyserTick(g,.2);assert.ok(Math.abs(netWFlush().c[0][1].gt-g.gt)<.01);
  nboxTick(HATCH_T*4);assert.ok(netWFlush().c.some(([r])=>r===netRef(box)));assert.ok(!box.inc);delProp(g)}
 dinos=[];const mk=(k,own,x=0)=>{const d=addBig(k,P.x+.6+x,P.y,own,{mode:'wait'});d.baby=false;d.age=1;d.sad=0;paraSet(d);d.hp=d.sp.hp;d.nid=++NET.ids;return d};
 /* saddles: one tap, one saddle, however fast the next */
 {const d=mk('para','ga');assert.deepEqual(ask(a,'petSaddle',d.nid,{},{saddle:1}),{saddle:-1});assert.ok(d.sad);assert.equal(ask(a,'petSaddle',d.nid,{},{saddle:1}),null);assert.equal(ask(b,'petUnsaddle',d.nid,{},{}),null,'not theirs');assert.deepEqual(ask(a,'petUnsaddle',d.nid,{},{}),{saddle:1});assert.ok(!d.sad&&!d.mdk);assert.equal(ask(a,'petUnsaddle',d.nid,{},{}),null);d.dying=1;assert.equal(ask(a,'petSaddle',d.nid,{},{saddle:1}),null,'dead')}
 /* meals: spent only if eaten */
 {const F0=feedNo;let no=null;feedNo=()=>no;const d=mk('trike','ga');assert.deepEqual(ask(a,'petFeed',d.nid,{},{grain:2}),{grain:-1});assert.ok(d.fed);no='has eaten';assert.equal(ask(a,'petFeed',d.nid,{},{grain:2}),null);no=null;assert.equal(ask(b,'petFeed',d.nid,{},{grain:2}),null,'not theirs');feedNo=F0;
  const c=svDino({k:'mammoth',x:P.x+1,y:P.y,a:0,hp:40,g:++gid,hun:0,b:1,age:.3});dinos.push(c);c.nid=++NET.ids;assert.deepEqual(ask(a,'calfFeed',c.nid,{},{grain:9}),{grain:-1});assert.equal(ask(b,'calfFeed',c.nid,{},{grain:9}),null,'still chewing');assert.equal(c.tru,1);c.chw=0;c.x+=30;assert.equal(ask(a,'calfFeed',c.nid,{},{grain:9}),null,'too far');c.x-=30;while(!c.dead){c.chw=0;assert.deepEqual(ask(a,'calfFeed',c.nid,{},{grain:9}),{grain:-1})}assert.ok(dinos.some(d=>d.tame&&d.k==='mammoth'&&d.own==='ga'))}
 /* ---- and in the friend's game ---- */
 const H=mk('para',NPID,2);H.baby=true;H.age=0;paraSet(H);H.hp=H.sp.hp;const wire=()=>clone(netDSnap(H)),snap=()=>netSnap({clk,day:1,d:[wire()],pl:[]});
 const w0=wire();NET.role='guest';NET.conns=[];PL=[P];const sent=[];NET.hc={send(m){sent.push(clone(m))}};NET.claim=null;NET.mir=new Map();dinos=[];netSnap({clk,day:1,d:[w0],pl:[]});const g=NET.mir.get(H.nid),same=t=>{assert.ok(Math.abs(g.r-H.r)<.02,t+' reach '+g.r+' '+H.r);assert.ok(Math.abs(g.sp.hp-H.sp.hp)<=1,t+' health '+g.sp.hp+' '+H.sp.hp);assert.ok(Math.abs(g.hp-H.hp)<.02,t);assert.equal(g.mdk||null,H.mdk||null,t+' look');assert.equal(!!g.baby,!!H.baby)};same('new');
 for(const f of[.3,.6,.97]){H.age=f;paraSet(H);snap();same('at '+f)}H.age=1;H.baby=false;paraSet(H);snap();same('grown');H.hp=11;H.sad=1;paraSet(H);snap();same('saddled');assert.equal(g.mdk,'para_s');H.sad=0;paraSet(H);snap();same('unsaddled');
 const last=()=>sent.filter(m=>m.t==='claim').pop(),reply=items=>netReceipt({id:last().id,items});H.sad=1;paraSet(H);snap();for(const k in P.inv)P.inv[k]=0;P.cd=0;
 petUnsaddle(g);assert.equal(last().op,'petUnsaddle');assert.equal(last().r,H.nid);assert.ok(!(P.inv.saddle>0),'on the host\\'s word');const n=sent.length;petUnsaddle(g);assert.equal(sent.length,n,'one at a time');reply({saddle:1});assert.equal(P.inv.saddle,1);assert.ok(!g.sad&&!g.mdk);
 g.sad=1;petUnsaddle(g);reply(null);assert.equal(P.inv.saddle,1,'turned down: no saddle');assert.equal(NET.claim,null);
 NBOXES.length=0;const gb=addProp({k:'nbox',x:P.x+.5,y:P.y,v:0,sh:0,rg:0,_n:'h.z'});NET.byN.set('h.z',gb);P.inv.cmpegg=3;P.slots[1]='cmpegg';P.sel=1;nboxTap(gb);assert.equal(last().op,'boxPut');assert.equal(P.inv.cmpegg,3);assert.ok(!gb.inc);reply({cmpegg:-2});assert.equal(P.inv.cmpegg,1);assert.equal(gb.inc,2);
 const t0=gb.it;nboxTick(5);assert.ok(Math.abs(gb.it-t0+5)<1e-6,'it counts down here too');nboxTick(HATCH_T*9);assert.equal(gb.inc,2,'and waits for the host to hatch');NET.wq.c.clear();NET.wq.a.clear();netWScan();assert.equal(netWFlush(),null,'a friend never sends its copy');NET.role=null;NET.hc=null;
 console.log('PASS co-op pets: eggs, meals and saddles through the host, sizes and saddles kept up, and quiet boxes')
}
`);
