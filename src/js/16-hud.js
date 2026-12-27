------ fog of war: the map shows only what you've been near. Each tile keeps how clearly it was seen (0-255),
   strongest close to you, so the cleared area has a soft edge that the map draws as a dither ---------- */
const FOG={seen:null,x:-99,y:-99,dirty:1,cv:null,im:null},FOGC=[20,44,54];
function fogTick(){if(!P||inCv(P))return;if(!FOG.seen){FOG.seen=new Uint8Array(N*N);FOG.x=-99;FOG.dirty=1}
 if(Math.hypot(P.x-FOG.x,P.y-FOG.y)<.6)return;FOG.x=P.x;FOG.y=P.y;const R=P.riding?16:13,S=FOG.seen;
 for(let j=Math.max(0,Math.floor(P.y-R));j<=Math.min(N-1,Math.ceil(P.y+R));j++)for(let i=Math.max(0,Math.floor(P.x-R));i<=Math.min(N-1,Math.ceil(P.x+R));i++){
  const d=Math.hypot(i+.5-P.x,j+.5-P.y)/R;if(d>=1)continue;const v=Math.min(255,Math.round((1-d)*3.2*255)),k=j*N+i;revealTile(S,k,v)}}
const seenAt=(x,y)=>WSET.map==='rev'||!FOG.seen||FOG.seen[Math.floor(y)*N+Math.floor(x)]>128;
function fogImg(){if(!FOG.cv){FOG.cv=mkC(N,N);FOG.im=FOG.cv.getContext('2d').createImageData(N,N)}
 if(FOG.dirty){const D=FOG.im.data,S=WSET.map==='rev'?null:FOG.seen;for(let j=0;j<N;j++)for(let i=0;i<N;i++){const k=j*N+i,a=S?S[k]/255:1;
   D[k*4]=FOGC[0];D[k*4+1]=FOGC[1];D[k*4+2]=FOGC[2];D[k*4+3]=a>B4[(i&3)+((j&3)<<2)]*.96+.02?0:255}
  FOG.cv.getContext('2d').putImageData(FOG.im,0,0);FOG.dirty=0}return FOG.cv}
const FROST={n:null,lv:-1};
function drawFrost(){const el=$('frost');let L=0;if(P&&state!=='title'){
 // Normal swimming, rain and night together reach at most 69% chill.
 // Legacy cold damage starts immediately, so retain its early warning.
 const chill=P.chill||0,c=WSET.temp?Math.max(0,(chill-.7)/.3):chill;
 L=P.alive?c*(.45+.55*(1-P.hp/100)):(P.cause==='cold'?1:c)}
 L=Math.round(Math.min(1,L)*40)/40;if(L===FROST.lv)return;FROST.lv=L;if(L<=0){el.style.display='none';return}el.style.display='block';
 const w=160,h=90,g=el.getContext('2d');if(!FROST.n){FROST.n=new Float32Array(w*h);const r=mkR(911);const G=[];for(let i=0;i<20*12;i++)G.push(r());
  const vn2=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),fx=x-i,fy=y-j,a=G[(j%12)*20+i%20],b=G[(j%12)*20+(i+1)%20],c=G[((j+1)%12)*20+i%20],d=G[((j+1)%12)*20+(i+1)%20],sx=fx*fx*(3-2*fx),sy=fy*fy*(3-2*fy);return a+(b-a)*sx+(c-a)*sy+(a-b-c+d)*sx*sy};
  for(let y=0;y<h;y++)for(let x=0;x<w;x++)FROST.n[y*w+x]=vn2(x/9,y/9)*.65+vn2(x/3.2+7,y/3.2+3)*.35}
 const im=g.createImageData(w,h),D=im.data,reach=.06+.44*L;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const e=Math.min(x,w-1-x,y,h-1-y)/h,k=y*w+x,d=1-e/reach+(FROST.n[k]-.5)*.7;if(d<=B4[(x&3)+((y&3)<<2)])continue;
  const c=d>1.25?[255,255,255]:d>.75?[220,242,255]:[150,204,232];D[k*4]=c[0];D[k*4+1]=c[1];D[k*4+2]=c[2];D[k*4+3]=d>.75?235:200}
 g.putImageData(im,0,0)}
/* Stacked pixel bars share a fixed scale. The last 14 pixels hold the sprint indicator.
   While you ride, a dinosaur's print takes the bolt's place by the stamina bar (Tavis): it's your mount's running that uses it up. The print
   needs a pixel more to the left, above and below than the bolt, so both bars' canvases have them (css #cvHp, #cvSta: the same, so the bars line up). */
let vitalIcons;
function makeVitalIcons(){
 const heart=['.##.##.','#######','#######','.#####.','..###..','...#...'];
 const bolt=['...##','..##.','.##..','#####','..##.','.##..','##...'];
 const sprint=['##...##..','.##...##.','..##...##','.##...##.','##...##..'];
 const print=['....#....','....#....','...###...','#..###..#','##.###.##','.#.###.#.','.#######.','..#####..','...###...'];
 return {
  print:maskIcon(print,'#c8ef5a','#f2ffb0','#7a9a2a'),
  printTired:maskIcon(print,'#8e9a7a','#b8c2a8','#5e6a50'),
  heart:maskIcon(heart,'#e8473b','#ff9a8a','#a02a22'),
  frost:maskIcon(heart,'#9fd8f0','#e6f8ff','#5a9ab8'),
  bolt:maskIcon(bolt,'#c8ef5a','#f2ffb0','#7a9a2a'),
  tired:maskIcon(bolt,'#8e9a7a','#b8c2a8','#5e6a50'),
  sprint:maskIcon(sprint,'#ffcf3a','#fff0a0','#a8741a')}}
function barRow(cv,label,icon,value,max,color,frame,sprint=false,ride=false){
 const g=cv.getContext('2d'),n=Math.max(0,Math.min(max,value)),fw=Math.round(68*n/100);
 const title=label+' '+Math.ceil(n)+' of '+max+(ride?', riding':'')+(sprint?', sprint on':'');
 const key=[title,fw,color,frame].join('|');if(cv.dataset.bar===key)return;
 cv.dataset.bar=key;cv.title=title;cv.setAttribute('aria-label',title);
 g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,96,11);g.setTransform(1,0,0,1,1,1);
 g.drawImage(icon,Math.floor((9-icon.width)/2),Math.round((9-icon.height)/2));
 if(sprint)g.drawImage(vitalIcons.sprint,83,1);
 g.fillStyle=frame;g.fillRect(11,0,70,9);
 g.fillStyle='#2c261f';g.fillRect(12,1,68,7);
 g.fillStyle=color;g.fillRect(12,1,fw,7);
 g.fillStyle='rgba(255,255,255,.35)';g.fillRect(12,1,fw,1);
 g.fillStyle='rgba(0,0,0,.3)';g.fillRect(12,7,fw,1);
 for(let x=12+Math.round(68*max/100);x<80;x++)for(let y=1;y<8;y++){
  g.fillStyle=(x+y)%5<2?'#785548':'#382923';g.fillRect(x,y,1,1)}}
/* Twelve-pixel silhouettes with a one-pixel outline. */
const survivalShapes={
 food:['...##.......','...##.......','...##..###..','...########.','....#######.','.....#######','.....#######','..#########.',
       '.###..####..','.##.........','.##.........','.##.........'],
 water:['.....##.....','.....##.....','....####....','....####....','...######...','..########..','..########..','.##########.',
        '.##########.','..########..','...######...','....####....'],
 temperature:['....###.....','....###.###.','....###.....','....###.##..','....###.....','....###.###.','....###.....','...#####....',
              '..#######...','..#######...','...#####....','....###.....'],
 sleep:['....####....','..####......','.####.......','.###.....#..','###.....###.','###......#..','###.........','####.......#',
        '.####.....##','.##########.','..########..','....####....']};
function makeSurvivalIcons(){
 const colors={
  green:['#76d854','#c0ff92','#388339'],
  yellow:['#ffdf43','#fff8a0','#bb8c19'],
  orange:['#ff8b28','#ffc870','#be5016'],
  red:['#ee4035','#ff9181','#98241c'],
  blue:['#8adfff','#defaff','#489ccf'],
  deepBlue:['#327bff','#76bbff','#2145b8'],
  purple:['#ae61f4','#dcabff','#7133b2'],
  grey:['#95918d','#cfcbc6','#565250']};
 function variants(shape,names){
  return Object.fromEntries(names.map(name=>[name,maskIcon(shape,...colors[name])]))}
 const levels=['green','yellow','orange','red','grey'];
 const icons={
  food:variants(survivalShapes.food,levels),water:variants(survivalShapes.water,levels),
  temperature:variants(survivalShapes.temperature,['blue','green','orange']),
  sleep:variants(survivalShapes.sleep,['green','yellow','orange']),
  // Remove the star and shorten the upper tip to leave room for the Zs.
  tired:variants(survivalShapes.sleep.map((row,i)=>i<8?row.slice(0,7)+'.....':row),['yellow','orange','red','purple']),
  z:maskIcon(['####','..#.','.#..','####'],'#fff4ce','#fff4ce','#fff4ce')};
 // Replace the scale marks with a warning beside the thermometer stem.
 const stem=['..###..','..###..','..###..','..###..','..###..','..###..','..###..',
  '.#####.','#######','#######','.#####.','..###..'];
 icons.stem=variants(stem,['blue','deepBlue','orange','red']);
 icons.heat=maskIcon(['...#...','...##..','..###..','#.####.','######.','#######','.#####.'],
  '#ff8725','#ffce56','#e44119');
 icons.cold=maskIcon(['#..#..#','.#.#.#.','..###..','#######','..###..','.#.#.#.','#..#..#'],
  '#96e6ff','#e5fbff','#50afff');
 return icons}
// Blend matching silhouettes so their pixel outlines and highlights stay crisp.
// Red starts where slow healing stops (25%). Sleep turns yellow at nightfall and red with the first penalty.
const needStops=[[0,'grey'],[1,'red'],[25,'red'],[50,'orange'],[75,'yellow'],[100,'green']],
 sleepStops=[[0,'green'],[50,'yellow'],[100,'orange'],[200,'red'],[300,'purple']],
 coldStops=[[0,'green'],[50,'blue'],[100,'deepBlue']],
 heatStops=[[0,'green'],[50,'orange'],[100,'red']];
function drawNeed(cv,label,kind,value){
 const percent=Math.ceil(Math.max(0,Math.min(100,value)));
 paintNeed(cv,kind,needStops,percent,label+' '+percent+'%')}
function drawSleep(cv,days){
 const cap=restCap(),zs=cap<100?3:days>=1.5?2:days>=1?1:0;
 const status=zs===3?(100-cap)+'% health and stamina penalty':zs===2?'Exhausted':zs?'Tired':'Rested';
 paintNeed(cv,zs?'tired':'sleep',sleepStops,Math.round(days*100),'Sleep: '+status,'',zs)}
function drawTemperature(cv,exposure){
 const n=Math.round(Math.abs(exposure)*100),cold=exposure<0;
 const warning=n<50?'':cold?'cold':'heat';
 const label=warning?(cold?'Freezing ':'Overheating '):(cold?'Cold ':'Hot ');
 paintNeed(cv,warning?'stem':'temperature',cold?coldStops:heatStops,n,n?label+n+'%':'Comfortable',warning)}
function paintNeed(cv,kind,stops,value,title,warning='',zs=0){
 if(cv.title===title&&cv.hudValue===value)return;
 cv.hudValue=value;
 if(cv.title!==title){cv.title=title;cv.setAttribute('aria-label',title)}
 let i=1;
 while(i<stops.length-1&&value>stops[i][0])i++;
 const [a,from]=stops[i-1],[b,to]=stops[i];
 const mix=from===to?0:Math.min(1,Math.max(0,(value-a)/(b-a)));
 const color=mix===1?to:from;
 cv.dataset.color=color;cv.dataset.warning=warning;cv.dataset.zs=String(zs);
 const width=warning||zs?18:14;
 if(cv.width!==width)cv.width=width;
 const g=cv.getContext('2d'),art=hudC.needArt;
 g.clearRect(0,0,width,14);
 g.drawImage(art[kind][color],0,0);
 if(mix>0&&mix<1){
  g.globalAlpha=mix;
  g.drawImage(art[kind][to],0,0);
  g.globalAlpha=1}
 if(warning)g.drawImage(art[warning],9,1);
 if(zs)g.drawImage(art.z,5,3);
 if(zs>=2)g.drawImage(art.z,11,0);
 if(zs===3)g.drawImage(art.z,12,5)}
function drawSurvival(){
 const mode=(WSET.needs?1:0)+(WSET.temp?2:0)+(WSET.sleep?4:0);
 if(hudC.survivalMode!==mode){
  const box=$('survival'),icons=hudC.needIcons={};
  hudC.survivalMode=mode;box.hidden=!mode;box.replaceChildren();
  function add(key){
   const cv=document.createElement('canvas');cv.width=cv.height=14;
   cv.setAttribute('role','img');box.appendChild(cv);icons[key]=cv}
  if(WSET.needs){add('food');add('water')}
  if(WSET.temp)add('temperature');
  if(WSET.sleep)add('sleep');
  requestAnimationFrame(()=>hudFit())}
 if(!mode)return;
 hudC.needArt??=makeSurvivalIcons();
 const icons=hudC.needIcons;
 if(WSET.needs){
  drawNeed(icons.food,'Hunger','food',P.fullness);
  drawNeed(icons.water,'Thirst','water',P.hydration)}
 if(WSET.sleep)drawSleep(icons.sleep,P.awakeDays);
 if(WSET.temp)drawTemperature(icons.temperature,P.heat-P.chill)}
function drawVitals(){
 if(!P)return;
 const icons=vitalIcons??=makeVitalIcons(),cap=restCap(),cold=P.chill>.5,t=performance.now();
 if(hudC.vitalPlayer!==P){hudC.vitalPlayer=P;hudC.flashEnd=0}
 else if(P.hp<hudC.lastHP&&cap===hudC.lastCap&&t>hudC.flashEnd+500)hudC.flashEnd=t+115;
 hudC.lastHP=P.hp;hudC.lastCap=cap;
 const low=P.alive&&P.hp<25&&Math.floor(now*4)%2===0;
 barRow($('cvHp'),'Health',cold?icons.frost:icons.heart,P.hp,cap,cold?'#9fd8f2':'#e8473b',
  t<hudC.flashEnd?'#fffbe5':low?'#ff5a4a':'#1b1611',false);
 barRow($('cvSta'),'Stamina',P.mnt?P.ex?icons.printTired:icons.print:P.ex?icons.tired:icons.bolt,P.sta,cap,P.ex?'#7f8a5a':'#b7e35a','#1b1611',runOn,P.mnt>0);
 drawSurvival()}
function drawMini(){if(state==='map')drawBigMap()}
/* the big map: the map bitmap scaled up 4x, north up; markers on top, and a faint cone for where the camera looks */
/* the map canvas covers the whole screen: the 768-unit square view (BMS CSS px across, as before) sits in the middle of
   it, and the extra room round it keeps the drawing going right to the screen's edges */
