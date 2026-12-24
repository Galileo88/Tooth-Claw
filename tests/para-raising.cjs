/* Run with node tests/para-raising.cjs. Your own parasaurolophus: its egg, hatching, growing up, healing, whose
   it is, following and staying home, hunters, saving and co-op. */
require('./game-fixture.cjs')(`
{
 state='play';P.alive=true;P.wake=0;parts=[];texts=[];drops=[];carcs=[];nests=[];pg.fill(null);walls=[];fires=[];dinos=[];NBOXES.length=0;svBase();
 clk=phaseClk(.45);time=clkPhase(clk);WSET.dmg='normal';now=1000;MUC.t=-1e9;PL=[P];for(const k of Object.keys(NAMES))ICO[k]={u:'',w:8,h:8};
 for(const k of ['para','compy'])SPR[k]??={};
 const said=[];toast=s=>said.push(s);vox=()=>1;sfx=sfxAt=()=>0;const heard=s=>said.splice(0).some(q=>q.includes(s));
 let S=null;for(let y=10;y<N-10&&!S;y++)out:for(let x=10;x<N-10;x++){for(let u=-6;u<=14;u++)for(let v=-6;v<=6;v++)if(!walk(x+u,y+v)||lmq(x+u,y+v)||cliffH(x+u,y+v)!==cliffH(x,y))continue out;if(eggBad({x:x+.5,y:y+.5},'cmpegg'))continue;S=[x+.5,y+.5];break}
 assert.ok(S,'open ground');
 P.slots=['hand',...Array(7).fill(null)];P.bag=Array(16).fill(null);P.sel=0;[P.x,P.y]=S;
 const box=addProp({k:'nbox',x:S[0]+2,y:S[1],v:0,sh:0,rg:0}),wild=k=>{const s=SP[k],d={k,dino:1,sp:s,r:s.r,hp:s.hp,x:S[0],y:S[1],ang:0,st:'wander',hun:.9,bite:0,wind:0,cd:0,hurt:0,mad:0,scared:0,dying:0,goal:null,tgt:null,gu:0,calm:0,g:++gid,side:1};dinos.push(d);return d};
 // A nest gives one parasaurolophus egg while you could raise it, and eggs for the pot after that.
 const nest={k:'para',x:S[0],y:S[1],eggs:4,sz:1};
 assert.equal(eggOf(nest,P.inv,NPID),'paraegg');P.inv.paraegg=1;assert.equal(eggOf(nest,P.inv,NPID),'egg');assert.equal(eggOf({k:'compy'},P.inv,NPID),'cmpegg');assert.equal(eggOf({k:'trike'},P.inv,NPID),'trikegg');assert.equal(eggOf({k:'stego'},P.inv,NPID),'egg');
 // Any egg teaches you the box.
 for(const k of ['egg','cmpegg','paraegg'])assert.ok(UNL.nbox({[k]:1},{}),k);assert.ok(!UNL.nbox({},{}));
 // Into the box it goes: the one in your hand first, and it comes back out if you pick the box up.
 assert.equal(nboxEgg(),'paraegg');P.inv.cmpegg=1;P.slots[1]='cmpegg';P.sel=1;assert.equal(nboxEgg(),'cmpegg');P.sel=0;assert.equal(nboxEgg(),'paraegg');
 nboxTap(box);assert.deepEqual([box.inc,box.ik,box.own,P.inv.paraegg,P.inv.cmpegg],[1,'para',NPID,0,1]);assert.equal(kitContents(box).paraegg,1);
 assert.equal(eggOf(nest,P.inv,NPID),'egg','one is warming');P.inv.paraegg=1;const b2=addProp({k:'nbox',x:S[0]+2,y:S[1]+3,v:0,sh:0,rg:0});P.inv.cmpegg=0;nboxTap(b2);assert.ok(!b2.inc&&P.inv.paraegg===1);assert.ok(heard('already have'));
 // It hatches in half a day, as yours; a night asleep counts.
 nboxTick(HATCH_T-1);assert.equal(pets().length,0);nboxTick(2);const d=paraOf(NPID);assert.ok(d&&d.baby&&d.tame);assert.ok(heard('hatched'));assert.ok(!box.inc&&!box.ik&&!box.own);
 assert.equal(tames().length,0,'not a compy');assert.equal(pets().length,1);assert.equal(d.mdk,'para_b');assert.ok(d.hp===12&&d.sp.hp===12);
 // It grows up by itself in three days; no pet needs feeding.
 P.x=d.x-.8;P.y=d.y;P.inv.berry=9;petTap(d);assert.equal(state,'name','its panel');assert.ok($('nmHome').textContent.includes('Grown in about'));NM.mode='follow';$('nmIn').value='  Honk  ';nameDone(1);assert.deepEqual([d.nm,d.mode,state],['Honk','follow','play']);
 const sizes=[d.r];let days=d.age*GROW;for(;days<4*CYCLE&&d.baby;days+=5){nboxTick(5);sizes.push(d.r)}
 assert.ok(Math.abs(days/CYCLE-3)<.05,'days '+days/CYCLE);assert.equal(P.inv.berry,9);assert.ok(!said.some(s=>/hungry|feed/i.test(s)));assert.ok(!d.baby&&d.tame&&d.k==='para');assert.ok(heard('fully grown'));assert.equal(d.sp.hp,40);assert.equal(d.r,SP.para.r);assert.equal(d.mdk,null);assert.ok(sizes.every((v,i)=>!i||v>=sizes[i-1]));
 // Hurt, it doesn't mend while the fight goes on; left alone a few seconds it does, all the way. Compys too.
 {const heal=q=>{const m=q.k==='compy'?TAME_HP:q.sp.hp,go=s=>{for(let i=0;i<s*10;i++)petTick(.1)};q.hp=m;go(1);for(let i=0;i<5;i++){q.hp-=m*.12;go(4)}assert.ok(Math.abs(q.hp-m*.4)<.01,q.k+' mends only after '+q.hp/m);assert.ok(petHint(q).includes('hurt'));go(PET_CALM-5);assert.ok(q.hp<m*.41);go(PET_HEAL*.3+3);assert.ok(q.hp>m*.6&&q.hp<m*.85,'mending '+q.hp/m);go(PET_HEAL);assert.equal(q.hp,m)};
  heal(d);const c=addTame(S[0],S[1],{mode:'follow'});heal(c);dinos=dinos.filter(q=>q!==c)}
 petTap(d);assert.equal(state,'name');assert.ok($('nmHome').textContent.includes('Fully grown'));nameDone(0);
 // Follows you and keeps up; told to stay it goes home and stays about it; far behind and out of sight it catches up.
 const run=(s,f)=>{for(let i=0;i<s*20;i++){now+=.05;if(f)f();const m=paraMove(d,.05,true,near2(d,P),P.x-d.x,P.y-d.y);if(m[3]!=null)d.ang=m[3];if(m[2]){d.ang=Math.atan2(m[1],m[0]);move(d,m[0]*m[2]*.05,m[1]*m[2]*.05)}}};
 [P.x,P.y]=S;d.x=S[0]+1;d.y=S[1];{/* as the game moves it, round the nest box in its way */const go=(n,f)=>{for(let i=0;i<n;i++){now+=.05;frameNo++;d.drF=frameNo;if(f)f();updDino(d,.05)}};go(80,()=>{P.x=Math.min(S[0]+12,P.x+.2)});go(60);assert.ok(near2(d,P)<3.2,'keeps up '+near2(d,P))}
 petDo(d,{md:'stay'},NPID);assert.equal(d.box,box);run(12);assert.ok(near2(d,box)<PARA_HOME,'home '+near2(d,box));assert.ok(paraHome(d));
 petDo(d,{md:'follow'},NPID);{const q=[[40,0],[-40,0],[0,40],[0,-40],[32,0],[-32,0],[0,32],[0,-32],[24,24],[-24,24],[24,-24],[-24,-24]].find(([u,v])=>walk(P.x+u,P.y+v)&&sameLand({x:P.x+u,y:P.y+v},P));assert.ok(q);d.x=P.x+q[0];d.y=P.y+q[1]}d.drF=0;frameNo=99;run(.1);assert.ok(near2(d,P)<6,'caught up');
 // Its box moved: another close by will do. None at all: it stays where it is.
 delProp(box);delProp(b2);petDo(d,{md:'stay'},NPID);assert.equal(d.mode,'wait');assert.deepEqual([d.pX,d.pY],[d.x,d.y]);const b3=addProp({k:'nbox',x:d.x+3,y:d.y,v:0,sh:0,rg:0});petDo(d,{md:'stay'},NPID);assert.equal(d.mode,'stay');assert.equal(d.hx,b3.x);
 // Hunters can take it out with you, not at home; you never hurt it yourself.
 d.x=b3.x+1;d.y=b3.y;const rex=wild('rex');rex.x=d.x+3;rex.y=d.y;assert.ok(!canTake(rex,d));const hp=d.hp;damageDino(d,9,rex.x,rex.y,false,rex);assert.equal(d.hp,hp);
 petDo(d,{md:'follow'},NPID);assert.ok(canTake(rex,d));damageDino(d,9,P.x,P.y,true);assert.equal(d.hp,hp);damageDino(d,9,rex.x,rex.y,false,rex);assert.equal(d.hp,hp-9);
 // It keeps you between itself and a hunter.
 [P.x,P.y]=S;d.x=S[0]+2;d.y=S[1];rex.x=S[0]+7;rex.y=S[1];d.wcT=0;run(3);assert.ok(d.x<P.x,'behind you');rex.dead=true;dinos=dinos.filter(q=>q!==rex);
 // Saved and loaded: whose, what it's called, how old.
 {d.baby=true;d.age=.5;paraSet(d);d.hp=20;const o=JSON.parse(JSON.stringify(svDinos().out.find(q=>q.k==='para'))),e=svDino(o);
  assert.deepEqual([e.own,e.nm,e.mode,e.age,e.hp,e.tame,e.baby],[NPID,'Honk','follow',.5,20,1,true]);assert.equal(e.sp.hp,26);assert.equal(e.mdk,'para_y');
  /* your own world on another device: still yours. A shared one: theirs stays theirs */
  const sv={dev:'pOLD',dinos:[{own:'pOLD'},{own:'pX'}],props:{add:[{own:'pOLD'}]}};for(const shared of [{mp:{pX:{}}},{wcid:'c'}]){const q=JSON.parse(JSON.stringify({...sv,...shared}));svMyPets(q);assert.equal(q.dinos[0].own,'pOLD')}
  svMyPets(sv);assert.deepEqual([sv.dinos[0].own,sv.dinos[1].own,sv.props.add[0].own],[NPID,'pX',NPID]);assert.equal(svMake().dev,NPID)}
 // Co-op: one each. A friend's follows only them, waits at home while they're gone, and does only what they ask.
 {const F=Object.assign(mkP(),{remote:1,pid:'pF',pnm:'Fern',alive:true,x:S[0]+10,y:S[1]}),out=[],w={rp:F,pid:'pF',send:m=>out.push(m)};NET.role='host';NET.conns=[w];PL=[P,F];
  assert.ok(paraRoom('pF'));assert.equal(eggOf(nest,{},'pF'),'paraegg');b3.inc=1;b3.ik='para';b3.own='pF';b3.it=1;nboxTick(2);const f=paraOf('pF');assert.ok(f&&f!==d);assert.equal(out.filter(m=>m.t==='tell').length,1);assert.ok(!heard('hatched'));
  f.nid=77;f.x=P.x+.5;f.y=P.y;f.mode='follow';assert.equal(focusP(f),F,'nearest is you, but it is theirs');assert.equal(focusP(d),P);
  petTap(f);assert.equal(state,'play');assert.ok(heard('Fern'));petDo(f,{nm:'Mine',md:'stay'},NPID);assert.notEqual(f.nm,'Mine');assert.equal(f.mode,'follow');
  let n=0;const say=o=>netHostMsg(w,{t:'pet',event:'e'+n++,i:77,...o});
  say({nm:'Fig',md:'stay'});assert.deepEqual([f.nm,f.mode],['Fig','stay']);
  const c=addTame(S[0],S[1],{mode:'follow'});c.nid=78;netHostMsg(w,{t:'pet',event:'c1',i:78,nm:'Bit'});assert.equal(c.nm,'Bit','a friend can name a compy');
  f.mode='follow';F.x=S[0]+9;assert.ok(!paraHome(f)||near2(f,b3)<PARA_HOME);PL=[P];NET.conns=[];assert.equal(ownerP(f),null);f.x=b3.x+1;f.y=b3.y;f.wt=0;const m=paraMove(f,.05,true,1,1,0);assert.ok(paraHome(f)&&m,'waits at home');
  // A friend's own game leaves hatching and growing to the host.
  NET.role='guest';b3.inc=1;b3.it=.1;const n0=dinos.length;nboxTick(5);assert.equal(dinos.length,n0);assert.equal(b3.it,.1);
  const s=netDSnap(f);assert.deepEqual([s.own,s.mode,s.nm],['pF','follow','Fig']);NET.role=null;delete b3.inc}
 // Dies for good; then you may raise another.
 petDo(d,{md:'follow'},NPID);d.x=S[0]+9;d.hp=1;said.length=0;damageDino(d,9,0,0,false,wild('raptor'));assert.ok(d.dying>0);assert.ok(heard('Honk has died'));assert.ok(paraRoom(NPID));
 console.log('PASS raising a parasaurolophus: egg, hatching, growing, healing, following, home, hunters, saving and co-op');
}
`);
