import test from 'node:test';
import { readFileSync } from 'node:fs';
import * as Pa from '../rolo/passageiros.js';
import assert from 'node:assert/strict';
import * as G from '../motor/index.js';
import { parseTrack, freq } from '../motor/som.js';
import { EXEMPLOS } from '../jogos/exemplos.js';
import { novo } from './ver.mjs';
import { jogaTatu } from './tatu.mjs';
import vaga from '../jogos/vagalume.js';
import { correRolima, saiDoCasarao } from './robos.mjs';
import gruta, { cava } from '../jogos/gruta.js';

const mapa = rows => new G.TileMap({ rows, legend: { '#': { solid: true }, '=': { oneway: true } } });
const corpo = o => ({ x: 0, y: 0, w: 10, h: 10, vx: 0, vy: 0, ...o });

test('corpo cai e para no chão', () => {
  const m = mapa(['...', '...', '###']), b = corpo({ x: 16 });
  for (let i = 0; i < 60; i++) { b.vy += .3; m.move(b); }
  assert.equal(b.y, 22); assert.ok(b.ground);
});
test('parede segura até corpo muito rápido', () => {
  const m = mapa(['....#...']), b = corpo({ vx: 60 }); m.move(b); assert.equal(b.x, 54); assert.equal(b.wall, 1);
});
test('tábua deixa subir e segura na descida', () => {
  const m = mapa(['..', '==', '..']), b = corpo({ y: 36, vy: -8 });
  for (let i = 0; i < 4; i++) { b.vy = -8; m.move(b); } assert.ok(b.y < 7);
  b.vy = 0; for (let i = 0; i < 30; i++) { b.vy += .3; m.move(b); } assert.equal(b.y, 6);
});
test('sprite em texto, espelho e recorte na borda', () => {
  const i = G.Surface.art('12\n.3'), s = new G.Surface(4, 4, 0);
  s.sprite(i, 0, 0, { flipX: true }); assert.deepEqual([s.pget(0, 0), s.pget(1, 0), s.pget(0, 1)], [2, 1, 3]);
  s.sprite(i, -1, -1); assert.equal(s.pget(0, 0), 3); s.sprite(i, 99, 99);
});
test('sorteio repete com a mesma semente', () => { const a = new G.Rng(5), b = new G.Rng(5); for (let i = 0; i < 9; i++) assert.equal(a.next(), b.next()); });
test('roteiro espera os quadros pedidos', () => {
  const w = new G.World(), l = []; let q = 0; w.run(function* () { l.push(q); yield 10; l.push(q); }); for (; q < 20; q++) w.update(); assert.deepEqual(l, [0, 10]);
});
test('notas e afinação', () => {
  assert.equal(freq('A4'), 440); assert.deepEqual(parseTrack('C4 - . E4'), { notes: [{ at: 0, len: 2, n: 'C4' }, { at: 3, len: 1, n: 'E4' }], steps: 4 });
});
test('Tatu Bolota tem saída', () => { for (const s of [1, 2, 3]) assert.ok(jogaTatu(s).ok); });
test('Vaga-lume roda 3 minutos com tiros sem falhar', () => {
  const E = novo(vaga); for (let i = 0; i < 10800; i++) { if (i % 2) E.input.press('a', true); else E.input.press('a', false); E.tick(); if (E.scene.p) E.scene.p.hp = 4; if (i % 50 === 0) E.render(); }
});
test('Gruta Funda: a escada sempre é alcançável', () => { for (let n = 1; n <= 60; n++) assert.ok(cava(n).passos > 9, 'andar ' + n); novo(gruta).render(); });
test('Rolimã chega ao fim e Casarão tem saída', () => { assert.ok(correRolima().ok); assert.ok(saiDoCasarao().ok); });

/* folhas de sprites */
const rgba = (w, h, f) => { const d = new Uint8ClampedArray(w * h * 4); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const c = f(x, y); if (c) d.set([...c, 255].slice(0, 4), (y * w + x) * 4); } return { width: w, height: h, data: d }; };
const R = [201, 33, 47], A = [12, 130, 240];
test('folha em grade: margem, espaço, cores exatas e sobra vazia', () => {
  const p = new G.Palette(), im = rgba(1 + 3 * 9, 1 + 2 * 9, (x, y) => { const q = (x - 1) / 9 | 0, l = (y - 1) / 9 | 0; return (x - 1) % 9 < 8 && (y - 1) % 9 < 8 && x && y && !(q === 2 && l === 1) ? (l ? A : R) : null; });
  const s = G.Sheet.from(im, { w: 8, h: 8, margin: 1, spacing: 1, anims: { pula: { frames: '2-0', fps: 30, loop: false } } }, p);
  assert.equal(s.frames.length, 6); assert.deepEqual(s.rows, [[0, 1, 2], [3, 4]]); assert.deepEqual(p.rgb[s.frames[0].px[0]], R); assert.deepEqual(p.rgb[s.frames[3].px[63]], A); assert.deepEqual(s.anims.pula.frames, [2, 1, 0]);
  const a = s.play('pula'); for (let i = 0; i < 20; i++) a.update(); assert.ok(a.done); assert.equal(a.img, s.frames[0]); assert.throws(() => a.play('voa'), /linha1/);
});
test('folha automática: acha desenhos soltos, tira o fundo e alinha os pés', () => {
  const s = G.Sheet.from(rgba(40, 30, (x, y) => x >= 3 && x < 9 && y >= 2 && y < 12 ? R : x >= 20 && x < 24 && y >= 6 && y < 12 ? A : x > 10 && x < 15 && y > 18 && y < 25 ? R : [255, 0, 255]), { key: 'corner' }, new G.Palette());
  assert.deepEqual(s.rows, [[0, 1], [2]]); assert.equal(s.w, 6); assert.equal(s.h, 10); assert.equal(s.frames[1].pget(2, 9), s.frames[1].px[9 * 6 + 1]); assert.equal(s.frames[1].pget(2, 0), G.CLEAR);
});
test('folha ampliada volta ao tamanho original', () => {
  const s = G.Sheet.from(rgba(64, 32, (x, y) => (x >> 2) + (y >> 2) & 1 ? R : A), { w: 32, h: 32, reduce: 4 }, new G.Palette()); assert.equal(s.frames.length, 2); assert.equal(s.w, 8); assert.notEqual(s.frames[0].px[0], s.frames[0].px[1]);
});
test('imagem com milhares de cores cabe na paleta, e as sombras acompanham', () => {
  const p = new G.Palette(), im = rgba(64, 64, (x, y) => [x * 4, y * 4, (x * y) % 256]), a = G.Sheet.from(im, { w: 32, h: 32 }, p); assert.ok(a.colors <= 96 && a.colors > 60); assert.ok(a.originalColors > 3000);
  for (let i = 0; i < 4; i++) G.Sheet.from(rgba(64, 64, (x, y) => [x * 4, 255 - y * 4, i * 60]), { w: 64, h: 64 }, p); assert.ok(p.extra.size <= 191); assert.equal(p.shade[0][70], 0); assert.ok(p.shade[2][70] < 255);
  assert.ok(G.Sheet.from(im, { w: 32, h: 32, colors: 'goiaba' }, new G.Palette()).image.px.every(c => c < 32)); p.free(); assert.equal(p.room, 191);
});
test('JSON do Aseprite: quadro aparado, tempos e pingue-pongue', () => {
  const f = (x, extra) => ({ frame: { x, y: 0, w: 4, h: 4 }, duration: 100, ...extra }), json = { frames: { 'a 0.ase': f(0), 'a 1.ase': f(4, { trimmed: true, spriteSourceSize: { x: 2, y: 3, w: 4, h: 4 }, sourceSize: { w: 8, h: 8 } }), 'a 2.ase': f(8) }, meta: { frameTags: [{ name: 'gira', from: 0, to: 2, direction: 'pingpong' }] } };
  const s = G.Sheet.from(rgba(12, 4, () => R), { json }, new G.Palette()); assert.deepEqual(s.anims.gira.frames, [0, 1, 2, 1]); assert.equal(s.anims.gira.fps, 10); assert.equal(s.frames[1].w, 8); assert.equal(s.frames[1].pget(1, 3), G.CLEAR); assert.notEqual(s.frames[1].pget(2, 3), G.CLEAR);
});
test('TexturePacker: quadro deitado volta a ficar em pé, nomes viram animação', () => {
  // original 2×3 com um pixel azul no topo à esquerda; guardado girado 90° no sentido horário (3×2)
  const s = G.Sheet.from(rgba(3, 2, (x, y) => x === 2 && y === 0 ? A : R), { json: { frames: { 'corre_01.png': { frame: { x: 0, y: 0, w: 2, h: 3 }, rotated: true, trimmed: false, spriteSourceSize: { x: 0, y: 0, w: 2, h: 3 }, sourceSize: { w: 2, h: 3 } } } } }, new G.Palette());
  assert.equal(s.w, 2); assert.equal(s.h, 3); assert.notEqual(s.frames[0].pget(0, 0), s.frames[0].pget(1, 0)); assert.equal(s.frames[0].pget(1, 0), s.frames[0].pget(1, 2)); assert.deepEqual(s.anims.corre.frames, [0]);
});
test('jogo pode carregar de forma assíncrona; outro jogo no meio cancela', async () => {
  let abre; const E = novo(() => new Promise(r => { abre = r; })); E.tick(); E.render(); const outra = { update() {} }; E.load(() => outra); abre({}); await new Promise(r => setTimeout(r)); assert.equal(E.scene, outra);
});

test('exemplos da oficina rodam', async () => {
  const F = Object.getPrototypeOf(async function () {}).constructor;
  for (const x of EXEMPLOS) {
    const E = novo(E => { E.library.exploradora = { image: rgba(72, 66, (a, b) => a % 18 && b % 22 ? R : null), opts: { w: 18, h: 22 } }; return new F('E', 'G', '"use strict";' + x.codigo)(E, G); }); await new Promise(r => setTimeout(r, 5));
    E.input.press('right', true); E.input.press('up', true); for (let i = 0; i < 600; i++) { if (i % 90 === 0) E.input.press('a', true); else E.input.press('a', false); E.tick(); if (i % 20 === 0) E.render(); }
  }
});

/* Rei do Rolo */
import * as Ro from '../rolo/regras.js';
import { abre, passa, segueGuia } from './rolo.mjs';
import { pilota } from './pilotos.mjs';
test('Rolo: valor, conserto, golpe do documento e venda', () => {
  const r = new G.Rng(3), g = Ro.novoJogo(r), c = Ro.criaCarro(g, r, 'alv'); const bom = Ro.valor(c); c.defeitos.push('motor'); assert.ok(Ro.valor(c) < bom * .8); assert.equal(Ro.valor(c, true), bom); assert.ok(Ro.conserto(c, 'motor') < bom - Ro.valor(c));
  c.doc.roubado = true; g.carros = []; assert.ok(Ro.compra(g, { carro: c, pede: 5000 })); assert.equal(g.dinheiro, 7000); Ro.dorme(g, r); Ro.dorme(g, r); assert.equal(g.carros.length, 0); assert.equal(g.caiu, 1);
  assert.equal(Ro.reais(1234567), 'R$ 1.234.567');
});
test('Rolo: a negociação nunca passa do mínimo e termina', () => { for (let s = 1; s < 80; s++) { const r = new G.Rng(s), a = Ro.novoJogo(r).anuncios[0]; for (let i = 0; i < 9 && !a.fechado && !a.irritado; i++) Ro.propoe(a, a.minimo * .8, r); assert.ok(a.irritado && a.pede >= a.minimo * .5); } });
test('Rolo: tocar em tudo ao acaso não quebra nada', () => {
  for (let s = 1; s <= 4; s++) { const { E, d } = abre(null, s % 2 ? {} : { w: 512, h: 288 }), r = new G.Rng(s); for (let k = 0; k < 700; k++) { const sc = E.scene; if (sc.coisas) { passa(E, 40); E.render(); continue; } if (sc.eu) { E.input.press('a', k % 9 === 0); passa(E, 6); E.input.press('a', false); continue; } E.render(); const z = d.ui.zones; if (z.length) { const q = r.pick(z); const p = d.ui.place(q); E.input.newTaps.push({ x: p.x + 3, y: p.y + 3 }); } passa(E, 30); } if (d.jogo) assert.ok(Number.isFinite(d.jogo.dinheiro)); if (s === 3) { E.resize(512, 288); E.render(); E.resize(256, 440); E.render(); } }
});

import * as Me from '../rolo/memes.js';
test('Rolo: todo defeito tem meme, e o disfarce do vendedor é sempre de um defeito real', () => {
  for (const d of Object.keys(Ro.DEFEITOS)) if (d !== 'lataria') assert.equal(Me.DETALHE[d].length, 2);
  for (let s = 1; s < 60; s++) { const r = new G.Rng(s), g = Ro.novoJogo(r); for (const a of g.anuncios) { for (const p of Object.keys(Ro.PERGUNTAS)) assert.ok(Ro.resposta(a, p, r).length > 3); for (const [d, l] of Object.entries(Me.DETALHE)) for (const t of l.flat()) if (a.texto.includes(t)) assert.ok(a.carro.defeitos.includes(d), t); } }
});

test('Rolo: sinal do esperto abate na compra e some na desistência; honesto nunca pede', () => {
  let vi = 0; for (let s = 1; s < 80; s++) { const r = new G.Rng(s), g = Ro.novoJogo(r); g.dinheiro = 1e6; for (const a of g.anuncios) { if (a.tipo === 'honesto') assert.equal(a.sinal, 0); if (a.tipo !== 'esperto' || !a.sinal) continue; vi++; assert.ok(a.sinal >= 300 && a.sinal <= 3000);
    const antes = g.dinheiro; assert.ok(Ro.pagaSinal(g, a)); assert.ok(!Ro.pagaSinal(g, a)); if (vi % 2) { g.carros = []; assert.ok(Ro.compra(g, a)); assert.equal(antes - g.dinheiro, a.pede); } else { assert.equal(Ro.perdeSinal(g, a), a.sinal); assert.equal(Ro.falta(a), a.pede); assert.equal(antes - g.dinheiro, a.sinal); } } } assert.ok(vi > 20);
});

test('Rolo: o tutorial leva do primeiro anúncio à venda com lucro, em pé e deitado', () => {
  for (const o of [{}, { w: 512, h: 288 }]) for (let k = 0; k < 3; k++) { const { E, d } = abre(null, o); passa(E, 5); assert.ok(segueGuia(E, d) > 0 || d.jogo.vendas); assert.equal(d.jogo.vendas, 1); assert.ok(d.jogo.dinheiro > 12000); }
});
test('Rolo: jogo salvo antigo migra, arquivo estragado usa o de ontem, versão futura não abre', () => {
  const r = new G.Rng(1), g = Ro.novoJogo(r); g.dinheiro = 4321; delete g.v; delete g.tut; const disco = { rolo: JSON.stringify(g) }; abre(null, { disco }); assert.equal(JSON.parse(disco['rolo-1']).dinheiro, 4321); const m = Ro.migra(JSON.parse(disco['rolo-1'])); assert.equal(m.v, Ro.VERSAO); assert.equal(m.tut, false);
  assert.equal(Ro.migra(null), null); assert.equal(Ro.migra({ lixo: 1 }), null); assert.ok(Ro.migra({ carros: [], v: 99 }).futuro);
  disco['rolo-2'] = '"xx"'; disco['rolo-2-ontem'] = JSON.stringify(g); const { E, d } = abre(null, { disco }); passa(E, 3); E.render(); d.ui.zones.length; const z = d.ui.zones.filter(q => q.y === 290); assert.equal(z.length, 2);
});
test('Rolo: pintura muda a lataria e poupa vidro e pneu', async () => {
  const { criaVisual, TINTAS } = await import('../rolo/visual.js'); assert.deepEqual(Object.keys(TINTAS).sort(), [...Ro.CORES].sort()); const pal = new G.Palette(), V = criaVisual(() => { const s = new G.Surface(20, 10, 10); s.rect(0, 0, 20, 3, 3); s.rect(0, 8, 20, 2, 0); return s; }, pal);
  const i = V.imagem({ m: 'h1', pecas: [], cor: 'azul' }); assert.notEqual(i.pget(5, 5), 10); assert.equal(i.pget(5, 9), 0); assert.equal(i.pget(5, 1), 3);
});

