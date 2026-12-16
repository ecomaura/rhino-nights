/* Rhino Nights — v1.0.0 */
(function () {
  'use strict';

  /* ===== EDIT THESE ===== */
  var CONFIG = {
    whatsapp: '919876543210',      // country code + number, digits only
    phoneDisplay: '+91 98765 43210',
    phoneTel: '+919876543210',
    currency: '₹'
  };
  var PRODUCTS = [
    { id: 'powder',   name: 'Performance Powder',   desc: 'Daily performance support for stamina and strength.', price: 1999, mrp: 2499, size: '120 g',      img: 'assets/img/product-powder.svg',   tag: 'Best seller', hot: true },
    { id: 'capsules', name: 'Performance Capsules', desc: 'Potent herbal capsules for erection and longer timing.', price: 1799, mrp: 2199, size: '60 capsules', img: 'assets/img/product-capsules.svg', tag: 'Most convenient' },
    { id: 'oil',      name: 'Performance Oil',      desc: 'A fast-absorbing oil to enhance performance and confidence.', price: 1499, mrp: 1899, size: '30 ml',       img: 'assets/img/product-oil.svg',      tag: 'Fast acting' }
  ];
  var V = '?v=1.0.0';
  var ICON = 'assets/icons/sprite.svg#';
  /* ====================== */

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var fmt = function (n) { return CONFIG.currency + n.toLocaleString('en-IN'); };
  var icon = function (n, cls) { return '<svg class="i ' + (cls || '') + '" aria-hidden="true"><use href="' + ICON + n + '"/></svg>'; };
  var byId = function (id) { return PRODUCTS.filter(function (p) { return p.id === id; })[0]; };
  var waLink = function (text) { return 'https://wa.me/' + CONFIG.whatsapp + '?text=' + encodeURIComponent(text); };

  /* contact links */
  $$('[data-wa]').forEach(function (a) { a.href = waLink(a.getAttribute('data-wa')); });
  $$('[data-tel]').forEach(function (a) { a.href = 'tel:' + CONFIG.phoneTel; });
  $$('[data-phone-label]').forEach(function (e) { e.textContent = CONFIG.phoneDisplay; });
  var yr = $('#yr'); if (yr) yr.textContent = new Date().getFullYear();

  /* ===== product cards ===== */
  var cards = $('#cards');
  if (cards) {
    cards.innerHTML = PRODUCTS.map(function (p, i) {
      return '<article class="card rv" style="--d:' + i + '">' +
        '<div class="card__img"><span class="tagpill' + (p.hot ? ' hot' : '') + '">' + p.tag + '</span><img src="' + p.img + V + '" alt="' + p.name + ' placeholder" width="800" height="800" loading="lazy"></div>' +
        '<div class="card__b"><h3>' + p.name + '</h3><p>' + p.desc + '</p>' +
        '<div class="card__pr"><span class="price">' + fmt(p.price) + '</span><span class="mrp">' + fmt(p.mrp) + '</span><span class="size">' + p.size + '</span></div>' +
        '<div class="card__act"><button class="btn btn-primary" data-add="' + p.id + '">' + icon('i-cart') + 'Add to cart</button>' +
        '<a class="btn btn-wa icon-only" target="_blank" rel="noopener" aria-label="Order ' + p.name + ' on WhatsApp" href="' + waLink('Hi Rhino Nights, I want to order ' + p.name + ' (' + p.size + ') - ' + fmt(p.price)) + '">' + icon('i-whatsapp', 'i-fill') + '</a></div>' +
        '</div></article>';
    }).join('');
  }

  /* ===== cart ===== */
  var KEY = 'rn_cart_v1';
  var cart = [];
  try { cart = JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { cart = []; }
  cart = cart.filter(function (l) { return byId(l.id) && l.q > 0; });
  var save = function () { try { localStorage.setItem(KEY, JSON.stringify(cart)); } catch (e) {} };

  var drawer = $('#drawer'), scrim = $('#scrim'), lines = $('#lines'), foot = $('#cartFoot');
  var lastFocus = null;

  function total() { return cart.reduce(function (s, l) { return s + byId(l.id).price * l.q; }, 0); }
  function count() { return cart.reduce(function (s, l) { return s + l.q; }, 0); }

  function render(bump) {
    var c = count();
    $$('[data-count]').forEach(function (b) {
      b.textContent = c; b.classList.toggle('on', c > 0);
      if (bump) { b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump'); }
    });
    $$('[data-count-inline]').forEach(function (b) { b.textContent = c ? '(' + c + ')' : ''; });
    if (!c) {
      lines.innerHTML = '<div class="empty">' + icon('i-cart') + '<p>Your cart is empty.</p><p class="fine" style="margin-top:.4rem">Choose a formula to begin.</p></div>';
      foot.hidden = true; return;
    }
    foot.hidden = false;
    lines.innerHTML = cart.map(function (l) {
      var p = byId(l.id);
      return '<div class="line"><img src="' + p.img + V + '" alt="" width="64" height="64"><div><h3>' + p.name + '</h3>' +
        '<div class="fine">' + p.size + ' · ' + fmt(p.price) + '</div>' +
        '<div class="meta"><div class="qty"><button data-dec="' + p.id + '" aria-label="Decrease quantity">' + icon('i-minus') + '</button><span>' + l.q + '</span><button data-inc="' + p.id + '" aria-label="Increase quantity">' + icon('i-plus') + '</button></div><b>' + fmt(p.price * l.q) + '</b></div>' +
        '<button class="rm" data-rm="' + p.id + '">Remove</button></div></div>';
    }).join('');
    $('#subtotal').textContent = fmt(total());
  }

  function setQty(id, d) {
    var l = cart.filter(function (x) { return x.id === id; })[0];
    if (!l) { if (d > 0) cart.push({ id: id, q: d }); }
    else { l.q = Math.min(10, l.q + d); if (l.q <= 0) cart = cart.filter(function (x) { return x !== l; }); }
    save(); render(d > 0);
  }

  function openCart() {
    lastFocus = document.activeElement;
    drawer.classList.add('on'); scrim.classList.add('on'); drawer.setAttribute('aria-hidden', 'false');
    document.body.classList.add('lock');
    var x = $('[data-close-cart]', drawer); if (x) x.focus();
  }
  function closeCart() {
    drawer.classList.remove('on'); scrim.classList.remove('on'); drawer.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('lock');
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  var toastT;
  function toast(msg) {
    var t = $('#toast'); t.innerHTML = icon('i-check') + '<span>' + msg + '</span>'; t.classList.add('on');
    clearTimeout(toastT); toastT = setTimeout(function () { t.classList.remove('on'); }, 2200);
  }

  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-add],[data-inc],[data-dec],[data-rm],[data-open-cart],[data-close-cart]');
    if (!t) return;
    if (t.hasAttribute('data-add')) { setQty(t.getAttribute('data-add'), 1); toast(byId(t.getAttribute('data-add')).name + ' added'); }
    else if (t.hasAttribute('data-inc')) setQty(t.getAttribute('data-inc'), 1);
    else if (t.hasAttribute('data-dec')) setQty(t.getAttribute('data-dec'), -1);
    else if (t.hasAttribute('data-rm')) { var id = t.getAttribute('data-rm'); cart = cart.filter(function (l) { return l.id !== id; }); save(); render(); }
    else if (t.hasAttribute('data-open-cart')) openCart();
    else closeCart();
  });
  scrim.addEventListener('click', closeCart);

  var co = $('#checkout');
  if (co) co.addEventListener('click', function () {
    if (!cart.length) return;
    var msg = 'Hi Rhino Nights, I would like to place an order:\n\n' +
      cart.map(function (l) { var p = byId(l.id); return '• ' + p.name + ' (' + p.size + ') x ' + l.q + ' = ' + fmt(p.price * l.q); }).join('\n') +
      '\n\nSubtotal: ' + fmt(total()) + '\n\nName:\nAddress:\nPincode:';
    window.open(waLink(msg), '_blank', 'noopener');
  });

  /* ===== mobile menu ===== */
  var burger = $('#burger'), mnav = $('#mnav'), mclose = $('#mclose');
  function menu(open) {
    mnav.classList.toggle('open', open); mclose.classList.toggle('show', open);
    mnav.setAttribute('aria-hidden', String(!open)); burger.setAttribute('aria-expanded', String(open));
    document.body.classList.toggle('lock', open);
  }
  burger.addEventListener('click', function () { menu(true); });
  mclose.addEventListener('click', function () { menu(false); });
  $$('a', mnav).forEach(function (a) { a.addEventListener('click', function () { menu(false); }); });
  window.addEventListener('resize', function () { if (window.innerWidth >= 1080) menu(false); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { menu(false); if (drawer.classList.contains('on')) closeCart(); }
  });

  /* ===== header state, mobile bar, parallax, active nav ===== */
  var hdr = $('#hdr'), bar = $('#bar'), bg = $('.hero__bg'), hero = $('#top');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var ticking = false;
  function onScroll() {
    var y = window.scrollY;
    hdr.classList.toggle('stuck', y > 20);
    bar.classList.toggle('on', y > (hero ? hero.offsetHeight * 0.6 : 400));
    if (bg && !reduce && y < window.innerHeight * 1.2) bg.style.transform = 'translate3d(0,' + (y * 0.18).toFixed(1) + 'px,0)';
    ticking = false;
  }
  window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  var links = $$('.nav a');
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

  render();
})();
