import { iniciarEstuche } from './estuche.js';
import { fuentesListas } from './grabado.js';
import { crearPersonalizador } from './personalizador.js';

const pasos = [...document.querySelectorAll('.pers-paso')];
pasos.forEach((paso, i) => {
  paso.addEventListener('toggle', () => {
    if (paso.open) pasos.forEach((otro) => { if (otro !== paso) otro.open = false; });
  });
  paso.querySelector('.pers-siguiente')?.addEventListener('click', () => {
    pasos[i + 1].open = true;
    pasos[i + 1].querySelector('summary').focus();
  });
});
const actualizarResumen = () => {
  const forma = document.querySelector('#pers-formas [aria-pressed="true"] span')?.textContent;
  const color = document.querySelector('#pers-colores [aria-pressed="true"]')?.getAttribute('aria-label');
  const letra = document.querySelector('#pers-letras [aria-pressed="true"]');
  if (forma && color) document.getElementById('resumen-forma').textContent = `${forma} · ${color}`;
  if (letra) document.getElementById('resumen-letra').textContent = letra.childNodes[1]?.textContent.trim() || '';
};
for (const id of ['pers-formas', 'pers-colores', 'pers-letras']) {
  document.getElementById(id).addEventListener('click', actualizarResumen);
}
iniciarEstuche();
await fuentesListas();
crearPersonalizador();
actualizarResumen();
