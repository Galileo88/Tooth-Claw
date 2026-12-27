------ volume: four channels, each Off / Low / Med / High (Options), kept between visits.
   Every sound goes to a channel (effects, ambience incl. weather, music), and those into the master ---------- */
const VOLS=[0,.25,.5,1];
const SVOL=(()=>{const d={m:3,mu:2,fx:3,amb:3};try{const v=JSON.parse(localStorage.getItem('dinoIsleVol')||'{}');for(const k in d)if(VOLS[v[k]]!=null)d[k]=v[k]}catch(e){}return d})();
muted=!SVOL.m;
let BUS=null;
function bus(k){if(!BUS){const m=AC.createGain();m.connect(AC.destination);BUS={m};for(const n of['mu','fx','amb']){const g=AC.createGain();g.connect(m);BUS[n]=g}volApply()}return BUS[k]}
function volApply(){muted=!SVOL.m;if(!BUS||!AC)return;const T=AC.currentTime;for(const k in BUS)BUS[k].gain.setTargetAtTime(VOLS[SVOL[k]],T,.04)}
function volSet(k,i){if(SVOL[k]==null||VOLS[i]==null)return;SVOL[k]=i;try{localStorage.setItem('dinoIsleVol',JSON.stringify(SVOL))}catch(e){}volApply()}
/* ---------- recorded sounds: 344 Audio "Dinosaur World" (licensed) + our own recorded ambiences ----------
   Creature voices: sfx/v/sNNN.mp4, in banks per voice group (SNDB) and state:
   C call, R roar (hunters), A alert (plant-eaters' roar), T attack, H hurt, D death, I idle (breathing, sniffing), B baby.
   VOICE: each creature kind -> [voice group, pitch, under water]. Groups mam, aur, san, sab and arc are Tavis's own
   recordings (Dec 11, s401-s444, all in sfx/v/pack1.mp4: see VPACK) for the mammoth, aurochs, santuccimeryx, sabertooth and archelon; the archelon's
   call also serves as its hurt and death, and arc_mv is the drag of its flippers on the sand. Every play picks a take at random (never the same
   one twice in a row) and nudges the pitch +-6%. Anything without a bank falls back to the old synth sounds.
   Sound files are fetched once (4.8 MB in all) and decoded when first played; decoded sound is kept up to ~40 MB. */
const SNDB={"bite":{"meat":[0,1],"big":[2,3,4,5,6],"small":[7,8,9,10,11],"plant":[12,13,14,15,16,17,18]},"baby":{"B":[19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38]},"bra":{"I":[39,40,41,42,43],"C":[44,45,46,47,53,54,55,56,57],"H":[48,49,50,51,52],"D":[48,49,50,51,52],"A":[58,59,60,61,62]},"lc":{"I":[63,64,65,66,82,83,84,85,86],"C":[67,68,69,70,71],"H":[72,73,74,75,76],"D":[72,73,74,75,76],"R":[77,78,79,80,81]},"lh":{"I":[87,88,89,90,91],"D":[92,93,94],"C":[95,96,97,98,99,102,103,104,105],"H":[100,101],"A":[106,107,108,109,110]},"mh":{"I":[111,112,113,124,125],"D":[114,115],"H":[116,117,118],"A":[119,120,121,122,123]},"pte":{"T":[126,127,128,129,130],"C":[131,132,133,134,135,141,142,143,144,145,146,147,148,149,150,156,157,158,159,160],"H":[136,137,138,139,140],"D":[136,137,138,139,140],"R":[151,152,153,154,155],"I":[156,157,158,145,159,141]},"rap":{"T":[161,162,163,164,165],"I":[166,167,168,169,170,186,187,188,189,190],"H":[171,172,173,174,175],"D":[171,172,173,174,175],"C":[176,177,178,179,180,181,182,183,184,185]},"rex":{"T":[191,192,193,194,195],"I":[196,197,198,199,200,201,202,203,204,205],"D":[206,207,208,209],"C":[210,211,212,213,214],"H":[215,216,217,218,219],"R":[220,221,222,223,224]},"tri":{"I":[225,226,227,228,229,250,251,252,253,254],"C":[230,231,232,233,234,240,241,242,243,244],"H":[235,236,237,238,239],"D":[235,236,237,238,239],"A":[245,246,247,248,249]},"wing":{"W":[255,256,257,258,259,260,261,262,263,264,265,266]},"ft_rap":{"grass":[267,268,269,270,271,272,273,274],"gravel":[275,276,277,278,279,280,281,282],"puddle":[283,284,285,286,287,288,289,290],"sand":[291,292,293,294,295,296,297,298],"stone":[299,300,301,302,303,304,305,306]},"ft_tri":{"grass":[307,308,309,310,311,312,313,314]},"ft_claw":{"forest":[315,316,317,318,319,320,321,322],"rock":[323,324,325,326,327,328,329,330],"water":[331,332,333,334,335,336,337,338]},"ft_flat":{"forest":[339,340,341,342,343,344,345,346],"rock":[347,348,349,350,351,352,353,354],"water":[355,356,357,358,359,360,361,362]},"fol":{"big":[363,364,365,366,367],"sudden":[368,369,370,371,372],"pass":[373,374,375,376,377],"small":[378,379,380,381,382]},"egg":{"crack":[383,384,385,386,387,388,389,390,391,392],"hatch":[393,394,395,396,397,398,399,400]},"mam":{"A":[401,402],"C":[403,404],"D":[405],"H":[406],"I":[407,408]},"aur":{"A":[409],"C":[410],"D":[411],"H":[412],"I":[413],"T":[444]},"san":{"A":[414],"C":[415],"D":[416],"H":[417],"I":[418,419]},"sab":{"T":[420],"C":[421],"D":[422],"H":[423],"R":[424]},"arc":{"C":[425],"H":[425],"D":[425]},"arc_mv":{"M":[426]},"ft_snow":{"all":[427,428,429,430,431,432,433,434,435,436]},"ft_ice":{"all":[437,438,439,440,441,442,443]}};
const VOICE={bear:['sab',.7],rex:['rex',1],raptor:['rap',1],compy:['rap',1.6],spino:['lc',.95],saber:['sab',1],imperobator:['rap',.8],terrorbird:['pte',.85],archelon:['arc',1],
 trike:['tri',1],santuccimeryx:['san',1],pachyrhino:['tri',1.08],bronto:['bra',1],stego:['lh',1],mammoth:['mam',1],aurochs:['aur',1],para:['mh',1.12],pachy:['mh',1],
 ptero:['pte',1],quetz:['pte',.75],elasmo:['lc',.72,1],krono:['lc',.62,1]};
const VFALL={C:['C','A','I'],R:['R','A','C'],A:['A','R','C'],T:['T','R','A'],H:['H','D'],D:['D','H'],I:['I'],B:['B']};
const VMAX={C:4.5,R:5,A:4.5,T:2.6,H:1.5,D:4.5,I:3.5,B:2.5};   /* longest a state plays before it fades out (s) */
const BABYP={rex:.8,spino:.8,bronto:.75,trike:.85,pachyrhino:.9,mammoth:.8,stego:.9,aurochs:1,para:1.05,pachy:1.1,raptor:1.3,compy:1.5};
const VOXV=.6;
const SRAW=[],SBUF=new Map,SLAST={};let SBYTES=0,sLoad=0,SACT=0;
const sUrl=n=>typeof n==='string'?n:'sfx/v/s'+String(n).padStart(3,'0')+'.mp4';
/* fetch every voice file once, a few at a time, after the first tap */
function sPreload(){if(sLoad||!AC)return;sLoad=1;
 for(const clip of Object.values(stationClips))stationBuffer(NS(clip));
 const all=[NPACKF,U('player_eating'),U('player_drinking'),U('fill'),U('hotbar'),...PICK.dbiteBig,...PICK.dbiteSmall,...PICK.paw,...PICK.raptorGo,U('whoosh'),U('pickup'),...UX.chop,...UX.mine,...UX.stone,...UX.thunderNear,...UX.thunderFar];for(const g in SNDB)for(const s in SNDB[g])for(const n0 of SNDB[g][s]){const n=VPACK[n0]?VPACKF:n0;if(!all.includes(n))all.push(n)}
 // Decode the everyday sounds (12 MB in all) as they arrive, so the first one isn't late.
 // NPACKF holds every menu sound, and its 44 seconds take the longest.
 const early=new Set([NPACKF,U('player_eating'),U('player_drinking'),U('fill'),U('hotbar'),U('whoosh'),U('pickup'),
  ...UX.chop,...UX.mine,...UX.stone,...PICK.dbiteBig,...PICK.dbiteSmall,...PICK.paw]);
 let i=0;const next=()=>{if(i>=all.length)return;const n=all[i++];if(SRAW[n]){next();return}
  SRAW[n]=fetch(sUrl(n)).then(r=>r.ok?r.arrayBuffer():null).catch(()=>null);SRAW[n].then(()=>{if(early.has(n))sBuf(n);next()})};for(let k=0;k<4;k++)next()}
function sBuf(n){const b=SBUF.get(n);if(b){if(b.then)return b;SBUF.delete(n);SBUF.set(n,b);return Promise.resolve(b)}
 const sp=typeof n==='string'&&n.startsWith('sfx/n/')&&SUBP[n.slice(6,-4)],pk=sp?sp.slice(1):typeof n==='string'?n.startsWith('sfx/n/')&&NPACK[n.slice(6,-4)]:VPACK[n];
 if(pk){const p=sBuf(sp?sp[0]:typeof n==='string'?NPACKF:VPACKF).then(B=>{if(!B){SBUF.delete(n);return null}const sr=B.sampleRate,a=Math.max(0,Math.round((pk[0]-.01)*sr)),e=Math.min(B.length,Math.round((pk[0]+pk[1]+.03)*sr)),
  o=AC.createBuffer(B.numberOfChannels,e-a,sr);for(let c=0;c<B.numberOfChannels;c++)o.copyToChannel(B.getChannelData(c).subarray(a,e),c);
  SBUF.set(n,o);SBYTES+=o.length*o.numberOfChannels*4;return o}).catch(()=>{SBUF.delete(n);return null});SBUF.set(n,p);return p}
 if(!SRAW[n])SRAW[n]=fetch(sUrl(n)).then(r=>r.ok?r.arrayBuffer():null).catch(()=>null);
 const p=SRAW[n].then(a=>a?new Promise((res,rej)=>AC.decodeAudioData(a.slice(0),res,rej)):null).then(buf=>{
  if(!buf){SBUF.delete(n);return null}SBUF.set(n,buf);SBYTES+=buf.length*buf.numberOfChannels*4;
  for(const[k,v]of SBUF){if(SBYTES<=40e6)break;if(k===n||v.then)continue;SBUF.delete(k);SBYTES-=v.length*v.numberOfChannels*4}return buf}).catch(()=>{SBUF.delete(n);return null});
 SBUF.set(n,p);return p}
