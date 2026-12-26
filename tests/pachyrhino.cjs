/* Run with node tests/pachyrhino.cjs. Your own pachyrhinosaurus: its cold egg and wild nests, growing up, guarding you, the
   charge that throws a pack back and dazes it, breeding, saving and co-op. */
require('./game-fixture.cjs')(`
for(const[k,f]of[['mountUp',mountUp],['dismount',dismount]]){const g=(...a)=>{f(...a);P.hop=0};if(k==='mountUp')mountUp=g;else dismount=g}/* (the hop between, 42, has its own test) */
{
 state='play';P.alive=true;P.wake=0;parts=[];texts=[];drops=[];carcs=[];nests=[];pg.fill(null);walls=[];fires=[];dinos=[];NBOXES.length=0;THERM.length=0;props=[];svBase();
 clk=phaseClk(.45);time=clkPhase(clk);WSET.dmg='normal';now=1000;gid=1;MUC.t=-1e9;PL=[P];MEP=P;for(const k of Object.keys(NAMES))ICO[k]={u:'',w:8,h:8};for(const k of Object.keys(SP))SPR[k]??={};
 const said=[];toast=s=>said.push(s);vox=()=>1;sfx=sfxAt=()=>0;const heard=s=>said.splice(0).some(q=>q.includes(s));
 const open=(ok,W=13,H=10)=>{for(let y=20;y<N-20;y++)out:for(let x=20;x<N-20;x++){if(!ok({x:x+.5,y:y+.5}))continue;for(let u=-W;u<=W;u++)for(let v=-H;v<=H;v++)if(!walk(x+u,y+v)||lmq(x+u,y+v)||cliffH(x+u,y+v)!==cliffH(x,y))continue out;return[x+.5,y+.5]}return null};
 const S=open(p=>!eggBad(p,'prhegg')&&canSpawn(SP.pachyrhino,p.x,p.y,1)),W=open(p=>!eggBad(p,'cmpegg'));assert.ok(S&&W,'open ground');P.slots=['hand',...Array(7).fill(null)];P.bag=Array(16).fill(null);P.sel=0;[P.x,P.y]=S;
 // Wild ones nest, in the cold; taking an egg brings the mother.
 {let bad=0,all=0;for(let y=5;y<N-5;y+=3)for(let x=5;x<N-5;x+=3)if(canSpawn(SP.pachyrhino,x+.5,y+.5,1)){all++;if(eggBad({x:x+.5,y:y+.5},'prhegg'))bad++}assert.ok(all>20&&bad<all*.02,'they live where the egg hatches: '+bad+' of '+all+' off it');let n=0;for(let i=0;i<200&&!nests.length;i++){dinos=[];if(spawnGroup('pachyrhino',3,0,S))n++}assert.ok(nests.length===1&&nests[0].k==='pachyrhino'&&nests[0].eggs>=2,'a nest in '+n);const t=nests[0];assert.equal(eggOf(t,P.inv,NPID),'prhegg');P.x=t.x;P.y=t.y;assert.equal(iTarget().label,'Take pachyrhino egg');nestAlarm(t);assert.ok(t.mom.mad>0);nests=[];dinos=[];[P.x,P.y]=S}
 // Its egg hatches in the snow and nowhere else; the warm ones don't hatch there.
 const at=p=>({x:p[0],y:p[1]});assert.deepEqual([eggBad(at(S),'prhegg'),eggBad(at(W),'prhegg'),eggBad({x:VOLC.x,y:VOLC.y},'prhegg'),eggBad(at(S),'trikegg')],[null,'warm','hot','cold']);
 {const w=addProp({k:'nbox',x:W[0],y:W[1],v:0,sh:0,rg:0});P.inv.prhegg=1;nboxTap(w);assert.equal(P.inv.prhegg,1);assert.ok(heard('Too warm here'));delProp(w)}
 const box=addProp({k:'nbox',x:S[0]+3,y:S[1]+3,v:0,sh:0,rg:0});assert.ok(UNL.nbox({prhegg:1},{})&&HB_ALL.includes('prhegg'));P.inv.prhegg=0;nboxTap(box);assert.ok(heard('Only eggs from the snow'));P.inv.trikegg=1;nboxTap(box);assert.equal(P.inv.trikegg,1);assert.ok(heard('Too cold here'));
 P.inv.prhegg=1;assert.equal(nboxEgg(box),'prhegg','not the warm one in the pack too');nboxTap(box);P.inv.trikegg=0;assert.deepEqual([box.inc,box.ik,box.own,P.inv.prhegg],[1,'pachyrhino',NPID,0]);assert.equal(kitContents(box).prhegg,1);assert.ok(heard('1/4 pachyrhinosaurus eggs'));
 nboxTick(2*HATCH_T+1);let d=bigOf(NPID,'pachyrhino');assert.ok(d&&d.baby&&d.tame&&d.mdk==='pachyrhino_b'&&d.nm==='Pachyrhino');assert.ok(heard('pachyrhinosaurus hatched'));
 let days=0;for(;days<7*CYCLE&&d.baby;days+=5)petTick(5);assert.ok(Math.abs(days/CYCLE-3)<.05);assert.deepEqual([d.sp.hp,d.sp.dmg,d.mdk,SP.pachyrhino.dmg],[140,13,null,20]);assert.equal(petTally('pachyrhino',d),'Pachyrhinos 1/4');
 P.inv.saddle=1;assert.ok(wantsSaddle(d));petTap(d);P.grabFn();P.grab=0;assert.deepEqual([d.sad,d.mdk],[1,'pachyrhino_s']);assert.ok(canRide(d));assert.equal(FEED.pachyrhino,'grain');delProp(box);
 const fresh=(o={},k='pachyrhino')=>{dinos=[];carcs=[];drops=[];[P.x,P.y]=S;Object.assign(P,{mnt:0,mst:100,mex:false,hp:100,alive:true,holdLock:0,chg:0,chgCd:0,stun:0,kbt:0,iv:0,cd:0,atk:0,grab:0,hurt:0});state='play';const t=addBig(k,S[0]+1.5,S[1]+.5,NPID,{mode:'follow',nm:'Tank'});t.baby=false;t.age=1;t.sad=1;Object.assign(t,o);paraSet(t);t.hp=t.sp.hp;return t};
 const foe=(k,x,y,o={})=>{const e=svDino({k,x:S[0]+x,y:S[1]+y,a:PI,hp:SP[k].hp,g:++gid,hun:.9});Object.assign(e,o);dinos.push(e);return e};
 const go=(secs,f)=>{for(let i=0;i<secs*20;i++){now+=.05;frameNo++;AST.n=0;P.iv-=.05;for(const q of[...dinos]){q.drF=frameNo;updDino(q,.05)}dinos=dinos.filter(q=>!q.dead);separate();crdApart(.05);if(f&&f(i))break}};
 // Shoved: it slides back about that far, stands dazed, can't bite, comes round, and can't be dazed again at once.
 {dinos=[];const f=foe('imperobator',2,0,{st:'chase'});P.iv=1e9;f.wind=.2;shoveDino(f,1,0,3,2.4);const x=f.x;let far=0;go(.4);far=f.x-x;assert.ok(far>1.8&&far<2.8,'thrown '+far.toFixed(2));assert.ok(!(f.wind>0));const x1=f.x,y1=f.y;P.x=f.x-.7;P.y=f.y;P.iv=0;P.hp=100;go(2.4);assert.ok(Math.hypot(f.x-x1,f.y-y1)<.6&&f.dz>0,'stays put');assert.equal(P.hp,100,'and harmless');
  go(.5);assert.ok(!(f.dz>0));shoveDino(f,1,0,3,2.4);assert.ok(!(f.dz>0)&&f.kt>0,'thrown, not dazed again');let hurt=0;go(6,()=>{hurt=Math.max(hurt,100-P.hp);P.hp=100;return hurt});assert.ok(hurt>0,'back at it');
  /* a big one less; never a pet or a flyer */const m=foe('mammoth',-5,0),c=addTame(S[0],S[1]-3);shoveDino(m,1,0,3,2.4);shoveDino(c,1,0,3,2.4);assert.ok(m.dz===1.5&&Math.hypot(m.kx,m.ky)<1);assert.ok(!c.dz&&!c.kt)}
 // On guard it sees off a pack of what lives there, and a saber-tooth.
 for(let r=0;r<3;r++)for(const L of[['imperobator','imperobator','imperobator'],['saber']]){d=fresh();const g=++gid,F=L.map((k,i)=>foe(k,7+i*.6,i*.7-1,{g,st:'chase'}));let dz=0;go(45,()=>{P.hp=100;for(const f of F)if(f.dz>0)dz=1;return F.every(f=>!live(f)||near2(f,P)>14)});assert.ok(dz,'dazes');assert.ok(F.every(f=>!live(f)||near2(f,P)>14),L[0]+' still about');assert.ok(live(d)&&d.hp>d.sp.hp*.3,'hp '+d.hp)}
 // The charge: through the whole pack, each thrown aside dazed and only a little hurt.
 const tick=(n,dx=0,dy=0,run=false)=>{for(let i=0;i<n;i++){now+=.05;joy.on=!!(dx||dy);if(joy.on){let b=null,bd=-9;for(let a=0;a<64;a++){const x=Math.cos(a*TAU/64),y=Math.sin(a*TAU/64),q=v2w(x/16+y/8,y/8-x/16),l=Math.hypot(...q),k=(q[0]*dx+q[1]*dy)/l;if(k>bd){bd=k;b=[x,y]}}[joy.x,joy.y]=b}runOn=run;updPlayer(.05);rideTick(.05);for(const q of dinos)if(q!==d)updDino(q,.05)}joy.on=false};
 {d=fresh();P.x=d.x=S[0]-6;P.y=d.y=S[1];mountUp(d);assert.equal(P.mnt,3);assert.equal(mountOf(P),d);tick(6,1,0);assert.equal(P.iT.label,'Charge');const F=[-.8,.1,.9].map((v,i)=>foe('imperobator',0,0,{x:P.x+3+i*.5,y:P.y+v})),c=addTame(P.x+2,P.y+.5,{mode:'wait'});P.cd=0;P.holdLock=0;const x0=P.x,y0=F.map(f=>f.y);useBtn();assert.ok(P.chg>0);tick(5);assert.ok(d.bite>0&&d.bru>0,'head down');tick(12);
  assert.ok(F.every(f=>live(f)&&f.dz>0&&f.hp===SP.imperobator.hp-11),'all three '+F.map(f=>[f.hp,f.dz]));const side=F.map((f,i)=>+(f.y-P.y).toFixed(2));assert.ok(side[0]<-1.6&&side[2]>1.6&&Math.abs(side[1])>1.2,'thrown clear to the sides '+side);assert.ok(P.x-x0>3.5,'ploughs on');assert.equal(c.hp,TAME_HP);const hp=d.hp;tick(20);assert.equal(d.hp,hp,'no bites back');
  /* the triceratops still gores, and dazes nothing */P.mnt=0;d=fresh({},'trike');P.x=d.x=S[0]-6;P.y=d.y=S[1];mountUp(d);tick(6,1,0);const f=foe('saber',0,0,{x:P.x+3,y:P.y,hp:60});rideCharge();tick(14);assert.ok(!f.dz&&f.hp===60-26)}
 {d=fresh();P.x=d.x=S[0]-6;mountUp(d);tick(8,1,0,true);const x=P.x;tick(30,1,0,true);const v=(P.x-x)/1.5;assert.ok(v>3.8&&v<4.2,'runs '+v);assert.ok(d.trot&&d.run,'gallops');P.mnt=0}
 // Its gallop keeps its feet where they land.
 for(const[an,c]of[['walk',SP.pachyrhino.cyc],['run',SP.pachyrhino.rcyc],['trot',SP.pachyrhino.tcyc]]){const foot=f=>{PR=[];bigM((a,f,n,d)=>trikeM(a,f,n,d,0,1),SZ.pachyrhino)(an,f,8,[]);let b=null;for(const p of PR)if(p.pt===7)b=p;return b.c};let n=0,mn=1e9;for(let f=0;f<64;f++)mn=Math.min(mn,foot(f/8)[1]);for(let f=0;f<64;f++){const a=foot(f/8),b=foot((f+1)/8);if(a[1]<mn+.001&&b[1]<mn+.001){n++;assert.ok(Math.abs((a[0]-b[0])/TU-c/64)<.006,an+' foot slides')}}assert.ok(n>8)}PR=[];
 // Saved.
 {d=fresh();const e=svDino(JSON.parse(JSON.stringify(svDinos().out.find(o=>o.k==='pachyrhino'))));assert.deepEqual([e.own,e.nm,e.mode,e.sad,e.mdk,e.sp.hp],[NPID,'Tank','follow',1,'pachyrhino_s',140])}
 // Co-op: a friend's game asks the host to throw it; everyone sees it dazed.
 {const out=[];NET.hc={send:m=>out.push(m)};dinos=[];const f=foe('imperobator',2,0,{mir:1,nid:77});shoveDino(f,3,4,3,2.4);assert.ok(!f.dz&&!f.kt);assert.deepEqual([out[0].t,out[0].i,out[0].x,out[0].y,out[0].T,out[0].far],['shv',77,.6,.8,3,2.4]);NET.hc=null;
  const F=Object.assign(mkP(),{remote:1,pid:'pF',alive:true,x:S[0],y:S[1]}),w={rp:F,pid:'pF',send(){}};NET.role='host';NET.conns=[w];PL=[P,F];f.mir=0;netHostMsg(w,JSON.parse(JSON.stringify(out[0])));assert.ok(f.dz>0&&f.kt>0);assert.ok(NDF.includes('dz'));NET.role=null;NET.conns=[];PL=[P]}
 console.log('PASS pachyrhinosaurus: cold egg, nests, growing, shove and daze, guarding, charging, saving and co-op');
}
`);
