// Capas compartidas por todas las páginas: ficha de producto, estuche de cotización y aviso.
// Se insertan una sola vez al importar este módulo; estuche.js y detalle.js lo importan primero
// porque buscan sus elementos al cargarse.
const FICHA = `
  <div class="ficha" id="ficha" role="dialog" aria-modal="true" aria-labelledby="ficha-nombre" hidden>
    <div class="ficha-escena">
      <canvas class="lienzo" id="lienzo-ficha" aria-label="Pieza en 3D, arrastra para girarla"></canvas>
      <img class="ficha-foto" id="ficha-foto" alt="" hidden>
      <div class="ficha-vistas" role="tablist" aria-label="Vista">
        <button type="button" role="tab" id="vista-3d" aria-selected="true">360°</button>
        <button type="button" role="tab" id="vista-foto" aria-selected="false">Foto real</button>
      </div>
      <p class="ficha-nota" id="ficha-nota"></p>
    </div>
    <div class="ficha-panel">
      <button class="cerrar" id="ficha-cerrar" type="button" aria-label="Cerrar la ficha">Cerrar</button>
      <p class="ficha-coleccion" id="ficha-coleccion"></p>
      <h2 class="ficha-nombre" id="ficha-nombre"></h2>
      <p class="ficha-desc" id="ficha-desc"></p>
      <div class="ficha-bloque" id="ficha-bloque-medidas">
        <h3>Medida</h3>
        <div class="chips" id="ficha-medidas"></div>
      </div>
      <div class="ficha-bloque" id="ficha-bloque-colores">
        <h3>Color <span id="ficha-color-nombre"></span></h3>
        <div class="muestras grandes" id="ficha-colores"></div>
      </div>
      <div class="ficha-bloque">
        <label for="ficha-texto"><h3>Texto a grabar <span>opcional</span></h3></label>
        <textarea id="ficha-texto" rows="2" placeholder="Nombre del homenajeado y dedicatoria"></textarea>
      </div>
      <div class="ficha-compra">
        <div class="cantidad" role="group" aria-label="Cantidad">
          <button type="button" id="cant-menos" aria-label="Quitar una">−</button>
          <output id="cant-valor">1</output>
          <button type="button" id="cant-mas" aria-label="Añadir una">+</button>
        </div>
        <button class="boton boton-oro" id="ficha-estuche" type="button">Añadir al estuche</button>
      </div>
      <ul class="garantias">
        <li>Prueba digital gratis antes de producir</li>
        <li>Fabricado y grabado en nuestro taller</li>
        <li>Entrega coordinada para la fecha de tu evento</li>
      </ul>
    </div>
  </div>`;

const ESTUCHE = `
  <aside class="estuche" id="estuche" aria-labelledby="estuche-titulo" hidden>
    <div class="estuche-velo" id="estuche-velo"></div>
    <div class="estuche-caja" role="dialog" aria-modal="true" aria-labelledby="estuche-titulo">
      <div class="estuche-cabeza">
        <h2 id="estuche-titulo">Tu estuche</h2>
        <button class="cerrar" id="estuche-cerrar" type="button" aria-label="Cerrar el estuche">Cerrar</button>
      </div>
      <div class="estuche-paso" id="paso-lista">
        <ul class="estuche-lista" id="estuche-lista"></ul>
        <div class="estuche-vacio" id="estuche-vacio">
          <p>Tu estuche está vacío.</p>
          <p>Elige una pieza de las colecciones o diseña una en Personalizados.</p>
        </div>
        <div class="estuche-pie">
          <p class="estuche-resumen" id="estuche-resumen"></p>
          <button class="boton boton-oro" id="estuche-continuar" type="button">Solicitar cotización</button>
        </div>
      </div>
      <form class="estuche-paso" id="paso-datos" hidden>
        <p class="estuche-explica">Te respondemos por WhatsApp con el precio y la fecha de entrega. No se cobra nada todavía.</p>
        <label for="dato-nombre">Tu nombre</label>
        <input id="dato-nombre" required autocomplete="name">
        <label for="dato-empresa">Empresa o institución <span>opcional</span></label>
        <input id="dato-empresa" autocomplete="organization">
        <label for="dato-fecha">Fecha del evento</label>
        <input id="dato-fecha" type="date">
        <label for="dato-notas">Notas <span>opcional</span></label>
        <textarea id="dato-notas" rows="2"></textarea>
        <div class="estuche-pie">
          <button class="boton boton-linea" id="datos-volver" type="button">Volver</button>
          <button class="boton boton-oro" type="submit">Preparar mensaje</button>
        </div>
      </form>
      <div class="estuche-paso" id="paso-listo" hidden>
        <div class="sello" aria-hidden="true"><span>G</span></div>
        <h3>Tu pedido está listo</h3>
        <p class="estuche-explica">Así llegará a Gravotech. Ábrelo en WhatsApp y envíalo.</p>
        <pre class="mensaje-wa" id="mensaje-wa"></pre>
        <div class="estuche-pie">
          <button class="boton boton-linea" id="copiar-pedido" type="button">Copiar pedido</button>
          <a class="boton boton-oro" id="enviar-wa" href="#" target="_blank" rel="noopener">Abrir en WhatsApp</a>
        </div>
      </div>
    </div>
  </aside>`;

const AVISO = '<div class="aviso" id="aviso" role="status" aria-live="polite"></div>';

for (const [id, html] of [['ficha', FICHA], ['estuche', ESTUCHE], ['aviso', AVISO]]) {
  if (!document.getElementById(id)) document.body.insertAdjacentHTML('beforeend', html);
}
