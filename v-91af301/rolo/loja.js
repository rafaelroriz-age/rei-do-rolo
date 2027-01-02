// Loja de tuning: o carro gira no salão, a peça é provada antes de comprar e o que sai volta pelo balcão.
import { Malha } from '../motor/cel.js';
import * as R from './regras.js';
import * as T from './talentos.js';
import { ABAS } from './tuning.js';
import * as P from './piloto.js';
import { esculpePessoa } from './gente3d.js';
import { FX } from '../jogos/comum.js';

const AMARELO = [13, 14, 17, 0], VERDE = [21, 22, 20, 7], AZUL = [25, 26, 24, 7], VERM = [10, 11, 9, 7], CINZA = [3, 4, 2, 7], C = { align: 'center' };

/* ---------- o salão: piso, palco e parede (usado também pela tela do piloto) ---------- */
const palco = () => {
  const m = new Malha(), q = (x0, z0, x1, z1, y, c) => { m.tri([x0, y, z0], [x1, y, z1], [x1, y, z0], c, 0, [0, 1, 0]); m.tri([x0, y, z0], [x0, y, z1], [x1, y, z1], c, 0, [0, 1, 0]); };
  for (let i = -8; i < 8; i++) for (let j = -4; j < 5; j++) q(i * .8, j * .8, i * .8 + .8, j * .8 + .8, -.012, (i + j) & 1 ? '#6d6b80' : '#7c7a90');
  const disco = (r, y, c) => { for (let i = 0; i < 32; i++) { const a = i / 32 * 6.2832, b = (i + 1) / 32 * 6.2832; m.tri([0, y, 0], [Math.cos(a) * r, y, Math.sin(a) * r], [Math.cos(b) * r, y, Math.sin(b) * r], c, 0, [0, 1, 0]); } };
  disco(.9, -.006, '#f4c22f'); disco(.84, -.003, '#3a3b50');
  return m;
};
const parede = () => {
  const m = new Malha().caixa(0, 0, 3.6, 14, 3.4, .2, '#8f4c5c');
  for (let x = -6; x <= 6; x++) m.caixa(x * .9, .45, 3.48, .04, 2.6, .04, '#7a3f50');
  m.caixa(0, 0, 3.46, 14, .42, .06, '#3a3b50').caixa(0, .42, 3.45, 14, .05, .06, '#f4c22f');
  // bancada, pneus empilhados e armário
  m.caixa(-2.3, 0, 3.1, 1.2, .5, .4, '#b9bec9').caixa(-2.3, .5, 3.1, 1.3, .06, .45, '#6a4a32').caixa(2.4, 0, 3.15, .7, 1.1, .35, '#c9433f');
  for (let i = 0; i < 3; i++) m.cone(1.55, i * .17, 2.9, .24, .24, .15, 14, '#25252f');
  for (const x of [-1.4, 1.4]) m.caixa(x, 1.08, 3.44, .9, .07, .03, '#42e4ff', { tipo: 2 });
  return m;
};
export const montaSalao = m => { m.modela('salaoPiso', palco); m.modela('salaoParede', parede); };
/** Câmera parada olhando o palco. alvo: x e y na tela onde fica o chão do meio; larg: pixels por unidade. */
export const camera = (w, h, cx, base, px, dist = 2.6, alt = .8) => { const foco = px * dist; return { x: (w / 2 - cx) / px, y: alt, z: -dist, yaw: 0, foco, hz: base - alt * px }; };
/** Gira o que está no palco: sozinho, ou arrastando o dedo na área dele. */
export function giro(E, area, inicio = 2.4) {
  let a = inicio, dedo = null, parado = 0;
  return { get a() { return a; }, passo() { const p = [...E.input.points.values()].find(q => area(q.x, q.y)); if (p) { if (dedo !== null) a -= (p.x - dedo) * .02; dedo = p.x; parado = 90; } else { dedo = null; if (parado > 0) parado--; else a += .008; } } };
}

const efeito = q => [q.pot && `Pot +${q.pot}`, q.ader && `Ader +${q.ader}`, q.nos && '3 cargas', q.carga && 'Dura mais', q.dica].filter(Boolean).join(' · ') || 'Só visual';

