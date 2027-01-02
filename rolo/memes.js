// Todas as frases de anúncio do Rei do Rolo. Para pôr um meme novo, é só acrescentar na lista certa, entre aspas.
export const ABRE = ['Vendo com dor no coração', 'Vendo por motivo de casamento', 'Vendo porque a patroa mandou', 'Vendo pois não uso', 'Carro de vó, só ia à igreja', 'Era do meu avô, só andava domingo', 'Raridade, nunca mais fabricam igual', 'Quem conhece sabe', 'Mosca branca de olho azul', 'Filé, só para exigente', 'Carro de colecionador', 'Vendo ou troco por sítio', 'Chora não, bebê', 'Vendo para sair das dívidas', 'Carro de garagem, nunca dormiu na rua', 'Segundo dono, depois do décimo', 'Quem tem não vende. Eu tenho e estou vendendo', 'Não é para qualquer um', 'Tá barato pelo que é', 'Motivo: comprei outro sem avisar em casa', 'Só mexido por quem entende', 'Procuro novo lar para essa criança', 'Só vendo porque a garagem é uma só', 'Todo mundo que vê quer comprar', 'Vendo ou faço rolo', 'Nave. Só quem é sabe', 'Não precisa fazer nada, é só andar', 'Caranga de respeito', 'Tá aí a barca', 'Vendo porque enjoei, não porque quebrou', 'Carro de médico, segundo o médico', 'Desapego sincero', 'Pra vender rápido, sem enrolação', 'É pegar e viajar, de preferência com guincho', 'Bonito de foto e melhor de longe'];
export const QUALIDADES = ['Ar gelando', 'Ar trincando', 'Ar só falta o gás', 'Motor na bala', 'Motor um reloginho', 'Bebe pouco, menos que o dono', 'Pneu meia vida', 'Som que treme o vizinho', 'Bancada de couro ecológico', 'Lataria zerada, veja a foto de longe', 'Nunca bateu, só encostou', 'Rebaixado na mola cortada', 'Farol de milha, falta ligar', 'Abaixo da FIPE', 'Banco com capa desde zero', 'Pega de primeira, no tranco', 'Completo, menos o que falta', 'Anda mais que notícia ruim', '100% de lata, menos onde é massa', 'Chave reserva e manual, falta achar', 'Cautelar aprovada no olhômetro', 'Quatro pneus novos, faltam os quatro', 'Suspensão fixa, igual a minha opinião', 'Turbo de respeito, vizinho não dorme', 'Teto solar feito em casa', 'Consumo: não pergunte', 'Fui buscar em outra cidade e voltei rodando', 'Só não faz café', 'Insulfilm na régua, quase na régua', 'Todo original, até a sujeira', 'Ronco que arrepia', 'Pintura queimada de sol, é patina', 'Pode ligar que pega', 'Só rodou em estrada. De terra', 'Estepe nunca rodou', 'Completo menos ar, direção, vidro e trava', 'Vidro elétrico, um funciona', 'Revisado por mim mesmo', 'Nada pra fazer, já desisti de fazer', 'Direção leve, mão pesada', 'Pneu bom, os outros três também quase', 'Carro sem detalhes, os detalhes estão na foto', 'Cheirinho de novo comprado na feira', 'Bluetooth que conecta no carro do lado', 'Couro legítimo, só não sei de quê'];
export const FECHA = ['Dispenso curiosos', 'Se tá anunciado, tá disponível', 'Só venda, não insista na troca', 'Chama no zap', 'Sem choro no preço', 'Aceito moto no negócio', 'Primeiro que chegar leva', 'Só com dinheiro na mão', 'Não faço leilão de preço', 'Interessados de verdade', 'Favor não oferecer videogame', 'Preço para vender hoje', 'Anúncio no ar, carro na rua', 'Pego carro de menor valor mais volta', 'Chama no privado', 'Não baixo nem com reza', 'Curioso vai ao museu', 'Quem perguntar o mínimo paga o máximo', 'Vem ver sem compromisso, mas vem com dinheiro', 'Passo cartão em até doze sustos', 'Não troco por celular, já tenho três', 'Para sair hoje', 'Chama no inbox que no zap eu esqueço', 'Pego rolo de maior ou menor valor', 'Cola aqui e vem ver', 'Sem tempo para aventureiro', 'Não respondo "ainda tem"', 'Vendo no estado, qualquer estado', 'Quem quer vem, quem não quer manda "tá disponível"'];
// Cada defeito tem a versão de quem conta a verdade e a de quem disfarça. A disfarçada é uma pista para o jogador!
export const DETALHE = {
  motor: [['Detalhe: misturando água no óleo', 'Detalhe: fumando mais que meu tio', 'Aí tem resenha: motor batendo biela', 'Motor com resenha, faz fumaça de churrasco'], ['Só fumacinha de carro frio', 'Baixa um pouquinho de óleo, normal do modelo', 'Motor conversador', 'Solta um charminho no escapamento']],
  cambio: [['Detalhe: a terceira só entra na fé', 'Detalhe: ré só com oração', 'Resenhex no câmbio, a segunda sumiu', 'Aí tem resenha: câmbio arranha igual gato'], ['Câmbio com personalidade', 'Precisa pegar o jeito do câmbio', 'Câmbio raiz, pede carinho', 'A marcha entra, é só insistir']],
  vaza: [['Detalhe: marca território na garagem', 'Detalhe: deixa uma lembrança de óleo', 'Aí tem resenha: pinga mais que torneira velha', 'Resenha de óleo, leva balde junto'], ['Só um suorzinho no motor', 'Leva papelão de brinde', 'Óleo sempre novo, porque sempre completo', 'Motor úmido, bem lubrificado']],
  chassi: [['Detalhe: já deu um beijo no poste', 'Detalhe: anda meio de lado, igual caranguejo', 'Resenhex na longarina', 'Aí tem resenha: longarina com solda de portão'], ['Pequeno encosto de estacionamento', 'Puxa de leve, é da rua', 'Alinhamento com opinião própria', 'Só não solta o volante na reta']],
  pneu: [['Detalhe: pneu mais careca que eu', 'Detalhe: pneu já virou slick', 'Aí tem resenha: pneu liso igual quiabo', 'Pneu com arame de fábrica, já aparecendo'], ['Pneu ainda roda bastante', 'Pneu estilo corrida', 'Pneu macio de tanto uso', 'Pneu econômico, quase não tem borracha']],
  freio: [['Detalhe: freio só avisando antes', 'Detalhe: para quando quer', 'Resenha no freio: reza e puxa o de mão', 'Aí tem resenha: pastilha já virou lenda'], ['Freio canta, mas é afinado', 'Freio macio, bem macio', 'Freio com emoção', 'Freia bem se avisar com antecedência']],
  massa: [['Detalhe: tem mais massa que pizzaria', 'Detalhe: ímã não gruda na porta', 'Aí tem resenha: porta de massa corrida', 'Resenhex na lata, parece bolo confeitado'], ['Pintura com dois tons exclusivos', 'Só um retoquinho de nada', 'Pintura artesanal', 'Cor muda conforme o sol, é perolizada']],
  eletrica: [['Detalhe: liga o pisca e toca a buzina', 'Detalhe: painel parece árvore de Natal', 'Aí tem resenha elétrica: o farol liga o rádio', 'Resenhex no chicote, o vidro desce sozinho'], ['Luz do painel é só o sensor', 'Vidro elétrico no modo manual', 'Painel iluminado, bem iluminado', 'Parte elétrica cheia de surpresas']],
};
export const GOLPE = { sinal: ['Preço de amigo, só hoje! Fui transferido', 'Metade da FIPE, é bênção. Só Pix', 'Muita gente chamando, seguro com sinal'], documento: ['Documento a gente vê depois', 'Só não pode passar na blitz', 'Recibo em aberto, sem perguntas', 'Bom para sítio e rodar no bairro'] };
export const CONVERSA = {
  ultimo: { honesto: ['O último é o do anúncio. O penúltimo a gente vê pessoalmente.', 'Vem ver primeiro. Quem chora pelo chat não compra.'], esperto: ['O último preço é o primeiro, só que mais cansado.', 'Para você? O mesmo, mas com carinho.'], sinal: ['Faço 10% a menos se mandar o sinal agora.', 'Último preço é no Pix, amigo querido.'], documento: ['Dinheiro na mão eu baixo. Muito.', 'Quanto você tem aí agora?'] },
  fotos: { honesto: ['As fotos estão aí, mostrei até o defeito. Vem ver.', 'Mando sim, mas ao vivo é melhor.'], esperto: ['Celular caiu na água, só tenho essas.', 'Foto não faz justiça. Vem ver, mas de tarde, que de manhã o sol atrapalha.'], sinal: ['Minha câmera estragou. Com o sinal eu mando vídeo.', 'O carro já está embalado para viagem.'], documento: ['Foto da placa não mando.', 'Tirar mais foto chama atenção.'] },
  disponivel: { honesto: ['Tá sim! Pode vir ver.', 'Se o anúncio está no ar, está disponível, né?'], esperto: ['Disponível, mas tem um vindo agora de Goiânia com o dinheiro.', 'Para você está, campeão.'], sinal: ['Disponível! Mas tem 47 pessoas na frente.', 'Oi amigo querido, disponível sim.'], documento: ['Tá. Vem de noite.', 'Está. Quem te passou meu contato?'] },
  troca: { honesto: ['Só se for em pão de queijo. Brincadeira, só venda.', 'Troca não, preciso do dinheiro.'], esperto: ['Troco por moto, jet ski ou cavalo.', 'Aceito videogame, mas só com dois controles.'], sinal: ['Troca não, só Pix, Pix, Pix.'], documento: ['Troco por qualquer coisa que não tenha rastreador.'] },
};
export const CHEGADA = { honesto: ['Pode olhar à vontade, só não repara a bagunça.', 'Esse aí é da família. Vendo com dor no coração.'], esperto: ['Já chegou? Nem deu tempo de esfriar... digo, de lavar!', 'Tá filé! Não liga para o barulho, é o turbo.'], documento: ['Olha rápido e fala baixo.', 'Trouxe o dinheiro? Sem nota, sem conversa.'] };
export const COM_MECANICO = { honesto: ['Trouxe mecânico? Faz bem, eu faria igual.'], esperto: ['Precisava trazer mecânico? Cadê a confiança?', 'Ih, chegou o estraga-prazer...'], documento: ['Mecânico pode. Só não é da polícia, né?'] };
export const NAO = ['Não estou vendendo, estou dando!', 'Só o som vale isso.', 'Menos que isso eu queimo ele.', 'Sua oferta foi encaminhada para a lixeira.', 'Aí você quebra as minhas pernas.', 'Por esse preço levo de volta para casa.', 'Isso não paga nem o som.', 'Tem um de Curitiba oferecendo mais.', 'Olha a FIPE e volta aqui.', 'Por esse valor ele vira galinheiro no sítio.'], ABSURDO = ['Com esse valor você leva o retrovisor.', 'Isso é a oferta ou a parcela?', 'Vou fingir que nem li.', 'Isso aí compra a miniatura.', 'Você quer o carro ou a foto?'], SIM = ['Tá bom, você venceu. Leva antes que eu chore!', 'Fechado! Cuida bem dele.', 'Você é chato, hein? Fechado!', 'Leva, vai. Só não me conta por quanto revendeu.', 'Fechou! Faz um carinho no capô por mim.'], CHEGA = ['Dispenso curiosos! Pode ir embora.', 'Chega! Era só venda, não era leilão.'];
export const COMPRADOR = {
  normal: ['Tá disponível? Gostei, pago isso.', 'Meu cunhado é mecânico e aprovou a foto.', 'Se o ar estiver gelando, eu fecho.', 'Minha esposa deixou! Aproveita.', 'É o carro que meu pai teve. Quero!', 'Procuro um desses faz três anos. É meu!', 'Já cheguei com o dinheiro e o cunhado.', 'Vi, gostei, já dei nome para ele.', 'Li até o rodapé. Gostei, fechado.', 'Trouxe o mecânico e não tem resenha. Quero!'],
  rodar: ['Só para rodar no sítio? É esse mesmo!', 'Documento é detalhe, eu quero é andar.', 'Vou usar só para ir à padaria. Fechado.'],
  pechincha: ['Pago isso mais um videogame e um cachorro.', 'Qual o menor valor? É esse aqui, ó.', 'À vista, no dinheiro, na hora. Sem choro.', 'Tem muito defeito na foto. Dou isso.', 'Isso e mais 40 parcelas de amizade.', 'Pago isso e uma bicicleta de marcha.', 'Qual o último preço? Não esse, o último mesmo.', 'Aceita isso agora e o resto em consideração?', 'Aí tem resenha, hein? Dou isso.', 'Resenhex no motor, ouvi daqui. Pago isso.'],
  falso: ['Fechado sem ver! Já mandei o Pix, olha o comprovante.', 'Preço cheio! Meu motorista vai buscar agora.', 'Amigo querido, Pix agendado, pode liberar a chave.'],
  curioso: ['Tá disponível?', 'Oi. Tá disponível? Qual o menor valor? Faz troca?', 'Vou aí hoje sem falta! Só vou ver aqui.', 'Quero muito! Deixa só eu vender o meu.', 'Boa noite. Ainda tem? Só curiosidade.', 'Me manda 40 fotos e um vídeo ligando?', 'Aceita um terreno em rua que ainda não existe?', 'Não li o anúncio. Qual é o carro?', 'Tem mais foto? E menos preço?'],
};
export const SUMIU = ['Visualizou e não respondeu. Mais um curioso.', '"Vou falar com a minha esposa." E nunca mais voltou.', 'Marcou às 8h. São 22h e nada.', 'Era só curiosidade mesmo. Dispense os curiosos no anúncio!'];
export const LOTES = ['No estado em que se encontra!', 'Só precisa de carinho. E de motor.', 'Pequena monta, grande coração!', 'Funcionando em 2009!', 'Não acompanha chave nem esperança!', 'Quem dá mais por essa lenda?', 'Esse é para casar, senhores!', 'Relíquia! Ou quase isso!', 'Único dono: o tempo!', 'Vai com a aranha que mora dentro!', 'Olha o potencial, não o resto!', 'Aí tem resenha, senhores!', 'Resenhex com chave na ignição!', 'Leia o edital até o fim!'];
export const PRONTO = ['Agora o ar está gelando!', 'Ficou filé, chefe.', 'Sobrou parafuso, mas é normal.', 'Está um reloginho.', 'Pode anunciar como zero bala.', 'Filé, filé, filé.', 'Esse agora é para casar.', 'Ficou tão bom que eu queria para mim.', 'Resenha resolvida. Essa, pelo menos.', 'Agora é só andar, sem resenha.'];
// Frase que o jogador escolhe para o próprio anúncio, e o que ela muda.
export const SLOGANS = [
  { t: 'Sem frase', d: 'Anúncio comum' }, { t: 'Dispenso curiosos', d: 'Some com os curiosos', curioso: 0 }, { t: 'Vendo com dor no coração', d: 'Oferecem 4% a mais', mais: 1.04 }, { t: 'Ar gelando', d: 'Mais gente chama', gente: 1.35 }, { t: 'Sem choro no preço', d: 'Menos pechincha', pechincha: .3 },
  { t: 'Oportunidade', d: 'Muita gente, 5% a menos', gente: 1.7, mais: .95 }, { t: 'Filé de motor', d: 'Mais 7%, se o motor for bom', mais: 1.07, se: 'motor' }, { t: 'Carro pra casar', d: 'Mais 8%, se for inteiro', mais: 1.08, se: 'casar' }, { t: 'Relíquia', d: 'Mais 12%, só para antigo', mais: 1.12, se: 'reliquia' }, { t: 'Vendo para investir', d: 'Mais gente e mais pechincha', gente: 1.8, pechincha: 1.7 }, { t: 'Sem resenha', d: 'Mais 6%, se não tiver defeito', mais: 1.06, se: 'resenha' },
];
// O golpe do sinal: o esperto tem o carro, mas cobra "reserva" e nunca devolve. {v} vira o valor.
export const SINAL = {
  pede: ['Tem três vindo ver hoje. Com {v} de sinal eu seguro para você.', 'Dá {v} de sinal, igual reserva de apartamento. Garante o negócio!', 'Só tiro o anúncio com {v} de reserva. É padrão do mercado, confia.', 'Meu primo quer levar. Manda {v} de sinal que eu falo não para ele.'],
  recebe: ['Caiu aqui! Está reservado, pode vir ver. Sinal abate no preço.', 'Recebido, campeão! É seu. Se desistir, sinal não volta, tá?'],
  vendeu: ['Opa, então... meu primo passou aqui e levou o carro. O sinal? Já gastei com a transferência.', 'Vendi para um rapaz que pagou mais. O sinal ficou de taxa de reserva, é padrão.'],
  desistiu: ['Desistiu? Sinal não devolvo. É que nem reserva de imóvel, meu querido.', 'Sinal é sinal. Segurei o carro e perdi cinco clientes por sua causa!'],
};

