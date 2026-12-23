/* Run with node tests/chase-music.cjs */
require('./game-fixture.cjs')(`
const player=()=>({e:{ended:false,src:'',play:()=>Promise.resolve(),pause(){}},g:null,k:null,lvl:0,v:0,tv:0,rate:1});
AC={currentTime:0};muted=false;SVOL.mu=1;state='play';P.alive=true;
let d;const pass=s=>{for(let i=0;i<s*20;i++){now+=.05;muTick(.05)}};
const trk=()=>MP[muCur],silent=()=>MP.every(p=>!p.k);
const chase0=(t,hit)=>{MP.length=0;MP.push(player(),player());muCur=-1;muWait=999;muWcd=0;muT=muW=0;
 for(let i=1;i<5;i++)MUL[i]=-1e9;MUC.t=MUC.big=-1e9;now+=1000;clk=phaseClk(t);time=clkPhase(clk);
 d={k:'raptor',sp:SP.raptor,x:P.x+5,y:P.y,st:'chase'};dinos=[d];if(hit)muHit(d);pass(10);if(hit)muHit(d);
 assert.equal(trk().lvl,hit?3:2);assert.equal(trk().tv,1)};
// Got away, day and night: a few seconds more, then a short fade to quiet. A hunter that's merely near changes nothing.
for(const t of [.5,.8])for(const q of [6,12,20,60]){chase0(t);d.st='wander';d.x=P.x+q;
 pass(3);assert.equal(trk().tv,1,'losing you for a moment does not cut it');pass(2);assert.equal(trk().tv,0);
 pass(4);assert.ok(silent(),'quiet within 9 s');pass(15);assert.ok(silent(),'and it stays quiet for a while')}
// A fight holds a little longer; one that's still after you never stops it.
chase0(.5,true);dinos=[];pass(5);assert.equal(trk().tv,1);pass(6);assert.ok(silent());
chase0(.5,true);pass(60);assert.equal(trk().tv,1);assert.equal(trk().lvl,3);
// After you again during the fade: the same track swells back. After it, a new one starts.
chase0(.5);let k=trk().k;d.st='wander';pass(6);assert.equal(trk().tv,0);assert.ok(trk().v>0&&trk().v<1);
d.st='chase';pass(2);assert.equal(trk().k,k);assert.equal(trk().v,1);
d.st='wander';pass(12);assert.ok(silent());d.st='chase';pass(2);assert.ok(trk().k!==k);assert.equal(trk().lvl,2);
// Worse during the fade: straight to the fight's own track.
d.st='wander';pass(6);muHit(d);pass(2);assert.equal(trk().lvl,3);
// A hunter that keeps hanging about gets the quieter watching music, later.
chase0(.5);d.st='wander';d.x=P.x+10;pass(25);assert.ok(silent());pass(25);assert.equal(trk().lvl,1);
console.log('PASS chase and combat music: wind-down, nearby hunters, swelling back and escalation');
`);
