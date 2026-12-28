// Кейс «Автокредит»: рисует стрелки между блоками схемы пользовательского пути.
(function () {
  var W = document.querySelector('.uf-wrap'),
    S = W.querySelector('svg.uf-lines');
  var E = [
    ['e1', 'start'],
    ['e2', 'start'],
    ['e3', 'start'],
    ['e4', 'start'],
    ['start', 'd1'],
    ['d1', 'detail', 'yes', 'YES'],
    ['d1', 'common', 'no', 'NO'],
    ['detail', 'common', 'loop', 'LOOP'],
    ['common', 'terms'],
    ['terms', 'submit'],
    ['submit', 'review'],
    ['review', 'd2'],
    ['d2', 'ok', 'yes', 'YES'],
    ['d2', 'no', 'no', 'NO'],
    ['ok', 'check'],
  ];
  var LB = { YES: W.dataset.yes, NO: W.dataset.no, LOOP: W.dataset.loop };
  function N(i) {
    return W.querySelector('[data-n="' + i + '"]');
  }
  function rc(e) {
    var a = e.getBoundingClientRect(),
      w = W.getBoundingClientRect();
    return {
      l: a.left - w.left,
      r: a.right - w.left,
      t: a.top - w.top,
      b: a.bottom - w.top,
      cx: (a.left + a.right) / 2 - w.left,
      cy: (a.top + a.bottom) / 2 - w.top,
    };
  }
  function hit(x1, y1, x2, y2, skip) {
    var all = W.querySelectorAll('[data-n]');
    for (var i = 0; i < all.length; i++) {
      if (skip.indexOf(all[i].dataset.n) > -1) continue;
      var r = rc(all[i]);
      if (
        Math.max(x1, x2) > r.l + 1 &&
        Math.min(x1, x2) < r.r - 1 &&
        Math.max(y1, y2) > r.t + 1 &&
        Math.min(y1, y2) < r.b - 1
      )
        return true;
    }
    return false;
  }
  function draw() {
    var w = W.getBoundingClientRect(),
      h = '<defs>';
    ['m', 'g', 'p'].forEach(function (k, i) {
      var c = ['var(--uf-muted)', 'var(--uf-mint-ink)', 'var(--uf-pink-ink)'][i];
      h +=
        '<marker id="uf-a' +
        k +
        '" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M1 1 L9 5 L1 9" fill="none" stroke="' +
        c +
        '" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></marker>';
    });
    h += '</defs>';
    E.forEach(function (e) {
      var a = rc(N(e[0])),
        b = rc(N(e[1])),
        k = e[2] || '',
        col = k == 'yes' ? 'g' : k == 'no' ? 'p' : 'm',
        cv = col == 'g' ? 'var(--uf-mint-ink)' : col == 'p' ? 'var(--uf-pink-ink)' : 'var(--uf-muted)',
        d,
        lx,
        ly,
        sk = [e[0], e[1]];
      if (k == 'loop' && Math.abs(a.cy - b.cy) < a.b - a.t) {
        var y = Math.max(a.t, b.t) + Math.min(a.b - a.t, b.b - b.t) / 2;
        if (a.l < b.l) {
          d = 'M' + a.r + ' ' + y + ' H' + (b.l - 1);
        } else {
          d = 'M' + a.l + ' ' + y + ' H' + (b.r + 1);
        }
        lx = (a.r + b.l) / 2;
        ly = y - 8;
      } else if (Math.abs(a.cx - b.cx) < 2) {
        d = 'M' + a.cx + ' ' + a.b + ' V' + (b.t - 1);
        lx = a.cx;
        ly = b.t - 14;
        if (hit(a.cx, a.b, a.cx, b.t, sk)) return;
      } else {
        var m = (a.b + b.t) / 2,
          r = 8,
          s = b.cx > a.cx ? 1 : -1;
        if (b.t - a.b < 2 * r + 4) return;
        d =
          'M' +
          a.cx +
          ' ' +
          a.b +
          ' V' +
          (m - r) +
          ' Q' +
          a.cx +
          ' ' +
          m +
          ' ' +
          (a.cx + s * r) +
          ' ' +
          m +
          ' H' +
          (b.cx - s * r) +
          ' Q' +
          b.cx +
          ' ' +
          m +
          ' ' +
          b.cx +
          ' ' +
          (m + r) +
          ' V' +
          (b.t - 1);
        lx = b.cx;
        ly = b.t - 12;
        if (hit(a.cx, a.b, a.cx, m, sk) || hit(a.cx, m, b.cx, m, sk) || hit(b.cx, m, b.cx, b.t, sk)) return;
      }
      h +=
        '<path d="' +
        d +
        '" fill="none" stroke="' +
        cv +
        '" stroke-width="1.8" ' +
        (k == 'loop' ? 'stroke-dasharray="5 4" ' : '') +
        'marker-end="url(#uf-a' +
        col +
        ')"/>';
      if (e[3] && (k == 'loop' || !matchMedia('(max-width:760px)').matches)) {
        h +=
          '<text x="' +
          (k == 'loop' ? lx : lx + (col == 'g' ? -12 : 12)) +
          '" y="' +
          ly +
          '" text-anchor="' +
          (k == 'loop' ? 'middle' : col == 'g' ? 'end' : 'start') +
          '" class="uf-lab" fill="' +
          cv +
          '">' +
          LB[e[3]] +
          '</text>';
      }
    });
    S.setAttribute('width', w.width);
    S.setAttribute('height', w.height);
    S.innerHTML = h;
  }
  var t;
  function q() {
    clearTimeout(t);
    t = setTimeout(draw, 30);
  }
  addEventListener('resize', q);
  if (window.ResizeObserver) new ResizeObserver(q).observe(W);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(draw);
  draw();
})();
