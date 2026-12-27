------ rendering ---------- */
const scr=o=>{const W=wpt(o.x,o.y,gz(o.x,o.y));return[Math.round(dot3(R3.r,W)),Math.round(-dot3(R3.u,W))]};
const scrF=o=>{const v=vw(o.x,o.y);return[(v[0]-v[1])*16,(v[0]+v[1])*8-gz(o.x,o.y)]};
const spr=(s,d,f,X,Y,w)=>px.drawImage(w?s.wh:s.img,f*s.fw,d*s.fh,s.fw,s.fh,X-s.ax,Y-s.ay,s.fw,s.fh);
const shd=(X,Y,rx)=>{const im=shadowImg(rx);px.drawImage(im,X-(im.width>>1),Y-(im.height>>1))};
const SHR={tree:17,palm:11,rock:9,bush:9,fire:10,spike:13,gate:13},WSH={};
function wallShadow(dir){const ax=dir%4===2,key=ax?'x':'y';if(WSH[key])return WSH[key];const W=27,H=17,cx=13,cy=8,ex=ax?-8.5:8.5,ey=-8.5;
 return WSH[key]=px2(W,H,D=>{for(let y=0;y<H;y++)for(let x=0;x<W;x++){const qx=x-cx-1.5,qy=(y-cy-1)*2,dx=-2*ex,dy=-2*ey,t=Math.max(0,Math.min(1,((qx-ex)*dx+(qy-ey)*dy)/(dx*dx+dy*dy))),d=Math.hypot(qx-ex-dx*t,qy-ey-dy*t);
  if(d<4.4)D[y*W+x]=C32('#08180f',d<2.6?.38:.24)}})}
function drawProp(p,X,Y){X+=p.sh>0?(Math.sin(p.sh*70)>0?1:-1):0;let s;
 switch(p.k){
 case'tree':{if(p.hp<=0){spr(SPR.stump,0,0,X,Y);break}const st=sset(p.ts||'tree');s=st[p.v%st.length];
  const tf=p.bend>.15?(p.bdir<0?4:6)+(p.bend>.55?1:0):(Math.floor(now*.9+p.ph)%4+4)%4;px.globalAlpha=fadeA(p,covers(p,s,0,tf,X,Y));spr(s,0,tf,X,Y);px.globalAlpha=1;break}
 case'palm':{if(p.hp<=0){spr(SPR.stump,0,1,X,Y);break}s=SPR.palm[p.v%3];const pf=Math.min(3,p.co)*4+(p.bend>.15?16+(p.bdir<0?0:2)+(p.bend>.55?1:0):(Math.floor(now*.8+p.ph)%4+4)%4);
  px.globalAlpha=fadeA(p,covers(p,s,0,pf,X,Y));spr(s,0,pf,X,Y);px.globalAlpha=1;break}
 case'therm':{const im=SPR.vent[Math.floor(now*7+p.ph)%3];px.drawImage(im,X-(im.width>>1),Y-(im.height>>1));break}
 case'rock':spr(sset(p.rs||'rock')[p.v%3],0,p.amt>=4?0:p.amt>=2?1:p.amt>=1?2:3,X,Y);break;
 case'bush':{s=SPR.bush[p.v%3];spr(s,0,0,X,Y);const mk=s.marks[0][0];for(let i=0;i<Math.min(p.be,mk.length);i++){const[a,b]=mk[i];px.fillStyle='#86142a';px.fillRect(X+a,Y+b,2,2);px.fillStyle='#e8384b';px.fillRect(X+a,Y+b,1,1)}break}
 case'fire':{spr(SPR.fire,0,p.fuel>0?0:1,X,Y);if(p.fuel>0){const tier=p.fuel>90?0:p.fuel>35?1:2,fr=SPR.flame[tier],fl=fr[Math.floor(now*12+p.ph)%8];px.drawImage(fl,X-(fl.width>>1),Y-fl.height-1)}
  if((p.ck&&p.ck.length)||(p.dn&&p.dn.length))spr(SPR.spit,0,p.ck&&p.ck.length?1:0,X,Y);
  spr(SPR.fireF,0,0,X,Y);break}
 case'raft':if(SPR.raft)spr(SPR.raft,dirV(p.ang||0),0,X,Y);break;
 case'spike':spr(SPR.spike,((p.d||0)+rot*2)%8,0,X,Y);break;
 case'bgate':case'gate':spr(SPR.gate,((p.d||0)+rot*2)%8,Math.round((p.open||0)*2),X,Y);break}}
