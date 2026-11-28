// Gobble Run world: turkey physics, farmer chase, obstacles, pickups,
// the falling carving knife, particles and scoring. Pure state + step().
import { CFG, OBSTACLES, PICKUPS } from './config.js';

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

export function createWorld(seed = (Date.now() % 2147483647)) {
  const rand = mulberry32(seed);
  return {
    rand,
    seed,
    time: 0,
    distanceM: 0,
    score: 0,
    lives: CFG.LIVES,
    farmerGap: CFG.FARMER_GAP_START,
    speed: CFG.BASE_SPEED,
    turkey: { x: CFG.TURKEY_X, y: CFG.GROUND_Y, vy: 0, onGround: true, ducking: false, runPhase: 0 },
    obstacles: [], // {kind, x, w, h, passed}
    knives: [], // {x, y, state:'telegraph'|'falling'|'down'|'rising', t, bladeH}
    pickups: [], // {kind, x, y, taken, bob}
    particles: [], // {x, y, vx, vy, life, maxLife, color, size, kind}
    spawnIn: 420, // px of travel until next spawn
    leafIn: 0.4,
    dustIn: 0,
    invuln: 0,
    over: null, // 'caught' | 'escaped'
    events: [], // drained by main each frame: 'jump' 'land' 'pickup' 'feather' 'feed' 'hit' 'caught' 'escaped'
    flashes: 0,
  };
}

function addParticles(w, x, y, n, color, kind = 'dot') {
  for (let i = 0; i < n; i++) {
    w.particles.push({
      x, y,
      vx: (w.rand() - 0.5) * 260,
      vy: -w.rand() * 220 - 40,
      life: 0.6 + w.rand() * 0.5, maxLife: 1.1,
      color, size: 3 + w.rand() * 5, kind,
    });
  }
}

function spawnPattern(w) {
  const r = w.rand;
  const d = w.distanceM;
  const x = CFG.W + 80;
  const roll = r();
  if (roll < 0.16) {
    // Fence + corn arc over it.
    w.obstacles.push({ kind: 'fence', x, w: OBSTACLES.fence.w, h: OBSTACLES.fence.h, passed: false });
    for (let i = -1; i <= 1; i++) {
      w.pickups.push({ kind: 'corn', x: x + 17 + i * 42, y: CFG.GROUND_Y - 120 + Math.abs(i) * 34, taken: false, bob: r() * 6 });
    }
  } else if (roll < 0.30) {
    // Hay bale, sometimes two.
    w.obstacles.push({ kind: 'hay', x, w: OBSTACLES.hay.w, h: OBSTACLES.hay.h, passed: false });
    if (d > 150 && r() < 0.5) w.obstacles.push({ kind: 'hay', x: x + 150, w: OBSTACLES.hay.w, h: OBSTACLES.hay.h, passed: false });
    for (let i = 0; i < 3; i++) w.pickups.push({ kind: 'corn', x: x + 90 + i * 40, y: CFG.GROUND_Y - 34, taken: false, bob: r() * 6 });
  } else if (roll < 0.42) {
    // The oven: tall, needs a well-timed jump.
    w.obstacles.push({ kind: 'oven', x, w: OBSTACLES.oven.w, h: OBSTACLES.oven.h, passed: false });
    w.pickups.push({ kind: 'feather', x: x + 36, y: CFG.GROUND_Y - 190, taken: false, bob: r() * 6 });
  } else if (roll < 0.56 && d > 60) {
    // Carving knife drop: a telegraphed blade falls where the turkey stands.
    w.knives.push({ x: x + 40, y: -90, state: 'telegraph', t: 0.75, bladeH: 74 });
    for (let i = 0; i < 3; i++) w.pickups.push({ kind: 'corn', x: x + 130 + i * 40, y: CFG.GROUND_Y - 34, taken: false, bob: r() * 6 });
  } else if (roll < 0.72) {
    // Corn line on the ground.
    for (let i = 0; i < 4; i++) w.pickups.push({ kind: 'corn', x: x + i * 44, y: CFG.GROUND_Y - 34, taken: false, bob: r() * 6 });
  } else if (roll < 0.84) {
    // Golden feather high up — jump for it.
    w.pickups.push({ kind: 'feather', x, y: CFG.GROUND_Y - 185, taken: false, bob: r() * 6 });
    if (r() < 0.5) w.pickups.push({ kind: 'corn', x: x + 60, y: CFG.GROUND_Y - 34, taken: false, bob: r() * 6 });
  } else {
    // Feed sack: the farmer stops to eat, buying distance.
    w.pickups.push({ kind: 'feed', x, y: CFG.GROUND_Y - 40, taken: false, bob: r() * 6 });
    w.pickups.push({ kind: 'corn', x: x + 70, y: CFG.GROUND_Y - 34, taken: false, bob: r() * 6 });
  }
  // Next spawn: closer together as the run goes on.
  const gap = 380 + r() * 320 - Math.min(160, d * 0.12);
  w.spawnIn = Math.max(300, gap);
}

