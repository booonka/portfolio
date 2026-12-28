// Страница «Опыт»: героиня и кошка идут по дороге вслед за прокруткой мест работы.
(function () {
  var N = 3,
    tr = document.getElementById('track'),
    hero = document.getElementById('hero'),
    cat = document.getElementById('cat'),
    road = document.getElementById('road'),
    tl = document.getElementById('tl');
  var ids = ['naked', 'dikat', 'expera'];
  var RM = false;
  try {
    RM = matchMedia('(prefers-reduced-motion:reduce)').matches;
  } catch (e) {}
  function cur() {
    return tr.scrollLeft / Math.max(1, tr.clientWidth);
  }
  var ap = cur(),
    cp = ap,
    f = 0,
    cf = 0,
    dir = 1,
    t0 = 0,
    H = 0;
  function go(i) {
    i = Math.max(0, Math.min(N - 1, i));
    tr.scrollTo({ left: i * tr.clientWidth, behavior: RM ? 'auto' : 'smooth' });
  }
  document.querySelectorAll('.st').forEach(function (b) {
    b.onclick = function () {
      go(+b.dataset.i);
    };
  });
  document.getElementById('prev').onclick = function () {
    go(Math.round(cur()) - 1);
  };
  document.getElementById('next').onclick = function () {
    go(Math.round(cur()) + 1);
  };
  document.addEventListener('keydown', function (e) {
    if (document.body.classList.contains('list')) return;
    if (e.key === 'ArrowRight') go(Math.round(cur()) + 1);
    else if (e.key === 'ArrowLeft') go(Math.round(cur()) - 1);
  });
  var lb = document.getElementById('lbtn');
  lb.onclick = function () {
    var l = document.body.classList.toggle('list');
    lb.textContent = l ? lb.dataset.b : lb.dataset.a;
  };
  function sprite(el, fw, fh, cols, rows, h) {
    var w = (fw / fh) * h;
    el.style.width = w + 'px';
    el.style.height = h + 'px';
    el.style.backgroundSize = cols * w + 'px ' + rows * h + 'px';
    return w;
  }
  var HH = 0,
    hw = 0,
    ch = 0,
    cw = 0;
  function size() {
    H = tl.clientHeight;
    HH = H * 0.42;
    hw = sprite(hero, 168, 235, 4, 5, HH);
    ch = H * 0.2;
    cw = sprite(cat, 235, 246, 4, 4, ch);
  }
  size();
  addEventListener('resize', size);
  var last = 0,
    acc = 0;
  function frame(now) {
    var dt = Math.min(0.05, (now - last) / 1000 || 0);
    last = now;
    var tg = cur();
    var d = tg - ap,
      moving = Math.abs(d) > 0.004;
    ap += d * Math.min(1, dt * (RM ? 60 : 6));
    var cd = ap - cp,
      cm = Math.abs(cd) > 0.004;
    cp += cd * Math.min(1, dt * (RM ? 60 : 4));
    if (moving) dir = d > 0 ? 1 : -1;
    acc += dt;
    if (acc > 0.12) {
      acc = 0;
      if (moving) f++;
      if (cm) cf++;
    }
    var X = function (p) {
      return ((p + 0.5) / N) * tl.clientWidth;
    };
    var row = moving ? 2 : 3,
      col = moving ? f % 4 : 0;
    hero.style.backgroundPosition = '-' + col * hw + 'px -' + row * HH + 'px';
    hero.style.transform =
      'translate(' + (X(ap) - hw / 2) + 'px,0) scaleX(' + (moving && dir < 0 ? -1 : 1) + ')';
    var crow = cm ? 2 : 3,
      ccol = cm ? cf % 4 : 0;
    cat.style.backgroundPosition = '-' + ccol * cw + 'px -' + crow * ch + 'px';
    cat.style.transform =
      'translate(' +
      (X(cp) - cw / 2 - dir * H * 0.2) +
      'px,0) scaleX(' +
      (cm && (cp < ap ? 1 : -1) < 0 ? -1 : 1) +
      ')';
    document.querySelectorAll('.st').forEach(function (b, i) {
      b.classList.toggle('on', Math.abs(i - ap) < 0.35);
    });
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  var tm;
  tr.addEventListener('scroll', function () {
    clearTimeout(tm);
    tm = setTimeout(function () {
      var i = Math.round(cur());
      try {
        history.replaceState(null, '', '#' + ids[i]);
      } catch (e) {}
    }, 150);
  });
  var h = location.hash.slice(1),
    ix = ids.indexOf(h);
  if (ix > 0) {
    tr.scrollLeft = ix * tr.clientWidth;
    ap = cp = ix;
  }
})();