/* play take n: volume, pan, playback rate, muffled (heard through water), longest it may run */
function sPlay(n,vol,pan,rate,muf,max,cb,at){SNDN++;if(!SVOL.fx)return;const t0=performance.now();if(SACT>22&&vol<.35)return;
 sBuf(n).then(buf=>{if(!buf||!AC||muted||performance.now()-t0>600)return;try{
  let t=AC.currentTime;const s=AC.createBufferSource(),g=AC.createGain();s.buffer=buf;s.playbackRate.value=rate;let a=s;
  if(muf){const f=AC.createBiquadFilter();f.type='lowpass';f.frequency.value=650;a.connect(f);a=f}
  a.connect(g);let out=g;if(pan&&AC.createStereoPanner){const p=AC.createStereoPanner();p.pan.value=pan;g.connect(p);out=p}out.connect(bus('fx'));
  SACT++;s.onended=()=>{SACT--};let off=0;if(at!=null){const pk=sPeak(buf),st=at-pk/rate;if(st>t)t=st;else off=Math.min(Math.max(0,pk-.03),(t-st)*rate)}   /* late: skip the lead-in, never the hit itself */const len=(buf.duration-off)/rate;if(off>0){g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol*VOXV,t+.008)}else g.gain.setValueAtTime(vol*VOXV,t);if(cb)try{cb(t,max&&len>max?max:len,buf,rate)}catch(x){}
  if(max&&len>max){g.gain.setValueAtTime(vol*VOXV,t+max-.35);g.gain.linearRampToValueAtTime(.0001,t+max);s.start(t,off);s.stop(t+max+.02)}else s.start(t,off)}catch(e){}})}
function sPick(key,L){let n=L[Math.floor(Math.random()*L.length)];if(L.length>1&&n===SLAST[key])n=L[(L.indexOf(n)+1)%L.length];SLAST[key]=n;return n}
/* volume and pan of a sound at x,y heard by the player (as sfxAt), or null if out of range */
function sPos(x,y,range){if(!P)return null;const d=Math.hypot(x-P.x,y-P.y);if(d>range)return null;const v=vw(x,y),q=vw(P.x,P.y),sx=((v[0]-v[1])-(q[0]-q[1]))*16;
 return[Math.pow(1-d/range,1.4)*.9+.1,Math.max(-1,Math.min(1,sx/((d+1)*22)))*.8,d]}
/* creature d says state st, heard up to range tiles. Returns the distance (as sfxAt), or -1 when it has no recording */
function vox(d,st,range=40,o={}){if(!d)return-1;const v=VOICE[d.k];if(!v)return-1;const B=d.baby&&st!=='D'&&st!=='T'?SNDB.baby:SNDB[v[0]];
 const S=d.baby&&B===SNDB.baby?['B']:VFALL[st]||[st];let L=null,ss=st;for(const s of S)if(B&&B[s]&&B[s].length){L=B[s];ss=s;break}if(o.ids&&o.ids.length)L=o.ids;if(!L)return-1;
 if(!AC||muted)return 1e9;const p=sPos(d.x,d.y,range);if(!p)return P?Math.hypot(d.x-P.x,d.y-P.y):1e9;
 const rate=(d.baby?BABYP[d.k]||1.1:v[1])*(o.pitch||1)*(1+(Math.random()-.5)*.12);
 sPlay(sPick(d.k+ss+(d.baby?'b':''),L),p[0]*(o.vol||1),p[1],rate,v[2]&&!d.surf,o.max??VMAX[st],VPOSE[d.k]&&'RACB'.includes(ss)?(t0,len,buf,r)=>vocStart(d,t0,len,buf,r):null,o.at);return p[2]}
/* ---------- roars and calls move the mouth: the jaw (or head, trunk, neck) follows the loudness of the very take that is
   playing, for exactly as long as it plays. VPOSE: kind -> [attack frame with the mouth widest open, how far to go].
   A standing roar (d.call, e.g. the T-rex warning you off) also lasts as long as the sound. ---------- */
const VPOSE={bear:[1,1],rex:[1,1],raptor:[1,1],terrorbird:[1,1],compy:[1,1],imperobator:[1,1],spino:[0,1],para:[1,1],saber:[1,1],elasmo:[1,1],krono:[1,1],
 bronto:[1,1]/* (its own bellow pose, 15 dinoM) */,mammoth:[0,.9],trike:[1,.55],pachyrhino:[1,.55],pachy:[1,.55],aurochs:[1,.7]};
const SENV=new WeakMap(),SPK=new WeakMap();
/* where a take's hit is (s): the first 10 ms within 3 dB of its loudest, e.g. the snap of a bite. The first, because
   many takes have two hits of nearly the same level (a pick-up and its set-down) and the first is the one to time */
function sPeak(buf){let p=SPK.get(buf);if(p!=null)return p;const a=buf.getChannelData(0),w=Math.max(1,Math.round(buf.sampleRate*.01)),E=[];let best=0;
 for(let o=0;o+w<=a.length;o+=w){let q=0;for(let j=o;j<o+w;j++)q+=a[j]*a[j];E.push(q);if(q>best)best=q}
 let i=E.findIndex(q=>q>=best*.5);if(i<0)i=0;p=(i*w+w/2)/buf.sampleRate;SPK.set(buf,p);return p}
/* loudness of a take in 50 ms steps, 0..1 (its own loudest = 1): opens fast, closes a little slower */
function sEnv(buf){let e=SENV.get(buf);if(e)return e;const a=buf.getChannelData(0),w=Math.max(1,Math.round(buf.sampleRate*.05)),n=Math.ceil(a.length/w),r=new Float32Array(n);let mx=1e-6;
 for(let i=0;i<n;i++){let q=0;const o=i*w,m=Math.min(a.length,o+w);for(let j=o;j<m;j++)q+=a[j]*a[j];r[i]=Math.sqrt(q/Math.max(1,m-o));if(r[i]>mx)mx=r[i]}
 let y=0;for(let i=0;i<n;i++){const x=Math.min(1,r[i]/(mx*.8));y=x>y?x:y+(x-y)*.35;r[i]=Math.max(0,(y-.1)/.9)}SENV.set(buf,r);return r}
function vocStart(d,t0,len,buf,rate){d.voc={t0,len,env:sEnv(buf),rate};if(d.call>0)d.call=Math.max(d.call,len+.2)}
/* how open the mouth is now, 0..1, or -1 when no roar is playing */
function vocT(d){const v=d.voc;if(!v||!AC)return-1;const el=AC.currentTime-v.t0;if(el<0)return-1;if(el>v.len){d.voc=null;return-1}
 const x=el*v.rate/.05,i=Math.floor(x),f=x-i,E=v.env,a=E[Math.min(E.length-1,i)]||0,b=E[Math.min(E.length-1,i+1)]||0;
 return Math.max(0,a+(b-a)*f)*Math.max(0,Math.min(1,el/.1,(v.len-el)/.25))}
function vocPose(d){const vp=VPOSE[d.k];if(!vp||d.wind>0||d.bite>0||d.tw>0||(d.bw&&d.bw.st==='warn')||(d.ram&&d.ram.st==='warn'))return 0;
 const v=vocT(d);if(v<0)return 0;d.vocA=Math.min(1,v)*vp[1];d.vocF=vp[0];return 1}
/* the same, with a per-creature cooldown so one animal doesn't stack the same kind of sound */
function voxCd(d,st,cd,range,o){const k='vc'+st;if((d[k]||0)>now)return-1;const r=vox(d,st,range,o);if(r>=0)d[k]=now+cd;return r}
/* a bite starting (the wind-up): its snap is timed to land when the jaws shut in the animation (0.1 s into the bite on
   land, 0.15 s in the water), whether it hits or not; a bite at you also gets the attack snarl, peaking on the snap */
function biteCue(d,dist,aq){const s=d.sp;if(!s.carn||!AC||muted||state!=='play'||d.wt2||d.wf)return;
 const at=AC.currentTime+Math.max(0,d.wind)+(aq?.15:.1);biteSnd(d.r>.7?'big':'small',d.x,d.y,20,1,at);
 if(!d.wo)voxCd(d,'T',1.4,24,{at:at+.04});d.bSndT=now}
/* a bite or chewing sound at x,y: big, small, meat (eating a carcass), plant */
function biteSnd(kind,x,y,range=18,vol=1,at){if(!AC||muted)return;const L=SNDB.bite&&SNDB.bite[kind];if(!L)return;const p=sPos(x,y,range);if(!p)return;
 sPlay(sPick('bite'+kind,L),p[0]*vol,p[1],1+(Math.random()-.5)*.1,0,kind==='meat'||kind==='plant'?3.5:2,null,at)}
/* close by, now and then: breathing and sniffing of animals near you, babies calling, wings, and feeding at carcasses */
let voxT=0;
function voxTick(dt){if(state!=='play'||!AC||muted||!P)return;if((voxT-=dt)>0)return;voxT=.5;
 for(const d of dinos){if(!live(d))continue;const q=Math.hypot(d.x-P.x,d.y-P.y);if(q>22)continue;
  if(d.tame&&d.st==='dig'){if(q<14)archSnd(d,'dig');continue}/* a pet digging: claws in the dirt */
  if(d.baby){if(q<18&&Math.random()<.04)voxCd(d,'B',6+Math.random()*6,18,{vol:.8});continue}
  if(d.st==='feed'&&d.sp.carn&&q<16){if(d.k==='compy')continue;if(Math.random()<.18&&!((d.vcF||0)>now)){d.vcF=now+3+Math.random()*3;biteSnd('meat',d.x,d.y,16,.8)}continue}
  if(d.sp.fly&&d.alt>3)continue;   /* wings: flapTick */
  if(!d.sp.carn&&!d.mv&&!d.goal&&q<10&&Math.random()<.05&&!((d.vcG||0)>now)){d.vcG=now+6+Math.random()*6;biteSnd('plant',d.x,d.y,10,.6);continue}
  if(q<9&&!d.mv&&Math.random()<.08)voxCd(d,'I',7+Math.random()*7,10,{vol:.7})}}
