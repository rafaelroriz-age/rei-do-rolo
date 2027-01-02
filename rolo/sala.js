// A sala: quem está, o que se joga, quem ganhou. O dono manda no estado e todos recebem uma cópia inteira a cada mudança.
// Nada do que chega de fora é usado sem conferir tipo e tamanho.
import { pecasDoVisual } from './tuning.js';
import { Trilho, PROVAS, RUAS, provaDe, MAX, CORES_SALA, COPAS_SALA, classifica } from './turma.js';
import { MODELOS, CORES } from './regras.js';
import { limpaNome } from './desafio.js';
import { apuraLeilao } from './festa.js';
import { reparte, TETO_APOSTA } from './banca.js';
import { limpaOferta } from './troca.js';
export const PROTOCOLO = 3, CHAMADA = 15000, VOLTA = 60000, ZOEIRAS = ['Aí tem resenha!', 'Chora não', 'Dispenso curiosos', 'Meu carro tá sem freio', 'Ar gelando, eu voando', 'Foi o pneu', 'Aceito sua derrota no pix', 'Sem baixar a cabeça', 'Só até hoje, hein', 'Leia até o final'];
const int = (v, a, b) => Number.isInteger(v) && v >= a && v <= b, chave = () => Array.from(crypto.getRandomValues(new Uint32Array(3)), v => v.toString(36)).join('');
/** Confere a posição que chegou: até 8 números de tamanho razoável. */
const posicaoOk = m => int(m.k, 0, 40000) && Array.isArray(m.v) && m.v.length > 0 && m.v.length < 9 && m.v.every(q => Number.isFinite(q) && Math.abs(q) < 1e7);
const cartaoOk = c => typeof c === 'string' && c.length < 60 && Object.hasOwn(MODELOS, c.split('|')[0]), ruaOk = m => Array.isArray(m.v) && m.v.length === 4 && m.v.every(q => Number.isFinite(q) && Math.abs(q) < 1e4) && cartaoOk(m.c), desafioOk = m => typeof m.tipo === 'string' && (Object.hasOwn(PROVAS, m.tipo) || Object.hasOwn(RUAS, m.tipo)) && int(m.aposta, 0, TETO_APOSTA) && cartaoOk(m.c);
/** O cartão 'modelo|cor|preparado|cv' vira o carro que aparece para os outros. */
export const carroDoCartao = c => { const [m, cor, pr, , vis, quem] = c.split('|'); return { m, cor: CORES.includes(cor) ? cor : null, pecas: [...(pr === '1' ? ['p_turbo', 'p_slick', 'p_ecu'] : []), ...pecasDoVisual(vis)], defeitos: [], sabe: [], swap: {}, quem }; }, cvDoCartao = c => { const v = +c.split('|')[3]; return Number.isFinite(v) && v > 0 && v < 5000 ? Math.round(v) : 0; };
/** Lance ao vivo dentro da prova (tiro, dano, queda...): um nome curto e até 9 números. */
export const eventoOk = e => Array.isArray(e) && e.length > 0 && e.length < 11 && typeof e[0] === 'string' && e[0].length < 7 && e.slice(1).every(q => Number.isFinite(q) && Math.abs(q) < 1e6);
const resultadoOk = (modo, m) => m.fora === true || (modo === 'l' ? Array.isArray(m.l) && m.l.length === 5 && m.l.every(q => int(q, 0, 1e6)) : int(m.v, 0, 1e6));

