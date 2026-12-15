// Copa principal de la portada, modelada a partir de las 8 vistas que envió el dueño:
// base escalonada de caoba con cuatro águilas, columna de caoba, pie con collar de hojas,
// tazón con cartucho repujado, asas de voluta, tapa campana, pedestal alado y bateador.
import * as THREE from 'three';

/* ---------- Materiales ---------- */
let texCaoba = null;
function texturaCaoba() {
  if (texCaoba) return texCaoba;
  const c = document.createElement('canvas');
  c.width = 512; c.height = 1024;
  const g = c.getContext('2d');
  const grad = g.createLinearGradient(0, 0, 512, 0);
  grad.addColorStop(0, '#3e0c0f'); grad.addColorStop(0.5, '#561517'); grad.addColorStop(1, '#3e0c0f');
  g.fillStyle = grad;
  g.fillRect(0, 0, 512, 1024);
  for (let i = 0; i < 90; i++) {
    const x = Math.random() * 512;
    g.strokeStyle = `rgba(${110 + Math.random() * 40},${30 + Math.random() * 20},${26 + Math.random() * 14},${0.06 + Math.random() * 0.12})`;
    g.lineWidth = 1 + Math.random() * 4;
    g.beginPath();
    g.moveTo(x, 0);
    for (let y = 0; y <= 1024; y += 24) g.lineTo(x + Math.sin(y * 0.008 + i) * 9, y);
    g.stroke();
  }
  texCaoba = new THREE.CanvasTexture(c);
  texCaoba.colorSpace = THREE.SRGBColorSpace;
  texCaoba.wrapS = texCaoba.wrapT = THREE.RepeatWrapping;
  return texCaoba;
}
const caoba = () => new THREE.MeshPhysicalMaterial({ map: texturaCaoba(), roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.04, envMapIntensity: 1.15 });
const oroSatinado = (rug = 0.3) => new THREE.MeshPhysicalMaterial({ color: '#dcc391', metalness: 1, roughness: rug, envMapIntensity: 1.55 });
const bronceViejo = () => new THREE.MeshPhysicalMaterial({ color: '#a4824f', metalness: 1, roughness: 0.4, envMapIntensity: 1.3 });

/* ---------- Utilidades geométricas ---------- */
const v3 = (x, y, z = 0) => new THREE.Vector3(x, y, z);
const torno = (pts, mat, seg = 96) => new THREE.Mesh(new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), seg), mat);

// Zócalo cuadrado con moldura: barre un perfil (medio ancho, altura) por los cuatro lados.
function zocalo(perfil, mat) {
  const pos = [], uv = [], idx = [];
  const esquinas = [[1, 1], [-1, 1], [-1, -1], [1, -1]];
  for (let k = 0; k < 4; k++) {
    const a = esquinas[k], b = esquinas[(k + 1) % 4];
    const base = pos.length / 3;
    perfil.forEach(([r, y]) => {
      pos.push(a[0] * r, y, a[1] * r, b[0] * r, y, b[1] * r);
      uv.push(0, y * 0.6, 1, y * 0.6);
    });
    for (let i = 0; i < perfil.length - 1; i++) { const v = base + i * 2; idx.push(v, v + 2, v + 1, v + 1, v + 2, v + 3); }
  }
  const [rt, yt] = perfil[perfil.length - 1];
  const t = pos.length / 3;
  pos.push(rt, yt, rt, rt, yt, -rt, -rt, yt, -rt, -rt, yt, rt);
  uv.push(1, 1, 1, 0, 0, 0, 0, 1);
  idx.push(t, t + 1, t + 2, t, t + 2, t + 3);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return new THREE.Mesh(g, mat);
}

// Cápsula entre dos puntos (para el bateador).
function hueso(a, b, r, mat) {
  const largo = a.distanceTo(b);
  const m = new THREE.Mesh(new THREE.CapsuleGeometry(r, Math.max(0.001, largo), 6, 14), mat);
  m.position.copy(a).add(b).multiplyScalar(0.5);
  m.quaternion.setFromUnitVectors(v3(0, 1, 0), b.clone().sub(a).normalize());
  return m;
}

