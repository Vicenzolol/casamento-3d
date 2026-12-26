// Fita métrica e tamanho das peças. Tudo em metros.
import * as THREE from 'three';
import { TIPOS, pe, girar, obstaculos } from './moveis.js';
import { dentro, distancia, invade } from './geometria.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);

/* ---------- tamanho das peças ---------- */
// Altura do móvel, sem contar flores e louça. Quem só tem enfeite (flores suspensas) é medido por ele
function alturas(i, m) {
  const t = TIPOS[i.k]; if (t.alt) return [0, t.alt]; if (!m) return [0, 0]; if (m.userData.alturas) return m.userData.alturas;
  const vis = m.children.filter(o => o !== m.userData.hit), so = vis.filter(o => !o.userData.deco), b = new THREE.Box3(); (so.length ? so : vis).forEach(o => b.expandByObject(o));
  return m.userData.alturas = b.isEmpty() ? [0, 0] : [Math.max(0, b.min.y), b.max.y];
}
// Caixa que envolve as peças, alinhada com a mesa do conjunto (ou com a primeira peça)
export function tamanho(its, malhas) {
  const r = (its.find(i => TIPOS[i.k].mesas) || its[0]).r, u = girar(1, 0, r), v = girar(0, 1, r), P = its.flatMap(pe);
  const faixa = e => { const l = P.map(p => p.x * e.x + p.z * e.z); return [Math.min(...l), Math.max(...l)]; }, [u0, u1] = faixa(u), [v0, v1] = faixa(v), hs = its.map(i => alturas(i, malhas.get(i.id)));
  const y0 = Math.min(...hs.map(h => h[0])), y1 = Math.max(...hs.map(h => h[1]));
  const ponto = (a, b, y) => V(u.x * a + v.x * b, y, u.z * a + v.z * b); // a e b: posição nos dois eixos da caixa
  return { w: u1 - u0, d: v1 - v0, y0: y0 > .5 ? y0 : 0, y1, rente: y1 < .05, u0, u1, v0, v1, ponto, centro: y => ponto((u0 + u1) / 2, (v0 + v1) / 2, y) };
}

/* ---------- fita métrica ---------- */
// Cada ponta fica presa na peça tocada: se a peça muda de lugar, a medida acompanha
export function prende(p, i) { if (!i) return { p: p.clone() }; const l = girar(p.x - i.x, p.z - i.z, -i.r); return { id: i.id, l: [l.x, p.y, l.z] }; }
export function solto(ponta, itens) { if (!ponta.id) return ponta.p; const i = itens.find(i => i.id === ponta.id); if (!i) return null; const q = girar(ponta.l[0], ponta.l[2], i.r); return V(i.x + q.x, ponta.l[1], i.z + q.z); }
// Menor espaço livre entre as duas coisas tocadas (null quando não se aplica)
export function vaoLivre(a, b, itens) {
  const forma = t => { if (t.id) { const i = itens.find(i => i.id === t.id); return i && !TIPOS[i.k].plano ? pe(i) : null; } return obstaculos.find(o => distancia([t.p], o).d < .12 || dentro(t.p, o)); };
  if (a.id && a.id === b.id) return null; const P = forma(a), Q = forma(b); if (!P || !Q || P === Q || invade(P, Q)) return null; return distancia(P, Q).d;
}

