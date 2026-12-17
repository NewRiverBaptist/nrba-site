/* Static list of church happenings (the same items as the scrolling ticker). Also lends its sliding pictures to spotlights.js. */
(function () {
  var grid = document.querySelector('[data-happenings]');
  window.NRBA_PICTURES = { list: pics, html: picture, slide: slider };
  if (!grid) return;
  function esc(s) { return String(s || '').replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function safe(u) { u = String(u || '').trim(); return /^https?:\/\//i.test(u) || !/^[a-z][a-z0-9+.-]*:/i.test(u) ? u : ''; }
  // A card can have one picture (image, imagePos) or several (images: [{ src, pos }]). pos: top, center, bottom, or fit for the whole picture.
  function pics(i) {
    var l = (Array.isArray(i.images) ? i.images : []).map(function (p) { return typeof p === 'string' ? { src: p } : p || {}; }).filter(function (p) { return safe(p.src); });
    return l.length ? l : safe(i.image) ? [{ src: i.image, pos: i.imagePos }] : [];
  }
  function look(p) { return p.pos === 'fit' ? ' style="object-fit:contain"' : p.pos && p.pos !== 'center' ? ' style="object-position:center ' + esc(p.pos) + '"' : ''; }
  function arrow(dir, d) { return '<button type="button" class="hl-arrow hl-' + dir + '" aria-label="' + (dir === 'prev' ? 'Previous' : 'Next') + ' picture"><svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="' + d + '"></path></svg></button>'; }
  function picture(i) {
    var l = pics(i), n = l.length;
    if (!n) return '';
    if (n === 1) return '<img class="hl-img" src="' + esc(safe(l[0].src)) + '" alt="' + esc(i.church) + '" loading="lazy"' + look(l[0]) + '>';
    return '<div class="hl-slides" role="group" aria-label="' + n + ' pictures from ' + esc(i.church) + '"><div class="hl-track" tabindex="0">' + l.map(function (p, k) {
      return '<img class="hl-slide" ' + (k ? 'data-src' : 'loading="lazy" src') + '="' + esc(safe(p.src)) + '" alt="' + esc(i.church) + ', picture ' + (k + 1) + ' of ' + n + '"' + look(p) + '>';
    }).join('') + '</div>' + arrow('prev', 'M15 5l-7 7 7 7') + arrow('next', 'M9 5l7 7-7 7') + '<span class="hl-count" aria-live="polite">1 / ' + n + '</span></div>';
  }
  // Sliding pictures: swipe, arrows or the arrow keys. The second picture and on are only downloaded when someone uses the slider.
  function slider(box) {
    var track = box.querySelector('.hl-track'), imgs = [].slice.call(track.children), n = imgs.length, at = 0;
    var calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    function load(k) { var m = imgs[k], s = m && m.getAttribute('data-src'); if (s) { m.removeAttribute('data-src'); m.src = s; } }
    function here() { return Math.max(0, Math.min(n - 1, Math.round(track.scrollLeft / (track.clientWidth || 1)))); }
    function ready() { load(at); load((at + 1) % n); }
    function go(k) { k = (k + n) % n; load(k); track.scrollTo({ left: k * track.clientWidth, behavior: calm ? 'auto' : 'smooth' }); }
    ['pointerenter', 'touchstart', 'focusin'].forEach(function (ev) { box.addEventListener(ev, ready, { passive: true }); });
    track.addEventListener('scroll', function () { var k = here(); if (k !== at) { at = k; box.querySelector('.hl-count').textContent = (k + 1) + ' / ' + n; } ready(); }, { passive: true });
    track.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); go(at + (e.key === 'ArrowRight' ? 1 : -1)); } });
    box.querySelector('.hl-prev').addEventListener('click', function () { go(at - 1); });
    box.querySelector('.hl-next').addEventListener('click', function () { go(at + 1); });
  }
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
      return '<article class="hl-card">' + picture(i) + '<p class="hl-church">' + esc(i.church) + '</p><h3>' + esc(i.text) + '</h3>' +
        (i.when ? '<p class="hl-when">' + esc(i.when) + '</p>' : '') +
        (safe(i.link) ? '<a class="hl-btn" href="' + esc(safe(i.link)) + '"' + (ext ? ' target="_blank" rel="noopener">Details ↗' : '>Details →') + '</a>' : '') + '</article>';
    }).join('');
    [].slice.call(grid.querySelectorAll('.hl-slides')).forEach(slider);
    empty();
  }).catch(function () {});
})();
