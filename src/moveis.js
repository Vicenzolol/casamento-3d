// Móveis e decoração em tamanho real. A frente de cada peça é o lado +z.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { POSTES, SAIDA, FORA, SAI, caixa, invade, noDeck } from './geometria.js';
import * as D from './decoracao.js';

export const CORES = { preta: '#1d1e20', branca: '#f8f6f1', azul: '#7391b0', offwhite: '#f0e9db', madeira: '#a8744a', verde: '#7c8f6c', rosa: '#d9a7a0', vinho: '#6e2433' };
const cx = (w, h, d, x, y, z) => new THREE.BoxGeometry(w, h, d).translate(x, y, z);
const cl = (r1, r2, h, x, y, z, s = 16) => new THREE.CylinderGeometry(r1, r2, h, s).translate(x, y, z);
const es = (r, x, y, z) => new THREE.SphereGeometry(r, 8, 6).translate(x, y, z);
const cache = {}, mats = {};
const geo = (k, f) => cache[k] ||= mergeGeometries(f());
const mat = (c, r = .6) => mats[c + r] ||= new THREE.MeshStandardMaterial({ color: c, roughness: r });
const peca = (k, f, m) => { const o = new THREE.Mesh(geo(k, f), m); o.castShadow = o.receiveShadow = true; return o; };
// decoração pintada por vértice: op = opaco, vi = vidro, fogo = chama
const mPint = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .62, side: THREE.DoubleSide }), mVidro = new THREE.MeshStandardMaterial({ color: '#f4fafc', roughness: .04, transparent: true, opacity: .26, side: THREE.DoubleSide, depthWrite: false }), mFogo = new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffc772').multiplyScalar(2.5) });
const mFalta = new THREE.MeshStandardMaterial({ color: '#f5780f', roughness: .8, transparent: true, opacity: .5, side: THREE.DoubleSide, depthWrite: false });
let verFalta = false; export const mostraFalta = v => { verFalta = v; }; // pinta de laranja o que ainda não foi comprado
const mAsa = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .5, transparent: true, opacity: .8, side: THREE.DoubleSide });
// frases dos cartões, 4 num desenho só (2 × 2)
let mTxt; const cartoes = () => mTxt ||= (() => {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 704; const g = c.getContext('2d'); g.fillStyle = '#fffdf8'; g.fillRect(0, 0, 1024, 704); g.fillStyle = '#4a5f7d'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = 'italic 54px Georgia, serif';
  D.FRASES.forEach((l, i) => { const x = i % 2 * 512, y = (i >> 1) * 352; g.strokeStyle = '#c9a24e'; g.lineWidth = 5; g.strokeRect(x + 18, y + 18, 476, 316); l.forEach((t, k) => g.fillText(t, x + 256, y + 176 + (k - (l.length - 1) / 2) * 72, 440)); });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return new THREE.MeshStandardMaterial({ map: t, color: '#cfcbc2', roughness: 1 });
})();
const DEC = { op: mPint, vi: mVidro, fogo: mFogo, asa: mAsa, get txt() { return cartoes(); } }, deco = new Map(); // geometria de cada arrumação, por ficha
const guarda = (k, f) => { if (!deco.has(k)) deco.set(k, f()); return deco.get(k); };
export function limpaDeco(usadas) { if (deco.size < 60) return; for (const [k, e] of deco) if (!usadas.has(k)) { (e.isBufferGeometry ? [e] : Object.values(e)).forEach(g => g.dispose()); deco.delete(k); } }
const enfeite = (k, f) => { const e = guarda(k, f); return Object.entries(e).map(([n, g]) => { const x = n[0] === 'x', t = x ? n.slice(1) : n, o = new THREE.Mesh(g, x && verFalta ? mFalta : DEC[t]); o.castShadow = o.receiveShadow = t === 'op'; o.userData.deco = k; return o; }); };
const toalha = (w, d, t, h = .74) => { const k = ['toalha', w, d, h, t.cai].join(), o = new THREE.Mesh(guarda(k, () => D.toalha(w, d, h, Math.max(.05, h - t.cai))), t.f && verFalta ? mFalta : mats['t' + t.cor] ||= new THREE.MeshStandardMaterial({ color: t.cor, roughness: .92, side: THREE.DoubleSide })); o.castShadow = o.receiveShadow = true; o.userData.deco = k; return o; };
const chave = (n, sp) => n + JSON.stringify(sp);
// monograma dos adesivos e das tags, em dourado escuro sobre fundo transparente
let mSelo; const selo = () => mSelo ||= (() => {
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); g.fillStyle = g.strokeStyle = '#8a6420'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '92px Georgia, serif'; g.fillText('V', 78, 132); g.fillText('F', 180, 132); g.lineWidth = 5; g.beginPath(); g.moveTo(130, 78); g.lineTo(130, 182); g.stroke();
  g.lineWidth = 4; for (const a of [.35, 3.5]) { g.beginPath(); g.arc(128, 128, 112, a, a + 1.5); g.stroke(); for (let i = 0; i < 6; i++) { const t = a + .1 + i * .25; g.beginPath(); g.ellipse(128 + Math.cos(t) * 104, 128 + Math.sin(t) * 104, 13, 5, t + .7, 0, 7); g.fill(); } }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return new THREE.MeshStandardMaterial({ map: t, transparent: true, alphaTest: .15, roughness: .5 });
})();
let mFrase; const frase = () => mFrase ||= (() => {
  const c = document.createElement('canvas'); c.width = 384; c.height = 442; const g = c.getContext('2d'); g.fillStyle = '#fbf8f1'; g.fillRect(0, 0, 384, 442); g.fillStyle = '#3c3a37'; g.textAlign = 'center'; g.font = 'italic 52px Georgia, serif';
  ['Até aqui', 'nos ajudou', 'o Senhor'].forEach((t, i) => g.fillText(t, 192, 130 + i * 78)); g.font = '26px Georgia, serif'; g.fillText('1 Samuel 7:12', 192, 375); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return new THREE.MeshStandardMaterial({ map: t, roughness: .95, side: THREE.DoubleSide });
})();
const pernas = (w, d, h, e) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => cx(e, h, e, i * (w / 2 - e / 2), h / 2, j * (d / 2 - e / 2)));
const tampos = n => peca('mesas' + n, () => Array.from({ length: n }, (_, i) => [cx(.695, .035, .7, 0, .705, 0), cx(.62, .07, .62, 0, .66, 0), ...pernas(.66, .66, .69, .055)].map(g => g.translate((i - (n - 1) / 2) * .7, 0, 0))).flat(), mat(CORES.preta, .55));
// mesa com a ficha da arrumação por cima
const vestida = (n, sp) => { const w = +(n * .7).toFixed(2), { falta, toalha: t, teto, ...resto } = sp; const base = tampos(n); if (t) base.scale.set((w - .05) / w, .985, .93); return [base, ...(t ? [toalha(w, .7, t)] : []), ...enfeite(chave('p' + n + !!t, resto), () => D.posta(sp, w, .7)), ...(teto ? enfeite(chave('car', { ...teto, y: 0 }), () => D.carreira(teto)).map(o => { o.position.y = teto.y; return o; }) : [])]; };
const longa = n => ({ nome: `${n} mesas juntas`, ic: '▬', w: +(n * .7).toFixed(2), d: .7, cor: 'branca', mesas: n, oculto: 1, faz: (c, sp) => vestida(n, sp) });
const panoBuffet = (w, d, c, sp) => c === 'madeira' || !sp.toalha ? [] : [toalha(w, d, { cor: sp.toalha.cor || CORES[c], f: sp.toalha.f, cai: .72 }, .785)];
const rechauds = (k, xs, sp) => xs.flatMap((x, i) => { const u = (sp.rech || [])[i]; if (!u) return []; const o = peca('rechaud', () => [cx(.5, .1, .36, 0, .87, 0), cx(.46, .05, .32, 0, .94, 0), cx(.12, .02, .03, 0, .975, .1)], u.f && verFalta ? mFalta : mat(u.cor || '#b8bcc0', .3)); o.position.x = x; o.userData.deco = 1; return [o]; });
let s = 3; const al = () => (s = s * 16807 % 2147483647) / 2147483647;
const buque = (n, r, x, y, z) => Array.from({ length: n }, () => es(.035 + al() * .035, x + (al() - .5) * r * 2, y + (al() - .3) * r, z + (al() - .5) * r * 2));

