// SPDX-License-Identifier: MIT
// Original procedural artwork. The terminal and blueprints are fictional imagery.
const TAU = Math.PI * 2;
const frac = n => n - Math.floor(n);
const rand = n => frac(Math.sin(n * 127.1 + 311.7) * 43758.5453);
const fade = v => Math.sin(Math.PI * frac(v)) ** 2;
const unit = (w, h) => Math.min(w, h);
function rect(c, x, y, w, h, p, a) {
  c.globalAlpha = a; c.fillStyle = p; c.fillRect(x, y, w, h);
}
function line(c, p, a, width, points, closed = false, fill = false) {
  c.globalAlpha = a; c.lineWidth = width; c.beginPath(); c.moveTo(...points[0]);
  for (let i = 1; i < points.length; i++) c.lineTo(...points[i]);
  if (closed) c.closePath();
  if (fill) { c.fillStyle = p; c.fill(); } else { c.strokeStyle = p; c.stroke(); }
}
function oval(c, x, y, rx, ry, color, a, fill = true, from = 0, to = TAU) {
  c.globalAlpha = a; c.beginPath(); c.ellipse(x, y, rx, ry, 0, from, to);
  if (fill) { c.fillStyle = color; c.fill(); } else { c.strokeStyle = color; c.stroke(); }
}
function label(c, s, x, y, p, a) {
  c.globalAlpha = a; c.fillStyle = p; c.fillText(s, x, y);
}
function poly(x, y, r, n, t) {
  return Array.from({length:n}, (_, i) => [x + r * Math.cos(t + i * TAU / n), y + r * Math.sin(t + i * TAU / n)]);
}

function storm(c,w,h,t,p,d) {
  const a=c.globalAlpha, s=unit(w,h), f=t/TAU;
  const haze=c.createLinearGradient(0,0,w,h);
  haze.addColorStop(0,p[1]); haze.addColorStop(.63,p[0]); haze.addColorStop(1,p[1]);
  rect(c,0,0,w,h,haze,a*.85);
  for(let k=0;k<3;k++){
    const wave=.03*Math.sin(t+k*1.9), x=w*(.54+k*.08), y=h*(.09+k*.09);
    const stripe=[[x,y],[x+w*.15,y+h*.17],[x+w*.08,y+h*.26],[x+w*.24,y+h*.36],[x+w*.16,y+h*(.52+wave)]];
    const charge=.09+.2*fade(f+k*.33);
    line(c,p[2],a*charge,s*.027,stripe);
    line(c,p[3],a*charge*1.35,Math.max(1,s*.0025),stripe);
  }
  for(let i=0;i<Math.ceil(145*d);i++){
    const q=frac(rand(i+1)+f*(2+i%4));
    const x=(rand(87+i)*1.35-.23+q*.23)*w, y=(q*1.2-.1)*h;
    const len=s*(.03+.105*rand(i+761));
    line(c,i%5===0?p[3]:p[2],a*(.20+.45*rand(i+808))*fade(q),.65+rand(i+85)*1.4,[[x,y],[x+len*.48,y+len]]);
  }
}

function terminal(c,w,h,t,p,d) {
  const a=c.globalAlpha,s=unit(w,h), x=w*.12,y=h*.11,bw=w*.76,bh=h*.78;
  rect(c,x+s*.012,y+s*.017,bw,bh,p[2],a*.14);
  rect(c,x,y,bw,bh,p[1],a*.94);
  rect(c,x,y,bw,s*.081,p[2],a*.24);
  line(c,p[3],a*.53,1,[[x,y],[x+bw,y],[x+bw,y+bh],[x,y+bh]],true);
  for(let i=0;i<3;i++) oval(c,x+s*(.026+i*.023),y+s*.041,s*.006,s*.006,i%2?p[3]:p[2],a*.9);
  c.font=`bold ${Math.max(8,s*.027)}px monospace`; c.textBaseline='middle';
  label(c,'NOVARYN / SIGNAL ARCHIVE',x+s*.105,y+s*.042,p[3],a*.82);
  const entries=['SCN > city-light atlas','FRM > midnight / 04','WAV > phase: violet','GLY > orb / square / spiral','VIS > atlas buffer ready','LUX > cyan reflections','DEK > spectrum display','LNE > motion within bounds','SYN > // neon district'];
  const cnt=Math.min(entries.length,Math.round(5+4*d));
  c.font=`${Math.max(7,s*.034)}px monospace`;
  for(let i=0;i<cnt;i++){
    const q=frac(t/TAU-i*.115), rowY=y+s*.143+i*(bh-s*.235)/Math.max(cnt,1);
    label(c,entries[i].slice(0,Math.max(4,Math.floor((bw-s*.12)/Math.max(4,s*.022)))),x+s*.053,rowY,i%3?p[3]:p[2],a*(.34+.50*fade(q)));
    if(i%2===0) rect(c,x+bw-s*.065,rowY-s*.010,s*.01+s*.024*fade(q),s*.018,p[2],a*.45);
  }
  rect(c,x+s*.053,y+bh-s*.094,s*.029,s*.045,p[3],a*(.28+.55*fade(t/TAU)));
  rect(c,x+s*.104,y+bh-s*.078,bw-s*.16,1,p[2],a*.32);
}

