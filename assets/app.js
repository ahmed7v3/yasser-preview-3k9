/* د. ياسر أبوالدهب — interactions
   Vanilla JS: reveal on scroll, header state, progress, book tilt, counters. */
(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var ar = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
  function toArabic(n) { return String(n).split('').map(function (d) { return ar[+d] || d; }).join(''); }

  /* ---- intro state ---- */
  requestAnimationFrame(function () { document.body.classList.add('loaded'); });

  /* ---- reveal ---- */
  var items = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add('in'); });
  }

  /* safety net: if the observer never fires (blocked JS, odd browser, very slow
     paint), reveal anything already on screen so the page can never stay blank */
  setTimeout(function () {
    var vh = window.innerHeight || 800;
    document.querySelectorAll('.reveal:not(.in)').forEach(function (el) {
      var r = el.getBoundingClientRect();
      if (r.top < vh && r.bottom > 0) { el.classList.add('in'); }
    });
  }, 2200);

  /* ---- scroll-driven bits ---- */
  var header = document.getElementById('header');
  var bar = document.getElementById('progressBar');
  var rail = document.getElementById('railFill');
  var journey = document.getElementById('journey');
  var bookFig = document.getElementById('bookFigure');
  var ticking = false;

  function onScroll() {
    var y = window.scrollY || window.pageYOffset;
    var h = document.documentElement.scrollHeight - window.innerHeight;
    if (header) header.classList.toggle('scrolled', y > 40);
    if (bar) bar.style.width = (h > 0 ? Math.min(100, (y / h) * 100) : 0) + '%';

    if (rail && journey && !reduce) {
      var r = journey.getBoundingClientRect();
      var p = (window.innerHeight * 0.7 - r.top) / (r.height * 0.55);
      rail.style.height = Math.max(0, Math.min(1, p)) * 100 + '%';
    }
    if (bookFig && !reduce) {
      var b = bookFig.getBoundingClientRect();
      var t = 1 - (b.top + b.height / 2) / (window.innerHeight + b.height);
      t = Math.max(0, Math.min(1, t));
      bookFig.style.setProperty('--ry', (-13 + t * 12) + 'deg');
      bookFig.style.setProperty('--rx', (3 - t * 5) + 'deg');
    }
    ticking = false;
  }
  window.addEventListener('scroll', function () {
    if (!ticking) { ticking = true; window.requestAnimationFrame(onScroll); }
  }, { passive: true });
  onScroll();

  /* ---- counters ---- */
  var counters = document.querySelectorAll('[data-count]');
  var shotMode = document.documentElement.classList.contains('shot');
  if (shotMode) { counters.forEach(function (c) { c.textContent = toArabic(+c.getAttribute('data-count')); }); }
  if ('IntersectionObserver' in window && !shotMode) {
    var co = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        var el = e.target, target = +el.getAttribute('data-count'), start = null;
        if (reduce) { el.textContent = toArabic(target); co.unobserve(el); return; }
        function step(ts) {
          if (!start) start = ts;
          var p = Math.min(1, (ts - start) / 900);
          el.textContent = toArabic(Math.round(target * (1 - Math.pow(1 - p, 3))));
          if (p < 1) requestAnimationFrame(step);
        }
        requestAnimationFrame(step);
        co.unobserve(el);
      });
    }, { threshold: 0.6 });
    counters.forEach(function (c) { co.observe(c); });
  }

  /* ---- mobile nav ---- */
  var btn = document.getElementById('menuBtn');
  var nav = document.getElementById('mobileNav');
  if (btn && nav) {
    function close() { nav.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); document.body.style.overflow = ''; }
    btn.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      document.body.style.overflow = open ? 'hidden' : '';
    });
    nav.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', close); });
    window.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
  }

  /* ---- year ---- */
  var y = document.getElementById('year');
  if (y) y.textContent = new Date().getFullYear();
})();
