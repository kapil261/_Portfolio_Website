import * as THREE from 'three';

/* ── Shared materials ── */
const metal = new THREE.MeshStandardMaterial({ color: 0x2b2a33, metalness: 0.85, roughness: 0.32 });
const dark = new THREE.MeshStandardMaterial({ color: 0x17161d, metalness: 0.6, roughness: 0.5 });
const deck = new THREE.MeshStandardMaterial({ color: 0x3a3742, metalness: 0.4, roughness: 0.6 });
const white = new THREE.MeshStandardMaterial({ color: 0xe9e4dc, metalness: 0.2, roughness: 0.4 });
const glowCache = new Map();
function glow(hex, boost = 1.6) {
  const key = `${hex}-${boost}`;
  if (!glowCache.has(key)) {
    const m = new THREE.MeshBasicMaterial({ color: new THREE.Color(hex).multiplyScalar(Math.min(boost, 1.15)), toneMapped: false });
    glowCache.set(key, m);
  }
  return glowCache.get(key);
}
const additive = (hex, opacity) =>
  new THREE.MeshBasicMaterial({
    color: hex,
    transparent: true,
    opacity,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
    toneMapped: false,
  });

/* ── Soft halo sprite used instead of a full-screen glow pass ── */
let haloTex = null;
function halo(hex, size = 2, opacity = 0.75) {
  if (!haloTex) {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    const ctx = c.getContext('2d');
    const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.18, 'rgba(255,255,255,0.55)');
    g.addColorStop(0.45, 'rgba(255,255,255,0.12)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
    haloTex = new THREE.CanvasTexture(c);
  }
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTex, color: hex, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
  s.scale.setScalar(size);
  return s;
}

/* ── A floating platform with a glowing rim ── */
function platform(radius, accent) {
  const g = new THREE.Group();
  const base = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius * 0.86, 0.9, 40), metal);
  base.position.y = 0.45;
  const under = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.84, radius * 0.25, 1.1, 32), dark);
  under.position.y = -0.5;
  const top = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.93, radius * 0.93, 0.08, 40), deck);
  top.position.y = 0.93;
  const rim = new THREE.Mesh(new THREE.TorusGeometry(radius * 1.005, 0.06, 8, 80), glow(accent));
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 0.88;
  const inner = new THREE.Mesh(new THREE.TorusGeometry(radius * 0.55, 0.025, 6, 64), glow(accent, 1.1));
  inner.rotation.x = Math.PI / 2;
  inner.position.y = 0.98;
  g.add(base, under, top, rim, inner);
  // small lamps around the edge
  for (let i = 0; i < 12; i += 1) {
    const a = (i / 12) * Math.PI * 2;
    const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 0.12), glow(0xffe1b8, 1.4));
    lamp.position.set(Math.cos(a) * radius * 0.97, 0.45, Math.sin(a) * radius * 0.97);
    g.add(lamp);
  }
  return g;
}

/* ── Island tops ── */
function hub(accent) {
  const g = platform(4.2, accent);
  for (let i = 0; i < 3; i += 1) {
    const rack = new THREE.Mesh(new THREE.BoxGeometry(1.1, 2.6, 1.1), metal);
    const a = (i / 3) * Math.PI * 2 + 0.4;
    rack.position.set(Math.cos(a) * 1.9, 2.3, Math.sin(a) * 1.9);
    rack.rotation.y = -a;
    g.add(rack);
    for (let s = 0; s < 4; s += 1) {
      const strip = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.06, 0.6), glow(s % 2 ? accent : 0x5ef2ff, 1.4));
      strip.position.set(0, -0.9 + s * 0.55, 0.3);
      rack.add(strip);
    }
  }
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.2, 5, 10), metal);
  mast.position.y = 3.4;
  const tip = new THREE.Mesh(new THREE.SphereGeometry(0.22, 16, 12), glow(accent, 2.4));
  tip.position.y = 6;
  const tipHalo = halo(accent, 2.6);
  tipHalo.position.y = 6;
  g.add(mast, tip, tipHalo);
  // data pipes arching from the core to the edge
  for (let i = 0; i < 5; i += 1) {
    const a = (i / 5) * Math.PI * 2;
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 2.2, 0),
      new THREE.Vector3(Math.cos(a) * 2.4, 3.1, Math.sin(a) * 2.4),
      new THREE.Vector3(Math.cos(a) * 3.9, 1, Math.sin(a) * 3.9),
    ]);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 24, 0.06, 6), glow(accent, 1.2)));
  }
  return { group: g, height: 6.4, tick: (t) => tip.scale.setScalar(1 + Math.sin(t * 4) * 0.25) };
}

