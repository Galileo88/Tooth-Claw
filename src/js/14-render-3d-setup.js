=================== 3D renderer (WebGL2) =======================
   The models stay the game's own ellipsoid stacks; instead of baking them into 8-way sprites they are ray-cast live on
   the GPU, so the camera can rest at any angle. A deferred pass then applies the original look: colour ramps with
   ordered dither, soft normals within a creature, and dark outlines where parts overlap. The ground is shaded per
   pixel with the same rules the 2D baker used. 1 world unit = 1 screen pixel at the pixel scale. */
const TU=16*Math.SQRT2,HU=1/cp,AMB3=.16;
let yaw=0,yawT=0,yawDrag=null;
const R3={r:[c45,0,-c45],u:[-.5*c45,cp,-.5*c45],b:[c45*cp,.5,c45*cp],bx:0,by:0,ok:false};
const dot3=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const wpt=(x,y,hpx)=>[x*TU,hpx*HU,y*TU];
function basis(a){const c=Math.cos(a),s=Math.sin(a),ry=v=>[v[0]*c+v[2]*s,v[1],-v[0]*s+v[2]*c];
 R3.r=ry([c45,0,-c45]);R3.u=ry([-.5*c45,cp,-.5*c45]);R3.b=ry([c45*cp,.5,c45*cp])}
/* buffer-space projection of a world point (pixels from the top-left of the low-res buffer) */
const prjW=W=>[dot3(R3.r,W)-R3.bx,-dot3(R3.u,W)-R3.by];
const prj=(x,y,hpx)=>prjW(wpt(x,y,hpx));

const glc=$('gl'),gl=glc.getContext('webgl2',{antialias:false,alpha:false,depth:false,stencil:false,premultipliedAlpha:false,powerPreference:'high-performance',preserveDrawingBuffer:!!window.__KEEP});
if(gl&&gl.getExtension('EXT_color_buffer_float'))R3.ok=true;

/* ---------- pattern atlas: every primitive's surface pattern, sampled once on a lat-long grid ---------- */
const ATW=2048;let ATH=1024,atl=new Uint8Array(ATW*ATH*4),atX=0,atY=0,atRow=0,atDirty=true;let atUp=0;
function atAlloc(w,h){if(atX+w>ATW){atX=0;atY+=atRow;atRow=0}while(atY+h>ATH){const na=new Uint8Array(ATW*ATH*2*4);na.set(atl);atl=na;ATH*=2}const r=[atX,atY];atX+=w;atRow=Math.max(atRow,h);return r}
function sampleSlot(p){const r=p.r,q=p.hr||1/* finer, for a painted face */,rm=Math.max(r[1],r[2])*q,w=Math.max(6,Math.min(88*q,Math.round(TAU*rm*.75))),h=Math.max(3,Math.min(48*q,Math.round(PI*(r[0]*q+rm)*.38)));
 const[ax,ay]=atAlloc(w,h),R=p.R,C=p.c;
 for(let iv=0;iv<h;iv++){const ph=(iv+.5)/h*PI,c0=Math.cos(ph),s0=Math.sin(ph);
  for(let iu=0;iu<w;iu++){const th=(iu+.5)/w*TAU,u0=c0,u1=s0*Math.cos(th),u2=s0*Math.sin(th),l0=u0*r[0],l1=u1*r[1],l2=u2*r[2],
   pc=[C[0]+R[0]*l0+R[1]*l1+R[2]*l2,C[1]+R[3]*l0+R[4]*l1+R[5]*l2,C[2]+R[6]*l0+R[7]*l1+R[8]*l2],
   s_0=u0/r[0],s_1=u1/r[1],s_2=u2/r[2],nc=nrm([R[0]*s_0+R[1]*s_1+R[2]*s_2,R[3]*s_0+R[4]*s_1+R[5]*s_2,R[6]*s_0+R[7]*s_1+R[8]*s_2]),
   res=p.pat(pc,nc),k=((ay+iv)*ATW+ax+iu)*4;
   atl[k]=res&&res[0]?MI[res[0]]+1:0;atl[k+1]=Math.max(0,Math.min(255,Math.round((res?res[1]||0:0)*100+128)));atl[k+3]=255}}
 atDirty=true;return[ax,ay,w,h]}
/* ---------- models: per frame, each primitive as centre + scaled axes (A = R*diag(r)) ---------- */
const MD={},TRUNKM=new Set(['bark','ptr','cbark','deadw','deadb','deadc']);
const sigOf=pr=>pr.map(p=>p.m+(p.pat?'*':'')).join(',');
/* dots painted on a model (eyes, teeth, claws, nostrils): find the part each one sits on (the part it is deepest
   inside, or nearest to), and keep that part's outward surface normal at the dot and how far below the surface the
   dot is. At draw time a dot on the far side of a head is then hidden like real paint would be, and a visible dot is
   only lifted as far as the surface, so it can't show through a jaw or a skull */
function decN(pr,dec){for(const d of dec){if(d.mk)continue;let bu=1e9,bn=null,bs=0;
 for(const p of pr){const R=p.R,r=p.r,v0=d.p[0]-p.c[0],v1=d.p[1]-p.c[1],v2=d.p[2]-p.c[2];
  const u0=(R[0]*v0+R[3]*v1+R[6]*v2)/r[0],u1=(R[1]*v0+R[4]*v1+R[7]*v2)/r[1],u2=(R[2]*v0+R[5]*v1+R[8]*v2)/r[2],ul=Math.hypot(u0,u1,u2);
  if(ul<bu){bu=ul;d.pt=p.pt;const g0=u0/r[0],g1=u1/r[1],g2=u2/r[2];bn=[R[0]*g0+R[1]*g1+R[2]*g2,R[3]*g0+R[4]*g1+R[5]*g2,R[6]*g0+R[7]*g1+R[8]*g2];bs=Math.max(0,1-ul)*Math.min(r[0],r[1],r[2])}}
 if(bn){const l=Math.hypot(bn[0],bn[1],bn[2]);if(l>1e-6){d.n=[bn[0]/l,bn[1]/l,bn[2]/l];d.s=bs}}}}
function model(fns,o={}){const fr=[];let h=0,rad=0;const ex=[1e9,-1e9,1e9,-1e9];/* ex: the first frame's footprint (x min/max, z min/max, model units), or frame o.ft's (a flyer's is taken standing) */
 for(const fn of fns){PR=[];const dec=[];fn(dec);const pr=PR;PR=[];decN(pr,dec);const n=pr.length,D=new Float32Array(n*16),sig=sigOf(pr);
  for(let i=0;i<n;i++){const p=pr[i],R=p.R,r=p.r,b=i*16;D[b]=p.c[0];D[b+1]=p.c[1];D[b+2]=p.c[2];
   for(let j=0;j<3;j++)for(let k=0;k<3;k++)D[b+3+j*3+k]=R[k*3+j]*r[j];
   D[b+12]=MI[p.m];D[b+13]=p.pt;D[b+14]=p.fac?1:0;D[b+15]=p.sheet?1:0;
   if(fr.length===(o.ft||0)){const e0=Math.abs(R[0])*r[0]+Math.abs(R[1])*r[1]+Math.abs(R[2])*r[2],e2=Math.abs(R[6])*r[0]+Math.abs(R[7])*r[1]+Math.abs(R[8])*r[2];
    ex[0]=Math.min(ex[0],p.c[0]-e0);ex[1]=Math.max(ex[1],p.c[0]+e0);ex[2]=Math.min(ex[2],p.c[2]-e2);ex[3]=Math.max(ex[3],p.c[2]+e2)}
   if(!fr.length){h=Math.max(h,p.c[1]+Math.max(r[0],r[1],r[2]));rad=Math.max(rad,Math.hypot(p.c[0],p.c[2])+Math.max(r[0],r[2]))}}
  let sl=null;for(const f of fr)if(f.sig===sig){sl=f.sl;break}
  if(!sl){sl=new Float32Array(n*4);for(let i=0;i<n;i++)if(pr[i].pat)sl.set(sampleSlot(pr[i]),i*4)}
  const trunk=new Uint8Array(n);for(let i=0;i<n;i++)trunk[i]=TRUNKM.has(pr[i].m)?1:0;
  fr.push({n,D,dec,sl,sig,trunk})}
 return{fr,sg:o.sg||{},cg:o.cg||{},blur:o.blur|0,h,rad,ex}}
const mset=k=>MD[k]||MD[FBO[k]];

/* ---------- GL helpers ---------- */
const GLSL_HEAD='#version 300 es\nprecision highp float;precision highp int;precision highp sampler2D;\n';
function prog(vs,fs){const mk=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,GLSL_HEAD+s);gl.compileShader(o);
  if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(o));return o};
 const p=gl.createProgram();gl.attachShader(p,mk(gl.VERTEX_SHADER,vs));gl.attachShader(p,mk(gl.FRAGMENT_SHADER,fs));gl.linkProgram(p);
 if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(p));
 const u={},n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const a=gl.getActiveUniform(p,i);u[a.name.replace('[0]','')]=gl.getUniformLocation(p,a.name)}
 const a={},na=gl.getProgramParameter(p,gl.ACTIVE_ATTRIBUTES);for(let i=0;i<na;i++){const q=gl.getActiveAttrib(p,i);a[q.name]=gl.getAttribLocation(p,q.name)}return{p,u,a}}
function mkTex(w,h,ifmt,fmt,type,data,lin){if(ready)logEv('texture '+w+'x'+h);const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);
 gl.texImage2D(gl.TEXTURE_2D,0,ifmt,w,h,0,fmt,type,data);const f=lin?gl.LINEAR:gl.NEAREST;
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,f);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,f);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);return t}
function bindT(pr,name,unit,t){gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,t);gl.uniform1i(pr.u[name],unit)}
const hex3=s=>{const n=parseInt(s.slice(1),16);return[(n>>16&255)/255,(n>>8&255)/255,(n&255)/255]};

