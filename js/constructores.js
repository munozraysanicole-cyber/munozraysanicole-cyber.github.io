// Constructores 3D para todo lo que no es acrílico: copas, trofeos de columnas, placas, marcos,
// medallas, sellos, señales, letreros, lápidas y artículos promocionales.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { M, ORO, PLATA, BRONCE, metalDe, colorHex, tweenColor, torno, hueso, extruir, formaDesde, lienzo, v3, texturaMarmol } from './materiales.js';
import { crearGrabado } from './grabado3d.js';
import { crearFigura } from './figuras.js';

const caja = (w, h, d, mat, r = 0.03) => new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.1, h / 2.1, d / 2.1)), mat);

function chapa(texto, w = 0.62, h = 0.16) {
  const tex = lienzo(512, Math.round((512 * h) / w), (x, W, H) => {
    const grad = x.createLinearGradient(0, 0, W, H);
    grad.addColorStop(0, '#f6dc9a'); grad.addColorStop(0.5, '#fff1c8'); grad.addColorStop(1, '#d9b46a');
    x.fillStyle = grad; x.fillRect(0, 0, W, H);
    x.fillStyle = 'rgba(60,40,10,0.85)';
    x.font = `600 ${H * 0.38}px "Cinzel", Georgia, serif`;
    x.textAlign = 'center'; x.textBaseline = 'middle';
    x.fillText(texto, W / 2, H / 2);
  });
  return new THREE.Mesh(new RoundedBoxGeometry(w, h, 0.02, 2, 0.008), new THREE.MeshPhysicalMaterial({ map: tex, metalness: 0.9, roughness: 0.22, envMapIntensity: 1.3 }));
}

/* =================== Copas =================== */
const CUENCOS = {
  ancho: [[0.07, 0], [0.22, 0.04], [0.42, 0.14], [0.55, 0.3], [0.6, 0.45], [0.63, 0.5]],
  medio: [[0.07, 0], [0.2, 0.05], [0.36, 0.16], [0.46, 0.32], [0.5, 0.46], [0.53, 0.5]],
  trofeo: [[0.07, 0], [0.16, 0.06], [0.28, 0.2], [0.34, 0.42], [0.37, 0.64], [0.4, 0.7]],
  grande: [[0.09, 0], [0.26, 0.08], [0.42, 0.3], [0.52, 0.68], [0.58, 1.02], [0.62, 1.08]]
};
function cuenco(perfil, mat, escala = 1) {
  const ext = perfil.map(([r, y]) => [r * escala, y * escala]);
  const [rr, yy] = ext[ext.length - 1];
  const int = [...ext].reverse().map(([r, y]) => [r * 0.93, y + 0.005 * escala]).slice(1);
  int[int.length - 1] = [0.001, int[int.length - 1][1]];
  const g = new THREE.Group();
  const m = mat.clone();
  m.side = THREE.DoubleSide;
  g.add(torno([...ext, [rr * 0.97, yy + 0.01], ...int], m, 72));
  const labio = new THREE.Mesh(new THREE.TorusGeometry(rr * 0.985, 0.014 * escala + 0.004, 8, 72), mat);
  labio.rotation.x = Math.PI / 2;
  labio.position.y = yy;
  g.add(labio);
  g.userData.alto = yy;
  g.userData.radio = rr;
  return g;
}

function asaCopa(tipo, r, alto, mat) {
  const pts = {
    altas: [[r * 0.92, alto * 0.92], [r + 0.2, alto * 0.98], [r + 0.26, alto * 0.7], [r + 0.08, alto * 0.42], [r * 0.6, alto * 0.25]],
    largas: [[r * 0.95, alto * 0.95], [r + 0.22, alto * 1.0], [r + 0.2, alto * 0.55], [r * 0.6, alto * 0.05], [0.12, -0.25]],
    curvas: [[r * 0.92, alto * 0.88], [r + 0.16, alto * 0.95], [r + 0.2, alto * 0.62], [r + 0.04, alto * 0.48], [r + 0.12, alto * 0.3], [r * 0.55, alto * 0.18]]
  }[tipo];
  const curva = new THREE.CatmullRomCurve3(pts.map(([x, y]) => v3(x, y, 0)));
  const g = new THREE.Group();
  for (const lado of [1, -1]) {
    const m = new THREE.Mesh(new THREE.TubeGeometry(curva, 64, 0.022, 10, false), mat);
    m.scale.set(lado, 1, 1.6);
    g.add(m);
  }
  return g;
}

