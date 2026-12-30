// MM PC Servis - page behaviour: header, menu, pointer light, button ripples, scroll reveals, gallery, email buttons and the contact form
// (the hero's 3D bench is stage.js, a separate module)
// still = no animations: the device asks for less motion, or the visitor stopped them in the accessibility panel; zoomK = its larger text
var calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches, still, zoomK;
function readA11y() {
  still = calm || document.documentElement.classList.contains('a11y-still');
  zoomK = parseFloat(getComputedStyle(document.body).zoom) || 1;
}
readA11y(); window.addEventListener('a11y', readA11y);
var finePointer = window.matchMedia && window.matchMedia('(pointer: fine)').matches;

// header: see-through over the hero, solid once the page has moved; the hero text drifts up as it leaves
(function () {
  var head = document.querySelector('header.top'), hero = document.querySelector('.bench');
  if (!head) return;
  var ticking = false;
  function update() {
    ticking = false;
    var y = window.scrollY || window.pageYOffset;
    head.classList.toggle('clear', !!hero && y < 8);
    if (hero) hero.style.setProperty('--p', Math.min(1, Math.max(0, y / (hero.offsetHeight || 1))).toFixed(4));
  }
  window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  update();
})();

// tablet and phone menu: the button opens the section links under the header
(function () {
  var head = document.querySelector('header.top'), btn = head && head.querySelector('.menu');
  if (!btn) return;
  function set(open) { head.classList.toggle('open', open); btn.setAttribute('aria-expanded', open ? 'true' : 'false'); }
  btn.addEventListener('click', function () { set(!head.classList.contains('open')); });
  head.querySelector('.links').addEventListener('click', function (e) { if (e.target.closest('a')) set(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && head.classList.contains('open')) { set(false); btn.focus(); } });
  window.addEventListener('resize', function () { if (!btn.offsetWidth) set(false); }); // wide enough for the links: the button is hidden
})();

// pointer light: panels light up in blue where the pointer is, and a soft glow follows it across the page
(function () {
  if (!finePointer) return;
  var lit = '.diag li, .svc li, .reasons li, .gallery figure, .way, .cform, .faq details, .route li, .mock, .card, .plan, .shot, .ok-list li, .steps li';
  document.addEventListener('pointermove', function (e) {
    var el = e.target.closest && e.target.closest(lit);
    if (!el) return;
    var r = el.getBoundingClientRect();
    el.style.setProperty('--mx', ((e.clientX - r.left) / zoomK).toFixed(0) + 'px');
    el.style.setProperty('--my', ((e.clientY - r.top) / zoomK).toFixed(0) + 'px');
  }, { passive: true });
  if (still) return;
  var glow = document.createElement('div'); glow.className = 'cursor-glow'; glow.setAttribute('aria-hidden', 'true');
  document.body.appendChild(glow);
  var x = -999, y = -999, tx = x, ty = y, moving = false;
  function step() {
    x += (tx - x) * .14; y += (ty - y) * .14;
    glow.style.transform = 'translate(' + (x / zoomK).toFixed(1) + 'px,' + (y / zoomK).toFixed(1) + 'px)';
    if (Math.abs(tx - x) + Math.abs(ty - y) > .5) requestAnimationFrame(step); else moving = false;
  }
  document.addEventListener('pointermove', function (e) {
    if (still) { glow.classList.remove('on'); x = -999; return; }
    tx = e.clientX; ty = e.clientY;
    if (x < -900) { x = tx; y = ty; glow.classList.add('on'); }
    if (!moving) { moving = true; requestAnimationFrame(step); }
  }, { passive: true });
  document.documentElement.addEventListener('pointerleave', function () { glow.classList.remove('on'); x = -999; });
})();

// buttons answer a press with a blue ring from the point you pressed
(function () {
  if (still) return;
  document.addEventListener('pointerdown', function (e) {
    var b = e.target.closest && e.target.closest('.btn, .fab, .way');
    if (!b || still) return;
    var r = b.getBoundingClientRect(), s = document.createElement('span');
    s.className = 'ripple'; s.setAttribute('aria-hidden', 'true');
    s.style.left = (e.clientX - r.left) / zoomK + 'px'; s.style.top = (e.clientY - r.top) / zoomK + 'px';
    b.appendChild(s);
    setTimeout(function () { s.remove(); }, 800);
  });
})();