/* ---------- shaders ---------- */
const GL_CAM=`uniform mat4 uV,uP;`;
const GL_LAT=`uniform ivec2 uB;uniform int uH;ivec2 lat(){return ivec2(int(gl_FragCoord.x)+uB.x,uH-1-int(gl_FragCoord.y)+uB.y);}`;
const VS_GROUND=`${GL_CAM}in vec3 aP;out vec2 vG;out float vD;out vec3 vW;
void main(){vec4 w=vec4(aP.x*${TU.toFixed(6)},aP.z,aP.y*${TU.toFixed(6)},1.),v=uV*w;vG=aP.xy;vW=w.xyz;vD=-v.z;gl_Position=uP*v;}`;
const FS_GROUND=`${GL_LAT}
uniform sampler2D tTT,tSD,tNT,tVN,tGP,tCH,tFL;uniform float uNow,uAA,uWet,uRain,uWind,uLift;uniform vec2 uWd;uniform int uN;uniform vec3 uR,uU,uF;
in vec2 vG;in float vD;in vec3 vW;layout(location=0) out vec4 o0;layout(location=1) out vec4 o1;layout(location=2) out vec4 o2;
/* the sea surface's marks (whitecaps, wave lines, the swash, foam at the waterline), kept apart as well (premultiplied, o2)
   so the composite can lay them back over anything under the surface, which would otherwise cover them (dg225) */
vec3 ovP=vec3(0.);float wG=1.;/* the open water's own green, before the marks on it: what a creature fading into the deep fades to (dg300) */vec3 fm(vec3 col,vec3 c,float k){k=clamp(k,0.,1.);ovP=ovP*(1.-k)+c*k;return mix(col,c,k);}
const float TAU=6.2831853,SHW_W=2.2,CLF=8.,RSG=.085;
const float B4[16]=float[16](0.,.5,.125,.625,.75,.25,.875,.375,.1875,.6875,.0625,.5625,.9375,.4375,.8125,.3125);
float hsh(int x,int y){uint h=uint(x)*374761393u+uint(y)*668265263u;h=(h^(h>>13u))*1274126177u;return float(h^(h>>16u))/4294967296.;}
float smf(float t){return t*t*(3.-2.*t);}
float VL(int a,int b){return texelFetch(tVN,ivec2(a&255,b&255),0).r;}
float vn(vec2 p){vec2 fl=floor(p),f=p-fl;ivec2 X=ivec2(fl);float u=smf(f.x),v=smf(f.y),a=VL(X.x,X.y),b=VL(X.x+1,X.y),c=VL(X.x,X.y+1),d=VL(X.x+1,X.y+1);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v;}
/* the same noise on a grid turned ~37 degrees from the island's, eased with a
   quintic so the grid lines leave no creases: for the big world-space patterns (deep-water marbling and shade, the
   wobble of the shore), which otherwise show the grid as diamonds and straight diagonal edges */
float vnr(vec2 p){p=mat2(.8,.6,-.6,.8)*p;vec2 fl=floor(p),f=p-fl;ivec2 X=ivec2(fl);vec2 w=f*f*f*(f*(f*6.-15.)+10.);float a=VL(X.x,X.y),b=VL(X.x+1,X.y),c=VL(X.x,X.y+1),d=VL(X.x+1,X.y+1);return a+(b-a)*w.x+(c-a)*w.y+(a-b-c+d)*w.x*w.y;}
/* volcanic fields: glowing cracks follow a smooth field (about a tile across), only in patches (crm) */
float crk(vec2 g){return vn(g*1.1+vec2(19.,91.))*.88+vn(g*2.6+vec2(5.,47.))*.12;}
float crm(vec2 g){return smoothstep(.45,.62,vn(g*.21+vec2(61.,13.)));}
/* a raindrop's ring: in each small cell a drop lands now and then and its ring spreads and fades */
float rainRing(vec2 g){if(uRain<=0.)return 0.;vec2 q=g*2.4,c=floor(q);int cx=int(c.x),cy=int(c.y);float h=hsh(cx+977,cy+131),ph=fract(uNow*1.25+h*7.);
 if(hsh(cx+3,cy+911)>uRain*.85||ph>.6)return 0.;vec2 ctr=c+.25+.5*vec2(hsh(cx+51,cy+7),hsh(cx+9,cy+61));float d=abs(length(q-ctr)-ph*.34);return(1.-ph/.6)*step(d,.055);}
float SHN(vec2 p){return(vnr(p*.42+vec2(3.,7.))-.5)*.75+(vnr(p*1.3+vec2(11.,5.))-.5)*.25;}
ivec4 TTf(int i,int j){if(i<0||j<0||i>=uN||j>=uN)return ivec4(0);return ivec4(texelFetch(tTT,ivec2(i,j),0)*255.+.5);}
float sdw(int i,int j){if(i<0||j<0||i>=uN||j>=uN)return -8.5;/* past the edge: open sea, as deep as any open sea inside (was -4: a paler band; dg297) */return texelFetch(tSD,ivec2(i,j),0).r;}
float SDw(vec2 p){vec2 f=p-.5,fl=floor(f),a=f-fl;int i=int(fl.x),j=int(fl.y);float A=sdw(i,j),B=sdw(i+1,j),C=sdw(i,j+1),D=sdw(i+1,j+1);return A+(B-A)*a.x+(C-A)*a.y+(A-B-C+D)*a.x*a.y+SHN(p);}
float NTi(int x,int y){return texelFetch(tNT,ivec2(x&255,y&255),0).r;}
float ntw(float x,float y){float fx=floor(x),fy=floor(y),ax=x-fx,ay=y-fy;int i=int(fx),j=int(fy);float a=NTi(i,j),b=NTi(i+1,j),c=NTi(i,j+1),d=NTi(i+1,j+1);return mix(mix(a,b,ax),mix(c,d,ax),ay);}
vec3 GPc(int row,int col){return texelFetch(tGP,ivec2(col,row),0).rgb;}
vec4 GPa(int row,int col){return texelFetch(tGP,ivec2(col,row),0);}
int landT(vec2 g){int t=TTf(int(floor(g.x)),int(floor(g.y))).r;if(t>0)return t;vec2 f=g-.5,fl=floor(f),a=f-fl;int i0=int(fl.x),j0=int(fl.y);
 float W[4]=float[4]((1.-a.x)*(1.-a.y),a.x*(1.-a.y),(1.-a.x)*a.y,a.x*a.y);int bt=0;float bw=-1.;
 for(int q=0;q<4;q++){int tt=TTf(i0+(q&1),j0+(q>>1)).r;if(tt>0&&W[q]>bw){bw=W[q];bt=tt;}}return bt>0?bt:1;}
/* fine ground detail as world-anchored dots: each dot is a point on the island that always lands on exactly one
   screen pixel, so speckles neither slide nor shimmer when the camera turns. Ordered dither stays screen-fixed. */
const float CSZ=1.5;
vec2 prjL(vec3 w){return vec2(dot(uR,w),-dot(uU,w));}
/* the world-dot lattice: cells of CSZ units, each with one jittered point. findDot reports the cell whose point
   lands on this pixel (dy=1: the pixel just above it, for 2-pixel blades). Everything a dot decides is decided from
   its own cell, so a dot keeps its colour while the camera turns. */
bool findDot(vec3 W,ivec2 L,out vec3 pc,out vec4 hh,out int dy){ivec2 c0=ivec2(floor(W.xz/CSZ));dy=0;bool got=false;
 for(int dz=-1;dz<=1;dz++)for(int dx=-1;dx<=1;dx++){ivec2 c=c0+ivec2(dx,dz);
  vec3 p=vec3((float(c.x)+.2+.6*hsh(c.x+7,c.y+911))*CSZ,W.y,(float(c.y)+.2+.6*hsh(c.x+313,c.y+5))*CSZ);ivec2 q=ivec2(floor(prjL(p)));
  if(q.x!=L.x)continue;if(q.y==L.y){pc=p;hh=vec4(hsh(c.x+40011,c.y+20063),hsh(c.x+919,c.y+4441),hsh(c.x+5557,c.y+71),hsh(c.x,c.y+77));dy=0;return true;}
  if(q.y-1==L.y&&!got){pc=p;hh=vec4(hsh(c.x+40011,c.y+20063),hsh(c.x+919,c.y+4441),hsh(c.x+5557,c.y+71),hsh(c.x,c.y+77));dy=1;got=true;}}
 return got;}
vec3 topCol(int tt,int lv,int dt,float n,float b,float Xw,float Yw,float lf){vec3 col=GPc(tt,lv);
 if(tt==1){if(dt==1)col=GPc(1,4);else if(dt==2)col=GPc(1,5);if(lf<.22)col=GPc(12,1);else if(lf<.5&&(lf<.36||b>.5))col=GPc(12,0);}
 else if(tt==2){if(dt==1)col=GPc(2,4);else if(dt==2)col=GPc(2,5);}
 else if(tt==3){if(dt==1)col=GPc(3,4);else if(dt>=3)col=GPc(12,6+dt);else if(dt==2)col=GPc(3,5);}
 else if(tt==4){float p=ntw(Xw*.5+113.,Yw+61.);if(p>.68)col=p>.73&&dt==1?GPc(12,3):GPc(12,2);else if(dt==1)col=GPc(4,4);else if(dt==2)col=GPc(4,5);}
 else if(tt==6){float c=ntw(Xw+57.,Yw*2.+31.);if(abs(c-.5)<.012)col=GPc(12,4);else if(dt==1)col=GPc(6,4);else if(dt==2)col=GPc(6,5);}
 else if(tt==8){float u=(Xw-float(uN*16))/16.,w=Yw/8.;vec2 gg=vec2(u+w,w-u)*.5;float l=abs(crk(gg)-.5),m=crm(gg);if(m>.5&&l<.006)col=GPc(12,6);else if(m>.5&&l<.015)col=GPc(12,5);else if(dt==1)col=GPc(8,4);else if(dt==2)col=GPc(8,5);}
 else if(tt==10){float s=ntw(Xw*.5+77.,Yw+19.);if(s>.64)col=s>.7?GPc(12,8):GPc(9,lv);else if(dt==1)col=GPc(10,4);else if(dt==2)col=GPc(10,5);}
 else if(tt==11){float c=abs(ntw(Xw+33.,Yw*2.+7.)-.5);if(c<.01)col=GPc(12,7);else if(dt==1)col=GPc(11,4);else if(n<.3&&b<.4)col=GPc(11,5);}
 else{if(dt==1)col=GPc(tt,4);else if(dt==2)col=GPc(tt,5);}
 return col;}
/* waves: dashes anchored on the water, always drawn as short horizontal pixel runs like the 2D version */
vec3 water(vec3 W,ivec2 L){vec3 col=GPc(13,8);int f=int(floor(uNow*5.))%8;const float DS=5.;ivec2 c0=ivec2(floor(W.xz/DS));
 for(int dz=-2;dz<=2;dz++)for(int dx=-2;dx<=2;dx++){ivec2 c=c0+ivec2(dx,dz);float h=hsh(c.x+9001,c.y+3331);if(h>.15)continue;
  vec3 p=vec3((float(c.x)+hsh(c.x+17,c.y+59))*DS,W.y,(float(c.y)+hsh(c.x+71,c.y+23))*DS);ivec2 q=ivec2(floor(prjL(p)));if(q.y!=L.y)continue;
  float a=float(f)/8.*TAU+hsh(c.x+5,c.y+67)*TAU,s=sin(a);if(s<-.3)continue;int x0=q.x+int(floor(cos(a)*2.+.5)),l=2+int(hsh(c.x+3,c.y+97)*4.);
  if(L.x>=x0&&L.x<x0+l)col=hsh(c.x+41,c.y+11)<.7?(s>.7?GPc(13,9):GPc(13,10)):GPc(13,11);}
 return col;}
const float PA[12]=float[12](0.,.05,.035,.03,.04,.03,.025,.03,.025,.012,.03,.01),PB[12]=float[12](0.,.0015,.025,.02,.05,.07,.022,.035,.003,.03,.035,0.),PLT[12]=float[12](0.,0.,0.,.045,0.,0.,0.,0.,0.,0.,0.,0.);
const float COV=.7;
/* biome at a ground point: near mixed tiles the boundary is jittered by world noise; th picks among the four tiles */
int biomeAt(vec2 g,int tt,bool mix_,float th01,float Xw,float Yw){if(!mix_)return tt;
 float fx=g.x+(ntw(Xw*.5+31.,Yw+97.)-.5)*1.3-.5,fy=g.y+(ntw(Xw*.5+177.,Yw+41.)-.5)*1.3-.5;int i0=int(floor(fx)),j0=int(floor(fy));float ax=fx-floor(fx),ay=fy-floor(fy);
 int ct[4]=int[4](TTf(i0,j0).r,TTf(i0+1,j0).r,TTf(i0,j0+1).r,TTf(i0+1,j0+1).r);float cw[4]=float[4]((1.-ax)*(1.-ay),ax*(1.-ay),(1.-ax)*ay,ax*ay);float Wt=0.;
 for(int q=0;q<4;q++)if(ct[q]>0)Wt+=cw[q];if(Wt>0.){float th=th01*Wt,acc=0.;for(int q=0;q<4;q++)if(ct[q]>0){acc+=cw[q];if(acc>th)return ct[q];}}return tt;}
/* shading level: hard edge at the band centre; the dither band around it comes from dots (upper share q) */
const float BW=.1;
float upperShare(float x){float f=fract(x);return f<BW?(f+BW)/(2.*BW):f>1.-BW?(f-1.+BW)/(2.*BW):-1.;}
int dotLevel(float x,float h){float q=upperShare(x);int lo=int(floor(x));if(q<0.)return lo;
 bool baseUp=fract(x)<BW;int dn=baseUp?lo-1:lo,up=baseUp?lo:lo+1;float qd=baseUp?(q-(1.-COV))/COV:q/COV;return h<qd?up:dn;}
/* ---- one look at all times: features sitting on a pixel are fully crisp; a feature crossing between two pixels shares
   them over SW of a pixel, so turning the camera slides detail along instead of popping it ---- */
uniform float uSW;
#define SW uSW
float shp(float c){return clamp((c-.5)/SW+.5,0.,1.);}
float aaE(float v,float e,float fw){return clamp(.5+(v-e)/max(fw*SW,1e-6),0.,1.);}
float nAt(vec2 g){return ntw(8.*(g.x-g.y)+float(uN*8),8.*(g.x+g.y));}
/* on a ramp the ground's pattern is laid as if it lay flat at the foot (a) or the top (b), seen from the camera, so it
   isn't stretched up the slope; the two cross over halfway up, and on level ground both are the plain pattern */
float nC(vec2 q,vec2 a,vec2 b,float t,bool s){return s?mix(nAt(q+a),nAt(q+b),t):nAt(q);}
float fAt(vec2 g,float ox,float oy,float sx,float sy){float Xw=16.*(g.x-g.y)+float(uN*16),Yw=8.*(g.x+g.y);return ntw(Xw*sx+ox,Yw*sy+oy);}
/* the same, from a landmark pool's own water only (23 LMSD) */
float lsd(int i,int j){if(i<0||j<0||i>=uN||j>=uN)return 8.5;return texelFetch(tSD,ivec2(i,j),0).g;}
float SDp(vec2 p){vec2 f=p-.5,fl=floor(f),a=f-fl;int i=int(fl.x),j=int(fl.y);return mix(mix(lsd(i,j),lsd(i+1,j),a.x),mix(lsd(i,j+1),lsd(i+1,j+1),a.x),a.y)+SHN(p);}
float sdAt(vec2 g){ivec4 t=TTf(int(floor(g.x)),int(floor(g.y)));return t.b>0?SDw(g):(t.r>0?9.:-9.);}
float lineCov(float v,float w,float fw){return clamp(.5+(w-v)/max(fw*.8,1e-6),0.,1.);}
float cov1(vec2 q,ivec2 L,float dy){return shp(max(0.,1.-abs(q.x-float(L.x)-.5)))*shp(max(0.,1.-abs(q.y-dy-float(L.y)-.5)));}
/* surf: each stretch of coast runs its own wave cycle (sets roll along the shore): a swell line travels in, steepens and
   breaks into foam (w .6-.76), the foam rushes up the sand and drains back (w .74-1), leaving lace behind */
bool seaAt(vec2 g){int i=int(floor(g.x)),j=int(floor(g.y));for(int b=-1;b<=1;b++)for(int a=-1;a<=1;a++)if(TTf(i+a,j+b).a>128)return true;return false;}
/* the river: the marbling and the light streaks carried downstream by its flow map (tFL: direction, strength, ford),
   sampled twice half a cycle apart and cross-faded, so the pattern moves on without ever stretching */
float mbAt(vec2 g){vec2 wp=g*.2+(vec2(vnr(g*.4+vec2(uNow*.012,1.)),vnr(g*.4+vec2(5.,uNow*.01)))-.5)*1.8;return vnr(wp)*.65+vnr(wp*2.2+vec2(9.,4.))*.35;}
float stkAt(vec2 q,vec2 d){vec2 s=vec2(dot(q,d)*.32,dot(q,vec2(-d.y,d.x))*1.5);return vn(s)-vn(s*1.17+vec2(13.,5.));}
float surfW(vec2 g){return fract(uNow/3.-vn(g*.06+vec2(7.,3.))*.3);}
float swashF(float w){if(w<.3)return mix(-.14,.36,smf(w/.3));return mix(.36,-.16,smf((w-.3)/.7));}
/* the landmark pools (tile code in the tile texture's 4th channel: 40 a hot spring, 80 a tar pit, on the pool and the
   ground round it): the spring's water deep blue over the vent and turquoise at its edge, with bands of pale crust and
   yellow and orange mats on the shore round it; the tar glossy black, browner at its edge, in dark mud that has dried
   and cracked further out */
vec3 poolCol(int pk,vec2 g,float sd,vec3 col,ivec2 L){float n=vn(g*1.1),n2=vn(g*.4+vec2(7.,2.)),bq=B4[(L.x&3)+4*(L.y&3)];
 if(pk==40){
  if(sd<0.){float d=-sd+(n2-.5)*.5+(bq-.5)*.14;vec3 c=d>1.9?vec3(.07,.24,.48):d>1.25?vec3(.1,.36,.6):d>.7?vec3(.2,.56,.68):d>.25?vec3(.45,.78,.76):vec3(.8,.86,.76);
   c*=1.+(vnr(g*.45+vec2(uNow*.04,uNow*.025))-.5)*.14;
   float rp=vn(g*3.+vec2(uNow*.3,0.))-vn(g*3.4+vec2(0.,-uNow*.25)+vec2(5.,3.));if(rp>.42)c=mix(c,vec3(.86,.95,.95),.25);return c;}
  float s=sd+(n-.5)*.45+(n2-.5)*.55+(bq-.5)*.12;
  vec3 b=s<.3?vec3(.9,.88,.8):s<.75?vec3(.86,.72,.3):s<1.45?vec3(.8,.46,.17):s<2.2?vec3(.58,.33,.19):vec3(.8,.78,.7);
  if(s>.3&&s<2.2&&abs(vn(g*vec2(2.6,2.6))-.5)<.04)b*=.82;
  return mix(col,b,clamp((3.2-s)/1.1,0.,1.)*(s<2.2?.93:.6));}
 if(sd<0.){float gl=vnr(g*.3+vec2(uNow*.008,0.)),hi=vn(g*1.6+vec2(3.,uNow*.015));vec3 c=mix(vec3(.13,.09,.06),vec3(.035,.03,.04),clamp(-sd*1.6,0.,1.));
  if(gl>.6&&hi>.55)c+=vec3(.16,.16,.19)*min(1.,(gl-.6)*4.);return c;}
 float s=sd+(n-.5)*.5+(bq-.5)*.12;vec3 m=s<.45?vec3(.11,.08,.06):s<1.2?vec3(.24,.18,.13):vec3(.38,.3,.22);
 if(s>=.45&&abs(vn(g*2.2)-.5)<.035)m*=.55;
 return mix(col,m,clamp((2.6-s)/.9,0.,1.));}
uniform float uCave;
void main(){vec2 g=vG;ivec2 L=lat();float Xw=16.*(g.x-g.y)+float(uN*16),Yw=8.*(g.x+g.y),wetK=1.;
 int i=int(floor(g.x)),j=int(floor(g.y));ivec4 t4=TTf(i,j);if(t4.a==77&&t4.r>0||uCave>.5&&t4.r==0)discard;/* solid rock round a cave, and the sea past it when you're in there (43) */float sd=t4.b>0?SDw(g):(t4.r>0?9.:-9.);
 /* fields and their pixel-space rates, taken where every pixel runs them (screen derivatives need that) */
 /* rates of change per screen pixel, measured from this pixel's own spot on the island (the GPU's built-in estimate
    works on 2x2 blocks, whose pairing shifts when the view scrolls a pixel and made edges flicker) */
 vec2 GX=uR.xz/${TU.toFixed(6)},GY=uF.xz/${TU.toFixed(6)};
 float hcl=texture(tCH,(g*2.+.5)/float(2*uN+1)).r,lvc=hcl/${CTH}.,flc=floor(lvc+.002),frc=lvc-flc;bool slp=frc>.004&&frc<.996;
 vec2 gup=vec2(0.);if(slp){float S=float(2*uN+1);gup=vec2(texture(tCH,((g+vec2(.25,0.))*2.+.5)/S).r-texture(tCH,((g-vec2(.25,0.))*2.+.5)/S).r,texture(tCH,((g+vec2(0.,.25))*2.+.5)/S).r-texture(tCH,((g-vec2(0.,.25))*2.+.5)/S).r);gup=length(gup)>.5?normalize(gup):vec2(0.);}
 vec2 dA=gup*RSG*(hcl-flc*${CTH}.),dB=gup*RSG*(hcl-(flc+1.)*${CTH}.);float tB=smoothstep(.42,.58,frc);vec2 gS=slp?g+(tB>hsh(int(floor(g.x*16.)),int(floor(g.y*16.))+7177)?dB:dA):g;
 float n=nC(g,dA,dB,tB,slp),sl=sd<SHW_W&&sd>0.?(1.-sd/SHW_W)*.9:0.,x=n*4.-sl;
 bool coast=sd<2.6&&sd>-1.6;float fsd=coast?abs(sdAt(g+GX)-sd)+abs(sdAt(g+GY)-sd):0.;
 float fx=(abs(nC(g+GX,dA,dB,tB,slp)-n)+abs(nC(g+GY,dA,dB,tB,slp)-n))*4.+(sd>0.&&sd<SHW_W?fsd*.9/SHW_W:0.);
 float dep=-sd,xs=(1.-dep/1.3)*4.6-.05,fxs=fsd*4.6/1.3;vec3 col;
 if(sd>0.){int tt0=t4.r>0?t4.r:landT(g),tt=biomeAt(g,tt0,t4.g>0,.5,Xw,Yw);
  float k=floor(x+.5);int la=clamp(int(k)-1,0,3),lb=clamp(int(k),0,3);float t=aaE(x,k,fx);col=mix(GPc(tt,la),GPc(tt,lb),t);int lv=t>.5?lb:la;
  if(tt==1){col=mix(GPc(12,0),col,aaE(sd,.36,fsd));col=mix(GPc(12,1),col,aaE(sd,.22,fsd));}
  else if(tt==4){float v=fAt(gS,113.,61.,.5,1.);col=mix(col,GPc(12,2),aaE(v,.68,abs(fAt(gS+GX,113.,61.,.5,1.)-v)+abs(fAt(gS+GY,113.,61.,.5,1.)-v)));
   /* the swamp's pools get the same still wet rim as the lakes */
   if(v<.68&&v>.645)wetK=.8;}
  else if(tt==6){float v=fAt(gS,57.,31.,1.,2.);col=mix(col,GPc(12,4),lineCov(abs(v-.5),.012,abs(fAt(gS+GX,57.,31.,1.,2.)-v)+abs(fAt(gS+GY,57.,31.,1.,2.)-v)));}
  else if(tt==8){float v=crk(gS),f=abs(crk(gS+GX)-v)+abs(crk(gS+GY)-v),m=crm(gS);col=mix(col,GPc(12,5),m*lineCov(abs(v-.5),.015,f));col=mix(col,GPc(12,6),m*lineCov(abs(v-.5),.006,f));}
  else if(tt==10){float v=fAt(gS,77.,19.,.5,1.),f=abs(fAt(gS+GX,77.,19.,.5,1.)-v)+abs(fAt(gS+GY,77.,19.,.5,1.)-v);col=mix(col,GPc(9,lv),aaE(v,.64,f));col=mix(col,GPc(12,8),aaE(v,.7,f));}
  else if(tt==11){float v=fAt(gS,33.,7.,1.,2.);col=mix(col,GPc(12,7),lineCov(abs(v-.5),.01,abs(fAt(gS+GX,33.,7.,1.,2.)-v)+abs(fAt(gS+GY,33.,7.,1.,2.)-v)));}
  /* rain: soil darkens as it soaks, and puddles gather in the low spots (not on sand, snow, ice or lava fields) */
  if(uWet>0.&&tt!=9&&tt!=11){col*=1.-uWet*(tt==1?.1:.16);
   if(tt!=1&&tt!=8&&sd>1.1){float pn=vn(g*.55+vec2(17.,3.))*.7+vn(g*1.7+vec2(4.,9.))*.3,th=1.-uWet*.3;
    if(pn>th){float e=clamp((pn-th)*14.,0.,1.),ef=floor(e*3.+B4[(L.x&3)+4*(L.y&3)])/3.;vec3 pc=mix(GPc(14,4),vec3(.46,.53,.6),.55)*(.82+.25*vn(g*3.+vec2(uNow*.05,0.)));
     col=mix(col,pc,clamp(ef,0.,1.)*.85);if(ef>.5)col=mix(col,GPc(14,9),rainRing(g)*.7);}}}
  /* the swash: a thin sheet of bubbly water rushing up the sand behind a foam edge, then draining back */
  if(sd<.6+.25*uWind&&seaAt(g)){float w=surfW(g);{float sf=swashF(w)*(1.+.6*uWind);
   if(sd<sf){col=mix(col,GPc(13,4),.5);if(vn(vec2(Xw*.25,Yw*.5))>.62-.12*clamp((sf-sd)*5.,0.,1.))col=mix(col,GPc(13,6),.7);}
   col=mix(col,GPc(14,8),.95*lineCov(abs(sd-sf),.045,fsd));}}
  /* lake shores (the sea has its swash): a band of wet ground along the water's edge, no wider than the swash runs up a
     beach (a little darker on the dark swamp, jungle and pine floors, so it still shows), its edge still (it doesn't creep in and out). Whatever the ground, it just goes darker, as wet ground does; applied at
     the end, over the grass blades and speckles too */
  else if(sd<.34&&tt!=9&&tt!=11){float lf=.2+.06*(vn(g*.35)-.5)+.03*(vn(vec2(Xw*.05,Yw*.1))-.5);
   if(sd<lf)wetK=tt==4||tt==3||tt==5?.68:.8;}
  /* world dots: speckles, blades and the thin stipple along band edges */
  /* on a ramp each dot sits at the ground's own height where it is (read from the height field), not at this pixel's:
     with this pixel's height, every pixel down the slope projected the same dot onto itself, smearing it into a streak
     up and down the ramp (the rocky highlands' pebbles showed it most). Only where this pixel is on that same surface
     (a ramp, not the strip of top ground over a rim or the slope hidden behind a face) */
  ivec2 c0=ivec2(floor(vW.xz/CSZ));bool rmp=slp&&abs(vW.y/${HU.toFixed(6)}-hcl)<3.;float SH=float(2*uN+1);
  for(int dz=-2;dz<=2;dz++)for(int dx=-2;dx<=2;dx++){ivec2 c=c0+ivec2(dx,dz);
   vec3 p=vec3((float(c.x)+.2+.6*hsh(c.x+7,c.y+911))*CSZ,vW.y,(float(c.y)+.2+.6*hsh(c.x+313,c.y+5))*CSZ);
   if(rmp)p.y=textureLod(tCH,(p.xz/${TU.toFixed(6)}*2.+.5)/SH,0.).r*${HU.toFixed(6)};vec2 q=prjL(p);
   float cv=cov1(q,L,0.),cu=cov1(q,L,1.);if(cv<=0.&&cu<=0.)continue;
   vec4 hh=vec4(hsh(c.x+40011,c.y+20063),hsh(c.x+919,c.y+4441),hsh(c.x+5557,c.y+71),hsh(c.x,c.y+77));
   vec2 gc=p.xz/${TU.toFixed(6)};float Xc=16.*(gc.x-gc.y)+float(uN*16),Yc=8.*(gc.x+gc.y);int ttc=biomeAt(gc,tt0,t4.g>0,.5+(hh.y-.5)*.22,Xc,Yc);
   float pa=PA[ttc]*1.125,pl=PLT[ttc]*1.125,pb=PB[ttc]*1.125;int ty=hh.x<pa?1:hh.x>1.-pl?3:hh.x>1.-(pb+pl)?2:0;
   float nc=nC(gc,dA,dB,tB,slp),xc=nc*4.-sl;int lvd=clamp(int(floor(xc)),0,3);
   if(cu>0.&&ty==1&&(ttc==2||ttc==3))col=mix(col,topCol(ttc,lvd,1,nc,.5,Xc,Yc,sd),cu);
   if(cv>0.){vec3 dc;bool any=true;
    if(ty>0){int dt=ty==3?(hh.w>.5?4:3):ty;dc=topCol(ttc,lvd,dt,nc,.5,Xc,Yc,sd);if(ttc==4&&ty==1&&ntw(Xc*.5+113.,Yc+61.)>.73)dc=GPc(12,3);}
    else if(ttc==1&&sd>=.36&&sd<.5){any=hh.z>.5;dc=GPc(12,0);}
    else if(ttc==11&&nc<.3&&hh.z<.4)dc=GPc(11,5);
    else{float qs=upperShare(xc);any=qs>=0.||ttc!=tt;dc=topCol(ttc,clamp(dotLevel(xc,hh.z),0,3),0,nc,.5,Xc,Yc,sd);}
    if(any)col=mix(col,dc,cv);}}}
 else{
  /* depth with marbling: the colour steps from aqua at the shore to deep royal blue, the steps bent into big, soft,
     slowly drifting marbled shapes (domain-warped noise), so open water has flowing patches rather than flat bands */
  float dS=-SDw(g);
  vec4 flq=texture(tFL,g/float(uN));float fs=flq.b;vec2 fdr=vec2(1.,0.),o0=vec2(0.),o1=vec2(0.);float fw=0.;
  if(fs>.02){fdr=normalize((flq.rg*255.-128.)/127.+vec2(1e-4));float T=uNow*.5,p0=fract(T);o0=fdr*fs*p0*6.4;o1=fdr*fs*fract(T+.5)*6.4;fw=abs(1.-2.*p0);}
  dS=mix(dS,min(dS,.55),flq.a);/* a ford: shallow all the way across, easing into the deep either side */
  float mb=fs>.02?mix(mbAt(g-o0),mbAt(g-o1),fw):mbAt(g),fd=dS*.9+(mb-.5)*2.6;
  /* a fine gradient rather than hard bands: blend between neighbouring ramp colours in quarter steps (24 shades),
     a faint ordered dither only between adjacent quarter steps, and broad soft light and shade drifting over the deep */
  float tq=clamp(fd/1.1+.35,0.,5.999),Bq=B4[(L.x&3)+4*(L.y&3)];int li=int(floor(tq));float fq=floor((tq-float(li))*4.+(Bq-.5)*.45+.5)/4.;
  col=mix(GPc(14,li),GPc(14,min(li+1,6)),clamp(fq,0.,1.));
  float sh=vnr(g*.09+vec2(uNow*.006,3.))-.5;col*=1.+sh*.12*clamp(dS/3.,0.,1.);
  /* the shallows: clear water over pale sand right at the shore */
  if(dS<1.6){vec2 rw=vec2(vn(g*2.+vec2(uNow*.55,1.))+vn(g*5.+vec2(3.,uNow*.8))*.5,vn(g*2.+vec2(5.,uNow*.5))+vn(g*5.+vec2(uNow*.7,7.))*.5)-.75;
   vec2 rf=g+rw*.09;float bn=vn(rf*2.6+vec2(3.,8.))*.6+vn(rf*7.+vec2(9.,2.))*.4;vec3 bed=GPc(1,bn<.42?1:bn<.6?2:3);
   float v=clamp(1.-dS/1.6,0.,1.),vq=floor(v*4.+.5)/4.;col=mix(col,bed*vec3(.6,.94,.92)+vec3(.04,.16,.17),vq*.72);}
  {float rp=vn(vec2(Xw*.13,Yw*.4)+vec2(uNow*.45,uNow*.06))-vn(vec2(Xw*.16,Yw*.48)+vec2(-uNow*.35,uNow*.09)+vec2(13.,5.));
   if(fs>.05)rp=mix(rp,mix(stkAt(g-o0,fdr),stkAt(g-o1,fdr),fw),min(1.,fs*2.));
   col*=1.+rp*.03;wG=col.g;if(rp>.5)col=fm(col,GPc(14,9),.18);}
  bool sea=dS<2.8&&seaAt(g);
  /* caustics: a faint, slowly shifting web of light on the bottom of the shallows */
  if(dS<1.8){vec2 cq=g*2.6;float c1=abs(vn(cq+vec2(uNow*.22,uNow*.13))-vn(cq*1.21+vec2(-uNow*.17,uNow*.2)+vec2(3.,8.)));
   float c2=abs(vn(cq*1.9+vec2(uNow*.3,-uNow*.2)+vec2(11.,2.))-vn(cq*2.3+vec2(-uNow*.25,uNow*.28)+vec2(6.,14.)));
   float fade=clamp(1.-dS/1.8,0.,1.)*clamp(dS/.15,0.,1.);
   if(c1<.045)col=mix(col,GPc(14,7),.55*fade);else if(c2<.03)col=mix(col,GPc(14,7),.3*fade);}
  if(dS<2.8){
   /* wave lines: thin broken white lines parallel to the shore, rolling in and brightening as they near it (on lakes too, softer) */
   float t3=uNow/3.-vn(g*.06+vec2(7.,3.))*.3,ph=fract(t3),cy=floor(t3);
   for(int k=0;k<3;k++){float u=(float(k)+1.-ph)/3.,pos=-u*3.*.78-.12,a=clamp(1.15-(-pos)/2.6,0.,1.)*smoothstep(1.,.78,u)*smoothstep(0.,.1,u);
    float id=mod(float(k)+cy,61.);float br=vn(vec2(Xw*.035,Yw*.07)+vec2(id*7.3,id*3.1));if(br<.4)continue;
    col=fm(col,a>.55?GPc(14,8):GPc(14,9),min(1.,a*(1.1+.6*uWind))*(sea?1.:.65)*lineCov(abs(sd-pos),.03+.015*uWind,fsd));}
   /* the swash: foam running up the sand as one line and sliding back */
   if(sea){float w=surfW(g);float sf=swashF(w)*(1.+.6*uWind);col=fm(col,GPc(14,8),.95*lineCov(abs(sd-sf),.05,fsd));}}
  /* wind: whitecaps form and break up on the open water, drifting downwind */
  if(uWind>.35&&dS>2.2){vec2 wq=g*1.6-uWd*uNow*.5;float wc=vn(wq+vec2(uNow*.21,0.))*.55+vn(wq*2.6+vec2(3.,uNow*.33))*.45,th=1.-.085*smoothstep(.35,1.,uWind);
   if(wc>th)col=fm(col,GPc(14,9),.6);if(wc>th+.025)col=fm(col,GPc(14,8),.75);}

  /* foam along the waterline: solid white on sea beaches, a soft fringe on lakes */
  if(sea){col=fm(col,GPc(14,8),.9*aaE(sd,-.14,fsd));if(sd>-.24&&sd<-.14&&vn(vec2(Xw*.2,Yw*.4))>.5)col=fm(col,GPc(14,9),.8);}}
 /* 41, 81: an ordinary pond's tile within reach of a pool: its water stays a pond's, and its shore is the pool's only as far as the
    pool's own shore comes */
 if(t4.a>=40&&t4.a<=81){float sp=SDp(g);int pk=t4.a<80?40:80;if(sd<0.){if(sp<=0.)col=poolCol(pk,g,sd,col,L);}
  else{col=poolCol(pk,g,max(sp,.001),col,L);wetK=mix(1.,wetK,clamp(sp-2.,0.,1.));}}
 if(wetK<1.)col=mix(col*wetK,GPc(13,4)*.7,.12);
 /* higher ground reads lighter: each cliff level lifts the ground's colour a step toward a pale warm haze
    (uLift per level, eased up the ramps with the height itself), so a plateau stands apart from the ground below */
 if(sd>0.&&hcl>.5)col=mix(col,vec3(1.,.97,.9),uLift*clamp(hcl/${CTH}.,0.,2.));
 o0=vec4(col,vD);o1=vec4(1.,0.,0.,0.);o2=vec4(ovP,wG);}`;
