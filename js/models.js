// Modelos 3D de las piezas de Gravotech. Cada producto tiene su propia ficha en piezas.js,
// trazada a partir de su foto real; aquí se construye y se le aplica el color elegido.
import { CATEGORIAS_SIN_3D } from './config.js';
import { prepararColor } from './color-glb.js';
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { COLORES } from './config.js';
import { M, PLATA, colorHex, tweenColor, materialCanto, extruir, formaDesde, cajaForma, texturasCompartidas } from './materiales.js';
import { crearGrabado } from './grabado3d.js';
import { PIEZAS } from './piezas.js';
import { construirCopaBateador } from './copa-bateador.js';
import { construirAcrilicoCalco, tieneCalco, siluetaCalco } from './acrilico.js';
import { construirAcrilicoFrontal, tieneFrontal, siluetaFrontal } from './acrilico-frontal.js';
import { construirTrofeoFoto, construirPlacaFoto, tieneFoto3D } from './proyectadas.js';
import { CALCOS_TROFEOS } from './calcos-trofeos.js';
import { MODELOS_GLB } from './modelos-glb.js';
import { cargarGLB } from './glb.js';
import {
  construirCopa, construirColumnas, construirPlaca, construirMapa, construirMarco, construirMedalla, construirSello,
  construirSenal, construirLetrero, construirLapida, construirCopasChampan, construirTaza, construirLibreta
} from './constructores.js';

export { PIEZAS };
export const tieneModelo = (p) => !CATEGORIAS_SIN_3D.has(p.categoria) && (Boolean(PIEZAS[p.slug]) || MODELOS_GLB.has(p.slug));
export const tieneModeloFiel = (p) => MODELOS_GLB.has(p?.slug);

// Modelo fiel de Blender (modelos/<slug>.glb): llega por carga asíncrona y ya viene a escala y apoyado en y = 0.
function construirGLB(slug, alto) {
  const interior = cargarGLB(slug, { alto, anchoMax: alto * 1.6 });
  return { interior, grabado: null, listo: interior.listo, aplicarColor() {}, fiel: true };
}

/* ---------- Reconocimientos en acrílico ---------- */
const ARCOIRIS = ['#c0212e', '#e46b1e', '#e7b928', '#1d8a52', '#1e4fbf', '#6b2fa8'];

function piezaExtra(e, matCuerpo, matCanto, coloreables, interior) {
  let shape, prof = 0.1, mat;
  if (e.tipo === 'estrella') { shape = formaDesde({ estrella: [e.c[0], e.c[1], e.c[2], e.c[2] * 0.45, e.rot || 0] }); prof = 0.12; }
  else if (e.tipo === 'cubos') {
    for (let k = 0; k < e.n; k++) {
      const t = k / (e.n - 1);
      const cubo = new THREE.Mesh(new RoundedBoxGeometry(0.11, 0.11, 0.06, 2, 0.01), M.acrilicoColor(ARCOIRIS[k % ARCOIRIS.length]));
      cubo.position.set(e.desde[0] + (e.hasta[0] - e.desde[0]) * t, e.desde[1] + (e.hasta[1] - e.desde[1]) * t - 0.04, 0.1);
      cubo.rotation.z = -0.4;
      interior.add(cubo);
    }
    return;
  } else shape = formaDesde(e);
  if (e.tipo === 'soporte') prof = 0.24;
  if (e.tipo === 'franja') prof = 0.12;
  if (e.mat === 'plata') mat = M.metal(PLATA, 0.38);
  else if (e.mat === 'acrilico' || e.tipo === 'acrilico') mat = matCuerpo;
  else if (e.mat === 'fijo') mat = M.acrilicoColor(e.hex);
  else { mat = M.acrilicoColor(colorHex('azul')); coloreables.push({ mat, tono: e.mat === 'color2' ? 1 : 0 }); }
  const m = new THREE.Mesh(extruir(shape, prof, 0.016), mat);
  m.position.set(0, -0.04, e.z || 0);
  if (e.rot && e.tipo !== 'estrella') m.rotation.z = e.rot;
  interior.add(m);
  if (mat === matCuerpo) {
    const c = new THREE.Mesh(m.geometry, matCanto);
    c.position.copy(m.position);
    c.rotation.copy(m.rotation);
    c.userData.sinSombra = true;
    c.renderOrder = 6;
    interior.add(c);
  }
}

