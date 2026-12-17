/* Our Churches map: pointing at a pin or name turns the name blue and shows a small card; clicking goes to that church in the directory.
   On phones and tablets the map sits in its own zoom window (pinch, drag, + and -), and the card opens at the bottom of the screen.
   SPOTS are positions on church-map.jpg (2000 x 1658): church number: [[name boxes: left, top, right, bottom], [pins: x, y]].
   If the map picture is replaced with a different one, this turns itself off until SPOTS and church-map-names.webp are redone. */
(function () {
  var dir = window.NRBA_DIRECTORY, img = document.querySelector('img[src$="church-map.jpg"]');
  if (!dir || !img) return;
  var W = 2000, H = 1658, SPOTS = {
    1: [[[1763,1044,1922,1077]],[[1752,1058]]],
    2: [[[631,696,749,730]],[[619,713]]],
    3: [[[812,510,891,539]],[[897,546]]],
    4: [[[916,499,1047,528]],[[1051,537]]],
    5: [[[948,743,1080,772]],[[1011,783]]],
    6: [[[988,663,1127,692]],[[1134,700]]],
    7: [[[1186,716,1280,743]],[[1174,735]]],
    8: [[[1058,614,1161,643]],[[1112,656]]],
    9: [[[1357,723,1497,752]],[[1346,737]]],
    10: [[[1829,905,1960,938]],[[1824,946],[1783,934]]],
    11: [[[1419,877,1571,907]],[[1408,891]]],
    12: [[[1643,275,1846,308]],[[1632,296]]],
    13: [[[822,293,1028,326]],[[810,309]]],
    14: [[[1672,983,1899,1014]],[[1904,969]]],
    15: [[[873,805,979,832]],[[988,797]]],
    16: [[[1590,638,1779,670]],[[1579,653]]],
    17: [[[122,286,253,320]],[[111,302]]],
    18: [[[551,798,732,830]],[[737,841]]],
    19: [[[820,832,979,861]],[[988,797]]],
    20: [[[1321,565,1406,594]],[[1314,602]]],
    21: [[[1249,693,1336,722]],[[1237,709]]],
    22: [[[1108,740,1253,770]],[[1180,778]]],
    23: [[[418,1001,559,1034]],[[406,1018]]],
    24: [[[1640,314,1775,347]],[[1628,326]]],
    25: [[[1173,803,1280,832],[1198,831,1280,861],[1177,860,1280,890]],[[1258,794]]],
    26: [[[1086,1467,1386,1500]],[[1074,1483]]],
    27: [[[1319,791,1412,820],[1319,820,1472,850]],[[1308,819]]],
    28: [[[1239,1376,1459,1410]],[[1228,1392]]],
    29: [[[424,78,580,110]],[[412,93]]],
    30: [[[831,1569,993,1602]],[[819,1584]]],
    31: [[[1095,1359,1185,1390]],[[1195,1395]]],
    32: [[[815,684,957,714]],[[968,704]]],
    33: [[[1031,804,1120,834]],[[1021,819]]]
  };
  var by = {}, box = img.parentNode, host = box.parentNode, now = '', calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  dir.churches.forEach(function (c) { by[c.n] = c; });
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var phone = window.matchMedia ? matchMedia('(pointer: coarse)').matches : 'ontouchstart' in window, zone = box, inner = box, vv = window.visualViewport;
  var css = document.createElement('style');
  css.textContent = '.cm-box{position:relative}.cm-box.cm-on{cursor:pointer}.cm-names{position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;visibility:hidden;filter:drop-shadow(0 0 1px #FFFFFF) drop-shadow(0 0 1px #FFFFFF) drop-shadow(0 0 1px #FFFFFF)}' +
    '.cm-pin{position:absolute;width:18px;height:18px;margin:-9px 0 0 -9px;box-sizing:border-box;border-radius:50%;background:#F5B62E;border:3px solid #0076C8;box-shadow:0 0 0 2px #FFFFFF,0 3px 8px rgba(15,30,51,.3);pointer-events:none}' +
    '.cm-host{position:relative}.cm-card{position:absolute;z-index:5;box-sizing:border-box;width:290px;max-width:calc(100% - 24px);padding:16px 18px;border-radius:18px;background:#FFFFFF;border:1px solid #ECE5D8;border-top:5px solid #0076C8;box-shadow:0 14px 34px rgba(15,30,51,.24);color:#33435A;font-size:14px;line-height:1.45;pointer-events:none}.cm-card[hidden]{display:none}.cm-card.cm-touch{pointer-events:auto}' +
    '.cm-c{display:flex;gap:11px}.cm-c+.cm-c{margin-top:12px;padding-top:12px;border-top:1px solid #ECE5D8}.cm-n{flex:none;width:32px;height:32px;border-radius:50%;background:#E8A317;color:#0F1E33;font-weight:800;font-size:13px;display:flex;align-items:center;justify-content:center}' +
    '.cm-t{min-width:0;display:flex;flex-direction:column;gap:2px}.cm-t b{font-family:"Bricolage Grotesque",sans-serif;font-size:17px;line-height:1.15;color:#0F1E33}.cm-t i{font-style:normal;font-weight:600;color:#23753A;font-size:13px}.cm-t em{font-style:normal;font-weight:600;color:#6B4700}' +
    '.cm-go{margin:10px 0 0;font-weight:700;font-size:13px;color:#0A6A99}.cm-card button{width:100%;min-height:44px;margin-top:10px;border:0;border-radius:999px;background:#0F1E33;color:#FFFFFF;font:700 15px "Instrument Sans",sans-serif;cursor:pointer}' +
    '.cm-zone{position:relative;overflow:hidden;touch-action:pan-y;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}.cm-zone.cm-in{touch-action:none}.cm-move{position:absolute;left:0;top:0}.cm-move img{-webkit-user-drag:none}' +
    '.cm-bar{display:flex;align-items:center;gap:8px;padding:8px 10px 8px 16px;border-top:1px solid #ECE5D8;background:#FFFFFF}.cm-bar p{flex:1;min-width:0;margin:0;font-size:14px;line-height:1.35;color:#33435A}.cm-bar button{flex:none;min-width:44px;height:44px;padding:0 12px;border:1px solid #0F1E33;border-radius:999px;background:#FFFFFF;color:#0F1E33;font:700 14px "Instrument Sans",sans-serif;cursor:pointer;touch-action:manipulation}.cm-bar button.cm-pm{padding:0;width:44px;font-size:24px;line-height:1}.cm-bar button[disabled]{opacity:.35}' +
    '.cm-card.cm-sheet{position:fixed;z-index:60;max-width:none;overflow-y:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;transform-origin:0 0;padding-top:14px}.cm-sheet .cm-c:first-of-type{padding-right:44px}.cm-card [data-go]+.cm-c{margin-top:16px;padding-top:16px;border-top:1px solid #ECE5D8}.cm-card button.cm-x{position:absolute;right:8px;top:8px;width:44px;min-height:44px;margin:0;padding:0;background:none;color:#0F1E33;font-size:26px;line-height:1}' +
    '#church-list>article{scroll-margin-top:24px}#church-list>article:focus{outline:none}#church-list>article.cm-found{border-color:#0076C8!important;box-shadow:0 0 0 3px #0076C8}';
  document.head.appendChild(css);
  var names = new Image(); names.alt = ''; names.className = 'cm-names'; names.setAttribute('aria-hidden', 'true');
  var card = document.createElement('div'); card.className = 'cm-card'; card.hidden = true;
  if (phone) {
    zone = document.createElement('div'); zone.className = 'cm-zone'; inner = document.createElement('div'); inner.className = 'cm-move';
    box.insertBefore(zone, img); zone.appendChild(inner); inner.appendChild(img);
  }
  zone.classList.add('cm-box'); host.classList.add('cm-host'); inner.appendChild(names); (phone ? document.body : host).appendChild(card);
  if (window.requestIdleCallback) requestIdleCallback(load); else setTimeout(load, 800);
  function load() { if (!names.src) names.src = 'church-map-names.webp?v=2'; }

  // Which church is at this point? Names first, then the nearest pin.
  function at(x, y, reach) {
    var n, b, i, hit = [], best = reach * reach;
    for (n in SPOTS) for (i = 0; i < SPOTS[n][0].length; i++) { b = SPOTS[n][0][i]; if (x >= b[0] && x <= b[2] && y >= b[1] && y <= b[3]) return [+n]; }
    for (n in SPOTS) SPOTS[n][1].forEach(function (p) { var d = (p[0] - x) * (p[0] - x) + (p[1] - y) * (p[1] - y); if (d < best - 1) { best = d; hit = [+n]; } else if (hit.length && Math.abs(d - best) <= 1 && hit.indexOf(+n) < 0) hit.push(+n); });
    return hit;
  }
  function spot(e, touch) { var r = img.getBoundingClientRect(), k = W / r.width; return at((e.clientX - r.left) * k, (e.clientY - r.top) * k, Math.max(20, (touch ? 26 : 14) * k)); }
  function clip(list) {
    var pts = [], pc = function (x, y) { return (x / W * 100).toFixed(3) + '% ' + (y / H * 100).toFixed(3) + '%'; };
    list.forEach(function (n) { SPOTS[n][0].forEach(function (b) { pts.push(pc(0, 0), pc(b[0], b[1]), pc(b[2], b[1]), pc(b[2], b[3]), pc(b[0], b[3]), pc(b[0], b[1]), pc(0, 0)); }); });
    return 'polygon(' + pts.join(',') + ')';
  }
  function mini(c) {
    return '<div class="cm-c"><span class="cm-n">' + c.n + '</span><div class="cm-t"><b>' + esc(c.name) + '</b><i>' + esc(c.town) + '</i><span>' + esc(c.pastor) + '</span><span>' + esc(c.addr) + '</span>' + (c.cphone ? '<span>' + esc(c.cphone) + '</span>' : '') + (c.note ? '<em>' + esc(c.note) + '</em>' : '') + '</div></div>';
  }
  function show(list, touch) {
    var key = list.join() + (touch ? 't' : ''); if (key === now) return; now = key;
    [].slice.call(zone.querySelectorAll('.cm-pin')).forEach(function (p) { p.remove(); });
    zone.classList.toggle('cm-on', list.length > 0);
    if (!list.length) { names.style.visibility = 'hidden'; card.hidden = true; return; }
    load(); names.style.clipPath = clip(list); names.style.visibility = 'visible';
    var pin = SPOTS[list[0]][1][0], small = phone || img.clientWidth < 700;
    var dot = document.createElement('span'); dot.className = 'cm-pin'; dot.style.left = pin[0] / W * 100 + '%'; dot.style.top = pin[1] / H * 100 + '%'; if (small) dot.style.transform = 'scale(.7)'; inner.insertBefore(dot, names); // behind the name
    card.className = 'cm-card' + (touch ? ' cm-touch' : '') + (phone && touch ? ' cm-sheet' : '');
    card.removeAttribute('style');
    card.innerHTML = (phone && touch ? '<button type="button" class="cm-x" aria-label="Close">×</button>' : '') + list.map(function (n) { return mini(by[n]) + (touch ? '<button type="button" data-go="' + n + '">See full details</button>' : ''); }).join('') + (touch ? '' : '<p class="cm-go">Click for full details ↓</p>');
    card.hidden = false;
    if (phone && touch) { sheet(); card.scrollTop = 0; return; }
    // Place the card beside the name and pin, without covering them.
    var r = img.getBoundingClientRect(), hr = (phone ? document.body : host).getBoundingClientRect(), k = r.width / W, all = [], cw = card.offsetWidth, ch = card.offsetHeight, gap = 14;
    list.forEach(function (n) { all = all.concat(SPOTS[n][0]); }); all.push([pin[0] - 16, pin[1] - 16, pin[0] + 16, pin[1] + 16]);
    var L = Math.min.apply(0, all.map(function (b) { return b[0]; })) * k, T = Math.min.apply(0, all.map(function (b) { return b[1]; })) * k, R = Math.max.apply(0, all.map(function (b) { return b[2]; })) * k, M = Math.max.apply(0, all.map(function (b) { return b[3]; })) * k;
    var top = r.top, x = Math.max(8, Math.min((L + R) / 2 - cw / 2, r.width - cw - 8)), y;
    if (top + T - ch - gap >= 4) y = T - ch - gap;
    else if (top + M + gap + ch <= innerHeight - 4 || small) y = M + gap;
    else { y = Math.max(4 - top, Math.min((T + M) / 2 - ch / 2, innerHeight - 4 - top - ch)); x = R + gap + cw <= r.width ? R + gap : Math.max(8, L - gap - cw); }
    card.style.left = x + r.left - hr.left + 'px'; card.style.top = y + r.top - hr.top + 'px';
  }
  function go(n) {
    var el = dir.show(n); if (!el) return;
    show([]);
    [].slice.call(document.querySelectorAll('.cm-found')).forEach(function (a) { a.classList.remove('cm-found'); });
    el.classList.add('cm-found'); el.setAttribute('tabindex', '-1'); el.focus({ preventScroll: true });
    el.scrollIntoView({ block: 'center', behavior: calm ? 'instant' : 'smooth' });
    setTimeout(function () { el.classList.remove('cm-found'); }, 6000);
  }
  // Phones: keep the card inside the part of the screen being looked at, the same size even if the whole page is pinched bigger.
  function sheet() {
    if (card.hidden || !card.classList.contains('cm-sheet')) return;
    var s = vv ? vv.scale : 1, w = (vv ? vv.width : document.documentElement.clientWidth) * s, h = (vv ? vv.height : innerHeight) * s, cw = Math.min(w - 20, 440);
    card.style.width = cw + 'px'; card.style.maxHeight = Math.round(h * .6) + 'px';
    card.style.left = (vv ? vv.offsetLeft : 0) + (w - cw) / 2 / s + 'px'; card.style.top = (vv ? vv.offsetTop : 0) + (h - card.offsetHeight - 12) / s + 'px';
    card.style.transform = s > 1.01 ? 'scale(' + 1 / s + ')' : '';
  }
  // Phones: the zoom window. z = zoom (1 = whole map), ox / oy = how far the map is moved.
  var z = 1, ox = 0, oy = 0, MAX = 5, READ = 3, run = 0, bar;
  function fit() { return zone.clientWidth; }
  function tall(k) { var f = fit() * H / W; return Math.round(Math.min(f * k, Math.max(f, Math.min(innerHeight * .6, 560)))); }
  function put(nz, nx, ny) {
    var f = fit(); z = Math.max(1, Math.min(MAX, nz)); if (z < 1.02) z = 1;
    var w = f * z, h = w * H / W, vh = tall(z);
    ox = Math.min(0, Math.max(f - w, nx)); oy = Math.min(0, Math.max(vh - h, ny));
    zone.style.height = vh + 'px'; inner.style.width = w + 'px'; inner.style.transform = 'translate(' + ox + 'px,' + oy + 'px)';
    zone.classList.toggle('cm-in', z > 1);
    if (bar) { bar.querySelector('[data-z="in"]').disabled = z >= MAX; bar.querySelector('[data-z="out"]').disabled = z <= 1; bar.querySelector('[data-z="all"]').hidden = z <= 1; bar.querySelector('p').textContent = z > 1 ? 'Drag to move. Tap a church.' : 'Tap a church, or pinch to zoom.'; }
  }
  // Zoom so the map point (mx, my: 0 to 1) ends up in the middle of the window.
  function glide(nz, mx, my) {
    nz = Math.max(1, Math.min(MAX, nz)); var f = fit(), w = f * nz, a = [z, ox, oy], b = [nz, f / 2 - mx * w, tall(nz) / 2 - my * w * H / W], id = ++run, t0 = 0;
    b[1] = Math.min(0, Math.max(f - w, b[1])); b[2] = Math.min(0, Math.max(tall(nz) - w * H / W, b[2]));
    if (calm) return put(b[0], b[1], b[2]);
    requestAnimationFrame(function step(t) {
      if (id !== run) return; t0 = t0 || t; var q = Math.min(1, (t - t0) / 280); q = 1 - Math.pow(1 - q, 3);
      put(a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q, a[2] + (b[2] - a[2]) * q); if (q < 1) requestAnimationFrame(step);
    });
  }
  function middle() { var w = fit() * z; return [(fit() / 2 - ox) / w, (zone.clientHeight / 2 - oy) / (w * H / W)]; }
  function tap(e) {
    var l = spot(e, true), r = img.getBoundingClientRect(), mx = (e.clientX - r.left) / r.width, my = (e.clientY - r.top) / r.height, nz = Math.max(z, READ);
    if (!l.length) { show([]); if (z < 1.5) glide(nz, mx, my); return; }
    var b = SPOTS[l[0]][0], p = SPOTS[l[0]][1][0]; mx = (Math.min(b[0][0], p[0]) + Math.max(b[0][2], p[0])) / 2 / W; my = (b[0][1] + b[b.length - 1][3]) / 2 / H;
    show(l, true); glide(nz, mx, my);
    // If the card would sit on top of the church, slide the page up a little.
    var c = card.getBoundingClientRect(), f = fit(), top = zone.getBoundingClientRect().top, h = f * nz * H / W, y = top + my * h + Math.min(0, Math.max(tall(nz) - h, tall(nz) / 2 - my * h)), over = y + 50 - c.top;
    if (over > 0) window.scrollBy({ top: over, behavior: calm ? 'instant' : 'smooth' });
  }
  if (phone) {
    bar = document.createElement('div'); bar.className = 'cm-bar';
    bar.innerHTML = '<p></p><button type="button" data-z="all" hidden>Whole map</button><button type="button" class="cm-pm" data-z="out" aria-label="Zoom out">−</button><button type="button" class="cm-pm" data-z="in" aria-label="Zoom in">+</button>';
    box.appendChild(bar); put(1, 0, 0);
    bar.addEventListener('click', function (e) { var b = e.target.closest('[data-z]'), d = b && b.getAttribute('data-z'), m = middle(); if (!d) return; if (d === 'all') { show([]); glide(1, .5, .5); } else glide(d === 'in' ? z * 1.6 : z / 1.6, m[0], m[1]); });
    var hold = null, moved = false, start = function (e) {
      var r = zone.getBoundingClientRect(), t = e.touches; if (!t.length) { hold = null; return; } run++;
      var two = t.length > 1, x = two ? (t[0].clientX + t[1].clientX) / 2 : t[0].clientX, y = two ? (t[0].clientY + t[1].clientY) / 2 : t[0].clientY;
      hold = { two: two, x: x - r.left - ox, y: y - r.top - oy, sx: x, sy: y, z: z, d: two ? Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY) || 1 : 0 };
      if (two) { moved = true; e.preventDefault(); } else if (e.type === 'touchstart') moved = false;
    };
    zone.addEventListener('touchstart', start, { passive: false });
    zone.addEventListener('touchend', start); zone.addEventListener('touchcancel', function () { hold = null; });
    zone.addEventListener('touchmove', function (e) {
      var t = e.touches; if (!hold || (t.length > 1) !== hold.two) return;
      var r = zone.getBoundingClientRect();
      if (hold.two) {
        e.preventDefault(); var d = Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY), nz = Math.max(1, Math.min(MAX, hold.z * d / hold.d)), g = nz / hold.z;
        put(nz, (t[0].clientX + t[1].clientX) / 2 - r.left - hold.x * g, (t[0].clientY + t[1].clientY) / 2 - r.top - hold.y * g);
      } else {
        if (!moved && Math.hypot(t[0].clientX - hold.sx, t[0].clientY - hold.sy) < 8) return; moved = true;
        if (z > 1) { e.preventDefault(); put(z, t[0].clientX - r.left - hold.x, t[0].clientY - r.top - hold.y); }
      }
    }, { passive: false });
    ['gesturestart', 'gesturechange'].forEach(function (n) { zone.addEventListener(n, function (e) { e.preventDefault(); }); });
    if (vv) { vv.addEventListener('resize', sheet); vv.addEventListener('scroll', sheet); }
    window.addEventListener('scroll', function () { sheet(); if (now) { var r = zone.getBoundingClientRect(); if (r.bottom < -40 || r.top > innerHeight + 40) show([]); } }, { passive: true });
  }
  var touching = false;
  zone.addEventListener('pointerdown', function (e) { touching = e.pointerType !== 'mouse'; });
  zone.addEventListener('pointermove', function (e) { if (e.pointerType === 'mouse') { touching = false; show(spot(e)); } });
  zone.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') show([]); });
  zone.addEventListener('click', function (e) { if (phone && touching) { if (!moved) tap(e); return; } var l = spot(e, touching); if (touching) show(l, true); else if (l.length) go(l[0]); });
  card.addEventListener('click', function (e) { if (e.target.closest('.cm-x')) return show([]); var b = e.target.closest('[data-go]'); if (b) go(+b.getAttribute('data-go')); });
  document.addEventListener('pointerdown', function (e) { if (now && !host.contains(e.target) && !card.contains(e.target)) show([]); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') show([]); });
  var wide = innerWidth; window.addEventListener('resize', function () { if (phone && innerWidth === wide) return sheet(); wide = innerWidth; show([]); if (phone) { run++; put(1, 0, 0); } });
  // A link like our-churches.html#church-31 opens straight to that church.
  function linked() { var m = /^#church-(\d+)$/.exec(location.hash); if (m && by[m[1]]) go(+m[1]); }
  window.addEventListener('hashchange', linked); setTimeout(linked, 100);
})();
