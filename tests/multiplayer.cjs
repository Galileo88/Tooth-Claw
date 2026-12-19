/* Run with node tests/multiplayer.cjs. Transport is deliberately offline.
   Clone each packet so the sender and receiver never share inventory references. */
require('./game-fixture.cjs')(`
{
 state='play';dinos=[];nests=[];drops=[];carcs=[];parts=[];texts=[];dayN=2;clk=60;svBase();
 for(const k of Object.keys(NAMES))ICO[k]={u:'',w:8,h:8};
 NET.role='host';wsTake({...WDEF(),needs:1,temp:1});
 const clone=x=>JSON.parse(JSON.stringify(x)),at={x:P.x,y:P.y};
 function peer(pid){const rp=Object.assign(mkP(),at,{remote:1,pid});
  return {rp,pid,out:[],send(m){this.out.push(clone(m))}}}
 const a=peer('guest1'),b=peer('guest2');PL=[P,a.rp,b.rp];NET.conns=[a,b];
 const send=(w,m)=>netHostMsg(w,clone(m));
 const fire=addProp({...at,k:'fire',fuel:51,_n:'h.1'});
 const other=addProp({...at,k:'fire',fuel:51,_n:'h.1'});
 netWReset();assert.notEqual(fire._n,other._n);
 const bush=addProp({...at,k:'bush',be:3});netWReset();bush.be--;netWScan();assert.equal(netWFlush().c[0][0],bush._n);
 const stale=netRec(fire);netWApply({g:[fire._n]});netWApply({c:[[fire._n,stale]]});
 assert.equal(netLookup(fire._n),undefined);
 const basket=addProp({...at,k:'basket',bx:'berry*4'});getBox(basket);netWFlush();
 const box={t:'box',op:'open',r:basket._n};
 send(a,box);send(b,box);assert.ok(a.out.pop().ok);assert.equal(b.out.pop().ok,false);
 send(b,{...box,op:'save',bx:'',s:netMe()});assert.equal(basket.bx,'berry*4');
 const saved=netMe();saved.inv.berry=4;saved.explored='15,2,0,3';
 send(a,{...box,op:'save',bx:'stone*2',s:saved});
 assert.equal(getBox(basket)[0].id,'stone');assert.equal(svMake().mp[a.pid].inv.berry,4);
 send(a,{...box,op:'close'});send(b,box);assert.ok(b.out.pop().ok);send(b,{...box,op:'close'});
 send(a,{t:'me',s:netMe()});assert.equal(netGuestSave(a.rp).fog,saved.explored);
 assert.equal(netGuestSave(b.rp).fog,null);
 const claim=(w,op,p,args={},s=netMe())=>{
  send(w,{t:'claim',id:netId(),op,r:p._n,args,s});return w.out.pop()};
 const forge=addProp({...at,k:'furnace'}),ore=netMe();
 Object.assign(ore.inv,{miron:4,log:2});
 assert.deepEqual(claim(a,'loadForge',forge,{k:'miron',n:2},ore).items,{miron:-2});
 assert.deepEqual(claim(a,'loadForge',forge,{k:'log',n:1},ore).items,{log:-1});
 assert.equal(forge.smeltT,45);assert.equal(claim(b,'unloadForge',forge,{k:'miron',n:2,space:2}).items,null);
 const packedForge=addProp({...at,k:'furnace',smeltT:17});assert.equal(JSON.parse(claim(b,'kit',packedForge).station.record).smeltT,17);
 rackTick(45);
 assert.equal(claim(a,'ingot',forge,{space:1,n:1}).items.ingot,1);
 assert.equal(claim(b,'ingot',forge,{space:1,n:1}).items,null);
 const tan=addProp({...at,k:'rack'}),skins=netMe();skins.inv.hide=2;
 assert.equal(claim(a,'tan',tan,{k:'hide',n:2},skins).items.hide,-2);
 assert.equal(claim(b,'untan',tan,{k:'hide',n:3,space:3}).items,null);
 assert.equal(JSON.parse(claim(a,'kit',tan).station.record).hides,2);assert.equal(claim(b,'kit',tan).items,null);
 WSET.pvp=1;P.club=1;
 netPvp(a.rp,5,'club');const hit=a.out.pop();
 assert.equal(hit.t,'pvph');const ack={t:'pvpAck',event:hit.event};
 send(b,ack);assert.equal(durOf('club'),DUR.club);
 send(a,ack);send(a,ack);assert.equal(durOf('club'),DUR.club-1);
 WSET.pvp=0;netPvp(a.rp,5,'club');assert.equal(durOf('club'),DUR.club-1);
 const rack=addProp({...at,k:'dry',hang:[],dm:0,df:0});
 const meat=netMe();meat.inv.raw=2;
 assert.equal(claim(a,'hang',rack,{k:'raw',n:2,slots:[2,5]},meat).items.raw,-2);
 dryTick(15);assert.deepEqual(netRec(rack).hang,svMake().props.add.find(p=>p._n===rack._n).hang);
 assert.equal(netRec(rack).hang[0].t,15);dryTick(DRY_T);
 assert.equal(claim(a,'dry',rack,{k:'jerky',n:2,space:2}).items.jerky,2);
 assert.equal(claim(b,'dry',rack,{k:'jerky',n:2,space:2}).items,null);
 const body={...at,_n:'carc',meat:1,k:'compy'};carcs=[body];
 const win=claim(a,'meat',body);assert.equal(win.items.raw,1);
 assert.equal(claim(b,'meat',body).items,null);
 send(a,{t:'cc',n:'carc',o:{meat:1}});assert.equal(body.meat,0);
 const before=netMe();before.pending=win.id;send(a,{t:'me',s:before});assert.equal(a.rp.sv.inv.raw,1);
 const drop={...at,k:'berry',_n:'berry'};drops=[drop];
 assert.equal(claim(a,'drop',drop).items.berry,1);assert.equal(claim(b,'drop',drop).items,null);
 const nest={...at,k:'compy',eggs:1,sz:1};nests=[nest];
 const ns=clone(netNestsNear(P.x,P.y));assert.equal(ns.length,1);
 assert.equal(claim(a,'egg',nest).items.cmpegg,1);assert.equal(claim(b,'egg',nest).items,null);
 const camp=addProp({...at,k:'fire',fuel:0});const cook=netMe();cook.inv.alog=3;cook.inv.raw=1;cook.flaskW=1;
 assert.equal(claim(a,'fuel',camp,{k:'alog',n:3},cook).items.alog,-3);
 assert.equal(camp.fuelN,2);assert.equal(claim(a,'unfuel',camp,{k:'alog',space:2,n:2}).items.alog,2);
 assert.equal(claim(b,'unfuel',camp,{k:'alog',space:2,n:2}).items,null);
 assert.equal(camp.fuel,90);assert.equal(claim(a,'cook',camp,{id:'broth'},cook).items.water,-1);
 assert.equal(a.rp.sv.flaskW,0);assert.equal(a.rp.sv.inv.raw,0);cookTick(camp,80,1);
 const space={broth:1};assert.equal(claim(a,'meal',camp,{space}).items.broth,1);
 assert.equal(claim(b,'meal',camp,{space}).items,null);
 const kit=claim(a,'kit',other);assert.equal(kit.items.kfire,1);assert.equal(JSON.parse(kit.fire)[0],51);
 assert.equal(claim(b,'kit',other).items,null);
 NET.role='guest';netGObjs({ns});assert.equal(nests[0].eggs,1);
 NET.hc={send(m){this.last=clone(m)}};NET.claim={id:kit.id,op:'kit',p:other};
 const prev=P.inv.kfire||0;netGuestMsg(kit);netGuestMsg(kit);
 assert.equal(P.inv.kfire,prev+1);assert.equal(NET.hc.last.t,'me');
 const sleep=[];
 for(const delay of [false,true]){
  P.fullness=80;P.hydration=80;P.slp=.5;clk=phaseClk(.75);
  netGuestMsg({t:'wake',gone:phaseClk(.962)-clk});
  if(delay)netSnap({clk:phaseClk(.962),day:2,ws:{...WDEF(),needs:1},d:[],pl:[],wx:{}});
  netPlayerPre(.02);sleep.push([P.fullness,P.hydration])}
 assert.deepEqual(sleep[0],sleep[1]);assert.ok(P.fullness<80&&P.hydration<80);
 NET.role='host';NET.claim=null;P.slp=.5;a.rp.slp=b.rp.slp=.5;
 clk=phaseClk(.75);netSleepCheck();assert.equal(a.out.pop().gone,NET.wakeNow.gone);
 const distant={k:'compy',x:P.x+65,y:P.y,nest:1,sz:1,eggs:2,cr:0,ph:0};
 nests.push(distant);a.live=1;a.out=[];netBackupTick();
 while(a.back)netBackupTick();
 for(const packet of a.out)netBackupPart(packet);
 assert.ok(NET.backup);const good=NET.backup;netBackupPart({first:true,d:'{'});
 assert.equal(NET.backup,good);
 nests.pop();netRestoreDistant();assert.equal(nests.length,2);assert.equal(nests[1].eggs,2);
 console.log('PASS multiplayer storage, claim races, dry racks, item IDs, removal, map, nests and sleep');
}
`);