/* flat ground discs: blob shadows and fire glow, blended into the ground colour only */
/* cliff faces: real geometry; like a model they leave normal (view space), depth, material and part in the G-buffer,
   so the compositing lights, shadows and outlines them like everything else. Streaky, layered rock in the shading */
const VS_CF=`${GL_CAM}in vec3 aP;in vec3 aN;in vec4 aI;out float vD;out vec3 vN;flat out vec2 vM;out vec3 vW;out vec3 vNw;out vec2 vC;
void main(){vec4 v=uV*vec4(aP,1.);vD=-v.z;vN=mat3(uV)*aN;vNw=aN;vM=aI.xy;vC=aI.zw;vW=aP;gl_Position=uP*v;}`;
/* flat-toned faces (each block a touch lighter or darker than its neighbours), no grain: the blocks and their outlines carry it */
const FS_CF=`${GL_LAT}uniform float uShd;uniform vec4 uVo;uniform sampler2D tVN,tNT;uniform int uN;in float vD;in vec3 vN;flat in vec2 vM;in vec3 vW;in vec3 vNw;in vec2 vC;layout(location=0) out vec4 o0;layout(location=1) out vec4 o1;
float h3(ivec3 c){uint h=uint(c.x+c.z*1442695041)*374761393u+uint(c.y)*668265263u;h=(h^(h>>13u))*1274126177u;return float(h^(h>>16u))/4294967296.;}
float vn2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);ivec2 q=ivec2(i);float a=h3(ivec3(q.x,q.y,7)),b=h3(ivec3(q.x+1,q.y,7)),c=h3(ivec3(q.x,q.y+1,7)),d=h3(ivec3(q.x+1,q.y+1,7));return mix(mix(a,b,f.x),mix(c,d,f.x),f.y);}
/* the volcanic field's cracks, exactly as the ground draws them (the same noise texture and pattern) */
float VLc(int a,int b){return texelFetch(tVN,ivec2(a&255,b&255),0).r;}
float vnc(vec2 p){vec2 fl=floor(p),f=p-fl;ivec2 X=ivec2(fl);float u=f.x*f.x*(3.-2.*f.x),v=f.y*f.y*(3.-2.*f.y),a=VLc(X.x,X.y),b=VLc(X.x+1,X.y),c=VLc(X.x,X.y+1),d=VLc(X.x+1,X.y+1);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v;}
float crkc(vec2 g){return vnc(g*1.1+vec2(19.,91.))*.88+vnc(g*2.6+vec2(5.,47.))*.12;}
float crmc(vec2 g){return smoothstep(.45,.62,vnc(g*.21+vec2(61.,13.)));}
/* the ground's camo: the same noise texture and sampling as the ground's own shades */
float NTc(int x,int y){return texelFetch(tNT,ivec2(x&255,y&255),0).r;}
float ntwc(float x,float y){float fx=floor(x),fy=floor(y),ax=x-fx,ay=y-fy;int i=int(fx),j=int(fy);return mix(mix(NTc(i,j),NTc(i+1,j),ax),mix(NTc(i,j+1),NTc(i+1,j+1),ax),ay);}
float hshc(int x,int y){uint h=uint(x)*374761393u+uint(y)*668265263u;h=(h^(h>>13u))*1274126177u;return float(h^(h>>16u))/4294967296.;}
const float B4c[16]=float[16](0.,.5,.125,.625,.75,.25,.875,.375,.1875,.6875,.0625,.5625,.9375,.4375,.8125,.3125);
/* cells: distance to the nearest and second-nearest point, and the nearest one's own number */
vec3 vor(vec2 p){vec2 i=floor(p),f=p-i;float d1=9.,d2=9.,id=0.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ivec2 q=ivec2(i)+ivec2(x,y);vec2 r=vec2(x,y)+vec2(h3(ivec3(q,11)),h3(ivec3(q,12)))*.85+.075-f;float d=dot(r,r);if(d<d1){d2=d1;d1=d;id=h3(ivec3(q,13));}else if(d<d2)d2=d;}return vec3(sqrt(d1),sqrt(d2),id);}
void main(){if(uShd>.5){o0=vec4(0.,0.,0.,vD);return;}
 float DI=vM.y>999.?.25+(vM.y-1000.)*.09:(fract(vM.y*.6180339)-.5)*.1;/* 1000+: glows (the volcano's lava) */float mt=vM.x;
 /* a running stream (32-eruption): crust and glow worked out for each pixel from slow drifting noise. vM.y: how much of
    it is crust (100 = 1); uVo.x: the time */
 if(int(mt+.5)==${MI.lavaF}){vec2 g=vW.xz/${TU.toFixed(4)};float t=uVo.x*.05,wx=vnc(g*.9+vec2(41.,7.+t*.3))-.5,h=vnc(g*1.9+vec2(3.+wx*1.6,t))*.55+vnc(g*5.2+vec2(9.-t*1.7,wx*2.))*.3+vnc(g*11.+vec2(t*2.,5.))*.15,b=h-vM.y*.01;DI=0.;
  mt=b>.17?${MI.lavaH}.:b>.075?${MI.lavaG}.:b>.0?${MI.lavaF}.:${MI.lavaC}.;if(b>.27)DI=.12;
  /* the crust: uneven rounded plates, bent out of any pattern; the cracks between them glow, red then dull, and go black
     as it cools */
  if(b<=0.){vec2 w=g*1.35+(vec2(vnc(g*.8+vec2(11.,3.)),vnc(g*.8+vec2(27.,61.)))-.5)*2.2;vec3 v=vor(w);float cr=v.y-v.x+(vnc(g*6.)-.5)*.09,ht=1.16-vM.y*.01+(vnc(g*.6+vec2(5.,17.))-.5)*.5,wd=.035+.075*clamp(ht,0.,1.);
   DI=(vnc(g*2.6+vec2(31.,8.))-.5)*.34+(vnc(g*9.+vec2(2.,77.))-.5)*.2+(v.z-.5)*.08-.04;
   if(cr<wd){if(ht>.62&&cr<wd*.55)mt=${MI.lavaG}.;else if(ht>.26)mt=${MI.lavaF}.;else DI=-.32;if(ht>.26)DI=0.;}}}
 /* the volcano's rock: no shade of its own per block (it tipped some blocks a whole tone step darker than their
    neighbours): blocks facing the same way take the same tone */
 if(uVo.w>.5&&vM.y<999.)DI=-.14;/* and a step darker overall, to sit with the lava field */
 /* the volcano's foot (only while it is drawn): the volcanic field's own ground and glowing cracks run up onto it,
    giving way to the rock in the game's pixel dither a little way up */
 if(uVo.w>.5&&vM.y<999.){vec2 g=vW.xz/${TU.toFixed(4)};float hy=vW.y/uVo.z,f=1.-smoothstep(.02,.15,hy+(vnc(g*.7+vec2(3.,9.))-.5)*.06);
  /* dithered on the ground's own pixel grid, fixed to the world (no shimmer as the camera moves) */
  ivec2 L=lat();bool gd=hy<.045||f>B4c[(L.x&3)+4*(L.y&3)];if(gd){float n=ntwc(8.*(g.x-g.y)+float(uN*8),8.*(g.x+g.y));mt=${MI.volcG0}.+float(clamp(int(floor(n*4.)),0,3));DI=0.;
   /* the ground's specks, by its own rule: one chance a 1.5-unit patch, at a point of its own, a pixel across */
   ivec2 c=ivec2(floor(vW.xz/1.5));vec2 p=(vec2(c)+.2+.6*vec2(hshc(c.x+7,c.y+911),hshc(c.x+313,c.y+5)))*1.5;float hx=hshc(c.x+40011,c.y+20063);
   if(length(vW.xz-p)<.5){if(hx<.025*1.125)mt=${MI.volcS1}.;else if(hx>1.-.003*1.125)mt=${MI.volcS2}.;}}
  /* the cracks solid (not dithered) wherever the ground reaches */
  float l=abs(crkc(g)-.5),m=crmc(g);if(f>.25&&m>.5&&l<.015&&normalize(vNw).y>.75){mt=l<.006?${MI.volcC2}.:${MI.volcC1}.;DI=0.;}}
 o0=vec4(normalize(vN),vD);o1=vec4(10.+mt,vM.y,vM.y,DI+2.);}`;
