// Pasarela con podio: la pieza destacada ocupa el primer puesto bajo los focos.
// Al hacer scroll baja al segundo puesto y la siguiente sube desde el tercero.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import gsap from 'gsap';
import { crearEscenario, foco, pisoDeEstudio, polvo, lienzoTexto } from './stage.js';
import { crearModelo } from './models.js';

const lerp = (a, b, f) => a + (b - a) * f;
// La pasarela es circular: después de la última pieza vuelve la primera, y los tres puestos siempre están ocupados.
const ciclo = (x, n) => ((x % n) + n) % n;

export function crearPodio(canvas, productos, { alCambiar, alAbrir } = {}) {
  const E = crearEscenario(canvas, { fondo: '#050a13', exposicion: 1.08, entorno: 0.38 });
  const { scene, camera, renderer } = E;
  renderer.shadowMap.autoUpdate = false;
  let cuadros = 0;
  pisoDeEstudio(scene, { radio: 22 });
  camera.fov = 32;

  /* Título gigante detrás, como en la referencia */
  const titulo = lienzoTexto(2048, 512);
  const matTitulo = new THREE.MeshBasicMaterial({ map: titulo.tex, transparent: true, depthWrite: false, toneMapped: false, fog: false });
  const planoTitulo = new THREE.Mesh(new THREE.PlaneGeometry(17, 4.25), matTitulo);
  planoTitulo.position.set(0, 4.1, -5.2);
  scene.add(planoTitulo);
  const dibujarTitulo = (texto) => {
    const { ctx, canvas: cv } = titulo;
    ctx.clearRect(0, 0, cv.width, cv.height);
    let s = 360;
    ctx.font = `500 ${s}px "Cinzel", "Trajan Pro", serif`;
    while (ctx.measureText(texto).width > cv.width * 0.94 && s > 120) { s -= 10; ctx.font = `500 ${s}px "Cinzel", "Trajan Pro", serif`; }
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const grad = ctx.createLinearGradient(0, 0, 0, cv.height);
    grad.addColorStop(0, '#2c4677');
    grad.addColorStop(1, '#101c33');
    ctx.fillStyle = grad;
    ctx.fillText(texto, cv.width / 2, cv.height / 2 + s * 0.04);
    titulo.tex.needsUpdate = true;
  };

  /* Cielo estrellado al fondo de la escena (como el fondo de Contacto): puntos fijos, sin niebla */
  {
    const n = 700, pos = new Float32Array(n * 3), col = new Float32Array(n * 3);
    const tonos = [new THREE.Color('#dce8ff'), new THREE.Color('#c8dcff'), new THREE.Color('#fff4e1')];
    for (let i = 0; i < n; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 60; pos[i * 3 + 1] = Math.random() * 26 - 2; pos[i * 3 + 2] = -14 - Math.random() * 10;
      const c = tonos[i % 3].clone().multiplyScalar(0.35 + Math.random() * 0.65);
      col.set([c.r, c.g, c.b], i * 3);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    scene.add(new THREE.Points(g, new THREE.PointsMaterial({ size: 1.6, sizeAttenuation: false, vertexColors: true, transparent: true, opacity: 0.85, depthWrite: false, fog: false })));
  }

  /* Anillo de texto que gira con el scroll */
  const anillo = lienzoTexto(2048, 2048);
  {
    const { ctx } = anillo;
    const frase = 'HAY NOMBRES QUE MERECEN QUEDARSE GRABADOS  ✦  GRAVOTECH RD  ✦  ';
    const texto = frase + frase;
    ctx.translate(1024, 1024);
    ctx.font = '600 58px "Cinzel", Georgia, serif';
    ctx.fillStyle = 'rgba(205,178,122,0.6)';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const r = 900;
    const total = [...texto].reduce((a, ch) => a + ctx.measureText(ch).width + 6, 0);
    let ang = 0;
    for (const ch of texto) {
      const w = ctx.measureText(ch).width + 6;
      const a = ang + (w / 2 / total) * Math.PI * 2;
      ctx.save();
      ctx.rotate(a);
      ctx.translate(0, -r);
      ctx.fillText(ch, 0, 0);
      ctx.restore();
      ang += (w / total) * Math.PI * 2;
    }
    ctx.strokeStyle = 'rgba(205,178,122,0.22)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(0, 0, 960, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, 840, 0, Math.PI * 2); ctx.stroke();
    anillo.tex.needsUpdate = true;
  }
  const planoAnillo = new THREE.Mesh(new THREE.PlaneGeometry(10.5, 10.5), new THREE.MeshBasicMaterial({ map: anillo.tex, transparent: true, depthWrite: false, toneMapped: false, fog: false }));
  planoAnillo.position.set(0, 2.5, -3.6);
  scene.add(planoAnillo);

  /* Podio */
  const laca = new THREE.MeshPhysicalMaterial({ color: '#0b111c', roughness: 0.22, metalness: 0.15, clearcoat: 1, clearcoatRoughness: 0.06 });
  const filoMat = new THREE.MeshPhysicalMaterial({ color: '#f4c66a', metalness: 1, roughness: 0.22 });
  const podios = [{ n: '2', h: 0.62 }, { n: '1', h: 0.95 }, { n: '3', h: 0.42 }].map((p) => {
    const g = new THREE.Group();
    const caja = new THREE.Mesh(new RoundedBoxGeometry(1.7, p.h, 1.5, 4, 0.04), laca);
    caja.position.y = p.h / 2;
    caja.castShadow = caja.receiveShadow = true;
    const filo = new THREE.Mesh(new THREE.BoxGeometry(1.64, 0.022, 0.012), filoMat);
    filo.position.set(0, p.h - 0.05, 0.752);
    const num = lienzoTexto(256, 256);
    num.ctx.font = '500 200px "Cinzel", serif';
    num.ctx.fillStyle = '#e3c88d';
    num.ctx.textAlign = 'center';
    num.ctx.textBaseline = 'middle';
    num.ctx.fillText(p.n, 128, 140);
    num.tex.needsUpdate = true;
    const placa = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.42), new THREE.MeshBasicMaterial({ map: num.tex, transparent: true, toneMapped: false }));
    placa.position.set(0, p.h / 2, 0.752);
    g.add(caja, filo, placa);
    g.userData.h = p.h;
    scene.add(g);
    return g;
  });

  /* Piezas: se arman de a una en los ratos libres del navegador (requestIdleCallback) y sus shaders se compilan
     en segundo plano (compileAsync). Antes se armaban las 8 de golpe y la página se congelaba más de un segundo. */
  const N = productos.length;
  const modelos = new Array(N).fill(null);
  // cada paso espera a que el visitante no esté desplazándose (así el armado nunca traba el scroll del inicio),
  // salvo que la pasarela ya esté a la vista, y luego a un rato libre del navegador
  let ultimoScroll = 0, urgente = false;
  addEventListener('scroll', () => { ultimoScroll = performance.now(); }, { passive: true });
  new IntersectionObserver(([e]) => { urgente = e.isIntersecting; }).observe(canvas);
  const quieto = () => new Promise((r) => { const mira = () => (urgente || performance.now() - ultimoScroll > 450 ? r() : setTimeout(mira, 120)); mira(); });
  const hueco = async () => {
    await quieto();
    await new Promise((r) => (window.requestIdleCallback ? requestIdleCallback(() => r(), { timeout: 400 }) : setTimeout(r, 40)));
  };
  const orden = [0, 1, N - 1, ...Array.from({ length: N }, (_, i) => i).filter((i) => i > 1 && i < N - 1)];
  const listo = (async () => {
    // primero se compilan en paralelo (sin bloquear la página) los materiales del propio escenario: piso, podios, focos
    await hueco();
    camera.position.copy(camBase); camera.lookAt(mirar);
    if (renderer.compileAsync) await renderer.compileAsync(scene, camera).catch(() => {});
    for (const i of orden) {
      await hueco();
      const m = crearModelo(productos[i], { alto: 2.25 });
      await (m.listo || Promise.resolve()).catch(() => {});
      await hueco();
      if (renderer.compileAsync) await renderer.compileAsync(m.raiz, camera, scene).catch(() => {});
      // un dibujo de calentamiento sube la geometría a la tarjeta gráfica y prepara su sombra ahora, en un rato libre,
      // y no en el primer cuadro visible de la pasarela
      await hueco();
      scene.add(m.raiz);
      if (!modelos.some(Boolean)) { m.raiz.position.set(0, 0.95, 0); }
      renderer.shadowMap.needsUpdate = true;
      camera.position.copy(camBase); camera.lookAt(mirar);   // con la cámara de la pasarela, para que nada quede fuera de cuadro
      renderer.render(scene, camera);
      m.raiz.visible = false;
      modelos[i] = m;
      if (i === estado.actual) alCambiar?.(i);
    }
    // repaso final con las 8 piezas a la vista a la vez: termina de compilar lo que falte (materiales de los GLB,
    // reflejos, sombras) antes de que el visitante llegue a la pasarela
    await hueco();
    modelos.forEach((m, i) => { m.raiz.visible = true; m.raiz.position.set((i - (N - 1) / 2) * 0.9, 0.5, 0); m.raiz.scale.setScalar(0.6); });
    camera.position.copy(camBase); camera.lookAt(mirar);
    if (renderer.compileAsync) await renderer.compileAsync(scene, camera).catch(() => {});
    await hueco();
    renderer.shadowMap.needsUpdate = true;
    renderer.render(scene, camera);
    modelos.forEach((m) => { m.raiz.visible = false; });
  })();

  /* Luces: dos focos cálidos al primer puesto, luz fría tenue a los otros dos */
  const centro = new THREE.Vector3(0, 2.0, 0);
  const focoA = foco(scene, { desde: new THREE.Vector3(-1.6, 8.6, 2.4), hacia: centro, intensidad: 80, angulo: 0.26, penumbra: 0.5, sombra: true, radioCono: 1.25, opacidadCono: 0.15 });
  const focoB = foco(scene, { desde: new THREE.Vector3(1.8, 8.6, 1.6), hacia: centro, intensidad: 55, angulo: 0.24, penumbra: 0.5, radioCono: 1.05, opacidadCono: 0.12 });
  const focoIzq = foco(scene, { desde: new THREE.Vector3(-3.4, 6.5, 2.6), hacia: new THREE.Vector3(-1.9, 1.3, 0), color: '#b9cff5', intensidad: 16, angulo: 0.3, radioCono: 0.8, opacidadCono: 0.04 });
  const focoDer = foco(scene, { desde: new THREE.Vector3(3.4, 6.5, 2.6), hacia: new THREE.Vector3(1.9, 1.1, 0), color: '#b9cff5', intensidad: 12, angulo: 0.3, radioCono: 0.8, opacidadCono: 0.04 });
  const contra = foco(scene, { desde: new THREE.Vector3(0, 5, -4), hacia: centro, color: '#5cd3ea', intensidad: 30, angulo: 0.4, cono: false });
  const aire = polvo(scene, { cantidad: 220, ancho: 2.2, alto: 7, centro: new THREE.Vector3(0, 4.4, 0.9) });

  /* Posiciones de la pasarela: -1 segundo puesto, 0 primero, 1 tercero, ±2 fuera de escena */
  let sepX = 1.9;
  const slots = () => ({
    '-2': { x: -sepX * 3.6, y: 0.62, e: 0.6 },
    '-1': { x: -sepX, y: 0.62, e: 0.72 },
    '0': { x: 0, y: 0.95, e: 1 },
    '1': { x: sepX, y: 0.42, e: 0.72 },
    '2': { x: sepX * 3.6, y: 0.42, e: 0.6 }
  });
  let S = slots();
  const posicion = (s) => {
    const c = Math.max(-2, Math.min(2, s));
    const a = Math.floor(c), b = Math.min(a + 1, 2), f = c - a;
    const A = S[a], B = S[b];
    const salto = Math.abs(a) <= 1 && Math.abs(b) <= 1 ? Math.sin(f * Math.PI) * 0.75 : 0;
    return { x: lerp(A.x, B.x, f), y: lerp(A.y, B.y, f) + salto, e: lerp(A.e, B.e, f) };
  };

  const estado = { t: 0, objetivo: 0, actual: -1, hover: false };
  const camBase = new THREE.Vector3(0, 2.7, 11);
  const mirar = new THREE.Vector3(0, 2.0, 0);
  let mx = 0;
  window.addEventListener('pointermove', (e) => { mx = (e.clientX / window.innerWidth - 0.5) * 2; });

  const actualizarIndice = () => {
    const i = ciclo(Math.round(estado.t), N);
    if (i === estado.actual) return;
    const primero = estado.actual === -1;
    estado.actual = i;
    if (primero) { dibujarTitulo(productos[i].corto); matTitulo.opacity = 1; }
    else {
      gsap.to(matTitulo, {
        opacity: 0, duration: 0.25, ease: 'power2.in', overwrite: true,
        onComplete: () => { dibujarTitulo(productos[i].corto); gsap.to(matTitulo, { opacity: 1, duration: 0.6, ease: 'power2.out' }); }
      });
    }
    alCambiar?.(i);
  };

  E.tarea({
    alAjustar(w, h) {
      const aspecto = w / h;
      sepX = aspecto < 0.9 ? 1.45 : 1.9;
      S = slots();
      podios[0].position.x = -sepX;
      podios[2].position.x = sepX;
      // El podio ocupa como máximo el 55 % del ancho para dejar sitio a la ficha.
      const tan = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
      camBase.z = Math.max(11, (aspecto < 0.9 ? 1.9 : 5.0) / (tan * aspecto));
      camBase.y = aspecto < 0.9 ? 3.0 : 2.7;
      mirar.y = aspecto < 0.9 ? 1.25 : 2.0;
      // En pantallas anchas el podio se corre a la derecha y la ficha queda libre a la izquierda
      const W = tan * camBase.z * aspecto;
      const corrimiento = aspecto > 1.15 ? Math.max(0.6, Math.min(W - 3.0, 3.25 - 0.4 * W)) : 0;
      camBase.x = mirar.x = -corrimiento;
      // El título gigante se centra en la pantalla y nunca se sale por los lados
      const anchoVisible = 2 * tan * (camBase.z - planoTitulo.position.z) * aspecto;
      planoTitulo.position.x = camBase.x;
      planoTitulo.scale.setScalar(Math.min(1, (anchoVisible * 0.94) / 17));
    },
    cuadro(dt, t) {
      aire.cuadro(dt, t);
      // la sombra se recalcula a medio ritmo (30 por segundo): la mitad de trabajo y no se nota
      renderer.shadowMap.needsUpdate = (cuadros++ & 1) === 0;
      // amortiguación extra: la pasarela sigue al scroll con calma
      estado.t += (estado.objetivo - estado.t) * Math.min(1, dt * 3.2);
      if (Math.abs(estado.objetivo - estado.t) < 0.0005) estado.t = estado.objetivo;
      actualizarIndice();
      const frac = Math.abs(estado.t - Math.round(estado.t));
      const nivel = 0.28 + 0.72 * Math.pow(Math.cos(frac * Math.PI), 2);
      focoA.nivel = nivel;
      focoB.nivel = nivel;
      planoAnillo.rotation.z = -estado.t * 0.55 - t * 0.02;

      modelos.forEach((m, i) => {
        if (!m) return;
        const n = N;
        const s = ciclo(i - estado.t + n / 2, n) - n / 2;   // distancia al primer puesto, dando la vuelta
        const visible = s > -1.9 && s < 1.9;   // las que están fuera de cámara no se dibujan
        m.raiz.visible = visible;
        if (!visible) return;
        const p = posicion(s);
        m.raiz.position.set(p.x, p.y, 0);
        m.raiz.scale.setScalar(p.e);
        // Cada cambio de puesto es una vuelta completa ligada al scroll; al llegar queda de frente.
        const peso = Math.max(0, 1 - Math.abs(s));
        const lado = s < 0 ? 0.32 : -0.32;
        const reposo = Math.max(0, 1 - Math.abs(s - Math.round(s)) * 4);
        const vaiven = Math.sin(t * 0.35 + i) * 0.05 * reposo * peso;
        m.raiz.rotation.y = s * Math.PI * 2 + lerp(lado, 0, peso) + vaiven;
      });

      camera.position.set(camBase.x + mx * 0.35, camBase.y, camBase.z);
      camera.lookAt(mirar);
    }
  });

  /* Clic sobre la pieza del primer puesto */
  const ray = new THREE.Raycaster();
  const ptr = new THREE.Vector2();
  const tocaCentro = (e) => {
    const r = canvas.getBoundingClientRect();
    ptr.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ptr, camera);
    const m = modelos[estado.actual];
    return m && ray.intersectObject(m.raiz, true).length > 0;
  };
  canvas.addEventListener('pointermove', (e) => {
    const h = tocaCentro(e);
    if (h !== estado.hover) { estado.hover = h; canvas.style.cursor = h ? 'pointer' : ''; canvas.dispatchEvent(new CustomEvent('hover-pieza', { detail: h, bubbles: true })); }
  });
  canvas.addEventListener('click', (e) => { if (tocaCentro(e)) alAbrir?.(estado.actual, e); });

  return {
    total: N,
    listo,
    set t(v) { estado.objetivo = v; },
    saltar(v) { estado.objetivo = estado.t = v; actualizarIndice(); },
    get actual() { return estado.actual; },
    color(i, k) { modelos[i]?.setColor(k); },
    colorActual(i) { return modelos[i]?.color; },
    iniciar() { actualizarIndice(); }
  };
}