/** x: { carro, jogo(), salva(), sai(), imagem, musica, nome(c) } */
export function loja(k, x) {
  const { E, ui, get, som } = k, m = E.screen.mundo, c = x.carro, larga = () => E.w > 300;
  let aba = 0, pag = 0, prova = null, msg = 'Toque numa peça para provar no carro.', copia = null, chaveCopia = '', t = 0;
  if (m) montaSalao(m);
  const itens = () => Object.entries(R.PECAS).filter(([, q]) => ABAS[aba][1].includes(q.slot)).map(([id, q]) => ({ id, q }));
  /** O carro como ficaria com a peça que está sendo provada. */
  const visto = () => { const key = c.pecas.join() + '|' + prova; if (key !== chaveCopia) { chaveCopia = key; copia = { ...c, pecas: [...c.pecas] }; if (prova && !c.pecas.includes(prova)) R.instala(copia, prova); } return copia; };
  const area = (X, Y) => larga() ? X < 250 && Y > 26 && Y < 250 : Y > 26 && Y < 196, rot = giro(E, area);
  const compra = id => { const G = x.jogo(), v = R.precoPeca(R.PECAS[id]); if (G.dinheiro < v) return; G.dinheiro -= v; const volta = R.instala(c, id); G.dinheiro += volta; T.treina(G, 'graxa', 8); msg = `${R.PECAS[id].nome} no lugar.${volta ? ` O balcão pagou ${R.reais(volta)} na antiga.` : ''}`; prova = null; E.sfx(FX.power); x.salva(); };
  const tira = id => { const G = x.jogo(), v = R.revendaPeca(id); c.pecas = c.pecas.filter(o => o !== id); G.dinheiro += v; msg = `Tirei. O balcão pagou ${R.reais(v)}.`; prova = null; som('coin'); x.salva(); };
  return {
    tipo: 'loja', init() { E.screen.palette.reset(); E.sound.play(x.musica); }, resize() {}, get prova() { return prova; },
    update() { t++; ui.place = z => z; rot.passo(); ui.update(); },
    draw(s) {
      const G = x.jogo(); R.jogador(G); const w = s.w, h = s.h, L = larga(), car = visto(), X0 = L ? 256 : 0, lg = L ? 250 : 248;
      s.clear(1);
      if (!(m?.ligado && m.cel?.vivo && m.livre?.(s, { cam: camera(w, h, L ? 126 : 128, L ? 214 : 166, L ? 158 : 140), tema: 'cidade', alcance: [20, 40], longe: 60, fixas: ['salaoPiso', 'salaoParede'], carros: [{ c: car, x: 0, z: 0, a: rot.a, eu: 1, tom: 1.25 }] }))) { s.rect(0, 25, L ? 252 : w, L ? 225 : 172, 3); const im = x.imagem(car, 'lado'); s.stretch(im, (L ? 126 : 128) - im.w, (L ? 190 : 170) - im.h * 2, im.w * 2, im.h * 2); }
      ui.begin(s);
      s.rect(0, 0, w, 24, 1); s.rect(0, 24, w, 1, 3); s.text(R.reais(G.dinheiro), 6, 8, G.dinheiro < 0 ? 11 : 13); s.text('Tuning', L ? w / 2 : 128, 8, 14, C); s.text(x.nome(c), w - 6, 8, 7, { align: 'right' });
      const base = R.ficha(c), nova = R.ficha(car);
      for (const [i, [rotulo, a, b]] of [['Potência', base.pot, nova.pot], ['Aderência', base.ader, nova.ader]].entries()) { const y = 29 + i * 11, d = Math.round((b - a) * 10) / 10; s.text(`${rotulo} ${a.toFixed(1)}`, 6, y, 7, { outline: 0 }); if (d) s.text((d > 0 ? '+' : '') + d, 102, y, d > 0 ? 22 : 11, { outline: 0 }); }
      // abas
      const ya = L ? 30 : 199, porLinha = 6, aw = L ? 42 : 42;
      ABAS.forEach(([nome], i) => { const lin = i / porLinha | 0, n = lin ? ABAS.length - porLinha : porLinha, col = i - lin * porLinha, x0 = X0 + Math.round((lg + 4 - n * aw) / 2); ui.button(x0 + col * aw, ya + lin * 21, aw - 2, 19, '', () => { aba = i; pag = 0; prova = null; som('step'); }, { cor: aba === i ? AMARELO : CINZA, nome: 'Aba ' + nome }); s.text(nome.slice(0, 7), x0 + col * aw + aw / 2 - 1, ya + lin * 21 + 6, aba === i ? 1 : 7, C); });
      // peças da aba
      const ls = itens(), por = 6, yg = ya + 45, cw = 82, ch = L ? 52 : 50; if (pag * por >= ls.length) pag = 0;
      ls.slice(pag * por, pag * por + por).forEach(({ id, q }, i) => {
        const bx = X0 + 4 + (i % 3) * (cw + 1), by = yg + (i / 3 | 0) * (ch + 2), tem = c.pecas.includes(id), preco = R.precoPeca(q);
        ui.button(bx, by, cw, ch, '', () => { prova = prova === id ? null : id; msg = null; som('step'); }, { cor: prova === id ? AMARELO : tem ? VERDE : AZUL, nome: q.nome });
        s.rect(bx + 3, by + 3, cw - 6, ch - 17, 1); const ic = get(q.icone || id); if (ic) { const e = Math.min(1, (ch - 18) / ic.h, (cw - 8) / ic.w); s.stretch(ic, bx + (cw - ic.w * e) / 2 | 0, by + 3 + (ch - 17 - ic.h * e) / 2 | 0, ic.w * e | 0, ic.h * e | 0); }
        s.text(tem ? 'No carro' : R.reais(preco), bx + cw / 2, by + ch - 11, prova === id ? 1 : tem || G.dinheiro >= preco ? 7 : 11, C);
      });
      const yi = yg + 2 * (ch + 2) + 1, q = prova && R.PECAS[prova];
      s.rect(X0 + 4, yi, lg, 28, 0); s.frame(X0 + 4, yi, lg, 28, 3);
      if (q) { s.text(q.nome, X0 + 9, yi + 5, 13); s.text(efeito(q).slice(0, 39), X0 + 9, yi + 17, 6); } else ui.text(msg || ABAS[aba][0] + ': escolha uma peça.', X0 + 9, yi + 5, lg - 10, 7, { lead: 11 });
      const yb = h - 34;
      ui.button(L ? 260 : 6, yb, 66, 29, 'Voltar', () => { som('step'); x.sai(); }, { cor: CINZA });
      if (ls.length > por) ui.button(L ? 330 : 76, yb, 62, 29, `Mais ${pag + 1}/${Math.ceil(ls.length / por)}`, () => { pag++; }, { cor: AZUL });
      const bx = L ? 396 : 142, bw = L ? 110 : 108;
      if (q) { const tem = c.pecas.includes(prova), preco = R.precoPeca(q); if (tem) ui.button(bx, yb, bw, 29, `Tirar +${R.reais(R.revendaPeca(prova)).replace('R$ ', '')}`, () => tira(prova), { cor: VERM, nome: 'Tirar' }); else ui.button(bx, yb, bw, 29, G.dinheiro < preco ? 'Falta grana' : 'Instalar', () => compra(prova), { cor: VERDE, off: G.dinheiro < preco, nome: 'Instalar' }); }
      if (t < 240 && m?.ligado) s.text('Arraste p/ girar', L ? 250 : w - 6, 29, 6, { align: 'right', outline: 0 });
    },
  };
}

