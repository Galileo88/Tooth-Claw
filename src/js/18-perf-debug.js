------ performance readout (F3 or the ` key; #perf in the address works too): frame rate, where each frame's time
   goes, and the graphics card's share when the browser lets it be measured ---------- */
const PRF={on:/perf/.test(location.hash),iv:[],upd:0,wld:0,rnd:0,n:0,gs:0,gn:0,q:[],ext:undefined,tl:0};
/* the hitch log: every frame each part of the game is timed (cheap, always on). A frame that takes over 40 ms (a pause
   you can see) is written down with what was going on and what took the time; "outside game code" is time the browser
   spent elsewhere (memory clean-up, the graphics driver). F3 shows the latest, F4 saves the whole log as a text file */
const SEC={},HLOG=[],HLOG_MAX=400,T0=performance.now(),EVL=[];let HCNT=0,HID=false;
/* recent happenings, so a pause can be matched to what came just before it */
function logEv(s){EVL.push([performance.now(),s]);if(EVL.length>40)EVL.shift()}
document.addEventListener('visibilitychange',()=>{if(document.hidden)HID=true});
function timed(name,fn){return function(...a){const t=performance.now();try{return fn.apply(this,a)}finally{SEC[name]=(SEC[name]||0)+performance.now()-t}}}
function hitchCheck(gapMs,workMs){if(!(gapMs>40)||HID||!ready){HID=document.hidden;for(const k in SEC)SEC[k]=0;return}
 const top=Object.entries(SEC).filter(e=>e[1]>=.5).sort((a,b)=>b[1]-a[1]).slice(0,5).map(([k,v])=>k+' '+v.toFixed(1)).join(', ');
 const ln=`${((performance.now()-T0)/1000).toFixed(1).padStart(7)}s  pause ${gapMs.toFixed(0).padStart(4)} ms  game code ${workMs.toFixed(1)}  outside ${Math.max(0,gapMs-workMs).toFixed(1)}  [${state}${state==='play'&&P&&P.wake>0?' waking':''}]  ${top||'-'}`;
 const tn=performance.now(),ev=EVL.filter(e=>tn-e[0]<gapMs+3000).map(e=>e[1]+' '+((tn-e[0])/1000).toFixed(1)+'s ago').join('; ');
 HLOG.push(ln+(ev?'  after: '+ev:''));HCNT++;if(HLOG.length>HLOG_MAX)HLOG.shift();for(const k in SEC)SEC[k]=0}
function saveLog(){const env=`Terrasaura hitch log\nworld ${WSIZE} ${N}x${N} · ${LOOK} · screen ${innerWidth}x${innerHeight} @${devicePixelRatio} · ${navigator.userAgent}\n`+
  `GPU: ${(()=>{try{const e=gl.getExtension('WEBGL_debug_renderer_info');return e?gl.getParameter(e.UNMASKED_RENDERER_WEBGL):'unknown'}catch(_){return 'unknown'}})()}\n`+
  `pauses logged: ${HCNT} in ${((performance.now()-T0)/1000).toFixed(0)} s\n\n`;
 const blob=new Blob([env+HLOG.join('\n')+'\n'],{type:'text/plain'}),a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='dino-isle-log.txt';document.body.appendChild(a);a.click();
 setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1000);toast('Saved dino-isle-log.txt to your downloads')}
/* animal markers, for tracking down drawing problems on a phone: tap the compass five times quickly to turn them on or
   off. Each animal near you gets a ring at its feet and a label: kind, what it's doing, its goal, health. NOT DRAWN (red)
   means it is there but its model put nothing on screen this frame; the count is how many frames that has happened */
const DBG={on:false,taps:[],trace:/(?:^|[#&])animaldebug(?:&|$)/.test(location.hash)};
const traceAnimals=()=>DBG.trace||DBG.on;
/* ---------- debug log: #animaldebug or compass markers enable frame details. Every frame it notes each hunter or big animal within 14 tiles of you: where it is,
   where it should be on screen, what it is doing, the animation frame picked, and how much of its model was drawn.
   The last 4 seconds are kept; a copy is saved whenever something bites you, when a T-rex near you stops being drawn,
   and when you die. Script errors are caught too. "Copy debug log" (pause and death screens) puts it on the clipboard */
const LOGR={ring:[],inc:[],err:[],vT:-99,n:0};
addEventListener('error',e=>{LOGR.err.push(`${new Date().toISOString().slice(11,19)} ${e.message} @${(e.filename||'').slice(-20)}:${e.lineno}:${e.colno}`);if(LOGR.err.length>20)LOGR.err.shift()});
addEventListener('unhandledrejection',e=>{LOGR.err.push('promise: '+String(e.reason).slice(0,200));if(LOGR.err.length>20)LOGR.err.shift()});
function logRow(d,vw0,vh0){const on=d.dbgX>=0&&d.dbgX<vw0&&d.dbgY>=0&&d.dbgY<vh0+60;
 return`${d.k}#${d.lid||(d.lid=++LOGR.n)} at(${d.x.toFixed(1)},${d.y.toFixed(1)}) d${Math.hypot(d.x-P.x,d.y-P.y).toFixed(1)} ${d.st||'-'}/${d.goal||'-'} `+
  `drew${d.drF===frameNo?d.drn:'(skipped)'} fr${d.dbgFa}${d.dbgFb>=0?'>'+d.dbgFb:''}${d.dbgOk?'':'(MISSING)'} md:${d.dbgMd} scr(${d.dbgX},${d.dbgY})${on?'':'OFFSCREEN'} h${d.dbgH} hp${Math.round(d.hp)}${d.dying?' dying':''}${d.hurt>0?' hurt':''}${d.wind>0?' wind':''}${d.bite>0?' bite':''}${d.call>0?' call':''}${d.eatT>0?' eat':''} ang${Number.isFinite(d.ang)?d.ang.toFixed(2):d.ang} list:${d.dbgL||'?'}${d.dbgNaN?' NOTNUMBERS'+d.dbgNaN:''}${d.k==='rex'&&d.gpu?' | '+d.gpu:''}`}
