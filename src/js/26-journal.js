/* ===== The journal =====
   A tab on the map screen: a stretch of cave wall, full screen, with an entry for everything on the islands (creatures,
   plants, foods, materials and landmarks). An entry fills in when you do something with the thing (see 'what you have learned'); it is kept with the
   world (P.jr, a flat list). Each picture is drawn from the game's
   own model or icon, painted in ochre like the achievements. */
const BION={1:'beaches',2:'plains',3:'jungle',4:'swamps',5:'pine forest',6:'badlands',7:'rocky highlands',8:'volcanic fields',9:'snowfields',10:'tundra',11:'frozen lakes',15:'tall grass'};
const JRG=[['cre','Creatures'],['plant','Plants'],['food','Food'],['mat','Materials'],['tool','Tools'],['gear','Gear'],['build','Builds'],['land','Places'],['story','Story']];
const JRE=[];
/* creatures: k, name, words; danger/strength/where/gives come from the game's own numbers */
[['compy','Compsognathus','A tiny dinosaur, about the size of a chicken. Compys live in groups and eat leftover meat and eggs. They run away from you. Hatch a compy egg in a nest box to get a pet compy! You can find your pets on the map.'],
 ['raptor','Raptor','A fast hunter that lives in a pack. If one chases you, the others come too.'],
 ['imperobator','Imperobator','A raptor that lives in the snow. It hunts in packs.'],
 ['terrorbird','Terror bird',"A tall bird that can't fly. It has a big hooked beak and runs very fast."],
 ['saber','Sabre-toothed cat','A big cat with long, sharp teeth. It lives where it is cold.'],
 ['bear','Cave bear','A huge bear that sleeps deep in a cave. Walk past quietly. Running or breaking rock close by wakes it up!'],
 ['rex','Tyrannosaurus rex','The biggest hunter on the island. It hunts alone. Stay away if you can!'],
 ['spino','Spinosaurus','A giant with a big sail on its back. It catches fish in rivers and swamps, but it hunts on land too.'],
 ['trike','Triceratops','A plant eater with three horns. It lives in a herd and charges if you get too close. Hatch an egg in a nest box to raise your own: it guards you.'],
 ['pachyrhino','Pachyrhinosaurus','A plant eater with a thick, bumpy nose. It lives in the cold and charges if it gets scared. Hatch an egg in the snow to raise your own: it knocks hunters back and dazes them.'],
 ['stego','Stegosaurus','A slow plant eater with plates on its back. It swings its spiky tail if you get too close.'],
 ['pachy','Pachycephalosaurus','A plant eater with a hard, round head. It head-butts anything that bothers it.'],
 ['para','Parasaurolophus','A gentle plant eater with a long crest on its head. It honks and runs away when scared. Hatch an egg in a nest box to raise your own.'],
 ['bronto','Brachiosaurus','The biggest animal on the islands. It is gentle, but it stomps if you make it angry.'],
 ['mammoth','Woolly mammoth','A huge, hairy elephant that lives in the snow. Hold grain and walk up to a calf to win it over. If you run, its mother charges.'],
 ['aurochs','Aurochs','Wild cows. The bulls charge to keep the herd safe.'],
 ['santuccimeryx','Santuccimeryx','A small, shy deer. It runs away fast.'],
 ['quetz','Quetzalcoatlus','A huge flying reptile. It walks on the ground looking for small animals to eat.'],
 ['ptero','Pterodactyl','Small flying reptiles that nest on high rocks. They dive at you if you go near their eggs.'],
 ['elasmo','Elasmosaurus','A sea reptile with a very long neck. It hunts swimmers and rafts in deep water, and fights back when a kronosaurus comes for it.'],
 ['krono','Kronosaurus','A huge hunter of the sea. Be careful in deep water!'],
 ['leeds','Leedsichthys','The biggest fish in the sea. It follows the schools of fish and cruises through them with its huge mouth open, swallowing them whole. It is harmless.'],
 ['archelon','Archelon',"A giant sea turtle. It is slow and won't hurt you."]].forEach(([k,n,d])=>JRE.push({id:'c:'+k,g:'cre',k,n,d,src:{md:k}}));
[['rex','Apex T-rex','The oldest and biggest T-rexes, dark and covered in scars. One roams the main island; a pair rules Apex Island.'],
 ['spino','Apex spinosaurus','The biggest spinosaurus, with a near-black sail. One roams the main island; another hunts the lagoon of Apex Island.'],
 ['raptor','Apex raptor','Big, near-black raptors with dark green-grey stripes. A pack hunts Apex Island.'],
 ['terrorbird','Apex terror bird','A huge black terror bird with a dark green-grey crest. It stalks Apex Island.'],
 ['saber','Apex saber-tooth','A big smoky-black saber-tooth cat with dark green-grey stripes. It hunts Apex Island.'],
 ['krono','Apex kronosaurus','The biggest kronosaurus, near-black with a pale grey belly. It rules the lagoon inside Apex Island\'s crater.'],
 ['elasmo','Apex elasmosaurus','Big, near-black elasmosaurs with dark green-grey markings. A pair hunts the lagoon inside Apex Island\'s crater.'],
 ['quetz','Great quetzalcoatlus','The giant flying reptile that rules the Screaming Rocks. Its crest is a dark green-grey.']].forEach(([k,n,d])=>JRE.push({id:'ca:'+k,g:'cre',k,n,d,apex:1,src:{md:k,apex:1}}));
/* plants */
[['tree','Broadleaf tree','Chop it for logs. When it falls, you also get sticks and tree seeds.',['tree'],'log,wood,tseed'],
 ['pine','Pine','A tall tree that stays green all year. Chop it for logs.',['pine'],'log,wood,tseed'],
 ['cyp','Swamp cypress','A tree that grows in swamps, with its roots in the water.',['cyp'],'log,wood,tseed'],
 ['palm','Palm','Shake it for coconuts, or chop it for logs.',['palm'],'coco,log,wood'],
 ['anc','Ancient tree','A giant of the warmer forests. Its hard wood wears out axes fast!',['anc'],'alog,wood'],
 ['dead','Dead tree','A bare, grey tree. It still gives good wood.',['dead'],'log,wood,tseed'],
 ['spine','Snow pine','A pine tree that grows in the snow.',['spine'],'log,wood,tseed'],
 ['bush','Berry bush','Pick berries, then strip the fiber. A sickle cuts it all at once. Each cleared bush has a 25% chance to drop a seed.',['bush'],'berry,fiber,bseed'],
 ['tall','Tall grass','Long grass you can cut for fiber. Animals hide in it, and so can you!',null,'fiber'],
 ['wheat','Wheat','Plant wheat seeds in dug-up ground. When it grows, cut it for grain.',null,'grain,wseed'],
 ['reed','Reeds','Tall plants that grow in swamps.',null,''],['cattail','Cattails','Plants that grow at the edge of lakes and ponds.',null,''],
 ['lily','Lily pads','Flat leaves that float on lakes and ponds.',null,''],['fern','Ferns','Leafy plants that grow under the trees.',null,''],
 ['flower','Wildflowers','Pretty flowers on the plains.',null,'']].forEach(([k,n,d,pk,gv])=>JRE.push({id:'p:'+k,g:'plant',k,n,d,gives:gv,src:pk?{md:pk[0]}:k==='wheat'?{ico:'grain'}:{spr:k}}));
[['berry','Picked from berry bushes.'],['coco','Shaken from palm trees.'],['raw','Cut from an animal. Cook it first!'],['meat','Raw meat cooked on a fire.'],
 ['egg','Found in nests.'],['cegg','An egg cooked on a fire.'],['cmpegg','Put it in a nest box and it hatches into a pet compy.'],['paraegg','Put it in a nest box and raise the parasaurolophus that hatches.'],['trikegg','Put it in a nest box and raise the triceratops that hatches. It fights off hunters for you.'],['prhegg','Put it in a nest box in the snow, or it will not hatch. It hatches into a pachyrhinosaurus.'],['qtzegg','From one nest at the Screaming Rocks, back 4 days after it is taken. Hatch it in a nest box and raise a quetzalcoatlus. You can only have one.'],['fish','Catch it with a spear or a fish trap.'],
 ['cfish','Fish cooked on a fire.'],['jerky','Meat dried on a drying rack. It lasts a long time.'],['dfish','Fish dried on a drying rack.'],
 ['grain','Cut from wheat. Feed it to two of your plant eaters in a pen and they lay.'],['cake','Bake two grain and one raw meat on a fire. Restores hunger and stamina.'],['flatbread','Grain cooked on a fire.'],['broth','Meat and water cooked together. It warms you up.'],
 ['fbroth','Fish and water cooked together. It warms you up.'],['water','Get it from lakes, streams or a rain catcher. Carry it in a waterskin.'],
 ['heal','Berries and fiber cooked into a paste. Use it when you are hurt.']]
 .forEach(([k,d])=>JRE.push({id:'f:'+k,g:'food',k,n:k==='heal'?'Berry poultice':NAMES[k],d,src:{ico:k}}));
/* materials */
[['wood','Found on the ground in the woods, and from fallen trees.'],['log','Chopped from trees.'],['alog','Use like regular logs. They burn twice as long. Save 30 for the Great Canoe.'],['tstick','A stick dipped in the tar pit. Makes tar torches and fire arrows. Save 30 for the Great Canoe.'],['stone','Picked up from the ground, or broken off big rocks with a pick.'],
 ['rock','A big rock. Hit it with a pick to get stone.','boulder'],['fiber','Cut from tall grass and berry bushes.'],['cord','Made by twisting fiber together.'],
 ['hide','Skin a carcass with a knife. Cure the hide on a tanning rack.'],['shaped','Shape two bones at a craft bench.'],['ingot','Smelt two meteorite iron in a furnace. An ancient log fuels two ingots.'],
 ['leather','Cure a hide on a tanning rack.'],
 ['miron','Iron that fell from the sky. Heavy and hard: it makes the best tools and armour.'],['crystal','Glowing crystals from deep in a cave. Break them off with a pick. They grow back in a few days.'],['bone','Taken from an animal after the meat is gone.'],['bmeal','Crushed bone. It helps crops grow faster.'],
 ['bseed','Plant it to grow a berry bush.'],['wseed','Plant it in dug-up ground to grow wheat.'],['tseed','Plant it to grow a tree.']]
 .forEach(([k,d,b])=>JRE.push({id:'m:'+k,g:'mat',k,n:b?'Boulder':NAMES[k],d,gives:b?'stone':'',src:b?{md:'rock'}:{ico:k}}));
/* tools and weapons: learned when you first own one */
[['club','A heavy stick. Your first weapon. It knocks animals back.'],['bclub','A big bone on a handle. It hits harder than the wooden club.'],
 ['iclub','A lump of iron on a handle. The hardest-hitting club.'],['iknife','A blade of sky iron. Skins animals and lasts longest.'],
 ['iaxe','An iron axe. Chops trees fastest.'],['ipick','An iron pick. Breaks rocks fastest.'],['ispear','An iron point. The hardest-hitting weapon of all.'],
 ['iarrow','Iron-tipped arrows. They hit hardest, and your bow uses them first.'],
 ['knife','A sharp stone. Use it to skin animals for hide.'],['bknife','A sharp bone blade. Skins animals and lasts longer.'],
 ['axe','Chops trees for logs, twice as fast as your hands.'],['baxe','A bone axe. Chops trees and hits harder than the stone axe.'],
 ['pick','Breaks big rocks for stone, twice as fast.'],['bpick','A bone pick. Breaks rocks and hits harder.'],
 ['spear','A long stick with a stone point. Hit from further away, or spear fish.'],['bspear','A long bone point. The hardest-hitting spear.'],
 ['bow','Shoots arrows at animals from far away.'],['bbow','A strong bow with bone tips.'],
 ['arrow','Stone-tipped arrows for your bow. You can pick some up again.'],['barrow','Bone-tipped arrows. They hit harder, and your bow uses them first.'],
 ['mallet','A heavy stone hammer. Fixes your walls and gates.'],['sickle','A curved stone blade. Cuts grass and bushes for lots of fiber.'],
 ['hoe','Till a green tile to plant seeds. Hoe a gold tile to restore the ground and recover the seed.'],['shovel','A wooden spade. Plants trees and digs out stumps.'],
 ['torch','Keeps hunters away. A held or planted torch adds 10% cold protection. Use a campfire or warm broth to thaw.'],
 ['ttorch','A torch dipped in tar. It is brighter and lasts three times as long.'],['farrow','Burning arrows for your bow. Hold them to shoot. Fire scares hunters off. Water puts it out.'],['flask','A leather bag for water. Fill it at a lake for drinks on the go.'],
 ['map','Your map of the islands, drawn on a hide. It fills in as you explore.']]
 .forEach(([k,d])=>JRE.push({id:'t:'+k,g:'tool',k,n:TNAME[k]||NAMES[k],d,src:{ico:k}}));
/* things you wear: learned when you first own one (in your pack or worn) */
[['skull','A big skull worn on your head. Animals hurt you a bit less.'],['larmor','Leather armour. Animals hurt you a quarter less.'],
 ['barmor','Leather armour covered in bone. Animals hurt you half as much.'],['saddle','For a fully grown pet you can ride. Take it off to use on another.'],['lamp','Lights up the dark around you while it is in your pack. It never burns out.'],['flute','Play it under open sky and your quetzalcoatlus comes to you. A young one comes running.'],['fcoat','Slows chilling by 75%. Heat builds up 40% faster.'],
 ['hcap','Adds 10% cold protection and 10% heat buildup. Wears down in snow.'],
 ['hmoc','Walk and run 5% faster. Adds 5% cold protection and 15% heat buildup.'],
 ['lmoc','Walk and run 15% faster without extra heat.'],
 ['pouch','A leather pouch on your belt. It gives you 4 more slots.'],
 ['ihelm','An iron cap. Animals hurt you a quarter less.'],['iarmor','Leather armour under an iron breastplate. Animals do only a third of their damage.']]
 .forEach(([k,d])=>JRE.push({id:'g:'+k,g:'gear',k,n:NAMES[k],d,src:{ico:k}}));
