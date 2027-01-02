# Rei do Rolo

Simulador de compra e venda de carros com corrida, golpes e memes de marketplace. Roda no navegador, em celular e computador. O jogo abre em `rolo.html`; o código dele fica em `rolo/`, e o motor (Goiaba) em `motor/`. Para jogar: https://rafaelroriz-age.github.io/rei-do-rolo/ (publicado sozinho a cada envio para `main`). O que falta antes de vender está em [docs/PENDENCIAS.md](docs/PENDENCIAS.md).

## Motor Goiaba

Motor de jogos retrô em JavaScript puro, 2D e falso 3D: sem dependências e sem etapa de build. Tela de 256×192, paleta de 32 cores, 60 passos por segundo.

## Rodar

```
python -m http.server 8000
```

Abra `http://localhost:8000`. Precisa de um servidor local porque o navegador não carrega módulos ES direto do disco. Os testes usam Node 20 ou mais novo: `npm test`.

## Pastas

| Caminho | O que tem |
| --- | --- |
| `motor/superficie.js` | Desenho: formas, sprites, texto, giro e escala |
| `motor/tela.js` | Vídeo: degradê por linha, reflexo, luz, paleta |
| `motor/mapa.js` | Mapa de tiles e colisão |
| `motor/mundo.js` | Entidades, roteiros, câmera, partículas, sorteio |
| `motor/controles.js` | Teclado, controle e toque |
| `motor/som.js` | Sintetizador e músicas |
| `motor/folha.js` | Folhas de sprites externas e animações |
| `motor/estrada.js` | Estrada: física, curvas e o desenho em falso 3D |
| `motor/cel.js` | Mundo 3D em cel shading (WebGL2): luz em faixas, contorno a tinta, sombra |
| `motor/raios.js` | Primeira pessoa (raycaster) |
| `motor/motor.js` | Laço principal, cenas, pausa, recordes |
| `motor/ui.js` | Botões e textos na tela, com toque, mouse ou direcional |
| `rolo/` | Rei do Rolo, o simulador de carros |
| `jogos/` | Cinco jogos completos e os exemplos da oficina |
| `testes/` | Testes, incluindo robôs que jogam a fase do tatu, a corrida e o casarão até o fim |

## Rei do Rolo

`rolo.html` abre o simulador de compra e venda de carros. As regras (preços, golpes, defeitos, peças) ficam em `rolo/regras.js`, sem desenho nenhum: é o lugar para mexer no equilíbrio. As frases e memes dos anúncios ficam em `rolo/memes.js`, em listas simples de editar. As telas ficam em `rolo/jogo.js`.

