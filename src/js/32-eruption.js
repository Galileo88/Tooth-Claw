/* ================= the volcano erupts =================
   Now and then (first about day 10, then every 12 to 15 days) the volcano goes off. Only its own island knows it: ash,
   grey sky, shaking and rocks stop at the shore, bar a little ash and a faint tremor over the sea round it (eruHere). The
   rest of the map goes on as ever. All of it hangs on one number, ERU.at (when it starts, in days), so sleeping, saving and
   co-op need no clocks of their own. On the island:
     the day before   the sky greys over and a light ash falls
     ERU_L seconds    it erupts: the ground shakes, fire and rock pour out of the crater, burning rocks come down round every
                      player on the island (thicker near the volcano), lava runs down the mountain and out over the ground
     half a day after the ash thins out and the sky clears; the lava glows for about a day, then it's black rock till the
                      next time
   A falling rock shows where it's coming down (its shadow, wide and faint, drawing in and darkening) for ERU_T seconds. It hurts whoever is
   still there, wild animals too (never a pet), and may set a tree or the grass alight for a while; fire doesn't spread. Rocks
   can hit a camp: one thing each, ERU_CAMP at most in one eruption; what was in it is left in a bundle. Beds are spared.
   Lava doesn't care what's in its way: anything built there burns, with all that's in it, and pets can burn too. (The day
   before is the time to pack up.) Only a bundle on the ground comes through it, to be picked up once it has cooled
   The host decides (when, where each rock lands, the lava's way: ERU, sent as 'eru' and 'ebl'); every game draws it and
   looks after its own player */
const ERU={at:null,l0:null,fl:[],cp:0},ERU_L=240,ERU_T=2.4,ERU_R=.85,ERU_DMG=20,ERU_CAMP=2,ERU_FIRE=30;
/* what's going on right now, in this game only: rocks coming down, fires, scorched spots, the camp hits still to come */
const ERS={rk:[],fire:[],spot:[],hits:[],a:null,q:0,qk:0,qt:3,rt:{},wt:20,ft:0,nt:0,mt:-9,mk:'',rc:[],sg:null,se:null};
const absD=()=>dayN+clk/CYCLE;
/* seconds since it started (before: negative) */
const eruA=()=>ERU.at==null?-1e9:(absD()-ERU.at)*CYCLE;
const eruOn=()=>{const a=eruA();return a>=0&&a<ERU_L},eruNear=()=>{const a=eruA();return a>-CYCLE&&a<CYCLE*.5+ERU_L};
/* how much of it reaches a place, 0-1: all of it on the volcano's island, from a few tiles in; under half at the shore;
   less and less over the sea, none 26 tiles out */
const ashK=(x,y)=>{const d=islDist(ISD.v,x,y);return d<=0?Math.min(1,.4-d*.12):d>=26?0:.4*(1-d/26)*(1-d/26)},eruHere=()=>P?ashK(P.x,P.y):0,eruIsl=p=>islDist(ISD.v,p.x,p.y)<=.5;
/* how grey the sky is where you are */
const eruGrey=()=>{const s=eruSky();return s?s*eruHere():0};
/* on the volcano's island: how much ash is in the air, and how grey the sky is, 0-1 */
function eruDust(a=eruA()){if(a<-CYCLE||state==='title')return 0;if(a<0)return .3*Math.min(1,(a+CYCLE)/90);if(a<ERU_L)return Math.min(1,.3+a/25);return Math.max(0,.9*(1-(a-ERU_L)/(CYCLE*.5)))}
function eruSky(a=eruA()){if(a<-CYCLE||state==='title')return 0;if(a<0)return .8*Math.min(1,(a+CYCLE)/90);if(a<ERU_L)return .8+.2*Math.min(1,a/20);return Math.max(0,Math.min(1,1.25*(1-(a-ERU_L)/(CYCLE*.5))))}
/* how far the lava has cooled: 0 while it runs, 1 black and cold about a day later */
const eruCool=()=>ERU.l0==null?1:Math.max(0,Math.min(1,((absD()-ERU.l0)*CYCLE-ERU_L)/CYCLE));
/* a day to start on: in the afternoon or the evening, so it's seen by day and glows into the night */
const eruPlan=d=>Math.floor(d)+phaseClk(.36+R()*.26)/CYCLE;
function eruSend(){mtrSend({t:'eru',at:ERU.at,l0:ERU.l0,fl:ERU.fl})}
const eruSet=o=>{ERU.at=o&&typeof o.at==='number'?o.at:null;ERU.l0=o&&typeof o.l0==='number'?o.l0:null;ERU.fl=o&&Array.isArray(o.fl)?o.fl:[];ERU.cp=o&&o.cp?1:0};
function eruReset(o){eruSet(o);Object.assign(ERS,{rk:[],fire:[],spot:[],hits:[],a:null,q:0,qk:0,qt:3,rt:{},wt:20,ft:0,nt:0,mk:'',rc:[],sg:null,se:null})}
/* ---------- the camps ---------- */
/* what a rock can break. Not campfires, farmland or beds */
const ERB={basket:1,rack:1,dry:1,furnace:1,trap:1,rain:1,bench:1,seat:1,cairn:1,nbox:1,fwp:1};
const eruBuilt=p=>!!(ERB[p.k]||WALL[p.k]),eruMade=p=>eruBuilt(p)||p.k==='lean'||p.k==='fire'||p.k==='farm'||p.k==='torch'||p.k==='bundle'||p.k==='raft';
/* the things built on the island, in camps (each within 12 tiles of its first), and which of them this eruption will hit, and when */
function eruCamps(){const C=[];for(const p of props){if(p._i!=null||p.gone||!eruBuilt(p)||!eruIsl(p))continue;const c=C.find(c=>Math.hypot(c.x-p.x,c.y-p.y)<12);if(c)c.L.push(p);else C.push({x:p.x,y:p.y,L:[p]})}
 const H=[];for(const c of C){const r=R();for(let n=r<.3?0:r<.8?1:ERU_CAMP;n>0&&c.L.length;n--)H.push({t:20+R()*(ERU_L-40),p:c.L.splice(Math.floor(R()*c.L.length),1)[0]})}
 return H.sort((a,b)=>a.t-b.t)}
