// The escape itself: the turkey, the farmer behind it, and everything the farm
// throws in the way. The world scrolls left past a turkey that holds its ground;
// distance, score and the farmer's gap are the whole game. Zones change what
// spawns: fences and gravy in the farmyard, flying knives in the barn, ovens and
// carving knives in the kitchen, and the woods at 1000 metres mean freedom.
import {
  CORN,
  ESCAPE_DISTANCE,
  FARMER,
  FIELD,
  INVULNERABLE_SECONDS,
  LIVES,
  PIE,
  POOL_SIZE,
  PX_PER_METRE,
  STEP,
  TURKEY,
  ZONES,
} from './config.js';

export const EVENT_HIT = 1;
export const EVENT_OVER = 2;
export const EVENT_ESCAPED = 4;
export const EVENT_PICKUP = 8;
export const EVENT_HIDE = 16;
export const EVENT_SPOTTED = 32;
export const EVENT_SLOWED = 64;

export const KIND_FENCE = 'fence';
export const KIND_OVEN = 'oven';
export const KIND_KNIFE_GROUND = 'knifeGround';
export const KIND_KNIFE_FLYING = 'knifeFlying';
export const KIND_GRAVY = 'gravy';
export const KIND_HAYSTACK = 'haystack';
export const KIND_CORN = 'corn';
export const KIND_PIE = 'pie';

const OBSTACLE_SIZE = {
  [KIND_FENCE]: { w: 46, h: 52 },
  [KIND_OVEN]: { w: 88, h: 80 },
  [KIND_KNIFE_GROUND]: { w: 56, h: 30 },
  [KIND_KNIFE_FLYING]: { w: 64, h: 22 },
  [KIND_GRAVY]: { w: 96, h: 14 },
  [KIND_HAYSTACK]: { w: 110, h: 74 },
};

function makePool() {
  const pool = [];
  for (let i = 0; i < POOL_SIZE; i += 1) {
    pool.push({ kind: '', x: 0, y: 0, w: 0, h: 0, active: false, passed: false, spin: 0 });
  }
  return pool;
}