- **Salvamento:** três espaços, cada um com uma cópia do dia anterior. O arquivo leva um número de versão (`VERSAO` em `regras.js`); ao mudar o formato, aumente o número e complete o que falta em `migra()`.
- **Em pé ou deitado:** o jogo usa 256×440 em janela estreita e 512×288 em janela larga. As telas são desenhadas uma vez só, em pé; no modo deitado, a linha `corte` de cada cena separa o que vai para a coluna da esquerda e o que vai para a da direita. As corridas desenham direto nos dois formatos.
- **Primeiro negócio guiado:** `rolo/guia.js` olha a situação do jogo e devolve a dica e o botão que deve piscar.
- **Pintura e visual tunado:** `rolo/visual.js` repinta a lataria rebaixa e coloca aerofólio e rodas douradas em cima dos sprites, sem precisar de desenho novo. A cor sorteada fica em `cor` no carro.
- **Um carro só em todos os ângulos:** `rolo/volume.js` junta o desenho de lado, o de traseira e a foto num modelo de volume. Dele saem a vista de cima (32 direções) e o carro atravessado na derrapagem, já com a pintura e as peças. As câmeras das fotos foram medidas com `node ferramentas/mede_fotos.mjs carros.raw`.
- **Loja de tuning:** as peças das folhas de referência ficam em `rolo/tuning.js`, cada uma num encaixe (asa, capô, roda...); instalar troca a que estava lá e o balcão paga 40% pela antiga. A tela está em `loja.js` e o visual 3D de cada peça, em `carros3d.js`. Abre pela garagem ou pela oficina.
- **Piloto:** `rolo/piloto.js` tem o guarda-roupa e o que cada equipamento faz (casco, cinto, luvas, ferramentas, celular); `gente3d.js` monta o boneco em 3D, que dirige o carro no Postinho e não desce dele. Os desenhos das duas folhas entram no atlas com `python3 ferramentas/recorta_extras.py`.
- **Carros novos:** `rolo/carrocerias.js` monta 12 modelos cortando e emendando os desenhos da folha (picape, perua, limusine, monster...). Para criar outro, escreva como ficam o lado e a traseira e dê nome e preço em `MODELOS`; a foto e os ângulos são gerados sozinhos.
- **Carros nacionais:** 12 modelos vindos de uma folha própria (`NACIONAIS` em `regras.js`). Cada um tem também a versão batida, que aparece no leilão, e a preparada, que aparece com duas peças ou mais. A tabela `KIT`, em `carrocerias.js`, diz quais rodas, adesivos e aerofólio a versão preparada leva de lado e de costas.
- **Passageiras e personagens:** a lista `GENTE`, em `passageiros.js`, liga cada nome aos desenhos em pé, acenando, sentada e contrariada. As falas vão para o feminino em `fala()`, no fim de `memes.js`.
- **Modo história:** `rolo/historia.js` tem os oito capítulos: falas, tarefas (cada uma é uma função que olha o jogo), cenas com escolha e o confronto que fecha o capítulo. Três finais: malandro, honesto e lenda do bairro (honesto com 12 missões ou mais).
- **Missões do bairro:** `rolo/missoes.js` tem 16 histórias paralelas, em passos (tarefa, pergunta, escolha, entrega de carro, corrida, investigação). Ficam no Boteco, até três por vez.
- **Ritmo da história:** `node ferramentas/historia.mjs` mostra em que dia cada tipo de jogador chega a cada capítulo; a última medição está em `docs/ritmo-historia.txt`.
- **Nomes:** todo personagem é inventado. A regra está em `docs/MEMES.md`.
- **Trabalhos:** app e entregas em `cidade.js` (passageiros e conversas em `passageiros.js`), guincho e lava-jato em `bicos.js`, posto, manobrista e bancada de mecânico em `servicos.js`. O corujão é o app de madrugada (`noite: true`). Cada dia um serviço está em alta e repetir no mesmo dia paga menos.
- **Madrugada:** `rolo/noite.js` tem a lista de corridas ilegais (`MADRUGADA`: aposta, prêmio e risco), a luz do farol e a fuga. O risco, a multa, o pátio e a fama de procurado são contas de `regras.js` (`risco`, `multaRacha`, `autua`, `resgate`). São três saídas por noite (`NOITE_MAX`).
- **Virar a noite:** `viraNoite`, `limiteNoite` e `cafe`, em `regras.js`. Dá saídas extras e oficina aberta; de manhã, `sono` fecha o olho no meio dos jogos (`comSono`, em `noite.js`).
- **Selos dos anúncios:** `SELOS`, no fim de `memes.js`, traz etiqueta, explicação e frases ("relíquia", "filé de motor", "só pra rodar"...). O que cada um muda no carro está em `aplicaSelo`, em `regras.js`.
- **Leilão:** o tempo do martelo está em `MARTELO`, em passos (60 por segundo).
- **Desgaste e batidas:** `PARTES`, `batida()` e `desgasta()` em `regras.js`. Frente, lados e traseira amassam de verdade no desenho (`visual.js`).
- **Impostos:** opcionais em cada jogo novo. Prazos, valores e isenção de carro antigo ficam em `regras.js` (`CICLO`, `IPVA`, `ANTIGOS`). São valores de jogo, não a tabela real.
- **Cidade:** o menu é a cidade em 3D vista do alto (`mapa.js`), com cada opção em um lugar. Sem 3D, ou se a pessoa preferir, fica a lista de botões.
- **Postinho:** a mesma cidade em mundo aberto (`postinho.js`): dirigir livre, três rachas por dia, zerinho, volta contra o relógio, entrega, radares, 12 adesivos escondidos e os amigos da sala ao vivo. `bairro.js` traz ruas, lugares, paredes, rotas e trânsito.
- **Modalidades:** arrancada e som automotivo de lado (`lateral.js`), touge e circuito em falso 3D (`serra.js`, `corridas.js`), borrachão visto de cima (`iso.js`). Entradas, prêmios e metas de cada nível ficam no começo de cada arquivo. `testes/pilotos.mjs` tem robôs que jogam todas, úteis para conferir a dificuldade depois de mexer.
- **Drift:** `rolo/drift.js`. Cada pista é uma lista de retas e curvas em `DRIFT`, com o alvo de pontos. São duas passadas: solo e batalha atrás do rival. As notas saem de `nota()`.
- **Opções:** volume da música e dos efeitos, corridas mais fáceis, tela tremendo, lado dos botões, vibração e troca de teclas.

