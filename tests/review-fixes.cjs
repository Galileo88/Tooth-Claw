/* Run with node tests/review-fixes.cjs. Findings of the December 26 review: geysers outlast eruption stones, the young are born inside
   their pen, pens notice their walls at once, pickups take what fits, the compy that can warn does, and one stamina bar. */
require('./game-fixture.cjs')(`
{
 state='play';P.alive=true;P.wake=0;parts=[];texts=[];dinos=[];drops=[];carcs=[];nests=[];PL=[P];MEP=P;for(const k of Object.keys(NAMES))ICO[k]={u:'',w:8,h:8};for(const k of Object.keys(SP))SPR[k]??={};const said=[];
 toast=s=>said.push(s);vox=()=>1;sfx=sfxAt=()=>0;WSET.dmg='normal';now=1000;P.slots=['hand',...Array(7).fill(null)];P.bag=Array(16).fill(null);P.sel=0;
 /* a geyser that has erupted stays, however many stones the volcano leaves; and one an older version lost comes back */
 {svBase();const G=props.filter(p=>p.gy);assert.ok(G.length);for(const g of G){g.er=.03;geyserTick(g,.05);assert.ok(g.er)}
  let S;for(let y=20;y<N-20&&!S;y++)for(let x=20;x<N-20;x++)if(walk(x,y)&&walk(x+1,y)&&!looseBlocked({x,y})&&!rampZone(x,y)&&eruStone(x,y)){S=[x,y];break}
  P.x=S[0]+30;P.y=S[1]+30;for(let i=0;i<60;i++)eruStone(...S);assert.equal(props.filter(p=>p.k==='stones'&&p.er).length,ERU_ST);assert.equal(props.filter(p=>p.gy).length,G.length);
  for(const p of props.filter(p=>p.k==='stones'&&p.er))delProp(p);assert.equal(svRemoved.size,0,'nothing of the island is gone');
  const sv=JSON.parse(JSON.stringify(svMake())),t=props.find(p=>p.k==='tree');sv.props.gone=[G[0]._i,t._i];sv.drops=[{drop:1,k:'stone',x:S[0],y:S[1],b:0}];svApply(sv);assert.ok(props.includes(G[0]),'the geyser is back');assert.ok(!props.includes(t),'a felled tree is not');
  const st=props.filter(p=>p.k==='stones'&&p.er);assert.deepEqual(st.map(p=>p.er),[2],'a stone from before: not one of the forty')}
 pg.fill(null);walls=[];fires=[];dinos=[];NBOXES.length=0;THERM.length=0;props=[];drops=[];carcs=[];nests=[];svBase();clk=phaseClk(.45);time=clkPhase(clk);
 let S=null;for(let y=14;y<N-14&&!S;y++)out:for(let x=14;x<N-26;x++){for(let u=-6;u<=16;u++)for(let v=-6;v<=16;v++)if(!walk(x+u,y+v)||lmq(x+u,y+v)||cliffH(x+u,y+v)!==cliffH(x,y))continue out;if(eggBad({x:x+.5,y:y+.5},'cmpegg'))continue;S=[x,y];break}const[X,Y]=S;
 const w=(ax,ay,bx,by)=>addProp({k:'logw',x:(ax+bx)/2,y:(ay+by)/2,ax,ay,bx,by,d:ax===bx?0:2,v:0,hp:120,open:0,sh:0,rg:0});
 /* an L-shaped pen: 8x8 without its top right quarter */
 for(let i=0;i<4;i++){w(X+i,Y,X+i+1,Y);w(X+4+i,Y+4,X+5+i,Y+4);w(X+4,Y+i,X+4,Y+i+1);w(X+8,Y+4+i,X+8,Y+5+i)}for(let i=0;i<8;i++){w(X,Y+i,X,Y+i+1);w(X+i,Y+8,X+i+1,Y+8)}
 const at={x:X+1.5,y:Y+1.5},inL=d=>penOf(at).has(Math.floor(d.y)*N+Math.floor(d.x));assert.ok(penOf(at));
 for(const[u,v]of[[.7,.7],[3.3,.7],[.7,7.3],[7.3,4.7],[2,2]])for(const k of['trike','compy'])for(let r=0;r<8;r++){dinos=[];const b=addProp({k:'nbox',x:X+u,y:Y+v,v:0,sh:0,rg:0});boxAdd(b,k,4,NPID);nboxTick(HATCH_T*2);assert.equal(dinos.length,4);
  for(const d of dinos){assert.ok(inL(d),k+' hatched outside at '+u+','+v);assert.ok(near2(d,b)>.3&&near2(d,b)<1.2);assert.ok(dinos.every(o=>o===d||near2(o,d)>.15))}delProp(b)}
 /* the same whatever you're doing yourself: out on a raft, riding, or in the air */
 for(const st of[{riding:1},{mnt:2},{mnt:5,fly:1}]){Object.assign(P,st);for(const k of['trike','compy']){dinos=[];const b=addProp({k:'nbox',x:X+2,y:Y+2,v:0,sh:0,rg:0});boxAdd(b,k,4,NPID);nboxTick(HATCH_T*2);assert.equal(dinos.length,4);for(const d of dinos)assert.ok(inL(d)&&near2(d,b)>.45&&near2(d,b)<1.2&&dinos.every(o=>o===d||near2(o,d)>.15),k+' hatched in the box while you '+JSON.stringify(st));delProp(b)}Object.assign(P,{riding:0,mnt:0,fly:0})}
 /* crowded in by rocks: still beside it, apart, and never in the box */
 {const b=addProp({k:'nbox',x:X+2,y:Y+2,v:0,sh:0,rg:0}),R1=[];for(let a=0;a<8;a++)R1.push(addProp({k:'rock',x:b.x+Math.cos(a*PI/4)*.8,y:b.y+Math.sin(a*PI/4)*.8,rs:'rock',sz:1,amt:5,v:0,sh:0,rg:0}));dinos=[];boxAdd(b,'trike',4,NPID);nboxTick(HATCH_T*2);for(const d of dinos)assert.ok(inL(d)&&near2(d,b)>.3&&dinos.every(o=>o===d||near2(o,d)>.15),'crowded');for(const p of[b,...R1])delProp(p)}
 {const mk=(x,y)=>{const d=addBig('mammoth',X+x,Y+y,NPID,{mode:'stay'});d.baby=false;d.age=1;paraSet(d);d.fed=1;return d};for(const[a,b]of[[[3.2,1.6],[7.2,5]],[[1.5,1.5],[1.6,6.5]]]){dinos=[];const p=mk(...a),q=mk(...b);p.layT=q.layT=0;now+=9;layK=0;layTick(1);const c=dinos.find(d=>d.baby);assert.ok(c&&inL(c),'the calf is in the pen')}}
 /* no box in a pen, but a wall beside it: they hatch on the box's side */
 {const g=walls[0];dinos=[];const b=addProp({k:'nbox',x:X+2.5,y:Y-.7,v:0,sh:0,rg:0});boxAdd(b,'para',4,NPID);nboxTick(HATCH_T*2);for(const d of dinos)assert.ok(d.y<Y,'through the wall');delProp(b);
 /* a wall goes or comes back, and the pen knows at once */
  delProp(g);assert.equal(penOf(at),null);addProp(g);assert.ok(penOf(at))}
 dinos=[];for(const q of walls.slice())delProp(q);[P.x,P.y]=[X+2,Y+2];
 /* pickups: both driftwood logs or neither; the nearest that fits; a saddle before the body on it */
 {const R0=room,G0=give;let L={};const got=[];room=k=>L[k]??0;give=(k,n)=>got.push(k+n);const p=addProp({k:'dlog',x:P.x+.1,y:P.y});L={log:1};said.length=0;pickLoose(p);assert.ok(!p.taken&&!got.length);assert.equal(said.pop(),'No room for both logs');
  const s=addProp({k:'stick',x:P.x+.6,y:P.y});L={log:1,wood:3};assert.equal(iTarget().p,s,'the stick, though the log is nearer');L={};assert.equal(iTarget().p,p,'nothing fits: the nearest');L={log:2,wood:1};assert.equal(iTarget().p,p);pickLoose(p);assert.deepEqual(got,['log2']);delProp(p);delProp(s);
  drops=[{drop:1,k:'bone',x:P.x+.2,y:P.y},{drop:1,k:'berry',x:P.x+.5,y:P.y}];L={berry:5};assert.equal(iTarget().p,drops[1]);L={berry:5,bone:1};assert.equal(iTarget().p,drops[0]);L={};assert.equal(iTarget().p,drops[0]);
  drops=[{drop:1,k:'berry',x:P.x+.1,y:P.y},{drop:1,k:'saddle',x:P.x+.3,y:P.y}];carcs=[{k:'mammoth',x:P.x+1,y:P.y,r:1.2,meat:5,max:5,a:0,sp:SP.mammoth,skin:0}];L={saddle:1,berry:1};assert.equal(iTarget().p,drops[1]);L={berry:1};assert.equal(iTarget().k,'carc','no room for it: the body');room=R0;give=G0;carcs=[];drops=[]}
 /* a hunter comes: the nearest compy warns, or the next if a cliff cuts the nearest off */
 {let who=[];vox=(d,c)=>{if(c==='C')who.push(d);return 1};const a=addTame(P.x+3,P.y,{mode:'stay'}),b=addTame(P.x-1,P.y,{mode:'stay'}),f=svDino({k:'imperobator',x:P.x+7,y:P.y,a:0,hp:99,g:++gid,hun:0});f.st='chase';dinos.push(f);MUC.t=-1e9;
  const go=()=>{who=[];now+=200;f.wrT=f.wrL=-1e9;f.wrC=0;for(let i=0;i<4;i++){now+=.5;for(const d of[b,a]){d.wcT=0;d.wr2=0;tameWatch(d,.5)}}return who[0]};assert.equal(go(),a);const lv=lvlGap;lvlGap=(p,q)=>p===a||q===a;assert.equal(go(),b);lvlGap=lv;vox=()=>1;dinos=[]}
 /* one stamina bar: the same on foot and on every mount; too little for a trumpet is enough for a charge */
 {const mk=k=>{const d=addBig(k,P.x,P.y,NPID,{mode:'wait'});d.baby=false;d.age=1;d.sad=1;paraSet(d);d.hp=d.sp.hp;P.cd=0;mountUp(d);P.hop=0;P.chg=P.chgCd=P.eat=P.stun=0;assert.ok(P.mnt);return d},off=()=>{P.mnt=0;P.chg=0;dinos=[]};
  P.ex=false;P.sta=43;for(const k in MOUNT){mk(k);assert.equal(P.sta,43);assert.ok(Math.abs(staDrain()*MOUNT[k].sta-100)<1e-9);off()}assert.ok(Math.abs(staDrain()*12-100)<1e-9);
  P.sta=10;mk('mammoth');said.length=0;rideCharge();assert.equal(P.sta,10);assert.ok(!(P.chg>0)&&said.length);P.sta=14;now+=9;rideCharge();assert.equal(P.sta,0);assert.ok(P.chg>0);off();P.sta=10;mk('trike');rideCharge();assert.equal(P.sta,1);off();WSET.inf=1;P.sta=100;mk('mammoth');rideCharge();assert.equal(P.sta,100);off();WSET.inf=0}
 console.log('PASS review fixes: geysers, births, pens, pickups, warnings and one stamina bar')
}
`);
