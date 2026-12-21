'use strict';
/* EMBER DREADNOUGHT — War Balloon of the Sunset Sea.
   A colossal steampunk war balloon threads twelve golden rings over a
   saturated sunset sea. Pure canvas paths: no images, no libraries. */
const cv = document.getElementById('game');
const ctx = cv.getContext('2d');
const W = 1280, H = 720;
const params = new URLSearchParams(location.search);
const SHOT = params.get('shot');
let seed = parseInt(params.get('seed') || '7', 10) || 7;
function rnd() { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; }
function rr(a, b) { return a + rnd() * (b - a); }
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const TAU = Math.PI * 2;

const PAL = {
  ink: '#2a0a2e', cream: '#ffe8c9', gold: '#ffc53d', goldHi: '#ffe9a8',
  crimson: '#d7263d', crimsonDk: '#9e1428', brass: '#b07a35', brassDk: '#6e451a',
  teal: '#0e7c86', tealDk: '#083b4c', violet: '#5b1e6e', magenta: '#c2185b',
};

function skyGradient(stops) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  for (const [at, col] of stops) g.addColorStop(at, col);
  return g;
}
const SKIES = {
  sunset: [[0, '#a4135c'], [0.32, '#e83e6b'], [0.55, '#ff6b4a'], [0.74, '#ff9e45'], [0.88, '#ffc65c'], [1, '#ffe3a3']],
  storm: [[0, '#8e2470'], [0.3, '#c2185b'], [0.55, '#e83e6b'], [0.78, '#ff7e5f'], [1, '#ffb37e']],
  dawn: [[0, '#ff7e5f'], [0.35, '#feb47b'], [0.62, '#ffd98e'], [0.85, '#fff0bc'], [1, '#fff7d6']],
};

