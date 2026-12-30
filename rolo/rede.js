// Liga os aparelhos direto um no outro (WebRTC), em estrela: todos falam com o dono da sala, que repassa.
// Um servidor público de apresentação (PeerJS) só serve para um achar o outro pelo código; a partida não passa por ele.
const PREFIXO = 'reidorolo1-', ICE = { iceServers: [{ urls: ['stun:stun.cloudflare.com:3478', 'stun:global.stun.twilio.com:3478'] }] }; // para redes fechadas falta um servidor de desvio (TURN) próprio: entra aqui
const LETRAS = 'ABCDEFGHJKLMNPQRSTUVWXYZ', sorte = n => [...crypto.getRandomValues(new Uint32Array(n))];
export const novoCodigo = () => sorte(5).map(v => LETRAS[v % 24]).join('');
export const limpaCodigo = t => { const m = String(t || '').toUpperCase().match(/SALA=([A-Z]{5})(?![A-Z])/), s = m ? m[1] : String(t || '').toUpperCase().replace(/[^A-Z]/g, ''); return /^[A-HJ-NP-Z]{5}$/.test(s) ? s : null; };
const servidor = () => globalThis.ROLO_SERVIDOR || 'wss://0.peerjs.com/peerjs', LIMITE = 16384;

/** Conversa com o servidor de apresentação. Se cair, volta sozinho com o mesmo nome. */
class Porteiro {
  constructor(id, ao) { this.id = id; this.ao = ao; this.token = sorte(2).map(v => v.toString(36)).join(''); this.vivo = true; this.liga(); this.volta = () => { if (!document.hidden) this.liga(); }; document.addEventListener('visibilitychange', this.volta); addEventListener('online', this.volta); }
  liga() {
    if (!this.vivo || this.ws && this.ws.readyState < 2) return; let abriu = false; const ws = this.ws = new WebSocket(`${servidor()}?key=peerjs&id=${encodeURIComponent(this.id)}&token=${this.token}&version=1.5.5`);
    ws.onmessage = e => { let m; try { m = JSON.parse(e.data); } catch { return; } if (m.type === 'OPEN') { abriu = true; this.abriu = true; this.ao.pronto?.(); } else if (m.type === 'ID-TAKEN') { this.fecha(); this.ao.erro?.('ocupado'); } else if (m.type === 'ERROR') { this.fecha(); this.ao.erro?.('servidor'); } else this.ao.msg?.(m); };
    clearInterval(this.bate); this.bate = setInterval(() => { if (ws.readyState === 1) ws.send('{"type":"HEARTBEAT"}'); }, 5000);
    ws.onclose = () => { clearInterval(this.bate); if (!this.vivo) return; if (!abriu && !this.abriu) { this.fecha(); this.ao.erro?.('servidor'); } else setTimeout(() => this.liga(), 2500); };
  }
  manda(dst, type, payload) { if (this.ws?.readyState === 1) this.ws.send(JSON.stringify({ type, payload, dst })); }
  fecha() { this.vivo = false; clearInterval(this.bate); document.removeEventListener('visibilitychange', this.volta); removeEventListener('online', this.volta); try { this.ws.close(); } catch { /* já fechado */ } }
}
/** Uma ligação: canal firme para o que não pode sumir e canal solto para as posições, em que só a última interessa. */
class Ligacao {
  constructor(porteiro, outro, cid, ao) {
    Object.assign(this, { porteiro, outro, cid, ao, viva: true, fila: [], meus: {}, dele: {}, passo: 'inicio' }); const pc = this.pc = new RTCPeerConnection(ICE);
    this.firme = pc.createDataChannel('f', { negotiated: true, id: 0 }); this.solto = pc.createDataChannel('s', { negotiated: true, id: 1, ordered: false, maxRetransmits: 0 });
    for (const c of [this.firme, this.solto]) c.onmessage = e => { if (typeof e.data !== 'string' || e.data.length > LIMITE) return; let m; try { m = JSON.parse(e.data); } catch { return; } if (m && typeof m === 'object') ao.msg(this, m); };
    this.firme.onopen = () => ao.abriu(this); this.firme.onclose = () => this.fecha(); pc.onicecandidate = e => { if (e.candidate?.candidate) this.anota(this.meus, e.candidate.candidate); if (e.candidate) porteiro.manda(outro, 'CANDIDATE', { candidate: e.candidate.toJSON(), type: 'data', connectionId: cid }); };
    pc.onconnectionstatechange = () => { if (pc.connectionState === 'failed' || pc.connectionState === 'closed') this.fecha(); };
  }
  anota(o, c) { const t = / typ (\w)/.exec(c || '')?.[1]; if (t) o[t] = (o[t] || 0) + 1; }
  /** Onde a ligação parou, em poucas letras: passo, estado, caminhos daqui e de lá (h: rede local, s: internet, r: desvio). */
  get laudo() { const j = o => Object.entries(o).map(([k, v]) => k + v).join('') || '0'; return `${this.passo} ${this.pc.iceConnectionState} ${j(this.meus)} ${j(this.dele)}`; }
  /** O servidor público só repassa a chamada se ela vier com todos estes campos. */
  sdp() { const d = this.pc.localDescription; return { sdp: { type: d.type, sdp: d.sdp }, type: 'data', connectionId: this.cid, ...(d.type === 'offer' ? { label: this.cid, reliable: true, serialization: 'json' } : {}) }; }
  /** Espera os caminhos aparecerem, para irem junto na chamada: menos recados pelo servidor. */
  junta() { const pc = this.pc; return new Promise(ok => { const fim = () => { clearTimeout(t); pc.removeEventListener('icegatheringstatechange', ve); ok(); }, ve = () => { if (pc.iceGatheringState === 'complete') fim(); }, t = setTimeout(fim, 1500); pc.addEventListener('icegatheringstatechange', ve); ve(); }); }
  async oferece() { await this.pc.setLocalDescription(await this.pc.createOffer()); await this.junta(); this.porteiro.manda(this.outro, 'OFFER', this.sdp()); this.passo = 'chamou'; }
  async responde(sdp) { await this.pc.setRemoteDescription(sdp); await this.solta(); await this.pc.setLocalDescription(await this.pc.createAnswer()); await this.junta(); this.porteiro.manda(this.outro, 'ANSWER', this.sdp()); }
  async aceita(sdp) { this.passo = 'atendeu'; await this.pc.setRemoteDescription(sdp); await this.solta(); }
  async candidato(c, novo = true) { if (novo) this.anota(this.dele, c.candidate); if (!this.pc.remoteDescription) { if (this.fila.length < 60) this.fila.push(c); return; } try { await this.pc.addIceCandidate(c); } catch { /* caminho que não serve */ } }
  async solta() { for (const c of this.fila.splice(0)) await this.candidato(c, false); }
  manda(m, solto) { const c = solto ? this.solto : this.firme; if (c.readyState !== 'open' || solto && c.bufferedAmount > 4096) return; c.send(JSON.stringify(m)); }
  fecha() { if (!this.viva) return; this.viva = false; try { this.pc.close(); } catch { /* já fechado */ } this.ao.fechou(this); }
}