export class Sala {
  /** liga(ao): abre a rede e devolve { manda, fecha, corta }. dono: esta é a sala de quem criou. */
  constructor({ liga, dono, nome, agora = () => Date.now(), sorte = Math.random }) {
    Object.assign(this, { liga, dono, agora, sorte, nome: limpaNome(nome), chave: chave(), eu: dono ? 0 : -1, erro: null, conectado: false, trilhos: {}, faltam: {}, zoando: {}, conexoes: new Map(), ruas: {}, troca: null, trocas: new Map(), feitas: {}, nt: 0, foi: 0, comecou: 0, ultimoTique: agora(), caiu: 0 });
    this.s = { p: PROTOCOLO, j: dono ? [{ id: 0, nome: this.nome, cor: CORES_SALA[0], pontos: 0, on: true }] : [], modo: 'c', m: 'x8', prep: false, copa: null, corrida: null, placar: null, rua: null, pagos: [], hora: 1, n: 0 }; this.abre();
  }
  abre() { const ao = { pronto: () => { this.conectado = true; }, msg: (de, m) => { try { this.dono ? this.doConvidado(de, m) : this.doDono(m); } catch { /* mensagem estragada não derruba a sala */ } }, entrou: de => { if (!this.dono) { this.caiu = 0; this.rede.manda({ t: 'ola', p: PROTOCOLO, nome: this.nome, chave: this.chave }); } else this.conexoes.set(de, null); }, saiu: de => this.saiu(de), erro: (e, laudo) => { this.laudo = laudo || ''; this.falhou(e); } }; this.rede = this.liga(ao); }
  falhou(e) { if (this.fechada) return; if (!this.dono && this.eu >= 0 && ['caiu', 'demorou', 'servidor', 'naoexiste'].includes(e)) { this.conectado = false; this.caiu ||= this.agora(); if (this.agora() - this.caiu < VOLTA) { this.tentaEm = this.agora() + 2500; return; } this.erro = 'perdeu'; } else this.erro = e; }
  jogador(id) { return this.s.j.find(j => j.id === id); }
  get meu() { return this.jogador(this.eu); }
  get correndo() { const c = this.s.corrida; return !!c && c.ids.includes(this.eu); }