export const TIPOS = {
  mesa: { nome: 'Mesa 70×70', ic: '▦', w: .7, d: .7, cor: 'preta', faz: (c, sp) => vestida(1, sp), mesas: 1 },
  ...Object.fromEntries([3, 4, 5, 6, 7, 8].map(n => ['longa' + n, longa(n)])), longa9x10: longa(9), longa8x9: longa(8), longa7x8: longa(7), longa6x7: longa(6), longa10x12: longa(10), longa11x13: longa(11), longa5x6: longa(5),
  cadeira: { nome: 'Cadeira', ic: '🪑', w: .46, d: .5, cor: 'preta', lugar: 1, faz: c => [peca('cad', D.cadeira, mat(CORES[c], .42))] },
  altar: { nome: 'Arco do altar', ic: '⛩', w: 2.1, d: .6, cor: 'offwhite', faz: c => [peca('arco', () => [cx(.08, 2.1, .08, -.95, 1.05, 0), cx(.08, 2.1, .08, .95, 1.05, 0), cx(2.1, .08, .08, 0, 2.08, 0), cx(.5, .05, .5, -.8, .025, 0), cx(.5, .05, .5, .8, .025, 0)], mat(CORES.madeira)), peca('arcofl', () => [...buque(46, .24, -.75, 2, .03), ...buque(34, .2, -.93, 1.65, .03), ...buque(24, .17, .9, 1.95, .03)], mat(CORES[c], .9)), peca('arcofo', () => [...buque(30, .28, -.8, 1.95, 0), ...buque(18, .2, .9, 1.9, 0)], mat('#5d7a48', .9))] },
  mesaaltar: { nome: 'Mesa do pastor', ic: '✝', w: 1.1, d: .5, cor: 'madeira', faz: (c, sp) => [peca('maltar', () => [cx(1.1, .045, .5, 0, .815, 0), cx(1, .11, .42, 0, .74, 0), ...pernas(1.02, .44, .8, .075)], mat(c === 'madeira' ? '#6b4128' : CORES[c], .5)), ...enfeite(chave('altar', { a: sp.arr, d: sp.deitado, l: sp.lant, w: sp.fileira }), () => D.enfeiteAltar(sp)), ...(!sp.versiculo ? [] : [(() => { const o = new THREE.Group(), a = new THREE.Mesh(cache.fr ||= new THREE.PlaneGeometry(.6, .69).translate(-.05, .495, .258), sp.versiculo.f && verFalta ? mFalta : frase()), b = new THREE.Mesh(cache.fr2 ||= new THREE.BoxGeometry(.6, .004, .51).translate(-.05, .84, 0), mat('#fbf8f1', .95)); a.castShadow = a.receiveShadow = b.receiveShadow = true; o.add(a, b); o.userData.deco = 1; return o; })()])] },
  juta: { nome: 'Tapete de juta', ic: '▭', w: 1.9, d: 1.25, cor: 'madeira', plano: 1, faz: (c, sp) => [peca('juta', () => [cx(1.9, .012, 1.25, 0, .008, 0)], mat(sp.cor || (c === 'madeira' ? '#b99a6b' : CORES[c]), 1))] },
  florteto: { nome: 'Flores suspensas', ic: '❀', w: 2, d: .5, cor: 'azul', plano: 1, alto: 1, faz: (c, sp) => { if (!sp.arr) return []; const e = enfeite(chave('teto', sp), () => D.suspenso(sp)); e.forEach(o => o.position.y = 2.42); return e; } },
  tapete: { nome: 'Tapete / passarela', ic: '▮', w: 1, d: 4, cor: 'offwhite', plano: 1, faz: (c, sp) => [peca('tapete', () => [cx(1, .012, 4, 0, .008, 0)], mat(sp.cor || CORES[c], 1))] },
  bolo: { nome: 'Mesa do bolo', ic: '🎂', w: 1.49, d: .41, alt: .83, cor: 'offwhite', faz: (c, sp) => sp.aparador ? enfeite(chave('bolo', sp), () => D.mesaBolo(sp)) : [] },
  estante: { nome: 'Estante das lembrancinhas', ic: '🎁', w: .65, d: .3, cor: 'madeira', faz: (c, sp) => {
    const Y = [.31, .6, .91, 1.2], n = sp.potes || 0, potes = Y.slice(0, 3).reverse().flatMap(y => [.06, -.06].flatMap(z => [-2, -1, 0, 1, 2].map(i => [i * .115, y + .02, z]))).slice(0, n);
    // chaveiros: coração de crochê deitado, com a argola em cima e a tag de 2 cm presa nela; 5 filas de 10 na prateleira de cima
    const nc = Math.max(sp.tags || 0, sp.arg || 0), chave = q => Array.from({ length: q }, (_, i) => [(i % 10 - 4.5) * .062, Y[3] + .02, .082 - Math.floor(i / 10) * .042]);
    const deita = (g, [x, y, z]) => g.rotateX(-.95).translate(x, y, z), cor = () => { const s = new THREE.Shape(); s.moveTo(0, -.02); s.bezierCurveTo(-.034, .004, -.024, .024, -.011, .022); s.bezierCurveTo(-.003, .021, 0, .014, 0, .013); s.bezierCurveTo(0, .014, .003, .021, .011, .022); s.bezierCurveTo(.024, .024, .034, .004, 0, -.02); return new THREE.ExtrudeGeometry(s, { depth: .007, bevelSize: .0025, bevelThickness: .0025, bevelSegments: 2, curveSegments: 6 }); };
    const lote = (k, q, faz, m) => q ? [peca(k + q, faz, m)] : [];
    return [peca('est-aro', () => [...[-.3, .3].flatMap(x => [cx(.018, 1.3, .018, x, .65, 0), cx(.018, .018, .3, x, .01, 0)]), cx(.6, .018, .018, 0, .02, 0), new THREE.TorusGeometry(.3, .009, 8, 32, Math.PI).translate(0, 1.3, 0)], mat('#c9a25a', .35)),
      peca('est-tab', () => Y.map(y => cx(.65, .025, .24, 0, y, 0)), mat('#d9b27c', .7)),
      ...lote('est-sus', n, () => potes.map(([x, y, z]) => cl(.036, .036, .05, x, y + .022, z, 14)), mat('#f7f2e6', .8)),
      ...lote('est-tam', n, () => potes.map(([x, y, z]) => cl(.04, .04, .008, x, y + .056, z, 14)), mat('#dfe6ec', .2)),
      ...lote('est-fit', n, () => potes.map(([x, y, z]) => cl(.041, .041, .006, x, y + .028, z, 14)), mat('#b8925a', .9)),
      ...lote('est-ade', sp.ades || 0, () => potes.slice(0, sp.ades).map(([x, y, z]) => new THREE.PlaneGeometry(.06, .06).rotateX(-Math.PI / 2).translate(x, y + .0606, z)), selo()),
      ...lote('est-cor', nc, () => chave(nc).map(p => deita(cor(), p)), mat('#a9c4e4', .9)),
      ...lote('est-tag', sp.tags || 0, () => chave(sp.tags).map(p => deita(cl(.01, .01, .0012, 0, 0, 0, 18).rotateX(Math.PI / 2).translate(0, .006, .0112), p)), mat('#d2a94e', .3)),
      ...lote('est-tse', sp.tags || 0, () => chave(sp.tags).map(p => deita(new THREE.PlaneGeometry(.019, .019).translate(0, .006, .0121), p)), selo()),
      ...lote('est-arg', sp.arg || 0, () => chave(sp.arg).map(p => deita(new THREE.TorusGeometry(.008, .0011, 6, 18).translate(0, .024, .0105), p)), mat('#d2a94e', .3))];
  } },
  buffet: { nome: 'Buffet 1,80', ic: '🍽', w: 1.8, d: .7, cor: 'offwhite', faz: (c, sp) => [peca('buf', () => [cx(1.8, .04, .7, 0, .76, 0), ...pernas(1.74, .64, .75, .06)], mat(CORES.madeira)), ...panoBuffet(1.8, .7, c, sp), ...rechauds('rech', [-.6, 0, .6], sp)] },
  buffetg: { nome: 'Buffet de massas 3,60', ic: '🍝', w: 3.6, d: .8, alt: .78, cor: 'branca', faz: (c, sp) => [peca('bufgm', () => [cx(3.6, .04, .8, 0, .76, 0), ...pernas(3.54, .74, .75, .06)], mat(CORES.madeira)), ...panoBuffet(3.6, .8, c, sp), ...rechauds('bufgr', [-.9, -.3, .3, .9, 1.45], sp), peca('bufgp', () => [-.15, .15].map(z => cl(.13, .1, .2, -1.5, .89, z, 24)), mat('#fbfaf6', .35))] },
  passarela: { nome: 'Caminho da noiva', ic: '▮', w: 1, d: 10.8, cor: 'offwhite', plano: 1, oculto: 1, faz: (c, sp) => [peca('passarela', () => [cx(1, .012, 10.8, 0, .008, 0)], mat(sp.cor || CORES[c], 1))] },
  passarelag: { nome: 'Caminho da noiva', ic: '▮', w: 1, d: 11.7, cor: 'offwhite', plano: 1, oculto: 1, faz: (c, sp) => [peca('passarelag', () => [cx(1, .012, 11.7, 0, .008, 0)], mat(sp.cor || CORES[c], 1))] },
  som: { nome: 'Caixa de som', ic: '🔊', w: .7, d: .7, cor: 'preta', faz: () => [peca('som', () => [cl(.02, .02, 1.3, 0, .75, 0, 8), cx(.42, .68, .36, 0, 1.6, 0), ...[0, 2.09, 4.19].map(a => new THREE.CylinderGeometry(.013, .013, .72, 6).rotateX(.62).translate(0, .28, .2).rotateY(a))], mat('#1a1a1b', .8))] },
  flores: { nome: 'Vaso de flores', ic: '💐', w: .4, d: .4, cor: 'offwhite', faz: (c, sp) => [peca('vaso', () => [cl(.15, .1, .5, 0, .25, 0)], mat(CORES[c], .7)), ...(sp.arr ? enfeite(chave('vfl', sp), () => D.vasoChao(sp)) : [])] },
  sofa: { nome: 'Lounge / sofá', ic: '🛋', w: 1.6, d: .8, cor: 'offwhite', lugar: 2, faz: c => [peca('sofa', () => [cx(1.6, .25, .75, 0, .28, 0), cx(1.6, .42, .18, 0, .6, -.31), cx(.16, .28, .75, -.72, .5, 0), cx(.16, .28, .75, .72, .5, 0)], mat(CORES[c], .95))] },
  pessoa: { nome: 'Pessoa 1,70 m', ic: '🧍', w: .45, d: .35, cor: 'verde', faz: c => [peca('pess', () => [cl(.17, .12, .62, 0, 1.14, 0), cl(.07, .06, .84, -.08, .42, 0, 10), cl(.07, .06, .84, .08, .42, 0, 10), cl(.045, .035, .58, -.21, 1.12, 0, 8), cl(.045, .035, .58, .21, 1.12, 0, 8)], mat(CORES[c], .9)), peca('cab', () => [new THREE.SphereGeometry(.115, 16, 12).translate(0, 1.585, 0)], mat('#a9785a', .8))] },
};
const hitG = new THREE.BoxGeometry(1, 1, 1).translate(0, .5, 0), hitM = new THREE.MeshBasicMaterial();
// sp = ficha da peça, vinda de montar() em arrumacao.js
export function criar(it, sp = {}) {
  const t = TIPOS[it.k], g = new THREE.Group(); if (!sp.oculta) t.faz(it.c || t.cor, sp).forEach(m => { if (sp.falta && verFalta && m.isMesh && !m.userData.deco) m.material = mFalta; g.add(m); });
  const alt = t.alto ? .9 : t.plano ? .03 : { cadeira: .88, altar: 2.1, som: 1.95, pessoa: 1.7, flores: .9 }[it.k] || .85;
  const h = new THREE.Mesh(hitG, hitM); h.scale.set(t.w, alt, t.d); h.position.y = t.alto ? 2.05 : 0; h.visible = false; h.userData.id = it.id; h.userData.oculta = !!sp.oculta; g.add(h); g.userData.hit = h;
  g.position.set(it.x, 0, it.z); g.rotation.y = it.r; return g;
}