function dish(accent) {
  const g = platform(3, accent);
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.3, 2.6, 12), metal);
  mast.position.y = 2.2;
  const head = new THREE.Group();
  head.position.y = 3.6;
  const bowl = new THREE.Mesh(new THREE.SphereGeometry(2.1, 40, 16, 0, Math.PI * 2, 0, Math.PI / 3.2), new THREE.MeshStandardMaterial({ color: 0xd9d4cc, metalness: 0.6, roughness: 0.3, side: THREE.DoubleSide }));
  bowl.rotation.x = Math.PI;
  bowl.position.y = 1.9;
  const tilt = new THREE.Group();
  tilt.rotation.z = 0.8;
  tilt.add(bowl);
  const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.6, 6), metal);
  arm.position.y = 0.6;
  const feed = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 10), glow(accent, 2.4));
  feed.position.y = 1.35;
  const feedHalo = halo(accent, 1.8);
  feedHalo.position.y = 1.35;
  tilt.add(arm, feed, feedHalo);
  head.add(tilt);
  g.add(mast, head);
  return {
    group: g,
    height: 6,
    tick: (t) => {
      head.rotation.y = t * 0.35;
      feed.visible = Math.sin(t * 5) > -0.3;
    },
  };
}

function heartShape() {
  const s = new THREE.Shape();
  s.moveTo(0, 0.5);
  s.bezierCurveTo(0, 0.8, -0.5, 1, -0.75, 0.65);
  s.bezierCurveTo(-1, 0.3, -0.6, -0.1, 0, -0.6);
  s.bezierCurveTo(0.6, -0.1, 1, 0.3, 0.75, 0.65);
  s.bezierCurveTo(0.5, 1, 0, 0.8, 0, 0.5);
  return s;
}

function lighthouse(accent) {
  const g = platform(3.6, accent);
  const tower = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 1.35, 6.2, 28), white);
  tower.position.y = 4;
  g.add(tower);
  for (let i = 0; i < 3; i += 1) {
    const band = new THREE.Mesh(new THREE.CylinderGeometry(1.24 - i * 0.16, 1.3 - i * 0.16, 0.5, 28), new THREE.MeshStandardMaterial({ color: 0xc23a52, roughness: 0.5 }));
    band.position.y = 2.2 + i * 1.8;
    g.add(band);
  }
  const lamp = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 0.9, 20), glow(0xffd9a0, 2.2));
  lamp.position.y = 7.55;
  const cap = new THREE.Mesh(new THREE.ConeGeometry(1, 0.9, 20), metal);
  cap.position.y = 8.45;
  const lampHalo = halo(0xffd9a0, 6, 0.9);
  lampHalo.position.y = 7.55;
  g.add(lamp, cap, lampHalo);
  const beam = new THREE.Group();
  beam.position.y = 7.55;
  const cone = new THREE.Mesh(new THREE.ConeGeometry(2.2, 22, 32, 1, true), additive(0xffd7a0, 0.09));
  cone.rotation.z = Math.PI / 2;
  cone.position.x = 11;
  beam.add(cone);
  g.add(beam);
  const heart = new THREE.Mesh(
    new THREE.ExtrudeGeometry(heartShape(), { depth: 0.25, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 2 }),
    glow(accent, 1.8)
  );
  heart.scale.setScalar(0.9);
  heart.position.y = 10.2;
  const heartHalo = halo(accent, 3.4, 0.6);
  heartHalo.position.y = 10.25;
  g.add(heart, heartHalo);
  return {
    group: g,
    height: 11.2,
    tick: (t) => {
      beam.rotation.y = t * 0.6;
      heart.rotation.y = t * 0.9;
      heart.position.y = 10.2 + Math.sin(t * 1.6) * 0.25;
      const s = 0.9 + Math.max(Math.sin(t * 3.2), 0) * 0.12;
      heart.scale.setScalar(s);
    },
  };
}