const VS_DISC=`${GL_CAM}in vec2 aQ;in vec4 iS;in vec4 iK;in vec4 iE;out vec2 vQ;flat out vec4 vK;flat out float vIn,vSoft;
void main(){vQ=aQ;vK=iK;vIn=iE.z;vSoft=iE.w;float c=cos(iE.y),s=sin(iE.y);vec2 l=vec2(aQ.x*iS.w,aQ.y*iS.w*iE.x),w=vec2(l.x*c-l.y*s,l.x*s+l.y*c);gl_Position=uP*uV*vec4(iS.x+w.x,iS.y,iS.z+w.y,1.);}`;
const FS_DISC=`in vec2 vQ;flat in vec4 vK;flat in float vIn,vSoft;layout(location=0) out vec4 o0;layout(location=1) out vec4 o1;layout(location=2) out vec4 o2;
const float B4[16]=float[16](0.,.5,.125,.625,.75,.25,.875,.375,.1875,.6875,.0625,.5625,.9375,.4375,.8125,.3125);
/* soft discs fade from a dark middle to nothing at the rim; foam (soft<0) is solid pixels thinned by ordered dither,
   and soft<=-2 also breaks a ring into dashes (phase in the fraction) */
void main(){float d=dot(vQ,vQ);if(d>1.||d<vIn*vIn)discard;float a=vK.a;
 if(vSoft<0.){if(vSoft<=-1.5&&fract(atan(vQ.y,vQ.x)*2.2282+fract(-vSoft)*3.)<.38)discard;ivec2 p=ivec2(gl_FragCoord.xy);if(a<=B4[(p.x&3)+4*(p.y&3)])discard;a=1.;}
 else if(vSoft>0.){float r=sqrt(d);a*=1.08*(1.-smoothstep(.55,1.,r));}o0=vec4(vK.rgb,a);o1=vec4(0.);o2=vSoft<0.?vec4(vK.rgb,a):vec4(0.);}`;/* (wake foam also into the surface marks, dg225) */