function drawSun(x, y, r, core) {
  const glow = ctx.createRadialGradient(x, y, r * 0.2, x, y, r * 3.1);
  glow.addColorStop(0, 'rgba(255,240,190,0.85)');
  glow.addColorStop(0.45, 'rgba(255,190,90,0.35)');
  glow.addColorStop(1, 'rgba(255,160,70,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(x - r * 3.1, y - r * 3.1, r * 6.2, r * 6.2);
  ctx.beginPath(); ctx.arc(x, y, r, 0, TAU);
  ctx.fillStyle = core; ctx.fill();
  ctx.beginPath(); ctx.arc(x, y, r * 0.82, 0, TAU);
  ctx.fillStyle = '#fff8dc'; ctx.fill();
}

function drawCloudBand(y, scale, col, alpha, drift) {
  ctx.save();
  ctx.globalAlpha = alpha; ctx.fillStyle = col;
  const blobs = [[0, 0, 150], [150, -22, 110], [300, 4, 170], [470, -16, 120], [620, 2, 160], [790, -20, 115], [940, 0, 165], [1110, -14, 125], [1250, 4, 150]];
  for (const [bx, by, br] of blobs) {
    const x = ((bx + drift) % 1500) - 110;
    ctx.beginPath();
    ctx.ellipse(x, y + by * scale, br * scale, br * 0.30 * scale, 0, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}

function drawBirds(n, yBase, col, t) {
  ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const x = ((i * 173 + t * (14 + i * 3)) % 1400) - 60;
    const y = yBase + Math.sin(i * 2.7) * 34 + (i % 3) * 22;
    const flap = Math.sin(t * 6 + i * 1.9) * 6;
    const s = 13 + (i % 4) * 3;
    ctx.beginPath();
    ctx.moveTo(x - s, y - flap); ctx.quadraticCurveTo(x - s * 0.4, y + 4, x, y);
    ctx.quadraticCurveTo(x + s * 0.4, y + 4, x + s, y - flap);
    ctx.stroke();
  }
  ctx.restore();
}

function drawSea(horizon, t, stormy) {
  const g = ctx.createLinearGradient(0, horizon, 0, H);
  if (stormy) { g.addColorStop(0, '#1a7f8c'); g.addColorStop(1, '#0a3d4c'); }
  else { g.addColorStop(0, '#14919b'); g.addColorStop(0.5, PAL.teal); g.addColorStop(1, PAL.tealDk); }
  ctx.fillStyle = g; ctx.fillRect(0, horizon, W, H - horizon);
  // sun glitter path
  ctx.save();
  for (let i = 0; i < 90; i++) {
    const yy = horizon + 6 + rnd() * (H - horizon - 14);
    const spread = 26 + (yy - horizon) * 0.55;
    const xx = 880 + (rnd() - 0.5) * 2 * spread + Math.sin(t * 2 + i) * 6;
    const len = rr(14, 52) * (0.5 + (yy - horizon) / (H - horizon));
    ctx.strokeStyle = i % 3 ? 'rgba(255,197,61,0.75)' : 'rgba(255,240,200,0.9)';
    ctx.lineWidth = rr(2, 4.4); ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(xx - len / 2, yy); ctx.lineTo(xx + len / 2, yy); ctx.stroke();
  }
  // wave crests
  ctx.strokeStyle = stormy ? 'rgba(190,240,255,0.55)' : 'rgba(210,250,255,0.5)';
  for (let row = 0; row < 5; row++) {
    const yy = horizon + 26 + row * ((H - horizon) / 5);
    ctx.lineWidth = 2.6 + row * 0.7;
    ctx.beginPath();
    for (let x = -20; x <= W + 20; x += 26) {
      const wy = yy + Math.sin(x * 0.018 + t * (stormy ? 3.4 : 1.8) + row * 1.7) * (stormy ? 9 : 5);
      if (x === -20) ctx.moveTo(x, wy); else ctx.lineTo(x, wy);
    }
    ctx.stroke();
  }
  ctx.restore();
}

function drawIsland(x, baseY, w, hgt, withLighthouse, beamAngle) {
  ctx.save();
  ctx.fillStyle = '#38103e';
  ctx.beginPath();
  ctx.moveTo(x - w / 2, baseY);
  ctx.quadraticCurveTo(x - w * 0.34, baseY - hgt, x - w * 0.08, baseY - hgt * 0.92);
  ctx.quadraticCurveTo(x + w * 0.2, baseY - hgt * 1.05, x + w * 0.36, baseY - hgt * 0.55);
  ctx.quadraticCurveTo(x + w * 0.48, baseY - hgt * 0.2, x + w / 2, baseY);
  ctx.closePath(); ctx.fill();
  // rim light on the sunward slope
  ctx.strokeStyle = 'rgba(255,158,69,0.85)'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x + w * 0.36, baseY - hgt * 0.55);
  ctx.quadraticCurveTo(x + w * 0.2, baseY - hgt * 1.05, x - w * 0.08, baseY - hgt * 0.92);
  ctx.stroke();
  // palm silhouettes
  ctx.strokeStyle = '#2a0a2e'; ctx.lineWidth = 6;
  for (const px of [-0.26, 0.14, 0.3]) {
    const bx = x + px * w, by = baseY - hgt * (0.86 - Math.abs(px) * 0.5);
    ctx.beginPath(); ctx.moveTo(bx, by); ctx.quadraticCurveTo(bx + 8, by - 34, bx + 20, by - 52); ctx.stroke();
    ctx.lineWidth = 4;
    for (let f = 0; f < 5; f++) {
      const a = -0.4 - f * 0.55;
      ctx.beginPath(); ctx.moveTo(bx + 20, by - 52);
      ctx.quadraticCurveTo(bx + 20 + Math.cos(a) * 30, by - 52 + Math.sin(a) * 22 - 8, bx + 20 + Math.cos(a) * 46, by - 52 + Math.sin(a) * 30 + 12);
      ctx.stroke();
    }
    ctx.lineWidth = 6;
  }
  if (withLighthouse) {
    const lx = x + w * 0.05, ly = baseY - hgt * 0.98, lh = hgt * 1.5, lw = 34;
    // light beam
    if (beamAngle !== null && beamAngle !== undefined) {
      ctx.save();
      ctx.translate(lx, ly - lh); ctx.rotate(beamAngle);
      const bg = ctx.createLinearGradient(0, 0, -460, 0);
      bg.addColorStop(0, 'rgba(255,244,190,0.55)'); bg.addColorStop(1, 'rgba(255,244,190,0)');
      ctx.fillStyle = bg;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-460, -58); ctx.lineTo(-460, 58); ctx.closePath(); ctx.fill();
      ctx.restore();
    }
    for (let i = 0; i < 5; i++) {
      const y0 = ly - (lh / 5) * (i + 1), ww = lw * (1 - i * 0.09);
      ctx.fillStyle = i % 2 ? PAL.cream : PAL.crimson;
      ctx.beginPath();
      ctx.moveTo(lx - ww / 2, y0 + lh / 5); ctx.lineTo(lx - ww * 0.44, y0);
      ctx.lineTo(lx + ww * 0.44, y0); ctx.lineTo(lx + ww / 2, y0 + lh / 5);
      ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = PAL.ink;
    ctx.fillRect(lx - 15, ly - lh - 24, 30, 26);
    ctx.beginPath(); ctx.moveTo(lx - 20, ly - lh - 24); ctx.lineTo(lx, ly - lh - 46); ctx.lineTo(lx + 20, ly - lh - 24); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.arc(lx, ly - lh - 11, 9, 0, TAU);
    ctx.fillStyle = '#fff3b0'; ctx.fill();
  }
  ctx.restore();
}

/* The hero: a diagonal war balloon. Envelope striped crimson / cream /
   gold, brass dreadnought gondola beneath, twin propellers, deck
   cannons, captain at the prow. Drawn around (0,0) = envelope center,
   unit scale = envelope radius ~300px wide. */
function drawWarBalloon(x, y, s, tilt, t, opts) {
  const o = opts || {};
  ctx.save();
  ctx.translate(x, y); ctx.rotate(tilt); ctx.scale(s, s);
  const RX = 300, RY = 218;
  // trailing banner flag
  ctx.save();
  ctx.fillStyle = PAL.crimson;
  ctx.beginPath();
  ctx.moveTo(-RX + 26, -46);
  for (let i = 0; i <= 6; i++) {
    const fx = -RX + 26 - i * 30, fy = -46 + Math.sin(t * 7 + i * 1.2) * 12 + i * 5;
    ctx.lineTo(fx, fy);
  }
  for (let i = 6; i >= 0; i--) {
    const fx = -RX + 26 - i * 30, fy = -2 + Math.sin(t * 7 + i * 1.2) * 12 + i * 5;
    ctx.lineTo(fx, fy);
  }
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = PAL.goldHi;
  ctx.beginPath(); ctx.arc(-RX - 96, -8 + Math.sin(t * 7 + 3.6) * 12, 13, 0, TAU); ctx.fill();
  ctx.restore();
  // envelope with vertical gores
  ctx.save();
  ctx.beginPath(); ctx.ellipse(0, 0, RX, RY, 0, 0, TAU); ctx.clip();
  const goreCols = ['#9e1428', '#ffe8c9', '#d7263d', '#ffc53d', '#ffe8c9', '#d7263d', '#ffe8c9', '#9e1428'];
  const gw = (RX * 2) / goreCols.length;
  goreCols.forEach((col, i) => { ctx.fillStyle = col; ctx.fillRect(-RX + i * gw, -RY, gw + 1, RY * 2); });
  // curved gore seams
  ctx.strokeStyle = 'rgba(90,10,30,0.45)'; ctx.lineWidth = 4;
  for (let i = 1; i < goreCols.length; i++) {
    const gx = -RX + i * gw;
    ctx.beginPath();
    ctx.moveTo(gx + (gx / RX) * -34, -RY);
    ctx.quadraticCurveTo(gx * 1.12, 0, gx + (gx / RX) * -34, RY);
    ctx.stroke();
  }
  // equator brass band + rivets
  ctx.fillStyle = PAL.brass; ctx.fillRect(-RX, -17, RX * 2, 34);
  ctx.fillStyle = PAL.brassDk; ctx.fillRect(-RX, 11, RX * 2, 6);
  ctx.fillStyle = PAL.goldHi;
  for (let rx = -RX + 26; rx < RX - 10; rx += 44) { ctx.beginPath(); ctx.arc(rx, 0, 6, 0, TAU); ctx.fill(); }
  // sunward sheen + belly shade
  const sheen = ctx.createRadialGradient(RX * 0.42, -RY * 0.55, 30, RX * 0.2, -RY * 0.2, RX * 1.25);
  sheen.addColorStop(0, 'rgba(255,250,225,0.75)');
  sheen.addColorStop(0.45, 'rgba(255,220,170,0.18)');
  sheen.addColorStop(1, 'rgba(70,5,40,0.42)');
  ctx.fillStyle = sheen; ctx.fillRect(-RX, -RY, RX * 2, RY * 2);
  ctx.restore();
  ctx.beginPath(); ctx.ellipse(0, 0, RX, RY, 0, 0, TAU);
  ctx.strokeStyle = 'rgba(58,8,32,0.9)'; ctx.lineWidth = 7; ctx.stroke();
  // crown cap + finial
  ctx.fillStyle = PAL.brass;
  ctx.beginPath(); ctx.ellipse(6, -RY + 8, 62, 24, 0, Math.PI, TAU); ctx.fill();
  ctx.strokeStyle = PAL.brassDk; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(6, -RY - 12); ctx.lineTo(6, -RY - 46); ctx.stroke();
  ctx.beginPath(); ctx.arc(6, -RY - 56, 13, 0, TAU); ctx.fillStyle = PAL.gold; ctx.fill();
  ctx.strokeStyle = PAL.brassDk; ctx.lineWidth = 3; ctx.stroke();
  // rigging ropes down to the gondola
  const gy = RY + 128;
  ctx.strokeStyle = 'rgba(42,10,46,0.85)'; ctx.lineWidth = 5;
  for (const [ex, ey, hx] of [[-238, 118, -196], [-128, 186, -118], [0, 214, 0], [138, 182, 122], [242, 112, 202]]) {
    ctx.beginPath(); ctx.moveTo(ex, ey); ctx.lineTo(hx, gy - 58); ctx.stroke();
  }
  // burner flame
  const flick = 1 + Math.sin(t * 23) * 0.16;
  ctx.save(); ctx.translate(0, gy - 92); ctx.scale(1, flick);
  const fg = ctx.createRadialGradient(0, 0, 4, 0, 0, 58);
  fg.addColorStop(0, 'rgba(255,250,210,0.98)');
  fg.addColorStop(0.4, 'rgba(255,170,50,0.9)');
  fg.addColorStop(1, 'rgba(255,90,30,0)');
  ctx.fillStyle = fg;
  ctx.beginPath();
  ctx.moveTo(-30, 34); ctx.quadraticCurveTo(-8, -58, 0, -84);
  ctx.quadraticCurveTo(10, -52, 30, 34); ctx.quadraticCurveTo(0, 48, -30, 34);
  ctx.closePath(); ctx.fill();
  ctx.restore();
  // gondola dreadnought hull
  ctx.save(); ctx.translate(0, gy);
  const hull = ctx.createLinearGradient(0, -64, 0, 66);
  hull.addColorStop(0, '#c98d45'); hull.addColorStop(0.55, PAL.brass); hull.addColorStop(1, '#5e3a14');
  ctx.fillStyle = hull;
  ctx.beginPath();
  ctx.moveTo(-252, -44);
  ctx.quadraticCurveTo(-268, 26, -196, 52);
  ctx.quadraticCurveTo(0, 84, 212, 46);
  ctx.quadraticCurveTo(288, 22, 306, -38);       // prow sweeping up
  ctx.lineTo(252, -52);
  ctx.quadraticCurveTo(0, -76, -252, -44);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(46,22,4,0.9)'; ctx.lineWidth = 6; ctx.stroke();
  // deck rail + planking
  ctx.fillStyle = '#7c4d1e'; ctx.fillRect(-246, -62, 520, 16);
  ctx.strokeStyle = 'rgba(60,32,6,0.55)'; ctx.lineWidth = 3;
  for (let px = -230; px < 262; px += 34) { ctx.beginPath(); ctx.moveTo(px, -62); ctx.lineTo(px, -46); ctx.stroke(); }
  // lit portholes
  for (let i = 0; i < 7; i++) {
    const px = -196 + i * 62, py = 6 + Math.sin(i * 1.3) * 5;
    ctx.beginPath(); ctx.arc(px, py, 15, 0, TAU);
    ctx.fillStyle = '#ffe9a8'; ctx.fill();
    ctx.strokeStyle = PAL.brassDk; ctx.lineWidth = 5; ctx.stroke();
    ctx.beginPath(); ctx.arc(px - 4, py - 4, 4.5, 0, TAU); ctx.fillStyle = '#fffbe8'; ctx.fill();
  }
  // deck cannons
  for (const cxp of [-118, 96]) {
    ctx.save(); ctx.translate(cxp, -62);
    ctx.fillStyle = '#3a2430';
    ctx.beginPath(); ctx.arc(0, 0, 17, 0, TAU); ctx.fill();
    ctx.save(); ctx.rotate(o.cannonAim !== undefined ? o.cannonAim : -0.28);
    ctx.fillRect(0, -9, 86, 18);
    ctx.fillStyle = '#241420'; ctx.fillRect(74, -12, 16, 24);
    ctx.restore(); ctx.restore();
  }
  // smokestack with steam puffs
  ctx.fillStyle = '#4a2c33'; ctx.fillRect(-196, -128, 34, 70);
  ctx.fillStyle = PAL.crimson; ctx.fillRect(-200, -140, 42, 16);
  ctx.fillStyle = 'rgba(255,244,230,0.85)';
  for (let i = 0; i < 4; i++) {
    const ph = (t * 0.55 + i * 0.25) % 1;
    ctx.globalAlpha = 0.75 * (1 - ph);
    ctx.beginPath();
    ctx.arc(-179 - ph * 96, -148 - ph * 64, 13 + ph * 30, 0, TAU);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  // captain at the prow, arm raised
  ctx.save(); ctx.translate(228, -62);
  ctx.fillStyle = PAL.ink;
  ctx.fillRect(-9, -52, 18, 52);                                   // coat
  ctx.beginPath(); ctx.arc(0, -66, 14, 0, TAU); ctx.fill();        // head
  ctx.fillRect(-20, -82, 40, 7);                                   // hat brim
  ctx.fillRect(-12, -100, 24, 20);                                 // hat crown
  ctx.strokeStyle = PAL.ink; ctx.lineWidth = 9; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(6, -46); ctx.lineTo(38, -84); ctx.stroke();  // raised arm
  ctx.beginPath(); ctx.moveTo(-6, -46); ctx.lineTo(-26, -18); ctx.stroke();
  ctx.strokeStyle = PAL.crimson; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(-2, -58);
  ctx.quadraticCurveTo(-34, -52 + Math.sin(t * 8) * 6, -58, -40 + Math.sin(t * 8 + 1) * 8);
  ctx.stroke();                                                    // scarf streaming
  ctx.restore();
  // stern propeller (spinning) + side propellers
  drawPropeller(-282, -6, 62, t * 26);
  drawPropeller(-52, 66, 40, t * 31 + 2);
  drawPropeller(150, 62, 40, t * 29 + 4);
  ctx.restore();
  ctx.restore();
}
function drawPropeller(x, y, r, ang) {
  ctx.save(); ctx.translate(x, y);
  ctx.strokeStyle = 'rgba(58,30,10,0.9)'; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.stroke();
  ctx.rotate(ang);
  ctx.fillStyle = 'rgba(255,232,201,0.8)';
  for (let i = 0; i < 3; i++) {
    ctx.save(); ctx.rotate((i / 3) * TAU);
    ctx.beginPath(); ctx.ellipse(0, -r * 0.55, r * 0.20, r * 0.5, 0.35, 0, TAU); ctx.fill();
    ctx.restore();
  }
  ctx.beginPath(); ctx.arc(0, 0, 10, 0, TAU); ctx.fillStyle = PAL.brassDk; ctx.fill();
  ctx.restore();
}

function drawEnemyBalloon(x, y, s, t, hue) {
  ctx.save(); ctx.translate(x, y + Math.sin(t * 1.7 + x) * 7); ctx.scale(s, s);
  ctx.beginPath(); ctx.ellipse(0, 0, 74, 60, 0, 0, TAU);
  ctx.fillStyle = hue; ctx.fill();
  ctx.save(); ctx.clip();
  ctx.fillStyle = 'rgba(255,240,220,0.85)';
  ctx.fillRect(-14, -60, 28, 120);
  ctx.fillStyle = 'rgba(40,5,40,0.35)'; ctx.fillRect(-74, 26, 148, 34);
  ctx.restore();
  ctx.beginPath(); ctx.ellipse(0, 0, 74, 60, 0, 0, TAU);
  ctx.strokeStyle = 'rgba(42,10,46,0.9)'; ctx.lineWidth = 5; ctx.stroke();
  // skull-ish roundel
  ctx.beginPath(); ctx.arc(0, -4, 17, 0, TAU); ctx.fillStyle = PAL.cream; ctx.fill();
  ctx.fillStyle = PAL.ink;
  ctx.beginPath(); ctx.arc(-6, -8, 4, 0, TAU); ctx.arc(6, -8, 4, 0, TAU); ctx.fill();
  ctx.fillRect(-7, 4, 14, 4);
  ctx.strokeStyle = 'rgba(42,10,46,0.85)'; ctx.lineWidth = 3.4;
  ctx.beginPath(); ctx.moveTo(-40, 44); ctx.lineTo(-24, 82); ctx.moveTo(40, 44); ctx.lineTo(24, 82); ctx.stroke();
  ctx.fillStyle = '#5e3a14'; ctx.fillRect(-30, 82, 60, 30);
  ctx.strokeStyle = PAL.ink; ctx.lineWidth = 4; ctx.strokeRect(-30, 82, 60, 30);
  ctx.restore();
}

function drawRing(x, y, r, t, active) {
  ctx.save(); ctx.translate(x, y);
  const pulse = 1 + Math.sin(t * 4) * 0.025;
  ctx.scale(pulse, pulse);
  const glow = ctx.createRadialGradient(0, 0, r * 0.6, 0, 0, r * 1.55);
  glow.addColorStop(0, 'rgba(255,197,61,0)');
  glow.addColorStop(0.72, active ? 'rgba(255,197,61,0.5)' : 'rgba(255,197,61,0.22)');
  glow.addColorStop(1, 'rgba(255,197,61,0)');
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(0, 0, r * 1.55, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU);
  ctx.strokeStyle = '#8a5a10'; ctx.lineWidth = r * 0.30; ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU);
  ctx.strokeStyle = PAL.gold; ctx.lineWidth = r * 0.22; ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, r, Math.PI * 0.95, Math.PI * 1.75);
  ctx.strokeStyle = PAL.goldHi; ctx.lineWidth = r * 0.10; ctx.lineCap = 'round'; ctx.stroke();
  // studs around the hoop
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * TAU + t * 0.35;
    ctx.beginPath(); ctx.arc(Math.cos(a) * r, Math.sin(a) * r, r * 0.055, 0, TAU);
    ctx.fillStyle = i % 2 ? PAL.crimson : PAL.cream; ctx.fill();
  }
  // sparkles inside
  ctx.fillStyle = 'rgba(255,248,220,0.95)';
  for (let i = 0; i < 7; i++) {
    const a = t * 1.6 + i * 0.9, rad = r * (0.35 + (i % 3) * 0.2);
    const sx = Math.cos(a) * rad, sy = Math.sin(a) * rad;
    const ss = 5 + Math.sin(t * 6 + i * 2) * 2.4;
    ctx.beginPath();
    ctx.moveTo(sx, sy - ss * 1.8); ctx.lineTo(sx + ss * 0.5, sy); ctx.lineTo(sx, sy + ss * 1.8); ctx.lineTo(sx - ss * 0.5, sy);
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}

