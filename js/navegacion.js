const cabecera = document.querySelector('.cabecera');
const menu = document.getElementById('menu-principal');
const boton = document.querySelector('.menu-movil-boton');
if (cabecera && menu && boton) {
  document.documentElement.classList.add('navegacion-mejorada');
  const grupos = [...menu.querySelectorAll('.menu-grupo')];
  const cerrarMenu = () => {
    menu.classList.remove('menu-abierto');
    boton.setAttribute('aria-expanded', 'false');
    boton.setAttribute('aria-label', 'Abrir menú');
    boton.textContent = '☰';
    grupos.forEach((grupo) => { grupo.open = false; });
  };
  boton.addEventListener('click', () => {
    if (menu.classList.contains('menu-abierto')) { cerrarMenu(); return; }
    menu.classList.add('menu-abierto');
    boton.setAttribute('aria-expanded', 'true');
    boton.setAttribute('aria-label', 'Cerrar menú');
    boton.textContent = '×';
  });
  grupos.forEach((grupo) => grupo.addEventListener('toggle', () => {
    if (grupo.open) grupos.forEach((otro) => { if (otro !== grupo) otro.open = false; });
  }));
  menu.addEventListener('click', (evento) => { if (evento.target.closest('a')) cerrarMenu(); });
  document.addEventListener('click', (evento) => { if (!cabecera.contains(evento.target)) cerrarMenu(); });
  document.addEventListener('keydown', (evento) => {
    if (evento.key !== 'Escape' || (!menu.classList.contains('menu-abierto') && !grupos.some((grupo) => grupo.open))) return;
    const movil = menu.classList.contains('menu-abierto');
    const resumen = menu.querySelector('.menu-grupo[open] > summary');
    cerrarMenu();
    if (movil) boton.focus(); else resumen?.focus();
  });
  window.matchMedia('(max-width: 1100px)').addEventListener('change', cerrarMenu);
}
