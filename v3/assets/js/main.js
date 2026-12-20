/* AR CONSEIL — text animations, block reveals (reversible), page transitions, header, carousel, gallery, form */
(function () {
  var root = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* 1. Headings: split word by word (words rise from behind a mask) */
  function split(el) {
    var i = 0;
    (function walk(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (n) {
        if (n.nodeType === 3) {
          var frag = document.createDocumentFragment();
          n.textContent.split(/([ \t\n\r]+)/).forEach(function (part) {
            if (!part) return;
            if (/^[ \t\n\r]+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
            var w = document.createElement('span'); w.className = 'w';
            var inner = document.createElement('i'); inner.textContent = part;
            inner.style.setProperty('--i', i++);
            w.appendChild(inner); frag.appendChild(w);
          });
          node.replaceChild(frag, n);
        } else if (n.nodeType === 1 && n.tagName !== 'BR') { walk(n); }
      });
    })(el);
    el.setAttribute('aria-label', el.textContent.replace(/\s+/g, ' ').trim());
  }
  if (!reduce) document.querySelectorAll('[data-split]').forEach(split);

  /* 2. Stagger indexes */
  document.querySelectorAll('[data-stagger], .valeurs, .chiffres ul, .quatre').forEach(function (g) {
    Array.prototype.forEach.call(g.children, function (c, n) { c.style.setProperty('--n', n); });
  });
  document.querySelectorAll('.frise .etape').forEach(function (e, k) { e.style.setProperty('--k', k); });

  /* 3. Counters */
  function count(el) {
    var end = parseInt(el.getAttribute('data-count'), 10), pre = el.getAttribute('data-prefix') || '';
    var t0 = null, dur = 1900, run = (el._run = (el._run || 0) + 1);
    function step(t) {
      if (run !== el._run) return;
      if (!t0) t0 = t;
      var p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 4);
      el.textContent = pre + Math.round(end * e);
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  /* 4. Reveal on scroll. Scrolling back up past an element plays its animation backwards. */
  var targets = document.querySelectorAll('[data-split], [data-reveal], [data-stagger], .valeurs, .chiffres ul, .frise, .quatre');
  function show(el) {
    if (el.classList.contains('in')) return;
    el.classList.add('in');
    if (!reduce) el.querySelectorAll('[data-count]').forEach(count);
  }
  function hide(el) { el.classList.remove('in'); }
  var started = false;
  function start() {
    if (started) return; started = true;
    if (!('IntersectionObserver' in window) || reduce) { targets.forEach(show); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { show(en.target); return; }
        var line = en.rootBounds ? en.rootBounds.bottom : window.innerHeight * 0.9;
        if (en.boundingClientRect.top >= line - 2) hide(en.target);   // left through the bottom: the reader is scrolling up
      });
    }, { rootMargin: '0px 0px -10% 0px', threshold: 0 });
    targets.forEach(function (t) { io.observe(t); });
  }

  /* 5. Page entrance: the curtain lifts, then animations start */
  function ready() {
    root.classList.remove('pre', 'leaving');
    root.classList.add('ready');
    setTimeout(start, reduce ? 0 : 380);
  }
  if (document.readyState === 'complete') ready();
  else { window.addEventListener('load', ready); setTimeout(ready, 1800); }
  window.addEventListener('pageshow', function (e) { if (e.persisted) ready(); });

  /* 6. Page exit: the curtain comes back up before navigating */
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a || reduce) return;
    var href = a.getAttribute('href');
    if (!href || href.charAt(0) === '#' || a.target === '_blank' || e.metaKey || e.ctrlKey || e.shiftKey ||
        /^(mailto:|tel:|https?:)/i.test(href)) return;
    var url = new URL(a.href, location.href);
    if (url.pathname === location.pathname && url.hash) return;
    e.preventDefault();
    root.classList.add('pre');
    void root.offsetWidth;
    root.classList.remove('pre');
    root.classList.add('leaving');
    setTimeout(function () { location.href = a.href; }, 620);
  });

  /* 7. Mobile menu */
  var burger = document.querySelector('.burger'), menu = document.querySelector('.mobile-menu');
  if (burger && menu) burger.addEventListener('click', function () {
    var open = menu.classList.toggle('open');
    burger.setAttribute('aria-expanded', String(open));
    document.body.style.overflow = open ? 'hidden' : '';
    root.classList.toggle('menu-open', open);
  });

  /* 8. Header: stays on screen, turns into a frosted-glass bar once the page is scrolled */
  var header = document.querySelector('.site-header');
  if (header) {
    var measure = function () {
      var was = header.classList.contains('stuck');
      header.style.transition = 'none'; header.classList.remove('stuck');
      root.style.setProperty('--hh', header.offsetHeight + 'px');
      if (was) header.classList.add('stuck');
      void header.offsetWidth; header.style.transition = '';
    };
    var onScroll = function () { header.classList.toggle('stuck', window.scrollY > 70); };
    measure(); onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', measure);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
  }

  /* 9. Light parallax on the opening photo */
  var heroImg = document.querySelector('.hero .ph');
  if (heroImg && !reduce) {
    var tick = false;
    window.addEventListener('scroll', function () {
      if (tick) return; tick = true;
      requestAnimationFrame(function () {
        heroImg.style.transform = 'translateY(' + Math.min(window.scrollY * 0.18, 160) + 'px)';
        tick = false;
      });
    }, { passive: true });
  }

  /* 10. Testimonials carousel */
  var s = document.querySelector('.slider');
  if (s) {
    var slides = s.querySelectorAll('.slide'), dots = s.querySelectorAll('.dots i'), k = 0;
    var go = function (d) {
      slides[k].classList.remove('on'); if (dots[k]) dots[k].classList.remove('on');
      k = (k + d + slides.length) % slides.length;
      slides[k].classList.add('on'); if (dots[k]) dots[k].classList.add('on');
    };
    if (dots[0]) dots[0].classList.add('on');
    s.querySelector('.prev').addEventListener('click', function () { go(-1); });
    s.querySelector('.next').addEventListener('click', function () { go(1); });
  }

  /* 11. Listing gallery: lightbox */
  var g = document.querySelector('[data-gallery]'), lb = document.querySelector('.lightbox');
  if (g && lb) {
    var shots = Array.prototype.map.call(g.querySelectorAll('button img'), function (im) { return im.getAttribute('src'); });
    var cur = 0, big = lb.querySelector('img'), num = lb.querySelector('.n'), last = null;
    var paint = function () { big.src = shots[cur]; num.textContent = (cur + 1) + ' / ' + shots.length; };
    var open = function (i) { last = document.activeElement; cur = i; paint(); lb.hidden = false; document.body.style.overflow = 'hidden'; lb.querySelector('.x').focus(); };
    var close = function () { lb.hidden = true; document.body.style.overflow = ''; if (last) last.focus(); };
    var move = function (d) { cur = (cur + d + shots.length) % shots.length; paint(); };
    g.querySelectorAll('button').forEach(function (b, i) { b.addEventListener('click', function () { open(i); }); });
    lb.querySelector('.x').addEventListener('click', close);
    lb.querySelector('.prev').addEventListener('click', function () { move(-1); });
    lb.querySelector('.next').addEventListener('click', function () { move(1); });
    lb.addEventListener('click', function (e) { if (e.target === lb) close(); });
    document.addEventListener('keydown', function (e) {
      if (lb.hidden) return;
      if (e.key === 'Escape') close(); else if (e.key === 'ArrowLeft') move(-1); else if (e.key === 'ArrowRight') move(1);
    });
  }

  /* 12. Contact form: opens the visitor's mail app with the message ready (no server behind this static site) */
  var f = document.getElementById('contact-form');
  if (f) {
    var q = new URLSearchParams(location.search), msg = document.getElementById('f-msg'), obj = document.getElementById('f-objet');
    var lab = (f.getAttribute('data-l') || 'Nom|Téléphone|E-mail').split('|');
    if (q.get('bien')) { msg.value = f.getAttribute(q.get('visite') ? 'data-visite' : 'data-bien') + q.get('bien') + '.'; obj.selectedIndex = 1; }
    if (q.get('objet') === 'Recherche') obj.selectedIndex = 1;
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var v = function (id) { return document.getElementById(id).value.trim(); };
      var body = lab[0] + ' : ' + v('f-nom') + '\n' + lab[1] + ' : ' + v('f-tel') + '\n' + lab[2] + ' : ' + v('f-mail') + '\n\n' + v('f-msg');
      location.href = 'mailto:arollet@arconseil.eu?subject=' + encodeURIComponent(f.getAttribute('data-subject') + obj.value) + '&body=' + encodeURIComponent(body);
      document.getElementById('f-out').textContent = f.getAttribute('data-sent');
    });
  }
})();
