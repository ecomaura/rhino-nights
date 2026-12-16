/* Rhino Nights — ambient motion & interaction · v1.1.0
   Runs after main.js. Everything here is progressive enhancement:
   the page works without it, and it stays off for reduced-motion users. */
(function () {
  'use strict';

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var raf = window.requestAnimationFrame.bind(window);
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* ===== scroll progress bar ===== */
  var prog = $('#progress');
  if (prog) {
    var pt = false;
    var setProg = function () {
      var h = document.documentElement.scrollHeight - window.innerHeight;
      prog.style.setProperty('--p', h > 0 ? Math.min(1, window.scrollY / h).toFixed(4) : 0);
      pt = false;
    };
    window.addEventListener('scroll', function () { if (!pt) { pt = true; raf(setProg); } }, { passive: true });
    window.addEventListener('resize', setProg);
    setProg();
  }

  if (reduce) return;

  /* ===== reveal cleanup =====
     Once an element has finished its scroll-reveal, drop the reveal classes so the
     element's own hover transitions (lift, border, shadow) work without the 1s reveal delay. */
  document.addEventListener('transitionend', function (e) {
    var t = e.target;
    if (e.propertyName === 'transform' && t.classList && t.classList.contains('rv') && t.classList.contains('in')) {
      t.classList.remove('rv', 'in');
    }
  });

  /* ===== announcement marquee ===== */
  var ann = $('.announce'), src = ann && $('p', ann);
  if (ann && src) {
    src = src.cloneNode(true);
    var buildMarquee = function () {
      var probe = src.cloneNode(true), track = document.createElement('div');
      track.className = 'announce__track';
      ann.textContent = '';
      track.appendChild(probe); ann.appendChild(track);
      var w = probe.getBoundingClientRect().width || 1;
      var m = Math.max(1, Math.ceil(ann.clientWidth / w));
      for (var i = 1; i < m * 2; i++) {
        var c = src.cloneNode(true); c.setAttribute('aria-hidden', 'true'); track.appendChild(c);
      }
      track.style.setProperty('--dur', (m * w / 50).toFixed(1) + 's');
    };
    buildMarquee();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(buildMarquee);
    var rt, lastW = window.innerWidth;
    window.addEventListener('resize', function () {
      if (window.innerWidth === lastW) return;
      lastW = window.innerWidth; clearTimeout(rt); rt = setTimeout(buildMarquee, 200);
    });
  }

  /* ===== hero: embers + cursor light + depth ===== */
  var hero = $('#top'), cv = $('#embers');
  if (hero && cv && cv.getContext) {
    var ctx = cv.getContext('2d'), W = 0, H = 0, parts = [], onScreen = true, running = false;
    var mx = -999, my = -999;
    var COLORS = ['255,196,150', '214,165,143', '209,31,56', '255,120,90'];

    var spawn = function (init) {
      return {
        x: Math.random() * W, y: init ? Math.random() * H : H + 10,
        r: 0.8 + Math.random() * 2.1, vy: 0.22 + Math.random() * 0.55,
        ph: Math.random() * 6.28, sw: 0.15 + Math.random() * 0.4,
        a: 0.25 + Math.random() * 0.45, c: COLORS[(Math.random() * COLORS.length) | 0]
      };
    };
    var size = function () {
      var r = hero.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = r.width; H = r.height;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var n = Math.round(Math.min(46, Math.max(16, W / 38)));
      while (parts.length < n) parts.push(spawn(true));
      parts.length = n;
    };
    var frame = function (t) {
      if (!running) return;
      ctx.clearRect(0, 0, W, H);
      ctx.globalCompositeOperation = 'lighter';
      for (var i = 0; i < parts.length; i++) {
        var p = parts[i];
        p.y -= p.vy;
        p.x += Math.sin(t / 1400 + p.ph) * p.sw;
        var dx = p.x - mx, dy = p.y - my, d2 = dx * dx + dy * dy;
        if (d2 < 14400) {                       /* nudge embers away from the cursor */
          var d = Math.sqrt(d2) || 1, f = (1 - d / 120) * 1.6;
          p.x += dx / d * f; p.y += dy / d * f;
        }
        if (p.y < -12) { parts[i] = spawn(false); continue; }
        var fade = Math.min(1, Math.max(0, (H - p.y) / 70)) * Math.min(1, Math.max(0, p.y / 90));
        var al = p.a * fade;
        ctx.fillStyle = 'rgba(' + p.c + ',' + (al * 0.14).toFixed(3) + ')';
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 4, 0, 6.2832); ctx.fill();
        ctx.fillStyle = 'rgba(' + p.c + ',' + al.toFixed(3) + ')';
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.2832); ctx.fill();
      }
      raf(frame);
    };
    var sync = function () {
      var go = onScreen && !document.hidden;
      if (go && !running) { running = true; raf(frame); }
      else if (!go) running = false;
    };
    size(); sync();
    var st;
    window.addEventListener('resize', function () { clearTimeout(st); st = setTimeout(size, 200); });
    document.addEventListener('visibilitychange', sync);
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (en) { onScreen = en[0].isIntersecting; sync(); }).observe(hero);
    }

    if (fine) {
      var hp = null, ht = false;
      hero.addEventListener('pointermove', function (e) {
        if (e.pointerType !== 'mouse') return;
        hp = e; if (ht) return; ht = true;
        raf(function () {
          ht = false;
          var r = hero.getBoundingClientRect(), x = hp.clientX - r.left, y = hp.clientY - r.top;
          mx = x; my = y;
          hero.style.setProperty('--mx', x + 'px'); hero.style.setProperty('--my', y + 'px');
          hero.style.setProperty('--px', ((x / r.width - 0.5) * 2).toFixed(3));
          hero.style.setProperty('--py', ((y / r.height - 0.5) * 2).toFixed(3));
          hero.classList.add('live');
        });
      }, { passive: true });
      hero.addEventListener('pointerleave', function () {
        mx = my = -999; hero.classList.remove('live');
        hero.style.setProperty('--px', 0); hero.style.setProperty('--py', 0);
      });
    }
  }

  /* ===== cursor glow, card tilt, magnetic buttons (mouse only) ===== */
  if (fine) {
    $$('.card,.herb,.feat li,.step,.quote,.assure li').forEach(function (el) { el.classList.add('fx-glow'); });
    $$('.hero__cta .btn,.btn-shop,.card .btn-primary,.ways .btn').forEach(function (el) { el.classList.add('mag'); });

    var curG = null, curM = null, ev = null, tick = false;
    var resetCard = function (el) { el.style.setProperty('--rx', '0deg'); el.style.setProperty('--ry', '0deg'); };
    var resetMag = function (el) { el.style.setProperty('--bx', '0px'); el.style.setProperty('--by', '0px'); };

    var apply = function () {
      tick = false;
      var e = ev, t = e.target;
      if (!t || !t.closest) return;

      var g = t.closest('.fx-glow');
      if (curG && curG !== g && curG.classList.contains('card')) resetCard(curG);
      curG = g;
      if (g) {
        var r = g.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
        g.style.setProperty('--gx', x + 'px'); g.style.setProperty('--gy', y + 'px');
        if (g.classList.contains('card')) {
          if (!g.classList.contains('rv')) g.classList.add('tilt');   /* wait until the reveal is done */
          g.style.setProperty('--ry', ((x / r.width - 0.5) * 10).toFixed(2) + 'deg');
          g.style.setProperty('--rx', (-(y / r.height - 0.5) * 8).toFixed(2) + 'deg');
        }
      }

      var m = t.closest('.mag');
      if (curM && curM !== m) resetMag(curM);
      curM = m;
      if (m) {
        var b = m.getBoundingClientRect();
        m.style.setProperty('--bx', ((e.clientX - b.left - b.width / 2) * 0.16).toFixed(1) + 'px');
        m.style.setProperty('--by', ((e.clientY - b.top - b.height / 2) * 0.28).toFixed(1) + 'px');
      }
    };
    document.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse') return;
      ev = e; if (!tick) { tick = true; raf(apply); }
    }, { passive: true });
    document.documentElement.addEventListener('mouseleave', function () {
      if (curG && curG.classList.contains('card')) resetCard(curG);
      if (curM) resetMag(curM);
      curG = curM = null;
    });
  }

  /* ===== click feedback: ripple on every button, spark burst on add-to-cart ===== */
  document.addEventListener('pointerdown', function (e) {
    var b = e.target.closest && e.target.closest('.btn');
    if (!b) return;
    var r = b.getBoundingClientRect(), d = Math.max(r.width, r.height) * 2, s = document.createElement('span');
    s.className = 'ripple';
    s.style.cssText = 'width:' + d + 'px;height:' + d + 'px;left:' + (e.clientX - r.left - d / 2) + 'px;top:' + (e.clientY - r.top - d / 2) + 'px';
    b.appendChild(s);
    setTimeout(function () { if (s.parentNode) s.parentNode.removeChild(s); }, 750);
  });

  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-add]');
    if (!b || !document.body.animate) return;
    var r = b.getBoundingClientRect();
    var x = e.detail === 0 ? r.left + r.width / 2 : e.clientX;
    var y = e.detail === 0 ? r.top + r.height / 2 : e.clientY;
    for (var i = 0; i < 12; i++) {
      var s = document.createElement('i'), a = Math.random() * 6.2832, dist = 40 + Math.random() * 60;
      s.className = 'spark';
      s.style.background = i % 3 === 0 ? '#ecd7c0' : (i % 3 === 1 ? '#d11f38' : '#d6a58f');
      document.body.appendChild(s);
      (function (el, dx, dy) {
        var an = el.animate([
          { transform: 'translate(' + x + 'px,' + y + 'px) scale(1)', opacity: 1 },
          { transform: 'translate(' + (x + dx) + 'px,' + (y + dy) + 'px) scale(0)', opacity: 0 }
        ], { duration: 550 + Math.random() * 350, easing: 'cubic-bezier(.22,.8,.2,1)' });
        an.onfinish = function () { if (el.parentNode) el.parentNode.removeChild(el); };
      })(s, Math.cos(a) * dist, Math.sin(a) * dist);
    }
  });

  /* ===== reviews: gentle auto-advance, pauses whenever the visitor engages ===== */
  var track = $('.rev__track');
  if (track) {
    var quotes = $$('.quote', track), paused = false, until = 0, seen = false;
    var hold = function () { until = Date.now() + 9000; };
    ['pointerenter', 'focusin'].forEach(function (n) { track.addEventListener(n, function () { paused = true; }); });
    ['pointerleave', 'focusout'].forEach(function (n) { track.addEventListener(n, function () { paused = false; }); });
    ['touchstart', 'wheel', 'keydown', 'pointerdown'].forEach(function (n) { track.addEventListener(n, hold, { passive: true }); });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (en) { seen = en[0].isIntersecting; }).observe(track);
    }
    setInterval(function () {
      if (paused || !seen || document.hidden || Date.now() < until || quotes.length < 2) return;
      var step = quotes[1].offsetLeft - quotes[0].offsetLeft;
      if (track.scrollLeft >= track.scrollWidth - track.clientWidth - 4) track.scrollTo({ left: 0, behavior: 'smooth' });
      else track.scrollBy({ left: step, behavior: 'smooth' });
    }, 3600);
  }
})();
