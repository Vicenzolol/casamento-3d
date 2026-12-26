// Arrumações: o que cada uma usa, como o estoque se distribui pelas mesas e o que falta comprar.
// Aqui não há desenho: montar() devolve a ficha de cada peça (desenhada em decoracao.js) e as linhas do checklist.
import { TIPOS, CORES, girar } from './moveis.js';
import { alturaTelhado } from './geometria.js';

const M = 'Móveis', T = 'Tecidos', P = 'Mesa posta', F = 'Flores', V = 'Vasos, velas e luz', C = 'Cerimônia e bolo';
export const CATS = [M, T, P, V, F, C];
// base = indispensável: entra na conta mesmo na arrumação "só com o que temos"
export const PAPEIS = {
  mesa: { n: 'Mesas 70×70 cm', cat: M, base: 1 }, cadeira: { n: 'Cadeiras', cat: M, base: 1 },
  mesaaltar: { n: 'Mesa do pastor', cat: M, base: 1 }, aparador: { n: 'Mesa ou aparador do bolo', cat: M, base: 1, det: '1,49 × 0,41 m' },
  buffetg: { n: 'Mesa do buffet de 3,60 m', cat: M, base: 1, det: 'ou duas de 1,80 m juntas' }, buffet: { n: 'Mesa de buffet de 1,80 m', cat: M, base: 1 },
  arco: { n: 'Arco do altar', cat: M }, sofa: { n: 'Sofá', cat: M }, som: { n: 'Caixa de som com tripé', cat: M, base: 1 },
  toalha: { n: 'Tecido para toalha das mesas', cat: T, un: 'm' }, trilho: { n: 'Tecido para trilho de mesa', cat: T, un: 'm' },
  toalhab: { n: 'Tecido para toalha do buffet', cat: T, un: 'm', det: 'largura de 2 m ou mais para cobrir até perto do chão' }, passadeira: { n: 'Passadeira do caminho da noiva', cat: T, un: 'm', det: '1 m de largura' },
  sousplat: { n: 'Sousplats', cat: P, det: 'um por lugar' }, prato: { n: 'Pratos rasos', cat: P, base: 1 }, talher: { n: 'Pares de garfo e faca', cat: P, base: 1 },
  guardanapo: { n: 'Guardanapos de tecido', cat: P }, taca: { n: 'Taças', cat: P }, copo: { n: 'Copos', cat: P, base: 1 }, rechaud: { n: 'Rechauds para as massas', cat: P, base: 1 },
  vaso: { n: 'Vasos de mesa', cat: V }, vasog: { n: 'Vasos maiores', cat: V, det: 'altar e mesa do bolo' }, vasinho: { n: 'Vasinhos ou garrafinhas', cat: V },
  mosquitinho: { n: 'Mosquitinho e gipsófila', cat: F, un: 'hastes', det: 'junto das hortênsias' }, fileira: { n: 'Fileira de flores brancas de 1 m', cat: F, det: 'na mesa do pastor' }, lanterna: { n: 'Lanternas trançadas', cat: V, det: 'penduradas no teto, em cima do bolo' },
  cabo: { n: 'Corda ou arame para a carreira de flores do teto', cat: V, un: 'm', det: 'só o comprimento das fileiras; somar o que desce das vigas' },
  espuma: { n: 'Haste de espuma para prender as flores', cat: F, un: 'm', det: 'na carreira do teto' }, rolinho: { n: 'Espuma floral em rolinho', cat: F, un: 'peças', det: 'no teto e nos vasos ao lado do bolo' },
  castical: { n: 'Castiçais', cat: V }, vela: { n: 'Velas', cat: V }, varal: { n: 'Varal de luzes', cat: V, un: 'm', det: 'com 1 lâmpada por metro' }, suporte: { n: 'Suportes para arranjo suspenso', cat: V, det: '2 m cada, com corda' },
  hortensia: { n: 'Hortênsias azuis', cat: F, un: 'hastes' }, rosa: { n: 'Rosas amarelas', cat: F, un: 'hastes' }, rosab: { n: 'Rosas champanhe', cat: F, un: 'hastes' },
  peonia: { n: 'Peônias nas mesas', cat: F, det: 'cabeças soltas em cima das mesas dos convidados' },
  folhagem: { n: 'Folhagem', cat: F, un: 'ramos' }, glicinia: { n: 'Glicínias pendentes', cat: F, det: 'guirlandas de 1,20 m, com 5 cachos cada' }, guirlanda: { n: 'Guirlanda de folhas', cat: F, un: 'm' },
  tapete: { n: 'Tapete de juta do altar', cat: C, det: '1,90 × 1,25 m' }, versiculo: { n: 'Painel de tecido com o versículo', cat: C, det: '60 × 120 cm' },
  outro: { n: 'Outros itens (sem lugar no desenho)', cat: C },
  vasoagua: { n: 'Vidros com água da mesa do bolo', cat: V, det: 'hortênsias, pérolas, bolinhas de gel e vela flutuante' }, estante: { n: 'Estante das lembrancinhas', cat: M, base: 1, det: '60 cm × 1,60 m, dourada' },
  portacartao: { n: 'Porta-cartões de coração', cat: P, det: 'um por mesa, com frase' }, cartao: { n: 'Cartões com frase para os corações', cat: P, det: 'cerca de 9 × 6 cm, para imprimir' }, borboleta: { n: 'Borboletas nas flores', cat: F, det: 'no teto e na mesa do bolo' },
  pote: { n: 'Potes das lembrancinhas', cat: C, det: 'na estante' }, adesivo: { n: 'Adesivos dos potes', cat: C, det: 'um na tampa de cada pote' }, tag: { n: 'Tags dos chaveiros', cat: C, det: 'na estante' }, argola: { n: 'Argolas dos chaveiros', cat: C, det: 'na estante' },
  boleira: { n: 'Boleira do bolo principal', cat: C }, doceira: { n: 'Suportes de doces', cat: C },
};
const FLORES = ['hortensia', 'rosa', 'rosab', 'folhagem', 'mosquitinho'], TECIDOS = ['toalha', 'trilho', 'toalhab', 'passadeira', 'guirlanda', 'varal'];
export const unidade = p => PAPEIS[p].un || 'un';

