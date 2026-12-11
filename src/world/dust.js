import * as THREE from 'three';
import { DUST_GRID, DUST_MAP, PHOTO_W, PHOTO_H, PHOTO_MAP } from '../avatarDust';

/*
  Dust world: thousands of white specks that form the avatar, then break
  into a swirling cloud and re-form as one shape per chapter while you scroll.
  Same API as before: createWorld(canvas, opts) -> { start, setReduced, destroy }.
*/

const SIZE = 12; // height of a shape in world units
const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/* ── density sources ── */
function mapDensity(b64, W, H) {
  const raw = atob(b64);
  const d = new Float32Array(raw.length);
  for (let i = 0; i < raw.length; i += 1) d[i] = raw.charCodeAt(i) / 255;
  return { d, W, H };
}

// Draws an icon on a small canvas; white strokes = dense dust, soft fills = light dust.
function iconDensity(draw) {
  const G = 160;
  const c = document.createElement('canvas');
  c.width = G;
  c.height = G;
  const ctx = c.getContext('2d');
  ctx.translate(G / 2, G / 2);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.strokeStyle = '#fff';
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.lineWidth = 5;
  draw(ctx);
  const px = ctx.getImageData(0, 0, G, G).data;
  const d = new Float32Array(G * G);
  for (let i = 0; i < G * G; i += 1) d[i] = px[i * 4 + 3] / 255;
  return { d, W: G, H: G };
}

const shape = (ctx, fn, fill = true) => {
  ctx.beginPath();
  fn();
  if (fill) ctx.fill();
  ctx.stroke();
};

const ICONS = {
  briefcase: (ctx) => {
    shape(ctx, () => ctx.roundRect(-52, -26, 104, 70, 10));
    shape(ctx, () => ctx.roundRect(-20, -44, 40, 18, 6), false);
    shape(ctx, () => { ctx.moveTo(-52, 2); ctx.lineTo(52, 2); }, false);
    shape(ctx, () => ctx.roundRect(-9, -4, 18, 14, 3));
  },
  lighthouse: (ctx) => {
    shape(ctx, () => { ctx.moveTo(-18, -22); ctx.lineTo(18, -22); ctx.lineTo(28, 58); ctx.lineTo(-28, 58); ctx.closePath(); });
    [8, 32].forEach((y) => shape(ctx, () => { const w = 20 + (y + 22) * 0.125; ctx.moveTo(-w, y); ctx.lineTo(w, y); }, false));
    shape(ctx, () => ctx.rect(-16, -40, 32, 18));
    shape(ctx, () => { ctx.moveTo(-20, -40); ctx.lineTo(0, -58); ctx.lineTo(20, -40); ctx.closePath(); });
    ctx.lineWidth = 3;
    shape(ctx, () => { ctx.moveTo(18, -34); ctx.lineTo(76, -52); ctx.moveTo(18, -28); ctx.lineTo(76, -12); }, false);
    shape(ctx, () => { ctx.moveTo(-18, -34); ctx.lineTo(-76, -52); ctx.moveTo(-18, -28); ctx.lineTo(-76, -12); }, false);
    ctx.lineWidth = 5;
    shape(ctx, () => { ctx.moveTo(-70, 64); ctx.lineTo(70, 64); }, false);
  },
  rings: (ctx) => {
    [[64, 22], [48, 46], [30, 62]].forEach(([rx, ry], i) => {
      shape(ctx, () => ctx.ellipse(0, 0, rx, ry, (i * Math.PI) / 3, 0, Math.PI * 2), false);
    });
    shape(ctx, () => ctx.arc(0, 0, 9, 0, Math.PI * 2));
  },
  crystal: (ctx) => {
    shape(ctx, () => { ctx.moveTo(0, -66); ctx.lineTo(42, -14); ctx.lineTo(0, 66); ctx.lineTo(-42, -14); ctx.closePath(); });
    shape(ctx, () => { ctx.moveTo(-42, -14); ctx.lineTo(42, -14); ctx.moveTo(0, -66); ctx.lineTo(-14, -14); ctx.lineTo(0, 66); ctx.lineTo(14, -14); ctx.closePath(); }, false);
  },
  badge: (ctx) => {
    shape(ctx, () => { ctx.moveTo(-22, 22); ctx.lineTo(-34, 70); ctx.lineTo(-16, 60); ctx.lineTo(-6, 74); ctx.lineTo(4, 30); }, false);
    shape(ctx, () => { ctx.moveTo(22, 22); ctx.lineTo(34, 70); ctx.lineTo(16, 60); ctx.lineTo(6, 74); ctx.lineTo(-4, 30); }, false);
    shape(ctx, () => ctx.arc(0, -10, 44, 0, Math.PI * 2), false);
    shape(ctx, () => ctx.arc(0, -10, 36, 0, Math.PI * 2), false);
    shape(ctx, () => {
      for (let i = 0; i < 10; i += 1) {
        const r = i % 2 ? 11 : 26;
        const a = -Math.PI / 2 + (i * Math.PI) / 5;
        ctx.lineTo(Math.cos(a) * r, -10 + Math.sin(a) * r);
      }
      ctx.closePath();
    });
  },
  envelope: (ctx) => {
    shape(ctx, () => ctx.roundRect(-62, -40, 124, 82, 8));
    shape(ctx, () => { ctx.moveTo(-60, -36); ctx.lineTo(0, 10); ctx.lineTo(60, -36); }, false);
    ctx.lineWidth = 3;
    shape(ctx, () => { ctx.moveTo(-60, 38); ctx.lineTo(-18, -4); ctx.moveTo(60, 38); ctx.lineTo(18, -4); }, false);
  },
};

