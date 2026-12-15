// Trofeos de columnas (1, 2, 3, 4 y columna ancha), con las medidas de sus láminas aprobadas.
// Unidades: alto total = 1. Frente a +z.
import { THREE, mat, ORO, torno, tornoRelieve, extruir, forma, pintar, RoundedBoxGeometry } from './comun.js';
import * as FIG from './figuras.js';

/* ---------- Piezas comunes ---------- */
const cacheFoil = {};
// papel metalizado arrugado de las columnas: vetas verticales con brillos
function texFoil(hex) {
  if (cacheFoil[hex]) return cacheFoil[hex];
  const t = pintar(256, 1024, (c, w, h) => {
    c.fillStyle = hex; c.fillRect(0, 0, w, h);
    const col = new THREE.Color(hex);
    for (let i = 0; i < 900; i++) {
      const claro = Math.random() < 0.5;
      const k = claro ? 1.6 + Math.random() : 0.35 + Math.random() * 0.3;
      c.fillStyle = `rgba(${Math.min(255, col.r * 255 * k)},${Math.min(255, col.g * 255 * k)},${Math.min(255, col.b * 255 * k)},${0.25 + Math.random() * 0.4})`;
      const x = Math.random() * w, y = Math.random() * h, l = 20 + Math.random() * 90;
      c.beginPath(); c.moveTo(x, y); c.lineTo(x + (Math.random() - 0.5) * 30, y + l); c.lineTo(x + 6 + Math.random() * 10, y + l * 0.6); c.closePath(); c.fill();
    }
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  cacheFoil[hex] = t;
  return t;
}
// columna: tubo de foil con anillos dorados arriba y abajo (redonda o cuadrada con cantoneras)
function columna(r, y0, y1, hex, { cuadrada = false, oro } = {}) {
  const g = new THREE.Group();
  const h = y1 - y0;
  const tex = texFoil(hex).clone(); tex.needsUpdate = true;
  tex.repeat.set(cuadrada ? 1 : 2, Math.max(1, h / (r * 6)));
  const foil = mat.foil(tex);
  const geo = cuadrada ? new RoundedBoxGeometry(r * 2, h, r * 2, 2, r * 0.08) : new THREE.CylinderGeometry(r, r, h, 40, 1, true);
  const c = new THREE.Mesh(geo, foil);
  c.position.y = y0 + h / 2;
  g.add(c);
  if (cuadrada) {
    // cantoneras doradas en las cuatro aristas
    for (const [sx, sz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
      const e = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.09, r * 0.09, h, 8), oro);
      e.position.set(sx * r, y0 + h / 2, sz * r);
      g.add(e);
    }
  }
  for (const y of [y0, y1]) {
    const a = torno([[r * 1.02, -0.008], [r * 1.18, -0.004], [r * 1.18, 0.004], [r * 1.02, 0.008]].map(([rr, yy]) => [rr, yy + y]), oro, { caras: cuadrada ? 4 : 64, fase: Math.PI / 4 });
    if (cuadrada) a.scale.set(1.414, 1, 1.414);
    g.add(a);
  }
  return g;
}
// tabla de madera con canto biselado; hexagonal si se pide
function tabla(w, h, d, y, { hex = false, borde = null } = {}) {
  const madera = mat.madera('caoba', 0.25);
  let m;
  if (hex) {
    const s = new THREE.Shape();
    for (let k = 0; k < 6; k++) { const a = (k / 6) * Math.PI * 2 + Math.PI / 6; const p = [Math.cos(a) * w / 2, Math.sin(a) * d / 2]; k ? s.lineTo(...p) : s.moveTo(...p); }
    s.closePath();
    m = new THREE.Mesh(extruir(s, h * 0.7, h * 0.15, 6), madera);
    m.rotation.x = -Math.PI / 2;
    m.position.y = y + h / 2;
  } else {
    m = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, Math.min(h * 0.25, 0.006)), madera);
    m.position.y = y + h / 2;
  }
  const g = new THREE.Group();
  g.add(m);
  if (borde) {
    const b = m.clone();
    b.material = mat.laca(borde);
    b.scale.set(1.004, 0.3, 1.004);
    b.position.y = y + h * 0.82;
    g.add(b);
  }
  return g;
}
// remate dorado con alas (los adornos de las esquinas): poste, perilla y dos alas hacia arriba
function remate(oro, alto = 0.06) {
  const g = new THREE.Group();
  g.add(torno([[0.008, 0], [0.008, alto * 0.08], [0.004, alto * 0.12], [0.003, alto * 0.45], [0.007, alto * 0.5], [0.003, alto * 0.55], [0.001, alto * 0.56]], oro));
  const s = new THREE.Shape();
  s.moveTo(0, 0); s.bezierCurveTo(alto * 0.15, alto * 0.05, alto * 0.25, alto * 0.3, alto * 0.18, alto * 0.5); s.bezierCurveTo(alto * 0.12, alto * 0.32, alto * 0.06, alto * 0.18, 0, alto * 0.1);
  for (const lado of [1, -1]) {
    const a = new THREE.Mesh(extruir(s, alto * 0.04, alto * 0.01, 8), oro);
    a.scale.x = lado;
    a.position.y = alto * 0.45;
    g.add(a);
  }
  return g;
}
// copa plateada pequeña con asas finas (la que va sobre las columnas)
function copita(r, y0, alto, material) {
  const g = new THREE.Group();
  const k = alto;
  g.add(tornoRelieve([[r * 0.55, y0], [r * 0.6, y0 + k * 0.03], [r * 0.3, y0 + k * 0.06], [r * 0.18, y0 + k * 0.12], [r * 0.16, y0 + k * 0.25], [r * 0.3, y0 + k * 0.3],
    [r * 0.2, y0 + k * 0.34], [r * 0.35, y0 + k * 0.4], [r * 0.6, y0 + k * 0.5], [r * 0.82, y0 + k * 0.65], [r * 0.95, y0 + k * 0.82], [r, y0 + k * 0.97], [r * 1.04, y0 + k]], material,
    (th, v) => (v > 0.55 && v < 0.95 ? -0.04 * (0.5 + 0.5 * Math.cos(16 * th)) : 0)));
  for (const lado of [1, -1]) {
    const curva = new THREE.CatmullRomCurve3([[r * 0.7, y0 + k * 0.55], [r * 1.25, y0 + k * 0.62], [r * 1.35, y0 + k * 0.82], [r * 1.0, y0 + k * 0.9]].map(([x, y]) => new THREE.Vector3(lado * x, y, 0)));
    g.add(new THREE.Mesh(new THREE.TubeGeometry(curva, 40, r * 0.06, 8), material));
  }
  return g;
}
// tapa/zócalo de la figura sobre la copita
const pedestal = (r, y, h, m) => torno([[r, y], [r, y + h * 0.5], [r * 0.7, y + h], [0.001, y + h]], m);

