import { AVATAR_GRID, AVATAR_POINTS } from './avatarPoints';

const GRID = AVATAR_GRID; // all shapes live on the same pixel grid
const BG = '2, 7, 13';

/* ── Shapes: each returns [{x, y, a}] with x/y in -0.5..0.5 ── */

function decodeAvatar() {
  const bin = atob(AVATAR_POINTS);
  const pts = [];
  for (let i = 0; i < bin.length; i += 3) {
    pts.push({
      x: bin.charCodeAt(i) / GRID - 0.5,
      y: bin.charCodeAt(i + 1) / GRID - 0.5,
      a: bin.charCodeAt(i + 2) / 255,
    });
  }
  return pts;
}

// Draw something on a small canvas and turn its pixels into points.
// Edge pixels are bright, inner pixels dimmer, so shapes read like the avatar.
function sampleDrawing(draw) {
  const c = document.createElement('canvas');
  c.width = GRID;
  c.height = GRID;
  const ctx = c.getContext('2d', { willReadFrequently: true });
  ctx.fillStyle = '#fff';
  ctx.strokeStyle = '#fff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  draw(ctx, GRID);
  const d = ctx.getImageData(0, 0, GRID, GRID).data;
  const on = (x, y) => x >= 0 && y >= 0 && x < GRID && y < GRID && d[(y * GRID + x) * 4 + 3] > 110;
  const pts = [];
  for (let y = 0; y < GRID; y += 1) {
    for (let x = 0; x < GRID; x += 1) {
      if (!on(x, y)) continue;
      const i = (y * GRID + x) * 4;
      const lum = (0.3 * d[i] + 0.59 * d[i + 1] + 0.11 * d[i + 2]) / 255;
      const edge = !(on(x + 1, y) && on(x - 1, y) && on(x, y + 1) && on(x, y - 1));
      pts.push({ x: x / GRID - 0.5, y: y / GRID - 0.5, a: edge ? 1 : 0.3 + 0.35 * (1 - lum) });
    }
  }
  return pts;
}

const EMOJI_FONT = '"Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif';

const text = (label, size, font = '"Anton", Impact, sans-serif') => (ctx, g) => {
  ctx.font = `${size}px ${font}`;
  ctx.fillText(label, g / 2, g / 2 + 2);
};
const emoji = (char, size) => (ctx, g) => {
  ctx.font = `${size}px ${EMOJI_FONT}`;
  ctx.fillText(char, g / 2, g / 2 + 4);
};

// One shape per chapter, in page order.
export const CHAPTER_SHAPES = [
  { name: 'avatar' },
  { name: 'sde', draw: text('SDE', 66) },
  { name: 'brain', draw: emoji('🧠', 92) },
  { name: 'code', draw: text('</>', 56, '"JetBrains Mono", monospace') },
  { name: 'bulb', draw: emoji('💡', 92) },
  { name: 'aws', draw: text('AWS', 64) },
  { name: 'at', draw: text('@', 104, '"Space Grotesk", sans-serif') },
];

/* ── Helpers ── */

function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}
const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

/* ── Engine ── */

