// Borrachão: queima de pneu vista de cima, em perspectiva isométrica. A cidade (cidade.js) usa a mesma física.
// O chão usa coordenadas (x, y) sem achatar; na tela, y vale a metade.
import { parciais } from './turma.js';
import { Surface, Rng, Particles, clamp, approach } from '../motor/index.js';
import { ficha } from './regras.js';
import { FX, hash } from '../jogos/comum.js';
import { Botoes, COR, SETAS } from './botoes.js';

export const dif = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b)), C = { align: 'center' };
/** Move o carro com derrapagem. aderencia: quanto da velocidade de lado morre por passo (0 a 1). */
export function rola(p, aderencia, arrasto) { const c = Math.cos(p.a), s = Math.sin(p.a); let f = p.vx * c + p.vy * s, l = -p.vx * s + p.vy * c; f *= arrasto; l *= 1 - aderencia; p.vx = f * c - l * s; p.vy = f * s + l * c; p.x += p.vx; p.y += p.vy; p.f = f; p.l = l; }
export const fumaca = (lista, x, y, cor, n = 1) => { while (n-- > 0 && lista.length < 170) lista.push({ x: x + (Math.random() - .5) * 8, y: y + (Math.random() - .5) * 8, h: 2, r: 5 + Math.random() * 5, t: 0, T: 60 + Math.random() * 55, vx: (Math.random() - .5) * .7, vy: (Math.random() - .5) * .7, cor }); };
export const sopra = l => { for (const q of l) { q.t++; q.x += q.vx; q.y += q.vy; q.h += .38; q.r += .26; } return l.filter(q => q.t < q.T); };
export const nuvem = (s, q, cx, cy) => { const x = Math.round(q.x - cx), y = Math.round(q.y / 2 - q.h - cy), k = 1 - q.t / q.T, r = q.r; for (let j = -r * .8 | 0; j <= r * .8; j++) { const w = r * Math.sqrt(1 - (j / (r * .8 + .01)) ** 2) | 0; s.dither(x - w, y + j, w * 2 + 1, 1, j < -r * .2 ? q.cor[0] : q.cor[1], Math.min(1, k * 1.15)); } };

/* ---------- borrachão ---------- */
export const BORRACHAO = [
  { nome: 'Pátio do posto', entrada: 200, premios: [1200, 400], alvo: [2600, 1700] },
  { nome: 'Encontro de Domingo', entrada: 1200, premios: [6500, 2200], alvo: [4300, 3200] },
  { nome: 'Arena da Borracha', entrada: 5000, premios: [26000, 9000], alvo: [6600, 5000] }];