const BMS=()=>Math.max(1,Math.min(innerWidth,innerHeight)-24),MAPF=.94;/* MAPF: the map a little smaller than the view, so its border shows */
function drawBigMap(){const g=bmx,cv=$('bigmap'),bs=BMS(),CW=Math.round(768*innerWidth/bs),CH=Math.round(768*innerHeight/bs);if(cv.width!==CW||cv.height!==CH){cv.width=CW;cv.height=CH}
 const Z=768/N*MZ.z*MAPF,F=Math.max(1,768/bs);/* F: keep markers a steady size on screen */mapClamp();
 const ox=CW/2-MZ.cx*Z,oy=CH/2-MZ.cy*Z;g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,CW,CH);g.imageSmoothingEnabled=false;
 /* drawn on the hide behind it: unexplored ground is cut away to bare leather */
 g.setTransform(Z,0,0,Z,ox,oy);g.drawImage(mapHideImg(),0,0);if(state!=='title'){g.globalCompositeOperation='destination-out';g.drawImage(fogImg(),0,0);g.globalCompositeOperation='source-over'}g.setTransform(1,0,0,1,0,0);if(state!=='title')mapBorder(g,ox,oy,Z,F);
 const at=(x,y)=>[ox+x*Z,oy+y*Z],dot=(x,y,r,col,ol)=>{const[X,Y]=at(x,y);r=Math.round(r*F*.8);if(ol){g.fillStyle=ol;g.fillRect(Math.round(X-r-2),Math.round(Y-r-2),2*r+4,2*r+4)}g.fillStyle=col;g.fillRect(Math.round(X-r),Math.round(Y-r),2*r,2*r)};
 for(const f of fires)dot(f.x,f.y,3,f.fuel>0?'#ffb43a':'#666','#10261c');
 /* creatures: two colours only. Red: a hunter (any carnivore but the compy). Green: a plant eater, red while it is after a player (chasing,
    angry or provoked) and green again once that passes. Your tame compys in pale blue */
 const isPl=t=>!!t&&(t===P||PL.includes(t)),angry=d=>d.mad>0||d.prov>0||(d.st==='chase'&&(!d.tgt||isPl(d.tgt))),
  DCOL=d=>(d.sp.carn&&d.k!=='compy')||angry(d)?'#ff3b2f':'#5fd068';/* compys run from you: green, red while their pack is after you for an egg */
 for(const d of dinos)if(!d.tame&&!d.dead&&!d.dying&&Math.hypot(d.x-P.x,d.y-P.y)<30&&seenAt(d.x,d.y)&&!(d.k==='raptor'&&inTall(d.x,d.y)))dot(d.x,d.y,d.k==='rex'||d.k==='spino'||d.k==='krono'||d.k==='bronto'||d.apex?4:3,DCOL(d),'#10261c');
 if(props)for(const rp of RAFTS)dot(rp.x,rp.y,4,'#d0a060','#10261c');
 /* where your things are: an X */
 if(props)for(const p of props)if(p.k==='bundle'){const[X,Y]=at(p.x,p.y),r=Math.round(6*F);g.lineCap='square';
  for(const[w,c]of[[Math.round(6*F),'#10261c'],[Math.round(3*F),'#ffd24a']]){g.lineWidth=w;g.strokeStyle=c;g.beginPath();g.moveTo(X-r,Y-r);g.lineTo(X+r,Y+r);g.moveTo(X+r,Y-r);g.lineTo(X-r,Y+r);g.stroke()}}
 /* cairns: a little stack of stones with the cairn's name beside it */
 if(props)for(const p of props)if(p.k==='cairn'){const[X,Y]=at(p.x,p.y),u=Math.max(2,Math.round(2*F)),St=[[-3,0,6],[-2,-2,4],[-1,-4,2],[-.5,-6,1]];
  g.fillStyle='#10261c';for(const[x,y,w]of St)g.fillRect(Math.round(X+x*u)-u,Math.round(Y+y*u)-u,(w+2)*u,4*u);
  for(const[x,y,w]of St){g.fillStyle='#b9b2a2';g.fillRect(Math.round(X+x*u),Math.round(Y+y*u),w*u,2*u);g.fillStyle='#7d776b';g.fillRect(Math.round(X+x*u),Math.round(Y+y*u)+u,w*u,u)}
  if(p.nm){const fs=Math.round(13*F);g.font=`700 ${fs}px ${getComputedStyle(document.body).fontFamily}`;g.textBaseline='middle';g.lineJoin='round';
   const tx=Math.round(X+5*u),ty=Math.round(Y-2*u);g.lineWidth=Math.max(3,Math.round(4*F));g.strokeStyle='#10261c';g.strokeText(p.nm,tx,ty);g.fillStyle='#f3e6c8';g.fillText(p.nm,tx,ty)}}
 lmMap(g,at,F);
 if(state==='title')return;petMarks(g,at,F);const mp=mapAt(),[X,Y]=at(mp.x,mp.y);

 netMapMarks(g,at,F);
 /* the player: an arrow pointing the way they face */
 g.save();g.translate(Math.round(X),Math.round(Y));g.rotate(P.ang);g.scale(F*.85,F*.85);g.beginPath();g.moveTo(12,0);g.lineTo(-8,-8);g.lineTo(-4,0);g.lineTo(-8,8);g.closePath();
 g.lineJoin='miter';g.lineWidth=4;g.strokeStyle='#10261c';g.stroke();g.fillStyle='#ffffff';g.fill();g.restore()}
/* your compys on the map: a little compy each, with its name. The name is left
   off when it's right beside you, and moves down a line rather than sit on another's */
const PETPX=['......##.','.....####','.....##..','#...###..','.######..','...###...','...#.#...','..##.##..'];
const PARAPX=['.....#.....','......##...','#......###.','.#...##.##.','..#####....','..#####....','..#..#.....','..#..#.....'];
const TRIKEPX=['...##......','.#.##......','.######....','##.########','..#########','...#######.','...##..##..','...##..##..'];
const MAMPX=['......###..','.########..','.#########.','.##########','.######.#.#','.##..##.#.#','.##..##..##','.##..##....'];
const QTZPX=['##........#','.###....###','..###..###.','...#######.','....####...','.....##....','.....#.....','...........'];
const PRHPX=['......#.#..','......###..','..########.','.##########','########.##','..######..#','..##..##...','..##..##...'],PETPXS={para:PARAPX,trike:TRIKEPX,pachyrhino:PRHPX,mammoth:MAMPX,quetz:QTZPX};
function petMarks(g,at,F){const L=pets();if(!L.length)return;
 const u=Math.max(2,Math.round(2*F)),fs=Math.round(13*F),used=[];
 for(const d of L){const[X,Y]=at(d.x,d.y),x0=Math.round(X-4.5*u),y0=Math.round(Y-4*u);
  for(const[c,m]of[['#10261c',u],[MOUNT[d.k]?'#ffd98a':'#9fd8ff',0]]){g.fillStyle=c;(PETPXS[d.k]||PETPX).forEach((r,j)=>{for(let i=0;i<r.length;i++)if(r[i]==='#')g.fillRect(x0+i*u-m,y0+j*u-m,u+2*m,u+2*m)})}
  if(!d.nm||Math.hypot(d.x-P.x,d.y-P.y)<8)continue;
  g.font=`700 ${fs}px ${getComputedStyle(document.body).fontFamily}`;g.textBaseline='middle';g.lineJoin='round';
  const tx=x0+11*u,w=g.measureText(d.nm).width;let ty=Math.round(Y);
  while(used.some(q=>Math.abs(q[1]-ty)<fs&&tx<q[0]+q[2]&&q[0]<tx+w))ty+=fs+2;used.push([tx,ty,w]);
  g.lineWidth=Math.max(3,Math.round(4*F));g.strokeStyle='#10261c';g.strokeText(d.nm,tx,ty);g.fillStyle='#dff2ff';g.fillText(d.nm,tx,ty)}}
const bmx=$('bigmap').getContext('2d');
/* map view: zoom 1 (whole map) to 8 (times WSC on bigger worlds); the view centre is clamped so the map always fills it */
const MZ={z:WSC,cx:N/2,cy:N/2,ptr:new Map(),moved:0,pd:0,mx:0,my:0};
function mapClamp(){MZ.z=Math.max(1,Math.min(8*WSC,MZ.z));const h=N/2/MZ.z;MZ.cx=Math.max(h,Math.min(N-h,MZ.cx));MZ.cy=Math.max(h,Math.min(N-h,MZ.cy))}
/* zooming (buttons, keys, pad, wheel, pinch) always centres on you, as far as the map's edges allow; dragging still pans */
function mapZoom(f){MZ.z*=f;mapClamp();if(P){const m=mapAt();MZ.cx=m.x;MZ.cy=m.y}mapClamp();drawBigMap()}
function mapPan(dx,dy){const b=BMS()*MAPF;MZ.cx-=dx/b*N/MZ.z;MZ.cy-=dy/b*N/MZ.z;mapClamp();drawBigMap()}
function openMap(tab){if(state!=='play'||!P.map)return;if(dayN>=2){DID().map2=1;discover()}logEv('opened map');state='map';{const m=mapAt();MZ.cx=m.x;MZ.cy=m.y}mapClamp();$('mapov').classList.add('on');setMapTab(tab||'map');nSnd('open_close_map',.45)}
function closeMap(){if(state!=='map')return;state='play';nSnd('open_close_map',.4);$('mapov').classList.remove('on')}
/* ---------- UI ---------- */
let tTimer=0;function toast(msg,duration=3200){const t=$('toast');t.classList.toggle('bagFull',msg==='Bag full');t.textContent=msg;t.classList.add('on');clearTimeout(tTimer);tTimer=setTimeout(()=>t.classList.remove('on'),duration)}
const hsIcon=id=>{if(!id||!ICO[id])return'';const I=ICO[id],m=Math.max(I.w,I.h),w=m>38?Math.floor(I.w*38/m):I.w*Math.max(1,Math.min(3,Math.floor(38/m)));return`<img src="${I.u}" style="width:${w}px" alt="">`};
const durBar=id=>{if(id==='flask'&&P.flask){const f=Math.min(1,(P.flaskW||0)/FCAP());/* the drinks left in all your waterskins (dg305) */return`<span class="db"><i style="width:${f>0?Math.max(4,Math.round(f*100)):0}%;background:#5ab8ff"></i></span>`}
 /* a torch: the time left in the one you've started, like a tool's wear */
 const tq=isTorch(id);if(tq?!(P.inv[id]>0):!id||!DUR[id]||!(P[id]||owns(id)))return'';const f=tq?torchPct(id)/100:durOf(id)/DUR[id];if(f>=1)return'';return`<span class="db"><i style="width:${Math.max(1,Math.round(f*100))}%;background:${f>.5?'#6fe08e':f>.25?'#ffd25e':f>.1?'#ff9134':'#ff5a46'}"></i></span>`};
const icImg=k=>`<span class="ico"><img src="${ICO[k].u}" style="width:${ICO[k].w*2}px" alt=""></span>`;
function updInv(){if(!P)return;const I=P.inv;hbSync();discover();
 if(ivPick?.carry&&ivGet(ivPick.w,ivPick.v)!==(ivPick.food==='water'?'flask':ivPick.food))ivPick=null;
 // Only the material being picked gets a highlight while managing inventory.
 const equipped=state==='craft'||state==='bag'?-1:P.sel;
 const hb=$('hotbar'),hp=typeof ivPick!=='undefined'&&ivPick&&ivPick.w==='hb'?ivPick.v:-1,sig=P.slots.map((id,i)=>id?id+':'+(DUR[id]?durOf(id):isTorch(id)?torchPct(id):id==='flask'?'w'+(P.flaskW|0):'')+':'+slotLbl('hb',i,id):'').join(',')+'|'+equipped+'|'+hp;
 if(hudC.hb!==sig){hudC.hb=sig;hb.innerHTML='<span class="hbx">LB</span>'+P.slots.map((id,i)=>`<button class="hs${i===equipped?' on':''}${id?'':' e'}${i===hp?' pk':''}" data-iv="hb" data-i="${i}" title="${hbName(id)}" aria-label="Slot ${i+1}: ${hbName(id)}${id&&!solo(id)?' '+slotN('hb',i):''}"><span class="k">${i+1}</span>${hsIcon(id)}${slotLbl('hb',i,id)?`<span class="n">${slotLbl('hb',i,id)}</span>`:''}${durBar(id)}</button>`).join('')+'<span class="hbx">RB</span>'}
 $('inv').innerHTML=['wood','log','stone','hide'].filter(k=>k!=='hide'||I.hide).map(k=>`<span class="chip${I[k]?'':' z'}" title="${NAMES[k]}">${icImg(k)}${I[k]}</span>`).join('')+(P.raft?`<span class="chip" title="Raft">${icImg('raft')}</span>`:'');
 if(state==='craft')renderCraft();return;
 $('inv').innerHTML=Object.keys(NAMES).filter(k=>k!=='hide'||I.hide).map(k=>`<span class="chip${I[k]?'':' z'}" title="${NAMES[k]}">${icImg(k)}${I[k]}</span>`).join('')+(P.axe?`<span class="chip${P.tool==='axe'?' on':''}" title="Stone axe">${icImg('axe')}</span>`:'')+(P.pick?`<span class="chip${P.tool==='pick'?' on':''}" title="Stone pick">${icImg('pick')}</span>`:'')+(P.spear?`<span class="chip${P.tool==='spear'?' on':''}" title="Spear">${icImg('spear')}</span>`:'')+(P.raft?`<span class="chip" title="Raft">${icImg('raft')}</span>`:'');
 if(state==='craft')renderCraft()}
/* bone armour is made from the leather armour you wear, so it counts as one of its materials */
/* Normal log costs can use either wood. Keep ancient-only costs (the canoe) strict. */
const logCount=()=>(P.inv.log|0)+(P.inv.alog|0);
const invN=k=>k==='water'?(P.flaskW|0):k==='log'?logCount():P.inv[k]|0;
function materialCost(c){
 if(!c.log||c.log<=P.inv.log)return c;
 const log=P.inv.log|0;
 return {...c,log,alog:(c.alog||0)+c.log-log}}
const has=co=>Object.entries(co).every(([k,v])=>invN(k)>=v);
/* nothing is limited to one: anything can be made again while you have the materials. Tools: P[tool]
   counts them (the one in use wears, spares are new). Armour etc.: P.inv counts the spares in the pack. Waterskins:
   P.flask counts them, each holds 6 drinks (FCAP). Rafts: P.raft counts the packed ones, any number can be moored */
const oneOnly=r=>false;
const isWorn=id=>!!P.worn&&Object.values(P.worn).includes(id),owns=id=>id==='raft'?P.raftMade:WEAR[id]?P.inv[id]>0||isWorn(id):P[id];
let cSel=null;
/* where a recipe is made: by hand anywhere (2 ingredient slots), at a crafting bench (4) or at a lit campfire (2).
   Hand recipes can be made at the bench too */
const stOf=r=>r.st||'bench';
const atBench=()=>near(P.x,P.y).p.some(p=>p.k==='bench'&&Math.hypot(p.x-P.x,p.y-P.y)<2.4),atFire=()=>!!nearFire(P.x,P.y,2.4,1);
const stOk=r=>{const s=stOf(r);return s==='hand'||s!=='furnace'&&(s==='bench'?atBench():atFire())};
const recOk=r=>!(oneOnly(r)&&owns(r.id))&&has(r.c)&&stOk(r);
let cTab=0;
// Progress belongs to the player and persists through svPlayer's did/made/known maps.
const DID=()=>P.did||(P.did={}),built=id=>!!P.made?.[id];
function countWork(key){const d=DID();d[key]=(d[key]||0)+1}
const foundTar=()=>LMS.some(L=>L.t==='tar'&&lmGot(L.id));
const UNL={
 club:()=>true,knife:()=>true,axe:()=>true,fire:()=>true,lean:()=>true,
 cord:s=>s.fiber,torch:(s,d)=>d.lit,bench:(s,d)=>d.trees,pick:(s,d)=>d.bench,
 spear:(s,d)=>d.harvest,arrow:()=>built('bow'),basket:s=>s.fiber&&built('cord'),
 mallet:(s,d)=>d.bench,sickle:(s,d)=>d.berries>=5,hoe:s=>s.bseed||s.wseed,
 shovel:(s,d)=>d.trees>=5,bow:()=>P.kills>=3,bmeal:(s,d)=>s.bone&&d.plant,
 shaped:s=>s.bone,skull:(s,d)=>s.bone&&d.skull,pouch:(s,d)=>d.leather&&d.full,
 flute:()=>!!P.qzh,lamp:s=>s.crystal,saddle:()=>(dinos||[]).some(d=>MOUNT[d.k]&&d.own===NPID&&!d.baby&&live(d)),larmor:(s,d)=>d.leather&&built('cord'),flask:(s,d)=>d.leather&&d.drink,
 hcap:s=>s.hide,hmoc:s=>s.hide,lmoc:(s,d)=>d.leather,fcoat:(s,d)=>d.leather,seat:(s,d)=>d.fire,fwp:(s,d)=>d.refuel,
 rack:(s,d)=>d.skinned,dry:(s,d)=>d.cooked,tent:(s,d)=>d.leather&&d.leanSleep,
 rain:(s,d)=>d.leather&&d.rain,trap:(s,d)=>d.fished>=3,nbox:s=>s.egg||s.cmpegg||s.paraegg||s.trikegg||s.prhegg||s.qtzegg,cairn:(s,d)=>d.map2,
 spike:(s,d)=>d.shelter&&built('spear'),gate:(s,d)=>d.connected,bgate:(s,d)=>d.bench&&built('gate'),logw:(s,d)=>d.fourSpikes,
 stonew:(s,d)=>d.mined&&d.logw,raft:(s,d)=>d.tent&&built('cord'),
 gcanoe:()=>!!TABP[9]?.rd,furnace:s=>s.miron,ingot:s=>s.miron,
 barrow:s=>s.bone&&built('bbow'),barmor:s=>s.bone&&built('larmor')&&built('shaped'),
 /* the tar's two uses wait until you've found a tar pit yourself */
 ttorch:()=>foundTar(),farrow:()=>foundTar()&&built('bow'),
 iarrow:(s,d)=>d.smelt&&built('barrow'),iarmor:(s,d)=>d.smelt&&built('barmor'),
 ihelm:(s,d)=>d.smelt&&built('skull')};
