/* ---------- the tree cache: the forest kept on the graphics card ----------
   Trees were the bulk of every frame's work: each one re-sent all its 50-90 shapes every frame (to sway), 28,000 shapes
   and ~14 ms in a dense forest. Now the trees of each TCS x TCS-tile chunk are packed once into a buffer on the card,
   with each shape's rest pose and its offsets towards the two ends of its sway; the vertex shader (VS_OBJC) sways
   them and leans them in the wind exactly as the CPU did (same frames, same speed and phase, same gusts), and the
   fragment shader is the same as everything else's, so they look just the same.
   A tree that is doing anything (within 9.5 tiles of you, where it may fade to show you or be brushed aside; being
   shaken, pushed, felled) is hidden in its chunk and drawn the old way that frame. A palm is repacked when its
   coconuts change; a chunk is rebuilt when trees are added or removed. Chunks are built one a frame, and until a
   chunk is ready its trees are drawn the old way, so there is no hitch */
const TCS=8,TCF=50,TC_KEEP=90;let TC=new Map(),TCN=0,TCFR=0;
const tcKey=(x,y)=>Math.floor(y/TCS)*4096+Math.floor(x/TCS);
const tcTree=p=>p.k==='tree'||p.k==='palm';
/* a tree that has to be drawn by hand this frame */
const tcDyn=p=>p.hp<=0||p.sh>0||p.lx||p.ly||p.fT||(P&&state!=='title'&&Math.abs(p.x-P.x)+Math.abs(p.y-P.y)<9.5);
function tcReset(){for(const c of TC.values())tcFree(c);TC.clear()}
function tcFree(c){if(c.buf)gl.deleteBuffer(c.buf);if(c.vao)gl.deleteVertexArray(c.vao);for(const r of c.recs)if(r.p.tcr===r)r.p.tcr=null;c.ok=false}
/* something changed in the chunk round p (a tree added or taken away): build it again */
function tcDirty(p){const c=TC.get(tcKey(p.x,p.y));if(c){tcFree(c);TC.delete(tcKey(p.x,p.y))}}
/* which model, frames and size a tree is drawn with */
function tcModel(p){if(p.k==='palm'){const st=MD.palm;if(!st)return null;const co=Math.min(3,p.co|0);return{md:st[p.v%3],f0:co*4,palm:1,co}}
 const st=mset(p.ts||'tree');if(!st)return null;return{md:st[p.v%st.length],f0:0,palm:0,co:0}}
/* one tree's shapes into A from shape index o: as pushM2 would write frame f0, plus the offsets to frames f0+1 and
   f0+3, the base it bends about, its height, sway phase and palm/hidden flags */
