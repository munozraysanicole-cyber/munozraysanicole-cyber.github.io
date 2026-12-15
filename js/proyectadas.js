// Copas, trofeos de columnas y placas con la foto real como piel.
// El volumen sale de la silueta de la foto (cuerpos de revolución medidos fila a fila, bloques, columnas
// y recortes extruidos para asas y figuras) y la foto se proyecta de frente sobre todo el modelo.
import * as THREE from 'three';
import polygonClipping from 'polygon-clipping';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { texturaMadera, tweenColor } from './materiales.js';
import gsap from 'gsap';
import { COLORES } from './config.js';
import { muestrear, encoger } from './acrilico.js';
import { CALCOS_TROFEOS, CALCOS_PLACAS } from './calcos-trofeos.js';

const S = 0.1; // unidad de cuadrícula -> unidad 3D

export const tieneFoto3D = (slug) => Boolean(CALCOS_TROFEOS[slug] || CALCOS_PLACAS[slug]);

// Caja aproximada de las placas con silueta automática (para escalar antes de leer la foto)
const MARCOS_PLACAS = {
  'placa-alejandria': [10.2, 7.9, 69.8, 79.2], 'placa-cartagena': [6.5, 1.9, 69.2, 79], 'placa-clasica': [10.8, 5.4, 68.6, 75.6],
  'placa-enmarcada-celeste-en-dorada': [8.7, 3.2, 70.5, 77.8], 'placa-enmarcada-celeste-en-plateada': [9.4, 3.6, 69, 77.4],
  'placa-enmarcada-da-vinci-en-dorado': [9.8, 4.9, 68.5, 75.9], 'placa-enmarcada-da-vinci-en-plateado': [9.3, 2.2, 69.2, 74.4],
  'placa-enmarcada-petra': [11.5, 7.4, 68.5, 69.4], 'placa-enmarcada-roma': [12.3, 9.1, 67.7, 70.9], 'placa-esparta': [14.7, 6.1, 65.4, 73.9],
  'placa-florencia': [10, 4.9, 69.2, 78.2], 'placa-imperial': [11.7, 2.4, 68.5, 77.9], 'placa-luxury-onix': [10.5, 2.4, 68.2, 79.4],
  'placa-luxury-opalo': [12.7, 3.2, 66, 74.6], 'placa-luxury-pergamino': [12.2, 2.9, 68.2, 77.2], 'placa-luxury-perla-negra': [10, 5.9, 69.3, 74.9],
  'placa-monaco': [12.8, 3.4, 66.8, 75.4], 'placa-nogal': [13.7, 4.6, 66.4, 75.4], 'placa-petra': [11, 2.9, 69.7, 78.2], 'placa-roma': [8, 1.4, 72.5, 76.9],
  'mapa-rd': [0, 0, 80, 62.3]
};

/* ---------- Foto fuente y máscara de silueta ---------- */
const fuentes = new Map();
function fuente(slug, { huecos = false, umbral = 0.07 } = {}) {
  if (fuentes.has(slug)) return fuentes.get(slug);
  const tex = new THREE.Texture();
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.userData.compartida = true;
  const listo = new Promise((ok) => {
    const img = new Image();
    img.onload = () => {
      tex.image = img;
      tex.needsUpdate = true;
      const MW = 400, MH = Math.round((400 * img.height) / img.width);
      const c = document.createElement('canvas');
      c.width = MW; c.height = MH;
      const g = c.getContext('2d', { willReadFrequently: true });
      g.drawImage(img, 0, 0, MW, MH);
      const d = g.getImageData(0, 0, MW, MH).data;
      let mask = new Uint8Array(MW * MH);
      let estricta = new Uint8Array(MW * MH); // sin marca de agua: solo para asas y figuras
      // brillo del fondo: mediana del borde de la foto
      const borde = [];
      for (let x = 0; x < MW; x += 3) for (const y of [1, MH - 2]) { const i = (y * MW + x) * 4; borde.push((0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]) / 255); }
      borde.sort((a, b) => a - b);
      const fondo = Math.max(0.86, borde[Math.floor(borde.length / 2)]);
      for (let i = 0; i < MW * MH; i++) {
        const r = d[i * 4], gg = d[i * 4 + 1], b = d[i * 4 + 2];
        const L = (0.299 * r + 0.587 * gg + 0.114 * b) / 255;
        const mx = Math.max(r, gg, b), mn = Math.min(r, gg, b);
        const sat = mx ? (mx - mn) / mx : 0;
        let obj = L < fondo - umbral || sat > 0.16;
        // la marca de agua (clara y poco saturada) queda fuera de la máscara estricta
        mask[i] = obj ? 1 : 0;
        estricta[i] = L < 0.68 || sat > 0.2 ? 1 : 0;
      }
      mask = cerrarMascara(mask, MW, MH, 2);
      estricta = cerrarMascara(estricta, MW, MH, 3);
      if (huecos) mask = rellenarHuecos(mask, MW, MH);
      tex.image = sinFondo(img, d, mask, MW, MH);
      tex.needsUpdate = true;
      ok({ mask, estricta, MW, MH, img, datos: d });
    };
    img.onerror = () => ok(null);
    img.src = new URL(`../img/modelos/fuente/${slug}.jpg`, import.meta.url).href;
  });
  const e = { tex, listo };
  fuentes.set(slug, e);
  return e;
}

