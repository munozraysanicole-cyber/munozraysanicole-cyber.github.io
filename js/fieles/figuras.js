// Figuritas de los trofeos, esculpidas como pieza fundida (escultura.js) con la pose leída en las láminas
// aprobadas: frente para x/y, perfil para z. Unidades: alto del cuerpo = 1, pies en y = 0, mira a +z.
import * as THREE from 'three';
import { esculpir, cap, eli, caja, toro, cil } from './escultura.js';
import { mat as M } from './comun.js';

const lerp = (a, b, t) => a.map((v, k) => v + (b[k] - v) * t);

// Cuerpo humano a partir de articulaciones. Radios para alto 1; `mus` engrosa (fisicoculturista),
// `mujer` afina cintura y hombros; ropa: short, camiseta, falda.
function humano(j, { mus = 1, mujer = false, short = false, camiseta = false, falda = false, pelo = null } = {}) {
  const P = [];
  const h = mujer ? 0.88 : 1;
  const ht = mujer ? 0.9 : 1;
  // tronco
  P.push(eli(j.pelvis, [0.074 * (mujer ? 1.1 : 1), 0.065, 0.055], j.rotPelvis));
  P.push(cap(j.pelvis, lerp(j.pelvis, j.pecho, 0.6), 0.058 * ht, 0.066 * ht * mus));
  P.push(eli(j.pecho, [0.104 * h * mus, 0.085, 0.06 * mus], j.rotPecho));
  if (mujer) for (const s of [-1, 1]) P.push(eli([j.pecho[0] + s * 0.04, j.pecho[1] - 0.01, j.pecho[2] + 0.045], [0.034, 0.032, 0.03], null, { k: 0.02 }));
  if (mus > 1.1) {
    // pectorales y abdominales marcados
    for (const s of [-1, 1]) P.push(eli([j.pecho[0] + s * 0.048, j.pecho[1] + 0.01, j.pecho[2] + 0.04], [0.05, 0.035, 0.03], null, { k: 0.02 }));
    for (let r = 0; r < 3; r++) for (const s of [-1, 1]) P.push(eli([j.pecho[0] + s * 0.022, j.pecho[1] - 0.075 - r * 0.045, j.pecho[2] + 0.045], [0.02, 0.018, 0.016], null, { k: 0.012 }));
  }
  P.push(cap(j.hombroI, j.hombroD, 0.045 * h * mus, 0.045 * h * mus));
  if (mus > 1.1) for (const hm of [j.hombroI, j.hombroD]) P.push(eli(hm, [0.05, 0.045, 0.048], null, { k: 0.02 }));
  // cuello y cabeza (con nariz y mentón para que se lea de perfil)
  P.push(cap(j.cuello, j.cabeza, 0.03 * mus, 0.026));
  P.push(eli(j.cabeza, [0.048, 0.06, 0.054], j.rotCabeza, { k: 0.012 }));
  const fr = j.frente || [0, 0, 1];
  P.push(eli([j.cabeza[0] + fr[0] * 0.05, j.cabeza[1] - 0.005, j.cabeza[2] + fr[2] * 0.05], [0.009, 0.014, 0.012], null, { k: 0.01 }));
  if (pelo === 'cola') P.push(cap([j.cabeza[0] - fr[0] * 0.04, j.cabeza[1] + 0.01, j.cabeza[2] - fr[2] * 0.04], j.cola, 0.026, 0.012, { k: 0.02 }));
  if (pelo === 'corto') P.push(eli([j.cabeza[0] - fr[0] * 0.006, j.cabeza[1] + 0.02, j.cabeza[2] - fr[2] * 0.006], [0.05, 0.045, 0.054], j.rotCabeza, { k: 0.01 }));
  // brazos y piernas
  for (const s of ['I', 'D']) {
    const hm = j['hombro' + s];
    P.push(cap(hm, j['codo' + s], 0.036 * mus, 0.027 * mus));
    P.push(cap(j['codo' + s], j['mano' + s], 0.027 * mus, 0.019));
    P.push(eli(j['mano' + s], [0.022, 0.027, 0.018], null, { k: 0.012 }));
    const c = j['cadera' + s];
    P.push(cap(c, j['rodilla' + s], 0.05 * mus * (mujer ? 0.96 : 1), 0.035));
    if (mus > 1.1) P.push(eli(lerp(c, j['rodilla' + s], 0.45), [0.05, 0.08, 0.05], null, { k: 0.03 }));
    P.push(cap(j['rodilla' + s], j['tobillo' + s], 0.036 * (mus > 1.1 ? 1.15 : 1), 0.021));
    P.push(eli(lerp(j['rodilla' + s], j['tobillo' + s], 0.3), [0.035, 0.06, 0.04], null, { k: 0.025 }));
    const pt = j['punta' + s] || [j['tobillo' + s][0], 0.012, j['tobillo' + s][2] + 0.09];
    P.push(cap(j['tobillo' + s], pt, 0.024, 0.02, { k: 0.012 }));
  }
  if (short) for (const s of ['I', 'D']) P.push(cap(j['cadera' + s], lerp(j['cadera' + s], j['rodilla' + s], 0.45), 0.06, 0.054, { k: 0.01 }));
  if (camiseta) {
    P.push(cap(j.pelvis, j.pecho, 0.068, 0.084, { k: 0.015 }));
    for (const s of ['I', 'D']) P.push(cap(j['hombro' + s], lerp(j['hombro' + s], j['codo' + s], 0.4), 0.045, 0.04, { k: 0.015 }));
  }
  if (falda) {
    const c = lerp(j.caderaI, j.caderaD, 0.5);
    P.push(cap([c[0], c[1] + 0.04, c[2]], [c[0] + (j.vuelo?.[0] || 0), c[1] - 0.11, c[2] + (j.vuelo?.[2] || 0)], 0.062, 0.088, { k: 0.008 }));
  }
  return P;
}

