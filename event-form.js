/* Event sign-up forms: sends the answers to the NRBA forms script, which emails the person organizing the event. Nothing is stored on this website. */
(function () {
  var form = document.getElementById('ev-form'); if (!form) return;
  var cfg = window.NRBA_CONFIG || {}, url = String(cfg.eventFormUrl || cfg.missionFormUrl || ''), $ = function (id) { return document.getElementById(id); };
  var btn = form.querySelector('[type=submit]'), label = btn.textContent, msg = $('sm-msg'), done = $('ev-done'), help = form.getAttribute('data-help') || 'Please call 910-347-3146.', n = new Date();
  var today = n.getFullYear() + '-' + ('0' + (n.getMonth() + 1)).slice(-2) + '-' + ('0' + n.getDate()).slice(-2), closes = form.getAttribute('data-closes');
  if (closes && today > closes) { form.hidden = true; $('ev-closed').hidden = false; return; }
  [].forEach.call(document.querySelectorAll('[data-until]'), function (x) { x.hidden = today > x.getAttribute('data-until'); });
  [].forEach.call(document.querySelectorAll('[data-after]'), function (x) { x.hidden = !(today > x.getAttribute('data-after')); });
  form.addEventListener('change', function (e) {
    if (e.target.name !== 'count') return;
    var more = Number(e.target.value) > 1; $('ev-names').hidden = !more; $('m-names').required = more;
  });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!/^https:\/\/script\.google\.com\//.test(url)) { msg.textContent = 'Online sign-up isn’t ready yet. ' + help; return; }
    var d = { event: form.getAttribute('data-event') }; new FormData(form).forEach(function (v, k) { d[k] = String(v).trim(); });
    if (d.count === '1') d.names = '';
    btn.disabled = true; btn.textContent = 'Sending…'; msg.textContent = '';
    fetch(url, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(d) })
      .then(function (r) { return r.json(); })
      .then(function (j) {
        if (!j || !j.ok) { var er = new Error(j && j.error || ''); er.ours = !!(j && j.error); throw er; }
        form.hidden = true; done.hidden = false; done.focus({ preventScroll: true }); done.scrollIntoView({ block: 'start', behavior: 'instant' });
      })
      .catch(function (er) { btn.disabled = false; btn.textContent = label; msg.textContent = er.ours ? er.message : 'Your sign-up may not have gone through. Your answers are still here, so please check your connection and try again. If it keeps happening: ' + help; });
  });
})();