/* ---------- area ambience: the areas around you, blended. Every half second the ground in a 14-tile circle round you
   is sampled (nearer counts more) and up to three area loops play at once, each at its share (equal power, so the
   total stays as loud wherever you stand); they crossfade over ~2.5 s as the mix changes.
   Only recordings without animals in them (the 344 "Base" stems and the user's own ambiences); never caves.
   Four streamed players (HTML audio through Web Audio gain, so iPhone volume control works). ---------- */
/* the 344 Base stems for forest, desert and swamp by day joined their areas' lists: forestb0, desertb0, swampd0 */
const AMB={0:['beach0'],1:['beach0'],2:['meadow0','meadow1','plain0'],15:['meadow0','meadow1','plain0'],3:['grove0','forest1','forest3','forestb0'],4:['swamp0','swamp1','swampd0'],
 5:['forest0','forest2','forest4','forestb0'],6:['desert0','desert1','desertb0'],7:['high0'],8:['desert0','high0','desertb0'],9:['cold0','cold1','cold2'],10:['cold0','cold1','cold2'],11:['cold2','cold0']};
/* at night some areas change loop (swamp: frogs and insects); switches when dark() passes .6, back below .4 */
const AMBN={4:['swampn0']};
const AMBV=.32,AMBR=22,AMP=[],AMG=new Map();let ambNight=0,ambT=0;
function ambPlayer(){const e=new Audio();e.loop=true;e.preload='auto';let g=null;
 /* start somewhere inside the loop rather than always at its first second */
 e.addEventListener('loadedmetadata',()=>{try{if(e.duration>30)e.currentTime=Math.random()*(e.duration-10)}catch(x){}});
 try{const s=AC.createMediaElementSource(e);g=AC.createGain();g.gain.value=0;s.connect(g);g.connect(bus('amb'))}catch(x){g=null}return{e,g,k:null,grp:null,v:0,tv:0}}
/* the land round you, as shares: Map(group -> {L: its loops, w: share 0..1, all groups summing to 1}).
   The tile you stand on counts most, then rings out to AMBR (22) tiles, nearer ones counting more */
/* beach ground away from the water (inland patches more than AMBDRY tiles from any water) has no surf: it sounds
   like the badlands instead (the desert loops and the quiet wind base) */
const AMBDRY=5,ambTile=(t,i,j)=>t===1&&sdw(i,j)>AMBDRY?6:t;
function ambGroups(){if(inCv(P))return new Map();/* no wind or birds down there */const W=new Map(),add=(t,w)=>{const L=ambNight&&AMBN[t]?AMBN[t]:AMB[t];if(!L)return;const k=L.join(','),o=W.get(k);if(o)o.w+=w;else W.set(k,{L,w})};
 add(ambTile(P.bio|0,Math.floor(P.x),Math.floor(P.y)),4);
 for(let r=3;r<=AMBR+.01;r+=3){const n=Math.round(r*1.6),f=1-r/(AMBR+3),rw=7*f*f/n;
  for(let i=0;i<n;i++){const a=i/n*TAU+r;{const i=Math.floor(P.x+Math.cos(a)*r),j=Math.floor(P.y+Math.sin(a)*r);add(ambTile(tile(i,j),i,j),rw)}}}
 let sum=0;for(const o of W.values())sum+=o.w;for(const o of W.values())o.w/=sum||1;return W}
/* each area group (AMG) keeps: tw its share now, s its share smoothed (about a 2 s lag, so the mix drifts rather than
   jumps), on/t whether it's playing and for how long, k the loop it plays (kept for 3 minutes after it stops, so
   coming back to an area brings back the same sound). A group starts at 15% of the mix, and stops only below 5% and
   after playing at least 20 s. Volume = sqrt(share) (equal power: the whole stays as loud while areas blend), easing
   in over about 4 s, and fading out over about 2 s once it stops (it's nearly silent by then) */
function ambTick(dt){if(!AC)return;try{
 if(!AMP.length)for(let i=0;i<4;i++)AMP.push(ambPlayer());
 const on=!muted&&state==='play'&&!!P,T=AC.currentTime;
 if(!on){for(const g of AMG.values())if(g.on){g.on=0;g.off=T}}
 else if((ambT-=dt)<=0){ambT=.5;const dk=dark();if(dk>.6)ambNight=1;else if(dk<.4)ambNight=0;
  const W=ambGroups();for(const[k,g]of AMG)g.tw=W.has(k)?W.get(k).w:0;
  for(const[k,o]of W)if(!AMG.has(k))AMG.set(k,{L:o.L,tw:o.w,s:0,on:0,t:0,k:null,off:-1e9});
  for(const[k,g]of [...AMG.entries()].filter(([,g])=>!g.on&&(g.tw>=.15||g.s>=.15)).sort((a,b)=>b[1].tw-a[1].tw)){
   const p=AMP.find(q=>!q.grp);if(!p)break;const used=AMP.filter(q=>q.grp).map(q=>q.k);
   if(!(g.k&&T-g.off<180&&!used.includes(g.k))){const c=g.L.filter(x=>!used.includes(x)),L=c.length?c:g.L;g.k=L[Math.floor(Math.random()*L.length)]}
   if(p.k!==g.k){p.k=g.k;p.e.src='sfx/a/'+p.k+'.mp4'}p.grp=k;p.v=0;g.on=1;g.t=0;if(p.e.paused)p.e.play().catch(()=>{})}
  /* forget groups long gone */
  for(const[k,g]of AMG)if(!g.on&&g.tw<=0&&g.s<.001&&T-g.off>180)AMG.delete(k)}
 const sk=1-Math.exp(-dt/2);
 for(const g of AMG.values()){g.s+=(g.tw-g.s)*sk;if(g.on){g.t+=dt;if(g.s<.05&&g.t>20){g.on=0;g.off=T}}}
 const lvl=AMBV*(1-.45*dark())*(1-.4*Math.min(1,WX.rain||0))*(1-.3*muDuck());
 for(const p of AMP){if(!p.grp)continue;const g=AMG.get(p.grp),live=g&&g.on&&g.tw>=.02,tv=live?Math.sqrt(Math.max(0,g.s)):0;
  /* in: eased over ~4 s; following the mix: as it is; out of range (under 2% of the land round you): gone within 2 s */
  p.v=tv>p.v?Math.min(tv,p.v+dt/4):live?tv:Math.max(0,p.v-dt/2);
  if(p.v<=0&&!(g&&g.on)){p.grp=null;p.e.pause()}
  const gn=p.v*lvl;if(p.g)p.g.gain.setTargetAtTime(gn,T,.25);else p.e.volume=Math.max(0,Math.min(1,gn))}}catch(e){}}
/* ---------- music: the user's tracks (sfx/m/*.mp4: AAC 96 kbps from the Suno WAVs, all at -16 LUFS).
   A dynamic soundtrack, by danger level (the user's plan):
     0 exploration: one track, then a quiet gap (45-105 s), then another; never the same twice running.
       Night: Primordial Night / Moonlit Forest. Early morning: Fern Valley Morning. Jungle and pine forest: Deep Forest
       (mostly). Otherwise Ancient Wilderness / Untouched Earth / Land of Giants.
     1 threat detected: a hunting predator close by for 1.5 s (Something Is Watching)
     2 pursuit: something chasing or charging you (Predator's Pursuit / Run or Die; The Relentless Hunter when it's
       a T-rex, spino or krono)
     3 combat: hit by, or hitting, anything raptor-sized or bigger (Primal Instinct / Tooth and Claw)
     4 major combat: the fight is with a T-rex, spino, krono or brachiosaur (Clash of the Titans)
   Going up crossfades at once. It never steps down while danger lasts. Danger means something chasing or fighting you:
   a hunter that's only nearby doesn't keep pursuit or combat music going. Once it's over (MUHOLD: 4 s after a chase,
   so losing you round a tree doesn't cut it, 6 s after a blow) the music fades out over MUFADE, and if it starts again
   during the fade the same track swells back. Exploration music comes back after 25-50 s.
   Main menu: Untouched Earth, looped, from the first tap (browsers allow no sound before one).
   Quieter in the pause menu; fades out on death. Two audio elements so tracks can crossfade, both into the Music
   channel; ambience dips a little while music plays. ---------- */
const MUSX={day:['AncientWilderness','UntouchedEarth','LandOfGiants'],morn:['FernValleyMorning'],night:['PrimordialNight','MoonlitForest'],forest:['DeepForest']};
const MUSD={1:['SomethingIsWatching'],2:['PredatorsPursuit','RunOrDie'],2.5:['RelentlessHunter'],3:['PrimalInstinct','ToothAndClaw'],4:['ClashOfTheTitans']};
const MUSL={'-1':.35,0:.35,1:.36,2:.4,3:.42,4:.45,5:.5};const MUE='EndOfTheWorld';/* the ending's score (31-story; level 5) */      /* level of each danger level (×Music channel) */
const MUHOLD=[0,12,4,6,6],MUFADE=[8,8,4,4,4],MUGAP=[45,105],MUT='UntouchedEarth';
const MUBIG={rex:1,spino:1,krono:1,bronto:1};
const MP=[];let muCur=-1,muWait=6,muLast='',muT=0,muW=0,muWcd=0;
const MUL=[0,-1e9,-1e9,-1e9,-1e9],MUC={t:-1e9,big:-1e9,bc:-1e9};
function muPlayer(){const e=new Audio();e.preload='auto';let g=null;
 try{const s=AC.createMediaElementSource(e);g=AC.createGain();g.gain.value=0;s.connect(g);g.connect(bus('mu'))}catch(x){g=null}
 return{e,g,k:null,lvl:0,v:0,tv:0,rate:1}}