// As mesmas frases na voz de uma mulher. [o que está escrito, como ela diz]
const ELA = [['a patroa mandou', 'o marido mandou'], ['A patroa mandou escolher: ela', 'O marido mandou escolher: ele'], ['mais careca que eu', 'mais careca que meu marido'], ['menos que o dono', 'menos que a dona'], ['Fui transferido', 'Fui transferida'], ['Minha esposa deixou', 'Meu marido deixou'], ['com a minha esposa', 'com o meu marido'], ['Obrigado', 'Obrigada'], ['atrasado', 'atrasada']];
export const mulher = cara => cara.startsWith('mul_');
export const fala = (texto, cara) => mulher(cara) ? ELA.reduce((t, [a, b]) => t.replaceAll(a, b), texto) : texto;

/* ---------- selos: o que o anúncio promete ---------- */
// t: etiqueta (até 13 letras). dica: o que costuma significar. abre: primeira frase. motivo: resposta a "por que está vendendo?".
export const SELOS = {
  oportunidade: { t: 'Oportunidade', cor: [13, 0], dica: 'Preço abaixo do normal e só por hoje. Pode ser pressa de verdade ou isca de golpe. Se pedir sinal, desconfie.', abre: ['OPORTUNIDADE! Só hoje', 'Oportunidade única, a terceira da semana', 'Piscou, perdeu. Oportunidade', 'Corre que é oportunidade'], motivo: ['Preciso do dinheiro hoje. Amanhã o preço volta.', 'Oportunidade não se explica, se aproveita.'] },
  reliquia: { t: 'Relíquia', cor: [17, 7], dica: 'Carro antigo e pouco rodado vale mais que a tabela. Mas tem quem volte o velocímetro: a consulta da placa mostra a quilometragem certa.', abre: ['RELÍQUIA. Quem conhece sabe', 'Relíquia de colecionador, até o cheiro é original', 'Isso não é carro, é patrimônio histórico', 'Relíquia, peça de museu que anda'], motivo: ['A coleção cresceu, a garagem não.', 'Vai para quem cuidar. Vou entrevistar o comprador.'] },
  casar: { t: 'Pra casar', cor: [30, 0], dica: 'Carro inteiro, revisado e sem susto. O dono sabe disso e quase não baixa o preço. Se achar defeito na vistoria, era conversa.', abre: ['Carro pra casar', 'Esse é pra casar, não é pra ficar', 'Pra casar e apresentar para a família', 'Carro pra casar, já vem com a bênção'], motivo: ['Só vendo para quem quer compromisso sério.', 'Meu coração não vende, meu bolso vende.'] },
  file: { t: 'Filé de motor', cor: [11, 7], dica: 'Promete motor e câmbio bons, com a lataria cansada. Leve o mecânico: se o motor falhar, dá para derrubar o preço.', abre: ['Carro filé. Filé de motor', 'FILÉ! Motor lacrado', 'Filé de motor, a lata é o de menos', 'O motor é filé, o resto é acompanhamento'], motivo: ['Comprei outro mais filé ainda.', 'Motor sobrando e garagem faltando.'] },
  falecido: { t: 'Dono falecido', cor: [31, 7], dica: 'Pouco rodado e barato, mas está no inventário: depois de comprar, espere alguns dias para poder vender. Golpista também usa essa história.', abre: ['Dono falecido, carro parado na garagem', 'Era do meu finado avô, só ia à missa', 'Dono falecido, a família não dirige', 'O dono partiu, o carro ainda pega'], motivo: ['O dono faleceu e ninguém aqui dirige.', 'Ele amava esse carro. Cuida bem, por favor.'] },
  investimento: { t: 'Investimento', cor: [22, 0], dica: 'O vendedor quer dinheiro rápido e aceita desconto maior. Se for golpe, o investimento é o seu sinal.', abre: ['Preciso vender para um investimento', 'Vendo para investir, retorno garantido', 'Investimento urgente, não posso explicar', 'Vou investir em avestruz, vendo o carro'], motivo: ['Investimento. Meu cunhado disse que dobra em um mês.', 'Vou abrir uma paleteria. Confia.', 'Pirâmide? Não, é um triângulo de oportunidades.'] },
  rodar: { t: 'Só pra rodar', cor: [9, 7], dica: 'Barato porque o documento venceu faz anos. Toda saída tem chance de blitz e pátio, e na revenda vale metade. Dá para regularizar na oficina.', abre: ['Carro só pra rodar', 'Só pra rodar, não pergunta do documento', 'Pra rodar no bairro, de preferência de noite', 'Só pra rodar. Se vir blitz, vira a esquina'], motivo: ['Só pra rodar, amigo. Rodei, cansei, vendo.', 'A blitz mudou para a minha rua.'] },
};