/* things you build: learned the first time you place one (the raft when you make it) */
[['fire','Light, warmth and cooking. Tap to cook or collect food. Hold Use to pack up the fire.'],['bench','A work table. Stand at it to make better things.'],
 ['spike','Sharp stakes. They hurt anything that pushes on them.'],['logw','A strong wall of logs.'],['stonew','The strongest wall. Mend it with the stone mallet.'],
 ['gate','A gate in your wall. It opens for you and your compys, not for wild animals.'],['bgate','Two wide doors. Big pets fit through, and you can ride in. Put a nest box in your fence and pets can roam in there.'],['basket','Keeps your things safe.'],['lean','A shelter. Save here in the day and sleep here at night.'],
 ['tent','A cosy tent made of hides. Save and sleep here.'],['furnace','Load ore and logs, then smelt one or all. Two ore make an ingot. Ancient logs fuel two ingots.'],['rack','Turn hides into leather.'],['dry','Hang raw meat or fish on it to make jerky or dried fish.'],
 ['rain','Catches rain for you to drink.'],['seat','Sit on it by the fire to rest faster.'],['fwp','Stack logs here. A campfire next to it feeds itself.'],
 ['cairn','A pile of stones. Give it a name and it shows on your map.'],['nbox','Put a pet egg in it and it hatches into a pet, which stays on that island. Feed two grown ones in a closed pen with a box and they lay. Not in the snow, nor on the volcano island. Compys warn you about hunters and dig up small finds.'],
 ['trap','Set it in shallow water and it catches fish for you.'],['raft','Paddle across the sea to the other islands. Watch out for kronosaurus!'],
 ['gcanoe','A great canoe for the open sea. Launch it from a beach, load it with food and water, then sail.']]
 .forEach(([k,d])=>{const r=REC.find(r=>r.id===k);JRE.push({id:'b:'+k,g:'build',k,n:r?r.n:k,d,src:{ico:'k'+k}})});
/* landmarks */
[['skel','The bones of a giant dinosaur that died long ago.','lmskel'],
 ['rook','High rocks where flying reptiles nest. A giant one rules here, and the small ones guard their eggs. One nest holds a tall blue egg. The giant lets nobody fly near.','lmrook'],
 ['spring','Hot water with a geyser. The shallow water heals you, but deep water burns!',null],
 ['look','A tall rock covered in vines. Climb to the top to see far away.','lmlook'],
 ['tar','A pool of sticky black tar. Animals that walk in get stuck.','lmtar'],
 ['tusk','Old mammoth bones and tusks lying in the snow.','lmtusk'],
 ['volc','A mountain of fire on the fire isle. Smoke pours out of the top.',null],
 ['cave','A dark cave under the main island, with old paintings on its walls. Bring a torch!','cvm'],
 ['life','A giant tree on the green isle, older than anything else. No axe can cut it.','lmlife']]
 .forEach(([k,d,m])=>JRE.push({id:'l:'+k,g:'land',k,n:LMT[k]?.what||'Cave',d,src:m?{md:m}:{pool:1}}));
/* how each one treats you, as the game plays it (PCHASE hunters, herd animals that defend themselves, the timid) */
const JTEMP={bear:'Hunts you if you wake it',leeds:'Harmless: it swims off if hurt',compy:'Runs away from you',raptor:'Hunts you when hungry or if you get close',imperobator:'Hunts you when hungry or if you get close',
 terrorbird:'Hunts you when hungry. Hide under trees!',saber:'Hunts you when hungry or if you get close',rex:'Hunts you when hungry, and guards its home',
 spino:'Hunts you when hungry or if you get close',ptero:'Dives at you when hungry or near its eggs',krono:'Hunts swimmers in deep water',
 quetz:'Hunts you in the open when hungry. Hide under trees!',para:'Harmless. It runs away',santuccimeryx:'Harmless. It runs away',archelon:'Harmless'};
/* the story (31): the ten painted stones, as you read them */
/* (dg276) the tribe's own words: they painted each stone where it happened, as they went. nx: what the back shows (the
   hint to the next), the words shown when the stone is turned (dg279) */
const STORY=[['Storm','A storm broke our boat on these rocks. The waves carried us onto this beach.','Giant Bones','Giant bones, with a stone beside them.','by the bones of a giant beast'],
 ['The Giant','We found the bones of a beast bigger than any other. We wondered what could kill something so big.','Smoking Water','Warm water that smokes.','by the hot spring'],
 ['Warm Water','We found water that smokes and is warm. We stood around it to get warm.','Tall Rock','A tall rock that touches the sky.','at the lookout spire'],
 ['Lookout','One of us climbed this tall rock. From the top we saw the whole land and other islands.','Nesting Rocks','Rocks where flying beasts nest.','at the rookery'],
 ['Stolen Eggs','We took eggs from the nests. The flying beasts chased us until we hid under the trees.','Black Pool','A black sticky pool.','by the tar pit'],
 ['Sticky Tar','Beasts that walk into this black pool get stuck. We dipped sticks in the tar. The tar keeps water out.','Frozen Tusks','Giant tusks in the snow.','on the frozen island'],
 ['Long Winter','Winter came. We walked across the frozen island in a long line.','Burning Mountain','A mountain of fire.','by the volcano'],
 ['Fire Mountain','The mountain woke up with fire and smoke. Our homes burned, and we ran.','Biggest Tree','The biggest tree of all.','by the great tree on the green island'],
 ['Building Boats','Under the great tree we cut logs and built boats.','Far Beach','A palm on a far beach, and the open sea.','at the far end of the green island'],
 ['Sail Away','We built a great canoe and sailed away to the edge of the world.','Great Canoe','The great canoe they sailed away in. Build one and follow them!',null]];
/* what the back says: what it shows, then where the next stone waits, by the place's own name in this world (dg280) */
const storyNx=i=>{const[, , ,pic,gen]=STORY[i];if(gen==null)return pic;const nm=typeof tabNextName==='function'?tabNextName(i):'';return`${pic} The ${i===8?'last':'next'} stone waits ${nm?'at '+nm:gen}.`};
STORY.forEach(([n,d],i)=>JRE.push({id:'s:'+i,g:'story',k:String(i),n,d,src:{}}));
const JRI={};JRE.forEach((e,i)=>{e.i=i;JRI[e.id]=e});

/* ---------- what you have learned ----------
   Entries are earned by doing, not by seeing (Tavis): a creature's page by killing one or butchering a carcass, and
   what it gives once you've butchered one; plants by harvesting them (fell the tree, cut the grass, pick the berries,
   take the coconuts); foods and materials by getting them (and water by drinking); places by reaching them. A creature
   you have only seen shows as a faint painting with no name. The archelon can also be learned by watching it nest.
   Small plants you can't harvest (reeds, cattails, lily pads, ferns, flowers) still come from walking among them.
   P.jr (flat strings): 'id' = learned, 's|id' = only seen, 'd|id' = its drops known. P.jrV=2 marks a world started
   with these rules; in older saves every learned creature also shows its drops */
const jrHas=id=>!!(P&&P.jr&&P.jr.includes(id));
const jrSeenOnly=id=>!jrHas(id)&&!!(P&&P.jr&&P.jr.includes('s|'+id));
const jrDrops=id=>jrHas(id)&&(P.jr.includes('d|'+id)||!P.jrV);
function jrAdd(t){if(!P.jr)P.jr=[];if(P.jr.includes(t))return false;P.jr.push(t);jrDirty=1;return true}
function jrSee(id,x,y){if(!P||!JRI[id]||state==='title')return;if(!jrAdd(id))return;JRN++;JNEW++;mapDot()}/* no words over the world: the dot on the map button says there's something new */
function jrGlimpse(id){if(!P||!JRI[id]||state==='title'||jrHas(id))return;jrAdd('s|'+id)}
/* a creature you killed, or a carcass you took something from (that also shows what it gives) */
function jrKill(d){if(!d||!d.k)return;if(JRI['c:'+d.k])jrSee('c:'+d.k,d.x,d.y);if(d.apex&&JRI['ca:'+d.k])jrSee('ca:'+d.k,d.x,d.y)}
function jrHarv(c){if(!c||!c.k)return;for(const id of['c:'+c.k,...(c.apex?['ca:'+c.k]:[])])if(JRI[id]){jrSee(id,c.x,c.y);jrAdd('d|'+id)}}
let JRN=0,jrT=0,JNEW=0;/* JNEW: entries since the Journal tab was last opened (the badge on the map button) */
function jrTick(dt){if(!P||!P.alive||state==='title')return;if((jrT+=dt)<.5)return;jrT=0;
 for(const d of dinos){if(!live(d)||Math.abs(d.x-P.x)>13||Math.abs(d.y-P.y)>11)continue;jrGlimpse('c:'+d.k);if(d.apex)jrGlimpse('ca:'+d.k);
  /* watching an archelon dig its nest or lay */
  if(d.k==='archelon'&&d.ar&&(d.ar.st==='dig'||d.ar.st==='lay')&&Math.hypot(d.x-P.x,d.y-P.y)<10)jrSee('c:archelon',d.x,d.y)}
 const NB=near(P.x,P.y);
 for(const d of NB.d){if(Math.abs(d.x-P.x)>1.6||Math.abs(d.y-P.y)>1.6)continue;if(d.k==='cattail'||d.k==='lily')jrSee('p:'+d.k)}
 /* the small decorations (ferns, reeds, flowers): learned when you walk through the ground where they grow */
 const b=tile(Math.floor(P.x),Math.floor(P.y));if(b===2)jrSee('p:flower');else if(b===3||b===5)jrSee('p:fern');else if(b===4)jrSee('p:reed');
 for(const id of(P.lmF||[])){const L=LMS.find(l=>l.id===id);if(L)jrSee('l:'+L.t)}
 for(const k in P.inv)if(P.inv[k]>0){if(JRI['f:'+k])jrSee('f:'+k);else if(JRI['m:'+k])jrSee('m:'+k);else if(JRI['t:'+k])jrSee('t:'+k)}
 for(const k in TOOLS)if(P[k]>0)jrSee('t:'+k);if(P.flask)jrSee('t:flask');if(P.raftMade)jrSee('b:raft');if(P.map)jrSee('t:map');
 for(const k of Object.keys(WEAR))if(P.inv[k]>0||Object.values(P.worn||{}).includes(k))jrSee('g:'+k);
 if(P.inv.saddle>0)jrSee('g:saddle');if(P.inv.flute>0)jrSee('g:flute');if(P.inv.lamp>0)jrSee('g:lamp');if(inCv(P))jrSee('l:cave')}

/* ---------- the pictures ---------- */
const JRA={};
const icoImg=k=>{const I=ICO[k];if(!I)return null;if(!I.im){I.im=new Image();/* (not ready the first time it's asked for: the page is drawn again once it is) */I.im.onload=()=>{jrDirty=1;if(state==='map'&&mapTab==='journal')jrRender()};I.im.src=I.u}return I.im};
/* painted on the rock exactly like the achievement paintings: a flat side-on outline in one pigment (red ochre for
   creatures, materials and places, yellow ochre for plants and food, white clay for the apex animals), with rough
   edges and worn, uneven colour. Things not yet seen have no picture */
/* hand-drawn cave paintings (Tavis: the model silhouettes read as blobs). Each draws in white on a 138x100 box, side
   on, facing right, ground at about 92; jrMask scales it to the picture. Creatures by k, plants 'p_'+k, places 'l_'+k */
