// Medidas reais do deck e contas de sol. Unidade: metros. x = leste, z = sul, y = altura.
import { PARTICULAR } from './particular.js';

export const rad = Math.PI / 180;
export const dir = az => ({ x: Math.sin(az * rad), z: -Math.cos(az * rad) });

export const MED = {
  raios: [5.70, 5.80, 5.70, 5.45, 5.70, 5.75],   // centro -> poste
  lados: [5.35, 5.30, 6.45, 5.45, 5.70, 5.50],   // poste i -> poste i+1
  ladoEntrada: 3,                                 // o lado de 5,45
  saida: [2.60, 5.50],
  azSaida: [-9, 1],                               // direção dos dois lados da saída, calculada pelas fotos
  tora: 0.22,
  vigas: 2.20, topo: 4.00,                        // poste central
  poste: 2.30,                                    // ESTIMADO pela foto
  guarda: 1.00,                                   // ESTIMADO pela foto
  aba: 0.70,                                      // ESTIMADO pela foto
};

// Ângulo entre postes pela lei dos cossenos; a sobra (~3,5 graus) é distribuída.
const angs = MED.lados.map((l, i) => {
  const a = MED.raios[i], b = MED.raios[(i + 1) % 6];
  return Math.acos((a * a + b * b - l * l) / (2 * a * b)) / rad;
});
const soma = angs.reduce((a, b) => a + b, 0);
export const fechamento = soma;
const azs = [0];
for (let i = 0; i < 5; i++) azs.push(azs[i] + angs[i] * 360 / soma);
const giro = -azs[3]; // o poste 3 aponta para o norte (conferido no satélite)
export const POSTES = azs.map((a, i) => { const d = dir(a + giro); return { x: d.x * MED.raios[i], z: d.z * MED.raios[i], az: (a + giro + 720) % 360 }; });

const A = POSTES[3], B = POSTES[4];
const L = Math.hypot(B.x - A.x, B.z - A.z);
export const LADO = { x: (B.x - A.x) / L, z: (B.z - A.z) / L, L };
let n = { x: LADO.z, z: -LADO.x };
if (n.x * A.x + n.z * A.z < 0) n = { x: -n.x, z: -n.z };
export const FORA = n; // direção de quem sai do deck
const [d0, d1] = MED.azSaida.map(dir);
export const SAIDA = [A, { x: A.x + d0.x * MED.saida[0], z: A.z + d0.z * MED.saida[0] }, { x: B.x + d1.x * MED.saida[1], z: B.z + d1.z * MED.saida[1] }, B];
export const SAI = d1; // para onde a saída aponta (norte)
export const SAIDA_ANTIGA = [A, { x: A.x + n.x * MED.saida[0], z: A.z + n.z * MED.saida[0] }, { x: B.x + n.x * MED.saida[1], z: B.z + n.z * MED.saida[1] }, B]; // só para trazer layouts salvos
// Cozinha: canto da frente do lado do lago calculado pela foto; largura e fundo ESTIMADOS pelos vídeos
export const COZ = { x0: -.65, x1: 5.35, frente: -9.6, fundo: -13.2 };
const ret = (x0, x1, z0, z1) => [{ x: x0, z: z0 }, { x: x1, z: z0 }, { x: x1, z: z1 }, { x: x0, z: z1 }];
const { x0: cx, x1: ce, frente: cf, fundo: cb } = COZ;
export const BARRA = [ret(cx - .2, cx + 1.1, cb - .2, cf + .1), ret(cx, ce + .2, cb - .2, cb + .85), ret(ce - .8, ce + .2, cb - .2, cf + .1), ret(1.6, 3.7, -11.3, -10.3)]; // onde não dá para andar

