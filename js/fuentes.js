// Las páginas cargan solo Cinzel y Jost (títulos y textos). Las letras de grabado (EB Garamond, Great Vibes,
// Oswald, Bodoni Moda, Pinyon Script) se piden aquí cuando un modelo 3D o el personalizador las necesitan.
// (Lobster, Poppins, Libre Baskerville, Bebas Neue y Fredoka: letras leídas en las fotos de taller de oct 2026)
const URL_GRABADO = 'https://fonts.googleapis.com/css2?family=EB+Garamond:ital,wght@0,400..700;1,400..700&family=Great+Vibes&family=Oswald:wght@400..700&family=Bodoni+Moda:opsz,wght@6..96,500..700&family=Pinyon+Script&family=Lobster&family=Poppins:wght@500;700&family=Libre+Baskerville:ital,wght@0,400;0,700;1,400&family=Bebas+Neue&family=Fredoka:wght@500..700&display=swap';

let promesa = null;

export function fuentesGrabado() {
  if (promesa) return promesa;
  promesa = new Promise((listo) => {
    if (document.querySelector('link[data-fuentes="grabado"]')) return listo();
    const l = document.createElement('link');
    l.rel = 'stylesheet';
    l.href = URL_GRABADO;
    l.dataset.fuentes = 'grabado';
    // sin conexión o con la hoja bloqueada, se sigue con las letras de respaldo
    l.onload = l.onerror = () => listo();
    document.head.appendChild(l);
  });
  return promesa;
}