function drawShard(x, y, s, ang) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(s, s);
  ctx.beginPath();
  ctx.moveTo(0, -34); ctx.lineTo(16, 8); ctx.lineTo(0, 30); ctx.lineTo(-16, 8);
  ctx.closePath();
  ctx.fillStyle = '#e040fb'; ctx.fill();
  ctx.strokeStyle = '#6a0dad'; ctx.lineWidth = 4; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, -34); ctx.lineTo(0, 30);
  ctx.strokeStyle = 'rgba(255,220,255,0.8)'; ctx.lineWidth = 3; ctx.stroke();
  ctx.restore();
}

function text(str, x, y, size, col, align, weight) {
  ctx.font = (weight || 900) + ' ' + size + 'px "Arial Black", Arial, sans-serif';
  ctx.textAlign = align || 'left'; ctx.textBaseline = 'middle';
  ctx.lineWidth = Math.max(3, size / 9); ctx.strokeStyle = 'rgba(42,10,46,0.92)';
  ctx.lineJoin = 'round';
  ctx.strokeText(str, x, y);
  ctx.fillStyle = col; ctx.fillText(str, x, y);
}
function pill(x, y, w, h, fill) {
  ctx.beginPath();
  const r = h / 2;
  ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y); ctx.arc(x + w - r, y + r, r, -Math.PI / 2, Math.PI / 2);
  ctx.lineTo(x + r, y + h); ctx.arc(x + r, y + r, r, Math.PI / 2, Math.PI * 1.5);
  ctx.closePath(); ctx.fillStyle = fill; ctx.fill();
  ctx.strokeStyle = 'rgba(42,10,46,0.9)'; ctx.lineWidth = 4; ctx.stroke();
}
function meter(x, y, w, frac, col, label) {
  ctx.fillStyle = 'rgba(42,10,46,0.72)';
  ctx.fillRect(x - 4, y - 13, w + 8, 26);
  ctx.fillStyle = 'rgba(255,232,201,0.28)'; ctx.fillRect(x, y - 8, w, 16);
  ctx.fillStyle = col; ctx.fillRect(x, y - 8, w * clamp(frac, 0, 1), 16);
  text(label, x - 14, y, 21, PAL.cream, 'right', 800);
}
function drawHUD(g) {
  ctx.fillStyle = 'rgba(42,10,46,0.66)'; ctx.fillRect(0, 0, W, 86);
  ctx.fillStyle = PAL.gold; ctx.fillRect(0, 86, W, 5);
  text('SCORE ' + g.score, 34, 44, 40, PAL.goldHi, 'left');
  text('COMBO x' + g.combo, 400, 44, 34, '#ffb3c8', 'left');
  // ring pips
  for (let i = 0; i < 12; i++) {
    const px = 618 + i * 32, py = 44;
    ctx.beginPath(); ctx.arc(px, py, 12, 0, TAU);
    ctx.strokeStyle = i < g.rings ? PAL.gold : 'rgba(255,232,201,0.45)';
    ctx.lineWidth = i < g.rings ? 7 : 4; ctx.stroke();
    if (i < g.rings) { ctx.beginPath(); ctx.arc(px, py, 4, 0, TAU); ctx.fillStyle = PAL.goldHi; ctx.fill(); }
  }
  text('RINGS ' + g.rings + '/12', 618, 108, 24, PAL.cream, 'left', 800);
  meter(1124, 27, 128, g.hull / 100, g.hull > 35 ? '#5ee08a' : '#ff5252', 'HULL ' + Math.round(g.hull) + '%');
  meter(1124, 63, 128, g.steam / 100, '#ffd166', 'STEAM');
}
function banner(str, y, size, col, sub) {
  ctx.save();
  ctx.fillStyle = 'rgba(42,10,46,0.78)';
  ctx.font = '900 ' + size + 'px "Arial Black", Arial, sans-serif';
  const w = Math.min(1120, ctx.measureText(str).width + 110);
  ctx.fillRect((W - w) / 2, y - size * 0.82, w, size * 1.64 + (sub ? 44 : 0));
  ctx.strokeStyle = PAL.gold; ctx.lineWidth = 5;
  ctx.strokeRect((W - w) / 2, y - size * 0.82, w, size * 1.64 + (sub ? 44 : 0));
  text(str, W / 2, y, size, col, 'center');
  if (sub) text(sub, W / 2, y + size * 0.92, 30, PAL.cream, 'center', 800);
  ctx.restore();
}

