// Piezas comunes de los modelos fieles: materiales, torno con medidas tomadas de las láminas aprobadas,
// siluetas medidas (asas, alas), bases y texturas pintadas para incrustaciones y grabados.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { MEDIDAS } from './medidas.js';
import { texturaMadera } from '../materiales.js';

export { THREE, RoundedBoxGeometry, mergeGeometries, MEDIDAS };
export const conReflejo = (m, k) => conEnv(m, k);

/* ---------- Reflejo de estudio claro ---------- */
// Las fotos de catálogo se toman en un estudio gris claro: el metal refleja piso y paredes claras con
// softboxes blancos y tiras oscuras que marcan el volumen. El escenario de la web es oscuro; si el metal
// reflejara eso, los cuencos y caras que miran abajo saldrían negros. Por eso los modelos fieles llevan
// su propio reflejo (equirectangular pintado), igual en cualquier fondo.
let envClaroTex = null;
export function envClaro() {
  if (envClaroTex) return envClaroTex;
  const c = document.createElement('canvas');
  c.width = 1024; c.height = 512;
  const g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, 512);
  gr.addColorStop(0, '#f4f4f6'); gr.addColorStop(0.22, '#b3b2b4'); gr.addColorStop(0.44, '#8a898b');
  gr.addColorStop(0.5, '#7a797b'); gr.addColorStop(0.56, '#9a9896'); gr.addColorStop(1, '#c4c1bd');
  g.fillStyle = gr; g.fillRect(0, 0, 1024, 512);
  // softboxes grandes y nítidos (cenital, cuatro verticales, uno bajo al frente) y tiras negras entre ellos:
  // el contraste es lo que hace que el metal pulido se lea como metal y no como plástico
  g.fillStyle = '#ffffff';
  g.fillRect(0, 0, 1024, 70);
  for (const x of [110, 365, 620, 880]) g.fillRect(x, 80, 70, 190);
  g.fillRect(455, 285, 120, 30);
  g.fillStyle = '#0c0c0e';
  for (const x of [235, 495, 750, 1000]) g.fillRect(x, 100, 40, 200);
  envClaroTex = new THREE.CanvasTexture(c);
  envClaroTex.mapping = THREE.EquirectangularReflectionMapping;
  envClaroTex.colorSpace = THREE.SRGBColorSpace;
  envClaroTex.userData.compartida = true;
  return envClaroTex;
}
const conEnv = (m, k = 1) => { m.envMap = envClaro(); m.envMapIntensity = k; return m; };

/* ---------- Materiales ---------- */
export const ORO = '#f2c25c';
export const PLATA = '#dfe3e8';
const cache = {};
const una = (k, f) => cache[k] || (cache[k] = f());

export const mat = {
  // metal fundido o laminado, pulido (copas y figuras)
  oro: (rug = 0.18) => conEnv(new THREE.MeshPhysicalMaterial({ color: ORO, metalness: 1, roughness: rug, clearcoat: 0.5, clearcoatRoughness: 0.12 }), 1.15),
  // metal cepillado para caras planas (medallones, escudos): refleja difuso y no se ve negro de frente
  oroCepillado: () => conEnv(new THREE.MeshPhysicalMaterial({ color: ORO, metalness: 1, roughness: 0.42, clearcoat: 0.3, clearcoatRoughness: 0.3 }), 1.25),
  plataCepillada: () => conEnv(new THREE.MeshPhysicalMaterial({ color: PLATA, metalness: 1, roughness: 0.4, clearcoat: 0.3, clearcoatRoughness: 0.3 }), 1.25),
  plata: (rug = 0.16) => conEnv(new THREE.MeshPhysicalMaterial({ color: PLATA, metalness: 1, roughness: rug, clearcoat: 0.5, clearcoatRoughness: 0.1 }), 1.1),
  // metal con textura pintada (incrustaciones plata sobre oro, chevrones…): color = mapa, rugosidad pareja
  pintado: (map, rug = 0.18, extra = {}) => conEnv(new THREE.MeshPhysicalMaterial({ map, color: '#ffffff', metalness: 1, roughness: rug, clearcoat: 0.5, clearcoatRoughness: 0.12, ...extra }), 1.15),
  // bloque negro de las bases (mármol sintético pulido)
  negro: () => conEnv(new THREE.MeshPhysicalMaterial({ color: '#111214', roughness: 0.32, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.06 }), 0.8),
  negroMate: () => new THREE.MeshPhysicalMaterial({ color: '#141416', roughness: 0.6, metalness: 0, envMapIntensity: 0.5 }),
  laca: (hex) => new THREE.MeshPhysicalMaterial({ color: hex, roughness: 0.22, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.04, envMapIntensity: 1 }),
  // columnas de papel metalizado (rojo, azul, verde…) con brillo tornasol
  foil: (map) => conEnv(new THREE.MeshPhysicalMaterial({ map, color: '#ffffff', metalness: 0.55, roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.04, emissive: '#ffffff', emissiveMap: map, emissiveIntensity: 0.18 }), 1.2),
  madera: (tipo = 'caoba', rug = 0.3) => conEnv(new THREE.MeshPhysicalMaterial({ map: texturaMadera(tipo), roughness: rug, clearcoat: 1, clearcoatRoughness: 0.06 }), 0.8)
};

