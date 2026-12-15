// Figuras deportivas para copas y trofeos de columnas, armadas por poses (articulaciones + cápsulas).
import * as THREE from 'three';
import { v3, hueso } from './materiales.js';

const BASE = {
  pieI: [-0.05, 0.02, 0], pieD: [0.05, 0.02, 0], rodI: [-0.05, 0.16, 0.012], rodD: [0.05, 0.16, 0.012],
  cadI: [-0.045, 0.3, 0], cadD: [0.045, 0.3, 0], pelvis: [0, 0.31, 0], pecho: [0, 0.45, 0], cuello: [0, 0.5, 0], cabeza: [0, 0.555, 0],
  codI: [-0.1, 0.36, 0], codD: [0.1, 0.36, 0], manoI: [-0.11, 0.27, 0.02], manoD: [0.11, 0.27, 0.02]
};

const POSES = {
  victoria: { codI: [-0.11, 0.56, 0], manoI: [-0.06, 0.66, 0], codD: [0.11, 0.56, 0], manoD: [0.06, 0.66, 0] },
  medallon: { codI: [-0.11, 0.56, 0], manoI: [-0.05, 0.66, 0], codD: [0.11, 0.56, 0], manoD: [0.05, 0.66, 0] },
  pesas: {
    pieI: [-0.09, 0.02, 0], pieD: [0.09, 0.02, 0], rodI: [-0.09, 0.15, 0.02], rodD: [0.09, 0.15, 0.02],
    codI: [-0.14, 0.55, 0], manoI: [-0.13, 0.67, 0], codD: [0.14, 0.55, 0], manoD: [0.13, 0.67, 0]
  },
  tenis: {
    pieI: [-0.07, 0.02, 0.06], rodI: [-0.06, 0.15, 0.07], pieD: [0.06, 0.02, -0.05],
    codD: [0.14, 0.52, 0], manoD: [0.16, 0.62, 0.02], codI: [-0.1, 0.4, 0.06], manoI: [-0.06, 0.38, 0.12]
  },
  futbol: {
    rodD: [0.05, 0.2, 0.09], pieD: [0.05, 0.13, 0.2], pieI: [-0.04, 0.02, -0.02],
    codI: [-0.14, 0.42, 0], manoI: [-0.2, 0.42, 0.02], codD: [0.13, 0.4, -0.03], manoD: [0.19, 0.36, -0.05]
  },
  boliche: {
    pieI: [-0.05, 0.02, 0.13], rodI: [-0.05, 0.13, 0.13], pieD: [0.06, 0.02, -0.16], rodD: [0.06, 0.11, -0.1],
    cadI: [-0.045, 0.24, 0], cadD: [0.045, 0.24, 0], pelvis: [0, 0.25, -0.01], pecho: [0, 0.38, 0.07], cuello: [0, 0.43, 0.09], cabeza: [0, 0.48, 0.11],
    codD: [0.09, 0.27, -0.06], manoD: [0.1, 0.17, -0.15], codI: [-0.11, 0.33, 0.12], manoI: [-0.15, 0.33, 0.2]
  }
};

