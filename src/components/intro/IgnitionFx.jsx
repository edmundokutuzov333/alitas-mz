import { useEffect, useRef } from "react";
import { motion } from "framer-motion";

const BOLTS = [
  "M14 0 L27 27 L18 30 L34 57 L26 59 L45 100",
  "M86 0 L73 25 L82 29 L65 54 L74 57 L56 100",
  "M50 0 L45 16 L54 20 L43 40",
];

export function Flash() {
  return (
    <>
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-30 bg-alitas-cream"
        initial={{ opacity: 0 }}
        animate={{ opacity: [0, 0.95, 0, 0.45, 0] }}
        transition={{ duration: 0.65, times: [0, 0.1, 0.35, 0.45, 1] }}
      />
      <svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 z-30 h-full w-full">
        {BOLTS.map((d, i) => (
          <motion.path
            key={d}
            d={d}
            fill="none"
            stroke={i === 2 ? "#E6261F" : "#FFD400"}
            strokeWidth="0.7"
            strokeLinejoin="miter"
            initial={{ pathLength: 0, opacity: 1 }}
            animate={{ pathLength: 1, opacity: [1, 1, 0] }}
            transition={{ duration: 0.6, delay: i * 0.07, times: [0, 0.6, 1] }}
            style={{ filter: "drop-shadow(0 0 1.5px #FFD400)" }}
          />
        ))}
      </svg>
    </>
  );
}

// Realistic fire: additive soft particles shaded by temperature (white core → yellow → orange → red → smoke),
// rising with turbulence from a wall of embers along the bottom, then engulfing the screen.
function sprite(size, stops) {
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const g = c.getContext("2d");
  const r = size / 2;
  const grd = g.createRadialGradient(r, r, 0, r, r, r);
  stops.forEach(([o, col]) => grd.addColorStop(o, col));
  g.fillStyle = grd;
  g.fillRect(0, 0, size, size);
  return c;
}

const TEMPS = [
  [255, 250, 230],
  [255, 214, 90],
  [255, 140, 30],
  [235, 70, 15],
  [150, 25, 8],
];
function tempColor(t) {
  const x = Math.min(0.999, Math.max(0, t)) * (TEMPS.length - 1);
  const i = Math.floor(x);
  const f = x - i;
  const a = TEMPS[i];
  const b = TEMPS[i + 1];
  return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f];
}