const TOOL_GOALS={club:5,knife:5,axe:10,pick:10,spear:5,bow:10};
for(const [tool,n] of Object.entries(TOOL_GOALS)){
 for(const tier of tool==='bow'?['b']:['b','i']){
  const prev=tier==='b'?tool:'b'+tool;
  UNL[tier+tool]=(s,d)=>(tier==='b'?s.bone:d.smelt)&&built(prev)&&
   (d['use_'+prev]>=n||tool==='spear'&&d['fish_'+prev]>=n)}}
const RECIPE_HINTS={
 "club": "Start",
 "knife": "Start",
 "axe": "Start",
 "fire": "Start",
 "lean": "Start",
 "cord": "Collect fiber",
 "torch": "Light a campfire",
 "ttorch": "Find a tar pit",
 "farrow": "Find a tar pit and craft a bow",
 "bench": "Fell a normal tree",
 "pick": "Place or use a bench",
 "spear": "Harvest meat or hide from a carcass",
 "arrow": "Craft a bow",
 "basket": "Gather fiber and craft cordage",
 "mallet": "Place or use a bench",
 "sickle": "Finish picking five berry bushes",
 "hoe": "Collect berry or wheat seeds",
 "shovel": "Fell five ordinary trees",
 "bow": "Defeat three creatures",
 "bmeal": "Collect a bone and plant a crop",
 "shaped": "Collect a bone",
 "bclub": "Defeat five creatures with the club",
 "bknife": "Butcher five different carcasses with a knife",
 "baxe": "Fell ten normal trees with an axe",
 "bpick": "Exhaust ten rocks with a pick",
 "bspear": "Defeat five creatures with a spear or spear five fish",
 "bbow": "Land ten bow shots",
 "barrow": "Craft a bone bow",
 "skull": "Harvest bone from a creature with at least 50 base HP",
 "barmor": "Make leather armour and process bone",
 "pouch": "Fill your pack and produce leather",
 "flute": "Hatch a quetzalcoatlus",
 "lamp": "Find crystals deep in a cave",
 "saddle": "Raise a parasaurolophus or triceratops of your own until it is fully grown",
 "larmor": "Produce leather and make cordage",
 "flask": "Drink fresh water and produce leather",
 "hcap":"Collect hide","hmoc":"Collect hide","lmoc":"Produce leather on a tanning rack",
 "fcoat": "Produce leather on a tanning rack",
 "seat": "Place a campfire",
 "fwp": "Refuel a lit campfire",
 "rack": "Harvest hide",
 "dry": "Cook meat or fish",
 "tent": "Sleep in a lean-to and produce leather",
 "rain": "Experience rain and produce leather",
 "trap": "Catch three fish",
 "nbox": "Find an egg",
 "cairn": "Open the map on day two or later",
 "spike": "Build a shelter and craft a spear",
 "gate": "Place two connected wall sections",
 "bgate": "Craft a gate",
 "logw": "Have four distinct spike walls standing",
 "stonew": "Mine stone and place a log wall",
 "raft": "Build a hide tent and craft cordage",
 "gcanoe": "Read the final painted stone",
 "furnace": "Discover meteorite iron",
 "ingot": "Use a lit furnace",
 "iclub": "Five kills with a bone club",
 "iknife": "Butcher five carcasses with a bone knife",
 "iaxe": "Fell ten trees with a bone axe",
 "ipick": "Exhaust ten rocks with a bone pick",
 "ispear": "Five kills with a bone spear or five fish speared with it",
 "iarrow": "Craft bone arrows",
 "ihelm": "Make a skull helmet",
 "iarmor": "Make bone armour",
 "meat": "Find raw meat",
 "cfish": "Catch or collect fish",
 "cegg": "Find an egg",
 "cake": "Find grain and raw meat",
 "flatbread": "Collect grain",
 "broth": "Discover meat and carry water",
 "fbroth": "Discover fish and carry water",
 "heal": "Discover berries and fiber"
};
const recNew=r=>{const S=P.seen||{},u=UNL[r.id];return u?!!u(S,DID()):Object.keys(r.c).every(k=>S[k])};
const recShown=r=>!!(P.known&&P.known[r.id])||recNew(r);
function discover(){if(!P)return;
 const S=P.seen||(P.seen={}),K=P.known||(P.known={});for(const k in P.inv)if(P.inv[k]>0)S[k]=1;if((P.flaskW|0)>0)S.water=1;if(S.alog)S.log=1;
 const nw=REC.filter(r=>!K[r.id]&&recNew(r));if(!nw.length)return;for(const r of nw)K[r.id]=1;
 if(state!=='title'&&P.alive&&!(P.wake>0))setTimeout(()=>{toast(nw.length>1?'New recipes available':'New recipe available');nSnd('ui_select',.4)},500)}
/* the craft screen has two uses: the crafting bench (its own recipes plus everything made by hand) and a lit
   campfire (cooking). Hand recipes live in the inventory */
let craftMode='bench',CFIRE=null;
const inCM=r=>craftMode==='bench'?stOf(r)!=='fire'&&stOf(r)!=='furnace':stOf(r)==='fire';
/* menus v2: the pieces every crafting column is built from */
function tileHTML(r,sel,at){
 if(!recShown(r))return '<button class="hs locked'+(r.id===sel?' on':'')+'" '+at+'="'+r.id+'" title="'+recipeHint(r)+'" aria-label="Locked. '+recipeHint(r)+'">'+hsIcon(RICO[r.id]||r.id)+'<i></i></button>';
 const own=oneOnly(r)&&owns(r.id),ok=!own&&has(r.c);
 return`<button class="hs${r.id===sel?' on':''}${ok?'':' dim'}${own?' own':''}" ${at}="${r.id}" title="${r.n}" aria-label="${r.n}${own?', made':ok?'':stOf(r)==='fire'?', missing ingredients':', missing materials'}">${hsIcon(RICO[r.id]||r.id)}</button>`}
function bagView(){return P.bag.map((id,i)=>{const c=id&&slotLbl('bag',i,id);return`<button class="hs${stationAccepts(id)?'':' incompatible'}${i>=16?' pch':''}${id?'':' e'}${ivPick&&ivPick.w==='bag'&&ivPick.v===i?' pk':''}" data-iv="bag" data-i="${i}" title="${id?hbName(id):'Empty'}">${hsIcon(id)}${c?`<span class="n">${c}</span>`:''}${durBar(id)}</button>`}).join('')}
function craftSlot(el,quick,mode){if(!el?.dataset.iv)return;
 if(quick){quickMove(el);renderCraft();return}
 const w=el.dataset.iv,v=+el.dataset.i,k=ivGet(w,v);
 if(craftMode==='fire'){
  if(isFireLog(k))fireFuelSlot(mode,{w,v});
  else if(k&&k!=='hand')putTray(k,0,{w,v,mode});
  return}
 if(isRackMode()||craftMode==='furnace'){stationPick(k,mode);return}
 const i=benchSlot(k);
 if(i>=0)putTray(k,i,{w,v,mode})}
const fireRecipes=['meat','cfish','cegg','flatbread','broth','fbroth','cake','heal'].map(id=>REC.find(r=>r.id===id));
const cookItems=new Set(fireRecipes.flatMap(r=>Object.keys(r.c)));
// The station owns these stacks, including the serving in progress.
// Flat key/count pairs use the same save and network format as the meal queue.
function fireFood(f){
 const c={},a=f.food||[];
 for(let i=0;i<a.length;i+=2)c[a[i]]=a[i+1];
 return c}
function mealCount(r,c){
 return Math.min(...Object.entries(r.c).map(([k,n])=>Math.floor((c[k]||0)/n)))}
function changeFood(f,a,player){
 if(f.ck?.length&&!f.food)return; // let previously paid legacy queues finish
 const c=fireFood(f),delta={},old=f.ck?.[0],recipe=fireRecipes.find(r=>r.id===a.recipe);
 const available=k=>(k==='water'?player.flaskW:player.inv[k])||0;
 const keys=Object.keys(c);
 if(a.take){
  for(const k of keys){
   const n=a.take[k];if(!n)continue;
   if(!Number.isInteger(n)||n<1||n>c[k])return;
   if(k==='water'&&available(k)+n>DRINKS_PER_FLASK*(player.flask||0))return;
   delta[k]=n;if(!(c[k]-=n))delete c[k]}
 }else if(recipe){
  if(keys.some(k=>!recipe.c[k]))return;
  const need=Object.entries(recipe.c);
  const limit=Math.min(...need.map(([k,n])=>Math.floor(Math.min(STACK,available(k)+(c[k]||0))/n)));
  const count=a.all?limit:mealCount(recipe,c)+1;
  if(count>limit||!count)return;
  for(const [k,n] of need){
   const add=count*n-(c[k]||0);
   if(add>0){delta[k]=-add;c[k]=count*n}}
 }else{
  const {k,n}=a;
  if(!cookItems.has(k)||!Number.isInteger(n)||n<=0||n>available(k)||n+(c[k]||0)>STACK||(!c[k]&&keys.length>=2))return;
  delta[k]=-n;c[k]=(c[k]||0)+n}
 if(!Object.keys(delta).length)return;
 const fits=r=>Object.keys(c).every(k=>r.c[k]);
 const plan=fireRecipes.find(r=>r.id===a.plan&&fits(r));
 const next=recipe||plan||fireRecipes.find(r=>fits(r)&&mealCount(r,c));
 f.food=Object.entries(c).flat();
 f.foodPlan=f.food.length&&next?next.id:null;
 f.ck=next?Array(mealCount(next,c)).fill(next.id):[];
 if(old!==f.ck[0])f.ckT=0;
 netDirty(f);return delta}
function foodAction(a){
 const f=CFIRE;if(!f||f.k!=='fire'||!hasProp(f))return;
 if(f.ck?.length&&!f.food){toast('Finish cooking first');return}
 if(netClaim('food',f,a))return true;
 const delta=changeFood(f,a,P);if(!delta)return;
 for(const [k,n] of Object.entries(delta))netCredit(P,k,n);
 foodChanged(f);updInv();return true}
function foodChanged(f){
 if(CFIRE===f){cSel=f.foodPlan||null;ivPick=null}
 hudC.hb=null;uiSnd('click')}
function returnFood(k,mode){
 const c=fireFood(CFIRE),water=c.water||0;delete c.water;
 const space=stationSpace(c,true);
 if(water)space.water=Math.min(water,P.flask?FCAP()-P.flaskW:0);
 const take={};
 for(const [id,n] of Object.entries(space))if(n>0&&(!k||k===id))take[id]=k?stackAmount(n,mode):n;
 if(!Object.keys(take).length){packFull();return}
 foodAction({take})}
function selectMeal(id,all=false){
 const r=fireRecipes.find(r=>r.id===id);
 if(craftMode!=='fire'||!r)return;
 if(Object.keys(fireFood(CFIRE)).some(k=>!r.c[k])){toast('Clear ingredients first');return}
 if(recShown(r)&&foodAction({recipe:id,all}))return;
 if(!CFIRE.food?.length)cSel=id;
 uiSnd('click');updInv()}
function mealPreview(){
 const c=trayCounts(),keys=Object.keys(c),selected=fireRecipes.find(r=>r.id===cSel);
 if(selected&&!recShown(selected))return {locked:selected,hint:recipeHint(selected)};
 if(!selected&&!keys.length)return {hint:'Select a recipe'};
 const fits=(selected?[selected]:fireRecipes).filter(r=>recShown(r)&&keys.every(k=>r.c[k]));
 const meal=fits.find(r=>trayLimit(r)>0);
 if(meal)return {meal,guide:meal};
 const r=fits[0];
 if(!r)return {guide:selected,hint:selected?'Remove extra ingredients.':'No matching recipe.'};
 const missing=Object.entries(r.c).filter(([k,n])=>n>(c[k]||0)).map(([k,n])=>(n-(c[k]||0))+' '+(k==='water'?'water':NAMES[k]));
 return {guide:selected||r,hint:'Add '+missing.join(' + ')}}
const fireSig=f=>f?.k==='furnace'?[f.ore,f.logs,f.alogs,f.embers,f.ready,f.smeltT>0].join('|'):f?[(f.ck||[]).length,(f.dn||[]).length,f.food?.join(','),f.foodPlan,f.fuel>0,f.fuelKind,f.fuelN].join('|'):'';
// Reuse the HUD art and the effects applied by eatNeeds in this save.
const mealIcons={};
function mealStats(id){
 const f=FOOD_EFFECTS[id];
 if(!f)return id==='heal'?'Treats wounds.':'';
 const stat=(key,name,n,art)=>{
  if(!n)return '';
  if(art)mealIcons[key]??=art.toDataURL();
  return '<span>'+(mealIcons[key]?'<img alt="'+name+'" src="'+mealIcons[key]+'">':name)+' +'+n+'</span>'};
 return '<span class="mealStats">'+stat('heart','Health',f.hp,vitalIcons?.heart)+(WSET.needs?
  stat('food','Food',f.food,hudC.needArt?.food.green)+stat('water','Water',f.water,hudC.needArt?.water.green):'')+stat('bolt','Stamina',f.sta,vitalIcons?.bolt)+'</span>'}
function renderFire(){
 if(!CFIRE.food?.length&&ingredients.some(Boolean))cSel=null;
 ingredients.fill(null);
 Object.entries(fireFood(CFIRE)).forEach(([k,n],i)=>ingredients[i]={k,n});
 if(CFIRE.foodPlan)cSel=CFIRE.foodPlan;
 const f=CFIRE,C=f.ck||[],D=f.dn||[],lit=f.fuel>0,{meal,guide,locked,hint}=mealPreview();
 const missing=guide&&!meal&&!has(guide.c);
 const status=C.length?NAMES[C[0]]+(lit?'':' - Paused - Add fuel'):D.length?'Food ready':
  locked?'Recipe locked':missing?'':
  guide?'Add ingredients':ingredients.some(Boolean)?'No recipe':'';
 const phase=C.length?(lit?'active':'idle'):D.length?'done':'idle';
 const details=locked||(!guide&&!status)?hint:
  !meal&&guide&&!missing?hint:guide?mealStats(guide.id):'';
 const recipes=fireRecipes.map(r=>tileHTML(r,cSel,'data-meal')).join('');
 $('cDet').innerHTML=`<div class="cookBook">
  <div class="mealChoices" role="group" aria-label="Recipes">${recipes}</div>
  <div class="mealInfo" aria-live="polite">${guide?'<strong>'+guide.n+'</strong>':''}${details}</div>
 </div><div class="hearth cookHearth">
  <span class="foodLabel">Ingredients</span><span class="fuelLabel">Fuel</span><span class="readyLabel">Ready</span>
  ${traySlots(guide,2)}<b aria-hidden="true">+</b>
  <button class="hs traySlot${f.fuelN?'':' ghost'}" data-ingredient="2" data-fire-fuel="1" aria-label="${f.fuelN?'Return unused fuel':'Fuel'}" ${f.fuelN?'':'disabled'}>${hsIcon(f.fuelKind||'log')}${f.fuelN?'<span class="n">'+f.fuelN+'</span>':''}</button>
  <div class="stoneArrow" aria-hidden="true"><i><b id="cookBar" style="width:${cookPct()}%"></b></i></div>
  <button class="hs ${D.length?'res ok':'e'}" data-take="1" aria-label="${collectLabel(D.length)} ${D.length===1?'meal':'meals'}" ${D.length?'':'disabled'}>${D.length?hsIcon(D[0])+'<span class="n">'+D.length+'</span>':''}</button>
  ${stationStatus(status+'<span id="fuelTime">'+fuelLabel(f)+'</span>',phase)}
  <div class="stationButtons">${clearTrayButton()}
  <button class="sq collectMeal" data-take="1" ${D.length?'':'disabled'}>${collectLabel(D.length)}</button></div>
 </div>`;
 fuelLoop.sig=fireSig(f);tipRefresh()}
function recipeHint(r){
 const metal=r.iron&&!DID().smelt,bone=r.bone&&!P.seen.bone;
 return (metal?'Smelt an ingot. ':bone?'Find bone. ':'')+RECIPE_HINTS[r.id]}