/* how many shapes to keep room for: a palm's most, with all its coconuts, as they come and go */
const tcRoom=m=>m.palm?Math.max(...[0,4,8,12].map(f=>m.md.fr[f]?m.md.fr[f].n:0)):m.md.fr[m.f0].n;
function tcPack(A,o,p,m,hid,room=0){const md=m.md,F0=md.fr[m.f0],F1=md.fr[m.f0+1],F3=md.fr[m.f0+3],n=F0.n,S=treeS(p),ang=treeA(p),ca=Math.cos(ang),sa=Math.sin(ang),W=wpt(p.x,p.y,gz(p.x,p.y)),
  h=(md.h||40)*S,id=p.tcid||(p.tcid=200000+(++TCN%600000)),f0=2*md.blur,D0=F0.D,D1=F1.D,D3=F3.D,sl=F0.sl;
 for(let i=0;i<n;i++){const b=i*16,q=(o+i)*TCF;
  const put=(D,c,ax)=>{const x=D[b]*S,y=D[b+1]*S,z=D[b+2]*S;A[q+c]=ca*x-sa*z;A[q+c+1]=y;A[q+c+2]=sa*x+ca*z;
   for(let j=0;j<3;j++){const u=D[b+3+j*3],v=D[b+4+j*3],w=D[b+5+j*3],k=q+ax+j*3;A[k]=(ca*u-sa*w)*S;A[k+1]=v*S;A[k+2]=(sa*u+ca*w)*S}};
  put(D0,0,3);put(D1,20,24);put(D3,33,37);
  /* an axis can point the other way in the other frame (the same shape): turn it round first, as blendAxes does, or
     the blend would squash the shape flat half way */
  for(const[c,ax]of[[20,24],[33,37]]){for(let k=0;k<3;k++)A[q+c+k]-=A[q+k];
   for(let j=0;j<3;j++){const a=q+3+j*3,e=q+ax+j*3;if(A[a]*A[e]+A[a+1]*A[e+1]+A[a+2]*A[e+2]<0){A[e]=-A[e];A[e+1]=-A[e+1];A[e+2]=-A[e+2]}for(let k=0;k<3;k++)A[e+k]-=A[a+k]}}
  A[q]+=W[0];A[q+1]+=W[1];A[q+2]+=W[2];
  const pt=D0[b+13];A[q+12]=D0[b+12];A[q+13]=id*16+(md.cg[pt]??pt);A[q+14]=id*16+(md.sg[pt]??pt);A[q+15]=D0[b+14]+f0;
  A[q+16]=sl[i*4];A[q+17]=sl[i*4+1];A[q+18]=sl[i*4+2];A[q+19]=sl[i*4+3];
  A[q+23]=p.ph||0;A[q+36]=h;A[q+46]=W[0];A[q+47]=W[1];A[q+48]=W[2];A[q+49]=m.palm+(hid?2:0)}
 /* the room it isn't using is hidden: a palm that burned down out of your reach left its coconuts hanging there (Tavis) */
 for(let i=n;i<room;i++)A[(o+i)*TCF+49]=m.palm+2}
/* build a chunk: its standing trees (those that can't be packed are left to be drawn by hand) */
function tcBuild(ci,cj){const recs=[];let tot=0;
 for(let j=cj*TCS;j<Math.min(N,(cj+1)*TCS);j++)for(let i=ci*TCS;i<Math.min(N,(ci+1)*TCS);i++){const L=pg[j*N+i];if(L)for(const p of L){if(!tcTree(p)||p.hp<=0||p.fT)continue;
  const m=tcModel(p);if(!m)continue;const n=m.md.fr[m.f0].n;if(m.md.fr[m.f0+1].n!==n||m.md.fr[m.f0+3].n!==n)continue;const room=tcRoom(m);recs.push({p,m,o:tot,n:room,dyn:false,co:m.co});tot+=room}}
 const c={ci,cj,recs,n:tot,ok:false,buf:null,vao:null,A:null};if(!tot){c.ok=true;return c}
 const A=new Float32Array(tot*TCF);for(const r of recs){const d=tcDyn(r.p);r.dyn=d;tcPack(A,r.o,r.p,r.m,d,r.n)}
 c.A=A;c.buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,c.buf);gl.bufferData(gl.ARRAY_BUFFER,A,gl.STATIC_DRAW);
 const pr=PG.objc,at=(name,size,off,buf=c.buf,stride=TCF,div=1)=>{const l=pr.a[name];if(l===undefined)return;gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,size,gl.FLOAT,false,stride*4,off*4);gl.vertexAttribDivisor(l,div)};
 c.vao=gl.createVertexArray();gl.bindVertexArray(c.vao);at('aQ',2,0,VB.q,2,0);
 at('iC',3,0);at('iA0',3,3);at('iA1',3,6);at('iA2',3,9);at('iM',4,12);at('iT',4,16);at('jC',4,20);at('jA0',3,24);at('jA1',3,27);at('jA2',3,30);at('kC',4,33);at('kA0',3,37);at('kA1',3,40);at('kA2',3,43);at('iB',4,46);
 gl.bindVertexArray(null);for(const r of recs)r.p.tcr=r,r.ch=c;c.ok=true;return c}
