// A great event from a world of cubes, small scenes in blocks.js. See visitors.js for how the great events take turns and magic.js for spells on the castle.
import { builder, cube, hisser, kitty } from './cast.js';
import { INK, Painter, WHITE, chance, clamp, mix, puff, ramp, range } from './pixels.js';
import { guest } from './stages.js';
import { FLOOR } from './watch.js';

const CELL = 5, AREA = { left: 100, top: 17, columns: 40, rows: 25 }, TURNS = 2, BACK = 43.4, SPREAD = 2.6;     // of the great cubes: size, place in the castle, and seconds
const BOOM = 21, HOLE = [241, 117, 13], REPAIR = 29.4, EACH = 0.42;                                            // second, column, row and radius, and when the cubes go back
const small = new Painter(), big = new Painter(), relief = new Painter();

/** The cells that are missing after the bang, those in the lowest row come back first. */
const MISSING = range(AREA.columns * AREA.rows, i => [i % AREA.columns, Math.floor(i / AREA.columns)])
  .filter(([column, row], i) => Math.hypot(AREA.left + (column + 0.5) * CELL - HOLE[0], AREA.top + (row + 0.5) * CELL - HOLE[1]) < HOLE[2] + (chance(i, 781) - 0.5) * 4).sort((a, b) => b[1] - a[1] || a[0] - b[0]);
const returns = i => REPAIR + i * EACH * 24 / MISSING.length;

/** Has this part of the castle turned into cubes? The change runs from one side to the other. */
const turned = (time, column, part) => {
  const late = (column / AREA.columns * 0.8 + chance(column * 7 + part, 782) * 0.2) * SPREAD;
  return time > TURNS + late && time < BACK + late;
};

/** Every five pixels become one, and each of them gets edges like a cube. */
export function blocky(p, stage, scene, { time }) {
  const { left, top } = scene, { columns, rows } = AREA, x = left + AREA.left, y = top + AREA.top, wide = columns * CELL, high = rows * CELL, parts = 5, part = high / parts;
  if (relief.canvas.width !== wide) relief.reset(wide, high), range(columns, i => relief.faded(0.13, () => relief.rect(i * CELL, 0, 1, high, WHITE)).faded(0.2, () => relief.rect(i * CELL + CELL - 1, 0, 1, high, INK))), range(rows, i => relief.faded(0.2, () => relief.rect(0, i * CELL, wide, 1, WHITE)).faded(0.3, () => relief.rect(0, i * CELL + CELL - 1, wide, 1, INK)));
  const { context: tiny } = small.reset(columns, rows), { context } = big.reset(wide, high);
  tiny.imageSmoothingEnabled = context.imageSmoothingEnabled = p.context.imageSmoothingEnabled = false;
  tiny.drawImage(stage.canvas, x, y, wide, high, 0, 0, columns, rows);
  context.drawImage(small.canvas, 0, 0, wide, high);
  context.globalCompositeOperation = 'source-atop', big.stamp(relief), context.globalCompositeOperation = 'source-over';
  if (time > BOOM) MISSING.forEach(([column, row], i) => time < returns(i) && context.clearRect(column * CELL, row * CELL, CELL, CELL));
  if (time > TURNS + SPREAD && time < BACK) return void p.context.drawImage(big.canvas, x, y);
  range(columns, column => range(parts, i => {
    const cubes = turned(time, column, i);
    p.context.drawImage((cubes ? big : stage).canvas, cubes ? column * CELL : x + column * CELL, cubes ? i * part : y + i * part, CELL, part, x + column * CELL, y + i * part, CELL, part);
  }));
}

