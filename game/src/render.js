// Canvas drawing for Gobble Run. All art is drawn with canvas paths —
// no images, no fonts loaded from the network (system fonts only).
import { CFG } from './config.js';

// Button rectangles, shared with main.js for click hit-testing.
export const BUTTONS = {
  start: { x: 380, y: 372, w: 200, h: 56 },
  resume: { x: 380, y: 238, w: 200, h: 52 },
  pauseRestart: { x: 380, y: 306, w: 200, h: 52 },
  pauseMenu: { x: 380, y: 374, w: 200, h: 52 },
  again: { x: 320, y: 396, w: 190, h: 52 },
  endMenu: { x: 540, y: 396, w: 150, h: 52 },
  pause: { x: 908, y: 10, w: 42, h: 32 },
  mute: { x: 856, y: 10, w: 42, h: 32 },
};

const CLOUDS = [
  { x: 80, y: 70, s: 1.0 }, { x: 320, y: 110, s: 0.7 }, { x: 560, y: 60, s: 1.2 },
  { x: 820, y: 120, s: 0.8 }, { x: 1040, y: 80, s: 1.0 }, { x: 1280, y: 100, s: 0.7 },
];

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawButton(ctx, rect, label, hover, sub = null) {
  ctx.save();
  ctx.fillStyle = hover ? '#ffb347' : '#e8804f';
  ctx.strokeStyle = '#5b2d18';
  ctx.lineWidth = 3;
  rr(ctx, rect.x, rect.y, rect.w, rect.h, 12);
  ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#2b1608';
  ctx.font = 'bold 20px system-ui, sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(label, rect.x + rect.w / 2, rect.y + rect.h / 2 + (sub ? -8 : 0));
  if (sub) {
    ctx.font = '13px system-ui, sans-serif';
    ctx.fillText(sub, rect.x + rect.w / 2, rect.y + rect.h / 2 + 14);
  }
  ctx.restore();
}

function inRect(p, r) { return p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h; }
export function hoverBtn(mouse, rect) { return inRect(mouse, rect); }

function drawCloud(ctx, x, y, s) {
  ctx.fillStyle = 'rgba(255, 236, 210, 0.85)';
  ctx.beginPath();
  ctx.arc(x, y, 22 * s, 0, Math.PI * 2);
  ctx.arc(x + 24 * s, y - 8 * s, 18 * s, 0, Math.PI * 2);
  ctx.arc(x + 48 * s, y, 20 * s, 0, Math.PI * 2);
  ctx.arc(x + 24 * s, y + 6 * s, 18 * s, 0, Math.PI * 2);
  ctx.fill();
}

function drawBarn(ctx, x, groundY) {
  ctx.save();
  ctx.fillStyle = CFG.COLORS.barn;
  ctx.fillRect(x, groundY - 110, 130, 110);
  ctx.beginPath();
  ctx.moveTo(x - 10, groundY - 110); ctx.lineTo(x + 65, groundY - 165); ctx.lineTo(x + 140, groundY - 110);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#f5e6c8';
  ctx.fillRect(x + 45, groundY - 70, 40, 70);
  ctx.strokeStyle = '#5b2d18'; ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x + 45, groundY - 70); ctx.lineTo(x + 85, groundY); ctx.moveTo(x + 85, groundY - 70); ctx.lineTo(x + 45, groundY);
  ctx.stroke();
  ctx.fillStyle = '#ffd76a';
  ctx.fillRect(x + 18, groundY - 95, 18, 18);
  ctx.restore();
}