/* ellipsoid impostors: a screen quad per primitive, exact ray/ellipsoid hit in view space */
const VS_OBJ=`${GL_CAM}in vec2 aQ;in vec3 iC,iA0,iA1,iA2;in vec4 iM,iT;
flat out mat3 vQ;flat out vec3 vC;flat out vec4 vM,vT,vWy;out vec2 vXY;
void main(){vWy=vec4(iC.y,iA0.y,iA1.y,iA2.y);vec3 c=(uV*vec4(iC,1.)).xyz;mat3 Av=mat3(uV)*mat3(iA0,iA1,iA2);
 float hx=length(vec3(Av[0].x,Av[1].x,Av[2].x)),hy=length(vec3(Av[0].y,Av[1].y,Av[2].y));
 vXY=c.xy+aQ*vec2(hx+1.5,hy+1.5);vQ=inverse(Av);vC=c;vM=iM;vT=iT;gl_Position=uP*vec4(vXY,c.z,1.);}`;
const FS_OBJ=`${GL_CAM}${GL_LAT}uniform sampler2D tAt,tSw;uniform float uSeaY,uFoamM,uTarM,uBy,uNow,uShd;
flat in mat3 vQ;flat in vec3 vC;flat in vec4 vM,vT,vWy;in vec2 vXY;layout(location=0) out vec4 o0;layout(location=1) out vec4 o1;
const float PI=3.14159265,TAU=6.2831853;
const float B4[16]=float[16](0.,.5,.125,.625,.75,.25,.875,.375,.1875,.6875,.0625,.5625,.9375,.4375,.8125,.3125);
void main(){vec3 o=vQ*vec3(vXY-vC.xy,0.),d=vQ[2];float A=dot(d,d),B=2.*dot(o,d),C=dot(o,o)-1.,D=B*B-4.*A*C;if(D<0.)discard;
 float t=(-B+sqrt(D))/(2.*A);vec3 u=o+t*d;float z=vC.z+t;int fl=int(vM.w+.5);
 /* drawn from the sun for the shadow map: build previews cast nothing, nor does anything under the sea surface */
 if(uShd>.5){if(((fl>>3)&3)>=2)discard;if(((fl>>7)&1)==1&&vWy.x+dot(vWy.yzw,u)<uSeaY)discard;}
 /* in a tar pit: nothing shows below the surface (tar isn't see-through) */
 bool tar=((fl>>11)&1)==1;float tarH=vWy.x+dot(vWy.yzw,u)-uSeaY;if(tar&&tarH<0.)discard;
 vec3 n=normalize(transpose(vQ)*u);if((fl&1)==1)n=normalize(floor(n*1.7+.5)/1.7);
 float mat=vM.x,DI=0.;
 if(vT.z>0.){float ph=acos(clamp(u.x,-1.,1.)),th=atan(u.z,u.y);if(th<0.)th+=TAU;
  ivec2 tc=ivec2(int(vT.x)+min(int(th/TAU*vT.z),int(vT.z)-1),int(vT.y)+min(int(ph/PI*vT.w),int(vT.w)-1));vec4 a=texelFetch(tAt,tc,0);
  int mo=int(a.r*255.+.5);if(mo>0)mat=float(mo-1);DI=(a.g*255.-128.)/100.;}
 /* an apex animal: every colour swapped through its row of the table */
 {int sw=(fl>>12)&15;if(sw>0){vec4 r=texelFetch(tSw,ivec2(int(mat+.5),sw-1),0);mat=floor(r.r*255.+.5)+256.*floor(r.g*255.+.5);}}
 /* and what is still out of it is black and sticky just above the surface */
 if(tar){vec3 Wp=transpose(mat3(uV))*(vec3(vXY,z)-uV[3].xyz);if(tarH<1.6+1.2*sin(Wp.x*.9)*sin(Wp.z*.8+1.7)){mat=uTarM;DI=0.;}}
 /* in the sea: foam where the surface cuts the model, its edge lapping with world position and time; parts below the
    surface stay visible as a dim silhouette, drawn just in front of the water (keeping their own order) so a flipper
    dipping under doesn't blink in and out */
 float und=0.;if(((fl>>7)&1)==1){float wy=vWy.x+dot(vWy.yzw,u),h=wy-uSeaY;vec3 Wp=transpose(mat3(uV))*(vec3(vXY,z)-uV[3].xyz);
  float wob=sin(Wp.x*.83+uNow*4.1)*sin(Wp.z*.71-uNow*3.3);bool fo=h<.55+.5*wob&&h>-.5-.3*wob;if(fo){mat=uFoamM;DI=.22;}
  if(h<0.){if(!fo)und=1.+floor(clamp(-h/28.,0.,1.)*14.+.5);/* 15 steps over 28 units (was 7 over 8: anything deeper than 8 went one flat tint, dg212) */float zs=z+(uSeaY-wy)/uBy;z=zs+.3+(z-zs)*.0015;/* .005: parts more than ~60 below the surface went behind it and were cut off in a straight line (a deep kronosaurus showed only its top half, dg212) */}}
 /* fading away into the deep, in 32 steps (dinoM's d.fad, dg300) */
 float fdl=float((fl>>16)&31);if(fdl>0.&&und<1.)und=1.;
 vec4 cl=uP*vec4(vXY,z,1.);gl_FragDepth=cl.z*.5+.5;
 o0=vec4(n,-z);o1=vec4(10.+mat+1000.*float(((fl>>3)&3)+4*((fl>>5)&3)),vM.y,vM.z,DI+2.+8.*float((fl>>1)&3)+32.*und+512.*fdl);}`;
/* pixel billboards: grass, flowers, flames - snapped to whole pixels, depth of their base */
const VS_BB=`${GL_CAM}uniform vec2 uSz;in vec2 aQ;in vec3 iP;in vec4 iR;out vec2 vUV;flat out vec4 vR;out float vD;
void main(){vec4 v=uV*vec4(iP,1.);float X=floor(v.x+uSz.x*.5+.5),Y=floor(uSz.y*.5-v.y+.5);vec2 tl=vec2(X-floor(iR.z*.5),Y-iR.w+1.),p=tl+aQ*iR.zw;
 vUV=aQ*iR.zw;vR=iR;vD=-v.z;
 /* depth as an upright card: each row sits as far above the ground as it is drawn, so what stands among tall sprites
    (a raptor in the grass) is hidden by the ones in front of it */
 vec4 up=uV*vec4(0.,1.,0.,0.);vec4 cz=uP*(v+up*((1.-aQ.y)*iR.w/max(up.y,1e-4)));gl_Position=vec4(p.x/uSz.x*2.-1.,1.-p.y/uSz.y*2.,cz.z,1.);}`;
const FS_BB=`uniform sampler2D tBB;in vec2 vUV;flat in vec4 vR;in float vD;layout(location=0) out vec4 o0;layout(location=1) out vec4 o1;
void main(){vec4 c=texelFetch(tBB,ivec2(vR.xy)+ivec2(floor(vUV)),0);if(c.a<.5)discard;o0=vec4(c.rgb,vD);o1=vec4(2.,0.,0.,0.);}`;
/* single-pixel decals: eyes, berries */
const VS_DEC=`${GL_CAM}uniform vec2 uSz;in vec3 aP;in vec4 aC;in float aS;out vec3 vCol;out float vD;
void main(){vec4 v=uV*vec4(aP,1.);v.z+=aC.a;float X=floor(v.x+uSz.x*.5)+.5*aS,Y=floor(uSz.y*.5-v.y)+.5*aS;vCol=aC.rgb;vD=-v.z;vec4 cz=uP*v;
 gl_Position=vec4(X/uSz.x*2.-1.,1.-Y/uSz.y*2.,cz.z,1.);gl_PointSize=aS;}`;
