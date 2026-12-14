// Comet Creel rendering: comet sky, lantern dock, reflective water,
// fish shadows, the fight, and every panel. Canvas 2D, no assets.

import { VIEW, HORIZON, DOCK, ROD_TIP, ZONES, SPECIES, RARITY, GEAR } from './config.js';
import { isMuted } from './audio.js';

const W = VIEW.w, H = VIEW.h;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// Deterministic decoration fields (stars, reeds, fireflies).
function scatter(n, seed) {
  let s = seed;
  const out = [];
  for (let i = 0; i < n; i++) {
    s = (s * 1664525 + 1013904223) >>> 0;
    const a = s / 4294967296;
    s = (s * 1664525 + 1013904223) >>> 0;
    out.push([a, s / 4294967296]);
  }
  return out;
}
const STARS = scatter(190, 12345);
const REEDS = scatter(70, 777);
const FLIES = scatter(26, 4242);

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}
function panel(ctx, x, y, w, h, fill = 'rgba(10,16,38,0.88)') {
  rr(ctx, x, y, w, h, 14);
  ctx.fillStyle = fill; ctx.fill();
  ctx.strokeStyle = 'rgba(255,214,140,0.55)'; ctx.lineWidth = 2; ctx.stroke();
}
function text(ctx, str, x, y, size, color = '#f4ead2', align = 'left', weight = '600') {
  ctx.font = `${weight} ${size}px Georgia, 'Times New Roman', serif`;
  ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.fillStyle = color;
  ctx.fillText(str, x, y);
}

