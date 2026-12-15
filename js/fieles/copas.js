// Copas metálicas, modeladas con las medidas de sus láminas aprobadas (referencias-ia/<slug>.png).
// Unidades: alto de la pieza = 1. El frente mira a +z.
import { THREE, mat, ORO, PLATA, perfil, radio, siluetas, forma, suavizarPol, torno, tornoRelieve, extruir, bloque, pintar } from './comun.js';
import * as FIG from './figuras.js';

const anillo = (r, grosor, y, material) => {
  const m = new THREE.Mesh(new THREE.TorusGeometry(r, grosor, 12, 96), material);
  m.rotation.x = Math.PI / 2;
  m.position.y = y;
  return m;
};
// Asas o alas medidas en la vista de frente: se suavizan y se extruyen con canto redondo
function asasMedidas(slug, filtro, prof, material, { suave = 2, bisel = 0.004 } = {}) {
  const g = new THREE.Group();
  for (const pol of siluetas(slug, filtro)) {
    const m = new THREE.Mesh(extruir(forma(suavizarPol(pol, suave)), prof, bisel), material);
    g.add(m);
  }
  return g;
}

/* ---------- Copa 310: copa dorada con ventanas plata, cuerpo en V y alas ---------- */
function copa310() {
  const slug = 'copa-310';
  const g = new THREE.Group();
  const oro = mat.oro();
  const plata = mat.plata(0.2);

  // Cuenco: ventanas en arco plata entre nervios dorados (12 alrededor), en la mitad baja
  const texCuenco = pintar(1024, 256, (c, w, h) => {
    c.fillStyle = ORO; c.fillRect(0, 0, w, h);
    const n = 12, ancho = w / n;
    for (let k = 0; k < n; k++) {
      const x = k * ancho + ancho * 0.2, aw = ancho * 0.6;
      c.fillStyle = PLATA;
      c.beginPath();
      // en altura: arco arriba (v≈0.62 del cuenco) y base abajo (v≈0.1)
      const yTop = h * 0.36, yBot = h * 0.9;
      c.moveTo(x, yBot); c.lineTo(x, yTop + aw / 2);
      c.arc(x + aw / 2, yTop + aw / 2, aw / 2, Math.PI, 0);
      c.lineTo(x + aw, yBot); c.closePath(); c.fill();
    }
  });
  const bumpCuenco = pintar(1024, 256, (c, w, h) => {
    c.fillStyle = '#808080'; c.fillRect(0, 0, w, h);
    const n = 12, ancho = w / n;
    c.strokeStyle = '#ffffff'; c.lineWidth = 10;
    for (let k = 0; k < n; k++) {
      const x = k * ancho + ancho * 0.2, aw = ancho * 0.6, yTop = h * 0.36, yBot = h * 0.92;
      c.beginPath(); c.moveTo(x, yBot); c.lineTo(x, yTop + aw / 2); c.arc(x + aw / 2, yTop + aw / 2, aw / 2, Math.PI, 0); c.lineTo(x + aw, yBot); c.stroke();
    }
  });
  const ptsCuenco = perfil(slug, { y0: 0.775, y1: 0.985 });
  ptsCuenco.unshift([0.03, 0.765]);
  ptsCuenco.push([0.187, 0.99], [0.18, 0.992], [0.172, 0.975]); // labio y pared interior
  // ventanas hundidas de verdad (geometría), con su borde dorado en relieve
  const ventana = (th, v) => {
    const n = 12, u = ((th / (Math.PI * 2)) * n) % 1;
    const x = Math.abs(u - 0.5) / 0.3; // 0 centro de la ventana, 1 borde
    const vTop = 0.62, vBot = 0.1;
    if (v < vBot || v > vTop + 0.09) return 1;
    const arco = v > vTop ? Math.hypot(x, (v - vTop) / 0.09) : x;
    return arco;
  };
  const cuenco = tornoRelieve(ptsCuenco, mat.pintado(texCuenco, 0.16), (th, v) => {
    const d = ventana(th, v);
    return d < 0.85 ? -0.035 : d < 1 ? -0.035 * (1 - (d - 0.85) / 0.15) : 0;
  }, { y0: 0.765, y1: 0.99, seg: 288 });
  g.add(cuenco);
  // interior del cuenco
  const interior = torno([[0.172, 0.975], [0.16, 0.93], [0.12, 0.86], [0.05, 0.81], [0.001, 0.805]], oro);
  interior.material = interior.material.clone(); interior.material.side = THREE.DoubleSide;
  g.add(interior);

  // Cuello entre cuenco y cuerpo
  g.add(torno([[0.034, 0.735], [0.042, 0.745], [0.034, 0.755], [0.03, 0.77]], oro));

  // Cuerpo en cono invertido con panel plata en V arriba y chevrones dorados en relieve
  const texCuerpo = pintar(1024, 512, (c, w, h) => {
    c.fillStyle = ORO; c.fillRect(0, 0, w, h);
    for (const cx of [0, w / 2, w]) {
      c.fillStyle = PLATA;
      c.beginPath(); c.moveTo(cx - w * 0.16, h * 0.04); c.lineTo(cx + w * 0.16, h * 0.04); c.lineTo(cx, h * 0.38); c.closePath(); c.fill();
      // punteado del panel (textura diamantada)
      c.fillStyle = 'rgba(255,255,255,0.35)';
      for (let i = 0; i < 260; i++) { const x = cx + (Math.random() - 0.5) * w * 0.3, y = h * 0.04 + Math.random() * h * 0.32; c.fillRect(x, y, 3, 3); }
    }
  });
  const bumpCuerpo = pintar(1024, 512, (c, w, h) => {
    c.fillStyle = '#808080'; c.fillRect(0, 0, w, h);
    c.strokeStyle = '#ffffff'; c.lineWidth = 9;
    for (const cx of [0, w / 2, w]) {
      for (const y of [0.46, 0.58, 0.7, 0.82]) {
        c.beginPath(); c.moveTo(cx - w * 0.16, h * (y - 0.12)); c.lineTo(cx, h * y); c.lineTo(cx + w * 0.16, h * (y - 0.12)); c.stroke();
      }
    }
  });
  const ptsCuerpo = perfil(slug, { y0: 0.47, y1: 0.715 });
  ptsCuerpo.push([0.098, 0.725], [0.06, 0.735], [0.034, 0.737]);
  // cuatro caras suaves: el cuerpo es un cono algo facetado
  const cuerpo = tornoRelieve(ptsCuerpo, mat.pintado(texCuerpo, 0.17, { bumpMap: bumpCuerpo, bumpScale: 0.6 }),
    (th) => -0.05 * (1 - Math.abs(Math.cos(2 * th))), { y0: 0.47, y1: 0.737 });
  g.add(cuerpo);

  // Tallo plata con anillos dorados
  g.add(torno([[0.028, 0.335], [0.026, 0.36], [0.026, 0.43], [0.034, 0.465], [0.038, 0.475]], plata));
  g.add(anillo(0.033, 0.006, 0.338, oro), anillo(0.041, 0.006, 0.473, oro), anillo(0.03, 0.005, 0.355, oro));

  // Pie en trompeta dorado con rombos plata en el frente, la espalda y los lados
  const texPie = pintar(1024, 512, (c, w, h) => {
    c.fillStyle = ORO; c.fillRect(0, 0, w, h);
    c.fillStyle = PLATA;
    for (let k = 0; k <= 4; k++) {
      const cx = (k / 4) * w;
      c.beginPath(); c.moveTo(cx, h * 0.18); c.lineTo(cx + w * 0.06, h * 0.55); c.lineTo(cx, h * 0.9); c.lineTo(cx - w * 0.06, h * 0.55); c.closePath(); c.fill();
    }
  });
  const ptsPie = perfil(slug, { y0: 0.135, y1: 0.335 });
  ptsPie.unshift([0.117, 0.127], [0.12, 0.132]);
  g.add(torno(ptsPie, mat.pintado(texPie, 0.17), { y0: 0.127, y1: 0.335 }));
  g.add(anillo(0.115, 0.006, 0.133, oro));

  // Alas: hojas doradas medidas en la vista de frente (planas, de canto redondo)
  g.add(asasMedidas(slug, { y0: 0.4, y1: 0.85, minArea: 0.0005 }, 0.016, oro));

  // Base negra cuadrada
  g.add(bloque(0.244, 0.127, 0.244, mat.negro(), { radio: 0.006 }));
  return g;
}

