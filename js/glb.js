// Modelos fieles hechos en Blender (modelos/<slug>.glb, comprimidos con Draco).
// cargarGLB(slug, { alto, base }) devuelve un Group que se llena al terminar la carga (promesa .listo).
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import { envClaro } from './fieles/comun.js';

let cargador = null;
function loader(base) {
  if (cargador) return cargador;
  const draco = new DRACOLoader();
  draco.setDecoderPath(`${base}vendor/three/examples/jsm/libs/draco/gltf/`);
  cargador = new GLTFLoader();
  cargador.setDRACOLoader(draco);
  return cargador;
}

const RAIZ = new URL('../', import.meta.url).href;   // la web puede abrirse desde la raíz o desde tools/

export function cargarGLB(slug, { alto = 2.4, base = RAIZ, anchoMax = Infinity } = {}) {
  const grupo = new THREE.Group();
  grupo.listo = new Promise((ok, mal) => {
    loader(base).load(`${base}modelos/${slug}.glb`, (gltf) => {
      const m = gltf.scene;
      m.traverse((o) => {
        if (!o.isMesh) return;
        // La capa de tinta blanca tapa la impresión frontal en el visor WebGL.
        if (slug === 'trofeo-ficha-poker' && o.name === 'tinta_blanca') o.visible = false;
        o.castShadow = o.receiveShadow = true;
        const mats = Array.isArray(o.material) ? o.material : [o.material];
        for (const mat of mats) {
          // grabados y calcomanías: recorte por alfa nítido, sin ordenar transparencias
          if (mat.map && mat.transparent && mat.name.match(/grabado|calco|campo|capa|tinta|impresion|color|encabezado|cuadros|surtidor/)) {
            if (/^(grabado|capa|campo)/.test(mat.name)) {
              // grabados (texto y filetes): mezcla suave en vez de recorte, porque el recorte borraba las líneas finas
              // en cuanto la placa se ve pequeña; un leve brillo propio los hace legibles sobre mármol o laca oscura
              mat.transparent = true; mat.alphaTest = 0.02; mat.depthWrite = false;
              mat.polygonOffset = true; mat.polygonOffsetFactor = -2;
              mat.map.anisotropy = 8;
              if (mat.name.startsWith('grabado')) { mat.emissive = new THREE.Color('#ffffff').multiplyScalar(0.22); mat.emissiveMap = mat.map; }
              o.renderOrder = 3;
            } else { mat.transparent = false; mat.alphaTest = 0.5; }
          }
          if (mat.transmission > 0) { mat.thickness = mat.thickness || 0.004; mat.roughness = Math.max(mat.roughness, 0.03); }
          // reflejo de estudio claro propio (como en las fotos del catálogo): en el escenario oscuro de la web
          // el oro y la plata reflejaban negro y se veían apagados
          if (mat.isMeshStandardMaterial) {
            mat.envMap = envClaro();
            // girado para que de frente las caras planas pulidas (escudos, discos) reflejen un softbox y no una
            // de las tiras oscuras del estudio
            if (mat.envMapRotation) mat.envMapRotation.set(0, 0.9, 0);
            mat.envMapIntensity = mat.metalness >= 0.5 ? 1.35 : mat.transmission > 0 ? 1.0 : 0.55;
          }
        }
      });
      // a la altura pedida, centrado en X/Z y apoyado en y = 0
      const caja = new THREE.Box3().setFromObject(m);
      const tam = caja.getSize(new THREE.Vector3());
      const k = Math.min(alto / Math.max(tam.y, 1e-6), anchoMax / Math.max(tam.x, 1e-6));
      m.scale.setScalar(k);
      const c = caja.getCenter(new THREE.Vector3());
      m.position.set(-c.x * k, -caja.min.y * k, -c.z * k);
      grupo.add(m);
      ok(grupo);
    }, undefined, mal);
  });
  return grupo;
}

let lista = null;
export async function modelosDisponibles(base = RAIZ) {
  if (!lista) lista = fetch(`${base}modelos/lista.json`).then((r) => r.json()).then((l) => new Set(l.map((x) => x.slug))).catch(() => new Set());
  return lista;
}
