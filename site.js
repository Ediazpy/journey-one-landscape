// Journey One Landscape Team — shared behaviour (menu, active link, typing line, top button, reveal, booking iframe height).
(function () {
  document.documentElement.classList.add('js');

  var header = document.querySelector('.site-header');
  if (header) {
    var onScroll = function () { header.classList.toggle('scrolled', window.scrollY > 8); };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  var menuBtn = document.querySelector('.menu-btn');
  var mobileNav = document.getElementById('mobile-nav');
  if (menuBtn && mobileNav) {
    menuBtn.addEventListener('click', function () {
      var open = mobileNav.classList.toggle('open');
      menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      if (header) header.classList.toggle('menu-open', open);
    });
    mobileNav.addEventListener('click', function (e) {
      if (e.target.closest('a')) {
        mobileNav.classList.remove('open');
        menuBtn.setAttribute('aria-expanded', 'false');
        if (header) header.classList.remove('menu-open');
      }
    });
  }

  var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Sections stack like cards: each one sticks and the next slides over it.
  // A section taller than the screen sticks only once its bottom is reached,
  // so none of it ends up hidden under the next one.
  var cards = Array.prototype.slice.call(document.querySelectorAll('main > section'));
  var setStick = function () {
    cards.forEach(function (c) { c.style.setProperty('--stick', Math.min(0, window.innerHeight - c.offsetHeight) + 'px'); });
  };
  if (cards.length) {
    document.documentElement.classList.add('stack');
    setStick();
    window.addEventListener('resize', setStick);
    if ('ResizeObserver' in window) {
      var ro = new ResizeObserver(setStick);
      cards.forEach(function (c) { ro.observe(c); });
    }
  }

  // Where a section really sits in the page (a stuck section reports the
  // screen position it is stuck at, which makes links back up the page fail).
  var realTop = function (el) {
    var i = cards.indexOf(el);
    if (i < 0) return el.getBoundingClientRect().top + window.scrollY;
    var top = cards[0].parentNode.offsetTop;
    for (var k = 0; k < i; k++) top += cards[k].offsetHeight;
    return top;
  };

  // Links to a section on this page scroll to where it really sits.
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href^="#"]');
    if (!a || a.classList.contains('skip')) return;
    var target = document.getElementById(a.getAttribute('href').slice(1));
    if (!target) return;
    e.preventDefault();
    window.scrollTo({ top: target === cards[0] ? 0 : realTop(target), behavior: still ? 'auto' : 'smooth' });
    history.pushState(null, '', a.getAttribute('href'));
  });
  // Arriving with a section in the address (like /#faq from another page):
  // go there once the page has laid out, without the smooth slide.
  window.addEventListener('load', function () {
    setStick();
    var start = location.hash && document.getElementById(location.hash.slice(1));
    if (start && cards.indexOf(start) > 0) window.scrollTo({ top: realTop(start), behavior: 'instant' });
  });

  // Highlight the nav link for the section on screen.
  var links = Array.prototype.filter.call(document.querySelectorAll('.nav a[href^="#"]'), function (a) {
    return document.getElementById(a.getAttribute('href').slice(1));
  });
  if (links.length) {
    var spy = function () {
      var y = window.scrollY + 200, current = null;
      links.forEach(function (a) {
        if (realTop(document.getElementById(a.getAttribute('href').slice(1))) <= y) current = a;
      });
      links.forEach(function (a) { a.classList.toggle('active', a === current); });
    };
    window.addEventListener('scroll', spy, { passive: true });
    spy();
  }

  // Type out the hero line, with a blinking caret.
  var typed = document.querySelector('[data-type]');
  if (typed && !still) {
    var text = typed.textContent.trim();
    typed.setAttribute('aria-label', text);
    typed.textContent = '';
    var out = document.createElement('span');
    out.setAttribute('aria-hidden', 'true');
    var caret = document.createElement('span');
    caret.className = 'typing-caret';
    caret.setAttribute('aria-hidden', 'true');
    typed.appendChild(out);
    typed.appendChild(caret);
    var n = 0;
    var tick = function () {
      out.textContent = text.slice(0, ++n);
      if (n < text.length) setTimeout(tick, 35);
    };
    setTimeout(tick, 400);
  }

  // The pop-up sprinkler from the IAF app (lib/widgets/sprinkler_animation.dart),
  // drawn the same way: it rises, sprays and settles on a 4.2 second loop.
  // Line color comes from the canvas's CSS color. Still frame for reduced motion.
  var sprinklers = document.querySelectorAll('canvas[data-sprinkler]');
  if (sprinklers.length) {
    var W = 240, H = 150, CYCLE = 4200;
    var clamp = function (x) { return Math.min(1, Math.max(0, x)); };
    var ease = function (x) { x = clamp(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
    var ramp = function (x, a, b) { return clamp((x - a) / (b - a)); };
    var rr = function (ctx, x, y, w, h, r) {
      ctx.beginPath();
      ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
      ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
    };
    var draw = function (ctx, t, color, weight) {
      var groundY = H * 0.86, cx = W / 2;
      var up = ease(ramp(t, 0, 0.14)) * (1 - ease(ramp(t, 0.86, 1)));
      var spray = ease(ramp(t, 0.16, 0.26)) * (1 - ease(ramp(t, 0.74, 0.84)));
      ctx.clearRect(0, 0, W, H);
      ctx.strokeStyle = ctx.fillStyle = color;
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';

      // Ground and a few grass blades.
      ctx.globalAlpha = 0.35; ctx.lineWidth = 1.5 * weight;
      ctx.beginPath(); ctx.moveTo(W * 0.06, groundY); ctx.lineTo(W * 0.94, groundY);
      [0.16, 0.2, 0.31, 0.69, 0.78, 0.83].forEach(function (gx) {
        var x = W * gx;
        ctx.moveTo(x, groundY); ctx.lineTo(x - 2, groundY - 7);
        ctx.moveTo(x + 3, groundY); ctx.lineTo(x + 4, groundY - 9);
      });
      ctx.stroke();
      ctx.globalAlpha = 1;

      // Riser, nozzle and the body cap at ground level.
      var riserH = 4 + 24 * up, capTop = groundY - 7, ny = capTop - riserH;
      ctx.lineWidth = 2.2 * weight;
      rr(ctx, cx - 5, ny, 10, riserH + 2, 2); ctx.stroke();
      rr(ctx, cx - 8, ny - 5, 16, 6, 3); ctx.fill();
      rr(ctx, cx - 20, capTop, 40, 9, 4); ctx.fill();
      if (spray <= 0.001) return;

      // Spray: three arcs each side, droplets travelling along them.
      var reach = W * 0.42;
      [-1, 1].forEach(function (side) {
        for (var k = 0; k < 3; k++) {
          var lx = cx + side * reach * (1 - k * 0.24), ly = groundY - 2;
          var qx = cx + side * reach * (0.42 - k * 0.08), qy = ny - H * (0.52 - k * 0.12);
          ctx.globalAlpha = 0.18 * spray; ctx.lineWidth = 1.2 * weight;
          ctx.beginPath(); ctx.moveTo(cx, ny); ctx.quadraticCurveTo(qx, qy, lx, ly); ctx.stroke();
          for (var i = 0; i < 9; i++) {
            var p = (t * 3.2 + i / 9 + k * 0.13 + (side > 0 ? 0.05 : 0)) % 1, u = 1 - p;
            ctx.globalAlpha = Math.max(0, spray * (0.95 - p * 0.55));
            ctx.beginPath();
            ctx.arc(u * u * cx + 2 * u * p * qx + p * p * lx, u * u * ny + 2 * u * p * qy + p * p * ly, (2.4 - p) * weight, 0, Math.PI * 2);
            ctx.fill();
          }
          var splash = spray * (0.5 + 0.5 * Math.abs(Math.sin((t * 3.2 + k) * Math.PI * 2)));
          ctx.globalAlpha = 0.3 * splash;
          ctx.beginPath(); ctx.arc(lx, ly, (1.6 + 1.4 * splash) * weight, 0, Math.PI * 2); ctx.fill();
        }
      });
      ctx.globalAlpha = 1;
    };

    sprinklers.forEach(function (cv) {
      var dpr = Math.min(window.devicePixelRatio || 1, 3);
      cv.width = W * dpr; cv.height = H * dpr;
      var ctx = cv.getContext('2d');
      ctx.scale(dpr, dpr);
      var weight = parseFloat(cv.getAttribute('data-weight')) || 1.2;
      var color = getComputedStyle(cv).color;
      if (still) { draw(ctx, 0.5, color, weight); return; }
      var on = false;
      var frame = function (now) {
        if (!on) return;
        draw(ctx, (now % CYCLE) / CYCLE, color, weight);
        requestAnimationFrame(frame);
      };
      var start = function () { if (!on) { on = true; requestAnimationFrame(frame); } };
      if ('IntersectionObserver' in window) {
        new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) start(); else on = false; }); }).observe(cv);
      } else start();
    });
  }

  // Back to top button.
  var top = document.createElement('button');
  top.type = 'button';
  top.className = 'to-top';
  top.textContent = 'Top';
  top.setAttribute('aria-label', 'Back to top');
  document.body.appendChild(top);
  top.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: still ? 'auto' : 'smooth' }); });
  var showTop = function () { top.classList.toggle('show', window.scrollY > 400); };
  window.addEventListener('scroll', showTop, { passive: true });
  showTop();

  var items = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add('in'); });
  }

  // The IAF booking page reports its height so the frame never scrolls inside itself.
  var frame = document.querySelector('iframe[data-booking]');
  if (frame) {
    window.addEventListener('message', function (e) {
      if (e.origin !== 'https://iaf-residential.web.app') return;
      var d = e.data;
      if (d && d.type === 'iaf-book:height' && typeof d.height === 'number' && d.height > 300) {
        frame.style.height = Math.ceil(d.height) + 'px';
      }
    });
  }

  // The email address is put together here, so programs that collect
  // addresses from page text don't find it.
  var addr = ['joltirrigator', 'gmail.com'].join('@');
  document.querySelectorAll('[data-email]').forEach(function (a) {
    a.href = 'mailto:' + addr;
    var label = a.querySelector('[data-email-text]') || (a.children.length ? null : a);
    if (label) label.textContent = addr;
  });

  var year = document.querySelector('[data-year]');
  if (year) year.textContent = new Date().getFullYear();
})();
