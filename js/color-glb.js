// Cambio de color en los modelos fieles de Blender (modelos/<slug>.glb).
// Cada pieza dice qué cambia con la muestra elegida, igual que en el taller:
//  - copas y medallas: el metal entero pasa a dorado, plateado o bronce;
//  - trofeos de columnas: el tubo de color de las columnas;
//  - placas: la plancha o el campo de color.
// Las texturas de esas partes (mármol, foil, granulado) se pasan a gris una vez y se tiñen con el color.
import * as THREE from 'three';
import { COLORES } from './config.js';

const METAL = { dorado: '#d9b56a', plateado: '#d3d7dc', bronce: '#b8804e', gris: '#9aa1aa' };
const metales = (excluir = []) => ({ modo: 'metal', excluir });
const parte = (...mats) => ({ modo: 'parte', mats });

export const COLOR_GLB = {
  'copa-310': metales(), 'copa-amc-313-a': metales(), 'copa-c-124': metales(), 'copa-c-125': metales(),
  'copa-c-202': metales(), 'copa-c-2214': metales(), 'copa-c-2710': metales(), 'copa-c-77': metales(),
  'copa-dtc-50-a': metales(),
  'medallas-de-metal': metales(['laton_cepillado']),
  'trofeos-de-1-columna': parte('marmol_negro'),
  'trofeos-de-2-columnas': parte('marmol_azul'),
  'trofeos-de-3-columnas': parte('verde_hielo'),
  'trofeos-de-4-columnas': parte('columna_roja'),
  'trofeos-columna-ancha': parte('holo_rojo'),
  'placa-alejandria': parte('marmol_verde'),
  'placa-cartagena': parte('marmol_verde'),
  'placa-clasica': parte('capa_oscura'),
  'placa-en-acrilico-dominicana': parte('acrilico'),
  'placa-enmarcada-da-vinci-en-dorado': parte('terciopelo_vino'),
  'placa-enmarcada-da-vinci-en-plateado': parte('terciopelo_noche'),
  'placa-esparta': parte('laca_negra'),
  'placa-florencia': parte('panel_negro'),
  'placa-imperial': parte('plancha_negra'),
  'placa-monaco': parte('campo_negro'),
  'placa-nogal': parte('campo_azul'),
  'placa-petra': parte('panel_negro'),
  'placa-roma': parte('plata_cepillada', 'peltre_granulado')
};

const grises = new WeakMap();
function texturaGris(tex) {
  if (grises.has(tex)) return grises.get(tex);
  const img = tex.image;
  const w = img?.width || 0, h = img?.height || 0;
  if (!w || !h) return tex;
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d');
  // gris aclarado hasta un brillo medio fijo: el color de la muestra multiplica la textura y conserva
  // vetas, foil o granulado sin que las texturas oscuras (mármol verde, campo negro) queden negras
  const m = document.createElement('canvas'); m.width = m.height = 16;
  const gm = m.getContext('2d'); gm.filter = 'grayscale(1)'; gm.drawImage(img, 0, 0, 16, 16);
  const px = gm.getImageData(0, 0, 16, 16).data;
  let media = 0; for (let i = 0; i < px.length; i += 4) media += px[i];
  media = Math.max(8, media / (px.length / 4));
  g.filter = `grayscale(1) brightness(${(205 / media).toFixed(3)}) contrast(1.1)`;
  g.drawImage(img, 0, 0);
  const t = new THREE.CanvasTexture(c);
  for (const k of ['flipY', 'colorSpace', 'wrapS', 'wrapT', 'channel', 'anisotropy']) t[k] = tex[k];
  t.repeat.copy(tex.repeat); t.offset.copy(tex.offset); t.rotation = tex.rotation;
  t.needsUpdate = true;
  grises.set(tex, t);
  return t;
}

const luz = (c) => 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b;

// Devuelve aplicar(k) para el modelo ya cargado, o null si la pieza no tiene reglas de color.
export function prepararColor(raiz, slug) {
  const regla = COLOR_GLB[slug];
  if (!regla) return null;
  const mats = new Set();
  raiz.traverse((o) => { if (o.isMesh) for (const m of [].concat(o.material)) mats.add(m); });
  const elegidos = [...mats].filter((m) => regla.modo === 'metal'
    ? m.metalness >= 0.5 && !regla.excluir.includes(m.name) && luz(m.color) > 0.08
    : regla.mats.some((n) => m.name === n || m.name.startsWith(n)));
  // copia del estado original de cada material (para volver al acabado del catálogo y para medir brillos)
  const orig = new Map(elegidos.map((m) => [m, { color: m.color.clone(), map: m.map, metalness: m.metalness, roughness: m.roughness }]));
  return function aplicar(k) {
    const def = COLORES[k];
    if (!def) return;
    const esMetal = k in METAL;
    for (const [m, o] of orig) {
      if (regla.modo === 'metal') {
        // mismo brillo relativo de cada pieza (pulido, satinado, granulado), con el tono del metal elegido
        const destino = new THREE.Color(METAL[k] || def.metal);
        const f = Math.min(1.2, Math.max(0.7, luz(o.color) / 0.5));
        m.color.copy(destino).multiplyScalar(o.map ? 1 : f);
        if (o.map) m.map = texturaGris(o.map);
      } else {
        if (o.map) m.map = texturaGris(o.map);
        if (esMetal) {
          m.color.set(METAL[k]); m.metalness = 1; m.roughness = Math.min(o.roughness, 0.35);
        } else {
          m.color.set(def.hex); m.metalness = o.metalness; m.roughness = o.roughness;
          if (k === 'transparente') { m.transparent = true; m.opacity = 0.55; }
        }
      }
      m.needsUpdate = true;
    }
  };
}
