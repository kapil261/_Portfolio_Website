import * as THREE from 'three';
import { AVATAR_GRID, AVATAR_POINTS } from '../avatarPoints';

/* Kapil's avatar as a small cyan hologram standing on a projector. */
export function createAvatarHologram({ height = 5 } = {}) {
  const group = new THREE.Group();

  const bin = atob(AVATAR_POINTS);
  const count = bin.length / 3;
  const pos = new Float32Array(count * 3);
  const alpha = new Float32Array(count);
  const base = 1.2;
  for (let i = 0; i < count; i += 1) {
    const x = bin.charCodeAt(i * 3) / AVATAR_GRID - 0.5;
    const y = bin.charCodeAt(i * 3 + 1) / AVATAR_GRID - 0.5;
    pos[i * 3] = x * height;
    pos[i * 3 + 1] = (0.5 - y) * height + base;
    pos[i * 3 + 2] = (Math.random() - 0.5) * 0.06;
    alpha[i] = bin.charCodeAt(i * 3 + 2) / 255;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('alpha', new THREE.BufferAttribute(alpha, 1));

  const material = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
      uSize: { value: 40 },
      uHeight: { value: height },
      uBase: { value: base },
      uColor: { value: new THREE.Color(0x5ef2ff) },
    },
    vertexShader: /* glsl */ `
      attribute float alpha;
      uniform float uTime, uSize, uHeight, uBase;
      varying float vA;
      float hash(float n) { return fract(sin(n) * 43758.5453); }
      void main() {
        vec3 p = position;
        float h = (p.y - uBase) / uHeight;
        // rare horizontal glitch bands
        float band = step(0.965, hash(floor(h * 18.0) + floor(uTime * 4.0)));
        p.x += band * 0.18 * sin(uTime * 37.0);
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = uSize / -mv.z;
        float scanPos = 1.1 - fract(uTime * 0.22) * 1.3;
        float scan = smoothstep(0.05, 0.0, abs(h - scanPos));
        vA = alpha * (0.7 + 0.3 * sin(uTime * 3.0 + position.x * 23.0)) + scan * 0.7 + band * 0.3;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor;
      varying float vA;
      void main() {
        vec2 c = gl_PointCoord - 0.5;
        if (max(abs(c.x), abs(c.y)) > 0.38) discard;
        gl_FragColor = vec4(uColor * (0.55 + vA * 0.85), min(vA * 1.1, 1.0));
      }
    `,
  });
  const points = new THREE.Points(geo, material);
  group.add(points);

  // Projector: base disc, glowing rings and a faint light cone.
  const disc = new THREE.Mesh(
    new THREE.CylinderGeometry(1.7, 2, 0.5, 40),
    new THREE.MeshStandardMaterial({ color: 0x24232b, metalness: 0.85, roughness: 0.3 })
  );
  disc.position.y = 0.25;
  group.add(disc);
  const ringMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0x5ef2ff), toneMapped: false });
  const rings = [1.15, 1.55].map((r, i) => {
    const m = new THREE.Mesh(new THREE.TorusGeometry(r, i ? 0.03 : 0.05, 8, 64), ringMat);
    m.rotation.x = Math.PI / 2;
    m.position.y = 0.55;
    group.add(m);
    return m;
  });
  const cone = new THREE.Mesh(
    new THREE.CylinderGeometry(height * 0.42, 1.1, height + 0.4, 40, 1, true),
    new THREE.MeshBasicMaterial({ color: 0x5ef2ff, transparent: true, opacity: 0.05, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false })
  );
  cone.position.y = 0.55 + (height + 0.4) / 2;
  group.add(cone);

  return {
    group,
    // pixel size follows the screen height so pixels stay square-ish
    setViewport(pxHeight, fovDeg) {
      const cell = height / AVATAR_GRID;
      material.uniforms.uSize.value = (cell * pxHeight) / (2 * Math.tan(THREE.MathUtils.degToRad(fovDeg) / 2)) * 1.05;
    },
    update(time) {
      material.uniforms.uTime.value = time;
      rings[0].scale.setScalar(1 + Math.sin(time * 2) * 0.04);
      rings[1].rotation.z = time * 0.5;
      cone.material.opacity = 0.045 + Math.sin(time * 3) * 0.01;
    },
  };
}