export function construirCopa(spec) {
  const interior = new THREE.Group();
  const metal = M.metal(metalDe(spec.foto || 'dorado'), 0.14);
  const acento = spec.acento === 'plata' ? M.metal(PLATA, 0.2) : spec.acento === 'negro' ? M.laca('#0b0b0d') : metal;
  const negro = M.laca('#0a0b0f');

  // Base de mármol negro
  let y = 0;
  if (spec.base === 'escalonada') {
    const b1 = caja(0.95, 0.3, 0.95, negro); b1.position.y = 0.15;
    const b2 = caja(0.72, 0.2, 0.72, negro); b2.position.y = 0.4;
    interior.add(b1, b2);
    y = 0.5;
  } else {
    const b = caja(0.78, 0.44, 0.78, negro); b.position.y = 0.22;
    interior.add(b);
    y = 0.44;
  }
  const ch = chapa('CAMPEÓN', 0.5, 0.12);
  ch.position.set(0, 0.2, spec.base === 'escalonada' ? 0.485 : 0.4);
  interior.add(ch);

  // Pie
  interior.add(Object.assign(torno([[0, 0], [0.3, 0], [0.3, 0.03], [0.2, 0.07], [0.11, 0.12], [0.07, 0.2]].map(([r, h]) => [r, y + h]), metal), {}));
  y += 0.2;

  // Tallo
  const tallo = spec.tallo || 'simple';
  if (tallo === 'simple') {
    interior.add(torno([[0.07, 0], [0.1, 0.06], [0.06, 0.12], [0.05, 0.32], [0.1, 0.38], [0.06, 0.44], [0.08, 0.5]].map(([r, h]) => [r, y + h]), metal));
    y += 0.5;
  } else if (tallo === 'alas') {
    interior.add(torno([[0.07, 0], [0.09, 0.1], [0.05, 0.3], [0.07, 0.7], [0.1, 0.8]].map(([r, h]) => [r, y + h]), acento));
    const ala = formaDesde({ ruta: 'M 0.05 0.05 Q 0.4 0.35 0.34 0.82 Q 0.26 0.45 0.03 0.25 Z' });
    for (const lado of [1, -1]) {
      const m = new THREE.Mesh(extruir(ala, 0.04, 0.01), metal);
      m.position.y = y;
      m.scale.x = lado;
      interior.add(m);
    }
    y += 0.8;
  } else if (tallo === 'medallon' || tallo === 'torcido') {
    interior.add(torno([[0.07, 0], [0.09, 0.06], [0.06, 0.12], [0.06, 0.62], [0.1, 0.7]].map(([r, h]) => [r, y + h]), tallo === 'medallon' ? acento : metal));
    const disco = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.03, 40), tallo === 'medallon' ? M.metal('#d8dbe0', 0.3) : M.metal(PLATA, 0.25));
    disco.rotation.x = Math.PI / 2;
    disco.position.y = y + 0.36;
    const aro = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.018, 8, 40), metal);
    aro.position.y = y + 0.36;
    interior.add(disco, aro);
    if (tallo === 'torcido') {
      for (const fase of [0, Math.PI]) {
        const pts = [];
        for (let k = 0; k <= 30; k++) { const t = k / 30, a = fase + t * Math.PI * 1.6; pts.push(v3(Math.cos(a) * 0.24 * Math.sin(t * Math.PI), y + t * 0.7, Math.sin(a) * 0.08)); }
        interior.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 60, 0.03, 8, false), acento));
      }
    } else {
      const hoja = formaDesde({ ruta: 'M 0 0 Q 0.12 0.1 0.1 0.32 Q 0.02 0.16 0 0 Z' });
      for (const lado of [1, -1]) for (const k of [0, 1, 2]) {
        const m = new THREE.Mesh(extruir(hoja, 0.02, 0.006), metal);
        m.position.set(lado * (0.06 + k * 0.04), y + 0.52, 0.02);
        m.rotation.z = -lado * (0.25 + k * 0.32);
        m.scale.x = lado;
        interior.add(m);
      }
    }
    y += 0.7;
  } else if (tallo === 'v') {
    const brazo = formaDesde({ poli: [[0.02, 0], [0.1, 0], [0.42, 0.78], [0.3, 0.8]] });
    for (const lado of [1, -1]) {
      const m = new THREE.Mesh(extruir(brazo, 0.06, 0.012), metal);
      m.position.y = y;
      m.scale.x = lado;
      const negroIn = new THREE.Mesh(extruir(formaDesde({ poli: [[0.06, 0.12], [0.1, 0.12], [0.34, 0.7], [0.29, 0.7]] }), 0.07, 0), acento);
      negroIn.position.y = y;
      negroIn.scale.x = lado;
      interior.add(m, negroIn);
    }
    const disco = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.03, 40), metal);
    disco.rotation.x = Math.PI / 2;
    disco.position.y = y + 0.4;
    interior.add(disco, torno([[0.05, 0], [0.05, 0.8]].map(([r, h]) => [r, y + h]), metal, 24));
    y += 0.8;
  }

  // Cuenco
  const cu = cuenco(CUENCOS[spec.cuenco || 'ancho'], metal, spec.escalaCuenco || 1);
  cu.position.y = y;
  interior.add(cu);
  if (spec.acento === 'plata' && spec.tallo === 'alas') {
    for (let k = 0; k < 8; k++) {
      const costilla = new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 10), acento);
      const a = (k / 8) * Math.PI * 2;
      costilla.scale.set(0.35, 1.6, 0.2);
      costilla.position.set(Math.sin(a) * 0.5, y + 0.28, Math.cos(a) * 0.5);
      costilla.rotation.y = a;
      interior.add(costilla);
    }
  }
  if (spec.asas) {
    const asas = asaCopa(spec.asas, cu.userData.radio, cu.userData.alto, metal);
    asas.position.y = y;
    interior.add(asas);
  }
  y += cu.userData.alto;
  if (spec.tapa) {
    const r = cu.userData.radio;
    interior.add(torno([[0.001, 0], [r * 1.02, 0], [r * 0.9, 0.06], [r * 0.5, 0.16], [r * 0.2, 0.22], [0.06, 0.26], [0.09, 0.3], [0.06, 0.34], [0.001, 0.34]].map(([rr, h]) => [rr, y + h]), metal));
    y += 0.34;
  }
  if (spec.figura) {
    const f = crearFigura(spec.figura, metal);
    f.position.y = y;
    f.scale.setScalar(0.95);
    interior.add(f);
  }
  return { interior, grabado: null, aplicarColor(k, animar) { tweenColor(metal.color, metalDe(k === 'plateado' ? 'plateado' : 'dorado'), animar); } };
}

