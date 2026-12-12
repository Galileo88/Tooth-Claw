/* ===== The journal =====
   A tab on the map screen: a stretch of cave wall, full screen, with an entry for everything on the islands (creatures,
   plants, foods, materials and landmarks). An entry fills in the first time you see the thing (or get it, for things
   you carry); what you've seen is kept with the world (P.jr, a flat list of ids). Each picture is drawn from the game's
   own model or icon, painted in ochre like the achievements. */
const BION={1:'beaches',2:'plains',3:'jungle',4:'swamps',5:'pine forest',6:'badlands',7:'rocky highlands',8:'volcanic fields',9:'snowfields',10:'tundra',11:'frozen lakes',15:'tall grass'};
const JRG=[['cre','Creatures'],['plant','Plants'],['food','Food'],['mat','Materials'],['land','Places']];
const JRE=[];
/* creatures: k, name, words; danger/strength/where/gives come from the game's own numbers */
[['compy','Compsognathus','A tiny dinosaur, about the size of a chicken. Compys live in groups and eat leftover meat and eggs. They run away from you. Hatch a compy egg in a nest box to get a pet compy!'],
 ['raptor','Raptor','A fast hunter that lives in a pack. If one chases you, the others come too.'],
 ['imperobator','Imperobator','A raptor that lives in the snow. It hunts in packs.'],
 ['terrorbird','Terror bird',"A tall bird that can't fly. It has a big hooked beak and runs very fast."],
 ['saber','Sabre-toothed cat','A big cat with long, sharp teeth. It lives where it is cold.'],
 ['rex','Tyrannosaurus rex','The biggest hunter on the island. It hunts alone. Stay away if you can!'],
 ['spino','Spinosaurus','A giant with a big sail on its back. It catches fish in rivers and swamps, but it hunts on land too.'],
 ['trike','Triceratops','A plant eater with three horns. It lives in a herd and charges if you get too close.'],
 ['pachyrhino','Pachyrhinosaurus','A plant eater with a thick, bumpy nose. It lives in the cold and charges if it gets scared.'],
 ['stego','Stegosaurus','A slow plant eater with plates on its back. It swings its spiky tail if you get too close.'],
 ['pachy','Pachycephalosaurus','A plant eater with a hard, round head. It head-butts anything that bothers it.'],
 ['para','Parasaurolophus','A gentle plant eater with a long crest on its head. It honks and runs away when scared.'],
 ['bronto','Brachiosaurus','The biggest animal on the islands. It is gentle, but it stomps if you make it angry.'],
 ['mammoth','Woolly mammoth','A huge, hairy elephant that lives in the snow. It is calm unless you corner it.'],
 ['aurochs','Aurochs','Wild cows. The bulls charge to keep the herd safe.'],
 ['santuccimeryx','Santuccimeryx','A small, shy deer. It runs away fast.'],
 ['quetz','Quetzalcoatlus','A huge flying reptile. It walks on the ground looking for small animals to eat.'],
 ['ptero','Pterodactyl','Small flying reptiles that nest on high rocks. They dive at you if you go near their eggs.'],
 ['elasmo','Elasmosaurus','A sea reptile with a very long neck. It leaves you alone unless you bother it.'],
 ['krono','Kronosaurus','A huge hunter of the sea. Be careful in deep water!'],
 ['archelon','Archelon',"A giant sea turtle. It is slow and won't hurt you."]].forEach(([k,n,d])=>JRE.push({id:'c:'+k,g:'cre',k,n,d,src:{md:k}}));
[['rex','Apex T-rex','The oldest and biggest T-rex. It is dark and covered in scars. There is only one.'],
 ['spino','Apex spinosaurus','The biggest spinosaurus, with a black and red sail. There is only one.'],
 ['quetz','Great quetzalcoatlus','The giant flying reptile that rules the Screaming Rocks. Its crest is blood red.']].forEach(([k,n,d])=>JRE.push({id:'ca:'+k,g:'cre',k,n,d,apex:1,src:{md:k,apex:1}}));