A arte está em `rolo/carros.png` + `rolo/carros.json`, no formato do TexturePacker, com fundo transparente. O mesmo par funciona no Phaser: `this.load.atlas('carros', 'carros.png', 'carros.json')`. Para refazer a partir das folhas originais: `python ferramentas/recorta_atlas.py PASTA rolo/carros` (precisa de numpy, scipy e Pillow). Os nacionais e as passageiras entram depois, por cima desse atlas: `cd ferramentas && python recorta_nacionais.py VEICULOS.jpg PASSAGEIRAS.jpg ../rolo/carros ../rolo/carros`. A traseira reta dos nacionais é montada a partir da vista frontal, porque a folha só traz a traseira em 3/4.

## Um jogo mínimo

```html
<canvas id="tela" style="width:768px;image-rendering:pixelated"></canvas>
<script type="module">
import { Engine } from './motor/index.js';

const jogo = E => {
  let x = 120, y = 90;
  return {
    update() { x += E.input.x * 2; y += E.input.y * 2; },
    draw(s) { s.clear(2); s.ball(x, y, 8, 8, [10, 11, 12, 13]); s.text('Olá!', 128, 20, 7, { align: 'center' }); },
  };
};

const E = new Engine({ canvas: document.getElementById('tela') }).load(jogo).start();
addEventListener('keydown', () => E.sound.unlock());
</script>
```

Um jogo é uma função que recebe o motor e devolve a primeira cena. Uma cena é um objeto com `init`, `update` e `draw`, todos opcionais. Para trocar de cena, use `E.go(outraCena)`.

## Usar folhas de sprites externas

```js
export default async E => {
  const heroi = await E.sheet('folhas/heroi.png', {
    w: 32, h: 32,                       // tamanho do quadro no arquivo
    margin: 0, spacing: 0,              // borda da folha e espaço entre quadros
    anims: { parado: '0', andar: { frames: '1-6', fps: 10 }, pular: { frames: '7-9', fps: 12, loop: false } },
  });
  const a = heroi.play('andar');
  return { update() { a.update(); }, draw(s) { s.clear(2); s.sprite(a.img, 100, 80); } };
};
```

- **Aseprite:** exporte com File > Export Sprite Sheet, marque JSON Data e Tags, e use `{ json: 'folhas/heroi.json' }`. Tempos e animações vêm junto. O JSON do TexturePacker também serve.
- **Sem tamanho nem JSON:** o motor acha sozinho os desenhos separados por espaço vazio.
- **Fundo colorido:** `key: 'corner'` tira a cor do canto; `key: '#ff00ff'` tira uma cor certa; `tolerance` dá folga.
- **Arte grande ou ampliada:** `reduce: 4` diminui quatro vezes. A tela do jogo tem 256×192.
- **Cores:** a folha mantém as próprias cores. Cabem 191 cores importadas por jogo, até 96 por folha (mude com `colors`); acima disso o motor aproxima. `colors: 'goiaba'` usa só as 32 do motor. Não há transparência parcial.
- **Quadros soltos:** `folha.frames[3]` é uma imagem comum. Serve de bloco no `TileMap`, de `tex` no `Raycaster` e de objeto na `Road`.