/* which instance list the animal went into, and whether any number in its instances is not a real number */
function dbgList(d,L0){const g=[[IB,L0[0],nI,'main'],[IB2,L0[1],nI2,'cut'],[IB3,L0[2],nI3,'player']];let nm='none',bad=0;
 for(const[B,a,b,n]of g)if(b>a){nm=nm==='none'?n:nm+'+'+n;for(let k=a*20;k<b*20;k++)if(!Number.isFinite(B[k]))bad++}d.dbgL=nm;d.dbgNaN=bad}
/* GPU check, a few times a second while a T-rex is close: reads back the pixels round it from each stage of the picture
   (the raw buffer the models are drawn into, the lit picture, the see-through tree layer, the player layer) and counts
   the T-rex's own pixels at each stage, so the log says where it gets lost */
const GPB={t:0,vT:-9};
function gpuProbe(){if(!P||state!=='play'||now-GPB.t<.2)return;let R0=null,bd=10;for(const d of dinos)if(d.k==='rex'&&!d.dead&&!d.dying&&d.drF===frameNo&&d.drn>0){const q=Math.hypot(d.x-P.x,d.y-P.y);if(q<bd){bd=q;R0=d}}if(!R0)return;GPB.t=now;
 const X=R0.dbgX,Y=R0.dbgY,x0=Math.max(0,X-40),x1=Math.min(pbW,X+40),y0=Math.max(0,Y-90),y1=Math.min(pbH,Y+10),w=x1-x0,h=y1-y0;if(w<=0||h<=0){R0.gpu='gpu box off screen';return}
 const n=w*h*4,F=k=>(GPB[k]&&GPB[k].length>=n)?GPB[k]:(GPB[k]=new Float32Array(n)),U=k=>(GPB[k]&&GPB[k].length>=n)?GPB[k]:(GPB[k]=new Uint8Array(n));
 const ga=F('ga'),gb=F('gb'),cd=F('cd'),fd=F('fd'),fc=U('fc'),pc=U('pc'),gy=pbH-y1;gl.getError();
 const rd=(fb,att,buf,fmt,ty)=>{gl.bindFramebuffer(gl.READ_FRAMEBUFFER,fb);gl.readBuffer(att);gl.readPixels(x0,gy,w,h,fmt,ty,buf)};
 rd(FBO.g.f,gl.COLOR_ATTACHMENT1,ga,gl.RGBA,gl.FLOAT);rd(FBO.g.f,gl.COLOR_ATTACHMENT0,gb,gl.RGBA,gl.FLOAT);
 rd(FBO.c.f,gl.COLOR_ATTACHMENT1,cd,gl.RGBA,gl.FLOAT);rd(FBO.c2.f,gl.COLOR_ATTACHMENT1,fd,gl.RGBA,gl.FLOAT);rd(FBO.c2.f,gl.COLOR_ATTACHMENT0,fc,gl.RGBA,gl.UNSIGNED_BYTE);rd(FBO.c3.f,gl.COLOR_ATTACHMENT0,pc,gl.RGBA,gl.UNSIGNED_BYTE);
 gl.readBuffer(gl.COLOR_ATTACHMENT0);gl.bindFramebuffer(gl.READ_FRAMEBUFFER,null);const er=gl.getError();
 const lo=R0.dbgI0*16,hi=(R0.dbgI1+1)*16;let rx=0,mo=0,sp=0,bg=0,nan=0,lit=0,cut=0,pl=0,dsum=0,cdsum=0;
 for(let i=0;i<w*h;i++){const k=i*4,g=ga[k],dep=gb[k+3];if(!Number.isFinite(g)||!Number.isFinite(dep)||!Number.isFinite(ga[k+1]))nan++;
  if(g>9.5){mo++;if(ga[k+1]>=lo&&ga[k+1]<hi){rx++;dsum+=dep;const c=cd[k];cdsum+=c;if(Math.abs(c-dep)<1)lit++;if(fc[k+3]>0&&fd[k]<dep)cut++;if(pc[k+3]>0)pl++}}else if(g>1.5)sp++;else bg++}
 R0.gpu=`GPU rex px:${rx} [lit ${lit}, under trees-layer ${cut}, under player ${pl}] depth ${rx?(dsum/rx).toFixed(1):'-'}/${rx?(cdsum/rx).toFixed(1):'-'} other models ${mo-rx} sprites ${sp} ground ${bg} bad ${nan} box ${w}x${h} err ${er}`;
 if(Math.hypot(R0.x-P.x,R0.y-P.y)<8&&(rx<20||lit<rx*.5)&&now-GPB.vT>3){GPB.vT=now;logInc(rx<20?'GPU: T-rex drawn but almost none of its pixels reached the picture':'GPU: T-rex pixels lost after lighting',pbW,pbH)}}