function construirAcrilico(spec) {
  const interior = new THREE.Group();
  const prof = 0.16;
  const shape = formaDesde(spec.cuerpo);
  const caja = cajaForma(shape);
  const matCuerpo = M.acrilico();
  const matCanto = materialCanto();
  const sinBase = spec.base?.tipo === 'ninguna';
  const dy = sinBase ? 0.04 : -0.04;
  const cuerpo = new THREE.Mesh(extruir(shape, prof), matCuerpo);
  cuerpo.position.y = dy;
  const canto = new THREE.Mesh(cuerpo.geometry, matCanto);
  canto.position.y = dy;
  canto.userData.sinSombra = true;
  canto.renderOrder = 6;
  interior.add(cuerpo, canto);

  const coloreables = [];
  for (const e of spec.extras || []) piezaExtra(e, matCuerpo, matCanto, coloreables, interior);
  if (sinBase) for (const o of interior.children.slice(2)) o.position.y += 0.08;

  if (spec.saturno && spec.cuerpo.circulo) {
    const [cx, cy, r] = spec.cuerpo.circulo;
    const a0 = 0.72 * Math.PI, a1 = 1.92 * Math.PI;
    const s = new THREE.Shape();
    s.absarc(cx, cy, r + 0.2, a0, a1, false);
    s.absarc(cx, cy, r - 0.02, a1, a0, true);
    s.closePath();
    const arco = new THREE.Mesh(extruir(s, 0.34, 0.03), M.madera('miel'));
    arco.position.y = dy;
    interior.add(arco);
  }

  const grabado = crearGrabado(shape, { texto: spec.texto, deco: spec.deco });
  grabado.plano.position.set(0, dy, prof / 2 + 0.026);
  interior.add(grabado.plano);

  // Base: bloque reflectivo de color sobre placa de acrílico (como en las fotos)
  const tipoBase = spec.base?.tipo || 'espejo';
  const anchoBase = Math.max(1.0, Math.min(1.6, caja.w * 1.05 + 0.18));
  const matEspejo = M.espejo(colorHex('azul', 'metal'));
  const matClaro = M.acrilico();
  let bloque = null;
  if (!sinBase) {
    const fijo = tipoBase === 'oscura' ? M.espejo('#15161a') : tipoBase === 'clara' ? matClaro : matEspejo;
    bloque = new THREE.Mesh(new RoundedBoxGeometry(anchoBase, 0.2, 0.52, 3, 0.035), fijo);
    bloque.position.y = -0.1;
    interior.add(bloque);
    const placas = tipoBase === 'escalonada' ? [[anchoBase + 0.25, 0.12, 0.85, -0.26], [anchoBase + 0.45, 0.1, 1.0, -0.37]]
      : tipoBase === 'doble' ? [[anchoBase + 0.2, 0.12, 0.7, -0.26], [anchoBase + 0.2, 0.12, 0.7, -0.39]]
        : [[anchoBase + 0.22, 0.12, 0.7, -0.26]];
    for (const [w, h, d, y] of placas) {
      const p = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, 0.03), M.acrilico());
      p.position.y = y;
      interior.add(p);
    }
  }
  const colorBaseCambia = !sinBase && (tipoBase === 'espejo' || tipoBase === 'escalonada' || tipoBase === 'doble');

  return {
    interior, grabado,
    aplicarColor(k, animar) {
      const c = COLORES[k] || COLORES.transparente;
      if (colorBaseCambia) {
        if (k === 'transparente') bloque.material = matClaro;
        else { bloque.material = matEspejo; tweenColor(matEspejo.color, c.metal, animar); }
      }
      const tinte = new THREE.Color('#d4eef7').lerp(new THREE.Color(k === 'transparente' ? '#d4eef7' : c.hex), 0.35);
      tweenColor(matCuerpo.attenuationColor, '#' + tinte.getHexString(), animar);
      const luz = new THREE.Color('#c4f1ff').lerp(new THREE.Color(k === 'transparente' ? '#c4f1ff' : c.metal), 0.7);
      tweenColor(matCanto.uniforms.uColor.value, '#' + luz.getHexString(), animar);
      for (const { mat, tono } of coloreables) {
        const base = new THREE.Color(k === 'transparente' ? colorHex('azul') : c.hex);
        if (tono === 1) base.lerp(new THREE.Color('#ffffff'), 0.35);
        tweenColor(mat.color, '#' + base.getHexString(), animar);
        tweenColor(mat.attenuationColor, '#' + base.getHexString(), animar);
      }
    }
  };
}

