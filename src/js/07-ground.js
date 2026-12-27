------ ground: drawn per pixel on demand, in 256px chunks around the camera ---------- */
const Q32=a=>a.map(x=>C32(x)),PAL={
 1:[Q32(['#c8a66a','#d6b678','#e3c78c','#eed7a0']),C32('#b39058'),C32('#fff2dc')],
 2:[Q32(['#3c7536','#4a8c3e','#57a046','#68b24f']),C32('#8ccf62'),C32('#2e5e2e')],
 3:[Q32(['#20462a','#285430','#306036','#3a6e3e']),C32('#4f8a44'),C32('#163420')],
 4:[Q32(['#3a4426','#46512c','#525e32','#5e6a38']),C32('#7a8a48'),C32('#2c2a1a')],
 5:[Q32(['#1f3a2e','#264434','#2d4e3a','#355a42']),C32('#4a7a52'),C32('#5a4a2e')],
 6:[Q32(['#a4532e','#b4623a','#c27348','#cf8556']),C32('#e0a070'),C32('#7a3a20')],
 7:[Q32(['#5e5a52','#6c675e','#7a756a','#888276']),C32('#a8a294'),C32('#46423c')],
 8:[Q32(['#22201f','#2a2726','#33302e','#3c3836']),C32('#55504c'),C32('#ff6a20')],
 9:[Q32(['#c8d4de','#d4dee8','#e0e8f0','#eaf0f6']),C32('#ffffff'),C32('#aebccc')],
 10:[Q32(['#6e7864','#7a8470','#86907a','#929b84']),C32('#dfe6ee'),C32('#5e6656')],
 11:[Q32(['#9cc4d8','#a8cee0','#b4d8e8','#c0e0ee']),C32('#eef8ff'),C32('#7aa8c4')],
 15:[Q32(['#5e7a30','#6c8836','#7a963c','#8aa446']),C32('#c4c266'),C32('#40561e')]};
const GC={WT:C32('#b08e5a'),WT2:C32('#9a7a4c'),SWW:C32('#34483c'),SWH:C32('#7aa0a0'),BDC:C32('#5a2a16'),LV1:C32('#d84a14'),LV2:C32('#ffb040'),ICK:C32('#f4fbff'),SNP:C32('#e4ebf2'),
 STN:C32('#8a8882'),STN2:C32('#b0ada4'),WC:C32('#241a16'),WS:C32('#5a442e'),SHW:[0,C32('#8ee0dc',.12),C32('#8ee0dc',.24),C32('#9ae6e0',.38),C32('#b4f0ea',.55)]};
const nt=(x,y)=>NT[(y&255)*256+(x&255)],LIT=[C32('#5c5a2c'),C32('#6e5230')];
function topCol(tt,lv,hh,n,b,Xp,Y,gx,gy,i,j,lf){const P=PAL[tt];let col=P[0][lv];
 switch(tt){
 case 1:if(hh<.05)col=P[1];else if(hh>.9985)col=P[2];if(lf<.22)col=GC.WT2;else if(lf<.5&&(lf<.36||b>.5))col=GC.WT;break;
 case 2:if(hh<.035||hsh(Xp,Y+1)<.035)col=P[1];else if(hh>.975)col=P[2];break;
 case 3:if(hh<.03||hsh(Xp,Y+1)<.03)col=P[1];else if(hh>.955)col=LIT[(hh*1000|0)&1];else if(hh>.935)col=P[2];break;
 case 4:{const p=nt((Xp>>1)+113,Y+61);if(p>.68)col=p>.73&&hh<.08?GC.SWH:GC.SWW;else if(hh<.04)col=P[1];else if(hh>.95)col=P[2];break}
 case 5:if(hh<.03)col=P[1];else if(hh>.93)col=P[2];break;
 case 6:{const c=nt(Xp+57,Y*2+31);if(Math.abs(c-.5)<.012)col=GC.BDC;else if(hh<.04)col=P[1];else if(hh>.96)col=P[2];break}
 case 7:if(hh<.05)col=P[1];else if(hh>.94)col=P[2];break;
 case 8:{const l=Math.abs(nt(Xp+19,Y*2+91)-.5);if(l<.008)col=GC.LV2;else if(l<.016)col=GC.LV1;else if(hh<.03)col=P[1];else if(hh>.997)col=P[2];break}
 case 9:if(hh<.012)col=P[1];else if(hh>.97)col=P[2];break;
 case 10:{const s=nt((Xp>>1)+77,Y+19);if(s>.64)col=s>.7?GC.SNP:PAL[9][0][lv];else if(hh<.04)col=P[1];else if(hh>.95)col=P[2];break}
 case 11:{const c=Math.abs(nt(Xp+33,Y*2+7)-.5);if(c<.01)col=GC.ICK;else if(hh<.01)col=P[1];else if(n<.3&&b<.4)col=P[2];break}}
 return col}
