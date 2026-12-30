// Telas do Rolo Fácil, o marketplace do jogo: a vitrine e o anúncio completo. O conteúdo sai de anuncio.js; as fotos, de fotos.js.
import { wrap, clamp } from '../motor/index.js';
import * as R from './regras.js';
import * as M from './memes.js';
import * as T from './talentos.js';
import * as An from './anuncio.js';
import { criaFotos } from './fotos.js';

const { reais, MODELOS } = R, ORDENS = [['Recentes', l => l], ['Mais baratos', l => [...l].sort((a, b) => a.pede - b.pede)], ['Mais caros', l => [...l].sort((a, b) => b.pede - a.pede)], ['Menos km', l => [...l].sort((a, b) => a.carro.km - b.carro.km)]];
/** k: ferramentas da tela vindas de jogo.js. */
export function mercado(k) {
  const { E, cena, vai, ui, fone, selo, placaM, recado, get, visual, rng, som, salva, volta, cores: { AMARELO, VERDE, AZUL, VERM, CINZA, C } } = k, F = criaFotos({ visual, get, pal: E.screen.palette }), nome = c => MODELOS[c.m].nome;
  let ordem = 0, filtro = 0;
  const estrela = (s, x, y, c) => s.poly([[x + 4, y], [x + 5.4, y + 3], [x + 9, y + 3], [x + 6, y + 5.4], [x + 7.4, y + 9], [x + 4.5, y + 6.8], [x + 1.6, y + 9], [x + 3, y + 5.4], [x, y + 3], [x + 3.6, y + 3]], c), salvo = (s, x, y, on) => { const f = get('coracao'); s.rect(x, y, 22, 18, 1); s.sprite(f, x + 1, y, on ? {} : { solid: 31 }); };

  const celular = (pag = 0) => cena(s => {
    const G = k.g(), tudo = filtro === 0, por = tudo ? 5 : 6, l = ORDENS[ordem][1](G.anuncios.filter(a => An.FILTROS[filtro][1](a, G))), pags = Math.max(1, Math.ceil(l.length / por)); if (pag >= pags) pag = 0;
    fone(s, 'Rolo Fácil'); s.text(`${pag + 1}/${pags}`, 246, 36, 7, { align: 'right' }); An.FILTROS.forEach(([t], i) => ui.button(8 + i * 60, 51, 58, 22, t, () => { filtro = i; pag = 0; som('step'); }, { cor: i === filtro ? AZUL : CINZA, nome: 'Filtro ' + t }));
    const vaga = l.slice(pag * por, pag * por + por); if (tudo) vaga.splice(3, 0, M.AVULSOS[(G.dia * 5 + pag) % M.AVULSOS.length]); if (!vaga.length) { s.sprite(get('lupa'), 117, 150); ui.text(filtro === 3 ? 'Nada salvo. Toque no coração de um anúncio para guardar.' : 'Nada por aqui hoje. Só curioso.', 30, 180, 196, 3, C); }
    vaga.forEach((a, i) => { const x = 8 + (i & 1) * 122, y = 76 + (i >> 1) * 89; s.rect(x, y, 118, 87, 7);
      if (a.p) { s.rect(x, y, 118, 54, 5); s.dither(x, y, 118, 54, 6, .4); const f = get(a.img), z = Math.min(1, 50 / f.h, 110 / f.w); s.stretch(f, x + 59 - f.w * z / 2, y + 52 - f.h * z, f.w * z, f.h * z); s.text(a.p, x + 4, y + 57, 20); s.text(a.t, x + 4, y + 67, 1); s.text('Não é carro', x + 4, y + 77, 3); ui.zone(x, y, 118, 87, () => vai(recado([{ quadro: a.img, titulo: a.t, cor: 13, quem: a.quem, cara: null, texto: a.d }], () => celular(pag)))); }
      else { const f = F.foto(a, An.fotos(a)[0], 118, 54); s.sprite(f, x, y); placaM(s, a.carro.m, x, y); if (a.selo) selo(s, a.selo, x + 118, y + 43); if (a.salvo) s.stretch(get('coracao'), x + 104, y + 2, 12, 11); s.text(reais(a.pede), x + 4, y + 57, 20); if (a.leu || a.notas) s.text(a.notas ? 'Resenha' : 'Lido', x + 115, y + 57, a.notas ? 11 : 24, { align: 'right' }); s.text(nome(a.carro), x + 4, y + 67, 1); s.text(`${a.carro.km / 1000 | 0} mil km ${An.perfil(a).bairro}`.slice(0, 19), x + 4, y + 77, 3); ui.zone(x, y, 118, 87, () => vai(anuncio(a))); }
      if (ui.isFocus(x, y)) s.frame(x, y, 118, 87, 10); if (a.guia && ui.alvo === 'guia') ui.aponta(x + 2, y + 2, 114, 83); });
    const preso = G.carros.some(o => o.preso), im = G.imposto || G.contas.length || preso; if (im) ui.button(170, 346, 76, 38, preso ? 'Tirar do pátio' : G.contas.length ? `Contas (${G.contas.length})` : 'Contas', () => vai(k.contas()), { cor: G.contas.some(q => q.atraso) || preso ? VERM : AZUL });
    ui.button(10, 346, im ? 156 : 236, 38, G.propostas.length ? `Ver ${G.propostas.length} proposta${G.propostas.length > 1 ? 's' : ''} de compra` : im ? 'Nenhuma proposta de compra' : 'Nenhuma proposta. Anuncie um carro na garagem.', () => vai(k.proposta(G.propostas[0])), { cor: VERDE, off: !G.propostas.length }); volta(k.cidade);
    ui.button(84, 406, 34, 30, '<', () => { pag = (pag + pags - 1) % pags; som('step'); }, { cor: AZUL, off: pags < 2, nome: 'Página anterior' }); ui.button(122, 406, 90, 30, ORDENS[ordem][0], () => { ordem = (ordem + 1) % ORDENS.length; pag = 0; som('step'); }, { cor: CINZA, nome: 'Ordenar' }); ui.button(216, 406, 34, 30, '>', () => { pag = (pag + 1) % pags; som('step'); }, { cor: AZUL, off: pags < 2, nome: 'Mais anúncios' });
  }, { tipo: 'celular', corte: 254 });

  const anuncio = (a, aba0 = 0) => {
    let aba = aba0, foto = 0, aviso = null, folha = 0, marca = null; const G = k.g(), fs = An.fotos(a), desc = An.descricao(a), LP = 8, linhas = desc.slice(0, -1).flatMap(t => wrap(t, 39)), pf = An.perfil(a), cm = An.comentarios(a), some = () => { G.anuncios = G.anuncios.filter(o => o !== a); }, preco = () => Math.round(T.mix(G, 'r1', 20, 40)), golpe = a.tipo === 'sinal' || a.tipo === 'documento', diz = (t, r) => { a.chat.push([t, 1], [r, 0]); aba = 1; };
    while (linhas.length % LP) linhas.push('.'); linhas.push(...wrap(desc.at(-1), 39)); // a verdade fica sozinha na última página
    a.lupas ??= An.LUPAS; const vira = d => { foto = (foto + d + fs.length) % fs.length; aviso = marca = null; som('step'); }, folhas = Math.ceil(linhas.length / LP);
    return cena(s => {
      fone(s, nome(a.carro)); s.sprite(F.foto(a, fs[foto]), 8, 51); s.text(reais(a.pede), 12, 55, 20, { outline: 7 }); placaM(s, a.carro.m, 11, 66);
      if (a.lupas > 0 && !fs[foto].achou) for (let n = 0; n < 6; n++) { const x = 8 + n % 3 * 80, y = 51 + (n / 3 | 0) * 44; ui.zone(x, y, 80, 44, () => { const q = An.lupa(G, a, foto, n, rng); if (!q) return; aviso = q.texto; marca = [x + 40, y + 22, !!q.achou]; som(q.achou ? 'power' : 'step'); if (q.achou) salva(); }); if (ui.isFocus(x, y)) s.frame(x, y, 80, 44, 13); }
      if (marca) { s.ring(marca[0], marca[1], 15, marca[2] ? 11 : 6); s.ring(marca[0], marca[1], 16, marca[2] ? 10 : 7); }
      if (golpe && a.id % 5 < T.nivel(G, 'r2')) { s.rect(11, 80, 96, 11, 10); s.text('Cheiro de golpe', 14, 82, 7); }
      salvo(s, 224, 53, a.salvo); ui.zone(218, 51, 30, 24, () => { a.salvo = !a.salvo; som('coin'); salva(); }); if (ui.isFocus(218, 51)) s.frame(222, 51, 26, 22, 13);
      if (a.selo) { const w = selo(s, a.selo, 220, 55, ' ?'); ui.zone(220 - w - 4, 51, w + 6, 20, () => vai(recado([{ quadro: 'lupa', titulo: M.SELOS[a.selo].t, cor: 13, quem: 'Dicionário do rolo', cara: 'mec_dedo', texto: M.SELOS[a.selo].dica }], () => anuncio(a, aba)))); }
      if (aviso) { const l = wrap(aviso, 38); s.rect(8, 139 - l.length * 10 - 4, 240, l.length * 10 + 4, marca?.[2] || !marca ? 9 : 1); l.forEach((t, i) => s.text(t, 128, 139 - l.length * 10 - 1 + i * 10, 7, C)); }
      s.rect(8, 139, 240, 20, 1); ui.button(8, 139, 30, 20, '<', () => vira(-1), { cor: CINZA, nome: 'Foto anterior' }); ui.button(218, 139, 30, 20, '>', () => vira(1), { cor: CINZA, nome: 'Outra foto' }); s.text(`${foto + 1}/${fs.length} ${fs[foto].l}`, 128, 142, 7, C); s.text(a.lupas ? `Toque na foto: ${a.lupas} lupa${a.lupas > 1 ? 's' : ''}` : 'Acabou a lupa', 128, 151, a.lupas ? 13 : 4, C);
      ['Anúncio', 'Conversa', 'Vendedor'].forEach((t, i) => ui.button(8 + i * 81, 161, 78, 19, t, () => { aba = i; aviso = marca = null; som('step'); }, { cor: i === aba ? AZUL : CINZA, nome: 'Aba ' + t }));
      if (aba === 0) {
        linhas.slice(folha * LP, folha * LP + LP).forEach((t, i) => s.text(t, 11, 184 + i * 10, folha === 0 && i === 0 ? 24 : t.startsWith('LEIA') ? 9 : 1)); const ult = folha >= folhas - 1;
        ui.button(8, 267, 240, 20, ult ? 'Voltar ao começo' : `Ler mais (${folha + 1}/${folhas})`, () => { if (ult) { folha = 0; som('step'); return; } folha++; som('step'); if (folha === folhas - 1) { const q = An.leuTudo(G, a); if (q) { aviso = `Leu até o final e descobriu: ${q.toLowerCase()}.`; marca = null; som('power'); } salva(); } }, { cor: ult ? CINZA : AMARELO, nome: 'Ler mais' });
      } else if (aba === 1) {
        let y = 184; const ms = [['Oi! O carro é esse das fotos.', 0], ...a.chat, ...(a.placa ? [[a.placa, 0]] : [])]; let sobra = 288 - y, n = ms.length; while (n > 0 && (sobra -= wrap(ms[n - 1][0], 31).length * 11 + 10) >= -3) n--; if (n === ms.length) n--;
        for (const [t, eu] of ms.slice(n)) { const h = wrap(t, 31).length * 11 + 7, w = Math.min(200, t.length * 6 + 12); if (y + h > 288) break; const x = eu ? 244 - w : 12; s.rect(x, y, w, h, eu ? 23 : 7); ui.text(t, x + 6, y + 5, 189, 1); y += h + 3; }
      } else {
        s.text(a.nome, 11, 185, 24); if (pf.nota) { estrela(s, 130, 184, 12); s.text(`${pf.nota} (${pf.vendas})`, 142, 185, 1); } else s.text('Sem avaliação', 130, 185, 9); s.text('No app ' + pf.desde, 11, 196, 3); s.text(`${pf.bairro}, ${pf.tempo}. ${pf.no_ar > 1 ? pf.no_ar + ' anúncios no ar' : 'Só este anúncio'}`, 11, 206, 3); s.text(`${pf.vistas} viram, ${pf.salvos} salvaram`, 11, 216, 3);
        let y = 229; s.rect(11, y - 2, 234, 1, 5); if (a.notas) { const t = 'Suas notas: ' + a.notas.join(', ').toLowerCase() + '.'; y += ui.text(t, 11, y + 1, 234, 9, { lead: 10 }) + 3; } for (const [q, t] of cm) { const l = wrap(`${q}: ${t}`, 39); if (y + l.length * 10 > 288) break; l.forEach((z, i) => s.text(z, 11, y + 1 + i * 10, 1)); s.text(q + ':', 11, y + 1, 24); y += l.length * 10 + 2; }
      }
      const resta = Object.entries(R.PERGUNTAS).filter(([q]) => !a.perg?.[q]), senha = a.senha && a.leu && !a.usouSenha;
      if (senha) ui.button(8, 296, 154, 28, `Falar "${a.senha}"`, () => { const q = An.falaSenha(a, rng); diz(a.senha[0].toUpperCase() + a.senha.slice(1) + '!', q); som('power'); salva(); }, { cor: AMARELO });
      else resta.slice(0, 1).forEach(([q, t]) => ui.button(8, 296, 154, 28, t, () => { (a.perg ??= {})[q] = 1; diz(t, R.resposta(a, q, rng)); if ((a.sinal || a.tipo === 'sinal') && !a.pediu && q !== 'disponivel') { a.sinal ||= 500; a.pediu = true; a.chat.push([rng.pick(M.SINAL.pede).replace('{v}', reais(a.sinal)), 0]); } }, { cor: AZUL }));
      ui.button(166, 296, 82, 28, `Placa ${reais(preco())}`, () => { if (G.dinheiro < preco()) return; G.dinheiro -= preco(); a.placa = a.tipo === 'sinal' ? 'Consulta: essa placa não existe!' : 'Consulta: ' + R.consultaPlaca(a.carro); aba = 1; G.placas++; som('coin'); }, { cor: CINZA, off: !!a.placa || G.dinheiro < preco() });
      if (a.pediu) ui.button(8, 328, 118, 32, a.reserva ? 'Sinal pago' : `Mandar sinal ${reais(a.sinal)}`, () => { if (!R.pagaSinal(G, a)) return; if (a.tipo === 'sinal') { const v = R.perdeSinal(G, a); some(); som('hurt'); salva(); vai(recado([{ quadro: 'alerta', titulo: 'Golpe do sinal!', cor: 11, quem: a.nome, cara: a.cara, texto: `O vendedor bloqueou você e sumiu com ${reais(v)}. O carro nem existia. Nunca pague antes de ver.` }], () => celular())); return; } a.chat.push([rng.pick(M.SINAL.recebe), 0]); aba = 1; som('coin'); salva(); }, { cor: VERM, off: !!a.reserva || G.dinheiro < a.sinal });
      ui.button(a.pediu ? 130 : 8, 328, 118, 32, 'Denunciar anúncio', () => { some(); const c = golpe || (a.tipo === 'esperto' && a.pediu), v = R.perdeSinal(G, a); G.rep = clamp(G.rep + (c ? 4 : -4), 0, 100); if (c) { G.escapou++; G.metas.golpe = true; } som(c ? 'power' : 'hurt'); salva(); vai(recado([c ? { quadro: 'certo', titulo: 'Era golpe!', cor: 22, quem: 'Rolo Fácil', texto: (a.tipo === 'esperto' ? 'Cobrar sinal sem contrato é golpe conhecido. Conta banida' : 'Denúncia confirmada, conta banida') + '. Sua reputação subiu 4 pontos.' + (v ? ` Mas os ${reais(v)} do sinal não voltaram.` : '') } : { quadro: 'alerta', titulo: a.tipo === 'honesto' ? 'Anúncio honesto' : 'Faltou prova', cor: 11, quem: 'Rolo Fácil', texto: (a.tipo === 'honesto' ? 'Verificamos e o vendedor é sério' : 'O vendedor é malandro, mas ainda não fez nada errado. Converse mais antes de denunciar') + '. Sua reputação caiu 4 pontos.' }], () => celular())); }, { cor: CINZA });
      { const n = a.carro.sabe.filter(d => R.DEFEITOS[d]).length; if (!a.pediu) { s.rect(130, 328, 118, 32, 5); s.text('Resenhômetro', 189, 332, 3, C); const z = !n && a.notas?.at(-1); s.text(z || M.nivelResenha(n), 189, 344, n || z ? 9 : 20, C); } }
      const tarde = G.hora >= 3; ui.button(8, 364, 118, 34, tarde ? 'Só amanhã' : 'Ir ver sozinho', () => vai(k.chega(a, false)), { cor: VERDE, off: tarde }); ui.button(130, 364, 118, 34, tarde ? 'Só amanhã' : 'Levar mecânico R$ 180', () => { G.dinheiro -= 180; vai(k.chega(a, true)); }, { cor: AMARELO, off: tarde || G.dinheiro < 180 }); volta(() => celular());
    }, { tipo: 'anuncio', corte: 288, guia: () => ({ a }) });
  };
  return { celular, anuncio, fotos: F };
}
