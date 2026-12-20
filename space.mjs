/** Original procedural space scenes. All motion is periodic and allocation is bounded. */
const TAU = 2 * Math.PI;
const {sin, cos, min, max, floor} = Math;
const unit = (x) => x - floor(x);
const noise = (i) => unit(sin(i * 91.117 + 12.973) * 21763.912);
function ellipse(c, x, y, rx, ry, color, tilt = 0) {
  c.fillStyle = color;
  c.beginPath();
  c.ellipse(x, y, rx, ry, tilt, 0, TAU);
  c.fill();
}
function starfield(c, w, h, t, p, density, count = 86) {
  const opacity = c.globalAlpha;
  c.fillStyle = p[3];
  for (let i = 0; i < floor(count * density); i++) {
    const r = .55 + 1.4 * noise(i * 19 + 9);
    c.globalAlpha = opacity * (.18 + .62 * (.5 + .5 * sin(t + i * .71)));
    c.fillRect(noise(i * 13 + 4) * w, noise(i * 17 + 7) * h, r, r);
  }
  c.globalAlpha = opacity;
}
function blackHole(c, w, h, t, p, d) {
  starfield(c, w, h, t, p, d);
  const s = min(w, h), alpha = c.globalAlpha;
  c.save();
  c.translate(w * .52, h * .51);
  c.rotate(-.26);
  for (let i = 13; i >= 0; i--) {
    const r = s * (.151 + i * .016);
    c.globalAlpha = alpha * (.06 + .38 * (1 - i / 14));
    c.strokeStyle = i % 4 ? p[2] : p[3];
    c.lineWidth = max(1, s * .008);
    c.beginPath();
    c.ellipse(0, 0, r * 1.32, r * .39, 0, 0, TAU);
    c.stroke();
  }
  c.globalAlpha = alpha;
  ellipse(c, 0, 0, s * .134, s * .134, p[0]);
  c.strokeStyle = p[3];
  c.lineWidth = max(1, s * .006);
  c.beginPath();
  c.arc(0, 0, s * .135, .16, 3.37);
  c.stroke();
  for (let i = 0; i < floor(102 * d); i++) {
    const a = noise(i + 1) * TAU + (1 + i % 3) * t;
    const r = s * (.17 + .18 * noise(i + 456));
    const y = sin(a) * r * .44;
    const x = cos(a) * r * 1.36;
    if (y < 0 && (x * x + y * y) < (s * .135) ** 2) continue;
    c.globalAlpha = alpha * (.26 + .6 * noise(i + 371));
    c.fillStyle = i % 5 ? p[2] : p[3];
    c.fillRect(x, y, max(1, s * .007), max(1, s * .004));
  }
  c.restore();
}
function nebula(c, w, h, t, p, d) {
  const a = c.globalAlpha;
  for (let i = 0; i < 16; i++) {
    const f = i / 15;
    const x = w * (.17 + f * .68 + .035 * cos(t + i));
    const y = h * (.54 - .27 * sin(f * Math.PI) + .06 * sin(t + i * .3));
    const r = min(w, h) * (.14 + .28 * noise(i * 3 + 30));
    const gradient = c.createRadialGradient(x, y, 0, x, y, r);
    const color = p[1 + i % 3];
    gradient.addColorStop(0, color);
    gradient.addColorStop(.37, color + '63');
    gradient.addColorStop(1, color + '00');
    c.globalAlpha = a * (.16 + .11 * noise(i + 50));
    c.fillStyle = gradient;
    c.fillRect(x - r, y - r, 2 * r, 2 * r);
  }
  c.globalAlpha = a;
  starfield(c, w, h, t, p, d, 135);
}
function meteors(c, w, h, t, p, d) {
  starfield(c, w, h, t, p, d, 150);
  const alpha = c.globalAlpha;
  c.lineCap = 'round';
  for (let i = 0; i < max(2, floor(13 * d)); i++) {
    const phase = unit(t / TAU * (1 + i % 3) + noise(i * 6 + 8));
    const bright = sin(Math.PI * phase) ** 3;
    const x = w * (noise(i * 19 + 4) * .97 + .55 * phase);
    const y = h * (noise(i * 17 + 11) * .58 + .52 * phase - .06);
    const len = min(w,h) * (.13 + .31 * noise(i * 27 + 4));
    const gradient = c.createLinearGradient(x, y, x - len, y - len * .38);
    gradient.addColorStop(0, p[3]);
    gradient.addColorStop(.16, p[2]);
    gradient.addColorStop(1, p[1] + '00');
    c.globalAlpha = alpha * bright;
    c.strokeStyle = gradient;
    c.lineWidth = max(1, min(w,h) * (.002 + .004 * noise(i + 34)));
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x - len, y - len * .38);
    c.stroke();
  }
  c.globalAlpha = alpha;
}
function eclipse(c, w, h, t, p, d) {
  const x = w * .52, y = h * .49, r = min(w,h) * .24, alpha = c.globalAlpha;
  starfield(c, w, h, t, p, d, 67);
  const halo = c.createRadialGradient(x, y, r * .55, x, y, r * 2.15);
  halo.addColorStop(0, p[3]);
  halo.addColorStop(.34, p[2] + '70');
  halo.addColorStop(1, p[2] + '00');
  c.fillStyle = halo;
  c.fillRect(x - r * 2.15, y - r * 2.15, r * 4.3, r * 4.3);
  ellipse(c, x, y, r, r, p[3]);
  const xShadow = x + r * (.1 + 1.45 * sin(t));
  const yShadow = y - r * (.09 + .16 * cos(t));
  ellipse(c, xShadow, yShadow, r * 1.018, r * 1.018, p[0]);
  c.globalAlpha = alpha * .32;
  c.strokeStyle = p[2];
  c.lineWidth = max(1, r * .014);
  c.beginPath();
  c.arc(xShadow, yShadow, r * 1.02, -.45, 2.3);
  c.stroke();
  c.globalAlpha = alpha;
}
function saturn(c, w, h, t, p, d) {
  starfield(c, w, h, t, p, d, 65);
  const a = c.globalAlpha, r = min(w,h) * .2;
  c.save();
  c.translate(w * .52, h * .49);
  c.rotate(-.28 + .07 * sin(t));
  function rings(front) {
    for (let j = 0; j < 8; j++) {
      c.globalAlpha = a * (.3 + .5 * noise(j + 245));
      c.strokeStyle = j % 3 === 0 ? p[3] : p[2];
      c.lineWidth = r * (.025 + .043 * noise(j + 78));
      c.beginPath();
      const radius = r * (1.34 + .13 * j);
      c.ellipse(0, 0, radius, radius * .28, 0, front ? 0 : Math.PI, front ? Math.PI : TAU);
      c.stroke();
    }
    c.globalAlpha = a;
  }
  rings(false);
  const gas = c.createLinearGradient(-r, -r, r, r);
  gas.addColorStop(0, p[3]); gas.addColorStop(.5, p[2]); gas.addColorStop(1, p[1]);
  ellipse(c, 0, 0, r, r * .94, gas);
  c.save();
  c.beginPath(); c.ellipse(0, 0, r, r * .94, 0, 0, TAU); c.clip();
  for (let band = 0; band < 7; band++) {
    c.globalAlpha = a * (.12 + .14 * noise(band + 730));
    c.fillStyle = band % 2 ? p[1] : p[3];
    c.fillRect(-r, (-.87 + band * .24) * r + .035 * r * sin(t + band), 2*r, r * (.04 + .07 * noise(band + 134)));
  }
  c.restore();
  rings(true);
  c.restore();
}
function interstellar(c, w, h, t, p, d) {
  const x = w * (.51 + .07 * sin(t)), y = h * (.5 + .05 * cos(t)), alpha = c.globalAlpha;
  const s = max(w,h) * .86;
  c.lineCap = 'round';
  for (let i = 0; i < floor(180 * d); i++) {
    const angle = noise(i * 21 + 6) * TAU;
    const z = unit(1 - t / TAU * (1 + i % 3) + noise(i + 931));
    const r = s * (1 - z) ** 3;
    const r2 = r * (.53 + .25 * z);
    const visibility = sin(Math.PI * z) ** 2;
    c.globalAlpha = alpha * visibility;
    c.strokeStyle = i % 4 ? p[3] : p[2];
    c.lineWidth = max(1, min(w,h) * (.002 + .003 * (1-z)));
    c.beginPath();
    c.moveTo(x + r2 * cos(angle), y + r2 * sin(angle));
    c.lineTo(x + r * cos(angle), y + r * sin(angle));
    c.stroke();
  }
  c.globalAlpha = alpha;
}
function quantum(c, w, h, t, p, d) {
  const alpha = c.globalAlpha, cols = 22, rows = 13;
  const scale = min(w / cols, h / rows);
  const offsetX = (w - cols * scale) / 2;
  const offsetY = (h - rows * scale) / 2;
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      if (noise(col * 83 + row * 29) > d) continue;
      const phase = t + col * .44 + row * .65;
      const wave = sin(phase) * cos(t - row * .49 + col * .12);
      const x = offsetX + (col + .5 + .19 * cos(phase)) * scale;
      const y = offsetY + (row + .5 + .25 * wave) * scale;
      const size = scale * (.05 + .19 * Math.abs(wave));
      c.globalAlpha = alpha * (.22 + .73 * Math.abs(wave));
      c.fillStyle = wave < 0 ? p[2] : p[3];
      c.fillRect(x - size, y - size, 2 * size, 2 * size);
      if ((row + col) % 4 === 0) {
        c.strokeStyle = p[2]; c.lineWidth = max(.6, scale * .03);
        c.beginPath(); c.moveTo(x, y); c.lineTo(x + scale * .62, y + scale * wave * .5); c.stroke();
      }
    }
  }
  c.globalAlpha = alpha;
}
function orbit(c, w, h, t, p, d) {
  starfield(c,w,h,t,p,d,55);
  const s = min(w,h), alpha = c.globalAlpha;
  c.save();
  c.translate(w * .5, h * .51);
  ellipse(c, 0, 0, s * .055, s * .055, p[3]);
  for (let i = 0; i < 6; i++) {
    const rx = s * (.125 + .065 * i), ry = rx * (.36 + .08 * i), angle = i * .47 - .62;
    c.save(); c.rotate(angle);
    c.globalAlpha = alpha * .41; c.strokeStyle = p[2]; c.lineWidth = max(1, s * .0015);
    c.beginPath(); c.ellipse(0, 0, rx, ry, 0, 0, TAU); c.stroke();
    const phase = t * (1 + i % 3) + i * 1.89, rad = s * (.013 + .008 * noise(i + 98));
    c.globalAlpha = alpha;
    ellipse(c, cos(phase) * rx, sin(phase) * ry, rad, rad, i % 2 ? p[2] : p[3]);
    c.restore();
  }
  c.restore();
}
function cosmicOcean(c,w,h,t,p,d) {
  starfield(c,w,h * .65,t,p,d, 76);
  const alpha = c.globalAlpha, s = min(w,h);
  // Sun is built from horizontal bands; the moving mesh below is drawn in perspective.
  const x = w * .5, y = h * .36, r = s * .19;
  for (let i = -8; i <= 8; i++) {
    const half = r * Math.sqrt(1 - (i / 9) ** 2);
    c.globalAlpha = alpha * (.43 + .5 * (1 - (i + 8) / 16));
    c.fillStyle = i < 3 ? p[3] : p[2];
    c.fillRect(x - half, y + i / 9 * r, half * 2, r * (i < 0 ? .104 : .074));
  }
  for (let line = 0; line < 15; line++) {
    c.globalAlpha = alpha * (.28 + .55 * line / 14);
    c.strokeStyle = line % 3 ? p[2] : p[3]; c.lineWidth = max(1, s * .003);
    c.beginPath();
    const segments = max(24, floor(72 * d));
    for (let step = 0; step <= segments; step++) {
      const u = step / segments, z = line / 14;
      const ym = h * (.57 + z ** 1.63 * .46)
        + h * (.009 + .038 * z) * sin(u * (11 + z * 11) + t * 2 + line * .62)
        + h * .012 * cos(u * 21 - t + line * .75);
      if (step) c.lineTo(u * w, ym); else c.moveTo(u * w, ym);
    }
    c.stroke();
  }
  c.globalAlpha = alpha;
}
export const rows = [
  ['black-hole','Black Hole','Space','dark','A tilted accretion disk and hot fragments circle a dark event horizon.',['#080810','#302134','#FF754B','#FFCF93'],blackHole,'Orbital Particles'],
  ['cosmic-nebula','Cosmic Nebula','Space','dark','Overlapping clouds of colored gas breathe against distant stars.',['#100A28','#7A2B7B','#426FD7','#FF9BCB'],nebula,'Radial Gradients'],
  ['shooting-stars','Shooting Stars','Space','dark','Diagonal meteors cross a quiet sky with luminous tapered trails.',['#080D29','#252957','#73ADFF','#EEF8FF'],meteors,'Gradient Trails'],
  ['lunar-eclipse','Lunar Eclipse','Space','dark','A slow lunar shadow eclipses a warm corona in deep space.',['#0D081C','#522948','#F17C5C','#FFE4B6'],eclipse,'Eclipse Silhouette'],
  ['saturn-rings','Saturn Rings','Space','dark','The gas giant tilts gently while its rings pass in front of and behind its disk.',['#0F101F','#613A50','#DA9678','#FFE4B9'],saturn,'Layered Canvas'],
  ['interstellar','Interstellar','Space','dark','Light stretches outward from a drifting vanishing point.',['#050817','#1D1B3F','#A181F6','#8BDEFF'],interstellar,'Perspective Trails'],
  ['quantum-field','Quantum Field','Space','dark','A lattice of small blocks oscillates in alternating coherent waves.',['#051D23','#154A50','#54CAF2','#B6FFB1'],quantum,'Pixel Blocks'],
  ['celestial-orbit','Celestial Orbit','Space','dark','Six inclined orbital diagrams carry stylized planets around their star.',['#091325','#263B58','#8DB5F8','#FFE7A6'],orbit,'Orbital Paths'],
  ['cosmic-ocean','Cosmic Ocean','Space','dark','A segmented sun floats above a shimmering ocean of perspective linework.',['#190D2B','#462257','#F16AD1','#FFC281'],cosmicOcean,'Perspective Waves'],
];
