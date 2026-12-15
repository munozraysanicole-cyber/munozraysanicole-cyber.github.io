import { crearCatalogo } from './catalogo.js';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger.js';
import { iniciarFicha, abrirFicha } from './detalle.js';
import { iniciarEstuche } from './estuche.js';
import { CATEGORIAS } from './config.js';

gsap.registerPlugin(ScrollTrigger);
const bloquearScroll = () => { document.body.style.overflow = 'hidden'; };
const restaurarScroll = () => {
  if (document.getElementById('ficha').hidden && document.getElementById('estuche').hidden) document.body.style.overflow = '';
};
iniciarEstuche({ alAbrir: bloquearScroll, alCerrar: restaurarScroll });
iniciarFicha({ alAbrir: bloquearScroll, alCerrar: restaurarScroll });
const catalogo = crearCatalogo({ alAbrir: abrirFicha });
const categoria = new URLSearchParams(location.search).get('categoria');
if (categoria && Object.hasOwn(CATEGORIAS, categoria)) catalogo.filtrar(categoria);
