// Ficha 3D de cada pieza del catálogo, trazada a partir de su foto en gravotechrd.com.
// Acrílicos: coordenadas con la base en y = 0 y unos 2 de alto. "foto" es el color que se ve en la foto.
const A = (cuerpo, extra = {}) => ({ tipo: 'acrilico', cuerpo, ...extra });
const est = (x, y, r, mat = 'acrilico', rot = 0, z = 0) => ({ tipo: 'estrella', c: [x, y, r], mat, rot, z });

export const PIEZAS = {
  /* ---------- Reconocimientos en acrílico ---------- */
  'modelo-capella': A({ ruta: 'M -0.6 0 L 0.6 0 L 0.6 0.7 Q 0.6 1.28 0.05 1.3 L -0.35 1.05 L -0.6 1.05 Z' }, { extras: [est(-0.32, 1.3, 0.48, 'acrilico', 0.25)], foto: 'verde', texto: [0.3, 0.3, 0.62, 0.6] }),
  'modelo-fontana': A({ elipse: [0, 1.0, 0.46, 1.0] }, { deco: 'arcos', foto: 'dorado', texto: [0.16, 0.14, 0.68, 0.5] }),
  'reconocimiento-agata': A({ ruta: 'M -0.55 0 L 0.55 0 Q 0.6 0.5 0.45 0.85 L 0.02 1.75 L -0.45 0.85 Q -0.6 0.5 -0.55 0 Z' }, { foto: 'dorado', texto: [0.14, 0.3, 0.72, 0.6] }),
  'reconocimiento-alexa': A({ ruta: 'M -0.5 0 L 0.5 0 C 0.6 0.8 0.35 1.5 0 2.05 C -0.35 1.5 -0.6 0.8 -0.5 0 Z' }, { foto: 'dorado', texto: [0.14, 0.22, 0.72, 0.66] }),
  'reconocimiento-alfa': A({ circulo: [0.05, 0.92, 0.85] }, { extras: [est(-0.5, 1.45, 0.38, 'color', -0.3, 0.04)], foto: 'azul', texto: [0.2, 0.28, 0.66, 0.6] }),
  'reconocimiento-alpina': A({ poli: [[-0.42, 0], [0.45, 0], [0.55, 1.25], [0.4, 1.95], [-0.18, 1.78], [-0.52, 1.0]] }, { foto: 'azul' }),
  'reconocimiento-amazonas': A({ ruta: 'M -0.42 0 L 0.42 0 C 0.5 0.55 0.2 1.0 0.38 1.62 C 0.0 1.45 -0.48 1.15 -0.42 0.65 Z' }, { foto: 'verde', texto: [0.12, 0.2, 0.7, 0.7] }),
  'reconocimiento-anfora': A({ ruta: 'M -0.42 0 L 0.42 0 Q 0.36 1.0 0.52 1.88 Q 0 1.72 -0.52 1.88 Q -0.36 1.0 -0.42 0 Z' }, { deco: 'arcos', foto: 'verde', texto: [0.14, 0.12, 0.72, 0.46] }),
  'reconocimiento-antares': A({ estrella: [0, 0.84, 0.92, 0.44, 0] }, { foto: 'azul', texto: [0.3, 0.32, 0.4, 0.42] }),
  'reconocimiento-arcadia': A({ ruta: 'M -0.45 0 L 0.45 0 L 0.45 1.35 Q 0.5 1.75 0.62 1.98 Q 0.12 1.92 -0.2 1.72 Q -0.42 1.6 -0.45 1.42 Z' }, { foto: 'dorado', texto: [0.08, 0.24, 0.74, 0.66] }),
  'reconocimiento-arcoiris': A({ ruta: 'M -0.55 0 L 0.62 0 L 0.62 1.28 Q 0.05 1.55 -0.35 2.02 Q -0.62 1.0 -0.55 0 Z' }, { extras: [{ tipo: 'cubos', desde: [-0.28, 1.84], hasta: [0.52, 1.36], n: 6 }], foto: 'azul', texto: [0.12, 0.34, 0.76, 0.6] }),
  'reconocimiento-argenta': A({ poli: [[-0.5, 0], [0.5, 0], [0.56, 0.88], [0.02, 1.72], [-0.56, 0.88]] }, { foto: 'rojo', texto: [0.16, 0.3, 0.68, 0.62] }),
  'reconocimiento-arista': A({ ruta: 'M -0.4 0 L 0.4 0 L 0.4 1.5 L 0.28 1.62 L -0.28 1.62 L -0.4 1.5 Z' }, { extras: [{ tipo: 'panel', poli: [[0.28, 0], [0.52, 0], [0.52, 1.6], [0.4, 1.74], [0.28, 1.7]], z: -0.12, mat: 'color' }], foto: 'azul' }),
  'reconocimiento-armonia': A({ ruta: 'M -0.5 0 L 0.5 0 Q 0.38 0.85 0.56 1.72 Q 0 1.62 -0.56 1.78 Q -0.4 0.9 -0.5 0 Z' }, { foto: 'dorado' }),
  'reconocimiento-atlantis': A({ poli: [[-0.25, 0], [0.25, 0], [0.62, 0.9], [0, 2.0], [-0.62, 0.9]] }, { extras: [{ tipo: 'panel', poli: [[-0.22, 0], [0.32, 0], [0.6, 0.72], [0.05, 0.92], [-0.48, 0.62]], z: -0.13, mat: 'color' }], base: { tipo: 'oscura' }, foto: 'amarillo', texto: [0.2, 0.22, 0.6, 0.5] }),
  'reconocimiento-aura': A({ ruta: 'M -0.45 0 L 0.45 0 Q 0.62 1.0 0.1 1.95 Q -0.45 1.35 -0.45 0 Z' }, { extras: [{ tipo: 'panel', ruta: 'M -0.52 0 L -0.12 0 Q -0.36 0.9 0.08 1.94 Q -0.68 1.3 -0.52 0 Z', z: -0.11, mat: 'color' }], foto: 'dorado', texto: [0.2, 0.2, 0.66, 0.66] }),
  'reconocimiento-casiopea': A({ ruta: 'M -0.5 0 L 0.5 0 Q 0.24 0.8 0.56 1.5 L -0.56 1.5 Q -0.24 0.8 -0.5 0 Z' }, {
    extras: [[-0.5, 1.74, 0.28], [0, 1.98, 0.34], [0.5, 1.74, 0.28], [-0.25, 1.46, 0.2], [0.25, 1.46, 0.2]].map(([x, y, r]) => est(x, y, r, 'plata', 0, 0.06)),
    base: { tipo: 'clara' }, foto: 'transparente', texto: [0.16, 0.36, 0.68, 0.6]
  }),
  'reconocimiento-cima': A({ ruta: 'M -0.45 0 L 0.58 0 L 0.14 2.0 Q -0.12 1.7 -0.45 1.5 Z' }, { foto: 'azul', texto: [0.06, 0.28, 0.66, 0.66] }),
  'reconocimiento-cumbre': A({ poli: [[-0.56, 0], [0.56, 0], [0.56, 0.72], [0.43, 1.0], [0.3, 1.78], [-0.05, 1.55], [-0.56, 1.22]] }, { foto: 'verde', texto: [0.1, 0.24, 0.78, 0.7] }),
  'reconocimiento-danza-de-olas': A({ ruta: 'M -0.45 0 L 0.45 0 C 0.35 0.6 0.56 1.1 0.48 1.52 Q 0.0 1.38 -0.45 1.56 C -0.38 1.0 -0.56 0.5 -0.45 0 Z' }, { foto: 'azul' }),
  'reconocimiento-diamond': A({ poli: [[-0.55, 0.32], [0.0, 0.0], [0.58, 0.24], [0.58, 1.38], [0.16, 1.98], [-0.5, 1.5]] }, {
    extras: [{ tipo: 'soporte', poli: [[-0.62, -0.02], [0.22, -0.02], [0.38, 0.26], [-0.02, 0.48], [-0.66, 0.34]], z: 0.06, mat: 'color' }],
    base: { tipo: 'ninguna' }, foto: 'rojo', texto: [0.16, 0.12, 0.7, 0.56]
  }),
  'reconocimiento-diana': A({ ruta: 'M -0.48 0 L 0.48 0 Q 0.66 0.9 0.15 1.86 Q -0.62 1.2 -0.48 0 Z' }, { extras: [{ tipo: 'panel', ruta: 'M -0.4 0 L 0.56 0 Q 0.74 0.9 0.23 1.9 Q -0.54 1.24 -0.4 0 Z', z: -0.13, mat: 'color' }], foto: 'azul', texto: [0.14, 0.26, 0.72, 0.64] }),
  'reconocimiento-evolution': A({ ruta: 'M -0.45 0 L 0.45 0 C 0.35 0.6 0.62 1.0 0.45 1.62 L -0.45 1.62 Z' }, { extras: [{ tipo: 'franja', poli: [[-0.45, 0], [-0.28, 0], [-0.28, 1.66], [-0.45, 1.66]], z: 0.1, mat: 'color' }], foto: 'azul', texto: [0.24, 0.14, 0.66, 0.74] }),
  'reconocimiento-fenix': A({ ruta: 'M -0.45 0 L 0.45 0 L 0.48 1.62 Q 0.58 1.8 0.68 1.95 Q 0.0 1.74 -0.45 1.8 Z' }, {
    extras: [
      { tipo: 'panel', ruta: 'M 0.3 0 L 0.52 0 L 0.64 1.6 Q 0.72 1.8 0.84 1.92 Q 0.56 1.85 0.38 1.75 Z', z: -0.12, mat: 'color' },
      { tipo: 'panel', ruta: 'M 0.36 0 L 0.58 0 L 0.76 1.5 Q 0.86 1.68 0.98 1.8 Q 0.66 1.74 0.46 1.66 Z', z: -0.22, mat: 'color' }
    ], foto: 'rojo'
  }),
  'reconocimiento-flama': A({ ruta: 'M -0.38 0 L 0.38 0 Q 0.18 0.9 0.42 2.0 Q -0.48 1.4 -0.38 0 Z' }, { foto: 'azul', texto: [0.08, 0.32, 0.7, 0.6] }),
  'reconocimiento-fogatta': A({ ruta: 'M -0.48 0 L 0.48 0 C 0.56 0.8 0.15 1.3 0.4 1.96 C -0.2 1.6 -0.62 1.1 -0.48 0 Z' }, { foto: 'dorado', texto: [0.12, 0.3, 0.7, 0.62] }),
  'reconocimiento-geminis': A({ ruta: 'M -0.55 0 L 0.55 0 L 0.55 1.2 Q 0.55 1.5 0.35 1.72 Q -0.1 1.42 -0.55 1.52 Z' }, { extras: [{ tipo: 'panel', ruta: 'M -0.62 0 L -0.4 0 L -0.4 1.5 Q 0.1 1.45 0.42 1.8 Q -0.1 1.62 -0.62 1.6 Z', z: -0.12, mat: 'color' }], foto: 'verde', texto: [0.14, 0.2, 0.72, 0.7] }),
  'reconocimiento-genesis': A({ ruta: 'M -0.45 0 L 0.5 0 L 0.5 1.6 L 0.62 2.02 Q 0.0 1.86 -0.4 1.56 Q -0.52 0.8 -0.45 0 Z' }, { base: { tipo: 'doble' }, foto: 'verde', texto: [0.12, 0.2, 0.72, 0.72] }),
  'reconocimiento-helix': A({ ruta: 'M -0.5 0 L 0.45 0 Q 0.08 0.6 0.25 2.1 Q -0.68 1.3 -0.5 0 Z' }, { extras: [{ tipo: 'acrilico', ruta: 'M 0.34 0.05 Q 0.2 1.0 0.5 2.0 Q 0.34 1.0 0.46 0.05 Z', z: -0.12 }], base: { tipo: 'escalonada' }, foto: 'azul', texto: [0.06, 0.26, 0.66, 0.66] }),
  'reconocimiento-himalaya': A({ poli: [[-0.42, 0], [0.42, 0], [0.5, 1.4], [0.32, 1.56], [-0.3, 1.62], [-0.42, 1.5]] }, {
    extras: [
      { tipo: 'panel', poli: [[-0.62, 0], [-0.3, 0], [-0.3, 1.72], [-0.48, 1.76]], z: -0.12, mat: 'color' },
      { tipo: 'panel', poli: [[0.3, 0], [0.64, 0], [0.64, 1.22], [0.42, 1.34]], z: -0.12, mat: 'color' }
    ], foto: 'azul'
  }),
  'reconocimiento-iceberg': A({ poli: [[-0.5, 0], [0.5, 0], [0.32, 1.75], [-0.45, 1.55]] }, { foto: 'rojo', texto: [0.08, 0.16, 0.74, 0.74] }),
  'reconocimiento-jade': A({ poli: [[-0.2, 0], [0.2, 0], [0.5, 0.75], [0, 1.8], [-0.5, 0.75]] }, { foto: 'azul', texto: [0.2, 0.3, 0.6, 0.5] }),
  'reconocimiento-legend': A({ ruta: 'M -0.5 0 L 0.45 0 Q 0.3 1.0 0.5 2.0 Q -0.2 1.62 -0.5 1.3 Z' }, { deco: 'barridos', base: { tipo: 'clara' }, foto: 'transparente', texto: [0.06, 0.3, 0.62, 0.64] }),
  'reconocimiento-marbella': A({ ruta: 'M -0.45 0 L 0.45 0 Q 0.3 1.0 0.48 1.92 Q 0.1 1.78 -0.08 1.42 Q -0.3 1.52 -0.45 1.45 Z' }, { base: { tipo: 'escalonada' }, foto: 'azul', texto: [0.08, 0.3, 0.74, 0.64] }),
  'reconocimiento-mistral': A({ poli: [[-0.45, 0], [0.45, 0], [0.45, 1.55], [-0.45, 1.5]] }, { deco: 'barridos', foto: 'dorado' }),
  'reconocimiento-mont-blanc': A({ poli: [[-0.5, 0], [0.5, 0], [0.56, 1.0], [0.2, 1.75], [-0.35, 1.7], [-0.56, 1.1]] }, { foto: 'verde' }),
  'reconocimiento-monterrey': A({ ruta: 'M -0.42 0 L 0.42 0 L 0.52 1.66 Q 0.0 1.45 -0.52 1.62 Z' }, { foto: 'azul', texto: [0.14, 0.18, 0.72, 0.74] }),
  'reconocimiento-obelisco': A({ poli: [[-0.38, 0], [0.38, 0], [0.45, 1.6], [0.2, 2.12], [-0.25, 2.15], [-0.45, 1.6]] }, { foto: 'azul', texto: [0.14, 0.16, 0.72, 0.74] }),
  'reconocimiento-orion': A({ ruta: 'M -0.3 0 L 0.32 0 Q 0.25 0.8 0.42 1.5 L -0.25 1.6 Z' }, {
    extras: [est(-0.3, 1.86, 0.46, 'color', 0.1, 0.04), est(0.12, 1.76, 0.3, 'color2', -0.2, 0.08), est(0.38, 1.98, 0.28, 'color2', 0.3, 0.02)],
    base: { tipo: 'escalonada' }, foto: 'azul', texto: [0.14, 0.38, 0.72, 0.56]
  }),
  'reconocimiento-oxford': A({ ruta: 'M -0.42 0 L 0.5 0 L 0.5 1.25 Q 0.2 1.3 0.05 1.7 L -0.42 1.76 Z' }, { extras: [{ tipo: 'franja', poli: [[-0.42, 0], [-0.26, 0], [-0.26, 1.8], [-0.42, 1.8]], z: 0.1, mat: 'color' }], base: { tipo: 'oscura' }, foto: 'rojo', texto: [0.22, 0.2, 0.72, 0.7] }),
  'reconocimiento-pisa': A({ ruta: 'M -0.4 0 L 0.4 0 L 0.42 1.35 L 0.26 1.5 Q 0.02 1.25 -0.2 1.4 L -0.4 1.38 Z' }, { foto: 'dorado', texto: [0.12, 0.2, 0.74, 0.7] }),
  'reconocimiento-quattro': A({ poli: [[0, 0.02], [0.66, 0.76], [0, 1.5], [-0.66, 0.76]] }, { foto: 'rojo', texto: [0.26, 0.22, 0.48, 0.56] }),
  'reconocimiento-radiante': A({ octagono: [0, 1.0, 0.98] }, { foto: 'dorado', texto: [0.16, 0.14, 0.68, 0.72] }),
  'reconocimiento-saturno': A({ circulo: [0, 1.0, 0.82] }, { saturno: true, base: { tipo: 'clara' }, foto: 'transparente', texto: [0.16, 0.16, 0.68, 0.68] }),
  'reconocimiento-selene': A({ circulo: [0, 0.95, 0.9] }, { deco: 'anillo', foto: 'dorado', texto: [0.2, 0.18, 0.6, 0.64] }),
  'reconocimiento-siria': A({ poli: [[-0.38, 0], [0.38, 0], [0.38, 1.4], [-0.38, 1.55]] }, { extras: [est(0.12, 1.62, 0.5, 'acrilico', 0.3)], foto: 'verde', texto: [0.12, 0.42, 0.62, 0.54] }),
  'reconocimiento-stella': A({ poli: [[-0.38, 0], [0.38, 0], [0.22, 1.35], [-0.26, 1.4]] }, { extras: [est(0, 1.62, 0.48)], foto: 'azul', texto: [0.14, 0.42, 0.72, 0.54] }),
  'reconocimiento-summa': A({ ruta: 'M -0.45 0 L 0.56 0 L 0.56 1.15 Q 0.25 1.75 -0.5 2.0 Z' }, { foto: 'azul', texto: [0.06, 0.26, 0.7, 0.68] }),
  'reconocimiento-triada': A({ ruta: 'M -0.42 0 L 0.42 0 L 0.46 1.62 L 0.25 1.78 L -0.25 1.78 L -0.46 1.62 Z' }, {
    extras: [-0.34, -0.17, 0.17, 0.34].map((rot, i) => ({ tipo: 'panel', poli: [[-0.22, 0], [0.22, 0], [0.3, 1.7], [-0.3, 1.7]], z: -0.12 - Math.abs(rot) * 0.2, rot, mat: 'fijo', hex: ['#e7b928', '#1d7a4a', '#1d7a4a', '#e7b928'][i] })),
    foto: 'azul'
  }),
  'reconocimiento-velara': A({ ruta: 'M -0.32 0 L 0.32 0 Q 0.1 1.0 0.26 1.96 Q -0.52 1.2 -0.32 0 Z' }, { foto: 'azul', texto: [0.1, 0.36, 0.62, 0.56] }),
  'reconocimiento-vesuvio': A({ poli: [[-0.5, 0], [0.5, 0], [0.55, 0.9], [0.15, 1.55], [-0.2, 1.6], [-0.55, 1.1]] }, { foto: 'rojo' }),
  'reconocimiento-victory': A({ ruta: 'M -0.42 0 L 0.42 0 L 0.5 1.85 Q 0.0 2.06 -0.5 1.9 Z' }, { foto: 'azul', texto: [0.14, 0.12, 0.72, 0.76] }),

  /* ---------- Copas ---------- */
  'copa-310': { tipo: 'copa', cuenco: 'ancho', tallo: 'alas', acento: 'plata', foto: 'dorado' },
  'copa-amc-313-a': { tipo: 'copa', cuenco: 'ancho', tallo: 'torcido', acento: 'plata', foto: 'dorado' },
  'copa-c-124': { tipo: 'copa', cuenco: 'trofeo', tallo: 'simple', asas: 'altas', tapa: true, figura: 'tenis', base: 'escalonada', foto: 'dorado' },
  'copa-c-125': { tipo: 'copa', cuenco: 'ancho', tallo: 'medallon', acento: 'negro', foto: 'dorado' },
  'copa-c-202': { tipo: 'copa', cuenco: 'medio', tallo: 'v', acento: 'negro', foto: 'dorado' },
  'copa-c-2214': { tipo: 'copa', cuenco: 'trofeo', tallo: 'simple', asas: 'curvas', tapa: true, figura: 'victoria', escalaCuenco: 0.8, foto: 'dorado' },
  'copa-c-2710': { tipo: 'copa', cuenco: 'trofeo', tallo: 'simple', asas: 'largas', tapa: true, figura: 'medallon', foto: 'dorado' },
  'copa-c-77': { tipo: 'copa', cuenco: 'trofeo', tallo: 'simple', asas: 'altas', tapa: true, figura: 'pesas', base: 'escalonada', foto: 'dorado' },
  'copa-dtc-50-a': { tipo: 'copa', cuenco: 'grande', tallo: 'simple', asas: 'largas', foto: 'plateado' },

  /* ---------- Trofeos de columnas ---------- */
  'trofeos-columna-ancha': { tipo: 'columnas', n: 1, ancha: true, foto: 'rojo', figura: 'moto', copa: true, mini: 2 },
  'trofeos-de-1-columna': { tipo: 'columnas', n: 1, foto: 'gris', figura: 'boliche', copa: false, mini: 1 },
  'trofeos-de-2-columnas': { tipo: 'columnas', n: 2, foto: 'azul', figura: 'futbol', copa: true, mini: 3 },
  'trofeos-de-3-columnas': { tipo: 'columnas', n: 3, foto: 'verde', figura: 'victoria', copa: true, mini: 3 },
  'trofeos-de-4-columnas': { tipo: 'columnas', n: 4, foto: 'rojo', figura: 'futbol', copa: true, mini: 5 },

  /* ---------- Medallas ---------- */
  'medallas-de-acrilico': { tipo: 'medalla', material: 'acrilico', cinta: ['#1e4fbf'] },
  'medallas-de-madera': { tipo: 'medalla', material: 'madera', cinta: ['#f0b323'] },
  'medallas-de-metal': { tipo: 'medalla', material: 'metal', cinta: ['#1e4fbf', '#f2f2f2', '#b3202c'], foto: 'dorado' },

  /* ---------- Placas ---------- */
  // madera maciza calcada de la foto del taller (acrilico-frontal con material 'madera')
  'mapa-rd': A({ poli: [[-0.9, 0], [0.9, 0], [0.9, 1.1], [-0.9, 1.1]] }, { foto: 'transparente' }),
  /* ---------- Piezas leídas en las fotos de taller (oct 2026): calco en calcos-rect.js, textos en textos-acrilico.js ---------- */
  'reconocimiento-pico-duarte': A({ poli: [[-0.62, 0], [0.62, 0], [0.18, 1.8], [-0.12, 1.36], [-0.3, 1.5]] }, { foto: 'transparente' }),
  'reconocimiento-andes': A({ poli: [[-0.5, 0], [0.5, 0], [0.18, 1.9], [-0.18, 1.9]] }, { foto: 'verde' }),
  'reconocimiento-saturno-doble': A({ circulo: [0, 1.0, 0.82] }, { saturno: true, base: { tipo: 'clara' }, foto: 'transparente', texto: [0.16, 0.16, 0.68, 0.68] }),
  'reconocimiento-fenix-ole': A({ ruta: 'M -0.45 0 L 0.45 0 L 0.48 1.62 Q 0.58 1.8 0.68 1.95 Q 0.0 1.74 -0.45 1.8 Z' }, {
    extras: [
      { tipo: 'panel', ruta: 'M 0.3 0 L 0.52 0 L 0.64 1.6 Q 0.72 1.8 0.84 1.92 Q 0.56 1.85 0.38 1.75 Z', z: -0.12, mat: 'color' },
      { tipo: 'panel', ruta: 'M 0.36 0 L 0.58 0 L 0.76 1.5 Q 0.86 1.68 0.98 1.8 Q 0.66 1.74 0.46 1.66 Z', z: -0.22, mat: 'color' }
    ], foto: 'rojo'
  }),
  'reconocimiento-rombo': A({ poli: [[0, 0], [0.7, 0.7], [0, 1.4], [-0.7, 0.7]] }, { foto: 'transparente' }),
  'reconocimiento-avion': A({ poli: [[-0.4, 0], [0.4, 0], [0.48, 1.2], [-0.48, 1.2]] }, { foto: 'transparente' }),
  'reconocimiento-microfono': A({ poli: [[-0.6, 0], [0.6, 0], [0.6, 1.5], [-0.6, 1.5]] }, { foto: 'rojo' }),
  'trofeo-ficha-poker': A({ circulo: [0, 1.4, 0.6] }, { foto: 'transparente' }),
  'trofeo-bandera-meta': A({ poli: [[-0.6, 0], [0.6, 0], [0.7, 1.2], [-0.6, 1.4]] }, { foto: 'transparente' }),
  'placa-alejandria': { tipo: 'placa', tablero: { forma: 'arco', madera: 'cerezo' }, lamina: { marmol: '#0e2a20', borde: 'oro' }, adorno: 'marco-oro', foto: 'verde' },
  'placa-cartagena': { tipo: 'placa', tablero: { forma: 'rect', madera: 'cerezo' }, lamina: { marmol: '#0e2a20', borde: 'oro', arriba: 0.08 }, adorno: 'lineas', foto: 'verde' },
  'placa-clasica': { tipo: 'placa', tablero: { forma: 'rect', madera: 'miel' }, lamina: { color: '#4a0f1a', borde: 'oro' }, foto: 'rojo' },
  'placa-dominicana': { tipo: 'placa', tablero: { forma: 'rect', madera: 'miel', horizontal: true }, lamina: { forma: 'mapa', metal: 'dorado' } },
  'placa-en-acrilico-dominicana': { tipo: 'placa', tablero: { forma: 'rect', madera: 'miel', horizontal: true }, acrilico: { forma: 'mapa' }, foto: 'dorado' },
  'placa-esparta': { tipo: 'placa', tablero: { forma: 'rect', madera: 'nogal' }, lamina: { color: '#0c0c0e', borde: 'oro', escala: 0.7 }, adorno: 'pergamino-oro', foto: 'negro' },
  'placa-florencia': { tipo: 'placa', tablero: { forma: 'muesca', madera: 'miel' }, lamina: { color: '#0c0c0e', borde: 'marmol' }, foto: 'negro' },
  'placa-imperial': { tipo: 'placa', tablero: { forma: 'rect', madera: 'cerezo' }, lamina: { color: '#0c0c0e', escala: 0.72 }, adorno: 'columnas', foto: 'negro' },
  'placa-luxury-onix': { tipo: 'placa', tablero: { forma: 'rect', madera: 'piano' }, lamina: { color: '#0c0c0e', borde: 'plata' }, acrilico: { forma: 'rect' } },
  'placa-luxury-opalo': { tipo: 'placa', tablero: { forma: 'rect', madera: 'cerezo' }, acrilico: { forma: 'arco' } },
  'placa-luxury-pergamino': { tipo: 'placa', tablero: { forma: 'rect', madera: 'piano' }, acrilico: { forma: 'pergamino' } },
  'placa-luxury-perla-negra': { tipo: 'placa', tablero: { forma: 'rect', madera: 'piano' }, lamina: { color: '#16181d' }, acrilico: { forma: 'rect' } },
  'placa-monaco': { tipo: 'placa', tablero: { forma: 'ovalo', madera: 'cerezo' }, lamina: { color: '#0c0c0e', borde: 'oro', forma: 'ovalo' }, foto: 'negro' },
  'placa-nogal': { tipo: 'placa', tablero: { forma: 'rect', madera: 'nogal' }, lamina: { color: '#14307a', borde: 'oro' }, foto: 'azul' },
  'placa-petra': { tipo: 'placa', tablero: { forma: 'rect', madera: 'cerezo', filete: true }, lamina: { color: '#0c0c0e', borde: 'oro' }, foto: 'negro' },
  'placa-roma': { tipo: 'placa', tablero: { forma: 'muesca', madera: 'cerezo' }, lamina: { metal: 'plateado', escala: 0.66 }, adorno: 'pergamino-plata', foto: 'rojo' },

  /* ---------- Placas enmarcadas ---------- */
  'placa-enmarcada-alejandria': { tipo: 'marco', marco: 'oro', fondo: '#121a3a', chapa: 'oro', adorno: 'marco-oro' },
  'placa-enmarcada-celeste-en-dorada': { tipo: 'marco', marco: 'oro', fondo: '#f3efe6', chapa: 'oro' },
  'placa-enmarcada-celeste-en-plateada': { tipo: 'marco', marco: 'plata', fondo: '#f3efe6', chapa: 'plata' },
  'placa-enmarcada-da-vinci-en-dorado': { tipo: 'marco', marco: 'oro', fondo: '#8c1420', chapa: 'oro', foto: 'rojo' },
  'placa-enmarcada-da-vinci-en-plateado': { tipo: 'marco', marco: 'plata', fondo: '#121a3a', chapa: 'oro', foto: 'azul' },
  'placa-enmarcada-petra': { tipo: 'marco', marco: 'plata', fondo: '#4a0f1a', chapa: 'plata', chapaEscala: 0.5 },
  'placa-enmarcada-roma': { tipo: 'marco', marco: 'bronce', fondo: '#0f3a22', chapa: 'plata', adorno: 'pergamino-plata', chapaEscala: 0.62 },

  /* ---------- Sellos ---------- */
  'sellos-fecheros': { tipo: 'sello', estilo: 'fechero' },
  'sellos-numeradores': { tipo: 'sello', estilo: 'numerador' },
  'sellos-pretintados': { tipo: 'sello', estilo: 'pretintado' },

  /* ---------- Señales y letreros ---------- */
  'seguridad-vial': { tipo: 'senal', estilo: 'vial' },
  'seguridad-industrial': { tipo: 'senal', estilo: 'industrial' },
  'letreros-de-interiores': { tipo: 'letrero' },
  'lapidas-varias': { tipo: 'lapida' },

  /* ---------- Artículos promocionales ---------- */
  'articulos-personalizados': { tipo: 'copas-champan' },
  'articulos-promocionales': { tipo: 'taza' },
  'libretas-ecologicas': { tipo: 'libreta' }
};
