// Jogar com amigos: sala online de até 6, neste aparelho (2 a 4, passando) e desafio por código.
// Em toda prova o carro é o mesmo para todos, então ganha quem joga melhor.
import { MODELOS, POR_PRECO, ficha, reais } from './regras.js';
import { arrancada, campeonato } from './lateral.js';
import { touge } from './serra.js';
import { dirigir } from './corridas.js';
import { drift } from './drift.js';
import { borrachao } from './iso.js';
import { fuga, MADRUGADA } from './noite.js';
import { codifica, decodifica, limpaNome } from './desafio.js';
import { numeros, TRACOES } from './swap.js';
import { caixa } from './caixa.js';
import { criaFesta } from './festa.js';
import { PROVAS, CORES_SALA, TINTA, COPAS_SALA, MAX, FUGIU, criaTurma, classifica, escreve } from './turma.js';
import { apuraLeilao } from './festa.js';
import { Sala, ZOEIRAS } from './sala.js';
import { abreRede, entraRede, novoCodigo, limpaCodigo } from './rede.js';

const SITE = 'https://rafaelroriz-age.github.io/rei-do-rolo/';
const noSite = () => typeof location !== 'undefined' && /(^|\.)github\.io$|^localhost$|^127\.0\.0\.1$/.test(location.hostname);
/** Código de sala no endereço (?sala=ABCDE), para quem abriu pelo convite. */
export const convite = () => typeof location === 'undefined' ? null : limpaCodigo(new URLSearchParams(location.search).get('sala'));
const FALHAS = { servidor: 'Não deu para chegar no servidor de salas. Veja a internet e tente de novo.', naoexiste: 'Sala não encontrada. Confira o código, e se o dono está com o jogo aberto.', demorou: 'Os dois aparelhos não se acharam. Tente no Wi-Fi, ou troque de rede.', cheia: `Sala cheia: cabem ${MAX}.`, versao: 'Um dos dois está com o jogo antigo. Recarreguem a página.', perdeu: 'A sala fechou ou a conexão caiu.', codigo: 'O código tem 5 letras.' };