// Rellena el fondo blanco con el color de la pieza más cercana, para que ningún canto ni cara lateral
// tome el blanco del estudio fotográfico.
function sinFondo(img, d, mask, MW, MH) {
  const col = new Float32Array(MW * MH * 3);
  let lleno = new Uint8Array(mask);
  for (let i = 0; i < MW * MH; i++) if (lleno[i]) { col[i * 3] = d[i * 4]; col[i * 3 + 1] = d[i * 4 + 1]; col[i * 3 + 2] = d[i * 4 + 2]; }
  for (let paso = 0; paso < 60; paso++) {
    const nuevo = new Uint8Array(lleno);
    let cambios = 0;
    for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) {
      const i = y * MW + x;
      if (lleno[i]) continue;
      let r = 0, g = 0, b = 0, n = 0;
      for (const j of [i - 1, i + 1, i - MW, i + MW]) {
        if (j < 0 || j >= MW * MH || !lleno[j] || Math.abs((j % MW) - x) > 1) continue;
        r += col[j * 3]; g += col[j * 3 + 1]; b += col[j * 3 + 2]; n++;
      }
      if (n) { col[i * 3] = r / n; col[i * 3 + 1] = g / n; col[i * 3 + 2] = b / n; nuevo[i] = 1; cambios++; }
    }
    lleno = nuevo;
    if (!cambios) break;
  }
  const relleno = document.createElement('canvas');
  relleno.width = MW; relleno.height = MH;
  const gr = relleno.getContext('2d');
  const id = gr.createImageData(MW, MH);
  for (let i = 0; i < MW * MH; i++) { id.data[i * 4] = col[i * 3]; id.data[i * 4 + 1] = col[i * 3 + 1]; id.data[i * 4 + 2] = col[i * 3 + 2]; id.data[i * 4 + 3] = 255; }
  gr.putImageData(id, 0, 0);
  const alfa = document.createElement('canvas');
  alfa.width = MW; alfa.height = MH;
  const ga = alfa.getContext('2d');
  const ia = ga.createImageData(MW, MH);
  for (let i = 0; i < MW * MH; i++) { ia.data[i * 4 + 3] = mask[i] ? 255 : 0; }
  ga.putImageData(ia, 0, 0);
  const W = img.width, H = img.height;
  const pieza = document.createElement('canvas');
  pieza.width = W; pieza.height = H;
  const gp = pieza.getContext('2d');
  gp.drawImage(img, 0, 0);
  gp.globalCompositeOperation = 'destination-in';
  gp.imageSmoothingQuality = 'high';
  gp.drawImage(alfa, 0, 0, W, H);
  const final = document.createElement('canvas');
  final.width = W; final.height = H;
  const gf = final.getContext('2d');
  gf.imageSmoothingQuality = 'high';
  gf.drawImage(relleno, 0, 0, W, H);
  gf.drawImage(pieza, 0, 0);
  return final;
}

// Todo lo que no se alcanza desde el borde de la foto es parte de la pieza (fieltros claros, chapas plateadas)
function rellenarHuecos(m, w, h) {
  const fuera = new Uint8Array(w * h);
  const cola = [];
  for (let x = 0; x < w; x++) for (const y of [0, h - 1]) { const i = y * w + x; if (!m[i] && !fuera[i]) { fuera[i] = 1; cola.push(i); } }
  for (let y = 0; y < h; y++) for (const x of [0, w - 1]) { const i = y * w + x; if (!m[i] && !fuera[i]) { fuera[i] = 1; cola.push(i); } }
  while (cola.length) {
    const i = cola.pop(), x = i % w;
    for (const j of [i - 1, i + 1, i - w, i + w]) {
      if (j < 0 || j >= w * h || fuera[j] || m[j] || Math.abs((j % w) - x) > 1) continue;
      fuera[j] = 1; cola.push(j);
    }
  }
  const o = new Uint8Array(w * h);
  for (let i = 0; i < w * h; i++) o[i] = fuera[i] ? 0 : 1;
  return o;
}

function dilatar(m, w, h) {
  const o = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    let v = 0;
    for (let dy = -1; dy <= 1 && !v; dy++) for (let dx = -1; dx <= 1; dx++) {
      const xx = x + dx, yy = y + dy;
      if (xx >= 0 && yy >= 0 && xx < w && yy < h && m[yy * w + xx]) { v = 1; break; }
    }
    o[y * w + x] = v;
  }
  return o;
}
function erosionar(m, w, h) {
  const o = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    let v = 1;
    for (let dy = -1; dy <= 1 && v; dy++) for (let dx = -1; dx <= 1; dx++) {
      const xx = x + dx, yy = y + dy;
      if (xx < 0 || yy < 0 || xx >= w || yy >= h || !m[yy * w + xx]) { v = 0; break; }
    }
    o[y * w + x] = v;
  }
  return o;
}
function cerrarMascara(m, w, h, n) {
  for (let i = 0; i < n; i++) m = dilatar(m, w, h);
  for (let i = 0; i < n; i++) m = erosionar(m, w, h);
  return m;
}