/** Frases embaixo do título, na tela inicial: trocam sozinhas. Até 38 letras cada. */
export const SUBTITULOS = ['Vem com as nota', 'Pego celular no brique', 'Dispenso curiosos', 'Se tá anunciado, tá disponível', 'Só hoje, amanhã é mais caro', 'Sem choro, já tá barato', 'Motor filé, é só andar', 'Aceito moto e volto troco', 'Aí tem resenha', 'Leia o edital até o fim', 'Resenhex total', 'Sem resenha, pode trazer mecânico'];

/* ---------- resenha: o defeito, na língua de quem compra carro usado ---------- */
export const RESENHA = {
  achou: ['Aí tem resenha!', 'Resenhex!', 'Opa, olha a resenha', 'Achou a resenha!', 'Tem resenha aí, hein'],
  nada: ['Aqui não tem resenha.', 'Zoom no nada. Nada mesmo.', 'Isso é sujeira. Sujeira não é resenha.', 'Parece liso. Parece.', 'Aqui passa. Olhe o resto.'],
  nivel: ['Sem resenha à vista', 'Tem uma resenhinha', 'Aí tem resenha', 'Resenhex total'],
};
/** De 0 (nada à vista) a 3 (resenhex total). */
export const nivelResenha = n => RESENHA.nivel[Math.min(3, n)];