Na página, a seção "Folhas de sprites" faz esses ajustes na tela, e "Copiar código" entrega a chamada pronta para o seu projeto.

## Mundo 3D em cel shading

As corridas do Rei do Rolo têm um mundo 3D de verdade atrás dos pixels. `motor/cel.js` desenha em WebGL2 numa segunda tela, com luz em faixas, contorno a tinta, sombra e faróis. `rolo/mundo.js` traz os cenários, as árvores, os prédios e as placas. `rolo/carros3d.js` esculpe os 89 carros: o contorno vem do desenho de lado (`rolo/perfis.js`, medido por `ferramentas/mede_perfil.py`) e os detalhes vêm da ficha de cada modelo. Pintura, peças, preparação e batidas aparecem no modelo. Garagem, anúncios e as outras provas continuam com os sprites, e o painel continua em pixels, por cima.

Cada carro sai em duas versões: a de perto, com vidro transparente, bancos, volante, faróis com lente e rodas que giram e esterçam, e uma leve para quem está longe (`esculpe(c, preparado, { longe: true })`). Quem dirige é um boneco de `rolo/gente3d.js`, que também monta o elenco a pé do Postinho (`ELENCO`).

Os modelos são esculpidos num processo à parte (`rolo/forja.js`), para a corrida não engasgar quando aparece um carro novo; onde isso não é permitido, o jogo esculpe sozinho, um por quadro. A resolução do mundo desce e volta a subir conforme o aparelho.

Para ver os carros sem jogar, abra `ferramentas/carros3d.html?m=h1,c4&ang=30` num servidor local.

- Pista com `r.tema` sai em 3D; pista sem tema continua no falso 3D.
- Sem WebGL2, ou com "Mundo 3D" desligado nas Opções, a corrida volta sozinha para o falso 3D. As regras e a física são as mesmas.
- Se os quadros demoram, a resolução do mundo cai sozinha.

`python3 ferramentas/limpa_sprites.py entrada.png saida.png` limpa uma folha de carros: halo cinza, sombra serrilhada, pixels soltos e pneus de cor errada. Os quadros ficam no mesmo lugar e do mesmo tamanho.

## Falso 3D

```js
// Estrada: x vai de -1 a 1; z é a distância
const r = new Road().add(100).add(80, { curve: 4 }).add(60, { hill: 3000 });
r.prop(40, arvore, 1.8, 2000);
r.draw(s, { x: 0, z }, [{ img: rival, x: .3, z: z + 3000, size: 900 }]);

// Primeira pessoa: um TileMap comum, com `tex` na legenda dos blocos sólidos
const ray = new Raycaster({ map, floor, ceil, fog: 9 });
ray.draw(s, { x: p.x, y: p.y, angle }, [{ x: 80, y: 40, img: fantasma, size: .8 }]);

// Chão que gira: qualquer imagem, como um mapa inteiro
s.floor(map.bake(), { x, y, angle, height: 30, horizon: 70 }, { fog: [14, 400] });
```

## Cores

As cores vão de 0 a 31 (`motor/paleta.js`). Os índices 32 a 63 ficam livres para degradês: chame `E.screen.gradient(40, [[0, 28], [192, 14]])` no `init` da cena e pinte o fundo com a cor 40.

## Próximos passos possíveis

- Editor visual de fases, usando blocos das folhas importadas
- Importar mapas do Tiled
- Dois jogadores no mesmo aparelho

**Folhas JDM, Nordic e clássicos.** Mais 24 carros (`ferramentas/recorta_jdm.py`), cada um com lado, anúncio, traseira, batido de leilão e preparado. O leilão só sorteia sucata que o dinheiro do jogador alcança. Antes de publicar em loja: os desenhos nórdicos lembram emblemas de marca real na grade e precisam de revisão.

