
(()=>{
/* ===== pixel sprite generator: shaded ellipsoid models -> outlined pixel art ===== */
const PI=Math.PI,TAU=PI*2;
const mkR=s=>()=>{s=(s+0x6D2B79F5)|0;let t=s;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296};
const mkC=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const C32=(s,a=1)=>{const n=parseInt(s.slice(1),16);return(((Math.round(a*255)&255)<<24)|((n&255)<<16)|(n&0xff00)|(n>>16))>>>0};
/* noise */
const PERM=new Uint8Array(512),RV=new Float32Array(256);
{const r=mkR(1234),p=[...Array(256).keys()];for(let i=255;i>0;i--){const j=(r()*(i+1))|0;[p[i],p[j]]=[p[j],p[i]]}for(let i=0;i<512;i++)PERM[i]=p[i&255];for(let i=0;i<256;i++)RV[i]=r()}
const sm=t=>t*t*(3-2*t);
function vn(x,y){const X=Math.floor(x),Y=Math.floor(y),u=sm(x-X),v=sm(y-Y),a=X&255,b=Y&255,c=(X+1)&255,d=(Y+1)&255,
 p=RV[PERM[PERM[a]+b]],q=RV[PERM[PERM[c]+b]],r=RV[PERM[PERM[a]+d]],s=RV[PERM[PERM[c]+d]];return p+(q-p)*u+(r-p)*v+(p-q-r+s)*u*v}
function vn3(x,y,z){const X=Math.floor(x),Y=Math.floor(y),Z=Math.floor(z),u=sm(x-X),v=sm(y-Y),w=sm(z-Z),
 h=(a,b,c)=>RV[PERM[PERM[PERM[a&255]+(b&255)]+(c&255)]],l=(a,b,t)=>a+(b-a)*t;
 return l(l(l(h(X,Y,Z),h(X+1,Y,Z),u),l(h(X,Y+1,Z),h(X+1,Y+1,Z),u),v),l(l(h(X,Y,Z+1),h(X+1,Y,Z+1),u),l(h(X,Y+1,Z+1),h(X+1,Y+1,Z+1),u),v),w)}
const hsh=(x,y)=>{let h=Math.imul(x|0,374761393)+Math.imul(y|0,668265263)|0;h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296};
const hsh3=(x,y,z)=>hsh(x+Math.imul(z|0,1442695041),y);
/* vectors & 3x3 matrices (row-major) */
const add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],scl=(a,s)=>[a[0]*s,a[1]*s,a[2]*s],
 crs=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],len=a=>Math.hypot(a[0],a[1],a[2]),nrm=a=>scl(a,1/(len(a)||1)),
 lrp=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