function skyline(c,w,h,t,p,d) {
  const a=c.globalAlpha,s=unit(w,h);
  const g=c.createLinearGradient(0,0,0,h*.82);
  g.addColorStop(0,p[0]);g.addColorStop(1,p[1]);
  rect(c,0,0,w,h,g,a*.95);
  oval(c,w*.64,h*.35,s*.184,s*.184,p[2],a*.09);
  oval(c,w*.64,h*.35,s*.145,s*.145,p[2],a*.72);
  for(let i=0;i<5;i++) rect(c,w*.64-s*.07,h*(.48+i*.018),s*.14,1.2,p[0],a*.55);
  for(let k=0;k<2;k++) for(let i=0;i<15;i++){
    const bw=w/14.7,x=w*i/14.7-w*.02*k,y=h*(.50+.08*k+.23*rand(i+98*k));
    rect(c,x,y,bw*.81,h*.85-y,k?p[0]:p[1],a);
    if(i%4===2) line(c,k?p[3]:p[2],a*.46,1,[[x+bw*.4,y],[x+bw*.4,y-.08*h]]);
    for(let j=0;j<6;j++) for(let col=0;col<3;col++){
      if(rand(i*95+j*7+col+k*23)>.38+.37*d)continue;
      const wy=y+(j+1)*(h*.85-y)/8;
      rect(c,x+bw*(.12+col*.2),wy,bw*.088,Math.max(1,s*.009),col%2?p[2]:p[3],a*(.22+.47*fade(t/TAU+i*.11+j*.081)));
    }
  }
  rect(c,0,h*.85,w,h*.15,p[0],a*.82);
  for(let i=0;i<18;i++){
    if(rand(i+26)>d*.85)continue;
    const y=h*(.864+.12*rand(i+45));
    const x=w*frac(rand(i+88)+.01*Math.sin(t+i));
    rect(c,x,y,w*(.02+.06*rand(i+9)),1,i%2?p[2]:p[3],a*(.12+.26*fade(t/TAU+i*.171)));
  }
}

function district(c,w,h,t,p,d) {
  const a=c.globalAlpha,s=unit(w,h),midX=w*.52,midY=h*.46;
  line(c,p[1],a*.98,1,[[midX,midY],[w,h],[0,h]],true,true);
  for(let side of [-1,1]){
    const edge=side<0?0:w;
    line(c,p[1],a*.74,1,[[edge,0],[midX,midY],[edge,h]],true,true);
    for(let i=0;i<7;i++){
      const q=(i+1)/7, f=q*q;
      const x=midX+(edge-midX)*f, y=midY*(1-f);
      const color=i%2?p[3]:p[2];
      line(c,color,a*(.16+.34*f),Math.max(1,f*s*.003),[[x,y],[x,midY+(h-midY)*f]]);
      if(i<2||rand(i+side*43)>d*.95)continue;
      const ww=s*(.015+.07*f), hh=s*(.04+.17*f);
      const xx=x-side*ww*.64, yy=y+hh*.27+(.12+.06*rand(i+319))*s;
      const power=a*(.51+.26*fade(t/TAU+q+side*.16));
      rect(c,xx,yy,ww,hh,color,power*.18);
      line(c,color,power,Math.max(1,s*f*.008),[[xx,yy],[xx+ww,yy],[xx+ww,yy+hh],[xx,yy+hh]],true);
      for(let j=1;j<4;j++) rect(c,xx+ww*.19,yy+hh*j/4,ww*.62,Math.max(1,hh*.09),color,power);
      oval(c,x,h*(.78+.15*f),ww*(1+f),hh*.075,color,power*.23);
    }
    line(c,side<0?p[3]:p[2],a*.52,1.4,[[midX,midY],[midX+side*w*.40,h]]);
  }
  for(let i=0;i<12;i++){
    const f=frac(t/TAU+i/12), x=midX+(rand(i+227)-.5)*w*f*.76, y=midY+(h-midY)*f*f;
    rect(c,x,y,s*(.008+.06*f),Math.max(1,s*.005*f),i%2?p[2]:p[3],a*.52*fade(f));
  }
}

