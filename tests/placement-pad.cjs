/* Run with node tests/placement-pad.cjs. */
require('./game-fixture.cjs')(`
{
  for(const k of Object.keys(NAMES))ICO[k]={u:'',w:8,h:8};
  BOOT.on=false;state='play';inMode='pad';
  const pad={connected:true,axes:[],buttons:Array.from({length:17},()=>({pressed:false}))};
  navigator.getGamepads=()=>[pad];
  function press(button){
    pad.buttons[button].pressed=true;
    pollPad(.016);pollPad(.016);
    pad.buttons[button].pressed=false;
    pollPad(.016);
  }
  const count=props.length;
  for(const id of Object.keys(KIT)){
    P.inv[id]=1;P.slots.fill(null);
    P.slots[7]=id;selectIdx(7);
    assert.equal(placing.id,KIT[id]);
    press(5);
    assert.equal(P.sel,0,id+' RB wraps once');
    assert.equal(placing,null);
    press(4);
    assert.equal(placing.id,KIT[id]);
    assert.equal(P.inv[id],1);
    P.inv[id]=0;
  }
  P.inv.kfire=P.inv.ktent=1;P.slots[1]='kfire';P.slots[2]='ktent';
  P.inv.berry=1;P.slots[3]='berry';
  selectIdx(1);press(5);
  assert.equal(placing.id,'tent');
  const angle=placing.rot;
  press(3);
  assert.equal(placing.rot,(angle+1)%8);
  assert.equal(state,'play');
  press(4);
  assert.equal(placing.id,'fire');
  press(1);
  assert.equal(placing,null);
  press(4);press(5);press(5);press(5);
  assert.equal(held(),'berry');assert.equal(placing,null);
  assert.equal(props.length,count);
  assert.equal(P.inv.kfire,1);assert.equal(P.inv.ktent,1);
  console.log('Placement controls passed for',Object.keys(KIT).length,'kits');
}
`);