/* ---------- Contornos (marching squares) ---------- */
const CASOS = { 1: [['L', 'B']], 2: [['B', 'R']], 3: [['L', 'R']], 4: [['T', 'R']], 5: [['T', 'R'], ['L', 'B']], 6: [['T', 'B']], 7: [['T', 'L']], 8: [['T', 'L']], 9: [['T', 'B']], 10: [['T', 'L'], ['B', 'R']], 11: [['T', 'R']], 12: [['L', 'R']], 13: [['R', 'B']], 14: [['L', 'B']] };
function contornos(bin, w, h) {
  const val = (x, y) => (x < 0 || y < 0 || x >= w || y >= h ? 0 : bin[y * w + x]);
  const vecinos = new Map();
  const unir = (a, b) => {
    if (!vecinos.has(a)) vecinos.set(a, []);
    if (!vecinos.has(b)) vecinos.set(b, []);
    vecinos.get(a).push(b); vecinos.get(b).push(a);
  };
  for (let y = -1; y < h; y++) for (let x = -1; x < w; x++) {
    const idx = val(x, y) * 8 + val(x + 1, y) * 4 + val(x + 1, y + 1) * 2 + val(x, y + 1);
    const c = CASOS[idx];
    if (!c) continue;
    const P = { T: `${2 * x + 1},${2 * y}`, R: `${2 * x + 2},${2 * y + 1}`, B: `${2 * x + 1},${2 * y + 2}`, L: `${2 * x},${2 * y + 1}` };
    for (const [a, b] of c) unir(P[a], P[b]);
  }
  const usados = new Set(), lazos = [];
  for (const inicio of vecinos.keys()) {
    if (usados.has(inicio)) continue;
    const lazo = [];
    let prev = null, cur = inicio;
    while (cur && !usados.has(cur)) {
      usados.add(cur);
      const [x, y] = cur.split(',').map(Number);
      lazo.push([x / 2, y / 2]);
      const sig = vecinos.get(cur).find((n) => n !== prev && !usados.has(n));
      prev = cur; cur = sig;
    }
    if (lazo.length > 6) lazos.push(simplificar(lazo, 0.7));
  }
  return lazos;
}
function simplificar(pts, tol) {
  if (pts.length < 8) return pts;
  const rdp = (a, b) => {
    let max = 0, idx = -1;
    const [x1, y1] = pts[a], [x2, y2] = pts[b];
    const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy) || 1;
    for (let i = a + 1; i < b; i++) {
      const d = Math.abs(dy * pts[i][0] - dx * pts[i][1] + x2 * y1 - y2 * x1) / len;
      if (d > max) { max = d; idx = i; }
    }
    return max > tol ? [...rdp(a, idx).slice(0, -1), ...rdp(idx, b)] : [pts[a], pts[b]];
  };
  const mitad = Math.floor(pts.length / 2);
  return [...rdp(0, mitad).slice(0, -1), ...rdp(mitad, pts.length - 1).slice(0, -1)];
}
const cerrar = (r) => [...r, r[0]];
function multipoligono(lazos) {
  if (!lazos.length) return [];
  if (lazos.length === 1) return [[cerrar(lazos[0])]];
  return polygonClipping.xor(...lazos.map((l) => [cerrar(l)]));
}

/* ---------- Material con la foto ---------- */
function matFoto(tex, { metal = 0.2, rug = 0.42, brillo = 0.16, relieve = 0 } = {}) {
  const m = new THREE.MeshStandardMaterial({ map: tex, metalness: metal, roughness: rug, envMapIntensity: 1.25 });
  if (relieve) { m.bumpMap = tex; m.bumpScale = relieve; }
  const u = { uTinte: { value: new THREE.Color('#ffffff') }, uMezcla: { value: 0 }, uBrillo: { value: brillo } };
  m.userData.u = u;
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, u);
    sh.fragmentShader = sh.fragmentShader
      .replace('void main() {', 'uniform vec3 uTinte; uniform float uMezcla; uniform float uBrillo;\nvoid main() {')
      .replace('#include <map_fragment>', `#include <map_fragment>
        float lumF = dot(diffuseColor.rgb, vec3(0.299, 0.587, 0.114));
        diffuseColor.rgb = mix(diffuseColor.rgb, uTinte * (0.25 + lumF * 1.35), uMezcla);
        vec3 fotoBase = diffuseColor.rgb;`)
      .replace('#include <opaque_fragment>', 'outgoingLight += fotoBase * uBrillo;\n#include <opaque_fragment>');
  };
  return m;
}
function tintar(mats, hex, mezcla, animar) {
  const c = new THREE.Color(hex);
  for (const m of mats) {
    const u = m.userData.u;
    if (!animar) { u.uTinte.value.copy(c); u.uMezcla.value = mezcla; continue; }
    gsap.to(u.uTinte.value, { r: c.r, g: c.g, b: c.b, duration: 0.8, ease: 'power2.out', overwrite: true });
    gsap.to(u.uMezcla, { value: mezcla, duration: 0.8, ease: 'power2.out', overwrite: true });
  }
}

