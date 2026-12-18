// Correcciones de biseles por modelo (revisión de reconocimientos en acrílico, diciembre 2026).
// Se aplican después de mezclar calcos-rect.js, calcos-cdr.js y biseles-fichas.js, solo en el slug indicado.
// La huella frontal (contorno y línea de bisel) no cambia: solo la sección del canto.
//
//  angulo     sección del bisel respecto del frente, en grados (objetivo 42–45°, propuesta 43.5°)
//  soloFrente talla solo por delante (el dorso queda plano); si falta, se usa el del calco del taller
//  anguloMin  ángulo mínimo nominal antes de pasar a tramo compuesto (por defecto 44: deja margen para que la
//             sección normal al canto, algo más ancha que la distancia mínima, no baje de 42)
//  reserva    fracción del espesor que queda sin tallar (por defecto 0.01: margen numérico; ninguna ficha fija un remanente)
//  compuesto  false para no resolver con corte exterior + transición los tramos donde no cabe el plano único
//  pareado    la cara plana es el contorno desplazado vértice a vértice: cada tramo se cose a su arista paralela
//  sanear     quita del contorno los tramos que retroceden sobre su propia línea (láminas sin área)
//  (Himalaya queda PENDIENTE: sus retornos estrechos E5–E8 / E11–E12 deforman la línea de bisel; la ficha pide
//   repartir antes el contorno con las dos zonas azules)
//  franjas    { ancho } aletas de color integradas como regiones de la misma pieza
//  originales [{A,B}] tramos del canto que conservan la talla original (pendientes de aprobación)
//  remates    microfacetas planas de esquina: A y B sobre el canto, C vértice de la cara plana (retícula del calco)
//  gema       { angulo, esquinas } para la talla de gema (gemaGeometria)
// R4 (biseles-r4.js) sustituye estos ajustes en Jade, Quattro, Ágata, Argenta, Diamond, Aura, Cumbre, Mont Blanc y
// Obelisco: su geometría viene cerrada de la ficha y se aplica antes que cualquier entrada de esta tabla.
export const AJUSTES_BISEL = {
  // Cima: el calco es de frente único (k.soloFrente) y la mezcla de fichas lo perdía; remate a la derecha de la coronación
  'reconocimiento-cima': {
    angulo: 43.5, soloFrente: true,
    remates: [{ A: [42.6, 13.744], B: [43.457, 14.662], C: [42.907, 14.653] }],
  },
  // Tríada: las seis aletas apiladas en tres profundidades pasan a franjas de la misma pieza (azul, amarillo y verde
  // desde el panel hacia fuera); bisel de ancho 1.25 a 43.5° en todo el contorno exterior (antes 39.2° solo en el panel)
  'reconocimiento-triada': { angulo: 43.5, pareado: true, franjas: { ancho: 1.25 } },
  // Summa: corona curva y lateral izquierdo, doble talla
  'reconocimiento-summa': { angulo: 43.5 },
  // Victory: corona a 43.5° (frente único). La cuña derecha (desde [47.42, 9.56], donde la línea de bisel toca la
  // corona, hasta el pie de E16) no cabe en un plano de 42–45° en su mitad alta (w hasta 7.7 con T = 4.9):
  // conserva la talla original y la alternativa compuesta queda en PROPUESTAS_BISEL
  'reconocimiento-victory': { angulo: 43.5, originales: [{ A: [47.42, 9.56], B: [51.24, 65.7] }] },
  // Talla de gema (gemaGeometria) pasada al constructor común: mismo ancho, 43.5°, esquinas por intersección de planos
  // (sin el vértice hundido ×1.75). Andes y Atlantis no caben en doble talla: tramo compuesto (corte exterior + transición)
  'reconocimiento-andes': { angulo: 43.5 },
  'reconocimiento-atlantis': { angulo: 43.5 },
  'reconocimiento-diana': { angulo: 43.5 },
  // Resto de la cola (P1–P2), talla del taller: misma sección a 43.5°, 42° como mínimo y tramo compuesto donde no cabe
  'reconocimiento-legend': { angulo: 43.5 },
  'reconocimiento-alpina': { angulo: 43.5 },
  'reconocimiento-iceberg': { angulo: 43.5 },
  'reconocimiento-radiante': { angulo: 43.5 },
  'reconocimiento-antares': { angulo: 43.5 },
  'reconocimiento-casiopea': { angulo: 43.5 },
  'reconocimiento-evolution': { angulo: 43.5 },
  'reconocimiento-alexa': { angulo: 43.5 },
  'reconocimiento-amazonas': { angulo: 43.5 },
  'reconocimiento-arcadia': { angulo: 43.5 },
  'reconocimiento-arcoiris': { angulo: 43.5 },
  'reconocimiento-armonia': { angulo: 43.5 },
  'reconocimiento-flama': { angulo: 43.5 },
  'reconocimiento-fogatta': { angulo: 43.5 },
  'reconocimiento-genesis': { angulo: 43.5 },
  'reconocimiento-marbella': { angulo: 43.5 },
  'reconocimiento-oxford': { angulo: 43.5 },
  'reconocimiento-pisa': { angulo: 43.5 },
  'reconocimiento-velara': { angulo: 43.5 },
  'reconocimiento-vesuvio': { angulo: 43.5 },
  // Capella queda como estaba: con el ajuste general sus secciones E128–E134 y E270 empeoraban (pendiente: rehacer
  // esos encuentros a mano). Mont Blanc pasa a R4.
};

// Propuestas pendientes de aprobación: NO se aplican en la web; tools/revision-acrilicos.html?propuesta las muestra.
export const PROPUESTAS_BISEL = {
  // Victory E16: chaflán exterior a 43.5° y transición interior hasta la línea de bisel (solución compuesta)
  'reconocimiento-victory': { angulo: 43.5 },
};
