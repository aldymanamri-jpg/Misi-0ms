// Thumbnail: the burning WC door + a huge shocked "lu" + the mascot, same toon style as the film
import { TAU } from '/core/lib.js';
import { INK, init, frame, push, pop, translate, scale, rotate, reset, shape, fillOnly, rr, text, g } from './toon.js';
import { lu } from './cast.js';
import { wcDoor, ember, gayung } from './cast2.js';
const W = 1920, H = 1080; init(document.getElementById('c'));
await Promise.all(['800 40px "Baloo 2"', '400 40px "Titan One"'].map(f => document.fonts.load(f, 'Aa')));
const { tahuAt } = await import('./mascot.js');
window.DUR = 1;
window.render = t => {
  frame(t); g.setTransform(1, 0, 0, 1, 0, 0);
  const gr = g.createRadialGradient(560, 620, 50, 560, 620, 1500); gr.addColorStop(0, '#ff8c42'); gr.addColorStop(1, '#b3121f');
  g.fillStyle = '#d62828'; g.fillRect(0, 0, W, H);
  reset(); for (let i = 0; i < 18; i++) { push(); translate(560, 640); rotate(i / 18 * TAU + .1); fillOnly([[0, 0], [2600, -230], [2600, 230]], i % 2 ? '#f0553a' : '#c1121f', { boil: .2 }); pop(); }
  // door on fire, bucket and dipper in front
  reset(); push(); translate(560, 1130); scale(1.05); wcDoor(0, 0, 1, t, { fireK: 1.5, glow: .55, steam: 1 }); pop();
  reset(); push(); translate(250, 1090); ember(0, 0, 1.25, t); pop();
  reset(); push(); translate(250, 840); gayung(0, 0, 1.1, -.5); pop();
  // the huge shocked face
  const s = 2.35; reset(); push(); translate(1420 - 4 * s, 600 + 372 * s);
  lu({ x: 0, y: 0, s, face: -1, t, eyeS: 1.55, pupil: 2.3, lid: 0, brow: { inner: 1, up: .8 }, mouth: { o: .85, sm: -.7, w: 1.05 }, sweat: .35, look: [-.6, 0], headTilt: .05, armF: { h: [66, -100], bend: -40 }, armB: { h: [-54, -100], bend: 40 } });
  pop();
  tahuAt(1770, 900, 300, 'shocked', 2, t, .06);
  // title
  reset(); push(); translate(560, 150); rotate(-.05); text('CEBOK PAKE', 0, 0, { font: '400 140px "Titan One"', fill: '#fff', outlineW: 22 }); pop();
  reset(); push(); translate(600, 320); rotate(-.05); text('KUAH?!', 0, 0, { font: '400 210px "Titan One"', fill: '#ffd166', outlineW: 26 }); pop();
  reset(); push(); translate(1740, 60); rotate(.03); shape(rr(-130, -34, 260, 68, 16), { fill: '#264653', lw: 6 }); text('KHAYALAN', 0, 2, { font: '800 38px "Baloo 2"', fill: '#fff6e0' }); pop();
};
window.READY = true;