/* ---------- Utilidades ---------- */
function marcoInvisible(interior, x0, y0, x1, y1, cx, yb, prof = 4) {
  const g = new THREE.BoxGeometry((x1 - x0) * S, (y1 - y0) * S, prof * S);
  const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ visible: false }));
  m.position.set(((x0 + x1) / 2 - cx) * S, (yb - (y0 + y1) / 2) * S, 0);
  m.userData.sinSombra = true;
  m.userData.marco = true;
  interior.add(m);
}
// lim: [x0, y0, x1, y1] en cuadrícula; las caras laterales y superiores toman el color del borde de la pieza, no el fondo
function proyectar(geo, cx, yb, asp, lim = null) {
  const p = geo.attributes.position;
  const uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) {
    let gx = cx + p.getX(i) / S, gy = yb - p.getY(i) / S;
    if (lim) { gx = Math.min(lim[2], Math.max(lim[0], gx)); gy = Math.min(lim[3], Math.max(lim[1], gy)); }
    uv[i * 2] = gx / 80;
    uv[i * 2 + 1] = 1 - gy / (80 * asp);
  }
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  return geo;
}
// Capas en relieve: la cara frontal toma la foto exacta; los cantos, el color del borde de la capa
function proyectarCapa(geo, cx, yb, asp, lim, zFrente) {
  proyectar(geo, cx, yb, asp);
  const p = geo.attributes.position, uv = geo.attributes.uv;
  for (let i = 0; i < p.count; i++) {
    if (p.getZ(i) >= zFrente) continue;
    const gx = Math.min(lim[2], Math.max(lim[0], cx + p.getX(i) / S)), gy = Math.min(lim[3], Math.max(lim[1], yb - p.getY(i) / S));
    uv.setXY(i, gx / 80, 1 - gy / (80 * asp));
  }
  return geo;
}
const malla = (geo, mat, sombra = true) => { const m = new THREE.Mesh(geo, mat); m.castShadow = sombra; m.receiveShadow = true; return m; };
function formaMundo(anillos, cx, yb) {
  const a3 = (r) => r.map(([x, y]) => new THREE.Vector2((x - cx) * S, (yb - y) * S));
  const s = new THREE.Shape(a3(anillos[0]));
  for (const h of anillos.slice(1)) s.holes.push(new THREE.Path(a3(h)));
  return s;
}

/* ---------- Materiales reales para trofeos ---------- */
const oroMat = new THREE.MeshPhysicalMaterial({ color: '#f0c768', metalness: 1, roughness: 0.2, clearcoat: 0.4, envMapIntensity: 1.6 });
let texFoil = null;
function texturaFoil() {
  if (texFoil) return texFoil;
  const c = document.createElement('canvas'); c.width = 64; c.height = 256;
  const g = c.getContext('2d');
  g.fillStyle = '#fff'; g.fillRect(0, 0, 64, 256);
  for (let y = 0; y < 256; y += 8) { g.fillStyle = `rgba(0,0,0,${0.12 + 0.18 * Math.abs(Math.sin(y * 0.3))})`; g.fillRect(0, y, 64, 3); }
  for (let x = 0; x < 64; x += 16) { g.fillStyle = 'rgba(255,255,255,0.35)'; g.fillRect(x, 0, 4, 256); }
  texFoil = new THREE.CanvasTexture(c);
  texFoil.wrapS = texFoil.wrapT = THREE.RepeatWrapping;
  texFoil.repeat.set(3, 4);
  return texFoil;
}
const foilMats = new Set();
function foil(col) {
  const c = col.clone(); const hsl = {}; c.getHSL(hsl); c.setHSL(hsl.h, Math.min(1, hsl.s * 1.25 + 0.1), Math.max(0.28, Math.min(0.55, hsl.l)));
  const m = new THREE.MeshPhysicalMaterial({ color: c, metalness: 0.85, roughness: 0.26, bumpMap: texturaFoil(), bumpScale: 0.6, clearcoat: 0.6, envMapIntensity: 1.5 });
  foilMats.add(m);
  return m;
}
function chapaGrabada() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 160;
  const g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 512, 160); gr.addColorStop(0, '#f6dc9a'); gr.addColorStop(0.5, '#fff0c4'); gr.addColorStop(1, '#d4ad62');
  g.fillStyle = gr; g.fillRect(0, 0, 512, 160);
  g.strokeStyle = 'rgba(80,55,15,0.7)'; g.lineWidth = 4; g.strokeRect(10, 10, 492, 140);
  g.fillStyle = 'rgba(60,40,10,0.88)'; g.textAlign = 'center';
  g.font = '600 46px "Cinzel", Georgia, serif'; g.fillText('CAMPEÓN', 256, 72);
  g.font = '500 30px "Jost", sans-serif'; g.fillText('TORNEO 2026', 256, 118);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  return new THREE.Mesh(new RoundedBoxGeometry(1, 0.31, 0.02, 2, 0.006), new THREE.MeshPhysicalMaterial({ map: tex, metalness: 0.85, roughness: 0.25, envMapIntensity: 1.3 }));
}

