# Como funciona

A cena usa metros. O centro do deck é a origem: `x` cresce para o leste, `z` para o sul e `y` para cima. Com o norte no lugar certo, o sol calculado bate onde bateria de verdade.

## Os arquivos

| Arquivo em `src/` | O que tem |
|---|---|
| `principal.js` | junta tudo: câmera, painéis, teclado, arrastar peças, salvar |
| `geometria.js` | medidas do deck, posição do sol, testes de colisão |
| `cenario.js` | deck, telhado, lago, vegetação, cozinha |
| `moveis.js` | móveis em tamanho real e os layouts prontos |
| `medidas.js` | fita métrica e tamanho das peças |
| `decoracao.js` | flores, toalhas, louça, bolo, lanternas |
| `arrumacao.js` | as decorações e a conta do que cada uma consome |
| `compras.js` | o que já foi comprado, com medida e cor |
| `pessoas.js` | noivos, pais, pastor, crianças e convidados |
| `cerimonia.js` | o roteiro da cerimônia e os caminhos entre as mesas |
| `imagem.js` | sombra de contato, brilho das lâmpadas, suavização |
| `particular.js` | data, local e compras; aqui só com valores neutros |
| `modelo.html` | a página e o estilo |

## O deck não é um hexágono perfeito

Medimos do poste central até cada um dos seis postes e de um poste ao outro. Os ângulos saem da lei dos cossenos. Como medida com trena nunca fecha exatamente em 360 graus, a diferença é repartida entre os seis lados.

## O sol

A posição vem das fórmulas da NOAA, a partir da data, da hora e das coordenadas. Para saber se alguém está no sol, a página verifica se há telhado ou árvore entre o sol e a cabeça da pessoa sentada.

O horário é o de Brasília (UTC-3). Para outro fuso, ajuste a função `sol` em `geometria.js`.

## A cerimônia

O piso vira uma grade de 10 cm, e cada ponto guarda a distância até o móvel mais próximo. Sobre ela, a página procura o caminho mais curto sem raspar nas mesas. Se o corredor não comporta três pessoas lado a lado, os pais entram logo atrás.

Mudou uma mesa de lugar? O caminho é refeito.

## A lista de compras

Cada decoração é uma receita: que toalha usa, o que vai no centro da mesa, o que pende do teto. A receita é aplicada ao layout aberto, e daí sai a quantidade de cada item. O estoque de `compras.js` é distribuído pelas mesas, e o que não foi coberto aparece como falta.

Com tecido, a conta considera a largura do rolo, porque duas tiras estreitas podem sair do mesmo pedaço.
