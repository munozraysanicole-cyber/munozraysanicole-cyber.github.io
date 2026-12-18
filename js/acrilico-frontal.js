// Reconocimientos en acrílico modelados DE FRENTE a partir de la foto enderezada (calcos-rect.js).
//  - La pieza entra en la ranura de su base y queda centrada en ella.
//  - Talla de gema: cara plana, bisel facetado y triángulos de corte en cada esquina del polígono.
//  - Incrustaciones y estrellas de color dentro de la MISMA pieza; aletas pegadas por detrás.
//  - El texto se ESCRIBE sobre la cara con tipografías reales (textos-acrilico.js); de la foto solo se
//    toman los logos, recortados a todo color.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';
import polygonClipping from 'polygon-clipping';
import { COLORES } from './config.js';
import { M, materialCanto, tweenColor, colorHex } from './materiales.js';
import { crearGrabado } from './grabado3d.js';
import { muestrear, encoger } from './acrilico.js';
import { CALCOS_RECT } from './calcos-rect.js';
import { CALCOS_CDR } from './calcos-cdr.js';
import { TEXTOS } from './textos-acrilico.js';
import { PANELES_R4 as R4, geometriaR4 } from './biseles-r4.js';
// tools/revision-acrilicos.html?antes también desactiva R4 para comparar con el original
const PANELES_R4 = globalThis.GT_SIN_AJUSTES_BISEL ? {} : R4;
import { BISELES } from './biseles-fichas.js';
import { AJUSTES_BISEL as AJUSTES, PROPUESTAS_BISEL } from './biseles-ajustes.js';
// tools/revision-acrilicos.html: ?antes desactiva las correcciones y ?propuesta activa las pendientes de aprobación
const AJUSTES_BISEL = globalThis.GT_SIN_AJUSTES_BISEL ? {} : globalThis.GT_PROPUESTAS_BISEL ? { ...AJUSTES, ...PROPUESTAS_BISEL } : AJUSTES;
import { ENDEREZAR, estiramiento } from './enderezar-params.js';
import { fuentesGrabado } from './fuentes.js';

const U = 25;          // cuadrícula por unidad 3D
const HUNDIDO = 1.4;   // cuánto entra la pieza en la base (cuadrícula)

// silueta exacta y cara plana de los archivos del taller (CorelDRAW), cuando la pieza está ahí
// Lo que el taller dibuja reemplaza lo calcado de la foto: colores dentro de la pieza, líneas pulidas y aletas.
for (const [s, c] of Object.entries(CALCOS_CDR)) {
  const k = CALCOS_RECT[s];
  if (!k) continue;
  if (c.ext) k.cdr = c;
  if (c.incrustaciones) { k.incrustaciones = c.incrustaciones; k.estrellas = []; }
  if (c.marcas) { k.marcas = c.marcas; k.estrellaPuntas = null; }
  if (c.aletas) { k.aletas = c.aletas; k.aletasSeparacion = (c.separacion || 0) * c.escala; }
  if (c.zonas) k.aletas = [];
  if (c.hundidos) k.ranuras = [];
}

// biselado regular de las fichas técnicas (tools/modelado/biseles_acrilico.py): la cara plana es el contorno desplazado el
// ancho del bisel, igual en todas las aristas. Sin archivo del taller, la ficha trae además el contorno completo.
for (const [s, b] of Object.entries(BISELES)) {
  const k = CALCOS_RECT[s];
  if (!k) continue;
  if (b.ext && b.mantenerTaller && k.cdr) {
    k.cdr = { ...k.cdr, ext: b.ext, cara: b.cara, minimo: 0.08 };   // contorno de la ficha, el resto del taller (base, escala)
  } else if (b.ext) {
    k.cdr = { ext: b.ext, cara: b.cara, escala: b.escala, minimo: 0.12 };
    k.estrellas = []; k.estrellaPuntas = null;
    if (b.marcas) k.marcas = b.marcas;
  } else if (k.cdr) {
    k.cdr = { ...k.cdr, cara: b.cara, minimo: 0.12 };
  }
  if (b.hondura) k.cdr.hondura = b.hondura;
  if (b.pendiente) { k.cdr.pendiente = b.pendiente; k.cdr.hondura = 0.75; }
  k.biselCristal = true;
}

// Acotar R4 a los nueve slugs, después de combinar los calcos generados.
for (const [slug, panel] of Object.entries(PANELES_R4)) {
  const k = CALCOS_RECT[slug];
  if (!k) continue;
  k.cdr = { ...k.cdr, ext: panel.ext, cara: panel.cara, soloFrente: true };
  if (panel.oro) k.incrustaciones = [{p: panel.oro, tinte: 'color'}];
}

// correcciones por modelo (biseles-ajustes.js): el frente único pasa a la ruta del taller que lo lee
for (const [s, aj] of Object.entries(AJUSTES_BISEL)) {
  const k = CALCOS_RECT[s];
  if (k?.cdr && aj.soloFrente !== undefined) k.cdr = { ...k.cdr, soloFrente: aj.soloFrente };
}

export const tieneFrontal = (slug) => Boolean(CALCOS_RECT[slug]);

/* ---------- Geometría 2D ---------- */
const area = (p) => { let s = 0; for (let i = 0; i < p.length; i++) { const [a, b] = p[i], [c, d] = p[(i + 1) % p.length]; s += a * d - c * b; } return s / 2; };
const cerrar = (p) => [...p, p[0]];
const mayor = (mp) => { let m = null, a = 0; for (const pol of mp) { const x = Math.abs(area(pol[0])); if (x > a) { a = x; m = pol[0]; } } return m ? m.slice(0, -1) : []; };
const union = (a, b) => mayor(polygonClipping.union([cerrar(a)], [cerrar(b)]));
const interseccion = (a, b) => mayor(polygonClipping.intersection([cerrar(a)], [cerrar(b)]));
function estrella(cx, cy, R, rot = 0, rr = 0.45) {
  const p = [];
  for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + rot + (k * Math.PI) / 5; const r = k % 2 ? R * rr : R; p.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); }
  return p;
}
// estrella irregular a partir de sus 5 puntas
function estrellaPuntas({ c, puntas, rr = 0.42 }) {
  const p = [];
  const ang = (q) => Math.atan2(q[1] - c[1], q[0] - c[0]);
  const ord = [...puntas].sort((a, b) => ang(a) - ang(b));
  for (let k = 0; k < 5; k++) {
    const a = ord[k], b = ord[(k + 1) % 5];
    p.push(a);
    let a1 = ang(a), a2 = ang(b); if (a2 < a1) a2 += Math.PI * 2;
    const am = (a1 + a2) / 2, R = (Math.hypot(a[0] - c[0], a[1] - c[1]) + Math.hypot(b[0] - c[0], b[1] - c[1])) / 2;
    p.push([c[0] + Math.cos(am) * R * rr, c[1] + Math.sin(am) * R * rr]);
  }
  return p;
}
function circulo(cx, cy, r, n = 160) { const p = []; for (let k = 0; k < n; k++) { const a = (k / n) * Math.PI * 2; p.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); } return p; }
const rect = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
function limpiar(p) {
  const out = [];
  for (const q of p) { const u = out[out.length - 1]; if (!u || Math.hypot(q[0] - u[0], q[1] - u[1]) > 0.05) out.push(q); }
  if (out.length > 2 && Math.hypot(out[0][0] - out[out.length - 1][0], out[0][1] - out[out.length - 1][1]) < 0.05) out.pop();
  return out;
}
// mitad derecha + su reflejo
function desdeMedio(eje, medio) {
  const der = medio.map(([dx, y, e]) => [eje + dx, y, e]);
  const izq = [...medio].reverse().filter(([dx]) => dx > 0.001).map(([dx, y, e]) => [eje - dx, y, e]);
  return [...der, ...izq];
}

/* ---------- Talla de gema ---------- */
// Prisma con cara plana, bisel facetado y un triángulo de corte en cada esquina viva.
function gemaGeometria(pts3, T, d, bt) {
  let P = pts3.map((v) => v.clone());
  if (THREE.ShapeUtils.isClockWise(P)) P.reverse();
  const n = P.length;
  // esquinas: giro mayor de 22°
  const esquina = P.map((v, i) => {
    const a = P[(i - 1 + n) % n], b = P[(i + 1) % n];
    const e1 = v.clone().sub(a).normalize(), e2 = b.clone().sub(v).normalize();
    return Math.acos(Math.max(-1, Math.min(1, e1.dot(e2)))) > 0.38;
  });
  // cara interior (desplazada hacia dentro d)
  const I = P.map((v, i) => {
    const a = P[(i - 1 + n) % n], b = P[(i + 1) % n];
    const e1 = v.clone().sub(a).normalize(), e2 = b.clone().sub(v).normalize();
    const n1 = new THREE.Vector2(-e1.y, e1.x), n2 = new THREE.Vector2(-e2.y, e2.x);
    const bis = n1.clone().add(n2);
    if (bis.lengthSq() < 1e-8) return v.clone().add(n1.multiplyScalar(d));
    bis.normalize();
    const c = Math.max(0.35, bis.dot(n1));
    return v.clone().add(bis.multiplyScalar(d / c));
  });
  const h = T / 2, zf = h - bt, zv = h - bt * 1.75;
  const cut = d * 1.15;
  // perímetro exterior: en cada esquina, punto de entrada, vértice (más hundido) y punto de salida
  const S = P.map((v, i) => {
    if (!esquina[i]) return [{ p: v, z: zf }];
    const a = P[(i - 1 + n) % n], b = P[(i + 1) % n];
    const la = Math.min(cut, v.distanceTo(a) * 0.4), lb = Math.min(cut, v.distanceTo(b) * 0.4);
    return [{ p: v.clone().add(a.clone().sub(v).setLength(la)), z: zf }, { p: v, z: zv }, { p: v.clone().add(b.clone().sub(v).setLength(lb)), z: zf }];
  });
  // dos grupos: 0 = caras planas, 1 = biseles, triángulos de esquina y canto (llevan el material que destella)
  const cara = [], bisel = [];
  let pos = cara;
  const tri = (a, b, c) => pos.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z);
  const V3 = (p, z) => new THREE.Vector3(p.x, p.y, z);
  for (const lado of [1, -1]) {
    const T3 = lado > 0 ? (a, b, c) => tri(a, b, c) : (a, b, c) => tri(a, c, b);
    // cara plana
    pos = cara;
    const caras = THREE.ShapeUtils.triangulateShape(I, []);
    for (const [a, b, c] of caras) {
      const A = I[a], B = I[b], C = I[c];
      const ccw = (B.x - A.x) * (C.y - A.y) - (B.y - A.y) * (C.x - A.x) > 0;
      if (ccw) T3(V3(A, lado * h), V3(B, lado * h), V3(C, lado * h)); else T3(V3(A, lado * h), V3(C, lado * h), V3(B, lado * h));
    }
    // bisel y triángulos de esquina
    pos = bisel;
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      const Si = S[i], Sj = S[j];
      const fin = Si[Si.length - 1], ini = Sj[0];
      T3(V3(I[i], lado * h), V3(fin.p, lado * fin.z), V3(ini.p, lado * ini.z));
      T3(V3(I[i], lado * h), V3(ini.p, lado * ini.z), V3(I[j], lado * h));
      if (Si.length === 3) {
        T3(V3(I[i], lado * h), V3(Si[0].p, lado * Si[0].z), V3(Si[1].p, lado * Si[1].z));
        T3(V3(I[i], lado * h), V3(Si[1].p, lado * Si[1].z), V3(Si[2].p, lado * Si[2].z));
      }
    }
  }
  // canto
  const Q = S.flat();
  for (let k = 0; k < Q.length; k++) {
    const a = Q[k], b = Q[(k + 1) % Q.length];
    tri(V3(a.p, a.z), V3(a.p, -a.z), V3(b.p, -b.z));
    tri(V3(a.p, a.z), V3(b.p, -b.z), V3(b.p, b.z));
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute([...cara, ...bisel], 3));
  g.addGroup(0, cara.length / 3, 0);
  g.addGroup(cara.length / 3, bisel.length / 3, 1);
  g.computeVertexNormals();
  return g;
}