function logFrame(vw0,vh0){if(!P)return;const rows=[];
 for(const d of dinos){if(d.dead||d.sp.fly||d.sp.aq||!(d.sp.carn||d.r>.5)||d.k==='compy')continue;if(Math.abs(d.x-P.x)>14||Math.abs(d.y-P.y)>14)continue;rows.push(logRow(d,vw0,vh0));
  /* a T-rex close by that was drawn last frame and isn't now */
  if(d.k==='rex'&&!d.dying&&Math.hypot(d.x-P.x,d.y-P.y)<12){const now0=d.drF===frameNo&&d.drn>0;if(d.wasD&&!now0&&now-LOGR.vT>3){LOGR.vT=now;logInc('T-rex stopped being drawn',vw0,vh0)}d.wasD=now0}}
 LOGR.ring.push(`t${now.toFixed(2)} f${frameNo} you(${P.x.toFixed(1)},${P.y.toFixed(1)}) hp${Math.round(P.hp)} shake${shake.toFixed(2)} flash${flash.toFixed(2)} cam(${Math.round(cam.x)},${Math.round(cam.y)}) yaw${yaw.toFixed(2)} | `+(rows.join(' | ')||'none near'));
 while(LOGR.ring.length>240)LOGR.ring.shift()}
function logInc(why,vw0,vh0){if(!traceAnimals()){logEv(why);return}LOGR.inc.push({why:`${why} (t${now.toFixed(2)} day${dayN} time${time.toFixed(2)})`,frames:LOGR.ring.slice(-120)});if(LOGR.inc.length>6)LOGR.inc.shift();
 try{localStorage.setItem('tcDbgLog',logText())}catch(e){}}
