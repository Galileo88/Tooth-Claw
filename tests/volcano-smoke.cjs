/* Run with node tests/volcano-smoke.cjs. The volcano's smoke is ragged billows that swell, pale and wear away without a jump,
   not five pictures of shiny balls (Tavis: "grainy, soapy bubbles"). */
require('./game-fixture.cjs')(`
 for(const ash of[false,true]){let q=smokeLook(0,0,ash);assert.equal(q.a,0,'comes from nothing');for(let i=1;i<=400;i++){const n=smokeLook(i/400,0,ash);assert.ok(n.r>=q.r&&n.r-q.r<3,'swells smoothly');assert.ok(n.th>q.th&&n.th<1,'wears away');assert.ok(Math.abs(n.a-q.a)<.1,'no jump');for(let j=0;j<3;j++)assert.ok(n.c[j]>=0&&n.c[j]<=1&&Math.abs(n.c[j]-q.c[j])<.05);q=n}assert.ok(q.a<.2,'gone by the end')}
 const mid=c=>c.reduce((a,b)=>a+b)/3,a=smokeLook(.4,0,false),b=smokeLook(.4,0,true);assert.ok(mid(b.c)<mid(a.c)*.65,'ash is darker');assert.ok(mid(smokeLook(.4,-1).c)>mid(smokeLook(.4,1).c)*1.3,'a lit side and a shadowed one');
 /* the tiles themselves: thin at the rim, and smooth, no dots */
 let TL=[];const p0=px2;px2=(w,h,fn)=>{const D=new Uint32Array(w*h);fn(D,w,h);TL.push(D);return D};smokeTiles();px2=p0;assert.equal(TL.length,SMK_N);
 for(const D of TL){let jump=0,n=0,full=0;const g=(x,y)=>D[y*72+x]>>>8&255,l=(x,y)=>D[y*72+x]&255;for(let i=0;i<72;i++)for(const[x,y]of[[i,0],[i,71],[0,i],[71,i]])assert.equal(g(x,y),0,'no straight edge');
  for(let y=1;y<71;y++)for(let x=1;x<71;x++){if(g(x,y)>200)full++;if(g(x,y)<30)continue;n++;/* a dot: unlike the pixels either side of it, which are alike */if(Math.abs(l(x,y)*2-l(x-1,y)-l(x+1,y))>70)jump++}assert.ok(n>1200&&full>200,'a full billow '+[n,full]);assert.ok(jump/n<.01,'no dots '+jump/n)}
 console.log('PASS volcano smoke');
`);