const JPIC=(()=>{const T={};
 const K=(g,s,wob,wm=1)=>{let n0=0;const J=(x,y)=>{if(!wob)return[x,y];n0++;return[x+(fHash(n0,7,31)-.5)*wob,y+(fHash(n0,9,37)-.5)*wob]},
  e=(x,y,rx,ry,a=0)=>{if(!wob){g.beginPath();g.ellipse(x*s,y*s,rx*s,ry*s,a,0,TAU);g.fill();return}const ca=Math.cos(a),sa=Math.sin(a),n=Math.max(8,Math.round((rx+ry)*.9)),P=[];
   for(let i=0;i<n;i++){const t=i/n*TAU,k=1+(fHash(++n0,3,41)-.5)*.22,u=Math.cos(t)*rx*k,v=Math.sin(t)*ry*k;P.push([x+u*ca-v*sa,y+u*sa+v*ca])}c(P)},
  p=P0=>{const P=P0.map(([x,y])=>J(x,y));g.beginPath();P.forEach(([x,y],i)=>i?g.lineTo(x*s,y*s):g.moveTo(x*s,y*s));g.closePath();g.fill()},
  c=P0=>{const P=P0.map(([x,y])=>J(x,y));g.beginPath();const n=P.length,m=i=>[(P[i%n][0]+P[(i+1)%n][0])/2,(P[i%n][1]+P[(i+1)%n][1])/2];let q=m(0);g.moveTo(q[0]*s,q[1]*s);
   for(let i=1;i<=n;i++){const a=P[i%n];q=m(i);g.quadraticCurveTo(a[0]*s,a[1]*s,q[0]*s,q[1]*s)}g.closePath();g.fill()},
  l=(P0,w)=>{const P=wob?P0.flatMap((q,i)=>i?[[(P0[i-1][0]+q[0])/2,(P0[i-1][1]+q[1])/2],q]:[q]).map(([x,y])=>J(x,y)):P0;g.lineWidth=w*wm*s;g.lineCap='round';g.lineJoin='round';g.beginPath();P.forEach(([x,y],i)=>i?g.lineTo(x*s,y*s):g.moveTo(x*s,y*s));g.stroke()},
  t=(x1,y1,x2,y2,w1,w2)=>{w1*=wm;w2*=wm;const dx=x2-x1,dy=y2-y1,L=Math.hypot(dx,dy)||1,nx=-dy/L,ny=dx/L;p([[x1+nx*w1/2,y1+ny*w1/2],[x2+nx*w2/2,y2+ny*w2/2],[x2-nx*w2/2,y2-ny*w2/2],[x1-nx*w1/2,y1-ny*w1/2]]);e(x1,y1,w1/2,w1/2);e(x2,y2,w2/2,w2/2)},
  cut=f=>{g.globalCompositeOperation='destination-out';f();g.globalCompositeOperation='source-over'};return{e,p,c,l,t,cut}};
 const D=(k,f)=>T[k]=(g,s,wob,wm)=>f(K(g,s,wob,wm));
 /* ---- creatures ---- */
 D('compy',({e,t,l})=>{e(70,58,18,10,-.15);t(56,60,12,68,9,1.5);t(82,54,92,40,6,4);e(97,37,8,5,.1);t(100,39,110,41,4,2);
  l([[66,64],[62,78],[68,89],[75,90]],4.5);l([[75,64],[78,78],[74,89],[81,90]],3.5);l([[84,56],[88,62]],2)});
 D('raptor',({e,t,l})=>{e(64,50,20,11,-.2);t(48,54,4,44,10,1.5);t(78,44,90,32,8,5);e(97,30,10,5.5,.1);t(100,33,113,35,4,1.5);
  e(60,58,8,10,.3);l([[60,64],[56,78],[62,89],[73,90]],5);l([[68,62],[73,76],[71,88],[80,90]],4);l([[62,89],[59,84]],2);l([[82,46],[89,53],[93,55]],2.5)});
 D('imperobator',({e,t,l,p})=>{e(64,50,20,11,-.2);t(48,54,8,46,10,2);p([[10,46],[0,38],[4,46],[0,54],[12,50]]);t(78,44,90,32,8,5);e(97,30,10,5.5,.1);t(100,33,113,35,4,1.5);
  for(const[x,y]of[[50,40],[58,38],[66,38],[74,40]])p([[x-4,y+3],[x,y-6],[x+4,y+3]]);e(60,58,8,10,.3);l([[60,64],[56,78],[62,89],[73,90]],5);l([[68,62],[73,76],[71,88],[80,90]],4);
  l([[82,46],[89,53],[93,55]],2.5);p([[84,48],[86,58],[92,56]])});
 D('terrorbird',({e,t,l,p})=>{e(60,48,22,16,-.1);p([[40,40],[18,30],[20,44],[16,54],[40,56]]);t(76,40,88,22,10,8);e(96,19,12,9);
  p([[100,12],[121,17],[121,24],[113,23],[102,26]]);l([[120,17],[123,22],[118,26]],2.5);l([[56,60],[54,76],[58,90],[67,91]],4);l([[65,60],[69,76],[67,90],[76,91]],4)});
 D('saber',({e,t,l,cut})=>{e(64,52,30,13);e(85,51,12,14);e(42,51,12,14);e(103,42,11,9);t(96,40,114,44,9,6);l([[96,34],[99,27],[103,34]],3);
  l([[108,48],[107,61]],2.6);t(32,48,14,62,4,2.5);t(90,60,93,90,8,5);t(80,61,78,90,7,5);t(46,60,44,90,8,5);t(36,60,33,90,7,5);cut(()=>e(105,39,1.4,1.4))});
 D('rex',({e,t,l,p,cut})=>{e(58,46,24,16,-.15);t(38,50,0,60,14,1.5);t(76,40,90,32,15,12);p([[84,20],[118,23],[123,29],[108,33],[119,37],[113,44],[92,43],[82,34]]);
  l([[80,52],[86,58],[90,57]],2.5);e(54,58,10,13,.2);l([[54,66],[50,80],[58,90],[71,91]],8);l([[65,62],[69,78],[67,90],[79,91]],6);cut(()=>e(100,26,1.8,1.8))});
 D('spino',({e,t,l,p,cut})=>{e(62,52,28,12,-.05);p([[38,50],[42,32],[48,24],[55,19],[62,16],[69,15],[76,17],[82,23],[86,33],[88,50]]);
  cut(()=>{for(let x=46;x<=82;x+=6)l([[x,46],[x+(x-64)*.12,22-Math.max(0,8-Math.abs(x-66)*.3)]],1.1)});t(36,55,2,63,11,1.5);t(86,48,100,42,9,7);
  p([[96,37],[125,42],[125,46],[98,49]]);l([[52,60],[45,76],[50,90],[61,91]],7);l([[72,60],[79,76],[77,90],[88,91]],6);l([[90,53],[97,61],[101,61]],3)});
 D('trike',({e,t,c,p,l,cut})=>{e(60,55,28,17);c([[82,30],[98,25],[106,40],[101,57],[89,57],[80,44]]);p([[93,44],[118,52],[121,59],[106,63],[91,61]]);
  t(100,42,121,24,4.5,1);t(105,47,126,33,4,1);t(115,52,121,44,3.5,1);t(34,52,6,60,10,2);
  t(41,65,39,90,9,7);t(53,67,55,90,9,7);t(72,67,70,90,9,7);t(82,64,86,90,9,7);cut(()=>e(104,50,1.6,1.6))});
 D('pachyrhino',({e,t,c,p,cut})=>{e(60,55,28,17);c([[82,32],[96,27],[104,40],[100,57],[89,57],[80,44]]);p([[93,44],[116,52],[119,59],[106,63],[91,61]]);
  e(113,49,6,5);t(86,31,82,15,3.5,1);t(94,28,96,12,3.5,1);t(101,33,108,20,3.5,1);t(34,52,6,60,10,2);
  t(41,65,39,90,9,7);t(53,67,55,90,9,7);t(72,67,70,90,9,7);t(82,64,86,90,9,7);cut(()=>e(104,50,1.6,1.6))});
 D('stego',({e,t,c,p})=>{c([[28,64],[44,40],[70,30],[94,42],[102,62],[60,68]]);
  [[40,42,10],[50,34,13],[61,29,15],[72,29,14],[83,34,12],[92,42,9]].forEach(([x,y,h])=>p([[x-5,y+4],[x,y-h],[x+5,y+4]]));
  t(98,58,108,64,7,5);e(111,64,7,5);t(30,60,4,52,9,2.5);t(12,52,4,40,2.6,.8);t(9,54,0,46,2.6,.8);
  t(44,62,42,90,10,7);t(56,63,58,90,9,7);t(80,61,80,90,8,6);t(90,59,94,90,7,6)});
 D('pachy',({e,t,l})=>{e(62,53,20,12,-.15);t(46,55,8,60,9,1.5);t(76,47,86,39,8,7);e(93,34,11,10);t(99,39,109,43,5,3);
  l([[58,60],[54,76],[60,89],[70,90]],6);l([[67,60],[71,76],[69,89],[78,90]],5);l([[82,52],[87,58]],2.5)});
 D('para',({e,t,l})=>{e(60,52,24,14,-.1);t(38,55,4,61,11,1.5);t(78,46,92,32,9,6);e(98,30,9,5.5,.2);t(93,26,62,8,5,3);
  l([[56,60],[52,76],[58,90],[68,91]],7);l([[66,61],[70,76],[68,90],[77,91]],6);t(80,56,85,90,5,4)});
 D('bronto',({e,t})=>{e(56,64,26,15);t(72,56,104,14,13,7);e(110,11,9,5.5);t(32,66,2,78,10,1.5);
  t(42,71,42,93,10,8);t(53,73,55,93,10,8);t(66,73,66,93,10,8);t(76,69,79,93,10,8)});
 D('bear',({e,c,t,l,p,cut})=>{c([[18,66],[20,46],[34,36],[54,36],[74,24],[92,24],[104,42],[100,70],[64,78],[30,80]]);e(106,46,15,14);p([[112,42],[127,49],[127,58],[110,60]]);e(97,33,5.5,5.5);e(110,32,5,5);
  t(32,66,30,90,13,10);t(50,68,52,90,10,9);t(80,66,79,90,10,9);t(95,62,98,90,13,10);l([[27,91],[41,91]],4);l([[49,91],[61,91]],3.4);l([[76,91],[88,91]],3.4);l([[95,91],[110,91]],4);cut(()=>{e(111,44,1.8,1.8);l([[115,55],[125,55]],1.3)})});
 D('m_crystal',({p,cut,l})=>{p([[58,88],[54,34],[66,14],[78,32],[78,88]]);p([[56,88],[34,54],[34,40],[46,42],[64,80]]);p([[76,88],[92,48],[104,38],[108,52],[90,88]]);p([[40,92],[48,82],[92,82],[102,92]]);cut(()=>{l([[66,18],[66,82]],1.6);l([[38,44],[56,78]],1.4);l([[103,43],[86,80]],1.4)})});
 D('g_lamp',({p,l,c,cut})=>{l([[50,44],[52,22],[69,12],[86,22],[88,44]],3);p([[58,64],[56,42],[64,28],[70,42],[70,64]]);p([[70,64],[74,44],[82,36],[84,48],[80,64]]);c([[40,56],[69,64],[98,56],[92,84],[69,92],[46,84]]);cut(()=>{l([[64,33],[63,58]],1.4);l([[48,72],[69,78],[90,72]],1.8)});
  for(const[a,b,x,y]of[[36,34,24,28],[102,34,114,28],[34,52,20,52],[104,52,118,52]])l([[a,b],[x,y]],2.4)});
 D('l_cave',({c,cut})=>{c([[12,92],[16,64],[32,42],[54,26],[80,24],[104,38],[120,62],[126,92]]);cut(()=>c([[48,94],[48,70],[58,54],[72,50],[86,58],[92,74],[92,94]]))});
 D('mammoth',({e,t,c,l,p,cut})=>{c([[28,68],[32,40],[54,24],[80,28],[96,42],[100,66],[64,72]]);e(97,44,13,14);
  l([[107,50],[112,66],[110,80],[115,87]],5.5);l([[103,57],[115,72],[126,67],[124,58]],3.5);
  for(let x=32;x<=96;x+=7)p([[x,66],[x+4,66],[x+2,74]]);t(39,66,38,93,10,9);t(51,68,53,93,10,9);t(78,68,78,93,10,9);t(90,66,92,93,10,9);
  l([[29,46],[24,58]],2.5);cut(()=>e(100,40,1.6,1.6))});
 D('aurochs',({e,t,l})=>{e(62,52,28,14);e(80,46,13,11);e(104,53,9,8,.4);t(94,48,104,54,10,8);l([[100,45],[106,35],[116,32],[119,38]],3);l([[98,45],[93,35],[97,29]],2.5);
  l([[34,48],[30,60],[30,72]],2.5);e(30,74,2.5,3.5);t(42,62,40,90,7,5);t(52,64,54,90,7,5);t(78,62,76,90,7,5);t(86,61,88,90,6,5)});
 D('santuccimeryx',({e,t,l})=>{e(62,51,22,10);t(77,47,91,31,7,5);e(97,31,8,5,.3);l([[94,25],[92,15],[96,10]],2);l([[92,17],[88,12]],1.8);l([[96,26],[100,22]],2);
  t(46,56,44,90,4.5,3);t(52,58,54,90,4.5,3);t(72,58,70,90,4.5,3);t(78,56,80,90,4.5,3);l([[40,47],[36,42]],3)});
 D('quetz',({e,t,l,p})=>{e(54,58,15,10,-.35);p([[50,50],[70,44],[68,62]]);t(62,54,74,72,7,5);t(74,72,77,92,5,3);l([[46,62],[43,78],[48,92]],4.5);
  t(62,50,84,16,7,4.5);p([[78,18],[84,4],[92,14]]);p([[82,12],[92,10],[126,42],[119,44],[84,20]])});
 D('ptero',({e,t,p})=>{e(69,52,7,11);p([[65,46],[8,28],[3,35],[34,50],[64,60]]);p([[73,46],[130,28],[135,35],[104,50],[74,60]]);
  t(69,42,69,28,5,4);p([[66,30],[69,10],[72,30]]);p([[67,62],[69,74],[71,62]])});
 D('elasmo',({e,t,p})=>{e(66,64,22,11);t(84,60,100,42,8,6);t(100,42,112,24,6,4);e(116,21,6,4);
  p([[80,70],[96,86],[87,88],[74,74]]);p([[52,70],[40,86],[49,88],[60,74]]);t(46,64,20,68,8,1.5)});
 D('krono',({e,t,p,l,cut})=>{e(62,60,28,13);p([[82,47],[128,55],[126,61],[86,71]]);p([[78,70],[96,88],[86,89],[72,74]]);p([[48,70],[36,88],[46,89],[56,74]]);
  t(35,60,8,64,9,1.5);cut(()=>{e(106,54,1.6,1.6);l([[92,62],[124,58]],1.4)})});
 D('archelon',({c,t,p,l,cut})=>{c([[28,66],[42,36],[72,28],[100,38],[106,62],[66,68]]);t(100,53,118,51,10,7);p([[116,46],[127,52],[116,56]]);
  p([[86,63],[112,86],[101,88],[80,69]]);p([[44,63],[27,82],[38,84],[54,67]]);
  cut(()=>{l([[50,40],[56,52],[50,62]],1.6);l([[72,32],[72,50],[70,62]],1.6);l([[92,42],[88,54],[92,62]],1.6);l([[34,52],[100,50]],1.6)})});
 /* ---- plants ---- */
 D('p_tree',({e,t})=>{t(69,92,69,52,11,7);t(69,90,58,94,5,2);t(69,90,80,94,5,2);e(69,36,27,18);e(48,45,16,12);e(90,45,16,12);e(69,20,17,12)});
 D('p_anc',({e,t})=>{t(69,93,69,20,9,4);t(69,91,56,95,5,2);t(69,91,82,95,5,2);t(69,56,50,47,3,2);t(69,53,89,44,3,2);e(48,44,13,6);e(91,41,13,6);e(69,20,25,11);e(50,24,12,7);e(88,24,12,7);e(69,9,14,7)});
 D('p_pine',({t,p})=>{t(69,93,69,78,7,6);p([[38,82],[100,82],[69,52]]);p([[45,64],[93,64],[69,32]]);p([[52,46],[86,46],[69,10]])});
 D('p_spine',({t,p})=>{t(69,93,69,82,7,6);for(const[y,w,h]of[[86,30,20],[70,26,20],[55,21,19],[41,16,18],[28,11,18]])p([[69-w,y+3],[69-w*.6,y-3],[69,y-h],[69+w*.6,y-3],[69+w,y+3],[69+w*.45,y],[69,y+1],[69-w*.45,y]])});
 D('p_cyp',({p,e,l})=>{p([[52,92],[86,92],[75,74],[73,28],[65,28],[63,74]]);e(69,22,30,10);e(48,28,14,7);e(90,28,14,7);e(69,12,16,7);
  for(const[x,a,b]of[[50,32,48],[59,30,54],[79,30,52],[89,32,46]])l([[x,a],[x+1,b]],2);e(42,90,3,5);e(96,89,3,6);l([[24,94],[114,94]],2)});
 D('p_palm',({e,t,l})=>{t(60,93,66,72,8,7);t(66,72,72,50,7,6);t(72,50,80,30,6,5);
  for(const P of[[[80,30],[60,22],[42,32]],[[80,30],[70,13],[54,8]],[[80,30],[94,13],[110,12]],[[80,30],[101,24],[117,37]],[[80,30],[88,42],[91,55]]])l(P,4.5);e(78,35,3.2,3.2);e(84,34,3.2,3.2)});
 D('p_dead',({t,l})=>{t(69,93,69,40,10,5);l([[69,62],[48,42],[40,28]],4.5);l([[48,42],[42,48]],2.5);l([[69,52],[90,32],[96,19]],4.5);l([[90,32],[101,30]],2.5);l([[69,42],[66,18],[60,9]],3.5);l([[66,19],[75,12]],2.5);t(69,90,58,94,5,2);t(69,90,80,94,5,2)});
 D('p_bush',({e,cut})=>{e(69,72,30,17);e(48,74,16,13);e(90,74,16,13);e(69,58,19,14);cut(()=>{for(const[x,y]of[[58,64],[74,60],[86,70],[52,76],[66,74],[80,80],[94,78]])e(x,y,3,3)})});
 /* ---- places ---- */
 D('l_skel',({e,l})=>{l([[6,74],[36,64],[66,58],[94,48],[114,26],[122,18]],3.5);e(126,17,7,4.5);for(let x=42;x<=92;x+=7)l([[x,60-(x-42)*.2],[x+3,74],[x-1,84]],2.6);
  l([[52,62],[49,92]],3.8);l([[86,52],[88,92]],3.8);l([[60,61],[62,92]],3);l([[94,50],[97,92]],3)});
 D('l_rook',({p,e,l,cut})=>{p([[28,93],[38,62],[44,42],[56,30],[78,25],[94,31],[103,52],[110,93]]);cut(()=>{l([[48,56],[70,52],[96,58]],1.6);l([[42,74],[66,70],[104,76]],1.6)});
  e(60,28,11,4.5);e(88,30,9,4);l([[6,22],[14,15],[22,21],[30,15],[38,22]],3);l([[98,14],[106,7],[113,12],[120,7],[128,14]],3)});
 D('l_look',({e,l})=>{for(const[y,r]of[[86,22],[74,18],[62,15],[50,13],[38,12],[28,10]])e(69+(86-y)*.08,y,r,6.5);e(75,18,21,6);l([[84,90],[86,70],[82,52],[85,34],[86,20]],2.5)});
 D('l_volc',({p,e,l})=>{p([[8,94],[52,30],[64,26],[76,27],[88,32],[130,94]]);e(70,20,9,5);e(60,12,7,5);e(74,6,6,4);l([[58,30],[50,52],[54,70]],2.4);l([[80,31],[90,54],[86,72]],2.4)});
 D('l_life',({e,t,l})=>{t(69,95,69,52,30,18);for(const s of[-1,1]){l([[69+s*12,92],[69+s*28,90],[69+s*40,96]],5);l([[69+s*8,56],[69+s*26,42],[69+s*46,36]],5);l([[69+s*4,54],[69+s*12,38],[69+s*22,30]],4)}e(69,28,64,17);e(30,34,24,10);e(108,34,24,10);e(69,15,40,11)});
 D('l_tar',({e,l})=>{e(69,82,50,11);for(let x=46;x<=86;x+=8)l([[x,82],[x+4,62],[x+11,59]],3);e(100,74,8,6);l([[30,80],[22,64],[26,56]],3.5)});
 D('l_tusk',({e,l})=>{e(69,76,14,10);l([[80,80],[100,68],[110,52],[104,43]],5.5);l([[60,80],[42,68],[34,52],[40,43]],5);l([[14,90],[36,86]],3.5);e(14,90,3,3);e(36,86,3,3);l([[96,92],[120,88]],3.5);e(120,88,3,3)});
 D('p_tall',({l})=>{for(const[x,a,b]of[[40,-6,18],[48,4,10],[56,-10,6],[64,2,4],[72,12,8],[80,-4,12],[88,8,16],[96,-2,22],[104,10,26]])l([[x,93],[x+a*.4,60],[x+a,b+20]],3)});
 D('p_wheat',({l,e})=>{for(const[x,a]of[[46,-8],[58,-3],[70,2],[82,6],[94,10]]){l([[x,93],[x+a*.5,50],[x+a,26]],2.6);for(let k=0;k<5;k++){e(x+a-2.2,22+k*5,2.6,4,-.5);e(x+a+2.2,22+k*5,2.6,4,.5)}}});
 D('p_reed',({l})=>{for(const[x,a,t]of[[44,-6,10],[54,2,4],[64,-2,14],[74,6,6],[84,-4,12],[94,4,18]]){l([[x,93],[x+a,t]],2.6);l([[x+a*.6,40],[x+a*.6+8,30]],1.8);l([[x+a*.4,58],[x+a*.4-8,48]],1.8)}});
 D('p_cattail',({l,e})=>{for(const[x,a,t]of[[48,-4,16],[60,2,8],[72,-1,20],[84,4,12]]){l([[x,93],[x+a,t]],2.4);e(x+a*.9,t+12,3.6,9)}l([[38,93],[30,50]],2);l([[96,93],[104,46]],2)});
 D('p_lily',({e,cut,l})=>{e(56,70,24,11);e(92,78,18,8);e(84,58,12,6);cut(()=>{l([[56,70],[80,64]],2.4);l([[92,78],[108,74]],2.2);l([[84,58],[95,55]],2)});
  for(let k=0;k<6;k++){const a=k/6*Math.PI*2;e(60+Math.cos(a)*5,54+Math.sin(a)*3,4,2.4,a)}e(60,52,3,3)});
 D('p_fern',({l})=>{for(const[a,L]of[[-2.4,40],[-2,46],[-1.6,50],[-1.2,46],[-.8,40]]){const x2=69+Math.cos(a)*L,y2=92+Math.sin(a)*L;l([[69,92],[69+Math.cos(a)*L*.6,92+Math.sin(a)*L*.7-8],[x2,y2]],2.6);
  for(let k=1;k<6;k++){const u=k/6,x=69+(x2-69)*u,y=92+(y2-92)*u-6*Math.sin(u*3.1);l([[x,y],[x-6,y-3]],1.6);l([[x,y],[x+6,y-3]],1.6)}}});
 D('p_flower',({l,e,cut})=>{for(const[x,y,h]of[[46,40,0],[66,28,1],[88,44,0],[104,34,1]]){l([[x,93],[x+2,y]],2.2);l([[x+1,70],[x-8,64]],1.8);for(let k=0;k<5;k++){const a=k/5*Math.PI*2+h;e(x+2+Math.cos(a)*5,y+Math.sin(a)*5,4,4)}cut(()=>e(x+2,y,2,2))}});
 /* ---- foods and materials (Tavis's picks: the icons read badly) ---- */
 D('f_berry',({e,l,p,cut})=>{l([[69,22],[68,36]],2.4);p([[68,26],[52,14],[48,24]]);p([[70,26],[88,16],[90,26]]);
  l([[68,36],[58,44]],2);l([[68,36],[80,44]],2);for(const[x,y]of[[54,48],[69,46],[84,48],[61,62],[77,62],[69,76]])e(x,y,9.5,9.5);cut(()=>{for(const[x,y]of[[50,44],[65,42],[80,44],[57,58],[73,58],[65,72]])e(x,y,2.2,2.2)})});
 D('f_egg',({c,cut,e})=>{c([[69,16],[88,32],[92,58],[82,80],[56,80],[46,58],[50,32]]);cut(()=>{for(const[x,y]of[[62,34],[76,44],[60,56],[80,64],[68,70],[72,28]])e(x,y,2,1.6)})});
 D('f_cegg',({c,e,cut})=>{c([[26,60],[36,40],[60,32],[86,30],[110,44],[114,64],[94,78],[62,80],[36,76]]);cut(()=>e(70,55,17,13));e(70,55,12,9);cut(()=>e(66,52,3,2))});
 D('f_meat',({c,e,t,l,cut})=>{c([[28,62],[38,44],[64,38],[90,46],[96,66],[78,82],[48,82]]);t(90,58,112,70,8,6);e(114,66,5,5);e(114,75,5,5);cut(()=>{l([[44,56],[60,52]],1.8);l([[52,68],[74,64]],1.8)});l([[56,30],[52,22],[58,14],[54,6]],2.4);l([[70,28],[66,20],[72,12],[68,4]],2.4);l([[84,30],[80,22],[86,14],[82,6]],2.4)});
 D('f_jerky',({l,cut})=>{for(const y of[34,54,74])l([[26,y],[44,y-5],[62,y+3],[80,y-4],[98,y+3],[112,y-2]],9);cut(()=>{for(const y of[34,54,74])for(const x of[40,58,76,94])l([[x,y-2],[x+3,y+2]],1.4)})});
 D('f_cake',({e,l,cut})=>{e(69,66,39,20);e(69,54,41,22);for(let j=0;j<18;j++){const a=j*TAU/18;e(69+39*Math.cos(a),54+19*Math.sin(a),5,4)}cut(()=>{e(69,54,36,17)});e(69,53,32,15);cut(()=>{for(const x of[53,66,79])l([[x,58],[x+7,48]],4)})});
 D('f_flatbread',({e,cut})=>{e(69,58,44,20);cut(()=>{e(69,55,40,16)});e(69,55,37,14);cut(()=>{for(const[x,y,r]of[[54,50,4],[76,48,3],[88,58,4],[62,62,3],[44,58,2.5],[96,50,2.5],[72,58,2]])e(x,y,r,r*.7)})});
 D('f_broth',({e,p,l,cut})=>{p([[28,54],[110,54],[102,76],[86,86],[52,86],[36,76]]);e(69,54,41,8);cut(()=>e(69,54,35,5.5));e(69,55,32,4);cut(()=>{e(56,55,4,2);e(76,54,5,2.2);e(88,56,3,1.6)});l([[56,30],[52,22],[58,14],[54,6]],2.4);l([[70,28],[66,20],[72,12],[68,4]],2.4);l([[84,30],[80,22],[86,14],[82,6]],2.4)});
 D('f_fbroth',({e,p,l,cut})=>{p([[28,54],[110,54],[102,76],[86,86],[52,86],[36,76]]);e(69,54,41,8);cut(()=>e(69,54,35,5.5));e(69,55,32,4);cut(()=>{e(66,55,9,2.2);p([[74,55],[82,52],[82,58]])});l([[56,30],[52,22],[58,14],[54,6]],2.4);l([[70,28],[66,20],[72,12],[68,4]],2.4);l([[84,30],[80,22],[86,14],[82,6]],2.4)});
 D('m_log',({p,e,cut})=>{for(const[y,x]of[[70,0],[48,10]]){p([[22+x,y-11],[98+x,y-11],[98+x,y+11],[22+x,y+11]]);e(22+x,y,5,11);e(98+x,y,8,11)}
  cut(()=>{for(const[y,x]of[[70,0],[48,10]]){e(98+x,y,5,7.5);e(98+x,y,1.6,2.2)}});e(108,48,3,4.5);e(98,70,3,4.5);cut(()=>{for(const[y,x]of[[70,0],[48,10]]){e(98+x,y,1.2,1.8)}})});
 D('b_gcanoe',({p,l,cut})=>{p([[14,62],[22,74],[44,82],[69,84],[94,82],[116,74],[124,62],[112,68],[92,73],[69,75],[46,73],[26,68]]);l([[22,66],[116,66]],3.5);
  l([[69,68],[69,8]],3);p([[42,15],[96,15],[99,52],[39,52]]);l([[34,13],[104,13]],3);l([[34,54],[104,54]],3);l([[69,8],[20,62]],1.3);
  cut(()=>{l([[57,17],[57,50]],1.3);l([[78,17],[79,50]],1.3);l([[42,28],[97,28]],1.3);l([[41,40],[98,40]],1.3)})});/* double canoe, square patchwork sail (dg294) */
 D('m_tstick',({e,t})=>{t(26,86,92,30,4,3);e(98,25,11,9);e(104,36,3,5);e(93,35,2,3)});
 D('m_alog',({p,e,cut})=>{for(const[y,x]of[[70,0],[48,10]]){p([[22+x,y-11],[98+x,y-11],[98+x,y+11],[22+x,y+11]]);e(22+x,y,5,11);e(98+x,y,8,11)}
  cut(()=>{for(const[y,x]of[[70,0],[48,10]]){e(98+x,y,5,7.5);e(98+x,y,1.6,2.2)}});e(108,48,3,4.5);e(98,70,3,4.5);cut(()=>{for(const[y,x]of[[70,0],[48,10]]){e(98+x,y,1.2,1.8)}})});
 D('m_cord',({l,cut})=>{const P=[];for(let a=0;a<15.5;a+=.45){const r=10+a*2.6+Math.sin(a*2.3)*2.5;P.push([66+Math.cos(a)*r*1.15+a*.6,58+Math.sin(a)*r*.8])}
  P.push([112,74],[120,86]);l(P,5.5);cut(()=>{for(let k=3;k<P.length-2;k+=3)l([[P[k][0]-1.5,P[k][1]-1.5],[P[k][0]+1.5,P[k][1]+1.5]],1.2)})});
 D('m_fiber',({l,e})=>{for(let k=0;k<9;k++){const o=(k-4)*3.2;l([[26,46+o],[50,50+o*.6],[69,56+o*.2],[90,52+o*.6],[112,44+o]],2)}e(69,56,5,12)});
 D('m_bmeal',({c,l,e,cut})=>{c([[22,88],[30,80],[38,77],[44,70],[52,66],[58,60],[66,55],[73,57],[80,61],[88,66],[96,71],[104,77],[112,82],[116,88]]);
  cut(()=>{for(let k=0;k<16;k++)e(36+((k*37)%64),72+((k*13)%14),1.5,1.3)});for(const[x,y]of[[18,84],[26,92],[110,92],[118,80],[104,70],[34,70]])e(x,y,1.8,1.6);
  l([[86,42],[102,34]],3.6);e(85,39,3.2,3.2);e(85,46,3,3);e(103,31,3.2,3.2);e(104,37,3,3)});
 D('f_paraegg',({c,e,l,cut})=>{c([[70,12],[90,26],[98,52],[88,72],[70,78],[52,72],[42,52],[50,26]]);cut(()=>{for(const[x,y,a,b]of[[62,26,6,3.4],[78,34,4.6,3],[54,44,4,5.4],[70,50,7,4],[86,54,3.6,5],[60,64,5.4,3],[78,68,5,2.8],[72,20,2.4,1.8]])e(x,y,a,b)});
  for(const[a,b,cc,d]of[[22,78,112,84],[28,86,108,76],[34,74,96,90],[20,84,66,92],[74,92,120,80]])l([[a,b],[(a+cc)/2,(b+d)/2+6],[cc,d]],2.6)});
 D('f_qtzegg',({c,e,l,cut})=>{c([[70,6],[84,16],[95,40],[96,60],[87,76],[70,82],[53,76],[44,60],[45,40],[56,16]]);cut(()=>{for(const[x,y,a,b]of[[60,58,6,4],[78,64,7,5],[66,70,6,3],[84,52,4,5],[54,68,3.6,3],[74,48,4,3],[62,40,3,2.4],[78,34,2.4,2],[68,24,1.8,1.6]])e(x,y,a,b)});
  for(const[a,b,cc,d]of[[20,82,116,88],[26,90,112,78],[32,76,102,94],[18,88,70,96],[76,96,122,84]])l([[a,b],[(a+cc)/2,(b+d)/2+6],[cc,d]],2.6)});
 D('f_prhegg',({c,e,l,cut})=>{c([[70,14],[88,26],[98,48],[92,68],[70,78],[48,68],[42,48],[52,26]]);cut(()=>{for(const[x,y,a,b]of[[62,30,3,5],[80,36,6,3.4],[56,50,6,4],[74,52,4,6],[88,58,3.4,4.4],[64,68,5,3],[80,70,3.4,2.6]])e(x,y,a,b)});
  for(const[a,b,cc,d]of[[20,80,116,86],[26,88,112,76],[32,74,102,92],[18,86,70,94],[76,94,122,82]])l([[a,b],[(a+cc)/2,(b+d)/2+6],[cc,d]],2.6)});
 D('f_trikegg',({c,e,l,cut})=>{c([[69,10],[92,22],[103,48],[95,70],[70,80],[45,70],[37,48],[47,22]]);cut(()=>{for(const[x,y,a,b]of[[58,24,7,3],[82,30,5,4.4],[50,46,5,6],[72,48,8,3.6],[91,52,4,6],[60,66,6,3],[82,68,5.4,3]])e(x,y,a,b)});
  for(const[a,b,cc,d]of[[20,80,116,86],[26,88,112,76],[32,74,102,92],[18,86,70,94],[76,94,122,82]])l([[a,b],[(a+cc)/2,(b+d)/2+6],[cc,d]],2.6)});
 D('f_cmpegg',({c,l,e,cut})=>{c([[69,20],[82,32],[84,54],[76,70],[62,70],[54,54],[56,32]]);cut(()=>{for(const[x,y,r]of[[64,32,2.6],[74,38,2],[62,46,2.2],[76,52,2.8],[66,58,2],[72,64,1.8],[70,28,1.6],[60,56,1.6]])e(x,y,r,r*.8)});
  for(const[a,b,cc,d]of[[30,72,108,78],[34,80,104,70],[40,68,100,84],[28,78,70,86],[70,86,110,74]])l([[a,b],[(a+cc)/2,(b+d)/2+6],[cc,d]],2.6)});
 D('m_bone',({t,e})=>{t(40,66,98,40,9,8);e(36,62,7,7);e(41,72,7,7);e(98,34,7,7);e(103,44,7,7)});
 /* ---- tools and weapons ---- */
 D('t_club',({t,cut,e})=>{t(32,86,98,22,7,17);cut(()=>{e(70,52,2.4,1.6);e(84,38,2,1.4);e(58,64,1.8,1.3)})});
 D('t_bclub',({t,e,cut,l})=>{t(32,86,66,52,6,6);t(64,54,98,22,10,9);e(99,16,7,7);e(105,24,7,7);cut(()=>{l([[58,52],[66,60]],1.6);l([[62,48],[70,56]],1.6)})});
 D('t_knife',({t,p,cut,l})=>{t(30,82,56,60,8,7);p([[48,62],[64,38],[108,14],[92,46],[64,70]]);cut(()=>{l([[50,58],[56,64]],1.6);l([[46,62],[52,68]],1.6)})});
 D('t_bknife',({t,p,e,cut,l})=>{t(30,82,56,60,8,7);p([[50,60],[96,18],[108,22],[66,70]]);e(56,62,5,5);cut(()=>{l([[50,58],[56,64]],1.6)})});
 D('t_axe',({t,p,cut,l})=>{t(36,90,84,20,6,5);p([[70,32],[94,20],[110,40],[86,46]]);cut(()=>{l([[74,30],[80,38]],1.6);l([[78,26],[84,34]],1.6)})});
 D('t_baxe',({t,c,cut,l})=>{t(36,90,84,20,6,5);c([[72,30],[92,16],[112,26],[110,46],[90,48],[96,36]]);cut(()=>{l([[74,30],[80,38]],1.6)})});
 D('t_pick',({t,p,cut,l})=>{t(46,92,72,30,6,5);p([[30,30],[72,24],[118,42],[74,32]]);cut(()=>{l([[66,26],[70,34]],1.6)})});
 D('t_bpick',({t,c,cut,l})=>{t(46,92,72,30,6,5);c([[28,40],[48,24],[74,22],[102,28],[120,46],[96,34],[72,30],[48,30]]);cut(()=>{l([[66,24],[70,32]],1.6)})});
 D('t_spear',({l,p,cut})=>{l([[14,92],[100,22]],4.2);p([[96,26],[118,8],[106,30]]);p([[94,22],[112,6],[102,26]]);cut(()=>{l([[92,26],[96,30]],1.4)})});
 D('t_bspear',({l,p,cut})=>{l([[14,92],[94,26]],4.2);p([[90,26],[124,4],[100,34]]);p([[104,20],[100,12],[110,16]]);cut(()=>{l([[88,28],[92,32]],1.4)})});
 D('t_bow',({l})=>{l([[52,8],[38,30],[34,50],[38,70],[52,92]],5.5);l([[52,8],[52,92]],1.6)});
 D('t_bbow',({l,e})=>{l([[52,8],[38,30],[34,50],[38,70],[52,92]],6.5);l([[52,8],[52,92]],1.6);e(53,7,4.5,4.5);e(53,93,4.5,4.5)});
 D('t_arrow',({l,p})=>{for(const o of[-14,0,14]){l([[24,80+o],[102,28+o]],2.6);p([[98,30+o],[114,20+o],[104,36+o]]);p([[24,80+o],[16,78+o],[22,86+o]]);p([[30,76+o],[22,74+o],[28,82+o]])}});
 D('t_barrow',({l,p})=>{for(const o of[-14,0,14]){l([[24,80+o],[98,30+o]],2.6);p([[94,32+o],[118,16+o],[100,38+o]]);p([[104,30+o],[100,24+o],[108,26+o]]);p([[24,80+o],[16,78+o],[22,86+o]]);p([[30,76+o],[22,74+o],[28,82+o]])}});
 D('t_mallet',({t,c,cut,l})=>{t(34,90,70,40,6,5);c([[56,40],[66,22],[90,18],[104,30],[96,48],[72,50]]);cut(()=>{l([[64,40],[70,46]],1.6)})});
 D('t_sickle',({t,l})=>{t(30,88,52,64,7,6);l([[52,64],[62,40],[80,26],[100,24],[112,34]],7)});
 D('t_hoe',({l,p,cut})=>{l([[22,92],[96,20]],4.5);p([[88,24],[104,22],[116,46],[102,50]]);cut(()=>{l([[92,22],[96,28]],1.4)})});
 D('t_shovel',({l,c})=>{l([[28,10],[62,52]],5);l([[22,12],[34,8]],5);c([[56,46],[72,40],[96,70],[90,90],[70,92],[56,64]])});
 D('t_torch',({t,e,p,cut,l})=>{t(46,94,70,46,6,5);e(72,42,8,9);cut(()=>{l([[66,40],[78,44]],1.4);l([[66,46],[78,48]],1.4)});p([[58,38],[62,16],[70,26],[76,2],[84,22],[90,16],[88,38]])});
 /* tar torch: a fat glob of tar with a drip, a gap, then a taller flame than the plain torch's */
 D('t_ttorch',({t,p,c,cut,l})=>{t(42,98,66,58,6,5);c([[57,60],[54,48],[62,43],[76,42],[86,48],[83,59],[71,64]]);l([[80,56],[82,70]],1.8);cut(()=>l([[52,43],[70,38],[90,43]],1.5));
  p([[60,37],[50,18],[62,25],[64,4],[74,17],[84,-10],[87,14],[99,4],[95,25],[84,38]])});
 /* a fire arrow in flight: the flames stream back from its head on both sides of the shaft (q: along it from the tip, across it) */
 D('t_farrow',({l,p,cut})=>{const q=(u,v)=>[126-.83*u-.56*v,14+.56*u-.83*v];
  p([q(22,0),q(26,12),q(48,23),q(43,12),q(72,16),q(60,4),q(60,-4),q(72,-14),q(43,-11),q(48,-21),q(26,-12)]);cut(()=>l([q(16,0),q(70,0)],4.8));
  l([q(8,0),q(128,0)],2.6);p([q(0,0),q(20,10),q(15,0),q(20,-10)]);for(const s of[1,-1])p([q(108,0),q(115,10*s),q(134,10*s),q(127,0)])});
 D('t_flask',({c,l,t})=>{c([[44,48],[58,34],[84,34],[98,50],[94,82],[70,92],[46,82]]);t(66,34,70,18,9,7);l([[60,20],[46,12],[40,26],[50,40]],2.4)});
 /* ---- builds ---- */
 D('b_fire',({e,l,p})=>{for(const x of[32,46,60,74,88,102])e(x,84,7,5);l([[44,80],[74,44]],5);l([[94,80],[66,44]],5);l([[70,82],[70,42]],5);p([[56,54],[62,32],[68,42],[72,18],[78,38],[84,32],[84,54]])});
 D('b_bench',({p,t,cut,l})=>{p([[22,44],[116,44],[110,56],[28,56]]);t(34,56,30,88,6,5);t(104,56,108,88,6,5);t(60,56,58,86,5,4);cut(()=>l([[30,48],[106,48]],1.4))});
 D('b_spike',({p,l})=>{for(const x of[30,48,66,84,102])p([[x-7,92],[x+4,22],[x+9,92]]);l([[22,62],[114,62]],2.6);l([[22,78],[114,78]],2.6)});
 D('b_logw',({e,t,cut,l})=>{for(const x of[28,44,60,76,92,108]){t(x,92,x,30,9,9);e(x,28,5,3.4)}cut(()=>{l([[20,46],[118,46]],1.6);l([[20,76],[118,76]],1.6)})});
 D('b_stonew',({e})=>{for(const[r,y]of[[0,82],[1,64],[0,46]])for(let k=0;k<6;k++)e(26+k*17+(r?8:0),y,9,8)});
 D('b_gate',({t,l})=>{t(26,92,26,24,9,8);t(112,92,112,24,9,8);l([[32,36],[106,36]],5);l([[32,82],[106,82]],5);l([[32,82],[106,36]],4);for(const x of[48,64,80,96])l([[x,36],[x,82]],2.6)});
 D('b_bgate',({t,l})=>{t(16,92,16,20,8,8);t(122,92,122,20,8,8);for(const s of[-1,1]){const x=a=>69+s*a;l([[x(3),38],[x(47),38]],4.6);l([[x(3),80],[x(47),80]],4.6);l([[x(47),80],[x(3),38]],3.6);for(const a of[5,16,27,38])l([[x(a),32],[x(a),86]],2.8)}});
 D('b_basket',({c,l,cut})=>{c([[32,46],[106,46],[98,90],[40,90]]);l([[38,46],[50,22],[88,22],[100,46]],3);cut(()=>{for(const y of[56,66,76])l([[38,y],[100,y]],1.4);for(const x of[50,62,74,86])l([[x,48],[x-2,88]],1.2)})});
 D('b_lean',({l,t,p})=>{p([[24,90],[92,30],[100,36],[40,92]]);t(92,32,96,92,5,5);t(70,48,72,92,4,4);l([[14,93],[124,93]],2)});
 D('b_tent',({p,l,cut})=>{p([[24,92],[69,20],[114,92]]);l([[60,10],[78,32]],3);l([[78,10],[60,32]],3);cut(()=>p([[60,92],[69,60],[78,92]]))});
 D('b_rack',({t,l,p,cut})=>{t(28,92,32,22,5,4);t(110,92,106,22,5,4);l([[28,26],[110,26]],4);p([[42,32],[96,32],[92,82],[46,82]]);cut(()=>{for(const[x,y]of[[50,40],[88,40],[50,74],[88,74]])l([[x,y],[x+1,y+1]],2.4)})});
 D('b_dry',({l})=>{l([[24,92],[38,24],[52,92]],3.6);l([[86,92],[100,24],[114,92]],3.6);l([[34,30],[104,30]],3.4);for(const x of[50,62,74,86])l([[x,30],[x+1,46],[x-1,56]],3.2)});
 D('b_rain',({l,c})=>{for(const[x,a]of[[28,40],[46,44],[92,44],[110,40]])l([[x,92],[x,a]],3);c([[28,44],[110,44],[94,62],[69,66],[44,62]]);for(const x of[50,69,88])l([[x,10],[x-2,22]],2.4)});
 D('b_seat',({t,e,cut})=>{t(28,72,108,66,22,22);e(110,66,8,11);cut(()=>{e(110,66,5,7.5);e(110,66,1.8,2.6)})});
 D('b_fwp',({t,e,cut})=>{t(26,92,26,26,5,4);t(112,92,112,26,5,4);for(let r=0;r<4;r++)for(let k=0;k<5;k++)e(38+k*15+(r%2)*7,82-r*15,7,7);cut(()=>{for(let r=0;r<4;r++)for(let k=0;k<5;k++)e(38+k*15+(r%2)*7,82-r*15,2,2)})});
 D('b_cairn',({e})=>{for(const[x,y,rx,ry]of[[69,84,30,10],[66,68,24,9],[71,53,19,8],[68,40,14,7],[70,29,9,6],[69,20,5,4]])e(x,y,rx,ry)});
 D('b_nbox',({p,l,c,e})=>{p([[28,52],[110,52],[104,90],[34,90]]);for(const x of[36,48,60,72,84,96])l([[x,54],[x+4,40]],2.4);e(69,44,10,12)});
 D('b_trap',({c,l,cut})=>{c([[22,58],[40,38],[100,46],[118,58],[100,70],[40,78]]);cut(()=>{for(const x of[38,54,70,86,102])l([[x,44],[x,74]],1.4)});l([[10,82],[128,82]],2)});
 D('b_raft',({t,l})=>{for(const y of[46,62,78])t(18,y,108,y-6,9,9);l([[40,40],[40,84]],2.4);l([[86,36],[86,80]],2.4);l([[110,12],[90,54]],3);l([[86,60],[94,48],[98,56]],3.5)});
 /* ---- the map, gear, the poultice ---- */
 D('t_map',({c,l,cut})=>{c([[22,30],[46,20],[70,28],[96,18],[118,30],[112,62],[118,84],[90,78],[66,86],[40,78],[18,84],[26,56]]);
  cut(()=>{l([[44,44],[56,36],[70,40],[78,52],[66,62],[50,60],[42,52],[44,44]],2);l([[86,40],[100,34],[104,48],[92,52],[86,40]],1.8);l([[90,62],[98,70]],2);l([[98,62],[90,70]],2)})});
 D('g_skull',({c,p,e,l,cut})=>{c([[34,58],[36,32],[60,18],[90,22],[108,38],[110,56],[96,64],[60,66]]);p([[86,58],[118,58],[116,72],[90,72]]);
  cut(()=>{e(72,42,8,7);e(50,44,6,6);p([[94,52],[98,46],[100,54]]);for(const x of[92,98,104,110])l([[x,60],[x,70]],1.4)})});
 D('g_flute',({t,cut,e,l})=>{t(28,78,110,24,9,11);cut(()=>{for(const[x,y]of[[62,56],[76,47],[90,38]])e(x,y,3,2.6)});l([[38,64],[46,76]],3);l([[43,61],[51,73]],3)});
 D('g_saddle',({p,l,e,cut})=>{p([[24,34],[36,28],[48,42],[88,40],[100,24],[112,30],[108,52],[96,60],[42,60],[28,52]]);p([[34,62],[104,62],[110,78],[28,78]]);l([[50,78],[50,92]],3.4);l([[86,78],[86,92]],3.4);l([[42,92],[58,92]],3);l([[78,92],[94,92]],3);cut(()=>{l([[44,50],[94,49]],2);for(const x of[42,56,70,84,96])l([[x,66],[x,74]],1.6)})});
 D('g_larmor',({p,cut,l})=>{p([[38,26],[56,20],[69,30],[82,20],[100,26],[110,42],[98,48],[96,88],[42,88],[40,48],[28,42]]);cut(()=>{l([[69,32],[69,86]],1.6);for(const y of[44,56,68,80])l([[64,y],[74,y]],1.4)})});
 D('g_barmor',({p,l,cut})=>{p([[38,26],[56,20],[69,30],[82,20],[100,26],[110,42],[98,48],[96,88],[42,88],[40,48],[28,42]]);
  cut(()=>{l([[69,32],[69,82]],2.6);for(const y of[40,50,60,70])for(const sd of[-1,1])l([[69+sd*3,y],[69+sd*14,y-3],[69+sd*24,y+2],[69+sd*26,y+7]],2.2)})});
 D('g_hcap',({e,p,l,cut})=>{e(69,52,42,34);p([[27,48],[111,48],[109,86],[94,86],[90,68],[48,68],[44,86],[29,86]]);cut(()=>{l([[26,50],[112,50]],3);l([[28,65],[110,65]],3);l([[69,16],[69,49]],2)})});
 for(const id of ['hmoc','lmoc'])D('g_'+id,({p,l,cut})=>{const y=id==='hmoc'?18:39;
  for(const x of[11,70]){p([[x,y],[x+33,y],[x+34,55],[x+55,68],[x+55,85],[x,85]]);
   cut(()=>{l([[x,y+10],[x+33,y+10]],3);l([[x,78],[x+55,78]],3);l([[x+16,53],[x+14,67],[x+32,55]],3)})}});
 D('g_fcoat',({p})=>{p([[42,20],[96,20],[122,48],[110,56],[102,46],[106,90],[32,90],[36,46],[28,56],[16,48]]);for(let x=30;x<=104;x+=8)p([[x,86],[x+4,96],[x+8,86]]);
  for(const[x,y]of[[16,48],[122,48]])p([[x-5,y],[x,y+10],[x+5,y]]);p([[60,20],[69,30],[78,20]])});
 D('g_pouch',({c,l,e,cut})=>{l([[22,24],[116,24]],5);c([[38,28],[100,28],[108,62],[100,92],[38,92],[30,62]]);
  cut(()=>{l([[36,30],[40,58],[69,70],[98,58],[102,30]],3.4);e(69,72,6,6)});e(69,72,3.2,3.2);cut(()=>{for(let k=0;k<6;k++){const u=k/5;l([[36+u*3,74+u*12],[38+u*3,76+u*12]],1.4);l([[102-u*3,74+u*12],[100-u*3,76+u*12]],1.4)}})});
 D('f_heal',({c,l,e,cut})=>{c([[28,58],[46,40],[92,38],[112,54],[100,74],[60,78],[34,72]]);cut(()=>{l([[40,58],[100,52]],1.6);l([[70,40],[72,76]],1.6)});for(const[x,y]of[[50,30],[64,26],[80,28]])e(x,y,5,5);l([[70,30],[72,14]],2);l([[72,18],[84,10]],2)});
 D('m_rock',({p,cut,l})=>{p([[26,90],[32,62],[50,44],[78,38],[102,50],[112,72],[108,90]]);cut(()=>{l([[60,46],[66,62],[60,76]],1.8);l([[66,62],[86,66]],1.6);l([[92,52],[96,70]],1.6)})});
 /* Keep the iron breastplate solid so it reads apart from bone ribs at grid size. */
 D('g_iarmor',({p,l,e,cut})=>{
  p([[41,22],[54,16],[59,25],[79,25],[84,16],[97,22],[91,43],[100,53],[94,79],[69,94],[44,79],[38,53],[47,43]]);
  for(const s of[-1,1])p([[69+s*33,16],[69+s*48,22],[69+s*56,42],[69+s*38,48],[69+s*27,38]]);
  cut(()=>{
   l([[49,35],[69,47],[89,35]],3.6);
   l([[43,66],[69,79],[95,66]],3.8);
   for(const s of[-1,1])e(69+s*20,54,3,3)})});
 /* Broad forged edges and open cuts stay readable in the small Journal grid. */
 D('g_ihelm',({p,c,e,l,cut})=>{
  c([[25,61],[31,33],[57,18],[69,6],[81,18],[107,33],[113,61]]);
  p([[24,48],[114,48],[114,62],[104,62],[101,82],[88,90],[88,62],[75,62],[73,79],[65,79],[63,62],[50,62],[50,90],[37,82],[34,62],[24,62]]);
  cut(()=>{l([[28,46],[69,43],[110,46]],3);l([[69,21],[69,42]],3);
   for(const x of[39,69,99])e(x,55,3,3)})});
 D('t_iclub',({t,e,l,cut})=>{
  t(33,85,83,35,7,5);e(32,86,8,8);e(88,31,20,19);
  for(const [x,y] of [[69,29],[88,12],[107,31],[90,50]])e(x,y,6,6);
  cut(()=>{l([[74,32],[88,45]],2.5);l([[86,17],[102,33]],2.5)})});
 D('t_iknife',({t,p,l,cut})=>{
  t(31,82,56,61,8,6);t(44,50,67,74,4,4);
  p([[49,55],[91,15],[119,10],[99,43],[65,68]]);
  cut(()=>l([[67,55],[94,33],[109,18]],2.4))});
 D('t_iaxe',({t,p,l,cut})=>{
  t(37,89,79,15,7,5);p([[52,18],[60,6],[86,21],[111,25],[119,43],[111,64],[92,75],[91,52],[73,38],[59,34]]);
  cut(()=>{l([[102,29],[107,43],[101,61]],2.4);l([[72,22],[67,32]],2.4)})});
 D('t_ipick',({t,p,l,cut})=>{
  t(55,90,70,21,7,5);p([[12,23],[39,12],[69,14],[103,24],[127,53],[98,38],[70,32],[38,30],[15,43]]);
  cut(()=>l([[63,21],[75,24]],3))});
 D('t_ispear',({t,p,l,cut})=>{
  t(16,89,86,36,4,4);p([[65,38],[86,15],[126,5],[102,38],[75,51]]);
  cut(()=>l([[81,38],[111,15]],2.3))});
 D('t_iarrow',({l,p})=>{
  for(const [x,y] of [[18,70],[39,88]]){
   l([[x,y],[x+65,y-47]],3);
   p([[x+46,y-48],[x+82,y-64],[x+61,y-28],[x+60,y-44]]);
   p([[x-7,y+4],[x-5,y-8],[x+13,y-13],[x+8,y+4],[x-5,y+10]])}});
 /* ---- the story stones (dg272): tall paintings, 100 wide by 140 high (jrMask fits them so). Fronts (st_N) tell
    what happened at each place; backs (sb_N) show where the next stone stands, always with the little stone in it.
    SP gives a painting the brush (k) and put(): any other painting, centred at (x, y), scaled, maybe mirrored ---- */
 const SP=(n,f)=>T[n]=(g,s,wob,wm)=>{const k=K(g,s,wob,wm),put=(m,x,y,sc,fl)=>{g.save();g.translate((x+(fl?69:-69)*sc)*s,(y-50*sc)*s);if(fl)g.scale(-1,1);T[m](g,s*sc,wob,wm);g.restore()};f(k,put)};
 /* people: standing (arms down, up, out, pointing), sitting, lying; feet at (x, y) */
 const fig=({e,t,l},x,y,z=1,a='dn')=>{e(x,y-28*z,3.3*z,3.5*z);t(x,y-24*z,x,y-12*z,3.8*z,3.1*z);l([[x,y-12*z],[x-4.5*z,y]],2.5*z);l([[x,y-12*z],[x+4.5*z,y]],2.5*z);
  const A={dn:[[-6,-13],[6,-13]],up:[[-7,-33],[7,-33]],out:[[-9,-20],[9,-20]],pt:[[-6,-13],[11,-25]],run:[[-8,-15],[8,-27]]}[a];for(const[dx,dy]of A)l([[x,y-22*z],[x+dx*z,y+dy*z]],2.1*z)};
 const sit=({e,t,l},x,y,z=1,fl=1)=>{e(x,y-19*z,3.3*z,3.5*z);t(x,y-15*z,x-fl*1.5*z,y-4*z,3.8*z,3.2*z);l([[x-fl*1.5*z,y-4*z],[x+fl*6*z,y-4*z],[x+fl*7*z,y]],2.5*z);l([[x,y-12*z],[x+fl*6*z,y-8*z]],2.1*z)};
 const lie=({e,t,l},x,y,z=1)=>{e(x-13*z,y-3.5*z,3.4*z,3.2*z);t(x-9*z,y-3*z,x+2*z,y-3*z,3.8*z,3.1*z);l([[x+2*z,y-3*z],[x+13*z,y-1.5*z]],2.5*z);l([[x+2*z,y-3*z],[x+12*z,y-5*z]],2.5*z);l([[x-6*z,y-3*z],[x-3*z,y+.5*z]],2.1*z)};
 /* a canoe: a crescent, its ends swept up (dg275) */
 const boat=({p},x,y,w,z=1)=>p([[x-w,y-9*z],[x-w*.85,y-2*z],[x-w*.5,y+3*z],[x,y+4*z],[x+w*.5,y+3*z],[x+w*.85,y-2*z],[x+w,y-9*z],[x+w*.78,y-5*z],[x+w*.45,y-1*z],[x,y],[x-w*.45,y-1*z],[x-w*.78,y-5*z]]);
 const wave=({l},y,x0=4,x1=96,a=3,w=2.2)=>{const P=[];for(let x=x0;x<=x1;x+=8)P.push([x,y+((x-x0)/8%2?-a:a)]);l(P,w)};
 const stone=({c,e,l,cut},x,y,z=1)=>{c([[x-4.5*z,y],[x-5.5*z,y-10*z],[x-3.5*z,y-16*z],[x+3.5*z,y-16*z],[x+5.5*z,y-10*z],[x+4.5*z,y]]);cut(()=>{e(x-1.6*z,y-11*z,1.2*z,1.2*z);l([[x+1.4*z,y-12*z],[x+1.4*z,y-4*z]],1*z);l([[x-1.6*z,y-8*z],[x-1.6*z,y-3*z]],1*z)})};
 const ground=({l},y,w=2)=>l([[4,y],[96,y]],w);
 const flame=({p},x,y,z=1)=>{p([[x-5*z,y],[x-3*z,y-9*z],[x-1*z,y-5*z],[x,y-14*z],[x+2*z,y-6*z],[x+4*z,y-10*z],[x+5*z,y]])};
 const snow=({l},x,y,z=1)=>{l([[x-2*z,y],[x+2*z,y]],1);l([[x,y-2*z],[x,y+2*z]],1);l([[x-1.4*z,y-1.4*z],[x+1.4*z,y+1.4*z]],.9);l([[x-1.4*z,y+1.4*z],[x+1.4*z,y-1.4*z]],.9)};
 /* 1. the beach where you wake: a storm, their boat breaking on the rocks, and you washed up on the sand */
 SP('st_0',(k)=>{const{e,l,p}=k;e(26,12,16,7);e(48,9,20,8);e(72,12,17,7);l([[52,17],[45,29],[53,29],[44,44]],2.6);
  p([[56,86],[64,64],[70,74],[77,58],[86,86]]);p([[14,62],[42,72],[40,78],[17,69]]);p([[48,70],[58,50],[63,53],[54,73]]);
  for(const[x,y]of[[30,86],[44,90]]){e(x,y,2.8,3);l([[x,y-3],[x+3,y-9]],2)}wave(k,80,4,52);wave(k,94);wave(k,104,4,96,2.4,1.8);
  ground(k,126);lie(k,50,124,1.7)});
 /* 2. the bone field: the people, tiny, look up at the bones of a giant long-neck and wonder what killed it */
 SP('st_1',(k)=>{const{l,e,t}=k;l([[4,96],[10,78],[20,62],[32,53],[44,51],[55,54],[65,49],[74,39],[81,27],[87,16]],4);e(89,14,4.8,3.6);t(90,14,98,18,3.2,2);
  for(const[x,y,b,h]of[[14,71,3,98],[23,59,5,102],[33,53,6,104],[43,51,6,103],[53,53,5,99]])l([[x,y],[x+b,y+(h-y)*.5],[x-b*.3,h]],3);
  fig(k,14,130,.66,'pt');fig(k,32,130,.66,'up');fig(k,50,130,.66,'pt');fig(k,72,130,.66,'up');fig(k,86,130,.52,'dn');ground(k,132)});
 /* 3. the hot spring: warm water that smokes, and the people standing round it (dg279) */
 SP('st_2',(k)=>{const{e,l}=k;e(50,82,25,8);for(const x of[36,50,64])l([[x,74],[x-5,60],[x+3,46],[x-3,32],[x+2,20]],3);
  for(const[x,y,a]of[[10,92,'out'],[90,92,'out'],[24,130,'dn'],[50,132,'up'],[76,130,'dn']])fig(k,x,y,.95,a);ground(k,134)});
 /* 4. the lookout spire: one climbs to the top and sees the land and the other islands */
 SP('st_3',(k)=>{const{e,l,p,t}=k;t(52,128,52,40,22,8);p([[41,128],[52,44],[63,128]]);fig(k,52,38,.9,'pt');
  e(16,92,12,5);e(84,86,14,6);e(86,106,9,4);wave(k,100,4,36,2,1.8);wave(k,114,66,96,2,1.8);for(const[x,y]of[[16,20],[84,18]])e(x,y,5,5);ground(k,130)});
 /* 5. the rookery: they took eggs from a nest, and run for the trees with a flying beast right over them */
 const thief=({e,t,l},x,y,z=1)=>{e(x+2.5*z,y-28*z,3.3*z,3.5*z);t(x+1.5*z,y-24*z,x-1*z,y-12.5*z,3.8*z,3.1*z);l([[x-1*z,y-12*z],[x+6*z,y-8*z],[x+5*z,y]],2.5*z);l([[x-1*z,y-12*z],[x-5*z,y-6*z],[x-11*z,y-5*z]],2.5*z);
  l([[x+1.5*z,y-22*z],[x+5*z,y-16.5*z],[x+9*z,y-17*z]],2.1*z);e(x+12*z,y-19*z,3.6*z,4.6*z)};
 /* a nest: a heap of sticks, their ends poking out every way (a smooth bowl looked like one of the boats) */
 const nest=({e,l,cut},x,y,z=1)=>{e(x,y,17*z,6*z);for(const[a,b,c,d]of[[-22,-6,12,5],[-24,1,20,-3],[-19,7,15,-4],[22,-7,-12,5],[24,2,-16,-2],[18,8,-10,0],[-9,9,6,-2],[9,10,-3,1]])l([[x+a*z,y+b*z],[x+c*z,y+d*z]],2*z);
  cut(()=>{l([[x-13*z,y-2*z],[x+2*z,y+2*z]],1.1*z);l([[x+13*z,y-2*z],[x+1*z,y+4*z]],1.1*z)})};
 SP('st_4',(k,put)=>{const{e,t}=k;put('ptero',50,27,.68);
  for(const[x,y]of[[13,68],[25,64],[37,68]])e(x,y,5,6.6);nest(k,25,80,1.12);
  t(84,130,84,96,4.4,3.6);e(84,78,14,11);e(75,87,9,8);e(92,87,7,8);ground(k,131,2);thief(k,18,129,1.05);thief(k,49,129,1.05)});
 /* 6. the tar pit: a beast caught in the tar (a three-horned one: they live round the tar pits), and sticks dipped at its edge */
 SP('st_5',(k,put)=>{const{e,l}=k;put('trike',50,60,.58);e(50,88,40,10);/* the beast stuck, and sticks dipped at the edge (dg286: no boat) */
  for(const[x,s]of[[12,1],[88,-1]]){fig(k,x,126,.95,'out');l([[x+s*9,104],[x+s*24,90]],2.4)}ground(k,128)});
 /* 7. the frozen isle: winter; they cross the snow in a line, past the great tusks */
 SP('st_6',(k,put)=>{const{l,e}=k;for(const[x,y]of[[12,10],[30,20],[50,8],[70,22],[88,12],[20,40],[60,40],[86,44],[40,52]])snow(k,x,y,1.4);
  const hy=x=>86-(x-4)*.12;l([[4,hy(4)],[96,hy(96)]],2.6);for(const x of[20,40,60,80])fig(k,x,hy(x)-1,.8,'dn');
  put('mammoth',50,110,.5,1);ground(k,132)});
 /* 8. the fire isle: the mountain wakes, and their homes burn */
 SP('st_7',(k)=>{const{p,e,l}=k;p([[8,84],[38,26],[62,26],[92,84]]);for(const[x,y,r]of[[44,16,6],[54,10,7],[64,18,5],[50,4,4]])e(x,y,r,r*.8);
  for(const[x,y]of[[30,20],[72,8],[78,26],[24,36]])e(x,y,1.6,1.6);l([[50,30],[42,56],[46,74]],2.4);l([[54,30],[62,60],[58,80]],2.4);
  for(const x of[22,52,80]){p([[x-9,112],[x,98],[x+9,112]]);flame(k,x,98,.9)}fig(k,12,132,.8,'run');fig(k,40,134,.8,'run');fig(k,70,134,.8,'run');ground(k,134)});
 /* 9. the green isle: under the great tree one hews a log for a boat; below, the finished canoe on the water, two
    paddling (dg275) */
 SP('st_8',(k,put)=>{const{l,t,e}=k;put('l_life',46,28,.46);
  t(14,78,62,78,7,6);e(62,78,3,3.5);fig(k,78,82,.85,'up');l([[70,52],[86,50]],2.6);l([[78,51],[78,58]],1.8);ground(k,84);
  boat(k,50,114,36,1.7);for(const x of[36,62]){fig(k,x,108,.62,'dn');l([[x+6,92],[x-4,124]],1.8);e(x-5,125,2,3)}
  wave(k,124,4,96,2.4,1.8);wave(k,134,4,96,2,1.6)});
 /* 10. to the edge of the world: their canoes sail off toward the sun; the beach left empty (dg276) */
 SP('st_9',(k)=>{const{e,l,t}=k;e(50,24,12,12);l([[4,44],[96,44]],1.6);for(const[x,y,w]of[[26,56,11],[52,64,14],[78,58,12]]){boat(k,x,y,w,.9);fig(k,x-w*.3,y-2,.38,'dn');fig(k,x+w*.3,y-2,.38,'dn')}
  wave(k,78,4,96,2,1.6);wave(k,92,4,96,2.4,1.8);ground(k,120,2.4);t(18,120,22,96,3.4,2.6);for(const b of[[12,92],[16,86],[28,88],[32,94]])l([[22,96],b],2.6)});
 /* the backs: where the next stone stands */
 SP('sb_0',(k,put)=>{put('l_skel',50,62,.72);stone(k,82,120,2);ground(k,122)});
 SP('sb_1',(k)=>{const{e,l}=k;e(46,98,34,9);for(const x of[30,46,62])l([[x,88],[x-6,72],[x+4,58],[x-4,42],[x+2,30]],3.2);stone(k,84,120,2);ground(k,122)});
 SP('sb_2',(k,put)=>{put('l_look',44,58,.8);stone(k,80,120,2);ground(k,122)});
 SP('sb_3',(k,put)=>{put('l_rook',46,66,.7);stone(k,82,122,2);ground(k,124)});
 SP('sb_4',(k,put)=>{put('l_tar',44,68,.66);stone(k,84,118,2);ground(k,120)});
 SP('sb_5',(k,put)=>{for(const[x,y]of[[14,14],[36,24],[60,10],[84,22],[24,44],[72,42]])snow(k,x,y,1.4);put('l_tusk',44,80,.66);stone(k,84,120,2);ground(k,122)});
 SP('sb_6',(k,put)=>{put('l_volc',46,62,.7);stone(k,84,124,1.9);ground(k,126)});
 SP('sb_7',(k,put)=>{put('l_life',48,66,.62);stone(k,86,124,1.8);ground(k,126)});
 /* the green isle's far shore, where the land ends and only sea goes on to the edge */
 SP('sb_8',(k)=>{const{e,l,t}=k;e(76,26,11,11);t(26,104,30,60,4,3);for(const[a,b]of[[[30,60],[12,54]],[[30,60],[22,42]],[[30,60],[42,44]],[[30,60],[48,58]]])l([a,[(a[0]+b[0])/2,(a[1]+b[1])/2-4],b],3);
  stone(k,52,104,2);ground(k,106,2.4);for(const y of[76,88,118,128])wave(k,y,y<100?56:4,96,2,1.8)});
 /* the last stone's back: the great canoe they sailed in */
 SP('sb_9',(k)=>{const{l,e}=k;boat(k,50,84,36,1.8);for(const x of[30,50,70])l([[x,72],[x,52]],1.6);l([[24,60],[76,60]],1.4);for(const x of[22,40,60,78])e(x,96,3,1.4);wave(k,104,4,96,2.4,2);wave(k,116,4,96,2,1.6)});
 /* placeholders kept for anything not yet painted */
 D('st_ph',({e})=>e(69,50,20,20));D('sbx_beach',({e})=>e(69,50,20,20));D('sbx_spring',({e})=>e(69,50,20,20));
 return T})();
