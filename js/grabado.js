// Dibuja el texto grabado de una pieza sobre un canvas. Lo usan los modelos 3D y el personalizador.
import { LETRAS } from './config.js';
import { fuentesGrabado } from './fuentes.js';

const envolver = (ctx, texto, ancho) => {
  const palabras = String(texto).split(/\s+/).filter(Boolean);
  const lineas = [];
  let linea = '';
  for (const p of palabras) {
    const prueba = linea ? `${linea} ${p}` : p;
    if (ctx.measureText(prueba).width > ancho && linea) { lineas.push(linea); linea = p; } else linea = prueba;
  }
  if (linea) lineas.push(linea);
  return lineas;
};

export const TEXTO_BASE = {
  titulo: 'Reconocimiento a',
  nombre: 'Mariela Guzmán',
  frase: 'Por su desempeño sobresaliente y su compromiso con el equipo durante 2026.',
  pie: 'Santo Domingo, R.D., octubre 2026',
  letra: 'clasica',
  logo: null
};

// estilo: 'escarcha' (blanco esmerilado sobre acrílico) u 'oro' (dorado sobre placa)
export function dibujarGrabado(canvas, datos = {}, estilo = 'escarcha') {
  const d = { ...TEXTO_BASE, ...datos };
  const ctx = canvas.getContext('2d');
  const W = canvas.width, H = canvas.height, u = W / 300;
  ctx.clearRect(0, 0, W, H);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  const oscuro = estilo === 'oscuro';
  const tinta = oscuro ? 'rgba(48, 34, 12, 0.92)' : estilo === 'oro' ? 'rgba(240, 214, 150, 0.98)' : 'rgba(240, 246, 252, 0.96)';
  const brillo = oscuro ? 'rgba(0, 0, 0, 0)' : estilo === 'oro' ? 'rgba(255, 220, 150, 0.5)' : 'rgba(150, 225, 245, 0.55)';
  const sec = oscuro ? 'rgba(48, 34, 12, 0.85)' : estilo === 'oro' ? 'rgba(232, 205, 140, 0.9)' : 'rgba(232, 240, 248, 0.85)';
  ctx.fillStyle = tinta;
  ctx.shadowColor = brillo;
  ctx.shadowBlur = 4 * u;

  const cx = W / 2;
  let y = H * 0.1;

  if (d.logo) {
    const lh = H * 0.13, lw = Math.min(W * 0.5, lh * (d.logo.width / d.logo.height));
    const lhh = lw * (d.logo.height / d.logo.width);
    ctx.save();
    ctx.shadowBlur = 0;
    ctx.globalAlpha = 0.95;
    ctx.drawImage(d.logo, cx - lw / 2, y, lw, lhh);
    ctx.restore();
    y += lhh + 14 * u;
  } else {
    y += 10 * u;
  }

  const letra = LETRAS[d.letra] || LETRAS.clasica;
  ctx.font = `500 ${12 * u}px "Jost", "Futura", sans-serif`;
  y += 12 * u;
  ctx.fillText(d.titulo, cx, y);

  let s = 30 * u * letra.escala;
  const fuente = (t) => `${letra.peso} ${t}px ${letra.familia}`;
  const nombre = letra.mayusculas ? d.nombre.toUpperCase() : d.nombre;
  ctx.font = fuente(s);
  let lineas = envolver(ctx, nombre, W * 0.84);
  while ((lineas.length > 2 || lineas.some((l) => ctx.measureText(l).width > W * 0.86)) && s > 12 * u) {
    s -= 1.5 * u; ctx.font = fuente(s); lineas = envolver(ctx, nombre, W * 0.84);
  }
  for (const l of lineas) { y += s * 1.18; ctx.fillText(l, cx, y); }

  y += 14 * u;
  ctx.shadowBlur = 0;
  ctx.strokeStyle = oscuro ? 'rgba(48, 34, 12, 0.7)' : estilo === 'oro' ? 'rgba(240, 214, 150, 0.8)' : 'rgba(205, 178, 122, 0.85)';
  ctx.lineWidth = 1 * u;
  ctx.beginPath();
  ctx.moveTo(cx - 38 * u, y); ctx.lineTo(cx - 6 * u, y); ctx.moveTo(cx + 6 * u, y); ctx.lineTo(cx + 38 * u, y);
  ctx.stroke();
  ctx.fillStyle = oscuro ? 'rgba(48, 34, 12, 0.9)' : estilo === 'oro' ? 'rgba(240, 214, 150, 0.95)' : 'rgba(205, 178, 122, 0.95)';
  ctx.beginPath(); ctx.arc(cx, y, 2 * u, 0, Math.PI * 2); ctx.fill();

  ctx.fillStyle = sec;
  ctx.shadowBlur = 3 * u;
  ctx.font = `400 ${11.5 * u}px "Jost", "Futura", sans-serif`;
  y += 6 * u;
  for (const l of envolver(ctx, d.frase, W * 0.74).slice(0, 4)) { y += 16 * u; ctx.fillText(l, cx, y); }

  ctx.font = `400 ${9.5 * u}px "Jost", "Futura", sans-serif`;
  ctx.globalAlpha = 0.8;
  ctx.fillText(d.pie, cx, H * 0.95);
  ctx.globalAlpha = 1;
  ctx.shadowBlur = 0;
}

export async function fuentesListas() {
  await fuentesGrabado();
  if (!document.fonts?.load) return;
  const lista = ['600 20px "Bodoni Moda"', '400 20px "Pinyon Script"', '600 20px "Cinzel"', '500 20px "Jost"', '600 20px "Jost"', '400 20px "Jost"', '600 20px "Cinzel"'];
  await Promise.all(lista.map((f) => document.fonts.load(f).catch(() => null)));
}
