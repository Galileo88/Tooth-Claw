/* Load the game and generate a seeded world without baking art or starting the UI. */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const size = process.argv[3] || 'small';
const seed = Number(process.argv[2] || 1388796852);
const layout = Number(process.argv[4] || 3);
const noop = () => {};
const elements = new Map();
const ctx = new Proxy({
  canvas: {width:8,height:8},
  createImageData: (w,h) => ({data:new Uint8ClampedArray(w*h*4)}),
  getImageData: (x,y,w,h) => ({data:new Uint8ClampedArray(w*h*4)}),
  measureText: () => ({width:1}),
  createLinearGradient: () => ({addColorStop:noop})
}, {get:(o,k)=>k in o?o[k]:noop});
function element(){
  return new Proxy({
    width:8,height:8,style:{setProperty:noop},dataset:{},
    classList:{add:noop,remove:noop,toggle:noop,contains:()=>false},
    children:[],getContext:()=>ctx,querySelector:element,querySelectorAll:()=>[],
    getBoundingClientRect:()=>({width:100,height:100,top:0,left:0,bottom:100,right:100}),
    toDataURL:()=>'',addEventListener:noop,appendChild:noop,setAttribute:noop,focus:noop,blur:noop
  },{get:(o,k)=>k in o?o[k]:noop});
}
const sandbox = {
  console,performance,atob,btoa,crypto:require('node:crypto').webcrypto,assert,seed,size,layout,
  document:{
    createElement:element,getElementById:id=>{if(!elements.has(id))elements.set(id,element());return elements.get(id)},
    querySelector:element,querySelectorAll:()=>[],body:element(),documentElement:element(),
    addEventListener:noop,readyState:'complete'
  },
  navigator:{},location:{hash:'#size='+size,protocol:'file:',href:'file:///'},
  sessionStorage:{getItem:k=>k==='tcAutoStart'?'1':null,setItem:noop},
  localStorage:{getItem:()=>null,setItem:noop},matchMedia:()=>({matches:false,addEventListener:noop}),
  addEventListener:noop,setInterval:noop,setTimeout:noop,clearTimeout:noop,requestAnimationFrame:noop,innerWidth:1000,
  innerHeight:600,devicePixelRatio:1,getComputedStyle:()=>({getPropertyValue:()=>'',fontFamily:'sans-serif'}),
  Image:element,Audio:element,MutationObserver:function(){return {observe:noop}},
  ResizeObserver:function(){return {observe:noop}}
};
sandbox.window=sandbox;
const dir=path.join(__dirname,'../src/js');
const code=fs.readdirSync(dir).filter(p=>/^\d\d-/.test(p)&&!p.startsWith('99-')).sort()
  .map(p=>fs.readFileSync(path.join(dir,p),'utf8')).join('');
module.exports = checks => vm.runInNewContext(code+`
  WSEED=seed;LMV=layout;reseed(WSEED);
  for(const k of Object.values(DD).flat().map(q=>q[0]).concat(['cattail','cattailW','lily','tall','flower']))
   SPR[k]=Array(12).fill({});
  EDGE_DEEP=false;genMap();volcGen();initGround();genCliffs();fixStart();genProps();vineClear();driftGen();
  P=mkP();if(LMV>=3)vineTops();
  genLandmarks();volcClear();apxGen();LMRCH=null;storyGen();EDGE_DEEP=true;
  ${checks}
})();`,sandbox,{filename:'terrasaura-test.js'});
