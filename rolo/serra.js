// Touge: duelo de descida de serra, visto de trás. Quem não derrapa nas curvas fechadas bate no guard-rail.
import { Road, Rng, Particles, Surface, approach, clamp } from '../motor/index.js';
import { MODELOS, CORES, ficha } from './regras.js';
import { FX, hash, ridge, parallax } from '../jogos/comum.js';
import { Botoes, COR, SETAS } from './botoes.js';
import { farol } from './noite.js';

export const TOUGE = [
  { nome: 'Serrinha', entrada: 400, premio: 1700, pot: 3, curva: [6, 8.5], n: 1700, ceu: [28, 11, 13], mata: [20, 19] },
  { nome: 'Descida da Santa', entrada: 2000, premio: 9000, pot: 6.6, curva: [7, 10], n: 2000, ceu: [0, 1, 24], mata: [19, 1] },
  { nome: 'Curva do Diabo', entrada: 7500, premio: 36000, pot: 9.8, curva: [8, 12], n: 2300, ceu: [1, 8, 9], mata: [19, 0] }];
const MUSICA = { bpm: 168, tracks: [{ wave: 'saw', v: .07, notes: 'A4 . . A4 . . C5 . . B4 . G4 . . E4 . | F4 . . F4 . . A4 . . G4 . E4 . . D4 . | A4 . . A4 . . C5 . . D5 . E5 . . C5 . | D5 . . C5 . . B4 . . G4 . B4 . . . .' }, { wave: 'pulse', duty: .25, v: .12, notes: 'A2 A2 A3 A2 A2 A3 A2 A2 A2 A2 A3 A2 G2 G2 G3 G2 | F2 F2 F3 F2 F2 F3 F2 F2 C3 C3 C4 C3 G2 G2 G3 G2' }, { wave: 'drum', v: .34, notes: 'k h h h s h h h k h k h s h h k' }] };
const longe = ridge(512, 200, 1, [[2, 16, 0], [5, 9, 1], [11, 3, 2]], 34), perto = ridge(512, 200, 19, [[3, 9, 2], [7, 5, 1], [29, 2, 0]], 24);
const pinheiro = Surface.bake(44, 84, s => { s.rect(20, 70, 5, 14, 15); for (let k = 0; k < 4; k++) s.poly([[22, 2 + k * 14], [38 - (3 - k) * 3, 28 + k * 16], [6 + (3 - k) * 3, 28 + k * 16]], k % 2 ? 20 : 21); s.outline(19); });
const cerejeira = Surface.bake(66, 72, s => { s.rect(30, 40, 6, 32, 15); for (const [x, y, r] of [[18, 28, 15], [46, 28, 15], [32, 16, 15], [32, 34, 15]]) s.ball(x, y, r, r * .85, [9, 29, 30, 30, 7]); s.outline(8); });
const grade = Surface.bake(64, 24, s => { for (const x of [6, 54]) { s.rect(x, 6, 5, 18, 31); s.rect(x, 6, 1, 18, 6); } s.rect(0, 3, 64, 4, 6); s.rect(0, 7, 64, 3, 31); s.rect(0, 10, 64, 4, 5); s.rect(0, 14, 64, 1, 0); s.rect(0, 2, 64, 1, 0); s.rect(28, 8, 8, 5, 10); });
const lampiao = Surface.bake(30, 90, s => { s.rect(4, 6, 3, 84, 3); s.rect(4, 6, 20, 2, 3); s.ball(24, 10, 5, 4, [12, 13, 14, 7]); });

