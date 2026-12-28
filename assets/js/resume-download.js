// Download links for the resume PDF. Inside the Claude artifact viewer a plain
// <a download> does nothing, so the file is handed over through the platform's
// downloads capability. On an ordinary website the link works as usual.
(function () {
  if (!window.claude || typeof window.claude.use !== 'function') return;
  var nsPromise = window.claude.use('downloads');
  document.addEventListener(
    'click',
    function (e) {
      var a = e.target.closest && e.target.closest('a[download]');
      if (!a) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      var name = a.getAttribute('download') || 'resume.pdf';
      var dataPromise = fetch(a.href).then(function (r) {
        if (!r.ok) throw new Error('fetch ' + r.status);
        return r.blob();
      });
      Promise.all([nsPromise, dataPromise])
        .then(function (res) {
          var ns = res[0];
          if (!ns) {
            window.open(a.href, '_blank', 'noopener');
            return;
          }
          return ns.save({ filename: name, data: res[1] }).catch(function (err) {
            if (err && err.code !== 'declined') window.open(a.href, '_blank', 'noopener');
          });
        })
        .catch(function () {
          window.open(a.href, '_blank', 'noopener');
        });
    },
    true,
  );
})();
