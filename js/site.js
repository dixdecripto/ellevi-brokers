
(function () {
  'use strict';
  var doc = document.documentElement;
  var EN = doc.lang === 'en';
  try { if ('scrollRestoration' in history) history.scrollRestoration = 'manual'; } catch (e) {}
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var coarse = window.matchMedia('(hover: none), (pointer: coarse)').matches;
  var hasG = !!(window.gsap && window.ScrollTrigger);
  var Q_TEL = '(max-width: 900px), (max-aspect-ratio: 4/5), (max-height: 500px) and (pointer: coarse)';
  var Q_DESK = '(min-width: 901px) and (min-aspect-ratio: 4/5) and (min-height: 501px), (min-width: 901px) and (min-aspect-ratio: 4/5) and (pointer: fine), (min-width: 901px) and (min-aspect-ratio: 4/5) and (pointer: none)';
  var late = doc.classList.contains('js-late');
  var seen = function (el) { return late && el.getBoundingClientRect().top < window.innerHeight; };
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  
  var lenis = null;
  if (!reduce && window.Lenis) {
    lenis = new window.Lenis({ duration: 1.15, smoothWheel: true });
    if (hasG) {
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
      gsap.ticker.lagSmoothing(0);
    } else {
      (function loop(t) { lenis.raf(t); requestAnimationFrame(loop); })(0);
    }
  }
  $$('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var id = a.getAttribute('href').slice(1); var t = id && document.getElementById(id);
      if (!t) return; e.preventDefault();
      if (lenis) lenis.scrollTo(t, { offset: -10 }); else t.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
      if (a.classList.contains('skip')) t.focus({ preventScroll: true });
    });
  });

  
  var nav = $('[data-nav]'), orbitSec = $('[data-orbit]');
  function onScroll() {
    if (!nav) return;
    nav.classList.toggle('is-glass', window.scrollY > 24);
    var foot = $('.foot');
    var fLink = $('.foot__links a');
    var fTop = fLink ? fLink.getBoundingClientRect().top : (foot ? foot.getBoundingClientRect().top : Infinity);
    nav.classList.remove('is-foot');
    var team = $('.team');
    if (team) { var tr = team.getBoundingClientRect(); nav.classList.toggle('is-team', tr.top <= nav.offsetHeight / 2 && tr.bottom > nav.offsetHeight); }
  }
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();

  
  var menu = $('[data-menu]'), opener = $('[data-menu-open]');
  function setMenu(open) {
    if (!menu) return;
    menu.classList.toggle('is-open', open);
    if (opener) opener.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (lenis) { open ? lenis.stop() : lenis.start(); }
    document.body.style.overflow = open ? 'hidden' : '';
    if (open) { var c = $('[data-menu-close]'); c && c.focus({ preventScroll: true }); } else if (opener) opener.focus({ preventScroll: true });
  }
  opener && opener.addEventListener('click', function () { setMenu(true); });
  $$('[data-menu-close]').forEach(function (b) { b.addEventListener('click', function () { setMenu(false); }); });
  var closeNow = function () {
    if (!menu || !menu.classList.contains('is-open')) return;
    menu.style.transition = 'none';
    setMenu(false);
    menu.offsetHeight;
    menu.style.transition = '';
  };
  window.addEventListener('pagehide', closeNow);
  window.addEventListener('pageshow', closeNow);
  document.addEventListener('keydown', function (e) {
    if (!menu || !menu.classList.contains('is-open')) return;
    if (e.key === 'Escape') { setMenu(false); return; }
    if (e.key === 'Tab') {
      var f = $$('a[href], button', menu).filter(function (x) { return x.offsetParent !== null; });
      if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  
  var fermaLato = function () { if (window.scrollX) window.scrollTo(0, window.scrollY); };
  window.addEventListener('scroll', fermaLato, { passive: true });
  window.addEventListener('touchend', function () { setTimeout(fermaLato, 60); }, { passive: true });
  window.addEventListener('orientationchange', function () { setTimeout(fermaLato, 300); });

  
  var form = $('[data-form]');
  if (form) {
    $$('.field input, .field textarea', form).forEach(function (el) {
      var f = function () { el.parentNode.classList.toggle('has-val', !!el.value); if (el.value.trim()) { el.parentNode.classList.remove('is-err'); el.removeAttribute('aria-invalid'); } };
      el.addEventListener('input', f); el.addEventListener('blur', f); f();
    });
    var pv = $('#privacy', form); if (pv) pv.addEventListener('change', function () { if (pv.checked) { pv.closest('.consent').classList.remove('is-err'); pv.removeAttribute('aria-invalid'); } });
    var MAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var badMail = false;
      var msg = $('[data-form-msg]', form); var bad = $$('[required]', form).filter(function (el) {
        if (el.type === 'checkbox') return !el.checked;
        if (!el.value.trim()) return true;
        if (el.type === 'email' && !MAIL.test(el.value.trim())) { badMail = true; return true; }
        return false;
      });
      $$('[required]', form).forEach(function (el) { var on = bad.indexOf(el) > -1; el.setAttribute('aria-invalid', on ? 'true' : 'false'); el.closest('.field, .consent').classList.toggle('is-err', on); });
      msg.classList.toggle('is-err', !!bad.length);
      if (bad.length) { msg.textContent = badMail && bad.length === 1 ? (EN ? 'Please check your email address.' : 'Controlla l’indirizzo e-mail.') : (EN ? 'Please fill in the fields marked with an asterisk and give your privacy consent.' : 'Completa i campi con l’asterisco e il consenso privacy.'); msg.scrollIntoView({ block: 'center', behavior: 'smooth' }); setTimeout(function () { bad[0].focus({ preventScroll: true }); }, 500); return; }
      var btn = $('button[type=submit]', form); var data = new FormData(form); data.append('lingua', EN ? 'en' : 'it');
      var val = function (n) { return (data.get(n) || '').toString().trim(); };
      var perPosta = function () {
        var righe = [(EN ? 'Name: ' : 'Nome: ') + val('nome') + ' ' + val('cognome'), (EN ? 'Company: ' : 'Azienda: ') + (val('azienda') || '-'), (EN ? 'Phone: ' : 'Telefono: ') + val('telefono'), 'E-mail: ' + val('email'), (EN ? 'Office: ' : 'Sede: ') + (val('sede') || '-'), '', val('messaggio')];
        var a = document.createElement('a');
        a.href = 'mailto:info@ellevibrokers.it?subject=' + encodeURIComponent((EN ? 'Request from the website: ' : 'Richiesta dal sito: ') + val('nome') + ' ' + val('cognome')) + '&body=' + encodeURIComponent(righe.join('\n'));
        a.textContent = EN ? 'open the message ready to send in your email' : 'apri il messaggio già pronto nella tua posta';
        msg.classList.add('is-err'); msg.textContent = EN ? 'We could not send from the site: ' : 'Non siamo riusciti a inviare dal sito: ';
        msg.appendChild(a); msg.appendChild(document.createTextNode('.'));
      };
      btn.disabled = true; msg.textContent = EN ? 'Sending…' : 'Invio in corso…';
      fetch((EN ? '../' : '') + 'invia.php', { method: 'POST', body: data, headers: { 'Accept': 'application/json' } })
        .then(function (r) { return r.json().then(function (j) { return { s: r.status, j: j }; }); })
        .then(function (o) {
          if (o.j && o.j.ok) {
            msg.classList.remove('is-err'); msg.textContent = EN ? 'Thank you. Your request has been sent: we will get back to you shortly.' : 'Grazie. La richiesta è stata inviata: ti rispondiamo al più presto.';
            form.reset(); $$('.field', form).forEach(function (f) { f.classList.remove('has-val'); });
          } else if (o.s === 422) {
            msg.classList.add('is-err'); msg.textContent = EN ? 'Please check the fields and try again.' : 'Controlla i campi e riprova.';
          } else { perPosta(); }
        })
        .catch(perPosta)
        .then(function () { btn.disabled = false; });
    });
  }
  function setRollOn(li) {
    var lis = $$('li', li.parentNode), k = lis.indexOf(li);
    lis.forEach(function (x, i) { x.classList.toggle('is-on', x === li); x.setAttribute('data-d', Math.abs(i - k)); x.style.removeProperty('--a'); });
  }
  function setRollOpen(li, open) {
    $$('li', li.parentNode).forEach(function (x) {
      var o = x === li && open; x.classList.toggle('is-open', o);
      if (x.classList.contains('has-cap')) $('button', x).setAttribute('aria-expanded', o ? 'true' : 'false');
    });
    if (window.ScrollTrigger && window.matchMedia(Q_TEL).matches) setTimeout(function () { ScrollTrigger.refresh(); }, 560);
  }
  $$('[data-roll] li').forEach(function (li) {
    var b = $('button', li);
    b.addEventListener('click', function () { setRollOn(li); if (li.classList.contains('has-cap')) setRollOpen(li, !li.classList.contains('is-open')); });
    b.addEventListener('focus', function () { setRollOn(li); });
  });

  
  var gal = $('[data-gal]');
  if (gal) {
    var slides = $$('[data-slide]', gal), gi = 0, galFrom = null;
    var galShow = function (i) { gi = (i + slides.length) % slides.length; slides.forEach(function (s, k) { s.classList.toggle('is-on', k === gi); s.setAttribute('aria-hidden', k === gi ? 'false' : 'true'); }); };
    var galSet = function (open) {
      gal.classList.toggle('is-open', open);
      if (lenis) { open ? lenis.stop() : lenis.start(); }
      document.body.style.overflow = open ? 'hidden' : '';
      if (open) $('[data-gal-close]', gal).focus({ preventScroll: true }); else if (galFrom) galFrom.focus({ preventScroll: true });
    };
    $$('[data-gal-open]').forEach(function (b) {
      b.addEventListener('click', function (e) {
        e.stopPropagation();
        var key = b.getAttribute('data-gal-open'), k = slides.map(function (s) { return s.getAttribute('data-sede'); }).indexOf(key);
        galFrom = b; galShow(k < 0 ? 0 : k); galSet(true);
      });
    });
    $('[data-gal-close]', gal).addEventListener('click', function () { galSet(false); });
    $('[data-gal-prev]', gal).addEventListener('click', function () { galShow(gi - 1); });
    $('[data-gal-next]', gal).addEventListener('click', function () { galShow(gi + 1); });
    document.addEventListener('keydown', function (e) {
      if (!gal.classList.contains('is-open')) return;
      if (e.key === 'Escape') { galSet(false); return; }
      if (e.key === 'ArrowLeft') { galShow(gi - 1); return; }
      if (e.key === 'ArrowRight') { galShow(gi + 1); return; }
      if (e.key === 'Tab') {
        var f = $$('button', gal), first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
    var gx = null, gy = 0;
    var stg = $('[data-gal-stage]', gal);
    stg.addEventListener('pointerdown', function (e) { gx = e.clientX; gy = e.clientY; });
    stg.addEventListener('pointerup', function (e) {
      if (gx === null) return; var dx = e.clientX - gx, dy = e.clientY - gy; gx = null;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) galShow(gi + (dx < 0 ? 1 : -1));
    });
    stg.addEventListener('pointercancel', function () { gx = null; });
    stg.addEventListener('dragstart', function (e) { e.preventDefault(); });
    galShow(0);
    window.addEventListener('pagehide', function () { if (gal.classList.contains('is-open')) galSet(false); });
  }

  
  var COMPACT_Q = window.matchMedia(Q_TEL);
  $$('[data-stack]').forEach(function (st) {
    var x0 = null, y0 = 0, moved = false, lock = null;
    st.addEventListener('pointerdown', function (e) { if (!COMPACT_Q.matches) return; x0 = e.clientX; y0 = e.clientY; moved = false; lock = null; });
    st.addEventListener('pointermove', function (e) {
      if (x0 === null) return;
      var dx = e.clientX - x0, dy = e.clientY - y0;
      if (lock === null && (Math.abs(dx) > 8 || Math.abs(dy) > 8)) lock = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
      if (lock !== 'x' || Math.abs(dx) < 24 || !st._on) return;
      var cards = st._cards, k = cards.indexOf(cards.filter(function (c) { return c.classList.contains('is-on'); })[0]);
      var n2 = Math.max(0, Math.min(cards.length - 1, k + (dx < 0 ? -1 : 1)));
      if (n2 !== k) st._on(cards[n2]);
      x0 = null; moved = true;
    });
    var end = function () { x0 = null; };
    st.addEventListener('pointerup', end); st.addEventListener('pointercancel', end); st.addEventListener('pointerleave', end);
    st.addEventListener('click', function (e) { if (moved) { e.stopPropagation(); e.preventDefault(); moved = false; } }, true);
    st.addEventListener('dragstart', function (e) { e.preventDefault(); });
  });

  
  document.body.classList.add('stile-piatto');

  
  $$('[data-stack]').forEach(function (st) {
    var cards = $$('[data-card]', st);
    var KS = [0.441, 0.212, 0], HS = [1, 0.92, 0.845];
    function labs() {
      var H = st.offsetHeight;
      cards.forEach(function (x) {
        var p = $('.pill', x), sl = +x.getAttribute('data-slot'), ok = sl === 0;
        if (!ok && p) ok = H * (KS[sl - 1] - KS[sl]) >= (COMPACT_Q.matches ? p.offsetLeft : 0.04 * H * HS[sl] / 1.41) + p.offsetWidth + 1;
        x.classList.toggle('lab-ok', ok);
      });
    }
    function on(c) {
      var k = cards.indexOf(c), n = cards.length;
      cards.forEach(function (x, i) {
        var was = x.getAttribute('data-slot'), now = (k - i + n) % n;
        x.classList.toggle('is-on', x === c); x.setAttribute('data-d', Math.abs(i - k));
        if (was !== null && +was !== now) {
          x.removeAttribute('data-jump');
          if (Math.abs(+was - now) > 1) { void x.offsetWidth; x.setAttribute('data-jump', ''); }
        }
        x.setAttribute('data-slot', now);
      });
      labs();
    }
    window.addEventListener('resize', labs); window.addEventListener('load', labs);
    on(cards.filter(function (x) { return x.classList.contains('is-on'); })[0] || cards[cards.length - 1]);
    cards.forEach(function (c) {
      c.addEventListener('click', function () { on(c); });
    });
    st._on = on; st._cards = cards;
  });

  
  (function () {
    var plan = $('.plan'), team = $('.team'); if (!plan || !team) return;
    var fit = function () {
      var tel = window.matchMedia(Q_TEL).matches, pill = $('.pill', plan), pull = 0;
      team.classList.toggle('plan-next', tel);
      if (tel && pill) pull = Math.max(0, Math.round(plan.getBoundingClientRect().bottom - pill.getBoundingClientRect().bottom - 56));
      if (team.style.getPropertyValue('--pull') !== pull + 'px') {
        team.style.setProperty('--pull', pull + 'px');
        if (window.ScrollTrigger && document.readyState === 'complete') ScrollTrigger.refresh();
      }
    };
    fit(); window.addEventListener('load', fit); window.addEventListener('resize', fit);
  })();

  if (!hasG || reduce) { doc.classList.add('no-motion'); return; }

  
  gsap.registerPlugin(ScrollTrigger);
  var E = 'expo.out';
  $$('[data-split]').forEach(function (el) {
    var walk = function (node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (n) {
        if (n.nodeType === 3) {
          var frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(function (w) {
            if (!w) return;
            if (/^\s+$/.test(w)) { frag.appendChild(document.createTextNode(w)); return; }
            var o = document.createElement('span'); o.className = 'w';
            var i = document.createElement('span'); i.textContent = w; o.appendChild(i); frag.appendChild(o);
          });
          node.replaceChild(frag, n);
        } else if (n.nodeType === 1 && n.tagName !== 'BR') walk(n);
      });
    };
    walk(el);
    if (seen(el)) return;
    gsap.from($$('.w > span', el), {
      yPercent: 110, duration: 1.1, ease: E, stagger: 0.018,
      scrollTrigger: { trigger: el, start: 'top 88%', once: true }
    });
  });
  $$('[data-rise]').forEach(function (el) {
    if (seen(el)) return;
    gsap.from(el, { y: 24, opacity: 0, duration: 1.1, ease: E, delay: 0.15, scrollTrigger: { trigger: el, start: 'top 92%', once: true } });
  });
  var mark = $('[data-mark] .clip');
  if (mark) {
    if (!late) gsap.fromTo(mark, { clipPath: 'inset(100% 0% 0% 0%)', yPercent: 18 }, { clipPath: 'inset(0% 0% 0% 0%)', yPercent: 0, duration: 1.6, ease: 'expo.inOut', delay: 0.25 });
    gsap.to('.hero .cols', { yPercent: 14, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  }
  var orbit = $('[data-orbit]');
  if (orbit) {
    var oq = function (s) { return $$(s, orbit); };
    var L = function (el) { return el.getTotalLength ? el.getTotalLength() + 2 : 3000; };
    var draw = function (els) { els.forEach(function (el) { el.removeAttribute('pathLength'); }); return els; };
    var grow = function (els, vars, at, tl) {
      (tl || otl).fromTo(els, { strokeDasharray: function (i, el) { return L(el); }, strokeDashoffset: function (i, el) { return L(el); } },
        Object.assign({ strokeDashoffset: 0, immediateRender: true }, vars), at);
    };
    var svg = $('.orbit__svg', orbit), C = 960, XS = [48, 352, 656, 1264, 1568, 1872], GE = 540;
    var COMPACT = Q_TEL;
    var hProbe = document.createElement('div');
    hProbe.style.cssText = 'position:absolute;left:0;top:0;width:0;height:100svh;visibility:hidden;pointer-events:none';
    orbit.appendChild(hProbe);
    var orbW = function () { return orbit.getBoundingClientRect().width || innerWidth; };
    var geoMobile = function () {
      var W = orbW(), s = W / 1920, Hv = (hProbe.offsetHeight || innerHeight) / s;
      svg.setAttribute('viewBox', '0 0 1920 ' + Hv.toFixed(1));
      svg.style.setProperty('--sw', (1 / s).toFixed(3));
      var gut = Math.max(16, 0.049 * innerWidth) / s, cw = (1920 - 2 * gut) / 4;
      var X = [gut, gut + cw, null, null, 1920 - gut - cw, 1920 - gut];
      var E = Hv * 0.53, rxO = 960 - gut, ry = Math.min(rxO * 0.745, E - 90 / s), T = E - ry, B = E + ry, top = -40 / s;
      GE = E;
      var show = function (el, on) { el.style.display = on ? '' : 'none'; };
      oq('[data-gv]').forEach(function (l, i) { show(l, X[i] !== null); if (X[i] === null) return; l.setAttribute('x1', X[i]); l.setAttribute('x2', X[i]); l.setAttribute('y1', top); l.setAttribute('y2', E); });
      oq('[data-gaxt]').forEach(function (l) { l.setAttribute('y1', top); l.setAttribute('y2', E); });
      oq('[data-geq]').forEach(function (l, i) { l.setAttribute('y1', E); l.setAttribute('y2', E); l.setAttribute('x2', i ? 1920 : 0); });
      oq('[data-gax]').forEach(function (l) { l.setAttribute('y1', E); l.setAttribute('y2', B + 30 / s); });
      oq('[data-gaxu]').forEach(function (l) { l.setAttribute('y1', E); l.setAttribute('y2', T - 30 / s); });
      oq('[data-glo]').forEach(function (p, i) { show(p, X[i] !== null); if (X[i] === null) return; var x = X[i], L = x < C; p.setAttribute('d', 'M' + x + ' ' + E + ' A' + Math.abs(C - x) + ' ' + ry + ' 0 0 ' + (L ? 0 : 1) + ' ' + C + ' ' + B); });
      oq('[data-gup]').forEach(function (p, i) { show(p, X[i] !== null); if (X[i] === null) return; var x = X[i], L = x < C; p.setAttribute('d', 'M' + x + ' ' + E + ' A' + Math.abs(C - x) + ' ' + ry + ' 0 0 ' + (L ? 1 : 0) + ' ' + C + ' ' + T); });
      oq('[data-gdg]').forEach(function (l, i) { l.setAttribute('x2', i % 2 ? 1920 : 0); l.setAttribute('y1', E); l.setAttribute('y2', i < 2 ? T - (ry * .35) : B + ry * .35); });
    };
    var geo = function () {
      if (window.matchMedia(COMPACT).matches) { geoMobile(); return; }
      svg.setAttribute('viewBox', '0 0 1920 1080'); GE = 540;
      oq('[data-gv], [data-glo], [data-gup]').forEach(function (el) { el.style.display = ''; });
      oq('[data-geq]').forEach(function (l, i) { l.setAttribute('x2', i ? 1872 : 48); });
      oq('[data-gdg]').forEach(function (l, i) { l.setAttribute('x2', [75, 1845, 75, 1845][i]); });
      var s = orbW() / 1920 || 1;
      svg.style.setProperty('--sw', (1 / s).toFixed(3));
      var half = innerHeight / 2 / s;
      var E = 540, ry = Math.min(460, half - 90 / s), T = E - ry, B = E + ry, top = E - half - 40 / s;
      oq('[data-gv]').forEach(function (l, i) { l.setAttribute('x1', XS[i]); l.setAttribute('x2', XS[i]); l.setAttribute('y1', top); l.setAttribute('y2', E); });
      oq('[data-gaxt]').forEach(function (l) { l.setAttribute('y1', top); l.setAttribute('y2', E); });
      oq('[data-geq]').forEach(function (l) { l.setAttribute('y1', E); l.setAttribute('y2', E); });
      oq('[data-gax]').forEach(function (l) { l.setAttribute('y1', E); l.setAttribute('y2', B + 40); });
      oq('[data-gaxu]').forEach(function (l) { l.setAttribute('y1', E); l.setAttribute('y2', T - 40); });
      oq('[data-glo]').forEach(function (p, i) { var x = XS[i], L = x < C; p.setAttribute('d', 'M' + x + ' ' + E + ' A' + Math.abs(C - x) + ' ' + ry + ' 0 0 ' + (L ? 0 : 1) + ' ' + C + ' ' + B); });
      oq('[data-gup]').forEach(function (p, i) { var x = XS[i], L = x < C; p.setAttribute('d', 'M' + x + ' ' + E + ' A' + Math.abs(C - x) + ' ' + ry + ' 0 0 ' + (L ? 1 : 0) + ' ' + C + ' ' + T); });
      oq('[data-gdg]').forEach(function (l, i) { l.setAttribute('y1', E); l.setAttribute('y2', i < 2 ? T : B); });
    };
    var pinEl = $('[data-orbit-pin]', orbit);
    geo();
    var gv = draw(oq('[data-gv], [data-gaxt]')), eqs = draw(oq('[data-geq]')), axd = draw(oq('[data-gax]')), axu = draw(oq('[data-gaxu]')),
      lo = draw(oq('[data-glo]')), up = draw(oq('[data-gup]')), dg = draw(oq('[data-gdg]'));
    var logoW = $('[data-logo]', orbit), tags = $$('.orbit__tag', orbit);
    gsap.set(gv, { opacity: 0 });
    var fall = document.createElement('div');
    fall.className = 'fall-lines'; fall.setAttribute('aria-hidden', 'true');
    fall.innerHTML = '<div class="gridlines">' + '<span></span>'.repeat(6) + '</div>';
    document.body.appendChild(fall);
    var otl = gsap.timeline({ defaults: { ease: 'none' },
      scrollTrigger: { trigger: pinEl, start: 'top top', end: '+=240%', pin: true, scrub: 0.5, invalidateOnRefresh: true, onRefreshInit: geo } });
    var etl = gsap.timeline({ defaults: { ease: 'none' },
      scrollTrigger: { trigger: pinEl, start: 'top 85%', end: 'top top', scrub: 0.5, invalidateOnRefresh: true } });
    etl.fromTo(logoW, { opacity: 0, y: 80, scale: 0.85 }, { opacity: 1, y: 0, scale: 1, duration: 1 }, 0);
    grow(eqs.concat(axd), { duration: 0.8 }, 0.2, etl);
    otl.to({}, { duration: 0.1 }, 0)
      .set({}, {}, 2.5)
      .fromTo(tags, { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.7, stagger: 0.2 }, 0.4);
    grow(lo, { duration: 1 }, 0);
    grow(up.concat(axu, dg), { duration: 1 }, 1);
    var fallUpd = function () {
      var st = otl.scrollTrigger; if (!st) return;
      var y = window.scrollY, d = st.end - st.start;
      var r = svg.getBoundingClientRect(), eqY = r.top + GE * r.width / 1920;
      var h = Math.max(0, Math.min(innerHeight, eqY));
      var hb = heroEl ? Math.max(0, Math.min(innerHeight, heroEl.getBoundingClientRect().bottom)) : 0;
      var o = 1 - Math.max(0, Math.min(1, (y - (st.start + d * 1.2 / 2.5)) / (d / 2.5)));
      fall.style.clipPath = 'inset(' + Math.min(hb, h) + 'px 0 ' + Math.max(0, innerHeight - h) + 'px 0)';
      fall.style.opacity = y > st.end ? 0 : o;
    };
    var heroEl = $('.hero');
    ScrollTrigger.create({ start: 0, end: 'max', onUpdate: fallUpd, onRefresh: fallUpd }); fallUpd();
    requestAnimationFrame(fallUpd); window.addEventListener('load', fallUpd); window.addEventListener('resize', fallUpd);
    var logo = $('img', logoW);
    if (!coarse) {
      var rx = gsap.quickTo(logo, 'rotateY', { duration: 1.2, ease: 'power3' });
      var ry = gsap.quickTo(logo, 'rotateX', { duration: 1.2, ease: 'power3' });
      orbit.addEventListener('mousemove', function (e) {
        var r = orbit.getBoundingClientRect();
        rx(((e.clientX - r.left) / r.width - 0.5) * 24); ry(-((e.clientY - r.top) / r.height - 0.5) * 14);
      });
      orbit.addEventListener('mouseleave', function () { rx(0); ry(0); });
    }
  }
  $$('[data-band]').forEach(function (b) {
    var img = $('img', b);
    gsap.fromTo(img, { yPercent: -9 }, { yPercent: 9, ease: 'none', scrollTrigger: { trigger: b, start: 'top bottom', end: 'bottom top', scrub: true } });
    if (!seen(b)) gsap.from(b, { clipPath: 'inset(0% 0% 100% 0%)', duration: 1.5, ease: 'expo.inOut', scrollTrigger: { trigger: b, start: 'top 92%', once: true } });
    if (!coarse) {
      var sx = gsap.quickTo(img, 'x', { duration: 1, ease: 'power3' }), zx = gsap.quickTo(img, 'scaleX', { duration: 1, ease: 'power3' }), zy = gsap.quickTo(img, 'scaleY', { duration: 1, ease: 'power3' });
      b.addEventListener('mousemove', function (e) { var r = b.getBoundingClientRect(); sx(((e.clientX - r.left) / r.width - 0.5) * -40); zx(1.07); zy(1.07); });
      b.addEventListener('mouseleave', function () { sx(0); zx(1); zy(1); });
    }
  });
  $$('[data-speed]').forEach(function (f) {
    var sp = parseFloat(f.getAttribute('data-speed')) || 1;
    gsap.fromTo(f, { y: 120 * sp }, { y: -160 * sp, ease: 'none', scrollTrigger: { trigger: f.parentNode, start: 'top bottom', end: 'bottom top', scrub: true } });
    gsap.from($('img', f), { scale: 1.35, duration: 1.8, ease: E, scrollTrigger: { trigger: f, start: 'top 95%', once: true } });
  });
  $$('[data-par-img] img').forEach(function (img) {
    gsap.fromTo(img, { yPercent: -8 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: img.parentNode, start: 'top bottom', end: 'bottom top', scrub: true } });
  });
  $$('[data-casc]').forEach(function (sec) {
    var pinEl = $('[data-casc-pin]', sec), stage = $('.casc__stage', sec), phs = $$('[data-ph]', sec);
    var flat = document.body.classList.contains('stile-piatto'), tilt = flat ? 0 : 1;
    var cx = function (f) { return (parseFloat(f.style.getPropertyValue('--x')) || 0) + (parseFloat(f.style.getPropertyValue('--w')) || 0) / 2; };
    gsap.matchMedia().add(Q_DESK, function () {
      var lead = $('[data-lead-ph]', sec);
      var tl = gsap.timeline({ scrollTrigger: { trigger: pinEl, start: 'top top', end: lead ? '+=280%' : '+=230%', pin: true, scrub: lead ? 1.6 : 0.9, refreshPriority: 2, invalidateOnRefresh: true } });
      tl.set({}, {}, 1);
      var txt = $('[data-casc-text]', sec);
      var tyNow = function () { return parseFloat(getComputedStyle(txt).getPropertyValue('--ty')) || 0; };
      if (txt) tl.fromTo(txt, { '--ty': '0px' }, { '--ty': function () { return -Math.max(0, stage.offsetTop + txt.offsetTop - tyNow() + txt.offsetHeight + 28 - pinEl.clientHeight) + 'px'; }, ease: 'none', duration: lead ? 0.3 : 0.2, immediateRender: false }, 0);
      var after = false; // dal 14/10 la schermata testo dell'About ha la sua foto che scorre: la cascata parte come nelle aree
      phs.forEach(function (f, i) {
        var side = cx(f) < 960 ? 1 : -1, t0 = after ? i * 0.13 : 0.2 + i * 0.13, d = 0.4;
        if (lead) { t0 = [0.36, 0.14, 0.46][i] || 0.4; d = 0.48; }
        if (after && i === 0) {
          gsap.fromTo(f, { y: function () { return innerHeight * 0.9; }, rotationX: 24 * tilt, rotationY: 16 * side * tilt, scale: flat ? 1 : 0.94 },
            { y: 0, rotationX: 6 * tilt, rotationY: 6 * side * tilt, scale: 1, ease: 'power2.out', immediateRender: true,
              scrollTrigger: { trigger: pinEl, start: 'top 85%', end: 'top top', scrub: 0.9, invalidateOnRefresh: true } });
          tl.to(f, { rotationX: 6 * tilt, rotationY: 12 * side * tilt, rotation: 3 * side * tilt, ease: 'none', duration: 1 }, 0);
          return;
        }
        tl.fromTo(f, { y: function () { return pinEl.clientHeight - (stage.offsetTop + f.offsetTop) + 60; }, rotationX: 24 * tilt, rotationY: 16 * side * tilt, scale: flat ? 1 : 0.94 },
          { y: 0, rotationX: 6 * tilt, rotationY: 6 * side * tilt, scale: 1, ease: lead ? 'sine.out' : 'power3.out', duration: d, immediateRender: true }, t0)
          .to(f, { rotationX: 6 * tilt, rotationY: 12 * side * tilt, rotation: 3 * side * tilt, ease: 'none', duration: 1 - t0 - d }, t0 + d);
      });
      if (lead) {
        gsap.from(lead, { opacity: 0, duration: 2, ease: 'power2.out', scrollTrigger: { trigger: sec, start: 'top 70%', once: true } });
        tl.to(lead, { y: function () { return -(stage.offsetTop + lead.offsetTop + lead.offsetHeight + 80); }, ease: 'sine.inOut', duration: 0.32 }, 0.03);
      }
      phs.forEach(function (f) {
        var sp = parseFloat(f.getAttribute('data-casc-speed')) || 1;
        gsap.to(f, { yPercent: -12 * sp, ease: 'none', scrollTrigger: { trigger: sec, start: 'bottom bottom', end: 'bottom top', scrub: true } });
      });
      if (coarse || flat) return;
      var EASE_P = 'cubic-bezier(.22,1,.36,1)';
      var qs = phs.map(function (f, i) {
        var g = $('.casc__glass', f), side = cx(f) < 960 ? 1 : -1;
        var o = { duration: 0.9, ease: EASE_P };
        return { f: f, g: g, side: side, k: 0.7 + i * 0.25, hover: false,
          rx: gsap.quickTo(g, 'rotationX', o), ry: gsap.quickTo(g, 'rotationY', o), rz: gsap.quickTo(g, 'rotation', o), z: gsap.quickTo(g, 'z', o) };
      });
      var mx = 0, my = 0;
      var apply = function () {
        qs.forEach(function (q) {
          if (q.hover) {
            q.rx(-6); q.ry(-12 * q.side + 3 * q.side); q.rz(-3 * q.side); q.z(40);
          } else { q.rx(-my * 9 * q.k); q.ry(mx * 12 * q.k); q.rz(0); q.z(0); }
        });
      };
      var move = function (e) {
        var r = pinEl.getBoundingClientRect(); mx = (e.clientX - r.left) / r.width - 0.5; my = (e.clientY - r.top) / r.height - 0.5;
        qs.forEach(function (q) { q.g.style.setProperty('--sheen', (50 - mx * 70).toFixed(1) + '%'); });
        apply();
      };
      var leave = function () { mx = 0; my = 0; qs.forEach(function (q) { q.hover = false; q.f.classList.remove('is-hover'); q.g.style.removeProperty('--sheen'); }); apply(); };
      var ons = qs.map(function (q) {
        var en = function () { q.hover = true; q.f.classList.add('is-hover'); apply(); };
        var ex = function () { q.hover = false; q.f.classList.remove('is-hover'); apply(); };
        q.f.addEventListener('mouseenter', en); q.f.addEventListener('mouseleave', ex);
        return function () { q.f.removeEventListener('mouseenter', en); q.f.removeEventListener('mouseleave', ex); };
      });
      pinEl.addEventListener('mousemove', move); pinEl.addEventListener('mouseleave', leave);
      return function () { pinEl.removeEventListener('mousemove', move); pinEl.removeEventListener('mouseleave', leave); ons.forEach(function (f) { f(); }); };
    });
    gsap.matchMedia().add(Q_TEL, function () {
      phs.forEach(function (f) {
        gsap.from(f, { y: 36, opacity: 0, duration: 1, ease: 'power2.out', scrollTrigger: { trigger: f, start: 'top 92%', once: true } });
      });
    });
  });
  $$('[data-tb]').forEach(function (sec) {
    var ph = $('[data-tb-ph]', sec), pinEl = $('.casc__pin', sec);
    if (!ph) return;
    gsap.matchMedia().add(Q_DESK, function () {
      gsap.fromTo(ph, { y: function () { return innerHeight * 1.05; } }, { y: function () { return -innerHeight * 0.12; }, ease: 'none', immediateRender: true,
        scrollTrigger: { trigger: pinEl, start: 'top top', end: '+=110%', pin: true, scrub: 0.8, invalidateOnRefresh: true } });
    });
  });
  var fog = $('[data-fog]');
  if (fog) {
    gsap.to($('img', fog), { scale: 1.08, ease: 'none', scrollTrigger: { trigger: fog.parentNode, start: 'top top', end: 'bottom top', scrub: true } });
  }
  $$('[data-stack]').forEach(function (st) {
    var sec = st.closest('[data-stacksec]') || st.parentNode;
    gsap.matchMedia().add(Q_DESK, function () {
      gsap.from(st._cards, { x: function (i) { return -(40 + i * 14); }, opacity: 0, ease: "power2.out", stagger: { each: 0.22, from: 'end' },
        scrollTrigger: { trigger: st, start: 'top 95%', end: 'top 30%', scrub: 0.7 } });
    });
    var pick = function (p) { var n = st._cards.length; st._on(st._cards[n - 1 - Math.min(n - 1, Math.floor(p * n * 0.999))]); };
    gsap.matchMedia().add(Q_DESK, function () {
      ScrollTrigger.create({ trigger: sec, start: 'top top', end: '+=140%', pin: true, onUpdate: function (s) { pick(s.progress); } });
    });
    gsap.matchMedia().add(Q_TEL, function () {
      gsap.from(st._cards, { x: -24, opacity: 0, duration: 1.1, ease: 'power2.out', stagger: { each: 0.15, from: 'end' },
        scrollTrigger: { trigger: st, start: 'top 85%', once: true } });
    });
  });
  var ROLL_A = [1, 0.75, 0.37, 0.17, 0.1, 0.07];
  var rollAlpha = function (d) { d = Math.min(5, Math.abs(d)); var i = Math.floor(d); return i >= 5 ? ROLL_A[5] : ROLL_A[i] + (ROLL_A[i + 1] - ROLL_A[i]) * (d - i); };
  $$('[data-rollsec]').forEach(function (sec) {
    var pinEl = $('[data-roll-pin]', sec), ul = $('[data-roll]', sec), lis = $$('li', ul), n = lis.length, rest = 0;
    if (!pinEl || !n) return;
    gsap.matchMedia().add(Q_DESK, function () {
      var cur = -1, pitch = 0;
      var measure = function () { pitch = Math.min.apply(null, lis.map(function (li) { return li.offsetHeight; })); };
      var draw = function (pos) {
        gsap.set(ul, { y: (rest - pos) * pitch });
        lis.forEach(function (li, i) { li.style.setProperty('--a', rollAlpha(i - pos).toFixed(3)); });
        var k = Math.round(pos);
        if (k !== cur) {
          cur = k; lis.forEach(function (li, i) { li.classList.toggle('is-on', i === k); li.setAttribute('data-d', Math.abs(i - k)); });
          lis.forEach(function (li, i) { if (i !== k && li.classList.contains('is-open')) setRollOpen(li, false); });
        }
      };
      var detent = function (p, k) {
        var x = p * k, i = Math.floor(x), f = x - i;
        if (i >= k) return k;
        return i + (f < 0.5 ? 4 * f * f * f : 1 - Math.pow(-2 * f + 2, 3) / 2);
      };
      var pinST = ScrollTrigger.create({ trigger: pinEl, start: 'top top', end: '+=' + (n - 1 - rest) * 45 + '%', pin: true, refreshPriority: 1,
        onRefresh: function () { measure(); upd(); }, onUpdate: function () { upd(); } });
      var inST = ScrollTrigger.create({ trigger: pinEl, start: 'top bottom', end: 'top top', refreshPriority: 1, onUpdate: function () { upd(); } });
      function upd() { draw(detent(inST ? inST.progress : 0, rest) + detent(pinST ? pinST.progress : 0, n - 1 - rest)); }
      measure(); upd();
      return function () { gsap.set(ul, { clearProps: 'transform' }); lis.forEach(function (li) { li.style.removeProperty('--a'); }); };
    });
    gsap.matchMedia().add(Q_TEL, function () {
      lis.forEach(function (li) {
        ScrollTrigger.create({ trigger: li, start: 'top 58%', end: 'bottom 42%', onToggle: function (s) { if (s.isActive && !$('li.is-open', ul)) setRollOn(li); } });
      });
    });
  });
  var planSec = $('[data-plan]');
  if (planSec) {
    var wheel = $('[data-wheel]', planSec), steps = $$('[data-step]', planSec), curStep = 0;
    var marks = $('[data-marks]', planSec), sel = $('[data-sel]', planSec), disc = $('[data-disc]', planSec);
    var trace = $('[data-trace]', planSec), tip = $('[data-tip]', planSec), orbit = $('[data-mk-orbit]', planSec);
    var rings = $$('[data-mk-ring]', planSec), labs = $$('[data-mk-lab]', planSec);
    var SP_R = 25.32, SP_OFF = [0, -115.7 * Math.PI / 180, -236.7 * Math.PI / 180], spStart = 186.9 * Math.PI / 180, spQ = 0;
    var spAt = function (off) { return [50 + SP_R * Math.cos(spStart + off), 50 + SP_R * Math.sin(spStart + off)]; };
    var layoutMarks = function () {
      SP_OFF.forEach(function (off, i) {
        var c = spAt(off);
        if (rings[i]) { rings[i].setAttribute('cx', c[0].toFixed(2)); rings[i].setAttribute('cy', c[1].toFixed(2)); }
        if (labs[i]) labs[i].setAttribute('transform', 'translate(' + (c[0] + 4.3).toFixed(2) + ' ' + c[1].toFixed(2) + ') scale(.1)');
      });
    };
    var drawSel = function (q) {
      if (!trace || !tip) return;
      spQ = q;
      var n = Math.max(1, Math.round(q * 96)), pts = '', c = spAt(0);
      for (var k = 0; k <= n; k++) {
        c = spAt(SP_OFF[2] * q * k / n);
        pts += c[0].toFixed(2) + ',' + c[1].toFixed(2) + ' ';
      }
      trace.setAttribute('points', pts);
      tip.setAttribute('cx', c[0].toFixed(2)); tip.setAttribute('cy', c[1].toFixed(2));
    };
    var selAt = function (p) {
      var ss = function (a, b) { var v = Math.max(0, Math.min(1, (p - a) / (b - a))); return v * v * (3 - 2 * v); };
      var q2 = SP_OFF[1] / SP_OFF[2];
      if (COMPACT_Q.matches) return q2 * ss(0, 0.34) + (1 - q2) * ss(0.36, 0.68);
      return q2 * ss(0.2333, 0.4333) + (1 - q2) * ss(0.5667, 0.7667);
    };
    var placeSel = function () {
      if (!sel || !disc || !marks) return;
      if (getComputedStyle(sel).display === 'none') { spStart = 186.9 * Math.PI / 180; layoutMarks(); drawSel(spQ); return; }
      var st = steps[0], h = $('h2', st), p = $('p', st);
      var S = planSec.getBoundingClientRect(), D = disc.getBoundingClientRect(), Hr = h.getBoundingClientRect(), Pr = p.getBoundingClientRect();
      var sc = gsap.getProperty(disc, 'scale') || 1, w = D.width / sc;
      var cx = D.left + D.width / 2 - S.left, cy = D.top + D.height / 2 - S.top, R = w / 2, r = w * SP_R / 100;
      var y = (Hr.bottom + Pr.top) / 2 - S.top, dy = Math.max(-0.8 * r, Math.min(0.8 * r, y - cy)); y = cy + dy;
      var dx = Math.sqrt(r * r - dy * dy), x0 = Hr.left - S.left, x1 = cx - dx;
      sel.style.left = x0 + 'px'; sel.style.top = y + 'px'; sel.style.width = Math.max(0, x1 - x0) + 'px';
      sel.style.setProperty('--edge', Math.max(0, cx - Math.sqrt(Math.max(0, R * R - dy * dy)) - x0) + 'px');
      spStart = Math.atan2(dy, -dx); if (spStart < 0) spStart += 2 * Math.PI;
      layoutMarks(); drawSel(spQ);
    };
    var setStep = function (i) {
      if (i === curStep) return; curStep = i;
      steps.forEach(function (s, k) { s.classList.toggle('is-on', k === i); });
      gsap.to(wheel, { rotation: -120 * i, duration: 1.4, ease: 'power3.inOut', overwrite: true });
      if (orbit) gsap.to(orbit, { rotation: -120 * i, svgOrigin: '50 50', duration: 1.4, ease: 'power3.inOut', overwrite: true });
    };
    if (sel) {
      ScrollTrigger.create({ trigger: planSec, start: function () { return COMPACT_Q.matches ? 'top 92%' : 'top 55%'; }, onEnter: function () { placeSel(); sel.classList.add('is-on'); planSec.classList.add('is-sel'); },
        onLeaveBack: function () { sel.classList.remove('is-on'); planSec.classList.remove('is-sel'); },
        onRefresh: placeSel });
      placeSel();
    }
    gsap.matchMedia().add('(min-height: 501px), (min-width: 901px) and (pointer: fine), (min-width: 901px) and (pointer: none)', function () {
      ScrollTrigger.create({ trigger: planSec, start: 'top top', end: '+=160%', pin: true,
        onUpdate: function (s) { setStep(Math.min(2, Math.floor(s.progress * 3 * 0.999))); } });
    });
    gsap.from('[data-disc]', { scale: COMPACT_Q.matches ? 0.94 : 0.85, opacity: 0, duration: COMPACT_Q.matches ? 0.5 : 1.6, ease: E, scrollTrigger: { trigger: planSec, start: COMPACT_Q.matches ? 'top 95%' : 'top 75%', once: true } });
  }
  var sediW = $('[data-sedi]');
  if (sediW && lenis) {
    gsap.matchMedia().add(Q_DESK, function () {
      var t = 0, snapping = false;
      var go = function () {
        clearTimeout(t);
        if (snapping) return;
        t = setTimeout(function () {
          var y = window.scrollY, H = window.innerHeight;
          var tops = $$('[data-sede]', sediW).map(function (s) { return Math.round(s.getBoundingClientRect().top + y); });
          if (y < tops[0] - H * 0.35 || y > tops[tops.length - 1] + H * 0.35) return;
          var best = tops.reduce(function (a, b) { return Math.abs(b - y) < Math.abs(a - y) ? b : a; });
          if (Math.abs(best - y) < 3) return;
          snapping = true;
          lenis.scrollTo(best, { duration: 0.9, onComplete: function () { snapping = false; } });
          setTimeout(function () { snapping = false; }, 1200);
        }, 160);
      };
      var off = lenis.on('scroll', go);
      return function () { clearTimeout(t); if (typeof off === 'function') off(); };
    });
  }
  $$('[data-zoomin]').forEach(function (m) {
    gsap.from(m, { clipPath: 'inset(12% 12% 12% 12%)', duration: 1.6, ease: 'expo.inOut', scrollTrigger: { trigger: m, start: 'top 88%', once: true } });
  });
  var fl = $('[data-foot-links]');
  if (fl) {
    gsap.from($$('a', fl), { yPercent: 105, duration: 1.1, ease: E, stagger: 0.08, scrollTrigger: { trigger: fl, start: 'top 90%', once: true } });
    gsap.from($$('.foot__info > div, .foot__base'), { y: 20, opacity: 0, duration: 1, ease: E, stagger: 0.06, delay: 0.3, scrollTrigger: { trigger: fl, start: 'top 90%', once: true } });
  }

  window.addEventListener('load', function () { ScrollTrigger.refresh(); });
  var lastW = window.innerWidth, rotT = 0, rotT2 = 0;
  window.addEventListener('resize', function () {
    if (window.innerWidth === lastW) return; // la barra di Safari cambia solo l'altezza: niente ricalcolo
    lastW = window.innerWidth;
    clearTimeout(rotT); clearTimeout(rotT2);
    rotT = setTimeout(function () { ScrollTrigger.refresh(); }, 300);
    rotT2 = setTimeout(function () { ScrollTrigger.refresh(); }, 900);
  });
  setTimeout(function () {
    $$('[data-rise], .w > span, .foot__links a, .foot__info > div, .foot__base').forEach(function (el) {
      var r = el.getBoundingClientRect();
      if (r.top < innerHeight && r.bottom > 0 && getComputedStyle(el).opacity === '0') gsap.set(el, { clearProps: 'all' });
    });
  }, 4000);
})();


(function () {
  'use strict';
  document.documentElement.classList.remove('js-wait');
  Array.prototype.slice.call(document.querySelectorAll('.hero__text br')).forEach(function (br) {
    var p = br.previousSibling;
    if (!(p && p.nodeType === 3 && /\s$/.test(p.textContent))) br.parentNode.insertBefore(document.createTextNode(' '), br);
  });
  if (!(window.gsap && window.ScrollTrigger) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var heroCols = document.querySelector('.hero .cols');
  if (heroCols) {
    gsap.matchMedia().add('(max-width: 900px), (max-aspect-ratio: 4/5), (max-height: 500px) and (pointer: coarse)', function () {
      gsap.to(heroCols, { opacity: 0, ease: 'none', scrollTrigger: { trigger: '.hero', start: '12% top', end: '30% top', scrub: true } });
    });
  }
})();
