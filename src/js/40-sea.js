/* ---------- room in the sea ----------
   The big sea animals used to pile up: every one near a school of fish made for it, the schools keep to the coast, and only a
   small circle round each one's middle kept them apart. Now:
   their bodies count nose to tail (SP.body), as the land animals' do: seaSteer picks a way that keeps clear, a little early,
     and crdApart (33) eases apart any that touch
   a school has one big animal at it (seaTaken); the others find another, or cruise on
   a cove holds one (seaCove, seaLeave): any more swim back out to open water, unless they're after something there
   The ones in Apex Island's lagoon (d.isl) live there, so they only keep apart. */
/* how open the water is round x,y: how many of 16 ways are clear of land for SEA_L tiles. Kept for every 3 tiles, as asked for */
const SEA_L=14,SEA_IN=7;let SEAG=null,SEAGT=null;
function seaOpen(x,y){if(SEAGT!==T||!SEAG){SEAG=new Map;SEAGT=T}const i=Math.floor(x/3),j=Math.floor(y/3),k=j*4096+i;let n=SEAG.get(k);if(n!=null)return n;n=0;
 for(let a=0;a<16;a++){const c=Math.cos(a*PI/8),s=Math.sin(a*PI/8);let ok=1;for(let q=1.5;q<=SEA_L;q+=1.5){const u=Math.floor(i*3+1.5+c*q),v=Math.floor(j*3+1.5+s*q);if(u<0||v<0||u>=N||v>=N)break;if(T[v*N+u]){ok=0;break}}n+=ok}SEAG.set(k,n);return n}
const seaCove=(x,y)=>seaOpen(x,y)<=SEA_IN,seaBig=d=>!!(d.sp.aq&&d.sp.body)&&live(d);
/* busy with something it won't leave for the sake of room */
const seaKeen=d=>d.st==='chase'||d.goal==='prey'||d.goal==='trap'||d.goal==='feed'||d.wind>0||d.scared>0;
/* another big one already at this school, or with the cove it's in to itself */
function seaTaken(sc,d){for(const o of dinos){if(o===d||!seaBig(o)||o.isl)continue;if(o.goal==='fish'&&o.tgt===sc)return true;if(!d.isl&&near2(o,sc)<SEA_L&&seaCove(sc.x,sc.y)&&seaCove(o.x,o.y)&&!(o.lvP))return true}return false}
/* whoever else is in this cove with it, that it should make way for: the one busy there, else the bigger, else the first come */
function seaFull(d){if(d.isl||!seaCove(d.x,d.y))return null;const rk=o=>(seaKeen(o)?1e3:0)+(o.goal==='fish'?100:0)+o.r*10-(o.g||0)*1e-4;
 for(const o of dinos)if(o!==d&&seaBig(o)&&!o.isl&&!o.lvP&&near2(o,d)<SEA_L+4&&seaCove(o.x,o.y)&&rk(o)>rk(d))return o;return null}
/* the way out: over the water a big body fits in, to the nearest place that's open. A few points to swim by, or null */
function seaWay(d){const S=1.5,M=34,key=(i,j)=>(j+M)*(2*M+1)+i+M,from=new Map([[key(0,0),null]]),Q=[[0,0]];
 for(let h=0;h<Q.length;h++){const[i,j]=Q[h],x=d.x+i*S,y=d.y+j*S;if(h&&seaOpen(x,y)>=11&&!dinos.some(o=>o!==d&&seaBig(o)&&Math.hypot(o.x-x,o.y-y)<6)){const p=[];let c=[i,j];while(c){p.push([d.x+c[0]*S,d.y+c[1]*S]);c=from.get(key(...c))}p.reverse();
   /* only the corners that matter */const w=[];let a=0;while(a<p.length-1){let b=p.length-1;while(b>a+1&&!swimLine({...d,x:p[a][0],y:p[a][1]},...p[b]))b--;w.push(p[b]);a=b}return w}
  for(const[u,v]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){const a=i+u,b=j+v,k=key(a,b);if(Math.abs(a)>M||Math.abs(b)>M||from.has(k)||!swimOkD(d,d.x+a*S,d.y+b*S))continue;from.set(k,[i,j]);Q.push([a,b])}}return null}
/* thought about now and then by one just swimming about: true while it's on its way out (d.tx, d.ty: where to) */
function seaLeave(d,dt){if(seaKeen(d)){d.lvP=null;return false}
 if(!d.lvP&&(d.lvT=(d.lvT??R()*2)-dt)<=0){d.lvT=1.5+R();if(seaFull(d)){d.lvP=seaWay(d);d.lvE=45;if(!d.lvP)d.lvT=12}}
 const L=d.lvP;if(!L)return false;if((d.lvE-=dt)<=0||!L.length){d.lvP=null;d.wt=0;return false}
 if(Math.hypot(L[0][0]-d.x,L[0][1]-d.y)<(L.length>1?1.8:2.6)){L.shift();if(!L.length){d.lvP=null;d.wt=0;d.lvT=4;return false}}d.tx=L[0][0];d.ty=L[0][1];return true}
/* the way it wants to go, bent to keep clear of the others' bodies (thought about a few times a second, held to in between).
   They turn in wide arcs, so it looks well ahead: where each will be, and where it will be itself, nose and tail */
const SEAA=[0,.3,-.3,.6,-.6,1,-1,1.5,-1.5,2.1,-2.1];
function seaSteer(d,a0,v,dt){if((d.sT=(d.sT||0)-dt)>0&&d.sA!=null&&Math.abs(angD(a0,d.sA))<.6)return a0+(d.sO||0);d.sT=.2+R()*.06;d.sA=a0;
 const D=crdB(d),L=[];v=Math.max(v,.8);for(const o of dinos){if(o===d||!seaBig(o)||crdPair(d,o))continue;const q=near2(o,d);if(q>v*4.5+8)continue;const O=crdB(o);L.push([o,O,D.w+O.w+.3,o.vx||0,o.vy||0,Math.cos(o.ang),Math.sin(o.ang)])}
 if(!L.length){d.sO=0;return a0}const tr=Math.min(d.sp.tr,1.1),was=d.sO||0;
 const hit=a=>{let c=0;for(const[o,O,w,vx,vy,co,so]of L){let h=d.ang,x=d.x,y=d.y;const p0=w-crdPt(x,y,o.x,o.y,co,so,O);for(let k=1;k<=8;k++){const st=.55,t=k*st;h+=Math.max(-tr*st,Math.min(tr*st,angD(a,h)));const ch=Math.cos(h),sh=Math.sin(h);x+=ch*v*st;y+=sh*v*st;const ox=o.x+vx*t,oy=o.y+vy*t;
    const e=Math.max(w-crdPt(x,y,ox,oy,co,so,O),w-crdPt(x+ch*D.f,y+sh*D.f,ox,oy,co,so,O),w-crdPt(x-ch*D.b,y-sh*D.b,ox,oy,co,so,O)-.15);if(e>Math.max(0,p0)+.03){c+=(1.1-t/5)*(1+Math.min(1,e/w))*(o.r>=d.r*.95?1:.6);break}}}return c};
 let best=1e9,bo=0;for(const f of SEAA){let c=(1-Math.cos(f))*.55+Math.abs(f-was)*.1;if(c>=best)continue;const a=a0+f;if(f&&!swimOkD(d,d.x+Math.cos(a)*(d.r+1.5),d.y+Math.sin(a)*(d.r+1.5)))c+=1.2;c+=hit(a);if(c<best){best=c;bo=f}}
 d.sO=bo;return a0+bo}
