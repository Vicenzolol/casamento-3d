import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { montarCenario, COPAS, TELHADO, MARGEM } from './cenario.js';
import { POSTES, dir, rad, sol, nascerPor, dentro, noDeck, distancia, FORA, LADO, SAI, SAIDA, SAIDA_ANTIGA, COZ, BARRA } from './geometria.js';
import { TIPOS, CONJ, CORES, criar, conjunto, avulso, novoId, pe, problemas, obstaculos, girar, festa, fileiras, corredor, pares, ANTIGO60, PARA75, mostraFalta, limpaDeco } from './moveis.js';
import { montar, RECEITAS, CENTROS, PAPEIS, CATS, EXTRAS, REGRAS, linhaExtra, unidade, num } from './arrumacao.js';
import { COMPRAS } from './compras.js';
import { PARTICULAR } from './particular.js';
import { tamanho, prende, solto, vaoLivre, encosta, desenhoFita, desenhoPontas } from './medidas.js';
import { montarImagem } from './imagem.js';
import { montarCerimonia, assentos, OLHOS, VAO_TRES } from './cerimonia.js';

const $ = id => document.getElementById(id), V = (x, y, z) => new THREE.Vector3(x, y, z);
const canvas = $('c');
const R = new THREE.WebGLRenderer({ canvas, antialias: true });
R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap; R.shadowMap.autoUpdate = false;
R.toneMapping = THREE.ACESFilmicToneMapping;
R.debug.checkShaderErrors = false; // deixa a placa preparar os materiais em paralelo
const cena = new THREE.Scene(); cena.fog = new THREE.Fog('#cfd8d6', 60, 230);
const C = montarCenario(cena);
const luzSol = new THREE.DirectionalLight('#fff', 3); luzSol.castShadow = true; luzSol.shadow.mapSize.set(4096, 4096);
Object.assign(luzSol.shadow.camera, { left: -19, right: 19, top: 19, bottom: -19, near: 1, far: 190 }); luzSol.shadow.normalBias = .03; luzSol.shadow.bias = -.0004;
const hemi = new THREE.HemisphereLight('#cfe2f5', '#8b7a5c', 1); cena.add(luzSol, luzSol.target, hemi);

/* ---------- estado ---------- */
const CHAVE = 'deck3d-v2';
let E; try { E = JSON.parse(localStorage.getItem(CHAVE)); } catch { }
if (!E?.layouts?.length) E = { atual: 0, data: PARTICULAR.data || new Date().toLocaleDateString('sv'), hora: 16.5, convidados: '', saida2: 1, layouts: [{ nome: 'Festa', itens: festa() }] };
if (!E.fileiras) { E.layouts.unshift({ nome: 'Fileiras', itens: fileiras() }); E.atual = 0; E.fileiras = 1; E.varal = true; } // o que já estava salvo continua na lista
if (E.fileiras < 2) { // versões por número de convidados; a antiga de 60 só sai se ninguém mexeu nela
  const marca = l => l.map(i => i.k + i.x.toFixed(2) + i.z.toFixed(2)).join(), velha = marca(fileiras(ANTIGO60)); E.layouts = E.layouts.filter(l => marca(l.itens) !== velha);
  E.fileiras = 2;
}
if (!E.saida2) { // a saída mudou de direção: o que estava nela gira junto
  const A = SAIDA[0], giro = Math.atan2(SAI.x, SAI.z) - Math.atan2(FORA.x, FORA.z);
  for (const l of E.layouts) for (const i of l.itens) if (!dentro(i, POSTES) && dentro(i, SAIDA_ANTIGA)) { const x = i.x - A.x, z = i.z - A.z, u = x * LADO.x + z * LADO.z, d = x * FORA.x + z * FORA.z; i.x = A.x + LADO.x * u + SAI.x * d; i.z = A.z + LADO.z * u + SAI.z * d; i.r += giro; }
  E.saida2 = 1;
}
if (E.fileiras < 3) { // corredor reto da noiva; os layouts anteriores de 60 e 75 só ficam se alguém mexeu neles
  const marca = l => l.map(i => i.k + i.x.toFixed(2) + i.z.toFixed(2)).join(), velhas = [marca(fileiras(null, true)), marca(fileiras(PARA75))]; E.layouts = E.layouts.filter(l => !velhas.includes(marca(l.itens)));
  for (const l of E.layouts) if (/^(60|75) pessoas$/.test(l.nome)) l.nome += ' (anterior)';
  E.layouts.unshift(...[60, 75].map(n => ({ nome: n + ' pessoas', para: n, itens: corredor(n) }))); E.atual = 0; E.convidados = 60; E.fileiras = 3;
}
if (E.fileiras < 4) { // mais um layout de 60, sem mexer nos que já estavam salvos
  const i = E.layouts.findIndex(l => l.para === 60) + 1; E.layouts.splice(i, 0, { nome: '60 em pares', para: 60, itens: pares() }); E.atual = i; E.convidados = 60; E.fileiras = 4;
}
if (E.fileiras < 5) { // segunda opção em pares: blocos de 10 e laterais maiores
  const i = (E.layouts.findIndex(l => l.nome === '60 em pares') + 1) || (E.layouts.findIndex(l => l.para === 60) + 1); E.layouts.splice(i, 0, { nome: '60 em blocos de 10', para: 60, itens: pares(10) }); E.atual = i; E.convidados = 60; E.fileiras = 5;
}
E.arr ||= 'completa'; E.aj ||= {}; E.tem ||= {}; E.qtd ||= {}; E.compras ||= []; E.extras ||= EXTRAS.map(x => ({ ...x })); E.extras = E.extras.filter(x => x.nome !== 'Bolinhas de gel transparente'); // compradas: estão em compras.js
if (E.fileiras < 6) { // estante das lembrancinhas ao lado da mesa do bolo, no primeiro lugar livre; e os itens novos da lista
  for (const l of E.layouts) for (const b of l.itens.filter(i => i.k === 'bolo')) {
    const op = [[1.4, 0], [-1.4, 0], [1.4, .5], [-1.4, .5], [0, 1]].map(([x, z]) => { const q = girar(x, z, b.r); return avulso('estante', b.x + q.x, b.z + q.z, b.r)[0]; });
    l.itens.push(op.find(e => { const r = problemas([...l.itens, e]); return !r.bate.has(e.id) && !r.fora.has(e.id); }) || op[0]);
  }
  for (const x of EXTRAS) if (!E.extras.some(y => y.nome === x.nome)) E.extras.push({ ...x });
  E.fileiras = 6;
}
if (E.fileiras < 7) { E.arr = 'nossa'; E.fileiras = 7; } // a arrumação descrita em 25/12/2026 passa a ser a que abre
if (E.fileiras < 8) { for (const x of E.extras) if (/^Chaveiros de crochê/.test(x.nome) && x.regra === 'convidado' && x.q === 1) { x.regra = 'fixo'; x.q = 50; } E.fileiras = 8; } // nem todos levam a mesma lembrancinha
if (E.fileiras < 9) { for (const x of E.extras) if (/^(Porta-alianças|Cestinha com pétalas)$/.test(x.nome) && !x.tem) x.tem = 1; for (const k of ['shopee-boleira-g', 'shopee-doceiras']) delete E.qtd[k]; E.fileiras = 9; } // conferido nos pedidos em 25/12/2026
const receita = (id = E.arr) => { const b = RECEITAS.find(r => r.id === id) || RECEITAS[RECEITAS.length - 1]; return { ...b, ...E.aj[b.id] }; };
// compras.js + o que foi mudado na página. Se a quantidade mudar no arquivo, a do arquivo volta a valer
const produtos = () => { const l = [...COMPRAS.map(p => { const q = E.qtd[p.id]; return q && q.base === p.qtd ? { ...p, qtd: q.v } : p; }), ...E.compras]; for (const [papel, q] of Object.entries(E.tem)) if (!l.some(p => p.papel === papel)) l.push({ id: 'm-' + papel, papel, nome: '', qtd: q, manual: 1 }); return l; };
const lay = () => E.layouts[E.atual]; const OP = E.cer = { conv: true, pe: true, sol: true, ...E.cer };
let sel = new Set(), prob = { bate: new Set(), fora: new Set() }, volta = [], frente = [], malhas = new Map(), modo = 'orb', medindo = false, sujo = true, refazCer = true, cerAberta = false, assento = null, escolhendo = false;
const grupoItens = new THREE.Group(), marcas = new THREE.Group(), grupoFita = new THREE.Group(); cena.add(grupoItens, marcas, grupoFita);
const salvar = () => { try { localStorage.setItem(CHAVE, JSON.stringify(E)); } catch { avisa('Não consegui salvar neste navegador. Use Exportar.'); } };
const foto = () => JSON.stringify(lay().itens);
const antes = (f = foto()) => { volta.push(f); if (volta.length > 80) volta.shift(); frente = []; };
let tAviso; function avisa(t) { $('aviso').textContent = t; $('aviso').classList.add('v'); clearTimeout(tAviso); tAviso = setTimeout(() => $('aviso').classList.remove('v'), 2800); }

function refaz() { grupoItens.clear(); malhas.clear(); sincroniza(); sel = new Set([...sel].filter(id => malhas.has(id))); mudou(true, true); }
function mudou(grava = true, feito = false) { if (grava && !feito) sincroniza(); refazCer = true; prob = problemas(lay().itens); R.shadowMap.needsUpdate = true; sujo = true; desenhaMarcas(); painel(); if (grava) salvar(); }
// refaz a conta da arrumação e troca só as peças cuja ficha mudou
let PLANO = null; function sincroniza() {
  PLANO = montar(lay().itens, receita(), produtos(), { varal: E.varal }); mostraFalta(!!E.verFalta); C.luzes.poeVaral(PLANO.varal); const usadas = new Set();
  for (const i of lay().itens) { const sp = PLANO.fichas.get(i.id) || {}, k = i.c + (E.verFalta ? 1 : 0) + JSON.stringify(sp); let m = malhas.get(i.id); if (!m || m.userData.k !== k) { if (m) grupoItens.remove(m); m = criar(i, sp); m.userData.k = k; malhas.set(i.id, m); grupoItens.add(m); } m.traverse(o => o.userData.deco && usadas.add(o.userData.deco)); }
  limpaDeco(usadas); R.shadowMap.needsUpdate = true; sujo = true; if (!$('arr').hidden) painelArr();
}
const selecionados = () => lay().itens.filter(i => sel.has(i.id));
const centro = its => ({ x: its.reduce((s, i) => s + i.x, 0) / its.length, z: its.reduce((s, i) => s + i.z, 0) / its.length });