const muUrl=k=>'sfx/m/'+k+'.mp4';
function muPick(){const t=time,dk=dark(),b=P?P.bio|0:-1,all=[].concat(...Object.values(MUSX));let L;
 if(dk>.6)L=MUSX.night;else if(t>.94||t<.15)L=MUSX.morn;else if((b===3||b===5)&&Math.random()<.7)L=MUSX.forest;else L=MUSX.day;
 L=L.filter(k=>k!==muLast);if(!L.length)L=all.filter(k=>k!==muLast&&k!=='FernValleyMorning'&&(dk>.6||!MUSX.night.includes(k)));
 return L[Math.floor(Math.random()*L.length)]}
function muPickD(l){let L=l===2&&now-MUC.bc<3&&muLast!=='RelentlessHunter'?MUSD[2.5]:l===2?MUSD[2].concat(MUSD[2.5]):MUSD[l];
 const f=L.filter(k=>k!==muLast);return(f.length?f:L)[Math.floor(Math.random()*(f.length||L.length))]}
/* start track k at danger level lvl, fading in over fin s; the one playing fades out over fout s */
function muStart(k,lvl,fin,fout){if(!MP.length)return;const i=muCur<0?0:1-muCur,p=MP[i],o=MP[muCur];
 if(o&&o.k){o.tv=0;o.rate=1/fout}
 if(p.k)p.e.pause();p.k=k;p.lvl=lvl;p.v=0;p.tv=1;p.rate=1/fin;p.e.loop=k===MUT;muLast=k;muCur=i;
 if(!p.e.src.endsWith('/'+k+'.mp4'))p.e.src=muUrl(k);try{p.e.currentTime=0}catch(x){}p.e.play().catch(()=>{})}
function muStop(t){const p=MP[muCur];if(p&&p.k&&p.tv>0){p.tv=0;p.rate=1/t}}
/* a fight: called when you're hit, or hit something */
function muHit(d){if(!d||d.tame||!d.sp||d.sp.hp<10)return;MUC.t=now;if(MUBIG[d.k])MUC.big=now}
/* what's around you now: watched (w), chased (c, cb: by a big one) */
function muThreat(){let w=0,c=0,cb=0;const nt=dark()>.5?1.4:1;
 /* Following pets use chase to catch up. */
 for(const d of dinos){if(!live(d)||d.tame||d.baby)continue;const q=Math.hypot(d.x-P.x,d.y-P.y);if(q>34)continue;
  if((d.st==='chase'&&d.sp.hp>=10&&q<30)||(d.st==='charge'&&q<16&&(d.bw||(d.ram&&d.ram.tg===P)))){c=1;if(MUBIG[d.k])cb=1}
  else if(PCHASE[d.k]&&seesLvl(d,P)&&(d.st==='stalk'&&d.tgt===P||!d.sp.fly&&q<(d.sp.aggro||8)*nt*1.8))w=1}
 return{w,c,cb}}
function muDuck(){let m=0;for(const p of MP)if(p.k)m=Math.max(m,p.v);return m}
function muTick(dt){if(!AC)return;try{if(!MP.length)MP.push(muPlayer(),muPlayer());
 for(const p of MP)if(p.k&&p.e.ended){p.k=null;p.v=p.tv=0;if(p.lvl===0&&MP[muCur]===p)muWait=MUGAP[0]+Math.random()*(MUGAP[1]-MUGAP[0])}
 const cur=MP[muCur],playing=!!(cur&&cur.k&&cur.tv>0),cl=playing?cur.lvl:0;
 const ok=!muted&&SVOL.mu>0&&!document.hidden,title=state==='title'&&ok,on=ok&&!!P&&P.alive&&state!=='title'&&state!=='dead';
 if(title){if(!playing||cur.k!==MUT)muStart(MUT,-1,2,2)}
 else if(!on){muStop(cur&&cur.k===MUT?2.5:4);muWait=6}
 else if(playing&&cur.k===MUT){muStop(2.5);muWait=6}
 else if(state==='ending'){if(END&&!END.mu){END.mu=1;muStart(MUE,5,1.2,2.5)}}/* once per ending: it plays through to the thank-you screen */
 else if(state==='play'){
  if((muT-=dt)<=0){muT=.25;const th=muThreat();
   if(th.c){MUL[2]=now;if(th.cb)MUC.bc=now}
   muW=th.w?muW+.25:0;if(muW>=1.5&&now>muWcd)MUL[1]=now;
   MUL[3]=MUC.t;MUL[4]=MUC.big}
  let tg=0;for(let l=4;l>0;l--)if(now-MUL[l]<MUHOLD[l]){tg=l;break}
  if(tg===1&&cl>1)tg=0;/* got away: a hunter still about doesn't count */
  if(tg>0){if(!playing&&cur&&cur.k&&cur.v>0&&cur.lvl>=tg){cur.tv=1;cur.rate=1}/* still fading out: the same one again */
   else if(!playing||cl<tg)muStart(muPickD(tg),tg,playing?1:1.5,playing?1.2:1)}
  else if(playing&&cl>0){muStop(MUFADE[cl]);muWait=25+Math.random()*25;muWcd=now+30;MUL[1]=-1e9}
  else if(!playing&&(muWait-=dt)<=0)muStart(muPick(),0,3,3)}
 for(const p of MP){if(!p.k)continue;
  p.v=p.tv>p.v?Math.min(p.tv,p.v+dt*p.rate):Math.max(p.tv,p.v-dt*p.rate);
  if(p.v<=0&&p.tv===0){p.e.pause();p.e.loop=false;p.k=null}
  const lv=p.v*(MUSL[p.lvl]||.35)*(state==='pause'?.4:1);
  if(p.g)p.g.gain.setTargetAtTime(lv,AC.currentTime,.06);else p.e.volume=Math.max(0,Math.min(1,lv))}}catch(e){}}
/* the first tap or key anywhere (usually on the title) opens audio, so the main menu can have its music */
function sndFirst(){removeEventListener('pointerdown',sndFirst,true);removeEventListener('keydown',sndFirst,true);
 try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();AC.resume()}catch(e){AC=null}sndUnlock()}
addEventListener('pointerdown',sndFirst,true);addEventListener('keydown',sndFirst,true);
/* a hidden page stops at once (the frame loop doesn't run while hidden, so a fade would never finish) */
document.addEventListener('visibilitychange',()=>{if(!document.hidden)return;try{for(const p of MP)if(p.k){p.e.pause();p.k=null;p.v=p.tv=0}for(const p of AMP)p.e.pause()}catch(e){}});

/* iPhone only lets a page start an audio element from a tap: start the ambience players and the music player (silent)
   on the first tap so they can play later; and start fetching the voice files */
function sndUnlock(){if(!AC)return;try{if(!AMP.length)for(let i=0;i<4;i++)AMP.push(ambPlayer());
 for(const p of AMP){if(!p.k){p.k='meadow0';p.e.src='sfx/a/meadow0.mp4'}const q=p.e.play();if(q&&q.then)q.then(()=>{if(!p.grp)p.e.pause()}).catch(()=>{})}}catch(e){}
 try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(e){}
 try{loopTick();fireTick()}catch(e){}
 try{rainTick();for(const p of RAINP){const q=p.e.play();if(q&&q.then)q.then(()=>{if(!(p.g&&p.g.gain.value>.002))p.e.pause()}).catch(()=>{})}}catch(e){}
 try{if(!MP.length)MP.push(muPlayer(),muPlayer());for(const p of MP)if(!p.k){p.e.src=muUrl(state==='title'?MUT:muPick());const q=p.e.play();if(q&&q.then)q.then(()=>{if(!p.k)p.e.pause()}).catch(()=>{})}}catch(e){}
 sPreload()}
/* ---------- the user's own effects (sfx/u): the player's hurt (man / woman), swings, chopping, mining, pick-ups,
   thunder and rain. Timed to the swing: of its 0.3 s the strike frame starts at 0.054 s, the impact at 0.09 s (ATT);
   the bow lets go at 0.126 s. ---------- */
const U=k=>'sfx/u/'+k+'.mp4',UL=(k,n)=>Array.from({length:n},(_,i)=>U(k+i));
const UX={chop:UL('chop',8),mine:UL('mine',4),stone:UL('stone',2),thunderNear:[U('thunder0')],thunderFar:UL('thunder',5).slice(1)};
/* variation so repeated sounds don't sound the same: pjit = a pitch factor within ±a/2 that is never almost the same
   as the last one for that sound (key); vjit = a volume factor within ±a/2 */
const PJL={};function pjit(key,a){let v=1;for(let i=0;i<5;i++){v=1+(Math.random()-.5)*a;if(Math.abs(v-(PJL[key]||0))>a*.2)break}PJL[key]=v;return v}
const vjit=(a=.2)=>1+(Math.random()-.5)*a;
/* a tool or weapon swing: the whoosh peaks on the strike frame */
function swingSnd(tool){if(!AC||muted)return;const b=tool==='bow',f=tool==='fist';
 sPlay(U('whoosh'),(b?.3:f?.22:.5)*vjit(.16),0,(b?1.5:f?1.3:tool==='pick'?.85:tool==='axe'?.95:1)*pjit('whoosh',.14),0,.6,null,AC.currentTime+(b?.126:.06))}
/* a hit on something gathered, on the impact frame: rock = pick strike, wood (tree, palm, wall) = chop; a bush rustles */
function gatherSnd(p){if(!AC||muted)return;const at=AC.currentTime+.09;
 if(p.k==='rock')sPlay(sPick('umine',UX.mine),.6*vjit(.16),0,pjit('mine',.12),0,.8,null,at);
 else if(p.k==='tree'||p.k==='palm'||WALL[p.k])sPlay(sPick('uchop',UX.chop),.6*vjit(.16),0,pjit('chop',.12),0,.8,null,at);
 else if(p.k==='bush'){if(SNDB.fol)sPlay(sPick('pfol',SNDB.fol.small),.3*vjit(),0,1.1*pjit('fol',.14),0,.6,null,AC.currentTime+.02);pickSnd()}
 else pickSnd()}
/* pick-ups land as the hand takes the thing: each take's loudest moment is placed 30 ms from now (its lead-in, e.g. the
   wood take's half second of handling, is skipped) */