/* =================== Trofeos de columnas =================== */
export function construirColumnas(spec) {
  const interior = new THREE.Group();
  const madera = M.madera('cerezo');
  const oro = M.metal(ORO, 0.16);
  const foil = M.metal(colorHex(spec.foto || 'azul', 'metal'), 0.24);
  const ancho = spec.n === 4 ? 1.25 : spec.n >= 2 ? 1.3 : 0.9;
  const fondo = spec.n === 4 ? 1.1 : 0.8;
  const b1 = caja(ancho + 0.25, 0.26, fondo + 0.25, madera); b1.position.y = 0.13;
  const b2 = caja(ancho, 0.16, fondo, madera); b2.position.y = 0.34;
  interior.add(b1, b2);
  const ch = chapa('TORNEO 2026', 0.6, 0.13);
  ch.position.set(0, 0.13, (fondo + 0.25) / 2 + 0.012);
  interior.add(ch);

  const pos = spec.ancha ? [[0, 0]] : { 1: [[0, 0]], 2: [[-0.42, 0], [0.42, 0]], 3: [[-0.48, 0], [0, -0.1], [0.48, 0]], 4: [[-0.42, -0.36], [0.42, -0.36], [-0.42, 0.36], [0.42, 0.36]] }[spec.n];
  const r = spec.ancha ? 0.17 : 0.07;
  const altoCol = spec.n >= 2 ? 1.5 : 1.35;
  const y0 = 0.42;
  for (const [x, z] of pos) {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(r, r, altoCol, 36), foil);
    col.position.set(x, y0 + altoCol / 2, z);
    const t1 = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.45, r * 1.45, 0.07, 36), oro);
    t1.position.set(x, y0 + 0.035, z);
    const t2 = t1.clone();
    t2.position.y = y0 + altoCol - 0.035;
    interior.add(col, t1, t2);
  }
  let y = y0 + altoCol;
  if (spec.n >= 2) {
    const tapa = caja(ancho, 0.12, fondo, madera); tapa.position.y = y + 0.06;
    interior.add(tapa);
    y += 0.12;
  }
  // figuritas doradas en las esquinas
  const esquinas = spec.n >= 2 ? [[-ancho / 2 + 0.1, y, fondo / 2 - 0.1], [ancho / 2 - 0.1, y, fondo / 2 - 0.1], [0, 0.42, 0.25], [-ancho / 2 + 0.1, y, -fondo / 2 + 0.1], [ancho / 2 - 0.1, y, -fondo / 2 + 0.1]] : [[-0.32, 0.42, 0.2], [0.32, 0.42, 0.2]];
  for (const [x, yy, z] of esquinas.slice(0, spec.mini || 0)) {
    const f = crearFigura('victoria', oro);
    f.scale.setScalar(0.42);
    f.position.set(x, yy, z);
    interior.add(f);
  }
  if (spec.copa) {
    const cu = cuenco(CUENCOS.trofeo, oro, 0.5);
    interior.add(torno([[0.001, 0], [0.12, 0], [0.06, 0.08], [0.05, 0.16], [0.08, 0.2]].map(([rr, h]) => [rr, y + h]), oro));
    cu.position.y = y + 0.2;
    interior.add(cu);
    y += 0.2 + cu.userData.alto;
    interior.add(torno([[0.001, 0], [0.2, 0], [0.12, 0.06], [0.05, 0.1], [0.07, 0.13], [0.001, 0.14]].map(([rr, h]) => [rr, y + h]), oro));
    y += 0.14;
  }
  const fig = crearFigura(spec.figura || 'victoria', oro);
  fig.position.y = y;
  fig.scale.setScalar(spec.copa ? 0.9 : 1.05);
  interior.add(fig);
  return { interior, grabado: null, aplicarColor(k, animar) { tweenColor(foil.color, metalDe(k), animar); } };
}

/* =================== Placas =================== */
const LAMINAS = { rojo: '#4a0f1a', azul: '#14307a', verde: 'marmol', dorado: 'oro', negro: '#0c0c0e', plateado: 'plata' };
const MAPA_RD = [[0, 0.42], [0.02, 0.3], [0, 0.2], [0.04, 0.12], [0.03, 0.04], [0.09, 0], [0.13, 0.06], [0.16, 0.02], [0.22, 0.08], [0.3, 0.14], [0.38, 0.1], [0.47, 0.16], [0.55, 0.12], [0.6, 0.18], [0.7, 0.16], [0.78, 0.2], [0.86, 0.18], [0.95, 0.24], [1, 0.3], [0.97, 0.36], [0.92, 0.38], [0.86, 0.42], [0.9, 0.48], [0.84, 0.5], [0.76, 0.46], [0.7, 0.5], [0.62, 0.52], [0.52, 0.56], [0.42, 0.58], [0.3, 0.6], [0.2, 0.58], [0.1, 0.55], [0.04, 0.5]];
const formaMapa = (w) => formaDesde({ poli: MAPA_RD.map(([x, y]) => [(x - 0.5) * w, (y - 0.3) * w]) });

function formaTablero(forma, w, h) {
  const x = w / 2, y = h / 2;
  if (forma === 'arco') return formaDesde({ ruta: `M ${-x} ${-y + 0.12} Q 0 ${-y - 0.08} ${x} ${-y + 0.12} L ${x} ${y - 0.12} Q 0 ${y + 0.08} ${-x} ${y - 0.12} Z` });
  if (forma === 'ovalo') return formaDesde({ ruta: `M ${-x} ${-y + 0.25} Q ${-x} ${-y} ${-x + 0.25} ${-y} L ${x - 0.25} ${-y} Q ${x} ${-y} ${x} ${-y + 0.25} L ${x} ${y - 0.3} Q ${x} ${y + 0.02} 0 ${y + 0.04} Q ${-x} ${y + 0.02} ${-x} ${y - 0.3} Z` });
  if (forma === 'muesca') {
    const m = 0.16;
    return formaDesde({ ruta: `M ${-x + m} ${-y} L ${x - m} ${-y} Q ${x - m} ${-y + m} ${x} ${-y + m} L ${x} ${y - m} Q ${x - m} ${y - m} ${x - m} ${y} L ${-x + m} ${y} Q ${-x + m} ${y - m} ${-x} ${y - m} L ${-x} ${-y + m} Q ${-x + m} ${-y + m} ${-x + m} ${-y} Z` });
  }
  const r = 0.03;
  return formaDesde({ ruta: `M ${-x + r} ${-y} L ${x - r} ${-y} Q ${x} ${-y} ${x} ${-y + r} L ${x} ${y - r} Q ${x} ${y} ${x - r} ${y} L ${-x + r} ${y} Q ${-x} ${y} ${-x} ${y - r} L ${-x} ${-y + r} Q ${-x} ${-y} ${-x + r} ${-y} Z` });
}
const rect = (w, h) => formaTablero('rect', w, h);

function marcoOrnamental(w, h, metal, grosor = 0.06) {
  const s = formaTablero('rect', w + grosor * 2, h + grosor * 2);
  const hueco = new THREE.Path(formaTablero('rect', w, h).getPoints(16).reverse());
  s.holes.push(hueco);
  return new THREE.Mesh(extruir(s, 0.03, 0.012, 12), metal);
}

function soporteAtril(interior, alto) {
  const s = caja(0.1, alto * 0.68, 0.05, M.laca(), 0.02);
  s.position.set(0, alto * 0.33, -0.34);
  s.rotation.x = 0.38;
  interior.add(s);
}