export function drawFish(ctx, species, x, y, scale, dir, alpha = 1, shadow = false) {
  const len = species.len * scale;
  const hgt = len * 0.34;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir, 1);
  ctx.globalAlpha = alpha;
  const body = shadow ? 'rgba(6,14,34,0.72)' : species.body;
  const fin = shadow ? 'rgba(6,14,34,0.72)' : species.fin;
  // tail
  ctx.fillStyle = fin;
  ctx.beginPath();
  ctx.moveTo(-len * 0.42, 0);
  ctx.lineTo(-len * 0.68, -hgt * 0.62);
  ctx.lineTo(-len * 0.6, 0);
  ctx.lineTo(-len * 0.68, hgt * 0.62);
  ctx.closePath(); ctx.fill();
  // body
  const grad = ctx.createLinearGradient(0, -hgt / 2, 0, hgt / 2);
  grad.addColorStop(0, body); grad.addColorStop(1, fin);
  ctx.fillStyle = shadow ? body : grad;
  ctx.beginPath();
  ctx.ellipse(0, 0, len * 0.5, hgt * 0.5, 0, 0, Math.PI * 2);
  ctx.fill();
  // dorsal fin
  ctx.fillStyle = fin;
  ctx.beginPath();
  ctx.moveTo(-len * 0.12, -hgt * 0.42);
  ctx.quadraticCurveTo(len * 0.08, -hgt * 0.85, len * 0.24, -hgt * 0.4);
  ctx.closePath(); ctx.fill();
  if (!shadow) {
    if (species.pattern === 'stripes') {
      ctx.strokeStyle = 'rgba(20,24,48,0.4)'; ctx.lineWidth = Math.max(2, len * 0.045);
      for (let i = -1; i <= 2; i++) {
        ctx.beginPath();
        ctx.moveTo(i * len * 0.16, -hgt * 0.42);
        ctx.quadraticCurveTo(i * len * 0.16 + len * 0.05, 0, i * len * 0.16, hgt * 0.42);
        ctx.stroke();
      }
    } else if (species.pattern === 'spots') {
      ctx.fillStyle = 'rgba(255,255,255,0.75)';
      for (const [sx, sy] of [[-0.25, -0.15], [-0.05, 0.18], [0.14, -0.2], [0.28, 0.1], [-0.36, 0.12]]) {
        ctx.beginPath(); ctx.arc(sx * len, sy * hgt, len * 0.045, 0, Math.PI * 2); ctx.fill();
      }
    } else if (species.pattern === 'plates') {
      ctx.strokeStyle = 'rgba(30,36,56,0.55)'; ctx.lineWidth = 2;
      for (let i = 0; i < 5; i++) {
        ctx.beginPath();
        ctx.arc(-len * 0.3 + i * len * 0.15, -hgt * 0.28, len * 0.05, 0, Math.PI * 2);
        ctx.stroke();
      }
    } else if (species.pattern === 'whiskers') {
      ctx.strokeStyle = '#d8e2f0'; ctx.lineWidth = 2;
      for (const s of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(len * 0.46, s * hgt * 0.12);
        ctx.quadraticCurveTo(len * 0.66, s * hgt * 0.3, len * 0.78, s * hgt * 0.55);
        ctx.stroke();
      }
    }
    if (species.pattern === 'glow') {
      ctx.save();
      ctx.shadowColor = species.body; ctx.shadowBlur = 22;
      ctx.fillStyle = '#fff6d8';
      ctx.beginPath(); ctx.arc(len * 0.34, -hgt * 0.62, len * 0.055, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = fin; ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(len * 0.3, -hgt * 0.4);
      ctx.quadraticCurveTo(len * 0.36, -hgt * 0.62, len * 0.34, -hgt * 0.62);
      ctx.stroke();
      ctx.restore();
    }
    // eye + gill
    ctx.fillStyle = '#10162e';
    ctx.beginPath(); ctx.arc(len * 0.34, -hgt * 0.12, Math.max(2.4, len * 0.035), 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(len * 0.355, -hgt * 0.16, Math.max(1, len * 0.014), 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(16,22,46,0.45)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(len * 0.22, 0, hgt * 0.34, -1.1, 1.1); ctx.stroke();
  }
  ctx.restore();
}

function drawSky(ctx, world, t) {
  const dawnMix = world.screen === 'title' ? 0 : clamp(1 - world.timeLeft / 60, 0, 1) * 0.55;
  const sky = ctx.createLinearGradient(0, 0, 0, HORIZON);
  sky.addColorStop(0, '#070d2b');
  sky.addColorStop(0.55, '#14265c');
  sky.addColorStop(1, dawnMix > 0 ? '#7a4a6e' : '#274a7d');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, HORIZON);
  for (let i = 0; i < STARS.length; i++) {
    const [a, b] = STARS[i];
    const tw = 0.45 + 0.55 * Math.abs(Math.sin(t * 1.4 + i));
    ctx.globalAlpha = tw * (1 - dawnMix);
    ctx.fillStyle = i % 9 === 0 ? '#ffe9b0' : '#dfe9ff';
    const r = i % 11 === 0 ? 2.1 : 1.25;
    ctx.beginPath(); ctx.arc(a * W, b * (HORIZON - 40), r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  // The comet, with a long tail.
  const cx = 884 + Math.sin(t * 0.05) * 12, cy = 92;
  const tail = ctx.createLinearGradient(cx, cy, cx - 360, cy - 96);
  tail.addColorStop(0, 'rgba(190,240,255,0.9)');
  tail.addColorStop(1, 'rgba(120,180,255,0)');
  ctx.strokeStyle = tail; ctx.lineCap = 'round';
  for (const [wdt, off] of [[13, 0], [6, 9], [4, -8]]) {
    ctx.lineWidth = wdt;
    ctx.beginPath();
    ctx.moveTo(cx, cy + off * 0.4);
    ctx.quadraticCurveTo(cx - 190, cy - 52 + off, cx - 370, cy - 98 + off * 1.6);
    ctx.stroke();
  }
  ctx.save();
  ctx.shadowColor = '#bfeaff'; ctx.shadowBlur = 34;
  ctx.fillStyle = '#f2fbff';
  ctx.beginPath(); ctx.arc(cx, cy, 13, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  // Moon
  ctx.save();
  ctx.shadowColor = '#ffeec2'; ctx.shadowBlur = 26;
  ctx.fillStyle = '#f7ead0';
  ctx.beginPath(); ctx.arc(512, 82, 27, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  ctx.fillStyle = 'rgba(190,170,140,0.5)';
  for (const [mx, my, mr] of [[502, 72, 6], [524, 90, 4.5], [510, 96, 3.5]]) {
    ctx.beginPath(); ctx.arc(mx, my, mr, 0, Math.PI * 2); ctx.fill();
  }
  // Far hills
  ctx.fillStyle = '#10204a';
  ctx.beginPath();
  ctx.moveTo(0, HORIZON);
  for (const [x, y] of [[0, 286], [180, 246], [360, 282], [560, 238], [760, 276], [950, 244], [1140, 280], [1280, 252], [1280, HORIZON]]) ctx.lineTo(x, y);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#0b183c';
  ctx.beginPath();
  ctx.moveTo(0, HORIZON);
  for (const [x, y] of [[0, 306], [260, 278], [520, 304], [820, 274], [1080, 302], [1280, 284], [1280, HORIZON]]) ctx.lineTo(x, y);
  ctx.closePath(); ctx.fill();
}

function drawWater(ctx, world, t) {
  const water = ctx.createLinearGradient(0, HORIZON, 0, H);
  water.addColorStop(0, '#1d4a7d');
  water.addColorStop(0.35, '#143a68');
  water.addColorStop(1, '#081a3d');
  ctx.fillStyle = water;
  ctx.fillRect(0, HORIZON, W, H - HORIZON);
  // Zone tints + labels
  for (const z of ZONES) {
    ctx.fillStyle = z.color + '22';
    ctx.fillRect(z.x0, HORIZON, z.x1 - z.x0, H - HORIZON);
  }
  // Moon + comet reflections
  for (let i = 0; i < 46; i++) {
    const y = HORIZON + 10 + i * 8.4;
    const wob = Math.sin(t * 1.7 + i * 1.3) * (4 + i * 0.35);
    ctx.globalAlpha = 0.34 - i * 0.005;
    ctx.fillStyle = '#ffeec2';
    ctx.fillRect(512 - 26 + wob, y, 52 - i * 0.5, 2.4);
    ctx.fillStyle = '#aee6ff';
    ctx.fillRect(884 - 40 - wob * 1.4, y, 80 - i * 0.8, 2.2);
  }
  ctx.globalAlpha = 1;
  // Surface sparkles
  ctx.strokeStyle = 'rgba(180,220,255,0.35)';
  ctx.lineWidth = 1.6;
  for (let i = 0; i < 60; i++) {
    const [a, b] = STARS[(i * 3) % STARS.length];
    const x = a * W + Math.sin(t * 0.9 + i) * 9;
    const y = HORIZON + 14 + b * 330;
    const len = 12 + b * 30;
    ctx.globalAlpha = 0.12 + 0.2 * Math.abs(Math.sin(t + i * 2.1));
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + len, y); ctx.stroke();
  }
  ctx.globalAlpha = 1;
  // Reeds in the middle zone
  ctx.strokeStyle = '#1e5c46'; ctx.lineWidth = 3; ctx.lineCap = 'round';
  for (let i = 0; i < REEDS.length; i++) {
    const [a, b] = REEDS[i];
    const x = 618 + a * 276;
    const baseY = HORIZON + 120 + b * 250;
    const hgt = 66 + b * 90;
    const sway = Math.sin(t * 1.1 + i) * (world.weather.id === 'breeze' ? 9 : 4);
    ctx.globalAlpha = 0.55 + b * 0.4;
    ctx.beginPath();
    ctx.moveTo(x, baseY);
    ctx.quadraticCurveTo(x + sway * 0.4, baseY - hgt * 0.6, x + sway, baseY - hgt);
    ctx.stroke();
    if (i % 4 === 0) {
      ctx.fillStyle = '#6e4a2f';
      ctx.beginPath(); ctx.ellipse(x + sway, baseY - hgt - 8, 4.5, 13, sway * 0.01, 0, Math.PI * 2); ctx.fill();
    }
  }
  ctx.globalAlpha = 1;
  // Zone labels
  for (const z of ZONES) {
    text(ctx, z.name.toUpperCase(), (z.x0 + z.x1) / 2, HORIZON + 20, 15, 'rgba(220,235,255,0.55)', 'center', '700');
  }
}

function drawDock(ctx, world, t) {
  // Posts + planks
  ctx.fillStyle = '#3a2a1e';
  for (const px of [46, 150, 254, 348]) ctx.fillRect(px, 414, 15, 190);
  ctx.fillStyle = '#5a4030';
  ctx.fillRect(8, 398, 392, 17);
  ctx.fillStyle = '#6e5040';
  for (let i = 0; i < 9; i++) ctx.fillRect(14 + i * 43, 398, 38, 6);
  ctx.strokeStyle = 'rgba(30,20,12,0.6)'; ctx.lineWidth = 2;
  ctx.strokeRect(8, 398, 392, 17);
  // Creel basket + bucket
  ctx.fillStyle = '#8a6a3c';
  ctx.beginPath();
  ctx.moveTo(96, 398); ctx.lineTo(104, 356); ctx.lineTo(152, 356); ctx.lineTo(160, 398);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#5f4726';
  for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(100, 366 + i * 9); ctx.lineTo(156, 366 + i * 9); ctx.stroke(); }
  text(ctx, 'CREEL', 128, 382, 13, '#ffe9b0', 'center', '700');
  // Lantern on a post
  ctx.fillStyle = '#2c1f16';
  ctx.fillRect(356, 300, 8, 100);
  const flicker = 0.9 + Math.sin(t * 9) * 0.06 + Math.sin(t * 23) * 0.04;
  const glow = ctx.createRadialGradient(360, 288, 4, 360, 288, 190 * flicker);
  glow.addColorStop(0, 'rgba(255,196,92,0.55)');
  glow.addColorStop(1, 'rgba(255,196,92,0)');
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(360, 288, 190 * flicker, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#1c2438';
  rr(ctx, 344, 262, 32, 46, 6); ctx.fill();
  ctx.strokeStyle = '#c9a84c'; ctx.lineWidth = 2.5; ctx.stroke();
  ctx.save();
  ctx.shadowColor = '#ffc45c'; ctx.shadowBlur = 26;
  ctx.fillStyle = '#ffd98a';
  ctx.beginPath(); ctx.ellipse(360, 286, 8, 13 * flicker, 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  ctx.fillStyle = '#1c2438';
  ctx.beginPath(); ctx.moveTo(338, 264); ctx.lineTo(382, 264); ctx.lineTo(360, 246); ctx.closePath(); ctx.fill();

  // Fisher silhouette
  const fx = DOCK.x, fy = DOCK.y;
  const lean = world.phase === 'fight' ? -7 : world.phase === 'charging' ? 4 : 0;
  ctx.strokeStyle = '#141c36'; ctx.lineCap = 'round';
  ctx.lineWidth = 13;
  ctx.beginPath(); ctx.moveTo(fx - 4, fy - 6); ctx.lineTo(fx - 14, fy - 58); ctx.stroke(); // back leg
  ctx.beginPath(); ctx.moveTo(fx + 8, fy - 6); ctx.lineTo(fx + 2, fy - 58); ctx.stroke();  // front leg
  ctx.lineWidth = 17;
  ctx.beginPath(); ctx.moveTo(fx - 6, fy - 56); ctx.lineTo(fx + 4 + lean, fy - 112); ctx.stroke(); // torso
  ctx.fillStyle = '#1d2a52';
  ctx.beginPath(); ctx.arc(fx + 8 + lean, fy - 128, 15, 0, Math.PI * 2); ctx.fill(); // head
  ctx.fillStyle = '#c9a84c'; // hat
  ctx.beginPath(); ctx.ellipse(fx + 8 + lean, fy - 140, 27, 7, -0.08, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(fx + 8 + lean, fy - 146, 15, 9, 0, Math.PI, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#141c36'; ctx.lineWidth = 10;
  ctx.beginPath(); ctx.moveTo(fx + 2 + lean, fy - 104); ctx.lineTo(fx + 38, fy - 82); ctx.stroke(); // arm
  // Rod, bent by phase
  const bend = world.phase === 'fight' ? (world.hooked ? world.hooked.tension * 46 : 20)
    : world.phase === 'charging' ? -world.power * 0.22 : 6;
  ctx.strokeStyle = '#7a5a34'; ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.moveTo(fx + 30, fy - 76);
  ctx.quadraticCurveTo(fx + 74, fy - 128 + bend * 0.4, ROD_TIP.x, ROD_TIP.y + bend);
  ctx.stroke();
  return { tipX: ROD_TIP.x, tipY: ROD_TIP.y + bend };
}

function drawLineAndLure(ctx, world, tip, t) {
  const l = world.lure;
  if (world.phase === 'aim' || world.phase === 'charging') {
    // Aim arc preview
    ctx.save();
    ctx.setLineDash([3, 9]);
    ctx.strokeStyle = 'rgba(255,233,176,0.5)'; ctx.lineWidth = 2.5;
    const speed = (330 + (world.phase === 'charging' ? world.power : 55) * 6.4) * world.gearStat('rod', 'power');
    let x = tip.tipX, y = tip.tipY;
    let vx = Math.cos(world.angle) * speed, vy = Math.sin(world.angle) * speed;
    ctx.beginPath(); ctx.moveTo(x, y);
    for (let i = 0; i < 42; i++) {
      vy += 620 * 0.045; x += vx * 0.045; y += vy * 0.045;
      if (y > HORIZON + 34) break;
      ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.restore();
    // dangling lure
    ctx.strokeStyle = 'rgba(240,248,255,0.85)'; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.moveTo(tip.tipX, tip.tipY);
    ctx.lineTo(tip.tipX + Math.sin(t * 2) * 5, tip.tipY + 44); ctx.stroke();
    drawLure(ctx, tip.tipX + Math.sin(t * 2) * 5, tip.tipY + 50, t);
    return;
  }
  if (world.phase === 'fight' && world.hooked) {
    const h = world.hooked;
    ctx.strokeStyle = h.tension > 0.8 ? '#ff8a7a' : 'rgba(240,248,255,0.92)';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(tip.tipX, tip.tipY);
    ctx.quadraticCurveTo((tip.tipX + h.x) / 2, Math.min(tip.tipY, h.y) - 30 + h.tension * 44, h.x, h.y - 14);
    ctx.stroke();
    drawFish(ctx, h.species, h.x, h.y, 1.05, -1, 0.96);
    drawLure(ctx, h.x - h.species.len * 0.52, h.y - 12, t);
    return;
  }
  if (!l) return;
  ctx.strokeStyle = 'rgba(240,248,255,0.9)'; ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(tip.tipX, tip.tipY);
  if (world.phase === 'flying') ctx.lineTo(l.x, l.y);
  else ctx.quadraticCurveTo((tip.tipX + l.x) / 2, Math.min(tip.tipY, l.y) - 46, l.x, l.y);
  ctx.stroke();
  drawLure(ctx, l.x, l.y, t);
  if (world.phase === 'bite') {
    const pulse = 1 + Math.sin(t * 18) * 0.18;
    ctx.save();
    ctx.translate(l.x, l.y - 58); ctx.scale(pulse, pulse);
    ctx.fillStyle = '#ffb03c';
    ctx.beginPath(); ctx.arc(0, 0, 25, 0, Math.PI * 2); ctx.fill();
    text(ctx, '!', 0, 1, 34, '#3a2408', 'center', '900');
    ctx.restore();
    text(ctx, 'STRIKE!', l.x, l.y - 102, 27, '#ffd76a', 'center', '900');
  }
}

function drawLure(ctx, x, y, t) {
  ctx.save();
  ctx.shadowColor = '#ffe9a0'; ctx.shadowBlur = 14;
  ctx.fillStyle = '#ffd76a';
  ctx.beginPath(); ctx.ellipse(x, y, 7, 4.6, 0.5 + Math.sin(t * 4) * 0.2, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  ctx.strokeStyle = '#dfe9ff'; ctx.lineWidth = 1.8;
  ctx.beginPath(); ctx.arc(x + 3, y + 6, 4.5, 0.4, 2.6); ctx.stroke();
}

function meter(ctx, x, y, w, h, frac, color, label) {
  rr(ctx, x, y, w, h, h / 2);
  ctx.fillStyle = 'rgba(8,14,34,0.8)'; ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 1.5; ctx.stroke();
  if (frac > 0) {
    rr(ctx, x + 2, y + 2, Math.max(4, (w - 4) * clamp(frac, 0, 1)), h - 4, (h - 4) / 2);
    ctx.fillStyle = color; ctx.fill();
  }
  if (label) text(ctx, label, x + w / 2, y + h / 2 + 0.5, 14, '#ffffff', 'center', '800');
}

function drawHud(ctx, world, t) {
  panel(ctx, 18, 16, 430, 86);
  // coin
  ctx.fillStyle = '#ffd76a';
  ctx.beginPath(); ctx.arc(48, 44, 13, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#c9962e'; ctx.lineWidth = 2.5; ctx.stroke();
  text(ctx, '¢', 48, 45, 17, '#8a6414', 'center', '900');
  text(ctx, `${world.coins}`, 70, 44, 27, '#ffe9b0', 'left', '800');
  text(ctx, `Quota ${world.earned} / ${world.quota}`, 150, 44, 19, '#dfe9ff');
  meter(ctx, 34, 72, 396, 15, world.earned / world.quota, world.quotaMet() ? '#6fe08a' : '#ffb03c');
  // clock + weather
  panel(ctx, 972, 16, 290, 86);
  const mins = Math.floor(world.timeLeft / 60);
  const secs = Math.floor(world.timeLeft % 60);
  text(ctx, `🌙 ${mins}:${String(secs).padStart(2, '0')} to dawn`, 1117, 42, 22, '#dfe9ff', 'center', '800');
  text(ctx, `${world.weather.id === 'rain' ? '🌧' : world.weather.id === 'breeze' ? '🍃' : '✨'} ${world.weather.name} · ${world.catches} caught · ${world.speciesFound()}/${SPECIES.length} species`, 1117, 74, 16.5, '#a9bde0', 'center');
  // gear line
  const gearNames = GEAR.map((g) => g.levels[world.gear[g.id]].name).join('  ·  ');
  text(ctx, gearNames, 640, 34, 16, 'rgba(223,233,255,0.75)', 'center');
  if (isMuted()) text(ctx, 'muted (M)', 640, 58, 14, 'rgba(223,233,255,0.5)', 'center');

  if (world.screen === 'playing' && world.messageT > 0 && world.message) {
    ctx.globalAlpha = clamp(world.messageT, 0, 1);
    panel(ctx, 340, 640, 600, 46, 'rgba(10,16,38,0.78)');
    text(ctx, world.message, 640, 663, 19, '#ffe9b0', 'center', '700');
    ctx.globalAlpha = 1;
  }
  text(ctx, 'SPACE/click cast+strike · R reel · J jig · B shop · L log · P pause', 640, 706, 14.5, 'rgba(200,216,245,0.55)', 'center');

  if (world.phase === 'charging') {
    panel(ctx, 470, 548, 340, 74);
    text(ctx, 'CAST POWER', 640, 568, 16, '#dfe9ff', 'center', '800');
    const c = world.power > 82 ? '#ff8a5c' : world.power > 55 ? '#ffd76a' : '#6fe08a';
    meter(ctx, 492, 586, 296, 20, world.power / 100, c, `${Math.round(world.power)}%`);
  }
  if (world.phase === 'fight' && world.hooked) {
    const h = world.hooked;
    panel(ctx, 420, 516, 440, 106);
    text(ctx, `${h.species.name} · ${h.kg.toFixed(2)} kg · ${Math.max(0, Math.round(h.dist / 10))} m out`, 640, 540, 19, '#ffe9b0', 'center', '800');
    const c = h.tension > 0.8 ? '#ff5c4c' : h.tension > 0.55 ? '#ffb03c' : '#6fe08a';
    meter(ctx, 446, 560, 388, 22, h.tension, c, h.running > 0 ? 'IT RUNS — EASE OFF!' : 'LINE TENSION');
    text(ctx, h.slack > 0.4 ? '⚠ Too slack — it will shake free!' : 'Hold R to reel · release to ease', 640, 602, 16, h.slack > 0.4 ? '#ff8a7a' : '#a9bde0', 'center');
  }
  if (world.phase === 'waiting') {
    const keen = Math.max(0, ...world.fish.map((f) => f.interest));
    if (keen > 0.08) {
      panel(ctx, 520, 556, 240, 58);
      text(ctx, 'INTEREST', 640, 574, 14, '#dfe9ff', 'center', '800');
      meter(ctx, 540, 588, 200, 15, keen, '#5ab8ff');
    }
  }
}

function drawTitle(ctx, world, t) {
  panel(ctx, 330, 92, 620, 500, 'rgba(8,13,34,0.86)');
  text(ctx, '☄ COMET CREEL ☄', 640, 158, 56, '#ffd76a', 'center', '900');
  text(ctx, 'Night fishing from a lantern dock, under a comet sky.', 640, 202, 20, '#dfe9ff', 'center');
  const lines = [
    '🎣  Aim with the mouse. HOLD Space / click to charge, release to cast.',
    '🌊  Shallows, Reed Beds and the deep Comet Channel hold different fish.',
    '🐟  Reel slowly (R) or jig (J) to tempt shadows. Strike the bite fast!',
    '🧵  Fight: reel to gain line, ease off when it runs — snap or slack loses it.',
    '🪙  Sell catches, upgrade rod / line / lure (B), fill the log (L).',
    `🌙  Earn ${world.quota} coins before dawn. Weather shifts the bite.`,
  ];
  lines.forEach((line, i) => text(ctx, line, 640, 252 + i * 38, 18.5, '#c8d8f5', 'center'));
  const pulse = 0.75 + Math.sin(t * 3.2) * 0.25;
  ctx.globalAlpha = pulse;
  text(ctx, 'Press ENTER or click to start the night', 640, 512, 24, '#6fe08a', 'center', '900');
  ctx.globalAlpha = 1;
  text(ctx, '14 species · 3 waters · 1 comet', 640, 552, 16, '#8fa5cc', 'center');
}

function drawCaught(ctx, world, t) {
  const c = world.lastCatch;
  if (!c) return;
  panel(ctx, 390, 150, 500, 400);
  text(ctx, c.isNew ? '★ NEW SPECIES! ★' : 'CAUGHT!', 640, 196, 34, '#ffd76a', 'center', '900');
  // water splash disc behind fish
  ctx.fillStyle = 'rgba(46,127,134,0.35)';
  ctx.beginPath(); ctx.ellipse(640, 318, 190, 74, 0, 0, Math.PI * 2); ctx.fill();
  drawFish(ctx, c.species, 640, 312 + Math.sin(t * 3) * 5, 1.9, 1);
  text(ctx, c.species.name, 640, 424, 32, '#ffffff', 'center', '900');
  text(ctx, RARITY[c.species.rarity].name, 640, 456, 19, RARITY[c.species.rarity].color, 'center', '800');
  text(ctx, `${c.kg.toFixed(2)} kg   ·   sold for ${c.value} coins`, 640, 490, 22, '#ffe9b0', 'center', '800');
  text(ctx, `Creel total: ${world.catches} fish · ${world.earned} / ${world.quota} quota coins`, 640, 514, 17, '#a9bde0', 'center');
  ctx.globalAlpha = 0.75 + Math.sin(t * 3.2) * 0.25;
  text(ctx, 'ENTER / click — cast again', 640, 540, 18, '#6fe08a', 'center', '800');
  ctx.globalAlpha = 1;
}

export const shopBoxes = [];
function drawShop(ctx, world) {
  panel(ctx, 300, 96, 680, 512);
  text(ctx, '🛒  LANTERN SHOP', 640, 142, 36, '#ffd76a', 'center', '900');
  text(ctx, `You have ${world.coins} coins · tonight you have earned ${world.earned}`, 640, 180, 19, '#dfe9ff', 'center');
  shopBoxes.length = 0;
  GEAR.forEach((track, row) => {
    const y = 224 + row * 112;
    const level = world.gear[track.id];
    const cur = track.levels[level];
    const next = track.levels[level + 1];
    text(ctx, track.name.toUpperCase(), 348, y, 17, '#8fa5cc', 'left', '800');
    text(ctx, cur.name, 348, y + 30, 24, '#ffffff', 'left', '800');
    // level pips
    for (let i = 0; i < track.levels.length; i++) {
      ctx.fillStyle = i <= level ? '#ffd76a' : 'rgba(255,255,255,0.18)';
      ctx.beginPath(); ctx.arc(352 + i * 22, y + 58, 7, 0, Math.PI * 2); ctx.fill();
    }
    const bx = 716, by = y - 6, bw = 228, bh = 76;
    shopBoxes.push({ x: bx, y: by, w: bw, h: bh, track: track.id });
    rr(ctx, bx, by, bw, bh, 12);
    ctx.fillStyle = next ? (world.coins >= next.cost ? 'rgba(46,127,80,0.85)' : 'rgba(70,60,60,0.85)') : 'rgba(40,50,80,0.85)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,214,140,0.6)'; ctx.lineWidth = 2; ctx.stroke();
    if (next) {
      text(ctx, `⬆ ${next.name}`, bx + bw / 2, by + 24, 18, '#ffffff', 'center', '800');
      text(ctx, `${next.cost} coins  [${row + 1}]`, bx + bw / 2, by + 52, 17, '#ffe9b0', 'center', '700');
    } else {
      text(ctx, '★ MAXED ★', bx + bw / 2, by + 38, 20, '#ffd76a', 'center', '900');
    }
  });
  text(ctx, 'Click a card or press 1 / 2 / 3 · B or ESC to return to the dock', 640, 578, 17, '#a9bde0', 'center');
}

function drawJournal(ctx, world) {
  panel(ctx, 250, 74, 780, 560);
  text(ctx, '📖  CATCH LOG', 640, 118, 34, '#ffd76a', 'center', '900');
  text(ctx, `Tonight: ${world.catches} fish sold for ${world.earned} coins · quota ${world.quota} · species ${world.speciesFound()}/${SPECIES.length}`, 640, 152, 18, '#dfe9ff', 'center');
  SPECIES.forEach((s, i) => {
    const col = i % 2, row = Math.floor(i / 2);
    const x = 292 + col * 384, y = 196 + row * 56;
    const j = world.journal[s.id];
    if (j) {
      drawFish(ctx, s, x + 44, y, 0.62, 1);
      text(ctx, s.name, x + 104, y - 11, 18, '#ffffff', 'left', '800');
      text(ctx, `×${j.count} · best ${j.bestKg.toFixed(2)} kg · ${j.totalValue} coins`, x + 104, y + 14, 15, RARITY[s.rarity].color, 'left');
    } else {
      drawFish(ctx, s, x + 44, y, 0.62, 1, 0.5, true);
      text(ctx, '??? — not yet caught', x + 104, y - 11, 18, '#7286ab', 'left', '800');
      text(ctx, `${RARITY[s.rarity].name} · ${s.zone === 'deep' ? 'Comet Channel' : s.zone === 'reeds' ? 'Reed Beds' : 'Lantern Shallows'}`, x + 104, y + 14, 15, '#5c6f96', 'left');
    }
  });
  text(ctx, 'L or ESC to return to the dock', 640, 606, 17, '#a9bde0', 'center');
}

function drawDawn(ctx, world, t) {
  panel(ctx, 340, 120, 600, 470);
  const met = world.quotaMet();
  text(ctx, '🌅 DAWN', 640, 182, 48, '#ffd76a', 'center', '900');
  text(ctx, met ? 'Quota filled — the creel is heavy and the comet fades.' : 'The comet fades. The quota slipped away tonight.', 640, 232, 20, '#dfe9ff', 'center');
  const rows = [
    ['Fish caught', `${world.catches}`],
    ['Coins earned', `${world.earned} / ${world.quota}`],
    ['Species found', `${world.speciesFound()} / ${SPECIES.length}`],
    ['Best catch', world.bestCatch ? `${world.bestCatch.species.name} · ${world.bestCatch.kg.toFixed(2)} kg · ${world.bestCatch.value} coins` : '—'],
    ['Coins in pocket', `${world.coins}`],
  ];
  rows.forEach(([k, v], i) => {
    text(ctx, k, 440, 292 + i * 44, 20, '#8fa5cc', 'left', '700');
    text(ctx, v, 850, 292 + i * 44, 20, '#ffffff', 'right', '800');
  });
  if (world.bestCatch) drawFish(ctx, world.bestCatch.species, 640, 292 + rows.length * 44 - 6, 1.15, 1);
  ctx.globalAlpha = 0.75 + Math.sin(t * 3.2) * 0.25;
  text(ctx, 'ENTER — fish another night', 640, 556, 21, '#6fe08a', 'center', '900');
  ctx.globalAlpha = 1;
}

export function render(ctx, world, t) {
  ctx.clearRect(0, 0, W, H);
  drawSky(ctx, world, t);
  drawWater(ctx, world, t);
  // Fish shadows under the surface
  for (const f of world.fish) {
    const bob = Math.sin(f.phase) * 4;
    drawFish(ctx, f.species, f.x, f.y + bob, 0.92, f.dir, f.state === 'approach' ? 0.95 : 0.8, f.state !== 'approach');
    if (f.state === 'approach' && f.species.pattern === 'glow') {
      ctx.save();
      ctx.shadowColor = f.species.body; ctx.shadowBlur = 18;
      ctx.fillStyle = 'rgba(255,246,216,0.9)';
      ctx.beginPath(); ctx.arc(f.x + f.dir * f.species.len * 0.3, f.y + bob - 26, 4, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
  }
  // Ripples + splashes
  for (const r of world.ripples) {
    ctx.globalAlpha = clamp(r.a, 0, 1) * 0.8;
    ctx.strokeStyle = '#cfeaff'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(r.x, r.y, r.r, r.r * 0.32, 0, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#e8f6ff';
  for (const s of world.splashes) {
    ctx.globalAlpha = 1 - s.t / 0.65;
    ctx.beginPath(); ctx.arc(s.x, s.y, 2.6, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;

  const tip = drawDock(ctx, world, t);
  if (world.screen === 'playing' || world.screen === 'paused' || world.screen === 'title') drawLineAndLure(ctx, world, tip, t);

  // Fireflies near the reeds
  for (let i = 0; i < FLIES.length; i++) {
    const [a, b] = FLIES[i];
    const x = 560 + a * 620 + Math.sin(t * 0.7 + i * 2.4) * 26;
    const y = 330 + b * 190 + Math.cos(t * 0.9 + i * 1.7) * 16;
    ctx.globalAlpha = 0.25 + 0.65 * Math.abs(Math.sin(t * 1.6 + i * 2.9));
    ctx.fillStyle = '#ffe98a';
    ctx.beginPath(); ctx.arc(x, y, 2.4, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;

  if (world.weather.id === 'rain' && world.screen !== 'title') {
    ctx.strokeStyle = 'rgba(190,220,255,0.4)'; ctx.lineWidth = 1.6;
    for (let i = 0; i < 90; i++) {
      const [a, b] = STARS[(i * 2) % STARS.length];
      const x = (a * W + t * 130) % W;
      const y = (b * H + t * 520) % H;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 5, y + 17); ctx.stroke();
    }
  }

  if (world.screen === 'title') drawTitle(ctx, world, t);
  else {
    drawHud(ctx, world, t);
    if (world.screen === 'paused') {
      panel(ctx, 470, 270, 340, 170);
      text(ctx, '⏸ PAUSED', 640, 330, 36, '#ffd76a', 'center', '900');
      text(ctx, 'P / ESC to resume · R restart night', 640, 386, 17, '#dfe9ff', 'center');
    } else if (world.screen === 'shop') drawShop(ctx, world);
    else if (world.screen === 'journal') drawJournal(ctx, world);
    else if (world.screen === 'caught') drawCaught(ctx, world, t);
    else if (world.screen === 'dawn') drawDawn(ctx, world, t);
  }
}