function nextRecipe(r){
 if(recShown(r))return true;
 const id=r.id,prev=id.slice(1);
 if(TOOL_GOALS[prev])return built((r.iron?'b':'')+prev);
 if(r.iron)return !!DID().smelt;
 if(r.bone)return !!P.seen.bone;
 return !['gcanoe','ingot'].includes(id)}
function repairCost(id){
 if(!TOOLS[id]||!P[id]||durOf(id)>=DUR[id])return;
 return id==='club'||id==='bow'?'wood':id.startsWith('i')?'ingot':id.startsWith('b')?'shaped':'stone'}
function repairTool(id){
 const k=repairCost(id);if(!k||!atBench()||craftMode!=='bench')return;
 if(!P.mallet){toast('Bring a stone mallet');return}
 if(!(P.inv[k]>(trayCounts()[k]||0))){toast('Free up '+NAMES[k]+' for repair');return}
 P.inv[k]--;P.dur[id]=Math.min(DUR[id],durOf(id)+Math.round(DUR[id]*.4));
 nSnd('finish_craft',.55);toast(TNAME[id]+' repaired');updInv()}
function repairButton(id){
 const k=repairCost(id);if(!k)return '';
 return '<button class="sq repair" data-repair="'+id+'">'+(P.mallet?'Repair &middot; 1 '+({wood:'stick',stone:'stone',shaped:'shaped bone',ingot:'ingot'})[k]:'Needs mallet')+' &middot; '+durOf(id)+'/'+DUR[id]+'</button>'}
function renderCraft(){const bench=craftMode==='bench';$('craft').classList.toggle('campMenu',craftMode==='fire');$('craft').classList.toggle('smelting',craftMode==='furnace');$('craft').classList.toggle('tanning',craftMode==='rack');$('craft').classList.toggle('rackMode',isRackMode());$('craft').classList.toggle('fire',!bench);
 if(bench){const tab=RCAT[cTab][0],list=REC.filter(r=>r.g===tab&&inCM(r)&&(nextRecipe(r)||repairCost(r.id)));
  if(!list.some(r=>r.id===cSel))cSel=(list.find(r=>recShown(r)&&recOk(r))||list.find(recShown)||list[0]||{}).id||null;
  $('cRec').innerHTML=list.map(r=>tileHTML(r,cSel,'data-id')).join('')+RCAT.map(([g,n],i)=>`<button class="sq tab${i===cTab?' on':''}" data-t="${i}" role="tab" aria-selected="${i===cTab}">${n}</button>`).join('');
  const selected=REC.find(q=>q.id===cSel);
  $('cDet').innerHTML='<div class="bc">'+recipePanel(selected,false)+'</div>'}
 else if(isRackMode()){renderRack();fuelLoop()}
 else if(craftMode==='furnace'){renderForge();fuelLoop()}
 else{$('cdLbl').innerHTML='<span>Recipes</span><span>Campfire</span>';renderFire();fuelLoop()}
 $('cBag').innerHTML=bagView();
 for(const el of $('hotbar').querySelectorAll('[data-iv]'))el.classList.toggle('incompatible',!stationAccepts(P.slots[+el.dataset.i]));
 if(state==='craft')craftNav(0,0);requestAnimationFrame(tipRefresh)}
const cookPct=()=>{const f=CFIRE;if(!f||!(f.ck&&f.ck.length))return 0;return Math.max(0,Math.min(100,(f.ckT||0)/(COOKT[f.ck[0]]||10)*100))};
// Round the whole interval up before splitting so a running job never reads 0:00.
function stationTime(seconds){
 const t=Math.max(0,Math.ceil(seconds));
 return Math.floor(t/60)+':'+String(t%60).padStart(2,'0')}
// Both readouts include the current burn and all logs waiting in the slot.
function fuelSeconds(f){
 return f?Math.max(0,f.fuel||0)+(f.fuelN||0)*logFuel(f.fuelKind):0}
function fuelLabel(f){
 const seconds=fuelSeconds(f);
 return seconds?'Fuel '+stationTime(seconds):'Fire out'}
const fuelPct=f=>Math.min(100,fuelSeconds(f)/FMAX*100);
function readyCount(p){
 if(p.k==='fire')return p.dn?.length||0;
 if(p.k==='rack')return p.lth||0;
 if(p.k==='dry')return (p.dm||0)+(p.df||0);
 return p.ready||0}
function stationFinish(previousMeat,previousFish){
 const button=document.querySelector('#cDet .collect:enabled,#cDet .collectMeal:enabled');
 if(!button)return;
 button.classList.add('justReady');
 for(const slot of $('cDet').querySelectorAll('.hs.res.ok')){
  if(slot.dataset.rackOut==='jerky'&&CFIRE.dm<=previousMeat)continue;
  if(slot.dataset.rackOut==='dfish'&&CFIRE.df<=previousFish)continue;
  slot.classList.add('justReady')}}
function fuelLoop(){
 fuelLoop.ready=readyCount(CFIRE);
 fuelLoop.meat=CFIRE.dm||0;fuelLoop.fish=CFIRE.df||0;
 if(fuelLoop.on)return;fuelLoop.on=1;const t=()=>{if(state!=='craft'||craftMode==='bench'){fuelLoop.on=0;return}
  /* Simulation owns all timers. This loop only refreshes the open menu. */
  const count=readyCount(CFIRE),finished=count>fuelLoop.ready;
  fuelLoop.ready=count;
  if(isRackMode()){
    if(fuelLoop.sig!==rackSig(CFIRE)){
     renderRack();if(finished)stationFinish(fuelLoop.meat,fuelLoop.fish);
     fuelLoop.meat=CFIRE.dm||0;fuelLoop.fish=CFIRE.df||0;craftNav(0,0)
    }else rackProgress();
    setTimeout(t,250);return}
  if(CFIRE?.k==='furnace'){if(fireSig(CFIRE)!==fuelLoop.sig){renderForge();if(finished)stationFinish();tipRefresh();craftNav(0,0)}else forgeProgress(CFIRE);setTimeout(t,250);return}
  const label=$('fuelTime'),remaining=fuelLabel(CFIRE);if(label&&label.textContent!==remaining)label.textContent=remaining;
  /* A completed dish or an extinguished fire changes the available actions. */
  if(fireSig(CFIRE)!==fuelLoop.sig){renderFire();if(finished)stationFinish();craftNav(0,0)}
  const pb=$('cookBar');if(pb)pb.style.width=cookPct()+'%';setTimeout(t,250)};t()}
/* the fuel slot: a log from the bag goes on the fire (and lights it again if it had gone out) */
const isFireLog=k=>k==='log'||k==='alog';
// Burn one log at a time. The rest stay available to withdraw.
function igniteNext(f){
 if(f.fuel>0||!f.fuelN)return;
 f.fuel=logFuel(f.fuelKind);
 if(!--f.fuelN)delete f.fuelKind;
 netDirty(f)}
function burnFire(f,dt,quiet){
 while(f.fuel>0&&dt>0){
  const elapsed=Math.min(f.fuel,dt);
  cookTick(f,elapsed,quiet);dt-=elapsed;f.fuel-=elapsed;
  if(f.fuel<=0)igniteNext(f)}}
function changeFireFuel(f,op,{k,n=1,space},inv){
 if(!isFireLog(k)||!Number.isInteger(n)||n<1||n>STACK||f.fuelN&&f.fuelKind!==k)return;
 if(op==='fuel'){
  if(!(inv[k]>=n)||(f.fuelN||0)+n>STACK)return;
  f.fuelKind=k;f.fuelN=(f.fuelN||0)+n;igniteNext(f)}
 else if(op==='unfuel'&&f.fuelN>=n&&space>=n){
  f.fuelN-=n;if(!f.fuelN)delete f.fuelKind}
 else return;
 netDirty(f);return {[k]:op==='fuel'?-n:n}}
function fireFuelSlot(mode,pick){
 const f=CFIRE;if(!f||f.k!=='fire'||!hasProp(f))return;
 const load=!!pick;
 if(!load&&!f.fuelN)return;
 const k=load?ivGet(pick.w,pick.v):f.fuelKind;
 if(!isFireLog(k)){toast('Choose logs or ancient logs');return}
 if(f.fuelN&&f.fuelKind!==k){toast('Take the remaining logs first');return}
 const space=load?STACK-(f.fuelN||0):room(k);
 if(!space){if(load)toast('Fuel slot full');else packFull();return}
 const n=Math.min(space,stackAmount(load?slotN(pick.w,pick.v):f.fuelN,mode));
 const op=load?'fuel':'unfuel',a={k,n,space,lit:f.fuel>0};
 if(netClaim(op,f,a)){updInv();return}
 const items=changeFireFuel(f,op,a,P.inv);if(!items){updInv();return}
 P.inv[k]=(P.inv[k]||0)+items[k];
 if(load){DID().lit=1;if(a.lit)DID().refuel=1;
  ftext(f.x,f.y,a.lit?'+Fuel':'Lit','#ffb43a');burst(f.x,f.y,'#ffd24a',8,10)}
 nSnd('move_items_inventory',.45);updInv()}
function craftTab(d){if(craftMode!=='bench')return;const n=RCAT.length;cTab=((cTab+d)%n+n)%n;cSel=null;resetTray();nSnd('ui_switch_tabs',.4);updInv()}
function craftPick(id){cSel=id;prefillRecipe();nSnd('ui_select',.4);updInv()}
function craft1(id,count=1,placed){
 const result=craftRecipe(id,count,placed);
 if(result===true){(P.made??={})[id]=1;logEv('crafted '+id);discover()}
 return result}
function craftRecipe(id,count,placed){const r=REC.find(q=>q.id===id);if(!r||!recShown(r)||!has(r.c)||(oneOnly(r)&&owns(id)))return false;if(!stOk(r))return'station';
 if(stOf(r)==='fire')return 'station';
 if(!Number.isInteger(count)||count<1||count>traySize(r)*STACK||(!placed&&count!==1))return false;
 const cost=placed||materialCost(r.c);
 if(!Object.entries(cost).every(([k,n])=>n<=(k==='water'?invN(k):P.inv[k]||0)))return false;
 for(const[k,v]of Object.entries(cost))if(k==='water'){P.flaskW=Math.max(0,(P.flaskW|0)-v);hudC.hb=null}else P.inv[k]-=v;
 const out=KIT['k'+id]?'k'+id:id;
 hbSync();if(room(out)<(solo(out)?1:count*(r.out||1))){for(const[k,v]of Object.entries(cost))P.inv[k]+=v;hbSync();return'room'}
 if(WEAR[id]){const had=owns(id);P.inv[id]=(P.inv[id]|0)+count;P.dur=P.dur||{};if(!had)delete P.dur[id];P.seen[id]=1;return true}
 if(KIT['k'+id]){P.inv['k'+id]=(P.inv['k'+id]||0)+count;P.kitSel='k'+id;return true}
 if(id==='flask'){const had=P.flask|0;P.flask=had+count;if(!had){P.flaskW=0;updInv();selectId('flask');toast('Waterskin made: fill it at fresh water')}else{updInv();toast(`Another waterskin: you can carry ${FCAP()} drinks`)}}
 else if(TOOLS[id]){const had=P[id]|0;P[id]=had+count;if(!had){if(P.dur)delete P.dur[id];setTool(id);toast(TNAME[id]+' ready')}else toast(`Spare ${TNAME[id].toLowerCase()} made (${P[id]} carried)`)}
 else if(id==='map'){P.map=1;updInv();selectId('map')}
 else if(id==='raft'){P.raft=(P.raft|0)+count;P.raftMade=1;updInv();selectId('raft');}
 else if(id==='gcanoe'){P.gcanoe=(P.gcanoe|0)+count;updInv();selectId('gcanoe');toast('The Great Canoe is built! Take it to a beach')}
 else if(NAMES[id]&&!TOOLS[id]){P.inv[id]=(P.inv[id]||0)+count*(r.out||1)}
 return true}
/* build preview */
let placing=null;
/* items with a facing: it starts the way you face, then stays put, turned an eighth at a time with R / Y */
const ROTS={furnace:1,lean:1,tent:1,basket:1,rack:1,trap:1,seat:1,cairn:1,nbox:1,fwp:1,dry:1,rain:1,bench:1},canRot=id=>WALL[id]||ROTS[id];
function startPlace(id){if(P.mnt){toast('Get off first');return}logEv('placing '+id);placing={id,rot:ROTS[id]?((Math.round((P.ang+PI)/(PI/4))%8)+8)%8:0};setPlaceUI(true)}
function endPlace(){placing=null;setPlaceUI(false)}
function setPlaceUI(on){document.body.classList.toggle('placing',on);const sp=on&&placing&&canRot(placing.id);$('bAct').textContent=on?'Place':'Use';hudC.rc=null;$('bEat').textContent='Rotate';$('bEat').style.display=sp?'':'none';$('bCraft').textContent='Cancel';$('bCraft').setAttribute('aria-label','Cancel');$('bEat').dataset.pad='(Y)';$('bCraft').dataset.pad=on?'(B)':'(Y)';
 const kh=$('keys');setPlaceUI.h=setPlaceUI.h||kh.innerHTML;kh.innerHTML=on?`<span class="kb">F, Space or click place${sp?' · R rotate':''} · Esc cancel</span><span class="gp">X or A place${sp?' · Y rotate':''} · B cancel</span>`:setPlaceUI.h}
function placeSpot(){const a=P.ang,c=Math.cos(a),n=Math.sin(a);
 if(!WALL[placing.id]){let di=Math.round(c),dj=Math.round(n);if(!di&&!dj)di=1;const i=Math.floor(P.x)+di,j=Math.floor(P.y)+dj;
  /* a lean-to turns its open side toward you (one of eight ways) */
  return{i,j,x:i+.5,y:j+.5,dir:ROTS[placing.id]?placing.rot:0}}
 const qx=P.x+c*.9,qy=P.y+n*.9;
 const eX=(()=>{const ex=Math.round(qx),j=Math.floor(qy);return{e:'X',i:ex,j,x:ex,y:j+.5,dir:c>=0?0:4,ax:ex,ay:j,bx:ex,by:j+1}})(),
  eY=(()=>{const ey=Math.round(qy),i=Math.floor(qx);return{e:'Y',i,j:ey,x:i+.5,y:ey,dir:n>=0?2:6,ax:i,ay:ey,bx:i+1,by:ey}})();
 /* wall runs: aimed within about a tile of the open end of a wall it can join, the piece carries the run
    straight on; R / Y takes the corner there instead. Spike walls join spike walls, log and stone walls join each other,
    gates join anything. Away from any wall it takes the edge you face, and R / Y flips it */
 const sn=wallSnap(qx,qy,c,n);let vx=Math.abs(c)>=Math.abs(n);if(placing.rot%2)vx=!vx;const s=sn||(vx?eX:eY);return placing.id==='bgate'?bgateSpot(s,eX,eY,c,n):s}
const WGRP=k=>k==='spike'?'s':GATE[k]?'g':'w',wJoin=(a,b)=>a==='g'||b==='g'||a===b;
function edgeOf(ax,ay,bx,by,c,n){if(ax===bx){const j=Math.min(ay,by);return{e:'X',i:ax,j,x:ax,y:j+.5,dir:c>=0?0:4,ax,ay:j,bx:ax,by:j+1}}
 const i=Math.min(ax,bx);return{e:'Y',i,j:ay,x:i+.5,y:ay,dir:n>=0?2:6,ax:i,ay,bx:i+1,by:ay}}
const wallAt=e=>walls.some(w=>!w.gone&&Math.abs(w.x-e.x)<.05&&Math.abs(w.y-e.y)<.05);
function wallSnap(qx,qy,c,n){const g=WGRP(placing.id);let best=null,bd=1.2;
 for(const w of walls){if(w.gone||!wJoin(g,WGRP(w.k)))continue;
  for(const[ex,ey,ox,oy]of[[w.ax,w.ay,w.bx,w.by],[w.bx,w.by,w.ax,w.ay]]){const d=Math.hypot(qx-ex,qy-ey);if(d>=bd)continue;
   const st=edgeOf(ex,ey,2*ex-ox,2*ey-oy,c,n),vert=w.ax===w.bx,cs=vert?[edgeOf(ex-1,ey,ex,ey,c,n),edgeOf(ex,ey,ex+1,ey,c,n)]:[edgeOf(ex,ey-1,ex,ey,c,n),edgeOf(ex,ey,ex,ey+1,c,n)];
   const corner=cs.filter(e=>!wallAt(e)).sort((a,b)=>Math.hypot(a.x-qx,a.y-qy)-Math.hypot(b.x-qx,b.y-qy))[0],straight=wallAt(st)?null:st;
   const pick=placing.rot%2?(corner||straight):(straight||corner);if(pick){bd=d;best=pick}}}
 return best}
