// Real 3D phones for the home page: the iPhones sit still and face-on, except the Compare one, which
// turns to landscape as it scrolls past, and an iPhone Duo that unfolds as you scroll through its section.
// Built to /device3d.js by scripts/build-3d.sh (three@0.187.0 + esbuild).
// Everything is drawn by one WebGL renderer and copied into each figure's canvas. The <img> in each
// figure stays as the fallback (no WebGL) and as the accessible description.
import {
  WebGLRenderer, Scene, PerspectiveCamera, Group, Mesh, Shape, ExtrudeGeometry, ShapeGeometry,
  MeshPhysicalMaterial, MeshBasicMaterial, TextureLoader, SRGBColorSpace, PMREMGenerator,
  DirectionalLight, ACESFilmicToneMapping, Color, Box3, Vector3, ShaderChunk, CylinderGeometry, CircleGeometry
} from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

let renderer;
try {
  renderer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
} catch (e) {
  renderer = null;
}

if (renderer && renderer.getContext()) start();

function start() {
  renderer.setPixelRatio(1);
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.setClearColor(0x000000, 0);

  const pmrem = new PMREMGenerator(renderer);
  const envMap = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  const loader = new TextureLoader();
  const maxAniso = renderer.capabilities.getMaxAnisotropy();

  // ---------- materials ----------
  const metal = new MeshPhysicalMaterial({ metalness: 1, roughness: 0.3, clearcoat: 0.4, clearcoatRoughness: 0.2, envMapIntensity: 1.1 });
  const glass = new MeshPhysicalMaterial({ color: 0x050607, metalness: 0, roughness: 0.12, clearcoat: 1, envMapIntensity: 0.6 });
  const ink = new MeshBasicMaterial({ color: 0x000000 });
  // The Duo: mirror-polished grade 5 titanium, with a micro-blasted titanium hinge cover.
  const polished = new MeshPhysicalMaterial({ metalness: 1, roughness: 0.08, clearcoat: 1, clearcoatRoughness: 0.05, envMapIntensity: 1.2 });
  const blasted = new MeshPhysicalMaterial({ metalness: 1, roughness: 0.58, envMapIntensity: 1 });

  function frameColour() {
    const root = document.documentElement;
    const dark = root.dataset.theme ? root.dataset.theme === 'dark' : window.matchMedia('(prefers-color-scheme: dark)').matches;
    // Silver titanium on the light page, graphite on the dark one.
    metal.color = new Color(dark ? 0x4a4f55 : 0xd9d6d0);
    metal.roughness = dark ? 0.34 : 0.28;
    // Star White and Night Sky.
    polished.color = new Color(dark ? 0x3d4148 : 0xe4e1dc);
    blasted.color = new Color(dark ? 0x4a4e55 : 0xcfccc6);
  }
  frameColour();

  // ---------- geometry helpers (millimetres) ----------
  // Rounded rectangle centred on 0,0 with its own radius per corner: [top-left, top-right, bottom-right, bottom-left].
  function rounded(w, h, r) {
    const [tl, tr, br, bl] = Array.isArray(r) ? r : [r, r, r, r];
    const x = -w / 2, y = -h / 2;
    const s = new Shape();
    s.moveTo(x + bl, y);
    s.lineTo(x + w - br, y);
    s.quadraticCurveTo(x + w, y, x + w, y + br);
    s.lineTo(x + w, y + h - tr);
    s.quadraticCurveTo(x + w, y + h, x + w - tr, y + h);
    s.lineTo(x + tl, y + h);
    s.quadraticCurveTo(x, y + h, x, y + h - tl);
    s.lineTo(x, y + bl);
    s.quadraticCurveTo(x, y, x + bl, y);
    return s;
  }
  // A slab with softly rounded edges, centred on z = 0. Group 0 is the faces (glass), group 1 the sides (metal).
  function slab(w, h, r, depth, bevel) {
    const inner = Array.isArray(r) ? r.map((v) => Math.max(0.2, v - bevel)) : Math.max(0.2, r - bevel);
    const g = new ExtrudeGeometry(rounded(w - 2 * bevel, h - 2 * bevel, inner), {
      depth: depth - 2 * bevel, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel,
      bevelSegments: 8, curveSegments: 28
    });
    g.translate(0, 0, -(depth - 2 * bevel) / 2);
    return new Mesh(g, [glass, metal]);
  }
  // A flat screen whose texture covers the region u0..u1 of the image.
  function screen(w, h, r, u0 = 0, u1 = 1) {
    const g = new ShapeGeometry(rounded(w, h, r), 40);
    const pos = g.attributes.position, uv = g.attributes.uv;
    for (let i = 0; i < pos.count; i++) {
      uv.setXY(i, u0 + ((pos.getX(i) + w / 2) / w) * (u1 - u0), (pos.getY(i) + h / 2) / h);
    }
    return g;
  }
  function textureFrom(img, mesh) {
    const url = img.getAttribute('src');
    if (mesh.userData.url === url) return;
    mesh.userData.url = url;
    loader.load(url, (tex) => {
      if (mesh.userData.url !== url) { tex.dispose(); return; } // a newer image (theme switch) was asked for
      tex.colorSpace = SRGBColorSpace;
      tex.anisotropy = maxAniso;
      if (mesh.material.map) mesh.material.map.dispose();
      mesh.material.map = tex;
      mesh.material.needsUpdate = true;
      mesh.visible = true;
      wake();
    });
  }
  function screenMaterial() { return new MeshBasicMaterial({ toneMapped: false }); }
  // A screen material that can blur its picture (by sampling a softer mip level), shared blur uniform.
  const blur = { value: 0 };
  function blurryScreen(params, u = blur) {
    const mat = new MeshBasicMaterial({ toneMapped: false, ...params });
    mat.onBeforeCompile = (shader) => {
      shader.uniforms.uBlur = u;
      shader.fragmentShader = 'uniform float uBlur;\n' + shader.fragmentShader.replace(
        '#include <map_fragment>',
        ShaderChunk.map_fragment.replace('texture2D( map, vMapUv )', 'texture2D( map, vMapUv, uBlur )')
      );
    };
    return mat;
  }

  function stage() {
    const scene = new Scene();
    scene.environment = envMap;
    const key = new DirectionalLight(0xffffff, 1.4);
    key.position.set(-120, 220, 260);
    scene.add(key);
    return scene;
  }

  // ---------- iPhone 17 Pro, 71.9 × 150 × 8.75 mm ----------
  function iphone() {
    const W = 71.9, H = 150, D = 8.75;
    const g = new Group();
    g.add(slab(W, H, 12.6, D, 1.6));
    const sw = 67.0, sh = 145.6;
    const display = new Mesh(screen(sw, sh, 10.6), screenMaterial());
    display.position.z = D / 2 + 0.02;
    display.visible = false;
    g.add(display);
    const island = new Mesh(new ShapeGeometry(rounded(20.8, 6.2, 3.1), 24), ink);
    island.position.set(0, sh / 2 - 4.9, D / 2 + 0.04);
    g.add(island);
    // Buttons: action and volume on the left, side button on the right.
    const button = (x, y, len) => {
      const b = slab(1.4, len, 0.65, 3.2, 0.5);
      b.material = metal;
      b.rotation.y = Math.PI / 2;
      b.position.set(x, y, 0);
      g.add(b);
    };
    button(-W / 2 - 0.25, 44, 8);
    button(-W / 2 - 0.25, 28, 15);
    button(-W / 2 - 0.25, 10, 15);
    button(W / 2 + 0.25, 24, 20);
    return { group: g, display, size: [W, H] };
  }

  // ---------- iPhone Duo, from Apple's specs: open 164.6 × 117.8 × 5.2 mm, closed 84.1 × 117.8 × 11.3 mm ----------
  // Shapes from Xcode's iPhone Duo device profile (1 pt ≈ 0.166 mm): the open inner display is a rounded
  // rectangle (radius 55 pt); folded, the outer display is a "D", square along the spine (8 pt) and round on
  // the free edge (59 pt), with a punch-hole camera top right. The hinge is on the left when it faces you,
  // so the left half is the one that swings.
  function duo() {
    const PT = 0.166;
    const H = 117.8, T = 5.2, gap = 0.9;
    const halfW = 164.6 / 2, sh = 111.1, sw = 157.8 / 2; // the inner display runs right up to the fold
    const R_SCREEN = 55 * PT, R_BODY = R_SCREEN + 3.2, R_SPINE = 0.4;
    const z0 = T / 2 + gap / 2;
    const device = new Group();
    const inset = halfW / 2 - sw / 2; // screen offset towards the fold

    // Right half: stays put.
    const right = new Group();
    right.position.x = halfW / 2;
    const rightBody = slab(halfW, H, [R_SPINE, R_BODY, R_BODY, R_SPINE], T, 1.4);
    rightBody.material = [glass, polished];
    right.add(rightBody);
    const innerR = new Mesh(screen(sw, sh, [0, R_SCREEN, R_SCREEN, 0], 0.5, 1), screenMaterial());
    innerR.position.set(-inset, 0, T / 2 + 0.02);
    right.add(innerR);
    device.add(right);

    // Left half: swings on the hinge and closes over the right half.
    const hinge = new Group();
    hinge.position.set(0, 0, z0);
    const left = new Group();
    left.position.set(-halfW / 2, 0, -z0);
    const leftBody = slab(halfW, H, [R_BODY, R_SPINE, R_SPINE, R_BODY], T, 1.4);
    leftBody.material = [glass, polished];
    left.add(leftBody);
    const innerL = new Mesh(screen(sw, sh, [R_SCREEN, 0, 0, R_SCREEN], 0, 0.5), screenMaterial());
    innerL.position.set(inset, 0, T / 2 + 0.02);
    left.add(innerL);
    // The outer display on the back of the left half: once folded it faces the viewer, spine on the left.
    const outerW = 466 * PT, outerH = 678 * PT;
    const outer = new Mesh(screen(outerW, outerH, [8 * PT, 59 * PT, 59 * PT, 8 * PT]), blurryScreen());
    outer.rotation.y = Math.PI;
    outer.position.set(0, 0, -T / 2 - 0.02);
    outer.visible = false;
    const camera = new Mesh(new CircleGeometry(1.7, 32), ink);
    camera.position.set(outerW / 2 - 4.6, outerH / 2 - 4.6, 0.02);
    outer.add(camera);
    left.add(outer);
    hinge.add(left);
    device.add(hinge);

    // Spine: a group at the hinge that turns half as far as the swinging half, so whatever it holds
    // stays centred on the crease. It carries a dark strip just behind the display (nothing shows
    // through the fold at any angle) and the hinge cover, which sits behind the halves when open
    // and forms the spine when closed, making the closed phone 84.1 mm wide.
    const spine = new Group();
    spine.position.set(0, 0, z0);
    // Behind the display at the fold: a strip showing the app's own fold column (u = 0.5), so the
    // screen reads as one panel at every angle, and a glass strip behind it for the bezel band.
    const crease = new Mesh(screen(3, sh, 0.2, 0.5, 0.5), screenMaterial());
    crease.position.z = (T / 2 + 0.004) - z0;
    const creaseOver = new Mesh(crease.geometry, screenMaterial());
    creaseOver.position.z = (T / 2 + 0.008) - z0;
    const bezelStrip = new Mesh(new ShapeGeometry(rounded(3, H - 2 * 1.4 - 0.4, 0.2), 4), glass);
    bezelStrip.position.z = (T / 2 - 0.04) - z0;
    spine.add(crease, creaseOver, bezelStrip);
    const COVER_E = 1.8, COVER_HALF = T + gap / 2; // reach past the spine, and half the closed thickness
    const cover = new Mesh(new CylinderGeometry(1, 1, H - 2 * R_SPINE - 1, 48), blasted);
    cover.scale.set(COVER_HALF, 1, COVER_E);
    spine.add(cover);
    device.add(spine);
    // phi: the spine's turn, half the hinge angle (0 open, PI/2 closed).
    function setSpine(phi) {
      spine.rotation.y = phi;
      const closed = phi / (Math.PI / 2);
      const behind = z0 + T / 2 + COVER_E + 0.2; // far enough back to hide behind the open halves
      cover.position.z = -behind * (1 - closed);
    }
    return { device, hinge, halfW, H, inner: [innerL, innerR], crease: [crease, creaseOver], outer, setSpine };
  }


  // ---------- Duo hinge frames ----------
  const HINGE = [110, 120, 130, 140, 150, 160, 170, 180];
  const hingeTex = {};
  function themeNow() {
    const root = document.documentElement;
    return (root.dataset.theme || (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'));
  }
  function preloadHinge() {
    const theme = themeNow();
    HINGE.forEach((a) => preloadOne(theme, a));
  }
  function preloadOne(theme, a) {
    {
      const key = theme + '-' + a;
      if (hingeTex[key]) return;
      hingeTex[key] = 'loading';
      loader.load('/img/duo-hinge/' + key + '.webp', (tex) => {
        tex.colorSpace = SRGBColorSpace;
        tex.anisotropy = maxAniso;
        hingeTex[key] = tex;
        wake();
      }, undefined, () => { hingeTex[key] = 'missing'; });
    }
  }
  function hingeFrame(i) {
    const t = hingeTex[themeNow() + '-' + HINGE[i]];
    return t && typeof t === 'object' ? t : null;
  }
  function setMap(mat, tex) {
    if (mat.map === tex) return;
    const had = !!mat.map;
    mat.map = tex;
    mat.color.set(tex ? 0xffffff : 0x050607);
    if (had !== !!tex) mat.needsUpdate = true;
  }
  // opening: degrees between the two halves. The inner screen stays dark until about 85°,
  // as on the phone, then shows the frame for that angle, blending into the next one.
  // opening: degrees between the halves. Below about 85° the inner screen is off: dark glass across the
  // whole display, fold included. It then fades up over 10°. The app draws one layout per 10°: while the hinge moves the two nearest
  // frames blend (under the blur), and at rest only the nearest one shows, as on the phone.
  function showHinge(m, opening) {
    const on = opening >= 85;
    m.bases.forEach((mesh) => { mesh.material = on ? m.matA : glass; });
    m.overs.forEach((mesh) => { mesh.visible = on; });
    if (!on) return;
    const f = Math.min(HINGE.length - 1, Math.max(0, (opening - HINGE[0]) / 10));
    const settled = m.blur < 0.3;
    const i = settled ? Math.round(f) : Math.floor(f), frac = settled ? 0 : f - i;
    const a = hingeFrame(i), b = hingeFrame(Math.min(HINGE.length - 1, i + 1));
    setMap(m.matA, a);
    m.matA.color.setScalar(a ? Math.min(1, (opening - 85) / 10) : 0.02);
    if (b && frac > 0.001) { setMap(m.matB, b); m.matB.opacity = frac; } else { m.matB.opacity = 0; }
  }

  const box = new Box3(), centre = new Vector3(), extent = new Vector3();

  // ---------- views ----------
  const views = [];
  let running = false;

  function addView(figure, build, update) {
    const canvas = document.createElement('canvas');
    canvas.className = 'device-canvas';
    canvas.setAttribute('aria-hidden', 'true');
    figure.appendChild(canvas);
    figure.classList.add('is-3d');
    const ctx = canvas.getContext('2d');
    const scene = stage();
    const camera = new PerspectiveCamera(18, 1, 10, 6000); // a longer lens: less wide-angle distortion
    const model = build(scene);
    const view = { figure, canvas, ctx, scene, camera, model, update, visible: false, dirty: true, w: 0, h: 0 };
    new IntersectionObserver((entries) => {
      view.visible = entries[0].isIntersecting;
      if (view.visible) wake();
    }, { rootMargin: '200px' }).observe(figure);
    views.push(view);
    return view;
  }

  function size(view) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.round(view.canvas.clientWidth * dpr), h = Math.round(view.canvas.clientHeight * dpr);
    if (w !== view.w || h !== view.h) {
      view.w = view.canvas.width = w;
      view.h = view.canvas.height = h;
      view.camera.aspect = w / h;
      view.camera.updateProjectionMatrix();
      view.dirty = true;
    }
  }
  function fit(camera, width, height, margin) {
    const v = (camera.fov * Math.PI) / 180;
    const dist = Math.max(height * margin / (2 * Math.tan(v / 2)), (width * margin) / (2 * Math.tan(v / 2) * camera.aspect));
    camera.position.set(0, 0, dist);
    camera.lookAt(0, 0, 0);
  }

  // Ease the shown state towards the scroll target, so scrolling never jerks the phone.
  function damp(current, target, k, dt) { return target + (current - target) * Math.exp(-k * dt); }


  // iPhones in the feature sections: still and facing the viewer, except one that turns to landscape.
  const turnTex = {};
  function landscapeTexture(figure) {
    const dark = themeNow() === 'dark';
    const url = dark ? figure.dataset.landscapeDark : figure.dataset.landscape;
    if (!turnTex[url]) {
      turnTex[url] = 'loading';
      loader.load(url, (tex) => {
        tex.colorSpace = SRGBColorSpace;
        tex.anisotropy = maxAniso;
        // The phone lies on its side, so the landscape picture is turned a quarter onto the portrait screen.
        tex.center.set(0.5, 0.5);
        tex.rotation = -Math.PI / 2;
        turnTex[url] = tex;
        wake();
      }, undefined, () => { turnTex[url] = 'missing'; });
    }
    const t = turnTex[url];
    return t && typeof t === 'object' ? t : null;
  }
  // Only wide layouts turn the Compare phone; on the phone breakpoint it stays upright like the others.
  const wideLayout = window.matchMedia('(min-width: 52.01rem)');
  wideLayout.addEventListener('change', () => wake());
  document.querySelectorAll('.feature .phone').forEach((figure) => {
    const img = figure.querySelector('img');
    const turns = 'landscape' in figure.dataset;
    const ub = { value: 0 };
    addView(figure, (scene) => {
      const p = iphone();
      scene.add(p.group);
      if (turns) {
        p.display.material = blurryScreen({}, ub);
        p.over = new Mesh(p.display.geometry, blurryScreen({ transparent: true, opacity: 0, depthWrite: false }, ub));
        p.over.position.copy(p.display.position);
        p.over.position.z += 0.01;
        p.group.add(p.over);
        p.turn = 0;
        p.blur = 0;
      }
      textureFrom(img, p.display);
      new MutationObserver(() => textureFrom(img, p.display)).observe(img, { attributes: true, attributeFilter: ['src'] });
      return p;
    }, (view, dt) => {
      const m = view.model;
      if (!turns) {
        fit(view.camera, m.size[0] * 1.08, m.size[1], 1.06);
        return false;
      }
      // Turn to landscape as the phone rises through the middle of the screen.
      const r = view.figure.getBoundingClientRect();
      const vh = window.innerHeight;
      const t = !wideLayout.matches ? 0 : reduceMotion ? 1 : Math.min(1, Math.max(0, (0.72 * vh - (r.top + r.height / 2)) / (0.36 * vh)));
      const eased = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      const turn = damp(m.turn, eased, 7, dt);
      const speed = Math.abs(turn - m.turn) / Math.max(dt, 1e-3);
      const moving = Math.abs(turn - m.turn) > 1e-4 || m.blur > 0.02;
      m.turn = turn;
      const angle = turn * Math.PI / 2;
      m.group.rotation.set(0, 0, angle); // turned left: Dynamic Island on the left
      // Halfway round, the app re-lays out for landscape: cross-fade to it, softened by blur.
      const swap = Math.min(1, Math.max(0, (turn - 0.35) / 0.3));
      const land = landscapeTexture(view.figure);
      if (land && m.over.material.map !== land) { m.over.material.map = land; m.over.material.needsUpdate = true; }
      m.over.material.opacity = land ? swap : 0;
      m.blur = damp(m.blur, Math.min(3, speed * 1.5) + 3 * Math.sin(Math.PI * swap), 10, dt);
      ub.value = m.blur;
      const c = Math.abs(Math.cos(angle)), sn = Math.abs(Math.sin(angle));
      const [W, H] = m.size;
      fit(view.camera, (W * c + H * sn) * 1.08, W * sn + H * c, 1.06);
      return moving;
    });
  });

  // The Duo.
  const duoSection = document.getElementById('duo');
  if (duoSection) {
    const figure = duoSection.querySelector('.duo-stage');
    const innerImg = duoSection.querySelector('img.duo-inner');
    const outerImg = duoSection.querySelector('img.duo-outer');
    const track = duoSection.querySelector('.duo-track');
    const steps = duoSection.querySelectorAll('.duo-steps li');
    if (!reduceMotion) duoSection.classList.add('is-scrolly');
    const OPEN_HALF = Math.PI * 0.42; // about 105° between the halves
    const span = (p, a, b) => Math.min(1, Math.max(0, (p - a) / (b - a)));
    const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

    addView(figure, (scene) => {
      const d = duo();
      scene.add(d.device);
      // The inner screen plays the app's own unfold: captures of the Duo simulator at each hinge
      // angle (img/duo-hinge/<theme>-<angle>.webp). 20°–110° is one layout; from 120° the pages close up.
      const matA = blurryScreen({ color: 0x050607 });
      const matB = blurryScreen({ transparent: true, opacity: 0, depthWrite: false });
      const bases = [], overs = [];
      d.inner.forEach((mesh) => {
        mesh.material = matA;
        const over = new Mesh(mesh.geometry, matB);
        over.position.copy(mesh.position);
        over.position.z += 0.01;
        mesh.parent.add(over);
        bases.push(mesh);
        overs.push(over);
      });
      d.crease[0].material = matA;
      d.crease[1].material = matB;
      bases.push(d.crease[0]);
      overs.push(d.crease[1]);
      new MutationObserver(() => { if (d.outer.userData.url) textureFrom(outerImg, d.outer); }).observe(outerImg, { attributes: true, attributeFilter: ['src'] });
      return { ...d, theta: reduceMotion ? 0 : Math.PI, blur: 0, matA, matB, bases, overs, loaded: false };
    }, (view, dt) => {
      const m = view.model;
      // The section is hidden on phones, so its frames load only once it is actually on screen.
      if (!m.loaded) { m.loaded = true; preloadHinge(); textureFrom(outerImg, m.outer); }
      let target = 0;
      if (!reduceMotion) {
        const r = track.getBoundingClientRect();
        const travel = r.height - window.innerHeight;
        const p = travel > 0 ? Math.min(1, Math.max(0, -r.top / travel)) : 1;
        // Folded, open to half, hold, open flat, hold.
        target = Math.PI - (Math.PI - OPEN_HALF) * ease(span(p, 0.1, 0.4)) - OPEN_HALF * ease(span(p, 0.55, 0.85));
      }
      const theta = damp(m.theta, target, 7, dt);
      // Blur the screen while the hinge moves, the way iOS softens the picture as it re-lays out.
      const speed = Math.abs(theta - m.theta) / Math.max(dt, 1e-3);
      const want = Math.min(3, speed * 1.5);
      m.blur = damp(m.blur, want, 10, dt);
      blur.value = m.blur;
      const moving = Math.abs(theta - m.theta) > 1e-4 || m.blur > 0.02;
      m.theta = theta;
      showHinge(m, 180 - (theta * 180) / Math.PI);
      m.hinge.rotation.y = theta;
      m.setSpine(theta / 2);
      // Turn the phone as it opens so both pages face the viewer equally, like an open book,
      // then keep whatever is visible centred and framed.
      m.device.rotation.set(0.06, -0.5 * theta * Math.sin(theta), 0);
      m.device.position.set(0, 0, 0);
      m.device.updateMatrixWorld(true);
      box.setFromObject(m.device);
      box.getCenter(centre);
      box.getSize(extent);
      m.device.position.set(-centre.x, -centre.y, -centre.z);
      fit(view.camera, Math.max(extent.x, m.halfW * 1.02), m.H, 1.12);
      const step = theta > Math.PI * 0.8 ? 0 : theta > Math.PI * 0.15 ? 1 : 2;
      steps.forEach((li, i) => li.classList.toggle('active', i === step));
      return moving;
    });
  }

  // ---------- loop: render only what is on screen and still moving ----------
  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    let busy = false;
    for (const view of views) {
      if (!view.visible) continue;
      size(view);
      if (!view.w || !view.h) continue;
      const moving = view.update(view, dt);
      if (moving || view.dirty) {
        renderer.setSize(view.w, view.h, false);
        renderer.render(view.scene, view.camera);
        view.ctx.clearRect(0, 0, view.w, view.h);
        view.ctx.drawImage(renderer.domElement, 0, 0);
        view.dirty = false;
      }
      busy = busy || moving;
    }
    if (busy) requestAnimationFrame(frame);
    else running = false;
  }
  function wake() {
    views.forEach((v) => { v.dirty = true; });
    if (!running) {
      running = true;
      last = performance.now();
      requestAnimationFrame(frame);
    }
  }
  window.addEventListener('scroll', () => { if (!running) { running = true; last = performance.now(); requestAnimationFrame(frame); } }, { passive: true });
  window.addEventListener('resize', wake);
  new MutationObserver(() => { frameColour(); preloadHinge(); wake(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { frameColour(); preloadHinge(); wake(); });
  wake();
}