/* ---------- Herramientas para armar copas ---------- */
// Asa de tubo (voluta, C, S): curva suave por los puntos del lado derecho, y su espejo a la izquierda
function asaTubo(pts, r, material, { aplanar = 0.75, rizos = [] } = {}) {
  const g = new THREE.Group();
  for (const lado of [1, -1]) {
    const curva = new THREE.CatmullRomCurve3(pts.map(([x, y]) => new THREE.Vector3(lado * x, y, 0)), false, 'centripetal');
    const m = new THREE.Mesh(new THREE.TubeGeometry(curva, 120, r, 12, false), material);
    m.scale.z = aplanar;
    g.add(m);
    for (const [x, y, rr] of [[...pts[0], r * 1.15], [...pts[pts.length - 1], r * 1.15], ...rizos]) {
      const b = new THREE.Mesh(new THREE.SphereGeometry(rr, 16, 12), material);
      b.position.set(lado * x, y, 0); b.scale.z = aplanar;
      g.add(b);
    }
  }
  return g;
}
// Asa plana (aleta, hoja) desde un contorno del lado derecho, extruida, y su espejo
function asaPlana(pts, prof, material, { bisel = 0.004, suave = 2 } = {}) {
  const g = new THREE.Group();
  for (const lado of [1, -1]) {
    const m = new THREE.Mesh(extruir(forma(suavizarPol(pts.map(([x, y]) => [lado * x, y]), suave)), prof, bisel), material);
    g.add(m);
  }
  return g;
}
// Tramos del cuerpo torneados con el perfil medido; cada tramo con su material y relieve opcional
function tramos(slug, lista) {
  const g = new THREE.Group();
  for (const t of lista) {
    let pts = perfil(slug, { y0: t.y0, y1: t.y1, suavizar: t.suavizar ?? 2 });
    if (t.r) pts = pts.map(([r, y]) => [t.r(r, y), y]);
    if (t.antes) pts = [...t.antes, ...pts];
    if (t.despues) pts = [...pts, ...t.despues];
    const material = t.material;
    g.add(t.relieve ? tornoRelieve(pts, material, t.relieve, { y0: t.y0, y1: t.y1, seg: t.seg || 192 }) : torno(pts, material, { y0: t.y0, y1: t.y1 }));
  }
  return g;
}
// Figurita escalada a un alto dado, apoyada en y
function figura(f, { y, alto, giro = 0, x = 0, z = 0 }) {
  const g = f();
  const caja = new THREE.Box3().setFromObject(g);
  const s = alto / (caja.max.y - caja.min.y);
  g.scale.setScalar(s);
  g.rotation.y = giro;
  g.position.set(x, y - caja.min.y * s, z);
  return g;
}
// Bases negras escalonadas: [[ancho, alto, y], ...] (cuadradas, o [ancho, alto, y, fondo])
function bases(lista, material = mat.negro()) {
  const g = new THREE.Group();
  for (const [w, h, y, d] of lista) g.add(bloque(w, h, d ?? w, material, { radio: Math.min(0.008, h * 0.15), y }));
  return g;
}
// estrías verticales (n gajos) y bandas diagonales
const estrias = (n, a) => (th) => -a * (0.5 + 0.5 * Math.cos(n * th));
const gajos = (n, a) => (th) => a * Math.abs(Math.sin((n / 2) * th)) - a * 0.6;