export function construirPlaca(spec) {
  const interior = new THREE.Group();
  const placa = new THREE.Group();
  const horiz = spec.tablero?.horizontal;
  const W = horiz ? 1.9 : 1.3, H = horiz ? 1.25 : 1.62;
  const tablero = new THREE.Mesh(extruir(formaTablero(spec.tablero?.forma || 'rect', W, H), 0.1, 0.03, 24), M.madera(spec.tablero?.madera || 'cerezo'));
  placa.add(tablero);
  if (spec.tablero?.filete) {
    const f = marcoOrnamental(W - 0.14, H - 0.14, M.metal(ORO, 0.2), 0.015);
    f.position.z = 0.07;
    placa.add(f);
  }
  const zFrente = 0.08;
  let lamina = null, grabado = null, matLamina = null;
  const L = spec.lamina;
  if (L) {
    const esc = L.escala || 0.8;
    const lw = W * esc, lh = H * (L.forma === 'mapa' ? 0.7 : esc * 0.95);
    const fl = L.forma === 'mapa' ? formaMapa(lw) : L.forma === 'ovalo' ? formaTablero('ovalo', lw, lh) : rect(lw, lh);
    if (L.borde) {
      const borde = new THREE.Mesh(extruir(L.forma === 'ovalo' ? formaTablero('ovalo', lw + 0.06, lh + 0.06) : rect(lw + 0.06, lh + 0.06), 0.012, 0.004, 12),
        L.borde === 'marmol' ? new THREE.MeshPhysicalMaterial({ map: texturaMarmol('#1a1c22'), roughness: 0.2, clearcoat: 1 }) : M.metal(L.borde === 'plata' ? PLATA : ORO, 0.2));
      borde.position.z = zFrente;
      placa.add(borde);
    }
    matLamina = L.marmol ? new THREE.MeshPhysicalMaterial({ map: texturaMarmol(L.marmol), roughness: 0.18, clearcoat: 1, envMapIntensity: 1 })
      : L.metal ? M.metal(metalDe(L.metal), 0.22)
        : new THREE.MeshPhysicalMaterial({ color: L.color || '#0c0c0e', metalness: 0.55, roughness: 0.22, clearcoat: 1, envMapIntensity: 1.1 });
    lamina = new THREE.Mesh(extruir(fl, 0.014, 0.003, 24), matLamina);
    lamina.position.set(0, L.arriba || 0, zFrente + 0.012);
    placa.add(lamina);
    grabado = crearGrabado(fl, { texto: [0.1, 0.08, 0.8, 0.84], estilo: L.metal === 'dorado' || L.metal === 'plateado' ? 'oscuro' : 'oro' });
    grabado.plano.position.set(0, L.arriba || 0, zFrente + 0.012 + 0.007 + 0.003 + 0.006);
    placa.add(grabado.plano);
    if (spec.lineas || spec.adorno === 'lineas') {
      for (const yy of [-H / 2 + 0.1, -H / 2 + 0.14]) {
        const l = caja(lw, 0.008, 0.006, M.metal(ORO, 0.2), 0.002);
        l.position.set(0, yy, zFrente);
        placa.add(l);
      }
    }
    // adornos
    if (spec.adorno === 'marco-oro') {
      const m = marcoOrnamental(lw + 0.06, lh + 0.06, M.metal(ORO, 0.24), 0.07);
      m.position.z = zFrente;
      placa.add(m);
    } else if (spec.adorno === 'columnas') {
      for (const lado of [-1, 1]) {
        const c = torno([[0.05, 0], [0.04, 0.05], [0.035, lh - 0.05], [0.05, lh]], M.metal(ORO, 0.2), 20);
        c.position.set(lado * (lw / 2 + 0.07), -lh / 2, zFrente + 0.03);
        placa.add(c);
      }
      const dintel = caja(lw + 0.24, 0.06, 0.05, M.metal(ORO, 0.2));
      dintel.position.set(0, lh / 2 + 0.04, zFrente + 0.02);
      const zocalo = dintel.clone();
      zocalo.position.y = -lh / 2 - 0.04;
      placa.add(dintel, zocalo);
    } else if (spec.adorno?.startsWith('pergamino')) {
      const met = M.metal(spec.adorno.endsWith('plata') ? PLATA : ORO, 0.3);
      const fondo = new THREE.Mesh(extruir(rect(lw + 0.2, lh + 0.24), 0.02, 0.008, 12), met);
      fondo.position.z = zFrente - 0.008;
      placa.add(fondo);
      for (const lado of [-1, 1]) {
        const rollo = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, lw + 0.3, 20), met);
        rollo.rotation.z = Math.PI / 2;
        rollo.position.set(0, lado * (lh / 2 + 0.13), zFrente + 0.02);
        placa.add(rollo);
        for (let k = 0; k < 5; k++) {
          const hoja = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8), met);
          hoja.scale.set(0.5, 1.4, 0.4);
          hoja.position.set(lado * (lw / 2 + 0.14 + Math.sin(k) * 0.02), -lh / 2 + 0.15 + k * 0.12, zFrente + 0.01);
          hoja.rotation.z = lado * 0.4;
          placa.add(hoja);
        }
      }
    }
  }
  if (spec.acrilico) {
    const aw = W * 0.82, ah = H * 0.8;
    const fa = spec.acrilico.forma === 'mapa' ? formaMapa(aw)
      : spec.acrilico.forma === 'arco' ? formaTablero('arco', aw, ah)
        : spec.acrilico.forma === 'pergamino' ? formaDesde({ ruta: `M ${-aw / 2} ${-ah / 2 + 0.08} Q ${-aw / 2 + 0.1} ${-ah / 2 - 0.04} ${-aw / 2 + 0.2} ${-ah / 2} L ${aw / 2 - 0.2} ${-ah / 2} Q ${aw / 2 - 0.1} ${-ah / 2 - 0.04} ${aw / 2} ${-ah / 2 + 0.08} L ${aw / 2} ${ah / 2 - 0.08} Q ${aw / 2 - 0.1} ${ah / 2 + 0.04} ${aw / 2 - 0.2} ${ah / 2} L ${-aw / 2 + 0.2} ${ah / 2} Q ${-aw / 2 + 0.1} ${ah / 2 + 0.04} ${-aw / 2} ${ah / 2 - 0.08} Z` })
          : rect(aw, ah);
    const panel = new THREE.Mesh(extruir(fa, 0.03, 0.008, 24), M.acrilico());
    const zA = zFrente + 0.12;
    panel.position.z = zA;
    placa.add(panel);
    const g2 = crearGrabado(fa, { texto: [0.12, 0.1, 0.76, 0.8], estilo: 'escarcha', deco: spec.acrilico.forma === 'pergamino' ? 'borde' : null });
    g2.plano.position.z = zA + 0.015 + 0.008 + 0.006;
    placa.add(g2.plano);
    // En las Luxury el texto va sobre el acrílico, no en la lámina de atrás
    if (grabado) placa.remove(grabado.plano);
    grabado = g2;
    const sep = M.metal(PLATA, 0.15);
    const dx = spec.acrilico.forma === 'mapa' ? aw * 0.32 : aw / 2 - 0.08, dy = spec.acrilico.forma === 'mapa' ? 0.1 : ah / 2 - 0.08;
    for (const [sx, sy] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) {
      const s = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.16, 20), sep);
      s.rotation.x = Math.PI / 2;
      s.position.set(sx * dx, sy * dy, zFrente + 0.08);
      placa.add(s);
    }
  }
  placa.rotation.x = -0.1;
  placa.position.y = H / 2 + 0.06;
  interior.add(placa);
  soporteAtril(interior, H);
  return {
    interior, grabado,
    aplicarColor(k, animar) {
      if (!matLamina || L?.marmol === undefined && L?.metal) return;
      const t = LAMINAS[k];
      if (!t) return;
      if (t === 'marmol') { matLamina.map = texturaMarmol('#0e2a20'); matLamina.metalness = 0; tweenColor(matLamina.color, '#ffffff', animar); }
      else if (t === 'oro' || t === 'plata') { matLamina.map = null; matLamina.metalness = 1; tweenColor(matLamina.color, t === 'oro' ? ORO : PLATA, animar); }
      else { matLamina.map = null; matLamina.metalness = 0.55; tweenColor(matLamina.color, t, animar); }
      matLamina.needsUpdate = true;
      if (grabado && grabado.estilo !== 'escarcha') { grabado.estilo = t === 'oro' || t === 'plata' ? 'oscuro' : 'oro'; grabado.dibujar(); }
    }
  };
}