/* everything in it, and half of what it was made of */
function eruLeft(p){const b={},put=(k,n)=>{if(n>0)b['b_'+k]=(b['b_'+k]||0)+n},kit=p.tent?'ktent':'k'+p.k;
 for(const[k,n]of Object.entries(kitContents(p)))if(k!==kit)put(k,n);
 for(const[k,n]of Object.entries(stationInputs(p)||{}))put(k,n);
 if(p.k==='dry')for(const[k,f]of Object.entries(dryField))put(k,p[f]|0);if(p.k==='rack')put('leather',p.lth|0);if(p.k==='furnace')put('ingot',p.ready|0);
 if(p.k==='basket')for(const e of getBox(p)){if(!e)continue;
  if(e.id==='flask'){b.t_flask=(b.t_flask||0)+(e.n||1);b.fw=(b.fw||0)+(e.u||0)}
  else if(B_TOOLS.includes(e.id)){b['t_'+e.id]=(b['t_'+e.id]||0)+(e.n||1);if(e.u!=null)b['u_'+e.id]=Math.max(b['u_'+e.id]||0,e.u)}
  else if(e.id==='raft'||e.id==='gcanoe')b['t_'+e.id]=(b['t_'+e.id]||0)+(e.n||1);
  else if(e.id!=='map'){put(e.id,e.n||1);movePacked(e.id,e,b,e.n||1)}}
 const rec=REC.find(r=>r.id===p.k);if(rec&&rec.c)for(const[k,n]of Object.entries(rec.c))if(k!=='water')put(k,Math.floor(n/2));
 return b}
function eruTell(p,s,far){for(const q of PL.length?PL:[P]){const m=Math.hypot(q.x-p.x,q.y-p.y)<26?s:far;if(!m)continue;if(!q.remote)toast(m);else NET.conns.find(w=>w.rp===q)?.send({t:'tell',s:m})}}
function eruBreak(p){if(!p||p.gone||!hasProp(p)||NDEL.has(p)||stationOwner(p))return false;const nm=(REC.find(r=>r.id===p.k)?.n||'wall').toLowerCase(),far='A falling rock has hit one of your camps';
 if(WALL[p.k]){svTouch(p);p.hp-=80;p.sh=.3;if(p.hp<=0){p.gone=1;NAV.t=0;eruTell(p,`A falling rock knocked down your ${nm}`,far)}else{netDirty(p);eruTell(p,`A falling rock hit your ${nm}`)}return true}
 const b=eruLeft(p),x=p.x,y=p.y;if(BOX===p)closeBag();if(CFIRE===p&&state==='craft')closeCraft();if(P.sit===p)P.sit=null;delProp(p);
 if(Object.keys(b).length)addProp(Object.assign({k:'bundle',x,y,ang:R()*TAU,v:0,sh:0,rg:0},b));
 eruTell({x,y},`A falling rock smashed your ${nm}! What was left is in a bundle`,far);return true}
/* ---------- the lava's way ----------
   Two or three streams from the rim, down the mountain and on over the flat ground round it, wandering, over anything built
   there (landmarks are left alone); they end where they spread out, or at the sea. Each is a list of [x, y, half-width] */
function eruFlows(){const V=VOLC,F=[];if(!V)return F;const made=(x,y,m)=>near2p(x,y,m).some(p=>p.k==='tablet'||p.k==='lmblk'),
  free=(x,y)=>land(x,y)&&Math.abs(cliffH(x,y))<3&&!lmq(x,y)&&!made(x,y,2.6);
 /* over the low parts of the rim only (it doesn't run uphill to get out), well apart */
 const low=eruBrim(),from=[],want=2+(R()<.6?1:0);for(let i=0;i<want;i++){let best=null;
  for(let t=0;t<60;t++){let a=R()*TAU;if(V.rimH(a)>low+4+t*.25||from.some(b=>Math.abs(angD(a,b))<(t<40?.95:.6)))continue;const a1=a,L=[],n0=R()*99,out=9+R()*9;let d=V.rim*.6,ok=true;
   /* out of the lake, over the rim (widest where it pours over) and down the slope */
   for(;;){const r=d<=V.rim?d:V.rim+(d-V.rim)*V.lobe(a),x=V.x+Math.cos(a)*r,y=V.y+Math.sin(a)*r;L.push([x,y,d<V.rim?.95+.3*((d/V.rim-.6)/.4):.78+.47*Math.max(0,1-(d-V.rim)/2.2)+.1*vn(n0+5,d*.9)]);if(d>=V.rb)break;d+=.45;a+=(vn(n0,d*.5)-.5)*.13}
   /* and away over the ground */
   let[x,y]=L[L.length-1],h=a,go=0;for(;go<out;go+=.45){let tn=null;for(const k of[0,.35,-.35,.7,-.7,1.1,-1.1]){const g=h+(vn(n0+7,go*.35)-.5)*.5+k,u=x+Math.cos(g)*.45,v=y+Math.sin(g)*.45;if(Math.hypot(u-V.x,v-V.y)<Math.hypot(x-V.x,y-V.y)+.04)continue;/* never back up it */if(free(u,v)&&free(u+Math.cos(g)*.8,v+Math.sin(g)*.8)||!land(u,v)){tn=[g,u,v];break}}
    if(!tn)break;h=tn[0]*.6+h*.4;x=tn[1];y=tn[2];const e=go/out;L.push([x,y,.85+.3*Math.sin(e*2.6)+.25*vn(n0+3,go*.8)]);if(!land(x,y))break}
   if(L.length>1&&L[0])ok=!L.some(q=>made(q[0],q[1],q[2]+.9));if(!ok)continue;if(!best||go>best.go+(best.t<20?2:0))best={L,go,a:a1,t};if(best&&t>24&&best.go>5)break}
  if(best)from.push(best.a);if(best)F.push(best.L.map(q=>q.map(v=>Math.round(v*100)/100)))}
 return F}
/* things within m tiles of a point */
function near2p(x,y,m){const L=[],r=Math.ceil(m);for(let j=Math.floor(y)-r;j<=Math.floor(y)+r;j++)for(let i=Math.floor(x)-r;i<=Math.floor(x)+r;i++){if(i<0||j<0||i>=N||j>=N)continue;const Q=pg[j*N+i];if(Q)for(const p of Q)if(Math.hypot(p.x-x,p.y-y)<m)L.push(p)}return L}
/* how many points of stream i have run so far */
function eruHead(i){const L=ERU.fl[i];if(!L||ERU.l0==null)return 0;const a=(absD()-ERU.l0)*CYCLE,u=Math.max(0,Math.min(1,(a-9-i*8)/(ERU_L*.8)));return Math.floor(L.length*(1-(1-u)*(1-u)))}
/* the lake in the crater: it rises to the brim before anything runs over it, and sinks back once it's over. Its height
   (px), or null while it's down where it always is */
