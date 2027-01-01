// MM PC Servis - the hero's repair bench, drawn live with three.js (vendor/three, MIT licence).
// Three podiums under neon light: precision screwdrivers, a laptop running a check, RAM with an M.2 SSD.
// Pointer: a piece lifts and its light turns blue; a click spins it and sends a ring across the floor;
// scrolling pulls the camera back. Without WebGL or module support the stage keeps its CSS picture.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

const host = document.querySelector('.stage');
const canvas = host && host.querySelector('canvas');
if (canvas) {
  try { build(); } catch (e) { if (window.console) console.warn('Stage:', e); }
}

function build() {
  // no animations: the device asks for less motion, or the visitor stopped them in the accessibility panel
  const isStill = () => matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.classList.contains('a11y-still');
  let still = isStill();
  const fine = matchMedia('(pointer: fine)').matches;
  const wideMq = matchMedia('(min-width: 961px)');
  const hero = host.closest('section') || host;
  const PINK = new THREE.Color(0xff3fd1), VIOLET = new THREE.Color(0x8b4dff), BLUE = new THREE.Color(0x45b4ff), WHITE = new THREE.Color(0xffffff);
  const GROUND = 0x0a0a0b, TAU = Math.PI * 2;
  const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const damp = (k, dt) => 1 - Math.exp(-k * dt);

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;
  const maxAniso = renderer.capabilities.getMaxAnisotropy();

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(GROUND);
  scene.fog = new THREE.Fog(GROUND, 17, 36);
  scene.environment = envMap();
  const camera = new THREE.PerspectiveCamera(30, 1, .1, 100);
  scene.add(new THREE.HemisphereLight(0x6a48a8, 0x080510, .55));

  const std = (o) => new THREE.MeshStandardMaterial(o);
  const M = {
    podium: std({ color: 0x1a1229, metalness: .75, roughness: .2, envMapIntensity: 1.8 }),
    top: std({ color: 0x2a2140, metalness: .35, roughness: .3, envMapIntensity: 1.4 }),
    chrome: std({ color: 0xeceaf4, metalness: 1, roughness: .13 }),
    pcb: std({ color: 0x16101f, metalness: .25, roughness: .6 }),
    chip: std({ color: 0x0c0b10, metalness: .35, roughness: .36 }),
    alu: std({ color: 0x272036, metalness: .86, roughness: .3 }),
    spreader: std({ color: 0x3c2468, metalness: .9, roughness: .3 }),
    rubber: std({ color: 0x1d1529, metalness: 0, roughness: .8, flatShading: true })
  };
  const handle = (c, e) => new THREE.MeshPhysicalMaterial({ color: c, emissive: e, emissiveIntensity: .8, roughness: .2, clearcoat: 1, clearcoatRoughness: .08 });
  const add = (parent, geo, mat, x, y, z) => { const m = new THREE.Mesh(geo, mat); m.position.set(x || 0, y || 0, z || 0); parent.add(m); return m; };

  // ---- canvas textures ----
  function tex(w, h, draw, srgb) {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const ctx = c.getContext('2d'); draw(ctx, w, h);
    const t = new THREE.CanvasTexture(c); if (srgb !== false) t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = maxAniso; t.userData.ctx = ctx; t.userData.redraw = () => { draw(ctx, w, h); t.needsUpdate = true; }; return t;
  }
  const grid = tex(256, 256, (x, w) => {
    x.fillStyle = '#120c1c'; x.fillRect(0, 0, w, w);
    x.strokeStyle = 'rgba(170, 120, 255, .16)'; x.lineWidth = 2;
    for (let i = 0; i < w; i += 64) { x.beginPath(); x.moveTo(i + 1, 0); x.lineTo(i + 1, w); x.moveTo(0, i + 1); x.lineTo(w, i + 1); x.stroke(); }
    x.strokeStyle = 'rgba(200, 150, 255, .3)'; x.strokeRect(1, 1, w, w);
  });
  grid.wrapS = grid.wrapT = THREE.RepeatWrapping; grid.repeat.set(24, 24);
  const glowTex = tex(256, 256, (x, w) => {
    const g = x.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
    [[0, 0], [.33, 0], [.4, 1], [.44, .4], [.62, .08], [1, 0]].forEach((s) => g.addColorStop(s[0], 'rgba(255,255,255,' + s[1] + ')'));
    x.fillStyle = g; x.fillRect(0, 0, w, w);
  });
  const dotTex = tex(64, 64, (x, w) => {
    const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.3, 'rgba(255,255,255,.5)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = g; x.fillRect(0, 0, w, w);
  });
  const hazeTex = tex(256, 128, (x, w, h) => {
    const g = x.createRadialGradient(w / 2, h * .72, 0, w / 2, h * .72, w * .5);
    g.addColorStop(0, 'rgba(139, 77, 255, .55)'); g.addColorStop(.45, 'rgba(255, 63, 209, .14)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    x.fillStyle = g; x.fillRect(0, 0, w, h);
    // fade out toward the floor line, so the floor does not cut it with a hard edge
    const f = x.createLinearGradient(0, 0, 0, h); f.addColorStop(0, '#000'); f.addColorStop(.7, '#000'); f.addColorStop(1, 'rgba(0,0,0,0)');
    x.globalCompositeOperation = 'destination-in'; x.fillStyle = f; x.fillRect(0, 0, w, h); x.globalCompositeOperation = 'source-over';
  });
  const rgbTex = tex(256, 4, (x, w, h) => {
    const g = x.createLinearGradient(0, 0, w, 0);
    ['#ff3fd1', '#8b4dff', '#45b4ff', '#8b4dff', '#ff3fd1'].forEach((c, i) => g.addColorStop(i / 4, c));
    x.fillStyle = g; x.fillRect(0, 0, w, h);
  });
  rgbTex.wrapS = THREE.RepeatWrapping;
  const pins = tex(256, 16, (x, w, h) => { x.fillStyle = '#e8bd62'; x.fillRect(0, 0, w, h); x.fillStyle = '#4a3410'; for (let i = 0; i < w; i += 5) x.fillRect(i, 0, 1.4, h); });
  const labels = [];
  const label = (w, h, text, size) => tex(w, h, (x) => {
    const g = x.createLinearGradient(0, 0, w, 0); g.addColorStop(0, '#1c1230'); g.addColorStop(1, '#0f0a1a');
    x.fillStyle = g; x.fillRect(0, 0, w, h);
    const s = x.createLinearGradient(0, 0, 0, h); s.addColorStop(0, '#ff3fd1'); s.addColorStop(1, '#8b4dff');
    x.fillStyle = s; x.fillRect(0, 0, h * .18, h);
    x.fillStyle = '#f2ecff'; x.font = '600 ' + size + 'px "JetBrains Mono", ui-monospace, monospace'; x.textBaseline = 'middle';
    x.fillText(text, h * .42, h / 2 + 1);
  });
  const keysTex = tex(512, 176, (x, w, h) => {
    x.fillStyle = '#100c18'; x.fillRect(0, 0, w, h);
    const cols = 14, kw = (w - 16) / cols, kh = (h - 16) / 5;
    x.shadowColor = 'rgba(160, 90, 255, .9)'; x.shadowBlur = 7;
    for (let r = 0; r < 5; r++) for (let c = 0; c < cols; c++) {
      let ww = kw - 4, xx = 8 + c * kw;
      if (r === 4) { if (c < 4 || c > 9) { } else if (c === 4) ww = kw * 6 - 4; else continue; }
      x.fillStyle = '#1e1830'; x.beginPath(); x.roundRect(xx + 2, 8 + r * kh + 2, ww, kh - 4, 4); x.fill();
    }
  });

  // the laptop screen: logo, a running check and a scan line
  const screenTex = tex(640, 400, () => {});
  const logoPath = new Path2D('M26 51h12M32 42v9M17 35V20l5.5 8 5.5-8v15M36 35V20l5.5 8 5.5-8v15');
  let diag0 = 0;
  function drawScreen(t) {
    const x = screenTex.userData.ctx, W = 640, H = 400;
    const bg = x.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#160c2c'); bg.addColorStop(1, '#07040f');
    x.fillStyle = bg; x.fillRect(0, 0, W, H);
    x.strokeStyle = 'rgba(160, 110, 255, .07)'; x.lineWidth = 1;
    for (let i = 0; i <= W; i += 32) { x.beginPath(); x.moveTo(i + .5, 0); x.lineTo(i + .5, H); x.stroke(); }
    for (let i = 0; i <= H; i += 32) { x.beginPath(); x.moveTo(0, i + .5); x.lineTo(W, i + .5); x.stroke(); }
    x.save(); x.translate(W / 2 - 80, 34); x.scale(2.5, 2.5);
    const lg = x.createLinearGradient(0, 0, 64, 64); lg.addColorStop(0, '#ff4fd8'); lg.addColorStop(1, '#6f8bff');
    x.strokeStyle = lg; x.lineWidth = 3.5; x.lineCap = 'round'; x.lineJoin = 'round';
    x.beginPath(); x.roundRect(10, 12, 44, 30, 4); x.stroke(); x.stroke(logoPath);
    x.restore();
    const p = Math.min(1, ((t - diag0) % 7) / 5);
    x.fillStyle = '#f2ecff'; x.font = '600 24px "JetBrains Mono", ui-monospace, monospace'; x.textAlign = 'center';
    x.fillText(screenTitle, W / 2, 236);
    x.fillStyle = 'rgba(255,255,255,.08)'; x.beginPath(); x.roundRect(110, 258, 420, 12, 6); x.fill();
    const bar = x.createLinearGradient(110, 0, 530, 0); bar.addColorStop(0, '#ff3fd1'); bar.addColorStop(.6, '#8b4dff'); bar.addColorStop(1, '#45b4ff');
    x.fillStyle = bar; x.beginPath(); x.roundRect(110, 258, Math.max(12, 420 * p), 12, 6); x.fill();
    x.font = '500 18px "JetBrains Mono", ui-monospace, monospace';
    ['CPU', 'RAM', 'SSD', 'TEMP'].forEach((n, i) => {
      const ok = p >= (i + 1) / 4, cx = 140 + i * 120;
      x.fillStyle = ok ? '#7ee3ff' : 'rgba(242,236,255,.45)'; x.fillText(n + (ok ? ' ✓' : ' …'), cx, 318);
    });
    x.fillStyle = 'rgba(242,236,255,.55)'; x.fillText(Math.round(p * 100) + '%', W / 2, 360);
    const sy = ((t * 140) % (H + 80)) - 40, sg = x.createLinearGradient(0, sy - 40, 0, sy);
    sg.addColorStop(0, 'rgba(69,180,255,0)'); sg.addColorStop(1, 'rgba(69,180,255,.22)');
    x.fillStyle = sg; x.fillRect(0, sy - 40, W, 40); x.fillStyle = 'rgba(160,220,255,.7)'; x.fillRect(0, sy, W, 2);
    screenTex.needsUpdate = true;
  }

  // ---- the room: a grid mat floor, haze behind, two far light bars ----
  const floor = add(scene, new THREE.PlaneGeometry(48, 48), std({ map: grid, roughness: .36, metalness: .6, transparent: true, opacity: .8 }));
  floor.rotation.x = -Math.PI / 2;
  const haze = add(scene, new THREE.PlaneGeometry(34, 15), new THREE.MeshBasicMaterial({ map: hazeTex, transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending }), 0, 7.5, -10);
  haze.renderOrder = 1;

  // ---- podiums ----
  const SPOTS = [
    { x: -2.8, z: .7, r: 1.0, h: .55, yaw: .35 },
    { x: 0, z: -.5, r: 1.25, h: .9, yaw: 0 },
    { x: 2.8, z: .7, r: 1.0, h: .55, yaw: -.35 }
  ];
  const world = new THREE.Group(); scene.add(world);
  const tags = [].slice.call(host.querySelectorAll('.plabel'));
  const screenTitle = (tags[1] && tags[1].querySelector('b') ? tags[1].querySelector('b').textContent : 'Diagnostics').toUpperCase();
  const beamV = 'varying vec2 vUv; varying vec3 vN; varying vec3 vV;\n' +
    'void main(){ vUv = uv; vec4 mv = modelViewMatrix * vec4(position, 1.); vV = -mv.xyz; vN = normalize(normalMatrix * normal); gl_Position = projectionMatrix * mv; }';
  const beamF = 'uniform vec3 uColor; uniform float uK; varying vec2 vUv; varying vec3 vN; varying vec3 vV;\n' +
    'void main(){ float f = abs(dot(normalize(vN), normalize(vV)));\n' +
    '  float a = pow(f, 2.4) * (.3 + .7 * smoothstep(0., .9, vUv.y)) * (1. - smoothstep(.86, 1., vUv.y)) * uK;\n' +
    '  gl_FragColor = vec4(uColor * a, 1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}';

  const pods = SPOTS.map((s, i) => {
    const g = new THREE.Group(); g.position.set(s.x, 0, s.z); world.add(g);
    add(g, new THREE.CylinderGeometry(s.r, s.r * 1.04, s.h, 72), M.podium, 0, s.h / 2, 0);
    add(g, new THREE.CylinderGeometry(s.r * .97, s.r * .97, .02, 72), M.top, 0, s.h + .01, 0);
    const ringMat = new THREE.MeshBasicMaterial({ color: PINK });
    const ring = add(g, new THREE.TorusGeometry(s.r * .995, .02, 8, 128), ringMat, 0, s.h, 0); ring.rotation.x = Math.PI / 2;
    const foot = add(g, new THREE.TorusGeometry(s.r * 1.04, .012, 6, 128), ringMat, 0, .03, 0); foot.rotation.x = Math.PI / 2;
    const glowMat = new THREE.MeshBasicMaterial({ map: glowTex, color: PINK, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
    const glow = add(scene, new THREE.PlaneGeometry(s.r * 5.1, s.r * 5.1), glowMat, s.x, .006, s.z); glow.rotation.x = -Math.PI / 2; glow.renderOrder = 1;
    const bh = 9.6 - s.h;
    const beamMat = new THREE.ShaderMaterial({ uniforms: { uColor: { value: PINK.clone() }, uK: { value: 0 } }, vertexShader: beamV, fragmentShader: beamF,
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
    const beam = add(scene, new THREE.CylinderGeometry(.14, s.r * .94, bh, 48, 1, true), beamMat, s.x, s.h + bh / 2, s.z); beam.renderOrder = 1;
    const spot = new THREE.SpotLight(0xffffff, 0, 18, .4, .75, 1.6);
    spot.position.set(s.x, 8.6, s.z + 1.4); spot.target.position.set(s.x, s.h, s.z); scene.add(spot, spot.target);
    const hit = add(scene, new THREE.CylinderGeometry(s.r * 1.08, s.r * 1.08, 3.6, 12), new THREE.MeshBasicMaterial(), s.x, 1.8, s.z);
    hit.visible = false; hit.userData.i = i;
    const item = new THREE.Group(); g.add(item);
    return { s, g, item, ringMat, glowMat, beamMat, spot, hit, tag: tags[i], k: 1, h: 0, flash: 0, spin: 0, spinCur: 0, y: 0, bob: 0, idle: () => 0 };
  });

  // left: two precision screwdrivers crossed over a few loose screws
  function screwdriver(mat, phillips) {
    const g = new THREE.Group();
    const prof = [[0, 0], [.045, 0], [.07, .03], [.098, .1], [.098, .68], [.09, .72], [.078, .74], [.078, .79], [.092, .8], [.092, .87], [.075, .9], [0, .9]].map((p) => new THREE.Vector2(p[0], p[1]));
    add(g, new THREE.LatheGeometry(prof, 40), mat);
    add(g, new THREE.CylinderGeometry(.104, .104, .4, 12), M.rubber, 0, .38, 0);
    add(g, new THREE.CylinderGeometry(.088, .088, .07, 32), M.chrome, 0, .835, 0);
    add(g, new THREE.CylinderGeometry(.045, .028, .08, 24), M.chrome, 0, -.03, 0);
    add(g, new THREE.CylinderGeometry(.022, .022, .86, 16), M.chrome, 0, -.48, 0);
    const tip = phillips ? add(g, new THREE.ConeGeometry(.026, .1, 4), M.chrome, 0, -.96, 0) : add(g, new THREE.BoxGeometry(.055, .1, .012), M.chrome, 0, -.96, 0);
    if (phillips) tip.rotation.x = Math.PI;
    return g;
  }
  {
    const p = pods[0], tools = new THREE.Group();
    const a = screwdriver(handle(0x8b4dff, 0x2a0d66), true); a.rotation.z = .62; a.position.z = .08;
    const b = screwdriver(handle(0xff3fd1, 0x4d0a3d), false); b.rotation.z = -.62; b.position.z = -.08;
    tools.add(a, b); p.item.add(tools);
    p.y = p.s.h + 1.2; p.k = 1.18; p.bob = .07; p.idle = (t) => Math.sin(t * .5) * .6;
    const screw = () => {
      const g = new THREE.Group();
      add(g, new THREE.CylinderGeometry(.055, .05, .03, 20), M.chrome);
      add(g, new THREE.BoxGeometry(.075, .012, .014), M.chip, 0, .016, 0);
      add(g, new THREE.BoxGeometry(.014, .012, .075), M.chip, 0, .016, 0);
      add(g, new THREE.CylinderGeometry(.02, .013, .15, 10), M.chrome, 0, -.09, 0);
      return g;
    };
    [[.45, .3, .4], [-.35, .5, 2.1], [.1, -.5, 4], [-.55, -.15, 5.3]].forEach((q) => {
      const s = screw(); s.rotation.set(0, q[2], Math.PI / 2); s.position.set(q[0], p.s.h + .07, q[1]); p.g.add(s);
    });
  }

  // centre: an open laptop running a check, in front of a neon hexagon
  {
    const p = pods[1], g = new THREE.Group();
    add(g, new RoundedBoxGeometry(2, .07, 1.36, 3, .03), M.alu, 0, .035, 0);
    const keys = add(g, new THREE.PlaneGeometry(1.78, .6), std({ map: keysTex, emissive: 0xffffff, emissiveMap: keysTex, emissiveIntensity: .9, roughness: .6, metalness: .2 }), 0, .072, -.2);
    keys.rotation.x = -Math.PI / 2;
    const pad = add(g, new THREE.PlaneGeometry(.62, .36), std({ color: 0x2e2642, metalness: .6, roughness: .32 }), 0, .072, .38); pad.rotation.x = -Math.PI / 2;
    const hinge = new THREE.Group(); hinge.position.set(0, .07, -.66); g.add(hinge);
    add(hinge, new RoundedBoxGeometry(2, 1.3, .045, 3, .02), M.alu, 0, .65, 0);
    const scr = new THREE.MeshBasicMaterial({ map: screenTex }); scr.color.setScalar(1.35);
    add(hinge, new THREE.PlaneGeometry(1.84, 1.13), scr, 0, .66, .024);
    hinge.rotation.x = -.26;
    g.position.z = .15; p.item.add(g); p.hinge = hinge;
    p.y = p.s.h + .02; p.k = 1.18; p.bob = 0; p.idle = (t) => Math.sin(t * .4) * .32;
    const hexGeo = (R, w) => {
      const shape = new THREE.Shape(), hole = new THREE.Path();
      for (let k = 0; k < 6; k++) {
        const a = Math.PI / 2 + k * Math.PI / 3, c = Math.cos(a), s = Math.sin(a);
        if (k) { shape.lineTo(c * R, s * R); hole.lineTo(c * (R - w), s * (R - w)); } else { shape.moveTo(c * R, s * R); hole.moveTo(c * (R - w), s * (R - w)); }
      }
      shape.holes.push(hole);
      const geo = new THREE.ShapeGeometry(shape), pos = geo.attributes.position, col = [], c = new THREE.Color();
      for (let i = 0; i < pos.count; i++) { const t = (pos.getY(i) / R + 1) / 2; c.copy(BLUE).lerp(VIOLET, smooth(0, .5, t)).lerp(PINK, smooth(.5, 1, t)); col.push(c.r, c.g, c.b); }
      geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
      return geo;
    };
    p.hexMat = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide });
    const hexIn = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, transparent: true, opacity: .35 });
    add(world, hexGeo(2.4, .055), p.hexMat, 0, 2.4, -1.85);
    add(world, hexGeo(2.14, .02), hexIn, 0, 2.4, -1.84);
  }

  // right: a RAM stick with a light bar, an M.2 SSD crossing in front of it
  {
    const p = pods[2], g = new THREE.Group(), ram = new THREE.Group(), ssd = new THREE.Group();
    add(ram, new THREE.BoxGeometry(2.1, .56, .024), M.pcb);
    add(ram, new RoundedBoxGeometry(2.02, .44, .07, 2, .012), M.spreader, 0, .07, 0);
    const bar = new THREE.MeshBasicMaterial({ map: rgbTex }); bar.color.setScalar(2.2);
    add(ram, new THREE.BoxGeometry(1.96, .05, .05), bar, 0, .315, 0);
    const ramTag = label(256, 56, 'DDR5', 30); labels.push(ramTag);
    add(ram, new THREE.PlaneGeometry(.9, .2), std({ map: ramTag, metalness: .3, roughness: .4 }), -.42, .07, .0365);
    const gold = std({ map: pins, metalness: 1, roughness: .3 });
    add(ram, new THREE.BoxGeometry(1.1, .08, .028), gold, -.45, -.24, 0);
    add(ram, new THREE.BoxGeometry(.8, .08, .028), gold, .6, -.24, 0);
    add(ssd, new THREE.BoxGeometry(1.5, .4, .018), M.pcb);
    add(ssd, new THREE.BoxGeometry(.24, .24, .03), M.chip, -.44, 0, .022);
    add(ssd, new THREE.BoxGeometry(.38, .28, .03), M.chip, -.08, 0, .022);
    add(ssd, new THREE.BoxGeometry(.38, .28, .03), M.chip, .36, 0, .022);
    const ssdTag = label(512, 140, 'M.2 NVMe SSD', 40); labels.push(ssdTag);
    add(ssd, new THREE.PlaneGeometry(1.08, .3), std({ map: ssdTag, metalness: .2, roughness: .45 }), .02, 0, .039);
    add(ssd, new THREE.BoxGeometry(.1, .36, .02), gold, -.74, 0, 0);
    ssd.position.set(.15, -.36, .32); ssd.rotation.set(-.2, -.25, .3);
    ram.rotation.z = -.12;
    g.add(ram, ssd); p.item.add(g); p.rgb = rgbTex;
    p.y = p.s.h + 1.0; p.k = 1.32; p.bob = .08; p.idle = (t) => Math.sin(t * .45 + 2) * .55;
  }

  // the mirror image under the floor (the floor is see-through), kept in step with the real one every frame
  const mirror = world.clone(); mirror.scale.y = -1; scene.add(mirror);
  const pairs = [], A = [], B = [];
  world.traverse((o) => A.push(o)); mirror.traverse((o) => B.push(o));
  for (let i = 1; i < A.length; i++) pairs.push([A[i], B[i]]);

  // dust drifting up through the light
  const N = fine ? 260 : 120, dust = new Float32Array(N * 3), speed = new Float32Array(N);
  for (let i = 0; i < N; i++) { dust[i * 3] = (Math.random() - .5) * 12; dust[i * 3 + 1] = Math.random() * 7; dust[i * 3 + 2] = (Math.random() - .5) * 6; speed[i] = .08 + Math.random() * .16; }
  const dustGeo = new THREE.BufferGeometry(); dustGeo.setAttribute('position', new THREE.BufferAttribute(dust, 3));
  const motes = new THREE.Points(dustGeo, new THREE.PointsMaterial({ size: .05, map: dotTex, color: 0xd2b4ff, transparent: true, opacity: .75, depthWrite: false, blending: THREE.AdditiveBlending }));
  motes.renderOrder = 1; scene.add(motes);

  // click rings that run across the floor
  const shocks = [0, 1, 2].map(() => {
    const m = add(scene, new THREE.RingGeometry(.97, 1, 96), new THREE.MeshBasicMaterial({ color: BLUE.clone().multiplyScalar(2.6), transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }), 0, .012, 0);
    m.rotation.x = -Math.PI / 2; m.visible = false; m.renderOrder = 2; return { m, life: 1, r: 1 };
  });

  // ---- bloom on desktops; phones draw straight to the screen ----
  let composer = null, bloom = null, bloomOn = false, quality = 1;
  if (fine) {
    const rt = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: renderer.capabilities.isWebGL2 ? 4 : 0 });
    composer = new EffectComposer(renderer, rt);
    composer.addPass(new RenderPass(scene, camera));
    bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), .85, .5, .8);
    composer.addPass(bloom);
    composer.addPass(new OutputPass());
    bloomOn = true;
  }

  // phones: pixels drawn per page pixel. It starts at 1.5 and gets sharper only while the phone keeps up (see the loop)
  const SHARP = [1.05, 1.5, 2, 2.5];
  let sharp = 1, tried = false, settled = false;
  let W = 0, H = 0, fitD = 16;
  function resize() {
    const w = host.clientWidth, h = host.clientHeight;
    if (!w || !h) return;
    W = w; H = h;
    const dpr = fine ? Math.min(window.devicePixelRatio || 1, 1.5) * quality : Math.min(window.devicePixelRatio || 1, SHARP[still ? 3 : sharp], Math.max(1.5, Math.sqrt(1.8e6 / (w * h)))); // large tablets stay at 1.5
    renderer.setPixelRatio(dpr); renderer.setSize(w, h, false);
    if (composer) { composer.setPixelRatio(dpr); composer.setSize(w, h); }
    // wide screens keep the text on the left, so the bench moves to the right part of the picture
    const wide = wideMq.matches, cx = wide ? w * .72 : w * .5, tw = wide ? w * .5 : w * .97;
    camera.setViewOffset(w, h, w / 2 - cx, 0, w, h);
    const tan = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    fitD = Math.max((wide ? 8.3 : 9.4) * h / (tw * 2 * tan), 5.9 / (.86 * 2 * tan));
    if (!running) frame(performance.now(), true);
  }

  // ---- input ----
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), mouse = { x: 0, y: 0, tx: 0, ty: 0 };
  let hovered = -1;
  function pick(e) {
    const r = canvas.getBoundingClientRect();
    ndc.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const hit = ray.intersectObjects(pods.map((p) => p.hit), false)[0];
    return hit ? hit.object.userData.i : -1;
  }
  function setHover(i) {
    if (i === hovered) return;
    hovered = i; canvas.classList.toggle('hot', i >= 0);
    pods.forEach((p, k) => { if (p.tag) p.tag.classList.toggle('on', k === i); });
    if (still) { pods.forEach((p, k) => { p.h = k === i ? 1 : 0; }); frame(performance.now(), true); }
  }
  canvas.addEventListener('pointermove', (e) => setHover(pick(e)));
  canvas.addEventListener('pointerleave', () => setHover(-1));
  canvas.addEventListener('click', (e) => {
    const i = pick(e); if (i < 0) return;
    const p = pods[i]; p.flash = 1;
    if (!still) {
      p.spin += TAU;
      const s = shocks.find((q) => q.life >= 1) || shocks[0];
      s.life = 0; s.r = p.s.r; s.m.visible = true; s.m.position.x = p.s.x; s.m.position.z = p.s.z;
    }
    if (i === 1) diag0 = clock;
    if (p.tag) { p.tag.classList.remove('ping'); void p.tag.offsetWidth; p.tag.classList.add('ping'); }
    if (still) frame(performance.now(), true);
  });
  if (fine) window.addEventListener('pointermove', (e) => { if (still) return; mouse.tx = e.clientX / innerWidth * 2 - 1; mouse.ty = -(e.clientY / innerHeight * 2 - 1); }, { passive: true });
  let scrollK = 0;
  const onScroll = () => { const r = hero.getBoundingClientRect(); scrollK = Math.min(1, Math.max(0, -r.top / (r.height || 1))); };
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();

  // ---- the frame ----
  const v = new THREE.Vector3(), col = new THREE.Color(), target = new THREE.Vector3();
  let clock = still ? 6 : 0, intro = still ? 1 : 0, last = 0, running = false, raf = 0, shown = false, screenAt = -1;
  function frame(now, once) {
    const dt = once ? 0 : Math.min(.05, Math.max(0, now - last) / 1000 || 0); last = now; // never negative: a busy start can hand over an older time, and the camera would fly off
    if (!still) { clock += dt; intro = Math.min(1, intro + dt / 2.6); }
    const t = clock, e = 1 - Math.pow(1 - intro, 3);
    mouse.x += (mouse.tx - mouse.x) * damp(2.5, dt); mouse.y += (mouse.ty - mouse.y) * damp(2.5, dt);
    const k = still ? 0 : scrollK, el = .2 + k * .14, dist = fitD * (1 + .22 * (1 - e)) * (1 + k * .2);
    target.set(0, 1.62 - k * .4, .1);
    camera.position.set(mouse.x * 1.4, target.y + Math.sin(el) * dist + mouse.y * .55, target.z + Math.cos(el) * dist);
    camera.lookAt(target);
    camera.updateMatrixWorld();

    pods.forEach((p, i) => {
      if (!still) p.h += ((hovered === i ? 1 : 0) - p.h) * damp(8, dt);
      p.flash = Math.max(0, p.flash - dt * 1.4);
      const lit = smooth(.12 + i * .16, .5 + i * .16, intro), blue = Math.max(p.h, p.flash);
      col.copy(PINK).lerp(BLUE, blue);
      p.ringMat.color.copy(col).multiplyScalar(2.6 * lit + .02);
      p.glowMat.color.copy(col).multiplyScalar((.95 + .45 * p.h) * lit);
      p.beamMat.uniforms.uColor.value.copy(col);
      p.beamMat.uniforms.uK.value = (.17 + .17 * p.h + .25 * p.flash) * lit * (still ? 1 : .94 + .06 * Math.sin(t * 2.3 + i * 1.7));
      p.spot.color.copy(col).lerp(WHITE, .6); p.spot.intensity = (70 + 50 * p.h) * lit;
      p.spinCur += (p.spin - p.spinCur) * damp(3.2, dt);
      const pop = smooth(.2 + i * .16, .75 + i * .16, intro);
      p.item.scale.setScalar(p.k * (.55 + .45 * pop) * (1 + .05 * p.h));
      p.item.position.y = p.y + (still ? 0 : Math.sin(t * 1.15 + i * 2.1) * p.bob) + (still ? 0 : .16 * p.h);
      p.item.rotation.y = p.s.yaw + (still ? 0 : p.idle(t)) + p.spinCur;
      if (p.hinge) p.hinge.rotation.x = -.26 - .14 * p.h;
      if (p.rgb) p.rgb.offset.x = t * .18;
      if (p.hexMat) p.hexMat.color.setScalar((1.7 + .35 * Math.sin(t * 1.4) + .6 * blue) * smooth(.05, .55, intro));
    });
    shocks.forEach((s) => {
      if (s.life >= 1) return;
      s.life = Math.min(1, s.life + dt / 1.1);
      s.m.scale.setScalar(s.r * (1.04 + s.life * 2.6)); s.m.material.opacity = Math.pow(1 - s.life, 1.6);
      if (s.life >= 1) s.m.visible = false;
    });
    if (!still) {
      for (let i = 0; i < N; i++) { const y = dust[i * 3 + 1] + speed[i] * dt; dust[i * 3 + 1] = y > 7 ? 0 : y; }
      dustGeo.attributes.position.needsUpdate = true;
    }
    if (t - screenAt > (fine ? 1 / 30 : 1 / 16) || once) { screenAt = t; drawScreen(t); }
    for (let i = 0; i < pairs.length; i++) { const a = pairs[i][0], b = pairs[i][1]; b.position.copy(a.position); b.quaternion.copy(a.quaternion); b.scale.copy(a.scale); }

    if (bloomOn) composer.render(); else renderer.render(scene, camera);

    // the labels sit on the floor in front of each podium
    pods.forEach((p) => {
      if (!p.tag) return;
      v.set(p.s.x, 0, p.s.z + p.s.r * 1.3).project(camera);
      p.tag.style.transform = 'translate(' + ((v.x * .5 + .5) * W).toFixed(1) + 'px,' + ((-v.y * .5 + .5) * H).toFixed(1) + 'px) translate(-50%, 0)';
    });
    if (!shown) { shown = true; host.classList.add('ready'); }
  }

  // slow frames: drop the bloom first, then draw fewer pixels. Phones: one step sharper after each smooth check; a step that slows
  // the phone down is taken back and not tried again
  let acc = 0, cnt = 0, windowSize = 30; // the first check comes quickly, so a slow GPU does not stutter through the intro
  const budget = fine ? 1000 / 60 : 1000 / 30;
  function loop(now) {
    if (!running) return;
    raf = requestAnimationFrame(loop);
    const gap = now - last;
    if (!fine && gap < budget - 3) return; // phones: 30 frames a second is plenty
    if (last && gap < 250) {
      acc += gap; cnt++;
      if (cnt === windowSize) {
        const slow = acc / cnt / budget;
        if (!fine) {
          if (sharp > 0 && (slow > 1.45 || (tried && !settled && slow > 1.15))) { sharp--; settled = tried; resize(); }
          else if (!settled && slow < 1.15 && SHARP[sharp] < (window.devicePixelRatio || 1) && sharp < SHARP.length - 1) { sharp++; tried = true; resize(); }
        } else if (slow > 1.45) {
          if (bloomOn) bloomOn = false;
          else if (quality > .7) { quality = .7; resize(); }
        }
        acc = cnt = 0; windowSize = !fine && !settled ? 45 : 90;
      }
    }
    frame(now);
  }
  function play() { if (running || still) return; running = true; last = performance.now(); raf = requestAnimationFrame(loop); }
  function pause() { running = false; cancelAnimationFrame(raf); }

  let onScreen = true;
  if ('ResizeObserver' in window) new ResizeObserver(resize).observe(host); else window.addEventListener('resize', resize);
  wideMq.addEventListener && wideMq.addEventListener('change', resize);
  resize();
  if ('IntersectionObserver' in window) new IntersectionObserver((es) => { onScreen = es[0].isIntersecting; if (onScreen && !document.hidden) play(); else pause(); }).observe(host);
  document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); else if (onScreen) play(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { labels.forEach((l) => l.userData.redraw()); drawScreen(clock); if (still) frame(performance.now(), true); });
  canvas.addEventListener('webglcontextlost', (ev) => { ev.preventDefault(); pause(); host.classList.remove('ready'); });
  window.addEventListener('a11y', () => { still = isStill(); if (still) { pause(); intro = 1; mouse.tx = mouse.ty = 0; frame(performance.now(), true); } else if (onScreen && !document.hidden) play(); });
  play();

  // reflections: a dark room lit by neon strips, so chrome and glossy plastic pick up the palette
  function envMap() {
    const env = new THREE.Scene(), box = new THREE.BoxGeometry(1, 1, 1);
    env.background = new THREE.Color(0x040208);
    const strip = (color, k, p, s) => { const m = new THREE.Mesh(box, new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(k) })); m.position.set(p[0], p[1], p[2]); m.scale.set(s[0], s[1], s[2]); env.add(m); };
    strip(0xffffff, 2.4, [0, 9, 0], [7, .2, 2.5]);
    strip(0xff3fd1, 5, [-9, 2.5, 1], [.2, 4, 9]);
    strip(0x8b4dff, 5, [9, 2.5, -1], [.2, 4, 9]);
    strip(0x45b4ff, 3.5, [0, 1.5, -10], [12, 1, .2]);
    strip(0xff3fd1, 2, [0, -2, 9], [12, .6, .2]);
    const pm = new THREE.PMREMGenerator(renderer), map = pm.fromScene(env, .03).texture;
    pm.dispose();
    return map;
  }
}
