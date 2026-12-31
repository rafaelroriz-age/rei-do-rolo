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
Conta de jogador, troca de carros entre jogadores, sala com desconhecidos e moderação de nomes. Tudo isso pede servidor próprio.

## Postinho com a sala

Quem está na sala pode ir para o Postinho a qualquer hora. Cada um manda a própria posição dez vezes por segundo pelo canal solto (`r`), e o dono repassa. O racha de rua usa quatro recados no canal firme (`rr`): chama, topa, larga (com a semente do caminho) e chega (com o tempo). Se o dono começar uma prova, todos saem do Postinho para ela.