/* ---------- Utilidades ---------- */
function normalizar(interior, alto = 2.4) {
  interior.updateMatrixWorld(true);
  const caja = new THREE.Box3().setFromObject(interior);
  const tam = caja.getSize(new THREE.Vector3());
  const s = Math.min(alto / tam.y, (alto * 0.95) / Math.max(tam.x, 0.001));
  interior.scale.setScalar(s);
  interior.updateMatrixWorld(true);
  caja.setFromObject(interior);
  const c = caja.getCenter(new THREE.Vector3());
  interior.position.x -= c.x;
  interior.position.z -= c.z;
  interior.position.y -= caja.min.y;
}
const sombras = (obj) => obj.traverse((o) => { if (o.isMesh && !o.userData.sinSombra && !o.material?.transparent) { o.castShadow = true; o.receiveShadow = true; } });

function construir(spec) {
  switch (spec.tipo) {
    case 'acrilico': return construirAcrilico(spec);
    case 'copa': return construirCopa(spec);
    case 'columnas': return construirColumnas(spec);
    case 'placa': return construirPlaca(spec);
    case 'mapa': return construirMapa(spec);
    case 'marco': return construirMarco(spec);
    case 'medalla': return construirMedalla(spec);
    case 'sello': return construirSello(spec);
    case 'senal': return construirSenal(spec);
    case 'letrero': return construirLetrero(spec);
    case 'lapida': return construirLapida(spec);
    case 'copas-champan': return construirCopasChampan(spec);
    case 'taza': return construirTaza(spec);
    case 'libreta': return construirLibreta(spec);
    case 'copa-bateador': return construirCopaBateador();
    default: return construirAcrilico(PIEZAS['reconocimiento-armonia']);
  }
}

/* ---------- API ---------- */
// producto: objeto de data.js (se busca su ficha por slug) o { modelo: { tipo } } para piezas especiales.
export function crearModelo(producto, { alto = 2.4, grabado = {}, impresion = 'foto' } = {}) {
  if (MODELOS_GLB.has(producto.slug)) return modeloFiel(producto, alto);
  const spec = PIEZAS[producto.slug] || producto.modelo || { tipo: 'acrilico', ...PIEZAS['reconocimiento-armonia'] };
  // Los acrílicos usan su calco fiel a la foto; 'foto' imprime el diseño real, 'grabado' deja el texto editable
  // Copas, columnas y placas: volumen y piel tomados de la foto real
  const b = spec.tipo === 'acrilico' && tieneFrontal(producto.slug) ? construirAcrilicoFrontal(producto.slug, spec.foto, { modo: impresion })
    : spec.tipo === 'acrilico' && tieneCalco(producto.slug) ? construirAcrilicoCalco(producto.slug, spec, { modo: impresion })
    : tieneFoto3D(producto.slug) ? (CALCOS_TROFEOS[producto.slug] ? construirTrofeoFoto(producto.slug) : construirPlacaFoto(producto.slug))
      : construir(spec);
  sombras(b.interior);
  normalizar(b.interior, alto);
  const raiz = new THREE.Group();
  raiz.add(b.interior);

  const colores = producto.colores?.length ? producto.colores : [];
  const inicial = colores.includes(spec.foto) ? spec.foto : colores[0] || null;
  const modelo = {
    raiz, tipo: spec.tipo, colores, grabado: b.grabado, listo: b.listo || Promise.resolve(),
    color: inicial,
    setColor(k, animar = true) { if (!k) return; modelo.color = k; b.aplicarColor(k, animar); },
    setGrabado(datos) { b.grabado?.dibujar(datos); },
    dispose() {
      const compartidas = new Set(texturasCompartidas());
      raiz.traverse((o) => {
        if (o.geometry) o.geometry.dispose();
        if (o.material) {
          for (const mat of Array.isArray(o.material) ? o.material : [o.material]) {
            if (mat.map && !compartidas.has(mat.map) && !mat.map.userData?.compartida) mat.map.dispose();
            mat.dispose();
          }
        }
      });
    }
  };
  if (b.grabado) b.grabado.dibujar(grabado);
  if (modelo.color) modelo.setColor(modelo.color, false);
  else if (spec.tipo === 'acrilico') b.aplicarColor(spec.foto || 'transparente', false);
  return modelo;
}

