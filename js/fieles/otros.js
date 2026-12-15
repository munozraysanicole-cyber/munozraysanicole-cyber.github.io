// Trofeos de acrílico (bandera de meta, ficha de póker) y medallas (madera, acrílico, metal),
// según sus láminas aprobadas. Los diseños impresos se dibujan con vectores y letras, no con fotos.
import { THREE, mat, ORO, PLATA, torno, extruir, pintar, RoundedBoxGeometry, conReflejo } from './comun.js';
import { M } from '../materiales.js';

const acrilico = () => conReflejo(M.acrilico(), 1.4);
const caraImpresa = (tex, extra = {}) => new THREE.MeshPhysicalMaterial({ map: tex, transparent: true, roughness: 0.2, metalness: 0, clearcoat: 1, ...extra });

// Extrusión de una forma con una cara frontal impresa (textura en UV del contorno 0..1)
function piezaImpresa(shape, prof, matCanto, texFrente, { bisel = 0.004, w, h, x0 = 0, y0 = 0 } = {}) {
  const g = new THREE.Group();
  const cuerpo = new THREE.Mesh(extruir(shape, prof, bisel), matCanto);
  g.add(cuerpo);
  if (texFrente) {
    const geo = new THREE.ShapeGeometry(shape, 48);
    const pos = geo.attributes.position, uv = geo.attributes.uv;
    for (let i = 0; i < pos.count; i++) uv.setXY(i, (pos.getX(i) - x0) / w, (pos.getY(i) - y0) / h);
    const cara = new THREE.Mesh(geo, caraImpresa(texFrente));
    cara.position.z = prof / 2 + bisel + 0.0008;
    g.add(cara);
  }
  return g;
}

