// MM PC Servis - accessibility panel: font size, dyslexia-friendly font, spacing, link marking, contrast, invert, grayscale.
// Self-contained (injects its own CSS), remembers the choice in localStorage, and changes nothing until a button is pressed.
(function () {
  var en = (document.documentElement.lang || '').indexOf('en') === 0;
  var T = en ? {
    title: 'Accessibility', open: 'Open accessibility options', close: 'Close', size: 'FONT SIZE', reset: 'Reset all',
    dys: 'Dyslexia font', space: 'More spacing', links: 'Mark links', contrast: 'Contrast', invert: 'Invert', gray: 'Black & white'
  } : {
    title: 'Pristupačnost', open: 'Otvori opcije pristupačnosti', close: 'Zatvori', size: 'VELIČINA FONTA', reset: 'Poništi sve',
    dys: 'Disleksija font', space: 'Veći razmak', links: 'Označi poveznice', contrast: 'Kontrast', invert: 'Invert', gray: 'Crno/bijelo'
  };
  var KEY = 'mmpc-a11y', st = { size: 0, dys: 0, space: 0, links: 0, contrast: 0, invert: 0, gray: 0 };
  try { var saved = JSON.parse(localStorage.getItem(KEY) || '{}'); for (var k in st) if (typeof saved[k] === 'number') st[k] = saved[k]; } catch (e) {}

  var css = document.createElement('style');
  css.textContent =
    '#a11y-btn{position:fixed;left:18px;bottom:18px;z-index:90;width:48px;height:48px;border-radius:14px;border:1px solid rgba(255,255,255,.25);background:#0a0a0b;color:#fff;display:grid;place-items:center;cursor:pointer;padding:0;box-shadow:0 6px 20px rgba(0,0,0,.45)}' +
    '#a11y-btn:hover{background:#1c1c20}#a11y-btn:focus-visible,#a11y-panel button:focus-visible{outline:2px solid #fff;outline-offset:2px}' +
    '#a11y-panel{position:fixed;left:18px;bottom:78px;z-index:91;width:min(340px,calc(100vw - 36px));max-height:calc(100vh - 100px);overflow:auto;background:#fff;color:#111;border-radius:18px;padding:18px;box-shadow:0 18px 50px rgba(0,0,0,.5);font:500 14px/1.3 system-ui,Segoe UI,Arial,sans-serif;letter-spacing:0;word-spacing:0}' +
    '#a11y-panel[hidden]{display:none}#a11y-panel *{font-family:inherit!important;letter-spacing:0!important;word-spacing:0!important;line-height:1.3!important}' +
    '#a11y-panel .h{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:14px;font-size:18px;font-weight:700}' +
    '#a11y-panel .x{width:34px;height:34px;border:0;border-radius:10px;background:#eee;color:#111;font-size:20px;cursor:pointer}' +
    '#a11y-panel .l{font-size:11px;font-weight:700;color:#777;margin:4px 0 8px}' +
    '#a11y-panel .g{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:12px}' +
    '#a11y-panel .g button,#a11y-panel .r{border:1px solid #ddd;border-radius:12px;background:#fff;color:#111;cursor:pointer;padding:12px 6px;min-height:64px;font-size:12.5px;font-weight:700;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px}' +
    '#a11y-panel .g button[aria-pressed=true]{background:#111;color:#fff;border-color:#111}' +
    '#a11y-panel .r{width:100%;min-height:44px;flex-direction:row;color:#555}' +
    // the browser downloads the font file only once text actually uses it, i.e. after the option is switched on
    '@font-face{font-family:"OpenDyslexic";font-display:swap;src:url(/fonts/opendyslexic-latin.woff2) format("woff2")}' +
    'html.a11y-dys body,html.a11y-dys body *:not(#a11y-panel):not(#a11y-panel *){font-family:"OpenDyslexic","Comic Sans MS",Verdana,sans-serif!important}' +
    'html.a11y-space body *:not(#a11y-panel):not(#a11y-panel *){letter-spacing:.05em!important;word-spacing:.16em!important;line-height:1.85!important}' +
    'html.a11y-links a:not(#a11y-btn){text-decoration:underline!important;text-underline-offset:3px;background:#ffeb3b!important;color:#000!important;outline:2px solid #000;outline-offset:1px}';
  document.head.appendChild(css);

  var root = document.documentElement;
  function apply() {
    root.classList.toggle('a11y-dys', !!st.dys);
    root.classList.toggle('a11y-space', !!st.space);
    root.classList.toggle('a11y-links', !!st.links);
    document.body.style.zoom = st.size ? (st.size === 1 ? 1.12 : 1.25) : '';
    var f = [];
    if (st.contrast) f.push('contrast(1.4)');
    if (st.invert) f.push('invert(1) hue-rotate(180deg)');
    if (st.gray) f.push('grayscale(1)');
    root.style.filter = f.join(' ');
    var on = false; for (var k in st) if (st[k]) on = true;
    try { if (on) localStorage.setItem(KEY, JSON.stringify(st)); else localStorage.removeItem(KEY); } catch (e) {}
    var b = panel.querySelectorAll('[data-k]');
    for (var i = 0; i < b.length; i++) {
      var key = b[i].getAttribute('data-k'), v = b[i].getAttribute('data-v');
      b[i].setAttribute('aria-pressed', v === null ? String(!!st[key]) : String(st[key] === +v));
    }
  }

  var icon = '<svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="12" cy="4" r="2.2"/><path d="M5 8.2c0-.5.4-.9.9-.9h12.2c.5 0 .9.4.9.9s-.4.9-.9.9H14v3.6l1.6 6.3c.1.5-.2 1-.7 1.1-.5.1-1-.2-1.1-.7L12 14.3l-1.8 4.4c-.1.5-.6.8-1.1.7-.5-.1-.8-.6-.7-1.1L10 12.7V9.1H5.9c-.5 0-.9-.4-.9-.9z"/></svg>';
  var btn = document.createElement('button');
  btn.id = 'a11y-btn'; btn.type = 'button'; btn.setAttribute('aria-label', T.open); btn.setAttribute('aria-expanded', 'false'); btn.innerHTML = icon;
  var panel = document.createElement('div');
  panel.id = 'a11y-panel'; panel.hidden = true; panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-label', T.title);
  function tog(k, label) { return '<button type="button" data-k="' + k + '" aria-pressed="false">' + label + '</button>'; }
  panel.innerHTML =
    '<div class="h"><span>' + T.title + '</span><button type="button" class="x" aria-label="' + T.close + '">&times;</button></div>' +
    '<div class="l">' + T.size + '</div>' +
    '<div class="g"><button type="button" data-k="size" data-v="0" style="font-size:14px">A</button><button type="button" data-k="size" data-v="1" style="font-size:18px">A</button><button type="button" data-k="size" data-v="2" style="font-size:22px">A</button></div>' +
    '<div class="g">' + tog('dys', T.dys) + tog('space', T.space) + tog('links', T.links) + tog('contrast', T.contrast) + tog('invert', T.invert) + tog('gray', T.gray) + '</div>' +
    '<button type="button" class="r">' + T.reset + '</button>';
  document.body.appendChild(btn); document.body.appendChild(panel);
  // on phones the bottom bar sits where the button would be
  if (window.matchMedia('(max-width:760px)').matches && document.querySelector('.mbar')) { btn.style.bottom = '88px'; panel.style.bottom = '146px'; }

  function show(open) {
    panel.hidden = !open; btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (open) panel.querySelector('.x').focus(); else btn.focus();
  }
  btn.addEventListener('click', function () { show(panel.hidden); });
  panel.querySelector('.x').addEventListener('click', function () { show(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !panel.hidden) show(false); });
  panel.addEventListener('click', function (e) {
    var t = e.target.closest('button'); if (!t) return;
    if (t.className === 'r') { for (var k in st) st[k] = 0; apply(); return; }
    var key = t.getAttribute('data-k'); if (!key) return;
    var v = t.getAttribute('data-v');
    st[key] = v !== null ? +v : (st[key] ? 0 : 1);
    apply();
  });
  apply();
})();