/** `layer` 'sky': the sun has corners now. 'castle': who is on the terrace. 'river': whatever flies around in front of everything. */
export function paintBlocks(p, scene, visit, layer) {
  const { time, takes } = visit, { left, top, clock } = scene, there = ramp(time, TURNS, TURNS + 2) - ramp(time, BACK, BACK + 2);
  if (layer === 'sky') return paintSquares(p, scene, there);
  p.origin(left, top);
  if (layer === 'castle') paintSquad(p, scene, time, takes);
  else {
    const age = time - BOOM, tones = scene.colours.stone;
    // Every cube lies around on the terrace until it is thrown back into its place
    if (age > 0) MISSING.forEach(([column, row], i) => {
      const home = [AREA.left + column * CELL, AREA.top + row * CELL], goal = 218 + chance(i, 783) * 58, floor = FLOOR - CELL + 1 - (i % 5 === 0 ? 4 : 0), falls = 0.9 + chance(i, 784) * 0.5, way = clamp(age / falls), late = clamp((time - returns(i) + 0.45) / 0.45);
      if (late >= 1) return;
      const fx = home[0] + (goal - home[0]) * way, fy = home[1] + (floor - home[1]) * way ** 2 - Math.sin(way * Math.PI) * (26 + chance(i, 785) * 30);
      cube(p, Math.round(fx + (home[0] - fx) * late), Math.round(fy + (home[1] - fy) * late - Math.sin(late * Math.PI) * 9), late > 0.7 ? CELL : CELL - 1, i % 6 === 4 ? scene.dim(0, 0.4)([170, 220, 236]) : tones[i % 3]);
    });
    if (age > 0 && age < 0.25) p.faded(0.8, () => p.glow(HOLE[0], 126, 40, 1, WHITE));
    if (age > 0 && age < 2.4) range(26, i => { const angle = i * 2.4, far = Math.sqrt(age) * (10 + chance(i, 786) * 18); p.faded((1 - age / 2.4) * 0.8, () => puff(p, Math.round(HOLE[0] - 4 + Math.cos(angle) * far), Math.round(128 + Math.sin(angle) * far * 0.6 - age * 5), 2 + i % 3, i % 3 ? scene.steam(0.8) : scene.steam(0.4))); });
    // A white rim around the one that has just come back
    MISSING.forEach(([column, row], i) => { const fresh = time - returns(i); if (fresh > 0 && fresh < 0.2) p.faded(0.8, () => p.rect(AREA.left + column * CELL, AREA.top + row * CELL, CELL, CELL, WHITE)); });
    if (there > 0 && there < 1) range(30, i => { const beat = Math.floor(clock * 8); p.faded(0.7, () => p.rect(110 + chance(i, beat) * 180, 40 + chance(i + 40, beat) * 100, 2, 2, i % 2 ? WHITE : [150, 236, 150])); });
  }
  p.origin();
}

/** Three green fellows, a bang, and one who puts everything in order again. */
function paintSquad(p, scene, time, takes) {
  const { clock } = scene, man = guest(time, 6, takes - 2, time < BOOM + 4 ? 164 : 164 + ramp(time, BOOM + 4, REPAIR - 0.6) * 58, false, 13), fixes = time > REPAIR - 0.5 && time < REPAIR + 24 * EACH + 0.5, cat = guest(time, BOOM + 2.4, takes - 3, 232, false, 26);
  [236, 249, 262].forEach((goal, i) => {
    const flees = BOOM + 4.2 + i * 0.3, first = i === 0, who = guest(time, 7 + i * 1.6, first ? 99 : flees + (290 - goal) / 24, goal, true, time > flees ? 24 : 6, 6, 11);
    if (who.here && !(first && time > BOOM)) hisser(p, scene, who, { fuse: first ? ramp(time, BOOM - 3, BOOM) : 0, hop: !first && time > BOOM && time < BOOM + 0.6 ? 4 : 0 });
  });
  if (cat.here) kitty(p, scene, cat);
  if (man.here) builder(p, scene, { ...man, walks: man.walks || time > BOOM + 4 && time < REPAIR - 0.6, right: man.walks ? man.right : true }, { works: fixes, holds: fixes ? scene.colours.stone[1] : null, hop: time > BOOM && time < BOOM + 0.7 ? Math.sin((time - BOOM) / 0.7 * Math.PI) * 6 : 0 });
  if (fixes) p.faded(0.5, () => p.dot(238 + Math.floor(clock * 9) % 8, FLOOR - 9, WHITE));
}

/** Sun, moon and clouds with corners. */
function paintSquares(p, scene, there) {
  const { heaven: { sun, x, y }, width, top, clock, state } = scene, bright = there * (1 - state.cover * 0.85), clouds = mix(scene.colours.sky2, WHITE, 0.65);
  if (sun || state.altitude < -7) p.faded(bright, () => {
    const half = sun ? 10 : 8, [light, body, edge] = sun ? [[255, 252, 232], [255, 240, 184], [255, 218, 132]] : [[246, 240, 218], [226, 222, 204], [186, 184, 176]];
    p.rect(x - half, y - half, half * 2, half * 2, edge).rect(x - half + 2, y - half + 2, half * 2 - 4, half * 2 - 4, body).rect(x - half + 4, y - half + 4, half * 2 - 8, half * 2 - 8, light);
    if (!sun) p.rect(x - 4, y - 3, 3, 3, edge).rect(x + 1, y + 1, 4, 3, edge).rect(x + 2, y - 5, 2, 2, edge);
  });
  range(Math.ceil(width / 90), i => {
    const at = (chance(i, 791) * width + i * 90 + clock * 1.6) % (width + 60) - 50, row = Math.max(top + 26 + i % 3 * 9, scene.clearance(at + 20, 24) + 4);
    p.faded(there * (0.85 - state.night * 0.5), () => p.rect(at, row + 5, 45, 5, clouds).rect(at + 5 + i % 2 * 5, row, 25, 5, clouds).rect(at - 5, row + 10, 40, 5, mix(clouds, scene.colours.sky1, 0.3)));
  });
}
