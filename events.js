/*
  NRBA live events
  ----------------
  Reads upcoming events from the association's public Google Calendar and shows
  them on the site. Nothing here needs editing; settings live in site-config.js.

  In a Google Calendar event's description, these optional lines are recognized:
    Image: christmas-dinner.jpg          (a picture uploaded to the website)
    Image: https://drive.google.com/...  (a Google Drive picture shared "Anyone with the link")
    Link: https://...                    (a registration or info page)
    RSVP: https://forms.gle/...          (adds a gold RSVP button)
  An image attached to the event from Google Drive also works.
  If the calendar can't be reached, the page keeps the events written into it.
*/
(function () {
  var cfg = window.NRBA_CONFIG || {};
  var boxes = document.querySelectorAll('[data-events]');
  if (!boxes.length || !cfg.apiKey || /PASTE/i.test(cfg.apiKey)) return;

  var COLORS = [['#C9361F', '#FFFFFF'], ['#E8A317', '#0F1E33'], ['#0A6A99', '#FFFFFF'], ['#23753A', '#FFFFFF']];
  var TZ = cfg.timeZone || 'America/New_York';

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function textFromHtml(h) {
    if (!h) return '';
    var withBreaks = h.replace(/<br\s*\/?>/gi, '\n').replace(/<\/(p|div|li)>/gi, '\n');
    var doc = new DOMParser().parseFromString(withBreaks, 'text/html');
    return (doc.body.textContent || '').replace(/ /g, ' ');
  }
  function driveId(url) {
    var m = url.match(/drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?(?:export=\w+&)?id=)([\w-]+)/) ||
            url.match(/[?&]id=([\w-]+)/);
    return m ? m[1] : null;
  }
  function imageUrl(v) {
    v = (v || '').trim();
    if (!v) return '';
    if (/drive\.google\.com/.test(v)) {
      var id = driveId(v);
      return id ? 'https://drive.google.com/thumbnail?id=' + id + '&sz=w1600' : '';
    }
    if (/^https?:\/\//i.test(v)) return v;
    return encodeURI(v.replace(/^\/+/, ''));
  }

  function parse(ev) {
    var text = textFromHtml(ev.description || '');
    var img = '', link = '', rsvp = '', lines = [];
    text.split('\n').forEach(function (line) {
      var m = line.match(/^\s*(image|photo|flyer)\s*:\s*(.+)$/i);
      var l = line.match(/^\s*(link|register|registration|more info)\s*:\s*(\S+)/i);
      var rv = line.match(/^\s*(rsvp|sign ?up)\s*:\s*(\S+)/i);
      if (m) img = imageUrl(m[2]);
      else if (rv) rsvp = rv[2];
      else if (l) link = l[2];
      else lines.push(line);
    });
    if (!img && ev.attachments) {
      for (var i = 0; i < ev.attachments.length; i++) {
        var a = ev.attachments[i];
        if (/^image\//.test(a.mimeType || '') && a.fileId) {
          img = 'https://drive.google.com/thumbnail?id=' + a.fileId + '&sz=w1600';
          break;
        }
      }
    }
    var allDay = !!(ev.start && ev.start.date && !ev.start.dateTime);
    var start = allDay ? new Date(ev.start.date + 'T12:00:00') : new Date(ev.start.dateTime);
    var end = ev.end ? (allDay ? new Date(new Date(ev.end.date + 'T12:00:00').getTime() - 86400000) : new Date(ev.end.dateTime)) : start;
    return {
      title: ev.summary || 'Untitled event',
      location: ev.location || '',
      about: lines.join('\n').replace(/\n{3,}/g, '\n\n').trim(),
      image: img, link: link, rsvp: rsvp, allDay: allDay, start: start, end: end,
      gcal: ev.htmlLink || ''
    };
  }

  function fmt(d, opts) { return d.toLocaleString('en-US', Object.assign({ timeZone: TZ }, opts)); }
  function sameDay(a, b) { return fmt(a, { year: 'numeric', month: 'numeric', day: 'numeric' }) === fmt(b, { year: 'numeric', month: 'numeric', day: 'numeric' }); }
  function when(e) {
    var multi = !sameDay(e.start, e.end);
    if (multi) {
      var sm = fmt(e.start, { month: 'long' }), em = fmt(e.end, { month: 'long' });
      var sy = fmt(e.start, { year: 'numeric' }), ey = fmt(e.end, { year: 'numeric' });
      if (sy !== ey) return fmt(e.start, { month: 'long', day: 'numeric', year: 'numeric' }) + ' – ' + fmt(e.end, { month: 'long', day: 'numeric', year: 'numeric' });
      if (sm === em) return sm + ' ' + fmt(e.start, { day: 'numeric' }) + '–' + fmt(e.end, { day: 'numeric' }) + ', ' + sy;
      return fmt(e.start, { month: 'long', day: 'numeric' }) + ' – ' + fmt(e.end, { month: 'long', day: 'numeric' }) + ', ' + sy;
    }
    var day = fmt(e.start, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
    return e.allDay ? day : day + ' · ' + fmt(e.start, { hour: 'numeric', minute: '2-digit' });
  }
  function shortWhen(e) {
    return e.allDay || !sameDay(e.start, e.end) ? when(e) : fmt(e.start, { weekday: 'short', month: 'short', day: 'numeric' }) + ' · ' + fmt(e.start, { hour: 'numeric', minute: '2-digit' });
  }
  function clip(s, n) { return s.length > n ? s.slice(0, n).replace(/\s+\S*$/, '') + '…' : s; }
  function stamp(e) {
    function z(d, dateOnly) {
      if (dateOnly) return d.toISOString().slice(0, 10).replace(/-/g, '');
      return d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
    }
    if (e.allDay) return z(e.start, true) + '/' + z(new Date(e.end.getTime() + 86400000), true);
    return z(e.start) + '/' + z(e.end);
  }
  function addLink(e) {
    return 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent(e.title) +
      '&dates=' + stamp(e) + '&location=' + encodeURIComponent(e.location) + '&details=' + encodeURIComponent(e.about);
  }
  function dateBlock(e, i, size) {
    var c = COLORS[i % COLORS.length];
    var big = size === 'big';
    return '<div style="flex:0 0 ' + (big ? '200px' : '84px') + ';' + (big ? 'min-height:200px;padding:32px;' : 'height:84px;') +
      'border-radius:' + (big ? '0' : '20px') + ';background:' + c[0] + ';color:' + c[1] + ';display:flex;flex-direction:column;align-items:center;justify-content:center;line-height:1;gap:4px">' +
      '<span style="font-size:' + (big ? '15px' : '12px') + ';font-weight:700;letter-spacing:.14em">' + esc(fmt(e.start, { month: 'short' }).toUpperCase()) + '</span>' +
      '<span style="font-family:\'Bricolage Grotesque\',sans-serif;font-size:' + (big ? '80px' : '36px') + ';font-weight:800;line-height:.9">' + esc(fmt(e.start, { day: 'numeric' })) + '</span></div>';
  }
  function buttons(e) {
    // The Ministers & Wives dinner uses the RSVP form saved in the editor, even without an RSVP: line.
    if (!e.rsvp && /minister/i.test(e.title || '') && /wives/i.test(e.title || '')) e.rsvp = 'go.html?to=rsvp';
    var b = e.rsvp ? '<a href="' + esc(e.rsvp) + '" target="_blank" rel="noopener" style="background:#E8A317;color:#0F1E33;padding:12px 20px;border-radius:999px;font-weight:800;text-decoration:none;font-size:15px">RSVP</a>' : '';
    b += '<a href="' + esc(addLink(e)) + '" target="_blank" rel="noopener" style="background:#0F1E33;color:#FFFFFF;padding:12px 20px;border-radius:999px;font-weight:700;text-decoration:none;font-size:15px">+ Add to calendar</a>';
    if (e.link) b += '<a href="' + esc(e.link) + '" target="_blank" rel="noopener" style="border:2px solid #0F1E33;color:#0F1E33;padding:10px 18px;border-radius:999px;font-weight:700;text-decoration:none;font-size:15px">More info</a>';
    return '<div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:6px">' + b + '</div>';
  }
  function img(e, style) {
    return '<img src="' + esc(e.image) + '" alt="' + esc(e.title) + '" style="' + style + '" onerror="this.style.display=\'none\'">';
  }

  // Full card: Events page list
  function cardFull(e, i) {
    var media = e.image
      ? '<div style="flex:1 1 320px;max-width:100%;min-height:220px;background:#F2ECE1">' + img(e, 'width:100%;height:100%;min-height:220px;max-height:360px;object-fit:cover;display:block') + '</div>'
      : '<div style="padding:24px 0 0 24px">' + dateBlock(e, i) + '</div>';
    return '<article style="display:flex;flex-wrap:wrap;background:#FFFFFF;border:1px solid #ECE5D8;border-radius:24px;overflow:hidden">' + media +
      '<div style="flex:999 1 320px;min-width:0;padding:24px 28px;display:flex;flex-direction:column;gap:8px">' +
      '<span style="font-size:14px;font-weight:700;color:#C9361F">' + esc(when(e)) + '</span>' +
      '<h3 style="margin:0;font-family:\'Bricolage Grotesque\',sans-serif;font-size:26px;line-height:1.15;font-weight:700">' + esc(e.title) + '</h3>' +
      (e.location ? '<p style="margin:0;font-size:16px;color:#4A5568">' + esc(e.location) + '</p>' : '') +
      (e.about ? '<p style="margin:0;font-size:16px;line-height:1.6;color:#33435A;white-space:pre-line">' + esc(clip(e.about, 320)) + '</p>' : '') +
      buttons(e) + '</div></article>';
  }
  // Home page: one featured event plus two smaller ones
  function renderHome(evs) {
    var f = evs[0];
    var feat = '<article style="display:flex;flex-wrap:wrap;background:#FFFFFF;border-radius:28px;overflow:hidden">' +
      (f.image ? '<div style="flex:1 1 360px;max-width:100%;min-height:260px">' + img(f, 'width:100%;height:100%;min-height:260px;max-height:420px;object-fit:cover;display:block') + '</div>' : dateBlock(f, 0, 'big')) +
      '<div style="flex:999 1 360px;min-width:0;padding:36px 40px;display:flex;flex-direction:column;gap:10px;justify-content:center">' +
      '<span style="font-size:15px;font-weight:700;color:#C9361F">' + esc(when(f)) + '</span>' +
      '<h3 style="margin:0;font-family:\'Bricolage Grotesque\',sans-serif;font-size:32px;line-height:1.1;font-weight:700">' + esc(f.title) + '</h3>' +
      (f.location ? '<p style="margin:0;font-size:17px;color:#4A5568">' + esc(f.location) + '</p>' : '') +
      (f.about ? '<p style="margin:0;font-size:16px;line-height:1.6;color:#33435A">' + esc(clip(f.about, 200)) + '</p>' : '') +
      buttons(f) + '</div></article>';
    var rest = evs.slice(1, 3).map(function (e, i) { return cardMini(e, i + 1, '#FFFFFF'); }).join('');
    return feat + (rest ? '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:16px;margin-top:16px">' + rest + '</div>' : '');
  }
  // Compact row: Calendar page sidebar, home extras
  function cardMini(e, i, bg) {
    var thumb = e.image
      ? '<div style="flex:0 0 84px;height:84px;border-radius:16px;overflow:hidden;background:#F2ECE1">' + img(e, 'width:100%;height:100%;object-fit:cover;display:block') + '</div>'
      : dateBlock(e, i);
    return '<article style="display:flex;gap:16px;align-items:center;padding:16px;border-radius:20px;background:' + (bg || '#FFFFFF') + ';border:1px solid #ECE5D8">' + thumb +
      '<div style="display:flex;flex-direction:column;gap:3px;min-width:0"><b style="font-size:16px;line-height:1.3">' + esc(e.title) + '</b>' +
      '<span style="font-size:14px;color:#4A5568">' + esc(shortWhen(e)) + '</span>' +
      (e.location ? '<span style="font-size:14px;color:#4A5568">' + esc(e.location) + '</span>' : '') + '</div></article>';
  }
  // Single next event: Pastoring Together page
  function renderNext(evs) {
    var e = evs[0];
    return '<article style="display:flex;flex-wrap:wrap;background:#FFFFFF;border-radius:28px;overflow:hidden;border:1px solid #ECE5D8">' +
      (e.image ? '<div style="flex:1 1 300px;max-width:100%;min-height:220px">' + img(e, 'width:100%;height:100%;min-height:220px;max-height:340px;object-fit:cover;display:block') + '</div>' : dateBlock(e, 0, 'big')) +
      '<div style="flex:999 1 360px;min-width:0;padding:36px 40px;display:flex;flex-direction:column;gap:8px;justify-content:center">' +
      '<p style="margin:0;font-size:14px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:#C9361F">Next gathering · ' + esc(shortWhen(e)) + '</p>' +
      '<h3 style="margin:0;font-family:\'Bricolage Grotesque\',sans-serif;font-size:32px;line-height:1.15;font-weight:700">' + esc(e.title) + '</h3>' +
      (e.location ? '<p style="margin:0;font-size:16px;color:#4A5568">' + esc(e.location) + '</p>' : '') + buttons(e) + '</div></article>';
  }

  var maxWanted = 0;
  boxes.forEach(function (b) { maxWanted = Math.max(maxWanted, parseInt(b.getAttribute('data-max') || '3', 10)); });
  var url = 'https://www.googleapis.com/calendar/v3/calendars/' + encodeURIComponent(cfg.calendarId) +
    '/events?key=' + encodeURIComponent(cfg.apiKey) + '&singleEvents=true&orderBy=startTime&maxResults=' + Math.max(maxWanted, 3) +
    '&timeMin=' + encodeURIComponent(new Date(Date.now() - 6 * 3600 * 1000).toISOString()) +
    '&fields=items(summary,description,location,start,end,htmlLink,attachments,status)';

  fetch(url).then(function (r) { if (!r.ok) throw new Error('Calendar ' + r.status); return r.json(); }).then(function (data) {
    var evs = (data.items || []).filter(function (e) { return e.status !== 'cancelled' && e.start; }).map(parse);
    boxes.forEach(function (box) {
      var kind = box.getAttribute('data-events');
      var n = parseInt(box.getAttribute('data-max') || '3', 10);
      var list = evs.slice(0, n);
      if (!list.length) {
        box.innerHTML = '<p style="margin:0;padding:28px;border-radius:24px;background:#FFFFFF;border:1px solid #ECE5D8;font-size:17px">No upcoming events are on the calendar yet. Check back soon!</p>';
        return;
      }
      if (kind === 'home') box.innerHTML = renderHome(list);
      else if (kind === 'next') box.innerHTML = renderNext(list);
      else if (kind === 'mini') box.innerHTML = list.map(function (e, i) { return cardMini(e, i); }).join('');
      else box.innerHTML = list.map(cardFull).join('');
    });
  }).catch(function (err) {
    if (window.console) console.warn('NRBA events: showing saved events instead of the live calendar.', err);
  });
})();
