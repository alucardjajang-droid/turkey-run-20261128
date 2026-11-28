// Gobble Run — entry point: game loop, state machine, buttons, shots.
import { CFG } from './config.js';
import { SoundFX } from './audio.js';
import { Input } from './input.js';
import { createWorld, updateWorld, stageWorld } from './world.js';
import { BUTTONS, hoverBtn, drawWorld, drawHUD, drawTitle, drawPaused, drawEnd } from './render.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const input = new Input(canvas);
const sfx = new SoundFX();

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const seed = Number(params.get('seed') || 1);

let world = createWorld(shot ? seed : undefined);
let state = 'title'; // title | playing | paused | caught | escaped
let best = 0;
try { best = Number(localStorage.getItem('gobble-run-best') || 0); } catch { best = 0; }
let isNewBest = false;
let clickJump = false;

function saveBest() {
  const s = Math.floor(world.score);
  if (s > best) {
    best = s;
    isNewBest = true;
    try { localStorage.setItem('gobble-run-best', String(best)); } catch { /* private mode */ }
  }
}

function startGame() {
  sfx.ensure();
  sfx.gobble();
  world = createWorld();
  state = 'playing';
}

function toMenu() {
  sfx.click();
  world = createWorld();
  state = 'title';
  isNewBest = false;
}

function togglePause() {
  if (state === 'playing') { state = 'paused'; sfx.click(); }
  else if (state === 'paused') { state = 'playing'; sfx.click(); }
}

function toggleMute() {
  sfx.muted = !sfx.muted;
  sfx.click();
}

function handleEvents() {
  for (const ev of world.events) {
    if (ev === 'jump') sfx.jump();
    else if (ev === 'land') sfx.land();
    else if (ev === 'pickup') sfx.pickup();
    else if (ev === 'feather') sfx.feather();
    else if (ev === 'feed') sfx.feed();
    else if (ev === 'thud') sfx.noise(0.12, 0.18);
    else if (ev === 'hit') sfx.hit();
    else if (ev === 'caught') { saveBest(); sfx.lose(); }
    else if (ev === 'escaped') { saveBest(); sfx.win(); sfx.gobble(); }
  }
  world.events.length = 0;
}

// Attract mode on the title screen: the turkey plays itself.
function autoInput() {
  const t = world.turkey;
  let jump = false;
  if (t.onGround) {
    for (const o of world.obstacles) {
      if (o.x > t.x - 20 && o.x - t.x < 230) { jump = true; break; }
    }
    if (!jump) for (const k of world.knives) {
      if ((k.state === 'telegraph' || k.state === 'falling') && k.x > t.x - 20 && k.x - t.x < 200) { jump = true; break; }
    }
  }
  return { jumpPressed: jump, duckHeld: false };
}

function handleClicks() {
  const clicks = input.takeClicks();
  for (const c of clicks) {
    sfx.ensure();
    if (state === 'title') {
      if (hoverBtn(c, BUTTONS.start)) startGame();
    } else if (state === 'playing') {
      if (hoverBtn(c, BUTTONS.pause)) togglePause();
      else if (hoverBtn(c, BUTTONS.mute)) toggleMute();
      else clickJump = true; // tap the field to jump
    } else if (state === 'paused') {
      if (hoverBtn(c, BUTTONS.resume)) togglePause();
      else if (hoverBtn(c, BUTTONS.pauseRestart)) startGame();
      else if (hoverBtn(c, BUTTONS.pauseMenu)) toMenu();
    } else if (state === 'caught' || state === 'escaped') {
      if (hoverBtn(c, BUTTONS.again)) startGame();
      else if (hoverBtn(c, BUTTONS.endMenu)) toMenu();
    }
  }
}

function handleKeys() {
  if (input.wasPressed('enter', ' ')) {
    if (state === 'title') startGame();
  }
  if (input.wasPressed('p', 'escape')) {
    if (state === 'playing' || state === 'paused') togglePause();
  }
  if (input.wasPressed('m')) toggleMute();
  if (input.wasPressed('r')) {
    if (state === 'caught' || state === 'escaped' || state === 'paused') startGame();
  }
}

// --- Screenshot staging (?shot=start|play|caught|escaped&seed=N) ---
if (shot === 'play') {
  world = stageWorld('play', seed);
  state = 'playing';
} else if (shot === 'caught') {
  world = stageWorld('caught', seed);
  state = 'caught';
} else if (shot === 'escaped') {
  world = stageWorld('escaped', seed);
  state = 'escaped';
} else {
  state = 'title';
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.033, Math.max(0, (now - last) / 1000));
  last = now;

  handleClicks();
  handleKeys();

  if (state === 'title') {
    updateWorld(world, dt, autoInput());
    if (world.over) world = createWorld(); // attract mode never ends
    world.events.length = 0; // keep the title quiet
    drawTitle(ctx, world, best, input.mouse);
  } else if (state === 'playing') {
    const live = { jumpPressed: input.jumpPressed || clickJump, duckHeld: input.duckHeld };
    clickJump = false;
    updateWorld(world, dt, live);
    handleEvents();
    if (world.over) state = world.over;
    if (world.flashes > 0) world.flashes -= dt * 10;
    drawWorld(ctx, world);
    drawHUD(ctx, world, sfx.muted);
  } else if (state === 'paused') {
    drawWorld(ctx, world);
    drawHUD(ctx, world, sfx.muted);
    drawPaused(ctx, input.mouse);
  } else {
    drawEnd(ctx, world, best, isNewBest, input.mouse);
  }

  input.endFrame();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Test hooks (used by the maker's own play-test; harmless in play).
window.__game = {
  get state() { return state; },
  get world() { return world; },
  get best() { return best; },
  start: startGame,
  toMenu,
  setDistance(m) { world.distanceM = m; },
  setLives(n) { world.lives = n; },
  setFarmerGap(g) { world.farmerGap = g; },
  jump() { if (world.turkey.onGround) { world.turkey.vy = CFG.JUMP_V; world.turkey.onGround = false; } },
};