// Une la malla esculpida con su material
const malla = (prims, material, celda = 0.008) => new THREE.Mesh(esculpir(prims, { celda, suave: 0.022 }), material);

// Pedestal redondo de la figurita (el tornillo que la fija a la copa)
function pedestal(r, h, material) {
  const g = new THREE.LatheGeometry([[0.001, 0], [r, 0], [r, h * 0.6], [r * 0.82, h], [0.001, h]].map(([a, b]) => new THREE.Vector2(a, b)), 48);
  return new THREE.Mesh(g, material);
}

/* ---------- Tenista (copa C-124): mujer sacando, raqueta detrás de la cabeza ---------- */
export function tenista(material = M.oro()) {
  const j = {
    tobilloI: [-0.06, 0.05, 0.03], puntaI: [-0.08, 0.012, 0.13], tobilloD: [0.08, 0.06, -0.06], puntaD: [0.11, 0.012, 0.02],
    rodillaI: [-0.075, 0.29, 0.06], rodillaD: [0.06, 0.3, -0.01], caderaI: [-0.05, 0.52, 0], caderaD: [0.055, 0.52, 0],
    pelvis: [0, 0.545, 0], pecho: [0.015, 0.73, -0.025], cuello: [0.03, 0.84, -0.04], cabeza: [0.05, 0.925, -0.03],
    rotCabeza: [-0.35, 0, 0], frente: [0.3, 0, 0.9], cola: [-0.03, 0.83, -0.12],
    hombroI: [-0.075, 0.8, -0.03], hombroD: [0.105, 0.81, -0.035],
    codoI: [-0.2, 0.77, -0.06], manoI: [-0.235, 0.9, -0.07],
    codoD: [0.17, 0.98, -0.02], manoD: [0.24, 1.14, -0.01], vuelo: [0.02, 0, -0.02]
  };
  const P = humano(j, { mujer: true, falda: true, pelo: 'cola' });
  // raqueta: mango desde la mano hacia arriba, aro ovalado con cuerdas (en el plano frontal, girado atrás)
  const cabezaR = [-0.13, 1.16, -0.1];
  P.push(cap(j.manoI, lerp(j.manoI, cabezaR, 0.55), 0.012, 0.011, { k: 0.006 }));
  const g = new THREE.Group();
  g.add(malla(P, material, 0.0085));
  const aro = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.008, 10, 40), material);
  aro.scale.set(0.8, 1, 1);
  aro.position.set(...cabezaR);
  aro.rotation.set(0.35, 0.2, -0.45);
  const cuerdas = new THREE.Mesh(new THREE.CircleGeometry(0.066, 32), new THREE.MeshPhysicalMaterial({ color: material.color, metalness: 1, roughness: 0.5, transparent: true, opacity: 0.55, side: THREE.DoubleSide }));
  cuerdas.scale.copy(aro.scale); cuerdas.position.copy(aro.position); cuerdas.rotation.copy(aro.rotation);
  const cuello = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.07, 8), material);
  cuello.position.copy(new THREE.Vector3(...lerp(j.manoI, cabezaR, 0.7)));
  cuello.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(...cabezaR).sub(new THREE.Vector3(...j.manoI)).normalize());
  g.add(aro, cuerdas, cuello);
  g.add(pedestal(0.12, 0.03, material));
  return g;
}

