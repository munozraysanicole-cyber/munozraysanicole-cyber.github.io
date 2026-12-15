// Página de colecciones: el catálogo completo con sus filtros. La ficha 3D se carga en segundo plano
// cuando la rejilla ya está a la vista, para que abrir una pieza sea inmediato.
import { PRODUCTOS } from '../data.js';
import { crearCatalogo } from '../catalogo.js';
import { iniciarComun, alElegirCategoria } from '../comun.js';

const { lenis } = iniciarComun({ pagina: 'colecciones' });

let ficha = null;
const cargarFicha = () => {
  ficha ??= import('../detalle.js').then((m) => {
    m.iniciarFicha({ alAbrir: () => lenis.stop(), alCerrar: () => lenis.start() });
    return m;
  });
  return ficha;
};
const abrirPieza = async (p, e) => (await cargarFicha()).abrirFicha(p, e);

const catalogo = crearCatalogo({ alAbrir: abrirPieza });

// el menú de la cabecera filtra aquí mismo y lleva a la rejilla
alElegirCategoria((k) => {
  catalogo.filtrar(k, 'todas');
  lenis.scrollTo('#catalogo', { duration: 1.4, offset: -90 });
});

// Pieza enlazada directamente (?pieza=slug); si no, el 3D se precarga cuando el navegador está libre
const enlazada = PRODUCTOS.find((p) => p.slug === new URLSearchParams(location.search).get('pieza'));
if (enlazada) abrirPieza(enlazada);
else (window.requestIdleCallback || ((f) => setTimeout(f, 1500)))(() => cargarFicha().then((m) => m.precalentar()), { timeout: 4000 });
