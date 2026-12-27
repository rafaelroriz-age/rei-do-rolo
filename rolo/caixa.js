// Caixa de texto por cima do jogo: o canvas não abre o teclado do celular nem deixa colar.
const cria = (tag, css, txt) => { const e = document.createElement(tag); e.style.cssText = css; if (txt) e.textContent = txt; return e; };
const BT = 'font:600 16px Figtree,system-ui,sans-serif;padding:12px 16px;border:0;border-radius:8px;min-height:44px;flex:1;';
/** modo 'pede': pergunta um texto. modo 'mostra': exibe um texto para copiar. ok(valor) ao confirmar. */
export function caixa({ titulo, valor = '', modo = 'pede', max = 1200, ok }) {
  if (typeof document === 'undefined') return false; document.getElementById('caixa-texto')?.remove();
  const f = cria('div', 'position:fixed;inset:0;background:#0b0a1acc;display:grid;place-items:center;z-index:9;padding:16px'), b = cria('div', 'background:#1d1a3a;color:#fff3c2;border:2px solid #4b4a9b;border-radius:10px;padding:16px;width:min(420px,100%);display:grid;gap:12px;font:16px/1.4 Figtree,system-ui,sans-serif'); f.id = 'caixa-texto'; f.setAttribute('role', 'dialog'); f.setAttribute('aria-label', titulo);
  const longo = max > 40, i = cria(longo ? 'textarea' : 'input', 'font:16px ui-monospace,monospace;padding:10px;border-radius:8px;border:1px solid #6b6bd0;background:#0b0a1a;color:#fff;width:100%;resize:none;word-break:break-all'); i.maxLength = max; i.value = valor; i.setAttribute('aria-label', titulo); if (longo) i.rows = 5; if (modo === 'mostra') i.readOnly = true;
  const l = cria('div', 'display:flex;gap:8px'), n = cria('button', BT + 'background:#4b4a9b;color:#fff', modo === 'mostra' ? 'Fechar' : 'Cancelar'), s = cria('button', BT + 'background:#2f8f57;color:#fff', modo === 'mostra' ? 'Copiar' : 'Pronto'), fecha = () => f.remove();
  for (const ev of ['keydown', 'keyup', 'pointerdown', 'pointerup', 'touchstart', 'touchend']) f.addEventListener(ev, e => e.stopPropagation()); n.onclick = fecha;
  s.onclick = async () => { if (modo === 'mostra') { i.select(); try { await navigator.clipboard.writeText(i.value); s.textContent = 'Copiado!'; } catch { s.textContent = document.execCommand?.('copy') ? 'Copiado!' : 'Segure e copie'; } return; } const v = i.value; fecha(); ok?.(v); };
  i.addEventListener('keydown', e => { if (e.key === 'Escape') fecha(); if (e.key === 'Enter' && modo !== 'mostra') { e.preventDefault(); s.click(); } }); l.append(n, s); b.append(cria('div', 'font-weight:600', titulo), i, l); f.append(b); document.body.append(f); i.focus(); if (valor) i.select(); return true;
}