/* ---------- Pesista (copa C-77): fisicoculturista con la barra sobre la cabeza ---------- */
export function pesista(material = M.oro()) {
  const j = {
    tobilloI: [-0.1, 0.05, 0], puntaI: [-0.13, 0.012, 0.09], tobilloD: [0.1, 0.05, 0], puntaD: [0.13, 0.012, 0.09],
    rodillaI: [-0.095, 0.29, 0.02], rodillaD: [0.095, 0.29, 0.02], caderaI: [-0.06, 0.52, 0], caderaD: [0.06, 0.52, 0],
    pelvis: [0, 0.545, 0], pecho: [0, 0.74, 0.005], cuello: [0, 0.85, 0], cabeza: [0, 0.93, 0.005],
    hombroI: [-0.13, 0.81, 0], hombroD: [0.13, 0.81, 0],
    codoI: [-0.22, 0.98, 0], manoI: [-0.2, 1.17, 0], codoD: [0.22, 0.98, 0], manoD: [0.2, 1.17, 0]
  };
  const P = humano(j, { mus: 1.28, short: false, pelo: 'corto' });
  // calzón corto
  P.push(eli([0, 0.52, 0], [0.095, 0.05, 0.068], null, { k: 0.01 }));
  const g = new THREE.Group();
  g.add(malla(P, material, 0.0085));
  // barra con discos (varios discos de distinto tamaño a cada lado)
  const barra = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.86, 16), material);
  barra.rotation.z = Math.PI / 2; barra.position.set(0, 1.185, 0);
  g.add(barra);
  for (const s of [-1, 1]) {
    [[0.3, 0.1, 0.022], [0.326, 0.095, 0.022], [0.352, 0.085, 0.02], [0.376, 0.07, 0.018]].forEach(([x, r, w]) => {
      const d = new THREE.Mesh(new THREE.CylinderGeometry(r, r, w, 40), material);
      d.rotation.z = Math.PI / 2; d.position.set(s * x, 1.185, 0);
      g.add(d);
    });
    const tope = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.02, 16), material);
    tope.rotation.z = Math.PI / 2; tope.position.set(s * 0.278, 1.185, 0);
    g.add(tope);
  }
  g.add(pedestal(0.17, 0.035, material));
  return g;
}