/* the shape to paint: 1 = full pigment, 2 = a thin wash. Hand-drawn paintings (JPIC) for creatures, the big plants and
   places; icons and sprites painted as their outline and dark lines with a wash inside, so round things don't read as
   blobs; anything else from the model's silhouette */
function jrMask(e,W,H){const s=e.src,M=new Uint8Array(W*H),pk=e.g==='cre'?e.k:e.g==='plant'?'p_'+e.k:e.g==='land'?'l_'+e.k:e.g==='mat'?'m_'+e.k:e.g==='food'?'f_'+e.k:e.g==='tool'?'t_'+e.k:e.g==='build'?'b_'+e.k:e.g==='gear'?'g_'+e.k:e.g==='story'?'st_'+e.k:e.g==='storyb'?'sb_'+e.k:null;
 if(pk&&JPIC[pk]){const st=/^s[tb]_/.test(pk),BW=st?100:138,BH=st?140:100/* the story's paintings stand tall (dg272) */,cv=mkC(W,H),g=cv.getContext('2d'),sc=Math.min((W-4)/BW,(H-4)/BH);g.translate((W-BW*sc)/2,(H-BH*sc)/2);g.fillStyle=g.strokeStyle='#fff';
  const item=/^[fmtbg]_/.test(pk)&&pk!=='m_rock',sc2=item?sc*.74:sc;g.translate(item?138*(sc-sc2)/2:0,item?100*(sc-sc2)/2:0);JPIC[pk](g,sc2,item?2.6:st?2.4:0/* the story's paintings drawn by a wobbly hand too (dg273) */,pk[0]==='t'?1.7:pk[0]==='b'||pk[0]==='g'?1.3:1);const d=g.getImageData(0,0,W,H).data;for(let i=0;i<W*H;i++)if(d[i*4+3]>110)M[i]=1;return M}
 if(s.md&&!s.pool){let k=s.md;const sp=SP[k],top=sp&&sp.fly?1:sp&&sp.aq?2:0,fi=top?(sp.fly?8:2):sp?10:0,w=W-6,h=H-6;
  const S=ftSil(k,fi,top,w,h);if(!S)return null;for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(S[y*w+x])M[(y+3)*W+x+3]=1;return M}
 const cv=mkC(W,H),g=cv.getContext('2d');g.imageSmoothingEnabled=!!(s.ico||s.spr);
 if(s.pool){g.fillStyle='#fff';g.beginPath();g.ellipse(W/2,H*.68,W*.36,H*.16,0,0,TAU);g.fill();g.strokeStyle='#fff';g.lineWidth=2;g.lineCap='round';
  for(const ox of[-.45,-.1,.25,.55]){g.beginPath();for(let i=0;i<=14;i++)g.lineTo(W/2+ox*W*.36+Math.sin(i*.7+ox*5)*3,H*.6-i*H*.032);g.stroke()}}
 else{let im=null;if(s.ico)im=icoImg(s.ico);else if(s.spr&&SPR[s.spr]){const f=SPR[s.spr];im=Array.isArray(f)?Array.isArray(f[0])?f[0][0]:f[0]:f}
  if(!im||!im.width||(im.complete===false))return null;const sc=Math.max(1,Math.min(W>80?3.4:2.3,Math.min((W-6)/im.width,(H-6)/im.height))),w=Math.round(im.width*sc),h=Math.round(im.height*sc);g.drawImage(im,(W-w)>>1,(H-h)>>1,w,h)}
 const d=g.getImageData(0,0,W,H).data,on=i=>d[i*4+3]>100;
 if(s.pool){for(let i=0;i<W*H;i++)if(on(i))M[i]=1;return M}
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x;if(!on(i))continue;const edge=x<1||y<1||x>=W-1||y>=H-1||!on(i-1)||!on(i+1)||!on(i-W)||!on(i+W),
  lum=d[i*4]*.3+d[i*4+1]*.59+d[i*4+2]*.11;M[i]=edge||lum<70?1:2}return M}
