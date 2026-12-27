// CASARÃO — primeira pessoa. Mostra: raycaster sobre um TileMap comum, portas, neblina, personagens que encaram a câmera, minimapa.
import { Surface, TileMap, Raycaster, World, Particles, approach, clamp } from '../motor/index.js';
import { hearts, FX, logo, blink, hash } from './comum.js';

/* ---------- texturas 32×32 ---------- */
const T = f => Surface.bake(32, 32, f);
const cal = s => { s.rect(0, 0, 32, 32, 14); s.dither(0, 0, 32, 32, 18, .16); s.rect(0, 0, 32, 2, 16); s.rect(0, 22, 32, 10, 25); s.rect(0, 22, 32, 1, 26); s.rect(0, 30, 32, 2, 24); s.rect(0, 21, 32, 1, 18); };
const parede = T(s => { cal(s); s.line(22, 6, 20, 10, 18); s.line(20, 10, 23, 14, 18); });
const janela = T(s => { cal(s); s.rect(6, 3, 20, 18, 24); s.rect(8, 5, 16, 14, 1); s.circle(19, 9, 3, 14); for (const [x, y] of [[10, 7], [12, 14], [21, 16]]) s.pset(x, y, 7); s.rect(15, 5, 2, 14, 25); s.rect(8, 11, 16, 2, 25); s.rect(5, 20, 22, 2, 26); });
const quadro = T(s => { cal(s); s.rect(8, 3, 16, 17, 12); s.rect(8, 3, 16, 1, 13); s.rect(10, 5, 12, 13, 8); s.ball(16, 10, 3.4, 4, [16, 18]); s.poly([[11, 18], [21, 18], [19, 14], [13, 14]], 1); s.pset(15, 10, 10); s.pset(17, 10, 10); });
const madeira = T(s => { for (let i = 0; i < 4; i++) { s.rect(i * 8, 0, 8, 32, i % 2 ? 16 : 15); s.rect(i * 8, 0, 1, 32, 17); s.rect(i * 8 + 7, 0, 1, 32, 8); for (let k = 0; k < 3; k++) s.rect(i * 8 + 2 + hash(i, k) * 3, hash(k, i) * 26, 1, 5, 8); } s.rect(0, 0, 32, 3, 17); s.rect(0, 28, 32, 4, 15); });
const estante = T(s => { s.rect(0, 0, 32, 32, 15); for (let r = 0; r < 4; r++) { s.rect(1, 1 + r * 8, 30, 6, 0); let x = 2; for (let k = 0; x < 29; k++) { const w = 2 + (hash(k, r) * 2 | 0), h = 4 + (hash(r, k) * 2 | 0); s.rect(x, 7 + r * 8 - h, w, h, [10, 21, 25, 12, 29, 9, 20][hash(k, r + 5) * 7 | 0]); s.rect(x, 8 + r * 8 - h, w, 1, 13); x += w + (hash(k, r + 9) > .8 ? 2 : 0); } s.rect(0, 7 + r * 8, 32, 1, 17); } });
const porta = T(s => { s.rect(0, 0, 32, 32, 16); s.frame(0, 0, 32, 32, 15); for (const [x, y, h] of [[4, 3, 11], [18, 3, 11], [4, 17, 12], [18, 17, 12]]) { s.rect(x, y, 10, h, 15); s.rect(x + 1, y + 1, 9, h - 1, 17); } s.ball(29, 16, 1.6, 1.6, [12, 14]); });
const saida = T(s => { s.sprite(porta, 0, 0, { map: Uint8Array.from({ length: 256 }, (_, c) => ({ 15: 8, 16: 9, 17: 10 })[c] ?? c) }); s.rect(13, 12, 6, 8, 13); s.rect(15, 14, 2, 4, 0); });
const chao = T(s => { for (let i = 0; i < 4; i++) { s.rect(0, i * 8, 32, 8, i % 2 ? 16 : 17); s.rect(0, i * 8 + 7, 32, 1, 15); s.rect((i * 13 + 5) % 32, i * 8, 1, 8, 15); s.rect((i * 7 + 14) % 26, i * 8 + 3, 5, 1, i % 2 ? 15 : 16); } });
const teto = T(s => { s.rect(0, 0, 32, 32, 15); s.dither(0, 0, 32, 32, 8, .3); s.rect(0, 0, 32, 6, 16); s.rect(0, 5, 32, 1, 8); });

