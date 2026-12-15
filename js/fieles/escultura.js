// Escultura por campos de distancia: las figuritas de los trofeos (jugadores, victorias, motos) se modelan
// como un cuerpo continuo y liso, igual que una pieza fundida, en vez de cilindros sueltos. Cada pieza
// es una lista de primitivas (cápsulas cónicas, elipsoides, cajas redondeadas, toros) que se funden con
// una unión suave; la superficie se extrae con "surface nets" y las normales salen del propio campo.
import * as THREE from 'three';

const smin = (a, b, k) => {
  if (k <= 0) return Math.min(a, b);
  const h = Math.max(k - Math.abs(a - b), 0) / k;
  return Math.min(a, b) - h * h * k * 0.25;
};

function matriz(e) {
  if (!e) return null;
  const m = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(e[0] || 0, e[1] || 0, e[2] || 0, 'XYZ')).invert();
  const el = m.elements;
  return [el[0], el[4], el[8], el[1], el[5], el[9], el[2], el[6], el[10]];
}

// Prepara cada primitiva: centro, rotación inversa y caja para descartarla rápido cuando el punto está lejos
function preparar(p) {
  const q = { ...p, R: matriz(p.e) };
  if (p.t === 'cap') {
    q.ax = p.a[0]; q.ay = p.a[1]; q.az = p.a[2];
    q.bx = p.b[0] - p.a[0]; q.by = p.b[1] - p.a[1]; q.bz = p.b[2] - p.a[2];
    q.l2 = q.bx * q.bx + q.by * q.by + q.bz * q.bz;
    q.r1 = p.ra; q.r2 = p.rb ?? p.ra;
    q.rr = q.r1 - q.r2; q.a2 = q.l2 - q.rr * q.rr; q.il2 = 1 / q.l2;
    const r = Math.max(q.r1, q.r2);
    q.min = [Math.min(p.a[0], p.b[0]) - r, Math.min(p.a[1], p.b[1]) - r, Math.min(p.a[2], p.b[2]) - r];
    q.max = [Math.max(p.a[0], p.b[0]) + r, Math.max(p.a[1], p.b[1]) + r, Math.max(p.a[2], p.b[2]) + r];
  } else {
    const ext = p.t === 'eli' ? Math.max(...p.r) : p.t === 'caja' ? Math.hypot(...p.s) : p.t === 'toro' ? p.R + p.r : p.t === 'cil' ? Math.hypot(p.r, p.h) : 1;
    q.min = p.c.map((v) => v - ext);
    q.max = p.c.map((v) => v + ext);
  }
  return q;
}

function dist(q, x, y, z) {
  if (q.t === 'cap') {
    // cono redondeado entre dos puntos (Inigo Quilez)
    const px = x - q.ax, py = y - q.ay, pz = z - q.az;
    const yy = px * q.bx + py * q.by + pz * q.bz;
    const zz = yy - q.l2;
    const wx = px * q.l2 - q.bx * yy, wy = py * q.l2 - q.by * yy, wz = pz * q.l2 - q.bz * yy;
    const x2 = wx * wx + wy * wy + wz * wz;
    const y2 = yy * yy * q.l2, z2 = zz * zz * q.l2;
    const k = Math.sign(q.rr) * q.rr * q.rr * x2;
    if (Math.sign(zz) * q.a2 * z2 > k) return Math.sqrt(x2 + z2) * q.il2 - q.r2;
    if (Math.sign(yy) * q.a2 * y2 < k) return Math.sqrt(x2 + y2) * q.il2 - q.r1;
    return (Math.sqrt(x2 * q.a2 * q.il2) + yy * q.rr) * q.il2 - q.r1;
  }
  let px = x - q.c[0], py = y - q.c[1], pz = z - q.c[2];
  if (q.R) {
    const R = q.R;
    const nx = R[0] * px + R[1] * py + R[2] * pz, ny = R[3] * px + R[4] * py + R[5] * pz, nz = R[6] * px + R[7] * py + R[8] * pz;
    px = nx; py = ny; pz = nz;
  }
  if (q.t === 'eli') {
    const [rx, ry, rz] = q.r;
    const k0 = Math.hypot(px / rx, py / ry, pz / rz);
    const k1 = Math.hypot(px / (rx * rx), py / (ry * ry), pz / (rz * rz));
    return k1 > 1e-9 ? (k0 * (k0 - 1)) / k1 : -Math.min(rx, ry, rz);
  }
  if (q.t === 'caja') {
    const rr = q.rr || 0;
    const qx = Math.abs(px) - q.s[0] + rr, qy = Math.abs(py) - q.s[1] + rr, qz = Math.abs(pz) - q.s[2] + rr;
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0), Math.max(qz, 0)) + Math.min(Math.max(qx, qy, qz), 0) - rr;
  }
  if (q.t === 'toro') {
    // en el plano XY (mira hacia +z), como una rueda o un aro de raqueta
    const a = Math.hypot(px, py) - q.R;
    return Math.hypot(a, pz) - q.r;
  }
  if (q.t === 'cil') {
    // cilindro de eje Y, radio r, medio alto h
    const dx = Math.hypot(px, pz) - q.r, dy = Math.abs(py) - q.h;
    return Math.min(Math.max(dx, dy), 0) + Math.hypot(Math.max(dx, 0), Math.max(dy, 0));
  }
  return 1e9;
}

