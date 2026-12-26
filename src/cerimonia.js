// Roteiro da cerimônia: caminhos entre os móveis, linha do tempo e quem está onde em cada segundo.
import * as THREE from 'three';
import { POSTES, SAIDA, FORA, COZ, noDeck, dentro } from './geometria.js';
import { TIPOS } from './moveis.js';
import { ELENCO, pessoa, convidados, TIPOS_CONV, OLHOS } from './pessoas.js';

const lim = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), volta = a => Math.atan2(Math.sin(a), Math.cos(a)), suave = t => { t = lim(t); return t * t * (3 - 2 * t); };
const CHEGADA = { x: 6.25, z: -12.3 };  // de onde todos saem: atrás da parede leste da cozinha
const PATIO = [SAIDA[1], SAIDA[2], { x: 7.1, z: -8.6 }, { x: 7.2, z: -13 }, { x: 5.75, z: -13 }, { x: 5.75, z: -9.75 }, { x: COZ.x0 + .1, z: COZ.frente }];
export const VAO_TRES = 1.55;           // largura de três pessoas lado a lado, com o vestido

/* ---------- lugares para sentar ---------- */
export function assentos(itens) {
  return itens.flatMap(i => i.k === 'cadeira' ? [{ id: i.id, item: i.id, x: i.x, z: i.z, r: i.r }] : i.k === 'sofa' ? [-.35, .35].map((d, k) => ({ id: i.id + '/' + k, item: i.id, x: i.x + Math.cos(i.r) * d, z: i.z - Math.sin(i.r) * d, r: i.r })) : []).map((s, i) => ({ ...s, n: i + 1 }));
}

