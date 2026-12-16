(function () {
  var reduz = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var en = function () { return document.documentElement.lang === 'en'; };

  /* aparecer suavemente, só na primeira vez que entra na tela */
  var io = ('IntersectionObserver' in window && !reduz) ? new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('visto'); io.unobserve(e.target); } });
  }, { threshold: 0.08, rootMargin: '0px 0px -4% 0px' }) : null;
  var ALVOS = '.card, .corpo blockquote, .corpo figure, .texto > figure, .janela, .rodape > *';
  function marcar(raiz) {
    if (!io || raiz.nodeType !== 1) return;
    var lista = raiz.matches(ALVOS) ? [raiz] : [];
    raiz.querySelectorAll(ALVOS).forEach(function (n) { lista.push(n); });
    lista.forEach(function (n) { if (n.dataset.rev) return; n.dataset.rev = '1'; n.classList.add('revelar'); io.observe(n); });
  }

  /* imagens: opacidade 0 → 1 quando terminam de carregar */
  function suavizar(raiz) {
    if (raiz.nodeType !== 1) return;
    var imgs = raiz.tagName === 'IMG' ? [raiz] : Array.from(raiz.querySelectorAll('img'));
    imgs.forEach(function (img) {
      if (img.dataset.fade || img.closest('dialog')) return;
      img.dataset.fade = '1';
      if (img.complete && img.naturalWidth) return;
      img.classList.add('fade');
      var ok = function () { img.classList.add('ok'); };
      img.addEventListener('load', ok, { once: true });
      img.addEventListener('error', ok, { once: true });
    });
  }
  marcar(document.body); suavizar(document.body);
  new MutationObserver(function (ms) {
    ms.forEach(function (m) { m.addedNodes.forEach(function (n) { marcar(n); suavizar(n); }); });
  }).observe(document.body, { childList: true, subtree: true });

  /* gaveta do menu no celular */
  var g = document.getElementById('gaveta'), mb = document.getElementById('menu-btn');
  if (g && mb) {
    mb.onclick = function () { g.showModal(); mb.setAttribute('aria-expanded', 'true'); };
    g.addEventListener('close', function () { mb.setAttribute('aria-expanded', 'false'); });
    g.querySelector('.gaveta-x').onclick = function () { g.close(); };
    g.addEventListener('click', function (e) { if (e.target.closest('a')) g.close(); });
  }

  /* links do tipo /#cat-Arte ativam o filtro */
  function categoria() {
    var m = location.hash.match(/^#cat-(.+)$/);
    if (!m) return;
    var b = document.querySelector('[data-filtro="' + decodeURIComponent(m[1]) + '"]');
    if (!b) return;
    b.click();
    var gr = document.getElementById('grade');
    if (gr) gr.scrollIntoView({ behavior: reduz ? 'auto' : 'smooth' });
  }
  addEventListener('hashchange', categoria);
  setTimeout(categoria, 0);

  /* newsletter */
  var f = document.getElementById('news');
  if (f) f.addEventListener('submit', function (e) {
    e.preventDefault();
    var msg = f.querySelector('.news-msg'), inp = f.querySelector('input'), btn = f.querySelector('button');
    if (!f.dataset.endpoint) return;
    if (!inp.value || !inp.checkValidity()) { msg.textContent = en() ? 'Please enter a valid e-mail.' : 'Digite um e-mail válido.'; return; }
    btn.disabled = true;
    fetch(f.dataset.endpoint, { method: 'POST', mode: 'no-cors', body: new URLSearchParams({ email: inp.value }) })
      .then(function () {
        f.classList.add('ok'); btn.textContent = '✓'; inp.value = '';
        msg.textContent = en() ? 'Request sent. Check your inbox to confirm.' : 'Pedido enviado. Confira seu e-mail para confirmar.';
      })
      .catch(function () { btn.disabled = false; msg.textContent = en() ? 'Could not send. Please try again.' : 'Não foi possível enviar. Tente de novo.'; });
  });
})();
