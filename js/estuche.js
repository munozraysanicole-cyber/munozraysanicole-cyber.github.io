// Estuche: la lista de cotización. Termina en un mensaje de WhatsApp listo para enviar.
// Vive en localStorage, así que se conserva al pasar de una página a otra.
import './plantillas.js';
import gsap from 'gsap';
import { COLORES, WHATSAPP, miniatura } from './config.js';

const CLAVE = 'gravotech-estuche-v1';
let items = [];
try { items = JSON.parse(localStorage.getItem(CLAVE) || '[]'); } catch { items = []; }
const guardar = () => { try { localStorage.setItem(CLAVE, JSON.stringify(items)); } catch { /* sin almacenamiento: el estuche vive solo en esta visita */ } };

const $ = (id) => document.getElementById(id);
const raiz = $('estuche');
const caja = raiz.querySelector('.estuche-caja');
const velo = $('estuche-velo');
let alAbrir = null, alCerrar = null;
const tiposPorCategoria = {
  'reconocimientos-acrilico': 'Reconocimiento en acrílico',
  'trofeos-copas-medallas': 'Trofeo, copa o medalla',
  placas: 'Placa', sellos: 'Sello', 'letreros-acrilicos': 'Señal o letrero',
  'articulos-promocionales': 'Artículo personalizado', personalizado: 'Reconocimiento en acrílico', logocut: 'Reconocimiento en acrílico'
};
let categoriasAnteriores = new Map();
let tipoAutomatico = false;
let tiposSeleccionados = [];

function actualizarTipo() {
  const campo = $('dato-tipo');
  let opcionVarios = campo.querySelector('option[value="__varios"]');
  if (!opcionVarios) {
    opcionVarios = new Option('Varios', '__varios');
    campo.add(opcionVarios);
  }
  let detalle = $('dato-tipos-detalle');
  if (!detalle) {
    detalle = document.createElement('small');
    detalle.id = 'dato-tipos-detalle';
    detalle.className = 'presupuesto-tipos-detalle';
    campo.insertAdjacentElement('afterend', detalle);
    campo.setAttribute('aria-describedby', detalle.id);
  }
  tiposSeleccionados = [...new Set(items.map((item) => {
    const categoria = item.categoria || categoriasAnteriores.get(item.slug) || (!item.slug && item.nombre?.startsWith('Personalizado, forma ') ? 'personalizado' : null);
    return tiposPorCategoria[categoria] || 'Otro';
  }))];
  opcionVarios.hidden = tiposSeleccionados.length < 2;
  if (tiposSeleccionados.length) {
    campo.value = tiposSeleccionados.length > 1 ? '__varios' : tiposSeleccionados[0];
    campo.disabled = true;
    tipoAutomatico = true;
    detalle.textContent = tiposSeleccionados.length > 1 ? `Incluye: ${tiposSeleccionados.join(', ')}.` : 'Seleccionado según las piezas de tu solicitud.';
  } else {
    if (tipoAutomatico) campo.value = '';
    campo.disabled = false;
    tipoAutomatico = false;
    detalle.textContent = '';
  }
}

if (items.some((item) => item.slug && !item.categoria)) {
  import('./data.js').then(({ PRODUCTOS }) => {
    categoriasAnteriores = new Map(PRODUCTOS.map((producto) => [producto.slug, producto.categoria]));
    actualizarTipo();
  }).catch(() => { /* Los artículos desconocidos se identifican como Otro. */ });
}

const describir = (it) => [it.medida, it.color && COLORES[it.color]?.nombre, it.extra].filter(Boolean).join(', ');

function pintar() {
  actualizarTipo();
  const lista = $('estuche-lista');
  lista.innerHTML = '';
  for (const it of items) {
    const li = document.createElement('li');
    li.className = 'item';
    li.innerHTML = `
      <img alt="" loading="lazy" width="72" height="72">
      <div><h3></h3><p class="desc"></p><p class="cant"></p></div>
      <button type="button">Quitar</button>`;
    const imagen = li.querySelector('img');
    const ruta = typeof it.img === 'string' ? miniatura(it.img) : '';
    if (/^(?:img\/|data:image\/(?:png|jpeg|webp);base64,)/i.test(ruta)) imagen.src = ruta;
    imagen.classList.toggle('claro', it.tono === 'claro');
    li.querySelector('h3').textContent = it.nombre;
    li.querySelector('.desc').textContent = describir(it);
    li.querySelector('.cant').textContent = `${it.cantidad} ${it.cantidad === 1 ? 'unidad' : 'unidades'}`;
    li.querySelector('button').addEventListener('click', () => {
      gsap.to(li, { opacity: 0, x: 40, duration: 0.35, ease: 'power2.in', onComplete: () => { items = items.filter((x) => x !== it); guardar(); pintar(); } });
    });
    lista.appendChild(li);
  }
  const total = items.reduce((a, it) => a + it.cantidad, 0);
  $('estuche-vacio').hidden = items.length > 0;
  $('estuche-continuar').disabled = false;
  $('estuche-resumen').textContent = items.length ? `${items.length} ${items.length === 1 ? 'diseño' : 'diseños'}, ${total} ${total === 1 ? 'pieza' : 'piezas'}` : '';
  const limpiar = $('estuche-limpiar');
  if (limpiar) limpiar.hidden = items.length === 0;
}

function paso(id) {
  for (const p of ['paso-lista', 'paso-datos', 'paso-listo']) $(p).hidden = p !== id;
  const el = $(id);
  el.scrollTop = 0;
  gsap.fromTo(el.children, { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, stagger: 0.04, ease: 'expo.out' });
}