const m3=(A,B)=>{const C=[];for(let i=0;i<3;i++)for(let j=0;j<3;j++)C.push(A[i*3]*B[j]+A[i*3+1]*B[3+j]+A[i*3+2]*B[6+j]);return C};
const mv=(A,v)=>[A[0]*v[0]+A[1]*v[1]+A[2]*v[2],A[3]*v[0]+A[4]*v[1]+A[5]*v[2],A[6]*v[0]+A[7]*v[1]+A[8]*v[2]];
const cols=(a,b,c)=>[a[0],b[0],c[0],a[1],b[1],c[1],a[2],b[2],c[2]],ID=[1,0,0,0,1,0,0,0,1];
function fr3(x,h){x=nrm(x);let z=crs(x,h);if(len(z)<1e-3)z=crs(x,[0,0,1]);z=nrm(z);return cols(x,crs(z,x),z)}
const Rx=a=>{const c=Math.cos(a),s=Math.sin(a);return[1,0,0,0,c,-s,0,s,c]},Rz=a=>{const c=Math.cos(a),s=Math.sin(a);return[c,-s,0,s,c,0,0,0,1]},Ry=a=>{const c=Math.cos(a),s=Math.sin(a);return[c,0,-s,0,1,0,s,0,c]};
/* camera: yaw 45, pitch 30 -> exact 2:1 pixel isometric */
const c45=Math.SQRT1_2,cp=Math.cos(PI/6),VW=[c45,0,-c45,c45*.5,-cp,c45*.5,c45*cp,.5,c45*cp];
const LV=nrm([-.55,-.78,.38]),BY=[-.2,.06,.2,-.06];
/* materials: ramps dark->light, outline */
const MAT=[],MI={},MATH={};
function mat(n,ramp,ol){MATH[n]=[ramp,ol];MI[n]=MAT.length;MAT.push({c:ramp.map(x=>C32(x)),o:C32(ol),n:ramp.length})}
mat('rap',['#1d2420','#2c3830','#3e4c3e','#56644c','#717e60'],'#0d110e');
mat('rapS',['#121815','#19211c','#212b24','#29352b','#324032'],'#0d110e');
mat('rapB',['#44493c','#626a56','#868e72','#a8ae90'],'#0d110e');
mat('rex',['#241c14','#36291c','#4c3a28','#654e36','#806446'],'#120c08');
mat('rexS',['#160f0a','#221810','#302217','#3e2d1f','#4e3a28'],'#120c08');
mat('rexB',['#584a3a','#746450','#928168','#ae9e84','#c6b89c'],'#120c08');
mat('tri',['#1f2c34','#2f4a54','#46696a','#649080','#8ab49a'],'#0f171c');
mat('triS',['#18232a','#233a42','#335254','#46695f','#587d70'],'#0f171c');
mat('triB',['#3f524f','#647f76','#8eab9b','#b4cdb7'],'#0f171c');
mat('fril',['#4e1c16','#8a321c','#c95a28','#ec8a3a','#ffbd60'],'#280d09');
mat('frilR',['#2e100e','#4e1c16','#6e2818','#8a3a1e'],'#280d09');
mat('horn',['#6e604c','#a8977a','#d6c8a6','#f6eed4'],'#2b241b');
mat('beak',['#141110','#2a2420','#433830','#5e5044'],'#0a0807');
mat('para',['#3a3024','#5e5240','#867a5e','#aca080','#cac0a0'],'#121408');
mat('paraS',['#2e2218','#443222','#5a442e','#70583a'],'#0c0e06');
mat('paraB',['#7e7866','#a29c88','#c4beaa','#e0dac6'],'#26241a');
mat('crest',['#4a1a10','#7e2a16','#b4441e','#dc6a2c','#f49a4a'],'#220a06');
mat('qtz',['#4a3c36','#6e5c52','#94806f','#b8a490','#d6c6b0'],'#22180f');
mat('qtzS',['#4a2412','#72361a','#9a4e24','#bc6a34','#d68a4c'],'#22100a');
mat('qtzB',['#6e6a62','#a09a8e','#cfc8b8','#ece6d8','#fbf8f0'],'#2a2620');
/* its young: pale down, streaked darker along the back; and its egg */
mat('qdn',['#6e5840','#97795a','#bd9c76','#dcc19c','#f2e2c6'],'#2a1c10');
mat('qdnS',['#5a3a22','#7e5534','#a2744a','#c09468','#d8b48a'],'#26160a');
mat('qdnB',['#8a7e6c','#b8ac98','#dcd2c0','#f2ebde','#fdfaf2'],'#2e2820');
mat('qegg',['#2a6e74','#46989a','#6cc2bc','#a2e2d8','#dcf8f0'],'#10343a');
mat('qeggS',['#3a1c10','#5a2e1a','#7e4428','#a0603c','#bc7e54'],'#1e0e08');
mat('qtzw',['#3a2422','#58372f','#7a4f42','#9a6a56','#b8866c'],'#1c100c');
mat('qtzU',['#7a5446','#8e6352','#a2745f','#b6866e','#c89a80'],'#1c100c');
mat('qtzb',['#6a5630','#a08850','#ccb474','#eadaa0'],'#2a2010');
mat('stego',['#16260f','#243c16','#35561f','#4a722a','#638e38'],'#121408');
mat('stegoB',['#4a4e30','#70744a','#989c6c','#bec290'],'#262418');
mat('spino',['#18191c','#26282c','#383a40','#4e5158','#676a72'],'#141208');
mat('spinoS',['#0e0f12','#16171a','#202226','#2c2e34','#383b42'],'#141208');
mat('spinoB',['#55524a','#7a7668','#9e9a88','#c0bba8'],'#141208');
mat('spinoR',['#3c2418','#5a3222','#7a4430','#985a40','#b47252'],'#1c0c0a');
mat('spsail',['#4a1810','#6e2416','#943420','#b84a2c','#d4683c'],'#141208');
mat('spsailD',['#2e100c','#481a12','#62241a','#7c3022','#94402c'],'#141208');
mat('splate',['#4a1c10','#7a3418','#a8522a','#cc7a3a','#e8a050'],'#220c06');
mat('egg',['#8e8064','#bcae8c','#ddd2b4','#f2ead2','#fffaea'],'#3a3020');
mat('eggS',['#5e5440','#7e7258','#9e9274'],'#3a3020');
mat('mud',['#2e1e10','#4a3018','#664424','#845c34','#a07448'],'#160c06');
/* pachyrhinosaurus (from the user's reference): grey, darker and blotchy along the back, a pale green-grey belly and
   face, the frill greenish-grey, the nose boss and frill spikes rough grey-brown keratin */
mat('prh',['#2c2a2e','#45434a','#625f66','#827e84','#a09ca0'],'#121014');
mat('prhS',['#201e22','#2e2c31','#3e3b42','#4e4b52'],'#121014');
mat('prhB',['#4e5446','#6c7462','#8e967e','#b0b89c','#ccd2b6'],'#141610');
mat('prhF',['#3a4038','#566052','#76806c','#96a088','#b4bca2'],'#141610');
mat('prhK',['#2e2924','#4a423a','#675d52','#857a6c','#a2988a'],'#14100c');
/* santuccimeryx: a small, mouse-deer-like grazer: warm brown with a darker back, rows of white
   spots and stripes on the flanks, a white throat, chest and belly, dark lower legs */
mat('mer',['#3a2716','#5a3e24','#7a5834','#9a7448','#b89060'],'#140c06');
mat('merD',['#241810','#38261a','#4c3424','#60442e'],'#0e0804');
mat('merW',['#8e8470','#b4aa94','#d6ceb8','#efe9d8'],'#2a241a');
mat('merL',['#140e0a','#22180f','#322418','#423222'],'#080504');
/* imperobator: a feathered hunter of the snow, pale grey-white and fluffy, the wing feathers on its
   arms barred dark at the tips, a dark stripe through the eye */
mat('imp',['#5e5c5a','#827f7c','#a6a39e','#c8c6c0','#e4e2dc'],'#1a1918');
mat('impS',['#3e3c3a','#55524f','#6e6b66','#88847e'],'#1a1918');
mat('impB',['#9c9a96','#bebcb6','#dcdad4','#f2f0ea'],'#2a2826');
mat('impF',['#3e3c3a','#5a5754','#787470','#96928c'],'#141312');
mat('impK',['#1e1c1a','#2e2b28','#403c38'],'#0c0b0a');
/* terror bird: blue-grey body speckled white, dark wings and tail, a pale speckled neck, a white
   crest, bare red face, a huge yellow-orange hooked beak with a dark tip, long orange scaly legs */