function FireCanvas() {
  const ref = useRef(null);
  useEffect(() => {
    const cv = ref.current;
    if (!cv) return undefined;
    const ctx = cv.getContext("2d");
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    let W = 0;
    let H = 0;
    const resize = () => {
      W = window.innerWidth;
      H = window.innerHeight;
      cv.width = W * dpr;
      cv.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    const flameTex = sprite(128, [[0, "rgba(255,255,255,1)"], [0.25, "rgba(255,255,255,.55)"], [0.6, "rgba(255,255,255,.12)"], [1, "rgba(255,255,255,0)"]]);
    const smokeTex = sprite(128, [[0, "rgba(18,10,8,.6)"], [0.5, "rgba(12,8,6,.3)"], [1, "rgba(8,6,5,0)"]]);
    const tint = document.createElement("canvas");
    tint.width = tint.height = 128;
    const tctx = tint.getContext("2d");

    const flames = [];
    const smoke = [];
    const embers = [];
    const start = performance.now();
    let raf = 0;

    const spawn = (k) => {
      // intensity ramps up fast, so the fire climbs from the floor and fills the screen
      const base = H * (1.02 - 0.75 * Math.min(1, k * 1.6));
      const x = Math.random() * W;
      const size = (60 + Math.random() * 110) * (W / 1280 + 0.4);
      flames.push({ x, y: base + Math.random() * 60, vx: (Math.random() - 0.5) * 40, vy: -(220 + Math.random() * 420) * (0.7 + k), life: 0, max: 0.55 + Math.random() * 0.7, size, seed: Math.random() * 100 });
    };

    const loop = (t) => {
      const el = (t - start) / 1000;
      const k = Math.min(1, el / 1.1);
      const dt = Math.min(0.05, (t - (loop.prev || t)) / 1000 || 1 / 60);
      loop.prev = t;
      ctx.globalCompositeOperation = "source-over";
      ctx.globalAlpha = 1;
      ctx.fillStyle = "#0a0504";
      ctx.fillRect(0, 0, W, H);

      // heat glow from below
      const glow = ctx.createLinearGradient(0, H, 0, H * (0.9 - k * 0.9));
      glow.addColorStop(0, `rgba(255,120,20,${0.55 * k + 0.2})`);
      glow.addColorStop(0.5, `rgba(180,30,8,${0.4 * k})`);
      glow.addColorStop(1, "rgba(20,5,3,0)");
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, W, H);

      const n = Math.round((W / 8) * (0.4 + k));
      for (let i = 0; i < n * dt * 14; i++) spawn(k);
      if (Math.random() < 0.9) embers.push({ x: Math.random() * W, y: H * (1 - k * 0.6), vx: (Math.random() - 0.5) * 120, vy: -(200 + Math.random() * 500), life: 0, max: 1 + Math.random() * 1.2 });

      // smoke (normal blend, behind flames)
      for (let i = smoke.length - 1; i >= 0; i--) {
        const s = smoke[i];
        s.life += dt;
        if (s.life > s.max) { smoke.splice(i, 1); continue; }
        s.x += s.vx * dt + Math.sin(s.life * 2 + s.seed) * 0.6;
        s.y += s.vy * dt;
        const a = Math.sin((s.life / s.max) * Math.PI) * 0.8;
        const sz = s.size * (1 + s.life * 1.5);
        ctx.globalAlpha = a;
        ctx.drawImage(smokeTex, s.x - sz / 2, s.y - sz / 2, sz, sz);
      }

      ctx.globalCompositeOperation = "lighter";
      for (let i = flames.length - 1; i >= 0; i--) {
        const f = flames[i];
        f.life += dt;
        const p = f.life / f.max;
        if (p >= 1) {
          if (Math.random() < 0.25) smoke.push({ x: f.x, y: f.y, vx: f.vx * 0.3, vy: f.vy * 0.25, life: 0, max: 1.4, size: f.size * 0.9, seed: f.seed });
          flames.splice(i, 1);
          continue;
        }
        // turbulence: layered sines approximate curling flame tongues
        f.vx += (Math.sin(f.y * 0.012 + f.seed + el * 6) * 260 + Math.sin(f.y * 0.031 + el * 11) * 140) * dt;
        f.vx *= 0.94;
        f.x += f.vx * dt;
        f.y += f.vy * dt;
        f.vy *= 0.985;
        const [r, g, b] = tempColor(p * 1.1);
        const sz = f.size * (1 - p * 0.65) * (p < 0.1 ? p * 10 : 1);
        tctx.globalCompositeOperation = "copy";
        tctx.drawImage(flameTex, 0, 0);
        tctx.globalCompositeOperation = "source-in";
        tctx.fillStyle = `rgb(${r | 0},${g | 0},${b | 0})`;
        tctx.fillRect(0, 0, 128, 128);
        ctx.globalAlpha = Math.min(1, (1 - p) * 0.9);
        // stretched vertically → tongue shape
        ctx.drawImage(tint, f.x - sz / 2, f.y - sz * 0.9, sz, sz * 1.8);
      }

      for (let i = embers.length - 1; i >= 0; i--) {
        const e = embers[i];
        e.life += dt;
        if (e.life > e.max) { embers.splice(i, 1); continue; }
        e.vx += Math.sin(e.life * 7 + i) * 30 * dt;
        e.x += e.vx * dt;
        e.y += e.vy * dt;
        const a = (1 - e.life / e.max) * (0.6 + Math.random() * 0.4);
        ctx.globalAlpha = a;
        ctx.fillStyle = "#ffcf6a";
        ctx.fillRect(e.x, e.y, 2.2, 2.2);
      }
      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, []);
  return <canvas ref={ref} data-testid="ignition-fire" className="absolute inset-0 h-full w-full" />;
}

export function FlameBurst() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-40 overflow-hidden">
      <motion.div
        className="absolute inset-0"
        style={{ background: "radial-gradient(ellipse at 50% 100%, #5a1406 0%, #2a0904 45%, #0D0C0C 100%)" }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.25 }}
      />
      <motion.div
        className="absolute inset-0"
        style={{ filter: "blur(1px) saturate(1.3)" }}
        animate={{ x: [0, -2, 2, -1, 0], y: [0, 1, -2, 1, 0] }}
        transition={{ duration: 0.35, repeat: Infinity }}
      >
        <FireCanvas />
      </motion.div>
    </div>
  );
}
