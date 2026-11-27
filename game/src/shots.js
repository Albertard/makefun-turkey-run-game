// The screenshot scenes behind ?shot=start|play|kitchen|end. Each one plays the
// real rules forward from a fresh world for a fixed number of steps, steered by a
// simple autopilot (jump when something is close ahead, duck under a flying
// knife, hide in a haystack when the farmer is near), so the frame is what a
// real game looks like and the same seed always gives the same frame.
import { FIELD, STEP, TURKEY } from './config.js';
import {
  EVENT_ESCAPED,
  EVENT_OVER,
  KIND_GRAVY,
  KIND_HAYSTACK,
  KIND_KNIFE_FLYING,
} from './world.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

const START_SECONDS = 2;
const PLAY_SECONDS = 24;
const KITCHEN_SECONDS = 112;
const END_LIMIT_SECONDS = 600;

/**
 * How far ahead of the turkey's beak, in pixels, the autopilot reacts: a good
 * run reacts late enough to clear a fence (jump too early and it lands on it),
 * a hurried one reacts far too late and is caught out. A flying knife is
 * beaten by ducking under it, not by jumping.
 */
const REACT_PLAY = 140;
const REACT_KITCHEN = 140;
const REACT_END = 25;

function autopilot(state, react, duck) {
  const turkey = state.turkey;
  if (turkey.y < FIELD.groundY) return { dir: 0, jump: false, hide: false, hideHeld: false };
  // Hide when a haystack is close and the farmer is breathing down our neck.
  if (state.gap < 120) {
    for (const item of state.obstacles) {
      if (item.active && item.kind === KIND_HAYSTACK && Math.abs(item.x - TURKEY.x) < 80) {
        return { dir: 0, jump: false, hide: true, hideHeld: false };
      }
    }
  }
  // Answer the nearest threat, not the first one the pool happens to hold:
  // jumping into a flying knife is worse than waiting for it to pass. An
  // obstacle still counts while any of it overlaps the turkey: its left edge
  // may have passed the beak while its body is still on top of the bird.
  const beak = TURKEY.x + TURKEY.width;
  let nearest = null;
  let nearestDist = Infinity;
  for (const item of state.obstacles) {
    if (!item.active) continue;
    if (item.kind === KIND_GRAVY || item.kind === KIND_HAYSTACK) continue;
    const dist = item.x - beak;
    if (item.x + item.w < TURKEY.x || dist > react || dist >= nearestDist) continue;
    nearest = item;
    nearestDist = dist;
  }
  if (nearest === null) return { dir: 0, jump: false, hide: false, hideHeld: false };
  if (nearest.kind === KIND_KNIFE_FLYING) {
    // A flying knife is beaten by ducking under it, not by jumping.
    if (duck) return { dir: 0, jump: false, hide: false, hideHeld: true };
    return { dir: 0, jump: false, hide: false, hideHeld: false };
  }
  return { dir: 0, jump: true, hide: false, hideHeld: false };
}

/**
 * Set `world` to the named scene (start, play, kitchen or end; any other name is
 * start) and return the screen to draw over it and the best score to show.
 */
export function stageShot(name, world) {
  world.reset();
  if (name !== 'play' && name !== 'kitchen' && name !== 'end') {
    for (let index = 0; index < START_SECONDS / STEP; index += 1) {
      world.state.time += STEP;
    }
    return { screen: SCREEN_TITLE, best: 0, escaped: false };
  }
  const seconds = name === 'end' ? END_LIMIT_SECONDS : name === 'kitchen' ? KITCHEN_SECONDS : PLAY_SECONDS;
  const react = name === 'end' ? REACT_END : name === 'kitchen' ? REACT_KITCHEN : REACT_PLAY;
  // The end scene's pilot is hurried and never ducks: it is caught, as a
  // hurried player is, once the knives start flying.
  const duck = name !== 'end';
  let events = 0;
  for (let index = 0; index < seconds / STEP; index += 1) {
    events = world.step(STEP, autopilot(world.state, react, duck));
    if (events & (EVENT_OVER | EVENT_ESCAPED)) break;
  }
  const over = world.state.over;
  const escaped = world.state.escaped;
  if (name === 'end' && !over) {
    // The short-sighted pilot survived: force the caught ending by letting the
    // farmer close in, the way a tired player is eventually caught.
    world.state.gap = 0;
    world.state.over = true;
  }
  return {
    screen: over || escaped ? SCREEN_OVER : SCREEN_PLAY,
    best: world.state.score,
    escaped,
  };
}