// sparkle trail: little neon stars fall off the pointer and fade (blue over things you can press);
// a press throws a small burst. Mouse and pen only, off with reduced motion; it sleeps when nothing sparkles.
(function () {
  if (!finePointer || still) return;
  var cv = document.createElement('canvas'), ctx = cv.getContext && cv.getContext('2d');
  if (!ctx) return;
  cv.className = 'sparks'; cv.setAttribute('aria-hidden', 'true'); document.body.appendChild(cv);
  var dpr = 1, parts = [], running = false, last = 0, lx = null, ly = null, MAX = 80, skip = 0;
  // one pre-drawn sprite per colour: a soft glow with a white four-point star in it
  function sprite(rgb) {
    var s = document.createElement('canvas'); s.width = s.height = 64;
    var x = s.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32), c = rgb.join(',');
    g.addColorStop(0, 'rgba(' + c + ',1)'); g.addColorStop(.34, 'rgba(' + c + ',.6)'); g.addColorStop(1, 'rgba(' + c + ',0)');
    x.fillStyle = g; x.fillRect(0, 0, 64, 64);
    x.fillStyle = '#fff'; x.beginPath(); x.moveTo(32, 8);
    x.quadraticCurveTo(34, 30, 56, 32); x.quadraticCurveTo(34, 34, 32, 56); x.quadraticCurveTo(30, 34, 8, 32); x.quadraticCurveTo(30, 30, 32, 8); x.fill();
    return s;
  }
  var neon = [sprite([255, 63, 209]), sprite([176, 75, 255]), sprite([255, 63, 209]), sprite([139, 77, 255])];
  var cool = [sprite([69, 180, 255]), sprite([120, 160, 255]), sprite([69, 180, 255]), sprite([200, 225, 255])];
  function size() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    cv.width = Math.round(innerWidth * dpr); cv.height = Math.round(innerHeight * dpr);
  }
  function add(x, y, vx, vy, set, big) {
    if (parts.length >= MAX) parts.shift();
    parts.push({ x: x, y: y, vx: vx, vy: vy, t: 0, life: .65 + Math.random() * .6, s: (big ? 16 : 10) + Math.random() * (big ? 18 : 14),
      r: Math.random() * 6.3, spin: (Math.random() - .5) * 6, img: set[(Math.random() * set.length) | 0], tw: 8 + Math.random() * 14 });
    if (!running) { running = true; last = performance.now(); requestAnimationFrame(frame); }
  }
  function frame(now) {
    var dt = Math.min(.05, (now - last) / 1000); last = now;
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height);
    ctx.globalCompositeOperation = 'lighter';
    for (var i = parts.length - 1; i >= 0; i--) {
      var p = parts[i]; p.t += dt;
      if (p.t >= p.life) { parts.splice(i, 1); continue; }
      p.vx *= .94; p.vy = p.vy * .94 + 28 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.r += p.spin * dt;
      var k = 1 - p.t / p.life, s = p.s * (.35 + .65 * k) * (.8 + .2 * Math.sin(p.t * p.tw)) * dpr;
      ctx.globalAlpha = k * k;
      ctx.setTransform(Math.cos(p.r), Math.sin(p.r), -Math.sin(p.r), Math.cos(p.r), p.x * dpr, p.y * dpr);
      ctx.drawImage(p.img, -s / 2, -s / 2, s, s);
    }
    if (parts.length) requestAnimationFrame(frame);
    else { running = false; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height); }
  }
  var pressable = 'a, button, summary, .btn, .stage canvas.hot';
  document.addEventListener('pointermove', function (e) {
    if (e.pointerType === 'touch' || still) return;
    var x = e.clientX, y = e.clientY;
    if (lx === null) { lx = x; ly = y; return; }
    var dx = x - lx, dy = y - ly, d = Math.sqrt(dx * dx + dy * dy);
    if (d < 6) return;
    var set = e.target.closest && e.target.closest(pressable) ? cool : neon, n = Math.min(5, Math.floor(d / 10) + 1);
    for (var i = 0; i < n; i++) {
      if (skip++ % 2) continue; // the owner asked for half as many
      var f = (i + Math.random()) / n;
      add(lx + dx * f + (Math.random() - .5) * 6, ly + dy * f + (Math.random() - .5) * 6, (Math.random() - .5) * 50 - dx * .4, (Math.random() - .5) * 50 - dy * .4, set, false);
    }
    lx = x; ly = y;
  }, { passive: true });
  document.addEventListener('pointerdown', function (e) {
    if (e.pointerType === 'touch' || still) return;
    var set = e.target.closest && e.target.closest(pressable) ? cool : neon;
    for (var i = 0; i < 9; i++) {
      var a = i / 9 * 6.283 + Math.random() * .4, v = 90 + Math.random() * 150;
      add(e.clientX, e.clientY, Math.cos(a) * v, Math.sin(a) * v - 30, set, true);
    }
  });
  document.documentElement.addEventListener('pointerleave', function () { lx = null; });
  window.addEventListener('resize', size);
  size();
})();