/* shores slope gently into the sea: a signed distance to the coastline (tiles, +land / -water) drives both the coast shape and the beach height */
const SHW_W=2.2;
function nzW(gx,gy){let x,y;switch(rot){case 0:x=gx;y=gy;break;case 1:x=gy;y=N-gx;break;case 2:x=N-gx;y=N-gy;break;default:x=N-gy;y=gx}return SHN(x,y)}
const SHN=(x,y)=>(vn(x*.42+3,y*.42+7)-.5)*.75+(vn(x*1.3+11,y*1.3+5)-.5)*.25;
const sdk=(k)=>k<0?-4:SDT[k];
function SDv(gx,gy){const fx=gx-.5,fy=gy-.5,i=Math.floor(fx),j=Math.floor(fy),ax=fx-i,ay=fy-j,a=sdk(vk(i,j)),b=sdk(vk(i+1,j)),c=sdk(vk(i,j+1)),d=sdk(vk(i+1,j+1));
 return a+(b-a)*ax+(c-a)*ay+(a-b-c+d)*ax*ay+nzW(gx,gy)}
const hl=sd=>sd>=SHW_W?0:-CLIFF*(1-sm(Math.max(0,sd)/SHW_W));
function landT(gx,gy){const t=vt(Math.floor(gx),Math.floor(gy));if(t)return t;const fx=gx-.5,fy=gy-.5,i0=Math.floor(fx),j0=Math.floor(fy),ax=fx-i0,ay=fy-j0;let bt=0,bw=-1;
 const W=[(1-ax)*(1-ay),ax*(1-ay),(1-ax)*ay,ax*ay];for(let q=0;q<4;q++){const tt=vt(i0+(q&1),j0+(q>>1));if(tt&&W[q]>bw){bw=W[q];bt=tt}}return bt||1}
function gpix(Xp,Y){const X=Xp-OX,u=X/16,hh=hsh(Xp,Y),b=B4[(Xp&3)+((Y&3)<<2)];let s=Y/8,gx=(s+u)/2,gy=(s-u)/2,i=Math.floor(gx),j=Math.floor(gy),k0=vk(i,j),sd,h=0;
 if(k0>=0&&NEAR[k0]){/* march the view ray onto the sloping shore (slopes stay gentler than the view, so this converges) */
  for(let it=0;it<10;it++){gx=(s+u)/2;gy=(s-u)/2;sd=SDv(gx,gy);h=sd>0?hl(sd):-CLIFF;const ns=(Y+h)/8,dd=ns-s;s=ns;if(dd<.003&&dd>-.003)break}
  gx=(s+u)/2;gy=(s-u)/2;i=Math.floor(gx);j=Math.floor(gy);k0=vk(i,j);sd=SDv(gx,gy)}
 else sd=k0>=0&&T[k0]?9:-9;
 if(sd>0){let tt=vt(i,j)||landT(gx,gy);if(k0>=0&&MIX[k0]){/* biome edges: jittered position, then ordered dither between the four nearest tile types */
   const fx=gx+(nt((Xp>>1)+31,Y+97)-.5)*1.3-.5,fy=gy+(nt((Xp>>1)+177,Y+41)-.5)*1.3-.5,i0=Math.floor(fx),j0=Math.floor(fy),ax=fx-i0,ay=fy-j0,
    ct=[vt(i0,j0),vt(i0+1,j0),vt(i0,j0+1),vt(i0+1,j0+1)],cw=[(1-ax)*(1-ay),ax*(1-ay),(1-ax)*ay,ax*ay];let W=0;for(let q=0;q<4;q++)if(ct[q])W+=cw[q];
   if(W>0){const th=(b*.75+hh*.25)*W;let acc=0;for(let q=0;q<4;q++)if(ct[q]){acc+=cw[q];if(acc>th){tt=ct[q];break}}}}
  const n=nt(Xp>>1,Y),sl=sd<SHW_W?(1-sd/SHW_W)*.9:0,lv=Math.max(0,Math.min(3,Math.floor(n*4+b*.9-.45-sl)));return topCol(tt,lv,hh,n,b,Xp,Y,gx,gy,i,j,sd)}
 /* water: shallow tint fades out with depth */
 const dep=-sd;if(dep<1.3){const lvl=Math.max(0,Math.min(4,Math.floor((1-dep/1.3)*4.6+b-.5)));if(lvl)return GC.SHW[lvl]}
 return 0}
