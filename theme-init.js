/* Aplica o tema antes da pintura (carregado no <head>, sem defer) */
(function () {
  var t = null;
  try { t = localStorage.getItem('jv-theme'); } catch (e) {}
  if (!t) t = window.matchMedia && matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', t);
  document.documentElement.classList.add('js');
})();
