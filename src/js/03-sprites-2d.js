------ 2D pixel sprites ---------- */
function px2(w,h,fn){const c=mkC(w,h),g=c.getContext('2d'),im=g.createImageData(w,h),D=new Uint32Array(im.data.buffer);fn(D,w,h);g.putImageData(im,0,0);return c}
/* a flame, licking upward. Its base is round and ragged: the lowest FLB of it narrows and cools to red underneath, so it
   never ends in a flat edge where nothing hides it (a torch, a creature on fire) */
const FLB=.34;
function flameFrames(sc){const out=[],W=Math.max(7,Math.round(15*sc))|1,H=Math.round(22*sc),cx=(W-1)/2;for(let f=0;f<8;f++)out.push(px2(W,H,D=>{for(let y=0;y<H;y++)for(let x=0;x<W;x++){
 const yy=(H-1-y)/(H-1),lo=Math.max(0,(FLB-yy)/FLB),wd=W*.42*(1-yy*.8)*Math.sqrt(1-lo*lo*.86)+.6,sw=Math.sin(yy*4+f*.785)*yy*1.6*sc,dx=Math.abs(x-cx-sw)/wd,v=1.05-dx-yy*.78-lo*lo*.98+(vn(x*.55/sc+f*5.1,y*.38/sc+f*1.25)-.5)*1.05;
 const c=v>.66?'#fff6c4':v>.47?'#ffd24a':v>.28?'#ff8f2a':v>.1?'#de4a1e':(v>.02&&yy<.45)?'#7a1e14':null;if(c)D[y*W+x]=C32(c)}}));return out}
function glowSpr(rx){const ry=rx>>1,w=rx*2+1,h=ry*2+1;return px2(w,h,D=>{for(let y=0;y<h;y++)for(let x=0;x<w;x++){const d=Math.hypot((x-rx)/(rx+.5),(y-ry)/(ry+.5));if(d>=1)continue;
 const v=Math.floor((1-d)*3.2+B4x[(x&3)+((y&3)<<2)]);if(v>0)D[y*w+x]=C32('#ffb050',[0,.14,.24,.34][Math.min(3,v)])}})}
const B4x=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v=>v/16-.5);
function tuftFrames(v,pal){const r=mkR(900+v*5),W=11,H=9,bl=[];for(let i=0;i<6;i++)bl.push({x:1+r()*8,h:3.5+r()*4.5,l:(r()-.5)*3});
 return[0,.9,0,-.9].map(sw=>px2(W,H,D=>{for(const b of bl)for(let t=0;t<=b.h;t++){const y=H-1-t,x=Math.round(b.x+(b.l+sw)*(t/b.h)**2),c=t>b.h*.62?pal[2]:t>b.h*.3?pal[1]:pal[0];if(x>=0&&x<W&&y>=0)D[y*W+x]=C32(c)}}))}
/* tall grass: 8-10 long blades, a few with seed heads, in nine leans from hard left to hard right; a hard lean also
   bows the blades lower. The wind sways between the middle three; something pushing through picks the others */
const TLEAN=[-8,-5.5,-3,-1.2,0,1.2,3,5.5,8];
function tallFrames(v){const r=mkR(1300+v*7),W=19,H=24,bl=[];for(let i=0;i<8+(v%3);i++)bl.push({x:4+r()*11,h:13+r()*9,l:(r()-.5)*2.4,sd:r()<.35,c:r()<.5?0:1});
 const pal=[['#3e5a22','#6f8c34','#a8b450','#d8d084'],['#4a5e24','#82963a','#b8bc58','#e2d896']];
 return TLEAN.map(lv=>px2(W,H,D=>{for(const b of bl){const P=pal[b.c],h=b.h*(1-Math.abs(lv)*.035);for(let t=0;t<=h;t++){const u=t/h,y=H-1-Math.round(t*(1-Math.abs(lv)*.012*u)),
  x=Math.round(b.x+(b.l+lv)*u*u);if(x<0||x>=W||y<0)continue;D[y*W+x]=C32(u>.78?P[3]:u>.5?P[2]:u>.22?P[1]:P[0]);
  if(b.sd&&u>.82&&x+1<W)D[y*W+x+1]=C32(P[3])}}}))}
