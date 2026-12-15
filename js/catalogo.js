// Catálogo: marcos cuadrados del mismo tamaño, lista desplegable de categorías, colecciones de acrílico
// como segundo filtro, transición Flip al filtrar y revelado al hacer scroll.
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger.js';
import { PRODUCTOS } from './data.js';
import { CATEGORIAS, COLECCIONES, COLORES, miniatura, reducirMovimiento } from './config.js';
import { tieneModelo } from './models.js';

const ORDEN_CAT = Object.keys(CATEGORIAS);
const COLECCIONES_ACRILICO = ['constelaciones', 'cumbres', 'elementos', 'gemas'];

export function crearCatalogo({ alAbrir }) {
  let fotosGestionadas = {};
  try { fotosGestionadas = JSON.parse(localStorage.getItem('gravotech-fotos') || '{}') || {}; } catch { /* sin fotos guardadas */ }
  const rejilla = document.getElementById('rejilla');
  const filtros = document.getElementById('filtros');
  const nota = document.getElementById('filtro-nota');
  const botonSel = document.getElementById('selector-boton');
  const listaSel = document.getElementById('selector-lista');
  const valorSel = document.getElementById('selector-valor');
  const busqueda = document.getElementById('catalogo-busqueda');
  const color = document.getElementById('catalogo-color');
  const resultados = document.getElementById('catalogo-resultados');
  const normalizar = (valor) => valor.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
  const productos = [...PRODUCTOS].sort((a, b) => ORDEN_CAT.indexOf(a.categoria) - ORDEN_CAT.indexOf(b.categoria)
    || COLECCIONES_ACRILICO.indexOf(a.coleccion) - COLECCIONES_ACRILICO.indexOf(b.coleccion));
  const cuenta = (cat) => (cat === 'todas' ? productos.length : productos.filter((p) => p.categoria === cat).length);

  const crearTarjeta = (p) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'tarjeta';
    b.dataset.categoria = p.categoria;
    b.dataset.coleccion = p.coleccion;
    b.dataset.tono = p.tono;
    const meta = [CATEGORIAS[p.categoria]?.nombre, p.medidas[0]].filter(Boolean).join(', ');
    b.innerHTML = `
      <span class="tarjeta-marco">
        <img alt="" loading="lazy" decoding="async" fetchpriority="low" width="480" height="480">
        ${tieneModelo(p) ? '<span class="tarjeta-sello">360°</span>' : ''}
      </span>
      <span class="tarjeta-info">
        <span class="tarjeta-nombre"></span>
        <span class="tarjeta-meta"></span>
        ${p.colores.length ? `<span class="puntos">${p.colores.map((k) => `<i data-color="${k}" style="--c:${COLORES[k].hex}" title="${COLORES[k].nombre}"></i>`).join('')}</span>` : ''}
      </span>`;
    const fotoGuardada = fotosGestionadas[p.slug];
    const imagen = b.querySelector('img');
    imagen.src = typeof fotoGuardada === 'string' && /^(?:img\/|data:image\/(?:png|jpeg|webp);base64,)/i.test(fotoGuardada) ? fotoGuardada : miniatura(p.img);
    imagen.addEventListener('error', (e) => {
      if (e.currentTarget.getAttribute('src') !== p.img) e.currentTarget.src = p.img;
    });
    b.querySelector('.tarjeta-nombre').textContent = p.corto;
    b.querySelector('.tarjeta-meta').textContent = meta;
    b.setAttribute('aria-label', `${p.nombre}. ${meta}. Ver ficha`);
    b.addEventListener('click', (e) => alAbrir(p, e));
    b.classList.add('visto');
    return b;
  };

  const estado = { categoria: 'todas', coleccion: 'todas', pagina: 1, cantidadMovil: 6 };
  const vistaMovil = window.matchMedia('(max-width: 640px)');
  const verMas = document.getElementById('catalogo-ver-mas');
  const limite = document.getElementById('catalogo-limite');
  const paginacion = document.querySelector('.catalogo-paginacion');
  const anterior = document.getElementById('catalogo-anterior');
  const siguiente = document.getElementById('catalogo-siguiente');
  const indicador = document.getElementById('catalogo-pagina');
  if (resultados) resultados.textContent = `${productos.length} productos`;

  /* Lista desplegable de categorías */
  const opciones = ['todas', ...ORDEN_CAT];
  listaSel.innerHTML = opciones.map((c) => `<li role="option" data-categoria="${c}" aria-selected="${c === 'todas'}">${c === 'todas' ? 'Todo el catálogo' : CATEGORIAS[c].nombre}<small>${cuenta(c)}</small></li>`).join('');
  const abrirSel = (v) => {
    botonSel.setAttribute('aria-expanded', String(v));
    if (v) {
      listaSel.hidden = false;
      if (!reducirMovimiento) gsap.fromTo(listaSel.children, { y: -6, opacity: 0 }, { y: 0, opacity: 1, duration: 0.35, stagger: 0.03, ease: 'power2.out' });
    } else listaSel.hidden = true;
  };
  const selector = document.getElementById('selector-categoria');
  let cierreSelector;
  selector.addEventListener('pointerenter', (e) => {
    if (e.pointerType !== 'mouse') return;
    clearTimeout(cierreSelector);
  });
  selector.addEventListener('pointerleave', (e) => {
    if (e.pointerType === 'mouse') cierreSelector = setTimeout(() => abrirSel(false), 500);
  });
  botonSel.addEventListener('click', () => abrirSel(listaSel.hidden));
  document.addEventListener('click', (e) => { if (!selector.contains(e.target)) abrirSel(false); });
  listaSel.addEventListener('click', (e) => {
    const li = e.target.closest('li');
    if (!li) return;
    filtrar(li.dataset.categoria, 'todas');
    abrirSel(false);
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') abrirSel(false); });

  /* Colecciones de acrílico como segundo filtro */
  function pintarColecciones() {
    filtros.innerHTML = '';
    if (estado.categoria !== 'reconocimientos-acrilico') return;
    for (const c of ['todas', ...COLECCIONES_ACRILICO]) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'filtro';
      b.setAttribute('role', 'tab');
      b.setAttribute('aria-selected', String(c === estado.coleccion));
      const n = c === 'todas' ? cuenta('reconocimientos-acrilico') : productos.filter((p) => p.coleccion === c).length;
      b.innerHTML = `${c === 'todas' ? 'Todas las formas' : COLECCIONES[c].nombre}<small>${n}</small>`;
      b.addEventListener('click', () => filtrar('reconocimientos-acrilico', c));
      filtros.appendChild(b);
    }
  }

  function filtrar(categoria, coleccion = 'todas', animar = true) {
    estado.categoria = categoria;
    estado.coleccion = coleccion;
    valorSel.textContent = categoria === 'todas' ? 'Todo el catálogo' : CATEGORIAS[categoria].nombre;
    for (const li of listaSel.children) li.setAttribute('aria-selected', String(li.dataset.categoria === categoria));
    pintarColecciones();
    nota.textContent = coleccion !== 'todas' ? COLECCIONES[coleccion].nota : '';
    estado.pagina = 1;
    estado.cantidadMovil = 6;
    mostrarPagina();
  }

  function mostrarPagina(anadir = false) {
    const coincidencias = productos.filter((p) =>
      (estado.categoria === 'todas' || p.categoria === estado.categoria) &&
      (estado.coleccion === 'todas' || p.coleccion === estado.coleccion) &&
      (!busqueda || normalizar(p.nombre).includes(normalizar(busqueda.value))) &&
      (!color || !color.value || p.colores.includes(color.value))
    );
    const cantidad = Number(limite.value);
    const paginas = Math.max(1, Math.ceil(coincidencias.length / cantidad));
    estado.pagina = Math.min(estado.pagina, paginas);
    const inicio = vistaMovil.matches ? 0 : (estado.pagina - 1) * cantidad;
    const visibles = coincidencias.slice(inicio, vistaMovil.matches ? estado.cantidadMovil : inicio + cantidad);
    if (anadir && vistaMovil.matches) {
      rejilla.append(...visibles.slice(rejilla.children.length).map(crearTarjeta));
    } else {
      rejilla.replaceChildren(...visibles.map(crearTarjeta));
    }
    resultados.textContent = coincidencias.length
      ? `Mostrando ${inicio + 1}–${inicio + visibles.length} de ${coincidencias.length} ${coincidencias.length === 1 ? 'producto' : 'productos'}`
      : 'No encontramos productos con esos filtros.';
    paginacion.hidden = vistaMovil.matches || coincidencias.length === 0;
    verMas.hidden = !vistaMovil.matches || visibles.length >= coincidencias.length;
    indicador.textContent = `Página ${estado.pagina} de ${paginas}`;
    anterior.disabled = estado.pagina === 1;
    siguiente.disabled = estado.pagina === paginas;
    ScrollTrigger.refresh();
  }
  busqueda?.addEventListener('input', () => filtrar(estado.categoria, estado.coleccion, false));
  color?.addEventListener('change', () => filtrar(estado.categoria, estado.coleccion, false));
  limite.addEventListener('change', () => { estado.pagina = 1; mostrarPagina(); });
  verMas.addEventListener('click', () => { estado.cantidadMovil += 6; mostrarPagina(true); });
  vistaMovil.addEventListener('change', () => { estado.pagina = 1; estado.cantidadMovil = 6; mostrarPagina(); });
  const cambiarPagina = (delta) => {
    estado.pagina += delta;
    mostrarPagina();
    resultados.scrollIntoView({ behavior: reducirMovimiento ? 'auto' : 'smooth', block: 'start' });
  };
  anterior.addEventListener('click', () => cambiarPagina(-1));
  siguiente.addEventListener('click', () => cambiarPagina(1));
  mostrarPagina();

  return { filtrar, cuenta, productos };
}