function orb(accent) {
  const g = platform(3, accent);
  const holder = new THREE.Group();
  holder.position.y = 4;
  const sphere = new THREE.Mesh(new THREE.SphereGeometry(1.5, 40, 24), metal);
  const iris = new THREE.Mesh(new THREE.CircleGeometry(0.75, 40), glow(accent, 2));
  iris.position.z = 1.48;
  const pupil = new THREE.Mesh(new THREE.CircleGeometry(0.3, 30), new THREE.MeshBasicMaterial({ color: 0x05070a }));
  pupil.position.z = 1.5;
  const irisHalo = halo(accent, 3.2, 0.55);
  irisHalo.position.z = 1.6;
  holder.add(sphere, iris, pupil, irisHalo);
  const ring1 = new THREE.Mesh(new THREE.TorusGeometry(2.2, 0.05, 8, 80), glow(accent, 1.5));
  const ring2 = new THREE.Mesh(new THREE.TorusGeometry(2.6, 0.035, 8, 80), glow(0xffffff, 1.1));
  holder.add(ring1, ring2);
  const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.35, 2.2, 10), metal);
  stand.position.y = 1.9;
  g.add(holder, stand);
  return {
    group: g,
    height: 6.8,
    tick: (t) => {
      holder.position.y = 4 + Math.sin(t * 1.3) * 0.2;
      holder.rotation.y = Math.sin(t * 0.5) * 0.6 + 0.4;
      ring1.rotation.set(t * 0.7, t * 0.4, 0);
      ring2.rotation.set(-t * 0.3, 0, t * 0.5);
    },
  };
}

function buoy(accent) {
  const g = platform(2.2, accent);
  const pts = [];
  for (let i = 0; i <= 20; i += 1) {
    const t = i / 20;
    const y = t * 2.6;
    const r = Math.sin(Math.PI * Math.min(t * 1.15, 1)) * (1 - t) ** 0.6 * 1.25;
    pts.push(new THREE.Vector2(Math.max(r, 0.001), y));
  }
  const drop = new THREE.Mesh(new THREE.LatheGeometry(pts, 32), new THREE.MeshStandardMaterial({ color: 0xf7f3ea, roughness: 0.25, metalness: 0.1, emissive: 0x332b1a }));
  drop.position.y = 1.2;
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.15, 0.05, 8, 48), glow(accent, 1.8));
  ring.rotation.x = Math.PI / 2;
  ring.position.y = 1.7;
  g.add(drop, ring);
  for (let i = 0; i < 3; i += 1) {
    const a = (i / 3) * Math.PI * 2;
    const probe = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.4, 6), metal);
    probe.position.set(Math.cos(a) * 1.4, 1.6, Math.sin(a) * 1.4);
    const led = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 8), glow(accent, 2.2));
    led.position.y = 0.75;
    probe.add(led);
    g.add(probe);
  }
  return { group: g, height: 4.4, tick: (t) => ring.scale.setScalar(1 + Math.sin(t * 2.5) * 0.08) };
}

function ringTower(accent) {
  const g = platform(3.6, accent);
  const core = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.45, 8, 16), metal);
  core.position.y = 5;
  g.add(core);
  const rings = [];
  for (let i = 0; i < 8; i += 1) {
    const r = new THREE.Group();
    r.position.y = 1.8 + i * 0.9;
    const radius = 1.3 + (i % 2) * 0.5 + Math.sin(i) * 0.2;
    r.add(new THREE.Mesh(new THREE.TorusGeometry(radius, 0.06, 8, 64), i % 3 === 0 ? glow(accent, 1.5) : metal));
    for (let k = 0; k < 3; k += 1) {
      const node = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.2, 0.2), glow(k === 0 ? 0xffb36b : accent, 2));
      const a = (k / 3) * Math.PI * 2;
      node.position.set(Math.cos(a) * radius, 0, Math.sin(a) * radius);
      r.add(node);
    }
    r.children[0].rotation.x = Math.PI / 2;
    rings.push(r);
    g.add(r);
  }
  return {
    group: g,
    height: 9.6,
    tick: (t) => rings.forEach((r, i) => (r.rotation.y = t * (0.2 + i * 0.07) * (i % 2 ? -1 : 1))),
  };
}

