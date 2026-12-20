import test from 'node:test';
import assert from 'node:assert/strict';
import { drawScene, scenes } from '../web/engine.mjs';

function record(id, w, h, t, options) {
  const output = [];
  const methods = new Set(['save','restore','beginPath','ellipse','fill','moveTo','lineTo','closePath','stroke','fillRect','translate','rotate','fillText']);
  const validate = (name, args) => {
    for (const a of args) if (typeof a === 'number') assert.ok(Number.isFinite(a), name);
    if (name === 'ellipse') assert.ok(args[2]>=0 && args[3]>=0);
    output.push([name,...args]);
  };
  const context = new Proxy({}, {
    get(_, key) {
      if (key==='createLinearGradient') return (...args) => {
        validate(key,args); return { addColorStop:(...a)=>validate('stop',a) };
      };
      if (methods.has(key)) return (...args)=>validate(key,args);
      assert.fail('Unexpected Canvas method: '+String(key));
    },
    set(_,k,value) { validate(k,[typeof value==='object' ? 'gradient' : value]); return true; },
  });
  drawScene(context,id,w,h,t,options);
  return output;
}
test('ten unique trusted scenes, documented modes, valid palettes',()=>{
  assert.equal(scenes.length,10);
  assert.equal(new Set(scenes.map(s=>s.id)).size,10);
  assert.ok(new Set(scenes.map(s=>s.renderer)).size>=6);
  for(const s of scenes){
    assert.equal(s.palette.length,4);
    assert.ok(s.palette.every(c=>/^#[0-9A-F]{6}$/.test(c)));
    assert.equal(s.license,'MIT');
    assert.equal(s.author,'OpenNovaryn');
  }
});
for(const {id} of scenes){
  test(id+' renders bounded deterministic frames at 3 sizes and actually animates',()=>{
    for(const [w,h] of [[152,88],[800,450],[3840,2160]]){
      const a=record(id,w,h,1.25);
      const b=record(id,w,h,7);
      assert.ok(a.length>10&&a.length<40000);
      assert.deepEqual(a.at(0),['save']);
      assert.deepEqual(a.at(-1),['restore']);
      assert.notDeepEqual(a,b);
      assert.deepEqual(a,record(id,w,h,1.25));
    }
  });
}
test('invalid choices, geometry and palette safely fall back',()=>{
  assert.deepEqual(record('__proto__',100,100,0),record(scenes[0].id,100,100,0));
  assert.deepEqual(record('sakura-garden',0,100,0),[]);
  assert.deepEqual(record('sakura-garden',100,NaN,0),[]);
  assert.deepEqual(record('sakura-garden',100,100,NaN,{palette:['#fff',null,'bad','bad']}),record('sakura-garden',100,100,0));
});
test('density and curated color overrides change output',()=>{
  assert.notDeepEqual(record('matrix-protocol',400,240,4,{density:.2}),record('matrix-protocol',400,240,4));
  assert.notDeepEqual(record('tokyo-neon',400,240,4,{palette:['#000000','#111111','#222222','#333333']}),record('tokyo-neon',400,240,4));
});