/* ---------- personagens ---------- */
const fantasma = [0, 1].map(f => Surface.bake(34, 42, s => {
  s.ball(16.5, 15, 12, 13, [4, 5, 6, 7]); s.rect(5, 15, 24, 16, 6); s.dither(5, 15, 7, 16, 7, .6); s.dither(22, 15, 7, 16, 5, .7); for (let i = 0; i < 4; i++) { const x = 5 + i * 6, h = 5 + (i + f) % 2 * 4; s.poly([[x, 31], [x + 6, 31], [x + 3, 31 + h]], 6); }
  s.ellipse(12, 14, 2.6, 4, 0); s.ellipse(21, 14, 2.6, 4, 0); s.pset(12, 13, 10); s.pset(21, 13, 10); s.ellipse(16.5, 23, 3, f ? 4 : 2.6, 0); s.poly([[4, 20], [0, 26], [5, 27]], 5); s.poly([[29, 20], [33, 26], [29, 27]], 5);
}));
const morcego = [0, 1].map(f => Surface.bake(34, 22, s => { const y = f ? 2 : 17; for (const d of [-1, 1]) { s.poly([[16.5 + d * 2, 8], [16.5 + d * 9, y], [16.5 + d * 16, y + 3], [16.5 + d * 10, 12], [16.5 + d * 3, 14]], 28); s.line(16.5 + d * 3, 9, 16.5 + d * 9, y, 29); } s.ball(16.5, 11, 4.4, 5, [28, 29, 30]); s.rect(14, 9, 2, 2, 13); s.rect(18, 9, 2, 2, 13); s.poly([[13, 7], [13, 2], [16, 6]], 28); s.poly([[20, 7], [20, 2], [17, 6]], 28); s.outline(0); }));
const vela = [0, 1, 2].map(k => Surface.bake(26, 48, s => { s.rect(12, 20, 2, 24, 12); s.rect(12, 20, 1, 24, 13); s.ellipse(13, 45, 7, 2, 12); s.rect(3, 22, 20, 2, 12); s.rect(3, 22, 20, 1, 13); for (const x of [3, 11, 19]) { s.rect(x, 12, 4, 10, 14); s.rect(x + 3, 12, 1, 10, 18); if (k) { s.ellipse(x + 1.5, 7.5, 1.9, 3.4 + (k === 2 ? .6 : 0), 11); s.ellipse(x + 1.5, 8.5, 1.1, 2, 14); } } s.outline(0); }));
const vaso = Surface.bake(26, 38, s => { s.poly([[7, 24], [19, 24], [17, 37], [9, 37]], 10); s.rect(7, 24, 3, 12, 11); s.rect(6, 22, 14, 3, 11); for (const [x, y] of [[3, 8], [8, 2], [14, 1], [20, 5], [23, 11]]) { s.line(13, 22, x, y, 21); s.ellipse(x, y + 2, 2.4, 3.6, 21); s.ellipse(x, y + 1, 1.2, 2, 22); } s.outline(0); });
const vida = Surface.bake(20, 20, s => { s.ball(6, 6, 4.6, 4.6, [9, 10, 11, 30]); s.ball(13, 6, 4.6, 4.6, [9, 10, 11]); s.poly([[2, 8], [17.5, 8], [9.7, 18]], 10); s.outline(0); });
const mamona = Surface.bake(12, 12, s => { s.ball(5.5, 5.5, 4, 4, [20, 21, 22, 23]); s.outline(19); });
const estilingue = [0, 1].map(f => Surface.bake(72, 70, s => {
  s.poly([[24, 70], [54, 70], [47, 44], [32, 42]], 18); s.poly([[45, 70], [54, 70], [47, 44], [42, 43]], 17); s.poly([[18, 70], [60, 70], [57, 62], [21, 62]], 25);
  s.poly([[35, 52], [43, 52], [42, 32], [36, 32]], 16); s.poly([[36, 36], [41, 34], [22, 10], [16, 13]], 16); s.poly([[37, 34], [42, 36], [62, 13], [56, 10]], 15); s.line(17, 13, 36, 35, 17); s.line(18, 13, 37, 35, 17);
  const y = f ? 14 : 34, k = f ? 12 : 26; for (const d of [0, 1]) { s.line(19, 12 + d, 34, y + d, 10); s.line(59, 12 + d, 44, y + d, 9); } s.rect(34, y - 2, 11, 5, 8); if (!f) s.ball(39, k + 7, 4, 4, [20, 21, 22, 23]);
  for (const q of [45, 50, 55]) s.rect(33, q, 13, 4, 18), s.rect(33, q + 3, 13, 1, 16); s.outline(0);
}));

