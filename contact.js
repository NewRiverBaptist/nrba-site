/* Contact form: sends the message to the NRBA office through the NRBA contact script. Nothing is stored on this website. */
(function () {
  var form = document.getElementById('contact-form'); if (!form) return;
  var url = String((window.NRBA_CONFIG || {}).contactFormUrl || '');
  if (!/^https:\/\/script\.google\.com\//.test(url)) return; // not connected yet: the form still opens an email
  var btn = form.querySelector('button[type=submit]'), msg = document.getElementById('contact-msg'), done = document.getElementById('contact-done');
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var d = {}; new FormData(form).forEach(function (v, k) { d[k] = String(v).trim(); });
    if (!d.Name || !d.Message) { msg.textContent = 'Please fill in your name and message.'; return; }
    btn.disabled = true; msg.textContent = 'Sending…';
    fetch(url, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(d) })
      .then(function (r) { return r.json(); })
      .then(function (j) {
        if (!j || !j.ok) { var er = new Error(j && j.error || ''); er.ours = !!(j && j.error); throw er; }
        form.hidden = true; form.style.display = 'none'; done.hidden = false; done.style.display = 'flex'; done.focus(); done.scrollIntoView({ block: 'center' });
      })
      .catch(function (er) { btn.disabled = false; msg.textContent = er.ours ? er.message : 'Your message may not have gone through. Please call 910-347-3146 or email ministryassistant@newriverbaptist.com.'; });
  });
})();