mat('trb',['#262c34','#36404a','#4a5664','#5e6c7c','#728494'],'#0c0f12');
mat('trbS',['#9aa2aa','#bcc4ca','#dce2e6','#f2f6f8'],'#1c2024');
mat('trbD',['#16181c','#22262c','#30343c','#3e444c'],'#08090b');
mat('trbN',['#5a646c','#7c868e','#9ea8ae','#c0c8cc','#dce2e4'],'#14181c');
mat('trbW',['#a8a8a4','#c8c8c4','#e4e4e0','#f8f8f4'],'#2a2a28');
mat('trbR',['#5e1418','#842028','#a83038','#c84a4e','#de6a68'],'#240608');
mat('trbK',['#6a4210','#946018','#bc8222','#dca43a','#f0c25a'],'#2a1806');
mat('trbL',['#4e2410','#723818','#984e22','#b8662e','#d0803e'],'#1e0c04');
/* archelon: a giant sea turtle with a leathery, ridged shell, grey-green skin and a pale underside */
mat('arc',['#2a3430','#3e4c46','#56665e','#6e8076','#889a8e'],'#0e1210');
mat('arcS',['#1c1e1a','#2a2d27','#3a3e36','#4c5046','#5e6256'],'#0a0b09');
mat('arcR',['#4a4a40','#605e52','#787466','#908a7a'],'#14130f');
mat('arcB',['#7a7a64','#9a9880','#b8b49a','#d2ccb2'],'#1e1c14');
/* knapped flint for blades: tan-grey */
mat('flint',['#4e463e','#6e6458','#8e8476','#ada292','#c8beae'],'#1a1612');
/* meteorite iron: dark, faintly blue-grey metal, with rusty patches */
mat('ihmr',['#2c313b','#414957','#5d6675','#818b9b','#aeb8c6'],'#0c0e12');/* hammered iron: worked meteorite iron, grey-blue with a bright edge */
mat('miron',['#17181d','#24262d','#363941','#4c505a','#6c717c'],'#08080b');mat('mrust',['#3a1f12','#56301c','#744426','#935a32'],'#120804');
/* babies: the same skins, paler and softer (mixed toward a warm cream) */
{const mix=(h,t,a)=>{const p=x=>[1,3,5].map(i=>parseInt(x.slice(i,i+2),16)),A=p(h),B=p(t);return'#'+A.map((v,i)=>Math.round(v+(B[i]-v)*a).toString(16).padStart(2,'0')).join('')};
 for(const[n,a]of[['tri',.3],['triS',.3],['triB',.3],['para',.28],['paraS',.25],['paraB',.25],['stego',.32],['stegoB',.3],['fril',.3],['crest',.3],['splate',.3],['prh',.3],['prhS',.3],['prhB',.3],['prhF',.3]]){const[r,o]=MATH[n];mat(n+'J',r.map(c=>mix(c,'#efe2c0',a)),o)}}
