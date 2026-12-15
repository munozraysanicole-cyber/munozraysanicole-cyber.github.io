// Modelos fieles de placas, trofeos, copas y medallas (ronda 7, dic 2026): geometría real tomada de las
// láminas de referencia aprobadas, sin fotos pegadas. models.js los usa antes que los modelos proyectados.
import { COPAS } from './copas.js';
import { COLUMNAS } from './columnas.js';
import { OTROS } from './otros.js';
import { PLACAS_TODAS } from './placas.js';
import * as F from './figuras.js';

const REGISTRO = { ...COPAS, ...COLUMNAS, ...OTROS, ...PLACAS_TODAS };
// figuritas sueltas, solo para revisarlas en tools/fieles.html?s=fig-tenista
const PRUEBAS = Object.fromEntries(Object.entries(F).map(([k, f]) => ['fig-' + k, () => f()]));

export const tieneFiel = (slug) => Boolean(REGISTRO[slug] || PRUEBAS[slug]);
export const esModeloFiel = (slug) => Boolean(REGISTRO[slug]);

export function construirFiel(slug) {
  const interior = (REGISTRO[slug] || PRUEBAS[slug])();
  return { interior, aplicarColor() {} };
}
