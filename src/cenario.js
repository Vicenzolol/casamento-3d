// O lugar: deck, telhado, lago, vegetação, céu e luzes.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { Water } from 'three/examples/jsm/objects/Water.js';
import { MED, POSTES, SAIDA, LADO, FORA, COZ, dir, rad, dentro } from './geometria.js';

let semente = 7;
export const rnd = () => { semente = (semente * 16807) % 2147483647; return semente / 2147483647; };
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const CHAO = -0.14, AGUA = -0.75;

function tela(w, h, f, rep = true) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (rep) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}
const texMadeira = tela(256, 256, (g, w, h) => {
  g.fillStyle = '#e6e2dc'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 420; i++) { g.strokeStyle = `rgba(${rnd() < .5 ? '70,50,35' : '255,250,240'},${.03 + rnd() * .08})`; g.lineWidth = .5 + rnd() * 1.6; const y = rnd() * h; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(w * .3, y + rnd() * 6 - 3, w * .6, y + rnd() * 6 - 3, w, y); g.stroke(); }
});
const texTora = tela(256, 512, (g, w, h) => { // veio no comprido
  g.fillStyle = '#d9d2c8'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 300; i++) { g.strokeStyle = `rgba(${rnd() < .6 ? '60,38,24' : '255,240,220'},${.04 + rnd() * .12})`; g.lineWidth = .6 + rnd() * 2.2; const x = rnd() * w; g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + rnd() * 12 - 6, h * .3, x + rnd() * 12 - 6, h * .6, x, h); g.stroke(); }
  for (let i = 0; i < 7; i++) { const x = rnd() * w, y = rnd() * h, r = 3 + rnd() * 5; for (let k = 3; k; k--) { g.fillStyle = `rgba(50,30,18,${.14 + .1 * (3 - k)})`; g.beginPath(); g.ellipse(x, y, r * k * .45, r * k * .8, 0, 0, 6.3); g.fill(); } }
});
const granulado = (base, cores, n, t) => tela(512, 512, (g, w, h) => {
  g.fillStyle = base; g.fillRect(0, 0, w, h);
  for (let i = 0; i < n; i++) { g.fillStyle = cores[i % cores.length]; g.globalAlpha = .12 + rnd() * .3; g.fillRect(rnd() * w, rnd() * h, 1 + rnd() * t, 1 + rnd() * t * 2); }
});
const texGrama = granulado('#6f9638', ['#52792a', '#8fb04a', '#a9bd5c', '#648a32'], 15000, 3);
const texTerra = granulado('#b59b7a', ['#8d7355', '#d2bb98', '#a58a68', '#75603f'], 9000, 3);
const texFolha = tela(512, 512, (g, w, h) => {
  for (let i = 0; i < 330; i++) {
    const a = rnd() * 6.28, r = Math.sqrt(rnd()) * 205; g.save(); g.translate(w / 2 + Math.cos(a) * r, h / 2 + Math.sin(a) * r); g.rotate(rnd() * 6.28);
    g.fillStyle = `hsl(${78 + rnd() * 30},${26 + rnd() * 22}%,${30 + rnd() * 34}%)`; g.beginPath(); g.ellipse(0, 0, 6 + rnd() * 5, 19 + rnd() * 11, 0, 0, 6.3); g.fill(); g.restore();
  }
}, false);
const texTaboa = tela(512, 512, (g, w, h) => {
  for (let i = 0; i < 120; i++) { const x = 20 + rnd() * (w - 40), t = rnd() ** 1.5 * 300; g.strokeStyle = `hsl(${66 + rnd() * 28},${28 + rnd() * 20}%,${26 + rnd() * 30}%)`; g.lineWidth = 3 + rnd() * 5; g.beginPath(); g.moveTo(x, h); g.quadraticCurveTo(x, h * .5, x + rnd() * 110 - 55, t); g.stroke(); }
}, false);
const texTelha = tela(256, 256, (g, w, h) => {
  for (let x = 0; x < w; x++) { const v = 128 + 118 * Math.sin(x / w * 6.283 * 4); g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(x, 0, 1, h); }
  const s = g.createLinearGradient(0, 0, 0, h); s.addColorStop(0, 'rgba(0,0,0,.7)'); s.addColorStop(.12, 'rgba(0,0,0,0)'); s.addColorStop(1, 'rgba(255,255,255,.25)'); g.fillStyle = s; g.fillRect(0, 0, w, h);
});
texTelha.colorSpace = THREE.NoColorSpace;

const std = o => new THREE.MeshStandardMaterial({ roughness: .8, ...o });
export const MAT = {
  piso: std({ map: texMadeira, bumpMap: texMadeira, bumpScale: 1.2, vertexColors: true, roughness: .62 }),
  tora: std({ map: texTora, bumpMap: texTora, bumpScale: 1.5, color: '#a1694a', roughness: .42 }),
  viga: std({ map: texTora, bumpMap: texTora, bumpScale: 1.5, color: '#b98055', roughness: .5 }),
  ripa: std({ map: texMadeira, color: '#a8694a' }),
  guarda: std({ map: texMadeira, color: '#a9694a', roughness: .6 }),
  telha: std({ color: '#d9c4a0', bumpMap: texTelha, bumpScale: 1.6, side: THREE.DoubleSide, roughness: .7 }),
};

