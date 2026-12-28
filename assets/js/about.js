// Страница «Обо мне»: экраны переключаются по одному (колесо, стрелки, свайп, точки).
(function () {
  var bl = [].slice.call(document.querySelectorAll('.blk')),
    fr = document.querySelectorAll('.fr'),
    dt = document.querySelectorAll('.dt'),
    st = document.getElementById('stage'),
    cur = 0,
    lock = 0;
  function set(i) {
    if (i < 0 || i >= bl.length) return;
    cur = i;
    bl.forEach(function (b, k) {
      var on = k === i;
      b.classList.toggle('on', on);
      b.setAttribute('aria-hidden', on ? 'false' : 'true');
      if ('inert' in b) b.inert = !on;
    });
    dt.forEach(function (d, k) {
      d.classList.toggle('on', k === i);
      d.setAttribute('aria-current', k === i ? 'true' : 'false');
    });
    fr.forEach(function (x) {
      x.classList.toggle('on', x.dataset.k === bl[i].dataset.f);
    });
    document.getElementById('prev').disabled = i === 0;
    document.getElementById('next').disabled = i === bl.length - 1;
    st.scrollTop = 0;
  }
  function go(d) {
    var t = Date.now();
    if (t - lock < 650) return;
    lock = t;
    set(cur + d);
  }
  document.getElementById('prev').onclick = function () {
    set(cur - 1);
  };
  document.getElementById('next').onclick = function () {
    set(cur + 1);
  };
  dt.forEach(function (d) {
    d.onclick = function () {
      set(+d.dataset.i);
    };
  });
  var tx = document.getElementById('txt');
  tx.addEventListener(
    'wheel',
    function (e) {
      var b = bl[cur];
      if (Math.abs(e.deltaY) < 8) return;
      var sc = b.scrollHeight > b.clientHeight + 2;
      if (sc) {
        var atEnd = b.scrollTop + b.clientHeight >= b.scrollHeight - 2,
          atTop = b.scrollTop <= 0;
        if ((e.deltaY > 0 && !atEnd) || (e.deltaY < 0 && !atTop)) return;
      }
      e.preventDefault();
      go(e.deltaY > 0 ? 1 : -1);
    },
    { passive: false },
  );
  document.addEventListener('keydown', function (e) {
    var a = document.activeElement;
    if (a && /INPUT|TEXTAREA|SELECT/.test(a.tagName)) return;
    if (e.key === 'ArrowDown' || e.key === 'PageDown') {
      e.preventDefault();
      set(cur + 1);
    } else if (e.key === 'ArrowUp' || e.key === 'PageUp') {
      e.preventDefault();
      set(cur - 1);
    } else if (e.key === 'Home') {
      set(0);
    } else if (e.key === 'End') {
      set(bl.length - 1);
    }
  });
  var y0 = null;
  tx.addEventListener(
    'touchstart',
    function (e) {
      y0 = e.touches[0].clientY;
    },
    { passive: true },
  );
  tx.addEventListener(
    'touchend',
    function (e) {
      if (y0 == null) return;
      var d = y0 - e.changedTouches[0].clientY;
      y0 = null;
      if (Math.abs(d) > 50) {
        var b = bl[cur],
          sc = b.scrollHeight > b.clientHeight + 2;
        if (sc) {
          var atEnd = b.scrollTop + b.clientHeight >= b.scrollHeight - 2,
            atTop = b.scrollTop <= 0;
          if ((d > 0 && !atEnd) || (d < 0 && !atTop)) return;
        }
        go(d > 0 ? 1 : -1);
      }
    },
    { passive: true },
  );
  set(0);
})();