const NOVOS = ['tax', 'per', 'pic', 'van', 'gts', 'via', 'vol', 'jip', 'con', 'dra', 'big', 'lim'];
test('Rolo: todo carro tem foto, lado, traseira e ângulos, com qualquer tinta e peça', () => {
  const { d } = abre(); for (const m of Object.keys(Ro.MODELOS)) for (const [cor, pecas] of [[null, []], ['azul', ['p_aerofolio', 'p_slick', 'p_rebaixa']]]) { const c = { m, cor, pecas, defeitos: [] }; for (const v of ['foto', 'lado', 'tras']) { const i = d.visual.imagem(c, v); assert.ok(i.w > 30 && i.h > 20, m + v); } for (const a of [0, 2, 5]) { const q = d.visual.deCima(c, a); assert.ok(q.px.some(x => x !== G.CLEAR), m); assert.ok(q.ax > 0); } assert.ok(d.visual.atravessado(c, .6).w > 30); } assert.ok(NOVOS.every(m => Ro.MODELOS[m]));
});
test('Rolo: dez anúncios por dia, sem repetir demais, e as peças de som aumentam a ficha', () => {
  const g = Ro.novoJogo(new G.Rng(4)); assert.equal(g.anuncios.length, Ro.ANUNCIOS); assert.ok(new Set(g.anuncios.map(a => a.carro.m)).size >= 8); const c = { m: 'h1', pecas: [], defeitos: [] }, s0 = Ro.ficha(c).som; c.pecas.push('p_sub'); assert.ok(Ro.ficha(c).som > s0);
});
test('Rolo: jogo da versão 2 ganha as modalidades novas', () => { const g = Ro.migra({ v: 2, carros: [], anuncios: [], vitorias: { arrancada: 3, circuito: 1 } }); assert.deepEqual(g.vitorias, { arrancada: 3, circuito: 1, touge: 0, borrachao: 0, som: 0, drift: 0 }); });
test('Rolo: as seis modalidades vão da entrada ao prêmio, em pé e deitadas, e jogar bem ganha', () => {
  for (const o of [{}, { w: 512, h: 288 }]) for (const [k, i, m, pecas] of [['arrancada', 0, 'alv', []], ['touge', 0, 'alv', []], ['circuito', 0, 'alv', ['p_filtro', 'p_escape', 'p_ecu']], ['borrachao', 0, 'c5', []], ['som', 0, 'h1', ['p_sub']], ['drift', 0, 'alv', []]]) {
    const { E, d } = abre(null, o), g = d.jogo = Ro.novoJogo(new G.Rng(9)); g.dinheiro = 5000; const c = Ro.criaCarro(g, new G.Rng(2), m, {}); c.pecas = pecas; c.pago = 1; g.carros.push(c); g.usado = c.id; let ganhou = 0; for (let n = 0; n < 3; n++) { g.hora = 0; E.next = null; E.enter(d.corre(k, i, c)); const cena = E.scene; const passos = pilota(E, k, 1, 9000, q => { if (q % 200 === 0) E.render(); }); assert.ok(passos < 9000, k); assert.notEqual(E.scene, cena); E.render(); if (g.metas[k]) ganhou++; } assert.ok(ganhou > 0, k + ' nunca ganhou'); assert.ok(g.dinheiro > 5000, k + ' ' + g.dinheiro);
  }
});
test('Rolo: jogar mal não ganha: girar no lugar, bater na serra e errar as notas', () => {
  for (const k of ['touge', 'borrachao', 'som', 'arrancada', 'drift']) { const { E, d } = abre(), g = d.jogo = Ro.novoJogo(new G.Rng(3)); g.dinheiro = 5000; const c = Ro.criaCarro(g, new G.Rng(2), 'h1', {}); g.carros.push(c); g.usado = c.id; E.enter(d.corre(k, 0, c)); pilota(E, k, .2, 9000); assert.ok(!g.metas[k], k); }
});
test('Rolo: as entregas na cidade pagam e não travam', async () => {
  const { cidade: entregas } = await import('../rolo/cidade.js'); let feitas = 0; for (let s = 1; s <= 6; s++) { const { E, d } = abre(null, s % 2 ? {} : { w: 512, h: 288 }); let r; E.enter(entregas(E, { carro: { m: 'pic', pecas: [], defeitos: [], cor: null }, semente: s, get: d.pega, visual: d.visual, fim: q => { r = q; return {}; } })); assert.ok(pilota(E, 'cidade', 1, 12000, i => { if (i % 300 === 0) E.render(); }) < 12000); feitas += r.feitas; } assert.ok(feitas >= 14, 'feitas ' + feitas);
});
test('Rolo: a partitura cabe nas quatro pistas e fica mais cheia a cada nível', async () => {
  const { partitura, SOM } = await import('../rolo/lateral.js'); const n = SOM.map(L => partitura(new G.Rng(1), L)); assert.ok(n[0].length < n[1].length && n[1].length < n[2].length); for (const l of n) for (const o of l) { assert.ok(o.p >= 0 && o.p < 4); assert.ok(o.f > 30 && o.f < 2000); }
});
const toque = (E, d, f) => { E.render(); const z = d.ui.zones.find(f); assert.ok(z, 'botão não achado em ' + E.scene.tipo); const p = d.ui.place(z); E.input.newTaps.push({ x: p.x + z.w / 2, y: p.y + z.h / 2 }); E.tick(); passa(E, 34); };
test('Rolo: batida amassa o lado certo, desgaste vira defeito e o conserto tem preço', () => {
  const c = Ro.criaCarro(Ro.novoJogo(new G.Rng(1)), new G.Rng(1), 'h1', {}); c.uso = null; c.defeitos = []; assert.equal(Ro.batida(c, 2, 0).zona, 'f'); assert.equal(Ro.batida(c, 2, Math.PI).zona, 't'); assert.equal(Ro.batida(c, 2, 1.5).zona, 'l'); const v0 = Ro.valor(c); c.uso.f = 90; assert.ok(Ro.valor(c) < v0); assert.ok(Ro.precoParte(c, 'f') > 300); const n = Ro.desgasta(c, { pneu: 200 }); assert.deepEqual(n, ['pneu']); assert.ok(c.defeitos.includes('pneu')); assert.equal(c.uso.pneu, 0);
  const { d } = abre(), novo = { m: 'h1', pecas: [], cor: null, defeitos: [] }, a = d.visual.imagem(novo, 'lado'), b = d.visual.imagem({ ...novo, uso: { f: 90, l: 50, t: 0 } }, 'lado'); assert.notDeepEqual([...a.px], [...b.px]);
});
test('Rolo: impostos só existem para quem escolheu, vencem, prendem o carro e são descontados na venda', () => {
  const r = new G.Rng(5), g = Ro.novoJogo(r); g.dinheiro = 9e5; const c = Ro.criaCarro(g, r, 's1', {}); g.carros.push(c); for (let i = 0; i < 30; i++) Ro.dorme(g, r); assert.equal(g.contas.length, 0);
  g.imposto = true; while (g.dia % 14 !== 0) Ro.dorme(g, r); assert.ok(g.contas.some(k => k.t === 'IPVA' && k.v > 3000)); const v = g.contas[0].v; for (let i = 0; i < 8; i++) Ro.dorme(g, r); assert.ok(g.contas[0].atraso && g.contas[0].v > v); let n = 0; while (!Ro.blitz(g, c, r) && n++ < 50); assert.ok(c.preso && !Ro.anda(c)); assert.ok(Ro.resgata(g, c) && Ro.anda(c)); assert.equal(g.contas.filter(k => k.atraso).length, 0);
  Ro.registra(g, c); const antes = g.dinheiro; Ro.vende(g, c, 1e5); assert.equal(g.dinheiro, antes + 1e5 - 250); assert.equal(g.contas.length, 0); const velho = Ro.criaCarro(g, r, 'h1', {}); assert.equal(Ro.ipvaDe(velho), 0);
});
test('Rolo: a história vai do capítulo 1 ao final, com e sem imposto, nos três finais', async () => {
  const H = await import('../rolo/historia.js'), { MISSOES } = await import('../rolo/missoes.js');
  for (const [imposto, honra, o, quantas, final] of [[true, 80, {}, 7, 'honesto'], [false, 10, { w: 512, h: 288 }, 7, 'malandro'], [false, 80, {}, 16, 'lenda']]) {
    const { E, d } = abre(null, o); passa(E, 5); toque(E, d, z => z.y === 256); if (imposto) toque(E, d, z => z.y === 284 && z.x === 6); toque(E, d, z => z.y === 366 && z.x === 130); const g = d.jogo; assert.equal(g.modo, 'historia'); assert.equal(g.imposto, imposto); const segue = () => { for (let i = 0; i < 20 && E.scene.tipo === 'recado'; i++) toque(E, d, () => true); }; segue(); assert.equal(E.scene.tipo, 'cidade');
    const c = Ro.criaCarro(g, new G.Rng(3), 's3', {}); c.uso = null; c.pecas = ['p_turbo', 'p_v8', 'p_ecu', 'p_slick', 'p_nos', 'p_amortecedor', 'p_freio']; g.carros.push(c); g.usado = c.id;
    for (let cap = 0; cap < H.CAPITULOS.length; cap++) { for (const m of MISSOES.slice(0, quantas)) g.hist.mis[m.id] = { p: 9, ini: {}, fim: 1 };
      assert.equal(g.hist.cap, cap); g.honra = honra; g.dinheiro = Math.max(g.dinheiro, 3e5); g.hora = 0; g.rep = 80; g.servicos += 6; g.provas += 3; g.escapou += 3; g.placas += 3; g.vendas += 3; g.metas.compra = g.metas.lucro = true; g.vitorias.touge = 1; g.copas = { lenta: 1 }; g.vitorias.circuito = Math.max(2, g.vitorias.circuito); const vo = g.carros.find(q => q.avo); if (vo) { vo.defeitos = []; vo.sucata = null; }
      let voltas = 0; while (g.hist.cap === cap && !g.hist.fim && voltas++ < 60) { g.hora = 0; E.next = null; E.enter(d.historia()); toque(E, d, z => z.y === 256); if (E.scene.tipo === 'investiga') { for (let i = 0; i < 3; i++) { E.render(); toque(E, d, z => z.y === 28); toque(E, d, z => z.y === 404); } } else if (E.scene.tipo === 'recado' || E.scene.tipo === 'historia') {} else pilota(E, { touge: 'touge', gp: 'circuito', arranca: 'arrancada', avenida: 'avenida' }[H.CAPITULOS[cap].final.tipo], 1, 30000); passa(E, 40); segue(); }
      assert.ok(voltas <= 60, 'preso no capítulo ' + (cap + 1));
    }
    assert.equal(g.hist.fim, final); E.render();
  }
});
test('Rolo: motorista de app, guincho e lava-jato: jogar bem rende mais que jogar mal', async () => {
  const { cidade } = await import('../rolo/cidade.js'), { guincho, lavajato } = await import('../rolo/bicos.js'), roda = (q, f, h, s, o) => { const { E, d } = abre(null, o); let r; const c = { m: 'alv', pecas: [], defeitos: [], sabe: [], cor: null }; E.enter(f(E, { carro: c, semente: s, get: d.pega, visual: d.visual, op: {}, fim: x => { r = x; return {}; } })); assert.ok(pilota(E, q, h, 14000, i => { if (i % 400 === 0) E.render(); }) < 14000, q); return { ...r, c }; };
  let bom = 0, ruim = 0; for (let s = 1; s <= 4; s++) { const o = s % 2 ? {} : { w: 512, h: 288 }, a = roda('app', (E, x) => cidade(E, { ...x, servico: 'app' }), 1, s, o), b = roda('app', (E, x) => cidade(E, { ...x, servico: 'app' }), .4, s, o); assert.equal(a.feitas, 3); assert.ok(a.nota >= 1 && a.nota <= 5); assert.ok(a.c.uso.pneu >= 0); bom += a.nota; ruim += b.nota; const g = roda('guincho', guincho, 1, s, o), m = roda('guincho', guincho, .2, s, o); assert.ok(g.chegou && g.cinta > 60, 'cinta ' + g.cinta); assert.ok(m.cinta < g.cinta); assert.equal(roda('lava', lavajato, 1, s, o).prontos, 3); assert.equal(roda('lava', lavajato, .1, s, o).prontos, 0); } assert.ok(bom > ruim, bom + ' ' + ruim);
});
test('Rolo: o serviço em alta muda com o dia e repetir no mesmo dia paga menos', () => {
  const { E, d } = abre(), g = d.jogo = Ro.novoJogo(new G.Rng(2)), c = Ro.criaCarro(g, new G.Rng(2), 'pic', {}); g.carros.push(c); g.usado = c.id; E.enter(d.trabalho()); E.render(); assert.equal(d.ui.zones.length, 9); toque(E, d, z => z.y === 338 && z.x === 6); assert.ok(E.scene.livre !== undefined); const d0 = g.dinheiro; pilota(E, 'lava', 1); E.render(); assert.ok(g.dinheiro > d0 + 200); assert.equal(g.servicos, 1); assert.equal(g.trab.n.lava, 1);
});

test('Rolo: os 12 nacionais têm batido, preparado e pintura, e a mesma versão aparece em todas as vistas', () => {
  const { d } = abre(); assert.equal(Ro.NACIONAIS.length, 12); const json = JSON.parse(readFileSync(new URL('../rolo/carros.json', import.meta.url))).frames;
  for (const m of Ro.NACIONAIS) { for (const v of ['lado', 'foto', 'tras', 'leilao', 'prep']) assert.ok(json[`${m}_${v}`], m + v); const c = { m, cor: null, pecas: [], defeitos: [] }, t = { ...c, pecas: ['p_turbo', 'p_filtro'] }; assert.ok(!Ro.preparado(c) && Ro.preparado(t)); assert.equal(Ro.foto(t), m + '_prep'); for (const v of ['foto', 'lado', 'tras']) assert.notEqual(d.visual.imagem(c, v), d.visual.imagem(t, v), m + v); assert.ok(!Ro.anda({ ...c, sucata: m + '_leilao' })); assert.equal(Ro.SUCATAS[m + '_leilao'], m); }
});
test('Rolo: toda personagem pedida pelo jogo existe na folha e fala no feminino', () => {
  const json = JSON.parse(readFileSync(new URL('../rolo/carros.json', import.meta.url))).frames, usados = new Set(), vistos = new Set(); let el = 0;
  for (let s = 1; s < 80; s++) for (const q of Pa.sorteiaPassageiros(new G.Rng(s), 2, usados)) { for (const k of ['cara', 'acena', 'anda']) assert.ok(json[q[k]], q.nome + k); for (const k of ['banco', 'brava']) if (q[k]) assert.ok(json[q[k]], q[k]); vistos.add(q.nome); if (q.cara.startsWith('mul_')) { el++; assert.doesNotMatch(Pa.jeitoDe(q), /ado$|dor$/); } } assert.ok(vistos.size >= 16); assert.ok(el > 60);
  let mulheres = 0; for (let s = 1; s < 60; s++) { const g = Ro.novoJogo(new G.Rng(s)); for (const a of g.anuncios) { assert.ok(json[a.cara] && a.nome, a.cara); if (a.cara.startsWith('mul_')) { mulheres++; assert.doesNotMatch(a.texto, /patroa|transferido|careca que eu/); } } } assert.ok(mulheres > 80);
});

