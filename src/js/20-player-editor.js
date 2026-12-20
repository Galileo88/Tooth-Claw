------ shared character editor ---------- */
let EDIT=null;
const editor=$('character'),editCv=$('editSprite');
$('mChar').addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();e.stopPropagation();editOpen()}});
const editLabels={tone:'Skin tone',hairTint:'Hair color',clothTint:'Clothing color'};
function editRefresh(){
 const s=EDIT.style;
 for(const b of editor.querySelectorAll('[data-look]'))b.setAttribute('aria-pressed',b.dataset.look===s.look);
 for(const k of CHAR_KEYS){
  $('label-'+k).textContent=CHAR_COLORS[k][s[k]][0];
  for(const b of editor.querySelectorAll('[data-color="'+k+'"]'))b.setAttribute('aria-pressed',+b.dataset.index===s[k])}
 EDIT.cache.clear();editPaint()}
function editPaint(){
 const {style:s,turn:i,cache}=EDIT;
 let b=cache.get(i);
 if(!b){
  b=charBake(s,[d=>humanM('idle',i%8,8,'fist',d)],[PI/4+i*TAU/32]);
  cache.set(i,b)}
 const g=editCv.getContext('2d');g.clearRect(0,0,44,44);
 g.fillStyle='#170f0b80';g.fillRect(14,36,16,2);g.fillRect(17,38,10,1);
 g.drawImage(b.img,22-b.ax,37-b.ay)}
function editTurn(d){EDIT.turn=(EDIT.turn+d%32+32)%32;EDIT.next=performance.now()+3500;editPaint()}
function editAnimate(t){
 if(!EDIT)return;
 if(!EDIT.drag&&t>=EDIT.next&&!EDIT.still){EDIT.turn=(EDIT.turn+1)%32;EDIT.next=t+180;editPaint()}
 EDIT.raf=requestAnimationFrame(editAnimate)}
function editOpen(){
 if(EDIT)return;
 const playing=state!=='title'&&MENU!=='newgame'&&!!P;
 EDIT={style:charStyle(playing?P:MY_STYLE),playing,turn:0,cache:new Map(),
  next:performance.now()+1150,still:matchMedia('(prefers-reduced-motion: reduce)').matches};
 $('editColors').innerHTML=CHAR_KEYS.map(k=>'<div class="editLabel">'+editLabels[k]+'<span id="label-'+k+'"></span></div><div class="swatches">'+
  CHAR_COLORS[k].map(([name,color],i)=>'<button data-color="'+k+'" data-index="'+i+'" style="--dye:'+color+'" aria-label="'+editLabels[k]+', '+name+'" title="'+name+'"></button>').join('')+'</div>').join('');
 editRefresh();editor.showModal();editor.querySelector('[data-look][aria-pressed=true]').focus();
 EDIT.raf=requestAnimationFrame(editAnimate)}
function editClose(apply){
 if(!EDIT)return;
 if(apply){
  MY_STYLE=charStyle(EDIT.style);styleChosen=true;NG.look=MY_STYLE.look;
  try{localStorage.setItem('tcCharacter',JSON.stringify(MY_STYLE));localStorage.setItem('dinoIsleLook',MY_STYLE.look)}catch(e){}
  if(EDIT.playing){
   Object.assign(P,MY_STYLE);PORT=null;
   if(state==='bag')drawPort();
   if(NET.role==='guest'&&NET.hc)NET.hc.send({t:'me',s:netMe()})}}
 cancelAnimationFrame(EDIT.raf);EDIT=null;editor.close()}
function editNav(dx,dy){
 const buttons=[...editor.querySelectorAll('button')],cur=document.activeElement;
 // The turn buttons sit below the sprite, far from the top rows of options.
 const enterTurns=dx<0&&cur?.closest('.editOptions')&&cur===cur.parentElement.querySelector('button');
 const next=enterTurns?editor.querySelector('[data-turn="1"]'):buttons.includes(cur)?navStep(buttons,cur,dx,dy,true):buttons[0];
 if(next){next.focus();uiSnd('click')}}
document.addEventListener('click',e=>{if(e.target.closest('[data-character]'))editOpen()});
editor.addEventListener('cancel',e=>{e.preventDefault();editClose(false)});
editor.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b||!EDIT)return;
 const d=b.dataset,s=EDIT.style;
 if(b.id==='editCancel'||b.id==='editDone')return editClose(b.id==='editDone');
 if(d.turn)return editTurn(+d.turn*4);
 if(b.id==='editRandom'){s.look=Math.random()<.5?'man':'woman';for(const k of CHAR_KEYS)s[k]=Math.floor(Math.random()*CHAR_COLORS[k].length)}
 if(d.look)s.look=d.look;
 if(d.color)s[d.color]=+d.index;
 editRefresh()});
editor.addEventListener('keydown',e=>{
 e.stopPropagation();
 if(/^Arrow/.test(e.key)){e.preventDefault();editNav(+(e.key==='ArrowRight')-+(e.key==='ArrowLeft'),+(e.key==='ArrowDown')-+(e.key==='ArrowUp'))}
 if(e.code==='KeyQ'||e.code==='KeyE')editTurn(e.code==='KeyQ'?-4:4)});
editCv.addEventListener('pointerdown',e=>{if(!EDIT)return;editCv.setPointerCapture(e.pointerId);EDIT.drag={x:e.clientX};e.preventDefault()});
editCv.addEventListener('pointermove',e=>{if(!EDIT?.drag)return;const d=Math.trunc((e.clientX-EDIT.drag.x)/10);
 if(d){EDIT.drag.x+=10*d;editTurn(-d)}});
editCv.addEventListener('lostpointercapture',()=>{if(EDIT)EDIT.drag=null});
/* ----