/* ---------- Copa C-124: tenista sobre copa cónica acanalada con asas de aleta ---------- */
function copaC124() {
  const slug = 'copa-c-124';
  const oro = mat.oro();
  const g = new THREE.Group();
  g.add(tramos(slug, [
    // tallo en trompeta con estrías
    { y0: 0.175, y1: 0.35, material: oro, relieve: estrias(24, 0.08), antes: [[0.115, 0.175]] },
    // cuerpo cónico: estrías arriba y bandas diagonales cruzadas abajo
    { y0: 0.35, y1: 0.61, material: oro, relieve: (th, v) => {
      const est = -0.045 * (0.5 + 0.5 * Math.cos(28 * th));
      const banda = (a) => Math.exp(-(((((th / (Math.PI * 2)) * 6 + v * 1.4 + a) % 1) - 0.5) ** 2) / 0.004);
      return v > 0.42 ? est : 0.02 * (banda(0) + banda(0.5)) - 0.01;
    }, r: (r, y) => (y > 0.6 ? 0.117 : r) },
  ]));
  // tapa: reborde ancho, plano con escalones y pedestal de la figura
  g.add(torno([[0.117, 0.605], [0.126, 0.612], [0.124, 0.628], [0.112, 0.634], [0.1, 0.642], [0.075, 0.65], [0.05, 0.656], [0.034, 0.662], [0.03, 0.685], [0.046, 0.695], [0.046, 0.708], [0.001, 0.71]], oro));
  // asas de aleta: hoja alta pegada abajo al cuerpo y arriba al borde, con la punta sobre la tapa
  g.add(asaPlana([[0.07, 0.42], [0.12, 0.46], [0.155, 0.53], [0.172, 0.62], [0.182, 0.745], [0.166, 0.705], [0.152, 0.665], [0.142, 0.635],
    [0.112, 0.628], [0.112, 0.61], [0.132, 0.6], [0.128, 0.55], [0.11, 0.49], [0.08, 0.452]], 0.026, oro));
  // tenista
  g.add(figura(() => FIG.tenista(oro), { y: 0.71, alto: 0.29 }));
  g.add(bases([[0.3, 0.075, 0], [0.25, 0.1, 0.075]]));
  return g;
}

