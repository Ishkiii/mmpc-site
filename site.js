// MM PC Servis - page behaviour: the space scene, scroll reveals, gallery, email buttons and the contact form
var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
var finePointer = window.matchMedia && window.matchMedia('(pointer: fine)').matches;

// header: see-through over the space scene, solid once the page has moved
(function () {
  var head = document.querySelector('header.top'), hero = document.querySelector('.cosmos');
  if (!head || !hero) return;
  var ticking = false;
  function update() {
    ticking = false;
    var y = window.scrollY || window.pageYOffset, h = hero.offsetHeight || 1;
    head.classList.toggle('clear', y < 8);
    hero.style.setProperty('--p', Math.min(1, Math.max(0, y / h)).toFixed(4));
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
  window.addEventListener('resize', function () { if (window.innerWidth > 1080) set(false); });
})();

// the space scene: a dark planet with circuit traces on its night side, a blue star rising over its rim,
// a satellite laying a laser trail along its orbit. One WebGL pass; it only runs while the hero is on screen.
(function () {
  var host = document.querySelector('.cosmos .space');
  if (!host) return;
  var cv = host.querySelector('canvas');
  var gl = cv.getContext('webgl', { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'low-power' });
  if (!gl) return; // the CSS picture behind the canvas stays

  var FS = [
    '#ifdef GL_FRAGMENT_PRECISION_HIGH',
    'precision highp float;',
    '#else',
    'precision mediump float;',
    '#endif',
    'uniform vec2 uRes; uniform float uTime; uniform vec2 uMouse; uniform float uScroll; uniform float uIntro; uniform vec3 uPlanet; uniform float uSun;',
    'float hash(vec2 p){ p=fract(p*vec2(443.897,441.423)); p+=dot(p,p.yx+19.19); return fract((p.x+p.y)*p.x); }',
    'float noise(vec2 p){ vec2 i=floor(p), f=fract(p); vec2 u=f*f*(3.-2.*f);',
    '  return mix(mix(hash(i),hash(i+vec2(1.,0.)),u.x), mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),u.x), u.y); }',
    'float fbm(vec2 p){ float v=0., a=.5; for(int i=0;i<5;i++){ v+=a*noise(p); p=mat2(1.6,1.2,-1.2,1.6)*p; a*=.5; } return v; }',
    'float fbm3(vec2 p){ float v=0., a=.5; for(int i=0;i<3;i++){ v+=a*noise(p); p=mat2(1.6,1.2,-1.2,1.6)*p; a*=.5; } return v; }',
    'float stars(vec2 p, float dens, float px, float bright){',
    '  vec2 g=p*dens; vec2 id=floor(g); vec2 f=fract(g)-.5; float h=hash(id);',
    '  if(h<.9) return 0.;',
    '  vec2 o=vec2(hash(id+1.7),hash(id+9.1))-.5; float d=length(f-o*.6)/(px*dens);',
    '  float b=(h-.9)*10.; b*=b;',
    '  float tw=.7+.3*sin(uTime*(.7+h*2.3)+h*60.);',
    '  return b*tw*bright*(exp(-d*d*.9)+.25*exp(-d*.9));',
    '}',
    'void main(){',
    '  vec2 uv=(gl_FragCoord.xy-.5*uRes)/uRes.y; float px=1./uRes.y; float t=uTime; vec2 m=uMouse;',
    '  vec2 c=uPlanet.xy+m*vec2(.02,.012)+vec2(0.,uScroll*.16); float R=uPlanet.z;',
    '  vec2 sdir=vec2(sin(uSun),cos(uSun)); vec2 sp=c+sdir*R; vec2 dv=uv-sp; float ds=length(dv);',
    // nebula: domain-warped clouds in cobalt, lit near the star, cut by darker dust lanes
    '  vec2 np=uv*1.25+m*.03+vec2(t*.004,-uScroll*.25);',
    '  vec2 q=vec2(fbm(np+vec2(1.7,9.2)), fbm(np+vec2(8.3,2.8)+t*.008));',
    '  float n=fbm(np+1.9*q); float dust=fbm3(np*2.4+q*1.3+4.);',
    '  vec3 col=vec3(.004,.006,.013);',
    '  float lightNeb=.45+1.25*exp(-ds*1.35);',
    '  col+=vec3(.018,.045,.15)*smoothstep(.36,.82,n)*lightNeb;',
    '  col+=vec3(.09,.2,.62)*pow(smoothstep(.55,.95,n),2.2)*lightNeb;',
    '  col+=vec3(.25,.12,.32)*pow(smoothstep(.6,.98,q.y),3.)*.18*lightNeb;',
    '  col*=mix(.45,1.,smoothstep(.3,.68,dust));',
    // stars in three depths, the near ones move more with the pointer
    '  col+=vec3(.78,.86,1.)*(stars(uv+m*.004,120.,px,.7)+stars(uv+m*.01+7.3,60.,px,1.)+stars(uv+m*.022+3.1,26.,px,1.5));',
    // a small far moon, lit from the star's side
    '  vec2 mc=vec2(-min(.62,.5*uRes.x/uRes.y-.1),.25)+m*vec2(.008,.005)+vec2(0.,uScroll*.06); float mr=.026+.016*smoothstep(.6,1.3,uRes.x/uRes.y);',
    '  vec2 md=(uv-mc)/mr; float mrr=length(md);',
    '  if(mrr<1.6){ float mz=sqrt(max(0.,1.-mrr*mrr)); vec3 ML=normalize(vec3(normalize(sp-mc),.25));',
    '    float ml=max(dot(vec3(md,mz),ML),0.); vec3 mcol=vec3(.02,.025,.04)+vec3(.55,.68,.95)*pow(ml,1.6)*(.55+.45*fbm3(md*2.5+5.));',
    '    float min_=1.-smoothstep(1.-1.5*px/mr,1.+1.5*px/mr,mrr); col=mix(col,mcol,min_);',
    '    col+=vec3(.2,.4,1.)*exp(-max(mrr-1.,0.)*mr/px*.25)*(1.-min_)*.18; }',
    // planet
    '  vec2 d=(uv-c)/R; float r=length(d); float e=1.4*px/R;',
    '  float inside=1.-smoothstep(1.-e,1.+e,r);',
    '  vec2 dn=d/max(r,1e-4); float side=dot(dn,sdir);',
    '  if(r<1.+e){',
    '    float z=sqrt(max(0.,1.-r*r)); vec3 nrm=vec3(d,z);',
    '    vec3 L=normalize(vec3(sdir*.55,-1.)); float lit=max(dot(nrm,L),0.);',
    '    vec3 tn=vec3(nrm.x,nrm.y*.36-nrm.z*.93,nrm.y*.93+nrm.z*.36);',
    '    float lon=atan(tn.x,tn.z)+t*.012; float lat=asin(clamp(tn.y,-1.,1.)); vec2 sph=vec2(lon,lat);',
    '    vec3 pc=vec3(.008,.012,.024)+vec3(.01,.02,.05)*fbm3(sph*3.+11.);',
    // circuit traces: a grid on the sphere, each cell a run, a turn or a pad; pulses run along the rows and columns
    '    float K=15.; vec2 gp=sph*K; vec2 id=floor(gp); vec2 f=fract(gp)-.5; float h=hash(id); float w=.075;',
    '    float hor=smoothstep(w,w*.25,abs(f.y)), ver=smoothstep(w,w*.25,abs(f.x)), tr=0., dirx=1.;',
    '    if(h<.36) tr=hor; else if(h<.6){ tr=ver; dirx=0.; } else if(h<.72) tr=max(hor*step(f.x,0.),ver*step(0.,f.y)); else if(h<.8){ tr=max(hor*step(0.,f.x),ver*step(f.y,0.)); dirx=0.; }',
    '    float pad=(smoothstep(.2,.14,length(f))-smoothstep(.11,.06,length(f)))*step(.88,h);',
    '    vec2 gp2=sph*K*2.7; vec2 f2=fract(gp2)-.5; float h2=hash(floor(gp2)+31.);',
    '    float tr2=(h2<.34?smoothstep(w,w*.3,abs(f2.y)):(h2<.6?smoothstep(w,w*.3,abs(f2.x)):0.))*.4;',
    '    float cl=smoothstep(.34,.58,fbm3(sph*1.7+3.));',
    '    float ph=dirx>.5?hash(vec2(0.,id.y)):hash(vec2(id.x,7.));',
    '    float pulse=pow(fract((dirx>.5?gp.x:gp.y)*.09-t*.32+ph*9.),14.);',
    '    float night=smoothstep(.12,-.25,dot(nrm,L))*smoothstep(0.,.1,z);',
    '    pc+=vec3(.12,.36,1.)*(max(tr,pad)*(.55+3.2*pulse)+tr2*1.3)*cl*night*uIntro;',
    '    float sl=smoothstep(-.25,.95,side); pc+=vec3(.3,.58,1.)*(exp(-(1.-r)*R/px*.11)*1.3+pow(1.-z,9.)*.35)*sl*(.45+.55*uIntro);',
    '    pc+=vec3(.85,.93,1.)*pow(lit,6.)*.9*uIntro;',
    '    col=mix(col,pc,inside);',
    '  }',
    // atmosphere outside the rim, strongest toward the star
    '  float ou=max(r-1.,0.)*R;',
    '  col+=vec3(.16,.38,1.)*exp(-ou*38.)*(.1+.9*smoothstep(-.5,1.,side))*(.35+.65*uIntro)*(1.-inside);',
    '  col+=vec3(.6,.8,1.)*exp(-ou*260.)*(.15+.85*smoothstep(-.3,1.,side))*(.4+.6*uIntro)*(1.-inside);',
    // a satellite on a higher orbit, drawing a laser trail behind it
    '  float ro=1.15; float orb=exp(-abs(r-ro)*R/px*.75);',
    '  float ang=atan(d.x,d.y); float head=-1.5+mod(t*.085,3.4);',
    '  float trail=exp((ang-head)*2.6)*step(ang,head)*smoothstep(-1.55,-1.25,ang)*(1.-inside);',
    '  col+=vec3(.3,.58,1.)*orb*(.035+trail)*uIntro;',
    '  vec2 sat=c+vec2(sin(head),cos(head))*ro*R; col+=vec3(.8,.9,1.)*exp(-length(uv-sat)/px*.45)*uIntro*step(head,1.85);',
    // the star rising over the rim: core, halo, horizontal streak and soft rays
    '  float I=uIntro*(1.+.05*sin(t*1.6)+.03*sin(t*3.7));',
    '  col+=vec3(.7,.85,1.)*exp(-ds*22.)*1.2*I;',
    '  col+=vec3(.2,.45,1.)*exp(-ds*4.2)*.5*I;',
    '  col+=vec3(.35,.62,1.)*exp(-abs(dv.y)/px*.08)*exp(-abs(dv.x)*1.6)*.8*I;',
    '  col+=vec3(1.)*exp(-ds/px*.18)*1.5*I;',
    '  float a=atan(dv.y,dv.x); col+=vec3(.45,.68,1.)*pow(noise(vec2(a*7.,t*.15)),5.)*exp(-ds*6.)*.7*I;',
    '  col*=1.-.32*dot(uv*vec2(.55,1.),uv*vec2(.55,1.));',
    '  col=1.-exp(-col*1.6);',
    '  col+=(hash(gl_FragCoord.xy+fract(t))-.5)/255.;',
    '  gl_FragColor=vec4(col,1.);',
    '}'
  ].join('\n');
  var VS = 'attribute vec2 p; void main(){ gl_Position = vec4(p, 0., 1.); }';

  function shader(type, src) {
    var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { if (window.console) console.warn('Scene shader:', gl.getShaderInfoLog(s)); return null; }
    return s;
  }
  var v = shader(gl.VERTEX_SHADER, VS), f = shader(gl.FRAGMENT_SHADER, FS);
  if (!v || !f) return;
  var prog = gl.createProgram(); gl.attachShader(prog, v); gl.attachShader(prog, f); gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); // one triangle covers the screen
  var loc = gl.getAttribLocation(prog, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  var U = {}; ['uRes', 'uTime', 'uMouse', 'uScroll', 'uIntro', 'uPlanet', 'uSun'].forEach(function (n) { U[n] = gl.getUniformLocation(prog, n); });

  var W = 0, H = 0, planet = [0, -.8, .7], sun = .8, quality = 1;
  function resize() {
    var w = host.clientWidth, h = host.clientHeight; if (!w || !h) return;
    // cap the pixel count so slower laptops and phones keep up; touch screens draw at 1x, the soft nebula hides it
    var s = (finePointer ? Math.min(window.devicePixelRatio || 1, 1.5) : 1) * Math.sqrt(quality), cap = 1.5e6;
    if (w * h * s * s > cap) s = Math.sqrt(cap / (w * h));
    W = Math.round(w * s); H = Math.round(h * s); cv.width = W; cv.height = H; gl.viewport(0, 0, W, H);
    var a = w / h;
    // wide screens: a big planet low in the frame, the star on its upper right; tall phones: a smaller planet, star near the edge
    if (a >= 1.15) { planet = [.18, -.86, .68]; sun = .5; }
    else if (a >= .8) { planet = [.1, -.78, .55]; sun = .5; }
    else { planet = [0, -.62, .4]; sun = .42; }
    if (!running) draw();
  }

  var t0 = performance.now(), mouse = [0, 0], target = [0, 0], intro = still ? 1 : 0, scroll = 0, running = false, last = 0;
  var fps = finePointer ? 60 : 30, shown = false;
  function draw(now) {
    now = now || performance.now();
    var t = still ? 42 : 20 + (now - t0) / 1000;
    if (!still) intro = Math.min(1, intro + 0.012 * (fps === 60 ? 1 : 2));
    mouse[0] += (target[0] - mouse[0]) * .045; mouse[1] += (target[1] - mouse[1]) * .045;
    var y = window.scrollY || window.pageYOffset; scroll = Math.min(1, y / (host.clientHeight || 1));
    gl.uniform2f(U.uRes, W, H); gl.uniform1f(U.uTime, t); gl.uniform2f(U.uMouse, mouse[0], mouse[1]);
    gl.uniform1f(U.uScroll, still ? 0 : scroll); gl.uniform1f(U.uIntro, 1 - Math.pow(1 - intro, 3));
    gl.uniform3f(U.uPlanet, planet[0], planet[1], planet[2]); gl.uniform1f(U.uSun, sun);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (!shown) { shown = true; host.classList.add('live'); }
  }
  // if frames come in slow, draw fewer pixels (down to about a third of them)
  var slow = 0, seen = 0;
  function loop(now) {
    if (!running) return;
    requestAnimationFrame(loop);
    var dt = now - last;
    if (dt < 1000 / fps - 2) return;
    if (last && dt < 200) { seen++; if (dt > 1000 / fps * 1.45) slow++; }
    if (seen >= 40) { if (slow > 20 && quality > .35) { quality *= .7; resize(); } seen = slow = 0; }
    last = now; draw(now);
  }
  function start() { if (running || still) return; running = true; last = 0; requestAnimationFrame(loop); }
  function stop() { running = false; }

  resize();
  window.addEventListener('resize', resize);
  if (still) { draw(); return; }
  if (finePointer) window.addEventListener('pointermove', function (e) {
    target[0] = (e.clientX / window.innerWidth - .5) * 2; target[1] = -(e.clientY / window.innerHeight - .5) * 2;
  }, { passive: true });
  if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { if (es[0].isIntersecting && !document.hidden) start(); else stop(); }).observe(host);
  else start();
  document.addEventListener('visibilitychange', function () { if (document.hidden) stop(); else if (host.getBoundingClientRect().bottom > 0) start(); });
  cv.addEventListener('webglcontextlost', function (e) { e.preventDefault(); stop(); host.classList.remove('live'); });
})();