**Folhas dos ícones e dos hot hatches.** Mais 24 carros (`python3 ferramentas/recorta_hatches.py ICONES.png HATCHES.png ATLAS SAIDA`), de populares a hipercarros e lendas de rali. Os preços saem da força e da aderência de cada carro (`exp(8.1 + pot×0.4 + ader×0.13) × 0.85`), com um ajuste por raridade; os antigos que estavam muito fora dessa curva foram aproximados dela.

**Marcas** (`rolo/marcas.js`). Onze marcas inventadas. Cada uma muda o preço do conserto e a procura; vender 3 carros da mesma vira freguês.

**Habilidades e famas** (`rolo/talentos.js`). Quatro árvores (Graxa, Volante, Lábia, Rua) de seis nós, com experiência pelo que você faz, e cinco famas ruins que pegam e saem. `observa()` roda a cada salvamento.

**Copas** (`rolo/copas.js`): sete copas de três etapas, com regra de entrada e pontos. **Swap e acerto** (`rolo/swap.js`): motor, câmbio, tração e regulagem. **História** (`rolo/historia.js`): cenas e escolhas em `CENAS`. **Dificuldade**: `dificuldade()` em `regras.js`, conforme o imposto. **Com os amigos**: [docs/MULTIPLAYER.md](docs/MULTIPLAYER.md).

**Multiplayer** (`rolo/turma.js`, `sala.js`, `rede.js`, `festa.js`, `amigos.js`): 12 provas e quatro copas, em sala online de até 6, no mesmo aparelho ou por código. Na sala, cada um leva o próprio jogo salvo para o Postinho: disputas de rua e de pista valendo dinheiro (`banca.js`), e rolo de carro e dinheiro entre dois (`troca.js`, `role.js`). Como funciona e os limites: `docs/MULTIPLAYER.md`.

**Moi Chapa Pro Max** (`rolo/chapa.js`): modo livre de festa com seis modos em arena 3D, com robôs que completam a turma até 6 e jogo online na sala (eventos ao vivo pela sala, protocolo 3). Grau no Ar (rampa, mortal, capotada, pousar no alvo), Carro Voador (tiro no ar), Lata Velha Wars (destruição), Empurra-Empurra (derrubar da plataforma que encolhe), Batata Quente (bomba que passa na encostada) e Chão de Isopor (três andares de ladrilhos que caem). Treino solo em Com amigos; na sala, um modo ou a playlist dos seis.

**Nome Sujo, o modo roguelike** (`rolo/rogue.js` regras, `rolo/cartas.js` cartas, `rolo/sujeira.js` telas). Nove cobranças, uma a cada 3 dias; depois de cada uma, uma carta e a semana seguinte. Tudo que muda conta passa por `fx(g, chave)`, que vale 1 fora do modo. O que fica entre partidas (moral, personagens, zica, álbum) está em `rolo-legado`.

**Mercado, acontecimentos e encomendas** (`rolo/eventos.js`), nos dois modos.

**Equilíbrio.** `node ferramentas/economia.mjs` mede o ritmo do dinheiro e `node ferramentas/economia_rogue.mjs` a taxa de vitória do robô. Rode depois de mexer em preço, conserto ou carta. Alvo do robô caprichado: uns R$ 30 mil no dia 10 e R$ 200 mil no dia 30; Nome Sujo entre 45% e 70% sem zica e abaixo de 10% na zica 8.

## Decisões

- **27/12/2026:** a Steam fica para depois. Por ora o jogo é feito e testado no navegador. Antes de retomar, falta registrar com que ferramenta e licença as folhas de arte foram feitas.

## Marketplace e memes

- `rolo/memes.js`: todas as frases. Para pôr um meme novo, acrescente na lista certa, entre aspas.
- `rolo/anuncio.js`: fotos com pista, descrição, vendedor e comentários de cada anúncio.
- `rolo/fotos.js`: pinta as fotos com o próprio carro do jogo.
- `rolo/mercado.js`: as telas do Rolo Fácil.
- `docs/MEMES.md`: a auditoria, com o que existia, o que entrou e o que falta.