/* ---------- Copa C-77: pesista sobre copa acanalada con asas de voluta y pie con medallón ---------- */
function copaC77() {
  const slug = 'copa-c-77';
  const oro = mat.oro();
  const g = new THREE.Group();
  const texPie = pintar(512, 512, (c, w, h) => {
    c.fillStyle = ORO; c.fillRect(0, 0, w, h);
    c.fillStyle = '#121212';
    // medallón negro en gota al frente y atrás, y banda de óvalos negros arriba
    for (const cx of [0, w / 2, w]) { c.beginPath(); c.ellipse(cx, h * 0.55, w * 0.035, h * 0.09, 0, 0, Math.PI * 2); c.fill(); }
    for (let k = 0; k < 40; k++) for (let f = 0; f < 3; f++) { c.beginPath(); c.ellipse((k + (f % 2) * 0.5) * (w / 40), h * (0.12 + f * 0.07), w * 0.008, h * 0.02, 0, 0, Math.PI * 2); c.fill(); }
  });
  g.add(tramos(slug, [
    { y0: 0.21, y1: 0.31, material: oro, relieve: estrias(28, 0.1) },
    { y0: 0.31, y1: 0.47, material: mat.pintado(texPie, 0.17) },
    { y0: 0.47, y1: 0.53, material: oro, relieve: estrias(28, 0.12) },
  ]));
  // copa acanalada (el ancho medido incluía el arranque de las asas)
  g.add(tornoRelieve([[0.025, 0.53], [0.05, 0.54], [0.08, 0.555], [0.1, 0.575], [0.113, 0.6], [0.121, 0.63], [0.125, 0.66], [0.126, 0.69], [0.128, 0.7]], oro,
    (th, v) => (v > 0.12 && v < 0.9 ? -0.05 * (0.5 + 0.5 * Math.cos(22 * th)) : 0)));
  // tapa abovedada y pedestal
  g.add(torno([[0.128, 0.7], [0.134, 0.705], [0.13, 0.712], [0.115, 0.72], [0.09, 0.73], [0.06, 0.737], [0.042, 0.74], [0.038, 0.75], [0.001, 0.751]], oro));
  g.add(asaTubo([[0.085, 0.555], [0.115, 0.585], [0.145, 0.63], [0.165, 0.675], [0.175, 0.71], [0.165, 0.73], [0.148, 0.725], [0.142, 0.71], [0.128, 0.702]], 0.009, oro, { rizos: [[0.157, 0.72, 0.012]] }));
  g.add(figura(() => FIG.pesista(oro), { y: 0.75, alto: 0.25 }));
  g.add(bases([[0.29, 0.03, 0], [0.24, 0.12, 0.03], [0.155, 0.065, 0.15]]));
  return g;
}