const FS_DEC=`in vec3 vCol;in float vD;layout(location=0) out vec4 o0;layout(location=1) out vec4 o1;void main(){o0=vec4(vCol,vD);o1=vec4(3.,0.,0.,0.);}`;
/* deferred look: toon ramp + dither, soft normals within a creature, outlines on depth/part breaks */
const VS_FULL=`in vec2 aQ;void main(){gl_Position=vec4(aQ,0.,1.);}`;
const FS_COMP=`${GL_LAT}uniform sampler2D tG0,tG1,tMat,tSh,tFog,tOv;uniform ivec2 uSzI;uniform vec3 uSea,uFogC;uniform int uLay;uniform float uNow,uFog,uFogG,uFN;layout(location=0) out vec4 oc;layout(location=1) out vec4 od;
/* sun: uLv = direction to the light in this layer's view space; the shadow map is an orthographic view from the sun
   (axes uLr,uLu,uLb, depth offset uLt, origin uLo, uLk world units per texel); uShS = how strong shadows are now */
uniform vec3 uCl;uniform mat4 uVc;uniform vec3 uLv,uLr,uLu,uLb,uShC;uniform vec2 uLo;uniform float uLt,uLk,uShS,uSlp;uniform int uShN;
const float D4[16]=float[16](0.,.5,.125,.625,.75,.25,.875,.375,.1875,.6875,.0625,.5625,.9375,.4375,.8125,.3125);
/* soft edges: 12 taps over a disc about 1.6 texels across, each with a bias that grows with its distance so slopes
   facing the low sun don't shadow themselves; the result is stepped with a dither so the soft edge stays pixel art */
const vec2 PK[12]=vec2[12](vec2(-.33,-.94),vec2(.6,-.8),vec2(.98,-.2),vec2(.8,.6),vec2(.2,.98),vec2(-.6,.8),vec2(-.98,.2),vec2(-.8,-.6),vec2(.3,-.35),vec2(.42,.25),vec2(-.15,.45),vec2(-.45,-.1));
const float FA[4]=float[4](1.,.72,.45,.22);
float shadowAt(ivec2 p,float dep,vec3 nW){if(uShS<=0.)return 0.;
 vec3 v=vec3(vec2(p)+.5-vec2(uSzI)*.5,-dep),W=transpose(mat3(uVc))*(v-uVc[3].xyz)+nW*1.2;
 vec2 f=(vec2(dot(uLr,W),dot(uLu,W))-uLo)/uLk;float dl=-(dot(uLb,W)+uLt),s=0.;
 for(int i=0;i<12;i++){vec2 o=PK[i]*1.6;ivec2 q=ivec2(floor(f+o));if(q.x<0||q.y<0||q.x>=uShN||q.y>=uShN)continue;
  if(dl>texelFetch(tSh,q,0).w+1.5+uLk*(1.+length(o)*uSlp))s+=1.;}
 s/=12.;if(s<=0.||s>=1.)return s;ivec2 L=lat();return clamp(floor(s*3.+D4[(L.x&3)+4*(L.y&3)])/3.,0.,1.);}const float BY[4]=float[4](-.2,.06,.2,-.06);
/* morning fog: lies low (thick up to about knee height, gone by treetop height), in drifting patches, and thickest
   where the fog map says (water, swamp, jungle); stepped with a dither so it stays pixel art */
/* gradient noise on a grid turned ~37 degrees from the island's, with an integer
   hash: soft round patches with no creases along the grid lines, and no sine hash to lose precision on phone GPUs */
float fh(vec2 q){uvec2 u=uvec2(ivec2(floor(q))+ivec2(65536));u=u*uvec2(1597334673u,3812015801u);uint n=(u.x^u.y)*1597334673u;n^=n>>16;return float(n)*(1./4294967295.);}
vec2 fgr(vec2 i){float a=fh(i)*6.2831853;return vec2(cos(a),sin(a));}
float fn(vec2 x){x=mat2(.8,.6,-.6,.8)*x;vec2 i=floor(x),f=x-i,u=f*f*f*(f*(f*6.-15.)+10.);
 float a=dot(fgr(i),f),b=dot(fgr(i+vec2(1,0)),f-vec2(1,0)),c=dot(fgr(i+vec2(0,1)),f-vec2(0,1)),d=dot(fgr(i+vec2(1,1)),f-vec2(1,1));
 return clamp(.5+1.25*mix(mix(a,b,u.x),mix(c,d,u.x),u.y),0.,1.);}
/* cloud shadows: soft patches, several tiles across, drifting over land, sea, trees and creatures alike with the
   wind (uCl.xy: how far they've drifted, in tiles); uCl.z = how much of the sky is cloud (more as the weather closes in).
   They count as shade, like the sun's shadows (the deeper of the two wins), and step with the dither to stay pixel art */
float cloudAt(ivec2 p,float dep){if(uCl.z<=0.)return 0.;vec3 v=vec3(vec2(p)+.5-vec2(uSzI)*.5,-dep),W=transpose(mat3(uVc))*(v-uVc[3].xyz);
 vec2 t=W.xz/${(16*Math.SQRT2).toFixed(4)}-uCl.xy;float n=fn(t*.065)*.72+fn(t*.16+vec2(7.,3.))*.28,th=1.-uCl.z,s=smoothstep(th-.02,th+.09,n);
 if(s<=0.||s>=1.)return s;ivec2 L=lat();return clamp(floor(s*3.+D4[(L.x&3)+4*(L.y&3)])/3.,0.,1.);}
vec3 fogMix(vec3 col,ivec2 p,float dep){if(uFog<=0.&&uFogG<=0.)return col;
 vec3 v=vec3(vec2(p)+.5-vec2(uSzI)*.5,-dep),W=transpose(mat3(uVc))*(v-uVc[3].xyz);vec2 t=W.xz/${(16*Math.SQRT2).toFixed(4)};
 vec2 mm=texture(tFog,t/uFN).rg;float fr=uFog*mm.r,fg=uFogG*mm.g,m=max(fr,fg),n=fn(t*.16+vec2(uNow*.035,uNow*.014))*.62+fn(t*.43+vec2(-uNow*.06,uNow*.03)+vec2(5.,9.))*.38;
 float top=22.+n*22.,h=1.-smoothstep(2.,top,W.y),d=m*h*mix(.35,1.,smoothstep(.3,.72,n));
 ivec2 L=lat();float a=clamp(floor(min(d,.8)*18.+.5+(D4[(L.x&3)+4*(L.y&3)]-.5)*.5)/18.,0.,.8);return mix(col,fg>fr?uFogC*vec3(.8,.87,.82):uFogC,a);}/* the green isle's mist a touch dimmer and greener (dg264) */
vec4 g0(ivec2 p){return texelFetch(tG0,clamp(p,ivec2(0),uSzI-1),0);}vec4 g1(ivec2 p){return texelFetch(tG1,clamp(p,ivec2(0),uSzI-1),0);}
vec3 tintc(vec3 c,int t){t&=3;return t==1?vec3(1.):t==2?mix(c,vec3(.4,1.,.46),.7):t==3?mix(c,vec3(1.,.23,.16),.5):c;}
const ivec2 NB[4]=ivec2[4](ivec2(1,0),ivec2(-1,0),ivec2(0,1),ivec2(0,-1));
bool noOl(int m){vec3 o=texelFetch(tMat,ivec2(7,m),0).rgb;return all(lessThan(abs(o-vec3(1.,2.,3.)/255.),vec3(.0015)));}
void main(){ivec2 p=ivec2(gl_FragCoord.xy),L=lat();
 /* refraction: under the sea surface each pixel row sways sideways a pixel or so over time, so the submerged parts of
    swimming creatures wobble as if seen through moving water */
 {ivec2 pr=p+ivec2(int(floor(sin(float(p.y)*.55+uNow*2.6)*1.3+.5)),0);vec4 b0=g1(p),b1=g1(pr);
  bool u0=b0.x>9.5&&b0.w>=32.,u1=b1.x>9.5&&b1.w>=32.,m0=b0.x>9.5&&!u0,m1=b1.x>9.5&&!u1;if((u0||u1)&&!m0&&!m1)p=pr;}
 vec4 a=g0(p),b=g1(p);vec3 col;float al=1.,dd=a.w;
 if(b.x<9.5){float best=1e9;int bm=-1;for(int k=0;k<4;k++){vec4 nb=g1(p+NB[k]);if(nb.x>9.5&&nb.w<32.){float nd=g0(p+NB[k]).w;if(nd<best){best=nd;bm=int(nb.x+.5)-10;}}}
  /* 3 = a dot on a model (berry, eye): it sits on the model, so never paint the model's outline over it */
  if(bm>=0&&b.x<2.5&&(b.x<.5||best<a.w+3.)&&!noOl(bm%1000)){int m=bm%1000;col=tintc(texelFetch(tMat,ivec2(7,m),0).rgb,bm/1000);al=FA[(bm/1000)>>2];dd=best;}else{col=b.x<.5?uSea:a.rgb;al=uLay>=1?0.:1.;dd=b.x<.5?1e9:a.w;
   /* a dot painted on a model blinks and fades with it, instead of leaving a see-through hole */
   if(b.x>2.5&&bm>=0){col=tintc(col,bm/1000);al=FA[(bm/1000)>>2];}
   if(b.x>.5&&uLay==0)col*=mix(vec3(1.),uShC,max(shadowAt(p,a.w,vec3(0.,1.,0.)),cloudAt(p,a.w)*.8)*uShS);}}
 else{int mc=int(b.x+.5)-10,tn=mc/1000,m=mc%1000;float misc=b.w;float uq=floor(misc/32.),fdl=floor(uq/16.);uq-=16.*fdl;misc-=512.*fdl;bool und=uq>=1.;misc-=32.*uq;float ud=max(0.,uq-1.)/14.;int br=int(misc/8.);float DI=misc-8.*float(br)-2.;vec3 n=a.xyz;
  if(br>0){vec3 s=vec3(0.);for(int dy=-3;dy<=3;dy++)for(int dx=-3;dx<=3;dx++){if(abs(dx)>br||abs(dy)>br)continue;ivec2 q=p+ivec2(dx,dy);vec4 qb=g1(q);
    if(qb.x<9.5||qb.z!=b.z)continue;vec4 qa=g0(q);if(abs(qa.w-a.w)>3.)continue;s+=qa.xyz;}n=normalize(s);}
  float sh=und?0.:max(m==${MI.volcR}?0.:shadowAt(p,a.w,transpose(mat3(uVc))*n),cloudAt(p,a.w)*.8)*uShS;/* the volcano's rock takes no cast sun shadow (its own coarse self-shadow cut hard dark shapes across it): only its facing and the clouds */
  float I=${AMB3}+(1.-${AMB3})*max(0.,dot(n,uLv))*(1.-sh*.78)+DI;vec4 oT=texelFetch(tMat,ivec2(7,m),0);int nr=int(oT.a*255.+.5);
  int lv=clamp(int(floor(I*float(nr)+BY[(L.x&1)+((L.y&1)<<1)])),0,nr-1);col=texelFetch(tMat,ivec2(lv,m),0).rgb;
  if(!und){bool no=noOl(m);for(int k=0;k<4;k++){vec4 qb=g1(p+NB[k]);if(qb.x>9.5&&qb.y!=b.y&&g0(p+NB[k]).w<a.w-2.4){if(!no){col=m==${MI.volcR}?texelFetch(tMat,ivec2(max(lv-2,0),m),0).rgb*.8:oT.rgb;break;}int m2=(int(qb.x+.5)-10)%1000;/* the volcano's outlines follow its shading: two shades darker than the face, so lighter in the sun, still darker than the darkest shadow */if(!noOl(m2)){col=texelFetch(tMat,ivec2(7,m2),0).rgb;break;}}}}
  else{float a=smoothstep(0.,.6,ud);col*=mix(vec3(.86,.96,1.06),vec3(.3,.58,1.05),a);col=mix(col,vec3(.08,.27,.52),.16+.52*smoothstep(.05,1.,ud));
   /* fading away: toward the sea's own colour at this pixel. Only its green is kept (tOv's alpha); the deep water's red is
      all but constant and its blue follows the green (FS_GROUND's ramp, row 14) (dg300) */
   if(fdl>0.&&uLay==0){float g=texelFetch(tOv,p,0).a,x=max(0.,g-.282);vec3 sc=vec3(.105,g,min(1.,.573+x*(1.25-2.1*x)))*mix(vec3(1.),uShC,max(shadowAt(p,dd,vec3(0.,1.,0.)),cloudAt(p,dd)*.8)*uShS);col=mix(col,sc,fdl/31.);}
   /* the surface's whitecaps, wave lines, foam and wakes stay on top of it (dg225) */if(uLay==0){vec3 ov=texelFetch(tOv,p,0).rgb;col=col*(1.-max(ov.r,max(ov.g,ov.b)))+ov;}}/* under the water: red and green fade first with depth, so it goes blue, then a deep blue haze over it; the creature's shading and markings stay (dg220) *//* under the water: tinted toward the sea and darker the deeper, keeping the creature's own shading and markings (not a flat silhouette; dg216b) *//* under the water: tinted toward the sea and darker the deeper, so a swimmer far down still reads as a dark shape (dg210) */
  col=tintc(col,tn);al=FA[tn>>2];}
 if(dd<1e8)col=fogMix(col,p,dd);
 oc=vec4(col,al);od=vec4(dd,0.,0.,1.);}`;