function jrArt(e,W,H,seen=true){if(!seen)return'';const key=e.id+'|'+W;if(JRA[key])return JRA[key];const M=jrMask(e,W,H);if(!M)return'';
 const col=e.apex?FTC.w:e.g==='plant'||e.g==='food'?FTC.y:FTC.r,sd=e.i*13+5,M2=M.slice();
 for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){const i=y*W+x,v=M[i],nb=(M[i-1]>0)+(M[i+1]>0)+(M[i-W]>0)+(M[i+W]>0),h=fHash(x,y,sd);if(!v&&nb&&h>.8)M2[i]=1;else if(v&&nb<4&&h<.16)M2[i]=0}
 const cv=mkC(W,H),g=cv.getContext('2d'),im=g.createImageData(W,H),O=im.data;
 for(let i=0;i<W*H;i++){if(!M2[i])continue;const x=i%W,y=(i/W)|0,w=.84+fHash(x>>1,y>>1,sd+5)*.24,o=i*4;let a=.72+fHash(x,y,sd+9)*.26;if(fHash(x,y,sd+13)>.94)a*=.35;if(M2[i]===2)a*=.36;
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
  if(b-r>40){D[k]=38+r*.12;D[k+1]=96+gg*.14;D[k+2]=146+b*.16;D[k+3]=205}/* the sea: a clear blue (it read as grey when faint over the hide) */
  else{D[k]=r*.78+150*.22;D[k+1]=gg*.78+110*.22;D[k+2]=b*.78+70*.22;D[k+3]=235}}
 g.putImageData(im,0,0);MBH=c;MBHsrc=mb;return c}
