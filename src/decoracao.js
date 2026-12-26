// Flores, toalhas, louça e bolo. Cada função devolve geometria já pintada (cor por vértice), para caber em poucas malhas.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), CIMA = V(0, 1, 0), cor = new THREE.Color();
let s = 11; const al = () => (s = s * 16807 % 2147483647) / 2147483647, entre = (a, b) => a + al() * (b - a);
export const junta = l => mergeGeometries(l);
export function pinta(g, c, varia = 0) {
  if (g.index) g = g.toNonIndexed(); g.deleteAttribute('uv');
  cor.set(c); if (varia) cor.offsetHSL(entre(-.012, .012) * varia, 0, entre(-.06, .06) * varia);
  const n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) cor.toArray(a, i * 3);
  g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g;
}
const cil = (r1, r2, h, x, y, z, n = 20) => new THREE.CylinderGeometry(r1, r2, h, n).translate(x, y + h / 2, z);
const cx = (w, h, d, x, y, z) => new THREE.BoxGeometry(w, h, d).translate(x, y, z);
const aponta = (g, d, x, y, z) => g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(CIMA, d)).translate(x, y, z);

/* ---------- flores ---------- */
export const PALETA = { azul: ['#8ba3c4', '#9fb4d0', '#7790b6'], amarelo: ['#f0b52e', '#f4c552', '#e9a625'], branco: ['#f6efdf', '#fbf6ea'], folha: ['#5c7a45', '#4a6b3c', '#7d9668', '#6b8a55'] };
const sorteia = l => l[Math.floor(al() * l.length)];
function petala(l, alt, abre, sai) {
  const g = new THREE.PlaneGeometry(l, alt, 2, 2).translate(0, alt / 2, 0), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const t = p.getY(i) / alt, x = p.getX(i); p.setX(i, x * (t < .1 ? .45 : t > .9 ? .72 : 1)); p.setZ(i, -Math.abs(x) * .5 + t * t * alt * .28); }
  g.computeVertexNormals(); return g.rotateX(abre).translate(0, 0, sai);
}
function rosa(r, c) {
  const gs = []; for (const [n, l, alt, abre, sai, esc] of [[3, .8, .95, -.05, .1, -.07], [5, 1, 1, .32, .2, -.03], [6, 1.15, 1.05, .8, .26, .02]])
    for (let i = 0; i < n; i++) { cor.set(c).offsetHSL(0, 0, esc + entre(-.02, .02)); gs.push(pinta(petala(r * l, r * alt, abre, r * sai).rotateY(i / n * 6.283 + n), '#' + cor.getHexString())); }
  return junta(gs);
}
function hortensia(r, c) {
  const gs = [pinta(new THREE.IcosahedronGeometry(r * .84, 1).translate(0, r * .5, 0), '#' + cor.set(c).multiplyScalar(.6).getHexString())], n = 44;
  for (let i = 0; i < n; i++) {
    const y = 1 - i / n * 1.45, a = i * 2.4, q = Math.sqrt(Math.max(0, 1 - y * y)), d = V(Math.cos(a) * q, y, Math.sin(a) * q), g = new THREE.CircleGeometry(r * .3, 8), p = g.attributes.position;
    for (let k = 1; k < p.count; k++) { const f = k % 2 ? 1 : .5; p.setXYZ(k, p.getX(k) * f, p.getY(k) * f, r * .05); }
    g.computeVertexNormals(); gs.push(pinta(aponta(g.rotateX(-Math.PI / 2).rotateY(al() * 3), d, d.x * r, d.y * r + r * .5, d.z * r), c, 1.3));
  } return junta(gs);
}
function folha(l) { const g = new THREE.PlaneGeometry(l * .42, l, 2, 3).translate(0, l / 2, 0), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const t = p.getY(i) / l; p.setXYZ(i, p.getX(i) * Math.sin(3.1416 * (t * .86 + .1)), p.getY(i), -Math.abs(p.getX(i)) * .35 - t * t * l * .25); } g.computeVertexNormals(); return g; }
// Peças separadas em grupos: op = opaco, vi = vidro, fogo = chama; com x na frente = ainda falta comprar
const bota = (S, falta, t, ...g) => (S[(falta ? 'x' : '') + t] ||= []).push(...g), fecha = S => Object.fromEntries(Object.entries(S).map(([k, l]) => [k, junta(l)]));
const FLOR = { peonia: ['rosa', 'branco'], hortensia: ['hortensia', 'azul'], rosa: ['rosa', 'amarelo'], rosab: ['rosa', 'branco'] };
function flor(h, e = 1) { const [forma, pal] = FLOR[h.p], f = h.forma || forma, r = (h.diam ? h.diam / 2 : f === 'rosa' ? .046 : .058) * e, c = h.cor || sorteia(PALETA[pal]); return f === 'rosa' ? rosa(r, c) : hortensia(r, c); }
const folhas = (S, hs, n, faz) => { for (const h of hs) for (let i = 0; i < n; i++) bota(S, h.f, 'op', pinta(faz(), h.cor || sorteia(PALETA.folha), 1)); };
const FILTRO = h => h.p !== 'folhagem' && h.p !== 'mosquitinho'; // só as flores grandes
// raminho de mosquitinho saindo de (x, y, z) na direção d
function mosquitinho(S, h, x, y, z, d, l = .09) {
  const c = h.cor || '#fbfaf5', gs = [], p0 = V(x, y, z);
  for (let i = 0; i < 15; i++) { const f = V(d.x + entre(-.5, .5), d.y + entre(-.45, .5), d.z + entre(-.5, .5)).normalize().multiplyScalar(l * entre(.62, 1.1)).add(p0); if (i < 5) gs.push(haste(p0, f, '#7f9a68', .0007)); gs.push(pinta(new THREE.OctahedronGeometry(entre(.0032, .0052)).translate(f.x, f.y, f.z), c)); }
  bota(S, h.f, 'op', ...gs);
}
// buquê redondo com as hastes da ficha
function buque(S, hs, x, y, z, e = 1) {
  const fl = hs.filter(FILTRO), n = fl.length || 1, R = Math.max(.045, .115 * Math.sqrt(n / 13)) * e;
  const livres = fl.map((_, i) => { const y0 = 1 - i / n * 1.02, a = i * 2.4, q = Math.sqrt(Math.max(0, 1 - y0 * y0)); return V(Math.cos(a) * q, y0 + .12, Math.sin(a) * q).normalize(); }), postas = {};
  fl.forEach(h => { // cada flor vai para o lugar livre mais longe das iguais a ela
    const iguais = postas[h.p] ||= []; let m = 0, md = -1; livres.forEach((d, i) => { const k = iguais.length ? Math.min(...iguais.map(o => o.distanceTo(d))) : h.p === 'rosa' ? d.x + 2 : 2 - d.x; if (k > md) { md = k; m = i; } }); const d = livres.splice(m, 1)[0]; iguais.push(d); bota(S, h.f, 'op', aponta(flor(h, e * entre(.88, 1.12)), d, d.x * R, d.y * R * .85, d.z * R).translate(x, y, z)); });
  folhas(S, hs.filter(h => h.p === 'folhagem'), 13, () => { const a = al() * 6.283, d = V(Math.cos(a), entre(-.5, .55), Math.sin(a)).normalize(); return aponta(folha(R * entre(.55, .95)).rotateY(al() * 6), d, d.x * R * .75, d.y * R * .7, d.z * R * .75).translate(x, y, z); });
  hs.filter(h => h.p === 'mosquitinho').forEach((h, i) => { const a = i * 2.4 + 1, d = V(Math.cos(a), entre(.1, 1.1), Math.sin(a)).normalize(); mosquitinho(S, h, x + d.x * R * .7, y + d.y * R * .7, z + d.z * R * .7, d, .055 + R * .45); });
  return R;
}
// buquê solto, para a noiva e as crianças; so = 'azul' faz só hortênsias
export function ramalhete(R, n, r, so) { const S = {}, k = ['hortensia', 'rosa', 'rosab', 'hortensia', 'rosa'], e = R / Math.max(.045, .115 * Math.sqrt(n / 13)); buque(S, [...Array.from({ length: n }, (_, i) => ({ p: so ? 'hortensia' : k[i % 5], diam: r * 2.5 / e })), ...Array.from({ length: Math.ceil(n * 3 / 13) }, () => ({ p: 'folhagem' }))], 0, 0, 0, e); return S.op ? junta(S.op) : null; }
// arranjo suspenso: flores para fora e ramos caindo
export function suspenso(sp, comp = 2, alt = .34, prof = .46) {
  const S = {}, hs = sp.arr.h, fl = hs.filter(h => h.p !== 'folhagem'), fo = hs.filter(h => h.p === 'folhagem');
  for (const h of fl) { const a = al() * 6.283, x = entre(-.5, .5), f = Math.sqrt(1 - (x * 1.75) ** 2 * .9), d = V(x * .5, Math.sin(a) * .9 - .1, Math.cos(a)).normalize(); bota(S, h.f, 'op', aponta(flor(h, entre(1, 1.3)), d, x * comp * .94, Math.sin(a) * alt / 2 * f, Math.cos(a) * prof / 2 * f)); }
  folhas(S, fo, 25, () => { const a = al() * 6.283, x = entre(-.5, .5), d = V(x * .6, Math.sin(a) * .8 - .2, Math.cos(a)).normalize(); return aponta(folha(entre(.06, .115)).rotateY(al() * 6), d, x * comp, Math.sin(a) * alt * .4, Math.cos(a) * prof * .4); });
  for (const h of fo) for (let i = 0; i < 2; i++) { const x = entre(-.5, .5) * comp, z = entre(-.4, .4) * prof, q = entre(.12, .42); for (let y = 0; y < q; y += .035) bota(S, h.f, 'op', pinta(aponta(folha(.07).rotateY(al() * 6), V(entre(-1, 1), -.9, entre(-1, 1)).normalize(), x + Math.sin(y * 9 + i) * .02, -alt * .4 - y, z), h.cor || sorteia(PALETA.folha), 1)); }
  bota(S, sp.suporte.f, 'op', pinta(cx(comp * .94, .03, .03, 0, 0, 0), '#6b4f35'), ...[-.36, .36].map(x => pinta(new THREE.CylinderGeometry(.006, .006, .75, 5).translate(x * comp, .4, 0), '#7a6448')));
  return fecha(S);
}