function logText(){let gi='';try{const x=gl&&gl.getExtension('WEBGL_debug_renderer_info');gi=gl?`${x?gl.getParameter(x.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER)} maxTex${gl.getParameter(gl.MAX_TEXTURE_SIZE)} glErr${gl.getError()}`:'no webgl2'}catch(e){gi='gl info failed'}
 const head=`TERRASAURA DEBUG LOG ${new Date().toISOString()}\n${navigator.userAgent}\nscreen ${innerWidth}x${innerHeight} dpr${DPR} S${S} buffer ${pbW}x${pbH} 3D:${R3.ok} ${gi}\nworld ${WSIZE} seed${WSEED} day${dayN} animals${dinos.length}\n`;
 const er=LOGR.err.length?`ERRORS:\n${LOGR.err.join('\n')}\n`:'no script errors\n';
 const inc=LOGR.inc.map((x,i)=>`=== EVENT ${i+1}: ${x.why}\n${x.frames.join('\n')}`).join('\n');
 return head+er+(inc||'no events recorded yet\n')+`\n=== LAST FRAMES\n${LOGR.ring.slice(-60).join('\n')}`}
function drawDbg(c,offX,offY){c.save();c.setTransform(1,0,0,1,0,0);const z=Math.max(1,DPR);c.font=`${Math.round(11*z)}px monospace`;c.textAlign='center';
 for(const d of dinos){if(d.dead||Math.abs(d.x-P.x)>30||Math.abs(d.y-P.y)>30)continue;const[X,Y]=prj(d.x,d.y,gz(d.x,d.y)),sx=X*S-offX,sy=Y*S-offY;if(sx<-60||sy<-60||sx>c.canvas.width+60||sy>c.canvas.height+60)continue;
  const bad=d.drF===frameNo&&!d.drn&&!d.dying,off=d.drF!==frameNo;c.strokeStyle=bad?'#ff3030':off?'#ffaa00':'#30ff70';c.lineWidth=2*z;c.beginPath();c.ellipse(sx,sy,(d.r*20+6)*z,(d.r*10+3)*z,0,0,TAU);c.stroke();
  const t=`${d.k} ${d.st||''}${d.goal?' >'+d.goal:''} hp${Math.round(d.hp)}${bad?' NOT DRAWN':off?' not in view':''}${d.ndr?' x'+d.ndr:''}`;
  c.fillStyle='rgba(0,0,0,.6)';const w=c.measureText(t).width+6*z;c.fillRect(sx-w/2,sy+6*z,w,14*z);c.fillStyle=bad?'#ff6060':'#fff';c.fillText(t,sx,sy+17*z)}
 c.restore()}
function prfShow(){$('perf').style.display=PRF.on?'block':'none'}
function prfToggle(){PRF.on=!PRF.on;prfShow();PRF.iv=[];PRF.upd=PRF.wld=PRF.rnd=PRF.n=PRF.gs=PRF.gn=0}
function gpuBegin(){if(!PRF.on||!R3.ok||!gl)return null;if(PRF.ext===undefined)PRF.ext=gl.getExtension('EXT_disjoint_timer_query_webgl2')||null;const e=PRF.ext;if(!e||PRF.q.length>5)return null;
 const q=gl.createQuery();gl.beginQuery(e.TIME_ELAPSED_EXT,q);return q}
function gpuEnd(q){if(q){gl.endQuery(PRF.ext.TIME_ELAPSED_EXT);PRF.q.push(q)}const e=PRF.ext;if(!e)return;
 if(gl.getParameter(e.GPU_DISJOINT_EXT)){for(const x of PRF.q)gl.deleteQuery(x);PRF.q=[];return}
 while(PRF.q.length&&gl.getQueryParameter(PRF.q[0],gl.QUERY_RESULT_AVAILABLE)){const x=PRF.q.shift();PRF.gs+=gl.getQueryParameter(x,gl.QUERY_RESULT)/1e6;PRF.gn++;gl.deleteQuery(x)}}
