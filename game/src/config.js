// Gobble's Great Escape — every tuning number and colour in one place.
// The playfield is a fixed 1280x720 logical area; the renderer scales it to the
// window, so no rule below depends on the screen size.
export const FIELD = { width: 1280, height: 720, groundY: 636 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

/** Pixels per metre of escape distance. */
export const PX_PER_METRE = 50;

/** Distance (metres) at which the turkey reaches the woods and escapes. */
export const ESCAPE_DISTANCE = 1000;

export const TURKEY = {
  x: 240,
  width: 64,
  height: 78,
  duckHeight: 46,
  jumpVelocity: -1080,
  gravity: 2350,
  /** Scroll speed the turkey holds while running clean. */
  baseSpeed: 330,
  maxSpeed: 460,
};

export const FARMER = {
  width: 74,
  height: 108,
  /** Gap (px) the farmer starts behind the turkey. */
  startGap: 150,
  maxGap: 170,
  /** Passive closing speed: the farmer never stops coming. */
  drainPerSecond: 3,
  /** Gap recovered per second while the turkey runs clean. */
  recoverPerSecond: 9,
  /** Gap lost on a stumble. */
  stumbleLoss: 75,
  /** Gap gained by a clean jump over an obstacle. */
  cleanJumpGain: 8,
  /** Gap gained by a successful haystack hide. */
  hideGain: 70,
};

export const LIVES = 3;

/** Zones of the escape, by distance in metres. */
export const ZONES = [
  { name: 'THE FARMYARD', until: 300, kind: 'farm' },
  { name: 'THE BARN', until: 700, kind: 'barn' },
  { name: 'THE KITCHEN', until: 1000, kind: 'kitchen' },
  { name: 'THE WOODS', until: Infinity, kind: 'woods' },
];

export const CORN = { size: 30, points: 10, gapGain: 6 };
export const PIE = { size: 34, points: 25, gapGain: 12 };

/** Seconds of invulnerability after a stumble. */
export const INVULNERABLE_SECONDS = 1.6;

/** How many obstacles / pickups / haystacks can exist at once; pools allocated once. */
export const POOL_SIZE = 48;

export const PALETTE = {
  // Outdoor sky, autumn afternoon.
  skyTop: '#f7b267',
  skyMid: '#f4845f',
  skyBottom: '#e3645a',
  sun: '#ffe9a8',
  cloud: '#fff3e0',
  hillFar: '#c96f4a',
  hillNear: '#a85b3f',
  ground: '#8a5a33',
  grass: '#7fae4c',
  grassDark: '#5d8a38',
  barnRed: '#a63d2f',
  barnRoof: '#7c2d22',
  treeTrunk: '#6b4226',
  leaf: ['#e07b39', '#e8a33c', '#c95f2e', '#d98e2b'],
  fence: '#7a4a26',
  fenceDark: '#5e3a1e',
  // Kitchen interior.
  wall: '#f2d8a7',
  wallStripe: '#e8c48d',
  tile: '#b4552d',
  tileDark: '#8f3f20',
  counter: '#7a4a26',
  // Actors and props.
  turkeyBody: '#8a5230',
  turkeyDark: '#6b3d22',
  turkeyTail: ['#a0522d', '#d2691e', '#e8a33c', '#c95f2e'],
  turkeyHead: '#d9c7a7',
  turkeyBeak: '#e8a33c',
  wattle: '#e5534b',
  farmerShirt: '#4a7fb5',
  farmerOveralls: '#3b5b8c',
  farmerSkin: '#e8b98a',
  farmerHat: '#e8c84c',
  farmerBeard: '#e8e0d0',
  ovenBody: '#4a4a55',
  ovenDoor: '#2e2e38',
  ovenFire: '#ff9a3c',
  knifeBlade: '#dfe3ea',
  knifeHandle: '#3a2a1a',
  corn: '#f2c94c',
  cornHusk: '#5d8a38',
  pie: '#d98e2b',
  pieCrust: '#b06a1e',
  hay: '#e8c84c',
  hayDark: '#c9a227',
  gravy: '#6b4226',
  panel: 'rgba(43, 24, 12, 0.82)',
  text: '#fff6e8',
  muted: '#f2c9a0',
  danger: '#ff5340',
  gold: '#ffd166',
};

export const FONT = '"Trebuchet MS", "Segoe UI", system-ui, sans-serif';

/** Where the best score is kept between visits (this browser only). */
export const BEST_KEY = 'gobbles-great-escape.best';