export function tronco(a, b, r1, r2 = r1, seg = 10) {
  const d = b.clone().sub(a), g = new THREE.CylinderGeometry(r2, r1, d.length(), seg);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.clone().normalize()));
  return g.translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2);
}
function sarrafo(a, b, esp, alt) {
  const d = b.clone().sub(a), g = new THREE.BoxGeometry(esp, alt, d.length());
  const m = new THREE.Matrix4().lookAt(b, a, V(0, 1, 0)); g.applyMatrix4(m);
  return g.translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2);
}
const malha = (geos, mat, sombra = true) => { const m = new THREE.Mesh(Array.isArray(geos) ? mergeGeometries(geos) : geos, mat); m.castShadow = m.receiveShadow = sombra; return m; };

/* ---------- piso: cada tábua é uma peça, paralela à borda do seu setor ---------- */
function piso() {
  const pos = [], nor = [], uv = [], cor = [], c = new THREE.Color();
  const face = (q, nx, ny, nz, us) => { [0, 1, 2, 0, 2, 3].forEach(i => { pos.push(...q[i]); nor.push(nx, ny, nz); uv.push(...us[i]); cor.push(c.r, c.g, c.b); }); };
  const tabua = q => {
    let ar = 0; q.forEach((a, i) => { const b = q[(i + 1) % 4]; ar += a.x * b.z - b.x * a.z; });
    if (ar > 0) q = [q[1], q[0], q[3], q[2]];
    c.setHSL(.045 + rnd() * .018, .27 + rnd() * .08, .38 + rnd() * .07);
    const comp = Math.hypot(q[1].x - q[0].x, q[1].z - q[0].z), o = rnd() * 5, us = [[o, o], [o + comp / 1.4, o], [o + comp / 1.4, o + .3], [o, o + .3]];
    face(q.map(p => [p.x, 0, p.z]), 0, 1, 0, us);
    q.forEach((a, i) => { const b = q[(i + 1) % 4], dx = b.x - a.x, dz = b.z - a.z, l = Math.hypot(dx, dz) || 1; face([[b.x, 0, b.z], [a.x, 0, a.z], [a.x, -.035, a.z], [b.x, -.035, b.z]], -dz / l * -1 * -1, 0, dx / l * -1 * -1, us); });
  };
  const K = 1.03, LARG = .125, VAO = .012;
  for (let i = 0; i < 6; i++) {
    const a = POSTES[i], b = POSTES[(i + 1) % 6], l = Math.hypot(b.x - a.x, b.z - a.z);
    const ap = Math.abs(a.x * b.z - b.x * a.z) / l * K, N = Math.round(ap / LARG);
    for (let k = 0; k < N; k++) {
      const t0 = (k * ap / N + VAO / 2) / ap * K, t1 = ((k + 1) * ap / N - VAO / 2) / ap * K;
      tabua([{ x: a.x * t0, z: a.z * t0 }, { x: b.x * t0, z: b.z * t0 }, { x: b.x * t1, z: b.z * t1 }, { x: a.x * t1, z: a.z * t1 }]);
    }
  }
  // saída: tábuas paralelas à borda do deck, cortadas pelos lados e pela ponta
  const A = POSTES[3], ini = .15, pt = (u, d) => ({ x: A.x + LADO.x * u + FORA.x * d, z: A.z + LADO.z * u + FORA.z * d });
  const loc = p => ({ u: (p.x - A.x) * LADO.x + (p.z - A.z) * LADO.z, d: (p.x - A.x) * FORA.x + (p.z - A.z) * FORA.z }), [qa, qm, qn, qb] = SAIDA.map(loc), em = (p, q, d) => p.u + (q.u - p.u) * (d - p.d) / (q.d - p.d);
  const u0 = d => d <= qm.d ? em(qa, qm, d) - .08 : em(qm, qn, d), u1 = d => em(qb, qn, d) + .08;
  for (let d = ini; d < qn.d - .02; d += LARG) { const e = Math.min(d + LARG - VAO, qn.d); tabua([pt(u0(d), d), pt(u1(d), d), pt(u1(e), e), pt(Math.min(u0(e), u1(e)), e)]); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(cor, 3));
  const m = malha(g, MAT.piso);
  const fundo = new THREE.Mesh(chato(forma([POSTES[0], POSTES[1], POSTES[2], ...SAIDA, POSTES[5]]), -.045), std({ color: '#3a3027', side: THREE.DoubleSide })); fundo.castShadow = fundo.receiveShadow = true; m.add(fundo);
  return m;
}

/* ---------- estrutura e telhado ---------- */
const APICE = MED.topo + .1, CAI = APICE - (MED.poste + .08);
const noTelhado = (i, t, baixo = 0) => V(POSTES[i % 6].x * t, APICE - CAI * t - baixo, POSTES[i % 6].z * t);
const naBorda = (i, t, f, baixo = 0) => noTelhado(i, t, baixo).lerp(noTelhado(i + 1, t, baixo), f);
const tAba = i => 1 + MED.aba / MED.raios[i % 6];
export const TELHADO = POSTES.map((_, i) => [V(0, APICE, 0), noTelhado(i, tAba(i)), noTelhado(i + 1, tAba(i + 1))]);

