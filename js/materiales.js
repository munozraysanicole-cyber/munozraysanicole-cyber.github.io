// Materiales y texturas compartidos por todos los modelos 3D.
import * as THREE from 'three';
import gsap from 'gsap';
import { COLORES } from './config.js';

/* ---------- Maderas ---------- */
export const MADERAS = {
  cerezo: { base: '#5e1a16', veta: [150, 60, 40] },
  caoba: { base: '#46100f', veta: [120, 36, 28] },
  miel: { base: '#9a5a26', veta: [190, 120, 60] },
  nogal: { base: '#3b2416', veta: [110, 70, 40] },
  natural: { base: '#a8703a', veta: [200, 140, 80] },
  teca: { base: '#6e3a1e', veta: [150, 85, 45] },
  sapelli: { base: '#7a3322', veta: [165, 82, 56] },
  piano: { base: '#0a0a0c', veta: [40, 40, 46] }
};
const cacheMadera = {};
export function texturaMadera(tipo = 'cerezo') {
  if (cacheMadera[tipo]) return cacheMadera[tipo];
  const m = MADERAS[tipo] || MADERAS.cerezo;
  const c = document.createElement('canvas');
  c.width = 256; c.height = 512;
  const g = c.getContext('2d');
  g.fillStyle = m.base;
  g.fillRect(0, 0, 256, 512);
  const vetas = tipo === 'piano' ? 12 : 140;
  for (let i = 0; i < vetas; i++) {
    const x = Math.random() * 256;
    const [r, gg, b] = m.veta;
    g.strokeStyle = `rgba(${r + Math.random() * 40},${gg + Math.random() * 25},${b + Math.random() * 18},${0.06 + Math.random() * 0.22})`;
    g.lineWidth = 0.5 + Math.random() * 2.5;
    g.beginPath();
    g.moveTo(x, 0);
    for (let y = 0; y <= 512; y += 16) g.lineTo(x + Math.sin(y * 0.02 + i) * 6 + Math.sin(y * 0.005 + i * 3) * 10, y);
    g.stroke();
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  cacheMadera[tipo] = t;
  return t;
}
export const texturasCompartidas = () => Object.values(cacheMadera);

/* ---------- Mármol para láminas ---------- */
const cacheMarmol = {};
export function texturaMarmol(fondo = '#0f2a22') {
  if (cacheMarmol[fondo]) return cacheMarmol[fondo];
  const c = document.createElement('canvas');
  c.width = c.height = 512;
  const g = c.getContext('2d');
  g.fillStyle = fondo;
  g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 40; i++) {
    g.strokeStyle = `rgba(255,255,255,${0.03 + Math.random() * 0.08})`;
    g.lineWidth = 0.5 + Math.random() * 2;
    g.beginPath();
    let x = Math.random() * 512, y = Math.random() * 512;
    g.moveTo(x, y);
    for (let k = 0; k < 12; k++) { x += (Math.random() - 0.3) * 60; y += (Math.random() - 0.5) * 60; g.lineTo(x, y); }
    g.stroke();
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  cacheMarmol[fondo] = t;
  return t;
}

// Fondo de estudio a través del acrílico. En las fotos, detrás de cada trofeo hay un fondo gris
// iluminado y por eso el acrílico se lee transparente y claro; en el escenario oscuro de la web, lo que
// se ve a través es negro. Aquí, lo que se transmite recibe una luz gris suave cuando detrás está oscuro
// (si detrás hay algo iluminado, se ve tal cual). Es más fuerte de frente y se apaga al ponerse de canto.
const FONDO_LUZ = new THREE.Color('#77808b').convertSRGBToLinear();
function conFondoDeEstudio(mat, fuerza = 1) {
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.uFondoLuz = { value: FONDO_LUZ.clone().multiplyScalar(fuerza) };
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform vec3 uFondoLuz;')
      // el trozo de transmisión llega sin expandir: se expande aquí para poder tocarlo
      .replace('#include <transmission_fragment>', THREE.ShaderChunk.transmission_fragment)
      .replace('totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );',
        `float oscuro = 1.0 - clamp( dot( transmitted.rgb, vec3( 0.2126, 0.7152, 0.0722 ) ) * 5.0, 0.0, 1.0 );
	vec3 fondoEstudio = uFondoLuz * ( 0.35 + 0.65 * pow( saturate( dot( n, v ) ), 0.7 ) );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb + fondoEstudio * oscuro, material.transmission );`);
  };
  mat.customProgramCacheKey = () => `fondoEstudio${fuerza}`;
  return mat;
}