// Bisel del taller: la cara plana (línea de bisel del CorelDRAW) queda arriba y el canto baja según lo
// lejos que esté de la cara, como lo deja la biseladora: donde la línea toca el canto no hay bisel, y en
// las esquinas quedan los triángulos de gema. Las tiras entre canto y cara se cosen con la diagonal más corta.
// aj (biseles-ajustes.js, por slug): { angulo, reserva, compuesto, remates:[{A,B,C}] } en coordenadas 3D locales.
//  - angulo: sección del bisel respecto del frente (d = w·tan θ, w = distancia a la cara plana).
//  - Si la caída no cabe en el espesor (doble talla: T/2 por lado; frente único: T), el tramo se resuelve como
//    COMPUESTO: corte exterior al mismo ángulo y una transición interior más suave hasta la línea de bisel.
//  - remates: microfaceta plana A–B–C en una esquina (A y B sobre el canto, C vértice de la cara plana).
function biselTaller(ext3, cara3, T, soloFrente = false, hondura = 0.6, pendiente = 0.55, aj = null) {
  let P = [], par = [];
  const N = ext3.length;
  for (let i = 0; i < N; i++) {
    const a = ext3[i], b = ext3[(i + 1) % N], n = Math.max(1, Math.ceil(a.distanceTo(b) / 0.04));
    for (let k = 0; k < n; k++) { P.push(a.clone().lerp(b, k / n)); par.push(i + k / n); }
  }
  const C = cara3.map((v) => v.clone());
  // pareado (cara = contorno desplazado vértice a vértice): cada tramo del canto se cose a su arista paralela
  const pareado = Boolean(aj?.pareado) && cara3.length === N;
  if (THREE.ShapeUtils.isClockWise(P)) { P.reverse(); par = par.reverse().map((u) => (((N - 1 - u) % N) + N) % N); }
  if (THREE.ShapeUtils.isClockWise(C)) C.reverse();
  if (pareado) {   // el anillo empieza en el vértice 0, que corresponde al vértice 0 de la cara
    const i0 = par.findIndex((u) => Math.abs(u) < 1e-9);
    P = [...P.slice(i0), ...P.slice(0, i0)]; par = [...par.slice(i0), ...par.slice(0, i0)];
  }
  const n = P.length, m = C.length, h = T / 2;
  const distSeg = (p, a, b) => {
    const ab = b.clone().sub(a), l = ab.lengthSq();
    const t = l ? Math.max(0, Math.min(1, p.clone().sub(a).dot(ab) / l)) : 0;
    return p.distanceTo(a.clone().add(ab.multiplyScalar(t)));
  };
  // hondura del bisel: proporcional a su ancho (unos 29°), sin pasar del 60 % de media pieza
  const tanA = aj?.angulo ? Math.tan(THREE.MathUtils.degToRad(aj.angulo)) : null;
  const tanMin = Math.tan(THREE.MathUtils.degToRad(aj?.anguloMin ?? 44));
  const dMax = soloFrente ? T * (1 - (aj?.reserva ?? 0.01)) : h * (1 - (aj?.reserva ?? 0.01));
  // distancia a la cara plana; frente a un vértice convexo, la de la recta más lejana de sus dos aristas: así los
  // planos de los biseles vecinos se cortan en una arista viva en vez de formar un cono en la esquina
  const fuera = (p, a, b) => { const ab = b.clone().sub(a); return -(ab.x * (p.y - a.y) - ab.y * (p.x - a.x)) / (ab.length() || 1); };
  const cerca = (p) => {
    let d = Infinity, q = null, jv = -1, js = -1;
    for (let j = 0; j < m; j++) {
      const a = C[j], ab = C[(j + 1) % m].clone().sub(a), l = ab.lengthSq();
      const t = l ? Math.max(0, Math.min(1, p.clone().sub(a).dot(ab) / l)) : 0, c = a.clone().add(ab.multiplyScalar(t)), e = p.distanceTo(c);
      if (e < d - 1e-12) { d = e; q = c; jv = t <= 0 ? j : t >= 1 ? (j + 1) % m : -1; js = j; }
    }
    if (jv >= 0) {
      const a = C[(jv - 1 + m) % m], v = C[jv], b = C[(jv + 1) % m];
      const convexo = (v.x - a.x) * (b.y - v.y) - (v.y - a.y) * (b.x - v.x) > 0;
      if (convexo) d = Math.max(0, fuera(p, a, v), fuera(p, v, b));
      js = -1;
    }
    return { d, q, js };
  };
  const D = P.map(cerca);
  // con ajuste: 43.5° donde cabe; si no, la caída máxima mientras el ángulo no baje de 42°; por debajo, tramo compuesto
  const zE = tanA ? D.map(({ d }) => h - Math.min(d * tanA, dMax))
    : P.map((p) => { let d = Infinity; for (let j = 0; j < m; j++) d = Math.min(d, distSeg(p, C[j], C[(j + 1) % m])); return h - Math.min(d * pendiente, h * hondura); });
  // costura: cada punto del canto se ordena por dónde cae su punto más cercano sobre la cara
  // (recorrido de la cara de 0 a 1); así canto y cara avanzan juntos aunque tengan distinta densidad
  const largoC = [0];
  for (let j = 1; j <= m; j++) largoC.push(largoC[j - 1] + C[j - 1].distanceTo(C[j % m]));
  const totalC = largoC[m];
  const proy = (p) => {
    let mejor = Infinity, u = 0;
    for (let j = 0; j < m; j++) {
      const a = C[j], ab = C[(j + 1) % m].clone().sub(a), l = ab.lengthSq();
      const t = l ? Math.max(0, Math.min(1, p.clone().sub(a).dot(ab) / l)) : 0;
      const d = p.distanceTo(a.clone().add(ab.multiplyScalar(t)));
      if (d < mejor) { mejor = d; u = (largoC[j] + t * Math.sqrt(l)) / totalC; }
    }
    return u;
  };
  let j0 = 0;
  if (!pareado) for (let j = 1; j < m; j++) if (C[j].distanceTo(P[0]) < C[j0].distanceTo(P[0])) j0 = j;
  // con ajuste: la costura empieza en el vértice de la cara donde cae la proyección de P[0] (no en el más cercano),
  // y el recorrido de la cara se desenrolla sin saltos; así ningún punto del canto se cose a toda la cara de una vez
  let U = null;
  if (aj && !pareado) {
    U = [proy(P[0])];
    for (let i = 1; i < n; i++) { let u = proy(P[i]); while (u - U[i - 1] > 0.5) u -= 1; while (U[i - 1] - u > 0.5) u += 1; U.push(u); }
    const b0 = ((U[0] % 1) + 1) % 1;
    j0 = 0; for (let j = 0; j < m; j++) if (largoC[j] / totalC <= b0 + 1e-12) j0 = j;
    const s0 = U[0] - (b0 - largoC[j0] / totalC);   // valor de U en el vértice C[j0]
    U = U.map((u) => u - s0);
    U.push(U[0] + 1);
  }
  const u0 = largoC[j0] / totalC;
  const vC = []; for (let j = 0; j <= m; j++) vC.push(pareado ? j / m : j === m ? 1 : (((largoC[(j0 + j) % m] / totalC - u0) % 1) + 1) % 1);
  const uE = pareado ? [...par.map((u) => u / N), 1] : U ? U.map((u, i) => Math.max(0, u)) : [];
  if (U) for (let i = 1; i <= n; i++) uE[i] = Math.max(uE[i], uE[i - 1]);
  for (let i = 0; i <= n && !pareado && !U; i++) {
    let u = i === n ? 1 : (((proy(P[i]) - u0) % 1) + 1) % 1;
    if (i > 0 && i < n && u < uE[i - 1] && uE[i - 1] - u > 0.5) u = 1;  // el final que da la vuelta
    uE.push(i > 0 ? Math.max(u, uE[i - 1]) : (u > 0.5 ? 0 : u));
  }
  // tramos que conservan la talla original (PENDIENTE de aprobación): entre A y B, la caída de siempre
  const masCercaP = (q) => { let k = 0; for (let i = 1; i < n; i++) if (P[i].distanceTo(q) < P[k].distanceTo(q)) k = i; return k; };
  const original = new Array(n).fill(false);
  for (const t of aj?.originales || []) {
    let iA = masCercaP(t.A), iB = masCercaP(t.B);
    if ((iB - iA + n) % n > n / 2) [iA, iB] = [iB, iA];
    for (let i = iA; ; i = (i + 1) % n) {
      let d = Infinity; for (let j = 0; j < m; j++) d = Math.min(d, distSeg(P[i], C[j], C[(j + 1) % m]));
      zE[i] = h - Math.min(d * pendiente, h * hondura); original[i] = true;
      if (i === iB) break;
    }
  }
  // remates: los puntos del canto entre A y B quedan sobre el plano A–B–C y se cosen solo al vértice C
  const enRemate = new Array(n).fill(null);
  for (const r of aj?.remates || []) {
    const masCerca = (arr, q) => { let k = 0; for (let i = 1; i < arr.length; i++) if (arr[i].distanceTo(q) < arr[k].distanceTo(q)) k = i; return k; };
    let iA = masCerca(P, r.A), iB = masCerca(P, r.B);
    const jC = masCerca(C, r.C);
    if ((iB - iA + n) % n > n / 2) [iA, iB] = [iB, iA];   // el tramo corto entre A y B, en el sentido del anillo
    const A3 = new THREE.Vector3(P[iA].x, P[iA].y, zE[iA]), B3 = new THREE.Vector3(P[iB].x, P[iB].y, zE[iB]), C3 = new THREE.Vector3(C[jC].x, C[jC].y, h);
    const nor = B3.clone().sub(A3).cross(C3.clone().sub(A3));
    const zPlano = (p) => C3.z - (nor.x * (p.x - C3.x) + nor.y * (p.y - C3.y)) / nor.z;
    const v = vC[(jC - j0 + m) % m];
    for (let i = iA; ; i = (i + 1) % n) {
      zE[i] = zPlano(P[i]); enRemate[i] = { q: C[jC], zPlano };
      if (i > 0) uE[i] = v;
      if (i === iB) break;
    }
  }
  for (let i = 1; i <= n; i++) uE[i] = Math.max(uE[i], uE[i - 1]);
  // tramo compuesto: anillo intermedio M entre el canto y la cara (coplanar donde cabe el plano único)
  const corto = D.map(({ d }, i) => Boolean(tanA) && !original[i] && d * tanMin > dMax + 1e-9);
  const compuesto = tanA && aj.compuesto !== false && corto.some(Boolean);
  const Mi = compuesto ? P.map((p, i) => {
    // M a una fracción f del camino hacia la cara; donde cabe, en el mismo plano (sin arista); donde no, el corte
    // exterior sube a 43.5° hasta M y desde ahí la transición. Nunca por encima del frente.
    const r = enRemate[i], q = r ? r.q : D[i].q, de = D[i].d;
    const f = r || !corto[i] ? 0.5 : Math.min(0.5, (0.5 * dMax) / (tanA * Math.max(de, 1e-9))), pm = p.clone().lerp(q, f);
    return { p: pm, z: r ? r.zPlano(pm) : corto[i] ? zE[i] + f * de * tanA : zE[i] + f * (h - zE[i]) };
  }) : null;
  const cara = [], bisel = [];
  let pos = cara;
  const tri = (a, b, c) => pos.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z);
  const V3 = (p, z) => new THREE.Vector3(p.x, p.y, z);
  for (const lado of [1, -1]) {
    const T3 = lado > 0 ? (a, b, c) => tri(a, b, c) : (a, b, c) => tri(a, c, b);
    pos = cara;
    // con «soloFrente» la cara de atrás no lleva bisel: es plana hasta el canto
    const atrasPlana = soloFrente && lado < 0, Q = atrasPlana ? P : C;
    for (const [a, b, c] of THREE.ShapeUtils.triangulateShape(Q, [])) {
      const A = Q[a], B = Q[b], D = Q[c];
      const ccw = (B.x - A.x) * (D.y - A.y) - (B.y - A.y) * (D.x - A.x) > 0;
      if (ccw) T3(V3(A, lado * h), V3(B, lado * h), V3(D, lado * h)); else T3(V3(A, lado * h), V3(D, lado * h), V3(B, lado * h));
    }
    if (atrasPlana) continue;
    pos = bisel;
    let i = 0, j = 0;
    const F = (k) => V3(C[(j0 + k) % m], lado * h);
    let E = (k) => V3(P[k % n], lado * zE[k % n]);
    if (Mi) {
      const M = (k) => V3(Mi[k % n].p, lado * Mi[k % n].z);
      for (let k = 0; k < n; k++) { T3(E(k), E(k + 1), M(k)); T3(E(k + 1), M(k + 1), M(k)); }
      E = M;
    }
    while (i < n || j < m) {
      // con ajuste, un punto del canto que cae justo en un vértice de la cara se cose a ESE vértice (no al anterior)
      const avanzaCanto = j >= m || (i < n && (aj ? uE[i + 1] < vC[j + 1] - 1e-9 : uE[i + 1] <= vC[j + 1]));
      if (avanzaCanto) { T3(E(i), E(i + 1), F(j)); i++; } else { T3(E(i), F(j + 1), F(j)); j++; }
    }
  }
  for (let k = 0; k < n; k++) {
    const a = P[k], b = P[(k + 1) % n], za = zE[k], zb = zE[(k + 1) % n];
    const wa = soloFrente ? h : za, wb = soloFrente ? h : zb;
    tri(V3(a, za), V3(a, -wa), V3(b, -wb));
    tri(V3(a, za), V3(b, -wb), V3(b, zb));
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute([...cara, ...bisel], 3));
  g.addGroup(0, cara.length / 3, 0);
  g.addGroup(cara.length / 3, bisel.length / 3, 1);
  // los biseles curvos se ven lisos; las aristas entre facetas siguen vivas
  return toCreasedNormals(g, THREE.MathUtils.degToRad(24));
}

