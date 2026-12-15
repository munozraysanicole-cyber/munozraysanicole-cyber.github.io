// Detalles de interacción: scroll suave, cursor con etiqueta, botones magnéticos, marquesina y títulos que se revelan.
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger.js';
import { SplitText } from 'gsap/SplitText.js';
import Lenis from 'lenis';
import { reducirMovimiento } from './config.js';

export function scrollSuave() {
  if (reducirMovimiento) return { stop() {}, start() {}, scrollTo(t) { document.querySelector(t)?.scrollIntoView(); } };
  const lenis = new Lenis({ lerp: 0.07, smoothWheel: true, wheelMultiplier: 0.8, touchMultiplier: 1.2 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const destino = a.getAttribute('href');
    if (destino.length < 2) return;
    e.preventDefault();
    lenis.scrollTo(destino, { duration: 1.6, offset: destino === '#inicio' ? 0 : -10 });
  });
  return lenis;
}

export function cabecera() {
  const c = document.getElementById('cabecera');
  ScrollTrigger.create({ start: 80, end: 'max', onToggle: (s) => c.classList.toggle('solida', s.isActive) });
}

export function cursor() {
  const el = document.getElementById('cursor');
  const txt = document.getElementById('cursor-texto');
  if (!matchMedia('(pointer: fine)').matches || reducirMovimiento) return;
  const x = gsap.quickTo(el, 'x', { duration: 0.45, ease: 'power3' });
  const y = gsap.quickTo(el, 'y', { duration: 0.45, ease: 'power3' });
  window.addEventListener('pointermove', (e) => { x(e.clientX); y(e.clientY); });
  const mostrar = (t) => { txt.textContent = t; gsap.to(el, { scale: 1, opacity: 1, duration: 0.45, ease: 'expo.out' }); };
  const ocultar = () => gsap.to(el, { scale: 0, opacity: 0, duration: 0.35, ease: 'power2.in' });
  document.addEventListener('pointerover', (e) => {
    if (e.target.closest('button, .boton, a.boton')) mostrar('');
  });
  document.addEventListener('pointerout', (e) => {
    if (e.target.closest('button, .boton, a.boton') && !e.relatedTarget?.closest?.('button, .boton, a.boton')) ocultar();
  });
  document.addEventListener('hover-pieza', (e) => (e.detail ? mostrar('Ver pieza') : ocultar()));
  document.addEventListener('pointerdown', () => gsap.to(el, { scale: 0.85, duration: 0.2 }));
  document.addEventListener('pointerup', () => { if (+gsap.getProperty(el, 'opacity') > 0) gsap.to(el, { scale: 1, duration: 0.3 }); });
}

export function magneticos() {
  if (!matchMedia('(pointer: fine)').matches || reducirMovimiento) return;
  document.querySelectorAll('.magnetico').forEach((b) => {
    const x = gsap.quickTo(b, 'x', { duration: 0.6, ease: 'elastic.out(1, 0.4)' });
    const y = gsap.quickTo(b, 'y', { duration: 0.6, ease: 'elastic.out(1, 0.4)' });
    b.addEventListener('pointermove', (e) => {
      const r = b.getBoundingClientRect();
      x((e.clientX - r.left - r.width / 2) * 0.28);
      y((e.clientY - r.top - r.height / 2) * 0.35);
    });
    b.addEventListener('pointerleave', () => { x(0); y(0); });
  });
}

export function marquesina(logos) {
  const pista = document.getElementById('marquesina-pista');
  const lista = [...logos, ...logos];
  pista.innerHTML = lista.map(([src, nombre]) => `<figure><img src="${src}" alt="${nombre}" loading="lazy"></figure>`).join('');
  if (reducirMovimiento) return;
  const tween = gsap.to(pista, { xPercent: -50, duration: 38, ease: 'none', repeat: -1 });
  // la marquesina acelera con la velocidad del scroll y vuelve a su ritmo
  let objetivo = 1;
  ScrollTrigger.create({ onUpdate: (s) => { objetivo = 1 + Math.min(Math.abs(s.getVelocity()) / 350, 5); } });
  gsap.ticker.add(() => {
    const ts = tween.timeScale();
    tween.timeScale(ts + (objetivo - ts) * 0.1);
    objetivo += (1 - objetivo) * 0.04;
  });
}

export function titulos() {
  if (reducirMovimiento) return;
  document.querySelectorAll('.titulo-seccion').forEach((h) => {
    const s = SplitText.create(h, { type: 'words,chars', mask: 'chars' });
    gsap.from(s.chars, { yPercent: 115, duration: 1.1, stagger: 0.03, ease: 'expo.out', scrollTrigger: { trigger: h, start: 'top 85%', once: true } });
  });
  document.querySelectorAll('.entrada, .pasos li').forEach((el) => {
    gsap.from(el, { y: 28, opacity: 0, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 90%', once: true } });
  });
}
