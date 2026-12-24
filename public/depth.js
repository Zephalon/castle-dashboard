// A little depth: the mountains stand still, and the closer something is, the further it moves: hills, castle, and whatever passes in front of it.
// The direction comes from the mouse, `parallax` in config.json turns that off, or in the Android app from its sensors (event `tilt`).
const REACH = { middle: [-2, -1], castle: [-5, -3], fore: [-8, -3] };   // columns and rows at most, against the direction of the eye
const LAZY = 160;                                                       // milliseconds, how slowly the picture follows

/** Splits the picture into planes, `links` stay on the castle. Returns what puts them in their place again after the size has changed. */
export function deepen(scene, canvas, links) {
  const planes = Object.fromEntries(['far', 'middle', 'fore'].map(name => [name, document.createElement('canvas')])), place = [0, 0], goal = [0, 0];
  const moved = { middle: [planes.middle], castle: [canvas, links].filter(Boolean), fore: [planes.fore] };
  canvas.before(planes.far, planes.middle);
  canvas.after(planes.fore);
  scene.split(planes, ...[0, 1].map(i => Math.max(...Object.values(REACH).map(reach => Math.abs(reach[i])))));

  // Whole device pixels keep the edges sharp
  const show = () => Object.entries(REACH).forEach(([name, reach]) => {
    const translate = reach.map((most, i) => `${Math.round(most * place[i] * scene.scale * devicePixelRatio) / devicePixelRatio}px`).join(' ');
    for (const { style } of moved[name]) style.translate = translate;
  });
  let last = null;
  const step = now => {
    const share = 1 - Math.exp((last ?? now - 16) / LAZY - now / LAZY), rests = goal.every((value, i) => Math.abs(value - place[i]) < 0.004);
    goal.forEach((value, i) => { place[i] = rests ? value : place[i] + (value - place[i]) * share; });
    show();
    last = rests ? null : now;
    if (!rests) requestAnimationFrame(step);
  };
  /** Where the eye is, from -1 (left, top) to 1. */
  const aim = (...eye) => {
    eye.forEach((value, i) => { goal[i] = Math.max(-1, Math.min(1, value)); });
    if (last === null) last = performance.now() - 16, requestAnimationFrame(step);
  };
  addEventListener('pointermove', ({ pointerType, clientX, clientY }) => pointerType === 'mouse' && aim(clientX / innerWidth * 2 - 1, clientY / innerHeight * 2 - 1));
  document.documentElement.addEventListener('pointerleave', () => aim(0, 0));
  addEventListener('tilt', ({ detail }) => aim(...detail));
  return show;
}