const CS=256,CHK=new Map,FOAM=C32('#f2fcff'),FOAM2=C32('#e2f6fb',.7),FOAM3=C32('#d8f2f8',.45);let GW=0,GH=0,CXN=0,CYN=0;
/* each chunk also gets a foam layer: the first few water pixels under every shoreline, drawn with a gentle pulse */
function bakeChunk(cx,cy){const x0=cx*CS,y0=cy*CS,w=Math.min(CS,GW-x0),h=Math.min(CS,GH-y0),cv=mkC(w,h),g=cv.getContext('2d'),im=g.createImageData(w,h),D=new Uint32Array(im.data.buffer),
 Fm=new Uint32Array(w*h),since=new Uint8Array(w);let anyF=0;
 for(let x=0;x<w;x++)since[x]=(gpix(x0+x,y0-1)>>>24)===255?0:9;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const c=gpix(x0+x,y0+y),k=y*w+x;if(c)D[k]=c;
  if((c>>>24)===255){since[x]=0;continue}if(since[x]<9)since[x]++;const sn=since[x];if(sn>4)continue;const q=hsh(x0+x,y0+y);
  if(sn===1&&q>.12){Fm[k]=FOAM;anyF=1}else if(sn===2&&q>.4){Fm[k]=FOAM2;anyF=1}else if(sn===4&&((x0+x+((y0+y)>>1))%3===0)){Fm[k]=FOAM3;anyF=1}}
 for(let y=0;y<h;y++)for(let x=1;x<w-1;x++){const k=y*w+x;if((D[k]>>>24)<255&&(D[k-1]>>>24)===255&&(D[k+1]>>>24)===255)D[k]=D[k-1]}
 g.putImageData(im,0,0);let fc=null;if(anyF){fc=mkC(w,h);const fg=fc.getContext('2d'),fi=fg.createImageData(w,h);new Uint32Array(fi.data.buffer).set(Fm);fg.putImageData(fi,0,0)}
 return{c:cv,f:fc}}
function chunk(cx,cy){const key=cy*1000+cx;let c=CHK.get(key);if(c){CHK.delete(key);CHK.set(key,c);return c}c=bakeChunk(cx,cy);CHK.set(key,c);if(CHK.size>220)CHK.delete(CHK.keys().next().value);return c}
/* open sea: water joined to the edge of the map. Lakes and ponds are the rest: fresh water you can drink, and where
   the surf doesn't roll in */
let SEAO=null;
function seaMask(){const OP=new Uint8Array(N*N),Q=[];for(let i=0;i<N;i++)for(const k of[i,(N-1)*N+i,i*N,i*N+N-1])if(!T[k]&&!OP[k]){OP[k]=1;Q.push(k)}
 while(Q.length){const k=Q.pop(),x=k%N,y=(k/N)|0;for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+dx,ny=y+dy;if(nx<0||ny<0||nx>=N||ny>=N)continue;const q=ny*N+nx;if(!T[q]&&!OP[q]&&!(RIVM&&RIVM[q])){OP[q]=1;Q.push(q)}/* the river is fresh water, not sea */}}
 SEAO=OP}
const isSea=(x,y)=>{if(!SEAO)return true;const i=Math.floor(x),j=Math.floor(y);for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++){const u=i+a,v=j+b;if(u<0||v<0||u>=N||v>=N)return true;if(SEAO[v*N+u]===1)return true}return false};
function initGround(){seaMask();GW=N*32;GH=N*16+CLIFF+4;CXN=Math.ceil(GW/CS);CYN=Math.ceil(GH/CS);CHK.clear();
 SDT=new Float32Array(N*N);const DL=new Float32Array(N*N),DW=new Float32Array(N*N);for(let k=0;k<N*N;k++){DL[k]=T[k]?9:0;DW[k]=T[k]?0:9}
 for(const D of[DL,DW])for(let it=0;it<2;it++){for(let j=1;j<N-1;j++)for(let i=1;i<N-1;i++){const k=j*N+i;if(D[k])D[k]=Math.min(D[k],D[k-1]+1,D[k-N]+1,D[k-N-1]+1.414,D[k-N+1]+1.414)}
  for(let j=N-2;j>0;j--)for(let i=N-2;i>0;i--){const k=j*N+i;if(D[k])D[k]=Math.min(D[k],D[k+1]+1,D[k+N]+1,D[k+N+1]+1.414,D[k+N-1]+1.414)}}
 for(let k=0;k<N*N;k++)SDT[k]=T[k]?DL[k]-.5:-(DW[k]-.5);
 lmShore();
 NEAR=new Uint8Array(N*N);for(let k=0;k<N*N;k++)NEAR[k]=Math.abs(SDT[k])<3.6?1:0;
 mb=mkC(N,N);const m=mb.getContext('2d'),mi=m.createImageData(N,N),MC=[[22,104,124],[226,204,140],[96,168,70],[46,106,52],[96,104,60],[34,74,60],[196,112,70],[128,122,110],[56,50,48],[236,242,248],[150,160,140],[170,212,232],0,0,0,[150,164,72]];
 for(let k=0;k<N*N;k++){const c=BLK[k]?(T[k]===8?[90,70,62]:[214,214,220]):!T[k]&&LMQ&&LMQ[k]?(LMQ[k]===80?[26,22,26]:[62,170,190]):FORD&&FORD[k]>=128?[140,176,170]:MC[T[k]];mi.data.set([c[0],c[1],c[2],255],k*4)}m.putImageData(mi,0,0)}