const noSegmento = (p, a, b) => { const s = b.clone().sub(a), l = s.lengthSq(); return a.clone().addScaledVector(s, l ? Math.max(0, Math.min(1, p.clone().sub(a).dot(s) / l)) : 0); };
// Gruda o ponto no canto ou na borda mais próxima na tela, até 20 cm. tela(p) devolve a posição em pixels
function gruda(p, cantos, bordas, tela, folga) {
  const [x, y] = tela(p), perto = (l, f) => { let m = null, d = f; for (const q of l) { const [a, b] = tela(q), e = Math.hypot(a - x, b - y); if (e < d && q.distanceTo(p) < .2) { d = e; m = q; } } return m; };
  return perto(cantos, folga) || perto(bordas.map(([a, b]) => noSegmento(p, a, b)), folga * .7) || p;
}
function trianguloDe(h) { // cantos e arestas retas do pedaço tocado (a diagonal de uma face não conta)
  const pos = h.object.geometry.attributes.position, l = [h.face.a, h.face.b, h.face.c].map(k => V(0, 0, 0).fromBufferAttribute(pos, k)), M = h.object.matrixWorld.clone();
  if (h.object.isInstancedMesh) { const n = new THREE.Matrix4(); h.object.getMatrixAt(h.instanceId, n); M.multiply(n); }
  const w = l.map(q => q.clone().applyMatrix4(M)), reta = (a, b) => { const s = a.clone().sub(b).normalize(); return Math.max(Math.abs(s.x), Math.abs(s.y), Math.abs(s.z)) > .999; };
  return { cantos: w, bordas: [[0, 1], [1, 2], [2, 0]].filter(([a, b]) => reta(l[a], l[b])).map(([a, b]) => [w[a], w[b]]) };
}
const noPiso = polys => ({ cantos: polys.flatMap(P => P.map(p => V(p.x, 0, p.z))), bordas: polys.flatMap(P => P.map((p, k) => { const q = P[(k + 1) % P.length]; return [V(p.x, 0, p.z), V(q.x, 0, q.z)]; })) });
const chao = new THREE.Plane(V(0, 1, 0), 0);

// Onde a fita encosta: { p, item }. De cima, mede no plano do piso; nas outras vistas, no ponto exato que foi tocado
export function encosta({ rc, itens, malhas, fixos, deCima, tela, folga }) {
  const piso = rc.ray.intersectPlane(chao, V(0, 0, 0)), firmes = itens.filter(i => !TIPOS[i.k].plano);
  if (deCima) {
    if (!piso) return null; const g = noPiso([...firmes.map(pe), ...obstaculos]), p = gruda(piso, g.cantos, g.bordas, tela, folga);
    const item = firmes.filter(i => dentro(piso, pe(i)) || distancia([p], pe(i)).d < .002).sort((a, b) => !!TIPOS[b.k].mesas - !!TIPOS[a.k].mesas)[0]; return { p, item };
  }
  const h = rc.intersectObjects([...malhas.values(), ...fixos], true).find(h => h.object.visible && h.face), dPiso = piso ? piso.distanceTo(rc.ray.origin) : Infinity;
  if (h && h.distance < dPiso + .02) {
    let o = h.object; while (o && !o.userData.hit) o = o.parent; const g = trianguloDe(h), item = o && itens.find(i => i.id === o.userData.hit.userData.id);
    return h.distance > 60 ? null : { p: gruda(h.point, g.cantos, g.bordas, tela, folga), item };
  }
  if (!piso || dPiso > 60) return null;
  const g = noPiso([...firmes.filter(i => Math.hypot(i.x - piso.x, i.z - piso.z) < 6).map(pe), ...obstaculos]), p = gruda(piso, g.cantos, g.bordas, tela, folga);
  return { p, item: p === piso ? null : firmes.find(i => distancia([p], pe(i)).d < .002) };
}

let mFita, mPonta; function materiais() {
  if (mFita) return; const c = document.createElement('canvas'); c.width = 4; c.height = 64; const g = c.getContext('2d'); g.fillStyle = '#ffcf1a'; g.fillRect(0, 0, 4, 64); g.fillStyle = '#2b2118'; g.fillRect(0, 0, 4, 8);
  const t = new THREE.CanvasTexture(c); t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  mFita = new THREE.MeshBasicMaterial({ map: t, depthTest: false, transparent: true, fog: false, toneMapped: false });
  mPonta = new THREE.PointsMaterial({ color: '#b3261e', size: 9, sizeAttenuation: false, depthTest: false, transparent: true, fog: false, toneMapped: false });
}
// A fita esticada, com um traço preto a cada 10 cm. Fica na camada 1, que o reflexo da água não enxerga
export function desenhoFita(a, b) {
  materiais(); const L = a.distanceTo(b), g = new THREE.CylinderGeometry(.016, .016, L || .001, 6, 1, true), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setY(i, uv.getY(i) * L * 10);
  const o = new THREE.Mesh(g, mFita); o.position.copy(a).lerp(b, .5); if (L) o.quaternion.setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).divideScalar(L)); o.renderOrder = 7; o.layers.set(1); return o;
}
export function desenhoPontas(ps) { materiais(); const o = new THREE.Points(new THREE.BufferGeometry().setFromPoints(ps), mPonta); o.renderOrder = 8; o.layers.set(1); o.frustumCulled = false; return o; }