function pickSnd(k){if(!AC||muted)return;const at=AC.currentTime+.03;if(k==='stone'||k==='wood'||k==='log')sPlay(sPick('ustone',UX.stone),.5*vjit(.24),0,pjit('stone',.18),0,0,null,at);else sPlay(U('pickup'),.45*vjit(.24),0,pjit('pickup',.18),0,0,null,at)}
let pHurtT=-9;function pHurtSnd(){if(!AC||muted||now-pHurtT<.45)return;pHurtT=now;sPlay(NS(lookK('hurt')),.6*vjit(.14),0,pjit('hurt',.08),0,0,null,AC.currentTime+.04)}
/* thunder from a strike dist tiles away: later and more muffled the further; near ones crack */
function thunderS(dist){if(!AC||muted)return;const t=AC.currentTime+Math.min(3,dist*.12),v=Math.max(.08,.75-dist*.022),k=sPick(dist<10?'uthn':'uthf',dist<10?UX.thunderNear:UX.thunderFar);
 sBuf(k).then(buf=>{if(!buf||!AC||muted)return;try{const s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();s.buffer=buf;s.playbackRate.value=.92+Math.random()*.16;
  f.type='lowpass';f.frequency.value=dist<8?9000:Math.max(500,6000-dist*140);g.gain.value=v;s.connect(f);f.connect(g);g.connect(bus('amb'));s.start(Math.max(t,AC.currentTime))}catch(e){}})}
/* rain: two streamed loops, the lighter (rain0) leading in light rain and the heavier (rain1) in a storm */
const RAINF=[2.2,1],RAINV=.5,RAINP=[];
function rainTick(){if(!AC)return;try{if(!RAINP.length)for(let i=0;i<2;i++){const e=new Audio(U('rain'+i));e.loop=true;e.preload='auto';let g=null;
  try{const s=AC.createMediaElementSource(e);g=AC.createGain();g.gain.value=0;s.connect(g);g.connect(bus('amb'))}catch(x){}RAINP.push({e,g,off:0})}
 const on=!muted&&state==='play'&&!WX.cold,r=on?Math.min(1,WX.rain||0):0,st=Math.min(1,WX.storm||0),T=AC.currentTime;
 const W=[r*(.8-.5*st),r*(.4+.6*st)];
 RAINP.forEach((p,i)=>{const v=W[i]*RAINV*RAINF[i];if(p.g)p.g.gain.setTargetAtTime(v,T,.6);else p.e.volume=Math.min(1,v);
  if(v>.002){p.off=0;if(p.e.paused)p.e.play().catch(()=>{})}else if(!p.e.paused&&(p.off+=1/60)>3)p.e.pause()})}catch(e){}}
/* ---------- the user's picks (from the "Synth sound swap" sheet), in place of synth sounds:
   eating, drinking, filling the waterskin, a tree falling, creatures biting each other, carnivores feeding, the bull
   pawing, the pachy's warning, raptors breaking into a charge, a ptero diving at you, menu clicks, the hotbar, and a
   campfire crackle near a lit fire. The rest stay synth until the user brings recordings. ---------- */
const PICK={dbiteBig:[2],dbiteSmall:[7,8],feed:[0,1],paw:[347,348,349],raptorGo:[176,177,178,179,180]};
function pSnd(k,vol=.5){if(!AC||muted)return;sPlay(U(k),vol*vjit(.14),0,pjit('p'+k,.08))}
/* menu clicks: every screen change (pause, title, options, craft, back, Esc, gamepad) and every tap on a menu or HUD
   button clicks, unless that tap already made its own sound (SNDN counts sPlay calls). The bag and map have their own
   sounds; attack, jump, eat, run and the bag buttons are gameplay, so they stay quiet. */
let SNDN=0,SHOWN='title';const NOCLICK=/^(bAct|bRun|bJump|bEat|bBag|bBagD)$/;
function uiClick(){nSnd('ui_select',.4,undefined,.06)}/* confirming: any button clicked, a screen opened or closed */
document.addEventListener('click',e=>{const b=e.target&&e.target.closest&&e.target.closest('button,[role=button],[role=tab],[role=option],[role=switch],[role=radio],input,select,label,a');
 if(!b||NOCLICK.test(b.id))return;const n=SNDN;setTimeout(()=>{if(SNDN===n)uiClick()},0)},true);
/* on PC a softer click as the mouse moves onto each button (once per button; not for touch, pen or gamepad) */
let HOVB=null,HOVT=0;
document.addEventListener('pointerover',e=>{if(e.pointerType!=='mouse')return;const b=e.target&&e.target.closest&&e.target.closest('button,[role=button],[role=tab],[role=option],[role=switch],[role=radio],select,a');
 if(b===HOVB)return;HOVB=b;if(!b||b.disabled||NOCLICK.test(b.id)||b.offsetParent===null)return;const t=performance.now();if(t-HOVT<35)return;HOVT=t;uiSnd('click',.2)},true);
function uiSnd(k,vol=.4){if(!AC||muted)return;sPlay(k==='click'?NS('ui_click'):U(k),vol*vjit(.1),0,pjit('ui'+k,.06)*UIDEEP)}
/* a tree coming down: the take is cut so its crash lands 1.1 s in, when the falling tree hits the ground (FALL_T) */
function treeFallSnd(p){if(!AC||muted)return;const q=sPos(p.x,p.y,30);if(q)sPlay(NS('tree_fall'),q[0]*vjit(.1),q[1],pjit('tf',.06),0,0)}
/* one creature biting another: the crunch on the jaw-snap frame, 0.1 s into the bite */
function dinoBiteSnd(d){if(!AC||muted)return;const q=sPos(d.x,d.y,20);if(q)sPlay(sPick('dbite'+(d.r>.7?'B':'S'),d.r>.7?PICK.dbiteBig:PICK.dbiteSmall),q[0]*.8*vjit(),q[1],pjit('db',.1),0,1.2,null,AC.currentTime+.1)}
/* carnivores feeding: a stretch of one of the two long meat-eating takes, from a random point, at most every 2.5 s (compys: their chewing loop) */
function feedSnd(c,d){if(d&&d.k==='compy')return;   /* compys: the chewing loop (loopTick) */
 if(!AC||muted||!SVOL.fx||(c.fsT||0)>now)return;const q=sPos(c.x,c.y,16);if(!q)return;c.fsT=now+2.5+Math.random();
 const n=PICK.feed[Math.floor(Math.random()*2)];sBuf(n).then(buf=>{if(!buf||!AC)return;try{const s=AC.createBufferSource(),g=AC.createGain(),len=Math.min(3,buf.duration),off=Math.random()*Math.max(0,buf.duration-len),t=AC.currentTime;
  s.buffer=buf;s.playbackRate.value=pjit('feed',.1);let out=g;s.connect(g);if(AC.createStereoPanner){const pn=AC.createStereoPanner();pn.pan.value=q[1];g.connect(pn);out=pn}out.connect(bus('fx'));
  const v=q[0]*.8*VOXV;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.15);g.gain.setValueAtTime(v,t+len-.5);g.gain.linearRampToValueAtTime(.0001,t+len);s.start(t,off);s.stop(t+len+.05)}catch(e){}})}
/* campfire crackle: a seamless 6 s loop following the nearest lit campfire within 12 tiles (not torches) */
const FIREV=1.1;
function fireTick(){if(!AC)return;try{
 let d=99;if(!muted&&state==='play'&&P)for(const f of fires)if(f.fuel>0&&f.k!=='torch'){const q=Math.hypot(f.x-P.x,f.y-P.y);if(q<d)d=q}
 nLoopSet(nLoop('fire','fx',U('fire')),d<12?FIREV*Math.pow(1-d/12,1.3):0,.3)}catch(e){}}
/* ---------- the user's own recordings (sfx/n, from DinoGame\sfx\new): everything that was still synth.
   Voices go by character (male_/female_): jump, land, death, hurt, cooking done. Weapon hits land on the swing's impact
   frame (+0.09 s): fist = punch, spear (and the axe or pick used as a weapon) = spear_stab, club = club_hit (for a club
   to come). Wind and swimming sea creatures are seamless loops. ---------- */
/* female_land starts .39 s into its recording (the take has a near-silent lead-in, so its grunt came .4 s after you
   landed, like a second jump grunt); breath_f plays twice as loud as breath_m (a softer take) */
/* the short recordings live in ONE file, sfx/n/pack.mp4 (the artifact holds at most 512 files): name -> [start s, length s].
   sBuf cuts each one out of the pack the first time it is played; ids stay 'sfx/n/<name>.mp4'. */
/* voice takes s401 and up live in one pack (sfx/v/pack1.mp4: the published copy holds at most 512 files), cut out by
   sBuf like the sfx/n pack: id -> [start s, length s] */