const eruBrim=()=>{const V=VOLC;if(V.top==null){let m=1e9;for(let i=0;i<48;i++)m=Math.min(m,V.rimH(i/48*TAU));V.top=m+1}return V.top};
function eruPool(){if(ERU.l0==null||!VOLC)return null;const a=(absD()-ERU.l0)*CYCLE,f=Math.min(a/9,a>ERU_L?1-(a-ERU_L)/50:1);return f<=0||a<0?null:VOLC.lvH+(eruBrim()-VOLC.lvH)*sm(Math.min(1,f))}
/* the hot lava at a point (its nearest place), or null */
function eruLava(x,y,m=0){if(!ERU.fl.length||!VOLC||eruCool()>.8||Math.hypot(x-VOLC.x,y-VOLC.y)>VOLC.rb+24)return null;
 for(let i=0;i<ERU.fl.length;i++){const L=ERU.fl[i],n=eruHead(i);for(let k=0;k<n;k++)if(Math.hypot(L[k][0]-x,L[k][1]-y)<L[k][2]*.92+m)return L[k]}return null}
/* ---------- rocks coming down ---------- */
/* where one lands near a player: often close to where they're standing, never on something built (camps have their own) */
function eruSpot(q){for(let t=0;t<20;t++){const a=R()*TAU,d=R()<.35?R()*2.4:2+Math.sqrt(R())*13,x=q.x+Math.cos(a)*d,y=q.y+Math.sin(a)*d;if(x<3||y<3||x>N-3||y>N-3)continue;
  if(land(x,y)&&!walk(x,y)||islDist(ISD.v,x,y)>9)continue;if(near2p(x,y,2).some(eruMade))continue;return[x,y]}return null}
/* one sent down (host): x, y, what it hits, whether it starts a fire (and in which tree) */
/* hurt by a rock or by lava: nobody's blow, so nothing turns on you for it. It runs from it; lava leaves no body */
function eruHurt(d,n,x,y,lava){if(!live(d))return;const ax=d.x-x,ay=d.y-y,q=Math.hypot(ax,ay)||1;d.hp-=n;d.hurt=.12;d.scared=Math.max(d.scared||0,2.5);d.fx=x;d.fy=y;d.fl={e:0,k:Math.min(1,.75/Math.max(.3,d.r)),x:ax/q,y:ay/q};burst(d.x,d.y,lava?'#ff8a2a':'#c8303a',5,(d.sp.hz||10)*.6,1,1);
 if(d.hp>0){voxCd(d,'H',.9,30);return}
 apexDied(d);d.dying=.001;d.wind=0;vox(d,'D',45);if(d.tame){ownTell(d,`${d.nm} was killed by the ${lava?'lava':'eruption'}`);if(d.sad){d.sad=0;d.mdk=null}logEv('tame '+d.k+' died in the eruption: '+d.nm)}
 if(lava)for(let i=0;i<5;i++)puff(d.x+(R()-.5)*d.r*2,d.y+(R()-.5)*d.r*2,'smoke',5);else mkCarc(d,null)}
/* a pet and the lava. Whatever it was doing (go: its usual move), it gets out of the way of hot lava first, by the
   shortest clear way (d.lvE while it does). Not by d.scared, as wild animals do: your compys are a little scared of your
   own campfire and torch, and mind you all the same. Returns a move, as tameMove */
const eruHot=d=>ERU.fl.length&&VOLC&&eruCool()<=.8&&Math.hypot(d.x-VOLC.x,d.y-VOLC.y)<VOLC.rb+26;
function eruPet(d,dt,go){const r=d.r+.4,l=eruHot(d)&&eruLava(d.x,d.y,r);if(!l){d.lvE=0;d.lvT=0;return go()}
 if((d.lvT=(d.lvT||0)-dt)<=0||!d.lvE){d.lvT=.35;d.lvA=Math.atan2(d.y-l[1],d.x-l[0]);const b=Math.min(d.r,.35);let bq=1e9,ba=0;
  /* clear of trunks and rocks if it can, or else just somewhere it can put its feet */
  for(const line of[1,0]){for(let i=0;i<16;i++){const a=d.lvA+(i%2?1:-1)*Math.ceil(i/2)*TAU/16;for(let q=.5;q<Math.min(bq,6);q+=.5){const x=d.x+Math.cos(a)*q,y=d.y+Math.sin(a)*q;if(!canStand(x,y,b)||line&&!clearLine(d.x,d.y,x,y,d.r*.85,false))break;if(!eruLava(x,y,r)){bq=q;ba=a;break}}}
   if(bq<1e9)break}
  if(bq<1e9)d.lvA=ba}
 d.lvE=1;d.dg=null;d.st='flee';return[Math.cos(d.lvA),Math.sin(d.lvA),d.sp.spd*1.1,null]}
/* the way a pet is about to step (after it has gone round trees and rocks): never into hot lava. It turns aside to go
   round it, or waits (null) */
function eruTurn(d,a){if(!eruHot(d))return a;const r=d.r+.5,at=(a,q)=>[d.x+Math.cos(a)*q,d.y+Math.sin(a)*q],hot=a=>[.4,.9].some(q=>eruLava(...at(a,q),r));if(!hot(a))return a;
 for(const k of[.5,-.5,1,-1,1.5,-1.5]){const b=a+k*(d.side||1);if(!hot(b)&&canStand(...at(b,.7),Math.min(d.r,.35)))return b}return null}
/* the lava has reached something built: it goes up, with everything in it */
function eruBurn(p){if(p.gone||!hasProp(p)||NDEL.has(p))return;const nm=(p.tent?'tent':(REC.find(r=>r.id===p.k)?.n||{farm:'farmland',lean:'lean-to',torch:'torch'}[p.k]||'wall')).toLowerCase(),x=p.x,y=p.y;
 if(BOX===p)closeBag();if(CFIRE===p&&state==='craft')closeCraft();if(P.sit===p)P.sit=null;if(NM&&NM.p===p)nameDone(0);
 const f=[nr2(x),nr2(y),0];ERS.fire.push({x,y,tr:0,l:ERU_FIRE*.5,ph:R()*9,p:null});mtrSend({t:'efi',f});delProp(p);if(p.k!=='farm'&&p.k!=='torch')eruTell({x,y},`The lava burned your ${nm}`,'Lava has burned something at one of your camps')}
function eruThrow(x,y,hit){const wet=!land(x,y),tr=wet||hit?null:near2p(x,y,1.3).find(p=>(p.k==='tree'&&p.ts!=='anc'||p.k==='palm')&&p.hp>0&&p!==LIFEP),b=tile(Math.floor(x),Math.floor(y)),
  f=tr?[tr.x,tr.y,1]:!wet&&!hit&&(b===2||b===3||b===5||b===15)&&R()<.3?[x,y,0]:null,m={t:'ebl',x:nr2(x),y:nr2(y),d:nr2(VOLC?Math.atan2(y-VOLC.y,x-VOLC.x)+(R()-.5)*.28:R()*TAU)/* (the way it's flying: out from the crater) */,s:nr2(.8+R()*.5),f:f&&f.map(nr2)};
 mtrSend(m);eruFall(m);const k=ERS.rk[ERS.rk.length-1];k.host=1;k.hit=hit||null;k.tree=tr||null}