function fernFrames(v){const r=mkR(950+v*3),W=17,H=10;return[0,1].map(sw=>px2(W,H,D=>{for(let i=0;i<5;i++){const a=PI*(.12+i*.19)+(r()-.5)*.1,L=6+r()*2.5;
 for(let t=0;t<=L;t+=.5){const s=t/L,x=Math.round(8+Math.cos(a)*t*1.15+sw*s*s),y=Math.round(H-1-Math.sin(a)*t*1.1+s*s*3.2);if(x<0||x>=W||y<0||y>=H)continue;
  D[y*W+x]=C32(s>.6?'#4f9a44':'#2d6a34');if(t%1.5<.5&&s<.9){const yy=y-1;if(yy>=0)D[yy*W+x]=C32(s>.5?'#7cc35a':'#3f8a3e')}}}}))}
/* swamp grass: a clump of sedge leaves (two pixels wide low down, tapering, arching over, pale tips), thin rushes and
   cattails, on a dark wet base. Blades further back are drawn first and darker, so the clump has depth. Four mixes;
   the four frames sway the tops (more the taller the blade) */
/* lake cattails: a stand of long arching leaves and three to five stalks, each topped with a brown seed head and a pale
   spike; taller than swamp reeds and standing in the water (no wet patch under). Four frames sway the tops */
/* a plant standing in water: its lowest rows go into the water, thinning out (dithered) and taking on the water's colour
   instead of stopping in a hard line at the surface */
function wetFade(c,rows,wc){const w=c.width,h=c.height,o=mkC(w,h),g=o.getContext('2d');g.drawImage(c,0,0);const im=g.getImageData(0,0,w,h),D=im.data,
  W=[parseInt(wc.slice(1,3),16),parseInt(wc.slice(3,5),16),parseInt(wc.slice(5,7),16)];
 let base=h-1;while(base>0){let any=false;for(let x=0;x<w;x++)if(D[(base*w+x)*4+3]>127){any=true;break}if(any)break;base--}
 const top=base-rows+1;
 for(let x=0;x<w;x++){/* each stem goes under at its own depth: a ragged end, no straight line */const cut=base-Math.floor(((x*37+w*11)%7)/7*rows*.55);
  for(let y=Math.max(0,top);y<=base;y++){const k=(y*w+x)*4;if(D[k+3]<128)continue;if(y>cut){D[k+3]=0;continue}
   const t=(y-top+1)/rows,m=Math.min(.85,t*t*.95+t*.2);for(let q=0;q<3;q++)D[k+q]=Math.round(D[k+q]*(1-m)+W[q]*m)}}
 g.putImageData(im,0,0);return o}
function cattailFrames(v){const r=mkR(2300+v*13),W=17,H=26,cx=8,bl=[];
 for(let i=0;i<5+(v%3);i++){const sd=i%2?1:-1;bl.push({k:'leaf',x:cx+(r()-.5)*7,h:12+r()*8,l:sd*(1.5+r()*3.2),d:r()})}
 for(let i=0;i<3+(v%3);i++)bl.push({k:'cat',x:cx+(r()-.5)*8,h:16+r()*7,l:(r()-.5)*2.2,d:r()*.7+.3});
 bl.sort((p,q)=>p.d-q.d);const LF=['#1c4a22','#2c6a2e','#3f8a38','#62a84a'],ST='#3a6a2a',HD=['#3e200e','#5c3418','#7a4a22'],TIP='#cfc58a';
 return[0,.9,0,-.9].map(sw=>px2(W,H,D=>{const put=(x,y,c)=>{x=Math.round(x);y=Math.round(y);if(x>=0&&x<W&&y>=0&&y<H)D[y*W+x]=C32(c)};
  for(const b of bl){const dk=b.d<.4?0:1;for(let t=0;t<=b.h;t++){const u=t/b.h,x=b.x+(b.l+sw*u)*u*u,y=H-1-t*(b.k==='leaf'?1-u*.25:1);
   if(b.k==='leaf')put(x,y,LF[Math.min(3,dk+(u>.7?2:u>.3?1:0))]);
   else if(u<.72)put(x,y,ST);else if(u<.93){put(x,y,HD[u>.86?0:u>.79?1:2]);put(x+1,y,HD[u>.86?0:1])}else put(x,y,TIP)}}}))}