// scroll reveals: headings settle in, panels rise in turn, the route lights stop by stop
(function () {
  if (still || !('IntersectionObserver' in window)) return;
  var groups = [
    ['main h2', 0], ['.reasons li', .1], ['.diag li', .07], ['.svc li', .07], ['.gallery figure', .06],
    ['.route', 0], ['.feat', 0], ['.mock', 0], ['.radar', 0], ['.faq', 0], ['.ways li', .08], ['.cform', .1],
    ['main .sub', 0], ['.places', 0], ['.card', .06], ['.steps li', .1], ['.plan', .1], ['.ok-list li', .08], ['.shot', 0], ['.month', .06]
  ];
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -10% 0px' });
  groups.forEach(function (g) {
    [].slice.call(document.querySelectorAll(g[0])).forEach(function (el, i) {
      if (el.closest('.bench') || el.closest('.month') && el !== el.closest('.month') || el.classList.contains('rv')) return;
      var r = el.getBoundingClientRect();
      if (r.top < window.innerHeight * .9 && r.bottom > 0) return; // already on screen: leave it as it is
      if (g[1]) el.style.setProperty('--d', (Math.min(i % 6, 5) * g[1]).toFixed(2) + 's');
      el.classList.add('rv'); io.observe(el);
    });
  });
  // the route's stops light up one after another once its line is drawn
  [].slice.call(document.querySelectorAll('.route .node')).forEach(function (n, i) { n.style.setProperty('--d', (0.45 + i * .5) + 's'); });
})();

// the CafeOS panel turns a little toward the pointer
(function () {
  var mock = document.querySelector('.mock');
  if (!mock || still || !finePointer) return;
  mock.addEventListener('pointermove', function (e) {
    if (still) return;
    var r = mock.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
    mock.style.setProperty('--ry', (x * 8).toFixed(2) + 'deg'); mock.style.setProperty('--rx', (-y * 6).toFixed(2) + 'deg');
  });
  mock.addEventListener('pointerleave', function () { mock.style.removeProperty('--ry'); mock.style.removeProperty('--rx'); });
})();

// CafeOS gallery: tries .webp, .jpg then .png for each picture (the first one found wins); hides the ones that don't exist
(function () {
  var figs = [].slice.call(document.querySelectorAll('#gallery figure'));
  if (!figs.length) return;
  var exts = ['.webp', '.jpg', '.png'], pending = figs.length, shown = 0;
  function done() { if (--pending === 0 && shown === 0) { document.getElementById('gallery').hidden = true; document.getElementById('gallery-soon').hidden = false; } }
  figs.forEach(function (f) {
    var img = f.querySelector('img'), i = 0;
    img.onload = function () { shown++; done(); };
    img.onerror = function () { if (++i < exts.length) img.src = f.dataset.img + exts[i]; else { f.hidden = true; done(); } };
    img.loading = 'lazy'; img.decoding = 'async'; // far down the page: fetched only when the visitor gets close
    img.src = f.dataset.img + exts[0];
  });
  var box = document.getElementById('lightbox');
  if (!box.showModal) return; // very old browsers: the pictures just show
  var cur = 0;
  function visible() { return figs.filter(function (f) { return !f.hidden; }); }
  function open(n) { var v = visible(); if (!v.length) return; cur = (n + v.length) % v.length; box.querySelector('img').src = v[cur].querySelector('img').src; box.querySelector('p').textContent = v[cur].querySelector('figcaption').textContent; if (!box.open) box.showModal(); }
  figs.forEach(function (f) {
    var img = f.querySelector('img'); // the picture is the button, its caption is the name
    img.tabIndex = 0; img.setAttribute('role', 'button'); img.alt = f.querySelector('figcaption').textContent;
    f.addEventListener('click', function () { open(visible().indexOf(f)); });
    f.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(visible().indexOf(f)); } });
  });
  box.addEventListener('click', function (e) { if (e.target === box || e.target.className === 'x') box.close(); });
  document.addEventListener('keydown', function (e) { if (!box.open) return; if (e.key === 'ArrowRight') open(cur + 1); if (e.key === 'ArrowLeft') open(cur - 1); });
})();