let seq = Date.now() % 1e9;
export const novoId = () => 'i' + (seq++).toString(36);
const it = (k, x, z, r, g, c) => ({ id: novoId(), k, x, z, r, g: g || novoId(), c: c || TIPOS[k].cor });
export const girar = (x, z, r) => ({ x: x * Math.cos(r) + z * Math.sin(r), z: -x * Math.sin(r) + z * Math.cos(r) });

// n mesas juntas, uma cadeira de cada lado por mesa; a e b = cadeira na ponta
const fila = (n, a, b, p = n) => [['longa' + n + (p === n ? '' : 'x' + p), 0, 0, 0], ...Array.from({ length: p }, (_, i) => (i - (p - 1) / 2) * .7 * n / p).flatMap(x => [['cadeira', x, .6, Math.PI], ['cadeira', x, -.6, 0]]), ...(b ? [['cadeira', n * .35 + .25, 0, -Math.PI / 2]] : []), ...(a ? [['cadeira', -n * .35 - .25, 0, Math.PI / 2]] : [])];
// Conjuntos: posições relativas ao centro
export const CONJ = {
  mesa4: { nome: 'Mesa + 4 cadeiras', ic: '✚', itens: [['mesa', 0, 0, 0], ['cadeira', 0, .58, Math.PI], ['cadeira', 0, -.58, 0], ['cadeira', .58, 0, -Math.PI / 2], ['cadeira', -.58, 0, Math.PI / 2]] },
  mesa6: { nome: '2 mesas + 6 cadeiras', ic: '⬌', itens: [['mesa', -.35, 0, 0], ['mesa', .35, 0, 0], ...[-.35, .35].flatMap(x => [['cadeira', x, .53, Math.PI], ['cadeira', x, -.53, 0]]), ['cadeira', .88, 0, -Math.PI / 2], ['cadeira', -.88, 0, Math.PI / 2]] },
  fila4: { nome: 'Fileira de 4', ic: '⋯', itens: [-.78, -.26, .26, .78].map(x => ['cadeira', x, 0, 0]) },
  fila6: { nome: 'Fileira de 6', ic: '⋯', itens: [-1.3, -.78, -.26, .26, .78, 1.3].map(x => ['cadeira', x, 0, 0]) },
};
for (const n of [4, 6, 8]) CONJ['longa' + n] = { nome: `Fileira de ${n} mesas (${n * 2 + 2})`, ic: '▬', itens: fila(n, 1, 1) };
export function conjunto(k, x, z, r, c) {
  const g = novoId(); return CONJ[k].itens.map(([t, a, b, rr]) => { const p = girar(a, b, r); return it(t, x + p.x, z + p.z, r + rr, g, c && c[t]); });
}
export const avulso = (k, x, z, r = 0, c) => [it(k, x, z, r, null, c)];