function estrutura() {
  const fixo = new THREE.Group(), cobertura = new THREE.Group(), R = MED.tora / 2;
  const toras = [tronco(V(0, -.9, 0), V(0, MED.topo, 0), R * 1.15, R)];
  POSTES.forEach(p => toras.push(tronco(V(p.x, -1.4, p.z), V(p.x, MED.poste, p.z), R, R * .92)));
  fixo.add(malha(toras, MAT.tora));
  const barrote = []; // vigas sob o piso
  POSTES.forEach((p, i) => { const q = POSTES[(i + 1) % 6]; barrote.push(sarrafo(V(p.x, -.15, p.z), V(q.x, -.15, q.z), .12, .22), sarrafo(V(0, -.15, 0), V(p.x, -.15, p.z), .1, .2)); });
  barrote.push(sarrafo(V(SAIDA[0].x, -.12, SAIDA[0].z), V(SAIDA[1].x, -.12, SAIDA[1].z), .1, .16), sarrafo(V(SAIDA[3].x, -.12, SAIDA[3].z), V(SAIDA[2].x, -.12, SAIDA[2].z), .1, .16));
  fixo.add(malha(barrote, MAT.tora));

  const vigas = [], ripas = [], tel = [];
  for (let i = 0; i < 6; i++) {
    const p = POSTES[i], q = POSTES[(i + 1) % 6];
    vigas.push(tronco(V(p.x, MED.poste - .05, p.z), V(q.x, MED.poste - .05, q.z), .075));            // frechal
    vigas.push(tronco(noTelhado(i, .02, .14), noTelhado(i, tAba(i) - .02, .14), .075, .065));          // espigão
    vigas.push(tronco(V(p.x * .015, MED.vigas, p.z * .015), noTelhado(i, .5, .2), .085, .075));        // mão-francesa em leque
    vigas.push(tronco(noTelhado(i, .5, .2), noTelhado(i + 1, .5, .2), .055));                          // anel intermediário
    for (const [t, f] of [[.32, .36], [.66, .17]]) { vigas.push(tronco(noTelhado(i, t, .13), naBorda(i, 1.09, f, .11), .05)); vigas.push(tronco(noTelhado(i + 1, t, .13), naBorda(i, 1.09, 1 - f, .11), .05)); }
    for (const t of [.16, .3, .44, .58, .72, .86, 1, 1.08]) ripas.push(sarrafo(noTelhado(i, t, .045), noTelhado(i + 1, t, .045), .05, .045));
    const [o, a, b] = TELHADO[i], l = a.distanceTo(b), h = o.distanceTo(a.clone().lerp(b, .5));
    const g = new THREE.BufferGeometry().setFromPoints([o, b, a]);
    g.setAttribute('uv', new THREE.Float32BufferAttribute([l / 2 / .9, h / .9, l / .9, 0, 0, 0], 2)); g.computeVertexNormals(); tel.push(g);
  }
  // telha em duas faces: a de fora escurece à noite, porque as lâmpadas ficam embaixo
  const cima = tel[0].attributes.normal.getY(0) > 0, face = (lado, name) => { const m = MAT.telha.clone(); m.side = lado; m.name = name; if (name === 'dentro') { m.color.set('#ecd2a8'); m.bumpScale = 4; } return m; }, matFora = face(cima ? THREE.FrontSide : THREE.BackSide, 'fora'); matFora.bumpScale = 5;
  cobertura.add(malha(vigas, MAT.viga), malha(ripas, MAT.ripa), malha(tel, face(cima ? THREE.BackSide : THREE.FrontSide, 'dentro')), malha(tel, matFora));
  const cume = []; for (let i = 0; i < 6; i++) cume.push(tronco(noTelhado(i, .01, -.03), noTelhado(i, tAba(i), -.03), .07, .07, 8));
  cobertura.add(malha(cume, matFora));
  return { fixo, cobertura };
}

function guardaCorpo(trechos) {
  const g = [];
  for (const [a, b] of trechos) {
    const l = Math.hypot(b.x - a.x, b.z - a.z), n = Math.max(1, Math.round(l / 1.45));
    for (let k = 0; k <= n; k++) { const x = a.x + (b.x - a.x) * k / n, z = a.z + (b.z - a.z) * k / n; g.push(new THREE.BoxGeometry(.09, MED.guarda, .09).translate(x, MED.guarda / 2, z)); }
    for (const [y, w, h] of [[MED.guarda, .12, .04], [.68, .035, .15], [.32, .035, .15]]) g.push(sarrafo(V(a.x, y, a.z), V(b.x, y, b.z), w, h));
  }
  return malha(g, MAT.guarda);
}

/* ---------- lago e terreno (contorno tirado do satélite) ---------- */
const M = SAIDA[1], N = SAIDA[2];
export const LAGO = [[-13.2, -7.4], [-8.6, -9.1], [-2.2, -10.7], [-1, -9.3], [M.x - .12, M.z + .35], [N.x + .2, N.z + .35], [10.5, -6.6], [12.4, -3], [12.2, 4.4], [11.7, 12.5], [10.7, 21.6], [2.9, 19.3], [-6.9, 14.9], [-10.6, 10.1], [-12.3, .7]].map(([x, z]) => ({ x, z }));
const curvo = (() => { // suaviza, mas mantém reto o trecho da saída
  const c = new THREE.CatmullRomCurve3(LAGO.map(p => V(p.x, 0, p.z)), true, 'centripetal'); return c.getPoints(110).slice(0, -1).map(p => ({ x: p.x, z: p.z }));
})();
export const MARGEM = curvo;
const forma = pts => new THREE.Shape(pts.map(p => new THREE.Vector2(p.x, -p.z)));
const chato = (s, y) => new THREE.ShapeGeometry(s, 1).rotateX(-Math.PI / 2).translate(0, y, 0);
const uvMundo = (g, e) => { const p = g.attributes.position, u = []; for (let i = 0; i < p.count; i++) u.push(p.getX(i) / e, p.getZ(i) / e); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); return g; };

function normaisAgua() {
  const S = 256, d = new Uint8Array(S * S * 4), on = []; for (let i = 0; i < 26; i++) on.push([Math.round(rnd() * 18 - 9), Math.round(rnd() * 18 - 9), rnd() * 6.28]);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    let gx = 0, gy = 0; for (const [a, b, f] of on) { const m = Math.hypot(a, b) + 1, c = Math.cos(6.2832 * (a * x + b * y) / S + f) / m; gx += a * c; gy += b * c; }
    const v = V(-gx * .16, -gy * .16, 1).normalize(), i = (y * S + x) * 4; d[i] = v.x * 127 + 128; d[i + 1] = v.y * 127 + 128; d[i + 2] = v.z * 127 + 128; d[i + 3] = 255;
  }
  const t = new THREE.DataTexture(d, S, S); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return t;
}

