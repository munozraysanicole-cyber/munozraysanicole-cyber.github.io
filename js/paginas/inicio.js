// Página de inicio: la copa en 360 bajo el foco, la pasarela del podio y los clientes.
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger.js';
import { SplitText } from 'gsap/SplitText.js';
import { PRODUCTOS } from '../data.js';
import { CLIENTES, COLECCIONES, COLORES, reducirMovimiento } from '../config.js';
import { crearHero } from '../hero.js';
import { marquesina } from '../ui.js';
import { iniciarComun, letraLista } from '../comun.js';

const $ = (id) => document.getElementById(id);
const { lenis } = iniciarComun({ pagina: 'inicio' });

/* Ficha de producto: se carga y se precalienta cuando el navegador queda libre, o al abrir la primera pieza */
let ficha = null;
const cargarFicha = () => {
  ficha ??= import('../detalle.js').then((m) => {
    m.iniciarFicha({ alAbrir: () => lenis.stop(), alCerrar: () => lenis.start() });
    return m;
  });
  return ficha;
};
async function abrirPieza(p, e) {
  (await cargarFicha()).abrirFicha(p, e);
}
// después de la entrada (el escenario del inicio ya pintó), para no quitarle fluidez
(window.requestIdleCallback || ((f) => setTimeout(f, 3000)))(() => cargarFicha().then((m) => m.precalentar()), { timeout: 8000 });

/* 1. Escenario de entrada */
const hero = crearHero($('lienzo-hero'));
ScrollTrigger.create({ trigger: '.hero', start: 'top top', end: 'bottom bottom', scrub: true, onUpdate: (s) => { hero.scroll = s.progress; } });
gsap.to('.hero-texto', { yPercent: -25, opacity: 0, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: '40% top', scrub: true } });
gsap.to('.hero-pista', { opacity: 0, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: '10% top', scrub: true } });

/* 2. Pasarela con podio: el escenario 3D se arma cuando la sección se acerca, no al abrir la página */
const DESTACADOS = ['reconocimiento-casiopea', 'reconocimiento-saturno', 'trofeos-de-4-columnas', 'reconocimiento-himalaya', 'placa-imperial', 'reconocimiento-orion', 'reconocimiento-obelisco', 'copa-c-77'];
const destacados = DESTACADOS.map((s) => PRODUCTOS.find((p) => p.slug === s)).filter(Boolean);
$('podio-total').textContent = String(destacados.length).padStart(2, '0');

let podio = null;
let indicePodio = 0;
let avance = 0;
function pintarPodio(i) {
  indicePodio = i;
  const p = destacados[i];
  const caja = $('podio-ficha');
  const rellenar = () => {
    $('podio-coleccion').textContent = COLECCIONES[p.coleccion].nombre;
    $('podio-nombre').textContent = p.corto;
    const nColores = p.colores.length;
    $('podio-medida').textContent = [p.medidas.join(' o '), nColores > 1 ? `${nColores} colores` : nColores === 1 ? COLORES[p.colores[0]].nombre.toLowerCase() : ''].filter(Boolean).join(', ');
    const cont = $('podio-colores');
    cont.innerHTML = '';
    const actual = podio?.colorActual(i) || p.colores[0];
    for (const k of p.colores) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'muestra';
      b.dataset.color = k;
      b.style.setProperty('--c', COLORES[k].hex);
      b.setAttribute('aria-label', COLORES[k].nombre);
      b.setAttribute('aria-pressed', String(k === actual));
      b.addEventListener('click', () => {
        podio?.color(i, k);
        for (const x of cont.children) x.setAttribute('aria-pressed', String(x === b));
      });
      cont.appendChild(b);
    }
    $('podio-actual').textContent = String(i + 1).padStart(2, '0');
  };
  if (reducirMovimiento || !caja.dataset.listo) { rellenar(); caja.dataset.listo = '1'; return; }
  gsap.timeline()
    .to(caja.children, { y: -12, opacity: 0, duration: 0.2, stagger: 0.02, ease: 'power2.in', overwrite: true })
    .add(rellenar)
    .fromTo(caja.children, { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, stagger: 0.05, ease: 'expo.out' });
}
pintarPodio(0);
$('podio-ver').addEventListener('click', (e) => abrirPieza(destacados[indicePodio], e));

