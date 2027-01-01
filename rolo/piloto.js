// O piloto: quem dirige. Guarda-roupa, efeitos do equipamento e o código que vai para a sala.
export const NOVO = () => ({ corpo: 'piloto', cabeca: 0, capacete: null, jaqueta: null, calca: null, calcado: null, acessorios: [], tem: [] });
export const CORPOS = ['piloto', 'pilota', 'mecanico', 'carona'];
const NOMES = { piloto: 'Piloto', pilota: 'Pilota', mecanico: 'Mecânico', carona: 'Carona' };
const item = (id, campo, valor, nome, preco, icone, dica) => ({ id, campo, valor, nome, preco, icone, dica });
export const ABAS = [
  ['Quem', CORPOS.map(c => item('corpo_' + c, 'corpo', c, NOMES[c], 0, `g_${c}_frente`, 'Trocar é de graça'))],
  ['Cabeça', ['Raspado', 'Dreads', 'Cacheado', 'Boné', 'Coque e barba'].map((n, i) => item('cab_' + i, 'cabeca', i, n, 0, 'h_' + i, 'Trocar é de graça'))],
  ['Casco', [['Branco fechado', 900], ['Aberto', 600], ['De corrida', 1800], ['Carbono', 3200]].map(([n, v], i) => item('cap_' + i, 'capacete', i, n, v, 'cap_' + i, 'Batida amassa menos'))],
  ['Roupa', [['Jaqueta de corrida', 1200], ['Moletom', 300], ['Couro', 900], ['Colete', 500]].map(([n, v], i) => item('jaq_' + i, 'jaqueta', i, n, v, 'jaq_' + i, 'Estilo'))],
  ['Calça', [['De corrida', 700], ['Cargo', 300], ['Jeans', 200]].map(([n, v], i) => item('calca_' + i, 'calca', i, n, v, 'calca_' + i, 'Estilo'))],
  ['Pé', [['Sapatilha', 650], ['Tênis', 350], ['Botina', 250]].map(([n, v], i) => item('pe_' + i, 'calcado', i, n, v, 'pe_' + i, 'Estilo'))],
  ['Extras', [['luvas', 'Luvas', 450, 'Aderência +2%'], ['cinto', 'Cinto 5 pontas', 1100, 'Batida amassa menos'], ['ferramentas', 'Cinto de ferramentas', 900, 'Conserto 8% menor'], ['celular', 'Celular', 1500, 'Trabalho paga +3%'], ['fone', 'Fone', 400, 'Estilo'], ['oculos', 'Óculos', 250, 'Estilo'], ['chave', 'Chave de boca', 120, 'Estilo'], ['prancheta', 'Prancheta', 90, 'Estilo'], ['trofeu', 'Troféu', 5000, 'Para se exibir']]
    .map(([id, n, v, d]) => item('ac_' + id, 'acessorios', id, n, v, 'ac_' + id, d))],
];
export const usa = (p, it) => it.campo === 'acessorios' ? p.acessorios.includes(it.valor) : p[it.campo] === it.valor;
export const tem = (p, it) => !it.preco || p.tem.includes(it.id);
/** Veste (ou tira, se já estava). Corpo e cabeça não saem: só trocam. */
export function veste(p, it) {
  if (it.campo === 'acessorios') p.acessorios = usa(p, it) ? p.acessorios.filter(v => v !== it.valor) : [...p.acessorios, it.valor];
  else p[it.campo] = usa(p, it) && it.preco ? null : it.valor;
  return p;
}
/* ---- efeitos ---- */
const com = (p, a) => !!p?.acessorios?.includes(a);
export const amortece = p => (p?.capacete != null ? .75 : 1) * (com(p, 'cinto') ? .9 : 1);
export const maoBoa = p => com(p, 'luvas') ? 1.02 : 1;
export const descontoOficina = p => com(p, 'ferramentas') ? .92 : 1;
export const gorjeta = p => com(p, 'celular') ? 1.03 : 1;
/* ---- o código curto que vai para a sala: corpo, cabeça, casco, roupa, calça, pé e os extras em hexadecimal ---- */
const ACC = ABAS.at(-1)[1].map(i => i.valor), um = v => v == null ? '0' : String(v + 1);
export const codigo = p => !p ? '' : `${CORPOS.indexOf(p.corpo)}${p.cabeca | 0}${um(p.capacete)}${um(p.jaqueta)}${um(p.calca)}${um(p.calcado)}${ACC.reduce((t, a, i) => t + (p.acessorios.includes(a) ? 2 ** i : 0), 0).toString(16)}`;
export function doCodigo(s) {
  if (!/^[0-3][0-4][0-4][0-4][0-3][0-3][0-9a-f]{1,3}$/.test(s || '')) return null; const n = i => +s[i] ? +s[i] - 1 : null, bits = parseInt(s.slice(6), 16);
  return { corpo: CORPOS[+s[0]], cabeca: +s[1], capacete: n(2), jaqueta: n(3), calca: n(4), calcado: n(5), acessorios: ACC.filter((_, i) => bits & 2 ** i), tem: [] };
}