function eruFall(m){const k={x:m.x,y:m.y,d:m.d,s:m.s||1,f:m.f||null,t:0,g:gz(m.x,m.y),w:!land(m.x,m.y),sp:R()*9},V=VOLC,D=V?Math.hypot(m.x-V.x,m.y-V.y):0,h=Math.sin(m.x*12.99+m.y*78.23)*43758.55,q=h-Math.floor(h);
 /* where its flight starts (ox, oy from where it lands; its height is eruPos's). Near the volcano that's the crater itself (lob);
    further off you see the last of a longer flight, and the further it's come the faster it's going along. No two quite alike (q) */
 if(V&&D>2&&D<ERU_LOB){const a=q*TAU;k.ox=V.x+Math.cos(a)*V.rim*.3-m.x;k.oy=V.y+Math.sin(a)*V.rim*.3-m.y;k.z0=V.lvH+4-k.g;k.up=70+q*40}
 else{const l=ERU_T*(V?Math.max(2.2,Math.min(4.6,D/5)):2.4)*(.86+.28*q);k.ox=-Math.cos(m.d)*l;k.oy=-Math.sin(m.d)*l;k.z0=240+q*40;k.up=0}/* (just above the top of the screen, so most of its fall is seen) */
 ERS.rk.push(k)}
const ERU_LOB=15;
/* where it is u of the way through (0-1), as anything thrown flies (Tavis: they came down straight slants, from anywhere): along at
   a steady speed, and only down faster and faster */
const eruPos=(k,t=k.t)=>{const u=Math.max(0,Math.min(1,t/ERU_T)),v=1-u;return[k.x+k.ox*v,k.y+k.oy*v,k.g+(k.up?k.z0*v+4*k.up*u*v:k.z0*v*(1+.8*u))]};
function eruLand(k){const x=k.x,y=k.y,dd=Math.hypot(x-P.x,y-P.y);
 if(k.w){for(let i=0;i<34;i++){const a=R()*TAU,v=R()*1.4;parts.push({x,y,z:1,vx:Math.cos(a)*v,vy:Math.sin(a)*v,vz:60+R()*110,g:220,l:.7+R()*.5,col:R()<.6?'#f2fdff':'#b4e6f2',s:R()<.5?2:1,pt:1})}for(let i=0;i<5;i++)parts.push({x:x+(R()-.5),y:y+(R()-.5),z:4,vx:0,vy:0,vz:16+R()*10,g:0,l:1.6,L:2,pf:'steam',pt:1});if(dd<30)nSndAt('meteor_cool',x,y,25,.5)}
 else{for(let i=0;i<18;i++){const a=i/18*TAU,v=2+R();parts.push({x,y,z:1,vx:Math.cos(a)*v,vy:Math.sin(a)*v,vz:6+R()*10,g:40,l:.35+R()*.25,col:R()<.5?'#6a5f58':'#8f8378',s:R()<.4?2:1,pt:1})}
  for(let i=0;i<14;i++){const a=R()*TAU,v=.6+R()*2;MTP.push({x,y,za:k.g+2,vx:Math.cos(a)*v,vy:Math.sin(a)*v,vz:40+R()*80,g:150,l:.35+R()*.4,L:.8,s:1,sp:1})}
  for(let i=0;i<3;i++)puff(x+(R()-.5)*.7,y+(R()-.5)*.7,'smoke',3);ERS.spot.push({x,y,l:60})}
 MSH.fl.push({x,y,l:.5,L:.5,r:130});if(dd<9)shake=Math.max(shake,.1+.3*(1-dd/9));if(dd<34)nSndAt('meteor_hit',x,y,34,.55);
 if(k.f)ERS.fire.push({x:k.f[0],y:k.f[1],tr:k.f[2],l:ERU_FIRE,ph:R()*9,p:k.tree||null});
 eruStrike(x,y);
 if(!k.host)return;
 for(const d of dinos)if(live(d)&&!d.tame&&!d.mir&&!d.sp.aq&&!d.sp.fly&&!d.apex&&Math.hypot(d.x-x,d.y-y)<ERU_R+d.r)eruHurt(d,ERU_DMG,x,y,0);
 if(k.hit)eruBreak(k.hit);else if(!k.w&&R()<.35)eruStone(x,y)}
/* what's left of one: stones lying on the ground like any others, to pick up by hand (Tavis: they used to float, and jump into the
   pack). er (1, or 2 for one that isn't counted): picked up, they're gone, not back in the morning as the island's own are. Past ERU_ST of them, the oldest
   that nobody is near goes, so they don't pile up from one eruption to the next */
const ERU_ST=40;
function eruStone(x,y){for(let t=0;t<9;t++){const a=t*2.4,q=t?.45+t*.08:0,u=x+Math.cos(a)*q,v=y+Math.sin(a)*q;if(!walk(u,v)||rampZone(u,v)||eruLava(u,v,.3)||looseBlocked({x:u,y:v}))continue;
  const L=props.filter(p=>p.er===1&&p.k==='stones');/* (a geyser's er is its own: 23) */if(L.length>=ERU_ST){const o=L.find(p=>PL.every(q=>Math.hypot(p.x-q.x,p.y-q.y)>22));if(!o)return null;delProp(o)}
  const p={k:'stones',x:u,y:v,v:R()*3|0,ang:R()*TAU,sh:0,rg:0,er:1};addProp(p);return p}return null}
/* it landed at x,y: are you still there? */
function eruStrike(x,y){if(WPEACE()||P.remote||!P.alive||P.fly||state!=='play'||P.iv>0||P.slp>0||P.wake>0||Math.hypot(P.x-x,P.y-y)>ERU_R+P.r)return false;
 const n=ERU_DMG*DIFK[WSET.dmg]*helmetFactor(P.helm);flash=1;shake=Math.max(shake,.6);rumble(.9,.6,260);pHurtSnd();burst(P.x,P.y,'#e03a3a',8,14,1,1);ftext(P.x,P.y,'Hit!','#ffb08a',26);
 if(P.mnt)throwOff(x,y,0);P.iv=.8;P.hurt=.3;hurtP(n,'rock');return true}
