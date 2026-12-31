/*
  NRBA site search — the magnifying glass in the header.
  It reads the website's own pages when someone searches, so new or edited
  pages are found automatically. Extra page names and keywords can be added
  to QUICK below.
*/
(function () {
  if (window.__nrbaSearch) return;
  window.__nrbaSearch = true;
  try { if (window.top !== window.self) return; } catch (e) { return; }

  // Pages that are always searched (menu pages are added automatically).
  var PAGES = ['index.html', 'gospel.html', 'about.html', 'contact.html', 'pastoring-together.html', 'church-health.html',
    'carenet.html', 'apply-for-funds.html', 'resources.html', 'mission-partnerships.html', 'church-planting.html', 'send-me.html', 'ark-trip.html',
    'around-the-association.html', 'happenings.html', 'christmas-eve.html', 'jobs.html', 'events.html', 'calendar.html', 'our-churches.html'];

  // Best matches for common searches: title, link, short description, keywords people might type.
  var QUICK = [
    ['Apply for Funds', 'apply-for-funds.html', 'Scholarships, mission trips, church planting and counseling costs: every application in one place.', 'apply for funds fund funding money grant grants financial assistance aid help application applications scholarship scholarships education college seminary student jerusalem local project'],
    ['Send Me! Mission Trip Application', 'send-me.html', 'Apply online for NRBA help with a mission trip. Due 30 days before you leave.', 'mission trip application apply funding financial assistance send me scholarship trip money'],
    ['Missions Conference & Area-Wide Celebration', 'mission-partnerships.html#missions-conference', 'Our missions conference with IMB missionaries and the sample schedule.', 'missions conference mission conference celebration imb missionaries'],
    ['Pastoring Together', 'pastoring-together.html', 'No pastor should have to pastor alone: cohorts, fellowship and encouragement.', 'pastor together pastoring together pastors cohort cohorts fellowship ministers wives bi-vocational'],
    ['Coffee or Lunch with Your AMS', 'pastoring-together.html#coffee-with-your-ams', 'Meet Derik Davis, our Associational Mission Strategist, for coffee or lunch.', 'ams associational mission strategist derik coffee lunch meet talk pastor'],
    ['Mission Trip Atlas', 'https://newriverbaptist.github.io/Go/', 'Explore where your church could go: needs, ministry ideas, airfare and prayer lists for every nation.', 'mission trip atlas missions atlas countries nations go map'],
    ['Block Party Trailer', 'resources.html#block-party-trailer', 'Help build it, and borrow it for your church’s next outreach.', 'block party trailer outreach borrow'],
    ['Give', 'index.html#give', 'Support the work of the association.', 'give giving donate donation offering tithe'],
    ['Our Churches', 'our-churches.html', 'Find one of our 33 churches on the map and in the directory, with service times.', 'churches church directory find a church service times map near me'],
    ['Contact Us', 'contact.html', 'Call, email or visit our office in Jacksonville.', 'contact phone email office address hours call'],
    ['Job Board', 'jobs.html', 'Pastor, ministry staff and other job openings at our churches.', 'jobs job board employment openings hiring staff positions'],
    ['Church Happenings', 'happenings.html', 'Special events at churches across the association.', 'happenings church events revival vbs'],
    ['Calendar', 'calendar.html', 'Every association date on our shared Google Calendar.', 'calendar dates schedule meetings'],
    ['Counseling & Life Support', 'carenet.html', 'CareNet counseling at our office, and help with the cost of Christian counseling.', 'counseling counselor carenet life support care help'],
    ['The Gospel', 'gospel.html', 'Do you know Jesus personally? Read the good news.', 'gospel jesus salvation saved receive christ'],
    ['Helping New Churches Start', 'church-planting.html', 'Church planting partnership and the new churches we helped start.', 'church planting plant new church start']
  ];

  var STOP = { the: 1, a: 1, an: 1, and: 1, of: 1, to: 1, for: 1, in: 1, on: 1, at: 1, my: 1, our: 1, is: 1, with: 1 };
  function norm(s) { return String(s || '').toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9]+/g, ' ').trim(); }
  function stem(w) {
    if (w.length > 5 && /ing$/.test(w)) return w.slice(0, -3);
    if (w.length > 4 && /ies$/.test(w)) return w.slice(0, -3) + 'y';
    if (w.length > 3 && /s$/.test(w) && !/ss$/.test(w)) return w.slice(0, -1);
    return w;
  }
  function words(s) { return norm(s).split(' ').filter(function (w) { return w && !STOP[w]; }).map(stem); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  // ---------- Header button and search window ----------
  var actions = document.querySelector('.header-actions');
  if (!actions || document.getElementById('search-open')) return;
  var glass = '<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><circle cx="10.5" cy="10.5" r="6.5"></circle><path d="M15.5 15.5L21 21"></path></svg>';
  var btn = document.createElement('button');
  btn.type = 'button'; btn.id = 'search-open'; btn.className = 'btn-search';
  btn.setAttribute('aria-label', 'Search the website'); btn.title = 'Search';
  btn.innerHTML = glass;
  var menuBtn = document.getElementById('menu-open');
  actions.insertBefore(btn, menuBtn || null);

  var box = document.createElement('div');
  box.className = 'search-overlay'; box.id = 'site-search'; box.hidden = true;
  box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'Search the website');
  box.innerHTML = '<div class="search-inner">' +
    '<div class="search-bar">' + glass +
    '<input type="search" id="search-q" placeholder="Search: mission trip application, missions conference…" autocomplete="off" aria-label="Search the website">' +
    '<button type="button" class="search-close" id="search-close" aria-label="Close search">Close</button></div>' +
    '<p class="search-status" id="search-status" aria-live="polite">Type a word or two, like <em>mission trip application</em>, <em>missions conference</em> or <em>pastoring together</em>.</p>' +
    '<ol class="search-results" id="search-results"></ol></div>';
  document.body.appendChild(box);
  var q = box.querySelector('#search-q'), list = box.querySelector('#search-results'), status = box.querySelector('#search-status');

  function open() { box.hidden = false; document.body.classList.add('menu-open'); q.focus(); load(); }
  function close() { box.hidden = true; document.body.classList.remove('menu-open'); btn.focus(); }
  btn.addEventListener('click', open);
  box.querySelector('#search-close').addEventListener('click', close);
  box.addEventListener('click', function (e) { if (e.target === box) close(); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !box.hidden) close();
    if (e.key === '/' && box.hidden && !/input|textarea|select/i.test((document.activeElement || {}).tagName || '')) { e.preventDefault(); open(); }
  });

  // ---------- Index the site's pages ----------
  var chunks = null, loading = null;
  function addChunk(arr, o) {
    o.titleW = words(o.title + ' ' + (o.section || ''));
    o.textW = words(o.text + ' ' + (o.keys || ''));
    o.textN = ' ' + norm(o.title + ' ' + (o.section || '') + ' ' + o.text + ' ' + (o.keys || '')) + ' ';
    arr.push(o);
  }
  function indexPage(url, html, arr) {
    var doc = new DOMParser().parseFromString(html, 'text/html');
    var pageTitle = (doc.querySelector('title') || {}).textContent || url;
    pageTitle = pageTitle.split('|')[0].trim();
    doc.querySelectorAll('script,style,noscript,header,footer,nav,.menu-overlay,.search-overlay,svg,[hidden]').forEach(function (n) { n.remove(); });
    var root = doc.querySelector('main') || doc.body;
    if (!root) return;
    var cur = { page: url, title: pageTitle, section: '', anchor: '', text: '' };
    var walker = doc.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT);
    var node;
    function flush() { if (cur.text.trim() || cur.section) addChunk(arr, cur); }
    while ((node = walker.nextNode())) {
      if (node.nodeType === 1 && /^H[1-3]$/.test(node.tagName)) {
        flush();
        var holder = node.id ? node : node.closest('[id]');
        cur = { page: url, title: pageTitle, section: node.textContent.replace(/\s+/g, ' ').trim(), anchor: holder && holder !== root ? holder.id : '', text: '' };
        continue; // the heading's own text is skipped below
      }
      if (node.nodeType === 3) {
        var p = node.parentElement;
        if (p && /^H[1-3]$/.test(p.tagName)) continue;
        if (p && p.closest && /^H[1-3]$/.test((p.closest('h1,h2,h3') || {}).tagName || '')) continue;
        cur.text += ' ' + node.nodeValue;
      }
    }
    flush();
  }
  function load() {
    if (chunks || loading) return loading;
    var arr = [];
    QUICK.forEach(function (x) { addChunk(arr, { page: x[1], title: x[0], section: '', anchor: '', text: x[2], keys: x[3], quick: true }); });
    var pages = PAGES.slice();
    (window.NRBA_MENU || []).forEach(function (it) {
      [it].concat(it.subs || []).forEach(function (s) {
        var l = (s.link || '').split('#')[0];
        if (/^[a-z0-9-]+\.html$/i.test(l) && pages.indexOf(l) < 0) pages.push(l);
      });
    });
    loading = Promise.all(pages.map(function (u) {
      return fetch(u, { cache: 'no-cache' }).then(function (r) { return r.ok ? r.text() : ''; })
        .then(function (h) { if (h) indexPage(u, h, arr); }).catch(function () {});
    })).then(function () { chunks = arr; if (q.value.trim()) run(); });
    return loading;
  }

  // ---------- Search ----------
  function score(c, terms, phrase) {
    var s = 0, all = true; c._all = false;
    terms.forEach(function (t) {
      var inTitle = c.titleW.some(function (w) { return w === t || (t.length > 3 && w.indexOf(t) === 0); });
      var n = 0;
      c.textW.forEach(function (w) { if (w === t || (t.length > 3 && w.indexOf(t) === 0)) n++; });
      if (!inTitle && !n) all = false;
      s += (inTitle ? 12 : 0) + Math.min(n, 6);
    });
    if (!s) return 0;
    c._all = all;
    if (all) s += 20 * terms.length;
    if (phrase && c.textN.indexOf(' ' + phrase + ' ') >= 0) s += 25;
    if (c.quick && all) s += 30;
    return s;
  }
  function snippet(c, terms) {
    var text = c.text.replace(/\s+/g, ' ').trim();
    var low = text.toLowerCase(), at = -1;
    terms.some(function (t) { at = low.indexOf(t); return at >= 0; });
    var start = Math.max(0, at - 70), piece = text.slice(start, start + 190);
    var out = (start > 0 ? '…' : '') + esc(piece) + (start + 190 < text.length ? '…' : '');
    terms.forEach(function (t) {
      if (t.length < 3) return;
      out = out.replace(new RegExp('\\b(' + t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '[a-z]*)', 'gi'), '<mark>$1</mark>');
    });
    return out;
  }
  function run() {
    var raw = q.value.trim();
    if (!raw) { list.innerHTML = ''; status.innerHTML = 'Type a word or two, like <em>mission trip application</em>, <em>missions conference</em> or <em>pastoring together</em>.'; return; }
    if (!chunks) { status.textContent = 'Searching…'; return; }
    var terms = words(raw);
    if (!terms.length) return;
    var phrase = norm(raw);
    var seen = {}, res = chunks.map(function (c) { return { c: c, s: score(c, terms, phrase) }; })
      .filter(function (r) { return r.s > 0; })
      .sort(function (a, b) { return b.s - a.s; })
      .filter(function (r) {
        var key = r.c.page + '#' + (r.c.anchor || r.c.section);
        if (seen[key]) return false; seen[key] = 1; return true;
      });
    var exact = res.filter(function (r) { return r.c._all; });
    var partial = !exact.length && res.length;
    if (exact.length) res = exact;
    var best = res.length ? res[0].s : 0;
    res = res.filter(function (r) { return r.s >= best * 0.25; }).slice(0, partial ? 5 : 12);
    if (!res.length) { list.innerHTML = ''; status.innerHTML = 'No results for “' + esc(raw) + '”. Try a different word, or <a href="contact.html">contact the office</a>.'; return; }
    status.textContent = partial ? 'No page has all of those words. Here are the closest matches for “' + raw + '”.' :
      res.length + (res.length === 1 ? ' result' : ' results') + ' for “' + raw + '”';
    list.innerHTML = res.map(function (r) {
      var c = r.c, href = c.page + (c.anchor && c.page.indexOf('#') < 0 ? '#' + c.anchor : '');
      var ext = /^https?:/.test(c.page);
      var where = c.quick ? (ext ? 'Opens in a new tab' : 'Best match') : (c.section ? c.title + ' › ' + c.section : c.title);
      var head = c.quick ? c.title : (c.section || c.title);
      return '<li><a href="' + esc(href) + '"' + (ext ? ' target="_blank" rel="noopener"' : '') + '><span class="sr-where">' + esc(where) + '</span>' +
        '<span class="sr-title">' + esc(head) + '</span><span class="sr-snip">' + snippet(c, terms) + '</span></a></li>';
    }).join('');
  }
  var timer;
  q.addEventListener('input', function () { clearTimeout(timer); timer = setTimeout(run, 120); });
  q.addEventListener('keydown', function (e) {
    if (e.key === 'Enter') { var a = list.querySelector('a'); if (a) { e.preventDefault(); a.click(); } }
  });
  list.addEventListener('click', function (e) { if (e.target.closest('a')) { box.hidden = true; document.body.classList.remove('menu-open'); } });
})();