// Disco porta-medallón: aro (liso, laureles o texturado) con inserto
function medallon(r, material, { laurel = false, centroNegro = false, inserto = '#2b2a22' } = {}) {
  const g = new THREE.Group();
  if (laurel) {
    const P = [toro([0, 0, 0], r * 0.92, r * 0.07)];
    const n = 22;
    for (let k = 0; k < n; k++) {
      const a = (k / n) * Math.PI * 2;
      for (const [dr, giro] of [[0.07, 0.45], [-0.07, -0.45]]) {
        const rr = r * (0.92 + dr);
        P.push(eli([Math.cos(a) * rr, Math.sin(a) * rr, r * 0.04], [r * 0.13, r * 0.05, r * 0.045], [0, 0, a + Math.PI / 2 + giro], { k: r * 0.03 }));
      }
    }
    g.add(new THREE.Mesh(esculpir(P, { celda: r * 0.035, suave: r * 0.05 }), material));
  } else {
    const aro = new THREE.Mesh(new THREE.TorusGeometry(r * 0.94, r * 0.07, 14, 64), material);
    g.add(aro);
    const borde = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.94, r * 0.94, r * 0.12, 64, 1, true), material);
    borde.rotation.x = Math.PI / 2;
    g.add(borde);
  }
  // inserto (cara del medallón)
  const caraMat = centroNegro
    ? new THREE.MeshPhysicalMaterial({ color: material.color, metalness: 1, roughness: 0.55, envMap: material.envMap, envMapIntensity: 1 })
    : new THREE.MeshPhysicalMaterial({ color: inserto, metalness: 0.6, roughness: 0.5, envMap: material.envMap, envMapIntensity: 0.8 });
  for (const z of [-1, 1]) {
    const cara = new THREE.Mesh(new THREE.CircleGeometry(r * 0.88, 64), caraMat);
    cara.position.z = z * r * 0.04;
    if (z < 0) cara.rotation.y = Math.PI;
    g.add(cara);
    if (centroNegro) {
      const negro = new THREE.Mesh(new THREE.CircleGeometry(r * 0.5, 64), new THREE.MeshPhysicalMaterial({ color: '#0b0b0c', roughness: 0.15, clearcoat: 1, envMap: material.envMap, envMapIntensity: 0.6 }));
      negro.position.z = z * r * 0.045;
      if (z < 0) negro.rotation.y = Math.PI;
      g.add(negro);
    }
  }
  return g;
}

/* ---------- Victoria con medallón (copa C-2214): hombre de pie con el disco en alto ---------- */
export function victoriaMedallon(material = M.oro()) {
  const j = {
    tobilloI: [-0.035, 0.05, 0], puntaI: [-0.05, 0.012, 0.09], tobilloD: [0.035, 0.05, 0], puntaD: [0.05, 0.012, 0.09],
    rodillaI: [-0.045, 0.29, 0.01], rodillaD: [0.045, 0.29, 0.01], caderaI: [-0.05, 0.52, 0], caderaD: [0.05, 0.52, 0],
    pelvis: [0, 0.545, 0], pecho: [0, 0.74, 0], cuello: [0, 0.85, 0], cabeza: [0, 0.93, 0.01],
    hombroI: [-0.11, 0.81, 0], hombroD: [0.11, 0.81, 0],
    codoI: [-0.17, 0.98, 0], manoI: [-0.14, 1.15, 0], codoD: [0.17, 0.98, 0], manoD: [0.14, 1.15, 0]
  };
  const P = humano(j, { mus: 1.12, pelo: 'corto' });
  P.push(eli([0, 0.52, 0], [0.09, 0.045, 0.065], null, { k: 0.01 }));
  const g = new THREE.Group();
  g.add(malla(P, material, 0.0085));
  const m = medallon(0.2, material, { laurel: true, inserto: '#3a3a2c' });
  m.position.set(0, 1.33, 0);
  g.add(m);
  g.add(pedestal(0.1, 0.03, material));
  return g;
}

// Ala de plumas (victoria alada): capas de plumas extruidas, abiertas hacia arriba y afuera
function ala(material, lado = 1) {
  const g = new THREE.Group();
  // tres hileras: primarias largas abajo/afuera, secundarias y cobertoras cortas arriba, todas solapadas
  const hileras = [[0.42, 7, 0.0, 0.07, 0.25, 1.05], [0.3, 6, 0.012, 0.065, 0.35, 0.9], [0.17, 5, 0.024, 0.06, 0.45, 0.75]];
  for (const [largo, n, z, w, a0, abre] of hileras) {
    for (let k = 0; k < n; k++) {
      const t = k / (n - 1);
      const L = largo * (0.75 + 0.25 * t);
      const s = new THREE.Shape();
      s.moveTo(0, 0); s.bezierCurveTo(w, L * 0.2, w * 0.9, L * 0.85, 0, L); s.bezierCurveTo(-w * 0.7, L * 0.85, -w * 0.8, L * 0.2, 0, 0);
      const m = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: 0.01, bevelEnabled: true, bevelThickness: 0.004, bevelSize: 0.004, bevelSegments: 2, curveSegments: 10 }), material);
      // ángulo desde arriba (0) hacia afuera (π/2)
      m.rotation.z = -lado * (a0 + t * abre);
      m.rotation.y = lado * 0.25;
      m.position.z = z;
      g.add(m);
    }
  }
  return g;
}

