// Calcos de copas, trofeos de columnas y placas sobre su foto (cuadrícula de 0 a 80 a lo ancho; y hacia abajo).
// El volumen se arma por zonas y la piel es la foto real proyectada:
//   torno:   cuerpo de revolución; el radio de cada fila se mide en la silueta de la foto
//   caja:    bloque (bases, repisas, columnas cuadradas) con profundidad prof
//   columna: cilindro en eje x, de radio r, desplazado en z
//   recorte: todo lo que la foto muestra fuera de las zonas anteriores (asas, figuras, alas)
//            se recorta de la silueta y se extruye con el grosor de su zona
// marco: [x0, y0, x1, y1] caja total; aspecto: alto/ancho de la foto si no es cuadrada.

export const CALCOS_TROFEOS = {
  'copa-310': {
    marco: [18, 0.5, 63, 79.5], foto: 'dorado', grosor: 1.6,
    torno: [{ eje: 40, y0: 0.8, y1: 67, rmax: 15.2 }],
    cajas: [{ r: [30.5, 66.9, 50.3, 79.2], prof: 18 }]
  },
  'copa-amc-313-a': {
    marco: [21, 1.5, 58, 78], foto: 'dorado', grosor: 2.2,
    torno: [{ eje: 39.5, y0: 1.8, y1: 28.5 }, { eje: 39.5, y0: 28.5, y1: 56, rmax: 2.4 }, { eje: 39.5, y0: 56, y1: 63 }],
    cajas: [{ r: [28.2, 62.9, 53.2, 77.6], prof: 22 }],
    discos: [{ cx: 40.2, cy: 40, r: 5.8, prof: 2.4, metal: 'plata' }]
  },
  'copa-c-124': {
    marco: [27, 2.5, 52, 79.5], foto: 'dorado', grosor: 1.8, grosorFigura: 2.6,
    torno: [{ eje: 40, y0: 24.5, y1: 64.4, rmax: 9 }],
    cajas: [{ r: [30.2, 64.4, 49, 72.4], prof: 16 }, { r: [28, 72.4, 50.7, 79], prof: 19 }]
  },
  'copa-c-125': {
    marco: [22.5, 1.5, 58.5, 77.5], foto: 'dorado', grosor: 2,
    torno: [{ eje: 40.5, y0: 1.8, y1: 27 }, { eje: 40.5, y0: 27, y1: 61, rmax: 4.8 }, { eje: 40.5, y0: 61, y1: 66.7 }],
    cajas: [{ r: [30.7, 66.7, 50, 77.2], prof: 17 }],
    discos: [{ cx: 40.3, cy: 48.5, r: 6.6, prof: 2.6, metal: 'oro' }]
  },
  'copa-c-202': {
    marco: [26, 2, 53, 79], foto: 'dorado', grosor: 3.2,
    torno: [{ eje: 39.8, y0: 2.2, y1: 20.5 }, { eje: 39.8, y0: 56, y1: 59.4 }],
    cajas: [{ r: [30.3, 59.4, 47.8, 72.4], prof: 15 }, { r: [28.5, 72.4, 49.7, 78.6], prof: 18 }]
  },
  'copa-c-2214': {
    marco: [29, 1.5, 50.5, 78.5], foto: 'dorado', grosor: 1.6, grosorFigura: 2.4,
    torno: [{ eje: 39.8, y0: 30.9, y1: 63.9, rmax: 7.8 }],
    cajas: [{ r: [31.8, 63.9, 46.2, 74.4], prof: 12 }, { r: [30.5, 74.4, 47.8, 77.9], prof: 14 }],
    // asas de voluta: salen del borde, rizan arriba y bajan a soldarse en el vientre de la copa
    asas: [{ r: 0.42, p: [[46.9, 35.4], [49, 34.4], [50.6, 34.5], [51.3, 36.2], [50.9, 38.6], [49.8, 41.3], [49.4, 43.4], [48.4, 45.5], [46.9, 47.6], [45, 49.6]], bolas: [[51.2, 35.2, 0.75]] }]
  },
  'copa-c-2710': {
    marco: [27.5, 2, 51.5, 78.8], foto: 'dorado', grosor: 1.6, grosorFigura: 2.4,
    // las asas tocan el cuerpo y confunden la medición: perfil de jarrón calcado a mano
    torno: [{ eje: 39.8, y0: 24.4, y1: 62.4, perfil: [[24.4, 1], [25.6, 3.2], [26.6, 6.8], [28, 8], [29.5, 7.7], [33, 7], [37, 6.2], [41, 5.2], [45, 4.1], [49, 3], [53, 2], [55.5, 1.5], [57.5, 1.4], [59.5, 2.4], [61, 3.8], [62.4, 4.6]] }],
    cajas: [{ r: [30.5, 62.4, 48, 72.4], prof: 15 }, { r: [28.5, 72.4, 50.2, 78.4], prof: 18 }],
    // asas en lazo abierto: del borde bajo la tapa hasta el pie, rematadas en bola soldada al cuerpo
    asas: [{ r: 0.5, p: [[47.2, 28.4], [49.5, 27.6], [51.4, 28.6], [52, 31.5], [51.4, 36.5], [49.8, 42.5], [47.8, 48], [45.6, 51.6], [42.6, 53]], bolas: [[45.3, 52.2, 1]] }]
  },
  'copa-c-77': {
    marco: [24, 3, 55.5, 77.5], foto: 'dorado', grosor: 1.6, grosorFigura: 2.6,
    torno: [{ eje: 39.6, y0: 20.9, y1: 60.4, rmax: 9.8 }],
    cajas: [{ r: [33.6, 60.4, 45, 66], prof: 10 }, { r: [30.6, 66, 48, 74], prof: 15 }, { r: [28.5, 74, 49.5, 77], prof: 18 }]
  },
  'copa-dtc-50-a': {
    marco: [16.5, 1, 62.5, 77.5], foto: 'plateado', grosor: 1.8, umbral: 0.025,
    // la plata con brillos y la marca de agua confunden la medición automática: perfil calcado a mano
    torno: [{ eje: 38.5, y0: 6.2, y1: 64, perfil: [[6.2, 15.2], [8, 14.8], [12, 14.2], [20, 13], [28, 11.9], [33, 10.6], [35.5, 9], [37, 8.4], [39.5, 8.2], [41, 6.6], [43, 4], [45, 3], [47, 4.2], [49, 4.6], [51, 3.2], [53, 3.6], [55, 5.6], [58, 7.4], [61, 7.9], [64, 7.6]] }],
    cajas: [{ r: [28, 64, 53.2, 73], prof: 21 }, { r: [26.8, 73, 53.2, 77], prof: 23 }],
    // asas largas de plata: nacen bajo el borde, suben a la voluta y bajan a soldarse en el cuerpo
    asas: [{ r: 0.6, p: [[52.6, 8.4], [54.8, 6.4], [57, 3.6], [58.6, 2], [60.3, 2.4], [60.6, 4.4], [59.9, 7.5], [58.8, 11.5], [57, 15.8], [54.6, 19.6], [52.3, 22.3], [50.6, 23.6]], bolas: [[59.6, 3.1, 0.95]] }]
  },

  /* ---------- Trofeos de columnas (fotos en tres cuartos) ---------- */
  'trofeos-columna-ancha': {
    marco: [27, 2.5, 53, 75], foto: 'rojo', grosor: 1.6, grosorFigura: 2.8,
    torno: [{ eje: 39.7, y0: 16.9, y1: 30.9 }, { eje: 39.7, y0: 64.5, y1: 66.4 }],
    cajas: [{ r: [27.8, 66.4, 52.2, 74.2], prof: 11 }, { r: [35.2, 33, 44.3, 64.5], prof: 9, tinte: true }, { r: [34.2, 30.9, 45.2, 33], prof: 10 }]
  },
  'trofeos-de-1-columna': {
    marco: [28, 8, 53, 67.5], foto: 'gris', grosor: 1.6, grosorFigura: 2.6,
    torno: [{ eje: 36.8, y0: 20.9, y1: 24 }, { eje: 36.8, y0: 52.4, y1: 56.4 }],
    columnas: [{ eje: 36.8, r: 3.8, y0: 24, y1: 52.4, tinte: true }],
    cajas: [{ r: [28, 56.4, 52.7, 67.2], prof: 13 }]
  },
  'trofeos-de-2-columnas': {
    marco: [25.5, 2, 54, 75.5], foto: 'azul', grosor: 1.4, grosorFigura: 2.6,
    torno: [{ eje: 40.5, y0: 15.4, y1: 33.2 }],
    columnas: [{ eje: 32, r: 2.5, y0: 36.8, y1: 64.1, tinte: true }, { eje: 47.5, r: 2.5, y0: 36.8, y1: 64.1, tinte: true }],
    cajas: [{ r: [26.8, 33.2, 53, 36.8], prof: 9 }, { r: [26.8, 64.1, 52.2, 68], prof: 9 }, { r: [25.7, 69.6, 53.7, 74.9], prof: 11 }]
  },
  'trofeos-de-3-columnas': {
    marco: [26, 1, 55, 77], foto: 'verde', grosor: 1.4, grosorFigura: 2.4,
    torno: [{ eje: 40, y0: 19.4, y1: 35.4 }],
    columnas: [{ eje: 31, r: 2.2, y0: 39.4, y1: 70, z: 2.5, tinte: true }, { eje: 38.2, r: 2.2, y0: 39.4, y1: 70, z: -4, tinte: true }, { eje: 49.2, r: 2.2, y0: 39.4, y1: 70, z: 2.5, tinte: true }],
    cajas: [{ r: [26.5, 35.4, 54.5, 39.4], prof: 13 }, { r: [26.8, 69.4, 54.2, 76.4], prof: 15 }]
  },
  'trofeos-de-4-columnas': {
    marco: [26, 2.5, 57, 78], foto: 'rojo', grosor: 1.4, grosorFigura: 2.6,
    torno: [{ eje: 40.5, y0: 14, y1: 30.4 }],
    columnas: [
      { eje: 31.5, r: 2.1, y0: 35.4, y1: 66, z: -3.5, tinte: true }, { eje: 44.2, r: 2.1, y0: 35.4, y1: 66, z: -3.5, tinte: true },
      { eje: 36.5, r: 2.1, y0: 35.4, y1: 69, z: 3.5, tinte: true }, { eje: 49.8, r: 2.1, y0: 35.4, y1: 69, z: 3.5, tinte: true }
    ],
    cajas: [{ r: [27.3, 30.4, 54.8, 35.4], prof: 13 }, { r: [26.5, 65.4, 56.5, 77.4], prof: 16 }]
  }
};