/* =================== Mapa RD en madera =================== */
export function construirMapa() {
  const interior = new THREE.Group();
  const w = 2.2;
  const forma = formaMapa(w);
  const mapa = new THREE.Mesh(extruir(forma, 0.07, 0.01, 12), M.madera('natural'));
  mapa.position.y = 0.3 * w + 0.12;
  const g = crearGrabado(forma, { texto: [0.12, 0.18, 0.72, 0.6], estilo: 'oscuro' });
  g.plano.position.set(0, mapa.position.y, 0.046);
  const base = caja(w * 0.9, 0.12, 0.4, M.madera('natural'));
  base.position.y = 0.06;
  interior.add(mapa, g.plano, base);
  return { interior, grabado: g, aplicarColor() {} };
}

/* =================== Placas enmarcadas =================== */
export function construirMarco(spec) {
  const interior = new THREE.Group();
  const marco = new THREE.Group();
  const W = 1.5, H = 1.8;
  const metalMarco = M.metal(spec.marco === 'plata' ? PLATA : spec.marco === 'bronce' ? BRONCE : ORO, 0.32);
  const s = formaTablero('rect', W, H);
  s.holes.push(new THREE.Path(formaTablero('rect', W - 0.32, H - 0.32).getPoints(8).reverse()));
  const borde = new THREE.Mesh(extruir(s, 0.1, 0.04, 8), metalMarco);
  const fondoMat = M.terciopelo(spec.fondo || '#121a3a');
  const fondo = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.3, H - 0.3), fondoMat);
  fondo.position.z = -0.03;
  const esc = spec.chapaEscala || 0.72;
  const cw = (W - 0.32) * esc * 0.8, chh = (H - 0.32) * esc * 0.85;
  const fChapa = rect(cw, chh);
  const chapaMat = M.metal(spec.chapa === 'plata' ? PLATA : ORO, 0.2);
  const ch = new THREE.Mesh(extruir(fChapa, 0.012, 0.004, 8), chapaMat);
  ch.position.z = -0.01;
  const g = crearGrabado(fChapa, { texto: [0.1, 0.08, 0.8, 0.84], estilo: 'oscuro' });
  g.plano.position.z = -0.01 + 0.006 + 0.004 + 0.006;
  marco.add(borde, fondo, ch, g.plano);
  if (spec.adorno === 'marco-oro') {
    const m = marcoOrnamental(cw, chh, M.metal(ORO, 0.26), 0.05);
    m.position.z = -0.012;
    marco.add(m);
  } else if (spec.adorno === 'pergamino-plata') {
    for (const lado of [-1, 1]) {
      const rollo = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, cw + 0.2, 16), M.metal(PLATA, 0.3));
      rollo.rotation.z = Math.PI / 2;
      rollo.position.set(0, lado * (chh / 2 + 0.06), 0);
      marco.add(rollo);
    }
  }
  marco.rotation.x = -0.1;
  marco.position.y = H / 2 + 0.05;
  interior.add(marco);
  soporteAtril(interior, H);
  return { interior, grabado: g, aplicarColor(k, animar) { if (['azul', 'rojo', 'verde'].includes(k)) tweenColor(fondoMat.color, { azul: '#121a3a', rojo: '#8c1420', verde: '#0f3a22' }[k], animar); } };
}

