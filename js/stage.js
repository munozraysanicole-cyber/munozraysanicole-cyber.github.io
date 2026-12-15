// Escenario 3D compartido: renderer, entorno de estudio, focos con cono visible, piso y polvo en el aire.
import * as THREE from 'three';

// Entorno de estudio de joyería: sala oscura con softboxes alargados y puntos de luz pequeños e intensos.
// Un cuarto difuso da reflejos suaves y parejos; estas fuentes duras hacen que cada faceta y cada canto
// pulido "enciendan" un destello distinto al girar la pieza, que es el efecto gema de las fotos.
export function entornoEstudio(renderer) {
  const sala = new THREE.Scene();
  const luz = (intensidad, color = '#ffffff') => {
    const m = new THREE.MeshBasicMaterial({ color });
    m.color.multiplyScalar(intensidad);
    return m;
  };
  const caja = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ color: '#1b1e25', side: THREE.BackSide }));
  caja.scale.set(26, 14, 26);
  caja.position.y = 5;
  sala.add(caja);
  // piso oscuro con un leve brillo cálido (los cantos inferiores reflejan algo, no negro puro)
  const piso = new THREE.Mesh(new THREE.PlaneGeometry(26, 26), luz(0.08, '#3a2f22'));
  piso.rotation.x = -Math.PI / 2;
  piso.position.y = -1.9;
  sala.add(piso);
  const panel = (w, h, x, y, z, intensidad, color) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), luz(intensidad, color));
    m.position.set(x, y, z);
    m.lookAt(0, 1.2, 0);
    sala.add(m);
    return m;
  };
  panel(12, 3.4, 0, 11, 1.5, 3.4);                    // cenital grande: la luz general de la pieza
  panel(1.8, 10, -8.5, 4, 3.5, 8);                    // tiras verticales a los lados: líneas de luz en las caras
  panel(1.8, 10, 8.5, 4, 2.5, 8);
  panel(0.7, 7, -4, 4.5, -9, 12, '#cfe6ff');         // contraluz frío: el canto se separa del fondo
  panel(0.7, 7, 5, 4.5, -9, 10, '#fff1dc');
  panel(6, 0.6, 0, 1.2, 10, 6);                      // tira baja frontal: brillo en el filo superior de la base
  // destellos: fuentes pequeñas y muy intensas que solo atrapa la faceta bien orientada
  for (const [x, y, z, k] of [[-6, 8, 6, 40], [6.5, 7, 5, 46], [-3, 2.5, 9, 30], [4, 9.5, -5, 36], [-7, 3, -4, 34], [2, 12, 4, 30]]) {
    panel(0.45, 0.45, x, y, z, k);
  }
  const pmrem = new THREE.PMREMGenerator(renderer);
  const tex = pmrem.fromScene(sala, 0.015).texture;
  pmrem.dispose();
  return tex;
}

// Equipos modestos (pocos núcleos o poca memoria): sin sombras, sin antialias y a resolución 1, para que vaya fluido.
export const EQUIPO_LIGERO = (navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 4;

export function crearEscenario(canvas, { fondo = '#05090f', exposicion = 1.05, entorno = 0.55, sombras = true } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: !EQUIPO_LIGERO, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, EQUIPO_LIGERO ? 1 : 1.3));
  if (EQUIPO_LIGERO) sombras = false;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = exposicion;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = sombras;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(fondo);
  scene.fog = new THREE.Fog(fondo, 11, 26);
  scene.environment = entornoEstudio(renderer);
  scene.environmentIntensity = entorno;

  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 80);
  const tareas = new Set();
  const reloj = new THREE.Clock();
  let visible = false, activo = true, rafId = 0;

  const ajustar = () => {
    const r = canvas.getBoundingClientRect();
    const w = Math.max(1, Math.round(r.width)), h = Math.max(1, Math.round(r.height));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    for (const t of tareas) t.alAjustar?.(w, h);
  };
  new ResizeObserver(ajustar).observe(canvas);

  const cuadro = () => {
    rafId = 0;
    if (!visible || !activo) return;
    const dt = Math.min(reloj.getDelta(), 0.05), t = reloj.elapsedTime;
    for (const tarea of tareas) tarea.cuadro?.(dt, t);
    renderer.render(scene, camera);
    rafId = requestAnimationFrame(cuadro);
  };
  const pedir = () => { if (!rafId && visible && activo) { reloj.getDelta(); rafId = requestAnimationFrame(cuadro); } };
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; pedir(); }, { rootMargin: '120px' }).observe(canvas);
  document.addEventListener('visibilitychange', () => { activo = !document.hidden; pedir(); });

  return {
    renderer, scene, camera,
    tarea(obj) { tareas.add(obj); ajustar(); return () => tareas.delete(obj); },
    renderizar() { renderer.render(scene, camera); },
    pedir,
    ajustar
  };
}