/* ---------- Trofeo columna ancha: moto de motocross sobre columna roja cuadrada ---------- */
function columnaAncha() {
  const oro = mat.oro(), plata = mat.plata();
  const g = new THREE.Group();
  g.add(tabla(0.3, 0.13, 0.17, 0));
  g.add(torno([[0.07, 0.13], [0.07, 0.145], [0.05, 0.16], [0.045, 0.175]], oro));
  g.add(columna(0.061, 0.175, 0.6, '#e3202f', { cuadrada: true, oro }));
  g.add(torno([[0.08, 0.6], [0.08, 0.612], [0.03, 0.625]], oro));
  g.add(copita(0.045, 0.625, 0.18, plata));
  g.add(pedestal(0.05, 0.805, 0.012, plata));
  const moto = FIG.motocross(plata);
  const caja = new THREE.Box3().setFromObject(moto);
  const s = 0.19 / (caja.max.y - caja.min.y);
  moto.scale.setScalar(s); moto.position.set(0, 0.815 - caja.min.y * s, 0);
  g.add(moto);
  for (const x of [-0.12, 0.12]) { const r = remate(oro, 0.1); r.position.set(x, 0.13, 0.03); g.add(r); }
  return g;
}

/* ---------- Trofeo de 1 columna: futbolista plateado sobre columna gris marmoleada ---------- */
function unaColumna() {
  const oro = mat.oro(), plata = mat.plata();
  const g = new THREE.Group();
  g.add(tabla(0.32, 0.115, 0.2, 0));
  g.add(torno([[0.06, 0.115], [0.06, 0.13], [0.045, 0.15], [0.05, 0.18], [0.04, 0.2], [0.075, 0.215]], oro));
  g.add(columna(0.066, 0.215, 0.705, '#6f747b', { oro }));
  g.add(torno([[0.075, 0.705], [0.083, 0.712], [0.083, 0.725], [0.06, 0.735], [0.03, 0.745], [0.001, 0.746]], oro));
  const f = FIG.conductor(plata);
  const caja = new THREE.Box3().setFromObject(f);
  const s = 0.25 / (caja.max.y - caja.min.y);
  f.scale.setScalar(s); f.rotation.y = 0.6; f.position.set(0, 0.745 - caja.min.y * s, 0);
  g.add(f);
  const r = remate(oro, 0.11); r.position.set(0.12, 0.115, 0.03); g.add(r);
  return g;
}