function placeOk(s){const wl=WALL[placing.id];if(s.s2&&!s.one){s.one=1;const a=placeOk(s),b=placeOk(s.s2);s.one=0;return a&&b}/* (a big gate: both halves) */
 /* a fish trap goes in the water right at the shore, one per spot */
 if(placing.id==='trap')return !land(s.x,s.y)&&coastDist(s.x,s.y)<=1&&!TRAPS.some(t=>Math.hypot(t.x-s.x,t.y-s.y)<1.4)&&!RAFTS.some(q=>Math.hypot(q.x-s.x,q.y-s.y)<2);
 if(wl){const ox=s.e==='X'?.25:0,oy=s.e==='Y'?.25:0;if(!walk(s.x-ox,s.y-oy)||!walk(s.x+ox,s.y+oy))return false}else if(!walk(s.x,s.y)||!canStand(s.x,s.y,.3))return false;
 const lean=placing.id==='lean'||placing.id==='tent',la=s.dir*PI/4,lc=Math.cos(la),ls=Math.sin(la),lp=(f,w)=>[s.x+lc*f-ls*w,s.y+ls*f+lc*w],lpts=lean?[lp(.35,.7),lp(.35,-.7),lp(-.6,.6),lp(-.6,-.6),lp(-.2,0)]:[];
 for(const[x,y]of lpts)if(!walk(x,y)||!canStand(x,y,.2))return false;
 if(lean)for(const p of near(s.x,s.y).p)if(p.k==='lean'&&Math.hypot(p.x-s.x,p.y-s.y)<1.8)return false;
 const r=wl?.2:lean?.3:.34,pts=wl?[[s.x,s.y],[s.x+(s.ax-s.x)*.75,s.y+(s.ay-s.y)*.75],[s.x+(s.bx-s.x)*.75,s.y+(s.by-s.y)*.75]]:lean?[[s.x,s.y],...lpts]:[[s.x,s.y]];
 for(const p of near(P.x,P.y).p){const sr=solidR(p);if(!sr||Math.abs(p.x-s.x)>2||Math.abs(p.y-s.y)>2)continue;
  if(WALL[p.k]){if(Math.hypot(p.x-s.x,p.y-s.y)<.3){if(wl&&p.k!==placing.id&&!p.gone){s.swap=p;continue}return false}if(wl)continue}
  if((p.k==='fire'||p.k==='basket'||p.k==='rack'||p.k==='furnace'||p.k==='bench')&&!wl&&Math.floor(p.x)===s.i&&Math.floor(p.y)===s.j)return false;
  for(const[x,y]of pts){const[qx,qy]=cpt(p,x,y);if(Math.hypot(qx-x,qy-y)<sr+r)return false}}
 for(const[x,y]of pts){if(Math.hypot(P.x-x,P.y-y)<P.r+r)return false;for(const d of dinos)if(!d.dying&&!d.sp.fly&&!d.sp.aq&&Math.hypot(d.x-x,d.y-y)<d.r+r)return false}return true}
/* the kit's id is read once: the refund for a swapped wall updates the hotbar, and using up the last kit there ends
   placing (placing becomes null) part-way through. The new piece is built before the old one is taken down and refunded */
function refundWall(k){for(const [id,n] of Object.entries(WREF[k]))give(id,n)}
function doPlace(){if(!placing)return;const id=placing.id,kid='k'+id;if(!(P.inv[kid]>0)){endPlace();return}
 const s=placeSpot();if(!placeOk(s)){toast('Blocked');P.cd=.3;return}
 logEv('placed '+id);P.inv[kid]--;jrSee('b:'+id);{const D=DID();if(id==='bench')D.bench=1;if(id==='fire')D.fire=1;if(id==='lean'||id==='tent'){D.shelter=1;feat('shelter')}if(id==='tent')D.tent=1;if(WALL[id]){featAdd('walls');D.wall=1;if(id==='spike')D.spikes=(D.spikes|0)+1;if(id==='logw')D.logw=1}}nSnd('place_build',.55);P.cd=.35;
 const p=addProp(id==='fire'?{k:'fire',x:s.x,y:s.y,v:0,ph:R()*7,...unpackFire(),sh:0,rg:0}:id==='lean'||id==='tent'?{k:'lean',x:s.x,y:s.y,d:s.dir,v:0,sh:0,rg:0,...(id==='tent'?{tent:1}:{})}:id==='basket'?{k:'basket',x:s.x,y:s.y,ang:s.dir*PI/4,v:0,sh:0,rg:0,bx:''}:id==='rack'?{k:'rack',x:s.x,y:s.y,ang:s.dir*PI/4,v:0,sh:0,rg:0,hides:0,lth:0,tt:0,...unpackStation('rack')}:id==='furnace'?{k:'furnace',...unpackStation('furnace'),x:s.x,y:s.y,ang:s.dir*PI/4,v:0,sh:0,rg:0}:id==='bench'?{k:'bench',x:s.x,y:s.y,ang:s.dir*PI/4,v:0,sh:0,rg:0}:id==='trap'?{k:'trap',x:s.x,y:s.y,ang:s.dir*PI/4,v:0,sh:0,rg:0,fish:0,tt:0}:id==='seat'?{k:'seat',x:s.x,y:s.y,ang:s.dir*PI/4,v:0,sh:0,rg:0}:id==='cairn'?{k:'cairn',x:s.x,y:s.y,ang:s.dir*PI/4,v:0,sh:0,rg:0,nm:cairnName()}:id==='nbox'?{k:'nbox',x:s.x,y:s.y,ang:s.dir*PI/4,v:0,sh:0,rg:0,eggs:0,inc:0,it:0}:id==='fwp'?{k:'fwp',x:s.x,y:s.y,ang:s.dir*PI/4,v:0,sh:0,rg:0,logs:0}:id==='dry'?{k:'dry',x:s.x,y:s.y,ang:s.dir*PI/4,v:0,sh:0,rg:0,hang:[],dm:0,df:0,...unpackStation('dry')}:id==='rain'?{k:'rain',x:s.x,y:s.y,ang:s.dir*PI/4,v:0,sh:0,rg:0,w:0}:{k:id,x:s.x,y:s.y,d:s.dir,ax:s.ax,ay:s.ay,bx:s.bx,by:s.by,v:0,hp:WHP[id],open:0,sh:0,rg:0,...(s.s2?{hg:s.hg}:{})});
 if(s.s2){const e=s.s2;addProp({k:id,x:e.x,y:e.y,d:e.dir,ax:e.ax,ay:e.ay,bx:e.bx,by:e.by,v:0,hp:WHP[id],open:0,sh:0,rg:0,hg:e.hg});burst(e.x,e.y,'#d9b98a',10,6)}
 for(const e of[s,s.s2])if(e&&e.swap&&hasProp(e.swap)){const sk=e.swap.k,m=sk==='bgate'&&gateMate(e.swap);delProp(e.swap);if(m)delProp(m);refundWall(sk)}
 if(id==='fire'&&p.fuel>0)DID().lit=1;
 if(WALL[id]){
  const active=walls.filter(w=>!w.gone&&w.hp>0);
  if(active.filter(w=>w.k==='spike').length>=4)DID().fourSpikes=1;
  if(active.some(w=>w!==p&&((w.ax===p.ax&&w.ay===p.ay)||(w.ax===p.bx&&w.ay===p.by)||
    (w.bx===p.ax&&w.by===p.ay)||(w.bx===p.bx&&w.by===p.by))))DID().connected=1}
 burst(p.x,p.y,'#d9b98a',10,6);puff(p.x,p.y,'dust');NAV.t=0;if(id==='basket')basketTip();if(id==='cairn')nameCairn(p,1);
 if(placing&&!(P.inv[kid]>0))endPlace();updInv()}
function rotatePlace(){if(!placing||!canRot(placing.id))return;placing.rot=WALL[placing.id]?(placing.rot+1)%2:(placing.rot+1)%8;uiSnd('click')}
function drawGhost(){if(!placing||state!=='play'||!P.alive)return;const s=placeSpot(),ok=placeOk(s),[X,Y]=scr(s);px.globalAlpha=.75+Math.sin(now*6)*.2;
 if(WALL[placing.id]){const A=scr({x:s.ax,y:s.ay}),B=scr({x:s.bx,y:s.by});px.fillStyle=ok?'#d8f8ff':'#ff7a6a';for(let k=0;k<=12;k++){const t=k/12;px.fillRect(Math.round(A[0]+(B[0]-A[0])*t)-1,Math.round(A[1]+(B[1]-A[1])*t),2,2)}}
 else{const cell=ok?SPR.cellOk:SPR.cellBad;px.drawImage(cell,X-16,Y-8)}px.globalAlpha=1;
 px.globalAlpha=Math.sin(now*6)>0?.95:.78;if(WALL[placing.id]){const g=placing.id==='gate';spr(ok?(g?SPR.gateG:SPR.spikeG):(g?SPR.gateR:SPR.spikeR),(s.dir+rot*2)%8,0,X,Y)}else{spr(ok?SPR.fireG:SPR.fireR,0,0,X,Y);spr(ok?SPR.fireFG:SPR.fireFR,0,0,X,Y)}
 px.globalAlpha=1}
function show(id){slotTip(null);const OVS=['title','dead','pause','testItems','craft','bag','newgame','options','saves','quit','ach','coop','join','friends'],prev=OVS.filter(s=>s!==id&&$(s).classList.contains('on'));
 if(id!==SHOWN){if(id!=='bag'&&SHOWN!=='bag'&&id!=='dead')uiClick();SHOWN=id}for(const s of OVS)$(s).classList.toggle('on',s===id);document.body.classList.toggle('title',state==='title');MENU=MENUS.includes(id)?id:null;if(!MENU)MSTACK=[];else{for(const e of $(id).querySelectorAll('.mscroll'))e.scrollTop=0;menuFocus(null);requestAnimationFrame(()=>mFade($(id)))}if(document.body.classList.contains('touch'))requestAnimationFrame(homeStick);
 if(state==='play'&&!id){
  if(inMode!=='pad'&&touchFirst())useTouch();
  fitGameHUD()}
 /* a panel whose cave wall isn't painted yet stays invisible until it is (a frame or two), and the menu it replaces
    stays on screen meanwhile, so the swap happens in one frame: no bare panel, and no empty frame between menus */
 if(id&&window.wallReady){const ov=$(id),w=wallReady(ov);if(w){ov.classList.add('veil');const held=prev.map(s=>$(s));held.forEach(e=>e.classList.add('hold'));
  let fin=0;const done=()=>{if(fin++)return;ov.classList.remove('veil');held.forEach(e=>e.classList.remove('hold'))};w.then(done,done);setTimeout(done,500)}}}
function openCraft(mode='bench',fire){if(state!=='play')return;if(NET.role&&!netStationOpen(fire))return;if(mode==='bench'&&atBench()){DID().bench=1;discover()}craftMode=mode;cSel=null;resetTray();CFIRE=mode!=='bench'?fire||nearCamp(P.x,P.y,2.4):null;logEv('opened '+mode);state='craft';UNAV.scr='';document.body.classList.add('bagopen');updInv();show('craft');craftNav(0,0)}
function closeCraft(){if(state!=='craft')return;netStationClose();state='play';resetTray();dragOff();CFIRE=null;document.body.classList.remove('bagopen');show(null);hudC.hb=null;
 updInv();
 /* the last kit you made goes in your hand as you leave, ready to place */
 if(P.kitSel){const k=P.kitSel;P.kitSel=null;if(P.inv[k]>0)selectId(k)}}
/* ---------- inventory: the hotbar's nine slots plus a backpack for everything else you own. Pick an item up (click,
   tap or A) and put it down on a slot or in the backpack; an item put in the backpack stays off the hotbar ---------- */
let ivPick=null,ivDrag=null,BOX=null;
function openBag(){if(state!=='play')return;resetTray();logEv('opened bag');if(placing)endPlace();state='bag';if(!BOX)nSnd('bag_open_close',.45);ivPick=null;UNAV.scr='';document.body.classList.add('bagopen');
 $('bag').classList.toggle('boxed',!!BOX);$('boxCol').hidden=!BOX;for(const k of['wornCol','charCol','craftCol'])$(k).hidden=!!BOX;renderBag();show('bag');bagNav(0,0)}
function closeBag(){if(state!=='bag')return;state='play';resetTray();if(BOX){netStationClose();BOX.lidV=-1;LIDS.add(BOX);nSnd('basket_close',.5)}else nSnd('bag_open_close',.45);BOX=null;document.body.classList.remove('bagopen');show(null);hudC.hb=null;updInv()}
/* ---------- the storage basket: 20 slots (5 rows, like the bag with its pouch; older 16-slot baskets keep their things) that stay where it stands. Each slot holds one thing: a stack of up to 30, or a
   tool (with its wear), the waterskin (with its water) or the map. Moved by tap or drag like the backpack. Kept on the
   basket as a short string (p.bx), so it saves with the world ---------- */
function openBasket(p){if(state!=='play'||!netStationOpen(p)){if(NET.opening?.p!==p)stationLidDown(p);return}BOX=p;openBag()}
/* tap the interact button on a basket to open it; hold it (HOLD_T) to pick the basket up, which only works when it's
   empty. The hold is tracked here while the button stays down and you stay by the same basket */
let bTip=0;const basketTip=()=>{if(!bTip){bTip=1;setTimeout(()=>toast(`Tap ${document.body.classList.contains('touch')?'Use':inMode==='pad'?'X':'F'} to open the basket; hold it to pick an empty basket back up`),400)}};
/* Shared by pickup and inventory drop. Game time is in seconds. */
const HOLD_T=1,HOLD_SHOW=.4;let BH=null,RH=null,mouseL=false;
/* Ignore the tap window visually. The pickup itself still counts from button down. */
function pickupProgress(){
 const h=BH||RH;
 if(!h||h.done||h.t<=HOLD_SHOW||state!=='play'||!holdDown())return 0;
 if(BH?(BH.k==='pet'?P.iT?.d:P.iT?.p)!==BH.p:P.iT?.k!=='raftctx')return 0;
 return Math.min(1,(h.t-HOLD_SHOW)/(HOLD_T-HOLD_SHOW))}
/* a moored raft: tap Use / F / X to board it, hold it to pack the raft up (phones have only the one button) */
function raftHold(dt){if(!RH)return;const ok=state==='play'&&P.alive&&!placing&&raftCtx()==='Board';
 if(!ok){RH=null;return}
 if(!holdDown()){if(!RH.done)raftAct();RH=null;return}
 if(RH.done)return;RH.t+=dt;if(RH.t>=HOLD_T){RH.done=1;packRaft();P.cd=.3;P.holdLock=1}}
const holdDown=()=>!!(keys.KeyF||GP.act||actHeld||mouseL);
/* your saddled mount: a tap gets on, holding opens its name panel */
function petHold(dt){const d=BH.p;if(state!=='play'||!P.alive||placing||P.mnt||!P.iT||P.iT.d!==d||!canRide(d)){BH=null;return}
 if(!holdDown()){if(!BH.done)mountUp(d);BH=null;return}
 if(BH.done)return;BH.t+=dt;if(BH.t>=HOLD_T){BH.done=1;P.holdLock=1;BH=null;nameCompy(d)}}
/* basket, tanning rack and lean-to: a tap uses it, holding the button picks it up (like packing up the raft) */
function basketHold(dt){if(!BH)return;if(BH.k==='pet'){petHold(dt);return}const p=BH.p,k=BH.k||'basket',by=state==='play'&&P.alive&&!placing&&hasProp(p)&&P.iT&&P.iT.k===k&&P.iT.p===p;
 if(!by||stationBlocked(p)){BH=null;return}
 if(!holdDown()){if(!BH.done){if(k==='basket'){faceTo(p);lidOpen(p)}else if(k==='rack'||k==='dry'||k==='furnace')stationTap(p);else if(k==='trap')trapTap(p);else if(k==='seat')sitDown(p);else if(k==='cairn')nameCairn(p);else if(k==='nbox')nboxTap(p);else if(k==='fwp')fwpTap(p);else if(k==='rain')rainTap(p);else if(k==='bench')openCraft('bench',p);else if(k==='fire')fireTap(p);else useLean(p)}BH=null;return}
 if(BH.done)return;BH.t+=dt;if(BH.t>=HOLD_T){BH.done=1;P.holdLock=1;if(k==='basket')takeBasket(p);else takeKit(p,k)}}