function glitch(c,w,h,t,p,d) {
  const a=c.globalAlpha,s=unit(w,h),x=w*.50,y=h*.50,r=s*.24;
  for(let i=0;i<Math.ceil(18+30*d);i++){
    const q=frac(rand(i+45)+t/TAU*(1+i%2)), yy=rand(i+109)*h;
    const x=(q*1.23-.18)*w;
    rect(c,x,yy,w*(.04+.27*rand(i+87)),.6+s*.008*rand(i+51),i%3?p[2]:p[3],a*(.06+.43*fade(q)));
  }
  function mark(dx,dy,color,op){
    const vertices=poly(x+dx,y+dy,r,4,0);
    line(c,color,op,s*.015,vertices,true);
    line(c,color,op,s*.008,[[x+dx-r*.48,y+dy],[x+dx-r*.11,y+dy],[x+dx+r*.04,y+dy-r*.31],[x+dx+r*.19,y+dy+r*.23],[x+dx+r*.46,y+dy]]);
  }
  const offset=s*(.012+.012*Math.sin(2*t));
  mark(-offset,s*.015,p[2],a*.60);mark(offset,-s*.015,p[3],a*.70);
  c.font=`bold ${Math.max(7,s*.03)}px monospace`;
  label(c,'— PHASE OFFSET —',x-r*.57,y+r*.1,p[3],a*.68);
}

function blueprint(c,w,h,t,p,d) {
  const a=c.globalAlpha,s=unit(w,h),x=w*.50,y=h*.51,r=s*.27;
  const gap=Math.max(9,s*.055,w/60,h/42);
  for(let gx=frac(w*.5/gap)*gap;gx<w;gx+=gap) rect(c,gx,0,.65,h,p[2],a*.20);
  for(let gy=frac(h*.5/gap)*gap;gy<h;gy+=gap) rect(c,0,gy,w,.65,p[2],a*.20);
  c.lineWidth=Math.max(1,s*.0024);
  oval(c,x,y,r*1.23,r*1.23,p[2],a*.51,false);
  const outline=poly(x,y,r,8,-Math.PI/8);
  line(c,p[3],a*.90,Math.max(1,s*.0045),outline,true);
  line(c,p[2],a*.77,1,poly(x,y,r*.68,4,Math.PI/4),true);
  line(c,p[3],a*.75,1,[[x-r*1.33,y],[x+r*1.33,y]]);
  line(c,p[3],a*.75,1,[[x,y-r*1.33],[x,y+r*1.33]]);
  c.font=`${Math.max(7,s*.028)}px monospace`;
  label(c,'FIG. 07  /  VIRTUAL CHASSIS',w*.12,h*.13,p[3],a*.80);
  label(c,'DESIGN STUDY        1:08',w*.12,h*.91,p[2],a*.75);
  for(let i=0;i<Math.ceil(30*d);i++){
    const j=i/30*TAU;const xx=x+r*1.3*Math.cos(j),yy=y+r*1.3*Math.sin(j);
    oval(c,xx,yy,Math.max(.7,s*.003),Math.max(.7,s*.003),p[3],a*.43);
  }
  const q=frac(t/TAU), sweep=h*(.11+.8*q);
  rect(c,w*.10,sweep,w*.8,Math.max(1,s*.004),p[3],a*.60*fade(q));
}