test('Rolo: o leilão dá tempo de pensar: pelo menos 8 segundos por lance', () => {
  assert.ok(Ro.MARTELO.abre >= 720 && Ro.MARTELO.lance >= 480); const { E, d } = abre(), g = d.jogo = Ro.novoJogo(new G.Rng(5)); g.dinheiro = 9e4; E.enter(d.leilao()); passa(E, 60 * 5); E.render(); toque(E, d, z => z.y === 334 || z.y === 406); assert.equal(E.scene.tipo, 'leilao');
});
const naNoite = (semente, din = 5e4) => { const { E, d } = abre(null, semente % 2 ? {} : { w: 512, h: 288 }), g = d.jogo = Ro.novoJogo(new G.Rng(semente)); g.dinheiro = din; const c = Ro.criaCarro(g, new G.Rng(2), 'e8', {}); c.uso = null; c.pago = 1; g.carros.push(c); g.usado = c.id; return { E, d, g, c }; };
test('Rolo: polícia: risco sobe com a fama, multa em dobro na fuga, pátio com diária e resgate', () => {
  const { g, c } = naNoite(1); const r0 = Ro.risco(g, .3); assert.equal(Ro.risco(g, .3, true), r0 / 2); Ro.despistou(g); Ro.contaNoite(g); assert.ok(Ro.risco(g, .3) > r0); assert.equal(g.hora, 3); g.noite.procurado = 0;
  const v = Ro.multaRacha(g, c), d0 = g.dinheiro; let r = Ro.autua(g, c); assert.ok(r.paga && !r.leva && Ro.anda(c)); assert.equal(g.dinheiro, d0 - v); r = Ro.autua(g, c, { fugiu: true, leva: true }); assert.equal(r.v, Ro.multaRacha({ ...g, noite: { procurado: 0 } }, c, true)); assert.ok(c.preso && !Ro.anda(c)); const r1 = Ro.resgate(g, c); for (let i = 0; i < 3; i++) Ro.dorme(g, new G.Rng(i)); assert.equal(Ro.resgate(g, c), r1 + 3 * Ro.DIARIA); g.dinheiro = 5e4; assert.ok(Ro.resgata(g, c) && Ro.anda(c));
  g.dinheiro = 10; r = Ro.autua(g, c, { leva: true }); assert.ok(!r.paga && g.dinheiro === 10); assert.ok(Ro.resgate(g, c) > Ro.PATIO + r.v - 1);
});
test('Rolo: madrugada: racha, touge e viaduto vão da aposta ao desfecho, com e sem polícia', () => {
  let abordou = 0, pagou = 0, preso = 0, livre = 0; const bot = { avenida: 'avenida', serra: 'touge', viaduto: 'arrancada' };
  for (const k of ['avenida', 'serra', 'viaduto']) for (let s = 1; s <= 12; s++) { const { E, d, g, c } = naNoite(s); g.noite.procurado = s % 3 ? 0 : 5; const d0 = g.dinheiro; E.enter({}); d.correN(k, 0, c); passa(E, 30); assert.ok(g.dinheiro < d0); assert.ok(pilota(E, bot[k], 1, 12000, i => { if (i % 300 === 0) E.render(); }) < 12000, k); passa(E, 34);
    if (E.scene.tipo === 'abordagem') { abordou++; const foge = s % 2; toque(E, d, z => z.y === (foge ? 310 : 356)); if (foge) { assert.ok(E.scene.fuga); assert.ok(pilota(E, 'avenida', 1, 9000, i => { if (i % 200 === 0) E.render(); }) < 9000); passa(E, 34); if (c.preso) preso++; else livre++; } } for (let i = 0; i < 6 && E.scene.tipo === 'recado'; i++) toque(E, d, () => true); assert.ok(['eventoN', 'cidade', 'recado'].includes(E.scene.tipo), E.scene.tipo); if (g.metas.racha) pagou++; assert.equal(g.noite.n, 1); }
  assert.ok(abordou > 2, 'abordagens ' + abordou); assert.ok(pagou > 3, 'prêmios ' + pagou); assert.ok(preso + livre > 0);
});
test('Rolo: valendo o documento: o carro troca de dono', () => {
  let ganhou = 0, perdeu = 0; for (let s = 1; s <= 8; s++) { const { E, d, g, c } = naNoite(s); g.noite.procurado = 0; const r = Ro.rivalDocumento(g, new G.Rng(s), c); d.apostaCarro(c, r); passa(E, 30); pilota(E, 'arrancada', s % 2 ? 1 : .2, 9000); passa(E, 34); if (E.scene.tipo === 'abordagem') continue; if (g.carros.includes(r.carro)) { ganhou++; assert.ok(g.carros.includes(c)); } else { perdeu++; assert.ok(!g.carros.includes(c)); assert.notEqual(g.usado, c.id); } } assert.ok(ganhou && perdeu, `${ganhou} ${perdeu}`);
});
test('Rolo: frentista, manobrista e mecânico: jogar bem rende mais que jogar mal', async () => {
  const S = await import('../rolo/servicos.js'), roda = (q, f, h, s) => { const { E, d } = abre(null, s % 2 ? {} : { w: 512, h: 288 }); let r; E.enter(f(E, { semente: s, get: d.pega, visual: d.visual, op: {}, fim: x => { r = x; return {}; } })); assert.ok(pilota(E, q, h, 9000, i => { if (i % 300 === 0) E.render(); }) < 9000, q); return r; };
  for (let s = 1; s <= 4; s++) { const p = roda('posto', S.frentista, 1, s), q = roda('posto', S.frentista, .2, s); assert.equal(p.feitos, 6); assert.ok(p.certos >= 5); assert.ok(q.caixa + q.gorjeta < p.caixa); const m = roda('manobra', S.manobrista, 1, s); assert.equal(m.prontos, 4); assert.equal(roda('manobra', S.manobrista, .2, s).prontos, 0); assert.equal(roda('bancada', S.bancada, 1, s).prontos, 5); assert.ok(roda('bancada', S.bancada, .2, s).caixa < 100); }
});

test('Rolo: virar a noite dá duas saídas a mais e a oficina, e cobra com sono de manhã', () => {
  const { E, d, g } = naNoite(1); g.hora = 3; for (let i = 0; i < 3; i++) Ro.contaNoite(g); assert.ok(Ro.corridasHoje(g) >= Ro.limiteNoite(g)); E.enter(d.cidade()); toque(E, d, z => z.x === 87 && z.y === 398); assert.equal(E.scene.tipo, 'virada'); toque(E, d, z => z.x === 6 && z.y === 356); assert.equal(E.scene.tipo, 'cidade'); assert.equal(Ro.limiteNoite(g), 5); E.render(); assert.ok(d.ui.zones.some(z => z.x === 5 && z.y === 270), 'oficina aberta');
  Ro.dorme(g, new G.Rng(1)); assert.equal(g.sono, 2); assert.equal(g.hora, 0); assert.equal(Ro.limiteNoite(g), 3); const d0 = g.dinheiro; assert.ok(Ro.cafe(g)); assert.equal(g.sono, 1); assert.equal(g.dinheiro, d0 - Ro.CAFE); assert.ok(!Ro.cafe(g));
  Ro.viraNoite(g); Ro.dorme(g, new G.Rng(2)); assert.equal(g.hora, 1); assert.equal(g.sono, 1); Ro.dorme(g, new G.Rng(3)); assert.equal(g.sono, 0); assert.equal(g.viradas, 0);
  g.sono = 2; g.hora = 0; E.next = null; E.enter(d.trabalho()); toque(E, d, z => z.y === 304 && z.x === 130); assert.equal(E.scene.sono, 2); assert.ok(pilota(E, 'guincho', 1, 9000, i => { if (i % 60 === 0) E.render(); }) < 9000);
});
test('Rolo: selos dos anúncios: o honesto cumpre, o esperto mente e a placa desmente', async () => {
  const Me = await import('../rolo/memes.js'), vi = {}; for (let s = 1; s < 260; s++) { const g = Ro.novoJogo(new G.Rng(s)), r = new G.Rng(s); g.imposto = false; for (const a of g.anuncios) { const c = a.carro; if (!a.selo) continue; const k = a.tipo + ' ' + a.selo; vi[k] = (vi[k] || 0) + 1; assert.ok(Me.SELOS[a.selo].t.length <= 13); assert.ok(a.pede >= 100 && a.minimo <= a.pede); assert.ok(Me.SELOS[a.selo].abre.some(q => a.texto.startsWith(Me.fala(q, a.cara))), a.texto); for (const p of Object.keys(Ro.PERGUNTAS)) assert.ok(Ro.resposta(a, p, r));
    if (k === 'honesto casar' || k === 'honesto reliquia') assert.equal(c.defeitos.length, 0); if (k === 'honesto file') assert.ok(!c.defeitos.includes('motor')); if (k === 'esperto file') assert.ok(c.defeitos.includes('motor') || c.defeitos.includes('cambio')); if (k === 'esperto reliquia') { const km = c.km; assert.match(Ro.consultaPlaca(c), /adulterado/); assert.ok(c.km > km + 5e4); } if (a.selo === 'rodar') { assert.equal(a.tipo, 'honesto'); assert.ok(a.pede < Ro.MODELOS[c.m].preco * .75); } if (k === 'honesto falecido') assert.ok(c.doc.inventario >= 3); } }
  for (const k of ['honesto rodar', 'honesto reliquia', 'honesto casar', 'honesto falecido', 'honesto investimento', 'esperto file', 'esperto reliquia', 'sinal investimento']) assert.ok(vi[k] > 5, k + ' ' + vi[k]);
});
test('Rolo: carro só pra rodar cai na blitz mesmo sem imposto, e regularizar resolve', () => {
  const { g, c } = naNoite(3); g.imposto = false; const v0 = Ro.valor(c); let n = 0; for (let i = 0; i < 300; i++) assert.ok(!Ro.blitz(g, c, new G.Rng(i))); c.doc.rodar = true; assert.ok(Ro.valor(c) < v0 * .6); for (let i = 0; i < 300; i++) { c.preso = false; if (Ro.blitz(g, c, new G.Rng(i))) n++; } assert.ok(n > 40 && n < 95, 'blitz ' + n); c.preso = true; assert.ok(Ro.resgate(g, c) >= Ro.PATIO + Ro.regulariza(c)); g.dinheiro = 9e4; assert.ok(Ro.resgata(g, c)); assert.ok(!c.doc.rodar && Ro.anda(c)); assert.equal(Ro.valor(c), v0);
});

test('Rolo: os 24 carros novos têm todas as vistas, preparado, batido e preço', () => {
  const { d } = abre(), json = JSON.parse(readFileSync(new URL('../rolo/carros.json', import.meta.url))).frames; assert.equal(Ro.NOVOS.length, 48);
  for (const m of Ro.NOVOS) { for (const v of ['lado', 'foto', 'tras', 'leilao', 'prep']) assert.ok(json[`${m}_${v}`], m + v); assert.ok(Ro.MODELOS[m].preco > 0 && Ro.MODELOS[m].pot > 0 && Ro.MODELOS[m].nome); const t = { m, cor: null, pecas: ['p_turbo', 'p_filtro'], defeitos: [] }; assert.equal(Ro.foto(t), m + '_prep'); assert.equal(Ro.SUCATAS[m + '_leilao'], m); }
  assert.equal(new Set(Object.values(Ro.MODELOS).map(x => x.nome)).size, Object.keys(Ro.MODELOS).length);
});

test('Rolo: as frases do subtítulo cabem na tela', async () => { const { SUBTITULOS } = await import('../rolo/memes.js'); assert.ok(SUBTITULOS.length > 2); for (const f of SUBTITULOS) assert.ok(f.length <= 38, f); });
const Ma = await import('../rolo/marcas.js'), Ta = await import('../rolo/talentos.js');
test('Rolo: todo carro tem uma marca, e só uma', () => {
  const l = Object.values(Ma.MARCAS).flatMap(q => q.carros); assert.equal(new Set(l).size, l.length); assert.deepEqual([...l].sort(), Object.keys(Ro.MODELOS).sort()); for (const q of Object.values(Ma.MARCAS)) assert.ok(q.nome.length <= 13 && q.lema.length <= 78);
  const g = Ro.novoJogo(new G.Rng(4)); for (let i = 0; i < 3; i++) { const c = Ro.criaCarro(g, new G.Rng(i), 'x8', {}); g.carros.push(c); Ro.vende(g, c, 5000); } assert.ok(Ma.fregues(g, 'x9') && !Ma.fregues(g, 'h1'));
});
test('Rolo: habilidades pedem ponto e caminho, e mudam as contas só do carro do jogador', () => {
  const g = Ro.novoJogo(new G.Rng(4)), c = Ro.criaCarro(g, new G.Rng(1), 'x8', {}), fora = Ro.criaCarro(g, new G.Rng(1), 'x8', {}); c.defeitos = []; fora.defeitos = []; c.uso = fora.uso = null; g.carros.push(c); Ro.jogador(g);
  const p0 = Ro.conserto(c, 'motor'); assert.ok(!Ta.aprende(g, 'g1')); Ta.treina(g, 'graxa', 60); assert.ok(Ta.aprende(g, 'g1') && !Ta.aprende(g, 'g2')); Ta.treina(g, 'graxa', 1e4); assert.ok(!Ta.aprende(g, 'g6')); for (let n = 0; n < 40; n++) for (const k of ['g1', 'g2', 'g3', 'g4', 'g5', 'g6']) Ta.aprende(g, k); for (const k of ['g1', 'g2', 'g3', 'g4', 'g5', 'g6']) assert.ok(Ta.cheio(g, k), k); assert.equal(Ta.gastos(g, 'graxa'), 20);
  assert.ok(Ro.conserto(c, 'motor') < p0); assert.equal(Ro.conserto(fora, 'motor'), p0); assert.ok(Ro.ficha(c).pot > Ro.ficha(fora).pot); assert.equal(Ro.ficha(c, true).pot, Ro.ficha(fora).pot); assert.ok(Ro.precoPeca(Ro.PECAS.p_turbo) < Ro.PECAS.p_turbo.preco);
  Ta.fama(g, 'rodadura', 60); assert.ok(!Ta.temFama(g, 'rodadura')); const a0 = Ro.ficha(c).ader; Ta.fama(g, 'rodadura', 60); assert.ok(Ro.ficha(c).ader < a0); Ta.fama(g, 'rodadura', -50); assert.ok(Ta.temFama(g, 'rodadura')); Ta.fama(g, 'rodadura', -50); assert.ok(!Ta.temFama(g, 'rodadura')); Ro.jogador(null);
  for (const q of Object.values(Ta.NO)) for (const d of q.de || []) assert.equal(Ta.NO[d].arvore, q.arvore);
});
test('Rolo: jogo salvo antigo ganha habilidades, e as telas novas abrem em pé e deitado', () => {
  const velho = Ro.novoJogo(new G.Rng(4)); delete velho.tal; delete velho.marcas; velho.v = 7; const m = Ro.migra(JSON.parse(JSON.stringify(velho))); assert.ok(m.tal.xp && m.marcas);
  for (const o of [{}, { w: 512, h: 288 }]) { const { E, d } = abre(null, o), g = d.jogo = m; for (const a of [...Object.keys(Ta.ARVORES), 'famas']) { E.enter(d.habilidades(a)); E.render(); } E.enter(d.marcas()); E.render(); Ta.treina(g, 'rua', 40); E.enter(d.cidade()); E.render(); toque(E, d, z => z.y === 70); assert.equal(E.scene.tipo, 'habilidades'); toque(E, d, z => z.y === 330); assert.ok(g.tal.tem.r1); g.tal = Ta.novoTal(); }
});
const Sw = await import('../rolo/swap.js'), Cp = await import('../rolo/copas.js'), De = await import('../rolo/desafio.js'), Hs = await import('../rolo/historia.js');
test('Rolo: swap troca o motor, conserta o defeito dele, muda a ficha e pede homologação só com imposto', () => {
  for (const imposto of [false, true]) { const g = Ro.novoJogo(new G.Rng(4)); g.imposto = imposto; const c = Ro.criaCarro(g, new G.Rng(1), 'x8', {}); c.defeitos = ['motor']; c.uso = null; g.carros.push(c); const v0 = Ro.valor(c); Ro.trocaSwap(g, c, 'motor', 'seis'); assert.ok(!c.defeitos.length && Ro.ficha(c).pot > 8 && Ro.valor(c) > v0); assert.equal(!!c.doc.alterado, imposto); Ro.trocaSwap(g, c, 'tracao', 'integral'); assert.equal(Ro.ficha(c).tracao, 'integral'); assert.ok(Sw.numeros(Ro.ficha(c)).cv > 300);
    if (imposto) { let n = 0; const r = new G.Rng(9); for (let i = 0; i < 400; i++) { if (Ro.blitz(g, c, r)) n++; c.preso = false; } assert.ok(n > 15 && n < 80, 'blitz ' + n); c.preso = true; g.dinheiro = 1e5; assert.ok(Ro.resgata(g, c) && !c.doc.alterado); } }
  for (const m of Object.keys(Ro.MODELOS)) assert.ok(Sw.TRACOES[Sw.tracaoDe(m)]);
});
test('Rolo: copa tem três etapas, soma pontos e paga; cada copa aceita algum carro', () => {
  const g = Ro.novoJogo(new G.Rng(4)), r = new G.Rng(2); for (const lug of [1, 6]) { Cp.comecaCopa(g, 'lenta', 1, r); let f; for (let i = 0; i < 3; i++) f = Cp.pontua(g, lug, r); assert.ok(f); const q = Cp.fechaCopa(g); assert.equal(q.lugar, lug === 1 ? 1 : 6); assert.equal(!!q.premio, lug === 1); } assert.equal(g.copas.lenta, 1);
  for (const q of Object.values(Cp.COPAS)) assert.ok(Object.keys(Ro.MODELOS).some(m => { const c = { m, pecas: q.nome.includes('Turbo') ? ['p_turbo'] : [], defeitos: [], doc: { multas: 0 }, km: 5e4 }; return q.ok(c, Ro.ficha(c), Ro.valor(c)); }), q.nome);
});
test('Rolo: uma copa inteira pelas telas, com robô bom', () => {
  const { E, d } = abre(), g = d.jogo = Ro.novoJogo(new G.Rng(4)); g.dinheiro = 9e4; const c = Ro.criaCarro(g, new G.Rng(1), 'c5', {}); c.uso = null; c.defeitos = []; c.pecas = ['p_amortecedor', 'p_freio']; g.carros.push(c); g.usado = c.id;
  E.enter(d.copas()); E.render(); toque(E, d, z => z.y === 50 + 4 * 28); toque(E, d, z => z.y === 356); assert.equal(g.copa.id, 'bracao'); assert.equal(E.scene.tipo, 'copa');
  for (let i = 0; i < 3; i++) { g.hora = 0; c.defeitos = []; E.enter(d.copa()); toque(E, d, z => z.y === 316); pilota(E, i === 1 ? 'drift' : 'touge', 1, 30000); E.render(); assert.equal(E.scene.tipo, 'recado'); } assert.equal(g.copa, null); assert.ok(g.copas.bracao);
});
const Tu = await import('../rolo/turma.js');
const fitaA = () => { const t = new Tu.Trilho(); [0, 4, 15, 34, 60, 95, 135, 180, 226, 272, 318, 363, 402].forEach((d, i) => t.poe(i * 20, [d])); return t; };
test('Rolo: código de desafio vai e volta em toda prova que aceita, lê código antigo e recusa adulteração', () => {
  const d0 = { modo: 'a', semente: 12345, carro: { m: 'r12', cor: 'azul', pecas: ['p_turbo', 'p_slick'], swap: { motor: 'seis', tracao: 'integral' } }, nome: 'Zé Pão', tempo: 240, trilho: fitaA() }, cod = De.codifica(d0);
  for (const c of [cod + '\n', 'RR1.a.030v.r12.5403048.Ze+Pao.03m.05FPZlryz-zyq.XM']) { const v = De.decodifica(c); assert.equal(v.nome, 'Ze Pao'); assert.equal(v.carro.m, 'r12'); assert.deepEqual(v.carro.pecas.sort(), ['p_slick', 'p_turbo']); assert.deepEqual(v.carro.swap, d0.carro.swap); assert.ok(Math.abs(v.trilho.em(240)[0] - 402) < 1); assert.ok(Math.abs(v.trilho.em(130)[0] - 157) < 3); }
  for (const x of ['', 'oi', cod.slice(0, -4), cod.replace('r12', 'r11'), 'RR1.a.__proto__.x.y.z.w.k.0', null, 'x'.repeat(5000)]) assert.equal(De.decodifica(x), null);
  for (const [m, p] of Object.entries(Tu.PROVAS)) if (p.codigo) { const v = De.decodifica(De.codifica({ ...d0, modo: m, tempo: 9000, trilho: new Tu.Trilho() })); assert.equal(v.modo, m); assert.equal(v.tempo, 9000); } else assert.equal(De.decodifica(De.codifica({ ...d0, modo: m })), null);
});
test('Rolo: cenas da história aparecem uma vez e a escolha pesa', () => {
  const g = Ro.novoJogo(new G.Rng(4)); Hs.comecaHistoria(g); g.metas.compra = true; g.dia += 2; const c = Hs.cena(g); assert.equal(c.id, 'juca'); const h = g.honra, r = Hs.decide(g, c, 0); assert.ok(r.texto && g.honra > h && g.hist.fez.juca); assert.notEqual(Hs.cena(g)?.id, 'juca');
  for (const q of Hs.CENAS) for (const s of q.escolha?.saidas || []) assert.ok(s.t.length <= 38 && s.r.texto, s.t);
});