/* picking up a rack or lean-to: back to a kit in your pack; anything on the rack comes with it */
// Local and guest actions use the same station transaction. Only the host advances timers.
function stationSpend(p,op,a,inv){
 if(op==='clearStation'||op==='collectDry')return stationReturn(p,op,a.space);
 if(p.k==='rack'||p.k==='dry')return rackSpend(p,op,a,inv);
 if(p.k==='furnace')return forgeSpend(p,op,a,inv)}
function stationResult(op){
 if(op==='leather')DID().leather=1;
 if(op==='ingot')DID().smelt=1;

 if(op==='tan')uiSnd('click')}
function stationTap(p){faceTo(p);P.cd=.35;openCraft(p.k,p)}
function trapTap(t){faceTo(t);const n=Math.min(t.fish|0,room('fish'));if(!(t.fish>0)){toast('Nothing in the trap yet');P.cd=.3;return}if(n<1){packFull();return}
 grab(()=>{t.fish-=n;give('fish',n);DID().fished=(DID().fished||0)+n;pickSnd();burst(t.x,t.y,'#d8f6ff',6,3,1.2)},t)}
/* Tap to open cooking. Hold to pack up the fire. The save format supports
   arrays of primitives, so each kit carries a snapshot string. Cooking pauses in transit.
   As with other stacked items, packed kits share a count. Place the last packed one first. */
function fireRecord(f){return JSON.stringify([Math.max(0,f.fuel),f.ckT||0,f.ck||[],f.dn||[],f.fuelKind,f.fuelN,f.food,f.foodPlan])}
function packFire(f){(P.packedFires??=[]).push(fireRecord(f))}
function unpackFire(){
 const record=P.packedFires?.pop();
 if(!record)return{fuel:100}; // newly crafted kit
 const [fuel,ckT,ck,dn,fuelKind,fuelN,food,foodPlan]=JSON.parse(record);
 return {fuel,ckT,ck,dn,...(food?{food,foodPlan}:{}),...(fuelN?{fuelKind,fuelN}:{})}}
const packedKey={kfire:'packedFires',krack:'packedRacks',kdry:'packedDry',kfurnace:'packedFurnaces'};
const stationFields={rack:['hides','tt','lth'],dry:['hang','dm','df'],furnace:['ore','logs','alogs','embers','smeltT','ready']};
function stationRecord(p){
 const data={};for(const field of stationFields[p.k])data[field]=p[field];
 return JSON.stringify(data)}
function unpackStation(k){
 const record=P[packedKey['k'+k]]?.pop();
 if(!record)return {};
 const data=JSON.parse(record),out={};
 for(const field of stationFields[k])if(data[field]!=null)out[field]=data[field];
 return out}
function movePacked(id,from,to,n){
 const key=packedKey[id];
 if(!key||!n||!from[key]?.length)return;
 (to[key]??=[]).push(...from[key].splice(-n))}
function fireTap(f){faceTo(f);openCraft('fire',f)}
/* Cook one dish at a time while lit. Completed food waits in the output slot. */
function cookTick(f,dt,quiet){if(!(f.ck&&f.ck.length)||!(f.fuel>0))return;f.ckT=(f.ckT||0)+dt;
 while(f.ck.length&&f.ckT>=(COOKT[f.ck[0]]||10)){f.ckT-=COOKT[f.ck[0]]||10;const id=f.ck.shift();
  if(f.food){
   const c=fireFood(f),r=fireRecipes.find(q=>q.id===id);
   for(const [k,n] of Object.entries(r.c))if(!(c[k]-=n))delete c[k];
   f.food=Object.entries(c).flat();if(!f.food.length)f.foodPlan=null}
  (f.dn=f.dn||[]).push(id);if(!quiet)cookDone(f,id)}if(!f.ck.length)f.ckT=0}
function cookDone(f,id){if(NET.role==='host')netDirty(f);puff(f.x,f.y,'smoke',8);if(!P||state==='title')return;const q=Math.hypot(f.x-P.x,f.y-P.y);if(q<9){ftext(f.x,f.y,NAMES[id]+' ready','#ffd27a');if(q<6)nSnd(lookK('cooking_done'),.45)}}
function recordMeals(items){
 if(items.meat||items.cfish)DID().cooked=1;
 for(const id of Object.keys(items))(P.made??={})[id]=1}
function fireTake(f,all=true){
 if(!f.dn?.length||!hasProp(f))return;
 // Different dishes compete for the same empty slots. Reserve each slot once.
 let free=P.bag.filter(x=>!x).length+P.slots.filter(x=>!x).length;
 const space={},left=[],capacity={};
 for(const id of f.dn){
  if(!all&&Object.keys(space).length){left.push(id);continue}
  capacity[id]??=occOf(id)*STACK-(P.inv[id]||0);
  if(!capacity[id]&&free>0){capacity[id]=STACK;free--}
  if(capacity[id]<=0){left.push(id);continue}
  capacity[id]--;space[id]=(space[id]||0)+1}
 if(!Object.keys(space).length){packFull();return}
 if(netClaim('meal',f,{space}))return;
 f.dn=left;netDirty(f);
 recordMeals(space);
 for(const [id,n] of Object.entries(space)){P.inv[id]=(P.inv[id]||0)+n;gainText(id,n)}
 nSnd('move_items_inventory',.45);updInv()}
/* sitting log and firewood pile */
const FWP_N=20;
function sitDown(p){/* seated on its top, facing the closest lit campfire nearby, else the side of the log you came from */const a=p.ang||0,nx=-Math.sin(a),ny=Math.cos(a),f=nearFire(p.x,p.y,5,1),rx=f?f.x:P.x,ry=f?f.y:P.y,sd=(rx-p.x)*nx+(ry-p.y)*ny>=0?1:-1;
 p.sx=p.x+nx*sd*.05;p.sy=p.y+ny*sd*.05;p.sa=Math.atan2(ny*sd,nx*sd);P.sit=p;P.sx0=P.x;P.sy0=P.y;P.cd=.4;pickSnd()}
/* logs is the total for capacity and rendering. Old piles contain ordinary logs only. */
function pileLog(w){return w.logs>(w.alogs|0)?'log':'alog'}
function popLog(w){const k=pileLog(w);w.logs--;if(k==='alog')w.alogs--;return k}
function fwpTap(w){faceTo(w);const n=w.logs|0;
 if(logCount()&&n<FWP_N){grab(()=>{
  if(!hasProp(w))return;const m=Math.min(logCount(),FWP_N-(w.logs|0)),cost=materialCost({log:m});
  P.inv.log-=cost.log;w.logs=(w.logs|0)+m;
  if(cost.alog){P.inv.alog-=cost.alog;w.alogs=(w.alogs|0)+cost.alog}
  updInv();pickSnd();ftext(w.x,w.y,`${w.logs} / ${FWP_N} logs`,'#e0c088')},w);return}
 if(n>0){grab(()=>{if(!hasProp(w))return;let got=0;
  for(const k of ['log','alog']){
   const n=k==='log'?w.logs-(w.alogs|0):w.alogs|0,m=Math.min(5-got,n,room(k));
   if(m>0){w.logs-=m;if(k==='alog')w.alogs-=m;give(k,m);got+=m}}
  if(got)pickSnd();else packFull()},w);return}
 toast('Bring logs to stack here');P.cd=.3}
/* All three stacks share the empty slots. Reserve space before taking down a loaded pile. */
function kitContents(p){
 if(p.k==='torch')return {[torchPickup(p)]:1};
 const items={[p.tent?'ktent':'k'+p.k]:1};
 function put(k,n){if(n>0)items[k]=(items[k]||0)+n}
 put('fish',p.fish);
 if(p.k==='fwp'){put('log',p.logs-(p.alogs||0));put('alog',p.alogs)}
 if(p.k==='nbox'){put(kindEgg(boxKind(p)),p.inc|0);put('egg',p.eggs)}
 return items}
function kitFits(items){
 let free=P.slots.filter(x=>!x).length+P.bag.filter(x=>!x).length;
 for(const [k,n] of Object.entries(items))free-=Math.max(0,Math.ceil(((P.inv[k]||0)+n)/STACK)-occOf(k));
 return free>=0}
/* drying rack and rain catcher */
function nestAlarm(n){const m=n.mom;if(live(m)&&near2(m,n)<10){if(m.k==='para')paraAlarm(m,null);else if(m.k==='compy'){/* the whole pack turns on you */for(const o of dinos)if(o.g===m.g&&live(o)&&!o.tame){o.mad=10;o.calm=0;o.bored=0;if(o.goal==='flee')setG(o,null)}vox(m,'C',24)}else{m.mad=Math.max(m.mad,10);m.calm=0;if(m.k==='stego')m.prov=12;if(CALL[m.k])sfxAt(CALL[m.k][0],m.x,m.y,CALL[m.k][1])}}}
function rainTap(r){faceTo(r);const n=Math.floor(r.w||0);if(n<1){toast('Empty: it fills when it rains');P.cd=.3;return}
 if(held()==='flask'&&(P.flaskW||0)<FCAP()){grab(()=>{const m=Math.min(Math.floor(r.w||0),FCAP()-(P.flaskW||0));r.w-=m;P.flaskW=(P.flaskW||0)+m;pSnd('fill');ftext(P.x,P.y,P.flaskW>=FCAP()?'Waterskin full':'Waterskin filled','#bfe8ff');hudC.hb=null;updInv()},r);return}
 grab(()=>{r.w-=1;drinkWater();DID().drink=1;pSnd('player_drinking');},r)}
function takeKit(p,k){
 function canPack(){
  if(!hasProp(p)||stationBlocked(p))return false;
  if(CFIRE===p&&NET.claim)return false;
  if(!kitFits(kitContents(p))){packFull();return false}
  return true}
 if(!canPack())return;
 faceTo(p);if(CFIRE===p&&state==='craft')closeCraft();
 grab(()=>{
  if(!canPack())return;
  const contents=kitContents(p);if(netClaim('kit',p,{contents}))return;
  if(k==='fire')packFire(p);
  else if(stationFields[k])(P[packedKey['k'+k]]??=[]).push(stationRecord(p));
  delProp(p);if(contents.leather)DID().leather=1;
  for(const [id,n] of Object.entries(contents))give(id,n);
  if(P.sit===p)P.sit=null;nSnd('basket_pickup',.55);burst(p.x,p.y,'#a8875a',8,5);logEv('picked up '+(p.tent?'tent':k))},p)}
function takeBasket(p){if(stationBlocked(p))return;faceTo(p);
 if(getBox(p).some(Boolean)){p.sh=.15;ftext(p.x,p.y,'Not empty','#ff9a8a');toast('Empty the basket before picking it up');nSnd('no_room',.45);return}
 if(room('kbasket')<1){packFull();return}
 grab(()=>{if(!hasProp(p)||getBox(p).some(Boolean)||stationBlocked(p)||netClaim('kit',p))return;LIDS.delete(p);delProp(p);give('kbasket',1);nSnd('basket_pickup',.55);burst(p.x,p.y,'#a8875a',6,4);logEv('picked up basket')},p)}
/* the lid lifts first (about a third of a second), then the storage panel opens; closing the panel lowers it again */
const LIDS=new Set();
function lidOpen(p){if(p.lidV>0)return;p.lidV=1;p.lidGo=1;LIDS.add(p);P.cd=.45;nSnd('basket_open',.5)}
function lidTick(dt){for(const p of LIDS){p.lid=Math.max(0,Math.min(1,(p.lid||0)+p.lidV*dt*3.2));
  if(p.lidV>0&&p.lid>=1){p.lidV=0;LIDS.delete(p);if(p.lidGo){p.lidGo=0;if(state==='play'&&P.alive&&Math.hypot(p.x-P.x,p.y-P.y)<2.2)openBasket(p);else{p.lidV=-1;LIDS.add(p)}}}
  else if(p.lidV<0&&p.lid<=0){p.lidV=0;LIDS.delete(p)}}}
function getBox(p){if(!p.box){p.box=Array(20).fill(null);if(p.bx)p.bx.split(',').forEach((t,i)=>{
 if(t&&i<20){const[a,b,c,d]=t.split('*');const e=p.box[i]={id:a,n:+b||1,u:c!=null&&c!==''?+c:null};
  if(packedKey[a]&&d)e[packedKey[a]]=d.split(':').map(decodeURIComponent)}})}return p.box}
function saveBox(p){p.bx=getBox(p).map(e=>{
 if(!e)return'';
 const records=e[packedKey[e.id]],extra=records?.length?'**'+records.map(encodeURIComponent).join(':'):e.u!=null?'*'+e.u:'';
 return e.id+'*'+e.n+extra}).join(',').replace(/,+$/,'')}
/* out of a pack slot: the whole stack (or tool) in it. Bare hands and the raft can't be stored */
function packTake(w,i){const id=ivGet(w,i);if(!id||id==='hand'||id==='raft')return null;let e;
 if(id==='flask'){e={id,n:P.flask|0||1,u:P.flaskW||0};P.flask=0;P.flaskW=0}
 else if(id==='map'){e={id,n:1,u:null};P.map=0}
 else if(TOOLS[id]){e={id,n:P[id]|0||1,u:durOf(id)};P[id]=0;if(P.dur)delete P.dur[id];if(P.tool===id)P.tool='fist'}
 else{const n=WEAR[id]?P.inv[id]|0:slotN(w,i);if(!n)return null;e={id,n,u:null};movePacked(id,P,e,n);P.inv[id]-=n}
 ivSet(w,i,null);return e}
/* into an empty pack slot; gives back what didn't go in (a second axe when you have one, say) */
function packPut(w,i,e){const id=e.id;
 /* a tool joins the same tool you carry as spares (the one in use keeps its wear) */
 if(TOOLS[id]&&P[id]){P[id]+=e.n||1;return null}
 if(id==='flask'&&P.flask){P.flask+=e.n||1;P.flaskW=Math.min(FCAP(),(P.flaskW||0)+(e.u||0));return null}
 if(id==='flask'||id==='map'||TOOLS[id]){if(id==='flask'?P.flask:P[id])return e;P[id]=TOOLS[id]||id==='flask'?e.n||1:1;if(id==='flask')P.flaskW=e.u||0;else if(TOOLS[id]&&e.u!=null){P.dur=P.dur||{};P.dur[id]=e.u}ivSet(w,i,id);return null}
 const a=Math.min(e.n,STACK);movePacked(id,e,P,a);ivSet(w,i,id);P.inv[id]=(P.inv[id]||0)+a;e.n-=a;return e.n>0?e:null}
const isPack=w=>w==='hb'||w==='bag';
function boxMove(k,w,i){if(!BOX||!netBoxReady(BOX))return;const B=getBox(BOX);if(k.w==='box'&&!B[k.v])return;let ok=true;
 if(k.w==='box'&&w==='box'){const a=B[k.v],b=B[i];if(b&&a&&b.id===a.id&&!solo(a.id)){const m=Math.min(a.n,STACK-b.n);movePacked(a.id,a,b,m);b.n+=m;a.n-=m;if(!a.n)B[k.v]=null}else{B[k.v]=b;B[i]=a}}
 else if(isPack(k.w)){const e=packTake(k.w,k.v);if(!e)ok=false;else{const b=B[i];
  if(!b)B[i]=e;
  else if(b.id===e.id&&!solo(e.id)){const m=Math.min(e.n,STACK-b.n);movePacked(e.id,e,b,m);b.n+=m;e.n-=m;if(e.n)packPut(k.w,k.v,e)}
  else{B[i]=e;if(packPut(k.w,k.v,b)){B[i]=b;packPut(k.w,k.v,e);ok=false}}}}
 else{const b=B[k.v];if(w==='hb'&&i===0)ok=false;else{const cur=ivGet(w,i);
  if(!cur)B[k.v]=packPut(w,i,b);
  else if(cur===b.id&&!solo(cur)){const m=Math.min(b.n,room(cur));movePacked(cur,b,P,m);P.inv[cur]+=m;b.n-=m;if(!b.n)B[k.v]=null;if(!m)ok=false}
  else{const e=packTake(w,i);if(!e)ok=false;else if(packPut(w,i,b)){packPut(w,i,e);ok=false}else B[k.v]=e}}}
 saveBox(BOX);netBoxSave(BOX);sfx(ok?'craft':'chop',ok?1:.3)}
const durBarF=f=>f>=1?'':`<span class="db"><i style="width:${Math.max(1,Math.round(f*100))}%;background:${f>.5?'#6fe08e':f>.2?'#ffd25e':'#ff5a46'}"></i></span>`;
/* hand crafting in the inventory: the 8 by-hand recipes, in a fixed order; undiscovered ones show as blank
   slots. Picking one shows its ingredients (have/need) and Make crafts it right there */
