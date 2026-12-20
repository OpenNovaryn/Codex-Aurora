// SPDX-License-Identifier: MIT
// Original procedural scenes for Codex Aurora.
const {sin,cos,PI,min,max,floor} = Math;
const TAU=2*PI;
const fract=x=>x-floor(x);
const seed=i=>fract(sin(i*57.31+15.2)*12345.678);
const cap=(n,d)=>max(4,Math.round(n*d));
function poly(c,color,pts,fill=true){
  c.beginPath(); c.moveTo(...pts[0]);
  for(let j=1;j<pts.length;j++)c.lineTo(...pts[j]);
  if(fill){c.closePath();c.fillStyle=color;c.fill();}
  else {c.strokeStyle=color;c.stroke();}
}
function oval(c,color,x,y,a,b,r=0){
  c.beginPath();c.ellipse(x,y,a,b,r,0,TAU);c.fillStyle=color;c.fill();
}
function sky(c,w,h,p){
  const g=c.createLinearGradient(0,0,0,h);
  g.addColorStop(0,p[0]);g.addColorStop(1,p[1]);
  c.fillStyle=g;c.fillRect(0,0,w,h);
}
function bamboo(c,w,h,t,p){
  sky(c,w,h,p);
  for(let i=0;i<16;i++){
    const x=w*(i+.12)/15, q=seed(i), y=-h*(.07+.2*q);
    const swing=sin(t+i*.83)*w*.032;
    const thick=min(w,h)*(0.007+0.017*q);
    c.globalAlpha=.44+.47*q;
    for(let j=0;j<8;j++){
      const a=j/8,b=(j+1)/8, x1=x+swing*a*a, x2=x+swing*b*b;
      const ya=h+(y-h)*a, yb=h+(y-h)*b;
      c.lineWidth=thick;poly(c,p[2],[[x1,ya],[x2,yb]],false);
      c.lineWidth=max(1,thick*.17);poly(c,p[3],[[x2-thick*.45,yb],[x2+thick*.45,yb]],false);
      if(j>2&&j<7)for(let k=0;k<3;k++){
        const dir=(j%2)*2-1, l=thick*(2.2+k*.7);
        oval(c,p[3],x2+dir*l*.82,yb-k*l*.33,l,l*.23,dir*(-.35-k*.16));
      }
    }
  }
  c.globalAlpha=1;
}
function meadow(c,w,h,t,p,d){
  sky(c,w,h,p);
  const s=min(w,h);oval(c,p[3],w*.77,h*.27,s*.073,s*.073);
  for(let k=0;k<3;k++){
    const land=[[0,h]];
    for(let j=0;j<=28;j++) land.push([w*j/28,h*(.52+k*.13+sin(j*.23+k*2)*.07)]);
    land.push([w,h]);
    c.globalAlpha=.44+k*.25;poly(c,p[2],land);
  }
  c.globalAlpha=1;
  for(let i=0;i<cap(110,d);i++){
    const x=seed(i+283)*w, y=h*(.74+.30*seed(i+47)), l=h*(.028+.17*seed(i+93));
    const wind=sin(2*t-9*x/w+i*.07)*l*.39+l*.18;
    const tip=[x+wind,y-l];
    poly(c,i%3?p[0]:p[3],[[x-1,y],[x+wind*.35,y-l*.57],tip,[x+1,y]],true);
    if(i%9===0)oval(c,p[3],...tip,s*.005,s*.003);
  }
}
function autumn(c,w,h,t,p,d){
  sky(c,w,h,p);
  for(let i=0;i<4;i++){
    const x=w*(.03+i*.29), sz=min(w,h);
    c.lineWidth=sz*(.014+i*.001);
    poly(c,p[0],[[x,h],[x+w*.015,h*.43],[x-w*.029,h*.17]],false);
    c.lineWidth=sz*.014;
    poly(c,p[0],[[x+w*.015,h*.43],[x+w*.11,h*.25]],false);
    for(let j=0;j<5;j++)oval(c,j%2?p[2]:p[3],x+w*(seed(i*32+j)-.5)*.27,h*(.10+j*.047),sz*.12,sz*.074);
  }
  for(let i=0;i<cap(74,d);i++){
    const f=fract(seed(i+10)+t*(1+i%3)/TAU);
    const x=w*fract(seed(i+100)+f*.35+sin(t+i)*.055), y=h*(f*1.2-.1);
    const s=min(w,h)*(.007+.009*seed(i+99));
    c.save();c.translate(x,y);c.rotate(t*(i%2+1)+i);
    poly(c,i%3?p[2]:p[3],[[0,-s],[s*.64,-s*.25],[s*.46,s*.50],[0,s],[-s*.55,s*.30],[-s*.7,-s*.3]]);
    c.restore();
  }
}
function zen(c,w,h,t,p,d){
  sky(c,w,h,p);
  const s=min(w,h), x=w*.59,y=h*.56;
  c.lineWidth=max(1,s*.002);
  for(let k=0;k<cap(32,d);k++){
    const r=s*(.1+k*.033);
    c.globalAlpha=.32+.20*sin(t+k*.4);
    c.beginPath();c.ellipse(x,y,r,r*.62,0,0,TAU);c.strokeStyle=p[2];c.stroke();
  }
  c.globalAlpha=1;
  oval(c,p[2],x,y+s*.06,s*.22,s*.065);
  oval(c,p[0],x,y,s*.16,s*.086,-.13);
  oval(c,p[2],x+s*.027,y-s*.085,s*.107,s*.064,.08);
  oval(c,p[3],x-s*.011,y-s*.151,s*.063,s*.044,-.14);
}
function lavender(c,w,h,t,p,d){
  sky(c,w,h,p);
  const s=min(w,h);oval(c,p[3],w*.68,h*.26,s*.087,s*.087);
  const hy=h*.43;
  for(let i=0;i<10;i++){
    const x=w*(i/9*2-.5), v=w*.5+(x-w*.5)*.14;
    poly(c,i%2?p[0]:p[1],[[v,hy],[v+w*.024,hy],[x+w*.10,h],[x,h]]);
    for(let j=1;j<=cap(14,d);j++){
      const f=j/14, b=f*f;
      const bx=v+(x-v)*b, by=hy+(h-hy)*b;
      const l=s*(.013+b*.06);
      const tip=[bx+sin(t*2+i+j*.28)*l*.27,by-l];
      c.lineWidth=max(1,l*.07);poly(c,p[0],[[bx,by],tip],false);
      for(let k=0;k<3;k++)oval(c,k%2?p[3]:p[2],tip[0],tip[1]+k*l*.09,l*.14,l*.07,k*.8);
    }
  }
}
function clouds(c,w,h,t,p,d){
  sky(c,w,h,p);
  const s=min(w,h);oval(c,p[3],w*.64,h*.40,s*.115,s*.115);
  for(let i=0;i<cap(14,d);i++){
    const f=fract(seed(i+55)+t*(((i%3)+1))/TAU);
    const x=w*(1.7*f-.34), y=h*(.15+seed(i+19)*.71);
    const r=s*(.055+.07*seed(i+206));
    const fade=min(1,f*16,(1-f)*16);
    c.globalAlpha=fade*(.25+seed(i+11)*.6);
    for(let j=0;j<4;j++)oval(c,i%4?p[3]:p[2],x+r*(j-1.5)*.78,y-r*seed(j+i)*.50,r*(.75+seed(j+73)*.35),r*(.31+seed(j+111)*.24));
  }
  c.globalAlpha=1;
}
function jelly(c,w,h,t,p,d){
  sky(c,w,h,p);
  for(let i=0;i<cap(8,d);i++){
    const s=min(w,h)*(.034+.043*seed(i+10));
    const x=w*(.08+seed(i+31)*.82)+s*sin(t+i);
    const y=h*(.23+.46*seed(i+45))+.48*s*sin(t*2+i*1.5), beat=sin(3*t+i);
    c.globalAlpha=.23;oval(c,p[2],x,y,s*1.35,s*.88);
    c.globalAlpha=.90;oval(c,p[3],x,y,s*(1+.09*beat),s*(.51-.07*beat));
    for(let j=0;j<5;j++){
      const stream=[];
      for(let k=0;k<=8;k++)stream.push([x+(j-2)*s*.34+s*.14*sin(2*t+i+j+k*.5)*k/8,y+s*(.22+k*.20)]);
      c.lineWidth=max(1,s*.055);c.globalAlpha=.62;poly(c,p[2],stream,false);
    }
  }
  c.globalAlpha=1;
}
function coral(c,w,h,t,p,d){
  sky(c,w,h,p);
  const s=min(w,h);
  const branch=(x,y,a,len,level,k)=>{
    const ex=x+len*cos(a), ey=y+len*sin(a);
    c.lineWidth=max(1,len*.15);poly(c,k%2?p[2]:p[3],[[x,y],[ex,ey]],false);
    if(level>0){branch(ex,ey,a-.45,len*.68,level-1,k+1);branch(ex,ey,a+.51,len*.64,level-1,k+3);}
    else oval(c,p[3],ex,ey,len*.15,len*.15);
  };
  for(let i=0;i<cap(12,d);i++)branch(w*(i+.2)/12,h*.97,-PI*.5+.18*sin(t+i),s*(.1+seed(i)*.13),3,i);
  for(let i=0;i<9;i++){
    const f=fract(seed(i+20)+t/TAU), x=w*(1.15*f-.075), y=h*(.21+.51*seed(i))+sin(t*2+i)*s*.03;
    oval(c,p[3],x,y,s*.014,s*.005);
    poly(c,p[2],[[x-s*.008,y],[x-s*.026,y+s*.008],[x-s*.026,y-s*.008]]);
  }
}
function midnight(c,w,h,t,p,d){
  sky(c,w,h,p);const s=min(w,h), x=w*.64;
  oval(c,p[3],x,h*.28,s*.078,s*.078);
  oval(c,p[0],x+s*.04,h*.254,s*.077,s*.077);
  for(let j=0;j<cap(45,d);j++){
    const b=j/45,y=h*(.50+.50*b);
    const drift=s*(.035*sin(t*2+j*.31)+.025*cos(t-j));
    const length=s*(.05+.33*b)*(.25+.75*seed(j));
    c.globalAlpha=.24+.46*seed(j+7);
    c.lineWidth=max(1,s*.003);
    poly(c,j%3?p[3]:p[2],[[x+drift-length/2,y],[x+drift+length/2,y]],false);
  }
  for(let j=0;j<6;j++){
    const wave=[];
    for(let k=0;k<=32;k++)wave.push([w*k/32,h*(.53+j*.079+.012*sin(t+j*.4+k*.4))]);
    c.globalAlpha=.57;poly(c,p[2],wave,false);
  }
  c.globalAlpha=1;
}
function boats(c,w,h,t,p){
  sky(c,w,h,p);
  c.fillStyle=p[2];c.fillRect(0,h*.48,w,h*.52);
  const s=min(w,h);
  for(let j=0;j<5;j++){
    const f=fract(seed(j+62)+t/TAU), x=w*(1.3*f-.15);
    const y=h*(.51+.091*j)+s*.025*sin(t*2+j);
    const r=s*(.032+.012*j);
    c.save();c.translate(x,y);c.rotate(.12*sin(2*t+j));
    poly(c,p[0],[[-r,0],[r,0],[r*.58,r*.42],[-r*.66,r*.42]]);
    poly(c,p[3],[[-r*.57,-r*.035],[.13*r,-r*.89],[.45*r,-r*.02]]);
    poly(c,p[1],[[.13*r,-r*.89],[r*.85,0],[.34*r,0]]);
    c.restore();
    c.lineWidth=max(1,s*.002);poly(c,p[1],[[x-r*1.9,y+r*.36],[x-r*.94,y+r*.32]],false);
  }
}
function lagoon(c,w,h,t,p,d){
  sky(c,w,h,p);
  for(let i=0;i<4;i++){
    const edge=[[0,h]];
    for(let j=0;j<=36;j++)edge.push([w*j/36,h*(.36+i*.099+.21*cos(j*.094+.20+i*.18))]);
    edge.push([w,h]); c.globalAlpha=.46+.14*i;poly(c,i%3?p[2]:p[3],edge);
  }
  c.globalAlpha=1;
  for(let i=0;i<cap(75,d);i++){
    const x=seed(i)*w, y=h*(.10+.80*seed(i+53)), s=min(w,h)*(.003+.016*seed(i+48));
    c.globalAlpha=.16+.42*sin(t+i)**4;
    c.lineWidth=max(1,s*.17);
    poly(c,p[3],[[x-s,y],[x,y-s*.20],[x+s,y]],false);
  }
  c.globalAlpha=1;
}
function bio(c,w,h,t,p,d){
  sky(c,w,h,p);
  const s=min(w,h);
  for(let i=0;i<cap(140,d);i++){
    const a=seed(i+31)*TAU+t, u=seed(i+51);
    const wave=.24+.76*(.5+.5*cos(3*a-u*9));
    const x=w*(.5+cos(a)*wave*.44*u),y=h*(.62+sin(a*2)*wave*.32*u);
    const r=s*(.0015+.006*seed(i+14));
    c.globalAlpha=.13;oval(c,p[2],x,y,r*2.8,r*2.8);
    c.globalAlpha=.56+.33*cos(a+i);
    oval(c,i%3?p[3]:p[2],x,y,r,r);
  }
  c.globalAlpha=1;
}
function deep(c,w,h,t,p,d){
  sky(c,w,h,p);
  const s=min(w,h), x=w*(.53+.18*sin(t)),y=h*(.58+.06*cos(t));
  for(let j=0;j<cap(65,d);j++){
    const depth=fract(seed(j+214)-t/TAU), r=s*(.001+.002*seed(j+16));
    c.globalAlpha=.14+.26*seed(j);
    oval(c,p[2],w*(seed(j+1)+.02*sin(t+j)),h*depth,r,r);
  }
  c.globalAlpha=1;
  oval(c,p[2],x,y,s*.156,s*.084,-.14);
  poly(c,p[2],[[x+s*.103,y],[x+s*.29,y+s*.076*cos(t*3)],[x+s*.27,y+s*.077],[x+s*.105,y+s*.038]]);
  oval(c,p[3],x-s*.09,y-s*.024,s*.014,s*.013);
  oval(c,p[0],x-s*.092,y-s*.024,s*.008,s*.008);
  c.lineWidth=max(1,s*.006);
  const angler=[[x-s*.083,y-s*.044],[x-s*.136,y-s*.144],[x-s*.235,y-s*.137+s*.01*sin(t*2)]];
  poly(c,p[2],angler,false);
  const tip=angler.at(-1);
  c.globalAlpha=.27;oval(c,p[3],...tip,s*.064,s*.059);
  c.globalAlpha=1;oval(c,p[3],...tip,s*.017,s*.017);
}
function ruins(c,w,h,t,p,d){
  sky(c,w,h,p);
  for(let i=0;i<6;i++){
    const x=w*(.13+i*.16), y=h*(.32+seed(i+15)*.30), b=w*.051;
    const bricks=4+floor(seed(i+1)*3);
    c.fillStyle=i%2?p[1]:p[2];
    for(let j=0;j<bricks;j++)c.fillRect(x+(j%2)*1,y+j*h*.075,b,h*.071);
    c.fillRect(x-b*.22,y-h*.026,b*1.42,h*.024);
  }
  const s=min(w,h);
  for(let j=0;j<5;j++){
    const x=w*(.11+j*.18+.048*cos(t+j));
    c.globalAlpha=.08+.035*cos(t*2+j);
    poly(c,p[3],[[x,0],[x+w*.046,0],[x+w*.25,h],[x+w*.11,h]]);
  }
  for(let i=0;i<cap(30,d);i++){
    const u=fract(seed(i+12)-t/TAU);c.globalAlpha=.26;
    oval(c,p[3],w*seed(i+54)+s*.026*sin(t+i),u*h,s*.0025,s*.0025);
  }
  c.globalAlpha=1;
}
export const rows = [
  ['bamboo-forest','Bamboo Forest','Nature','dark','Layered ink-green reeds sway in loose unison.', ['#091c19','#26493a','#578f67','#adc684'],bamboo,'Wind Sway'],
  ['windy-meadow','Windy Meadow','Nature','light','Sweeping gusts bend grasses across a sunlit hillside.', ['#95c5cb','#f5e6a9','#6b9e65','#fff2bc'],meadow,'Grass Field'],
  ['autumn-symphony','Autumn Symphony','Nature','light','Copper leaves cartwheel past branching silhouettes.', ['#542c34','#e5ac68','#c7583d','#ffc377'],autumn,'Leaf Drift'],
  ['zen-garden','Zen Garden','Nature','light','Concentric raked-sand grooves pulse around balanced stones.', ['#6d6660','#e9dcbf','#aea092','#eee5d8'],zen,'Contour Ripples'],
  ['lavender-dreams','Lavender Dreams','Nature','light','Rows of lavender converge beneath a low sun.', ['#66548b','#debedb','#9167bc','#fae0ed'],lavender,'Perspective Rows'],
  ['cloud-paradise','Cloud Paradise','Nature','light','Soft banks of clouds glide in staggered layers.', ['#70a8df','#e2dff4','#a9a9dc','#fff4f7'],clouds,'Cloud Parallax'],
  ['jellyfish-abyss','Jellyfish Abyss','Ocean','dark','Jellyfish pulse and trail waving filaments in deep blue.', ['#060f29','#11254d','#8d66e7','#beeeff'],jelly,'Bell & Tentacles'],
  ['coral-kingdom','Coral Kingdom','Ocean','dark','Branching reef structures shelter a school of small fish.', ['#053448','#186766','#f0807c','#fbc990'],coral,'Branching Reef'],
  ['ocean-midnight','Ocean Midnight','Ocean','dark','A crescent moon ripples in near-silent blue water.', ['#080d23','#182449','#61749a','#deecf4'],midnight,'Moon Reflection'],
  ['paper-boats','Paper Boats','Ocean','light','Origami hulls bob across a calm watercolor sea.', ['#ad6973','#f9d6bf','#77a9ba','#fff3d9'],boats,'Origami Float'],
  ['tropical-lagoon','Tropical Lagoon','Ocean','light','An aerial view of turquoise shallows with flickering caustics.', ['#4fafa3','#f2edbf','#0f8f9e','#fff0af'],lagoon,'Shallow Caustics'],
  ['bioluminescence','Bioluminescence','Ocean','dark','Drifting sparks form flowing bioluminescent trails.', ['#031824','#093744','#137f85','#65ecd3'],bio,'Luminous Particles'],
  ['deep-sea','Deep Sea','Ocean','dark','An anglerfish searches a field of sinking marine snow.', ['#050920','#112137','#43547e','#d6f4ac'],deep,'Angler & Marine Snow'],
  ['underwater-ruins','Underwater Ruins','Ocean','dark','Light beams rake across sunken columns and silt.', ['#10263b','#285f6a','#547e83','#afe5d7'],ruins,'Sunken Architecture'],
];
