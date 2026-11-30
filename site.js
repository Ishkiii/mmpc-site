var still = !window.matchMedia || matchMedia('(prefers-reduced-motion: reduce)').matches;
var finePointer = window.matchMedia && matchMedia('(hover: hover) and (pointer: fine)').matches;

// picture puns: when one scrolls into view, its cobalt pieces settle, a laser dot cuts the lines, the red sparks come last
(function () {
  var puns = [].slice.call(document.querySelectorAll('.pun'));
  if (still || !('IntersectionObserver' in window) || !document.body.animate) { puns.forEach(function (p) { p.classList.add('drawn'); }); return; }
  var NS = 'http://www.w3.org/2000/svg';
  function isLine(el) { return el.classList.contains('l') || el.classList.contains('s'); }
  // a white-hot core (.hot) or offset second pass (.echo) on the same path as the line before it is cut together with it
  function twin(lines, i) {
    var a = lines[i].el, b = i && lines[i - 1].el;
    return !!b && (a.classList.contains('hot') || a.classList.contains('echo')) && !!a.getAttribute('d') && a.getAttribute('d') === b.getAttribute('d');
  }

  function arm(svg) {
    var lines = [], hatches = [], sparks = [], shapes = [];
    [].forEach.call(svg.querySelectorAll('.c,.d,.w,.k,.y,.m,text,.l,.s'), function (el) {
      if (!isLine(el)) { el.style.opacity = 0; shapes.push(el); return; }
      var n = el.getTotalLength();
      el.style.strokeDasharray = n + ' ' + n; el.style.strokeDashoffset = n;
      (el.classList.contains('s') ? sparks : el.classList.contains('hatch') ? hatches : lines).push({ el: el, n: n });
    });
    svg._parts = { shapes: shapes, lines: lines.concat(hatches, sparks) };
    svg.classList.add('armed');
  }

  function draw(svg) {
    var p = svg._parts, big = svg.classList.contains('pun-hero');
    var at = +(svg.getAttribute('data-delay') || 0), budget = big ? 2000 : 1100, total = 0, plan = [];
    p.shapes.forEach(function (el, i) {
      el.style.opacity = '';
      el.animate([{ opacity: 0, transform: 'rotate(' + (i % 2 ? 8 : -8) + 'deg) scale(.9)' }, { opacity: 1, transform: 'none' }],
        { duration: 600, delay: at + i * 60, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards' });
    });
    p.lines.forEach(function (l, i) { if (!twin(p.lines, i)) total += l.n; });
    var t = at + Math.min(300, p.shapes.length * 60);
    p.lines.forEach(function (l, i) {
      var tw = twin(p.lines, i), prev = plan[i - 1];
      var step = { el: l.el, n: l.n, at: tw ? prev.at : t, dur: tw ? prev.dur : Math.max(90, budget * l.n / total), lead: !tw };
      if (!tw) t += step.dur;
      plan.push(step);
      l.el.style.strokeDashoffset = 0;
      l.el.animate([{ strokeDashoffset: l.n }, { strokeDashoffset: 0 }], { duration: step.dur, delay: step.at, fill: 'backwards' });
    });
    var dot = document.createElementNS(NS, 'circle'), t0 = performance.now(), end = t;
    dot.setAttribute('class', 'dot'); dot.setAttribute('r', big ? 4.5 : 3.2);
    function tick(now) {
      var e = now - t0, cur = null;
      for (var i = 0; i < plan.length; i++) if (plan[i].lead && e >= plan[i].at && e < plan[i].at + plan[i].dur) { cur = plan[i]; break; }
      if (cur) {
        if (dot.parentNode !== cur.el.parentNode) cur.el.parentNode.appendChild(dot);
        var pt = cur.el.getPointAtLength(cur.n * (e - cur.at) / cur.dur);
        dot.setAttribute('cx', pt.x); dot.setAttribute('cy', pt.y);
      } else if (dot.parentNode) dot.parentNode.removeChild(dot);
      if (e < end) requestAnimationFrame(tick);
      else { if (dot.parentNode) dot.parentNode.removeChild(dot); svg.classList.add('drawn'); }
    }
    requestAnimationFrame(tick);
  }

  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { io.unobserve(e.target); draw(e.target); } });
  }, { rootMargin: '0px 0px -15% 0px' });
  puns.forEach(function (p) { arm(p); io.observe(p); });
})();

