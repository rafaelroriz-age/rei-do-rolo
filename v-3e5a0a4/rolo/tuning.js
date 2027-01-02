// Peças de tuning das folhas de referência. Cada uma ocupa um encaixe: instalar troca a que estava ali.
// v: letra que resume o visual (vai no cartão do carro na sala). icone: quadro da folha.
const p = (slot, nome, preco, x = {}) => ({ slot, nome, preco, tuning: 1, ...x });
export const TUNING = {
  k_pcf_street: p('frente', 'Frente Street', 1800, { ader: .05, icone: 'i_pcf_street', v: '1' }), k_pcf_drift: p('frente', 'Frente Drift', 2600, { ader: .1, icone: 'i_pcf_drift', v: '2' }),
  k_pcf_track: p('frente', 'Frente com lâmina', 3800, { ader: .2, icone: 'i_pcf_track', v: '3' }), k_pcf_rally: p('frente', 'Quebra-mato', 3200, { ader: .1, icone: 'i_pcf_rally', v: '4' }),
  k_pct_oem: p('traseira', 'Traseira zero', 900, { ader: .05, icone: 'i_pct_oem', v: '1' }), k_pct_drift: p('traseira', 'Traseira Drift', 1700, { pot: .1, icone: 'i_pct_drift', v: '2' }),
  k_pct_race: p('traseira', 'Difusor de corrida', 3900, { ader: .2, icone: 'i_pct_race', v: '3' }), k_pct_off: p('traseira', 'Traseira off-road', 2900, { ader: .1, icone: 'i_pct_off', v: '4' }),
  k_asa_duck: p('asa', 'Rabo de pato', 1200, { ader: .3, icone: 'i_asa_duck', v: '1' }), k_asa_lip: p('asa', 'Lip na tampa', 1600, { ader: .35, icone: 'i_asa_lip', v: '2' }),
  k_asa_gt: p('asa', 'Asa GT', 4200, { ader: .8, icone: 'i_asa_gt', v: '3' }), k_asa_drift: p('asa', 'Asa de drift', 3600, { ader: .65, icone: 'i_asa_drift', v: '4' }),
  k_asa_rally: p('asa', 'Asa de rali', 3000, { ader: .6, icone: 'i_asa_rally', v: '5' }),
  k_capo_carbono: p('capo', 'Capô de carbono', 3400, { pot: .3, icone: 'i_capo_carbono', v: '1' }), k_capo_vents: p('capo', 'Capô com saídas', 1900, { pot: .15, icone: 'i_capo_vents', v: '2' }),
  k_capo_scoop: p('capo', 'Capô com bocão', 2400, { pot: .25, icone: 'i_capo_scoop', v: '3' }), k_capo_janela: p('capo', 'Capô com vitrine', 2200, { pot: .05, icone: 'i_capo_janela', v: '4' }),
  k_capo_topo: p('capo', 'Capô com tomada', 2600, { pot: .2, icone: 'i_capo_topo', v: '5' }),
  k_saia_street: p('saia', 'Saia Street', 900, { ader: .05, icone: 'i_saia_street', v: '1' }), k_saia_drift: p('saia', 'Saia Drift', 1300, { ader: .1, icone: 'i_saia_drift', v: '2' }),
  k_saia_aero: p('saia', 'Saia Aero', 2500, { ader: .2, icone: 'i_saia_aero', v: '3' }),
  k_widebody: p('paralama', 'Paralama alargado', 5200, { ader: .3, icone: 'i_saia_wide', v: '1' }),
  k_roda_orbital: p('roda', 'Roda Orbital', 3200, { ader: .05, icone: 'i_roda_orbital', v: '1' }), k_roda_mesh: p('roda', 'Roda Mesh', 4800, { ader: .1, icone: 'i_roda_mesh', v: '2' }),
  k_roda_jdm: p('roda', 'Roda 5 raios', 3600, { ader: .15, icone: 'i_roda_jdm', v: '3' }), k_roda_deep: p('roda', 'Roda Tala Funda', 4200, { ader: .1, icone: 'i_roda_deep', v: '4' }),
  k_roda_race: p('roda', 'Roda de pista', 3900, { ader: .15, icone: 'i_roda_race', v: '5' }), k_roda_bead: p('roda', 'Roda beadlock', 3000, { ader: .05, icone: 'i_roda_bead', v: '6' }),
  k_pneu_radial: p('pneu', 'Pneu radial novo', 900, { ader: .2, icone: 'i_pneu_radial' }), k_pneu_semi: p('pneu', 'Pneu semi slick', 2200, { ader: .7, icone: 'i_pneu_semi' }),
  k_pneu_mud: p('pneu', 'Pneu de lama', 1800, { ader: .3, icone: 'i_pneu_mud', v: '3' }), k_pneu_drift: p('pneu', 'Pneu careca de drift', 600, { pot: .25, icone: 'i_pneu_drift' }),
  k_pinca: p('pinca', 'Pinça vermelha', 2100, { ader: .15, icone: 'i_pinca', v: '1' }),
  k_mot_i4: p('motor', 'Motor 4 forjado', 9500, { pot: 1.8, icone: 'i_mot_i4' }),
  k_intercooler: p('intercooler', 'Intercooler', 3200, { pot: .45, icone: 'i_intercooler' }),
  k_esc_titanio: p('escape', 'Escape de titânio', 3900, { pot: .45, icone: 'i_esc_titanio', v: '1' }), k_esc_quad: p('escape', 'Quatro ponteiras', 2800, { pot: .3, icone: 'i_esc_quad', v: '2' }),
  k_esc_gordo: p('escape', 'Canhão', 1900, { pot: .35, icone: 'i_esc_gordo', v: '3' }), k_esc_lateral: p('escape', 'Escape lateral', 2100, { pot: .35, icone: 'i_esc_lateral', v: '4' }),
  k_abafador: p('escape', 'Abafador', 500, { ader: .05, icone: 'i_abafador', dica: 'O vizinho agradece' }),
  k_concha: p('banco', 'Banco concha', 2600, { ader: .15, icone: 'i_concha' }),
  k_vol_deep: p('volante', 'Volante fundo', 900, { ader: .05, icone: 'i_vol_deep' }), k_vol_f1: p('volante', 'Volante de pista', 1800, { ader: .1, icone: 'i_vol_f1' }),
  k_vol_madeira: p('volante', 'Volante de madeira', 700, { icone: 'i_vol_madeira', dica: 'Só charme' }),
  k_freio_mao: p('alavanca', 'Freio de mão hidráulico', 1500, { ader: .1, icone: 'i_freio_mao' }),
  k_manopla: p('manopla', 'Manopla', 300, { pot: .05, icone: 'i_manopla' }), k_relogios: p('painel', 'Relógios no painel', 1100, { pot: .05, icone: 'i_relogios' }),
  k_gaiola: p('gaiola', 'Gaiola', 4800, { ader: .25, icone: 'i_gaiola', v: '1' }),
  k_coil: p('susp', 'Suspensão de rosca', 4400, { ader: 1.2, icone: 'i_coil', v: '1', dica: 'Rebaixa junto' }),
  k_neon_azul: p('neon', 'Neon azul', 1400, { icone: 'i_neon', v: '1', dica: 'Brilha embaixo' }), k_neon_rosa: p('neon', 'Neon rosa', 1400, { icone: 'i_neon', v: '2', dica: 'Brilha embaixo' }),
  k_celula: p('tanque', 'Célula de combustível', 2300, { pot: .1, ader: .05, icone: 'i_celula' }),
};
/** Peças antigas que também ocupam um encaixe, e os desenhos novos delas. */
export const ENCAIXE = { p_aerofolio: 'asa', p_slick: 'pneu', p_amortecedor: 'susp', p_escape: 'escape', p_v8: 'motor' };
export const ICONES = { p_aerofolio: 'i_asa_lip', p_turbo: 'i_turbo', p_v8: 'i_mot_v8', p_filtro: 'i_filtro', p_escape: 'i_abafador', p_nos: 'i_nos' };
/** Abas da loja: [nome, encaixes]. As peças antigas aparecem junto das novas do mesmo tipo. */
export const ABAS = [
  ['Frente', ['frente']], ['Trás', ['traseira']], ['Asas', ['asa']], ['Capô', ['capo']], ['Saias', ['saia', 'paralama']], ['Rodas', ['roda']],
  ['Pneus', ['pneu', 'pinca']], ['Motor', ['motor', 'intercooler', 'extra_motor']], ['Escape', ['escape']], ['Cabine', ['banco', 'volante', 'alavanca', 'manopla', 'painel']], ['Extras', ['gaiola', 'susp', 'neon', 'tanque', 'extra']],
];
/* ---- visual: uma letra por encaixe, na mesma ordem ---- */
const VISUAIS = ['frente', 'traseira', 'asa', 'capo', 'saia', 'paralama', 'roda', 'escape', 'neon', 'extra_visual'];
const EXTRA_V = { k_pneu_mud: 1, k_pinca: 2, k_gaiola: 4, k_coil: 8 };
export const codigoVisual = pecas => { const c = VISUAIS.map(() => '0'); let bits = 0; for (const k of pecas || []) { bits |= EXTRA_V[k] || 0; const q = TUNING[k], i = q?.v ? VISUAIS.indexOf(q.slot) : -1; if (i >= 0) c[i] = q.v; } c[9] = bits.toString(16); const s = c.join(''); return /^0+$/.test(s) ? '' : s; };
export const pecasDoVisual = s => !/^[0-9a-f]{10}$/.test(s || '') ? [] : [...VISUAIS.slice(0, 9).flatMap((slot, i) => s[i] === '0' ? [] : Object.keys(TUNING).filter(k => TUNING[k].slot === slot && TUNING[k].v === s[i])), ...Object.keys(EXTRA_V).filter(k => parseInt(s[9], 16) & EXTRA_V[k])];