function backdrop(kind, t) {
  seed = 7;
  const horizon = 545;
  ctx.fillStyle = skyGradient(SKIES[kind]); ctx.fillRect(0, 0, W, H);
  if (kind === 'sunset') drawSun(880, 470, 118, '#ffd166');
  if (kind === 'dawn') drawSun(640, 500, 150, '#ffe9a8');
  if (kind === 'storm') drawSun(1020, 430, 120, '#ffc65c');
  drawCloudBand(120, 1.05, kind === 'storm' ? '#7b1e7a' : '#c2185b', 0.45, t * 9);
  drawCloudBand(215, 0.8, kind === 'dawn' ? '#ffb37e' : '#e83e6b', 0.5, t * 14 + 300);
  drawCloudBand(330, 0.62, kind === 'storm' ? '#a4135c' : '#ff8c5a', 0.55, t * 20 + 700);
  drawBirds(9, 150, 'rgba(42,10,46,0.85)', t);
  drawSea(horizon, t, kind === 'storm');
  drawIsland(150, 612, 430, 92, false);
  drawIsland(1135, 626, 470, 118, true, -0.16 + Math.sin(t * 0.5) * 0.1);
  drawIsland(640, 648, 330, 56, false);
  return horizon;
}

function sceneCover(t) {
  backdrop('sunset', t);
  drawEnemyBalloon(1120, 168, 0.62, t, '#5b1e6e');
  drawEnemyBalloon(972, 96, 0.42, t + 2, '#0e7c86');
  drawRing(1015, 352, 104, t, true);
  drawWarBalloon(468, 242, 0.98, -0.07, t, {});
  text('EMBER', 56, 512, 104, PAL.goldHi, 'left');
  text('DREADNOUGHT', 52, 606, 92, PAL.cream, 'left');
  text('WAR BALLOON OF THE SUNSET SEA', 60, 668, 33, '#ffd166', 'left', 800);
  pill(880, 622, 348, 62, PAL.crimson);
  text('PRESS ENTER ▸', 1054, 654, 34, '#fff7e0', 'center');
  pill(56, 34, 560, 54, 'rgba(42,10,46,0.78)');
  text('THREAD 12 GOLDEN RINGS · BLAST RIVALS', 336, 62, 25, PAL.cream, 'center', 800);
}
function scenePlay(g, t) {
  backdrop('sunset', t);
  drawRing(1158, 196, 62, t, false);
  drawRing(952, 330, 112, t, true);
  drawEnemyBalloon(760, 150, 0.72, t, '#5b1e6e');
  drawEnemyBalloon(1186, 452, 0.58, t + 3, '#0e5a66');
  // cannonballs in flight with tracers
  for (const b of g.balls) {
    ctx.strokeStyle = 'rgba(255,220,150,0.8)'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(b.x - 52, b.y + 14); ctx.lineTo(b.x, b.y); ctx.stroke();
    ctx.beginPath(); ctx.arc(b.x, b.y, 13, 0, TAU); ctx.fillStyle = '#241420'; ctx.fill();
    ctx.beginPath(); ctx.arc(b.x - 4, b.y - 4, 4, 0, TAU); ctx.fillStyle = '#ffe9a8'; ctx.fill();
  }
  drawWarBalloon(g.px, g.py, 0.66, g.tilt, t, {});
  drawHUD(g);
  pill(34, 640, 640, 52, 'rgba(42,10,46,0.72)');
  text('STEER WASD/MOUSE · SHIFT BOOST · SPACE CANNONS', 354, 667, 24, PAL.cream, 'center', 800);
}
function sceneStorm(g, t) {
  backdrop('storm', t);
  // lightning
  ctx.save();
  ctx.strokeStyle = '#fff7ae'; ctx.lineWidth = 9; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  ctx.shadowColor = '#ffe95e'; ctx.shadowBlur = 26;
  ctx.beginPath();
  let lx = 1010, ly = 60; ctx.moveTo(lx, ly);
  for (const [dx, dy] of [[-46, 92], [34, 20], [-58, 108], [30, 16], [-44, 96]]) { lx += dx; ly += dy; ctx.lineTo(lx, ly); }
  ctx.stroke();
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(962, 196); ctx.lineTo(884, 268); ctx.lineTo(922, 282); ctx.lineTo(852, 352); ctx.stroke();
  ctx.restore();
  drawRing(920, 330, 108, t, true);
  for (let i = 0; i < 6; i++) {
    const a = t * 0.9 + i * TAU / 6;
    drawShard(920 + Math.cos(a) * 168, 330 + Math.sin(a) * 150, 1.05, a + 1.2);
  }
  drawEnemyBalloon(1160, 150, 0.66, t, '#3d1458');
  drawWarBalloon(420, 288, 0.74, -0.16 + Math.sin(t * 2.2) * 0.03, t, {});
  // rain
  ctx.strokeStyle = 'rgba(200,230,255,0.55)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
  seed = 99;
  ctx.beginPath();
  for (let i = 0; i < 130; i++) {
    const rx = rnd() * (W + 200) - 100, ry = rnd() * H;
    ctx.moveTo(rx, ry); ctx.lineTo(rx - 17, ry + 42);
  }
  ctx.stroke();
  drawHUD(g);
  banner('⚡ STORM WALL ⚡', 168, 62, '#ffe95e', 'SHARDS GUARD THE RING — HULL ' + Math.round(g.hull) + '%');
}
function sceneVictory(g, t) {
  backdrop('dawn', t);
  // fireworks
  seed = 31;
  for (let f = 0; f < 6; f++) {
    const fx = 130 + f * 205 + rnd() * 60, fy = 90 + rnd() * 130;
    const cols = ['#d7263d', '#ffc53d', '#0e7c86', '#c2185b', '#ff8c42', '#7b1e5e'];
    ctx.strokeStyle = cols[f % cols.length]; ctx.lineWidth = 5; ctx.lineCap = 'round';
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * TAU + f;
      ctx.beginPath();
      ctx.moveTo(fx + Math.cos(a) * 22, fy + Math.sin(a) * 22);
      ctx.lineTo(fx + Math.cos(a) * 62, fy + Math.sin(a) * 62);
      ctx.stroke();
    }
    ctx.beginPath(); ctx.arc(fx, fy, 9, 0, TAU); ctx.fillStyle = '#fff7d6'; ctx.fill();
  }
  drawRing(1086, 330, 96, t, true);
  drawWarBalloon(520, 300, 0.88, -0.05, t, {});
  // bunting + confetti
  seed = 47;
  const confCols = ['#d7263d', '#ffc53d', '#0e7c86', '#ffe8c9', '#c2185b'];
  for (let i = 0; i < 110; i++) {
    ctx.save();
    ctx.translate(rnd() * W, rnd() * 560);
    ctx.rotate(rnd() * TAU);
    ctx.fillStyle = confCols[i % confCols.length];
    ctx.fillRect(-8, -4, 16, 8);
    ctx.restore();
  }
  banner('★ VICTORY ★', 118, 84, PAL.goldHi, 'ALL 12 RINGS THREADED — SCORE ' + g.score);
  pill(430, 628, 420, 60, PAL.crimson);
  text('ENTER — SAIL AGAIN', 640, 659, 32, '#fff7e0', 'center');
}
function sceneDefeat(g, t) {
  backdrop('storm', t);
  drawWarBalloon(500, 400, 0.8, 0.22, t, {});
  banner('THE DREADNOUGHT FALLS', 150, 58, '#ffb3c8', 'RINGS ' + g.rings + '/12 — SCORE ' + g.score + ' · ENTER TO RETRY');
}