const PASTEL = ['#f2bccb', '#cdb8ea', '#aecbf0', '#aee3e6']; let nBorb = 0; // rosa, roxo, azul e ciano claros
// borboleta pousada, virada para d
function borboleta(S, b, x, y, z, d, e = 1) {
  const asa = (l, giro, r1, r2, c) => pinta(new THREE.CircleGeometry(1, 9).scale(r1 * e, r2 * e, 1).translate(r1 * e * .92, 0, 0).rotateZ(giro).rotateY(-.55).scale(l, 1, 1).rotateX(-Math.PI / 2), c);
  const c = b.cor || PASTEL[nBorb++ % 4], c2 = '#' + new THREE.Color(c).lerp(new THREE.Color('#c9b3cf'), .4).getHexString(), g = [];
  for (const l of [-1, 1]) g.push(asa(l, .62, .021, .012, c), asa(l, -.6, .015, .011, c2)); const v = al() * 6.283;
  g.forEach(p => bota(S, b.f, 'asa', aponta(p.rotateY(v), d, x, y, z))); bota(S, b.f, 'op', aponta(pinta(new THREE.SphereGeometry(.0028 * e, 6, 5).scale(1, 1, 3.4), '#d9d6d2').rotateY(v), d, x, y, z));
}
// cacho de glicínia, pendurado de y = 0 para baixo
function cacho(c, comp) {
  const gs = [], n = Math.round(comp * 190), base = new THREE.Color(c), ponta = new THREE.Color('#eef0d4');
  for (let i = 0; i < n; i++) {
    const t = i / n, a = i * 2.4, r = .05 * (1 - t * .75) * entre(.7, 1.1), d = V(Math.cos(a), entre(-.7, .1), Math.sin(a)).normalize(), g = new THREE.CircleGeometry(entre(.016, .022) * (1 - t * .4), 5).scale(1, 1.25, 1), p = g.attributes.position;
    for (let k = 1; k < p.count; k++) p.setZ(k, Math.abs(p.getX(k)) * .7); g.computeVertexNormals();
    gs.push(pinta(aponta(g.rotateX(-Math.PI / 2).rotateY(al() * 6), d, d.x * r, -t * comp, d.z * r), '#' + base.clone().lerp(ponta, Math.max(0, t - .45) * 1.1).getHexString(), .7));
  } return junta(gs);
}
// carreira de flores ao longo de uma fileira; y = 0 é o ramo
export function carreira(sp) {
  const S = {}, w = sp.w, X = k => (k - .5) * w, verde = '#6b8a55';
  bota(S, 0, 'op', pinta(new THREE.CylinderGeometry(.008, .008, w, 6).rotateZ(Math.PI / 2), '#6b5a3c'));
  // espuma onde as flores são espetadas, presa na corda; 4 cm na haste, rolinho com medida suposta
  if (sp.esp) bota(S, 0, 'op', pinta(new THREE.CylinderGeometry(.02, .02, sp.esp, 10).rotateZ(Math.PI / 2), '#6f8a5a'));
  for (const k of sp.rol || []) bota(S, 0, 'op', pinta(new THREE.CylinderGeometry(.02, .02, .08, 10).rotateZ(Math.PI / 2).translate(X(k), 0, 0), '#6f8a5a'));
  const nc = Math.max(2, Math.round(w / 1.2)); for (let i = 0; i <= nc; i++) bota(S, 0, 'op', pinta(new THREE.CylinderGeometry(.003, .003, .3, 4).translate(X(.02 + i / nc * .96), .15, 0), '#8a7558'));
  sp.h.filter(h => h.p === 'mosquitinho').forEach((h, i) => { const a = i * 2.4, d = V(entre(-.5, .5), Math.sin(a) * .8 - .1, Math.cos(a)).normalize(); mosquitinho(S, h, X(h.k), d.y * .05, d.z * .06, d, .12); });
  if (sp.gl) for (let i = 0, n = Math.round(sp.gl.w * 150); i < n; i++) { const x = (i / n - .5) * sp.gl.w, a = al() * 6.283; bota(S, sp.gl.f, 'op', pinta(aponta(new THREE.CircleGeometry(entre(.016, .026), 7).translate(0, .02, 0), V(entre(-.6, .6), Math.sin(a) - .3, Math.cos(a)).normalize(), x, -.05 + Math.sin(a) * .05 - .05 * Math.abs(Math.sin(x * 5)), Math.cos(a) * .08), sp.gl.cor || '#6f8a6a', 1)); }
  sp.h.filter(FILTRO).forEach((h, i) => { const a = i * 2.4, d = V(entre(-.35, .35), Math.sin(a) * .8 - .25, Math.cos(a)).normalize(), r = h.p === 'hortensia' ? .05 : .07; bota(S, h.f, 'op', aponta(flor(h, entre(1, 1.2)), d, X(h.k) + entre(-.04, .04), d.y * r, d.z * r)); });
  for (const h of sp.h.filter(h => h.p === 'folhagem')) for (let i = 0; i < 16; i++) { const a = al() * 6.283, x = Math.max(-w / 2, Math.min(w / 2, X(h.k) + entre(-.16, .16))), d = V(entre(-1, 1), Math.sin(a) * .8 - .15, Math.cos(a)).normalize(); bota(S, h.f, 'op', pinta(aponta(folha(entre(.07, .12)).rotateY(al() * 6), d, x, d.y * .02, d.z * .03), h.cor || sorteia(PALETA.folha), 1)); }
  (sp.b || []).forEach((b, i) => { const l = i % 2 ? 1 : -1, d = V(entre(-.3, .3), entre(-.1, .35), l).normalize(); borboleta(S, b, X(b.k), entre(-.09, .06), l * .15, d, 1.15); });
  sp.g.forEach((g, i) => { // cada g é 1 galho comprado de 1,20 m: quase metade é cabo sem flor, os 5 cachos ficam juntos na outra ponta
    const c = Math.min(1.2, w / sp.g.length * .92), x0 = X(g.k), z = (i % 2 ? 1 : -1) * .05, P = t => V(x0 + (t - .5) * c, -.02 - .05 * Math.sin(t * Math.PI), z);
    bota(S, g.f, 'op', pinta(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([0, .25, .5, .75, 1].map(P)), 16, .004, 5), '#5c7a45'));
    for (let k = 0; k < 5; k++) { const p = P(.52 + k * .115); bota(S, g.f, 'op', cacho(g.cor || '#a3bce6', [.32, .4, .44, .38, .3][k]).translate(p.x, p.y, p.z)); for (let j = 0; j < 4; j++) bota(S, g.f, 'op', pinta(aponta(folha(.09).rotateY(al() * 6), V(entre(-1, 1), entre(-.5, .4), entre(-1, 1)).normalize(), p.x, p.y, p.z), verde, 1)); }
  });
  return fecha(S);
}