/* ---------- caminhos: grade de 10 cm com a folga até o obstáculo mais próximo ---------- */
const G = .1, X0 = -7, Z0 = -13.4, NX = 146, NZ = 206;
const seg = (p, a, b) => { const dx = b.x - a.x, dz = b.z - a.z, t = lim(((p.x - a.x) * dx + (p.z - a.z) * dz) / (dx * dx + dz * dz)); return Math.hypot(p.x - a.x - dx * t, p.z - a.z - dz * t); };
const RAIAS = [...POSTES.map((p, i) => [p, POSTES[(i + 1) % 6]]).filter((_, i) => i !== 3), [SAIDA[0], SAIDA[1]], [SAIDA[3], SAIDA[2]]];
const FIXA = (() => { const f = new Float32Array(NX * NZ); for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const p = { x: X0 + i * G, z: Z0 + j * G }; let d = noDeck(p) || dentro(p, PATIO) ? 9 : -1; if (d > 0) { d = Math.min(Math.hypot(p.x, p.z) - .13, ...POSTES.map(q => Math.hypot(p.x - q.x, p.z - q.z) - .12)); for (const [a, b] of RAIAS) d = Math.min(d, seg(p, a, b) - .06); } f[j * NX + i] = d; } return f; })();
const solido = i => ({ x: i.x, z: i.z, c: Math.cos(i.r), s: Math.sin(i.r), w: TIPOS[i.k].w / 2, d: TIPOS[i.k].d / 2 });
const ate = (o, x, z) => { const dx = x - o.x, dz = z - o.z, a = Math.abs(dx * o.c - dz * o.s) - o.w, b = Math.abs(dx * o.s + dz * o.c) - o.d; return a > 0 && b > 0 ? Math.hypot(a, b) : Math.max(a, b); };
function mapa(solidos) {
  const f = FIXA.slice(), RAIO = 6; for (const o of solidos) { const R = Math.hypot(o.w, o.d) + RAIO * G, i0 = Math.max(0, Math.floor((o.x - R - X0) / G)), i1 = Math.min(NX - 1, Math.ceil((o.x + R - X0) / G)), j0 = Math.max(0, Math.floor((o.z - R - Z0) / G)), j1 = Math.min(NZ - 1, Math.ceil((o.z + R - Z0) / G)); for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const d = ate(o, X0 + i * G, Z0 + j * G), k = j * NX + i; if (d < f[k]) f[k] = d; } }
  return f;
}
const MIN = .19, cel = p => lim(Math.round((p.z - Z0) / G), 0, NZ - 1) * NX + lim(Math.round((p.x - X0) / G), 0, NX - 1), pos = k => ({ x: X0 + (k % NX) * G, z: Z0 + Math.floor(k / NX) * G });
export function livre(f, p, folga = MIN) { let m = null, md = 1e9; const c = cel(p), ci = c % NX, cj = Math.floor(c / NX); for (let j = Math.max(0, cj - 25); j < Math.min(NZ, cj + 26); j++) for (let i = Math.max(0, ci - 25); i < Math.min(NX, ci + 26); i++) { const k = j * NX + i; if (f[k] < folga) continue; const q = pos(k), d = Math.hypot(q.x - p.x, q.z - p.z); if (d < md) { md = d; m = q; } } return m || p; }
function rota(f, de, para) { // caminho mais curto que evita raspar nos móveis; se o destino é ocupado, para na célula livre mais perto
  const ini = cel(livre(f, de)), D = new Float64Array(NX * NZ).fill(Infinity), pai = new Int32Array(NX * NZ).fill(-1), H = [[0, ini]]; D[ini] = 0;
  const sobe = v => { let i = H.push(v) - 1; while (i) { const p = (i - 1) >> 1; if (H[p][0] <= H[i][0]) break;[H[p], H[i]] = [H[i], H[p]]; i = p; } }, tira = () => { const t = H[0], u = H.pop(); if (H.length) { H[0] = u; let i = 0; for (; ;) { let m = i; const a = 2 * i + 1, b = a + 1; if (a < H.length && H[a][0] < H[m][0]) m = a; if (b < H.length && H[b][0] < H[m][0]) m = b; if (m === i) break;[H[m], H[i]] = [H[i], H[m]]; i = m; } } return t; };
  while (H.length) { const [d, k] = tira(); if (d > D[k]) continue; const i = k % NX, j = Math.floor(k / NX); for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) { if (!a && !b || i + a < 0 || i + a >= NX || j + b < 0 || j + b >= NZ) continue; const n = k + a + b * NX; if (f[n] < MIN) continue; const c = d + Math.hypot(a, b) * (1 + Math.max(0, .5 - f[n]) * 7); if (c < D[n]) { D[n] = c; pai[n] = k; sobe([c, n]); } } }
  let fim = ini, md = 1e9; for (let k = 0; k < D.length; k++) if (D[k] < Infinity) { const q = pos(k), d = Math.hypot(q.x - para.x, q.z - para.z); if (d < md) { md = d; fim = k; } }
  const pts = []; for (let k = fim; k >= 0; k = pai[k]) pts.unshift(pos(k)); pts[0] = { ...de }; if (md < .15) pts.push({ ...para }); return pts;
}
function trilho(pts, alisa = 5) { // pontos a cada 10 cm, cantos arredondados e comprimento acumulado
  let r = [pts[0]]; for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i], n = Math.max(1, Math.round(Math.hypot(b.x - a.x, b.z - a.z) / G)); for (let k = 1; k <= n; k++) r.push({ x: a.x + (b.x - a.x) * k / n, z: a.z + (b.z - a.z) * k / n }); }
  while (alisa--) r = r.map((p, i) => { const w = Math.min(3, i, r.length - 1 - i); let x = 0, z = 0; for (let k = -w; k <= w; k++) { x += r[i + k].x; z += r[i + k].z; } return { x: x / (2 * w + 1), z: z / (2 * w + 1) }; });
  const ac = [0]; for (let i = 1; i < r.length; i++) ac.push(ac[i - 1] + Math.hypot(r[i].x - r[i - 1].x, r[i].z - r[i - 1].z)); return { p: r, ac, L: ac[ac.length - 1] };
}
function noTrilho(t, s) {
  const { p, ac, L } = t, n = p.length; if (n < 2 || L < .01) return { ...p[0], dx: 0, dz: 1 };
  let a = 0, b = n - 1; const q = lim(s, 0, L); while (b - a > 1) { const m = (a + b) >> 1; if (ac[m] <= q) a = m; else b = m; }
  const u = (s < 0 || s > L ? s - (s < 0 ? 0 : ac[a]) : q - ac[a]) / (ac[b] - ac[a] || 1), i0 = Math.max(0, a - 2), i1 = Math.min(n - 1, b + 2), l = Math.hypot(p[i1].x - p[i0].x, p[i1].z - p[i0].z) || 1;
  return { x: p[a].x + (p[b].x - p[a].x) * u, z: p[a].z + (p[b].z - p[a].z) * u, dx: (p[i1].x - p[i0].x) / l, dz: (p[i1].z - p[i0].z) / l };
}
const prog = (u, k) => u <= 0 ? 0 : u >= 1 ? 1 : u < k ? u * u / (2 * k * (1 - k)) : u > 1 - k ? 1 - (1 - u) ** 2 / (2 * k * (1 - k)) : (u - k / 2) / (1 - k);

