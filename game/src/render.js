// Every pixel of Gobble's Great Escape is drawn here with canvas shapes: the
// autumn farm, the barn at dusk, the kitchen, the turkey, the farmer and all
// the things in their way. The playfield is a fixed 1280x720 logical area scaled
// to the window, so the art never depends on the screen size.
import { FIELD, PALETTE, TURKEY, FARMER, ESCAPE_DISTANCE, PX_PER_METRE } from './config.js';
import {
  KIND_CORN,
  KIND_FENCE,
  KIND_GRAVY,
  KIND_HAYSTACK,
  KIND_KNIFE_FLYING,
  KIND_KNIFE_GROUND,
  KIND_OVEN,
  KIND_PIE,
} from './world.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_OVER = 'over';

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  let scale = 1;
  let offsetX = 0;
  let offsetY = 0;

  function resize() {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.max(1, Math.round(rect.width * dpr));
    canvas.height = Math.max(1, Math.round(rect.height * dpr));
    scale = Math.min(canvas.width / FIELD.width, canvas.height / FIELD.height);
    offsetX = (canvas.width - FIELD.width * scale) / 2;
    offsetY = (canvas.height - FIELD.height * scale) / 2;
  }

  function frame() {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#241407';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(scale, 0, 0, scale, offsetX, offsetY);
  }

  function ellipse(x, y, rx, ry) {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  function roundRect(x, y, w, h, r) {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
    ctx.fill();
  }

  function text(str, x, y, size, color, align = 'left', weight = 'bold') {
    ctx.fillStyle = color;
    ctx.font = `${weight} ${size}px "Trebuchet MS", "Segoe UI", system-ui, sans-serif`;
    ctx.textAlign = align;
    ctx.textBaseline = 'middle';
    ctx.fillText(str, x, y);
  }

  function drawSunAndClouds(scroll) {
    ctx.fillStyle = PALETTE.sun;
    ellipse(1120, 96, 52, 52);
    ctx.fillStyle = PALETTE.cloud;
    for (let i = 0; i < 5; i += 1) {
      const cx = ((i * 340 - scroll * 0.12) % 1500 + 1500) % 1500 - 110;
      const cy = 70 + (i % 3) * 46;
      ellipse(cx, cy, 58, 20);
      ellipse(cx + 34, cy + 6, 44, 16);
      ellipse(cx - 38, cy + 8, 36, 14);
    }
  }

  function drawHillsAndBarn(scroll, dusk) {
    ctx.fillStyle = dusk ? '#7a4a5e' : PALETTE.hillFar;
    ctx.beginPath();
    ctx.moveTo(0, 520);
    for (let x = 0; x <= FIELD.width; x += 80) {
      ctx.lineTo(x, 500 + Math.sin((x + scroll * 0.2) / 260) * 26);
    }
    ctx.lineTo(FIELD.width, FIELD.height);
    ctx.lineTo(0, FIELD.height);
    ctx.closePath();
    ctx.fill();
    // The red barn on the hill, always a little ahead of the turkey.
    const bx = 900 - ((scroll * 0.35) % 1600);
    ctx.fillStyle = PALETTE.barnRed;
    ctx.fillRect(bx, 420, 150, 100);
    ctx.fillStyle = PALETTE.barnRoof;
    ctx.beginPath();
    ctx.moveTo(bx - 12, 424);
    ctx.lineTo(bx + 75, 368);
    ctx.lineTo(bx + 162, 424);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#f2d8a7';
    ctx.fillRect(bx + 58, 460, 34, 60);
    ctx.strokeStyle = PALETTE.barnRoof;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(bx + 58, 460);
    ctx.lineTo(bx + 92, 520);
    ctx.moveTo(bx + 92, 460);
    ctx.lineTo(bx + 58, 520);
    ctx.stroke();
  }

  function drawTrees(scroll) {
    for (let i = 0; i < 7; i += 1) {
      const tx = ((i * 260 - scroll * 0.55) % 1600 + 1600) % 1600 - 80;
      const ty = FIELD.groundY - 8;
      ctx.fillStyle = PALETTE.treeTrunk;
      ctx.fillRect(tx - 7, ty - 78, 14, 78);
      for (let j = 0; j < 3; j += 1) {
        ctx.fillStyle = PALETTE.leaf[(i + j) % PALETTE.leaf.length];
        ellipse(tx + (j - 1) * 26, ty - 92 - j * 18, 34 - j * 5, 26 - j * 4);
      }
    }
  }

  function drawFencePosts(scroll) {
    ctx.fillStyle = PALETTE.fenceDark;
    for (let x = -((scroll * 1) % 130); x < FIELD.width; x += 130) {
      ctx.fillRect(x, FIELD.groundY - 58, 10, 58);
    }
    ctx.fillStyle = PALETTE.fence;
    ctx.fillRect(0, FIELD.groundY - 52, FIELD.width, 8);
    ctx.fillRect(0, FIELD.groundY - 30, FIELD.width, 8);
  }

  function drawGroundOutdoors(scroll, zoneKind) {
    const dusk = zoneKind === 'barn';
    const sky = ctx.createLinearGradient(0, 0, 0, FIELD.groundY);
    if (dusk) {
      sky.addColorStop(0, '#7a4a6e');
      sky.addColorStop(0.6, '#c96f4a');
      sky.addColorStop(1, '#e8a33c');
    } else {
      sky.addColorStop(0, PALETTE.skyTop);
      sky.addColorStop(0.55, PALETTE.skyMid);
      sky.addColorStop(1, PALETTE.skyBottom);
    }
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, FIELD.width, FIELD.groundY + 2);
    drawSunAndClouds(scroll);
    drawHillsAndBarn(scroll, dusk);
    drawTrees(scroll);
    ctx.fillStyle = PALETTE.ground;
    ctx.fillRect(0, FIELD.groundY, FIELD.width, FIELD.height - FIELD.groundY);
    ctx.fillStyle = PALETTE.grass;
    ctx.fillRect(0, FIELD.groundY, FIELD.width, 10);
    ctx.fillStyle = PALETTE.grassDark;
    for (let x = -((scroll * 1) % 90); x < FIELD.width; x += 90) {
      ctx.beginPath();
      ctx.moveTo(x, FIELD.groundY + 10);
      ctx.lineTo(x + 5, FIELD.groundY - 6);
      ctx.lineTo(x + 10, FIELD.groundY + 10);
      ctx.closePath();
      ctx.fill();
    }
    drawFencePosts(scroll);
  }

  function drawKitchen() {
    ctx.fillStyle = PALETTE.wall;
    ctx.fillRect(0, 0, FIELD.width, FIELD.groundY);
    ctx.fillStyle = PALETTE.wallStripe;
    for (let y = 60; y < FIELD.groundY; y += 120) ctx.fillRect(0, y, FIELD.width, 14);
    // Window on the night farm outside.
    ctx.fillStyle = '#2e2e4a';
    roundRect(90, 120, 220, 150, 10);
    ctx.fillStyle = '#ffe9a8';
    ellipse(150, 165, 22, 22);
    ctx.fillStyle = '#fff3e0';
    ellipse(250, 155, 26, 9);
    ellipse(220, 205, 34, 11);
    ctx.strokeStyle = PALETTE.counter;
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(200, 120);
    ctx.lineTo(200, 270);
    ctx.moveTo(90, 195);
    ctx.lineTo(310, 195);
    ctx.stroke();
    // Wall clock: dinner is at six, and it is nearly six.
    ctx.fillStyle = '#fff6e8';
    ellipse(640, 165, 34, 34);
    ctx.strokeStyle = PALETTE.counter;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.ellipse(640, 165, 34, 34, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = '#241407';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(640, 165);
    ctx.lineTo(640, 145);
    ctx.moveTo(640, 165);
    ctx.lineTo(656, 172);
    ctx.stroke();
    // Hanging pots and a shelf of jars.
    ctx.fillStyle = PALETTE.counter;
    ctx.fillRect(980, 90, 210, 14);
    for (let i = 0; i < 3; i += 1) {
      ctx.fillStyle = '#4a4a55';
      ellipse(1020 + i * 70, 140, 26, 20);
      ctx.fillStyle = '#2e2e38';
      ellipse(1020 + i * 70, 126, 20, 8);
    }
    // Checkered tile floor.
    for (let xi = 0, x = 0; x < FIELD.width; xi += 1, x += 80) {
      for (let yi = 0, y = FIELD.groundY; y < FIELD.height; yi += 1, y += 42) {
        ctx.fillStyle = (xi + yi) % 2 === 0 ? PALETTE.tile : PALETTE.tileDark;
        ctx.fillRect(x, y, 80, 42);
      }
    }
  }

  function drawTurkey(state) {
    const turkey = state.turkey;
    if (turkey.hidden) return;
    if (state.invulnerableTimer > 0 && Math.floor(state.time * 12) % 2 === 0) return;
    const x = TURKEY.x;
    const feet = turkey.y;
    const phase = turkey.runPhase;
    const airborne = feet < FIELD.groundY;
    const ducking = turkey.ducking;
    const legSwing = airborne ? 0.5 : Math.sin(phase * 6) * 14;
    const bodyY = ducking ? feet - 26 : feet - 40;
    const bodyRx = ducking ? 40 : 34;
    const bodyRy = ducking ? 18 : 26;

    // Legs.
    ctx.strokeStyle = '#e8a33c';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x + 22, feet - 12);
    ctx.lineTo(x + 22 + legSwing, feet);
    ctx.moveTo(x + 40, feet - 12);
    ctx.lineTo(x + 40 - legSwing, feet);
    ctx.stroke();

    // Tail fan, fanned behind.
    for (let i = 0; i < 5; i += 1) {
      const angle = -Math.PI * (0.72 + i * 0.14);
      const len = 52 - Math.abs(i - 2) * 7;
      ctx.fillStyle = PALETTE.turkeyTail[i % PALETTE.turkeyTail.length];
      ctx.save();
      ctx.translate(x + 6, bodyY + 4);
      ctx.rotate(angle);
      ctx.beginPath();
      ctx.ellipse(0, -len / 2, 11, len / 2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Body and wing.
    ctx.fillStyle = PALETTE.turkeyBody;
    ellipse(x + 32, bodyY, bodyRx, bodyRy);
    ctx.fillStyle = PALETTE.turkeyDark;
    ellipse(x + 28, bodyY + 2, 20, 13);

    // Head, beak, wattle and a very worried eye.
    const headX = ducking ? x + 62 : x + 58;
    const headY = ducking ? bodyY - 6 : bodyY - 26;
    ctx.fillStyle = PALETTE.turkeyHead;
    ellipse(headX, headY, 14, 13);
    ctx.fillStyle = PALETTE.turkeyBeak;
    ctx.beginPath();
    ctx.moveTo(headX + 10, headY - 2);
    ctx.lineTo(headX + 26, headY + 3);
    ctx.lineTo(headX + 10, headY + 7);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.wattle;
    ellipse(headX + 6, headY + 12, 5, 8);
    ctx.fillStyle = '#241407';
    ellipse(headX + 4, headY - 4, 2.5, 3.5);
  }

  function drawFarmer(state) {
    const farmer = state.farmer;
    const x = farmer.x;
    if (x < -120) return;
    const feet = FIELD.groundY;
    const phase = farmer.runPhase;
    const legSwing = Math.sin(phase * 6) * 16;
    const searching = farmer.searching;

    // Legs and boots.
    ctx.strokeStyle = PALETTE.farmerOveralls;
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x + 30, feet - 46);
    ctx.lineTo(x + 30 + legSwing, feet - 4);
    ctx.moveTo(x + 46, feet - 46);
    ctx.lineTo(x + 46 - legSwing, feet - 4);
    ctx.stroke();
    ctx.fillStyle = '#3a2a1a';
    ellipse(x + 30 + legSwing, feet - 4, 10, 5);
    ellipse(x + 46 - legSwing, feet - 4, 10, 5);

    // Overalls and shirt.
    ctx.fillStyle = PALETTE.farmerOveralls;
    roundRect(x + 16, feet - 88, 44, 46, 8);
    ctx.fillStyle = PALETTE.farmerShirt;
    ctx.fillRect(x + 16, feet - 88, 44, 18);
    // Arms pumping; one hand grips a carving knife.
    ctx.strokeStyle = PALETTE.farmerShirt;
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(x + 20, feet - 80);
    ctx.lineTo(x + 2, feet - 62 + legSwing * 0.4);
    ctx.moveTo(x + 56, feet - 80);
    ctx.lineTo(x + 76, feet - 66 - legSwing * 0.4);
    ctx.stroke();
    ctx.save();
    ctx.translate(x + 78, feet - 70 - legSwing * 0.4);
    ctx.rotate(-0.6);
    ctx.fillStyle = PALETTE.knifeBlade;
    ctx.fillRect(0, -26, 7, 26);
    ctx.fillStyle = PALETTE.knifeHandle;
    ctx.fillRect(-1, 0, 9, 12);
    ctx.restore();

    // Head, beard, angry brows and the straw hat.
    ctx.fillStyle = PALETTE.farmerSkin;
    ellipse(x + 38, feet - 100, 16, 17);
    ctx.fillStyle = PALETTE.farmerBeard;
    ellipse(x + 38, feet - 86, 13, 10);
    ctx.fillStyle = '#241407';
    ellipse(x + 32, feet - 104, 2.5, 3);
    ellipse(x + 44, feet - 104, 2.5, 3);
    ctx.strokeStyle = '#241407';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x + 27, feet - 110);
    ctx.lineTo(x + 36, feet - 107);
    ctx.moveTo(x + 49, feet - 110);
    ctx.lineTo(x + 40, feet - 107);
    ctx.stroke();
    ctx.fillStyle = PALETTE.farmerHat;
    ellipse(x + 38, feet - 114, 30, 7);
    ctx.beginPath();
    ctx.ellipse(x + 38, feet - 122, 17, 10, 0, Math.PI, 0);
    ctx.fill();
    if (searching) {
      text('?', x + 38, feet - 158, 34, PALETTE.text, 'center');
    }
  }

  function drawObstacle(item, time) {
    const { x, y, w, h } = item;
    if (item.kind === KIND_FENCE) {
      ctx.fillStyle = PALETTE.fenceDark;
      ctx.fillRect(x, y, 9, h);
      ctx.fillRect(x + w - 9, y, 9, h);
      ctx.fillStyle = PALETTE.fence;
      ctx.fillRect(x - 4, y + 8, w + 8, 9);
      ctx.fillRect(x - 4, y + 32, w + 8, 9);
    } else if (item.kind === KIND_OVEN) {
      ctx.fillStyle = PALETTE.ovenBody;
      roundRect(x, y, w, h, 8);
      ctx.fillStyle = PALETTE.ovenDoor;
      roundRect(x + 12, y + 34, w - 24, h - 46, 6);
      const flicker = 0.7 + Math.sin(time * 9 + x) * 0.3;
      ctx.fillStyle = PALETTE.ovenFire;
      ctx.globalAlpha = flicker;
      ellipse(x + w / 2, y + h - 22, 20, 12);
      ctx.globalAlpha = 1;
      ctx.fillStyle = '#c9ced6';
      for (let i = 0; i < 3; i += 1) ellipse(x + 20 + i * 26, y + 14, 5, 5);
      ctx.fillStyle = '#2e2e38';
      ctx.fillRect(x + w - 18, y - 26, 12, 26);
      ctx.fillStyle = 'rgba(120,120,130,0.7)';
      ellipse(x + w - 12, y - 34 - ((time * 30 + x) % 24), 8, 6);
    } else if (item.kind === KIND_KNIFE_GROUND) {
      ctx.save();
      ctx.translate(x + w / 2, y + h);
      ctx.rotate(-0.5);
      ctx.fillStyle = PALETTE.knifeBlade;
      ctx.beginPath();
      ctx.moveTo(-6, 0);
      ctx.lineTo(-6, -34);
      ctx.lineTo(0, -44);
      ctx.lineTo(6, -34);
      ctx.lineTo(6, 0);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = PALETTE.knifeHandle;
      ctx.fillRect(-8, -52, 16, 12);
      ctx.restore();
      ctx.fillStyle = PALETTE.ground;
      ellipse(x + w / 2, y + h, 26, 6);
    } else if (item.kind === KIND_KNIFE_FLYING) {
      ctx.save();
      ctx.translate(x + w / 2, y + h / 2);
      ctx.rotate(item.spin);
      ctx.fillStyle = PALETTE.knifeBlade;
      ctx.beginPath();
      ctx.moveTo(-26, -5);
      ctx.lineTo(16, -5);
      ctx.lineTo(30, 0);
      ctx.lineTo(16, 5);
      ctx.lineTo(-26, 5);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = PALETTE.knifeHandle;
      ctx.fillRect(-34, -6, 12, 12);
      ctx.restore();
    } else if (item.kind === KIND_GRAVY) {
      ctx.fillStyle = PALETTE.gravy;
      ellipse(x + w / 2, y + h / 2 + 4, w / 2, 8);
      ctx.fillStyle = 'rgba(255, 220, 160, 0.35)';
      ellipse(x + w / 2 - 14, y + h / 2 + 2, 18, 4);
      text('GRAVY!', x + w / 2, y - 16, 15, '#fff6e8', 'center');
    } else if (item.kind === KIND_HAYSTACK) {
      ctx.fillStyle = PALETTE.hay;
      ctx.beginPath();
      ctx.moveTo(x, y + h);
      ctx.quadraticCurveTo(x + w / 2, y - 34, x + w, y + h);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = PALETTE.hayDark;
      ctx.lineWidth = 3;
      for (let i = 0; i < 4; i += 1) {
        ctx.beginPath();
        ctx.moveTo(x + 14 + i * 24, y + h - 6);
        ctx.quadraticCurveTo(x + 20 + i * 24, y + 22, x + 30 + i * 24, y + h - 10);
        ctx.stroke();
      }
    }
  }

  function drawPickup(item, time) {
    const bob = Math.sin(time * 4 + item.x * 0.05) * 4;
    const cx = item.x + item.w / 2;
    const cy = item.y + item.h / 2 + bob;
    if (item.kind === KIND_CORN) {
      ctx.fillStyle = PALETTE.cornHusk;
      ctx.beginPath();
      ctx.moveTo(cx - 12, cy + 10);
      ctx.lineTo(cx - 22, cy + 22);
      ctx.lineTo(cx - 4, cy + 16);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(cx + 12, cy + 10);
      ctx.lineTo(cx + 22, cy + 22);
      ctx.lineTo(cx + 4, cy + 16);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = PALETTE.corn;
      ellipse(cx, cy, 12, 16);
      ctx.strokeStyle = '#d9a91e';
      ctx.lineWidth = 2;
      for (let i = -1; i <= 1; i += 1) {
        ctx.beginPath();
        ctx.moveTo(cx + i * 6, cy - 12);
        ctx.lineTo(cx + i * 6, cy + 12);
        ctx.stroke();
      }
    } else if (item.kind === KIND_PIE) {
      ctx.fillStyle = PALETTE.pieCrust;
      ctx.beginPath();
      ctx.moveTo(cx - 18, cy + 12);
      ctx.lineTo(cx + 18, cy + 12);
      ctx.lineTo(cx, cy - 14);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = PALETTE.pie;
      ctx.beginPath();
      ctx.moveTo(cx - 14, cy + 8);
      ctx.lineTo(cx + 14, cy + 8);
      ctx.lineTo(cx, cy - 10);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#e5534b';
      ellipse(cx, cy - 2, 4, 4);
    }
  }

  function drawHud(state, best) {
    ctx.fillStyle = 'rgba(43, 24, 12, 0.55)';
    ctx.fillRect(0, 0, FIELD.width, 64);
    text(`SCORE  ${state.score}`, 24, 33, 26, PALETTE.text);
    const progress = Math.min(1, state.distance / ESCAPE_DISTANCE);
    text(state.zoneName, FIELD.width / 2, 22, 20, PALETTE.gold, 'center');
    text(`${Math.floor(state.distance)} m / ${ESCAPE_DISTANCE} m`, FIELD.width / 2, 48, 16, PALETTE.muted, 'center');
    ctx.fillStyle = 'rgba(255,255,255,0.25)';
    roundRect(FIELD.width / 2 - 130, 56, 260, 6, 3);
    ctx.fillStyle = PALETTE.gold;
    roundRect(FIELD.width / 2 - 130, 56, 260 * progress, 6, 3);
    // Lives as tail feathers.
    for (let i = 0; i < 3; i += 1) {
      ctx.fillStyle = i < state.lives ? PALETTE.turkeyTail[i % 3] : 'rgba(255,255,255,0.2)';
      ctx.save();
      ctx.translate(FIELD.width - 232 + i * 34, 32);
      ctx.rotate(-0.5);
      ctx.beginPath();
      ctx.ellipse(0, 0, 8, 16, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    text(`BEST ${Math.max(best, state.score)}`, FIELD.width - 24, 33, 18, PALETTE.muted, 'right');
    // Farmer proximity: the red bar of doom.
    const danger = 1 - state.gap / FARMER.maxGap;
    ctx.fillStyle = 'rgba(43, 24, 12, 0.55)';
    roundRect(24, 74, 220, 14, 7);
    ctx.fillStyle = danger > 0.75 ? PALETTE.danger : PALETTE.gold;
    roundRect(24, 74, Math.max(8, 220 * danger), 14, 7);
    text('FARMER', 252, 82, 14, danger > 0.75 ? PALETTE.danger : PALETTE.text);
    if (state.farmerClose) {
      text('HE IS RIGHT BEHIND YOU!', FIELD.width / 2, 104, 24, PALETTE.danger, 'center');
    }
  }

  function drawPanel(x, y, w, h) {
    ctx.fillStyle = PALETTE.panel;
    roundRect(x, y, w, h, 18);
    ctx.strokeStyle = PALETTE.gold;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 18);
    ctx.stroke();
  }

  function drawTitle(state, best) {
    drawPanel(240, 120, 800, 460);
    text("GOBBLE'S", 640, 190, 64, PALETTE.gold, 'center');
    text('GREAT ESCAPE', 640, 256, 64, PALETTE.text, 'center');
    text('Thanksgiving dinner is tonight — and YOU are the main course.', 640, 318, 21, PALETTE.muted, 'center');
    text('Outrun Farmer Gus from the farmyard to the woods. Jump the fences,', 640, 352, 19, PALETTE.text, 'center');
    text('duck the flying carving knives, dodge the oven — and hide in the hay!', 640, 380, 19, PALETTE.text, 'center');
    text('SPACE / CLICK — jump      ↓ — duck & hide      ← → — pace      P — pause      M — mute', 640, 436, 17, PALETTE.gold, 'center');
    text('PRESS SPACE OR CLICK TO RUN!', 640, 500, 26, PALETTE.text, 'center');
    if (best > 0) text(`Best escape: ${best} points`, 640, 542, 18, PALETTE.muted, 'center');
  }

  function drawPaused() {
    drawPanel(440, 260, 400, 160);
    text('PAUSED', 640, 310, 44, PALETTE.text, 'center');
    text('Press P or click to keep running', 640, 366, 18, PALETTE.muted, 'center');
  }

  function drawOver(state, best, escaped) {
    drawPanel(240, 130, 800, 440);
    if (escaped) {
      text('ESCAPED!', 640, 200, 64, PALETTE.gold, 'center');
      text('You made it to the woods. No Thanksgiving dinner for Gus tonight!', 640, 262, 20, PALETTE.text, 'center');
      text('The turkey lives to gobble another day.', 640, 292, 20, PALETTE.muted, 'center');
    } else {
      text('CAUGHT!', 640, 200, 64, PALETTE.danger, 'center');
      text('Farmer Gus has you. The oven was already warm…', 640, 262, 20, PALETTE.text, 'center');
      text('The turkey did not escape becoming Thanksgiving dinner.', 640, 292, 20, PALETTE.muted, 'center');
    }
    text(`SCORE  ${state.score}`, 640, 352, 30, PALETTE.text, 'center');
    text(`Distance  ${Math.floor(state.distance)} m   •   Best  ${Math.max(best, state.score)}`, 640, 396, 19, PALETTE.muted, 'center');
    if (Math.floor(state.time * 2) % 2 === 0) {
      text('PRESS R OR CLICK TO RUN AGAIN', 640, 462, 24, PALETTE.text, 'center');
    }
    text('Tip: hide in a haystack (↓) when Gus closes in — and grab the corn.', 640, 516, 17, PALETTE.gold, 'center');
  }

  function drawHideHint(state) {
    for (const item of state.obstacles) {
      if (item.active && item.kind === KIND_HAYSTACK && item.x > TURKEY.x - 40 && item.x < TURKEY.x + 260) {
        text('PRESS ↓ TO HIDE!', item.x + item.w / 2, item.y - 26, 20, PALETTE.gold, 'center');
      }
    }
  }

  function draw(state, screen, best, overEscaped) {
    const scroll = state.distance * PX_PER_METRE;
    frame();
    if (state.zoneKind === 'kitchen') drawKitchen();
    else drawGroundOutdoors(scroll, state.zoneKind);
    for (const item of state.obstacles) {
      if (item.active) drawObstacle(item, state.time);
    }
    for (const item of state.pickups) {
      if (item.active) drawPickup(item, state.time);
    }
    if (screen !== SCREEN_TITLE) drawFarmer(state);
    drawTurkey(state);
    if (screen === SCREEN_PLAY || screen === SCREEN_PAUSED) {
      drawHud(state, best);
      drawHideHint(state);
    }
    if (screen === SCREEN_TITLE) {
      // A calm turkey waiting on the title screen, farmer nowhere in sight yet.
      drawTitle(state, best);
    } else if (screen === SCREEN_PAUSED) {
      drawPaused();
    } else if (screen === SCREEN_OVER) {
      drawOver(state, best, overEscaped);
    }
  }

  return { draw, resize };
}