const ARENA = { w: 620, h: 620 }, FUMO = [[7, 6], [6, 5], [7, 31]];
const tonel = Surface.bake(18, 24, s => { s.ellipse(9, 20, 8, 3.4, 9); s.rect(1, 5, 16, 15, 10); s.rect(3, 5, 3, 15, 11); s.rect(1, 9, 16, 2, 7); s.rect(1, 15, 16, 1, 9); s.ellipse(9, 5, 8, 3.4, 11); s.ellipse(9, 5, 6, 2.2, 8); s.outline(0); });
export function borrachao(E, { carro, nivel = 0, semente, get, op = {}, visual, turma, fim }) {
  const rng = new Rng(semente), L = BORRACHAO[nivel], f = ficha(carro), fx = new Particles(), W = ARENA.w, H = ARENA.h, chao = new Surface(W, H / 2, 31), nomes = rng.pick([['Zé Pneu', 'Fumaça'], ['Tonho Giro', 'Lona Preta'], ['Bia Rodopio', 'Careca']]);
  // pátio pintado uma vez; as marcas de pneu ficam nele até o fim
  for (let y = 0; y < H / 2; y++) for (let x = 0; x < W; x++) { const q = hash(x, y); if (q > .985) chao.px[y * W + x] = q > .993 ? 5 : 4; } for (let i = 0; i < 26; i++) { const x = hash(i, 71) * W, y = hash(i, 72) * H / 2, w = 14 + hash(i, 73) * 34; chao.dither(x - w, y - w / 3, w * 2, w * .66, 4, .12); } for (let x = 40; x < W - 20; x += 46) for (const y0 of [18, H / 2 - 52]) chao.line(x, y0, x + 18, y0 + 34, 6); chao.frame(6, 3, W - 12, H / 2 - 6, 13); for (let i = 0; i < 90; i++) { chao.pset(W / 2 + Math.cos(i / 90 * 6.283) * 130, H / 4 + Math.sin(i / 90 * 6.283) * 65, 13); chao.pset(W / 2 + Math.cos(i / 90 * 6.283) * 131, H / 4 + Math.sin(i / 90 * 6.283) * 65, 13); }
  const p = { x: W / 2, y: H / 2 + 60, a: -Math.PI / 2, vx: 0, vy: 0, w: 0, f: 0, l: 0 }, alvos = [[W * .25, H * .3], [W * .75, H * .3], [W * .5, H * .75]].map(([x, y]) => ({ x, y, giro: 0, ant: null, feito: 0, caiu: 0 })); let vez = 0, tedio = 0, sentido = 0, rodada = 0;
  const DUR = 45 * 60, POT = 2.1 + f.pot * .13, tele = Math.min(1, .55 + f.pot * .05); let t = -150, nuv = [], temp = 0, pontos = 0, mult = 1, mano = 0, parado = 0, estouro = 0, aviso = 'Segure acelerar e gire!', avisoT = 200, fimT = 0, volta = 0, treme = 0, fumou = 0;
  const diz = (m, d = 60) => { aviso = m; avisoT = d; }, perde = () => { if (pontos > 0 && mult > 1.5) diz('Perdeu o embalo', 40); mult = 1; mano = 0; };
  const bt = new Botoes(E, op, lg => { const b = E.h - 74; return { ...SETAS(b), gas: { x: E.w - 92, y: b, w: 86, h: 66, t: estouro ? 'No aro!' : 'Acelerar', cor: COR.verde, tecla: ['a', 'up'] }, mao: { x: E.w - 92, y: b - 40, w: 86, h: 32, t: 'Freio de mão', cor: COR.vermelho, tecla: ['b', 'down'] } }; });
  const placar = () => [['Você', Math.round(pontos)], ...(turma ? parciais(turma, t, clamp(t / DUR, 0, 1)) : []), ...(turma ? [] : nomes).map((n, i) => [n, Math.round(L.alvo[i] * (op.facil ? .8 : 1) * Math.min(1, Math.max(0, t) / DUR * (1.05 + i * .02)))])].sort((a, b) => b[1] - a[1]);
  const roda = d => { const c = Math.cos(p.a), s = Math.sin(p.a); return [p.x - c * 17 - s * 9 * d, p.y - s * 17 + c * 9 * d]; };
  return {
    canPause: true, p, alvos, bt, get vez() { return vez; }, get mult() { return mult; }, get tedio() { return tedio; }, get pontos() { return pontos; }, get temp() { return temp; }, get acabou() { return fimT; },
    init() { E.sound.play(MUSICA_PATIO); }, resize() {},
    update() {
      t++; bt.update(); if (!fimT) turma?.passo(t, [Math.round(pontos)], t / DUR); if (t < 0) visual.aquece(carro, 'cima', t + 149); if (avisoT) avisoT--; if (treme) treme--; if (t < 0 && t % 50 === -1) E.sfx({ f: [t === -1 ? 880 : 440], t: .15, v: .25 }); const vivo = t >= 0 && !fimT;
      const gas = vivo && bt.seguro('gas'), mao = vivo && bt.seguro('mao'), d = vivo ? clamp(bt.x, -1, 1) : 0, vel = Math.hypot(p.vx, p.vy);
      // parado e acelerando sem virar, o pneu patina no lugar; virando, o carro gira em volta da frente
      const forca = gas ? (estouro ? .04 : .055 + f.pot * .006) * (d ? .8 : 1) : 0; p.vx += Math.cos(p.a) * forca; p.vy += Math.sin(p.a) * forca; if (vel > POT) { p.vx *= POT / vel; p.vy *= POT / vel; }
      const alvo = d * (gas ? .052 + tele * .03 : mao && vel > .5 ? .075 : .012 + Math.min(.03, vel * .014)); p.w = approach(p.w, alvo, gas || mao ? .0042 : .006); p.a += p.w; rola(p, gas ? .035 : mao ? .02 : .13 + f.ader * .008, gas ? .992 : mao ? .96 : .975);
      const desliza = Math.min(1, Math.abs(p.w) * 12 + Math.abs(p.l) * .3), queima = vivo && (gas || mao && vel > .8) ? (gas ? .35 : 0) * (vel < 1 ? 1 : .5) + desliza * .9 : 0, forte = queima > .32;
      if (queima > .1) { for (const k of [-1, 1]) { const [x, y] = roda(k); for (let i = 0; i < 3; i++) { const X = Math.round(x + (rng.next() - .5) * 3 - p.vx * i * .4), Y = Math.round((y + (rng.next() - .5) * 3 - p.vy * i * .4) / 2); if (X > 0 && Y > 0 && X < W && Y < H / 2) chao.px[Y * W + X] = rng.chance(.7) ? 1 : 0; } if (E.frame % (forte ? 2 : 5) === 0) fumaca(nuv, x, y, FUMO[estouro ? 2 : temp > 70 ? 1 : 0], forte ? 2 : 1); } if (estouro) fx.emit(...roda(1), { n: 1, colors: [14, 13, 12], speed: 1.6, life: 14 }); }
      if (E.frame % 5 === 0 && t > -100) E.sfx({ wave: 'saw', f: [gas ? 150 + desliza * 60 + (E.frame % 15) * 2 : 55], t: .09, v: gas ? .1 : .05 }); if (forte && E.frame % 7 === 0) E.sfx({ wave: 'noise', f: [4600 + Math.random() * 900, 3800], t: .13, v: .09 });
      if (vivo) {
        temp = clamp(temp + queima * (.17 - f.ader * .004) - (queima ? 0 : .22), 0, 100);
        if (forte) { parado = 0; mano++; mult = Math.min(4, 1 + mano / 160); const sg = Math.sign(p.w); if (Math.abs(p.w) > .02 && sg !== sentido) { if (tedio > .5) { pontos += 40 * mult; diz('Trocou o lado! Boa!', 40); E.sfx(FX.coin); } sentido = sg; tedio = 0; } tedio = Math.min(1, tedio + Math.abs(p.w) / 15); if (tedio === 1 && !avisoT) diz('Troque o lado! A galera cansou', 60); const g = desliza * (1 + tele) * mult * (estouro ? .7 : 1) * (temp > 75 && !estouro ? 1.4 : 1) * .34 * (1 - tedio * .88); pontos += g; fumou++; } else if (++parado > 34 && mult > 1) perde();
        volta += p.w; if (Math.abs(volta) > Math.PI * 2) { volta = 0; if (tedio < .95) { pontos += 25 * mult; diz('Zerinho!', 34); E.sfx(FX.coin); } }
        alvos.forEach((a, na) => { const dx = p.x - a.x, dy = p.y - a.y, r = Math.hypot(dx, dy); if (r < 13 + 14 && !a.caiu) { a.caiu = 50; const n = Math.atan2(dy, dx); p.vx += Math.cos(n) * 1.4; p.vy += Math.sin(n) * 1.4; E.sfx(FX.hit); perde(); treme = 8; diz('Bateu no tambor', 40); a.giro = 0; } if (a.caiu) a.caiu--; if (na !== vez) return; if (r < 105 && queima > .1) { const n = Math.atan2(dy, dx); if (a.ant !== null) a.giro += dif(n, a.ant); a.ant = n; if (Math.abs(a.giro) > Math.PI * 2) { const v = Math.round((350 + rodada * 90) * (1 + nivel * .3)); a.giro = 0; a.ant = null; a.feito = 90; vez = (vez + 1) % 3; rodada++; tedio = 0; pontos += v; diz('Volta no tambor! +' + v, 80); E.sfx(FX.power); } } else { a.ant = null; if (r > 150) a.giro *= .97; } }); for (const a of alvos) if (a.feito) a.feito--;
        if (temp >= 100 && !estouro) { estouro = 1; E.sfx(FX.boom); E.hitstop(6); treme = 16; if (op.vibra) globalThis.navigator?.vibrate?.(80); const b = 500 * (1 + nivel); pontos += b; diz(`Estourou! A galera foi à loucura! +${b}`, 130); fx.emit(...roda(1), { n: 26, colors: [0, 1, 31], speed: 3, life: 40, size: 2, gravity: .08 }); }
        for (const [k, m] of [['x', W], ['y', H]]) { const v = 'v' + k; if (p[k] < 34 || p[k] > m - 34) { p[k] = clamp(p[k], 34, m - 34); if (Math.abs(p[v]) > .8) { E.sfx(FX.hit); treme = 8; perde(); pontos = Math.max(0, pontos - 80); diz('Na mureta! -80', 40); } p[v] *= -.6; } }
        if (t >= DUR) { fimT = 1; E.sfx(FX.power); diz(placar()[0][0] === 'Você' ? 'Campeão da fumaça!' : 'Tempo!', 200); }
      }
      if (fimT && ++fimT > 140) E.go(fim({ lugar: 1 + placar().findIndex(q => q[0] === 'Você'), pontos: Math.round(pontos), estourou: !!estouro })); nuv = sopra(nuv); fx.update();
    },
    draw(s) {
      const w = s.w, h = s.h, lg = bt.larga, cx = clamp(p.x - w / 2, -30, W - w + 30) + (treme && op.tremor !== false ? (E.frame & 2 ? 2 : -2) : 0), cy = clamp(p.y / 2 - h * (lg ? .5 : .42), -70, H / 2 - h + (lg ? 60 : 110)); s.clear(1);
      // galera em volta da mureta
      const pl = get('plateia'), pula = i => (E.frame + i * 17) % 40 < 8 + mult * 3 ? -2 : 0; for (let i = -1; i < 8; i++) s.sprite(pl, i * 100 - cx - 20, -pl.h - cy - 6 + pula(i)); s.sprite(chao, -cx, -cy); s.rect(-cx, -8 - cy, W, 8, 7); for (let x = 0; x < W; x += 24) s.rect(x - cx, -8 - cy, 12, 8, 10); for (const x of [-8, W]) { s.rect(x - cx, -8 - cy, 8, H / 2 + 14, 7); for (let y = 0; y < H / 2; y += 24) s.rect(x - cx, y - cy, 8, 12, 10); }
      const coisas = [...alvos.map(a => ({ y: a.y, f() { if (a === alvos[vez] && E.frame & 8) for (let i = 0; i < 36; i++) s.pset(a.x - cx + Math.cos(i / 36 * 6.283) * 62, a.y / 2 - cy + Math.sin(i / 36 * 6.283) * 31, 13); s.ellipse(a.x - cx, a.y / 2 - cy, 11, 5, 1); s.sprite(tonel, a.x - cx - 9 + (a.caiu ? E.frame % 3 - 1 : 0), a.y / 2 - cy - 21, a === alvos[vez] ? {} : { map: VERDE }); if (Math.abs(a.giro) > .4) { const n = Math.min(1, Math.abs(a.giro) / 6.283); s.rect(a.x - cx - 12, a.y / 2 - cy - 30, 24, 4, 0); s.rect(a.x - cx - 11, a.y / 2 - cy - 29, 22 * n, 2, 22); } } })), { y: p.y, f() { const im = visual.deCima(carro, p.a), tr = bt.seguro('gas') ? E.frame & 1 : 0; s.ellipse(p.x - cx, p.y / 2 - cy, 24, 11, 1); s.sprite(im, p.x - cx - im.ax, p.y / 2 - cy - im.ay + tr); } }, ...nuv.map(q => ({ y: Math.hypot(q.x - p.x, q.y - p.y) < 34 ? p.y - 1 : q.y + 4, f: () => nuvem(s, q, cx, cy) }))]; coisas.sort((a, b) => a.y - b.y).forEach(q => q.f()); s.camera(cx, cy); for (const q of fx.list) s.rect(q.x, q.y / 2, q.size, q.size, q.colors[Math.min(q.colors.length - 1, (1 - q.l / q.L) * q.colors.length | 0)]); s.camera(); for (let i = -1; i < 8; i++) s.sprite(pl, i * 100 - cx - 60, H / 2 + 12 - cy + pula(i + 3));
      // placar
      s.rect(0, 0, w, 40, 1); s.rect(0, 40, w, 1, 3); s.text(String(Math.round(pontos)).padStart(5, '0'), 8, 6, 13, { scale: 2 }); s.text('x' + mult.toFixed(1), 74, 11, mult > 3 ? 12 : 6); s.text(Math.max(0, Math.ceil((DUR - Math.max(0, t)) / 60)) + 's', w - 8, 6, t > DUR - 600 ? 11 : 7, { align: 'right', scale: 2 }); s.text('Pneu', 8, 27, 5); s.rect(36, 26, 92, 9, 0); s.rect(37, 27, 90 * temp / 100, 7, estouro ? 31 : temp > 75 ? 11 : temp > 45 ? 12 : 22); s.rect(37 + 67, 26, 1, 9, 7); if (estouro) { s.rect(37, 27, 90, 7, 9); s.text('No aro', 82, 27, 7, C); } const pq = placar(); if (lg && !turma) pq.forEach(([n, v], i) => s.text(`${i + 1}º ${n} ${v}`, 150 + i * 98, 27, n === 'Você' ? 13 : 5)); else pq.forEach(([n, v], i) => s.text(`${i + 1}º ${n} ${v}`, w - 6, 45 + i * 10, n === 'Você' ? 13 : 6, { align: 'right', outline: 0 }));
      if (t < 0) s.text(String(Math.min(3, Math.ceil(-t / 50))), w / 2, h * .3, 13, { scale: 6, ...C, outline: 0 }); if (avisoT) s.text(aviso, w / 2, lg ? 74 : 92, 13, { ...C, scale: aviso.length > 19 ? 1 : 2, outline: 0 }); bt.draw(s);
    },
  };
}
const VERDE = Uint8Array.from({ length: 256 }, (_, c) => ({ 9: 3, 10: 31, 11: 5, 8: 2 })[c] ?? c);
export const MUSICA_PATIO = { bpm: 128, tracks: [{ wave: 'pulse', duty: .25, v: .09, notes: 'E4 . . E4 . . G4 . A4 . . G4 . E4 . . | E4 . . E4 . . D4 . C4 . . D4 . . . .' }, { wave: 'tri', v: .42, notes: 'A2 . . A2 . . A2 . F2 . . F2 . . F2 . | C3 . . C3 . . C3 . G2 . . G2 . G2 . .' }, { wave: 'drum', v: .3, notes: 'k . . k . . s . k . k . . . s . ' }] };