function bakeWater(){const r=mkR(77),ds=[];for(let i=0;i<24;i++)ds.push({x:r()*64|0,y:r()*32|0,l:2+(r()*4|0),p:r()*TAU,t:r()<.7});
 WP=[];for(let f=0;f<8;f++){const cc=mkC(64,32),g=cc.getContext('2d');g.fillStyle='#2a84a0';g.fillRect(0,0,64,32);
  for(const d of ds){const a=f/8*TAU+d.p,s=Math.sin(a);if(s<-.3)continue;const x=(d.x+Math.round(Math.cos(a)*2)+64)%64;g.fillStyle=d.t?(s>.7?'#86d4e2':'#56b0c8'):'#20708c';g.fillRect(x,d.y,d.l,1);if(x+d.l>64)g.fillRect(x-64,d.y,d.l,1)}
  if(f%3===0){g.fillStyle='#e6fbff';g.fillRect(r()*64|0,r()*32|0,1,1)}WP.push(px.createPattern(cc,'repeat'))}}
const FURNACES=[],RACKS=[],TRAPS=[],DRYS=[],RAINS=[],FARMT=new Set();/* tiles under farmland: no grass grows through them */
const looseOdds={stick:.5,stones:.35,dlog:.25},depletedLoose=new Set();
function trackLoose(p){
 if(!looseOdds[p.k])return;
 p.rg=0; // Retire timers from older saves.
 if(p.taken)depletedLoose.add(p);else depletedLoose.delete(p)}
function looseBlocked(p){
 const x=Math.floor(p.x),y=Math.floor(p.y);
 for(let j=y-1;j<=y+1;j++)for(let i=x-1;i<=x+1;i++){
  for(const q of pg[j*N+i]||[]){
   if(q===p||q.taken)continue;
   const r=solidR(q);
   if(i===x&&j===y&&(r||['farm','torch','trap','raft','bush'].includes(q.k)))return true;
   if(r&&Math.hypot(q.x-p.x,q.y-p.y)<r+.25)return true}}
 return false}
function restoreLoose(p){
 if(!depletedLoose.delete(p))return;
 p.taken=0;svTouch(p);if(NET.role)p._nf=netFpS(p)}
function replenishLoose(roll=R){
 const restored=[];
 for(const p of depletedLoose)if(roll()<looseOdds[p.k]&&!looseBlocked(p)){
  restoreLoose(p);if(NET.role)restored.push(netRef(p))}
 return restored}
function addProp(p){if(p.taken)trackLoose(p);props.push(p);
 if(svChanged){svTouch(p);if(p._i!=null)svRemoved.delete(p._i)}
 if(p.k==='imnd')MOUNDS.push(p);if(p.k==='mtr')MTRS.push(p);if(p.k==='crat')CRATS.push(p);if((p.k==='tree'||p.k==='palm')&&TC.size)tcDirty(p);if(p.k==='therm')THERM.push(p);if(p.k==='nbox')NBOXES.push(p);else if(p.k==='hole')HOLES.push(p);else if(p.k==='lean')LEANS.push(p);const k=Math.floor(p.y)*N+Math.floor(p.x);(pg[k]||(pg[k]=[])).push(p);if(p.k==='fire'||p.k==='torch')fires.push(p);if(WALL[p.k]){walls.push(p);PENV++}if(p.k==='raft'){raftP=p;RAFTS.push(p)}if(p.k==='rack')RACKS.push(p);if(p.k==='furnace')FURNACES.push(p);if(p.k==='farm'){FARMS.push(p);FARMT.add(Math.floor(p.y)*N+Math.floor(p.x))}if(p.k==='sap')SAPS.push(p);if(p.k==='trap')TRAPS.push(p);if(p.k==='dry')DRYS.push(p);if(p.k==='rain')RAINS.push(p);NC.dirty=1;return p}
/* removing something already removed must not splice(-1), which would delete the last item of the list instead */
/* vines were chosen before the trees and rocks were placed: one with something solid right at its top or its foot
   (you'd have to walk round it to reach the vine) gives way to a clear spare spot. Props aren't touched, so saves
   stay aligned */
function vineClear(){if(!VINES.length)return;const solidAt=(x,y)=>{for(let j=Math.floor(y)-2;j<=Math.floor(y)+2;j++)for(let i=Math.floor(x)-2;i<=Math.floor(x)+2;i++){const L=pg[j*N+i];if(L)for(const q of L){const r=solidR(q);if(r&&Math.hypot(q.x-x,q.y-y)<r+.5)return true}}return false};
 const clear=v=>!solidAt(v.x-v.nx*.35,v.y-v.ny*.35)&&!solidAt(v.x+v.nx*.6,v.y+v.ny*.6);
 const want=VINES.length,keep=VINES.filter(clear);for(const v of VINES)if(!keep.includes(v))v.c.vine=null;
 for(const v of VRES){if(keep.length>=want)break;if(clear(v)){keep.push(v);v.c.vine=v}}VINES=keep;VRES=VRES.filter(v=>!keep.includes(v)&&clear(v))}/* (the spares left go on to vineTops, 08) */