export const COPAS = []; // esferas usadas na conta de sombra
export function montarCenario(cena) {
  const estr = estrutura(); cena.add(piso(), estr.fixo, estr.cobertura);
  const trechos = POSTES.map((p, i) => [p, POSTES[(i + 1) % 6]]).filter((_, i) => i !== MED.ladoEntrada);
  const gc = guardaCorpo(trechos); cena.add(gc);
  const gcSaida = guardaCorpo([[SAIDA[0], SAIDA[1]], [SAIDA[1], { x: COZ.x0, z: COZ.frente + .1 }], [SAIDA[3], SAIDA[2]]]); cena.add(gcSaida);

  const chaoS = forma(Array.from({ length: 72 }, (_, i) => { const d = dir(i * 5); return { x: d.x * 170, z: d.z * 170 }; })); chaoS.holes.push(new THREE.Path(curvo.map(p => new THREE.Vector2(p.x, -p.z))));
  const grama = malha(uvMundo(chato(chaoS, CHAO), 4), std({ map: texGrama, roughness: 1 })); grama.castShadow = false; cena.add(grama);
  const terra = malha(uvMundo(chato(forma([[-.4, -13.4], [5.6, -13.4], [5.6, -8.6], [8, -7.9], [11.5, -8.2], [15, -10], [17, -14], [70, -19], [70, -23], [14, -19], [8, -17.2], [-6, -17.2], [-60, -18], [-60, -15], [-9, -15.2], [-1.5, -15]].map(([x, z]) => ({ x, z }))), CHAO + .012), 3), std({ map: texTerra, roughness: 1 })); terra.castShadow = false; cena.add(terra);
  const bp = [], bi = []; curvo.forEach(p => { const l = Math.hypot(p.x, p.z - 3) || 1, k = 1 - .7 / l; bp.push(p.x, CHAO, p.z, p.x * k, AGUA - .3, (p.z - 3) * k + 3); });
  const nC = curvo.length; for (let i = 0; i < nC; i++) { const a = i * 2, b = ((i + 1) % nC) * 2; bi.push(a, b, a + 1, b, b + 1, a + 1); }
  const bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.Float32BufferAttribute(bp, 3)); bg.setIndex(bi); bg.computeVertexNormals(); uvMundo(bg, 2);
  cena.add(malha(bg, std({ map: texTerra, color: '#8f8a5c', side: THREE.DoubleSide, roughness: 1 }), false));

  const agGeo = new THREE.ShapeGeometry(forma(curvo), 1);
  const agua = new Water(agGeo, { textureWidth: 512, textureHeight: 512, waterNormals: normaisAgua(), sunDirection: V(0, 1, 0), sunColor: 0xffffff, waterColor: 0x5d5534, distortionScale: .22, fog: true });
  agua.material.uniforms.size.value = 24; const reflete = agua.onBeforeRender; let vez = 0; agua.onBeforeRender = (...a) => { if (vez++ % 3 === 0) reflete.apply(agua, a); }; // refletir a cada 3 quadros já engana o olho
  agua.rotation.x = -Math.PI / 2; agua.position.y = AGUA; cena.add(agua);
  const aguaPlana = new THREE.Mesh(agGeo, std({ color: '#7d8f63', roughness: .35 })); aguaPlana.rotation.x = -Math.PI / 2; aguaPlana.position.y = AGUA; aguaPlana.receiveShadow = true; aguaPlana.visible = false; cena.add(aguaPlana);

  vegetacao(cena); const nCena = cena.children.length; estr.cobertura.add(cozinha(cena)); const firmes = [estr.fixo, gc, ...cena.children.slice(nCena)]; // onde a fita métrica encosta
  // galpão ao norte, visto no satélite
  const gal = new THREE.Group(); for (const x of [-4, .7, 5.4]) for (const z of [-24, -19]) gal.add(malha(tronco(V(x, CHAO, z), V(x, 2.7, z), .1), MAT.tora));
  const tg = new THREE.BoxGeometry(11, .08, 3.9); gal.add(malha(tg.clone().rotateX(.3).translate(.7, 3.1, -19.7), std({ color: '#8d8378' })), malha(tg.clone().rotateX(-.3).translate(.7, 3.1, -23.3), std({ color: '#8d8378' }))); cena.add(gal);
  return { ...estr, firmes, gcSaida, agua, aguaPlana, ceu: ceu(cena), ceuMalha, luzes: luzes(cena, estr.cobertura) };
}