function drawTree(ctx, x, groundY, s) {
  ctx.save();
  ctx.fillStyle = '#5b3a22';
  ctx.fillRect(x - 5 * s, groundY - 60 * s, 10 * s, 60 * s);
  ctx.fillStyle = '#c2571f';
  ctx.beginPath();
  ctx.arc(x, groundY - 80 * s, 34 * s, 0, Math.PI * 2);
  ctx.arc(x - 24 * s, groundY - 60 * s, 22 * s, 0, Math.PI * 2);
  ctx.arc(x + 24 * s, groundY - 60 * s, 22 * s, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawBackground(ctx, w, t) {
  const distPx = w.distanceM * CFG.PX_PER_M;
  // Sunset sky.
  const sky = ctx.createLinearGradient(0, 0, 0, CFG.GROUND_Y);
  sky.addColorStop(0, CFG.COLORS.skyTop);
  sky.addColorStop(0.55, CFG.COLORS.skyMid);
  sky.addColorStop(1, CFG.COLORS.skyBot);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, CFG.W, CFG.GROUND_Y + 2);
  // Sun.
  ctx.fillStyle = CFG.COLORS.sun;
  ctx.beginPath(); ctx.arc(810, 96, 42, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255, 215, 106, 0.25)';
  ctx.beginPath(); ctx.arc(810, 96, 62, 0, Math.PI * 2); ctx.fill();
  // Clouds (slow parallax).
  for (const c of CLOUDS) {
    const cx = (((c.x - distPx * 0.06) % 1300) + 1300) % 1300 - 170;
    drawCloud(ctx, cx, c.y, c.s);
  }
  // Far hills.
  ctx.fillStyle = CFG.COLORS.hillFar;
  ctx.beginPath(); ctx.moveTo(0, CFG.GROUND_Y);
  for (let x = 0; x <= CFG.W; x += 40) {
    ctx.lineTo(x, CFG.GROUND_Y - 60 - Math.sin((x + distPx * 0.15) * 0.006) * 34);
  }
  ctx.lineTo(CFG.W, CFG.GROUND_Y); ctx.closePath(); ctx.fill();
  // Barn + trees (mid parallax).
  const barnX = 760 - ((distPx * 0.3) % 1500);
  drawBarn(ctx, barnX, CFG.GROUND_Y);
  drawTree(ctx, 220 - ((distPx * 0.45) % 1200), CFG.GROUND_Y, 1);
  drawTree(ctx, 640 - ((distPx * 0.45 + 500) % 1200), CFG.GROUND_Y, 0.8);
  // Near hill.
  ctx.fillStyle = CFG.COLORS.hillNear;
  ctx.beginPath(); ctx.moveTo(0, CFG.GROUND_Y);
  for (let x = 0; x <= CFG.W; x += 40) {
    ctx.lineTo(x, CFG.GROUND_Y - 18 - Math.sin((x + distPx * 0.4) * 0.01) * 10);
  }
  ctx.lineTo(CFG.W, CFG.GROUND_Y); ctx.closePath(); ctx.fill();
  // Fence line scrolling past.
  ctx.strokeStyle = CFG.COLORS.fence; ctx.lineWidth = 5;
  const off = distPx % 90;
  ctx.beginPath();
  ctx.moveTo(0, CFG.GROUND_Y - 26); ctx.lineTo(CFG.W, CFG.GROUND_Y - 26);
  ctx.moveTo(0, CFG.GROUND_Y - 12); ctx.lineTo(CFG.W, CFG.GROUND_Y - 12);
  ctx.stroke();
  ctx.fillStyle = CFG.COLORS.fence;
  for (let x = -off; x < CFG.W; x += 90) ctx.fillRect(x, CFG.GROUND_Y - 34, 7, 34);
  // Ground.
  ctx.fillStyle = CFG.COLORS.ground;
  ctx.fillRect(0, CFG.GROUND_Y, CFG.W, CFG.H - CFG.GROUND_Y);
  ctx.fillStyle = CFG.COLORS.grass;
  ctx.fillRect(0, CFG.GROUND_Y, CFG.W, 12);
  // Dirt speckles scrolling.
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  for (let i = 0; i < 26; i++) {
    const sx = ((i * 173 - distPx) % CFG.W + CFG.W) % CFG.W;
    ctx.fillRect(sx, CFG.GROUND_Y + 22 + ((i * 37) % 38), 8, 4);
  }
  void t;
}

function drawTurkey(ctx, x, y, phase, ducking, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  const legSwing = Math.sin(phase) * 10;
  // Legs.
  ctx.strokeStyle = '#e8912d'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-8, -14); ctx.lineTo(-8 + legSwing, 0);
  ctx.moveTo(8, -14); ctx.lineTo(8 - legSwing, 0);
  ctx.stroke();
  // Tail feathers (fan).
  const featherCols = ['#b4552d', '#d97b2f', '#8a4b2a', '#e8a13a', '#c23b22'];
  for (let i = 0; i < 5; i++) {
    const a = -0.9 + i * 0.45;
    ctx.save();
    ctx.rotate(a);
    ctx.fillStyle = featherCols[i];
    ctx.beginPath(); ctx.ellipse(-26, -26, 9, 26, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f5e6c8';
    ctx.beginPath(); ctx.ellipse(-26, -44, 4, 8, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  // Body.
  ctx.fillStyle = '#7a4a26';
  ctx.beginPath(); ctx.ellipse(0, -30, 30, ducking ? 20 : 26, 0, 0, Math.PI * 2); ctx.fill();
  // Wing.
  ctx.fillStyle = '#5e3618';
  ctx.beginPath(); ctx.ellipse(-4, -28, 16, 12, -0.3 + Math.sin(phase * 0.5) * 0.08, 0, Math.PI * 2); ctx.fill();
  // Head + neck.
  ctx.fillStyle = '#8a5a33';
  ctx.beginPath(); ctx.ellipse(24, -52, 9, 16, 0.25, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#6b4a2f';
  ctx.beginPath(); ctx.arc(30, -66, 12, 0, Math.PI * 2); ctx.fill();
  // Beak + wattle.
  ctx.fillStyle = '#f5a623';
  ctx.beginPath(); ctx.moveTo(38, -68); ctx.lineTo(52, -63); ctx.lineTo(38, -60); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#d43d2a';
  ctx.beginPath(); ctx.ellipse(34, -56, 4, 7, 0.3, 0, Math.PI * 2); ctx.fill();
  // Eye.
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.arc(33, -70, 4, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#1a1a1a';
  ctx.beginPath(); ctx.arc(34, -70, 2, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function drawFarmer(ctx, x, y, phase) {
  ctx.save();
  ctx.translate(x, y);
  const swing = Math.sin(phase) * 9;
  // Legs (overalls).
  ctx.strokeStyle = '#2f4d8a'; ctx.lineWidth = 7; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-6, -34); ctx.lineTo(-6 + swing, 0);
  ctx.moveTo(6, -34); ctx.lineTo(6 - swing, 0);
  ctx.stroke();
  // Body: red plaid shirt + blue overalls.
  ctx.fillStyle = '#b03a2e';
  rr(ctx, -16, -62, 32, 30, 6); ctx.fill();
  ctx.fillStyle = '#2f4d8a';
  ctx.fillRect(-14, -46, 28, 14);
  ctx.fillStyle = '#f5e6c8';
  ctx.fillRect(-14, -62, 5, 16); ctx.fillRect(9, -62, 5, 16);
  // Reaching arm.
  ctx.strokeStyle = '#b03a2e'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(12, -54); ctx.lineTo(30 - swing * 0.4, -48); ctx.stroke();
  // Head + straw hat.
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath(); ctx.arc(0, -72, 12, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e8c95a';
  ctx.beginPath(); ctx.ellipse(0, -80, 22, 6, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(0, -82, 11, Math.PI, 0); ctx.fill();
  // Moustache.
  ctx.fillStyle = '#5b3a22';
  ctx.fillRect(-8, -68, 16, 3);
  ctx.restore();
}

function drawOven(ctx, x, groundY, t) {
  ctx.save();
  ctx.fillStyle = '#2b2b2e';
  rr(ctx, x, groundY - 96, 72, 96, 6); ctx.fill();
  ctx.fillStyle = '#3d3d42';
  ctx.fillRect(x + 8, groundY - 88, 56, 10);
  // Door with fire glow.
  const flick = 0.7 + Math.sin(t * 9) * 0.3;
  ctx.fillStyle = `rgba(255, ${Math.floor(120 + 60 * flick)}, 30, ${0.75 + 0.25 * flick})`;
  rr(ctx, x + 12, groundY - 66, 48, 44, 4); ctx.fill();
  ctx.strokeStyle = '#111'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(x + 12, groundY - 44); ctx.lineTo(x + 60, groundY - 44); ctx.stroke();
  // Chimney + smoke.
  ctx.fillStyle = '#2b2b2e';
  ctx.fillRect(x + 46, groundY - 122, 16, 28);
  ctx.fillStyle = 'rgba(220,220,220,0.5)';
  ctx.beginPath(); ctx.arc(x + 54 + Math.sin(t * 2) * 4, groundY - 134, 7, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x + 60 + Math.sin(t * 2 + 1) * 5, groundY - 148, 9, 0, Math.PI * 2); ctx.fill();
  // Knobs.
  ctx.fillStyle = '#c0c0c0';
  ctx.beginPath(); ctx.arc(x + 20, groundY - 80, 3, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x + 32, groundY - 80, 3, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function drawKnife(ctx, k, groundY, t) {
  ctx.save();
  const x = k.x;
  if (k.state === 'telegraph') {
    // Danger marker on the ground + wobbling shadow.
    const pulse = 0.5 + Math.sin(t * 14) * 0.3;
    ctx.fillStyle = `rgba(210, 40, 30, ${pulse})`;
    ctx.beginPath(); ctx.ellipse(x + 5, groundY + 4, 26, 7, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 22px system-ui, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('!', x + 5, groundY - 58);
  }
  if (k.state === 'falling' || k.state === 'down' || k.state === 'rising') {
    const y = k.y;
    // Handle + blade.
    ctx.fillStyle = '#5b2d18';
    ctx.fillRect(x - 2, y - 26, 18, 26);
    ctx.fillStyle = '#dfe6ea';
    ctx.beginPath();
    ctx.moveTo(x - 8, y); ctx.lineTo(x + 18, y); ctx.lineTo(x + 10, y + k.bladeH);
    ctx.lineTo(x - 2, y + k.bladeH); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#9aa5ab'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x + 4, y + 6); ctx.lineTo(x + 6, y + k.bladeH - 8); ctx.stroke();
    // Motion lines while falling.
    if (k.state === 'falling') {
      ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 2;
      for (let i = 0; i < 3; i++) {
        ctx.beginPath(); ctx.moveTo(x - 14 + i * 12, y - 30 - i * 8); ctx.lineTo(x - 14 + i * 12, y - 8); ctx.stroke();
      }
    }
  }
  ctx.restore();
}

function drawPickup(ctx, p, t) {
  const y = p.y + Math.sin(p.bob) * 4;
  ctx.save();
  if (p.kind === 'corn') {
    ctx.fillStyle = '#f7c948';
    ctx.beginPath(); ctx.ellipse(p.x, y, 10, 15, 0.4, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#d9a520'; ctx.lineWidth = 1.5;
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath(); ctx.moveTo(p.x - 6 + i * 6, y - 10); ctx.lineTo(p.x - 6 + i * 6, y + 10); ctx.stroke();
    }
    ctx.fillStyle = '#5d8a3c';
    ctx.beginPath(); ctx.moveTo(p.x - 10, y + 8); ctx.lineTo(p.x - 16, y + 20); ctx.lineTo(p.x - 2, y + 14); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(p.x + 10, y + 8); ctx.lineTo(p.x + 16, y + 20); ctx.lineTo(p.x + 2, y + 14); ctx.closePath(); ctx.fill();
  } else if (p.kind === 'feather') {
    const glow = 0.6 + Math.sin(t * 6) * 0.3;
    ctx.fillStyle = `rgba(255, 215, 106, ${glow})`;
    ctx.beginPath(); ctx.arc(p.x, y, 22, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffd76a';
    ctx.beginPath(); ctx.ellipse(p.x, y, 8, 16, 0.5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#b8860b'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(p.x, y - 14); ctx.lineTo(p.x + 6, y + 14); ctx.stroke();
  } else {
    // Feed sack.
    ctx.fillStyle = '#d9c39a';
    rr(ctx, p.x - 15, y - 16, 30, 32, 6); ctx.fill();
    ctx.strokeStyle = '#8a6d3b'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(p.x - 15, y - 4); ctx.lineTo(p.x + 15, y - 4); ctx.stroke();
    ctx.fillStyle = '#8a6d3b';
    ctx.font = 'bold 11px system-ui, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('FEED', p.x, y + 10);
  }
  ctx.restore();
}

function drawHeart(ctx, x, y, filled) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = filled ? '#e63946' : 'rgba(255,255,255,0.25)';
  ctx.strokeStyle = '#5b2d18'; ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 8);
  ctx.bezierCurveTo(-12, -2, -8, -12, 0, -5);
  ctx.bezierCurveTo(8, -12, 12, -2, 0, 8);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.restore();
}

export function drawWorld(ctx, w) {
  drawBackground(ctx, w, w.time);
  // Pickups.
  for (const p of w.pickups) if (!p.taken) drawPickup(ctx, p, w.time);
  // Obstacles.
  for (const o of w.obstacles) {
    if (o.kind === 'fence') {
      ctx.fillStyle = '#6b4a2f';
      ctx.fillRect(o.x, CFG.GROUND_Y - o.h, 6, o.h);
      ctx.fillRect(o.x + o.w - 6, CFG.GROUND_Y - o.h, 6, o.h);
      ctx.fillRect(o.x, CFG.GROUND_Y - o.h, o.w, 7);
      ctx.fillRect(o.x, CFG.GROUND_Y - o.h + 20, o.w, 7);
    } else if (o.kind === 'hay') {
      ctx.fillStyle = '#d9a520';
      ctx.beginPath(); ctx.arc(o.x + o.w / 2, CFG.GROUND_Y - o.h / 2 + 4, o.h / 2 + 2, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#a87c14'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(o.x + o.w / 2, CFG.GROUND_Y - o.h / 2 + 4, o.h / 2 - 8, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.arc(o.x + o.w / 2, CFG.GROUND_Y - o.h / 2 + 4, o.h / 2 - 18, 0, Math.PI * 2); ctx.stroke();
    } else if (o.kind === 'oven') {
      drawOven(ctx, o.x, CFG.GROUND_Y, w.time);
    }
  }
  // Knives.
  for (const k of w.knives) drawKnife(ctx, k, CFG.GROUND_Y, w.time);
  // Particles.
  for (const p of w.particles) {
    ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
    ctx.fillStyle = p.color;
    if (p.kind === 'leaf') {
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.life * 3);
      ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
      ctx.restore();
    } else {
      ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2); ctx.fill();
    }
  }
  ctx.globalAlpha = 1;
  // Farmer chasing from behind.
  const farmerX = CFG.TURKEY_X - 60 - (w.farmerGap / CFG.FARMER_GAP_MAX) * 140;
  if (farmerX > -70) drawFarmer(ctx, farmerX, CFG.GROUND_Y, w.time * 1.15);
  // Turkey (blink while invulnerable).
  const t = w.turkey;
  const blink = w.invuln > 0 && Math.floor(w.time * 12) % 2 === 0;
  if (!blink) drawTurkey(ctx, t.x, t.y, t.onGround ? t.runPhase : t.runPhase, t.ducking);
  // Hit flash.
  if (w.flashes > 0) {
    ctx.fillStyle = 'rgba(200, 30, 20, 0.18)';
    ctx.fillRect(0, 0, CFG.W, CFG.H);
  }
}

export function drawHUD(ctx, w, muted) {
  ctx.save();
  // Top strip.
  ctx.fillStyle = 'rgba(20, 12, 8, 0.55)';
  ctx.fillRect(0, 0, CFG.W, 48);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 20px system-ui, sans-serif';
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillText(`SCORE ${Math.floor(w.score)}`, 16, 25);
  ctx.textAlign = 'center';
  ctx.fillText(`${Math.floor(w.distanceM)} m / ${CFG.ESCAPE_M} m`, CFG.W / 2, 25);
  // Distance progress bar.
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  rr(ctx, CFG.W / 2 - 110, 38, 220, 6, 3); ctx.fill();
  ctx.fillStyle = '#7ec850';
  rr(ctx, CFG.W / 2 - 110, 38, 220 * Math.min(1, w.distanceM / CFG.ESCAPE_M), 6, 3); ctx.fill();
  // Lives.
  for (let i = 0; i < CFG.LIVES; i++) drawHeart(ctx, 700 + i * 30, 24, i < w.lives);
  // Pause + mute buttons.
  ctx.fillStyle = 'rgba(255,255,255,0.2)';
  rr(ctx, BUTTONS.pause.x, BUTTONS.pause.y, BUTTONS.pause.w, BUTTONS.pause.h, 6); ctx.fill();
  rr(ctx, BUTTONS.mute.x, BUTTONS.mute.y, BUTTONS.mute.w, BUTTONS.mute.h, 6); ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 15px system-ui, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('II', BUTTONS.pause.x + 21, BUTTONS.pause.y + 17);
  ctx.fillText(muted ? 'MUTE' : 'SOUND', BUTTONS.mute.x + 21, BUTTONS.mute.y + 17);
  // Farmer proximity bar (bottom-left).
  ctx.fillStyle = 'rgba(20, 12, 8, 0.55)';
  rr(ctx, 12, CFG.H - 40, 250, 28, 8); ctx.fill();
  ctx.fillStyle = '#ffb347';
  ctx.font = 'bold 13px system-ui, sans-serif'; ctx.textAlign = 'left';
  ctx.fillText('FARMER', 22, CFG.H - 25);
  const frac = w.farmerGap / CFG.FARMER_GAP_MAX;
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  rr(ctx, 92, CFG.H - 32, 150, 12, 6); ctx.fill();
  ctx.fillStyle = frac > 0.5 ? '#7ec850' : frac > 0.25 ? '#ffb347' : '#e63946';
  rr(ctx, 92, CFG.H - 32, 150 * frac, 12, 6); ctx.fill();
  ctx.restore();
}

export function drawTitle(ctx, w, best, mouse) {
  drawWorld(ctx, w);
  ctx.fillStyle = 'rgba(20, 10, 30, 0.45)';
  ctx.fillRect(0, 0, CFG.W, CFG.H);
  ctx.save();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd76a';
  ctx.font = 'bold 64px system-ui, sans-serif';
  ctx.shadowColor = '#5b2d18'; ctx.shadowBlur = 0; ctx.shadowOffsetY = 4;
  ctx.fillText('GOBBLE RUN', CFG.W / 2, 118);
  ctx.shadowOffsetY = 0;
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 24px system-ui, sans-serif';
  ctx.fillText('— Thanksgiving Escape —', CFG.W / 2, 156);
  ctx.font = '16px system-ui, sans-serif';
  ctx.fillStyle = '#ffe9c4';
  ctx.fillText('The farmer is coming. Run 1000 m, dodge the oven and the carving knife,', CFG.W / 2, 200);
  ctx.fillText('grab corn to slow him down — and do not become dinner.', CFG.W / 2, 222);
  ctx.font = '15px system-ui, sans-serif';
  ctx.fillStyle = '#fff';
  ctx.fillText('Move / Jump:  Arrow keys or WASD  •  Space to jump  •  Down to duck', CFG.W / 2, 268);
  ctx.fillText('Click a button or press Enter to start  •  P to pause  •  M to mute', CFG.W / 2, 290);
  ctx.fillText('Corn +10  •  Golden feather +50  •  Feed sack pushes the farmer back', CFG.W / 2, 312);
  if (best > 0) {
    ctx.fillStyle = '#ffd76a';
    ctx.font = 'bold 18px system-ui, sans-serif';
    ctx.fillText(`Best score: ${best}`, CFG.W / 2, 348);
  }
  drawButton(ctx, BUTTONS.start, '▶  START RUN', hoverBtn(mouse, BUTTONS.start), 'or press Enter');
  ctx.restore();
}

export function drawPaused(ctx, mouse) {
  ctx.fillStyle = 'rgba(20, 10, 30, 0.6)';
  ctx.fillRect(0, 0, CFG.W, CFG.H);
  ctx.save();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 44px system-ui, sans-serif';
  ctx.fillText('PAUSED', CFG.W / 2, 180);
  ctx.font = '16px system-ui, sans-serif';
  ctx.fillStyle = '#ffe9c4';
  ctx.fillText('The turkey is catching its breath. The farmer is not.', CFG.W / 2, 212);
  drawButton(ctx, BUTTONS.resume, 'RESUME', hoverBtn(mouse, BUTTONS.resume), 'P / Esc');
  drawButton(ctx, BUTTONS.pauseRestart, 'RESTART RUN', hoverBtn(mouse, BUTTONS.pauseRestart));
  drawButton(ctx, BUTTONS.pauseMenu, 'MAIN MENU', hoverBtn(mouse, BUTTONS.pauseMenu));
  ctx.restore();
}

export function drawEnd(ctx, w, best, isNewBest, mouse) {
  drawWorld(ctx, w);
  ctx.fillStyle = w.over === 'escaped' ? 'rgba(10, 40, 20, 0.5)' : 'rgba(40, 10, 10, 0.55)';
  ctx.fillRect(0, 0, CFG.W, CFG.H);
  ctx.save();
  ctx.textAlign = 'center';
  if (w.over === 'escaped') {
    ctx.fillStyle = '#7ec850';
    ctx.font = 'bold 56px system-ui, sans-serif';
    ctx.fillText('ESCAPED!', CFG.W / 2, 150);
    ctx.fillStyle = '#fff';
    ctx.font = '20px system-ui, sans-serif';
    ctx.fillText('You outran the farmer and Thanksgiving dinner is cancelled.', CFG.W / 2, 192);
    ctx.fillText('The turkey lives to gobble another day.', CFG.W / 2, 220);
  } else {
    ctx.fillStyle = '#ff6b5e';
    ctx.font = 'bold 56px system-ui, sans-serif';
    ctx.fillText('CAUGHT!', CFG.W / 2, 150);
    ctx.fillStyle = '#fff';
    ctx.font = '20px system-ui, sans-serif';
    ctx.fillText('The farmer got you. Dinner is served — and you are it.', CFG.W / 2, 192);
    ctx.fillText('Tip: grab corn and feed sacks to slow the farmer down.', CFG.W / 2, 220);
  }
  ctx.fillStyle = '#ffd76a';
  ctx.font = 'bold 26px system-ui, sans-serif';
  ctx.fillText(`Score ${Math.floor(w.score)}   •   Distance ${Math.floor(w.distanceM)} m`, CFG.W / 2, 280);
  ctx.font = '18px system-ui, sans-serif';
  ctx.fillStyle = '#fff';
  ctx.fillText(`Best score: ${best}`, CFG.W / 2, 316);
  if (isNewBest) {
    ctx.fillStyle = '#ffd76a';
    ctx.font = 'bold 20px system-ui, sans-serif';
    ctx.fillText('★ NEW BEST SCORE! ★', CFG.W / 2, 348);
  }
  drawButton(ctx, BUTTONS.again, '↻  PLAY AGAIN', hoverBtn(mouse, BUTTONS.again), 'press R');
  drawButton(ctx, BUTTONS.endMenu, 'MENU', hoverBtn(mouse, BUTTONS.endMenu));
  ctx.restore();
}