/* ---------- Trofeo Bandera de Meta ---------- */
function banderaMeta() {
  const g = new THREE.Group();
  // base de caoba con tapa negra
  const base = new THREE.Mesh(new RoundedBoxGeometry(0.86, 0.15, 0.24, 3, 0.012), mat.madera('cerezo', 0.2));
  base.position.y = 0.075;
  const tapa = new THREE.Mesh(new RoundedBoxGeometry(0.82, 0.025, 0.2, 2, 0.006), mat.laca('#0c0c0d'));
  tapa.position.y = 0.162;
  g.add(base, tapa);
  // bandera ondulada: contorno con borde superior en onda y lado izquierdo inclinado
  const W = 0.8, H = 0.62, y0 = 0.17;
  const s = new THREE.Shape();
  // trapecio: asta inclinada a la izquierda, borde superior en onda y caída curva a la derecha
  s.moveTo(-0.14, y0); s.lineTo(0.2, y0);
  s.bezierCurveTo(0.22, y0 + 0.08, 0.18, y0 + 0.14, 0.22, y0 + 0.2);
  s.bezierCurveTo(0.3, y0 + 0.3, 0.4, y0 + 0.4, 0.42, y0 + 0.55);
  s.bezierCurveTo(0.25, y0 + 0.5, 0.05, y0 + 0.58, -0.12, y0 + 0.56);
  s.bezierCurveTo(-0.25, y0 + 0.55, -0.35, y0 + 0.6, -0.42, y0 + 0.6);
  s.closePath();
  const tex = pintar(1024, 800, (c, w, h) => {
    c.clearRect(0, 0, w, h);
    const n = 13, cw = w / n, ch = h / 10;
    for (let i = 0; i < n; i++) for (let j = 0; j < 10; j++) {
      // cuadros deformados por la onda de la bandera
      const ox = Math.sin(j * 0.5) * 8, oy = Math.sin(i * 0.6) * 10;
      c.fillStyle = (i + j) % 2 ? '#111111' : '#f4f4f4';
      c.beginPath(); c.moveTo(i * cw + ox, j * ch + oy); c.lineTo((i + 1) * cw + ox, j * ch + oy + 6); c.lineTo((i + 1) * cw + ox + 4, (j + 1) * ch + oy + 6); c.lineTo(i * cw + ox + 4, (j + 1) * ch + oy); c.closePath(); c.fill();
    }
    // franja amarilla en el borde izquierdo (asta)
    c.fillStyle = '#f2c81c';
    c.beginPath(); c.moveTo(0, h * 0.02); c.lineTo(w * 0.035, h * 0.02); c.lineTo(w * 0.37, h); c.lineTo(w * 0.33, h); c.closePath(); c.fill();
  });
  const W2 = 0.84;
  const flag = piezaImpresa(s, 0.03, acrilico(), tex, { w: W2, h: H, x0: -0.42, y0 });
  g.add(flag);
  // la impresión también se ve por detrás
  const atras = flag.children[1].clone(); atras.position.z = -atras.position.z; atras.rotation.y = Math.PI; atras.scale.x = -1;
  g.add(atras);
  // canto amarillo de la bandera (borde derecho)
  const borde = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.66, 8), mat.laca('#f2c81c'));
  borde.position.set(-0.28, y0 + 0.3, 0.017); borde.rotation.z = 0.44;
  g.add(borde);
  // surtidor rojo (capa de acrílico rojo) con el número 7 y la marca
  const r = new THREE.Shape();
  r.moveTo(-0.13, y0); r.lineTo(0.1, y0); r.lineTo(0.1, y0 + 0.33); r.quadraticCurveTo(0.1, y0 + 0.4, 0.03, y0 + 0.42);
  r.lineTo(-0.05, y0 + 0.42); r.quadraticCurveTo(-0.13, y0 + 0.4, -0.13, y0 + 0.33); r.closePath();
  const texRojo = pintar(512, 800, (c, w, h) => {
    c.fillStyle = '#d61a1f'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#121212'; c.fillRect(w * 0.3, h * 0.45, w * 0.6, h * 0.42);
    c.fillStyle = '#ffffff'; c.font = `bold ${h * 0.36}px Oswald, Arial Narrow, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText('7', w * 0.6, h * 0.67);
    c.save(); c.translate(w * 0.16, h * 0.42); c.rotate(-Math.PI / 2); c.font = `bold ${w * 0.13}px Oswald, Arial, sans-serif`; c.fillText('PETRONAN', 0, 0); c.restore();
  });
  const rojo = piezaImpresa(r, 0.03, M.acrilicoColor('#d61a1f'), texRojo, { w: 0.23, h: 0.42, x0: -0.13, y0 });
  rojo.position.set(0.0, 0, 0.032);
  g.add(rojo);
  // manguera dorada del surtidor hacia la bandera
  const curva = new THREE.CatmullRomCurve3([[0.0, y0 + 0.42, 0.05], [0.08, y0 + 0.47, 0.05], [0.2, y0 + 0.5, 0.05], [0.28, y0 + 0.52, 0.05]].map((p) => new THREE.Vector3(...p)));
  g.add(new THREE.Mesh(new THREE.TubeGeometry(curva, 40, 0.009, 10), mat.oro()));
  return g;
}

/* ---------- Trofeo Ficha de Póker ---------- */
function fichaPoker() {
  const g = new THREE.Group();
  const base = new THREE.Mesh(new RoundedBoxGeometry(0.34, 0.14, 0.2, 3, 0.012), mat.laca('#0b0b0c'));
  base.position.y = 0.07;
  const franja = new THREE.Mesh(new RoundedBoxGeometry(0.32, 0.018, 0.18, 2, 0.004), mat.oro(0.2));
  franja.position.y = 0.149;
  const tapa = new THREE.Mesh(new RoundedBoxGeometry(0.3, 0.02, 0.16, 2, 0.004), mat.laca('#0b0b0c'));
  tapa.position.y = 0.168;
  g.add(base, franja, tapa);
  // pie de acrílico transparente en cuello de botella
  const pie = new THREE.Shape();
  pie.moveTo(-0.11, 0.178); pie.lineTo(0.11, 0.178); pie.lineTo(0.1, 0.24); pie.quadraticCurveTo(0.05, 0.27, 0.05, 0.33); pie.lineTo(-0.05, 0.33);
  pie.quadraticCurveTo(-0.05, 0.27, -0.1, 0.24); pie.closePath();
  g.add(new THREE.Mesh(extruir(pie, 0.03, 0.004), acrilico()));
  // cartas detrás: as de picas (blanca) y negra con oveja
  const carta = (x, rot, fondo, dibujo) => {
    const tex = pintar(256, 360, (c, w, h) => {
      c.fillStyle = fondo; c.fillRect(0, 0, w, h); dibujo(c, w, h);
    });
    const m = new THREE.Mesh(new RoundedBoxGeometry(0.15, 0.21, 0.012, 2, 0.008), [mat.laca(fondo), mat.laca(fondo), mat.laca(fondo), mat.laca(fondo), caraImpresa(tex, { transparent: false }), mat.laca(fondo)]);
    m.position.set(x, 0.62, -0.02); m.rotation.z = rot;
    return m;
  };
  g.add(carta(-0.06, 0.18, '#f5f5f2', (c, w, h) => {
    c.fillStyle = '#111'; c.font = `bold ${h * 0.14}px Georgia, serif`; c.fillText('A', w * 0.08, h * 0.16);
    c.font = `${h * 0.4}px serif`; c.textAlign = 'center'; c.fillText('♠', w * 0.5, h * 0.65);
  }));
  g.add(carta(0.07, -0.12, '#141414', (c, w, h) => {
    c.fillStyle = '#f2f2f2'; c.beginPath(); c.ellipse(w * 0.5, h * 0.48, w * 0.28, h * 0.13, 0, 0, Math.PI * 2); c.fill();
    c.fillRect(w * 0.3, h * 0.55, w * 0.06, h * 0.14); c.fillRect(w * 0.62, h * 0.55, w * 0.06, h * 0.14);
    c.beginPath(); c.ellipse(w * 0.76, h * 0.42, w * 0.08, h * 0.06, 0, 0, Math.PI * 2); c.fill();
  }));
  // ficha: disco negro con canto de segmentos amarillos e impresión al centro
  const R = 0.16, yc = 0.47;
  const texFicha = pintar(1024, 1024, (c, w, h) => {
    c.fillStyle = '#121212'; c.beginPath(); c.arc(w / 2, h / 2, w / 2, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#f2c81c';
    for (let k = 0; k < 12; k++) { const a = (k / 12) * Math.PI * 2; c.save(); c.translate(w / 2, h / 2); c.rotate(a); c.fillRect(-w * 0.04, -h * 0.5, w * 0.08, h * 0.11); c.restore(); }
    c.strokeStyle = '#f2c81c'; c.lineWidth = 8; c.beginPath(); c.arc(w / 2, h / 2, w * 0.33, 0, Math.PI * 2); c.stroke();
    c.fillStyle = '#f2f2f2'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.strokeStyle = '#f2f2f2'; c.lineWidth = 10;
    c.beginPath(); c.moveTo(w * 0.42, h * 0.3); c.lineTo(w * 0.58, h * 0.44); c.moveTo(w * 0.58, h * 0.3); c.lineTo(w * 0.42, h * 0.44); c.stroke();
    c.font = `600 ${h * 0.06}px Oswald, Arial, sans-serif`; c.fillText('CARIBBEAN', w / 2, h * 0.52); c.fillText('POKER', w / 2, h * 0.59);
    c.font = `500 ${h * 0.035}px Poppins, Arial, sans-serif`; c.fillText('■ CLSOP', w / 2, h * 0.68);
  });
  const ficha = new THREE.Group();
  const canto = new THREE.Mesh(new THREE.CylinderGeometry(R, R, 0.035, 72), mat.laca('#121212'));
  canto.rotation.x = Math.PI / 2;
  ficha.add(canto);
  for (const z of [1, -1]) {
    const cara = new THREE.Mesh(new THREE.CircleGeometry(R * 0.995, 72), caraImpresa(texFicha, { transparent: false }));
    cara.position.z = z * 0.0177; if (z < 0) cara.rotation.y = Math.PI;
    ficha.add(cara);
  }
  ficha.position.y = yc;
  g.add(ficha);
  return g;
}

/* ---------- Cinta de medalla (dos tramos en V desde la argolla) ---------- */
function cinta(colores, { largo = 0.55, ancho = 0.07, abre = 0.14 } = {}) {
  const tex = pintar(64, 16, (c, w) => { colores.forEach((col, k) => { c.fillStyle = col; c.fillRect((k * w) / colores.length, 0, w / colores.length + 1, 16); }); });
  const m = new THREE.MeshPhysicalMaterial({ map: tex, roughness: 0.55, sheen: 1, sheenRoughness: 0.4, sheenColor: new THREE.Color('#ffffff'), side: THREE.DoubleSide });
  const g = new THREE.Group();
  for (const lado of [1, -1]) {
    const geo = new THREE.PlaneGeometry(ancho, largo, 1, 12);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) { const t = (pos.getY(i) + largo / 2) / largo; pos.setZ(i, -Math.sin(t * Math.PI) * 0.03); }
    geo.computeVertexNormals();
    const p = new THREE.Mesh(geo, m);
    p.rotation.z = -lado * Math.atan2(abre, largo);
    p.position.set(lado * abre / 2, largo / 2, 0);
    g.add(p);
  }
  return g;
}
// argolla
const argolla = (r, material) => new THREE.Mesh(new THREE.TorusGeometry(r, r * 0.22, 8, 24), material);

/* ---------- Medalla de madera: voleibol femenino, grabada a láser ---------- */
function medallaMadera() {
  const g = new THREE.Group();
  const s = new THREE.Shape();
  s.absarc(0.03, 0, 0.24, -Math.PI * 0.95, Math.PI * 0.75, false);
  // silueta de la jugadora que sobresale a la izquierda (cabeza, brazo en remate y torso)
  s.bezierCurveTo(-0.16, 0.2, -0.2, 0.24, -0.24, 0.27);
  s.absarc(-0.25, 0.23, 0.045, 0.6, Math.PI * 1.6, false);
  s.bezierCurveTo(-0.3, 0.12, -0.33, 0.05, -0.29, -0.04);
  s.bezierCurveTo(-0.3, -0.1, -0.27, -0.14, -0.2, -0.06);
  s.closePath();
  const tex = pintar(1024, 1024, (c, w, h) => {
    c.fillStyle = '#d7aa72'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 70; i++) { c.strokeStyle = `rgba(150,95,45,${0.05 + Math.random() * 0.12})`; c.lineWidth = 1 + Math.random() * 3; c.beginPath(); const y = Math.random() * h; c.moveTo(0, y); c.bezierCurveTo(w * 0.3, y + 20, w * 0.6, y - 20, w, y + 10); c.stroke(); }
    c.fillStyle = '#5a3418'; c.textAlign = 'center';
    c.font = `italic 700 ${h * 0.075}px Oswald, Arial Narrow, sans-serif`;
    c.fillText('III TORNEO', w * 0.62, h * 0.3); c.fillText('VOLEIBOL', w * 0.62, h * 0.39); c.fillText('FEMENINO', w * 0.62, h * 0.48);
    c.font = `italic 700 ${h * 0.09}px Oswald, Arial, sans-serif`; c.fillText('2019', w * 0.7, h * 0.64);
    c.fillRect(w * 0.42, h * 0.72, w * 0.42, h * 0.08); c.fillStyle = '#d7aa72'; c.font = `italic 700 ${h * 0.06}px Oswald, Arial, sans-serif`; c.fillText('CAMPEÓN', w * 0.63, h * 0.78);
    // jugadora grabada en negativo a la izquierda y balón
    c.fillStyle = '#5a3418'; c.beginPath(); c.arc(w * 0.3, h * 0.55, w * 0.07, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#d7aa72'; c.lineWidth = 6; c.strokeStyle = '#d7aa72'; c.beginPath(); c.arc(w * 0.3, h * 0.55, w * 0.05, 0, Math.PI * 1.4); c.stroke();
  });
  const pieza = piezaImpresa(s, 0.025, mat.madera('natural', 0.5), tex, { w: 0.6, h: 0.6, x0: -0.33, y0: -0.3, bisel: 0.002 });
  pieza.position.y = 0.3;
  g.add(pieza);
  const a = argolla(0.02, mat.plata()); a.position.set(0.03, 0.56, 0); g.add(a);
  const c = cinta(['#f0a716', '#f6b52a', '#f0a716'], { ancho: 0.09 }); c.position.set(0.03, 0.57, -0.01); g.add(c);
  return g;
}

/* ---------- Medallas de acrílico: cinco diseños en fila con sus cintas ---------- */
function medallasAcrilico() {
  const g = new THREE.Group();
  const disenos = [
    { cinta: ['#111', '#222', '#111'], borde: 'engranaje', fondo: '#f2c81c', texto: ['1er Lugar'], dibujo: 'bici' },
    { cinta: ['#111', '#2a2a2a', '#111'], fondo: null, texto: ['LO RUN', 'FITNESS'], tinta: '#dfe6ee' },
    { cinta: ['#127a3a', '#169445', '#127a3a'], fondo: null, texto: ['EQUI-CLUB', 'ADOTAINA'], tinta: '#127a3a', dibujo: 'caballo' },
    { cinta: ['#1f3fbf', '#2a52d6', '#1f3fbf'], fondo: null, texto: ['3ER TORNEO', 'LIGA', '3MEN2', '2017'], tinta: '#1f3fbf' },
    { cinta: ['#f0a716', '#f6b52a', '#f0a716'], fondo: null, texto: ['FITNESS', 'WOMEN', 'RUN 5K'], tinta: '#dfe6ee' }
  ];
  disenos.forEach((d, k) => {
    const m = new THREE.Group();
    const R = 0.2;
    let s;
    if (d.borde === 'engranaje') {
      s = new THREE.Shape();
      const n = 20;
      for (let i = 0; i <= n * 2; i++) { const a = (i / (n * 2)) * Math.PI * 2; const r = i % 2 ? R : R * 0.9; i ? s.lineTo(Math.cos(a) * r, Math.sin(a) * r) : s.moveTo(Math.cos(a) * r, Math.sin(a) * r); }
    } else { s = new THREE.Shape(); s.absarc(0, 0, R, 0, Math.PI * 2); }
    const tex = pintar(512, 512, (c, w, h) => {
      c.clearRect(0, 0, w, h);
      if (d.fondo) { c.fillStyle = d.fondo; c.beginPath(); c.arc(w / 2, h / 2, w / 2, 0, Math.PI * 2); c.fill(); c.fillStyle = '#ffffff'; c.beginPath(); c.arc(w / 2, h / 2, w * 0.36, 0, Math.PI * 2); c.fill(); }
      c.fillStyle = d.tinta || '#111'; c.strokeStyle = d.tinta || '#111'; c.lineWidth = 8; c.textAlign = 'center';
      if (d.dibujo === 'bici') { for (const x of [0.38, 0.62]) { c.beginPath(); c.arc(w * x, h * 0.5, w * 0.09, 0, Math.PI * 2); c.stroke(); } c.beginPath(); c.moveTo(w * 0.38, h * 0.5); c.lineTo(w * 0.5, h * 0.4); c.lineTo(w * 0.62, h * 0.5); c.stroke(); c.beginPath(); c.arc(w * 0.52, h * 0.3, w * 0.03, 0, Math.PI * 2); c.fill(); }
      if (d.dibujo === 'caballo') { c.beginPath(); c.ellipse(w * 0.5, h * 0.5, w * 0.16, h * 0.06, 0, 0, Math.PI * 2); c.fill(); c.fillRect(w * 0.38, h * 0.52, 8, h * 0.12); c.fillRect(w * 0.6, h * 0.52, 8, h * 0.12); c.beginPath(); c.ellipse(w * 0.68, h * 0.42, w * 0.05, h * 0.03, -0.6, 0, Math.PI * 2); c.fill(); }
      const n = d.texto.length;
      d.texto.forEach((t, i) => {
        c.font = `italic 700 ${h * (n > 3 ? 0.1 : 0.12)}px Oswald, Arial, sans-serif`;
        const y = d.dibujo ? h * (0.28 + i * 0.5) : h * (0.5 + (i - (n - 1) / 2) * (n > 3 ? 0.12 : 0.15)) + h * 0.04;
        c.fillText(t, w / 2, y);
      });
    });
    m.add(piezaImpresa(s, 0.016, acrilico(), tex, { w: R * 2, h: R * 2, x0: -R, y0: -R, bisel: 0.003 }));
    const a = argolla(0.018, mat.plata()); a.position.y = R + 0.015; m.add(a);
    const c = cinta(d.cinta, { largo: 0.42, ancho: 0.07, abre: 0.1 }); c.position.set(0, R + 0.03, -0.01); m.add(c);
    m.position.set((k - 2) * 0.46, R, 0);
    m.rotation.y = (k - 2) * -0.05;
    g.add(m);
  });
  return g;
}

/* ---------- Medallas de metal: borde de laureles, insertos y cinta tricolor ---------- */
function medallasMetal() {
  const g = new THREE.Group();
  const tipos = [
    { metal: 'oro', inserto: 'basket' },
    { metal: 'laton', inserto: 'liso' },
    { metal: 'oro', inserto: 'color' }
  ];
  tipos.forEach((t, k) => {
    const m = new THREE.Group();
    const R = 0.22;
    const material = t.metal === 'oro' ? mat.oro(0.2) : conReflejo(new THREE.MeshPhysicalMaterial({ color: '#c9a560', metalness: 1, roughness: 0.32 }), 1.2);
    // disco con borde de laureles en relieve (torno con relieve angular)
    const pts = [[0.001, -0.012], [R * 0.72, -0.012], [R * 0.74, -0.02], [R, -0.018], [R * 1.01, 0], [R, 0.018], [R * 0.74, 0.02], [R * 0.72, 0.012], [0.001, 0.012]];
    const disco = new THREE.Mesh(new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), 96), material);
    disco.rotation.x = Math.PI / 2;
    m.add(disco);
    for (let i = 0; i < 26; i++) {
      for (const z of [1, -1]) {
        const a = (i / 26) * Math.PI * 2;
        const hoja = new THREE.Mesh(new THREE.SphereGeometry(1, 10, 8), material);
        hoja.scale.set(R * 0.09, R * 0.035, R * 0.02);
        hoja.position.set(Math.cos(a) * R * 0.86, Math.sin(a) * R * 0.86, z * 0.021);
        hoja.rotation.z = a + Math.PI / 2 + 0.5;
        m.add(hoja);
      }
    }
    const tex = pintar(512, 512, (c, w, h) => {
      if (t.inserto === 'basket') {
        c.fillStyle = '#f6f6f6'; c.fillRect(0, 0, w, h);
        c.fillStyle = '#111'; c.beginPath(); c.moveTo(w * 0.2, h * 0.3); c.lineTo(w * 0.8, h * 0.3); c.lineTo(w * 0.78, h * 0.62); c.lineTo(w * 0.5, h * 0.82); c.lineTo(w * 0.22, h * 0.62); c.closePath(); c.fill();
        c.fillStyle = '#d42020'; c.beginPath(); c.arc(w * 0.5, h * 0.53, w * 0.15, 0, Math.PI * 2); c.fill();
        c.strokeStyle = '#111'; c.lineWidth = 5; c.beginPath(); c.moveTo(w * 0.35, h * 0.53); c.lineTo(w * 0.65, h * 0.53); c.moveTo(w * 0.5, h * 0.38); c.lineTo(w * 0.5, h * 0.68); c.stroke();
        c.save(); c.translate(w / 2, h / 2); c.rotate(-0.35); c.fillStyle = '#111'; c.font = `italic 800 ${h * 0.09}px Oswald, Arial, sans-serif`; c.textAlign = 'center'; c.fillText('BASKETBALL', 0, -h * 0.28); c.restore();
      } else if (t.inserto === 'color') {
        const cols = ['#f2c81c', '#1f9a3a', '#1f5fd0', '#f2c81c', '#1f9a3a', '#e8e8e8', '#1f5fd0', '#f2c81c'];
        cols.forEach((col, i) => { c.fillStyle = col; c.beginPath(); c.moveTo(w / 2, h / 2); c.arc(w / 2, h / 2, w / 2, (i / 8) * Math.PI * 2, ((i + 1) / 8) * Math.PI * 2); c.fill(); });
        c.fillStyle = '#ffffff'; c.beginPath(); c.arc(w / 2, h / 2, w * 0.16, 0, Math.PI * 2); c.fill();
      } else {
        c.fillStyle = '#c9a560'; c.fillRect(0, 0, w, h);
        c.fillStyle = '#5a4520'; c.textAlign = 'center'; c.font = `${h * 0.09}px "EB Garamond", Georgia, serif`;
        ['LESAU', 'MVP', 'Torneo Nacional', 'de Asociaciones', '12/12/2017'].forEach((l, i) => c.fillText(l, w / 2, h * (0.3 + i * 0.12)));
      }
    });
    const cara = new THREE.Mesh(new THREE.CircleGeometry(R * 0.72, 64), new THREE.MeshPhysicalMaterial({ map: tex, roughness: t.inserto === 'liso' ? 0.35 : 0.15, metalness: t.inserto === 'liso' ? 1 : 0, clearcoat: 1, envMap: material.envMap, envMapIntensity: 1 }));
    cara.position.z = 0.0125;
    m.add(cara);
    const a = argolla(0.02, material); a.position.y = R + 0.02; m.add(a);
    const c = cinta(['#c4161c', '#f4f4f4', '#1d3f9e'], { largo: 0.5, ancho: 0.08, abre: 0.12 }); c.position.set(0, R + 0.035, -0.01); m.add(c);
    m.position.set((k - 1) * 0.5, R, 0);
    g.add(m);
  });
  return g;
}

export const OTROS = {
  'trofeo-bandera-meta': banderaMeta,
  'trofeo-ficha-poker': fichaPoker,
  'medallas-de-madera': medallaMadera,
  'medallas-de-acrilico': medallasAcrilico,
  'medallas-de-metal': medallasMetal
};
