# Multiplayer

## O que já funciona
- **Dois no mesmo aparelho:** um corre, passa o celular, e o outro corre contra a gravação.
- **Código de desafio** (`rolo/desafio.js`): a prova, o carro e a gravação viram um texto curto. O amigo cola e corre contra você. Não usa servidor.
- Os dois usam o mesmo carro, então habilidades e dinheiro não contam.
- O código tem conferência de erro, mas não impede trapaça de quem entende de programação.

## O que falta para o online ao vivo
1. Um servidor que junte os jogadores em salas e repasse posições (WebSocket). `arrancada` e `touge` já aceitam um rival vindo de fora pelo parâmetro `desafio`; ao vivo, a fita passa a chegar aos poucos.
2. Conta de jogador e carro guardado no servidor, para que ninguém invente dinheiro.
3. Troca de carros entre jogadores (brique online), só depois do item 2.
4. Moderação de nomes e regras de privacidade.
