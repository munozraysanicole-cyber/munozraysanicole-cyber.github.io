// Ficha de producto: la pieza en 360° (arrastrar para girar), colores que cambian en vivo y compra.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { crearEscenario, foco, pisoDeEstudio } from './stage.js';
import { crearModelo, tieneModelo } from './models.js';
import { COLECCIONES, COLORES } from './config.js';
import { anadir, avisar, abrirEstuche } from './estuche.js';

const $ = (id) => document.getElementById(id);
const ficha = $('ficha');
let E = null, controles = null, modelo = null, producto = null;
let medida = null, cantidad = 1, vista = '3d';
let alAbrir = null, alCerrar = null;

function prepararEscena() {
  E = crearEscenario($('lienzo-ficha'), { fondo: '#060c17', exposicion: 1.1, entorno: 0.55 });
  const { scene, camera } = E;
  pisoDeEstudio(scene, { radio: 14 });
  const centro = new THREE.Vector3(0, 1.2, 0);
  foco(scene, { desde: new THREE.Vector3(0.6, 8, 2.2), hacia: centro, intensidad: 85, angulo: 0.3, penumbra: 0.6, sombra: true, radioCono: 1.3, opacidadCono: 0.1 });
  foco(scene, { desde: new THREE.Vector3(-4, 4, -3), hacia: centro, color: '#5cd3ea', intensidad: 30, cono: false });
  foco(scene, { desde: new THREE.Vector3(4, 3.5, 3.5), hacia: centro, color: '#fff1dc', intensidad: 22, cono: false });
  camera.fov = 30;
  camera.position.set(0, 2.1, 7.8);
  controles = new OrbitControls(camera, $('lienzo-ficha'));
  controles.target.set(0, 1.4, 0);
  controles.enableDamping = true;
  controles.dampingFactor = 0.06;
  controles.enablePan = false;
  controles.minDistance = 4.2;
  controles.maxDistance = 9.5;
  controles.minPolarAngle = 0.6;
  controles.maxPolarAngle = 1.62;
  controles.autoRotate = false;
  controles.addEventListener('start', () => { controles.autoRotate = false; });
  controles.update();
  controles.saveState();
  E.tarea({ cuadro: () => controles.update() });
}

function pintarColores() {
  const cont = $('ficha-colores');
  cont.innerHTML = '';
  $('ficha-bloque-colores').hidden = !producto.colores.length;
  for (const k of producto.colores) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'muestra';
    b.dataset.color = k;
    b.style.setProperty('--c', COLORES[k].hex);
    b.setAttribute('aria-label', COLORES[k].nombre);
    b.setAttribute('aria-pressed', String(k === modelo?.color));
    b.addEventListener('click', () => elegirColor(k));
    cont.appendChild(b);
  }
  $('ficha-color-nombre').textContent = modelo?.color ? COLORES[modelo.color].nombre : '';
}
function elegirColor(k) {
  if (!modelo) return;
  modelo.setColor(k);
  for (const b of $('ficha-colores').children) b.setAttribute('aria-pressed', String(b.dataset.color === k));
  $('ficha-color-nombre').textContent = COLORES[k].nombre;
  if (vista === 'foto' && !$('vista-3d').disabled) cambiarVista('3d');
}

function pintarMedidas() {
  const cont = $('ficha-medidas');
  cont.innerHTML = '';
  $('ficha-bloque-medidas').hidden = !producto.medidas.length;
  medida = producto.medidas[0] || null;
  for (const m of producto.medidas) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'chip';
    b.textContent = m;
    b.setAttribute('aria-pressed', String(m === medida));
    b.addEventListener('click', () => { medida = m; for (const x of cont.children) x.setAttribute('aria-pressed', String(x === b)); });
    cont.appendChild(b);
  }
}

function cambiarVista(v) {
  vista = v;
  $('vista-3d').setAttribute('aria-selected', String(v === '3d'));
  $('vista-foto').setAttribute('aria-selected', String(v === 'foto'));
  const foto = $('ficha-foto'), lienzo = $('lienzo-ficha');
  foto.hidden = v !== 'foto';
  foto.style.opacity = v === 'foto' ? '1' : '0';
  lienzo.style.opacity = v === '3d' ? '1' : '0';
}

