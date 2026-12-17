/* Our Churches map: pointing at a pin or name turns the name blue and shows a small card; clicking goes to that church in the directory.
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
  var css = document.createElement('style');
  css.textContent = '.cm-box{position:relative}.cm-box.cm-on{cursor:pointer}.cm-names{position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;visibility:hidden;filter:drop-shadow(0 0 1px #FFFFFF) drop-shadow(0 0 1px #FFFFFF) drop-shadow(0 0 1px #FFFFFF)}' +
    '.cm-pin{position:absolute;width:18px;height:18px;margin:-9px 0 0 -9px;box-sizing:border-box;border-radius:50%;background:#F5B62E;border:3px solid #0076C8;box-shadow:0 0 0 2px #FFFFFF,0 3px 8px rgba(15,30,51,.3);pointer-events:none}' +
    '.cm-host{position:relative}.cm-card{position:absolute;z-index:5;box-sizing:border-box;width:290px;max-width:calc(100% - 24px);padding:16px 18px;border-radius:18px;background:#FFFFFF;border:1px solid #ECE5D8;border-top:5px solid #0076C8;box-shadow:0 14px 34px rgba(15,30,51,.24);color:#33435A;font-size:14px;line-height:1.45;pointer-events:none}.cm-card[hidden]{display:none}.cm-card.cm-touch{pointer-events:auto}' +
    '.cm-c{display:flex;gap:11px}.cm-c+.cm-c{margin-top:12px;padding-top:12px;border-top:1px solid #ECE5D8}.cm-n{flex:none;width:32px;height:32px;border-radius:50%;background:#E8A317;color:#0F1E33;font-weight:800;font-size:13px;display:flex;align-items:center;justify-content:center}' +
    '.cm-t{min-width:0;display:flex;flex-direction:column;gap:2px}.cm-t b{font-family:"Bricolage Grotesque",sans-serif;font-size:17px;line-height:1.15;color:#0F1E33}.cm-t i{font-style:normal;font-weight:600;color:#23753A;font-size:13px}.cm-t em{font-style:normal;font-weight:600;color:#6B4700}' +
    '.cm-go{margin:10px 0 0;font-weight:700;font-size:13px;color:#0A6A99}.cm-card button{width:100%;min-height:44px;margin-top:10px;border:0;border-radius:999px;background:#0F1E33;color:#FFFFFF;font:700 15px "Instrument Sans",sans-serif;cursor:pointer}' +
    '#church-list>article{scroll-margin-top:24px}#church-list>article:focus{outline:none}#church-list>article.cm-found{border-color:#0076C8!important;box-shadow:0 0 0 3px #0076C8}';
  document.head.appendChild(css);
  var names = new Image(); names.alt = ''; names.className = 'cm-names'; names.setAttribute('aria-hidden', 'true');
  var card = document.createElement('div'); card.className = 'cm-card'; card.hidden = true;
  box.classList.add('cm-box'); host.classList.add('cm-host'); box.appendChild(names); host.appendChild(card);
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
    [].slice.call(box.querySelectorAll('.cm-pin')).forEach(function (p) { p.remove(); });
    box.classList.toggle('cm-on', list.length > 0);
    if (!list.length) { names.style.visibility = 'hidden'; card.hidden = true; return; }
    load(); names.style.clipPath = clip(list); names.style.visibility = 'visible';
    var pin = SPOTS[list[0]][1][0], small = img.clientWidth < 700;
    var dot = document.createElement('span'); dot.className = 'cm-pin'; dot.style.left = pin[0] / W * 100 + '%'; dot.style.top = pin[1] / H * 100 + '%'; if (small) dot.style.transform = 'scale(.7)'; box.insertBefore(dot, names); // behind the name
    card.className = 'cm-card' + (touch ? ' cm-touch' : '');
    card.innerHTML = list.map(function (n) { return mini(by[n]) + (touch ? '<button type="button" data-go="' + n + '">See full details</button>' : ''); }).join('') + (touch ? '' : '<p class="cm-go">Click for full details ↓</p>');
    card.hidden = false;
    // Place the card beside the name and pin, without covering them.
    var r = img.getBoundingClientRect(), hr = host.getBoundingClientRect(), k = r.width / W, all = [], cw = card.offsetWidth, ch = card.offsetHeight, gap = 14;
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
  var touching = false;
  box.addEventListener('pointerdown', function (e) { touching = e.pointerType !== 'mouse'; });
  box.addEventListener('pointermove', function (e) { if (e.pointerType === 'mouse') { touching = false; show(spot(e)); } });
  box.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') show([]); });
  box.addEventListener('click', function (e) { var l = spot(e, touching); if (touching) show(l, true); else if (l.length) go(l[0]); });
  card.addEventListener('click', function (e) { var b = e.target.closest('[data-go]'); if (b) go(+b.getAttribute('data-go')); });
  document.addEventListener('pointerdown', function (e) { if (now && !host.contains(e.target)) show([]); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') show([]); });
  window.addEventListener('resize', function () { show([]); });
  // A link like our-churches.html#church-31 opens straight to that church.
  function linked() { var m = /^#church-(\d+)$/.exec(location.hash); if (m && by[m[1]]) go(+m[1]); }
  window.addEventListener('hashchange', linked); setTimeout(linked, 100);
})();