export const CENTROS = {
  florvela: { n: 'Flores e velas, alternadas', l: ['flor', 'velas'] }, flor: { n: 'Flores em todos', l: ['flor'] }, florpula: { n: 'Flores, um sim e um não', l: ['flor', null] },
  velas: { n: 'Só velas', l: ['velas'] }, verde: { n: 'Guirlanda de folhas com velas', l: ['velas'], verde: 1 }, minivela: { n: 'Vasinhos e velas', l: ['mini', 'velas'] }, mini: { n: 'Só vasinhos', l: ['mini'] }, vidros: { n: 'Os 12 vidrinhos com flores, espalhados', l: [], vidros: 12 }, nada: { n: 'Nada', l: [] },
};
const TODOS = ['sousplat', 'prato', 'guardanapo', 'talher', 'taca', 'copo'], sem = (...x) => TODOS.filter(t => !x.includes(t));
export const RECEITAS = [
  // corTrilho = cor da passadeira de mesa enquanto não há tecido cadastrado; cobre = toalha também nas mesas pretas; carreira = flores no teto; pes = vasos no chão ao lado do bolo
  { id: 'nossa', nome: 'A nossa', desc: 'Mesas cobertas, passadeira azul das hortênsias, 12 vidrinhos com flores, corações com frases e carreira de flores com borboletas no teto.', toalha: 'chao', trilho: 'comprido', corTrilho: '#a8bedb', cobre: 1, centro: 'vidros', lugar: sem('sousplat', 'guardanapo', 'taca'), bolo: 1, teto: 0, carreira: 1, pes: 1, frases: 1, fileira: 1, lanternas: 1, mix: { mini: { hortensia: 1, rosa: 1, rosab: 1, folhagem: 2, mosquitinho: 3 }, submerso: { hortensia: 1, rosab: 1, mosquitinho: 1 }, pes: { hortensia: 5, rosa: 2, rosab: 1, folhagem: 2, mosquitinho: 6 }, cascata: { hortensia: 5, rosa: 3, rosab: 7, folhagem: 5, mosquitinho: 10 } } },
  { id: 'temos', nome: 'Só com o que temos', desc: 'Usa apenas o que já foi comprado, espalhado por igual nas mesas.' },
  { id: 'simples', nome: 'Simples', desc: 'Toalha, trilho e um arranjo a cada duas emendas de mesa.', toalha: 'meia', trilho: 'comprido', centro: 'florpula', lugar: sem('sousplat', 'taca'), bolo: 1, teto: 0 },
  { id: 'atravessada', nome: 'Trilhos atravessados', desc: 'Mesa preta à mostra, trilhos de um lado ao outro, vasinhos e velas.', toalha: 0, trilho: 'atravessado', centro: 'minivela', lugar: sem('sousplat', 'taca'), bolo: 1, teto: 0 },
  { id: 'velas', nome: 'Luz de velas', desc: 'Guirlanda de folhas no meio e muitas velas. Pensada para o fim da tarde.', toalha: 'meia', trilho: 0, centro: 'verde', lugar: TODOS, bolo: 1, teto: 0 },
  { id: 'jardim', nome: 'Flores em toda a mesa', desc: 'Um arranjo em cada emenda de mesa, sem flores no teto.', toalha: 'meia', trilho: 'comprido', centro: 'flor', lugar: sem('sousplat'), bolo: 1, teto: 0 },
  // mix troca as flores de cada arranjo nesta receita (o que faltar no mix usa o de sempre)
  { id: 'azul', nome: 'Azul e branco', desc: 'Sem amarelo: usa as rosas brancas, as hortênsias e a folhagem que já temos.', toalha: 'meia', trilho: 'comprido', centro: 'florvela', lugar: sem('sousplat'), bolo: 1, teto: 0, mix: { flor: { hortensia: 3, rosab: 6, folhagem: 6 }, bolo: { hortensia: 8, rosab: 10, folhagem: 8 }, chao: { hortensia: 8, rosab: 12, folhagem: 8 } } },
  { id: 'enxuta', nome: 'Azul e branco, compra mínima', desc: 'Mesa preta à mostra, sem toalha nem trilho; flores um sim, um não.', toalha: 0, trilho: 0, centro: 'florpula', lugar: sem('sousplat', 'guardanapo', 'taca'), bolo: 1, teto: 0, mix: { flor: { hortensia: 2, rosab: 5, folhagem: 5 }, bolo: { hortensia: 8, rosab: 10, folhagem: 8 }, chao: { hortensia: 8, rosab: 12, folhagem: 8 } } },
  { id: 'completa', nome: 'Completa, como na foto', desc: 'Toalha até o chão, flores, velas e arranjos suspensos.', toalha: 'chao', trilho: 'comprido', centro: 'florvela', lugar: TODOS, bolo: 1, teto: 1 },
];
const CAI = { chao: .69, meia: .38 };
const MIX = { cascata: { hortensia: 5, rosab: 10, folhagem: 10 }, flor: { hortensia: 5, rosa: 5, rosab: 3, folhagem: 3 }, mini: { rosa: 1, rosab: 2, folhagem: 1 }, bolo: { hortensia: 8, rosa: 8, rosab: 4, folhagem: 5 }, submerso: { hortensia: 1, rosab: 1 }, pes: { hortensia: 5, folhagem: 2 }, altar: { hortensia: 9, folhagem: 2 }, deitado: { rosab: 5, folhagem: 4 }, chao: { hortensia: 9, rosa: 9, rosab: 4, folhagem: 5 }, teto: { hortensia: 24, rosa: 24, rosab: 12, folhagem: 12 } };

