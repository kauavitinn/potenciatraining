(() => {
  const isLocal = location.protocol === 'file:' || ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname);
  if (!isLocal) return;

  const routes = { '/': 'curso.html', '/curso': 'curso.html', '/loja': 'index.html' };
  document.querySelectorAll('a[href^="/"]').forEach((link) => {
    const [path, fragment] = link.getAttribute('href').split('#');
    if (routes[path]) link.setAttribute('href', routes[path] + (fragment ? '#' + fragment : ''));
  });

  const notice = document.createElement('div');
  notice.setAttribute('role', 'status');
  notice.style.cssText = 'padding:10px 18px;background:#b7ffed;color:#081821;text-align:center;font:700 13px/1.4 Arial,sans-serif';
  notice.append('Prévia local · O novo curso ainda não está publicado e a compra está desativada. ');
  const previewLink = document.createElement('a');
  previewLink.href = 'previa.html';
  previewLink.textContent = 'Ver todas as aulas';
  previewLink.style.color = '#081821';
  notice.append(previewLink);
  document.body.prepend(notice);

  document.addEventListener('click', (event) => {
    const checkout = event.target.closest('a[href*="pay.cakto.com.br"], #checkoutCart');
    if (!checkout) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    window.alert('Esta é uma prévia. O pagamento do novo curso ainda será configurado na Cakto.');
  }, true);
})();