function rectsOverlap(ax, ay, aw, ah, bx, by, bw, bh) {
  return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;
}

export function updateWorld(w, dt, input) {
  if (w.over) return;
  w.time += dt;
  const t = w.turkey;

  // Speed and distance.
  w.speed = Math.min(CFG.MAX_SPEED, CFG.BASE_SPEED + w.distanceM * CFG.SPEED_PER_M);
  const dx = w.speed * dt;
  w.distanceM += dx / CFG.PX_PER_M;
  w.score += dx / CFG.PX_PER_M; // 1 point per metre, before pickups

  // Farmer slowly gains; corn and feed push him back.
  w.farmerGap = clamp(w.farmerGap - CFG.FARMER_PASSIVE * dt, 0, CFG.FARMER_GAP_MAX);
  if (w.invuln > 0) w.invuln -= dt;

  // --- Turkey physics ---
  t.ducking = input.duckHeld && t.onGround;
  if (input.jumpPressed && t.onGround && !t.ducking) {
    t.vy = CFG.JUMP_V;
    t.onGround = false;
    w.events.push('jump');
  }
  if (!t.onGround) {
    t.vy += CFG.GRAVITY * dt;
    t.y += t.vy * dt;
    if (t.y >= CFG.GROUND_Y) {
      t.y = CFG.GROUND_Y;
      t.vy = 0;
      t.onGround = true;
      w.events.push('land');
      addParticles(w, t.x, CFG.GROUND_Y, 4, '#c9a06a');
    }
  }
  t.runPhase += dt * (w.speed / 28);

  const th = t.ducking ? CFG.DUCK_H : CFG.TURKEY_H;
  const turkeyRect = { x: t.x - 14, y: t.y - th + 8, w: CFG.TURKEY_W - 22, h: th - 8 };

  // --- Spawning ---
  w.spawnIn -= dx;
  if (w.spawnIn <= 0) spawnPattern(w);

  // --- Obstacles ---
  for (const o of w.obstacles) {
    o.x -= dx;
    if (!o.passed && o.x + o.w < t.x - CFG.TURKEY_W / 2) {
      o.passed = true;
      w.score += 5; // cleared it
    }
  }
  w.obstacles = w.obstacles.filter((o) => o.x + o.w > -80);

  // --- Carving knives ---
  for (const k of w.knives) {
    k.x -= dx;
    if (k.state === 'telegraph') {
      k.t -= dt;
      if (k.t <= 0) { k.state = 'falling'; }
    } else if (k.state === 'falling') {
      k.y += 1500 * dt;
      if (k.y >= CFG.GROUND_Y - k.bladeH - 6) { k.y = CFG.GROUND_Y - k.bladeH - 6; k.state = 'down'; k.t = 0.55; w.events.push('thud'); }
    } else if (k.state === 'down') {
      k.t -= dt;
      if (k.t <= 0) { k.state = 'rising'; }
    } else if (k.state === 'rising') {
      k.y -= 700 * dt;
      if (k.y <= -120) { k.state = 'gone'; }
    }
  }
  w.knives = w.knives.filter((k) => k.state !== 'gone' && k.x > -80);

  // --- Pickups ---
  for (const p of w.pickups) {
    p.x -= dx;
    p.bob += dt * 3;
  }
  w.pickups = w.pickups.filter((p) => p.x > -60 && !p.taken);

  // --- Particles: leaves, dust, bursts ---
  w.leafIn -= dt;
  if (w.leafIn <= 0) {
    w.leafIn = 0.25 + w.rand() * 0.5;
    w.particles.push({
      x: CFG.W + 10, y: 40 + w.rand() * 200,
      vx: -(60 + w.rand() * 60), vy: 30 + w.rand() * 40,
      life: 4, maxLife: 4,
      color: ['#d97b2f', '#c23b22', '#e8a13a'][Math.floor(w.rand() * 3)],
      size: 5 + w.rand() * 4, kind: 'leaf',
    });
  }
  if (t.onGround) {
    w.dustIn -= dt;
    if (w.dustIn <= 0) {
      w.dustIn = 0.12;
      w.particles.push({
        x: t.x - 20, y: CFG.GROUND_Y - 4,
        vx: -40 - w.rand() * 40, vy: -20 - w.rand() * 30,
        life: 0.5, maxLife: 0.5, color: '#b99a76', size: 4 + w.rand() * 3, kind: 'dot',
      });
    }
  }
  for (const p of w.particles) {
    p.life -= dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    if (p.kind === 'leaf') p.vy += 12 * dt;
    else p.vy += 300 * dt;
  }
  w.particles = w.particles.filter((p) => p.life > 0 && p.y < CFG.H + 20);

  // --- Collisions (only when not invulnerable) ---
  if (w.invuln <= 0) {
    for (const o of w.obstacles) {
      // Forgiving hitbox: shrink by 6px each side, 8px on top.
      if (rectsOverlap(turkeyRect.x, turkeyRect.y, turkeyRect.w, turkeyRect.h,
        o.x + 6, CFG.GROUND_Y - o.h + 8, o.w - 12, o.h - 8)) {
        hit(w);
        break;
      }
    }
    if (w.invuln <= 0) {
      for (const k of w.knives) {
        if (k.state === 'falling' || k.state === 'down') {
          const bladeTop = k.y;
          const bladeBot = k.y + k.bladeH;
          if (rectsOverlap(turkeyRect.x, turkeyRect.y, turkeyRect.w, turkeyRect.h,
            k.x - 8, bladeTop, 26, bladeBot - bladeTop)) {
            hit(w);
            break;
          }
        }
      }
    }
  }

  // Pickups (generous radius).
  const cx = t.x;
  const cy = t.y - th / 2;
  for (const p of w.pickups) {
    if (p.taken) continue;
    const py = p.y + Math.sin(p.bob) * 4;
    const pr = PICKUPS[p.kind].r;
    const ddx = p.x - cx;
    const ddy = py - cy;
    if (ddx * ddx + ddy * ddy < (pr + 30) * (pr + 30)) {
      p.taken = true;
      w.score += PICKUPS[p.kind].score;
      if (p.kind === 'corn') { w.farmerGap = clamp(w.farmerGap + CFG.FARMER_CORN, 0, CFG.FARMER_GAP_MAX); w.events.push('pickup'); }
      if (p.kind === 'feather') { w.events.push('feather'); addParticles(w, p.x, py, 8, '#ffd76a'); }
      if (p.kind === 'feed') { w.farmerGap = clamp(w.farmerGap + CFG.FARMER_FEED, 0, CFG.FARMER_GAP_MAX); w.events.push('feed'); }
    }
  }

  // --- Win / lose ---
  if (w.distanceM >= CFG.ESCAPE_M) {
    w.over = 'escaped';
    w.events.push('escaped');
    addParticles(w, t.x, t.y - 40, 40, '#ffd76a');
    addParticles(w, t.x, t.y - 40, 30, '#7ec850');
  } else if (w.lives <= 0 || w.farmerGap <= 0) {
    w.over = 'caught';
    w.events.push('caught');
    addParticles(w, t.x, t.y - 30, 24, '#8a5a33');
  }
}