/* fade eases in and out, and holds briefly after the overlap ends, so walking past a trunk doesn't flicker */
let rdt=0;function fadeA(p,on){if(on)p.fh=.45;else p.fh=(p.fh||0)-rdt;const tg=on||p.fh>0?.45:1;p.fa=(p.fa??1)+(tg-(p.fa??1))*Math.min(1,rdt*9);if(p.fa>.985)p.fa=1;return p.fa}
function covers(p,s,d,f,X,Y){const q=P.dr;if(state==='title'||!P.alive||!q||q.fn!==frameNo||dep(P)>=dep(p)||!s.m||!q.s.m)return false;
 const A=q.s.bb[q.d][q.f],B=s.bb[d][f],x0=Math.max(q.X+A[0],X+B[0]),x1=Math.min(q.X+A[2],X+B[2]),y0=Math.max(q.Y+A[1],Y+B[1]),y1=Math.min(q.Y+A[3],Y+B[3]);if(x0>x1||y0>y1)return false;
 const ox=q.f*q.s.fw+q.s.ax-q.X,oy=q.d*q.s.fh+q.s.ay-q.Y,tx=f*s.fw+s.ax-X,ty=d*s.fh+s.ay-Y;
 for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)if(q.s.m[(y+oy)*q.s.mw+x+ox]&&s.m[(y+ty)*s.mw+x+tx])return true;return false}
const FL={slp:32,/* the cave bear, asleep */run:8,idle:16,atk:20,die:24,eat:28,/* the parasaurolophus only, which never eats meat */trot:28},FA={run:0,idle:8,atk:12,die:16,dive:20};/* dive: the elasmosaurus only (neck ahead, underwater) */
function drawDino(d,X,Y){const s=SPR[d.k],F=d.sp.aq?FA:FL;let f;
 if(d.dying){f=F.die+Math.min(3,Math.floor(d.dying/.12));if(d.dying>1.1&&Math.floor(d.dying*14)%2)return}
 else if(d.wind>0&&!(d.wmv&&d.wrun&&d.wind>(d.sp.wind||.4)*.4))f=F.atk;else if(d.wind>0)f=F.run+Math.floor(d.wp*8)%8;else if(d.bite>0)f=F.atk+1+Math.max(0,Math.min(2,Math.floor((1-d.bite/.3)*3)));
 else if(d.mv)f=gaitF(d,F)+Math.floor(d.wp*8)%8;else f=F.idle+Math.floor(d.it*3.5)%4;
 const dir=dirV(d.ang);spr(s,dir,f,X,Y,d.hurt>0);d.dr=frameNo;d.df=f;d.dd=dir;d.X=X;d.Y=Y}
function drawPtero(d,X,Y){const s=SPR.ptero;let f;
 if(d.dying){if(d.down){if(d.dying>1.9&&Math.floor(d.dying*14)%2)return;f=13}else f=12+(Math.floor(d.dying*8)%2)}
 else if(d.st==='eat'||d.st==='roost')f=PTF_PERCH+(d.bite>0?1:0);else if(d.st==='dive')f=10+(Math.floor(now*6)%2);else if(d.flap>0||d.st==='climb')f=Math.floor(d.wp*8)%8;else f=8+(Math.floor(now*1.5+d.ph)%2);
 const dir=dirV(d.ang),Ya=Y-Math.round(d.alt);spr(s,dir,f,X,Ya,d.hurt>0);d.dr=frameNo;d.df=f;d.dd=dir;d.X=X;d.Y=Ya}
