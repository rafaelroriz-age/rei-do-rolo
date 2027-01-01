// Troca de motor, câmbio e tração, e o acerto fino do carro. Só dados e contas.
const TRAS = 'c1 c2 c3 c4 c5 alv con dra via lim tax per pic s1 s2 s3 u8 van r1 r2 r4 r5 r6 r7 r8 r11 r12 j2 j3 j4 n5 t2 t3 t5 t6 t8 t9 t10 m9 m10'.split(' '), INT = 'h4 s4 s5 jip big r3 r9 r10 j1 j5 n2 n4 n6 t4 t11 t12 m7 m8 m12'.split(' ');
export const TRACOES = {
  dianteira: { nome: 'Tração dianteira', curto: 'Dianteira', preco: 5000, ader: 0, pot: 0, d: 'Puxa em vez de empurrar. Ruim de drift.' },
  traseira: { nome: 'Tração traseira', curto: 'Traseira', preco: 9500, ader: .2, pot: .2, d: 'Larga melhor e escorrega bonito.' },
  integral: { nome: 'Tração nas quatro', curto: 'Integral', preco: 24000, ader: 1.1, pot: -.1, d: 'Gruda no chão e larga muito bem.' },
};
/** pot: potência que o motor entrega, no lugar da original. gasta: multiplica o desgaste do motor. */
export const MOTORES = {
  mil: { nome: 'Mil de Firma', pot: 2.6, gasta: .6, preco: 1900, d: 'Não anda, mas não quebra. Ideal para a Copa Lenta.' },
  eterno: { nome: 'Motor Eterno 1.8', pot: 4.5, gasta: .45, preco: 6500, d: 'Sobrevive ao apocalipse. Gasta bem menos.' },
  caneco: { nome: 'Quatro Caneco Turbo', pot: 6.6, gasta: 1.3, preco: 17000, d: 'Espirra na troca de marcha.' },
  seis: { nome: 'Seis em Linha', pot: 8.5, gasta: 1.1, preco: 39000, d: 'O ronco que fez o vizinho se mudar.' },
  caminhao: { nome: 'V8 de Caminhão', pot: 8.9, ader: -.7, gasta: 1, preco: 33000, d: 'Pesa na frente e bebe por três.' },
  empilha: { nome: 'Motor de Empilhadeira', pot: 7.6, ader: -.3, gasta: .3, semNos: true, preco: 29000, d: 'Elétrico, silencioso. Não aceita nitro.' },
};
export const CAMBIOS = {
  quatro: { nome: 'Quatro Marchas Longas', pot: -.1, gasta: .8, preco: 1500, d: 'Poupa o motor. E o motorista.' },
  seis: { nome: 'Seis Marchas Curtas', pot: .5, preco: 7500, d: 'Sempre na força.' },
  tiozao: { nome: 'Automático de Tiozão', pot: -.2, auto: true, preco: 6000, d: 'Na arrancada, troca de marcha sozinho.' },
  rali: { nome: 'Sequencial de Rali', pot: .9, preco: 21000, d: 'Troca no tranco. O pescoço reclama.' },
};
export const tracaoDe = m => TRAS.includes(m) ? 'traseira' : INT.includes(m) ? 'integral' : 'dianteira';
/** Acerto fino: cada um vai de -1 a 1 e troca uma coisa por outra. */
export const ACERTOS = {
  cambio: { nome: 'Relação do câmbio', lados: ['Longa', 'Média', 'Curta'], d: 'Curta arranca mais. Longa corre mais.' },
  susp: { nome: 'Suspensão', lados: ['Macia', 'Média', 'Dura'], d: 'Dura faz mais curva e gasta mais rápido.' },
  pneu: { nome: 'Calibragem', lados: ['Murcho', 'Normal', 'Cheio'], d: 'Murcho gruda e gasta. Cheio escorrega.' },
};
export const OPCOES = { motor: MOTORES, cambio: CAMBIOS, tracao: TRACOES };
/** Junta tudo o que o swap e o acerto mudam na ficha. */
export function efeito(c, potBase) {
  const w = c.swap || {}, a = c.acerto || {}, M = MOTORES[w.motor], K = CAMBIOS[w.cambio], orig = tracaoDe(c.m), tr = w.tracao || orig, T = TRACOES[tr], O = TRACOES[orig];
  return { pot: (M ? M.pot : potBase) + (K?.pot || 0) + T.pot - O.pot + (a.pneu || 0) * .12, ader: (M?.ader || 0) + T.ader - O.ader + (a.susp || 0) * .25 - (a.pneu || 0) * .25, tracao: tr, rel: a.cambio || 0, auto: !!K?.auto, semNos: !!M?.semNos };
}
export const gastaMotor = c => (MOTORES[c.swap?.motor]?.gasta || 1) * (CAMBIOS[c.swap?.cambio]?.gasta || 1);
/** Quanto o swap soma no valor do carro: pouco mais da metade do que custou. */
export const valeSwap = c => Object.entries(c.swap || {}).reduce((t, [k, v]) => t + (OPCOES[k]?.[v]?.preco || 0) * .55, 0);
/** Números de revista, só para mostrar. */
export const numeros = f => { const cv = Math.round(28 + f.pot ** 1.75 * 9), rel = f.rel || 0; return { cv, torque: Math.round(6 + f.pot ** 1.6 * 1.7), cem: Math.max(2.4, 15.5 - f.pot * 1.15 - f.ader * .22 - rel * .3 - (f.tracao === 'integral' ? .5 : 0)), final: Math.round((128 + f.pot * 17) * (1 - rel * .04)) }; };