export function abrirEstuche() {
  pintar();
  paso(items.length ? 'paso-lista' : 'paso-datos');
  raiz.hidden = false;
  alAbrir?.();
  gsap.fromTo(velo, { opacity: 0 }, { opacity: 1, duration: 0.5 });
  gsap.fromTo(caja, { xPercent: 100 }, { xPercent: 0, duration: 0.9, ease: 'expo.out' });
  $('estuche-cerrar').focus();
}
export function cerrarEstuche() {
  gsap.to(velo, { opacity: 0, duration: 0.4 });
  gsap.to(caja, { xPercent: 100, duration: 0.6, ease: 'expo.in', onComplete: () => { raiz.hidden = true; alCerrar?.(); } });
}

export function anadir(item) {
  const igual = items.find((x) => x.clave && x.clave === item.clave);
  if (igual) igual.cantidad += item.cantidad;
  else items.push(item);
  guardar();
  pintar();
  const b = $('abrir-estuche');
  b.classList.remove('latido');
  void b.offsetWidth;
  b.classList.add('latido');
}

function mensaje() {
  const lineas = ['Hola Gravotech, quisiera solicitar un presupuesto.'];
  if (items.length) lineas.push('', 'Piezas seleccionadas:');
  items.forEach((it, i) => {
    lineas.push(`${i + 1}. ${it.nombre}${describir(it) ? ` (${describir(it)})` : ''}, ${it.cantidad} ${it.cantidad === 1 ? 'unidad' : 'unidades'}`);
    if (it.texto) lineas.push(`   Texto: ${it.texto}`);
  });
  lineas.push('');
  lineas.push(`Nombre: ${$('dato-nombre').value.trim()}`);
  if ($('dato-email').value.trim()) lineas.push(`Correo: ${$('dato-email').value.trim()}`);
  if ($('dato-telefono').value.trim()) lineas.push(`Teléfono / WhatsApp: ${$('dato-telefono').value.trim()}`);
  if ($('dato-tipo').value) lineas.push(`Tipo de pieza: ${$('dato-tipo').value === '__varios' ? `Varios: ${tiposSeleccionados.join(', ')}` : $('dato-tipo').value}`);
  if ($('dato-cantidad').value) lineas.push(`Cantidad estimada: ${$('dato-cantidad').value}`);
  if ($('dato-empresa').value.trim()) lineas.push(`Empresa: ${$('dato-empresa').value.trim()}`);
  if ($('dato-fecha').value) {
    const [a, m, d] = $('dato-fecha').value.split('-');
    lineas.push(`Fecha del evento: ${d}/${m}/${a}`);
  }
  if ($('dato-notas').value.trim()) lineas.push(`Notas: ${$('dato-notas').value.trim()}`);
  return lineas.join('\n');
}

export function iniciarEstuche({ alAbrir: a, alCerrar: c } = {}) {
  alAbrir = a; alCerrar = c;
  // una página sin el formulario del estuche no debe romper el resto de su código (le pasó a Colecciones)
  if (!$('estuche') || !$('dato-tipo')) { console.warn('Esta página no tiene el estuche de cotización'); return; }
  const lista = $('estuche-lista');
  const nota = document.createElement('p');
  nota.className = 'estuche-privacidad';
  nota.textContent = 'Las piezas y sus textos se guardan en este navegador. Puedes eliminarlos al terminar.';
  lista.insertAdjacentElement('afterend', nota);
  const limpiar = document.createElement('button');
  limpiar.type = 'button';
  limpiar.id = 'estuche-limpiar';
  limpiar.className = 'boton boton-linea estuche-limpiar';
  limpiar.textContent = 'Vaciar solicitud';
  nota.insertAdjacentElement('afterend', limpiar);
  limpiar.addEventListener('click', () => {
    items = [];
    guardar();
    pintar();
  });
  pintar();
  $('abrir-estuche').addEventListener('click', abrirEstuche);
  $('estuche-cerrar').addEventListener('click', cerrarEstuche);
  velo.addEventListener('click', cerrarEstuche);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !raiz.hidden) cerrarEstuche(); });
  $('estuche-continuar').addEventListener('click', () => paso('paso-datos'));
  $('datos-volver').addEventListener('click', () => paso('paso-lista'));
  $('paso-datos').addEventListener('submit', (e) => {
    e.preventDefault();
    const texto = mensaje();
    $('mensaje-wa').textContent = texto;
    $('enviar-wa').href = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(texto)}`;
    paso('paso-listo');
    gsap.fromTo('.sello', { scale: 0, rotate: -40 }, { scale: 1, rotate: 0, duration: 1.1, ease: 'elastic.out(1, 0.55)', delay: 0.1 });
  });
  $('copiar-pedido').addEventListener('click', async () => {
    const t = $('mensaje-wa').textContent;
    try { await navigator.clipboard.writeText(t); avisar('Solicitud copiada'); }
    catch {
      const r = document.createRange(); r.selectNodeContents($('mensaje-wa'));
      const s = getSelection(); s.removeAllRanges(); s.addRange(r);
      avisar('Selecciona y copia el texto');
    }
  });
}

let avisoT = 0;
export function avisar(texto) {
  const el = document.getElementById('aviso');
  el.textContent = texto;
  el.classList.add('visible');
  clearTimeout(avisoT);
  avisoT = setTimeout(() => el.classList.remove('visible'), 2400);
}