/* ---------- toalha com caimento ---------- */
export function toalha(w, d, h, barra = .05) {
  const R = .03, pts = [], passo = .035, lado = (x0, z0, x1, z1, nx, nz) => { const l = Math.hypot(x1 - x0, z1 - z0), n = Math.max(2, Math.round(l / passo)); for (let i = 0; i <= n; i++) pts.push([x0 + (x1 - x0) * i / n, z0 + (z1 - z0) * i / n, nx, nz]); };
  const a = w / 2, b = d / 2, canto = (x, z, t0) => { for (let i = 1; i < 5; i++) { const t = t0 + i / 5 * Math.PI / 2; pts.push([x + Math.cos(t) * R, z + Math.sin(t) * R, Math.cos(t), Math.sin(t)]); } };
  lado(a, -b + R, a, b - R, 1, 0); canto(a - R, b - R, 0); lado(a - R, b, -a + R, b, 0, 1); canto(-a + R, b - R, Math.PI / 2); lado(-a, b - R, -a, -b + R, -1, 0); canto(-a + R, -b + R, Math.PI); lado(-a + R, -b, a - R, -b, 0, -1); canto(a - R, -b + R, Math.PI * 1.5);
  const N = pts.length, L = 9, pos = [], idx = []; let u = 0;
  for (let j = 0; j <= L; j++) { const t = j / L; u = 0; pts.forEach(([x, z, nx, nz], i) => { const o = pts[(i + N - 1) % N]; u += Math.hypot(x - o[0], z - o[1]); const quina = Math.abs(nx * nz) > .05 ? .03 : 0, f = t * (.022 + quina + .016 * Math.sin(u * 31) + .011 * Math.sin(u * 17.3 + 1) + .005 * Math.sin(u * 73)) + .006 * Math.sin(Math.min(1, t * 6) * 1.57); pos.push(x + nx * f, h - (h - barra) * t, z + nz * f); }); }
  for (let j = 0; j < L; j++) for (let i = 0; i < N; i++) { const k = (i + 1) % N, p = j * N + i, q = j * N + k; idx.push(p, q, p + N, q, q + N, p + N); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  const topo = new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2).translate(0, h, 0); topo.deleteAttribute('uv');
  return junta([g.toNonIndexed(), topo.toNonIndexed()]);
}

