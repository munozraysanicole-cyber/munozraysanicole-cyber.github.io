// Escenario de entrada: la copa del bateador gira 360° en un video en bucle (renderizado en Blender con
// tools/blender/giro_hero.py). Sustituye al 3D en vivo: la portada carga ligera y no se traba al desplazarse.
import { reducirMovimiento } from './config.js';

export function crearHero(video) {
  const estado = { scroll: 0, visible: true, pausado: reducirMovimiento };
  if (reducirMovimiento) { video.removeAttribute('autoplay'); video.pause(); }

  const reproducir = () => {
    if (estado.pausado || !estado.visible || document.hidden) { video.pause(); return; }
    const p = video.play();
    if (p && p.catch) p.catch(() => {});
  };
  // Solo gira mientras se ve: fuera de pantalla o con la pestaña oculta no gasta batería.
  new IntersectionObserver(([e]) => { estado.visible = e.isIntersecting; reproducir(); }, { rootMargin: '80px' }).observe(video);
  document.addEventListener('visibilitychange', reproducir);

  // Al hacer scroll la copa se acerca y sube un poco, como hacía la cámara del 3D.
  let pendiente = false;
  const aplicar = () => {
    pendiente = false;
    const s = estado.scroll;
    video.style.transform = `translate3d(0, ${(-s * 7).toFixed(2)}%, 0) scale(${(1 + s * 0.12).toFixed(4)})`;
  };

  return {
    set scroll(v) {
      estado.scroll = v;
      if (!pendiente) { pendiente = true; requestAnimationFrame(aplicar); }
    },
    pausarGiro(v) { estado.pausado = v || reducirMovimiento; reproducir(); }
  };
}