/* ---------- Victoria alada con medallón (copa C-2710) ---------- */
export function victoriaAlada(material = M.oro()) {
  const j = {
    tobilloI: [-0.02, 0.05, 0], puntaI: [-0.03, 0.012, 0.08], tobilloD: [0.025, 0.05, 0.01], puntaD: [0.035, 0.012, 0.09],
    rodillaI: [-0.03, 0.29, 0.02], rodillaD: [0.035, 0.29, 0.03], caderaI: [-0.05, 0.52, 0], caderaD: [0.05, 0.52, 0],
    pelvis: [0, 0.545, 0], pecho: [0, 0.74, 0], cuello: [0, 0.85, -0.01], cabeza: [0, 0.93, 0.01],
    hombroI: [-0.09, 0.8, 0], hombroD: [0.09, 0.8, 0],
    codoI: [-0.15, 0.97, 0.01], manoI: [-0.12, 1.14, 0.02], codoD: [0.15, 0.97, 0.01], manoD: [0.12, 1.14, 0.02],
    cola: [0, 0.8, -0.06]
  };
  const P = humano(j, { mujer: true, pelo: 'cola' });
  const g = new THREE.Group();
  g.add(malla(P, material, 0.0085));
  for (const s of [-1, 1]) {
    const a = ala(material, s);
    a.position.set(s * 0.06, 0.78, -0.05);
    a.scale.setScalar(1.1);
    g.add(a);
  }
  // brazos curvos que sostienen el disco
  const m = medallon(0.17, material, { centroNegro: true });
  m.position.set(0, 1.3, 0.02);
  g.add(m);
  g.add(pedestal(0.09, 0.03, material));
  return g;
}

/* ---------- Futbolista pateando (trofeos de 2 y 4 columnas) ---------- */
export function pateador(material = M.oro()) {
  const j = {
    tobilloI: [-0.03, 0.05, 0], puntaI: [-0.05, 0.012, 0.09], rodillaI: [-0.035, 0.29, 0.02], caderaI: [-0.05, 0.52, 0],
    caderaD: [0.055, 0.52, 0.01], rodillaD: [0.19, 0.42, 0.1], tobilloD: [0.36, 0.33, 0.13], puntaD: [0.42, 0.36, 0.16],
    pelvis: [0, 0.545, 0], pecho: [-0.03, 0.74, -0.01], cuello: [-0.03, 0.85, 0], cabeza: [-0.01, 0.93, 0.03],
    rotCabeza: [0.35, 0, 0], frente: [0.3, 0, 0.9],
    hombroI: [-0.13, 0.8, -0.01], hombroD: [0.08, 0.8, 0], codoI: [-0.26, 0.66, 0], manoI: [-0.34, 0.5, 0.02],
    codoD: [0.2, 0.75, 0.05], manoD: [0.3, 0.78, 0.03]
  };
  const P = humano(j, { short: true, camiseta: true, pelo: 'corto' });
  P.push(eli([0.47, 0.37, 0.17], [0.06, 0.06, 0.06]));
  const g = new THREE.Group();
  g.add(malla(P, material, 0.0085));
  g.add(pedestal(0.1, 0.03, material));
  return g;
}