/* ---------- mesa posta ---------- */
export const H = .745; // altura do tampo com toalha
const torno = (pts, x, y, z, n = 12) => new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(...p)), n).translate(x, y, z);
const semUv = g => { g.deleteAttribute('uv'); return g.index ? g.toNonIndexed() : g; };
// contorno padrão de cada peça redonda, em metros; o produto real troca por medida, cor ou contorno próprio
const MOLDE = {
  sousplat: { cor: '#a37c4b', perfil: [[0, 0], [.14, 0], [.148, .007], [.12, .007], [0, .006]], n: 26 }, prato: { cor: '#f7f5f0', perfil: [[0, 0], [.08, 0], [.125, .014], [.121, .016], [.08, .005], [0, .005]], n: 26 },
  taca: { vidro: true, perfil: [[.03, 0], [.03, .003], [.004, .008], [.004, .085], [.02, .1], [.036, .125], [.036, .15], [.029, .19]], n: 10 }, copo: { vidro: true, perfil: [[0, .002], [.03, 0], [.037, .1]], n: 10 },
  vaso: { vidro: true, perfil: [[.036, 0], [.042, .01], [.045, .08], [.03, .13], [.04, .165]], n: 14 }, vasinho: { vidro: true, perfil: [[.022, 0], [.029, .008], [.03, .06], [.013, .095], [.016, .12]], n: 12 },
  vasog: { vidro: true, perfil: [[.05, 0], [.045, .05], [.035, .16], [.06, .26]], n: 16 },
  castical: { cor: '#c9a25a', perfil: [[0, 0], [.034, 0], [.032, .006], [.014, .014], [.02, .03], [0, .03]], n: 12 }, vela: { cor: '#f8f1e2', perfil: [[.011, 0], [.011, .2], [0, .2]], n: 10 },
  boleira: { cor: '#d8b46b', perfil: [[.09, 0], [.05, .1], [.2, .1], [.2, .112], [0, .112]], n: 32 },
};
function redondo(S, p, u, x, y, z, f = u.f, e = 1) { // devolve a altura da peça
  const m = MOLDE[p], pf = u.perfil || m.perfil, R = Math.max(...pf.map(q => q[0])), A = Math.max(...pf.map(q => q[1])), er = u.diam ? u.diam / 2 / R : 1, ea = (u.alt ? u.alt / A : 1) * e;
  const g = torno(pf.map(q => [q[0] * er, q[1] * ea]), x, y, z, m.n), vidro = u.vidro === undefined ? m.vidro && !u.cor : u.vidro; vidro ? bota(S, f, 'vi', semUv(g)) : bota(S, f, 'op', pinta(g, u.cor || m.cor || '#f4f1ea')); return A * ea;
}
function arranjo(S, a, vaso, x, y, z, e = 1) { // vaso com flores
  if (!a.vaso) return; const h = redondo(S, vaso, a.vaso, x, y, z), hs = a.h; if (!hs.length) return; const n = hs.filter(FILTRO).length || 1, R = Math.max(.045, .115 * Math.sqrt(n / 13)) * e;
  bota(S, hs[0].f, 'op', pinta(cil(.012, .008, h * .8, x, y + .01, z, 6), '#5c7a45')); buque(S, hs, x, y + h + R * .35, z, e);
}
export const FRASES = [['Sejam', 'bem-vindos!'], ['Obrigado por', 'fazer parte do', 'nosso dia'], ['Que alegria', 'ter você aqui'], ['Hoje celebramos', 'o amor com', 'você']];
// porta-cartão de arame em forma de coração, 8,5 cm, com o cartão preso
function coracao(S, k, x, y, z) {
  const u = k.u, c = u.cor || '#d9b355', arame = (pts, fecha) => pinta(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, fecha), 30, .0011, 5, fecha), c);
  const cor2 = (e, zz) => arame(Array.from({ length: 18 }, (_, i) => { const t = i / 18 * 6.283; return V(16 * Math.sin(t) ** 3 * e, .064 + (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * e, zz); }), true);
  const G = [cor2(.0014, .0014), cor2(.0010, -.0014), pinta(cil(.0011, .0011, .044, 0, 0, 0, 5), c), ...[.022, .015, .008].map(r => pinta(new THREE.TorusGeometry(r, .0011, 5, 22).rotateX(Math.PI / 2).translate(0, .0012, 0), c))];
  bota(S, u.f, 'op', ...G.map(g => g.rotateY(.35).translate(x, y, z)));
  for (const l of [0, 1]) { const g = new THREE.PlaneGeometry(.09, .062), q = g.attributes.uv; for (let i = 0; i < q.count; i++) q.setXY(i, (q.getX(i) + k.i % 2) / 2, (q.getY(i) + (k.i < 2 ? 1 : 0)) / 2); bota(S, k.c.f, 'txt', g.translate(0, .088, .0004).rotateY(l * Math.PI + .35).translate(x, y, z)); }
}
// ficha da mesa (arrumacao.js) -> peças; w e d = tamanho do tampo
export function posta(sp, w, d) {
  const S = {}, y = sp.toalha ? H : .7235;
  for (const t of sp.trilho || []) {
    const c = t.atr ? d : w, cai = .32, m = g => (t.atr ? g.rotateY(Math.PI / 2) : g).translate(t.x, 0, 0), k = t.cor || '#7391b0', onda = Math.max(4, Math.round(c * 24));
    const g = new THREE.PlaneGeometry(c + .02, t.larg, onda, 5).rotateX(-Math.PI / 2), q = g.attributes.position; for (let i = 0; i < q.count; i++) q.setY(i, y + .004 + .0035 * Math.sin(q.getX(i) * 21 + q.getZ(i) * 30) + .002 * Math.sin(q.getX(i) * 47)); g.computeVertexNormals(); bota(S, t.f, 'op', pinta(m(g), k));
    for (const l of [-1, 1]) { const g = new THREE.PlaneGeometry(t.larg, cai, 8, 5), q = g.attributes.position; for (let i = 0; i < q.count; i++) q.setZ(i, .01 * Math.sin(q.getX(i) * 60) + (cai / 2 - q.getY(i)) * .1); g.computeVertexNormals(); bota(S, t.f, 'op', pinta(m(g.rotateY(l * Math.PI / 2).translate(l * (c / 2 + .014), y + .005 - cai / 2, 0)), k)); }
  }
  for (const L of sp.lug || []) {
    const T = {}, y0 = y + (L.r && Math.abs(L.r) < 3 ? .004 : 0); let b = 0; // a ponta fica um fio acima para as bordas não se misturarem
    if (L.sousplat) { redondo(T, 'sousplat', L.sousplat, 0, y0 + .006, 0); b = .007; } if (L.prato) { redondo(T, 'prato', L.prato, 0, y0 + .006 + b, 0); b += .012; }
    if (L.guardanapo) bota(T, L.guardanapo.f, 'op', pinta(cx(.075, .012, .15, 0, 0, 0).rotateY(.18).translate(0, y0 + .012 + b, 0), L.guardanapo.cor || '#e9eef4'));
    if (L.talher) { const r = (L.sousplat ? L.sousplat.diam || .296 : L.prato ? L.prato.diam || .25 : .25) / 2 + .02; bota(T, L.talher.f, 'op', pinta(cx(.012, .004, .17, -r, y0 + .008, 0), L.talher.cor || '#c3c6ca'), pinta(cx(.012, .004, .18, r, y0 + .008, 0), L.talher.cor || '#c3c6ca')); }
    if (L.copo) redondo(T, 'copo', L.copo, .19, y0 + .005, -.11); if (L.taca) redondo(T, 'taca', L.taca, .115, y0 + .005, -.145);
    for (const [k, l] of Object.entries(T)) (S[k] ||= []).push(...l.map(g => g.rotateY(L.r).translate(L.x, 0, L.z)));
  }
  for (const c of sp.centro || []) {
    if (c.t !== 'velas') { arranjo(S, c.arr, c.t === 'flor' ? 'vaso' : 'vasinho', c.x, y + .006, 0, c.t === 'flor' ? 1 : .8); continue; }
    c.v.forEach(({ v, c: k }, i) => { const x = c.x + [-.07, .05][i]; let a = y + .006; if (k) a += redondo(S, 'castical', k, x, a, 0); if (v) { a += redondo(S, 'vela', v, x, a, 0, v.f, v.alt ? 1 : [1.1, .75][i]); bota(S, v.f, 'fogo', semUv(new THREE.SphereGeometry(.009, 8, 6).scale(1, 2.2, 1).translate(x, a + .018, 0))); } });
  }
  for (const p of sp.peo || []) bota(S, p.f, 'op', flor(p).scale(1, .6, 1).translate(p.x, y + .018, p.z));
  for (const k of sp.cart || []) coracao(S, k, k.x, y + .007, 0);
  if (sp.verde) for (let i = 0; i < w * 90; i++) bota(S, sp.verde.f, 'op', pinta(aponta(folha(entre(.06, .11)).rotateY(al() * 6), V(entre(-1, 1), entre(.1, .7), entre(-.8, .8)).normalize(), entre(-.48, .48) * w, y + .012, entre(-.045, .045)), sp.verde.cor || sorteia(PALETA.folha), 1));
  return fecha(S);
}
export const vasoChao = sp => { const S = {}; buque(S, sp.arr.h, 0, .66, 0, 1.2); return fecha(S); };