/* ---------- Materiales ---------- */
export const M = {
  // Acrílico pulido: transmisión con algo de dispersión (el arcoíris tenue que se ve en biseles y cantos),
  // superficie casi espejo y reflejo fuerte del estudio para que facetas y filos destellen al girar.
  acrilico: () => conFondoDeEstudio(new THREE.MeshPhysicalMaterial({
    color: '#ffffff', roughness: 0.015, metalness: 0, transmission: 1, thickness: 0.35, ior: 1.49, dispersion: 0.35,
    clearcoat: 1, clearcoatRoughness: 0.02, attenuationColor: new THREE.Color('#d4eef7'), attenuationDistance: 2.5,
    specularIntensity: 1, specularColor: new THREE.Color('#ffffff'), envMapIntensity: 2.4,
    // un velo muy leve para que la cara se lea como cristal aun sobre fondo oscuro
    sheen: 0.35, sheenColor: new THREE.Color('#e3f4ff'), sheenRoughness: 0.35
  })),
  // Biseles, facetas y cantos pulidos. En el acrílico real se encienden por reflexión interna: three.js no la
  // calcula, así que este material refleja mucho más el estudio (índice alto, algo de lechosidad y un leve
  // tornasol) para que el filo destelle blanco y con arcoíris cuando la faceta queda frente a una luz.
  acrilicoBisel: ({ lechoso = 0.62 } = {}) => conFondoDeEstudio(new THREE.MeshPhysicalMaterial({
    color: '#ffffff', roughness: 0.04, metalness: 0, transmission: lechoso, thickness: 0.12, ior: 2.1, dispersion: 1.2,
    clearcoat: 1, clearcoatRoughness: 0, specularIntensity: 1, envMapIntensity: 3.6,
    iridescence: 0.3, iridescenceIOR: 1.6, iridescenceThicknessRange: [260, 620],
    attenuationColor: new THREE.Color('#d4eef7'), attenuationDistance: 1.2
  }), 1.4),
  acrilicoColor: (hex) => new THREE.MeshPhysicalMaterial({
    color: hex, roughness: 0.08, metalness: 0, transmission: 0.55, thickness: 0.2, ior: 1.49, clearcoat: 1,
    attenuationColor: new THREE.Color(hex), attenuationDistance: 0.6, envMapIntensity: 1.3,
    // el acrílico de color brilla con la luz de la base, como en las fotos
    emissive: new THREE.Color(hex).multiplyScalar(0.28)
  }),
  metal: (hex, rugosidad = 0.16) => new THREE.MeshPhysicalMaterial({ color: hex, metalness: 1, roughness: rugosidad, clearcoat: 0.4, clearcoatRoughness: 0.15, envMapIntensity: 1.6 }),
  // cromo pulido (postes, tornillos, estrellas espejo): refleja el estudio casi sin difuso
  cromo: () => new THREE.MeshPhysicalMaterial({ color: '#f1f3f6', metalness: 1, roughness: 0.08, clearcoat: 1, clearcoatRoughness: 0.02, envMapIntensity: 2.4 }),
  // acrílico espejo plateado (estrellas de Casiopea): un espejo perfecto se ve negro en el escenario oscuro;
  // con un satinado leve recoge la luz del estudio como en las fotos
  plataEspejo: () => new THREE.MeshPhysicalMaterial({ color: '#e4e8ee', metalness: 1, roughness: 0.24, clearcoat: 1, clearcoatRoughness: 0.05, envMapIntensity: 2.6 }),
  espejo: (hex) => new THREE.MeshPhysicalMaterial({ color: hex, metalness: 0.85, roughness: 0.12, clearcoat: 1, envMapIntensity: 1.6 }),
  laca: (hex = '#0b0f17') => new THREE.MeshPhysicalMaterial({ color: hex, roughness: 0.26, metalness: 0.1, clearcoat: 1, clearcoatRoughness: 0.08, envMapIntensity: 0.9 }),
  madera: (tipo = 'cerezo') => new THREE.MeshPhysicalMaterial({
    map: texturaMadera(tipo), roughness: tipo === 'piano' ? 0.12 : 0.36, clearcoat: tipo === 'natural' ? 0.2 : 1, clearcoatRoughness: 0.08, envMapIntensity: 0.9
  }),
  terciopelo: (hex) => new THREE.MeshPhysicalMaterial({
    color: hex, roughness: 1, sheen: 1, sheenColor: new THREE.Color(hex).lerp(new THREE.Color('#ffffff'), 0.45), sheenRoughness: 0.45, envMapIntensity: 0.3
  }),
  plastico: (hex, rugosidad = 0.35) => new THREE.MeshPhysicalMaterial({ color: hex, roughness: rugosidad, clearcoat: 0.6, envMapIntensity: 0.8 }),
  vidrio: () => new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: 0.02, transmission: 1, thickness: 0.05, ior: 1.5, envMapIntensity: 1.8, side: THREE.DoubleSide })
};