/* ---------- marcas no chão e distâncias ---------- */
const mSel = new THREE.LineBasicMaterial({ color: '#2f7d32', depthTest: false }), mErr = new THREE.LineBasicMaterial({ color: '#e02a1f', depthTest: false }), mMed = new THREE.LineBasicMaterial({ color: '#1b4f8f', depthTest: false });
let rotulos = [];
const linha = (pts, m, fecha) => { const l = new (fecha ? THREE.LineLoop : THREE.Line)(new THREE.BufferGeometry().setFromPoints(pts.map(p => V(p.x, p.y ?? .03, p.z))), m); l.renderOrder = 5; marcas.add(l); };
function rotulo(a, b, txt, cl = '', onde = rotulos) { const d = document.createElement('div'); d.className = 'lb ' + cl; d.textContent = txt; $('rot').append(d); onde.push({ d, larg: cl === 'cota' ? txt.length * 7 + 12 : 0, p: V((a.x + b.x) / 2, ((a.y ?? .05) + (b.y ?? .05)) / 2, (a.z + b.z) / 2) }); }
const mt = d => d.toFixed(2).replace('.', ',') + ' m';
function desenhaMarcas() {
  marcas.children.forEach(l => l.geometry.dispose()); marcas.clear(); rotulos = []; $('rot').textContent = '';
  for (const i of lay().itens) { const e = prob.bate.has(i.id) || prob.fora.has(i.id); if (e || sel.has(i.id)) linha(pe(i), e ? mErr : mSel, true); }
  const S = selecionados().filter(i => !TIPOS[i.k].plano);
  if (S.length && S.length <= 12) { // distância até os vizinhos mais próximos
    const alvo = new Map(); lay().itens.forEach(i => { if (!sel.has(i.id) && !TIPOS[i.k].plano) (alvo.get(i.g) || alvo.set(i.g, []).get(i.g)).push(pe(i)); }); obstaculos.forEach((o, k) => alvo.set('o' + k, [o]));
    const ds = []; for (const polys of alvo.values()) { let m = { d: 9 }; for (const s of S) for (const q of polys) { const d = distancia(pe(s), q); if (d.d < m.d) m = d; } if (m.d > .02 && m.d < 2.5) ds.push(m); }
    ds.sort((a, b) => a.d - b.d).slice(0, 4).forEach(d => { linha([d.a, d.b], d.d < .6 ? mErr : mMed); rotulo(d.a, d.b, mt(d.d), d.d < .6 ? 'ruim' : ''); });
  }
  if (!arr?.moveu) desenhaCotas(); desenhaFita();
}

/* ---------- dimensões das peças e fita métrica ---------- */
const mCota = new THREE.LineBasicMaterial({ color: '#8a4b2a', depthTest: false });
const medidas = t => [t.w, t.d, ...(t.rente || t.y0 ? [] : [t.y1])].map(n => num2(n)).join(' × ') + ' m', num2 = n => n.toFixed(2).replace('.', ',');
function desenhaCotas() {
  const s = selecionados();
  if (s.length) { // largura, profundidade e altura do que está selecionado, do lado de quem olha
    const t = tamanho(s, malhas), top = modo === 'top', y = top || t.rente ? .04 : t.y1, f = .1, c = t.centro(0), o = ativa().position, lado = (a, b) => { const p = t.ponto(a, b, 0); return (p.x - c.x) * (o.x - c.x) + (p.z - c.z) * (o.z - c.z); }, mu = (t.u0 + t.u1) / 2, mv = (t.v0 + t.v1) / 2;
    const frente = top || lado(mu, t.v1) >= lado(mu, t.v0), dir1 = top || lado(t.u1, mv) >= lado(t.u0, mv), v = frente ? t.v1 + f : t.v0 - f, u = dir1 ? t.u1 + f : t.u0 - f, P = t.ponto, k = .05;
    const cota = (a, b, p, q, n) => { linha([a, b], mCota); linha(p, mCota); linha(q, mCota); rotulo(a, b, mt(n), 'cota'); };
    cota(P(t.u0, v, y), P(t.u1, v, y), [P(t.u0, v - k, y), P(t.u0, v + k, y)], [P(t.u1, v - k, y), P(t.u1, v + k, y)], t.w);
    cota(P(u, t.v0, y), P(u, t.v1, y), [P(u - k, t.v0, y), P(u + k, t.v0, y)], [P(u - k, t.v1, y), P(u + k, t.v1, y)], t.d);
    if (!top && !t.rente) { const h = dir1 ? t.u0 - f : t.u1 + f, y0 = t.y0 ? 0 : t.y0, y1 = t.y0 || t.y1; cota(P(h, v, y0), P(h, v, y1), [P(h - k, v, y0), P(h + k, v, y0)], [P(h - k, v, y1), P(h + k, v, y1)], y1); }
  }
  if (!E.dim) return; const gs = new Map(); let cadeira = false; // um rótulo por conjunto, com o tamanho das mesas; cadeira solta aparece uma vez só
  for (const i of lay().itens) if (!sel.has(i.id) && malhas.get(i.id)?.children.length > 1) (gs.get(i.g) || gs.set(i.g, []).get(i.g)).push(i);
  for (const g of gs.values()) { const m = g.filter(i => !TIPOS[i.k].lugar || i.k === 'sofa'); if (!m.length) { if (cadeira) continue; cadeira = true; } const t = tamanho(m.length ? m : [g[0]], malhas), p = t.centro(modo === 'top' ? 0 : t.y1 + .06); rotulo(p, p, medidas(t), 'cota'); }
}
let fitas = [], ponta = null, mirando = null, passou = null, rotFita = [];
const fixosFita = () => [...C.firmes, ...(C.gcSaida.visible ? [C.gcSaida] : []), ...(telhadoVisivel ? [C.cobertura] : [])];
function ondeEncosta(e) {
  mira(e); const c = ativa(), tela = p => { const q = p.clone().project(c); return [(q.x + 1) / 2 * innerWidth, (1 - q.y) / 2 * innerHeight]; };
  return encosta({ rc, itens: lay().itens, malhas, fixos: fixosFita(), deCima: modo === 'top', tela, folga: e.pointerType === 'mouse' ? 12 : 22 });
}
function desenhaFita() {
  grupoFita.children.forEach(o => o.geometry.dispose()); grupoFita.clear(); rotFita.forEach(r => r.d.remove()); rotFita = []; const its = lay().itens, pts = []; let ult = null;
  const estica = (a, b) => { const p = solto(a, its), q = solto(b, its); if (!p || !q) return; grupoFita.add(desenhoFita(p, q)); pts.push(p, q); rotulo(p, q, mt(p.distanceTo(q)), 'fita', rotFita); ult = { a, b, p, q }; };
  fitas.forEach(f => estica(f.a, f.b)); const m = medindo && mirando; if (ponta && m) estica(ponta, prende(m.p, m.item)); else { const p = ponta && solto(ponta, its); if (p) pts.push(p); if (m) pts.push(m.p); }
  if (pts.length) grupoFita.add(desenhoPontas(pts)); sujo = true;
  $('fita').hidden = !medindo && !fitas.length; $('bMed').classList.toggle('on', medindo); $('fMed').textContent = medindo ? 'Parar' : 'Medir mais'; $('fVol').disabled = !fitas.length && !ponta;
  let t = medindo ? ponta ? 'Agora toque no segundo ponto.' : fitas.length ? 'Toque em outro ponto para medir de novo.' : 'Toque no primeiro ponto: piso, mesa, cadeira, poste…' : 'As medidas acompanham as peças quando você as move.', r = '';
  if (ult) { const { a, b, p, q } = ult, dy = Math.abs(p.y - q.y), v = vaoLivre(a, b, its); r = `<b>${mt(p.distanceTo(q))}</b>` + (dy > .01 ? `<span>na horizontal ${mt(Math.hypot(p.x - q.x, p.z - q.z))}</span><span>na altura ${mt(dy)}</span>` : '') + (v !== null ? `<span>vão livre entre as duas ${mt(v)}</span>` : ''); }
  $('fTxt').textContent = t; $('fRes').innerHTML = r;
}
function mede(v) { if (v && escolhendo) escolhe(false); medindo = v; ponta = mirando = passou = null; canvas.style.cursor = v ? 'crosshair' : ''; if (v && sel.size) { sel.clear(); mudou(false); } else desenhaFita(); }
function marca(e) { const m = ondeEncosta(e); if (!m) return avisa('Não há onde encostar a fita nesse ponto.'); const x = prende(m.p, m.item); mirando = null; if (ponta) { const p = solto(ponta, lay().itens); if (p && p.distanceTo(m.p) < .005) return; if (p) fitas.push({ a: ponta, b: x }); ponta = p ? null : x; } else ponta = x; desenhaFita(); }
const voltaFita = () => { if (ponta) ponta = null; else fitas.pop(); desenhaFita(); };
$('bMed').onclick = e => { e.currentTarget.blur(); mede(!medindo); }; $('fMed').onclick = e => { e.currentTarget.blur(); mede(!medindo); };
$('fVol').onclick = voltaFita; $('fLim').onclick = () => { fitas = []; mede(false); };

