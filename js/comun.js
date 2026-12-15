// Partes comunes de todas las páginas: cabecera, menú de colecciones, menú en móvil, estuche,
// scroll suave, botones y títulos que se revelan.
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger.js';
import { SplitText } from 'gsap/SplitText.js';
import { Flip } from 'gsap/Flip.js';
import { PRODUCTOS } from './data.js';
import { CATEGORIAS, PAGINAS, miniatura, reducirMovimiento } from './config.js';
import { iniciarEstuche } from './estuche.js';
import { scrollSuave, cabecera, magneticos, titulos } from './ui.js';

gsap.registerPlugin(ScrollTrigger, SplitText, Flip);
const $ = (id) => document.getElementById(id);

// En la página de colecciones, elegir una categoría filtra ahí mismo en vez de navegar.
let filtroEnPagina = null;
export const alElegirCategoria = (fn) => { filtroEnPagina = fn; };

export function iniciarComun({ pagina }) {
  for (const a of document.querySelectorAll(`[data-pagina="${pagina}"]`)) a.setAttribute('aria-current', 'page');
  const lenis = scrollSuave();
  iniciarEstuche({
    alAbrir: () => lenis.stop(),
    alCerrar: () => { if ($('ficha')?.hidden !== false) lenis.start(); }
  });
  cabecera();
  menuColecciones();
  menuMovil(lenis);
  magneticos();
  titulos();
  addEventListener('load', () => ScrollTrigger.refresh());
  return { lenis };
}

const enlaceCategoria = (k) => `${PAGINAS.colecciones}?categoria=${k}`;
const cuenta = (k) => PRODUCTOS.filter((p) => p.categoria === k).length;

function elegir(e, k) {
  if (!filtroEnPagina) return; // en otras páginas el enlace navega normalmente
  e.preventDefault();
  filtroEnPagina(k);
}

// Menú "Colecciones" de la cabecera: se abre al pasar el mouse; cada categoría lleva a su página filtrada.
function menuColecciones() {
  const caja = $('menu-colecciones');
  if (!caja) return;
  const boton = caja.querySelector('.desplegable-boton');
  const panel = $('menu-categorias');
  const lista = $('menu-lista');
  lista.innerHTML = Object.entries(CATEGORIAS).map(([k, c]) => {
    const p = PRODUCTOS.find((x) => x.slug === c.portada) || PRODUCTOS.find((x) => x.categoria === k);
    return `<li><a href="${enlaceCategoria(k)}" data-categoria="${k}"><img src="${miniatura(p.img)}" alt="" class="${p.tono === 'claro' ? 'claro' : ''}" width="52" height="52" loading="lazy" decoding="async"><span><b>${c.nombre}</b><small>${cuenta(k)} piezas</small></span></a></li>`;
  }).join('');
  let cierre = 0;
  const abrir = (v) => {
    clearTimeout(cierre);
    boton.setAttribute('aria-expanded', String(v));
    if (v && panel.hidden) {
      panel.hidden = false;
      if (!reducirMovimiento) {
        gsap.fromTo(panel, { opacity: 0, y: -8 }, { opacity: 1, y: 0, duration: 0.4, ease: 'expo.out' });
        gsap.fromTo(lista.children, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.5, stagger: 0.04, ease: 'expo.out' });
      }
    } else if (!v) panel.hidden = true;
  };
  caja.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') abrir(true); });
  caja.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') cierre = setTimeout(() => abrir(false), 160); });
  caja.addEventListener('focusin', () => abrir(true));
  caja.addEventListener('focusout', (e) => { if (!caja.contains(e.relatedTarget)) abrir(false); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') abrir(false); });
  panel.addEventListener('click', (e) => {
    const a = e.target.closest('a[data-categoria]');
    if (!a) return;
    abrir(false);
    elegir(e, a.dataset.categoria);
  });
}

// Menú en pantallas pequeñas: panel a pantalla completa con las páginas y las categorías.
function menuMovil(lenis) {
  const boton = $('boton-menu');
  if (!boton) return;
  const actual = document.querySelector('.menu [aria-current="page"]')?.dataset.pagina;
  const enlace = (pagina, texto) => `<a href="${PAGINAS[pagina]}" data-pagina="${pagina}"${pagina === actual ? ' aria-current="page"' : ''}>${texto}</a>`;
  document.body.insertAdjacentHTML('beforeend', `
    <nav class="menu-movil" id="menu-movil" aria-label="Menú" hidden>
      <div class="menu-movil-paginas">
        ${enlace('inicio', 'Inicio')}
        ${enlace('colecciones', 'Colecciones')}
        ${enlace('personalizados', 'Personalizados')}
        ${enlace('taller', 'El taller')}
      </div>
      <ul class="menu-movil-categorias">
        ${Object.entries(CATEGORIAS).map(([k, c]) => `<li><a href="${enlaceCategoria(k)}" data-categoria="${k}">${c.nombre}<small>${cuenta(k)}</small></a></li>`).join('')}
      </ul>
      <a class="boton boton-oro" href="${PAGINAS.taller}#contacto">Escríbenos</a>
    </nav>`);
  const panel = $('menu-movil');
  const abrir = (v) => {
    boton.setAttribute('aria-expanded', String(v));
    document.documentElement.classList.toggle('menu-abierto', v);
    if (v) {
      panel.hidden = false;
      lenis.stop();
      if (!reducirMovimiento) gsap.fromTo(panel.querySelectorAll('a'), { y: 18, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, stagger: 0.03, ease: 'expo.out' });
    } else {
      panel.hidden = true;
      lenis.start();
    }
  };
  boton.addEventListener('click', () => abrir(panel.hidden));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !panel.hidden) abrir(false); });
  panel.addEventListener('click', (e) => {
    const a = e.target.closest('a');
    if (!a) return;
    abrir(false);
    if (a.dataset.categoria) elegir(e, a.dataset.categoria);
  });
}

// Espera una letra concreta, pero sin bloquear la página más de `ms` si la red es lenta.
export const letraLista = (fuente, ms = 1500) => Promise.race([
  document.fonts?.load(fuente).catch(() => null) ?? Promise.resolve(),
  new Promise((r) => setTimeout(r, ms))
]);