export const ORO = '#f4c66a';
export const PLATA = '#e4e7eb';
export const BRONCE = '#c98550';
export const colorHex = (k, prop = 'hex') => (COLORES[k] || COLORES.dorado)[prop];
export const metalDe = (k) => ({ dorado: ORO, oro: ORO, plateado: PLATA, plata: PLATA, bronce: BRONCE }[k] || colorHex(k, 'metal'));

export function tweenColor(color, hex, animar = true) {
  const d = new THREE.Color(hex);
  if (!animar) { color.copy(d); return; }
  gsap.to(color, { r: d.r, g: d.g, b: d.b, duration: 0.9, ease: 'power2.out', overwrite: true });
}

// Brillo en los cantos del acrílico: la luz de la base sube por los bordes, como en las fotos del taller.
export function materialCanto(color = '#bfefff', fuerza = 1.4) {
  return new THREE.ShaderMaterial({
    uniforms: { uColor: { value: new THREE.Color(color) }, uFuerza: { value: fuerza } },
    vertexShader: /* glsl */`
      varying vec3 vN; varying vec3 vV; varying float vY;
      void main() {
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vN = normalize(normalMatrix * normal);
        vV = normalize(-mv.xyz);
        vY = position.y;
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */`
      uniform vec3 uColor; uniform float uFuerza;
      varying vec3 vN; varying vec3 vV; varying float vY;
      void main() {
        float f = pow(1.0 - abs(dot(normalize(vN), normalize(vV))), 2.4);
        float base = 0.55 + 0.75 * (1.0 - smoothstep(0.0, 2.2, vY));
        gl_FragColor = vec4(uColor * uFuerza * base, f);
      }`,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending
  });
}

/* ---------- Geometría ---------- */
export const v3 = (x, y, z = 0) => new THREE.Vector3(x, y, z);
export const torno = (pts, mat, seg = 72) => new THREE.Mesh(new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(Math.max(0.0005, r), y)), seg), mat);
export function hueso(a, b, r, mat) {
  const largo = a.distanceTo(b);
  const m = new THREE.Mesh(new THREE.CapsuleGeometry(r, Math.max(0.001, largo), 6, 12), mat);
  m.position.copy(a).add(b).multiplyScalar(0.5);
  m.quaternion.setFromUnitVectors(v3(0, 1, 0), b.clone().sub(a).normalize());
  return m;
}
export function extruir(shape, prof = 0.16, bisel = 0.022, curvas = 48) {
  const g = new THREE.ExtrudeGeometry(shape, { depth: prof, bevelEnabled: bisel > 0, bevelThickness: bisel, bevelSize: bisel, bevelSegments: 3, curveSegments: curvas });
  g.translate(0, 0, -prof / 2);
  g.computeVertexNormals();
  return g;
}

// Forma 2D desde una descripción: { ruta: 'M x y L x y Q cx cy x y C ... Z' } | { poli } | { circulo } | { elipse } | { estrella } | { octagono }
export function formaDesde(d) {
  if (d instanceof THREE.Shape) return d;
  if (d.ruta) {
    const t = d.ruta.trim().split(/[\s,]+/);
    let i = 0;
    const n = () => parseFloat(t[i++]);
    const s = new THREE.Shape();
    while (i < t.length) {
      const c = t[i++];
      if (c === 'M') s.moveTo(n(), n());
      else if (c === 'L') s.lineTo(n(), n());
      else if (c === 'Q') { const a = n(), b = n(), x = n(), y = n(); s.quadraticCurveTo(a, b, x, y); }
      else if (c === 'C') { const a = n(), b = n(), e = n(), f = n(), x = n(), y = n(); s.bezierCurveTo(a, b, e, f, x, y); }
      else if (c === 'Z') s.closePath();
    }
    return s;
  }
  if (d.poli) {
    const s = new THREE.Shape();
    d.poli.forEach(([x, y], k) => (k ? s.lineTo(x, y) : s.moveTo(x, y)));
    s.closePath();
    return s;
  }
  if (d.circulo) {
    const [cx, cy, r] = d.circulo;
    const s = new THREE.Shape();
    s.absarc(cx, cy, r, 0, Math.PI * 2, false);
    return s;
  }
  if (d.elipse) {
    const [cx, cy, rx, ry] = d.elipse;
    const pts = [];
    for (let k = 0; k <= 96; k++) {
      const a = (k / 96) * Math.PI * 2;
      const y = cy + Math.sin(a) * ry;
      pts.push([cx + Math.cos(a) * rx, Math.max(0.02, y)]);
    }
    return formaDesde({ poli: pts });
  }
  if (d.estrella) {
    const [cx, cy, R, r = R * 0.45, rot = 0, puntas = 5] = d.estrella;
    const pts = [];
    for (let k = 0; k < puntas * 2; k++) {
      const a = Math.PI / 2 + rot + (k * Math.PI) / puntas;
      const rr = k % 2 === 0 ? R : r;
      pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]);
    }
    return formaDesde({ poli: pts });
  }
  if (d.octagono) {
    const [cx, cy, r] = d.octagono;
    const pts = [];
    for (let k = 0; k < 8; k++) { const a = Math.PI / 8 + (k * Math.PI) / 4; pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); }
    return formaDesde({ poli: pts });
  }
  throw new Error('Forma desconocida');
}

// Cuadro de una forma
export function cajaForma(shape) {
  const pts = shape.getPoints(64);
  const caja = { minX: Infinity, minY: Infinity, maxX: -Infinity, maxY: -Infinity };
  for (const p of pts) { caja.minX = Math.min(caja.minX, p.x); caja.maxX = Math.max(caja.maxX, p.x); caja.minY = Math.min(caja.minY, p.y); caja.maxY = Math.max(caja.maxY, p.y); }
  caja.w = caja.maxX - caja.minX; caja.h = caja.maxY - caja.minY;
  return caja;
}

// Lienzo con texto o gráfico, como textura
export function lienzo(w, h, dibujar) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  dibujar(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}