/* ---------- burning you: a fire's or the lava's touch, as a vent's ---------- */
function eruTouch(){if(WPEACE()||!P.alive||P.fly||state!=='play'||P.burnT>0||P.climb||P.fall||P.jz>0)return;let q=null,n=0,c='',w='';const l=eruLava(P.x,P.y);
 if(l){q={x:l[0],y:l[1]};n=10;c='lava'}else for(const f of ERS.fire)if(Math.hypot(f.x-P.x,f.y-P.y)<(f.tr?.55:.45)+P.r){q=f;n=5;c='efire';break}
 if(!q)return;let ax=P.x-q.x,ay=P.y-q.y,d=Math.hypot(ax,ay);if(d<.05){ax=-(P.fx||1);ay=-(P.fy||0);d=Math.hypot(ax,ay)||1}
 P.burnT=.7;P.hurt=.3;flash=Math.max(flash,.7);pHurtSnd();rumble(.5,.4,160);burst(P.x,P.y,'#ff8a2a',8,12,1,1);ftext(P.x,P.y,'Burned!','#ff9a5a');const k=c==='lava'?1.7:.9;P.kbx=ax/d*k;P.kby=ay/d*k;P.kbt=.22;
 if(P.mnt){const m=mountOf(P);if(m)petAsk(m,{hurt:n})}else hurtP(n*DIFK[WSET.dmg],c)}
/* ---------- sound and shaking ---------- */
/* a long low rumble: distant thunder, slowed right down with only its depths left */
function eruRumble(v){if(!AC||muted||!SVOL.fx)return;const k=sPick('uthf',UX.thunderFar);sBuf(k).then(buf=>{if(!buf||!AC||muted)return;try{const s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();s.buffer=buf;s.playbackRate.value=.42+Math.random()*.12;f.type='lowpass';f.frequency.value=420;g.gain.value=v;s.connect(f);f.connect(g);g.connect(bus('amb'));s.start()}catch(e){}}).catch(()=>{})}
/* how strongly it's felt where you are: 1 on the island, faint over the sea near it, nothing beyond */
const eruFelt=()=>eruHere();
function eruQuake(k,s){if(k<.03)return;ERS.q=s;ERS.qk=k;eruRumble(Math.min(1.5,.5+k*1.8));rumble(Math.min(1,k*1.6),k,s*700)}
/* Test World: where to stand to watch it (behind the mountain as the camera looks, the crater just below you on the
   screen), and one started there and then */
function eruView(){const V=VOLC;if(!V)return null;let b=null,bd=1e9;const r0=V.rb+10.5,X=V.x-r0*Math.SQRT1_2,Y=V.y-r0*Math.SQRT1_2;
 for(let j=Math.max(2,Math.floor(V.y-32));j<Math.min(N-2,V.y+32);j++)for(let i=Math.max(2,Math.floor(V.x-32));i<Math.min(N-2,V.x+32);i++){const x=i+.5,y=j+.5,d=Math.hypot(x-X,y-Y);if(d>=bd||!land(x,y)||!walk(x,y)||!canStand(x,y,.3)||near2p(x,y,1.2).some(p=>solidR(p)>0)||THERM.some(q=>Math.hypot(q.x-x,q.y-y)<2))continue;bd=d;b=[x,y]}
 return b}