export const PLANTA = [
  'WWJWWWWQWWWWLLLLLLLL', 'W.....W.....L.....fL', 'W.v...W..h..L......L', 'J.....D..f..D.....vL', 'Wp.f..W.....L......L', 'W.....W.....L..b..pL', 'WWWDWWWWDWWWWWWDWWWW',
  'Qp.......p........pQ', 'X..P......f....b...J', 'Wp.......p........pW', 'WWWDWWWMMMMDMMMWDWWW', 'W.....WM......MW...W', 'W..b..WM.f..f.MW.h.W', 'J.....WM......MW...W', 'Wh...pWMp.v..pMWpf.W', 'WWWJWWWMMMMMMMMWWQWW'];
const legend = { W: { solid: true, tex: parede }, J: { solid: true, tex: janela }, Q: { solid: true, tex: quadro }, M: { solid: true, tex: madeira }, L: { solid: true, tex: estante }, D: { solid: true, door: true, tex: porta }, X: { solid: true, exit: true, tex: saida } };

const MUSICA = { bpm: 84, tracks: [
  { wave: 'pulse', duty: .125, v: .07, notes: 'A4 - . E4 - . F4 - | - . D#4 - . . . . | A4 - . E4 - . C5 - | - . B4 - - - . . | G#4 - . E4 - . F4 - | - . D4 - . . . . | C4 - . D#4 - . E4 - | - - - - . . . .' },
  { wave: 'tri', v: .38, notes: 'A2 - - - . . A2 . | . . G#2 - . . . . | A2 - - - . . E2 . | . . E2 - . . . . | D2 - - - . . D2 . | . . D#2 - . . . . | E2 - - - . . G#2 . | A2 - - - . . . .' },
  { wave: 'drum', v: .12, notes: 'h . . . h . . . h . . . h . h . k . . . . . . . . . . . . . . .' }] };