// Cozinha: aberta para o deck, fogão a lenha do lado do lago, pia e freezer no fundo, fogão a gás na parede leste
function cozinha(cena) {
  const g = new THREE.Group(), teto = new THREE.Group(), { x0, x1, frente, fundo } = COZ, meio = (x0 + x1) / 2, L = x1 - x0, F = frente - fundo, zm = (frente + fundo) / 2, H = 2.05;
  const blocos = (cor, junta, lw, lh, var_) => tela(512, 512, (c, w, h) => { c.fillStyle = junta; c.fillRect(0, 0, w, h); const bw = w / lw, bh = h / lh; for (let j = 0; j < lh; j++) for (let i = -1; i < lw; i++) { c.fillStyle = cor(rnd() * var_); c.fillRect((i + (j % 2) / 2) * bw + 2, j * bh + 2, bw - 4, bh - 4); } });
  const azulejo = std({ map: blocos(k => `hsl(42,24%,${88 + k}%)`, '#b9b2a4', 5, 10, 5), roughness: .22 }), tijolo = std({ map: blocos(k => `hsl(${14 + k * .5},${46 + k}%,${33 + k}%)`, '#6b4a3a', 4, 13, 12), roughness: .9 });
  const reboco = std({ color: '#aaa598', roughness: .95 }), cinza = std({ color: '#77787b' }), granito = std({ color: '#bdb3a2', roughness: .35 }), preto = std({ color: '#15181c', roughness: .25 }), branco = std({ color: '#e9e9e6', roughness: .4 }), inox = std({ color: '#b9bcbf', roughness: .3, metalness: .6 }), escuro = std({ color: '#120d0a', roughness: 1 });
  const cx = (w, h, d, x, y, z, m) => { // y = base da peça; textura em metros
    const b = new THREE.BoxGeometry(w, h, d).translate(x, y + h / 2, z), uv = b.attributes.uv, dim = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
    for (let i = 0; i < 24; i++) uv.setXY(i, uv.getX(i) * dim[i >> 2][0], uv.getY(i) * dim[i >> 2][1]); const o = malha(b, m); g.add(o); return o;
  };
  // paredes: reboco com barrado cinza por fora, azulejo por dentro, faixa de tijolo em cima da do fundo
  for (const [w, d, x, z] of [[.14, F, x0, zm], [.14, F, x1, zm], [L + .14, .14, meio, fundo]]) { cx(w, .7, d, x, 0, z, cinza); cx(w, H - .7, d, x, .7, z, reboco); }
  cx(.02, H, F - .08, x0 + .08, 0, zm + .04, azulejo); cx(.02, H, F - .08, x1 - .08, 0, zm + .04, azulejo); cx(L - .14, H, .02, meio, 0, fundo + .08, azulejo); cx(L + .14, .5, .15, meio, H, fundo, tijolo);
  // fogão a lenha com o forno no canto, do lado do lago
  const fx = x0 + .09, zf = frente - .2;
  cx(.95, .72, 2.3, fx + .475, 0, zf - 1.15, tijolo); cx(.95, .16, 1.55, fx + .475, .72, zf - 1.525, tijolo); cx(.5, .03, 1.2, fx + .4, .88, zf - 1.5, preto);
  for (const z of [-1.15, -1.5, -1.85]) g.add(malha(new THREE.CylinderGeometry(.13, .13, .02, 18).translate(fx + .4, .92, zf + z), inox));
  cx(.55, .42, .02, fx + .46, 0, zf + .005, escuro); g.add(malha(new THREE.CylinderGeometry(.275, .275, .02, 20, 1, false, Math.PI / 2, Math.PI).rotateX(-Math.PI / 2).translate(fx + .46, .42, zf + .005), escuro));
  g.add(malha([[.3, .07], [.46, .07], [.62, .07], [.38, .2], [.54, .2]].map(([x, y]) => tronco(V(fx + x, y, zf + .04), V(fx + x, y, zf - .1), .065)), MAT.viga));
  const zt = fundo + .6; cx(1, 1.6, 1, fx + .5, 0, zt, tijolo); cx(.02, .34, .3, fx + 1.005, .98, zt, escuro); cx(.42, 1.75, .42, fx + .35, 1.6, zt - .2, tijolo);
  g.add(malha([new THREE.CylinderGeometry(.24, .21, .17, 20).translate(fx + .68, 1.69, zt + .24), new THREE.CylinderGeometry(.2, .18, .14, 20).translate(fx + .68, 1.85, zt + .24)], inox));
  // pia e freezer no fundo, fogão a gás e mesa de mármore na parede leste
  const zb = fundo + .1; cx(1.75, .82, .55, 2.05, 0, zb + .28, preto); cx(1.85, .07, .62, 2.05, .82, zb + .31, granito); cx(1.85, .1, .03, 2.05, .89, zb + .02, granito); cx(.75, .012, .4, 2.4, .885, zb + .33, inox);
  g.add(malha([tronco(V(2.4, .89, zb + .09), V(2.4, 1.15, zb + .09), .014), tronco(V(2.4, 1.15, zb + .09), V(2.4, 1.1, zb + .25), .014)], inox));
  cx(1.6, .84, .7, 3.85, .04, zb + .36, branco); for (const x of [3.45, 4.25]) cx(.78, .05, .72, x, .88, zb + .36, granito);
  const xl = x1 - .1; cx(.62, .86, .78, xl - .32, .05, fundo + 1.35, inox); cx(.01, .42, .62, xl - .635, .3, fundo + 1.35, preto); cx(.56, .04, .7, xl - .32, .91, fundo + 1.35, preto);
  const mesa = (w, d, x, z) => { cx(w, .04, d, x, .74, z, granito); const l = w > d; for (const s of [-1, 1]) cx(l ? .1 : d ? .5 : .1, .74, l ? .5 : .1, x + (l ? s * (w / 2 - .25) : 0), 0, z + (l ? 0 : s * (d / 2 - .2)), MAT.ripa); };
  mesa(.7, 1.2, xl - .37, fundo + 2.45); mesa(1.9, .8, 2.65, -10.8);
  // toras da frente e do fundo
  const yT = z => 2.2 + (frente + .6 - z) * .2, pes = []; for (const x of [x0 + .02, meio, x1 - .02]) pes.push(tronco(V(x, 0, frente + .1), V(x, yT(frente + .1) - .12, frente + .1), .11, .1)); for (const x of [x0, meio, x1]) pes.push(tronco(V(x, H, fundo), V(x, yT(fundo) - .12, fundo), .08));
  g.add(malha(pes, MAT.tora));
  // telhado de uma água: baixo na frente, alto no fundo. Some junto com o do deck
  const za = frente + .6, zz = fundo - .5, xa = x0 - .5, xb = x1 + .5, comp = Math.hypot(za - zz, yT(zz) - yT(za)), vig = [], rip = [];
  for (const z of [frente + .1, zm, fundo]) vig.push(tronco(V(xa, yT(z) - .17, z), V(xb, yT(z) - .17, z), .08));
  for (let i = 0; i < 6; i++) { const x = xa + .15 + i * (xb - xa - .3) / 5; vig.push(tronco(V(x, yT(za) - .07, za), V(x, yT(zz) - .07, zz), .05)); }
  for (let i = 0; i <= 10; i++) { const z = za + (zz - za) * i / 10; rip.push(sarrafo(V(xa, yT(z) - .02, z), V(xb, yT(z) - .02, z), .05, .04)); }
  const t = new THREE.PlaneGeometry(xb - xa, comp).rotateX(-Math.PI / 2), uv = t.attributes.uv; for (let i = 0; i < 4; i++) uv.setXY(i, uv.getX(i) * (xb - xa) / .9, uv.getY(i) * comp / .9);
  t.rotateX(Math.atan2(yT(zz) - yT(za), za - zz)).translate((xa + xb) / 2, (yT(za) + yT(zz)) / 2 + .02, (za + zz) / 2);
  teto.add(malha(vig, MAT.viga), malha(rip, MAT.ripa), malha(t, std({ color: '#a39482', bumpMap: texTelha, bumpScale: 5, side: THREE.DoubleSide })));
  g.position.y = teto.position.y = CHAO + .03; cena.add(g);

  // piso de pedra entre o deck e a cozinha, com o murinho na beira do lago
  const pedra = tela(512, 512, (c, w, h) => { c.fillStyle = '#8b8172'; c.fillRect(0, 0, w, h); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const k = rnd() * 14; c.fillStyle = `hsl(${32 + rnd() * 10},${12 + rnd() * 8}%,${58 + rnd() * 12}%)`; c.fillRect(i * 128 + 4 + k * .3, j * 128 + 4, 120 - k * .5, 120 - k * .3); } });
  const [, a, b] = SAIDA, q = { x: x0 - .12, z: frente + .1 }, chaoP = malha(uvMundo(chato(forma([a, b, { x: b.x + 2.2, z: b.z - .1 }, { x: b.x + 2.4, z: frente - 1 }, { x: x1, z: frente - 1 }, { x: x1, z: fundo }, { x: x0, z: fundo }, q]), CHAO + .025), 3.2), std({ map: pedra, roughness: .9 })); chaoP.castShadow = false; cena.add(chaoP);
  cena.add(malha([sarrafo(V(a.x, -.46, a.z), V(q.x, -.46, q.z), .16, .66), sarrafo(V(a.x, -.46, a.z), V(b.x, -.46, b.z), .16, .5)], cinza));
  return teto;
}
function copaGeo(n, achat, q) {
  const gs = [], lob = Array.from({ length: 11 }, (_, i) => { const a = i * 2.4, y = -.35 + i / 10 * 1.0, q = i > 9 ? .1 : .6 * Math.sqrt(Math.max(.1, 1 - y * y)); return V(Math.cos(a) * q, y * .75, Math.sin(a) * q); }); for (let i = 0; i < n; i++) {
    const u = rnd() * 2 - 1, a = rnd() * 6.283, s = Math.sqrt(1 - u * u), r = .5 + Math.sqrt(rnd()) * .5 + .07 * Math.sin(a * 5 + u * 7), L = lob[i % 11], R = .36 + (i % 11 % 3) * .06, c = V(L.x + Math.cos(a) * s * r * R, (L.y + u * r * R) * achat / .72, L.z + Math.sin(a) * s * r * R);
    const g = new THREE.PlaneGeometry(q, q); g.rotateX(rnd() * 3.1).rotateY(rnd() * 6.3).translate(c.x, c.y, c.z);
    const no = g.attributes.normal, d = c.clone().normalize(); for (let k = 0; k < 4; k++) no.setXYZ(k, d.x, d.y * .8 + .3, d.z); const v = .38 + .62 * Math.min(1, Math.max(0, (r - .5) * .9 + u * .32 + c.y * .35 + .2)); g.setAttribute('color', new THREE.Float32BufferAttribute(Array(12).fill(v), 3)); gs.push(g);
  } return mergeGeometries(gs);
}
function vegetacao(cena) {
  const arv = []; // x, z, altura, raio
  arv.push([11.6, -10.4, 7.2, 4.2], [15.5, -13.2, 8, 4.4], [7.9, -14.8, 6.4, 2.6], [8.6, -7.6, 6.2, 2.8], [-14.6, -12, 6.5, 3.4], [-17.5, -8, 6.2, 3], [16.5, -5.4, 6, 2.8], [-6.5, 22, 9.5, 3.6]);
  for (let a = 0; a < 360; a += a > 95 && a < 330 ? 7.5 : 4.6) { // mata em volta; a oeste o topo fica ~5 graus acima do horizonte, como na foto das 17h32
    if (a > 18 && a < 60) continue;
    const oeste = a > 215 && a < 325, r = (oeste ? 37 : 34) + rnd() * 11, d = dir(a + rnd() * 3);
    arv.push([d.x * r, d.z * r, oeste ? 1.5 + r * (.075 + rnd() * .03) : 5.5 + rnd() * 4, oeste ? 2.6 + rnd() * .8 : 2.9 + rnd() * 1.4]);
  }
  for (let i = 0; i < 44; i++) { const a = rnd() * 360, r = 55 + rnd() * 45, d = dir(a); if (a > 215 && a < 325) continue; arv.push([d.x * r, d.z * r, 7 + rnd() * 5, 4 + rnd() * 2]); }
  const mf = std({ map: texFolha, vertexColors: true, alphaTest: .4, alphaToCoverage: true, side: THREE.DoubleSide, roughness: .9 });
  const PERTO = 8, copa1 = new THREE.InstancedMesh(copaGeo(700, .72, .34), mf, PERTO), copa2 = new THREE.InstancedMesh(copaGeo(230, .72, .5), mf, arv.length - PERTO), tr = new THREE.InstancedMesh(new THREE.CylinderGeometry(.6, 1, 1, 8).translate(0, .5, 0), std({ color: '#6d5a45', roughness: 1 }), arv.length), o = new THREE.Object3D(), c = new THREE.Color();
  arv.forEach(([x, z, h, r], i) => {
    const cy = h - r * .72; COPAS.push({ x, y: Math.max(cy, r * .4), z, r: r * .85 });
    o.rotation.set(0, rnd() * 6.3, 0); o.position.set(x, Math.max(cy, r * .4), z); o.scale.setScalar(r); o.updateMatrix(); const [cm, k] = i < PERTO ? [copa1, i] : [copa2, i - PERTO]; cm.setMatrixAt(k, o.matrix); cm.setColorAt(k, c.setHSL(.21 + rnd() * .07, .16 + rnd() * .2, .5 + rnd() * .22));
    o.position.set(x, CHAO, z); o.scale.set(.05 * r + .05, Math.max(cy, .6), .05 * r + .05); o.updateMatrix(); tr.setMatrixAt(i, o.matrix);
  });
  for (const m of [copa1, copa2, tr]) { m.castShadow = m.receiveShadow = true; m.frustumCulled = false; cena.add(m); }

  // taboas depois da faixa de grama, do sul ao noroeste
  const tg = mergeGeometries([0, 1].map(k => { const g = new THREE.PlaneGeometry(1.5, 2).translate(0, 1, 0).rotateY(k * 1.57); const n = g.attributes.normal; for (let i = 0; i < 4; i++) n.setXYZ(i, 0, 1, 0); return g; }));
  const lug = []; for (let i = 0; i < 1500 && lug.length < 620; i++) { const d = dir(150 + rnd() * 165), p = curvo[Math.floor(rnd() * curvo.length)], az = (Math.atan2(p.x, -p.z) / rad + 360) % 360; if (az < 150 || az > 312) continue; const f = 2.8 + rnd() * 11, l = Math.hypot(p.x, p.z); lug.push([p.x + p.x / l * f + d.x * .5, p.z + p.z / l * f]); }
  const tb = new THREE.InstancedMesh(tg, std({ map: texTaboa, alphaTest: .3, alphaToCoverage: true, side: THREE.DoubleSide, roughness: 1 }), lug.length);
  lug.forEach(([x, z], i) => { o.position.set(x, CHAO, z); o.rotation.set(0, rnd() * 3, 0); const s = .7 + rnd() * .45; o.scale.set(s, s, s); o.updateMatrix(); tb.setMatrixAt(i, o.matrix); }); tb.receiveShadow = true; tb.frustumCulled = false; cena.add(tb);

  // tufos de capim na beira do lago e em volta
  const cg = mergeGeometries([0, 1, 2].map(k => { const g = new THREE.PlaneGeometry(.55, .34).translate(0, .15, 0).rotateY(k * 1.05), n = g.attributes.normal; for (let i = 0; i < 4; i++) n.setXYZ(i, 0, 1, 0); return g; })), cp = [];
  for (let i = 0; i < 60000 && cp.length < 4200; i++) { const p = curvo[Math.floor(rnd() * curvo.length)], l = Math.hypot(p.x, p.z), f = .1 + rnd() ** 2 * 15, x = p.x + p.x / l * f + rnd() * 2 - 1, z = p.z + p.z / l * f + rnd() * 2 - 1; if (!dentro({ x, z }, curvo) && !dentro({ x, z }, SAIDA) && !(z < -7.6 && z > -21.5 && (x > -.9 || z < -14.8))) cp.push([x, z]); }
  const cm = new THREE.InstancedMesh(cg, std({ map: texTaboa, alphaTest: .3, alphaToCoverage: true, side: THREE.DoubleSide, roughness: 1 }), cp.length);
  cp.forEach(([x, z], i) => { o.position.set(x, CHAO - .02, z); o.rotation.set(0, rnd() * 3, 0); const s = .6 + rnd() * .8; o.scale.set(s, s, s); o.updateMatrix(); cm.setMatrixAt(i, o.matrix); cm.setColorAt(i, c.setHSL(.25 + rnd() * .05, .35, .45 + rnd() * .2)); }); cm.receiveShadow = true; cm.frustumCulled = false; cena.add(cm);

  // bananeiras e palmeiras
  const folha = (comp, larg, queda, sobe) => { const g = new THREE.PlaneGeometry(larg, comp, 2, 8).translate(0, comp / 2, 0), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const t = p.getY(i) / comp, w = Math.sin(Math.min(1, t * .92 + .08) * 3.14) ** .6; p.setXYZ(i, p.getX(i) * w, sobe * t * comp - queda * t * t * comp, t * comp * .85 - Math.abs(p.getX(i)) * .2); } g.computeVertexNormals(); return g; };
  const planta = (x, z, alt, n, f, mat) => { const gs = []; for (let i = 0; i < n; i++) gs.push(f().rotateY(i / n * 6.283 + rnd() * .5)); const m = malha(mergeGeometries(gs), mat); m.position.set(x, CHAO + alt, z); const t = malha(tronco(V(x, CHAO, z), V(x, CHAO + alt, z), .11, .08), std({ color: alt > 2.5 ? '#8a7c66' : '#7f8a4c' })); cena.add(m, t); };
  const mb = std({ color: '#7fa83e', side: THREE.DoubleSide, roughness: .6 }), mp = std({ color: '#6f8f3e', side: THREE.DoubleSide });
  for (const [x, z] of [[-14.6, 3], [-15.4, -2.4], [-13.4, 11.4], [-9.5, 16.8], [14.6, 6]]) planta(x, z, 1 + rnd() * .5, 7, () => folha(1.7, .5, .75, 1.05), mb);
  for (const [x, z] of [[4.5, 23.5], [6.1, 24.6], [8.4, 25], [9.6, 23.8], [14.8, 17], [15.9, 15.4], [15.6, 11.5], [14.9, 9.7], [-2, 22.5]]) planta(x, z, 4 + rnd() * 2, 15, () => folha(2.3, .34, 1.15, .75), mp);
}