const VPACKF='sfx/v/pack1.mp4',VPACK={"401":[0.3,1.95],"402":[2.55,1.955],"403":[4.805,1.985],"404":[7.09,1.99],"405":[9.38,1.965],"406":[11.645,0.975],"407":[12.92,1.975],"408":[15.195,2.0],"409":[17.495,1.3],"410":[19.095,1.89],"411":[21.285,1.87],"412":[23.455,0.995],"413":[24.75,1.975],"414":[27.025,1.615],"415":[28.94,1.955],"416":[31.195,0.905],"417":[32.4,1.605],"418":[34.305,1.995],"419":[36.6,2.0],"420":[38.9,1.63],"421":[40.83,2.0],"422":[43.13,1.0],"423":[44.43,1.0],"424":[45.73,1.97],"425":[48.0,0.99],"426":[49.29,0.68],"427":[50.27,0.525],"428":[51.095,0.525],"429":[51.92,0.385],"430":[52.605,0.525],"431":[53.43,0.525],"432":[54.255,0.525],"433":[55.08,0.505],"434":[55.885,0.525],"435":[56.71,0.495],"436":[57.505,0.525],"437":[58.33,0.665],"438":[59.295,0.725],"439":[60.32,0.725],"440":[61.345,0.725],"441":[62.37,0.725],"442":[63.395,0.725],"443":[64.42,0.725],"444":[65.445,1.0]};
const NPACKF='sfx/n/pack.mp4',NPACK={"arrow_hit":[0.3,0.205],"arrow_tree_hit":[0.805,0.29],"bag_open_close":[1.395,0.4865],"basket_close":[2.1815,0.4865],"basket_open":[2.968,0.345],"basket_pickup":[3.613,0.4865],"birds":[4.3995,1.945],"bundle_collect":[6.6445,0.4865],"club_hit":[7.431,0.4865],"coconut_land":[8.2175,0.875],"female_cooking_done":[9.3925,0.99],"female_death":[10.6825,1.0],"female_hurt":[11.9825,0.985],"female_jump":[13.2675,0.325],"female_land":[14.2825,0.335],"finish_craft":[14.9175,0.355],"inventory_full":[15.5725,0.33],"male_cooking_done":[16.2025,0.875],"male_death":[17.3775,0.96],"male_hurt":[18.6375,0.51],"male_jump":[19.4475,0.235],"male_land":[19.9825,0.465],"move_items_inventory":[20.7475,0.4865],"no_room":[21.534,0.39],"no_sleep_yet":[22.224,0.8],"ocean_dino_bite":[23.324,0.995],"open_close_map":[24.619,0.4865],"paddle":[25.4055,0.4865],"pick_up_bone":[26.192,0.4865],"pickup_raft":[26.9785,0.4865],"place_build":[27.765,0.4865],"place_raft":[28.5515,0.78],"plant_torch":[29.6315,0.4865],"player_rammed":[30.418,0.58],"punch":[31.298,0.38],"raft_board":[31.978,1.0],"save":[33.278,0.4865],"skinning":[34.0645,1.0],"spear_stab":[35.3645,0.4865],"steg_tail":[36.151,0.45],"tool_weapon_break":[36.901,0.345],"tree_fall":[37.546,2.05],"tree_shake":[39.896,1.0],"ui_click":[41.196,0.09],"ui_click2":[41.586,0.14],"ui_select":[42.026,0.265],"ui_switch_tabs":[42.591,0.155],"wooden_ram":[43.046,1.0]};let NPW=0;
/* small packs of their own, cut the same way: name -> [file, start s, length s]. tarsteps.mp4 holds Tavis's six
   steps through tar, split apart with silence between */
const SUBP={},TSTEPS=[];[[.25,.5],[1,.46],[1.71,.62],[2.58,.63],[3.46,.48],[4.19,.52]].forEach((o,i)=>{SUBP['tarstep'+i]=['sfx/n/tarsteps.mp4',o[0],o[1]];TSTEPS.push('sfx/n/tarstep'+i+'.mp4')});
const NS=k=>'sfx/n/'+k+'.mp4',lookK=k=>((P?.look||LOOK)==='woman'?'female_':'male_')+k;
/* UIDEEP: every UI click plays this much slower, so deeper (.7 = about 6 semitones down; .85 was too subtle) */
const UIDEEP=.7;
const stationClips={bench:'crafting_complete',furnace:'furnace_complete',rack:'tanner_complete',dry:'drying_complete'};
function stationBuffer(path){
 return sBuf(path).then(buf=>{
  // A failed first fetch must not silence this station for the session.
  if(!buf)delete SRAW[path];
  return buf})}
function playStationFinish(k){
 const clip=stationClips[k];
 if(!clip||!AC||muted||!SVOL.fx)return;
 const path=NS(clip),start=performance.now();
 stationBuffer(path).then(buf=>{
  if(!AC||muted||performance.now()-start>2500)return;
  const volume=k==='dry'?1.45:.8;
  sPlay(buf?path:NS('finish_craft'),buf?volume:.8,0,1)})}
// Timed jobs can finish while walking around or using a different station.
function stationDone(p){
 if(!P||!AC||!stationClips[p.k]||state==='title')return;
 if((state==='craft'&&CFIRE===p)||Math.hypot(p.x-P.x,p.y-P.y)<6)playStationFinish(p.k)}
function nSnd(k,vol=.5,at,pj=.07){if(!AC||muted)return;sPlay(NS(k),vol*vjit(.12),0,pjit('n'+k,pj)*(k.startsWith('ui_')?UIDEEP:1),0,0,null,at)}
function nSndAt(k,x,y,range=16,vol=.8,at){if(!AC||muted)return;const q=sPos(x,y,range);if(q)sPlay(NS(k),q[0]*vol*vjit(.12),q[1],pjit('n'+k,.08),0,0,null,at)}
function hitSnd(tool){nSnd(tool==='fist'?'punch':tool==='club'?'club_hit':'spear_stab',.6,AC?AC.currentTime+.09:undefined)}
/* streamed loops: wind (Ambience) follows the wind's strength; the sea-creature swim (Effects) follows the nearest one
   swimming within 16 tiles */
const WINDV=.5,SWIMV=.6,BREATHV=.2,CEATV=.5,TARV=1,TSTEPV=.75,LOOPS={};
try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(e){}
let ACW=0;let PADW=null;
/* short loops (wind, sea swim, breathing, campfire) are Web Audio buffers that loop for ever from the first tap, at
   zero volume when not heard: starting and stopping <audio> elements makes iPhones drop all sound for a moment */
function nLoop(k,b,url,pan){if(LOOPS[k])return LOOPS[k];const L=LOOPS[k]={g:null,src:null,p:null};
 try{L.g=AC.createGain();L.g.gain.value=0;if(pan&&AC.createStereoPanner){L.p=AC.createStereoPanner();L.g.connect(L.p);L.p.connect(bus(b))}else L.g.connect(bus(b));
  sBuf(url||NS(k)).then(buf=>{if(!buf||L.src)return;const s=AC.createBufferSource();s.buffer=buf;s.loop=true;s.connect(L.g);s.start();L.src=s})}catch(x){}return L}
function nLoopSet(L,v,tc=.4,pan){if(L.g)L.g.gain.setTargetAtTime(v,AC.currentTime,tc);if(L.p&&pan!=null)L.p.pan.setTargetAtTime(pan,AC.currentTime,.15)}
function loopTick(){if(!AC)return;if(!NPW){NPW=1;sBuf(NPACKF)}if(AC.state!=='running'&&!muted){const t=performance.now();if(t-ACW>1000){ACW=t;try{AC.resume()}catch(e){}}}try{const on=!muted&&state==='play'&&!!P;
 /* paddling: one stroke each time the blade enters the water (a quarter into the rowing cycle, P.wp) */
 if(on&&P.riding&&P.alive&&P.mv&&P.atk<=0){const w=((P.wp||0)%1+1)%1,o=PADW,E=.27;if(o!=null&&(o<=w?o<E&&w>=E:o<E||w>=E))nSnd('paddle',.18,undefined,.14);PADW=w}else PADW=null;
 nLoopSet(nLoop('wind','amb'),on?Math.min(1,WX.wind||0)*(.45+.55*Math.min(1,WX.gust||0))*WINDV:0);
 let d=99;if(on)for(const o of dinos)if(o.sp&&o.sp.aq&&!o.dead&&!o.dying){const q=Math.hypot(o.x-P.x,o.y-P.y);if(q<d)d=q}
 nLoopSet(nLoop('seaswim','fx'),d<16?SWIMV*Math.pow(1-d/16,1.3):0);
 /* compys chewing (the user's loop): follows the nearest compy eating within 12 tiles, a little louder for a pack */
 let cq=null,cn=0;if(on)for(const o of dinos)if(o.k==='compy'&&o.eatT>0&&live(o)){const q=sPos(o.x,o.y,12);if(q){cn++;if(!cq||q[2]<cq[2])cq=q}}
 if(cq||LOOPS.compyeat)nLoopSet(nLoop('compyeat','fx',null,1),cq?CEATV*cq[0]*Math.min(1.4,1+.15*(cn-1)):0,cq?.25:.3,cq?cq[1]:null);
 /* a tar pit bubbling (Tavis's loop): the nearest pit, measured from its edge: full strength in it and up to 3 tiles out,
    fading to nothing 22 tiles away, panned towards it */
 let tv=0,tp=0,te=99;if(on&&typeof LMPOOL!=='undefined')for(const p of LMPOOL){if(p.t!=='tar')continue;const dx=p.x-P.x,dy=p.y-P.y,dd=Math.hypot(dx,dy),e=Math.max(0,dd-p.r);
  if(e<22&&e<te){te=e;tv=e<3?1:Math.pow(1-(e-3)/19,1.3);const q=sPos(P.x+dx*(e/(dd||1)),P.y+dy*(e/(dd||1)),23);tp=e<1?0:q?q[1]:0}}
 if(tv||LOOPS.tarpit)nLoopSet(nLoop('tarpit','amb',null,1),TARV*tv,tv?.6:.8,tp);
 /* catching your breath (the user's loops, by character): fades in below 25 stamina, full while exhausted (stamina
    ran out; it lasts until stamina is back over 30), easing off as you recover; not while drowning or asleep */
 const br=on&&P.alive&&!P.mnt/* (it did the running) */&&!(P.slp>0)&&!(P.drown>0)?(P.ex?Math.max(.4,1-P.sta/30*.6):P.sta<25?.6*(1-P.sta/25):0):0,bk=(P?.look||LOOK)==='woman'?'breath_f':'breath_m';
 for(const k of['breath_m','breath_f'])if(k===bk||LOOPS[k])nLoopSet(nLoop(k,'fx'),k===bk?br*BREATHV*(k==='breath_f'?2:1):0,br>0?.5:1.2)}catch(e){}}
/* ---------- wings: one flap sound per wingbeat (each time the wing cycle d.wp passes a whole beat while flying and
   flapping). The quetzalcoatlus: deep, slow and heard far off; pterodactyls: light. [range tiles, volume, pitch, longest s]
   Also the quetz calls as it takes off. ---------- */