/* rewrite one tree's shapes in its chunk (shown/hidden, or a palm's coconuts changed) */
function tcPut(r){const c=r.ch;if(!c||!c.buf)return;tcPack(c.A,r.o,r.p,r.m,r.dyn,r.n);gl.bindBuffer(gl.ARRAY_BUFFER,c.buf);gl.bufferSubData(gl.ARRAY_BUFFER,r.o*TCF*4,c.A,r.o*TCF,r.n*TCF)}
/* propM asks: is this tree drawn by the cache this frame? (it still lays its blob shadow) */
function tcSkip(p){const r=p.tcr;if(!r||!r.ch||!r.ch.ok||r.ch.fr!==TCFR)return false;/* only if its chunk is being drawn this frame */const d=tcDyn(p);let ch=d!==r.dyn;
 if(p.k==='palm'){const co=Math.min(3,p.co|0);if(co!==r.m.co){r.m=tcModel(p)||r.m;ch=true}}
 if(ch){r.dyn=d;tcPut(r)}if(d)return false;shadow(p.x,p.y,gz(p.x,p.y),(p.k==='palm'?11:17)*treeS(p));return true}
/* each frame, before the props are drawn: the chunks that can be on screen, built as needed (one a frame); drawn in the
   shadow pass and the main pass (tcDraw) */
function tcFrame(r,u,bx,by){const out=[];TCFR++;if(!PG.objc||!pg)return out;let built=0;
 const warm=BOOT.warming,deadline=warm?performance.now()+6:0;
 if(warm)warm.pending=false;
 const fringe=warm&&TC.size<TC_KEEP?[]:null;
 const c0=Math.max(0,Math.floor((R3.fx-R3.vr)/TCS)),c1=Math.min(Math.ceil(N/TCS)-1,Math.floor((R3.fx+R3.vr)/TCS)),r0=Math.max(0,Math.floor((R3.fy-R3.vr)/TCS)),r1=Math.min(Math.ceil(N/TCS)-1,Math.floor((R3.fy+R3.vr)/TCS));
 for(let cj=r0;cj<=r1;cj++)for(let ci=c0;ci<=c1;ci++){let X0=1e9,X1=-1e9,Y0=1e9,Y1=-1e9;
  for(const x of[ci*TCS,(ci+1)*TCS])for(const y of[cj*TCS,(cj+1)*TCS])for(const hh of[-CLIFF,(CLS.length?2*CTH:0)+90]){const W=wpt(x,y,hh),X=dot3(r,W)-bx,Y=-dot3(u,W)-by;if(X<X0)X0=X;if(X>X1)X1=X;if(Y<Y0)Y0=Y;if(Y>Y1)Y1=Y}
  if(X1<-90||X0>pbW+90||Y1<-60||Y0>pbH+140){
   if(fringe&&X1>=-210&&X0<=pbW+210&&Y1>=-165&&Y0<=pbH+245&&!TC.has(cj*4096+ci))
    fringe.push([ci,cj,Math.hypot(ci*TCS+TCS/2-R3.fx,cj*TCS+TCS/2-R3.fy)]);
   continue
  }
  const k=cj*4096+ci;let c=TC.get(k);if(!c){if(built&&(!warm||performance.now()>=deadline)){if(warm)warm.pending=true;continue}c=tcBuild(ci,cj);TC.set(k,c);built++}else{TC.delete(k);TC.set(k,c)}
  if(c.n){c.fr=TCFR;out.push(c)}}
 // Visible chunks take priority. Only fill unused cache space, and never
 // mark offscreen trees as drawn by this frame.
 if(fringe&&!warm.pending)for(const [ci,cj] of fringe.sort((a,b)=>a[2]-b[2])){
  if(TC.size>=TC_KEEP)break;
  if(performance.now()>=deadline){warm.pending=true;break}
  TC.set(cj*4096+ci,tcBuild(ci,cj))
 }
 while(TC.size>TC_KEEP){const[k,c]=TC.entries().next().value;tcFree(c);TC.delete(k)}
 return out}