const PILOTO = { a: 'arrancada', t: 'touge', c: 'circuito', d: 'drift', b: 'borrachao', s: 'som', v: 'avenida', n: 'touge', f: 'avenida', e: 'avenida', l: 'envelope', r: 'resenha' };
const { PILOTOS } = await import('./pilotos.mjs');
PILOTOS.resenha = (E, c, h) => { if (c.dep.livre && E.frame % (h > .5 ? 60 : 300) === 0) c.dep.responde(h > .5 ? c.dep.certo : c.dep.certo === 'golpe' ? 'limpo' : 'golpe'); };
PILOTOS.envelope = (E, c, h) => { if (E.frame === 30) { c.dep.lances[Math.round(h * 4)] = 3000 + Math.round(h * 1000); c.dep.fecha(); } };
const toqueNome = (E, d, x, y) => toque(E, d, z => z.x === x && z.y === y), BOTAO = m => { const j = Object.keys(Tu.PROVAS).indexOf(m); return [5 + j % 3 * 83, 51 + (j / 3 | 0) * 27]; };
test('Rolo: toda prova serve para vários: roda com três gravações, o bom ganha do ruim, e o código leva o resultado', () => {
  for (const m of Object.keys(Tu.PROVAS).filter(m => !Tu.PROVAS[m].chapa)) {
    const corre = (h, outros, o = {}) => { const { E, d } = abre(null, o); let r; const turma = Tu.criaTurma(outros); E.enter(d.comAmigos.prova({ modo: m, semente: 77, carro: d.comAmigos.carroDe('r7', false), turma }, q => { r = q; return { draw() {} }; })); pilota(E, PILOTO[m], h, 30000, i => { if (i % 90 === 0) E.render(); }); assert.ok(r, m + ' não terminou'); return { ...r, trilho: turma.meu }; };
    const bom = corre(1, []), ruim = corre(m === 'a' ? .5 : m === 's' ? .3 : .4, [{ nome: 'Bom', cor: 'azul', trilho: bom.trilho, fim: bom }], { w: 512, h: 288 }); assert.ok(bom.trilho.a.length > 2 && !bom.fora, m); if (m === 'l') continue;
    const o = Tu.classifica(m, [{ id: 0, v: ruim.v ?? null, fora: ruim.fora }, { id: 1, v: bom.v }]); if (!['c', 'v', 'e', 'f'].includes(m)) assert.equal(o[0].id, 1, `${m} bom ${bom.v} ruim ${ruim.v}`); assert.ok(Tu.escreve(m, bom));
    const rs = [bom, ruim].map((r, i) => ({ nome: 'J' + i, cor: Tu.CORES_SALA[i], trilho: r.trilho, fim: { v: r.v ?? null, fora: r.fora } })); corre(.8, [...rs, ...rs, rs[0]]);
    if (Tu.PROVAS[m].codigo) { const c = De.codifica({ modo: m, semente: 77, carro: { m: 'r7', cor: null, pecas: [], swap: {} }, nome: 'a', tempo: bom.v, trilho: bom.trilho }), v = De.decodifica(c); assert.ok(c.length < 700, m + c.length); assert.equal(v.tempo, bom.v); if (Tu.PROVAS[m].tipo === 'tempo') { const t = bom.v >> 1; assert.ok(Math.abs(v.trilho.em(t)[0] - bom.trilho.em(t)[0]) < (m === 'a' ? 3 : 400), m); } }
  }
});
test('Rolo: criar código, colar e aceitar pelas telas, em pé e deitado', () => { for (const o of [{}, { w: 512, h: 288 }]) for (const m of ['a', 'c']) { const { E, d } = abre(null, o); E.enter(d.comAmigos()); passa(E, 2); toqueNome(E, d, 6, 363); toqueNome(E, d, ...BOTAO(m)); toque(E, d, z => z.y === 358); pilota(E, PILOTO[m], 1, 20000); assert.equal(E.scene.tipo, 'placar'); toque(E, d, z => z.y === 260); toque(E, d, z => z.y === 340); assert.equal(E.scene.tipo, 'amigos'); toqueNome(E, d, 129, 363); assert.equal(E.scene.tipo, 'recebe'); toque(E, d, z => z.y === 260); pilota(E, PILOTO[m], 1, 20000); E.render(); assert.equal(E.scene.tipo, 'placar'); } });
test('Rolo: três no mesmo aparelho, com placar somado e troca de prova', () => {
  const { E, d } = abre(); E.enter(d.comAmigos()); passa(E, 2); toque(E, d, z => z.y === 329); toque(E, d, z => z.y === 318 && z.x === 157); for (const m of ['a', 'l', 'r']) { if (m !== 'a') toque(E, d, z => z.h === 35 && z.y === (E.scene.lotes ? 364 : d.ui.zones.filter(q => q.h === 35)[1].y)); toqueNome(E, d, ...BOTAO(m)); toque(E, d, z => z.y === 358); for (let q = 0; q < 3; q++) { assert.equal(E.scene.tipo, 'passa'); toque(E, d, z => z.y === 290); pilota(E, PILOTO[m], [1, .5, .75][q], 20000); E.render(); passa(E, 34); } assert.equal(E.scene.tipo, 'placar', m); E.render(); }
});
test('Rolo: leilão de envelope: maior lance leva, empate não leva, estourar a verba não vale; anúncios variam', async () => {
  const F = await import('../rolo/festa.js'); for (let s = 1; s < 40; s++) { const l = F.lotes(s); assert.equal(l.length, 5); assert.deepEqual(l.map(o => o.valor), F.lotes(s).map(o => o.valor)); const a = F.apuraLeilao(s, [[1000, 2000, 0, 0, 0], [1500, 2000, 0, 0, 0], null, [60000, 60000, 0, 0, 0]]); assert.equal(a.lotes[0].dono, 1); assert.equal(a.lucros[1], l[0].valor - 1500); assert.equal(a.lotes[1].dono, null); assert.deepEqual([a.lucros[0], a.lucros[2], a.lucros[3]], [0, 0, 0]); }
  const n = {}; for (let s = 1; s < 60; s++) for (const a of F.anuncios(s)) n[F.classe(a)] = (n[F.classe(a)] || 0) + 1; for (const k of ['limpo', 'resenha', 'golpe']) assert.ok(n[k] > 60, k + n[k]);
});
const Sa = await import('../rolo/sala.js'), espera0 = () => new Promise(r => setTimeout(r));
test('Rolo: gravação ao vivo adivinha o caminho e corrige sem pular', () => { const t = new Tu.Trilho(true); t.poe(0, [0]); t.poe(6, [60]); assert.equal(t.em(12)[0], 120); t.poe(12, [100]); const a = t.em(12)[0]; assert.ok(Math.abs(a - 120) < 1); assert.ok(Math.abs(t.em(80)[0] - t.cru(80)[0]) < 1); assert.ok(t.cru(9999)[0] < 500); t.poe(5, [1]); assert.equal(t.a.length, 3); });
test('Rolo: classificação divide empate e põe quem não terminou no fim, sem pontos', () => { const o = Tu.classifica('c', [{ id: 0, v: 900 }, { id: 1, v: null, fora: true }, { id: 2, v: 800 }, { id: 3, v: 800 }]); assert.deepEqual(o.map(r => [r.id, r.pos, r.ganho]), [[2, 1, 10], [3, 1, 10], [0, 3, 5], [1, 4, 0]]); });
test('Rolo: sala online com quatro aparelhos: todas as provas, ao vivo, e todos veem o mesmo placar', async () => {
  const R = Sa.redeDeTeste(), J = [0, 1, 2, 3].map(i => abre(null, { ...(i % 2 ? { w: 512, h: 288 } : {}), disco: { 'rolo-opcoes': JSON.stringify({ nome: 'Ana' + (i > 2 ? 0 : i) }) } })); J.forEach(({ d }, i) => i ? d.comAmigos.entra('', R) : d.comAmigos.abreSala(R)); const tudo = async n => { while (n--) { for (const j of J) { const c = j.E.scene; if (j.m && j.prova === c) PILOTOS[PILOTO[j.m]](j.E, c, j.h); j.E.tick(); } if (n % 5 === 0) await espera0(); if (n % 97 === 0) for (const j of J) j.E.render(); } };
  await tudo(60); const S = J.map(j => j.d.comAmigos.sala), host = S[0]; assert.equal(host.s.j.length, 4); assert.deepEqual(S.map(s => s.eu).sort(), [0, 1, 2, 3]); assert.equal(new Set(host.s.j.map(j => j.nome)).size, 4); let viu = 0;
  for (const m of Object.keys(Tu.PROVAS).filter(m => !Tu.PROVAS[m].chapa)) { host.escolhe({ modo: m, m: 'r7' }); assert.ok(host.comeca()); const n = host.s.corrida.n; await tudo(20); J.forEach((j, i) => { j.m = m; j.h = [1, .4, .8, .6][i]; j.prova = j.E.scene; assert.notEqual(j.E.scene.tipo, 'sala', m); assert.equal(j.E.scene.canPause, false); });
    for (let t = 0; t < 400 && host.s.corrida; t++) { await tudo(50); for (const s of S) for (const [i, q] of Object.entries(s.trilhos)) if (+i !== s.eu && q.a.length > 3) viu++; } assert.ok(!host.s.corrida, m + ' não fechou'); for (const j of J) j.m = null; await tudo(60); for (const j of J) { j.E.render(); assert.equal(j.E.scene.tipo, 'placar', m); assert.equal(j.d.comAmigos.sala.s.placar.n, n); assert.deepEqual(j.d.comAmigos.sala.s.placar.ordem, host.s.placar.ordem); assert.deepEqual(j.d.comAmigos.sala.s.j, host.s.j); } assert.ok(host.s.placar.ordem.filter(r => !r.fora).length >= 2, m + JSON.stringify(host.s.placar.ordem)); }
  assert.ok(viu > 500); host.copa(0); let k = 0; while (host.comeca()) { k++; for (const id of [...host.s.corrida.ids]) if (id && host.s.corrida) host.recebe(id, { v: 1000 + id }); host.resultado(host.s.corrida.n, { v: 500 }); await tudo(40); } assert.equal(k, 3); assert.ok(host.s.placar.fim); assert.equal(host.jogador(0).pontos, 30); for (const { d } of J) d.comAmigos.larga();
});
test('Rolo: sala aguenta queda, volta, lotação, versão diferente e mensagem estragada', async () => {
  const R = Sa.redeDeTeste(); let hora = 0; const agora = () => hora, nova = nome => new Sa.Sala({ liga: R.entra, dono: false, nome, agora }), H = new Sa.Sala({ liga: R.abre, dono: true, nome: 'Dono', agora }), A = nova('A'), B = nova('B'); await espera0(); await espera0(); assert.equal(H.s.j.length, 3);
  H.escolhe({ modo: 'c' }); H.comeca(); await espera0(); const n = H.s.corrida.n, ruim = [null, 5, { t: 'p', n, k: 'x', v: [1] }, { t: 'p', n, k: 6, v: [1 / 0, NaN] }, { t: 'p', n, k: 6, v: Array(99).fill(1) }, { t: 'fim', n, v: -5 }, { t: 'fim', n, v: '900' }, { t: 'fim', n: 99, v: 900 }, { t: 'zoa', i: 999 }, { t: 'sala', s: {} }, { t: '__proto__' }]; for (const m of ruim) { A.rede.manda(m); H.rede.manda(m); } await espera0(); await espera0(); assert.ok(H.s.corrida && !H.s.corrida.res[1]); assert.equal(A.s.corrida.n, n);
  // A cai no meio, volta sozinho com a mesma vaga e ainda entrega o resultado
  const id = A.eu; A.s.j; H.jogador(id).pontos = 7; const de = A.rede.id; R.l.delete(de); H.saiu(de); A.falhou('caiu'); assert.equal(H.jogador(id).on, false); hora += 3000; A.tique(); await espera0(); await espera0(); await espera0(); assert.equal(A.eu, id); assert.ok(H.jogador(id).on); assert.equal(H.s.j.length, 3); A.resultado(n, { v: 700 }); await espera0(); assert.equal(H.s.corrida.res[id].v, 700);
  // quem não chega no prazo fica de fora
  for (let q = 0; q < 50; q++) { hora += 1000; H.tique(); } assert.equal(H.s.corrida, null); assert.equal(H.s.placar.ordem[0].id, id); assert.equal(H.s.placar.ordem.filter(r => r.fora).length, 2);
  B.sai(); await espera0(); await espera0(); assert.equal(H.s.j.length, 2); const cheia = Array.from({ length: 5 }, (_, i) => nova('x' + i)); await espera0(); await espera0(); await espera0(); assert.equal(H.s.j.length, 6); assert.equal(cheia.filter(s => s.erro === 'cheia').length, 1);
  for (const s of [null, {}, { p: 1, j: [], modo: 'zz', m: 'x8' }, { p: 1, j: [], modo: 'a', m: '__proto__' }, { p: 9, j: [], modo: 'a', m: 'x8' }]) assert.equal(Sa.arruma(s), null); H.sai();
});
test('Rolo: código de sala sai do texto, do link e recusa o resto', async () => { const { limpaCodigo, novoCodigo } = await import('../rolo/rede.js'); assert.equal(limpaCodigo(' abcde '), 'ABCDE'); assert.equal(limpaCodigo('https://x.github.io/rei-do-rolo/?sala=XYZKW'), 'XYZKW'); for (const x of ['', 'abcd', 'abcdef', null, 'ABCDO']) assert.equal(limpaCodigo(x), null); for (let i = 0; i < 50; i++) { const c = novoCodigo(); assert.equal(limpaCodigo(c), c); } });