export function crearFigura(tipo = 'victoria', mat) {
  const g = new THREE.Group();
  if (tipo === 'moto') return moto(mat);
  const P = {};
  for (const [k, p] of Object.entries({ ...BASE, ...(POSES[tipo] || {}) })) P[k] = v3(...p);
  const homI = P.pecho.clone().add(v3(-0.065, 0.015, 0));
  const homD = P.pecho.clone().add(v3(0.065, 0.015, 0));
  g.add(
    hueso(P.pieI, P.rodI, 0.021, mat), hueso(P.rodI, P.cadI, 0.027, mat),
    hueso(P.pieD, P.rodD, 0.021, mat), hueso(P.rodD, P.cadD, 0.027, mat),
    hueso(P.pelvis, P.pecho, 0.043, mat), hueso(P.pecho, P.cuello, 0.02, mat),
    hueso(homI, P.codI, 0.016, mat), hueso(P.codI, P.manoI, 0.014, mat),
    hueso(homD, P.codD, 0.016, mat), hueso(P.codD, P.manoD, 0.014, mat)
  );
  const cadera = new THREE.Mesh(new THREE.SphereGeometry(0.045, 14, 10), mat);
  cadera.position.copy(P.pelvis);
  cadera.scale.set(1.1, 0.75, 0.9);
  const cabeza = new THREE.Mesh(new THREE.SphereGeometry(0.034, 14, 10), mat);
  cabeza.position.copy(P.cabeza);
  g.add(cadera, cabeza);
  for (const pie of [P.pieI, P.pieD]) {
    const z = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.022, 0.06), mat);
    z.position.set(pie.x, pie.y - 0.005, pie.z + 0.015);
    g.add(z);
  }
  // Accesorios de cada deporte
  if (tipo === 'victoria') {
    const corona = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.012, 8, 24), mat);
    corona.position.set(0, 0.7, 0);
    g.add(corona);
  } else if (tipo === 'medallon') {
    const disco = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.015, 32), mat);
    disco.rotation.x = Math.PI / 2;
    disco.position.set(0, 0.73, 0);
    g.add(disco);
  } else if (tipo === 'pesas') {
    const barra = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.5, 10), mat);
    barra.rotation.z = Math.PI / 2;
    barra.position.set(0, 0.675, 0);
    g.add(barra);
    for (const x of [-0.22, 0.22]) {
      const d = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.03, 24), mat);
      d.rotation.z = Math.PI / 2;
      d.position.set(x, 0.675, 0);
      g.add(d);
    }
  } else if (tipo === 'tenis') {
    const aro = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.008, 8, 24), mat);
    aro.position.set(0.19, 0.74, 0.03);
    aro.scale.y = 1.25;
    const mango = hueso(P.manoD, v3(0.185, 0.68, 0.03), 0.008, mat);
    g.add(aro, mango);
  } else if (tipo === 'futbol' || tipo === 'boliche') {
    const bola = new THREE.Mesh(new THREE.SphereGeometry(tipo === 'futbol' ? 0.045 : 0.05, 16, 12), mat);
    bola.position.copy(tipo === 'futbol' ? v3(0.05, 0.1, 0.27) : P.manoD.clone().add(v3(0, -0.04, 0)));
    g.add(bola);
  }
  return g;
}

function moto(mat) {
  const g = new THREE.Group();
  for (const x of [-0.17, 0.17]) {
    const rueda = new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.022, 10, 28), mat);
    rueda.position.set(x, 0.1, 0);
    g.add(rueda);
  }
  const cuerpo = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.07, 0.07), mat);
  cuerpo.position.set(0, 0.2, 0);
  cuerpo.rotation.z = 0.15;
  const horquilla = hueso(v3(-0.17, 0.1, 0), v3(-0.12, 0.28, 0), 0.012, mat);
  const manillar = hueso(v3(-0.12, 0.29, -0.06), v3(-0.12, 0.29, 0.06), 0.008, mat);
  g.add(cuerpo, horquilla, manillar);
  // piloto agachado
  const P = { cad: v3(0.04, 0.27, 0), pecho: v3(-0.05, 0.38, 0), cabeza: v3(-0.09, 0.44, 0), rod: v3(-0.04, 0.22, 0.06), pie: v3(0.02, 0.14, 0.07), mano: v3(-0.12, 0.3, 0.05), codo: v3(-0.06, 0.32, 0.07) };
  g.add(hueso(P.cad, P.pecho, 0.04, mat), hueso(P.cad, P.rod, 0.025, mat), hueso(P.rod, P.pie, 0.02, mat), hueso(P.pecho, P.codo, 0.015, mat), hueso(P.codo, P.mano, 0.013, mat));
  const casco = new THREE.Mesh(new THREE.SphereGeometry(0.04, 14, 10), mat);
  casco.position.copy(P.cabeza);
  g.add(casco);
  return g;
}