/* ---------- Copa C-2214: victoria con medallón de laureles, copa lisa y asas en S ---------- */
function copaC2214() {
  const slug = 'copa-c-2214';
  const oro = mat.oro(0.14);
  const g = new THREE.Group();
  // pie octagonal, tallo con nudo y copa lisa
  g.add(torno([[0.06, 0.19], [0.058, 0.2], [0.04, 0.215], [0.03, 0.228], [0.022, 0.24]], oro, { caras: 8 }));
  g.add(tramos(slug, [{ y0: 0.24, y1: 0.33, material: oro }]));
  g.add(torno([[0.028, 0.33], [0.05, 0.338], [0.07, 0.35], [0.088, 0.37], [0.1, 0.4], [0.11, 0.44], [0.12, 0.48], [0.128, 0.52], [0.132, 0.548], [0.137, 0.552]], oro));
  // tapa escalonada
  g.add(torno([[0.137, 0.552], [0.14, 0.558], [0.128, 0.565], [0.118, 0.572], [0.104, 0.578], [0.09, 0.586], [0.072, 0.594], [0.055, 0.602], [0.038, 0.61], [0.026, 0.618], [0.024, 0.63], [0.001, 0.632]], oro));
  g.add(asaTubo([[0.105, 0.42], [0.13, 0.44], [0.15, 0.465], [0.16, 0.49], [0.148, 0.51], [0.152, 0.535], [0.168, 0.56], [0.17, 0.582], [0.155, 0.588], [0.138, 0.55]], 0.008, oro, { rizos: [[0.162, 0.49, 0.011], [0.168, 0.583, 0.011]] }));
  g.add(figura(() => FIG.victoriaMedallon(oro), { y: 0.625, alto: 0.375 }));
  g.add(bases([[0.224, 0.06, 0], [0.18, 0.13, 0.06]]));
  return g;
}