/* ---------- the journal tab ---------- */
let jrDirty=1,jrCat='cre',jrSel=null,mapTab='map';
/* a journal tab's own group; Tools & Gear holds both (dg281) */
const jrIn=(e,g)=>e.g===g,jrList=()=>JRE.filter(e=>jrIn(e,jrCat));
const BAR=(n,t)=>`<span class="jb" title="${t}">${'<i class="on"></i>'.repeat(n)}${'<i></i>'.repeat(5-n)}</span>`;
let JST=0;/* a story stone's page: which side shows (Turn) */
/* Turn the story stone on the page (the Turn button, a pad's A or X, Enter, Space or T: dg313) */
function jrTurn(){const e=JRI[jrSel];if(!e||e.g!=='story'||!jrHas(e.id))return;JST^=1;jrDirty=1;uiSnd('click');jrRender()}
function jrPage(e){if(!e)return'';
 if(e.g==='story'&&jrHas(e.id))return`<div class="jsw"><div class="jstp"><img src="${tabImg(+e.k,JST)}" alt=""><button class="sq jturn" data-jturn>Turn</button></div><div class="jstx"><h3>${JST?STORY[+e.k][2]:e.n}</h3>${JST?`<p class="jd jnx">${storyNx(+e.k)}</p>`:`<p class="jd">${e.d}</p>`}</div></div>`;/* a story stone: the tall painting beside its words (dg276) */
 if(jrSeenOnly(e.id))return`<div class="jart jfaint"><img src="${jrArt(e,160,112)}" alt=""></div><h3>?</h3><p class="jd">You've seen one. Hunt it, or butcher one you find, to learn about it.</p>`;
 if(!jrHas(e.id))return`<div class="jart jq">?</div><h3>Not found yet</h3><p class="jd">${e.g==='cre'?'Keep exploring to find it!':e.g==='plant'?'Find it and harvest it to learn about it.':e.g==='land'?'Keep exploring to find it!':e.g==='story'?'Find the painted stones!':'Get one to learn about it.'}</p>`;
 let rows='';const it=k=>NAMES[k]||k,uses=k=>REC.filter(r=>r.c&&r.c[k]).map(r=>r.n);
 if(e.g==='cre'){const s=SP[e.k],mul=e.apex?2.2:1,hp=s.hp*mul,dm=s.dmg*(e.apex?1.7:1),dng=dm<=0?0:dm<=5?1:dm<=10?2:dm<=16?3:dm<=24?4:5,str=hp<=5?1:hp<=20?2:hp<=40?3:hp<=80?4:5;
  const tmp=e.apex?(e.k==='quetz'?'Attacks anyone near the Screaming Rocks':'Hunts you when hungry or if you get close'):JTEMP[e.k]||'Fights back if you attack it';
  const where=e.k==='quetz'&&e.apex?'The Screaming Rocks':e.apex?(e.k==='rex'||e.k==='spino'?'Apex Island and the main island':s.aq?'The lagoon of Apex Island':'Apex Island'):s.aq?'The open sea':s.fly?(e.k==='ptero'?'High rocks and the Screaming Rocks':'Open country'):e.k==='bear'?'Caves':(s.bio||[]).map(b=>BION[b]).filter(Boolean).join(', ');
  const hide=Math.max(1,Math.min(6,Math.round(s.meat*.5))),bone=Math.max(1,Math.min(5,Math.round(s.meat*.4)));
  rows+=`<div class="jr"><b>Danger</b>${BAR(dng,'Danger')}<span>${tmp}</span></div><div class="jr"><b>Strength</b>${BAR(str,'Strength')}<span>${hp>=80?'Very hard to beat':hp>=40?'Tough':hp>=15?'Takes a few hits':'Easy to beat'}</span></div>`;
  rows+=`<div class="jr"><b>Lives in</b><span>${where||'Here and there'}</span></div><div class="jr"><b>Gives</b><span>${jrDrops(e.id)?`Raw meat ×${s.meat*2}, hide ×${hide}, bones ×${bone}`:'? Butcher one to find out'}</span></div>`}
 else if(e.g==='food'){for(const [i,gain] of foodBenefits(e.k).entries())rows+=`<div class="jr"><b>${i?'':e.k==='heal'?'Use it':'Eat it'}</b><span>${gain}</span></div>`;
  const r=REC.find(r=>r.id===e.k);if(r&&r.c)rows+=`<div class="jr"><b>Made from</b><span>${Object.entries(r.c).map(([k,n])=>it(k)+' ×'+n).join(', ')}</span></div>`;
  const u=uses(e.k);if(u.length)rows+=`<div class="jr"><b>Used for</b><span>${u.join(', ')}</span></div>`}
 else if(e.g==='mat'){const r=REC.find(r=>r.id===e.k);if(r&&r.c)rows+=`<div class="jr"><b>Made from</b><span>${Object.entries(r.c).map(([k,n])=>it(k)+' ×'+n).join(', ')}</span></div>`;
  if(e.gives)rows+=`<div class="jr"><b>Gives</b><span>${e.gives.split(',').map(it).join(', ')}</span></div>`;const u=uses(e.k);if(u.length)rows+=`<div class="jr"><b>Used for</b><span>${u.join(', ')}</span></div>`}
 else if(e.g==='plant'){const B=[];for(const b in PD)if(PD[b].some(([k])=>k===e.k))B.push(BION[b]);if(e.k==='tree'||e.k==='bush')B.push('tall grass');
  if(B.length)rows+=`<div class="jr"><b>Grows in</b><span>${[...new Set(B)].join(', ')}</span></div>`;if(e.gives)rows+=`<div class="jr"><b>Gives</b><span>${e.gives.split(',').map(it).join(', ')}</span></div>`}
 else if(e.g==='gear'){const r=REC.find(r=>r.id===e.k);if(r&&r.c)rows+=`<div class="jr"><b>Made from</b><span>${Object.entries(r.c).map(([k,n])=>it(k)+' ×'+n).join(', ')}</span></div>`;
  rows+=`<div class="jr"><b>${e.k==='lamp'?'Works':'Worn on'}</b><span>${e.k==='lamp'?'In your pack':e.k==='saddle'?'Any pet you can ride':e.k==='flute'?'Play it: Use':'Your '+(WSNAME[WEAR[e.k]]||'').toLowerCase()}</span></div>`}
 else if(e.g==='build'){const r=REC.find(r=>r.id===e.k);if(r&&r.c)rows+=`<div class="jr"><b>Made from</b><span>${Object.entries(r.c).map(([k,n])=>it(k)+' ×'+n).join(', ')}</span></div>`;
  if(r)rows+=`<div class="jr"><b>Made at</b><span>${r.st==='bench'?'The craft bench':r.st==='hand'?'Anywhere, by hand':'The craft bench'}</span></div>`}
 else if(e.g==='tool'){const r=REC.find(r=>r.id===e.k);if(r&&r.c)rows+=`<div class="jr"><b>Made from</b><span>${Object.entries(r.c).map(([k,n])=>it(k)+' ×'+n).join(', ')}</span></div>`;
  const w=TW[e.k];if(w&&w[0]>2.4){const d=w[0],n=d<=3?1:d<=4?2:d<=5?3:d<=7?4:5;rows+=`<div class="jr"><b>Damage</b>${BAR(n,'Damage')}<span>${d>=7?'Hits very hard':d>=5?'Hits hard':'Light hits'}</span></div>`}}
 else if(e.g==='land'){const L=LMS.filter(l=>l.t===e.k&&(P.lmF||[]).includes(l.id));if(L.length)rows+=`<div class="jr"><b>Found</b><span>${L.map(l=>l.nm).join(', ')}</span></div>`}
 return`<div class="jart${e.apex?' apex':''}"><img src="${jrArt(e,160,112)}" alt=""></div><h3>${e.n}</h3><p class="jd">${e.d}</p>${rows}`}