/* plants */
[['tree','Broadleaf tree','Chop it for logs. When it falls, you also get sticks and tree seeds.',['tree'],'log,wood,tseed'],
 ['pine','Pine','A tall tree that stays green all year. Chop it for logs.',['pine'],'log,wood,tseed'],
 ['cyp','Swamp cypress','A tree that grows in swamps, with its roots in the water.',['cyp'],'log,wood,tseed'],
 ['palm','Palm','Shake it for coconuts, or chop it for logs.',['palm'],'coco,log,wood'],
 ['dead','Dead tree','A bare, grey tree. It still gives good wood.',['dead'],'log,wood,tseed'],
 ['spine','Snow pine','A pine tree that grows in the snow.',['spine'],'log,wood,tseed'],
 ['bush','Berry bush','Pick its berries. Cut it with a sickle to get even more.',['bush'],'berry,fiber,bseed'],
 ['tall','Tall grass','Long grass you can cut for fiber. Animals hide in it, and so can you!',null,'fiber'],
 ['wheat','Wheat','Plant wheat seeds in dug-up ground. When it grows, cut it for grain.',null,'grain,wseed'],
 ['reed','Reeds','Tall plants that grow in swamps.',null,''],['cattail','Cattails','Plants that grow at the edge of lakes and ponds.',null,''],
 ['lily','Lily pads','Flat leaves that float on lakes and ponds.',null,''],['fern','Ferns','Leafy plants that grow under the trees.',null,''],
 ['flower','Wildflowers','Pretty flowers on the plains.',null,'']].forEach(([k,n,d,pk,gv])=>JRE.push({id:'p:'+k,g:'plant',k,n,d,gives:gv,src:pk?{md:pk[0]}:k==='wheat'?{ico:'grain'}:{spr:k}}));
/* foods: health and stamina come from the eating table in 11 */
const JFOOD={berry:[10,0],coco:[6,20],meat:[32,0],raw:[4,0],egg:[6,6],cegg:[20,12],fish:[3,0],cfish:[24,4],jerky:[42,10],dfish:[32,12],flatbread:[22,15],broth:[26,30],fbroth:[24,30]};
[['berry','Picked from berry bushes.'],['coco','Shaken from palm trees.'],['raw','Cut from an animal. Cook it first!'],['meat','Raw meat cooked on a fire.'],
 ['egg','Found in nests.'],['cegg','An egg cooked on a fire.'],['cmpegg','Put it in a nest box and it hatches into a pet compy.'],['fish','Catch it with a spear or a fish trap.'],
 ['cfish','Fish cooked on a fire.'],['jerky','Meat dried on a drying rack. It lasts a long time.'],['dfish','Fish dried on a drying rack.'],
 ['grain','Cut from wheat.'],['flatbread','Grain cooked on a fire.'],['broth','Meat and water cooked together. It warms you up.'],
 ['fbroth','Fish and water cooked together. It warms you up.'],['water','Get it from lakes, streams or a rain catcher. Carry it in a waterskin.']]
 .forEach(([k,d])=>JRE.push({id:'f:'+k,g:'food',k,n:NAMES[k],d,src:{ico:k}}));
/* materials */
[['wood','Found on the ground in the woods, and from fallen trees.'],['log','Chopped from trees.'],['stone','Picked up from the ground, or broken off big rocks with a pick.'],
 ['rock','A big rock. Hit it with a pick to get stone.','boulder'],['fiber','Cut from tall grass and berry bushes.'],['cord','Made by twisting fiber together.'],
 ['leather','Skin from an animal, dried on a tanning rack.'],['fur','Furry skin from mammoths, sabre-tooths, aurochs and santuccimeryx.'],
 ['bone','Taken from an animal after the meat is gone.'],['bmeal','Crushed bone. It helps crops grow faster.'],
 ['bseed','Plant it to grow a berry bush.'],['wseed','Plant it in dug-up ground to grow wheat.'],['tseed','Plant it to grow a tree.']]
 .forEach(([k,d,b])=>JRE.push({id:'m:'+k,g:'mat',k,n:b?'Boulder':NAMES[k],d,gives:b?'stone':'',src:b?{md:'rock'}:{ico:k}}));
