const clientes = [
  ['sunscape.jpg', 'Sunscape'], ['bepensa.png', 'Bepensa'], ['conaleche.png', 'Conaleche'],
  ['multiquimica.webp', 'Multiquímica'], ['sanmiguel.png', 'San Miguel'], ['comet.png', 'Comet'],
  ['dominico.png', 'Domínico'], ['matahambre.jpg', 'Matahambre'], ['ole.jpg', 'Olé'],
  ['ray.jpg', 'Ray'], ['baccessory.jpeg', 'B Accessory'], ['cooproenf.jpeg', 'Cooproenf']
];
const pista = document.getElementById('marquesina-pista');
for (let copia = 0; copia < 2; copia++) {
  for (const [archivo, nombre] of clientes) {
    const figura = document.createElement('figure');
    const imagen = document.createElement('img');
    imagen.src = `img/clientes/${archivo}`;
    imagen.alt = copia ? '' : nombre;
    imagen.loading = 'lazy';
    if (copia) figura.setAttribute('aria-hidden', 'true');
    figura.append(imagen);
    pista.append(figura);
  }
}