// Samples n points from a density map into a Float32Array of xyz.
function sample({ d, W, H }, n, depth, power = 2) {
  const cdf = new Float32Array(d.length);
  let sum = 0;
  for (let i = 0; i < d.length; i += 1) {
    sum += Math.pow(d[i], power); // lines get much more dust than fills
    cdf[i] = sum;
  }
  const out = new Float32Array(n * 3);
  for (let k = 0; k < n; k += 1) {
    const r = Math.random() * sum;
    let lo = 0;
    let hi = d.length - 1;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (cdf[mid] < r) lo = mid + 1;
      else hi = mid;
    }
    const gx = lo % W;
    const gy = (lo / W) | 0;
    const x = ((gx + Math.random()) / W - 0.5) * SIZE * (W / H);
    const y = (0.5 - (gy + Math.random()) / H) * SIZE;
    out[k * 3] = x;
    out[k * 3 + 1] = y;
    out[k * 3 + 2] = (Math.random() - 0.5) * depth * (1 - Math.min((x * x + y * y) / (SIZE * SIZE * 0.3), 1) * 0.6);
  }
  return out;
}

/* ── soft round texture for the glow core ── */
function glowTexture() {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.12, 'rgba(255,255,255,0.6)');
  g.addColorStop(0.4, 'rgba(255,255,255,0.1)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}

const VERT = /* glsl */ `
  attribute float aSize;
  attribute float aSeed;
  uniform float uTime;
  uniform float uPx;
  uniform float uMotion;
  uniform float uGlitchY;
  uniform float uGlitchH;
  uniform float uGlitchX;
  varying float vAlpha;
  void main() {
    vec3 p = position;
    // horizontal glitch band, like the streaks in the avatar image
    float band = step(abs(p.y - uGlitchY), uGlitchH);
    p.x += band * uGlitchX * (0.6 + aSeed);
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = aSize * uPx / -mv.z;
    float tw = 0.65 + 0.35 * sin(uTime * (1.2 + aSeed * 2.5) + aSeed * 40.0) * uMotion;
    vAlpha = tw * (0.45 + aSeed * 0.55) + band * 0.5;
  }
`;
const FRAG = /* glsl */ `
  uniform vec3 uColor;
  uniform float uFade;
  varying float vAlpha;
  void main() {
    vec2 c = gl_PointCoord - 0.5;
    float d = length(c);
    if (d > 0.5) discard;
    float a = smoothstep(0.5, 0.0, d);
    gl_FragColor = vec4(uColor, a * vAlpha * uFade);
  }
`;

function dustMaterial(px) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uPx: { value: px },
      uMotion: { value: 1 },
      uGlitchY: { value: 0 },
      uGlitchH: { value: 0 },
      uGlitchX: { value: 0 },
      uColor: { value: new THREE.Color(0xf4f1ea) },
      uFade: { value: 1 },
    },
    vertexShader: VERT,
    fragmentShader: FRAG,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
}