/* ---------- o anúncio completo ---------- */
export const TITULOS = ['{n} filé', '{n} só andar', '{n} aceito rolo', '{n} leia até a última letra', '{n} pra vender hoje', '{n} o mais novo da cidade', 'Vendo {n}, motivo: boleto', '{n} todo revisado', '{n} sem enrolação', 'Nave: {n}'];
export const OPCIONAIS = ['Ar, direção, vidro e trava. A trava travou', 'Duas chaves, uma funciona', 'Som com Bluetooth que conecta no vizinho', 'IPVA pago com muito sofrimento', 'Manual do proprietário, nunca lido', 'Tapete novo por cima do velho', 'Rádio que só pega sertanejo', 'Alarme que toca de saudade', 'Quatro portas, três abrem por fora', 'Banco traseiro zero, ninguém quis andar comigo', 'Porta-luvas cheio de sachê', 'Limpador com duas velocidades: parado e tarde demais', 'Adesivo de família que já não é a mesma', 'Tanque na reserva, para ninguém passear', 'Buzina de respeito', 'Câmera de ré: meu primo gritando'];
export const TROCAS = ['Aceito moto, jet ski, terreno, bezerro e videogame com dois controles', 'Troco por carro de maior valor e eu não volto nada', 'Pego celular no brique, com caixa e boa vontade', 'Aceito carta de crédito. Carta de amor, não', 'Rolo só com volta. Volta em dinheiro, não em passeio', 'Não troco. Já me arrependi de quatro trocas', 'Faço rolo em som, roda e churrasqueira'];
export const AVISOS = ['Não respondo "qual o último preço". O último é o primeiro', 'Não faço test drive de domingo com a família', 'Se for para chorar, traga lenço', 'Curioso, segue a página', 'Já me ofereceram bicicleta. Não era boa', 'Preço de FIPE é na FIPE', 'Mecânico pode vir. Cunhado, não', 'Não sou loja, não tenho garantia nem cafezinho', 'Golpista, eu também tenho internet'];
/** O que o anunciante esconde na última linha, depois dos pontinhos. */
export const CONFISSAO = {
  motor: ['Obs.: o motor tem resenha. Bebe óleo junto com a gasolina.', 'Obs.: fuma um pouco, mas só quando está ligado.'],
  cambio: ['Obs.: resenhex no câmbio. A terceira é opcional.', 'Obs.: para engatar a ré, desligue, respire e tente de novo.'],
  vaza: ['Obs.: vaza um óleo. Eu chamo de assinatura.', 'Obs.: não estacione na garagem da sogra. Ou estacione.'],
  chassi: ['Obs.: a longarina tem resenha. Anda reto se você olhar de lado.', 'Obs.: bateu de leve em 2019, 2021 e terça-feira.'],
  pneu: ['Obs.: pneu não acompanha. Quer dizer, acompanha, mas só até a esquina.', 'Obs.: não vá na chuva. O pneu é liso.'],
  freio: ['Obs.: o freio tem resenha. Ande com alguém que você gosta pouco.', 'Obs.: freio com hora marcada.'],
  massa: ['Obs.: não encoste ímã. Vai cair, e ele vai ficar triste.', 'Obs.: aí tem resenha de massa. Dá para rebocar uma parede.'],
  eletrica: ['Obs.: a luz do painel é decoração. Não apaga.', 'Obs.: resenhex elétrico, não ligue o pisca e o rádio juntos.'],
  km: ['Obs.: o km é o do painel. O painel é de outro carro.', 'Obs.: o velocímetro ficou um tempinho desligado. Uns oito anos.'],
  sinal: ['Obs.: só mostro o carro depois do sinal. O carro está em outro estado, e eu também.', 'Obs.: a chave vai pelo correio assim que o Pix cair.'],
  roubado: ['Obs.: não aceito consulta de placa. Isso é coisa de curioso.', 'Obs.: buscar de noite e sair sem buzinar.'],
  leilao: ['Obs.: teve passagem por leilão. Foi só de passagem.', 'Obs.: multa tem, mas é do antigo dono. E do antigo do antigo.'],
  rodar: ['Obs.: documento atrasado desde o penta. É só pra rodar.', 'Obs.: documento venceu faz tempo. Blitz é por sua conta.'],
  inventario: ['Obs.: está no inventário. Todo mundo já assinou, falta o cartório acordar.'],
  limpo: ['Obs.: se leu até aqui, você é dos meus.', 'Obs.: ninguém lê até o rodapé. Parabéns.', 'Obs.: não tem pegadinha. A pegadinha era essa.'],
};
/** Palavra que o vendedor sério pede para saber quem leu tudo. */
export const SENHAS = ['pamonha', 'abacaxi', 'jabuticaba', 'rapadura', 'goiabada', 'paçoca', 'cuscuz'];
export const SENHA_OK = ['Esse leu até o rodapé! Para você eu faço {v}.', 'Finalmente alguém que lê! Fica por {v}, e tem cafezinho.', 'Leu tudo? Merece. {v} e não conta para ninguém.'];