// Copas, trofeos, placas y medallas con modelo fiel: el color elegido va al pedido, el modelo muestra el acabado del catálogo.
function modeloFiel(producto, alto) {
  const b = construirGLB(producto.slug, alto);
  const raiz = new THREE.Group();
  raiz.add(b.interior);
  const colores = producto.colores?.length ? producto.colores : [];
  // las muestras de color cambian la parte que corresponde de cada pieza (js/color-glb.js), cuando el GLB ya cargó
  let aplicar = null, pendiente = null;
  b.listo.then(() => { aplicar = prepararColor(raiz, producto.slug); if (aplicar && pendiente) aplicar(pendiente); }).catch(() => {});
  const modelo = {
    raiz, tipo: 'fiel', fiel: true, colores, grabado: null, listo: b.listo, color: colores[0] || null,
    setColor(k) { if (!k) return; modelo.color = k; if (aplicar) aplicar(k); else pendiente = k; },
    setGrabado() {},
    dispose() {
      raiz.traverse((o) => {
        o.geometry?.dispose();
        for (const mat of Array.isArray(o.material) ? o.material : o.material ? [o.material] : []) {
          for (const v of Object.values(mat)) if (v?.isTexture && !v.userData?.compartida) v.dispose();
          mat.dispose();
        }
      });
    }
  };
  return modelo;
}

// Silueta SVG de una pieza (botones del personalizador).
export function siluetaSVG(slug) {
  if (tieneFrontal(slug)) return siluetaFrontal(slug);
  if (tieneCalco(slug)) return siluetaCalco(slug);
  const spec = PIEZAS[slug];
  const shapes = [formaDesde(spec.cuerpo)];
  for (const e of spec.extras || []) {
    if (e.tipo === 'estrella') shapes.push(formaDesde({ estrella: [e.c[0], e.c[1], e.c[2], e.c[2] * 0.45, e.rot || 0] }));
    else if (e.tipo !== 'cubos' && e.tipo !== 'panel') shapes.push(formaDesde(e));
  }
  const todos = shapes.flatMap((s) => s.getPoints(24));
  const minX = Math.min(...todos.map((p) => p.x)), maxX = Math.max(...todos.map((p) => p.x));
  const minY = Math.min(...todos.map((p) => p.y)), maxY = Math.max(...todos.map((p) => p.y));
  const esc = Math.min(40 / (maxX - minX), 44 / (maxY - minY));
  const ox = 24 - ((minX + maxX) / 2) * esc, oy = 47;
  let d = '';
  for (const s of shapes) {
    const pts = s.getPoints(24);
    d += 'M' + pts.map((p) => `${(p.x * esc + ox).toFixed(1)},${(oy - (p.y - minY) * esc).toFixed(1)}`).join('L') + 'Z';
  }
  return `<svg viewBox="0 0 48 50" aria-hidden="true"><path d="${d}"/></svg>`;
}
