// Journey One Landscape Team — shared behaviour (menu, header shadow, reveal, booking iframe height).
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
    });
    mobileNav.addEventListener('click', function (e) {
      if (e.target.closest('a')) {
        mobileNav.classList.remove('open');
        menuBtn.setAttribute('aria-expanded', 'false');
      }
    });
  }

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