const FLAP={quetz:[40,2.2,.62,1.3],ptero:[12,.4,1.2,.7]};/* quetz louder and further */
function flapTick(){if(state!=='play'||!AC||muted||!SVOL.fx||!P||!SNDB.wing)return;
 for(const d of dinos){const f=FLAP[d.k];if(!f||!live(d))continue;
  if(d.k==='quetz'&&d.baby){/* your young one, practising: light and quick */const b=d.ya===1||d.ya===3||d.ya===4?Math.floor((d.yt||0)*2):-1;if(b>=0&&b!==d.wpB){const p=sPos(d.x,d.y,16);if(p)sPlay(sPick('wingquetz',SNDB.wing.W),p[0]*(.35+.5*d.age),p[1],1.7-.8*d.age,0,.6)}d.wpB=b;continue}
  const b=Math.floor(d.wp||0),air=(d.alt||0)>=.5&&(d.flap>0||d.st==='takeoff'||d.st==='climb');
  if(air&&d.wpB!=null&&b!==d.wpB){const p=sPos(d.x,d.y,f[0]);if(p)sPlay(sPick('wing'+d.k,SNDB.wing.W),p[0]*f[1],p[1],f[2]*(1+(Math.random()-.5)*.08),0,f[3])}
  d.wpB=b;
  if(d.k==='quetz'&&d.st!==d.stB){if(d.st==='takeoff'&&d.stB&&Math.random()<.7)vox(d,'C',45);d.stB=d.st}}}
/* ---------- footsteps: each animal's set (big clawed feet, big flat feet, triceratops, raptor), its loudness, how far
   it carries (tiles) and pitch. The ground decides the take: soft (forest/grass), rock, sand, gravel, puddle, water ---------- */
const FOOT={bear:['claw',.5,16,1.25],rex:['claw',1,32,.95],spino:['claw',.9,28,1],imperobator:['rap',.8,12,.85],terrorbird:['rap',.75,14,.8],saber:['rap',.55,10,.8],raptor:['rap',.7,10,1],compy:['rap',.3,6,1.5],
 bronto:['flat',1,34,.85],stego:['flat',.8,24,1.05],mammoth:['flat',.85,26,1],trike:['tri',.9,20,1],pachyrhino:['tri',.8,18,1.05],aurochs:['tri',.7,16,1.1],pachy:['tri',.55,14,1.25],para:['tri',.65,16,1.15],santuccimeryx:['rap',.4,8,1.3],
 quetz:['rap',.75,16,.8]};
function ground(x,y,small){const t=tile(Math.floor(x),Math.floor(y));if(!t||!land(x,y)||t===4)return small?'puddle':'water';
 if(t===9||t===10)return 'snow';if(t===11)return 'ice';
 if(t===7||t===8)return small?'stone':'rock';if(t===1||t===6)return small?'sand':'forest';if(t===9||t===10)return small?'gravel':'forest';return small?'grass':'forest'}
const FTV=.75;   /* all animal footsteps: the camera sits high above the ground */
/* snow and ice (snowfield and tundra; the frozen lake) have one set of steps for everyone: the animal's own loudness and
   pitch from FOOT, and the heavy sets (clawed, flat, triceratops feet) a little lower still, for weight */
function footSnd(d){if(!AC||muted||state!=='play'||!P)return;const f=FOOT[d.k];if(!f)return;const B=SNDB['ft_'+f[0]];if(!B)return;
 const g=ground(d.x,d.y,f[0]==='rap'),cold=(g==='snow'||g==='ice')&&SNDB['ft_'+g],L=cold?cold.all:B[g]||B.grass||B.forest;if(!L)return;const p=sPos(d.x,d.y,f[2]*(d.baby?.6:1));if(!p)return;
 sPlay(sPick('ft'+(cold?'':f[0])+g,L),p[0]*f[1]*FTV*(d.baby?.4:1)*(d.run?1.15:.85)*vjit(),p[1],f[3]*(cold&&f[0]!=='rap'?.85:1)*(d.baby?1.3:1)*pjit('ft'+d.k,.12),0,1.6)}
/* the archelon: the drag of its flippers on the sand, once per heave on land (mv), or scraping while it digs (dig) */
function archSnd(d,k){if(!AC||muted||state!=='play'||!P||!SNDB.arc_mv)return;const p=sPos(d.x,d.y,22);if(!p)return;
 sPlay(sPick('arcmv',SNDB.arc_mv.M),p[0]*(k==='dig'?.55:.9)*vjit(),p[1],(k==='dig'?1.2:.95)*pjit('arcmv',.1),0,1.2)}
/* the brachiosaurus stomp: both front feet slam down, a beat apart: its own heavy footstep, much louder and lower */
function stompSnd(d,x,y){if(!AC||muted||!P)return;const B=SNDB.ft_flat;if(!B)return;const g=ground(x,y,0),L=B[g]||B.grass||B.forest;if(!L)return;
 const p=sPos(x,y,48);if(!p)return;for(const[t,v]of[[0,1],[.11,.85]])sPlay(sPick('stomp'+g,L),Math.min(1.6,p[0]*1.9*v)*vjit(),p[1],.62*pjit('stomp',.08),0,2.2,null,AC.currentTime+t)}
/* your own steps: the light raptor set, pitched up and quiet (the camera is far above you).
   In tall grass each step also rustles; wading, the steps splash (louder the deeper); swimming, each stroke splashes.
   Foliage and water takes start at their loudest part (at), so the sound lands on the step. */
/* a spear jab into the water: the swimming splash, a little higher */
function fishSplash(){if(!AC||muted||!SNDB.ft_flat)return;sPlay(sPick('pjab',SNDB.ft_flat.water),.42*vjit(),0,1.2*pjit('pjab',.12),0,1.1,null,AC.currentTime+.09)}
function pStep(){if(!AC||muted||state!=='play'||P.riding||P.mnt)return;
 /* in tar: one of Tavis's sucking tar steps per stride, never the same one twice running, in place of the wading splash */
 if(P.tarW){sPlay(sPick('ptar',TSTEPS),TSTEPV*vjit(.1),0,pjit('ptar',.06),0,.9);return}const now0=AC.currentTime,j=k=>pjit(k,.14);
 if(P.swim){if(Math.floor(P.wp*2)%2||!SNDB.ft_flat)return;sPlay(sPick('pswim',SNDB.ft_flat.water),(P.run?.3:.22)*vjit(),0,1.25*j('pswim'),0,1.1,null,now0+.05);return}
 if(now-(P.folHit??-9)<.35&&SNDB.fol)sPlay(sPick('pfol',SNDB.fol.small),(P.run?.7:.5)*vjit(),0,1.1*j('pfol'),0,.6,null,now0+.04);
 if(!land(P.x,P.y)&&(P.dep||0)>.25&&SNDB.ft_claw){const dp=Math.min(1,P.dep/1.5);sPlay(sPick('pwade',SNDB.ft_claw.water),(P.run?.3:.2)*(.6+.6*dp)*vjit(),0,1.35*j('pwade'),0,.9,null,now0+.03);return}
 const B=SNDB.ft_rap;if(!B)return;const g=ground(P.x,P.y,1),cold=(g==='snow'||g==='ice')&&SNDB['ft_'+g],L=cold?cold.all:B[g]||B.grass;if(!L)return;
 sPlay(sPick('pft'+g,L),(P.run?.17:.105)*vjit(),0,(cold?1.12:1.5)*j('pft'),0,.9)}/* quieter and higher than a raptor; raised ~3 dB Dec 9 */
/* in the water: a splash going in, and soft lapping while treading water */
function pWaterTick(){if(state!=='play'||!P||!AC||muted||!SNDB.ft_flat)return;const sw=!!P.swim&&!P.riding;
 if(sw&&!P.swPrev)sPlay(sPick('psplash',SNDB.ft_claw.water),.4*vjit(),0,1.05*pjit('psplash',.12),0,1.6,null,AC.currentTime+.02);P.swPrev=sw;
 if(sw&&!P.mv&&now>(P.trT||0)){P.trT=now+1.8+Math.random()*.8;sPlay(sPick('ptread',SNDB.ft_flat.water),.12*vjit(),0,1.5*pjit('ptread',.14),0,1.2)}}
/* ---------- foliage: pushing through tall grass and bushes, big animals shoving trees ---------- */
function folSnd(m,run){if(!AC||muted||!SNDB.fol)return false;if((m.fsT||0)>now)return true;
 const big=m!==P&&m.r>.9,kind=big?'big':m===P?'small':(m.k==='raptor'||m.k==='compy'||m.k==='imperobator')?(Math.random()<.3?'sudden':'pass'):'small';
 const L=SNDB.fol[kind];if(!L)return false;const p=m===P?[.55,0]:sPos(m.x,m.y,big?24:16);if(!p)return true;m.fsT=now+(big?3:1.6)+Math.random();
 sPlay(sPick('fol'+kind,L),p[0]*(m===P?.4:.8),p[1],1,0,big?4:2.4);return true}
/* ---------- eggs: a single crack, or a hatching (shell and the chick inside) ---------- */
function eggSnd(kind,x,y,range=20){if(!AC||muted||!SNDB.egg)return false;const L=SNDB.egg[kind];if(!L)return false;const p=sPos(x,y,range);if(!p)return true;
 sPlay(sPick('egg'+kind,L),p[0],p[1],1+(Math.random()-.5)*.1,0,kind==='hatch'?6:1.5);return true}