// scroll reveals: headings unblur and their laser rules draw, rows wipe in, the route lights stop by stop
(function () {
  if (still || !('IntersectionObserver' in window)) return;
  var groups = [
    ['main h2', 0], ['.reasons li', .12], ['.diag li', .08], ['.svc li', .07], ['.gallery figure', .06],
    ['.route', 0], ['.feat', 0], ['.mock', 0], ['.radar', 0], ['.faq', 0], ['.ways li', .08], ['.cform', .1], ['.lead', 0], ['.head-row .sub', .1]
  ];
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -12% 0px' });
  groups.forEach(function (g) {
    [].slice.call(document.querySelectorAll(g[0])).forEach(function (el, i, all) {
      if (el.closest('.cosmos')) return;
      var r = el.getBoundingClientRect();
      if (r.top < window.innerHeight * .88 && r.bottom > 0) return; // already on screen: leave it as it is
      if (g[1]) el.style.setProperty('--d', (Math.min(i % 6, 5) * g[1]).toFixed(2) + 's');
      el.classList.add('rv'); io.observe(el);
    });
  });
  // the route's stops light up one after another once its line is drawn
  [].slice.call(document.querySelectorAll('.route .node')).forEach(function (n, i) { n.style.setProperty('--d', (0.5 + i * .55) + 's'); });
})();

// the CafeOS panel turns a little toward the pointer
(function () {
  var mock = document.querySelector('.mock');
  if (!mock || still || !finePointer) return;
  mock.addEventListener('pointermove', function (e) {
    var r = mock.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
    mock.style.setProperty('--ry', (x * 8).toFixed(2) + 'deg'); mock.style.setProperty('--rx', (-y * 6).toFixed(2) + 'deg');
  });
  mock.addEventListener('pointerleave', function () { mock.style.removeProperty('--ry'); mock.style.removeProperty('--rx'); });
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