/* landmarks */
[['skel','The bones of a giant dinosaur that died long ago.','lmskel'],
 ['rook','High rocks where flying reptiles nest. A giant one rules here, and the small ones guard their eggs.','lmrook'],
 ['spring','Hot water with a geyser. The shallow water heals you, but deep water burns!',null],
 ['look','A tall rock covered in vines. Climb to the top to see far away.','lmlook'],
 ['tar','A pool of sticky black tar. Animals that walk in get stuck.','lmtar'],
 ['tusk','Old mammoth bones and tusks lying in the snow.','lmtusk']]
 .forEach(([k,d,m])=>JRE.push({id:'l:'+k,g:'land',k,n:LMT[k].what,d,src:m?{md:m}:{pool:1}}));
/* how each one treats you, as the game plays it (PCHASE hunters, herd animals that defend themselves, the timid) */
const JTEMP={compy:'Runs away from you',raptor:'Hunts you when hungry or if you get close',imperobator:'Hunts you when hungry or if you get close',
 terrorbird:'Hunts you when hungry. Hide under trees!',saber:'Hunts you when hungry or if you get close',rex:'Hunts you when hungry, and guards its home',
 spino:'Hunts you when hungry or if you get close',ptero:'Dives at you when hungry or near its eggs',krono:'Hunts swimmers in deep water',
 quetz:'Leaves you alone unless you attack it',para:'Harmless. It runs away',santuccimeryx:'Harmless. It runs away',archelon:'Harmless'};
const JRI={};JRE.forEach((e,i)=>{e.i=i;JRI[e.id]=e});

/* ---------- what you have seen ---------- */
const jrHas=id=>!!(P&&P.jr&&P.jr.includes(id));
function jrSee(id,x,y){if(!P||!JRI[id]||state==='title')return;if(!P.jr)P.jr=[];if(P.jr.includes(id))return;P.jr.push(id);jrDirty=1;JRN++;
 const e=JRI[id];if(e.g==='cre'||e.g==='land')ftext(x??P.x,(y??P.y)-.4,'Journal: '+e.n,'#e8d2a8',26)}
let JRN=0,jrT=0;
function jrTick(dt){if(!P||!P.alive||state==='title')return;if((jrT+=dt)<.5)return;jrT=0;
 for(const d of dinos){if(!live(d)||Math.abs(d.x-P.x)>13||Math.abs(d.y-P.y)>11)continue;if(JRI['c:'+d.k])jrSee('c:'+d.k,d.x,d.y);if(d.apex&&JRI['ca:'+d.k])jrSee('ca:'+d.k,d.x,d.y)}
 const NB=near(P.x,P.y);
 for(const p of NB.p){if(Math.abs(p.x-P.x)>9||Math.abs(p.y-P.y)>8)continue;const k=p.k;
  if(k==='tree')jrSee('p:'+(p.ts||'tree'));else if(k==='palm'||k==='bush')jrSee('p:'+k);else if(k==='rock')jrSee('m:rock');
  else if(k==='stick')jrSee('m:wood');else if(k==='stones')jrSee('m:stone');else if(k==='dlog')jrSee('m:log');else if(k==='farm'&&p.crop==='wheat')jrSee('p:wheat')}
 for(const d of NB.d){if(Math.abs(d.x-P.x)>7||Math.abs(d.y-P.y)>6)continue;if(d.k==='tall'||d.k==='cattail'||d.k==='lily')jrSee('p:'+d.k)}
 /* the small decorations (ferns, reeds, flowers): seen when you walk through the ground where they grow */
 const b=tile(Math.floor(P.x),Math.floor(P.y));if(b===2)jrSee('p:flower');else if(b===3||b===5)jrSee('p:fern');else if(b===4)jrSee('p:reed');
 for(const id of(P.lmF||[])){const L=LMS.find(l=>l.id===id);if(L)jrSee('l:'+L.t)}
 for(const k in P.inv)if(P.inv[k]>0){if(JRI['f:'+k])jrSee('f:'+k);else if(JRI['m:'+k])jrSee('m:'+k)}}