export function createWorld(random) {
  const state = {
    distance: 0,
    score: 0,
    bonus: 0,
    lives: LIVES,
    gap: FARMER.startGap,
    speed: TURKEY.baseSpeed,
    slowTimer: 0,
    invulnerableTimer: 0,
    timeSinceStumble: 99,
    turkey: { y: FIELD.groundY, vy: 0, ducking: false, hidden: false, hideTimer: 0, runPhase: 0 },
    farmer: { x: 0, runPhase: 0, searching: false, searchTimer: 0 },
    obstacles: makePool(),
    pickups: makePool(),
    zoneIndex: 0,
    zoneName: ZONES[0].name,
    zoneKind: ZONES[0].kind,
    farmerClose: false,
    over: false,
    escaped: false,
    time: 0,
  };

  let spawnTimer = 1.2;
  let cornTimer = 2.0;
  let hayTimer = 7.0;

  function reset() {
    state.distance = 0;
    state.score = 0;
    state.bonus = 0;
    state.lives = LIVES;
    state.gap = FARMER.startGap;
    state.speed = TURKEY.baseSpeed;
    state.slowTimer = 0;
    state.invulnerableTimer = 0;
    state.timeSinceStumble = 99;
    state.turkey.y = FIELD.groundY;
    state.turkey.vy = 0;
    state.turkey.ducking = false;
    state.turkey.hidden = false;
    state.turkey.hideTimer = 0;
    state.turkey.runPhase = 0;
    state.farmer.searching = false;
    state.farmer.searchTimer = 0;
    state.zoneIndex = 0;
    state.zoneName = ZONES[0].name;
    state.zoneKind = ZONES[0].kind;
    state.farmerClose = false;
    state.over = false;
    state.escaped = false;
    state.time = 0;
    for (const item of state.obstacles) item.active = false;
    for (const item of state.pickups) item.active = false;
    spawnTimer = 1.2;
    cornTimer = 2.0;
    hayTimer = 7.0;
  }

  function zoneFor(distance) {
    for (let i = 0; i < ZONES.length; i += 1) {
      if (distance < ZONES[i].until) return i;
    }
    return ZONES.length - 1;
  }

  function takeFrom(pool) {
    for (const item of pool) {
      if (!item.active) return item;
    }
    return null;
  }

  function spawnObstacle(kind, x) {
    const size = OBSTACLE_SIZE[kind];
    const item = takeFrom(state.obstacles);
    if (!item) return;
    item.kind = kind;
    item.x = x;
    item.w = size.w;
    item.h = size.h;
    item.y = kind === KIND_KNIFE_FLYING ? FIELD.groundY - 92 : FIELD.groundY - size.h;
    item.active = true;
    item.passed = false;
    item.spin = random() * Math.PI * 2;
  }

  function spawnPickup(kind, x, y) {
    const item = takeFrom(state.pickups);
    if (!item) return;
    item.kind = kind;
    item.x = x;
    item.y = y;
    item.w = kind === KIND_PIE ? PIE.size : CORN.size;
    item.h = item.w;
    item.active = true;
    item.passed = false;
    item.spin = 0;
  }

  /**
   * Spawn one pattern of obstacles at the right edge. Returns the pattern's
   * width in pixels (its furthest obstacle's right edge past the spawn line),
   * so the next pattern is spaced by width plus a fair gap, never on its heels.
   */
  function spawnPattern() {
    const x = FIELD.width + 80;
    const zone = state.zoneKind;
    const roll = random();
    let width = 0;
    const place = (kind, offset) => {
      spawnObstacle(kind, x + offset);
      width = Math.max(width, offset + OBSTACLE_SIZE[kind].w);
    };
    if (zone === 'farm') {
      if (roll < 0.42) place(KIND_FENCE, 0);
      else if (roll < 0.62) place(KIND_GRAVY, 0);
      else if (roll < 0.82) {
        place(KIND_FENCE, 0);
        place(KIND_FENCE, 380);
      } else place(KIND_KNIFE_GROUND, 0);
    } else if (zone === 'barn') {
      if (roll < 0.3) place(KIND_FENCE, 0);
      else if (roll < 0.55) place(KIND_KNIFE_FLYING, 0);
      else if (roll < 0.75) {
        place(KIND_KNIFE_GROUND, 0);
        place(KIND_FENCE, 380);
      } else place(KIND_GRAVY, 0);
    } else {
      // Kitchen: ovens and carving knives, close together.
      if (roll < 0.34) place(KIND_OVEN, 0);
      else if (roll < 0.58) place(KIND_KNIFE_FLYING, 0);
      else if (roll < 0.8) {
        place(KIND_OVEN, 0);
        place(KIND_KNIFE_GROUND, 380);
      } else {
        place(KIND_KNIFE_GROUND, 0);
        place(KIND_KNIFE_FLYING, 380);
      }
    }
    // A corn arc over the fresh obstacle rewards a well-timed jump.
    if (random() < 0.55) {
      spawnPickup(KIND_CORN, x + 10, FIELD.groundY - 150);
      spawnPickup(KIND_CORN, x + 55, FIELD.groundY - 185);
      spawnPickup(KIND_CORN, x + 100, FIELD.groundY - 150);
    }
    if (zone === 'kitchen' && random() < 0.3) {
      spawnPickup(KIND_PIE, x + 160, FIELD.groundY - 120);
    }
    return width;
  }

  function spawnHaystack() {
    spawnObstacle(KIND_HAYSTACK, FIELD.width + 80);
  }

  function turkeyBox() {
    const height = state.turkey.ducking ? TURKEY.duckHeight : TURKEY.height;
    return {
      x: TURKEY.x,
      y: state.turkey.y - height,
      w: TURKEY.width,
      h: height,
    };
  }

  function overlaps(a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  }

  function stumble(events) {
    state.lives -= 1;
    state.invulnerableTimer = INVULNERABLE_SECONDS;
    state.timeSinceStumble = 0;
    state.slowTimer = 0.8;
    state.gap = Math.max(0, state.gap - FARMER.stumbleLoss);
    if (state.lives <= 0 || state.gap <= 0) {
      state.over = true;
      return events | EVENT_HIT | EVENT_OVER;
    }
    return events | EVENT_HIT;
  }

  /**
   * Advance the world one fixed step. `controls` carries the steering direction
   * (-1 slow, 1 urge on), jump and hide presses. Returns EVENT_* flags.
   */
  function step(dt, controls) {
    if (state.over || state.escaped) return 0;
    let events = 0;
    const turkey = state.turkey;
    state.time += dt;

    // Hiding in a haystack: the turkey vanishes, the farmer stops and searches,
    // then moves on and the turkey gains ground. Time stands still while hidden.
    if (turkey.hidden) {
      turkey.hideTimer -= dt;
      state.farmer.searching = true;
      state.farmer.searchTimer += dt;
      if (turkey.hideTimer <= 0) {
        turkey.hidden = false;
        state.farmer.searching = false;
        state.gap = Math.min(FARMER.maxGap, state.gap + FARMER.hideGain);
        events |= EVENT_HIDE;
      }
      return events;
    }

    // Speed: base speed grows with distance, steering nudges it, a stumble slows it.
    const targetSpeed = Math.min(
      TURKEY.maxSpeed,
      TURKEY.baseSpeed + state.distance * 0.15,
    );
    let speed = targetSpeed + controls.dir * 55;
    if (state.slowTimer > 0) {
      speed *= 0.55;
      state.slowTimer -= dt;
    }
    state.speed = Math.max(140, speed);

    // Jump, duck and hide presses.
    const onGround = turkey.y >= FIELD.groundY;
    if (controls.jump && onGround) {
      turkey.vy = TURKEY.jumpVelocity;
      turkey.ducking = false;
    }
    turkey.ducking = onGround && controls.hideHeld === true;
    if (controls.hide && onGround) {
      for (const item of state.obstacles) {
        if (item.active && item.kind === KIND_HAYSTACK && Math.abs(item.x - TURKEY.x) < 90) {
          turkey.hidden = true;
          turkey.hideTimer = 1.4;
          item.active = false;
          return EVENT_HIDE;
        }
      }
    }

    // Vertical physics.
    turkey.vy += TURKEY.gravity * dt;
    turkey.y += turkey.vy * dt;
    if (turkey.y >= FIELD.groundY) {
      if (!onGround && turkey.vy > 300) events |= 0; // landed; sound handled by main
      turkey.y = FIELD.groundY;
      turkey.vy = 0;
    }
    turkey.runPhase += (state.speed / 60) * dt;

    // Distance, score and zone.
    state.distance += (state.speed * dt) / PX_PER_METRE;
    state.score = Math.floor(state.distance) + state.bonus;
    const zoneIndex = zoneFor(state.distance);
    if (zoneIndex !== state.zoneIndex) {
      state.zoneIndex = zoneIndex;
      state.zoneName = ZONES[zoneIndex].name;
      state.zoneKind = ZONES[zoneIndex].kind;
    }
    if (state.distance >= ESCAPE_DISTANCE) {
      state.escaped = true;
      return events | EVENT_ESCAPED;
    }

    // The farmer: always closing a little, falling back while the turkey runs clean.
    state.timeSinceStumble += dt;
    state.gap -= FARMER.drainPerSecond * dt;
    if (state.timeSinceStumble > 2) {
      state.gap = Math.min(FARMER.maxGap, state.gap + FARMER.recoverPerSecond * dt);
    }
    const wasClose = state.farmerClose;
    state.farmerClose = state.gap < 70;
    if (state.farmerClose && !wasClose) events |= EVENT_SPOTTED;
    if (state.gap <= 0) {
      state.over = true;
      return events | EVENT_OVER;
    }
    state.farmer.x = TURKEY.x - state.gap - FARMER.width;
    state.farmer.runPhase += (state.speed / 55) * dt;
    if (state.invulnerableTimer > 0) state.invulnerableTimer -= dt;

    // Spawning.
    // Spawning is spaced by distance, not time: the gap between patterns stays
    // fair whatever the scroll speed, and a wide pattern leaves a wide gap.
    spawnTimer -= dt;
    if (spawnTimer <= 0) {
      const width = spawnPattern();
      spawnTimer = (width + 430) / state.speed;
    }
    cornTimer -= dt;
    if (cornTimer <= 0) {
      spawnPickup(KIND_CORN, FIELD.width + 60, FIELD.groundY - 90 - random() * 110);
      cornTimer = 1.6 + random() * 1.8;
    }
    hayTimer -= dt;
    if (hayTimer <= 0) {
      spawnHaystack();
      hayTimer = 9 + random() * 7;
    }

    // Move everything left and resolve collisions.
    const box = turkeyBox();
    for (const item of state.obstacles) {
      if (!item.active) continue;
      item.x -= state.speed * dt;
      if (item.kind === KIND_KNIFE_FLYING) item.spin += dt * 9;
      if (item.x + item.w < -40) {
        item.active = false;
        continue;
      }
      if (!item.passed && item.x + item.w < TURKEY.x) {
        item.passed = true;
        if (item.kind !== KIND_GRAVY && item.kind !== KIND_HAYSTACK && turkey.y < FIELD.groundY) {
          state.gap = Math.min(FARMER.maxGap, state.gap + FARMER.cleanJumpGain);
        }
      }
      if (state.invulnerableTimer > 0) continue;
      if (item.kind === KIND_HAYSTACK) continue;
      if (item.kind === KIND_GRAVY) {
        if (overlaps(box, item)) {
          item.active = false;
          state.slowTimer = 0.6;
          state.gap = Math.max(0, state.gap - 20);
          events |= EVENT_SLOWED;
        }
        continue;
      }
      if (overlaps(box, item)) {
        item.active = false;
        events |= stumble(events);
        if (state.over) return events;
      }
    }
    for (const item of state.pickups) {
      if (!item.active) continue;
      item.x -= state.speed * dt;
      if (item.x + item.w < -40) {
        item.active = false;
        continue;
      }
      if (overlaps(box, item)) {
        item.active = false;
        if (item.kind === KIND_PIE) {
          state.bonus += PIE.points;
          state.gap = Math.min(FARMER.maxGap, state.gap + PIE.gapGain);
        } else {
          state.bonus += CORN.points;
          state.gap = Math.min(FARMER.maxGap, state.gap + CORN.gapGain);
        }
        events |= EVENT_PICKUP;
      }
    }

    return events;
  }

  reset();
  return { state, reset, step, turkeyBox };
}