function uiArt(){
 {const R=['.###########.','#,,,,,|,,,,,#','#,~~~~|~gg~,#','#,~gg~|gggg,#','#,gggg|gg~~,#','#,~gx~|~~~~,#','#,~~~~|~~~~,#','.###########.'],C={'#':'#6a4426',',':'#e6d2a0','|':'#c4a670','~':'#7cb8cc','g':'#5f9a46','x':'#c8342a'};
  ICO.map={u:px2(13,8,D=>{for(let y=0;y<8;y++)for(let x=0;x<13;x++){const c=C[R[y][x]];if(c)D[y*13+x]=C32(c)}}).toDataURL(),w:13,h:8}}
 /* the "turn your phone sideways" picture: a phone outline that turns from upright to sideways under a curved arrow,
   holds there, and starts again (only drawn while the notice shows) */
{const c=$('rotIc');c.width=c.height=48;const g=c.getContext('2d'),Y='#ffd25e',r=$('rot');
 const rr=(x,y,w,h,q)=>{g.beginPath();g.moveTo(x+q,y);g.arcTo(x+w,y,x+w,y+h,q);g.arcTo(x+w,y+h,x,y+h,q);g.arcTo(x,y+h,x,y,q);g.arcTo(x,y,x+w,y,q);g.closePath()};
 const draw=t=>{const T=t%2.6,e=T<.7?0:T<1.4?sm((T-.7)/.7):T<2.3?1:1-sm((T-2.3)/.3);g.clearRect(0,0,48,48);
  g.save();g.translate(24,24);
  /* two arrows at opposite corners, both turning clockwise: the way the phone turns */
  g.strokeStyle=g.fillStyle=Y;g.globalAlpha=.85;g.lineWidth=2.6;g.lineCap='round';const R=20;
  for(const[a0,a1]of[[-PI*.97,-PI*.62],[PI*.03,PI*.38]]){g.beginPath();g.arc(0,0,R,a0,a1);g.stroke();
   const hx=Math.cos(a1)*R,hy=Math.sin(a1)*R,tx=-Math.sin(a1),ty=Math.cos(a1),nx=Math.cos(a1),ny=Math.sin(a1);g.beginPath();
   g.moveTo(hx+tx*4.5,hy+ty*4.5);g.lineTo(hx-tx*1.2+nx*4,hy-ty*1.2+ny*4);g.lineTo(hx-tx*1.2-nx*4,hy-ty*1.2-ny*4);g.closePath();g.fill()}
  /* the phone */
  g.globalAlpha=1;g.rotate(e*PI/2);rr(-7,-12,14,24,3);g.fill();g.globalCompositeOperation='destination-out';rr(-5,-9,10,16,1);g.fill();
  g.globalCompositeOperation='source-over';g.globalAlpha=.25;rr(-5,-9,10,16,1);g.fill();g.globalAlpha=1;g.beginPath();g.arc(0,9.6,1.2,0,TAU);g.fill();g.restore()};
 draw(0);setInterval(()=>{if(r&&r.offsetWidth)draw(performance.now()/1000)},33)}
 const bars={iHp:[['.##.##.','#######','#######','.#####.','..###..','...#...'],'#e8473b','#ff9a8a','#a02a22'],
  iSta:[['...##','..##.','.##..','#####','..##.','.##..','##...'],'#c8ef5a','#f2ffb0','#7a9a2a']};
 for(const id in bars){const[r,c1,c2,c3]=bars[id],e=$(id);if(e)e.src=maskIcon(r,c1,c2,c3).toDataURL()}
 const ring=(R1,R2,col,fill)=>{const s=R1*2+3;return px2(s,s,D=>{for(let y=0;y<s;y++)for(let x=0;x<s;x++){const d=Math.hypot(x-s/2+.5,y-s/2+.5);if(d<=R1+.5&&d>=R2-.5)D[y*s+x]=C32(col);else if(d<R2-.5&&fill)D[y*s+x]=C32(fill,.25);else if(d<=R1+1.5&&d>R1+.5)D[y*s+x]=C32('#060d0a',.6)}}).toDataURL()};
 $('base').style.backgroundImage=`url(${ring(13,11,'#fbf1d6','#000000')})`;$('knob').style.backgroundImage=`url(${ring(6,0,'#fbf1d6')})`;
 document.querySelectorAll('[data-ic]').forEach(e=>{e.src=ICO[e.dataset.ic].u;e.style.width=ICO[e.dataset.ic].w*2+'px'})}
let last=0;const hudC={};
/* ---------- sky clock: a dome of sky with the sun (by day) or the moon (by night) riding its arc, sunrise on the left.
   sunPos() is the one sun path in the game: the clock and the 3D lighting both follow it ---------- */
const SUNUP=.965,SUNDN=.665;
function sunPos(t){const d=((t-SUNUP)%1+1)%1,L=((SUNDN-SUNUP)%1+1)%1;return d<L?{day:1,u:d/L}:{day:0,u:(d-L)/(1-L)}}
const hx3=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)],mx3=(a,b,t)=>a.map((v,i)=>Math.round(v+(b[i]-v)*t));
/* sky at the top and at the horizon through the day: night, dawn glow, day, sunset glow */
const SKY={n:[hx3('#0c1638'),hx3('#1f2c5c')],g:[hx3('#4a5a9c'),hx3('#ff9a5a')],d:[hx3('#4aa8e8'),hx3('#bfe8f8')]};
const STARS=[[9,3],[15,6],[22,2],[29,5],[35,3],[13,9],[31,9],[26,7]];
/* the compass: a strip of bearings, the one straight up the screen in the middle. North is up on the map; the camera
   can turn, so the strip turns with it */
/* 5x7 letters for the compass, outlined so they read over anything */
const CGL={N:['#...#','##..#','##..#','#.#.#','#..##','#..##','#...#'],E:['#####','#....','#....','####.','#....','#....','#####'],
 S:['.####','#....','#....','.###.','....#','....#','####.'],W:['#...#','#...#','#...#','#.#.#','#.#.#','##.##','#...#']};
function cmpLetter(g,ch,x,y,col){const R0=CGL[ch];g.fillStyle='#120c08';for(let j=0;j<7;j++)for(let i=0;i<5;i++)if(R0[j][i]==='#')g.fillRect(x+i-1,y+j-1,3,3);
 g.fillStyle=col;for(let j=0;j<7;j++)for(let i=0;i<5;i++)if(R0[j][i]==='#')g.fillRect(x+i,y+j,1,1)}
function drawCompass(){const cv3=$('cmp');if(!cv3||!R3.u)return;const u=R3.u,th=Math.atan2(u[0],-u[2]),deg=((th*180/PI)%360+360)%360,key=Math.round(deg*2);if(hudC.cmp===key)return;hudC.cmp=key;
 const g=cv3.getContext('2d'),W3=cv3.width,H3=cv3.height,c=W3/2;g.clearRect(0,0,W3,H3);g.imageSmoothingEnabled=false;
 for(let b=0;b<360;b+=15){let d=((b-deg+540)%360)-180;if(Math.abs(d)>95)continue;const x=Math.round(c+d/90*(c-3));
  if(b%90===0)cmpLetter(g,'NESW'[b/90],x-2,2,b===0?'#ff6a4a':'#fbf1d6')
  else{const tall=b%45===0;g.fillStyle=tall?'#d8ccb0':'#8a826e';g.fillRect(x,tall?4:6,1,tall?4:2)}}
 g.fillStyle='#ffd45a';g.fillRect(c-1,0,3,1);g.fillRect(c,1,1,1);g.fillRect(c-1,H3-1,3,1);g.fillRect(c,H3-2,1,1)}
function drawClock(){const cv2=$('clock');if(!cv2)return;{const o=Math.round(overcast()*20)/20;if(hudC.ov!==o){hudC.ov=o;cv2.style.filter=o?`drop-shadow(0 2px 0 rgba(0,0,0,.45)) saturate(${1-o*.65}) brightness(${1-o*.3})`:''}}const key=Math.round(time*220);if(hudC.ck===key)return;hudC.ck=key;
 const g=cv2.getContext('2d'),W=44,H=15,cx=(W-1)/2,rx=W/2-.5,ry=H-.5,sp=sunPos(time),dk=dark();
 /* glow: 1 right at sunrise/sunset, fading out over the first and last part of the arc */
 const edge=sp.day?Math.max(0,1-Math.min(sp.u,1-sp.u)/.18):0,top=mx3(mx3(SKY.d[0],SKY.g[0],edge*.6),SKY.n[0],dk),hor=mx3(mx3(SKY.d[1],SKY.g[1],edge),SKY.n[1],Math.max(0,dk-edge*.5));
 const im=g.createImageData(W,H),D=im.data,inside=(x,y)=>{const a=(x-cx)/rx,b=(H-1-y)/ry;return a*a+b*b<=1},put=(x,y,c,a=255)=>{if(x<0||y<0||x>=W||y>=H||!inside(x,y))return;const k=(y*W+x)*4;D[k]=c[0];D[k+1]=c[1];D[k+2]=c[2];D[k+3]=a};
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){if(!inside(x,y))continue;const t=Math.min(1,Math.max(0,y/(H-4)+(B4[(x&3)+((y&3)<<2)]-.5)*.28));put(x,y,mx3(top,hor,t))}
 if(dk>.3)for(const[x,y]of STARS)if(!sp.day||dk>.6)put(x,y,mx3(top,hx3('#fff6d8'),Math.min(1,(dk-.3)*1.6)));
 /* the body: a 5x5 disc on the arc, drawn before the ground so it rises out of the hills */
 const bx=Math.round(3+sp.u*(W-7)),by=Math.round(H-4-Math.sin(Math.PI*sp.u)*(H-8)),DISC=['.###.','#####','#####','#####','.###.'];
 const cA=sp.day?hx3(edge>.5?'#ffb84a':'#ffe45e'):hx3('#e8eef8'),cB=sp.day?hx3(edge>.5?'#ff8a3a':'#fff6b8'):hx3('#b8c4dc');
 for(let j=0;j<5;j++)for(let i=0;i<5;i++){if(DISC[j][i]!=='#')continue;const x=bx-2+i,y=by-2+j;
  if(!sp.day&&i>=3&&j>0&&j<4)continue;   /* moon: a crescent */
  put(x,y,(sp.day?(i+j<4):(i<2&&j<2))?cB:cA)}
 if(sp.day&&edge<.5)for(const[i,j]of[[-4,0],[4,0],[0,-4],[-3,-3],[3,-3]])put(bx+i,by+j,mx3(hor,hx3('#fff6b8'),.5));
 /* rolling ground along the bottom */
 const gr=mx3(hx3('#4c8a3c'),hx3('#1a3324'),dk),gr2=mx3(hx3('#3a6e30'),hx3('#12261a'),dk);
 for(let x=0;x<W;x++){const h=2+Math.round(Math.sin(x*.45)*.6+Math.sin(x*.17+1)*.8);for(let y=H-1;y>=H-1-h;y--)put(x,y,y===H-1-h?gr:gr2)}
 /* outline */
 const ol=hx3('#060d0a');for(let y=0;y<H;y++)for(let x=0;x<W;x++){if(!inside(x,y))continue;if(!inside(x-1,y)||!inside(x+1,y)||!inside(x,y-1)||y===H-1)put(x,y,ol)}
 g.putImageData(im,0,0);const ph=phaseName();if(hudC.p!==ph){cv2.setAttribute('aria-label','Time of day: '+ph);cv2.title=ph;hudC.p=ph}}
const trex=$('trex'),tg=trex.getContext('2d');
/* ----