// Página de personalizados: forma, color, letra, texto y logo, con la vista previa grabándose en 3D.
import gsap from 'gsap';
import { reducirMovimiento } from '../config.js';
import { iniciarComun } from '../comun.js';
import { fuentesListas } from '../grabado.js';

iniciarComun({ pagina: 'personalizados' });

// las letras de grabado se piden en paralelo con el motor 3D; el panel ya se puede usar mientras tanto
const [{ crearPersonalizador }] = await Promise.all([import('../personalizador.js'), fuentesListas()]);
crearPersonalizador();
if (!reducirMovimiento) gsap.fromTo('#lienzo-pers', { opacity: 0 }, { opacity: 1, duration: 1.2, ease: 'power2.out' });
