/* NRBA Job Board: shows the listings in jobs.json, which is edited with the website editor. */
(function (root) {
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function lines(s) { return String(s || '').split(/\n+/).map(function (x) { return x.replace(/^\s*[•·*-]\s+/, '').trim(); }).filter(Boolean); }
  function list(title, s) { var l = lines(s); return l.length ? '<h4>' + title + '</h4><ul>' + l.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' : ''; }
  function nice(d) { var p = String(d || '').split('-'); return p.length === 3 ? ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'][+p[1] - 1] + ' ' + (+p[2]) + ', ' + p[0] : ''; }
  function today() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function open(j) { return j && j.title && !j.hidden && (!j.closes || j.closes >= today()); }
  function card(j) {
    var ministry = j.type !== 'other';
    var facts = [['Hours', [j.schedule, j.hours].filter(Boolean).join(', ')], ['Pay', j.pay], ['Reports to', j.reportsTo], ['Apply by', nice(j.closes)]].filter(function (f) { return f[1]; });
    var mail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(j.email || '') ? j.email : '';
    var link = /^https?:\/\//i.test(j.link || '') ? j.link : '';
    var more = list('Responsibilities', j.duties) + list('Qualifications', j.qualifications);
    var how = (j.apply ? '<p>' + esc(j.apply) + '</p>' : '') +
      (mail || j.phone ? '<p class="jb-contact">' + [mail ? '<a href="mailto:' + esc(mail) + '?subject=' + encodeURIComponent(j.title + ' – ' + j.church) + '">' + esc(mail) + '</a>' : '', j.phone ? '<a href="tel:' + esc(String(j.phone).replace(/[^\d+]/g, '')) + '">' + esc(j.phone) + '</a>' : ''].filter(Boolean).join(' · ') + '</p>' : '');
    return '<article class="jb-card ' + (ministry ? 'is-ministry' : 'is-other') + '" id="' + esc(j.id) + '"' + (j.closes ? ' data-closes="' + esc(j.closes) + '"' : '') + '>' +
      '<p class="jb-church">' + esc(j.church) + (j.location ? ' · ' + esc(j.location) : '') + '</p><h3>' + esc(j.title) + '</h3>' +
      (facts.length ? '<dl class="jb-facts">' + facts.map(function (f) { return '<div><dt>' + f[0] + '</dt><dd>' + esc(f[1]) + '</dd></div>'; }).join('') + '</dl>' : '') +
      String(j.summary || '').split(/\n+/).filter(Boolean).map(function (p) { return '<p class="jb-text">' + esc(p) + '</p>'; }).join('') +
      (more ? '<details><summary>Responsibilities and qualifications</summary><div class="jb-more">' + more + '</div></details>' : '') +
      (how ? '<div class="jb-how"><h4>' + 'How to apply' + '</h4>' + how + '</div>' : '') +
      '<div class="jb-actions">' +
      (link ? '<a class="jb-btn" href="' + esc(link) + '" target="_blank" rel="noopener">More information ↗</a>' : '') + '</div></article>';
  }
  if (typeof module !== 'undefined') { module.exports = { card: card, open: open }; return; }
  function paint(jobs) {
    ['ministry', 'other'].forEach(function (t) {
      var box = document.querySelector('[data-jobs="' + t + '"]'); if (!box) return;
      box.innerHTML = jobs.filter(function (j) { return open(j) && (j.type === 'other' ? 'other' : 'ministry') === t; }).map(card).join('');
    });
    empties();
  }
  function empties() { [].forEach.call(document.querySelectorAll('[data-jobs-empty]'), function (e) { var b = document.querySelector('[data-jobs="' + e.getAttribute('data-jobs-empty') + '"]'); e.hidden = !!(b && b.children.length); }); }
  if (!document.querySelector('[data-jobs]')) return;
  [].forEach.call(document.querySelectorAll('.jb-card[data-closes]'), function (c) { if (c.getAttribute('data-closes') < today()) c.remove(); });
  empties();
  fetch('jobs.json', { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (d) {
    paint(d.jobs || []);
    var t = location.hash && document.getElementById(decodeURIComponent(location.hash.slice(1))); if (t) t.scrollIntoView();
  }).catch(function () {});
})(this);
