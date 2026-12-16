(function () {
  var reduz = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  function span(c, t) { var s = document.createElement('span'); s.className = c; s.textContent = t; return s; }

  /* 1. foto dentro de moldura: o zoom não vaza das bordas */
  function envolver(raiz) {
    raiz.querySelectorAll('.card > img').forEach(function (img) {
      var s = document.createElement('span');
      s.className = 'foto';
      img.replaceWith(s);
      s.append(img);
    });
  }
  envolver(document);

  /* 2. filtros: saída e entrada suaves dos cards */
  var grade = $('#grade');
  if (grade) {
    new MutationObserver(function (ms) {
      ms.forEach(function (m) {
        if (m.type === 'childList') {
          m.addedNodes.forEach(function (n) { if (n.nodeType === 1) envolver(n); });
          return;
        }
        var c = m.target;
        if (!c.classList || !c.classList.contains('card')) return;
        if (c.hidden) {
          if (c.classList.contains('some')) return;
          if (reduz) { c.classList.add('some'); return; }
          if (c._anim) c._anim.cancel();
          var a = c.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'scale(.96)' }], { duration: 260, easing: 'ease', fill: 'forwards' });
          c._anim = a;
          a.onfinish = function () { if (c.hidden) c.classList.add('some'); a.cancel(); };
        } else {
          c.classList.remove('some');
          if (c._anim) { c._anim.cancel(); c._anim = null; }
          if (!reduz) c.animate([{ opacity: 0, transform: 'scale(.96)' }, { opacity: 1, transform: 'none' }], { duration: 350, easing: 'ease' });
        }
      });
    }).observe(grade, { subtree: true, childList: true, attributes: true, attributeFilter: ['hidden'] });
  }

  /* 3. páginas de artigo: ficha, lightbox e barra de leitura */
  var art = $('article.texto');
  if (!art || !$('.tag', art)) return;

  function ficha(fc) {
    var partes = fc.textContent.split(/\s*\|\s*|\n+/).map(function (p) { return p.trim(); }).filter(Boolean);
    if (!partes.length) return;
    fc.replaceChildren();
    fc.className = 'ficha';
    partes.forEach(function (p, i) {
      var m = i > 0 && p.match(/^([^:]{1,24}):\s*(.+)$/);
      if (m) fc.append(span('fk', m[1]), span('fv', m[2]));
      else fc.append(span(i === 0 ? 'ft' : 'fx', p));
    });
  }

  var dlg = document.createElement('dialog');
  dlg.className = 'lightbox';
  dlg.innerHTML = '<button type="button" class="lb-x" aria-label="Fechar">✕</button><figure><img alt=""><figcaption></figcaption></figure>';
  document.body.append(dlg);
  var lbImg = $('img', dlg), lbCap = $('figcaption', dlg);
  function abrir(img, fig) {
    lbImg.src = img.currentSrc || img.src;
    lbImg.alt = img.alt;
    lbCap.replaceChildren();
    var fc = fig.querySelector('figcaption');
    lbCap.className = fc ? fc.className : '';
    if (fc) Array.from(fc.childNodes).forEach(function (n) { lbCap.append(n.cloneNode(true)); });
    else if (img.alt) { lbCap.className = 'ficha'; lbCap.append(span('ft', img.alt)); }
    dlg.showModal();
  }
  dlg.addEventListener('click', function (e) { if (!lbCap.contains(e.target)) dlg.close(); });

  art.querySelectorAll('img').forEach(function (img) {
    var fig = img.closest('figure');
    if (!fig) {
      fig = document.createElement('figure');
      var p = img.parentElement;
      (p && p.tagName === 'P' && p.children.length === 1 && !p.textContent.trim() ? p : img).replaceWith(fig);
      fig.append(img);
      if (img.title) {
        var nova = document.createElement('figcaption');
        nova.textContent = img.title;
        fig.append(nova);
        img.removeAttribute('title');
      }
    }
    var fc = fig.querySelector('figcaption');
    if (fc && !fc.classList.contains('ficha')) ficha(fc);
    img.tabIndex = 0;
    img.setAttribute('role', 'button');
    img.setAttribute('aria-label', img.alt ? 'Ampliar: ' + img.alt : 'Ampliar imagem');
    img.addEventListener('click', function () { abrir(img, fig); });
    img.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); abrir(img, fig); } });
  });

  var barra = document.createElement('div');
  barra.className = 'progresso';
  barra.setAttribute('aria-hidden', 'true');
  document.body.append(barra);
  var espera = false;
  function atualizar() {
    espera = false;
    var r = art.getBoundingClientRect(), total = r.height - innerHeight;
    var p = total > 0 ? Math.min(1, Math.max(0, -r.top / total)) : (r.top < 0 ? 1 : 0);
    barra.style.transform = 'scaleX(' + p + ')';
  }
  addEventListener('scroll', function () { if (!espera) { espera = true; requestAnimationFrame(atualizar); } }, { passive: true });
  addEventListener('resize', atualizar);
  atualizar();
})();
