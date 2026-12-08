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

  // Highlight the nav link for the section on screen.
  var links = Array.prototype.filter.call(document.querySelectorAll('.nav a[href^="#"]'), function (a) {
    return document.getElementById(a.getAttribute('href').slice(1));
  });
  if (links.length) {
    var spy = function () {
      var y = window.scrollY + 200, current = null;
      links.forEach(function (a) {
        var s = document.getElementById(a.getAttribute('href').slice(1));
        if (s.offsetTop <= y) current = a;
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
