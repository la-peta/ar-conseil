/* AR CONSEIL — animations de texte, apparitions de blocs, transitions de pages */
(function () {
  var root = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* 1. Titres : découpe mot par mot (les mots montent derrière un masque) */
  function split(el) {
    var i = 0;
    (function walk(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (n) {
        if (n.nodeType === 3) {
          var frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(function (part) {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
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

  /* 2. Décalages en cascade */
  document.querySelectorAll('[data-stagger], .valeurs, .chiffres ul, .quatre').forEach(function (g) {
    Array.prototype.forEach.call(g.children, function (c, n) { c.style.setProperty('--n', n); });
  });
  document.querySelectorAll('.frise .etape').forEach(function (e, k) { e.style.setProperty('--k', k); });

  /* 3. Compteurs */
  function count(el) {
    var end = parseInt(el.getAttribute('data-count'), 10), pre = el.getAttribute('data-prefix') || '';
    var t0 = null, dur = 1900;
    function step(t) {
      if (!t0) t0 = t;
      var p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 4);
      el.textContent = pre + Math.round(end * e);
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  /* 4. Apparition au défilement */
  var targets = document.querySelectorAll('[data-split], [data-reveal], [data-stagger], .valeurs, .chiffres ul, .frise, .quatre');
  function show(el) {
    el.classList.add('in');
    el.querySelectorAll('[data-count]').forEach(function (c) { if (!c._done) { c._done = 1; reduce ? 0 : count(c); } });
  }
  var started = false;
  function start() {
    if (started) return; started = true;
    if (!('IntersectionObserver' in window) || reduce) { targets.forEach(show); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { show(en.target); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0.12 });
    targets.forEach(function (t) { io.observe(t); });
  }

  /* 5. Entrée de page : le rideau se lève, puis les animations démarrent */
  function ready() {
    root.classList.remove('pre', 'leaving');
    root.classList.add('ready');
    setTimeout(start, reduce ? 0 : 380);
  }
  if (document.readyState === 'complete') ready();
  else { window.addEventListener('load', ready); setTimeout(ready, 1800); }
  window.addEventListener('pageshow', function (e) { if (e.persisted) ready(); });

  /* 6. Sortie de page : le rideau remonte avant la navigation */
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

  /* 7. Menu mobile */
  var burger = document.querySelector('.burger'), menu = document.querySelector('.mobile-menu');
  if (burger && menu) burger.addEventListener('click', function () {
    var open = menu.classList.toggle('open');
    burger.setAttribute('aria-expanded', String(open));
    document.body.style.overflow = open ? 'hidden' : '';
  });

  /* 8. Léger parallaxe sur la photo d'ouverture */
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
})();

/* ----- V2 : carrousel de témoignages et formulaire de contact ----- */
(function () {
  var s = document.querySelector('.slider');
  if (s) {
    var slides = s.querySelectorAll('.slide'), k = 0;
    function go(d) { slides[k].classList.remove('on'); k = (k + d + slides.length) % slides.length; slides[k].classList.add('on'); }
    s.querySelector('.prev').addEventListener('click', function () { go(-1); });
    s.querySelector('.next').addEventListener('click', function () { go(1); });
  }
  var f = document.getElementById('contact-form');
  if (f) {
    var q = new URLSearchParams(location.search), msg = document.getElementById('f-msg'), obj = document.getElementById('f-objet');
    if (q.get('bien')) { msg.value = 'Bonjour, je souhaite en savoir plus sur le bien : ' + q.get('bien') + '.'; obj.selectedIndex = 1; }
    if (q.get('objet') === 'Recherche') obj.selectedIndex = 1;
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var v = function (id) { return document.getElementById(id).value.trim(); };
      var body = 'Nom : ' + v('f-nom') + '\nTéléphone : ' + v('f-tel') + '\nE-mail : ' + v('f-mail') + '\n\n' + v('f-msg');
      location.href = 'mailto:arollet@arconseil.eu?subject=' + encodeURIComponent('[Site AR CONSEIL] ' + obj.value) + '&body=' + encodeURIComponent(body);
      document.getElementById('f-out').textContent = 'Votre messagerie s’ouvre avec le message prêt à envoyer.';
    });
  }
})();
