------ world generation ---------- */
const tile=(i,j)=>i<0||j<0||i>=N||j>=N?0:T[j*N+i];
const sdw=(i,j)=>i<0||j<0||i>=N||j>=N?-4:SDT[j*N+i];
const shoreDistance=(x,y)=>{const fx=x-.5,fy=y-.5,i=Math.floor(fx),j=Math.floor(fy),ax=fx-i,ay=fy-j,a=sdw(i,j),b=sdw(i+1,j),c=sdw(i,j+1),d=sdw(i+1,j+1);return a+(b-a)*ax+(c-a)*ay+(a-b-c+d)*ax*ay};
const SDw=(x,y)=>shoreDistance(x,y)+SHN(x,y);
const land=(x,y)=>{const i=Math.floor(x),j=Math.floor(y);if(i<0||j<0||i>=N||j>=N)return false;const k=j*N+i;return NEAR&&NEAR[k]?SDw(x,y)>0:T[k]>0};
/* walkable land excludes mountain peaks; the sea surface sits CLIFF px below the land */
/* view rotation: the camera can turn in 90 degree steps; world (x,y) <-> view (vx,vy) */
let rot=0;
const vw=(x,y)=>{const c=Math.cos(yaw),s=Math.sin(yaw),dx=x-N/2,dy=y-N/2;return[N/2+c*dx-s*dy,N/2+s*dx+c*dy]};
const wv=(x,y)=>rot===0?[x,y]:rot===1?[y,N-x]:rot===2?[N-x,N-y]:[N-y,x];
const tv=(i,j)=>rot===0?[i,j]:rot===1?[N-1-j,i]:rot===2?[N-1-i,N-1-j]:[j,N-1-i];
function vk(i,j){let a,b;switch(rot){case 0:a=i;b=j;break;case 1:a=j;b=N-1-i;break;case 2:a=N-1-i;b=N-1-j;break;default:a=N-1-j;b=i}return a<0||b<0||a>=N||b>=N?-1:b*N+a}
const vt=(i,j)=>{const k=vk(i,j);return k<0?0:T[k]};
const dep=o=>rot===0?o.x+o.y:rot===1?o.x-o.y:rot===2?-o.x-o.y:o.y-o.x;
const dirV=a=>dirOf(a+rot*PI/2);
const v2w=(a,b)=>{const c=Math.cos(yaw),s=Math.sin(yaw);return[c*a+s*b,-s*a+c*b]};
// Shore smoothing can submerge the edge of a bank tile. Join those tiles
// to the ford without extending the crossing into unmarked river water.
function groundRoute(x,y){
 if(land(x,y))return true;
 if(!FORD||x<0||y<0||x>=N||y>=N)return false;
 const k=Math.floor(y)*N+Math.floor(x);
 return FORD[k]>=128||!!T[k]&&(FORD[k-1]>=128||FORD[k+1]>=128||FORD[k-N]>=128||FORD[k+N]>=128)}
const openGround=(x,y)=>CV&&inCv({x,y})?cvWalk(x,y):!BLK[Math.floor(y)*N+Math.floor(x)]&&!(CDG&&onDrop(x,y));
const walk=(x,y)=>(land(x,y)||fordAt(x,y))&&openGround(x,y);
const creatureWalk=(x,y)=>groundRoute(x,y)&&openGround(x,y);
const gz=(x,y,raw)=>{const i=Math.floor(x),j=Math.floor(y);if(i<0||j<0||i>=N||j>=N)return -CLIFF;const k=j*N+i;if(T[k]===CVT)return CV&&CV.on?0:-CLIFF;/* (43: sea, to anyone outside it) */if(!(NEAR&&NEAR[k]))return T[k]?(PHG?cliffH(x,y,raw):0):-CLIFF;const sd=SDw(x,y);return sd>0?hl(sd):-CLIFF};
function vnP(x,y,p){const X=Math.floor(x),Y=Math.floor(y),u=sm(x-X),v=sm(y-Y),h=(a,b)=>RV[PERM[PERM[((a%p)+p)%p]+((b%p)+p)%p]],a=h(X,Y),b=h(X+1,Y),cc=h(X,Y+1),d=h(X+1,Y+1);return a+(b-a)*u+(cc-a)*v+(a-b-cc+d)*u*v}
const NT=new Float32Array(65536);for(let y=0;y<256;y++)for(let x=0;x<256;x++)NT[y*256+x]=vnP(x/8,y/8,32)*.6+vnP(x/4,y/4,64)*.4;
/* four islands in one sea: 0 main (mixed biomes), 1 frozen, 2 volcanic, 3 tropical */
/* biome (tile) numbers: 0 open sea, 1 beach, 2 plains, 3 jungle, 4 swamp, 5 pine forest, 6 badlands, 7 rocky highlands,
   8 volcanic fields, 9 snowfield, 10 tundra, 11 frozen lake, 15 tall grass */
/* tall grass is biome 15 (rows 12-14 of the ground palette hold water and shadow colours): meadows grown out of the plains */
const TALL=15,inTall=(x,y)=>tile(Math.floor(x),Math.floor(y))===TALL;
/* islets: small islands off the coasts of the big ones, and stepping stones across the seas from the main island to the
   others. Each takes the look of the big island it sits by (an islet off the frozen isle is frozen) */
function addIslets(){const big=ISL.slice(),RN=q=>q.r*N,out=[],k=WPAR[1];
 const ok=(x,y,r)=>{if(x<r+6||y<r+6||x>N-r-6||y>N-r-6)return false;for(const s of big)if(Math.hypot(x-s.x*N,y-s.y*N)<RN(s)*1.05+r+3)return false;
  for(const s of out)if(Math.hypot(x-s.x*N,y-s.y*N)<s.r*N+r+6)return false;return true};
 const add=(x,y,r,th)=>out.push({x:x/N,y:y/N,r:r/N,th});
 for(const s of big){const Rq=RN(s),n=Math.round(Rq/22*k*(.7+R()*.6));
  for(let c=0,t=0;c<n&&t<80;t++){const a=R()*TAU,r=3.5+R()*(3+2*WSC),d=Rq*(1.08+R()*.3)+r,x=s.x*N+Math.cos(a)*d,y=s.y*N+Math.sin(a)*d;if(ok(x,y,r)){add(x,y,r,s.th);c++}}}
 const m=big[0];for(const s of big.slice(1)){const dx=(s.x-m.x)*N,dy=(s.y-m.y)*N,D=Math.hypot(dx,dy),ux=dx/D,uy=dy/D,g0=RN(m)*1.05,gap=D-RN(s)*1.05-g0,n=Math.floor(gap/26);
  for(let i=1;i<=n;i++){const f=g0+gap*i/(n+1),j=(R()-.5)*10,r=3+R()*(2+WSC),x=m.x*N+ux*f-uy*j,y=m.y*N+uy*f+ux*j;if(ok(x,y,r))add(x,y,r,f<D/2?m.th:s.th)}}
 ISL.push(...out)}
let STARTA=PI/4,STARTB=0;
/* ----