/* ---------- céu e luzes ---------- */
let ceuMalha; function ceu(cena) {
  const m = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { topo: { value: new THREE.Color() }, base: { value: new THREE.Color() }, brilho: { value: new THREE.Color() }, sol: { value: V(0, 1, 0) }, noite: { value: 0 } },
    vertexShader: 'varying vec3 d;void main(){d=normalize(position);vec4 p=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position=p;}',
    fragmentShader: `uniform vec3 topo,base,brilho,sol;uniform float noite;varying vec3 d;
      float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);} float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
      void main(){vec3 v=normalize(d);float y=max(v.y,0.);vec3 c=mix(base,topo,pow(y,.5));float a=max(dot(v,sol),0.);
      c+=brilho*(pow(a,6.)*.28+pow(a,60.)*.45)+vec3(1.,.93,.8)*smoothstep(.99955,.9998,a)*3.*(1.-noite);
      if(v.y>.03){vec2 q=v.xz/(v.y+.18)*1.7;float w=n(q)*.5+n(q*2.3)*.27+n(q*5.1)*.15+n(q*11.)*.08;c=mix(c,base*.55+vec3(.5)*(1.-noite)+brilho*.3,smoothstep(.52,.8,w)*.65*smoothstep(.03,.25,v.y)*(1.-noite*.8));
      vec2 s=floor(v.xz/(v.y+.4)*220.);c+=step(.9975,h(s))*noite*.7;}
      c=mix(c,base*vec3(.34,.33,.2),smoothstep(-.02,-.14,v.y));gl_FragColor=vec4(c,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }`,
  });
  const s = new THREE.Mesh(new THREE.SphereGeometry(400, 32, 20), m); s.frustumCulled = false; s.renderOrder = -1; cena.add(s); ceuMalha = s; return m.uniforms;
}
function luzes(cena) {
  const mat = new THREE.MeshBasicMaterial({ color: '#fff1d0' }), bg = [], pontos = [], fios = [];
  for (let i = 0; i < 6; i++) { const p = noTelhado(i, 1.05, .3); bg.push(new THREE.SphereGeometry(.045, 10, 8).translate(p.x, p.y, p.z)); const q = noTelhado(i, .5, .42); bg.push(new THREE.SphereGeometry(.045, 10, 8).translate(q.x, q.y, q.z)); }
  for (let i = 0; i < 6; i += 2) { const p = noTelhado(i, .6, .5), l = new THREE.PointLight('#ffb765', 0, 14, 1.7); l.position.copy(p); cena.add(l); pontos.push(l); }
  const fixas = new THREE.Mesh(mergeGeometries(bg), mat); cena.add(fixas);
  // varal opcional: contorna a beirada e depois sobe dos postes até o centro, só até acabar a metragem; 1 lâmpada por metro, como no kit
  const varal = new THREE.Group(), mFio = std({ color: '#222' }), canto = i => V(POSTES[i % 6].x * .97, 2.12, POSTES[i % 6].z * .97); let feito = 0; varal.visible = false; cena.add(varal);
  const poeVaral = metros => {
    if (metros === feito) return; feito = metros; varal.children.forEach(o => o.geometry.dispose()); varal.clear(); if (!metros) return;
    const vg = [], fs = [], N = Math.round(metros), trechos = [...POSTES.keys()].map(i => [canto(i), canto(i + 1)]).concat([...POSTES.keys()].map(i => [canto(i), V(0, 2.75, 0)])); let d = 0;
    for (const [p, q] of trechos) { let ant = p; const n = 40; for (let k = 1; k <= n && d < metros; k++) {
      const r = p.clone().lerp(q, k / n); r.y -= Math.sin(k / n * 3.1416) * .16; const a = d; d += ant.distanceTo(r); if (k % 3 === 0 || k === n || d >= metros) { fs.push(tronco(p.u || p, r, .005, .005, 4)); p.u = r; }
      if (Math.floor(d + .5) > Math.floor(a + .5) && vg.length < N) { vg.push(new THREE.SphereGeometry(.034, 12, 9).scale(1, 1.3, 1).translate(r.x, r.y - .085, r.z)); fs.push(tronco(r, V(r.x, r.y - .045, r.z), .012, .014, 8)); } ant = r; } }
    varal.userData = { metros: +Math.min(d, metros).toFixed(1), lampadas: vg.length }; varal.add(new THREE.Mesh(mergeGeometries(vg), mat), new THREE.Mesh(mergeGeometries(fs), mFio));
  };
  return { mat, pontos, varal, poeVaral };
}