/* ---------- Grabado: texto escrito + logos de la foto ---------- */
const FUENTES = {
  serif: (s) => `500 ${s}px "EB Garamond", Garamond, Georgia, serif`,
  serifI: (s) => `italic 500 ${s}px "EB Garamond", Garamond, Georgia, serif`,
  serifB: (s) => `700 ${s}px "EB Garamond", Garamond, Georgia, serif`,
  script: (s) => `400 ${s}px "Great Vibes", "Pinyon Script", cursive`,
  sans: (s) => `500 ${s}px "Jost", "Futura", sans-serif`,
  sansI: (s) => `italic 500 ${s}px "Jost", "Futura", sans-serif`,
  sansB: (s) => `700 ${s}px "Jost", "Futura", sans-serif`,
  caps: (s) => `600 ${s}px "Cinzel", Georgia, serif`,
  cond: (s) => `500 ${s}px "Oswald", "Arial Narrow", sans-serif`,
  condB: (s) => `600 ${s}px "Oswald", "Arial Narrow", sans-serif`,
  // letras vistas en las fotos de taller (oct 2026)
  sansBI: (s) => `italic 700 ${s}px "Jost", "Futura", sans-serif`,
  serifBI: (s) => `italic 700 ${s}px "EB Garamond", Garamond, Georgia, serif`,
  scriptB: (s) => `400 ${s}px "Lobster", "Great Vibes", cursive`,
  geo: (s) => `500 ${s}px "Poppins", "Jost", sans-serif`,
  geoB: (s) => `700 ${s}px "Poppins", "Jost", sans-serif`,
  libro: (s) => `400 ${s}px "Libre Baskerville", Georgia, serif`,
  libroB: (s) => `700 ${s}px "Libre Baskerville", Georgia, serif`,
  libroI: (s) => `italic 400 ${s}px "Libre Baskerville", Georgia, serif`,
  bebas: (s) => `400 ${s}px "Bebas Neue", "Oswald", sans-serif`,
  redonda: (s) => `700 ${s}px "Fredoka", "Jost", sans-serif`
};
const LETRAS_GRABADO = ['500 20px "EB Garamond"', 'italic 500 20px "EB Garamond"', '700 20px "EB Garamond"', 'italic 700 20px "EB Garamond"', '400 20px "Great Vibes"',
  '500 20px "Oswald"', '600 20px "Oswald"', '500 20px "Jost"', 'italic 500 20px "Jost"', '700 20px "Jost"', 'italic 700 20px "Jost"', '600 20px "Cinzel"',
  '400 20px "Lobster"', '500 20px "Poppins"', '700 20px "Poppins"', '400 20px "Libre Baskerville"', '700 20px "Libre Baskerville"', 'italic 400 20px "Libre Baskerville"',
  '400 20px "Bebas Neue"', '700 20px "Fredoka"'];
// la impresión negra se muestra como grabado esmerilado plateado: en negro desaparece sobre el escenario oscuro.
// q: quemado del láser sobre madera (sin brillo); oro: grabado dorado; esm: esmerilado blanco translúcido.
const TINTAS = { b: 'rgba(246,249,253,0.96)', n: 'rgba(206,214,226,0.94)', q: 'rgba(60,29,12,0.92)', oro: '#dcb663', esm: 'rgba(235,242,250,0.42)' };
const tintaDe = (c, base) => (c ? TINTAS[c] || c : base);

// Dibujos vectoriales en coordenadas de cuadrícula (0-80): logos, guarniciones, cuadros impresos.
// { d: 'M x y L ...' (ruta SVG), relleno, trazo, ancho, alfa, regla }  ·  marcas: textos de tamaño fijo
// { x, y, alto, estilo, texto, color, rot, alinear, esp }  ·  arcoTexto: letras siguiendo un círculo.
function dibujarVectores(g, lista, PX, base) {
  for (const v of lista || []) {
    g.save();
    g.scale(PX, PX);
    g.globalAlpha = v.alfa ?? 1;
    const ruta = new Path2D(v.d);
    if (v.relleno) { g.fillStyle = tintaDe(v.relleno, base); g.fill(ruta, v.regla || 'nonzero'); }
    if (v.trazo) { g.strokeStyle = tintaDe(v.trazo, base); g.lineWidth = v.ancho ?? 0.2; g.lineJoin = 'round'; g.lineCap = 'round'; g.stroke(ruta); }
    g.restore();
  }
}
function dibujarMarcas(g, lista, PX, base) {
  for (const m of lista || []) {
    g.save();
    g.translate(m.x * PX, m.y * PX);
    if (m.rot) g.rotate(m.rot);
    g.font = (FUENTES[m.estilo] || FUENTES.sans)(m.alto * PX);
    if (m.esp) g.letterSpacing = `${m.esp * PX}px`;
    g.textAlign = m.alinear || 'center';
    g.textBaseline = 'alphabetic';
    g.fillStyle = tintaDe(m.color, base);
    g.fillText(m.texto, 0, 0);
    g.restore();
  }
}
function dibujarArcos(g, lista, PX, base) {
  for (const a of lista || []) {
    g.save();
    g.font = (FUENTES[a.estilo] || FUENTES.sansB)(a.alto * PX);
    g.fillStyle = tintaDe(a.color, base);
    g.textAlign = 'center'; g.textBaseline = 'middle';
    const r = a.r * PX, abajo = !!a.abajo;
    const anchos = [...a.texto].map((ch) => g.measureText(ch).width + (a.esp || 0) * PX);
    const total = anchos.reduce((x, y) => x + y, 0) / r;
    let ang = THREE.MathUtils.degToRad(a.centro ?? 0) - (abajo ? -total / 2 : total / 2);
    [...a.texto].forEach((ch, i) => {
      const da = anchos[i] / r;
      ang += abajo ? -da / 2 : da / 2;
      g.save();
      g.translate(a.cx * PX + Math.sin(ang) * r, a.cy * PX - Math.cos(ang) * r);
      g.rotate(abajo ? ang + Math.PI : ang);
      g.fillText(ch, 0, 0);
      g.restore();
      ang += abajo ? -da / 2 : da / 2;
    });
    g.restore();
  }
}
const suave = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const cacheGrabado = new Map();

function dibujarDeco(g, k, PX, tinta) {
  g.save();
  g.strokeStyle = tinta; g.lineCap = 'round';
  if (k.arcos) {
    const { x0, x1, y0, y1, n } = k.arcos;
    g.lineWidth = PX * 0.22; g.globalAlpha = 0.75;
    for (let i = 0; i < n; i++) {
      const o = i * 1.1;
      for (const lado of [1, -1]) {
        const xa = lado > 0 ? x0 : x1, xb = lado > 0 ? x1 - 3 : x0 + 3;
        g.beginPath(); g.moveTo(xa * PX, (y0 + o) * PX);
        g.quadraticCurveTo(((x0 + x1) / 2) * PX, (y0 + o + 6) * PX, xb * PX, (y1 - o * 0.4) * PX); g.stroke();
      }
    }
  }
  if (k.barridos) {
    g.lineWidth = PX * 0.3; g.globalAlpha = 0.6;
    for (let i = 0; i < 4; i++) {
      g.beginPath(); g.moveTo(26 * PX, (25 + i * 2.5) * PX); g.quadraticCurveTo(34 * PX, (18 - i) * PX, (52 - i * 2) * PX, (19 + i * 0.6) * PX); g.stroke();
      g.beginPath(); g.moveTo(55 * PX, (40 + i * 3) * PX); g.quadraticCurveTo(48 * PX, (52 + i) * PX, (30 + i * 3) * PX, (56 - i * 0.3) * PX); g.stroke();
    }
  }
  if (k.anillo) {
    const { cx, cy, r, hueco } = k.anillo;
    g.lineWidth = PX * 0.55; g.globalAlpha = 0.95;
    g.beginPath(); g.arc(cx * PX, cy * PX, r * PX, THREE.MathUtils.degToRad(hueco[1] - 180 + 90), THREE.MathUtils.degToRad(hueco[0] + 360 - 180 + 90)); g.stroke();
  }
  if (k.orn) {
    const [y, x0, x1] = k.orn, cx = (x0 + x1) / 2;
    g.lineWidth = PX * 0.12; g.globalAlpha = 0.95;
    g.beginPath(); g.moveTo(x0 * PX, y * PX); g.lineTo((cx - 1.6) * PX, y * PX); g.moveTo((cx + 1.6) * PX, y * PX); g.lineTo(x1 * PX, y * PX); g.stroke();
    g.fillStyle = tinta;
    for (const dx of [-0.9, 0, 0.9]) { g.beginPath(); g.ellipse((cx + dx) * PX, y * PX, PX * 0.42, PX * 0.24, 0, 0, Math.PI * 2); g.fill(); }
    for (const x of [x0, x1]) { g.beginPath(); g.arc(x * PX, y * PX, PX * 0.22, 0, Math.PI * 2); g.fill(); }
  }
  g.restore();
}

function formaSuelta(f) {
  if (f.circulo) return circulo(...f.circulo);
  if (f.rect || f.elipse) {
    const [cx, cy, a, b, grados = 0, radio = 0] = f.rect || f.elipse;
    const giro = THREE.MathUtils.degToRad(grados), co = Math.cos(giro), si = Math.sin(giro);
    const pts = [];
    if (f.elipse) for (let i = 0; i < 72; i++) { const t = (i / 72) * Math.PI * 2; pts.push([Math.cos(t) * a, Math.sin(t) * b]); }
    else {
      const r = Math.min(radio, a / 2, b / 2), ax = a / 2 - r, by = b / 2 - r;
      for (const [qx, qy, a0] of [[ax, -by, -90], [ax, by, 0], [-ax, by, 90], [-ax, -by, 180]]) {
        for (let i = 0; i <= 6; i++) { const t = THREE.MathUtils.degToRad(a0 + i * 15); pts.push([qx + Math.cos(t) * r, qy + Math.sin(t) * r]); }
      }
    }
    return pts.map(([x, y]) => [cx + x * co - y * si, cy + x * si + y * co]);
  }
  return limpiar(muestrear(f.c));
}

// metal plateado cepillado (la esquina de Legend): algo de brillo propio para que no se vea negro en el escenario oscuro
const metalCepillado = () => new THREE.MeshPhysicalMaterial({ color: '#eef1f5', metalness: 0.75, roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.08, envMapIntensity: 3, emissive: new THREE.Color('#5c636c') });
const restarZonas = (pts, zonas) => mayor(polygonClipping.difference([cerrar(pts)], ...zonas.map((z) => [cerrar(z.p)])));
// cuerpo de grueso completo cuando hay zonas pintadas: en el CorelDRAW las barras se montan un poco sobre el
// panel, así que restarlas lo mordía; con «cuerpoCalco» el panel es la silueta de la foto (recortada al contorno
// del taller) y las zonas son lo que queda alrededor
const cuerpoConZonas = (k, pts) => (k.cdr.cuerpoCalco ? interseccion(pts, limpiar(muestrear(k.c))) : restarZonas(pts, k.cdr.zonas));