/* a body pattern for a baby: its pattern's colours swapped for the paler baby ones */
const babyPat=pat=>(pc,nc)=>{const r=pat(pc,nc);return r&&r[0]&&MI[r[0]+'J']!==undefined?[r[0]+'J',r[1]]:r};
mat('pachy',['#2e1412','#4a1e1a','#6a2c24','#8c3e30','#aa5442'],'#1c140c');
mat('pachyS',['#1e0c0a','#2e1410','#421c16','#56261e'],'#120c08');
mat('pachyB',['#6a5a4c','#8e7c6a','#b2a08a','#d2c2aa'],'#302818');
mat('pachyD',['#5a4c3a','#8a7a62','#b4a68a','#d8ccb0','#eee6d0'],'#22180e');
mat('cmp',['#26361a','#3d5c1e','#5a8426','#82b03a','#b2d866'],'#121b0a');
mat('cmpS',['#1c2a13','#2b4518','#3d5e1c','#507822','#62902a'],'#121b0a');
mat('cmpB',['#6e7c44','#a8b674','#d6dea2','#eef0c6'],'#121b0a');
mat('mouth',['#3a0e14','#5e1820','#82262c','#a0363a'],'#1e0608');
mat('skin',['#5e3424','#94583a','#c48656','#e2ad7a'],'#2a140c');
/* the player's face and clothes: eyes, a red-ochre band, pale buckskin */
mat('eye',['#160c08','#22140e'],'#0c0604');/* caves (44): their rock, solid dark, daylight, crystal, the bear's coat */
mat('cvrk',['#1d1a1c','#322d2e','#4d4645','#6a615c','#877c73','#a2968a'],'#0c0a0b');mat('cvpnt',['#4d4645','#6a615c','#8a7f75','#a89c8f','#c2b7a8'],'#1a1615');mat('cvdk',['#050406','#070608','#09080b'],'#030203');mat('cvday',['#bfd8e8','#dcebf2','#f6fbff'],'#8fb4cc');mat('cryst',['#176f86','#2fa9b8','#74e0dc','#d2fff6'],'#0a3a4a');
mat('bear',['#22140d','#3a2418','#553724','#704c33','#886243'],'#120a06');mat('bearD',['#150c08','#24150e','#352016','#472c1e'],'#0a0504');mat('bearS',['#4a3322','#6b4c34','#8b694b','#a88764'],'#1c110a');
mat('ochre',['#5a1a12','#8e2c1c','#b8442a','#d8663e'],'#2a0c08');
mat('buck',['#6a5c48','#958670','#bdae90','#dacfb2','#eee6cc'],'#2a2218');
mat('furV',['#1a1612','#2a241e','#3e362c','#54493c','#6a5e4e'],'#0e0c0a');mat('furL',['#3e3226','#625240','#8a765a','#ad9a78','#c8b894'],'#1c160e');
mat('shirt',['#4e4026','#7e6a3c','#b49854','#dcc176','#f2dc9a'],'#231b0d');
mat('belt',['#20140c','#3a2616','#57391e','#6e4a28'],'#120a06');
mat('pants',['#2e2419','#4a3a28','#6a553a','#8a7350'],'#15100a');
mat('boot',['#1a120e','#33221a','#4e3424','#6a4a32'],'#0c0806');
mat('hat',['#4e3418','#7e5a2c','#ae8442','#d6ac62','#f0cc84'],'#23170a');
mat('band',['#2a1a12','#43281a','#5e3a22','#744a2c'],'#140c08');
mat('hair',['#1a100c','#33201a','#4e3226','#644232'],'#0c0806');
mat('pack',['#2e1c10','#4e2e18','#744620','#9a6430','#b87e40'],'#170d06');
mat('roll',['#3e1420','#6a2230','#9a3644','#c45a60','#e08080'],'#1e080e');
mat('wood',['#2a1810','#45291a','#6a4226','#906036','#b4844c'],'#150c07');
mat('woodE',['#7a5232','#a8784a','#d0a46c','#ecc890'],'#2a1a10');
mat('bark',['#21150f','#382317','#523420','#6e4a2c','#8a6038'],'#120b07');
mat('ptr',['#3e2c1a','#5e4628','#82643a','#a6844e','#c4a466'],'#1d1409');
mat('leaf',['#0f2e20','#164428','#1f5a2e','#2d7434','#41903c','#62ac4a','#8acb60'],'#0a1d14');
mat('pleaf',['#123a20','#1b5226','#28702c','#3c8e34','#5aac44','#86c85a'],'#0a2013');
mat('bush',['#0e2a1c','#164024','#20582c','#2f7234','#448e3e','#62a84c'],'#081b11');
mat('stone',['#2e2e38','#474956','#646876','#868a94','#a9adb2','#cbcdcf'],'#16161c');
mat('moss',['#22381e','#33522a','#4a7034','#64903e'],'#16161c');
mat('berry',['#4a0a18','#86142a','#c8223a','#ff5a5e'],'#2a050c');
mat('coco',['#24140c','#3e2414','#5a361c','#7a4c28'],'#140a05');
mat('raw',['#4e1420','#862a36','#c24a52','#ec8282','#ffb8b0'],'#260a10');
mat('cook',['#2e140a','#582a12','#86461e','#b06a30','#d08f4a'],'#170a04');
mat('bone',['#e2ddd0','#eeeae0','#f8f6ef','#ffffff'],'#6a6252');mat('skullB',['#6a5e48','#94866a','#bcae8e','#dcd2b4','#f2ecd8'],'#2e2619');/* old bone: the skull helmet, darker and shaded so its holes read */
mat('ash',['#1e1a1a','#332e2e','#4a4444','#625a58'],'#0e0c0c');
mat('blade',['#3a3c44','#5e626c','#8c919a','#c0c4c8','#eef0f2'],'#16161c');
mat('bro',['#2a2620','#3e382e','#585040','#776c56','#968a6e'],'#14110c');
mat('broS',['#211d18','#302b23','#433c31','#584f40','#6e6450'],'#14110c');
mat('broB',['#5a5444','#857c64','#ada286','#cfc6a8'],'#14110c');
mat('pte',['#2e2228','#4a3236','#6e4a44','#946652','#b88a66'],'#160e10');
mat('ptw',['#3a2026','#5e3432','#86503e','#aa7050','#c89066'],'#1a0c0e');
mat('ptc',['#4e1414','#86221a','#c23e22','#ea6a30'],'#240808');
mat('ptb',['#5a4a2a','#8a7444','#bca262','#e0c884'],'#241c0e');
mat('ela',['#1a2622','#28392f','#3a5240','#527054','#6f8e68'],'#0c1410');
mat('elaS',['#141e1a','#1e2c24','#2b3e30','#3c5440','#4e6a52'],'#0c1410');
mat('elaB',['#5e6a50','#8a9472','#b6bc96','#dcdcb8'],'#0c1410');
mat('kro',['#161e26','#222e3a','#32424f','#465a68','#5e7482','#7a8e9a'],'#080c10');
mat('kroS',['#10161c','#18222c','#24323e','#334452','#445866'],'#080c10');
mat('gul',['#5a6068','#868e96','#b4bcc2','#dde2e6','#f4f6f8'],'#22262c');mat('gulW',['#3a4046','#566068','#76808a','#96a0a8'],'#1c2024');mat('gulK',['#121416','#202428','#30363c'],'#0a0c0e');
mat('brd',['#24180f','#3a2818','#543a22','#6e4e2e','#88643c'],'#120c06');mat('brdB',['#6a5a44','#8c7a5e','#ae9c7c','#c8b896'],'#120c06');mat('brdW',['#1c130c','#2e2014','#44301e','#5a4028'],'#0e0904');
mat('kroM',['#1a0c0e','#2c1416','#3e1e20'],'#0a0406');
mat('kroB',['#545e62','#7c868a','#a4aeae','#c8d0cc'],'#080c10');
mat('bra',['#3a2e1c','#56462a','#74603a','#92794a','#ad925a','#c4a86c'],'#181208');
mat('braS',['#2c2214','#40301c','#564026','#6c5030','#82623a'],'#181208');
mat('braB',['#5e5242','#7e705a','#9c8c72','#b6a688','#cab99a'],'#181208');
mat('braW',['#a29674','#c4ba98','#ded6b8','#efe9d2'],'#181208');
mat('braC',['#1e3c40','#2c5a5c','#3c7878','#5a9690','#7ab2a8'],'#0a1420');
mat('sail',['#7a6a4a','#a8966e','#cebe94','#e8dcb6','#f6eed4'],'#3a2e1c');
/* volcanic ground as a model material: the ground's own ramp, and the outline #010203 means 'no outline' (FS_COMP) */
mat('vgnd',['#0e0d0c','#171514','#211f1e','#2b2827','#363230','#45403d','#57524e'],'#010203');
mat('cliffK',['#383c48','#4a4f5c','#5e6370','#757884','#8f8f92','#aaa69c','#c4bdab'],'#2c2e36');
mat('cliffS',['#2c160f','#442216','#5e301e','#783e27','#8e4e32','#a4603e','#b8724c'],'#36180e');
mat('cliffR',['#261e19','#382d25','#4a3d32','#5e4e40','#72604f','#867360','#9a8672'],'#120d0a');
/* the cliffs' dark stone and moss, with softer outlines than the boulders' */
mat('cliffB',['#121214','#1c1c20','#28282e','#36363e','#46464e','#58585e'],'#24242a');mat('vineL',['#0b2608','#113c0c','#185012','#1f5c18','#276a1e'],'#010203');mat('vineT',['#103a0b','#1b5413','#29701c','#3a8a24','#52a02e'],'#010203');mat('vineS',['#071a05','#0b2a08','#0f3e0a'],'#010203');mat('mossC',['#22381e','#33522a','#4a7034','#64903e'],'#24321e');
mat('cliffG',['#26282b','#35383c','#45494e','#575b60','#6a6f74','#7e8388','#92979c'],'#0e0f11');
mat('lavaM',['#8a2a0c','#d0501a','#ff8a2a','#ffc860'],'#3a1006');mat('lavaF',['#5c1405','#6e1906','#7f1f07'],'#200803');mat('lavaG',['#a8300a','#c23c0b','#d64a0d'],'#200803');mat('lavaH',['#f06a14','#ff8a22','#ffb03c'],'#200803');mat('lavaC',['#0b0a0b','#151214','#201c1e','#2d2829','#3b3535'],'#050405');/* a running stream's glow, and the crust on it (32) */mat('volcR',['#121214','#1c1c20','#28282e','#36363e','#46464e','#58585e'],'#060607');/* the volcano's basalt: the volcanic cliffs' rock, its outline darker than its darkest shade */mat('volcG',['#1c1a19','#22201f','#2a2726','#33302e','#3c3836'],'#010203');mat('volcL',['#8a2a0c','#d0501a','#ff8a2a','#ffc860'],'#010203');mat('volcG0',['#111010','#181716','#22201f'],'#010203');mat('volcG1',['#151413','#1e1c1b','#2a2726'],'#010203');mat('volcG2',['#1a1817','#252321','#33302e'],'#010203');mat('volcG3',['#1e1c1b','#2b2827','#3c3836'],'#010203');/* the volcanic field's four ground shades (its camo): sunlit they are exactly the ground's, on the shaded side and in shadow they step darker */mat('volcC1',['#d84a14'],'#010203');mat('volcC2',['#ffb040'],'#010203');mat('volcS1',['#55504c'],'#010203');mat('volcS2',['#ff6a20'],'#010203');/* the volcanic field's flat crack and speck colours (one shade each, unlit like the ground's) *//* the volcanic field's ground and its glowing cracks, on the volcano's foot: no outline (#010203), so it meets the ground seamlessly */
mat('foam',['#7cc4d4','#b2e6ef','#e8fbff'],'#c4ecf4');
mat('cbark',['#2a241e','#3e352c','#55493c','#6c5e4c','#837160'],'#14100c');
mat('cyl',['#1a2414','#24321a','#2f4220','#3c5228','#4c6432','#5e763c'],'#0c1208');
mat('smoss',['#4a5440','#66705a','#848c74'],'#20261a');
mat('pine',['#0e2222','#143030','#1a3e3a','#224c44','#2c5c50','#3a6e5c'],'#071212');
mat('deadw',['#2e2824','#48403a','#655a50','#827666','#a09280'],'#16120e');
mat('deadb',['#3a3834','#5a5650','#7e786e','#a29a8e','#c6beb0'],'#1a1814');
mat('deadc',['#1c1814','#2c2620','#3e352c','#544838','#6c5e4a'],'#0a0806');
mat('mstone',['#2a2a30','#3e3e46','#55565e','#6e707a','#8a8c96','#a8aab2'],'#141418');
mat('snow',['#8a9aae','#b4c2d2','#d8e2ec','#f0f5fa','#ffffff'],'#4a5668');
mat('rstone',['#4a1e12','#6e2e1a','#94452a','#b45e3a','#cc7a50','#e09a6c'],'#24100a');
mat('bstone',['#121214','#1c1c20','#28282e','#36363e','#46464e','#58585e'],'#08080a');
mat('fur',['#2a160e','#422414','#5e341c','#7a4626','#965a32','#b07040'],'#140a06');
mat('furD',['#1c0e08','#2c1810','#3e2216','#522e1c'],'#0e0604');
/* a mammoth calf's, lighter and gingery */
mat('furJ',['#3a2012','#5e361e','#82502c','#a46a3e','#c08652','#d6a26c'],'#1a0e08');mat('furDJ',['#2a170d','#422616','#5a3820','#724a2c'],'#120a06');
mat('aurB',['#120c0a','#1c1410','#281c16','#36261c','#463224'],'#080504');
mat('aurS',['#5e4a32','#7c6444','#9a7e58','#b4986c'],'#080504');
mat('aurC',['#3a1a0e','#56281a','#743a22','#90502e','#a8683c'],'#180a04');
mat('aurCd',['#22100a','#341a10','#4a2616','#5e321e'],'#140804');
mat('aurY',['#4a2a16','#6a4024','#8c5a34','#ac7646','#c69058'],'#1a0c04');
mat('aurM',['#5e544a','#7e7466','#a09684','#bcb4a0'],'#14100c');
mat('aurH',['#7a6e58','#a49678','#c8bc9c','#e4dabc'],'#2b241b');
mat('aurHt',['#141210','#24201c','#36302a'],'#0a0807');
mat('aurK',['#0c0a08','#18140f','#241e18'],'#060403');
mat('cat',['#3a2614','#5e3e1e','#86602e','#ac8442','#cca660','#e0c07c'],'#1a1008');
mat('catS',['#2a1a0c','#3e2814','#58381c','#704a26','#86602e'],'#1a1008');
mat('catB',['#7a6a4e','#a8967a','#d0c2a4','#ece2c8'],'#1a1008');
/* fish are only ever seen under the surface, where colours mix most of the way to the sea: darker than the water, so they read as shapes below it */
mat('hide',['#241a10','#3a2c1a','#524026','#6a5532','#836c40'],'#120c06');mat('hideD',['#1e140c','#302214','#443220','#5a442c'],'#120c06');
mat('fish',['#071a24','#0b222e','#102c3a','#163646'],'#04121a');mat('fishD',['#05141c','#081c26','#0c2430'],'#04121a');
/* plant fibre (olive straw), twisted cordage, tanned leather */
mat('fiber',['#4a5020','#6e7430','#949646','#b8b462','#d6d07e'],'#161a08');mat('thatch',['#33250e','#56401c','#7c602e','#a08040','#c0a058','#dcbe74'],'#1a1206');mat('fibI',['#5e6226','#868a38','#aeac52','#d0c870','#ece29a'],'#1a1c0a');mat('cord',['#3a2a12','#5c4420','#806030','#a48244','#c4a45e'],'#1c1408');
mat('leather',['#5e3418','#86502a','#a8703e','#c89458','#e2b47a'],'#1c0e06');mat('flame',['#c2361a','#f06a1e','#ffa630','#ffd860','#fff4b0'],'#7a1e0a');
mat('woodL',['#8a6a40','#b08a58','#d2ae78','#ead0a0'],'#3a2814');
/* baked like the other icons: bread, broth, fish broth, bone meal, a water drop */
mat('bread',['#9a6426','#c48e48','#e2b46a','#f6d898'],'#3a2410');mat('brothA',['#7a3c10','#b0661c','#da9636','#f2c46a'],'#3a1c08');mat('brothF',['#8a7448','#b49e6c','#d8c494','#f0e4c0'],'#3a2e18');mat('meal',['#9e978a','#c8c2b4','#e8e4d8','#faf8f0'],'#463e32');mat('drop',['#1c5486','#2e82c0','#5ab4ea','#c4ecff'],'#0c2840');mat('soil',['#2e1c10','#3e2816','#4e341e','#5e4026'],'#1a1008');mat('soilL',['#3e2816','#523620','#68462a','#7c5634'],'#1a1008');mat('sand',['#8a7550','#b39a6a','#d4bd88','#e8d6a6'],'#4a3a22');
mat('wheatG',['#3e5a1a','#567a24','#74a032','#94c044'],'#1e2c0c');mat('wheatY',['#8a6a1e','#b48c2c','#d6b040','#f0d060'],'#3e2c08');mat('wheatH',['#9a7420','#c49a30','#e4bc48','#f8dc70'],'#3e2c08');
mat('berryS',['#4a1414','#6a2018','#8a3022','#a8442c'],'#200808');
mat('water',['#2a5a8a','#3a7ab0','#5aa0d0','#8ccaf0'],'#142c46');mat('jerky',['#24120a','#382012','#4c2e1a','#604024'],'#100804');
mat('string',['#b4a486','#d2c4a4','#e8dcc0','#f6efdc'],'#5a4e3a');mat('yolk',['#a85e08','#d68a14','#f2b42a','#ffd85a'],'#4a2a04');mat('fishI',['#3a5262','#5e7e8e','#8eaab4','#c4d6da'],'#16242c');mat('fishID',['#24343e','#34505c','#4a6a76'],'#121c22');
mat('armL',['#2a160a','#44260f','#5e3618','#7a4a22','#94602e'],'#140a04');
/* primitive builders (creature space: x forward, y up, z right) */
let PR=[];
const E=(c,r,R,m,pt,pat,fac)=>PR.push({c,r,R:R||ID,m,pt:pt||0,pat,fac});
const ball=(c,r,m,pt,pat,fac)=>E(c,[r,r,r],ID,m,pt,pat,fac);
function seg(a,b,r,m,pt,pat,ex=.4){const d=sub(b,a),L=len(d)||.01;E(scl(add(a,b),.5),[L/2+r*ex,r,r],fr3(d,[0,1,0]),m,pt,pat)}
function chain(p,r,m,pt,pat){for(let i=1;i<p.length;i++)seg(p[i-1],p[i],(r[i-1]+r[i])/2,m,pt,pat)}
const gait=(S,L,sf)=>ph=>{ph=((ph%1)+1)%1;if(ph<sf)return[S*(.5-ph/sf),0];const s=(ph-sf)/(1-sf);return[-S/2+S*sm(s),L*Math.sin(PI*s)]};
function ik2(H,A,l1,l2,fw){const dx=A[0]-H[0],dy=A[1]-H[1],d=Math.min(Math.hypot(dx,dy),l1+l2-.01),a=Math.atan2(dy,dx),
 th=Math.acos(Math.max(-1,Math.min(1,(l1*l1+d*d-l2*l2)/(2*l1*d)))),k=a+th*fw;return[H[0]+Math.cos(k)*l1,H[1]+Math.sin(k)*l1,(H[2]+A[2])/2]}