/* the stone axe is made by hand and arrows at the bench: they swapped places */
const HAND_ORDER=["club","knife","axe","pick","spear","arrow","torch","cord","fire","lean","basket","bench"];let hcSel=null;
function renderHandCraft(){
 const el=$('mCraft');if(!el)return;
 const rs=HAND_ORDER.map(id=>REC.find(r=>r.id===id)),selected=rs.find(r=>r.id===hcSel)||rs[0];
 hcSel=selected.id;
 el.innerHTML=recipePanel(selected,true)+
  '<div class="rg">'+rs.map(q=>tileHTML(q,hcSel,'data-hc')).join('')+'</div>';
}

function renderBag(){hbSync();const cnt=(id,i)=>slotLbl('bag',i,id)?`<span class="n">${slotLbl('bag',i,id)}</span>`:'';
 const W=P.worn||{};
 const wBtn=(sl,i)=>{const id=W[sl];return`<button class="hs ws${id?'':' e'}${ivPick&&ivPick.w==='worn'&&ivPick.v===i?' pk':''}" data-iv="worn" data-i="${i}" title="${id?NAMES[id]:WSNAME[sl]+': nothing worn'}" aria-label="${WSNAME[sl]}: ${id?NAMES[id]:'empty'}">${id?hsIcon(id)+durBar(id):''}<span class="wl">${WSNAME[sl]}</span></button>`};
 $('mWorn').innerHTML=WSLOT.map(wBtn).join('');
 const bagBtn=(id,i)=>`<button class="hs${i>=16?' pch':''}${id?'':' e'}${ivPick&&ivPick.w==='bag'&&ivPick.v===i?' pk':''}" data-iv="bag" data-i="${i}" title="${id?hbName(id):'Empty'}" aria-label="${i<16?'Inventory':'Pouch'} slot ${i+1}: ${id?hbName(id)+(solo(id)?'':' '+slotN('bag',i)):'empty'}">${hsIcon(id)}${cnt(id,i)}${durBar(id)}</button>`;
 /* the pouch's 4 slots are a fifth row of the inventory grid, in leather brown, level with the Belt slot */
 $('mBag').innerHTML=P.bag.map((id,i)=>bagBtn(id,i)).join('');
 $('mBox').innerHTML=BOX?getBox(BOX).map((e,i)=>{const id=e&&e.id,c=e&&(id==='flask'?String(e.u||0):(TOOLS[id]||WEAR[id])&&e.n>1?String(e.n):solo(id)?'':String(e.n));
  return`<button class="hs${e?'':' e'}${ivPick&&ivPick.w==='box'&&ivPick.v===i?' pk':''}" data-iv="box" data-i="${i}" title="${e?hbName(id):'Empty'}" aria-label="Basket slot ${i+1}: ${e?hbName(id)+(c?' '+c:''):'empty'}">${hsIcon(id)}${c?`<span class="n">${c}</span>`:''}${e&&DUR[id]&&e.u!=null?durBarF(e.u/DUR[id]):''}</button>`}).join(''):'';
 renderHandCraft();if(!BOX)drawPort();hudC.hb=null;updInv();if(state==='bag'&&inMode==='pad')bagNav(0,0);requestAnimationFrame(tipRefresh)}
/* the player in the inventory: baked from the in-game model, wearing what you wear and holding your tool, in 8
   turns; the arrows under it, a drag across it or the right stick turn it an eighth at a time */
let portI=0,PORT=null;
function drawPort(){const cv=$('mPort');if(!cv||!P)return;const tool=P.tool&&PTOOLS.includes(P.tool)?P.tool:'fist',key=tool+'|'+gearK()+'|'+charKey(P);
 if(!PORT||PORT.key!==key){try{const b=charBake(P,[d=>humanM('idle',0,8,tool,d,P.armor|0,P.coat?1:0,P.cap?3:P.helm|0,P.shoes|0)],[0,1,2,3,4,5,6,7].map(i=>PI/4+i*PI/4));PORT={key,img:b.img,fw:b.fw,fh:b.fh}}catch(e){logEv('portrait failed '+e);return}}
 const{img,fw,fh}=PORT;if(cv.width!==fw||cv.height!==fh){cv.width=fw;cv.height=fh}const g=cv.getContext('2d');g.clearRect(0,0,fw,fh);g.drawImage(img,0,portI*fh,fw,fh,0,0,fw,fh)}
function portTurn(d){portI=((portI+d)%8+8)%8;uiSnd('click');drawPort()}
/* cairns: each one has a name, asked for when it's set down and changed by tapping it; named cairns show on
   the map. A new one is offered "Cairn 1", "Cairn 2"... */
let NM=null;
function cairnName(){const used=new Set(props.filter(q=>q.k==='cairn').map(q=>q.nm));let i=1;while(used.has('Cairn '+i))i++;return'Cairn '+i}
function nameCairn(p,first){openName(p,'cairn',first)}
function nameCompy(d){openName(d,'pet')}
/* the naming panel: a cairn's name; or a pet's name, and its orders: wait, go home or follow. Tapping an
   order gives it there and then */
function openName(p,kind,first){if(!p||state!=='play')return;faceTo(p);NM={p,first,kind,mode:p.mode,pen:kind==='pet'&&!!penOf({x:p.x,y:p.y})};state='name';const ov=$('nameov'),inp=$('nmIn');inp.value=p.nm||(kind==='pet'?tameName():cairnName());ov.classList.add('on');
 $('nmLbl').textContent=kind==='pet'?'Your '+(MOUNT[p.k]?.full||'compy'):'Name this cairn';$('nmMode').hidden=kind!=='pet'||wingd(p);$('nmFree').hidden=$('nmSad').hidden=true;nmModeUI();if(kind==='pet'){p.st=wingd(p)?'forage':'wander';p.hurt=0}
 if(window.wallReady){const w=wallReady(ov);if(w)w.then(()=>{},()=>{})}
 nSnd('ui_select',.4);if(kind!=='pet'||!document.body.classList.contains('touch'))setTimeout(()=>{if(state==='name'){inp.focus();inp.select()}},60)}
function nameDone(ok){if(state!=='name'||!NM)return;const p=NM.p,v=$('nmIn').value.replace(/\s+/g,' ').trim().slice(0,18);
 if(ok){if(NM.kind==='pet'&&wingd(p)){petAsk(p,{nm:v||p.nm});P.qzn=p.nm;nSnd('ui_select',.4)}else if(NM.kind==='pet'){NM.set?petSetHome(p,v||p.nm):petOrder(p,NM.mode==='stay'&&!petHome(p)?'wait':NM.mode,v||p.nm)}else{p.nm=v||p.nm||cairnName();toast(`${p.nm} marked on your map`);nSnd('ui_select',.4)}}
 NM=null;state='play';$('nameov').classList.remove('on');$('nmIn').blur();hudC.rc=null}
function nmModeUI(){if(!NM||NM.kind!=='pet')return;if(wingd(NM.p)){$('nmHome').textContent='It lives in the wild. Play the bone flute and it comes to you.';return}const hw=homeBtn(NM.p),hb=!!hw;for(const b of document.querySelectorAll('#nmMode .sq')){b.classList.toggle('on',b.dataset.m===NM.mode);b.disabled=b.dataset.m==='stay'&&!hb;if(b.dataset.m==='stay')b.textContent=hw==='set'?'Set home':'Go home'}
 $('nmFree').hidden=false;$('nmSad').hidden=!NM.p.sad;$('nmFree').textContent=NM.free?'Really?':'Set free';$('nmFree').classList.toggle('on',!!NM.free);
 $('nmHome').textContent=NM.free?'Wild again, for good. Tap again to set it free.':petTally(NM.p.k,NM.p)+'. '+(NM.p.layT>0||NM.p.fed?feedNo(NM.p)+'. ':'')+(MOUNT[NM.p.k]?paraState(NM.p)+' ':'')+(!hb?'It has no home. Set one in a closed pen.':NM.mode!=='wait'?'':NM.pen?'Safe in this pen.':'Out in the open, hunters can still get it.')}
function nmSaddle(){if(state!=='name'||!NM||!NM.p.sad)return;petUnsaddle(NM.p);nmModeUI()}
/* set free: asks once more, then lets it go */
function nmFree(){if(state!=='name'||!NM||NM.kind!=='pet')return;if(!NM.free){NM.free=1;uiSnd('click');nmModeUI();return}const p=NM.p,nm=p.nm;nameDone(0);petAsk(p,{free:1});nSnd('ui_select',.4);toast(`${nm} is wild again`)}
/* the nest box: take laid eggs; put a compy egg in; or hear how long the egg has to go */
function nboxTap(p){faceTo(p);
 if(p.eggs>0){const n=p.eggs;if(room('egg')<n){packFull();return}if(netClaim('boxTake',p,{space:room('egg')}))return;p.eggs=0;give('egg',n);nSnd('move_items_inventory',.45);return}
 const e=nboxEgg(p),L=myEggs();
 if(e){if(netClaim('boxPut',p,{egg:e}))return;const n=Math.min(P.inv[e],BOX_MAX-(p.inc|0),petRoom(eggKind(e),p));P.inv[e]-=n;hbSync();updInv();claimDone('boxPut',p,{[e]:-n});return}
 const no=L[0]&&boxNo(p,L[0]);
 if(p.inc){const k=boxKind(p),h=Math.max(1,Math.round(p.it/CYCLE*24)),full=p.it<=0||no==='full';toast(boxTally(p)+(full?'. '+petTally(p.it<=0?k:eggKind(L[0]),p):`, ${h} hour${h>1?'s':''} left`));return}
 if(no==='full'){toast(petTally(eggKind(L[0]),p));return}if(no){toast(EGG_WHY[no]);return}
 toast(eggBad(p,'cmpegg')==='hot'?EGG_WHY.hot:eggBad(p,'cmpegg')?'Only eggs from the snow hatch here':'Bring eggs from a wild nest')}
/* tap/click on a hotbar slot, a backpack item, or the backpack itself */
/* pick up from any slot (backpack or hotbar), then put down on any slot: the two items swap places */
const ivGet=(w,i)=>w==='box'?(BOX?getBox(BOX)[i]:null):(w==='hb'?P.slots:P.bag)[i];
function ivSet(w,i,v){(w==='hb'?P.slots:P.bag)[i]=v}
/* putting things on and taking them off: pick an item, then its worn slot; or pick a worn slot, then an empty
   slot. Anything that doesn't fit that slot says so. The pouch only comes off when it's empty */
function wornMove(k,w,i){const W=P.worn;
 if(w==='worn'&&k.w!=='worn'){const id=ivGet(k.w,k.v),sl=WSLOT[i];if(!id||WEAR[id]!==sl){toast(id&&WEAR[id]?`That goes in the ${WSNAME[WEAR[id]]} slot`:`That can't be worn`);nSnd('no_room',.4);return}
  const old=W[sl];if(old==='pouch'&&P.bag.slice(16).some(x=>x)){toast('Empty the pouch first');nSnd('no_room',.4);return}
  P.inv[id]--;ivSet(k.w,k.v,null);W[sl]=id;if(old){ivSet(k.w,k.v,old);P.inv[old]=(P.inv[old]||0)+1}wornSync();nSnd('move_items_inventory',.45);toast(NAMES[id]+' on');return}
 if(k.w==='worn'&&w!=='worn'){const sl=WSLOT[k.v],id=W[sl];if(!id)return;const tg=ivGet(w,i);
  if(id==='pouch'&&(P.bag.slice(16).some(x=>x)||(w==='bag'&&i>=16))){toast('Empty the pouch first');nSnd('no_room',.4);return}
  if(tg&&WEAR[tg]===sl){P.inv[tg]--;ivSet(w,i,id);P.inv[id]=(P.inv[id]||0)+1;W[sl]=tg;wornSync();nSnd('move_items_inventory',.45);return}
  if(tg&&room(id)<1){packFull();return}W[sl]=null;if(!tg)ivSet(w,i,id);P.inv[id]=(P.inv[id]||0)+1;wornSync();nSnd('move_items_inventory',.45);toast(NAMES[id]+' off');return}}
function bagTap(el,mode,drag=false){if(!el)return;const w=el.dataset.iv;if(w!=='hb'&&w!=='bag'&&w!=='box'&&w!=='worn')return;const i=+el.dataset.i||0;
 if(ivPick&&isPack(ivPick.w)&&(w!==ivPick.w||i!==ivPick.v)){
  // Taps switch recipe materials. An intentional drag can still rearrange the bag.
  // After some of a stack went in the tray, an empty slot still takes the rest of it. A full one is picked instead.
  if(ivPick.carry){
   if(w!=='worn'&&!ivGet(w,i))ivPick={w:ivPick.w,v:ivPick.v};
   else{ivPick=null;renderBag()}}
  else if(!drag&&!BOX&&isPack(w)){
   const cost=trayRecipe()?.c,needed=k=>cost?.[k]||(k==='alog'&&cost?.log);
   if(needed(ivGet(ivPick.w,ivPick.v))&&needed(ivGet(w,i))&&ivGet(ivPick.w,ivPick.v)!==ivGet(w,i))ivPick=null}}
 if(ivPick?.w==='ingredient'){if(isPack(w))putTray(ivGet(w,i),ivPick.v,{w,v:i,mode});return}
 if(w==='worn'&&!ivPick){if(P.worn&&P.worn[WSLOT[i]]){ivPick={w,v:i};nSnd('ui_click2',.4);renderBag()}return}
 if(ivPick&&(w==='worn'||ivPick.w==='worn')){const k=ivPick;ivPick=null;if(!(k.w===w&&k.v===i)&&k.w!=='box'&&w!=='box')wornMove(k,w,i);hbSync();selectIdx(P.sel);renderBag();return}
 if(w==='hb'&&i===0){if(ivPick){ivPick=null;renderBag()}nSnd('ui_click2',.4);return}
 if(!ivPick){if(ivGet(w,i)){ivPick={w,v:i,mode};nSnd('ui_click2',.4);renderBag()}return}
 const k=ivPick;ivPick=null;if(!(k.w===w&&k.v===i)&&!splitMove(k,w,i,mode)){if(k.w==='box'||w==='box')boxMove(k,w,i);else{const a=ivGet(k.w,k.v),b=ivGet(w,i);
  ivSet(w,i,a);ivSet(k.w,k.v,b);nSnd('move_items_inventory',.45)}}
 if(isPack(k.w)&&isPack(w)&&!ivGet(k.w,k.v))moveTraySource(k,{w,v:i});
 hbSync();
 selectIdx(P.sel);renderBag()}
/* quick move: shift+click (X on a pad) sends a slot's whole stack across in one go: bag to hotbar and hotbar
   to bag; with a basket open, bag or hotbar into the basket (onto a stack of the same thing with room first) and the
   basket back to the bag (then the hotbar). Something you wear goes on if that place is free; a worn thing comes off
   into the bag. Slot 1 (bare hands) stays put */
function quickMove(el){if(!el||(state!=='bag'&&state!=='craft'))return;const w=el.dataset.iv,i=+el.dataset.i||0;if(!w)return;ivPick=null;
 const id=w==='worn'?(P.worn||{})[WSLOT[i]]:w==='box'?(ivGet('box',i)||{}).id:ivGet(w,i);if(!id||id==='hand'){renderBag();return}
 const free=L=>{const s=L==='hb'?1:0,A=L==='hb'?P.slots:P.bag;for(let j=s;j<A.length;j++)if(!A[j])return j;return -1};
 const none=()=>{toast('No free slot');nSnd('no_room',.4);renderBag()};
 if(w==='box'){for(const L of['bag','hb']){const j=free(L);if(j>=0){boxMove({w:'box',v:i},L,j);hbSync();selectIdx(P.sel);renderBag();return}}return none()}
 if(BOX&&w!=='worn'){const B=getBox(BOX);let j=solo(id)?-1:B.findIndex(e=>e&&e.id===id&&e.n<STACK);if(j<0)j=B.findIndex(e=>!e);if(j<0)return none();
  boxMove({w,v:i},'box',j);hbSync();selectIdx(P.sel);renderBag();return}
 if(w==='worn'){const j=free('bag')>=0?free('bag'):-1;if(j<0)return none();wornMove({w,v:i},'bag',j);hbSync();selectIdx(P.sel);renderBag();return}
 if(WEAR[id]&&!(P.worn||{})[WEAR[id]]){wornMove({w,v:i},'worn',WSLOT.indexOf(WEAR[id]));hbSync();selectIdx(P.sel);renderBag();return}
 const to=w==='hb'?'bag':'hb',j=free(to);if(j<0)return none();
 ivSet(to,j,id);ivSet(w,i,null);nSnd('move_items_inventory',.45);hbSync();selectIdx(P.sel);renderBag()}