/** ao: { pronto(), msg(de, m), entrou(de), saiu(de), erro(motivo) }. Erros: 'servidor' (sem apresentação), 'ocupado', 'naoexiste', 'caiu'. */
export function abreRede(codigo, ao) {
  const l = new Map(), eventos = { msg: (c, m) => ao.msg(c.outro, m), abriu: c => ao.entrou(c.outro), fechou: c => { if (l.get(c.outro) === c) { l.delete(c.outro); ao.saiu(c.outro); } } };
  const p = new Porteiro(PREFIXO + codigo, { pronto: () => ao.pronto(), erro: e => ao.erro(e), msg(m) {
    const de = String(m.src || ''), q = m.payload || {}; if (m.type === 'OFFER' && q.sdp) { const velho = l.get(de); if (velho) { velho.viva = false; velho.pc.close(); l.delete(de); } if (l.size > 9) return; const c = new Ligacao(p, de, q.connectionId, eventos); l.set(de, c); c.responde(q.sdp).catch(() => c.fecha()); }
    if (m.type === 'CANDIDATE' && q.candidate) l.get(de)?.candidato(q.candidate);
  } });
  return { dono: true, manda(m, para, solto) { if (para !== undefined) l.get(para)?.manda(m, solto); else for (const c of l.values()) c.manda(m, solto); }, corta(de) { l.get(de)?.fecha(); }, fecha() { p.fecha(); for (const c of [...l.values()]) c.fecha(); } };
}
export function entraRede(codigo, ao) {
  const alvo = PREFIXO + codigo; let c = null, fim = false, foi = false, p; const erro = e => { if (fim) return; fim = true; clearTimeout(prazo); p?.fecha(); const laudo = c ? c.laudo : p?.abriu ? 'sem oferta' : 'porta fechada'; c?.fecha(); ao.erro(e, laudo); }, prazo = setTimeout(() => erro('demorou'), 25000);
  p = new Porteiro('rolo-' + sorte(3).map(v => v.toString(36)).join(''), { erro, pronto() {
    if (c) return; c = new Ligacao(p, alvo, 'dc_' + sorte(2).map(v => v.toString(36)).join(''), { msg: (_, m) => ao.msg('dono', m), abriu() { foi = true; clearTimeout(prazo); setTimeout(() => p.fecha(), 4000); ao.entrou('dono'); }, fechou() { if (foi) erro('caiu'); } }); c.oferece().catch(() => erro('servidor'));
  }, msg(m) { const q = m.payload || {}; if (m.src !== alvo) return; if (m.type === 'ANSWER' && q.sdp) c.aceita(q.sdp).catch(() => erro('servidor')); if (m.type === 'CANDIDATE' && q.candidate) c.candidato(q.candidate); if (m.type === 'EXPIRE' && !foi) erro('naoexiste'); } });
  return { dono: false, manda(m, _, solto) { c?.manda(m, solto); }, fecha() { fim = true; clearTimeout(prazo); p.fecha(); c?.fecha(); } };
}
