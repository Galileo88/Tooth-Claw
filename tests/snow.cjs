/* Run with node tests/snow.cjs [seed] [size]. On the snowy country, and nowhere else, a spell of rain falls as snow. */
require('./game-fixture.cjs')(`
{
 svBase();state='play';WX.rain=0;WX.storm=0;WX.kind='clear';let snowy=0,off=0,far=0;
 // Every snowy tile is in it; at the shore a little less; none ten tiles out.
 for(let j=2;j<N-2;j+=3)for(let i=2;i<N-2;i+=3){const t=T[j*N+i],k=snowK(i+.5,j+.5);if(t>=9&&t<=11){snowy++;assert.ok(k>.3,'snow on '+t+' at '+i+','+j+': '+k)}else if(islDist(ISD.s,i+.5,j+.5)>10){off++;assert.equal(k,0)}if(t===8)assert.equal(k,0)}
 assert.ok(snowy>200&&off>1000);
 let S=null;for(let j=2;j<N-2&&!S;j++)for(let i=2;i<N-2;i++)if(islDist(ISD.s,i,j)<-8){S=[i+.5,j+.5];break}
 [P.x,P.y]=S;assert.equal(snowK(...S),1);WX.pd=dayN;WX.pk=WX.lk=null;updWeather(.01);assert.equal(WX.cold,1);
 // It comes and goes like rain: what wxParts keeps falling is snow here in a spell, rain elsewhere, and nothing on a clear day.
 pbW=432;pbH=200;const run=(at,rain)=>{[P.x,P.y]=at;const W=wpt(P.x,P.y,gz(P.x,P.y));R3.bx=dot3(R3.r,W)-216;R3.by=-dot3(R3.u,W)-100;updWeather(.01);WX.rain=rain;WP3.d.length=WP3.f.length=0;for(let i=0;i<40;i++){frameNo++;wxParts(.03,[],0)}return[WP3.d.length,WP3.f.filter(f=>f.o).length]};
 assert.deepEqual(run(S,0),[0,0],'clear');{const[d,f]=run(S,.8);assert.equal(d,0);assert.ok(f>120,'a snowstorm: '+f)}
 let Q=null;for(let j=20;j<N-20&&!Q;j+=3)for(let i=20;i<N-20;i+=3)if(walk(i,j)&&islDist(ISD.s,i,j)>=55&&islDist(ISD.v,i,j)>30){Q=[i+.5,j+.5];break}
 assert.deepEqual(run(Q,0),[0,0]);{const[d,f]=run(Q,.8);assert.ok(d>60,'rain: '+d);assert.equal(f,0)}
 // Over a year of days the storms there are the island's own: some days, not most.
 let days=0;for(let i=0;i<1000;i++){dayN=i+2;wxPlan();if(WX.pk==='shower'||WX.pk==='storm'||WX.lk)days++}assert.ok(days>120&&days<330,days+' in 1000');WX.pk=WX.lk=null;WX.pd=dayN;
 [P.x,P.y]=[VOLC.x+20,VOLC.y];updWeather(.01);assert.equal(WX.cold,0);
 console.log('PASS snow: storms of it on the snowy country, and only there');
}`);