// email buttons: on a phone they open the mail app; on a computer (often without a mail app)
// they copy the address and offer Gmail / Outlook / the mail app
(function () {
  var en = document.documentElement.lang === 'en';
  var T = en ? { copied: 'Email address copied', app: 'Mail app', close: 'Close' }
             : { copied: 'Email adresa kopirana', app: 'Mail aplikacija', close: 'Zatvori' };
  var toast, timer;
  function copy(text) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text).catch(function () { legacy(text); });
    legacy(text);
  }
  function legacy(text) {
    var t = document.createElement('textarea'); t.value = text; t.setAttribute('readonly', ''); t.style.position = 'fixed'; t.style.opacity = '0';
    var had = document.activeElement;
    document.body.appendChild(t); t.select(); try { document.execCommand('copy'); } catch (e) {} document.body.removeChild(t);
    if (had && had.focus) had.focus(); // the copy took the keyboard focus
  }
  function link(href, label, blank) {
    var a = document.createElement('a'); a.href = href; a.textContent = label; a.className = 'btn sm';
    if (blank) { a.target = '_blank'; a.rel = 'noopener'; }
    return a;
  }
  function shut() { clearTimeout(timer); if (toast) toast.remove(); toast = null; }
  function show(addr, from) { // from = the link, when it was pressed from the keyboard
    shut();
    toast = document.createElement('div'); toast.className = 'toast'; toast.setAttribute('role', 'status');
    var p = document.createElement('p'); p.innerHTML = '<span class="ok">✓</span> ' + T.copied + ': <b></b>'; p.querySelector('b').textContent = addr;
    var x = document.createElement('button'); x.className = 'x'; x.setAttribute('aria-label', T.close); x.textContent = '×'; x.onclick = function () { shut(); if (from) from.focus(); };
    var row = document.createElement('div'); row.className = 'row';
    row.appendChild(link('https://mail.google.com/mail/?view=cm&fs=1&to=' + encodeURIComponent(addr), 'Gmail', true));
    row.appendChild(link('https://outlook.live.com/mail/0/deeplink/compose?to=' + encodeURIComponent(addr), 'Outlook', true));
    var m = link('mailto:' + addr, T.app, false); m.dataset.direct = '1'; row.appendChild(m);
    toast.appendChild(x); toast.appendChild(p); toast.appendChild(row); document.body.appendChild(toast);
    // it goes away by itself, but not while the pointer or the keyboard is in it
    function wait() { clearTimeout(timer); timer = setTimeout(shut, 12000); }
    function hold() { clearTimeout(timer); }
    toast.addEventListener('pointerenter', hold); toast.addEventListener('pointerleave', wait);
    toast.addEventListener('focusin', hold); toast.addEventListener('focusout', wait);
    toast.addEventListener('keydown', function (e) { if (e.key === 'Escape') x.onclick(); });
    wait(); if (from) row.firstChild.focus();
  }
  var phone = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="mailto:"]');
    if (!a || a.dataset.direct) return;
    var addr = a.getAttribute('href').slice(7).split('?')[0];
    copy(addr);
    if (phone) return; // phone: let the mail app open
    e.preventDefault(); show(addr, e.detail === 0 ? a : null);
  });
})();