/* ---------- vendedor e comentários ---------- */
export const BAIRROS = ['Centro', 'Biela', 'Pistão', 'Radiador', 'Retífica', 'Câmbio', 'Cárter', 'Parafuso', 'Bronzina', 'Mancal'];
export const COMENTARIOS = {
  todos: ['Tá disponível?', 'Aceita um celular e volta?', 'Qual o menor valor à vista?', 'Moro em outro estado, entrega?', 'Meu primo tem um igual, só que é outro.', 'Pago metade agora e metade em consideração.', 'Up', 'Quanto na FIPE?', 'Já fui dono desse. Chorei vendo a foto.', 'Tira esse adesivo que eu compro.', 'Troca em cabrito? Bicho mesmo.', 'Meu sonho. Vou só salvar.', 'Pega de volta em dois meses?'],
  honesto: ['Fui lá ver, é isso mesmo que está no anúncio.', 'Gente boa, serviu até café.', 'Comprei um dele ano passado. Anda até hoje.'],
  esperto: ['Fui ver. Aí tem resenha.', 'Do lado do motor ele não deixou filmar.', 'Resenhex. Repara bem nas fotos.', 'Esse já voltou para ele três vezes.', 'O dono é gente fina, o carro é que não.'],
  sinal: ['Já vi essa foto em outro anúncio.', 'Mandei o sinal ontem e ele sumiu. Alguém?', 'Mesmo carro em quatro cidades, que rápido!', 'Melhor vendedor! Confiem! (conta criada ontem)'],
  documento: ['Pediu para buscar atrás do mercado, de noite.', 'Perguntei da placa e fui bloqueado.', 'Super recomendo, só não peça recibo.'],
};
export const TEMPOS = ['há 4 min', 'há 2 h', 'ontem', 'há 3 dias', 'há 2 semanas', 'há 5 meses'];