function jrRender(){if(!jrDirty)return;jrDirty=0;const L=jrList();if(!jrSel||!jrIn(JRI[jrSel],jrCat))jrSel=L[0].id;
 $('jrCats').innerHTML=JRG.map(([g,t])=>{const all=JRE.filter(e=>jrIn(e,g)),n=all.filter(e=>jrHas(e.id)).length;return`<button class="jc${g===jrCat?' on':''}" data-jc="${g}">${t}<small>${n}/${all.length}</small></button>`}).join('');
 $('jrGrid').innerHTML=L.map(e=>{const s=jrHas(e.id),f=jrSeenOnly(e.id);return`<button class="jg${s?'':' un'}${f?' jfaint':''}${e.id===jrSel?' on':''}" data-je="${e.id}" title="${s?e.n:f?'Seen, not learned':'Not found yet'}">${s||f?`<img src="${e.g==='story'?tabImg(+e.k,0):jrArt(e,72,52)}"${e.g==='story'?' class="jsti"':''} alt="">`:'<b class="jq">?</b>'}<span>${s?(e.id==='c:compy'?'Compy':e.n):f?'?':''}</span></button>`}).join('');
 $('jrPage').innerHTML=jrPage(JRI[jrSel]);jrFit();const sn=JRE.filter(e=>jrHas(e.id)).length;$('jrN').textContent=sn+' of '+JRE.length+' learned'}