function pista(rng, L, get) {
  const [mata, mata2] = L.mata, r = new Road({ fog: null, view: 95, horizon: .33, lanes: 2, colors: { grass: [mata, mata2], road: [2, 2], edge: [5, 4], line: 13 } }), dir = []; r.focal = 256; r.add(60);
  let lado = rng.pick([-1, 1]); while (r.segs.length < L.n - 110) { const forte = rng.chance(.72), c = rng.range(...L.curva) * (forte ? 1 : .55) * lado, n = rng.int(46, 78); dir.push({ ini: r.segs.length, n, c }); r.add(n, { curve: c, hill: -rng.range(1500, 6500) }); if (rng.chance(.45)) r.add(rng.int(14, 34), { hill: -rng.range(500, 2500) }); lado = rng.chance(.78) ? -lado : lado; } r.add(110, { hill: -3000 });
  for (let i = 6; i < r.segs.length; i++) { if (i % 4 === 0) for (const d of [-1, 1]) r.prop(i, grade, d * 1.27, 760); if (i % 7 === 0) { const d = i % 14 ? 1 : -1; r.prop(i, hash(i, 5) > .72 ? cerejeira : pinheiro, d * (1.75 + hash(i) * 2.2), 1500 + hash(i, 2) * 900); } if (i % 40 === 20) r.prop(i, lampiao, i % 80 === 20 ? -1.42 : 1.42, 620, { flipX: i % 80 !== 20 }); }
  for (const q of dir) for (let k = 6; k < q.n * .7; k += 9) r.prop(q.ini + k, get('setas'), q.c > 0 ? -1.36 : 1.36, 520, { flipX: q.c < 0 }); for (const q of dir) r.prop(q.ini - 14, get('curva'), q.c > 0 ? 1.4 : -1.4, 330, { flipX: q.c < 0 }); return r;
}

