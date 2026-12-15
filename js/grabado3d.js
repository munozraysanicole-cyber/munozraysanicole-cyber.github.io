// Grabado sobre una pieza 3D: la textura se recorta con la silueta de la pieza
// y el texto se dibuja dentro de un recuadro relativo a esa silueta.
import * as THREE from 'three';
import { dibujarGrabado } from './grabado.js';
import { cajaForma } from './materiales.js';

const nuevoCanvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

function dibujarDeco(ctx, W, H, deco, estilo) {
  if (!deco) return;
  ctx.save();
  ctx.strokeStyle = estilo === 'oro' ? 'rgba(240,214,150,0.55)' : 'rgba(225,240,250,0.45)';
  ctx.lineWidth = Math.max(1.5, W / 260);
  if (deco === 'arcos') {
    for (let k = 0; k < 5; k++) {
      ctx.beginPath();
      ctx.moveTo(W * (0.08 + k * 0.05), H);
      ctx.bezierCurveTo(W * 0.3, H * (0.72 - k * 0.02), W * 0.7, H * (0.78 - k * 0.03), W * (0.95 - k * 0.04), H * (0.62 + k * 0.04));
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(W * (0.92 - k * 0.05), H);
      ctx.bezierCurveTo(W * 0.7, H * (0.72 - k * 0.02), W * 0.3, H * (0.78 - k * 0.03), W * (0.05 + k * 0.04), H * (0.62 + k * 0.04));
      ctx.stroke();
    }
  } else if (deco === 'barridos') {
    for (let k = 0; k < 4; k++) {
      ctx.beginPath();
      ctx.moveTo(W * (0.55 + k * 0.08), H);
      ctx.quadraticCurveTo(W * (0.95 - k * 0.02), H * 0.55, W * (0.7 + k * 0.08), H * (0.05 + k * 0.04));
      ctx.stroke();
    }
  } else if (deco === 'anillo') {
    ctx.beginPath();
    ctx.arc(W / 2, H / 2, Math.min(W, H) * 0.43, 0, Math.PI * 2);
    ctx.stroke();
  } else if (deco === 'borde') {
    const m = W * 0.05;
    ctx.strokeRect(m, m, W - m * 2, H - m * 2);
  }
  ctx.restore();
}

// texto: [x, y, ancho, alto] como fracción de la caja de la silueta (y medida desde arriba)
export function crearGrabado(shape, { texto = [0.13, 0.16, 0.74, 0.64], estilo = 'escarcha', deco = null } = {}) {
  const caja = cajaForma(shape);
  const ancho = 720, alto = Math.max(160, Math.min(1100, Math.round((ancho * caja.h) / caja.w)));
  const visible = nuevoCanvas(ancho, alto);
  const completo = nuevoCanvas(ancho, alto);
  const caj = nuevoCanvas(Math.round(ancho * texto[2]), Math.round(alto * texto[3]));

  const geo = new THREE.ShapeGeometry(shape, 48);
  const pos = geo.attributes.position;
  const uv = new Float32Array(pos.count * 2);
  for (let i = 0; i < pos.count; i++) {
    uv[i * 2] = (pos.getX(i) - caja.minX) / caja.w;
    uv[i * 2 + 1] = (pos.getY(i) - caja.minY) / caja.h;
  }
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  const tex = new THREE.CanvasTexture(visible);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  const plano = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({
    map: tex, transparent: true, depthWrite: false, toneMapped: false,
    opacity: estilo === 'oscuro' ? 0.95 : 0.92, side: estilo === 'escarcha' ? THREE.DoubleSide : THREE.FrontSide
  }));
  plano.userData.sinSombra = true;
  plano.renderOrder = 5;

  const g = {
    canvas: visible, completo, tex, plano, estilo, datos: {},
    componer(datos = {}) {
      g.datos = { ...g.datos, ...datos };
      const ctx = completo.getContext('2d');
      ctx.clearRect(0, 0, ancho, alto);
      dibujarDeco(ctx, ancho, alto, deco, g.estilo);
      dibujarGrabado(caj, g.datos, g.estilo);
      ctx.drawImage(caj, Math.round(ancho * texto[0]), Math.round(alto * texto[1]));
    },
    dibujar(datos = {}) {
      g.componer(datos);
      const ctx = visible.getContext('2d');
      ctx.clearRect(0, 0, ancho, alto);
      ctx.drawImage(completo, 0, 0);
      tex.needsUpdate = true;
    },
    // u, v en 0..1 sobre la caja de la silueta (v desde arriba) -> punto en el mundo
    puntoMundo(u, v) { return plano.localToWorld(new THREE.Vector3(caja.minX + u * caja.w, caja.maxY - v * caja.h, 0.004)); },
    // zona del texto en coordenadas 0..1 (para que el láser recorra solo donde hay grabado)
    zonaTexto: { u0: texto[0], u1: texto[0] + texto[2], v0: texto[1], v1: texto[1] + texto[3] }
  };
  return g;
}