/* ---------- Futbolista conduciendo el balón (trofeo de 1 columna), plateado ---------- */
export function conductor(material = M.plata()) {
  const j = {
    caderaI: [-0.05, 0.48, 0], rodillaI: [-0.09, 0.27, -0.08], tobilloI: [-0.09, 0.05, -0.2], puntaI: [-0.1, 0.012, -0.11],
    caderaD: [0.05, 0.48, 0], rodillaD: [0.1, 0.29, 0.13], tobilloD: [0.08, 0.06, 0.06], puntaD: [0.1, 0.02, 0.15],
    pelvis: [0, 0.5, 0], pecho: [0, 0.67, 0.16], cuello: [0, 0.765, 0.23], cabeza: [0, 0.835, 0.27],
    rotCabeza: [0.7, 0, 0],
    hombroI: [-0.12, 0.72, 0.19], hombroD: [0.12, 0.72, 0.19], codoI: [-0.27, 0.62, 0.14], manoI: [-0.42, 0.55, 0.06],
    codoD: [0.25, 0.6, 0.12], manoD: [0.36, 0.5, 0.04]
  };
  const P = humano(j, { short: true, camiseta: true, pelo: 'corto' });
  P.push(eli([0.1, 0.06, 0.22], [0.06, 0.06, 0.06]));
  const g = new THREE.Group();
  g.add(malla(P, material, 0.0085));
  g.add(pedestal(0.13, 0.035, material));
  return g;
}

/* ---------- Figura estilizada sobre cinta (trofeo de 3 columnas), plateada ---------- */
export function estilizada(material = M.plata()) {
  const g = new THREE.Group();
  // cinta en S que sube desde la base
  const s = new THREE.Shape();
  s.moveTo(-0.18, 0); s.bezierCurveTo(0.25, 0.25, 0.35, 0.6, 0.05, 1.0);
  s.lineTo(0.0, 0.96); s.bezierCurveTo(0.26, 0.6, 0.15, 0.28, -0.24, 0.02); s.closePath();
  const cinta = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: 0.06, bevelEnabled: true, bevelThickness: 0.01, bevelSize: 0.01, bevelSegments: 3, curveSegments: 24 }), material);
  cinta.position.z = -0.03;
  g.add(cinta);
  // cuerpo alargado arqueado hacia adelante con los brazos estirados sobre la cabeza
  const P = [
    cap([0.02, 0.25, 0], [-0.08, 0.55, 0.02], 0.05, 0.06), cap([-0.08, 0.55, 0.02], [-0.2, 0.82, 0.03], 0.065, 0.055),
    eli([-0.24, 0.9, 0.03], [0.04, 0.05, 0.045]),
    cap([-0.18, 0.84, 0.0], [-0.3, 1.05, 0.0], 0.025, 0.02), cap([-0.3, 1.05, 0.0], [-0.38, 1.22, 0.0], 0.02, 0.014),
    cap([-0.18, 0.84, 0.06], [-0.28, 1.06, 0.06], 0.025, 0.02), cap([-0.28, 1.06, 0.06], [-0.36, 1.22, 0.04], 0.02, 0.014),
    eli([-0.37, 1.24, 0.02], [0.03, 0.03, 0.04]),
    cap([0.02, 0.25, -0.02], [0.08, 0.0, -0.02], 0.04, 0.025), cap([0.02, 0.25, 0.03], [0.12, 0.02, 0.04], 0.04, 0.025)
  ];
  g.add(malla(P, material, 0.008));
  g.add(pedestal(0.11, 0.03, material));
  return g;
}

