// Стартовая страница: выбор языка и версии сайта, раскладка листов на стенах комнаты.
(function () {
  var S = window.__start || { lang: 'ru' },
    H = document.documentElement,
    all = function (q) {
      return [].slice.call(document.querySelectorAll(q));
    };
  function setLang(l, save) {
    S.lang = l;
    H.lang = l;
    document.title = l === 'en' ? 'Bozhena Ivanova — UX/UI Designer' : 'Иванова Божена — UX/UI-дизайнер';
    all('.lang button').forEach(function (b) {
      b.setAttribute('aria-pressed', b.dataset.l === l);
    });
    var g = document.querySelector('[data-go="game"]');
    if (g.hasAttribute('href')) g.href = l + '/journey/index.html';
    document.querySelector('[data-go="classic"]').href = l + '/classic/index.html';
    if (save)
      try {
        localStorage.setItem('site-lang', l);
      } catch (e) {}
    var sh = document.querySelector('[data-shot]');
    if (!S.phone) sh.src = 'assets/img/start/classic-' + l + '.webp?v=2';
    fit();
  }
  var R = document.querySelector('.room'),
    W = 1536,
    T = 864,
    U = 1;
  /* Комната закрывает всё окно. Листы встают на стены слева и справа от окна комнаты, реплика над головой героини.
     Если стен не хватает (узкое окно), листы уходят вниз. */
  function fit() {
    if (S.phone) return;
    var w = R.clientWidth,
      h = window.innerHeight < 600 ? 600 : window.innerHeight,
      low = w / h < 1.34 || w < 1000,
      st = function (k, v) {
        R.style.setProperty(k, v);
      };
    R.classList.toggle('low', low);
    R.classList.toggle('short', low && w > 700 && h < 1000);
    var u = low ? Math.max(w / W, (h * 0.72) / T, Math.min(w / 700, 0.9)) : Math.max(w / W, h / T);
    if (low && w > 700) u = Math.max(u, (h / T) * (h < 1000 ? 1 : 0.8));
    var x = Math.min(0, Math.max(w - W * u, w / 2 - 706 * u)),
      y = low ? 0 : Math.min(0, Math.max(h - T * u, (h - T * u) * 0.45)),
      art = R.querySelector('.art');
    st('--u', u);
    art.style.transform = 'translate(' + x.toFixed(2) + 'px,' + y.toFixed(2) + 'px)';
    var f = low ? 1 : Math.max(0.9, Math.min(1.7, Math.min(u, h / 830)));
    st('--f', f.toFixed(3));
    var sign = R.querySelector('.sign'),
      head = 347 * u + y;
    st('--bx', (x + 706 * u).toFixed(1) + 'px');
    st('--bw', Math.max(330, Math.min(430 * u, 470 * f)).toFixed(0) + 'px');
    var top = Math.max(
      low && w <= 700 ? 76 : 20,
      Math.min(head - sign.offsetHeight - 34, low ? 200 : h * 0.09),
    );
    st('--by', top.toFixed(0) + 'px');
    if (low) {
      var pw = Math.min(380, (w - 60) / 2);
      st('--pw', pw + 'px');
      st('--gx', w / 2 - pw - 10 + 'px');
      st('--cx', w / 2 + 10 + 'px');
      st('--mt', Math.round(620 * u) + 'px');
    } else {
      var a = x + 388 * u,
        b = x + 996 * u,
        pw = Math.min(350 * f, Math.max(276, Math.min(a - 36, w - b - 36)));
      st('--pw', pw.toFixed(0) + 'px');
      st('--gx', Math.max(18, Math.max(0, a - pw) / 2).toFixed(0) + 'px');
      st(
        '--cx',
        Math.min(
          w - pw - 18,
          b + Math.max(10, Math.min(w - b - pw, x + 1290 * u - b - pw + 70 * u) / 2),
        ).toFixed(0) + 'px',
      );
      var ph = Math.max.apply(
        0,
        all('.half').map(function (e) {
          return e.offsetHeight;
        }),
      );
      st('--py', Math.max(80, Math.min(y + 500 * u - ph + 24 * u, y + 300 * u - ph / 2)).toFixed(0) + 'px');
    }
    if (Math.abs(U - u) > 0.001 || !fit.d) {
      U = u;
      fit.d = 1;
      all('canvas[data-art]').forEach(paint);
    }
  }
  /* пиксели рисунка сначала увеличиваются в целое число раз без сглаживания, потом браузер ужимает: края остаются ровными */
  function paint(c) {
    var i = c._i;
    if (!i || !i.naturalWidth) return;
    var n = Math.min(3, Math.max(1, Math.ceil(U * (window.devicePixelRatio || 1) - 0.02)));
    if (c._n === n) return;
    c._n = n;
    c.width = i.naturalWidth * n;
    c.height = i.naturalHeight * n;
    var g = c.getContext('2d');
    g.imageSmoothingEnabled = false;
    g.drawImage(i, 0, 0, c.width, c.height);
  }
  if (!S.phone)
    all('canvas[data-art]').forEach(function (c) {
      var i = new Image();
      c._i = i;
      i.onload = function () {
        paint(c);
      };
      i.src = c.dataset.art;
    });
  if (!S.phone)
    all('img[data-src]').forEach(function (i) {
      i.src = i.dataset.src;
    });
  all('.lang button').forEach(function (b) {
    b.addEventListener('click', function () {
      setLang(b.dataset.l, true);
    });
  });
  all('[data-go]').forEach(function (a) {
    a.addEventListener('click', function () {
      try {
        localStorage.setItem('site-lang', S.lang);
      } catch (e) {}
    });
  });
  /* клик по картинке открывает ту же версию, что и кнопка */
  all('.half').forEach(function (h) {
    var on = function () {
        R.dataset.on = h.dataset.k;
      },
      off = function () {
        delete R.dataset.on;
      };
    h.addEventListener('mouseenter', on);
    h.addEventListener('mouseleave', off);
    h.addEventListener('focusin', on);
    h.addEventListener('focusout', off);
  });
  all('.half').forEach(function (h) {
    h.addEventListener('click', function (e) {
      var a = h.querySelector('[data-go]');
      if (!S.phone && !e.target.closest('a') && !String(getSelection())) a.click();
    });
  });
  if (S.phone) document.querySelector('[data-go="game"]').removeAttribute('href');
  addEventListener('resize', fit);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
  setLang(S.lang, false);
})();