/* ---------- the pictures ---------- */
const JRA={};
const icoImg=k=>{const I=ICO[k];if(!I)return null;if(!I.im){I.im=new Image();I.im.src=I.u}return I.im};
/* painted on the rock exactly like the achievement paintings: a flat side-on outline in one pigment (red ochre for
   creatures, materials and places, yellow ochre for plants and food, white clay for the apex animals), with rough
   edges and worn, uneven colour. Things not yet seen have no picture */
function jrMask(e,W,H){const s=e.src,M=new Uint8Array(W*H);
 if(s.md&&!s.pool){let k=s.md;const sp=SP[k],top=sp&&sp.fly?1:sp&&sp.aq?2:0,fi=top?(sp.fly?8:2):sp?10:0,w=W-6,h=H-6;
  const S=ftSil(k,fi,top,w,h);if(!S)return null;for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(S[y*w+x])M[(y+3)*W+x+3]=1;return M}
 const cv=mkC(W,H),g=cv.getContext('2d');g.imageSmoothingEnabled=false;
 if(s.pool){g.fillStyle='#fff';g.beginPath();g.ellipse(W/2,H*.68,W*.36,H*.16,0,0,TAU);g.fill();g.strokeStyle='#fff';g.lineWidth=2;g.lineCap='round';
  for(const ox of[-.45,-.1,.25,.55]){g.beginPath();for(let i=0;i<=14;i++)g.lineTo(W/2+ox*W*.36+Math.sin(i*.7+ox*5)*3,H*.6-i*H*.032);g.stroke()}}
 else{let im=null;if(s.ico)im=icoImg(s.ico);else if(s.spr&&SPR[s.spr]){const f=SPR[s.spr];im=Array.isArray(f)?Array.isArray(f[0])?f[0][0]:f[0]:f}
  if(!im||!im.width||(im.complete===false))return null;const sc=Math.max(1,Math.min(W>80?3:2,Math.floor(Math.min((W-6)/im.width,(H-6)/im.height)))),w=im.width*sc,h=im.height*sc;g.drawImage(im,(W-w)>>1,(H-h)>>1,w,h)}
 const d=g.getImageData(0,0,W,H).data;for(let i=0;i<W*H;i++)if(d[i*4+3]>100)M[i]=1;return M}
function jrArt(e,W,H,seen=true){if(!seen)return'';const key=e.id+'|'+W;if(JRA[key])return JRA[key];const M=jrMask(e,W,H);if(!M)return'';
 const col=e.apex?FTC.w:e.g==='plant'||e.g==='food'?FTC.y:FTC.r,sd=e.i*13+5,M2=M.slice();
 for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){const i=y*W+x,v=M[i],nb=M[i-1]+M[i+1]+M[i-W]+M[i+W],h=fHash(x,y,sd);if(!v&&nb&&h>.8)M2[i]=1;else if(v&&nb<4&&h<.16)M2[i]=0}
 const cv=mkC(W,H),g=cv.getContext('2d'),im=g.createImageData(W,H),O=im.data;
 for(let i=0;i<W*H;i++){if(!M2[i])continue;const x=i%W,y=(i/W)|0,w=.84+fHash(x>>1,y>>1,sd+5)*.24,o=i*4;let a=.72+fHash(x,y,sd+9)*.26;if(fHash(x,y,sd+13)>.94)a*=.35;
  O[o]=col[0]*w;O[o+1]=col[1]*w;O[o+2]=col[2]*w;O[o+3]=a*255}
 g.putImageData(im,0,0);return JRA[key]=cv.toDataURL()}