function crystal(accent) {
  const g = platform(3.2, accent);
  const holder = new THREE.Group();
  holder.position.y = 4.4;
  const gem = new THREE.Mesh(
    new THREE.OctahedronGeometry(1.6, 0),
    new THREE.MeshStandardMaterial({ color: 0xffc58a, emissive: 0xff7a2a, emissiveIntensity: 0.6, metalness: 0.3, roughness: 0.15, flatShading: true })
  );
  const wire = new THREE.Mesh(new THREE.OctahedronGeometry(2, 0), new THREE.MeshBasicMaterial({ color: new THREE.Color(accent).multiplyScalar(1.6), wireframe: true, toneMapped: false }));
  holder.add(gem, wire, halo(accent, 6, 0.45));
  const cubes = [];
  for (let i = 0; i < 8; i += 1) {
    const c = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.28, 0.28), glow(i % 2 ? accent : 0xffffff, 1.6));
    cubes.push(c);
    holder.add(c);
  }
  g.add(holder);
  return {
    group: g,
    height: 7,
    tick: (t) => {
      gem.rotation.y = t * 0.5;
      wire.rotation.y = -t * 0.3;
      wire.rotation.x = t * 0.2;
      holder.position.y = 4.4 + Math.sin(t * 1.1) * 0.25;
      cubes.forEach((c, i) => {
        const a = t * 0.8 + (i / 8) * Math.PI * 2;
        c.position.set(Math.cos(a) * 2.8, Math.sin(a * 2) * 0.5, Math.sin(a) * 2.8);
        c.rotation.set(t, t * 1.3, 0);
      });
    },
  };
}

function pillar(accent) {
  const g = platform(3.4, accent);
  const col = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.85, 5.4, 12), white);
  col.position.y = 3.6;
  const capital = new THREE.Mesh(new THREE.BoxGeometry(2, 0.35, 2), white);
  capital.position.y = 6.4;
  const star = new THREE.Mesh(new THREE.IcosahedronGeometry(0.55, 0), glow(accent, 2.2));
  star.position.y = 7.4;
  const starHalo = halo(accent, 3.2, 0.7);
  starHalo.position.y = 7.4;
  g.add(col, capital, star, starHalo);
  const badges = [];
  const badgeMat = new THREE.MeshStandardMaterial({ color: 0xd9a441, metalness: 0.9, roughness: 0.25 });
  for (let i = 0; i < 8; i += 1) {
    const b = new THREE.Group();
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.08, 24), badgeMat);
    disc.rotation.x = Math.PI / 2;
    const edge = new THREE.Mesh(new THREE.TorusGeometry(0.44, 0.03, 6, 32), glow(accent, 1.8));
    b.add(disc, edge);
    badges.push(b);
    g.add(b);
  }
  return {
    group: g,
    height: 8.2,
    tick: (t) => {
      star.rotation.set(t * 0.6, t, 0);
      badges.forEach((b, i) => {
        const a = t * 0.45 + (i / 8) * Math.PI * 2;
        b.position.set(Math.cos(a) * 2.5, 3.6 + Math.sin(a * 2 + i) * 0.35, Math.sin(a) * 2.5);
        b.lookAt(0, b.position.y, 0);
      });
    },
  };
}

function beacon(accent) {
  const g = platform(3, accent);
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.5, 7, 4, 1, true), new THREE.MeshStandardMaterial({ color: 0x3b3944, metalness: 0.8, roughness: 0.3, wireframe: true }));
  mast.position.y = 4.4;
  const spine = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.12, 7, 8), metal);
  spine.position.y = 4.4;
  const tip = new THREE.Mesh(new THREE.SphereGeometry(0.3, 16, 12), glow(accent, 2.6));
  tip.position.y = 8;
  const beaconHalo = halo(accent, 3.6);
  beaconHalo.position.y = 8;
  g.add(mast, spine, tip, beaconHalo);
  const pulses = [];
  for (let i = 0; i < 3; i += 1) {
    const p = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 12), additive(accent, 0.25));
    p.material.wireframe = true;
    p.position.y = 8;
    pulses.push(p);
    g.add(p);
  }
  return {
    group: g,
    height: 8.6,
    tick: (t) => {
      pulses.forEach((p, i) => {
        const k = (t * 0.45 + i / 3) % 1;
        p.scale.setScalar(0.3 + k * 6);
        p.material.opacity = 0.3 * (1 - k);
      });
      tip.scale.setScalar(1 + Math.sin(t * 6) * 0.2);
    },
  };
}

