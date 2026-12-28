// Кейс «Автокредит»: кликабельный прототип в двух темах. Экраны лежат в assets/prototypes/auto-loan
// и просят открыть другой экран сообщением { ipak: 'go', to: 'ИмяЭкрана' }.
(function () {
  var P = document.querySelector('.proto');
  if (!P) return;
  var boxes = [].slice.call(P.querySelectorAll('.pbox')),
    cur = 'Main',
    hist = [],
    busy = 0;
  var red = matchMedia('(prefers-reduced-motion: reduce)').matches,
    D = red ? 0 : 440,
    EASE = 'cubic-bezier(.22,.8,.3,1)';
  function fr(b, n) {
    return b.querySelector('.ps[data-s="' + n + '"]');
  }
  function setup() {
    boxes.forEach(function (b) {
      [].forEach.call(b.querySelectorAll('.ps'), function (p) {
        var on = p.dataset.s === cur;
        p.style.visibility = on ? 'visible' : 'hidden';
        p.style.opacity = on ? 1 : 0;
        p.style.pointerEvents = on ? 'auto' : 'none';
        p.inert = !on;
      });
    });
  }
  function load() {
    boxes.forEach(function (b) {
      [].forEach.call(b.querySelectorAll('iframe[data-src]'), function (i) {
        i.src = i.dataset.src;
        i.removeAttribute('data-src');
      });
    });
  }
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(
      function (e) {
        if (e[0].isIntersecting) {
          load();
          io.disconnect();
        }
      },
      { rootMargin: '600px' },
    );
    io.observe(P);
  } else load();
  function go(to) {
    if (to === cur || !fr(boxes[0], to)) return;
    var back = hist.length && hist[hist.length - 1] === to;
    if (back) hist.pop();
    else hist.push(cur);
    var from = cur;
    cur = to;
    boxes.forEach(function (b) {
      var o = fr(b, from),
        n = fr(b, to);
      n.style.visibility = 'visible';
      n.style.opacity = 1;
      n.style.pointerEvents = 'auto';
      n.inert = false;
      if (D) {
        o.style.visibility = 'hidden';
        o.style.opacity = 0;
        o.style.pointerEvents = 'none';
        o.inert = true;
        return;
      }
      n.animate(
        [
          { transform: 'translateX(' + (back ? '-18%' : '42px') + ')', opacity: 0 },
          { transform: 'none', opacity: 1 },
        ],
        { duration: D, easing: EASE },
      );
      o.style.pointerEvents = 'none';
      o.inert = true;
      var a = o.animate(
        [
          { transform: 'none', opacity: 1 },
          { transform: 'translateX(' + (back ? '42px' : '-18%') + ')', opacity: 0 },
        ],
        { duration: D, easing: EASE },
      );
      a.onfinish = function () {
        if (cur !== from) {
          o.style.visibility = 'hidden';
          o.style.opacity = 0;
        }
      };
    });
  }
  addEventListener('message', function (e) {
    var d = e.data;
    if (d && d.ipak === 'go' && typeof d.to === 'string' && /^[A-Za-z0-9]+$/.test(d.to)) go(d.to);
  });
  var r = document.querySelector('.prestart');
  if (r)
    r.addEventListener('click', function () {
      hist = [];
      go('Main');
    });
  setup();
})();