/* ---------- the hide: a tanned skin stretched out, filling the screen (behind the map) ---------- */
let JRH={w:0,h:0,u:''};
function jrHide(){const sw=Math.ceil(innerWidth/3),sh=Math.ceil(innerHeight/3);if(JRH.w===sw&&JRH.h===sh)return JRH.u;
 /* tanned leather filling the whole screen: soft mottling, edges a little darker */
 const cv=mkC(sw,sh),g=cv.getContext('2d'),im=g.createImageData(sw,sh),O=im.data;
 const vn=(x,y,s)=>{const xi=Math.floor(x),yi=Math.floor(y),xf=x-xi,yf=y-yi,h=(a,b)=>fHash(a,b,s),u=xf*xf*(3-2*xf),v=yf*yf*(3-2*yf);return(h(xi,yi)*(1-u)+h(xi+1,yi)*u)*(1-v)+(h(xi,yi+1)*(1-u)+h(xi+1,yi+1)*u)*v};
 for(let y=0;y<sh;y++)for(let x=0;x<sw;x++){const o=(y*sw+x)*4,n=vn(x*.05,y*.05,77)*.5+vn(x*.13,y*.13,78)*.3+vn(x*.4,y*.4,79)*.2,
   ex=Math.min(x,sw-1-x)/(sw*.5),ey=Math.min(y,sh-1-y)/(sh*.5),e=Math.min(1,Math.min(ex,ey)*3.2),v=(.8+.2*e)*(.82+n*.3);
  O[o]=196*v;O[o+1]=158*v;O[o+2]=112*v;O[o+3]=255}
 g.putImageData(im,0,0);JRH={w:sw,h:sh,u:cv.toDataURL()};return JRH.u}

/* the map drawn onto the hide: unexplored ground is bare leather (the fog cuts it away), water is a thin blue-grey
   wash, land keeps its colours warmed a little towards the leather */
let MBH=null,MBHsrc=null;
/* the edge of the world drawn as the map's border: a hand-drawn double ink line just outside it, so the map plainly ends there */
function mapBorder(g,ox,oy,Z,F){const pts=[[0,0],[N,0],[N,N],[0,N],[0,0]];
 for(const[w,inset,al]of[[3,-12,.85],[1.5,-5,.55]]){g.strokeStyle=`rgba(62,38,22,${al})`;g.lineWidth=w*F;g.lineJoin='round';g.beginPath();
  for(let s=0;s<4;s++){const[a,b]=[pts[s],pts[s+1]];for(let t=0;t<=40;t++){const u=t/40,x=a[0]+(b[0]-a[0])*u,y=a[1]+(b[1]-a[1])*u,
   nx=a[1]===b[1]?0:(a[0]===0?1:-1),ny=a[0]===b[0]?0:(a[1]===0?1:-1),wob=(fHash(s*41+t,7,3)-.5)*1.4*F,X=ox+x*Z+nx*(inset*F+wob),Y=oy+y*Z+ny*(inset*F+wob);
   if(s===0&&t===0)g.moveTo(X,Y);else g.lineTo(X,Y)}}g.stroke()}}
function mapHideImg(){if(MBH&&MBHsrc===mb)return MBH;const c=mkC(N,N),g=c.getContext('2d');g.drawImage(mb,0,0);const im=g.getImageData(0,0,N,N),D=im.data;
 for(let k=0;k<D.length;k+=4){const r=D[k],gg=D[k+1],b=D[k+2];if(D[k+3]<10)continue;
  if(b-r>40){D[k]=58+r*.12;D[k+1]=84+gg*.12;D[k+2]=96+b*.14;D[k+3]=120}
  else{D[k]=r*.78+150*.22;D[k+1]=gg*.78+110*.22;D[k+2]=b*.78+70*.22;D[k+3]=235}}
 g.putImageData(im,0,0);MBH=c;MBHsrc=mb;return c}
