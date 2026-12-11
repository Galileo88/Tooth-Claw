
/* ===== Cave-wall panels =====
   Every big panel (the menu tablets, Craft and Bag) is painted as a piece of cave wall at its real size, so nothing
   repeats: lumpy rock lit from the top left, cracks with a lit lower lip, damp dark patches, warm mineral staining,
   pale flowstone runs, and an uneven chipped outline. Pixels are chunky like the rest of the art (2 CSS px, or 1 on
   phones on their side), and each panel keeps its own wall from visit to visit. */
(()=>{
 const SEL='.tablet,.box.pn';
 const PAL=[[23,19,15],[34,29,24],[44,39,33],[54,48,41],[64,57,49],[75,67,57],[88,79,67],[104,93,79],[124,111,94]];
 const OUT=[19,15,12];
 const ROUGH=.165;   // how rough every wall is: the spread of light and shade across its face
 const BAYER=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v=>(v+.5)/16);
 const hash=(x,y,s)=>{let h=(x*374761393+y*668265263+s*1442695041)|0;h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967296};
 const vn=(x,y,s)=>{const xi=Math.floor(x),yi=Math.floor(y),xf=x-xi,yf=y-yi,u=xf*xf*(3-2*xf),v=yf*yf*(3-2*yf),
  a=hash(xi,yi,s),b=hash(xi+1,yi,s),c=hash(xi,yi+1,s),d=hash(xi+1,yi+1,s);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v};
 const fbm=(x,y,s,o)=>{let t=0,a=.5,n=0;for(let i=0;i<o;i++){t+=vn(x,y,s+i*31)*a;n+=a;x*=2.03;y*=2.03;a*=.5}return t/n};
 const sm=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
 function paint(cw,ch,seed,unit){
  const q=unit/2;
  // the swells grow and shrink with the panel, so every panel (and every screen) shows about the same amount of rock;
  // the smaller knobs follow half as strongly, so small walls don't turn to noise
  const F=Math.max(.45,Math.min(1.2,Math.sqrt(cw*unit*ch*unit/(1120*620)))),F2=Math.sqrt(F);   // noise is laid out in 2px steps whatever the pixel size, so the rock looks the same on every screen
  // a calm wall: a few broad swells of rock, shaded in flat tones (no grain, no speckle), one or two faint cracks
  const TONES=[[40,35,30],[50,44,38],[58,52,45],[66,59,51],[76,68,59],[90,81,70]];
  const N=cw*ch,Hf=new Float32Array(N),D=new Float32Array(N);
  // outline: long, gentle wander (at most 3px in) and softly knocked-off corners
  const off=(t,s)=>Math.floor(fbm(t*q/26,s,seed+s*7,2)*3.2/q);
  const offT=[],offB=[],offL=[],offR=[];
  for(let x=0;x<cw;x++){offT[x]=off(x,1);offB[x]=off(x,2)}
  for(let y=0;y<ch;y++){offL[y]=off(y,3);offR[y]=off(y,4)}
  const rc=[0,1,2,3].map(i=>Math.round((5+hash(i,seed,9)*4)/q));
  for(let y=0;y<ch;y++)for(let x=0;x<cw;x++){
   let d=Math.min(x-offL[y],cw-1-x-offR[y],y-offT[x],ch-1-y-offB[x]);
   for(const[cx,cy,r]of[[0,0,rc[0]],[cw-1,0,rc[1]],[0,ch-1,rc[2]],[cw-1,ch-1,rc[3]]]){const dx=Math.abs(x-cx),dy=Math.abs(y-cy);if(dx<r&&dy<r)d=Math.min(d,r-Math.hypot(r-dx,r-dy))}
   D[y*cw+x]=d;
   const X=x*q,Y=y*q;
   /* the rock rises from the outline over about 5 CSS px: a narrow chiselled lip rather than a wide bevel, so the
      flat face reaches close to the edge and whatever sits on the panel has clear room around it */
   Hf[y*cw+x]=(fbm(X/(90*F),Y/(70*F),seed,2)*.7+fbm(X/(34*F2),Y/(30*F2),seed+100,2)*.3)*sm(0,2.5/q,d);
  }
  const H=(x,y)=>Hf[Math.max(0,Math.min(ch-1,y))*cw+Math.max(0,Math.min(cw-1,x))];
  const st=Math.max(1,Math.round(2/q));
  // first the rock's light and shade, then its contrast is measured and set to one level, so a small panel (which
  // only shows part of a swell) is as rough as a big one, and phones match desktops
  const B=new Float32Array(N);let sum=0,sum2=0,n=0;
  for(let y=0;y<ch;y++)for(let x=0;x<cw;x++){
   const i=y*cw+x;if(D[i]<1)continue;
   const lit=(H(x+st,y+st)-H(x-st,y-st))*.5;      // swells catch the light on their top-left side (same span, in CSS px, at any pixel size)
   const b=(H(x,y)-.45)*.75+lit*11;B[i]=b;
   if(D[i]>=1+8/q){sum+=b;sum2+=b*b;n++}}
  const mean=n?sum/n:0,sd=n?Math.sqrt(Math.max(1e-6,sum2/n-mean*mean)):1,K=ROUGH/sd;
  const img=new ImageData(cw,ch),P=img.data;
  for(let y=0;y<ch;y++)for(let x=0;x<cw;x++){
   const i=y*cw+x,d=D[i],o=i*4;
   if(d<0){P[o+3]=0;continue}
   let c;
   if(d<1)c=OUT;
   else{
    const X=x*q,Y=y*q;
    let b=.42+(B[i]-mean)*K;
    // the rim: a lit lip top and left, shadow bottom and right
    const top=Math.min(y-offT[x],x-offL[y])<Math.min(ch-1-y-offB[x],cw-1-x-offR[y]);
    if(d<1+2/q)b+=top?.2:-.22;
    let k=Math.round(b*(TONES.length-1));
    // one or two faint cracks, only in a few places
    const mask=fbm(X/80,Y/80,seed+500,2);
    if(mask>.6&&Math.abs(fbm(X/40,Y/40,seed+400,2)-.5)<.006)k-=1;
    c=TONES[Math.max(0,Math.min(TONES.length-1,k))];
   }
   P[o]=c[0];P[o+1]=c[1];P[o+2]=c[2];P[o+3]=255;
  }
  return img;
 }
 const cvs=document.createElement('canvas'),cx=cvs.getContext('2d');
 const cache=new WeakMap();
 /* paints the wall and swaps it in only once the browser has decoded the new picture, so a panel never shows a bare
    or half-loaded frame (the old wall, or the plain frame, stays until then). Returns a promise when it repaints */
 const tok=new WeakMap();
 function dress(el){
  const W=el.offsetWidth,H=el.offsetHeight;if(!W||!H)return null;
  const idx=els.indexOf(el);
  const unit=matchMedia('(max-height:460px) and (orientation:landscape)').matches?1:2;
  const cw=Math.ceil(W/unit),ch=Math.ceil(H/unit),key=cw+'x'+ch+'x'+unit;
  if(cache.get(el)===key)return null;cache.set(el,key);
  cvs.width=cw;cvs.height=ch;cx.putImageData(paint(cw,ch,1009+idx*7919,unit),0,0);
  const url=cvs.toDataURL(),im=new Image(),t={};tok.set(el,t);im.src=url;
  const apply=()=>{if(tok.get(el)!==t)return;
   el.style.borderImage='none';
   el.style.background=`url(${url}) 0 0/${cw*unit}px ${ch*unit}px no-repeat border-box`;
   el.style.imageRendering='pixelated'};
  return(im.decode?im.decode():Promise.resolve()).then(apply,apply);
 }
 const els=[...document.querySelectorAll(SEL)];
 /* a menu opening for the first time (or at a new size): paint its walls straight away and keep the menu invisible
    until they are on, instead of showing a bare panel for a frame or two. null when every wall is already painted */
 window.wallReady=root=>{const ps=els.filter(e=>root.contains(e)).map(e=>dress(e)).filter(Boolean);return ps.length?Promise.all(ps):null};
 let raf=0;const queue=()=>{if(!raf)raf=requestAnimationFrame(()=>{raf=0;els.forEach(e=>dress(e))})};
 if(window.ResizeObserver){const ro=new ResizeObserver(queue);els.forEach(e=>ro.observe(e))}
 addEventListener('resize',queue);
 /* warm-up, while the game loads: phones decode an image the first time it is drawn and show a blank frame meanwhile,
    which made every panel flicker the first time it opened. So every picture the menus use (stone frames, buttons,
    slots, and later the item icons) is decoded up front and kept, and every menu's wall is painted ahead of time
    (each hidden menu is laid out invisibly for a moment to measure it). */
 const WARM=window.__warm=[];const seen=new Set();
 window.warmImgs=urls=>{for(const u of urls){if(!u||seen.has(u))continue;seen.add(u);const i=new Image();i.src=u;WARM.push(i);if(i.decode)i.decode().catch(()=>{})}};
 const cssUrls=()=>{const out=[];const walk=rs=>{for(const r of rs){if(r.cssRules)walk(r.cssRules);const t=r.cssText||'';if(t.includes('data:image'))for(const m of t.matchAll(/url\("?(data:image\/[^")]+)"?\)/g))out.push(m[1])}};
  for(const sh of document.styleSheets){try{walk(sh.cssRules)}catch(e){}}return out};
 window.warmMenus=()=>{for(const ov of document.querySelectorAll('.ov:not(.on)')){if(!els.some(e=>ov.contains(e)))continue;ov.classList.add('warm');window.wallReady(ov);ov.classList.remove('warm')}};
 setTimeout(()=>{warmImgs(cssUrls());warmMenus()},50);
 /* the menu showing when the page loads gets the same treatment */
 {const t=document.querySelector('.ov.on'),w=t&&window.wallReady(t);if(w){t.classList.add('veil');const d=()=>t.classList.remove('veil');w.then(d,d);setTimeout(d,800)}}
 queue();
})();