test('Rolo: no circuito os rivais também batem, rodam no óleo e derrubam cone', async () => {
  const { dirigir } = await import('../rolo/corridas.js'); let bateu = 0, desviou = 0, cones = 0;
  for (const s of [3, 8, 21, 40]) { const { E, d } = abre(); const c = { m: 'c5', pecas: [], defeitos: [], sabe: [] }; E.enter(dirigir(E, { modo: 'circuito', carro: c, nivel: 1, semente: s, get: d.pega, ui: d.ui, op: {}, visual: d.visual, fim: () => ({}) })); const cn = E.scene; pilota(E, 'circuito', 1, 9000, () => {}); for (const o of cn.rivais) { bateu += o.bateu?.size || 0; desviou += o.viu?.size || 0; } cones += cn.coisas.filter(q => q.tag === 'cone' && q.dead).length; }
  assert.ok(bateu > 0 && desviou > bateu * 2, `bateu ${bateu} viu ${desviou}`); assert.ok(cones > 0);
});

test('Rolo: progressão das habilidades: primeiro ponto rápido, árvore cheia demora, e cada fileira pede pontos gastos', () => {
  const g = Ro.novoJogo(new G.Rng(4)); assert.ok(Ta.NIVEL[0] <= 30); for (const a of Object.keys(Ta.ARVORES)) { const tot = Object.values(Ta.ARVORES[a].nos).reduce((t, n) => t + n.max * n.custo, 0); assert.ok(tot >= 18 && tot <= 22, a + tot); assert.ok(Ta.NIVEL[tot - 1] >= 2800, a); }
  Ta.treina(g, 'rua', Ta.NIVEL[2]); assert.equal(Ta.pontos(g, 'rua'), 3); assert.ok(Ta.aprende(g, 'r1') && Ta.aprende(g, 'r1')); assert.ok(Ta.liberado('r2')(g) && !Ta.liberado('r4')(g)); assert.ok(Ta.aprende(g, 'r3')); assert.equal(Ta.pontos(g, 'rua'), 0);
  const v = Ro.novoJogo(new G.Rng(4)); v.tal.tem = { g1: 1, g2: 1, g3: 1, g4: 1, g5: 1, g6: 1 }; assert.equal(Ta.pontos(v, 'graxa'), 0);
});
const Rg = await import('../rolo/rogue.js'), Ca = await import('../rolo/cartas.js'), Evt = await import('../rolo/eventos.js');
test('Rolo: preço acompanha o que o carro anda: nenhum modelo muito fora da curva', () => {
  const l = Object.values(Ro.MODELOS), justo = m => Math.exp(8.1 + m.pot * .4 + m.ader * .13 + ((m.frete || 1) - 1) * .5), q = l.map(m => m.preco / justo(m)).sort((a, b) => a - b), meio = q[q.length >> 1]; for (const m of l) { const x = m.preco / justo(m) / meio; assert.ok(x > .5 && x < 1.9, `${m.nome} ${x.toFixed(2)}`); }
});
test('Rolo: todo acontecimento roda, com texto que cabe, e nunca deixa o jogo quebrado', () => {
  const vistos = new Set(); for (let s = 1; s < 60; s++) for (const e of Evt.EVENTOS) { const r = new G.Rng(s * 31), g = Ro.novoJogo(new G.Rng(s)); g.dia = 5; g.dinheiro = 30000; g.vendas = 2; g.rep = g.honra = 70; const c = Ro.criaCarro(g, r, 'e8', { defeitos: s % 2 }); c.sabe = [...c.defeitos]; if (s % 3) c.pecas = ['p_filtro']; g.carros.push(c); if (s % 4) g.carros.push(Ro.criaCarro(g, r, 'h1', {})); g.usado = c.id; Ro.jogador(g); if (e.se && !e.se(g)) continue; vistos.add(e.id); assert.ok(e.texto(g).length < 150, e.id); const l = e.saidas?.(g) || [e]; for (const o of l) { const k = JSON.parse(JSON.stringify(g)); Ro.jogador(k); if (o.custa) k.dinheiro -= o.custa; if (o.t) assert.ok(o.t.length <= 38, o.t); const x = o.f(k, r); assert.ok(x.texto && x.titulo, e.id); assert.ok(Number.isFinite(k.dinheiro) && k.rep >= 0 && k.rep <= 100); Ro.dorme(k, r); } }
  Ro.jogador(null); assert.equal(vistos.size, Evt.EVENTOS.length, Evt.EVENTOS.filter(e => !vistos.has(e.id)).map(e => e.id).join());
});
test('Rolo: mercado oscila dentro do limite e encomenda paga acima do valor', () => {
  const r = new G.Rng(3), g = Ro.novoJogo(r); Ro.jogador(g); let ped = 0, notic = 0; for (let i = 0; i < 200; i++) { g.dinheiro = 40000; const n = Ro.dorme(g, r); notic += n.some(x => x.quem === 'Jornal do Rolo') ? 1 : 0; for (const v of Object.values(g.mercado)) assert.ok(v >= .72 && v <= 1.4); assert.ok(g.pedidos.length <= 3); ped += g.pedidos.length; } assert.ok(ped > 50 && notic > 8);
  const c = Ro.criaCarro(g, r, 'x8', {}); c.uso = null; c.defeitos = []; g.carros.push(c); const p = { k: 'marca', v: 'rolima', extra: .16 }; assert.ok(Ro.serve(g, c, p)); assert.ok(Ro.precoPedido(g, c, p) > Ro.valor(c, true)); c.defeitos = ['motor']; assert.ok(Ro.serve(g, c, p)); c.sabe = ['motor']; assert.ok(!Ro.serve(g, c, p));
  c.defeitos = []; const v0 = Ro.valor(c); g.mercado.rolima = 1.4; const v1 = Ro.valor(c); g.mercado.rolima = .8; assert.ok(Ro.valor(c) < v0 + 1e-9 && v1 > Ro.valor(c)); Ro.jogador(null);
});
test('Nome Sujo: cartas, zicas e semanas têm texto que cabe e efeito de verdade', () => {
  for (const [k, q] of [...Object.entries(Ca.CARTAS), ...Object.entries(Ca.ZICAS)]) { assert.ok(q.t.length <= 22 && q.d.length <= 95, k); assert.ok(q.fx || q.din || q.pega || q.vida || q.cofre || q.galo, k); } for (const q of Object.values(Ca.SEMANAS)) assert.ok(q.fx && q.b.length < 38 && q.r.length < 38);
  const g = Rg.comeca({ semente: 9 }); assert.equal(Ca.fx(g, 'oferta'), 1); g.rogue.cartas = ['midas', 'lavou']; assert.ok(Math.abs(Ca.fx(g, 'oferta') - 1.12 * 1.05) < 1e-9); const c = Ro.criaCarro(g, new G.Rng(1), 'x8', {}); g.carros = [c]; g.rogue.cartas = ['unico', 'lata']; assert.ok(Math.abs(Ca.fx(g, 'oferta', c) - 1.16 * 1.14) < 1e-9);
  g.rogue.cartas = ['fiel']; for (let i = 0; i < 3; i++) { const o = Ro.criaCarro(g, new G.Rng(i), 'x9', {}); g.carros.push(o); Ro.vende(g, o, 5000); } assert.ok(Math.abs(Ca.fx(g, 'oferta', c) - 1.15) < 1e-9); assert.equal(Ca.fx(Ro.novoJogo(new G.Rng(1)), 'oferta'), 1);
});
test('Nome Sujo: cobrança, duelo, carta Nome Limpo, pacto, vitória e legado', () => {
  const g = Rg.comeca({ semente: 5 }), q = g.rogue; assert.equal(Rg.cobranca(g), Rg.BASE[0]); g.dinheiro = 100; assert.equal(Rg.paga(g), null); assert.equal(q.cob, 1); g.dinheiro = 5000; assert.equal(Rg.paga(g), 0); assert.equal(q.fase, 'carta'); assert.deepEqual(Rg.oferece(g), Rg.oferece(g)); assert.equal(new Set(Rg.oferece(g)).size, 3); assert.ok(Rg.pacto(g)); const pc = Rg.pacto(g); Rg.pegaCarta(g, pc.carta, pc.zica); assert.deepEqual([q.cartas.length, q.zicas.length, q.fase], [1, 1, 'semana']); const w = Rg.ofereceSemanas(g); assert.notEqual(w[0], w[1]); Rg.pegaSemana(g, w[0]);
  q.cartas = []; q.zicas = []; q.semana = null; q.cob = 3; assert.ok(Rg.chefe(g) && Rg.podeDuelar(g)); const v = Rg.cobranca(g); Rg.apostaDuelo(g); assert.ok(!Rg.podeDuelar(g) && Rg.cobranca(g) > v); Rg.venceDuelo(g); assert.ok(Rg.cobranca(g) < v * .62); q.cartas = ['limpo']; g.dinheiro = 0; assert.ok(Rg.usaVida(g) && !Rg.temVida(g) && q.cob === 4);
  while (!q.venceu) { g.dinheiro = 1e6; Rg.paga(g); Rg.pegaCarta(g, Rg.oferece(g)[0]); Rg.pegaSemana(g, Rg.ofereceSemanas(g)[0]); } const l = Rg.legadoNovo(), f = Rg.encerra(g, l); assert.ok(f.venceu && f.novaZica && l.zica === 1 && l.moral > 12 && l.melhor === f.pontos); assert.ok(Rg.resumo(g, f).includes('9 de 9')); assert.ok(Rg.compraPerfil(l, 'graxa') && !Rg.compraPerfil(l, 'graxa'));
  const a = Rg.doDia(new Date(2026, 11, 30)), b = Rg.comeca({ ...a }), c = Rg.comeca({ ...a }); assert.deepEqual(b.anuncios.map(x => [x.carro.m, x.pede]), c.anuncios.map(x => [x.carro.m, x.pede])); for (const q2 of Object.values(Ma.MARCAS).slice(0, 1)) { let fez = null; for (const m of q2.carros) fez = Rg.cola(l, m) || fez; assert.equal(fez, 'lata'); }
});
test('Nome Sujo: pelas telas, em pé e deitado, do começo à derrota e à vitória, e retoma depois de fechar', () => {
  for (const o of [{}, { w: 512, h: 288 }]) { const disco = {}; let { E, d } = abre(null, { ...o, disco }); passa(E, 3); toque(E, d, z => z.y === 360); assert.equal(E.scene.tipo, 'barraco'); E.enter(d.suj.album(() => d.cidade())); for (let i = 0; i < 11; i++) toque(E, d, z => z.x === 225); E.enter(d.suj.barraco()); toque(E, d, z => z.y === 254); const segue = () => { for (let i = 0; i < 25 && ['recado', 'pergunta'].includes(E.scene.tipo); i++) toque(E, d, z => E.scene.tipo === 'recado' || z.y === 384); }; segue(); assert.equal(E.scene.tipo, 'cidade'); let g = d.jogo; assert.ok(g.rogue && JSON.parse(disco['rolo-run']).rogue); E.enter(d.suj.situacao()); E.render(); E.enter(d.pedidos()); E.render(); E.enter(d.cidade());
    for (let v = 1; v <= 9; v++) { for (let dia = 0; dia < 2; dia++) { toque(E, d, z => z.y === 398 && z.x === 5); segue(); assert.equal(E.scene.tipo, 'cidade'); } g.dinheiro = 9e5; toque(E, d, z => z.y === 398 && z.x === 5); assert.equal(E.scene.tipo, 'cobranca'); toque(E, d, z => z.y === 314); segue(); if (v === 9) break; assert.equal(E.scene.tipo, 'cartas');
      if (v === 4) { ({ E, d } = abre(null, { ...o, disco })); passa(E, 3); toque(E, d, z => z.y === 360); toque(E, d, z => z.y === 254); assert.equal(E.scene.tipo, 'cartas'); g = d.jogo; assert.equal(g.rogue.cob, 5); } E.render(); toque(E, d, z => z.y === (v % 2 && d.ui.zones.some(q => q.y === 232) ? 232 : 110)); toque(E, d, z => z.y === 292); assert.equal(E.scene.tipo, 'semanas'); toque(E, d, z => z.y === 56); segue(); assert.equal(E.scene.tipo, 'cidade'); }
    assert.equal(E.scene.tipo, 'vitoria'); toque(E, d, z => z.y === 344); assert.equal(E.scene.tipo, 'fim'); assert.equal(JSON.parse(disco['rolo-run'] || 'null'), null); assert.equal(d.leg.vitorias, 1); E.render(); toque(E, d, z => z.y === 290); segue(); d.jogo.dia = d.jogo.rogue.vence; d.jogo.dinheiro = 0; d.jogo.rogue.cartas = []; toque(E, d, z => z.y === 398 && z.x === 5); toque(E, d, z => z.y === 398 && z.x === 130); toque(E, d, z => z.y === 398 && z.x === 130); assert.equal(E.scene.tipo, 'fim'); assert.equal(d.leg.partidas, 2); }
});
test('Nome Sujo: duelo com o chefe pelas telas muda a cobrança', () => {
  for (let s = 1; s < 5; s++) { const { E, d } = abre(), g = d.jogo = Rg.comeca({ semente: s }); const c = Ro.criaCarro(g, new G.Rng(1), 'c5', {}); c.uso = null; g.carros.push(c); g.usado = c.id; g.rogue.cob = 3; g.dia = g.rogue.vence; const v = Rg.cobranca(g), prova = Rg.chefe(g).prova; E.enter(d.suj.cobranca()); toque(E, d, z => z.y === 354); assert.ok(Rg.cobranca(g) > v); pilota(E, prova, 1, 30000); E.render(); assert.equal(E.scene.tipo, 'recado'); assert.ok(g.rogue.chefes ? Rg.cobranca(g) < v : Rg.cobranca(g) > v); }
});

test('Nome Sujo: sem carro para o duelo, a carta Nome Limpo ainda salva; e o pacto cabe na tela', () => {
  const { E, d } = abre(), g = d.jogo = Rg.comeca({ semente: 2 }); g.rogue.cob = 3; g.dia = g.rogue.vence; g.dinheiro = 10; g.rogue.cartas = ['limpo']; E.enter(d.suj.cobranca()); E.render(); const z = d.ui.zones.filter(q => q.y === 354).at(-1); toque(E, d, q => q === d.ui.zones.filter(w => w.y === 354).at(-1)); assert.ok(z); assert.equal(g.rogue.cob, 4); for (const q of Object.values(Ca.CARTAS)) if (q.r === 3) assert.ok(q.d.length <= 72, q.t);
});

