/* Run with node tests/cliff-notice.cjs. Ground predators only notice you on their own cliff level. */
require('./game-fixture.cjs')(`
{
 parts=[];texts=[];state='play';P.alive=true;P.wake=0;drops=[];carcs=[];nests=[];schools=[];pg.fill(null);walls=[];fires=[];
 clk=phaseClk(.5);time=clkPhase(clk);WSET.dmg='normal';WSET.aw='normal';P.iv=0;
 const flat=(x,y)=>{for(let a=0;a<8;a++)if(!walk(x+Math.cos(a*PI/4)*.8,y+Math.sin(a*PI/4)*.8)||Math.abs(cliffH(x+Math.cos(a*PI/4)*.8,y+Math.sin(a*PI/4)*.8)-cliffH(x,y))>1)return false;return walk(x,y)};
 // Spots either side of a cliff face, close enough to bite across if height didn't count.
 const spots=[],level=[];
 for(let y=6;y<N-6;y+=1.5)for(let x=6;x<N-6;x+=1.5)if(flat(x,y))for(let a=0;a<4;a++){
  const u=x+Math.cos(a*PI/2)*2.5,v=y+Math.sin(a*PI/2)*2.5;if(!flat(u,v))continue;const g=cliffH(u,v)-cliffH(x,y);
  if(g>CTH*.9&&spots.length<400)spots.push([x,y,u,v]);else if(!g&&level.length<4000&&clearLine(x,y,u,v,.6,true))level.push([x,y,u,v])}
 assert.ok(spots.length>20&&level.length>20,'found cliffs '+spots.length);
 const make=(k,x,y)=>({k,dino:1,sp:SP[k],r:SP[k].r,hp:SP[k].hp,x,y,ang:0,st:'wander',hun:1,th:10,bck:9,wp:0,it:0,wind:0,bite:0,cd:0,hurt:0,mad:0,scared:0,spk:0,
  gt:0,guard:0,prov:0,calm:0,gu:0,side:1,g:1,wt:0,ph:0,dying:0,goal:null,tgt:null,ft:0,vx:0,vy:0});
 const hunters=['terrorbird','raptor','saber','imperobator','rex','spino'];let ran=0;
 const go=(k,s,up,sec=3)=>{const[x,y,u,v]=s,d=make(k,up?u:x,up?v:y);P.x=up?x:u;P.y=up?y:v;P.hp=100;P.iv=0;dinos=[d];PL=[P];let hunted=0;
  navUpdate(Math.floor(P.y)*N+Math.floor(P.x));
  for(let t=0;t<sec;t+=.05){now+=.05;const h0=cliffH(d.x,d.y);updDino(d,.05);if(d.st==='chase'||d.wind>0)hunted++;
   if(Math.abs(cliffH(d.x,d.y)-cliffH(P.x,P.y))<=CTH*.5&&s.length&&hunted===0)break}/* wandered round onto your level: fair again */
  return{d,hunted}};
 for(const k of hunters)for(let i=0;i<12;i++){const s=spots[Math.floor(i*spots.length/12)];
  for(const up of[false,true]){const{d,hunted}=go(k,s,up);
   if(Math.abs(cliffH(d.x,d.y)-cliffH(P.x,P.y))>CTH*.5){assert.equal(hunted,0,k+' ignores you across a cliff');assert.equal(P.hp,100);ran++}}}
 assert.ok(ran>100,'cliff checks '+ran);
 // On the same level each of them still comes for you.
 for(const k of hunters){let n=0;for(let i=0;i<8;i++)n+=go(k,level[Math.floor(i*level.length/8)],false,1).hunted>0?1:0;assert.ok(n>=6,k+' hunts on the level '+n)}
 // In the middle of a chase and a bite: getting up a level ends both at once, with no standing about watching.
 {const s=spots[3],d=make('terrorbird',s[0],s[1]);P.x=s[2];P.y=s[3];dinos=[d];d.st='chase';d.wind=.3;updDino(d,.05);assert.equal(d.st,'wander');assert.equal(d.wind,0);
  P.hp=100;hitPlayer(d);assert.equal(P.hp,100);assert.deepEqual(muThreat(),{w:0,c:0,cb:0},'no watching music for one that has not noticed you');
  // Hit from up there, it runs.
  damageDino(d,1,P.x,P.y,true);updDino(d,.05);assert.equal(d.st,'flee');
  // A lookout's top is out of its reach too; a pet always knows where you are, and a flier isn't held to it.
  P.x=d.x+1;P.y=d.y;assert.ok(seesLvl(d,P));P.perch={};assert.ok(!seesLvl(d,P));P.perch=null;
  P.x=s[2];P.y=s[3];assert.ok(seesLvl({...d,sp:SP.ptero},P))}
 // Right behind you on a ramp it keeps coming; one that wasn't hunting doesn't start.
 {const r=RMP[0],at=t=>[r.x+r.nx*t,r.y+r.ny*t],d=make('raptor',...at(2.2));[P.x,P.y]=at(-1.4);assert.ok(Math.abs(cliffH(d.x,d.y)-cliffH(P.x,P.y))>CTH*.5);
  assert.ok(!seesLvl(d,P));d.st='chase';assert.ok(seesLvl(d,P))}
 // Co-op: the friend on its own level is the one it goes for, even if the one up the cliff is nearer.
 {const s=spots[5],d=make('raptor',s[0],s[1]),a={...P,x:s[2],y:s[3],alive:true,climb:null,perch:null},b={...a,x:s[0]-(s[2]-s[0])*2,y:s[1]-(s[3]-s[1])*2};
  b.x=s[0]-.1;b.y=s[1]+3.2;d.x=s[0];b.x=d.x;b.y=d.y;d.x-=(s[2]-s[0])*.1;PL=[a,b];d.fp=a;assert.equal(focusP(d),b);PL=[P]}
 console.log('PASS predators ignore you across cliff levels',ran,'checks; same level, ramps, pets, co-op and hits from above');
}
`);
