try {
  const articulos = JSON.parse(localStorage.getItem('gravotech-estuche-v1') || '[]');
  document.querySelectorAll('[data-carrito-contador]').forEach((contador) => {
    contador.textContent = String(articulos.reduce((total, articulo) => total + (Number(articulo.cantidad) || 0), 0));
  });
} catch { /* El contador permanece en cero si el almacenamiento no está disponible. */ }