function delProp(p){depletedLoose.delete(p);if(p.lmc)MTR_HIDDEN.delete(p);
 if(svChanged){svChanged.delete(p);if(p._i!=null)svRemoved.add(p._i)}
 if((p.k==='tree'||p.k==='palm')&&TC.size)tcDirty(p);const rm=(A,x)=>{if(!A)return;const i=A.indexOf(x);if(i>=0)A.splice(i,1)};rm(props,p);if(p.k==='imnd')rm(MOUNDS,p);if(p.k==='mtr')rm(MTRS,p);if(p.k==='crat')rm(CRATS,p);if(p.k==='therm')rm(THERM,p);if(p.k==='nbox')rm(NBOXES,p);else if(p.k==='hole')rm(HOLES,p);else if(p.k==='lean')rm(LEANS,p);rm(pg[Math.floor(p.y)*N+Math.floor(p.x)],p);if(WALL[p.k]){rm(walls,p);PENV++}if(p.k==='fire'||p.k==='torch')rm(fires,p);if(p.k==='raft'){rm(RAFTS,p);if(p===raftP)raftP=RAFTS[RAFTS.length-1]||null}if(p.k==='rack')rm(RACKS,p);if(p.k==='furnace')rm(FURNACES,p);if(p.k==='farm'){rm(FARMS,p);FARMT.delete(Math.floor(p.y)*N+Math.floor(p.x))}if(p.k==='sap')rm(SAPS,p);if(p.k==='trap')rm(TRAPS,p);if(p.k==='dry')rm(DRYS,p);if(p.k==='rain')rm(RAINS,p);NC.dirty=1}
/* what's near a point (the camera, or you): trees, rocks and ground decor within NCR tiles, rebuilt as the view moves, so
   work each frame doesn't grow with the size of the world */
let walls=[],raftP=null,RAFTS=[],MTRS=[],CRATS=[];/* MTRS: fallen meteorites lying in the world; CRATS: the craters they made */const NC={x:-1e9,y:-1e9,p:[],d:[],dirty:1},NCR=46;
function near(x,y){if(NC.dirty||Math.abs(x-NC.x)>3||Math.abs(y-NC.y)>3){NC.x=x;NC.y=y;NC.dirty=0;NC.p.length=0;NC.d.length=0;
  const i0=Math.max(0,Math.floor(x-NCR)),i1=Math.min(N-1,Math.floor(x+NCR)),j0=Math.max(0,Math.floor(y-NCR)),j1=Math.min(N-1,Math.floor(y+NCR));
  for(let j=j0;j<=j1;j++){for(let i=i0;i<=i1;i++){const L=pg[j*N+i];if(L)for(const p of L)NC.p.push(p)}for(let q=dgLo(j*N+i0),e=dgLo(j*N+i1+1);q<e;q++)if(!DS[q].lmc)NC.d.push(DS[q])}}return NC}
/* trees are drawn bigger than their models so they stand right next to the dinosaurs */
const TSC={tree:1.75,palm:1.6,cyp:1.7,pine:1.7,dead:1.6,spine:1.7};
const TSET={cyp:1,pine:1,dead:1,spine:1},RSET={rockR:1,rockB:1,rockS:1},FB={spine:'pine',rockS:'rock',rockB:'rock'};
const sset=k=>SPR[k]||SPR[FB[k]];
function mk(k,x,y){const p={k,x,y,v:R()*12|0,ph:R()*7,sh:0,rg:0};if(TSET[k]){p.ts=k;p.k=k='tree'}if(RSET[k]){p.rs=k;p.k=k='rock'}
 if(k==='tree')p.hp=5;if(k==='palm'){p.hp=3;p.co=1+(R()*3|0)}if(k==='rock')p.amt=5;if(k==='bush')p.be=2+(R()*3|0);return p}
/* trees keep about a tile and a half back from water (no trunks on the bank, no canopy over the river); palms on the
   beach and swamp cypresses are left as they are, they belong by the water */
const TREEK=new Set(['tree','pine','spine','dead','palm']);
const PD={1:[['palm',.1],['rock',.03]],2:[['tree',.06],['bush',.07],['rock',.04],['palm',.015]],3:[['tree',.42],['bush',.1],['rock',.04]],4:[['cyp',.16],['bush',.05]],5:[['pine',.3],['rock',.05],['bush',.03]],
 6:[['dead',.04],['rockR',.1],['bush',.015]],7:[['rock',.12],['pine',.05]],8:[['rockB',.1],['dead',.05]],9:[['spine',.07],['rockS',.05],['bush',.012]],10:[['spine',.06],['dead',.02],['rockS',.04],['bush',.03]],11:[['rockS',.008]]};
const DD={2:[['tuft',.3],['flower',.07]],3:[['fern',.3],['jtuft',.2]],4:[['reed',.35],['jtuft',.1]],5:[['fern',.2],['jtuft',.12]],6:[['dry',.14],['pebble',.03]],7:[['pebble',.1],['jtuft',.05]],8:[['vent',.025],['pebbleB',.06]],9:[['drift',.12]],10:[['ftuft',.22],['drift',.06]]},
 DSP={tuft:1.1,jtuft:1.1,fern:.7,reed:.9,dry:1.1,ftuft:1.1,vent:7};