/* ---------- mesa do bolo e altar ---------- */
// lanterna solar trançada, com a base em y = 0: k = 0 cilindro, 1 = losango
function lanterna(S, u, k, x, z) {
  const c = u.cor || '#b98545', H = .18, perfil = k ? [[.05, .012], [.09, .09], [.055, H]] : [[.04, .012], [.055, .035], [.055, .15], [.042, H]], g = [], P = ([r, y], a) => V(x + Math.cos(a) * r, y, z + Math.sin(a) * r);
  for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283; for (let j = 1; j < perfil.length; j++) g.push(haste(P(perfil[j - 1], a), P(perfil[j], a), c, .003)); }
  for (const [r, y] of perfil) g.push(pinta(new THREE.TorusGeometry(r, .0045, 5, 28).rotateX(Math.PI / 2).translate(x, y, z), '#8a6233')); g.push(pinta(cil(perfil[0][0], perfil[0][0], .012, x, 0, z), '#8a6233'), pinta(cil(.042, .042, .012, x, H - .006, z), '#3b3027'), pinta(new THREE.TorusGeometry(.045, .003, 5, 18, Math.PI).scale(1, 1.9, 1).translate(x, H, z), '#8a6233'));
  bota(S, u.f, 'op', ...g); bota(S, u.f, 'fogo', semUv(new THREE.SphereGeometry(.018, 10, 8).scale(1, 1.8, 1).translate(x, H * .55, z)));
}
// vidro com água: bolinhas de gel transparentes, pérolas, flores no meio e vela flutuante em cima
function vidroAgua(S, u, x, y, z) {
  const h = redondo(S, 'vasog', u.v, x, y, z), r = (u.v.diam || .1) / 2;
  const hs = u.arr?.h || []; hs.filter(f => f.p === 'mosquitinho').forEach(f => mosquitinho(S, f, x, y + h * .4, z, CIMA, r * .75)); hs.filter(FILTRO).forEach((f, i) => bota(S, f.f, 'op', flor({ ...f, diam: r * (f.p === 'hortensia' ? 1.3 : 1.15) }).rotateX(1.1).rotateY(i * 2.6 + x).translate(x, y + h * (.24 + i * .36), z)));
  for (let i = 0, n = Math.round(h * r * 4200); i < n; i++) { const a = i * 2.4, q = r * .8 * Math.sqrt((i * 5 % 9 + 1) / 9); bota(S, u.v.f, 'vi', semUv(new THREE.SphereGeometry(.0075, 7, 5).translate(x + Math.cos(a) * q, y + .012 + h * .82 * i / n, z + Math.sin(a) * q))); }
  for (let i = 0; i < 16; i++) { const a = i * 2.4; bota(S, u.v.f, 'op', pinta(new THREE.SphereGeometry(.007, 8, 6).translate(x + Math.cos(a) * r * .82, y + .012 + h * .8 * ((i * 7) % 16) / 16, z + Math.sin(a) * r * .82), '#f4f0e8')); }
  if (u.vela) { bota(S, u.vela.f, 'op', pinta(cil((u.vela.diam || .045) / 2, (u.vela.diam || .045) / 2 * .88, u.vela.alt || .022, x, y + h * .9, z), u.vela.cor || '#f4efe4')); bota(S, u.vela.f, 'fogo', semUv(new THREE.SphereGeometry(.008, 8, 6).scale(1, 2.2, 1).translate(x, y + h * .9 + .04, z))); }
}
// docinhos das fotos enviadas (e cupcakes), um tipo por suporte
const DOCES = ['azul', 'cupcake', 'coracao', 'uva', 'flor', 'cubo', 'cupcake'];
const haste = (a, b, cor, r = .0028) => { const d = b.clone().sub(a); return pinta(new THREE.CylinderGeometry(r, r, d.length(), 5).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(CIMA, d.clone().normalize())).translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2), cor); };
// boleira do kit: tampo de madeira sobre base de arame em forma de ampulheta
function boleiraArame(x, y, z, r, h, cor, tampo) {
  const g = [pinta(cil(r, r, .018, x, y + h - .018, z, 32), tampo)], p = (a, q, v) => V(x + Math.cos(a) * q, y + v, z + Math.sin(a) * q);
  for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5; g.push(haste(p(a, r * .55, .004), p(a + .3, r * .2, h * .45), cor), haste(p(a + .3, r * .2, h * .45), p(a + .6, r * .5, h - .018), cor)); }
  for (const [q, v] of [[r * .55, .004], [r * .2, h * .45]]) g.push(pinta(new THREE.TorusGeometry(q, .0035, 5, 28).rotateX(Math.PI / 2).translate(x, y + v, z), cor));
  return g;
}
function doce(tipo, x, y, z) {
  const bola = (r, a, c, s = 1) => pinta(new THREE.SphereGeometry(r, 8, 6).scale(1, s, 1).translate(x, y + a, z), c);
  if (tipo === 'azul' || tipo === 'flor') return [bola(.017, .015, '#4a2a18'), bola(.016, .033, tipo === 'azul' ? '#a9c8ea' : '#fbf8f0', .3), bola(.005, .038, '#cfa54a')];
  if (tipo === 'uva') return [pinta(cil(.019, .016, .022, x, y, z, 4), '#f2e8cf'), bola(.012, .027, '#9dbb45', .8)];
  if (tipo === 'coracao') return [pinta(cil(.018, .016, .02, x, y, z, 12), '#f5ecd8'), pinta(cil(.013, .013, .003, x, y + .019, z, 12), '#a3231f')];
  if (tipo === 'cubo') return [pinta(cx(.027, .027, .027, x, y + .014, z), '#f1e7cb'), pinta(new THREE.TorusGeometry(.007, .0022, 6, 12).rotateX(-1.57).translate(x, y + .031, z), '#cfa54a')];
  return [pinta(cil(.022, .016, .028, x, y, z, 14), '#9fbbe0'), pinta(cil(.002, .024, .03, x, y + .028, z, 14), '#fbf6ec'), bola(.005, .06, '#cfa54a')];
}
export function mesaBolo(sp) {
  // balcão comprado: 1,49 × 0,41 × 0,83 m, corpo off white, tampo e pés de madeira, 4 gavetas e 4 portas
  const S = {}, op = [], t = .83, ap = sp.aparador, cA = ap.cor || '#ede8dc', cM = ap.tampo || '#8a4f2c', cP = '#' + new THREE.Color(cA).multiplyScalar(.82).getHexString(), ferro = '#2b2724';
  op.push(pinta(cx(1.43, .64, .38, 0, .47, 0), cA), pinta(cx(1.49, .04, .41, 0, t - .02, 0), cM), pinta(cx(1.43, .05, .38, 0, .125, 0), cM));
  for (const x of [-.68, .68]) for (const z of [-.16, .16]) op.push(pinta(cil(.028, .018, .1, x, 0, z, 10), cM));
  for (const [i, x] of [-.525, -.175, .175, .525].entries()) op.push(pinta(cx(.33, .12, .012, x, .71, .195), cP), pinta(cx(.33, .44, .012, x, .4, .195), cA), pinta(cx(.25, .36, .006, x, .4, .203), cP), pinta(new THREE.SphereGeometry(.014, 8, 6).translate(x, .71, .212), ferro), pinta(new THREE.SphereGeometry(.012, 8, 6).translate(x + (i % 2 ? -.12 : .12), .4, .212), ferro));
  bota(S, ap.f, 'op', ...op);
  // bolo de 4 andares com as flores descendo em cascata, como na foto enviada
  const b = '#fbf5ea', bl = sp.boleira, y = t + (bl ? bl.alt || .22 : 0); if (bl) bota(S, bl.f, 'op', ...boleiraArame(0, t, 0, (bl.diam || .26) / 2, bl.alt || .22, bl.cor || '#c9a24e', bl.tampo || '#d9b98a')); bota(S, 0, 'op', ...[.13, .108, .087, .067].map((r, i) => pinta(cil(r, r, .12, 0, y + i * .12, 0, 40), b)));
  for (const [x, a, z, e, hs] of [[-.015, .51, .015, .7], [-.054, .37, .054, .6], [.065, .26, .076, .62], [-.084, .14, .092, .68], [.092, .045, .1, .65]].map((p, i) => [...p, sp.casc.h.filter((h, k, l) => l.slice(0, k).filter(o => o.p === h.p).length % 5 === i)])) if (hs.length) buque(S, hs, x, y + a, z, e);
  // lanternas penduradas por corda: as 2 do meio mais altas, por cima do bolo
  (sp.lant || []).forEach((u, i) => { if (!u) return; const T = {}, k = i % 2, H = .265, y0 = Math.max(1.72, Math.min(1.95, u.t - .75)) - (i > 1 ? .17 : 0); lanterna(T, u, k, u.x, .05); for (const [n, l] of Object.entries(T)) (S[n] ||= []).push(...l.map(g => g.translate(0, y0, 0))); bota(S, u.f, 'op', haste(V(u.x, y0 + H, .05), V(u.x, Math.max(u.t, y0 + H + .05), .05), '#8a7558', .003)); });
  // vidros nas pontas; 3 boleiras à direita, 1 à esquerda e a escadinha de 3 prateleiras
  // 6 vidros do maior para o menor, 3 em cada ponta
  [[-.69, -.145], [.69, -.145], [-.6, -.163], [.592, -.16], [-.7, -.04], [.695, -.03]].forEach(([x, z], j) => { if (sp.agua?.[j]?.v) vidroAgua(S, sp.agua[j], x, t, z); });
  // borboletas: 4 na cascata do bolo e 1 em cada vaso do chão
  const onde = [[.03, y + .59, .07, .1, .5, 1], [-.1, y + .43, .1, -.5, .3, 1], [.115, y + .33, .13, .5, .3, 1], [-.12, y + .19, .15, -.4, .4, 1], ...(sp.pes ? [[-.86, .33, .11, .2, .7, 1], [.86, .33, .11, -.2, .7, 1]] : [[.14, y + .1, .16, .3, .4, 1], [0, y + .46, .12, 0, .3, 1]])]; (sp.borb || []).forEach((b, i) => { const p = onde[i]; if (b && p) borboleta(S, b, p[0], p[1], p[2], V(p[3], p[4], p[5]).normalize(), 1.1); });
  (sp.pes || []).forEach((a, j) => arranjo(S, a, 'vasog', j ? .91 : -.91, 0, .04, 1.1)); // no chão, um de cada lado
  const enche = (u, tipo, x, a, z, rx, rz) => { const passo = tipo === 'cupcake' ? .056 : .046; for (let i = -rx; i <= rx; i += passo) for (let k = -rz; k <= rz; k += passo) if ((i / (rx + .01)) ** 2 + (k / (rz + .01)) ** 2 <= 1) bota(S, u.f, 'op', ...doce(tipo, x + i, a, z + k)); };
  [[.28, -.06, .11, .16], [.52, .03, .11, .16], [.3, .11, .095, .1], [-.645, .11, .095, .1]].forEach(([x, z, r, h], i) => { const u = sp.doces[i]; if (!u) return; bota(S, u.f, 'op', ...boleiraArame(x, t, z, r, h, u.cor || '#c9a24e', u.tampo || '#d9b98a')); enche(u, DOCES[i], x, t + h, z, r - .025, r - .025); });
  const e = sp.doces[4];
  if (e) {
    const x = -.4, z = -.055, ouro = e.cor || '#c9a24e';
    for (const k of [-.075, .075]) for (const l of [-.175, .175]) bota(S, e.f, 'op', haste(V(x + l, t, z + k), V(x, t + .5, z + k), ouro, .005));
    bota(S, e.f, 'op', haste(V(x, t + .5, z - .075), V(x, t + .5, z + .075), ouro, .005));
    [[.05, .34], [.2, .25], [.35, .16]].forEach(([v, w], i) => { bota(S, e.f, 'op', pinta(cx(w, .018, .16, x, t + v, z), e.tampo || '#d9b98a')); enche(e, DOCES[4 + i], x, t + v + .009, z, w / 2 - .03, .05); });
  }
  return fecha(S);
}
export function enfeiteAltar(sp) {
  const S = {}, hs = sp.deitado ? sp.deitado.h : []; if (sp.arr) arranjo(S, sp.arr, 'vasog', .3, .84, 0);
  if (sp.fileira) { // fileira pronta de 1 m, no fundo do tampo: rosas e flores brancas com folhas
    const f = sp.fileira.f; for (let i = 0; i < 26; i++) { const x = ((i + .5) / 26 - .5) * .96, d = V(entre(-.4, .4), 1, entre(-.7, .9)).normalize(); bota(S, f, 'op', aponta(flor({ p: i % 3 ? 'rosab' : 'hortensia', cor: sorteia(PALETA.branco) }, entre(.55, .85)), d, x, .85 + entre(0, .035), -.17 + d.z * .05)); }
    folhas(S, Array.from({ length: 8 }, () => ({ p: 'folhagem', f })), 9, () => aponta(folha(entre(.06, .1)).rotateY(al() * 6), V(entre(-1, 1), entre(0, .7), entre(-1, 1)).normalize(), entre(-.48, .48), .845, -.17));
  }
  folhas(S, hs.filter(h => h.p === 'folhagem'), 12, () => aponta(folha(entre(.08, .14)).rotateY(al() * 6), V(entre(-1, 1), entre(.1, .9), entre(-1, 1)).normalize(), entre(-.5, -.12), .84, entre(-.1, .12)));
  hs.filter(FILTRO).forEach((h, i) => bota(S, h.f, 'op', aponta(flor(h, .75), V(entre(-.5, .5), 1, entre(-.3, .6)).normalize(), -.45 + i * .08, .86, entre(-.05, .06))));
  return fecha(S);
}