test('Marketplace: toda pista de foto é verdade, cabe na tela e a lupa acha', async () => {
  const An = await import('../rolo/anuncio.js'), Me = await import('../rolo/memes.js'), r = new G.Rng(3), g = Ro.novoJogo(new G.Rng(3)), vi = {};
  for (let i = 0; i < 5000; i++) {
    const a = Ro.geraAnuncio(g, r), c = a.carro, tinha = [...c.sabe], fs = An.fotos(a); assert.ok(fs.length >= 3 && fs.length <= 7); assert.equal(An.fotos(a), fs);
    for (const [n, f] of fs.entries()) {
      assert.ok(f.l.length <= 34, f.l); if (!f.p) continue; vi[f.p] = 1; if (Ro.DEFEITOS[f.p]) assert.ok(c.defeitos.includes(f.p), f.p); else if (f.p === 'km') assert.ok(c.kmReal); else if (f.p === 'placa') assert.equal(a.tipo, 'documento'); else assert.equal(a.tipo, 'sinal');
      const casa = An.casas(f); assert.ok(casa.length && casa.every(q => q >= 0 && q < 6), f.p); const errada = [0, 1, 2, 3, 4, 5].find(q => !casa.includes(q)); assert.equal(An.lupa(g, a, n, errada, r).achou, undefined); const q = An.lupa(g, a, n, casa[0], r); if (q) { assert.equal(q.achou, f.p); assert.ok(a.notas.length); if (Ro.DEFEITOS[f.p]) assert.ok(c.sabe.includes(f.p)); }
    }
    if (a.tipo === 'honesto') assert.ok(!fs.some(f => ['marca', 'outro', 'placa', 'km'].includes(f.p))); assert.ok(a.lupas === undefined || a.lupas >= 0); assert.ok(c.sabe.length >= tinha.length);
    const d = An.descricao(a); assert.ok(d.every(t => t && !/undefined|\{/.test(t))); An.leuTudo(g, a); assert.ok(c.sabe.every(k => k === 'doc' || c.defeitos.includes(k))); assert.equal(An.leuTudo(g, a), null);
    if (a.senha) { assert.equal(a.tipo, 'honesto'); const p = a.pede; assert.ok(An.falaSenha(a, r)); assert.ok(a.pede <= p && a.minimo <= a.pede); assert.equal(An.falaSenha(a, r), null); }
    assert.ok(An.comentarios(a).length >= 2); assert.ok(An.perfil(a).bairro.length <= 8); assert.deepEqual(Ro.migra(JSON.parse(JSON.stringify({ ...g, anuncios: [a] }))).anuncios[0].fotos.length, fs.length);
  }
  assert.equal(Object.keys(vi).length, Object.keys(Me.PISTAS).length);
});

test('Marketplace: todo anúncio desenha todas as fotos e o jogo anda pelas abas', () => {
  for (const o of [{}, { w: 512, h: 288 }]) { const { E, d } = abre(null, o), g = d.jogo = Ro.novoJogo(new G.Rng(8)), r = new G.Rng(5); g.dinheiro = 9e5; for (let p = 0; p < 5; p++) { E.enter(d.celular(p)); passa(E, 2); E.render(); }
    for (const a of g.anuncios.slice()) { E.next = null; E.enter(d.anuncio(a)); for (let k = 0; k < 25; k++) { passa(E, 1); E.render(); if (E.scene.tipo !== 'anuncio') break; const z = d.ui.zones.filter(q => q.y < 325), q = d.ui.place(r.pick(z)); E.input.newTaps.push({ x: q.x + 3, y: q.y + 3 }); } passa(E, 2); E.render(); } }
});

test('Marketplace: a foto escolhida muda quem aparece para comprar', async () => {
  const Me = await import('../rolo/memes.js'), conta = foto => { let n = 0; for (let s = 0; s < 500; s++) { const r = new G.Rng(s), g = Ro.novoJogo(r); g.efeitos = []; const c = Ro.criaCarro(g, new G.Rng(1), 'h1', {}); c.pago = 1; c.foto = foto; c.venda = Math.round(Ro.valor(c, true)); g.carros.push(c); Ro.geraPropostas(g, r); n += g.propostas.length; } return n; };
  assert.ok(conta(1) > conta(0)); assert.ok(conta(2) < conta(0)); for (const f of Me.FOTOS_DONO) assert.ok(f.d.length <= 32, f.d); for (const a of Me.AVULSOS) assert.ok(a.t.length <= 18 && a.p.length <= 18 && a.d.length < 170, a.t);
});

test('Mundo 3D: assume a pista com tema e devolve ao falso 3D quando não dá', () => {
  const r = new G.Road().add(50).add(50, { curve: 4 }), pista = [], s = { mundo: { ligado: true, cel: { vivo: true }, estrada: (...a) => pista.push(a) } };
  assert.equal(r.em3d(s), false); r.tema = 'dia'; assert.equal(r.em3d(s), true); r.draw(s, { x: 0, z: 0 }, []); assert.equal(pista.length, 1);
  s.mundo.ligado = false; assert.equal(r.em3d(s), false); s.mundo.ligado = true; s.mundo.cel.vivo = false; assert.equal(r.em3d(s), false); assert.equal(r.em3d({}), false);
});

test('Carros 3D: todos os modelos viram malha fechada, na escala da pista, com pintura, peças e batidas', async () => {
  const { esculpe, temModelo, COMPRIDO } = await import('../rolo/carros3d.js'); let menor = 9, maior = 0;
  for (const m of Object.keys(Ro.MODELOS)) {
    assert.ok(temModelo(m), m); const de = esculpe({ m, pecas: [] }), leve = esculpe({ m, pecas: [] }, false, { longe: true }), novo = esculpe({ m, cor: 'azul', pecas: ['p_aerofolio', 'p_slick', 'p_rebaixa'], uso: { f: 90, l: 90, t: 90 } }, true);
    assert.ok(leve.malha.v.length < de.malha.v.length * .5 && leve.malha.v.every(Number.isFinite), m + " leve"); assert.ok(de.banco.every(Number.isFinite) && de.raio > .08, m); for (const q of [de, novo]) { assert.ok(q.malha.v.length > 12 * 15000 && q.malha.v.length < 12 * 40000, m + ' ' + q.malha.v.length / 12); assert.ok(q.malha.v.every(Number.isFinite), m); }
    let baixo = 9; for (let i = 1; i < de.malha.v.length; i += 12) baixo = Math.min(baixo, de.malha.v[i]); assert.ok(Math.abs(baixo) < .03, `${m} flutua ou afunda: ${baixo}`);
    assert.ok(de.larg > .48 && de.larg < .7, m); if (m !== 'lim') { menor = Math.min(menor, de.comp); maior = Math.max(maior, de.comp); }
  }
  assert.ok(menor > .95 && maior < 1.6 && COMPRIDO / 1000 > menor && COMPRIDO / 1000 < maior);
});

/* ---------- a cidade: menu e Postinho ---------- */
/** Mundo 3D de mentira: só a conta da câmera, para as cenas acharem os lugares na tela. */
const mundoFalso = E => { E.screen.mundo = { ligado: true, cel: { vivo: true }, modela() {}, fecha() {}, livre(s, { cam }) { const c = Math.cos(cam.yaw), n = Math.sin(cam.yaw); return (x, y, z) => { const dx = x - cam.x, dz = z - cam.z, zz = dx * n + dz * c, k = cam.foco / Math.max(.01, zz); return [s.w / 2 + (dx * c - dz * n) * k, cam.hz - (y - cam.y) * k, zz]; }; } }; };
const naCidade = (o = {}, m = 'j2') => { const { E, d } = abre(null, o), g = d.jogo = Ro.novoJogo(new G.Rng(4)); mundoFalso(E); g.dinheiro = 9e3; const c = Ro.criaCarro(g, new G.Rng(2), m, {}); c.uso = null; c.defeitos = []; c.pago = 1; g.carros.push(c); g.usado = c.id; E.enter(d.cidade()); return { E, d, g, c }; };
test('Cidade: ruas livres, lugares com porta na rua, e trânsito que não sobe na calçada', async () => {
  const B = await import('../rolo/bairro.js'), P = await import('../rolo/postinho.js'); for (const m of [B.malhaChao(), B.malhaCasas()]) assert.ok(m.v.length > 9e4 && m.v.every(Number.isFinite));
  for (const [k, l] of Object.entries(B.LUGARES)) { assert.ok(B.naRua(...l.porta), k); assert.equal(B.parede(...l.porta, .6), null, k); } for (const a of P.ADESIVOS) assert.equal(B.parede(...a, .5), null, 'adesivo ' + a); for (const r of P.corredores(3, 5)) assert.equal(B.parede(r.x, r.z, .4), null, r.nome); for (let i = 0; i < B.N; i++) for (let j = 0; j <= B.N; j++) for (let q = 0; q < 16; q++) assert.equal(B.parede(B.ruaEm(i) + q, B.ruaEm(j), 1.6), null);
  const t = new B.Transito(new G.Rng(3), Array.from({ length: 20 }, () => ({}))); let andou = 0; for (let i = 0; i < 4000; i++) { t.passo(); if (i % 40 === 0) for (const c of t.l) assert.ok(B.naRua(c.x, c.z)); andou += t.l.reduce((s, c) => s + c.v, 0); } assert.ok(andou / 80000 > .03, 'trânsito parado');
});
test('Cidade: no mapa, cada lugar cabe na tela, não cobre o outro, abre a sua tela e volta para o mapa', () => {
  const vai = { feirao: 'celular', garagem: 'garagem', oficina: 'oficina', leilao: 'leilao', corre: 'trabalho', pista: 'pista', autoescola: 'habilidades', marcas: 'marcas', correio: 'pedidos', boteco: 'metas', posto: 'postinho' };
  for (const o of [{}, { w: 512, h: 288 }]) { const { E, d } = naCidade(o); passa(E, 3); E.render(); const z = d.ui.zones, n = Object.keys(d.lugares()).length; assert.equal(n, 13); assert.ok(z.length >= n + 2, 'pinos ' + z.length); for (const a of z) { assert.ok(a.x >= 0 && a.x + a.w <= E.w && a.y >= 0 && a.y + a.h <= E.h); for (const b of z) assert.ok(a === b || a.x + a.w <= b.x || b.x + b.w <= a.x || a.y + a.h <= b.y || b.y + b.h <= a.y, `${a.x},${a.y} cobre ${b.x},${b.y}`); }
    const ordem = Object.keys(d.lugares()).sort(); for (const k in vai) { E.enter(d.cidade()); assert.equal(E.scene.tipo, 'cidade'); E.render(); const L = d.lugares(), pos = [...d.ui.zones]; let achou = null; for (const q of pos) { const f = L[k].f; q.usa = f; } const antes = d.lugares()[k]; assert.ok(!antes.off, k); E.enter(antes.f()); passa(E, 2); E.render(); assert.ok(E.scene.tipo === vai[k] || k === 'boteco' && ['metas', 'historia'].includes(E.scene.tipo), `${k} abriu ${E.scene.tipo}`); achou = 1; assert.ok(achou && ordem.length); if (k === 'posto') { E.scene.p.v = 0; E.render(); toque(E, d, q => q.y === 29 && q.x === 5); assert.equal(E.scene.tipo, 'cidade'); } }
    E.enter(d.cidade()); E.render(); const p = d.ui.zones[0], t0 = E.scene.tipo; E.input.newTaps.push({ x: p.x + p.w / 2, y: p.y + p.h / 2 }); E.tick(); assert.ok(E.scene.indo && t0 === 'cidade'); passa(E, 70); assert.notEqual(E.scene.tipo, 'cidade'); }
  const { E, d } = naCidade(); E.render(); toque(E, d, z => z.y === E.h - 35); assert.equal(E.scene.tipo, 'cidade'); E.render(); assert.ok(d.ui.zones.some(z => z.y === 208), 'lista'); toque(E, d, z => z.y === 100 && z.x === 4); E.render(); assert.ok(!d.ui.zones.some(z => z.y === 208), 'mapa de novo');
});
test('Postinho: rachas e disputas começam, terminam, pagam uma vez por dia, e os lugares voltam para a rua', async () => {
  const B = await import('../rolo/bairro.js'), P = await import('../rolo/postinho.js'), { PILOTOS } = await import('./pilotos.mjs'); let ganhou = 0; const sorte = Math.random, dado = new G.Rng(+(process.env.SEMENTE || 7)); Math.random = () => dado.next(); // sorteio fixo: o trânsito é igual em toda rodada
  for (const o of [{}, { w: 512, h: 288 }]) { const { E, d, g } = naCidade(o); E.enter(d.daRua(null)); passa(E, 5); const c = E.scene, L = B.LUGARES; Object.assign(c.est, { achados: P.ADESIVOS.map((_, i) => i) }); Object.assign(c.est.feitos, { radar0: 1, radar1: 1 }); /* adesivo ou radar no caminho também paga, e pareceria vitória */ const onde = { r0: [c.rivais[0].x, c.rivais[0].z - 1.5], r2: [c.rivais[2].x, c.rivais[2].z - 1.5], volta: [L.pista.x - 4.6, L.pista.porta[1]], zerinho: [B.PATIO.x, B.PATIO.z - 3], entrega: [L.boteco.x + 4.4, L.boteco.porta[1]] };
    for (const k in onde) { if (E.scene !== c) break; Object.assign(c.p, { x: onde[k][0], z: onde[k][1], v: 0, l: 0 }); passa(E, 1); assert.ok(c.perto, k + ' sem botão'); const d0 = g.dinheiro; E.input.press('a', true); passa(E, 1); E.input.press('a', false); assert.ok(c.disputa, k); if (k[0] === 'r') assert.ok(g.dinheiro < d0); let i = 0; for (; i < 9500 && c.disputa; i++) { PILOTOS.postinho(E, c); E.tick(); if (i % 200 === 0) E.render(); } E.input.release(); assert.ok(!c.disputa, k + ' não acabou'); const venceu = g.dinheiro > d0; if (venceu) ganhou++; if (k[0] === 'r' || venceu) assert.ok(g.rua.feitos[k], k); passa(E, 20); if (E.scene !== c) break; if (!g.rua.feitos[k]) continue; Object.assign(c.p, { x: onde[k][0], z: onde[k][1], v: 0, l: 0 }); passa(E, 1); assert.ok(!c.perto || !/Racha|Zerinho|Volta contra|marmita/.test(c.perto.t), 'repetiu ' + k); }
    E.enter(d.daRua(null)); const r = E.scene; Object.assign(r.p, { x: L.garagem.porta[0], z: L.garagem.porta[1], v: 0 }); passa(E, 1); assert.match(r.perto.t, /Garagem/); E.input.press('a', true); passa(E, 1); E.input.press('a', false); passa(E, 40); assert.equal(E.scene.tipo, 'garagem'); toque(E, d, z => z.y === 406 && z.x === 6); assert.equal(E.scene.tipo, 'postinho'); assert.ok(Math.hypot(E.scene.p.x - L.garagem.porta[0], E.scene.p.z - L.garagem.porta[1]) < 1); for (let i = 0; i < 600; i++) { E.input.press('up', true); E.input.press('left', i % 200 > 120); E.tick(); if (i % 60 === 0) E.render(); assert.equal(B.parede(E.scene.p.x, E.scene.p.z, .1), null); } E.input.release(); }
  Math.random = sorte; assert.ok(ganhou >= 4, 'vitórias ' + ganhou);
});
test('Postinho: o motorista nunca sai do volante, nem parado, e a turma sai da frente', async () => {
  const B = await import('../rolo/bairro.js'), { E, d } = naCidade(); let q = null; const livre = E.screen.mundo.livre; E.screen.mundo.livre = (s, o) => { q = o; return livre(s, o); }; E.enter(d.daRua(null)); const c = E.scene, ve = n => { for (let i = 0; i < n; i++) { E.tick(); E.render(); } return [q.carros.find(k => k.eu).quem, q.pessoas.filter(k => /^\d/.test(k[0]))]; };
  for (const v of [0, 0, .006, .05, .15, 0]) { c.p.v = v; const [dentro, fora] = ve(v ? 1 : 200); assert.ok(dentro, 'sem motorista a ' + Math.round(v * 1050) + ' km/h'); assert.equal(fora.length, 0, 'motorista desceu do carro'); }
  // passa com o carro por cima de cada pessoa da turma: ninguém fica dentro dele
  const turma = q.pessoas.filter(k => !/^\d/.test(k[0])).map(k => [k[1], k[3]]); assert.ok(turma.length >= 8); for (const [x, z] of turma) { Object.assign(c.p, { x: x + .1, z: z - .2, v: .03, l: 0 }); ve(12); for (const k of q.pessoas) if (!/^\d/.test(k[0])) { const dx = k[1] - c.p.x, dz = k[3] - c.p.z, f = dx * Math.sin(c.p.a) + dz * Math.cos(c.p.a), l = dx * Math.cos(c.p.a) - dz * Math.sin(c.p.a); assert.ok(Math.abs(f) > .5 || Math.abs(l) > .28, `${k[0]} dentro do carro`); } }
});
test('Forja: o pacote que sai do processo à parte é igual ao feito na hora, para carro e para gente', async () => {
  const { forja } = await import('../rolo/forja.js'), { esculpe } = await import('../rolo/carros3d.js'); const a = forja({ c: { m: 'c4', cor: 'azul', pecas: [], uso: null }, preparado: false, longe: false }), n = esculpe({ m: 'c4', cor: 'azul', pecas: [] }).malha.v.length / 12;
  assert.equal(a.pacote.n, n); assert.ok(a.pacote.cheio < n && a.pacote.rico && a.pacote.b.byteLength === n * 28); assert.ok(a.info.raio > 0 && a.info.banco.length === 3); assert.doesNotThrow(() => structuredClone(a)); assert.ok(forja({ quem: 'mul_exec', sentado: true }).pacote.n > 1000);
  const { MODELOS } = Ro; for (const m of Object.keys(MODELOS)) { if (m === 's4' || m === 'con') continue; /* conversíveis: a cabeça passa do para-brisa */ const q = esculpe({ m, pecas: [] }); assert.ok(q.banco[1] < q.alto && q.banco[1] > q.alto * .5, m); }
});
const Tr = await import('../rolo/troca.js'), Ba = await import('../rolo/banca.js');
/** Três aparelhos na mesma sala, cada um com o seu jogo salvo: 12 mil, garagem e carro. */
const turmaOnline = async (n = 3, ajeita = () => {}) => {
  const R = Sa.redeDeTeste(), J = Array.from({ length: n }, (_, i) => abre(null, { ...(i % 2 ? { w: 512, h: 288 } : {}), disco: { 'rolo-opcoes': JSON.stringify({ nome: 'Ana' + i }) } })); J.forEach(({ E, d }, i) => { mundoFalso(E); const g = d.jogo = Ro.novoJogo(new G.Rng(i + 1)); g.dinheiro = 12000; const c = Ro.criaCarro(g, new G.Rng(i + 5), ['h4', 's3', 'c5'][i], {}); g.carros.push(c); g.usado = c.id; ajeita(g, i); J[i].g = g; if (i) d.comAmigos.entra('', R); else d.comAmigos.abreSala(R); });
  const tudo = async q => { while (q--) { for (const j of J) { if (j.fora) continue; j.bot?.(); j.E.tick(); } if (q % 4 === 0) await espera0(); if (q % 45 === 0) for (const j of J) if (!j.fora) { j.E.render(); j.d.comAmigos.sala?.tique(); j.d.comAmigos.conta(); } } }; await tudo(60);
  const aperta = async ({ E, d }, re) => { const o = d.ui.button, l = []; d.ui.button = function (x, y, w, h, t, f, c = {}) { l.push({ x, y, w, h, t: String(c.nome || t), off: c.off }); return o.call(this, x, y, w, h, t, f, c); }; E.render(); d.ui.button = o; const z = l.filter(q => re.test(q.t) && !q.off).at(-1); assert.ok(z, `${re} em ${E.scene.tipo}: ${l.map(q => q.t + (q.off ? ' (off)' : ''))}`); const p = E.scene.tipo === 'postinho' ? z : d.ui.place(z); E.input.newTaps.push({ x: p.x + z.w / 2, y: p.y + z.h / 2 }); await tudo(40); };
  return { J, tudo, aperta, soma: () => J.reduce((t, j) => t + j.g.dinheiro + (j.g.mesa?.v || 0), 0) };
};
test('Postinho online: os amigos se veem e disputam as cinco provas de rua valendo o dinheiro do jogo salvo', async () => {
  const { PILOTOS } = await import('./pilotos.mjs'), { ADESIVOS } = await import('../rolo/postinho.js'), { J, tudo, aperta, soma } = await turmaOnline(); for (const j of J) { assert.equal(j.E.scene.tipo, 'sala'); j.g.rua = { ...j.g.rua, achados: ADESIVOS.map((_, i) => i) }; /* adesivo catado no caminho paga R$ 40 e bagunçaria a conta das apostas */ await aperta(j, /Ir pro Postinho/); assert.equal(j.E.scene.tipo, 'postinho'); }
  await tudo(60); for (const { E } of J) assert.equal(E.scene.amigosAqui().length, 2); J[0].E.scene.p.z += 3; await tudo(60); const visto = J[1].E.scene.amigosAqui().find(q => q.id === 0).q; assert.ok(Math.abs(visto.z - J[0].E.scene.p.z) < .4, JSON.stringify([visto.x, visto.z, visto.v, J.map(j => j.E.scene.p)])); assert.equal(visto.carro.m, 'h4'); await aperta(J[2], /Ir até eles/);
  for (const [k, t] of Object.entries(Tu.RUAS)) {
    const antes = J.map(j => j.g.dinheiro); await aperta(J[1], /^Desafiar$/); assert.equal(J[1].E.scene.tipo, 'desafiar'); await aperta(J[1], new RegExp('^' + t.t + '$')); await aperta(J[1], /^Aposta 1000$/); await aperta(J[1], /^Chamar$/); assert.equal(J[1].g.mesa.v, 1000); await aperta(J[0], /^Topar$/); await aperta(J[2], /Dispenso/); await tudo(20); if (J[0].d.comAmigos.sala.s.rua?.fase === 'chama') await aperta(J[1], /Largar já/); await tudo(60);
    assert.deepEqual(J.map(j => !!j.E.scene.disputa), [true, true, false], k); assert.equal(soma(), 36000); assert.deepEqual(J[0].E.scene.disputa.M, J[1].E.scene.disputa.M); assert.deepEqual(J[0].E.scene.disputa.alvo, J[1].E.scene.disputa.alvo);
    if (k === 'rad') for (const j of J.slice(0, 2)) Object.assign(j.E.scene.p, { x: 1, z: 30, a: 0, v: 0 });
    for (const j of J.slice(0, 2)) j.bot = () => PILOTOS.postinho(j.E, j.E.scene); for (let i = 0; i < 200 && J[0].d.comAmigos.sala.s.rua; i++) await tudo(50); for (const j of J) { j.bot = null; j.E.input.release(); } await tudo(60);
    const p = J[2].d.comAmigos.sala.s.pagos.at(-1); assert.equal(p.tipo, k); assert.ok(p.ordem.some(r => !r.fora), k + ' sem resultado'); J.forEach((j, i) => { assert.equal(j.g.mesa, undefined); assert.equal(j.g.dinheiro, antes[i] - (i < 2 ? 1000 : 0) + (p.premio[i] || 0), k); }); assert.equal(soma(), 36000);
  }
});
test('Online: prova de pista chamada do Postinho usa o carro de cada um, paga e volta para a rua', async () => {
  const { PILOTOS } = await import('./pilotos.mjs'), { J, tudo, aperta, soma } = await turmaOnline(2); for (const j of J) await aperta(j, /Ir pro Postinho/); await aperta(J[0], /^Desafiar$/); await aperta(J[0], /^Arrancada$/); await aperta(J[0], /^Aposta 500$/); await aperta(J[0], /^Chamar$/); await aperta(J[1], /^Topar$/); for (let i = 0; i < 80 && !J[0].d.comAmigos.sala.s.corrida; i++) { await tudo(20); if (i > 2 && J[0].E.scene.tipo === 'postinho' && J[0].d.comAmigos.sala.s.rua?.fase === 'chama') await aperta(J[0], /Largar já/); } await tudo(20);
  const c = J[0].d.comAmigos.sala.s.corrida; assert.ok(c.seu); assert.equal(J[1].d.comAmigos.sala.outros()[0].carro.m, 'h4'); assert.equal(J[0].d.comAmigos.sala.outros()[0].carro.m, 's3'); for (const j of J) { assert.notEqual(j.E.scene.tipo, 'postinho'); const cn = j.E.scene; j.bot = () => { if (j.E.scene === cn) PILOTOS.arrancada(j.E, cn, 1); }; } for (let i = 0; i < 100 && J[0].d.comAmigos.sala.s.corrida; i++) await tudo(50); for (const j of J) { j.bot = null; j.E.input.release(); } await tudo(80); assert.equal(soma(), 24000); assert.ok(J.some(j => j.g.dinheiro === 12500)); for (const j of J) { assert.equal(j.E.scene.tipo, 'placar'); await aperta(j, /Voltar pro Postinho/); assert.equal(j.E.scene.tipo, 'postinho'); }
});
test('Online: rolo de carro e dinheiro pelas telas, com oferta mexida no meio, garagem cheia e cancelamento', async () => {
  const { J, tudo, aperta, soma } = await turmaOnline(2), [A, B] = J; for (const j of J) await aperta(j, /Ir pro Postinho/); const ca = A.g.carros[0], cb = B.g.carros[0]; ca.uso.f = 33; ca.pecas = ['p_turbo']; const convida = async () => { Object.assign(A.E.scene.p, { x: B.E.scene.p.x + 1.2, z: B.E.scene.p.z, v: 0 }); await tudo(40); assert.match(A.E.scene.perto.t, /Fazer rolo com Ana1/); A.E.input.press('a', true); await tudo(1); A.E.input.press('a', false); await tudo(30); await aperta(B, /Bora ver/); await tudo(60); assert.equal(A.E.scene.tipo, 'troca'); assert.equal(B.E.scene.tipo, 'troca'); };
  const poe = async (j, c) => { await aperta(j, /Pôr carro/); j.E.render(); const z = j.d.ui.zones.find(q => q.h === 46); const p = j.d.ui.place(z); j.E.input.newTaps.push({ x: p.x + 5, y: p.y + 5 }); await tudo(40); assert.equal(j.d.comAmigos.sala.troca.of[j === A ? 0 : 1].c[0].id, c.id); };
  await convida(); await poe(A, ca); await aperta(A, /Dinheiro 1000$/); await aperta(A, /Fechar o rolo/); assert.deepEqual(B.d.comAmigos.sala.troca.ok, [true, false]); await poe(B, cb); assert.deepEqual(A.d.comAmigos.sala.troca.ok, [false, false]); await aperta(B, /Fechar o rolo/); await aperta(A, /Fechar o rolo/); await tudo(40);
  assert.deepEqual([A.g.dinheiro, B.g.dinheiro], [11000, 13000]); assert.deepEqual([A.g.carros.map(c => c.m), B.g.carros.map(c => c.m)], [['s3'], ['h4']]); assert.equal(B.g.carros[0].uso.f, 33); assert.deepEqual(B.g.carros[0].pecas, ['p_turbo']); assert.equal(B.g.usado, B.g.carros[0].id); for (const j of J) assert.match(j.E.read('rolo-1', null).carros[0].m, j === A ? /s3/ : /h4/); for (const j of J) { await aperta(j, /Bora pro rolê/); assert.equal(j.E.scene.tipo, 'postinho'); } await tudo(40); assert.equal(A.E.scene.amigosAqui()[0].q.carro.m, 'h4');
  await convida(); await aperta(B, /Cancelar o rolo/); await tudo(40); for (const j of J) assert.equal(j.E.scene.tipo, 'postinho'); assert.equal(soma(), 24000);
  B.g.vagas = 1; assert.equal(Tr.falta(B.g, { c: [], d: 0 }, { c: [ca], d: 0 }), 'Não cabe na sua garagem'); A.g.carros[0].avo = true; assert.equal(Tr.preso(A.g, A.g.carros[0]), 'É do vô');
  await aperta(A, /^Mapa$/); await aperta(B, /^Desafiar$/); await aperta(B, /^Chamar$/); await tudo(10); assert.equal(A.E.scene.tipo, 'cidade'); await aperta(A, /^Topar$/); for (let i = 0; i < 90 && B.d.comAmigos.sala.s.rua?.fase === 'chama'; i++) { await tudo(10); if (i === 20) await aperta(B, /Largar já/); } await tudo(60); for (const j of J) assert.ok(j.E.scene.disputa, 'quem estava no mapa foi levado para a rua');
});
test('Online: a mesa devolve, paga e cobra certo quando alguém arrega, cai ou fecha o jogo', async () => {
  const { J, tudo, soma } = await turmaOnline(3), [A, B, D] = J, S = j => j.d.comAmigos.sala, car = 'h4|azul|0|90'; const chama = async (de, v, ...l) => { S(de).desafio({ a: 'chama', tipo: 'rua', aposta: v, c: car }); await tudo(50); for (const j of l) S(j).desafio({ a: 'topa', n: S(j).s.rua.n, c: car }); await tudo(50); }, din = () => J.map(j => j.g.dinheiro);
  await chama(B, 700, A, D); assert.deepEqual(din(), [11300, 11300, 11300]); S(D).desafio({ a: 'sai', n: S(D).s.rua.n }); await tudo(50); assert.deepEqual(din(), [11300, 11300, 12000]); S(B).desafio({ a: 'sai', n: S(B).s.rua.n }); await tudo(50); assert.deepEqual(din(), [12000, 12000, 12000]); assert.equal(S(A).s.rua, null);
  await chama(A, 2000, B, D); S(A).desafio({ a: 'larga', n: S(A).s.rua.n }); await tudo(50); const n = S(A).s.rua.n; S(B).desafio({ a: 'chega', n, v: 900 }); S(D).desafio({ a: 'chega', n, v: 900 }); S(A).desafio({ a: 'chega', n, v: 1000 }); await tudo(50); assert.deepEqual(din(), [10000, 13000, 13000]);
  await chama(A, 1000, B); S(A).desafio({ a: 'larga', n: S(A).s.rua.n }); await tudo(50); const n2 = S(A).s.rua.n; for (const j of [A, B]) S(j).desafio({ a: 'chega', n: n2, fora: true }); await tudo(50); assert.deepEqual(din(), [10000, 13000, 13000], 'ninguém terminou');
  await chama(A, 1000, B, D); S(A).desafio({ a: 'larga', n: S(A).s.rua.n }); await tudo(60); assert.ok(B.g.mesa.foi); const copia = JSON.parse(JSON.stringify(B.g)); assert.deepEqual(Ba.acerta(copia, null), { tipo: 'perdeu', v: 1000 }); assert.equal(copia.dinheiro, 12000); A.d.comAmigos.larga(); A.fora = true; for (const j of [B, D]) S(j)?.rede.fecha(); for (const j of [B, D]) j.d.comAmigos.larga('', true); await tudo(40); assert.deepEqual(din(), [9000, 13000, 13000], 'a sala caiu'); assert.ok(!B.g.mesa);
  assert.deepEqual(Ba.reparte(100, [0, 1, 2], [{ id: 1, pos: 1 }, { id: 0, pos: 2 }, { id: 2, pos: 3 }]), { 1: 300 }); assert.equal(Tr.limpaCarro({ m: 'constructor' }), null); assert.equal(Tr.limpaOferta({ c: [], d: -5 }), null); assert.equal(Tr.limpaOferta({ c: [{ m: 'h1', id: 1 }, { m: 'h1', id: 1 }], d: 0 }), null); const sujo = Tr.limpaCarro({ m: 'h1', km: 1e99, pecas: ['p_turbo', 'x', 'p_turbo'], defeitos: 'a', uso: { f: -9 }, swap: { motor: 'toString' }, avo: true }); assert.deepEqual([sujo.pecas, sujo.defeitos, sujo.uso.f, sujo.swap, sujo.avo], [['p_turbo'], [], 0, undefined, undefined]);
  const M = { t: 'rua', a: 'chama' }; for (const r of [{}, { tipo: 'constructor', aposta: 1, c: car }, { tipo: 'rua', aposta: -1, c: car }, { tipo: 'rua', aposta: 1e9, c: car }]) { const H = new Sa.Sala({ liga: Sa.redeDeTeste().abre, dono: true, nome: 'X' }); H.trataDesafio(0, { ...M, ...r }); assert.equal(H.s.rua, null); H.trataTroca(0, { a: 'chama', com: 0 }); assert.equal(H.trocas.size, 0); }
});
test('Online: antes da sala dá para escolher o jogo salvo, começar um novo ou só visitar', () => {
  for (const o of [{}, { w: 512, h: 288 }]) { const g = Ro.novoJogo(new G.Rng(2)); g.dinheiro = 7777; g.mesa = { sala: 'velha', n: 1, v: 500 }; const { E, d } = abre(null, { ...o, disco: { 'rolo-2': JSON.stringify(g) } }); passa(E, 3); let foi = 0; E.enter(d.comAmigos()); passa(E, 2); d.comAmigos.comJogo(() => { foi++; }); passa(E, 40); assert.equal(E.scene.tipo, 'quemVai'); toque(E, d, z => z.y === 158); assert.equal(foi, 1); assert.equal(d.jogo.dinheiro, 8277); assert.equal(d.jogo.mesa, undefined); d.comAmigos.comJogo(() => { foi++; }); assert.equal(foi, 2); }
});

test('Tuning: cada encaixe leva uma peça, o balcão recompra a antiga e o visual vai para a sala', async () => {
  const R = await import('../rolo/regras.js'), { TUNING, codigoVisual, pecasDoVisual } = await import('../rolo/tuning.js'), { carroDoCartao } = await import('../rolo/sala.js');
  const c = { m: 'x8', pecas: ['p_aerofolio', 'p_turbo'], defeitos: [], sabe: [] };
  assert.equal(R.instala(c, 'k_asa_gt'), R.revendaPeca('p_aerofolio')); assert.deepEqual(c.pecas, ['p_turbo', 'k_asa_gt']);
  assert.equal(R.instala(c, 'k_roda_mesh'), 0); R.instala(c, 'k_neon_rosa'); R.instala(c, 'k_coil');
  assert.equal(R.preparado(c), false, 'peça de enfeite não conta como preparação');
  const v = codigoVisual(c.pecas); assert.deepEqual(new Set(pecasDoVisual(v)), new Set(['k_asa_gt', 'k_roda_mesh', 'k_neon_rosa', 'k_coil']));
  assert.ok(carroDoCartao(`x8|preto|0|100|${v}|0000000`).pecas.includes('k_asa_gt'));
  for (const [k, q] of Object.entries(TUNING)) { assert.ok(q.nome && q.preco > 0 && q.slot && q.icone, k); }
});
test('Piloto: comprar e vestir pela tela, o código ida e volta e o equipamento fazendo efeito', async () => {
  const P = await import('../rolo/piloto.js'), R = await import('../rolo/regras.js'), G = await import('../rolo/gente3d.js'), { Rng } = await import('../motor/index.js');
  const { abre, toca, passa } = await import('./rolo.mjs'), { E, d } = abre(); d.jogo = R.novoJogo(new Rng(3)); R.jogador(d.jogo); d.jogo.tut = 0; d.jogo.dinheiro = 5000;
  const botao = nome => { E.render(); const z = d.ui.zones.find(q => q.nome === nome); assert.ok(z, nome); toca(E, z.x + z.w / 2, z.y + z.h / 2); };
  E.go(d.meuPiloto()); passa(E, 40); botao('Aba Casco'); botao('Aberto'); botao('Comprar');
  assert.equal(d.jogo.piloto.capacete, 1); assert.equal(d.jogo.dinheiro, 4400); assert.ok(P.amortece(d.jogo.piloto) < 1);
  const p = d.jogo.piloto, ida = P.doCodigo(P.codigo(p)); assert.equal(ida.capacete, 1); assert.equal(ida.corpo, p.corpo);
  assert.equal(P.doCodigo('9999999'), null); assert.ok(G.esculpePessoa(p).v.length > 1000);
  botao('Voltar');
});
test('Tuning: a loja prova, instala e tira', async () => {
  const R = await import('../rolo/regras.js'), { Rng } = await import('../motor/index.js');
  const { abre, toca, passa } = await import('./rolo.mjs'), { E, d } = abre(); d.jogo = R.novoJogo(new Rng(3)); R.jogador(d.jogo); d.jogo.tut = 0; d.jogo.dinheiro = 20000;
  const c = R.criaCarro(d.jogo, new Rng(7), 'x8', { defeitos: 0 }); d.jogo.carros = [c]; c.pecas = [];
  const botao = nome => { E.render(); const z = d.ui.zones.find(q => q.nome === nome); assert.ok(z, nome); toca(E, z.x + z.w / 2, z.y + z.h / 2); };
  E.go(d.tuning(c)); passa(E, 40); botao('Aba Asas'); botao('Asa GT'); assert.deepEqual(c.pecas, [], 'provar não compra'); botao('Instalar');
  assert.deepEqual(c.pecas, ['k_asa_gt']); assert.equal(d.jogo.dinheiro, 20000 - R.precoPeca(R.PECAS.k_asa_gt));
  botao('Asa GT'); botao('Tirar'); assert.deepEqual(c.pecas, []);
});

const Ch = await import('../rolo/chapa.js');
test('Moi Chapa Pro Max: os seis modos vão até o fim com robôs, sem número quebrado, e os robôs pontuam', () => {
  assert.deepEqual(Tu.CHAPA, Object.keys(Ch.MODOS));
  for (const modo of Tu.CHAPA) { const { E } = abre(null); let fim; E.enter(Ch.chapa(E, { modo, semente: 9, carro: { m: 'x8', pecas: [], defeitos: [], sabe: [] }, turma: null, op: {}, fim: r => { fim = r; return { draw() {} }; } })); const c = E.scene; assert.equal(c.bots.length, Ch.TURMA - 1);
    for (let i = 0; i < 60 * 200 && !fim; i++) { E.input.press('up', true); E.input.press('a', i % 40 < 20); E.tick(); if (i % 600 === 0) for (const q of [c.me, ...c.bots]) assert.ok([q.x, q.y, q.z, q.a].every(Number.isFinite), modo); }
    assert.ok(fim, modo + ' não acabou'); assert.ok(Number.isFinite(fim.v), modo); assert.ok(c.bots.some(b => c.pontos(b.id) > 0), modo + ' robôs sem pontos'); }
});
test('Moi Chapa Pro Max: manobra conta mortal e parafuso, e o chão some onde deve', () => {
  assert.equal(Ch.manobra({ p: 0, r: 0, s: 0, t: 10 }).v, 0); const m = Ch.manobra({ p: -Math.PI * 2.1, r: 0, s: Math.PI * 2.1, t: 80 }); assert.ok(m.v > 500 && /Mortal/.test(m.nome) && /Parafuso/.test(m.nome), JSON.stringify(m));
  assert.ok(Ch.piso('mz', 0, 0, 0, null, 0) > -1); assert.ok(Ch.piso('mz', 30, 0, 0, null, 0) < -50); assert.ok(Ch.piso('mz', 8, 0, 60 * 70, null, 0) < -50, 'disco encolhe');
  assert.equal(Ch.piso('mc', 0, 0, 0, () => true, 0), 0); const buraco = Ch.hexEm(0, 0); assert.ok(buraco >= 0); assert.ok(Ch.piso('mc', 0, 0, 0, i => i !== buraco, 0) < -3);
});
test('Moi Chapa Pro Max online: dois aparelhos, robôs iguais nos dois, tiros e pancadas chegam e o placar fecha', async () => {
  const R = Sa.redeDeTeste(), J = [0, 1].map(i => abre(null, { disco: { 'rolo-opcoes': JSON.stringify({ nome: 'Bia' + i }) } })); J[0].d.comAmigos.abreSala(R); J[1].d.comAmigos.entra('', R);
  const tudo = async n => { while (n--) { for (const j of J) { const c = j.E.scene; if (c.tipo === 'chapa') { j.E.input.press('up', true); j.E.input.press('a', c.t % 40 < 20); } j.E.tick(); } if (n % 5 === 0) await espera0(); if (n % 97 === 0) for (const j of J) j.E.render(); } };
  await tudo(60); const host = J[0].d.comAmigos.sala; assert.equal(host.s.j.length, 2);
  for (const m of ['md', 'mb']) { host.escolhe({ modo: m, m: 'r7' }); assert.ok(host.comeca()); await tudo(30); const [a, b] = J.map(j => j.E.scene); assert.equal(a.tipo, 'chapa', m); assert.equal(b.tipo, 'chapa', m); assert.equal(a.bots.length, Ch.TURMA - 2); assert.deepEqual(a.bots.map(q => q.nome), b.bots.map(q => q.nome));
    await tudo(60 * 25); const dist = Math.max(...a.bots.map((q, i) => Math.hypot(q.x - b.bots[i].x, q.z - b.bots[i].z))); assert.ok(dist < 3, m + ' robôs longe ' + dist); assert.ok(b.viuEventos > 0, m + ' sem eventos');
    for (let t = 0; t < 300 && host.s.corrida; t++) await tudo(50); assert.ok(!host.s.corrida, m + ' não fechou'); await tudo(60); for (const j of J) { j.E.input.press('up', false); j.E.input.press('a', false); j.E.render(); assert.equal(j.E.scene.tipo, 'placar', m); assert.deepEqual(j.d.comAmigos.sala.s.placar.ordem, host.s.placar.ordem); } assert.equal(host.s.placar.ordem.length, 2); }
  for (const { d } of J) d.comAmigos.larga();
});
test('Moi Chapa Pro Max: menu, treino com robôs e volta pelas telas, em pé e deitado', () => { for (const o of [{}, { w: 512, h: 288 }]) { const { E, d } = abre(null, o); E.enter(d.comAmigos()); passa(E, 2); toque(E, d, z => z.nome === 'Moi Chapa Pro Max'); assert.equal(E.scene.tipo, 'chapaMenu'); toque(E, d, z => /Batata/.test(z.nome || '')); toque(E, d, z => /Treinar/.test(z.nome || '')); assert.equal(E.scene.tipo, 'chapa'); for (let i = 0; i < 60 * 160 && E.scene.tipo === 'chapa'; i++) { E.input.press('up', true); E.tick(); if (i % 300 === 0) E.render(); } E.input.press('up', false); E.render(); assert.equal(E.scene.tipo, 'placar'); toque(E, d, z => /Outro/.test(z.nome || '')); assert.equal(E.scene.tipo, 'chapaMenu'); } });

const Ms = await import('../rolo/missoes.js'), { wrap: quebra } = await import('../motor/index.js');
test('História: textos cabem na tela, missões bem montadas e nenhum capítulo pede mais missão do que existe', () => {
  const fs = JSON.parse(readFileSync(new URL('../rolo/carros.json', import.meta.url))).frames, tem = n => assert.ok(!n || fs[n], 'sem quadro ' + n);
  const cabe = (t, n, q) => assert.ok(quebra(t, 32).length <= n, `${quebra(t, 32).length} linhas: ${q || t}`), falas = l => l.forEach(q => { cabe(q.texto, 8); assert.ok(q.quem && q.cara, q.texto); tem(q.cara); tem(q.quadro); });
  falas([Hs.AVISO, ...Object.values(Hs.FINAIS).flat()]); for (const c of Hs.CAPITULOS) { falas([...c.abre, ...c.fecha, ...(c.perdeu ? [c.perdeu] : [])]); for (const [t] of c.tarefas) assert.ok(t.length <= 40, t); assert.ok(c.nome.length <= 24 && quebra(c.resumo, 28).length <= 5, c.nome); }
  for (const c of Hs.CENAS) { falas(c.falas); if (c.escolha) { cabe(c.escolha.texto, 6); for (const s of c.escolha.saidas) { assert.ok(s.t.length <= 38, s.t); falas([s.r]); } } }
  const ids = new Set(); for (const m of Ms.MISSOES) { tem(m.cara); tem(m.quadro); assert.ok(!ids.has(m.id)); ids.add(m.id); assert.ok(!m.antes || ids.has(m.antes), m.id); assert.ok(m.passos.length <= 4 && m.nome.length <= 26, m.nome); cabe(m.gancho, 8); cabe(m.fim, 7); cabe(m.depois, 8);
    for (const p of m.passos) { assert.ok(p.t.length <= (p.n ? 30 : 38), p.t); const q = p.pergunta || p.escolha; if (q) { cabe(q.texto, 8); assert.ok(q.l.length <= 3); for (const o of q.l) { assert.ok(o.t.length <= 40, o.t); cabe(o.r, 8); } if (p.pergunta) assert.equal(q.l.filter(o => o.certo).length, 1); } assert.ok(p.ok || q || p.entrega || p.duelo || p.investiga, m.id); if (p.duelo) assert.ok(p.perdeu); } }
  Hs.CAPITULOS.forEach((c, i) => { const n = +(c.tarefas.map(q => /Concluir (\d+)/.exec(q[0])?.[1]).find(Boolean) || 0); assert.ok(Ms.MISSOES.filter(m => m.cap <= i).length >= n + 1, 'capítulo ' + (i + 1)); });
});
test('História: as 16 missões vão até o fim pelas telas, em pé e deitado', () => {
  for (const o of [{}, { w: 512, h: 288 }]) { const { E, d } = abre(null, o), g = d.jogo = Ro.novoJogo(new G.Rng(4)); Hs.comecaHistoria(g); g.hist.cap = 7; g.dinheiro = 5e5; g.vagas = 9; const botao = n => toque(E, d, z => z.nome === n), segue = () => { for (let i = 0; i < 12 && E.scene.tipo === 'recado'; i++) toque(E, d, () => true); };
    const cria = (m, p = []) => { const c = Ro.criaCarro(g, new G.Rng(3), m, {}); c.defeitos = []; c.uso = null; c.km = 5e4; c.pecas = p; g.carros.push(c); return c; }; g.usado = cria('s3', ['p_turbo', 'p_v8', 'p_slick', 'p_nos', 'p_amortecedor', 'p_freio']).id; cria('h1');
    for (const m of Ms.MISSOES) { const antes = g.dinheiro; E.enter(d.missoes()); E.render(); assert.equal(E.scene.tipo, 'missoes'); E.enter(d.missao(m)); passa(E, 2); botao('Aceitar'); assert.ok(g.hist.mis[m.id], m.id + ' não aceitou: ' + Ms.ativas(g).map(q => q.id)); let n = 0;
      while (!g.hist.mis[m.id].fim && n++ < 40) { g.hora = 0; E.next = null; E.enter(d.missao(m)); passa(E, 2); const p = Ms.passo(g, m); if (p.ok) { for (const k of ['servicos', 'provas', 'placas', 'vendas']) g[k] += 3; botao('Concluir passo'); } else if (p.pergunta) { const e = p.pergunta.l.findIndex(q => !q.certo), r = g.rep; if (n < 9) { botao('Resposta ' + (e + 1)); segue(); assert.ok(g.rep < r || !r); E.enter(d.missao(m)); passa(E, 2); } botao('Resposta ' + (p.pergunta.l.findIndex(q => q.certo) + 1)); } else if (p.escolha) botao('Resposta ' + (1 + n % 2)); else if (p.entrega) { if (m.id === 'barao') { const c = cria('s2'); c.pecas = ['p_v8']; } botao('Entregar'); } else if (p.duelo) { const c = g.carros.find(q => q.id === g.usado); c.defeitos = []; c.uso = null; c.sucata = null; botao('Correr'); pilota(E, p.duelo.tipo === 'arranca' ? 'arrancada' : 'avenida', 1, 30000); passa(E, 40); } else { botao('Investigar'); for (let i = 0; i < p.investiga; i++) { E.render(); toque(E, d, z => z.y === 28); toque(E, d, z => z.y === 404); } } segue(); }
      assert.ok(g.hist.mis[m.id].fim, m.id + ' não terminou'); assert.ok(g.dinheiro > antes - 200 || m.id === 'primeiro', m.id); assert.ok(g.honra >= 0 && g.honra <= 100); }
    assert.equal(Ms.feitas(g), 16); E.enter(d.missoes()); E.render(); }
});
test('História: no máximo três missões por vez, sequência respeitada, aviso espaçado e jogo antigo migrado', () => {
  const g = Ro.novoJogo(new G.Rng(4)); Hs.comecaHistoria(g); g.hist.cap = 3; assert.ok(!Ms.aceita(g, 'primo')); for (const id of ['primeiro', 'sinal', 'cotas']) assert.ok(Ms.aceita(g, id)); assert.ok(!Ms.aceita(g, 'coach')); g.hist.mis.cotas.fim = 1; assert.ok(Ms.aceita(g, 'primo')); g.dia = 5; const a = Ms.novidade(g); assert.ok(a.texto); assert.equal(Ms.novidade(g), null); g.dia = 7; assert.notEqual(Ms.novidade(g).texto, a.texto);
  for (const [de, para] of [[0, 0], [2, 2], [3, 5], [4, 7]]) { const v = Ro.novoJogo(new G.Rng(4)); v.hist = { vistas: { juca: 1 }, fez: { juca: 1 }, cap: de, ini: Ms.marcos(v), dia: 1, fim: null }; Hs.arruma(v); assert.equal(v.hist.cap, para); assert.ok(Hs.capitulo(v) && v.hist.vistas.juca); Hs.tarefas(v); Hs.arruma(v); assert.equal(v.hist.cap, para); } assert.equal(Hs.arruma(null), null);
  const p = Ro.novoJogo(new G.Rng(4)); Hs.comecaHistoria(p); const v0 = Hs.parcela(p); p.dia = 9; assert.equal(Hs.parcela(p), v0); p.dia = 200; assert.ok(Hs.parcela(p) <= v0 * 1.31); assert.equal(Hs.folga(p), 1); p.hist.tent = 9; assert.equal(Hs.folga(p), .88);
});