/* =================== Medallas =================== */
export function construirMedalla(spec) {
  const interior = new THREE.Group();
  const yc = 0.75;
  let disco, mat, g = null;
  if (spec.material === 'metal') {
    mat = M.metal(metalDe(spec.foto || 'dorado'), 0.22);
    disco = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.6, 0.07, 72), mat);
    const aro = new THREE.Mesh(new THREE.TorusGeometry(0.6, 0.04, 12, 96), mat);
    aro.position.y = yc;
    const centro = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.08, 72), new THREE.MeshPhysicalMaterial({
      map: lienzo(512, 512, (x, W) => {
        x.fillStyle = '#f2f2f2'; x.fillRect(0, 0, W, W);
        x.fillStyle = '#b3202c'; x.beginPath(); x.arc(W / 2, W / 2, W * 0.3, 0, Math.PI * 2); x.fill();
        x.fillStyle = '#1a1a1a'; x.font = `700 ${W * 0.09}px "Jost", sans-serif`; x.textAlign = 'center'; x.fillText('CAMPEÓN', W / 2, W * 0.88);
      }), roughness: 0.35, clearcoat: 1
    }));
    centro.rotation.x = Math.PI / 2;
    centro.rotation.y = Math.PI;
    centro.position.y = yc;
    interior.add(aro, centro);
  } else if (spec.material === 'acrilico') {
    mat = M.acrilico();
    disco = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.6, 0.06, 72), mat);
    const forma = formaDesde({ circulo: [0, 0, 0.5] });
    g = crearGrabado(forma, { texto: [0.1, 0.18, 0.8, 0.64] });
    g.plano.position.set(0, yc, 0.035);
    interior.add(g.plano);
  } else {
    mat = M.madera('natural');
    const forma = formaDesde({ ruta: 'M -0.55 -0.2 Q -0.6 0.45 -0.1 0.62 L 0.05 0.5 Q 0.55 0.6 0.6 0.05 Q 0.62 -0.45 0.1 -0.6 Q -0.45 -0.62 -0.55 -0.2 Z' });
    disco = new THREE.Mesh(extruir(forma, 0.06, 0.01, 24), mat);
    disco.rotation.x = 0;
    disco.position.y = yc;
    g = crearGrabado(forma, { texto: [0.12, 0.16, 0.76, 0.66], estilo: 'oscuro' });
    g.plano.position.set(0, yc, 0.042);
    interior.add(g.plano);
  }
  if (spec.material !== 'madera') { disco.rotation.x = Math.PI / 2; disco.position.y = yc; }
  interior.add(disco);
  const argolla = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.014, 8, 20), M.metal(ORO, 0.2));
  argolla.position.y = yc + 0.64;
  interior.add(argolla);
  const tex = lienzo(96, 256, (x, W, H) => { spec.cinta.forEach((c, i) => { x.fillStyle = c; x.fillRect((i * W) / spec.cinta.length, 0, W / spec.cinta.length + 1, H); }); });
  const cinta = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.65, side: THREE.DoubleSide });
  for (const lado of [-1, 1]) {
    const c = new THREE.Mesh(new THREE.PlaneGeometry(0.28, 1.4), cinta);
    c.position.set(lado * 0.24, yc + 1.3, -0.03);
    c.rotation.z = -lado * 0.33;
    interior.add(c);
  }
  return { interior, grabado: g, aplicarColor(k, animar) { if (spec.material === 'metal') tweenColor(mat.color, metalDe(k), animar); } };
}

/* =================== Sellos =================== */
export function construirSello(spec) {
  const interior = new THREE.Group();
  const negro = M.plastico('#121318', 0.3);
  const gris = M.plastico('#b9bec6', 0.4);
  if (spec.estilo === 'pretintado') {
    const base = caja(1.0, 0.3, 0.55, M.acrilico(), 0.04); base.position.y = 0.15;
    const cuerpo = caja(0.95, 0.55, 0.5, negro, 0.18); cuerpo.position.y = 0.58;
    const etiqueta = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.18), new THREE.MeshBasicMaterial({ map: lienzo(512, 160, (x, W, H) => { x.fillStyle = '#1a1b20'; x.fillRect(0, 0, W, H); x.fillStyle = '#d8dce2'; x.font = `italic 700 ${H * 0.42}px "Jost", sans-serif`; x.textAlign = 'center'; x.fillText('Gravotech', W / 2, H * 0.62); }) }));
    etiqueta.position.set(0, 0.62, 0.252);
    interior.add(base, cuerpo, etiqueta);
  } else {
    const base = caja(0.95, 0.1, 0.62, gris, 0.03); base.position.y = 0.05;
    interior.add(base);
    for (const x of [-0.43, 0.43]) {
      const pilar = caja(0.08, 0.6, 0.52, gris, 0.02); pilar.position.set(x, 0.4, 0);
      interior.add(pilar);
    }
    const banda = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.76, 24), new THREE.MeshStandardMaterial({
      map: lienzo(512, 256, (x, W, H) => {
        x.fillStyle = '#2a2b30'; x.fillRect(0, 0, W, H);
        x.fillStyle = '#e6e8ec'; x.font = `600 ${H * 0.3}px "Jost", sans-serif`; x.textAlign = 'center';
        x.fillText(spec.estilo === 'numerador' ? '1 2 3 4 5 6' : '29 JUN 2026', W / 2, H * 0.6);
      }), roughness: 0.5
    }));
    banda.rotation.z = Math.PI / 2;
    banda.position.y = 0.32;
    const cuerpo = caja(1.02, 0.56, 0.68, negro, 0.12); cuerpo.position.y = 0.95;
    const etiqueta = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.2), new THREE.MeshBasicMaterial({ map: lienzo(512, 150, (x, W, H) => { x.fillStyle = '#16171c'; x.fillRect(0, 0, W, H); x.fillStyle = '#d8dce2'; x.font = `italic 700 ${H * 0.44}px "Jost", sans-serif`; x.textAlign = 'center'; x.fillText('Gravotech', W / 2, H * 0.64); }) }));
    etiqueta.position.set(0, 1.0, 0.342);
    interior.add(banda, cuerpo, etiqueta);
  }
  // muestra impresa delante
  const papel = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.5), new THREE.MeshStandardMaterial({
    map: lienzo(512, 284, (x, W, H) => {
      x.fillStyle = '#fbfbf8'; x.fillRect(0, 0, W, H);
      x.strokeStyle = '#c0212e'; x.lineWidth = 6; x.strokeRect(20, 20, W - 40, H - 40);
      x.fillStyle = '#c0212e'; x.font = `700 ${H * 0.22}px "Jost", sans-serif`; x.textAlign = 'center';
      x.fillText(spec.estilo === 'numerador' ? '123456' : spec.estilo === 'pretintado' ? 'RECIBIDO' : '29 JUN 2026', W / 2, H * 0.48);
      x.font = `600 ${H * 0.15}px "Jost", sans-serif`; x.fillText(spec.estilo === 'fechero' ? 'CANCELADO' : 'GRAVOTECH RD', W / 2, H * 0.78);
    }), roughness: 0.9
  }));
  papel.rotation.x = -Math.PI / 2;
  papel.position.set(0.15, 0.003, 0.75);
  papel.rotation.z = -0.15;
  interior.add(papel);
  return { interior, grabado: null, aplicarColor() {} };
}

