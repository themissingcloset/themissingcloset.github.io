(function () {
  var q = document.getElementById('q'), out = document.getElementById('results');
  if (!q || !out) return;
  var idx = null, loading = false, pending = null;
  function load(cb) {
    pending = cb;
    if (idx) return cb();
    if (loading) return;
    loading = true;
    fetch('/search-index.json').then(function (r) { return r.json(); })
      .then(function (d) { idx = d; if (pending) pending(); })
      .catch(function () { out.innerHTML = '<p class="small">Search is unavailable right now. Try the <a href="/sitemap/">sitemap</a>.</p>'; });
  }
  function esc(s) { return s.replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function run() {
    var v = q.value.trim().toLowerCase();
    if (v.length < 2) { out.innerHTML = ''; return; }
    var terms = v.split(/\s+/);
    var hits = idx.map(function (it) {
      var t = it.t.toLowerCase(), hay = (it.t + ' ' + it.d + ' ' + it.k + ' ' + it.c).toLowerCase(), s = 0;
      for (var i = 0; i < terms.length; i++) {
        if (hay.indexOf(terms[i]) === -1) return null;
        s += t.indexOf(terms[i]) > -1 ? 3 : 1;
      }
      return { it: it, s: s };
    }).filter(Boolean).sort(function (a, b) { return b.s - a.s; }).slice(0, 6);
    out.innerHTML = hits.length ? '<ul>' + hits.map(function (h) {
      return '<li><a href="' + h.it.u + '"><strong>' + esc(h.it.t) + '</strong><span>' + esc(h.it.c) + '</span></a></li>';
    }).join('') + '</ul>' : '<p class="small">No matches yet. Try "closet", "pantry", "bike" or "shelves".</p>';
  }
  q.addEventListener('input', function () { load(run); });
  q.addEventListener('focus', function () { load(function () {}); });
})();
