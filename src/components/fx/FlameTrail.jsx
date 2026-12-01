import { useEffect, useRef } from "react";

// Ember trail that follows the mouse inside its host section only.
export function FlameTrail({ hostRef }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const host = hostRef.current;
    const c = canvasRef.current;
    const fine = window.matchMedia("(pointer: fine)").matches;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!host || !c || !fine || reduce) return undefined;
    const ctx = c.getContext("2d");
    if (!ctx) return undefined;
    const P = [];
    // Cache the same radial gradients as small reusable sprites instead of
    // allocating a gradient, path and color strings for each particle/frame.
    const sprites = new Map();
    function sprite(hue) {
      const key = Math.round(hue);
      if (sprites.has(key)) return sprites.get(key);
      const tile = document.createElement("canvas"); tile.width = tile.height = 64;
      const brush = tile.getContext("2d");
      if (!brush) return null;
      const g = brush.createRadialGradient(32,32,0,32,32,32);
      g.addColorStop(0, `hsla(${key},100%,68%,0.85)`);
      g.addColorStop(1, `hsla(${key - 18},100%,40%,0)`);
      brush.fillStyle = g; brush.fillRect(0,0,64,64);
      sprites.set(key,tile); return tile;
    }
    let raf = 0;
    let running = false;
    let last = 0;
    let width = 0, height = 0;
    const size = () => {
      const w = width = host.clientWidth, h = height = host.clientHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(2200000 / Math.max(1,w*h)));
      c.width = Math.round(w * dpr);
      c.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    size();
    const ro = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(size);
    ro?.observe(host);
    if (!ro) window.addEventListener("resize", size);

    const tick = (t) => {
      if (document.hidden || host.closest("[data-overlay-active]") || host.hasAttribute("data-motion-offscreen")) { running=false; P.length=0; ctx.clearRect(0,0,width,height); return; }
      const dt = Math.min((t - last) / 1000, 0.05);
      last = t;
      ctx.clearRect(0, 0, width, height);
      ctx.globalCompositeOperation = "lighter";
      for (let i = P.length - 1; i >= 0; i--) {
        const p = P[i];
        p.life -= dt * p.decay;
        if (p.life <= 0) {
          P.splice(i, 1);
          continue;
        }
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy -= 70 * dt;
        const r = p.size * p.life * 3;
        const tile = sprite(p.hue);
        if (tile && r > 0) {
          ctx.globalAlpha = p.life;
          ctx.drawImage(tile, p.x-r, p.y-r, r*2, r*2);
        }
      }
      ctx.globalAlpha = 1;
      if (P.length) raf = requestAnimationFrame(tick);
      else {
        running = false;
        ctx.clearRect(0, 0, width, height);
      }
    };

    let lastSpawn = -Infinity;
    const onMove = (e) => {
      if (document.hidden || host.closest("[data-overlay-active]") || host.hasAttribute("data-motion-offscreen")) return;
      const time = performance.now();
      if (time - lastSpawn < 12) return;
      lastSpawn = time;
      const r = host.getBoundingClientRect();
      const x = e.clientX - r.left;
      const y = e.clientY - r.top;
      for (let i = 0; i < 3; i++) {
        P.push({
          x: x + (Math.random() - 0.5) * 8,
          y: y + (Math.random() - 0.5) * 8,
          vx: (Math.random() - 0.5) * 40,
          vy: -30 - Math.random() * 80,
          life: 1,
          decay: 1.4 + Math.random(),
          size: 3 + Math.random() * 5,
          hue: 25 + Math.random() * 25,
        });
      }
      if (P.length > 240) P.splice(0, P.length - 240);
      if (!running) {
        running = true;
        last = performance.now();
        raf = requestAnimationFrame(tick);
      }
    };

    const visibility = () => { if (document.hidden) { cancelAnimationFrame(raf); running = false; P.length = 0; ctx.clearRect(0,0,width,height); } };
    document.addEventListener("visibilitychange", visibility);
    host.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      host.removeEventListener("pointermove", onMove);
      document.removeEventListener("visibilitychange", visibility);
      ro?.disconnect();
      window.removeEventListener("resize", size);
      cancelAnimationFrame(raf);
    };
  }, [hostRef]);

  return <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none absolute inset-0 z-20 h-full w-full" />;
}