  /* ---- dono ---- */
  conta() { this.rede.manda({ t: 'sala', s: this.s }); this.confere(); }
  doConvidado(de, m) {
    if (m.t === 'ola') {
      if (this.conexoes.get(de) != null) return; if (m.p !== PROTOCOLO) { this.rede.manda({ t: 'nao', e: 'versao' }, de); return; } const k = String(m.chave || '').slice(0, 40); let j = this.s.j.find(q => q.id && k && this.chaves?.[q.id] === k);
      if (!j) { if (this.s.j.length >= MAX) { this.rede.manda({ t: 'nao', e: 'cheia' }, de); return; } const id = [1, 2, 3, 4, 5].find(i => !this.jogador(i)); let nome = limpaNome(m.nome); for (let n = 2; this.s.j.some(q => q.nome === nome); n++) nome = limpaNome(m.nome).slice(0, 8) + ' ' + n; j = { id, nome, cor: CORES_SALA[id], pontos: 0, on: true }; this.s.j.push(j); (this.chaves ??= {})[id] = k; }
      for (const [c, id] of this.conexoes) if (id === j.id) { this.conexoes.set(c, null); this.rede.corta?.(c); } j.on = true; delete j.desde; this.conexoes.set(de, j.id); this.rede.manda({ t: 'voce', id: j.id }, de); this.conta(); if (this.feitas[j.id]) this.rede.manda({ t: 'tr', s: this.feitas[j.id] }, de); return;
    }
    const id = this.conexoes.get(de), c = this.s.corrida; if (id == null) return;
    if (m.t === 'p' && c?.n === m.n && posicaoOk(m)) { const q = { t: 'p', i: id, n: m.n, k: m.k, v: m.v, f: Math.max(0, Math.min(1, +m.f || 0)) }; this.anda(q); for (const [d, i] of this.conexoes) if (i !== null && i !== id) this.rede.manda(q, d, true); }
    if (m.t === 'ev' && c?.n === m.n && eventoOk(m.e)) { const q = { t: 'ev', n: m.n, i: id, e: m.e }; this.chega(q); for (const [d, i] of this.conexoes) if (i !== null && i !== id) this.rede.manda(q, d, !!m.s); }
    if (m.t === 'r' && ruaOk(m)) { const q = { t: 'r', i: id, v: m.v, c: m.c }; this.poeRua(q); for (const [d, i] of this.conexoes) if (i !== null && i !== id) this.rede.manda(q, d, true); }
    if (m.t === 'rua') this.trataDesafio(id, m); if (m.t === 'tr') this.trataTroca(id, m);
    if (m.t === 'fim' && c?.n === m.n && c.ids.includes(id) && !c.res[id] && resultadoOk(c.modo, m)) this.recebe(id, m);
    if (m.t === 'zoa' && int(m.i, 0, ZOEIRAS.length - 1)) this.zoou(id, m.i); if (m.t === 'tchau') { this.tira(id); this.conexoes.set(de, null); this.conta(); }
  }
  saiu(de) { if (!this.dono) return; const id = this.conexoes.get(de), j = id != null && this.jogador(id); this.conexoes.delete(de); if (j) { j.on = false; j.desde = this.agora(); this.desfaz(id); this.conta(); } }
  tira(id) { this.desfaz(id); delete this.feitas[id]; { const r = this.s.rua; if (r?.fase === 'chama') { if (r.de === id) this.s.rua = null; else r.ids = r.ids.filter(i => i !== id); } } this.s.j = this.s.j.filter(j => j.id !== id); if (this.chaves) delete this.chaves[id]; }
  escolhe(x) { if (!this.dono || this.s.corrida) return; if (x.modo && PROVAS[x.modo]) this.s.modo = x.modo; if (x.m && Object.hasOwn(MODELOS, x.m)) this.s.m = x.m; if (x.prep !== undefined) this.s.prep = !!x.prep; this.conta(); }
  copa(i) { if (!this.dono || this.s.corrida) return; const [nome, l] = COPAS_SALA[i], todos = Object.keys(PROVAS).filter(k => !PROVAS[k].chapa); let lista = l; if (typeof l === 'number') { lista = []; while (lista.length < l) { const k = todos[Math.floor(this.sorte() * todos.length)]; if (!lista.includes(k)) lista.push(k); } } this.s.copa = { nome, lista, i: 0 }; for (const j of this.s.j) j.pontos = 0; this.s.placar = null; this.s.modo = lista[0]; this.conta(); }
  semCopa() { if (this.dono && !this.s.corrida) { this.s.copa = null; this.s.placar = null; this.conta(); } }
  comeca() {
    if (!this.dono || this.s.corrida || this.s.rua) return false; const s = this.s, ids = s.j.filter(j => j.on).map(j => j.id); if (ids.length < 2) return false; if (s.copa) { if (s.copa.i >= s.copa.lista.length) return false; s.modo = s.copa.lista[s.copa.i]; }
    s.n++; s.placar = null; s.corrida = { n: s.n, modo: s.modo, semente: 1 + Math.floor(this.sorte() * 9e6), m: s.m, prep: s.prep, ids, res: {} }; this.inicio = this.agora(); this.primeiro = 0; this.conta(); return true;
  }
  recebe(id, m) { const c = this.s.corrida; c.res[id] = m.fora ? { v: null, fora: true } : { v: c.modo === 'l' ? 0 : m.v, ...(c.modo === 'l' ? { l: [...m.l] } : {}) }; this.primeiro ||= this.agora(); this.fechaProva(); if (this.s.corrida) this.rede.manda({ t: 'res', n: c.n, i: id, r: c.modo === 'l' ? { v: 0 } : c.res[id] }); }
  fechaProva(forca) {
    const s = this.s, c = s.corrida; if (!c) return; if (!forca && c.ids.some(id => !c.res[id] && this.jogador(id)?.on)) return; let l = c.ids.filter(id => this.jogador(id)).map(id => ({ id, ...(c.res[id] || { v: null, fora: true }) })), lotes = null;
    if (c.modo === 'l') { const a = apuraLeilao(c.semente, l.map(r => r.fora ? null : r.l)); lotes = a.lotes.map(o => ({ ...o, dono: o.dono === null ? null : l[o.dono].id })); l = l.map((r, i) => ({ id: r.id, v: r.fora ? null : a.lucros[i], fora: r.fora })); }
    const ordem = classifica(c.modo, l), dv = s.rua?.n === c.n ? s.rua : null; if (!dv || !s.copa) for (const r of ordem) this.jogador(r.id).pontos += r.ganho; if (s.copa && !dv) s.copa.i++; s.placar = { n: c.n, modo: c.modo, ordem, lotes, fim: !dv && !!s.copa && s.copa.i >= s.copa.lista.length }; if (dv) this.paga(dv, ordem); s.corrida = null; this.conta();
  }

