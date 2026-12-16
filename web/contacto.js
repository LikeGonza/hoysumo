// PENDIENTE DE GONZA. Completar ambos campos antes de publicar.
// Fuente única para las páginas legales y todos los pies de página.
(() => {
  const responsable = '';
  const correo = '';

  for (const bloque of document.querySelectorAll('[data-contacto]')) {
    if (responsable.trim()) bloque.querySelector('[data-responsable]').textContent = responsable.trim();
    const email = correo.trim();
    if (!/^[^\s@?#]+@[^\s@?#]+\.[^\s@?#]+$/.test(email)) continue;
    const link = document.createElement('a');
    link.href = 'mailto:' + email;
    link.textContent = email;
    bloque.querySelector('[data-correo]').replaceChildren(link);
  }
})();
