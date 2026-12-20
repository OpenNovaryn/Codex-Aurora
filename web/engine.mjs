import {rows as natureOcean} from './nature-ocean.mjs';
import {rows as space} from './space.mjs';
import {rows as cyber} from './cyberpunk.mjs';
import {rows as ambient} from './ambient.mjs';

// SPDX-License-Identifier: MIT
// Original procedural artwork for Codex Aurora. No external resources.
const TAU = 2 * Math.PI;
const sine = Math.sin, cos = Math.cos;
const random = (n) => {
  const k = sine(n * 12.9898 + 78.233) * 43758.5453;
  return k - Math.floor(k);
};
const loop = (a) => a - Math.floor(a);
const count = (n, scale) => Math.round(n * scale);
function ellipse(c, x, y, rx, ry, color, rotation = 0) {
  c.beginPath(); c.ellipse(x, y, rx, ry, rotation, 0, TAU);
  c.fillStyle = color; c.fill();
}
function path(c, color, points, fill = false) {
  c.beginPath(); c.moveTo(...points[0]);
  for (let i = 1; i < points.length; i++) c.lineTo(...points[i]);
  if (fill) { c.closePath(); c.fillStyle = color; c.fill(); }
  else { c.strokeStyle = color; c.stroke(); }
}
function horizon(c, w, h, p) {
  const g = c.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, p[0]); g.addColorStop(1, p[1]);
  c.fillStyle = g; c.fillRect(0, 0, w, h);
}
function stars(c, w, h, t, p, d) {
  c.fillStyle = p;
  for (let i = 0; i < count(90, d); i++) {
    c.globalAlpha = 0.25 + 0.3 * sine(t + i) ** 2;
    const s = 0.7 + random(i + 33) * 1.4;
    c.fillRect(random(i + 111) * w, random(i + 200) * h, s, s);
  }
  c.globalAlpha = 1;
}
function aurora(c,w,h,t,p,d) {
  horizon(c,w,h,p); stars(c,w,h,t,p[3],d);
  for(let i=0;i<5;i++){
    const points = [];
    for(let x=0;x<=48;x++){
      const nx=x/48;
      points.push([nx*w,h*(0.32+i*0.04+0.09*sine(8*nx+t+i*.5)+0.045*cos(13*nx-t))]);
    }
    c.lineWidth = 4+2*i;
    c.globalAlpha = 0.19+(4-i)*.027;
    path(c,i%2?p[2]:p[3],points);
  }
}
function sakura(c,w,h,t,p,d) {
  horizon(c,w,h,p);
  c.lineWidth=Math.max(2,w*.008);
  path(c,p[2],[[0,h*.6],[w*.13,h*.31],[w*.3,h*.16],[w*.49,h*.09]]);
  path(c,p[2],[[w*.12,h*.32],[w*.21,h*.43],[w*.34,h*.37]]);
  for(let i=0;i<count(85,d);i++){
    const f=loop(random(i+89)+t/(TAU)*(1+i%3));
    const x=loop(random(i+17)+.10*sine(t+i)+f*.15)*w;
    const r=2.5+5*random(i+50);
    ellipse(c,x,(f*1.15-.08)*h,r,r*.55,i%3?p[3]:p[2],t+i);
  }
}
function firefly(c,w,h,t,p,d) {
  horizon(c,w,h,p);
  for(let i=0;i<14;i++){
    const x = i/13*w;
    path(c,i%3?p[0]:p[1],[[x-w*.12,h],[x,h*(.32+random(i)*.5)],[x+w*.12,h]],true);
  }
  c.font='12px monospace';
  c.textBaseline='middle';
  for(let i=0;i<count(54,d);i++){
    const x=(random(i+10)+.05*cos(t+i))*w;
    const y=(.36+.58*random(i+30)+.05*sine(2*t+i))*h;
    c.globalAlpha=.15+.76*sine(t+i)**4;
    if (i%4) ellipse(c,x,y,2.5,2.5,p[3]);
    else { c.fillStyle=p[2]; c.fillText('✦',x-3,y); }
  }
}
function mountains(c,w,h,t,p,d) {
  horizon(c,w,h,p);
  const ridge = [[-w*.02,h*.83],[w*.21,h*.35],[w*.29,h*.53],[w*.51,h*.21],[w*.68,h*.62],[w*.81,h*.41],[w*1.02,h*.8],[w*1.02,h],[-w*.02,h]];
  path(c,p[2],ridge,true);
  path(c,p[3],[[w*.38,h*.39],ridge[3],[w*.61,h*.45],[w*.52,h*.39],[w*.49,h*.43]],true);
  for(let i=0;i<count(100,d);i++){
    const y=loop(random(i+20)+t/TAU)*h;
    const x=loop(random(i+85)+.02*cos(t+i))*w;
    ellipse(c,x,y,1+i%3*.65,1+i%3*.65,p[3]);
  }
}
function koi(c,w,h,t,p,d) {
  horizon(c,w,h,p);
  for(let i=0;i<count(8,d);i++){
    const f=loop(t/TAU+random(i+10));
    c.lineWidth=1.5; c.globalAlpha=(1-f)*.55;
    c.beginPath(); c.ellipse(random(i+70)*w, random(i+4)*h, 3+f*50, 2+f*25, 0, 0, TAU);
    c.strokeStyle=p[2]; c.stroke();
  }
  c.globalAlpha=1;
  const s=Math.max(3,Math.min(w,h)*.13);
  for(let i=0;i<3;i++){
    const a=t+i*TAU/3;
    const x=w*(.5+.31*cos(a));
    const y=h*(.5+.27*sine(a));
    const r=Math.atan2(.27*h*cos(a),-.31*w*sine(a));
    c.save(); c.translate(x,y); c.rotate(r);
    ellipse(c,0,0,s*.58,s*.22,p[3]);
    ellipse(c,s*.13,0,s*.18,s*.175,p[2],.2);
    const tail=s*.21*sine(t*4+i);
    path(c,p[3],[[-s*.44,0],[-s*.92,-s*.25+tail],[-s*.82,tail],[-s*.92,s*.25+tail]],true);
    ellipse(c,s*.39,-s*.08,s*.035,s*.035,p[0]);
    c.restore();
  }
}
function tide(c,w,h,t,p,d) {
  horizon(c,w,h,p);
  const s=Math.min(w,h);
  ellipse(c,w*.66,h*.38,s*.12,s*.12,p[3]);
  for(let i=0;i<count(9,d);i++){
    const edge=[];
    const base=.54+i*.071;
    for(let x=0;x<=36;x++) {
      const nx=x/36;
      edge.push([nx*w,h*(base+.019*sine(nx*(11+i*.5)+t+i)+.008*cos(nx*22-t))]);
    }
    c.globalAlpha=.35+i*.055;
    path(c,i%2?p[2]:p[1],[...edge,[w,h],[0,h]],true);
    if(i%3===0){c.lineWidth=1;path(c,p[3],edge);}
  }
}
function galaxy(c,w,h,t,p,d) {
  horizon(c,w,h,p);
  stars(c,w,h,t,p[3],d);
  for(let i=0;i<count(300,d);i++){
    const r = random(i+322)**.52;
    const a = 7*r + (i%4)*TAU/4 + t + random(i+112)*.6;
    const x = r*cos(a)*.45;
    const y = r*sine(a)*.31;
    c.globalAlpha=.38+.57*random(i);
    ellipse(c,w*(.5+x-y*.35),h*(.5+x*.22+y),.7+1.9*(1-r),.7+1.9*(1-r),i%3?p[3]:p[2]);
  }
  c.globalAlpha=1;
}
function matrix(c,w,h,t,p,d) {
  horizon(c,w,h,p);
  const size=Math.max(10,w/70,Math.min(21,h*.075));
  c.font = '500 '+size+'px monospace';
  c.textBaseline='top';
  const cols=Math.min(70,Math.ceil(w/size));
  const glyphs='0101:+*%#<>_ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  for(let i=0;i<cols;i++){
    if(random(i+70)>Math.min(1,d))continue;
    const height=5+Math.floor(random(i+23)*9);
    const rate=1+i%3;
    const y=loop(random(i+376)+t/TAU*rate)*(h+height*size);
    for(let j=0;j<height;j++){
      c.globalAlpha=0.88*(1-j/height);
      c.fillStyle=j?p[2]:p[3];
      const ix=(Math.floor(random(i*31+j)*glyphs.length)+Math.floor(t/TAU*18)*((j%3)===0))%glyphs.length;
      c.fillText(glyphs[ix],i*size,(y-j*size)-size);
    }
  }
}
function city(c,w,h,t,p,d) {
  horizon(c,w,h,p);
  const s=Math.min(w,h);
  const moon = [.73*w,.29*h];
  c.globalAlpha=.85;
  ellipse(c,...moon,s*.14,s*.14,p[2]);
  c.globalAlpha=1;
  for(let i=0;i<22;i++){
    const x=i/21*w, y=h*(.47+.28*random(i));
    const bw=Math.ceil(w/20.5), cell=Math.max(3,Math.round(s*.017));
    c.fillStyle=i%3?p[0]:p[1];
    c.fillRect(Math.round(x), Math.round(y), bw, h-y);
    for(let row=0;row<Math.min(18,(h-y)/cell);row++){
      for(let col=1;col<Math.min(7,bw/cell);col++){
        if(random(i*141+row*19+col)>.52+(.28-d*.28)) {
          c.globalAlpha=.45+.5*sine(t+i+col)**4;
          c.fillStyle=(row+i)%3?p[3]:p[2];
          c.fillRect(Math.round(x+col*cell),Math.round(y+row*cell),Math.max(1,cell-2),Math.max(1,cell-2));
        }
      }
    }
    c.globalAlpha=1;
  }
}
function infinity(c,w,h,t,p,d) {
  horizon(c,w,h,p);
  const s=Math.max(1,Math.min(w,h)*.47);
  const step=Math.max(8,w/99,h/69,Math.min(14,h/16));
  c.font = step+'px monospace';
  const cols=Math.min(100,Math.ceil(w/step)), rows=Math.min(70,Math.ceil(h/step));
  for(let y=0;y<rows;y++){
    for(let x=0;x<cols;x++){
      const nx=(x*step-w/2)/s,ny=(y*step-h/2)/s;
      const q=(nx*nx+ny*ny)**2-(nx*nx-ny*ny);
      if(Math.abs(q)>.18||random(x+y*101)>.76*d)continue;
      const wave=sine(9*nx-2*t)+cos(7*ny+t);
      c.fillStyle=wave>0?p[3]:p[2];
      c.globalAlpha=.35+.6*Math.abs(wave/2);
      const bits=1+Math.floor(random(x*131+y)*127);
      c.fillText(String.fromCharCode(0x2800+bits),x*step,y*step);
    }
  }
}
const source = [
  ...natureOcean, ...space, ...cyber, ...ambient,
  ['aurora-borealis','Aurora Borealis','Nature','dark','Procedural light ribbons above a field of stars.', ['#070F27','#101D3A','#438AE9','#73FBD3'],aurora,'Canvas'],
  ['sakura-garden','Sakura Garden','Nature','light','Isolated petals tumble below an ink-painted branch.', ['#FFE8EC','#F4B9CD','#AD597B','#E876A4'],sakura,'Canvas'],
  ['firefly-forest','Firefly Forest','Nature','dark','Tiny points of light over forest silhouettes.', ['#061B20','#174244','#80C168','#DCFCA4'],firefly,'Unicode'],
  ['snowy-mountains','Snowy Mountains','Nature','light','Fresh flakes drift down a crisp alpine ridge.', ['#8BA8CD','#E6F5FF','#415D8D','#FFFFFF'],mountains,'Canvas'],
  ['koi-sanctuary','Koi Sanctuary','Ocean','dark','A looping school of koi and expanding pond ripples.', ['#071A25','#164A57','#FF8C4A','#F5DFC4'],koi,'Canvas'],
  ['morning-tide','Morning Tide','Ocean','light','Sun over layers of soft rolling waves.', ['#F7DFCE','#E2AEB2','#5D9BB9','#FFF0B3'],tide,'Parallax'],
  ['spiral-galaxy','Spiral Galaxy','Space','dark','Rotating spiral arms with a denser luminous core.', ['#0A0A23','#1F1050','#DA69E0','#C0EBFF'],galaxy,'Particles'],
  ['matrix-protocol','Matrix Protocol','Cyberpunk','dark','Vertical ASCII streams with a glowing head.', ['#02100B','#0A241B','#24C17A','#C3FEDB'],matrix,'ASCII'],
  ['tokyo-neon','Tokyo Neon','Cyberpunk','dark','A pixel skyline under a rose-colored moon.', ['#0C102A','#2D1B51','#F157A5','#49E3F9'],city,'Pixel Blocks'],
  ['novaryn-infinity','Novaryn Infinity','Ambient & Artistic','dark','Pulses of Braille trace a glowing infinity sign.', ['#0A1424','#161A38','#8A85E9','#59EBD3'],infinity,'Braille'],
];
const collectionOrder = new Map([
  'aurora-borealis', 'sakura-garden', 'bamboo-forest', 'firefly-forest', 'windy-meadow',
  'autumn-symphony', 'zen-garden', 'lavender-dreams', 'snowy-mountains', 'cloud-paradise',
  'koi-sanctuary', 'jellyfish-abyss', 'coral-kingdom', 'ocean-midnight', 'paper-boats',
  'tropical-lagoon', 'bioluminescence', 'deep-sea', 'morning-tide', 'underwater-ruins',
  'spiral-galaxy', 'black-hole', 'cosmic-nebula', 'shooting-stars', 'lunar-eclipse',
  'saturn-rings', 'interstellar', 'quantum-field', 'celestial-orbit', 'cosmic-ocean',
  'matrix-protocol', 'tokyo-neon', 'digital-storm', 'hacker-terminal', 'cyber-skyline',
  'neon-district', 'signal-glitch', 'blueprint', 'retro-grid', 'ai-core',
  'night-rain', 'sky-lantern-festival', 'candlelight', 'ember-dunes', 'volcano',
  'swirling-night', 'midnight-library', 'cozy-cafe', 'crystal-palace', 'novaryn-infinity',
].map((id, rank) => [id, rank]));
export const scenes = Object.freeze(source.sort((a,b) =>
  (collectionOrder.get(a[0]) ?? Infinity) - (collectionOrder.get(b[0]) ?? Infinity)
).map(([id,name,category,mode,description,palette,render,renderer]) =>
  Object.freeze({id,name,category,mode,description,palette:Object.freeze(palette.map(color => color.toUpperCase())),render,renderer,author:'OpenNovaryn',license:'MIT'})));
const byId = new Map(scenes.map((s) => [s.id,s]));
const colorPattern = /^#[\da-fA-F]{6}$/;
const clamp = (n, min, max, base) => Number.isFinite(n) ? Math.min(max,Math.max(min,n)) : base;
export function drawScene(ctx,id,width,height,timeSeconds,{intensity=1,density=1,glow=1,palette=null}={}) {
  if (!Number.isFinite(width)||!Number.isFinite(height)||width<=0||height<=0) return;
  const scene=byId.get(id) ?? scenes[0];
  const colors=Array.isArray(palette)&&palette.length===4&&[...palette].every((color)=>typeof color==='string'&&colorPattern.test(color))
    ? palette : scene.palette;
  const t=loop((Number.isFinite(timeSeconds)?timeSeconds:0)/30)*TAU;
  ctx.save();
  try{
    ctx.globalAlpha=1;
    ctx.fillStyle=colors[0];
    ctx.fillRect(0,0,width,height);
    ctx.globalAlpha=clamp(intensity,.08,1,1);
    scene.render(ctx,width,height,t,colors,clamp(density*(.65+.35*clamp(glow,0,1,1)),.15,1,1));
  }finally{ ctx.restore(); }
}