export function touge(E, { carro, nivel = 0, semente, get, ui, op = {}, visual, rival, prova, fim }) {
  const rng = new Rng(semente), L = { ...TOUGE[nivel], ...(prova || {}), ...(rival ? { pot: rival.pot } : {}) }, r = pista(rng, L, get), seg = r.seg, f = ficha(carro), chegada = (r.segs.length - 80) * seg, VMAX = 138 + f.pot * 8.2, fx = new Particles(), luz = 21 * seg;
  const perto2 = Object.keys(MODELOS).sort((a, b) => Math.abs(MODELOS[a].pot - L.pot) - Math.abs(MODELOS[b].pot - L.pot)), rc = { m: rng.pick(perto2.slice(0, 4).filter(m => m !== carro.m)), pecas: [], cor: rng.pick([null, ...CORES]), ...(rival?.carro || {}) }, riv = { x: .45, z: luz + 150, v: 0, g: 0, max: (138 + L.pot * 8.2) * (op.facil ? .93 : 1.01), fim: 0 };
  const p = { x: -.45, z: luz, v: 0, g: 0, nos: f.nos, gas: 0, turbo: 0, carga: 0, giro: 0, treme: 0, roda: 0, reto: 0 }; let t = -190, tempo = 0, acabou = 0, aviso = '', avisoT = 0, estilo = 0, batidas = 0, seq = 0, ganhou = false;
  // de madrugada a estrada está aberta: vem carro na faixa da esquerda
  const mao = []; if (L.noite) for (let i = 150; i < chegada / seg - 60; i += rng.int(85, 150)) { const c = { m: rng.pick(Object.keys(MODELOS).filter(m => MODELOS[m].preco < 9e4)), pecas: [], cor: rng.pick([null, ...CORES]), defeitos: [] }; mao.push({ img: visual.deFrente(c), x: -.55, z: i * seg, v: -rng.range(30, 48), size: 780 }); }
  const larga = () => E.w > 300, CHAO = () => larga() ? 247 : 302, diz = (m, d = 50) => { aviso = m; avisoT = d; };
  const bt = new Botoes(E, op, () => { const b = E.h - 74, m = { ...SETAS(b), drift: { x: E.w - 92, y: b, w: 86, h: 66, t: 'Derrapar', cor: COR.amarelo, tecla: ['b', 'down'] } }; if (f.nos) m.nitro = { x: E.w - 92, y: b - 40, w: 86, h: 32, t: 'Nitro ' + p.nos, cor: COR.azul, tecla: ['a'], off: !p.nos }; return m; });
  const bate = (k, m) => { p.v *= k; p.treme = op.tremor === false ? 1 : 12; if (op.vibra) globalThis.navigator?.vibrate?.(35); batidas++; seq = 0; p.carga = 0; E.sfx(FX.hit); E.hitstop(2); diz(m, 40); };
  return {
    canPause: true, p, riv, bt, r, get acabou() { return acabou; }, get estilo() { return estilo; }, get batidas() { return batidas; },
    init() { this.resize(); E.sound.play(MUSICA); }, resize() { const k = larga() ? .66 : 1, c = L.ceu; E.screen.gradient(40, [[0, c[0]], [80 * k, c[1]], [150 * k, c[2]]]); },
    update() {
      t++; bt.update(); if (t < 0) { visual.aquece(carro, 'tras', t + 189); visual.aquece(rc, 'tras', t + 160); } if (avisoT) avisoT--; if (p.treme) p.treme--; if (p.gas) p.gas--; if (p.turbo) p.turbo--; if (p.roda) p.roda--; const vivo = t >= 0 && !acabou; if (vivo) tempo++; if (t < 0 && t % 60 === -20) E.sfx({ f: [440], t: .15, v: .25 }); if (t === 0) { E.sfx({ f: [880], t: .4, v: .3 }); diz('Já!', 40); }
      const s = r.at(p.z), dir = vivo && !p.roda ? clamp(bt.x, -1, 1) : 0, quer = vivo && bt.seguro('drift') && p.v > VMAX * .45, frente = r.at(p.z + 8 * seg).curve;
      // ângulo da derrapagem: abre com direção + botão e fecha sozinho quando solta
      const alvo = quer ? (dir || Math.sign(p.g)) * (.75 + .25 * Math.min(1, Math.abs(s.curve) / 8)) : 0; p.g = approach(p.g, alvo, quer ? .05 : .065); const certo = Math.sign(p.g) === Math.sign(s.curve) && Math.abs(s.curve) > 2.5, deriva = Math.abs(p.g) > .3;
      if (vivo && deriva) {
        if (certo) { p.carga++; p.reto = 0; const q = Math.abs(p.g) * Math.min(1.6, Math.abs(s.curve) / 6) * (1 + seq * .15); estilo += q; if (p.carga === 40 || p.carga === 90) E.sfx({ duty: .25, f: [p.carga * 8 + 300, p.carga * 9 + 500], t: .12, v: .15 }); } else if (Math.abs(frente) < 2.5 && ++p.reto > 70) { p.roda = 50; p.reto = 0; bate(.45, 'Rodou!'); }
        if (E.frame % 6 === 0) E.sfx({ wave: 'noise', f: [5200, 4300], t: .12, v: .1 });
      } else { if (p.carga > 40 && !quer) { const n = p.carga > 90 ? 2 : 1; p.turbo = n * 38; seq++; estilo += 40 * n; diz(n > 1 ? 'Saída perfeita!' : 'Boa saída!', 45); E.sfx({ wave: 'noise', f: [1200, 5000], t: .5, v: .3 }); } if (!quer) { p.carga = 0; p.reto = 0; } }
      if (vivo && p.nos && !p.gas && bt.apertou('nitro')) { p.nos--; p.gas = 80; E.sfx({ wave: 'noise', f: [1200, 5000], t: .7, v: .4 }); diz('Nitro!', 40); }
      if (t >= 0) { const max = acabou ? 0 : VMAX * (1 - Math.abs(p.g) * .07) + (p.gas ? 55 : 0) + (p.turbo ? 34 : 0); p.v = p.v > max ? Math.max(max, p.v - (acabou ? 1.8 : 1.1)) : Math.min(max, p.v + (p.gas || p.turbo ? 3.4 : (.7 + f.pot * .13) * (1.25 - p.v / VMAX * .75))); }
      const k = p.v / VMAX, puxa = s.curve * k * k * (.0098 - f.ader * .00038), vira = dir * (.024 + f.ader * .0012) * Math.min(1, k * 1.8) + p.g * .05 * k; p.x += p.roda ? Math.sin(p.roda * .4) * .012 : vira - puxa; p.z = Math.min(p.z + p.v, r.length - 40 * seg); p.giro += s.curve * k * 1.7; p.dir = dir;
      if (Math.abs(p.x) > 1.1) { const d = Math.sign(p.x); if (!p.raspa) { if (vivo) bate(.72, 'Guard-rail!'); p.raspa = 24; } else p.v *= .986; p.x = d * 1.1; p.g *= .8; fx.emit(larga() ? E.w / 2 + d * 40 : 128 + d * 40, CHAO() - 12, { n: 3, colors: [14, 13, 12, 11], speed: 2.4, life: 18, gravity: .1 }); } if (p.raspa) p.raspa--;
      if (E.frame % 5 === 0 && p.v > 4) E.sfx({ wave: 'saw', f: [50 + p.v * .55 + (p.gas ? 30 : 0)], t: .09, v: .07 }); if (deriva && p.v > 60) for (const d of [-30, 30]) fx.emit(E.w / 2 + d - p.g * 10, CHAO() - 4, { n: 1, colors: p.carga > 90 ? [14, 12, 11] : p.carga > 40 ? [27, 26, 25] : [7, 6, 5], speed: 1, size: 4, life: 22, angle: -1.57, spread: 2 });
      if (t >= 0) for (const o of mao) { o.z += o.v; if (vivo && !o.usado && Math.abs(o.z - p.z) < 300 && Math.abs(o.x - p.x) < .36) { o.usado = true; bate(.45, 'Contramão!'); p.x += .22; o.v = 20; } }
      // rival: faz as curvas quase no limite e espera um pouco quem ficou para trás
      if (t >= 0) { const q = r.at(riv.z), falta = riv.z - p.z, el = clamp(-falta / 30000, -.09, .06); riv.v = approach(riv.v, riv.fim ? 60 : riv.max * (1 + el) * (1 - Math.abs(q.curve) * .0035), .9 + L.pot * .09); riv.z = Math.min(riv.z + riv.v, r.length - 42 * seg); riv.g = approach(riv.g, Math.abs(q.curve) > 4 ? Math.sign(q.curve) * .8 : 0, .04); riv.x = approach(riv.x, clamp(q.curve * .07, -.55, .55), .009); if (riv.z >= chegada && !riv.fim) riv.fim = tempo; if (Math.abs(falta) < 380 && Math.abs(riv.x - p.x) < .4) { const d = Math.sign(p.x - riv.x) || 1; p.x += d * .05; riv.x -= d * .04; if (falta > 0) { p.v = Math.min(p.v, riv.v * .96); riv.v += 8; } else riv.v *= .95; if (!p.treme) { p.treme = 7; E.sfx(FX.hit); } } }
      const dist = (p.z - riv.z) / 90; if (vivo && (p.z >= chegada || dist > 130 || dist < -150)) { acabou = 1; ganhou = dist > 0; E.sfx(ganhou ? FX.power : FX.hurt); diz(ganhou ? dist > 130 ? 'Sumiu do retrovisor!' : 'Venceu a serra!' : 'O rival abriu demais', 160); }
      if (acabou && ++acabou > 140) E.go(fim({ ganhou, tempo: tempo / 60, estilo: Math.round(estilo), batidas })); fx.update();
    },
    draw(s) {
      const vz = Math.max(0, p.z - r.back), h = clamp((r.height(vz + 6000) - r.height(vz + 800)) / 260, -20, 20), tr = p.treme && op.tremor !== false ? (E.frame & 2 ? 1 : -1) * Math.min(3, p.treme / 3) : 0, w = s.w, cx = w / 2, base = CHAO(), dh = Math.round(s.h * r.horizon) - 145; s.clear(40);
      if (nivel || L.noite) for (let i = 0; i < 40; i++) s.pset((hash(i) * w + p.giro * -.05 + w * 9) % w, 40 + hash(i, 1) * 80 + dh * .5, i % 4 ? 5 : 7); s.ball(w * .7 - p.giro * .03, 78 + dh, 14, 14, L.noite ? [5, 6, 7] : nivel ? [5, 6, 14, 7] : [12, 13, 14]); parallax(s, longe, 96 + dh + h * .4, p.giro * .3); parallax(s, perto, 122 + dh + h * .7, p.giro * .7);
      r.draw(s, { x: p.x, z: vz }, [...mao.filter(o => o.z > vz + 150 && o.z < vz + 19000), ...(riv.z > vz + 150 ? [{ img: visual.atravessado(rc, -riv.g * .5), x: riv.x, z: riv.z, size: 800 * visual.atravessado(rc, -riv.g * .5).w / visual.imagem(rc, 'tras').w }] : [])]);
      if (L.noite) { farol(s, E.screen.palette, Math.round(s.h * r.horizon), base); for (const o of mao) if (!o.usado && o.z > p.z + 1000 && o.z < p.z + 6000 && p.x < -.1 && E.frame & 4) s.text('!', cx, base - 104, 13, { align: 'center', scale: 3, outline: 0 }); }
      // o carro aponta para dentro da curva; a traseira escapa para fora
      const g = p.roda ? Math.sin(p.roda * .25) * 1 : p.g * .78 + (p.dir || 0) * .1, im = visual.atravessado(carro, g); s.ellipse(cx, base - 3, 44 + Math.abs(g) * 14, 6, 1); s.sprite(im, cx - im.w / 2 - g * 8, base - im.h + tr); if (p.gas || p.turbo) for (const d of [-16, 16]) { const q = get(p.gas ? 'fogo_azul' : 'fogo'); s.sprite(q, cx + d - q.w / 2 - g * 34, base - 11 + (E.frame & 2), { angle: 1.57 + g * .5, scale: .55 }); } fx.draw(s);
      s.rect(0, 0, w, 40, 1); s.rect(0, 40, w, 1, 3); const dist = Math.round((p.z - riv.z) / 90), dd = Math.abs(dist); s.text(dist >= 0 ? '1º' : '2º', 8, 5, dist >= 0 ? 13 : 7, { scale: 2 }); s.text(dist >= 0 ? `Vantagem ${dd} m` : `Atrás ${dd} m`, 38, 11, dist >= 0 ? 22 : 11); s.text(Math.round(p.v * 1.05) + ' km/h', w - 8, 5, 7, { align: 'right' }); s.text('Estilo ' + Math.round(estilo), w - 8, 16, 13, { align: 'right' }); s.rect(8, 30, w - 16, 5, 0); s.rect(9, 31, (w - 18) * clamp(p.z / chegada, 0, 1), 3, 22); s.rect(8 + (w - 18) * clamp(riv.z / chegada, 0, 1), 29, 3, 7, 11); s.rect(8 + (w - 18) * clamp(p.z / chegada, 0, 1), 28, 3, 9, 13);
      const lg = larga(); if (p.carga > 8) { const y = base - 92, n = Math.min(1, p.carga / 90); s.rect(cx - 26, y, 52, 5, 0); s.rect(cx - 25, y + 1, 50 * n, 3, n >= 1 ? 12 : p.carga > 40 ? 26 : 6); } if (vivoDica() && !lg) s.text('Na curva: direção + derrapar', cx, 180, 7, { align: 'center', outline: 0 }); else if (vivoDica()) s.text('Na curva: direção + derrapar', cx, 118, 7, { align: 'center', outline: 0 });
      ui.s = s; const my = lg ? 96 : 150; if (t < 0) s.text(Math.min(3, Math.max(1, Math.ceil((-t - 20) / 60))), cx, my, 13, { scale: 6, align: 'center', outline: 0 }); else if (avisoT) ui.text(aviso, cx - 118, my, 236, 13, { align: 'center', scale: aviso.length > 18 ? 1 : 2, outline: 0 }); if (!lg || E.input.touched) bt.draw(s); else if (f.nos) s.text('Nitro ' + p.nos, w - 8, s.h - 14, p.nos ? 26 : 31, { align: 'right', outline: 0 });
    },
  };
  function vivoDica() { return t > 40 && t < 460 && estilo < 30 && !avisoT; }
}