/* lily pads: one to three flat round pads with a notch, seen from above at an angle, some with a white or pink flower */
function lilyFrames(v){const r=mkR(2500+v*17),W=23,H=11,pads=[],n=1+(v%3);
 for(let i=0;i<n;i++)pads.push({x:6+r()*11,y:5.5+r()*3,rx:3.4+r()*2.2,nt:r()*TAU});pads.sort((p,q)=>p.y-q.y);
 const fl=v%5===1?['#f6f2e8','#dcd4c4','#f0c84a']:v%5===3?['#f4b0c8','#d8809e','#f0d860']:null;
 return[px2(W,H,D=>{const put=(x,y,c)=>{x=Math.round(x);y=Math.round(y);if(x>=0&&x<W&&y>=0&&y<H)D[y*W+x]=C32(c)};
  for(const p of pads){const ry=p.rx*.48;for(let y=-ry-1;y<=ry+1;y++)for(let x=-p.rx-1;x<=p.rx+1;x++){const e=(x/p.rx)**2+(y/ry)**2;if(e>1)continue;
    const a=Math.atan2(y/ry,x/p.rx);if(Math.abs(angD(a,p.nt))<.32&&e>.08)continue;put(p.x+x,p.y+y,y>ry*.45?'#123a1c':e>.55?'#1e5426':x<-p.rx*.2&&y<0?'#3e8a3a':'#2a6a2e')}}
  if(fl){const p=pads[pads.length-1];put(p.x,p.y-1,fl[2]);for(const[a,b]of[[-1,-1],[1,-1],[0,-2],[-1,0],[1,0]])put(p.x+a,p.y-1+b,b<-1?fl[0]:fl[a?0:1]);put(p.x-2,p.y-1,fl[1]);put(p.x+2,p.y-1,fl[1])}})]}
function reedFrames(v){const r=mkR(1900+v*7),W=15,H=15,cx=7,bl=[];
 const mix=[[4,2,2],[6,3,0],[4,2,3],[6,1,1]][v%4];
 for(let i=0;i<mix[0];i++){const sd=i%2?1:-1;bl.push({k:'leaf',x:cx+(r()-.5)*5,h:6+r()*(v%4===3?3:6),l:sd*(1+r()*2.6),dr:.08+r()*.3,d:r()})}
 for(let i=0;i<mix[1];i++)bl.push({k:'rush',x:cx+(r()-.5)*6,h:7+r()*5,l:(r()-.5)*1.6,dr:0,d:r()});
 for(let i=0;i<mix[2];i++)bl.push({k:'cat',x:cx+(i-(mix[2]-1)/2)*3.2+(r()-.5),h:9+r()*4,l:(r()-.5)*1.6,dr:0,d:r()*.8+.2});
 bl.sort((p,q)=>p.d-q.d);const wet=[];for(let x=cx-4;x<=cx+4;x++)if(r()<.75)wet.push(x);
 const LEAF=[['#1f3316','#34501f','#4e6c2a','#7a9440'],['#28401a','#46642a','#6a8a38','#9cb055']],RUSH=['#3e5824','#6a8a3a','#94ac52'],TIP='#c2c470';
 return[0,.8,0,-.8].map(sw=>px2(W,H,D=>{const put=(x,y,c)=>{x=Math.round(x);y=Math.round(y);if(x>=0&&x<W&&y>=0&&y<H)D[y*W+x]=C32(c)};
  /* wet ground under the clump */
  for(const x of wet)put(x,H-1,Math.abs(x-cx)<3?'#1a2414':'#24321a');
  for(const b of bl){const P=b.d>.5?1:0,sx=sw*(b.h/10);
   if(b.k==='leaf'){const pal=LEAF[P],n=Math.ceil(b.h*2);let px=null;
    for(let i=0;i<=n;i++){const s=i/n,x=b.x+(b.l+sx)*s*s,y=H-1-b.h*(s-b.dr*s*s*s);
     const c=s>.86?TIP:s>.55?pal[3]:s>.25?pal[2]:pal[1];put(x,y,c);
     /* the lower part is two wide: shaded edge on the side away from the lean */
     if(s<.3)put(x+(b.l>=0?-1:1),y,pal[0]);px=[x,y]}}
   else if(b.k==='rush'){for(let t=0;t<=b.h;t++){const s=t/b.h;put(b.x+(b.l+sx)*s*s,H-1-t,s>.8?RUSH[2]:s>.35?RUSH[1]:RUSH[0])}}
   else{/* cattail: stem, a brown head two wide and four tall near the top, then a thin spike */
    const hs=b.h-5;for(let t=0;t<=b.h;t++){const s=t/b.h,x=b.x+(b.l+sx)*s*s,y=H-1-t;
     if(t>hs&&t<=hs+4){const hx=Math.round(b.x+(b.l+sx)*((hs+1)/b.h)**2);put(hx,y,t===hs+4?'#7a4a24':'#5a3418');put(hx+1,y,t===hs+4?'#9a6232':'#3e2210')}
     else if(t>hs+4)put(x,y,'#8a7a50');else put(x,y,s>.4?RUSH[1]:RUSH[0])}}}}))}