// contact form: sends the enquiry to info@mmpc.info without leaving the page.
// FORM_URL = the owner's own Google Apps Script (_google-forma/upiti.gs, steps in UPUTE.md there). Empty = FormSubmit does it.
// When it is set and the script fails or is silent for 25 seconds, the enquiry goes through FormSubmit, so none is lost.
var FORM_URL = 'https://script.google.com/macros/s/AKfycbz6EaS5iyCNn0jFyrpnCrKfLs7L1IVqUM-_GPUDM1VKrKCvIGXp_IXRBXSGpUk8b8Vy/exec';
(function () {
  var f = document.getElementById('cform');
  if (!f) return;
  var btn = f.querySelector('button[type=submit]'), st = f.querySelector('.cform-status'), label = btn.textContent;
  var T = document.documentElement.lang === 'en' ? {
    wa: 'Send it by WhatsApp',
    slow: 'Still sending. This can take a minute or two, please keep the page open.',
    unsure: 'We got no confirmation that your message arrived. To be safe, please send it by WhatsApp too.'
  } : {
    wa: 'Pošalji WhatsAppom',
    slow: 'Još se šalje. Može potrajati minutu-dvije, ostavi stranicu otvorenu.',
    unsure: 'Nismo dobili potvrdu da je poruka stigla. Za svaki slučaj pošalji je i WhatsAppom.'
  };
  // the line is always in the page (empty = invisible), so screen readers read out each change
  function say(text, err) { st.textContent = text; st.className = 'cform-status' + (err ? ' err' : ''); }
  // not sent (or no answer): say so and offer WhatsApp with everything the visitor typed
  function failed(text) {
    say(text || f.dataset.fail, !text);
    var lines = [].slice.call(f.elements).filter(function (el) { return el.name && el.name[0] !== '_' && el.value.trim(); })
      .map(function (el) { return el.closest('label').firstChild.textContent.trim() + ': ' + el.value.trim(); });
    if (f.dataset.kind) lines.unshift(f.dataset.kind);
    var a = document.createElement('a'); a.className = 'btn sm'; a.target = '_blank'; a.rel = 'noopener';
    a.textContent = T.wa;
    a.href = 'https://wa.me/38763568492?text=' + encodeURIComponent(lines.join('\n').slice(0, 1500));
    st.appendChild(a);
  }
  // both services answer {"success":"true"}; anything else is an error with their own reason
  function answer(r) {
    return r.text().then(function (t) {
      var j = {}; try { j = JSON.parse(t); } catch (x) {}
      if (!r.ok || String(j.success) !== 'true') throw new Error(j.message || ('HTTP ' + r.status + (t ? ': ' + t.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 160) : '')));
    });
  }
  f.addEventListener('submit', function (e) {
    e.preventDefault();
    var msg = f.elements.message;
    if (msg.required && !msg.value.trim()) { msg.value = ''; f.reportValidity(); return; } // spaces alone pass "required"
    var d = {}; if (f.dataset.kind) d.REQUEST = f.dataset.kind; // CafeOS trial: the first line of the mail
    new FormData(f).forEach(function (v, k) { if (v !== '') d[k] = v; }); // skip empty optional fields
    if (d._honey) { failed(); return; } // bots fill in the hidden field; if a browser filled it for a real visitor, they still see what to do
    delete d._honey;
    d._subject = [f.dataset.subject, d.cafe || d.igraonica, d.city || d.grad].filter(Boolean).join(' - '); d._replyto = d.email; d._template = 'table';
    btn.disabled = true; btn.textContent = f.dataset.sending; say('');
    // FormSubmit can need a minute to answer although the mail gets through (56 s measured on 22 Dec 2026):
    // so say that it is still sending, and never call a missing answer a failure
    var stop = window.AbortController && new AbortController(), noAnswer = false;
    var slow = setTimeout(function () { say(T.slow); }, 6000);
    var late = setTimeout(function () { noAnswer = true; if (stop) stop.abort(); }, 150000);
    // the script sends the mail once per _id; plain text, because Apps Script does not answer the browser's check before a JSON request
    var own = FORM_URL ? new Promise(function (yes, no) {
      var g = Object.assign({}, d, { _id: Date.now().toString(36) + Math.random().toString(36).slice(2, 10), _kind: f.dataset.kind ? 'trial' : '', _lang: document.documentElement.lang });
      setTimeout(function () { no(new Error('no answer in 25 s')); }, 25000);
      fetch(FORM_URL, { method: 'POST', keepalive: true, credentials: 'omit', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(g) }).then(answer).then(yes, no);
    }) : Promise.reject();
    // without JavaScript the form goes to FormSubmit's normal page; here its quiet /ajax/ address is used
    own.catch(function (err) {
      if (err && window.console) console.warn('Own form script failed, using FormSubmit:', err);
      return fetch(f.action.replace('formsubmit.co/', 'formsubmit.co/ajax/'), { method: 'POST', keepalive: true, signal: stop ? stop.signal : undefined, headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(d) }).then(answer);
    })
      .then(function () { clearTimeout(slow); f.reset(); say(f.dataset.ok); track('form'); })
      .catch(function (err) {
        if (window.console) console.warn('Contact form failed:', err); // FormSubmit's own reason, e.g. "This form needs Activation"
        failed(noAnswer ? T.unsure : '');
      })
      .then(function () { clearTimeout(slow); clearTimeout(late); btn.disabled = false; btn.textContent = label;
        if (document.activeElement === document.body) btn.focus({ preventScroll: true }); }); // the disabled button lost the keyboard focus
  });
})();

