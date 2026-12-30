// Quem pede corrida no aplicativo: jeito, falas e conversas. É só editar as listas.
import { fala as falaDe } from './memes.js';
/** gosto: como o humor reage. calmo não gosta de tranco; pressa quer chegar; emocao quer velocidade; enjoo sofre em curva; papo quer conversa. */
export const JEITOS = {
  calmo: { t: 'Sem emoção', entra: ['Sem emoção, por favor. Tenho pressão alta.', 'Pode ir na manha, filho. Não tenho pressa.', 'Cuidado com o bolo no meu colo!'], ruim: ['Meu Deus do céu, devagar!', 'O bolo! O BOLO!', 'Vou descer aqui mesmo, hein?'], bom: ['Isso que é motorista. Nem parece aplicativo.', 'Quase dormi, que viagem boa.'] },
  pressa: { t: 'Atrasado', ela: 'Atrasada', entra: ['Pisa! A reunião começou faz dez minutos.', 'Tô atrasado desde 2019. Acelera!', 'O voo sai em uma hora. Dá tempo, né?'], ruim: ['Vou chegar amanhã nesse ritmo.', 'O patrão já mandou áudio de três minutos.', 'Pegou justo o caminho com mais sinal...'], bom: ['Você é piloto? Cinco estrelas!', 'Cheguei antes do chefe. Milagre!'] },
  emocao: { t: 'Com emoção', entra: ['Com emoção, chefe! Quero história pra contar.', 'Faz aquela curva de lado que eu filmo.', 'Se não cantar pneu eu dou uma estrela.'], ruim: ['Que sono... é carro de autoescola?', 'Minha avó dirige mais rápido.', 'Cadê a emoção que eu pedi?'], bom: ['ISSO! Vai pro meu perfil!', 'Melhor que montanha-russa!'] },
  enjoo: { t: 'Enjoado', ela: 'Enjoada', entra: ['Comi uma coxinha estranha. Vai com calma nas curvas.', 'Tô meio verde? Então cuidado com a curva.', 'Saí do rodízio agora. Sem freada, pelo amor.'], ruim: ['Encosta... encosta...', 'A coxinha está voltando!', 'Tem sacolinha aí?'], bom: ['Sobrevivi! E a coxinha também.', 'Estômago agradece. Nota mil.'] },
  papo: { t: 'Conversador', ela: 'Conversadora', entra: ['E esse tempo, hein? Será que chove?', 'Você faz isso há muito tempo?', 'Tá ruim pra todo mundo, né?'], ruim: ['Nossa, que silêncio...', 'Não gosta de conversar, não?', 'Vou botar meu fone então.'], bom: ['Adorei a conversa! Anota meu número.', 'Você devia ter um podcast.'] },
};
/** [nome, em pé, acenando, sentada no carro, sentada e contrariada, andando]. Quem não tem uma das poses usa a primeira. */
const GENTE = [['Dona Lurdes', 'mul_vo', 'mul_vo_b', 'sen_vo'], ['Tia Cida', 'mul_vooc', 'mul_vo_b', 'sen_vo'], ['Bruna', 'mul_estud', 'mul_estud_b', 'sen_bege', 'sen_relogio'], ['Renata', 'mul_execr', 'mul_exec_b', 'sen_exec', '', 'mul_execa'], ['Doutora Márcia', 'mul_exec', '', 'sen_execa', 'sen_execb'],
  ['Paloma', 'mul_tur', 'mul_tur_b', 'sen_mapa'], ['Aline', 'mul_urb', 'mul_urb_b', 'sen_cel', 'sen_susto'], ['Tainá', 'mul_fone', '', '', '', 'mul_fonea'], ['Camila', 'mul_mae_b', '', 'sen_dorme', 'sen_grito'], ['Patrícia e Biel', 'mul_mae'], ['Jéssica', 'mul_festa', 'mul_festa_b', 'sen_festa'], ['Suelen', 'mul_noite', 'mul_noitec', 'sen_sacola'],
  ['Seu Antônio', 'vend_senhor'], ['Kauê', 'comprador'], ['Enzo', 'comprador_anota'], ['MC Marola', 'golp_fuma'], ['Wesley', 'mec_sujo'], ['Sargento Dias', 'policial']];