function pebbleSpr(v,dk){const r=mkR(2100+v*3+dk*50),c=dk?['#141416','#34343a','#56565c']:['#4e4a42','#827d72','#b0aa9c'];return px2(8,4,D=>{for(let i=0;i<3;i++){const x=1+(r()*5|0),y=1+(r()*2|0);D[y*8+x]=C32(c[1]);D[(y-1)*8+x]=C32(c[2]);D[y*8+x+1]=C32(c[0])}})}
function driftSpr(v){const r=mkR(2300+v),W=13+(v*4),H=5;return px2(W,H,D=>{for(let y=0;y<H;y++)for(let x=0;x<W;x++){const d=Math.hypot((x-W/2+.5)/(W/2),(y-H+.5)/(H-.5));if(d>1)continue;D[y*W+x]=C32(y<1.5?'#ffffff':d>.8?'#b8c6d6':'#e8eff6')}})}
function ventFrames(){return[0,1,2].map(f=>px2(13,7,D=>{for(let y=0;y<7;y++)for(let x=0;x<13;x++){const d=Math.hypot((x-6)/6.5,(y-3)/3.5);if(d>1)continue;
 let c=d>.72?'#1a1614':d>.5?'#3a2a22':((x+y+f)%3===0?'#ffe080':'#ff7a20');if(d<=.5&&hsh(x+f*7,y)<.2)c='#c83a10';D[y*13+x]=C32(c)}}))}
function flowerSpr(c){return px2(3,4,D=>{D[1+3*3]=C32('#3f7a3a');D[1+2*3]=C32('#3f7a3a');D[1]=C32(c);D[3]=C32(c);D[5]=C32(c);D[4]=C32('#ffe680')})}
/* the volcano's smoke, everyday and eruption (Tavis: it was clusters of round, shiny balls, dithered: "grainy, soapy
   bubbles"). SMK_N ragged billows, 72px, not pictures but what the particle shader (14 FS_PT) makes smoke from: in green
   how thick it is there, thinning unevenly to nothing at the rim; in red how it catches the light, from the upper left.
   The shader tints one, lets it wear away from its thin parts as it ages, and steps the light in a few flat tones, no
   dither; dozens of them, half see-through, run together into one column */
