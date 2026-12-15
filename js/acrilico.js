// Reconocimientos en acrílico construidos desde su calco (calcos.js):
// silueta fiel, facetas tipo diamante en los cantos, estrellas fundidas en la misma pieza,
// incrustaciones de color, aletas de color detrás y el diseño impreso tomado de la foto real.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import polygonClipping from 'polygon-clipping';
import { COLORES } from './config.js';
import { M, materialCanto, tweenColor, colorHex } from './materiales.js';
import { crearGrabado } from './grabado3d.js';
import { CALCOS } from './calcos.js';

const U = 25; // unidades de cuadrícula por unidad 3D

/* ---------- Contornos ---------- */
export function muestrear(c, cerrado = true) {
  const n = c.length;
  const esq = c.map((p, i) => (p[2] ? i : -1)).filter((i) => i >= 0);
  const curvaPor = (pts, cerrada) => {
    const curva = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(p[0], p[1], 0)), cerrada, 'centripetal');
    const m = Math.max(12, pts.length * 10);
    const out = [];
    for (let j = 0; j < m; j++) { const p = curva.getPoint(j / m); out.push([p.x, p.y]); }
    return out;
  };
  if (!esq.length) return curvaPor(c, cerrado);
  const out = [];
  for (let k = 0; k < esq.length; k++) {
    const a = esq[k], b = esq[(k + 1) % esq.length];
    const tramo = [c[a]];
    let i = (a + 1) % n;
    while (true) { tramo.push(c[i]); if (i === b) break; i = (i + 1) % n; }
    if (tramo.length === 2) out.push([tramo[0][0], tramo[0][1]]);
    else out.push(...curvaPor(tramo, false));
  }
  return out;
}
const area = (pts) => { let s = 0; for (let i = 0; i < pts.length; i++) { const [x1, y1] = pts[i], [x2, y2] = pts[(i + 1) % pts.length]; s += x1 * y2 - x2 * y1; } return s / 2; };
const cerrar = (pts) => [...pts, pts[0]];
const anillo = (mp) => {
  let mejor = null, max = 0;
  for (const pol of mp) { const a = Math.abs(area(pol[0])); if (a > max) { max = a; mejor = pol[0]; } }
  return mejor ? mejor.slice(0, -1) : [];
};
function estrella(cx, cy, R, rot = 0, r = R * 0.45) {
  const pts = [];
  for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + rot + (k * Math.PI) / 5; const rr = k % 2 ? r : R; pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]); }
  return pts;
}
function circulo(cx, cy, r, n = 120) { const pts = []; for (let k = 0; k < n; k++) { const a = (k / n) * Math.PI * 2; pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); } return pts; }

// Encoge un polígono hacia dentro (para que el bisel no agrande la silueta)
export function encoger(pts, d) {
  if (d <= 0) return pts;
  const s = Math.sign(area(pts)) || 1;
  const n = pts.length, out = [];
  for (let i = 0; i < n; i++) {
    const [px, py] = pts[(i - 1 + n) % n], [cx, cy] = pts[i], [nx, ny] = pts[(i + 1) % n];
    let e1x = cx - px, e1y = cy - py, e2x = nx - cx, e2y = ny - cy;
    const l1 = Math.hypot(e1x, e1y) || 1, l2 = Math.hypot(e2x, e2y) || 1;
    e1x /= l1; e1y /= l1; e2x /= l2; e2y /= l2;
    // normal hacia dentro según orientación
    const n1x = -e1y * s, n1y = e1x * s, n2x = -e2y * s, n2y = e2x * s;
    let bx = n1x + n2x, by = n1y + n2y;
    const lb = Math.hypot(bx, by);
    if (lb < 1e-6) { bx = n1x; by = n1y; } else { bx /= lb; by /= lb; }
    const cos = Math.max(0.35, bx * n1x + by * n1y);
    out.push([cx + (bx * d) / cos, cy + (by * d) / cos]);
  }
  return out;
}

