(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var root = window.Shopify && Shopify.routes ? Shopify.routes.root : '/';
  var lastFocus;
  function openCart() {
    var d = $('#drawer'); if (!d) return;
    lastFocus = document.activeElement;
    d.classList.add('on'); $('#scrim').classList.add('on'); d.setAttribute('aria-hidden', 'false');
    document.body.classList.add('lock'); $('[data-close-cart]', d).focus();
  }
  function closeCart() {
    var d = $('#drawer'); if (!d || !d.classList.contains('on')) return;
    d.classList.remove('on'); $('#scrim').classList.remove('on'); d.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('lock'); if (lastFocus) lastFocus.focus();
  }
  function refresh() {
    return fetch(root + '?section_id=cart-drawer').then(function (r) { return r.text(); }).then(function (h) {
      var doc = new DOMParser().parseFromString(h, 'text/html');
      $('#cartBody').innerHTML = doc.querySelector('#cartBody').innerHTML;
      var c = +doc.querySelector('#cartBody [data-qty]').getAttribute('data-qty');
      $$('[data-count]').forEach(function (b) { b.textContent = c; b.classList.toggle('on', c > 0); });
      $$('[data-count-inline]').forEach(function (b) { b.textContent = c ? '(' + c + ')' : ''; });
    });
  }
  function toast(m) {
    var t = $('#toast'); t.textContent = m; t.classList.add('on');
    setTimeout(function () { t.classList.remove('on'); }, 2500);
  }
  function post(url, body) {
    return fetch(root + url, { method: 'POST', headers: { Accept: 'application/json' }, body: body }).then(function (r) {
      return r.json().then(function (d) { if (!r.ok) throw new Error(d.description || d.message); return d; });
    });
  }
  document.addEventListener('submit', function (e) {
    var f = e.target;
    if (!f.matches('form[action*="/cart/add"]')) return;
    e.preventDefault();
    post('cart/add.js', new FormData(f)).then(refresh).then(openCart).catch(function (x) { toast(x.message); });
  });
  document.addEventListener('click', function (e) {
    var q = e.target.closest('[data-line]');
    if (q) {
      var fd = new FormData(); fd.append('line', q.getAttribute('data-line')); fd.append('quantity', q.getAttribute('data-to'));
      post('cart/change.js', fd).then(refresh).catch(function (x) { toast(x.message); });
    } else if (e.target.closest('[data-open-cart]')) openCart();
    else if (e.target.closest('[data-close-cart]') || e.target.id === 'scrim') closeCart();
  });
  var waLink = function (t) { return 'https://wa.me/' + window.RN_WA + '?text=' + encodeURIComponent(t); };
  $$('[data-wa]').forEach(function (a) { a.href = waLink(a.getAttribute('data-wa')); });
  document.addEventListener('shopify:section:load', function (e) { $$('.rv', e.target).forEach(function (x) { x.classList.add('in'); }); });
  /* ===== mobile menu ===== */
  var burger = $('#burger'), mnav = $('#mnav'), mclose = $('#mclose');
  function menu(open) {
    mnav.classList.toggle('open', open); mclose.classList.toggle('show', open);
    mnav.setAttribute('aria-hidden', String(!open)); burger.setAttribute('aria-expanded', String(open));
    document.body.classList.toggle('lock', open);
  }
  if (burger) burger.addEventListener('click', function () { menu(true); });
  if (mclose) mclose.addEventListener('click', function () { menu(false); });
  $$('a', mnav).forEach(function (a) { a.addEventListener('click', function () { menu(false); }); });
  window.addEventListener('resize', function () { if (window.innerWidth >= 1080) menu(false); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { menu(false); closeCart(); }
  });

  /* ===== header state, mobile bar, parallax, active nav ===== */
  var hdr = $('#hdr'), bar = $('#bar'), bg = $('.hero__bg'), hero = $('#top');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var ticking = false;
  function onScroll() {
    var y = window.scrollY;
    hdr.classList.toggle('stuck', y > 20);
    if (bar) bar.classList.toggle('on', y > (hero ? hero.offsetHeight * 0.6 : 400));
    if (bg && !reduce && y < window.innerHeight * 1.2) bg.style.transform = 'translate3d(0,' + (y * 0.18).toFixed(1) + 'px,0)';
    ticking = false;
  }
  window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  var links = $$('.nav a[href^="#"]');
  if ('IntersectionObserver' in window) {
    var secs = links.map(function (a) { return $(a.getAttribute('href')); });
    var spy = new IntersectionObserver(function (en) {
      en.forEach(function (x) {
        if (x.isIntersecting) links.forEach(function (a) { a.classList.toggle('on', a.getAttribute('href') === '#' + x.target.id); });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    secs.forEach(function (s) { if (s) spy.observe(s); });
  }

  /* ===== reveal on scroll ===== */
  var rv = $$('.rv');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (en) {
      en.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('in'); io.unobserve(x.target); } });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    rv.forEach(function (el) { io.observe(el); });
  } else { rv.forEach(function (el) { el.classList.add('in'); }); }

  /* ===== callback form -> WhatsApp ===== */
  var form = $('#cbForm');
  if (form) form.addEventListener('submit', function (e) {
    e.preventDefault();
    var n = form.name, p = form.phone, ok = true;
    function bad(el, m) { el.classList.add('bad'); el.parentNode.querySelector('.err').textContent = m; ok = false; }
    [n, p].forEach(function (el) { el.classList.remove('bad'); el.parentNode.querySelector('.err').textContent = ''; });
    if (n.value.trim().length < 2) bad(n, 'Please enter your name.');
    var digits = p.value.replace(/\D/g, '').replace(/^91(?=\d{10}$)/, '');
    if (!/^[6-9]\d{9}$/.test(digits)) bad(p, 'Enter a valid 10-digit mobile number.');
    if (!ok) return;
    var msg = 'Hi Rhino Nights, please call me back.\nName: ' + n.value.trim() + '\nMobile: ' + digits + '\nHelp with: ' + form.topic.value;
    window.open(waLink(msg), '_blank', 'noopener');
    form.reset();
  });

  /* ===== soft page transitions for same-site page links ===== */
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href]');
    if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || a.target === '_blank') return;
    var h = a.getAttribute('href');
    if (/^(#|tel:|mailto:|https?:|javascript:)/i.test(h) || !/\.html(#|$)/.test(h) || reduce) return;
    e.preventDefault(); document.body.classList.add('leaving');
    setTimeout(function () { location.href = h; }, 260);
  });
  window.addEventListener('pageshow', function () { document.body.classList.remove('leaving'); });

})();
