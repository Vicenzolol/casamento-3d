// Pessoas da cerimônia. Origem nos pés, frente = +z, altura de base 1,72 m. Cor por vértice, para caber em poucas malhas.
import * as THREE from 'three';
import { junta, pinta, ramalhete, PALETA } from './decoracao.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), CIMA = V(0, 1, 0);
export const DESCE = .4;           // quanto o tronco baixa quando a pessoa senta
export const OLHOS = { sentado: 1.22, empe: 1.62 };
const mPele = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .75, side: THREE.DoubleSide });
const mVeu = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 1, transparent: true, opacity: .42, side: THREE.DoubleSide, depthWrite: false });

const barra = (a, b, r1, r2, n = 10) => { const d = b.clone().sub(a); return new THREE.CylinderGeometry(r2, r1, d.length(), n).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(CIMA, d.normalize())).translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2); };
const bola = (r, x, y, z, ex = 1, ey = 1, ez = 1, n = 12) => new THREE.SphereGeometry(r, n, Math.round(n * .7)).scale(ex, ey, ez).translate(x, y, z);
const torno = (pts, prof, n = 22) => new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(...p)), n).scale(1, 1, prof);
const raioEm = (pts, y) => { for (let i = 1; i < pts.length; i++) if (y <= pts[i][1]) { const [a, b] = [pts[i - 1], pts[i]]; return a[0] + (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]); } return pts[pts.length - 1][0]; };
// tira de tecido colada na frente do peito (camisa, gravata)
function faixa(pts, prof, y0, y1, w0, w1, sai) {
  const pos = [], idx = [], N = 24, M = 6; for (let i = 0; i <= N; i++) { const y = y0 + (y1 - y0) * i / N, w = w0 + (w1 - w0) * i / N, r = raioEm(pts, y); for (let j = 0; j <= M; j++) { const x = (j / M - .5) * w; pos.push(x, y, prof * Math.sqrt(Math.max(0, r * r - x * x)) + sai); } }
  for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const a = i * (M + 1) + j; idx.push(a, a + 1, a + M + 1, a + 1, a + M + 2, a + M + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}

const HOMEM = [[.001, .78], [.15, .78], [.165, .84], [.157, 1.0], [.166, 1.12], [.186, 1.26], [.19, 1.34], [.165, 1.405], [.1, 1.45], [.052, 1.475]];
const MULHER = [[.001, .84], [.15, .84], [.168, .9], [.13, 1.04], [.128, 1.1], [.152, 1.22], [.156, 1.3], [.145, 1.37], [.09, 1.43], [.046, 1.465]];

function cabeca(o) {
  const p = o.pele, gs = [pinta(bola(.1, 0, 1.6, 0, .88, 1.17, 1, 18), p), pinta(bola(.017, 0, 1.585, .1, .8, 1.25, .9, 8), p), pinta(barra(V(0, 1.42, -.008), V(0, 1.53, -.004), .052, .048, 12), p)];
  for (const x of [-1, 1]) gs.push(pinta(bola(.0095, x * .034, 1.618, .0915, 1.15, .8, .6, 8), '#2a1d17'), pinta(bola(.02, x * .088, 1.595, -.005, .4, 1.2, .8, 8), p), pinta(barra(V(x * .021, 1.643, .0925), V(x * .05, 1.641, .083), .004, .003, 5), o.cabelo));
  gs.push(pinta(bola(.02, 0, 1.545, .0865, 1.05, .22, .5, 8), o.mulher ? '#b0554f' : '#9c6255'));
  const calota = (r, abre, gira) => new THREE.SphereGeometry(r, 18, 10, 0, 6.2832, 0, abre).rotateX(-gira).scale(.91, 1.18, 1.04).translate(0, 1.603, -.004);
  gs.push(pinta(calota(.107, o.mulher ? 1.66 : 1.58, o.mulher ? .72 : .85), o.cabelo));
  if (o.penteado === 'longo') gs.push(pinta(bola(.1, 0, 1.51, -.055, .95, 1.75, .55, 14), o.cabelo));
  if (o.penteado === 'coque') gs.push(pinta(bola(.052, 0, 1.6, -.118, 1.1, 1, .9, 12), o.cabelo));
  if (o.penteado === 'tiara') { gs.push(pinta(bola(.098, 0, 1.52, -.05, .95, 1.5, .55, 14), o.cabelo)); for (let i = 0; i < 9; i++) { const a = (i / 8 - .5) * 2.6; gs.push(pinta(bola(.016, Math.sin(a) * .098, 1.695 - Math.abs(a) * .028, Math.cos(a) * .055, 1, 1, 1, 6), PALETA[i % 2 ? 'amarelo' : 'branco'][0])); } }
  if (o.grisalho) gs.push(pinta(bola(.055, 0, 1.54, .052, 1.1, .75, .75, 10), o.cabelo)); // barba curta
  return gs;
}
// jeito: 'solto' = ao lado do corpo, 'dobra' = antebraço para a frente, 'junto' = mãos juntas na frente. Origem no ombro.
function braco(o, x, jeito) {
  const m = o.manga ?? !o.mulher, c = m ? o.roupa : o.pele, w = o.mulher ? .82 : 1, om = V(0, 0, 0), co = jeito === 'solto' ? V(x * .035, -.29, -.015) : V(x * .045, -.27, -.03), mao = jeito === 'solto' ? V(x * .035, -.545, .035) : jeito === 'junto' ? V(-x * (o.mulher ? .135 : .165), -.325, .185) : V(x * .01, -.26, .235);
  return [pinta(bola(.051 * w, 0, 0, 0, 1, 1, 1, 12), m || o.ombro ? o.roupa : o.pele), pinta(barra(om, co, .05 * w, .041 * w), c), pinta(bola(.0415 * w, co.x, co.y, co.z, 1, 1, 1, 8), c), pinta(barra(co, mao, .04 * w, .03 * w), c), pinta(bola(.036 * w, mao.x, mao.y, mao.z, .85, 1.15, 1, 8), o.pele)];
}
const ombro = (o, x) => V(x * (o.mulher ? .158 : .194), o.mulher ? 1.365 : 1.355, 0);

function tronco(o, bracos) { // bracos: [esquerdo, direito]; null = fica de fora (vai animado à parte)
  const pts = o.mulher ? MULHER : HOMEM, prof = .62, gs = [];
  if (o.mulher && !o.fechado) { // decote: acima do busto aparece a pele
    const corte = 1.3, i = pts.findIndex(p => p[1] > corte), r = raioEm(pts, corte); gs.push(pinta(torno([...pts.slice(0, i), [r, corte]], prof), o.roupa), pinta(torno([[r - .002, corte], ...pts.slice(i)], prof), o.pele));
    for (const x of [-1, 1]) gs.push(pinta(barra(V(x * .1, 1.29, .075), V(x * .115, 1.425, .01), .013, .013, 6), o.roupa), pinta(barra(V(x * .1, 1.29, -.08), V(x * .115, 1.425, .01), .013, .013, 6), o.roupa));
  } else gs.push(pinta(torno(pts, prof), o.roupa));
  if (!o.mulher && o.camisa) { gs.push(pinta(faixa(pts, prof, 1.12, 1.45, .012, .115, .008), o.camisa)); if (o.gravata) gs.push(pinta(faixa(pts, prof, 1.13, 1.42, .03, .032, .014), o.gravata), pinta(bola(.02, 0, 1.415, .098, 1.1, .9, .6, 10), o.gravata)); }
  if (o.flor) gs.push(ramalhete(.022, 4, .016).rotateX(1.3).translate(-.085, 1.31, .108));
  [-1, 1].forEach((x, i) => { if (bracos[i]) { const p = ombro(o, x); gs.push(...braco(o, x, bracos[i]).map(g => g.translate(p.x, p.y, p.z))); } });
  return gs;
}
const sapato = (o, x, y, z) => pinta(bola(.05, x, y + .032, z + .045, .8, .68, 2.1, 10), o.sapato || '#1c1917');
function saia(o) { // vestido em pé; barra = altura da bainha, roda = raio na bainha, cauda = quanto arrasta atrás
  const { barra: b = .05, roda = .27, cauda = 0 } = o, pts = []; for (let i = 0; i <= 16; i++) { const t = i / 16; pts.push([.17 + (roda - .17) * t ** 1.25, .93 - (.93 - b) * t]); }
  pts.unshift([.133, 1.03]); const g = new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(...p)), 56), q = g.attributes.position;
  for (let i = 0; i < q.count; i++) { let x = q.getX(i), y = q.getY(i), z = q.getZ(i); const t = Math.max(0, Math.min(1, (.93 - y) / (.93 - b))), a = Math.atan2(x, z), f = 1 + .055 * t * Math.sin(a * 11) + .03 * t * Math.sin(a * 5 + 1), pr = .66 + .3 * t; x *= f; z *= f * pr; if (cauda && z < 0) z *= 1 + cauda * t ** 3 * Math.cos(Math.atan2(x, -z)) ** 2; q.setXYZ(i, x, y, z); }
  g.computeVertexNormals(); return pinta(g, o.roupa);
}
function pernaEmPe(o, x) { // origem no quadril
  const c = o.mulher ? o.pele : o.calca || o.roupa, r = o.mulher ? .8 : 1; return [pinta(barra(V(0, .02, 0), V(0, -.42, .005), .088 * r, .062 * r, 12), c), pinta(barra(V(0, -.42, .005), V(0, -.84, -.01), .062 * r, (o.mulher ? .036 : .056), 12), c), sapato(o, 0, -.88, -.01)];
}
function pernasSentadas(o) {
  const c = o.mulher ? o.roupa : o.calca || o.roupa, r = o.mulher ? 1.08 : 1, gs = [pinta(bola(.165, 0, .5, -.02, 1, .55, .9, 14), c)], canela = o.mulher ? ((o.barra ?? .05) < .2 ? o.roupa : o.pele) : c;
  for (const x of [-1, 1]) gs.push(pinta(barra(V(x * .085, .505, 0), V(x * .09, .5, .4), .088 * r, .066 * r, 12), c), pinta(bola(.067 * r, x * .09, .498, .4, 1, 1, 1, 10), c), pinta(barra(V(x * .09, .49, .41), V(x * .09, .07, .4), .06 * r, o.mulher ? .042 : .054, 10), canela), sapato(o, x * .09, 0, .4));
  if (o.mulher) gs.push(pinta(barra(V(0, .515, 0), V(0, .5, .42), .09, .07, 10), c));
  return gs;
}
const malha = (gs, m = mPele) => { const o = new THREE.Mesh(gs.isBufferGeometry ? gs : junta(gs), m); o.castShadow = o.receiveShadow = m !== mVeu; return o; };