/* ---------- o provador do piloto ---------- */
/** x: { jogo(), salva(), sai(), musica } */
export function provador(k, x) {
  const { E, ui, get, som } = k, m = E.screen.mundo, larga = () => E.w > 300;
  let aba = 0, pag = 0, prova = null, na = '';
  if (m) montaSalao(m);
  const piloto = () => (x.jogo().piloto ??= P.NOVO());
  /** Como ele ficaria com a peça que está sendo provada. */
  const visto = () => { const p = piloto(); return prova && !P.usa(p, prova) ? P.veste({ ...p, acessorios: [...p.acessorios] }, prova) : p; };
  const area = (X, Y) => larga() ? X < 250 && Y > 26 : Y > 26 && Y < 198, rot = giro(E, area, Math.PI - .35);
  const veste = it => { const p = piloto(); if (!(P.usa(p, it) && !it.preco)) P.veste(p, it); prova = null; som('step'); x.salva(); };
  const compra = it => { const G = x.jogo(), p = piloto(); if (G.dinheiro < it.preco) return; G.dinheiro -= it.preco; p.tem.push(it.id); if (!P.usa(p, it)) P.veste(p, it); prova = null; E.sfx(FX.power); x.salva(); };
  return {
    tipo: 'provador', init() { E.screen.palette.reset(); E.sound.play(x.musica); }, resize() {}, get prova() { return prova; },
    update() { ui.place = z => z; rot.passo(); ui.update(); },
    draw(s) {
      const G = x.jogo(); R.jogador(G); const w = s.w, h = s.h, L = larga(), X0 = L ? 256 : 0, lg = L ? 250 : 248, p = visto(), eu = piloto();
      s.clear(1);
      const cod = P.codigo(p); if (m && cod !== na) { na = cod; const q = { ...p, acessorios: [...p.acessorios] }; m.modela('pil:' + cod, () => esculpePessoa(q)); }
      if (!(m?.ligado && m.cel?.vivo && m.livre?.(s, { cam: camera(w, h, L ? 126 : 128, L ? 262 : 190, L ? 300 : 235, 2.6, .5), tema: 'cidade', alcance: [20, 40], longe: 60, fixas: ['salaoPiso', 'salaoParede'], objetos: [['pil:' + cod, 0, 0, 0, rot.a, 1]] }))) { s.rect(0, 25, L ? 252 : w, L ? 250 : 172, 3); const im = get(`g_${p.corpo}_frente`); s.stretch(im, (L ? 126 : 128) - im.w, 40, im.w * 2, im.h * 2); }
      ui.begin(s);
      s.rect(0, 0, w, 24, 1); s.rect(0, 24, w, 1, 3); s.text(R.reais(G.dinheiro), 6, 8, G.dinheiro < 0 ? 11 : 13); s.text('Meu piloto', L ? w / 2 + 20 : w - 6, 8, 14, L ? C : { align: 'right' });
      const rosto = get('h_' + p.cabeca); s.rect(5, 30, 40, 44, 0); s.frame(5, 30, 40, 44, 3); s.sprite(rosto, 25 - rosto.w / 2 | 0, 72 - rosto.h);
      const ya = L ? 30 : 199, aw = 61;
      P.ABAS.forEach(([nome], i) => { const lin = i / 4 | 0, n = lin ? P.ABAS.length - 4 : 4, col = i - lin * 4, x0 = X0 + Math.round((lg + 8 - n * aw) / 2); ui.button(x0 + col * aw, ya + lin * 21, aw - 2, 19, '', () => { aba = i; pag = 0; prova = null; som('step'); }, { cor: aba === i ? AMARELO : CINZA, nome: 'Aba ' + nome }); s.text(nome, x0 + col * aw + aw / 2 - 1, ya + lin * 21 + 6, aba === i ? 1 : 7, C); });
      const ls = P.ABAS[aba][1], por = 6, yg = ya + 45, cw = 82, ch = L ? 52 : 50; if (pag * por >= ls.length) pag = 0;
      ls.slice(pag * por, pag * por + por).forEach((it, i) => {
        const bx = X0 + 4 + (i % 3) * (cw + 1), by = yg + (i / 3 | 0) * (ch + 2), usa = P.usa(eu, it), meu = P.tem(eu, it);
        ui.button(bx, by, cw, ch, '', () => { if (meu) veste(it); else { prova = prova === it ? null : it; som('step'); } }, { cor: prova === it ? AMARELO : usa ? VERDE : AZUL, nome: it.nome });
        s.rect(bx + 3, by + 3, cw - 6, ch - 17, 1); const ic = get(it.icone); if (ic) { const e = Math.min(1, (ch - 18) / ic.h, (cw - 8) / ic.w); s.stretch(ic, bx + (cw - ic.w * e) / 2 | 0, by + 3 + (ch - 17 - ic.h * e) / 2 | 0, ic.w * e | 0, ic.h * e | 0); }
        s.text(usa ? 'Usando' : meu ? 'Vestir' : R.reais(it.preco), bx + cw / 2, by + ch - 11, prova === it ? 1 : meu || G.dinheiro >= it.preco ? 7 : 11, C);
      });
      const yi = yg + 2 * (ch + 2) + 1;
      s.rect(X0 + 4, yi, lg, 28, 0); s.frame(X0 + 4, yi, lg, 28, 3);
      if (prova) { s.text(prova.nome, X0 + 9, yi + 5, 13); s.text(prova.dica, X0 + 9, yi + 17, 6); } else ui.text(aba === 6 ? 'Toque para vestir ou tirar. Alguns ajudam de verdade.' : aba === 2 ? 'Com casco, cada batida amassa menos.' : 'Monte quem vai dirigir.', X0 + 9, yi + 5, lg - 10, 7, { lead: 11 });
      const yb = h - 34;
      ui.button(L ? 260 : 6, yb, 66, 29, 'Voltar', () => { som('step'); x.sai(); }, { cor: CINZA });
      if (ls.length > por) ui.button(L ? 330 : 76, yb, 62, 29, `Mais ${pag + 1}/${Math.ceil(ls.length / por)}`, () => { pag++; }, { cor: AZUL });
      if (prova) ui.button(L ? 396 : 142, yb, L ? 110 : 108, 29, G.dinheiro < prova.preco ? 'Falta grana' : 'Comprar', () => compra(prova), { cor: VERDE, off: G.dinheiro < prova.preco, nome: 'Comprar' });
    },
  };
}