function tcDraw(L,sh){if(!L||!L.length)return;const pr=PG.objc;gl.useProgram(pr.p);
 if(pr.u.uWd)gl.uniform4f(pr.u.uWd,WX.wind||0,WX.gust||0,WX.wd||0,state==='title'?0:1);if(pr.u.uNow)gl.uniform1f(pr.u.uNow,now);
 if(pr.u.uShd)gl.uniform1f(pr.u.uShd,sh?1:0);for(const c of L){gl.bindVertexArray(c.vao);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,c.n)}}
/* the cached trees' vertex shader: the same impostor as VS_OBJ, but the shape is first swayed (the CPU's 4-frame cycle:
   rest, one end, rest, the other end, blended linearly) and leant in the wind (windL/LEANW, bent about the tree's base,
   more the higher up) */
const VS_OBJC=`${GL_CAM}in vec2 aQ;in vec3 iC,iA0,iA1,iA2;in vec4 iM,iT,jC,kC,iB;in vec3 jA0,jA1,jA2,kA0,kA1,kA2;uniform float uNow;uniform vec4 uWd;
flat out mat3 vQ;flat out vec3 vC;flat out vec4 vM,vT,vWy;out vec2 vXY;
void main(){if(iB.w>1.5){gl_Position=vec4(2.,2.,2.,1.);return;}bool palm=iB.w>.5;
 float u=mod(uNow*(palm?.8:.9)+jC.w,4.),w=u<1.?u:u<2.?2.-u:u<3.?2.-u:u-4.;
 vec3 C=iC;mat3 A=mat3(iA0,iA1,iA2);if(w>0.){C+=jC.xyz*w;A+=mat3(jA0,jA1,jA2)*w;}else{C-=kC.xyz*w;A-=mat3(kA0,kA1,kA2)*w;}
 if(uWd.w>.5&&uWd.x>=.05){float px=iB.x/${TU.toFixed(6)},py=iB.z/${TU.toFixed(6)},g=.5+.5*sin(uNow*1.8+px*.37+py*.23)*sin(uNow*.7+px*.11),a=uWd.x*(.03+.06*g*(.4+.6*uWd.y))*(palm?1.6:1.);
  vec2 L=vec2(cos(uWd.z),sin(uWd.z))*a;float th=a*pow(clamp((C.y-iB.y)/kC.w,0.,1.),.6),c=cos(th),sn=sin(th),kx=L.y/a,kz=-L.x/a;
  vec3 v=C-iB.xyz;float kv=kx*v.x+kz*v.z;C=iB.xyz+vec3(v.x*c-kz*v.y*sn+kx*kv*(1.-c),v.y*c+(kz*v.x-kx*v.z)*sn,v.z*c+kx*v.y*sn+kz*kv*(1.-c));
  for(int i=0;i<3;i++){vec3 q=A[i];float kq=kx*q.x+kz*q.z;A[i]=vec3(q.x*c-kz*q.y*sn+kx*kq*(1.-c),q.y*c+(kz*q.x-kx*q.z)*sn,q.z*c+kx*q.y*sn+kz*kq*(1.-c));}}
 vWy=vec4(C.y,A[0].y,A[1].y,A[2].y);vec3 cc=(uV*vec4(C,1.)).xyz;mat3 Av=mat3(uV)*A;
 float hx=length(vec3(Av[0].x,Av[1].x,Av[2].x)),hy=length(vec3(Av[0].y,Av[1].y,Av[2].y));
 vXY=cc.xy+aQ*vec2(hx+1.5,hy+1.5);vQ=inverse(Av);vC=cc;vM=iM;vT=iT;gl_Position=uP*vec4(vXY,cc.z,1.);}`;