export const num = n => n.toLocaleString('pt-BR', { maximumFractionDigits: 2 });
const m2 = n => n.toFixed(2).replace('.', ',') + ' m', meio = n => Math.ceil(n * 2 - 1e-6) / 2, soma = (l, f) => l.reduce((s, x) => s + f(x), 0);
const ficha = (p, falta) => { const o = {}; for (const k of ['cor', 'diam', 'alt', 'perfil', 'vidro', 'forma']) if (p && p[k] !== undefined && p[k] !== null) o[k] = p[k]; if (falta) o.f = 1; return o; };
export const DIAM = { sousplat: .296, prato: .25, vaso: .09, vasinho: .06 }; // medidas do desenho genérico, usadas enquanto não há produto

/* ---------- monta uma arrumação em cima de um layout ---------- */
export function montar(itens, receita, produtos, op = {}) {
  const estoque = {}, precisa = {}, detalhe = {}, avisos = [], fichas = new Map();
  for (const p of produtos) if (PAPEIS[p.papel]) (estoque[p.papel] ||= []).push({ ...p, resta: p.qtd === null ? Infinity : +p.qtd || 0, cheio: p.qtd === null ? 1 : +p.qtd || 0 });
  const tem = p => soma(estoque[p] || [], x => x.resta), principal = p => (estoque[p] || []).slice().sort((a, b) => b.cheio - a.cheio)[0];
  const temos = receita.id === 'temos', R = temos ? doEstoque(tem) : receita, so = p => temos && !PAPEIS[p].base; // so = não desenha nem cobra o que não existe
  const conta = (p, n) => { if (n) precisa[p] = (precisa[p] || 0) + n; };

  // n unidades de um papel. Com menos do que precisa: em ordem ou, com espalha, distribuídas por igual
  function reparte(p, n, espalha) {
    const l = estoque[p] || [], s = Math.min(n, tem(p)), out = []; conta(p, so(p) ? s : n);
    for (let i = 0; i < n; i++) {
      const vai = s >= n || (espalha ? Math.floor((i + 1) * s / n) > Math.floor(i * s / n) : i < s);
      if (vai) { const x = l.filter(q => q.resta >= 1).sort((a, b) => b.resta / b.cheio - a.resta / a.cheio)[0]; if (x) { x.resta--; out.push(ficha(x)); continue; } }
      out.push(temos ? null : ficha(principal(p), 1));
    } return out;
  }
  // tecidos: tiras de comprimento L e largura larg, cortadas lado a lado na largura do rolo; peça pronta (comp) conta por unidade
  function corta(x, tiras, padrao) {
    if (!tiras.length) return 0; if (x && x.comp) return soma(tiras, t => Math.ceil((t.min || t.L) / x.comp - .02));
    const rolo = (x && x.larg) || padrao, k = rolo && tiras[0].larg ? Math.max(1, Math.floor(rolo / tiras[0].larg + .01)) : 1;
    return meio(soma(tiras.map(t => t.L).sort((a, b) => b - a).filter((_, i) => i % k === 0), v => v));
  }
  function faixas(p, tiras, padrao) { // tiras(x) devolve as tiras já na medida do produto x
    const l = (estoque[p] || []).slice().sort((a, b) => b.cheio - a.cheio), pr = l[0], N = tiras(pr).length, out = Array(N).fill(null); if (!N) return out;
    let pend = [...Array(N).keys()], usado = 0, doPr = [];
    for (const x of l) {
      const minhas = [], ts = tiras(x), custo = is => corta(x, is.map(j => ts[j]), padrao);
      for (const i of pend) if (custo([...minhas, i]) <= x.resta) { minhas.push(i); out[i] = { ...ficha(x), prod: x }; }
      pend = pend.filter(i => !minhas.includes(i)); const c = custo(minhas); usado += c; x.resta -= c; if (x === pr) doPr = minhas;
    }
    if (pend.length && !so(p)) { // o que comprar do produto principal, já descontando a sobra dele
      const ts = tiras(pr), custo = is => corta(pr, is.map(j => ts[j]), padrao), mais = custo([...doPr, ...pend]) - custo(doPr) - (pr ? pr.resta : 0);
      usado = soma(l, x => x.cheio) + Math.max(pr && pr.comp ? 1 : .5, mais); if (!temos) for (const i of pend) out[i] = { ...ficha(pr, 1), prod: pr };
    }
    conta(p, usado); return out;
  }

  /* mesas e quem senta em cada uma */
  const mesas = itens.filter(i => TIPOS[i.k].mesas).map(i => ({ i, w: TIPOS[i.k].w, d: TIPOS[i.k].d, n: TIPOS[i.k].mesas, nua: i.k === 'mesa' && i.c === 'preta', sp: { lug: [], centro: [] } }));
  const cads = itens.filter(i => i.k === 'cadeira'), lugares = [];
  const raio = Math.max(...['sousplat', 'prato'].filter(p => R.lugar.includes(p)).map(p => (principal(p)?.diam || DIAM[p]) / 2), .1), borda = Math.max(.155, raio + .01);
  for (const c of cads) {
    let best = null; for (const m of mesas) { const v = girar(c.x - m.i.x, c.z - m.i.z, -m.i.r), a = Math.abs(v.x) - m.w / 2, b = Math.abs(v.z) - m.d / 2, d = Math.max(a, b); if (d < .42 && Math.min(a, b) < .1 && (!best || d < best.d)) best = { m, v, d, ponta: a > b }; }
    if (!best) continue; const { m, v, ponta } = best, q = (a, l) => Math.max(-l, Math.min(l, a)), s = Math.sign(ponta ? v.x : v.z) || 1;
    const g = ponta ? { x: s * (m.w / 2 - borda), z: q(v.z, m.d / 2 - borda), r: s * Math.PI / 2 } : { x: q(v.x, m.w / 2 - borda), z: s * (m.d / 2 - borda), r: s > 0 ? 0 : Math.PI };
    const L = { x: +g.x.toFixed(3), z: +g.z.toFixed(3), r: +g.r.toFixed(3) }; m.sp.lug.push(L); lugares.push(L);
  }
  const moveis = (p, l) => { const u = reparte(p, l.length); l.forEach((i, k) => fichas.set(i.id, !u[k] || u[k].f ? { falta: 1 } : {})); };
  const nm = soma(mesas, m => m.n), um = reparte('mesa', nm); let k0 = 0; for (const m of mesas) { const f = um.slice(k0, k0 += m.n); m.sp.falta = f.some(u => !u || u.f) ? 1 : 0; fichas.set(m.i.id, m.sp); }
  moveis('cadeira', cads);
  const vestidas = mesas.filter(m => R.cobre || !m.nua); // mesa pintada de preto fica sem toalha, mas recebe o resto
  for (const p of R.lugar) reparte(p, lugares.length).forEach((u, i) => { if (u) lugares[i][p] = u; });

  /* tecidos das mesas */
  if (R.toalha) {
    const cai = x => { const c = CAI[R.toalha]; return x && x.larg ? Math.max(.05, Math.min(c, (x.larg - .74) / 2)) : c; }, c0 = cai(principal('toalha'));
    const u = faixas('toalha', x => vestidas.map(m => ({ L: m.w + 2 * cai(x) + .04, min: m.w + .3, larg: m.d + 2 * cai(x) + .04 })), .74 + 2 * CAI[R.toalha]);
    vestidas.forEach((m, i) => { if (u[i]) { const { prod, ...f } = u[i]; m.sp.toalha = { cor: m.nua ? CORES.branca : CORES[m.i.c] || CORES.branca, ...f, cai: +cai(prod).toFixed(2) }; } });
    const x = principal('toalha'); detalhe.toalha = (x && x.larg ? '' : `largura de ${m2(.74 + 2 * c0)} ou mais, `) + `caimento de ${Math.round(c0 * 100)} cm`;
    if (x && x.larg && c0 < CAI[R.toalha] - .03) avisos.push(`O tecido da toalha tem ${m2(x.larg)} de largura: o caimento fica em ${Math.round(c0 * 100)} cm, sem emenda, em vez de ${Math.round(CAI[R.toalha] * 100)} cm.`);
  }
  if (R.trilho) {
    const atr = R.trilho === 'atravessado', lt = x => x && x.larg && x.larg < .45 ? x.larg : .3, L = [];
    for (const m of mesas) { m.sp.trilho = []; if (atr) for (let i = 0; i < m.n; i++) L.push({ m, x: +((i + .5) * .7 - m.w / 2).toFixed(3), v: m.d }); else L.push({ m, x: 0, v: m.w }); }
    const u = faixas('trilho', x => L.map(t => ({ L: t.v + .7, min: t.v + .2, larg: lt(x) })), 1.5);
    L.forEach((t, i) => { if (u[i]) { const { prod, ...f } = u[i]; t.m.sp.trilho.push({ ...(R.corTrilho ? { cor: R.corTrilho } : {}), x: t.x, atr, larg: +(lt(prod) - (lt(prod) === .3 ? .03 : 0)).toFixed(3), ...f }); } });
    const x = principal('trilho'); detalhe.trilho = `${L.length} ${L.length === 1 ? 'tira' : 'tiras'} de ${Math.round(lt(x) * 100)} cm` + (x ? '' : (R.corTrilho ? ', azul claro das hortênsias' : '') + ', tecido de 1,50 m de largura');
  }
  const cen = CENTROS[R.centro] || CENTROS.nada;
  if (cen.verde) { const u = faixas('guirlanda', () => mesas.map(m => ({ L: m.w }))); mesas.forEach((m, i) => { if (u[i]) { const { prod, ...f } = u[i]; m.sp.verde = f; } }); detalhe.guirlanda = 'no meio de cada fileira'; }

  /* arranjos: primeiro altar e bolo, depois as mesas em rodízio, por último o teto */
  const pedidos = [], arranjo = (mix, vaso, grupo) => { const a = { h: [] }; pedidos.push({ a, mix: R.mix?.[mix] || MIX[mix], vaso, grupo }); return a; };
  const de = k => itens.filter(i => k.includes(i.k));
  const altares = de(['mesaaltar']); moveis('mesaaltar', altares); altares.forEach(i => Object.assign(fichas.get(i.id), { ...(R.pes ? {} : { arr: arranjo('altar', 'vasog', 0) }), ...(R.fileira ? { fileira: reparte('fileira', 1)[0] } : { deitado: arranjo('deitado', null, 0) }) })); reparte('versiculo', altares.length).forEach((u, i) => fichas.get(altares[i].id).versiculo = u);
  const bolos = de(['bolo']); reparte('aparador', bolos.length).forEach((u, i) => fichas.set(bolos[i].id, { aparador: u || { f: 1 } })); reparte('boleira', bolos.length).forEach((u, i) => fichas.get(bolos[i].id).boleira = u);
  { const u = reparte('doceira', bolos.length * 5); bolos.forEach((b, i) => { const f = fichas.get(b.id); f.casc = arranjo('cascata', null, 0); f.doces = u.slice(i * 5, i * 5 + 5); const v = R.bolo ? reparte('vasoagua', 6) : [], w = R.bolo ? reparte('vela', 6) : []; f.agua = v.map((x, k) => ({ v: x, vela: w[k], arr: x ? arranjo('submerso', null, 0) : { h: [] } })).sort((a, b) => (b.v?.alt || 0) - (a.v?.alt || 0)); if (R.pes) f.pes = [0, 1].map(() => arranjo('pes', 'vasog', 0)); }); }
  if (R.lanternas && bolos.length) { // as 4 penduradas no teto, em cima do bolo; t = altura do telhado em cada ponto
    const b = bolos[0]; fichas.get(b.id).lant = reparte('lanterna', 4).map((u, k) => { if (!u) return null; const x = [-.2, .2, -.58, .58][k], v = girar(x, .05, b.r); return { ...u, x, t: +(alturaTelhado({ x: b.x + v.x, z: b.z + v.z }) ?? 2.6).toFixed(2) }; });
  }
  de(['flores']).forEach(i => fichas.set(i.id, { arr: arranjo('chao', 'vasog', 0) }));
  const pos = { flor: [], mini: [], velas: [] };
  for (const m of mesas) { const l = m.n === 1 ? [0] : Array.from({ length: m.n - 1 }, (_, i) => +((i + 1) * .7 - m.w / 2).toFixed(3)); l.forEach((x, i) => { const t = cen.l[i % (cen.l.length || 1)]; if (t) pos[t].push({ m, x }); }); }
  if (cen.vidros) { // espalha os vidrinhos pelas fileiras, na proporção do tamanho de cada uma
    const n = soma(estoque.vasinho || [], x => x.cheio) || cen.vidros; divide(n, mesas.map(m => m.n)).forEach((q, i) => { for (let k = 0; k < q; k++) pos.mini.push({ m: mesas[i], x: +((k + .5) / q * mesas[i].w - mesas[i].w / 2).toFixed(3) }); });
  }
  if (R.frases) { // um coração com frase por mesa, desviando dos vidrinhos
    const l = mesas.flatMap(m => Array.from({ length: m.n }, (_, i) => { let x = (i + .5) * .7 - m.w / 2; if (pos.mini.some(p => p.m === m && Math.abs(p.x - x) < .13)) x += x > 0 ? -.17 : .17; return { m, x: +x.toFixed(3) }; }));
    const u = reparte('portacartao', l.length, 1), c = reparte('cartao', l.length); l.forEach(({ m, x }, i) => { if (u[i]) (m.sp.cart ||= []).push({ x, i: i % 4, u: u[i], c: c[i] || { f: 1 } }); });
  }
  { // peônias: uma por lugar de 70 cm, ao lado da passadeira, alternando o lado; só as que existem
    const l = mesas.flatMap(m => Array.from({ length: m.n }, (_, i) => ({ m, x: +((i + .5) * .7 - m.w / 2).toFixed(3) }))), n = Math.min(l.length, Math.floor(tem('peonia'))), u = reparte('peonia', n);
    u.forEach((p, k) => { const { m, x } = l[Math.floor((k + .5) * l.length / n)]; (m.sp.peo ||= []).push({ ...p, p: 'peonia', x, z: k % 2 ? .23 : -.23 }); });
  }
  for (const t of ['flor', 'mini']) pos[t].forEach(({ m, x }) => m.sp.centro.push({ t, x, arr: arranjo(t, t === 'flor' ? 'vaso' : 'vasinho', 1) }));
  { const n = pos.velas.length * 2, v = reparte('vela', n, 1), c = reparte('castical', n, 1); pos.velas.forEach(({ m, x }, i) => m.sp.centro.push({ t: 'velas', x, v: [0, 1].map(k => ({ v: v[i * 2 + k], c: c[i * 2 + k] })) })); }
  const tetos = de(['florteto']); if (R.teto) reparte('suporte', tetos.length).forEach((u, i) => fichas.set(tetos[i].id, u ? { suporte: u, arr: arranjo('teto', null, 2) } : { oculta: 1 })); else tetos.forEach(i => fichas.set(i.id, { oculta: 1 }));
  for (const v of ['vasog', 'vaso', 'vasinho']) { const l = pedidos.filter(p => p.vaso === v); reparte(v, l.length, v !== 'vasog').forEach((u, i) => { l[i].a.vaso = u; if (!u) l[i].fora = 1; }); }
  for (const f of FLORES) {
    const fila = []; for (const g of [0, 1, 2]) { const l = pedidos.filter(p => p.grupo === g && !p.fora && p.mix[f]); for (let k = 0; l.some(p => k < p.mix[f]); k++) for (const p of l) if (k < p.mix[f]) fila.push({ p, k: (k + .5) / p.mix[f] }); }
    reparte(f, fila.length).forEach((u, i) => { if (u) fila[i].p.a.h.push({ p: f, k: fila[i].k, ...u }); });
  }
  // carreira de flores no teto, em cima de cada fileira: glicínias, a guirlanda de eucalipto (na fileira maior) e tudo o que sobrou das flores
  const nb = R.carreira || R.pes ? Math.min(30, Math.floor(tem('borboleta')) || (temos ? 0 : 30)) : 0, nbBolo = bolos.length ? Math.min(6, Math.floor(nb / 3)) : 0; if (nbBolo) fichas.get(bolos[0].id).borb = reparte('borboleta', nbBolo);
  const filas = R.carreira ? mesas.filter(m => m.n > 2) : []; if (filas.length) {
    const ps = filas.map(m => m.n), C = soma(filas, m => m.w);
    for (const m of filas) {
      let y = 2.5; for (let i = -4; i <= 4; i++) { const v = girar(i / 8 * m.w, 0, m.i.r), t = alturaTelhado({ x: m.i.x + v.x, z: m.i.z + v.z }); if (t !== null) y = Math.min(y, t - .32); }
      m.sp.teto = { w: m.w, y: +Math.max(2.05, y).toFixed(2), h: [], g: [], b: [] };
    }
    const poe = (p, n, f) => { const u = reparte(p, n); let a = 0; divide(n, ps).forEach((q, i) => { u.slice(a, a += q).forEach((x, k) => { if (x) f(filas[i].sp.teto, x, (k + .5) / q); }); }); };
    for (const p of ['hortensia', 'rosa', 'rosab', 'folhagem', 'mosquitinho']) poe(p, Math.min(Math.floor(tem(p)), Math.ceil(C * 12)), (t, x, k) => t.h.push({ p, k: +k.toFixed(3), ...x }));
    { // cada glicínia é uma guirlanda inteira (os 5 cachos ficam juntos no mesmo ramo): as cores se alternam peça a peça ao longo das fileiras
      const u = reparte('glicinia', temos ? Math.floor(tem('glicinia')) : soma(estoque.glicinia || [], x => x.cheio) || 7).filter(Boolean), cores = {};
      u.forEach(x => (cores[x.cor] ||= []).push(x)); const l = Object.values(cores).flatMap(c => c.map((x, i) => [x, (i + .5) / c.length])).sort((a, b) => a[1] - b[1]);
      let a = 0; divide(l.length, ps).forEach((q, i) => l.slice(a, a += q).forEach(([x], k) => filas[i].sp.teto.g.push({ k: +((k + .5) / q).toFixed(3), ...x })));
    }
    { const g = reparte('guirlanda', Math.min(filas.length, Math.floor(tem('guirlanda')))), pr = principal('guirlanda'); filas.slice().sort((a, b) => b.w - a.w).forEach((m, i) => { if (g[i]) m.sp.teto.gl = { ...g[i], w: Math.min(m.w, pr.comp || 1) }; }); }
    poe('borboleta', nb - nbBolo, (t, x, k) => t.b.push({ k: +k.toFixed(3), ...x }));
    { // apoio das flores: a haste de espuma no meio de cada fileira e os rolinhos nas pontas, onde ela não chega; só usa o que já temos
      const e = Math.min(C, tem('espuma')); if (e) { conta('espuma', e); for (const m of filas) m.sp.teto.esp = +(m.w * e / C).toFixed(2); detalhe.espuma = `no meio das carreiras do teto, ${Math.round(e / C * 100)}% do comprimento`; }
      const nv = bolos.length && R.pes ? Math.min(4, tem('rolinho')) : 0, nt = Math.floor(tem('rolinho')) - nv; reparte('rolinho', nv);
      poe('rolinho', nt, (t, x, k) => (t.rol ||= []).push(k)); if (nt + nv) detalhe.rolinho = `${nt} no teto` + (nv ? ` e ${nv} nos vasos ao lado do bolo` : '');
      for (const { sp: { teto: t } } of filas) if (t.rol) { const p = (t.esp || 0) / t.w, b = (1 - p) / 2; t.rol = t.rol.map(k => +(k < .5 ? k * 2 * b : 1 - (1 - k) * 2 * b).toFixed(3)); }
    }
    if (!temos || tem('cabo')) conta('cabo', meio(C));
  }
  for (const { a } of pedidos) { a.h.sort((x, y) => x.k - y.k || (x.p < y.p ? -1 : 1)); a.h.forEach(h => delete h.k); }

  /* o resto do deck */
  moveis('buffet', de(['buffet'])); moveis('buffetg', de(['buffetg'])); moveis('arco', de(['altar'])); moveis('som', de(['som'])); { const l = de(['estante']); moveis('estante', l); if (l.length) { // tudo na primeira estante: potes com adesivo e chaveiros com tag e argola
    const quantos = (p, n) => reparte(p, n).filter(Boolean).length, np = quantos('pote', 30), nc = Math.max(tem('tag'), tem('argola')) || (temos ? 0 : 50), n50 = Math.min(50, nc);
    Object.assign(fichas.get(l[0].id), { potes: np, ades: quantos('adesivo', np), tags: quantos('tag', n50), arg: quantos('argola', n50) }); } } moveis('sofa', de(['sofa']));
  const bufs = de(['buffet', 'buffetg']); if (bufs.length) {
    const nr = bufs.map(b => b.k === 'buffetg' ? 5 : 3), u = reparte('rechaud', soma(nr, n => n)); let a = 0; bufs.forEach((b, i) => fichas.get(b.id).rech = u.slice(a, a += nr[i]));
    const comPano = bufs.filter(b => b.c !== 'madeira'), t = faixas('toalhab', () => comPano.map(b => ({ L: TIPOS[b.k].w + 1.4, min: TIPOS[b.k].w + .3, larg: 2 })), 2); comPano.forEach((b, i) => { if (t[i]) { const { prod, ...f } = t[i]; fichas.get(b.id).toalha = f; } });
  }
  { const l = de(['juta']); reparte('tapete', l.length).forEach((u, i) => fichas.set(l[i].id, u ? { falta: u.f, cor: u.cor } : { oculta: 1 })); }
  { const l = de(['passarela', 'passarelag', 'tapete']), u = faixas('passadeira', () => l.map(i => ({ L: TIPOS[i.k].d }))); l.forEach((i, k) => fichas.set(i.id, u[k] ? { falta: u[k].f, cor: u[k].cor } : { oculta: 1 })); }
  const mVaral = temos ? Math.min(68, tem('varal')) : 68; if (op.varal && mVaral) faixas('varal', () => [{ L: mVaral }]); // no "só com o que temos", só os metros comprados

  /* cabe na mesa? */
  if (lugares.length) {
    const qual = R.lugar.includes('sousplat') ? 'sousplat' : 'prato', real = principal(qual)?.diam, dd = raio * 2, livre = .7 - 2 * (borda + raio), cm = v => Math.round(v * 100) + ' cm';
    const aperta = soma(mesas, m => m.sp.lug.filter(a => m.sp.lug.some(b => a !== b && Math.hypot(a.x - b.x, a.z - b.z) < dd)).length);
    if (aperta) avisos.push(`${aperta} dos ${lugares.length} lugares ficam com o ${qual} encostando no do vizinho, principalmente nas pontas das fileiras (${qual} de ${cm(dd)}${real ? '' : ', medida suposta'}).`);
    const vs = cen.l.includes('flor') ? 'vaso' : cen.l.includes('mini') ? 'vasinho' : null, dv = vs && (principal(vs)?.diam || DIAM[vs]);
    if (vs && real && dv > livre) avisos.push(`Entre um ${qual} e o da frente sobram ${cm(Math.max(0, livre))}: o vaso de ${cm(dv)} só cabe no espaço entre dois lugares.`);
  }
  if (temos && !produtos.some(p => p.qtd > 0)) avisos.unshift('Ainda não há compras cadastradas. Assim que houver, esta arrumação usa só elas.');

  const linhas = Object.entries(precisa).map(([p, n]) => {
    const l = estoque[p] || [], gar = l.find(x => x.qtd === null && x.garante), nq = !gar && l.some(x => x.qtd === null), t = gar ? n : soma(l, x => +x.qtd || 0), un = l.length && TECIDOS.includes(p) && principal(p).comp ? 'peças' : unidade(p), falta = nq ? 0 : Math.max(0, n - t);
    const pr = l.filter(x => !x.manual), preco = l.length && principal(p).preco; return { p, nome: PAPEIS[p].n, cat: PAPEIS[p].cat, un, precisa: n, tem: t, falta, confirmar: nq, det: [pr.map(x => x.nome).join(' + '), gar?.garante, detalhe[p] || (pr.length ? '' : PAPEIS[p].det)].filter(Boolean).join(' · '), custo: falta && preco ? falta * preco : 0, prods: l };
  }).sort((a, b) => CATS.indexOf(a.cat) - CATS.indexOf(b.cat) || Object.keys(PAPEIS).indexOf(a.p) - Object.keys(PAPEIS).indexOf(b.p));
  return { fichas, linhas, avisos, varal: mVaral, mesas: nm, lugares: cads.length, R };
}
// n unidades divididas na proporção dos pesos, em números inteiros
function divide(n, pesos) {
  const T = soma(pesos, p => p) || 1, q = pesos.map(p => Math.floor(n * p / T)); let r = pesos.length ? n - soma(q, v => v) : 0;
  pesos.map((p, i) => [n * p / T - q[i], i]).sort((a, b) => b[0] - a[0] || a[1] - b[1]).forEach(([, i]) => { if (r-- > 0) q[i]++; }); return q;
}
// a arrumação que dá para fazer só com o estoque
function doEstoque(tem) {
  const flor = FLORES.some(f => tem(f)), a = tem('vaso') > 0, b = tem('vela') > 0 && tem('castical') > 0, c = tem('vasinho') > 0;
  return { toalha: tem('toalha') ? 'chao' : 0, trilho: tem('trilho') ? 'comprido' : 0, centro: a ? (b ? 'florvela' : 'flor') : c ? (b ? 'minivela' : 'vidros') : b ? (tem('guirlanda') ? 'verde' : 'velas') : tem('guirlanda') ? 'verde' : 'nada', lugar: TODOS.filter(p => PAPEIS[p].base || tem(p)), bolo: tem('vasoagua') ? 1 : 0, teto: tem('suporte') && flor ? 1 : 0, carreira: flor || tem('glicinia') ? 1 : 0, pes: tem('vasog') ? 1 : 0, frases: tem('portacartao') ? 1 : 0, fileira: tem('fileira') ? 1 : 0, lanternas: tem('lanterna') ? 1 : 0, mix: RECEITAS[0].mix };
}

