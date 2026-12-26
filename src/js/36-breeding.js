/* ---------- breeding ----------
   Two grown pets of a kind (the same player's) in one closed pen: feed them both and they lay, up to LAY_N eggs, in a nest box
   there, where the eggs start to warm (09 nboxTick). Only where there's room for more of the kind, and then both rest for
   a day. Mammoths have one calf instead, and need no nest box. Nothing else needs feeding. Plant-eaters take wheat, compys raw meat. d.fed: it has eaten; d.layT: seconds of rest left */
const FEED={compy:'raw',para:'grain',trike:'grain',pachyrhino:'grain',mammoth:'grain'},noEgg=k=>!!MOUNT[k]&&!MOUNT[k].egg,LAY_N=2,layRest=()=>CYCLE;
/* the others it could lay with: grown, its kind, whose it is, in its pen. L: the pen's tiles */
const mates=(d,L)=>dinos.filter(o=>o!==d&&o.tame&&live(o)&&!o.baby&&o.k===d.k&&(o.own||'')===(d.own||'')&&L.has(Math.floor(o.y)*N+Math.floor(o.x))&&!(o.layT>0));
/* the nest boxes in there that would take its eggs, any already warming its kind first */
const layBoxes=(d,L)=>NBOXES.filter(b=>b.k==='nbox'&&L.has(Math.floor(b.y)*N+Math.floor(b.x))&&!eggBad(b,kindEgg(d.k))&&(!b.inc||boxKind(b)===d.k&&(b.own||'')===(d.own||'')&&b.inc<BOX_MAX)).sort((a,b)=>(b.inc|0)-(a.inc|0));
/* why it won't eat just now, in a few words, or null */
function feedNo(d){const L=penHere(d);if(d.baby)return`${d.nm} is too young`;if(d.layT>0){const h=Math.max(1,Math.round(d.layT/CYCLE*24));return`${d.nm} is resting, ${h} hour${h>1?'s':''} left`}if(d.fed)return`${d.nm} has eaten`;
 if(petRoom(d.k,d,d.own)<1)return petTally(d.k,d,d.own);if(!L||!mates(d,L).length)return'It needs a grown mate in here';if(!noEgg(d.k)&&!layBoxes(d,L).length)return'It needs a nest box with room in here';return null}
/* food for it in your hand, and it's in a pen: Use is Feed (outside one, Use is what it always is) */
const canFeed=d=>held()===FEED[d.k]&&P.inv[FEED[d.k]]>0&&(!d.own||d.own===NPID)&&!!penHere(d);
function petFeed(d){faceTo(d);const no=feedNo(d);if(no){toast(no);P.cd=.4;return}
 grab(()=>{const f=FEED[d.k];if(!live(d)||feedNo(d)||!(P.inv[f]>0))return;P.inv[f]--;hbSync();updInv();petAsk(d,{feed:1});nSnd('player_eating',.5);voxCd(d,'I',1,18);ftext(d.x,d.y,'Fed','#e8f0c8',d.sp.hz||18)},d)}
/* the host's job, a few times a second: rest passes, and a pair that has eaten lays */
let layK=0;
function layTick(dt){for(const d of dinos)if(d.layT>0&&d.tame)d.layT=Math.max(0,d.layT-dt);if((layK-=dt)>0)return;layK=.8;
 for(const d of dinos){if(!d.fed||!d.tame||!live(d)||d.layT>0)continue;const L=penHere(d);if(!L)continue;const m=mates(d,L).find(o=>o.fed);if(!m)continue;
  if(noEgg(d.k)){if(petRoom(d.k,d,d.own)<1)continue;const[u,v]=youngSpot(d,L,Math.atan2(m.y-d.y,m.x-d.x),d.r+.5,[],[(d.x+m.x)/2,(d.y+m.y)/2]),c=addBig(d.k,u,v,d.own,{mode:'stay',hx:d.x,hy:d.y});c.hs=1;c.mode='stay';d.fed=m.fed=0;d.layT=m.layT=layRest();burst(c.x,c.y,'#fff3c8',10,8,1);voxCd(c,'B',1,20);ownTell(c,'A calf is born! Tap it to give it a name');break}
  let n=Math.min(LAY_N,petRoom(d.k,d,d.own)),b0=null;for(const b of layBoxes(d,L)){const a=Math.min(n,BOX_MAX-(b.inc|0));if(a<1)break;boxAdd(b,d.k,a,d.own);burst(b.x,b.y,'#fff3c8',8,6,1);n-=a;b0=b}
  if(!b0)continue;/* (no room any more: they lay when there is) */d.fed=m.fed=0;d.layT=m.layT=layRest();ownTell(d,boxTally(b0));if(Math.hypot(b0.x-P.x,b0.y-P.y)<16)sfxAt('peep',b0.x,b0.y,16)}}