/** k: ferramentas da tela vindas de jogo.js. Devolve a função que abre o menu; .entra(codigo) vai direto para uma sala. */
export function amigos(k) {
  const { E, cena, vai, ui, titulo, painel, op, get, visual, imagem, rng, som, cores: { AMARELO, VERDE, AZUL, VERM, CINZA, C }, sai } = k, festa = criaFesta(k);
  const ROXO = [28, 29, 1, 7]; let modo = 'a', i = POR_PRECO.indexOf('x8'), prep = false, codigoTeste = null, S = null, codigo = null, tique = null, n = 2, avisoMenu = '';
  const carroDe = (m, p, cor = null) => ({ m, cor, pecas: p ? ['p_turbo', 'p_slick', 'p_ecu'] : [], defeitos: [], sabe: [], swap: {} }), copia = c => ({ ...c, pecas: [...c.pecas], uso: null });

  /* ---- a prova ---- */
  /** Abre a cena da prova. fim({ v, fora, l }) devolve a próxima cena. */
  const prova = ({ modo: q, semente, carro: c0, turma }, fim) => {
    const carro = copia(c0), f = ficha(carro), nivel = f.pot < 4.5 ? 0 : f.pot < 8 ? 1 : 2, x = { carro, semente, get, ui, visual, imagem, turma, op: { ...op, facil: false, rival: 1 } }, tempo = r => fim({ v: Math.max(1, Math.round(r.passos ?? r.tempo)) });
    if (q === 'a') return arrancada(E, { ...x, rival: { m: carro.m, cor: 'preto', pot: f.pot, ader: f.ader }, aposta: turma.outros.length === 1 ? 'Contra ' + turma.outros[0].nome : turma.outros.length ? `Contra ${turma.outros.length} rivais` : 'Marque seu tempo', fim: r => fim(r.queimou ? { fora: true } : { v: r.tempo }) });
    if (q === 't') return touge(E, { ...x, nivel: 1, rival: { pot: f.pot }, fim: tempo }); if (q === 'n') return touge(E, { ...x, prova: MADRUGADA.serra.niveis[nivel], rival: { pot: f.pot }, fim: tempo });
    if (q === 'c') return dirigir(E, { ...x, modo: 'circuito', nivel, fim: tempo }); if (q === 'v') return dirigir(E, { ...x, modo: 'racha', prova: MADRUGADA.avenida.niveis[nivel], fim: tempo });
    if (q === 'e') return dirigir(E, { ...x, modo: 'entrega', fim: r => fim({ v: Math.max(60, Math.round(r.passos + r.batidas * 120 - r.gorjeta / 20 * 12)) }) });
    if (q === 'd') return drift(E, { ...x, nivel, fim: r => fim({ v: r.total }) }); if (q === 'b') return borrachao(E, { ...x, nivel, fim: r => fim({ v: r.pontos }) }); if (q === 's') return campeonato(E, { ...x, nivel: semente % 3, fim: r => fim({ v: r.pontos }) });
    if (q === 'f') return fuga(E, { ...x, procurado: 1 + nivel, fim: r => fim({ v: r.escapou ? FUGIU - r.passos : r.caminho }) }); return (q === 'l' ? festa.leilao : festa.resenha)({ semente, turma, fim });
  };

  /* ---- peças de tela ---- */
  const placar = ({ t, linhas, botoes, cor = 13, lotes, sub }, x = {}) => cena(s => {
    s.clear(1); s.rect(0, 0, 256, 24, 9); s.text('Com os amigos', 128, 8, 14, C); s.text(t, 128, 32, cor, { ...C, scale: t.length > 19 ? 1 : 2, outline: 0 }); if (sub) s.text(sub, 128, 52, 5, C); const tr = get('trofeu'), h = linhas.length > 4 ? 0 : 58; if (h) s.stretch(tr, 128 - tr.w * h / tr.h / 2, 64, tr.w * h / tr.h, h);
    const y0 = h ? 128 : 66; linhas.forEach((l, j) => { const y = y0 + j * 30; painel(s, 8, y, 240, 27, 2, l.cor || 3); s.text(l.pos ? l.pos + 'º' : '-', 14, y + 10, j ? 6 : 13); s.rect(32, y + 8, 5, 11, TINTA[l.tinta] ?? 3); s.text(l.nome, 42, y + 10, l.eu ? 13 : 7); s.text(l.v, l.soma === undefined ? 242 : 194, y + 10, l.cor || 7, { align: 'right' }); if (l.soma !== undefined) { s.text(String(l.soma), 242, y + 5, 14, { align: 'right' }); s.text('+' + l.ganho, 242, y + 15, l.ganho ? 22 : 31, { align: 'right' }); } });
    if (lotes) lotes.forEach((o, j) => { const y = 254 + j * 13; s.text(MODELOS[o.m].nome.slice(0, 13), 8, y, 6); s.text(o.dono === null ? 'ninguém' : o.dono, 94, y, o.dono === null ? 31 : 7); s.text(o.dono === null ? 'valia ' + reais(o.valor) : `${reais(o.lance)} valia ${reais(o.valor)}`.replace(/R\$ /g, ''), 248, y, o.dono === null ? 31 : o.valor >= o.lance ? 22 : 11, { align: 'right' }); });
    const y1 = lotes ? 324 : 260; botoes(typeof x.texto === 'function' ? x.texto() : '').forEach(([t2, f, c, o = {}], j) => ui.button(14, y1 + j * 40, 228, 35, t2, f, { cor: c, ...o }));
  }, { tipo: 'placar', corte: 250, update: x.update });
  const nomeia = f => { if (!caixa({ titulo: 'Seu nome (até 10 letras)', max: 10, valor: op.nome || '', ok: v => { op.nome = limpaNome(v); k.aplica(); f(op.nome); } })) f(op.nome || 'Jogador'); }, comNome = f => op.nome ? f(op.nome) : nomeia(f);
  /** Grade de provas e escolha do carro. */
  const escolhe = ({ t, so, ok, botao, volta, extra }) => cena(s => {
    const l = Object.entries(PROVAS).filter(([, p]) => !so || p.codigo), P = PROVAS[modo], m = POR_PRECO[i], c = carroDe(m, prep), q = ficha(c), nu = numeros(q); s.clear(1); titulo(s, t);
    l.forEach(([id, p], j) => ui.button(5 + j % 3 * 83, 51 + (j / 3 | 0) * 27, 80, 25, p.t, () => { modo = id; som('step'); }, { cor: modo === id ? AMARELO : p.novo ? ROXO : CINZA }));
    if (P.festa) { const im = get(modo === 'l' ? 'martelo' : 'lupa'), h = Math.min(60, im.h); s.rect(0, 162, 256, 86, 3); s.stretch(im, 128 - im.w * h / im.h / 2, 174, im.w * h / im.h, h); }
    else { const f = imagem(c, 'lado'); s.rect(0, 162, 256, 74, 3); s.sprite(f, 128 - f.w / 2, 230 - f.h); s.text(MODELOS[m].nome, 128, 166, 7, { ...C, outline: 0 }); ui.button(4, 180, 26, 40, '<', () => { i = (i + POR_PRECO.length - 1) % POR_PRECO.length; }, { cor: CINZA, nome: 'Carro anterior' }); ui.button(226, 180, 26, 40, '>', () => { i = (i + 1) % POR_PRECO.length; }, { cor: CINZA, nome: 'Próximo carro' }); s.text(`${nu.cv} cv   ${TRACOES[q.tracao].curto}   ${nu.final} km/h`, 128, 239, 6, C); }
    ui.text(P.d, 10, 256, 236, 7, C); if (!P.festa) ui.button(48, 284, 160, 26, prep ? 'Carro preparado' : 'Carro original', () => { prep = !prep; som('step'); }, { cor: prep ? VERM : CINZA }); extra?.(s); ui.button(6, 358, 244, 40, botao, () => ok({ modo, m, prep }), { cor: VERDE }); ui.button(6, 406, 74, 30, 'Voltar', () => vai(volta()), { cor: CINZA });
  }, { tipo: 'escolhe', corte: 250 });

  /* ---- desafio por código ---- */
  const outroDe = d => d.trilho ? [{ nome: d.nome, cor: 'preto', trilho: d.trilho, fim: { v: d.tempo } }] : [];
  const corre = (d, fim) => { const turma = criaTurma(outroDe(d)); E.go(prova({ ...d, turma }, r => fim({ ...r, trilho: turma.meu }))); };
  const queimou = de => placar({ t: 'Queimou a largada', cor: 11, linhas: [{ nome: 'Saiu antes do verde', v: '', cor: 11 }], botoes: () => [['Tentar de novo', de, VERDE], ['Voltar', () => vai(menu()), CINZA]] });
  const mostra = d => { codigoTeste = codifica(d); caixa({ titulo: 'Mande este código para o seu amigo', modo: 'mostra', valor: codigoTeste, manda: { text: `Te desafio no Rei do Rolo! ${PROVAS[d.modo].t}: ${escreve(d.modo, { v: d.tempo })}. Cole o código em Com amigos:\n${codigoTeste}`, url: SITE } }); };
  const cria = o => { const d = { modo: o.modo, semente: rng.int(1, 9e6), carro: carroDe(o.m, o.prep) }, vez = () => corre(d, r => r.fora ? queimou(vez) : placar({ t: 'Marcado!', sub: PROVAS[d.modo].t, linhas: [{ nome: MODELOS[d.carro.m].nome, v: escreve(d.modo, r), cor: 13 }], botoes: () => [['Pegar o código', () => nomeia(nm => mostra({ ...d, nome: nm, tempo: r.v, trilho: r.trilho })), VERDE], ['Tentar melhorar', vez, AMARELO], ['Voltar', () => vai(menu()), CINZA]] })); vez(); };
  const recebe = d => cena(s => { s.clear(1); titulo(s, 'Desafio recebido'); const f = imagem(d.carro, 'lado'); s.rect(0, 60, 256, 90, 3); s.sprite(f, 128 - f.w / 2, 140 - f.h); s.text(`${d.nome} fez ${escreve(d.modo, { v: d.tempo })}`, 128, 162, 13, { ...C, outline: 0 }); s.text(`${PROVAS[d.modo].t}, de ${MODELOS[d.carro.m].nome}`, 128, 180, 7, C); ui.text(PROVAS[d.modo].d, 16, 200, 224, 5, C); ui.button(14, 260, 228, 44, 'Aceitar o desafio', () => aceita(d), { cor: VERDE }); ui.button(14, 312, 228, 36, 'Voltar', () => vai(menu()), { cor: CINZA }); }, { tipo: 'recebe', corte: 250 });
  const aceita = d => { const vez = () => corre(d, r => { if (r.fora) return queimou(vez); const o = classifica(d.modo, [{ id: 0, v: r.v }, { id: 1, v: d.tempo }]), g = o.find(q => q.id === 0).pos === 1; return placar({ t: g ? 'Você venceu!' : `${d.nome} venceu`, cor: g ? 22 : 11, sub: PROVAS[d.modo].t, linhas: o.map(q => ({ pos: q.pos, nome: q.id ? d.nome : 'Você', eu: !q.id, v: escreve(d.modo, q), cor: q.pos === 1 ? 22 : 11 })), botoes: () => [['Mandar a resposta', () => nomeia(nm => mostra({ ...d, nome: nm, tempo: r.v, trilho: r.trilho })), VERDE], ['Revanche', vez, AMARELO], ['Voltar', () => vai(menu()), CINZA]] }); }); vez(); };

  /* ---- neste aparelho ---- */
  const local = o => {
    const nomes = Array.from({ length: n }, (_, q) => 'Jogador ' + (q + 1)), pontos = nomes.map(() => 0), rodada = (o2 = o) => {
      const semente = rng.int(1, 9e6), res = [], passa = q => cena(s => { s.clear(1); titulo(s, PROVAS[o2.modo].t); s.text(nomes[q], 128, 76, TINTA[CORES_SALA[q]], { ...C, scale: 3, outline: 0 }); s.text('É a sua vez', 128, 112, 7, C); if (!PROVAS[o2.modo].festa) { const f = imagem(carroDe(o2.m, o2.prep, CORES_SALA[q]), 'lado'); s.rect(0, 130, 256, 80, 3); s.sprite(f, 128 - f.w / 2, 204 - f.h); } res.forEach((r, j) => s.text(`${nomes[j]}: ${o2.modo === 'l' ? 'envelope entregue' : escreve(o2.modo, r)}`, 128, 218 + j * 10, 6, C)); ui.text(PROVAS[o2.modo].d, 10, 258, 236, 5, C); ui.button(14, 290, 228, 48, 'Estou com o aparelho', () => vez(q), { cor: VERDE }); if (!q) ui.button(14, 344, 228, 34, 'Voltar', () => vai(menu()), { cor: CINZA }); }, { tipo: 'passa', corte: 252 });
      const vez = q => { const turma = criaTurma(res.map((r, j) => ({ nome: nomes[j], cor: CORES_SALA[j], trilho: r.trilho, fim: r }))); E.go(prova({ modo: o2.modo, semente: o2.modo === 'r' ? semente + q * 1009 : semente, carro: carroDe(o2.m, o2.prep, CORES_SALA[q]), turma }, r => { res.push({ ...r, v: r.v ?? null, trilho: turma.meu }); return q + 1 < n ? passa(q + 1) : fecha(); })); };
      const fecha = () => { let l = res.map((r, id) => ({ id, v: r.v, fora: r.fora })), lotes = null; if (o2.modo === 'l') { const a = apuraLeilao(semente, res.map(r => r.l)); l = a.lucros.map((v, id) => ({ id, v })); lotes = a.lotes.map(q => ({ ...q, dono: q.dono === null ? null : nomes[q.dono] })); } const ord = classifica(o2.modo, l); for (const r of ord) pontos[r.id] += r.ganho; const um = ord.filter(r => r.pos === 1 && !r.fora);
        return placar({ t: um.length === 1 ? `${nomes[um[0].id]} venceu!` : 'Empatou!', cor: 22, sub: PROVAS[o2.modo].t, lotes, linhas: ord.map(r => ({ pos: r.pos, nome: nomes[r.id], tinta: CORES_SALA[r.id], v: escreve(o2.modo, r), ganho: r.ganho, soma: pontos[r.id] })), botoes: () => [['Outra rodada', () => vai(rodada(o2)), VERDE], ['Trocar de prova', () => vai(escolhe({ t: 'Próxima prova', botao: 'Bora', ok: q => vai(rodada(q)), volta: menu })), AMARELO], ['Sair', () => vai(menu()), CINZA]] }); }; return passa(0);
    }; vai(rodada());
  };
  const aqui = () => escolhe({ t: 'Neste aparelho', botao: 'Começar', ok: local, volta: menu, extra: s => { s.text('Quantos jogam?', 10, 328, 6); for (let q = 2; q < 5; q++) ui.button(110 + (q - 2) * 47, 318, 44, 28, String(q), () => { n = q; som('step'); }, { cor: n === q ? AMARELO : CINZA, nome: q + ' jogadores' }); } });

  /* ---- online ---- */
  const larga = aviso => { clearInterval(tique); tique = null; S?.sai(); S = null; codigo = null; avisoMenu = aviso || ''; }, poe = sala => { S = sala; clearInterval(tique); tique = setInterval(() => S?.tique(), 400); tique.unref?.(); };
  const abreSala = (rede = null) => comNome(nome => { let tenta = 0; const vez = () => { codigo = novoCodigo(); const c = codigo; poe(new Sala({ dono: true, nome, liga: rede ? rede.abre : ao => abreRede(c, ao) })); S.novo = () => { if (tenta++ < 3) { S.fechada = true; vez(); } }; }; vez(); vai(sala()); });
  const entra = (cod, rede = null) => { const c = rede ? 'TESTE' : limpaCodigo(cod); if (!c) { avisoMenu = FALHAS.codigo; som('hurt'); vai(menu()); return; } comNome(nome => { codigo = c; poe(new Sala({ dono: false, nome, liga: rede ? rede.entra : ao => entraRede(c, ao) })); vai(sala()); }); };
  const endereco = () => (noSite() ? location.origin + location.pathname : SITE) + '?sala=' + codigo, convida = () => caixa({ titulo: `Sala ${codigo}. Mande o convite:`, modo: 'mostra', valor: endereco(), manda: { text: `Bora jogar Rei do Rolo? Sala ${codigo}`, url: endereco() } });
  /** Toda tela da sala passa por aqui: se o estado mudou, vai para a tela certa. Devolve true quando está indo. */
  let vista = 0; const segue = onde => { if (E.next) return true; if (!S) { E.go(menu()); return true; } if (S.erro === 'ocupado' && S.novo) { S.novo(); return false; } if (S.erro) { const e = S.erro; larga(FALHAS[e] || FALHAS.servidor); som('hurt'); E.go(menu()); return true; }
    const c = S.s.corrida; if (c && S.correndo && S.feita !== c.n) { S.feita = c.n; E.go(daSala(c)); return true; } if (onde !== 'espera' && c && S.correndo && c.res) { if (onde === 'sala' || onde === 'placar') { E.go(espera(c.n)); return true; } } if (!c && S.s.placar && vista !== S.s.placar.n + '|' + codigo) { vista = S.s.placar.n + '|' + codigo; E.go(fimDaProva()); return true; } if (onde === 'espera' && !c) { E.go(sala()); return true; } return false; };
  const daSala = c => {
    const eu = S.meu, turma = criaTurma(S.outros(), (t, v, f) => S?.posicao(t, v, f)), cn = prova({ modo: c.modo, semente: c.semente, carro: carroDe(c.m, c.prep, eu?.cor || null), turma }, r => { S?.resultado(c.n, r); return espera(c.n); }); cn.canPause = false; const u = cn.update; let largou = 0;
    // se a sala fechar a prova, ou cair de vez, a cena não continua sozinha
    cn.update = function () { if (!E.next && (!S || S.erro || S.s.corrida?.n !== c.n)) { if (!largou++) segue('prova'); return; } u.call(this); }; return cn;
  };
  const gente = (s, y, linha) => S.s.j.forEach((j, q) => { const Y = y + q * 23, z = S.zoando[j.id], fala = z && S.agora() - z.t < 3500; painel(s, 6, Y, 244, 21, fala ? 28 : 2, j.id === S.eu ? 13 : 3); s.rect(11, Y + 5, 5, 11, TINTA[j.cor] ?? 7); s.text(j.nome, 22, Y + 7, j.on ? 7 : 31); if (fala) s.text(ZOEIRAS[z.i], 244, Y + 7, 14, { align: 'right' }); else linha(s, j, Y + 7); });
  const sala = () => { let menuCopa = false; return cena(s => {
    s.clear(1); if (!S) return; const st = S.s, dono = S.dono, on = st.j.filter(j => j.on).length, P = PROVAS[st.modo], livre = !st.corrida, cp = st.copa; titulo(s, dono ? 'Sua sala' : 'Sala do ' + (S.jogador(0)?.nome || 'dono'));
    if (!S.conectado) { s.text(S.caiu ? 'Voltando para a sala...' : dono ? 'Abrindo a sala...' : 'Entrando...', 128, 130, 13, { ...C, scale: 1, outline: 0 }); for (let q = 0; q < 3; q++) s.rect(112 + q * 13, 150, 7, 7, (E.frame >> 4) % 3 === q ? 13 : 3); ui.button(6, 406, 74, 30, 'Sair', () => { larga(); vai(menu()); }, { cor: CINZA }); return; }
    s.text(codigo, 128, 54, 13, { ...C, scale: 3, outline: 0 }); s.text(`${on} de ${MAX} na sala`, 128, 80, 5, C); gente(s, 93, (s2, j, y) => s2.text(j.on ? `${j.id ? '' : 'Dono  '}${j.pontos} pts` : 'Caiu, esperando...', 244, y, j.on ? j.pontos ? 14 : 5 : 11, { align: 'right' }));
    if (S.caiu) s.text('Conexão caiu. Tentando voltar...', 128, 237, 11, C);
    if (menuCopa) { COPAS_SALA.forEach(([t, l], q) => ui.button(6, 256 + q * 36, 244, 33, `${t}\n${typeof l === 'number' ? l + ' provas na sorte' : l.map(m => PROVAS[m].t).join(', ')}`, () => { menuCopa = false; som('power'); S.copa(q); }, { cor: [VERM, CINZA, AMARELO, ROXO][q], nome: t })); ui.button(6, 406, 74, 30, 'Voltar', () => { menuCopa = false; }, { cor: CINZA }); return; }
    painel(s, 6, 254, 244, 40); s.text(cp ? `${cp.nome}: prova ${Math.min(cp.i + 1, cp.lista.length)} de ${cp.lista.length}` : livre ? 'Próxima prova' : 'Prova em andamento', 128, 260, 5, C); const pr = cp ? PROVAS[cp.lista[Math.min(cp.i, cp.lista.length - 1)]] : P; s.text(pr.t + (pr.festa ? '' : ', ' + MODELOS[st.m].nome), 128, 276, 13, C);
    if (dono) { ui.button(6, 298, 244, 38, on < 2 ? 'Chame alguém para começar' : cp && cp.i >= cp.lista.length ? 'Copa encerrada' : 'Começar!', () => { som('power'); S.comeca(); }, { cor: VERDE, off: on < 2 || !livre || cp && cp.i >= cp.lista.length, nome: 'Começar' }); ui.button(6, 340, 80, 30, cp ? 'Trocar o carro' : 'Trocar prova', () => { modo = st.modo; i = Math.max(0, POR_PRECO.indexOf(st.m)); prep = st.prep; vai(escolhe({ t: 'O que vai ser?', botao: 'Escolher', ok: o => { S?.escolhe(o); vai(sala()); }, volta: sala })); }, { cor: AMARELO, off: !livre, nome: 'Trocar prova' }); ui.button(88, 340, 80, 30, cp ? 'Fim da copa' : 'Copa', () => { if (cp) S.semCopa(); else menuCopa = true; som('step'); }, { cor: ROXO, off: !livre }); }
    else s.text(livre ? 'Esperando o dono começar' : 'Você entra na próxima', 128, 316, 7, C);
    ui.button(dono ? 170 : 6, 340, dono ? 80 : 244, 30, 'Convidar', convida, { cor: AZUL }); ui.button(6, 374, 244, 28, 'Zoar', () => S.zoa(), { cor: CINZA }); ui.button(6, 406, 74, 30, 'Sair', () => { larga(); vai(menu()); }, { cor: VERM });
  }, { tipo: 'sala', corte: 250, update: () => { segue('sala'); } }); };
  const espera = q => cena(s => { s.clear(1); titulo(s, 'Esperando os outros'); if (!S) return; const c = S.s.corrida; if (!c) return; s.text(PROVAS[c.modo].t, 128, 60, 13, { ...C, scale: 2, outline: 0 }); S.s.j.filter(j => c.ids.includes(j.id)).forEach((j, z) => { const y = 88 + z * 26, r = c.res[j.id]; painel(s, 6, y, 244, 24, 2, j.id === S.eu ? 13 : 3); s.rect(11, y + 6, 5, 11, TINTA[j.cor] ?? 7); s.text(j.nome, 22, y + 8, 7); if (r) s.text(c.modo === 'l' ? 'Envelope entregue' : escreve(c.modo, r), 244, y + 8, 22, { align: 'right' }); else if (!j.on) s.text('Caiu', 244, y + 8, 11, { align: 'right' }); else { s.rect(130, y + 8, 114, 8, 0); s.rect(131, y + 9, 112 * (S.faltam[j.id] || 0), 6, 13); } }); ui.text('Quando o primeiro termina, os outros têm um tempo para chegar.', 14, 262, 228, 5, C); ui.button(6, 300, 244, 36, 'Zoar', () => S.zoa(), { cor: CINZA }); const z = Object.entries(S.zoando).filter(([, v]) => S.agora() - v.t < 3500).at(-1); if (z) s.text(`${S.jogador(+z[0])?.nome}: ${ZOEIRAS[z[1].i]}`, 128, 350, 14, C); }, { tipo: 'espera', corte: 250, update: () => { segue('espera'); } });
  const fimDaProva = () => { const p = S.s.placar, js = S.s.j, nome = id => js.find(j => j.id === id)?.nome || 'Saiu', um = p.ordem.filter(r => r.pos === 1 && !r.fora), cp = S.s.copa, total = [...js].sort((a, b) => b.pontos - a.pontos), dono = S.dono;
    if (p.fim) return placar({ t: `${total[0].nome} levou a taça!`, cor: 13, sub: `${cp?.nome || 'Copa'}: classificação final`, linhas: total.map((j, q) => ({ pos: 1 + total.findIndex(o => o.pontos === j.pontos), nome: j.nome, tinta: j.cor, eu: j.id === S.eu, v: j.pontos + ' pontos', cor: q ? 0 : 13 })), botoes: () => [[dono ? 'Voltar para a sala' : 'Ver a sala', () => { if (dono) S.semCopa(); vai(sala()); }, VERDE], ['Zoar', () => S?.zoa(), CINZA]] }, { update: () => { segue('placar'); } });
    return placar({ t: um.length === 1 ? (um[0].id === S.eu ? 'Você venceu!' : `${nome(um[0].id)} venceu!`) : um.length ? 'Empatou!' : 'Ninguém terminou', cor: um.some(r => r.id === S.eu) ? 22 : 13, sub: PROVAS[p.modo].t + (cp ? `, prova ${cp.i} de ${cp.lista.length}` : ''), lotes: p.lotes?.map(o => ({ ...o, dono: o.dono === null ? null : nome(o.dono) })), linhas: p.ordem.map(r => { const j = js.find(q => q.id === r.id); return { pos: r.pos, nome: nome(r.id), tinta: j?.cor, eu: r.id === S.eu, v: escreve(p.modo, r), ganho: r.ganho, soma: j?.pontos ?? 0, cor: r.pos === 1 && !r.fora ? 22 : 0 }; }),
      botoes: () => [...(dono ? [[cp ? 'Próxima prova' : 'Outra rodada', () => { som('power'); S?.comeca(); }, VERDE, { off: S?.s.j.filter(j => j.on).length < 2 }]] : []), [dono && !cp ? 'Trocar de prova' : 'Ver a sala', () => vai(sala()), dono ? AMARELO : VERDE], ['Zoar', () => S?.zoa(), CINZA]] }, { update: () => { segue('placar'); } }); };

  /* ---- menu ---- */
  const menu = () => cena(s => {
    s.clear(1); titulo(s, 'Com os amigos'); const a = imagem(carroDe('x8', true, 'vermelho'), 'lado'), b = imagem(carroDe('x8', true, 'azul'), 'lado'), d = imagem(carroDe('x8', true, 'amarelo'), 'lado'); s.rect(0, 47, 256, 122, 3); s.rect(0, 98, 256, 2, 13); s.sprite(d, 8, 96 - d.h); s.sprite(b, 64, 130 - b.h); s.sprite(a, 124, 164 - a.h);
    ui.text(avisoMenu || 'Online cada um joga no próprio aparelho, todos ao mesmo tempo.', 10, 178, 236, avisoMenu ? 11 : 7, C); s.text(`${Object.keys(PROVAS).length} provas e ${COPAS_SALA.length} copas`, 128, 208, 13, C); ui.button(48, 222, 160, 24, 'Nome: ' + (op.nome || 'escolher'), () => nomeia(() => {}), { cor: CINZA, nome: 'Nome' });
    const semSite = () => caixa({ titulo: 'O online funciona no site do jogo. Copie o endereço e abra no navegador:', modo: 'mostra', valor: SITE, manda: { text: 'Rei do Rolo', url: SITE } }), online = f => () => { avisoMenu = ''; if (!noSite() || typeof RTCPeerConnection === 'undefined') { semSite(); return; } f(); };
    ui.button(6, 254, 244, 38, `Criar sala online\naté ${MAX} jogadores`, online(() => abreSala()), { cor: VERDE, nome: 'Criar sala' }); ui.button(6, 295, 244, 31, 'Entrar numa sala', online(() => caixa({ titulo: 'Código da sala (5 letras)', max: 80, ok: v => entra(v) })), { cor: AZUL }); ui.button(6, 329, 244, 31, 'Neste aparelho: 2 a 4, passando', () => vai(aqui()), { cor: AMARELO, nome: 'Neste aparelho' });
    ui.button(6, 363, 121, 36, 'Criar desafio por código', () => { avisoMenu = ''; if (!PROVAS[modo].codigo) modo = 'a'; vai(escolhe({ t: 'Desafio por código', so: true, botao: 'Marcar meu resultado', ok: cria, volta: menu })); }, { cor: ROXO, nome: 'Criar desafio' }); ui.button(129, 363, 121, 36, 'Colar código de desafio', () => { const usa = v => { const q = decodifica(v); if (q) { avisoMenu = ''; vai(recebe(q)); } else { avisoMenu = 'Código errado ou cortado. Copie ele inteiro.'; som('hurt'); } }; if (!caixa({ titulo: 'Cole o código aqui', ok: usa })) usa(codigoTeste); }, { cor: ROXO, nome: 'Colar desafio' }); ui.button(6, 406, 74, 30, 'Voltar', () => { avisoMenu = ''; vai(sai()); }, { cor: CINZA });
  }, { tipo: 'amigos', corte: 250 });
  return Object.defineProperty(Object.assign(menu, { entra, abreSala, prova, carroDe, larga }), 'sala', { get: () => S });
}