function eruTest(){if(!P?.testWorld||!VOLC)return false;eruReset({at:absD()+2/CYCLE});return true}
/* ---------- every frame ---------- */
function eruBegin(){if(mtrHost()){ERU.l0=ERU.at;ERU.fl=eruFlows();ERS.rc=[];ERS.mk='';if(!ERU.cp){ERU.cp=1;ERS.hits=eruCamps()}eruSend()}}
function eruTick(dt){if(!P||!VOLC||state==='title'||state==='ending')return;const host=mtrHost();
 if(host&&ERU.at==null){ERU.at=eruPlan(Math.max(9,dayN+2)+R()*3);eruSend()}
 const a=eruA(),b=ERS.a;ERS.a=a;if(ERU.at==null)return;
 /* over and cooled: the next one */
 if(host&&a>CYCLE+ERU_L){ERU.at=eruPlan(ERU.at+12+R()*4);ERU.cp=0;ERS.a=null;eruSend();return}
 const passed=t=>b!=null&&b<t&&a>=t,slept=b!=null&&a-b>30;
 /* you're told once, when you're on the island (or as you land on it) */
 const on=eruIsl(P)&&P.alive;if(on&&a>-CYCLE&&a<0&&ERS.sg!==ERU.at){ERS.sg=ERU.at;toast('The sky has gone grey, and ash is drifting down')}
 if(passed(0)||a>=0&&a<ERU_L&&host&&ERU.l0!==ERU.at){eruBegin();if(!slept)eruQuake(eruFelt(),4)}
 if(on&&!slept&&a>=0&&a<ERU_L-15&&ERS.se!==ERU.at){ERS.se=ERU.at;toast('The volcano is erupting! Watch out for falling rocks')}
 if(host&&ERS.hits.length){/* slept through it: what would have hit the camps has */if(slept||a>=ERU_L){for(const h of ERS.hits)eruBreak(h.p);ERS.hits=[]}
  else while(ERS.hits.length&&ERS.hits[0].t<=a){const h=ERS.hits.shift();if(hasProp(h.p)&&!h.p.gone)eruThrow(h.p.x,h.p.y,h.p)}}
 if(on&&slept&&b<ERU_L&&a>=ERU_L)toast('The volcano erupted while you slept');
 if(a>=0&&a<ERU_L){
  /* rocks, round everyone on the island: thick near the volcano, steady on the rest of it */
  if(host&&a>6&&a<ERU_L-4)for(const q of PL.length?PL:[P]){if(!q.alive||q.slp>0||!eruIsl(q))continue;const id=pidOf(q);if((ERS.rt[id]=(ERS.rt[id]??R()*2)-dt)>0)continue;const nr=Math.hypot(q.x-VOLC.x,q.y-VOLC.y)<VOLC.rb+34;ERS.rt[id]=nr?.6+R():1.7+R()*2.4;const s=eruSpot(q);if(s)eruThrow(s[0],s[1])}
  if(P.alive&&(ERS.qt-=dt)<=0){ERS.qt=6+R()*8;eruQuake(eruFelt()*(.35+R()*.45),1.2+R()*1.6)}}
 else if(a>-CYCLE&&a<0&&(ERS.wt-=dt)<=0){ERS.wt=70+R()*90;if(state==='play'&&eruHere()>.1)eruRumble((.3+.25*R())*eruHere())}/* now and then, far off, the day before */
 if(ERS.q>0){ERS.q-=dt;shake=Math.max(shake,ERS.qk*Math.min(1,ERS.q*1.5)*.6)}
 /* the rocks on their way */
 for(const k of ERS.rk){k.t+=dt;if(k.t<ERU_T){/* embers and smoke all along the way it came since the last frame, so they draw its curve behind it */
  for(let n=dt*110;n>0;n--)if(R()<n){const[x,y,za]=eruPos(k,k.t-R()*dt);MTP.push({x,y,za,vx:(R()-.5)*.35,vy:(R()-.5)*.35,vz:R()*10-6,g:14,l:.3+R()*.5,L:.8,s:1,bs:R()<.5?3:2,sp:1,st:1})}
  for(let n=dt*32;n>0;n--)if(R()<n){const[x,y,za]=eruPos(k,k.t-R()*dt);parts.push({x,y,z:za-gz(x,y),vx:0,vy:0,vz:5,g:0,l:1.2,L:1.2,pf:'smoke',pt:1})}}else{k.done=1;eruLand(k)}}
 if(ERS.rk.some(k=>k.done))ERS.rk=ERS.rk.filter(k=>!k.done);
 /* fires burn down; a tree that burnt is a stump till it grows back, three days or so on */
 for(const f of ERS.fire){f.l-=dt;if(Math.hypot(f.x-P.x,f.y-P.y)<40){if(R()<dt*7)parts.push({x:f.x+(R()-.5)*.4,y:f.y+(R()-.5)*.4,z:f.tr?14+R()*16:6,vx:(R()-.5)*.25,vy:(R()-.5)*.25,vz:14+R()*14,g:-6,l:.7+R()*.7,col:R()<.5?'#ffd24a':'#ff7a26',s:1,pt:1});if(R()<dt*3)puff(f.x,f.y,'smoke',f.tr?34:12)}
  if(f.l<=0&&f.p&&host&&hasProp(f.p)&&f.p.hp>0){const p=f.p;svTouch(p);p.hp=0;p.rg=3*CYCLE*(.8+R()*.5);if(p.k==='palm')p.co=0;fell(p);netDirty(p)}}
 if(ERS.fire.some(f=>f.l<=0))ERS.fire=ERS.fire.filter(f=>f.l>0);
 for(const s of ERS.spot)s.l-=dt;if(ERS.spot.length)ERS.spot=ERS.spot.filter(s=>s.l>0);
 /* the crater: fire and glowing rock thrown up, falling back down the slopes */
 const vd=Math.hypot(VOLC.x-P.x,VOLC.y-P.y);if(a>=0&&a<ERU_L&&vd<70){const V=VOLC,k=Math.min(1,a/4)*Math.min(1,(ERU_L-a)/12)*(.6+.4*Math.sin(now*1.7)*Math.sin(now*.63+1));
  /* ash, dark and fast, in place of its everyday smoke */
  for(let n=dt*18*k;n>0;n--)if(R()<n){const c=R()*TAU,l=4.5+R()*3;parts.push({x:V.x+Math.cos(c)*V.rim*.3*R(),y:V.y+Math.sin(c)*V.rim*.3*R(),z:V.lvH+10,vx:Math.cos(c)*(.2+R()*.5)+Math.cos(WX.wd)*.4,vy:Math.sin(c)*(.2+R()*.5)+Math.sin(WX.wd)*.4,vz:85+R()*45,g:6,lf:R()*9,l,L:l,pf:'ash',pv:Math.floor(R()*SMK_N),ox:Math.cos(c),oy:Math.sin(c),pt:1})}
  MSH.fl.push({x:V.x,y:V.y,l:.12,L:.12,r:190+60*R()});
  let n=dt*300*k;while(n>0){if(R()<n){const c=R()*TAU,v=.15+R()*R()*3.6;MTP.push({x:V.x+Math.cos(c)*V.rim*.3*R(),y:V.y+Math.sin(c)*V.rim*.3*R(),za:(eruPool()??V.lvH)+4,vx:Math.cos(c)*v,vy:Math.sin(c)*v,vz:120+R()*230,g:170,l:1.3+R()*1.5,L:2.8,s:1,bs:R()<.25?3:2,sp:1,st:1})}n--}}
 /* lava: trees it reaches catch fire, anything built burns up, and so does any animal, pets too, that it catches (they run) */
 if((ERS.ft-=dt)<=0){ERS.ft=.5;if(host&&ERU.fl.length&&eruCool()<.8){if(a>=0&&a<ERU_L)for(let i=0;i<ERU.fl.length;i++){const n=eruHead(i);for(let k=Math.max(0,n-3);k<n;k++){const q=ERU.fl[i][k];for(const p of near2p(q[0],q[1],q[2]+.5))if((p.k==='tree'&&p.ts!=='anc'||p.k==='palm')&&p.hp>0&&p!==LIFEP&&!ERS.fire.some(f=>f.p===p)){const f=[nr2(p.x),nr2(p.y),1];ERS.fire.push({x:p.x,y:p.y,tr:1,l:ERU_FIRE*.6,ph:R()*9,p});mtrSend({t:'efi',f})}}}
   /* (at the front twice a second; all along it every five) */const all=!(ERS.nt=(ERS.nt+1)%10);for(let i=0;i<ERU.fl.length;i++){const n=eruHead(i);for(let k=all?0:Math.max(0,n-3);k<n;k++){const q=ERU.fl[i][k];for(const p of near2p(q[0],q[1],q[2]+.35))if(eruMade(p)&&p.k!=='bundle'&&p.k!=='raft')eruBurn(p)}}
   for(const d of dinos)if(live(d)&&!d.mir&&!d.sp.fly&&!d.sp.aq&&Math.hypot(d.x-VOLC.x,d.y-VOLC.y)<VOLC.rb+24){const q=eruLava(d.x,d.y,d.r+.5);if(q){d.scared=Math.max(d.scared||0,1.6);d.fx=q[0];d.fy=q[1];if(!ridden(d)&&eruLava(d.x,d.y)){eruHurt(d,6,q[0],q[1],1);const x=d.x-q[0],y=d.y-q[1],l=Math.hypot(x,y)||1;nudge(d,x/l*.35,y/l*.35)}}}}}
 eruTouch()}
/* ---------- drawing ---------- */
/* ash: as the snow falls (15 wxParts), finer, greyer and slower. Thin over the sea as you near the island, thick on it
   (ashK, each fleck by where it is, as the snow). eruAshN: how many flecks there are to look after */