function prfTick(t,dtMs){PRF.iv.push(dtMs);if(PRF.iv.length>240)PRF.iv.shift();if(t-PRF.tl<500)return;PRF.tl=t;const iv=PRF.iv,n=Math.max(1,PRF.n);
 const avg=iv.reduce((a,b)=>a+b,0)/Math.max(1,iv.length),worst=Math.max(0,...iv),slow=iv.filter(v=>v>25).length,f=v=>v.toFixed(1).padStart(6);
 let near=0;for(const d of dinos)if(!d.dead&&Math.hypot(d.x-P.x,d.y-P.y)<30)near++;
 $('perf').textContent=`FPS ${(1000/Math.max(1,avg)).toFixed(0).padStart(4)}   frame ${f(avg)} ms   worst ${f(worst)} ms
slow frames (>25 ms) in last ${iv.length}: ${slow}
---- per frame, ms ----
game logic   ${f(PRF.upd/n)}
world/AI     ${f(PRF.wld/n)}
draw (CPU)   ${f(PRF.rnd/n)}   prep${f(R3.tg||0)}
draw (GPU)   ${PRF.ext===null?'  n/a (browser hides it)':PRF.gn?f(PRF.gs/PRF.gn):'  ...'}
---- counts ----
world ${WSIZE} ${N}x${N} · creatures ${dinos.length} (${near} near)
shapes ${nI+nI2+nI3} · sprites ${BBB.length/7|0} · props near ${NC.p.length}
fish ${schools.reduce((a,s)=>a+s.f.length,0)} · birds ${flocks.reduce((a,f)=>a+f.b.length,0)} · carcasses ${carcs.length}
view ${pbW}x${pbH} px, x${S} · screen ${innerWidth}x${innerHeight} @${DPR}
---- pauses over 40 ms: ${HCNT} (F4 saves the log) ----
${HLOG.slice(-5).map(l=>l.slice(9,150)).join('\n')}`;
 PRF.upd=PRF.wld=PRF.rnd=PRF.n=0;if(PRF.gn>8){PRF.gs/=PRF.gn;PRF.gn=1}}
function stepSimulation(dt){
 /* a screen is up over the buttons: the action button isn't held, whatever became of the finger that opened it. (A phone can miss the
    finger lifting as the screen covers the button; the button then stayed down, and closing a story stone opened it again: Tavis) */
 if(state!=='play'&&state!=='ending')actHeld=actQ=false;
 const inventory=state==='craft'||state==='bag';
 const liveMenu=(inventory&&NET.role==='host')||state==='pause'||state==='tablet';
 if(state==='play'||state==='ending')update(dt);
 else if(NET.role==='host'&&(liveMenu||state==='dead'))worldTime(dt);
 else if(!NET.role&&inventory)menuStationTick(dt);
 const p1=performance.now();
 if(state==='play'||state==='ending'||state==='title'||state==='dead'||(NET.role&&liveMenu))world(dt);
 return p1}
