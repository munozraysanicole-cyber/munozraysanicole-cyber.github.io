// Número publicado en gravotechrd.com (829-722-4461). Cambiar aquí si el equipo usa otro.
export const WHATSAPP = '18297224461';

// Si se consigue un modelo 3D escaneado o hecho con IA de la copa principal, poner aquí su ruta
// (por ejemplo 'img/modelos/copa-principal.glb') y reemplaza al modelo procedural.
export const MODELO_PRINCIPAL_GLB = null;

export const COLECCIONES = {
  constelaciones: { nombre: 'Constelaciones', nota: 'Diseños con estrellas y círculos para reconocer el talento y la innovación.' },
  cumbres: { nombre: 'Cumbres', nota: 'Piezas altas y verticales para metas superadas, ventas y liderazgo.' },
  elementos: { nombre: 'Elementos', nota: 'Llamas, olas y velas: formas con movimiento para equipos y reconocimientos creativos.' },
  gemas: { nombre: 'Gemas', nota: 'Diseños inspirados en piedras preciosas y piezas de acrílico de dos tonos para reconocer a líderes y aliados.' },
  legado: { nombre: 'Legado', nota: 'Placas en madera preciosa y marcos con terciopelo para años de servicio y homenajes.' },
  podio: { nombre: 'Copas y trofeos', nota: 'Copas, trofeos de columnas y medallas para torneos y competencias.' },
  taller: { nombre: 'Taller', nota: 'Sellos, señalización y artículos promocionales hechos a la medida.' },
  logocut: { nombre: 'Logo Cut', nota: 'Envíanos tu logo y lo convertimos en un reconocimiento cortado a la forma de tu marca.' }
};

// Categorías del catálogo de gravotechrd.com, en el orden del menú.
export const CATEGORIAS = {
  'reconocimientos-acrilico': { nombre: 'Reconocimientos en acrílico', portada: 'reconocimiento-casiopea' },
  'trofeos-copas-medallas': { nombre: 'Trofeos, copas y medallas', portada: 'trofeos-de-4-columnas' },
  placas: { nombre: 'Placas', portada: 'placa-imperial' },
  sellos: { nombre: 'Sellos', portada: 'sellos-fecheros' },
  'letreros-acrilicos': { nombre: 'Señales y letreros', portada: 'seguridad-industrial' },
  'articulos-promocionales': { nombre: 'Artículos promocionales', portada: 'articulos-promocionales' },
  // Logo Cut: el cliente envía su logo y lo convertimos en un reconocimiento cortado a la forma de su marca
  logocut: { nombre: 'Logo Cut', portada: 'reconocimiento-avion' }
};

// Categorías que por ahora se muestran solo con su foto real (sin 360° ni vista 3D); el 3D llegará en una
// actualización. Para devolverles el 3D, quitarlas de esta lista.
export const CATEGORIAS_SIN_3D = new Set(['sellos', 'letreros-acrilicos', 'articulos-promocionales']);

// Colores tal como aparecen en las fichas de Gravotech.
export const COLORES = {
  transparente: { nombre: 'Transparente', hex: '#cfe3ee', metal: '#e8f2f8' },
  dorado: { nombre: 'Dorado', hex: '#d6b06a', metal: '#f4c66a' },
  rojo: { nombre: 'Rojo', hex: '#b3202c', metal: '#c0202e' },
  verde: { nombre: 'Verde', hex: '#1d7a4a', metal: '#1c8a52' },
  azul: { nombre: 'Azul', hex: '#1e4fbf', metal: '#1f5ad8' },
  amarillo: { nombre: 'Amarillo', hex: '#e7b928', metal: '#f2c02a' },
  negro: { nombre: 'Negro', hex: '#16181d', metal: '#202329' },
  gris: { nombre: 'Gris', hex: '#7b848f', metal: '#8d96a1' },
  plateado: { nombre: 'Plateado', hex: '#c7ccd4', metal: '#e4e7eb' },
  bronce: { nombre: 'Bronce', hex: '#a3683a', metal: '#c98550' }
};

// Letras que Gravotech ya usa en sus grabados: mayúsculas romanas en los encabezados,
// serif clásica, caligrafía para los nombres y una sans para textos largos.
export const LETRAS = {
  romana: { nombre: 'Romana', muestra: 'Aa', familia: '"Cinzel", Georgia, serif', peso: 600, escala: 0.82, mayusculas: true },
  clasica: { nombre: 'Clásica', muestra: 'Aa', familia: '"Bodoni Moda", Didot, Georgia, serif', peso: 600, escala: 1 },
  caligrafica: { nombre: 'Caligráfica', muestra: 'Aa', familia: '"Pinyon Script", "Snell Roundhand", cursive', peso: 400, escala: 1.3 },
  moderna: { nombre: 'Moderna', muestra: 'Aa', familia: '"Jost", "Futura", sans-serif', peso: 600, escala: 0.9 }
};

export const reducirMovimiento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Foto pequeña (480 px) para rejillas, menús y estuche; la de 800 px queda para la ficha y los modelos 3D.
export const miniatura = (src) => (src || '').replace('img/productos/', 'img/productos/mini/');

// Empresas que ya entregaron reconocimientos de Gravotech (marquesina de inicio y del taller)
export const CLIENTES = [
  ['img/clientes/sunscape.jpg', 'Sunscape'], ['img/clientes/bepensa.png', 'Bepensa'], ['img/clientes/conaleche.png', 'Conaleche'],
  ['img/clientes/multiquimica.webp', 'Multiquímica'], ['img/clientes/sanmiguel.png', 'San Miguel'], ['img/clientes/comet.png', 'Comet'],
  ['img/clientes/dominico.png', 'Domínico'], ['img/clientes/matahambre.jpg', 'Matahambre'], ['img/clientes/ole.jpg', 'Olé'],
  ['img/clientes/ray.jpg', 'Ray'], ['img/clientes/baccessory.jpeg', 'B Accessory'], ['img/clientes/cooproenf.jpeg', 'Cooproenf']
];

// Páginas del sitio
export const PAGINAS = {
  inicio: '/',
  colecciones: '/colecciones',
  personalizados: '/personalizados',
  taller: '/taller'
};
