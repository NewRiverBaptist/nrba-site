/* Send Me! application: sends the answers to the NRBA mission trip script, which fills in the Word form and emails it. Nothing is stored on this website. */
(function () {
  var form = document.getElementById('sm-form'); if (!form) return;
  var url = String((window.NRBA_CONFIG || {}).missionFormUrl || ''), $ = function (id) { return document.getElementById(id); };
  var btn = form.querySelector('[type=submit]'), msg = $('sm-msg'), done = $('sm-done'), start = $('m-start'), end = $('m-end'), days = $('m-days'), late = $('sm-late'), guess = '';
  var HELP = 'Please call 910-347-3146 or email ministryassistant@newriverbaptist.com.';
  function iso(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function day(s) { var p = s.split('-'); return Date.UTC(+p[0], p[1] - 1, +p[2]) / 864e5; }
  var today = iso(new Date());
  $('m-approved').max = today; start.min = today; end.min = today;
  function dates() {
    end.min = start.value || today;
    end.setCustomValidity(start.value && end.value && end.value < start.value ? 'The last day needs to be on or after the first day.' : '');
    if (start.value && end.value >= start.value && (!days.value || days.value === guess)) days.value = guess = String(day(end.value) - day(start.value) + 1);
    var left = start.value ? day(start.value) - day(today) : 99;
    late.hidden = left >= 30;
    late.textContent = left < 30 ? 'Applications are due 30 days before the trip departs, and this trip is ' + (left === 1 ? '1 day' : Math.max(0, left) + ' days') + ' away. You can still send it, but please also call the office at 910-347-3146.' : '';
  }
  start.addEventListener('change', dates); end.addEventListener('change', dates);
  $('m-hs').addEventListener('change', function () { $('sm-src').hidden = !this.checked; $('m-sources').required = this.checked; });
  ['m-cost', 'm-amount'].forEach(function (id) {
    var el = $(id);
    el.addEventListener('input', function () { el.setCustomValidity(''); });
    el.addEventListener('blur', function () {
      var v = el.value.replace(/[$,\s]/g, ''); if (!v) return;
      if (!/^\d{1,8}(\.\d{1,2})?$/.test(v)) { el.setCustomValidity('Please enter a dollar amount, like 1500.'); return; }
      el.value = '$' + Number(v).toLocaleString('en-US', { minimumFractionDigits: /\./.test(v) ? 2 : 0 });
    });
  });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!/^https:\/\/script\.google\.com\//.test(url)) { msg.textContent = 'The online application isn’t ready yet. ' + HELP; return; }
    var d = {}; new FormData(form).forEach(function (v, k) { d[k] = String(v).trim(); });
    btn.disabled = true; btn.textContent = 'Sending…'; msg.textContent = '';
    fetch(url, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(d) })
      .then(function (r) { return r.json(); })
      .then(function (j) {
        if (!j || !j.ok) { var er = new Error(j && j.error || ''); er.ours = !!(j && j.error); throw er; }
        form.hidden = true; done.hidden = false; $('sm-before').hidden = true; done.focus({ preventScroll: true }); done.scrollIntoView({ block: 'start', behavior: 'instant' });
      })
      .catch(function (er) { btn.disabled = false; btn.textContent = 'Send application'; msg.textContent = er.ours ? er.message : 'Your application may not have gone through. Your answers are still here. Please check your connection and try again. If it keeps happening: ' + HELP; });
  });
})();