/* ---------- Moto de motocross en caballito sobre rocas (trofeo columna ancha), plateada ---------- */
export function motocross(material = M.plata()) {
  const g = new THREE.Group();
  // ruedas con rayos: trasera abajo sobre las rocas, delantera levantada
  const rueda = (c, r) => {
    const w = new THREE.Group();
    const llanta = new THREE.Mesh(new THREE.TorusGeometry(r, r * 0.17, 12, 48), material);
    const aro = new THREE.Mesh(new THREE.TorusGeometry(r * 0.78, r * 0.04, 8, 48), material);
    w.add(llanta, aro);
    for (let k = 0; k < 18; k++) {
      const t = new THREE.Mesh(new THREE.BoxGeometry(r * 0.12, r * 0.12, r * 0.14), material);
      const a = (k / 18) * Math.PI * 2;
      t.position.set(Math.cos(a) * r * 1.14, Math.sin(a) * r * 1.14, 0); t.rotation.z = a;
      w.add(t);
    }
    for (let k = 0; k < 16; k++) {
      const ry = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.012, r * 0.012, r * 0.78, 4), material);
      ry.rotation.z = (k / 16) * Math.PI; ry.position.z = (k % 2 ? 1 : -1) * r * 0.03;
      w.add(ry);
    }
    const buje = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.12, r * 0.12, r * 0.25, 16), material);
    buje.rotation.x = Math.PI / 2;
    w.add(buje);
    w.position.set(...c);
    return w;
  };
  const rT = [-0.2, 0.36, 0], rD = [0.32, 0.6, 0];
  g.add(rueda(rT, 0.15), rueda(rD, 0.14));
  // chasis, horquilla, tanque, asiento, guardabarros, manubrio y piloto de pie, en una sola pieza esculpida
  const P = [
    cap(rD, [0.18, 0.88, 0.03], 0.018), cap(rD, [0.18, 0.88, -0.03], 0.018),
    cap([0.18, 0.88, 0], [0.13, 0.94, 0], 0.025),
    cap([0.12, 0.96, -0.12], [0.12, 0.96, 0.12], 0.012),
    eli([0.06, 0.8, 0], [0.11, 0.055, 0.06], [0, 0, 0.45]),
    eli([-0.08, 0.68, 0], [0.16, 0.03, 0.05], [0, 0, 0.42]),
    cap([-0.2, 0.36, 0.0], [0.0, 0.62, 0.0], 0.03), cap([0.0, 0.62, 0.0], [0.15, 0.85, 0], 0.03),
    eli([0.03, 0.6, 0], [0.08, 0.07, 0.06]),
    cap([-0.2, 0.36, 0.03], [-0.08, 0.66, 0.03], 0.012), cap([-0.2, 0.36, -0.03], [-0.08, 0.66, -0.03], 0.012),
    eli([0.33, 0.77, 0], [0.09, 0.02, 0.04], [0, 0, -0.5]),
    eli([-0.26, 0.6, 0], [0.12, 0.018, 0.04], [0, 0, 0.7])
  ];
  // piloto de pie en los estribos, brazos al manubrio, casco
  const pil = {
    tobilloI: [0.02, 0.6, 0.08], puntaI: [0.08, 0.58, 0.09], tobilloD: [0.02, 0.6, -0.08], puntaD: [0.08, 0.58, -0.09],
    rodillaI: [0.07, 0.78, 0.09], rodillaD: [0.07, 0.78, -0.09], caderaI: [-0.04, 0.92, 0.05], caderaD: [-0.04, 0.92, -0.05],
    pelvis: [-0.04, 0.94, 0], pecho: [-0.02, 1.12, 0], cuello: [0.0, 1.21, 0], cabeza: [0.02, 1.29, 0],
    hombroI: [-0.02, 1.18, 0.1], hombroD: [-0.02, 1.18, -0.1],
    codoI: [0.07, 1.06, 0.13], manoI: [0.12, 0.97, 0.11], codoD: [0.07, 1.06, -0.13], manoD: [0.12, 0.97, -0.11],
    frente: [1, 0, 0]
  };
  const H = humano(pil, { short: true, camiseta: true });
  H.push(eli([0.025, 1.3, 0], [0.062, 0.066, 0.06]), eli([0.08, 1.29, 0], [0.03, 0.02, 0.045]));
  const g2 = new THREE.Group();
  g2.add(malla([...P, ...H], material, 0.008));
  g.add(g2);
  // rocas
  const R = [];
  for (const [x, y, z, r] of [[-0.2, 0.12, 0, 0.12], [-0.05, 0.08, 0.04, 0.1], [-0.3, 0.06, -0.03, 0.09], [0.05, 0.16, -0.03, 0.07], [-0.12, 0.22, 0.05, 0.06], [0.12, 0.05, 0, 0.08]])
    R.push(eli([x, y, z], [r * 1.2, r, r * 0.9], [0.3, x * 3, 0.2]));
  R.push(cil([-0.08, 0.02, 0], 0.22, 0.02));
  g.add(malla(R, material, 0.012));
  // la moto se ve de costado en el frente del trofeo, como en la lámina
  return g;
}