/* ---------- the journal tab ---------- */
let jrDirty=1,jrCat='cre',jrSel=null,mapTab='map';
const jrList=()=>JRE.filter(e=>e.g===jrCat);
const BAR=(n,t)=>`<span class="jb" title="${t}">${'<i class="on"></i>'.repeat(n)}${'<i></i>'.repeat(5-n)}</span>`;
function jrPage(e){if(!e)return'';if(!jrHas(e.id))return`<div class="jart jq">?</div><h3>Not seen yet</h3><p class="jd">Keep exploring to find it!</p>`;
 let rows='';const it=k=>NAMES[k]||k,uses=k=>REC.filter(r=>r.c&&r.c[k]).map(r=>r.n);
 if(e.g==='cre'){const s=SP[e.k],mul=e.apex?2.2:1,hp=s.hp*mul,dm=s.dmg*(e.apex?1.7:1),dng=dm<=0?0:dm<=5?1:dm<=10?2:dm<=16?3:dm<=24?4:5,str=hp<=5?1:hp<=20?2:hp<=40?3:hp<=80?4:5;
  const tmp=e.apex?(e.k==='quetz'?'Attacks anyone near the Screaming Rocks':'Hunts you when hungry or if you get close'):JTEMP[e.k]||'Fights back if you attack it';
  const where=e.k==='quetz'&&e.apex?'The Screaming Rocks':s.aq?'The open sea':s.fly?(e.k==='ptero'?'High rocks and the Screaming Rocks':'Open country'):(s.bio||[]).map(b=>BION[b]).filter(Boolean).join(', ');
  const hide=Math.max(1,Math.min(6,Math.round(s.meat*.5))),bone=Math.max(1,Math.min(5,Math.round(s.meat*.4))),fur=FURRY[e.k];
  rows+=`<div class="jr"><b>Danger</b>${BAR(dng,'Danger')}<span>${tmp}</span></div><div class="jr"><b>Strength</b>${BAR(str,'Strength')}<span>${hp>=80?'Very hard to beat':hp>=40?'Tough':hp>=15?'Takes a few hits':'Easy to beat'}</span></div>`;
  rows+=`<div class="jr"><b>Lives in</b><span>${where||'Here and there'}</span></div><div class="jr"><b>Gives</b><span>Raw meat ×${s.meat*2}, ${fur?'fur':'leather'} ×${hide}, bones ×${bone}</span></div>`}
 else if(e.g==='food'){const F=JFOOD[e.k];if(F)rows+=`<div class="jr"><b>Eat it</b><span>${F[0]?'+'+F[0]+' health':''}${F[1]?(F[0]?', ':'')+'+'+F[1]+' stamina':''}</span></div>`;
  const r=REC.find(r=>r.id===e.k);if(r&&r.c)rows+=`<div class="jr"><b>Made from</b><span>${Object.entries(r.c).map(([k,n])=>it(k)+' ×'+n).join(', ')}</span></div>`;
  const u=uses(e.k);if(u.length)rows+=`<div class="jr"><b>Used for</b><span>${u.join(', ')}</span></div>`}
 else if(e.g==='mat'){const r=REC.find(r=>r.id===e.k);if(r&&r.c)rows+=`<div class="jr"><b>Made from</b><span>${Object.entries(r.c).map(([k,n])=>it(k)+' ×'+n).join(', ')}</span></div>`;
  if(e.gives)rows+=`<div class="jr"><b>Gives</b><span>${e.gives.split(',').map(it).join(', ')}</span></div>`;const u=uses(e.k);if(u.length)rows+=`<div class="jr"><b>Used for</b><span>${u.join(', ')}</span></div>`}
 else if(e.g==='plant'){const B=[];for(const b in PD)if(PD[b].some(([k])=>k===e.k))B.push(BION[b]);if(e.k==='tree'||e.k==='bush')B.push('tall grass');
  if(B.length)rows+=`<div class="jr"><b>Grows in</b><span>${[...new Set(B)].join(', ')}</span></div>`;if(e.gives)rows+=`<div class="jr"><b>Gives</b><span>${e.gives.split(',').map(it).join(', ')}</span></div>`}
 else if(e.g==='land'){const L=LMS.filter(l=>l.t===e.k&&(P.lmF||[]).includes(l.id));if(L.length)rows+=`<div class="jr"><b>Found</b><span>${L.map(l=>l.nm).join(', ')}</span></div>`}
 return`<div class="jart${e.apex?' apex':''}"><img src="${jrArt(e,160,112)}" alt=""></div><h3>${e.n}</h3><p class="jd">${e.d}</p>${rows}`}