/* =================== Copas y trofeos de columnas =================== */
export function construirTrofeoFoto(slug) {
  const k = CALCOS_TROFEOS[slug];
  const interior = new THREE.Group();
  const [mx0, my0, mx1, my1] = k.marco;
  const cx = (mx0 + mx1) / 2, yb = my1, asp = 1;
  const X = (gx) => (gx - cx) * S, Y = (gy) => (yb - gy) * S;
  marcoInvisible(interior, mx0, my0, mx1, my1, cx, yb, 18);
  const f = fuente(slug, { umbral: k.umbral ?? 0.07 });
  const matCuerpo = matFoto(f.tex, { metal: 0.25, rug: 0.36 });
  const matBase = matFoto(f.tex, { metal: 0.1, rug: 0.32, brillo: 0.12 });
  const matTinte = matFoto(f.tex, { metal: 0.22, rug: 0.36 });
  const colorAsa = k.foto === 'plateado' ? '#e2e6eb' : '#e8c46c';
  const matAsa = new THREE.MeshPhysicalMaterial({ color: colorAsa, metalness: 1, roughness: 0.17, clearcoat: 0.5, envMapIntensity: 1.6 });

  const listo = f.listo.then((src) => {
    if (!src) return;
    const antes = new Set(foilMats);
    const { mask, estricta, MW, MH, datos } = src;
    const p2g = 80 / MW, g2p = MW / 80;
    // color típico de una zona de la foto (mediana de los píxeles de la pieza)
    const colorZona = (x0, y0, x1, y1) => {
      const rs = [], gs = [], bs = [];
      for (let y = Math.round(y0 * g2p); y < Math.round(y1 * g2p); y++) for (let x = Math.round(x0 * g2p); x < Math.round(x1 * g2p); x++) {
        const i = y * MW + x;
        if (!mask[i]) continue;
        rs.push(datos[i * 4]); gs.push(datos[i * 4 + 1]); bs.push(datos[i * 4 + 2]);
      }
      const m = (a) => (a.sort((p, q) => p - q), a[Math.floor(a.length / 2)] || 30);
      return new THREE.Color(`rgb(${m(rs)},${m(gs)},${m(bs)})`);
    };
    const cubierto = new Uint8Array(MW * MH);
    const cubrir = (x0, y0, x1, y1) => {
      for (let y = Math.max(0, Math.floor(y0)); y <= Math.min(MH - 1, Math.ceil(y1)); y++)
        for (let x = Math.max(0, Math.floor(x0)); x <= Math.min(MW - 1, Math.ceil(x1)); x++) cubierto[y * MW + x] = 1;
    };

    // Cuerpos de revolución: radio medido en la foto fila a fila
    for (const z of k.torno || []) {
      const ax = z.eje * g2p, ya = Math.round(z.y0 * g2p), yz = Math.round(z.y1 * g2p);
      const radios = [];
      for (let y = ya; y <= yz; y++) {
        const medir = (dir) => {
          let x = Math.round(ax), ultimo = -1, hueco = 0, empezo = false;
          for (let paso = 0; paso < MW / 2; paso++, x += dir) {
            if (x < 0 || x >= MW) break;
            if (mask[y * MW + x]) { ultimo = x; hueco = 0; empezo = true; } else if (empezo || paso > 3) { if (++hueco > (z.hueco ?? 8)) break; }
            if (z.rmax && Math.abs(x - ax) > z.rmax * g2p) break;
          }
          return ultimo < 0 ? 0 : Math.abs(ultimo - ax) + 0.5;
        };
        radios.push(Math.min(medir(-1), medir(1)));
      }
      const med = (arr, i, w) => { const s = arr.slice(Math.max(0, i - w), i + w + 1).sort((a, b) => a - b); return s[Math.floor(s.length / 2)]; };
      let r1 = radios.map((_, i) => med(radios, i, 2));
      r1 = r1.map((r, i) => { const m = med(r1, i, 8); return r > m * 1.35 ? m : r; });
      if (z.rmax) r1 = r1.map((r) => Math.min(r, z.rmax * g2p));
      if (z.perfil) r1 = r1.map((_, i) => {
        const gy = (ya + i) * p2g, P = z.perfil;
        if (gy <= P[0][0]) return P[0][1] * g2p;
        for (let j = 1; j < P.length; j++) if (gy <= P[j][0]) { const t = (gy - P[j - 1][0]) / (P[j][0] - P[j - 1][0]); return (P[j - 1][1] + (P[j][1] - P[j - 1][1]) * t) * g2p; }
        return P[P.length - 1][1] * g2p;
      });
      const pts = [new THREE.Vector2(0.0001, Y(yz * p2g))];
      for (let i = r1.length - 1; i >= 0; i--) pts.push(new THREE.Vector2(Math.max(0.0001, r1[i] * p2g * S), Y((ya + i) * p2g)));
      pts.push(new THREE.Vector2(0.0001, Y(ya * p2g)));
      const geo = new THREE.LatheGeometry(pts, 72);
      geo.translate(X(z.eje), 0, 0);
      interior.add(malla(proyectar(geo, cx, yb, asp), matCuerpo));
      r1.forEach((r, i) => cubrir(ax - r - 2, ya + i, ax + r + 2, ya + i));
    }

    // Bloques: bases, repisas y columnas cuadradas MODELADOS con su material real (nada de foto pegada)
    const esTrofeo = slug.startsWith('trofeos');
    const clasificar = (col) => {
      const hsl = {}; col.getHSL(hsl);
      if (hsl.l < 0.16) return 'negro';
      if ((hsl.h < 0.07 || hsl.h > 0.95) && hsl.s > 0.25 && hsl.l < 0.5) return 'madera';
      return 'color';
    };
    let mayorBase = null;
    for (const c of k.cajas || []) {
      const [x0, y0, x1, y1] = c.r;
      const w = x1 - x0, h = y1 - y0;
      const col = colorZona(x0 + w * 0.2, y0 + h * 0.25, x1 - w * 0.2, y1 - h * 0.15);
      let mat;
      if (c.tinte) { mat = foil(col); }
      else {
        // los trofeos de columnas llevan base y repisas de caoba; las copas, mármol negro
        const tipo = esTrofeo ? 'madera' : clasificar(col);
        mat = tipo === 'negro' ? new THREE.MeshPhysicalMaterial({ color: '#0c0d11', roughness: 0.18, metalness: 0.1, clearcoat: 1, clearcoatRoughness: 0.06, envMapIntensity: 1.1 })
          : tipo === 'madera' ? new THREE.MeshPhysicalMaterial({ map: texturaMadera('caoba'), color: '#ffffff', roughness: 0.24, clearcoat: 1, clearcoatRoughness: 0.05, envMapIntensity: 1.1 })
            : new THREE.MeshPhysicalMaterial({ color: col, roughness: 0.25, metalness: 0.2, clearcoat: 0.8, envMapIntensity: 1.1 });
      }
      const geo = new RoundedBoxGeometry(w * S, h * S, c.prof * S, 3, Math.min(0.025, h * S * 0.2));
      geo.translate(X((x0 + x1) / 2), Y((y0 + y1) / 2), (c.z || 0) * S);
      interior.add(malla(geo, mat));
      if (!mayorBase || y1 > mayorBase.r[3]) mayorBase = c;
      cubrir(x0 * g2p - 2, y0 * g2p - 1, x1 * g2p + 2, y1 * g2p + 1);
    }
    // chapa dorada grabada en el frente de la base de los trofeos
    if (esTrofeo && mayorBase) {
      const [x0, y0, x1, y1] = mayorBase.r;
      const ch = chapaGrabada();
      ch.scale.setScalar(((x1 - x0) * S * 0.42) / 1);
      ch.position.set(X((x0 + x1) / 2), Y((y0 + y1) / 2 + (y1 - y0) * 0.1), (mayorBase.prof * S) / 2 + 0.006);
      interior.add(ch);
    }

    // Columnas cilíndricas de foil metalizado con aros dorados
    for (const c of k.columnas || []) {
      const col = colorZona(c.eje - c.r * 0.6, c.y0 + 3, c.eje + c.r * 0.6, c.y1 - 3);
      const mat = c.tinte ? foil(col) : matCuerpo;
      const geo = new THREE.CylinderGeometry(c.r * S, c.r * S, (c.y1 - c.y0) * S, 48);
      geo.translate(X(c.eje), Y((c.y0 + c.y1) / 2), (c.z || 0) * S);
      interior.add(malla(geo, mat));
      for (const yy of [c.y0 + 0.4, c.y1 - 0.4]) {
        const aro = new THREE.Mesh(new THREE.CylinderGeometry(c.r * S * 1.32, c.r * S * 1.32, 0.9 * S, 40), oroMat);
        aro.position.set(X(c.eje), Y(yy), (c.z || 0) * S);
        aro.castShadow = true;
        interior.add(aro);
      }
      cubrir((c.eje - c.r) * g2p - 2, c.y0 * g2p, (c.eje + c.r) * g2p + 2, c.y1 * g2p);
    }

    // Medallones centrales: disco real con la imagen de la foto en su cara
    for (const d of k.discos || []) {
      const lado = new THREE.MeshPhysicalMaterial({ color: d.metal === 'plata' ? '#dfe3e8' : '#e8c46a', metalness: 1, roughness: 0.22, envMapIntensity: 1.5 });
      const geo = new THREE.CylinderGeometry(d.r * S, d.r * S, d.prof * S, 64);
      geo.rotateX(Math.PI / 2);
      geo.translate(X(d.cx), Y(d.cy), 0);
      proyectar(geo, cx, yb, asp, [d.cx - d.r * 0.96, d.cy - d.r * 0.96, d.cx + d.r * 0.96, d.cy + d.r * 0.96]);
      // grupos de caras: lateral metálico, tapas con la foto
      interior.add(malla(geo, [lado, matCuerpo, matCuerpo]));
      const aro = new THREE.Mesh(new THREE.TorusGeometry(d.r * S, 0.5 * S, 12, 64), lado);
      aro.position.set(X(d.cx), Y(d.cy), (d.prof * S) / 2);
      interior.add(aro);
      cubrir((d.cx - d.r) * g2p - 2, (d.cy - d.r) * g2p - 2, (d.cx + d.r) * g2p + 2, (d.cy + d.r) * g2p + 2);
    }
    // Asas modeladas: tubo de metal macizo que nace DENTRO del cuerpo y vuelve a entrar en él (soldado en
    // ambos extremos), reflejado al otro lado del eje. Su zona queda cubierta para que la foto no añada recortes.
    for (const a of k.asas || []) {
      const eje = a.eje ?? k.torno?.[0]?.eje ?? cx;
      for (const lado of [1, -1]) {
        const pts = a.p.map(([gx, gy]) => new THREE.Vector3(X(eje + (gx - eje) * lado), Y(gy), 0));
        const curva = new THREE.CatmullRomCurve3(pts, false, 'centripetal');
        const r = (a.r || 0.5) * S;
        interior.add(malla(new THREE.TubeGeometry(curva, 96, r, 14, false), matAsa));
        // soldaduras: nudo un poco más grueso en cada unión con el cuerpo
        for (const q of [pts[0], pts[pts.length - 1]]) {
          const nudo = new THREE.Mesh(new THREE.SphereGeometry(r * 1.45, 18, 12), matAsa);
          nudo.position.copy(q);
          interior.add(nudo);
        }
        for (const [gx, gy, gr] of a.bolas || []) {
          const bola = new THREE.Mesh(new THREE.SphereGeometry(gr * S, 20, 14), matAsa);
          bola.position.set(X(eje + (gx - eje) * lado), Y(gy), 0);
          interior.add(bola);
        }
        // toda la zona del asa (no solo su trazo): así no sobreviven restos del asa de la foto
        const gxs = a.p.map(([gx]) => eje + (gx - eje) * lado), gys = a.p.map(([, gy]) => gy);
        cubrir((Math.min(...gxs) - 1.8) * g2p, (Math.min(...gys) - 1.8) * g2p, (Math.max(...gxs) + 1.8) * g2p, (Math.max(...gys) + 1.8) * g2p);
      }
    }

    // Recortes: asas, figuras y alas que la foto muestra fuera de los volúmenes
    const sobra = new Uint8Array(MW * MH);
    const [bx0, by0, bx1, by1] = [mx0 * g2p, my0 * g2p, mx1 * g2p, my1 * g2p];
    for (let y = Math.floor(by0); y < Math.min(MH, by1); y++) for (let x = Math.floor(bx0); x < Math.min(MW, bx1); x++) {
      const i = y * MW + x;
      if (estricta[i] && !cubierto[i]) sobra[i] = 1;
    }
    let cerca = cubierto;
    for (let i = 0; i < 4; i++) cerca = dilatar(cerca, MW, MH);
    const visto = new Uint8Array(MW * MH);
    const yTope = Math.min(...(k.torno || [{ y0: my1 }]).map((t) => t.y0)) * g2p;
    const yPie = Math.max(...(k.torno || [{ y1: my1 }]).map((t) => t.y1));
    for (let i = 0; i < MW * MH; i++) {
      if (!sobra[i] || visto[i]) continue;
      const cola = [i], comp = [];
      visto[i] = 1;
      let toca = false, minY = MH;
      while (cola.length) {
        const j = cola.pop();
        comp.push(j);
        if (cerca[j]) toca = true;
        const x = j % MW, y = (j / MW) | 0;
        if (y < minY) minY = y;
        for (const n of [j - 1, j + 1, j - MW, j + MW]) {
          if (n < 0 || n >= MW * MH || visto[n] || !sobra[n]) continue;
          if (Math.abs((n % MW) - x) > 1) continue;
          visto[n] = 1; cola.push(n);
        }
      }
      if (comp.length < 25 || !toca) continue;
      let x0 = MW, y0 = MH, x1 = 0, y1 = 0;
      for (const j of comp) { const x = j % MW, y = (j / MW) | 0; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
      // en las copas, un trozo que queda por debajo del cuerpo es reflejo de la base: no es una pieza
      if (!esTrofeo && ((y0 + y1) / 2) * p2g > yPie - 2) continue;
      const PAD = 5;
      x0 = Math.max(0, x0 - PAD); y0 = Math.max(0, y0 - PAD); x1 = Math.min(MW - 1, x1 + PAD); y1 = Math.min(MH - 1, y1 + PAD);
      const w = x1 - x0 + 1, h = y1 - y0 + 1;
      let bin = new Uint8Array(w * h);
      for (const j of comp) bin[(((j / MW) | 0) - y0) * w + (j % MW) - x0] = 1;
      // la pieza crece unos píxeles DENTRO del cuerpo: asas, brazos y figuras quedan soldados, sin hueco
      for (let it = 0; it < PAD; it++) {
        const d2 = dilatar(bin, w, h);
        for (let q = 0; q < w * h; q++) if (d2[q] && !bin[q] && cubierto[(y0 + ((q / w) | 0)) * MW + x0 + (q % w)]) bin[q] = 1;
      }
      const lazos = contornos(bin, w, h).map((l) => l.map(([x, y]) => [(x + x0) * p2g, (y + y0) * p2g]));
      const grosor = (minY < yTope && k.grosorFigura ? k.grosorFigura : k.grosor || 1.6) * S;
      for (const pol of multipoligono(lazos)) {
        const forma = formaMundo(pol.map((r) => r.slice(0, -1)), cx, yb);
        const geo = new THREE.ExtrudeGeometry(forma, { depth: grosor, bevelEnabled: true, bevelThickness: grosor * 0.25, bevelSize: 0.006, bevelSegments: 2, curveSegments: 4 });
        geo.translate(0, 0, -grosor / 2);
        interior.add(malla(proyectar(geo, cx, yb, asp), matCuerpo));
      }
    }
    interior.userData.foils = [...foilMats].filter((m) => !antes.has(m));
  });

  return {
    interior, grabado: null, listo,
    aplicarColor(clave, animar) {
      const c = COLORES[clave];
      if (!c) return;
      const original = !k.foto || clave === k.foto;
      const tieneTinte = (k.cajas || []).some((x) => x.tinte) || (k.columnas || []).some((x) => x.tinte);
      if (tieneTinte) { for (const m of interior.userData.foils || []) tweenColor(m.color, c.metal, animar); return; }
      tintar([matCuerpo], c.metal, original ? 0 : 0.85, animar);
      if (k.asas) tweenColor(matAsa.color, original ? colorAsa : c.metal, animar);
    }
  };
}

/* =================== Placas =================== */
function anilloRect([x0, y0, x1, y1]) { return [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]; }

export function construirPlacaFoto(slug) {
  const k = CALCOS_PLACAS[slug];
  const asp = k.aspecto || 1;
  const marco = Array.isArray(k.tabla) ? k.tabla : MARCOS_PLACAS[slug] || [0, 0, 80, 80 * asp];
  const [mx0, my0, mx1, my1] = marco;
  const cx = (mx0 + mx1) / 2, yb = my1;
  const interior = new THREE.Group();
  const placa = new THREE.Group();
  interior.add(placa);
  const f = fuente(slug, { huecos: true });
  const matFrente = matFoto(f.tex, { metal: 0.08, rug: 0.4, brillo: 0.2, relieve: 0.9 });
  const matCapa = matFoto(f.tex, { metal: 0.22, rug: 0.32, brillo: 0.2, relieve: 1.4 });
  const matTinte = matFoto(f.tex, { metal: 0.2, rug: 0.32, brillo: 0.2, relieve: 1.0 });
  const matLado = matFoto(f.tex, { metal: 0.05, rug: 0.5, brillo: 0.14 });
  const matDorso = new THREE.MeshStandardMaterial({ color: '#2a1810', roughness: 0.7 });
  const prof = (k.prof || 4) * S;
  marcoInvisible(placa, mx0, my0, mx1, my1, cx, yb, (k.prof || 4) + 6);

  const listo = f.listo.then((src) => {
    if (!src) return;
    let contorno;
    if (Array.isArray(k.tabla)) contorno = anilloRect(k.tabla);
    else {
      const { mask, MW, MH } = src;
      const lazos = contornos(mask, MW, MH);
      lazos.sort((a, b) => b.length - a.length);
      const mayor = lazos.reduce((m, l) => (Math.abs(area(l)) > Math.abs(area(m)) ? l : m), lazos[0]);
      contorno = mayor.map(([x, y]) => [x * (80 / MW), y * (80 / MW)]);
    }

    if (k.recorte) {
      const geo = new THREE.ExtrudeGeometry(formaMundo([contorno], cx, yb), { depth: prof, bevelEnabled: true, bevelThickness: 0.01, bevelSize: 0.008, bevelSegments: 2, curveSegments: 1 });
      placa.add(malla(proyectar(geo, cx, yb, asp), [matFrente, matLado]));
      return;
    }

    // Tabla con canto biselado
    const bis = (k.bisel ?? 0.8);
    const bt = Math.min(bis * 0.7, (k.prof || 4) * 0.3) * S;
    const interiorTabla = encoger(contorno, bis);
    const formaTabla = formaMundo([interiorTabla], cx, yb);
    const geoT = new THREE.ExtrudeGeometry(formaTabla, { depth: prof - bt * 2, bevelEnabled: true, bevelThickness: bt, bevelSize: bis * S, bevelSegments: 2, curveSegments: 1 });
    geoT.translate(0, 0, bt);
    const xs = contorno.map((p) => p[0]), ys = contorno.map((p) => p[1]);
    const limT = [Math.min(...xs) + bis + 0.4, Math.min(...ys) + bis + 0.4, Math.max(...xs) - bis - 0.4, Math.max(...ys) - bis - 0.4];
    placa.add(malla(proyectar(geoT, cx, yb, asp, limT), [matDorso, matLado]));
    const frente = new THREE.Mesh(proyectar(new THREE.ShapeGeometry(formaTabla), cx, yb, asp), matFrente);
    frente.position.z = prof + 0.0015;
    frente.receiveShadow = true;
    placa.add(frente);

    // Relieves: marcos, láminas, pergaminos, paneles de acrílico
    for (const c of k.capas || []) {
      let anillos;
      if (c.r) anillos = [anilloRect(c.r)];
      else anillos = [c.curva ? muestrear(c.p) : c.p];
      if (c.hueco) anillos.push(anilloRect(c.hueco).reverse());
      const forma = formaMundo(anillos, cx, yb);
      const h = (c.h || 0.3) * S;
      const geo = new THREE.ExtrudeGeometry(forma, { depth: h, bevelEnabled: true, bevelThickness: Math.min(0.006, h * 0.3), bevelSize: 0.004, bevelSegments: 1, curveSegments: 1 });
      geo.translate(0, 0, prof + (c.z0 || 0) * S);
      const bx = anillos[0].map((p) => p[0]), by = anillos[0].map((p) => p[1]);
      const limC = [Math.min(...bx) + 0.3, Math.min(...by) + 0.3, Math.max(...bx) - 0.3, Math.max(...by) - 0.3];
      placa.add(malla(proyectarCapa(geo, cx, yb, asp, limC, prof + ((c.z0 || 0) + (c.h || 0.3)) * S - 0.002), c.tinte ? matTinte : matCapa));
    }
    // Columnas en relieve (Imperial)
    for (const c of k.cilindros || []) {
      const geo = new THREE.CylinderGeometry(c.r * S, c.r * S, (c.y1 - c.y0) * S, 32);
      geo.translate((c.x - cx) * S, (yb - (c.y0 + c.y1) / 2) * S, prof + (c.z0 || 0) * S + c.r * S * 0.4);
      placa.add(malla(proyectar(geo, cx, yb, asp), matCapa));
    }
    // Separadores metálicos de los paneles de acrílico
    const cromo = new THREE.MeshPhysicalMaterial({ color: '#e8ebef', metalness: 1, roughness: 0.12, clearcoat: 1 });
    for (const [x, y] of k.tornillos || []) {
      const alto = ((k.alturaTornillo || 2) + 0.7) * S;
      const geo = new THREE.CylinderGeometry(0.9 * S, 0.9 * S, alto, 24);
      geo.rotateX(Math.PI / 2);
      geo.translate((x - cx) * S, (yb - y) * S, prof + alto / 2);
      placa.add(malla(geo, cromo));
    }
  });

  // Atril por detrás para que la placa se sostenga en el escenario
  const alto = (my1 - my0) * S;
  const atril = new THREE.Mesh(new THREE.BoxGeometry(0.1, alto * 0.62, 0.05), new THREE.MeshStandardMaterial({ color: '#0b0d12', roughness: 0.4 }));
  atril.position.set(0, alto * 0.3 - alto / 2, -0.32);
  atril.rotation.x = 0.36;
  placa.add(atril);
  placa.rotation.x = -0.08;

  return {
    interior, grabado: null, listo,
    aplicarColor(clave, animar) {
      const c = COLORES[clave];
      if (!c || !(k.capas || []).some((x) => x.tinte)) return;
      const original = !k.foto || clave === k.foto;
      tintar([matTinte], c.metal, original ? 0 : 0.8, animar);
    }
  };
}

function area(pts) { let s = 0; for (let i = 0; i < pts.length; i++) { const [x1, y1] = pts[i], [x2, y2] = pts[(i + 1) % pts.length]; s += x1 * y2 - x2 * y1; } return s / 2; }