/* =================== Señales =================== */
export function construirSenal(spec) {
  const interior = new THREE.Group();
  if (spec.estilo === 'vial') {
    const poste = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 2.2, 16), M.metal('#b8bcc4', 0.35));
    poste.position.y = 1.1;
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 0.08, 24), M.laca('#2a2d33'));
    base.position.y = 0.04;
    const forma = formaDesde({ poli: [[0, -0.55], [0.55, 0], [0, 0.55], [-0.55, 0]] });
    const placa = new THREE.Mesh(extruir(forma, 0.02, 0.01, 4), M.metal('#d8dbe0', 0.3));
    placa.position.set(0, 1.85, 0.05);
    const cara = new THREE.Mesh(new THREE.ShapeGeometry(forma), new THREE.MeshStandardMaterial({
      map: lienzo(512, 512, (x, W) => {
        x.fillStyle = '#f2c400'; x.fillRect(0, 0, W, W);
        x.strokeStyle = '#111'; x.lineWidth = 18;
        x.beginPath(); x.moveTo(W / 2, 20); x.lineTo(W - 20, W / 2); x.lineTo(W / 2, W - 20); x.lineTo(20, W / 2); x.closePath(); x.stroke();
        x.fillStyle = '#111';
        x.beginPath(); x.arc(W * 0.47, W * 0.3, W * 0.05, 0, Math.PI * 2); x.fill();
        x.fillRect(W * 0.42, W * 0.36, W * 0.1, W * 0.18);
        x.save(); x.translate(W * 0.47, W * 0.54); x.rotate(0.4); x.fillRect(-W * 0.02, 0, W * 0.04, W * 0.18); x.restore();
        x.save(); x.translate(W * 0.47, W * 0.54); x.rotate(-0.5); x.fillRect(-W * 0.02, 0, W * 0.04, W * 0.18); x.restore();
        x.fillRect(W * 0.52, W * 0.4, W * 0.12, W * 0.025);
      }), roughness: 0.5
    }));
    const geo = cara.geometry, p = geo.attributes.position, uv = geo.attributes.uv;
    for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) + 0.55) / 1.1, (p.getY(i) + 0.55) / 1.1);
    cara.position.set(0, 1.85, 0.075);
    interior.add(poste, base, placa, cara);
  } else {
    const panel = caja(1.3, 0.9, 0.03, M.plastico('#f4f4f4', 0.4), 0.02);
    panel.position.y = 1.1;
    const cara = new THREE.Mesh(new THREE.PlaneGeometry(1.24, 0.84), new THREE.MeshStandardMaterial({
      map: lienzo(620, 420, (x, W, H) => {
        x.fillStyle = '#0f8a3c'; x.fillRect(0, 0, W, H);
        x.fillStyle = '#fff'; x.font = `700 ${H * 0.13}px "Jost", sans-serif`; x.textAlign = 'left';
        x.fillText('SALIDA DE', W * 0.42, H * 0.42); x.fillText('EMERGENCIA', W * 0.42, H * 0.6);
        x.beginPath(); x.arc(W * 0.2, H * 0.22, H * 0.06, 0, Math.PI * 2); x.fill();
        x.lineWidth = H * 0.06; x.strokeStyle = '#fff'; x.lineCap = 'round';
        x.beginPath(); x.moveTo(W * 0.2, H * 0.3); x.lineTo(W * 0.17, H * 0.55); x.lineTo(W * 0.25, H * 0.75); x.moveTo(W * 0.17, H * 0.55); x.lineTo(W * 0.1, H * 0.78); x.moveTo(W * 0.19, H * 0.36); x.lineTo(W * 0.3, H * 0.45); x.stroke();
        x.beginPath(); x.moveTo(W * 0.42, H * 0.8); x.lineTo(W * 0.85, H * 0.8); x.moveTo(W * 0.76, H * 0.72); x.lineTo(W * 0.86, H * 0.8); x.lineTo(W * 0.76, H * 0.88); x.stroke();
      }), roughness: 0.45
    }));
    cara.position.set(0, 1.1, 0.017);
    for (const x of [-0.4, 0.4]) {
      const pata = caja(0.05, 0.7, 0.05, M.metal('#9aa0a8', 0.3), 0.01); pata.position.set(x, 0.35, -0.02);
      const pie = caja(0.08, 0.04, 0.4, M.metal('#9aa0a8', 0.3), 0.01); pie.position.set(x, 0.02, -0.02);
      interior.add(pata, pie);
    }
    interior.add(panel, cara);
  }
  return { interior, grabado: null, aplicarColor() {} };
}

export function construirLetrero() {
  const interior = new THREE.Group();
  const muro = caja(2.2, 1.5, 0.08, M.plastico('#d9dde2', 0.8), 0.01);
  muro.position.set(0, 0.85, -0.12);
  const forma = rect(1.8, 1.0);
  const panel = new THREE.Mesh(extruir(forma, 0.03, 0.008, 4), M.acrilico());
  panel.position.set(0, 0.85, 0.05);
  const cara = new THREE.Mesh(new THREE.PlaneGeometry(1.76, 0.96), new THREE.MeshBasicMaterial({
    transparent: true, toneMapped: false,
    map: lienzo(880, 480, (x, W, H) => {
      x.clearRect(0, 0, W, H);
      x.fillStyle = 'rgba(30,79,191,0.9)'; x.font = `600 ${H * 0.22}px "Jost", sans-serif`; x.textAlign = 'center';
      x.fillText('SU MARCA', W / 2, H * 0.5);
      x.font = `500 ${H * 0.07}px "Jost", sans-serif`; x.fillStyle = 'rgba(40,50,70,0.85)';
      x.fillText('LABORATORIO · OFICINA · RECEPCIÓN', W / 2, H * 0.66);
      x.fillStyle = 'rgba(30,79,191,0.35)';
      for (let k = 0; k < 6; k++) { x.beginPath(); x.arc(W * (0.06 + k * 0.04), H * (0.82 - (k % 2) * 0.06), H * 0.04, 0, Math.PI * 2); x.fill(); }
    })
  }));
  cara.position.set(0, 0.85, 0.085);
  interior.add(muro, panel, cara);
  for (const [sx, sy] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) {
    const s = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.16, 16), M.metal('#e4e7eb', 0.15));
    s.rotation.x = Math.PI / 2;
    s.position.set(sx * 0.82, 0.85 + sy * 0.42, 0);
    interior.add(s);
  }
  return { interior, grabado: null, aplicarColor() {} };
}