// list items rise and settle as they scroll in
(function () {
  if (still || !('IntersectionObserver' in window)) return;
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      var el = e.target; io.unobserve(el); el.classList.remove('pre');
      setTimeout(function () { el.style.transitionDelay = ''; }, 1200);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
  [].forEach.call(document.querySelectorAll('.board .piece, .svc-list li, .how-list li, .faq details, .ways li, .gallery figure'), function (el) {
    el.classList.add('rise', 'pre');
    el.style.transitionDelay = ([].indexOf.call(el.parentNode.children, el) % 3) * 90 + 'ms';
    io.observe(el);
  });
})();

// hover: a quick hand-drawn laser outline around the piece under the pointer
(function () {
  if (still || !finePointer) return;
  var NS = 'http://www.w3.org/2000/svg';
  function j(n) { return Math.round((Math.random() - 0.5) * n * 10) / 10; }
  function loop(w, h) {
    var p = [[20 + j(8), 6 + j(4)], [w - 14 + j(6), 5 + j(4)], ['Q', w - 4, 5, w - 5 + j(3), 16], [w - 6 + j(4), h - 14], ['Q', w - 5, h - 4, w - 16, h - 5 + j(3)],
      [14, h - 6 + j(4)], ['Q', 5, h - 5, 6 + j(3), h - 16], [5 + j(4), 16], ['Q', 6, 4, 22, 4 + j(2)], [54 + j(10), 2 + j(3)]];
    return p.map(function (q, i) { return q[0] === 'Q' ? 'Q' + q.slice(1).join(' ') : (i ? 'L' : 'M') + q.join(' '); }).join(' ');
  }
  [].forEach.call(document.querySelectorAll('.sheet, .way'), function (el) {
    var svg, path;
    el.addEventListener('mouseenter', function () {
      var w = el.offsetWidth + 18, h = el.offsetHeight + 18;
      if (!svg) {
        svg = document.createElementNS(NS, 'svg'); svg.setAttribute('class', 'scrawl'); svg.setAttribute('aria-hidden', 'true');
        path = document.createElementNS(NS, 'path'); svg.appendChild(path); el.appendChild(svg);
      }
      svg.setAttribute('viewBox', '0 0 ' + w + ' ' + h);
      path.setAttribute('d', loop(w, h));
      var n = path.getTotalLength();
      path.style.strokeDasharray = n + ' ' + n;
      svg.classList.add('on');
      path.animate([{ strokeDashoffset: n }, { strokeDashoffset: 0 }], { duration: 420, easing: 'cubic-bezier(.3,.7,.3,1)', fill: 'both' });
    });
    el.addEventListener('mouseleave', function () { if (svg) svg.classList.remove('on'); });
  });
})();

// the hero's mouse swings on its cable toward the pointer
(function () {
  var g = document.querySelector('.pun-hero .follow');
  if (!g || still || !finePointer) return;
  var raf = 0, x = 0;
  window.addEventListener('pointermove', function (e) {
    x = e.clientX;
    if (raf) return;
    raf = requestAnimationFrame(function () {
      raf = 0;
      var r = g.getBoundingClientRect();
      if (r.bottom < 0) return;
      var d = (x - (r.left + r.width / 2)) / window.innerWidth * 30;
      g.style.transform = 'rotate(' + Math.max(-9, Math.min(9, -d)).toFixed(2) + 'deg)';
    });
  }, { passive: true });
})();

