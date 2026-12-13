/* Static list of church happenings (the same items as the scrolling ticker). */
(function () {
  var grid = document.querySelector('[data-happenings]');
  if (!grid) return;
  function esc(s) { return String(s || '').replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function today() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function empty() { var e = document.querySelector('.hl-empty'); if (e) e.hidden = grid.children.length > 0; }
  // Hide anything already past, even before the fresh list loads.
  var t = today();
  [].slice.call(grid.children).forEach(function (c) { var e = c.getAttribute('data-ends'); if (e && e < t) c.remove(); });
  empty();
  if (!window.fetch) return;
  fetch('happenings.json', { cache: 'no-cache' }).then(function (r) { return r.json(); }).then(function (data) {
    var items = (data.ticker || []).filter(function (i) { return i && i.text && (!i.ends || i.ends >= t); });
    items.sort(function (a, b) { return (a.church || '').localeCompare(b.church || '') || (a.ends || '9999').localeCompare(b.ends || '9999'); }); // church A–Z, then soonest first
    grid.innerHTML = items.map(function (i) {
      var ext = /^https?:/.test(i.link || '');
      return '<article class="hl-card">' + (i.image ? '<img class="hl-img" src="' + esc(i.image) + '" alt="' + esc(i.church) + '" loading="lazy"' + (i.imagePos ? ' style="object-position:center ' + esc(i.imagePos) + '"' : '') + '>' : '') + '<p class="hl-church">' + esc(i.church) + '</p><h3>' + esc(i.text) + '</h3>' +
        (i.when ? '<p class="hl-when">' + esc(i.when) + '</p>' : '') +
        (i.link ? '<a class="hl-btn" href="' + esc(i.link) + '"' + (ext ? ' target="_blank" rel="noopener">Details ↗' : '>Details →') + '</a>' : '') + '</article>';
    }).join('');
    empty();
  }).catch(function () {});
})();