export function construirLapida() {
  const interior = new THREE.Group();
  const forma = rect(1.4, 1.0);
  const losa = new THREE.Mesh(extruir(forma, 0.08, 0.015, 4), new THREE.MeshPhysicalMaterial({ map: texturaMarmol('#101114'), roughness: 0.12, clearcoat: 1, envMapIntensity: 1.1 }));
  const g = crearGrabado(forma, { texto: [0.12, 0.3, 0.76, 0.64], estilo: 'oro' });
  g.plano.position.z = 0.056;
  const foto = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.015, 8, 40), M.metal(ORO, 0.2));
  foto.scale.y = 1.25;
  foto.position.set(0, 0.3, 0.06);
  const grupo = new THREE.Group();
  grupo.add(losa, g.plano, foto);
  grupo.rotation.x = -0.12;
  grupo.position.y = 0.56;
  interior.add(grupo);
  soporteAtril(interior, 1.0);
  return { interior, grabado: g, aplicarColor() {} };
}

/* =================== Promocionales =================== */
export function construirCopasChampan() {
  const interior = new THREE.Group();
  const caja1 = caja(1.4, 0.12, 0.7, M.terciopelo('#16213f'), 0.03);
  caja1.position.y = 0.06;
  interior.add(caja1);
  const nombres = ['KRISTINA', 'DAVID'];
  [-0.3, 0.3].forEach((x, i) => {
    const copa = torno([[0.001, 0], [0.16, 0], [0.16, 0.012], [0.02, 0.03], [0.012, 0.6], [0.05, 0.66], [0.09, 0.9], [0.1, 1.2], [0.095, 1.25], [0.088, 1.25], [0.08, 0.9], [0.04, 0.68], [0.001, 0.66]], M.vidrio(), 48);
    copa.position.set(x, 0.12, 0);
    const deco = new THREE.Mesh(new THREE.CylinderGeometry(0.098, 0.093, 0.26, 32, 1, true, -0.7, 1.4), new THREE.MeshBasicMaterial({
      transparent: true, toneMapped: false, side: THREE.DoubleSide,
      map: lienzo(256, 256, (c, W, H) => {
        c.clearRect(0, 0, W, H);
        c.fillStyle = 'rgba(245,250,255,0.9)'; c.textAlign = 'center';
        c.font = `600 ${H * 0.14}px "Cinzel", serif`; c.fillText(nombres[i], W / 2, H * 0.45);
        c.font = `500 ${H * 0.09}px "Jost", sans-serif`; c.fillText('02.09.2026', W / 2, H * 0.68);
      })
    }));
    deco.position.set(x, 0.12 + 1.02, 0);
    interior.add(copa, deco);
  });
  return { interior, grabado: null, aplicarColor() {} };
}

export function construirTaza() {
  const interior = new THREE.Group();
  const blanco = M.plastico('#f6f6f4', 0.25);
  const taza = torno([[0.001, 0], [0.36, 0], [0.38, 0.03], [0.4, 0.9], [0.37, 0.9], [0.35, 0.06], [0.001, 0.06]], blanco, 64);
  const asa = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.05, 12, 32, Math.PI * 1.2), blanco);
  asa.position.set(0.42, 0.45, 0);
  asa.rotation.z = -Math.PI * 0.6;
  const logo = new THREE.Mesh(new THREE.CylinderGeometry(0.402, 0.402, 0.5, 48, 1, true, -0.8, 1.6), new THREE.MeshStandardMaterial({
    transparent: true, roughness: 0.3,
    map: lienzo(512, 320, (c, W, H) => {
      c.clearRect(0, 0, W, H);
      c.fillStyle = '#1e4fbf';
      for (let k = 0; k < 7; k++) { c.beginPath(); c.moveTo(W * (0.15 + k * 0.1), H * 0.85); c.lineTo(W * (0.2 + k * 0.1), H * (0.55 + (k % 3) * 0.08)); c.lineTo(W * (0.25 + k * 0.1), H * 0.85); c.fill(); }
      c.fillStyle = '#1a2a4a'; c.font = `600 ${H * 0.16}px "Jost", sans-serif`; c.textAlign = 'center'; c.fillText('gravotech', W / 2, H * 0.35);
    })
  }));
  logo.position.y = 0.48;
  interior.add(taza, asa, logo);
  return { interior, grabado: null, aplicarColor() {} };
}

export function construirLibreta() {
  const interior = new THREE.Group();
  const tapa = new THREE.Mesh(new RoundedBoxGeometry(1.1, 1.5, 0.12, 2, 0.02), [
    M.plastico('#b9915a', 0.8), M.plastico('#b9915a', 0.8), M.plastico('#efe6d6', 0.9), M.plastico('#efe6d6', 0.9),
    new THREE.MeshStandardMaterial({
      roughness: 0.85, map: lienzo(440, 600, (c, W, H) => {
        c.fillStyle = '#b9915a'; c.fillRect(0, 0, W, H);
        c.fillStyle = '#9fb77a'; c.fillRect(W * 0.18, H * 0.08, W * 0.64, H * 0.12);
        c.fillStyle = '#2e2a24'; c.font = `600 ${H * 0.05}px "Jost", sans-serif`; c.textAlign = 'center';
        c.fillText('gravotech', W / 2, H * 0.3);
        const teclas = ['7', '8', '9', '÷', '4', '5', '6', '×', '1', '2', '3', '−', '0', '.', '=', '+'];
        teclas.forEach((t, i) => { c.fillText(t, W * (0.25 + (i % 4) * 0.17), H * (0.45 + Math.floor(i / 4) * 0.12)); });
      })
    }),
    M.plastico('#b9915a', 0.8)
  ]);
  tapa.position.y = 0.8;
  tapa.rotation.x = -0.12;
  for (let k = 0; k < 12; k++) {
    const anillo = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.008, 6, 16), M.metal('#2a2a2e', 0.3));
    anillo.rotation.y = Math.PI / 2;
    anillo.position.set(-0.55, 0.1 + k * 0.125, 0.0);
    interior.add(anillo);
  }
  interior.add(tapa);
  soporteAtril(interior, 1.4);
  return { interior, grabado: null, aplicarColor() {} };
}