const FS_UP=`uniform sampler2D tC,tF,tP,tCd,tFd,tPd;uniform ivec2 uOff,uOffP,uSzI;uniform int uS,uHs,uHb;uniform vec3 uWin;uniform float uWo;uniform vec4 uWx;layout(location=0) out vec4 oc;
/* clouds seen from high up: only while you stand on a level-2 cliff top (uCv fades them in and out). They are
   the same drifting field that casts the cloud shadows (uCl: drift in tiles, cover), at a height uCh above the land,
   found along each pixel's view ray (uVc: the main view). Half see-through at most, stepped with the dither so they
   stay pixel art, and thinner under the HUD at the top. uCL: daylight */
uniform mat4 uVc;uniform vec3 uCl;uniform float uCv,uCh,uCL;uniform vec2 uPc;
float fh(vec2 q){uvec2 u=uvec2(ivec2(floor(q))+ivec2(65536));u=u*uvec2(1597334673u,3812015801u);uint n=(u.x^u.y)*1597334673u;n^=n>>16;return float(n)*(1./4294967295.);}
vec2 fgr(vec2 i){float a=fh(i)*6.2831853;return vec2(cos(a),sin(a));}
float fn(vec2 x){x=mat2(.8,.6,-.6,.8)*x;vec2 i=floor(x),f=x-i,u=f*f*f*(f*(f*6.-15.)+10.);
 float a=dot(fgr(i),f),b=dot(fgr(i+vec2(1,0)),f-vec2(1,0)),c=dot(fgr(i+vec2(0,1)),f-vec2(0,1)),d=dot(fgr(i+vec2(1,1)),f-vec2(1,1));
 return clamp(.5+1.25*mix(mix(a,b,u.x),mix(c,d,u.x),u.y),0.,1.);}
/* weather: drain some colour, then multiply the picture down (uWx.rgb), so rain and storms darken the world */
vec3 wxg(vec3 c){return mix(c,vec3(dot(c,vec3(.299,.587,.114))),uWx.a)*uWx.rgb;}
const float B4[16]=float[16](0.,.5,.125,.625,.75,.25,.875,.375,.1875,.6875,.0625,.5625,.9375,.4375,.8125,.3125);
ivec2 at(int sx,int sy,ivec2 o){return clamp(ivec2((sx+o.x)/uS,uHb-1-(sy+o.y)/uS),ivec2(0),uSzI-1);}
/* the window: worked out once per game pixel (not per screen pixel) and stepped with a dither, so its soft edge
   stays chunky like the rest of the art. Only full-strength things in the cut layer (trees) are cut */
float winCut(int sx,int sy,float fa){if(uWin.z<=0.||uWo<=0.||fa<.99)return fa;
 vec2 c=vec2(float(((sx+uOff.x)/uS)*uS-uOff.x),float(((sy+uOff.y)/uS)*uS-uOff.y))+.5*float(uS);
 float e=smoothstep(uWin.z*.5,uWin.z,distance(c,uWin.xy)),a=mix(1.-.82*uWo,1.,e);
 ivec2 g=ivec2((sx+uOff.x)/uS,(sy+uOff.y)/uS);return clamp(floor(a*4.+B4[(g.x&3)+4*(g.y&3)])/4.,.18,1.);}
bool pIn(ivec2 p){return texelFetch(tP,clamp(p,ivec2(0),uSzI-1),0).a>0.;}
void main(){int sx=int(gl_FragCoord.x),sy=uHs-1-int(gl_FragCoord.y);ivec2 q=at(sx,sy,uOff),qp=at(sx,sy,uOffP);
 vec3 col=texelFetch(tC,q,0).rgb;float d=texelFetch(tCd,q,0).r,d0=d;
 vec4 pl=texelFetch(tP,qp,0);float dp=texelFetch(tPd,qp,0).r;bool pv=pl.a>0.&&dp<d+3.;if(pv){col=mix(col,pl.rgb,pl.a);d=min(d,dp);}
 vec4 f=texelFetch(tF,q,0);float df=texelFetch(tFd,q,0).r,fa=0.;if(f.a>0.&&df<d){fa=winCut(sx,sy,f.a);col=mix(col,f.rgb,fa);}
 col=wxg(col);
 if(uCv>0.&&uCl.z>0.){ivec2 g=ivec2((sx+uOff.x)/uS,(sy+uOff.y)/uS);mat3 Tm=transpose(mat3(uVc));
  vec3 A=Tm*(vec3(vec2(q)+.5-vec2(uSzI)*.5,0.)-uVc[3].xyz),B=Tm*vec3(0.,0.,-1.);
  if(abs(B.y)>1e-4){vec3 W=A+B*((uCh-A.y)/B.y);vec2 t=W.xz/${(16*Math.SQRT2).toFixed(4)}-uCl.xy;
   float n=fn(t*.065)*.72+fn(t*.16+vec2(7.,3.))*.28,th=1.-uCl.z,s=smoothstep(th-.02,th+.14,n);
   if(s>0.){vec2 c=vec2(float(g.x*uS-uOff.x),float(g.y*uS-uOff.y))+.5*float(uS);
    /* no clear patch round the player: at most half see-through, so you still show through */
    float a=.5*s*uCv*mix(.45,1.,smoothstep(0.,float(uHs)*.2,float(sy)));
    a=clamp(floor(a*6.+B4[(g.x&3)+4*(g.y&3)])/6.,0.,.5);
    vec3 cc=mix(vec3(.74,.77,.84),vec3(.98,.98,1.),smoothstep(th,th+.2,n))*uCL;col=mix(col,cc,a);}}}
 /* x-ray: where something solid hides the player, draw their outline (and a faint checker fill) through it */
 if(uWin.z>0.&&pl.a>0.&&((!pv&&dp>d0+8.)||(pv&&fa>.6&&dp>df+3.))){
  bool edge=!pIn(qp+ivec2(1,0))||!pIn(qp-ivec2(1,0))||!pIn(qp+ivec2(0,1))||!pIn(qp-ivec2(0,1));
  col=edge?mix(col,vec3(1.,.88,.5),.9):mix(col,vec3(.16,.12,.1),.5);}
 oc=vec4(col,1.);}`;

/* particles: drawn last, straight to the screen, translucent, but hidden by whatever stands in front of them */
const VS_PT=`in vec2 aQ;in vec4 iR;in vec4 iD;in vec4 iC;uniform vec2 uScr,uOffF;uniform float uSf;out vec2 vUV;flat out vec4 vDd;flat out vec4 vC;flat out float vSz;
void main(){vec2 p=(iR.xy+aQ*iR.zw)*uSf-uOffF;vUV=aQ*iR.zw;vDd=iD;vC=iC;vSz=iR.z;gl_Position=vec4(p.x/uScr.x*2.-1.,1.-p.y/uScr.y*2.,0.,1.);}`;
const FS_PT=`uniform vec4 uWx;uniform sampler2D tA,tCd,tP,tPd,tF,tFd;uniform ivec2 uOff,uOffP,uSzI;uniform int uS,uHs,uHb;uniform vec3 uWin;uniform float uWo;in vec2 vUV;flat in vec4 vDd;flat in vec4 vC;flat in float vSz;layout(location=0) out vec4 oc;
ivec2 at(int sx,int sy,ivec2 o){return clamp(ivec2((sx+o.x)/uS,uHb-1-(sy+o.y)/uS),ivec2(0),uSzI-1);}
void main(){ivec2 uv=ivec2(floor(vUV));vec4 c;
 /* smoke (03 smokeTiles): below -2, which billow and how far it has worn away */
 if(vDd.y<=-2.){float q=-vDd.y,th=fract(q);ivec2 e=min(ivec2((vec2(uv)+.5)*72./vSz),ivec2(71));vec4 s=texelFetch(tA,ivec2(270+(int(q)-2)*72+e.x,e.y),0);c=vec4(vC.rgb*(.54+.92*(min(floor(s.r*5.),4.)+.5)/5.),vC.a*smoothstep(th,th+.3,s.g));}
 else c=vDd.y>=0.?texelFetch(tA,ivec2(int(vDd.y)*9+uv.x,uv.y),0):vC;if(c.a<.01)discard;
 if(vDd.z<.5){int sx=int(gl_FragCoord.x),sy=uHs-1-int(gl_FragCoord.y);ivec2 q=at(sx,sy,uOff),qp=at(sx,sy,uOffP);
  float pd=vDd.x-3.-max(0.,float(uv.y)-vDd.w)*2.;
  if(texelFetch(tCd,q,0).r<pd)discard;
  vec4 pl=texelFetch(tP,qp,0);if(pl.a>0.&&texelFetch(tPd,qp,0).r<pd)c.a*=1.-pl.a;
  vec4 f=texelFetch(tF,q,0);if(f.a>0.&&texelFetch(tFd,q,0).r<pd){float a=f.a<.99||uWin.z<=0.?f.a:mix(1.-.82*uWo,1.,smoothstep(uWin.z*.5,uWin.z,distance(vec2(sx,sy),uWin.xy)));c.a*=1.-a;}}
 if(c.a<.01)discard;c.rgb=mix(c.rgb,vec3(dot(c.rgb,vec3(.299,.587,.114))),uWx.a)*uWx.rgb;oc=c;}`;

/* ---------- GL objects ---------- */
let PG={},TX={},FBO={g:null,c:null},GW3=0,GH3=0,VB={},GRN=null;
function r3Init(){if(!R3.ok)return;try{
 PG.ground=prog(VS_GROUND,FS_GROUND);PG.cf=prog(VS_CF,FS_CF);PG.disc=prog(VS_DISC,FS_DISC);PG.obj=prog(VS_OBJ,FS_OBJ);try{PG.objc=prog(VS_OBJC,FS_OBJ)}catch(e){PG.objc=null;LOGR.err.push('tree cache shader: '+e.message)}/* trees drawn from the cache (24-tree-cache); without it they're drawn as before */PG.bb=prog(VS_BB,FS_BB);PG.dec=prog(VS_DEC,FS_DEC);PG.comp=prog(VS_FULL,FS_COMP);PG.up=prog(VS_FULL,FS_UP);PG.pt=prog(VS_PT,FS_PT)}
 catch(e){R3.ok=false;console.error(e);return}
 const buf=d=>{const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,d,gl.STATIC_DRAW);return b};
 VB.full=buf(new Float32Array([-1,-1,3,-1,-1,3]));VB.q=buf(new Float32Array([-1,-1,1,-1,-1,1,1,1]));VB.q01=buf(new Float32Array([0,0,1,0,0,1,1,1]));
 VB.inst=gl.createBuffer();VB.bbI=gl.createBuffer();VB.disc=gl.createBuffer();VB.dec=gl.createBuffer();VB.ptI=gl.createBuffer();
 /* VAOs */
 const vao=f=>{const v=gl.createVertexArray();gl.bindVertexArray(v);f();gl.bindVertexArray(null);return v};
 const at=(pr,name,b,size,stride,off,div)=>{const l=pr.a[name];if(l===undefined)return;gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,size,gl.FLOAT,false,stride*4,off*4);gl.vertexAttribDivisor(l,div)};
 VB.vFull=vao(()=>{at(PG.comp,'aQ',VB.full,2,2,0,0)});VB.vFullU=vao(()=>{at(PG.up,'aQ',VB.full,2,2,0,0)});
 VB.vObj=vao(()=>{const p=PG.obj;at(p,'aQ',VB.q,2,2,0,0);at(p,'iC',VB.inst,3,20,0,1);at(p,'iA0',VB.inst,3,20,3,1);at(p,'iA1',VB.inst,3,20,6,1);at(p,'iA2',VB.inst,3,20,9,1);at(p,'iM',VB.inst,4,20,12,1);at(p,'iT',VB.inst,4,20,16,1)});
 VB.vBB=vao(()=>{const p=PG.bb;at(p,'aQ',VB.q01,2,2,0,0);at(p,'iP',VB.bbI,3,7,0,1);at(p,'iR',VB.bbI,4,7,3,1)});
 VB.vDisc=vao(()=>{const p=PG.disc;at(p,'aQ',VB.q,2,2,0,0);at(p,'iS',VB.disc,4,12,0,1);at(p,'iK',VB.disc,4,12,4,1);at(p,'iE',VB.disc,4,12,8,1)});
 VB.vPt=vao(()=>{const p=PG.pt;at(p,'aQ',VB.q01,2,2,0,0);at(p,'iR',VB.ptI,4,12,0,1);at(p,'iD',VB.ptI,4,12,4,1);at(p,'iC',VB.ptI,4,12,8,1)});
 VB.vDec=vao(()=>{const p=PG.dec;at(p,'aP',VB.dec,3,8,0,0);at(p,'aC',VB.dec,4,8,3,0);at(p,'aS',VB.dec,1,8,7,0)});
 /* material ramps: row per material, cols 0..6 ramp, col 7 outline (alpha = ramp length) */
 const mt=new Uint8Array(8*MAT.length*4);MAT.forEach((m,i)=>{const put=(c,j,a)=>{const k=(i*8+j)*4;mt[k]=c&255;mt[k+1]=c>>>8&255;mt[k+2]=c>>>16&255;mt[k+3]=a};
  for(let j=0;j<7;j++)put(m.c[Math.min(j,m.n-1)],j,255);put(m.o,7,m.n)});TX.mat=mkTex(8,MAT.length,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,mt);
 /* noise lattices and ground palette */
 TX.nt=mkTex(256,256,gl.R32F,gl.RED,gl.FLOAT,NT);
 const vl=new Float32Array(65536);for(let b=0;b<256;b++)for(let a=0;a<256;a++)vl[b*256+a]=RV[PERM[PERM[a]+b]];TX.vn=mkTex(256,256,gl.R32F,gl.RED,gl.FLOAT,vl);
 const gp=new Uint32Array(16*16);for(const t of[1,2,3,4,5,6,7,8,9,10,11,15]){const P=PAL[t];for(let l=0;l<4;l++)gp[t*16+l]=P[0][l];gp[t*16+4]=P[1];gp[t*16+5]=P[2]}
 [GC.WT,GC.WT2,GC.SWW,GC.SWH,GC.BDC,GC.LV1,GC.LV2,GC.ICK,GC.SNP,LIT[0],LIT[1]].forEach((c,i)=>gp[12*16+i]=c);
 for(let l=1;l<=4;l++)gp[13*16+l]=GC.SHW[l];gp[13*16+5]=FOAM;gp[13*16+6]=C32('#e2f6fb');gp[13*16+7]=C32('#d8f2f8');
 ['#2a84a0','#86d4e2','#56b0c8','#20708c','#237592','#1d6484','#175574','#f2fdff'].forEach((h,i)=>gp[13*16+8+i]=C32(h));['#62e2d2','#36c8ca','#1fabc8','#1a8ec2','#1a72b6','#1b5aa6','#1b4892','#a6f4ea','#f6fdff','#d6f6fb'].forEach((h,i)=>gp[14*16+i]=C32(h));TX.gp=mkTex(16,16,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(gp.buffer));
 /* water dashes: the same seeded drops the 2D water pattern used */
 const r=mkR(77);R3.dr=new Float32Array(96);R3.dt=new Float32Array(24);for(let i=0;i<24;i++){R3.dr.set([r()*64|0,r()*32|0,2+(r()*4|0),r()*TAU],i*4);R3.dt[i]=r()<.7?1:0}}