/* ---------- quem entra andando ---------- */
const terno = { roupa: '#25272c', camisa: '#f6f4ee', sapato: '#14110f' };
const QUEM = {
  pastor: { ...terno, roupa: '#33363d', gravata: '#5b2230', pele: '#a97552', cabelo: '#6f6a66', bracos: ['junto', 'junto'], leva: 'biblia', alt: 1.75 },
  noivo: { ...terno, roupa: '#9fc0de', gravata: '#3f5f8a', sapato: '#6b4428', pele: '#d3a07c', cabelo: '#33231a', bracos: ['junto', 'junto'], flor: 1, alt: 1.78 },
  paiN: { ...terno, gravata: '#6b7f97', pele: '#c8946f', cabelo: '#77716c', bracos: ['dobra', 'solto'], flor: 1, alt: 1.74 },
  maeN: { mulher: 1, roupa: '#7391b0', pele: '#d2a07d', cabelo: '#4a2f20', penteado: 'coque', bracos: ['solto', 'dobra'], ombro: 1, alt: 1.64 },
  menina: { mulher: 1, roupa: '#f6f0e3', pele: '#dcae8c', cabelo: '#6a4429', penteado: 'tiara', bracos: ['dobra', 'solto'], barra: .4, roda: .33, sapato: '#f2ece0', leva: 'cesta', ombro: 1, alt: 1.14, crianca: 1 },
  noiva: { mulher: 1, roupa: '#fdfbf5', pele: '#dcae8c', cabelo: '#4b2e1e', penteado: 'coque', bracos: ['junto', 'junto'], barra: .015, roda: .38, cauda: 1.15, leva: 'buque', veu: 1, alt: 1.68 },
  paiB: { ...terno, roupa: '#2c2f36', gravata: '#b9914a', pele: '#cf9d78', cabelo: '#5a524c', bracos: ['dobra', 'solto'], flor: 1, alt: 1.75 },
  maeB: { mulher: 1, roupa: '#c9a565', pele: '#d8a985', cabelo: '#5b3a24', penteado: 'coque', bracos: ['solto', 'dobra'], ombro: 1, alt: 1.63 },
  menino: { ...terno, roupa: '#51698a', gravata: '#f0b52e', pele: '#c99570', cabelo: '#2b1d15', bracos: ['dobra', 'dobra'], leva: 'aliancas', alt: 1.12, crianca: 1 },
};
export const ELENCO = Object.keys(QUEM);
function veu() {
  const pos = [], idx = [], N = 14, M = 14; for (let i = 0; i <= N; i++) { const t = i / N, y = 1.7 - 1.62 * t; for (let j = 0; j <= M; j++) { const a = (j / M - .5) * (2.5 - .5 * t), r = .1 + .3 * t ** .8 + .018 * t * Math.sin(j * 2.4); pos.push(Math.sin(a) * r, y, -.03 - Math.cos(a) * r * (.75 + .9 * t * t)); } }
  for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const a = i * (M + 1) + j; idx.push(a, a + 1, a + M + 1, a + 1, a + M + 2, a + M + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
const LEVA = {
  biblia: () => [pinta(new THREE.BoxGeometry(.15, .035, .21).rotateX(.5).translate(0, 1.075, .23), '#241a16'), pinta(new THREE.BoxGeometry(.14, .024, .2).rotateX(.5).translate(0, 1.077, .235), '#efe6cf')],
  buque: () => [ramalhete(.095, 15, .044).rotateX(.55).translate(0, 1.1, .25), pinta(barra(V(0, 1.1, .23), V(0, .93, .17), .022, .016, 8), '#7391b0')],
  cesta: () => [pinta(new THREE.CylinderGeometry(.1, .075, .1, 16, 1, true).translate(-.168, 1.03, .27), '#a87d4c'), pinta(new THREE.CylinderGeometry(.075, .075, .01, 16).translate(-.168, .985, .27), '#a87d4c'), pinta(new THREE.TorusGeometry(.09, .008, 6, 16, Math.PI).translate(-.168, 1.08, .27), '#8f6437'), ramalhete(.07, 9, .034).translate(-.168, 1.05, .27)],
  aliancas: () => [pinta(bola(.13, 0, 1.13, .27, 1.25, .33, .95, 14), '#fbf8f0'), pinta(barra(V(-.15, 1.155, .27), V(.15, 1.155, .27), .02, .02, 6).scale(1, 1, 1), '#7391b0'), ...[-.022, .022].map(x => pinta(new THREE.TorusGeometry(.022, .005, 8, 18).rotateX(1.2).translate(x, 1.187, .275), '#d9a93a'))],
};
export function pessoa(nome) {
  const o = QUEM[nome], g = new THREE.Group(), sup = new THREE.Group(), e = o.alt / 1.72; g.add(sup);
  const fixos = o.bracos.map(b => b === 'solto' ? null : b); sup.add(malha([...tronco(o, fixos), ...(o.leva ? LEVA[o.leva]() : [])]));
  const cab = new THREE.Group(), mc = malha(cabeca(o)); cab.position.y = 1.44; mc.position.y = -1.44; cab.add(mc); if (o.crianca) cab.scale.setScalar(1.36); sup.add(cab);
  if (o.veu) { const v = malha(veu(), mVeu); v.position.y = -1.44; cab.add(v); }
  const soltos = o.bracos.map((b, i) => { if (b !== 'solto') return null; const x = i ? 1 : -1, m = malha(braco(o, x, 'solto')); m.position.copy(ombro(o, x)); sup.add(m); return m; });
  const pe = new THREE.Group(); g.add(pe); let pernas = null; const longo = o.mulher && (o.barra ?? .05) < .2;
  if (o.mulher) pe.add(malha([saia(o)])); if (!longo) pernas = [-1, 1].map(x => { const m = malha(pernaEmPe(o, x)); m.position.set(x * (o.mulher ? .07 : .085), .88, 0); pe.add(m); return m; });
  const se = malha(pernasSentadas(o)); se.visible = false; g.add(se); g.scale.setScalar(e);
  return {
    g, nome, crianca: o.crianca, alt: o.alt, noiva: !!o.veu,
    // passo = metros andados, anda = 0..1, senta = 0..1, olha = giro da cabeça em relação ao corpo
    pose(passo, anda, senta, olha) {
      const f = passo / e * 4.6, b = Math.sin(f) * .36 * anda; if (pernas) { pernas[0].rotation.x = b; pernas[1].rotation.x = -b; } else pe.rotation.y = Math.sin(f) * .05 * anda;
      if (soltos[0]) soltos[0].rotation.x = -b * .75; if (soltos[1]) soltos[1].rotation.x = b * .75;
      const y = Math.abs(Math.cos(f)) * .014 * anda, d = -DESCE * senta; sup.position.set(0, y + d, -.05 * senta); pe.position.y = d; se.visible = senta > .97; pe.visible = !se.visible; cab.rotation.y = olha;
    },
  };
}

/* ---------- convidados: 8 tipos, instanciados ---------- */
const CONV = [
  { mulher: 1, roupa: '#5d7f8c', pele: '#d2a07d', cabelo: '#3a2418', penteado: 'longo', barra: .42 }, { roupa: '#e4dfd3', calca: '#3b4250', pele: '#c58f69', cabelo: '#2a1c14' },
  { mulher: 1, roupa: '#a8606c', pele: '#a97552', cabelo: '#241812', penteado: 'coque', barra: .42 }, { ...terno, roupa: '#6d7887', calca: '#3a404b', gravata: '#394a63', pele: '#d8a985', cabelo: '#4d3526' },
  { mulher: 1, roupa: '#6f8562', pele: '#deb394', cabelo: '#8a5c35', penteado: 'longo', barra: .42, ombro: 1 }, { roupa: '#9db4cb', calca: '#4c4338', pele: '#8c5a3c', cabelo: '#1b1410' },
  { mulher: 1, roupa: '#c98f5a', pele: '#c8946f', cabelo: '#9c9691', penteado: 'coque', barra: .42, ombro: 1 }, { ...terno, roupa: '#4a4038', gravata: '#8a4b2a', pele: '#cf9d78', cabelo: '#8b8580', grisalho: 1 },
].map(o => ({ roda: .24, ...o }));
export function convidados(max) {
  const g = new THREE.Group(), por = Math.ceil(max / CONV.length), tipos = CONV.map(o => {
    const partes = { sup: junta(tronco(o, ['junto', 'junto'])), cab: junta(cabeca(o)).translate(0, -1.44, 0), pe: junta([...(o.mulher ? [saia(o)] : []), ...[-1, 1].flatMap(x => pernaEmPe(o, x).map(q => q.translate(x * .085, .88, 0)))]), se: junta(pernasSentadas(o)) };
    return Object.fromEntries(Object.entries(partes).map(([k, q]) => { const m = new THREE.InstancedMesh(q, mPele, por); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; m.count = 0; g.add(m); return [k, m]; }));
  });
  const M = new THREE.Matrix4(), q = new THREE.Quaternion(), p = V(0, 0, 0), s = V(1, 1, 1), nada = new THREE.Matrix4().makeScale(0, 0, 0);
  const poe = (m, i, x, y, z, r, e) => { m.setMatrixAt(i, M.compose(p.set(x, y, z), q.setFromAxisAngle(CIMA, r), s.setScalar(e))); };
  return {
    g,
    // lista: { x, z, r (cadeira), e (escala), tipo, corpo, tronco, cabeca (ângulos no mundo), senta }
    desenha(lista) {
      const n = tipos.map(() => 0);
      for (const c of lista) {
        const t = tipos[c.tipo], i = n[c.tipo]; if (i >= por) continue; n[c.tipo]++; const d = -DESCE * c.senta, sent = c.senta > .97, f = .1 * (1 - c.senta) - .05 * c.senta, x = c.x + Math.sin(c.r) * f, z = c.z + Math.cos(c.r) * f;
        poe(t.sup, i, x, d, z, c.tronco, c.e); poe(t.cab, i, x, d + 1.44 * c.e, z, c.cabeca, c.e);
        if (sent) { poe(t.se, i, c.x, 0, c.z, c.r, 1); t.pe.setMatrixAt(i, nada); } else { poe(t.pe, i, x, d, z, c.corpo, c.e); t.se.setMatrixAt(i, nada); }
      }
      tipos.forEach((t, k) => { for (const m of Object.values(t)) { m.count = n[k]; m.instanceMatrix.needsUpdate = true; } });
    },
  };
}
export const TIPOS_CONV = CONV.length;
