(function () {
  /* кейс трекера: абзац про функцию открывает нужный экран прототипа рядом */
  var f = document.querySelector('iframe[src*="prototypes/workout-tracker"]');
  if (!f) return;
  var A = [].slice.call(document.querySelectorAll('[data-screen]')),
    cur = null,
    wide = matchMedia(document.querySelector('.trk') ? '(min-width:1000px)' : '(min-width:781px)');
  function send() {
    if (cur && f.contentWindow)
      f.contentWindow.postMessage({ tracker: cur.getAttribute('data-screen') }, '*');
  }
  function pick() {
    if (!wide.matches) {
      if (cur) {
        cur.classList.remove('scr-on');
        cur = null;
      }
      return;
    }
    var y = innerHeight * 0.42,
      b = null,
      d = 1e9;
    A.forEach(function (e) {
      var r = e.getBoundingClientRect(),
        q = r.top > y ? r.top - y : r.bottom < y ? y - r.bottom : 0;
      if (q < d) {
        d = q;
        b = e;
      }
    });
    if (d > innerHeight * 0.5) b = null;
    if (b === cur) return;
    if (cur) cur.classList.remove('scr-on');
    cur = b;
    if (cur) {
      cur.classList.add('scr-on');
      send();
    }
  }
  var t;
  function later() {
    clearTimeout(t);
    t = setTimeout(pick, 120);
  }
  addEventListener('scroll', later, { passive: true });
  addEventListener('resize', later);
  addEventListener('message', function (e) {
    if (e.source === f.contentWindow && e.data && e.data.trackerReady) send();
  });
  f.addEventListener('load', function () {
    pick();
    send();
  });
  pick();
})();
