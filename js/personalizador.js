// Personalizados: formas que Gravotech ya fabrica, sus colores y sus letras, con grabado láser en vivo.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import gsap from 'gsap';
import { crearEscenario, foco, pisoDeEstudio } from './stage.js';
import { crearModelo, siluetaSVG } from './models.js';
import { PRODUCTOS } from './data.js';
import { COLORES, LETRAS, reducirMovimiento } from './config.js';
import { anadir, avisar } from './estuche.js';

const $ = (id) => document.getElementById(id);
// Formas de piezas que Gravotech ya fabrica
const FORMAS_PERS = ['reconocimiento-saturno', 'reconocimiento-casiopea', 'reconocimiento-orion', 'reconocimiento-stella', 'reconocimiento-obelisco', 'reconocimiento-himalaya', 'reconocimiento-flama', 'reconocimiento-legend', 'reconocimiento-alfa', 'reconocimiento-radiante'];
const nombreForma = (slug) => PRODUCTOS.find((p) => p.slug === slug)?.corto || slug;
const COLORES_PERS = ['transparente', 'dorado', 'rojo', 'verde', 'azul'];

export function crearPersonalizador() {
  const canvas = $('lienzo-pers');
  const E = crearEscenario(canvas, { fondo: '#050a12', exposicion: 1.1, entorno: 0.5 });
  const { scene, camera } = E;
  pisoDeEstudio(scene, { radio: 12 });
  const centro = new THREE.Vector3(0, 1.25, 0);
  foco(scene, { desde: new THREE.Vector3(0.5, 8, 2.6), hacia: centro, intensidad: 80, angulo: 0.3, penumbra: 0.6, sombra: true, radioCono: 1.3, opacidadCono: 0.1 });
  foco(scene, { desde: new THREE.Vector3(-4, 4, -3), hacia: centro, color: '#5cd3ea', intensidad: 28, cono: false });
  foco(scene, { desde: new THREE.Vector3(3.5, 3, 4), hacia: centro, color: '#fff1dc', intensidad: 18, cono: false });
  camera.fov = 30;
  camera.position.set(0, 1.6, 7.6);
  const controles = new OrbitControls(camera, canvas);
  controles.target.set(0, 1.25, 0);
  controles.enableDamping = true;
  controles.enablePan = false;
  controles.enableZoom = false;
  controles.minPolarAngle = 0.9;
  controles.maxPolarAngle = 1.6;
  controles.minAzimuthAngle = -1.2;
  controles.maxAzimuthAngle = 1.2;

  // Láser: punto rojo con luz propia, haz desde arriba y chispas.
  const punto = new THREE.Mesh(new THREE.SphereGeometry(0.018, 12, 12), new THREE.MeshBasicMaterial({ color: '#ffd0c4', toneMapped: false }));
  const luzLaser = new THREE.PointLight('#ee4b3b', 0, 1.6, 2);
  const haz = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]), new THREE.LineBasicMaterial({ color: '#ee4b3b', transparent: true, opacity: 0.7, blending: THREE.AdditiveBlending, toneMapped: false }));
  const N = 160;
  const chispasPos = new Float32Array(N * 3);
  const chispasVel = new Float32Array(N * 3);
  const chispasVida = new Float32Array(N);
  const geoChispas = new THREE.BufferGeometry();
  geoChispas.setAttribute('position', new THREE.BufferAttribute(chispasPos, 3));
  const chispas = new THREE.Points(geoChispas, new THREE.PointsMaterial({ color: '#ffb08a', size: 0.022, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
  punto.visible = haz.visible = false;
  scene.add(punto, luzLaser, haz, chispas);
  let siguienteChispa = 0;

  const estado = { forma: 'reconocimiento-saturno', color: 'transparente', letra: 'caligrafica', logo: null, grabando: false };
  let modelo = null;
  const datos = () => ({
    titulo: $('pers-titulo-txt').value.trim(),
    nombre: $('pers-nombre').value.trim() || 'Nombre Apellido',
    frase: $('pers-frase').value.trim(),
    pie: $('pers-pie').value.trim(),
    letra: estado.letra,
    logo: estado.logo
  });

  const montar = (animar = true) => {
    const anterior = modelo;
    modelo = crearModelo({ slug: estado.forma, colores: COLORES_PERS }, { alto: 2.5, grabado: datos(), impresion: 'grabado' });
    modelo.setColor(estado.color, false);
    scene.add(modelo.raiz);
    if (anterior) {
      if (animar && !reducirMovimiento) {
        gsap.to(anterior.raiz.position, { y: -3, duration: 0.6, ease: 'expo.in', onComplete: () => { scene.remove(anterior.raiz); anterior.dispose(); } });
        gsap.from(modelo.raiz.position, { y: 3.2, duration: 1.1, ease: 'expo.out', delay: 0.35 });
        gsap.from(modelo.raiz.rotation, { y: -Math.PI, duration: 1.6, ease: 'expo.out', delay: 0.35 });
      } else { scene.remove(anterior.raiz); anterior.dispose(); }
    }
  };

  E.tarea({
    cuadro(dt) {
      controles.update();
      let vivas = 0;
      for (let i = 0; i < N; i++) {
        if (chispasVida[i] <= 0) { chispasPos[i * 3 + 1] = -99; continue; }
        vivas++;
        chispasVida[i] -= dt * 2.2;
        chispasVel[i * 3 + 1] -= dt * 3.2;
        chispasPos[i * 3] += chispasVel[i * 3] * dt;
        chispasPos[i * 3 + 1] += chispasVel[i * 3 + 1] * dt;
        chispasPos[i * 3 + 2] += chispasVel[i * 3 + 2] * dt;
      }
      if (vivas || estado.grabando) geoChispas.attributes.position.needsUpdate = true;
    }
  });

  const emitir = (p, n = 3) => {
    for (let k = 0; k < n; k++) {
      const i = siguienteChispa++ % N;
      chispasPos[i * 3] = p.x; chispasPos[i * 3 + 1] = p.y; chispasPos[i * 3 + 2] = p.z;
      chispasVel[i * 3] = (Math.random() - 0.5) * 1.4;
      chispasVel[i * 3 + 1] = Math.random() * 1.2;
      chispasVel[i * 3 + 2] = Math.random() * 0.9;
      chispasVida[i] = 0.6 + Math.random() * 0.5;
    }
  };

  // Grabado en raster, de arriba abajo, como trabaja la máquina.
  const grabar = () => {
    if (estado.grabando || !modelo?.grabado) return;
    const g = modelo.grabado;
    g.componer(datos());
    const Z = g.zonaTexto;
    const ctx = g.canvas.getContext('2d');
    const W = g.canvas.width, H = g.canvas.height;
    if (reducirMovimiento) { ctx.clearRect(0, 0, W, H); ctx.drawImage(g.completo, 0, 0); g.tex.needsUpdate = true; return; }
    estado.grabando = true;
    $('pers-grabar').disabled = true;
    controles.autoRotate = false;
    gsap.to(modelo.raiz.rotation, { y: 0, duration: 0.6, ease: 'power2.inOut' });
    gsap.to(camera.position, { x: 0, y: 1.6, z: 6.4, duration: 0.8, ease: 'power2.inOut' });
    punto.visible = haz.visible = true;
    const inicio = performance.now() + 700, dur = 2800;
    const paso = (ahora) => {
      const p = Math.max(0, Math.min((ahora - inicio) / dur, 1));
      const v = Z.v0 + (Z.v1 - Z.v0) * p;
      ctx.clearRect(0, 0, W, H);
      if (p > 0) ctx.drawImage(g.completo, 0, 0, W, H * v, 0, 0, W, H * v);
      g.tex.needsUpdate = true;
      const fase = ((ahora - inicio) / 120) % 2;
      const u = Z.u0 + (Z.u1 - Z.u0) * (fase < 1 ? fase : 2 - fase);
      const pos = g.puntoMundo(u, v);
      punto.position.copy(pos);
      luzLaser.position.copy(pos);
      luzLaser.intensity = p > 0 && p < 1 ? 2.5 : 0;
      const arriba = pos.clone().add(new THREE.Vector3(0.3, 3.2, 1.2));
      haz.geometry.setFromPoints([arriba, pos]);
      if (p > 0 && p < 1) emitir(pos);
      if (p < 1) requestAnimationFrame(paso);
      else {
        ctx.clearRect(0, 0, W, H); ctx.drawImage(g.completo, 0, 0); g.tex.needsUpdate = true;
        punto.visible = haz.visible = false;
        luzLaser.intensity = 0;
        estado.grabando = false;
        $('pers-grabar').disabled = false;
        gsap.fromTo(modelo.raiz.rotation, { y: 0 }, { y: Math.PI * 2, duration: 2.2, ease: 'expo.inOut' });
      }
    };
    requestAnimationFrame(paso);
  };

  /* Controles del panel */
  const formas = $('pers-formas');
  for (const f of FORMAS_PERS) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'forma';
    b.dataset.forma = f;
    b.setAttribute('aria-pressed', String(f === estado.forma));
    b.innerHTML = `${siluetaSVG(f)}<span>${nombreForma(f)}</span>`;
    b.addEventListener('click', () => {
      if (estado.grabando || f === estado.forma) return;
      estado.forma = f;
      for (const x of formas.children) x.setAttribute('aria-pressed', String(x === b));
      montar();
    });
    formas.appendChild(b);
  }
  const colores = $('pers-colores');
  for (const k of COLORES_PERS) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'muestra';
    b.dataset.color = k;
    b.style.setProperty('--c', COLORES[k].hex);
    b.setAttribute('aria-label', COLORES[k].nombre);
    b.setAttribute('aria-pressed', String(k === estado.color));
    b.addEventListener('click', () => {
      estado.color = k;
      modelo.setColor(k);
      for (const x of colores.children) x.setAttribute('aria-pressed', String(x === b));
    });
    colores.appendChild(b);
  }
  const letras = $('pers-letras');
  for (const [k, L] of Object.entries(LETRAS)) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'letra';
    b.setAttribute('aria-pressed', String(k === estado.letra));
    b.innerHTML = `<b style="font-family:${L.familia};font-weight:${L.peso}">${L.mayusculas ? 'AB' : 'Ab'}</b>${L.nombre}`;
    b.addEventListener('click', () => {
      estado.letra = k;
      for (const x of letras.children) x.setAttribute('aria-pressed', String(x === b));
      if (!estado.grabando) modelo.setGrabado(datos());
    });
    letras.appendChild(b);
  }
  for (const id of ['pers-titulo-txt', 'pers-nombre', 'pers-frase', 'pers-pie']) {
    $(id).addEventListener('input', () => { if (!estado.grabando) modelo.setGrabado(datos()); });
  }
  $('pers-logo').addEventListener('change', (e) => {
    const f = e.target.files?.[0];
    if (!f) { estado.logo = null; modelo.setGrabado(datos()); return; }
    const img = new Image();
    img.onload = () => { estado.logo = img; modelo.setGrabado(datos()); };
    img.src = URL.createObjectURL(f);
  });
  $('pers-form').addEventListener('submit', (e) => { e.preventDefault(); grabar(); });
  $('pers-estuche').addEventListener('click', () => {
    E.renderizar();
    let img = 'img/productos/reconocimiento-saturno.jpg';
    try { img = canvas.toDataURL('image/jpeg', 0.7); } catch { /* se usa la foto de referencia */ }
    const d = datos();
    anadir({
      clave: null, slug: null, categoria: 'personalizado', nombre: `Personalizado, forma ${nombreForma(estado.forma)}`, img, tono: 'oscuro',
      color: estado.color, medida: null, cantidad: 1, extra: `letra ${LETRAS[estado.letra].nombre.toLowerCase()}${d.logo ? ', con logo' : ''}`,
      texto: [d.titulo, d.nombre, d.frase, d.pie].filter(Boolean).join(' / ')
    });
    avisar('Tu diseño se agregó a tu solicitud');
  });

  montar(false);
  return { refrescar: () => modelo.setGrabado(datos()) };
}