export function abrirFicha(p) {
  producto = p;

  $('ficha-coleccion').textContent = COLECCIONES[p.coleccion]?.nombre || '';
  $('ficha-nombre').textContent = p.nombre;
  $('ficha-desc').textContent = p.descripcion || 'Pieza fabricada y personalizada en nuestro taller. Te enviamos una prueba digital antes de producir.';
  const foto = $('ficha-foto');
  foto.src = p.img;
  foto.alt = `Foto de ${p.nombre}`;
  foto.className = `ficha-foto ${p.tono === 'claro' ? 'claro' : ''}`;
  $('ficha-texto').value = '';
  cantidad = 1;
  $('cant-valor').textContent = '1';

  if (modelo) { E.scene.remove(modelo.raiz); modelo.dispose(); modelo = null; }
  let tiene3D = tieneModelo(p);
  if (tiene3D) {
    try {
      if (!E) prepararEscena();
      modelo = crearModelo(p, { alto: 2.5 });
      E.scene.add(modelo.raiz);
      const modeloActual = modelo;
      modeloActual.listo.catch((error) => {
        console.warn('No se pudo cargar el modelo 3D:', error);
        if (modelo !== modeloActual || ficha.hidden) return;
        $('vista-3d').disabled = true;
        $('ficha-nota').textContent = 'No pudimos cargar la vista 3D. Aquí tienes la foto real.';
        cambiarVista('foto');
      });
      controles.reset();
      controles.autoRotate = false;
    } catch (error) {
      console.warn('No se pudo iniciar la vista 3D:', error);
      if (modelo && E) { E.scene.remove(modelo.raiz); modelo.dispose(); }
      modelo = null;
      tiene3D = false;
    }
  }
  $('vista-3d').disabled = !tiene3D;
  $('ficha-nota').textContent = modelo?.fiel
    ? (producto.colores.length > 1 ? 'Modelo 3D fiel a la pieza del catálogo. Elige un color para verlo en la pieza.' : 'Modelo 3D fiel a la pieza del catálogo. Arrástralo para verlo por todos lados.')
    : tiene3D
    ? 'Vista 3D aproximada para ver forma y colores. La foto real muestra la pieza tal como sale del taller.'
    : 'Esta pieza se muestra con su foto real.';
  pintarColores();
  pintarMedidas();

  ficha.hidden = false;
  vista = tiene3D ? '3d' : 'foto';
  $('vista-3d').setAttribute('aria-selected', String(vista === '3d'));
  $('vista-foto').setAttribute('aria-selected', String(vista === 'foto'));
  foto.hidden = vista !== 'foto';
  foto.style.opacity = vista === 'foto' ? '1' : '0';
  $('lienzo-ficha').style.opacity = vista === '3d' ? '1' : '0';
  E?.ajustar();
  alAbrir?.();

  $('ficha-cerrar').focus({ preventScroll: true });
}

export function cerrarFicha() {
  ficha.hidden = true;
  alCerrar?.();
}

export function iniciarFicha({ alAbrir: a, alCerrar: c } = {}) {
  alAbrir = a; alCerrar = c;
  $('ficha-cerrar').addEventListener('click', cerrarFicha);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !ficha.hidden && $('estuche').hidden) cerrarFicha(); });
  $('vista-3d').addEventListener('click', () => cambiarVista('3d'));
  $('vista-foto').addEventListener('click', () => cambiarVista('foto'));
  $('cant-menos').addEventListener('click', () => { cantidad = Math.max(1, cantidad - 1); $('cant-valor').textContent = cantidad; });
  $('cant-mas').addEventListener('click', () => { cantidad = Math.min(500, cantidad + 1); $('cant-valor').textContent = cantidad; });
  $('ficha-estuche').addEventListener('click', () => {
    const color = modelo?.color || producto.colores[0] || null;
    const texto = $('ficha-texto').value.trim();
    anadir({
      clave: texto ? null : `${producto.slug}|${color}|${medida}`,
      slug: producto.slug, categoria: producto.categoria, nombre: producto.nombre, img: producto.img, tono: producto.tono,
      color, medida, cantidad, texto
    });
    avisar(`${producto.corto} se agregó a tu solicitud`);
    cerrarFicha();
    abrirEstuche();
  });
}