const BAGQ='#mChar,#rotL,#rotR,#mBox .hs,#mWorn .hs,#mBag .hs,#mCraft button:enabled,#hotbar .hs';
/* menu slots are small: the name of the slot you're on shows just above it. The pad cursor, a mouse over a slot
   and a tap on one all move it; it follows a redraw (same slot by key) and goes when the menu closes. The slot's own
   title moves into data-tip so the browser's tooltip doesn't show as well */
const TIP=(()=>{const d=document.createElement('div');d.id='slotTip';d.setAttribute('aria-hidden','true');document.body.appendChild(d);return d})();let tipKey='',tipTouch=false,tipTimer=0;
const tipQ='.ov.on .hs[title],.ov.on .hs[data-tip],#hotbar .hs';
function slotTip(el){clearTimeout(tipTimer);if(!el||!el.isConnected||!(state==='bag'||state==='craft')||!el.matches(tipQ)){TIP.classList.remove('on');tipKey='';return}
 if(el.title){el.dataset.tip=el.title;el.removeAttribute('title')}const txt=(el.dataset.tip||'').replace(/^Make /,'');
 if(!txt||txt==='Empty'){TIP.classList.remove('on');tipKey='';return}
 tipKey=navKey(el);TIP.textContent=txt+survivalTip(el,txt);TIP.classList.add('on');const r=el.getBoundingClientRect(),w=TIP.offsetWidth;
 TIP.style.left=Math.max(4+w/2,Math.min(innerWidth-4-w/2,r.left+r.width/2))+'px';TIP.style.top=Math.max(TIP.offsetHeight+2,r.top-4)+'px'}
/* after a redraw: the same slot again, if it's still there. A tapped slot only keeps its name while it's selected, so
   nothing else looks selected. At a station a tap uses the item straight away: its name shows for a moment */
function tipRefresh(){if(!tipKey)return;
 const el=[...document.querySelectorAll(tipQ)].find(e=>navKey(e)===tipKey);
 const passing=tipTouch&&el&&el.matches('[data-iv],[data-ingredient]')&&!el.matches('.pk');
 if(passing&&(state==='bag'||el.dataset.ingredient!=null)){slotTip(null);return}
 slotTip(el||null);
 if(passing)tipTimer=setTimeout(()=>slotTip(null),1200)}
addEventListener('pointerover',e=>{if(e.pointerType!=='mouse'||!(state==='bag'||state==='craft'))return;const el=e.target.closest&&e.target.closest('.hs');tipTouch=false;if(el&&el.matches(tipQ))slotTip(el);else if(!(e.target.closest&&e.target.closest('#slotTip')))slotTip(null)});
addEventListener('pointerdown',e=>{if(!(state==='bag'||state==='craft'))return;const el=e.target.closest&&e.target.closest('.hs');if(el&&el.matches(tipQ)){tipTouch=e.pointerType!=='mouse';tipKey=navKey(el);requestAnimationFrame(tipRefresh)}},true);
/* the inventory: the cursor starts on the first basket slot (a basket open) or the first bag slot (nothing to do until
   the panel shows: before that only the hotbar is on screen) */
function bagNav(dx,dy){if(!$('bag').classList.contains('on'))return null;const L=[...document.querySelectorAll(BAGQ)].filter(e=>e.offsetParent);if(!L.length){navPaint(null);return null}
 let el=navCur('bag',L,()=>document.querySelector(BOX?'#mBox .hs':'#mBag .hs'));
 if(dx||dy){const b=navMove(L,el,dx,dy,true);if(b){el=b;uiSnd('click')}}
 navPaint(el);return el}
function pause(){if(state!=='play')return;logEv('paused');state='pause';MSTACK=[];pauseInfo();show('pause')}
function pauseInfo(){
 $('pItems').hidden=!P.testWorld;
 for(const b of $('pause').querySelectorAll('#pSave,[data-go="coop"],[data-go="friends"]'))b.hidden=!!P.testWorld;
 /* where you are, small in the corner: a screenshot of it pins down a spot in this world for a bug report */
 const code=seedText(WSIZE,WSEED,LMV),copy=$('copyWorldSeed');
 copy.hidden=!code;copy.textContent=code+' \u29c9';copy.onclick=()=>clCopy(code,null,copy);
 $('pWhere').textContent=P.testWorld?'Test World (no saves)':`${Math.round(P.x)}, ${Math.round(P.y)}`}
function resume(){if(state!=='pause')return;state='play';show(null)}
/* the raft is an item: launch it onto the water, board it, land, then leave it moored or pack it up (Act) */
/* the raft you can board: the nearest moored one (there can be several) */
const raftProp=()=>{let b=null,bd=1e9;for(const r of RAFTS){if(r.gc&&!gcFull(r))continue;/* a canoe not yet loaded can't be boarded */const d=Math.hypot(r.x-P.x,r.y-P.y);if(d<bd){bd=d;b=r}}return b};
function seaSpot(){for(const o of[0,.6,-.6,1.2,-1.2,1.8,-1.8,2.5,-2.5,PI])for(const r of[.95,1.4]){const a=P.ang+o,x=P.x+Math.cos(a)*r,y=P.y+Math.sin(a)*r;
 if(!land(x,y)&&x>2&&y>2&&x<N-2&&y<N-2&&!land(x+.3,y)&&!land(x-.3,y)&&!land(x,y+.3)&&!land(x,y-.3))return[x,y,a]}return null}
function landSpot(){for(const r of[.9,1.3,1.7])for(let k=0;k<16;k++){const a=P.ang+(k%2?1:-1)*Math.ceil(k/2)*PI/8,x=P.x+Math.cos(a)*r,y=P.y+Math.sin(a)*r;if(canStand(x,y,.25))return[x,y]}return null}
function raftCtx(){if(state!=='play'||!P.alive)return null;if(P.riding)return landSpot()?'Land':null;/* only next to land (dg293) */const rp=raftProp();if(rp&&Math.hypot(rp.x-P.x,rp.y-P.y)<1.7)return'Board';
 if(P.raft&&seaSpot())return'Launch';return null}
/* the interact button (X / F / the context button): pick up what's offered, otherwise the raft */
function interact(){if(state!=='play'||!P.alive||P.cd>0||P.atk>0||P.grab>0||P.skn>0)return;const t=iTarget();if(!t)return;
 if(t.k==='loose'){const p=t.p;grab(()=>pickLoose(p),p);return}
 if(t.k==='drink'){P.ang=t.a;grab(()=>{jrSee('f:water');drinkWater();pSnd('player_drinking');burst(t.x,t.y,'#d8f6ff',7,2,1.4)});return}
 if(t.k==='raftctx'){if(raftCtx()==='Board'){if(!P.raftLock&&!RH)RH={t:0,done:0};return}raftAct();return}
 if(t.k==='bundle'){const p=t.p;grab(()=>takeBundle(p),p);return}
 if(stationBlocked(t.p)){P.cd=.4;return}
 if(t.k==='basket'){if(!BH)BH={p:t.p,t:0,done:0};return}
 if(t.k==='farm'){const f=t.p;faceTo(f);
  if(f.crop==='wheat'&&f.g>=1){grab(()=>{if(room('grain')<1){packFull();return}give('grain',2+(R()<.5?1:0));give('wseed',1+(R()<.6?1:0));feat('harvest');jrSee('p:wheat');f.crop=null;f.g=0;f.t=0;burst(f.x,f.y,'#e0c050',10,6);gatherSnd({k:'bush'})},f);return}
  if(t.bm&&f.crop&&!f.bm&&P.inv.bmeal>0){grab(()=>{if(f.bm||!(P.inv.bmeal>0))return;P.inv.bmeal--;f.bm=1;updInv();burst(f.x,f.y,'#f0ece2',10,4);ftext(f.x,f.y,'Growing faster','#e8f0c8',18);gatherSnd({k:'bush'})},f);return}
   if(!f.crop&&t.sd&&P.inv[t.sd]>0){grab(()=>{if(f.crop||!(P.inv[t.sd]>0))return;P.inv[t.sd]--;f.crop=t.sd==='wseed'?'wheat':'berry';DID().plant=1;f.g=0;updInv();burst(f.x,f.y,'#6a4a2a',6,4);gatherSnd({k:'bush'})},f);return}
  P.cd=.3;return}
 if(t.k==='furnace'||t.k==='rack'||t.k==='lean'||t.k==='trap'||t.k==='dry'||t.k==='rain'||t.k==='seat'||t.k==='cairn'||t.k==='nbox'||t.k==='fwp'||t.k==='bench'||t.k==='fire'){if(!BH)BH={p:t.p,k:t.k,t:0,done:0};return}
 /* meat off a kill: anything still eating it takes that badly */
 /* an egg from a nest: its mother, if she is close, takes that very badly */
 if(t.k==='dismount'){if(!P.holdLock)dismount();return}
 if(t.k==='charge'){if(!P.holdLock)rideCharge();return}
 if(t.k==='calf'){calfFeed(t.d);return}
 if(t.k==='pet'){if(t.feed){petFeed(t.d);return}if(canRide(t.d)){if(!BH)BH={p:t.d,k:'pet',t:0,done:0};return}petTap(t.d);return}
 if(t.k==='lmegg'||t.k==='lmtar'||t.k==='lmtab'){lmUse(t);return}
 if(t.k==='cave'){caveGo();return}
 if(t.k==='gcl'||t.k==='gcld'){gcUse(t);return}
 if(t.k==='hole'){plantHole(t.p);return}
 if(t.k==='imnd'){if(!P.shovel){toast('Something is buried here: dig it up with a shovel');P.cd=.4;return}faceTo(t.p);setTool('shovel');digMound(t.p);return}
 if(t.k==='nest'){const n=t.n,ek=eggOf(n,P.inv,NPID);grab(()=>{if(n.eggs<=0)return;if(room(ek)<1){packFull();return}if(netClaim('egg',n))return;n.eggs--;give(ek,1);nestAlarm(n)},n);return}
 if(t.k==='grass'){const d=t.d;grab(()=>{if(grassCut(d))return;if(room('fiber')<1){packFull();return}d.cutT=now;give('fiber',1);if(d.k==='tall')jrSee('p:tall');gatherSnd({k:'bush'});burst(d.x,d.y,'#8a9a3a',5,4)},d);return}
 if(t.k==='carc'){const c=t.c,job=carcJob(c);
  if(job==='Butcher (needs a knife)'){toast('You need a knife to butcher this. Craft a stone knife.');P.cd=.4;return}
  if(job==='Skin'){if(room('hide')<1){packFull();return}faceTo(c);P.skn=SKN_T;P.sknC=c;P.cd=SKN_T;c.jolt=.3;nSnd('skinning',.55);return}
  if(job==='Take bones'){grab(()=>{if(!(c.bone>0))return;if(room('bone')<1){packFull();return}if(netClaim('bone',c))return;c.bone--;jrHarv(c);if(c.sp.hp>=50)DID().skull=1;c.jolt=.2;give('bone',1);nSnd('pick_up_bone',.5)},c);return}
  const mk=c.k==='leeds'?'fish':'raw';grab(()=>{if(room(mk)<1){packFull();return}if(netClaim('meat',c,{tool:workTool('knife')}))return;jrHarv(c);if(c.meat>=SCRAP){c.meat=Math.max(0,c.meat-1);c.jolt=.2;give(mk,1);knifeWear(c)}for(const o of dinos)if(live(o)&&o.goal==='feed'&&o.tgt===c&&PCHASE[o.k])o.guard=5},c);return}
 /* with an axe in your hand you chop a palm even when it has coconuts (they drop when it falls); bare hands shake it */
 const bp=t.p;faceTo(bp);const chop=bp.k==='tree'||(bp.k==='palm'&&(!(bp.co>0)||axeHeld()));
 if((chop&&!(P.axe||P.baxe||P.iaxe))||(bp.k==='rock'&&!(P.pick||P.bpick||P.ipick))){P.cd=.4;P.atk=.3;swingSnd('fist');needAxe(bp);return}
 if(chop||bp.k==='rock'||WALL[bp.k]){const tl=bp.k==='rock'||bp.k==='stonew'&&(P.pick||P.bpick||P.ipick)?workTool('pick'):bp.ts==='anc'&&fam(held())!=='axe'?(P.baxe?'baxe':P.iaxe?'iaxe':'axe'):workTool('axe');setTool(tl);P.cd=TW[tl][2];P.atk=.3;swingSnd(tl);workHit(bp,chop,tl);return}
 if(bp.k==='palm'&&bp.co>0){shakePalm(bp);return}
 if(bp.k==='bush'||bp.k==='palm'||bp.k==='fire'||bp.k==='torch'){grab(()=>gather(bp),bp);return}
 gather(bp)}
/* launching only puts the raft in the water and landing leaves it moored where you got off; neither carries straight on
   into boarding while the button is still held (P.raftLock waits for it to be let go). Gather (F) boards a moored raft;
   using the raft from the hotbar next to it packs it up */
function raftAct(){const c=raftCtx();if(!c||(c==='Board'&&P.raftLock))return;nSnd(c==='Launch'?'place_raft':'raft_board',.6);
 if(c==='Launch'){const sp=seaSpot();P.raft=Math.max(0,(P.raft|0)-1);addProp({k:'raft',x:sp[0],y:sp[1],ang:sp[2],sh:0,rg:0,ph:0});updInv();P.cd=.3;P.raftLock=1}
 else if(c==='Board'){const rp=raftProp();delProp(rp);P.rideGC=rp.gc?{gc:1,lj:rp.lj,lb:rp.lb,lw:rp.lw}:null;P.x=P.rx=rp.x;P.y=P.ry=rp.y;P.ra=rp.ang||0;P.rvx=P.rvy=0;P.row=0;P.riding=1;P.cd=.3;
   if(!P.rowTip){P.rowTip=1;setTimeout(()=>toast(`${inMode==='pad'?'LT':document.body.classList.contains('touch')?'Row':'Shift'} to row; again to stand and walk the deck`),400)}}
 else{const ls=landSpot();if(!ls)return;const wx=P.rx??P.x,wy=P.ry??P.y;P.riding=0;addProp(Object.assign({k:'raft',x:wx,y:wy,ang:P.ra??P.ang,sh:0,rg:0,ph:0},P.rideGC||{}));P.rideGC=null;P.rx=P.ry=null;P.row=0;P.x=ls[0];P.y=ls[1];P.cd=.3;P.raftLock=1;updInv();if(!P.packTip){P.packTip=1;setTimeout(()=>toast(`Tap ${document.body.classList.contains('touch')?'Use':inMode==='pad'?'X':'F'} to board the raft; hold it to pack the raft up`),400)}}}
function packRaft(){const rp=raftProp();if(!rp)return;if(rp.gc){toast('The Great Canoe is too big to pack up');return}delProp(rp);P.raft=(P.raft|0)+1;nSnd('pickup_raft',.55);toast('Raft packed up');updInv()}
function setRun(v){runOn=v;$('bRun').classList.toggle('on',v)}
function start(test=false,world){
 if(!ready)return;
 if(!BOOT.on&&lateI<LATE.length){BOOT.afterModels(()=>start(test,world));return}
 try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();AC.resume();sndUnlock()}catch(e){AC=null}
 const go=()=>{try{
  if(!fresh)newGame(null,world);
  if(test)setupTestWorld();else{DEATH=NEWDEATH;wsTake(NEWWS)}
  wsApply();PID=DEATH==='perma'?Date.now():0;
  [cam.x,cam.y]=scrF(P);cam.y-=12;camInit=false;
  state='play';show(null);fresh=false;
  if(test){updInv();pause();menuOpen('testItems')}else autoSave();
  BOOT.prepareSpawn()
 }catch(e){
  console.error('World startup failed',e);
  const message='Could not start world. '+String(e.message||e).slice(0,120);
  if(state==='title'){
   fresh=false;
   if(MENU!=='newgame')menuOpen('newgame');
   const note=$('ngNote');note.textContent=message;note.style.display=''
  }else toast(message)
 }};
 if(!fresh)BOOT.loadThen(go);else if(state==='title')go();else{$('dTitle').textContent='Loading…';setTimeout(go,30)}}
/* the fallback for a creature sound with no recording: silent (every sound is a recording) */
function sfx(){}
/* ----
