const servicios = document.querySelectorAll('.servicio');

if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const observador = new IntersectionObserver((entradas) => {
    for (const entrada of entradas) {
      if (!entrada.isIntersecting) continue;
      entrada.target.classList.remove('servicio-por-mostrar');
      observador.unobserve(entrada.target);
    }
  }, { threshold: 0.12 });

  for (const servicio of servicios) {
    if (servicio.getBoundingClientRect().top >= window.innerHeight) {
      servicio.classList.add('servicio-por-mostrar');
    }
    servicio.classList.add('servicio-aparecer');
    observador.observe(servicio);
  }
}
