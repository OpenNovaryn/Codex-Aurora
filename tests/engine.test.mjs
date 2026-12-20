import test from 'node:test';
import assert from 'node:assert/strict';
import { drawScene, scenes } from '../web/engine.mjs';

function record(id, w, h, t, options) {
  const output = [];
  let properties = {globalAlpha:1};
  const stack = [];
  const methods = new Set(['save','restore','beginPath','clip','ellipse','arc','arcTo','rect','roundRect','quadraticCurveTo','bezierCurveTo','strokeRect','clearRect','scale','setLineDash','fill','moveTo','lineTo','closePath','stroke','fillRect','translate','rotate','fillText']);
  const validate = (name, args) => {
    for (const a of args) if (typeof a === 'number') assert.ok(Number.isFinite(a), name);
    if (name === 'ellipse') assert.ok(args[2]>=0 && args[3]>=0);
    output.push([name,...args]);
  };
  const context = new Proxy({}, {
    get(_, key) {
      if (Object.hasOwn(properties, key)) return properties[key];
      if (key==='save') return () => { stack.push({...properties}); validate(key,[]); };
      if (key==='restore') return () => { assert.ok(stack.length); properties=stack.pop(); validate(key,[]); };
      if (['createLinearGradient','createRadialGradient','createConicGradient'].includes(key)) return (...args) => {
        validate(key,args); return { addColorStop:(...a)=>validate('stop',a) };
      };
      if (methods.has(key)) return (...args)=>validate(key,args);
      assert.fail('Unexpected Canvas method: '+String(key));
    },
    set(_,k,value) { properties[k]=value; validate(k,[typeof value==='object' ? 'gradient' : value]); return true; },
  });
  drawScene(context,id,w,h,t,options);
  assert.equal(stack.length,0);
  return output;
}
test('fifty unique trusted scenes, documented modes, valid palettes',()=>{
  assert.equal(scenes.length,50);
  for (const category of ['Nature','Ocean','Space','Cyberpunk','Ambient & Artistic']) {
    assert.equal(scenes.filter(s=>s.category===category).length,10);
  }
  assert.deepEqual(scenes.map(s=>s.id), ["aurora-borealis", "sakura-garden", "bamboo-forest", "firefly-forest", "windy-meadow", "autumn-symphony", "zen-garden", "lavender-dreams", "snowy-mountains", "cloud-paradise", "koi-sanctuary", "jellyfish-abyss", "coral-kingdom", "ocean-midnight", "paper-boats", "tropical-lagoon", "bioluminescence", "deep-sea", "morning-tide", "underwater-ruins", "spiral-galaxy", "black-hole", "cosmic-nebula", "shooting-stars", "lunar-eclipse", "saturn-rings", "interstellar", "quantum-field", "celestial-orbit", "cosmic-ocean", "matrix-protocol", "tokyo-neon", "digital-storm", "hacker-terminal", "cyber-skyline", "neon-district", "signal-glitch", "blueprint", "retro-grid", "ai-core", "night-rain", "sky-lantern-festival", "candlelight", "ember-dunes", "volcano", "swirling-night", "midnight-library", "cozy-cafe", "crystal-palace", "novaryn-infinity"]);
  assert.equal(new Set(scenes.map(s=>s.id)).size,50);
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
