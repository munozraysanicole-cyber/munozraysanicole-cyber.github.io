import { iniciarEstuche } from './estuche.js';

iniciarEstuche({
  alAbrir: () => { document.body.style.overflow = 'hidden'; },
  alCerrar: () => { document.body.style.overflow = ''; },
});
