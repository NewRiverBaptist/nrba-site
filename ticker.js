/* Scrolling "Church happenings" ticker.
   Reads the "ticker" list in happenings.json. An item shows until its "ends" date. */
(function () {
  var box = document.querySelector('[data-ticker]');
  if (!box || !window.fetch) return;
  function esc(s) { return String(s || '').replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function today() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  fetch('happenings.json', { cache: 'no-cache' }).then(function (r) { return r.json(); }).then(function (data) {
    var t = today();
    var items = (data.ticker || []).filter(function (i) { return i && i.text && (!i.ends || i.ends >= t); });
    items.sort(function (a, b) { return (a.ends || '9999').localeCompare(b.ends || '9999'); }); // soonest first
    if (!items.length) return;
    var html = items.map(function (i) {
      var ext = /^https?:/.test(i.link || '');
      var inner = '<b>' + esc(i.church) + '</b><span class="tk-text">' + esc(i.text) + '</span>' + (i.when ? '<span class="tk-when">' + esc(i.when) + '</span>' : '');
      return '<li>' + (i.link ? '<a href="' + esc(i.link) + '"' + (ext ? ' target="_blank" rel="noopener"' : '') + '>' + inner + '</a>' : '<span>' + inner + '</span>') + '</li>';
    }).join('');
    var track = box.querySelector('.tk-track');
    track.innerHTML = '<ul class="tk-list">' + html + '</ul><ul class="tk-list" aria-hidden="true">' + html.replace(/<a /g, '<a tabindex="-1" ') + '</ul>';
    var secs = Math.max(30, items.length * 9);
    track.style.setProperty('--tk-dur', secs + 's');
    box.hidden = false;
    var btn = box.querySelector('.tk-pause');
    if (btn) btn.addEventListener('click', function () {
      var p = box.classList.toggle('tk-paused');
      btn.setAttribute('aria-pressed', p ? 'true' : 'false');
      btn.textContent = p ? 'Play' : 'Pause';
    });
  }).catch(function () {});
})();