/* ---------- fotos ---------- */
export const LEGENDAS = {
  frente: ['Capa', 'Olha essa frente', 'Foto de frente, bonito', 'Só o filé'], lado: ['De lado', 'Perfil de galã', 'Lateral lisinha'], tras: ['A traseira', 'O que os outros vão ver', 'Saindo de cena'], painel: ['Painel', 'Ligado, pega de primeira', 'O escritório'], banco: ['Por dentro', 'Interior de palácio', 'Banco cheirando a novo'],
  roda: ['Rodinha', 'Calçado'], noite: ['Tirei de noite, trabalho de dia', 'Sem flash, para dar clima', 'Foto artística'], catalogo: ['Foto profissional', 'Igualzinho a este'],
};
/** O que aparece quando a lupa acha a pista. */
export const PISTAS = {
  motor: 'tem fumaça saindo do escapamento. Motor fumando.', cambio: 'alavanca com fita isolante. Câmbio arranhando.', vaza: 'tem poça de óleo embaixo. Está vazando.', chassi: 'o carro está torto até parado. Longarina torta.', pneu: 'pneu liso igual quiabo. Pneu careca.', freio: 'disco todo riscado. Freio gasto.', massa: 'um pedaço da lataria é de outro tom. Massa na lataria.', eletrica: 'luz acesa no painel. Pane elétrica.',
  km: 'os números do painel estão desalinhados. Consulte a placa.', marca: 'marca-d’água de outro site. A foto não é dele. Cheiro de golpe.', outro: 'esta foto é de um carro de outra cor. Cheiro de golpe.', placa: 'cobriram a placa. Consulte antes de ir.',
};
export const NAFOTO = ['SÓ ANDAR', 'LEIA!', 'FILÉ', 'ACEITO ROLO', 'SEM RESENHA', 'NAVE'];

