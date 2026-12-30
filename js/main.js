// Interlinks Services — interacțiuni site
(function () {
  'use strict';

  // Meniu mobil
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('nav');
  var header = document.querySelector('.header');
  if (toggle && nav) {
    var setOpen = function (open) {
      if (open && header) {
        document.documentElement.style.setProperty('--menu-top', Math.max(0, header.getBoundingClientRect().bottom) + 'px');
      }
      nav.classList.toggle('is-open', open);
      document.documentElement.classList.toggle('menu-open', open);
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      toggle.setAttribute('aria-label', open ? 'Închide meniul' : 'Deschide meniul');
    };
    toggle.addEventListener('click', function () { setOpen(!nav.classList.contains('is-open')); });
    nav.addEventListener('click', function (e) { if (e.target.closest('a')) setOpen(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setOpen(false); });
    window.addEventListener('resize', function () { if (window.innerWidth > 980) setOpen(false); });
  }

  // Apariție la scroll
  var items = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add('in'); });
  }

  // Verificare dosar (pagina Pași și acte)
  var checker = document.querySelector('[data-checker]');
  if (checker) {
    var boxes = checker.querySelectorAll('input[type=checkbox]');
    var bar = document.querySelector('[data-checker-bar]');
    var out = document.querySelector('[data-checker-result]');
    var update = function () {
      var done = 0;
      boxes.forEach(function (b) { if (b.checked) done++; });
      var pct = Math.round(done / boxes.length * 100);
      bar.style.width = pct + '%';
      if (done === 0) out.textContent = 'Bifează ce ai deja pregătit.';
      else if (done === boxes.length) out.textContent = 'Ai tot ce trebuie pentru start. Sună-ne și pornim proiectul.';
      else out.textContent = done + ' din ' + boxes.length + ' pregătite. Restul te ajutăm noi să le obții.';
    };
    boxes.forEach(function (b) { b.addEventListener('change', update); });
    update();
  }

  // Formular cerere ofertă: validare + trimitere pe email prin FormSubmit (site static, fără server).
  // După activare, adresa de email se poate înlocui cu codul aleatoriu primit de la FormSubmit.
  var FORM_ENDPOINT = 'https://formsubmit.co/ajax/contact@debransaricaldura.ro';
  var form = document.querySelector('[data-quote-form]');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var ok = true;
      form.querySelectorAll('[required]').forEach(function (el) {
        var field = el.closest('.field');
        var valid = el.type === 'checkbox' ? el.checked : el.value.trim() !== '' && el.checkValidity();
        if (valid && el.type === 'tel') valid = el.value.replace(/\D/g, '').length >= 9;
        if (field) field.classList.toggle('invalid', !valid);
        if (!valid) ok = false;
      });
      if (!ok) { var first = form.querySelector('.invalid input, .invalid select'); if (first) first.focus(); return; }

      var d = new FormData(form);
      if (d.get('_honey')) return; // robot

      var payload = {
        _subject: 'Cerere ofertă debranșare - ' + d.get('nume'),
        _template: 'table',
        _captcha: 'false',
        'Nume': d.get('nume'),
        'Telefon': d.get('telefon'),
        'Email': d.get('email') || '-',
        'Sector / zonă': d.get('sector'),
        'Număr calorifere': d.get('calorifere') || '-',
        'Interesat și de centrală pe gaz': d.get('centrala') ? 'da' : 'nu',
        'Mesaj': d.get('mesaj') || '-'
      };
      if (d.get('email')) payload._replyto = d.get('email');

      var btn = form.querySelector('button[type=submit]');
      var okBox = form.querySelector('.form-success');
      var errBox = form.querySelector('.form-error');
      okBox.classList.remove('show'); errBox.classList.remove('show');
      btn.disabled = true;
      var label = btn.innerHTML;
      btn.textContent = 'Se trimite...';

      fetch(FORM_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify(payload)
      })
        .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { return { ok: r.ok, body: j }; }); })
        .then(function (res) {
          if (!res.ok || String(res.body.success) === 'false') throw new Error(res.body.message || 'Eroare');
          form.reset();
          okBox.classList.add('show'); okBox.focus();
          if (window.interlinksTrack) window.interlinksTrack('generate_lead');
        })
        .catch(function () { errBox.classList.add('show'); errBox.focus(); })
        .then(function () { btn.disabled = false; btn.innerHTML = label; });
    });
    form.querySelectorAll('input, select').forEach(function (el) {
      el.addEventListener('input', function () { var f = el.closest('.field'); if (f) f.classList.remove('invalid'); });
    });
  }

  // Harta Google se încarcă doar la cerere
  var mapAsk = document.querySelector('[data-map]');
  if (mapAsk) {
    mapAsk.querySelector('button').addEventListener('click', function () {
      var f = document.createElement('iframe');
      f.className = 'map mt-3';
      f.title = 'Hartă: Str. Luica nr. 152, București';
      f.src = mapAsk.getAttribute('data-map');
      mapAsk.replaceWith(f);
    });
  }
})();