/* ground decor's animation speed by kind (kept off the records themselves: there are hundreds of thousands) */
const DSPK=Object.assign({cattail:.85,lily:0,tall:1.1},DSP);
/* nest boxes and dug holes, kept in their own lists (like fires, walls, rafts) so the per-frame checks don't walk every
   prop in the world: an XL world has ~466,000 props, and two full scans a frame cost 6-11 ms */
let VSPOT=[],THERM=[],NBOXES=[],HOLES=[],LEANS=[];
/* is p still in the world? Its own tile's list first (props stay where they were put), and only if it isn't there the
   whole list (a raft that has moved, or a prop that was removed) */
const hasProp=p=>{if(!p)return false;const L=pg[Math.floor(p.y)*N+Math.floor(p.x)];return !!(L&&L.includes(p))||props.includes(p)};
function genProps(){depletedLoose.clear();FURNACES.length=RACKS.length=TRAPS.length=DRYS.length=RAINS.length=0;svChanged=null;MTR_HIDDEN.clear();MOUNDS.length=0;props=[];MTRS=[];CRATS=[];NBOXES=[];HOLES=[];LEANS=[];pg=[];fires=[];decor=[];walls=[];raftP=null;RAFTS=[];DS=[];DK=new Int32Array(0);NC.dirty=1;VSPOT=[];THERM=[];
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){const k=j*N+i,tr=T[k],t=tr===TALL?2:tr;if(!t)continue;
  if(BLK[k])continue;
  const dl=DD[t];if(dl){let r=R();for(const[dk,pr]of dl){if(r<pr){const v=R()*3|0,d={x:i+.2+R()*.6,y:j+.2+R()*.6,k:dk,v,ph:R()*9,fr:dk==='vent'?SPR.vent:dk==='flower'?[SPR.flower[v%4]]:SPR[dk][v%SPR[dk].length]};if(!land(d.x,d.y))break;
     if(dk==='vent'){d.sp=DSP[dk]||0;VSPOT.push(d)}else if(tr!==TALL)decor.push(d);break}r-=pr}}
  if(Math.hypot(i+.5-START[0],j+.5-START[1])<(STARTB?4.5:3))continue;const pl=PD[t];if(!pl)continue;let q=R();
  for(const[pk,pr]of pl){if(q<pr){const x=i+.25+R()*.5,y=j+.25+R()*.5;if(canStand(x,y,.3)&&!rampZone(x,y)&&!(TREEK.has(pk)&&t!==1&&SDw(x,y)<1.5))addProp(mk(pk,x,y));break}q-=pr}}
 /* sticks in the woods, stones on hard ground, plus a few right by the start */
 const SD2={1:[0,.03],2:[.05,.035],3:[.08,.02],4:[.05,.012],5:[.07,.03],6:[.03,.05],7:[.012,.08],8:[.012,.06],9:[.01,.02],10:[.03,.03]};
 const loose=(k,x,y)=>{if(!walk(x,y)||rampZone(x,y))return false;const p=mk(k,x,y);p.ang=R()*TAU;addProp(p);return true};
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){const k=j*N+i,t=T[k]===TALL?2:T[k],sp=SD2[t];if(!sp||BLK[k])continue;const q=R();if(q<sp[0])loose('stick',i+.15+R()*.7,j+.15+R()*.7);else if(q<sp[0]+sp[1])loose('stones',i+.15+R()*.7,j+.15+R()*.7)}
 for(const[k,n]of[['stick',4],['stones',4]])for(let c=0,t=0;c<n&&t<80;t++){const a=R()*TAU,d=1.4+R()*3;if(loose(k,START[0]+Math.cos(a)*d,START[1]+Math.sin(a)*d))c++}
 /* on the beach: the log they came ashore on, lying along the sand beside them */
 if(STARTB){const sd=R()<.5?1:-1;let ok=false;for(const o of[0,PI,.5,-.5,PI-.5,PI+.5,1,-1])for(const r of[1.6,2.1,1.2,2.7]){if(ok)break;const a=STARTA+PI/2*sd+o,x=START[0]+Math.cos(a)*r,y=START[1]+Math.sin(a)*r;
  if(canStand(x,y,.25)&&canStand(x+Math.cos(a+PI/2)*.6,y+Math.sin(a+PI/2)*.6,.1)){const p=mk('dlog',x,y);p.ang=STARTA+PI/2+(R()-.5)*.5;addProp(p);ok=true}}}
 /* lakes and ponds (fresh water, not the sea): cattails in the shallows and along the banks, lily pads out on the calmer
    water, each in patches. Decoration only, from a random stream of its own so the rest of the world is unchanged */
 {const WR=mkR((WSEED^0x1a4e)|0),lake=k=>!T[k]&&SEAO&&!SEAO[k]&&!(LMQ&&LMQ[k]),o1=(WSEED%997)*.37,o2=(WSEED%577)*.53;
  for(let j=2;j<N-2;j++)for(let i=2;i<N-2;i++){const k=j*N+i;let wet=lake(k);
   if(!wet){if(!T[k]||BLK[k])continue;let by=false;for(let v=-1;v<=1&&!by;v++)for(let u=-1;u<=1;u++)if(lake(k+v*N+u)){by=true;break}if(!by)continue}
   const rv=RIVI&&RIVI[k]>=0;/* the river: cattails only right along the banks (not on the fords), no lily pads on running water */
   for(let c=0;c<3;c++){const x=i+WR(),y=j+WR(),dd=-SDw(x,y),pk=WR(),pv=WR(),ph=WR()*9;
    if(dd>-.45&&dd<(rv?.4:1.3)&&!(rv&&fordAt(x,y))&&vn(x/4.5+o1,y/4.5+o2)>.44&&pk<.5){const v=pv*4|0;decor.push({x,y,k:'cattail',v,ph,fr:(dd>.08?SPR.cattailW:SPR.cattail)[v]})}
    else if(wet&&!rv&&dd>1.1&&dd<8&&vn(x/6+o2+40,y/6+o1+17)>.5&&pk<.28){const v=pv*8|0;decor.push({x,y,k:'lily',v,ph,fr:SPR.lily[v]})}}}}
 /* the tall grass itself: three clumps a tile, from a random stream of its own */
 {const TR=mkR((WSEED^0x7a11)|0);for(let j=0;j<N;j++)for(let i=0;i<N;i++){const k=j*N+i;if(T[k]!==TALL||BLK[k])continue;
  for(let c=0;c<3;c++){const x=i+(c+.15+TR()*.7)/3,y=j+.1+TR()*.8,v=TR()*SPR.tall.length|0;if(!land(x,y))continue;decor.push({x,y,k:'tall',v,ph:TR()*9,fr:SPR.tall[v],bn:0,bk:0})}}}
 placeDecor()
 /* thermal vents: raised mounds where the vent spots fell (sizes .6-1.5), clear of anything solid and of the start.
    Added last and with no new random draws, so every other generated thing keeps its place (saves stay aligned) */
 for(const d of VSPOT){if(Math.hypot(d.x-START[0],d.y-START[1])<5)continue;const z=.6+(d.ph/9)*.9,rr=.55*z+.5;let ok=true;
  for(let v=-2;v<=2&&ok;v++)for(let u=-2;u<=2&&ok;u++)for(const q of pg[(Math.floor(d.y)+v)*N+Math.floor(d.x)+u]||[])if(Math.hypot(q.x-d.x,q.y-d.y)<rr+(solidR(q)||.2)){ok=false;break}
  if(ok)addProp({k:'therm',x:d.x,y:d.y,v:d.v,sz:z,ph:d.ph,ang:d.ph*.7,sh:0,rg:0})}
}
/* tall grass near anything on the move leans away from it (left or right as you see it), harder the closer it is;
   running through it rustles */
