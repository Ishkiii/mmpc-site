// MM PC Servis - accessibility panel: font size, dyslexia font, spacing, marked links, contrast, invert, black and white, no animations.
// The looks are the html.a11y-* rules at the end of style.css. A one-line script in each page's <head> sets the saved classes before
// anything is drawn; this file draws the panel, changes the classes and remembers the choice (localStorage, nothing is sent).
(function () {
  var en = document.documentElement.lang === 'en';
  var T = en ? {
    title: 'Accessibility', open: 'Accessibility options', close: 'Close', size: 'Font size', sizes: ['Normal font', 'Larger font', 'Largest font'], reset: 'Reset all',
    dys: 'Dyslexia font', space: 'More spacing', links: 'Mark links', contrast: 'Contrast', invert: 'Invert', gray: 'Black & white', still: 'Stop animations'
  } : {
    title: 'Pristupačnost', open: 'Opcije pristupačnosti', close: 'Zatvori', size: 'Veličina fonta', sizes: ['Normalan font', 'Veći font', 'Najveći font'], reset: 'Poništi sve',
    dys: 'Font za disleksiju', space: 'Veći razmak', links: 'Označi poveznice', contrast: 'Jači kontrast', invert: 'Obrnute boje', gray: 'Crno/bijelo', still: 'Zaustavi animacije'
  };
  var KEY = 'mmpc-a11y', root = document.documentElement, st = { size: 0, dys: 0, space: 0, links: 0, contrast: 0, invert: 0, gray: 0, still: 0 };
  try { var saved = JSON.parse(localStorage.getItem(KEY)) || {}; for (var k in st) if (typeof saved[k] === 'number') st[k] = saved[k]; } catch (e) {}

  function tog(k) { return '<button type="button" data-k="' + k + '">' + T[k] + '</button>'; }
  function size(n) { return '<button type="button" data-k="size" data-v="' + n + '" aria-label="' + T.sizes[n] + '" style="font-size:' + (14 + n * 4) + 'px">A</button>'; }
  var btn = document.createElement('button');
  btn.id = 'a11y-btn'; btn.type = 'button'; btn.setAttribute('aria-label', T.open); btn.setAttribute('aria-expanded', 'false'); btn.setAttribute('aria-controls', 'a11y-panel');
  btn.innerHTML = '<svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="12" cy="4" r="2.2"/><path d="M5 8.2c0-.5.4-.9.9-.9h12.2c.5 0 .9.4.9.9s-.4.9-.9.9H14v3.6l1.6 6.3c.1.5-.2 1-.7 1.1-.5.1-1-.2-1.1-.7L12 14.3l-1.8 4.4c-.1.5-.6.8-1.1.7-.5-.1-.8-.6-.7-1.1L10 12.7V9.1H5.9c-.5 0-.9-.4-.9-.9z"/></svg>';
  var panel = document.createElement('div');
  panel.id = 'a11y-panel'; panel.hidden = true; panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-label', T.title);
  panel.innerHTML =
    '<div class="h"><span>' + T.title + '</span><button type="button" class="x" aria-label="' + T.close + '">&times;</button></div>' +
    '<div class="l" id="a11y-size">' + T.size + '</div>' +
    '<div class="g" role="group" aria-labelledby="a11y-size">' + size(0) + size(1) + size(2) + '</div>' +
    '<div class="g">' + tog('dys') + tog('space') + tog('links') + tog('contrast') + tog('invert') + tog('gray') + '</div>' +
    '<button type="button" class="r" data-k="still">' + T.still + '</button>' +
    '<button type="button" class="r reset">' + T.reset + '</button>';
  document.body.appendChild(btn); document.body.appendChild(panel);

  function show() {
    root.classList.toggle('a11y-size1', st.size === 1);
    root.classList.toggle('a11y-size2', st.size === 2);
    for (var k in st) if (k !== 'size') root.classList.toggle('a11y-' + k, !!st[k]);
    [].forEach.call(panel.querySelectorAll('[data-k]'), function (b) {
      var v = b.getAttribute('data-v'), s = st[b.getAttribute('data-k')];
      b.setAttribute('aria-pressed', String(v === null ? !!s : s === +v));
    });
  }
  function change() {
    show();
    var on = false; for (var k in st) if (st[k]) on = true;
    try { if (on) localStorage.setItem(KEY, JSON.stringify(st)); else localStorage.removeItem(KEY); } catch (e) {}
    window.dispatchEvent(new Event('a11y')); // site.js and stage.js follow: animations on or off, new zoom
  }
  function open(yes) {
    panel.hidden = !yes; btn.setAttribute('aria-expanded', String(yes));
    (yes ? panel.querySelector('.x') : btn).focus();
  }
  btn.addEventListener('click', function () { open(panel.hidden); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !panel.hidden) open(false); });
  // a press outside the panel closes it and leaves the focus where the visitor pressed
  document.addEventListener('pointerdown', function (e) { if (!panel.hidden && !panel.contains(e.target) && !btn.contains(e.target)) { panel.hidden = true; btn.setAttribute('aria-expanded', 'false'); } });
  panel.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b.classList.contains('x')) { open(false); return; }
    if (b.classList.contains('reset')) for (var k in st) st[k] = 0;
    else { var key = b.getAttribute('data-k'), v = b.getAttribute('data-v'); st[key] = v === null ? +!st[key] : +v; }
    change();
  });
  show();
})();

// the year in the footer turns by itself (here, because every page with a footer loads this file)
(function () {
  var y = document.querySelector('footer .yr'), now = new Date().getFullYear();
  if (y && now > +y.textContent) y.textContent = now;
})();
