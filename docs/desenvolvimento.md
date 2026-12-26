# Desenvolvimento

```bash
npm install
npm run build
```

O resultado é `dist/index.html`. Depois de mudar algo em `src/`, rode o build de novo e recarregue a página.

## Adaptar para outro lugar

1. **Medidas:** em `src/geometria.js`, `MED` guarda os raios, os lados e as alturas do deck, e `COZ` a posição da cozinha. O código conta com seis lados e um poste central; outro formato pede mudanças maiores.
2. **Data e coordenadas:** em `src/particular.js`.
3. **Layouts prontos:** em `src/moveis.js`.

## Cadastrar uma compra

Cada produto é uma linha em `src/compras.js`:

```js
{ id: 'vaso-cilindro', papel: 'vaso', nome: 'Vaso de vidro 20 cm', qtd: 12, diam: .1, alt: .2, cor: '#ffffff', vidro: true },
```

O `papel` diz onde ele entra na decoração; a lista completa é `PAPEIS`, em `src/arrumacao.js`. As medidas são em metros, e o desenho usa a medida e a cor informadas.

## Dados que não devem ser públicos

A data, o endereço e os links das compras do nosso casamento não estão aqui. Se você também quiser separar os seus:

1. Crie a pasta `pessoal/`, que o git já ignora.
2. Copie `src/particular.js` para `pessoal/particular.js` e preencha.
3. Rode `npm run build:pessoal`.

Isso gera `deck-3d.html`, também ignorado pelo git. **Não publique esse arquivo**, porque os dados ficam dentro dele.

## Publicar na Vercel

Importe o repositório e clique em **Deploy**. O `vercel.json` já informa o comando de build e a pasta de saída. A partir daí, cada envio para a branch `main` atualiza o site.
