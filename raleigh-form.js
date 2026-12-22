/* Raleigh conference registration: sends each form to the NRBA forms script, which adds a row to the private sign-up sheet and emails Derik. Nothing is stored on this website. */
(function () {
  var $ = function (id) { return document.getElementById(id); }, form = $('r-form'); if (!form) return;
  var cfg = window.NRBA_CONFIG || {}, url = String(cfg.eventFormUrl || cfg.missionFormUrl || '');
  var btn = form.querySelector('[type=submit]'), label = btn.textContent, msg = $('r-msg'), done = $('r-done'), n = new Date();
  var HELP = 'Please email derik@newriverbaptist.com or call 910-347-3146.';
  var today = n.getFullYear() + '-' + ('0' + (n.getMonth() + 1)).slice(-2) + '-' + ('0' + n.getDate()).slice(-2);
  if (today > form.getAttribute('data-closes')) { form.hidden = true; $('r-closed').hidden = false; return; }
  $('r-church').addEventListener('change', function () { // fills in the town for NRBA churches
    var v = this.value, o = [].filter.call($('r-churches').options, function (x) { return x.value === v; })[0];
    if (o && !$('r-ctown').value) $('r-ctown').value = o.getAttribute('data-town');
  });
  function spouse() { // asks for the husband's or wife's name only when it applies
    var y = form.querySelector('[name=isspouse][value=Yes]').checked;
    $('r-spbox').hidden = !y; $('r-spouse').required = y;
  }
  form.addEventListener('change', function (e) { if (e.target.name === 'isspouse') spouse(); });
  form.addEventListener('click', function (e) { // opens or closes a breakout summary
    if (!e.target.classList.contains('ab')) return;
    e.target.setAttribute('aria-expanded', String(e.target.parentNode.classList.toggle('open')));
  });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!/^https:\/\/script\.google\.com\//.test(url)) { msg.textContent = 'Online registration isn\u2019t ready yet. ' + HELP; return; }
    var f = new FormData(form), d = { event: form.getAttribute('data-event') };
    f.forEach(function (v, k) { d[k] = String(v).trim(); });
    d.diet = f.getAll('diet').join(', ') || 'None';
    d.name = (d.first + ' ' + d.last).trim();
    d.spouse = d.isspouse === 'Yes' ? 'Yes, married to ' + d.spousename : 'No';
    delete d.isspouse; delete d.spousename;
    btn.disabled = true; btn.textContent = 'Sending\u2026'; msg.textContent = '';
    fetch(url, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(d) })
      .then(function (r) { return r.json(); })
      .then(function (j) {
        if (!j || !j.ok) { var er = new Error(j && j.error || ''); er.ours = !!(j && j.error); throw er; }
        $('r-who').textContent = d.first; $('r-spouse').value = d.name; form.hidden = true; done.hidden = false;
        done.focus({ preventScroll: true }); $('register').scrollIntoView({ block: 'start' });
      })
      .catch(function (er) { msg.textContent = er.ours ? er.message : 'Your registration may not have gone through. Your answers are still here, so please check your connection and try again. If it keeps happening: ' + HELP; })
      .then(function () { btn.disabled = false; btn.textContent = label; });
  });
  $('r-again').addEventListener('click', function () { // keeps the church, address and phone for the next person
    ['r-first', 'r-last', 'r-email', 'r-notes', 'r-k1', 'r-k2'].forEach(function (id) { $(id).value = ''; });
    [].forEach.call(form.querySelectorAll('.pick input'), function (x) { x.checked = false; });
    spouse(); msg.textContent = ''; done.hidden = true; form.hidden = false; $('r-first').focus();
  });
})();