/* ---------- sol ---------- */
const raio = new THREE.Ray(), alvo3 = V(0, 0, 0); let S = { alt: 40, az: 270 }, NP = { nasce: 5.6, poe: 18.2 }; const dSol = V(0, 1, 0);
function noSol(p, alt = S.alt, d = dSol) { // o sol chega direto neste ponto? (telhado + copas)
  if (alt < .3) return false; raio.set(p, d);
  for (const [a, b, c] of TELHADO) if (raio.intersectTriangle(a, b, c, false, alvo3)) return false;
  const e = new THREE.Sphere(); for (const c of COPAS) { e.center.set(c.x, c.y, c.z); e.radius = c.r; if (raio.intersectsSphere(e)) return false; } return true;
}
const GRADE = []; for (let x = -5.5; x <= 5.5; x += .5) for (let z = -5.5; z <= 5.5; z += .5) if (dentro({ x, z }, POSTES)) GRADE.push(V(x, .02, z));
const mix = (a, b, t) => new THREE.Color(a).lerp(new THREE.Color(b), Math.max(0, Math.min(1, t))), lim = t => Math.max(0, Math.min(1, t));
const hhmm = h => { const m = Math.round(h * 60); return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`; };
const ROSA = ['norte', 'nor-nordeste', 'nordeste', 'lés-nordeste', 'leste', 'lés-sudeste', 'sudeste', 'su-sudeste', 'sul', 'su-sudoeste', 'sudoeste', 'oés-sudoeste', 'oeste', 'oés-noroeste', 'noroeste', 'nor-noroeste'];
// reflexo e luz do céu nas peças
const pmrem = new THREE.PMREMGenerator(R), cenaCeu = new THREE.Scene(); cenaCeu.add(new THREE.Mesh(C.ceuMalha.geometry, C.ceuMalha.material)); let altCeu = 999, alvoCeu = null;
function aplicaSol(grava = true) {
  S = sol(E.data, E.hora); NP = nascerPor(E.data); const d = dir(S.az), ca = Math.cos(S.alt * rad); dSol.set(d.x * ca, Math.sin(S.alt * rad), d.z * ca);
  const dia = lim((S.alt + 5) / 14), noite = lim((-S.alt - .5) / 7), ouro = lim(1 - Math.abs(S.alt - 2) / 15), pleno = lim(S.alt / 28);
  const l = S.alt > -.8 ? dSol : V(dSol.x, .15, dSol.z).normalize(); luzSol.position.copy(l).multiplyScalar(95); luzSol.target.position.set(0, 0, 0);
  luzSol.intensity = lim((S.alt + .8) / 6) * (2.3 + pleno * 1.7); luzSol.color = mix('#ff9a4d', '#fff4e2', S.alt / 26);
  hemi.intensity = .15 + dia * .75 + pleno * .35; hemi.color = mix('#33456e', mix('#f0cfae', '#f3ebdf', S.alt / 20), dia); hemi.groundColor = mix('#1c1a1c', '#bfae98', dia);
  const base = mix('#0a1020', mix('#f3b27c', '#d3e2ea', S.alt / 18), dia), topo = mix('#040814', mix('#5d7ba6', '#3f7fc4', S.alt / 25), dia);
  C.ceu.topo.value.copy(topo); C.ceu.base.value.copy(base); C.ceu.brilho.value.copy(mix('#ffc46b', '#fff2d8', S.alt / 30)).multiplyScalar(ouro * .9 * (1 - noite) + .25 * dia); C.ceu.sol.value.copy(dSol); C.ceu.noite.value = noite;
  cena.fog.color.copy(base); const u = C.agua.material.uniforms; u.sunDirection.value.copy(l); u.sunColor.value.copy(luzSol.color).multiplyScalar(.35 * lim(S.alt / 6)); u.waterColor.value.copy(mix('#0a0e08', '#7d7550', dia)); C.aguaPlana.material.color.copy(mix('#141a14', '#857f5c', dia));
  const ac = lim((6 - S.alt) / 9); C.luzes.pontos.forEach(p => p.intensity = ac * 8.5); C.luzes.mat.color.copy(mix('#ffd08a', '#ffdca8', ac)).multiplyScalar(1.5 + ac * .7);
  matsTelhado.forEach(m => { if (m.name === 'fora') m.color.copy(mix('#a09386', '#16130f', ac)); });
  if (Math.abs(S.alt - altCeu) > .8) { altCeu = S.alt; const a = pmrem.fromScene(cenaCeu, 0, .1, 900); alvoCeu?.dispose(); alvoCeu = a; cena.environment = a.texture; } cena.environmentIntensity = .42;
  R.toneMappingExposure = 1.12 + noite * .3; R.shadowMap.needsUpdate = true; sujo = true;
  $('hora').textContent = hhmm(E.hora); $('t').value = E.hora; $('data').value = E.data;
  $('sinfo').textContent = S.alt > -.8 ? `Sol a ${Math.max(0, Math.round(S.alt))}° de altura, no ${ROSA[Math.round(S.az / 22.5) % 16]} · se põe às ${hhmm(NP.poe)}` : `Sol abaixo do horizonte · nasce ${hhmm(NP.nasce)}, se põe ${hhmm(NP.poe)}`;
  piso = Math.round(GRADE.filter(noSol).length / GRADE.length * 100); painel(); if (grava) salvar();
}

/* ---------- painéis ---------- */
const LN = (a, b, c = '') => `<div class="ln ${c}"><span>${a}</span><b>${b}</b></div>`;
let resumoAnt = {}, piso = 0;
function painel() {
  const its = lay().itens, lug = its.reduce((s, i) => s + (TIPOS[i.k].lugar || 0), 0), cad = its.filter(i => TIPOS[i.k].lugar);
  let sl = 0, olho = 0; for (const i of cad) if (noSol(V(i.x, 1.15, i.z))) { sl++; const f = Math.sin(i.r) * dSol.x + Math.cos(i.r) * dSol.z; if (S.alt < 35 && f / Math.hypot(dSol.x, dSol.z) > .7) olho++; }
  const conv = +E.convidados || 0;
  resumoAnt = { lugares: lug, cadeirasNoSol: sl, solNosOlhos: olho, piso, bate: prob.bate.size, fora: prob.fora.size };
  $('resumo').innerHTML = LN('Lugares sentados', lug + (conv ? ` de ${conv}` : ''), conv ? (lug >= conv ? 'bom' : 'ruim') : '') + LN('Arrumação', receita().nome) + LN('Mesas', its.reduce((s, i) => s + (TIPOS[i.k].mesas || 0), 0)) + LN('Lugares no sol agora', sl) + LN('Com sol nos olhos', olho, olho ? 'ruim' : '') + LN('Piso coberto com sol', piso + '%') + (prob.bate.size ? LN('Peças se batendo', prob.bate.size, 'ruim') : '') + (prob.fora.size ? LN('Peças fora do deck', prob.fora.size, 'ruim') : '');
  if (cerAberta) painelCadeira();
  const s = selecionados(), el = $('sel'); if (!s.length) { el.innerHTML = '<p class="dica">Clique em uma peça para mover, girar ou mudar a cor. Shift+clique soma peças; Alt+clique pega só uma do conjunto.</p>'; return; }
  const um = s.length === 1, varios = new Set(s.map(i => i.g)).size > 1;
  const t = tamanho(s, malhas), tipos = um ? [] : [...new Map(s.map(i => [i.k, i])).values()];
  const dim = LN('Largura', mt(t.w)) + LN('Profundidade', mt(t.d)) + (t.y0 ? LN('Altura do piso', mt(t.y0)) : t.rente ? '' : LN('Altura', mt(t.y1))) + (tipos.length > 1 ? tipos.map(i => LN(TIPOS[i.k].nome, medidas(tamanho([i], malhas)), 'sub')).join('') : '');
  el.innerHTML = `<h2>${um ? TIPOS[s[0].k].nome : s.length + ' peças selecionadas'}</h2>${dim}<div class="gr"><button data-a="e">↺ Girar</button><button data-a="d">Girar ↻</button><button data-a="dup">Duplicar</button><button data-a="del">Apagar</button>${s.length > 1 ? `<button data-a="${varios ? 'jun' : 'sep'}">${varios ? 'Agrupar' : 'Separar'}</button>` : ''}</div><div class="co">${Object.entries(CORES).map(([k, c]) => `<button data-c="${k}" class="${s.every(i => i.c === k) ? 'on' : ''}" style="background:${c}" title="${k === 'offwhite' ? 'off-white' : k}" aria-label="Cor ${k}"></button>`).join('')}</div>` + (ultimaCad && sel.has(ultimaCad) ? '<button data-a="ver" class="cheio">👁 Sentar nesta cadeira</button>' : '');
}
$('sel').onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.c) { antes(); const s = selecionados(), so = s.some(i => TIPOS[i.k].mesas) && s.some(i => i.k === 'cadeira'); s.forEach(i => { if (!so || TIPOS[i.k].mesas) i.c = b.dataset.c; }); if (so) avisa('Cor aplicada às mesas. Para as cadeiras, use Alt+clique.'); refaz(); } else acao(b.dataset.a); };
function acao(a) {
  if (a === 'ver') return sentaEm(lista().find(x => x.item === ultimaCad));
  const s = selecionados(); if (!s.length) return; antes();
  if (a === 'e' || a === 'd') { const g = (a === 'e' ? 15 : -15) * rad, c = centro(s); s.forEach(i => { const p = girar(i.x - c.x, i.z - c.z, g); i.x = c.x + p.x; i.z = c.z + p.z; i.r += g; aplica(i); }); mudou(); }
  if (a === 'del') { lay().itens = lay().itens.filter(i => !sel.has(i.id)); sel.clear(); refaz(); }
  if (a === 'dup') { const gs = {}, n = s.map(i => ({ ...i, id: novoId(), g: gs[i.g] ||= novoId(), x: i.x + .6, z: i.z + .6 })); lay().itens.push(...n); sel = new Set(n.map(i => i.id)); refaz(); }
  if (a === 'sep') { s.forEach(i => i.g = novoId()); sel = new Set([s[0].id]); mudou(); avisa('Peças separadas'); }
  if (a === 'jun') { const g = novoId(); s.forEach(i => i.g = g); mudou(); avisa('Peças agrupadas'); }
}
const aplica = i => { const m = malhas.get(i.id); m.position.set(i.x, 0, i.z); m.rotation.y = i.r; };
function poe(novos) { // acha um lugar livre perto do centro da vista
  const c0 = prim() ? { x: cam.position.x + Math.sin(yaw) * -1.6, z: cam.position.z - Math.cos(yaw) * 1.6 } : (modo === 'top' ? oT : oP).target, c = centro(novos); let best = null;
  for (let r = 0; r < 7 && !best; r += .5) for (let a = 0; a < 6.28 && !best; a += r ? .5 / r : 7) { const dx = c0.x + Math.cos(a) * r - c.x, dz = c0.z + Math.sin(a) * r - c.z, t = novos.map(i => ({ ...i, x: i.x + dx, z: i.z + dz })); const p = problemas([...lay().itens, ...t]); if (!t.some(i => p.bate.has(i.id) || p.fora.has(i.id))) best = t; }
  if (!best) { best = novos; avisa('Não achei espaço livre: ficou no centro, em vermelho.'); }
  antes(); lay().itens.push(...best); sel = new Set(best.map(i => i.id)); refaz();
}
{ const add = (t, obj, f) => { const h = document.createElement('h2'); h.textContent = t; $('esq').append(h); for (const [k, o] of Object.entries(obj)) { if (o.oculto) continue; const b = document.createElement('button'); b.innerHTML = `<i>${o.ic}</i>${o.nome}`; b.dataset.k = k; b.onclick = () => { poe(f(k)); b.blur(); }; $('esq').append(b); } }; add('Conjuntos', CONJ, k => conjunto(k, 0, 0, 0)); add('Peças', TIPOS, k => avulso(k, 0, 0)); }

/* ---------- layouts ---------- */
function listaLay() { $('lay').innerHTML = ''; E.layouts.forEach((l, i) => $('lay').add(new Option(l.nome, i, false, i === E.atual))); }
const marcaQt = () => { $('conv').value = E.convidados; document.querySelectorAll('[data-q]').forEach(b => b.classList.toggle('on', +b.dataset.q === lay().para)); };
function troca(i) { E.atual = i; if (lay().para) E.convidados = lay().para; marcaQt(); sel.clear(); fitas = []; ponta = mirando = null; volta = []; frente = []; listaLay(); refaz(); }
$('lay').onchange = e => { troca(+e.target.value); e.target.blur(); };
$('bNovo').onclick = () => { const n = prompt('Nome do novo layout:', 'Layout ' + (E.layouts.length + 1)); if (n) { E.layouts.push({ nome: n, itens: [] }); troca(E.layouts.length - 1); } };
$('bCop').onclick = () => { E.layouts.push({ nome: lay().nome + ' (cópia)', itens: JSON.parse(foto()) }); troca(E.layouts.length - 1); avisa('Layout copiado'); };
$('bRen').onclick = () => { const n = prompt('Novo nome:', lay().nome); if (n) { lay().nome = n; listaLay(); salvar(); } };
$('bApg').onclick = () => { if (E.layouts.length < 2) return avisa('Precisa sobrar pelo menos um layout.'); if (confirm(`Excluir o layout "${lay().nome}"? Isso não pode ser desfeito.`)) { E.layouts.splice(E.atual, 1); troca(0); } };
const passo = (de, pra) => { if (!de.length) return; pra.push(foto()); lay().itens = JSON.parse(de.pop()); refaz(); };
$('bDes').onclick = () => passo(volta, frente); $('bRef').onclick = () => passo(frente, volta);
const baixa = (url, nome) => { const a = document.createElement('a'); a.href = url; a.download = nome; a.click(); };
$('bFoto').onclick = () => { marcas.visible = false; simples = false; resolucao(nitidez); quadro(); baixa(canvas.toDataURL('image/png'), `deck-${lay().nome}-${hhmm(E.hora).replace(':', 'h')}.png`); marcas.visible = true; };
$('bExp').onclick = () => baixa(URL.createObjectURL(new Blob([JSON.stringify(E)], { type: 'application/json' })), 'layouts-casamento.json');
$('bImp').onclick = () => $('arq').click();
$('arq').onchange = async e => {
  try {
    const d = JSON.parse(await e.target.files[0].text());
    const ls = d.layouts.map(l => ({ nome: String(l.nome).slice(0, 80), itens: l.itens.filter(i => TIPOS[i.k] && isFinite(i.x) && isFinite(i.z) && isFinite(i.r)).map(i => ({ id: novoId(), k: i.k, x: +i.x, z: +i.z, r: +i.r, g: String(i.g), c: CORES[i.c] ? i.c : TIPOS[i.k].cor })) }));
    if (!ls.length) throw 0; E.layouts.push(...ls); troca(E.layouts.length - ls.length); avisa(`${ls.length} layout(s) adicionados`);
  } catch { avisa('Esse arquivo não é um layout exportado daqui.'); } e.target.value = '';
};

/* ---------- câmeras ---------- */
const cam = new THREE.PerspectiveCamera(48, 1, .08, 900), camT = new THREE.OrthographicCamera(-1, 1, 1, -1, .1, 120);
cam.layers.enable(1); camT.layers.enable(1); cam.position.set(9.5, 5.6, 12.5); camT.position.set(0, 60, 0);
const oP = new OrbitControls(cam, canvas), oT = new OrbitControls(camT, canvas);
oP.target.set(0, .7, 0); oP.maxPolarAngle = 1.545; oP.minDistance = 1.5; oP.maxDistance = 45; oP.enableDamping = oT.enableDamping = true; oP.dampingFactor = oT.dampingFactor = .12;
oT.enableRotate = false; oT.mouseButtons.LEFT = THREE.MOUSE.PAN; oT.touches.ONE = THREE.TOUCH.PAN; oT.minZoom = .5; oT.maxZoom = 6; oT.target.set(.6, 0, -3.4); camT.position.set(.6, 60, -3.4); oT.update();
// placa de vídeo simples (integrada antiga ou de celular básico) já começa na qualidade econômica, sem passar pelos segundos lentos do começo
const PLACA = (() => { const g = R.getContext(), x = g.getExtension('WEBGL_debug_renderer_info'); return String(g.getParameter(x ? x.UNMASKED_RENDERER_WEBGL : g.RENDERER)); })();
const FRACA = /Intel.*\bU?HD Graphics|SwiftShader|llvmpipe|Basic Render|Mali-(4|T|G[357]\d\b)|Adreno.*\b[3-5]\d\d\b|PowerVR/i.test(PLACA);
let yaw = 0, pitch = -.05, nivel = FRACA ? 1 : 0, nitidez = 1, escala = 1; // nitidez: resolução com a cena parada; escala: quanto dela se usa em movimento const teclas = new Set();
const ativa = () => modo === 'top' ? camT : cam, prim = (m = modo) => m === 'pes' || m === 'sent';
let orbSalva = null;
function vista(m) {
  if (m === modo && m !== 'orb') return; if (modo === 'orb' && m !== 'orb') orbSalva = cam.position.clone();
  if (prim() && !prim(m)) cam.position.copy(orbSalva || V(9.5, 5.6, 12.5));
  modo = m; oP.enabled = m === 'orb'; oT.enabled = m === 'top'; cam.fov = prim(m) ? 66 : 48; if (m !== 'sent') assento = null; if (prim(m) && sel.size) { sel.clear(); mudou(false); }
  if (m === 'pes') { cam.position.set(FORA.x * 6.6 + .9, 1.62, FORA.z * 6.6); yaw = Math.atan2(FORA.x, FORA.z); pitch = -.05; avisa('W A S D ou setas para andar, Shift para ir mais rápido, arraste para olhar. Clique numa cadeira para sentar.'); canvas.focus(); }
  document.querySelectorAll('[data-v]').forEach(b => b.classList.toggle('on', b.dataset.v === m)); $('bSent').classList.toggle('on', m === 'sent'); tam(); mirando = null; desenhaMarcas();
}
$('bRefFoto').onclick = e => { vista('pes'); const f = V(-FORA.x, 0, -FORA.z), l = V(FORA.z, 0, -FORA.x); cam.position.copy(f).multiplyScalar(-4.75).addScaledVector(l, .55); cam.position.y = 1.66; yaw = Math.atan2(FORA.x, FORA.z) + .03; pitch = .0; e.target.blur(); };
document.querySelectorAll('[data-v]').forEach(b => b.onclick = () => { vista(b.dataset.v); b.blur(); });
const CEL = matchMedia('(pointer:coarse) and (max-width:760px),(pointer:coarse) and (max-height:500px)');
function tam() { const w = innerWidth, h = innerHeight; escala = 1; R.setPixelRatio($('kLeve').checked ? 1 : Math.min(devicePixelRatio, nivel ? 1 : 1.5)); nitidez = R.getPixelRatio(); R.setSize(w, h, false); imagem.setPixelRatio(nitidez); imagem.setSize(w, h); const emPe = CEL.matches && h > w; cam.aspect = w / h; cam.zoom = emPe && !prim() ? .65 : 1; cam.updateProjectionMatrix(); const a = emPe ? Math.max(12.2, 6.2 * h / w) : 12.2, dy = -1.1; camT.left = -a * w / h; camT.right = a * w / h; camT.top = a - dy * 0; camT.bottom = -a; camT.updateProjectionMatrix(); sujo = true; }
addEventListener('resize', tam);

/* ---------- mouse ---------- */
const rc = new THREE.Raycaster(), chao = new THREE.Plane(V(0, 1, 0), 0), m2 = new THREE.Vector2(); let arr = null, olhando = null, toque = null, ultimaCad = null, tocou = null;
const mira = e => { m2.set(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2); rc.setFromCamera(m2, ativa()); };
const noChao = e => { mira(e); return rc.ray.intersectPlane(chao, V(0, 0, 0)); };
function pega(e) { mira(e); const h = rc.intersectObjects([...malhas.values()].map(m => m.userData.hit), false); const o = h.filter(x => !x.object.userData.oculta).find(x => { const t = TIPOS[lay().itens.find(i => i.id === x.object.userData.id).k]; return !t.plano || (t.alto && modo !== 'top'); }) || h.find(x => !x.object.userData.oculta); return o && lay().itens.find(i => i.id === o.object.userData.id); }
canvas.addEventListener('pointerdown', e => {
  canvas.focus(); if (e.button !== 0) return;
  if (modoFoco) { // só olhar: nada de selecionar, arrastar peça, medir ou sentar
    if (e.pointerType !== 'mouse') dedo = e.isPrimary ? { x: e.clientX, y: e.clientY, t: e.timeStamp } : null;
    if (prim()) { olhando = e; toque = { x: e.clientX, y: e.clientY }; canvas.setPointerCapture(e.pointerId); } return;
  }
  if (escolhendo) { e.stopImmediatePropagation(); const s = cadeiraEm(e); return s ? sentaEm(s) : avisa('Clique em cima de uma cadeira. Esc cancela.'); }
  if (medindo) { passou = null; tocou = e.isPrimary ? { x: e.clientX, y: e.clientY } : null; if (!prim()) return; } // toque marca; arrastar continua girando a vista
  if (prim()) { olhando = e; toque = { x: e.clientX, y: e.clientY }; canvas.setPointerCapture(e.pointerId); return; }
  const i = pega(e); ultimaCad = i && TIPOS[i.k].lugar ? i.id : null;
  if (!i) { arr = { vazio: 1, x: e.clientX, y: e.clientY }; return; }
  const g = e.altKey ? [i] : lay().itens.filter(k => k.g === i.g);
  if (e.shiftKey) { const tem = sel.has(i.id); g.forEach(k => tem ? sel.delete(k.id) : sel.add(k.id)); } else if (!sel.has(i.id) || e.altKey) sel = new Set(g.map(k => k.id));
  const p = noChao(e); if (p && !e.shiftKey) arr = { p, f: foto(), o: selecionados().map(k => ({ k, x: k.x, z: k.z })), moveu: false };
  canvas.setPointerCapture(e.pointerId); e.stopImmediatePropagation(); mudou(false);
}, true);
canvas.addEventListener('pointermove', e => {
  if (medindo && e.pointerType === 'mouse' && !e.buttons && !modoFoco) passou = e;
  if (olhando) { if (toque && Math.hypot(e.clientX - toque.x, e.clientY - toque.y) < 5) return; if (toque) { toque = null; olhando = e; if (segue) { segue = false; botoesCer(); } } yaw += (e.clientX - olhando.clientX) * .0042; pitch = Math.max(-1.2, Math.min(1.2, pitch + (e.clientY - olhando.clientY) * .0042)); olhando = e; return; }
  if (!arr?.o) return; const p = noChao(e); if (!p) return; let dx = p.x - arr.p.x, dz = p.z - arr.p.z; if (!arr.moveu && Math.hypot(dx, dz) < .04) return; arr.moveu = true;
  if ($('kIma').checked) { dx = Math.round(dx * 20) / 20; dz = Math.round(dz * 20) / 20; }
  arr.o.forEach(({ k, x, z }) => { k.x = x + dx; k.z = z + dz; aplica(k); }); mudou(false);
});
const solta = e => { if (tocou && medindo && !modoFoco && e.isPrimary && e.type === 'pointerup' && Math.hypot(e.clientX - tocou.x, e.clientY - tocou.y) < (e.pointerType === 'mouse' ? 5 : 12)) marca(e); tocou = null; const moveu = arr?.moveu; if (toque && !medindo && !modoFoco && e.type === 'pointerup') { const s = cadeiraEm(e); if (s && s.id !== assento) sentaEm(s); } toque = null; if (arr?.o && arr.moveu) { antes(arr.f); mudou(); } else if (arr?.vazio && Math.hypot(e.clientX - arr.x, e.clientY - arr.y) < 4 && sel.size) { sel.clear(); mudou(false); } arr = null; olhando = null; if (moveu) desenhaMarcas(); };
canvas.addEventListener('pointerup', solta); canvas.addEventListener('pointercancel', solta);
$('bPn').onclick = e => { const o = document.body.classList.toggle('limpo'); e.target.textContent = o ? 'Mostrar painéis' : 'Esconder painéis'; e.target.blur(); };

/* ---------- modo foco: só a cena ---------- */
let modoFoco = null, dedo = null, engole = false, tSaida;
function entraFoco() { // guarda o que se pode mexer lá dentro, para devolver igual na saída
  if (modoFoco) return;
  modoFoco = { pos: cam.position.clone(), fov: cam.fov, yaw, pitch, alvo: oP.target.clone(), alvoT: oT.target.clone(), posT: camT.position.clone(), zoom: camT.zoom, assento, segue, marcas: marcas.visible, bolinhas: bolinhas.visible };
  teclas.clear(); marcas.visible = bolinhas.visible = false; document.body.classList.add('foco'); canvas.focus();
  $('saida').textContent = matchMedia('(pointer: coarse)').matches ? 'Toque na tela para sair' : 'Para sair: Esc, F ou o botão no canto'; $('saida').classList.add('v'); tSaida = setTimeout(() => $('saida').classList.remove('v'), 2000); sujo = true;
}
function saiFoco() {
  const f = modoFoco; if (!f) return; modoFoco = dedo = olhando = toque = null; teclas.clear(); clearTimeout(tSaida); $('saida').classList.remove('v'); document.body.classList.remove('foco');
  const orbita = modo === 'orb' ? oP : modo === 'top' ? oT : null; if (orbita) { orbita.enableDamping = false; orbita.update(); } // gasta a inércia antes de voltar a câmera
  cam.position.copy(f.pos); cam.fov = f.fov; yaw = f.yaw; pitch = f.pitch; oP.target.copy(f.alvo); oT.target.copy(f.alvoT); camT.position.copy(f.posT); camT.zoom = f.zoom; cam.updateProjectionMatrix(); camT.updateProjectionMatrix(); if (orbita) { orbita.update(); orbita.enableDamping = true; }
  if (assento !== f.assento) { assento = f.assento; refazCer = true; prepara(); painel(); } segue = f.segue; botoesCer();
  marcas.visible = f.marcas; bolinhas.visible = f.bolinhas; sujo = true; R.shadowMap.needsUpdate = true;
}
$('bFoco').onclick = e => { e.currentTarget.blur(); entraFoco(); };
$('bVolta').onclick = () => { saiFoco(); canvas.focus(); };
// no celular, um toque rápido sai; arrastar ou usar dois dedos não
canvas.addEventListener('pointermove', e => { if (dedo && e.isPrimary && Math.hypot(e.clientX - dedo.x, e.clientY - dedo.y) > 10) dedo = null; });
canvas.addEventListener('pointerup', e => { if (dedo && e.isPrimary && e.timeStamp - dedo.t < 350) { engole = true; saiFoco(); } dedo = null; });
canvas.addEventListener('pointercancel', () => dedo = null);
canvas.addEventListener('touchend', e => { if (engole) e.preventDefault(); engole = false; }, { passive: false }); // senão o toque que sai também clica no botão que reaparece embaixo do dedo

/* ---------- teclado ---------- */
addEventListener('keydown', e => {
  if (/INPUT|SELECT/.test(e.target.tagName) && e.target.type !== 'checkbox' && e.target.type !== 'range') return; if (e.target.type === 'range' && e.key.startsWith('Arrow')) return;
  if (e.target.tagName === 'TEXTAREA' || e.target.isContentEditable) return;
  const k = e.key.toLowerCase(), ct = e.ctrlKey || e.metaKey;
  if (modoFoco) { // só as teclas de navegar
    if (ct) return; if (k === 'escape' || (k === 'f' && !e.repeat)) return saiFoco();
    if (modo === 'pes') { if (/^(w|a|s|d|shift|arrow.*)$/.test(k)) { e.preventDefault(); teclas.add(k); } } else if (k !== 'e') teclaCer(k, e); return;
  }
  if (k === 'f' && !ct && !e.repeat) return entraFoco();
  if (k === 'escape' && medindo) { if (!ponta) return mede(false); ponta = null; return desenhaFita(); }
  if (k === 'escape' && escolhendo) return escolhe(false); if (!ct && teclaCer(k, e)) return;
  if (ct && k === 'z') { e.preventDefault(); return e.shiftKey ? $('bRef').click() : $('bDes').click(); } if (ct && k === 'y') { e.preventDefault(); return $('bRef').click(); }
  if (ct && k === 'd') { e.preventDefault(); return acao('dup'); } if (ct && k === 'a') { e.preventDefault(); sel = new Set(lay().itens.map(i => i.id)); return mudou(false); } if (ct) return;
  if (modo === 'pes' && /^(w|a|s|d|shift|arrow.*)$/.test(k)) { e.preventDefault(); teclas.add(k); return; }
  if (k === 'h') $('bPn').click(); if (k === 'm' && !e.repeat) return mede(!medindo); if (prim()) return;
  if (k === 'delete' || k === 'backspace') acao('del'); else if (k === 'q') acao('e'); else if (k === 'e' || k === 'r') acao('d');
  else if (k === 'escape') { sel.clear(); mudou(false); }
  else if (k.startsWith('arrow') && sel.size) { e.preventDefault(); if (!e.repeat) antes(); const d = { arrowup: [0, -1], arrowdown: [0, 1], arrowleft: [-1, 0], arrowright: [1, 0] }[k]; selecionados().forEach(i => { i.x += d[0] * .05; i.z += d[1] * .05; aplica(i); }); mudou(); }
});
addEventListener('keyup', e => teclas.delete(e.key.toLowerCase())); addEventListener('blur', () => teclas.clear());

/* ---------- controles do sol e exibição ---------- */
let tocando = false; const para = () => { tocando = false; $('bPlay').textContent = '▶ Passar o dia'; };
$('bPlay').onclick = () => { if (tocando) { para(); return salvar(); } tocando = true; if (E.hora > 20) E.hora = 6; $('bPlay').textContent = '❚❚ Pausar'; };
$('t').oninput = e => { para(); E.hora = +e.target.value; aplicaSol(); baseHora(); }; $('data').onchange = e => { if (e.target.value) { E.data = e.target.value; aplicaSol(); } };
document.querySelectorAll('[data-h]').forEach(b => b.onclick = () => { para(); E.hora = b.dataset.h === 'por' ? NP.poe - .25 : +b.dataset.h; aplicaSol(); baseHora(); });
// a quantidade de convidados escolhe o layout: até 60 abre o de 60, acima disso o de 75
const abreQt = (n, total = n) => { const i = lay().para === n ? E.atual : E.layouts.findIndex(l => l.para === n); if (i < 0) avisa(`O layout de ${n} pessoas foi excluído.`); else if (i !== E.atual) troca(i); E.convidados = total; marcaQt(); painel(); salvar(); };
document.querySelectorAll('[data-q]').forEach(b => b.onclick = () => { abreQt(+b.dataset.q); b.blur(); });
marcaQt(); $('conv').oninput = e => { E.convidados = e.target.value; painel(); if (!$('arr').hidden) painelArr(); salvar(); };
$('conv').onchange = e => { const n = +e.target.value; if (n > 0 && lay().para) abreQt(n <= 60 ? 60 : 75, n); };
$('kVaral').checked = !!E.varal; $('kGc').checked = E.gc !== false; $('kLeve').checked = !!E.leve;
const lugares = [['Cozinha', (COZ.x0 + COZ.x1) / 2, 2.2, (COZ.frente + COZ.fundo) / 2], ['Entrada', (SAIDA[1].x + SAIDA[2].x) / 2, .5, (SAIDA[1].z + SAIDA[2].z) / 2 + .5]].map(([t, x, y, z]) => { const d = document.createElement('div'); d.className = 'lb lugar'; d.textContent = t; $('lug').append(d); return { d, p: V(x, y, z) }; });
$('kNomes').checked = E.nomes !== false; $('kDim').checked = !!E.dim; $('kDim').onchange = e => { E.dim = e.target.checked; desenhaMarcas(); salvar(); };
const exibe = () => { E.nomes = $('kNomes').checked;  const vr = E.varal; E.varal = C.luzes.varal.visible = $('kVaral').checked; if (!!vr !== E.varal && PLANO) sincroniza(); E.gc = C.gcSaida.visible = $('kGc').checked; E.leve = $('kLeve').checked; tam(); R.shadowMap.needsUpdate = true; salvar(); };
for (const k of ['kVaral', 'kGc', 'kLeve', 'kNomes']) $(k).onchange = exibe;
const matsTelhado = new Set(); C.cobertura.traverse(o => { if (o.material) { o.material = o.material.clone(); matsTelhado.add(o.material); } });
let telhadoVisivel = true; function telhado() { const v = $('telh').value, ver = v === 'sim' || (v === 'auto' && modo !== 'top' && !(modo === 'orb' && cam.position.y > 3.4)); matsTelhado.forEach(m => { m.colorWrite = m.depthWrite = ver; }); telhadoVisivel = ver; } // escondido, mas continua fazendo sombra

/* ---------- cadeira em primeira pessoa e cerimônia ---------- */
const cer = montarCerimonia(cena); let segue = true, dicaVista = false, hBase = E.hora, tHora = 0, qSombra = 0, agitado = 0, salto = true, empe = 0;
const lista = () => assentos(lay().itens), atual = () => lista().find(s => s.id === assento);
const bolinhas = new THREE.InstancedMesh(new THREE.CircleGeometry(.17, 20).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ depthTest: false, transparent: true, opacity: .92 }), 300); bolinhas.renderOrder = 6; bolinhas.visible = false; bolinhas.frustumCulled = false; cena.add(bolinhas);
function pintaBolinhas() { const m = new THREE.Matrix4(), l = lista().slice(0, 300), a = new THREE.Color('#e8871e'), b = new THREE.Color('#3f6f9f'); l.forEach((s, i) => { bolinhas.setMatrixAt(i, m.makeTranslation(s.x, .95, s.z)); bolinhas.setColorAt(i, noSol(V(s.x, OLHOS.sentado, s.z)) ? a : b); }); bolinhas.count = l.length; bolinhas.instanceMatrix.needsUpdate = true; if (bolinhas.instanceColor) bolinhas.instanceColor.needsUpdate = true; }
function escolhe(v) { if (v && !lista().length) return avisa('Este layout ainda não tem cadeiras.'); escolhendo = v; if (v) { if (medindo) mede(false); sel.clear(); vista('top'); pintaBolinhas(); mudou(false); avisa('Clique em uma cadeira. Laranja: no sol agora. Azul: na sombra.'); } bolinhas.visible = v; $('cEsc').classList.toggle('on', v); sujo = true; }
function cadeiraEm(e) { const i = pega(e), l = lista(); mira(e); let c = null; if (i && TIPOS[i.k].lugar) { const p = rc.ray.intersectPlane(new THREE.Plane(V(0, 1, 0), -.45), V(0, 0, 0)) || i, d = s => Math.hypot(s.x - p.x, s.z - p.z); c = l.filter(s => s.item === i.id).sort((a, b) => d(a) - d(b))[0]; } else if (escolhendo) { const p = noChao(e); c = p && l.map(s => [Math.hypot(s.x - p.x, s.z - p.z), s]).filter(x => x[0] < .4).sort((a, b) => a[0] - b[0])[0]?.[1]; } return c; }
function sentaEm(s) {
  if (!s) return; escolhe(false); abreCer(true); vista('sent'); assento = s.id; refazCer = true; segue = true; salto = true; prepara(); if (!dicaVista) { dicaVista = true; avisa('Arraste para olhar em volta. A e D inclinam o corpo, a roda do mouse aproxima, E levanta.'); } cam.position.set(s.x, OLHOS.sentado, s.z); empe = OP.pe ? cer.emPe() : 0; const f = cer.foco(V(0, 0, 0)); yaw = Math.atan2(s.x - f.x, s.z - f.z); pitch = 0; botoesCer(); painel(); canvas.focus();
}
function levanta() { const s = atual(); vista('pes'); if (s) { const p = [[-.6, 0], [0, .6], [0, -.6], [-.9, 0]].map(([f, l]) => ({ x: s.x + Math.sin(s.r) * f + Math.cos(s.r) * l, z: s.z + Math.cos(s.r) * f - Math.sin(s.r) * l })).find(noDeck) || s; cam.position.set(p.x, OLHOS.empe, p.z); } botoesCer(); painel(); }
function outra(d) { const l = lista(); if (!l.length) return; const i = l.findIndex(s => s.id === assento); sentaEm(l[i < 0 ? 0 : (i + d + l.length) % l.length]); }
function abreCer(v) {
  if (v === cerAberta) return; if (v) abreArr(false); cerAberta = v; document.body.classList.toggle('cer', v); $('cer').hidden = !v; cer.grupo.visible = v; $('bCer').classList.toggle('on', v); R.shadowMap.needsUpdate = true; sujo = true; salto = true;
  if (v) { hBase = E.hora; refazCer = true; prepara(); painel(); } else { toca(false); cer.t = 0; $('leg').classList.remove('v'); if (escolhendo) escolhe(false); if (E.hora !== hBase) { E.hora = hBase; aplicaSol(); } if (modo === 'sent') vista('orb'); }
  botoesCer();
}
function prepara() { // o roteiro depende do layout e da cadeira escolhida
  if (!refazCer || arr) return; refazCer = false; const l = lista();
  if (modo === 'sent' && assento && !l.some(s => s.id === assento)) { const p = cam.position; assento = l.sort((a, b) => Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(b.x - p.x, b.z - p.z))[0]?.id; if (!assento) return vista('orb'); }
  cer.construir(lay().itens, assento); salto = true; agitado = 1; R.shadowMap.needsUpdate = true; $('cT').max = cer.total;
  $('cEt').innerHTML = cer.etapas.map((e, i) => `<button data-e="${i}">${i ? i + '. ' : ''}${e.nome}</button>`).join('');
  $('cVao').textContent = cer.semMesa ? 'Este layout não tem mesa do pastor: usei o fundo do deck como altar.' : cer.vao === null ? 'Este layout não tem caminho da noiva: eles entram pelo trajeto mais livre entre as mesas.' : `Vão livre do corredor: ${mt(cer.vao)}. ` + (cer.vao >= VAO_TRES ? 'Cabem três lado a lado.' : cer.vao >= 1.38 ? 'Três lado a lado passam justos.' : `Três lado a lado pedem ${mt(VAO_TRES)}; aqui os pais entram logo atrás.`); marcaEtapa();
}
let etAnt = -1, tLeg; function marcaEtapa() { const i = cer.etapa(); document.querySelectorAll('[data-e]').forEach((b, k) => b.classList.toggle('on', k === i)); $('cT').value = cer.t; const s = Math.floor(cer.t), T = Math.floor(cer.total), f = n => `${Math.floor(n / 60)}:${String(n % 60).padStart(2, '0')}`; $('cRel').textContent = `${f(s)} de ${f(T)}`; if (i !== etAnt && (cer.tocando || etAnt >= 0) && cer.t > 0) { $('leg').textContent = cer.etapas[i].nome; $('leg').classList.add('v'); clearTimeout(tLeg); tLeg = setTimeout(() => $('leg').classList.remove('v'), 4500); } etAnt = i; }
function botoesCer() { $('cPlay').textContent = cer.tocando ? '❚❚ Pausar' : cer.t >= cer.total ? '↺ De novo' : cer.t > 0 ? '▶ Continuar' : '▶ Começar'; $('cSeg').classList.toggle('on', segue); $('cSeg').disabled = $('cLev').disabled = modo !== 'sent'; document.querySelectorAll('[data-x]').forEach(b => b.classList.toggle('on', +b.dataset.x === cer.vel)); }
function toca(v) { if (v) { para(); prepara(); if (cer.t >= cer.total) vaiPara(0); } cer.tocando = v; agitado = 2; botoesCer(); }
const horaCer = () => { if (!OP.sol) return; const h = Math.min(21, hBase + cer.t / cer.total * 40 / 60); if (Math.abs(h - E.hora) > .003) { E.hora = h; aplicaSol(false); } };
function baseHora() { hBase = OP.sol && cerAberta ? E.hora - cer.t / cer.total * 40 / 60 : E.hora; if (escolhendo) pintaBolinhas(); }
function vaiPara(t) { cer.t = Math.max(0, Math.min(cer.total, t)); salto = true; agitado = 2; horaCer(); marcaEtapa(); botoesCer(); R.shadowMap.needsUpdate = true; }
function passaCer(dt) {
  prepara(); if (!cer.pronto) return; const mexe = cer.tocando || agitado > 0 || salto; agitado -= dt;
  if (cer.tocando) { cer.t = Math.min(cer.total, cer.t + dt * cer.vel); if ((tHora += dt) > (nivel ? 2 : .7)) { tHora = 0; horaCer(); } marcaEtapa(); if (cer.t >= cer.total) toca(false); }
  if (!mexe) return; cer.quadro(dt, { meu: assento, mostra: OP.conv && !escolhendo, levantam: OP.pe, salto }); salto = false; if (++qSombra % (nivel ? 10 : 3) === 0) R.shadowMap.needsUpdate = true;
}
const fOlho = V(0, 0, 0); function sentado(dt) {
  const s = atual(); if (!s || !cer.pronto) return; const alvo = OP.pe ? cer.emPe() : 0; empe += (alvo - empe) * (1 - Math.exp(-dt * 5)); inclina += (teclas.has('d') - teclas.has('a') - inclina) * (1 - Math.exp(-dt * 6)); const f = .05 + .06 * empe, l = inclina * .32; // A e D: inclina o corpo para ver por cima do ombro do vizinho
  cam.position.set(s.x + Math.sin(s.r) * f + Math.cos(yaw) * l, OLHOS.sentado + (OLHOS.empe - OLHOS.sentado) * empe - Math.abs(l) * .15, s.z + Math.cos(s.r) * f - Math.sin(yaw) * l);
  if (segue) { cer.foco(fOlho); const p = cam.position, k = 1 - Math.exp(-dt * 3), dy = Math.atan2(p.x - fOlho.x, p.z - fOlho.z) - yaw; yaw += Math.atan2(Math.sin(dy), Math.cos(dy)) * k; pitch += (Math.max(-.4, Math.min(.3, Math.atan2(fOlho.y - .15 - p.y, Math.hypot(fOlho.x - p.x, fOlho.z - p.z)))) - pitch) * k; }
  cam.rotation.set(pitch, yaw, 0, 'YXZ');
}
let dPerto = 0; function perto() { if (++dPerto % 8) return; const p = cam.position, s = lista().map(s => [Math.hypot(s.x - p.x, s.z - p.z), s]).sort((a, b) => a[0] - b[0])[0]; vizinha = s && s[0] < 1 ? s[1] : null; if (vizinha && !$('leg').classList.contains('v')) { $('leg').textContent = 'E: sentar na cadeira ' + vizinha.n; $('leg').classList.add('v', 'dicaE'); } else if (!vizinha && $('leg').classList.contains('dicaE')) $('leg').classList.remove('v', 'dicaE'); }
let vizinha = null, inclina = 0; function teclaCer(k, e) { // devolve true quando a tecla já foi usada
  if (modo === 'pes' && k === 'e') { if (vizinha) sentaEm(vizinha); return true; }
  if (k === ' ' && cerAberta && e.target.tagName !== 'BUTTON') { e.preventDefault(); toca(!cer.tocando); return true; }
  if (modo !== 'sent') return false; if (k === 'a' || k === 'd') { teclas.add(k); return true; } if (k === 'e' || k === 'escape') { levanta(); return true; } if (k === 'arrowleft' || k === 'arrowright') { e.preventDefault(); outra(k === 'arrowleft' ? -1 : 1); return true; } return false;
}
// clarão quando o sol bate direto nos olhos de quem está olhando
let clarao = 0; const pSol = V(0, 0, 0), frenteCam = V(0, 0, 0); function ofusca(dt) {
  let a = 0; if (prim() && S.alt > .3) { cam.getWorldDirection(frenteCam); const c = frenteCam.dot(dSol); if (c > .45 && noSol(cam.position)) a = Math.min(.8, ((c - .45) / .55) ** 1.6 * .85 * lim(S.alt / 4)); }
  clarao += (a - clarao) * (1 - Math.exp(-dt * 6)); const el = $('brilho'); if (clarao < .01) { if (el.style.opacity !== '0') el.style.opacity = '0'; return; }
  pSol.copy(cam.position).addScaledVector(dSol, 100).project(cam); const x = (pSol.x + 1) * 50, y = (1 - pSol.y) * 50, cor = '#' + luzSol.color.getHexString(); el.style.opacity = clarao.toFixed(3); el.style.background = `radial-gradient(circle at ${x.toFixed(1)}% ${y.toFixed(1)}%, #fffbe8 0, ${cor}cc 12%, ${cor}55 38%, #0000 85%)`;
}
// quando o sol bate no rosto de quem senta aqui, à tarde
const memoSol = {}; function janelas(s) {
  const ch = [E.data, s.x.toFixed(2), s.z.toFixed(2)].join(); if (memoSol[ch]) return memoSol[ch]; const out = [], p = V(s.x, OLHOS.sentado, s.z), d = V(0, 0, 0); let ini = null;
  for (let h = 13; h <= 19.01; h += 1 / 12) { const q = sol(E.data, h), v = dir(q.az), c = Math.cos(q.alt * rad), on = noSol(p, q.alt, d.set(v.x * c, Math.sin(q.alt * rad), v.z * c)); if (on && ini === null) ini = h; if (!on && ini !== null) { out.push([ini, h - 1 / 12]); ini = null; } }
  if (ini !== null) out.push([ini, 19]);
  const junto = []; for (const j of out) { const u = junto[junto.length - 1]; if (u && j[0] - u[1] < .3) u[1] = j[1]; else junto.push(j); } return memoSol[ch] = junto.filter(j => j[1] - j[0] > .05); // as copas piscam: junta intervalos próximos
}
function painelCadeira() {
  const s = atual(); if (!s) { $('cInfo').innerHTML = '<p class="dica" style="margin:0">Escolha uma cadeira para ver tudo com os olhos de quem senta nela.</p>'; return; }
  const n = lista().length, A = cer.altar, on = noSol(V(s.x, OLHOS.sentado, s.z)), j = janelas(s); let onde = 'na sombra'; if (S.alt < .3) onde = 'sol já baixou';
  if (on && A) { const a = Math.atan2(A.x - s.x, A.z - s.z), b = Math.atan2(dSol.x, dSol.z), g = Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b))) / rad; onde = g < 50 ? 'nos olhos' : g < 120 ? 'de lado' : 'nas costas'; }
  $('cInfo').innerHTML = LN('Cadeira', `${s.n} de ${n}`) + (A ? LN('Distância do altar', mt(Math.hypot(A.x - s.x, A.z - s.z))) : '') + LN('Sol olhando o altar', onde, onde === 'nos olhos' ? 'ruim' : '') + LN('Pega sol à tarde', j.length ? j.map(([a, b]) => `${hhmm(a)}–${hhmm(b)}`).join('<br>') : 'não');
}
$('bSent').onclick = e => { e.currentTarget.blur(); escolhe(!escolhendo); }; $('cEsc').onclick = e => { e.currentTarget.blur(); escolhe(!escolhendo); };
$('bCer').onclick = e => { e.currentTarget.blur(); abreCer(!cerAberta); if (cerAberta && modo !== 'sent') avisa('Escolha uma cadeira ou aperte Começar para assistir daqui.'); }; $('cFec').onclick = () => abreCer(false);
$('cAnt').onclick = () => outra(-1); $('cPro').onclick = () => outra(1); $('cLev').onclick = () => { levanta(); canvas.focus(); };
$('cPlay').onclick = e => { toca(!cer.tocando); e.currentTarget.blur(); }; $('cSeg').onclick = e => { segue = !segue; botoesCer(); e.currentTarget.blur(); }; $('cT').oninput = e => vaiPara(+e.target.value);
$('cEt').onclick = e => { const b = e.target.closest('button'); if (b) { vaiPara(cer.etapas[+b.dataset.e].t); b.blur(); } };
document.querySelectorAll('[data-x]').forEach(b => b.onclick = () => { cer.vel = +b.dataset.x; botoesCer(); b.blur(); });
for (const [id, k] of [['oConv', 'conv'], ['oPe', 'pe'], ['oSol', 'sol']]) { $(id).checked = OP[k]; $(id).onchange = e => { OP[k] = e.target.checked; if (k === 'sol') { if (OP.sol) baseHora(); else hBase = E.hora; } salto = true; agitado = 1; R.shadowMap.needsUpdate = true; salvar(); }; }
canvas.addEventListener('wheel', e => { if (!prim()) return; e.preventDefault(); cam.fov = Math.max(25, Math.min(80, cam.fov + Math.sign(e.deltaY) * 3)); cam.updateProjectionMatrix(); sujo = true; }, { passive: false }); // aproximar o olhar

