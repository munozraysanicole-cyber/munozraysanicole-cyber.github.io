// Formulario de contacto: arma el mensaje y lo abre en WhatsApp (el sitio no tiene servidor de correo).
const formulario = document.getElementById('formulario-contacto');
const aviso = document.getElementById('contacto-error');

formulario?.addEventListener('submit', (evento) => {
  evento.preventDefault();
  const datos = new FormData(formulario);
  const valor = (campo) => String(datos.get(campo) || '').trim();
  const nombre = [valor('nombre'), valor('apellido')].filter(Boolean).join(' ');
  const mensaje = valor('mensaje');

  if (!valor('nombre') || !mensaje) {
    aviso.hidden = false;
    formulario.querySelector(valor('nombre') ? '[name="mensaje"]' : '[name="nombre"]').focus();
    return;
  }
  aviso.hidden = true;

  const lineas = [
    'Hola Gravotech, quiero hacer una consulta.',
    '',
    `Nombre: ${nombre}`,
    valor('empresa') ? `Empresa: ${valor('empresa')}` : null,
    valor('telefono') ? `Teléfono: ${valor('telefono')}` : null,
    valor('correo') ? `Correo: ${valor('correo')}` : null,
    '',
    mensaje,
  ];

  const texto = lineas.filter((linea) => linea !== null).join('\n');
  window.open(`https://wa.me/18297224461?text=${encodeURIComponent(texto)}`, '_blank', 'noopener');
});