/* ---------- Impresión tomada de la foto ---------- */
const cacheImpresion = new Map();
const suave = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
function impresionFoto(slug, contornoPx, mascaras, erosionPx, fondoPx) {
  if (cacheImpresion.has(slug)) return cacheImpresion.get(slug);
  const c = document.createElement('canvas');
  c.width = c.height = 800;
  const promesa = new Promise((ok) => {
    const img = new Image();
    img.onload = () => {
      const g = c.getContext('2d', { willReadFrequently: true });
      g.drawImage(img, 0, 0, 800, 800);
      const datos = g.getImageData(0, 0, 800, 800);
      // fondo local (desenfoque fuerte) para separar el grabado del fondo que se ve a través
      const peq = document.createElement('canvas'); peq.width = peq.height = 40;
      const gp = peq.getContext('2d'); gp.imageSmoothingQuality = 'high'; gp.drawImage(img, 0, 0, 40, 40);
      const bl = document.createElement('canvas'); bl.width = bl.height = 800;
      const gb = bl.getContext('2d'); gb.imageSmoothingQuality = 'high'; gb.filter = 'blur(6px)'; gb.drawImage(peq, 0, 0, 800, 800);
      const fondo = gb.getImageData(0, 0, 800, 800).data;
      // máscara: solo dentro de la silueta, lejos de los cantos y fuera de las zonas de color propio
      const m = document.createElement('canvas'); m.width = m.height = 800;
      const gm = m.getContext('2d');
      gm.fillStyle = '#000'; gm.fillRect(0, 0, 800, 800);
      gm.beginPath(); contornoPx.forEach(([x, y], i) => (i ? gm.lineTo(x, y) : gm.moveTo(x, y))); gm.closePath();
      gm.fillStyle = '#fff'; gm.fill();
      gm.lineJoin = 'round'; gm.lineWidth = erosionPx * 2; gm.strokeStyle = '#000'; gm.stroke();
      gm.fillStyle = '#000';
      for (const pol of mascaras) { gm.beginPath(); pol.forEach(([x, y], i) => (i ? gm.lineTo(x, y) : gm.moveTo(x, y))); gm.closePath(); gm.fill(); }
      const grad = gm.createLinearGradient(0, fondoPx - 50, 0, fondoPx);
      grad.addColorStop(0, 'rgba(0,0,0,0)'); grad.addColorStop(1, 'rgba(0,0,0,1)');
      gm.fillStyle = grad; gm.fillRect(0, fondoPx - 50, 800, 850 - fondoPx);
      const mk = gm.getImageData(0, 0, 800, 800).data;
      const d = datos.data;
      for (let i = 0; i < d.length; i += 4) {
        const r = d[i], gg = d[i + 1], b = d[i + 2];
        const L = (0.299 * r + 0.587 * gg + 0.114 * b) / 255;
        const Lb = (0.299 * fondo[i] + 0.587 * fondo[i + 1] + 0.114 * fondo[i + 2]) / 255;
        const mx = Math.max(r, gg, b), mn = Math.min(r, gg, b);
        const S = mx > 0 ? (mx - mn) / mx : 0;
        const blanco = suave(0.1, 0.24, L - Lb) * suave(0.45, 0.66, L);
        const colorido = suave(0.38, 0.62, S) * suave(0.16, 0.32, L);
        const oscuro = suave(0.1, 0.22, Lb - L);
        let a = Math.max(blanco, colorido, oscuro * 0.85) * (mk[i] / 255);
        if (blanco > colorido && blanco > oscuro) { d[i] = Math.min(255, r * 0.6 + 110); d[i + 1] = Math.min(255, gg * 0.6 + 110); d[i + 2] = Math.min(255, b * 0.6 + 110); }
        d[i + 3] = Math.round(a * 255);
      }
      g.putImageData(datos, 0, 0);
      ok(c);
    };
    img.onerror = () => ok(c);
    img.src = new URL(`../img/productos/${slug}.jpg`, import.meta.url).href;
  });
  const entrada = { canvas: c, listo: promesa };
  cacheImpresion.set(slug, entrada);
  return entrada;
}

/* ---------- Construcción ---------- */
export const tieneCalco = (slug) => Boolean(CALCOS[slug]);

