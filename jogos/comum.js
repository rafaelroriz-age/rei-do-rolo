import { Surface } from '../motor/index.js';

export const heart = Surface.bake(11, 10, s => {
  s.circle(3, 3, 2.4, 10); s.circle(7, 3, 2.4, 10); s.poly([[1, 4], [10, 4], [5.5, 9]], 10); s.rect(2, 2, 2, 1, 30); s.pset(2, 3, 30); s.outline(0);
});
const empty = Uint8Array.from({ length: 256 }, (_, c) => c === 10 || c === 30 ? 1 : c);
export const hearts = (s, n, max, x = 5, y = 5) => { for (let i = 0; i < max; i++) s.sprite(heart, x + i * 12, y, { map: i < n ? undefined : empty }); };

export const FX = {
  jump: { duty: .25, f: [260, 560], t: .14, v: .22 },
  coin: { duty: .5, f: [988, 1319], arp: .06, t: .22, v: .2, hold: .3 },
  hit: { wave: 'noise', f: [5000, 700], t: .2, v: .5 },
  hurt: { duty: .125, f: [420, 90], t: .35, v: .35 },
  boom: { wave: 'noise', f: [2600, 200], t: .5, v: .7 },
  zap: { duty: .125, f: [1500, 500], t: .08, v: .1 },
  roll: { wave: 'saw', f: [110, 330], t: .16, v: .2 },
  power: { duty: .25, f: [523, 659, 784, 1047], arp: .06, t: .34, v: .22, hold: .5 },
  start: { duty: .5, f: [392, 523, 784], arp: .08, t: .36, v: .22, hold: .5 },
  step: { wave: 'noise', f: [900, 500], t: .04, v: .15 },
};

/** Letreiro grande de abertura, com contorno e sombra. */
export const logo = (s, str, y, c = 13, shadow = 10, scale = 3) => s.text(str, s.w / 2, y, c, { scale, align: 'center', outline: 0, shadow });
export const blink = (E, s, str, y, c = 7) => { if (E.frame % 60 < 40) s.text(str, s.w / 2, y, c, { align: 'center', outline: 0 }); };
export const hash = (x, y = 0) => { let h = Math.imul(x + 101, 374761393) ^ Math.imul(y + 57, 668265263); h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
/** Serra que se repete a cada `w` pixels, para usar em camadas de paralaxe. */
export const ridge = (w, h, c, waves, base) => Surface.bake(w, h, s => {
  for (let x = 0; x < w; x++) { const y = Math.round(base + waves.reduce((t, [n, a, p]) => t + Math.sin(x / w * 6.28318 * n + p) * a, 0)); s.rect(x, y, 1, h - y, c); }
});
export const parallax = (s, img, y, off) => { for (let x = -(((off % img.w) + img.w) % img.w); x < s.w; x += img.w) s.sprite(img, x, y); };