/* ── Layout (positions match the camera stops in scene.js) ── */
const ISLANDS = [
  { make: hub, at: [-34, -40], accent: 0xff8a3d, label: 'ShopDeck', sub: 'SDE intern · data platform' },
  { make: dish, at: [-24, -50], accent: 0x5ef2ff, label: 'Freelance', sub: 'C++ · networking · remote access' },
  { make: buoy, at: [22, -86], accent: 0xffd34d, label: 'MilkoSense', sub: 'AI milk quality testing' },
  { make: lighthouse, at: [30, -75], accent: 0xff4f8b, label: 'OHARA', sub: 'AI care companion for elders' },
  { make: orb, at: [41, -83], accent: 0x60a5fa, label: 'IRIS v2.0', sub: 'RAG-based AI chatbot' },
  { make: ringTower, at: [-24, -115], accent: 0x5ef2ff, label: 'Skills', sub: '8 areas · 40+ tools' },
  { make: crystal, at: [22, -145], accent: 0xff9a4a, label: 'What I learned', sub: '8 lessons from real work' },
  { make: pillar, at: [-18, -175], accent: 0xffc34d, label: 'Credentials', sub: '2× AWS · NVIDIA · Google Cloud' },
  { make: beacon, at: [12, -205], accent: 0x4ade80, label: 'Contact', sub: 'Say hello' },
];

export { halo };

export function buildIslands(scene, { mobile = false } = {}) {
  const built = [];
  const pickers = [];
  ISLANDS.forEach((def, i) => {
    const island = def.make(def.accent);
    island.group.position.set(def.at[0], 0, def.at[1]);
    island.group.rotation.y = i * 0.7;
    scene.add(island.group);
    const info = { label: def.label, sub: def.sub, top: new THREE.Vector3(def.at[0], island.height + 0.8, def.at[1]) };
    const picker = new THREE.Mesh(new THREE.SphereGeometry(4.5, 8, 6), new THREE.MeshBasicMaterial());
    picker.visible = false;
    picker.position.set(def.at[0], island.height / 2, def.at[1]);
    picker.userData.island = info;
    scene.add(picker);
    pickers.push(picker);
    built.push({ ...island, base: def.at, phase: i * 1.3 });
  });

  // Glowing cables linking the islands just above the sea, with light pulses.
  const chain = [[0, 0.6], ...ISLANDS.map((d) => d.at)];
  const cableMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0xffb27a).multiplyScalar(1.3), toneMapped: false, transparent: true, opacity: 0.8 });
  const pulseMat = glow(0xfff1d6, 1);
  const cables = [];
  for (let i = 0; i < chain.length - 1; i += 1) {
    const [ax, az] = chain[i];
    const [bx, bz] = chain[i + 1];
    const a = new THREE.Vector3(ax, 0.9, az);
    const b = new THREE.Vector3(bx, 0.9, bz);
    const m1 = a.clone().lerp(b, 0.33).setY(0.22);
    const m2 = a.clone().lerp(b, 0.66).setY(0.22);
    const curve = new THREE.CatmullRomCurve3([a, m1, m2, b]);
    scene.add(new THREE.Mesh(new THREE.TubeGeometry(curve, mobile ? 40 : 80, 0.045, 5), cableMat));
    const pulse = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), pulseMat);
    pulse.add(halo(0xffd2a0, 1.4, 0.8));
    scene.add(pulse);
    cables.push({ curve, pulse, offset: i * 0.37 });
  }

  return {
    pickers,
    update(time) {
      built.forEach((b) => {
        b.group.position.y = Math.sin(time * 0.6 + b.phase) * 0.18;
        b.group.rotation.z = Math.sin(time * 0.4 + b.phase) * 0.012;
        b.tick?.(time);
      });
      cables.forEach((c) => {
        c.curve.getPointAt((time * 0.12 + c.offset) % 1, c.pulse.position);
      });
    },
  };
}