function retro(c,w,h,t,p,d) {
  const a=c.globalAlpha,s=unit(w,h),y=h*.56,x=w*.5,sy=y-s*.09,r=s*.25;
  oval(c,x,sy,r*1.2,r*1.2,p[2],a*.12);
  oval(c,x,sy,r,r,p[2],a*.85);
  for(let i=0;i<7;i++){
    const dy=r*(i+.2)/7*.86;
    const dx=Math.sqrt(r*r-dy*dy);
    rect(c,x-dx,sy+dy,2*dx,Math.max(1,s*.009+i*s*.0013),p[0],a*.86);
  }
  rect(c,0,y,w,h-y,p[1],a);
  line(c,p[3],a*.63,1,[[0,y],[w,y]]);
  for(let i=-11;i<=11;i++) line(c,p[3],a*.61,1,[[x+i*w*.014,y],[x+i*w*.119,h]]);
  const n=Math.ceil(6+9*d);
  for(let i=0;i<n;i++){
    const q=frac(i/n+t/TAU), yy=y+(h-y)*q*q;
    line(c,p[3],a*.69*fade(q),1+q*.7,[[0,yy],[w,yy]]);
  }
  line(c,p[2],a*.34,1,[[0,y],[w*.12,y-s*.09],[w*.25,y-s*.038],[w*.38,y]],true);
  line(c,p[2],a*.34,1,[[w*.68,y],[w*.80,y-s*.075],[w*.90,y-s*.04],[w,y]],true);
}

function core(c,w,h,t,p,d) {
  const a=c.globalAlpha,s=unit(w,h),x=w*.5,y=h*.5,r=s*.25;
  for(let i=0;i<Math.ceil(12+20*d);i++){
    const j=i*TAU/32, ox=x+Math.cos(j)*r*2.03, oy=y+Math.sin(j)*r*1.68;
    const ix=x+Math.cos(j)*r*1.48, iy=y+Math.sin(j)*r*1.48;
    line(c,p[2],a*.32,1,[[ix,iy],[(ix+ox)*.5,iy],[ox,oy]]);
    const off=s*(.0028+.0044*fade(t/TAU+i*.07));
    oval(c,ox,oy,off,off,i%3?p[2]:p[3],a*.69);
  }
  c.lineWidth=Math.max(1,s*.004);
  oval(c,x,y,r*1.26,r*1.26,p[2],a*.46,false);
  line(c,p[3],a*.69,s*.006,poly(x,y,r,6,t),true);
  line(c,p[2],a*.86,s*.011,poly(x,y,r*.80,6,-t+Math.PI/6),true);
  const b=r*(.39+.08*Math.sin(t));
  oval(c,x,y,b*1.55,b*1.55,p[2],a*.15);
  oval(c,x,y,b,b,p[3],a*.86);
  oval(c,x-r*.03,y-r*.03,b*.37,b*.37,p[0],a*.63);
  c.lineWidth=Math.max(1,s*.006);
  for(let i=0;i<3;i++){
    const j=2*t+i*TAU/3;
    oval(c,x,y,r*1.39,r*1.39,i%2?p[2]:p[3],a*.72,false,j,j+.46);
  }
}

export const rows = [
  ['digital-storm','Digital Storm','Cyberpunk','dark','Diagonal rain crosses a soft, violet charge in a darkened world.',['#090D26','#252149','#7763EA','#BDDCF7'],storm,'Rain'],
  ['hacker-terminal','Hacker Terminal','Cyberpunk','dark','A fictional signal archive with shifting lines and a slow cursor.',['#041713','#0D2B25','#38CB9F','#B2FDD5'],terminal,'Typography'],
  ['cyber-skyline','Cyber Skyline','Cyberpunk','dark','A coral moon rises over two layers of towers and reflected windows.',['#120C26','#382253','#EB7393','#9BF4F5'],skyline,'Silhouettes'],
  ['neon-district','Neon District','Cyberpunk','dark','Signs recede into a rain-soaked street with glowing puddles.',['#120A23','#351747','#EF6EAF','#64E4EE'],district,'Perspective'],
  ['signal-glitch','Signal Glitch','Cyberpunk','dark','Slow chromatic offsets warp a signal badge between scan lines.',['#14102B','#342452','#EE7197','#86F5D9'],glitch,'Chromatic'],
  ['blueprint','Blueprint','Cyberpunk','dark','A drafted virtual chassis with measurement marks and a gentle scan.',['#0A2136','#153C54','#61B3CB','#C5ECF6'],blueprint,'Drafting'],
  ['retro-grid','Retro Grid','Cyberpunk','dark','A striped sunset and a slowly moving perspective grid.',['#170D2B','#281542','#F781A0','#E199FF'],retro,'Perspective'],
  ['ai-core','AI Core','Cyberpunk','dark','Counter-rotating hexagons surround a soft central pulse.',['#08182A','#152D4B','#746DE2','#96F0ED'],core,'Geometry'],
];
