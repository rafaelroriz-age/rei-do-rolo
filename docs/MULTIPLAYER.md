# Multiplayer

## O que funciona
- **Sala online**, de 2 a 6 jogadores, cada um no seu aparelho e todos ao mesmo tempo. Quem cria a sala recebe um código de 5 letras e um link de convite (`?sala=ABCDE`).
- **Neste aparelho**, de 2 a 4, passando de mão em mão. Cada um corre contra a gravação de quem já foi.
- **Desafio por código**: o resultado, e a gravação nas corridas, viram um texto curto. Não usa rede.

## Provas (`rolo/turma.js`)
| Prova | Ganha quem | Código | Só com amigos |
|---|---|---|---|
| Arrancada, Serra, Circuito, Avenida, Serra noite | faz o menor tempo | sim | |
| Drift, Borrachão, Som | faz mais pontos | sim | |
| Fuga | escapa da polícia primeiro, ou vai mais longe | | sim |
| Delivery | entrega antes; batida soma 2 s, moeda tira 0,2 s | | sim |
| Leilão | lucra mais com lances secretos em cinco carros | | sim |
| Tem resenha? | acerta mais anúncios, mais rápido | | sim |

Quatro copas somam pontos entre provas (10, 7, 5, 3, 2, 1). O carro é o mesmo para todos.

## Como funciona por dentro
- `turma.js`: `Trilho` guarda as posições de um jogador. As cenas leem `trilho.em(passo)`, sem saber se é gravação ou ao vivo.
- `sala.js`: o aparelho do dono guarda o estado e manda uma cópia a cada mudança. Tudo o que chega é conferido.
- `rede.js`: WebRTC em estrela. O servidor público do PeerJS só apresenta os aparelhos; a partida vai direto de um para o outro.
- Cada um conta o próprio tempo, então conexão lenta não muda o resultado. Os carros não batem um no outro.
- Quem cai tem 60 segundos para voltar à mesma vaga. Depois que o primeiro termina, os outros têm de 20 a 100 segundos.

## Limites
1. O servidor de apresentação (PeerJS) é gratuito, de terceiros e sem garantia. Para vender o jogo é preciso ter o próprio: basta trocar o endereço em `rede.js`.
2. Não há servidor de desvio (TURN): o gratuito do PeerJS foi desligado. Se as duas redes barram ligação direta, comum em algumas operadoras e empresas, os aparelhos não se acham. O TURN próprio entra em `ICE`, em `rede.js`.
3. Os aparelhos da sala ficam sabendo o endereço de internet uns dos outros. Só mande o convite a conhecidos.
4. Se o dono sair, a sala acaba.
5. Quem entende de programação consegue trapacear: não há servidor que confira o resultado.
6. No link do Claude o online não abre, porque a página de lá não deixa conectar fora. No GitHub Pages abre.

## O que falta
Conta de jogador, sala com desconhecidos e moderação de nomes. Tudo isso pede servidor próprio.

## Rolê no Postinho
Antes de criar ou entrar na sala, a pessoa escolhe um jogo salvo (ou começa um novo, ou só visita). O carro em uso e o dinheiro desse jogo vão com ela. Quem está a pé recebe um carro emprestado. A hora da cidade é a do dono da sala. Cada um manda a própria posição dez vezes por segundo (`r`, canal solto). O modo Nome Sujo e o tutorial não apostam nem trocam.

### Desafio com aposta (`banca.js`, `trataDesafio` em `sala.js`)
- Qualquer um chama: cinco disputas de rua (`RUAS`: racha, volta, zerinho, marmita, radar) ou uma das 12 provas, cada um com o seu carro. Valor de 0 a R$ 20.000 na tela.
- O convite aparece em qualquer tela calma (mapa, garagem, oficina, sala). A sala tem 15 segundos para topar; quem chamou pode largar antes.
- O estado fica em `s.rua`, no aparelho do dono, e o resultado em `s.pagos` (os três últimos). Cada aparelho acerta o próprio jogo salvo olhando esse estado (`acerta`): o dinheiro sai quando a pessoa aparece na lista de quem topou e fica guardado em `g.mesa`.
- Quem ganha leva tudo, empate divide, e se ninguém terminar cada um recebe o seu de volta.
- Arregar antes da largada devolve. Se a sala cair, devolve. Quem fecha o jogo no meio perde a aposta.

### Rolo entre dois (`troca.js`, `trataTroca` em `sala.js`)
- Pare do lado de um amigo e use o botão amarelo. Cada um oferece até três carros e dinheiro. Mexeu na oferta, os dois precisam fechar de novo.
- O aparelho do dono faz o papel de cartório: quando os dois fecham a mesma versão da oferta, manda o resultado para os dois ao mesmo tempo. Se alguém caiu nesse instante e voltar em até 60 segundos, recebe de novo.
- O carro chega com uso, peças, swap e defeitos, inclusive os que ninguém descobriu. Não entram: carro do vô, no pátio, em inventário, com conta ou multa, ou inscrito em copa.
- Todo carro recebido é refeito só com campos conhecidos (`limpaCarro`).

### Limite conhecido
O dinheiro e os carros moram no aparelho de cada um. Sem servidor, quem edita o próprio jogo salvo consegue inventar dinheiro. É um modo para jogar com amigos.
