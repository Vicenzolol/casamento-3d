// O que muda de um casamento para outro e não precisa ser público. Aqui ficam só valores neutros;
// os de verdade vão em pessoal/particular.js, que o git ignora (veja docs/desenvolvimento.md).
export const PARTICULAR = {
  data: null,                          // 'AAAA-MM-DD'; sem data, a página abre no dia de hoje
  lugar: { lat: -21.1, lon: -40.9 },   // aproximado: para o sol, alguns quilômetros não fazem diferença
  compras: {},                         // { 'id-do-produto': { preco, link, obs, conferido } }
};