export default function casarao(E) {
  const titulo = () => {
    const map = new TileMap({ rows: PLANTA, legend }), ray = new Raycaster({ map, floor: chao, ceil: teto, fog: 10 }); for (const c of 'Pfbvhp') map.take(c);
    return {
      init() { E.sound.play(MUSICA); }, update() { if (E.input.pressed('a') || E.input.pressed('start')) { E.sfx(FX.start); E.go(jogo()); } },
      draw(s) { const t = E.frame; ray.draw(s, { x: 40 + t * .25 % 200, y: 136, angle: Math.sin(t * .01) * .35 }, [{ x: 100 + t * .25 % 200, y: 136 + Math.sin(t * .03) * 10, img: fantasma[t >> 4 & 1], size: .75, lift: .12 + Math.sin(t * .05) * .04, ghost: .8 }]); logo(s, 'Casarão', 28, 13, 9, 4); blink(E, s, 'Aperte A', 172); },
    };
  };
  const jogo = () => {
    const map = new TileMap({ rows: PLANTA, legend }), ray = new Raycaster({ map, floor: chao, ceil: teto, fog: 8.5 }), world = new World();
    const c0 = map.take('P')[0], meio = o => ({ x: o.x + 5, y: o.y + 5 }), p = world.add({ tag: 'p', ...meio(c0), w: 6, h: 6, vx: 0, vy: 0, a: 0, hp: 5, inv: 0, tiro: 0, passo: 0, kx: 0, ky: 0 });
    let acesas = 0, tempo = 0, aviso = 'Acenda 3 castiçais', avisoT = 170, saiu = false, abrindo = []; const visto = new Set(), cx = o => ({ x: o.x + o.w / 2, y: o.y + o.h / 2 }), fala = (m, d = 110) => { aviso = m; avisoT = d; };
    map.take('v').forEach(o => world.add({ tag: 'vela', ...meio(o), w: 6, h: 6, vis() { return { img: vela[this.on ? 1 + (E.frame >> 3 & 1) : 0], size: .8, glow: this.on }; } }));
    map.take('h').forEach(o => world.add({ tag: 'vida', ...meio(o), w: 6, h: 6, vis: () => ({ img: vida, size: .3, lift: .12 + Math.sin(E.frame * .07) * .04 }) }));
    map.take('p').forEach(o => world.add({ tag: 'vaso', ...meio(o), w: 6, h: 6, vis: () => ({ img: vaso, size: .62 }) }));
    const bicho = (o, d) => world.add({
      tag: 'bicho', ...meio(o), w: 6, h: 6, vx: 0, vy: 0, kx: 0, ky: 0, flash: 0, t: o.tx * 9, ...d,
      update() {
        this.t++; this.flash = Math.max(0, this.flash - 1); const a = cx(this), b = cx(p), dist = Math.hypot(a.x - b.x, a.y - b.y); this.acorda = dist < 110 && ray.sees(a, b) ? 200 : Math.max(0, (this.acorda || 0) - 1);
        const g = Math.atan2(b.y - a.y, b.x - a.x) + Math.sin(this.t * .04) * this.ginga, v = this.acorda ? this.vel : 0; this.vx = Math.cos(g) * v + this.kx; this.vy = Math.sin(g) * v + this.ky; this.kx *= .86; this.ky *= .86; map.move(this);
      },
    });
    map.take('f').forEach(o => bicho(o, { hp: 2, vel: .42, ginga: .5, vis() { return { img: fantasma[this.t >> 4 & 1], size: .78, lift: .1 + Math.sin(this.t * .06) * .05, ghost: this.flash ? 0 : .82, solid: this.flash > 2 ? 10 : undefined }; } }));
    map.take('b').forEach(o => bicho(o, { hp: 1, vel: .68, ginga: 1.3, vis() { return { img: morcego[this.t >> 2 & 1], size: .4, lift: .42 + Math.sin(this.t * .1) * .1, solid: this.flash > 2 ? 7 : undefined }; } }));
    const atira = () => {
      p.tiro = 20; E.sfx({ duty: .25, f: [700, 180], t: .1, v: .2 }); const c = cx(p);
      world.add({ tag: 'tiro', x: c.x - 1 + Math.cos(p.a) * 4, y: c.y - 1 + Math.sin(p.a) * 4, w: 3, h: 3, vx: Math.cos(p.a) * 3.4, vy: Math.sin(p.a) * 3.4, vida: 60, vis: () => ({ img: mamona, size: .1, lift: .4, glow: true }),
        update() { for (let i = 0; i < 2 && !this.dead; i++) { this.x += this.vx / 2; this.y += this.vy / 2; if (map.atPixel(this.x + 1, this.y + 1).solid || !--this.vida) { this.dead = true; po(this, 3, [18, 17]); } const b = world.hit({ x: this.x - 2, y: this.y - 2, w: 7, h: 7 }, 'bicho'); if (b && !this.dead) { this.dead = true; b.hp--; b.flash = 8; b.kx = this.vx * .5; b.ky = this.vy * .5; b.acorda = 200; E.sfx(FX.hit); if (b.hp <= 0) { b.dead = true; po(b, 14, [7, 6, 5, 4]); E.sfx({ duty: .125, f: [900, 120], t: .4, v: .2 }); } } } } });
    };
    const po = (o, n, cores) => { for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, v = Math.random() * .8, img = Surface.bake(2, 2, s => s.clear(cores[i % cores.length])); world.add({ x: o.x + 2, y: o.y + 2, w: 1, h: 1, l: .3 + Math.random() * .3, vl: .01 + Math.random() * .02, t: 26, update() { this.x += Math.cos(a) * v; this.y += Math.sin(a) * v; this.l += this.vl; this.vl -= .002; if (!--this.t || this.l < 0) this.dead = true; }, vis() { return { img, size: .035, lift: this.l, glow: true }; } }); } };
    p.update = () => {
      const I = E.input, c = cx(p); if (saiu) return; p.inv = Math.max(0, p.inv - 1); p.tiro = Math.max(0, p.tiro - 1); const lado = I.held('b') ? I.x * .8 : 0; if (!I.held('b')) p.g = approach(p.g || 0, I.x * .046, .008); else p.g = approach(p.g || 0, 0, .012); p.a += p.g;
      const f = -I.y * (I.y > 0 ? .7 : 1.05); p.vx = Math.cos(p.a) * f - Math.sin(p.a) * lado + p.kx; p.vy = Math.sin(p.a) * f + Math.cos(p.a) * lado + p.ky; p.kx *= .84; p.ky *= .84; if (f || lado) { p.passo += .16; if (Math.floor(p.passo / 3.14) !== Math.floor((p.passo - .16) / 3.14)) E.sfx(FX.step); } map.move(p);
      if (I.pressed('a') && p.tiro < 5) atira();
      for (const d of [8, 14]) { const tx = Math.floor((c.x + Math.cos(p.a) * d) / 16), ty = Math.floor((c.y + Math.sin(p.a) * d) / 16), t = map.at(tx, ty), k = ray.key(tx, ty); if (t.door && !ray.open.has(k)) { ray.open.set(k, .01); abrindo.push([tx, ty, k]); E.sfx({ wave: 'saw', f: [70, 120], t: .5, v: .18 }); } if (t.exit && d === 8) if (acesas >= 3) { saiu = true; E.sfx(FX.power); E.go(fim(true)); } else if (!avisoT) fala(`Faltam ${3 - acesas} castiçais`); }
      const v = world.items.find(o => o.tag === 'vela' && !o.on && Math.hypot(o.x - p.x, o.y - p.y) < 13); if (v) { v.on = true; acesas++; ray.fog += 1.3; E.sfx(FX.power); fala(acesas < 3 ? `Castiçal ${acesas} de 3` : 'A porta vermelha abriu!', 160); }
      const h = world.items.find(o => o.tag === 'vida' && Math.hypot(o.x - p.x, o.y - p.y) < 9); if (h && p.hp < 5) { h.dead = true; p.hp++; E.sfx(FX.coin); }
      const b = !p.inv && world.items.find(o => o.tag === 'bicho' && Math.hypot(o.x - p.x, o.y - p.y) < 8); if (b) { p.hp--; p.inv = 80; E.sfx(FX.hurt); E.hitstop(5); const d = Math.atan2(p.y - b.y, p.x - b.x); p.kx = Math.cos(d) * 2.4; p.ky = Math.sin(d) * 2.4; b.kx = -p.kx; b.ky = -p.ky; if (p.hp <= 0) { saiu = true; E.go(fim(false)); } }
    };
    const fim = venceu => ({
      init() { this.r = E.read('casarao', 0); this.novo = venceu && (!this.r || tempo < this.r); if (this.novo) E.save('casarao', tempo); if (venceu) E.screen.gradient(40, [[0, 25], [90, 30], [130, 13], [192, 14]]); else E.sound.stop(); }, update() { if (E.frame > 30 && (E.input.pressed('a') || E.input.pressed('start'))) E.go(venceu ? titulo() : jogo()); },
      draw(s) {
        if (venceu) { s.clear(40); s.circle(128, 128, 26, 14); s.rect(0, 130, 256, 62, 20); s.rect(0, 130, 256, 2, 21); s.poly([[70, 104], [128, 78], [186, 104]], 9); s.rect(78, 104, 100, 40, 8); for (const x of [88, 108, 142, 162]) s.rect(x, 112, 8, 10, 13); s.rect(124, 118, 10, 26, 13); } else { s.clear(0); s.sprite(fantasma[E.frame >> 4 & 1], 111, 96 + Math.sin(E.frame * .05) * 5, { scale: 1.6 }); }
        logo(s, venceu ? 'Amanheceu!' : 'Assombrado', 22, venceu ? 13 : 11, 9, 3); if (venceu) s.text(`Tempo ${(tempo / 60).toFixed(1)}s`, 128, 56, 7, { align: 'center', outline: 0 }); if (this.novo) s.text('Novo recorde!', 128, 68, 14, { align: 'center', outline: 0 }); blink(E, s, venceu ? 'A volta ao início' : 'A tenta de novo', 168);
      },
    });
    return {
      canPause: true, p, map, ray, world, get acesas() { return acesas; }, get saiu() { return saiu; },
      init() { E.sound.play(MUSICA); },
      update() { tempo++; if (avisoT) avisoT--; world.update(); abrindo = abrindo.filter(([x, y, k]) => { const v = ray.open.get(k) + .03; ray.open.set(k, v); if (v < 1) return true; map.set(x, y, '.'); }); const a = Math.floor(p.x / 16), b = Math.floor(p.y / 16); for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if (ray.sees(cx(p), { x: (a + i) * 16 + 8, y: (b + j) * 16 + 8 }) || Math.max(Math.abs(i), Math.abs(j)) < 2) visto.add(ray.key(a + i, b + j)); },
      draw(s) {
        const c = cx(p), bal = Math.sin(p.passo) * 1.6; ray.draw(s, { ...c, angle: p.a, bob: bal }, world.items.filter(o => o.vis).map(o => ({ x: o.x + o.w / 2, y: o.y + o.h / 2, ...o.vis() })));
        const rec = p.tiro > 8 ? 1 : 0; s.sprite(estilingue[rec], 116 + Math.cos(p.passo / 2) * 4, 128 + Math.abs(bal) * 2 + (p.tiro > 14 ? 6 : 0)); s.rect(127, 92, 3, 1, 14); s.rect(128, 91, 1, 3, 14);
        if (p.inv > 60) { s.dither(0, 0, 256, 192, 10, (p.inv - 60) / 40); }
        hearts(s, p.hp, 5); for (let i = 0; i < 3; i++) { s.rect(72 + i * 9, 9, 4, 7, i < acesas ? 14 : 2); if (i < acesas) s.rect(73 + i * 9, 5, 2, 4, E.frame & 8 ? 12 : 13); s.frame(71 + i * 9, 8, 6, 9, 0); }
        const X = 256 - map.w * 3 - 5, Y = 5; s.dither(X - 1, Y - 1, map.w * 3 + 2, map.h * 3 + 2, 0, .75); for (const k of visto) { const x = k % map.w, y = k / map.w | 0, t = map.at(x, y); if (y < 0 || y >= map.h) continue; s.rect(X + x * 3, Y + y * 3, 3, 3, t.exit ? 10 : t.door ? 12 : t.solid ? 4 : 1); }
        for (const o of world.items) if (o.tag === 'vela' && visto.has(ray.key(o.x >> 4, o.y >> 4))) s.rect(X + (o.x >> 4) * 3, Y + (o.y >> 4) * 3, 3, 3, 13); const mx = X + c.x / 16 * 3, my = Y + c.y / 16 * 3; s.rect(mx - 1, my - 1, 3, 3, 7); s.pset(mx + Math.cos(p.a) * 3, my + Math.sin(p.a) * 3, 7);
        if (avisoT) s.text(aviso, 128, 66, 14, { align: 'center', outline: 0 }); else if (tempo > 200 && tempo < 420) s.text('A atira   B anda de lado', 128, 66, 14, { align: 'center', outline: 0 });
      },
    };
  };
  return titulo();
}
