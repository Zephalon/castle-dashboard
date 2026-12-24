// A little depth: mountains and hills shift against the castle, and so does whatever passes in front of it. The castle itself stays where it is.
// The direction comes from the mouse, `parallax` in config.json turns that off, or in the Android app from its sensors (event `tilt`).
const REACH = { far: [6, 3], middle: [3, 1.5], fore: [-4, 0] };   // columns and rows at most: what is far away follows the eye, what is close gives way
const LAZY = 160;                                                 // milliseconds, how slowly the picture follows

/** Splits the picture into planes. Returns what puts them in their place again after the size has changed. */
export function deepen(scene, canvas) {
  const planes = Object.fromEntries(Object.keys(REACH).map(name => [name, document.createElement('canvas')])), place = [0, 0], goal = [0, 0];
  canvas.before(planes.far, planes.middle);
  canvas.after(planes.fore);
  scene.split(planes, Math.max(...Object.values(REACH).flat().map(Math.abs)));

  // Whole device pixels keep the edges sharp
  const show = () => Object.entries(REACH).forEach(([name, reach]) => {
    planes[name].style.translate = reach.map((most, i) => `${Math.round(most * place[i] * scene.scale * devicePixelRatio) / devicePixelRatio}px`).join(' ');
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