/* ---------- Copa C-2710: victoria alada con medallón, copa alta texturada y asas en C ---------- */
function copaC2710() {
  const slug = 'copa-c-2710';
  const oro = mat.oro();
  const g = new THREE.Group();
  // cuerpo cónico arenado con llamas pulidas que suben del fondo
  const texLlamas = pintar(1024, 512, (c, w, h) => {
    c.fillStyle = '#d8ab52'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 9000; i++) { c.fillStyle = `rgba(255,236,170,${Math.random() * 0.25})`; c.fillRect(Math.random() * w, Math.random() * h, 2, 2); }
    c.fillStyle = ORO;
    for (const cx of [0, w / 4, w / 2, (3 * w) / 4, w]) for (const [dx, alto] of [[-0.05, 0.62], [-0.025, 0.75], [0, 0.82], [0.025, 0.75], [0.05, 0.62]]) {
      c.beginPath(); c.moveTo(cx, h * 0.95); c.quadraticCurveTo(cx + dx * w * 0.6, h * 0.6, cx + dx * w, h * (1 - alto)); c.lineTo(cx + dx * w * 0.8, h * (1 - alto) + 8); c.quadraticCurveTo(cx + dx * w * 0.3, h * 0.6, cx, h * 0.95); c.fill();
    }
    c.fillStyle = ORO; c.fillRect(0, 0, w, h * 0.05);
  });
  g.add(torno([[0.098, 0.2], [0.1, 0.205], [0.098, 0.215], [0.08, 0.222], [0.05, 0.228], [0.04, 0.24], [0.037, 0.3], [0.045, 0.32], [0.07, 0.335], [0.075, 0.345], [0.06, 0.355]], oro));
  g.add(torno([[0.058, 0.355], [0.062, 0.37], [0.07, 0.4], [0.078, 0.44], [0.086, 0.48], [0.093, 0.52], [0.099, 0.56], [0.103, 0.6], [0.105, 0.635]], mat.pintado(texLlamas, 0.3), { y0: 0.355, y1: 0.635 }));
  g.add(torno([[0.105, 0.635], [0.11, 0.64], [0.108, 0.652], [0.1, 0.656], [0.07, 0.662], [0.05, 0.668], [0.045, 0.68], [0.035, 0.69], [0.001, 0.692]], oro));
  g.add(asaTubo([[0.1, 0.62], [0.14, 0.655], [0.168, 0.655], [0.175, 0.62], [0.165, 0.54], [0.15, 0.47], [0.132, 0.41], [0.125, 0.385], [0.135, 0.365], [0.152, 0.37], [0.148, 0.388]], 0.012, oro, { aplanar: 0.6, rizos: [[0.142, 0.378, 0.012]] }));
  g.add(figura(() => FIG.victoriaAlada(oro), { y: 0.688, alto: 0.312 }));
  g.add(bases([[0.264, 0.06, 0], [0.208, 0.14, 0.06]]));
  return g;
}

// Cuenco con lóbulos/gajos ondulados (copas AMC, C-125, C-202)
function cuenco(y0, y1, r0, r1, material, { lobulos = 10, amp = 0.06, banda = [0.3, 0.85] } = {}) {
  const pts = [];
  for (let k = 0; k <= 24; k++) {
    const t = k / 24;
    pts.push([r0 + (r1 - r0) * Math.sin((t * Math.PI) / 2) ** 0.8, y0 + (y1 - y0) * t]);
  }
  pts.push([r1 * 1.02, y1 + 0.004], [r1 * 0.96, y1 + 0.002]);
  return tornoRelieve(pts, material, (th, v) => (v > banda[0] && v < banda[1] ? -amp * Math.abs(Math.sin((lobulos / 2) * th)) * Math.sin(((v - banda[0]) / (banda[1] - banda[0])) * Math.PI) : 0));
}

/* ---------- Copa AMC 313-A: cuenco dorado ondulado, lira plateada con medallón y pie acanalado ---------- */
function copaAMC() {
  const oro = mat.oro(), plata = mat.plata(0.14);
  const g = new THREE.Group();
  g.add(bases([[0.29, 0.17, 0]]));
  g.add(tornoRelieve([[0.112, 0.17], [0.114, 0.18], [0.112, 0.25], [0.104, 0.265], [0.1, 0.275]], oro, estrias(30, 0.06)));
  g.add(torno([[0.1, 0.275], [0.07, 0.285], [0.04, 0.3], [0.03, 0.32], [0.028, 0.45]], plata));
  // lira: dos brazos curvos a cada lado que suben del pie, abrazan el medallón y llegan bajo el cuenco
  g.add(asaTubo([[0.02, 0.3], [0.06, 0.34], [0.1, 0.42], [0.13, 0.52], [0.13, 0.62], [0.11, 0.7], [0.07, 0.745]], 0.013, plata, { aplanar: 0.5 }));
  g.add(asaTubo([[0.07, 0.29], [0.04, 0.33], [0.02, 0.37], [0.0, 0.4]], 0.014, plata, { aplanar: 0.5 }));
  const disco = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.025, 64), mat.plataCepillada());
  disco.rotation.x = Math.PI / 2; disco.position.y = 0.55;
  const aro = new THREE.Mesh(new THREE.TorusGeometry(0.087, 0.008, 12, 64), plata);
  aro.position.y = 0.55;
  g.add(disco, aro, torno([[0.028, 0.45], [0.035, 0.47], [0.03, 0.62], [0.04, 0.7], [0.05, 0.72], [0.04, 0.735], [0.06, 0.745]], plata));
  g.add(torno([[0.06, 0.745], [0.045, 0.755], [0.06, 0.765], [0.035, 0.775], [0.03, 0.785]], oro));
  g.add(cuenco(0.78, 0.975, 0.03, 0.224, oro, { lobulos: 12, amp: 0.07 }));
  return g;
}