/* ---------- arrumação, checklist e compras ---------- */
const esc = t => String(t ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';'), url = l => /^https?:\/\//i.test(l || '') ? l : '';
const qtd = (n, u) => `${num(n)} ${u}`, unid = (u, n) => n === 1 ? { hastes: 'haste', ramos: 'ramo', 'peças': 'peça' }[u] || u : u;
function abreArr(v) { if (v === !$('arr').hidden) return; if (v && cerAberta) abreCer(false); $('arr').hidden = !v; document.body.classList.toggle('arr', v); $('bArr').classList.toggle('on', v); if (v) painelArr(); }
const totalConv = () => +E.convidados || PLANO.lugares, extras = () => E.extras.map(x => linhaExtra(x, totalConv(), PLANO.mesas));
const falta1 = l => `${qtd(l.falta, unid(l.un, l.falta))} · ${l.nome}`;
function painelArr() {
  const foco = document.activeElement?.dataset?.f, aba = E.aba || 'arr', rol = $('arrC').scrollTop; document.querySelectorAll('[data-aba]').forEach(b => { b.classList.toggle('on', b.dataset.aba === aba); b.setAttribute('aria-selected', b.dataset.aba === aba); });
  $('arrC').innerHTML = aba === 'arr' ? abaArr() : aba === 'lista' ? abaLista() : abaTemos(); $('arrC').scrollTop = rol; if (foco) $('arrC').querySelector(`[data-f="${CSS.escape(foco)}"]`)?.focus();
}
function abaArr() {
  const pl = RECEITAS.map(b => ({ b, p: b.id === receita().id ? PLANO : montar(lay().itens, receita(b.id), produtos(), { varal: E.varal }) })), R = receita(), at = PLANO, f = at.linhas.filter(l => l.falta), c = at.linhas.filter(l => l.confirmar), custo = f.reduce((s, l) => s + l.custo, 0);
  return `<p class="dica">Layout: <b>${esc(lay().nome)}</b>, ${at.mesas} mesas e ${at.lugares} cadeiras. A arrumação vale para qualquer layout.</p>` +
    pl.map(({ b, p }) => { const ok = p.linhas.filter(l => !l.falta && !l.confirmar).length, n = p.linhas.length; const parte = p.linhas.reduce((s, l) => s + (l.confirmar ? 0 : 1 - l.falta / l.precisa), 0); return `<button class="cartao ${b.id === R.id ? 'on' : ''}" data-r="${b.id}" data-f="r${b.id}" aria-pressed="${b.id === R.id}"><b>${b.nome}</b>${E.aj[b.id] ? ' <small>ajustada</small>' : ''}<span>${b.desc}</span><span class="bar"><i style="width:${n ? parte / n * 100 : 0}%"></i></span><small>${ok} de ${n} itens prontos</small></button>`; }).join('') +
    (R.id === 'temos' ? '' : `<details ${E.ajAberto ? 'open' : ''} id="ajuste"><summary>Ajustar esta arrumação</summary>
     ${escolha('toalha', 'Toalha', [['chao', 'Até o chão'], ['meia', 'Curta'], [0, 'Sem']], R.toalha)}${escolha('trilho', 'Trilho', [['comprido', 'Ao longo da mesa'], ['atravessado', 'Atravessado'], [0, 'Sem']], R.trilho)}${escolha('centro', 'Centro da mesa', Object.entries(CENTROS).map(([k, v]) => [k, v.n]), R.centro)}
     ${[['sousplat', 'Sousplat'], ['guardanapo', 'Guardanapo de tecido'], ['taca', 'Taça']].map(([k, n]) => `<label class="ck"><input type="checkbox" data-lug="${k}" data-f="l${k}" ${R.lugar.includes(k) ? 'checked' : ''}>${n}</label>`).join('')}<label class="ck"><input type="checkbox" data-sn="bolo" data-f="sbolo" ${R.bolo ? 'checked' : ''}>Flores na mesa do bolo</label><label class="ck"><input type="checkbox" data-sn="teto" data-f="steto" ${R.teto ? 'checked' : ''}>Arranjos suspensos</label><label class="ck"><input type="checkbox" data-sn="carreira" data-f="scarreira" ${R.carreira ? 'checked' : ''}>Carreira de flores no teto, em cima das fileiras</label>${E.aj[R.id] ? '<button data-ac="original">Voltar ao original</button>' : ''}</details>`) +
    `<label class="ck"><input type="checkbox" data-ac="laranja" data-f="laranja" ${E.verFalta ? 'checked' : ''}>Pintar de laranja no 3D o que falta</label>` +
    [...(totalConv() > at.lugares ? [`Este layout tem ${at.lugares} cadeiras para ${num(totalConv())} convidados. A louça é contada por cadeira.`] : []), ...at.avisos].map(a => `<p class="nota">${esc(a)}</p>`).join('') +
    `<h2>Falta para chegar nesta arrumação</h2>` + (f.length ? `<ul class="falta">${f.map(l => `<li>${esc(falta1(l))}</li>`).join('')}</ul>` : `<p class="dica">${c.length ? 'Nada a comprar, só a confirmar.' : 'Nada. Está tudo pronto.'}</p>`) + (c.length ? `<p class="dica">A confirmar com o local: ${c.map(l => `${num(l.precisa)} ${esc(l.nome.toLowerCase())}`).join(', ')}.</p>` : '') +
    (custo ? `<p class="dica">Custo estimado do que tem preço cadastrado: <b>${custo.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</b></p>` : '');
}
const escolha = (k, n, l, v) => `<div class="ln"><label for="aj-${k}">${n}</label><select id="aj-${k}" data-aj="${k}" data-f="a${k}">${l.map(([a, b]) => `<option value="${a}" ${String(a) === String(v) ? 'selected' : ''}>${b}</option>`).join('')}</select></div>`;
function abaLista() {
  const ls = [...PLANO.linhas, ...extras()], ok = ls.filter(l => !l.falta && !l.confirmar).length, vis = E.soFalta ? ls.filter(l => l.falta || l.confirmar) : ls;
  const linha = l => {
    const id = l.x ? 'x:' + l.x.id : 'p:' + l.p, varios = !l.x && l.prods.length > 1, pronto = !l.falta && !l.confirmar;
    return `<div class="it ${pronto ? 'ok' : ''}"><input type="checkbox" data-ok="${id}" data-f="k${id}" aria-label="${esc(l.nome)}: já temos tudo" ${pronto ? 'checked' : ''} ${varios ? 'disabled' : ''}><div class="nm">${esc(l.nome)}<small>${l.x ? `<input type="number" min="0" step="any" value="${l.x.q}" data-xq="${l.x.id}" data-f="q${l.x.id}" aria-label="Quantidade"> ${esc(l.un)} ${REGRAS[l.x.regra]} <button class="tira" data-xdel="${l.x.id}" aria-label="Tirar ${esc(l.nome)}">✕</button>` : esc(l.det)}</small></div><b>${num(l.precisa)}<small>${esc(unid(l.un, l.precisa))}</small></b><input type="number" min="0" step="any" value="${l.confirmar ? '' : l.tem}" placeholder="?" data-tem="${id}" data-f="t${id}" aria-label="Temos: ${esc(l.nome)}" ${varios ? 'disabled title="Soma de vários produtos: edite em O que temos"' : ''}><b class="${l.confirmar ? '' : l.falta ? 'ruim' : 'bom'}">${l.confirmar ? '?' : l.falta ? num(l.falta) : '✓'}</b></div>`;
  };
  return `<p class="dica"><b>${esc(receita().nome)}</b> no layout <b>${esc(lay().nome)}</b>, para ${num(totalConv())} convidados. ${ok} de ${ls.length} itens prontos.</p><div class="gr"><button data-ac="copia">Copiar lista</button><button data-ac="copiaFalta">Copiar o que falta</button></div><label class="ck"><input type="checkbox" data-ac="soFalta" data-f="soFalta" ${E.soFalta ? 'checked' : ''}>Mostrar só o que falta</label>
   <div class="it cab"><span></span><span>Item</span><span>Precisa</span><span>Temos</span><span>Falta</span></div>` +
    [...CATS, 'Comida, bebida e outros'].map(c => { const g = vis.filter(l => l.cat === c); return g.length ? `<h2>${c}</h2>${c[0] === 'C' && c[1] === 'o' ? '<p class="dica">Quantidades por pessoa são uma estimativa. Ajuste com o buffet.</p>' : ''}${g.map(linha).join('')}` : ''; }).join('') +
    `<form id="fx"><h2>Acrescentar um item</h2><input name="nome" placeholder="Nome do item" aria-label="Nome do item" required maxlength="80"><div class="tres"><input name="q" type="number" min="0" step="any" value="1" aria-label="Quantidade" required><select name="un" aria-label="Unidade">${['un', 'm', 'kg', 'L', 'caixas'].map(u => `<option>${u}</option>`).join('')}</select><select name="regra" aria-label="Regra">${Object.entries(REGRAS).map(([k, v]) => `<option value="${k}" ${k === 'fixo' ? 'selected' : ''}>${v}</option>`).join('')}</select></div><button>Acrescentar</button></form>`;
}
function abaTemos() {
  const l = produtos().filter(p => !p.manual), med = p => [p.diam && `Ø ${num(p.diam * 100)} cm`, p.alt && `altura ${num(p.alt * 100)} cm`, p.larg && `largura ${num(p.larg)} m`, p.comp && `comprimento ${num(p.comp)} m`].filter(Boolean).join(', ');
  return `<p class="dica">Produtos de verdade, com medida e cor. O desenho usa estas medidas; onde não há produto, entra um modelo genérico.</p>` +
    l.map(p => `<div class="prod">${p.foto ? `<img src="${esc(p.foto)}" alt="">` : `<span class="amo" style="background:${/^#[0-9a-f]{6}$/i.test(p.cor) ? p.cor : '#e6ddcd'}"></span>`}<div>${url(p.link) ? `<a href="${esc(url(p.link))}" target="_blank" rel="noopener noreferrer">${esc(p.nome)}</a>` : `<b>${esc(p.nome)}</b>`}<small>${esc(PAPEIS[p.papel].n)}${med(p) ? ' · ' + med(p) : ''}</small>${p.garante ? `<small>✓ ${esc(p.garante)}</small>` : ''}${p.obs ? `<small>${esc(p.obs)}</small>` : ''}${p.novo ? '<small>Cadastrado aqui na página</small>' : ''}</div><label><input type="number" min="0" step="any" value="${p.qtd ?? ''}" placeholder="${p.garante ? '✓' : '?'}" data-pq="${esc(p.id)}" data-f="p${esc(p.id)}" aria-label="Quantidade de ${esc(p.nome)}"><small>${p.comp ? 'peças' : unidade(p.papel)}</small></label>${p.novo ? `<button class="tira" data-pdel="${esc(p.id)}" aria-label="Tirar ${esc(p.nome)}">✕</button>` : ''}</div>`).join('') +
    `<form id="fp"><h2>Cadastrar um produto</h2><input name="nome" placeholder="Nome do produto" aria-label="Nome do produto" required maxlength="120"><select name="papel" aria-label="Para que serve">${CATS.map(c => `<optgroup label="${c}">${Object.entries(PAPEIS).filter(([, v]) => v.cat === c).map(([k, v]) => `<option value="${k}">${v.n}</option>`).join('')}</optgroup>`).join('')}</select><input name="link" type="url" placeholder="Link do produto" aria-label="Link do produto">
     <div class="tres"><label>Quantidade<input name="qtd" type="number" min="0" step="any" required></label><label>Preço (R$)<input name="preco" type="number" min="0" step="any"></label><label>Cor<input name="cor" type="color" value="#ffffff"></label></div><label class="ck"><input name="usaCor" type="checkbox">Usar esta cor no desenho</label>
     <div class="tres"><label>Diâmetro (cm)<input name="diam" type="number" min="1" max="100" step="any"></label><label>Altura (cm)<input name="alt" type="number" min="0.5" max="200" step="any"></label></div><div class="tres"><label>Largura do tecido (m)<input name="larg" type="number" min="0.05" max="6" step="any"></label><label>Comprimento, se já vem cortado (m)<input name="comp" type="number" min="0.1" max="50" step="any"></label></div><button>Cadastrar</button></form>`;
}
function poeTem(id, v) { // v = número, ou null para "não sei"
  const [t, k] = [id[0], id.slice(2)]; if (t === 'x') { const x = E.extras.find(x => x.id === k); if (x) x.tem = v || 0; } else { const l = PLANO.linhas.find(l => l.p === k).prods; if (l.length && !l[0].manual) poeQtd(l[0].id, v); else if (v) E.tem[k] = v; else delete E.tem[k]; } remonta();
}
function poeQtd(id, v) { const n = E.compras.find(p => p.id === id), b = COMPRAS.find(p => p.id === id); if (n) n.qtd = v; else if (b) E.qtd[id] = { v, base: b.qtd }; }
const remonta = () => { sincroniza(); painel(); salvar(); }, numero = i => i.value === '' ? null : Math.max(0, +i.value || 0);
async function copia(so) {
  const ls = [...PLANO.linhas, ...extras()].filter(l => !so || l.falta || l.confirmar), t = [`*${so ? 'O que falta' : 'Checklist'} do casamento*`, `${receita().nome}, layout ${lay().nome}, ${num(totalConv())} convidados`];
  for (const c of [...CATS, 'Comida, bebida e outros']) { const g = ls.filter(l => l.cat === c); if (g.length) t.push('', `*${c}*`, ...g.map(l => so && l.falta ? `- ${falta1(l)}` : `- ${qtd(l.precisa, unid(l.un, l.precisa))} · ${l.nome}${l.confirmar ? ' (confirmar com o local)' : l.falta ? ` (temos ${num(l.tem)}, ${l.falta === 1 ? 'falta' : 'faltam'} ${num(l.falta)})` : ' ✓'}`)); }
  const txt = t.join('\n'); try { await navigator.clipboard.writeText(txt); } catch { const a = document.createElement('textarea'); a.value = txt; document.body.append(a); a.select(); document.execCommand('copy'); a.remove(); } avisa('Lista copiada. É só colar no WhatsApp.');
}
const ajusta = (k, v) => { const id = receita().id; E.aj[id] = { ...E.aj[id], [k]: v }; remonta(); };
$('bArr').onclick = e => { e.currentTarget.blur(); abreArr($('arr').hidden); }; $('aFec').onclick = () => abreArr(false);
document.querySelectorAll('[data-aba]').forEach(b => b.onclick = () => { E.aba = b.dataset.aba; $('arrC').scrollTop = 0; painelArr(); salvar(); });
$('arrC').onclick = e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.r) { E.arr = d.r; remonta(); } else if (d.ac === 'original') { delete E.aj[receita().id]; remonta(); } else if (d.ac === 'copia' || d.ac === 'copiaFalta') copia(d.ac === 'copiaFalta');
  else if (d.xdel) { E.extras = E.extras.filter(x => x.id !== d.xdel); remonta(); } else if (d.pdel && confirm('Tirar este produto da lista?')) { E.compras = E.compras.filter(p => p.id !== d.pdel); remonta(); }
};
$('arrC').addEventListener('toggle', e => { if (e.target.id === 'ajuste') E.ajAberto = e.target.open; }, true);
$('arrC').onchange = e => {
  const i = e.target, d = i.dataset; if (d.aj) ajusta(d.aj, i.value === '0' ? 0 : i.value); else if (d.sn) ajusta(d.sn, i.checked ? 1 : 0); else if (d.lug) { const l = receita().lugar; ajusta('lugar', i.checked ? [...l, d.lug] : l.filter(x => x !== d.lug)); }
  else if (d.ac === 'laranja') { E.verFalta = i.checked; remonta(); } else if (d.ac === 'soFalta') { E.soFalta = i.checked; painelArr(); salvar(); }
  else if (d.tem) poeTem(d.tem, numero(i)); else if (d.ok) { const l = [...PLANO.linhas, ...extras()].find(l => (l.x ? 'x:' + l.x.id : 'p:' + l.p) === d.ok); poeTem(d.ok, i.checked ? Math.max(l.precisa, l.tem) : 0); }
  else if (d.pq) { poeQtd(d.pq, numero(i)); remonta(); } else if (d.xq) { E.extras.find(x => x.id === d.xq).q = numero(i) || 0; remonta(); }
};
$('arrC').onsubmit = e => {
  e.preventDefault(); const f = Object.fromEntries(new FormData(e.target)), n = (k, m = 1) => +f[k] > 0 ? +f[k] / m : undefined;
  if (e.target.id === 'fx') E.extras.push({ id: novoId(), nome: f.nome.trim(), un: f.un, regra: f.regra, q: +f.q || 0, tem: 0 });
  else E.compras.push({ id: novoId(), novo: 1, papel: f.papel, nome: f.nome.trim(), link: url(f.link), qtd: +f.qtd || 0, preco: n('preco'), cor: f.usaCor ? f.cor : undefined, diam: n('diam', 100), alt: n('alt', 100), larg: n('larg'), comp: n('comp') });
  e.target.reset(); remonta(); avisa('Adicionado');
};
/* ---------- celular: um painel por vez ---------- */
const abre = p => { document.body.dataset.p = p; document.querySelectorAll('[data-m]').forEach(b => { b.classList.toggle('on', b.dataset.m === p); b.setAttribute('aria-expanded', b.dataset.m === p); }); };
document.querySelectorAll('[data-m]').forEach(b => b.onclick = () => {
  const p = b.dataset.m === document.body.dataset.p ? '' : b.dataset.m; b.blur();
  if (p === 'arr') abreArr(true); else if (!$('arr').hidden) abreArr(false);
  if (p === 'cer') abreCer(true); abre(p);
});
// quem pede para ver ou mexer no deck fecha o painel
document.addEventListener('click', e => { if (CEL.matches && e.target.closest('#esq button,[data-v],#bRefFoto,#bSent,#bMed,#cEsc,#cPlay,#cFec,#aFec,[data-e]')) abre(''); });
canvas.addEventListener('pointerdown', () => { if (!CEL.matches || !document.body.dataset.p) return; if (!$('arr').hidden) abreArr(false); abre(''); }, true);