const OBST = [{ x: 0, z: 0, w: .28 }, ...POSTES.map(p => ({ ...p, w: .24 }))].map(p => caixa(p.x, p.z, 0, p.w, p.w));
export const obstaculos = OBST;
export const pe = i => caixa(i.x, i.z, i.r, TIPOS[i.k].w, TIPOS[i.k].d);
export function problemas(itens) {
  const bate = new Set(), fora = new Set(), P = itens.map(pe);
  itens.forEach((a, i) => {
    if (!P[i].every(noDeck)) fora.add(a.id);
    if (TIPOS[a.k].plano) return;
    if (OBST.some(o => invade(P[i], o) > .02)) bate.add(a.id);
    for (let j = i + 1; j < itens.length; j++) {
      const b = itens[j]; if (TIPOS[b.k].plano || Math.hypot(a.x - b.x, a.z - b.z) > (Math.hypot(TIPOS[a.k].w, TIPOS[a.k].d) + Math.hypot(TIPOS[b.k].w, TIPOS[b.k].d)) / 2) continue;
      const par = a.k + b.k, folga = /^(mesa|longa[\dx]+)cadeira$|^cadeira(mesa|longa[\dx]+)$/.test(par) ? .32 : .02; // cadeira pode entrar embaixo da mesa
      if (invade(P[i], P[j]) > folga) { bate.add(a.id); bate.add(b.id); }
    }
  });
  return { bate, fora };
}