// visit counter: one small message per page view and per contact click, sent to the owner's Google Sheet
// (Google Apps Script web app). No cookies, no IP address or visitor ID.
// The owner leaves his own visits out by opening the site once with ?notrack (?track counts them again).
var STATS_URL = 'https://script.google.com/macros/s/AKfycbzJAEN_QpXDRO0g9Tt-SpTuQIA89j_kCPSIXWFbS0ZtOtm7OSc9WbY2av7azYRCxn18/exec';
function track(ev, where) {
  try {
    if (!STATS_URL || !/(^|\.)mmpc\.info$/.test(location.hostname) || navigator.webdriver || /bot|crawl|spider|slurp|lighthouse|headless|preview/i.test(navigator.userAgent)) return;
    if (localStorage.getItem('mmpc-notrack')) return;
    var tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
    // automated checkers report US Pacific time (about 3 a day, Dec 2026): their page views are left out, real clicks are not
    if (ev === 'pv' && tz === 'America/Los_Angeles') return;
    var host = location.hostname.replace(/^www\./, ''), from = '';
    try { from = document.referrer ? new URL(document.referrer).hostname.replace(/^www\./, '') : ''; } catch (x) {}
    var inside = from === host, q = new URLSearchParams(location.search);
    var d = {
      e: ev, p: location.pathname, x: where || '',
      s: inside ? '' : (q.get('utm_source') || (q.get('fbclid') ? 'facebook' : '') || from || 'direct'),
      n: ev === 'pv' && !inside ? 1 : 0, // a visit = arriving from outside the site
      l: document.documentElement.lang,
      dv: window.matchMedia('(pointer: coarse)').matches ? (Math.min(screen.width, screen.height) >= 600 ? 'tablet' : 'phone') : 'computer',
      tz: tz, bl: navigator.language || ''
    }, body = JSON.stringify(d);
    // not sendBeacon: that would send along the visitor's Google cookies, and the privacy page promises none
    fetch(STATS_URL, { method: 'POST', body: body, mode: 'no-cors', credentials: 'omit', keepalive: true }).catch(function () {});
  } catch (err) {}
}
(function () {
  try {
    var q = new URLSearchParams(location.search);
    if (q.has('notrack')) localStorage.setItem('mmpc-notrack', '1');
    if (q.has('track')) localStorage.removeItem('mmpc-notrack');
  } catch (x) {}
  track('pv');
  // which contact button was pressed, and where on the page (section, top bar, phone bar, round WhatsApp button)
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a || a.dataset.direct) return;
    var h = a.getAttribute('href');
    var ev = /^tel:/.test(h) ? 'call' : /wa\.me\//.test(h) ? 'whatsapp' : /^mailto:/.test(h) ? 'email' : (/(instagram|facebook|threads|tiktok)\.com/.exec(h) || [])[1] || '';
    if (!ev) return;
    var box = a.closest('section, .topbar, header, .mbar, .fab, footer');
    track(ev, box ? (box.id || box.className.split(' ')[0] || box.tagName.toLowerCase()) : '');
  }, true);
})();

// faster later visits and page changes: sw.js keeps fonts, pictures and 3D files on the device,
// and Chrome/Edge fetch a linked page as soon as the pointer rests on its link
(function () {
  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    window.addEventListener('load', function () { navigator.serviceWorker.register('/sw.js').catch(function () {}); });
  }
  if (window.HTMLScriptElement && HTMLScriptElement.supports && HTMLScriptElement.supports('speculationrules')) {
    var s = document.createElement('script');
    s.type = 'speculationrules';
    s.textContent = '{"prefetch":[{"where":{"href_matches":"/*"},"eagerness":"moderate"}]}'; // its hash is in the pages' Content-Security-Policy
    document.head.appendChild(s);
  }
})();