function campo(prims, suave) {
  const qs = prims.map(preparar);
  return (x, y, z) => {
    let d = 1e9;
    for (const q of qs) {
      if (!q.resta) {
        // lejos de la caja: cota rápida sin evaluar
        const ox = Math.max(q.min[0] - x, 0, x - q.max[0]), oy = Math.max(q.min[1] - y, 0, y - q.max[1]), oz = Math.max(q.min[2] - z, 0, z - q.max[2]);
        const cota = Math.hypot(ox, oy, oz);
        if (cota > d + (q.k ?? suave)) continue;
        d = smin(d, dist(q, x, y, z), q.k ?? suave);
      }
    }
    for (const q of qs) if (q.resta) d = Math.max(d, -dist(q, x, y, z));
    return d;
  };
}

// Superficie del campo (surface nets) en una rejilla de lado `celda`
const cacheEsculturas = new Map();
export function esculpir(prims, opc = {}) {
  const clave = JSON.stringify([prims, opc]);
  let g = cacheEsculturas.get(clave);
  if (!g) { g = esculpirSinCache(prims, opc); g.userData.compartida = true; cacheEsculturas.set(clave, g); }
  return g;
}
function esculpirSinCache(prims, { celda = 0.006, suave = 0.012 } = {}) {
  const f = campo(prims, suave);
  const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
  for (const p of prims.map(preparar)) if (!p.resta) for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], p.min[k]); hi[k] = Math.max(hi[k], p.max[k]); }
  for (let k = 0; k < 3; k++) { lo[k] -= celda * 2; hi[k] += celda * 2; }
  const nx = Math.ceil((hi[0] - lo[0]) / celda) + 1, ny = Math.ceil((hi[1] - lo[1]) / celda) + 1, nz = Math.ceil((hi[2] - lo[2]) / celda) + 1;
  const val = new Float32Array(nx * ny * nz);
  const id = (i, j, k) => i + nx * (j + ny * k);
  // banda estrecha: primero una rejilla gruesa (paso 4); solo se calcula fino cerca de la superficie
  const P = 4, gx = Math.ceil(nx / P) + 1, gy = Math.ceil(ny / P) + 1, gz = Math.ceil(nz / P) + 1;
  const grueso = new Float32Array(gx * gy * gz);
  const gid = (i, j, k) => i + gx * (j + gy * k);
  for (let k = 0; k < gz; k++) for (let j = 0; j < gy; j++) for (let i = 0; i < gx; i++)
    grueso[gid(i, j, k)] = f(lo[0] + i * P * celda, lo[1] + j * P * celda, lo[2] + k * P * celda);
  const banda = celda * P * 1.9;
  for (let k = 0; k < nz; k++) {
    const ck = Math.min(gz - 1, Math.round(k / P));
    for (let j = 0; j < ny; j++) {
      const cj = Math.min(gy - 1, Math.round(j / P));
      for (let i = 0; i < nx; i++) {
        const ci = Math.min(gx - 1, Math.round(i / P));
        const dg = grueso[gid(ci, cj, ck)];
        val[id(i, j, k)] = Math.abs(dg) > banda ? dg : f(lo[0] + i * celda, lo[1] + j * celda, lo[2] + k * celda);
      }
    }
  }

  const vert = new Int32Array(nx * ny * nz).fill(-1);
  const pos = [], nor = [], idx = [];
  const esquinas = [[0, 0, 0], [1, 0, 0], [0, 1, 0], [1, 1, 0], [0, 0, 1], [1, 0, 1], [0, 1, 1], [1, 1, 1]];
  const aristas = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
  const e = celda * 0.5;
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    const v = esquinas.map(([a, b, c]) => val[id(i + a, j + b, k + c)]);
    let dentro = 0;
    for (const x of v) if (x < 0) dentro++;
    if (dentro === 0 || dentro === 8) continue;
    let sx = 0, sy = 0, sz = 0, n = 0;
    for (const [a, b] of aristas) {
      if ((v[a] < 0) === (v[b] < 0)) continue;
      const t = v[a] / (v[a] - v[b]);
      const A = esquinas[a], B = esquinas[b];
      sx += A[0] + (B[0] - A[0]) * t; sy += A[1] + (B[1] - A[1]) * t; sz += A[2] + (B[2] - A[2]) * t; n++;
    }
    const x = lo[0] + (i + sx / n) * celda, y = lo[1] + (j + sy / n) * celda, z = lo[2] + (k + sz / n) * celda;
    vert[id(i, j, k)] = pos.length / 3;
    pos.push(x, y, z);
  }
  // una cara por cada arista de la rejilla que cruza la superficie
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const v0 = val[id(i, j, k)] < 0;
    const quad = (a, b, c, d, invertir) => {
      if (a < 0 || b < 0 || c < 0 || d < 0) return;
      if (invertir) idx.push(a, c, b, a, d, c); else idx.push(a, b, c, a, c, d);
    };
    if (v0 !== (val[id(i + 1, j, k)] < 0))
      quad(vert[id(i, j - 1, k - 1)], vert[id(i, j, k - 1)], vert[id(i, j, k)], vert[id(i, j - 1, k)], !v0);
    if (v0 !== (val[id(i, j + 1, k)] < 0))
      quad(vert[id(i - 1, j, k - 1)], vert[id(i - 1, j, k)], vert[id(i, j, k)], vert[id(i, j, k - 1)], !v0);
    if (v0 !== (val[id(i, j, k + 1)] < 0))
      quad(vert[id(i - 1, j - 1, k)], vert[id(i, j - 1, k)], vert[id(i, j, k)], vert[id(i - 1, j, k)], !v0);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  void nor; void e;
  return g;
}

