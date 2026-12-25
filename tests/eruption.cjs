/* Run with node tests/eruption.cjs [seed] [size]. The volcano's eruptions: when, the sky, falling rocks, fires, camps, the
   lava, pets, sleeping through one, saving and co-op. */
require('./game-fixture.cjs')(`
{
 assert.ok(VOLC,'this island has its volcano');
 state='play';P.alive=true;P.wake=0;P.hp=100;parts=[];texts=[];drops=[];carcs=[];nests=[];dinos=[];walls=[];fires=[];MTP=[];svBase();
 WSET.dmg='normal';now=1000;PL=[P];spawnT=1e9;R3.fx=P.x;R3.fy=P.y;R3.vr=30;for(const k of Object.keys(NAMES))ICO[k]={u:'',w:8,h:8};for(const k of ['para','compy','trike','raptor'])SPR[k]??={};
 const said=[];toast=s=>said.push(s);vox=()=>1;sfx=sfxAt=()=>0;const heard=s=>said.splice(0).some(q=>q.includes(s));
 const set=a=>{ERU.at=absD()-a/CYCLE;ERS.a=null},go=(s,f)=>{for(let i=0;i<s*20;i++){now+=.05;clk+=.05;if(clk>=CYCLE){clk-=CYCLE;dayN++}time=clkPhase(clk);if(f)f();eruTick(.05)}};
 // The first comes about day 10, in the afternoon or evening; an old world gets a few days' grace.
 for(const d of [1,3,30]){dayN=d;clk=60;eruReset();eruTick(.05);const n=Math.floor(ERU.at),ph=clkPhase((ERU.at-n)*CYCLE);assert.ok(d>9?n>=d+2&&n<=d+5:n>=9&&n<=12,d+' -> '+n);assert.ok(ph>.35&&ph<.63,'time of day '+ph)}
 // Somewhere to stand on the volcano's island, away from the mountain (S), and one on the main island (Q).
 let S=null,Q=null;{const spot=(ok,sc)=>{let b=null,bs=-1e9;for(let y=8;y<N-8;y++)out:for(let x=8;x<N-8;x++){if(!ok(x,y))continue;const s=sc(x,y);if(s<=bs)continue;for(let u=-4;u<=4;u++)for(let v=-4;v<=4;v++)if(!walk(x+u,y+v)||cliffH(x+u,y+v)!==cliffH(x,y))continue out;bs=s;b=[x+.5,y+.5]}return b};
  S=spot((x,y)=>islDist(ISD.v,x,y)<-7&&!lmq(x,y),(x,y)=>Math.min(24,Math.hypot(x-VOLC.x,y-VOLC.y)));Q=spot((x,y)=>islDist(ISD.v,x,y)>30&&islDist(ISD.s,x,y)>20,(x,y)=>-Math.hypot(x-N/2,y-N/2))}
 assert.ok(S&&Q);for(const s of[Q,S]){[P.x,P.y]=s;for(const p of near2p(P.x,P.y,14))delProp(p)}
 assert.ok(eruIsl(P)&&Math.hypot(S[0]-VOLC.x,S[1]-VOLC.y)>VOLC.rb+6);
 // Ash by place: all of it on the island, some at its shore, less and less over the sea, none on the other islands' far sides.
 assert.equal(ashK(...S),1);assert.equal(ashK(...Q),0);assert.equal(ashK(VOLC.x,VOLC.y),1);{let was=2,at=0,none=0;for(let d=0;d<N*.45;d+=.5){const a=Math.atan2(N/2-VOLC.y,N/2-VOLC.x),k=ashK(VOLC.x+Math.cos(a)*d,VOLC.y+Math.sin(a)*d),e=islDist(ISD.v,VOLC.x+Math.cos(a)*d,VOLC.y+Math.sin(a)*d);if(e>0&&e<22){at++;assert.ok(k>0&&k<=.4,'subtle on the way: '+k)}if(e>=26){none++;assert.equal(k,0)}}assert.ok(at&&none)}
 // The sky: clear, grey with light dust the day before, thick during it, thinning over half a day.
 dayN=12;clk=phaseClk(.4);assert.deepEqual([eruDust(-CYCLE-1),eruSky(-CYCLE-1)],[0,0]);assert.ok(eruDust(-600)>.2&&eruDust(-600)<.4&&eruSky(-600)>.7);assert.equal(eruDust(100),1);assert.equal(eruSky(100),1);
 let last=2;for(let u=0;u<=1;u+=.1){const v=eruDust(ERU_L+u*CYCLE*.5);assert.ok(v<last);last=v}assert.ok(last<.01&&eruSky(ERU_L+CYCLE*.5)===0);set(-600);assert.ok(overcast()>.7);[P.x,P.y]=Q;assert.equal(eruGrey(),0);assert.equal(eruAshN(),0);[P.x,P.y]=S;assert.ok(eruAshN()>0||!pbW);WX.pd=dayN;WX.pk='storm';WX.p0=0;WX.p1=CYCLE;updWeather(.05);assert.equal(WX.kind,'clear','ash, not rain');[P.x,P.y]=Q;updWeather(.05);assert.equal(WX.kind,'storm','other islands keep their weather');WX.rain=WX.storm=0;[P.x,P.y]=S;WX.pk=null;
 // On the main island you'd never know: nothing said, no shaking, no rocks, and the camps there are safe.
 [P.x,P.y]=Q;said.length=0;set(-CYCLE-1);go(3);set(-1);go(60);assert.equal(ERS.rk.length,0);assert.equal(said.length,0,said.join());assert.ok(!(ERS.q>0)&&!shake);assert.equal(overcast(),0);assert.ok(ERU.fl.length>=2,'but it is erupting');
 {const b=addProp({k:'bench',x:Q[0]+2,y:Q[1],v:0,sh:0,rg:0});for(let i=0;i<60;i++)assert.ok(!eruCamps().some(h=>h.p===b));delProp(b)}
 // Coming over while it's going on, you're told, once, and it's as bad as for anyone there.
 [P.x,P.y]=S;go(1,()=>P.iv=9);assert.ok(heard('erupting'));go(1,()=>P.iv=9);assert.ok(!heard('erupting'));
 // On the island the warning is said once the day before; then it starts, felt and dangerous.
 ERS.rk=[];ERS.q=0;shake=0;said.length=0;set(-CYCLE-1);go(3);assert.ok(heard('sky has gone grey'));go(3);assert.ok(!heard('sky'));
 set(-1);const seen=new Set();go(1.5);assert.ok(heard('erupting'));assert.ok(ERS.q>0,'shaken');assert.ok(shake>0);assert.equal(eruFelt(),1);
 go(60,()=>{P.iv=9;for(const k of ERS.rk)seen.add(k)});assert.ok(seen.size>=12&&seen.size<=80,'rocks in a minute: '+seen.size);for(const k of seen)assert.ok(Math.hypot(k.x-P.x,k.y-P.y)<16&&islDist(ISD.v,k.x,k.y)<=9);
 // You can see where one will land, and step out of the way. Stay, and it hurts.
 ERS.rk=[];ERS.fire=[];P.iv=0;P.hp=100;set(-9e6);eruFall({x:P.x,y:P.y,d:1,s:1});const k0=ERS.rk[0];assert.ok(k0.up||eruPos(k0)[2]-k0.g>200);k0.t=ERU_T;assert.ok(Math.hypot(eruPos(k0)[0]-P.x,eruPos(k0)[1]-P.y)<1e-6&&Math.abs(eruPos(k0)[2]-k0.g)<1e-6);
 const strike=(dx,o={})=>{Object.assign(P,{iv:0,hp:100,alive:true,slp:0,mnt:0,kbt:0,stun:0},o);const r=eruStrike(P.x+dx,P.y);return[r,Math.round(100-P.hp)]};
 assert.deepEqual(strike(0),[true,20]);assert.deepEqual(strike(ERU_R+P.r+.1),[false,0]);assert.deepEqual(strike(0,{slp:5}),[false,0]);P.slp=0;WSET.dmg='none';assert.deepEqual(strike(0),[false,0]);WSET.dmg='normal';P.hp=5;P.iv=0;let cause='';const die0=die;die=c=>{cause=c};eruStrike(P.x,P.y);assert.equal(cause,CAUSE.rock);die=die0;P.hp=100;P.alive=true;state='play';
 // Animals under one are hurt, without blaming you; pets never are.
 {const mk0=(k,x,o={})=>{const d=svDino({k,x,y:P.y+3,a:0,hp:SP[k].hp,g:++gid,hun:0,...o});dinos.push(d);return d};dinos=[];const t=mk0('trike',P.x+3),c=addTame(P.x+3,P.y+3);const h=t.hp;ERS.rk=[];eruThrow(P.x+3,P.y+3);ERS.rk[0].t=ERU_T;P.iv=9;eruTick(.05);assert.equal(t.hp,h-ERU_DMG);assert.ok(!(t.mad>0)&&t.goal!=='fight'&&t.scared>0);assert.equal(c.hp,TAME_HP);dinos=[]}
 // A tree it hits burns for a while and grows back days later; fire doesn't spread; standing in it burns you.
 {const t=addProp({k:'tree',ts:'oak',x:P.x+4,y:P.y,hp:5,v:0,sh:0,rg:0}),u=addProp({k:'tree',ts:'oak',x:P.x+5.2,y:P.y,hp:5,v:0,sh:0,rg:0});ERS.rk=[];ERS.fire=[];eruThrow(P.x+4.5,P.y-.5);assert.ok(ERS.rk[0].f);go(ERU_T+1,()=>P.iv=9);assert.equal(ERS.fire.length,1);assert.equal(t.hp,5);go(ERU_FIRE,()=>P.iv=9);assert.equal(ERS.fire.length,0);assert.equal([t,u].filter(q=>q.hp<=0).length,1);const b=t.hp<=0?t:u;assert.ok(b.rg>2*CYCLE&&b.rg<4.5*CYCLE);delProp(t);delProp(u);
  P.iv=0;P.hp=100;P.burnT=0;ERS.fire=[{x:P.x+.2,y:P.y,l:9,tr:0,ph:0}];eruTouch();assert.equal(Math.round(P.hp),95);assert.ok(P.burnT>0&&P.kbt>0);eruTouch();assert.equal(Math.round(P.hp),95);ERS.fire=[];P.kbt=0;P.burnT=0}
 // Camps: at most two hits each, never a bed or a fire; what was in it, and half of what it was made of, is in a bundle.
 {const B=[];for(let i=0;i<9;i++)B.push(addProp({k:i%3?'rack':'basket',x:P.x-4+i,y:P.y+2,v:0,sh:0,rg:0,hides:0,lth:0,tt:0,bx:''}));const bed=addProp({k:'lean',x:P.x,y:P.y-2,d:0,v:0,sh:0,rg:0});let most=0,none=0;for(let i=0;i<300;i++){const H=eruCamps().filter(h=>B.includes(h.p)||h.p===bed);most=Math.max(most,H.length);if(!H.length)none++;assert.ok(H.every(h=>h.p!==bed&&h.t>=20&&h.t<=ERU_L-20)&&new Set(H.map(h=>h.p)).size===H.length)}assert.equal(most,ERU_CAMP);assert.ok(none>40&&none<150);
  for(const p of B)delProp(p);const bk=addProp({k:'basket',x:P.x+2,y:P.y+2,v:0,sh:0,rg:0,bx:'berry*7,axe*1*12,,spear*2*5'}),rk=addProp({k:'rack',x:P.x-2,y:P.y+2,v:0,sh:0,rg:0,hides:2,lth:3,tt:0});said.length=0;
  assert.ok(eruBreak(bk));assert.ok(heard('smashed your'));assert.ok(!hasProp(bk));const b1=near2p(P.x+2,P.y+2,.5).find(p=>p.k==='bundle');assert.deepEqual([b1.b_berry,b1.t_axe,b1.u_axe,b1.t_spear],[7,1,12,2]);const c=REC.find(r=>r.id==='basket').c;for(const k in c)assert.equal(b1['b_'+k]||0,Math.floor(c[k]/2));
  eruBreak(rk);const b2=near2p(P.x-2,P.y+2,.5).find(p=>p.k==='bundle');assert.ok(b2.b_hide>=2&&b2.b_leather>=3);assert.ok(!eruBreak(rk),'only once');P.x=b1.x;P.y=b1.y;P.slots=['hand',...Array(7).fill(null)];P.bag=Array(16).fill(null);const n0=P.inv.berry||0;takeBundle(b1);assert.equal(P.inv.berry,n0+7);[P.x,P.y]=S;
  const w=addProp({k:'stonew',x:P.x+3,y:P.y+3,d:0,hp:200,v:0,sh:0,rg:0});eruBreak(w);assert.equal(w.hp,120);assert.ok(!w.gone);eruBreak(w);eruBreak(w);assert.ok(w.gone);delProp(w);delProp(b2);delProp(bed)}
 // The lava: from the rim, down the mountain and out over the ground, ending at the sea at the latest. It runs on over the eruption.
 for(let i=0;i<12;i++){const F=eruFlows();assert.ok(F.length>=2&&F.length<=3);for(const L of F){assert.ok(Math.hypot(L[0][0]-VOLC.x,L[0][1]-VOLC.y)<VOLC.rim+.5);const e=L[L.length-1];assert.ok(Math.hypot(e[0]-VOLC.x,e[1]-VOLC.y)>VOLC.rb*.7);{const D=L.map(q=>Math.hypot(q[0]-VOLC.x,q[1]-VOLC.y));assert.ok(D.every((v,k)=>!k||v>D[k-1]-.35),'always away from the mountain')}assert.ok(L.every((q,k)=>!k||Math.hypot(q[0]-L[k-1][0],q[1]-L[k-1][1])<1.1),'no gaps');assert.ok(L.filter(q=>!land(q[0],q[1])).length<=1);assert.ok(!L.some(q=>near2p(q[0],q[1],q[2]+.4).some(p=>p.k==='tablet')))}}
 ERU.fl=eruFlows();ERS.rc=[];set(0);ERU.l0=ERU.at;assert.equal(eruHead(0),0);let h0=0;for(const a of [30,80,140,210]){set(a);ERU.l0=ERU.at;assert.ok(eruHead(0)>h0);h0=eruHead(0)}assert.equal(h0,ERU.fl[0].length);
 // It comes out of the crater: the lake is up at the brim before the first stream runs, which starts from it, widest at the rim.
 set(0);ERU.l0=ERU.at;assert.ok(eruPool()==null||eruPool()<VOLC.lvH+1);let up=0;for(let a=1;a<=30;a++){set(a);ERU.l0=ERU.at;if(eruHead(0)>1)assert.ok(eruPool()>=eruBrim()-.5,'full first');assert.ok(eruPool()>=up);up=eruPool()}assert.ok(up>VOLC.lvH+15);set(ERU_L+60);ERU.l0=ERU.at;assert.equal(eruPool(),null);
 for(const L of ERU.fl){assert.ok(Math.hypot(L[0][0]-VOLC.x,L[0][1]-VOLC.y)<VOLC.rim*.7,'from the lake');const rim=L.filter(q=>Math.abs(Math.hypot(q[0]-VOLC.x,q[1]-VOLC.y)-VOLC.rim)<.5).map(q=>q[2]);assert.ok(Math.max(...rim)>1.1&&L[0][2]>.9);const q=L.find(q=>Math.hypot(q[0]-VOLC.x,q[1]-VOLC.y)>=VOLC.rim*.97),a=Math.atan2(q[1]-VOLC.y,q[0]-VOLC.x);assert.ok(VOLC.rimH(a)<eruBrim()+17,'out over a low part of the rim: '+(VOLC.rimH(a)-eruBrim()))}
 // It burns you while it glows, and is only rock a day later.
 {const L=ERU.fl[0],m=L[L.length-6];[P.x,P.y]=m;ERS.fire=[];P.burnT=0;P.iv=0;P.hp=100;set(230);ERU.l0=ERU.at;assert.ok(eruLava(P.x,P.y));eruTouch();assert.equal(Math.round(P.hp),90);assert.ok(P.kbt>0);P.kbt=P.burnT=0;ERU.l0=absD()-(ERU_L+CYCLE+9)/CYCLE;assert.equal(eruCool(),1);assert.equal(eruLava(m[0],m[1]),null);eruTouch();assert.equal(Math.round(P.hp),90);
  // What's built in its way burns with all that's in it, a bed too; a bundle comes through. Beside it, nothing is touched.
  const q=L[L.length-9],put=(k,o)=>addProp({k,x:q[0],y:q[1],v:0,sh:0,rg:0,...o}),bk=put('basket',{bx:'berry*7'}),bed=put('lean',{d:0}),bn=put('bundle',{b_wood:3}),off=addProp({k:'bench',x:q[0]+5,y:q[1]+5,v:0,sh:0,rg:0}),safe=!L.concat(...ERU.fl).some(z=>Math.hypot(z[0]-off.x,z[1]-off.y)<z[2]+.5);
  [P.x,P.y]=S;set(20);ERU.l0=ERU.at;assert.ok(eruHead(0)<L.length-9);go(3,()=>P.iv=9);assert.ok(hasProp(bk),'not yet');said.length=0;set(195);ERU.l0=ERU.at;go(8,()=>P.iv=9);assert.ok(!hasProp(bk)&&!hasProp(bed)&&hasProp(bn));assert.equal(bn.b_berry,undefined);assert.ok(heard('Lava has burned'));if(safe)assert.ok(hasProp(off));
  // A pet it catches is burned, at home too, and can die of it. It moves off, though.
  dinos=[];const d=addPara(q[0],q[1],NPID,{nm:'Fern',mode:'stay'});d.baby=false;d.age=1;paraSet(d);d.hp=40;const nb=addProp({k:'nbox',x:off.x,y:off.y+1,v:0,sh:0,rg:0});d.box=nb;d.hx=nb.x;d.hy=nb.y;ERS.ft=0;eruTick(.05);assert.ok(d.hp<40);const x0=[d.x,d.y];d.hp=3;d.x=q[0];d.y=q[1];ERS.ft=0;said.length=0;eruTick(.05);assert.ok(d.dying>0);assert.ok(heard('Fern was killed by the lava'));assert.equal(carcs.length,0);dinos=[]}
 // Pets get themselves out of it, whichever side of it they were told to be on, and don't walk back in; nor does a campfire scare them off.
 {set(150);ERU.l0=ERU.at;let tried=0;
  for(const L of ERU.fl)for(let k=L.length-4;k>L.length-26&&tried<6;k-=3){const q=L[k],p=L[k-1],h=Math.atan2(q[1]-p[1],q[0]-p[0]);if(!walk(q[0],q[1])||Math.hypot(q[0]-VOLC.x,q[1]-VOLC.y)<VOLC.rb+3)continue;
   for(const kind of ['compy','para'])for(const s of [1,-1]){const X=q[0]+Math.cos(h+s*PI/2)*4.5,Y=q[1]+Math.sin(h+s*PI/2)*4.5,Z=[q[0]-Math.cos(h+s*PI/2)*.3,q[1]-Math.sin(h+s*PI/2)*.3];
    if(!canStand(X,Y,.4)||eruLava(X,Y,1.2)||!canStand(q[0]-Math.cos(h+s*PI/2)*3,q[1]-Math.sin(h+s*PI/2)*3,.4))continue;tried++;
    set(236);ERU.l0=ERU.at;[P.x,P.y]=[X,Y];P.iv=9;const nb=addProp({k:'nbox',x:X,y:Y,v:0,sh:0,rg:0});dinos=[];const d=kind==='para'?addPara(...Z,NPID,{mode:'stay',hx:X,hy:Y}):addTame(...Z,{mode:'stay',hx:X,hy:Y});if(kind==='para'){d.baby=false;d.age=1;paraSet(d);d.hp=d.sp.hp}d.box=nb;
    assert.ok(eruLava(d.x,d.y));let inn=0,out=0;for(let i=0;i<20*20&&live(d);i++){now+=.05;frameNo++;d.drF=frameNo;eruTick(.05);updDino(d,.05);if(eruLava(d.x,d.y)){inn+=.05;if(out)out=-1e9}else out++}
    assert.ok(live(d),kind+' got out');assert.ok(inn<2.5,kind+' in it for '+inn.toFixed(1)+' s');assert.ok(out>0,kind+' walked back in');delProp(nb)}}
  assert.ok(tried>=4,'tried '+tried);
  dinos=[];set(-9e6);[P.x,P.y]=S;const c=addTame(S[0]+4,S[1],{mode:'follow'});c.scared=5;c.fx=S[0];c.fy=S[1];let same=0;eruPet(c,.05,()=>{same=1;return[1,0,1,null]});assert.equal(same,1,'its own fire is nothing to run from');dinos=[]}
 // A wall knocked down far from the host still reaches a friend standing there.
 {const F=Object.assign(mkP(),{remote:1,pid:'pF',alive:true,x:S[0]+60,y:S[1]});let at=null;for(let y=8;y<N-8&&!at;y+=3)for(let x=8;x<N-8;x+=3)if(walk(x,y)&&Math.hypot(x-S[0],y-S[1])>40&&!near2p(x,y,2).length){at=[x+.5,y+.5];break}
  [P.x,P.y]=S;NET.role='host';NET.conns=[{rp:F,pid:'pF',send(){}}];PL=[P,F];const w=addProp({k:'stonew',x:at[0],y:at[1],d:0,hp:60,v:0,sh:0,rg:0});netWReset();netWFlush();const ref=netRef(w);assert.ok(Math.hypot(w.x-P.x,w.y-P.y)>NWR*2);assert.ok(eruBreak(w));world(.05);assert.ok(!hasProp(w));const m=netWFlush();assert.ok(m&&m.g.includes(ref),'sent');NET.role=null;NET.conns=[];PL=[P]}
 // Asleep through it: camps are still hit, nothing falls on you, and you're told.
 {[P.x,P.y]=S;const b=[];for(let i=0;i<6;i++)b.push(addProp({k:'bench',x:P.x+i,y:P.y+3,v:0,sh:0,rg:0}));eruReset();set(-60);eruTick(.05);ERU.cp=0;const c0=eruCamps;eruCamps=()=>[{t:50,p:b[0]}];said.length=0;clk+=600;if(clk>=CYCLE){clk-=CYCLE;dayN++}eruTick(.05);eruCamps=c0;assert.ok(!hasProp(b[0])&&hasProp(b[1]));assert.ok(said.some(s=>s.includes('while you slept')));assert.equal(ERS.rk.length,0);assert.ok(ERU.fl.length>=2)}
 // Over, it plans the next, 12 days or more on, and the cold lava stays till then.
 {const was=ERU.at,n=ERU.fl.length;set(CYCLE+ERU_L+5);ERU.cp=1;eruTick(.05);assert.ok(ERU.at-absD()>10&&ERU.at-absD()<16);assert.equal(ERU.cp,0);assert.equal(ERU.fl.length,n);assert.equal(eruSky(),0)}
 // Saved with the world; no shower of stars that night.
 {ERU.at=dayN+.4;ERU.l0=dayN-3;const e=JSON.parse(JSON.stringify(svMake().eru));eruReset();eruSet(e);assert.equal(ERU.at,dayN+.4);assert.equal(ERU.l0,dayN-3);assert.ok(ERU.fl.length);eruReset(undefined);assert.equal(ERU.at,null);assert.equal(eruSky(),0);set(-100);assert.ok(eruNear());set(-CYCLE*2);assert.ok(!eruNear())}
 // Co-op: the host decides, every game sees the same rocks and the same lava, and each looks after its own player.
 {const F=Object.assign(mkP(),{remote:1,pid:'pF',alive:true,x:S[0]+(S[0]>VOLC.x?-1:1)*3,y:S[1]}),out=[],w={rp:F,pid:'pF',send:m=>out.push(JSON.parse(JSON.stringify(m)))};NET.role='host';NET.conns=[w];PL=[P,F];set(-1);go(40,()=>P.iv=9);const e=out.find(m=>m.t==='eru'),r=out.filter(m=>m.t==='ebl');assert.ok(e&&e.fl.length>=2&&e.at===ERU.at);assert.ok(r.length>6);assert.ok(r.some(m=>Math.hypot(m.x-F.x,m.y-F.y)<16)&&r.some(m=>Math.hypot(m.x-P.x,m.y-P.y)<16),'round both');
  const mine=JSON.stringify(ERU.fl);NET.role='guest';NET.conns=[];PL=[P];eruReset();netGuestMsg(e);assert.equal(JSON.stringify(ERU.fl),mine);ERS.rk=[];netGuestMsg(r[0]);assert.equal(ERS.rk.length,1);assert.ok(!ERS.rk[0].host);const at=ERU.at,n=drops.length;go(30,()=>P.iv=9);assert.equal(ERS.rk.length,0);assert.equal(ERU.at,at);assert.equal(drops.length,n,'a guest makes nothing of its own');NET.role=null}
 // What's left of one lies on the ground like any stone: nothing floats, nothing jumps into the pack, and picked up it's gone for good.
 {NET.role=null;NET.conns=[];PL=[P];[P.x,P.y]=S;P.alive=true;state='play';eruReset();for(const p of props.filter(p=>p.er))delProp(p);drops=[];let q=null;for(let i=0;i<90&&!q;i++){const x=P.x+Math.cos(i)*(1.5+i*.05),y=P.y+Math.sin(i)*(1.5+i*.05);eruLand({x,y,g:0,s:1,d:0,host:1,t:ERU_T,f:null,w:!land(x,y)});q=props.find(p=>p.er)}
  assert.ok(q&&q.k==='stones'&&!drops.length,'a stone on the ground');dinos=[];P.inv.stone=0;P.x=q.x;P.y=q.y;P.iv=9;for(let i=0;i<20;i++)updPlayer(.05);assert.ok(!(P.inv.stone>0)&&hasProp(q),'you walk over it');
  const t=iTarget();assert.ok(t&&t.k==='loose'&&/^Pick up stones/.test(t.label),JSON.stringify(t&&t.label));
  const sv=svProps().add.filter(p=>p.er);assert.ok(sv.some(p=>p.k==='stones'),'saved');pickLoose(t.p);assert.equal(P.inv.stone,1);assert.ok(!hasProp(t.p)&&!depletedLoose.has(t.p),'gone for good');
  for(const p of props.filter(p=>p.er))delProp(p);let n=0;for(let i=0;i<4000&&n<ERU_ST+15;i++){const x=3+R()*(N-6),y=3+R()*(N-6);if(land(x,y)&&Math.hypot(x-P.x,y-P.y)>30&&eruStone(x,y))n++}assert.ok(n>ERU_ST);assert.equal(props.filter(p=>p.er).length,ERU_ST);for(const p of props.filter(p=>p.er))delProp(p)}
 // Its shadow draws in and darkens as it falls, down to just the ground it hurts you on.
 {let r=1e9,a=0;for(let t=0;t<=ERU_T+.01;t+=ERU_T/12){const s=eruShade({t});assert.ok(s[0]<r&&s[4]>a,'smaller and darker '+s);r=s[0];a=s[4]}assert.ok(Math.abs(r-ERU_R*TU)<.01);assert.ok(eruShade({t:0})[0]>ERU_R*TU*2)}
 // A world saved with floating stones in it opens with them on the ground, and saves them that way.
 {const o=JSON.parse(JSON.stringify(svMake()));o.drops=[{drop:1,k:'stone',x:S[0]+1,y:S[1],b:1},{drop:1,k:'berry',x:S[0],y:S[1]+1,b:1}];svApply(o);assert.deepEqual(drops.map(d=>d.k),['berry']);const q=props.filter(p=>p.er);assert.equal(q.length,1);assert.equal(q[0].k,'stones');const o2=JSON.parse(JSON.stringify(svMake()));assert.equal(o2.props.add.filter(p=>p.er).length,1);assert.ok(!o2.drops.some(d=>d.k==='stone'))}
 // They fly as thrown things do: out from the crater, along at a steady speed, down faster and faster, and near it, up out of the crater first.
 {NET.role=null;NET.conns=[];PL=[P];let near=0,far=0;for(let i=0;i<400;i++){const a=R()*TAU,D=4+R()*60,x=VOLC.x+Math.cos(a)*D,y=VOLC.y+Math.sin(a)*D;if(x<3||y<3||x>N-3||y>N-3)continue;ERS.rk=[];eruThrow(x,y);const k=ERS.rk[0],at=[0,.25,.5,.75,1].map(u=>eruPos(k,u*ERU_T)),st=at.slice(1).map((p,j)=>[p[0]-at[j][0],p[1]-at[j][1],p[2]-at[j][2]]);
   const out=Math.atan2(k.y-VOLC.y,k.x-VOLC.x);for(const v of st){assert.ok(Math.abs(angD(Math.atan2(v[1],v[0]),out))<.35,'out from the crater, '+D);assert.ok(Math.abs(Math.hypot(v[0],v[1])-Math.hypot(st[0][0],st[0][1]))<1e-6,'steady along')}
   for(let j=1;j<4;j++){assert.ok(st[j][2]<st[j-1][2]-1,'faster and faster down');assert.ok(Math.abs(st[j][2]-st[j-1][2]-(st[1][2]-st[0][2]))<1e-6,'one gravity')}
   assert.ok(Math.hypot(at[4][0]-k.x,at[4][1]-k.y)<1e-9&&Math.abs(at[4][2]-k.g)<1e-9,'lands on its shadow');
   if(k.up){near++;assert.ok(st[0][2]>0,'up first');assert.ok(Math.hypot(at[0][0]-VOLC.x,at[0][1]-VOLC.y)<=VOLC.rim)}else{far++;assert.ok(at[0][2]-k.g>=240&&D>=ERU_LOB-.1)}}
  assert.ok(near>20&&far>100);ERS.rk=[];ERS.fire=[]}
 console.log('PASS eruption: timing, sky, rocks, fires, camps, lava, pets, sleep, saving and co-op');
}
`);