/* ---------- Copa C-125: cuenco dorado con drapeados, columna negra con abanico dorado y medallón ---------- */
function copaC125() {
  const oro = mat.oro();
  const g = new THREE.Group();
  g.add(bases([[0.275, 0.13, 0]]));
  g.add(torno([[0.128, 0.13], [0.126, 0.15], [0.1, 0.17], [0.075, 0.2], [0.058, 0.23], [0.05, 0.26], [0.05, 0.3], [0.06, 0.31], [0.05, 0.33]], oro));
  g.add(torno([[0.05, 0.33], [0.06, 0.4], [0.075, 0.5], [0.09, 0.6], [0.095, 0.655]], mat.negro()));
  // abanico de aletas doradas detrás de la columna
  for (let k = 0; k < 11; k++) {
    const a = -1.25 + (k / 10) * 2.5;
    const sh = new THREE.Shape();
    sh.moveTo(-0.008, 0); sh.lineTo(0.008, 0); sh.lineTo(0.014, 0.24); sh.lineTo(-0.004, 0.24); sh.closePath();
    const aleta = new THREE.Mesh(extruir(sh, 0.012, 0.003), oro);
    aleta.position.set(0, 0.42, -0.02);
    aleta.rotation.set(-0.15, 0, -a * 0.75);
    g.add(aleta);
  }
  const med = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.02, 64), mat.oroCepillado());
  med.rotation.x = Math.PI / 2; med.position.set(0, 0.46, 0.085);
  const aro = new THREE.Mesh(new THREE.TorusGeometry(0.072, 0.009, 12, 64), oro);
  aro.position.copy(med.position);
  g.add(med, aro);
  g.add(tornoRelieve([[0.095, 0.655], [0.1, 0.665], [0.08, 0.68], [0.06, 0.7], [0.04, 0.72], [0.035, 0.735], [0.05, 0.745], [0.03, 0.755]], oro, estrias(24, 0.08)));
  g.add(cuenco(0.755, 0.975, 0.03, 0.219, oro, { lobulos: 8, amp: 0.09, banda: [0.15, 0.8] }));
  return g;
}