/* a young animal's short legs: legs (parts 5-8) squashed toward the ground by s, everything else lowered to sit on
   them; the hip height runs from (x1,y1) at the front legs to (x2,y2) at the back */
function juvLegs(base,dec,x1,y1,x2,y2,s){const hy=x=>y1+(y2-y1)*Math.max(0,Math.min(1,(x-x1)/(x2-x1))),sh=x=>(1-s)*hy(x);
 for(let i=base;i<PR.length;i++){const p=PR[i];
  if(p.pt>=5&&p.pt<=8){const R=p.R,r=p.r,nR=new Array(9),nr=[0,0,0];p.c=[p.c[0],p.c[1]*s,p.c[2]];
   for(let j=0;j<3;j++){const ax=R[j]*r[j],ay=R[3+j]*r[j]*s,az=R[6+j]*r[j],L=Math.hypot(ax,ay,az)||1e-6;nr[j]=L;nR[j]=ax/L;nR[3+j]=ay/L;nR[6+j]=az/L}p.R=nR;p.r=nr}
  else p.c=[p.c[0],p.c[1]-sh(p.c[0]),p.c[2]]}
 for(const d of dec)d.p=d.p[1]<2.5?[d.p[0],d.p[1]*s,d.p[2]]:[d.p[0],d.p[1]-sh(d.p[0]),d.p[2]]}
