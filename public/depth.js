// A little depth: the mountains stand still, and the closer something is, the further it moves, see PLANES in scene.js.
// The direction comes from the mouse, `parallax` in config.json turns that off, or in the Android app from its sensors (event `tilt`).
const REACH = {                          // columns and rows at most, against the direction of the eye
  far: [0, 0], middle: [-2, -1], land: [-3, -1.5], bank: [-5, -2.5], towers: [-4, -2], hall: [-5.5, -2.5], corners: [-7, -3.5], wall: [-8.5, -4], signs: [-5.5, -2.5], fore: [-11, -5],
};
const LOOSE = ['towers', 'corners'];     // they join the hall before somebody plays on all of them
const LAZY = 160;                        // milliseconds, how slowly the picture follows

/** Splits the picture into planes, `links` stay on the hall. Returns what puts them in their place again after the size has changed. */
export function deepen(scene, canvas, links) {
  const names = Object.keys(REACH), at = names.indexOf('hall'), place = [0, 0], goal = [0, 0];
  const sheets = Object.fromEntries(names.map(name => [name, name === 'hall' ? canvas : document.createElement('canvas')])), list = Object.values(sheets);
  canvas.before(...list.slice(0, at));
  canvas.after(...list.slice(at + 1));

  // Whole device pixels keep the edges sharp
  const show = () => names.forEach(name => {
    const { hall, [name]: own } = REACH, apart = LOOSE.includes(name) ? scene.apart() : 1;
    const moved = scene.moved[name] = own.map((most, i) => Math.round((hall[i] + (most - hall[i]) * apart) * place[i] * scene.scale * devicePixelRatio) / devicePixelRatio);
    for (const node of [sheets[name], name === 'hall' && links]) if (node) node.style.translate = moved.map(value => `${value}px`).join(' ');
  });
  scene.split(sheets, ...[0, 1].map(i => Math.max(...Object.values(REACH).map(reach => Math.abs(reach[i])))), show);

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