const SMK_N=6;
function smokeTiles(){const S=72,cl=v=>Math.max(0,Math.min(1,v));return Array.from({length:SMK_N},(_,v)=>px2(S,S,D=>{const n=(x,y,c,k)=>vn3(x/c+v*7.3+k*3.1,y/c+k*5.7,v*11.5+k*2.9),H=new Float32Array(S*S),B=new Float32Array(S*S),Q=new Float32Array(S*S);
 for(let y=0;y<S;y++)for(let x=0;x<S;x++){const X=(x+.5-36)/36,Y=(y+.5-36)/36,r=Math.hypot(X+(n(x,y,18,1)-.5)*.5,Y+(n(x,y,18,2)-.5)*.5),b=(n(x,y,22,3)*.76+n(x,y,12,4)*.24)*.8,f=n(x,y,20,5)*.65+n(x,y,10,6)*.35,k=y*S+x;
  B[k]=b;Q[k]=cl(1.05-r*1.12+(f-.5)*.75+(b-.4)*.35)*cl((.98-Math.hypot(X,Y))/.24);H[k]=20*(Math.sqrt(cl((1.3-r*r)/2)*2)*.45+b*.95)}
 for(let y=0;y<S;y++)for(let x=0;x<S;x++){const k=y*S+x,h=(a,b)=>H[Math.max(0,Math.min(S-1,b))*S+Math.max(0,Math.min(S-1,a))],gx=(h(x+1,y)-h(x-1,y))/2,gy=(h(x,y+1)-h(x,y-1))/2,l=cl(.5-(gx*.5+gy*.8)*.7+(B[k]-.4)*.3);
  D[k]=(255<<24|Math.round(Q[k]*255)<<8|Math.round(l*255))>>>0}}))}
/* a puff t of the way through its life (0-1), sd which side of the column it's on (-1 the lit side, 1 the other): its
   radius, how far it has worn away, and its colour and strength. It swells as it climbs, dark and a little lit from below
   as it leaves the crater, paler the higher it gets; the eruption's (ash) stays near black */
const SMK_C=[[[0,107,74,54],[.05,77,69,64],[.2,111,105,100],[.45,145,140,134],[1,174,170,165]],[[0,176,78,28],[.06,92,56,42],[.18,58,50,49],[.5,78,72,69],[1,108,101,96]]];
function smokeLook(t,sd,ash){const K=SMK_C[ash?1:0];let i=1;while(i<K.length-1&&t>K[i][0])i++;const a=K[i-1],b=K[i],u=Math.max(0,Math.min(1,(t-a[0])/(b[0]-a[0]))),s=(1-.2*sd)/255,e=(p,q,x)=>{x=Math.max(0,Math.min(1,(x-p)/(q-p)));return x*x*(3-2*x)};
 return{r:12+42*Math.pow(t,.62),th:.12+.55*t,c:[1,2,3].map(j=>(a[j]+(b[j]-a[j])*u)*s),a:(ash?.84:.72)*(1-.8*e(.3,1,t))*e(0,.04,t)}}
function smokeLFrames(C=['#6c6a6a','#b4b2ae','#8e8c8a']){return[3,4,5,6,7].map((r,i)=>px2(15,15,D=>{const a=[.62,.5,.38,.26,.14][i];for(let y=0;y<15;y++)for(let x=0;x<15;x++){const dx=x-7,dy=y-7,d=Math.hypot(dx,dy*1.1);
 if(d>r+.3||(d>r-1.2&&hsh(x*3+i,y*5)<.45))continue;const sh=(dx+dy)/(2*r);D[y*15+x]=C32(sh>.25?C[0]:sh<-.25?C[1]:C[2],a*(1-.35*(d/r)*(d/r)))}}))}
/* a soft little cloud: a few overlapping round lumps, rounded all round, lit
   on top and a touch darker underneath (the same colour, not black), the rim thinned out so it fades into the air; it
   swells and thins out over its 5 frames */