/* ---------- a cerimônia ---------- */
export function montarCerimonia(cena) {
  const grupo = new THREE.Group(); grupo.visible = false; cena.add(grupo); let gente = null, plateia = null;
  const PET = 500, petalas = new THREE.InstancedMesh(new THREE.CircleGeometry(.03, 6).scale(1, .72, 1), new THREE.MeshStandardMaterial({ color: '#ffffff', side: THREE.DoubleSide, roughness: .9 }), PET); petalas.frustumCulled = false; grupo.add(petalas);
  { const c = new THREE.Color(), l = ['#fbf6ea', '#f6efdf', '#f8f1e2']; for (let i = 0; i < PET; i++) petalas.setColorAt(i, c.set(l[i % l.length])); }
  let R = null; // roteiro pronto
  const est = {}; // ângulos suavizados
  const C = { grupo, t: 0, tocando: false, vel: 1, get pronto() { return !!R; }, get total() { return R?.total || 1; }, get etapas() { return R?.etapas || []; }, get vao() { return R?.vao; }, get altar() { return R?.A; }, get semMesa() { return R?.semMesa; } };

  C.construir = (itens, meu) => {
    if (!gente) { gente = Object.fromEntries(ELENCO.map(n => [n, pessoa(n)])); for (const p of Object.values(gente)) grupo.add(p.g); }
    const lugares = assentos(itens); if (!plateia || plateia.max < lugares.length) { if (plateia) grupo.remove(plateia.g); plateia = convidados(lugares.length + 24); plateia.max = lugares.length + 24; grupo.add(plateia.g); }
    const mesa = itens.find(i => i.k === 'mesaaltar'), arco = itens.find(i => i.k === 'altar'), A = mesa || arco || { x: -FORA.x * 4, z: -FORA.z * 4, r: Math.atan2(FORA.x, FORA.z) }, r = A.r, avanca = mesa || !arco ? 0 : .5;
    const loc = (a, b) => ({ x: A.x + a * Math.cos(r) + (b + avanca) * Math.sin(r), z: A.z - a * Math.sin(r) + (b + avanca) * Math.cos(r) });
    const solidos = itens.filter(i => !TIPOS[i.k].plano && i.k !== 'altar').map(solido), f = mapa(solidos), frente = loc(0, 1.35);
    // corredor: a passarela, se houver; senão, o melhor caminho livre
    const tap = itens.find(i => /^passarela/.test(i.k)) || itens.find(i => i.k === 'tapete'), fio = []; let vao = null;
    if (tap) {
      const m = TIPOS[tap.k].d / 2, pontas = [1, -1].map(s => ({ x: tap.x + Math.sin(tap.r) * m * s, z: tap.z + Math.cos(tap.r) * m * s })).sort((a, b) => Math.hypot(b.x - A.x, b.z - A.z) - Math.hypot(a.x - A.x, a.z - A.z)), ini = pontas[0];
      fio.push(...rota(f, CHEGADA, ini)); const l = Math.hypot(frente.x - ini.x, frente.z - ini.z), d = { x: (frente.x - ini.x) / l, z: (frente.z - ini.z) / l }, puxa = []; vao = 9;
      for (let s = 0; s < l; s += .1) { // vão livre de cada lado, metro a metro; o grupo se desloca o mínimo para caber
        const [a, b] = [1, -1].map(k => { for (let q = 0; q < 1.6; q += .05) { const x = ini.x + d.x * s - d.z * q * k, z = ini.z + d.z * s + d.x * q * k; if (FIXA[cel({ x, z })] < .02 || solidos.some(o => ate(o, x, z) <= 0)) return q; } return 1.6; });
        if (s > .4 && s < l - 1) vao = Math.min(vao, a + b); puxa.push(s > l - .8 ? 0 : a + b < VAO_TRES ? (a - b) / 2 : lim(0, VAO_TRES / 2 - b, a - VAO_TRES / 2));
      }
      puxa.forEach((_, i) => { if (!i) return; let m = 0, n = 0; for (let k = Math.max(0, i - 7); k <= Math.min(puxa.length - 1, i + 7); k++) { m += puxa[k]; n++; } m /= n; fio.push({ x: ini.x + d.x * i * .1 - d.z * m, z: ini.z + d.z * i * .1 + d.x * m }); }); fio.push(frente);
    } else fio.push(...rota(f, CHEGADA, frente));
    const ent = trilho(fio), sai = trilho([...fio].reverse()), lado3 = vao === null || vao >= 1.38;

    const T = Object.fromEntries(ELENCO.map(n => [n, []])), olhares = Object.fromEntries(ELENCO.map(n => [n, []])), senta = {}, etapas = [], focos = [], levanta = [];
    const em = (n, t) => { let s = null; for (const k of T[n]) if (k.a <= t) s = k; if (!s) return null; const u = s.b > s.a ? (t - s.a) / (s.b - s.a) : 1; if (!s.tr) return { ...s.p, dist: 0, anda: 0, fim: s.some && u >= 1 }; const S = prog(u, s.k) * s.tr.L, q = noTrilho(s.tr, S - s.tras); return { x: q.x - q.dz * s.lat, z: q.z + q.dx * s.lat, rumo: Math.atan2(q.dx, q.dz), dist: S, anda: u < 1 ? Math.min(1, u * (s.b - s.a) / .5, (1 - u) * (s.b - s.a) / .5) : 0, movendo: u < 1, fim: s.some && u >= 1 }; };
    const anda = (n, t, tr, v, o = {}) => { const d = tr.L / v, b = t + d; T[n].push({ a: t, b, tr, lat: 0, tras: 0, k: Math.min(.25, .9 / d), ...o }); return b; };
    const vai = (n, t, p, rumo, v = .8, desvia = false) => { const q = em(n, t), c = Math.hypot(q.x - p.x, q.z - p.z) < 1.1 && !desvia ? [q, p] : rota(f, q, p), b = anda(n, t, trilho(c, 3), v); if (rumo !== undefined) olhares[n].push({ t: b - .4, r: rumo }); return b; };
    const etapa = (nome, t, alvo) => { etapas.push({ nome, t }); focos.push({ t, alvo }); };
    // os quatro lugares mais perto do altar ficam para os pais (menos a cadeira de quem está assistindo)
    const lx = s => (s.x - A.x) * Math.cos(r) - (s.z - A.z) * Math.sin(r), pais = lugares.filter(s => s.id !== meu).sort((a, b) => Math.hypot(a.x - A.x, a.z - A.z) - Math.hypot(b.x - A.x, b.z - A.z)).slice(0, 4).sort((a, b) => lx(b) - lx(a));
    const sentar = (n, t, s) => { if (!s) return vai(n, t, livre(f, loc(n.endsWith('N') ? 1.6 : -1.6, .9)), r); const b = vai(n, t, s, undefined, .8, true), q = em(n, b); T[n].push({ a: b, b: b + 1.1, tr: trilho([q, { x: s.x + Math.sin(s.r) * .1, z: s.z + Math.cos(s.r) * .1 }], 0), lat: 0, tras: 0, k: .25 }); senta[n] = { t: b + 1.1, s }; return b + 2; };
    const trio = (t, [c, pai, mae], v) => { // os pais ao lado; se o corredor é estreito, logo atrás
      const o = lado3 ? [{ lat: -.52 }, { lat: .52 }] : [{ lat: -.26, tras: c === 'noiva' ? 1.15 : .75 }, { lat: .26, tras: c === 'noiva' ? 1.15 : .75 }];
      anda(pai, t, ent, v, o[0]); anda(mae, t, ent, v, o[1]); return anda(c, t, ent, v);
    };
    const paraAltar = r + Math.PI, posN = loc(.4, .82), posB = loc(-.4, .82), atras = loc(0, -.46), pv = mapa(solidos.filter(o => Math.hypot(o.x - A.x, o.z - A.z) > .01)), pPastor = pv[cel(atras)] > .1 ? atras : livre(f, loc(.85, .1));
    T.pastor.push({ a: -1, b: -1, p: pPastor }); olhares.pastor.push({ t: -1, r });

    let t = 0, b; etapa('Convidados à espera', 0, 'altar'); t = 4;
    etapa('Noivo com os pais', t, 'noivo'); b = trio(t, ['noivo', 'paiN', 'maeN'], .75); vai('noivo', b + .8, posN, r); focos.push({ t: b + 2.5, alvo: 'altar' }); t = Math.max(sentar('paiN', b + .8, pais[0]), sentar('maeN', b + 1.4, pais[1])) - 2;
    etapa('Menina das pétalas', t, 'menina'); const tMen = t; b = anda('menina', t, ent, .68); const bMen = b; b = vai('menina', b + .3, livre(f, loc(-1.25, .75), .25), r); t = b + .5;
    etapa('Noiva com os pais', t, 'noiva'); levanta.push([t - .5, 0]); b = trio(t, ['noiva', 'paiB', 'maeB'], .5); olhares.noivo.push({ t: b + .5, r: r - Math.PI / 2 });
    vai('noiva', b + 1.6, posB, r + Math.PI / 2, .5); focos.push({ t: b + 4, alvo: 'altar' }); const s1 = sentar('paiB', b + 1.6, pais[3]), s2 = sentar('maeB', b + 2.2, pais[2]); levanta[0][1] = Math.max(s1, s2) - 2; t = Math.max(s1, s2);
    etapa('Noivos e pastor no altar', t, 'altar'); olhares.noivo.push({ t: t + .5, r: paraAltar - .2 }); olhares.noiva.push({ t: t + .5, r: paraAltar + .2 }); t += 16;
    etapa('Entrada das alianças', t, 'menino'); olhares.noivo.push({ t: t + 1, r: r + .25 }); olhares.noiva.push({ t: t + 1, r: r - .25 }); b = anda('menino', t, ent, .7); focos.push({ t: b, alvo: 'altar' }); olhares.menino.push({ t: b, r: paraAltar }); b = vai('menino', b + 3.5, livre(f, loc(1.25, .75), .25), r); t = b;
    etapa('Troca de alianças e votos', t, 'altar'); olhares.noivo.push({ t, r: r - Math.PI / 2 }); olhares.noiva.push({ t, r: r + Math.PI / 2 }); t += 11;
    etapa('Beijo', t, 'altar'); vai('noivo', t, loc(.17, .82), undefined, .25); vai('noiva', t, loc(-.17, .82), undefined, .25); levanta.push([t + 2.5, 1e9]); t += 6;
    etapa('Saída dos noivos', t, 'noiva'); vai('noivo', t, loc(.3, 1.35), r); vai('noiva', t, loc(-.3, 1.35), r); t += 2; const tSai = t; anda('noivo', t, sai, .72, { lat: -.29, some: 1 }); b = anda('noiva', t, sai, .72, { lat: .29, some: 1 }); t = b + 1;

    // pétalas: as da menina caem no corredor; as da saída são jogadas sobre os noivos
    let sem = 5; const al = () => (sem = sem * 16807 % 2147483647) / 2147483647, pet = [], dentroDeck = ent.p.findIndex(noDeck), s0 = ent.ac[Math.max(0, dentroDeck)] + .3;
    for (let i = 0; i < PET; i++) { const joga = i % 7 > 3, tr = joga ? sai : ent, s = joga ? al() ** 1.3 * sai.L * .6 + .3 : s0 + al() * (ent.L - s0), q = noTrilho(tr, s), l = (al() - .5) * (joga ? 1.5 : .95), v = joga ? .72 : .68, t0 = (joga ? tSai : tMen) + s / v + .5 - (joga ? .9 : 0); pet.push({ x: q.x - q.dz * l, z: q.z + q.dx * l, y: joga ? 2 + al() * .35 : .72, t: Math.min(t0, joga ? 1e9 : bMen), vy: joga ? .95 + al() * .5 : .9, g: al() * 6.28, w: al() * 5 }); }
    const reservadas = new Set(Object.values(senta).map(s => s.s.id));
    const pub = lugares.filter(s => !reservadas.has(s.id)).map((s, i) => { const h = Math.sin(s.x * 91.7 + s.z * 47.3) * 9999, a = h - Math.floor(h); return { ...s, tipo: (i * 5 + Math.floor(i / 8) * 3) % TIPOS_CONV, e: .94 + a * .1, atraso: a * .9, corpo: s.r, tronco: s.r, cabeca: s.r, senta: 1 }; });
    R = { A, r, em, olhares, senta, etapas, focos, levanta, total: t, pet, pub, vao, semMesa: !mesa && !arco, centro: loc(0, .82), lado3 }; for (const k in est) delete est[k]; C.t = lim(C.t, 0, t);
  };
  // 0 = sentados, 1 = em pé
  C.emPe = (t = C.t, atraso = 0) => { let v = 0; for (const [a, b] of R?.levanta || []) v = Math.max(v, suave((t - a - atraso) / 1.3) * (1 - suave((t - b - atraso) / 1.3))); return v; };
  C.etapa = () => { let i = 0; R.etapas.forEach((e, k) => { if (e.t <= C.t + .01) i = k; }); return i; };
  C.foco = v => { let a = 'altar'; for (const k of R.focos) if (k.t <= C.t) a = k.alvo; const p = a !== 'altar' && R.em(a, C.t); return p && !p.fim ? v.set(p.x, gente[a].crianca ? .95 : 1.4, p.z) : v.set(R.centro.x, 1.35, R.centro.z); };
  const F = new THREE.Vector3(), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), P = new THREE.Vector3(), U = new THREE.Vector3(1, 1, 1), ZERO = new THREE.Vector3(0, 0, 0);
  C.quadro = (dt, { meu, mostra, levantam, salto }) => {
    const t = C.t, k = v => salto ? 1 : 1 - Math.exp(-dt * v * Math.max(1, C.vel * .7)), pe = levantam ? 1 : 0; C.foco(F);
    for (const [n, g] of Object.entries(gente)) {
      const p = R.em(n, t); g.g.visible = !!p && !p.fim; if (!g.g.visible) { delete est[n]; continue; }
      const s = R.senta[n], sentou = s && t >= s.t, q = sentou ? 1 - Math.max(C.emPe(t, .2) * pe, 1 - suave((t - s.t) / .9)) : 0; let alvo = sentou ? s.s.r : p.rumo ?? 0; if (!p.movendo && !sentou) { for (const o of R.olhares[n]) if (o.t <= t) alvo = o.r; }
      const e = est[n] ||= { r: alvo, c: 0 }; e.r += volta(alvo - e.r) * k(p.movendo ? 9 : 4); const vista = lim(volta(Math.atan2(F.x - p.x, F.z - p.z) - e.r), -1.15, 1.15), perto = Math.hypot(F.x - p.x, F.z - p.z) < 1; e.c += ((p.movendo || perto ? 0 : vista) - e.c) * k(3);
      const w = sentou ? s.s : p, ad = sentou ? .1 * (1 - q) : 0; g.g.position.set(w.x + Math.sin(e.r) * ad, noDeck(p) || sentou ? 0 : -.11, w.z + Math.cos(e.r) * ad); g.g.rotation.y = e.r; g.pose(p.dist, sentou ? 0 : p.anda, q, e.c);
    }
    plateia.g.visible = mostra; if (mostra) {
      const l = R.pub.filter(c => c.id !== meu); for (const c of l) {
        c.senta = 1 - C.emPe(t, c.atraso) * pe; const rel = volta(Math.atan2(F.x - c.x, F.z - c.z) - c.r), corpo = lim(rel, -2.3, 2.3) * (1 - c.senta), tr = corpo + lim((rel - corpo) * .5, -.7, .7), cb = tr + lim(rel - tr, -1.15, 1.15), v = k(2.2 + c.atraso * 2);
        c.corpo += (c.r + corpo - c.corpo) * v; c.tronco += (c.r + tr - c.tronco) * v; c.cabeca += (c.r + cb - c.cabeca) * v;
      } plateia.desenha(l);
    }
    R.pet.forEach((p, i) => { const d = t - p.t; if (d < 0) return petalas.setMatrixAt(i, M.makeScale(0, 0, 0)); const h = noDeck(p) ? .016 : -.1, y = Math.max(h, p.y - d * p.vy), cai = y > h; E.set(cai ? d * p.w - 1.57 : -1.57 + Math.sin(p.g) * .15, 0, p.g); M.compose(P.set(p.x + (cai ? Math.sin(d * 5 + p.g) * .05 : 0), y, p.z), Q.setFromEuler(E), U); petalas.setMatrixAt(i, M); }); petalas.instanceMatrix.needsUpdate = true;
  };
  C.teste = () => ({ R, em: n => R.em(n, C.t) });
  return C;
}
export { OLHOS };