/* ---------- Relieve del cartucho ---------- */
function relieveCartucho(material) {
  const img = new Image();
  img.onload = () => {
    const W = 2048, H = 512;
    const tmp = document.createElement('canvas');
    tmp.width = img.width; tmp.height = img.height;
    const tg = tmp.getContext('2d');
    tg.drawImage(img, 0, 0);
    const d = tg.getImageData(0, 0, tmp.width, tmp.height);
    const col = tg.createImageData(tmp.width, tmp.height);
    // Atenúa los bordes para que el relieve se funda con el metal liso
    for (let y = 0; y < tmp.height; y++) {
      for (let x = 0; x < tmp.width; x++) {
        const i = (y * tmp.width + x) * 4;
        const nx = (x / tmp.width - 0.5) * 2, ny = (y / tmp.height - 0.45) * 2;
        const m = Math.max(0, Math.min(1, (1 - Math.hypot(nx * 0.95, ny * 0.9)) * 2.4));
        const h = 128 + (d.data[i] - 128) * m;
        d.data[i] = d.data[i + 1] = d.data[i + 2] = h;
        const c = 226 + (h - 128) * 0.5;
        col.data[i] = col.data[i + 1] = col.data[i + 2] = Math.max(0, Math.min(255, c));
        d.data[i + 3] = col.data[i + 3] = 255;
      }
    }
    tg.putImageData(d, 0, 0);
    const tmpCol = document.createElement('canvas');
    tmpCol.width = tmp.width; tmpCol.height = tmp.height;
    tmpCol.getContext('2d').putImageData(col, 0, 0);

    const lienzo = (fondo, fuente) => {
      const c = document.createElement('canvas');
      c.width = W; c.height = H;
      const g = c.getContext('2d');
      g.fillStyle = fondo;
      g.fillRect(0, 0, W, H);
      const w = W * 0.21, h = H * 0.66, y = H * 0.04;
      // frente (u = 0, partido en los dos extremos) y espalda (u = 0.5)
      g.drawImage(fuente, -w / 2, y, w, h);
      g.drawImage(fuente, W - w / 2, y, w, h);
      g.drawImage(fuente, W / 2 - w / 2, y, w, h);
      const t = new THREE.CanvasTexture(c);
      t.wrapS = THREE.RepeatWrapping;
      t.anisotropy = 8;
      return t;
    };
    material.bumpMap = lienzo('rgb(128,128,128)', tmp);
    material.bumpScale = 3.2;
    const mapa = lienzo('rgb(226,226,226)', tmpCol);
    mapa.colorSpace = THREE.SRGBColorSpace;
    material.map = mapa;
    material.needsUpdate = true;
  };
  img.src = new URL('../img/modelos/cartucho-relieve.png', import.meta.url).href;
}

/* ---------- Piezas ---------- */
function aguila(oro) {
  const g = new THREE.Group();
  g.add(torno([[0, 0], [0.11, 0], [0.11, 0.025], [0.09, 0.045], [0.065, 0.055], [0.06, 0.075], [0, 0.075]], oro, 32));
  const cuerpo = new THREE.Mesh(new THREE.SphereGeometry(0.065, 20, 16), oro);
  cuerpo.scale.set(1, 1.7, 0.95);
  cuerpo.position.y = 0.18;
  const pecho = new THREE.Mesh(new THREE.SphereGeometry(0.05, 16, 12), oro);
  pecho.position.set(0, 0.22, 0.03);
  const cabeza = new THREE.Mesh(new THREE.SphereGeometry(0.038, 16, 12), oro);
  cabeza.position.set(0, 0.31, 0.025);
  const pico = new THREE.Mesh(new THREE.ConeGeometry(0.014, 0.05, 10), oro);
  pico.position.set(0, 0.3, 0.07);
  pico.rotation.x = Math.PI / 2 + 0.5;
  g.add(cuerpo, pecho, cabeza, pico);
  // ala con plumas escalonadas
  const ala = new THREE.Shape();
  ala.moveTo(0, 0);
  ala.bezierCurveTo(0.05, 0.08, 0.1, 0.18, 0.15, 0.27);
  ala.lineTo(0.17, 0.2); ala.lineTo(0.15, 0.19); ala.lineTo(0.165, 0.13); ala.lineTo(0.14, 0.125);
  ala.lineTo(0.15, 0.07); ala.lineTo(0.12, 0.07); ala.lineTo(0.12, 0.02); ala.lineTo(0.08, 0.03);
  ala.quadraticCurveTo(0.04, -0.03, 0, 0);
  const geoAla = new THREE.ExtrudeGeometry(ala, { depth: 0.014, bevelEnabled: true, bevelThickness: 0.005, bevelSize: 0.004, bevelSegments: 2 });
  geoAla.translate(0, 0, -0.007);
  for (const lado of [1, -1]) {
    const m = new THREE.Mesh(geoAla, oro);
    m.position.set(0.035 * lado, 0.2, -0.01);
    m.scale.x = lado;
    m.rotation.y = -0.55 * lado;
    g.add(m);
  }
  const cola = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.09, 4), oro);
  cola.position.set(0, 0.1, -0.06);
  cola.rotation.x = -2.4;
  cola.scale.z = 0.3;
  g.add(cola);
  return g;
}