/* ---------------- playable game ---------------- */
const G = {
  mode: 'cover', px: 400, py: 330, vx: 0, vy: 0, tilt: -0.05,
  score: 0, combo: 1, rings: 0, hull: 100, steam: 100,
  ring: null, enemies: [], balls: [], shards: [], parts: [],
  spawnT: 0, fireCd: 0, invuln: 0, time: 0, paused: false, muted: false,
};
const keys = {};
let mouse = null, audio = null;
function beep(freq, dur, type, gain) {
  if (G.muted) return;
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    const o = audio.createOscillator(), gn = audio.createGain();
    o.type = type || 'sine'; o.frequency.value = freq;
    gn.gain.setValueAtTime(gain || 0.08, audio.currentTime);
    gn.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + dur);
    o.connect(gn); gn.connect(audio.destination);
    o.start(); o.stop(audio.currentTime + dur);
  } catch (e) { /* audio is decoration */ }
}
function newRing() {
  G.ring = { x: 1420, y: rr(190, 470), r: 104, storm: G.rings >= 6 && G.rings <= 8 };
  G.shards = G.ring.storm
    ? Array.from({ length: 6 }, (_, i) => ({ a: i * TAU / 6 })) : [];
}
function resetGame() {
  Object.assign(G, {
    mode: 'play', px: 400, py: 330, vx: 0, vy: 0, score: 0, combo: 1,
    rings: 0, hull: 100, steam: 100, enemies: [], balls: [], parts: [],
    spawnT: 2, fireCd: 0, invuln: 0, time: 0, paused: false,
  });
  seed = (Date.now() % 100000) + 11;
  newRing();
}
function burst(x, y, col, n) {
  for (let i = 0; i < n; i++) {
    const a = rnd() * TAU, sp = rr(60, 340);
    G.parts.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 60, life: rr(0.4, 0.95), col, r: rr(3, 8) });
  }
}
function hurt(dmg) {
  if (G.invuln > 0) return;
  G.hull -= dmg; G.combo = 1; G.invuln = 0.9;
  burst(G.px + 120, G.py + 60, '#ff8c42', 22);
  beep(110, 0.28, 'sawtooth', 0.12);
  if (G.hull <= 0) { G.hull = 0; G.mode = 'defeat'; beep(70, 0.9, 'sawtooth', 0.14); }
}
function update(dt) {
  G.time += dt;
  const boost = (keys.ShiftLeft || keys.ShiftRight) && G.steam > 1;
  G.steam = clamp(G.steam + (boost ? -34 : 15) * dt, 0, 100);
  const accel = boost ? 980 : 620;
  if (keys.ArrowLeft || keys.KeyA) G.vx -= accel * dt;
  if (keys.ArrowRight || keys.KeyD) G.vx += accel * dt;
  if (keys.ArrowUp || keys.KeyW) G.vy -= accel * dt;
  if (keys.ArrowDown || keys.KeyS) G.vy += accel * dt;
  if (mouse) {
    G.vx += clamp(mouse.x - G.px, -260, 260) * 3.4 * dt;
    G.vy += clamp(mouse.y - G.py, -260, 260) * 3.4 * dt;
  }
  G.vx *= Math.pow(0.24, dt); G.vy *= Math.pow(0.24, dt);
  G.px = clamp(G.px + G.vx * dt, 210, 900);
  G.py = clamp(G.py + G.vy * dt, 140, 425);
  G.tilt = clamp(-0.05 + G.vy * 0.00045 + G.vx * 0.00012, -0.24, 0.16);
  G.invuln = Math.max(0, G.invuln - dt);
  G.fireCd = Math.max(0, G.fireCd - dt);
  if (keys.Space && G.fireCd === 0) {
    G.fireCd = 0.34;
    G.balls.push({ x: G.px + 240, y: G.py + 96, vx: 760, vy: -190 });
    G.balls.push({ x: G.px + 60, y: G.py + 96, vx: 700, vy: -150 });
    beep(180, 0.16, 'square', 0.07);
  }
  const scroll = boost ? 330 : 215;
  if (G.ring) {
    G.ring.x -= scroll * dt;
    const gondolaX = G.px + 30, gondolaY = G.py + 205;
    const d = Math.hypot(G.ring.x - gondolaX, G.ring.y - gondolaY);
    if (d < G.ring.r * 0.92) {
      G.rings++; G.score += 500 * G.combo; G.combo = Math.min(9, G.combo + 1);
      burst(G.ring.x, G.ring.y, '#ffc53d', 36);
      beep(660 + G.rings * 40, 0.3, 'triangle', 0.11);
      if (G.rings >= 12) { G.mode = 'victory'; G.score += Math.round(G.hull) * 20; }
      else newRing();
    } else if (G.ring.x < -160) {
      G.combo = 1; hurt(6); G.invuln = 0; newRing();
    }
  }
  for (const s of G.shards) {
    s.a += dt * 0.9;
    if (G.ring) {
      const sx = G.ring.x + Math.cos(s.a) * 168, sy = G.ring.y + Math.sin(s.a) * 150;
      if (Math.hypot(sx - (G.px + 30), sy - (G.py + 120)) < 92) hurt(14);
    }
  }
  G.spawnT -= dt;
  if (G.spawnT <= 0) {
    G.spawnT = rr(2.6, 4.4);
    G.enemies.push({ x: 1420, y: rr(150, 460), hp: 2, hue: rnd() < 0.5 ? '#5b1e6e' : '#0e5a66' });
  }
  for (const e of G.enemies) {
    e.x -= (scroll * 0.72 + 40) * dt;
    if (Math.hypot(e.x - G.px, e.y - G.py) < 210) hurt(16);
  }
  G.enemies = G.enemies.filter(e => e.x > -180 && e.hp > 0);
  for (const b of G.balls) {
    b.x += b.vx * dt; b.y += b.vy * dt; b.vy += 300 * dt;
    for (const e of G.enemies) {
      if (Math.hypot(b.x - e.x, b.y - e.y) < 82) {
        b.x = 9999; e.hp--;
        burst(e.x, e.y, '#ffb3c8', 18);
        if (e.hp <= 0) { G.score += 300 * G.combo; burst(e.x, e.y, '#ffc53d', 34); beep(320, 0.3, 'triangle', 0.1); }
      }
    }
  }
  G.balls = G.balls.filter(b => b.x < 1500 && b.y < 780);
  for (const p of G.parts) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 260 * dt; p.life -= dt; }
  G.parts = G.parts.filter(p => p.life > 0);
  G.score += Math.round(dt * (boost ? 26 : 10));
}
function drawParts() {
  for (const p of G.parts) {
    ctx.globalAlpha = clamp(p.life, 0, 1);
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, TAU);
    ctx.fillStyle = p.col; ctx.fill();
  }
  ctx.globalAlpha = 1;
}
function drawLivePlay(t) {
  const stormy = G.ring && G.ring.storm;
  if (stormy) { sceneStormLive(t); return; }
  backdrop('sunset', t);
  if (G.ring) drawRing(G.ring.x, G.ring.y, G.ring.r, t, true);
  for (const e of G.enemies) drawEnemyBalloon(e.x, e.y, 0.72, t, e.hue);
  for (const b of G.balls) {
    ctx.beginPath(); ctx.arc(b.x, b.y, 12, 0, TAU); ctx.fillStyle = '#241420'; ctx.fill();
  }
  if (!(G.invuln > 0 && Math.floor(t * 14) % 2)) drawWarBalloon(G.px, G.py, 0.66, G.tilt, t, {});
  drawParts(); drawHUD(G);
  if (G.paused) banner('PAUSED', 330, 64, PAL.cream, 'P TO RESUME');
}
function sceneStormLive(t) {
  backdrop('storm', t);
  if (G.ring) {
    drawRing(G.ring.x, G.ring.y, G.ring.r, t, true);
    for (const s of G.shards) {
      drawShard(G.ring.x + Math.cos(s.a) * 168, G.ring.y + Math.sin(s.a) * 150, 1.05, s.a + 1.2);
    }
  }
  for (const e of G.enemies) drawEnemyBalloon(e.x, e.y, 0.72, t, e.hue);
  for (const b of G.balls) {
    ctx.beginPath(); ctx.arc(b.x, b.y, 12, 0, TAU); ctx.fillStyle = '#241420'; ctx.fill();
  }
  if (!(G.invuln > 0 && Math.floor(t * 14) % 2)) drawWarBalloon(G.px, G.py, 0.66, G.tilt, t, {});
  ctx.strokeStyle = 'rgba(200,230,255,0.5)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
  ctx.beginPath();
  for (let i = 0; i < 90; i++) {
    const rx = ((i * 149 + t * 620) % 1500) - 110, ry = (i * 83 + t * 900) % H;
    ctx.moveTo(rx, ry); ctx.lineTo(rx - 15, ry + 38);
  }
  ctx.stroke();
  drawParts(); drawHUD(G);
  if (G.paused) banner('PAUSED', 330, 64, PAL.cream, 'P TO RESUME');
}