function hit(w) {
  w.lives -= 1;
  w.farmerGap = clamp(w.farmerGap - CFG.FARMER_HIT, 0, CFG.FARMER_GAP_MAX);
  w.invuln = CFG.INVULN_S;
  w.flashes = 6;
  w.events.push('hit');
  addParticles(w, w.turkey.x, w.turkey.y - 30, 14, '#c23b22');
  addParticles(w, w.turkey.x, w.turkey.y - 30, 10, '#f5e6c8');
}

// Stage a world for a screenshot: title / mid-run / caught / escaped.
export function stageWorld(shot, seed = 1) {
  const w = createWorld(seed);
  if (shot === 'play') {
    // Simulate ~3 seconds of running with a scripted jump so the scene
    // shows a live run: obstacles, corn and the farmer in frame.
    const fake = {
      jumpPressed: false, duckHeld: false,
      down: () => false, wasPressed: () => false,
    };
    let jumped = false;
    for (let i = 0; i < 180; i++) {
      fake.jumpPressed = !jumped && i === 90;
      if (fake.jumpPressed) jumped = true;
      updateWorld(w, 1 / 60, fake);
      if (w.over) break;
    }
    // Guarantee something to look at: a corn line and a fence ahead.
    if (w.obstacles.length === 0) {
      w.obstacles.push({ kind: 'fence', x: 640, w: OBSTACLES.fence.w, h: OBSTACLES.fence.h, passed: false });
    }
    if (w.pickups.length === 0) {
      for (let i = 0; i < 3; i++) w.pickups.push({ kind: 'corn', x: 500 + i * 44, y: CFG.GROUND_Y - 34, taken: false, bob: i });
    }
    w.score = Math.max(w.score, 128);
    w.distanceM = Math.max(w.distanceM, 87);
  } else if (shot === 'caught') {
    w.lives = 0;
    w.farmerGap = 0;
    w.distanceM = 214;
    w.score = 312;
    w.over = 'caught';
  } else if (shot === 'escaped') {
    w.distanceM = CFG.ESCAPE_M;
    w.score = 1486;
    w.over = 'escaped';
    w.lives = 2;
    w.farmerGap = 96;
  }
  return w;
}
