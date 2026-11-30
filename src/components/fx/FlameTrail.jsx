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
    let raf = 0;
    let running = false;
    let last = 0;
    const size = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      c.width = host.clientWidth * dpr;
      c.height = host.clientHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    size();
    const ro = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(size);
    ro?.observe(host);
    if (!ro) window.addEventListener("resize", size);

    const tick = (t) => {
      const dt = Math.min((t - last) / 1000, 0.05);
      last = t;
      ctx.clearRect(0, 0, c.width, c.height);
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
        const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, r);
        g.addColorStop(0, `hsla(${p.hue},100%,68%,${p.life * 0.85})`);
        g.addColorStop(1, `hsla(${p.hue - 18},100%,40%,0)`);
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(p.x, p.y, r, 0, 6.283);
        ctx.fill();
      }
      if (P.length) raf = requestAnimationFrame(tick);
      else {
        running = false;
        ctx.clearRect(0, 0, c.width, c.height);
      }
    };

    const onMove = (e) => {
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

    host.addEventListener("pointermove", onMove);
    return () => {
      host.removeEventListener("pointermove", onMove);
      ro?.disconnect();
      window.removeEventListener("resize", size);
      cancelAnimationFrame(raf);
    };
  }, [hostRef]);

  return <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none absolute inset-0 z-20 h-full w-full" />;
}