function r3Resize(){if(!R3.ok)return;glc.width=cv.width;glc.height=cv.height;if(GW3===pbW&&GH3===pbH)return;GW3=pbW;GH3=pbH;
 for(const k of['g','c','g2','c2','g3','c3'])if(FBO[k]){gl.deleteFramebuffer(FBO[k].f);for(const t of FBO[k].t)gl.deleteTexture(t);if(FBO[k].d)gl.deleteRenderbuffer(FBO[k].d)}
 const g0=mkTex(pbW,pbH,gl.RGBA32F,gl.RGBA,gl.FLOAT,null),g1=mkTex(pbW,pbH,gl.RGBA32F,gl.RGBA,gl.FLOAT,null),d=gl.createRenderbuffer();
 gl.bindRenderbuffer(gl.RENDERBUFFER,d);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT24,pbW,pbH);
 let f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,g0,0);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT1,gl.TEXTURE_2D,g1,0);
 gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,d);
 /* (a third target: the sea surface's marks, from the ground and the wakes; dg225) */const g2=mkTex(pbW,pbH,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,null);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT2,gl.TEXTURE_2D,g2,0);FBO.g={f,t:[g0,g1,g2],d};
 const h0=mkTex(pbW,pbH,gl.RGBA32F,gl.RGBA,gl.FLOAT,null),h1=mkTex(pbW,pbH,gl.RGBA32F,gl.RGBA,gl.FLOAT,null);f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);
 gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,h0,0);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT1,gl.TEXTURE_2D,h1,0);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,d);FBO.g2={f,t:[h0,h1]};
 {const p0=mkTex(pbW,pbH,gl.RGBA32F,gl.RGBA,gl.FLOAT,null),p1=mkTex(pbW,pbH,gl.RGBA32F,gl.RGBA,gl.FLOAT,null),d3=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,d3);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT24,pbW,pbH);
  f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,p0,0);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT1,gl.TEXTURE_2D,p1,0);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,d3);FBO.g3={f,t:[p0,p1],d:d3}}
 for(const k of['c','c2','c3']){const cc=mkTex(pbW,pbH,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,null),cd=mkTex(pbW,pbH,gl.R32F,gl.RED,gl.FLOAT,null);f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);
  gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,cc,0);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT1,gl.TEXTURE_2D,cd,0);FBO[k]={f,t:[cc,cd]}}
 gl.bindFramebuffer(gl.FRAMEBUFFER,null)}
/* the island: tile data, coast distance field, and a height mesh (2 vertices per tile) */
/* (dg264) a second channel: the green isle's forests, where the mist lies all day (uFogG): full in the jungle, lighter
   over its plains, none on the beach or out at sea */
function fogMap(){const W8=[.55,.5,.7,.9,1,.85,.12,.2,0,.25,.5,.65],F=new Float32Array(N*N),G=new Float32Array(N*N);
 if(ISL[3])for(let j=0;j<N;j++)for(let i=0;i<N;i++){const k=j*N+i,b=T[k];if((b===3||b===2)&&!(LMQ&&LMQ[k])&&islOf(i+.5,j+.5)===3)G[k]=b===3?1:.6}
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){const k=j*N+i;let w;if(LMQ&&LMQ[k])w=.12;/* no mist lying over the landmark pools and their shores */else if(T[k])w=W8[T[k]]??.5;else if(SEAO&&SEAO[k]){const d=-SDT[k];w=d<5?.75:Math.max(.2,.75-(d-5)*.06)}else w=1;F[k]=w}
 const blur=F0=>{let A=F0,B=new Float32Array(N*N);for(let it=0;it<3;it++){for(let j=0;j<N;j++)for(let i=0;i<N;i++){let s=0,n=0;for(let dj=-2;dj<=2;dj++)for(let di=-2;di<=2;di++){const x=i+di,y=j+dj;if(x<0||y<0||x>=N||y>=N)continue;s+=A[y*N+x];n++}B[j*N+i]=s/n}[A,B]=[B,A]}return A};
 const A=blur(F),A2=blur(G),U=new Uint8Array(N*N*2);for(let k=0;k<N*N;k++){U[k*2]=Math.round(Math.min(1,A[k])*255);U[k*2+1]=Math.round(Math.min(1,A2[k])*255)}return U}
function r3World(){if(!R3.ok)return;tcReset();try{r3Cliffs()}catch(e){console.error(e)}try{volcMesh()}catch(e){console.error(e)}const tt=new Uint8Array(N*N*4);
 /* which water is open sea (joined to the edge of the map), so surf only rolls in there and lakes stay calm */
 if(!SEAO||SEAO.length!==N*N)seaMask();const OP=SEAO;
 for(let k=0;k<N*N;k++){tt[k*4]=T[k];tt[k*4+1]=MIX[k];tt[k*4+2]=NEAR[k];tt[k*4+3]=OP[k]?255:LMQ?LMQ[k]:0}
 const sd=new Float32Array(N*N*2);for(let k=0;k<N*N;k++){sd[k*2]=SDT[k];sd[k*2+1]=LMSD?LMSD[k]:8.5}
 if(LMQ&&LMSD)for(let j=6;j<N-6;j++)for(let i=6;i<N-6;i++){const k=j*N+i;if(T[k]||OP[k]||LMQ[k]||LMSD[k]>4.5)continue;let q=0;for(let v=-6;v<=6&&!q;v++)for(let u=-6;u<=6;u++){const c=k+v*N+u;if(LMQ[c]&&!T[c]){q=LMQ[c];break}}if(q)tt[k*4+3]=q+1}
 for(const k of['tt','sd','fog'])if(TX[k])gl.deleteTexture(TX[k]);TX.fog=mkTex(N,N,gl.RG8,gl.RG,gl.UNSIGNED_BYTE,fogMap(),true);TX.tt=mkTex(N,N,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,tt);TX.sd=mkTex(N,N,gl.RG32F,gl.RG,gl.FLOAT,sd);
 /* the ground mesh, in chunks of GCH x GCH tiles at half-tile steps, each built only when it first comes into view
    (and dropped again when it hasn't been seen for a while), so a big world costs no more than what's on screen;
    every full chunk shares one 16-bit index list */
 if(GRN){for(const g of GRN.cache.values()){gl.deleteBuffer(g.b);gl.deleteVertexArray(g.v)}GRN.cache.clear()}
 else GRN={ib:{},cache:new Map(),sb:gl.createBuffer(),svao:gl.createVertexArray()};
 const st=GST,M=600/* the open-sea skirt reaches far past the map: the ending sails out over it (was 60; dg298) */,ch=[];for(let cj=0;cj<N;cj+=GCH)for(let ci=0;ci<N;ci+=GCH){const x1=Math.min(N,ci+GCH),y1=Math.min(N,cj+GCH),w=(x1-ci)*st,h=(y1-cj)*st,key=w+','+h;
  if(!GRN.ib[key]){const I=new Uint16Array(w*h*6);let q=0;for(let j=0;j<h;j++)for(let i=0;i<w;i++){const a=j*(w+1)+i;I[q++]=a;I[q++]=a+1;I[q++]=a+w+1;I[q++]=a+1;I[q++]=a+w+2;I[q++]=a+w+1}
   const b=gl.createBuffer();gl.bindVertexArray(null);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,b);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,I,gl.STATIC_DRAW);GRN.ib[key]={b,n:I.length}}
  ch.push({x0:ci,y0:cj,x1,y1,w,h,key,id:ch.length})}
 /* open-sea skirt round the map: always drawn */
 const s=-CLIFF*HU,P=[],I=[],sk=[[-M,-M,N+M,0],[-M,N,N+M,N+M],[-M,0,0,N],[N,0,N+M,N]];
 for(const[x0,y0,x1,y1]of sk){const q=P.length/3;P.push(x0,y0,s,x1,y0,s,x0,y1,s,x1,y1,s);I.push(q,q+1,q+2,q+1,q+3,q+2)}
 gl.bindVertexArray(GRN.svao);gl.bindBuffer(gl.ARRAY_BUFFER,GRN.sb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(P),gl.STATIC_DRAW);
 const l=PG.ground.a.aP;gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,3,gl.FLOAT,false,12,0);gl.vertexAttribDivisor(l,0);
 if(!GRN.sib)GRN.sib=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,GRN.sib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(I),gl.STATIC_DRAW);GRN.sn=I.length;
 GRN.ch=ch;gl.bindVertexArray(null)}
/* one ground chunk's vertices (heights from gz), with its own vertex array object */
function grnBuild(c){const st=GST,w=c.w,h=c.h,V=new Float32Array((w+1)*(h+1)*3);let q=0;
 for(let j=0;j<=h;j++)for(let i=0;i<=w;i++){const x=c.x0+i/st,y=c.y0+j/st;V[q++]=x;V[q++]=y;V[q++]=gz(x,y,2)*HU}
 const v=gl.createVertexArray(),b=gl.createBuffer();gl.bindVertexArray(v);gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,V,gl.STATIC_DRAW);
 const l=PG.ground.a.aP;gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,3,gl.FLOAT,false,12,0);gl.vertexAttribDivisor(l,0);
 const ib=GRN.ib[c.key];gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib.b);gl.bindVertexArray(null);const g={v,b,n:ib.n};GRN.cache.set(c.id,g);GRN.built=(GRN.built||0)+1;return g}
const GCH=32,GST=2,GRN_KEEP=240;
/* billboard atlas: every 2D sprite frame used on the ground (decor, flames) packed into one texture */
// Once it's on the card, a new sprite is added on its own (bbUpload): sending it all again for each one caused stutter.
const BBM=new Map,BBN=[];let BBdirty=true,BBcv=null;
function bbRect(im){let r=BBM.get(im);if(r)return r;if(!BBcv){BBcv=mkC(1024,512);BBcv.x=0;BBcv.y=0;BBcv.row=0}
 const C=BBcv;if(C.x+im.width>C.width){C.x=0;C.y+=C.row;C.row=0}if(C.y+im.height>C.height){const nc=mkC(C.width,C.height*2);nc.getContext('2d').drawImage(C,0,0);Object.assign(nc,{x:C.x,y:C.y,row:C.row});BBcv=nc;BBdirty=true}
 BBcv.getContext('2d').drawImage(im,BBcv.x,BBcv.y);r=[BBcv.x,BBcv.y,im.width,im.height];BBcv.x+=im.width+1;BBcv.row=Math.max(BBcv.row,im.height+1);BBM.set(im,r);if(!BBdirty)BBN.push([im,r]);return r}
function bbUpload(){
 if(BBdirty){
  if(TX.bb)gl.deleteTexture(TX.bb);
  TX.bb=mkTex(BBcv.width,BBcv.height,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,BBcv);BBdirty=false}
 else if(BBN.length){
  gl.bindTexture(gl.TEXTURE_2D,TX.bb);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);
  for(const [im,r] of BBN)gl.texSubImage2D(gl.TEXTURE_2D,0,r[0],r[1],gl.RGBA,gl.UNSIGNED_BYTE,im)}
 BBN.length=0}

/* ----