// Cono de luz visible (aditivo) que sale del foco hacia su objetivo.
export function conoDeLuz({ color = '#fff2dc', radio = 1.6, alto = 8, opacidad = 0.16 } = {}) {
  const geo = new THREE.ConeGeometry(radio, alto, 64, 1, true);
  geo.translate(0, -alto / 2, 0);
  const mat = new THREE.ShaderMaterial({
    uniforms: { uColor: { value: new THREE.Color(color) }, uOpacidad: { value: opacidad } },
    vertexShader: /* glsl */`
      varying float vY; varying vec3 vN; varying vec3 vV;
      void main() {
        vY = uv.y;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vN = normalize(normalMatrix * normal);
        vV = normalize(-mv.xyz);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */`
      uniform vec3 uColor; uniform float uOpacidad;
      varying float vY; varying vec3 vN; varying vec3 vV;
      void main() {
        float borde = pow(abs(dot(vN, vV)), 2.2);
        float caida = pow(vY, 1.6);
        gl_FragColor = vec4(uColor, uOpacidad * borde * caida);
      }`,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide
  });
  const malla = new THREE.Mesh(geo, mat);
  malla.renderOrder = 10;
  malla.apuntar = (desde, hacia) => {
    malla.position.copy(desde);
    const dir = new THREE.Vector3().subVectors(hacia, desde).normalize();
    malla.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), dir);
  };
  return malla;
}

// Foco de estudio: SpotLight real + cono visible, con intensidad controlable.
export function foco(scene, { desde, hacia, color = '#fff1dc', intensidad = 60, angulo = 0.32, penumbra = 0.6, sombra = false, cono = true, radioCono = 1.5, opacidadCono = 0.14 }) {
  const luz = new THREE.SpotLight(color, intensidad, 40, angulo, penumbra, 1.6);
  luz.position.copy(desde);
  luz.target.position.copy(hacia);
  luz.castShadow = sombra;
  if (sombra) { luz.shadow.mapSize.set(1024, 1024); luz.shadow.bias = -0.0004; luz.shadow.radius = 6; }
  scene.add(luz, luz.target);
  let malla = null;
  if (cono) {
    malla = conoDeLuz({ color, radio: radioCono, alto: desde.distanceTo(hacia) * 1.05, opacidad: opacidadCono });
    malla.apuntar(desde, hacia);
    scene.add(malla);
  }
  const base = intensidad, baseCono = opacidadCono;
  return {
    luz, malla,
    set nivel(v) { luz.intensity = base * v; if (malla) malla.material.uniforms.uOpacidad.value = baseCono * v; },
    apuntarA(p) { luz.target.position.copy(p); if (malla) malla.apuntar(luz.position, p); }
  };
}

// Piso del estudio: oscuro, satinado, con un charco de luz bajo el foco.
export function pisoDeEstudio(scene, { radio = 14, color = '#0a111e' } = {}) {
  const c = document.createElement('canvas');
  c.width = c.height = 512;
  const g = c.getContext('2d');
  const grad = g.createRadialGradient(256, 256, 0, 256, 256, 256);
  grad.addColorStop(0, '#1d2b45');
  grad.addColorStop(0.22, '#0d1626');
  grad.addColorStop(0.6, '#060a12');
  grad.addColorStop(1, '#04070c');
  g.fillStyle = grad;
  g.fillRect(0, 0, 512, 512);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const piso = new THREE.Mesh(
    new THREE.CircleGeometry(radio, 96),
    new THREE.MeshStandardMaterial({ color: '#ffffff', map: tex, roughness: 0.38, metalness: 0.15, envMapIntensity: 0.12 })
  );
  piso.rotation.x = -Math.PI / 2;
  piso.receiveShadow = true;
  scene.add(piso);
  return piso;
}

// Partículas de polvo flotando dentro del haz.
export function polvo(scene, { cantidad = 260, ancho = 3, alto = 6, centro = new THREE.Vector3(0, 3, 0) } = {}) {
  const pos = new Float32Array(cantidad * 3);
  const vel = new Float32Array(cantidad);
  for (let i = 0; i < cantidad; i++) {
    pos[i * 3] = centro.x + (Math.random() - 0.5) * ancho;
    pos[i * 3 + 1] = centro.y + (Math.random() - 0.5) * alto;
    pos[i * 3 + 2] = centro.z + (Math.random() - 0.5) * ancho;
    vel[i] = 0.02 + Math.random() * 0.06;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d');
  const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, 'rgba(255,255,255,1)');
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 64, 64);
  const mat = new THREE.PointsMaterial({ size: 0.035, map: new THREE.CanvasTexture(c), transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending, color: '#fff3e0' });
  const puntos = new THREE.Points(geo, mat);
  scene.add(puntos);
  return {
    puntos,
    cuadro(dt, t) {
      const a = geo.attributes.position.array;
      for (let i = 0; i < cantidad; i++) {
        a[i * 3 + 1] += vel[i] * dt;
        a[i * 3] += Math.sin(t * 0.4 + i) * 0.0006;
        if (a[i * 3 + 1] > centro.y + alto / 2) a[i * 3 + 1] = centro.y - alto / 2;
      }
      geo.attributes.position.needsUpdate = true;
    }
  };
}

// Texto plano como textura (para títulos gigantes y el anillo de texto detrás del podio).
export function lienzoTexto(ancho, alto) {
  const c = document.createElement('canvas');
  c.width = ancho; c.height = alto;
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return { canvas: c, ctx: c.getContext('2d'), tex };
}