/** Fotos que o jogador escolhe para o próprio anúncio. */
export const FOTOS_DONO = [
  { t: 'Foto no portão', d: 'Foto comum, de graça' }, { t: 'Lavado, no pôr do sol', d: 'Mais gente chama', cen: 'tarde', custo: 80, gente: 1.18 }, { t: 'De noite, sem flash', d: 'Oferecem 3% a mais, menos gente', cen: 'noite', gente: .82, mais: 1.03 },
  { t: 'Com letra vermelha', d: 'Muita gente e muito curioso', cen: 'rua', letra: 'SÓ ANDAR', gente: 1.3, curioso: 1.8 }, { t: 'No posto, luz de cinema', d: 'Menos pechincha', cen: 'posto', custo: 40, pechincha: .55 },
];

/* ---------- anúncios que aparecem no meio dos carros ---------- */
export const AVULSOS = [
  { t: 'Banco de carona', p: 'R$ 90', img: 'p_banco', quem: 'Edvaldo', d: 'Vendo só o do carona. Minha esposa não anda mais comigo e o banco ficou de lembrança.' },
  { t: 'Caixa sem a 10', p: 'R$ 150', img: 'caixa', quem: 'Seu Jurandir', d: 'Caixa de ferramentas completa, menos a chave 10. Se alguém achar a 10, a caixa volta a ser minha.' },
  { t: 'Quatro pneus', p: 'R$ 200', img: 'pneus', quem: 'Tiago', d: 'Quatro pneus seminovos, três redondos. O quarto tem personalidade.' },
  { t: 'Macaco', p: 'R$ 70', img: 'macaco', quem: 'Rosane', d: 'Vendo macaco. Já me perguntaram onze vezes: não é o animal, não come banana e não faz graça.' },
  { t: 'Turbo de mercado', p: 'R$ 45', img: 'p_turbo', quem: 'Cleiton', d: 'Turbo elétrico de encaixar. Ganhei dois cavalos e perdi a amizade do mecânico.' },
  { t: 'Bateria nova', p: 'R$ 110', img: 'p_bateria', quem: 'Nivaldo', d: 'Bateria nova, usada só para dar partida nos outros. Troco por alguém que dê partida em mim.' },
  { t: 'Cone', p: 'R$ 15', img: 'cone', quem: 'Anônimo', d: 'Cone seminovo. Não perguntem de onde veio. A rua em obras continua em obras.' },
  { t: 'Óleo usado', p: 'R$ 30', img: 'tambor', quem: 'Dirceu', d: 'Óleo usado uma vez só. Durante nove anos.' },
  { t: 'Troféu', p: 'R$ 60', img: 'trofeu', quem: 'Maicon', d: 'Troféu de primeiro lugar. Ganhe sem correr. O nome gravado é Maicon, mas dá para lixar.' },
  { t: 'Chave reserva', p: 'R$ 20', img: 'chave_carro', quem: 'Luciana', d: 'Chave reserva de um carro que já vendi. O dono novo não atende. Alguém conhece?' },
  { t: 'Volta no caminhão', p: 'Combinar', img: 'guincho', quem: 'Guincho do Zé', d: 'Já que você está comprando carro aqui, deixe meu número salvo. Vai por mim.' },
  { t: 'Compro seu carro', p: 'Pago bem', img: 'dinheiro', quem: 'Rogério', d: 'Compro qualquer carro, pago em 90 dias, 90 meses ou 90 desculpas.' },
  { t: 'Semáforo', p: 'R$ 400', img: 'semaforo', quem: 'Anônimo', d: 'Peça de decoração. Está ligado porque ainda estou desligando ele da rua.' },
  { t: 'Feno', p: 'R$ 25', img: 'feno', quem: 'Sítio Boa Vista', d: 'Feno para carro flex. Anunciei em animais e mandaram para cá.' },
  { t: 'Relação séria', p: 'Grátis', img: 'coracao', quem: 'Valquíria', d: 'Procuro homem com carro quitado. Dispenso curiosos. Se está anunciado, está disponível.' },
];
