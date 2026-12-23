/* Run with node tests/compy-warning.cjs. A tame compy warns you of hunters: when, about which, and how often. */
require('./game-fixture.cjs')(`
{
 state='play';P.alive=true;P.wake=0;parts=[];texts=[];drops=[];carcs=[];nests=[];pg.fill(null);walls=[];fires=[];dinos=[];svBase();
 clk=phaseClk(.45);time=clkPhase(clk);WSET.dmg='normal';WSET.aw='normal';now=1000;MUC.t=-1e9;PL=[P];
 // Wide level ground, and a cliff to stand above.
 let S=null;
 out:for(let y=6;y<N-6;y++)for(let x=26;x<N-26;x++){for(let u=-6;u<=17;u++)for(let v=-1;v<=2;v++)if(!walk(x+u,y+v)||!walk(x+u+.5,y+v+.5)||cliffH(x+u,y+v)!==cliffH(x,y))continue out;S=[x,y];break out}
 assert.ok(S,'open ground');
 const calls=[],v0=vox;vox=(d,st)=>{calls.push([d,st]);return 1};
 const make=(k,x,y,o={})=>{const d={k,dino:1,sp:SP[k],r:SP[k].r,hp:SP[k].hp,x,y,ang:0,st:'wander',hun:0,th:99,bck:99,wp:0,it:0,wind:0,bite:0,cd:0,hurt:0,mad:0,scared:0,spk:0,gt:0,guard:0,prov:0,calm:0,gu:0,side:1,g:++gid,wt:9,ph:0,dying:0,goal:null,tgt:null,ft:0,vx:0,vy:0,...o};dinos.push(d);return d};
 const run=(s,each)=>{let n=calls.length;for(let i=0;i<s*20;i++){now+=.05;if(each)each();for(const d of dinos)if(d.tame){const m=tameMove(d,.05,true,Math.hypot(P.x-d.x,P.y-d.y),P.x-d.x,P.y-d.y);d.lastM=m}}return calls.length-n};
 const fresh=()=>{dinos=[];calls.length=0;now+=1000;[P.x,P.y]=S;P.slp=0;P.climb=P.perch=null;return addTame(S[0]+1,S[1],{mode:'follow'})};
 // A hunter coming into range: two chirps, a !, and it stands facing it. Out of range or behind it all: nothing.
 let c=fresh(),h=make('raptor',S[0]+1+WARN_R+2,S[1]);assert.equal(run(3),0);assert.ok(!(c.wrn>0));
 h.x=S[0]+14;run(.5);assert.ok(c.wrn>0);assert.equal(calls.length,1);assert.equal(c.st,'stand');assert.ok(Math.abs(c.lastM[3]-Math.atan2(h.y-c.y,h.x-c.x))<.01,'faces it');
 run(1);assert.equal(calls.length,2,'two chirps');assert.ok(calls.every(q=>q[0]===c&&q[1]==='C'));run(3);assert.ok(!(c.wrn>0));
 // Once only while it stays about; again when it starts after you, or after it has been gone a while.
 assert.equal(run(120),0,'no nagging');h.st='chase';assert.equal(run(3),2,'it is coming');assert.equal(run(60),0);
 h.st='wander';run(1);h.x=S[0]+19.5;h.x=S[0]+40;run(WARN_GAP+2);h.x=S[0]+14;assert.equal(run(3),2,'back again');
 // One warning for a pack, by the compy nearest it; the others look too.
 c=fresh();const c2=addTame(S[0]+3,S[1],{mode:'follow'});for(let i=0;i<3;i++)make('raptor',S[0]+14+i,S[1]+i,{g:900});assert.equal(run(4),2);assert.ok(calls.every(q=>q[0]===c2));
 c=fresh();const c3=addTame(S[0]+3,S[1],{mode:'follow'});h=make('rex',S[0]+14,S[1]);run(.6);assert.ok(c3.wrn>0&&!(c.wrn>0)&&c.lkT>0);assert.equal(c.st,'stand');
 // Every ground hunter that goes for you; not plant-eaters, wild compys, babies, fliers or the sea's.
 for(const k in PCHASE){c=fresh();h=make(k,S[0]+12,S[1]);if(h.sp.fly)h.alt=30;assert.equal(run(2)>0,!h.sp.fly&&!h.sp.aq,k)}
 for(const k of ['trike','compy','para']){c=fresh();make(k,S[0]+12,S[1]);assert.equal(run(2),0,k)}
 c=fresh();make('raptor',S[0]+12,S[1],{baby:true});assert.equal(run(2),0,'baby');
 // Not when nothing hurts you, in a fight already, face to face, or asleep. Lying awake it still does.
 c=fresh();make('raptor',S[0]+12,S[1]);WSET.dmg='none';assert.equal(run(2),0);WSET.dmg='normal';MUC.t=now+2;assert.equal(run(2),0);MUC.t=-1e9;P.slp=1;assert.equal(run(2),0);P.slp=SLEEP_LIE;assert.equal(run(2),2);
 c=fresh();make('raptor',S[0]-3,S[1]);assert.equal(run(2),0,'you can see that one');
 // Following you it keeps up when you leave; it doesn't stay behind to stare.
 c=fresh();h=make('raptor',S[0]+13,S[1]);run(.6);assert.equal(c.st,'stand');P.x-=8;run(.1);assert.notEqual(c.st,'stand');assert.ok(c.lastM[2]>0);
 // Up on a lookout or a vine: they ignore you, so it's quiet. At home it minds the camp instead, and calls if you're in earshot.
 c=fresh();make('raptor',S[0]+12,S[1]);P.perch={};assert.equal(run(2),0);P.perch=null;assert.equal(run(2),2);
 {c=fresh();let way0;const box=addProp({k:'nbox',x:S[0]+1,y:S[1],v:0,sh:0,rg:0});c.mode='stay';c.hx=box.x;c.hy=box.y;h=make('raptor',S[0]+13,S[1]);P.perch={};P.x=S[0]-10;assert.equal(run(2),2,'home guard');P.perch=null;
  c=fresh();c.mode='stay';c.hx=box.x;c.hy=box.y;h=make('raptor',S[0]+13,S[1]);P.x=S[0]-WARN_HOME-2;assert.equal(run(2),0,'you are not at camp');P.x=S[0]-10;assert.equal(run(2),2,'told when you come back');
  // One left at home, nearer the hunter but no use to you, doesn't stop the one with you.
  c=fresh();c.mode='stay';c.hx=box.x;c.hy=box.y;P.x=S[0]-WARN_HOME-4;h=make('raptor',S[0]-9,S[1]);const mine=addTame(P.x+1,P.y,{mode:'follow'});way0=comesFrom;comesFrom=()=>()=>true;assert.equal(run(2),2);assert.ok(calls.every(q=>q[0]===mine));comesFrom=way0;delProp(box)}
 // Over the water: it can't come for you. A wall doesn't count, it goes for those.
 {const far=comesFrom(S[0],S[1],WARN_R+1);assert.ok(far(S[0]+12,S[1]));let n=0;
  for(let j=20;j<N-20&&n<20;j+=3)for(let i=20;i<N-20&&n<20;i+=3){if(!walk(i,j))continue;for(let a=0;a<8;a++){const u=i+Math.cos(a*PI/4)*13,v=j+Math.sin(a*PI/4)*13;if(!walk(u,v)||comesFrom(i,j,WARN_R+1)(u,v))continue;n++;
   dinos=[];now+=1000;P.x=i;P.y=j;c=addTame(i,j,{mode:'follow'});make('raptor',u,v);assert.equal(run(1),0,'no way over');break}}assert.ok(n>5,'places cut off '+n)}
 // Friends see it.
 c=fresh();make('raptor',S[0]+12,S[1]);run(.6);assert.ok(netDSnap(c).wrn>0);vox=v0;
 console.log('PASS compy warnings: range, packs, no nagging, levels, home guard, water and co-op');
}
`);