/* ---------- Atajos para describir figuras ---------- */
export const cap = (a, b, ra, rb = ra, extra = {}) => ({ t: 'cap', a, b, ra, rb, ...extra });
export const eli = (c, r, e, extra = {}) => ({ t: 'eli', c, r, e, ...extra });
export const caja = (c, s, rr = 0, e, extra = {}) => ({ t: 'caja', c, s, rr, e, ...extra });
export const toro = (c, R, r, e, extra = {}) => ({ t: 'toro', c, R, r, e, ...extra });
export const cil = (c, r, h, e, extra = {}) => ({ t: 'cil', c, r, h, e, ...extra });

// Cuerpo humano a partir de articulaciones (en metros de figura: ~0.6 de alto). `j` trae los puntos clave;
// `cfg` ajusta grosores (mujer, musculoso) y ropa (falda, short).
export function cuerpo(j, cfg = {}) {
  const g = cfg.grosor ?? 1;
  const mus = cfg.musculo ?? 1;
  const P = [];
  const media = (a, b, t = 0.5) => a.map((v, k) => v + (b[k] - v) * t);
  // tronco: pelvis, abdomen y pecho fundidos
  const pecho = j.pecho, pelvis = j.pelvis;
  const hombroI = j.hombroI, hombroD = j.hombroD;
  P.push(eli(pelvis, [0.05 * g, 0.042, 0.036 * g], j.rotPelvis));
  P.push(cap(pelvis, pecho, 0.04 * g, 0.046 * g * mus));
  P.push(eli(media(pecho, j.cuello, 0.15), [0.06 * g * mus, 0.045, 0.036 * g * mus], j.rotPecho));
  P.push(cap(hombroI, hombroD, 0.028 * g * mus, 0.028 * g * mus));
  // cuello y cabeza
  P.push(cap(j.cuello, j.cabeza, 0.018 * g, 0.016 * g));
  P.push(eli(j.cabeza, [0.03, 0.036, 0.033], j.rotCabeza, { k: 0.008 }));
  if (cfg.pelo === 'cola') P.push(cap(media(j.cabeza, j.nuca || j.cabeza, 1), j.cola || [j.cabeza[0], j.cabeza[1] - 0.05, j.cabeza[2] - 0.04], 0.014, 0.008, { k: 0.01 }));
  // brazos
  for (const s of ['I', 'D']) {
    const h = s === 'I' ? hombroI : hombroD;
    P.push(cap(h, j['codo' + s], 0.021 * g * mus, 0.016 * g * mus));
    P.push(cap(j['codo' + s], j['mano' + s], 0.016 * g * mus, 0.011 * g));
    P.push(eli(j['mano' + s], [0.013, 0.016, 0.011], null, { k: 0.008 }));
    // piernas
    const c = j['cadera' + s];
    P.push(cap(c, j['rodilla' + s], 0.032 * g * mus, 0.022 * g));
    P.push(cap(j['rodilla' + s], j['tobillo' + s], 0.021 * g, 0.013 * g));
    // pie: hacia donde apunta la punta
    const pt = j['punta' + s] || [j['tobillo' + s][0], j['tobillo' + s][1] - 0.012, j['tobillo' + s][2] + 0.05];
    P.push(cap(j['tobillo' + s], pt, 0.014, 0.012, { k: 0.008 }));
  }
  if (cfg.short) for (const s of ['I', 'D']) P.push(cap(j['cadera' + s], media(j['cadera' + s], j['rodilla' + s], 0.55), 0.04 * g, 0.033 * g, { k: 0.01 }));
  if (cfg.falda) {
    const ci = j.caderaI, cd = j.caderaD;
    const centro = media(ci, cd);
    P.push(cap([centro[0], centro[1] + 0.02, centro[2]], [centro[0], centro[1] - 0.06, centro[2]], 0.05 * g, 0.075 * g, { k: 0.01 }));
  }
  return P;
}