function puffFrames(col){const n0=parseInt(col.slice(1),16),c0=[n0>>16&255,n0>>8&255,n0&255],dk=c0.map(v=>Math.round(v*.8)),lt=c0.map(v=>Math.round(v+(255-v)*.25)),hx=c=>'#'+c.map(v=>v.toString(16).padStart(2,'0')).join('');
 return[1.4,2,2.5,2.9,3.2].map((r,i)=>px2(9,9,D=>{const a=[.85,.75,.6,.42,.24][i],B=[[4,4.3,r],[4-r*.45,3.9,r*.68],[4+r*.45,3.9,r*.68]];
  for(let y=0;y<9;y++)for(let x=0;x<9;x++){let m=-1;for(const[bx,by,br]of B)m=Math.max(m,1-Math.hypot(x-bx,y-by)/(br+.4));if(m<=0)continue;
   const h=hsh(x*7+i*3,y*5+i),rim=m<.3;if(rim&&h<i*.12)continue;
   /* light from above-left: lit pixels on top, the same colour a shade darker round the lower edge, dithered so no straight band shows */
   const L=((x-4)*-.45+(y-4.2)*-.9)/Math.max(1.4,r),t=L+(h-.5)*.6;
   D[y*9+x]=C32(hx(t>.35?lt:t<-.45&&m<.55?dk:c0),a*(rim?.6:1))}}))}
const SHC={};function shadowImg(rx){rx=Math.max(2,Math.round(rx));if(SHC[rx])return SHC[rx];const ry=Math.max(1,Math.round(rx/2)),w=rx*2+1,h=ry*2+1;
 return SHC[rx]=px2(w,h,D=>{for(let y=0;y<h;y++)for(let x=0;x<w;x++){const dx=(x-rx)/(rx+.5),dy=(y-ry)/(ry+.5);if(dx*dx+dy*dy<=1)D[y*w+x]=C32('#08180f',.36)}})}
/* tiny 3x5 pixel font */
const FONT={A:'010101111101101',B:'110101110101110',C:'011100100100011',D:'110101101101110',E:'111100110100111',F:'111100110100100',G:'011100101101011',H:'101101111101101',I:'111010010010111',J:'001001001101010',K:'101101110101101',L:'100100100100111',M:'101111111101101',N:'110101101101101',O:'010101101101010',P:'110101110100100',Q:'010101101110011',R:'110101110101101',S:'011100010001110',T:'111010010010010',U:'101101101101111',V:'101101101101010',W:'101101111111101',X:'101101010101101',Y:'101101010010010',Z:'111001010100111',0:'111101101101111',1:'010110010010111',2:'110001010100111',3:'110001010001110',4:'101101111001001',5:'111100110001110',6:'011100111101111',7:'111001010010010',8:'111101111101111',9:'111101111001110','+':'000010111010000','-':'000000111000000','!':'010010010000010','.':'000000000000010',"'":'010010000000000',':':'000010000010000'};
const TXC={};function textSpr(s,col){s=s.toUpperCase();const key=s+col;if(TXC[key])return TXC[key];const w=s.length*4+1,h=7,fc=C32(col),oc=C32('#120c08');
 return TXC[key]=px2(w,h,D=>{const on=new Uint8Array(w*h);[...s].forEach((ch,i)=>{const g=FONT[ch];if(g)for(let k=0;k<15;k++)if(g[k]==='1')on[(1+(k/3|0))*w+1+i*4+k%3]=1});
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const k=y*w+x;if(on[k])D[k]=fc;else if((x>0&&on[k-1])||(x<w-1&&on[k+1])||(y>0&&on[k-w])||(y<h-1&&on[k+w])||(x>0&&y<h-1&&on[k+w-1])||(x<w-1&&y<h-1&&on[k+w+1]))D[k]=oc}})}
function maskIcon(rows,col,hi,lo){const h=rows.length,w=rows[0].length,W=w+2,H=h+2;return px2(W,H,D=>{const on=(x,y)=>x>=0&&y>=0&&x<w&&y<h&&rows[y][x]==='#';
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const X=x-1,Y=y-1;if(on(X,Y))D[y*W+x]=C32(!on(X,Y-1)||!on(X-1,Y)?hi:!on(X,Y+1)||!on(X+1,Y)?lo:col);
  else if(on(X-1,Y)||on(X+1,Y)||on(X,Y-1)||on(X,Y+1))D[y*W+x]=C32('#120c08')}})}

/* ====