const ultimo = destacados.length - 1;
ScrollTrigger.create({
  trigger: '#pasarela',
  start: 'top top',
  // Cada pieza ocupa una pantalla y media de scroll: la pasarela no reacciona a cada rueda del mouse.
  end: () => `+=${ultimo * window.innerHeight * 1.5}`,
  pin: true,
  scrub: 1.4,
  snap: reducirMovimiento ? false : { snapTo: 1 / ultimo, duration: { min: 0.6, max: 1.4 }, delay: 0.15, ease: 'power2.inOut', inertia: false },
  onUpdate: (s) => {
    avance = s.progress * ultimo;
    if (podio) podio.t = avance;
    gsap.set('#podio-progreso', { scaleX: s.progress });
  }
});

new IntersectionObserver(async ([e], obs) => {
  if (!e.isIntersecting) return;
  obs.disconnect();
  const [{ crearPodio }] = await Promise.all([import('../podio.js'), letraLista('500 40px "Cinzel"')]);
  podio = crearPodio($('lienzo-podio'), destacados, { alCambiar: pintarPodio, alAbrir: (i, ev) => abrirPieza(destacados[i], ev) });
  podio.t = avance;
  podio.iniciar();
  gsap.fromTo('#lienzo-podio', { opacity: 0 }, { opacity: 1, duration: 1.2, ease: 'power2.out' });
}, { rootMargin: '100% 0px' }).observe($('pasarela'));

/* 3. Clientes */
marquesina(CLIENTES);

/* 4. Caminos: las tarjetas a las otras páginas entran al hacer scroll */
if (!reducirMovimiento) {
  gsap.from('.camino', { y: 40, opacity: 0, duration: 1.1, stagger: 0.1, ease: 'expo.out', scrollTrigger: { trigger: '.caminos', start: 'top 80%', once: true } });
}

/* Pieza enlazada directamente (?pieza=slug) */
const enlazada = PRODUCTOS.find((p) => p.slug === new URLSearchParams(location.search).get('pieza'));
if (enlazada) abrirPieza(enlazada);

/* Intro: el láser del logo enciende el escenario. Solo la primera vez de cada visita y breve. */
function textoHero() {
  if (reducirMovimiento) return gsap.timeline();
  const s = SplitText.create('#hero-titulo', { type: 'lines,words', mask: 'lines', linesClass: 'linea' });
  return gsap.timeline()
    .from('.hero-firma', { y: 14, opacity: 0, duration: 0.9, ease: 'expo.out' })
    .from(s.words, { yPercent: 115, duration: 1.2, stagger: 0.045, ease: 'expo.out' }, 0.1)
    .from('.hero-acciones .boton', { y: 20, opacity: 0, duration: 1, stagger: 0.08, ease: 'expo.out' }, 0.45)
    .from('.hero-pista', { opacity: 0, duration: 1 }, 0.7);
}

const intro = $('intro');
let vista = false;
try { vista = sessionStorage.getItem('gt-intro') === '1'; sessionStorage.setItem('gt-intro', '1'); } catch { /* sin almacenamiento: se muestra */ }
gsap.set('.hero-texto, .hero-pista', { autoAlpha: 1 });
await letraLista('500 40px "Cinzel"');
if (reducirMovimiento || vista) {
  intro?.remove();
  gsap.timeline().add(hero.encender()).add(textoHero(), 0.2);
} else {
  lenis.stop();
  gsap.timeline()
    .to('.intro-logo img', { opacity: 1, duration: 0.5, ease: 'power2.out' })
    .to('.intro-rayo', { scaleX: 1, duration: 0.6, ease: 'expo.inOut' }, 0.15)
    .to('.intro-rayo', { opacity: 0, duration: 0.2 })
    .to('.intro-logo', { scale: 0.94, opacity: 0, duration: 0.4, ease: 'power2.in' }, '-=0.1')
    .to(intro, { opacity: 0, duration: 0.45, ease: 'power2.inOut', onComplete: () => { intro.remove(); lenis.start(); } }, '-=0.2')
    .add(hero.encender(), '-=0.5')
    .add(textoHero(), '-=2.6');
}

// Acceso de depuración solo con ?debug en la URL
if (location.search.includes('debug')) window.__gt = { get podio() { return podio; }, hero, abrirPieza, PRODUCTOS, ScrollTrigger, gsap, lenis };
