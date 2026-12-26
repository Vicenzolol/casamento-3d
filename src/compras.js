import { PARTICULAR } from './particular.js';

// O que já temos para o casamento. Um registro por produto, preenchido depois de abrir o link e conferir como ele é.
// qtd: unidades (ou metros, quando for tecido, guirlanda ou varal); null = existe, mas falta confirmar quantos.
// garante: quem fornece; o item conta como resolvido, na quantidade que a arrumação pedir
// Medidas em metros. O desenho em 3D usa a medida e a cor daqui:
//   papel   o que ele faz na arrumação (lista em PAPEIS, arrumacao.js)
//   cor     '#rrggbb'            vidro   true ou false
//   diam    diâmetro             alt     altura
//   perfil  contorno de peça redonda, da base para cima: [[raio, altura], ...]; deixa vaso, castiçal ou taça iguais ao produto
//   larg    largura do tecido    comp    comprimento, só para peça pronta (toalha ou trilho já cortado, guirlanda de 2 m)
//   forma   nas flores: 'hortensia' ou 'rosa'
// Exemplo:
//   { id: 'vaso-cilindro', papel: 'vaso', nome: 'Vaso cilíndrico de vidro 20 cm', qtd: 12, diam: .1, alt: .2, perfil: [[.05, 0], [.05, .2]], cor: '#ffffff', vidro: true,
//     preco: 19.9, link: 'https://...', foto: 'midia/produtos/vaso-cilindro.jpg', conferido: '2026-12-26', obs: '' }
const LISTA = [
  { id: 'local-mesa', papel: 'mesa', nome: 'Mesa preta 70×70 do local', cor: '#1d1e20', qtd: null, garante: 'do local, quantidade certa' },
  { id: 'local-cadeira', papel: 'cadeira', nome: 'Cadeira preta do local', cor: '#1d1e20', qtd: null, garante: 'do local, quantidade certa' },
  { id: 'local-buffetg', papel: 'buffetg', nome: 'Mesa do buffet, do local', qtd: null, garante: 'do local' },
  { id: 'local-buffet', papel: 'buffet', nome: 'Mesa de buffet, do local', qtd: null, garante: 'do local' },
  { id: 'buffet-prato', papel: 'prato', nome: 'Pratos do buffet', qtd: null, garante: 'o buffet fornece' },
  { id: 'buffet-talher', papel: 'talher', nome: 'Talheres do buffet', qtd: null, garante: 'o buffet fornece' },
  { id: 'buffet-copo', papel: 'copo', nome: 'Copos do buffet', qtd: null, garante: 'o buffet fornece' },
  { id: 'buffet-rechaud', papel: 'rechaud', nome: 'Rechauds do buffet', qtd: null, garante: 'o buffet fornece' },
  { id: 'mesa-pastor', papel: 'mesaaltar', nome: 'Mesa do pastor', qtd: 1 },
  { id: 'estante', papel: 'estante', nome: 'Estante das lembrancinhas', qtd: 1 },
  { id: 'ali-hort-24', papel: 'hortensia', nome: 'Hortênsia toque real azul, kit com 12 flores', qtd: 36, cor: '#94b8e8', diam: 0.104 },
  { id: 'ali-hort-toque', papel: 'hortensia', nome: 'Hortênsia toque realista', qtd: 1, cor: '#8fbdee' },
  { id: 'ali-hort-seda', papel: 'hortensia', nome: 'Hortênsia de seda azul, 10 pacotes com 9', qtd: 90, cor: '#94b8e0' },
  { id: 'ali-hort-buque', papel: 'hortensia', nome: 'Hortênsia de seda azul com folhas (9 un)', qtd: 9, cor: '#9cc0dc' },
  { id: 'shein-hort', papel: 'hortensia', nome: 'Hortênsia azul-acinzentada, pacote com 6', qtd: 6, cor: '#7f97ae', diam: 0.14 },
  { id: 'ali-rosa-cravo', papel: 'rosa', nome: 'Rosas e cravos amarelo-claro (3 buquês)', qtd: 27, cor: '#f3dd92' },
  { id: 'ali-rosa-branca', papel: 'rosab', nome: 'Rosas champanhe de seda, pacote com 50', qtd: 100, cor: '#f5e9cc', diam: 0.07 },
  { id: 'temu-peonia', papel: 'peonia', nome: 'Cabeças de peônia champanhe, pacote com 20', qtd: 20, cor: '#efdcbc', diam: 0.14, forma: 'rosa' },
  { id: 'ali-eucalipto', papel: 'folhagem', nome: 'Ramos de eucalipto variados', qtd: 60 },
  { id: 'temu-folhas', papel: 'folhagem', nome: 'Ramos de folhas verdes de 18 cm', qtd: 80 },
  { id: 'ali-guirlanda', papel: 'guirlanda', nome: 'Guirlanda de eucalipto', qtd: 1, comp: 1.8, cor: '#6f8a6a' },
  { id: 'ali-vela-flutuante', papel: 'vela', nome: 'Velas flutuantes marfim, pacote com 20', qtd: 20, diam: .045, alt: .025, cor: '#f4efe4' },
  { id: 'ali-vaso-p', papel: 'vasoagua', nome: 'Vaso cilíndrico de acrílico P (19 cm)', qtd: 2, diam: 0.095, alt: 0.19, perfil: [[0.0475, 0], [0.0475, 0.19]], cor: '#ffffff', vidro: true },
  { id: 'ali-vaso-m', papel: 'vasoagua', nome: 'Vaso cilíndrico de acrílico M (24,5 cm)', qtd: 2, diam: 0.095, alt: 0.245, perfil: [[0.0475, 0], [0.0475, 0.245]], cor: '#ffffff', vidro: true },
  { id: 'ali-vaso-g', papel: 'vasoagua', nome: 'Vaso cilíndrico de acrílico G (29,5 cm)', qtd: 2, diam: 0.1, alt: 0.295, perfil: [[0.05, 0], [0.05, 0.295]], cor: '#ffffff', vidro: true },
  { id: 'shein-vaso-vime', papel: 'vasog', nome: 'Vaso de vime trançado', qtd: 2, diam: .15, alt: .22, perfil: [[.05, 0], [.075, .12], [.04, .19], [.05, .22]], cor: '#b9854a' },
  { id: 'ali-fileira-branca', papel: 'fileira', nome: 'Fileira de flores brancas de 1 m (mesa ou arco)', qtd: 1 },
  { id: 'ali-glicinia', papel: 'glicinia', nome: 'Glicínia pendente azul de 1,20 m, 5 cachos', qtd: 6, cor: '#a3bce6' },
  { id: 'ali-glicinia-b', papel: 'glicinia', nome: 'Glicínia pendente branca de 1,20 m, 5 cachos', qtd: 6, cor: '#f6f3ea' },
  { id: 'ali-mosquitinho', papel: 'mosquitinho', nome: 'Mosquitinho branco, pacote com 130', qtd: 130 },
  { id: 'shein-gipsofila', papel: 'mosquitinho', nome: 'Gipsófila natural seca de haste curta, caixa com 50', qtd: 50 },
  { id: 'shein-gips-cris', papel: 'mosquitinho', nome: 'Gipsófila e crisântemo azul e branco, 10 peças', qtd: 10, cor: '#b4cdf0' },
  { id: 'shein-espuma', papel: 'rolinho', nome: 'Espuma floral em rolinho, 21 peças', qtd: 21 },
  { id: 'ali-espuma-arco', papel: 'espuma', nome: 'Haste de espuma flexível de 4 cm, 4 hastes de 2 m', qtd: 8 },
  { id: 'ali-lanterna-1', papel: 'lanterna', nome: 'Lanterna solar trançada, modelo 1 (balão)', qtd: 2 },
  { id: 'ali-lanterna-2', papel: 'lanterna', nome: 'Lanterna solar trançada, modelo 2 (cilindro)', qtd: 2 },
  { id: 'ali-borboletas', papel: 'borboleta', nome: 'Borboletas transparentes, pacote com 30', qtd: 30 },
  { id: 'ali-perolas', papel: 'outro', nome: 'Pérolas bege de 12 mm sem furo, pacote com 50', qtd: 50 },
  { id: 'temu-porta-cartao', papel: 'portacartao', nome: 'Porta-cartão dourado em forma de coração', qtd: 36, cor: '#d9b355' },
  { id: 'temu-taca-champanhe', papel: 'vasinho', nome: 'Copo alto de champanhe sem haste, plástico PET', qtd: 6, diam: .065, alt: .15, perfil: [[.022, 0], [.032, .045], [.028, .15]], cor: '#ffffff', vidro: true },
  { id: 'temu-copo-canelado', papel: 'vasinho', nome: 'Copo baixo canelado, plástico PET', qtd: 6, diam: .085, alt: 0.085, perfil: [[0.033, 0], [0.0425, 0.028], [0.034, 0.085]], cor: '#ffffff', vidro: true },
  { id: 'shopee-potes', papel: 'pote', nome: 'Potes de plástico das lembrancinhas, pacote com 30', qtd: 30 },
  { id: 'shopee-boleira-g', papel: 'boleira', nome: 'Boleira grande do kit, madeira com base de arame', qtd: 0, diam: .26, alt: .22, cor: '#c9a24e', tampo: '#d9b98a' },
  { id: 'shopee-doceiras', papel: 'doceira', nome: '4 boleiras menores e 1 escadinha do mesmo kit', qtd: 0, cor: '#c9a24e', tampo: '#d9b98a' },
  { id: 'shopee-tag', papel: 'tag', nome: 'Tags de acrílico personalizadas de 2 cm (lembrancinha)', qtd: 50 },
  { id: 'shopee-varal', papel: 'varal', nome: 'Varal de 40 m com 40 lâmpadas, luz quente', qtd: 40 },
  { id: 'shopee-flamula', papel: 'versiculo', nome: 'Flâmula personalizada de tecido', qtd: 1, larg: .6, comp: 1.2 },
  { id: 'shopee-argolas', papel: 'argola', nome: 'Argolas de chaveiro com corrente e elo', qtd: 50 },
  { id: 'shopee-adesivo', papel: 'adesivo', nome: 'Adesivos transparentes com letras douradas', qtd: 50 },
  { id: 'shopee-gel', papel: 'outro', nome: 'Bolinhas de gel incolores, kit com 6.000', qtd: 2 },
  { id: 'ali-petalas', papel: 'outro', nome: 'Pétalas de rosa artificiais branco-creme, pacote com 500', qtd: 1 },
  { id: 'shopee-cetim', papel: 'outro', nome: 'Cetim branco, 3 m × 1,50 m de largura', qtd: 1 },
  { id: 'shopee-fita', papel: 'outro', nome: 'Fita de cetim personalizada branca com dourado, 30 mm × 10 m', qtd: 1 },
  { id: 'balcao', papel: 'aparador', nome: 'Balcão de madeira maciça, 4 portas e 4 gavetas', qtd: 1, cor: '#ede8dc', tampo: '#8a4f2c' },
];
// Preço, link e observações de cada compra não ficam no repositório: entram pela versão pessoal (docs/desenvolvimento.md)
export const COMPRAS = LISTA.map(p => ({ ...p, ...PARTICULAR.compras[p.id] }));