/* ---------- Medidas de las láminas ---------- */
// Perfil del cuerpo entre las alturas y0 e y1 (0 abajo, 1 arriba) de una vista, como puntos [radio, y]
export function perfil(slug, { vista = 0, y0 = 0, y1 = 1, paso = 1, escalaR = 1, minR = 0.002, suavizar = 1 } = {}) {
  const p = MEDIDAS[slug][vista].p;
  const n = p.length;
  const out = [];
  for (let i = 0; i < n; i += paso) {
    const y = i / (n - 1);
    if (y < y0 - 1e-6 || y > y1 + 1e-6) continue;
    let r = 0, c = 0;
    for (let k = -suavizar; k <= suavizar; k++) { const q = p[Math.min(n - 1, Math.max(0, i + k))]; r += q[0]; c++; }
    out.push([Math.max(minR, (r / c) * escalaR), y]);
  }
  return out;
}
// radio medido a una altura
export function radio(slug, y, vista = 0) {
  const p = MEDIDAS[slug][vista].p;
  return p[Math.round(Math.min(1, Math.max(0, y)) * (p.length - 1))][0];
}
// siluetas medidas fuera del cuerpo (asas, alas, figuras) que caen en el rectángulo pedido
export function siluetas(slug, { vista = 0, x0 = -9, x1 = 9, y0 = 0, y1 = 1, minArea = 0 } = {}) {
  const out = [];
  for (const pol of MEDIDAS[slug][vista].s) {
    let cx = 0, cy = 0;
    for (const [x, y] of pol) { cx += x; cy += y; }
    cx /= pol.length; cy /= pol.length;
    if (cx < x0 || cx > x1 || cy < y0 || cy > y1) continue;
    if (Math.abs(area(pol)) < minArea) continue;
    out.push(pol);
  }
  return out;
}
export function area(pol) { let a = 0; for (let i = 0; i < pol.length; i++) { const [x1, y1] = pol[i], [x2, y2] = pol[(i + 1) % pol.length]; a += x1 * y2 - x2 * y1; } return a / 2; }
export function forma(pol) {
  const s = new THREE.Shape();
  pol.forEach(([x, y], k) => (k ? s.lineTo(x, y) : s.moveTo(x, y)));
  s.closePath();
  return s;
}
// suaviza un polígono (Chaikin) para que las asas no queden escalonadas
export function suavizarPol(pol, veces = 2) {
  let p = pol;
  for (let v = 0; v < veces; v++) {
    const q = [];
    for (let i = 0; i < p.length; i++) {
      const a = p[i], b = p[(i + 1) % p.length];
      q.push([a[0] * 0.75 + b[0] * 0.25, a[1] * 0.75 + b[1] * 0.25], [a[0] * 0.25 + b[0] * 0.75, a[1] * 0.25 + b[1] * 0.75]);
    }
    p = q;
  }
  return p;
}