const ASHC=[[.62,.6,.58],[.36,.34,.33],[.8,.78,.75]],ASHP=[];
const eruAshN=()=>islDist(ISD.v,P.x,P.y)<58?Math.round(eruDust()*620*pbW*pbH/(400*300)):0;
function eruAsh(dt,PI2,MZ){const n=eruAshN(),nl=1-.45*dark(),wx=Math.cos(WX.wd)*(.5+WX.wind*2),wy=Math.sin(WX.wd)*(.5+WX.wind*2),mk0=t=>{const p=wxSpot(t);if(p){p.ph=R()*TAU;p.b=R()<.16;p.c=ASHC[Math.floor(R()*3)];p.q=R();p.o=p.q<ashK(p.x,p.y)}return p};
 for(let q=0;ASHP.length<n&&q<12;){const p=mk0(false);if(p)ASHP.push(p);else q++}if(ASHP.length>n)ASHP.length=n;
 for(let i=0;i<ASHP.length;i++){const f=ASHP[i];f.h-=(13+12*f.v)*dt;f.x+=(wx*.5+Math.sin(now+f.ph)*.3)*dt;f.y+=(wy*.5+Math.cos(now*.8+f.ph)*.3)*dt;
  if(f.h<=f.g){const p=mk0(true);if(p)ASHP[i]=p;continue}
  if((frameNo+i)%8===0){f.g=gz(f.x,f.y);const[X]=prj(f.x,f.y,f.h);if(X<-16||X>pbW+16){const p=mk0(true);if(p)ASHP[i]=p;continue}f.o=f.q<ashK(f.x,f.y)}
  if(!f.o)continue;
  const W=wpt(f.x,f.y,f.h),[X,Y]=prjW(W),s=f.b?2:1;PI2.push(Math.round(X),Math.round(Y),s,s,-(dot3(R3.b,W)+MZ),-1,0,0,f.c[0],f.c[1],f.c[2],.8*nl)}}
/* the rocks, the shadow each is coming down on, the fires, and the marks they leave */
/* what a rock leaves: not a round shadow but a burst of char, a ragged middle with streaks thrown out from it, no two alike,
   and embers in it that die down in a few seconds. Gone after a minute */
function eruChar(s){const h=i=>{const v=Math.sin(s.x*127.1+s.y*311.7+i*74.7)*43758.5453;return v-Math.floor(v)},k=Math.min(1,s.l/20),age=60-s.l,at=(a,q)=>{const x=s.x+Math.cos(a)*q/TU,y=s.y+Math.sin(a)*q/TU;return wpt(x,y,gz(x,y))},a0=h(0)*TAU;
 const put=(a,q,r,al,thin=1,c=.055)=>{const W=at(a,q);DSC.push(W[0],W[1]+.55,W[2],r,c*1.25,c,c*.9,al*k,thin,a,0,0)};
 put(a0,0,5.4+h(1)*1.2,.6);for(let i=0;i<6;i++)put(a0+i*1.05+h(i+2)*.6,4.4+h(i+6)*2.4,2.4+h(i+10)*2,.42);
 for(let i=0;i<9;i++){const a=a0+(i+h(i+20)*.7)*TAU/9,l=1.8+h(i+30)*h(i+31)*4;put(a,6+l,l,.42,.42+.3*h(i+40));if(h(i+50)<.75)put(a+.15,8+l*2+h(i+60)*4,.8+h(i+70)*.8,.5)}
 const e=1-age/9;if(e>0)for(let i=0;i<7;i++){const f=e*(.75+.25*Math.sin(now*7+i*2.1))-h(i+80)*.35;if(f<=0)continue;const W=at(a0+i*2.4,h(i+90)*8);DSC.push(W[0],W[1]+.6,W[2],.8+h(i+100)*.7,1,.3+.45*f,.08+.2*f*f,Math.min(1,f*1.6),1,0,0,0)}}
const eruShade=k=>{const u=Math.min(1,k.t/ERU_T),h=(1-u)*(1+.65*u);return[ERU_R*TU*(1+1.7*h),.03,.02,.03,.56-.4*h]};
function eruDraw(){if(!ERS.rk.length&&!ERS.fire.length&&!ERS.spot.length)return;const see=(x,y)=>Math.hypot(x-R3.fx,y-R3.fy)<R3.vr+4;
 for(const s of ERS.spot)if(see(s.x,s.y))eruChar(s);
 for(const k of ERS.rk){if(!see(k.x,k.y))continue;const u=Math.min(1,k.t/ERU_T),W=wpt(k.x,k.y,k.g);/* its shadow: wide and faint while it's high up, drawing in and darkening as it comes down, to just the ground it will hurt you on as it lands. A clean edge, so you can see when you're clear */
  const[x,y,za]=eruPos(k);DSC.push(W[0],W[1]+.7,W[2],...eruShade(k),1,0,0,0);
  if(MD.erock){SCL=k.s;MROT=m3(Ry(k.sp+k.t*3),Rz(k.sp*2+k.t*5));pushM(MD.erock,0,-1,0,wpt(x,y,za+4),0);MROT=null;SCL=1}}
 for(const f of ERS.fire)if(see(f.x,f.y)){const g=gz(f.x,f.y),k=f.l<4?2:f.l<9?1:0;if(f.tr){flameAt(wpt(f.x,f.y,g+20),k,f.ph,14);flameAt(wpt(f.x+.35,f.y-.2,g+11),Math.max(1,k),f.ph+2,14);flameAt(wpt(f.x-.3,f.y+.25,g+3),Math.max(1,k),f.ph+5,10)}else{flameAt(wpt(f.x,f.y,g+1),Math.max(1,k),f.ph);flameAt(wpt(f.x+.35,f.y+.2,g+1),2,f.ph+3)}}}
/* what of it lights the night: fires, rocks as they near the ground, the running lava */
function eruLights(L){for(const f of ERS.fire)L.push({x:f.x,y:f.y,up:f.tr?16:6,r:(f.tr?84:54)*Math.min(1,.3+f.l/8)});
 for(const k of ERS.rk){const u=k.t/ERU_T;if(u>.35)L.push({x:k.x,y:k.y,up:0,r:26+64*u*u})}
 const c=eruCool();if(ERU.fl.length&&c<.9&&VOLC&&Math.hypot(VOLC.x-R3.fx,VOLC.y-R3.fy)<R3.vr+VOLC.rb+22)for(let i=0;i<ERU.fl.length;i++){const n=eruHead(i);for(let k=0;k<n;k+=5){const q=ERU.fl[i][k];if(Math.hypot(q[0]-R3.fx,q[1]-R3.fy)<R3.vr+3)L.push({x:q[0],y:q[1],up:eruH(q[0],q[1])-gz(q[0],q[1])+3,r:(52+q[2]*22)*(1-c*.75)})}}}
