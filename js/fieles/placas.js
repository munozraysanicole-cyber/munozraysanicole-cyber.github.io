// Placas de pared, Mapa RD y placas enmarcadas, con el contorno y las zonas de sus láminas aprobadas
// (contornos.js). El texto grabado va escrito con letras reales, transcrito de cada lámina.
// Unidades: alto = 1, x centrado, y = 0 abajo; el frente mira a +z.
import { THREE, mat, ORO, PLATA, extruir, pintar, forma, torno, RoundedBoxGeometry, conReflejo } from './comun.js';
import { esculpir, eli, toro } from './escultura.js';
import { PLACAS, MAPA_RD } from './contornos.js';
import { M, texturaMarmol } from '../materiales.js';

/* ---------- Texto grabado ---------- */
// Cada línea: prefijo de estilo. '#' título (versalitas sans), '*' manuscrita, '_' cursiva, '!' negrita serif,
// '~' chica, '^' logo dibujado (sello, escudo, clave, máscaras, iglesia, estrella), '' serif normal.
const LETRAS = {
  '#': (s) => `600 ${s}px Oswald, "Arial Narrow", sans-serif`,
  '*': (s) => `${s * 1.25}px "Great Vibes", "Pinyon Script", cursive`,
  '_': (s) => `italic ${s}px "EB Garamond", Georgia, serif`,
  '!': (s) => `700 ${s}px "Libre Baskerville", Georgia, serif`,
  '~': (s) => `${s * 0.8}px "EB Garamond", Georgia, serif`,
  '': (s) => `${s}px "EB Garamond", Georgia, serif`
};
function logo(c, tipo, x, y, r, tinta) {
  c.save(); c.strokeStyle = tinta; c.fillStyle = tinta; c.lineWidth = r * 0.08;
  if (tipo === 'sello') { c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.stroke(); c.beginPath(); c.arc(x, y, r * 0.72, 0, Math.PI * 2); c.stroke(); c.font = `700 ${r * 0.6}px Georgia, serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('★', x, y); }
  else if (tipo === 'escudo') { c.beginPath(); c.moveTo(x - r * 0.8, y - r); c.lineTo(x + r * 0.8, y - r); c.lineTo(x + r * 0.8, y + r * 0.1); c.quadraticCurveTo(x + r * 0.7, y + r * 0.8, x, y + r); c.quadraticCurveTo(x - r * 0.7, y + r * 0.8, x - r * 0.8, y + r * 0.1); c.closePath(); c.stroke(); c.beginPath(); c.moveTo(x, y - r * 0.8); c.lineTo(x, y + r * 0.8); c.moveTo(x - r * 0.6, y - r * 0.2); c.lineTo(x + r * 0.6, y - r * 0.2); c.stroke(); }
  else if (tipo === 'clave') { c.font = `${r * 2.2}px serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('𝄞', x, y); }
  else if (tipo === 'mascaras') { for (const [dx, sg] of [[-0.45, 1], [0.45, -1]]) { c.beginPath(); c.ellipse(x + dx * r, y, r * 0.55, r * 0.7, sg * 0.3, 0, Math.PI * 2); c.fill(); } }
  else if (tipo === 'iglesia') { c.beginPath(); c.moveTo(x, y - r); c.lineTo(x + r * 0.5, y - r * 0.2); c.lineTo(x + r * 0.5, y + r); c.lineTo(x - r * 0.5, y + r); c.lineTo(x - r * 0.5, y - r * 0.2); c.closePath(); c.fill(); }
  else if (tipo === 'estrella') { c.font = `${r * 1.8}px serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('✱', x - r * 1.2, y); logo(c, 'sello', x + r * 1.2, y, r * 0.9, tinta); }
  c.restore();
}
function lienzoTexto(lineas, { w = 1024, h = 1280, fondo = null, tinta = ORO, margen = 0.1, tam = 1, borde = null } = {}) {
  return pintar(w, h, (c) => {
    if (fondo) { c.fillStyle = fondo; c.fillRect(0, 0, w, h); }
    if (borde) { c.strokeStyle = borde; c.lineWidth = w * 0.008; c.strokeRect(w * 0.035, h * 0.03, w * 0.93, h * 0.94); c.lineWidth = w * 0.003; c.strokeRect(w * 0.05, h * 0.042, w * 0.9, h * 0.916); }
    c.fillStyle = tinta; c.textAlign = 'center'; c.textBaseline = 'middle';
    const pesos = lineas.map((l) => (l[0] === '^' ? 3.2 : l[0] === '*' ? 1.9 : l[0] === '#' ? 1.25 : l[0] === '~' ? 0.85 : 1.05));
    const total = pesos.reduce((a, b) => a + b, 0);
    const util = h * (1 - margen * 2);
    let s = Math.min((util / total) * 0.8 * tam, w * 0.062);
    let y = h / 2 - (total * s) / 0.8 / 2;
    lineas.forEach((l, i) => {
      const alto = (pesos[i] * s) / 0.8;
      const k = '#*_!~^'.includes(l[0]) ? l[0] : '';
      const t = k ? l.slice(1) : l;
      if (k === '^') { logo(c, t, w / 2, y + alto / 2, alto * 0.38, tinta); }
      else {
        let f = s; c.font = LETRAS[k](f);
        while (c.measureText(t).width > w * (1 - margen * 1.6) && f > 6) { f *= 0.94; c.font = LETRAS[k](f); }
        c.fillText(t, w / 2, y + alto / 2);
      }
      y += alto;
    });
  });
}

/* ---------- Piezas de placa ---------- */
const maderas = {
  cerezo: () => mat.madera('cerezo', 0.22), caoba: () => mat.madera('caoba', 0.22), nogal: () => mat.madera('nogal', 0.3),
  natural: () => mat.madera('natural', 0.32), miel: () => mat.madera('miel', 0.3), teca: () => mat.madera('teca', 0.3),
  piano: () => conReflejo(new THREE.MeshPhysicalMaterial({ color: '#08080a', roughness: 0.06, clearcoat: 1, clearcoatRoughness: 0.02 }), 1.1),
  vino: () => conReflejo(new THREE.MeshPhysicalMaterial({ color: '#3a0a12', roughness: 0.08, clearcoat: 1, clearcoatRoughness: 0.02 }), 1.1)
};
// tablero con el contorno medido; el canto lleva un bisel redondo (moldura) como las placas reales
function tablero(slug, madera, { prof } = {}) {
  const d = PLACAS[slug];
  const s = forma(d.c);
  const e = prof ?? Math.max(0.05, d.p * 0.7);
  const m = new THREE.Mesh(extruir(s, e * 0.55, e * 0.22, 32), maderas[madera]());
  m.position.z = e / 2;
  const g = new THREE.Group(); g.add(m);
  g.userData.frente = e + 0.002;
  return g;
}
// rectángulo de una zona medida, con margen opcional
const zona = (slug, tipo, k = 0, m = 0) => { const r = PLACAS[slug].z[tipo][k]; return [r[0] + m, r[1] + m, r[2] - m, r[3] - m]; };
// plancha con su texto y un marco dorado o plateado en relieve
function plancha(rect, { fondo = '#0b0b0c', tinta = ORO, texto = [], marco = null, marmol = null, metal = false, z = 0, grosor = 0.006, tam = 1, borde = null, forma: f = null }) {
  const [x0, y0, x1, y1] = rect;
  const w = x1 - x0, h = y1 - y0;
  const g = new THREE.Group();
  const tex = lienzoTexto(texto, { w: 1024, h: Math.round(1024 * h / w), fondo: marmol ? null : fondo, tinta, tam, borde });
  let caraMat;
  if (marmol) {
    // mármol de fondo + texto encima en una segunda capa
    caraMat = new THREE.MeshPhysicalMaterial({ map: texturaMarmol(marmol), roughness: 0.15, clearcoat: 1 });
  } else if (metal) {
    caraMat = conReflejo(new THREE.MeshPhysicalMaterial({ color: fondo, metalness: 1, roughness: 0.3 }), 1.2);
  } else caraMat = new THREE.MeshPhysicalMaterial({ color: fondo, roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.08 });
  const shape = f ? forma(f) : forma([[x0, y0], [x1, y0], [x1, y1], [x0, y1]]);
  const base = new THREE.Mesh(extruir(shape, grosor, 0.001, 24), caraMat);
  base.position.z = z + grosor / 2;
  g.add(base);
  const geo = new THREE.ShapeGeometry(shape, 24);
  const pos = geo.attributes.position, uv = geo.attributes.uv;
  for (let i = 0; i < pos.count; i++) uv.setXY(i, (pos.getX(i) - x0) / w, (pos.getY(i) - y0) / h);
  const metalica = tinta === ORO || tinta === PLATA;
  const letras = new THREE.Mesh(geo, new THREE.MeshPhysicalMaterial({ map: tex, transparent: true, metalness: metalica ? 0.75 : 0, roughness: metalica ? 0.3 : 0.85, envMap: mat.oro().envMap, envMapIntensity: metalica ? 1.1 : 0.15, emissive: '#ffffff', emissiveMap: tex, emissiveIntensity: metalica ? 0.22 : 0 }));
  letras.position.z = z + grosor + 0.0015;
  g.add(letras);
  if (marco) {
    const mm = marco === 'plata' ? mat.plata(0.2) : mat.oro(0.2);
    const ext = forma([[x0 - 0.018, y0 - 0.018], [x1 + 0.018, y0 - 0.018], [x1 + 0.018, y1 + 0.018], [x0 - 0.018, y1 + 0.018]]);
    ext.holes.push(new THREE.Path([[x0 + 0.004, y0 + 0.004], [x1 - 0.004, y0 + 0.004], [x1 - 0.004, y1 - 0.004], [x0 + 0.004, y1 - 0.004]].map(([x, y]) => new THREE.Vector2(x, y))));
    const fr = new THREE.Mesh(extruir(ext, 0.006, 0.004, 4), mm);
    fr.position.z = z + 0.006;
    g.add(fr);
  }
  return g;
}
// tornillos/separadores cromados de las placas Luxury
function tornillos(puntos, z, r = 0.022) {
  const g = new THREE.Group();
  for (const [x, y] of puntos) {
    const t = torno([[0.001, 0], [r, 0], [r, z * 0.85], [r * 1.05, z], [r * 0.6, z + r * 0.35], [0.001, z + r * 0.4]], mat.plata(0.12), { seg: 32 });
    t.rotation.x = Math.PI / 2; t.position.set(x, y, 0);
    g.add(t);
  }
  return g;
}
// acrílico transparente con texto grabado en blanco (escarcha)
function acrilicoGrabado(pol, rect, texto, z, { grosor = 0.02, tinta = '#f3f5f7', tam = 1 } = {}) {
  const g = new THREE.Group();
  const s = forma(pol);
  const a = new THREE.Mesh(extruir(s, grosor, 0.003, 24), conReflejo(M.acrilico(), 1.5));
  a.position.z = z + grosor / 2;
  g.add(a);
  const [x0, y0, x1, y1] = rect, w = x1 - x0, h = y1 - y0;
  const tex = lienzoTexto(texto, { w: 1024, h: Math.round(1024 * h / w), tinta, tam });
  const geo = new THREE.ShapeGeometry(s, 24);
  const pos = geo.attributes.position, uv = geo.attributes.uv;
  for (let i = 0; i < pos.count; i++) uv.setXY(i, (pos.getX(i) - x0) / w, (pos.getY(i) - y0) / h);
  const l = new THREE.Mesh(geo, new THREE.MeshPhysicalMaterial({ map: tex, transparent: true, roughness: 0.6 }));
  l.position.z = z + grosor + 0.003;
  g.add(l);
  return g;
}
// relieve fundido (marcos ornamentales, laureles, pergaminos): cuentas y hojas fundidas en una pieza
function laurel(cx, cy, r, a0, a1, material, { z = 0, n = 14, hoja = 0.035 } = {}) {
  const P = [];
  for (let k = 0; k <= n; k++) {
    const a = a0 + (a1 - a0) * (k / n);
    for (const lado of [-1, 1]) P.push(eli([cx + Math.cos(a) * r, cy + Math.sin(a) * r, z], [hoja, hoja * 0.38, hoja * 0.3], [0, 0, a + Math.PI / 2 + lado * 0.55], { k: 0.006 }));
  }
  return new THREE.Mesh(esculpir(P, { celda: hoja * 0.22, suave: 0.008 }), material);
}
// marco en relieve dorado alrededor de un rectángulo (moldura con cuentas)
function marcoRelieve(rect, material, { ancho = 0.05, z = 0, alto = 0.016, cuentas = true } = {}) {
  const [x0, y0, x1, y1] = rect;
  const g = new THREE.Group();
  const ext = forma([[x0 - ancho, y0 - ancho], [x1 + ancho, y0 - ancho], [x1 + ancho, y1 + ancho], [x0 - ancho, y1 + ancho]]);
  ext.holes.push(new THREE.Path([[x0, y0], [x1, y0], [x1, y1], [x0, y1]].map(([x, y]) => new THREE.Vector2(x, y))));
  const m = new THREE.Mesh(extruir(ext, alto * 0.5, alto * 0.45, 6), material);
  m.position.z = z + alto / 2;
  g.add(m);
  if (cuentas) {
    const r = ancho * 0.16, per = 2 * (x1 - x0 + y1 - y0 + 4 * ancho * 0.5);
    const n = Math.round(per / (r * 3));
    for (let k = 0; k < n; k++) {
      let t = (k / n) * per, x, y;
      const wq = x1 - x0 + ancho, hq = y1 - y0 + ancho, ox = x0 - ancho / 2, oy = y0 - ancho / 2;
      if (t < wq) { x = ox + t; y = oy; } else if ((t -= wq) < hq) { x = ox + wq; y = oy + t; } else if ((t -= hq) < wq) { x = ox + wq - t; y = oy + hq; } else { t -= wq; x = ox; y = oy + hq - t; }
      const b = new THREE.Mesh(new THREE.SphereGeometry(r, 10, 8), material);
      b.position.set(x, y, z + alto * 1.05);
      g.add(b);
    }
  }
  return g;
}

/* ---------- Placas de pared ---------- */
function colgador(y) {
  const g = new THREE.Group();
  const s = new THREE.Shape();
  const n = 9, w = 0.12;
  s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2, 0.018);
  for (let k = n; k >= 0; k--) { const x = -w / 2 + (k / n) * w; s.lineTo(x + w / n / 2, 0.026); s.lineTo(x, 0.018); }
  s.closePath();
  const m = new THREE.Mesh(extruir(s, 0.003, 0), mat.oro(0.3));
  m.rotation.y = Math.PI; m.position.set(0, y, -0.002);
  g.add(m);
  return g;
}
function armar(slug, { madera, partes }) {
  const g = new THREE.Group();
  const t = tablero(slug, madera);
  g.add(t);
  g.add(colgador(0.86));
  const zf = t.userData.frente;
  for (const p of partes) g.add(p(zf));
  return g;
}

const TEXTOS = {
  ministerio: ['^iglesia', '#MINISTERIO DE DEPORTES Y', '#RECREACIÓN', '_Reconoce al:', '*Sr. Félix Campusano Aldúno', '~(Marino)', '!Por su entrega al deporte y la cultura de', '!la provincia Bahoruco, promoviendo los', '!valores de solidaridad y amistad, los', '!cuales quedarán por siempre en', '!nuestros corazones.', '_Cerro al medio Neiba, Bahoruco, R. D.', '_19 de abril de 2019']
};

export const PLACAS_PARED = {
  'placa-alejandria': () => armar('placa-alejandria', {
    madera: 'cerezo', partes: [
      (z) => { const r = zona('placa-alejandria', 'dorado'); const g = new THREE.Group(); const sh = forma([[r[0], r[1] + 0.06], [r[2], r[1] + 0.06], [r[2], r[3] - 0.06], [r[0] + (r[2] - r[0]) / 2, r[3]], [r[0], r[3] - 0.06]]); const m = new THREE.Mesh(extruir(sh, 0.008, 0.006, 24), mat.oro(0.22)); m.position.z = z + 0.006; g.add(m); g.add(laurel(0, r[1] + 0.12, 0.2, Math.PI * 1.15, Math.PI * 1.85, mat.oro(0.22), { z: z + 0.016, n: 12 })); return g; },
      (z) => plancha(zona('placa-alejandria', 'oscuro'), { marmol: '#0f2a22', tinta: ORO, z: z + 0.016, texto: ['Comité Organizador de Fiestas Patronales', 'Peralta 2015', '_Otorga', '_el presente reconocimiento al', '*Lic. Juan Ramón Gómez Díaz', '_Por su gran aporte al desarrollo cultural,', '_social y deportivo de este municipio.', '~Rubén Peralta · Alexandro de la Rosa', '~Presidente · Secretario', '~Peralta, Azua de Compostela, R. D.', '~7 de febrero de 2015'] })
    ]
  }),
  'placa-cartagena': () => armar('placa-cartagena', {
    madera: 'caoba', partes: [
      (z) => plancha(zona('placa-cartagena', 'dorado', 0, 0.012), { marmol: '#103b2c', marco: 'oro', z, texto: ['^escudo', '#Iglesia Asambleas de Dios', '#Casa de mi Padre', '#Ministerio Infantil', '_Reconoce a la', '*Sra. Sonia Raquel Gutiérrez', '!Por su amor, dedicación, entrega y', '!compromiso en beneficio de la niñez.', '~"Porque Dios no es injusto para olvidar vuestra obra"', '~Santo Domingo, República Dominicana', '~6 de julio de 2019'] }),
      (z) => { const g = new THREE.Group(); for (const y of [0.06, 0.085]) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.006, 0.003), mat.oro()); l.position.set(0, y, z); g.add(l); } return g; }
    ]
  }),
  'placa-clasica': () => armar('placa-clasica', {
    madera: 'miel', partes: [
      (z) => marcoRelieve(zona('placa-clasica', 'oscuro', 0), mat.oro(0.22), { ancho: 0.045, z }),
      (z) => plancha(zona('placa-clasica', 'oscuro', 0), { fondo: '#160c0e', tinta: ORO, z, texto: TEXTOS.ministerio })
    ]
  }),
  'placa-esparta': () => armar('placa-esparta', {
    madera: 'nogal', partes: [
      (z) => {
        const r = zona('placa-esparta', 'oscuro', 1);
        const g = new THREE.Group();
        const oro = mat.oro(0.24);
        // pergamino fundido: placa con rollos arriba y abajo y laureles a los lados
        const sh = forma([[r[0] - 0.06, r[1] - 0.09], [r[2] + 0.07, r[1] - 0.06], [r[2] + 0.06, r[3] + 0.08], [r[0] - 0.05, r[3] + 0.1]]);
        const m = new THREE.Mesh(extruir(sh, 0.01, 0.008, 12), oro); m.position.z = z + 0.008; g.add(m);
        for (const [y, s] of [[r[3] + 0.1, 1], [r[1] - 0.08, -1]]) { const rollo = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, r[2] - r[0] + 0.16, 20), oro); rollo.rotation.z = Math.PI / 2 + s * 0.04; rollo.position.set(0.005, y, z + 0.02); g.add(rollo); }
        g.add(laurel(r[0] + 0.07, (r[1] + r[3]) / 2, 0.16, Math.PI * 0.68, Math.PI * 1.32, oro, { z: z + 0.02, n: 10 }));
        g.add(laurel(r[2] - 0.07, (r[1] + r[3]) / 2, 0.16, -Math.PI * 0.32, Math.PI * 0.32, oro, { z: z + 0.02, n: 10 }));
        return g;
      },
      (z) => plancha(zona('placa-esparta', 'oscuro', 1), { fondo: '#0a0a0b', tinta: ORO, z: z + 0.02, texto: TEXTOS.ministerio, borde: ORO })
    ]
  }),
  'placa-florencia': () => armar('placa-florencia', {
    madera: 'miel', partes: [
      (z) => plancha(zona('placa-florencia', 'oscuro', 1), { fondo: '#141414', z, texto: [] }),
      (z) => plancha(zona('placa-florencia', 'oscuro', 0), { fondo: '#0a0a0b', tinta: ORO, marco: 'oro', z: z + 0.008, texto: ['^escudo', '~EL CONSEJO DE ADMINISTRACIÓN', '~DE AUTORIDAD PORTUARIA DOMINICANA', '!Otorga el Máximo Reconocimiento', '~Al', '!Vicealmirante M. de G.', '*Luis Homero Lajara Solá', '_Director del Cuerpo Especializado de Seguridad Portuaria', '_(CESEP)', '~Por el gran apoyo que ha proporcionado a la Autoridad Portuaria', '~Dominicana, los importantes logros obtenidos y los grandes avances', '~Santo Domingo, República Dominicana', '~30 de Abril 2010'] })
    ]
  }),
  'placa-imperial': () => armar('placa-imperial', {
    madera: 'cerezo', partes: [
      (z) => {
        const r = zona('placa-imperial', 'oscuro', 1); const oro = mat.oro(0.22); const g = new THREE.Group();
        g.add(marcoRelieve(r, oro, { ancho: 0.05, z, cuentas: false }));
        // columnas a los lados y lazo con laureles abajo
        for (const x of [r[0] - 0.03, r[2] + 0.03]) { const col = torno([[0.02, r[1]], [0.024, r[1] + 0.02], [0.016, r[1] + 0.04], [0.016, r[3] - 0.04], [0.024, r[3] - 0.02], [0.02, r[3]]], oro, { seg: 24 }); col.position.set(x, 0, z + 0.02); col.rotation.set(0, 0, 0); g.add(col); }
        g.add(laurel(0, r[1] + 0.13, 0.17, Math.PI * 1.15, Math.PI * 1.85, oro, { z: z + 0.025, n: 12 }));
        const lazo = new THREE.Mesh(new THREE.TorusGeometry(0.03, 0.01, 8, 20), oro); lazo.position.set(0, r[1] - 0.04, z + 0.025); g.add(lazo);
        return g;
      },
      (z) => plancha(zona('placa-imperial', 'oscuro', 1), { fondo: '#0a0a0b', tinta: '#e9e6df', z: z + 0.004, texto: ['^clave', 'Los Estudiantes de la', 'Escuela de Música García', '_Otorgan', '_el presente reconocimiento al', '*Sr. Manuel Rivas', '~Porque en estos 14 años de labor nunca ha sido', '~disminuida su pasión, por sus mayores sus fuerzas', '~y su entusiasmo para guiarnos por el camino', '~de la música, una forma genuina de sembrar amor.', '~Santo Domingo, R. D. Febrero del 2012'] })
    ]
  }),
  'placa-luxury-onix': () => armar('placa-luxury-onix', {
    madera: 'piano', partes: [
      (z) => { const r = zona('placa-luxury-onix', 'plata'); return tornillos([[r[0] + 0.05, r[1] + 0.05], [r[2] - 0.05, r[1] + 0.05], [r[0] + 0.05, r[3] - 0.05], [r[2] - 0.05, r[3] - 0.05]], 0.028).translateZ(z); },
      (z) => plancha(zona('placa-luxury-onix', 'plata'), { fondo: '#26282c', metal: true, tinta: '#eceef1', z: z + 0.01, borde: '#c9ccd1', texto: ['^estrella', '#HOSPITAL GENERAL DOCENTE POLICÍA NACIONAL', '#RESIDENCIA DE EMERGENCIOLOGÍA Y CUIDADOS CRÍTICOS', 'Reconoce al:', '*Dr. Frank Mena de Lemos', 'Por su dedicación, apoyo y entrega', 'para con nosotros y su arduo trabajo en', 'beneficio de la residencia de Emergenciología', 'y Cuidados Críticos.', '~Santo Domingo, R.D.', '~13 Julio 2021'] })
    ]
  }),
  'placa-luxury-opalo': () => armar('placa-luxury-opalo', {
    madera: 'vino', partes: [
      (z) => {
        const r = zona('placa-luxury-opalo', 'oscuro', 0, 0.01);
        const [x0, y0, x1, y1] = r; const pol = [];
        pol.push([x0, y0], [x1, y0], [x1, y1 - 0.08]);
        for (let k = 0; k <= 20; k++) { const t = k / 20; pol.push([x1 - (x1 - x0) * t, y1 - 0.08 + Math.sin(t * Math.PI) * 0.08]); }
        const g = new THREE.Group();
        g.add(acrilicoGrabado(pol, r, ['^mascaras', '#LOS ESTUDIANTES Y EX-INTEGRANTES', '#DEL TEATRO TALLER ICDA', '~Reconocen a:', '*Jorge Santiago', '#DIRECTOR Y MAESTRO', '~Por más de 30 años de labor ininterrumpida', '~a favor del Teatro Taller, labor realizada con', '~amor, entrega y con la alta profesionalidad', '_Gracias por darnos tanto.', '~Santo Domingo, R. D.', '~10 de diciembre de 2019'], z + 0.03));
        g.add(tornillos([[x0 + 0.04, y0 + 0.05], [x1 - 0.04, y0 + 0.05], [x0 + 0.04, y1 - 0.12], [x1 - 0.04, y1 - 0.12]], 0.055).translateZ(z));
        return g;
      }
    ]
  }),
  'placa-luxury-pergamino': () => armar('placa-luxury-pergamino', {
    madera: 'piano', partes: [
      (z) => {
        const r = zona('placa-luxury-pergamino', 'plata');
        const [x0, y0, x1, y1] = r; const pol = [];
        // contorno de pergamino: bordes con rollos ondulados arriba y abajo
        for (let k = 0; k <= 24; k++) { const t = k / 24; pol.push([x0 + (x1 - x0) * t, y0 + 0.03 * Math.sin(t * Math.PI * 3)]); }
        for (let k = 0; k <= 24; k++) { const t = k / 24; pol.push([x1 - 0.01 * Math.sin(t * Math.PI * 4), y0 + (y1 - y0) * t]); }
        for (let k = 0; k <= 24; k++) { const t = k / 24; pol.push([x1 - (x1 - x0) * t, y1 - 0.03 * Math.sin(t * Math.PI * 3)]); }
        for (let k = 0; k <= 24; k++) { const t = k / 24; pol.push([x0 + 0.01 * Math.sin(t * Math.PI * 4), y1 - (y1 - y0) * t]); }
        const g = new THREE.Group();
        g.add(acrilicoGrabado(pol, r, ['#UNICDA', '~La Universidad del Dominico', '_Otorga', '_el presente reconocimiento a', '!Pablo Fidel Castillo Valenzuela', '~Por haber obtenido el honor académico', '~más alto de la promoción de la', '~XIII Graduación Ordinaria', '#SUMMA CUM LAUDE', '~en la carrera de', '#EDUCACIÓN MENCIÓN INGLÉS', '~Santo Domingo, R. D. · Octubre 21, 2016'], z + 0.03));
        g.add(tornillos([[x0 + 0.06, y0 + 0.08], [x1 - 0.06, y0 + 0.08], [x0 + 0.06, y1 - 0.08], [x1 - 0.06, y1 - 0.08]], 0.05).translateZ(z));
        return g;
      }
    ]
  }),
  'placa-luxury-perla-negra': () => armar('placa-luxury-perla-negra', {
    madera: 'piano', partes: [
      (z) => { const r = zona('placa-luxury-perla-negra', 'plata'); return tornillos([[r[0] + 0.04, r[1] + 0.04], [r[2] - 0.04, r[1] + 0.04], [r[0] + 0.04, r[3] - 0.04], [r[2] - 0.04, r[3] - 0.04]], 0.03).translateZ(z); },
      (z) => plancha(zona('placa-luxury-perla-negra', 'plata'), { fondo: '#3a3c40', metal: true, tinta: '#e8eaee', z: z + 0.012, borde: '#e8eaee', texto: ['#ENAV', '#ESCUELA NACIONAL DE ARTES VISUALES', '~Otorga el presente reconocimiento', '~al mérito como maestro y artista plástico a:', '*Martín Santos', '~Por su consagración y valiosos aportes en sus', '~35 años en la enseñanza y formación artística', '~en nuestra institución, con dedicación,', '~profesionalidad, respeto y amor a sus estudiantes.', '_Investidura de la Promoción de Graduandos 2019 - 2020', '~Santo Domingo, Rep. Dom. · 27 de mayo de 2021'] })
    ]
  }),
  'placa-monaco': () => armar('placa-monaco', {
    madera: 'cerezo', partes: [
      (z) => {
        const r = zona('placa-monaco', 'dorado');
        const [x0, y0, x1, y1] = r, pol = [[x0, y0], [x1, y0], [x1, y1 - 0.1]];
        for (let k = 0; k <= 20; k++) { const t = k / 20; pol.push([x1 - (x1 - x0) * t, y1 - 0.1 + Math.sin(t * Math.PI) * 0.1]); }
        return plancha(r, { forma: pol, fondo: '#0a0a0b', tinta: ORO, marco: null, z, texto: ['*Coca-Cola light', '#HACE ENTREGA DE ESTE', '#RECONOCIMIENTO', '~Al', '*Sr. José Matías Rodríguez', '!Por sus 20 años como', '!Gerente Ejecutivo', '!de esta empresa.', '~Santo Domingo, Rep. Dom.', '~6 de Enero de 2011'] });
      },
      (z) => { const r = zona('placa-monaco', 'dorado'); const ring = new THREE.Mesh(new THREE.TorusGeometry(1, 0.01, 6, 48), mat.oro()); void ring; return marcoRelieve(r, mat.oro(0.2), { ancho: 0.012, z, alto: 0.008, cuentas: false }); }
    ]
  }),
  'placa-nogal': () => armar('placa-nogal', {
    madera: 'nogal', partes: [
      (z) => plancha(zona('placa-nogal', 'dorado', 0, 0.012), { fondo: '#1c2f8a', tinta: ORO, marco: 'oro', z, texto: ['^iglesia', '#IGLESIA', '#ADVENTISTA DEL SÉPTIMO DÍA', 'Reconoce al', '*Hno. Manuel Tejeda', 'Por su dedicación y entrega', 'a la obra del Señor', '_Bendito sea el Dios y Padre de nuestro Señor Jesucristo,', '_que nos bendijo con toda bendición espiritual.', '~Efesios 1:3', '~Santo Domingo, R. D. · 12 de diciembre de 2016'] })
    ]
  }),
  'placa-petra': () => armar('placa-petra', {
    madera: 'cerezo', partes: [
      (z) => plancha(zona('placa-petra', 'oscuro', 2, 0.005), { fondo: '#0a0a0b', tinta: ORO, marco: 'oro', z, texto: ['^sello', 'La Escuela de Comunicación Social', '“ECS”', '_Presenta y otorga', '_el reconocimiento más grato', '_a nuestro PADRINO', '!ROBERTO PÉREZ LEÓN', '~Un profesor que con gran cultura, vivacidad, talento', '~y sobre todo un sentido de humor excepcional dejó huella', '~Santo Domingo, República Dominicana', '~06 de Marzo de 2010'] })
    ]
  }),
  'placa-roma': () => armar('placa-roma', {
    madera: 'teca', partes: [
      (z) => {
        const r = zona('placa-roma', 'oscuro', 1); const plata = mat.plata(0.3); const g = new THREE.Group();
        const sh = forma([[r[0] - 0.05, r[1] - 0.06], [r[2] + 0.05, r[1] - 0.05], [r[2] + 0.05, r[3] + 0.06], [r[0] - 0.05, r[3] + 0.07]]);
        const m = new THREE.Mesh(extruir(sh, 0.01, 0.008, 12), plata); m.position.z = z + 0.008; g.add(m);
        for (const [y, s] of [[r[3] + 0.08, 1], [r[1] - 0.06, -1]]) { const rollo = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, r[2] - r[0] + 0.15, 20), plata); rollo.rotation.z = Math.PI / 2 + s * 0.05; rollo.position.set(0, y, z + 0.022); g.add(rollo); }
        g.add(laurel(r[0] + 0.06, (r[1] + r[3]) / 2, 0.17, Math.PI * 0.66, Math.PI * 1.34, plata, { z: z + 0.018, n: 10 }));
        g.add(laurel(r[2] - 0.06, (r[1] + r[3]) / 2, 0.17, -Math.PI * 0.34, Math.PI * 0.34, plata, { z: z + 0.018, n: 10 }));
        return g;
      },
      (z) => plancha(zona('placa-roma', 'plata'), { fondo: '#d5d8dc', metal: true, tinta: '#222', z: z + 0.02, texto: ['#HOSPITAL', 'Reconocimiento al:', '*Dr. Félix Sano Rodríguez', '~Por su dedicación y entrega a la XIII Jornada', '~Científica de nuestra institución, con amor', '~y profesionalidad en el ejercicio de la medicina.', '~Santo Domingo, R. D. · 26 de agosto de 2016'] })
    ]
  }),
  'placa-dominicana': () => armar('placa-dominicana', {
    madera: 'miel', partes: [
      (z) => {
        const r = zona('placa-dominicana', 'dorado');
        const w = r[2] - r[0], h = r[3] - r[1];
        const esc = Math.min(w, h / 0.715);
        const pol = MAPA_RD.map(([x, y]) => [(r[0] + r[2]) / 2 + x * esc, r[1] + y * esc]);
        const cx = (r[0] + r[2]) / 2;
        return plancha([cx - esc / 2, r[1], cx + esc / 2, r[1] + esc * 0.715], { forma: pol, fondo: '#c8a35a', metal: true, tinta: '#2a1f10', z, grosor: 0.004, tam: 0.85, texto: ['^sello', '~Dirección General del Catastro Nacional', '~de la República Dominicana', '~Otorga el presente reconocimiento en su 64 Aniversario al:', '!Departamento de Valoración', '~Por la labor desempeñada con eficiencia durante este año,', '~que ha sido el soporte para cumplir con éxito', '*Bolívar Marte', '~Director General · Santo Domingo, R. D. 13-12-2013'] });
      }
    ]
  }),
  'placa-en-acrilico-dominicana': () => armar('placa-en-acrilico-dominicana', {
    madera: 'miel', partes: [
      (z) => {
        const d = PLACAS['placa-en-acrilico-dominicana'];
        const esc = d.a * 0.82;
        const pol = MAPA_RD.map(([x, y]) => [x * esc, 0.12 + y * esc]);
        const r = [-esc / 2, 0.12, esc / 2, 0.12 + esc * 0.715];
        const g = new THREE.Group();
        g.add(acrilicoGrabado(pol, r, ['*Johnson & Johnson', '_Reconoce a:', '*Josephine Abreu Luciano', '~Por su entrega, dedicación y valiosos aportes a nuestra organización.', '_¡Gracias por ser parte de nuestra historia!', '~Haina, República Dominicana', '~Junio 2013'], z + 0.03, { tam: 0.8 }));
        g.add(tornillos([[-0.36, 0.42], [0.1, 0.62], [0.33, 0.33], [-0.2, 0.17]], 0.055).translateZ(z));
        return g;
      }
    ]
  })
};

/* ---------- Mapa RD: silueta de madera grabada a láser, encastrada en la base ---------- */
export function mapaRD() {
  const g = new THREE.Group();
  const W = 1;
  const madera = mat.madera('teca', 0.32);
  const sh = forma(MAPA_RD.map(([x, y]) => [x * W, y * W]));
  const e = 0.045;
  const pieza = new THREE.Mesh(extruir(sh, e * 0.6, e * 0.2, 48), madera);
  pieza.position.y = 0.12;
  g.add(pieza);
  // grabado: logo, nombre manuscrito y texto, dentro del cuerpo del mapa
  const r = [-0.42, 0.25, 0.25, 0.62];
  const tex = lienzoTexto(['^escudo', '*José Felino Ramírez Santalis', '~Por entregado, dispuesto, colaborador, responsable, fiel defensor del', '~cumplimiento de las normas, reglas y procedimientos de seguridad; empeñado', '~siempre en la búsqueda de la solución del problema comprometiendo, por igual,', '~al grupo, quien junto a ti y la MICAFIL alarga la vida y da eficiencia al transformador.', '_“Eres garante del Sistema Eléctrico”', '*Felicidades!', 'Empresa de Transmisión Eléctrica Dominicana', '~Santo Domingo, D. N., Rep. Dom. · Julio 2011'], { w: 1024, h: Math.round(1024 * (r[3] - r[1]) / (r[2] - r[0])), tinta: '#2b160c', tam: 1.1 });
  const plano = new THREE.Mesh(new THREE.PlaneGeometry(r[2] - r[0], r[3] - r[1]), new THREE.MeshPhysicalMaterial({ map: tex, transparent: true, roughness: 0.7 }));
  plano.position.set((r[0] + r[2]) / 2, 0.12 + (r[1] + r[3]) / 2, e * 0.3 + e * 0.2 + 0.002);
  g.add(plano);
  // base con canto biselado y ranura
  const base = new THREE.Mesh(new RoundedBoxGeometry(1.0, 0.14, 0.2, 4, 0.02), madera);
  base.position.set(-0.033, 0.07, 0);
  g.add(base);
  const tapa = new THREE.Mesh(new RoundedBoxGeometry(0.94, 0.02, 0.15, 2, 0.008), madera);
  tapa.position.set(-0.033, 0.145, 0);
  g.add(tapa);
  return g;
}

/* ---------- Placas enmarcadas: moldura, fondo de tela y plancha ---------- */
function texMolduraAntigua(hex) {
  return pintar(512, 64, (c, w, h) => {
    c.fillStyle = hex; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 500; i++) { c.fillStyle = `rgba(${Math.random() < 0.5 ? '60,40,10' : '255,240,200'},${Math.random() * 0.18})`; c.fillRect(Math.random() * w, Math.random() * h, 2 + Math.random() * 30, 1 + Math.random() * 2); }
  });
}
function enmarcada(slug, { marco = 'oro', antiguo = false, fondo = '#16204a', tela = 'terciopelo', plancha: pl }) {
  const d = PLACAS[slug];
  const g = new THREE.Group();
  const A = d.a, H = 1;
  const x0 = -A / 2, x1 = A / 2;
  const ventana = d.z.oscuro[0] && d.z.oscuro[0][2] - d.z.oscuro[0][0] > A * 0.55 ? d.z.oscuro[0] : [x0 + A * 0.12, 0.11, x1 - A * 0.12, 0.89];
  const [vx0, vy0, vx1, vy1] = ventana;
  const metal = marco === 'plata'
    ? (antiguo ? conReflejo(new THREE.MeshPhysicalMaterial({ color: '#bfc1c4', metalness: 1, roughness: 0.38, clearcoat: 0.4, clearcoatRoughness: 0.3 }), 1.2) : mat.plata(0.24))
    : (antiguo ? conReflejo(new THREE.MeshPhysicalMaterial({ color: '#c39a45', metalness: 1, roughness: 0.4, clearcoat: 0.4, clearcoatRoughness: 0.3 }), 1.2) : mat.oro(0.26));
  // moldura escalonada: tres anillos con distinto relieve (labio exterior, cuerpo y filo interior)
  const anillo = (a0, b0, a1, b1, prof, z, bisel) => {
    const s = forma([[a0, b0], [a1, b0], [a1, b1], [a0, b1]]);
    s.holes.push(new THREE.Path([[a0 + 0.001, b0 + 0.001], [a1 - 0.001, b0 + 0.001], [a1 - 0.001, b1 - 0.001], [a0 + 0.001, b1 - 0.001]].map(([x, y]) => new THREE.Vector2(x, y))));
    return s;
  };
  void anillo;
  const capas = [[0, 0.07, 0.0], [0.025, 0.1, 0.012], [0.06, 0.085, 0.004]];
  const ancho = Math.min(vx0 - x0, vy0);
  for (const [ins, prof, extra] of capas) {
    const o = ins * ancho / 0.1;
    const s = forma([[x0 + o, o], [x1 - o, o], [x1 - o, H - o], [x0 + o, H - o]]);
    s.holes.push(new THREE.Path([[vx0, vy0], [vx1, vy0], [vx1, vy1], [vx0, vy1]].map(([x, y]) => new THREE.Vector2(x, y))));
    const m = new THREE.Mesh(extruir(s, prof * 0.7, 0.008 + extra, 6), metal);
    m.position.z = prof * 0.35;
    g.add(m);
  }
  // espalda de cartón
  const espalda = new THREE.Mesh(new THREE.BoxGeometry(A * 0.98, 0.98, 0.006), new THREE.MeshStandardMaterial({ color: '#8a6a45', roughness: 0.9 }));
  espalda.position.set(0, 0.5, 0.003);
  g.add(espalda);
  // fondo de tela (terciopelo) o paspartú blanco
  const telaMat = tela === 'blanco' ? new THREE.MeshPhysicalMaterial({ color: '#f1efea', roughness: 0.9 }) : M.terciopelo(fondo);
  const t = new THREE.Mesh(new THREE.PlaneGeometry(vx1 - vx0 + 0.02, vy1 - vy0 + 0.02), telaMat);
  t.position.set((vx0 + vx1) / 2, (vy0 + vy1) / 2, 0.02);
  g.add(t);
  if (pl) g.add(pl(0.022));
  return g;
}
const planchaZona = (slug, tipo, k, opc) => (z) => plancha(zona(slug, tipo, k), { z, grosor: 0.008, ...opc });

const CERVECERIA = ['^sello', '#CERVECERÍA', '#NACIONAL DOMINICANA', '_Reconoce a', '*Néstor Alexander Díaz', '~Como', '!COLABORADOR DESTACADO 2022', '~En agradecimiento a su entrega, compromiso y dedicación', '~en la labor que ha desempeñado con excelencia durante el año 2022.', '_Gracias por formar parte de esta familia.', '~Santo Domingo, R. D. · Enero 2023'];

export const ENMARCADAS = {
  'placa-enmarcada-alejandria': () => enmarcada('placa-enmarcada-alejandria', {
    marco: 'oro', antiguo: true, fondo: '#141d44',
    plancha: (z) => { const r = zona('placa-enmarcada-alejandria', 'dorado', 1); const g = new THREE.Group(); g.add(plancha([r[0] - 0.03, r[1] - 0.03, r[2] + 0.03, r[3] + 0.03], { fondo: '#b08a3c', metal: true, z, grosor: 0.01, texto: [] })); g.add(plancha(r, { fondo: '#e0b866', metal: true, tinta: '#2a1d08', z: z + 0.01, texto: CERVECERIA })); return g; }
  }),
  'placa-enmarcada-celeste-en-dorada': () => enmarcada('placa-enmarcada-celeste-en-dorada', {
    marco: 'oro', antiguo: true, tela: 'blanco',
    plancha: planchaZona('placa-enmarcada-celeste-en-dorada', 'dorado', 0, { fondo: '#dcb25a', metal: true, tinta: '#3a2a10', texto: ['#intec', '~La Carrera de Cine y Comunicación Audiovisual', '~Confiere este especial reconocimiento a:', '*Jesús Alberto De León', '~En agradecimiento al compromiso y apoyo', '~en la formación de los jóvenes cineastas dominicanos.', '!50', '~Santo Domingo, R. D. · 18 de Agosto 2022'] })
  }),
  'placa-enmarcada-celeste-en-plateada': () => enmarcada('placa-enmarcada-celeste-en-plateada', {
    marco: 'plata', tela: 'blanco',
    plancha: planchaZona('placa-enmarcada-celeste-en-plateada', 'plata', 1, { fondo: '#cfd3d8', metal: true, tinta: '#1d2a44', texto: ['#BHD', '#DEPARTAMENTO ATM', '~Reconoce por su apoyo y entrega como líder a la:', '!SRA. ANA JULIA CASTRO PÉREZ', '~La grandeza de tu ser, te superó en servicios y dedicación', '~constante en todos estos años de continuo trabajo.', '_Gracias por tu entrega.', '~Santo Domingo, R. D.'] })
  }),
  'placa-enmarcada-da-vinci-en-dorado': () => enmarcada('placa-enmarcada-da-vinci-en-dorado', {
    marco: 'oro', antiguo: true, fondo: '#7a0d16',
    plancha: planchaZona('placa-enmarcada-da-vinci-en-dorado', 'dorado', 0, { fondo: '#ddb560', metal: true, tinta: '#2a1d08', texto: CERVECERIA, borde: '#5a4214' })
  }),
  'placa-enmarcada-da-vinci-en-plateado': () => enmarcada('placa-enmarcada-da-vinci-en-plateado', {
    marco: 'plata', fondo: '#10173a',
    plancha: planchaZona('placa-enmarcada-da-vinci-en-plateado', 'dorado', 0, { fondo: '#d9a98c', metal: true, tinta: '#3a1f14', borde: '#5a3424', texto: ['^escudo', '~REPÚBLICA DOMINICANA', '~Ministerio de Educación', '~El Equipo Técnico Docente Nacional de', '~la Dirección General de Educación Inicial', '_Reconoce a:', '*Sofía Esmeralda Encarnación', '~Por su trayectoria y compromiso en los procesos educativos,', '~como técnico regional en beneficio de los niños y las niñas del Nivel Inicial.', '~San Pedro de Macorís, R. D.'] })
  }),
  'placa-enmarcada-petra': () => enmarcada('placa-enmarcada-petra', {
    marco: 'plata', antiguo: true, fondo: '#4a0d1c',
    plancha: (z) => { const r = zona('placa-enmarcada-petra', 'plata', 0); const g = new THREE.Group(); g.add(plancha([r[0] - 0.012, r[1] - 0.012, r[2] + 0.012, r[3] + 0.012], { fondo: '#2a2a2c', z, grosor: 0.006, texto: [] })); g.add(plancha(r, { fondo: '#cfd2d6', metal: true, z: z + 0.006, texto: [] })); return g; }
  }),
  'placa-enmarcada-roma': () => enmarcada('placa-enmarcada-roma', {
    marco: 'oro', antiguo: true, fondo: '#0f3a26',
    plancha: (z) => {
      const r = zona('placa-enmarcada-roma', 'oscuro', 0); const cx = (r[0] + r[2]) / 2, cy = (r[1] + r[3]) / 2;
      const plata = mat.plata(0.3), oro = mat.oro(0.3); const g = new THREE.Group();
      const sh = forma([[cx - 0.13, cy - 0.15], [cx + 0.13, cy - 0.13], [cx + 0.12, cy + 0.15], [cx - 0.13, cy + 0.16]]);
      const m = new THREE.Mesh(extruir(sh, 0.01, 0.008, 12), plata); m.position.z = z + 0.008; g.add(m);
      for (const [y, s] of [[cy + 0.17, 1], [cy - 0.155, -1]]) { const rollo = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.3, 20), plata); rollo.rotation.z = Math.PI / 2 + s * 0.06; rollo.position.set(cx, y, z + 0.02); g.add(rollo); }
      g.add(laurel(cx + 0.0, cy, 0.135, Math.PI * 0.68, Math.PI * 1.32, oro, { z: z + 0.016, n: 9, hoja: 0.028 }));
      g.add(laurel(cx - 0.0, cy, 0.135, -Math.PI * 0.32, Math.PI * 0.32, oro, { z: z + 0.016, n: 9, hoja: 0.028 }));
      g.add(plancha([cx - 0.1, cy - 0.11, cx + 0.1, cy + 0.12], { fondo: '#e2e4e7', metal: true, z: z + 0.02, texto: [] }));
      return g;
    }
  })
};

export const PLACAS_TODAS = { ...PLACAS_PARED, 'mapa-rd': mapaRD, ...ENMARCADAS };
void toro; void RoundedBoxGeometry;