/* size the grid's paintings so the whole category fits without scrolling: try every column count, keep the largest */
function jrFit(){const G=$('jrGrid'),n=jrList().length,W=G.clientWidth-8/* its side padding */,H=G.clientHeight;if(!W||!H)return;const compact=matchMedia('(max-width:700px),(max-height:520px)').matches;
 const gap=compact?2:6,frame=compact?4:8,caption=compact?12:17;
 let best=0,bc=1;
 for(let c=1;c<=n;c++){const r=Math.ceil(n/c),cw=(W-(c-1)*gap)/c-frame/* the column gaps too, so the gold frame of a picked cell is never cut off (dg309) */,ch=(H-(r-1)*2)/r-caption-(compact?4:10),w=Math.min(cw,ch*72/52);if(w>best+.5){best=w;bc=c}}
 /* the exact best size and the column count that gave it (no rounding down to steps, which left rows bunched at the top) */
 best=Math.max(1,Math.min(216,Math.floor(best)));G.style.setProperty('--jw',best+'px');G.style.setProperty('--jc',bc)}
{const G=$('jrGrid');if(G)try{new ResizeObserver(()=>{if(state==='map'&&mapTab==='journal')jrFit()}).observe(G)}catch(e){}}
addEventListener('resize',()=>{if(state!=='map')return;if(mapTab==='journal')jrFit();else{$('mapov').style.backgroundImage=`url(${jrHide()})`;drawBigMap()}});
function jrPick(id){if(!JRI[id])return;if(id!==jrSel)JST=0;jrSel=id;jrDirty=1;jrRender()}
function jrStepCat(d){const i=JRG.findIndex(g=>g[0]===jrCat);jrCat=JRG[(i+d+JRG.length)%JRG.length][0];jrSel=null;jrDirty=1;nSnd('ui_switch_tabs',.4);jrRender()}
function jrMove(dx,dy){const L=jrList(),i=L.findIndex(e=>e.id===jrSel),g=$('jrGrid'),first=g.querySelector('.jg');if(!first)return;
 const cols=Number(g.style.getPropertyValue('--jc'))||1,j=Math.max(0,Math.min(L.length-1,i+dx+dy*cols));if(j!==i){jrPick(L[j].id);const b=g.querySelector('.jg.on');if(b)b.scrollIntoView({block:'nearest'})}}
function setMapTab(t){mapTab=t;if(t==='journal'){JNEW=0;mapDot()}const ov=$('mapov');ov.classList.toggle('jrn',t==='journal');for(const b of document.querySelectorAll('#mTabs .tab'))b.classList.toggle('on',b.dataset.mt===t);
 $('mClose').setAttribute('aria-label',t==='journal'?'Close journal':'Close map');
 if(t==='journal'){jrDirty=1;jrRender();if(window.wallReady)wallReady($('jrnl'));requestAnimationFrame(jrFit)}else{$('mapov').style.backgroundImage=`url(${jrHide()})`;mapStats();drawBigMap()}}
/* The first opening of each menu draws its pictures and lays it out, which froze the game for a moment.
   The loading screen does that here instead, one step a frame: laid out but unseen, and nothing in the game changes. */
function laidOut(id,draw){
 const el=$(id);if(el.classList.contains('on'))return;
 el.classList.add('warm');
 // Filled in, a menu can be taller than when empty: paint its stone at the real size.
 try{draw();el.offsetHeight;if(window.wallReady)wallReady(el)}finally{el.classList.remove('warm')}}
const MENU_WARM=[
 ()=>{$('mapov').style.backgroundImage=`url(${jrHide()})`},
 ()=>{mapHideImg();fogImg()},
 ()=>laidOut('mapov',()=>{MZ.cx=P.x;MZ.cy=P.y;mapStats();drawBigMap()}),
 ()=>laidOut('mapov',()=>{
  const c=$('mapov').classList;c.add('jrn');jrDirty=1;
  try{for(const e of JRE)if(e.src.ico)icoImg(e.src.ico);/* (its icons, loaded ahead) */jrRender();if(window.wallReady)wallReady($('jrnl'))}finally{c.remove('jrn');jrDirty=1}}),
 ()=>laidOut('bag',renderBag),
 ()=>laidOut('craft',()=>{craftMode='bench';cSel=null;renderCraft();cSel=null}),
 ()=>laidOut('pause',pauseInfo)];
function mapTabStep(){nSnd('ui_switch_tabs',.4);setMapTab(mapTab==='map'?'journal':'map')}

/* the map button, left of the clock: opens the map (and the journal); a dot on it while there's a journal entry you
   haven't looked at. Kept beside the clock's box whatever its size */
/* Keep the full stack within roughly a third of a short landscape screen. */
function vitalLayout(H,screenHeight,count){
 const rows=count===3?2+14/9:2;
 const scale=Math.min(H,Math.max(30,Math.floor(screenHeight*2/(3*rows))));
 const gap=scale-2*Math.round(scale*.46);
 const available=Math.floor((screenHeight/3-gap*(count-1))/rows);
 const bar=Math.max(14,Math.min(Math.round(scale*.46),available));
 return {bar,gap,total:bar*95/9}}
let HF=0;function hudFit(H0){const h=$('hud'),c=$('compass'),v=$('vitals'),bm=$('bMap'),bp=$('bPause'),mw=$('mapw');if(!h||!h.offsetWidth||HF)return;HF=1;
 for(const e of [$('cmp'),$('clock')])e.style.width=e.style.height='';
 for(const e of [h,c,v,bm,mw])e.style.top=e.style.right='';v.style.gap='';for(const e of [h,c])e.style.borderWidth=e.style.borderImageWidth=e.style.padding='';
 const sq=(e,s)=>{e.style.width=e.style.minWidth=e.style.height=e.style.minHeight=s};sq(bm,'');sq(bp,'');
 const T=Math.round(h.getBoundingClientRect().top);
 const H=H0||parseInt(getComputedStyle(v).getPropertyValue('--hud-size'),10)||50;
 const layout=vitalLayout(H,innerHeight,WSET.needs||WSET.temp||WSET.sleep?3:2);
 v.style.setProperty('--bar-height',layout.bar+'px');v.style.gap=layout.gap+'px';
 const fitC=(cv,ch)=>{const k=cv.offsetWidth/cv.offsetHeight;ch=Math.max(8,Math.round(ch));cv.style.height=ch+'px';cv.style.width=Math.round(ch*k)+'px'};
 /* on touch the frames slim down with the row (dg311): when the row has to shrink to fit a narrow phone, the stone frame and
    padding stayed full size and squeezed the clock into a small window in a big panel */
 if(document.body.classList.contains('touch')){const bw=Math.max(4,Math.min(7,Math.round(H*.14)))+'px';for(const e of [h,c]){e.style.borderWidth=e.style.borderImageWidth=bw;e.style.padding='1px 2px'}}
 if(c.offsetWidth)fitC($('cmp'),$('cmp').offsetHeight+H-c.offsetHeight);
 fitC($('clock'),$('clock').offsetHeight+H-h.offsetHeight);
 v.style.top=c.style.top=h.style.top=T+'px';
 if(bp&&bp.offsetWidth){const n=bp.offsetWidth;sq(bp,H+'px');const pz=bp.querySelector('.pzi');if(pz)pz.style.transform=`scale(${(H/n).toFixed(3)})`;
  mw.style.top=T+'px';h.style.right=Math.round(innerWidth-bp.getBoundingClientRect().left+6)+'px'}
 const r=h.getBoundingClientRect();sq(bm,H+'px');$('bMapI').style.width=Math.round(H*.62)+'px';bm.style.top=T+'px';bm.style.right=Math.round(innerWidth-r.left+8)+'px';
 const cr=c.offsetWidth?c.getBoundingClientRect():null,mr=bm.getBoundingClientRect();
 const space=(cr?cr.left:mr.left)-v.getBoundingClientRect().left-8;
 if(H>34&&(layout.total>space||cr&&cr.right>mr.left-8)){HF=0;return hudFit(Math.max(34,H-4))}
 requestAnimationFrame(()=>HF=0)}
function mapDot(){for(const d of [$('bMapDot'),$('jrTabDot')])if(d){d.hidden=!JNEW;d.textContent=JNEW>9?'9+':JNEW}}/* the same badge on the map button and on the Journal tab */
{const b=$('bMap');if(b){b.addEventListener('click',()=>{if(state==='play')openMap();b.blur()});
 const place=()=>hudFit();
 try{new ResizeObserver(()=>requestAnimationFrame(place)).observe($('hud'))}catch(e){}setInterval(place,1000);setTimeout(place,0);
 const ic=()=>{const I=ICO&&ICO.map;if(I){$('bMapI').innerHTML=`<img src="${I.u}" alt="">`}else setTimeout(ic,500)};ic()}}