// the CafeOS demo panel lives: session clocks count up, and now and then a PC is taken or freed
(function () {
  var mock = document.querySelector('.mock');
  if (!mock || still || !('IntersectionObserver' in window)) return;
  var tiles = [].slice.call(mock.querySelectorAll('.tile:not(.mnt)')), count = mock.querySelector('.mock-foot b');
  var first = mock.querySelector('.tile.free');
  if (!first || !count) return;
  var freeText = first.lastChild.textContent, timer = 0, ticks = 0;
  function clock(min) { return Math.floor(min / 60) + ':' + ('0' + min % 60).slice(-2) + ' h'; }
  function tick() {
    if (document.hidden || still) return;
    var busy = tiles.filter(function (t) { return t.classList.contains('busy'); });
    busy.forEach(function (t) { var p = t.lastChild.textContent.split(/[: ]/); t.lastChild.textContent = clock(+p[0] * 60 + +p[1] + 1); });
    if (++ticks % 3) return;
    // keep the demo room between 2 and 5 busy PCs
    var free = tiles.filter(function (t) { return t.classList.contains('free'); });
    var take = busy.length <= 2 || (busy.length < 5 && Math.random() < .5), from = take ? free : busy;
    var t = from[Math.floor(Math.random() * from.length)];
    t.className = 'tile ' + (take ? 'busy' : 'free') + ' flip';
    t.lastChild.textContent = take ? clock(1) : freeText;
    count.textContent = free.length + (take ? -1 : 1);
  }
  new IntersectionObserver(function (es) {
    clearInterval(timer);
    if (es[0].isIntersecting) timer = setInterval(tick, 2000);
  }).observe(mock);
})();

// CafeOS updates page: a link to a version in a closed month opens that month
(function () {
  function show() {
    var el = location.hash && document.getElementById(location.hash.slice(1)); // ids are plain ASCII
    var m = el && el.closest && el.closest('details.month');
    if (m) { m.open = true; el.scrollIntoView({ behavior: 'instant' }); } // the page's smooth scrolling is cancelled while it loads
  }
  if (document.querySelector('details.month')) { show(); window.addEventListener('hashchange', show); }
})();

// CafeOS teaser: plays while it is on screen, without sound until the visitor turns it on (not for visitors who ask for less motion or save data);
// once the visitor pauses it, it stays paused
(function () {
  var vids = document.querySelectorAll('.teaser video');
  if (!vids.length || !('IntersectionObserver' in window)) return;
  if (still || (navigator.connection && navigator.connection.saveData)) return;
  var io = new IntersectionObserver(function (list) {
    list.forEach(function (e) {
      var v = e.target;
      if (e.isIntersecting && e.intersectionRatio >= 0.5) { if (!still && !v.dataset.stay && v.paused) v.play().catch(function () { v.muted = true; v.play().catch(function () {}); }); }
      else if (!v.paused) { v.ours = true; v.pause(); }
    });
  }, { threshold: [0, 0.5] });
  vids.forEach(function (v) {
    v.addEventListener('pause', function () { if (!v.ours) v.dataset.stay = '1'; v.ours = false; });
    io.observe(v);
  });
  window.addEventListener('a11y', function () { if (still) vids.forEach(function (v) { if (!v.paused) v.pause(); }); });
})();

// YouTube videos load only when the visitor presses play, from the address that sets no cookies before that; without script the link opens YouTube
document.querySelectorAll('a[data-yt]').forEach(function (a) {
  a.addEventListener('click', function (e) {
    if (e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    var f = document.createElement('iframe'), box = document.createElement('div');
    f.src = 'https://www.youtube-nocookie.com/embed/' + a.dataset.yt + '?autoplay=1&rel=0';
    f.title = a.getAttribute('aria-label'); f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'; f.allowFullscreen = true;
    f.referrerPolicy = 'strict-origin-when-cross-origin';
    box.className = 'yt'; box.appendChild(f); a.replaceWith(box); f.focus();
  });
});

// the hero's 3D bench (stage.js): on phones it waits until the page has loaded and the text can be read
(function () {
  if (!document.querySelector('.stage canvas')) return;
  function go() {
    if (document.documentElement.classList.contains('intro')) { window.addEventListener('introend', go, { once: true }); return; } // after the intro (intro.js)
    var s = document.createElement('script'); s.type = 'module'; s.src = 'stage.js'; document.body.appendChild(s);
  }
  function calmly() { if (window.requestIdleCallback) requestIdleCallback(go, { timeout: 2000 }); else setTimeout(go, 300); }
  if (window.innerWidth > 960) requestAnimationFrame(function () { setTimeout(go, 0); });
  else if (document.readyState === 'complete') calmly(); else window.addEventListener('load', calmly);
})();