// contorno completo de la pieza (silueta + estrellas fundidas), en cuadrícula
function contornoPieza(k) {
  let cont;
  // el contorno del taller ya trae fundidas las estrellas y formas (las ranuras de Helix vienen
  // marcadas como líneas de corte, así que esas sí se abren abajo)
  // las zonas pintadas de menos relieve se arman aparte: el cuerpo de grueso completo es el resto
  if (k.cdr) cont = limpiar(k.cdr.zonas ? cuerpoConZonas(k, k.cdr.ext) : k.cdr.ext);
  else if (k.estrella) cont = estrella(...k.estrella.slice(0, 4), k.estrella[4]);
  else if (k.circulo) cont = circulo(...k.circulo);
  else if (k.medio) cont = muestrear(desdeMedio(k.eje, k.medio));
  else cont = muestrear(k.c);
  cont = limpiar(cont);
  if (!k.cdr) {
    for (const e of k.estrellas || []) cont = union(cont, estrella(e[0], e[1], e[2], e[3], e[5] ?? 0.45));
    if (k.estrellaPuntas) cont = union(cont, estrellaPuntas(k.estrellaPuntas));
    // formas que se funden en la misma pieza: { c } (calco), { circulo: [cx, cy, r] },
    // { rect: [cx, cy, ancho, alto, grados, radio] } o { elipse: [cx, cy, rx, ry, grados] }
    for (const f of k.formas || []) cont = union(cont, formaSuelta(f));
  }
  // ranuras abiertas desde el canto (Helix): franjas finas que se restan de la silueta, afinadas en la punta
  for (const { p: p0, a } of k.ranuras || []) {
    // se prolonga hacia fuera para que la ranura abra en el canto y no quede como agujero
    const [[xa0, ya0], [xa1, ya1]] = p0, l0 = Math.hypot(xa0 - xa1, ya0 - ya1) || 1;
    const p = [[xa0 + ((xa0 - xa1) / l0) * 3, ya0 + ((ya0 - ya1) / l0) * 3], ...p0];
    const izq = [], der = [];
    p.forEach(([x, y], i) => {
      const [xa, ya] = p[Math.max(0, i - 1)], [xb, yb] = p[Math.min(p.length - 1, i + 1)];
      const l = Math.hypot(xb - xa, yb - ya) || 1, nx = -(yb - ya) / l, ny = (xb - xa) / l;
      const w = (a / 2) * (i === p.length - 1 ? 0.15 : 1);
      izq.push([x + nx * w, y + ny * w]); der.push([x - nx * w, y - ny * w]);
    });
    cont = mayor(polygonClipping.difference([cerrar(cont)], [cerrar([...izq, ...der.reverse()])]));
  }
  return cont;
}
// tramo [izq, der] del polígono a la altura y que contiene xc (o el más ancho): respeta muescas y puntas
function tramo(p, y, xc) {
  const xs = [];
  for (let i = 0; i < p.length; i++) {
    const [x1, y1] = p[i], [x2, y2] = p[(i + 1) % p.length];
    if ((y1 <= y && y2 > y) || (y2 <= y && y1 > y)) xs.push(x1 + ((y - y1) / (y2 - y1)) * (x2 - x1));
  }
  xs.sort((a, b) => a - b);
  let mejor = null;
  for (let i = 0; i + 1 < xs.length; i += 2) {
    const t = [xs[i], xs[i + 1]];
    if (xc >= t[0] && xc <= t[1]) return t;
    if (!mejor || t[1] - t[0] > mejor[1] - mejor[0]) mejor = t;
  }
  return mejor;
}
// ajusta un bloque [x0, x1] entre ya..yb para que quede dentro de la cara plana (fuera del bisel)
// (cara = contorno ya reducido por el bisel, así los cantos inclinados se respetan)
function encajar(cara, x0, x1, ya, yb) {
  let L = -Infinity, R = Infinity;
  for (const y of [ya, (ya + yb) / 2, yb]) { const t = tramo(cara, y, (x0 + x1) / 2); if (t) { L = Math.max(L, t[0] + 0.3); R = Math.min(R, t[1] - 0.3); } }
  if (!(R - L > 1)) return [x0, x1];
  let w = x1 - x0, c = (x0 + x1) / 2;
  if (w > R - L) w = R - L;
  c = Math.min(Math.max(c, L + w / 2), R - w / 2);
  return [c - w / 2, c + w / 2];
}

// clave: slug de la pieza (o pieza#extra para las piezas que van delante); k: sus textos y dibujos
function grabado(slug, k = TEXTOS[slug] || { l: [] }, calco = CALCOS_RECT[slug]) {
  if (cacheGrabado.has(slug)) return cacheGrabado.get(slug);
  const fa = calco?.faceta ?? 0.6;
  // (la intersección normaliza el sentido del polígono antes de reducirlo)
  // con la línea de bisel del taller, el texto se encaja en la cara plana real
  const cont = calco?.cdr?.cara ? limpiar(encoger(interseccion(calco.cdr.cara, rect(-100, -100, 200, 200)), 0.35))
    : calco ? limpiar(encoger(interseccion(contornoPieza(calco), rect(-100, -100, 200, 200)), fa >= 1 ? fa * 1.3 : fa * 1.05)) : null;
  const N = 2048, PX = N / 80;
  const c = document.createElement('canvas');
  c.width = c.height = N;
  const listo = (async () => {
    await fuentesGrabado();
    if (document.fonts?.load) await Promise.all(LETRAS_GRABADO.map((f) => document.fonts.load(f).catch(() => null)));
    const g = c.getContext('2d');
    const tintaBase = TINTAS[k.color] || k.color || TINTAS.b;
    // logos recortados de la foto enderezada
    if (k.logos?.length) {
      // onload en vez de decode(): decode() se queda sin resolver en pestañas en segundo plano
      const img = new Image();
      await new Promise((ok) => { img.onload = img.onerror = ok; img.src = new URL(`../img/modelos/frontal/${slug}.jpg`, import.meta.url).href; });
      if (img.naturalWidth) {
        const F = img.naturalWidth / 80;
        const P = ENDEREZAR[slug] || { s: 0, xc: 40 };
        const kk = P.k ?? estiramiento(P.s);
        const marcaAgua = (X, Y) => { const xo = P.xc + (X - P.xc) / kk; const yo = Y + P.s * (xo - P.xc); return yo > 32 && yo < 54; };
        // 6º valor opcional: subir/bajar el logo (cuadrícula) sin cambiar el recorte de la foto
        for (const [x0, y0, x1, y1, modo, dy = 0, dx = 0] of k.logos) {
          const sx = Math.max(0, Math.floor((x0 - 0.3) * F)), sy = Math.max(0, Math.floor((y0 - 0.3) * F));
          const sw = Math.ceil((x1 - x0 + 0.6) * F), sh = Math.ceil((y1 - y0 + 0.6) * F);
          const t = document.createElement('canvas'); t.width = sw; t.height = sh;
          const tg = t.getContext('2d', { willReadFrequently: true });
          tg.drawImage(img, sx, sy, sw, sh, 0, 0, sw, sh);
          const d = tg.getImageData(0, 0, sw, sh);
          // fondo local del recorte: mediana del borde
          const borde = [];
          for (let x = 0; x < sw; x += 2) for (const y of [0, sh - 1]) { const i = (y * sw + x) * 4; borde.push(0.299 * d.data[i] + 0.587 * d.data[i + 1] + 0.114 * d.data[i + 2]); }
          borde.sort((a, b) => a - b);
          const Lb = (borde[Math.floor(borde.length / 2)] || 60) / 255;
          for (let y = 0; y < sh; y++) for (let x = 0; x < sw; x++) {
            const i = (y * sw + x) * 4, r = d.data[i], gg = d.data[i + 1], b = d.data[i + 2];
            const L = (0.299 * r + 0.587 * gg + 0.114 * b) / 255;
            const mx = Math.max(r, gg, b), mn = Math.min(r, gg, b), S = mx ? (mx - mn) / mx : 0;
            const X = (sx + x) / F, Y = (sy + y) / F;
            const marca = marcaAgua(X, Y) && b > r + 4 && S < 0.6 && L > 0.2 && !(L > 0.72 && S < 0.13);
            const colorido = suave(0.25, 0.45, S) * suave(0.1, 0.24, L);
            const contraste = modo === 'color' ? 0 : Math.max(suave(0.1, 0.22, L - Lb), suave(0.1, 0.22, Lb - L));
            let a = marca ? 0 : Math.max(colorido, contraste);
            // borde del recorte suavizado
            const ex = Math.min(x, sw - 1 - x) / (F * 0.5), ey = Math.min(y, sh - 1 - y) / (F * 0.5);
            a *= Math.min(1, ex, ey);
            if (L - Lb > 0.12 && S < 0.2) { d.data[i] = d.data[i + 1] = d.data[i + 2] = 246; }
            d.data[i + 3] = Math.round(a * 255);
          }
          tg.putImageData(d, 0, 0);
          // si el logo invade el bisel, se desplaza y reduce (proporcional) para caber en la cara
          let [dx0, dx1] = [sx / F + dx, (sx + sw) / F + dx];
          let dy0 = sy / F + dy, dh = sh / F;
          if (cont) {
            const [a, b] = encajar(cont, dx0, dx1, dy0 + dh * 0.45, dy0 + dh * 0.55);
            const e = (b - a) / (dx1 - dx0);
            dy0 += (dh * (1 - e)) / 2; dh *= e; dx0 = a; dx1 = b;
          }
          g.drawImage(t, dx0 * PX, dy0 * PX, (dx1 - dx0) * PX, dh * PX);
        }
      }
    }
    dibujarVectores(g, k.dibujos, PX, tintaBase);
    dibujarDeco(g, k, PX, tintaBase);
    // texto
    g.textAlign = 'center'; g.textBaseline = 'alphabetic';
    for (let [y, x0, x1, estilo, texto, col, ex = {}] of k.l || []) {
      const f = FUENTES[estilo] || FUENTES.serif;
      g.letterSpacing = ex.esp ? `${ex.esp * PX}px` : '0px';
      g.font = f(100);
      const w = g.measureText(texto).width || 1;
      let s = Math.min(((x1 - x0) * PX * 100) / w, PX * 9);
      // la línea no puede invadir el bisel ni salirse de la pieza
      if (cont) {
        [x0, x1] = encajar(cont, x0, x1, y - (s * 0.72) / PX, y + (s * 0.12) / PX);
        s = Math.min(s, ((x1 - x0) * PX * 100) / w);
      }
      g.font = f(s);
      const tinta = tintaDe(col, tintaBase);
      g.fillStyle = tinta;
      if (tinta === TINTAS.q) g.shadowBlur = 0; // quemado en madera: sin brillo
      else if (tinta === TINTAS.b || tinta === TINTAS.n) { g.shadowColor = 'rgba(190,230,255,0.45)'; g.shadowBlur = PX * 0.18; }
      else {
        // impresión de color: un resplandor tenue detrás para que se lea sobre el escenario oscuro
        // (difuso y sin trazo: un contorno haría que pareciera texto rotulado)
        g.save();
        g.shadowColor = 'rgba(225,236,248,0.5)'; g.shadowBlur = Math.max(PX * 0.15, s * 0.08);
        g.fillText(texto, ((x0 + x1) / 2) * PX, y * PX);
        g.restore();
        g.shadowBlur = 0;
      }
      g.fillText(texto, ((x0 + x1) / 2) * PX, y * PX);
    }
    g.shadowBlur = 0;
    g.letterSpacing = '0px';
    dibujarMarcas(g, k.marcas, PX, tintaBase);
    dibujarArcos(g, k.arcoTexto, PX, tintaBase);
    return c;
  })();
  const e = { canvas: c, listo };
  cacheGrabado.set(slug, e);
  return e;
}