/* ---------- cadeira preta de plástico ---------- */
export function cadeira() {
  const gs = [], barra = (a, b, r1, r2, n = 8) => { const d = b.clone().sub(a); return new THREE.CylinderGeometry(r2, r1, d.length(), n).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(CIMA, d.clone().normalize())).translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2); };
  const f = new THREE.Shape(), w = .205, r = .06; f.moveTo(-w + r, -w); f.lineTo(w - r, -w); f.quadraticCurveTo(w, -w, w, -w + r); f.lineTo(w - .015, w - r); f.quadraticCurveTo(w - .015, w, w - r, w); f.lineTo(-w + r, w); f.quadraticCurveTo(-w + .015, w, -w + .015, w - r); f.lineTo(-w, -w + r); f.quadraticCurveTo(-w, -w, -w + r, -w);
  gs.push(new THREE.ExtrudeGeometry(f, { depth: .014, bevelSize: .008, bevelThickness: .008, bevelSegments: 2, curveSegments: 6 }).rotateX(-Math.PI / 2).translate(0, .425, 0));
  for (const x of [-1, 1]) {
    gs.push(barra(V(x * .215, 0, .225), V(x * .175, .43, .17), .014, .023), barra(V(x * .21, 0, -.235), V(x * .18, .44, -.18), .014, .022), barra(V(x * .18, .43, -.18), V(x * .19, .84, -.235), .022, .015), barra(V(x * .18, .405, .16), V(x * .18, .405, -.17), .014, .014));
  }
  const arco = (y, z, rr) => { const p = []; for (let i = 0; i <= 8; i++) { const t = i / 4 - 1; p.push(V(t * .19, y + (1 - t * t) * .025, z - (1 - t * t) * .03)); } return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p), 12, rr, 7).scale(1, 1, 1); };
  gs.push(arco(.84, -.235, .018), arco(.8, -.23, .015), arco(.53, -.192, .013));
  for (const t of [-.62, -.31, 0, .31, .62]) { const k = 1 - t * t, a = V(t * .19, .53 + k * .025, -.192 - k * .03), b = V(t * .19, .82 + k * .025, -.232 - k * .03); gs.push(barra(a, b, .012, .012, 6).scale(1, 1, 1)); }
  return gs.map(g => { g = g.index ? g.toNonIndexed() : g; g.deleteAttribute('uv'); return g; });
}