/* ---------- Placas ----------
   tabla: 'auto' (silueta de la foto) o [x0,y0,x1,y1]; prof y bisel en cuadrícula.
   capas: piezas en relieve sobre la tabla; r = rectángulo, p = polígono, hueco = rectángulo vaciado.
          z0 = altura donde empieza, h = grosor. tinte: la capa cambia con el color elegido.
   tornillos: separadores metálicos de los paneles de acrílico. */
export const CALCOS_PLACAS = {
  'placa-alejandria': { tabla: 'auto', prof: 4.5, bisel: 0.9, foto: 'verde', capas: [{ r: [15, 9.5, 65.3, 73.5], hueco: [20.3, 15, 59.5, 67], h: 0.9 }, { r: [20.3, 15, 59.5, 67], h: 0.35, tinte: true }] },
  'placa-cartagena': { tabla: 'auto', prof: 4.5, bisel: 0.6, foto: 'verde', capas: [{ r: [18.5, 8.4, 63.5, 65.9], h: 0.35, tinte: true }] },
  'placa-clasica': { tabla: 'auto', prof: 4.2, bisel: 1.4, foto: 'rojo', capas: [{ r: [17.5, 11.4, 62.5, 69], h: 0.3, tinte: true }] },
  'placa-dominicana': { tabla: [0, 0, 80, 60.2], aspecto: 701 / 932, prof: 3.8, bisel: 0.6, capas: [] },
  'placa-en-acrilico-dominicana': { tabla: [0, 0, 80, 60.2], aspecto: 701 / 932, prof: 3.8, bisel: 0.6, foto: 'dorado', capas: [], tornillos: [[15.9, 13.2], [68.2, 30.9], [15.9, 45.5]], alturaTornillo: 1.6 },
  'placa-enmarcada-alejandria': {
    tabla: [0, 0, 80, 88.1], aspecto: 1600 / 1453, prof: 1, bisel: 0.3,
    capas: [{ r: [0, 0, 80, 88.1], hueco: [9.5, 9.85, 70, 78.1], h: 3.4 }, { r: [21.5, 24, 58, 67], h: 0.8 }, { r: [26, 26.5, 54, 62], z0: 0.8, h: 0.25 }]
  },
  'placa-enmarcada-celeste-en-dorada': { tabla: 'auto', prof: 1, bisel: 0.3, capas: [{ r: [8.7, 3.2, 70.5, 77.8], hueco: [16, 10.4, 63.3, 70.2], h: 3.6 }, { r: [25, 19.6, 54.7, 61.2], h: 0.35 }] },
  'placa-enmarcada-celeste-en-plateada': { tabla: 'auto', prof: 1, bisel: 0.3, capas: [{ r: [9.4, 3.6, 69, 77.4], hueco: [15.8, 10.4, 63, 70.2], h: 3.6 }, { r: [24, 18.9, 54.5, 61.9], h: 0.6 }] },
  'placa-enmarcada-da-vinci-en-dorado': { tabla: 'auto', prof: 1, bisel: 0.3, foto: 'rojo', capas: [{ r: [9.8, 4.9, 68.5, 75.9], hueco: [16.5, 11.2, 62, 68.6], h: 3.4 }, { r: [16.5, 11.2, 62, 68.6], h: 0.15, tinte: true }, { r: [24.2, 20.4, 53.2, 60.9], z0: 0.15, h: 0.3 }] },
  'placa-enmarcada-da-vinci-en-plateado': { tabla: 'auto', prof: 1, bisel: 0.3, foto: 'azul', capas: [{ r: [9.3, 2.2, 69.2, 74.4], hueco: [15, 7.6, 63.5, 68.4], h: 3.4 }, { r: [15, 7.6, 63.5, 68.4], h: 0.15, tinte: true }, { r: [24.7, 17.4, 53.8, 58.6], z0: 0.15, h: 0.3 }] },
  'placa-enmarcada-petra': { tabla: 'auto', prof: 1, bisel: 0.3, capas: [{ r: [11.5, 7.4, 68.5, 69.4], hueco: [17.8, 12.9, 62, 62.9], h: 3.2 }, { r: [27.5, 22.4, 52.5, 52.4], h: 0.6 }, { r: [30.3, 25, 50, 50], z0: 0.6, h: 0.2 }] },
  'placa-enmarcada-roma': {
    tabla: 'auto', prof: 1, bisel: 0.3,
    capas: [{ r: [12.3, 9.1, 67.7, 70.9], hueco: [20, 16.9, 59.8, 62.9], h: 3.4 },
      { p: [[27.5, 22], [34, 20], [48, 21], [52, 23], [51, 30], [53.5, 40], [51.5, 52], [50, 57], [44, 58.5], [33, 59.5], [29, 56], [30, 45], [27.5, 35], [29, 28]], curva: true, h: 0.7 },
      { r: [31.8, 28, 47.3, 49.2], z0: 0.7, h: 0.25 }]
  },
  'placa-esparta': {
    tabla: 'auto', prof: 4.5, bisel: 0.9, foto: 'negro',
    capas: [{ p: [[24, 19], [31, 15], [40, 12.5], [49, 13], [57, 16.5], [58.5, 21], [55, 23.5], [56, 34], [61.5, 40], [58.5, 49], [56.5, 56.5], [59.5, 59], [56, 62.5], [46, 66], [38, 68.5], [30, 67.5], [26, 64], [27, 58], [21, 49], [19.5, 40], [22.5, 32], [23.5, 26]], curva: true, h: 0.8 },
      { r: [28, 22.9, 52.8, 55.4], z0: 0.8, h: 0.2, tinte: true }]
  },
  'placa-florencia': { tabla: 'auto', prof: 4.5, bisel: 1, foto: 'negro', capas: [{ r: [13.5, 10.9, 66.5, 72.4], h: 0.3 }, { r: [17, 14.4, 63, 68.4], z0: 0.3, h: 0.1, tinte: true }] },
  'placa-imperial': {
    tabla: 'auto', prof: 4.5, bisel: 0.6, foto: 'negro',
    capas: [{ r: [17.5, 9.9, 63.5, 67.4], hueco: [24, 15.5, 58.5, 60.5], h: 1.1 }, { r: [24, 15.5, 58.5, 60.5], h: 0.4, tinte: true }],
    cilindros: [{ x: 20.4, y0: 14, y1: 63, r: 1.9, z0: 1.1 }, { x: 60.8, y0: 14, y1: 63, r: 1.9, z0: 1.1 }]
  },
  'placa-luxury-onix': { tabla: 'auto', prof: 4.8, bisel: 1.6, capas: [{ r: [16, 9.2, 62.5, 74.9], z0: 2.2, h: 0.55 }], tornillos: [[21.3, 14.9], [57, 14.9], [21.3, 69.9], [57, 69.9]], alturaTornillo: 2.2 },
  'placa-luxury-opalo': {
    tabla: 'auto', prof: 4.8, bisel: 1.2,
    capas: [{ p: [[19.2, 16], [30, 15.5], [33, 13], [40, 11], [48, 13], [51, 15.5], [62.7, 16], [62.7, 66], [51, 66.5], [48, 69.5], [40, 71.2], [33, 69.5], [30, 66.5], [19.2, 66]], h: 0.55, z0: 2.2 }],
    tornillos: [[22.3, 19.6], [57.8, 19.6], [22.3, 63], [57.8, 63]], alturaTornillo: 2.2
  },
  'placa-luxury-pergamino': { tabla: 'auto', prof: 4.8, bisel: 1.6, capas: [{ r: [15, 9, 63.5, 71.5], z0: 2.2, h: 0.55 }], tornillos: [[22.8, 21.9], [56.7, 21.9], [22.8, 65.4], [56.7, 65.4]], alturaTornillo: 2.2 },
  'placa-luxury-perla-negra': { tabla: 'auto', prof: 4.8, bisel: 1.6, capas: [{ r: [15.5, 11.6, 63.2, 71.6], z0: 2.2, h: 0.55 }], tornillos: [[20.8, 17.1], [57.5, 17.1], [20.8, 66.9], [57.5, 66.9]], alturaTornillo: 2.2 },
  'placa-monaco': { tabla: 'auto', prof: 4.5, bisel: 1, foto: 'negro', capas: [{ p: [[18.5, 66.9], [18.5, 20], [22, 16.5], [30, 13.5], [40, 12.4], [50, 13.5], [58, 16.5], [61.5, 20], [61.5, 66.9]], curva: false, h: 0.3, tinte: true }] },
  'placa-nogal': { tabla: 'auto', prof: 4.2, bisel: 1.6, foto: 'azul', capas: [{ r: [19, 10.9, 59.2, 69.2], h: 0.3, tinte: true }] },
  'placa-petra': { tabla: 'auto', prof: 4.5, bisel: 1, foto: 'negro', capas: [{ r: [16, 8.4, 65.5, 72.4], hueco: [19, 11.4, 62, 68.9], h: 0.9 }, { r: [19, 11.4, 62, 68.9], h: 0.45, tinte: true }] },
  'placa-roma': {
    tabla: 'auto', prof: 4.5, bisel: 1, foto: 'rojo',
    capas: [{ p: [[19.5, 15], [30, 11.5], [41, 9.5], [52, 10], [58.5, 12.5], [59, 19], [55, 22], [56, 30], [63.5, 33], [62, 41], [60, 48], [61, 57], [55, 64], [42, 66], [30, 67], [25, 62], [22, 52], [16, 46], [16.5, 39], [17, 33], [21, 26]], curva: true, h: 0.8 },
      { r: [26, 17.4, 54, 54.9], z0: 0.8, h: 0.2 }]
  },
  'mapa-rd': { recorte: true, aspecto: 958 / 1231, prof: 2.6 }
};
