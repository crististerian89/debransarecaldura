// Acord pentru cookies + eticheta Google (Analytics și Ads).
// Nimic de la Google Analytics / Ads nu se încarcă înainte de acord.
(function () {
  'use strict';
  var GA_ID = 'G-GXR4VPK2RX';                       // statistici: Google Analytics
  var ADS_ID = 'AW-11259995358';                    // publicitate: Google Ads
  var OLD_GA = 'G-H9XQ0JMXJ8';                      // Analytics vechi, legat de eticheta Ads: rămâne oprit
  var KEY = 'interlinks-cookies';
  var MAX_AGE = 180 * 24 * 3600 * 1000;              // reîntrebăm după 6 luni
  var LIVE = /(^|\.)debransariradet\.ro$/.test(location.hostname); // pe adresa de test nu se măsoară
  var loaded = false, statsOn = false, adsOn = false;

  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }

  function read() {
    try {
      var c = JSON.parse(localStorage.getItem(KEY));
      return c && Date.now() - c.date < MAX_AGE ? c : null;
    } catch (e) { return null; }
  }
  function state(c) {
    var ads = c.ads ? 'granted' : 'denied';
    return { analytics_storage: c.stats ? 'granted' : 'denied', ad_storage: ads, ad_user_data: ads, ad_personalization: ads };
  }
  function load(id) {
    if (!LIVE) return;
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + id;
    document.head.appendChild(s);
  }
  function apply(c) {
    if (!c.stats && !c.ads) return;
    var first = !loaded;
    if (first) {
      loaded = true;
      window['ga-disable-' + OLD_GA] = true;
      gtag('consent', 'default', state(c));
      gtag('js', new Date());
    }
    if (c.stats && !statsOn) {
      statsOn = true;
      gtag('config', GA_ID);
    }
    if (c.ads && !adsOn) {
      adsOn = true;
      gtag('config', ADS_ID);
    }
    // Un singur script: Google îl aduce singur pe al doilea. Încărcate amândouă, Analytics pierde vizite.
    if (first) load(c.stats ? GA_ID : ADS_ID);
  }
  function clearCookies() {
    var host = location.hostname.replace(/^www\./, '');
    document.cookie.split(';').forEach(function (p) {
      var n = p.split('=')[0].trim();
      if (!/^(_ga|_gid|_gcl)/.test(n)) return;
      ['', '; domain=' + host, '; domain=.' + host].forEach(function (d) {
        document.cookie = n + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/' + d;
      });
    });
  }

  // Evenimente folosite în Analytics / Ads: cerere trimisă, apel
  window.interlinksTrack = function (name, params) { if (loaded) gtag('event', name, params || {}); };
  document.addEventListener('click', function (e) {
    if (e.target.closest('a[href^="tel:"]')) window.interlinksTrack('click_telefon');
  });

  var box = document.querySelector('[data-cookies]');
  var saved = read();
  if (saved) apply(saved);
  if (!box) return;

  var stats = box.querySelector('[name=stats]');
  var ads = box.querySelector('[name=ads]');
  var options = box.querySelector('.cookies-options');
  var saveBtn = box.querySelector('[data-cookies-save]');
  var moreBtn = box.querySelector('[data-cookies-more]');

  function show(expanded) {
    var c = read() || {};
    stats.checked = !!c.stats; ads.checked = !!c.ads;
    options.hidden = saveBtn.hidden = !expanded;
    moreBtn.hidden = expanded;
    box.hidden = false;
    document.documentElement.classList.add('cookies-open');
  }
  function save(s, a) {
    var before = read() || {};
    try { localStorage.setItem(KEY, JSON.stringify({ stats: s, ads: a, date: Date.now() })); } catch (e) {}
    box.hidden = true;
    document.documentElement.classList.remove('cookies-open');
    if ((before.stats && !s) || (before.ads && !a)) { clearCookies(); location.reload(); return; }
    if (loaded) gtag('consent', 'update', state({ stats: s, ads: a }));
    apply({ stats: s, ads: a });
  }
  box.querySelector('[data-cookies-accept]').addEventListener('click', function () { save(true, true); });
  box.querySelector('[data-cookies-refuse]').addEventListener('click', function () { save(false, false); });
  saveBtn.addEventListener('click', function () { save(stats.checked, ads.checked); });
  moreBtn.addEventListener('click', function () { show(true); stats.focus(); });
  document.querySelectorAll('[data-cookies-open]').forEach(function (b) {
    b.addEventListener('click', function () { show(true); stats.focus(); });
  });
  if (!saved) show(false);
})();
