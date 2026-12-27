// Os primeiros dez minutos: olha a situação do jogo e diz o próximo passo. Não trava nada; quem quiser sai do roteiro.
/** Devolve {texto, alvo}: a dica (até 60 letras) e o começo do nome do botão que deve piscar. */
export function dica(g, tela, x = {}) {
  const c = g.carros[0], d = (texto, alvo = null) => ({ texto, alvo }); if (tela === 'recado') return d('Leia e toque em continuar.', null);
  if (!c) {
    if (tela === 'celular') return g.anuncios.some(a => a.guia) ? d('Seu Nelson conta o defeito. Bom sinal. Abra o anúncio dele.', 'guia') : d('Procure quem conta os defeitos do carro.');
    if (tela === 'anuncio') { const a = x.a; if (!a.guia) return d('Volte e abra o anúncio do Seu Nelson.', 'Voltar'); if (!a.perg?.defeito) return d('Converse antes de ir. Toque na pergunta azul.', a.perg?.disponivel ? 'Tem algum' : 'Tá disp'); if (!a.placa) return d('Confira se não é roubado nem tem multa.', 'Placa'); return d('Tudo limpo. Vá ver o carro com o mecânico.', 'Levar mec'); }
    if (tela === 'visita') { const a = x.a, sabe = a.carro.sabe.includes('pneu'); if (x.fora) return d('Acontece. Procure outro carro no celular.', 'Ir embora'); if (x.modo === 'olha') return sabe || !a.guia ? d('Achou! Agora volte para negociar.', 'Pronto') : d('Olhe o carro. Comece pelas rodas.', 'Rodas'); if (x.modo === 'negocia') return d('Baixe um pouco com o menos e faça a oferta.', 'Fazer oferta'); if (!sabe && a.guia) return d('Nunca compre sem olhar. Faça a vistoria.', 'Vistoriar'); if (!a.fechado) return d('Tente um desconto. Todo mundo pechincha.', 'Negociar'); return d('Preço bom! Feche o negócio.', 'Comprar'); }
    return d('Você precisa de um carro. Abra o celular.', 'Celular');
  }
  const ruim = c.defeitos.some(k => c.sabe.includes(k));
  if (ruim) return tela === 'oficina' ? d('Troque os pneus: carro arrumado vale mais.', 'Pneus') : tela === 'cidade' ? d('Leve o carro para a oficina.', 'Oficina') : d('Volte para a cidade.', 'Voltar');
  if (!c.venda) return tela === 'garagem' ? (x.preco ? d('Escolha preço e frase, depois publique.', 'Publicar') : d('Coloque o carro à venda.', 'Anunciar')) : tela === 'cidade' ? d('Carro pronto! Vá para a garagem.', 'Garagem') : d('Volte para a cidade.', 'Voltar');
  if (!g.propostas.length) return tela === 'cidade' ? d('Anúncio no ar. Durma e espere os compradores.', 'Dormir') : d('Volte para a cidade.', 'Voltar');
  if (tela === 'proposta') return x.etapa ? d('Nunca entregue a chave sem ver o saldo!', 'Conferir') : d('Boa oferta. Pode aceitar.', 'Aceitar');
  return tela === 'celular' ? d('Chegou uma proposta. Veja quem é.', 'Ver ') : tela === 'cidade' ? d('Tem proposta no celular!', 'Celular') : d('Volte para a cidade.', 'Voltar');
}