  /* ---- desafios com aposta (o dono cuida da mesa) ---- */
  /** a: chama { tipo, aposta, c }, topa { n, c }, nao, sai, larga { n }, chega { n, v | fora }. */
  desafio(m) { const q = { t: 'rua', ...m }; if (this.dono) this.trataDesafio(0, q); else this.rede.manda(q); }
  trataDesafio(id, m) {
    const s = this.s, r = s.rua; if (!this.jogador(id)?.on) return;
    if (m.a === 'chama') { if (r || s.corrida || !desafioOk(m)) return; s.rua = { n: ++s.n, tipo: m.tipo, aposta: m.aposta, de: id, fase: 'chama', ids: [id], nao: [], semente: 1, car: { [id]: m.c }, res: {} }; this.ruaAte = this.agora() + CHAMADA; this.conta(); return; }
    if (!r || r.n !== m.n) return; const dentro = r.ids.includes(id);
    if (r.fase === 'chama') {
      if (m.a === 'topa' && !dentro && cartaoOk(m.c)) { r.ids.push(id); r.nao = r.nao.filter(i => i !== id); r.car[id] = m.c; } else if (m.a === 'nao' && !dentro) { if (!r.nao.includes(id)) r.nao.push(id); } else if (m.a === 'sai' && dentro) { if (id === r.de) s.rua = null; else { r.ids = r.ids.filter(i => i !== id); r.nao.push(id); } } else if (m.a === 'larga' && id === r.de) { this.largaDesafio(); return; } else return;
      if (s.rua && s.j.every(j => !j.on || r.ids.includes(j.id) || r.nao.includes(j.id))) this.ruaAte = Math.min(this.ruaAte, this.agora() + 1500); this.conta(); return;
    }
    if (m.a === 'chega' && dentro && RUAS[r.tipo] && !r.res[id] && (m.fora === true || int(m.v, 0, 1e6))) { r.res[id] = m.fora ? { v: null, fora: true } : { v: m.v, fora: false }; if (!m.fora) this.ruaPrimeiro ||= this.agora(); this.fechaDesafio(); if (s.rua) this.conta(); }
  }
  largaDesafio() {
    const s = this.s, r = s.rua; r.ids = r.ids.filter(i => this.jogador(i)?.on); if (r.ids.length < 2) { s.rua = null; this.conta(); return; }
    Object.assign(r, { fase: 'corre', semente: 1 + Math.floor(this.sorte() * 9e6) }); this.ruaInicio = this.agora(); this.ruaPrimeiro = 0; if (PROVAS[r.tipo]) { s.placar = null; s.corrida = { n: r.n, modo: r.tipo, semente: r.semente, m: s.m, prep: s.prep, ids: [...r.ids], res: {}, seu: true }; this.inicio = this.agora(); this.primeiro = 0; } this.conta();
  }
  fechaDesafio(forca) { const s = this.s, r = s.rua; if (!r || r.fase !== 'corre' || PROVAS[r.tipo] || !forca && r.ids.some(i => !r.res[i] && this.jogador(i)?.on)) return; const ordem = classifica(r.tipo, r.ids.map(id => ({ id, ...(r.res[id] || { v: null, fora: true }) }))); if (!s.copa) for (const q of ordem) { const j = this.jogador(q.id); if (j) j.pontos += q.ganho; } this.paga(r, ordem); this.conta(); }
  paga(r, ordem) { this.s.pagos = [...this.s.pagos, { n: r.n, tipo: r.tipo, aposta: r.aposta, n2: r.ids.length, ordem, premio: reparte(r.aposta, r.ids, ordem) }].slice(-3); this.s.rua = null; }