/** Coluna do meio do rosto, para o retrato não cortar quem está com mala, bolsa ou criança do lado. */
const meios = new WeakMap();
export const meioRosto = (f, cara) => { if (cara === 'vend_idoso') return 22; if (!cara.startsWith('mul_')) return Math.floor(f.w / 2); let m = meios.get(f); if (m === undefined) { let t = 0, n = 0; for (let y = 2; y < 14; y++) for (let x = 0; x < f.w; x++) if (f.pget(x, y) !== 255) { t += x; n++; } meios.set(f, m = Math.round(t / n)); } return m; };
/** Uma frase ou rótulo na voz de quem está falando. */
export const fala = (q, texto) => falaDe(texto, q.cara);
export const jeitoDe = q => q.cara.startsWith('mul_') && JEITOS[q.jeito].ela || JEITOS[q.jeito].t;
/** [pergunta, resposta boa, resposta ruim, reação boa, reação ruim, jeitos que preferem o contrário] */
export const PAPOS = [
  ['Pode desligar o ar? Tô com frio.', 'Claro, já desliguei', 'O ar gela até a alma', 'Obrigado, viu?', 'Virei picolé.'],
  ['Quanto vale um carro desse?', 'Não vendo, dor no coração', 'Aceito troca por sítio', 'Tem que valorizar mesmo.', 'Vou chamar no chat então...'],
  ['Você viu o jogo ontem?', 'Vi! Que juiz foi aquele?', 'Não gosto de futebol', 'Roubaram a gente, né?', 'Ah... tá.'],
  ['Posso comer meu pastel aqui?', 'Pode, só não derruba', 'Aqui dentro não', 'Quer um pedaço?', 'Vou comer com raiva na rua.'],
  ['Passa por dentro que é mais rápido?', 'Bora, conhece bem?', 'Vou pelo mapa', 'Nasci aqui, confia!', 'O mapa não sabe de nada.'],
  ['Dá pra botar uma música?', 'Manda a braba', 'O som é da época do vinil', 'Aumenta que isso é bom!', 'Vou cantar então.'],
  ['Meu amigo pode entrar também?', 'Pode, cabe sim', 'Só com o banco de trás livre', 'Ele leva só um colchão.', 'Ele tá logo ali com o colchão...'],
  ['Esse barulho no motor é normal?', 'É charme de carro raro', 'Que barulho?', 'Haha, carro com personalidade.', 'Agora fiquei com medo.'],
  ['Você sempre quis dirigir?', 'Eu vendo carro, isso é bico', 'Queria estar dormindo', 'Empreendedor! Gostei.', 'Eu também, amigo. Eu também.'],
  ['Esse aqui é pra casar, hein?', 'Já casei, moro nele', 'Esse é só pra ficar', 'Fidelidade é tudo!', 'Que frieza...'],
  ['Meu cunhado investe em avestruz. Quer entrar?', 'Já caí nessa em 2005', 'Quanto é a cota?', 'Quem viveu, sabe.', 'Vou te colocar no grupo do zap!'],
  ['Vi um carro "só pra rodar". Compro?', 'Só se gostar de blitz', 'O que pode dar errado?', 'Ufa, quase fiz besteira.', 'Se eu for no pátio, te ligo.'],
  ['Me avalia com cinco estrelas?', 'Cinco e um abraço', 'Depende da gorjeta', 'Já garantiu a sua também!', 'Hum. Anotado.'],
];
export function sorteiaPassageiros(rng, n, usados = new Set()) { const l = [], js = Object.keys(JEITOS); while (l.length < n) { const [nome, cara, acena, banco, brava, anda] = rng.pick(GENTE), jeito = rng.pick(js); if ((usados.has(nome) && usados.size < GENTE.length - n) || l.some(q => q.nome === nome || q.jeito === jeito)) continue; usados.add(nome); l.push({ nome, cara, acena: acena || cara, banco: banco || '', brava: brava || banco || '', anda: anda || cara, jeito, nota: rng.int(34, 50) / 10 }); } return l; }