// Estructura de varias columnas entre dos tablas
function variasColumnas({ n, color, base, tabla2, alturas, figura, figAlto, giro = 0, hex = false, borde = null, fondo = 0.22 }) {
  const oro = mat.oro(), plata = mat.plata();
  const g = new THREE.Group();
  for (const [w, h, y, d] of base) g.add(tabla(w, h, d ?? fondo, y, { hex }));
  const [yc0, yc1] = alturas;
  const pos = n === 2 ? [[-0.11, 0], [0.11, 0]] : n === 3 ? [[-0.12, 0.05], [0.12, 0.05], [0, -0.075]] : [[-0.12, 0.06], [0.12, 0.06], [-0.12, -0.06], [0.12, -0.06]];
  for (const [x, z] of pos) {
    // campana dorada al pie de cada columna
    const pie = torno([[0.04, yc0 - 0.03], [0.04, yc0 - 0.025], [0.03, yc0 - 0.015], [0.026, yc0]], oro);
    pie.position.set(x, 0, z);
    g.add(pie);
    const c = columna(0.024, yc0, yc1, color, { oro });
    c.position.set(x, 0, z);
    g.add(c);
  }
  g.add(tabla(tabla2[0], tabla2[1], tabla2[2] ?? fondo, yc1, { hex, borde }));
  const yTop = yc1 + tabla2[1];
  // figurita pequeña entre las columnas (victoria alada) y remates con alas
  const peq = FIG.victoriaAlada(oro);
  const cp = new THREE.Box3().setFromObject(peq);
  const sp = 0.13 / (cp.max.y - cp.min.y);
  peq.scale.setScalar(sp); peq.position.set(0, base[base.length - 1][2] + base[base.length - 1][1] - cp.min.y * sp, 0);
  g.add(peq);
  const esquinas = n === 3 ? [[-0.14, 0.07], [0.14, 0.07], [0, -0.1]] : [[-0.14, 0.07], [0.14, 0.07]];
  for (const [x, z] of esquinas) { const r = remate(oro, 0.1); r.position.set(x, yTop, z); g.add(r); }
  // copa y figura
  g.add(copita(0.055, yTop, 0.2, plata));
  g.add(pedestal(0.06, yTop + 0.2, 0.012, plata));
  const f = figura === 'estilizada' ? FIG.estilizada(plata) : FIG.pateador(oro);
  const cf = new THREE.Box3().setFromObject(f);
  const s = figAlto / (cf.max.y - cf.min.y);
  f.scale.setScalar(s); f.rotation.y = giro; f.position.set(0, yTop + 0.212 - cf.min.y * s, 0);
  g.add(f);
  return g;
}

export const COLUMNAS = {
  'trofeos-columna-ancha': columnaAncha,
  'trofeos-de-1-columna': unaColumna,
  'trofeos-de-2-columnas': () => variasColumnas({
    n: 2, color: '#2c93f2', base: [[0.39, 0.06, 0, 0.24], [0.33, 0.04, 0.06, 0.2], [0.3, 0.03, 0.1, 0.18]], tabla2: [0.33, 0.035, 0.18],
    alturas: [0.13, 0.54], figAlto: 0.2, fondo: 0.18
  }),
  'trofeos-de-3-columnas': () => variasColumnas({
    n: 3, color: '#25c24c', base: [[0.38, 0.05, 0, 0.3], [0.33, 0.05, 0.05, 0.27]], tabla2: [0.37, 0.035, 0.3],
    alturas: [0.1, 0.49], figura: 'estilizada', figAlto: 0.22, hex: true, borde: '#5b2a8a', fondo: 0.27
  }),
  'trofeos-de-4-columnas': () => variasColumnas({
    n: 4, color: '#e4202f', base: [[0.38, 0.06, 0, 0.26], [0.34, 0.07, 0.06, 0.22]], tabla2: [0.34, 0.035, 0.22],
    alturas: [0.13, 0.585], figAlto: 0.17, fondo: 0.22
  })
};
