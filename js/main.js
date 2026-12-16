// Interlinks Services — interacțiuni site
(function () {
  'use strict';

  // Meniu mobil
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('nav');
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      toggle.setAttribute('aria-label', open ? 'Închide meniul' : 'Deschide meniul');
    });
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a')) { nav.classList.remove('is-open'); toggle.setAttribute('aria-expanded', 'false'); }
    });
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

  // Formular cerere ofertă: validare + trimitere prin email (site static, fără server)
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
      var lines = [
        'Nume: ' + d.get('nume'),
        'Telefon: ' + d.get('telefon'),
        'Email: ' + (d.get('email') || '-'),
        'Sector / zonă: ' + d.get('sector'),
        'Număr calorifere: ' + (d.get('calorifere') || '-'),
        'Interesat și de centrală pe gaz: ' + (d.get('centrala') ? 'da' : 'nu'),
        '',
        'Mesaj:',
        d.get('mesaj') || '-'
      ];
      var subject = 'Cerere ofertă debranșare - ' + d.get('nume');
      window.location.href = 'mailto:contact@debransaricaldura.ro?subject=' +
        encodeURIComponent(subject) + '&body=' + encodeURIComponent(lines.join('\n'));
      var done = form.querySelector('.form-success');
      if (done) done.classList.add('show');
    });
    form.querySelectorAll('input, select').forEach(function (el) {
      el.addEventListener('input', function () { var f = el.closest('.field'); if (f) f.classList.remove('invalid'); });
    });
  }
})();
