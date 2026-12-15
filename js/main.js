import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger.js';
import { SplitText } from 'gsap/SplitText.js';
import { Flip } from 'gsap/Flip.js';
import { PRODUCTOS } from './data.js';
import { COLECCIONES, COLORES, reducirMovimiento } from './config.js';
import { fuentesListas } from './grabado.js';
import { crearHero } from './hero.js';
import { iniciarFicha, abrirFicha } from './detalle.js';
import { iniciarEstuche, abrirEstuche } from './estuche.js';
import { scrollSuave, cabecera, magneticos, titulos } from './ui.js';

gsap.registerPlugin(ScrollTrigger, SplitText, Flip);
const $ = (id) => document.getElementById(id);

const fuentes = fuentesListas();

/* Scroll suave y capas modales */
const lenis = scrollSuave();
iniciarEstuche({ alAbrir: () => lenis.stop(), alCerrar: () => { if ($('ficha').hidden) lenis.start(); } });
iniciarFicha({ alAbrir: () => lenis.stop(), alCerrar: () => lenis.start() });
if (new URLSearchParams(location.search).has('carrito')) {
  abrirEstuche();
}
const piezaSolicitada = new URLSearchParams(location.search).get('pieza');
if (piezaSolicitada) {
  const producto = PRODUCTOS.find((p) => p.slug === piezaSolicitada);
  if (producto) setTimeout(() => abrirFicha(producto), 3500);
}

/* 1. Escenario de entrada */
const hero = crearHero($('hero-video'));
ScrollTrigger.create({ trigger: '.hero', start: 'top top', end: 'bottom bottom', scrub: true, onUpdate: (s) => { hero.scroll = s.progress; } });
gsap.to('.hero-texto', { yPercent: -25, opacity: 0, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: '40% top', scrub: true } });
gsap.to('.hero-pista', { opacity: 0, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: '10% top', scrub: true } });

/* 2. Pasarela con podio */
// Solo piezas cuyo modelo cambia de color con las muestras (los modelos de Blender todavía no cambian de color).
const DESTACADOS = ['reconocimiento-casiopea', 'reconocimiento-saturno', 'reconocimiento-himalaya', 'reconocimiento-orion', 'reconocimiento-obelisco'];
const destacados = DESTACADOS.map((s) => PRODUCTOS.find((p) => p.slug === s)).filter(Boolean);
$('podio-total').textContent = String(destacados.length).padStart(2, '0');

let indicePodio = 0;
let podio;
function pintarPodio(i) {
  indicePodio = i;
  const p = destacados[i];
  const ficha = $('podio-ficha');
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
        podio.color(i, k);
        for (const x of cont.children) x.setAttribute('aria-pressed', String(x === b));
      });
      cont.appendChild(b);
    }
    $('podio-actual').textContent = String(i + 1).padStart(2, '0');
  };
  if (reducirMovimiento || !ficha.dataset.listo) { rellenar(); ficha.dataset.listo = '1'; return; }
  gsap.timeline()
    .to(ficha.children, { y: -12, opacity: 0, duration: 0.2, stagger: 0.02, ease: 'power2.in', overwrite: true })
    .add(rellenar)
    .fromTo(ficha.children, { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, stagger: 0.05, ease: 'expo.out' });
}
async function iniciarPasarela() {
await fuentes;
const { crearPodio } = await import('./podio.js');
podio = crearPodio($('lienzo-podio'), destacados, {
  alCambiar: pintarPodio,
  alAbrir: (i, e) => abrirFicha(destacados[i], e)
});
podio.iniciar();
if (window.__gt) window.__gt.podio = podio;
$('podio-ver').addEventListener('click', (e) => abrirFicha(destacados[indicePodio], e));
// Pasarela infinita: las piezas dan VUELTAS vueltas completas y al final vuelve a quedar la primera en el podio.
const VUELTAS = 3;
const pasos = destacados.length * VUELTAS;
ScrollTrigger.create({
  trigger: '#pasarela',
  start: 'top top',
  // Una distancia más corta mantiene la pasarela ágil al desplazarse.
  end: () => `+=${pasos * window.innerHeight * 0.45}`,
  pin: true,
  scrub: 0.6,
  snap: reducirMovimiento ? false : { snapTo: 1 / pasos, duration: { min: 0.3, max: 0.7 }, delay: 0.1, ease: 'power2.inOut', inertia: false },
  onUpdate: (s) => {
    const t = s.progress * pasos;
    podio.t = t;
    gsap.set('#podio-progreso', { scaleX: ((t % destacados.length) + 1) / destacados.length });
  }
});

}
// La pasarela se prepara mientras el visitante mira la portada (cuando el navegador está libre), no en el
// momento de hacer scroll: así el armado de las piezas nunca coincide con el desplazamiento.
let pasarelaIniciada = false;
const prepararPasarela = () => { if (pasarelaIniciada) return; pasarelaIniciada = true; observadorPasarela.disconnect(); iniciarPasarela(); };
const observadorPasarela = new IntersectionObserver(([entrada]) => { if (entrada.isIntersecting) prepararPasarela(); }, { rootMargin: '400px' });
observadorPasarela.observe($('pasarela'));
window.addEventListener('load', () => setTimeout(() => (window.requestIdleCallback ? requestIdleCallback(prepararPasarela, { timeout: 2500 }) : prepararPasarela()), 1200));

/* Detalles */
cabecera();
magneticos();
titulos();

window.addEventListener('load', () => ScrollTrigger.refresh());

// Acceso de depuración solo con ?debug en la URL
if (location.search.includes('debug')) window.__gt = { podio, hero, abrirFicha, PRODUCTOS, ScrollTrigger, gsap, lenis };