/* ---------- quadro a quadro ---------- */
function anda(dt) {
  const f = (teclas.has('w') || teclas.has('arrowup')) - (teclas.has('s') || teclas.has('arrowdown')), l = (teclas.has('d') || teclas.has('arrowright')) - (teclas.has('a') || teclas.has('arrowleft')), v = (teclas.has('shift') ? 4 : 1.7) * dt;
  if (f || l) { const dx = (-Math.sin(yaw) * f + Math.cos(yaw) * l) * v, dz = (-Math.cos(yaw) * f - Math.sin(yaw) * l) * v, p = cam.position; const ok = q => (noDeck(q) || !dentro(q, MARGEM)) && !BARRA.some(b => dentro(q, b)); for (const q of [{ x: p.x + dx, z: p.z + dz }, { x: p.x + dx, z: p.z }, { x: p.x, z: p.z + dz }]) if (ok(q) && Math.hypot(q.x, q.z) < 45) { p.x = q.x; p.z = q.z; break; } }
  cam.rotation.set(pitch, yaw, 0, 'YXZ');
}
const tmp = V(0, 0, 0), imagem = montarImagem(R, cena, cam);
function quadro() {
  const c = ativa(); grupoFita.visible = marcas.visible; telhado(); const plana = modo === 'top' || $('kLeve').checked; C.agua.visible = !plana; C.aguaPlana.visible = plana; cena.fog.far = modo === 'top' ? 9999 : 230; cena.fog.near = modo === 'top' ? 9000 : 60;
  if (plana || simples) R.render(cena, c); else imagem.render();
  const postos = []; const nomes = E.nomes && !E.dim && !(cerAberta && prim()); $('lug').hidden = !nomes; for (const r of [...rotulos, ...rotFita, ...(nomes ? lugares : [])]) { tmp.copy(r.p).project(c); r.d.style.display = tmp.z < 1 ? '' : 'none'; const x = (tmp.x + 1) / 2 * innerWidth; let y = (1 - tmp.y) / 2 * innerHeight; if (r.larg && tmp.z < 1) { for (let n = 0; n < 6 && postos.some(q => Math.abs(q.x - x) < (q.l + r.larg) / 2 && Math.abs(q.y - y) < 20); n++) y += 20; postos.push({ x, y, l: r.larg }); } r.d.style.left = x + 'px'; r.d.style.top = y + 'px'; } // rótulos de dimensão não ficam um em cima do outro
  c.getWorldDirection(tmp); $('agulha').setAttribute('transform', `rotate(${modo === 'top' ? 0 : -Math.atan2(tmp.x, -tmp.z) / rad})`);
}
let ult = performance.now();
// nivel 0: tudo o tempo todo. nivel 1 (placa fraca): imagem simples enquanto algo se mexe e a completa, uma vez só, quando para
// no modo leve e na vista de cima a água é parada, então também só se desenha quando algo muda
let simples = false, parado = 0, pronto = false, chave = '';
const mexeu = () => { if (cerAberta && (cer.tocando || agitado > 0)) sujo = true; const c = ativa(), k = [...c.position.toArray(), ...c.quaternion.toArray(), c.zoom].map(n => n.toFixed(4)).join(); const m = k !== chave || sujo || tocando || !!arr; chave = k; sujo = false; return m; };
// em movimento, usa menos pixels até ficar fluido; parou, volta à resolução cheia
let nQ = 0, sQ = 0; function afina(dt) {
  if (parado) { nQ = sQ = 0; return; } // o primeiro quadro depois de uma pausa carrega o tempo da imagem completa
  sQ += dt; if (++nQ < 10) return; const m = sQ / nQ; nQ = sQ = 0; if (m > .03 && escala > .5) escala = Math.max(.5, escala - (m > .045 ? .3 : .15));
}
const resolucao = r => { if (Math.abs(R.getPixelRatio() - r) > .001) R.setPixelRatio(r); };
for (const ev of ['input', 'change', 'click']) document.addEventListener(ev, () => { sujo = true; });
// se o computador não acompanha, baixa a qualidade sozinho: primeiro a resolução, depois o modo leve
let conta = 0, soma = 0, mediu = 0; function vigia(dt) {
  if (document.hidden || dt >= .1 && conta < 3 || nivel > 1 || (nivel === 1 && (!simples || escala > .5)) || $('kLeve').checked || modo === 'top') { conta = soma = 0; return; }
  conta++; soma += dt; if (conta < 40 && soma < 1.5) return; const m = soma / conta; conta = soma = 0; if (!mediu++) return; // a primeira medida inclui o carregamento
  if (m > (nivel ? .09 : .05)) { nivel++; sujo = true; if (nivel > 1) { $('kLeve').checked = true; exibe(); avisa('Liguei o modo leve para não travar. Dá para desligar em "Mostrar".'); } else tam(); }
}
function laco(t) {
  requestAnimationFrame(laco); const dt = Math.min(.1, (t - ult) / 1000); ult = t; vigia(dt);
  if (tocando) { E.hora += dt * .55; if (E.hora >= 20.5) { E.hora = 20.5; para(); } aplicaSol(false); }
  if (cerAberta) passaCer(dt);
  if (modo === 'pes') { anda(dt); perto(); } else if (modo === 'sent') sentado(dt); else if (modo === 'orb') oP.update(); else oT.update();
  if (passou && medindo) { const m = ondeEncosta(passou), nada = !m && !mirando; mirando = m; passou = null; if (!nada) desenhaFita(); }
  ofusca(dt);
  if (!nivel && !$('kLeve').checked && modo !== 'top') { simples = false; resolucao(nitidez); C.agua.material.uniforms.time.value += dt * .22; quadro(); return; }
  if (mexeu()) { afina(dt); parado = 0; pronto = false; simples = true; resolucao(nitidez * escala); C.agua.material.uniforms.time.value += dt * .22; quadro(); } else if (!pronto && (parado += dt) > .25) { simples = false; resolucao(nitidez); quadro(); pronto = true; }
}
listaLay(); vista('orb'); document.querySelector('[data-v=orb]').classList.add('on'); exibe(); refaz(); aplicaSol(false);
setTimeout(() => { ult = performance.now(); requestAnimationFrame(t => { try { laco(t); } finally { $('carga').remove(); } }); }, 60); // dá tempo de o aviso aparecer antes da primeira imagem, que é a demorada
window.__deck = { get fitas() { return fitas.map(f => [f.a, f.b].map(p => solto(p, lay().itens)?.toArray())); }, tamanho: ids => tamanho(lay().itens.filter(i => ids.includes(i.id)), malhas),  get varal() { return C.luzes.varal.userData; }, get plano() { return PLANO; }, sincroniza, cer, lista, sentaEm, vaiPara, get modo() { return modo; }, get olhar() { return [yaw, pitch]; }, set olhar(v) { segue = false; [yaw, pitch] = v; }, E, R, cam, oP, get resumo() { return resumoAnt; }, get sol() { return S; }, noSol: (x, y, z) => noSol(V(x, y, z)), vista, get prob() { return prob; }, get sel() { return sel; }, setHora: h => { E.hora = h; aplicaSol(false); }, proj: (x, y, z) => { const p = V(x, y, z).project(ativa()); return [(p.x + 1) / 2 * innerWidth, (1 - p.y) / 2 * innerHeight]; }, pose: (x, y, z, tx, ty, tz) => { cam.position.set(x, y, z); oP.target.set(tx, ty, tz); } };