// CafeOS gallery: tries .jpg, .png then .webp for each picture; hides the ones that don't exist
(function () {
  var figs = [].slice.call(document.querySelectorAll('#gallery figure'));
  if (!figs.length) return;
  var exts = ['.jpg', '.png', '.webp'], pending = figs.length, shown = 0;
  function done() { if (--pending === 0 && shown === 0) { document.getElementById('gallery').hidden = true; document.getElementById('gallery-soon').hidden = false; } }
  figs.forEach(function (f) {
    var img = f.querySelector('img'), i = 0;
    img.alt = f.querySelector('figcaption').textContent;
    img.onload = function () { shown++; done(); };
    img.onerror = function () { if (++i < exts.length) img.src = f.dataset.img + exts[i]; else { f.hidden = true; done(); } };
    img.src = f.dataset.img + exts[0];
  });
  var box = document.getElementById('lightbox');
  if (!box.showModal) return; // very old browsers: the pictures just show
  var cur = 0;
  function visible() { return figs.filter(function (f) { return !f.hidden; }); }
  function open(n) { var v = visible(); if (!v.length) return; cur = (n + v.length) % v.length; box.querySelector('img').src = v[cur].querySelector('img').src; box.querySelector('p').textContent = v[cur].querySelector('figcaption').textContent; if (!box.open) box.showModal(); }
  figs.forEach(function (f) { f.addEventListener('click', function () { open(visible().indexOf(f)); }); });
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
    document.body.appendChild(t); t.select(); try { document.execCommand('copy'); } catch (e) {} document.body.removeChild(t);
  }
  function link(href, label, blank) {
    var a = document.createElement('a'); a.href = href; a.textContent = label; a.className = 'btn sm';
    if (blank) { a.target = '_blank'; a.rel = 'noopener'; }
    return a;
  }
  function show(addr) {
    if (toast) toast.remove();
    toast = document.createElement('div'); toast.className = 'toast'; toast.setAttribute('role', 'status');
    var p = document.createElement('p'); p.innerHTML = '<span class="ok">✓</span> ' + T.copied + ': <b></b>'; p.querySelector('b').textContent = addr;
    var x = document.createElement('button'); x.className = 'x'; x.setAttribute('aria-label', T.close); x.textContent = '×'; x.onclick = function () { toast.remove(); };
    var row = document.createElement('div'); row.className = 'row';
    row.appendChild(link('https://mail.google.com/mail/?view=cm&fs=1&to=' + encodeURIComponent(addr), 'Gmail', true));
    row.appendChild(link('https://outlook.live.com/mail/0/deeplink/compose?to=' + encodeURIComponent(addr), 'Outlook', true));
    var m = link('mailto:' + addr, T.app, false); m.dataset.direct = '1'; row.appendChild(m);
    toast.appendChild(x); toast.appendChild(p); toast.appendChild(row); document.body.appendChild(toast);
    clearTimeout(timer); timer = setTimeout(function () { if (toast) toast.remove(); }, 12000);
  }
  var phone = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="mailto:"]');
    if (!a || a.dataset.direct) return;
    var addr = a.getAttribute('href').slice(7).split('?')[0];
    copy(addr);
    if (phone) return; // phone: let the mail app open
    e.preventDefault(); show(addr);
  });
})();

// contact form: sends the enquiry through FormSubmit to info@mmpc.info without leaving the page
(function () {
  var f = document.getElementById('cform');
  if (!f) return;
  var btn = f.querySelector('button[type=submit]'), st = f.querySelector('.cform-status'), label = btn.textContent;
  function say(text, err) { st.hidden = false; st.textContent = text; st.className = 'cform-status' + (err ? ' err' : ''); }
  f.addEventListener('submit', function (e) {
    e.preventDefault();
    var d = {}; new FormData(f).forEach(function (v, k) { d[k] = v; });
    if (d._honey) return; // bots fill in the hidden field
    delete d._honey;
    d._subject = f.dataset.subject; d._replyto = d.email; d._template = 'table';
    btn.disabled = true; btn.textContent = f.dataset.sending; st.hidden = true;
    fetch(f.action, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(d) })
      .then(function (r) {
        return r.text().then(function (t) {
          var j = {}; try { j = JSON.parse(t); } catch (x) {}
          if (!r.ok || String(j.success) !== 'true') throw new Error(j.message || ('HTTP ' + r.status + (t ? ': ' + t.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 160) : '')));
        });
      })
      .then(function () { f.reset(); say(f.dataset.ok); })
      .catch(function (err) {
        // show FormSubmit's own reason (e.g. "This form needs Activation") under the error text
        var why = err && err.message ? err.message : String(err);
        if (window.console) console.warn('Contact form failed:', err);
        say(f.dataset.fail + ' (' + why + ')', true);
      })
      .then(function () { btn.disabled = false; btn.textContent = label; });
  });
})();