export function createHologram(canvas, { reduced = false } = {}) {
  const ctx = canvas.getContext('2d');
  const mobile = window.matchMedia('(max-width: 900px)').matches;
  const rand = rng(7);

  // Build every shape's point list.
  let avatar = decodeAvatar();
  if (mobile) avatar = avatar.filter((p) => Math.round((p.x + 0.5) * GRID + (p.y + 0.5) * GRID) % 2 === 0);
  const shapes = CHAPTER_SHAPES.map((s) => (s.name === 'avatar' ? avatar : sampleDrawing(s.draw)));
  const N = avatar.length;
  const K = shapes.length;

  // Per-point targets for every shape.
  const tx = [];
  const ty = [];
  const ta = [];
  shapes.forEach((pts) => {
    const X = new Float32Array(N);
    const Y = new Float32Array(N);
    const A = new Float32Array(N);
    const order = pts.map((_, i) => i).sort(() => rand() - 0.5);
    for (let i = 0; i < N; i += 1) {
      if (i < pts.length && pts.length <= N) {
        const p = pts[i];
        X[i] = p.x;
        Y[i] = p.y;
        A[i] = p.a;
      } else if (pts.length > N) {
        const p = pts[order[i]];
        X[i] = p.x;
        Y[i] = p.y;
        A[i] = p.a;
      } else if (rand() < 0.4) {
        // spare pixels become faint floating dust
        const ang = rand() * Math.PI * 2;
        const r = 0.35 + rand() * 0.45;
        X[i] = Math.cos(ang) * r;
        Y[i] = Math.sin(ang) * r * 0.8;
        A[i] = 0.05 + rand() * 0.12;
      } else {
        // or stack onto the shape to make it glow brighter
        const p = pts[Math.floor(rand() * pts.length)];
        X[i] = p.x + (rand() - 0.5) * 0.008;
        Y[i] = p.y + (rand() - 0.5) * 0.008;
        A[i] = p.a * 0.6;
      }
    }
    tx.push(X);
    ty.push(Y);
    ta.push(A);
  });

  // Per-point randomness: scatter direction, shimmer phase, colour group.
  const sx = new Float32Array(N);
  const sy = new Float32Array(N);
  const phase = new Float32Array(N);
  const color = new Uint8Array(N);
  const px = new Float32Array(N);
  const py = new Float32Array(N);
  for (let i = 0; i < N; i += 1) {
    const ang = rand() * Math.PI * 2;
    const mag = 0.15 + rand() * 0.45;
    sx[i] = Math.cos(ang) * mag;
    sy[i] = Math.sin(ang) * mag;
    phase[i] = rand() * Math.PI * 2;
    const r = rand();
    color[i] = r < 0.08 ? 1 : r < 0.11 ? 2 : 0;
    // start far away so the avatar assembles after the loader
    px[i] = Math.cos(ang) * (1.2 + rand());
    py[i] = Math.sin(ang) * (1.2 + rand());
  }
  const COLORS = ['94, 242, 255', '59, 130, 246', '230, 253, 255'];

  let W = 0;
  let H = 0;
  let dpr = 1;
  let cx = 0;
  let cy = 0;
  let S = 0;
  const resize = () => {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    canvas.style.width = `${W}px`;
    canvas.style.height = `${H}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (W < 900) {
      cx = W * 0.5;
      cy = H * 0.34;
      S = Math.min(W * 0.95, H * 0.56);
    } else {
      cx = W * 0.7;
      cy = H * 0.5;
      S = Math.min(H * 0.8, W * 0.48);
    }
    ctx.fillStyle = `rgb(${BG})`;
    ctx.fillRect(0, 0, W, H);
  };
  resize();
  window.addEventListener('resize', resize);

  // Which chapter are we in? Hold each shape, morph in the last part of a chapter.
  let target = 0;
  const readScroll = () => {
    const els = document.querySelectorAll('[data-chapter]');
    const mid = H * 0.5;
    let t = 0;
    els.forEach((el, i) => {
      const r = el.getBoundingClientRect();
      if (r.top <= mid) {
        const f = Math.min(Math.max((mid - r.top) / Math.max(r.height, 1), 0), 1);
        const local = Math.min(Math.max((f - 0.62) / 0.38, 0), 1);
        t = i + (i < els.length - 1 ? local : 0);
      }
    });
    target = Math.min(t, K - 1);
  };

  let progress = 0;
  let started = false;
  let frame = 0;
  let last = -1;
  let raf = 0;
  const t0 = performance.now();

  const drawBase = (time) => {
    const baseY = cy + S * 0.55;
    // light cone from the projector
    const g = ctx.createLinearGradient(0, baseY, 0, cy - S * 0.45);
    g.addColorStop(0, 'rgba(94, 242, 255, 0.10)');
    g.addColorStop(1, 'rgba(94, 242, 255, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(cx - S * 0.12, baseY);
    ctx.lineTo(cx + S * 0.12, baseY);
    ctx.lineTo(cx + S * 0.5, cy - S * 0.45);
    ctx.lineTo(cx - S * 0.5, cy - S * 0.45);
    ctx.closePath();
    ctx.fill();
    // projector rings
    ctx.strokeStyle = 'rgba(94, 242, 255, 0.45)';
    ctx.lineWidth = 1;
    for (let k = 0; k < 3; k += 1) {
      ctx.globalAlpha = 0.7 - k * 0.2;
      ctx.beginPath();
      ctx.ellipse(cx, baseY + k * 6, S * (0.2 + k * 0.08), S * (0.035 + k * 0.012), 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    // slow rotating HUD arcs behind the figure
    ctx.globalAlpha = 0.18;
    ctx.setLineDash([2, 10]);
    ctx.beginPath();
    ctx.arc(cx, cy, S * 0.6, time * 0.08, time * 0.08 + Math.PI * 1.3);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.globalAlpha = 0.12;
    ctx.beginPath();
    ctx.arc(cx, cy, S * 0.66, -time * 0.05, -time * 0.05 + Math.PI * 0.7);
    ctx.stroke();
    ctx.globalAlpha = 1;
  };

  const render = (now) => {
    raf = requestAnimationFrame(render);
    if (!started) return;
    readScroll();
    const time = (now - t0) / 1000;
    progress = reduced ? target : progress + (target - progress) * 0.07;
    if (reduced && Math.abs(progress - last) < 0.001 && frame > 2) return;
    last = progress;
    frame += 1;

    const k0 = Math.floor(progress);
    const k1 = Math.min(k0 + 1, K - 1);
    const f = progress - k0;
    const e = easeInOut(f);
    const burst = reduced ? 0 : Math.sin(Math.PI * f);
    const swirl = burst * 0.9;
    const cs = Math.cos(swirl);
    const sn = Math.sin(swirl);

    // fade the last frame instead of clearing it: gives a holographic afterglow
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = reduced ? `rgb(${BG})` : `rgba(${BG}, 0.34)`;
    ctx.fillRect(0, 0, W, H);
    drawBase(time);

    const cell = S / GRID;
    const size = Math.max(cell * 0.66, 1.4);
    const scanY = ((time * 0.22) % 1.4) - 0.7;
    const ease = reduced ? 1 : 0.12;
    ctx.globalCompositeOperation = 'lighter';

    for (let c = 0; c < 3; c += 1) {
      ctx.fillStyle = `rgb(${COLORS[c]})`;
      for (let i = 0; i < N; i += 1) {
        if (color[i] !== c) continue;
        let x = tx[k0][i] + (tx[k1][i] - tx[k0][i]) * e;
        let y = ty[k0][i] + (ty[k1][i] - ty[k0][i]) * e;
        if (burst > 0.001) {
          const bx = sx[i] * burst;
          const by = sy[i] * burst;
          x += bx * cs - by * sn;
          y += bx * sn + by * cs;
        }
        px[i] += (x - px[i]) * ease;
        py[i] += (y - py[i]) * ease;

        let a = ta[k0][i] + (ta[k1][i] - ta[k0][i]) * e;
        let shift = 0;
        if (!reduced) {
          a *= 0.72 + 0.28 * Math.sin(time * 2.2 + phase[i]);
          const d = py[i] - scanY;
          if (d > -0.03 && d < 0.03) {
            a = Math.min(a * 1.9 + 0.15, 1);
            shift = cell;
          }
        }
        const X = cx + Math.round((px[i] * S) / cell) * cell + shift;
        const Y = cy + Math.round((py[i] * S) / cell) * cell;
        ctx.globalAlpha = a;
        ctx.fillRect(X, Y, size, size);
        if (a > 0.75) {
          ctx.globalAlpha = a * 0.1;
          ctx.fillRect(X - size, Y - size, size * 3, size * 3);
        }
      }
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
  };
  raf = requestAnimationFrame(render);

  return {
    start() {
      started = true;
      if (reduced) {
        for (let i = 0; i < N; i += 1) {
          px[i] = tx[0][i];
          py[i] = ty[0][i];
        }
      }
    },
    setReduced(value) {
      reduced = value;
      frame = 0;
    },
    destroy() {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    },
  };
}