function jrRender(){if(!jrDirty)return;jrDirty=0;const L=jrList();if(!jrSel||JRI[jrSel].g!==jrCat)jrSel=L[0].id;
 $('jrCats').innerHTML=JRG.map(([g,t])=>{const all=JRE.filter(e=>e.g===g),n=all.filter(e=>jrHas(e.id)).length;return`<button class="jc${g===jrCat?' on':''}" data-jc="${g}">${t}<small>${n}/${all.length}</small></button>`}).join('');
 $('jrGrid').innerHTML=L.map(e=>{const s=jrHas(e.id);return`<button class="jg${s?'':' un'}${e.id===jrSel?' on':''}" data-je="${e.id}" title="${s?e.n:'Not yet seen'}">${s?`<img src="${jrArt(e,72,52)}" alt="">`:'<b class="jq">?</b>'}<span>${s?e.n:''}</span></button>`}).join('');
 $('jrPage').innerHTML=jrPage(JRI[jrSel]);jrFit();const sn=JRE.filter(e=>jrHas(e.id)).length;$('jrN').textContent=sn+' of '+JRE.length+' seen'}
/* size the grid's paintings so the whole category fits without scrolling: try every column count, keep the largest */
function jrFit(){const G=$('jrGrid'),n=jrList().length,W=G.clientWidth,H=G.clientHeight;if(!W||!H)return;let best=36;
 for(let c=1;c<=n;c++){const r=Math.ceil(n/c),cw=W/c-10,ch=H/r-24,w=Math.min(cw,ch*72/52);if(w>best)best=w}
 best=Math.max(36,Math.min(216,Math.floor(best/18)*18));G.style.setProperty('--jw',best+'px');G.style.setProperty('--jc',Math.max(1,Math.floor(W/(best+10))))}
addEventListener('resize',()=>{if(state!=='map')return;if(mapTab==='journal')jrFit();else{$('mapov').style.backgroundImage=`url(${jrHide()})`;drawBigMap()}});
function jrPick(id){if(!JRI[id])return;jrSel=id;jrDirty=1;jrRender()}
function jrStepCat(d){const i=JRG.findIndex(g=>g[0]===jrCat);jrCat=JRG[(i+d+JRG.length)%JRG.length][0];jrSel=null;jrDirty=1;nSnd('ui_switch_tabs',.4);jrRender()}
function jrMove(dx,dy){const L=jrList(),i=L.findIndex(e=>e.id===jrSel),g=$('jrGrid'),first=g.querySelector('.jg');if(!first)return;
 const cols=Math.max(1,Math.round(g.clientWidth/first.offsetWidth)),j=Math.max(0,Math.min(L.length-1,i+dx+dy*cols));if(j!==i){jrPick(L[j].id);const b=g.querySelector('.jg.on');if(b)b.scrollIntoView({block:'nearest'})}}
function setMapTab(t){mapTab=t;const ov=$('mapov');ov.classList.toggle('jrn',t==='journal');for(const b of document.querySelectorAll('#mTabs .tab'))b.classList.toggle('on',b.dataset.mt===t);
 if(t==='journal'){jrDirty=1;jrRender();if(window.wallReady)wallReady($('jrnl'));requestAnimationFrame(jrFit)}else{$('mapov').style.backgroundImage=`url(${jrHide()})`;MBH=null;mapStats();drawBigMap()}}
function mapTabStep(){nSnd('ui_switch_tabs',.4);setMapTab(mapTab==='map'?'journal':'map')}