export function dentro(p, poly) {
  let c = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const a = poly[i], b = poly[j];
    if ((a.z > p.z) !== (b.z > p.z) && p.x < (b.x - a.x) * (p.z - a.z) / (b.z - a.z) + a.x) c = !c;
  }
  return c;
}
export const noDeck = p => dentro(p, POSTES) || dentro(p, SAIDA);
// Altura do telhado em cima de um ponto (null = fora dele)
export function alturaTelhado(p) {
  for (let i = 0; i < 6; i++) {
    const a = POSTES[i], b = POSTES[(i + 1) % 6], k = a.x * b.z - b.x * a.z, u = (p.x * b.z - b.x * p.z) / k, v = (a.x * p.z - p.x * a.z) / k;
    if (u >= -1e-9 && v >= -1e-9) return u + v > 1 + MED.aba / 5.7 ? null : MED.topo + .1 - (MED.topo - MED.poste + .02) * (u + v);
  } return null;
}
export const areaDe = poly => Math.abs(poly.reduce((s, a, i) => { const b = poly[(i + 1) % poly.length]; return s + a.x * b.z - b.x * a.z; }, 0)) / 2;

export function caixa(x, z, r, w, d) {
  const c = Math.cos(r), s = Math.sin(r);
  return [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => {
    const a = i * w / 2, b = j * d / 2;
    return { x: x + a * c + b * s, z: z - a * s + b * c };
  });
}
// Quanto dois retângulos se invadem (0 = não se tocam)
export function invade(P, Q) {
  let m = Infinity;
  for (const R of [P, Q]) for (let i = 0; i < 2; i++) {
    const ex = R[i + 1].x - R[i].x, ez = R[i + 1].z - R[i].z, l = Math.hypot(ex, ez), nx = -ez / l, nz = ex / l;
    const pr = S => { const v = S.map(p => p.x * nx + p.z * nz); return [Math.min(...v), Math.max(...v)]; };
    const [a, b] = pr(P), [c, d] = pr(Q), o = Math.min(b, d) - Math.max(a, c);
    if (o <= 0) return 0;
    m = Math.min(m, o);
  }
  return m;
}
export function distancia(P, Q) {
  let best = { d: Infinity };
  const lado = (A, B, troca) => A.forEach(p => B.forEach((a, i) => {
    const b = B[(i + 1) % B.length], dx = b.x - a.x, dz = b.z - a.z;
    const t = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.z - a.z) * dz) / (dx * dx + dz * dz)));
    const q = { x: a.x + dx * t, z: a.z + dz * t }, d = Math.hypot(p.x - q.x, p.z - q.z);
    if (d < best.d) best = troca ? { d, a: q, b: p } : { d, a: p, b: q };
  }));
  lado(P, Q, false); lado(Q, P, true);
  return best;
}

// Posição do sol (fórmulas da NOAA), horário de Brasília (UTC-3)
export const LUGAR = PARTICULAR.lugar;
export function sol(data, hora) {
  const [Y, M, D] = data.split('-').map(Number);
  const dias = Date.UTC(Y, M - 1, D) / 864e5 + (hora + 3) / 24 - 10957.5, T = dias / 36525;
  const L0 = 280.46646 + 36000.76983 * T, g = (357.52911 + 35999.05029 * T) * rad;
  const C = (1.914602 - 0.004817 * T) * Math.sin(g) + 0.019993 * Math.sin(2 * g);
  const lam = (L0 + C - 0.00569) * rad, eps = (23.43929 - 0.0130042 * T) * rad;
  const dec = Math.asin(Math.sin(eps) * Math.sin(lam)), ra = Math.atan2(Math.cos(eps) * Math.sin(lam), Math.cos(lam)) / rad;
  const h = (280.46061837 + 360.98564736629 * dias + LUGAR.lon - ra) * rad, la = LUGAR.lat * rad;
  const alt = Math.asin(Math.sin(la) * Math.sin(dec) + Math.cos(la) * Math.cos(dec) * Math.cos(h));
  const az = Math.atan2(-Math.sin(h), Math.tan(dec) * Math.cos(la) - Math.sin(la) * Math.cos(h));
  return { alt: alt / rad, az: ((az / rad) + 360) % 360 };
}
export function nascerPor(data) {
  const acha = (a, b) => { for (let i = 0; i < 30; i++) { const m = (a + b) / 2; ((sol(data, m).alt > -0.833) === (sol(data, a).alt > -0.833)) ? a = m : b = m; } return a; };
  return { nasce: acha(3, 12), poe: acha(12, 21) };
}
