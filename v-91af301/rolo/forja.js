// A forja: esculpe carros e pessoas num processo à parte, para o jogo não engasgar quando aparece um modelo novo.
import { esculpe } from './carros3d.js';
import { esculpePessoa } from './gente3d.js';
import { empacota } from '../motor/cel.js';

/** Faz o pedido e devolve { info, pacote }, pronto para a placa de vídeo. p: { c, preparado, longe } para carro, { quem, sentado } para gente. */
export function forja(p) {
  if (p.c) { const { malha, ...info } = esculpe(p.c, p.preparado, { longe: p.longe }); return { info, pacote: empacota(malha) }; }
  return { info: {}, pacote: empacota(esculpePessoa(p.quem, { sentado: p.sentado })) };
}
// só responde mensagens quando está rodando como processo à parte
if (typeof WorkerGlobalScope !== 'undefined' && self instanceof WorkerGlobalScope) self.onmessage = ({ data: { id, p } }) => { const r = forja(p); self.postMessage({ id, ...r }, [r.pacote.b]); };