function bateador(bronce) {
  const g = new THREE.Group();
  const P = {
    pieDel: v3(-0.16, 0.025, 0.04), rodDel: v3(-0.1, 0.15, 0.045), caderaDel: v3(-0.025, 0.28, 0.03),
    pieTras: v3(0.17, 0.025, -0.04), rodTras: v3(0.13, 0.14, -0.045), caderaTras: v3(0.025, 0.28, -0.03),
    pelvis: v3(0, 0.29, 0), pecho: v3(-0.025, 0.42, 0), cuello: v3(-0.035, 0.47, 0),
    hombroDel: v3(-0.03, 0.435, 0.055), codoDel: v3(-0.11, 0.39, 0.075), manos: v3(-0.15, 0.43, 0.03),
    hombroTras: v3(-0.01, 0.435, -0.055), codoTras: v3(-0.09, 0.37, -0.02), punta: v3(-0.46, 0.49, -0.01)
  };
  g.add(
    hueso(P.pieDel, P.rodDel, 0.032, bronce), hueso(P.rodDel, P.caderaDel, 0.042, bronce),
    hueso(P.pieTras, P.rodTras, 0.032, bronce), hueso(P.rodTras, P.caderaTras, 0.042, bronce),
    hueso(P.pelvis, P.pecho, 0.06, bronce), hueso(P.pecho, P.cuello, 0.03, bronce),
    hueso(P.hombroDel, P.codoDel, 0.022, bronce), hueso(P.codoDel, P.manos, 0.02, bronce),
    hueso(P.hombroTras, P.codoTras, 0.022, bronce), hueso(P.codoTras, P.manos, 0.02, bronce)
  );
  const cadera = new THREE.Mesh(new THREE.SphereGeometry(0.055, 16, 12), bronce);
  cadera.position.copy(P.pelvis);
  cadera.scale.set(1, 0.8, 1.1);
  const cabeza = new THREE.Mesh(new THREE.SphereGeometry(0.037, 16, 12), bronce);
  cabeza.position.set(-0.04, 0.505, 0);
  const gorra = new THREE.Mesh(new THREE.SphereGeometry(0.039, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), bronce);
  gorra.position.set(-0.04, 0.512, 0);
  const visera = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.006, 16, 1, false, Math.PI, Math.PI), bronce);
  visera.position.set(-0.065, 0.512, 0);
  for (const pie of [P.pieDel, P.pieTras]) {
    const zapato = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.03, 0.04), bronce);
    zapato.position.set(pie.x - 0.02, 0.015, pie.z);
    g.add(zapato);
  }
  const bate = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.008, P.manos.distanceTo(P.punta), 14), bronce);
  bate.position.copy(P.manos).add(P.punta).multiplyScalar(0.5);
  bate.quaternion.setFromUnitVectors(v3(0, -1, 0), P.punta.clone().sub(P.manos).normalize());
  g.add(cadera, cabeza, gorra, visera, bate);
  g.scale.setScalar(1.05);
  return g;
}

function asa(oro, lado) {
  const g = new THREE.Group();
  const curva = new THREE.CatmullRomCurve3([
    v3(0.6, 3.02), v3(0.76, 3.07), v3(0.88, 3.01), v3(0.9, 2.88), v3(0.85, 2.76), v3(0.78, 2.67), v3(0.7, 2.63), v3(0.62, 2.67)
  ]);
  const banda = new THREE.Mesh(new THREE.TubeGeometry(curva, 80, 0.032, 12, false), oro);
  banda.scale.z = 1.9;
  const espiralAlta = new THREE.Mesh(new THREE.TorusGeometry(0.038, 0.016, 10, 24), oro);
  espiralAlta.position.set(0.8, 3.075, 0);
  const espiralBaja = new THREE.Mesh(new THREE.TorusGeometry(0.034, 0.015, 10, 24), oro);
  espiralBaja.position.set(0.7, 2.6, 0);
  const hoja = new THREE.Mesh(new THREE.SphereGeometry(0.04, 12, 10), oro);
  hoja.scale.set(1.4, 0.7, 1.2);
  hoja.position.set(0.9, 2.86, 0);
  g.add(banda, espiralAlta, espiralBaja, hoja);
  g.scale.x = lado;
  return g;
}