function tallPush(dt){if(!P||!DS.length)return;const c=Math.cos(yaw),sn=Math.sin(yaw);
 const one=(m,r,mov,run)=>{if(!inTall(m.x,m.y)&&!inTall(m.x+.6,m.y)&&!inTall(m.x-.6,m.y)&&!inTall(m.x,m.y+.6)&&!inTall(m.x,m.y-.6))return;const R0=.42+r*.9,ti=Math.floor(m.x),tj=Math.floor(m.y);let hit=0;
  for(let j=tj-1;j<=tj+1;j++)for(let dq=dgLo(j*N+ti-1),dqe=dgLo(j*N+ti+2);dq<dqe;dq++){{const d=DS[dq];if(d.k!=='tall')continue;const dx=d.x-m.x,dy=d.y-m.y,q=Math.hypot(dx,dy);if(q>=R0)continue;
   let sx=(c*dx-sn*dy)-(sn*dx+c*dy);if(Math.abs(sx)<.08)sx=d.ph>4.5?1:-1;const pw=Math.sign(sx)*Math.min(1,(1-q/R0)*1.6)*(mov?1:.55);if(Math.abs(pw)>Math.abs(d.bk))d.bk=pw;hit++}}
  if(m===P&&hit)P.folHit=now;
  if(hit&&run&&m!==P&&now-(m.rsT||0)>.32){m.rsT=now;if(!folSnd(m,run))sfxAt('rustle',m.x,m.y,16)}};
 if(P.alive&&!P.riding)one(P,P.r,P.mv,P.mv&&runOn);
 for(const d of dinos)if(!d.dead&&!d.sp.fly&&!d.sp.aq&&Math.abs(d.x-P.x)<22&&Math.abs(d.y-P.y)<22)one(d,d.r,d.mv,d.run)}
/* ground decor by tile: DS holds it sorted by tile number (DK), keeping the order it was made in within a tile, so
   dgLo(k) finds where tile k's decor starts and a row of tiles is one stretch: the same lists in the same order as
   one list per tile, in a fraction of the memory */