export function construirAcrilicoCalco(slug, extra = {}, { modo = 'foto' } = {}) {
  const k = CALCOS[slug];
  const interior = new THREE.Group();
  // contorno en cuadrícula
  let cont = k.circulo ? circulo(...k.circulo) : muestrear(k.c);
  const yb = Math.max(...cont.map((p) => p[1]));
  for (const e of k.estrellas || []) cont = anillo(polygonClipping.union([cerrar(cont)], [cerrar(estrella(e[0], e[1], e[2], e[3]))]));
  const incr = (k.incrustaciones || []).map((x) => ({ ...x, pts: x.p }));
  let cuerpoPts = cont;
  for (const x of incr) {
    const dif = polygonClipping.difference([cerrar(cuerpoPts)], [cerrar(x.pts)]);
    const r = anillo(dif);
    if (r.length) cuerpoPts = r;
  }
  const cx = k.base ? (k.base[0] + k.base[1]) / 2 : (Math.min(...cont.map((p) => p[0])) + Math.max(...cont.map((p) => p[0]))) / 2;
  const a3 = (pts) => pts.map(([x, y]) => new THREE.Vector2((x - cx) / U, (yb - y) / U));
  const T = (k.grosor || 3.4) / U;
  const bs = ((k.faceta ?? 0.6) * 0.9) / U;
  const bt = Math.min(bs * 0.85, T * 0.36);
  const facetado = (k.faceta ?? 0.6) >= 1;
  const extruirPieza = (pts, grosor = T, bisel = bs, biselT = bt) => {
    const forma = new THREE.Shape(a3(encoger(pts, bisel * U)));
    const g = new THREE.ExtrudeGeometry(forma, {
      depth: Math.max(0.01, grosor - biselT * 2), bevelEnabled: true, bevelThickness: biselT, bevelSize: bisel,
      bevelSegments: facetado ? 1 : 3, curveSegments: 1
    });
    g.translate(0, 0, -(grosor - biselT * 2) / 2);
    g.computeVertexNormals();
    return { g, forma };
  };

  const sinBase = k.tipo === 'ninguna';
  const dy = sinBase ? 0 : -0.05;
  const matCuerpo = M.acrilico();
  const matCanto = materialCanto();
  const { g: geoCuerpo, forma: formaCuerpo } = extruirPieza(cuerpoPts);
  const cuerpo = new THREE.Mesh(geoCuerpo, matCuerpo);
  const canto = new THREE.Mesh(geoCuerpo, matCanto);
  canto.userData.sinSombra = true;
  canto.renderOrder = 6;
  cuerpo.position.y = canto.position.y = dy;
  interior.add(cuerpo, canto);

  const coloreables = []; // { mat, tono, canto? }
  const tinte = (t) => {
    if (t && t.startsWith('#')) return { mat: M.acrilicoColor(t), fijo: true };
    const mat = M.acrilicoColor(colorHex('azul'));
    coloreables.push({ mat, tono: t === 'claro' ? 1 : 0 });
    return { mat };
  };

  // Incrustaciones: acrílico de color unido a la pieza, a todo su grosor
  for (const x of incr) {
    const recorte = anillo(polygonClipping.intersection([cerrar(cont)], [cerrar(x.pts)]));
    if (!recorte.length) continue;
    const { g } = extruirPieza(recorte, T * 1.002);
    const { mat } = tinte(x.tinte);
    const m = new THREE.Mesh(g, mat);
    m.position.y = dy;
    interior.add(m);
  }

  // Estrellas con capa de color o brillo encima (misma pieza de acrílico)
  for (const e of k.estrellas || []) {
    const pts = estrella(e[0], e[1], e[2], e[3]);
    if (e[4] === 'brillo') {
      const geo = new THREE.ExtrudeGeometry(new THREE.Shape(a3(pts)), { depth: 0.03, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.006, bevelSegments: 1, curveSegments: 1 });
      const brillo = new THREE.Mesh(geo, new THREE.MeshPhysicalMaterial({ color: '#dfe3ea', metalness: 1, roughness: 0.5, envMapIntensity: 1.8, clearcoat: 0.5 }));
      brillo.position.set(0, dy, T / 2 + 0.002);
      interior.add(brillo);
    } else {
      const capa = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape(a3(encoger(pts, 0.25)))), null);
      const { mat } = tinte(e[4] === 'claro' ? 'claro' : 'color');
      mat.transmission = 0.2;
      mat.opacity = 0.92;
      mat.transparent = true;
      capa.material = mat;
      capa.position.set(0, dy, T / 2 + 0.003 + (e[4] === 'color' ? 0.002 : 0));
      interior.add(capa);
    }
  }

  // Aletas de color detrás (o delante) de la pieza
  const porLado = { izq: 0, der: 0 };
  for (const a of k.aletas || []) {
    const pts = a.curva ? muestrear(a.p.map((p) => [p[0], p[1]])) : a.p;
    const lado = pts.reduce((s, p) => s + p[0], 0) / pts.length < cx ? 'izq' : 'der';
    const idx = porLado[lado]++;
    const Ta = T * 0.6;
    const forma = new THREE.Shape(a3(encoger(pts, 0.2)));
    const g = new THREE.ExtrudeGeometry(forma, { depth: Ta - 0.01, bevelEnabled: true, bevelThickness: 0.005, bevelSize: 0.006, bevelSegments: 1, curveSegments: 1 });
    g.translate(0, 0, -(Ta - 0.01) / 2);
    const { mat } = tinte(a.tinte);
    const m = new THREE.Mesh(g, mat);
    const z = T / 2 + Ta / 2 + 0.006 + idx * (Ta + 0.006);
    m.position.set(0, dy, a.delante ? z : -z);
    const c2 = new THREE.Mesh(g, materialCanto(a.tinte?.startsWith('#') ? a.tinte : '#9ab8ff', 1.2));
    c2.position.copy(m.position);
    c2.userData.sinSombra = true;
    c2.renderOrder = 6;
    interior.add(m, c2);
  }

  // Soporte (Diamond): marco negro con centro de color que abraza la pieza
  if (k.soporte) {
    const marco = new THREE.Mesh(new THREE.ExtrudeGeometry(new THREE.Shape(a3(k.soporte)), { depth: T * 2.2, bevelEnabled: true, bevelThickness: 0.01, bevelSize: 0.01, bevelSegments: 1, curveSegments: 1 }), M.laca('#08090c'));
    marco.geometry.translate(0, 0, -T * 1.1);
    const cxs = k.soporte.reduce((s, p) => s + p[0], 0) / k.soporte.length, cys = k.soporte.reduce((s, p) => s + p[1], 0) / k.soporte.length;
    const dentro = k.soporte.map(([x, y]) => [cxs + (x - cxs) * 0.78, cys + (y - cys) * 0.78]);
    const { mat } = tinte('color');
    mat.transmission = 0.2;
    const centro = new THREE.Mesh(new THREE.ExtrudeGeometry(new THREE.Shape(a3(dentro)), { depth: T * 2.2 + 0.05, bevelEnabled: false }), mat);
    centro.geometry.translate(0, 0, -(T * 2.2 + 0.05) / 2);
    marco.position.y = centro.position.y = dy;
    interior.add(marco, centro);
  }

  // Arco de madera (Saturno)
  if (k.arco) {
    const [ccx, ccy] = k.circulo;
    const { r0, r1, a0, a1 } = k.arco;
    const pts = [];
    for (let t = 0; t <= 60; t++) { const a = THREE.MathUtils.degToRad(a0 + ((a1 - a0) * t) / 60); pts.push([ccx + Math.cos(a) * r1, ccy - Math.sin(a) * r1]); }
    for (let t = 60; t >= 0; t--) { const a = THREE.MathUtils.degToRad(a0 + ((a1 - a0) * t) / 60); pts.push([ccx + Math.cos(a) * r0, ccy - Math.sin(a) * r0]); }
    const geo = new THREE.ExtrudeGeometry(new THREE.Shape(a3(pts)), { depth: T * 2.2, bevelEnabled: true, bevelThickness: 0.015, bevelSize: 0.012, bevelSegments: 2, curveSegments: 1 });
    geo.translate(0, 0, -T * 1.1);
    const arco = new THREE.Mesh(geo, M.madera('teca'));
    arco.position.y = dy;
    interior.add(arco);
  }

  // Diseño: impresión de la foto real o grabado editable (personalizador)
  let grabado = null;
  const contornoPx = cont.map(([x, y]) => [x * 10, y * 10]);
  if (modo === 'foto') {
    const mascaras = [
      ...incr.map((x) => x.pts.map(([px, py]) => [px * 10, py * 10])),
      ...(k.estrellas || []).filter((e) => e[4] !== 'brillo').map((e) => estrella(e[0], e[1], e[2] + 0.6, e[3]).map(([px, py]) => [px * 10, py * 10])),
      ...(k.aletas || []).map((a) => a.p.map(([px, py]) => [px * 10, py * 10]))
    ];
    const imp = impresionFoto(slug, contornoPx, mascaras, 12 + (k.faceta ?? 0.6) * 9, yb * 10);
    const tex = new THREE.CanvasTexture(imp.canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    imp.listo.then(() => { tex.needsUpdate = true; });
    const geo = new THREE.ShapeGeometry(formaCuerpo);
    const pos = geo.attributes.position;
    const uv = new Float32Array(pos.count * 2);
    for (let i = 0; i < pos.count; i++) {
      uv[i * 2] = (pos.getX(i) * U + cx) / 80;
      uv[i * 2 + 1] = 1 - (yb - pos.getY(i) * U) / 80;
    }
    geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    const plano = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, toneMapped: false, side: THREE.DoubleSide }));
    plano.position.set(0, dy, T / 2 + 0.0025);
    plano.userData.sinSombra = true;
    plano.renderOrder = 5;
    interior.add(plano);
  } else {
    grabado = crearGrabado(formaCuerpo, { texto: [0.14, 0.22, 0.72, 0.62] });
    grabado.plano.position.set(0, dy, T / 2 + 0.0025);
    interior.add(grabado.plano);
  }

  // Base como en las fotos: barra reflectiva de color sobre bloque de acrílico con cantos facetados
  const tipoBase = k.tipo || 'espejo';
  const matEspejo = M.espejo(colorHex('azul', 'metal'));
  const matClaro = M.acrilico();
  let barra = null;
  if (!sinBase) {
    const W = Math.max(0.9, ((k.base[1] - k.base[0]) / U) * 0.94);
    const esc = tipoBase === 'escalonada';
    const D = esc ? W * 0.62 : 0.4;
    const fija = tipoBase === 'oscura' ? M.espejo('#121317') : tipoBase === 'clara' ? matClaro : matEspejo;
    barra = new THREE.Mesh(new RoundedBoxGeometry(W, 0.15, D, 1, 0.03), fija);
    barra.position.y = -0.075;
    interior.add(barra);
    const capas = esc ? [[W + 0.14, 0.1, D + 0.14, -0.2], [W + 0.3, 0.1, D + 0.3, -0.3]] : [[W + 0.08, 0.12, D + 0.12, -0.21]];
    for (const [w, h, d, y] of capas) {
      const p = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 1, 0.028), M.acrilico());
      p.position.y = y;
      interior.add(p);
    }
  }
  const baseCambia = barra && (tipoBase === 'espejo' || tipoBase === 'escalonada');

  return {
    interior, grabado,
    aplicarColor(clave, animar) {
      const c = COLORES[clave] || COLORES.transparente;
      if (baseCambia) {
        if (clave === 'transparente') barra.material = matClaro;
        else { barra.material = matEspejo; tweenColor(matEspejo.color, c.metal, animar); }
      }
      const t = new THREE.Color('#d4eef7').lerp(new THREE.Color(clave === 'transparente' ? '#d4eef7' : c.hex), 0.3);
      tweenColor(matCuerpo.attenuationColor, '#' + t.getHexString(), animar);
      const luz = new THREE.Color('#c4f1ff').lerp(new THREE.Color(clave === 'transparente' ? '#c4f1ff' : c.metal), 0.7);
      tweenColor(matCanto.uniforms.uColor.value, '#' + luz.getHexString(), animar);
      for (const { mat, tono } of coloreables) {
        const base = new THREE.Color(clave === 'transparente' ? colorHex('azul') : c.hex);
        if (tono === 1) base.offsetHSL(0.02, 0.05, 0.16);
        tweenColor(mat.color, '#' + base.getHexString(), animar);
        tweenColor(mat.attenuationColor, '#' + base.getHexString(), animar);
      }
    }
  };
}

// Silueta SVG desde el calco (botones del personalizador)
export function siluetaCalco(slug) {
  const k = CALCOS[slug];
  let cont = k.circulo ? circulo(...k.circulo, 48) : muestrear(k.c);
  for (const e of k.estrellas || []) cont = anillo(polygonClipping.union([cerrar(cont)], [cerrar(estrella(e[0], e[1], e[2], e[3]))]));
  const xs = cont.map((p) => p[0]), ys = cont.map((p) => p[1]);
  const minX = Math.min(...xs), maxX = Math.max(...xs), minY = Math.min(...ys), maxY = Math.max(...ys);
  const esc = Math.min(40 / (maxX - minX), 44 / (maxY - minY));
  const ox = 24 - ((minX + maxX) / 2) * esc, oy = 3 - minY * esc;
  const d = 'M' + cont.map(([x, y]) => `${(x * esc + ox).toFixed(1)},${(y * esc + oy).toFixed(1)}`).join('L') + 'Z';
  return `<svg viewBox="0 0 48 50" aria-hidden="true"><path d="${d}"/></svg>`;
}