/* ---------- Copa C-202: escudo en V dorado con franjas negras y medallón de sol ---------- */
function copaC202() {
  const oro = mat.oro(), negro = mat.laca('#0e0e10');
  const g = new THREE.Group();
  g.add(bases([[0.276, 0.08, 0], [0.222, 0.17, 0.08]]));
  g.add(tornoRelieve([[0.06, 0.25], [0.062, 0.26], [0.055, 0.29], [0.04, 0.3]], oro, estrias(24, 0.08)));
  // escudo: contorno en V con recortes, extruido
  const esc = new THREE.Shape();
  esc.moveTo(-0.04, 0.3); esc.lineTo(0.04, 0.3); esc.lineTo(0.19, 0.69); esc.lineTo(0.16, 0.735); esc.lineTo(0.05, 0.75); esc.lineTo(0, 0.7);
  esc.lineTo(-0.05, 0.75); esc.lineTo(-0.16, 0.735); esc.lineTo(-0.19, 0.69); esc.closePath();
  for (const lado of [1, -1]) {
    const h = new THREE.Path();
    h.moveTo(lado * 0.035, 0.36); h.lineTo(lado * 0.08, 0.36); h.lineTo(lado * 0.07, 0.44); h.closePath();
    esc.holes.push(h);
  }
  g.add(new THREE.Mesh(extruir(esc, 0.03, 0.006), mat.oro(0.26)));
  // franjas negras en diagonal arriba
  for (const lado of [1, -1]) for (const d of [0, 0.035, 0.07]) {
    const f = new THREE.Shape();
    f.moveTo(lado * (0.06 + d), 0.705 - d * 0.2); f.lineTo(lado * (0.075 + d), 0.715 - d * 0.2); f.lineTo(lado * (0.14 + d * 0.3), 0.66 - d * 0.6); f.lineTo(lado * (0.125 + d * 0.3), 0.65 - d * 0.6); f.closePath();
    const m = new THREE.Mesh(extruir(f, 0.004, 0), negro); m.position.z = 0.02; g.add(m);
    const m2 = m.clone(); m2.position.z = -0.02; g.add(m2);
  }
  // medallón de sol (rayos en relieve)
  const sol = tornoRelieve([[0.001, 0.0], [0.09, 0.0], [0.092, 0.01], [0.001, 0.012]], oro, (th, v) => (v > 0.5 ? 0.04 * Math.cos(36 * th) : 0));
  sol.rotation.x = Math.PI / 2; sol.position.set(0, 0.55, 0.018);
  g.add(sol);
  const solAtras = sol.clone(); solAtras.rotation.x = -Math.PI / 2; solAtras.position.z = -0.018; g.add(solAtras);
  g.add(torno([[0.03, 0.735], [0.04, 0.75], [0.03, 0.77], [0.045, 0.785], [0.035, 0.8]], oro));
  g.add(cuenco(0.8, 0.98, 0.035, 0.167, oro, { lobulos: 20, amp: 0.05, banda: [0.1, 0.6] }));
  return g;
}

/* ---------- Copa DTC 50-A: gran copa plateada martillada con asas altas ---------- */
function copaDTC() {
  const plata = mat.plata(0.12);
  const g = new THREE.Group();
  g.add(bases([[0.344, 0.05, 0], [0.29, 0.13, 0.05]]));
  g.add(torno([[0.137, 0.18], [0.13, 0.2], [0.11, 0.23], [0.09, 0.25], [0.06, 0.26], [0.08, 0.28], [0.06, 0.3], [0.05, 0.32], [0.065, 0.335], [0.04, 0.35], [0.03, 0.38], [0.03, 0.41],
    [0.05, 0.43], [0.07, 0.46], [0.065, 0.49], [0.04, 0.505], [0.07, 0.52], [0.1, 0.54], [0.11, 0.56], [0.105, 0.58], [0.112, 0.6]], plata));
  // cuerpo cónico martillado (abolladuras en la geometría) con banda lisa arriba
  const pts = [];
  for (let k = 0; k <= 30; k++) { const t = k / 30; pts.push([0.112 + 0.078 * t ** 0.9, 0.6 + 0.33 * t]); }
  pts.push([0.198, 0.94], [0.2, 0.95], [0.19, 0.952]);
  g.add(tornoRelieve(pts, plata, (th, v) => (v > 0.12 && v < 0.82 ? 0.012 * Math.sin(th * 46 + Math.sin(v * 40) * 2) * Math.sin(v * 70 + th * 9) : 0), { seg: 256 }));
  g.add(asaTubo([[0.17, 0.66], [0.2, 0.68], [0.215, 0.75], [0.24, 0.86], [0.26, 0.94], [0.255, 0.97], [0.235, 0.965], [0.215, 0.94], [0.195, 0.93]], 0.012, plata, { aplanar: 0.55, rizos: [[0.245, 0.958, 0.014]] }));
  return g;
}

export const COPAS = {
  'copa-amc-313-a': copaAMC,
  'copa-c-125': copaC125,
  'copa-c-202': copaC202,
  'copa-dtc-50-a': copaDTC,
  'copa-c-2214': copaC2214,
  'copa-c-2710': copaC2710,
  'copa-310': copa310,
  'copa-c-124': copaC124,
  'copa-c-77': copaC77
};