addEventListener('keydown', e => {
  keys[e.code] = true;
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault();
  if (e.code === 'Enter' && G.mode !== 'play') resetGame();
  if (e.code === 'KeyP' && G.mode === 'play') G.paused = !G.paused;
  if (e.code === 'KeyM') G.muted = !G.muted;
});
addEventListener('keyup', e => { keys[e.code] = false; });
cv.addEventListener('pointermove', e => {
  const r = cv.getBoundingClientRect();
  mouse = { x: (e.clientX - r.left) / r.width * W, y: (e.clientY - r.top) / r.height * H };
});
cv.addEventListener('pointerdown', () => { if (G.mode !== 'play') resetGame(); else keys.Space = true; });
addEventListener('pointerup', () => { keys.Space = false; });

/* Screenshot presets: deterministic frozen scenes for the dossier. */
function shotScene(name) {
  const t = 2.35;
  Object.assign(G, { score: 4250, combo: 4, rings: 5, hull: 82, steam: 64, px: 400, py: 282, tilt: -0.06 });
  G.balls = [{ x: 700, y: 300 }, { x: 612, y: 336 }];
  if (name === 'cover') sceneCover(t);
  else if (name === 'play') scenePlay(G, t);
  else if (name === 'storm') { G.rings = 7; G.hull = 38; G.steam = 46; G.combo = 2; G.score = 6100; sceneStorm(G, t); }
  else if (name === 'victory') { G.rings = 12; G.hull = 64; G.score = 12450; sceneVictory(G, t); }
  else sceneCover(t);
}
if (SHOT) {
  shotScene(SHOT);
} else {
  let last = performance.now();
  const frame = now => {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    const t = now / 1000;
    if (G.mode === 'play' && !G.paused) update(dt);
    if (G.mode === 'cover') sceneCover(t);
    else if (G.mode === 'play') drawLivePlay(t);
    else if (G.mode === 'victory') sceneVictory(G, t);
    else sceneDefeat(G, t);
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