/* ---------- Construcción ---------- */
export function construirAcrilicoFrontal(slug, foto, { modo = 'foto' } = {}) {
  const k = CALCOS_RECT[slug];
  const tx = TEXTOS[slug] || {};
  const interior = new THREE.Group();
  const sinBase = k.tipo === 'ninguna';
  // la pieza entra en la base: poco en una barra o placa, media altura en un bloque de madera con ranura
  const hundido = k.tipo === 'bloque' ? k.bloque?.ranura ?? (k.bloque?.alto ?? 9) * 0.5 : HUNDIDO;

  // 1. Contorno (cuadrícula)
  const cont = contornoPieza(k);

  // 2. Línea de base: la pieza se corta ahí y se prolonga dentro de la ranura
  const yb = k.anillo ? k.anillo.cy + k.anillo.r1 : k.y ?? Math.max(...cont.map((p) => p[1]));
  let cara = cont;
  if (!k.anillo && !k.soporte) {
    cara = interseccion(cont, rect(-100, -100, 200, yb));
    cara = cara.map(([x, y]) => [x, y > yb - 0.08 ? yb + (sinBase ? 0 : hundido) : y]);
  }
  cara = limpiar(cara);

  // la base se centra bajo el tramo que toca (o bajo toda la pieza si es un disco o un anillo)
  const toca = cara.filter((p) => p[1] >= yb - 0.1);
  const xsC = (toca.length >= 2 ? toca : cara).map((p) => p[0]);
  const cx = k.anillo ? k.anillo.cx : k.baseX ?? (Math.min(...xsC) + Math.max(...xsC)) / 2;
  const a3 = (pts) => pts.map(([x, y]) => new THREE.Vector2((x - cx) / U, (yb - y) / U));
  // grosor: con medidas del taller, 3/4" si la pieza va biselada y 1/2" si no (en cuadrícula, con su escala)
  const panelR4 = PANELES_R4[slug];
  const T = panelR4 ? panelR4.T / (panelR4.esc * U) : (k.cdr ? (k.cdr.cara ? 0.75 : 0.5) * k.cdr.escala : k.grosor || 3.4) / U;
  // sin bisel: solo el corte, con un pulido mínimo en el canto
  const faceta = k.cdr?.sinBisel ? 0.15 : k.faceta ?? 0.6;
  const gema = faceta >= 1;
  const bs = faceta / U;
  const bt = gema ? T * 0.3 : Math.min(bs * 0.9, T * 0.3);

  const extruirSuave = (pts, grosor = T, bisel = bs, biselT = bt) => {
    const forma = new THREE.Shape(a3(limpiar(encoger(pts, bisel * U))));
    let g = new THREE.ExtrudeGeometry(forma, { depth: Math.max(0.004, grosor - biselT * 2), bevelEnabled: bisel > 0, bevelThickness: biselT, bevelSize: bisel, bevelSegments: 4, curveSegments: 1 });
    g.translate(0, 0, -(grosor - biselT * 2) / 2);
    g = toCreasedNormals(g, Math.PI / 5);
    return { g, forma };
  };

  // 3. Cuerpo de acrílico (una sola pieza)
  // cuerpo: acrílico (caras transparentes + biseles que destellan) o madera maciza (el mapa de RD)
  const enMadera = k.material === 'madera';
  const matCuerpo = enMadera ? M.madera(k.madera || 'natural') : M.acrilico();
  // fichas técnicas: bisel de acrílico cristalino pulido que refracta (no lechoso), como piden sus fichas
  const matBisel = enMadera ? matCuerpo : M.acrilicoBisel(k.biselCristal ? { lechoso: 0.9 } : undefined);
  const matCanto = materialCanto();
  let gCuerpo, formaCara;
  // franjas de color integradas (Tríada, biseles-ajustes.js): las aletas dejan de ir apiladas por detrás y pasan a
  // ser regiones de la MISMA pieza, en el mismo espesor, con los límites compartidos; el bisel corre por el contorno
  // exterior de toda la envolvente y cada región lleva su color
  let franjas = null;
  const ajF = AJUSTES_BISEL[slug];
  if (panelR4 && !enMadera) {
    // R4 (biseles-r4.js): geometría cerrada de la ficha, antes de cualquier otro bisel
    gCuerpo = geometriaR4(panelR4, cx, yb, U);
    formaCara = new THREE.Shape(a3(limpiar(encoger(panelR4.cara, 0.15))));
  } else if (ajF?.franjas && k.aletas?.length && !enMadera) {
    const eje = k.eje ?? cx, h = T / 2;
    const pie = (pts) => pts.map(([x, y]) => [x, y > yb - 0.08 ? yb + hundido : y]);
    const regiones = [{ p: cara, tinte: null }];
    let ocupado = [[cerrar(cara)]];
    for (const a of k.aletas) {
      const p = pie(a.curva ? muestrear(a.p) : a.p);
      // la franja se prolonga en horizontal hasta el eje (barrido de cada arista); lo que ya ocupan el panel y las
      // franjas interiores se resta, así cada color empieza exactamente donde termina el anterior (sin hueco ni solape)
      const barrido = p.map((q, i) => { const b = p[(i + 1) % p.length]; return [cerrar([q, b, [eje, b[1]], [eje, q[1]]])]; })
        .filter((pol) => Math.abs(area(pol[0].slice(0, -1))) > 1e-6);
      const r = polygonClipping.difference(polygonClipping.union([cerrar(p)], ...barrido), ocupado);
      for (const pol of r) { const q = limpiar(pol[0].slice(0, -1)); if (q.length >= 3 && Math.abs(area(q)) > 0.05) regiones.push({ p: q, tinte: a.tinte }); }
      ocupado = polygonClipping.union(ocupado, r);
    }
    const exterior = limpiar(mayor(ocupado));
    const plana = encoger(exterior, ajF.franjas.ancho ?? 1.25);   // sin limpiar: un vértice por vértice del contorno
    const g0 = biselTaller(a3(exterior), a3(plana), T, false, 0.6, 0.55, ajF);
    const R2 = regiones.map((r) => a3(r.p));
    const enPol = (x, y, pol) => { let c = false; for (let i = 0, j = pol.length - 1; i < pol.length; j = i++) { const a = pol[i], b = pol[j]; if ((a.y > y) !== (b.y > y) && x < ((b.x - a.x) * (y - a.y)) / (b.y - a.y) + a.x) c = !c; } return c; };
    const distPol = (x, y, pol) => Math.min(...pol.map((v) => Math.hypot(v.x - x, v.y - y)));
    const caras = regiones.map(() => []), biseles = regiones.map(() => []);
    const pos = g0.getAttribute('position').array, gb = g0.groups[1];
    for (let t = gb.start; t < gb.start + gb.count; t += 3) {
      const x = (pos[t * 3] + pos[t * 3 + 3] + pos[t * 3 + 6]) / 3, y = (pos[t * 3 + 1] + pos[t * 3 + 4] + pos[t * 3 + 7]) / 3;
      let ri = R2.findIndex((pol) => enPol(x, y, pol));
      if (ri < 0) ri = R2.reduce((m, pol, i) => (distPol(x, y, pol) < distPol(x, y, R2[m]) ? i : m), 0);
      for (let v = 0; v < 9; v++) biseles[ri].push(pos[t * 3 + v]);
    }
    // caras planas: cada región recortada por la línea de bisel, delante y detrás
    regiones.forEach((r, ri) => {
      for (const pol of polygonClipping.intersection([cerrar(r.p)], [cerrar(plana)])) {
        const anillo = a3(limpiar(pol[0].slice(0, -1))), huecos = pol.slice(1).map((hh) => a3(limpiar(hh.slice(0, -1))));
        if (anillo.length < 3) continue;
        const todos = [...anillo, ...huecos.flat()];
        for (const [a, b, c] of THREE.ShapeUtils.triangulateShape(anillo, huecos)) {
          let A = todos[a], B = todos[b], C = todos[c];
          if ((B.x - A.x) * (C.y - A.y) - (B.y - A.y) * (C.x - A.x) < 0) [B, C] = [C, B];
          caras[ri].push(A.x, A.y, h, B.x, B.y, h, C.x, C.y, h, A.x, A.y, -h, C.x, C.y, -h, B.x, B.y, -h);
        }
      }
    });
    const todo = [], g = new THREE.BufferGeometry();
    regiones.forEach((r, ri) => {
      g.addGroup(todo.length / 3, caras[ri].length / 3, ri * 2); todo.push(...caras[ri]);
      g.addGroup(todo.length / 3, biseles[ri].length / 3, ri * 2 + 1); todo.push(...biseles[ri]);
    });
    g.setAttribute('position', new THREE.Float32BufferAttribute(todo, 3));
    gCuerpo = toCreasedNormals(g, THREE.MathUtils.degToRad(24));
    franjas = regiones;
    formaCara = new THREE.Shape(a3(limpiar(encoger(cara, bs * U * 1.3))));
  } else if (k.cdr?.cara && !enMadera) {
    // cara plana del taller, cortada y prolongada en la ranura igual que el contorno
    let plana = k.cdr.zonas ? cuerpoConZonas(k, k.cdr.cara) : k.cdr.cara;
    if (!k.anillo && !k.soporte) {
      plana = interseccion(plana, rect(-100, -100, 200, yb));
      plana = plana.map(([x, y]) => [x, y > yb - 0.08 ? yb + (sinBase ? 0 : hundido) : y]);
    }
    // además de las facetas grandes que marca el taller, todo el canto lleva un pulido en bisel (más ancho en
    // las piezas talladas como gema): sin él las esquinas quedaban vivas
    const minimo = k.cdr.minimo ?? ((k.faceta ?? 0.6) >= 1 ? k.faceta * 0.55 : 0.4);
    plana = limpiar(interseccion(plana, limpiar(encoger(cara, minimo))));
    const a1 = (q) => a3([q])[0], A0 = AJUSTES_BISEL[slug];
    const aj = A0 && { ...A0, remates: (A0.remates || []).map((r) => ({ A: a1(r.A), B: a1(r.B), C: a1(r.C) })), originales: (A0.originales || []).map((t) => ({ A: a1(t.A), B: a1(t.B) })) };
    gCuerpo = biselTaller(a3(cara), a3(plana), T, k.cdr.soloFrente, k.cdr.hondura ?? 0.6, k.cdr.pendiente ?? 0.55, aj);
    formaCara = new THREE.Shape(a3(limpiar(encoger(plana, 0.15))));
  } else if (k.biselesCalco && !enMadera) {
    // piezas sin archivo del taller con el bisel solo en algunas aristas (Cima: solo arriba): la faceta es una
    // banda a lo largo del tramo indicado; el resto del canto queda con un pulido mínimo
    const bandas = [];
    const dentroDe = ([x, y], pol) => { let c = false; for (let i = 0, j = pol.length - 1; i < pol.length; j = i++) { const [xi, yi] = pol[i], [xj, yj] = pol[j]; if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c; } return c; };
    for (const { p: tramo, ancho } of k.biselesCalco) {
      const porPunto = Array.isArray(ancho) && ancho.length === tramo.length;
      const [w0, w1] = porPunto ? [0, 0] : Array.isArray(ancho) ? ancho : [ancho, ancho];
      const acum = [0];
      for (let i = 1; i < tramo.length; i++) acum.push(acum[i - 1] + Math.hypot(tramo[i][0] - tramo[i - 1][0], tramo[i][1] - tramo[i - 1][1]));
      const L = acum[acum.length - 1] || 1;
      // hacia dentro: se prueba un punto junto al tramo del medio
      const im = Math.max(0, Math.floor((tramo.length - 2) / 2)), [xa, ya] = tramo[im], [xb, yb2] = tramo[im + 1], l0 = Math.hypot(xb - xa, yb2 - ya) || 1;
      const s = dentroDe([(xa + xb) / 2 - ((yb2 - ya) / l0) * 0.3, (ya + yb2) / 2 + ((xb - xa) / l0) * 0.3], cara) ? 1 : -1;
      const desplazar = (f) => tramo.map(([x, y], i) => {
        const a = tramo[Math.max(0, i - 1)], c = tramo[Math.min(tramo.length - 1, i + 1)], dx = c[0] - a[0], dy = c[1] - a[1], l = Math.hypot(dx, dy) || 1;
        const w = f(i);
        return [x - (dy / l) * w * s, y + (dx / l) * w * s];
      });
      const fuera = desplazar(() => -0.15), dentro = desplazar((i) => (porPunto ? ancho[i] : w0 + ((w1 - w0) * acum[i]) / L));
      bandas.push([cerrar([...fuera, ...dentro.reverse()])]);
    }
    let plana = mayor(polygonClipping.difference([cerrar(cara)], ...bandas));
    plana = limpiar(interseccion(plana, limpiar(encoger(cara, 0.3))));
    gCuerpo = biselTaller(a3(cara), a3(plana), T, k.soloFrente);
    formaCara = new THREE.Shape(a3(limpiar(encoger(plana, 0.15))));
  } else if (gema && AJUSTES_BISEL[slug]) {
    // talla de gema corregida (biseles-ajustes.js): mismo ancho de bisel, sección al ángulo indicado, esquinas por
    // intersección de planos y tramo compuesto donde la doble talla no cabe en el espesor
    // la cara plana es el contorno desplazado vértice a vértice
    // sanear: el contorno puede retroceder sobre su propia línea (Himalaya E5–E7); la unión quita esas láminas sin área
    const exterior = AJUSTES_BISEL[slug].sanear ? limpiar(mayor(polygonClipping.union([cerrar(cara)]))) : cara;
    const plana = encoger(exterior, bs * U * 1.25);
    gCuerpo = biselTaller(a3(exterior), a3(plana), T, false, 0.6, 0.55, { pareado: true, ...AJUSTES_BISEL[slug] });
    formaCara = new THREE.Shape(a3(limpiar(encoger(cara, bs * U * 1.3))));
  } else if (gema) {
    gCuerpo = gemaGeometria(a3(cara), T, bs * 1.25, bt);
    formaCara = new THREE.Shape(a3(limpiar(encoger(cara, bs * U * 1.3))));
  } else {
    const r = extruirSuave(cara);
    gCuerpo = r.g;
    formaCara = new THREE.Shape(a3(limpiar(encoger(cara, bs * U * 1.05))));
  }
  // caras planas transparentes; biseles, facetas y canto con el material que destella
  const cuerpo = new THREE.Mesh(gCuerpo, franjas ? franjas.flatMap(() => [matCuerpo, matBisel]) : [matCuerpo, matBisel]);
  const canto = new THREE.Mesh(gCuerpo, franjas ? franjas.flatMap((r) => (r.tinte ? [materialCanto(r.tinte, 1.1), materialCanto(r.tinte, 1.1)] : [matCanto, matCanto])) : matCanto);
  canto.userData.sinSombra = true;
  canto.renderOrder = 6;
  interior.add(cuerpo);
  if (!enMadera) interior.add(canto);

  const coloreables = [];
  const tinte = (t, interno = false) => {
    if (t === 'plata') return new THREE.MeshPhysicalMaterial({ color: '#e1e5ea', metalness: 1, roughness: 0.18, envMapIntensity: 1.8, clearcoat: 1 });
    const m = M.acrilicoColor(t && t.startsWith('#') ? t : colorHex('azul'));
    if (interno) { m.transmission = 0; m.roughness = 0.1; m.clearcoat = 1; m.envMapIntensity = 1.6; m.emissiveIntensity = 1.3; }
    if (!(t && t.startsWith('#'))) coloreables.push({ mat: m, claro: t === 'claro' });
    return m;
  };
  // franjas integradas: cada región de color lleva el acrílico teñido de su aleta (cara y bisel)
  if (franjas) franjas.forEach((r, ri) => { if (r.tinte) cuerpo.material[ri * 2] = cuerpo.material[ri * 2 + 1] = tinte(r.tinte); });

  // 4. Incrustaciones: acrílico de color fundido en la pieza, a ras de la cara
  const incrustaciones = k.incrustaciones || [];
  for (const [iz, z] of incrustaciones.entries()) {
    let p = z.curva ? muestrear(z.p) : z.p;
    p = p.map(([x, y]) => [x, y > yb - 0.08 ? yb + (sinBase ? 0 : hundido) : y]);
    p = interseccion(cara, p);
    if (p.length < 3) continue;
    const despues = incrustaciones.slice(iz + 1).filter((o) => o.tinte !== 'plata').map((o) => [cerrar(o.p)]);
    if (despues.length && z.tinte !== 'plata') { p = mayor(polygonClipping.difference([cerrar(p)], ...despues)); if (p.length < 3) continue; }
    const cromo = z.tinte === 'cromo', metal = z.tinte === 'metal';
    if (cromo) p = encoger(p, 0.12);
    const forma = new THREE.Shape(a3(limpiar(p)));
    // con el bisel del taller el canto adelgaza: la capa de color va por el medio del grueso para no
    // asomar por los biseles (el espejo de Casiopea sí atraviesa la pieza entera)
    const prof = z.tinte === 'plata' ? 0.012 : cromo ? T + 0.004 : metal ? T + 0.07 : k.cdr ? T * 0.38 : T * 0.985;
    const g = new THREE.ExtrudeGeometry(forma, { depth: prof, bevelEnabled: false, curveSegments: 1 });
    g.translate(0, 0, z.tinte === 'plata' ? T / 2 - 0.004 : -prof / 2);
    const m = new THREE.Mesh(g, cromo ? M.plataEspejo() : metal ? metalCepillado() : tinte(z.tinte, true));
    m.renderOrder = 2;
    interior.add(m);
  }

  // 5. Estrellas: color dentro del acrílico, o brillo plateado (glitter) en la cara
  for (const e of k.estrellas || []) {
    if (!e[4]) continue;
    const pts = estrella(e[0], e[1], e[2], e[3], e[5] ?? 0.45);
    if (e[4] === 'cromo') {
      // acrílico espejo plateado (Casiopea): la estrella entera es espejo y asoma apenas por las dos caras
      const g = new THREE.ExtrudeGeometry(new THREE.Shape(a3(encoger(pts, 0.12))), { depth: T + 0.004, bevelEnabled: false });
      g.translate(0, 0, -(T + 0.004) / 2);
      const m = new THREE.Mesh(g, M.plataEspejo());
      m.renderOrder = 2;
      interior.add(m);
    } else if (e[4] === 'brillo') {
      const g = new THREE.ExtrudeGeometry(new THREE.Shape(a3(encoger(pts, 0.5))), { depth: 0.01, bevelEnabled: false });
      const brillo = new THREE.Mesh(g, new THREE.MeshPhysicalMaterial({ color: '#d9dde4', metalness: 1, roughness: 0.62, envMapIntensity: 2, transparent: true, opacity: 0.9 }));
      brillo.position.z = T / 2 + 0.0005;
      brillo.renderOrder = 7;
      interior.add(brillo);
    } else {
      const g = new THREE.ExtrudeGeometry(new THREE.Shape(a3(encoger(pts, 0.25))), { depth: T * 0.9, bevelEnabled: false });
      g.translate(0, 0, -T * 0.45);
      // opaco (lo transparente se pierde dentro del cuerpo que transmite), con menos emisión para que no parezca pintura plana
      const mat = tinte(e[4], true);
      mat.emissiveIntensity = 0.7; mat.roughness = 0.06;
      const m = new THREE.Mesh(g, mat);
      m.renderOrder = 2;
      interior.add(m);
    }
  }

  // 6. Estrella marcada (Siria): corte pulido en "swoosh", grueso abajo-izquierda y afinado arriba-derecha,
  //    que sigue exactamente el contorno de la estrella que sobresale del panel
  if (k.estrellaPuntas) {
    const { c: [ex, ey] } = k.estrellaPuntas;
    const ext = estrellaPuntas(k.estrellaPuntas);
    const dentro = ext.map(([x, y]) => [ex + 0.55 + (x - ex) * 0.9, ey - 0.45 + (y - ey) * 0.9]);
    const trazo = polygonClipping.difference([cerrar(ext)], [cerrar(dentro)]);
    const matCorte = new THREE.MeshPhysicalMaterial({ color: '#e6edf5', metalness: 0.45, roughness: 0.18, envMapIntensity: 2, clearcoat: 1, transparent: true, opacity: 0.82 });
    for (const pol of trazo) {
      const forma = new THREE.Shape(a3(limpiar(pol[0].slice(0, -1))));
      for (const h of pol.slice(1)) forma.holes.push(new THREE.Path(a3(limpiar(h.slice(0, -1)))));
      const g = new THREE.ExtrudeGeometry(forma, { depth: 0.006, bevelEnabled: false, curveSegments: 1 });
      for (const lado of [1, -1]) {
        const corte = new THREE.Mesh(g, matCorte);
        corte.position.z = lado * (T / 2 + 0.0008) - (lado < 0 ? 0.006 : 0);
        corte.renderOrder = 7;
        interior.add(corte);
      }
    }
  }

  // 6b. Líneas pulidas sobre el acrílico: las que marca el taller (estrella de Siria, aro de Selene) y, en las
  //     piezas con estrella transparente fundida (Equipo Estrella), el contorno de la estrella dentro del cuerpo
  // surco en V (estrella fundida de la Capella): dos facetas a los lados del recorrido, una que destella y otra en
  // sombra, con la arista oscura del fondo en medio
  const desplazarLinea = (pts, d) => pts.map((q, i) => {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
    const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1;
    return [q[0] - (dy / l) * d, q[1] + (dx / l) * d];
  });
  const marcas = [];
  for (const mk of k.marcas || []) {
    if (mk.banda) { marcas.push({ banda: mk.banda, mat: mk.mat }); continue; }
    if (!mk.surco) { marcas.push({ p: mk.p, cerrado: mk.cerrado, dentro: mk.dentro || null }); continue; }
    const w = mk.surco;
    marcas.push({ p: desplazarLinea(mk.p, w * 0.26), ancho: w * 0.48, mat: 'brillo', dentro: mk.dentro || null });
    marcas.push({ p: desplazarLinea(mk.p, -w * 0.26), ancho: w * 0.48, mat: 'sombra', dentro: mk.dentro || null });
    marcas.push({ p: mk.p, ancho: Math.max(0.1, w * 0.07), mat: 'fondo', dentro: mk.dentro || null });
  }
  if (!k.cdr) {
    const cuerpo = k.circulo ? circulo(...k.circulo) : k.medio ? muestrear(desdeMedio(k.eje, k.medio)) : k.c ? limpiar(muestrear(k.c)) : null;
    for (const e of k.estrellas || []) if (!e[4] && cuerpo) marcas.push({ p: estrella(e[0], e[1], e[2], e[3], e[5] ?? 0.45), cerrado: true, dentro: encoger(cuerpo, 0.5) });
  }
  if (marcas.length) {
    // el corte pulido devuelve luz como un filo: algo de brillo propio para que se lea en el escenario oscuro
    const matCorte = new THREE.MeshPhysicalMaterial({ color: '#eef3f8', metalness: 0.2, roughness: 0.14, envMapIntensity: 2.2, clearcoat: 1,
      emissive: new THREE.Color('#c2ccd8'), emissiveIntensity: 0.95, transparent: true, opacity: 0.92 });
    const ancho = 0.5;
    const matsSurco = {
      brillo: matCorte,
      sombra: new THREE.MeshPhysicalMaterial({ color: '#9aa6b4', metalness: 0.3, roughness: 0.1, envMapIntensity: 2.6, clearcoat: 1, transparent: true, opacity: 0.85,
        emissive: new THREE.Color('#3c4652'), emissiveIntensity: 0.6 }),
      fondo: new THREE.MeshBasicMaterial({ color: '#1a2028', transparent: true, opacity: 0.9 }),
      blanca: new THREE.MeshBasicMaterial({ color: '#f4f8fc', transparent: true, opacity: 0.95 })
    };
    for (const mk of marcas) {
      if (mk.banda) {
        for (const pl of mk.banda) {
          const forma = new THREE.Shape(a3(pl));
          const g = new THREE.ExtrudeGeometry(forma, { depth: 0.006, bevelEnabled: false, curveSegments: 1 });
          for (const lado of [1, -1]) {
            const corte = new THREE.Mesh(g, matsSurco[mk.mat] || matCorte);
            corte.position.z = lado * (T / 2 + (mk.mat === 'fondo' ? 0.006 : 0.0025)) - (lado < 0 ? 0.006 : 0);   // por encima de la cara, como un trazo dibujado
            corte.renderOrder = mk.mat === 'fondo' ? 9 : 8;
            interior.add(corte);
          }
        }
        continue;
      }
      const pts = mk.cerrado ? [...mk.p, mk.p[0]] : mk.p;
      // la línea se arma con un cuadrilátero por tramo y se funde en una sola banda
      const tramos = [];
      for (let i = 0; i + 1 < pts.length; i++) {
        const [xa, ya] = pts[i], [xb, yb2] = pts[i + 1], l = Math.hypot(xb - xa, yb2 - ya);
        if (l < 1e-4) continue;
        let w = mk.ancho ?? ancho;
        if (k.cdr?.huecoMarcas) {
          const [hx0, hy0, hx1, hy1] = k.cdr.huecoMarcas, mx = (xa + xb) / 2, my = (ya + yb2) / 2;
          const d = Math.hypot(Math.max(hx0 - mx, 0, mx - hx1), Math.max(hy0 - my, 0, my - hy1));
          w = ancho * Math.min(1, Math.max(0.12, d / 7));
        }
        const nx = (-(yb2 - ya) / l) * w / 2, ny = ((xb - xa) / l) * w / 2, ex = ((xb - xa) / l) * w / 4, ey = ((yb2 - ya) / l) * w / 4;
        tramos.push([cerrar([[xa + nx - ex, ya + ny - ey], [xb + nx + ex, yb2 + ny + ey], [xb - nx + ex, yb2 - ny + ey], [xa - nx - ex, ya - ny - ey]])]);
      }
      if (!tramos.length) continue;
      let banda = polygonClipping.union(...tramos);
      banda = polygonClipping.intersection(banda, [cerrar(limpiar(encoger(cara, 0.25)))]);
      if (mk.dentro) banda = polygonClipping.intersection(banda, [cerrar(mk.dentro)]);
      // hueco en la línea (el aro de Selene se abre donde va el logo)
      if (k.cdr?.huecoMarcas) { const [hx0, hy0, hx1, hy1] = k.cdr.huecoMarcas; banda = polygonClipping.difference(banda, [cerrar(rect(hx0, hy0, hx1, hy1))]); }
      for (const pol of banda) {
        const forma = new THREE.Shape(a3(limpiar(pol[0].slice(0, -1))));
        for (const h of pol.slice(1)) forma.holes.push(new THREE.Path(a3(limpiar(h.slice(0, -1)))));
        const g = new THREE.ExtrudeGeometry(forma, { depth: 0.006, bevelEnabled: false, curveSegments: 1 });
        for (const lado of [1, -1]) {
          const corte = new THREE.Mesh(g, matsSurco[mk.mat] || matCorte);
          corte.position.z = lado * (T / 2 + 0.0008) - (lado < 0 ? 0.006 : 0);
          corte.renderOrder = 7;
          interior.add(corte);
        }
      }
    }
  }

  // 6c. Marcas talladas (hundidas) en la cara: franjas pulidas con la forma exacta del taller
  if (k.cdr?.hundidos) {
    const matHundido = new THREE.MeshPhysicalMaterial({ color: '#f2f6fa', metalness: 0.15, roughness: 0.12, envMapIntensity: 2.4, clearcoat: 1,
      emissive: new THREE.Color('#b4c0cc'), emissiveIntensity: 0.45, transparent: true, opacity: 0.88 });
    const dentro = [cerrar(limpiar(encoger(cara, 0.2)))];
    for (const h of k.cdr.hundidos) {
      for (const pol of polygonClipping.intersection([cerrar(h)], dentro)) {
        const forma = new THREE.Shape(a3(limpiar(pol[0].slice(0, -1))));
        const g = new THREE.ExtrudeGeometry(forma, { depth: 0.006, bevelEnabled: false, curveSegments: 1 });
        const m = new THREE.Mesh(g, matHundido);
        m.position.z = T / 2 + 0.0008;
        m.renderOrder = 7;
        interior.add(m);
      }
    }
  }

  // 6d. Zonas de la misma pieza con menos relieve y pintadas (barras de Popular, aletas de Sambil):
  //     van a ras de la cara de atrás y se unen al cuerpo por su canto
  for (const z of k.cdr?.zonasResto ? k.cdr.zonas.slice(0, 1) : k.cdr?.zonas || []) {
    // la zona es lo que queda fuera del cuerpo (sin solaparse con él), dentro del contorno del taller
    const engordar = (pts, d) => polygonClipping.union([cerrar(pts)], ...pts.map((q, i) => {
      const [xa, ya] = q, [xb, yb2] = pts[(i + 1) % pts.length], l = Math.hypot(xb - xa, yb2 - ya) || 1, nx = (-(yb2 - ya) / l) * d, ny = ((xb - xa) / l) * d;
      return [cerrar([[xa + nx, ya + ny], [xb + nx, yb2 + ny], [xb - nx, yb2 - ny], [xa - nx, ya - ny]])];
    }));
    let fuera;
    if (k.cdr.zonasResto) fuera = polygonClipping.difference([cerrar(k.cdr.ext)], [cerrar(cont)]);
    else {
      // en curvas muy densas (Sambil) la unión puede fallar: entonces la zona queda a ras del cuerpo
      try { fuera = polygonClipping.intersection(engordar(z.p, 0.9), [cerrar(k.cdr.ext)]); }
      catch { fuera = polygonClipping.difference(polygonClipping.intersection([cerrar(z.p)], [cerrar(k.cdr.ext)]), [cerrar(cont)]); }
    }
    for (const pol of fuera) {
      let p = limpiar(pol[0].slice(0, -1)).map(([x, y]) => [x, y > yb - 0.08 ? yb + (sinBase ? 0 : hundido) : y]);
      if (p.length < 3) continue;
      const Tz = T * (z.relieve || 0.6);
      // "desde": fracción del alto (desde la base) donde empieza la pintura; debajo, la zona es acrílico claro (Sambil)
      const yCorte = z.desde ? yb - (yb - Math.min(...cont.map((q) => q[1]))) * z.desde : -Infinity;
      const partes = z.desde
        ? [[interseccion(p, rect(-100, -100, 200, yCorte)), z.tinte], [interseccion(p, rect(-100, yCorte, 200, 200)), null]]
        : [[p, z.tinte]];
      for (const [q, color] of partes) {
        if (q.length < 3) continue;
        const g = new THREE.ExtrudeGeometry(new THREE.Shape(a3(limpiar(q))), { depth: Tz - 0.01, bevelEnabled: true, bevelThickness: 0.005, bevelSize: 0.005, bevelSegments: 2, curveSegments: 1 });
        g.translate(0, 0, -T / 2 + 0.005);
        let mat;
        if (color) {
          mat = tinte(color);
          // color sólido: casi sin reflejo del estudio (si no, el brillo blanquea la mitad de arriba)
          mat.transmission = 0; mat.roughness = 0.22; mat.clearcoat = 0.25; mat.clearcoatRoughness = 0.2; mat.emissiveIntensity = 2.3; mat.envMapIntensity = 0.55;
          // opaco del todo: el acrílico transparente solo deja ver lo opaco, así el azul se ve también a través del
          // panel; con brillo propio parejo para que la mitad en sombra no se vea oscura
        } else mat = M.acrilico();
        // la zona comparte la cara de atrás con el panel: se dibuja siempre por delante de él (sin parpadeo)
        mat.polygonOffset = true; mat.polygonOffsetFactor = -2; mat.polygonOffsetUnits = -4;
        interior.add(new THREE.Mesh(g, mat));
      }
    }
  }

  // 7. Aletas de color pegadas por detrás, que también entran en la base (en Himalaya, de pie y separadas)
  const pila = { izq: 0, der: 0 };
  for (const a of franjas ? [] : k.aletas || []) {
    let pts = a.curva ? muestrear(a.p) : a.p;
    pts = pts.map(([x, y]) => [x, y > yb - 0.08 ? yb + hundido : y]);
    const lado = pts.reduce((s, p) => s + p[0], 0) / pts.length < cx ? 'izq' : 'der';
    const i = pila[lado]++;
    const Ta = T * 0.55;
    const forma = new THREE.Shape(a3(limpiar(encoger(pts, 0.15))));
    const g = new THREE.ExtrudeGeometry(forma, { depth: Ta - 0.01, bevelEnabled: true, bevelThickness: 0.005, bevelSize: 0.005, bevelSegments: 1, curveSegments: 1 });
    g.translate(0, 0, -(Ta - 0.01) / 2);
    const m = new THREE.Mesh(g, tinte(a.tinte));
    m.position.z = -(T / 2 + Ta / 2 + i * Ta) + 0.002 - (k.aletasSeparacion || 0) / U;
    const c2 = new THREE.Mesh(g, materialCanto(a.tinte?.startsWith('#') ? a.tinte : '#9ab8ff', 1.1));
    c2.position.copy(m.position);
    c2.userData.sinSombra = true;
    c2.renderOrder = 6;
    interior.add(m, c2);
  }

  // 8. Cuadros de color incrustados (Arcoíris)
  for (const [x, y, col] of tx.cuadros || []) {
    const lado = 3.6 / U;
    const m = new THREE.Mesh(new RoundedBoxGeometry(lado, lado, T * 0.9, 2, 0.008), tinte(col, true));
    m.position.set((x - cx) / U, (yb - y) / U, 0);
    m.rotation.z = -0.32;
    interior.add(m);
  }

  // 9. Soporte (Diamond): marco negro con centro de color que abraza la pieza
  if (k.soporte) {
    const Tm = T * 2;
    const marco = new THREE.Mesh(new THREE.ExtrudeGeometry(new THREE.Shape(a3(k.soporte)), { depth: Tm, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.008, bevelSegments: 1 }), M.laca('#08090c'));
    marco.geometry.translate(0, 0, -Tm / 2);
    const cxs = k.soporte.reduce((s, p) => s + p[0], 0) / k.soporte.length, cys = k.soporte.reduce((s, p) => s + p[1], 0) / k.soporte.length;
    const dentro = k.soporte.map(([x, y]) => [cxs + (x - cxs) * 0.8, cys + (y - cys) * 0.8]);
    const centro = new THREE.Mesh(new THREE.ExtrudeGeometry(new THREE.Shape(a3(dentro)), { depth: Tm + 0.02, bevelEnabled: false }), tinte('color', true));
    centro.geometry.translate(0, 0, -(Tm + 0.02) / 2);
    interior.add(marco, centro);
  }

  // 10. Aro de madera (Saturno): el disco entra en su ranura y el aro se apoya plano sobre la placa
  if (k.anillo) {
    const { cx: ax, cy: ay, r0, r1, a0, a1, doble, escalon = 0 } = k.anillo;
    const aro = (fin, grosor) => {
      const pts = [];
      for (let t = 0; t <= 96; t++) { const a = THREE.MathUtils.degToRad(a0 + ((fin - a0) * t) / 96); pts.push([ax + Math.cos(a) * r1, ay - Math.sin(a) * r1]); }
      for (let t = 96; t >= 0; t--) { const a = THREE.MathUtils.degToRad(a0 + ((fin - a0) * t) / 96); pts.push([ax + Math.cos(a) * r0, ay - Math.sin(a) * r0]); }
      let anillo = interseccion(pts, rect(-100, -100, 200, yb - 1.4));
      anillo = anillo.map(([x, y]) => [x, y > yb - 1.45 ? yb : y]);
      const forma = new THREE.Shape(a3(limpiar(anillo)));
      let g = new THREE.ExtrudeGeometry(forma, { depth: grosor, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.01, bevelSegments: 3, curveSegments: 1 });
      g.translate(0, 0, -grosor / 2);
      return toCreasedNormals(g, Math.PI / 5);
    };
    const madera = M.madera(k.madera || 'teca');
    if (doble) {
      // dos aros de madera, uno delante y otro detrás, con el disco atrapado entre ellos (vista lateral de las fotos);
      // el de atrás termina un poco más arriba y forma el escalón del extremo derecho
      const Ta = T * 0.95;
      for (const [lado, fin] of [[1, a1], [-1, a1 + escalon]]) {
        const m = new THREE.Mesh(aro(fin, Ta), madera);
        m.position.z = lado * (T / 2 + Ta / 2 - 0.002);
        interior.add(m);
      }
    } else interior.add(new THREE.Mesh(aro(a1, T * 2.6), madera));
  }

  // plano con el grabado sobre una cara: la textura usa las mismas coordenadas de cuadrícula que el calco
  const esperas = [];
  const planoGrabado = (forma, imp, z) => {
    const tex = new THREE.CanvasTexture(imp.canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 16;
    esperas.push(imp.listo.then(() => { tex.needsUpdate = true; }));
    const geo = new THREE.ShapeGeometry(forma);
    const pos = geo.attributes.position;
    const uv = new Float32Array(pos.count * 2);
    for (let i = 0; i < pos.count; i++) {
      uv[i * 2] = (pos.getX(i) * U + cx) / 80;
      uv[i * 2 + 1] = 1 - (yb - pos.getY(i) * U) / 80;
    }
    geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    const plano = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, toneMapped: false }));
    plano.position.z = z;
    plano.userData.sinSombra = true;
    plano.renderOrder = 8;
    interior.add(plano);
    return plano;
  };

  // 10b. Piezas que van delante del cuerpo (la pistola roja de Petromán): acrílico de color con su propio grabado
  for (const [i, ex] of (k.extras || []).entries()) {
    const pts = limpiar(ex.medio ? muestrear(desdeMedio(ex.eje, ex.medio)) : muestrear(ex.c));
    const Te = (ex.grosor || 4) / U;
    const forma = new THREE.Shape(a3(limpiar(encoger(pts, 0.3))));
    let g = new THREE.ExtrudeGeometry(forma, { depth: Te - 0.024, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.012, bevelSegments: 3, curveSegments: 1 });
    g.translate(0, 0, -(Te - 0.024) / 2);
    g = toCreasedNormals(g, Math.PI / 5);
    let mat;
    if (ex.tinte === 'cristal') mat = [M.acrilico(), M.acrilicoBisel()];
    else {
      mat = M.acrilicoColor(ex.tinte);
      mat.transmission = 0.16; mat.roughness = 0.035; mat.clearcoat = 1; mat.clearcoatRoughness = 0.02; mat.emissiveIntensity = 0.55; mat.envMapIntensity = 1.8;
    }
    const z = (ex.z || 0) / U;
    const m = new THREE.Mesh(g, mat);
    m.position.z = z;
    interior.add(m);
    if (modo === 'foto' && ex.textos) planoGrabado(new THREE.Shape(a3(limpiar(encoger(pts, 0.4)))), grabado(`${slug}#${i}`, ex.textos, { c: ex.c, faceta: 0.4 }), z + Te / 2 + 0.0015);
  }

  // 10c. Tubos metálicos (la manguera de la pistola): cromo, con anillos de resorte enrollados
  for (const tb of k.tubos || []) {
    const curva = new THREE.CatmullRomCurve3(tb.p.map(([x, y, z]) => new THREE.Vector3((x - cx) / U, (yb - y) / U, (z || 0) / U)));
    const r = (tb.r || 1) / U;
    const metal = tb.metal === 'bronce' ? M.metal('#b59a62', 0.22) : M.cromo();
    interior.add(new THREE.Mesh(new THREE.TubeGeometry(curva, 64, r, 24, false), metal));
    const punta = new THREE.Mesh(new THREE.SphereGeometry(r, 20, 12), metal);
    punta.position.copy(curva.getPoint(1));
    interior.add(punta);
    const n = tb.anillos || 0;
    for (let j = 1; j <= n; j++) {
      const t = (tb.desde ?? 0.1) + ((tb.hasta ?? 0.6) - (tb.desde ?? 0.1)) * (j / (n + 1));
      const aroR = new THREE.Mesh(new THREE.TorusGeometry(r * 1.12, r * 0.16, 8, 32), metal);
      aroR.position.copy(curva.getPoint(t));
      aroR.lookAt(aroR.position.clone().add(curva.getTangent(t)));
      interior.add(aroR);
    }
  }

  // 11. Grabado: texto escrito + logos (o texto editable en el personalizador)
  let grabadoEd = null, listo = Promise.resolve();
  if (modo === 'foto') {
    planoGrabado(formaCara, grabado(slug), T / 2 + 0.0015);
    listo = Promise.all(esperas);
  } else {
    grabadoEd = crearGrabado(formaCara, { texto: [0.14, 0.2, 0.72, 0.62] });
    grabadoEd.plano.position.z = T / 2 + 0.0015;
    grabadoEd.plano.renderOrder = 8;
    interior.add(grabadoEd.plano);
  }

  // 12. Base centrada (siempre con la cara superior en y = 0, donde apoya la pieza)
  const tipoBase = k.tipo || 'espejo';
  const matEspejo = M.espejo(k.colorBase || colorHex(foto || 'azul', 'metal'));
  const matClaro = M.acrilico();
  let barra = null;
  // losa con cantos pulidos: caras de arriba y abajo transparentes, laterales y chaflán con el material que destella
  const losa = (w, h, d, { ch = 0.016, radio = 0, octo = 0, mat = null } = {}) => {
    const iw = w / 2 - ch, id = d / 2 - ch;
    const forma = new THREE.Shape();
    if (octo > 0) {
      const o = Math.min(octo, iw * 0.5, id * 0.5);
      forma.moveTo(-iw + o, -id); forma.lineTo(iw - o, -id); forma.lineTo(iw, -id + o); forma.lineTo(iw, id - o);
      forma.lineTo(iw - o, id); forma.lineTo(-iw + o, id); forma.lineTo(-iw, id - o); forma.lineTo(-iw, -id + o); forma.closePath();
    } else if (radio > 0) {
      const r = Math.min(radio, iw, id);
      forma.moveTo(-iw + r, -id); forma.lineTo(iw - r, -id); forma.quadraticCurveTo(iw, -id, iw, -id + r); forma.lineTo(iw, id - r);
      forma.quadraticCurveTo(iw, id, iw - r, id); forma.lineTo(-iw + r, id); forma.quadraticCurveTo(-iw, id, -iw, id - r);
      forma.lineTo(-iw, -id + r); forma.quadraticCurveTo(-iw, -id, -iw + r, -id);
    } else { forma.moveTo(-iw, -id); forma.lineTo(iw, -id); forma.lineTo(iw, id); forma.lineTo(-iw, id); forma.closePath(); }
    const g = new THREE.ExtrudeGeometry(forma, { depth: Math.max(0.002, h - ch * 2), bevelEnabled: ch > 0, bevelThickness: ch, bevelSize: ch, bevelSegments: 1, curveSegments: 10 });
    g.translate(0, 0, ch);
    g.rotateX(-Math.PI / 2);
    return new THREE.Mesh(g, mat || [M.acrilico(), M.acrilicoBisel({ lechoso: 0.86 })]);
  };
  const poner = (m, yAbajo) => { m.position.y += yAbajo; interior.add(m); return m; };
  // ancho de la base: el del taller (pulgadas) si está, si no el de la foto
  const W = k.cdr?.base ? (k.cdr.base * k.cdr.escala) / U : k.b ? ((k.b[1] - k.b[0]) / U) * 0.96 : 1;
  const ranura = (largo) => poner(new THREE.Mesh(new THREE.BoxGeometry(largo, 0.004, T * 1.45), new THREE.MeshStandardMaterial({ color: '#140906', roughness: 0.9 })), 0.0012);
  if (!sinBase && tipoBase === 'bloque') {
    // bloque macizo de madera con ranura: la pieza entra hasta media altura (Pico Duarte)
    const bl = k.bloque || {};
    const hb = (bl.alto ?? 9) / U, D = (bl.fondo ?? 7) / U, Wb = bl.ancho ? bl.ancho / U : W;
    poner(losa(Wb, hb, D, { ch: 0.012, mat: M.madera(bl.madera || 'sapelli') }), -hb);
    ranura(Wb * 0.985);
  } else if (!sinBase && tipoBase === 'poste') {
    // poste cromado sobre placa de acrílico con tornillos en las esquinas y texto impreso (Rombo 5S)
    const po = k.poste || {};
    const hp = (po.alto ?? 7) / U, rp = (po.radio ?? 1.15) / U, Wb = (po.ancho ?? 36) / U, Db = (po.fondo ?? 16) / U, hb = (po.grueso ?? 2.4) / U;
    const cromo = M.cromo();
    const tubo = new THREE.Mesh(new THREE.CylinderGeometry(rp, rp, hp, 48), cromo);
    tubo.position.y = -hp / 2;
    interior.add(tubo);
    const brida = new THREE.Mesh(new THREE.CylinderGeometry(rp * 1.5, rp * 1.65, 0.014, 48), cromo);
    brida.position.y = -hp + 0.007;
    interior.add(brida);
    poner(losa(Wb, hb, Db, { ch: 0.012, radio: 1.6 / U }), -hp - hb);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      const t = new THREE.Mesh(new THREE.CylinderGeometry(0.62 / U, 0.62 / U, 0.012, 24), cromo);
      t.position.set(sx * (Wb / 2 - 1.8 / U), -hp + 0.006, sz * (Db / 2 - 1.8 / U));
      interior.add(t);
    }
    if (po.texto) {
      const c = document.createElement('canvas');
      c.width = 2048; c.height = 256;
      const g = c.getContext('2d');
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      esperas.push(fuentesGrabado().then(() => document.fonts?.load('700 40px "Jost"')).catch(() => null).then(() => {
        g.font = '700 150px "Jost", sans-serif';
        g.textAlign = 'center'; g.textBaseline = 'middle';
        g.fillStyle = TINTAS.n;
        const e = Math.min(1, 1950 / g.measureText(po.texto).width);
        g.font = `700 ${150 * e}px "Jost", sans-serif`;
        g.fillText(po.texto, 1024, 128);
        tex.needsUpdate = true;
      }));
      const plano = new THREE.Mesh(new THREE.PlaneGeometry(Wb * 0.86, (Wb * 0.86) / 8), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, toneMapped: false }));
      plano.rotation.x = -Math.PI / 2;
      plano.position.set(0, -hp + 0.002, Db * 0.24);
      plano.renderOrder = 8;
      interior.add(plano);
    }
  } else if (!sinBase && tipoBase === 'pedestal') {
    // caja negra laqueada de esquinas achaflanadas, zócalo y tapa de espejo dorado (Ficha de póker)
    const pe = k.pedestal || {};
    const hb = (pe.alto ?? 14) / U, Db = (pe.fondo ?? 11) / U, Wb = pe.ancho ? pe.ancho / U : W, ht = 0.9 / U, hz = 2.6 / U;
    const negro = M.laca('#07080b');
    poner(losa(Wb + 0.05, ht, Db + 0.05, { ch: 0.006, octo: 2.4 / U, mat: M.espejo('#e0b65a') }), -ht);
    poner(losa(Wb, hb, Db, { ch: 0.01, octo: 2.2 / U, mat: negro }), -ht - hb);
    poner(losa(Wb + 3.2 / U, hz, Db + 3.2 / U, { ch: 0.014, octo: 3 / U, mat: negro }), -ht - hb - hz);
  } else if (!sinBase && (tipoBase === 'madera' || tipoBase === 'madera-negra')) {
    // barra de madera con el canto superior achaflanado (Mapa RD); con placa negra encima (Petromán)
    const md = k.maderaBase || {};
    const hb = (md.alto ?? 5) / U, Db = (md.fondo ?? 9) / U, Wb = md.ancho ? md.ancho / U : W;
    if (tipoBase === 'madera-negra') {
      const hn = 0.8 / U;
      poner(losa(Wb * 0.86, hn, Db * 0.82, { ch: 0.004, mat: M.laca('#050507') }), -hn);
      poner(losa(Wb, hb, Db, { ch: 0.02, mat: M.madera(md.madera || 'caoba') }), -hn - hb);
    } else {
      poner(losa(Wb, hb, Db, { ch: 0.024, mat: M.madera(md.madera || 'natural') }), -hb);
      ranura(Wb * 0.5);
    }
  } else if (!sinBase) {
    const esc = tipoBase === 'escalonada';
    const D = Math.max(T * 3.2, esc ? W * 0.5 : 0.42);
    const hb = 3.2 / U, hp = 3.4 / U;
    if (!k.anillo) {
      if (tipoBase === 'clara') poner(losa(W, hb, D), -hb);
      else {
        barra = new THREE.Mesh(new RoundedBoxGeometry(W, hb, D, 2, 0.02), tipoBase === 'oscura' ? M.espejo('#111217') : matEspejo);
        barra.position.y = -hb / 2;
        interior.add(barra);
      }
    }
    const [px, pz] = k.placa ? [k.placa[0] / U, k.placa[1] / U] : [0.1, 0.14];
    const capas = esc ? [[W + 0.16, hp, D + 0.18], [W + 0.34, hp * 0.9, D + 0.36]] : [[W + px, hp, D + pz]];
    let y = k.anillo ? 0 : -hb;
    for (const [w, h, d] of capas) {
      poner(losa(w, h, d, { ch: 0.022 }), y - h);
      y -= h;
    }
  }
  // con color de barra propio (Micrófono: vino) la base no sigue al selector de color
  const baseCambia = barra && !k.colorBase && (tipoBase === 'espejo' || tipoBase === 'escalonada');

  return {
    interior, grabado: grabadoEd, listo,
    aplicarColor(clave, animar) {
      const c = COLORES[clave] || COLORES.transparente;
      if (baseCambia) {
        if (clave === 'transparente') barra.material = matClaro;
        else { barra.material = matEspejo; tweenColor(matEspejo.color, c.metal, animar); }
      }
      const t = new THREE.Color('#d4eef7').lerp(new THREE.Color(clave === 'transparente' ? '#d4eef7' : c.hex), 0.25);
      tweenColor(matCuerpo.attenuationColor, '#' + t.getHexString(), animar);
      tweenColor(matBisel.attenuationColor, '#' + t.getHexString(), animar);
      const luz = new THREE.Color('#c4f1ff').lerp(new THREE.Color(clave === 'transparente' ? '#c4f1ff' : c.metal), 0.7);
      tweenColor(matCanto.uniforms.uColor.value, '#' + luz.getHexString(), animar);
      for (const { mat, claro } of coloreables) {
        const base = new THREE.Color(clave === 'transparente' ? colorHex('azul') : c.hex);
        if (claro) base.offsetHSL(0.02, 0.05, 0.16);
        tweenColor(mat.color, '#' + base.getHexString(), animar);
        tweenColor(mat.attenuationColor, '#' + base.getHexString(), animar);
        if (mat.emissive) tweenColor(mat.emissive, '#' + base.clone().multiplyScalar(0.28).getHexString(), animar);
      }
    }
  };
}

// contorno en cuadrícula y línea de base (lo usa tools/cdr para encajar los vectores del taller)
export function contornoCalco(slug) {
  const k = CALCOS_RECT[slug];
  const cont = contornoPieza(k);
  return { cont, yb: k.anillo ? k.anillo.cy + k.anillo.r1 : k.y ?? Math.max(...cont.map((p) => p[1])) };
}

export function siluetaFrontal(slug) {
  const k = CALCOS_RECT[slug];
  const cont = contornoPieza(k);
  const xs = cont.map((p) => p[0]), ys = cont.map((p) => p[1]);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  const e = Math.min(40 / (x1 - x0), 44 / (y1 - y0));
  const ox = 24 - ((x0 + x1) / 2) * e, oy = 3 - y0 * e;
  return `<svg viewBox="0 0 48 50" aria-hidden="true"><path d="M${cont.map(([x, y]) => `${(x * e + ox).toFixed(1)},${(y * e + oy).toFixed(1)}`).join('L')}Z"/></svg>`;
}