/* the ground or the mountain's side under a point, px */
const eruH=(x,y)=>{const V=VOLC,g=gz(x,y);return Math.hypot(x-V.x,y-V.y)<V.rb*1.35?Math.max(g,volcXY(x,y)):g};
/* the lava itself: a skin laid over the slope and the ground, thick in the middle, of glowing patches between dark crust;
   built again as it runs on and as it cools (then all crust). Its pattern is painted by the cliffs' shader (FS_CF) */
function eruMesh(){const V=VOLC;if(!V||!PG.cf||!gl)return;const c=eruCool(),hd=ERU.fl.map((_,i)=>eruHead(i)),run=hd.some((n,i)=>n<ERU.fl[i].length),pl=eruPool(),mk=hd.join()+'|'+Math.floor(c*24)+'|'+(pl==null?'':Math.round(pl));
 if(mk===ERS.mk||now-ERS.mt<(run?.45:1)&&now>=ERS.mt)return;if(ERS.mk&&Math.hypot(V.x-P.x,V.y-P.y)>V.rb+60)return;ERS.mk=mk;ERS.mt=now;
 if(V.eb){gl.deleteBuffer(V.eb);gl.deleteVertexArray(V.ev);V.eb=V.ev=null}V.en=0;const D=[],LV=MI.lavaF;
 const tri=(a,b,d,m,q)=>{for(const p of[a,b,d])D.push(p[0],p[1],p[2],p[5],p[6],p[7],m,q,-1,-1)};
 const US=[-1,-.72,-.4,0,.4,.72,1],HS=[-1.5,1.6,2.8,3.3,2.8,1.6,-1.5];
 ERU.fl.forEach((L,fi)=>{const n=hd[fi];if(n<2)return;const RC=ERS.rc[fi]||(ERS.rc[fi]=[]),row=(k,f)=>{const ci=k*2+(f===.5?1:f===1?2:0),far=n-1-(k+f)>=2.5;if(far&&RC[ci])return RC[ci];/* only the tip is still changing: the rest is kept */const A=L[k],B=L[Math.min(n-1,k+1)],P0=L[Math.max(0,k-1)],x=A[0]+(B[0]-A[0])*f,y=A[1]+(B[1]-A[1])*f;let w=A[2]+(B[2]-A[2])*f;const e=n-1-(k+f);if(e<2.5)w*=Math.sqrt(Math.max(.08,e/2.5));/* a rounded tip */
   const dx=B[0]-P0[0],dy=B[1]-P0[1],l=Math.hypot(dx,dy)||1,nx=-dy/l,ny=dx/l;const Q=US.map((u,i)=>{const j=1+(.5*(vn(x*1.1+(u<0?7:31),y*1.1)-.5)+.34*(vn(x*3.3+(u<0?3:19),y*3.3)-.5))*Math.abs(u),X=x+nx*w*u*j,Y=y+ny*w*u*j;/* the slope there, rolling over toward the edges: smooth, so no facets show */const e2=.35,gx=(eruH(X+e2,Y)-eruH(X-e2,Y))*HU/(2*e2*TU),gy=(eruH(X,Y+e2)-eruH(X,Y-e2))*HU/(2*e2*TU),lx=-gx+nx*u*.55,ly=-gy+ny*u*.55,ln=Math.hypot(lx,1,ly);
    /* standing out from the ground, square to it: on the mountain's side by more, clear of the rock's own lumps */
    const sl=Math.hypot(gx,1,gy),st=Math.min(1,Math.hypot(gx,gy)*1.4),ed=i&&i<US.length-1,th=(ed?HS[i]*(.6+.8*vn(X*2.3,Y*2.3)):HS[i])*HU+st*(ed?.3:.05)*TU;
    return[X*TU-gx/sl*th,eruH(X,Y)*HU+th/sl,Y*TU-gy/sl*th,X,Y,lx/ln,1/ln,ly/ln]});if(far)RC[ci]=Q;return Q};
  let a=row(0,0);for(let k=0;k<n-1;k++)for(const f of[.5,1]){const b=row(k,f);for(let i=0;i<US.length-1;i++){/* how much of it is crust: more at the edges, none yet at the front, all of it once it's cold (the pattern itself: FS_CF) */
     const fr=(n-1-k)/9,q=Math.round(Math.min(120,Math.max(8,(i===0||i===US.length-2?56:i===1||i===US.length-3?46:39)-(fr<1&&c<.02?18*(1-fr):0)+c*62)));tri(a[i],a[i+1],b[i+1],LV,q);tri(a[i],b[i+1],b[i],LV,q)}a=b}});
 /* the risen lake, out to the crater's wall all round */
 if(pl!=null){const NA=36,ed=[];for(let i=0;i<NA;i++){const a=i/NA*TAU;let d=V.rim*.6;while(d<V.rim*1.01&&volcH(d,a)<pl)d+=V.rim*.02;ed.push(d+V.rim*.02)}
  const pt=(i,f)=>{const a=i/NA*TAU,d=ed[i%NA]*f;return[(V.x+Math.cos(a)*d)*TU,pl*HU,(V.y+Math.sin(a)*d)*TU,0,0,0,1,0]},FR=[0,.4,.75,1];
  for(let i=0;i<NA;i++)for(let k=0;k<3;k++){const q=[10,16,30][k];tri(pt(i,FR[k]),pt(i+1,FR[k]),pt(i+1,FR[k+1]),LV,q);tri(pt(i,FR[k]),pt(i+1,FR[k+1]),pt(i,FR[k+1]),LV,q)}}
 if(!D.length)return;const b=gl.createBuffer(),v=gl.createVertexArray();gl.bindVertexArray(v);gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(D),gl.STATIC_DRAW);
 for(const[nm,sz,of]of[['aP',3,0],['aN',3,3],['aI',4,6]]){const l=PG.cf.a[nm];if(l==null||l<0)continue;gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,sz,gl.FLOAT,false,40,of*4);gl.vertexAttribDivisor(l,0)}
 gl.bindVertexArray(null);V.eb=b;V.ev=v;V.en=D.length/10}
function eruLavaDraw(){const V=VOLC;if(V&&V.ev&&V.en){const u=PG.cf.u.uVo;if(u)gl.uniform4f(u,now%3000,0,1,0);gl.bindVertexArray(V.ev);gl.drawArrays(gl.TRIANGLES,0,V.en);if(u)gl.uniform4f(u,0,0,1,0)}}
/* a red glow over everything while it goes on, flickering, stronger near it */
function eruGlow(){if(!eruOn()||!VOLC)return;const a=eruA(),k=Math.min(1,a/6)*Math.min(1,(ERU_L-a)/15)*eruFelt()*(.75+.25*Math.sin(now*3.1)*Math.sin(now*1.3));px.fillStyle=`rgba(255,84,24,${(.05*k).toFixed(3)})`;px.fillRect(0,0,pbW,pbH)}