/* ---------- layouts iniciais ---------- */
const eixo = { x: -FORA.x, z: -FORA.z }, lat = { x: -eixo.z, z: eixo.x };
const pt = (s, l) => ({ x: eixo.x * s + lat.x * l, z: eixo.z * s + lat.z * l });
const olhar = d => Math.atan2(d.x, d.z);
// Mesas juntas em fileira, como na foto de referência. s = para o fundo do deck, l = para a direita de quem entra
// linhas = [mesas, s, l, lugares por lado]; cada fileira tem mais uma cadeira em cada ponta
export const ANTIGO60 = [[7, -.95, -1.2], [7, -.95, 1.2], [6, .4, -3.38], [6, .4, 3.38]], PARA75 = [[8, -.95, -1.2, 9], [8, -.95, 1.08, 9], [7, .05, -3.4, 8], [7, .55, 3.25, 8]];
const PARA60 = [[7, .05, -3.38, 8], [8, -.75, -1.03, 9], [9, -.6, 1.62, 10]];
export function fileiras(cheio, lado) {
  const out = [], r = Math.atan2(-eixo.z, eixo.x), volta = olhar({ x: -eixo.x, z: -eixo.z }), p = (k, s, l, rr, c) => { const q = pt(s, l); out.push(...avulso(k, q.x, q.z, rr, c)); };
  const linhas = lado ? PARA60 : cheio || [[8, -.75, -1.15], [6, -.05, -3.42]];
  for (const [n, s, l, por] of linhas) { const q = pt(s, l), g = novoId(); for (const [k, a, b, rr] of fila(n, 1, 1, por)) { const v = girar(a, b, r); out.push(it(k, q.x + v.x, q.z + v.z, r + rr, g)); } }
  if (cheio) { p('bolo', 4.35, -1.45, volta); p('juta', 3.75, 1.1, volta); p('mesaaltar', 3.75, 1.1, volta); p('florteto', 4.3, -1.45, volta); for (const l of [-1.2, 1.2]) p('florteto', -.9, l, r); }
  else if (lado) { p('bolo', 4.35, -1.45, volta); const q = pt(.9, 3.75), d = olhar({ x: -q.x, z: -q.z }); p('juta', .9, 3.75, d); p('mesaaltar', .9, 3.75, d); p('florteto', 4.1, -1.45, volta); p('florteto', -.6, -1.03, r); p('florteto', -.6, 1.62, r); }
  else { p('bolo', 4.35, -1.5, volta); const q = pt(1.75, 3.05), d = olhar({ x: -q.x, z: -q.z }); p('juta', 1.75, 3.05, d); p('mesaaltar', 1.75, 3.05, d); p('florteto', 4.1, -1.5, volta); p('florteto', .3, -1.15, r); p('florteto', .3, -3.3, r); }
  return out;
}
// Corredor da noiva: linha reta da entrada até a mesa do pastor, no poste sudoeste, com as fileiras paralelas a ela.
// t = metros a partir da entrada; o = afastamento do corredor (positivo = lado do poste central)
// linhas = [mesas, lugares por lado, t, o, cadeira na ponta da entrada, na ponta do altar, lugar pulado por causa do poste]
const CORREDOR = {
  60: { altar: .2, bolo: .55, linhas: [[6, 7, 8.8, -1.62, 1, 1], [10, 12, 7.7, 2.82, 1, 1], [7, 8, 8.55, 5.16, 1, 1]] },
  75: { altar: .6, bolo: .6, linhas: [[7, 8, 8.45, -1.47, 1, 1], [11, 13, 7.85, 1.97, 0, 0, 7], [11, 13, 8.45, 4.03, 1, 1]], canto: [8.75, 6.1] },
};
export function corredor(quantos) {
  const K = CORREDOR[quantos], out = [], P = POSTES[1], un = (a, b) => { const l = Math.hypot(b.x - a.x, b.z - a.z); return { x: (b.x - a.x) / l, z: (b.z - a.z) / l, l }; };
  const e = un(P, POSTES[0]), c = un(P, { x: 0, z: 0 }), S = { x: 2.6, z: -8.25 }, A = { x: P.x + c.x * 1.25 + e.x * K.altar, z: P.z + c.z * 1.25 + e.z * K.altar };
  const d = un(S, A), n = { x: -d.z, z: d.x }, sinal = n.x * -S.x + n.z * -S.z < 0 ? -1 : 1, r = Math.atan2(-d.z, d.x), volta = olhar({ x: -d.x, z: -d.z });
  const em = (t, o) => ({ x: S.x + d.x * t + n.x * o * sinal, z: S.z + d.z * t + n.z * o * sinal }), p = (k, q, rr) => out.push(...avulso(k, q.x, q.z, rr));
  p('passarela', em(5.8, 0), volta);
  for (const [m, por, t, o, a, b, pula] of K.linhas) {
    const q = em(t, o), g = novoId(), xp = pula === undefined ? null : (pula - (por - 1) / 2) * .7 * m / por;
    for (const [k, x, z, rr] of fila(m, a, b, por)) { if (xp !== null && k === 'cadeira' && Math.abs(x - xp) < .01 && z * sinal < 0) continue; const v = girar(x, z, r); out.push(it(k, q.x + v.x, q.z + v.z, r + rr, g)); }
  }
  if (K.canto) { const q = em(...K.canto); out.push(...conjunto('mesa4', q.x, q.z, r + Math.PI / 4, { mesa: 'branca' })); }
  p('juta', A, volta); p('mesaaltar', A, volta);
  let f = { x: e.z, z: -e.x }; if (f.x * -P.x + f.z * -P.z < 0) f = { x: -f.x, z: -f.z }; // da beirada do fundo para dentro
  const bolo = s => ({ x: P.x + e.x * e.l * K.bolo + f.x * s, z: P.z + e.z * e.l * K.bolo + f.z * s });
  p('bolo', bolo(.42), olhar(f)); p('florteto', bolo(.5), olhar(f));
  for (const [, , t, o] of K.linhas.slice(0, 2)) p('florteto', em(t, o), r);
  p('buffetg', { x: 4.45, z: -6.35 }, -Math.PI / 2); // na entrada, encostado no guarda-corpo do leste, de frente para quem se serve
  return out;
}
// 60 em pares: corredor reto ao lado do poste central, 4 blocos de 13 e 2 mesas laterais de 4.
// s e l como em pt(): s = para o fundo do deck, l = para a direita de quem entra
// blocos = [mesas, lugares por lado, distância do meio, recuo, l de cada coluna, cadeira nas duas pontas]; laterais = [mesas, s, l]; bolo = metros a partir do poste leste
const PARES = {
  13: { cor: -.75, blocos: [5, 6, 2.25, -.25, [-2.25, 1.25], 0], laterais: [[1, .2, -4.65], [1, 1.05, 4.38]], bolo: 2.85 },
  10: { cor: -.65, blocos: [4, 4, 2.3, 0, [-2, 1.1], 1], laterais: [[3, .15, -4.05], [5, .95, 3.42]], bolo: 4.4 }, // com a lateral de 6 passando para 8
};
export function pares(tipo = 13) {
  const K = PARES[tipo], [bm, por, meio, recuo, cols, pontas] = K.blocos, COR = K.cor;
  const out = [], r = Math.atan2(-eixo.z, eixo.x), volta = olhar({ x: -eixo.x, z: -eixo.z }), p = (k, q, rr) => out.push(...avulso(k, q.x, q.z, rr));
  p('passarelag', pt(-2.45, COR), volta);
  const bloco = (q, itens) => { const g = novoId(); for (const [k, a, b, rr] of itens) { const v = girar(a, b, r); out.push(it(k, q.x + v.x, q.z + v.z, r + rr, g)); } };
  for (const l of cols) for (const lado of [1, -1]) { const q = pt(lado * meio + recuo, l); bloco(q, fila(bm, pontas || lado < 0, pontas || lado > 0, por)); p('florteto', q, r); }
  for (const [n, s, l] of K.laterais) { const q = pt(s, l); if (n === 1) out.push(...conjunto('mesa4', q.x, q.z, r, { mesa: 'branca' })); else bloco(q, fila(n, 1, 1)); }
  p('juta', pt(4.15, COR), volta); p('mesaaltar', pt(4.25, COR), volta);
  // peça encostada na borda a-b, u metros depois de a e f metros para dentro, de frente para o deck
  const borda = (k, a, b, u, f) => { const w = Math.hypot(b.x - a.x, b.z - a.z), e = { x: (b.x - a.x) / w, z: (b.z - a.z) / w }, m = { x: e.z, z: -e.x }, c = m.x * -a.x + m.z * -a.z < 0 ? -1 : 1; p(k, { x: a.x + e.x * u + m.x * c * f, z: a.z + e.z * u + m.z * c * f }, olhar({ x: m.x * c, z: m.z * c })); };
  borda('bolo', POSTES[2], POSTES[3], K.bolo, .42); borda('florteto', POSTES[2], POSTES[3], K.bolo, .5);
  borda('buffetg', SAIDA[1], SAIDA[2], 2.0, .5); // de costas para a cozinha; a noiva passa ao lado
  return out;
}
// Mesas separadas: as mesas da festa já ficam montadas e a cerimônia acontece com os convidados sentados nelas
export function festa() {
  const out = [], N = 9, frente = olhar(eixo), volta = frente + Math.PI, p = (k, s, l, r) => { const q = pt(s, l); out.push(...avulso(k, q.x, q.z, r)); };
  for (let i = 0; i < N; i++) { const a = frente + (i + 1) / (N + 1) * Math.PI * 2, x = Math.sin(a) * 3.72, z = Math.cos(a) * 3.72; out.push(...conjunto('mesa4', x, z, a, { mesa: 'offwhite' })); }
  p('altar', 4.35, 0, volta); p('mesaaltar', 3.55, 0, volta); p('flores', 4.2, 1.5, 0); p('flores', 4.2, -1.5, 0); p('som', 4.4, 2.4, volta);
  // buffet e bolo na área da entrada, um em cada lado
  const u = eixoLado(1), o = SAIDA[0];
  out.push(...avulso('bolo', o.x + u.x * .95 + SAI.x * 1.7, o.z + u.z * .95 + SAI.z * 1.7, olhar(SAI) + Math.PI / 2));
  const c = SAIDA[3], bx = c.x + SAI.x * 2.4 - .5, bz = c.z + SAI.z * 2.4;
  const r = olhar({ x: SAI.z, z: -SAI.x }); for (const d of [-.95, .95]) out.push(...avulso('buffet', bx + SAI.x * d, bz + SAI.z * d, r));
  return out;
}
const eixoLado = k => { const a = SAIDA[0], b = SAIDA[3], l = Math.hypot(b.x - a.x, b.z - a.z); return { x: (b.x - a.x) / l * k, z: (b.z - a.z) / l * k }; };
