/*
  NRBA church spotlights
  ----------------------
  Reads happenings.json and shows each item that hasn't expired yet.
  happenings.json is refreshed every two weeks from the church happenings search.
  If the file can't be read, the page keeps the spotlights written into it.
*/
(function () {
  var box = document.querySelector('[data-spotlights]');
  if (!box || !window.fetch) return;
  var COLORS = { blue: ['#E3F1FA', '#0A4F73', '#1E8BC8'], green: ['#E2F3E6', '#1A5A2B', '#2E9A4E'], gold: ['#FBEFD3', '#6B4700', '#E8A317'], red: ['#FBE3DF', '#8A2414', '#DB4430'] };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function day(s) { var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(s || ''); return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null; }
  function nice(d) { return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }); }
  function safeUrl(u) { u = String(u || '').trim(); return /^(https?:\/\/|[\w./-]+$)/i.test(u) && !/^javascript:/i.test(u) ? u : ''; }
  fetch('happenings.json?v=' + Date.now(), { cache: 'no-store' }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }).then(function (data) {
    var today = new Date(); today.setHours(0, 0, 0, 0);
    var items = (data.items || []).filter(function (it) {
      var exp = day(it.expires);
      if (!exp) { var d = day(it.date) || day(data.updated); exp = d ? new Date(d.getTime() + 28 * 86400000) : null; }
      return !exp || exp >= today;
    });
    if (!items.length) {
      box.innerHTML = '<p style="margin:0;padding:28px;border-radius:24px;background:#FFFFFF;border:1px solid #ECE5D8;font-size:17px;grid-column:1/-1">New church spotlights are added every two weeks. Check back soon!</p>';
      return;
    }
    box.innerHTML = items.map(function (it) {
      var c = COLORS[it.color] || COLORS.blue, img = safeUrl(it.image), link = safeUrl(it.link), d = day(it.date);
      return '<article style="display:flex;flex-direction:column;border-radius:28px;background:#FFFFFF;border:1px solid #ECE5D8;overflow:hidden">' +
        (img ? '<img src="' + esc(img) + '" alt="' + esc(it.title) + '" style="width:100%;aspect-ratio:4/3;object-fit:cover;display:block;background:#F2ECE1" onerror="this.remove()">'
             : '<div aria-hidden="true" style="height:10px;background:' + c[2] + '"></div>') +
        '<div style="display:flex;flex-direction:column;gap:10px;padding:24px 26px 28px;flex-grow:1">' +
        '<div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center"><span style="font-size:13px;font-weight:700;padding:6px 12px;border-radius:999px;background:' + c[0] + ';color:' + c[1] + '">' + esc(it.tag || 'Spotlight') + '</span>' +
        (d ? '<span style="font-size:13px;color:#4A5568">' + esc(nice(d)) + '</span>' : '') + '</div>' +
        '<h3 style="margin:0;font-family:\'Bricolage Grotesque\',sans-serif;font-size:24px;line-height:1.15;font-weight:700">' + esc(it.title) + '</h3>' +
        (it.church ? '<span style="font-size:14px;font-weight:700;color:#23753A">' + esc(it.church) + '</span>' : '') +
        '<p style="margin:0;font-size:16px;line-height:1.6;color:#4A5568">' + esc(it.summary) + '</p>' +
        (link ? '<a href="' + esc(link) + '" style="margin-top:auto;align-self:flex-start;font-weight:700;color:#0A6A99;text-decoration:none;padding:6px 0">Read more →</a>' : '') +
        '</div></article>';
    }).join('');
  }).catch(function (err) { if (window.console) console.warn('NRBA spotlights: showing saved spotlights instead.', err); });
})();