/* the getting-up timeline: [share of RISE_T, pose]; a pose listed twice is held */
const RISE_T=3.4,RK=[[0,0],[.16,1],[.34,2],[.56,2],[.76,3],[.9,4]],ATT=[0,.08,.18,.3,.42,.58,.74,.88],DTT=[0,.1,.22,.4,.52,.62],pick=(T,u)=>{let i=0;while(i+1<T.length&&u>=T[i+1])i++;return i};
function drawPlayer(X,Y){if(P.mnt&&P.alive)Y-=16;let s=SPR['p'+(P.tool||'fist')],f;if(P.riding&&P.alive&&SPR.raft){const v=vw(P.rx??P.x,P.ry??P.y),u=vw(P.x,P.y);spr(SPR.raft,dirV(P.ra??P.ang),0,X+Math.round((v[0]-v[1]-u[0]+u[1])*16),Y+Math.round((v[0]+v[1]-u[0]-u[1])*8));Y-=4}
 /* on the raft: paddle while moving, kneel still otherwise; attacks still use the weapon frames */
 if(P.riding&&P.row!==0&&P.alive&&P.atk<=0&&SPR.prow){s=SPR.prow;f=P.mv?Math.floor(P.wp*6)%6:0}
 else if(!P.alive)f=PO.die+pick(DTT,P.dying);else if(P.atk>0)f=PO.act+pick(ATT,1-P.atk/.3);else if(P.hurt>0&&P.hurt<=.22)f=PO.hurt+(P.hurt<.09?1:0);else if(P.mv)f=PO[P.gait]+Math.floor(P.wp*8)%8;else f=PO.idle+Math.floor(P.it*2.6)%8;
 if(P.alive&&P.iv>0&&Math.floor(P.iv*24)%2)px.globalAlpha=.55;const pd=dirV(P.ang);spr(s,pd,f,X,Y,P.hurt>.22);px.globalAlpha=1;P.dr={s,d:pd,f,X,Y,fn:frameNo}
}
const list=[];
function drawPart(p){const v=vw(p.x,p.y),X=Math.round((v[0]-v[1])*16),Y=Math.round((v[0]+v[1])*8-p.z-gz(p.x,p.y));
 if(p.pf){const fr=SPR[p.pf],im=fr[Math.min(4,Math.floor((1-p.l/p.L)*5))];px.drawImage(im,X-(im.width>>1),Y-(im.height>>1))}else{px.fillStyle=p.col;px.fillRect(X,Y,p.s,p.s)}}
function covered(L){const i=L.indexOf(P);if(i<0)return false;const[X,Y]=scr(P),a0=X-7,a1=X+7,b0=Y-30,b1=Y;
 for(let k=i+1;k<L.length;k++){const o=L[k];let s=null,d=0,f=0;
  if(o.dino&&!o.dying){if(o.sp.fly)continue;s=SPR[o.k];d=o.dd??0;f=o.df??0}else if(o.k==='rock'&&o.amt>0){s=sset(o.rs||'rock')[o.v%3];f=o.amt>=4?0:o.amt>=2?1:2}else if(o.k==='bush'){s=SPR.bush[o.v%3]}else if(o.k==='spike'){s=SPR.spike;d=((o.d||0)+rot*2)%8}else if(o.k==='gate'){s=SPR.gate;d=((o.d||0)+rot*2)%8}else if(o.k==='fire'){s=SPR.fire}
  if(!s)continue;const[ox,oy]=scr(o),q=s.bb[d][f];if(ox+q[2]>=a0&&ox+q[0]<=a1&&oy+q[3]>=b0&&oy+q[1]<=b1)return true}return false}
/* ====