/* ---------- itens que não aparecem no desenho ---------- */
export const REGRAS = { convidado: 'por convidado', mesa: 'por mesa', fixo: 'no total' };
export const EXTRAS = [ // quantidades de costume, para ajustar na página
  ['Massas e molhos', 'kg', 'convidado', .5], ['Refrigerante e suco', 'L', 'convidado', .6], ['Água', 'L', 'convidado', .5], ['Gelo', 'kg', 'convidado', .5], ['Bolo', 'kg', 'convidado', .1], ['Docinhos', 'un', 'convidado', 4],
  ['Pratinhos e garfinhos de sobremesa', 'un', 'convidado', 1], ['Guardanapos de papel', 'un', 'convidado', 4], ['Porta-alianças', 'un', 'fixo', 1, 1], ['Cestinha com pétalas', 'un', 'fixo', 1, 1], ['Microfone sem fio', 'un', 'fixo', 1], ['Extensão elétrica', 'un', 'fixo', 2],
  ['Potes com suspiros (lembrancinha)', 'un', 'fixo', 30], ['Chaveiros de crochê azul (lembrancinha)', 'un', 'fixo', 50], ['Cupcakes', 'un', 'convidado', 1],
].map(([nome, un, regra, q, tem = 0], i) => ({ id: 'x' + i, nome, un, regra, q, tem }));
export function linhaExtra(e, convidados, mesas) { const n = e.q * (e.regra === 'convidado' ? convidados : e.regra === 'mesa' ? mesas : 1), precisa = e.un === 'un' ? Math.ceil(n - 1e-6) : meio(n); return { x: e, nome: e.nome, cat: 'Comida, bebida e outros', un: e.un, precisa, tem: +e.tem || 0, falta: Math.max(0, precisa - (+e.tem || 0)), det: '' }; }
