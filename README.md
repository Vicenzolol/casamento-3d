# Casamento 3D

Vamos casar num deck de madeira à beira de um lago, e as perguntas começaram cedo. Cabem 60 pessoas? Quem vai ficar com o sol na cara às cinco da tarde? A noiva passa entre as mesas com o pai de um lado e a mãe do outro? Quantos metros de tecido faltam?

Dava para responder no papel. Preferimos montar o deck inteiro em 3D.

**[Abrir o deck no navegador](https://casamento-3d.vercel.app/)**

![O deck montado para 60 convidados](docs/imagens/montagem.jpg)

## O que dá para fazer

**Montar o salão.** Arraste mesas, cadeiras, buffet e mesa do bolo, tudo em tamanho real. A página avisa quando uma peça bate na outra ou sai do deck, e já vem com layouts prontos para 60 e 75 pessoas.

**Medir qualquer coisa.** A fita métrica vai de um ponto a outro, no piso ou no alto, gruda nos cantos das peças e mostra o vão livre entre elas. Ao selecionar uma peça, aparecem largura, profundidade e altura.

**Ver o sol de cada lugar.** Escolha o dia e a hora, e as sombras acompanham. Ao escolher uma cadeira, as laranjas estão no sol e as azuis, na sombra.

![Cadeiras no sol em laranja e na sombra em azul](docs/imagens/sol.jpg)

**Assistir à cerimônia.** Sente em qualquer cadeira e veja a entrada dos noivos, as alianças e a saída do ponto de vista daquele convidado.

![A cerimônia vista de uma das cadeiras](docs/imagens/cerimonia.jpg)

**Fechar a lista de compras.** O checklist conta o que a decoração escolhida pede, desconta o que já foi comprado e mostra o que falta. As flores do desenho são as que compramos, nas mesmas cores e quantidades.

![Checklist com o que precisa, o que temos e o que falta](docs/imagens/checklist.jpg)

## Rodar no seu computador

Você precisa do [Node.js](https://nodejs.org).

```bash
npm install
npm run build
```

Depois é só abrir `dist/index.html` com dois cliques. É um arquivo só, sem servidor.

## Atalhos

| Tecla | O que faz |
|---|---|
| `Q` e `E` | giram a peça selecionada |
| Setas | movem a peça 5 cm |
| `Shift` + clique | seleciona mais de uma peça |
| `Ctrl` + `D` | duplica |
| `Delete` | apaga |
| `Ctrl` + `Z` e `Ctrl` + `Y` | desfaz e refaz |
| `M` | abre e fecha a fita métrica |
| `H` | esconde os painéis |
| `F` | deixa só a cena na tela |
| `W` `A` `S` `D` | andam pelo deck, no modo Andar |
| `E` | senta na cadeira ao lado ou levanta |
| Espaço | começa ou pausa a cerimônia |

## Bom saber

- O que você muda fica salvo só no seu navegador. Para levar a outro aparelho, use **Exportar** e **Importar**.
- Se o computador engasgar, ligue o **Modo leve**.
- As medidas do deck vieram do local, mas algumas, como a altura da beirada do telhado e o tamanho da cozinha, foram estimadas por foto.

## Por dentro

JavaScript puro e [Three.js](https://threejs.org), empacotados com [esbuild](https://esbuild.github.io). Não há modelos 3D prontos: das cadeiras às hortênsias, tudo é desenhado por código.

- [Como funciona](docs/como-funciona.md): o que cada arquivo faz e como as contas são feitas
- [Desenvolvimento](docs/desenvolvimento.md): como adaptar para o seu espaço, cadastrar compras e publicar
