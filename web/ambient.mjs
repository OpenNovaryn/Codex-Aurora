// Original ambient scenes. Phase t is normalized to a 30-second loop.
const T=2*Math.PI, s=Math.sin, co=Math.cos;
const frac=x=>x-Math.floor(x);
const rnd=x=>frac(s(854.13+x*127.1)*43758.5453);
const n=(d,a,b)=>Math.round(a+(b-a)*Math.max(0,Math.min(1,d)));
function dot(c,x,y,r,color){c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,T);c.fill();}
function path(c,color,pts,fill=true){c.beginPath();c.moveTo(...pts[0]);for(const a of pts.slice(1))c.lineTo(...a);if(fill){c.fillStyle=color;c.closePath();c.fill();}else{c.strokeStyle=color;c.stroke();}}
function fade(c,w,h,p){const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,p[0]);g.addColorStop(1,p[1]);c.fillStyle=g;c.fillRect(0,0,w,h);}
function rain(c,w,h,t,p,d){
 fade(c,w,h,p);
 for(let i=0;i<16;i++){const x=i*w/16,y=h*(.38+.35*rnd(i));c.fillStyle=p[0];c.fillRect(x,y,w/17,h-y);c.fillStyle=p[2];for(let j=0;j<5;j++)if(rnd(i*8+j)>.64)c.fillRect(x+w*.02,y+j*h*.048,w*.012,h*.012);}
 c.lineWidth=Math.max(1,w/900);
 for(let i=0;i<n(d,16,78);i++){const y=frac(rnd(i+709)+t/T*(2+i%3))*h,x=frac(rnd(i+316)+.12*y/h)*w;path(c,i%5?p[2]:p[3],[[x,y],[x-w*.015,y+h*.07]],false);}
}
function lanterns(c,w,h,t,p,d){
 fade(c,w,h,p);
 for(let i=0;i<18;i++)dot(c,rnd(i+16)*w,rnd(i+218)*h*.66,Math.max(1,h*.002),p[2]);
 for(let i=0;i<n(d,5,24);i++){const f=frac(rnd(i+632)-t/T*(1+(i%3===0))),x=w*(.04+.92*rnd(i)+.04*s(t+i)),y=h*(1.14*f-.07),r=h*(.014+.025*rnd(i+16)),k=.55+.30*s(T*f+1);
 c.save();c.globalAlpha*=k;dot(c,x,y,r*1.7,p[1]);c.restore();
 path(c,p[2],[[x-r*.7,y-r],[x+r*.7,y-r],[x+r*.85,y+r*.48],[x+r*.44,y+r],[x-r*.44,y+r],[x-r*.85,y+r*.48]]);
 c.fillStyle=p[3];c.fillRect(x-r*.21,y+r*.2,r*.42,r*.42);}
}
function candle(c,w,h,t,p,d){
 fade(c,w,h,p);const x=w*.51,y=h*.58,b=h*.12;
 c.save();c.globalAlpha*=.22;dot(c,x,y-b,b*(2+.12*s(9*t)),p[2]);c.restore();
 c.fillStyle=p[1];c.fillRect(x-b*.42,y,b*.84,h*.30);c.fillStyle=p[3];c.fillRect(x-b*.42,y,b*.11,h*.30);
 const tip=x+b*(.16*s(t*7)+.08*s(t*11)),dy=b*(.10*s(9*t)+.06*s(16*t));
 path(c,p[2],[[x-b*.4,y-b*.25],[x-b*.33,y-b*.62],[tip,y-b*1.46+dy],[x+b*.33,y-b*.62],[x+b*.39,y-b*.21],[x,y]]);
 path(c,p[3],[[x-b*.13,y-b*.17],[tip*.45+x*.55,y-b*.79+dy],[x+b*.18,y-b*.19],[x,y]]);
 for(let i=0;i<n(d,2,12);i++){const q=frac(rnd(i+72)-2*t/T);dot(c,x+w*(rnd(i+842)-.5)*.28+b*.2*s(q*8+i),y-h*.53*q,h*.004*(1-q),p[2]);}
}
function dunes(c,w,h,t,p,d){
 fade(c,w,h,p);dot(c,w*.71,h*.29,h*.16,p[3]);
 for(let band=0;band<4;band++){const pts=[[0,h]];for(let j=0;j<=28;j++){const u=j/28;pts.push([w*u,h*(.58+band*.11+.09*s(u*(4+band)+band+t*.0)+.024*s(10*u+t+band))]);}pts.push([w,h]);path(c,p[[2,1,2,0][band]],pts);}
 for(let i=0;i<n(d,4,35);i++){const x=w*frac(rnd(i+700)+t/T),y=h*(.58+.37*rnd(i));c.fillStyle=p[3];c.fillRect(x,y,w*(.005+.012*rnd(i+8)),Math.max(1,h*.002));}
}
function volcano(c,w,h,t,p,d){
 fade(c,w,h,p);path(c,p[0],[[0,h],[w*.17,h*.87],[w*.39,h*.40],[w*.53,h*.40],[w*.75,h*.81],[w,h*.94],[w,h]]);
 const a=.018*s(2*t);
 path(c,p[2],[[w*.42,h*.40],[w*.46,h*.40],[w*(.49+a),h*.56],[w*.58,h*.78],[w*.62,h*.90],[w*.57,h*.87],[w*.52,h*.74],[w*(.45+a),h*.60]]);
 for(let i=0;i<n(d,5,38);i++){const q=frac(rnd(i)-t/T*(1+i%3)),x=w*(.46+q*.35*(rnd(i+177)-.5));dot(c,x,h*(.43-.42*q+.24*q*q),h*(.002+.007*(1-q)),i%3?p[2]:p[3]);}
}
function swirl(c,w,h,t,p,d){
 fade(c,w,h,p);
 for(let j=0;j<n(d,7,24);j++){
 const a=j*T/24+t,r=h*(.05+.011*j),pts=[];
 for(let k=0;k<20;k++){const q=k/19,b=a+q*5.5;pts.push([w*(.48+.12*s(a+j))+co(b)*r*(1+q),h*(.41+.08*co(a))+s(b)*r*(1+q)*.55]);}
 c.lineWidth=Math.max(1,h*(.003+j*.00016));path(c,j%3?p[2]:p[3],pts,false);
 }
 path(c,p[0],[[0,h],[0,h*.84],[w*.17,h*.75],[w*.34,h*.85],[w*.65,h*.76],[w,h*.84],[w,h]]);
}
function library(c,w,h,t,p,d){
 fade(c,w,h,p);
 for(let a=0;a<3;a++){
 const y=h*(.29+a*.26);
 for(let i=0;i<26;i++){const u=rnd(i+a*49);c.fillStyle=p[1+i%3];c.fillRect(w*(.04+i*.035),y-h*(.07+u*.11),w*(.015+.013*u),h*(.07+u*.11));}
 c.fillStyle=p[0];c.fillRect(0,y,w,h*.027);
 }
 const light=c.createRadialGradient(w*.53,h*.38,0,w*.53,h*.38,h*.45);light.addColorStop(0,p[3]+'88');light.addColorStop(1,p[3]+'00');c.fillStyle=light;c.fillRect(0,0,w,h);
 for(let i=0;i<n(d,5,31);i++){const q=frac(rnd(i+86)+t/T);dot(c,w*(.53+.32*(rnd(i+158)-.5)+.03*s(T*q+i)),h*(.76-.69*q),Math.max(1,h*.004*s(Math.PI*q)),p[3]);}
}
function cafe(c,w,h,t,p,d){
 fade(c,w,h,p);c.fillStyle=p[1];c.fillRect(0,h*.69,w,h*.31);dot(c,w*.5,h*.70,h*.19,p[0]);
 c.strokeStyle=p[3];c.lineWidth=Math.max(1,h*.027);c.beginPath();c.arc(w*.5+h*.145,h*.64,h*.075,-Math.PI/2,Math.PI/2);c.stroke();
 path(c,p[3],[[w*.5-h*.16,h*.58],[w*.5+h*.16,h*.58],[w*.5+h*.10,h*.74],[w*.5-h*.10,h*.74]]);
 c.fillStyle=p[0];c.fillRect(w*.5-h*.13,h*.58,h*.26,h*.027);
 for(let j=0;j<n(d,2,5);j++){const pts=[];for(let k=0;k<18;k++){const q=k/17;pts.push([w*.5+h*((j-2)*.054+.037*s(q*6+t+j)),h*(.56-q*.30)]);}
 c.save();c.globalAlpha*=.3+.11*s(t+j);c.lineWidth=Math.max(1,h*.008);path(c,p[3],pts,false);c.restore();}
}
function crystal(c,w,h,t,p,d){
 fade(c,w,h,p);
 for(let i=0;i<n(d,8,24);i++){
 const u=rnd(i+718),x=w*(.04+.92*rnd(i)),base=h*(.72+.25*rnd(i+63)),height=h*(.18+.53*u),ww=h*(.023+.05*u),tip=x+ww*.2;
 path(c,p[2],[[x-ww,base],[x-ww,base-height*.65],[tip,base-height],[x+ww,base-height*.72],[x+ww,base]]);
 path(c,p[3],[[tip,base-height],[x,base],[x+ww,base],[x+ww,base-height*.72]]);
 c.save();c.globalAlpha*=.15+.15*s(t*(1+i%3)+i);path(c,p[0],[[x-ww,base],[x-ww,base-height*.65],[tip,base-height],[x,base]]);c.restore();}
 for(let j=0;j<n(d,4,20);j++){const x=w*rnd(j+78),y=h*.58*rnd(j+349),r=h*(.005+.004*s(t*3+j));c.lineWidth=1.5;path(c,p[3],[[x-r,y],[x+r,y]],false);path(c,p[3],[[x,y-r],[x,y+r]],false);}
}
const category='Ambient & Artistic';
export const rows=[
 ['night-rain','Night Rain','dark','Diagonal showers pass through a sleepy city.',['#0A0E21','#1F3255','#537598','#BFE6F5'],rain,'Particles'],
 ['sky-lantern-festival','Sky Lantern Festival','dark','Paper lanterns climb slowly through a starry sky.',['#160F30','#4B263A','#DB735D','#FFE49A'],lanterns,'Canvas'],
 ['candlelight','Candlelight','dark','A warm flame breathes above melting wax.',['#201421','#62384B','#F29250','#FFDD94'],candle,'Canvas'],
 ['ember-dunes','Ember Dunes','light','Layered sunset dunes carry ribbons of drifting sand.',['#FFE1AD','#D78760','#A24C46','#FFF1CC'],dunes,'Parallax'],
 ['volcano','Volcano','dark','Molten channels rumble underneath rising embers.',['#170F28','#49263B','#E46255','#FFD070'],volcano,'Particles'],
 ['swirling-night','Swirling Night','dark','Original spiral strokes turn over a distant ridge.',['#101830','#28366B','#719DDF','#FFE2A3'],swirl,'Procedural'],
 ['midnight-library','Midnight Library','dark','Quiet book stacks behind a slow current of dust.',['#201726','#80504C','#A66A53','#F0BD81'],library,'Canvas'],
 ['cozy-cafe','Cozy Cafe','light','Steam traces gentle curls over a fresh coffee.',['#80594F','#CEA78C','#DDB493','#FFF0CE'],cafe,'Canvas'],
 ['crystal-palace','Crystal Palace','light','Faceted crystal towers shimmer without flashing.',['#DDEDFB','#B7AEE6','#777FC7','#E6F9FE'],crystal,'Procedural'],
].map(([id,name,mode,description,palette,render,renderer])=>[id,name,category,mode,description,palette,render,renderer]);