function pedestalAlado(oro) {
  const g = new THREE.Group();
  g.add(torno([[0, 3.58], [0.08, 3.58], [0.1, 3.61], [0.075, 3.65], [0.09, 3.7], [0.27, 3.755], [0.3, 3.775], [0.29, 3.795], [0, 3.795]], oro, 64));
  const ala = new THREE.Shape();
  ala.moveTo(0.04, 0);
  ala.bezierCurveTo(0.12, 0.02, 0.22, 0.08, 0.3, 0.17);
  ala.lineTo(0.25, 0.165); ala.lineTo(0.27, 0.13); ala.lineTo(0.21, 0.125); ala.lineTo(0.22, 0.09);
  ala.lineTo(0.16, 0.085); ala.lineTo(0.16, 0.05); ala.lineTo(0.1, 0.05); ala.quadraticCurveTo(0.06, 0.03, 0.04, 0);
  const geo = new THREE.ExtrudeGeometry(ala, { depth: 0.03, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.006, bevelSegments: 2 });
  for (const lado of [1, -1]) for (const z of [0.07, -0.1]) {
    const m = new THREE.Mesh(geo, oro);
    m.position.set(0, 3.6, z);
    m.scale.x = lado;
    g.add(m);
  }
  const voluta = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.02, 10, 24), oro);
  voluta.position.set(0, 3.64, 0.06);
  g.add(voluta);
  return g;
}

export function construirCopaBateador() {
  const interior = new THREE.Group();
  const madera = caoba();
  const oro = oroSatinado(0.3);
  const oroBrillo = oroSatinado(0.2);
  const tazonMat = oroSatinado(0.26);
  relieveCartucho(tazonMat);

  // Base de caoba: zócalo con moldura, escalón y columna con capitel
  interior.add(zocalo([[0.88, 0], [0.88, 0.05], [0.85, 0.075], [0.84, 0.1], [0.81, 0.13], [0.8, 0.15], [0.8, 0.52], [0.78, 0.55], [0.75, 0.575]], madera));
  interior.add(zocalo([[0.5, 0.575], [0.5, 0.82], [0.485, 0.845], [0.46, 0.865]], madera));
  interior.add(zocalo([[0.245, 0.865], [0.232, 2.05], [0.25, 2.07], [0.27, 2.105], [0.27, 2.145], [0.25, 2.17]], madera));

  // Águilas en las cuatro esquinas, mirando hacia afuera
  for (const [x, z] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) {
    const a = aguila(oro);
    a.position.set(x * 0.65, 0.575, z * 0.65);
    a.rotation.y = Math.atan2(x, z);
    a.scale.setScalar(1.3);
    interior.add(a);
  }

  // Pie con collar de hojas
  interior.add(torno([[0, 2.17], [0.2, 2.17], [0.2, 2.2], [0.17, 2.23], [0.22, 2.285], [0.24, 2.325], [0.19, 2.36], [0.155, 2.4], [0.2, 2.43], [0.18, 2.455], [0, 2.455]], oroBrillo));
  const hojas = new THREE.Mesh(new THREE.TorusGeometry(0.215, 0.028, 8, 40), oroBrillo);
  hojas.rotation.x = Math.PI / 2;
  hojas.position.y = 2.3;
  hojas.scale.z = 1.6;
  interior.add(hojas);

  // Tazón exterior (con el relieve), interior y labio
  interior.add(torno([[0.17, 2.455], [0.3, 2.5], [0.45, 2.6], [0.57, 2.74], [0.655, 2.9], [0.69, 3.04], [0.7, 3.12]], tazonMat, 128));
  const dentro = torno([[0.68, 3.12], [0.66, 3.0], [0.5, 2.72], [0.001, 2.6]], oro);
  dentro.material = oro.clone();
  dentro.material.side = THREE.DoubleSide;
  interior.add(dentro);
  const labio = new THREE.Mesh(new THREE.TorusGeometry(0.705, 0.018, 10, 128), oroBrillo);
  labio.rotation.x = Math.PI / 2;
  labio.position.y = 3.125;
  interior.add(labio);

  // Asas de voluta
  interior.add(asa(oroBrillo, 1), asa(oroBrillo, -1));

  // Tapa campana con ala ancha
  interior.add(torno([[0.001, 3.13], [0.745, 3.13], [0.76, 3.15], [0.745, 3.17], [0.62, 3.19], [0.5, 3.235], [0.38, 3.315], [0.27, 3.38], [0.17, 3.415], [0.12, 3.44], [0.001, 3.44]], oro, 128));
  interior.add(torno([[0.001, 3.44], [0.1, 3.44], [0.12, 3.47], [0.08, 3.5], [0.09, 3.55], [0.12, 3.58], [0.001, 3.58]], oroBrillo, 48));

  // Pedestal alado y bateador
  interior.add(pedestalAlado(oroBrillo));
  const figura = bateador(bronceViejo());
  figura.position.y = 3.795;
  interior.add(figura);

  return { interior, grabado: null, aplicarColor() {} };
}