function xform(base,dec,M,pv,ny){for(let i=base;i<PR.length;i++){const p=PR[i],r=mv(M,[p.c[0],p.c[1]-pv,p.c[2]]);p.c=[r[0],r[1]+ny,r[2]];p.R=m3(M,p.R)}
 for(const d of dec){const r=mv(M,[d.p[0],d.p[1]-pv,d.p[2]]);d.p=[r[0],r[1]+ny,r[2]]}}
/* the baker */
function bake(fns,dirs,o={}){
 const T=o.T??2.4,amb=o.amb??.16,built=fns.map(fn=>{PR=[];const dec=[];fn(dec);return{pr:PR,dec}});
 let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;const views=[];
 for(const phi of dirs){const M=m3(VW,Ry(phi)),row=[];
  for(const b of built)row.push({M,dec:b.dec,pr:b.pr.map(p=>{const Rv=m3(M,p.R),c=mv(M,p.c),r=p.r,
   Q=[Rv[0]/r[0],Rv[3]/r[0],Rv[6]/r[0],Rv[1]/r[1],Rv[4]/r[1],Rv[7]/r[1],Rv[2]/r[2],Rv[5]/r[2],Rv[8]/r[2]],
   hx=Math.hypot(Rv[0]*r[0],Rv[1]*r[1],Rv[2]*r[2]),hy=Math.hypot(Rv[3]*r[0],Rv[4]*r[1],Rv[5]*r[2]);
   x0=Math.min(x0,c[0]-hx);x1=Math.max(x1,c[0]+hx);y0=Math.min(y0,c[1]-hy);y1=Math.max(y1,c[1]+hy);return{p,c,Q,hx,hy,Rv}})});
  views.push(row)}
 const ax=Math.ceil(-x0)+2,ay=Math.ceil(-y0)+2,fw=Math.ceil(x1)+ax+3,fh=Math.ceil(y1)+ay+3,nf=fns.length,nd=dirs.length;
 const cv=mkC(fw*nf,fh*nd),g=cv.getContext('2d'),im=g.createImageData(cv.width,cv.height),O=new Uint32Array(im.data.buffer),AW=cv.width;
 const n=fw*fh,DZ=new Float32Array(n),MT=new Int16Array(n),LVL=new Uint8Array(n),PT=new Int16Array(n),DC=new Uint32Array(n),eyes=[],marks=[],bb=[],
  NX=new Float32Array(n),NY=new Float32Array(n),NZ=new Float32Array(n),DI=new Float32Array(n),SG=new Int16Array(n),TX=new Float32Array(n),TY=new Float32Array(n),TZ=new Float32Array(n),BR=o.blur|0,SGM=o.sg||{},CGM=o.cg||{};
 for(let di=0;di<nd;di++){eyes.push([]);marks.push([]);bb.push([]);
  for(let fi=0;fi<nf;fi++){const V=views[di][fi];DZ.fill(-1e9);MT.fill(-1);DC.fill(0);
   for(const q of V.pr){const{p,c,Q,Rv}=q,r=p.r,d0=Q[2],d1=Q[5],d2=Q[8],A=d0*d0+d1*d1+d2*d2,mi0=o.palette?o.palette[MI[p.m]]:MI[p.m];
    const xa=Math.max(0,Math.floor(c[0]+ax-q.hx)),xb=Math.min(fw-1,Math.ceil(c[0]+ax+q.hx)),ya=Math.max(0,Math.floor(c[1]+ay-q.hy)),yb=Math.min(fh-1,Math.ceil(c[1]+ay+q.hy));
    for(let y=ya;y<=yb;y++){const oy=y+.5-ay-c[1];
     for(let x=xa;x<=xb;x++){const ox=x+.5-ax-c[0],o0=Q[0]*ox+Q[1]*oy,o1=Q[3]*ox+Q[4]*oy,o2=Q[6]*ox+Q[7]*oy,
      B=2*(o0*d0+o1*d1+o2*d2),Cc=o0*o0+o1*o1+o2*o2-1,D=B*B-4*A*Cc;if(D<0)continue;
      const t=(-B+Math.sqrt(D))/(2*A),z=c[2]+t,k=y*fw+x;if(z<=DZ[k])continue;
      const u0=o0+t*d0,u1=o1+t*d1,u2=o2+t*d2,s0=u0/r[0],s1=u1/r[1],s2=u2/r[2];let fo=0;
      if(o.cut!==undefined){const R=p.R,cy=p.c[1]+R[3]*u0*r[0]+R[4]*u1*r[1]+R[5]*u2*r[2];if(cy<o.cut)continue;fo=cy<o.cut+o.foam}
      let nx=Rv[0]*s0+Rv[1]*s1+Rv[2]*s2,ny=Rv[3]*s0+Rv[4]*s1+Rv[5]*s2,nz=Rv[6]*s0+Rv[7]*s1+Rv[8]*s2,nn=Math.hypot(nx,ny,nz)||1;nx/=nn;ny/=nn;nz/=nn;
      if(p.fac){nx=Math.round(nx*1.7)/1.7;ny=Math.round(ny*1.7)/1.7;nz=Math.round(nz*1.7)/1.7;nn=Math.hypot(nx,ny,nz)||1;nx/=nn;ny/=nn;nz/=nn}
      let I=0,m=mi0;
      if(p.pat){const R=p.R,l0=u0*r[0],l1=u1*r[1],l2=u2*r[2],
       pc=[p.c[0]+R[0]*l0+R[1]*l1+R[2]*l2,p.c[1]+R[3]*l0+R[4]*l1+R[5]*l2,p.c[2]+R[6]*l0+R[7]*l1+R[8]*l2],
       nc=nrm([R[0]*s0+R[1]*s1+R[2]*s2,R[3]*s0+R[4]*s1+R[5]*s2,R[6]*s0+R[7]*s1+R[8]*s2]),res=p.pat(pc,nc);
       if(res){if(res[0])m=MI[res[0]];I+=res[1]||0}}
      if(fo)m=MI.foam;
      DZ[k]=z;MT[k]=m;PT[k]=p.pt;SG[k]=SGM[p.pt]??p.pt;NX[k]=nx;NY[k]=ny;NZ[k]=nz;DI[k]=I}}}
   if(BR){for(let y=0;y<fh;y++)for(let x=0;x<fw;x++){const k=y*fw+x;if(MT[k]<0)continue;const g=SG[k],z=DZ[k];let a=0,b=0,c=0;
     for(let d=-BR;d<=BR;d++){const xx=x+d;if(xx<0||xx>=fw)continue;const kk=k+d;if(MT[kk]<0||SG[kk]!==g||Math.abs(DZ[kk]-z)>3)continue;a+=NX[kk];b+=NY[kk];c+=NZ[kk]}TX[k]=a;TY[k]=b;TZ[k]=c}
    for(let y=0;y<fh;y++)for(let x=0;x<fw;x++){const k=y*fw+x;if(MT[k]<0)continue;const g=SG[k],z=DZ[k];let a=0,b=0,c=0;
     for(let d=-BR;d<=BR;d++){const yy=y+d;if(yy<0||yy>=fh)continue;const kk=k+d*fw;if(MT[kk]<0||SG[kk]!==g||Math.abs(DZ[kk]-z)>3)continue;a+=TX[kk];b+=TY[kk];c+=TZ[kk]}const q=Math.hypot(a,b,c)||1;NX[k]=a/q;NY[k]=b/q;NZ[k]=c/q}}
   for(let y=0;y<fh;y++)for(let x=0;x<fw;x++){const k=y*fw+x,m=MT[k];if(m<0)continue;const ml=MAT[m].n,I=amb+(1-amb)*Math.max(0,NX[k]*LV[0]+NY[k]*LV[1]+NZ[k]*LV[2])+DI[k];
    LVL[k]=Math.max(0,Math.min(ml-1,Math.floor(I*ml+BY[(x&1)+((y&1)<<1)])))}
   const ey=[],mk=[];
   for(const d of V.dec){if(o.cut!==undefined&&d.p[1]<o.cut)continue;const v=mv(V.M,d.p),X=Math.floor(v[0]+ax),Y=Math.floor(v[1]+ay);if(X<0||Y<0||X>=fw||Y>=fh)continue;const k=Y*fw+X;
    if(MT[k]<0||DZ[k]>v[2]+(d.b??1.5))continue;if(d.mk){mk.push([X-ax,Y-ay]);continue}
    if(d.g)ey.push([X-ax,Y-ay]);DC[k]=C32(d.c);if(d.c2&&Y>0&&MT[k-fw]>=0)DC[k-fw]=C32(d.c2)}
   eyes[di].push(ey);marks[di].push(mk);
   const ox=fi*fw,oy=di*fh;let bx0=fw,by0=fh,bx1=0,by1=0;
   for(let y=0;y<fh;y++)for(let x=0;x<fw;x++){const k=y*fw+x,m=MT[k];let col=0;
    if(m>=0){if(DC[k])col=DC[k];else{const z=DZ[k],pt=CGM[PT[k]]??PT[k],e=kk=>MT[kk]>=0&&DZ[kk]-z>T&&(CGM[PT[kk]]??PT[kk])!==pt;
      col=((x>0&&e(k-1))||(x<fw-1&&e(k+1))||(y>0&&e(k-fw))||(y<fh-1&&e(k+fw)))?MAT[m].o:MAT[m].c[LVL[k]]}}
    else if(!o.noOl){let bm=-1,bz=-1e9;
     if(x>0&&MT[k-1]>=0&&DZ[k-1]>bz){bz=DZ[k-1];bm=MT[k-1]}if(x<fw-1&&MT[k+1]>=0&&DZ[k+1]>bz){bz=DZ[k+1];bm=MT[k+1]}
     if(y>0&&MT[k-fw]>=0&&DZ[k-fw]>bz){bz=DZ[k-fw];bm=MT[k-fw]}if(y<fh-1&&MT[k+fw]>=0&&DZ[k+fw]>bz){bz=DZ[k+fw];bm=MT[k+fw]}
     if(bm>=0)col=MAT[bm].o}
    if(col){O[(oy+y)*AW+ox+x]=col;if(x<bx0)bx0=x;if(x>bx1)bx1=x;if(y<by0)by0=y;if(y>by1)by1=y}}
   bb[di].push([bx0-ax,by0-ay,bx1-ax,by1-ay])}}
 g.putImageData(im,0,0);
 const wc=mkC(AW,cv.height),w=wc.getContext('2d');w.drawImage(cv,0,0);w.globalCompositeOperation='source-in';w.fillStyle='#fff';w.fillRect(0,0,AW,wc.height);
 let m=null;if(o.mask){m=new Uint8Array(O.length);for(let q=0;q<O.length;q++)m[q]=O[q]>>>24?1:0}
 return{img:cv,wh:wc,fw,fh,ax,ay,nf,nd,eyes,marks,bb,m,mw:AW}}

/* ----