// Página del taller: cómo se hace cada pieza, quiénes ya las entregaron y cómo escribirnos.
import { CLIENTES } from '../config.js';
import { iniciarComun } from '../comun.js';
import { marquesina } from '../ui.js';

iniciarComun({ pagina: 'taller' });
marquesina(CLIENTES);
