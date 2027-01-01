// Desafio entre amigos por código: guarda a prova, o carro e a gravação da corrida em um texto curto.
// Não usa servidor. Tudo o que vem num código é conferido antes de entrar no jogo.
import { MODELOS, PECAS, CORES } from './regras.js';
import { MOTORES, CAMBIOS, TRACOES } from './swap.js';
import { PROVAS, Trilho } from './turma.js';
const A = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_', L = [...A], kPec = Object.keys(PECAS).filter(k => !PECAS[k].tuning), kMot = Object.keys(MOTORES), kCam = Object.keys(CAMBIOS), kTra = Object.keys(TRACOES);
const vale = m => Object.hasOwn(PROVAS, m) && PROVAS[m].codigo, temFita = m => PROVAS[m].tipo === 'tempo', PASSO = m => m === 'a' ? 20 : 60;
const num = (v, n) => { let s = ''; v = Math.max(0, Math.min(64 ** n - 1, Math.round(v))); while (n--) { s = L[v % 64] + s; v = Math.floor(v / 64); } return s; }, le = s => [...s].reduce((t, c) => t * 64 + A.indexOf(c), 0);
const soma = s => { let h = 7; for (const c of s) h = (h * 33 + c.charCodeAt(0)) % 4096; return num(h, 2); };
export const limpaNome = n => String(n || '').normalize('NFD').replace(/[^A-Za-z0-9 ]/g, '').trim().slice(0, 10) || 'Anonimo';
/** fita da arrancada: metros a cada 20 passos. Nas outras corridas: [z, x] a cada 60 passos. Provas de nota só levam a nota. */
const grava = (m, f) => { let a = 0; return f.map(q => { if (m === 'a') { const v = Math.max(0, Math.min(63, Math.round((q - a) / .75))); a += v * .75; return num(v, 1); } const v = Math.max(0, Math.min(4095, Math.round((q[0] - a) / 8))); a += v * 8; return num(v, 2) + num((q[1] + 1.2) / 2.4 * 63, 1); }).join(''); };
const toca = (m, s) => { let a = 0; const f = []; if (m === 'a') for (const c of s) f.push(a += le(c) * .75); else for (let i = 0; i + 2 < s.length; i += 3) f.push([a += le(s.slice(i, i + 2)) * 8, le(s[i + 2]) / 63 * 2.4 - 1.2]); return f; };
const fitaDe = (m, t, fim) => { const f = [], p = PASSO(m); if (!temFita(m)) return f; for (let k = 0; k <= fim + p || f.length < 6; k += p) { const q = t.cru(k) || [0, 0]; f.push(m === 'a' ? q[0] : [q[0], q[1]]); } return f; };
const trilhoDe = (m, f) => { const t = new Trilho(); f.forEach((q, i) => t.poe(i * PASSO(m), m === 'a' ? [q] : q)); return t; };
/** d: { modo, semente, carro, nome, tempo (passos, ou a nota), trilho }. */
export function codifica(d) {
  const c = d.carro, w = c.swap || {}, i = (l, v) => num(l.indexOf(v) + 1, 1), bits = kPec.reduce((t, p, k) => t + (c.pecas.includes(p) ? 2 ** k : 0), 0);
  const t = ['RR1', d.modo, num(d.semente, 4), c.m, i(CORES, c.cor) + i(kMot, w.motor) + i(kCam, w.cambio) + i(kTra, w.tracao) + num(bits, 3), limpaNome(d.nome).replace(/ /g, '+'), num(d.tempo, 3), grava(d.modo, fitaDe(d.modo, d.trilho, d.tempo))].join('.'); return t + '.' + soma(t);
}
/** Devolve o desafio, ou null se o código estiver errado ou adulterado. */
export function decodifica(txt) {
  const s = String(txt || '').replace(/\s/g, ''), p = s.split('.'); if (s.length > 1200 || p.length !== 9 || p[0] !== 'RR1' || !vale(p[1]) || soma(p.slice(0, 8).join('.')) !== p[8]) return null;
  const [, modo, sem, m, k, nome, tempo, fita] = p; if (!Object.hasOwn(MODELOS, m) || k.length !== 7 || [sem, k, tempo, fita].some(q => /[^0-9A-Za-z_-]/.test(q))) return null;
  const v = (l, j) => l[le(k[j]) - 1], bits = le(k.slice(4)), swap = {}; if (v(kMot, 1)) swap.motor = v(kMot, 1); if (v(kCam, 2)) swap.cambio = v(kCam, 2); if (v(kTra, 3)) swap.tracao = v(kTra, 3);
  const f = temFita(modo) ? toca(modo, fita) : [], T = le(tempo); if (temFita(modo) ? f.length < 5 || T < 200 || T > 20000 : fita || !tempo) return null;
  return { modo, semente: le(sem), carro: { m, cor: v(CORES, 0) ?? null, pecas: kPec.filter((_, j) => Math.floor(bits / 2 ** j) % 2), swap, defeitos: [], sabe: [] }, nome: limpaNome(nome.replace(/\+/g, ' ')), tempo: T, trilho: trilhoDe(modo, f) };
}