// Menú "Colecciones" de la cabecera: se abre al pasar el mouse y lleva al catálogo ya filtrado.
export function menuColecciones({ catalogo, irA }) {
  const caja = document.getElementById('menu-colecciones');
  const boton = caja.querySelector('.desplegable-boton');
  const panel = document.getElementById('menu-categorias');
  const lista = document.getElementById('menu-lista');
  lista.innerHTML = Object.entries(CATEGORIAS).map(([k, c]) => {
    const p = PRODUCTOS.find((x) => x.slug === c.portada) || PRODUCTOS.find((x) => x.categoria === k);
    return `<li><a href="#catalogo" data-categoria="${k}"><img src="${p.img}" alt="" class="${p.tono === 'claro' ? 'claro' : ''}" width="52" height="52"><span><b>${c.nombre}</b><small>${catalogo.cuenta(k)} piezas</small></span></a></li>`;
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
  boton.addEventListener('click', () => abrir(panel.hidden));
  caja.addEventListener('focusout', (e) => { if (!caja.contains(e.relatedTarget)) abrir(false); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') abrir(false); });
  panel.addEventListener('click', (e) => {
    const a = e.target.closest('a[data-categoria]');
    if (!a) return;
    e.preventDefault();
    e.stopPropagation();
    abrir(false);
    catalogo.filtrar(a.dataset.categoria, 'todas');
    irA('#catalogo');
  });
}