let DS=[],DK=new Int32Array(0);
function dgLo(k){let a=0,b=DK.length;while(a<b){const m=(a+b)>>1;if(DK[m]<k)a=m+1;else b=m}return a}
function placeDecor(){const n=decor.length,K=new Int32Array(n),O=new Uint32Array(n);for(let i=0;i<n;i++){const d=decor[i];K[i]=Math.floor(d.y)*N+Math.floor(d.x);O[i]=i}
 O.sort((a,b)=>K[a]-K[b]||a-b);DS=new Array(n);DK=new Int32Array(n);for(let i=0;i<n;i++){DS[i]=decor[O[i]];DK[i]=K[O[i]]}NC.dirty=1}
const solidR=p=>p.k==='cvm'?1.62:p.k==='cvs'?.32*p.sz:p.k==='tablet'?(tabOn(p)?.55:0):p.k==='lmblk'?p.r:p.k==='therm'?.5*p.sz:p.k==='tree'?(p.hp>0?(p.ts==='anc'?.55:.36):0):p.k==='palm'?(p.hp>0?.24:0):p.k==='rock'?(p.amt>0?.36:0):p.k==='fire'?.32:WALL[p.k]?.26:p.k==='lean'?.12:p.k==='basket'?.3:p.k==='cairn'?.42:p.k==='nbox'?.45:p.k==='rack'?.3:p.k==='furnace'?.45:p.k==='bench'?.4:p.k==='seat'?.3:p.k==='fwp'?.42:p.k==='dry'?.3:p.k==='rain'?.4:p.k==='sap'?.12:0;
const SPIKE_DMG=3;
const WALL={spike:1,gate:1,bgate:1,logw:1,stonew:1},WHP={spike:40,gate:60,bgate:120,logw:120,stonew:200},WREF={spike:{log:2},gate:{log:3,stone:1,cord:1},bgate:{log:6,stone:2,cord:2},logw:{log:2},stonew:{stone:5,log:1}},WD={compy:2,raptor:5,terrorbird:7,imperobator:6,trike:10,pachyrhino:10,rex:25,pachy:12,stego:12,spino:22};
/* the nearest point of a prop's solid shape: a wall is a line along its edge; a lean-to is the ground under its roof
   (a box from the front posts back to where the roof meets the ground); anything else is its centre */
function cpt(p,x,y){if(p.k==='lean'){const a=(p.d||0)*PI/4,c=Math.cos(a),s=Math.sin(a),rx=x-p.x,ry=y-p.y,
  f=Math.max(-.78,Math.min(.12,rx*c+ry*s)),w=Math.max(-.62,Math.min(.62,-rx*s+ry*c));return[p.x+c*f-s*w,p.y+s*f+c*w]}
 if(!WALL[p.k])return[p.x,p.y];const dx=p.bx-p.ax,dy=p.by-p.ay,t=Math.max(0,Math.min(1,((x-p.ax)*dx+(y-p.ay)*dy)/(dx*dx+dy*dy||1)));return[p.ax+dx*t,p.ay+dy*t]}
/* the nearest campfire within r, lit or not */
function nearCamp(x,y,r){let b=null,bd=r;for(const f of fires)if(f.k==='fire'){const d=Math.hypot(f.x-x,f.y-y);if(d<bd){bd=d;b=f}}return b}
function nearFire(x,y,r,camp){for(const f of fires)if(f.fuel>0&&(!camp||f.k!=='torch')&&Math.hypot(f.x-x,f.y-y)<(f.k==='torch'?r*.7:r))return f;return null}

/* driftwood: logs washed up along the beaches all round the
   island, two logs each, about one per 60 tiles of shore and never bunched up, plus two within reach of where you wash
   ashore. Taken ones can wash up during sleep. Added after everything else is made, from a random stream
   of its own, so the rest of the world (and older saves) is unchanged */

function driftGen(){const DR=mkR((WSEED^0x2d7f19)|0),sea=k=>!T[k]&&(!SEAO||SEAO[k]===1),shore=[];
 for(let j=2;j<N-2;j++)for(let i=2;i<N-2;i++){const k=j*N+i;if(!T[k]||BLK[k])continue;if(sea(k-1)||sea(k+1)||sea(k-N)||sea(k+N))shore.push(k)}
 const put=[],far=(x,y,d)=>put.every(q=>Math.hypot(q[0]-x,q[1]-y)>d);
 const tryAt=(k,d)=>{const x=k%N+.2+DR()*.6,y=(k/N|0)+.2+DR()*.6;if(!walk(x,y)||!canStand(x,y,.3)||!far(x,y,d)||Math.hypot(x-START[0],y-START[1])<2.2)return false;
  const p=mk('dlog',x,y);p.ang=DR()*TAU;p.drift=1;addProp(p);put.push([x,y]);return true};
 /* two near the start */
 const nearS=shore.filter(k=>Math.hypot(k%N-START[0],(k/N|0)-START[1])<16);for(let c=0,t=0;c<2&&t<200&&nearS.length;t++)if(tryAt(nearS[Math.floor(DR()*nearS.length)],4))c++;
 /* and the rest of the coast */
 const want=Math.round(shore.length/60);for(let c=0,t=0;c<want&&t<want*30;t++)if(tryAt(shore[Math.floor(DR()*shore.length)],7))c++}

/* ----