  /* ---- troca entre dois (o dono é o cartório) ---- */
  /** a: chama { com }, aceita, oferta { o }, ok { rev }, fecha. */
  negocia(m) { const q = { t: 'tr', ...m }; if (this.dono) this.trataTroca(0, q); else this.rede.manda(q); }
  trataTroca(id, m) {
    const t = this.trocas.get(id); if (!this.jogador(id)?.on) return;
    if (m.a === 'chama') { const com = m.com; if (t || !int(com, 0, MAX - 1) || com === id || !this.jogador(com)?.on) return; if (this.trocas.has(com)) { this.enviaTroca({ id: ++this.nt, a: id, b: com, fase: 'ocupado', of: [{ c: [], d: 0 }, { c: [], d: 0 }], ok: [false, false], rev: 0 }, [id]); return; } const n = { id: ++this.nt, a: id, b: com, fase: 'convite', of: [{ c: [], d: 0 }, { c: [], d: 0 }], ok: [false, false], rev: 0, ate: this.agora() + 30000 }; this.trocas.set(id, n); this.trocas.set(com, n); this.enviaTroca(n); return; }
    if (!t || t.id !== m.id) return; const q = t.a === id ? 0 : 1;
    if (m.a === 'fecha') { this.desfaz(id); return; } if (m.a === 'aceita' && t.fase === 'convite' && q) { t.fase = 'aberta'; this.enviaTroca(t); } if (t.fase !== 'aberta') return;
    if (m.a === 'oferta') { const o = limpaOferta(m.o); if (!o) return; t.of[q] = o; t.ok = [false, false]; t.rev++; this.enviaTroca(t); }
    if (m.a === 'ok' && m.rev === t.rev) { t.ok[q] = true; if (t.ok[0] && t.ok[1]) { t.fase = 'feita'; this.trocas.delete(t.a); this.trocas.delete(t.b); this.feitas[t.a] = this.feitas[t.b] = t; } this.enviaTroca(t); }
  }
  desfaz(id) { const t = this.trocas.get(id); if (!t) return; t.fase = 'fim'; this.trocas.delete(t.a); this.trocas.delete(t.b); this.enviaTroca(t); }
  enviaTroca(t, so = [t.a, t.b]) { const c = { ...JSON.parse(JSON.stringify(t)), ate: undefined }; for (const id of so) if (id === this.eu) this.troca = c; for (const [d, i] of this.conexoes) if (so.includes(i) && i !== null) this.rede.manda({ t: 'tr', s: c }, d); }

  /* ---- convidado ---- */
  doDono(m) {
    if (m.t === 'voce' && int(m.id, 1, MAX - 1)) { this.eu = m.id; this.conectado = true; } if (m.t === 'nao') { this.erro = m.e === 'cheia' ? 'cheia' : 'versao'; this.rede.fecha(); }
    if (m.t === 'r' && int(m.i, 0, MAX - 1) && m.i !== this.eu && ruaOk(m)) this.poeRua(m); if (m.t === 'tr') { const q = arrumaTroca(m.s); if (q && (q.a === this.eu || q.b === this.eu)) this.troca = q; }
    if (m.t === 'sala') { const s = arruma(m.s); if (s) { this.s = s; this.confere(); } } if (m.t === 'p' && this.s.corrida?.n === m.n && posicaoOk(m)) this.anda(m); if (m.t === 'ev' && this.s.corrida?.n === m.n && int(m.i, 0, MAX - 1) && eventoOk(m.e)) this.chega(m); if (m.t === 'res' && this.s.corrida?.n === m.n && this.s.corrida.ids.includes(m.i) && m.r) this.s.corrida.res[m.i] = { v: Number.isFinite(m.r.v) ? m.r.v : null, fora: !!m.r.fora }; if (m.t === 'zoa' && int(m.i, 0, ZOEIRAS.length - 1) && this.jogador(m.de)) this.zoando[m.de] = { i: m.i, t: this.agora() };
  }

