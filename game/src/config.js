// Gobble Run — Thanksgiving Escape. Tuning constants for the game.
// All art is drawn on canvas; all sound is synthesized with WebAudio.
export const CFG = {
  W: 960,
  H: 540,
  GROUND_Y: 470, // y of the ground surface (turkey's feet rest here)
  GRAVITY: 2300,
  JUMP_V: -820,
  TURKEY_X: 150,
  TURKEY_W: 58,
  TURKEY_H: 66,
  DUCK_H: 42,
  BASE_SPEED: 280,
  MAX_SPEED: 560,
  SPEED_PER_M: 0.32, // extra px/s per metre travelled
  PX_PER_M: 50,
  ESCAPE_M: 1000, // reach this distance to escape
  LIVES: 3,
  FARMER_GAP_START: 140,
  FARMER_GAP_MAX: 160,
  FARMER_PASSIVE: 0.6, // gap lost per second just for dawdling
  FARMER_HIT: 30, // gap lost when an obstacle hits
  FARMER_CORN: 4, // gap regained per corn (farmer stops to peck)
  FARMER_FEED: 30, // gap regained per feed sack
  INVULN_S: 1.2,
  COLORS: {
    skyTop: '#2b3a67',
    skyMid: '#e8804f',
    skyBot: '#f7b733',
    sun: '#ffd76a',
    hillFar: '#7a5a8c',
    hillNear: '#4d6b3a',
    ground: '#8a5a33',
    grass: '#5d8a3c',
    barn: '#7a3b2e',
    fence: '#6b4a2f',
  },
};

// Obstacle catalogue: width/height in px, score cleared when jumped over.
export const OBSTACLES = {
  fence: { w: 34, h: 46, label: 'fence' },
  hay: { w: 64, h: 52, label: 'hay bale' },
  oven: { w: 72, h: 96, label: 'oven' },
};

// Pickup catalogue.
export const PICKUPS = {
  corn: { r: 14, score: 10 },
  feather: { r: 16, score: 50 },
  feed: { r: 18, score: 25 },
};
