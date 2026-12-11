import * as THREE from 'three';
import { Water } from 'three/examples/jsm/objects/Water.js';
import { Sky } from 'three/examples/jsm/objects/Sky.js';
import { parse as parseFont } from 'opentype.js';
import antonUrl from '@fontsource/anton/files/anton-latin-400-normal.woff?url';
import { buildIslands } from './islands';
import { createAvatarHologram } from './avatar';

/* ── Camera stops, one per chapter: F = what we look at, O = camera offset ── */
const STOPS = [
  { F: [0, 3.4, 0], O: [0, 1.6, 27], shift: 0 },
  { F: [-30, 2.6, -44], O: [15, 3.4, 19], shift: 5 },
  { F: [31, 3, -80], O: [-16, 4, 21], shift: 5 },
  { F: [-24, 4.2, -115], O: [13, 2.6, 18], shift: 4.5 },
  { F: [22, 4, -145], O: [-13, 2.4, 18], shift: 4.5 },
  { F: [-18, 4, -175], O: [13, 2.6, 18], shift: 4.5 },
  { F: [12, 5, -205], O: [-11, 1.6, 22], shift: 4.5 },
];

const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

// Tileable wave normal map, drawn in code so no image file is needed.
function makeWaterNormals() {
  const S = 256;
  const c = document.createElement('canvas');
  c.width = S;
  c.height = S;
  const ctx = c.getContext('2d');
  const img = ctx.createImageData(S, S);
  const waves = [];
  let seed = 3;
  const r = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  for (let i = 0; i < 14; i += 1) {
    waves.push({ kx: Math.floor(r() * 9) - 4, ky: Math.floor(r() * 9) - 4 || 1, amp: 0.4 + r(), ph: r() * Math.PI * 2 });
  }
  for (let y = 0; y < S; y += 1) {
    for (let x = 0; x < S; x += 1) {
      let dx = 0;
      let dy = 0;
      waves.forEach((w) => {
        const a = (2 * Math.PI * (w.kx * x + w.ky * y)) / S + w.ph;
        const d = Math.cos(a) * w.amp;
        dx += d * w.kx;
        dy += d * w.ky;
      });
      const n = new THREE.Vector3(-dx * 0.06, -dy * 0.06, 1).normalize();
      const i = (y * S + x) * 4;
      img.data[i] = (n.x * 0.5 + 0.5) * 255;
      img.data[i + 1] = (n.y * 0.5 + 0.5) * 255;
      img.data[i + 2] = (n.z * 0.5 + 0.5) * 255;
      img.data[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

// Turn a word into extruded 3D letters using the Anton font outlines.
function textGeometry(font, text, size, depth) {
  const path = font.getPath(text, 0, 0, size);
  const sp = new THREE.ShapePath();
  path.commands.forEach((c) => {
    if (c.type === 'M') sp.moveTo(c.x, -c.y);
    else if (c.type === 'L') sp.lineTo(c.x, -c.y);
    else if (c.type === 'Q') sp.quadraticCurveTo(c.x1, -c.y1, c.x, -c.y);
    else if (c.type === 'C') sp.bezierCurveTo(c.x1, -c.y1, c.x2, -c.y2, c.x, -c.y);
  });
  // Outer contours may be clockwise or not depending on the font format.
  let biggest = null;
  let area = 0;
  sp.subPaths.forEach((p) => {
    const pts = p.getPoints();
    const a = Math.abs(THREE.ShapeUtils.area(pts));
    if (a > area) {
      area = a;
      biggest = pts;
    }
  });
  const solidsAreCW = biggest ? THREE.ShapeUtils.isClockWise(biggest) : true;
  const shapes = sp.toShapes(!solidsAreCW);
  const geo = new THREE.ExtrudeGeometry(shapes, {
    depth,
    curveSegments: 6,
    bevelEnabled: true,
    bevelThickness: depth * 0.08,
    bevelSize: size * 0.012,
    bevelSegments: 2,
  });
  geo.computeBoundingBox();
  return geo;
}

export async function createWorld(canvas, { mobile = false, reduced = false, onHover } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: !mobile, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, mobile ? 1.25 : 1.6));
  renderer.setSize(window.innerWidth, window.innerHeight, false);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.62;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0xd88a6a, 90, 420);
  const camera = new THREE.PerspectiveCamera(mobile ? 62 : 48, window.innerWidth / window.innerHeight, 0.5, 4000);

  /* Sun + sky */
  const sun = new THREE.Vector3().setFromSphericalCoords(1, THREE.MathUtils.degToRad(90 - 3), THREE.MathUtils.degToRad(213));
  const sky = new Sky();
  sky.scale.setScalar(10000);
  const su = sky.material.uniforms;
  su.turbidity.value = 6;
  su.rayleigh.value = 1.9;
  su.mieCoefficient.value = 0.004;
  su.mieDirectionalG.value = 0.9;
  // tone the sky down so only the neon parts glow
  sky.material.fragmentShader = sky.material.fragmentShader.replace('EE = 1000.0', 'EE = 520.0');
  su.sunPosition.value.copy(sun);

  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  envScene.add(sky);
  const envRT = pmrem.fromScene(envScene);
  scene.add(sky);
  scene.environment = envRT.texture;

  /* Sea */
  const waterTex = makeWaterNormals();
  const water = new Water(new THREE.PlaneGeometry(6000, 6000), {
    textureWidth: mobile ? 256 : 512,
    textureHeight: mobile ? 256 : 512,
    waterNormals: waterTex,
    sunDirection: sun.clone().normalize(),
    sunColor: 0xffc49a,
    waterColor: 0x0a1822,
    distortionScale: 2.6,
    fog: true,
  });
  water.rotation.x = -Math.PI / 2;
  water.material.uniforms.size.value = 5;
  scene.add(water);

  /* Lights */
  scene.add(new THREE.HemisphereLight(0xffc7a0, 0x1a1420, 0.9));
  const sunLight = new THREE.DirectionalLight(0xffb27a, 2.2);
  sunLight.position.copy(sun).multiplyScalar(200);
  scene.add(sunLight);

  /* A dark mountain ridge on the horizon, like a bay */
  const ridge = (width, peak, seed, z, x, color) => {
    const s = new THREE.Shape();
    s.moveTo(-width / 2, -6);
    const steps = 90;
    for (let i = 0; i <= steps; i += 1) {
      const t = i / steps;
      const env = Math.sin(Math.PI * t) ** 0.7;
      const n = Math.sin(t * 9 + seed) * 0.5 + Math.sin(t * 23 + seed * 2) * 0.25 + Math.sin(t * 57 + seed * 3) * 0.12;
      s.lineTo(-width / 2 + t * width, Math.max(env * peak * (0.65 + n * 0.45), 0));
    }
    s.lineTo(width / 2, -6);
    const m = new THREE.Mesh(new THREE.ShapeGeometry(s), new THREE.MeshBasicMaterial({ color, fog: false }));
    m.position.set(x, 0, z);
    scene.add(m);
  };
  ridge(560, 95, 1.3, -700, -330, 0x1c1219);
  ridge(420, 55, 4.1, -760, 60, 0x2a1a22);
  ridge(380, 70, 2.2, -720, 420, 0x22151c);

  /* Name in the water */
  const fontBuf = await fetch(antonUrl).then((r) => r.arrayBuffer());
  const font = parseFont(fontBuf);
  const letterMat = new THREE.MeshStandardMaterial({
    color: 0xf4efe6,
    emissive: 0xffe2c4,
    emissiveIntensity: 0.95,
    roughness: 0.35,
    metalness: 0.1,
  });
  const nameGroup = new THREE.Group();
  const size = mobile ? 3.4 : 4.6;
  const gap = mobile ? 2.6 : 4.4;
  const words = ['KAPIL', 'GOYAL'].map((word) => {
    const geo = textGeometry(font, word, size, 0.9);
    const bb = geo.boundingBox;
    const mesh = new THREE.Mesh(geo, letterMat);
    nameGroup.add(mesh);
    return { mesh, w: bb.max.x - bb.min.x, h: bb.max.y - bb.min.y, minX: bb.min.x, minY: bb.min.y };
  });
  if (mobile) {
    // stacked and centred behind the hologram on phones
    const [a, b] = words;
    b.mesh.position.set(-b.w / 2 - b.minX, 5.6 - b.minY, -5);
    a.mesh.position.set(-a.w / 2 - a.minX, 5.6 + b.h + 0.5 - a.minY, -5);
  } else {
    const [a, b] = words;
    a.mesh.position.set(-gap - a.w - a.minX, 0.35 - a.minY, 0);
    b.mesh.position.set(gap - b.minX, 0.35 - b.minY, 0);
  }
  scene.add(nameGroup);

  /* Avatar hologram between the words */
  const hologram = createAvatarHologram({ height: mobile ? 3.6 : 5.2 });
  hologram.group.position.set(0, 0, mobile ? 4 : 0.6);
  scene.add(hologram.group);

  /* Islands + cables */
  const islands = buildIslands(scene, { mobile });


  /* Ripples on the water */
  const ripples = [];
  const rippleGeo = new THREE.RingGeometry(0.92, 1, 64);
  const raycaster = new THREE.Raycaster();
  const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.05);
  const ndc = new THREE.Vector2();
  const toNdc = (e) => ndc.set((e.clientX / window.innerWidth) * 2 - 1, -(e.clientY / window.innerHeight) * 2 + 1);
  const isUi = (el) => el?.closest?.('a, button, .panel, .copy-email, .learn-list, .topbar, input');

  const onClick = (e) => {
    if (isUi(e.target)) return;
    raycaster.setFromCamera(toNdc(e), camera);
    const hit = new THREE.Vector3();
    if (!raycaster.ray.intersectPlane(plane, hit)) return;
    for (let k = 0; k < 3; k += 1) {
      const mat = new THREE.MeshBasicMaterial({ color: 0xffd7b0, transparent: true, opacity: 0.9, side: THREE.DoubleSide, depthWrite: false, toneMapped: false });
      const ring = new THREE.Mesh(rippleGeo, mat);
      ring.rotation.x = -Math.PI / 2;
      ring.position.copy(hit).setY(0.08);
      ring.userData = { born: clock.elapsedTime + k * 0.25 };
      ring.scale.setScalar(0.01);
      scene.add(ring);
      ripples.push(ring);
    }
  };

  let hovered = null;
  const tmp = new THREE.Vector3();
  const onMove = (e) => {
    mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
    mouse.y = (e.clientY / window.innerHeight) * 2 - 1;
    if (!onHover || isUi(e.target)) {
      if (hovered) onHover?.(null);
      hovered = null;
      return;
    }
    raycaster.setFromCamera(toNdc(e), camera);
    const hits = raycaster.intersectObjects(islands.pickers, false);
    const next = hits[0]?.object.userData.island || null;
    hovered = next;
    if (!next) onHover(null);
  };
  window.addEventListener('pointerdown', onClick);
  window.addEventListener('pointermove', onMove);

  /* Scroll → which camera stop */
  const readScroll = () => {
    const els = document.querySelectorAll('[data-chapter]');
    const mid = window.innerHeight * 0.5;
    let t = 0;
    els.forEach((el, i) => {
      const r = el.getBoundingClientRect();
      if (r.top <= mid) {
        const f = Math.min(Math.max((mid - r.top) / Math.max(r.height, 1), 0), 1);
        const local = Math.min(Math.max((f - 0.6) / 0.4, 0), 1);
        t = i + (i < els.length - 1 ? local : 0);
      }
    });
    return Math.min(t, STOPS.length - 1);
  };

  const mouse = { x: 0, y: 0 };
  const look = { x: 0, y: 0 };
  let progress = 0;
  const clock = { elapsedTime: 0, last: performance.now() };
  const camPos = new THREE.Vector3();
  const camTarget = new THREE.Vector3();
  const F = new THREE.Vector3();
  const O = new THREE.Vector3();
  const right = new THREE.Vector3();
  const up = new THREE.Vector3(0, 1, 0);

  const placeCamera = (p) => {
    const k0 = Math.floor(p);
    const k1 = Math.min(k0 + 1, STOPS.length - 1);
    const e = easeInOut(p - k0);
    const a = STOPS[k0];
    const b = STOPS[k1];
    F.fromArray(a.F).lerp(tmp.fromArray(b.F), e);
    O.fromArray(a.O).lerp(tmp.fromArray(b.O), e);
    const shift = mobile ? 0 : a.shift + (b.shift - a.shift) * e;
    camPos.copy(F).add(O);
    camPos.y += Math.sin(Math.PI * (p - k0)) * 7; // rise while flying between islands
    right.subVectors(F, camPos).normalize().cross(up).normalize();
    camTarget.copy(F).addScaledVector(right, -shift);
    if (mobile) camTarget.y -= 2.4;
    camTarget.x += look.x * 1.6;
    camTarget.y -= look.y * 1.0;
    camera.position.copy(camPos);
    camera.lookAt(camTarget);
  };

  const resize = () => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    hologram.setViewport(h * renderer.getPixelRatio(), camera.fov);
  };
  window.addEventListener('resize', resize);
  hologram.setViewport(window.innerHeight * renderer.getPixelRatio(), camera.fov);

  let raf = 0;
  let running = false;
  const frame = () => {
    raf = requestAnimationFrame(frame);
    if (!running) return;
    const now = performance.now();
    const dt = Math.min((now - clock.last) / 1000, 0.05);
    clock.last = now;
    clock.elapsedTime += dt;
    const time = clock.elapsedTime;
    const motion = reduced ? 0 : 1;

    const target = readScroll();
    progress = reduced ? target : progress + (target - progress) * Math.min(dt * 2.4, 1);
    look.x += (mouse.x * motion - look.x) * 0.04;
    look.y += (mouse.y * motion - look.y) * 0.04;
    placeCamera(progress);

    water.material.uniforms.time.value += dt * 0.55 * motion;
    hologram.update(time * motion);
    islands.update(time * motion, dt * motion);

    for (let i = ripples.length - 1; i >= 0; i -= 1) {
      const r = ripples[i];
      const age = time - r.userData.born;
      if (age < 0) continue;
      r.scale.setScalar(0.2 + age * 6);
      r.material.opacity = Math.max(0.9 - age * 0.45, 0);
      if (age > 2) {
        scene.remove(r);
        r.material.dispose();
        ripples.splice(i, 1);
      }
    }

    if (hovered && onHover) {
      tmp.copy(hovered.top).project(camera);
      onHover({ label: hovered.label, sub: hovered.sub, x: (tmp.x * 0.5 + 0.5) * window.innerWidth, y: (-tmp.y * 0.5 + 0.5) * window.innerHeight });
    }

    renderer.render(scene, camera);
  };

  placeCamera(0);
  renderer.compile(scene, camera);
  raf = requestAnimationFrame(frame);

  return {
    start() {
      running = true;
      clock.last = performance.now();
    },
    setReduced(v) {
      reduced = v;
    },
    destroy() {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointerdown', onClick);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('resize', resize);
      renderer.dispose();
      envRT.dispose();
      pmrem.dispose();
    },
  };
}