  /* ---- no Postinho ---- */
  /** Onde estou na cidade. v: [x, z, ângulo, velocidade]. c: 'modelo|cor|preparado|cv'. */
  rua(v, c) { const m = { t: 'r', v: v.map(q => Math.round(q * 1000) / 1000), c }; if (this.dono) { m.i = 0; for (const [d, i] of this.conexoes) if (i !== null) this.rede.manda(m, d, true); } else this.rede.manda(m, undefined, true); }
  poeRua(m) { const velho = this.ruas[m.i], carro = velho?.c === m.c ? velho.carro : carroDoCartao(m.c); this.ruas[m.i] = Object.assign(velho || {}, { v: m.v, c: m.c, carro, cv: cvDoCartao(m.c), t: this.agora() }); }
  /** A hora da cidade é a do dono: todos veem dia ou noite juntos. */
  poeHora(h) { if (this.dono && this.s.hora !== h && int(h, 0, 3)) { this.s.hora = h; this.conta(); } }

  /* ---- todos ---- */
  /** Prova nova: limpa as gravações da anterior. */
  confere() { const c = this.s.corrida; if (c && this.preparada !== c.n) { this.preparada = c.n; this.trilhos = Object.fromEntries(c.ids.map(i => [i, new Trilho(true)])); this.faltam = {}; this.lances = []; } }
  /** Lances ao vivo da prova: guarda até a cena vir buscar. */
  chega(m) { (this.lances ??= []).push({ i: m.i, e: m.e }); if (this.lances.length > 600) this.lances.splice(0, 200); }
  /** Manda um lance para todos. solto: pode se perder, só o último interessa (posição de robô). */
  lance(e, solto) { const c = this.s.corrida; if (!c || !eventoOk(e)) return; if (this.dono) { const q = { t: 'ev', n: c.n, i: 0, e }; for (const [d, i] of this.conexoes) if (i !== null) this.rede.manda(q, d, !!solto); } else this.rede.manda({ t: 'ev', n: c.n, e, s: solto ? 1 : 0 }, undefined, !!solto); }
  /** Entrega os lances que chegaram e esvazia a fila. */
  lancesNovos() { const l = this.lances || []; this.lances = []; return l; }
  anda(m) { const t = this.trilhos[m.i]; if (t) { t.poe(m.k, m.v); this.faltam[m.i] = Number.isFinite(m.f) ? m.f : 0; } }
  /** Os outros jogadores da prova, do jeito que as cenas pedem. O resultado é lido na hora, porque chega no meio da prova. */
  outros() { const c = this.s.corrida, sala = this, car = this.s.rua?.n === c.n ? this.s.rua.car : {}; return c.ids.filter(i => i !== this.eu).map(i => { const j = this.jogador(i) || { nome: '?', cor: 'branco' }; return { id: i, nome: j.nome, cor: j.cor, carro: c.seu && car[i] ? carroDoCartao(car[i]) : null, trilho: this.trilhos[i], get fim() { return sala.s.corrida?.n === c.n ? sala.s.corrida.res[i] || null : null; } }; }); }
  posicao(k, v, f) { const c = this.s.corrida; if (!c) return; const v2 = v.map(q => Math.round(q * 1000) / 1000); this.faltam[this.eu] = f; const m = { t: 'p', n: c.n, k, v: v2, f: Math.round(f * 1000) / 1000 }; if (this.dono) { m.i = 0; for (const [d, i] of this.conexoes) if (i !== null) this.rede.manda(m, d, true); } else this.rede.manda(m, undefined, true); }
  resultado(n, r) { const c = this.s.corrida; if (c?.n !== n || c.res[this.eu]) return; const m = r.fora ? { fora: true } : c.modo === 'l' ? { l: r.l } : { v: r.v }; this.entregue = { t: 'fim', n, ...m }; if (this.dono) this.recebe(0, m); else this.rede.manda(this.entregue); }
  zoa() { const agora = this.agora(); if (agora - this.foi < 900) return; this.foi = agora; let i; do i = Math.floor(this.sorte() * ZOEIRAS.length); while (i === this.ultimaZoeira); this.ultimaZoeira = i; if (this.dono) this.zoou(0, i); else this.rede.manda({ t: 'zoa', i }); }
  zoou(id, i) { const z = this.zoando[id], agora = this.agora(); if (z && agora - z.t < 600) return; this.zoando[id] = { i, t: agora }; this.rede.manda({ t: 'zoa', de: id, i }); }
  /** Chamado algumas vezes por segundo, mesmo com a tela parada: prazos, volta de quem caiu e nova tentativa. */
  tique() {
    const agora = this.agora(), dormiu = agora - this.ultimoTique > 5000; this.ultimoTique = agora; if (this.fechada || this.erro) return;
    if (!this.dono) { if (this.tentaEm && agora >= this.tentaEm) { this.tentaEm = 0; this.rede.fecha(); this.abre(); } if (this.entregue && this.conectado && this.s.corrida?.n === this.entregue.n && !this.s.corrida.res[this.eu] && agora - (this.reenvio || 0) > 3000) { this.reenvio = agora; this.rede.manda(this.entregue); } return; }
    if (dormiu) for (const j of this.s.j) if (j.desde) j.desde = agora; const some = this.s.j.filter(j => !j.on && agora - j.desde > VOLTA); if (some.length) { for (const j of some) this.tira(j.id); this.conta(); }
    { const r = this.s.rua; if (r?.fase === 'chama' && agora >= this.ruaAte) this.largaDesafio(); else if (r && !PROVAS[r.tipo] && (this.ruaPrimeiro && agora - this.ruaPrimeiro > 45000 || agora - this.ruaInicio > 180000)) this.fechaDesafio(true); else if (r?.fase === 'corre') this.fechaDesafio(); for (const t of this.trocas.values()) if (t.fase === 'convite' && agora > t.ate) this.desfaz(t.a); }
    const c = this.s.corrida; if (c) { const espera = (PROVAS[c.modo].espera ?? 45) * 1000; if (this.primeiro && agora - this.primeiro > espera || agora - this.inicio > 420000) this.fechaProva(true); else if (c.ids.every(id => c.res[id] || !this.jogador(id)?.on)) this.fechaProva(); }
  }
  /** Segundos que faltam para a prova fechar sem quem não chegou. Só o dono sabe ao certo. */
  sai() { if (this.fechada) return; this.fechada = true; if (!this.dono) try { this.rede.manda({ t: 'tchau' }); } catch { /* já caiu */ } setTimeout(() => this.rede.fecha(), 150); }
}
/** Refaz o estado recebido só com o que o jogo conhece. Devolve null se não der para confiar. */
export function arruma(s) {
  if (!s || s.p !== PROTOCOLO || !Array.isArray(s.j) || s.j.length > MAX || !PROVAS[s.modo] || !Object.hasOwn(MODELOS, s.m)) return null; const id = v => int(v, 0, MAX - 1), num = v => Number.isFinite(v) ? v : null, res = r => ({ v: num(r?.v), fora: !!r?.fora });
  const j = s.j.filter(q => id(q?.id)).map(q => ({ id: q.id, nome: limpaNome(q.nome), cor: CORES_SALA.includes(q.cor) ? q.cor : 'branco', pontos: int(q.pontos, 0, 1e5) ? q.pontos : 0, on: !!q.on })), c = s.corrida, p = s.placar, k = s.copa; let corrida = null, placar = null, copa = null, rua = null; const resDe = o => Object.fromEntries(Object.entries(o || {}).filter(([i]) => id(+i)).map(([i, r]) => [i, res(r)])), ordemDe = l => l.slice(0, MAX).filter(r => id(r?.id)).map(r => ({ id: r.id, ...res(r), pos: int(r.pos, 1, MAX) ? r.pos : MAX, ganho: int(r.ganho, 0, 20) ? r.ganho : 0 })), r = s.rua;
  if (r && typeof r.tipo === 'string' && provaDe(r.tipo) && int(r.n, 1, 1e6) && int(r.aposta, 0, TETO_APOSTA) && id(r.de) && Array.isArray(r.ids) && r.ids.every(id) && int(r.semente, 1, 1e8)) rua = { n: r.n, tipo: r.tipo, aposta: r.aposta, de: r.de, fase: r.fase === 'corre' ? 'corre' : 'chama', ids: r.ids.slice(0, MAX), nao: Array.isArray(r.nao) ? r.nao.filter(id) : [], semente: r.semente, car: Object.fromEntries(Object.entries(r.car || {}).filter(([i, c]) => id(+i) && cartaoOk(c))), res: resDe(r.res) };
  const pagos = (Array.isArray(s.pagos) ? s.pagos : []).slice(-3).filter(p => p && typeof p.tipo === 'string' && provaDe(p.tipo) && int(p.n, 1, 1e6) && int(p.aposta, 0, TETO_APOSTA) && int(p.n2, 1, MAX) && Array.isArray(p.ordem)).map(p => ({ n: p.n, tipo: p.tipo, aposta: p.aposta, n2: p.n2, ordem: ordemDe(p.ordem), premio: Object.fromEntries(Object.entries(p.premio || {}).filter(([i, v]) => id(+i) && int(v, 0, p.aposta * p.n2))) }));
  if (c) { if (!PROVAS[c.modo] || !Object.hasOwn(MODELOS, c.m) || !int(c.semente, 1, 1e8) || !int(c.n, 1, 1e6) || !Array.isArray(c.ids) || !c.ids.every(id)) return null; corrida = { n: c.n, modo: c.modo, semente: c.semente, m: c.m, prep: !!c.prep, ids: c.ids.slice(0, MAX), seu: !!c.seu, res: resDe(c.res) }; }
  if (p) { if (!PROVAS[p.modo] || !Array.isArray(p.ordem)) return null; placar = { n: p.n, modo: p.modo, fim: !!p.fim, ordem: ordemDe(p.ordem), lotes: Array.isArray(p.lotes) ? p.lotes.slice(0, 5).filter(o => o && Object.hasOwn(MODELOS, o.m)).map(o => ({ m: o.m, dono: id(o.dono) ? o.dono : null, lance: num(o.lance) || 0, valor: num(o.valor) || 0 })) : null }; }
  if (k && Array.isArray(k.lista) && k.lista.length < 9 && k.lista.every(q => PROVAS[q]) && int(k.i, 0, 9)) copa = { nome: COPAS_SALA.some(q => q[0] === k.nome) ? k.nome : 'Copa', lista: [...k.lista], i: k.i };
  return { p: PROTOCOLO, j, modo: s.modo, m: s.m, prep: !!s.prep, copa, corrida, placar, rua, pagos, hora: int(s.hora, 0, 3) ? s.hora : 1, n: int(s.n, 0, 1e6) ? s.n : 0 };
}
function arrumaTroca(t) { if (!t || !int(t.id, 1, 1e6) || !int(t.a, 0, MAX - 1) || !int(t.b, 0, MAX - 1) || !['convite', 'aberta', 'feita', 'fim', 'ocupado'].includes(t.fase) || !Array.isArray(t.of) || !int(t.rev, 0, 1e6)) return null; const of = [limpaOferta(t.of[0]), limpaOferta(t.of[1])]; return of.includes(null) ? null : { id: t.id, a: t.a, b: t.b, fase: t.fase, of, ok: [!!t.ok?.[0], !!t.ok?.[1]], rev: t.rev }; }
/** Rede de mentira para os testes: todos no mesmo programa. */
export function redeDeTeste() { let ao0 = null, n = 0; const l = new Map(), vai = f => queueMicrotask(f), copia = m => JSON.parse(JSON.stringify(m)); return { l, abre: ao => { ao0 = ao; vai(() => ao.pronto()); return { manda(m, para) { const c = copia(m); for (const [d, a] of l) if (para === undefined || d === para) vai(() => l.has(d) && a.msg('dono', c)); }, corta(d) { l.delete(d); }, fecha() { for (const a of l.values()) vai(() => a.erro('caiu')); l.clear(); } }; }, entra: ao => { const id = 'c' + ++n; l.set(id, ao); vai(() => { ao0.entrou(id); ao.entrou('dono'); }); return { id, manda(m) { const c = copia(m); vai(() => l.has(id) && ao0.msg(id, c)); }, fecha() { if (l.delete(id)) vai(() => ao0.saiu(id)); } }; } }; }