/* ---------- Geometría ---------- */
// Torno con UV por altura (v = altura relativa), así las texturas pintadas caen a la altura correcta
export function torno(pts, material, { seg = 96, y0, y1, fase = 0, caras = 0 } = {}) {
  const vs = pts.map(([r, y]) => new THREE.Vector2(Math.max(0.0005, r), y));
  const g = new THREE.LatheGeometry(vs, caras || seg, fase);
  const lo = y0 ?? Math.min(...pts.map((p) => p[1])), hi = y1 ?? Math.max(...pts.map((p) => p[1]));
  const pos = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < pos.count; i++) uv.setY(i, (pos.getY(i) - lo) / (hi - lo || 1));
  g.computeVertexNormals();
  return new THREE.Mesh(g, material);
}
// Torno con relieve: r(θ, y) = r · (1 + f(θ, y)). f devuelve la variación (estrías, gajos, facetas)
export function tornoRelieve(pts, material, f, { seg = 192, y0, y1 } = {}) {
  const lo = y0 ?? Math.min(...pts.map((p) => p[1])), hi = y1 ?? Math.max(...pts.map((p) => p[1]));
  const pos = [], uv = [], idx = [];
  const n = pts.length;
  for (let j = 0; j < n; j++) {
    const [r, y] = pts[j];
    const v = (y - lo) / (hi - lo || 1);
    for (let i = 0; i <= seg; i++) {
      const u = i / seg, th = u * Math.PI * 2;
      const rr = Math.max(0.0005, r * (1 + f(th, v, y)));
      pos.push(Math.sin(th) * rr, y, Math.cos(th) * rr);
      uv.push(u, v);
    }
  }
  for (let j = 0; j < n - 1; j++) for (let i = 0; i < seg; i++) {
    const a = j * (seg + 1) + i, b = a + seg + 1;
    idx.push(a, a + 1, b, b, a + 1, b + 1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return new THREE.Mesh(g, material);
}
// Extrusión centrada en z con bisel redondo
export function extruir(shape, prof, bisel = 0, curvas = 24) {
  const g = new THREE.ExtrudeGeometry(shape, { depth: prof, bevelEnabled: bisel > 0, bevelThickness: bisel, bevelSize: bisel * 0.8, bevelSegments: 4, curveSegments: curvas });
  g.translate(0, 0, -prof / 2);
  g.computeVertexNormals();
  return g;
}
// Bloque de base con canto biselado (las bases negras de las copas)
export function bloque(w, h, d, material, { radio = 0.006, y = 0 } = {}) {
  const m = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, radio), material);
  m.position.y = y + h / 2;
  return m;
}
// Bloque con bisel inclinado arriba (chaflán), como las bases de mármol con tapa biselada
export function bloqueChaflan(w, h, d, chaflan, material, { y = 0 } = {}) {
  const hw = w / 2, hd = d / 2, c = chaflan;
  const s = new THREE.Shape();
  // perfil en x (se extruye en z y se recorta luego con otra vista: aquí sencillo con torno de 4 caras)
  const pts = [[0, 0], [hw * Math.SQRT2, 0], [hw * Math.SQRT2, h - c], [(hw - c) * Math.SQRT2, h], [0, h]];
  const g = new THREE.LatheGeometry(pts.map(([r, yy]) => new THREE.Vector2(r, yy)), 4, Math.PI / 4);
  g.scale(1, 1, d / w);
  g.translate(0, y, 0);
  g.computeVertexNormals();
  const m = new THREE.Mesh(g.toNonIndexed(), material);
  m.geometry.computeVertexNormals();
  void s;
  return m;
}

/* ---------- Texturas pintadas ---------- */
export function pintar(w, h, dibujar, { repetirX = false } = {}) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  dibujar(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  if (repetirX) t.wrapS = THREE.RepeatWrapping;
  return t;
}
export const una_ = una;