export async function createWorld(canvas, { mobile = false, reduced = false } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
  const pixelRatio = Math.min(window.devicePixelRatio, mobile ? 1.5 : 2);
  renderer.setPixelRatio(pixelRatio);
  renderer.setSize(window.innerWidth, window.innerHeight, false);
  renderer.setClearColor(0x050507, 1);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, window.innerWidth / window.innerHeight, 0.1, 200);
  camera.position.set(0, 0, 30);

  const N = mobile ? 14000 : 40000;
  const holder = new THREE.Group();
  const group = new THREE.Group();
  holder.add(group);
  scene.add(holder);

  /* targets: photo in the hero, one icon per chapter, the chibi boy at the very end */
  const avatar = sample(mapDensity(PHOTO_MAP, PHOTO_W, PHOTO_H), N, 0.5, 1.8);
  const chibi = sample(mapDensity(DUST_MAP, DUST_GRID, DUST_GRID), N, 0.5, 1.8);
  // the hero photo is shown a bit larger than the other shapes
  const photoScale = mobile || window.innerWidth < 900 ? 1.12 : 1.28;
  for (let i = 0; i < avatar.length; i += 1) avatar[i] *= photoScale;
  const names = ['briefcase', 'lighthouse', 'rings', 'crystal', 'badge', 'envelope'];
  const targets = [avatar, ...names.map((k) => sample(iconDensity(ICONS[k]), N, 2.2, 2.4)), chibi];
  const LAST = targets.length - 1;

  /* per-particle randoms for the swirl cloud and idle drift */
  const seed = new Float32Array(N);
  const size = new Float32Array(N);
  const cloud = new Float32Array(N * 3); // radius, angle, height
  for (let i = 0; i < N; i += 1) {
    seed[i] = Math.random();
    size[i] = (Math.random() < 0.03 ? 2.4 : 0.55 + Math.random() * 0.8) * (mobile ? 1.2 : 1);
    cloud[i * 3] = 1.5 + Math.pow(Math.random(), 0.6) * 7;
    cloud[i * 3 + 1] = Math.random() * Math.PI * 2;
    cloud[i * 3 + 2] = (Math.random() - 0.5) * 6;
  }

  const geo = new THREE.BufferGeometry();
  const pos = new Float32Array(avatar);
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage));
  geo.setAttribute('aSize', new THREE.BufferAttribute(size, 1));
  geo.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1));
  const mat = dustMaterial(window.innerHeight * pixelRatio * 0.07);
  const points = new THREE.Points(geo, mat);
  points.frustumCulled = false;
  group.add(points);

  /* faint dust field filling the dark around the shape */
  const FN = mobile ? 700 : 1800;
  const fGeo = new THREE.BufferGeometry();
  const fPos = new Float32Array(FN * 3);
  const fSeed = new Float32Array(FN);
  const fSize = new Float32Array(FN);
  for (let i = 0; i < FN; i += 1) {
    fPos[i * 3] = (Math.random() - 0.5) * 70;
    fPos[i * 3 + 1] = (Math.random() - 0.5) * 40;
    fPos[i * 3 + 2] = -Math.random() * 30;
    fSeed[i] = Math.random() * 0.5;
    fSize[i] = 0.6 + Math.random() * 1.2;
  }
  fGeo.setAttribute('position', new THREE.BufferAttribute(fPos, 3));
  fGeo.setAttribute('aSize', new THREE.BufferAttribute(fSize, 1));
  fGeo.setAttribute('aSeed', new THREE.BufferAttribute(fSeed, 1));
  const fMat = dustMaterial(window.innerHeight * pixelRatio * 0.07);
  const field = new THREE.Points(fGeo, fMat);
  scene.add(field);

  /* bright core that shows while the dust is a cloud, and a soft halo */
  const tex = glowTexture();
  const core = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, color: 0xffffff, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0 }));
  core.scale.setScalar(3);
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, color: 0xd9d4ca, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.08 }));
  halo.scale.setScalar(26);
  halo.position.z = -4;
  group.add(halo, core);

  /* layout: right side on desktop, top half on phones */
  // zig-zag: hero dust on the right, next chapter on the left, and so on
  const side = (k) => (k >= 6 ? 1 : k % 2 ? -1 : 1);
  let sideX = 0;
  let wide = true;
  const layout = () => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
    const visH = 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.position.z;
    const visW = visH * camera.aspect;
    wide = !(mobile || w < 900);
    if (!wide) {
      holder.position.set(0, visH * 0.2, 0);
      holder.scale.setScalar(Math.min(visW / (SIZE * 1.15), 1));
    } else {
      sideX = visW * 0.21;
      holder.position.set(sideX, -0.3, 0);
      holder.scale.setScalar(Math.min(visH / (SIZE * 1.35), (visW * 0.42) / SIZE));
    }
    const px = h * pixelRatio * 0.07;
    mat.uniforms.uPx.value = px;
    fMat.uniforms.uPx.value = px;
  };
  layout();
  window.addEventListener('resize', layout);

  /* scroll → shape index (holds each shape, morphs in the last 40% of a chapter) */
  const readScroll = () => {
    const els = document.querySelectorAll('[data-chapter]');
    const mid = window.innerHeight * 0.5;
    let t = 0;
    els.forEach((el, i) => {
      const r = el.getBoundingClientRect();
      if (r.top <= mid) {
        const f = Math.min(Math.max((mid - r.top) / Math.max(r.height, 1), 0), 1);
        t = i + (i < els.length - 1 ? Math.min(Math.max((f - 0.6) / 0.4, 0), 1) : 0);
      }
    });
    // at the very bottom of the page, the envelope turns back into the avatar
    const left = document.documentElement.scrollHeight - (window.scrollY + window.innerHeight);
    if (t >= els.length - 1) t = els.length - 1 + Math.min(Math.max(1 - left / (window.innerHeight * 0.45), 0), 1);
    return Math.min(t, LAST);
  };

  /* mouse → point on the shape plane, in the shape's own space */
  const mouse = new THREE.Vector2(9, 9);
  const look = { x: 0, y: 0, tx: 0, ty: 0 };
  const ray = new THREE.Raycaster();
  const plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
  const hit = new THREE.Vector3();
  const local = new THREE.Vector3();
  let mouseActive = false;
  const onMove = (e) => {
    mouse.set((e.clientX / window.innerWidth) * 2 - 1, -(e.clientY / window.innerHeight) * 2 + 1);
    look.tx = mouse.x;
    look.ty = mouse.y;
    mouseActive = true;
  };
  const onLeave = () => {
    mouseActive = false;
  };
  window.addEventListener('pointermove', onMove);
  document.addEventListener('pointerleave', onLeave);

  const disp = new Float32Array(N * 2);
  let motion = !reduced;
  let progress = readScroll();
  let time = 0;
  let last = performance.now();
  let running = false;
  let raf = 0;
  let glitchUntil = 0;
  let nextGlitch = 1.5;

  const frame = (now) => {
    raf = requestAnimationFrame(frame);
    if (document.hidden) return;
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    if (motion) time += dt;

    const target = readScroll();
    progress = motion ? progress + (target - progress) * Math.min(dt * 4, 1) : target;
    if (Math.abs(target - progress) < 0.0005) progress = target;
    const k0 = Math.min(Math.floor(progress), LAST);
    const k1 = Math.min(k0 + 1, LAST);
    const f = progress - k0;
    const e = easeInOut(f);
    const s = motion ? Math.sin(Math.PI * f) : 0; // 0 when a shape is formed, 1 mid-morph
    const A = targets[k0];
    const B = targets[k1];

    // mouse push, in the shape's local space
    let mx = 1e9;
    let my = 1e9;
    if (mouseActive && motion) {
      ray.setFromCamera(mouse, camera);
      if (ray.ray.intersectPlane(plane, hit)) {
        local.copy(hit);
        group.worldToLocal(local);
        mx = local.x;
        my = local.y;
      }
    }
    const R = 1.9;
    const R2 = R * R;
    const back = Math.pow(0.06, dt); // spring back
    const swirl = time * 0.35;

    for (let i = 0; i < N; i += 1) {
      const j = i * 3;
      let x = A[j] + (B[j] - A[j]) * e;
      let y = A[j + 1] + (B[j + 1] - A[j + 1]) * e;
      let z = A[j + 2] + (B[j + 2] - A[j + 2]) * e;
      if (s > 0.001) {
        const r = cloud[j] * s;
        const a = cloud[j + 1] + swirl + s * 2.2;
        x += Math.cos(a) * r;
        z += Math.sin(a) * r;
        y += cloud[j + 2] * s * 0.6;
      }
      if (motion) {
        const sd = seed[i] * 50;
        x += Math.sin(time * 0.8 + sd) * 0.025;
        y += Math.cos(time * 0.7 + sd) * 0.025;
      }
      const di = i * 2;
      const dx = x + disp[di] - mx;
      const dy = y + disp[di + 1] - my;
      const d2 = dx * dx + dy * dy;
      if (d2 < R2) {
        const d = Math.sqrt(d2) + 1e-4;
        const push = (1 - d / R) * 9 * dt;
        disp[di] += (dx / d) * push;
        disp[di + 1] += (dy / d) * push;
      }
      disp[di] *= back;
      disp[di + 1] *= back;
      pos[j] = x + disp[di];
      pos[j + 1] = y + disp[di + 1];
      pos[j + 2] = z;
    }
    geo.attributes.position.needsUpdate = true;

    // glitch streaks now and then
    const u = mat.uniforms;
    if (motion && time > nextGlitch) {
      glitchUntil = time + 0.08 + Math.random() * 0.18;
      nextGlitch = time + 0.8 + Math.random() * 2.6;
      u.uGlitchY.value = (Math.random() - 0.5) * SIZE * 0.9;
      u.uGlitchH.value = 0.08 + Math.random() * 0.35;
      u.uGlitchX.value = (Math.random() - 0.5) * 1.6;
    }
    if (time > glitchUntil || !motion) u.uGlitchH.value = 0;
    u.uTime.value = time;
    u.uMotion.value = motion ? 1 : 0;
    fMat.uniforms.uTime.value = time;
    fMat.uniforms.uMotion.value = motion ? 1 : 0;

    const small = mobile || window.innerWidth < 900;
    u.uFade.value = small ? 1 - 0.6 * Math.min(progress, 1) * (progress > LAST - 0.5 ? 0 : 1) : 1;
    core.material.opacity = s * 0.9 * u.uFade.value;
    if (wide) holder.position.x = sideX * (side(k0) + (side(k1) - side(k0)) * e);
    core.scale.setScalar(2 + s * 2.5);
    look.x += (look.tx - look.x) * Math.min(dt * 3, 1);
    look.y += (look.ty - look.y) * Math.min(dt * 3, 1);
    group.rotation.y = (motion ? Math.sin(time * 0.25) * 0.12 : 0) + look.x * 0.18;
    group.rotation.x = -look.y * 0.08;
    field.rotation.y = time * 0.01;
    field.position.x = -look.x * 0.6;
    field.position.y = -look.y * 0.4;

    renderer.render(scene, camera);
  };

  renderer.render(scene, camera);

  return {
    start() {
      if (running) return;
      running = true;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    },
    setReduced(r) {
      motion = !r;
    },
    destroy() {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', layout);
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerleave', onLeave);
      [geo, fGeo, mat, fMat, tex, core.material, halo.material].forEach((o) => o.dispose());
      renderer.dispose();
    },
  };
}