function frame(t){const dt=Math.min(.05,(t-last)/1000||0),rawMs=t-last;last=t;now=t/1000;
 /* the gap since the last frame covers that frame's work and anything between frames: log it before this frame starts */
 hitchCheck(rawMs,PRF.lastW||0);const fw0=performance.now();
 if(ready)pollPad(dt);
 if(ready)sndTick(dt);
 if(ready&&NET.role)netTick(dt);/* co-op runs on real time, paused or not */
 const p0=performance.now();
 const warming=BOOT.warming;
 if(ready&&!warming){let gdt=dt;if(HITSTOP>0){HITSTOP-=dt;gdt*=.08}/* a heavy hit of yours: the action all but stops for a moment */const p1=stepSimulation(gdt);PRF.upd+=p1-p0;PRF.wld+=performance.now()-p1}
 const p2=performance.now(),gq=gpuBegin();render3D(warming?0:dt);gpuEnd(gq);if(typeof nmTags==='function')nmTags();PRF.rnd+=performance.now()-p2;PRF.n++;
 if(PRF.on&&rawMs>0&&rawMs<1000)prfTick(t,rawMs);
 PRF.prevWork=PRF.work||0;PRF.work=0;
 if(ready&&state==='title'){const s=SPR.rexLogo,cyc=now%5,f=cyc<3.6?Math.floor(cyc*3)%4:4+Math.min(3,Math.floor((cyc-3.6)*3));if(trex.width!==s.fw){trex.width=s.fw;trex.height=s.fh;trex.style.width=s.fw*3+'px'}tg.clearRect(0,0,s.fw,s.fh);tg.drawImage(s.img,f*s.fw,0,s.fw,s.fh,0,0,s.fw,s.fh)}
 if(ready&&state!=='title'){drawVitals();{const rc=(state==='play'&&!placing&&P.iT&&(P.iT.k==='till'||!fightNow()&&!heldOverride(P.iT))?P.iT.k==='pet'&&(!P.iT.d.own||P.iT.d.own===NPID)?armed()?petHit(P.iT)?'Attack':'Use':/^(Ride|Saddle|Feed) /.test(P.iT.label)?P.iT.label.split(' ')[0]:''/* (nothing but its panel, which has a button of its own) */:/* (a nest box: 3/4 eggs, whatever they are) */P.iT.label.replace(/^(\d\/\d) \S+/,'$1').split(' ').slice(0,2).join(' '):state==='play'&&!placing&&held()==='flute'&&!P.mnt?'Play':state==='play'&&!placing&&foodHeld()&&!P.fly?'Eat':state==='play'&&!placing&&fishInReach()?'Jab':'')||'';if(hudC.rc!==rc){hudC.rc=rc;const b=$('bAct');b.textContent=rc||(placing?'Place':'Use');if(rc==='In use')b.insertAdjacentHTML('afterbegin','<i class="useLock"></i>');b.classList.toggle('long',rc.length>4)}
 {const mn=!!(P&&P.mnt);if(hudC.mn!==mn){hudC.mn=mn;document.body.classList.toggle('mounted',mn)}/* (no jumping up there: the button goes) */
  const nl=!!(P.iT&&P.iT.k==='qland'&&P.iT.no);if(hudC.nl!==nl){hudC.nl=nl;document.body.classList.toggle('nolnd',nl)}/* (nowhere to land here: Land is dimmed) */
  const na=mn&&mountIdle();if(hudC.na!==na){hudC.na=na;document.body.classList.toggle('noact',na)}}
 /* beside a pet the four make a square: Follow or Wait (whichever it isn't doing) for Run, Info for Jump, and Go home in the spare place */
 {const pt=petBy(),hb=pt&&homeBtn(pt),pm=pt?pt.mode+(hb||0):'';if(hudC.pm!==pm){hudC.pm=pm;const h=$('bEat');$('bJump').textContent=pt?'Info':'Jump';if(!placing){h.innerHTML=pt?hb==='set'?'Set<br>home':'Go<br>home':'Rotate';h.classList.toggle('on',!!pt&&pt.mode==='stay'&&hb!=='set');h.style.display=hb?'':'none'}else h.classList.remove('on')}
 const rl=pt?wingd(pt)?'Send away':pt.mode==='follow'?'Wait':'Follow':P&&onWings()?P.fly?'Flap':'Fly':P&&P.riding?(P.row?'Stand':'Row'):'Run',ro=pt?false:P&&P.riding?!!P.row:runOn;if(hudC.rl!==rl||hudC.ro!==ro){hudC.rl=rl;hudC.ro=ro;const b=$('bRun');if(rl==='Send away')b.innerHTML='Send<br>away';else b.textContent=rl;b.classList.toggle('on',ro)}}{const hp=pickupProgress(),b=$('bAct');if(hudC.bh!==hp){hudC.bh=hp;b.classList.toggle('hold',hp>0);b.style.setProperty('--hp',hp.toFixed(2))}}}drawFrost();
  drawClock();drawCompass();
  $('hurt').style.opacity=Math.max(flash,P.alive&&P.hp<25?.3+Math.sin(now*5)*.12:0)}
 if(warming)BOOT.spawnFrame();
 PRF.lastW=performance.now()-fw0;
 requestAnimationFrame(frame)}

/* ----
